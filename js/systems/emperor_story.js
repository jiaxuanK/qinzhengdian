/* ============================================================
   systems/emperor_story.js · 御极纪（帝王自己的事件剧情）
   - 与妃子线分开：登录 / 专注收工 / 奏折办结 / 帝阶晋升 /
     安定起落 / 拨乱反正 / 7 天传代时强推
   - 每条线「每一代只演一次」，传代后 seen 的代号自然过期
   - 条件直接读帝王四维、本代专注、周专注、连登、本代奏折数、安定度
   - 奖励走每代一次的小额正反馈，不碰 66h 周目标主经济
   ============================================================ */
(function(){
  var CFG = QZD.config.EMPEROR_STORY || {};
  var LINES = CFG.LINES || [];
  var GROWTH = QZD.config.GROWTH_STORY || {};
  var GOAL = QZD.config.GOAL_STORY || {};
  var EDICT = QZD.config.EDICT_STORY || {};

  function S(){
    var st = QZD.state;
    if(!st.emperorStory || typeof st.emperorStory !== 'object') st.emperorStory = {};
    var e = st.emperorStory;
    if(typeof e.version !== 'number') e.version = 1;
    if(!e.seen || typeof e.seen !== 'object') e.seen = {};
    if(!Array.isArray(e.history)) e.history = [];
    /* 治国格四章：每代一份行为账，传代时归档而不是抹掉 */
    if(!e.growth || typeof e.growth !== 'object' || Array.isArray(e.growth)) e.growth = {};
    if(typeof e.growth.version !== 'number') e.growth.version = 1;
    if(typeof e.growth.chapter !== 'number') e.growth.chapter = 0;
    if(typeof e.growth.style !== 'string') e.growth.style = '';
    if(!e.growth.byGeneration || typeof e.growth.byGeneration !== 'object' ||
       Array.isArray(e.growth.byGeneration)) e.growth.byGeneration = {};
    if(!Array.isArray(e.growth.history)) e.growth.history = [];
    /* 本周三事弧：按周记章节，换周不清历史 */
    if(!e.goalStory || typeof e.goalStory !== 'object' || Array.isArray(e.goalStory)){
      e.goalStory = { version:1, byWeek:{}, history:[] };
    }
    if(!e.goalStory.byWeek || typeof e.goalStory.byWeek !== 'object' ||
       Array.isArray(e.goalStory.byWeek)) e.goalStory.byWeek = {};
    if(!Array.isArray(e.goalStory.history)) e.goalStory.history = [];
    return e;
  }
  function today(){ return QZD.stateIO.todayStr(); }
  function dayGap(a, b){
    if(!a || !b) return 0;
    var x = Date.parse(a + 'T00:00:00'), y = Date.parse(b + 'T00:00:00');
    if(!isFinite(x) || !isFinite(y)) return 0;
    return Math.max(0, Math.round((y - x) / 86400000));
  }
  function regime(){ return QZD.state.regime || {}; }
  function generation(){ return regime().generation || 1; }

  /* ---------- 治国格：本代行为账 ----------
     只记真实发生过的事：专注分钟 / 办结奏折 / 同休 / 收工三问 / 回澜。
     四章正文与最终「格」都从这份账取数，所以每个人的四章不一样。 */
  function freshGrowth(){
    return { focusSessions:0, focusMin:0, jointSessions:0, jointMin:0,
             memorials:0, rests:0, restMin:0, wrapups:0,
             crises:0, restores:0, rankUps:0, stuck:0, abandoned:0,
             firstAction:'', style:'', startedAt:Date.now() };
  }
  function generationRecord(){
    var e = S(), gen = generation(), r = e.growth.byGeneration[gen];
    if(!r || typeof r !== 'object' || Array.isArray(r)){
      r = freshGrowth(); e.growth.byGeneration[gen] = r;
    }
    var keys = Object.keys(e.growth.byGeneration);
    while(keys.length > 12){
      delete e.growth.byGeneration[keys.shift()];
    }
    return r;
  }
  function bumpGrowth(type, extra){
    var r = generationRecord();
    extra = extra || {};
    if(!r.firstAction) r.firstAction = type;
    var min = Math.max(0, Number(extra.minutes) || 0);
    if(type === 'focus'){ r.focusSessions++; r.focusMin += min; }
    else if(type === 'joint'){ r.jointSessions++; r.jointMin += min; }
    else if(type === 'memorial'){ r.memorials++; }
    else if(type === 'rest'){ r.rests++; r.restMin += min; }
    else if(type === 'wrapup'){ r.wrapups++; }
    else if(type === 'stability'){ r.crises++; }
    else if(type === 'restore'){ r.restores++; }
    else if(type === 'rank'){ r.rankUps++; }
    else if(type === 'stuck'){ r.stuck++; }
    else if(type === 'abandoned'){ r.abandoned++; }
    return r;
  }
  /* 12-06 阶段剧情分支：按本代至此的真实专注分量定档。
     日均 = focusMin / 已过天数；stall 几乎没坐 / short 不够 / met 到位 / over 超额。 */
  function stateKeyOf(r){
    var days = Math.max(1, dayIndex());
    var avg = Math.max(0, Number(r && r.focusMin) || 0) / days;
    if(avg < 60) return 'stall';
    if(avg < 480) return 'short';
    if(avg < 600) return 'met';
    return 'over';
  }
  function fmt(tpl, vars){
    return String(tpl || '').replace(/\{([^}]+)\}/g, function(m, k){
      return vars[k] == null ? '' : String(vars[k]);
    });
  }
  var FIRST_ACTION_LINE = {
    login:'你先坐到案前，把上一代的旧印收进匣里',
    focus:'你先点起一炷香，坐住了一段无声的工夫',
    joint:'你先让她坐在案侧，同练了一回',
    memorial:'你先翻开最压手的那本折子',
    rest:'你先按着呼吸把心收回胸腔',
    wrapup:'你先写下三问，给这一天留了收尾',
    stability:'你先摊开舆图，把坏消息摆到明处',
    restore:'你先把旧诏重写一遍，给回来的人留了退路',
    rank:'你先把帝阶册翻回旧页，看了看来路'
  };
  function firstLine(r){
    return FIRST_ACTION_LINE[r.firstAction] || '你先从最眼前的一件小事动手';
  }
  function focusLine(r){
    if(!r.focusSessions){
      return '案头还没攒够整段静坐，你便先把纸角一张张理齐';
    }
    return '你已坐过 ' + r.focusSessions + ' 回，共 ' + Math.round(r.focusMin) +
      ' 分钟' + (r.jointSessions ? '，其中 ' + r.jointSessions + ' 回是同练' : '');
  }
  function memorialLine(r){
    var bits = ['你办结 ' + r.memorials + ' 折'];
    if(r.wrapups) bits.push('写下 ' + r.wrapups + ' 次收工三问');
    if(r.rests) bits.push('歇过 ' + r.rests + ' 回');
    return bits.join('，') + '。';
  }
  function growthStyle(r){
    var arr = GROWTH.STYLES || [], best = arr.length ? arr[0] : null;
    var scores = {
      focus: r.focusMin / 60 + r.focusSessions * 0.5,
      memorial: r.memorials * 2 + r.wrapups * 0.5,
      rest: r.rests * 2 + r.restMin / 10,
      restore: r.restores * 4 + (r.crises ? 1 : 0)
    };
    var top = -Infinity;
    arr.forEach(function(s){
      var v = scores[s.id] || 0;
      if(v > top){ top = v; best = s; }
    });
    return top > 0 ? best : (arr[0] || null);
  }
  function styleLine(r, style){
    if(!style) return '你把账本合上，仍说不清该叫什么。';
    return '你坐过 ' + r.focusSessions + ' 回、办结 ' + r.memorials +
      ' 折、歇过 ' + r.rests + ' 回、把 ' + r.restores +
      ' 次风波压回去，于是治国格落在「' + style.name + '」：' + style.line;
  }
  function growthEvidence(r){
    return '本代实证 · 专注 ' + Math.round(r.focusMin) + ' 分 / ' + r.focusSessions +
      ' 回 · 奏折 ' + r.memorials + ' · 同练 ' + r.jointSessions +
      ' · 休息 ' + r.rests + ' · 三问 ' + r.wrapups + ' · 回澜 ' + r.restores;
  }
  function resetGrowth(){
    var e = S(), r = generationRecord();
    e.growth.history.push({ at:Date.now(), generation:generation(),
      chapter:e.growth.chapter, style:e.growth.style,
      focusMin:r.focusMin, memorials:r.memorials, rests:r.rests,
      wrapups:r.wrapups, restores:r.restores });
    while(e.growth.history.length > 20) e.growth.history.shift();
    e.growth.chapter = 0;
    e.growth.style = '';
    e.growth.byGeneration[generation()] = freshGrowth();
  }
  /* 一章一次调用，最多推一章；第 7 日传代前也会先补最后一章再归档 */
  function maybeGrowth(force){
    if(GROWTH.ENABLED === false) return { ok:false, reason:'治国格已关闭' };
    var e = S(), r = generationRecord();
    var chapters = GROWTH.CHAPTERS || [], idx = e.growth.chapter || 0;
    var ch = chapters[idx];
    if(!ch) return { ok:false, reason:'本代治国格已四章俱全' };
    if(!force && dayIndex() < (ch.day || 1)) return { ok:false, reason:'未到章节之日' };
    /* 按本代真实专注状态选分支文案（无 BY_STATE 的章节走原 text） */
    var skey = stateKeyOf(r);
    var chapterText = (ch.BY_STATE && ch.BY_STATE[skey]) ? ch.BY_STATE[skey] : ch.text;
    var style = growthStyle(r);
    var vars = {
      day: dayIndex(), firstLine:firstLine(r), focusLine:focusLine(r),
      memorialLine:memorialLine(r), styleLine:styleLine(r, style),
      focusMin:Math.round(r.focusMin), memorials:r.memorials,
      rests:r.rests, wrapups:r.wrapups, restores:r.restores,
      styleName:style ? style.name : ''
    };
    var final = idx === chapters.length - 1;
    var rewardSrc = final ? (style && style.reward) : ch.reward;
    var reward = applyReward(rewardSrc);
    var res = {
      ok:true, kind:'emperor', event:'growth',
      lineId:ch.id, lineName:'治国格 · ' + ch.name,
      title:'治国格 · 第 ' + (idx + 1) + ' 章 · ' + ch.name,
      text:fmt(chapterText, vars), reason:fmt(ch.reason, vars),
      attrNote:growthEvidence(r), reward:reward,
      generation:generation(), dayIndex:dayIndex(),
      rank:regime().rank || 1,
      stability:(QZD.state.dynasty && typeof QZD.state.dynasty.stability === 'number')
        ? QZD.state.dynasty.stability : 80,
      stage:idx + 1, total:chapters.length, at:Date.now(), queued:false
    };
    if(final && style) res.styleName = style.name;
    e.growth.chapter = idx + 1;
    if(final && style) e.growth.style = style.name;
    e.growth.history.push({ at:res.at, generation:res.generation,
      dayIndex:res.dayIndex, chapter:res.stage, lineId:ch.id,
      style:style ? style.name : '', text:res.text });
    while(e.growth.history.length > 20) e.growth.history.shift();
    QZD.stateIO.pushLog('story', '治国格 · 第 ' + res.stage + ' 章 · ' + ch.name +
      ' —— ' + res.text + '　【' + res.attrNote + '】' +
      (reward.log ? '　' + reward.log : ''));
    QZD.stateIO.save();
    if(QZD.story && QZD.story.queuePresent){
      QZD.story.queuePresent(res);
      res.queued = true;
    }else if(QZD.ui && QZD.ui.toast){
      QZD.ui.toast(res.title + ' · ' + res.text.slice(0, 20) + '…');
    }
    return res;
  }
  /* 本代第几天：按 generationStart 算，封顶 7 天；跨周传代后重新从 1 起 */
  function dayIndex(){
    var start = regime().generationStart || today();
    return Math.max(1, Math.min(7, dayGap(start, today()) + 1));
  }
  function memCountThisGen(){
    var start = regime().generationStart || '';
    var from = start ? Date.parse(start + 'T00:00:00') : -Infinity;
    var n = 0;
    (QZD.state.memorials || []).forEach(function(m){
      if(!m || m.status !== 'banjie' || !m.finishedAt) return;
      var t = Date.parse(m.finishedAt);
      if(isFinite(t) && t >= from) n++;
    });
    return n;
  }
  function quiet(){
    return !!(QZD.state.settings && QZD.state.settings.focusQuiet &&
              QZD.pomodoro && QZD.pomodoro.isActive && QZD.pomodoro.isActive());
  }
  function inList(v, x){
    if(v == null) return true;
    return (Array.isArray(v) ? v : [v]).indexOf(x) >= 0;
  }
  function extend(base, extra){
    var out = {}, k;
    for(k in base) if(Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    if(extra) for(k in extra) if(Object.prototype.hasOwnProperty.call(extra, k)) out[k] = extra[k];
    return out;
  }
  function buildCtx(type, extra){
    extra = extra || {};
    var st = QZD.state, dyn = st.dynasty || {};
    return extend({
      event: type, at: Date.now(), date: today(),
      generation: generation(), dayIndex: dayIndex(),
      streak: (st.login && st.login.streak) || 0,
      rank: regime().rank || 1,
      focusMin: regime().focusMin || 0,
      focusWeekMin: (QZD.study && QZD.study.weekMinutes) ? QZD.study.weekMinutes() : 0,
      memorials: memCountThisGen(),
      stability: (typeof dyn.stability === 'number' ? dyn.stability : 80),
      dynastyLevel: dyn.level || 'calm',
      edictId: extra.edictId || (regime().lastEdict || ''),
      emperor: st.emperor || {}
    }, extra);
  }
  function match(when, c){
    if(!when) return true;
    if(when.event && when.event !== c.event) return false;
    if(when.dayIndexMin != null && c.dayIndex < when.dayIndexMin) return false;
    if(when.dayIndexMax != null && c.dayIndex > when.dayIndexMax) return false;
    if(when.generationMin != null && c.generation < when.generationMin) return false;
    if(when.streakMin != null && c.streak < when.streakMin) return false;
    if(when.rankMin != null && c.rank < when.rankMin) return false;
    if(when.focusMinMin != null && c.focusMin < when.focusMinMin) return false;
    if(when.focusWeekMinMin != null && c.focusWeekMin < when.focusWeekMinMin) return false;
    if(when.memorialsMin != null && c.memorials < when.memorialsMin) return false;
    if(when.stabilityMin != null && c.stability < when.stabilityMin) return false;
    if(when.stabilityMax != null && c.stability > when.stabilityMax) return false;
    if(when.dynastyLevel && !inList(when.dynastyLevel, c.dynastyLevel)) return false;
    if(when.edictId && when.edictId !== c.edictId) return false;
    if(when.attrMin){
      var k;
      for(k in when.attrMin){
        if(!Object.prototype.hasOwnProperty.call(when.attrMin, k)) continue;
        if((c.emperor[k] || 0) < when.attrMin[k]) return false;
      }
    }
    return true;
  }
  var ATTR_NAME = { ningShen:'凝神', yuLue:'御略', mingDe:'明德', renXin:'仁心' };
  function attrNote(line){
    var w = line.when && line.when.attrMin, bits = [], k;
    if(!w) return '';
    for(k in w){
      if(!Object.prototype.hasOwnProperty.call(w, k)) continue;
      bits.push((ATTR_NAME[k] || k) + ' ' + w[k] + ' 境');
    }
    return bits.length ? ('此章由 ' + bits.join(' · ') + ' 引出') : '';
  }
  function applyReward(reward){
    var out = { resources:null, log:'' };
    if(!reward) return out;
    out.log = reward.log || '';
    if(reward.resources && QZD.resources && QZD.resources.add){
      var has = false, k;
      for(k in reward.resources){
        if(Object.prototype.hasOwnProperty.call(reward.resources, k) && reward.resources[k]){
          has = true; break;
        }
      }
      if(has){ QZD.resources.add(reward.resources); out.resources = reward.resources; }
    }
    return out;
  }
  function resText(resources){
    if(!resources) return '';
    var map = { qinZheng:'勤政', jinQian:'金钱', guoJin:'国力', shengWang:'声望' };
    var bits = [], k;
    for(k in resources){
      if(Object.prototype.hasOwnProperty.call(resources, k) && resources[k])
        bits.push((map[k] || k) + ' +' + resources[k]);
    }
    return bits.join(' · ');
  }

  /* ---------- 本周三事弧：第一愿 / 三事成 / 未竟之事 ----------
     只用 plan 已有的周目标状态，按周记账；换周时未竟章写的是旧周，不是新周。 */
  function goalWeek(extra){
    if(extra && extra.week) return extra.week;
    if(QZD.plan && QZD.plan.weekKey) return QZD.plan.weekKey();
    return today();
  }
  function goalRecord(wk){
    var e = S(), rec = e.goalStory.byWeek[wk];
    if(!rec || typeof rec !== 'object' || Array.isArray(rec)){
      rec = { version:1, chapters:{}, at:Date.now() };
      e.goalStory.byWeek[wk] = rec;
    }
    if(!rec.chapters || typeof rec.chapters !== 'object' || Array.isArray(rec.chapters)){
      rec.chapters = {};
    }
    var keys = Object.keys(e.goalStory.byWeek);
    while(keys.length > 16) delete e.goalStory.byWeek[keys.shift()];
    return rec;
  }
  function noteGoal(type, extra){
    if(GOAL.ENABLED === false) return { ok:false, reason:'三事弧已关闭' };
    extra = extra || {};
    var wk = goalWeek(extra), e = S(), rec = goalRecord(wk);
    var chapters = GOAL.CHAPTERS || [], ch = null, idx = -1, vars = {};
    if(type === 'done'){
      if(!rec.chapters.first && (Number(extra.doneCount) || 0) >= 1){
        ch = chapters[0]; idx = 0; rec.chapters.first = true;
        vars.goal = String(extra.goal || '第一件事').slice(0, 60);
      }else if(!rec.chapters.all && (Number(extra.total) || 0) >= 3 &&
               (Number(extra.doneCount) || 0) >= (Number(extra.total) || 0)){
        ch = chapters[1]; idx = 1; rec.chapters.all = true;
      }
    }else if(type === 'rollover'){
      var undone = Array.isArray(extra.undone) ? extra.undone : [];
      if(!rec.chapters.undone && undone.length){
        ch = chapters[2]; idx = 2; rec.chapters.undone = true;
        vars.undone = undone.map(function(x){ return String(x).slice(0, 40); }).join('、');
      }
    }
    if(!ch) return { ok:false, reason:'本周三事暂无新章', event:type, week:wk };
    var reward = applyReward(ch.reward), at = Date.now();
    var res = {
      ok:true, kind:'emperor', event:'goal', lineId:ch.id, lineName:ch.name,
      title:'御极纪 · 三事 · ' + ch.name,
      text:fmt(ch.text, vars), reason:fmt(ch.reason, vars),
      reward:reward, generation:generation(), dayIndex:dayIndex(),
      rank:regime().rank || 1, stability:(QZD.state.dynasty &&
        typeof QZD.state.dynasty.stability === 'number') ? QZD.state.dynasty.stability : 80,
      stage:idx + 1, total:chapters.length, at:at, queued:false, week:wk
    };
    e.goalStory.history.push({ at:at, week:wk, lineId:ch.id, name:ch.name, reason:res.reason });
    while(e.goalStory.history.length > 40) e.goalStory.history.shift();
    QZD.stateIO.pushLog('story', '三事 · ' + ch.name + ' —— ' + res.text +
      (reward.log ? '　' + reward.log : ''));
    QZD.stateIO.save();
    if(QZD.story && QZD.story.queuePresent){
      QZD.story.queuePresent(res);
      res.queued = true;
    }else if(QZD.ui && QZD.ui.toast){
      QZD.ui.toast(res.title + ' · ' + res.text.slice(0, 20) + '…');
    }
    return res;
  }

  /* 事件强推：只取第一条本代未演、且条件齐全的线；不进妃子随机池 */
  function onEvent(type, extra){
    extra = extra || {};
    /* 哪怕事件线已演完、或正在专注不弹窗，行为也要进账；
       治国格写的是这七天真实做过的事，不是弹窗次数。 */
    bumpGrowth(type, extra);
    if(!CFG.ENABLED) return { ok:false, reason:'御极纪已关闭' };
    if(quiet()) return { ok:false, reason:'专注中，御极纪暂且不扰', quiet:true };
    /* 传代在前七章补完后才归档，否则第 7 日最后一章永远赶不上 */
    if(type === 'generation') maybeGrowth(true);
    var st = S(), c = buildCtx(type, extra), line = null, i;
    for(i = 0; i < LINES.length; i++){
      var L = LINES[i];
      if(L.event !== type && !(Array.isArray(L.events) && L.events.indexOf(type) >= 0)) continue;
      if(st.seen[L.id] === c.generation) continue;
      if(!match(L.when, c)) continue;
      line = L; break;                 /* 配置顺序 = 优先级，特殊在前、通用在后 */
    }
    if(!line){
      /* 事件线走完也不空过：治国格按第 1/3/5/7 日继续写 */
      var grown = maybeGrowth(false);
      return { ok:false, reason:'本代暂无新的御极纪', event:type,
               growth: grown && grown.ok ? grown.lineId : null };
    }
    st.seen[line.id] = c.generation;
    var reward = applyReward(line.reward);
    /* 卡点章的正文要回指真实「卡点 / 下一步」，不能只写一句套话 */
    var vars = {
      '卡点': String(extra.block || '卡住').slice(0, 60),
      '下一步': String(extra.next || '明日再落第一笔').slice(0, 60),
      '标题': String(extra.title || ''),
      '分钟': Math.round(extra.minutes || 0),
      '完成度': String(extra.degree || '')
    };
    var bodyText = fmt(line.text, vars);
    var bodyReason = fmt(line.reason || '', vars);
    var res = {
      ok: true, kind: 'emperor', event: type,
      lineId: line.id, lineName: line.name,
      title: '御极纪 · ' + line.name,
      text: bodyText, reason: bodyReason,
      attrNote: attrNote(line), reward: reward,
      generation: c.generation, dayIndex: c.dayIndex,
      rank: c.rank, focusMin: c.focusMin, focusWeekMin: c.focusWeekMin,
      stability: c.stability, dynastyLevel: c.dynastyLevel,
      stage: 1, total: 1, at: c.at, queued: false
    };
    st.history.push({ at: c.at, generation: c.generation, dayIndex: c.dayIndex,
      event: type, lineId: line.id, lineName: line.name, reason: res.reason });
    while(st.history.length > 60) st.history.shift();
    QZD.stateIO.pushLog('story', '御极纪 · ' + line.name +
      '（第 ' + c.generation + ' 代 · 第 ' + c.dayIndex + ' 日） —— ' + line.text +
      (res.attrNote ? '　【' + res.attrNote + '】' : '') +
      (reward.log ? '　' + reward.log : ''));
    QZD.stateIO.save();
    /* 12-07 启动弹窗合并：extra.silent 时只写起居注、不弹窗（开机剧情已占一个弹窗位）。
       行为（bumpGrowth/奖赏/起居注）全部照常，只是不重复弹模态窗。 */
    if(extra.silent){
      res.queued = false;
      res.silent = true;
    }else if(QZD.story && QZD.story.queuePresent){
      QZD.story.queuePresent(res);
      res.queued = true;
    }else if(QZD.ui && QZD.ui.toast){
      QZD.ui.toast(res.title + ' · ' + res.text.slice(0, 24) + '…');
    }
    if(type === 'generation') resetGrowth();
    return res;
  }

  /* 呈现层：走剧情队列，不与妃子剧情窗叠加；不用立绘，写帝王自己的案头 */
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g, function(ch){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[ch];
    });
  }
  function para(text){
    return '<p style="line-height:1.85;margin:0 0 10px">' + esc(text) + '</p>';
  }
  function present(res){
    if(!res || !QZD.ui || !QZD.ui.modal) return;
    var meta = '第 ' + res.generation + ' 代 · 第 ' + res.dayIndex + ' 日';
    if(res.rank) meta += ' · 帝阶 ' + res.rank;
    if(res.stability != null) meta += ' · 安定 ' + Math.round(res.stability);
    var body = '<p style="opacity:.68;font-size:12px;margin:0 0 10px">' + esc(meta) + '</p>' +
      (res.reason ? '<p style="opacity:.75;font-size:12px;margin:0 0 8px">因由：' +
        esc(res.reason) + '</p>' : '') +
      para(res.text) +
      (res.attrNote ? '<div style="margin-top:10px;padding:8px 10px;border-radius:6px;' +
        'background:rgba(168,132,44,.10);font-size:12px">' + esc(res.attrNote) + '</div>' : '') +
      (res.reward && (res.reward.resources || res.reward.log)
        ? '<div style="margin-top:8px;font-size:12px;opacity:.8">' +
          esc(resText(res.reward.resources) + (res.reward.log ? '　' + res.reward.log : '')) +
          '</div>' : '');
    QZD.ui.modal({ title: res.title || '御极纪', body: body,
                   ok: false, cancelText: '记下' });
  }

  function status(){
    var st = S(), gen = generation(), seen = [], k;
    for(k in st.seen){
      if(Object.prototype.hasOwnProperty.call(st.seen, k) && st.seen[k] === gen) seen.push(k);
    }
    return { generation: gen, dayIndex: dayIndex(), seen: seen,
             history: st.history.slice(-20),
             growth: { chapter: st.growth.chapter || 0, style: st.growth.style || '',
                       record: generationRecord(),
                       history: st.growth.history.slice(-20) },
             goalStory: { byWeek: st.goalStory.byWeek,
                          history: st.goalStory.history.slice(-20) } };
  }

  QZD.emperorStory = {
    state: S, lines: LINES, onEvent: onEvent,
    present: present, status: status, dayIndex: dayIndex,
    buildCtx: buildCtx, match: match,
    /* 治国格：行为入账 / 章节推演 / 只读账本，给新机制与测试用 */
    noteGrowth: bumpGrowth, onGrowth: maybeGrowth,
    growthState: generationRecord, growthStyles: function(){ return GROWTH.STYLES || []; },
    noteGoal: noteGoal, goalStory: function(){ return S().goalStory; }
  };
})();
