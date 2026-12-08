/* ============================================================
   systems/dynasty.js · 11-19 国运系统（原 F1/F2/F3 温和国势的升级版）
   - 安定度 0–80 系、无上下限（可为负、可 >80），取消旧 MIN/MAX 钳制
   - 11-21 校准：每日分档改为五档(未登录/零专注/<2h/2h~8h/达标)，回补削弱，
     让"每天工作很少"也能在一代7天内走完亡国→复国。数值全在 config.DYNASTY.DAILY_TIERS。
   - 各级惩罚叠加：持续型比例(战力/贡赋/回补) + 周期型资源罚(每12h，停留越久罚越多)
   - 潜邸(安定<10)：帝阶归零 + 持续侵略 + 掳妃(按位分递进，保底留1)
   - 复国：安定回 80 光复，属地归还 + 复国库银，每代限一次奖励
   - 代价照给但路永远留着：不删档、资源有保底、勤政即可复国
   ============================================================ */
(function(){
  var CFG = QZD.config.DYNASTY || {};
  var LEVELS = CFG.LEVELS || [];

  function S(){
    var s = QZD.state;
    if(!s.dynasty || typeof s.dynasty !== 'object') s.dynasty = {};
    var d = s.dynasty;
    if(typeof d.stability !== 'number' || !isFinite(d.stability)) d.stability = CFG.INITIAL || 80;
    if(typeof d.level !== 'string') d.level = 'calm';
    if(typeof d.lastSettledDate !== 'string') d.lastSettledDate = '';
    if(!Array.isArray(d.fired)) d.fired = [];
    if(typeof d.crisisDays !== 'number') d.crisisDays = 0;
    if(typeof d.wasCrisis !== 'boolean') d.wasCrisis = false;
    if(typeof d.restoredAt !== 'number') d.restoredAt = 0;
    if(typeof d.deepestLevel !== 'string' || !d.deepestLevel) d.deepestLevel = 'calm';
    /* 11-19 新字段 */
    if(typeof d.lastLoginDate !== 'string') d.lastLoginDate = '';
    if(typeof d.lastDeedDate !== 'string') d.lastDeedDate = '';
    if(typeof d.lastPenaltyAt !== 'number') d.lastPenaltyAt = 0;
    if(typeof d.noDeedDays !== 'number') d.noDeedDays = 0;
    if(typeof d.restoredGen !== 'number') d.restoredGen = 0;
    /* 12-02 安定度因果账本：逐日记录「时长→档位→加减→净变化」，
       只留最近 60 条，给起居注展示可读因果，不改变任何结算数值。 */
    if(!Array.isArray(d.ledger)) d.ledger = [];
    return d;
  }
  function today(){ return QZD.stateIO.todayStr(); }
  function quiet(){
    return !!(QZD.state.settings && QZD.state.settings.focusQuiet &&
              QZD.pomodoro && QZD.pomodoro.isActive && QZD.pomodoro.isActive());
  }
  function dayGap(a, b){
    if(!a || !b) return 0;
    var x = Date.parse(a + 'T00:00:00'), y = Date.parse(b + 'T00:00:00');
    if(!isFinite(x) || !isFinite(y)) return 0;
    return Math.max(0, Math.round((y - x) / 86400000));
  }
  /* 11-19：取消上下限，只保证数值合法（安定可为负、可 >80） */
  function clamp(v){
    v = Number(v);
    return isFinite(v) ? Math.round(v * 100) / 100 : (CFG.INITIAL || 80);
  }

  /* 安定度 → 级别 id：LEVELS 的 below 从高到低（80/60/40/20/0），
     取第一个 stability >= below 的级别。v 越高越太平。 */
  function levelOf(v){
    for(var i = 0; i < LEVELS.length; i++){
      if(v >= LEVELS[i].below) return LEVELS[i].id;
    }
    return LEVELS.length ? LEVELS[LEVELS.length - 1].id : 'calm';
  }
  function levelIndex(id){
    for(var i = 0; i < LEVELS.length; i++) if(LEVELS[i].id === id) return i;
    return 0;
  }
  function levelName(id){
    for(var i = 0; i < LEVELS.length; i++) if(LEVELS[i].id === id) return LEVELS[i].name;
    return '海晏河清';
  }
  /* 危机级别：talk 及更深（用于 UI 横幅 / 危机中回补，判定放宽） */
  function isCrisis(id){ return levelIndex(id) >= levelIndex('talk') && id !== 'calm'; }
  /* 值得发「拨乱反正」资源奖励的危机级别：本次最深须到过 REWARD_MIN_LEVEL（默认 omen）
     浅危机（只到 talk）回归只写叙事不给钱，堵住「缺席一天+一场专注」反复刷奖励 */
  function rewardWorthy(id){
    var min = CFG.REWARD_MIN_LEVEL || 'omen';
    return levelIndex(id) >= levelIndex(min);
  }

  /* 12-07 登录回执合并：启动期 main.js 注入 collector，把国势 toast 收进一条统一回执。
     非启动期 collector 为 null，行为不变。 */
  var toastCollector = null;
  function setToastCollector(fn){ toastCollector = typeof fn === 'function' ? fn : null; }
  function toast(txt){
    if(quiet()) return;
    if(toastCollector){ toastCollector(txt); return; }
    if(QZD.ui && QZD.ui.toast) QZD.ui.toast(txt);
  }
  function log(txt){ if(QZD.stateIO && QZD.stateIO.pushLog) QZD.stateIO.pushLog('dynasty', txt); }

  /* 自动生一条灾异奏折（带去重：同一次 omen 危机只生成一次） */
  function raiseOmens(){
    var d = S();
    if(QZD.state.__omenMemorialId) return;
    var M = (CFG.EVENTS && CFG.EVENTS.omen && CFG.EVENTS.omen.memorial) || null;
    if(!M || !QZD.memorials || !QZD.memorials.create) return;
    var r = QZD.memorials.create({
      title: M.title || '修省弭灾疏', tag: M.tag || 'important',
      priority: M.priority || 'urgent',
      note: '钦天监因天象微异所上，御案自动生成。批阅它即是「修省」。'
    });
    if(r && r.ok && r.memorial) QZD.state.__omenMemorialId = r.memorial.id;
  }

  /* 分级事件：只在「下降」到新级别时触发未触发过的级别 */
  function fireDown(fromIdx, toIdx){
    var d = S(), firedAny = false;
    /* 从浅到深，逐级触发 to 及之间尚未触发的级别 */
    for(var i = 1; i <= toIdx; i++){
      var id = LEVELS[i] && LEVELS[i].id;
      if(!id) continue;
      if(d.fired.indexOf(id) >= 0) continue;
      d.fired.push(id);
      firedAny = true;
      var ev = (CFG.EVENTS || {})[id] || {};
      if(ev.log) log(ev.log);
      if(id === 'omen') raiseOmens();
      if(ev.toast) toast(ev.toast);
    }
    /* 12-01 危机提示音：每次真实跨级只响一组，不随结算重复播放 */
    if(firedAny && !quiet() && QZD.ui && QZD.ui.beat && QZD.ui.beat.cue){
      QZD.ui.beat.cue('danger');
    }
  }

  /* 回归到安定：F3 拨乱反正（一次性，每个危机周期一次）
     只有本次危机到过 rewardWorthy 级别（默认 omen）才发资源；浅危机只写叙事。 */
  function tryRestore(){
    var d = S();
    if(!d.wasCrisis) return false;
    if(d.stability < (CFG.CALM_LINE || 80)) return false;
    var worthy = rewardWorthy(d.deepestLevel || d.level);
    /* 11-19 每代限一次光复资源奖励：已领过则只写叙事不再发钱 */
    var gen = (QZD.state.regime && QZD.state.regime.generation) || 1;
    var already = (d.restoredGen === gen);
    if(already) worthy = false;
    d.wasCrisis = false;
    d.fired = [];
    d.deepestLevel = 'calm';
    delete QZD.state.__omenMemorialId;
    d.restoredAt = Date.now();
    if(worthy){
      d.restoredGen = gen;
      if(!quiet() && QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('restore');
      var reward = CFG.RESTORE_REWARD || {};
      if(QZD.resources && QZD.resources.add) QZD.resources.add(reward);
      if(CFG.RESTORE_LOG) log(CFG.RESTORE_LOG);
      toast(CFG.RESTORE_TOAST || '拨乱反正 · 四海复安');
    }else{
      /* 浅危机回归：人心回稳，但无国难可「拨乱反正」，不发资源 */
      if(CFG.SHALLOW_RESTORE_LOG) log(CFG.SHALLOW_RESTORE_LOG);
      toast(CFG.SHALLOW_RESTORE_TOAST || '朝议渐息');
    }
    /* 御极纪：拨乱反正比普通跨级更值得记一章 */
    if(QZD.emperorStory)
      QZD.emperorStory.onEvent('restore', { level: d.level, worthy: worthy });
    return true;
  }

  /* 统一改安定度：改完做级别判定与事件/回归 */
  function applyDelta(delta){
    var d = S(), before = clamp(d.stability);
    var after = clamp(before + delta);
    d.stability = Math.round(after * 100) / 100;
    var newId = levelOf(d.stability);
    /* 12-01 修暂离报错 oldid is not defined：176 行要用改之前的级别 id，
       原来只算了 oldIdx 没存 oldId，跨级时 emperorStory 读到未定义变量直接抛错。 */
    var oldId = d.level;
    var newIdx = levelIndex(newId), oldIdx = levelIndex(oldId);
    if(isCrisis(newId)){
      if(!d.wasCrisis) d.wasCrisis = true;
      /* 记录本次危机周期到达过的最深级别（只往深处刷新，回升不覆盖） */
      if(newIdx > levelIndex(d.deepestLevel)) d.deepestLevel = newId;
    }
    if(newIdx > oldIdx) fireDown(oldIdx, newIdx);   /* 下降：触发分级事件 */
    d.level = newId;
    /* 质子妃：跨级跌入灾异及更深（安定<40）即掳一位，不再等 noDeedDays≥2 + 12h 周期罚。
       同一危机周期每跨一级只掳一次；回升后再次跌入可再掳（保底留 1 由 regime 负责）。 */
    var HCFG = CFG.HOSTAGE_ON_FALL || {};
    if(newIdx > oldIdx && HCFG.ENABLED !== false && newIdx >= levelIndex(HCFG.MIN_LEVEL || 'omen')){
      if(QZD.regime && QZD.regime.takeHostage){
        var hr = QZD.regime.takeHostage();
        if(hr && hr.ok && hr.text) log(hr.text);
      }
    }
    /* 御极纪：安定跨级才讲一段，不把每天的微小涨跌都变成弹窗 */
    if(QZD.emperorStory && newId !== oldId)
      QZD.emperorStory.onEvent('stability', {
        before: before, after: d.stability, level: newId, delta: delta
      });
    /* 11-19 首次跌入潜邸：帝阶归零（一次性，交给 regime 系统；未建时跳过） */
    if(newId === 'refuge' && oldIdx < levelIndex('refuge') && d.levelEnteredRefuge !== true){
      d.levelEnteredRefuge = true;
      if(QZD.regime && QZD.regime.onFall) QZD.regime.onFall();
    }
    if(newId !== 'refuge') d.levelEnteredRefuge = false;  /* 离开潜邸，下次可再触发 */
    if(newIdx <= levelIndex('calm')) tryRestore();  /* 回到海晏河清：拨乱反正 */
    return { before: before, after: d.stability, level: newId, delta: delta };
  }

  /* 11-21 每日表现分档：按当天"登录/专注/打卡"三维定档，数值从 DAILY_TIERS 读。
     五档：absent/idle/verylow(<2h)/low(2h~目标)/partial(达标没打卡全)/full(全达标)。
     目的：让"每天工作很少"也能在一代7天内走完亡国→复国（旧值太温和永不亡国）。 */
  function tierDelta(key){
    var list = CFG.DAILY_TIERS || [];
    for(var i = 0; i < list.length; i++) if(list[i] && list[i].key === key) return list[i].delta;
    return 0;
  }
  /* 档位的中文说法（给起居注与提示用） */
  var TIER_NAMES = {
    absent:'缺席', idle:'零专注', verylow:'不足两小时', low2:'两至四小时',
    low4:'四至六小时', low:'未达标', partial:'达标而打卡未满',
    full:'达标且打卡全满', exceptional:'超额勤政'
  };
  function tierNameOf(k){ return TIER_NAMES[k] || k || ''; }
  function signed(n){ n = Number(n) || 0; return (n >= 0 ? '+' : '') + n; }
  /* ---------- 取数层：某一天的原始数据 ----------
     11-26 重构：旧版只有 todayTier()，只能判"今天"。可日结算是在开机时跑的，
     那一刻今天的专注分钟必为 0（今天的活还没干），于是整天的努力从来没进过档位，
     实际效果是"每天开机固定扣一次"。拆成两层后能判任意一天，
     数据取自该日归档（study.history / checkin.history / login.days），
     于是"昨天干的活"在今天早上如实入账。 */
  function parseDay(s){
    var p = String(s || '').split('-');
    if(p.length < 3) return null;
    var d = new Date(+p[0], (+p[1]) - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function dayStr(d){ return QZD.stateIO.todayStr(d); }
  function shiftDay(s, n){
    var d = parseDay(s);
    if(!d) return s;
    d.setDate(d.getDate() + n);
    return dayStr(d);
  }
  /* 某天的专注分钟：当天取实时值，历史取归档值 */
  function focusMinutesOf(date){
    var st = QZD.state.study || {};
    if(st.date === date) return Math.round(st.doneMin || 0);
    return Math.round((st.history && st.history[date]) || 0);
  }
  /* 某天的夜勤分钟（22:30 后开的工，档位折半计入） */
  function nightMinutesOf(date){
    var st = QZD.state.study || {};
    if(st.date === date) return Math.round(st.nightMin || 0);
    return Math.round((st.nightHistory && st.nightHistory[date]) || 0);
  }
  /* 某天的打卡记录 */
  function checkinOf(date){
    var ck = QZD.state.checkin || {};
    if(ck.date === date){
      if(QZD.checkin && QZD.checkin.todayStat) return QZD.checkin.todayStat();
      return { total:(ck.goals || []).length, done:0, score:0, allDone:false };
    }
    if(QZD.checkin && QZD.checkin.dayOf) return QZD.checkin.dayOf(date);
    var h = ck.history && ck.history[date];
    return h || { total:0, done:0, score:0, allDone:false };
  }
  /* 某天是否上线过：当天看 login.lastDate，历史看登录日表（旧档退回"有勤政即算上线"） */
  function loggedInOn(date){
    var L = QZD.state.login || {};
    if(date === today()) return L.lastDate === date;
    if(L.days && typeof L.days === 'object') return !!L.days[date];
    return hasDeedsOn(date);
  }
  /* 某天有无勤政记录 */
  function hasDeedsOn(date){
    if(focusMinutesOf(date) > 0) return true;
    var ck = checkinOf(date);
    if(ck && ck.total > 0) return true;
    var arr = QZD.state.memorials;
    if(Array.isArray(arr)){
      for(var i=0;i<arr.length;i++){
        var m = arr[i];
        if(m && m.status === 'banjie' && m.finishedAt &&
           dayStr(new Date(m.finishedAt)) === date) return true;
      }
    }
    return false;
  }
  /* 某天的日目标：工作日 10h / 周末 8h。恒定锚点，不因表现波动——
     tierFor 判档、tierLadder 画进度条都走这里，两处不能各写一遍。 */
  function targetFor(date){
    var SC = QZD.config.STUDY || {};
    var weekend;
    if(typeof QZD.state.__testWeekend === 'boolean'){
      weekend = QZD.state.__testWeekend;          /* 测试桩固定口径 */
    }else{
      var d = parseDay(date);
      var dow = d ? d.getDay() : new Date().getDay();
      weekend = (dow === 0 || dow === 6);
    }
    return weekend ? (SC.WEEKEND_TARGET_MIN || 480) : (SC.DAILY_TARGET_MIN || 600);
  }
  /* 早睡奖励：某日最后一次收工在 23:00 前 → 龙体康健 */
  function earlyRestBonus(date){
    var N = CFG.NIGHT || {};
    var bonus = N.EARLY_SLEEP_BONUS || 0;
    if(!bonus) return 0;
    var st = QZD.state.study || {};
    var last = st.lastEnd && st.lastEnd[date];
    if(!last || typeof last.hour !== 'number') return 0;
    return (last.hour < (N.EARLY_SLEEP_HOUR || 23)) ? bonus : 0;
  }

  /* ---------- 定档层：给定一天的数据，判它落在哪一档 ---------- */
  function tierFor(date){
    var rawMin = focusMinutesOf(date);
    var nightMin = nightMinutesOf(date);
    var N = CFG.NIGHT || {};
    var discount = (typeof N.DISCOUNT === 'number') ? N.DISCOUNT : 0.5;
    /* 夜勤折价：夜里的工在档位里只按一半计 —— 熬夜事倍功半（产出照给，不动经济） */
    var focusMin = rawMin - nightMin * discount;
    if(focusMin < 0) focusMin = 0;
    var ck = checkinOf(date);
    var ckAll = !!(ck && ck.total > 0 && ck.done === ck.total);
    var target = targetFor(date);
    function tier(k){
      return { key:k, delta:tierDelta(k), date:date,
               rawMin:rawMin, nightMin:nightMin, focusMin:Math.round(focusMin), target:target };
    }
    if(!loggedInOn(date) && !hasDeedsOn(date)) return tier('absent');
    if(!focusMin) return tier('idle');
    var l1 = CFG.VERYLOW_LINE_MIN || 120;
    var l2 = CFG.LOW2_LINE_MIN || 240;
    var l3 = CFG.LOW4_LINE_MIN || 360;
    if(focusMin < l1) return tier('verylow');
    if(focusMin < l2) return tier('low2');
    if(focusMin < l3) return tier('low4');
    if(focusMin < target) return tier('low');
    var exc = target * (CFG.EXCEPTIONAL_MULT || 1.5);
    if(ckAll && focusMin >= exc) return tier('exceptional');
    return ckAll ? tier('full') : tier('partial');
  }
  function todayTier(){ return tierFor(today()); }

  /* 11-29 档位进度条（D4）：只读阶梯，给「今日勤政」页画"此刻收工→哪一档"。
     纯读取：不写档位、不改数值，delta 从 DAILY_TIERS 单一事实源取，
     atMin = 进入该档所需的最小专注分钟（absent/idle 无阈值→0）。
     target 走 targetFor()，与 tierFor 判档同源，保证条与结算不分叉。 */
  function tierLadder(date){
    var day = date || today();
    var list = CFG.DAILY_TIERS || [];
    var target = targetFor(day);
    var exc = target * (CFG.EXCEPTIONAL_MULT || 1.5);
    var marks = {
      absent:0, idle:0,
      verylow:0, low2:(CFG.VERYLOW_LINE_MIN || 120),
      low4:(CFG.LOW2_LINE_MIN || 240), low:(CFG.LOW4_LINE_MIN || 360),
      partial:target, full:target, exceptional:exc
    };
    var out = [];
    for(var i = 0; i < list.length; i++){
      var t = list[i];
      if(!t || !t.key) continue;
      out.push({ key:t.key, name:tierNameOf(t.key), delta:tierDelta(t.key),
                 atMin:marks[t.key] || 0 });
    }
    return out;
  }

  /* 11-19 周期罚：资源损失类每 12h 判定一次，停留越久罚越多。
     只罚当前级及更浅级对应的资源项（叠加），回升到更高级即停。 */
  function applyPeriodPenalty(){
    var d = S(), now = Date.now();
    var interval = (CFG.PENALTY_INTERVAL_HOURS || 12) * 3600 * 1000;
    if(d.lastPenaltyAt && now - d.lastPenaltyAt < interval) return { ran:false };
    d.lastPenaltyAt = now;
    var idx = levelIndex(d.level), P = CFG.PENALTY || {};
    var floor = CFG.FLOOR || { jinQian:100, guoJin:30 };
    var effects = [];
    /* 各级资源罚叠加（跌得越深，idx 越大，触发越多） */
    if(idx >= levelIndex('omen'))   effects.push({ res:'jinQian', pct:(P.OMEN||{}).jinPctPer12h || 0.08, name:'灾异耗国库' });
    if(idx >= levelIndex('border')){
      effects.push({ res:'guoJin', pct:(P.BORDER||{}).guoPctPer12h || 0.10, name:'边患耗国力' });
      /* 首次失地：交给上层 conquest 接线（此处只记标志，P6 接线） */
    }
    if(idx >= levelIndex('refuge')){
      effects.push({ res:'jinQian', pct:(P.REFUGE||{}).raidPctPer12h || 0.08, name:'潜邸掠国库' });
      effects.push({ res:'guoJin',  pct:(P.REFUGE||{}).raidPctPer12h || 0.08, name:'潜邸掠国力' });
    }
    if(!effects.length) return { ran:true, effects:[] };
    var take = { jinQian:0, guoJin:0 };
    effects.forEach(function(e){ take[e.res] += (QZD.state.resources[e.res] || 0) * e.pct; });
    /* 保底：扣后不低于 floor */
    var before = { jinQian:QZD.state.resources.jinQian, guoJin:QZD.state.resources.guoJin };
    var actual = {
      jinQian: Math.min(take.jinQian, Math.max(0, before.jinQian - (floor.jinQian||0))),
      guoJin:  Math.min(take.guoJin,  Math.max(0, before.guoJin  - (floor.guoJin||0)))
    };
    if(actual.jinQian || actual.guoJin){
      QZD.resources.remove(actual);
      log('国势·周期罚 · 国库 −' + Math.round(actual.jinQian) + ' · 国力 −' + Math.round(actual.guoJin));
    }
    /* 质子妃已改由 applyDelta 的「跨级跌入灾异」触发（见上），这里不再按无勤政日重复掳，
       避免一次危机连续掳空后宫。noDeedDays 仍用于 other 结算，保留字段。 */
    return { ran:true, effects:effects, actual:actual };
  }

  /* 11-19 日结算：每日只跑一次；按表现分档扣安定 + 周期资源罚。
     弃坑多天后首次开机：中间 gap-1 天完全没登录，按 absent(-12/天)补扣，
     今天按当天表现分档。避免"开机即登录"把缺席天数吞掉。 */
  function settle(){
    var d = S(), t = today();
    /* 11-26 口径切换：旧档首次运行只对齐基准日，不补判历史（避免升级即重罚）。
       旧口径在开机时判今天，而开机那一刻今天的分钟必为 0，
       于是整天的努力从来没进过档位，实际效果是"每天开机固定扣一次"。 */
    if(!d.tierScheme){
      d.tierScheme = 1;
      d.lastSettledDate = t;
      d.lastLoginDate = t;
      log('国势改按昨日实绩结算 · 今日免判：此后每日按昨日勤政寡惰定安危。');
      QZD.stateIO.save();
      return { ok:true, first:true, migrated:true, tier:'免判', tiers:[], delta:0,
               level:d.level, penalty:{ ran:false }, gap:0, missedDays:0, hadDeeds:true };
    }
    if(d.lastSettledDate >= t) return { ok:false, reason:'今日已结算' };
    /* 兜底：结算基准日无效（老档/损坏档）时，按"昨天已判过"处理，
       否则 shiftDay 会原地打转，把空档日当成一片缺席来扣。 */
    if(!parseDay(d.lastSettledDate)) d.lastSettledDate = shiftDay(t, -1);
    /* 判「已经结束、还没判过」的日子：通常就是昨天；中间缺勤的天按 absent 逐天补判 */
    var totalDelta = 0, tiers = [], missedDays = 0;
    var day = shiftDay(d.lastSettledDate, 1), guard = 0;
    while(day < t && guard++ < 500){
      var j = tierFor(day);
      var extra = earlyRestBonus(day);
      totalDelta += j.delta + extra;
      if(j.key === 'absent') missedDays++;
      tiers.push({ date:day, key:j.key, delta:j.delta, extra:extra,
                   rawMin:j.rawMin, nightMin:j.nightMin, focusMin:j.focusMin });
      /* 因果账本：一条一眼看懂的解释，不写盘以外的额外系统。 */
      var why = tierNameOf(j.key) + ' · 专注 ' + j.rawMin + ' 分';
      if(j.nightMin) why += '（夜勤 ' + j.nightMin + ' 分折半 → ' + j.focusMin + ' 分）';
      why += ' · 日目标 ' + j.target + ' 分 → 安定 ' + signed(j.delta);
      if(extra) why += ' · 早睡 ' + signed(extra);
      d.ledger.push({ date:day, key:j.key, name:tierNameOf(j.key),
                      rawMin:j.rawMin, focusMin:j.focusMin, nightMin:j.nightMin,
                      target:j.target, delta:j.delta, extra:extra, net:j.delta + extra,
                      text:why });
      d.lastSettledDate = day;
      day = shiftDay(day, 1);
    }
    if(d.ledger.length > 60) d.ledger = d.ledger.slice(-60);
    d.lastLoginDate = t;
    var r = applyDelta(totalDelta);
    var pen = applyPeriodPenalty();
    /* 起居注与提示：讲最后一个被判的日子（一般是昨天） */
    var last = tiers[tiers.length - 1];
    var tierKey = last ? last.key : '';
    if(last){
      var nightTxt = last.nightMin ? ('，夜勤 ' + last.nightMin + ' 分折半计入') : '';
      log('国势结算 · ' + last.date + ' 勤政 ' + last.rawMin + ' 分' + nightTxt +
          '，安定 ' + (last.delta + last.extra >= 0 ? '+' : '') + (last.delta + last.extra) +
          '（' + tierNameOf(last.key) + '）');
      toast('国势 · ' + last.rawMin + ' 分' +
            (last.nightMin ? ('（夜勤 ' + last.nightMin + ' 折半）') : '') +
            ' · 安定 ' + (last.delta + last.extra >= 0 ? '+' : '') + (last.delta + last.extra));
      if(last.extra > 0){
        log('夜未深，龙体康健。');
        toast('龙体康健 · 早于 ' + ((CFG.NIGHT || {}).EARLY_SLEEP_HOUR || 23) + ' 时收工 · 安定 +' + last.extra);
      }
    }
    /* 11-21 超额成就：判到 exceptional 就记一次 */
    for(var i=0;i<tiers.length;i++){
      if(tiers[i].key === 'exceptional'){
        log('勤政倍于常课，龙精虎猛。安定度大涨，朝野称颂。');
        toast('勤政卓异 · 超额达标 · 安定 +' + tierDelta('exceptional'));
        break;
      }
    }
    /* 无勤政日计数：按被判的日子更新 */
    if(tiers.length){
      var anyDeed = false;
      for(var k=0;k<tiers.length;k++){
        if(tiers[k].key !== 'absent' && tiers[k].key !== 'idle') anyDeed = true;
      }
      d.noDeedDays = anyDeed ? 0 : (d.noDeedDays || 0) + tiers.length;
    }
    QZD.stateIO.save();
    return { ok:true, first:false, migrated:false, tier:tierKey, tiers:tiers,
      hadDeeds:!!(last && last.key !== 'absent'),
      delta:r.delta, level:r.level, penalty:pen, gap:dayGap(d.lastSettledDate, t),
      missedDays:missedDays };
  }

  /* 当日是否有任何勤政记录（专注分钟 / 打卡 / 办结奏折） */
  function hasDeedsToday(){
    var t = today(), st = QZD.state;
    if(st.study && st.study.date === t && (st.study.doneMin || 0) > 0) return true;
    if(st.checkin && st.checkin.date === t && (st.checkin.goals || []).length) return true;
    if(Array.isArray(st.memorials)){
      for(var i = 0; i < st.memorials.length; i++){
        var m = st.memorials[i];
        if(m && m.status === 'banjie' && m.finishedAt &&
           new Date(m.finishedAt).toDateString() === new Date().toDateString()) return true;
      }
    }
    return false;
  }

  /* 即时回补缩放：忧色级(含更深) 回补 −25%（持续型 debuff，叠加） */
  function gainScale(){
    var P = CFG.PENALTY || {}, idx = levelIndex(S().level);
    return idx >= levelIndex('mourn') ? (1 - ((P.MOURN||{}).gainPct || 0.25)) : 1;
  }
  /* 即时回补：focus 与 memorial 各自独立封顶账本，互不挤占。
     11-29：封顶窗口从「每日」改为「每 6h」（GAIN_WINDOW_HOURS），
     一天 4 轮封顶，每窗口都是完整额度（不是÷4）——配合高标准作息，
     分多段高效工作的人每段都能拿回补。窗口 id = floor(now / windowMs)，
     跨窗口自动重置账本，旧档按新窗口重建。 */
  function gainWindowId(){
    var h = CFG.GAIN_WINDOW_HOURS || 6;
    return Math.floor(Date.now() / (h * 3600000));
  }
  function addImmediate(amount, capKey){
    var wid = gainWindowId();
    var key = 'dynasty_gain_' + capKey;
    if(!QZD.state[key] || QZD.state[key].wid !== wid) QZD.state[key] = { wid:wid, used:0 };
    var cap = (capKey === 'memorial') ? (CFG.MEMORIAL_GAIN_CAP || 6) : (CFG.FOCUS_GAIN_CAP || 4);
    var left = Math.max(0, cap - QZD.state[key].used);
    var gain = Math.min(left, amount) * gainScale();
    if(gain > 0){
      QZD.state[key].used += gain / (gainScale() || 1);
      applyDelta(gain);
    }
    return gain;
  }
  /* 专注收工回补：按分钟线性、每日封顶 +12；与每日分档取其一（分档在 settle 记） */
  function onFocusEnd(minutes){
    var min = Math.max(0, minutes || 0);
    var gain = addImmediate(min * (CFG.FOCUS_GAIN_PER_MIN || 0.4), 'focus');
    QZD.stateIO.save();
    return gain > 0 ? { ok:true, gain:gain, level:S().level } : { ok:false };
  }
  /* 打卡全完成：不再单独即时回补（已并入 settle 的 +10 档），仅保留兼容返回值 */
  function onCheckinDone(){ return { ok:true, note:'已从属每日分档' }; }
  /* 办结一封奏折回补：+2/封，每日封顶 +6 */
  function onMemorialDone(){
    var gain = addImmediate(CFG.MEMORIAL_GAIN || 2, 'memorial');
    QZD.stateIO.save();
    return { ok:true, gain:gain, level:S().level };
  }

  /* ---------- 11-26 休息回执：让"真休息"有回报 ----------
     旧设计里休息 0 产出 0 加成，而"越久越赚"明确奖励连续工作 ——
     理性玩家会跳过休息。现在每歇满一次记一次回执，攒出安定度回补：
     休息从纯支出变成有回执的正反馈。每日封顶，堵住"狂歇"刷分。 */
  function onRestDone(minutes){
    var R = CFG.REST_GAIN || {};
    var need = R.MIN_MINUTES || 3;
    var gain = R.GAIN || 0;
    var cap = R.DAILY_CAP || 0;
    if(!(minutes >= need) || !gain || !cap) return { ok:false, reason:'不足一次有效休息' };
    var key = 'dynasty_gain_rest';
    if(!QZD.state[key] || QZD.state[key].date !== today()) QZD.state[key] = { date:today(), used:0 };
    var left = Math.max(0, cap - (QZD.state[key].used || 0));
    if(left <= 0) return { ok:false, reason:'今日回神已满', capped:true };
    var applied = Math.min(left, gain);
    QZD.state[key].used = (QZD.state[key].used || 0) + applied;
    var r = applyDelta(applied);
    QZD.stateIO.save();
    log('歇息回神 · 安神 +' + applied + '。');
    return { ok:true, gain:applied, level:S().level, delta:r.delta };
  }

  /* 只读视图：给顶栏 / 总览横幅用 */
  function view(){
    var d = S();
    return {
      stability: d.stability, level: d.level, name: levelName(d.level),
      isCrisis: isCrisis(d.level), wasCrisis: d.wasCrisis,
      deepestLevel: d.deepestLevel, rewardWorthy: rewardWorthy(d.deepestLevel),
      crisisDays: d.crisisDays, fired: d.fired.slice()
    };
  }

  /* 开机：先日结算（缺席缓降），不弹模态窗，只用 toast */
  function onLaunch(){ return settle(); }

  QZD.dynasty = {
    onLaunch: onLaunch, settle: settle,
    setToastCollector: setToastCollector,
    onFocusEnd: onFocusEnd, onCheckinDone: onCheckinDone, onMemorialDone: onMemorialDone,
    onRestDone: onRestDone,
    /* 11-26：定档层对外暴露（进度条/提示要用「今天落在哪档」） */
    tierFor: tierFor, todayTier: todayTier,
    focusMinutesOf: focusMinutesOf, nightMinutesOf: nightMinutesOf,
    tierNameOf: tierNameOf, targetFor: targetFor,
    /* 11-29：档位阶梯（进度条只读） */
    tierLadder: tierLadder,
    /* 12-02：安定度因果账本（只读，最近 n 日） */
    history: function(n){ return S().ledger.slice(-Math.max(1, Math.min(60, n || 7))); },
    view: view, levelOf: levelOf, levelName: levelName,
    state: S, applyDelta: applyDelta   /* applyDelta 暴露给测试确定性覆盖 */
  };
})();
