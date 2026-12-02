/* ============================================================
   ui/realm-map.js · 国势图（默认纯 SVG，可选 AI 元素图）
   ------------------------------------------------------------
   把"国家的变化"画成一幅小图，随真实状态变：
   - 城池点阵：已克亮、未克暗，按四域分区（畿辅/河东/陇右/塞北）
   - 三条势条：库银、兵力、安定（按现值/上限比例）
   - 净额箭头：今日库银净额正/负，用颜色区分
   12-01：支持 assets/elements/ 下分开的元素图（清单见 docs/国势图元素图清单）。
   加载时异步探测一次并缓存；图存在则用图，缺失/加载失败静默回退 SVG。
   纯呈现层：只读 state，不写、不改判定。
   ============================================================ */
(function(){
  var Q = QZD;
  var API = {};
  /* 元素图可用性缓存：null=尚未探测，探测后为 { city_on:bool, ... } */
  var imgReady = null;
  var IMG_DIR = 'assets/elements/';
  /* 12-01：除国势图 5 键外，七雄卡用的 3 面旗也一起探测（flag_qin/flag_zhao 单列，
     其余五国用 flag_generic 在代码里叠字省 5 张图）。has() 供 conquest.js 查询。 */
  var IMG_KEYS = ['city_on','city_off','coin','spear','grain',
                  'flag_qin','flag_zhao','flag_generic'];

  /* 异步探测一次：用 Image 加载，成功记 true、失败记 false。
     浏览器没有 Image（测试桩）时直接全部不可用，回退 SVG。 */
  function probeImages(){
    if(imgReady) return;
    imgReady = {};
    IMG_KEYS.forEach(function(k){ imgReady[k] = false; });
    if(typeof Image === 'undefined') return;
    var done = 0;
    IMG_KEYS.forEach(function(k){
      var im = new Image();
      im.onload = function(){ imgReady[k] = true; };
      im.onerror = function(){ imgReady[k] = false; };
      im.src = IMG_DIR + k + '.png';
    });
  }
  function useImage(k){ return !!(imgReady && imgReady[k]); }
  /* 供测试/调试：注入可用性，模拟图片已放好 */
  function setImageReady(map){
    imgReady = imgReady || {};
    IMG_KEYS.forEach(function(k){ imgReady[k] = !!map[k]; });
  }

  /* 取三条势值，全部归一化到 0~1；缺数据给中性 0.5 */
  function gauges(){
    var s = Q.state || {};
    var r = s.resources || {};
    var d = s.dynasty || {};
    var jin = r.jinQian || 0;
    var guo = r.guoJin || 0;
    var stab = (typeof d.stability === 'number') ? d.stability : 80;
    return {
      jin:  Math.max(0, Math.min(1, jin / 5000)),   /* 5000 为满刻度（可视） */
      guo:  Math.max(0, Math.min(1, guo / 2000)),
      stab: Math.max(0, Math.min(1, stab / 100))
    };
  }

  /* 城池点阵：按 config 的 tier 分四列，每城一个点，已克=实色、未克=空心 */
  function cityDots(){
    var C = (Q.config && Q.config.CONQUEST) || {};
    var cities = C.CITIES || [];
    var owned = function(id){
      var list = Q.state.territories || [];
      for(var i=0;i<list.length;i++) if(list[i].cityId === id) return true;
      return false;
    };
    var groups = { 1:[],2:[],3:[],4:[] };
    cities.forEach(function(c){ (groups[c.tier] || (groups[c.tier]=[])).push(c); });
    var out = '';
    [1,2,3,4].forEach(function(tier){
      var col = (tier - 1) * 26;
      (groups[tier] || []).forEach(function(c, i){
        var y = 14 + i * 13;
        var on = owned(c.id);
        if(useImage('city_on') && useImage('city_off')){
          /* AI 元素图：城池图标，已克/未克用不同 png */
          out += '<image x="' + (8 + col) + '" y="' + (y - 5) + '" width="9" height="9" ' +
            'href="' + IMG_DIR + (on ? 'city_on' : 'city_off') + '.png" ' +
            'opacity="' + (on ? '1' : '.5') + '"><title>' +
            (on ? '已克 · ' : '未克 · ') + c.name + '</title></image>';
        }else{
          out += '<circle cx="' + (12 + col) + '" cy="' + y + '" r="4.2" ' +
            'fill="' + (on ? 'var(--daiqing)' : 'transparent') + '" ' +
            'stroke="' + (on ? 'var(--daiqing)' : 'var(--viz-4)') + '" stroke-width="1.3" ' +
            'opacity="' + (on ? '1' : '.45') + '"><title>' +
            (on ? '已克 · ' : '未克 · ') + c.name + '</title></circle>';
        }
      });
    });
    return out;
  }

  /* 势条：x 起点、宽度固定，按比例填充 */
  function bar(x, y, v, color){
    var w = 74;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="5" rx="2.5" ' +
      'fill="var(--viz-surface)"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + Math.max(2, Math.round(w * v)) +
      '" height="5" rx="2.5" fill="' + color + '"/>';
  }

  /* 势条左侧标签：图可用则画小图标，否则回退文字 */
  function label(key, x, y, text){
    if(useImage(key)){
      return '<image x="' + (x - 1) + '" y="' + (y - 6) + '" width="7" height="7" ' +
        'href="' + IMG_DIR + key + '.png" aria-label="' + text + '"/>';
    }
    return '<text x="' + x + '" y="' + y + '" font-size="6" fill="var(--ink2)">' + text + '</text>';
  }

  /* 生成整幅 SVG 字符串 */
  function render(){
    var g = gauges();
    var sm = (Q.fisc && Q.fisc.summary) ? Q.fisc.summary() : null;
    var net = sm ? sm.net.jinQian : 0;
    var netColor = net >= 0 ? 'var(--daiqing)' : 'var(--zhuqian)';
    return '<svg class="realm-map-svg" viewBox="0 0 120 92" role="img" ' +
      'aria-label="国势图：属城、库银、兵力、安定">' +
      '<text x="6" y="9" font-size="6" fill="var(--ink2)">属城</text>' +
      cityDots() +
      label('coin', 6, 68, '库银') +
      bar(30, 64, g.jin, 'var(--teng)') +
      label('spear', 6, 79, '兵力') +
      bar(30, 75, g.guo, 'var(--viz-4)') +
      label('grain', 6, 90, '安定') +
      bar(30, 86, g.stab, 'var(--daiqing)') +
      '<text x="108" y="68" font-size="6" fill="' + netColor + '">' +
        (net >= 0 ? '+' : '') + net + '</text>' +
      '</svg>';
  }

  API.render = render;
  API.gauges = gauges;
  API.cityDots = cityDots;
  API.setImageReady = setImageReady;  /* 测试/调试用 */
  API.probeImages = probeImages;
  API.has = function(k){ return useImage(k); };   /* 12-01：七雄卡查旗用 */
  /* 注册到 QZD.realmMap（调用方用这个），同时挂 ui 兼容 */
  Q.realmMap = API;
  if(Q.ui) Q.ui.realmMap = API;
  /* 加载即探测一次（异步，不阻塞首次渲染；首帧先用 SVG，探测完下次刷新自动换图） */
  probeImages();
})();
