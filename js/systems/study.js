/* ============================================================
   systems/study.js · 专注时长记录器
   - 只负责记录：每日专注总时长 / 历史（热力图与统计用）
   - 是否达标、是否惩罚，统一由 checkin（每日打卡）判定
   ============================================================ */
(function(){
  var CFG = QZD.config;
  var S = CFG.STUDY || {};

  function today(){ return QZD.stateIO.todayStr(); }
  function dayStr(d){ return QZD.stateIO.todayStr(d); }

  function dayMs(s){
    var p = String(s).split('-');
    return new Date(+p[0], (+p[1]) - 1, +p[2]).getTime();
  }
  function prevDay(s){
    var p = String(s).split('-');
    var d = new Date(+p[0], (+p[1]) - 1, +p[2]);
    d.setDate(d.getDate() - 1);
    return dayStr(d);
  }

  function study(){
    if(!QZD.state.study || typeof QZD.state.study !== 'object') QZD.state.study = {};
    return QZD.state.study;
  }

  /* 跨日：把昨日分钟留在 history，重置今日计数 */
  function ensure(){
    var st = study();
    var t = today();
    if(!st.history || typeof st.history !== 'object') st.history = {};
    if(!st.hourStats || typeof st.hourStats !== 'object') st.hourStats = {};
    /* 11-26 夜勤账：nightMin=今日夜勤分钟，nightHistory=按日归档（供国势判档用） */
    if(!st.nightHistory || typeof st.nightHistory !== 'object') st.nightHistory = {};
    if(!st.lastEnd || typeof st.lastEnd !== 'object') st.lastEnd = {};
    /* 12-01 长专注（老档补默认） */
    if(typeof st.longestToday !== 'number') st.longestToday = 0;
    if(typeof st.retreatAt !== 'string') st.retreatAt = '';
    if(!st.date) st.date = t;

    if(st.date !== t){
      st.history[st.date] = Math.round(st.doneMin || 0);
      st.nightHistory[st.date] = Math.round(st.nightMin || 0);
      st.date = t;
      st.doneMin = 0;
      st.nightMin = 0;
      st.sessionCount = 0;
      st.longestToday = 0;      /* 12-01 最长单场按日清零 */
    }
    return st;
  }

  /* ---------- 12-01 长专注 ----------
     longestToday：今日"完成并退出"的最长单场分钟（放弃场不计）。
     闭关：单场完成 ≥ 门槛 → 每日一次的成就奖励，与 OVERTIME（日总量）互补。 */
  function bumpLongest(min){
    var st = ensure();
    min = Number(min) || 0;
    if(min > (st.longestToday || 0)) st.longestToday = min;
    return st.longestToday;
  }
  function longestSessionToday(){
    var st = ensure();
    return Math.round(st.longestToday || 0);
  }
  function checkRetreat(minutes){
    var P = QZD.config.POMODORO || {}, R = P.RETREAT || {};
    if(!R.ENABLED) return { ok:false };
    var need = R.MIN_MINUTES || 90;
    if(!(minutes >= need)) return { ok:false, reason:'未满 ' + need + ' 分' };
    var st = ensure();
    var t = today();
    if(st.retreatAt === t) return { ok:false, reason:'今日已闭关' };   /* 每日一次 */
    st.retreatAt = t;
    return { ok:true, reward:R.REWARD || {}, stability:R.STABILITY || 0, need:need };
  }

  /* ---------- 11-26 夜勤账 ----------
     夜勤＝22:30 至次日 04:00 之间的专注。记它不是为了罚人，
     是为了让"熬夜事倍功半"这件事在档位里看得见（国势判档时折半计入）。 */
  function addNightSilent(min){
    var st = ensure();
    min = Number(min) || 0;
    if(min <= 0) return st;
    st.nightMin = (st.nightMin || 0) + min;
    st.nightHistory[st.date] = Math.round(st.nightMin);
    return st;
  }
  /* 某天的夜勤分钟 */
  function nightMinutesOf(date){
    var st = ensure();
    if(st.date === date) return Math.round(st.nightMin || 0);
    return Math.round((st.nightHistory && st.nightHistory[date]) || 0);
  }
  /* 记「今天最后一次收工的时刻」——用于早睡奖励（23 时前收工 → 龙体康健） */
  function markEnd(){
    var st = ensure();
    var d = new Date();
    st.lastEnd[st.date] = { ts:d.getTime(), hour:d.getHours() };
    return st.lastEnd[st.date];
  }

  /* 12-07 上线提醒：取最近一次收工时刻，算距今多久（供"上次收工 X点 / 距今 Y小时"）。
     只读 lastEnd，零常驻开销——收工时写一次、上线时读一次。 */
  function lastFocusInfo(){
    var st = study();
    var last = null, lastTs = 0;
    var ends = (st && st.lastEnd) || {};
    for(var d in ends){
      if(!ends.hasOwnProperty(d)) continue;
      var e = ends[d];
      var ts = e && (e.ts || (typeof e === 'number' ? e : 0));
      if(ts > lastTs){ lastTs = ts; last = e; }
    }
    if(!lastTs) return { ok:false, text:'' };
    var now = Date.now();
    var gapMin = Math.max(0, Math.round((now - lastTs) / 60000));
    var dt = new Date(lastTs);
    var hh = ('0' + dt.getHours()).slice(-2), mm = ('0' + dt.getMinutes()).slice(-2);
    var month = dt.getMonth() + 1, day = dt.getDate();
    var gapTxt;
    if(gapMin < 60) gapTxt = gapMin + ' 分钟';
    else if(gapMin < 1440) gapTxt = Math.floor(gapMin / 60) + ' 小时' + (gapMin % 60 ? ' ' + (gapMin % 60) + ' 分' : '');
    else gapTxt = Math.floor(gapMin / 1440) + ' 天' + (Math.floor(gapMin / 60) % 24 ? ' ' + (Math.floor(gapMin / 60) % 24) + ' 小时' : '');
    return {
      ok: true, ts: lastTs, gapMin: gapMin,
      at: month + '/' + day + ' ' + hh + ':' + mm,
      hour: hh, min: mm, gapText: gapTxt,
      text: '上次收工 ' + month + '/' + day + ' ' + hh + ':' + mm + ' · 距今 ' + gapTxt
    };
  }

  /* 记录专注分钟（每秒钟级调用，不写日志、不存档，由调用方统一保存）
     subjectId：本次专注归属的课题，缺省归入「未分类」 */
  function addMinutesSilent(min, subjectId){
    var st = ensure();
    min = Number(min) || 0;
    if(min <= 0) return st;
    st.doneMin = (st.doneMin || 0) + min;
    st.history[st.date] = Math.round(st.doneMin);
    /* 按当前小时分桶，累计专注分钟（供热力图式时段分析） */
    if(!st.hourStats || typeof st.hourStats !== 'object') st.hourStats = {};
    var h = new Date().getHours();
    st.hourStats[h] = (st.hourStats[h] || 0) + min;
    /* 按「日期 × 小时」分桶（供钦天监日程网格 / 今日时间轴） */
    if(!st.dayHour || typeof st.dayHour !== 'object') st.dayHour = {};
    var dh = st.date;
    if(!st.dayHour[dh] || typeof st.dayHour[dh] !== 'object') st.dayHour[dh] = {};
    st.dayHour[dh][h] = (st.dayHour[dh][h] || 0) + min;
    /* 按课题分桶（供钦天监看科研投入结构） */
    if(!st.subjectStats || typeof st.subjectStats !== 'object') st.subjectStats = {};
    var key = subjectId || 'none';
    st.subjectStats[key] = (st.subjectStats[key] || 0) + min;
    /* 按「日期 × 课题」分桶（供周报看本周课题投入） */
    if(!st.subjectDaily || typeof st.subjectDaily !== 'object') st.subjectDaily = {};
    var day = st.date;
    if(!st.subjectDaily[day] || typeof st.subjectDaily[day] !== 'object') st.subjectDaily[day] = {};
    st.subjectDaily[day][key] = (st.subjectDaily[day][key] || 0) + min;
    /* 12-02 原始事件留档：追加式日志，供将来算「一天里几点最专注」等。
       只记轻量事件，上限 400 条（按时间裁剪），不影响聚合值。 */
    if(!st.eventLog || !Array.isArray(st.eventLog)) st.eventLog = [];
    st.eventLog.push({ ts: Date.now(), type:'focus_minutes', min: Math.round(min*10)/10,
                       h: h, subject: key, date: st.date });
    if(st.eventLog.length > 400) st.eventLog = st.eventLog.slice(-400);
    return st;
  }

  /* 12-02 一起练的爱好专注：工作之外的培养，只记原始事件供作图区分，
     绝不进 doneMin/history(10h目标)、hourStats、dayHour、subjectStats、
     subjectDaily、夜勤、eventLog 的 focus_minutes 类型——那些都是工作统计。 */
  function addJointMinutes(min){
    var st = ensure();
    min = Number(min) || 0;
    if(min <= 0) return st;
    if(!st.eventLog || !Array.isArray(st.eventLog)) st.eventLog = [];
    st.eventLog.push({ ts: Date.now(), type:'joint_minutes', min: Math.round(min*10)/10,
                       h: new Date().getHours(), date: st.date,
                       subject:(CFG.SUBJECT_SPECIAL || {}).JOINT_ID || '__joint__' });
    if(st.eventLog.length > 400) st.eventLog = st.eventLog.slice(-400);
    return st;
  }

  /* 11-29 效率赏：达标(当日专注达目标) + 收工钟点 → 差异化奖励。
     claim 返回奖励对象，调用方单独入账（不写 p.gained，保住反推分钟不变量）。
     6h 去重窗口：同一窗口内不重复领。 */
  function claimEfficiency(){
    var C = QZD.config.POMODORO || {};
    var E = C.EFFICIENCY || {};
    if(!E.ENABLED) return null;
    var st = ensure();
    var target = (QZD.dynasty && QZD.dynasty.targetFor) ? QZD.dynasty.targetFor(st.date) : (QZD.config.STUDY || {}).DAILY_TARGET_MIN || 600;
    if((st.doneMin || 0) + 1e-9 < target) return null;   /* 未达标 */
    var now = Date.now(), hour = new Date(now).getHours();
    var win = (C.OVERTIME && C.OVERTIME.DEDUP_WINDOW_HOURS) || 6;
    if(st.efficiencyAt && now - st.efficiencyAt < win * 3600000) return null;  /* 6h 内已领 */
    var tiers = E.TIERS || [];
    var reward = null;
    for(var i = 0; i < tiers.length; i++){
      if(hour < tiers[i].beforeHour){ reward = tiers[i].reward; break; }
    }
    if(!reward) return null;   /* 22 点后无赏 */
    st.efficiencyAt = now;
    return reward;
  }

  /* 11-29 超额判定：当日累计专注≥8h + 所有奏折办结(至少办过1折)。
     两入口合流(收工后 / 办结后)都调它；6h 窗口去重。
     return {ok:true, reward} 或 {ok:false}。 */
  function checkOvertime(){
    var C = QZD.config.POMODORO || {};
    var O = C.OVERTIME || {};
    if(!O.ENABLED) return { ok:false };
    var st = ensure();
    var need = O.MIN_MINUTES || 480;
    if((st.doneMin || 0) + 1e-9 < need) return { ok:false };   /* 未满 8h */
    var ms = QZD.state.memorials || [];
    if(!ms.length) return { ok:false };                          /* 零奏折不算 */
    if(QZD.memorials && QZD.memorials.running && QZD.memorials.running().length > 0){
      return { ok:false };                                       /* 还有未办结 */
    }
    var now = Date.now(), win = O.DEDUP_WINDOW_HOURS || 6;
    if(st.overtimeAt && now - st.overtimeAt < win * 3600000) return { ok:false };  /* 6h 内已判 */
    st.overtimeAt = now;
    QZD.stateIO.pushLog('study', '超额完成 · 今日专注已满 ' + Math.round(need) +
      ' 分且奏折皆结 · 记一笔功劳。');
    return { ok:true, reward:O.REWARD || { jinQian:200, shengWang:5 } };
  }

  /* 兼容旧调用：记录分钟 + 计一次专注场次 */
  function addMinutes(min){
    var st = addMinutesSilent(min);
    if(min > 0) st.sessionCount = (st.sessionCount || 0) + 1;
    QZD.stateIO.save();
    return st;
  }

  /* 每次专注结算（完成或退出）计一场 */
  function bumpSession(){
    var st = ensure();
    st.sessionCount = (st.sessionCount || 0) + 1;
    return st.sessionCount;
  }

  /* 某天专注分钟（热力图 tooltip 用） */
  function dayMinutes(date){
    var st = ensure();
    if(date === st.date) return Math.round(st.doneMin || 0);
    return Math.round(st.history[date] || 0);
  }

  /* 达标判定改由打卡系统负责 */
  function isMet(){
    if(!QZD.checkin) return true;
    var st = QZD.checkin.todayStat();
    return st.total === 0 || st.allDone;   /* 没有目标就没有惩罚 */
  }

  function multiplier(){
    if(QZD.checkin) return QZD.checkin.multiplier();
    return 1;
  }

  /* 12-02 B3 双轨连击：streakActive = 连续「有专注」或「有打卡」的天数（门槛低、不易断）；
     原 streak（满分口径）收进详情页，首屏主显 active。 */
  function streakActive(){
    var st = ensure();
    var hist = st.history || {};
    var ck = (QZD.state && QZD.state.checkin) || {};
    var ckHist = ck.history || {};
    var t = today();
    var cur = t, n = 0;
    /* 今天若有任意活动就从今天数起，否则从昨天（避免早上断签） */
    var activeToday = (st.doneMin || 0) > 0 || (st.sessionCount || 0) > 0 ||
                      !!ckHist[t] || (typeof hist[t] === 'number' ? hist[t] > 0 : !!hist[t]);
    if(!activeToday) cur = prevDay(t);
    for(var guard = 0; guard < 400; guard++){
      /* history[date] 是数字（当日分钟），兼容旧对象形态 */
      var rec = hist[cur];
      var focus = typeof rec === 'number' ? rec > 0
                : !!(rec && ((rec.min || rec.minutes || 0) > 0));
      var check = !!ckHist[cur];
      if(!focus && !check) break;
      n++;
      cur = prevDay(cur);
    }
    return n;
  }

  /* 连续达标天数：以打卡满分为准，从今天（或昨天）往前数 */
  function streak(){
    if(!QZD.checkin) return 0;
    var ck = QZD.state.checkin;
    var hist = (ck && ck.history) || {};
    var t = today();
    var cur = t;
    var n = 0;
    /* 今天还没满分时，从昨天开始数，避免早上断签 */
    var todayScore = (ck && QZD.checkin.scoreOf(ck.goals).score) || 0;
    if(todayScore < 100) cur = prevDay(t);

    for(var guard = 0; guard < 400; guard++){
      var rec = hist[cur];
      if(!rec || rec.score < 100) break;
      n++;
      cur = prevDay(cur);
    }
    return n;
  }

  function weekMinutes(){
    var st = ensure();
    var now = dayMs(today());
    var sum = 0;
    Object.keys(st.history).forEach(function(k){
      var d = dayMs(k);
      if(d <= now && now - d <= 6 * 86400000) sum += (st.history[k] || 0);
    });
    return Math.round(sum);
  }

  function setSubject(text){
    var st = ensure();
    st.subject = String(text || '').trim().slice(0, 24);
    QZD.stateIO.save();
    return st.subject;
  }

  /* ---------- 课题（科研项目）维度 ---------- */
  function subjects(){
    var st = study();
    if(!Array.isArray(st.subjects)) st.subjects = [];
    return st.subjects;
  }

  function subjectUid(){
    return 's' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  }

  function addSubject(name){
    name = String(name || '').trim().slice(0, 20);
    if(!name) return { ok: false, error: '课题名不可为空' };
    var list = subjects();
    for(var i = 0; i < list.length; i++){
      if(list[i].name === name) return { ok: false, error: '该课题已存在' };
    }
    if(list.length >= 12) return { ok: false, error: '课题最多 12 个，先清理不用的' };
    var s = { id: subjectUid(), name: name };
    list.push(s);
    QZD.stateIO.save();
    return { ok: true, subject: s };
  }

  function removeSubject(id){
    var list = subjects();
    for(var i = 0; i < list.length; i++){
      if(list[i].id !== id) continue;
      var name = list[i].name;
      list.splice(i, 1);
      /* 已投入的分钟不删：在分布里显示为「已解散课题」，避免历史总时长凭空消失 */
      /* 挂着该课题的奏折退回未分类，不连带删奏折 */
      (QZD.state.memorials || []).forEach(function(m){
        if(m.subjectId === id) m.subjectId = null;
      });
      if(QZD.stateIO.pushLog) QZD.stateIO.pushLog('study', '解散课题 · ' + name);
      QZD.stateIO.save();
      return { ok: true };
    }
    return { ok: false, error: '课题不存在' };
  }

  /* 各课题累计专注分钟，按多少排序；无记录的课题不出现 */
  function subjectBreakdown(){
    var st = study();
    var ss = st.subjectStats || {};
    var nameOf = {};
    subjects().forEach(function(s){ nameOf[s.id] = s.name; });

    var rows = [], total = 0;
    Object.keys(ss).forEach(function(k){
      var v = ss[k] || 0;
      if(v <= 0) return;
      total += v;
      rows.push({
        id: k,
        name: k === 'none' ? '未分类' : (nameOf[k] || '已解散课题'),
        min: Math.round(v)
      });
    });
    /* 用取整后的显示值算占比，保证「分钟合计」与百分比自洽
       （否则 0.68分→显示1分、total=0.68，会算出 147%） */
    var shownTotal = rows.reduce(function(a, r){ return a + r.min; }, 0);
    rows.forEach(function(r){ r.pct = shownTotal > 0 ? Math.round(r.min / shownTotal * 100) : 0; });
    rows.sort(function(a, b){ return b.min - a.min; });
    /* 把舍入误差归到最小的一项，保证合计正好 100% */
    if(rows.length > 1){
      var sum = rows.reduce(function(a, r){ return a + r.pct; }, 0);
      rows[rows.length - 1].pct = Math.max(0, rows[rows.length - 1].pct + (100 - sum));
    }
    return { total: shownTotal, rows: rows };
  }

  /* 课题稳定配色：按 id 逐字符哈希取色，增删课题不串色。
     未分类(none)、空 id、已解散课题统一用中性灰，避免为「幽灵课题」占用专色。 */
  function subjectColor(id){
    var pal = CFG.SUBJECT_COLORS || [];
    var none = CFG.SUBJECT_COLOR_NONE || '#9a9790';
    /* 12-02 一起练专属色（工作之外的爱好，不是课题，也不落「未分类」灰） */
    var sp = CFG.SUBJECT_SPECIAL || {};
    if(id === sp.JOINT_ID) return sp.JOINT_COLOR || '#00A6A6';
    if(!id || id === 'none' || !pal.length) return none;
    /* 已解散的课题 id 不在现有列表里 → 中性灰 */
    var known = false, list = subjects();
    for(var i = 0; i < list.length; i++) if(list[i].id === id){ known = true; break; }
    if(!known) return none;
    var h = 0;
    for(var j = 0; j < id.length; j++) h = (h * 31 + id.charCodeAt(j)) >>> 0;
    return pal[h % pal.length];
  }
  /* id → 展示名（含 none / 已解散）；图例与进度条共用，避免各视图各写一份 */
  function subjectName(id){
    var sp = CFG.SUBJECT_SPECIAL || {};
    if(id === sp.JOINT_ID) return sp.JOINT_NAME || '一起练';
    if(!id || id === 'none') return '未分类';
    var list = subjects();
    for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i].name;
    return '已解散课题';
  }

  /* 迁移某奏折已记的专注分钟：从旧课题挪到新课题。
     focusLog 每一条带 memorialId + 当时的 subjectId + date + minutes，
     据此把 subjectStats / subjectDaily 里属于该奏折的分钟精确搬移。
     聚合表本身没有 memorialId 维度，只能靠流水定位——这是唯一可靠来源。
     返回本次迁移的分钟数（供 UI 提示）。 */
  function moveMemorialMinutes(memorialId, newSubjectId){
    var st = ensure();
    var logs = Array.isArray(st.focusLog) ? st.focusLog : [];
    var newKey = newSubjectId || 'none';
    var moved = 0;
    if(!st.subjectStats || typeof st.subjectStats !== 'object') st.subjectStats = {};
    if(!st.subjectDaily || typeof st.subjectDaily !== 'object') st.subjectDaily = {};

    logs.forEach(function(x){
      if(!x || x.memorialId !== memorialId) return;
      var min = Number(x.minutes) || 0;
      if(min <= 0) return;
      var oldKey = x.subjectId || 'none';
      var day = x.date || QZD.stateIO.todayStr(new Date(x.end || Date.now()));
      /* 流水本身也更新归属，避免下次重复迁移时仍指向旧课题 */
      x.subjectId = newSubjectId || null;
      if(oldKey === newKey) return;   /* 同课题无需搬 */
      st.subjectStats[oldKey] = Math.max(0, (st.subjectStats[oldKey] || 0) - min);
      st.subjectStats[newKey] = (st.subjectStats[newKey] || 0) + min;
      if(st.subjectDaily[day]){
        st.subjectDaily[day][oldKey] = Math.max(0, (st.subjectDaily[day][oldKey] || 0) - min);
        st.subjectDaily[day][newKey] = (st.subjectDaily[day][newKey] || 0) + min;
      }
      moved += min;
    });
    return Math.round(moved * 10) / 10;
  }

  /* 改单条专注流水的课题归属（时间轴条目改课题用）。
     用 start 时间戳定位该条，把它的分钟从旧课题搬到新课题，同步 subjectStats/subjectDaily。
     start 相同视为同一场（focusLog 里 start 唯一）。返回迁移分钟数。 */
  function setFocusSubject(startTs, newSubjectId){
    var st = ensure();
    var logs = Array.isArray(st.focusLog) ? st.focusLog : [];
    var newKey = newSubjectId || 'none';
    var moved = 0;
    if(!st.subjectStats || typeof st.subjectStats !== 'object') st.subjectStats = {};
    if(!st.subjectDaily || typeof st.subjectDaily !== 'object') st.subjectDaily = {};
    logs.forEach(function(x){
      if(!x || x.start !== startTs) return;
      var min = Number(x.minutes) || 0;
      var oldKey = x.subjectId || 'none';
      var day = x.date;
      x.subjectId = newSubjectId || null;
      if(oldKey === newKey) return;
      st.subjectStats[oldKey] = Math.max(0, (st.subjectStats[oldKey] || 0) - min);
      st.subjectStats[newKey] = (st.subjectStats[newKey] || 0) + min;
      if(day && st.subjectDaily[day]){
        st.subjectDaily[day][oldKey] = Math.max(0, (st.subjectDaily[day][oldKey] || 0) - min);
        st.subjectDaily[day][newKey] = (st.subjectDaily[day][newKey] || 0) + min;
      }
      moved += min;
    });
    return Math.round(moved * 10) / 10;
  }

  function shouldBreak(){
    var st = ensure();
    var every = S.BREAK_EVERY || 2;
    return st.sessionCount > 0 && st.sessionCount % every === 0;
  }

  function snapshot(){
    var st = ensure();
    var ck = QZD.checkin ? QZD.checkin.todayStat() : { total: 0, done: 0, score: 0, allDone: false };
    return {
      date: st.date,
      doneMin: Math.round(st.doneMin || 0),
      week: weekMinutes(),
      streak: streak(),
      streakActive: streakActive(),   /* 12-02 B3 双轨：首屏主显这条 */
      streakPerfect: streak(),        /* 满分口径收进详情 */
      subject: st.subject || '',
      sessionCount: st.sessionCount || 0,
      checkin: ck,
      multiplier: multiplier(),
      met: !!ck.allDone
    };
  }

  QZD.study = {
    addMinutes: addMinutes,
    addMinutesSilent: addMinutesSilent,
    addJointMinutes: addJointMinutes,
    bumpSession: bumpSession,
    dayMinutes: dayMinutes,
    lastFocusInfo: lastFocusInfo,
    isMet: isMet,
    multiplier: multiplier,
    streak: streak,
    streakActive: streakActive,
    streakPerfect: streak,
    weekMinutes: weekMinutes,
    setSubject: setSubject,
    shouldBreak: shouldBreak,
    snapshot: snapshot,
    /* 课题维度 */
    subjects: subjects,
    addSubject: addSubject,
    removeSubject: removeSubject,
    subjectColor: subjectColor,
    subjectName: subjectName,
    moveMemorialMinutes: moveMemorialMinutes,
    setFocusSubject: setFocusSubject,
    subjectBreakdown: subjectBreakdown,
    /* 11-26 夜勤账与收工时刻 */
    addNightSilent: addNightSilent,
    nightMinutesOf: nightMinutesOf,
    markEnd: markEnd,
    /* 11-29 效率赏 + 超额判定 */
    claimEfficiency: claimEfficiency,
    checkOvertime: checkOvertime,
    /* 12-01 长专注：最长单场 + 闭关 */
    bumpLongest: bumpLongest,
    longestSessionToday: longestSessionToday,
    checkRetreat: checkRetreat
  };
})();
