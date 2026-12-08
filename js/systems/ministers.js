/* ============================================================
   systems/ministers.js · M3 科举 + 名臣任免
   开科一次耗金钱，榜下三人；钦点其一入朝，余者归乡
   待录人才写入存档，刷新不丢；上阵最多 3 人
   ============================================================ */
(function(){
  var K = QZD.config.KEJU;
  var M = QZD.config.MINISTER;

  function state(){ return QZD.state; }

  function ministers(){
    if(!Array.isArray(QZD.state.ministers)) QZD.state.ministers = [];
    return QZD.state.ministers;
  }

  function keju(){
    if(!QZD.state.keju || !Array.isArray(QZD.state.keju.candidates)){
      QZD.state.keju = { candidates: [] };
    }
    return QZD.state.keju;
  }

  function findById(list, id){
    for(var i = 0; i < list.length; i++){
      if(list[i].id === id) return list[i];
    }
    return null;
  }

  function fielded(){
    return ministers().filter(function(m){ return !!m.fielded; });
  }

  function randInt(min, max){
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function pick(arr){
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* 姓名去重：不重复于在朝名臣与当前榜下人才 */
  function usedNames(){
    var used = {};
    ministers().forEach(function(m){ used[m.name] = true; });
    keju().candidates.forEach(function(c){ used[c.name] = true; });
    return used;
  }

  function makeCandidate(used){
    var name = '';
    for(var i = 0; i < 200; i++){
      name = pick(K.SURNAMES) + pick(K.GIVEN);
      if(!used[name]) break;
    }
    used[name] = true;
    return {
      id: 'keju-' + Date.now().toString(36) + '-' + randInt(100000, 999999).toString(36),
      name: name,
      war: randInt(K.ATTR_MIN, K.ATTR_MAX),
      gov: randInt(K.ATTR_MIN, K.ATTR_MAX),
      lit: randInt(K.ATTR_MIN, K.ATTR_MAX),
      createdAt: Date.now()
    };
  }

  /* 开科：已有待录人才则拒绝，金钱在开科时一次性扣除 */
  function holdExam(){
    if(keju().candidates.length){
      return { ok: false, error: '已有待录人才，请先钦点其一' };
    }
    if(state().resources.jinQian + 1e-9 < K.COST_JIN){
      return { ok: false, error: '金钱不足，开科需 ' + K.COST_JIN };
    }

    /* 12-06 手动消费保护：留足明日自动政务的钱 */
    var paid = QZD.resources.spendManual({ jinQian: K.COST_JIN });
    if(!paid.ok) return { ok:false, error:paid.error };

    var used = usedNames();
    var list = [];
    for(var i = 0; i < K.CANDIDATES; i++) list.push(makeCandidate(used));
    keju().candidates = list;

    QZD.stateIO.pushLog('keju', '开科取士，榜下 ' + list.length + ' 人 · 耗金钱 ' + K.COST_JIN);
    QZD.stateIO.save();
    return { ok: true, cost: K.COST_JIN, candidates: list };
  }

  /* 钦点：榜下人才入朝，其余归乡；文采换算一次性声望 */
  function recruit(id){
    var c = findById(keju().candidates, id);
    if(!c) return { ok: false, error: '该人才已不在榜下' };

    var gain = QZD.formulas.litShengWang(c.lit);
    var m = {
      id: c.id,
      name: c.name,
      war: c.war,
      gov: c.gov,
      lit: c.lit,
      createdAt: Date.now(),
      fielded: false,
      tourLeft: M.TOUR_LIMIT || 8,  /* 11-19 消耗回路：可出征次数 */
      trust: 0,                     /* 12-06 M6 信三阶：新臣观望，随专注积累 */
      trustDay: '', trustToday: 0, deathUsed: 0,
      origin: 'exam'                /* 出身差异：科举治世，皇子统兵 */
    };
    /* 科举名臣：入朝即带治世加成，直接计入三维；
       旧档无 origin 不加成，老玩家不会被追溯改数值。 */
    var ob = (M.ORIGIN_BONUS && M.ORIGIN_BONUS.exam) || {};
    m.gov += (ob.gov || 0);
    ministers().push(m);
    keju().candidates = [];
    if(gain > 0) QZD.resources.add({ shengWang: gain });

    QZD.stateIO.pushLog('keju', '钦点「' + c.name + '」入朝（科举·' +
      (ob.desc || '治世长才') + '）· 用兵 ' + m.war +
      ' · 理政 ' + m.gov + ' · 文采 ' + m.lit + (gain > 0 ? ' · 声望 +' + gain : ''));
    QZD.stateIO.save();
    return { ok: true, minister: m, shengWang: gain };
  }

  /* 上阵 / 撤下：上阵名额上限 3 人 */
  function toggleField(id){
    var m = findById(ministers(), id);
    if(!m) return { ok: false, error: '名臣不在朝中' };

    if(m.fielded){
      m.fielded = false;
      QZD.stateIO.pushLog('roster', '「' + m.name + '」撤下阵前');
      QZD.stateIO.save();
      return { ok: true, fielded: false, minister: m };
    }

    if(fielded().length >= M.FIELD_SLOTS){
      return { ok: false, error: '上阵名额已满（' + M.FIELD_SLOTS + ' 人）' };
    }
    /* 11-19：任期耗尽者不可再上阵，须致仕让贤 */
    if(typeof m.tourLeft === 'number' && m.tourLeft <= 0)
      return { ok: false, error: '「' + m.name + '」任期已尽，须致仕归乡' };
    m.fielded = true;
    QZD.stateIO.pushLog('roster', '「' + m.name + '」列于阵前');
    QZD.stateIO.save();
    return { ok: true, fielded: true, minister: m };
  }

  /* 皇子出身名臣致仕：走皇子「培养投入账本」，不按名臣三维返还。
     三维口径会让「入朝→致仕→归宗→复起→再入朝」反复领同一笔返还，无限刷金/声望；
     这里只返还本次新增投入的差额，账本随人流转，复起后再领为 0。
     入朝已一次性换过声望，故皇子口径只返还金钱，声望恒 0。 */
  function princeRefund(m){
    var P = QZD.config.PRINCE || {};
    var meta = m.princeMeta || {};
    var invested = (QZD.formulas && QZD.formulas.princeTrainInvested)
      ? QZD.formulas.princeTrainInvested(meta.trainCount || 0) : 0;
    var eligible = Math.floor(invested * (P.RETIRE_REFUND_RATIO || 0));
    var already = Math.max(0, Math.floor(Number(meta.retireRefunded) || 0));
    var refund = Math.max(0, eligible - already);
    return { jinQian: refund, shengWang: 0, total: already + refund };
  }

  /* 致仕：遣散多余大臣，按三维返还部分金钱与声望（上阵者先自动撤下） */
  function retireRefund(m){
    var K = M.RETIRE || {};
    var sum = (m.war || 0) + (m.gov || 0) + (m.lit || 0);
    return {
      jinQian:  Math.round(sum * (K.JIN_PER_POINT != null ? K.JIN_PER_POINT : 1.2)),
      shengWang: Math.round(sum * (K.SW_PER_POINT  != null ? K.SW_PER_POINT  : 0.15))
    };
  }

  /* 皇子出身的名臣致仕：还原为皇子，置入「已致仕宗室」——不凭空消失、可复起。
     优先用入朝时存的 princeMeta；旧档没存则用现有字段降级还原（生母未知）。 */
  function restoreToPrince(m, refunded){
    if(!Array.isArray(QZD.state.princes)) QZD.state.princes = [];
    var meta = m.princeMeta || {};
    /* 账本必须继承：名臣致仕已领过的培养金返还额带到皇子身上，
       否则复起→再入朝→再致仕又能按三维重领一遍（无限刷金漏洞）。 */
    var paid = Math.max(0, Math.floor(Number(refunded != null ? refunded : meta.retireRefunded) || 0));
    var prince = {
      id: m.princeId || ('prince-restored-' + Date.now().toString(36)),
      name: m.name,
      seq: meta.seq || (QZD.state.princes.length + 1),
      motherId: meta.motherId || '',
      motherName: meta.motherName || '生母不详',
      bornAt: meta.bornAt || m.createdAt || Date.now(),
      war: (meta.baseWar != null ? meta.baseWar : (m.war || 0)),
      gov: (meta.baseGov != null ? meta.baseGov : (m.gov || 0)),
      lit: (meta.baseLit != null ? meta.baseLit : (m.lit || 0)),
      trainCount: meta.trainCount || 0,
      growthEdu: meta.growthEdu || {},
      stage: 'adult',             /* 入朝者必已成年，归宗后不再走幼年门槛 */
      retired: true, retiredAt: Date.now(),
      retireRefunded: paid,       /* 继承名臣致仕已领额；再致仕只补新增投入差额 */
      wasMinister: true
    };
    QZD.state.princes.push(prince);
    return prince;
  }

  function dismiss(id){
    var list = ministers(), idx = -1;
    for(var i = 0; i < list.length; i++){ if(list[i].id === id){ idx = i; break; } }
    if(idx < 0) return { ok: false, error: '大臣不在朝中' };
    var m = list[idx];

    var fromPrince = !!m.fromPrince;
    var gain = fromPrince ? princeRefund(m) : retireRefund(m);
    list.splice(idx, 1);
    QZD.resources.add({ jinQian: gain.jinQian, shengWang: gain.shengWang });
    var prince = null;
    if(fromPrince) prince = restoreToPrince(m, gain.total);
    QZD.stateIO.pushLog('roster', '「' + m.name + '」致仕' +
      (prince ? '归宗（皇子名册·已致仕）' : '归乡') + ' · 三维 ' +
      ((m.war||0) + (m.gov||0) + (m.lit||0)) + ' · 得金钱 ' + gain.jinQian + ' · 声望 ' + gain.shengWang);
    QZD.stateIO.save();
    return { ok: true, name: m.name, gain: gain, prince: prince };
  }

  /* 12-06 M7 殒身：用兵(war)归零的名臣阵亡——不退钱、不归宗、进忠烈祠。
     与致仕(dismiss)分开：致仕=任期耗尽体面归乡退五成；殒身=生命归零的消耗。
     皇子出身者殒身：储君资格消失（不入已致仕宗室、不可复起），三维折半折声望。 */
  function fall(m){
    var F = M.FALL || {};
    if(F.ENABLED === false) return { ok:false, error:'殒身未开启' };
    var list = ministers();
    var idx = list.findIndex(function(x){ return x.id === m.id; });
    if(idx < 0) return { ok:false, error:'大臣不在朝中' };
    var tier = trustTier(m);
    var epitaph = ((F.EPITAPHS || {})[tier.id]) || '尽力矣。';
    var fromPrince = !!m.fromPrince;
    var legacy = 0;
    /* 皇子出身殒身：不移回 princes（禁复起、储君资格消失），三维折半折家族声望 */
    if(fromPrince){
      var sum = (m.war || 0) + (m.gov || 0) + (m.lit || 0);
      legacy = Math.round(sum * (F.LEGACY_RATIO || 0.5));
      QZD.resources.add({ shengWang: Math.round(legacy * 0.15) });
    }
    list.splice(idx, 1);
    if(!Array.isArray(QZD.state.hall)) QZD.state.hall = [];
    QZD.state.hall.push({
      id: m.id, name: m.name, origin: m.origin || (fromPrince ? 'prince' : 'exam'),
      fromPrince: fromPrince, trust: Math.round(m.trust || 0), tier: tier.id,
      epitaph: epitaph, fellAt: Date.now(), legacy: legacy,
      revived: !!m.revived   /* 12-06 防刷：复活过的人再殒身，标记带入祠堂，不能再复活 */
    });
    QZD.stateIO.pushLog('conquest', '兵部奏：' + m.name + ' 力竭，殁于阵。');
    QZD.stateIO.pushLog('story', m.name + '：「' + epitaph + '」 —— 名字入忠烈祠。');
    return { ok:true, name:m.name, fromPrince:fromPrince, legacy:legacy, epitaph:epitaph };
  }

  /* 批量：遣散全部未上阵大臣（上阵的保留） */
  function dismissIdle(){
    var list = ministers();
    var idle = list.filter(function(m){ return !m.fielded; });   /* 皇子出身的闲置名臣也可遣散 */
    if(!idle.length) return { ok: false, error: '没有可遣散的闲置大臣' };

    var total = { jinQian: 0, shengWang: 0 }, backToPrince = 0;
    for(var i = 0; i < idle.length; i++){
      var fp = !!idle[i].fromPrince;
      var g = fp ? princeRefund(idle[i]) : retireRefund(idle[i]);
      total.jinQian += g.jinQian;
      total.shengWang += g.shengWang;
      if(fp){ restoreToPrince(idle[i], g.total); backToPrince++; }
    }
    for(var j = list.length - 1; j >= 0; j--){
      if(!list[j].fielded) list.splice(j, 1);
    }
    QZD.resources.add(total);
    QZD.stateIO.pushLog('roster', '遣散闲置大臣 ' + idle.length + ' 人' +
      (backToPrince ? '（皇子 ' + backToPrince + ' 人归宗）' : '') + ' · 得金钱 ' +
      total.jinQian + ' · 声望 ' + total.shengWang);
    QZD.stateIO.save();
    return { ok: true, count: idle.length, gain: total, backToPrince: backToPrince };
  }

  /* 12-06 M6 信三阶 */
  function trustTier(m){
    var T = M.TRUST || {};
    var v = (m && typeof m.trust === 'number') ? m.trust : 0;
    var tiers = T.TIERS || [];
    var out = tiers.length ? tiers[0] : { id:'watch', name:'观望', min:0 };
    tiers.forEach(function(t){ if(v + 1e-9 >= (t.min || 0)) out = t; });
    return out;
  }
  function trustName(m){ return trustTier(m).name; }
  /* 专注收工：上阵名臣按本场分钟涨信，每人每日有上限（防刷）。返回本次涨信明细 */
  function gainTrust(minutes){
    var T = M.TRUST || {};
    if(T.ENABLED === false) return [];
    var min = Math.max(0, Number(minutes) || 0);
    if(min <= 0) return [];
    var day = QZD.stateIO.todayStr ? QZD.stateIO.todayStr() : new Date().toISOString().slice(0,10);
    var cap = T.DAILY_CAP || 30, max = T.MAX || 100;
    var rate = T.PER_FOCUS_MIN || 0.15;
    var out = [];
    fielded().forEach(function(m){
      if(typeof m.trust !== 'number') m.trust = 0;
      if(m.trustDay !== day){ m.trustDay = day; m.trustToday = 0; }
      var used = Number(m.trustToday) || 0;
      var add = Math.min(min * rate, Math.max(0, cap - used), Math.max(0, max - m.trust));
      if(add <= 0) return;
      m.trust += add; m.trustToday = used + add;
      out.push({ id:m.id, name:m.name, gain:add, trust:m.trust, tier:trustName(m) });
    });
    if(out.length && QZD.stateIO.save) QZD.stateIO.save();
    return out;
  }
  /* 坚城攻坚资格：至少一名上阵名臣归心/死节 */
  function canAssaultHard(){
    var T = M.TRUST || {};
    var need = T.HARD_MIN_TIER || 'ally';
    var order = { watch:0, ally:1, death:2 };
    return fielded().some(function(m){ return (order[trustTier(m).id] || 0) >= (order[need] || 1); });
  }

  /* 11-19 消耗回路：每次出征后磨损所有上阵名臣。
     用兵/理政各 −TOUR_WEAR（下限0）、任期 −1；任期用尽或用兵归 0 → 自动致仕归乡。
     文采不消耗（入朝时已一次性换声望，无可二次收费）。
     11-29：mult 为策略磨损倍率（强攻1.5/稳攻0.5/离间0不遣臣）；不传=1 兼容旧调用。 */
  function wearFromSortie(mult){
    var worn = [], retired = [];
    var factor = (typeof mult === 'number' && mult >= 0) ? mult : 1;
    var wear = (M.WEAR_PER_SORTIE || 10) * factor;
    if(wear <= 0) return { ok:true, worn:[], retired:[], skipped:true };
    var T = M.TRUST || {};
    fielded().forEach(function(m){
      /* 旧档名臣无任期：首次磨损时补初始化，避免永远不耗尽 */
      if(typeof m.tourLeft !== 'number') m.tourLeft = M.TOUR_LIMIT || 8;
      /* 12-06 死节：磨损减半，但最多享 DEATH_WEAR_CAP 次（防刷） */
      var w = wear;
      if(trustTier(m).id === 'death' && T.DEATH_WEAR_MULT){
        var used = Number(m.deathUsed) || 0;
        if(used < (T.DEATH_WEAR_CAP || 3)){
          w = wear * T.DEATH_WEAR_MULT;
          m.deathUsed = used + 1;
        }
      }
      m.war = Math.max(0, (m.war || 0) - w);
      m.gov = Math.max(0, (m.gov || 0) - w);
      if(typeof m.tourLeft === 'number') m.tourLeft -= 1;
      worn.push({ id:m.id, name:m.name, war:m.war, gov:m.gov, tourLeft:m.tourLeft });
    });
    /* 12-06 M7：用兵(war)归零 → 殒身；只有任期耗尽 → 致仕（退五成）。分开处理，避免遍历中改数组 */
    var deaths = [], spent = [];
    fielded().forEach(function(m){
      /* 殒身判据：用兵(war)归零=生命耗尽；gov 可为0（纯武臣合法），不致死 */
      if((m.war || 0) <= 0) deaths.push(m);
      else if(typeof m.tourLeft === 'number' && m.tourLeft <= 0) spent.push(m);
    });
    var fallen = [];
    deaths.forEach(function(m){
      var f = fall(m);
      if(f.ok) fallen.push(f.name);
    });
    spent.forEach(function(m){
      var d = dismiss(m.id);
      if(d.ok) retired.push(d.name);
    });
    QZD.stateIO.save();
    return { ok:true, worn:worn, retired:retired, fallen:fallen };
  }

  /* 11-29 当日国势：不同局势需要不同的人，让三席有取舍。
     只返回"有效值"与权重，不改存档基础三维；缺国势数据回退 calm。 */
  function dayModifier(){
    var D = M.DAY_MODIFIER || {};
    /* 无国势数据（旧档/测试桩）＝中性权重，不改老数值；真实游戏 dynasty 恒在，照常生效 */
    if(!D.ENABLED || !QZD.state.dynasty || !QZD.state.dynasty.level)
      return { level:'', war:1, gov:1, note:'' };
    var level = QZD.state.dynasty.level;
    var w = (D.BY_LEVEL && D.BY_LEVEL[level]) || {};
    return { level:level, war:(typeof w.war === 'number' ? w.war : 1),
             gov:(typeof w.gov === 'number' ? w.gov : 1), note:w.note || '' };
  }
  /* 名臣的"今日有效三维"——基础值 × 当日权重（四舍五入，下限0）。
     文采不参与（一次性入朝已换声望）。用于展示与加成，不动存档。 */
  function effective(m){
    var w = dayModifier();
    return { war:Math.max(0, Math.round((m.war || 0) * w.war)),
             gov:Math.max(0, Math.round((m.gov || 0) * w.gov)),
             lit:m.lit || 0 };
  }

  QZD.ministers = {
    list: ministers,
    fielded: fielded,
    wearFromSortie: wearFromSortie,
    fall: fall,
    /* 12-06 信三阶 */
    trustTier: trustTier,
    trustName: trustName,
    gainTrust: gainTrust,
    canAssaultHard: canAssaultHard,
    /* 11-29 当日国势取舍 */
    dayModifier: dayModifier,
    effective: effective,
    fieldedCount: function(){ return fielded().length; },
    slots: M.FIELD_SLOTS,
    pending: function(){ return keju().candidates; },
    candidateById: function(id){ return findById(keju().candidates, id); },
    ministerById: function(id){ return findById(ministers(), id); },
    warBonus: function(){ return QZD.formulas.ministerWarBonus(); },
    govBonus: function(){ return QZD.formulas.tributeMultiplier() - 1; },
    holdExam: holdExam,
    recruit: recruit,
    toggleField: toggleField,
    dismiss: dismiss,
    dismissIdle: dismissIdle,
    princeRefund: princeRefund
  };
})();
