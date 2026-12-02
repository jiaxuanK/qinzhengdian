/* ============================================================
   systems/presence.js · 在场检测（人还在不在这台电脑前）
   ------------------------------------------------------------
   用途：治「放下鼠标去刷手机」。专注时页面被切到后台（切到手机 App、
   锁屏、去看别的窗口），那段时间人根本不在，不该算作勤政。

   只用两个**可靠**信号：
   1. 页面可见性（visibilitychange）：切后台 = 人去别处了。
      浏览器对它是权威判断，不靠猜测。
   2. **不做**「无操作超时」判定 —— 读 PDF、看视频、想事情都会不动鼠标，
      拿它当判据会大量误伤，反而让人不信这套机制。

   状态只在内存（刷新即忘），不落盘。
   ============================================================ */
(function(){
  var Q = QZD;
  var spans = [];        /* 离开区间 [{from, to}]，to === null 表示还在离开中 */
  var MAX_SPANS = 80;    /* 只留最近若干段，够算批次重叠即可 */

  function now(){ return Date.now(); }

  function onHide(){
    var last = spans[spans.length - 1];
    if(last && last.to === null) return;      /* 已在离开中，别重复记 */
    spans.push({ from: now(), to: null });
    if(spans.length > MAX_SPANS) spans.shift();
  }
  function onShow(){
    var last = spans[spans.length - 1];
    if(last && last.to === null) last.to = now();
  }

  /* 某段墙钟时间里，人不在的毫秒数 */
  function awayMsIn(from, to){
    if(!(to > from)) return 0;
    var total = 0;
    for(var i = 0; i < spans.length; i++){
      var s = spans[i];
      var a = Math.max(s.from, from);
      var b = Math.min(s.to === null ? now() : s.to, to);
      if(b > a) total += (b - a);
    }
    return total;
  }

  function init(){
    if(typeof document === 'undefined' || !document || !document.addEventListener) return;
    document.addEventListener('visibilitychange', function(){
      if(document.hidden) onHide(); else onShow();
    });
  }

  Q.presence = {
    awayMsIn: awayMsIn,
    onHide: onHide,
    onShow: onShow,
    isAway: function(){
      var last = spans[spans.length - 1];
      return !!(last && last.to === null);
    },
    spans: function(){ return spans.slice(); }
  };

  init();
})();
