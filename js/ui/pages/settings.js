/* 设置 —— 单页直排，不分内部 tab */
(function(){
  var UI = QZD.ui;
  var CFG = QZD.config;

  function kvRow(k, v){
    return '<div class="setting-row"><span class="k">' + k + '</span><span class="v">' + (v == null ? '—' : v) + '</span></div>';
  }
  /* 压缩省下的字节 → 「（压缩省 X MB）」；没省就返回空串，别在提示里挂个 0 */
  function savedTxt(n){
    var mb = Math.round((n || 0) / 1048576 * 10) / 10;
    return mb > 0 ? '（压缩省 ' + mb + 'MB）' : '';
  }
  /* 导出妃子图包：普通池几百张，先问一句要不要一起带 */
  function exportConsortPackDialog(){
    if(!QZD.userpics || !QZD.userpics.exportConsortPack){ UI.toast('图包模块未加载'); return; }
    var A = QZD.ASSETS || {};
    var groups = (A.rare || []).length + (A.uncommon || []).length + (A.special || []).length;
    var pool = (A.pool || []).length;
    var m = UI.modal({
      title: '导出妃子图包',
      body:
        '<p>把妃子立绘打包成一个 .json。传到手机后，用下面的「导入备份文件」选中它即可。</p>' +
        '<p class="card-note">' +
          '成组的（绝色 / 稀有 / 特殊）：' + groups + ' 位。' +
          (pool ? '普通池另有 ' + pool + ' 张，一起带体积会大不少。' : '') +
        '</p>' +
        '<p class="card-note">打包时会自动压缩（长边 1200、WebP），不带原图；手机导入时也会再压一轮。</p>' +
        '<div class="btn-row">' +
          '<button class="btn primary" data-consort-export="groups">只导成组的</button>' +
          (pool ? '<button class="btn ghost" data-consort-export="all">连普通池一起（' + pool + ' 张）</button>' : '') +
        '</div>',
      ok: false, cancelText: '关闭'
    });
    m.root.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-consort-export]');
      if(!b) return;
      var withPool = b.getAttribute('data-consort-export') === 'all';
      m.close();
      runConsortExport(withPool);
    });
  }

  function runConsortExport(withPool){
    UI.toast('正在打包妃子图包…');
    QZD.userpics.exportConsortPack({
      includePool: withPool,
      onProgress: function(d, t){ if(d === t || d % 20 === 0) UI.toast('打包中 ' + d + '/' + t); }
    }).then(function(pack){
      if(!pack.pics.length){ UI.toast('没有可导出的妃子图'); return; }
      var blob = new Blob([JSON.stringify(pack)], { type:'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = '勤政殿-妃子图包-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
      var mb = (blob.size / 1048576).toFixed(1);
      var sv = Math.round((pack.savedBytes || 0) / 1048576 * 10) / 10;
      UI.toast('已导出 ' + pack.pics.length + ' 张 · ' + mb + 'MB' +
               (sv > 0 ? '（打包时压缩，省 ' + sv + 'MB）' : ''));
    }).catch(function(err){ UI.toast('导出失败：' + (err && err.message || err)); });
  }

  /* 异步填充本机图包计数（IDB 计数是异步的，渲染后补填） */
  function updateUpicCount(){
    var el = document.getElementById('upic-count');
    if(!el) return;
    if(!QZD.userpics || !QZD.userpics.count){ el.textContent = '不支持'; return; }
    QZD.userpics.count().then(function(n){ el.textContent = n + ' 张（本机）'; });
    updateUpicNotes();
  }
  /* 异步填充分组备注名（每个用户的图包各自命名，随备份导出） */
  function updateUpicNotes(){
    var el = document.getElementById('upic-notes');
    if(!el) return;
    if(!QZD.userpics || !QZD.userpics.groupNotes){ el.innerHTML = ''; return; }
    QZD.userpics.groupNotes().then(function(notes){
      var groups = Object.keys(notes || {}).sort();
      if(!groups.length){
        el.innerHTML = '<p class="card-note" style="margin:10px 0 0">导入图包后，可给每个分组起自己的备注名。</p>';
        return;
      }
      el.innerHTML = '<p class="card-note" style="margin:10px 0 4px">分组备注 · 会随备份导出</p>' +
        groups.map(function(g){
          var esc = UI.fmt.escape;
          return '<div class="setting-row"><span class="k">' + esc(g) + '</span>' +
            '<span class="v"><input data-note-group="' + esc(g) + '" maxlength="20" ' +
            'placeholder="自定义名称" value="' + esc(notes[g] || '') + '"></span></div>';
        }).join('');
    }).catch(function(){});
  }
  function setUserpicsEnabled(on){
    QZD.state.settings = QZD.state.settings || {};
    QZD.state.settings.userpicsEnabled = !!on;
    if(QZD.stateIO && QZD.stateIO.save) QZD.stateIO.save();
  }
  /* ---------- 12-01 布局/声音诊断（用户 F12 不可用时替代控制台） ----------
     布局自检行显示关键几何数字；「复制诊断」把完整信息（窗口/网格列/各容器宽高/
     当前页/Electron 与否/声音状态/UA）复制到剪贴板，粘贴给 AI 即可遥感诊断。 */
  function layoutDiag(){
    /* 桩环境/老WebView 可能没有 getBoundingClientRect —— 防御取值，不抛错 */
    function cw(el){ try { return el && el.getBoundingClientRect ? Math.round(el.getBoundingClientRect().width) : -1; }catch(e){ return -1; } }
    function ch(el){ try { return el && el.getBoundingClientRect ? Math.round(el.getBoundingClientRect().height) : -1; }catch(e){ return -1; } }
    var app = document.querySelector('.app');
    var sb = document.querySelector('.sidebar');
    var main = document.querySelector('.main');
    var pr = document.getElementById('page-root');
    var pomo = document.getElementById('pomo-root');
    var cols = '?';
    try { cols = app ? getComputedStyle(app).gridTemplateColumns : '?'; }catch(e){}
    var L = [];
    L.push('窗口 ' + window.innerWidth + '×' + window.innerHeight + ' · 缩放 ' + (window.devicePixelRatio || 1));
    L.push('.app 网格列 ' + cols);
    L.push('侧栏 ' + cw(sb) + 'px · 主区 ' + cw(main) + 'px · 内容区 ' + cw(pr) + '×' + ch(pr) + 'px');
    L.push('专注卡 ' + cw(pomo) + '×' + ch(pomo) + 'px');
    L.push('当前页 ' + (QZD.ui && QZD.ui.current ? QZD.ui.current() : '?'));
    L.push('Electron ' + (window.QZDNative ? '是' : '否（浏览器）'));
    try { L.push('standalone ' + (matchMedia('(display-mode: standalone)').matches ? '是' : '否')); }catch(e){}
    L.push('声音 ' + ((QZD.ui && QZD.ui.beat && QZD.ui.beat.state) ? JSON.stringify(QZD.ui.beat.state()) : '?'));
    L.push('UA ' + String(navigator.userAgent || '?').slice(0, 120));
    return L.join('\n');
  }
  function fallbackCopy(text){
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
    } catch(e){}
  }
  function copyDiag(){
    var text = layoutDiag();
    var done = function(){ UI.toast('诊断信息已复制 · 粘贴给 AI 即可'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallbackCopy(text); done(); });
    }else{ fallbackCopy(text); done(); }
  }

  UI.register('settings', function(){
    /* 本页 DOM 落地后异步补填图包计数（IDB 异步） */
    setTimeout(updateUpicCount, 0);
    setTimeout(updateUpicNotes, 0);
    var s = QZD.state || {};
    var meta = s.meta || {};
    var set = s.settings || {};
    var stateIO = QZD.stateIO || {};
    var backend = (stateIO.backend && stateIO.backend() === 'local') ? 'localStorage（本地存档）' : '仅内存（刷新即丢失）';
    var desktop = !!(window.QZDNative && window.QZDNative.isDesktop && window.QZDNative.backupSave);
    var hasSave = false;
    try { hasSave = !!localStorage.getItem(CFG.SAVE_KEY); } catch(e){}
    var last = (QZD.backup && QZD.backup.lastDate) ? QZD.backup.lastDate() : '';
    var A = QZD.ASSETS || { emperor: [], rare: [], pool: [] };
    var ec = (A.emperor || []).length, rc = (A.rare || []).length, pc = (A.pool || []).length;
    var fmtTime = UI.fmt && UI.fmt.time ? UI.fmt.time : function(v){ return v || '—'; };
    var fmtEsc = UI.fmt && UI.fmt.escape ? UI.fmt.escape : function(v){ return String(v == null ? '' : v); };

    return (
      /* ===== 帝王设置 ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">帝 王 设 置</span></div>' +
        /* 12-01 国号：七雄背景诸侯王 → 称帝，称号由帝阶自动决定 */
        '<div class="field">' +
          '<label for="realm-name">国号（称王时「X王」，称帝后「X皇」）</label>' +
          '<input id="realm-name" maxlength="6" value="' + fmtEsc(meta.realmName || '勤') + '">' +
        '</div>' +
        '<div class="btn-row"><button class="btn primary" data-act="save-realm">保存国号</button></div>' +
        '<p class="card-note">当前称号：<b>' +
          fmtEsc((QZD.titles && QZD.titles.current) ? QZD.titles.current().title : '勤王') +
          '</b>' +
          ((QZD.titles && QZD.titles.progress && !QZD.titles.progress().done)
            ? ' · 距称帝还差 ' + Math.max(0, QZD.titles.progress().need - QZD.titles.progress().have) + ' 分专注'
            : ' · 已称帝') + '</p>' +
        /* 11-18：状态与操作按钮合并到同一行（此前每项占两行，太长） */
        '<div class="setting-row"><span class="k">专注时免打扰</span><span class="setting-act">' +
          '<span class="v">' + (set.focusQuiet ? '已开启' : '已关闭') + '</span>' +
          '<button class="btn ghost sm" data-act="toggle-quiet">' +
          (set.focusQuiet ? '关闭' : '开启') + '</button></span></div>' +
        '<div class="setting-row"><span class="k">专注时收起侧栏</span><span class="setting-act">' +
          '<span class="v">' + (set.zen ? '已开启' : '已关闭') + '</span>' +
          '<button class="btn ghost sm" data-act="toggle-zen">' +
          (set.zen ? '关闭' : '开启') + '</button></span></div>' +
        /* 12-03 知音提醒：隔一阵轻轻催一折，避免越拖越不想打开奏折 */
        '<div class="setting-row"><span class="k">知音提醒 <small>（隔一阵轻轻催一折）</small></span>' +
          '<span class="setting-act">' +
          '<span class="v">' + (set.nudgeEnabled === false ? '已关闭'
            : ('每 ' + (set.nudgeInterval || 45) + ' 分钟')) + '</span>' +
          '<button class="btn ghost sm" data-act="toggle-nudge">' +
          (set.nudgeEnabled === false ? '开启' : '关闭') + '</button>' +
          '<button class="btn ghost sm" data-act="cycle-nudge">改间隔</button>' +
          '<button class="btn ghost sm" data-act="test-nudge">试一下</button></span></div>' +
        '<div class="card-note">专注中、有弹窗、已在奏折页时不打扰；只能点「去奏折」收起，每天最多 8 次。收工后 20 分钟没再专注会提醒一次。</div>' +
        /* 12-07 励志语录：嵌入式短句，不弹窗 */
        '<div class="setting-row"><span class="k">励志语录 <small>（嵌在卡片里，不弹窗）</small></span>' +
          '<span class="setting-act"><span class="v">' +
          (set.quoteEnabled === false ? '已关闭' : '已开启') + '</span>' +
          '<button class="btn ghost sm" data-act="toggle-quote">' +
          (set.quoteEnabled === false ? '开启' : '关闭') + '</button></span></div>' +
        /* 12-01 深玩法门禁：只展示门槛进度，无绕过开关（锁就是真锁） */
        (function(){
          if(!QZD.gates || !QZD.gates.gatedPages) return '';
          var lines = QZD.gates.gatedPages().map(function(pid){
            var info = QZD.gates.lockInfo(pid);
            var nm = ({roster:'与她相处', conquest:'御案征伐', treasure:'珍宝阁'})[pid] || pid;
            return nm + (info ? '（还差：单场 ' + info.longest + '/' + info.min +
              ' 或总量 ' + info.done + '/' + info.total + '）' : '（已开放）');
          });
          return '<div class="card-note">深玩法门槛（专注达标即开，无绕过）：' + lines.join(' · ') + '</div>';
        })() +
        /* 12-02 A1 常驻目标模板：跨日自动生成当日打卡目标 */
        '<div class="setting-row" style="align-items:flex-start">' +
          '<span class="k">常驻目标 <small>（最多3条，跨日自动带入）</small></span>' +
          '<span class="setting-act"><input id="standing-goals" maxlength="120" ' +
            'placeholder="用逗号分隔，例：早睡, 运动30分, 复盘" ' +
            'value="' + fmtEsc((set.standingGoals || []).join(', ')) + '" ' +
            'style="width:min(320px,52vw);padding:5px 8px">' +
            '<button class="btn ghost sm" data-act="save-standing">保存</button></span></div>' +
        '<div class="setting-row"><span class="k">环境音与提示音</span><span class="setting-act">' +
          '<span class="v">' + ((QZD.ambience && QZD.ambience.isEnabled && QZD.ambience.isEnabled()) ? '已开启' : '已关闭') + '</span>' +
          '<button class="btn ghost sm" data-act="toggle-ambience">' +
          ((QZD.ambience && QZD.ambience.isEnabled && QZD.ambience.isEnabled()) ? '关闭' : '开启') + '</button>' +
          '<button class="btn ghost sm" data-act="test-sound">试听</button></span></div>' +
        '<div class="card-note">主屏平时安静，不常驻背景音。只在三种情形出声：' +
          '专注中＝柔和粉噪 · 侍寝大屏＝和弦 · 收工/办结/危机等＝短提示音。切后台静音，设置会保存。</div>' +
        /* 12-01 声音状态自检：让"有没有声"可自查，不再靠猜 */
        (function(){
          var B = QZD.ui && QZD.ui.beat;
          var A = QZD.ambience;
          if(!B || !A) return '';
          var st = (B.state && B.state()) || {};
          var txt;
          if(st.available === false) txt = '此浏览器不支持 Web Audio';
          else if(st.context === 'running') txt = '音频运行中 · ' +
            ((A.isArmed && A.isArmed()) ? '环境音已启动' : '环境音待首次手势');
          else if(st.context === 'suspended') txt = '音频被浏览器挂起 · 点一下页面任意处解锁';
          else txt = '音频未启动（首次点击页面后开始）';
          return '<div class="setting-row"><span class="k">声音状态</span>' +
            '<span class="setting-act"><span class="v">' + txt + '</span></span></div>';
        })() +
        /* 12-01 布局自检：窗口/内容区/网格列的真实数字，错位诊断用 */
        (function(){
          function cw(el){ try { return el && el.getBoundingClientRect ? Math.round(el.getBoundingClientRect().width) : -1; }catch(e){ return -1; } }
          var app = document.querySelector('.app');
          var pr = document.getElementById('page-root');
          var cols = '?';
          try { cols = app ? getComputedStyle(app).gridTemplateColumns : '?'; }catch(e){}
          return '<div class="setting-row"><span class="k">布局自检</span>' +
            '<span class="setting-act"><span class="v">窗口 ' + window.innerWidth + '×' + window.innerHeight +
            ' · 内容区 ' + cw(pr) + 'px · 网格列 ' + cols + '</span>' +
            '<button class="btn ghost sm" data-act="copy-diag" title="复制完整诊断信息给 AI">复制诊断</button></span></div>';
        })() +
        '<div class="setting-row"><span class="k">快捷键</span><span class="setting-act">' +
          '<span class="v">空格 暂停 · E 收工 · R 歇 · N 灵感 · G/M/W/H 跳转 · ? 说明</span>' +
          '<button class="btn ghost sm" data-act="hotkeys">查看</button></span></div>' +
        /* 11-29 爱好谱：选 2-3 个真爱好，歇时做对应休息法攒闲情（非消耗品） */
        (function(){
          var opts = (QZD.rest && QZD.rest.hobbyOptions) ? QZD.rest.hobbyOptions() : [];
          var picked = (QZD.rest && QZD.rest.selectedHobbies) ? QZD.rest.selectedHobbies() : [];
          if(!opts.length) return '';
          var chips = opts.map(function(h){
            var on = picked.indexOf(h.id) >= 0;
            return '<button class="chip sm' + (on ? ' active' : '') + '" data-act="hobby|' + h.id +
              '" title="' + fmtEsc(h.desc) + '">' + fmtEsc(h.name) + (on ? ' ✓' : '') + '</button>';
          }).join('');
          var lv = QZD.rest && QZD.rest.leisure ? QZD.rest.leisure() : { total:0 };
          return '<div class="setting-row" style="align-items:flex-start"><span class="k">休息爱好 <small>（最多 3 个）</small></span>' +
            '<span class="setting-act"><span class="v">闲情 ' + (lv.total || 0) + '</span>' +
            '<span class="chip-row">' + chips + '</span></span></div>';
        })() +
      '</section>' +

      /* ===== 存档信息 ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">存 档 信 息</span></div>' +
        (!(window.QZDNative && window.QZDNative.isDesktop) || hasSave ? ''
          : '<div class="card-note" style="margin-bottom:10px">🖥️ 桌面版首次启动，存档是全新的。' +
            '想沿用浏览器版进度：先在浏览器版「设置 → 导出存档」拿到 JSON，再点下面「导入存档」选择它即可。</div>') +
        kvRow('存档键', CFG.SAVE_KEY) +
        kvRow('结构版本', meta.schemaVersion) +
        kvRow('存档方式', backend) +
        kvRow('建档时间', fmtTime(meta.createdAt)) +
        kvRow('最近存档', fmtTime(meta.lastSavedAt)) +
        kvRow('每日重置', meta.lastDailyReset) +
        '<div class="btn-row" style="margin-top:16px">' +
          '<button class="btn ghost" data-act="export">导出存档</button>' +
          '<button class="btn ghost" data-act="import">导入存档</button>' +
          '<button class="btn danger" data-act="wipe">清档重开</button>' +
          '<input type="file" id="import-file" accept=".json,application/json" hidden>' +
        '</div>' +
      '</section>' +

      /* ===== 自动备份 ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">自 动 备 份</span></div>' +
        '<p style="margin:0 0 10px;font-size:12px;color:var(--ink2)">桌面版每天首次启动，自动把存档备份到 ' +
          '<code>reports/backup-日期.json</code>（只保留最近 7 份），并同步导出 ' +
          '<code>weekly-latest.json</code> 供每周定时任务读取。</p>' +
        kvRow('最近备份', last || '尚未备份') +
        '<div class="btn-row" style="margin-top:10px">' +
          '<button class="btn primary" data-act="backup-now">立即备份</button>' +
        '</div>' +
        (desktop ? '' : '<p style="margin:8px 0 0;font-size:11px;color:var(--ink2)">浏览器版没有文件权限，请用「导出存档」手动保存。</p>') +
      '</section>' +

      /* ===== 自带图包（隐私：图只在本机，不随游戏发布） ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">自 带 图 包</span>' +
          '<span class="card-note">图只存本机 · 别人看不到</span></div>' +
        '<p style="margin:0 0 12px;font-size:12px;color:var(--ink2)">游戏本体不含妃子图。点「导入图包」选你自己的图片文件夹，' +
        '按文件夹自动分组（一个文件夹=一位妃子，多图=多姿态）。图存在这台设备，不会上传。<br>' +
        '再导入会替换旧妃子图（帝王立绘、皇后换装不受影响），不会和新图混在一起。</p>' +
        kvRow('本机图包', '<span id="upic-count">读取中…</span>') +
        '<div id="upic-notes"></div>' +
        '<div class="btn-row" style="flex-wrap:wrap;gap:6px">' +
          '<button class="btn primary" data-act="import-pics">导入图包</button>' +
          '<button class="btn" data-act="apply-pics">应用本机图包</button>' +
          '<button class="btn" data-act="export-pics">导出备份</button>' +
          '<button class="btn ghost" data-act="export-consorts">导出妃子图包</button>' +
          '<button class="btn" data-act="compact-pics">压缩现有图包</button>' +
          '<button class="btn ghost" data-act="clear-pics">清空图包</button>' +
        '</div>' +
        '<p style="margin:8px 0 0;font-size:11px;color:var(--ink2)">' +
          '换设备：先在旧设备「导出备份」存成文件，再到新设备「导入备份」恢复。' +
          '图包与存档分开存，清存档不会丢图。' +
        '</p>' +
        '<p style="margin:4px 0 0;font-size:11px;color:var(--ink2)">' +
          '皇帝立绘、皇后换装各有独立的 .json 备份：总览 → 点头像「换」、名册 → 皇后 → 更衣。' +
        '</p>' +
        '<div class="btn-row" style="margin-top:8px">' +
          '<button class="btn ghost" data-act="import-pic-pack">导入备份文件</button>' +
        '</div>' +
      '</section>' +

      /* ===== 立绘素材（桌面版扫描 / 兼容旧流程） ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">立 绘 素 材</span></div>' +
        '<p style="margin:0 0 12px;font-size:12px;color:var(--ink2)">往 <code>assets/images/</code> 丢新图即新增普通/稀有妃嫔；' +
        '新建子文件夹（放多张图）即新增一位绝色妃嫔。改完点下面按钮刷新，无需开终端。</p>' +
        kvRow('当前素材', '帝王 ' + ec + ' · 绝色 ' + rc + ' · 普通池 ' + pc) +
        '<div class="btn-row"><button class="btn primary" data-act="refresh-assets">刷新立绘素材</button></div>' +
        '<p style="margin:8px 0 0;font-size:11px;color:var(--ink2)">' +
          (desktop
            ? '桌面版：直接扫描目录并重写清单，立即生效。'
            : '浏览器版：点按钮后请选择 assets/images 里的图片；或双击 <code>gen_assets.bat</code> 一键生成（推荐）。') +
        '</p>' +
      '</section>' +

      /* ===== 测试工具 ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">测 试 工 具</span></div>' +
        '<p class="card-note" style="margin:0 0 8px">仅供调试 / 体验，正式游玩请勿使用。</p>' +
        '<div class="btn-row debug-tools">' +
          '<button class="btn ghost" data-act="debug-money">＋500 金钱</button>' +
          '<button class="btn ghost" data-act="debug-guo">＋200 国力</button>' +
          '<button class="btn ghost" data-act="debug-res-all">＋全套资源</button>' +
          '<button class="btn ghost" data-act="debug-dims">＋全套四维</button>' +
        '</div>' +
      '</section>' +

      /* ===== 历代年表（11-19 传代沉淀，永久保存） ===== */
      '<section class="card">' +
        '<div class="card-head"><span class="card-title">历 代 年 表</span>' +
          '<span class="card-note">' + ((s.chronicle || []).length) + ' 代 · 每周日改元继统</span></div>' +
        (function(){
          var list = s.chronicle || [];
          if(!list.length) return '<p class="card-note">尚无传代记录。满七日后自动改元，历代功过将刻入此册。</p>';
          return '<div class="chronicle-list">' + list.slice().reverse().map(function(rec){
            var hosted = (rec.hosted || []).length, rescued = (rec.rescued || []).length;
            return '<div class="chronicle-row">' +
              '<div class="chronicle-head">第 ' + rec.generation + ' 代 · ' + fmtEsc(rec.finalRankName || '') +
                ' · ' + rec.focusMin + ' 分</div>' +
              '<div class="chronicle-epitaph">' + fmtEsc(rec.epitaph || '') + '</div>' +
              '<div class="chronicle-meta">' + fmtEsc(rec.span || '') +
                ' · 最深 ' + (rec.bestRank || 1) + ' 阶 · 光复 ' + (rec.restoreCount || 0) +
                ' / 亡国 ' + (rec.fallCount || 0) + ' · 质子 ' + hosted + ' / 迎回 ' + rescued + '</div>' +
            '</div>';
          }).join('') + '</div>';
        })() +
      '</section>'
    );
  });

  /* 事件委托 */
  document.addEventListener('click', function(e){
    var btn = e.target.closest('[data-act]');
    if(!btn) return;
    var act = btn.getAttribute('data-act');

    if(act === 'save-name'){
      var input = document.getElementById('emperor-name');
      var name = (input.value || '').trim();
      if(!name){ UI.toast('自称不能为空'); return; }
      QZD.state.meta.emperorName = name.slice(0, 12);
      QZD.stateIO.save();
      UI.toast('自称已保存');
    }else if(act === 'save-realm'){
      /* 12-01 国号：1-6 字，去掉标点只留字词 */
      var rInput = document.getElementById('realm-name');
      var realm = (rInput ? rInput.value : '').trim().replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '').slice(0, 6);
      if(!realm){ UI.toast('国号不能为空'); return; }
      QZD.state.meta.realmName = realm;
      QZD.stateIO.save();
      UI.toast('国号已改为「' + realm + '」');
      UI.onStateChanged();
    }else if(act === 'toggle-ambience'){
      /* 11-30 若脚本缺失（安装版旧包等）现场补加载；成功即用，失败才提示。 */
      if(!QZD.ambience || !QZD.ambience.setEnabled){
        var s = document.createElement('script');
        s.src = 'js/ui/ambience.js?v=2';
        s.onload = function(){
          if(QZD.ambience && QZD.ambience.setEnabled){
            QZD.ambience.setEnabled(true);
            if(QZD.ambience.arm) QZD.ambience.arm();  /* 用户手势内解锁并启动 */
            UI.toast('场景环境音已开启');
            UI.onStateChanged();
          }else{
            UI.toast('环境音加载失败 · 请 Ctrl+F5 强刷页面');
          }
        };
        s.onerror = function(){
          UI.toast('环境音脚本不可达 · 若非开发版，需重新打包安装版');
        };
        document.body.appendChild(s);
        return;
      }
      var av = QZD.ambience.setEnabled(!QZD.ambience.isEnabled());
      if(av && QZD.ambience.arm) QZD.ambience.arm();  /* 开启即在手势内解锁并启动 */
      UI.toast(av ? '场景环境音已开启' : '场景环境音已关闭');
      UI.onStateChanged();
    }else if(act === 'test-sound'){
      /* 给"到底有没有声"一个确定答案：直接在当前用户手势里解锁并播放三音 */
      if(!QZD.ambience || !QZD.ambience.arm){
        UI.toast('音频模块未加载 · 请 Ctrl+F5 强刷后再试');
        return;
      }
      if(!QZD.ambience.isEnabled()) QZD.ambience.setEnabled(true);
      var started = QZD.ambience.arm();
      var played = (QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) ? QZD.ui.beat.cue('test') : false;
      UI.toast((started || played)
        ? '试听已播放 · 若仍无声，请检查系统音量与浏览器站点静音'
        : '此浏览器暂不支持 Web Audio');
    }else if(act === 'copy-diag'){
      /* 布局/声音诊断一键复制：用户 F12 不可用时，AI 靠这串数字遥感定位 */
      copyDiag();
    }else if(act === 'toggle-quiet'){
      var on = !(QZD.state.settings && QZD.state.settings.focusQuiet);
      QZD.state.settings = QZD.state.settings || {};
      QZD.state.settings.focusQuiet = on;
      QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast(on ? '专注时免打扰已开启' : '已关闭专注免打扰');
    }else if(act === 'toggle-zen'){
      QZD.state.settings = QZD.state.settings || {};
      QZD.state.settings.zen = !QZD.state.settings.zen;
      QZD.stateIO.save();
      UI.onStateChanged();
      if(UI.pomo) UI.pomo.render();
      UI.toast(QZD.state.settings.zen ? '专注时将收起侧栏' : '已关闭专注模式');
    }else if(act === 'toggle-nudge'){
      if(!QZD.nudge){ UI.toast('提醒模块未加载 · 请 Ctrl+F5 强刷'); return; }
      var nOn = QZD.nudge.setEnabled(!QZD.nudge.enabled());
      UI.onStateChanged();
      UI.toast(nOn ? ('知音提醒已开启 · 每 ' + QZD.nudge.intervalMin() + ' 分钟一次')
                   : '已关闭知音提醒');
    }else if(act === 'cycle-nudge'){
      if(!QZD.nudge){ UI.toast('提醒模块未加载 · 请 Ctrl+F5 强刷'); return; }
      var nIv = QZD.nudge.cycleInterval();
      UI.onStateChanged();
      UI.toast('提醒间隔已改为 ' + nIv + ' 分钟');
    }else if(act === 'test-nudge'){
      if(!QZD.nudge){ UI.toast('提醒模块未加载 · 请 Ctrl+F5 强刷'); return; }
      var nShown = QZD.nudge.show(true);
      UI.toast(nShown ? '这就是提醒的样子 · 只能点「去奏折」收起' : '当前有弹窗遮挡，关掉后再试');
    }else if(act === 'toggle-quote'){
      if(!QZD.quote){ UI.toast('语录模块未加载 · 请 Ctrl+F5 强刷'); return; }
      var qOn = QZD.quote.setEnabled(!QZD.quote.enabled());
      if(QZD.stateIO && QZD.stateIO.save) QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast(qOn ? '励志语录已开启' : '励志语录已关闭');
    }else if(act === 'save-standing'){
      /* 12-02 A1 常驻目标：逗号分隔，最多3条 */
      var sInput = document.getElementById('standing-goals');
      var arr = (sInput ? sInput.value : '').split(/[,，、]/).map(function(x){
        return x.trim().slice(0, 40);
      }).filter(function(x){ return !!x; }).slice(0, 3);
      QZD.state.settings.standingGoals = arr;
      QZD.stateIO.save();
      UI.toast(arr.length ? ('已存 ' + arr.length + ' 条常驻目标') : '常驻目标已清空');
    }else if(act === 'hotkeys'){
      if(UI.hotkeys && UI.hotkeys.help) UI.hotkeys.help();
    }else if(act.indexOf('hobby|') === 0){
      var hid = act.split('|')[1];
      var r = QZD.rest && QZD.rest.toggleHobby ? QZD.rest.toggleHobby(hid) : null;
      if(r && r.ok){ UI.toast(r.added ? '已加入休息爱好' : '已移除'); UI.onStateChanged(); }
      else if(r) UI.toast(r.error || '改不了');
    }else if(act === 'export'){
      QZD.stateIO.exportFile();
      UI.toast('存档已导出');
    }else if(act === 'import'){
      document.getElementById('import-file').click();
    }else if(act === 'wipe'){
      UI.confirm('清档将删除全部进度且不可恢复；本机图包会保留但暂时解除绑定。确定重开山河吗？', function(){
        QZD.stateIO.wipe();
        if(QZD.userpics && QZD.userpics.unbindFromGame) QZD.userpics.unbindFromGame();
        UI.onStateChanged();
        UI.toast('已清档重开；图包保留，需重新应用才生效');
      }, { okText: '确定清档' });
    }else if(act === 'debug-money'){
      QZD.resources.add({ jinQian: 500 });
      QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast('已＋500 金钱（测试）');
    }else if(act === 'debug-guo'){
      QZD.resources.add({ guoJin: 200 });
      QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast('已＋200 国力（测试）');
    }else if(act === 'debug-res-all'){
      QZD.resources.add({ qinZheng: 200, jinQian: 500, guoJin: 200, shengWang: 50 });
      QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast('已＋全套资源（测试）');
    }else if(act === 'debug-dims'){
      /* 走后天账，避免下次 syncEmperor 把调试加值冲掉 */
      var dcap = (QZD.config.EMPEROR && QZD.config.EMPEROR.CULTIVATED_MAX) || 20;
      var dc = QZD.state.emperorCultivated ||
        (QZD.state.emperorCultivated = { ningShen:0, yuLue:0, mingDe:0, renXin:0 });
      ['ningShen','yuLue','mingDe','renXin'].forEach(function(k){
        dc[k] = Math.max(0, Math.min(dcap, (dc[k] || 0) + 3));
      });
      if(QZD.formulas && QZD.formulas.syncEmperor) QZD.formulas.syncEmperor();
      QZD.stateIO.save();
      UI.onStateChanged();
      UI.toast('已＋全套四维（测试）');
    }else if(act === 'refresh-assets'){
      if(QZD.assetsRefresh && QZD.assetsRefresh.refresh) QZD.assetsRefresh.refresh();
    }else if(act === 'apply-pics'){
      /* 清档后图包仍在，只是解除了绑定；手动点这里恢复。 */
      QZD.userpics.applyToGame().then(function(a){
        setUserpicsEnabled(true);
        UI.onStateChanged();
        UI.toast('已应用本机图包 · 绝色 ' + a.rare + ' · 普通 ' + a.pool);
        updateUpicCount();
      }).catch(function(err){ UI.toast('应用失败：' + (err && err.message || err)); });
    }else if(act === 'import-pics'){
      /* 选文件夹：webkitdirectory 多选，导入到本机图包库 */
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.setAttribute('webkitdirectory','');
      inp.setAttribute('mozdirectory','');
      inp.multiple = true;
      inp.style.cssText = 'position:absolute;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(inp);
      inp.addEventListener('change', function(){
        var fs = inp.files; inp.remove();
        if(!fs || !fs.length){ return; }
        UI.toast('正在导入 ' + fs.length + ' 张，请稍候…');
        var picTip = 0;
        QZD.userpics.importFiles(fs, {
          onProgress: function(done, total){
            var pct = Math.floor(done / total * 100);
            if(pct >= picTip + 20 || done === total){
              picTip = pct; UI.toast('正在导入 ' + done + '/' + total + ' 张…');
            }
          }
        }).then(function(r){
          if(!r.ok){ UI.toast(r.error || '导入失败'); return; }
          return QZD.userpics.applyToGame().then(function(a){
            setUserpicsEnabled(true);
            UI.onStateChanged();
            UI.toast('已导入 ' + r.added + ' 张 · ' + (r.groups||[]).length + ' 组' +
                     (r.failed ? '（' + r.failed + ' 张失败）' : '') + '；旧妃子图已替换，图只存在本机');
            updateUpicCount();
          });
        }).catch(function(err){ UI.toast('导入失败：' + (err && err.message || err)); });
      });
      if(window.requestAnimationFrame) requestAnimationFrame(function(){ inp.click(); });
      else setTimeout(function(){ inp.click(); }, 0);
    }else if(act === 'import-pic-pack'){
      /* 恢复备份 JSON */
      var pin = document.createElement('input');
      pin.type = 'file'; pin.accept = '.json,application/json';
      pin.style.cssText = 'position:absolute;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(pin);
      pin.addEventListener('change', function(){
        var f = pin.files && pin.files[0]; pin.remove();
        if(!f) return;
        var fr = new FileReader();
        fr.onload = function(){
          try{
            UI.toast('开始导入图包，请稍候…');
            var lastTip = 0;
            QZD.userpics.importPack(String(fr.result), {
              onProgress: function(done, total){
                /* 每 20% 或最后一张提示一次，手机大包不会像卡死 */
                var pct = Math.floor(done / total * 100);
                if(pct >= lastTip + 20 || done === total){
                  lastTip = pct; UI.toast('正在导入 ' + done + '/' + total + ' 张…');
                }
              }
            }).then(function(r){
              if(!r.ok){ UI.toast(r.error || '恢复失败'); return; }
              return QZD.userpics.applyToGame().then(function(){
                setUserpicsEnabled(true);
                UI.onStateChanged();
                UI.toast('已恢复 ' + r.added + ' 张图' +
                         (r.failed ? '（' + r.failed + ' 张失败）' : '') + savedTxt(r.savedBytes));
                updateUpicCount();
              });
            }).catch(function(e){ UI.toast('恢复失败：' + (e.message||e)); });
          }catch(err){ UI.toast('备份文件不是有效 JSON'); }
        };
        fr.readAsText(f);
      });
      if(window.requestAnimationFrame) requestAnimationFrame(function(){ pin.click(); });
      else setTimeout(function(){ pin.click(); }, 0);
    }else if(act === 'export-consorts'){
      exportConsortPackDialog();
    }else if(act === 'export-pics'){
      QZD.userpics.count().then(function(n){
        if(!n){ UI.toast('还没有导入图包'); return; }
        return QZD.userpics.exportPack().then(function(pack){
          var blob = new Blob([JSON.stringify(pack)], { type:'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = '勤政殿-图包备份-' + new Date().toISOString().slice(0,10) + '.json';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
          UI.toast('图包备份已导出（' + n + ' 张）');
        });
      });
    }else if(act === 'compact-pics'){
      UI.toast('正在压缩本机图包…');
      QZD.userpics.recompress().then(function(r){
        if(!r.ok){ UI.toast(r.error || '压缩失败'); return; }
        return QZD.userpics.applyToGame().then(function(){
          setUserpicsEnabled(true);
          UI.onStateChanged();
          var mb = Math.round((r.savedBytes || 0) / 1048576 * 10) / 10;
          UI.toast(r.changed ? ('已压缩 ' + r.changed + ' 张' + (mb > 0 ? '，约省 ' + mb + ' MB' : ''))
                             : '图包已经足够小');
          updateUpicCount();
        });
      }).catch(function(err){ UI.toast('压缩失败：' + (err && err.message || err)); });
    }else if(act === 'clear-pics'){
      UI.confirm('清空本机图包？所有你自己导入的妃子图会删除，不可恢复（除非有备份）。', function(){
        QZD.userpics.clear().then(function(){
          setUserpicsEnabled(false);
          UI.onStateChanged(); UI.toast('图包已清空'); updateUpicCount();
        });
      }, { okText:'确定清空' });
    }else if(act === 'backup-now'){
      if(!QZD.backup || !QZD.backup.run){ UI.toast('备份模块未加载'); return; }
      UI.toast('正在备份…');
      QZD.backup.run(function(res){
        UI.toast(res && res.ok ? '已备份到 reports/（保留最近 7 份）'
                               : '备份失败：' + ((res && res.error) || '未知错误'));
        UI.onStateChanged();
      });
    }
  });

  document.addEventListener('change', function(e){
    var noteEl = e.target.closest && e.target.closest('[data-note-group]');
    if(noteEl){
      if(!QZD.userpics || !QZD.userpics.setNote) return;
      QZD.userpics.setNote(noteEl.getAttribute('data-note-group'), noteEl.value)
        .then(function(r){
          if(!r.ok){ UI.toast(r.error || '备注保存失败'); return; }
          QZD.userpics.ensureApplied ? QZD.userpics.ensureApplied().then(function(){
            UI.onStateChanged(); UI.renderPage();
          }) : (UI.onStateChanged(), UI.renderPage());
          UI.toast('分组备注已保存');
        });
      return;
    }
    if(e.target.id !== 'import-file') return;
    var file = e.target.files && e.target.files[0];
    if(!file) return;
    var input = e.target;
    UI.confirm('导入将覆盖当前全部进度，确定继续？', function(){
      QZD.stateIO.importFile(file, function(ok, msg){
        input.value = '';
        if(ok) UI.onStateChanged();
        UI.toast(msg);
      });
    }, {
      okText: '确定导入',
      onCancel: function(){ input.value = ''; }
    });
  });
})();
