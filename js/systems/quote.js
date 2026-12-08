/* ============================================================
   systems/quote.js · 12-07 励志语录 / 妃子剧情诗句
   - 只嵌在既有卡片里，不弹窗、不绑资源奖励
   - 自写情境句 + 中国古典 + 外国现代，逐条署名
   - 同句不连出；同一作者 7 天内不重复；场景内 10 分钟缓存防重绘闪烁
   - 只存时间戳与游标，旧档自动补默认
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = (Q.config && Q.config.QUOTES) || {};
  var POEMS = (Q.config && Q.config.POETRY) || {};
  var WEEK = 7 * 86400000;
  var CACHE_MS = 10 * 60000;
  var cache = {};

  function S(){
    if(!Q.state) return { last:{}, byAt:{}, poemLast:'' };
    if(!Q.state.quotes || typeof Q.state.quotes !== 'object' || Array.isArray(Q.state.quotes)) Q.state.quotes = {};
    var s = Q.state.quotes;
    if(!s.last || typeof s.last !== 'object' || Array.isArray(s.last)) s.last = {};
    if(!s.byAt || typeof s.byAt !== 'object' || Array.isArray(s.byAt)) s.byAt = {};
    if(typeof s.poemLast !== 'string') s.poemLast = '';
    return s;
  }

  function enabled(){ return !(Q.state && Q.state.settings && Q.state.settings.quoteEnabled === false); }

  function esc(t){
    return String(t == null ? '' : t)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  function pickFrom(list, last, byAt, now){
    if(!list || !list.length) return null;
    var pool = list.filter(function(x){
      if(!x || !x.t) return false;
      if(last && x.t === last) return false;
      if(x.by && byAt[x.by] && now - byAt[x.by] < WEEK) return false;
      return true;
    });
    if(!pool.length) pool = list.filter(function(x){ return x && x.t && x.t !== last; });
    if(!pool.length) pool = list.filter(function(x){ return x && x.t; });
    if(!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* 按场景取一条语录；返回 { text, by, kind } */
  function get(scene){
    if(!enabled()) return null;
    var list = CFG[scene] || [];
    var s = S(), now = Date.now();
    var x = pickFrom(list, s.last[scene], s.byAt, now);
    if(!x) return null;
    s.last[scene] = x.t;
    if(x.by) s.byAt[x.by] = now;
    return { text:x.t, by:x.by || '', kind:x.k || 'self' };
  }

  function line(scene){
    var x = get(scene);
    if(!x) return '';
    return x.by ? (x.text + ' —— ' + x.by) : x.text;
  }

  /* 同场景 10 分钟内固定，避免反复重绘时闪动；返回纯文本 */
  function text(scene, ctx){
    if(!enabled()) return '';
    var key = scene + '|' + ((ctx && ctx.key) || '');
    var now = Date.now();
    if(cache[key] && now - cache[key].at < CACHE_MS) return cache[key].text;
    var t = line(scene);
    if(!t) return '';
    cache[key] = {
      at:now, text:t,
      html:'<div class="quote-line"><span class="quote-mark">「</span>' +
           esc(t) + '<span class="quote-mark">」</span></div>'
    };
    return t;
  }

  /* 渲染用 HTML */
  function html(scene, ctx){
    if(!enabled()) return '';
    var key = scene + '|' + ((ctx && ctx.key) || '');
    var t = text(scene, ctx);
    return t && cache[key] ? cache[key].html : '';
  }

  /* 妃子相处诗句：按性格取，避开上一句；概率由调用方决定 */
  function poem(personality){
    if(!enabled()) return '';
    var list = POEMS[personality] || POEMS.wen || [];
    if(!list.length) return '';
    var s = S(), now = Date.now();
    var pool = list.filter(function(t){ return t !== s.poemLast; });
    if(!pool.length) pool = list;
    var t = pool[Math.floor(Math.random() * pool.length)];
    s.poemLast = t;
    return applyAddress(t);
  }

  /* 诗句接在她自己话前，作为「引用 + 她的落点」；不改写称呼 */
  function applyAddress(t){ return String(t || ''); }

  function setEnabled(on){
    if(!Q.state.settings) Q.state.settings = {};
    Q.state.settings.quoteEnabled = !!on;
    cache = {};
    return !!on;
  }

  function state(){
    var s = S();
    return { enabled:enabled(), scenes:Object.keys(CFG), last:s.last, poemLast:s.poemLast };
  }

  Q.quote = {
    get: get, line: line, text: text, html: html, poem: poem,
    setEnabled: setEnabled, enabled: enabled, state: state,
    _clearCache: function(){ cache = {}; }
  };
})();
