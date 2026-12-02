/* ============================================================
   systems/hegemony.js · 七雄对手（会成长的敌方国力）
   ------------------------------------------------------------
   每个势力有一个国力值，按性格每日成长；玩家的专注分钟削当前目标所属国国力
   （只在在线勤政时削，守"收益绑在线勤政"铁律）。国力越高，其属城反扑越凶。
   确定性、无随机——"对手"体现在持续增长的压力与反扑意志，不是赌博。
   ============================================================ */
(function(){
  var Q = QZD;
  function H(){ return (Q.config.CONQUEST && Q.config.CONQUEST.HEGEMONY) || {}; }
  function rivalsDef(){ return H().RIVALS || []; }

  function ensureH(){
    var s = Q.state;
    if(!s.hegemony || typeof s.hegemony !== 'object' || Array.isArray(s.hegemony)) s.hegemony = {};
    var h = s.hegemony;
    if(!h.power || typeof h.power !== 'object' || Array.isArray(h.power)) h.power = {};
    if(typeof h.lastGrowDate !== 'string') h.lastGrowDate = '';
    return h;
  }

  /* 取势力定义 */
  function rivalOf(id){
    var list = rivalsDef();
    for(var i=0;i<list.length;i++) if(list[i].id === id) return list[i];
    return null;
  }
  /* 城池所属势力 */
  function rivalOfCity(cityId){
    var list = rivalsDef();
    for(var i=0;i<list.length;i++){
      if((list[i].cities || []).indexOf(cityId) >= 0) return list[i];
    }
    return null;
  }
  /* 国力（默认 START） */
  function powerOf(id){
    var h = ensureH();
    if(typeof h.power[id] === 'number') return h.power[id];
    return H().START || 120;
  }
  /* 全部势力当前国力 */
  function all(){
    return rivalsDef().map(function(r){
      return { id:r.id, name:r.name, persona:r.persona, desc:r.desc,
               power:Math.round(powerOf(r.id)), cities:(r.cities || []).length };
    });
  }

  /* 每日成长：各势力按 growMult 增长，封顶 GROW_CAP。同日幂等。 */
  function growDaily(){
    var H_ = H();
    if(!H_.ENABLED) return { skipped:true };
    var h = ensureH();
    var t = QZD.stateIO.todayStr();
    if(h.lastGrowDate === t) return { skipped:true, date:t };
    var base = H_.GROW_PER_DAY || 4, cap = H_.GROW_CAP || 3000;
    var changed = [];
    rivalsDef().forEach(function(r){
      var before = powerOf(r.id);
      var after = Math.min(cap, before + base * (r.growMult || 1));
      h.power[r.id] = after;
      changed.push({ id:r.id, name:r.name, from:Math.round(before), to:Math.round(after) });
    });
    h.lastGrowDate = t;
    try { QZD.stateIO.save(); } catch(e){}
    return { ok:true, date:t, changed:changed };
  }

  /* 专注削敌方国力：按分钟削目标所属国。仅在线调用（由 tick/finish 触发）。
     削到 0 为止，不预支。返回 {ok, rival, before, after, delta}。 */
  function weakenByFocus(cityId, minutes){
    var H_ = H();
    if(!H_.ENABLED) return { skipped:true };
    var r = rivalOfCity(cityId);
    if(!r) return { skipped:true };
    var min = Math.max(0, minutes || 0);
    if(min <= 0) return { skipped:true };
    var per = H_.FOCUS_PER_MIN || 0.5;
    var delta = min * per;
    var before = powerOf(r.id);
    var after = Math.max(0, before - delta);
    ensureH().power[r.id] = after;
    return { ok:true, rival:r.id, name:r.name, before:before, after:after, delta:delta };
  }

  /* 反扑阈值加成：某国国力越高，其属城越容易反扑（阈值上调）。
     返回要加到 REBEL.STABILITY_BELOW 上的数值。 */
  function rebelThresholdBonus(cityId){
    var H_ = H();
    if(!H_.ENABLED) return 0;
    var r = rivalOfCity(cityId);
    if(!r) return 0;
    var per100 = H_.REBEL_THRESHOLD_GAIN || 0.04;
    return (powerOf(r.id) / 100) * per100;   /* 国力 120 → +0.048 */
  }

  var api = {
    rivalOf: rivalOf, rivalOfCity: rivalOfCity, powerOf: powerOf,
    all: all, growDaily: growDaily, weakenByFocus: weakenByFocus,
    rebelThresholdBonus: rebelThresholdBonus, ensure: ensureH
  };
  Q.hegemony = api;
  if(Q.ui) Q.ui.hegemony = api;
})();
