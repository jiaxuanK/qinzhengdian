/* ============================================================
   systems/userpics.js · 11-22 用户自带图包（隐私：图不随游戏发布）
   - 独立 IndexedDB 库 qzd-userpics，存图片 Blob（与 qzd-save 存档完全隔离）
   - 图按「妃子文件夹 / 姿态」组织，与 assets-manifest 的 rare/special 结构对齐
   - importFiles(FileList) 从「选文件夹」或「多选图片」导入，按 webkitRelativePath 分组
   - 图片导入/导出时本机压缩（长边1200、WebP优先、JPEG兜底），只采纳明显更小的结果
   - toManifest() 生成覆盖 QZD.ASSETS 的清单（src 为 blob: 本机链接）
   - exportPack() 导出备份（JSON 清单 + 图 base64 + MIME），换设备可再导入
   - 全部异步（IDB），blobUrl 缓存本次会话，revoke 避免内存泄漏
   ============================================================ */
(function(){
  var DB_NAME = 'qzd-userpics';
  var DB_VER = 2;   /* 12-02：新增 meta store 存分组备注名 */
  var STORE = 'pics';       /* {key, group, name, blob, order} */
  var META = 'meta';        /* 可选：导入时间等 */
  var IMG_RE = /\.(jpe?g|png|webp|gif|bmp)$/i;
  var VID_RE = /\.(mp4|webm)$/i;
  /* 浏览器端图包压缩：游戏卡片不需要原图级分辨率，长边 1200 足够清晰。 */
  var MAX_IMG_EDGE = 1200;
  var IMG_QUALITY = 0.82;
  var MIN_COMPRESS_BYTES = 40 * 1024;
  var KEEP_RATIO = 0.95;
  var urlCache = {};
  /* 记住页面最初加载到的公开素材清单，供清档后「解除绑定但保留图包」还原。 */
  var baseAssets = null;
  try{ baseAssets = (window.QZD && QZD.ASSETS) ? JSON.parse(JSON.stringify(QZD.ASSETS)) : null; }catch(e){}
  /* 皇后换装同理：内建清单（部署包里的默认装）要留底，
     用户清空图包后要能退回去，否则皇后会一直空白。 */
  var baseQueenOutfits = null;
  try{ baseQueenOutfits = (window.QZD && QZD.QUEEN_OUTFITS)
    ? JSON.parse(JSON.stringify(QZD.QUEEN_OUTFITS)) : null; }catch(e){}
  var QUEEN_PREFIX = '皇后/';
  /* 帝王立绘通道：帝王/ 或 king/ 目录 → 一组「帝王」，进 QZD.ASSETS.emperor。
     手机上选不了文件夹，所以这条通道主要给「电脑导出 .json → 手机导入」用；
     导入后整套替换内建立绘（和皇后换装同一套替换语义）。 */
  var KING_GROUP = '帝王';
  /* 启动不再同步等 IndexedDB；首次空闲时按本浏览器图包生成一次清单。
     图包变更（导入/清除/压缩/解绑）后必须失效，下次再读最新 DB。 */
  var appliedPromise = null;
  function invalidateApplied(){ appliedPromise = null; }

  function openDB(){
    return new Promise(function(resolve){
      if(!('indexedDB' in window)){ resolve(null); return; }
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function(e){
        var db = e.target.result;
        if(!db.objectStoreNames.contains(STORE)){
          var os = db.createObjectStore(STORE, { keyPath:'key' });
          os.createIndex('group', 'group', { unique:false });
        }
        if(!db.objectStoreNames.contains(META)){
          db.createObjectStore(META, { keyPath:'key' });
        }
      };
      req.onsuccess = function(e){ resolve(e.target.result); };
      req.onerror = function(){ resolve(null); };
    });
  }
  function tx(db, mode){
    return db.transaction(STORE, mode).objectStore(STORE);
  }
  function reqP(req){
    return new Promise(function(res, rej){
      req.onsuccess = function(){ res(req.result); };
      req.onerror = function(){ rej(req.error); };
    });
  }
  function metaStore(db, mode){ return db.transaction(META, mode).objectStore(META); }
  function noteKey(group){ return 'note|' + String(group || ''); }
  /* 12-02：分组备注名，按用户本机存储，不进公开清单、不上传。 */
  function groupNotes(){
    return openDB().then(function(db){
      if(!db) return {};
      return reqP(metaStore(db, 'readonly').getAll()).then(function(rows){
        var out = {};
        (rows || []).forEach(function(r){
          if(r && r.group) out[r.group] = String(r.text || '');
        });
        return out;
      });
    }).catch(function(){ return {}; });
  }
  function setNote(group, text){
    group = String(group || '').trim();
    if(!group) return Promise.resolve({ ok:false, error:'分组不能为空' });
    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储' };
      return reqP(metaStore(db, 'readwrite').put({
        key:noteKey(group), group:group, text:String(text || '').trim().slice(0, 20)
      })).then(function(){ invalidateApplied(); return { ok:true }; });
    });
  }

  /* 取相对路径：找 images/ 之后的段；没有则用文件名 */
  function relOf(file){
    var rp = file.webkitRelativePath || '';
    var idx = rp.toLowerCase().indexOf('images/');
    if(idx >= 0) return rp.slice(idx + 'images/'.length);
    if(rp) return rp;
    return file.name || '';
  }

