/* ============================================================
   systems/regime.js · 11-19 帝阶升级流（P2）
   - 唯一条件：本代累计专注分钟；各阶只是门槛不同
   - 累计专注升级时不清零；仅亡国 / 传代归零重爬
   - 每升一阶 +3 迎回名额（迎回消耗在 P3）
   - 旧档 focusMin 首次从 study.history 汇总补算
   遵守：帝阶只看专注，不掺入克城/光复等异质条件
   ============================================================ */
(function(){
  var C = QZD.config, R = C.REGIME || {};
  var RANKS = R.RANKS || [];
  /* 12-02 遗诏：本代选定，传代时自动生效。只给一次性开局资源与叙事钩子，
     不改帝阶门槛（帝阶仍只看专注）。
     12-08 解锁制：干得好才配留诏——三条各设本周成就门槛，都不达标只能守成。
     门槛用不同维度，让「干得好」体现在不同方面：
       focusMin 本周专注分钟（本代累计，传代归零，故选择时校验）
       goalsDone 本周三事完成件数
       rank      当前帝阶 */
  /* 12-08 加成随难度平缓递增（以金为 1 计：金1/国力4/声望24/勤政5）：
     重农 中兴1000分→金600；息兵 拓疆2000分→国力300；兴学 霸主3800分→声望40+勤政120。
     12-08 按 66h/周（周有效约3960分，一周可当霸主）重定标：
     门槛按帝阶第3/4/5阶卡，分布一周第2/4/7天；奖励按"温和档"从0.2~0.6天提到0.7~1.7天收入，
     折金价值 600/1200/1560，与难度 1000/2000/3800 匹配且不过度通胀（传代每周发生、资源不清零）。
     不绑三事：三事每周最多3件且可为空（玩家未必设），绑"全清"会让空三事档永远解不了息兵。 */
  var EDICTS = [
    { id:'nong', name:'重农', text:'劝课农桑 · 新代国库 +600', gain:{ jinQian:600 },
      need:{ focusMin:1000 }, needText:'本周专注满 1000 分钟（中兴之主）' },
    { id:'xi',   name:'息兵', text:'与民休息 · 新代国力 +300',  gain:{ guoJin:300 },
      need:{ focusMin:2000 }, needText:'本周专注满 2000 分钟（拓疆之君）' },
    { id:'xue',  name:'兴学', text:'开馆讲学 · 新代声望 +40、勤政 +120', gain:{ shengWang:40, qinZheng:120 },
      need:{ focusMin:3800, rank:5 }, needText:'本周专注满 3800 分钟且晋至霸主' }
  ];

  /* 本周成就快照（解锁判断与 UI 提示共用） */
  function weekStats(){
    var g = S(), goalsDone = 0;
    try{
      var gs = (QZD.plan && QZD.plan.goals) ? QZD.plan.goals() : [];
      goalsDone = gs.filter(function(x){ return x && x.done; }).length;
    }catch(e){}
    return { focusMin: Math.round(g.focusMin || 0), goalsDone: goalsDone, rank: g.rank || 1 };
  }
  function edictUnlocked(e, st){
    var need = (e && e.need) || {};
    st = st || weekStats();
    if(need.focusMin && st.focusMin < need.focusMin) return false;
    if(need.goalsDone && st.goalsDone < need.goalsDone) return false;
    if(need.rank && st.rank < need.rank) return false;
    return true;
  }

  function S(){
    var st = QZD.state;
    if(!st.regime || typeof st.regime !== 'object') st.regime = {};
    var g = st.regime;
    if(typeof g.generation !== 'number' || g.generation < 1) g.generation = 1;
    if(typeof g.rank !== 'number' || g.rank < 1) g.rank = 1;
    if(typeof g.focusMin !== 'number' || !isFinite(g.focusMin) || g.focusMin < 0){
      g.focusMin = backfillFocus();     /* 旧档从历史专注补算 */
    }
    if(typeof g.hostageSlots !== 'number' || g.hostageSlots < 0) g.hostageSlots = 0;
    if(typeof g.fallCount !== 'number' || g.fallCount < 0) g.fallCount = 0;
    if(!Array.isArray(g.hostages)) g.hostages = [];
    if(typeof g.bestRank !== 'number' || g.bestRank < 1) g.bestRank = g.rank;
    if(typeof g.restoreCount !== 'number' || g.restoreCount < 0) g.restoreCount = 0;
    if(typeof g.weekKey !== 'string') g.weekKey = '';
    if(typeof g.generationStart !== 'string' || !g.generationStart) g.generationStart = QZD.stateIO.todayStr();
    if(typeof g.pendingEdict !== 'string') g.pendingEdict = '';
    if(typeof g.lastEdict !== 'string') g.lastEdict = '';
    if(typeof g.heirId !== 'string') g.heirId = '';   /* 12-08 储君：立储的皇子 id */
    return g;
  }

  /* 旧档：从 study.history（每日专注分钟）汇总本代可追溯专注。
     只取最近 CYCLE_DAYS 天，作为"本代"合理近似；无记录返回 0。 */
  function backfillFocus(){
    var st = QZD.state, h = (st.study && st.study.history) || {};
    var days = R.CYCLE_DAYS || 7, sum = 0, now = Date.now();
    for(var i = 0; i < days; i++){
      var d = new Date(now - i * 86400000);
      var key = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
      var v = h[key];
      if(typeof v === 'number' && isFinite(v)) sum += v;
    }
    return Math.max(0, Math.round(sum));
  }

  /* 由累计专注分钟算帝阶序号（1-based），返回 RANKS 索引+1 */
  function rankOf(focusMin){
    var min = Math.max(0, Number(focusMin) || 0), idx = 1;
    for(var i = 0; i < RANKS.length; i++){
      if(min >= (RANKS[i].min || 0)) idx = i + 1;
    }
    return Math.min(idx, RANKS.length || 1);
  }

  function rankDef(rank){
    var r = Math.max(1, Math.min(Number(rank) || 1, RANKS.length || 1));
    return RANKS[r - 1] || RANKS[0] || { id:'sizhi', name:'嗣位之君', min:0, slots:0 };
  }

  /* 专注收工累加（applyMinutes 逐分钟调用）。返回是否发生晋阶。 */
  function addFocus(min){
    var g = S(), add = Math.max(0, Number(min) || 0);
    if(!add) return { ok:false };
    g.focusMin = Math.round((g.focusMin + add) * 100) / 100;
    var newRank = rankOf(g.focusMin);
    var up = newRank > g.rank;
    if(up){
      var oldRank = g.rank;
      g.rank = newRank;
      if(newRank > g.bestRank) g.bestRank = newRank;
      /* 名额：按当前阶应有的累计名额，补足差额（升几阶补几阶的 +3） */
      var wantSlots = rankDef(newRank).slots || ((newRank - 1) * (R.SLOT_PER_RANK || 3));
      if(wantSlots > g.hostageSlots) g.hostageSlots = wantSlots;
      onRankUp(oldRank, newRank);
      QZD.stateIO.save();
      return { ok:true, rankUp:true, from:oldRank, to:newRank, rank:rankDef(newRank) };
    }
    return { ok:true, rankUp:false, rank:rankDef(g.rank) };
  }

  function onRankUp(from, to){
    var d = rankDef(to), name = d.name, slots = g_slots();
    var log = (R.RANK_UP_LOG || '{name}之位既定。').replace('{name}', name);
    var toast = (R.RANK_UP_TOAST || '帝阶晋升 · {name}').replace('{name}', name).replace('{slots}', slots);
    try { QZD.stateIO.pushLog('regime', log); } catch(e){}
    try { QZD.ui.toast(toast); } catch(e){}
    /* 12-01 称帝：到霸主阶才由王称皇，给专属起居注与提示 */
    var T = QZD.config.TITLES || {};
    if(T.ENABLED !== false && d.id === (T.EMPEROR_RANK_ID || 'bazhu')){
      try { QZD.stateIO.pushLog('regime', T.PROCLAIM_LOG || '既定霸业，乃称皇改元。'); } catch(e){}
      try { QZD.ui.toast(T.PROCLAIM_TOAST || '称帝 · 从此称皇'); } catch(e){}
    }
    /* 御极纪：帝阶由本代累计专注推进，升阶时讲一段回头路 */
    if(QZD.emperorStory)
      QZD.emperorStory.onEvent('rank', { from: from, to: to });
  }
  function g_slots(){ try { return S().hostageSlots; } catch(e){ return 0; } }

  /* 亡国归零（dynasty.js applyDelta 首次跌入 refuge 时调用） */
  function onFall(){
    var g = S();
    var hadFocus = g.focusMin;
    g.rank = 1;
    g.focusMin = 0;
    g.hostageSlots = 0;
    g.fallCount = (g.fallCount || 0) + 1;
    try { QZD.stateIO.pushLog('regime', R.FALL_LOG || '帝号废黜，一切从头收拾。'); } catch(e){}
    try { QZD.ui.toast(R.FALL_TOAST || '国破 · 帝号废黜'); } catch(e){}
    QZD.stateIO.save();
    return { ok:true, lostFocus:hadFocus, fallCount:g.fallCount };
  }

  /* 周关键：本周一日期（与 plan.js 同口径），跨周即传代（周日 24:00 = 周一 0:00） */
  function weekKey(){
    var x = new Date(); x.setHours(0,0,0,0);
    var day = (x.getDay() + 6) % 7;   /* 周一 = 0 */
    x.setDate(x.getDate() - day);
    return x.getFullYear() + '-' + String(x.getMonth()+1).padStart(2,'0') + '-' + String(x.getDate()).padStart(2,'0');
  }

  /* 庙号史评：按本代成就自动评定（只记功过，不改数值） */
  function epitaph(info){
    var rules = R.EPITAPHS || [], pick = null;
    function match(when){
      if(when === 'bazhu_many_restore') return info.bestRank >= 5 && info.restoreCount >= 2;
      if(when === 'bazhu') return info.bestRank >= 5;
      if(when === 'tuqiang') return info.bestRank >= 4;
      if(when === 'many_fall') return info.fallCount >= 2;
      if(when === 'zhongxing') return info.bestRank >= 3;
      return false;
    }
    for(var i = 0; i < rules.length; i++) if(match(rules[i].when)){ pick = rules[i]; break; }
    if(!pick) pick = { title:'嗣主', text:'守成谨慎，史册留名。' };
    return pick.title + ' · ' + pick.text;
  }

  /* ---------- 12-02 遗诏传承 ---------- */
  function edicts(){
    var g = S(), st = weekStats();
    return EDICTS.map(function(e){
      var unlocked = edictUnlocked(e, st);
      return {
        id:e.id, name:e.name, text:e.text, active:g.pendingEdict === e.id,
        unlocked: unlocked, needText: e.needText || '',
        /* 进度文字：给 UI 显示差多少（只对未解锁的算） */
        progress: unlocked ? '' : progressText(e, st)
      };
    });
  }
  function progressText(e, st){
    var need = (e && e.need) || {}, parts = [];
    if(need.focusMin) parts.push('专注 ' + st.focusMin + '/' + need.focusMin + ' 分');
    if(need.goalsDone) parts.push('三事 ' + st.goalsDone + '/' + need.goalsDone + ' 件');
    if(need.rank) parts.push('帝阶 ' + (rankDef(st.rank).name || '') );
    return parts.join(' · ');
  }
  function setEdict(id){
    var g = S(), st = weekStats();
    for(var i=0;i<EDICTS.length;i++){
      if(EDICTS[i].id !== id) continue;
      /* 12-08：未达成本周成就门槛不给选，避免"干好干坏都加" */
      if(!edictUnlocked(EDICTS[i], st)){
        return { ok:false, error:'尚未达成 · ' + (EDICTS[i].needText || '本周成就不足') +
          (progressText(EDICTS[i], st) ? '（' + progressText(EDICTS[i], st) + '）' : '') };
      }
      g.pendingEdict = id;
      QZD.stateIO.save();
      return { ok:true, edict:EDICTS[i] };
    }
    return { ok:false, error:'遗诏不存在' };
  }
  function edictOf(id){
    for(var i=0;i<EDICTS.length;i++) if(EDICTS[i].id === id) return EDICTS[i];
    return { id:'shoucheng', name:'守成', text:'循旧章而无加恩', gain:null };
  }

  /* 传代：归档本代入年表 → 周期性外患(和亲质子) → 归零重爬。
     只重置身份，不动 fallCount / 妃子(含质子) / 资源 / 安定。 */
  function resetForNewGen(){
    var g = S(), st = QZD.state;
    var edict = edictOf(g.pendingEdict);
    /* 1. 归档本代功过入年表（永久保存） */
    var hosted = (g.hostages || []).map(function(h){
      var id = typeof h === 'string' ? h : (h && h.id);
      var c = (st.consorts || []).filter(function(x){ return x && x.id === id; })[0];
      return c ? c.name : '';
    }).filter(Boolean);
    var info = {
      generation: g.generation,
      span: (g.generationStart || '') + ' ~ ' + weekKey(),
      finalRank: rankDef(g.rank).id,
      finalRankName: rankDef(g.rank).name,
      focusMin: Math.round(g.focusMin),
      restoreCount: g.restoreCount || 0,
      fallCount: g.fallCount || 0,
      bestRank: g.bestRank || 1,
      hosted: hosted,
      rescued: [],           /* P4 简化：迎回名单可从起居注追溯，此处留空位 */
      epitaph: ''
    };
    info.epitaph = epitaph(info);
    if(!Array.isArray(st.chronicle)) st.chronicle = [];
    st.chronicle.push(info);

    /* 2. 归零重爬 */
    g.generation = (g.generation || 1) + 1;
    g.rank = 1;
    g.focusMin = 0;
    g.hostageSlots = 0;
    g.bestRank = 1;
    g.restoreCount = 0;
    g.weekKey = weekKey();
    g.generationStart = QZD.stateIO.todayStr();

    /* 2.05 储君即位（12-08）：储君三维按档位映射为帝王四维；无储君则四维归零。
       放在营造 handDown 之前——新帝资质先定，营造祖制随后照常折算。 */
    var asc = (QZD.harem && QZD.harem.ascendHeir) ? QZD.harem.ascendHeir() : null;
    info.ascended = asc ? (asc.ok ? asc.prince.name : '无储君') : '';
    if(asc){
      try { QZD.stateIO.pushLog('regime', asc.ok
        ? ('储君「' + asc.prince.name + '」即位 · 凝神' + asc.emperor.ningShen +
           ' 御略' + asc.emperor.yuLue + ' 明德' + asc.emperor.mingDe +
           ' 仁心' + asc.emperor.renXin)
        : '无储君 · 新帝四维归零'); } catch(e){}
    }

    /* 2.1 代际分卷（12-06）：当前卷+1（最多3卷循环），旧卷城留版图继续纳贡；
       营造按本代总等级折算祖制点后从0重升（祖制×2=本代上限降2，总收益不膨胀）。 */
    var V = (QZD.config.CONQUEST && QZD.config.CONQUEST.VOLUMES) || {};
    var maxVol = V.MAX || 1;
    var oldVol = Math.max(1, Math.min(maxVol, Math.round(st.currentVolume || 1)));
    var newVol = oldVol >= maxVol ? 1 : oldVol + 1;
    st.currentVolume = newVol;
    var hand = (QZD.works && QZD.works.handDown) ? QZD.works.handDown() : { gained:0 };
    info.volume = newVol;
    info.volumeName = (V.NAMES || [])[newVol - 1] || ('卷' + newVol);
    info.zuZhiGained = hand.gained || 0;
    /* 12-07 覆盖式祖制：涨要报、掉也要报（摆烂一代祖制归零，如实记） */
    if(hand.gained !== 0){
      try { QZD.stateIO.pushLog('regime', (hand.gained > 0 ? '营造有得 · 祖制 +' : '营造荒疏 · 祖制 ') +
        hand.gained + ' 点（新代 ' + hand.zuZhi + ' 点，营造上限 ' +
        (QZD.works.effectiveMaxLevel ? QZD.works.effectiveMaxLevel() : '?') + '级）'); } catch(e){}
    }
    try { QZD.stateIO.pushLog('regime', '改元 · 疆域开「' + info.volumeName + '」卷，旧土仍在版图纳贡'); } catch(e){}
    /* 2.5 遗诏生效：只在新代开局给一次性资源与叙事钩子，不碰帝阶门槛。 */
    g.lastEdict = edict.id;
    g.pendingEdict = '';
    if(edict.gain && QZD.resources && QZD.resources.add) QZD.resources.add(edict.gain);
    try { QZD.stateIO.pushLog('regime', '遗诏「' + edict.name + '」载入新代 · ' + edict.text); } catch(e){}
    /* 遗诏传承弧：上一代那句话，在新元第一日怎么落地 */
    if(QZD.emperorStory && QZD.emperorStory.onEvent)
      QZD.emperorStory.onEvent('edict', { edictId: edict.id, name: edict.name });

    /* 3. 周期性外患：满勤用户安定恒满也照样留下"迎回"目标。
       叙事写成和亲/质子（非战败），不扣资源、不降安定。保底留 1 妃。 */
    var periodic = null;
    if(typeof takeHostage === 'function'){
      var before = (g.hostages || []).length;
      periodic = takeHostage();
      if(periodic && periodic.ok){
        var tpl = R.PERIODIC_HOSTAGE_LOG || '{name}赴藩为质。';
        try { QZD.stateIO.pushLog('regime', tpl.replace('{name}', periodic.consort.name)); } catch(e){}
        try { QZD.ui.toast((R.PERIODIC_HOSTAGE_TOAST || '{name}赴藩').replace('{name}', periodic.consort.name)); } catch(e){}
      }
    }
    try { QZD.ui.toast('改元继统 · 第 ' + g.generation + ' 代 · ' + info.epitaph.split(' · ')[0] +
      ' · 遗诏「' + edict.name + '」'); } catch(e){}
    QZD.stateIO.save();
    return { ok:true, generation:g.generation, archived:info, periodic:periodic, edict:edict };
  }

  /* 启动检查：跨周则自动传代（幂等） */
  function checkGeneration(){
    var g = S(), wk = weekKey();
    if(!g.weekKey){
      g.weekKey = wk;                 /* 首启/旧档：标记本周，不立即传代 */
      g.generationStart = QZD.stateIO.todayStr();
      QZD.stateIO.save();
      return { ok:false, reason:'本周已标记' };
    }
    if(g.weekKey === wk) return { ok:false, reason:'本周已传代' };
    return resetForNewGen();
  }

  /* ========== 11-19 质子妃 / 迎回（P3） ==========
     质子状态只存 regime.hostages（consort id + 掳走日期），不动 consort schema；
     好感/记忆/称呼全保留，只是暂不可召幸。迎回消耗名额 + 资源。 */

  function hostageIds(){
    var g = S();
    return (g.hostages || []).map(function(h){ return typeof h === 'string' ? h : (h && h.id); }).filter(Boolean);
  }
  function isHostage(id){
    return hostageIds().indexOf(id) >= 0;
  }
  /* 当前亡国次数对应的"可掳最高位分索引" */
  function maxHostageRank(){
    var g = S(), table = R.HOSTAGE_RANK_BY_FALL || [1,3,5];
    var fc = Math.max(1, g.fallCount || 1);
    return table[Math.min(fc, table.length) - 1];
  }
  /* 掳一位质子：选"位分≤上限、非质子、未孕"里位分最低、好感最低者；保底留 1 位。
     亡国与每周和亲都走这里，叙事由调用方给（和亲 vs 战败）。 */
  function takeHostage(){
    var g = S(), cs = QZD.state.consorts || [];
    var minKeep = R.HOSTAGE_KEEP_MIN || 1;
    var available = cs.filter(function(c){
      return c && !isHostage(c.id) && !c.pregnant;
    });
    if(available.length <= minKeep) return { ok:false, reason:'保底留 1 位妃子，不再掳' };
    var maxRank = maxHostageRank();
    var rankOf = (QZD.harem && QZD.harem.rankOf) || function(c){ return c.rank || 0; };
    var cand = available.filter(function(c){ return rankOf(c) <= maxRank; });
    if(!cand.length) return { ok:false, reason:'无可掳的低位妃' };
    /* 位分升序、好感升序——最不起眼、最不牵挂的先 */
    cand.sort(function(a,b){
      var ra = rankOf(a), rb = rankOf(b);
      if(ra !== rb) return ra - rb;
      return (a.favor||0) - (b.favor||0);
    });
    var victim = cand[0];
    g.hostages = g.hostages || [];
    g.hostages.push({ id:victim.id, at:Date.now(), gen:g.generation });
    var tpl = R.HOSTAGE_LOG || '{name}自请赴藩。';
    var text = tpl.replace('{name}', victim.name);
    try { QZD.stateIO.pushLog('regime', text); } catch(e){}
    try { QZD.ui.toast((R.HOSTAGE_TOAST || '{name}为质').replace('{name}', victim.name)); } catch(e){}
    QZD.stateIO.save();
    return { ok:true, consort:victim, text:text, hostageCount:g.hostages.length };
  }

  /* 迎回一位质子：需名额 + 资源；清除标记、好感+X、触发专属叙事 */
  function rescue(id){
    var g = S(), idx = -1;
    (g.hostages || []).forEach(function(h, i){
      var hid = typeof h === 'string' ? h : (h && h.id);
      if(hid === id) idx = i;
    });
    if(idx < 0) return { ok:false, error:'此妃不在质子名单' };
    if((g.hostageSlots || 0) < 1) return { ok:false, error:'迎回名额不足（晋阶可获得）' };
    var c = null, cs = QZD.state.consorts || [];
    for(var i = 0; i < cs.length; i++) if(cs[i] && cs[i].id === id){ c = cs[i]; break; }
    if(!c) return { ok:false, error:'妃子数据不存在' };
    var rankOf = (QZD.harem && QZD.harem.rankOf) || function(x){ return x.rank || 0; };
    var rk = Math.max(0, Math.min(rankOf(c), 5));
    var cost = ((R.RESCUE_COST || [])[rk]) || { jinQian:150, guoJin:25 };
    var res = QZD.state.resources;
    if(res.jinQian + 1e-9 < cost.jinQian) return { ok:false, error:'金钱不足（需 ' + cost.jinQian + '）' };
    if(res.guoJin + 1e-9 < cost.guoJin) return { ok:false, error:'国力不足（需 ' + cost.guoJin + '）' };
    /* 扣费 + 清标记 + 名额 -1 + 好感 +X */
    QZD.resources.remove({ jinQian:cost.jinQian, guoJin:cost.guoJin });
    g.hostages.splice(idx, 1);
    g.hostageSlots -= 1;
    c.favor = (c.favor || 0) + (R.RESCUE_FAVOR || 10);
    var text = (R.RESCUE_LOG || '{name}迎归。').replace('{name}', c.name);
    try { QZD.stateIO.pushLog('regime', text); } catch(e){}
    try { QZD.ui.toast((R.RESCUE_TOAST || '{name}迎归').replace('{name}', c.name)); } catch(e){}
    QZD.stateIO.save();
    return { ok:true, consort:c, cost:cost, favor:R.RESCUE_FAVOR || 10, text:text, slotsLeft:g.hostageSlots };
  }

  /* 只读：质子名单（含 consort 详情，供 UI 渲染） */
  function hostageList(){
    var cs = QZD.state.consorts || [], out = [];
    hostageIds().forEach(function(id){
      for(var i = 0; i < cs.length; i++){
        if(cs[i] && cs[i].id === id){ out.push(cs[i]); break; }
      }
    });
    return out;
  }

  /* 只读：当前帝阶信息 */
  function rankInfo(){
    var g = S(), rk = rankDef(g.rank);
    var next = g.rank < RANKS.length ? RANKS[g.rank] : null;
    return {
      generation: g.generation,
      rank: g.rank,
      rankId: rk.id,
      rankName: rk.name,
      focusMin: g.focusMin,
      need: next ? next.min : rk.min,
      nextName: next ? next.name : null,
      slots: g.hostageSlots,
      fallCount: g.fallCount,
      bestRank: g.bestRank
    };
  }

  /* 顶栏文案：帝号 + 进度 + 可迎回名额 */
  function topbarText(){
    var i = rankInfo();
    var prog = i.nextName
      ? (Math.round(i.focusMin) + '/' + i.need)
      : ('圆满 · ' + Math.round(i.focusMin) + '分');
    return '第' + i.generation + '代 · ' + i.rankName + ' · 专注 ' + prog + ' · 可迎回 ' + i.slots;
  }

  QZD.regime = {
    S: S,
    rankOf: rankOf,
    rankDef: rankDef,
    addFocus: addFocus,
    onFall: onFall,
    resetForNewGen: resetForNewGen,
    checkGeneration: checkGeneration,
    edicts: edicts, setEdict: setEdict, weekStats: weekStats,
    weekKey: weekKey,
    epitaph: epitaph,
    chronicle: function(){ return (QZD.state.chronicle || []).slice(); },
    takeHostage: takeHostage,
    isHostage: isHostage,
    hostageIds: hostageIds,
    hostageList: hostageList,
    maxHostageRank: maxHostageRank,
    rescue: rescue,
    rankInfo: rankInfo,
    topbarText: topbarText
  };
})();
