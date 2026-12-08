/* ============================================================
   systems/reminders.js · 12-03 妃子提醒（固定纪律 + 自定义事项）
   - 预设锚点来自 config.REMIND.PRESETS（日/周/月），玩家可自定义追加
   - 勾选按日期存 checks[date]={itemId:true}，跨日自动清爽
   - 每天登录弹一次妃子卡片（立绘+一句话+清单），可跳过；清单常驻总览页
   - 纯提醒：不计 10h、不给资源、不惩罚
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = Q.config.REMIND || {};

  function S(){
    if(!Q.state.reminders || typeof Q.state.reminders !== 'object') Q.state.reminders = {};
    var s = Q.state.reminders;
    if(!s.checks || typeof s.checks !== 'object' || Array.isArray(s.checks)) s.checks = {};
    if(!Array.isArray(s.customs)) s.customs = [];
    if(typeof s.lastPopupDate !== 'string') s.lastPopupDate = '';
    if(typeof s.snoozeUntil !== 'number') s.snoozeUntil = 0;
    return s;
  }

  function save(){
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
  }

  function todayStr(d){
    var x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth()+1).padStart(2,'0') + '-' + String(x.getDate()).padStart(2,'0');
  }

  /* 某一项今天是否该做 */
  function dueToday(item, date){
    var d = date || new Date();
    if(item.cycle === 'daily') return true;
    if(item.cycle === 'weekly'){
      var wd = Array.isArray(item.weekdays) ? item.weekdays : [];
      return wd.indexOf(d.getDay()) >= 0;
    }
    if(item.cycle === 'monthly') return d.getDate() === (Number(item.day) || 1);
    if(item.cycle === 'once') return !isChecked(item.id, todayStr(d));   /* 自定义单次：没勾就一直在 */
    return false;
  }

  /* 今日所有待办（预设 + 自定义，按 dueToday 过滤） */
  function todayItems(date){
    var s = S(), d = date || new Date();
    var all = (CFG.PRESETS || []).concat(s.customs || []);
    var key = todayStr(d);
    return all.filter(function(it){ return it && dueToday(it, d); }).map(function(it){
      return {
        id: it.id, text: it.text, cycle: it.cycle || 'custom',
        jump: it.jump || '',
        done: !!(s.checks[key] && s.checks[key][it.id]),
        custom: !!(it.custom)
      };
    });
  }

  function isChecked(id, date){
    var s = S(), key = date || todayStr();
    return !!(s.checks[key] && s.checks[key][id]);
  }

  function toggle(id, date){
    var s = S(), key = date || todayStr();
    if(!s.checks[key]) s.checks[key] = {};
    s.checks[key][id] = !s.checks[key][id];
    if(!s.checks[key][id]) delete s.checks[key][id];
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return !!s.checks[key][id];
  }

  /* 自定义：cycle 支持 daily/weekly/monthly/once；weekdays 数组，day 数字 */
  function addCustom(text, cycle, weekdays, day, jump){
    text = String(text || '').trim().slice(0, 80);
    if(!text) return { ok:false, error:'提醒内容不能为空' };
    var c = (cycle === 'weekly' || cycle === 'monthly' || cycle === 'once') ? cycle : 'daily';
    var item = {
      id: 'c_' + Date.now().toString(36) + Math.floor(Math.random()*1000).toString(36),
      text: text, cycle: c, custom: true
    };
    if(c === 'weekly') item.weekdays = Array.isArray(weekdays) ? weekdays : [new Date().getDay()];
    if(c === 'monthly') item.day = Math.max(1, Math.min(31, Number(day) || 1));
    if(jump) item.jump = String(jump);
    S().customs.push(item);
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return { ok:true, item:item };
  }

  function removeCustom(id){
    var s = S(), before = s.customs.length;
    s.customs = s.customs.filter(function(x){ return x.id !== id; });
    if(s.customs.length === before) return { ok:false, error:'没有这条提醒' };
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return { ok:true };
  }

  function customs(){ return (S().customs || []).slice(); }

  /* 妃子台词：按性格取，无妃子用默认 */
  function lineFor(consort){
    var key = (consort && consort.personality) || 'wen';
    var bank = CFG.LINES && CFG.LINES[key];
    if(!bank || !bank.length) return CFG.DEFAULT_LINE || '陛下，今日几桩事，臣妾替您记着。';
    return bank[Math.floor(Math.random() * bank.length)];
  }

  /* 今日值日的妃子：优先皇后（正宫管事），否则取一位在宫里的；再否则 null */
  function speaker(){
    var list = Q.state.consorts || [];
    var q = list.filter(function(c){ return c && c.isQueen; })[0];
    if(q) return q;
    return list.length ? list[0] : null;
  }

  /* 12-07：每次上线都弹（用户明确"不是一天一次，是每次"）。
     卡片含上次收工时刻 + 今日待办；即便今日无未完成项，也要让你看到上次收工。
     lastPopupDate 仍记（起居注留痕/统计用），但不再作为门控。 */
  function shouldPopup(now){
    now = Number(now) || Date.now();
    /* 「稍后再看」期间不弹；其余按每次上线弹 */
    var s = S();
    if(s.snoozeUntil && now < s.snoozeUntil) return false;
    return true;
  }

  /* 知道了：确认看过，清掉延后，今天不再因为这次延后重弹 */
  function markPopup(date){
    var s = S();
    s.lastPopupDate = date || todayStr();
    s.snoozeUntil = 0;
    save();
  }

  /* 稍后再看：只是推迟，不确认；到期后由 tick 再弹一次 */
  function snoozePopup(min){
    var s = S();
    s.lastPopupDate = todayStr();
    s.snoozeUntil = Date.now() + (Number(min) || 30) * 60000;
    save();
    return s.snoozeUntil;
  }

  /* 今日提醒涉及的去重去处（给「知道了」跳转用；无 jump 的项不参与） */
  function jumpTargets(date){
    var names = {};
    (CFG.JUMP_TARGETS || []).forEach(function(t){ names[t.id] = t.name; });
    var ids = [], out = [];
    todayItems(date).forEach(function(it){
      var id = it.jump;
      if(!id || !names[id] || ids.indexOf(id) >= 0) return;
      ids.push(id);
      out.push({ id:id, name:names[id] });
    });
    return out;
  }

  function stats(){
    var items = todayItems();
    return { total:items.length, done:items.filter(function(x){ return x.done; }).length };
  }

  Q.reminders = {
    state: S, todayStr: todayStr, todayItems: todayItems, isChecked: isChecked,
    toggle: toggle, addCustom: addCustom, removeCustom: removeCustom, customs: customs,
    lineFor: lineFor, speaker: speaker, shouldPopup: shouldPopup, markPopup: markPopup,
    snoozePopup: snoozePopup, jumpTargets: jumpTargets, stats: stats, dueToday: dueToday
  };
})();