/* 分组：特殊/<子>/NN.jpg 或 皇后/<装扮>/NN.jpg 或 帝王/NN.jpg 或 <妃子folder>/NN.jpg 或顶层散图 */
function groupOf(rel){
  var parts = rel.split('/').filter(Boolean);
  if(parts.length >= 2){
    if(parts[0] === '特殊') return '特殊/' + parts[1];
    /* 皇后换装：皇后/<装扮名>/NN.jpg → 独立通道，绝不进妃子池 */
    if(parts[0] === '皇后') return QUEEN_PREFIX + parts[1];
    /* 帝王立绘：帝王/NN.jpg 或 king/NN.jpg → 单组「帝王」，绝不进妃子池 */
    if(parts[0] === '帝王' || parts[0].toLowerCase() === 'king') return KING_GROUP;
    return parts[0];                       /* 妃子文件夹 */
  }
  return '__pool__';                        /* 顶层散图 → 普通池 */
}
/* 是否为皇后换装组 */
function isQueenGroup(g){ return String(g || '').indexOf(QUEEN_PREFIX) === 0; }
/* 是否为帝王立绘组 */
function isKingGroup(g){ return String(g || '') === KING_GROUP; }

  /* 从 FileList 导入：图片先在本机压缩，再存 IDB（不读文本，省内存）。
     12-04 修复：
       · 换新版图包时旧图必须清掉，否则旧妃子图残留、和新图混在一起；
         但只清「妃子组」，帝王立绘 / 皇后换装各走独立通道，不能连坐。
       · 分批（每批 8 张）解码 + 短事务写入，避免手机上一次铺满内存卡死；
       · 全程同一 stamp，旧图等全部写成功后再删——失败不两头空。 */
  function importFiles(fileList, opts){
    opts = opts || {};
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var files = Array.prototype.slice.call(fileList || []).filter(function(f){
      return IMG_RE.test(f.name || '') || VID_RE.test(f.name || '');
    });
    if(!files.length) return Promise.resolve({ ok:false, error:'没有可用的图片/视频', added:0 });
    var at = Date.now(), total = files.length;

    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储，无法导入图包', added:0 };
      var n = 0, saved = 0, failed = 0;
      function writeBatch(start){
        if(start >= total) return Promise.resolve();
        var end = Math.min(start + 8, total);
        var batch = files.slice(start, end);
        return Promise.all(batch.map(function(f, j){
          var i = start + j;
          var rel = relOf(f), group = groupOf(rel), isImg = IMG_RE.test(f.name || '');
          return normalizeBlob(f, f.name, isImg).then(function(out){
            return { key:group+'|'+(f.name||'')+'|'+i+'|'+at,
              group:group, name:f.name||('img'+i), isImg:isImg,
              blob:out.blob, type:out.type, order:i, at:at,
              compressed:!!out.compressed, saved:out.saved||0 };
          }).catch(function(){ return null; });
        })).then(function(rows){
          var store = tx(db, 'readwrite');
          return Promise.all(rows.filter(Boolean).map(function(rec){
            saved += rec.saved || 0;
            return reqP(store.put(rec)).then(function(){ n++; }).catch(function(){ failed++; });
          }));
        }).then(function(){
          if(onProgress) onProgress(end, total);
          return writeBatch(end);
        });
      }
      return writeBatch(0).then(function(){
        /* 全部写成功后清掉旧妃子图（只删批次号不同的），旧图不再残留。 */
        return clearConsorts(at);
      }).then(function(){
        clearUrls(); invalidateApplied();
        return { ok:true, added:n, failed:failed, groups:uniqueGroups(files.map(function(f){
                   return { group:groupOf(relOf(f)) }; })),
                 compressedImages:n, savedBytes:saved };
      });
    });
  }

  function uniqueGroups(items){
    var set = {};
    (items || []).forEach(function(x){
      var g = x.group || groupOf(relOf(x));
      set[g] = 1;
    });
    return Object.keys(set).filter(function(g){ return g !== '__pool__'; });
  }

  /* 列出全部记录（按 group / order 排） */
  function list(){
    return openDB().then(function(db){
      if(!db) return [];
      return reqP(tx(db, 'readonly').getAll()).then(function(rows){
        return (rows || []).sort(function(a, b){
          if(a.group !== b.group) return a.group.localeCompare(b.group);
          return (a.order || 0) - (b.order || 0);
        });
      });
    });
  }

  /* blob → 本次会话的 object URL（缓存复用） */
  function urlOf(rec){
    if(urlCache[rec.key]) return urlCache[rec.key];
    var u = URL.createObjectURL(rec.blob);
    urlCache[rec.key] = u;
    return u;
  }
  function clearUrls(){
    Object.keys(urlCache).forEach(function(k){ try{ URL.revokeObjectURL(urlCache[k]); }catch(e){} });
    urlCache = {};
  }

  /* 根目录下的视频 = 特殊妃子。和 scripts/gen_manifest.js 用同一套名字池，
     不然手机导入图包后名字会从「霓裳」掉回「__video__000」。 */
  var VIDEO_META = [
    { name: '霓裳', personality: 'mei' },
    { name: '惊鸿', personality: 'qing' },
    { name: '云翘', personality: 'mei' },
    { name: '兰陵', personality: 'jue' },
    { name: '轻霞', personality: 'huo' },
    { name: '灵芸', personality: 'wen' },
    { name: '月华', personality: 'qing' },
    { name: '雪衣', personality: 'duan' }
  ];
  /* 根目录视频的名字：优先沿用磁盘清单里的（那边按文件出现顺序取名，
     编号不连续时和 VIDEO_META 的下标对不上）；本机图包里独有的才用名字池兜底。 */
  function videoNameOf(folder, used, diskNames){
    var m = /^__video__(\d+)$/.exec(folder || '');
    if(!m) return '';
    if(diskNames && diskNames[folder]) return diskNames[folder];
    var idx = parseInt(m[1], 10);
    var meta = VIDEO_META[idx] || { name:'影姬' + (idx + 1) };
    var name = meta.name;
    while(used && used[name]) name = meta.name + '·' + (idx + 1);
    if(used) used[name] = true;
    return name;
  }

  /* 生成覆盖 QZD.ASSETS 的清单：与 assets-manifest 同构，src 换 blob。
     分档沿用现有门槛：5+ 绝色 rare / 2-4 稀有 uncommon / 1 张普通池 pool。
     special 目录按 pose 数：6+ 打 special，不足降为普通绝色。 */
  function toManifest(){
    var RARE_MIN = 5, UNCOMMON_MIN = 2;
    return Promise.all([list(), groupNotes()]).then(function(res){
      var rows = res[0], notes = res[1] || {};
      var grouped = {};
      var pool = [];
      /* pool 的稳定标识：blob 地址每次刷新都变，不能用来认图。
         用「文件所属分组 + 文件名」当 key，存进妃子的 picKey，下次刷新还能认回同一张。 */
      var poolKeys = [];
      /* 皇后换装通道：皇后/<装扮名>/ → 一个装扮（与 QUEEN_OUTFITS 同构） */
      var qmap = {}, queenList = [];
      /* 帝王立绘通道：帝王/ → 一条 emperor 清单（与 ASSETS.emperor 同构） */
      var king = [], kingKeys = [];
      rows.forEach(function(r){
        var u = urlOf(r);
        /* r.key 是入库时生成的稳定标识（分组|文件名|序号|时间），重开浏览器也不变 */
        var k = 'r:' + (r.key || (r.group + '|' + r.name));
        if(isKingGroup(r.group)){
          if(r.isImg){ king.push(u); kingKeys.push(k); }
          return;
        }
        if(r.group === '__pool__'){ pool.push(u); poolKeys.push(k); return; }
        if(isQueenGroup(r.group)){
          var qn = r.group.slice(QUEEN_PREFIX.length);
          var q = qmap[qn];
          if(!q){ q = qmap[qn] = { name:qn, folder:qn, poses:[], cover:'' }; queenList.push(q); }
          if(r.isImg){ q.poses.push(u); if(!q.cover) q.cover = u; }
          return;
        }
        var g = (grouped[r.group] = grouped[r.group] ||
                 { folder:r.group, name:r.group, poses:[], vids:[], keys:[] });
        if(r.isImg){ g.poses.push(u); g.keys.push(k); }
        else g.vids.push(u);
      });
      var rare = [], uncommon = [], special = [];
      /* 单张文件夹：图下放普通池，但 folder → 全部图 的对应要留着，
         这样抽到其中一张时能把她整套姿态带上（点立绘可切换）。 */
      var groups = {};
      /* 本机图包的文件夹也常是 01 / 02 / 新建文件夹 这类代号。
         和磁盘清单走同一套雅名解析，避免选秀抽到「01」这种文件夹名。
         folder 不动（存档 rareKey 靠它认人），只改显示名。 */
      var folderKeys = Object.keys(grouped).filter(function(k){
        return k.indexOf('特殊/') !== 0 && !isQueenGroup(k) && !isKingGroup(k);
      });
      var AN = (typeof QZD !== 'undefined' && QZD.assetNames) ? QZD.assetNames : null;
      var nameMap = (AN && AN.assignNames) ? AN.assignNames(folderKeys) : {};
      var usedVideoNames = {};   /* 只在本机图包内部去重，不掺磁盘清单的名字 */
      /* 磁盘清单里已有的视频名：编号不连续时照它认人（007 该叫轻霞，不是雪衣） */
      var diskVideoNames = {};
      ((baseAssets && baseAssets.rare) || []).forEach(function(e){
        if(e && String(e.folder || '').indexOf('__video__') === 0 && e.name){
          diskVideoNames[e.folder] = e.name;
          usedVideoNames[e.name] = true;
        }
      });
      Object.keys(grouped).forEach(function(k){
        var g = grouped[k], n = g.poses.length;
        var isVid = /^__video__\d+$/.test(k);
        var vname = isVid ? (diskVideoNames[k] || videoNameOf(k, usedVideoNames)) : '';
        var entry = { folder:k, name:vname || nameMap[k] || k, poses:g.poses.slice(),
                      video:g.vids[0] || null };
        if(vname) entry.special = true;
        if(notes[k]) entry.name = notes[k];   /* 用户自定义备注优先于雅名 */
        else if(k.indexOf('特殊/') === 0){
          entry.name = k.slice(3);
          entry.special = n >= RARE_MIN;
          special.push(entry);
        }else if(g.vids.length || n >= RARE_MIN){
          rare.push(entry);
        }else if(n >= UNCOMMON_MIN){
          uncommon.push(entry);
        }else{
          for(var pi = 0; pi < g.poses.length; pi++){
            pool.push(g.poses[pi]);
            poolKeys.push(g.keys[pi]);
          }
          if(g.poses.length >= 2) groups[k] = g.poses.slice();
        }
      });
      return {
        emperor: king, emperorKeys: kingKeys,
        rare: rare, uncommon: uncommon, pool: pool, special: special,
        poolKeys: poolKeys, queen: queenList, groups: groups
      };
    });
  }

  function count(){
    return list().then(function(rows){ return rows.length; });
  }

  /* 本机图包里有哪些皇后装扮（供更衣弹窗判断「要不要引导导入」） */
  function queenPack(){
    return list().then(function(rows){
      var set = {};
      (rows || []).forEach(function(r){
        if(isQueenGroup(r.group)) set[r.group.slice(QUEEN_PREFIX.length)] = 1;
      });
      return Object.keys(set);
    }).catch(function(){ return []; });
  }

  function clear(){
    clearUrls();
    invalidateApplied();
    return openDB().then(function(db){
      if(!db) return { ok:false, error:'无法打开本地存储' };
      return Promise.all([
        reqP(tx(db, 'readwrite').clear()),
        reqP(metaStore(db, 'readwrite').clear())
      ]).then(function(){ return { ok:true }; });
    });
  }

  /* 给已经导入过的老图包补一次压缩：不改分组、不删图，只把 Blob 换成更小的版本。 */
  function recompress(){
    return list().then(function(rows){
      return Promise.all(rows.map(function(r){
        var known = r.type || (r.isImg ? guessType(r.name) : 'video/mp4');
        return normalizeBlob(r.blob, r.name, !!r.isImg, known).then(function(out){
          return { row:r, out:out };
        });
      }));
    }).then(function(jobs){
      var changed = 0, savedBytes = 0;
      return openDB().then(function(db){
        if(!db) return { ok:false, error:'无法打开本地存储' };
        var store = tx(db, 'readwrite');
        var tasks = jobs.filter(function(j){ return j.out.compressed; }).map(function(j){
          j.row.blob = j.out.blob;
          j.row.type = j.out.type;
          return reqP(store.put(j.row)).then(function(){
            changed++;
            savedBytes += j.out.saved || 0;
          });
        });
        return Promise.all(tasks).then(function(){
          clearUrls();
          invalidateApplied();
          return { ok:true, changed:changed, savedBytes:savedBytes };
        });
      });
    });
  }

  /* 导出备份：{v,kind,at,pics:[{group,name,isImg,type,data(base64)}]}
     only:'queen' → 只导皇后换装（手机端导入用；iOS 选不了文件夹，只能选单个文件）。
     串行处理：几十张图同时 base64 会把主线程堵死，手机尤其明显。 */
  function exportPack(opts){
    opts = opts || {};
    var onlyQueen = opts.only === 'queen';
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    return Promise.all([list(), groupNotes()]).then(function(res){
      var rows = res[0], notes = res[1] || {};
      if(onlyQueen) rows = rows.filter(function(r){ return isQueenGroup(r.group); });
      var pics = [], saved = 0;
      var chain = Promise.resolve();
      rows.forEach(function(r, i){
        chain = chain.then(function(){
          var known = r.type || (r.isImg ? guessType(r.name) : 'video/mp4');
          return normalizeBlob(r.blob, r.name, !!r.isImg, known).then(function(out){
            saved += out.saved || 0;
            return blobToB64(out.blob).then(function(b64){
              pics.push({ group:r.group, name:r.name, isImg:r.isImg, type:out.type,
                          order:r.order, data:b64 });
              if(onProgress) onProgress(i + 1, rows.length);
            });
          });
        });
      });
      return chain.then(function(){
        var noteList = Object.keys(notes)
          .filter(function(g){ return !onlyQueen || isQueenGroup(g); })
          .map(function(g){ return { group:g, text:notes[g] }; });
        return { v:2, kind: onlyQueen ? 'queen' : 'all', at:Date.now(), pics:pics,
                 notes:noteList, savedBytes:saved };
      });
    });
  }
  /* 只导皇后换装：电脑上导出 → 传到手机 → 手机「导入图包」选这个 .json */
  function exportQueenPack(onProgress){
    return exportPack({ only:'queen', onProgress:onProgress });
  }

  /* 帝王立绘：内建那几张也一起打包。
     电脑上通常是用 bat 把图放进 assets/images/king（内建清单），不是导入到本机图包，
     只导 IndexedDB 会是空的 —— 所以这里把 baseAssets.emperor 也 fetch 下来一起带。
     重名的以内建为准（用户自己导入过同一张就不再重复打包）。 */
  function exportKingPack(onProgress){
    return list().then(function(rows){
      var mine = (rows || []).filter(function(r){ return isKingGroup(r.group) && r.isImg; });
      var have = {};
      mine.forEach(function(r){ have[r.name] = 1; });
      var builtin = ((baseAssets && baseAssets.emperor) || []).filter(function(p){
        return !have[nameOfPath(p)];
      });
      var total = mine.length + builtin.length;
      var done = 0, pics = [], saved = 0;
      function tick(){ done++; if(onProgress) onProgress(done, total); }
      var all = mine.map(function(r, i){
        return { name:r.name, isImg:true, src:{ row:r },
                 order:(typeof r.order === 'number' ? r.order : i) };
      }).concat(builtin.map(function(p, i){
        return { name:nameOfPath(p), isImg:true, src:{ path:p }, order:mine.length + i };
      }));
      return runPool(all, function(j, idx){
        return grabB64(j.src, j.name, j.isImg).then(function(g){
          if(g){
            saved += g.saved || 0;
            pics[idx] = { group:KING_GROUP, name:j.name, isImg:true, type:g.type,
                          order:j.order, data:g.data };
          }
          tick();
        });
      }).then(function(){
        return { v:2, kind:'king', at:Date.now(),
                 pics:pics.filter(Boolean), notes:[], savedBytes:saved };
      });
    });
  }
  function nameOfPath(p){
    var s = String(p || '');
    try{ s = decodeURIComponent(s); }catch(e){}
    var i = s.lastIndexOf('/');
    return i >= 0 ? s.slice(i+1) : s;
  }
  /* 内建立绘是磁盘上的文件，fetch 成 blob 再转 base64。
     单张失败不中断整包（比如某张被删了），只是这一张不进备份。 */
  function fetchBlob(path){
    if(typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(path).then(function(res){
      if(!res || !res.ok) return null;
      return res.blob().then(function(b){
        return { blob:b, type:b.type || guessType(path) };
      });
    }).catch(function(){ return null; });
  }
  /* 取一张（本机图包里的行 或 磁盘上的路径）→ 压缩 → base64。
     打包时压缩是默认行为：原图直接 base64 会胖三分之一，手机传起来很受罪。 */
  function grabB64(src, name, isImg, compress){
    var getBlob = src.row
      ? Promise.resolve({ blob:src.row.blob, type:src.row.type })
      : fetchBlob(src.path);
    return getBlob.then(function(g){
      if(!g || !g.blob) return null;
      var type = g.type || guessType(name);
      if(!isImg || compress === false){
        return blobToB64(g.blob).then(function(b64){
          return { type:type, data:b64, saved:0 };
        });
      }
      return compressImageBlob(g.blob, name, type).then(function(out){
        return blobToB64(out.blob).then(function(b64){
          return { type:out.type, data:b64, saved:out.saved || 0 };
        });
      });
    }).catch(function(){ return null; });
  }
  /* 有限并发跑一组任务。串行压 341 张要 40 秒，四路并发 10 秒左右；
     并发数不敢再往上抬 —— 手机内存小，一次解太多大图会直接把标签页搞崩。 */
  var POOL_SIZE = 4;
  function runPool(items, worker){
    var n = items.length;
    if(!n) return Promise.resolve();
    var i = 0;
    function lane(){
      if(i >= n) return Promise.resolve();
      var idx = i++, p;
      try{ p = Promise.resolve(worker(items[idx], idx)); }
      catch(e){ p = Promise.reject(e); }
      return p.then(lane, lane);
    }
    var lanes = [];
    for(var k = 0; k < Math.min(POOL_SIZE, n); k++) lanes.push(lane());
    return Promise.all(lanes);
  }

  /* 妃子图包：本机图包里的妃子组 + 磁盘清单里的妃子图（bat 放进去的那些）。
     电脑上通常是用 ④ 整理本地图片 / 妃子图包.bat 把图放进 assets/images，
     不在 IndexedDB 里 —— 只导 IDB 会漏掉绝大多数，所以两边都要带上。
     includePool=false 时不导普通池（几百张，体积会很大）。 */
  function exportConsortPack(opts){
    opts = opts || {};
    var withPool = !!opts.includePool;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    return Promise.all([list(), groupNotes()]).then(function(res){
      var rows = res[0], notes = res[1] || {};
      var jobs = [], seen = {};
      function push(group, name, order, src, isImg){
        var k = group + '|' + name;
        if(seen[k]) return;
        seen[k] = 1;
        jobs.push({ group:group, name:name, order:order, src:src, isImg:isImg !== false });
      }
      /* ① 本机图包里的妃子（不含帝王 / 皇后） */
      rows.forEach(function(r){
        if(isKingGroup(r.group) || isQueenGroup(r.group)) return;
        push(r.group, r.name, r.order || 0, { row:r }, !!r.isImg);
      });
      /* ② 磁盘清单里的妃子：成组的（绝色 / 稀有 / 特殊），视频也带上 */
      var A = baseAssets || {};
      ['rare', 'uncommon', 'special'].forEach(function(key){
        (A[key] || []).forEach(function(e){
          (e.poses || []).forEach(function(p, i){
            push(e.folder, nameOfPath(p), i, { path:p });
          });
          if(e.video) push(e.folder, nameOfPath(e.video), 900, { path:e.video }, false);
        });
      });
      if(withPool){
        (A.pool || []).forEach(function(p, i){
          push('__pool__', nameOfPath(p), i, { path:p });
        });
      }
      var total = jobs.length, done = 0, pics = new Array(total), saved = 0;
      return runPool(jobs, function(j, idx){
        return grabB64(j.src, j.name, j.isImg).then(function(g){
          if(g){
            saved += g.saved || 0;
            pics[idx] = { group:j.group, name:j.name, isImg:j.isImg, type:g.type,
                          order:j.order, data:g.data };
          }
          done++; if(onProgress) onProgress(done, total);
        });
      }).then(function(){
        return {
          v:2, kind:'consort', at:Date.now(), pics:pics.filter(Boolean), savedBytes:saved,
          notes: Object.keys(notes)
            .filter(function(g){ return !isKingGroup(g) && !isQueenGroup(g); })
            .map(function(g){ return { group:g, text:notes[g] }; })
        };
      });
    });
  }
  function blobToB64(blob){
    return new Promise(function(res, rej){
      var fr = new FileReader();
      fr.onload = function(){
        var s = String(fr.result || '');
        var i = s.indexOf(',');
        res(i >= 0 ? s.slice(i+1) : s);
      };
      fr.onerror = function(){ rej(fr.error); };
      fr.readAsDataURL(blob);
    });
  }
  function b64ToBlob(b64, type){
    var bin = atob(b64), len = bin.length, arr = new Uint8Array(len);
    for(var i=0;i<len;i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: type || 'application/octet-stream' });
  }

  /* 清掉本机皇后换装（导入新图包前先替换）。
     不先清的话，同一个装扮名会被合并，第二次导入就把图叠成两倍。 */
  function clearQueen(keepAt){
    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储' };
      return reqP(tx(db, 'readonly').getAll()).then(function(rows){
        var victims = (rows || []).filter(function(r){
          return isQueenGroup(r.group) && r.at !== keepAt;
        });
        if(!victims.length) return { ok:true, removed:0 };
        var store = tx(db, 'readwrite');
        return Promise.all(victims.map(function(r){ return reqP(store.delete(r.key)); }))
          .then(function(){
            clearUrls();
            invalidateApplied();
            return { ok:true, removed:victims.length };
          });
      });
    });
  }

  /* 清掉本机帝王立绘（导入新图包前先替换）。
     不清的话两次导入会叠成两套，选择时也会多出一倍。 */
  function clearKing(keepAt){
    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储' };
      return reqP(tx(db, 'readonly').getAll()).then(function(rows){
        var victims = (rows || []).filter(function(r){
          return isKingGroup(r.group) && r.at !== keepAt;
        });
        if(!victims.length) return { ok:true, removed:0 };
        var store = tx(db, 'readwrite');
        return Promise.all(victims.map(function(r){ return reqP(store.delete(r.key)); }))
          .then(function(){
            clearUrls();
            invalidateApplied();
            return { ok:true, removed:victims.length };
          });
      });
    });
  }

  /* 清掉本机妃子图（导入新图包前先替换）。
     只清妃子，帝王立绘与皇后换装各走各的通道，不能连坐。 */
  function clearConsorts(keepAt){
    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储' };
      return reqP(tx(db, 'readonly').getAll()).then(function(rows){
        var victims = (rows || []).filter(function(r){
          return !isKingGroup(r.group) && !isQueenGroup(r.group) && r.at !== keepAt;
        });
        if(!victims.length) return { ok:true, removed:0 };
        var store = tx(db, 'readwrite');
        return Promise.all(victims.map(function(r){ return reqP(store.delete(r.key)); }))
          .then(function(){
            clearUrls();
            invalidateApplied();
            return { ok:true, removed:victims.length };
          });
      });
    });
  }

  /* 从备份包（对象或 JSON 文本）恢复。
     kind==='queen' 的包按「替换」处理：先清掉本机现有皇后装扮再写入。
     kind==='king' 同理：先清掉本机帝王立绘再写入。
     kind==='consort' 只清妃子，不动帝王与皇后。

     12-04 手机导入修复：不再「整包解码压缩 → 一个巨型事务写入 → 先清后写」。
     旧做法在三五百张的包上，手机内存峰值爆掉、IDB 事务超时自动提交，
     而且先清空旧图，中途失败就新旧全丢。现在改为：
       · 小批次（一批 8 张）解码压缩后立刻用一个短事务落库；
       · 全程带同一枚批次号 stamp，旧图等全部写成功后再清（stamp 不同的才删）；
       · onProgress(done,total) 回报进度，设置页能显示进度而不是像卡死。 */
  function importPack(pack, opts){
    opts = opts || {};
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var obj = (typeof pack === 'string') ? JSON.parse(pack) : pack;
    if(!obj || !Array.isArray(obj.pics)) return Promise.resolve({ ok:false, error:'备份包格式不对' });
    var queenOnly = obj.kind === 'queen';
    var kingOnly = obj.kind === 'king';
    var consortOnly = obj.kind === 'consort';
    var stamp = Date.now();
    var total = obj.pics.length;

    return openDB().then(function(db){
      if(!db) return { ok:false, error:'浏览器不支持本地存储' };
      var n = 0, saved = 0, failed = 0;
      /* 一批 8 张：解码压缩有 runPool 之外的并发上限（批内 Promise.all 最多 8 张），
         每批一个独立短事务，避免长事务在压缩等待期间被 IDB 自动提交。 */
      function writeBatch(start){
        if(start >= total) return Promise.resolve();
        var end = Math.min(start + 8, total);
        var batch = obj.pics.slice(start, end);
        return Promise.all(batch.map(function(p, j){
          var i = start + j;
          var type = p.type || (p.isImg ? guessType(p.name) : 'video/mp4');
          var blob = b64ToBlob(p.data, type);
          if(!p.isImg) return { i:i, p:p, blob:blob, type:type, saved:0 };
          return compressImageBlob(blob, p.name || ('img' + i), type).then(function(out){
            if(out && out.blob && out.blob !== blob){
              return { i:i, p:p, blob:out.blob, type:out.type || type, saved:out.saved || 0 };
            }
            return { i:i, p:p, blob:blob, type:type, saved:0 };
          }).catch(function(){ return { i:i, p:p, blob:blob, type:type, saved:0 }; });
        })).then(function(items){
          var store = tx(db, 'readwrite');
          return Promise.all(items.map(function(it){
            var group = kingOnly ? KING_GROUP : it.p.group;
            saved += it.saved || 0;
            var rec = { key:'backup|'+group+'|'+(it.p.name||'')+'|'+it.i+'|'+stamp,
              group:group, name:it.p.name||('img'+it.i), isImg:!!it.p.isImg, blob:it.blob, type:it.type,
              order:it.p.order||it.i, at:stamp };
            return reqP(store.put(rec)).then(function(){ n++; }).catch(function(){ failed++; });
          }));
        }).then(function(){
          if(onProgress) onProgress(end, total);
          return writeBatch(end);
        });
      }
      return writeBatch(0).then(function(){
        /* 全部写成功后才删旧图：只删批次号不同的旧记录，本次刚写的一概保留。
           中途任何一步失败，旧图都还在，不会出现「导入失败+图全没」。 */
        var pre = queenOnly ? clearQueen(stamp)
                : kingOnly ? clearKing(stamp)
                : consortOnly ? clearConsorts(stamp)
                : Promise.resolve(null);
        return pre;
      }).then(function(){
        var notes = Array.isArray(obj.notes) ? obj.notes : [];
        if(!notes.length) return;
        var noteStore = metaStore(db, 'readwrite');
        return Promise.all(notes.map(function(nt){
          return reqP(noteStore.put({
            key:noteKey(nt && nt.group), group:String((nt && nt.group) || ''),
            text:String((nt && nt.text) || '').trim().slice(0, 20)
          })).catch(function(){});
        }));
      }).then(function(){
        clearUrls(); invalidateApplied();
        return { ok:true, added:n, failed:failed, savedBytes:saved };
      });
    });
  }
  function guessType(name){
    if(/\.png$/i.test(name)) return 'image/png';
    if(/\.webp$/i.test(name)) return 'image/webp';
    if(/\.gif$/i.test(name)) return 'image/gif';
    return 'image/jpeg';
  }

  /* 图片导入/导出统一走这里：视频原样，图片尽力本机压缩 */
  function normalizeBlob(blob, name, isImg, knownType){
    var type = knownType || (blob && blob.type) || (isImg ? guessType(name) : 'video/mp4');
    if(!isImg) return Promise.resolve({ blob:blob, type:type, compressed:false, saved:0 });
    return compressImageBlob(blob, name, type);
  }

  function canCompressInBrowser(){
    var hasDecoder = typeof createImageBitmap === 'function' ||
      (typeof Image === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function');
    return hasDecoder && typeof document !== 'undefined' && !!document.createElement;
  }

  function loadBitmap(blob){
    if(typeof createImageBitmap === 'function') return createImageBitmap(blob);
    return new Promise(function(res, rej){
      var u = URL.createObjectURL(blob);
      var im = new Image();
      im.onload = function(){ try{ URL.revokeObjectURL(u); }catch(e){} res(im); };
      im.onerror = function(e){ try{ URL.revokeObjectURL(u); }catch(e){} rej(e || new Error('decode failed')); };
      im.src = u;
    });
  }

  function canvasToBlob(canvas, type){
    return new Promise(function(res){
      try{
        if(canvas.toBlob){
          canvas.toBlob(function(b){ res(b || null); }, type, IMG_QUALITY);
          return;
        }
      }catch(e){}
      try{
        var data = canvas.toDataURL(type, IMG_QUALITY);
        if(!data || data.indexOf('data:' + type) !== 0){ res(null); return; }
        var comma = data.indexOf(',');
        res(b64ToBlob(comma >= 0 ? data.slice(comma + 1) : data, type));
      }catch(e){ res(null); }
    });
  }

  function isWorth(candidate, originalSize){
    if(!candidate || typeof candidate.size !== 'number') return false;
    if(!originalSize) return true;
    return candidate.size < originalSize * KEEP_RATIO;
  }

  function tryCanvasTypes(canvas, originalType, name){
    return canvasToBlob(canvas, 'image/webp').then(function(webp){
      if(webp && webp.type === 'image/webp') return { blob:webp, type:'image/webp' };
      /* 不支持 WebP 编码时，只把原本就是 JPEG 的图降级为 JPEG；PNG 保持原样以免丢透明。 */
      if(originalType === 'image/jpeg' || /\.jpe?g$/i.test(name || '')){
        return canvasToBlob(canvas, 'image/jpeg').then(function(jpg){
          return jpg && jpg.type === 'image/jpeg' ? { blob:jpg, type:'image/jpeg' } : null;
        });
      }
      return null;
    });
  }

  /* 只采纳明显更小（至少省 5%）的结果；失败一律原样返回，绝不丢图。 */
  function compressImageBlob(blob, name, type){
    var original = {
      blob:blob, type:type || (blob && blob.type) || guessType(name),
      compressed:false, saved:0
    };
    if(!blob || /\.gif$/i.test(name || '') || original.type === 'image/gif') return Promise.resolve(original);
    if(blob.size && blob.size < MIN_COMPRESS_BYTES) return Promise.resolve(original);
    if(!canCompressInBrowser()) return Promise.resolve(original);

    return loadBitmap(blob).then(function(img){
      var w = img.width || img.naturalWidth;
      var h = img.height || img.naturalHeight;
      if(!w || !h) throw new Error('空图');
      var scale = Math.min(1, MAX_IMG_EDGE / Math.max(w, h));
      var nw = Math.max(1, Math.round(w * scale));
      var nh = Math.max(1, Math.round(h * scale));
      var canvas = document.createElement('canvas');
      canvas.width = nw;
      canvas.height = nh;
      var ctx = canvas.getContext && canvas.getContext('2d');
      if(!ctx || !ctx.drawImage) throw new Error('canvas 不可用');
      ctx.drawImage(img, 0, 0, nw, nh);
      if(img.close){ try{ img.close(); }catch(e){} }
      return tryCanvasTypes(canvas, original.type, name);
    }).then(function(out){
      if(out && isWorth(out.blob, blob.size)){
        return {
          blob:out.blob, type:out.type, compressed:true,
          saved:Math.max(0, blob.size - out.blob.size)
        };
      }
      return original;
    }).catch(function(){ return original; });
  }

  /* 只解除当前会话绑定，不删 IndexedDB 里的图。 */
  function unbindFromGame(){
    QZD.ASSETS = baseAssets
      ? JSON.parse(JSON.stringify(baseAssets))
      : { emperor:[], rare:[], uncommon:[], pool:[], special:[] };
    /* 皇后也退回内建装扮：blob 地址马上要被 revoke，不还原就是一张死图 */
    if(baseQueenOutfits) QZD.QUEEN_OUTFITS = JSON.parse(JSON.stringify(baseQueenOutfits));
    try{
      if(QZD.queen && QZD.queen.refreshPortrait) QZD.queen.refreshPortrait();
    }catch(e){}
    if(QZD.state && QZD.state.settings) QZD.state.settings.userpicsEnabled = false;
    /* 帝王立绘也退回内建，否则 emperorPortrait 还指着马上要被 revoke 的 blob */
    if(QZD.ASSETS) QZD.ASSETS.emperorKeys = [];
    if(QZD.state){
      var be = (baseAssets && baseAssets.emperor) || [];
      QZD.state.emperorPortraitKey = '';
      if(!be.length || be.indexOf(QZD.state.emperorPortrait) < 0){
        QZD.state.emperorPortrait = be[0] || '';
      }
    }
    clearUrls();
    invalidateApplied();
    return Promise.resolve({ ok:true });
  }

  /* 把本机图包应用到游戏：
     1) 生成清单覆盖 QZD.ASSETS（新选秀/新抽卡自动用本机图）
     2) 已存在妃子按 rareKey 重新绑定 poses/img（刷新旧妃子的图）
     返回统计供 UI 提示。 */
  function applyToGame(){
    appliedPromise = toManifest().then(function(m){
      window.QZD = window.QZD || {};
      /* 帝王立绘：本机导入了「帝王」图包就用它，没有就用内建立绘。
         不能直接置空 —— 否则「换头像」里一张都没有。 */
      if(!(m.emperor && m.emperor.length)){
        m.emperor = (baseAssets && baseAssets.emperor) ? baseAssets.emperor.slice() : [];
        m.emperorKeys = [];
      }
      /* 只导了帝王 / 皇后时，toManifest 里没有任何妃子组。
         这时候要是照旧整个替换，全库妃子图会被清成占位小人 —— 妃子清单必须保持磁盘原样。 */
      var hasConsort = ((m.rare || []).length + (m.uncommon || []).length +
                        (m.pool || []).length + (m.special || []).length) > 0;
      if(!hasConsort && baseAssets){
        m.rare = (baseAssets.rare || []).slice();
        m.uncommon = (baseAssets.uncommon || []).slice();
        m.pool = (baseAssets.pool || []).slice();
        m.special = (baseAssets.special || []).slice();
        m.poolKeys = [];
        m.groups = baseAssets.groups || {};
      }
      /* 本机图包没带 groups（只导了帝王/皇后）时，磁盘清单的那份接着用 */
      if(!m.groups || !Object.keys(m.groups).length){
        m.groups = (baseAssets && baseAssets.groups) || {};
      }
      QZD.ASSETS = m;
      if(QZD.state && QZD.state.settings) QZD.state.settings.userpicsEnabled = true;
      var rebound = 0;
      var consorts = (QZD.state && QZD.state.consorts) || [];
      var AN = (typeof QZD !== 'undefined' && QZD.assetNames) ? QZD.assetNames : null;
      function entryFor(c){
        var key = c.rareKey;
        if(!key) return null;
        if(c.tier === 'uncommon'){
          var u = (m.uncommon || []).filter(function(e){ return e.folder === key; })[0];
          if(u) return u;
        }
        var r = (m.rare || []).filter(function(e){ return e.folder === key; })[0];
        if(r) return r;
        var s = (m.special || []).filter(function(e){ return e.folder === key || e.name === key; })[0];
        return s || null;
      }
      /* 12-02 普通妃子（无 rareKey）的立绘取自 pool，刷新后 blob 失效会被剥离。
         稀世/稀有妃子靠 rareKey 重绑，普通妃子却没有——这正是「普通妃子老是
         变程序化头像」的根因。这里给它们从新 pool 稳定重分配一张。 */
      var pool = (m.pool || []).slice();
      var poolKeys = (m.poolKeys || []).slice();
      function hashIdx(id, n){
        var h = 0, s = String(id || '');
        for(var i=0;i<s.length;i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return n ? (h % n) : 0;
      }
      var usedPool = {};   /* 普通妃子之间尽量不撞图 */
      /* 老图包/本机导入里多张图的文件夹：按 rareKey 认，认不到就按当前 img 反查。
         一个文件夹只归一位妃子（claimed），别让两位娘娘共用同一套图。 */
      var groupMap = (m.groups && Object.keys(m.groups).length)
        ? m.groups : ((baseAssets && baseAssets.groups) || {});
      var claimedGroup = {};
      function groupOf(c){
        var key = c.rareKey;
        if(key && groupMap[key] && groupMap[key].length > 1 && !claimedGroup[key]){
          claimedGroup[key] = true;
          return { key:key, poses:groupMap[key] };
        }
        if(c.img){
          for(var g in groupMap){
            if(claimedGroup[g]) continue;
            if(groupMap[g] && groupMap[g].length > 1 && groupMap[g].indexOf(c.img) >= 0){
              claimedGroup[g] = true;
              return { key:g, poses:groupMap[g] };
            }
          }
        }
        return null;
      }
      consorts.forEach(function(c){
        /* 皇后立绘只认 QUEEN_OUTFITS（换装通道），不能进 pool 分配：
           她既没有 rareKey，也不属于玩家图包，一旦落到 pool 分支就会被
           换上一张普通妃子的照片，而且会把 poses 压成单张。 */
        if(!c || c.isQueen) return;
        var e = entryFor(c);
        /* 旧档里若名字还是文件夹号（01 / 新建文件夹…），顺手回流成雅名；
           玩家自己改过的名字不动。视频-only 条目没有 poses 也要改名。 */
        var folderish = !c.name || c.name === c.rareKey ||
          (AN && AN.isPlaceholder && AN.isPlaceholder(c.name));
        if(e && e.name && folderish) c.name = e.name;
        if(e && e.poses && e.poses.length){
          c.poses = e.poses.slice();
          c.img = e.poses[0];
          if(e.video) c.video = e.video;
          if(c.poseIndex >= c.poses.length) c.poseIndex = 0;
          rebound++;
          return;
        }
        /* 1–2 张的目录不在稀有池里，但「一个文件夹 = 一个人」还成立：
           认回她的文件夹，整套姿态一起绑（点立绘可切换）。 */
        var grp = groupOf(c);
        if(grp){
          c.poses = grp.poses.slice();
          var gi = c.img ? c.poses.indexOf(c.img) : -1;
          if(gi < 0) gi = 0;
          c.poseIndex = gi;
          c.img = c.poses[gi];
          if(!c.rareKey) c.rareKey = grp.key;
          rebound++;
          return;
        }
        /* 无 rareKey（普通妃子）或图包里找不到对应条目：从 pool 稳定重分配。
           优先认回上次分到的那张（c.picKey），只有图被删了才重新按 id 取模，
           这样增删别的图不会把已有妃子的立绘顺移。 */
        if(pool.length){
          var idx = -1;
          if(c.picKey){
            for(var pk = 0; pk < poolKeys.length; pk++){
              if(poolKeys[pk] === c.picKey && !usedPool[pool[pk]]){ idx = pk; break; }
            }
          }
          if(idx < 0){
            idx = hashIdx(c.id, pool.length);
            /* 撞图则往后找一张没被占用的 */
            for(var t=0; t<pool.length && usedPool[pool[idx]]; t++) idx = (idx + 1) % pool.length;
          }
          usedPool[pool[idx]] = true;
          c.picKey = poolKeys[idx] || '';
          c.img = pool[idx];
          c.poses = [pool[idx]];
          c.poseIndex = 0;
          rebound++;
        }
      });
      /* 12-02 选秀候选同样会丢图（刷新后 blob 失效、候选也被剥离） */
      var cand = (QZD.state && QZD.state.xuanxiu && Array.isArray(QZD.state.xuanxiu.candidates))
        ? QZD.state.xuanxiu.candidates : [];
      cand.forEach(function(c){
        if(!c) return;
        var e = entryFor(c);
        if(e && e.poses && e.poses.length){
          c.poses = e.poses.slice(); c.img = e.poses[0];
          if(e.video) c.video = e.video;
        }else if(pool.length && !c.rareKey){
          var ci = hashIdx(c.id, pool.length);
          for(var t=0; t<pool.length && usedPool[pool[ci]]; t++) ci = (ci + 1) % pool.length;
          usedPool[pool[ci]] = true;
          c.img = pool[ci]; c.poses = [pool[ci]];
        }
      });
      /* 皇后换装：本机图包里有「皇后/<装扮>/」就整套替换内建清单，
         没上传则还原内建默认装 —— 保证皇后任何情况下都有衣服穿、不会空白。 */
      var queenN = 0;
      if((m.queen || []).length){
        queenN = m.queen.length;
        QZD.QUEEN_OUTFITS = {
          root: (baseQueenOutfits && baseQueenOutfits.root) || 'assets/images/皇后',
          outfits: m.queen.map(function(o){
            return {
              name: o.name, folder: o.folder,
              images: (o.poses || []).slice(),
              cover: o.cover || (o.poses && o.poses[0]) || ''
            };
          })
        };
      }else if(baseQueenOutfits){
        QZD.QUEEN_OUTFITS = JSON.parse(JSON.stringify(baseQueenOutfits));
      }
      /* 皇后若已被旧版误换过图，这里按换装清单复原一次（无损：装扮未变） */
      try{
        if(QZD.queen && QZD.queen.refreshPortrait) QZD.queen.refreshPortrait();
      }catch(e){}
      /* 皇帝立绘：选了哪张记在 emperorPortraitKey 上 —— blob 地址每次刷新都变，
         存地址认不回来。只有导入过图包（有 key）时才动 state，
         否则会把用户在内建几张里挑的那张顶回第一张。 */
      var eKeys = (QZD.ASSETS && QZD.ASSETS.emperorKeys) || [];
      if(QZD.state && eKeys.length){
        var wantK = QZD.state.emperorPortraitKey;
        var wantI = wantK ? eKeys.indexOf(wantK) : -1;
        if(wantI < 0) wantI = 0;
        QZD.state.emperorPortrait = QZD.ASSETS.emperor[wantI];
        QZD.state.emperorPortraitKey = eKeys[wantI] || '';
      }else if(QZD.state){
        QZD.state.emperorPortraitKey = '';
      }
      /* 不落盘 blob: 地址：它只在本次页面有效，state.js 保存时也会剥离。 */
      return { ok:true, rare:(m.rare||[]).length, special:(m.special||[]).length,
               pool:(m.pool||[]).length, queen:queenN, rebound:rebound };
    });
    return appliedPromise;
  }

  /* 图包清空 / 从没导过：存档里的 blob 地址会被 stripTransient 剥成空串，
     普通妃子（无 rareKey）就再也没人管，一直挂着占位小人。
     这里只补「确实坏了」的那些（空串或 blob），有正常磁盘路径的一律不动。
     按 id 稳定取模 + 撞图顺延，同一份存档每次补出来的都是同一张。 */
  function repairBrokenPools(m){
    var pool = (m && m.pool) || [];
    if(!pool.length || !QZD.state || !Array.isArray(QZD.state.consorts)) return 0;
    /* 只从「散图」里挑：属于某个文件夹的图是那位娘娘的整套姿态，
       补给别人就等于两个人共用一个文件夹（还会被 rebindPoses 认成她的）。 */
    var inGroup = {};
    var G = (m && m.groups) || {};
    Object.keys(G).forEach(function(k){ (G[k] || []).forEach(function(p){ inGroup[p] = 1; }); });
    var solo = pool.filter(function(p){ return !inGroup[p]; });
    var src = solo.length ? solo : pool;
    var used = {};
    QZD.state.consorts.forEach(function(c){
      if(c && c.img && String(c.img).indexOf('blob:') !== 0) used[c.img] = true;
    });
    var fixed = 0;
    QZD.state.consorts.forEach(function(c){
      if(!c || c.isQueen) return;
      var img = String(c.img || '');
      if(img && img.indexOf('blob:') !== 0) return;    /* 图还在，不碰 */
      var h = 0, s = String(c.id || '');
      for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      var idx = h % src.length;
      for(var t = 0; t < src.length && used[src[idx]]; t++) idx = (idx + 1) % src.length;
      used[src[idx]] = true;
      c.img = src[idx];
      c.poses = [src[idx]];
      c.poseIndex = 0;
      c.picKey = '';
      fixed++;
    });
    return fixed;
  }

  /* 启动空闲时按需应用：每个用户的图包只存在自己的浏览器 IndexedDB，
     这里临时 count 一次避免空包也走 blob URL 生成。 */
  function ensureApplied(){
    if(appliedPromise) return appliedPromise;
    if(QZD.state && QZD.state.settings && QZD.state.settings.userpicsEnabled === false)
      return Promise.resolve({ ok:false, skipped:true });
      appliedPromise = count().then(function(n){
        if(!n){
          /* 图包为空（从没导过 / 刚清空）：皇后退回内建默认装。
             不退回的话，上一轮生成的 blob 地址已被 revoke，皇后会变成死图。 */
          if(baseQueenOutfits){
            QZD.QUEEN_OUTFITS = JSON.parse(JSON.stringify(baseQueenOutfits));
            try{
              if(QZD.queen && QZD.queen.refreshPortrait) QZD.queen.refreshPortrait();
            }catch(e){}
          }
          /* 帝王立绘同理：退回内建那几张，别留着已 revoke 的 blob 地址 */
          if(baseAssets && baseAssets.emperor && QZD.ASSETS){
            QZD.ASSETS.emperor = baseAssets.emperor.slice();
            QZD.ASSETS.emperorKeys = [];
            if(QZD.state && (baseAssets.emperor.indexOf(QZD.state.emperorPortrait) < 0)){
              QZD.state.emperorPortrait = baseAssets.emperor[0] || '';
              QZD.state.emperorPortraitKey = '';
            }
          }
          /* 图包清空后，普通妃子的 blob 立绘已经被剥成空串，
             从磁盘池补回来，别让她们一直是占位小人 */
          var fixed = repairBrokenPools(baseAssets);
          return { ok:false, empty:true, fixed:fixed };
        }
      return applyToGame();
    }).catch(function(){ return { ok:false }; });
    return appliedPromise;
  }

  /* 外部刷新了素材清单（设置→刷新立绘素材）后，把「内建底稿」也换掉，
     否则清空图包时会把旧清单还回去；换完再叠一次本机图包，
     否则刚导入的帝王立绘 / 皇后装扮会被新清单冲掉。 */
  function rebase(assets, outfits){
    if(assets){ try{ baseAssets = JSON.parse(JSON.stringify(assets)); }catch(e){} }
    if(outfits){ try{ baseQueenOutfits = JSON.parse(JSON.stringify(outfits)); }catch(e){} }
    invalidateApplied();
    return ensureApplied();
  }

  QZD.userpics = {
    importFiles: importFiles, importPack: importPack, exportPack: exportPack,
    exportQueenPack: exportQueenPack, clearQueen: clearQueen,
    exportKingPack: exportKingPack, clearKing: clearKing,
    exportConsortPack: exportConsortPack, clearConsorts: clearConsorts,
    list: list, count: count, clear: clear, recompress: recompress, toManifest: toManifest,
    groupNotes: groupNotes, setNote: setNote,
    applyToGame: applyToGame, ensureApplied: ensureApplied, unbindFromGame: unbindFromGame,
    repairBrokenPools: repairBrokenPools,
    rebase: rebase,
    urlOf: urlOf, clearUrls: clearUrls, relOf: relOf, groupOf: groupOf,
    isQueenGroup: isQueenGroup, QUEEN_PREFIX: QUEEN_PREFIX, queenPack: queenPack,
    isKingGroup: isKingGroup, KING_GROUP: KING_GROUP,
    IMG_RE: IMG_RE, VID_RE: VID_RE,
    MAX_IMG_EDGE: MAX_IMG_EDGE, IMG_QUALITY: IMG_QUALITY,
    compressImageBlob: compressImageBlob
  };
})();
