/* ============================================================
   systems/fisc.js · 每日经营（皇帝的责任感）
   ------------------------------------------------------------
   跨日时按属地规模自动从国库/兵力扣一笔经营成本：
   - 不是惩罚，是确定性的"治国开销"，随属地增长而增；
   - 有下限保护（扣到 FLOOR 即止），绝不见底、不预支；
   - 记录每日收支流水（state.fisc.history），供国势可视化。
   守铁律：不做不可逆惩罚、收益绑在线勤政（离线只结算一次）。
   ============================================================ */
(function(){
  var Q = QZD;
  function C(){ return (Q.config.CONQUEST && Q.config.CONQUEST.UPKEEP) || {}; }

  function ensureFisc(){
    var s = Q.state;
    if(!s.fisc || typeof s.fisc !== 'object' || Array.isArray(s.fisc)) s.fisc = {};
    var f = s.fisc;
    if(!f.history || typeof f.history !== 'object' || Array.isArray(f.history)) f.history = {};
    if(typeof f.lastUpkeepDate !== 'string') f.lastUpkeepDate = '';
    if(!f.last || typeof f.last !== 'object') f.last = null;
    return f;
  }

  /* 计算今日经营开销（纯函数，不改状态）：按属城数量 */
  function quote(cityCount){
    var U = C();
    var n = Math.max(0, cityCount || 0);
    var jin = (U.JIN_BASE || 0) + n * (U.JIN_PER_CITY || 0);
    var guoJin = n * (U.GUOJIN_PER_CITY || 0);
    return { jinQian: jin, guoJin: guoJin };
  }

  /* 跨日结算一次：扣开销、记流水。幂等——同一天只结算一次。
     返回 { skipped? | date, spend:{jinQian,guoJin}, short:bool } */
  function settleDaily(now){
    var U = C();
    if(!U.ENABLED) return { skipped: true };
    var f = ensureFisc();
    var t = QZD.stateIO.todayStr();
    if(f.lastUpkeepDate === t) return { skipped: true, date: t };

    var cities = (Q.state.territories && Q.state.territories.length) || 0;
    var due = quote(cities);
    var r = Q.state.resources || {};
    /* 下限保护：可用额 = 现值 - 下限，最多扣这么多 */
    var availJin = Math.max(0, (r.jinQian || 0) - (U.JIN_FLOOR || 0));
    var availGuo = Math.max(0, (r.guoJin || 0) - (U.GUOJIN_FLOOR || 0));
    var spendJin = Math.min(due.jinQian, availJin);
    var spendGuo = Math.min(due.guoJin, availGuo);
    var short = (spendJin < due.jinQian) || (spendGuo < due.guoJin);

    if(spendJin > 0) Q.resources.remove({ jinQian: spendJin });
    if(spendGuo > 0) Q.resources.remove({ guoJin: spendGuo });

    var rec = { date: t, at: now || Date.now(), cities: cities,
                spendJin: spendJin, spendGuo: spendGuo,
                dueJin: due.jinQian, dueGuo: due.guoJin, short: short };
    f.lastUpkeepDate = t;
    f.last = rec;
    f.history[t] = { spendJin: spendJin, spendGuo: spendGuo, cities: cities, short: short };

    /* 只留最近 60 天流水 */
    var keys = Object.keys(f.history).sort();
    if(keys.length > 60){ keys.slice(0, keys.length - 60).forEach(function(k){ delete f.history[k]; }); }

    try {
      QZD.stateIO.pushLog('fisc',
        '经营国事 · 属城 ' + cities + ' 座 · 耗库银 ' + spendJin + '、国力 ' + spendGuo +
        (short ? '（库银告急，量入为出）' : ''));
    } catch(e){}
    try { QZD.stateIO.save(); } catch(e){}
    return { ok: true, date: t, spend:{ jinQian: spendJin, guoJin: spendGuo },
             due: due, cities: cities, short: short };
  }

  /* 今日经营概览（可视化用）：开销 + 属城贡赋收入 → 净额 */
  function summary(){
    var f = ensureFisc();
    var t = QZD.stateIO.todayStr();
    var cities = (Q.state.territories && Q.state.territories.length) || 0;
    var due = quote(cities);
    /* 属城每分钟贡赋 × 1440 分 = 日收入（近似，供对比） */
    var income = { jinQian: 0, guoJin: 0 };
    if(Q.conquest && Q.conquest.totals){
      var tot = Q.conquest.totals();
      income.jinQian = Math.round((tot.jinQian || 0) * 1440);
      income.guoJin = Math.round((tot.guoJin || 0) * 1440);
    }
    return {
      date: t, cities: cities,
      upkeep: due, income: income,
      net: { jinQian: income.jinQian - due.jinQian, guoJin: income.guoJin - due.guoJin },
      last: f.last
    };
  }

  QZD.fisc = {
    quote: quote, settleDaily: settleDaily, summary: summary,
    ensure: ensureFisc
  };
})();
