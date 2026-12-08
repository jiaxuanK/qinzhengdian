/* ============================================================
   systems/treasury.js · 珍宝阁：购买 / 持有 / 赏赐
   物品可作用于：妃嫔（容貌/体质/才情/喜爱/宠爱）、
                 臣子（用兵/理政/文采）、帝王（四维）
   ============================================================ */
(function(){
  var CFG = QZD.config;

  function inv(){
    if(!QZD.state.items || typeof QZD.state.items !== 'object' || Array.isArray(QZD.state.items)){
      QZD.state.items = {};
    }
    return QZD.state.items;
  }

  /* 12-06：list 含特殊物品（还魂丹），供 itemById/buy 用；珍宝阁12格地图仍只读 CFG.ITEMS */
  function list(){ return (CFG.ITEMS || []).concat(CFG.SPECIAL || []); }

  function itemById(id){
    var arr = list();
    for(var i = 0; i < arr.length; i++){
      if(arr[i].id === id) return arr[i];
    }
    return null;
  }

  function count(id){ return inv()[id] || 0; }

  /* 未达成当日学习目标时，珍宝价格按倍率上浮 */
  function priceOf(item){
    return Math.round(item.price * (QZD.study ? QZD.study.multiplier() : 1));
  }

  function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }

  /* ---------- 属性归属：谁有这个属性，就能赏给谁 ----------
     不按 item.target 死板配对，按「对象是否有该属性」判定：
     妃嫔有 容貌/体质/才情/喜爱/宠爱；大臣有 用兵/理政/文采；帝王有 四维。 */
  var ATTR_KIND = {
    yan:'consort', ti:'consort', cai:'consort', favor:'consort', dote:'consort',
    war:'minister', gov:'minister', lit:'minister',
    ningShen:'emperor', yuLue:'emperor', mingDe:'emperor', renXin:'emperor'
  };

  function kindOf(attr){ return ATTR_KIND[attr] || null; }

  /* 该物品能赏给谁：返回 [{kind, id, name, sub}]，按「有这个属性」筛选 */
  function receiversOf(item){
    var kind = kindOf(item.attr), out = [];
    if(kind === 'emperor'){
      out.push({ kind:'emperor', id:'', name:'朕（陛下）',
        sub: labelOf(item) + ' ' + ((QZD.state.emperor || {})[item.attr] || 0) +
             ' / ' + QZD.formulas.emperorMax() });
    }else if(kind === 'consort'){
      QZD.harem.list().forEach(function(c){
        out.push({ kind:'consort', id:c.id, name:c.name,
          sub: (c.age || '?') + '岁 · ' + labelOf(item) + ' ' + (c[item.attr] || 0) });
      });
    }else if(kind === 'minister'){
      QZD.ministers.list().forEach(function(m){
        out.push({ kind:'minister', id:m.id, name:m.name,
          sub: '用兵 ' + (m.war || 0) + ' · 理政 ' + (m.gov || 0) + ' · 文采 ' + (m.lit || 0) });
      });
    }
    return out;
  }

  /* 反向：某类对象能用哪些已购珍宝（角色页「赏赐」入口用） */
  function itemsFor(kind){
    var m = inv();
    return list().filter(function(it){
      return kindOf(it.attr) === kind && (m[it.id] || 0) > 0;
    });
  }

  function labelOf(item){
    var map = {
      yan:'容貌', ti:'体质', cai:'才情', favor:'喜爱', dote:'宠爱',
      war:'用兵', gov:'理政', lit:'文采',
      ningShen:'凝神', yuLue:'御略', mingDe:'明德', renXin:'仁心'
    };
    return map[item.attr] || item.attr;
  }

  function targetName(item, targetId){
    var kind = kindOf(item.attr);
    if(kind === 'emperor') return '陛下';
    if(kind === 'consort'){
      var c = QZD.harem.consortById(targetId);
      return c ? '「' + c.name + '」' : '妃嫔';
    }
    if(kind === 'minister'){
      var m = QZD.ministers.ministerById(targetId);
      return m ? '「' + m.name + '」' : '大臣';
    }
    return '对象';
  }

  /* 应用效果，返回实际增量（封顶后可能为 0）。
     受赏对象由属性归属决定：有这个属性就能受赏。 */
  function apply(item, targetId){
    var amt = item.amount || 0, before = 0, after = 0;
    var kind = kindOf(item.attr);

    if(kind === 'emperor'){
      /* 12-08 双轨：丹药只涨「后天账」，不碰储君血统账；有效值由 syncEmperor 统一刷新。 */
      var C = QZD.state.emperorCultivated ||
        (QZD.state.emperorCultivated = { ningShen:0, yuLue:0, mingDe:0, renXin:0 });
      var cap = (CFG.EMPEROR && CFG.EMPEROR.CULTIVATED_MAX) || 20;
      before = C[item.attr] || 0;
      C[item.attr] = clamp(before + amt, 0, cap);
      after = C[item.attr];
      QZD.formulas.syncEmperor();
      /* 成长轨迹只记「真正涨了」的点：封顶无效不记，避免曲线原地打转。
         旧档首次服丹也从当前值起画，历史不追溯。 */
      if(after > before && Array.isArray(QZD.state.emperorGrowth)){
        QZD.state.emperorGrowth.push({ ts: Date.now(), key: item.attr, v: after });
        if(QZD.state.emperorGrowth.length > 200) QZD.state.emperorGrowth.shift();
      }
    }else if(kind === 'consort'){
      var c = QZD.harem.consortById(targetId);
      if(!c) return { ok: false, error: '妃嫔不在后宫' };
      var hi;
      if(item.attr === 'favor') hi = (QZD.harem && QZD.harem.favorMaxOf)
        ? QZD.harem.favorMaxOf(c) : ((CFG.FAVOR && CFG.FAVOR.MAX) || 100);
      else if(item.attr === 'dote') hi = (QZD.harem && QZD.harem.doteMaxOf)
        ? QZD.harem.doteMaxOf(c) : ((CFG.DOTE && CFG.DOTE.MAX) || 100);
      else hi = (CFG.XUANXIU && CFG.XUANXIU.ATTR_MAX) || 120;
      before = c[item.attr] || 0;
      c[item.attr] = clamp(before + amt, 0, hi);
      after = c[item.attr];
    }else if(kind === 'minister'){
      var m = QZD.ministers.ministerById(targetId);
      if(!m) return { ok: false, error: '大臣不在朝中' };
      before = m[item.attr] || 0;
      m[item.attr] = clamp(before + amt, 0, 120);
      after = m[item.attr];
    }else{
      return { ok: false, error: '此物无对应属性' };
    }
    return { ok: true, delta: after - before, value: after };
  }

  function buy(id){
    var item = itemById(id);
    if(!item) return { ok: false, error: '物品不存在' };
    var price = priceOf(item);
    var money = QZD.state.resources.jinQian || 0;
    if(money + 1e-9 < price) return { ok: false, error: '金钱不足（需 ' + price + '）' };

    /* 12-06 手动消费保护：留足明日自动政务的钱 */
    var paid = QZD.resources.spendManual({ jinQian: price });
    if(!paid.ok) return { ok:false, error:paid.error };
    var m = inv();
    m[id] = (m[id] || 0) + 1;
    QZD.stateIO.pushLog('treasury', '购得「' + item.name + '」 · 耗金钱 ' + price);
    QZD.stateIO.save();
    return { ok: true, item: item, price: price, count: m[id] };
  }

  function use(id, targetId){
    var item = itemById(id);
    if(!item) return { ok: false, error: '物品不存在' };
    var m = inv();
    if((m[id] || 0) < 1) return { ok: false, error: '此物已用尽' };

    /* 帝王四维类：无需选人，直接自服 */
    if(kindOf(item.attr) === 'emperor') targetId = null;

    var r = apply(item, targetId);
    if(!r.ok) return r;

    m[id] = (m[id] || 0) - 1;
    if(m[id] <= 0) delete m[id];

    QZD.stateIO.pushLog('treasury', '赏「' + item.name + '」予' + targetName(item, targetId) +
      ' · ' + labelOf(item) + ' +' + r.delta);
    QZD.stateIO.save();
    return { ok: true, item: item, delta: r.delta, value: r.value, target: targetName(item, targetId) };
  }

  /* 12-06 M7 还魂丹：只对忠烈祠殒身名臣用——折半属性复起回朝，每人只可复活一次。
     不走 apply()（那是加属性的）；消耗库存 + 从 hall 移除 + push 回 ministers。 */
  function revive(hallId){
    if(!QZD.ministers || !QZD.ministers.list) return { ok:false, error:'名臣系统未就绪' };
    var hall = (QZD.state && QZD.state.hall) || [];
    var idx = -1;
    for(var i=0;i<hall.length;i++) if(hall[i].id === hallId){ idx = i; break; }
    if(idx < 0) return { ok:false, error:'忠烈祠中无此人' };
    var h = hall[idx];
    if(h.revived) return { ok:false, error:'此人已经复活过，不可再复起' };
    var m = inv();
    if((m.huansheng_dan || 0) < 1) return { ok:false, error:'还魂丹已用尽' };
    var F = (QZD.config.MINISTER && QZD.config.MINISTER.FALL) || {};
    var ratio = F.REVIVE_RATIO || 0.5;
    /* 属性折半：hall 里存的是信阶/出身，三维在 legacy 里只有皇子折半值——
       用 legacy*2 还原近似原三维（皇子），科举则按入朝基准 60 折半；取下限防0。 */
    var base = (h.fromPrince && h.legacy) ? Math.round(h.legacy / (F.LEGACY_RATIO || 0.5)) : 60;
    var revived = {
      id: h.id, name: h.name,
      war: Math.max(10, Math.round(base * ratio)),
      gov: Math.max(10, Math.round(base * ratio)),
      lit: Math.max(1, Math.round((base / 2) * ratio)),
      trust: Math.round(h.trust || 0), trustDay:'', trustToday:0, deathUsed:0,
      tourLeft: (QZD.config.MINISTER && QZD.config.MINISTER.TOUR_LIMIT) || 8,
      fielded:false, createdAt:Date.now(),
      origin: h.origin || 'exam', fromPrince: !!h.fromPrince, revived: true
    };
    m.huansheng_dan -= 1;
    if(m.huansheng_dan <= 0) delete m.huansheng_dan;
    hall.splice(idx, 1);
    QZD.ministers.list().push(revived);
    QZD.stateIO.pushLog('treasury', '还魂丹 · ' + h.name + ' 复起回朝（属性折半，trust ' + revived.trust + '）');
    QZD.stateIO.save();
    return { ok:true, minister:revived, name:h.name };
  }

  QZD.treasury = {
    list: list,
    itemById: itemById,
    count: count,
    priceOf: priceOf,
    labelOf: labelOf,
    kindOf: kindOf,
    receiversOf: receiversOf,
    itemsFor: itemsFor,
    buy: buy,
    use: use,
    revive: revive
  };
})();
