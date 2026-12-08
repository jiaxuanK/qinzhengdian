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

  /* 每格：盖住图上价格签，写真实名字/功效/价格/持有 + 购买按钮。
     功效直接印在签上（一行小字）；点整格再看详细说明（可赏谁 + 上限）。 */
  function cellOf(it, i){
    var cells = cfg().CELLS || [];
    var p = cells[i] || { x:540, y:300 };
    var price = Q.treasury.priceOf(it);
    var owned = Q.treasury.count(it.id);
    var can = money() + 1e-9 >= price;
    var esc = (Q.ui && Q.ui.fmt && Q.ui.fmt.escape) || function(s){ return String(s||''); };
    var w = 172, h = 78;   /* 多一行功效：小签放隔板下，不遮物品 */
    var x = p.x - w/2, y = p.y - h/2;
    return '<g class="tg-cell" data-tg="' + esc(it.id) + '" data-tg-info="' + esc(it.id) + '"' +
      ' title="' + esc(it.desc || '') + '">' +
      '<foreignObject x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">' +
        '<div xmlns="http://www.w3.org/1999/xhtml" class="tg-label">' +
          '<div class="tg-name">' + esc(it.name) +
            (owned ? ' <span class="tg-owned">×' + owned + '</span>' : '') + '</div>' +
          '<div class="tg-effect">' + esc(it.desc || '') + '</div>' +
          '<div class="tg-foot"><span class="tg-price">金 ' + price +
            (price !== it.price ? ' <b class="penalty-tag">×2</b>' : '') + '</span>' +
            '<button class="btn primary sm" data-buy-item="' + esc(it.id) + '"' +
              (can ? '' : ' disabled') + '>购</button></div>' +
        '</div>' +
      '</foreignObject>' +
    '</g>';
  }

  /* 点物品看功效详情：购买按钮不触发（交给 treasure.js 处理） */
  function showInfo(id){
    var it = Q.treasury.itemById(id);
    if(!it || !Q.ui || !Q.ui.modal) return;
    var esc = (Q.ui.fmt && Q.ui.fmt.escape) || function(s){ return String(s||''); };
    var receivers = Q.treasury.receiversOf(it);
    var who = receivers.length
      ? receivers.slice(0, 6).map(function(x){ return esc(x.name); }).join('、') +
        (receivers.length > 6 ? ' 等 ' + receivers.length + ' 人' : '')
      : '暂无可赏对象';
    var body = '<p style="margin:0 0 8px">' + esc(it.desc || '暂无说明') + '</p>' +
      '<p class="card-note">售价 金 ' + Q.treasury.priceOf(it) +
        ' · 持有 ×' + Q.treasury.count(it.id) + '</p>' +
      '<p class="card-note">可赏：' + who + '</p>' +
      '<p class="card-note">在我的珍藏里点「使用」即可赏赐或自服。</p>';
    Q.ui.modal({ title: it.name + ' · 功效', body: body, ok:false, cancelText:'知道了' });
  }

  if(typeof document !== 'undefined' && document.addEventListener){
    document.addEventListener('click', function(e){
      if(!e.target || !e.target.closest) return;
      if(e.target.closest('[data-buy-item]')) return;   /* 购买按钮优先，不弹功效 */
      var el = e.target.closest('[data-tg-info]');
      if(el) showInfo(el.getAttribute('data-tg-info'));
    });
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
