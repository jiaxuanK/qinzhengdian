/* ============================================================
   systems/nudge.js · 12-03 知音提醒（隔一阵轻轻催一次奏折）
   ------------------------------------------------------------
   起因：一段时间不碰奏折，就越拖越不想打开；需要一个「定时的鼓励」
   把人拉回案前，而不是靠惩罚或红点堆积。

   设计铁律：
   1) 只提醒，不惩罚：不扣资源、不记缺勤、不叠红点；
   2) 不打扰：专注中 / 有弹窗 / 已在奏折页 / 页面切后台 → 一律不弹；
   3) 单一出口：12-07 起气泡去掉「×」且不再自动收起，只能点「去奏折」
      静默并重新计时；每天有上限；
   4) 有内容才催：案上有折才提醒；全办完就不打扰；
      一折都没有时，一天只劝一次「先立一折」；
   5) 不落重数据：只存时间戳与计数，旧档自动补默认。
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = (Q.config && Q.config.NUDGE) || {};
  var bootAt = Date.now();
  var lastCheck = 0;
  var autoTimer = null;

  function today(){
    return (Q.stateIO && Q.stateIO.todayStr) ? Q.stateIO.todayStr() : new Date().toISOString().slice(0, 10);
  }

  function S(){
    if(!Q.state) return { lastAt:0, lastDate:'', count:0, level:0, visitAt:0, snoozeUntil:0, emptyDate:'', lastLine:'', idleNotifiedTs:0, idleSnoozedUntil:0, restUntil:0, restDone:0 };
    if(!Q.state.nudge || typeof Q.state.nudge !== 'object' || Array.isArray(Q.state.nudge)) Q.state.nudge = {};
    var s = Q.state.nudge;
    if(typeof s.lastAt !== 'number') s.lastAt = 0;
    if(typeof s.lastDate !== 'string') s.lastDate = '';
    if(typeof s.count !== 'number') s.count = 0;
    if(typeof s.level !== 'number') s.level = 0;
    if(typeof s.visitAt !== 'number') s.visitAt = 0;
    if(typeof s.snoozeUntil !== 'number') s.snoozeUntil = 0;
    if(typeof s.emptyDate !== 'string') s.emptyDate = '';
    if(typeof s.lastLine !== 'string') s.lastLine = '';
    if(typeof s.idleNotifiedTs !== 'number') s.idleNotifiedTs = 0;
    if(typeof s.idleSnoozedUntil !== 'number') s.idleSnoozedUntil = 0;
    if(typeof s.restUntil !== 'number') s.restUntil = 0;
    if(typeof s.restDone !== 'number') s.restDone = 0;
    return s;
  }

  function settings(){ return (Q.state && Q.state.settings) || {}; }

  function enabled(){ return settings().nudgeEnabled !== false; }

  function intervalMin(){
    var v = Number(settings().nudgeInterval);
    var list = CFG.INTERVALS || [30, 45, 60, 90];
    return list.indexOf(v) >= 0 ? v : (CFG.BASE_MIN || 45);
  }

  /* 待批奏折（未办结都算，含批阅中/搁置） */
  function pending(){
    var list = (Q.state && Q.state.memorials) || [];
    return list.filter(function(m){ return m && m.status !== 'banjie'; });
  }

  function allDone(){
    var list = (Q.state && Q.state.memorials) || [];
    return list.length > 0 && list.every(function(m){ return !m || m.status === 'banjie'; });
  }

  /* 三日内到期（含逾期）的折数 */
  function dueSoon(){
    try{
      if(!Q.memorials || !Q.memorials.dueList) return 0;
      var d = Q.memorials.dueList(3);
      return (d.overdue || []).length + (d.soon || []).length;
    }catch(e){ return 0; }
  }

  function focusActive(){
    return !!(Q.pomodoro && Q.pomodoro.isActive && Q.pomodoro.isActive());
  }

  function modalOpen(){
    try{ return !!document.querySelector('.modal-mask'); }catch(e){ return false; }
  }

  function onMemorials(){
    try{ return !!(Q.ui && Q.ui.currentTab && Q.ui.currentTab() === 'memorials'); }catch(e){ return false; }
  }

  /* 今天已经提醒过几次（跨日归零） */
  function countToday(){
    var s = S(), t = today();
    return s.lastDate === t ? s.count : 0;
  }

  /* 下一次该提醒的时刻（毫秒） */
  function nextAt(now){
    var s = S();
    var base, gap;
    if(s.lastAt){
      base = s.lastAt;
      gap = intervalMin();
    }else if(s.visitAt){
      base = s.visitAt;
      gap = intervalMin();
    }else{
      base = bootAt;
      gap = CFG.FIRST_MIN || 20;
    }
    return base + gap * 60000;
  }

  function shouldShow(now){
    now = now || Date.now();
    if(!enabled()) return false;
    if(typeof document === 'undefined' || !document) return false;
    if(document.hidden) return false;
    if(focusActive()) return false;
    if(modalOpen()) return false;
    if(onMemorials()) return false;
    if(countToday() >= (CFG.MAX_PER_DAY || 8)) return false;

    var s = S();
    if(s.snoozeUntil && now < s.snoozeUntil) return false;
    if(now < nextAt(now)) return false;

    /* 案上全清空 → 不打扰；一折都没有 → 一天只劝一次 */
    var pend = pending().length;
    if(pend === 0){
      if(allDone()) return false;
      if(s.emptyDate === today()) return false;
    }
    return true;
  }

  /* 取一句台词：按性格，避开上一句。
     今日还没怎么专注时不提分钟数（说「已专注 0 分」反而泄气）；
     没有临近期限时不提期限。 */
  function lineFor(consort, ctx){
    var s = S();
    ctx = ctx || {};
    var key = (consort && consort.personality) || 'wen';
    var bank = ((CFG.LINES && CFG.LINES[key]) || []).slice();
    var text;
    if(!pending().length){
      text = CFG.NO_MEMORIAL_LINE || '案上还空着。要不要先立一折？';
    }else{
      var pool = bank.filter(function(x){
        if(Number(ctx.min) < 5 && /\{min\}/.test(x)) return false;
        if(!Number(ctx.due) && /\{due\}/.test(x)) return false;
        return true;
      });
      if(!pool.length) pool = bank;
      var n = pool.length;
      var pick = 0;
      if(n > 1){
        var raw = pool.indexOf(s.lastLine);
        pick = (raw + 1 + Math.floor(Math.random() * (n - 1))) % n;
        if(pick === raw) pick = (pick + 1) % n;
      }
      text = pool[pick] || CFG.DEFAULT_LINE || '案上还有 {n} 折。先挑一折，做十分钟就好。';
    }
    return fmt(text, ctx);
  }

  function fmt(t, ctx){
    ctx = ctx || {};
    return String(t).replace(/\{(\w+)\}/g, function(m, k){
      return (ctx[k] === undefined || ctx[k] === null) ? m : String(ctx[k]);
    });
  }

  function root(){
    var el = document.getElementById('nudge-root');
    if(el) return el;
    el = document.createElement('div');
    el.id = 'nudge-root';
    document.body.appendChild(el);
    return el;
  }

  function clearAuto(){
    if(autoTimer){ clearTimeout(autoTimer); autoTimer = null; }
  }

  function visible(){
    var el = document.getElementById('nudge-root');
    return !!(el && el.firstChild);
  }

  function hide(reason){
    clearAuto();
    var el = document.getElementById('nudge-root');
    if(el) el.innerHTML = '';
    if(reason === 'close'){
      var s = S(), ladder = CFG.ESCALATE || [45, 60, 90, 120];
      s.level = Math.min((s.level || 0) + 1, ladder.length);
      s.snoozeUntil = Date.now() + (ladder[s.level - 1] || 120) * 60000;
    }else if(reason === 'go'){
      var s2 = S();
      s2.level = 0;
      s2.snoozeUntil = 0;
      s2.visitAt = Date.now();
      s2.lastAt = Date.now();
      s2.count = countToday();
      save();
    }
  }

  function save(){
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
  }

  function show(force){
    if(visible()) return false;
    if(!force && !shouldShow()) return false;
    if(typeof document === 'undefined' || !document || !document.body) return false;

    var s = S(), now = Date.now(), t = today();
    if(s.lastDate !== t){ s.lastDate = t; s.count = 0; }
    s.count = (s.count || 0) + 1;
    s.lastAt = now;
    if(pending().length === 0) s.emptyDate = t;

    var c = (Q.soul && Q.soul.speaker) ? Q.soul.speaker() : null;
    var ctx = {
      n: pending().length,
      min: (Q.study && Q.study.snapshot) ? Math.round(Q.study.snapshot().doneMin || 0) : 0,
      due: dueSoon()
    };
    var line = lineFor(c, ctx);
    s.lastLine = line;

    var face = '';
    if(c && Q.portrait && Q.portrait.svg){
      try{
        face = Q.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model });
      }catch(e){ face = ''; }
    }
    var name = c ? (c.name || '知音') : '知音';
    var goText = pending().length ? '去奏折' : '去立一折';

    var el = root();
    el.innerHTML =
      '<div class="nudge-card" role="status" aria-live="polite">' +
        (face ? '<span class="nudge-face">' + face + '</span>' : '') +
        '<div class="nudge-main">' +
          '<div class="nudge-head"><b>' + esc(name) + '</b><span>知音</span></div>' +
          '<p class="nudge-words">' + esc(line) + '</p>' +
          '<div class="nudge-foot">' +
            '<span class="nudge-meta">' + (pending().length
              ? ('待批 ' + pending().length + ' 折' + (ctx.due ? ' · 三日内到期 ' + ctx.due : ''))
              : '案上暂无奏折') + '</span>' +
            '<button class="nudge-go" data-nudge-go>' + goText + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    /* 12-07：不再自动收起、也没有 ×；气泡一直留着，直到点「去奏折」 */
    save();
    return true;
  }

  function esc(t){
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* 进入奏折页：静默并从此刻重新计时 */
  function noteVisit(){
    var s = S();
    s.level = 0;
    s.snoozeUntil = 0;
    s.visitAt = Date.now();
    s.lastAt = Date.now();
    hide('visit');
    save();
  }

  /* 办结一折：把「嫌烦」等级清零，下次照常间隔 */
  function onMemorialDone(){
    var s = S();
    s.level = 0;
    s.snoozeUntil = 0;
    save();
  }

  /* ---------- 12-07 专注收工后闲置提醒 ----------
     收工 20 分钟没再专注 → 提醒一次；同一场只提醒一次，再开一场会重置。
     有弹窗/专注中/切后台一律不弹。 */
  function lastFocusEnd(){
    if(!Q.study || !Q.study.lastFocusInfo) return null;
    try{ return Q.study.lastFocusInfo(); }catch(e){ return null; }
  }

  function idleShouldShow(now){
    now = now || Date.now();
    if(!enabled()) return false;
    if(typeof document === 'undefined' || !document || document.hidden) return false;
    if(focusActive() || modalOpen()) return false;
    var info = lastFocusEnd();
    if(!info || !info.ok || !info.ts) return false;
    var s = S();
    if(s.idleNotifiedTs === info.ts) return false;
    if(now < (s.idleSnoozedUntil || 0)) return false;
    return now - info.ts >= (CFG.IDLE_MIN || 20) * 60000;
  }

  function showIdle(){
    if(visible() || !idleShouldShow()) return false;
    var info = lastFocusEnd(), now = Date.now();
    var min = Math.max(0, Math.round((now - info.ts) / 60000));
    var bank = CFG.IDLE_LINES || [];
    var line = fmt(bank[Math.floor(Math.random() * bank.length)] || '歇了 {min} 分钟。再坐一场就好。', { min:min });
    var s = S();
    s.idleNotifiedTs = info.ts;

    var c = (Q.soul && Q.soul.speaker) ? Q.soul.speaker() : null;
    var face = '';
    if(c && Q.portrait && Q.portrait.svg){
      try{ face = Q.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model }); }catch(e){ face = ''; }
    }
    var el = root();
    el.innerHTML =
      '<div class="nudge-card" role="status" aria-live="polite">' +
        (face ? '<span class="nudge-face">' + face + '</span>' : '') +
        '<div class="nudge-main">' +
          '<div class="nudge-head"><b>' + esc(c ? (c.name || '知音') : '知音') + '</b><span>歇一歇</span></div>' +
          '<p class="nudge-words">' + esc(line) + '</p>' +
          '<div class="nudge-foot">' +
            '<span class="nudge-meta">停了 ' + min + ' 分钟</span>' +
            '<button class="nudge-go secondary" data-idle-ok>知道了</button>' +
            '<button class="nudge-go" data-idle-go>去专注</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    save();
    return true;
  }

  /* 新一场专注收工：允许下一轮闲置提醒 */
  function noteFocusEnd(){
    var s = S();
    s.idleSnoozedUntil = 0;
    save();
  }

  function idleDismiss(){
    var s = S(), info = lastFocusEnd();
    if(info && info.ts) s.idleNotifiedTs = info.ts;
    s.idleSnoozedUntil = Date.now() + (CFG.IDLE_SNOOZE_MIN || 30) * 60000;
    hide('idle');
    save();
  }

  function idleGo(){
    hide('idle');
    if(Q.ui && Q.ui.show) Q.ui.show('memorials');
  }

  /* ---------- 12-08 收工选「休息一下」后 5 分钟提醒 ----------
     由 promptProgress 调 scheduleRest() 写入 restUntil；到点且休息层已关、
     无弹窗/未专注时弹一次。点「去专注」跳奏折并清标记。 */
  function scheduleRest(now){
    var s = S();
    s.restUntil = (now || Date.now()) + (CFG.REST_MIN || 5) * 60000;
    s.restDone = 0;
    save();
    return s.restUntil;
  }
  function restShouldShow(now){
    now = now || Date.now();
    if(!enabled()) return false;
    if(typeof document === 'undefined' || !document || document.hidden) return false;
    if(focusActive() || modalOpen()) return false;
    if(visible()) return false;
    var s = S();
    if(!s.restUntil || now < s.restUntil) return false;
    if(s.restDone === s.restUntil) return false;
    /* 休息层还开着就不打断 */
    try{
      var rest = document.querySelector('.rest-overlay, #rest-overlay, [data-rest-stage]');
      if(rest && rest.offsetParent !== null) return false;
    }catch(e){}
    return true;
  }
  function showRest(){
    if(!restShouldShow()) return false;
    var s = S(), bank = CFG.REST_LINES || [];
    var n = 0;
    try{ n = (Q.ui && Q.ui.dueCount) ? Q.ui.dueCount() : 0; }catch(e){}
    var line = fmt(bank[Math.floor(Math.random() * bank.length)] || '歇好了吗？回来坐一小段就好。', { n:n });
    s.restDone = s.restUntil;
    var c = (Q.soul && Q.soul.speaker) ? Q.soul.speaker() : null;
    var face = '';
    if(c && Q.portrait && Q.portrait.svg){
      try{ face = Q.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model }); }catch(e){ face = ''; }
    }
    var el = root();
    el.innerHTML =
      '<div class="nudge-card" role="status" aria-live="polite">' +
        (face ? '<span class="nudge-face">' + face + '</span>' : '') +
        '<div class="nudge-main">' +
          '<div class="nudge-head"><b>' + esc(c ? (c.name || '知音') : '知音') + '</b><span>歇好了</span></div>' +
          '<p class="nudge-words">' + esc(line) + '</p>' +
          '<div class="nudge-foot">' +
            '<span class="nudge-meta">歇过 5 分钟</span>' +
            '<button class="nudge-go secondary" data-rest-ok>知道了</button>' +
            '<button class="nudge-go" data-rest-go>去专注</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    save();
    return true;
  }
  function restDismiss(){
    var s = S();
    s.restDone = s.restUntil;
    s.restUntil = 0;
    hide('rest');
    save();
  }
  function restGo(){
    var s = S();
    s.restDone = s.restUntil;
    s.restUntil = 0;
    hide('rest');
    if(Q.ui && Q.ui.show) Q.ui.show('memorials');
    save();
  }

  function tick(){
    var now = Date.now();
    if(now - lastCheck < 5000) return;
    lastCheck = now;
    if(visible()) return;
    if(shouldShow(now)){ show(); return; }
    if(restShouldShow(now)){ showRest(); return; }
    if(idleShouldShow(now)) showIdle();
  }

  function setEnabled(on){
    if(!Q.state.settings) Q.state.settings = {};
    Q.state.settings.nudgeEnabled = !!on;
    if(!on) hide('auto');
    save();
    return !!on;
  }

  function setIntervalMin(v){
    var list = CFG.INTERVALS || [30, 45, 60, 90];
    var n = Number(v);
    if(list.indexOf(n) < 0) n = CFG.BASE_MIN || 45;
    if(!Q.state.settings) Q.state.settings = {};
    Q.state.settings.nudgeInterval = n;
    save();
    return n;
  }

  function cycleInterval(){
    var list = CFG.INTERVALS || [30, 45, 60, 90];
    var cur = intervalMin();
    var i = list.indexOf(cur);
    return setIntervalMin(list[(i + 1) % list.length]);
  }

  function state(){
    var s = S();
    return {
      enabled: enabled(), interval: intervalMin(), pending: pending().length,
      due: dueSoon(), countToday: countToday(), level: s.level,
      lastAt: s.lastAt, visitAt: s.visitAt, nextAt: nextAt(Date.now()),
      visible: visible()
    };
  }

  Q.nudge = {
    tick: tick, show: show, hide: hide, noteVisit: noteVisit, onMemorialDone: onMemorialDone,
    shouldShow: shouldShow, pending: pending, dueSoon: dueSoon, lineFor: lineFor, fmt: fmt,
    state: state, setEnabled: setEnabled, setIntervalMin: setIntervalMin,
    cycleInterval: cycleInterval, enabled: enabled, intervalMin: intervalMin,
    idleShouldShow: idleShouldShow, showIdle: showIdle, noteFocusEnd: noteFocusEnd,
    idleDismiss: idleDismiss, idleGo: idleGo,
    scheduleRest: scheduleRest, restShouldShow: restShouldShow, showRest: showRest,
    restDismiss: restDismiss, restGo: restGo,
    _bootAt: bootAt, _resetBoot: function(){ bootAt = Date.now(); lastCheck = 0; }
  };

  /* 气泡唯一出口：去奏折 */
  if(typeof document !== 'undefined' && document.addEventListener){
    document.addEventListener('click', function(e){
      var t = e.target;
      if(!t || !t.closest) return;
      if(t.closest('[data-nudge-go]')){
        hide('go');
        if(Q.ui && Q.ui.show) Q.ui.show('memorials');
        return;
      }
      if(t.closest('[data-idle-go]')){ idleGo(); return; }
      if(t.closest('[data-idle-ok]')){ idleDismiss(); return; }
      if(t.closest('[data-rest-go]')){ restGo(); return; }
      if(t.closest('[data-rest-ok]')){ restDismiss(); return; }
    });
  }
})();
