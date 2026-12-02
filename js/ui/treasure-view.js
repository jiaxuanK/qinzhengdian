/* ============================================================
   ui/treasure-view.js · 珍宝阁货架图（底图 + 动态价格签）
   ------------------------------------------------------------
   豆包生成的【无字】木质货架图（4行×3列，只有物品没有文字）——
   每格在物品下方的隔板上放一张动态签：真实名字 + 真实价格（随未达学习目标
   ×2 变动）+ 持有数 + 购买按钮，全部读 state/treasury。
   图片只负责氛围，数据只由代码负责。
   注册到 QZD.treasureView（调用方用这个）+ ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  var API = {};
  var C = Q.config;

  function cfg(){ return C.TREASURE_VIEW || {}; }
  function money(){ return (Q.state && Q.state.resources && Q.state.resources.jinQian) || 0; }

  var baseReady = false, basePath = '';
  /* 同营造地图：底图异步探到，首屏可能先画空底；加载完成后补一次重绘。 */
  var repaintOnce = false, probing = false;
  function repaintIfOnScreen(){
    if(repaintOnce) return;
    try{
      if(typeof document === 'undefined' || !document.querySelector) return;
      if(!document.querySelector('.tg-card, .treasure-shelf, [data-treasure-view]')) return;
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
    var im = new Image();
    im.onload = function(){
      baseReady = true; basePath = cfg().BASE || 'assets/works/treasure.jpg';
      probing = false; repaintIfOnScreen();
    };
    im.onerror = function(){ baseReady = false; basePath = ''; probing = false; };
    im.src = cfg().BASE || 'assets/works/treasure.jpg';
  }

  /* 每格：盖住图上价格签，写真实名字/价格/持有 + 购买按钮 */
  function cellOf(it, i){
    var cells = cfg().CELLS || [];
    var p = cells[i] || { x:540, y:300 };
    var price = Q.treasury.priceOf(it);
    var owned = Q.treasury.count(it.id);
    var can = money() + 1e-9 >= price;
    var esc = (Q.ui && Q.ui.fmt && Q.ui.fmt.escape) || function(s){ return String(s||''); };
    var w = 172, h = 60;   /* 无字图：小签放隔板下，不遮物品 */
    var x = p.x - w/2, y = p.y - h/2;
    return '<g class="tg-cell" data-tg="' + esc(it.id) + '">' +
      '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" class="tg-label">' +
          '<div class="tg-name">' + esc(it.name) +
            (owned ? ' <span class="tg-owned">×' + owned + '</span>' : '') + '</div>' +
          '<div class="tg-foot"><span class="tg-price">金 ' + price +
            (price !== it.price ? ' <b class="penalty-tag">×2</b>' : '') + '</span>' +
            '<button class="btn primary sm" data-buy-item="' + esc(it.id) + '"' +
              (can ? '' : ' disabled') + '>购</button></div>' +
        '</div>' +
      '</foreignObject>' +
    '</g>';
  }

  function render(){
    var V = cfg();
    if(!V.ENABLED) return '';
    if(!baseReady && !probing) probeBase();
    var items = Q.treasury.list();
    var cells = items.map(cellOf).join('');
    var dim = (V.VIEW || '0 0 1080 1080').split(' ');
    var base = baseReady
      ? '<image href="' + (basePath || V.BASE) + '" x="0" y="0" width="' + (dim[2]||1080) +
        '" height="' + (dim[3]||1080) + '" preserveAspectRatio="xMidYMid meet"/>'
      : '<rect x="0" y="0" width="' + (dim[2]||1080) + '" height="' + (dim[3]||1080) + '" fill="#EFE9D8"/>';
    return '<section class="card wm-card tg-card">' +
      '<div class="card-head"><span class="card-title">珍 宝 阁</span>' +
        '<span class="card-note">货架 ' + items.length + ' 种 · 点「购」购买</span></div>' +
      '<div class="tg-canvas">' +
        '<svg viewBox="' + (V.VIEW || '0 0 1080 1080') + '" preserveAspectRatio="xMidYMid meet">' +
          base + cells +
        '</svg>' +
      '</div>' +
      '<p class="page-foot" style="margin-top:6px">' +
        '价格随学习目标倍率变动，标签为实时值；' +
        (baseReady ? '' : '（放入 assets/works/treasure.jpg 后显示货架图）') +
      '</p>' +
    '</section>';
  }

  API.render = render;
  API.cellOf = cellOf;
  API.hasBase = function(){ return baseReady; };
  API.setBaseReady = function(v){ baseReady = !!v; if(v && !basePath) basePath = cfg().BASE; };
  Q.treasureView = API;
  if(Q.ui) Q.ui.treasureView = API;
  probeBase();
})();
