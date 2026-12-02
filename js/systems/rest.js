/* ============================================================
   systems/rest.js · 休息嵌入奏折（微休息 + 回场落点）
   ------------------------------------------------------------
   设计：休息不是独立玩法，而是「同一折专注会话」的一个节奏节点。
   - 从专注中 / 收工时进入，携带 { 奏折, 小目标, 陪伴 } 落点
   - 到点「续上这一折」= 用同一落点重开专注，上下文不断
   - 休息本身不产出资源
   状态：休息的"过程状态"只在内存（刷新丢失可接受）；
   11-26 起补一条「休息回执」落盘（次数/时长/各方法次数），
   歇满一次给安定度 +1（每日封顶）—— 让真休息有回报，
   而"随手写"写入灵感罐也算休息有产出。
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = Q.config.REST || {};
  var ctx = null;

  function methods(){
    return (CFG.METHODS || []).slice();
  }
  function methodById(id){
    var list = methods();
    for(var i=0; i<list.length; i++) if(list[i].id === id) return list[i];
    return list[0] || null;
  }

  /* 四象限优先级：q1 重要紧急 → q2 重要 → q3 紧急 → q4 有空办 */
  var QUAD_ORDER = ['q1','q2','q3','q4'];

  /* 12-01 犯困建议：长场后半段 / 午后困倦窗 / 深夜 → 建议「醒神」。
     只是建议（默认方法），用户进休息层后仍可自由切换；信号：
     - 当前专注场已 ≥50 分钟（长场后半段最易犯困）
     - 13:00–15:00 午后困倦窗
     - 22:00 后 / 5:00 前（夜勤与熬夜） */
  function suggestMethod(hour){
    /* hour 可注入（测试确定性）；缺省取真实当前小时 */
    var h = (typeof hour === 'number') ? hour : new Date().getHours();
    var p = (Q.state && Q.state.pomodoro) || {};
    var activeMin = 0;
    if(Q.pomodoro && Q.pomodoro.activeSeconds) activeMin = Q.pomodoro.activeSeconds() / 60;
    var longSession = p.status === 'running' && activeMin >= 50;
    var dip = (h >= 13 && h < 15);
    var night = (h >= 22 || h < 5);
    return (longSession || dip || night) ? 'wake' : null;
  }

  /* 收工后的分层回场：
     ① 原折还有未完成小目标 → 续该折的下一个小目标（上下文最热）
     ② 原折全完成 → 按四象限取下一封待批折（保持节奏，不留空档）
     ③ 全部办结 → 无落点（此时才该长休息 / 新建奏折）
     注意：settleFinish 在返回结果前已把刚完成的小目标标记 done，这里读到的是更新后的状态。 */
  function resolveAfterFinish(event){
    var M = Q.memorials;
    var origId = event.memorialId;
    var orig = M && M.find ? M.find(origId) : null;
    /* ① 同折未完成小目标 */
    if(orig && orig.status !== 'banjie' && M.subsOf){
      var subs = M.subsOf(orig) || [];
      for(var i=0; i<subs.length; i++){
        if(!subs[i].done){
          return { memorialId:orig.id, subId:subs[i].id,
                   companionId:event.companionId || null, title:orig.title || event.title || '' };
        }
      }
    }
    /* ② 下一折：按四象限排序取首个未办结 */
    var pool = M && M.active ? (M.active() || []) : [];
    var next = null;
    for(var q=0; q<QUAD_ORDER.length && !next; q++){
      for(var j=0; j<pool.length; j++){
        var m = pool[j];
        if(!m || m.id === origId) continue;          /* 刚收工的折若还在池里，跳过 */
        var quad = M.quadrantOf ? M.quadrantOf(m) : 'q4';
        if(quad === QUAD_ORDER[q]){ next = m; break; }
      }
    }
    if(next){
      return { memorialId:next.id, subId:null, companionId:event.companionId || null,
               title:next.title || '' };
    }
    return null;                                     /* ③ 无事可做 */
  }

  /* 从当前状态提取落点。event（收工结算结果）优先，其次读活跃专注。 */
  function pickResume(event){
    if(event && event.type === 'finished'){
      return resolveAfterFinish(event);
    }
    var p = (Q.state && Q.state.pomodoro) || {};
    if(!(p.status === 'running' || p.status === 'paused')) return null;
    if(!p.boundMemorialId) return null;
    return {
      memorialId: p.boundMemorialId,
      subId: p.boundSubtaskId || null,
      companionId: p.companionId || null,
      title: p.title || ''
    };
  }

  /* 开始休息。返回给 UI 的展示上下文，不写盘。 */
  function begin(opts){
    opts = opts || {};
    var resume = pickResume(opts.event);
    var m = methodById(opts.method);
    ctx = {
      method: (m && m.id) || 'breath',
      minutes: opts.minutes > 0 ? opts.minutes : (CFG.SHORT_MIN || 3),
      trigger: opts.trigger || 'manual',
      startedAt: Date.now(),
      resume: !!resume,
      memorialId: resume ? resume.memorialId : null,
      subId: resume ? resume.subId : null,
      companionId: resume ? resume.companionId : null,
      title: resume ? resume.title : ''
    };
    return snapshot();
  }

  function snapshot(){
    return ctx ? {
      method: ctx.method, minutes: ctx.minutes, trigger: ctx.trigger,
      resume: ctx.resume, memorialId: ctx.memorialId, subId: ctx.subId,
      companionId: ctx.companionId, title: ctx.title,
      methodInfo: methodById(ctx.method)
    } : null;
  }
  function context(){ return snapshot(); }

  /* 到点续上：用落点重开同一折。成功后清上下文。 */
  function resume(){
    if(!ctx || !ctx.resume || !ctx.memorialId){
      return { ok:false, error:'没有可续上的奏折' };
    }
    var r = Q.pomodoro.startOpen(ctx.memorialId, ctx.subId, ctx.companionId);
    if(r && r.ok === false){
      return { ok:false, error:r.error || '续上失败' };
    }
    var snap = snapshot();
    ctx = null;
    return { ok:true, memorialId:snap.memorialId, title:snap.title };
  }

  /* 放弃休息：清上下文，不重开 */
  function cancel(){ ctx = null; return { ok:true }; }

  /* ---------- 11-29 爱好谱 + 闲情值 ----------
     爱好是用户自己选的 2-3 个"真爱好"，每个绑定一种休息方法。
     用已选爱好的方法歇满 → 闲情 +1（非消耗品、不换资源、只解锁闲适内容）。
     目的是把"刷手机式假休息"和"真爱好"分开，让休息有积累又不功利化。 */
  function hobbyOptions(){
    var H = (CFG.HOBBIES || {});
    return (H.OPTIONS || []).slice();
  }
  function selectedHobbies(){
    var s = QZD.state.settings || {};
    return Array.isArray(s.hobbies) ? s.hobbies.slice() : [];
  }
  function toggleHobby(id){
    var H = CFG.HOBBIES || {}, opts = H.OPTIONS || [], valid = null;
    for(var i=0;i<opts.length;i++) if(opts[i].id === id) valid = opts[i];
    if(!valid) return { ok:false, error:'没有这个爱好' };
    var s = QZD.state.settings || (QZD.state.settings = {});
    if(!Array.isArray(s.hobbies)) s.hobbies = [];
    var at = s.hobbies.indexOf(id);
    if(at >= 0){
      s.hobbies.splice(at, 1);
      QZD.stateIO.save();
      return { ok:true, added:false, hobbies:s.hobbies.slice() };
    }
    var max = H.MAX || 3;
    if(s.hobbies.length >= max) return { ok:false, error:'最多选 ' + max + ' 个爱好' };
    s.hobbies.push(id);
    QZD.stateIO.save();
    return { ok:true, added:true, hobbies:s.hobbies.slice() };
  }
  /* 某休息方法对应哪个已选爱好 */
  function hobbyOfMethod(method){
    var ids = selectedHobbies(), opts = CFG.HOBBIES && CFG.HOBBIES.OPTIONS || [];
    for(var i=0;i<opts.length;i++){
      if(opts[i].method === method && ids.indexOf(opts[i].id) >= 0) return opts[i];
    }
    return null;
  }
  /* 闲情累积：由 record() 在歇满时调用。按当日封顶，跨日重置 today。 */
  function addLeisure(hobbyId){
    var H = CFG.HOBBIES || {}, st = QZD.state;
    if(!st.leisure || typeof st.leisure !== 'object') st.leisure = { total:0, today:0, date:'', byHobby:{} };
    var L = st.leisure, t = QZD.stateIO.todayStr();
    if(L.date !== t){ L.date = t; L.today = 0; }
    var cap = H.LEISURE_DAILY_CAP || 4;
    if((L.today || 0) >= cap) return { ok:false, reason:'今日闲情已满', capped:true };
    var gain = H.LEISURE_PER_REST || 1;
    L.total = (L.total || 0) + gain;
    L.today = (L.today || 0) + gain;
    if(!L.byHobby || typeof L.byHobby !== 'object') L.byHobby = {};
    if(hobbyId) L.byHobby[hobbyId] = (L.byHobby[hobbyId] || 0) + 1;
    return { ok:true, gain:gain, total:L.total, today:L.today };
  }
  function leisure(){
    var L = (QZD.state && QZD.state.leisure) || {};
    var t = QZD.stateIO.todayStr();
    return { total:L.total || 0, today:(L.date === t) ? (L.today || 0) : 0,
             byHobby:L.byHobby || {} };
  }
  /* 妃子同休台词：休息层带陪伴妃子时的一句，不给好感/宠爱/资源 */
  function companionRestLine(method){
    var map = CFG.COMPANION_REST_LINES || {};
    return map[method] || '';
  }

  /* ---------- 11-26 休息回执 ----------
     休息从"纯支出"变成"有回执的正反馈"：
     记一次休息（方法 / 时长），歇满阈值给安定度 +1（每日封顶，堵狂歇刷分）。
     与"随手写"不同，这条只记休息本身，不产出资源。 */
  function record(opts){
    opts = opts || {};
    var method = String(opts.method || 'breath');
    var minutes = Number(opts.minutes) || 0;
    if(!(minutes > 0.2)) return { ok:false, reason:'太短，不计入' };
    var st = QZD.state;
    if(!st.restStats || typeof st.restStats !== 'object') st.restStats = {};
    var t = QZD.stateIO.todayStr();
    var rs = st.restStats;
    if(rs.date !== t){
      rs.date = t; rs.count = 0; rs.minutes = 0; rs.byMethod = {}; rs.gainToday = 0;
    }
    if(typeof rs.count !== 'number') rs.count = 0;
    if(typeof rs.minutes !== 'number') rs.minutes = 0;
    if(typeof rs.total !== 'number') rs.total = 0;
    if(!rs.byMethod || typeof rs.byMethod !== 'object') rs.byMethod = {};
    rs.count++;
    rs.minutes = Math.round((rs.minutes + minutes) * 10) / 10;
    rs.byMethod[method] = (rs.byMethod[method] || 0) + 1;
    rs.total++;
    var g = null;
    if(QZD.dynasty && QZD.dynasty.onRestDone) g = QZD.dynasty.onRestDone(minutes);
    if(g && g.ok) rs.gainToday = (rs.gainToday || 0) + g.gain;
    /* 11-29 爱好谱：用已选爱好的方法歇满阈值 → 闲情 +1（非消耗品） */
    var leisureGain = null;
    var hb = hobbyOfMethod(method);
    var H = CFG.HOBBIES || {};
    if(hb && minutes >= (H.MIN_MINUTES || 2.5)) leisureGain = addLeisure(hb.id);
    /* 11-29 妃子同休：带陪伴且歇满 → 记一次同休计数（不给好感/资源） */
    var compId = opts.companionId || null;
    if(compId && minutes >= (H.MIN_MINUTES || 2.5)){
      if(!rs.byCompanion || typeof rs.byCompanion !== 'object') rs.byCompanion = {};
      rs.byCompanion[compId] = (rs.byCompanion[compId] || 0) + 1;
      try { QZD.stateIO.pushLog('rest', '同休 · 陪着歇了一回。'); } catch(e){}
      /* 共忆：同休是陪伴，不是奖励；只把她这一回记进共享账本 */
      if(QZD.story && QZD.story.noteShared) QZD.story.noteShared('rest', {
        consortId: compId, minutes: Number(minutes) || 0, method: method
      });
      /* 治国格：懂得歇也属于治国的一格 */
      if(QZD.emperorStory) QZD.emperorStory.onEvent('rest', { minutes: minutes, companionId: compId });
    }
    QZD.stateIO.save();
    return { ok:true, count:rs.count, minutes:rs.minutes,
             gain:(g && g.ok) ? g.gain : 0, capped: !!(g && g.capped),
             leisure:leisureGain, companion:compId ? true : false };
  }

  /* 今日休息回执（UI 显示用） */
  function stats(){
    var st = QZD.state;
    var rs = (st && st.restStats) ? st.restStats : null;
    if(!rs || rs.date !== QZD.stateIO.todayStr()) return { count:0, minutes:0, gainToday:0, byMethod:{} };
    return { count:rs.count || 0, minutes:rs.minutes || 0,
             gainToday:rs.gainToday || 0, byMethod:rs.byMethod || {} };
  }

  /* 收工到休息节点时，是否该提示长休息（而非默认短休） */
  function isLongDue(sessionCount){
    var every = CFG.LONG_EVERY || 6;
    return every > 0 && sessionCount > 0 && sessionCount % every === 0;
  }

  Q.rest = {
    methods: methods, methodById: methodById,
    begin: begin, context: context, resume: resume, cancel: cancel,
    isLongDue: isLongDue, suggestMethod: suggestMethod,
    record: record, stats: stats,
    /* 11-29 爱好谱 + 妃子同休 */
    hobbyOptions: hobbyOptions, selectedHobbies: selectedHobbies, toggleHobby: toggleHobby,
    hobbyOfMethod: hobbyOfMethod, leisure: leisure, addLeisure: addLeisure,
    companionRestLine: companionRestLine,
    shortMin: function(){ return CFG.SHORT_MIN || 3; },
    longMin: function(){ return CFG.LONG_MIN || 15; }
  };
})();
