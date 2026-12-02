/* ============================================================
   ui/works-map.js · 营造地图（水墨底图 + 动态信息卡）
   ------------------------------------------------------------
   参考用户提供的水墨营造图：六项工程标在底图上，每项挂一张信息卡：
   - 卡片内容（Lv/每级效果/当前累计/造价/营造按钮）全部由代码读真实 state 生成，
     所以 AI 底图必须是【无字底图】——文字烧进图片就永远停在 Lv.0。
   - 底图 assets/works/map.png 存在则用作背景；缺失时回退 CSS 水墨底 + 建筑点。
   - 点卡片「营造」复用 works 页既有 data-build 事件。
   注册到 QZD.worksMap（调用方用这个）+ ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  var API = {};
  var W = (Q.config && Q.config.WORKS) || {};

  function mapCfg(){ return W.MAP || {}; }

  /* 底图可用性：支持 jpg/png 双格式，模块加载时探测一次，缓存 */
  var baseReady = false;
  var basePath = '';
  /* 底图是异步探到的：若首屏渲染早于图片加载完成，会先画示意底图。
     加载成功后若营造页还在屏上，补一次重绘，避免「一直是纯 SVG」。 */
  var repaintOnce = false, probing = false;
  function repaintIfOnScreen(){
    if(repaintOnce) return;
    try{
      if(typeof document === 'undefined' || !document.querySelector) return;
      if(!document.querySelector('.wm-card')) return;   /* 不在营造页：下次进页自然就是对的 */
      var ae = document.activeElement;
      if(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName || '')) return;
      repaintOnce = true;
      if(Q.ui && Q.ui.renderPage) Q.ui.renderPage();
    }catch(e){}
  }
  function probeBase(){
    if(typeof Image === 'undefined') return;
    if(probing) return;
    probing = true;
    var tried = 0;
    function trySrc(src){
      var im = new Image();
      im.onload = function(){ baseReady = true; basePath = src; probing = false; repaintIfOnScreen(); };
      im.onerror = function(){
        tried++;
        /* jpg 失败试 png，反之亦然 */
        var alt = /\.jpg$/i.test(src) ? src.replace(/\.jpg$/i, '.png')
                : /\.png$/i.test(src) ? src.replace(/\.png$/i, '.jpg') : '';
        if(alt && tried < 2) trySrc(alt);
        else { baseReady = false; basePath = ''; probing = false; }
      };
      im.src = src;
    }
    trySrc(mapCfg().BASE || 'assets/works/map.jpg');
  }
  function hasBase(){ return baseReady; }
  function setBaseReady(v){ baseReady = !!v; if(v && !basePath) basePath = mapCfg().BASE || 'assets/works/map.jpg'; }  /* 测试注入 */

  function dec(n){ return (Math.round((n||0)*100)/100).toFixed(2); }
  function levelEffect(item){
    var e = item.effect || {}, p = [];
    if(e.jinQianPerMin) p.push('金 +' + dec(e.jinQianPerMin) + '/分');
    if(e.guoJinPerMin) p.push('力 +' + dec(e.guoJinPerMin) + '/分');
    if(e.tributePct) p.push('贡赋 +' + dec(e.tributePct*100) + '%');
    if(e.powerPct) p.push('战力 +' + dec(e.powerPct*100) + '%');
    return p.join(' · ') || '—';
  }
  function totalEffect(item){
    var lv = Q.works.levelOf(item.id);
    if(!lv) return '尚未营造';
    var e = item.effect || {}, p = [];
    if(e.jinQianPerMin) p.push('金 +' + dec(e.jinQianPerMin*lv) + '/分');
    if(e.guoJinPerMin) p.push('力 +' + dec(e.guoJinPerMin*lv) + '/分');
    if(e.tributePct) p.push('贡赋 +' + dec(e.tributePct*lv*100) + '%');
    if(e.powerPct) p.push('战力 +' + dec(e.powerPct*lv*100) + '%');
    return p.join(' · ');
  }

  /* 单个建筑点 + 信息卡（信息卡用 foreignObject 插入 HTML，随真实数据变） */
  function nodeOf(item){
    var M = mapCfg();
    var p = (M.POS || {})[item.id] || { x:500, y:280, label:'top' };
    var lv = Q.works.levelOf(item.id);
    var max = W.MAX_LEVEL || 10;
    var check = Q.works.canBuild(item.id);
    var cost = check.cost || Q.works.costOf(item.id);
    var esc = (Q.ui && Q.ui.fmt && Q.ui.fmt.escape) || function(s){ return String(s||''); };

    var action;
    if(lv >= max) action = '<span class="wmk-full">满级</span>';
    else if(check.ok) action = '<button class="btn primary sm" data-build="' + item.id + '">营造</button>';
    else action = '<button class="btn ghost sm" disabled title="' + esc(check.reason) + '">' + esc(check.reason) + '</button>';

    var card = '<div class="wmk-card' + (lv ? ' built' : '') + '">' +
      '<div class="wmk-title">' + esc(item.name) + ' <small>Lv.' + lv + '</small></div>' +
      '<div class="wmk-line">每级 ' + esc(levelEffect(item)) + '</div>' +
      '<div class="wmk-line">当前 ' + esc(totalEffect(item)) + '</div>' +
      '<div class="wmk-cost">造价 金 ' + cost.jinQian + ' · 力 ' + cost.guoJin +
        (lv >= max ? '' : ' / ' + max + '级') + '</div>' +
      action +
    '</div>';

    /* 建筑点：有底图时只画一个小徽记，没底图时画个方块建筑示意 */
    var mark = hasBase()
      ? '<circle cx="' + p.x + '" cy="' + p.y + '" r="9" fill="#A8573F" opacity=".85"/>'
      : '<g><rect x="' + (p.x-14) + '" y="' + (p.y-10) + '" width="28" height="20" rx="2" ' +
          'fill="' + (lv ? '#A8842C' : '#B9B2A0') + '" stroke="#6E6858" stroke-width="1"/>' +
          '<path d="M' + (p.x-16) + ',' + (p.y-10) + ' L' + p.x + ',' + (p.y-20) +
          ' L' + (p.x+16) + ',' + (p.y-10) + ' Z" fill="#A8573F"/></g>';

    /* 信息卡定位：SVG foreignObject，HTML 卡片可点击 */
    var cw = 190, ch = 108;
    var cx = p.x - cw/2, cy;
    if(p.label === 'bottom') cy = p.y + 24;
    else if(p.label === 'left') cx = p.x - cw - 26, cy = p.y - ch/2;
    else cy = p.y - ch - 26;   /* top 默认 */

    return '<g class="wmk-node" data-wmk="' + item.id + '">' + mark +
      '<foreignObject x="' + cx + '" y="' + cy + '" width="' + cw + '" height="' + ch + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml">' + card + '</div>' +
      '</foreignObject>' +
      '<text x="' + p.x + '" y="' + (p.y + 26) + '" text-anchor="middle" font-size="12" ' +
        'font-family="serif" font-weight="bold" fill="#2B2A26" stroke="#F6F2E8" ' +
        'stroke-width="2.5" paint-order="stroke">' + esc(item.name) + '</text>' +
    '</g>';
  }

  function render(){
    var M = mapCfg();
    if(!M.ENABLED) return '';
    if(!baseReady && !probing) probeBase();   /* 首次没探到（网络慢/瞬时失败）就在渲染时补探 */
    var items = W.ITEMS || [];
    var nodes = items.map(nodeOf).join('');
    var dim = (M.VIEW || '0 0 1080 608').split(' ');
    var W_ = dim[2] || '1080', H_ = dim[3] || '608';
    var base = hasBase()
      ? '<image class="wmb-img" href="' + (basePath || M.BASE || 'assets/works/map.jpg') +
        '" x="0" y="0" width="' + W_ + '" height="' + H_ + '" preserveAspectRatio="xMidYMid slice"/>'
      : '<rect x="0" y="0" width="' + W_ + '" height="' + H_ + '" fill="#EFE9D8"/>';
    return '<section class="card wm-card">' +
      '<div class="card-head"><span class="card-title">营 造 地 图</span>' +
        '<span class="card-note">' + items.length + ' 项工程 · 点卡片营造</span></div>' +
      '<div class="wk-canvas">' +
        '<svg viewBox="' + (M.VIEW || '0 0 1080 608') + '" preserveAspectRatio="xMidYMid meet">' +
          base + nodes +
        '</svg>' +
      '</div>' +
      '<p class="page-foot" style="margin-top:6px">卡片数值随真实等级与资源变动；营造即时扣金钱与国力，' +
        '贡赋加成与名臣理政加成叠乘。' +
        (hasBase() ? '' : '（当前为示意底图，放入 assets/works/map.png 后自动换成水墨图）') + '</p>' +
    '</section>';
  }

  API.render = render;
  API.nodeOf = nodeOf;
  API.levelEffect = levelEffect;
  API.totalEffect = totalEffect;
  API.hasBase = hasBase;
  API.setBaseReady = setBaseReady;
  Q.worksMap = API;
  if(Q.ui) Q.ui.worksMap = API;
  probeBase();
})();
