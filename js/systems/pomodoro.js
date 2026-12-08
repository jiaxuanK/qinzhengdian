/* ============================================================
   systems/pomodoro.js · 专注计时引擎（正计时）
   奏折＝专注任务：计时绑定「奏折（可再指定小目标）」，不设固定时长。
   - 奖励严格按已专注分钟累计（OUTPUT_PER_MIN × 分钟）
   - 完成并退出：全额结算，并把小目标标记完成
   - 放弃：按已专注时长的一半计入（资源、奏折进度同步回收）
   - 每次结算记录一次专注场次
   离线补算有宽限，防止关掉页面刷时长。
   ============================================================ */
(function(){
  var CFG = QZD.config;
  var P = CFG.POMODORO;
  var IO = QZD.stateIO;
  var F = QZD.formulas;

  var pendingSec = 0;   /* 不足一秒的零头，攒够再结算 */
  var lastAt = Date.now();

  function po(){
    if(!QZD.state.pomodoro || typeof QZD.state.pomodoro !== 'object'){
      QZD.state.pomodoro = { status:'idle', gained:{ qinZheng:0, jinQian:0, guoJin:0 },
                             morningBoost:false, signBonus:null };
    }
    return QZD.state.pomodoro;
  }
  function active(){
    return po().status === 'running' || po().status === 'paused';
  }

  function gainedOf(){
    var p = po();
    if(!p.gained) p.gained = { qinZheng: 0, jinQian: 0, guoJin: 0 };
    if(typeof p.gained.qinZheng !== 'number') p.gained.qinZheng = 0;
    if(typeof p.gained.jinQian !== 'number') p.gained.jinQian = 0;
    if(typeof p.gained.guoJin !== 'number') p.gained.guoJin = 0;
    return p.gained;
  }

  function realizedMinutes(){
    return F.minutesFromGain(gainedOf().qinZheng);
  }

  /* 本次专注的实际秒数（不含暂停，不设上限） */
  function activeSec(now){
    var p = po();
    if(!p.startedAt) return 0;
    var stop = now;
    if(p.status === 'paused' && p.pauseStartedAt) stop = Math.min(stop, p.pauseStartedAt);
    var sec = (stop - p.startedAt) / 1000 - (p.pausedTotalSec || 0);
    return Math.max(0, sec);
  }

  /* ---------- 11-26 夜勤归属 ----------
     夜里（22:30–次日 04:00）干的活，记成"夜勤分钟"：国势判档时按一半计。
     为什么要记：机制在奖励熬夜 —— OUTPUT_TIERS 越久越赚（240 分以上 ×1.5），
     而夜里没有任何折价，通宵的边际收益反而最高。这里不动产出（那会破坏
     "按勤政反推分钟"的不变量），只让档位看见夜里的工。 */
  function nightSecondsOf(min){
    var N = (QZD.config.DYNASTY && QZD.config.DYNASTY.NIGHT) || {};
    var startH = (typeof N.START_HOUR === 'number') ? N.START_HOUR : 22.5;
    var endH = (typeof N.END_HOUR === 'number') ? N.END_HOUR : 4;
    var secTotal = Math.round((Number(min) || 0) * 60);
    if(secTotal <= 0) return 0;
    /* 用「这一批分钟发生在最近的一段墙钟时间」来归属，
       避免用会话起点推算（暂停会把整段会话拉长，算不准）。 */
    var end = Date.now(), start = end - secTotal * 1000;
    var first = Math.ceil(start / 60000) * 60000;
    var n = 0;
    for(var ts = first; ts < end; ts += 60000){
      var d = new Date(ts);
      var h = d.getHours() + d.getMinutes() / 60;
      if(h >= startH || h < endH){
        var s = Math.max(ts, start), e = Math.min(ts + 60000, end);
        n += (e - s);
      }
    }
    return Math.round(n / 1000);
  }

  /* 写入分钟：资源（按分钟）+ 奏折进度 + 小目标分钟 + 每日专注总时长
     nowTs：本批分钟所属的时刻（由调用方传入，保证时间轴与判定同源） */
  function applyMinutes(min, nowTs){
    var out = { claimed: [], finishedMemorial: false, memorial: null };
    if(!(min > 0)) return out;

    /* ---------- 11-26 切屏折价 ----------
       专注时页面被切到后台 = 人去刷手机/锁屏了，那段时间不该算满勤政。
       只认"页面切后台"这一个可靠信号（visibilitychange），不猜"有没有动鼠标"。
       折价后 min 变小 → 资源与专注分钟同步变小，"勤政值反推分钟"的不变量不受影响。
       离开超过 FOCUS.AWAY_DISCOUNT 的部分不计；离开请按暂停，暂停不折价。 */
    var rawMin = min, awayRatio = 0;
    if(QZD.presence && QZD.presence.awayMsIn){
      var wall = Math.round(rawMin * 60000);
      if(wall > 0){
        var t1 = nowTs || Date.now(), t0 = t1 - wall;
        awayRatio = Math.min(1, QZD.presence.awayMsIn(t0, t1) / wall);
      }
    }
    if(awayRatio > 0){
      var disc = (CFG.FOCUS && typeof CFG.FOCUS.AWAY_DISCOUNT === 'number')
        ? CFG.FOCUS.AWAY_DISCOUNT : 0.5;
      min = rawMin * (1 - awayRatio * (1 - disc));
      var p0 = po();
      p0.awayLostMin = Math.round(((p0.awayLostMin || 0) + (rawMin - min)) * 100) / 100;
      if(min <= 0.0001) return out;      /* 全程不在：一分钟都不算 */
    }

    /* 11-19 越久越赚：按本场已记账分钟作 before，取分段累进的增量收益。
       before 用勤政值反推（分段逆），保证逐秒调用与刷新补算都不重复计。 */
    var beforeMin = F.minutesFromGain(gainedOf().qinZheng);
    var gain = F.gainForMinutes(min, beforeMin);
    /* 晨课本场：只把金钱乘倍率，勤政/国力照常。
       倍率绑在 p.morningBoost（本场标记），不按钟点，跨过 7:30 仍生效。 */
    if(po().morningBoost && gain.jinQian){
      var mr = (QZD.config.MORNING || {}).MONEY_RATE;
      gain.jinQian = gain.jinQian * (typeof mr === 'number' && mr > 0 ? mr : 1.5);
    }
    /* 12-02 一起练是私人的成长（写日记/画画/跑步），不给国库金钱·国力·勤政。
       gain 仍照常记进 p.gained（下面），维持「勤政反推分钟」的本场不变量，
       但不入国库、不提内帑、不吃巫祝的每日勤政——这些都属于帝王线。 */
    var isJoint = po().mode === 'joint';
    if(!isJoint) QZD.resources.add(gain);
    /* 巫祝天赋：每日首次专注 +1 勤政。单独入账、不写 p.gained，
       否则「按勤政反推分钟」的分段结算会把这 1 点当成专注时长。 */
    if(!isJoint && QZD.bloodTalent){
      var tq = QZD.bloodTalent.onFocusTick();
      if(tq > 0 && QZD.bloodTalent.announce) QZD.bloodTalent.announce('巫祝之惠 · 勤政 +' + tq);
    }
    /* P0：在线勤政的金钱产出按比例计提为「可拨内帑」（只记账，不动钱包） */
    if(!isJoint && QZD.privy) QZD.privy.capture(gain.jinQian);
    var g = gainedOf();
    g.qinZheng += gain.qinZheng;
    g.jinQian += gain.jinQian;
    g.guoJin += gain.guoJin;

    var p = po();
    if(p.boundMemorialId){
      var r = QZD.memorials.addMinutes(p.boundMemorialId, min);
      out.memorial = (r && r.memorial) ? r.memorial : null;
      /* 小目标指定了具体条目时，分钟同时记到条目上 */
      if(p.boundSubtaskId) QZD.memorials.addSubFocusMin(p.boundSubtaskId, min);
    }
    /* 12-02 一起练是工作之外的爱好培养：完全不进帝王线/工作统计。
       - 不削七雄国力、不入 doneMin/history(10h目标)、不记课题/夜勤、
         不计帝阶专注；这些分钟只记在 jointPractice 里，作图时单独标色。
       - 但 eventLog 仍记一条 joint 事件，让时段图能看到爱好的时间分布，
         与工作专注明确区分（type='joint_minutes'）。 */
    if(isJoint){
      if(QZD.study && QZD.study.addJointMinutes)
        QZD.study.addJointMinutes(min);
      return out;
    }
    /* 11-30 七雄：在线勤政的专注分钟削"当前目标国"国力（收益绑在线，不离线） */
    if(QZD.hegemony && QZD.hegemony.weakenByFocus && QZD.conquest && QZD.conquest.nextTarget){
      var tgt = QZD.conquest.nextTarget();
      if(tgt) QZD.hegemony.weakenByFocus(tgt.id, min);
    }
    if(QZD.study && QZD.study.addMinutesSilent){
      /* 分钟同时记到奏折所属课题，供钦天监按课题统计 */
      var bm = p.boundMemorialId ? QZD.memorials.find(p.boundMemorialId) : null;
      QZD.study.addMinutesSilent(min, bm ? bm.subjectId : null);
      /* 11-26 夜勤账：这一批里落在夜窗的秒数，记为夜勤分钟（判档时折半） */
      var nightSec = nightSecondsOf(min);
      if(nightSec > 0 && QZD.study.addNightSilent) QZD.study.addNightSilent(nightSec / 60);
    }
    /* 帝阶累计专注：本代专注分钟（亡国/传代归零，升级不清零） */
    if(QZD.regime && QZD.regime.addFocus) QZD.regime.addFocus(min);
    return out;
  }

  /* 11-29 奖励入账公共逻辑：奖励单独入账，不写 p.gained
     （否则「勤政值反推分钟」的分段结算会把它当成专注时长）。 */
  function grantReward(reward, title, logText){
    if(!reward || !Object.keys(reward).length) return null;
    QZD.resources.add(reward);
    var names = { qinZheng:'勤政', jinQian:'金钱', guoJin:'国力', shengWang:'声望' };
    var txt = Object.keys(reward).map(function(k){ return (names[k]||k) + ' +' + reward[k]; }).join(' · ');
    if(logText) IO.pushLog('pomodoro', logText + ' · ' + txt);
    try { QZD.ui.toast(title + ' · ' + txt); } catch(e){}
    return reward;
  }
  function grantEfficiency(){
    if(!QZD.study || !QZD.study.claimEfficiency) return null;
    return grantReward(QZD.study.claimEfficiency(), '效率赏', '达标收工 · 效率赏');
  }
  function grantOvertime(){
    if(!QZD.study || !QZD.study.checkOvertime) return null;
    var r = QZD.study.checkOvertime();
    return r && r.ok ? grantReward(r.reward, '超额完成', '超额完成 · 嘉赏') : null;
  }

  function resetIdle(){
    var p = po();
    p.status = 'idle';
    p.mode = 'open';
    p.boundMemorialId = null;
    p.boundSubtaskId = null;
    p.jointHobbyId = null;   /* 12-02 一起练标记随收工清空 */
    p.title = '';
    p.durationMin = 0;
    p.startedAt = null;
    p.endsAt = null;
    p.lastTickAt = null;
    p.pauseCount = 0;
    p.pausedTotalSec = 0;
    p.pauseStartedAt = null;
    p.restPause = false;
    p.gained = { qinZheng: 0, jinQian: 0, guoJin: 0 };
    p.morningBoost = false;    /* 本场结束即清，下一场回归正常 1× */
    p.signBonus = null;
    p.companionRewardCount = 0;   /* 陪伴奖励每场重置 */
    p.awayLostMin = 0;             /* 11-26 本场被"切屏折价"扣掉的分钟 */
    p.wakeNudged = false;          /* 12-01 本场是否已提示过醒神 */
    pendingSec = 0;
    lastAt = Date.now();
  }

  function boundTitle(){
    var p = po();
    if(p.title) return p.title;
    var m = QZD.memorials.find(p.boundMemorialId);
    return m ? m.title : '';
  }

  /* 专注流水：每场结束记一条，供日程时间轴显示「在做什么任务」与连贯性。
     在 resetIdle 之前调用，此时 p.title/startedAt/memorialId 都还在。 */
  /* 从 [起, 止] 里挖掉所有暂停区间，得到「真正在专注」的片段。
     时间轴据此区分实心段（专注）与淡段（停摆），条长＝实际专注时间。 */
  function focusSpans(start, end, pauseSpans){
    var out = [], cur = start;
    (Array.isArray(pauseSpans) ? pauseSpans : []).forEach(function(ps){
      if(!ps) return;
      var a = Math.max(ps[0] || start, start);
      var b = Math.min(ps[1] == null ? end : ps[1], end);
      if(b <= a) return;
      if(a > cur) out.push([cur, a]);
      cur = Math.max(cur, b);
    });
    if(end > cur) out.push([cur, end]);
    return out;
  }

  function recordFocusLog(result, full, realMinutes, startAt){
    var p = po();
    var st = QZD.state.study;
    if(!st) return;
    if(!Array.isArray(st.focusLog)) st.focusLog = [];
    var now = Date.now();
    var mins = (typeof realMinutes === 'number' ? realMinutes : (result.minutes || 0));
    var bm = p.boundMemorialId ? QZD.memorials.find(p.boundMemorialId) : null;
    var s0 = startAt || p.startedAt || (now - mins * 60000);
    st.focusLog.push({
      date: IO.todayStr(new Date(now)),
      start: s0,
      end: now,
      minutes: Math.round(mins * 10) / 10,
      /* 专注片段（已挖掉暂停）：旧档没有此字段，绘制时会按 minutes 压缩 */
      spans: focusSpans(s0, now, p.pauseSpans),
      title: result.title || boundTitle() || '未命名专注',
      memorialId: p.boundMemorialId || null,
      /* 12-02 一起练打专属 subjectId，让所有图用唯一色而非「未分类」灰 */
      subjectId: p.mode === 'joint'
        ? ((QZD.config.SUBJECT_SPECIAL || {}).JOINT_ID || '__joint__')
        : (bm ? (bm.subjectId || null) : null),
      morning: !!p.morningBoost,
      full: !!full
    });
    var cap = (CFG.FOCUS && CFG.FOCUS.LOG_CAP) || 400;
    while(st.focusLog.length > cap) st.focusLog.shift();
  }

  function startCommon(){
    var now = Date.now();
    var p = po();
    p.pauseCount = 0;
    p.pausedTotalSec = 0;
    p.pauseStartedAt = null;
    p.pauseSpans = [];        /* 本场每次暂停的 [起, 止]（未恢复时止为 null） */
    p.gained = { qinZheng: 0, jinQian: 0, guoJin: 0 };
    p.morningBoost = false;    /* 新一场默认无晨课倍率，开场回调命中才置位 */
    p.signBonus = null;
    p.startedAt = now;
    p.lastTickAt = now;
    p.status = 'running';
    p.wakeNudged = false;      /* 12-01 长场中场醒神提示，每场一次 */
    pendingSec = 0;
    lastAt = now;
    return p;
  }

  /* ---------- 结算：完成并退出（全额 + 标记小目标） ---------- */
  function settleFinish(){
    var p = po();
    var now = Date.now();
    var sec = activeSec(now);
    var remainMin = sec / 60 - realizedMinutes();
    if(remainMin > 1 / 120) applyMinutes(remainMin, now);

    var minutes = Math.round(sec / 60 * 10) / 10;
    var title = boundTitle();
    var memId = p.boundMemorialId, subId = p.boundSubtaskId;
    var isJoint = p.mode === 'joint';   /* applyMinutes 里也有同名局部变量，此处是 settleFinish 作用域 */
    /* 12-02 一起练收工：按实际专注分钟记我的进度 + 她按类型加才艺点。
       成果文案留空（玩家可在图鉴/作品集里补），本场台词已在专注卡陪伴区呈现。 */
    var jointResult = null;
    if(p.mode === 'joint' && p.jointHobbyId && QZD.jointPractice && QZD.jointPractice.finishFocus){
      jointResult = QZD.jointPractice.finishFocus(p.jointHobbyId, p.companionId, minutes);
      /* 12-02 亲近改收工才给：练完才有，放弃只给五成（见 settleAbandon）。
         开场不再给——中途暂离不该白拿亲近。 */
      if(jointResult.ok && QZD.harem && QZD.harem.grantAffection){
        var JG = (QZD.config.JOINT_PRACTICE || {});
        QZD.harem.grantAffection(p.companionId, JG.FAVOR || 4, JG.DOTE || 2);
      }
    }
    if(memId) QZD.memorials.addSession(memId, 1);
    if(memId && subId) QZD.memorials.setSubDone(memId, subId, true);

    IO.pushLog('pomodoro', '完成并退出 · ' + title + ' · ' + minutes +
      (isJoint ? ' 分钟（爱好培养 · 不计入工作 10h）' : ' 分钟（全额结算，已计 1 次专注）'));
    /* 12-02 一起练是工作之外的爱好：markEnd(早睡奖)/最长单场/闭关判定全部跳过，
       这些是工作日 10h 目标的统计口径。 */
    if(!isJoint && QZD.study && QZD.study.markEnd) QZD.study.markEnd();
    /* 12-07 闲置提醒：新一场收工后，允许 20 分钟没再专注时提醒一次 */
    if(!isJoint && QZD.nudge && QZD.nudge.noteFocusEnd) QZD.nudge.noteFocusEnd();
    var retreat = null;
    if(!isJoint && QZD.study && QZD.study.bumpLongest) QZD.study.bumpLongest(minutes);
    if(!isJoint && QZD.study && QZD.study.checkRetreat) retreat = QZD.study.checkRetreat(minutes);
    if(retreat && retreat.ok){
      var rew = retreat.reward || {};
      if(Object.keys(rew).length) QZD.resources.add(rew);
      if(retreat.stability && QZD.dynasty && QZD.dynasty.applyDelta){
        QZD.dynasty.applyDelta(retreat.stability);
      }
      IO.pushLog('pomodoro', '闭关告成 · ' + title + ' · 单场 ' + minutes +
        ' 分' + (isJoint ? '（一同练 · 不计帝王赏）' : ' · 安定 +' + (retreat.stability || 0)));
      try { QZD.ui.toast('闭关告成 · 单场 ' + Math.round(minutes) + ' 分 · 安定 +' + (retreat.stability || 0)); } catch(e){}
    }
    /* 11-29 效率赏 + 超额：达标后按收工钟点给效率赏，另判超额。
       都单独入账、不写 p.gained，避免破坏「勤政值反推分钟」的分段结算不变量。
       12-02：一起练是私人成长，不领帝王线的达标/超额嘉赏；但分钟已计入今日总量，
       之后办奏折达标时照常领。 */
    var efficiencyBonus = isJoint ? null : grantEfficiency();
    var overtimeBonus = isJoint ? null : grantOvertime();
    var result = {
      type: 'finished',
      full: true,
      minutes: minutes,
      title: title,
      sessions: 1,
      companionId: p.companionId || null,
      subtaskDone: !!subId,
      memorialId: memId || null,
      subtaskId: subId || null,
      awayLostMin: p.awayLostMin || 0,  /* 11-26：人不在被折掉的分钟 */
      efficiencyBonus: efficiencyBonus, /* 11-29：达标效率赏（按收工钟点） */
      overtimeBonus: overtimeBonus,     /* 11-29：超额赏（8h+奏折全清） */
      retreatBonus: !!(retreat && retreat.ok),  /* 12-01：本场是否闭关告成 */
      isJoint: isJoint,         /* 12-02：私人成长场，跳过帝王线副作用 */
      jointResult: jointResult  /* 12-02：一起练成果（含我的进度+她的才艺） */
    };
    if((p.awayLostMin || 0) >= 1){
      IO.pushLog('pomodoro', '离席折算 · ' + title + ' · 本场有 ' +
        Math.round(p.awayLostMin) + ' 分钟因页面切后台未计满（离开请按暂停）');
    }
    /* 晨课收工：仅记一笔，标记与签约金随 resetIdle 清零（倍率只作用本场） */
    if(QZD.morning) QZD.morning.onFocusEnd({ minutes: minutes, companionId: p.companionId });
    /* 12-06 收工微剧情：每次专注结束都有一段，按本场情况取（写起居注+存 lastEcho）。
       changes 取本场真实增量：gained 此刻尚未 reset、就是本场总量；削敌按在线系数。 */
    if(QZD.story && QZD.story.focusEcho){
      var gnow = gainedOf();
      var weaken = 0, F = QZD.formulas;
      if(!isJoint && QZD.config && QZD.config.CONQUEST && QZD.config.CONQUEST.HEGEMONY){
        weaken = minutes * (QZD.config.CONQUEST.HEGEMONY.FOCUS_PER_MIN || 0.5);
      }
      QZD.story.focusEcho(result, {
        guoJin: gnow.guoJin, enemyWeakened: weaken,
        favor: (jointResult && jointResult.ok) ? (QZD.config.JOINT_PRACTICE || {}).FAVOR || 0 : 0
      });
    }
    /* 12-06 M6 信三阶：上阵名臣随本场专注涨信（每人每日有上限），写起居注 */
    if(!isJoint && QZD.ministers && QZD.ministers.gainTrust){
      var trusts = QZD.ministers.gainTrust(minutes);
      if(trusts && trusts.length){
        var promoted = trusts.filter(function(t){ return /归心|死节/.test(t.tier); });
        if(promoted.length) IO.pushLog('story', promoted.map(function(t){
          return t.name + '·' + t.tier;
        }).join('、') + ' —— 共事日久，心意已见。');
      }
    }
    /* 12-06 城池三役：本场专注分钟累计满180推一役（一场可推多役）；满3役走 march 扣国力；坚城须手动 */
    if(!isJoint && QZD.conquest && QZD.conquest.advanceSiege){
      var sg = QZD.conquest.advanceSiege(minutes);
      if(sg && sg.ok && sg.stages && sg.stages.length){
        var sm = (QZD.config.CONQUEST.SIEGE || {}).STAGES || ['前哨','城郭','内城'];
        /* 12-06 M6：有战果时，上阵名臣按其信阶说一句话（你养出来的人站你这边） */
        if(QZD.ministers && QZD.ministers.fielded && QZD.ministers.fielded().length){
          var speaker = QZD.ministers.fielded()[0];
          var tier = (QZD.ministers.trustTier && QZD.ministers.trustTier(speaker)) || { id:'watch' };
          var greets = (((QZD.config.MINISTER || {}).TRUST || {}).GREET || {})[tier.id] || [];
          if(greets.length){
            var line = greets[Math.floor(Math.random() * greets.length)];
            /* 12-08 臣子引诗：约三成概率先引一句（千磨万击还坚劲等），再接自己的话 */
            var poems = QZD.config.MINISTER_POETRY || [];
            var chance = QZD.config.MINISTER_POEM_CHANCE || 0;
            if(poems.length && Math.random() < chance){
              var poem = poems[Math.floor(Math.random() * poems.length)];
              line = poem + '（沉吟片刻）' + line;
            }
            IO.pushLog('story', speaker.name + '：「' + line + '」');
          }
        }
        sg.stages.forEach(function(x){
          IO.pushLog('conquest', x.captured
            ? '三役克复 · ' + x.city.name + ' 已入版图（军费已付）'
            : '攻坚推进 · ' + x.city.name + (sm[x.stage-1] || ('第'+x.stage+'役')) + ' · ' + x.stage + '/3');
          if(x.captured){
            /* 12-08 克复城邑：附一句边塞开疆诗（七成），让版图扩张有古意 */
            var pool = QZD.config.MINISTER_POETRY || [];
            var tail = '';
            if(pool.length && Math.random() < 0.7){
              tail = '　「' + pool[Math.floor(Math.random() * pool.length)] + '」';
            }
            IO.pushLog('story', x.city.name + '归于王土。这是你日课攒出来的疆域。' + tail);
          }
        });
      }
    }
    /* 12-06 收工自动营造：按真实资源升能升的级（留20%钱），复用 works.build() */
    if(!isJoint && QZD.works && QZD.works.autoBuild){
      var built = QZD.works.autoBuild();
      if(built && built.length){
        result.autoBuilt = built.map(function(b){ return { name:b.item.name, level:b.level }; });
        IO.pushLog('works', '收工营造 · ' + built.map(function(b){ return b.item.name + ' ' + b.level + '级'; }).join('、'));
      }
    }
    recordFocusLog(result, true);   /* 日程时间轴：任务名 + 起止时间 + 连贯性 */
    resetIdle();
    /* 12-07 完成即办结：收工自动封稿这一折（不再手动点办结）。
       放在 resetIdle 之后——finish() 会拒绝"正在批阅"的折子，此时已非 active。
       续做同一折走"开下一版"（版本链设计）。 */
    if(memId && !isJoint && QZD.memorials && QZD.memorials.finish){
      var fin = QZD.memorials.finish(memId, '专注收工 · ' + Math.round(minutes) + ' 分');
      if(fin && fin.ok) result.autoFinished = fin.memorial;
    }
    IO.save();
    return result;
  }

  /* ---------- 结算：放弃（按已专注时长的一半） ---------- */
  function settleAbandon(auto){
    var p = po();
    var now = Date.now();
    var shouldSec = activeSec(now);
    /* 先把这段时间全额记上，再回收一半 —— 结果即「按五成计入」 */
    var remainSec = shouldSec - realizedMinutes() * 60;
    if(remainSec > 0.5) applyMinutes(remainSec / 60, now);

    var earnedMin = shouldSec / 60;
    var title = boundTitle();
    var memId = p.boundMemorialId;
    QZD.resources.reclaim(gainedOf(), P.ABANDON_RATIO);
    if(memId){
      QZD.memorials.removeMinutes(memId, earnedMin * P.ABANDON_RATIO);
      QZD.memorials.addSession(memId, 1);
    }

    IO.pushLog('pomodoro', '放弃 · ' + title + ' · 已专注 ' +
      (Math.round(earnedMin * 10) / 10) + ' 分钟，按五成计入' +
      (auto ? '（暂停超时）' : ''));
    var abandonStartAt = p.startedAt;   /* resetIdle 前留档，流水要记真实开场时间 */
    /* 12-02 一起练放弃：亲近按五成给（与"暂离五成计入"一致），成长不记 */
    if(p.mode === 'joint' && p.companionId && QZD.harem && QZD.harem.grantAffection){
      var JGA = (QZD.config.JOINT_PRACTICE || {});
      var f = Math.round((JGA.FAVOR || 4) * P.ABANDON_RATIO);
      var d = Math.round((JGA.DOTE || 2) * P.ABANDON_RATIO);
      if(f > 0 || d > 0) QZD.harem.grantAffection(p.companionId, f, d);
    }
    var result = {
      type: 'abandoned',
      full: false,
      auto: !!auto,
      minutes: earnedMin * P.ABANDON_RATIO,
      lastMinutes: earnedMin,
      title: title,
      sessions: 1,
      companionId: p.companionId || null,
      memorialId: memId || null,
      isJoint: p.mode === 'joint'
    };
    recordFocusLog(result, false, earnedMin, abandonStartAt);  /* 流水记实际时长（非五折后） */
    resetIdle();
    IO.save();
    return result;
  }

  QZD.pomodoro = {
    isActive: active,
    boundId: function(){ return po().boundMemorialId; },
    boundSubtaskId: function(){ return po().boundSubtaskId; },
    gained: gainedOf,
    /* 开场命中晨课时置位：本场金钱 ×1.5，直到本场结束（resetIdle 清理） */
    markMorning: function(signBonus){
      var p = po();
      p.morningBoost = true;
      p.signBonus = signBonus || null;
    },
    isMorning: function(){ return !!po().morningBoost; },
    realizedMinutes: realizedMinutes,
    activeSeconds: function(){ return activeSec(Date.now()); },
    elapsedSec: function(now){ return Math.floor(activeSec(now || Date.now())); },
    title: boundTitle,

    /* 专注陪伴奖励：每满 25 分钟可领一次免费相处（50分可领2次、75分领3次…）。
       用「已领次数」记账：下次门槛 = 25 × (已领次数+1)。 */
    companionRewardCount: function(){ return po().companionRewardCount || 0; },
    companionRewardReady: function(){
      var p = po();
      if(!p.companionId || !active()) return false;
      var step = P.COMPANION_REWARD_MIN || 25;
      var claimed = p.companionRewardCount || 0;
      return realizedMinutes() >= step * (claimed + 1);
    },
    /* 距离下一次可领还差几分钟（UI 显示用） */
    companionRewardRemaining: function(){
      var p = po();
      if(!p.companionId) return 0;
      var step = P.COMPANION_REWARD_MIN || 25;
      var claimed = p.companionRewardCount || 0;
      return Math.max(0, Math.ceil(step * (claimed + 1) - realizedMinutes()));
    },
    claimCompanionReward: function(){
      var p = po();
      if(!this.companionRewardReady()){
        return { ok:false, error:'再专注 ' + this.companionRewardRemaining() + ' 分钟才可相处' };
      }
      var c = QZD.harem.consortById(p.companionId);
      if(!c) return { ok:false, error:'陪妃不在后宫' };
      var g = QZD.harem.grantAffection(c.id, P.COMPANION_REWARD.favor, P.COMPANION_REWARD.dote);
      p.companionRewardCount = (p.companionRewardCount || 0) + 1;
      IO.save();
      return { ok:true, consort:c, favorGain:g.favorGain, doteGain:g.doteGain,
               count:p.companionRewardCount };
    },

    pauseRemainingSec: function(now){
      now = now || Date.now();
      var p = po();
      /* 歇一歇（restPause）：合法恢复，不设上限、不显示剩余 */
      if(p.restPause) return Infinity;
      var used = p.pausedTotalSec || 0;
      if(p.status === 'paused' && p.pauseStartedAt) used += (now - p.pauseStartedAt) / 1000;
      return Math.max(0, P.MAX_PAUSE_SEC - used);
    },

    /* 歇一歇专用暂停：与「暂离」区分——不占暂停配额、不设 600 秒自动放弃。
       休息期间专注停表、不产出；续上时 resumeFromRest 恢复同一场。 */
    pauseForRest: function(){
      var p = po();
      if(p.status !== 'running') return { ok:false, error:'当前不在专注中' };
      if(!Array.isArray(p.pauseSpans)) p.pauseSpans = [];
      p.pauseSpans.push([Date.now(), null]);
      p.pauseStartedAt = Date.now();
      p.status = 'paused';
      p.restPause = true;              /* 标记：豁免配额与超时 */
      pendingSec = 0;
      lastAt = p.pauseStartedAt;
      IO.pushLog('pomodoro', '歇一歇 · 专注停表（可续回同一折）');
      IO.save();
      return { ok:true };
    },

    /* 休息结束恢复同一场：清 restPause，且不把这段休息计入 pausedTotalSec
       （否则会挤占正常「暂离」的 600 秒额度）。 */
    resumeFromRest: function(){
      var p = po();
      if(p.status !== 'paused' || !p.restPause) return { ok:false, error:'当前不在歇息中' };
      var now = Date.now();
      if(Array.isArray(p.pauseSpans)){
        for(var si=p.pauseSpans.length-1; si>=0; si--){
          if(p.pauseSpans[si][1] == null){ p.pauseSpans[si][1] = now; break; }
        }
      }
      p.pauseStartedAt = null;
      p.restPause = false;
      p.status = 'running';
      lastAt = now;
      pendingSec = 0;
      IO.pushLog('pomodoro', '歇一歇结束 · 续上专注');
      IO.save();
      return { ok:true };
    },

    canPause: function(){
      return po().status === 'running' && po().pauseCount < P.MAX_PAUSE_COUNT;
    },

    /* 开始专注：绑奏折，subId 可空（不指定具体小目标） */
    startOpen: function(memorialId, subId, companionId){
      if(active()) return { ok: false, error: '已有专注正在进行' };
      var m = QZD.memorials.find(memorialId);
      if(!m) return { ok: false, error: '奏折不存在' };
      if(m.status === 'banjie') return { ok: false, error: '奏折已办结' };

      var sub = null;
      if(subId){
        sub = QZD.memorials.findSubById(subId);
        if(!sub || sub.memorial.id !== m.id) return { ok: false, error: '小目标不存在' };
        if(sub.sub.done) return { ok: false, error: '该小目标已完成' };
      }

      if(m.status === 'daipi' || m.status === 'gezhi') QZD.memorials.setStatus(m.id, 'pizhong');

      var p = startCommon();
      p.mode = 'open';
      p.boundMemorialId = m.id;
      p.boundSubtaskId = sub ? sub.sub.id : null;
      p.title = sub ? (m.title + ' · ' + sub.sub.title) : m.title;
      p.companionId = companionId || null;
      p.companionRewardCount = 0;
      p.durationMin = 0;
      p.endsAt = null;

      IO.pushLog('pomodoro', '开始专注 · ' + p.title);
      if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('start');
      IO.save();
      return { ok: true };
    },

    /* 兼容旧名 */
    start: function(memorialId, subId, companionId){
      return this.startOpen(memorialId, subId, companionId);
    },

    /* 12-02 一起练：开一场不绑奏折的专注，带陪伴妃子立绘和计时。
       共用 startCommon 的计时/暂停/离席/结算链路；只把 mode 标成 joint、
       记下 hobbyId，收工时回调 jointPractice 记成果。 */
    startJoint: function(hobbyId, consortId){
      if(active()) return { ok:false, error:'已有专注正在进行' };
      if(!QZD.jointPractice || !QZD.jointPractice.enabled())
        return { ok:false, error:'一起练暂未开放' };
      var h = QZD.jointPractice.hobbyOf(hobbyId);
      if(!h) return { ok:false, error:'没有这个练习项目' };
      var c = QZD.harem && QZD.harem.consortById ? QZD.harem.consortById(consortId) : null;
      if(!c) return { ok:false, error:'她不在宫中' };
      var p = startCommon();
      p.mode = 'joint';
      p.boundMemorialId = null;
      p.boundSubtaskId = null;
      p.jointHobbyId = hobbyId;
      p.title = '一起练 · ' + h.name + '（与' + c.name + '）';
      p.companionId = consortId;
      p.companionRewardCount = 0;
      p.durationMin = 0;
      p.endsAt = null;
      IO.pushLog('pomodoro', '开始一起练 · ' + p.title);
      if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('start');
      IO.save();
      return { ok:true };
    },

    pause: function(){
      var p = po();
      if(p.status !== 'running') return { ok: false, error: '当前不在专注中' };
      if(p.pauseCount >= P.MAX_PAUSE_COUNT) return { ok: false, error: '暂停次数已用尽（' + P.MAX_PAUSE_COUNT + ' 次）' };
      p.pauseCount += 1;
      p.pauseStartedAt = Date.now();
      p.status = 'paused';
      if(!Array.isArray(p.pauseSpans)) p.pauseSpans = [];
      p.pauseSpans.push([p.pauseStartedAt, null]);   /* 恢复时补上止点 */
      pendingSec = 0;
      lastAt = p.pauseStartedAt;
      IO.pushLog('pomodoro', '专注暂歇 · 第 ' + p.pauseCount + ' 次暂停');
      IO.save();
      return { ok: true };
    },

    resume: function(){
      var p = po();
      if(p.status !== 'paused') return { ok: false, error: '当前不在暂停中' };
      if(p.restPause) return this.resumeFromRest();   /* 歇息暂停走专用恢复，不计额度 */
      var now = Date.now();
      var deltaSec = (now - p.pauseStartedAt) / 1000;
      if((p.pausedTotalSec || 0) + deltaSec > P.MAX_PAUSE_SEC){
        return { ok: false, abandoned: true, result: settleAbandon(true) };
      }
      p.pausedTotalSec = (p.pausedTotalSec || 0) + deltaSec;
      /* 补齐最近一次未闭合的暂停区间，供时间轴区分「专注」与「停摆」 */
      if(Array.isArray(p.pauseSpans) && p.pauseSpans.length){
        for(var si = p.pauseSpans.length - 1; si >= 0; si--){
          if(p.pauseSpans[si][1] == null){ p.pauseSpans[si][1] = now; break; }
        }
      }
      p.pauseStartedAt = null;
      p.status = 'running';
      lastAt = now;
      pendingSec = 0;
      IO.pushLog('pomodoro', '专注继续');
      IO.save();
      return { ok: true };
    },

    /* 放弃 */
    abandon: function(){ return settleAbandon(false); },
    /* 完成并退出 */
    finishAndExit: function(){
      var p = po();
      if(p.status !== 'running' && p.status !== 'paused') return { ok: false, error: '当前不在专注中' };
      return settleFinish();
    },

    /* 启动时补齐：只补到「最后一次心跳 + 宽限」，防止关页面刷时长 */
    restore: function(){
      var p = po();
      if(p.status === 'finished' || p.status === 'abandoned'){
        resetIdle();
        IO.save();
        return null;
      }
      if(!active()) return null;
      var now = Date.now();
      lastAt = now;
      pendingSec = 0;

      var grace = ((CFG.FOCUS && CFG.FOCUS.OPEN_OFFLINE_GRACE_SEC) || 120) * 1000;
      var ref = p.lastTickAt ? Math.min(now, p.lastTickAt + grace) : now;
      var gap = activeSec(ref) / 60 - realizedMinutes();
      if(gap > 0.0001) applyMinutes(gap, now);
      p.lastTickAt = now;

      if(p.status === 'paused' && p.pauseStartedAt && !p.restPause &&
         (p.pausedTotalSec || 0) + (now - p.pauseStartedAt) / 1000 > P.MAX_PAUSE_SEC){
        return settleAbandon(true);
      }
      IO.save();
      return null;
    },

    /* 每秒调用；返回本秒需要播报的事件（无事件则 null） */
    tick: function(now){
      now = now || Date.now();
      var p = po();

      if(p.status === 'finished' || p.status === 'abandoned'){
        resetIdle();
        IO.save();
        return null;
      }

      if(p.status === 'paused'){
        if(p.pauseStartedAt && !p.restPause &&
           (p.pausedTotalSec || 0) + (now - p.pauseStartedAt) / 1000 > P.MAX_PAUSE_SEC){
          return settleAbandon(true);
        }
        lastAt = now;
        pendingSec = 0;
        return null;
      }

      if(p.status !== 'running'){
        lastAt = now;
        pendingSec = 0;
        return null;
      }

      var dt = (now - lastAt) / 1000;
      lastAt = now;
      p.lastTickAt = now;   /* 心跳，供离线宽限使用 */
      if(dt > 0) pendingSec += dt;

      /* 12-01 长场中场提示：单场 ≥ WAKE_NUDGE_MIN 时提示醒神（每场一次）。
         这是身体信号不是游戏事件，专注免打扰下也提示 —— 但只 toast，不弹层、不打断。 */
      if(!p.wakeNudged){
        var nudMin = (CFG.FOCUS && CFG.FOCUS.WAKE_NUDGE_MIN) || 50;
        if(activeSec(now) / 60 >= nudMin){
          p.wakeNudged = true;
          try { QZD.ui.toast('已专注 ' + nudMin + ' 分钟 · 歇一歇醒醒神'); } catch(e){}
        }
      }

      var applied = null;
      if(pendingSec >= 1){
        var whole = Math.floor(pendingSec);
        pendingSec -= whole;
        applied = applyMinutes(whole / 60, now);
      }
      if(applied && applied.memorial) return { type: 'minute', memorial: applied.memorial };
      return null;
    }
  };
})();
