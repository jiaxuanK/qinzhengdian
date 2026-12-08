/* ============================================================
   formulas.js · 全部公式集中地（平衡性只改这里）
   铁律二：任何数值计算必须走这里，禁止散落魔法数字
   ============================================================ */
(function(){
  var P = QZD.config.POMODORO;
  var C = QZD.config.CONQUEST;
  var M = QZD.config.MINISTER;

  function fieldedMinisters(){
    var list = Array.isArray(QZD.state.ministers) ? QZD.state.ministers : [];
    return list.filter(function(m){ return !!(m && m.fielded); });
  }

  QZD.formulas = {
    /* 12-08 帝王四维有效值 = 储君血统初始 + 后天丹药。
       state.emperor 是这个和的镜像（UI 只读它），两条账分开存、这里统一取。 */
    emperorEffective: function(key){
      var s = QZD.state || {};
      var b = (s.emperorBase || {})[key] || 0;
      var c = (s.emperorCultivated || {})[key] || 0;
      return b + c;
    },
    /* 写入两条账之后调用，把 state.emperor 刷成有效值（唯一写入口）。 */
    syncEmperor: function(){
      var s = QZD.state, E = s.emperor || (s.emperor = {});
      ['ningShen','yuLue','mingDe','renXin'].forEach(function(k){
        E[k] = QZD.formulas.emperorEffective(k);
      });
      return E;
    },
    /* 四维有效值上限（血统 9 + 后天 20），给图表刻度与显示用 */
    emperorMax: function(){
      var E = QZD.config.EMPEROR || {};
      return (E.BASE_MAX || 9) + (E.CULTIVATED_MAX || 20);
    },

    /* S2 情感浓度：喜爱 / 宠爱 / 里程碑 / 重逢 合成 0~100，四档。
       只驱动文风与相处方式解锁，不影响任何资源产出。 */
    intimacyOf: function(c){
      var I = QZD.config.INTIMACY || {}, tiers = I.TIERS || [];
      var clamp = function(v){ return Math.max(0, Math.min(100, Number(v) || 0)); };
      var milestone = Math.min(5, Math.max(0, (c && c.milestones) || 0)) / 5 * 100;
      var reunion   = Math.min(5, Math.max(0, (c && c.reunions)   || 0)) / 5 * 100;
      var score = Math.round((I.W_FAVOR || 0.40) * clamp(c && c.favor) +
                            (I.W_DOTE  || 0.30) * clamp(c && c.dote) +
                            (I.W_MILESTONE || 0.20) * milestone +
                            (I.W_REUNION   || 0.10) * reunion);
      score = Math.max(0, Math.min(100, score));
      var idx = 0, t = tiers[0] || { key: 'sheng', name: '生疏', label: '' };
      for(var i = 0; i < tiers.length; i++){
        if(score >= tiers[i].min){ idx = i; t = tiers[i]; }
      }
      return { score: score, index: idx, key: t.key, name: t.name, label: t.label || '' };
    },

    /* 专注产出倍率：凝神每级 +0.7%（原 2%→1%→0.7%）。
       四维上限提到 29（血统9+后天20），0.7%×29 ≈ +20%，与旧版 10 级×2% 持平不膨胀。 */
    focusRate: function(){
      var E = QZD.config.EMPEROR || {};
      var per = (typeof E.NING_PER_LEVEL === 'number') ? E.NING_PER_LEVEL : 0.007;
      return 1 + per * QZD.formulas.emperorEffective('ningShen');
    },

    /* 每分钟产出（含凝神加成） */
    perMinuteGain: function(){
      var rate = this.focusRate();
      return {
        qinZheng: P.OUTPUT_PER_MIN.qinZheng * rate,
        jinQian: P.OUTPUT_PER_MIN.jinQian * rate,
        guoJin: P.OUTPUT_PER_MIN.guoJin * rate
      };
    },

    /* 11-19 越久越赚：单场时长的「有效分钟」＝分段累进积分。
       cum(0-120)=×1，cum(120-240)=×1.2，cum(240+)=×1.5。 */
    cumEffMin: function(min){
      min = Math.max(0, min || 0);
      var tiers = (P.OUTPUT_TIERS && P.OUTPUT_TIERS.length)
        ? P.OUTPUT_TIERS : [{ untilMin: Infinity, mult: 1 }];
      var acc = 0, prev = 0;
      for(var i = 0; i < tiers.length; i++){
        var hi = Math.min(min, tiers[i].untilMin);
        if(hi > prev) acc += (hi - prev) * tiers[i].mult;
        if(min <= tiers[i].untilMin) break;
        prev = tiers[i].untilMin;
      }
      return acc;
    },
    /* 有效分钟 → 实际分钟（cumEffMin 的分段逆，供 minutesFromGain 用） */
    minFromEffMin: function(eff){
      eff = Math.max(0, eff || 0);
      var tiers = (P.OUTPUT_TIERS && P.OUTPUT_TIERS.length)
        ? P.OUTPUT_TIERS : [{ untilMin: Infinity, mult: 1 }];
      var acc = 0, prev = 0;
      for(var i = 0; i < tiers.length; i++){
        var span = (tiers[i].untilMin - prev) * tiers[i].mult;
        if(eff <= acc + span) return prev + (eff - acc) / tiers[i].mult;
        acc += span; prev = tiers[i].untilMin;
      }
      return prev + (eff - acc) / (tiers[tiers.length - 1].mult || 1);
    },

    /* 指定分钟数的产出（累积语义：从 0 到 min 的总收益，含分段累进）。
       before 可选：传入时返回 [before, before+min] 区间的增量收益。 */
    gainForMinutes: function(min, before){
      var g = this.perMinuteGain();
      var k = Math.max(0, min || 0), b = Math.max(0, before || 0);
      var eff = this.cumEffMin(b + k) - this.cumEffMin(b);
      return { qinZheng: g.qinZheng * eff, jinQian: g.jinQian * eff, guoJin: g.guoJin * eff };
    },

    /* 由已产出的勤政值反推已专注分钟数（分段逆，累进下也准确） */
    minutesFromGain: function(gained){
      var per = this.perMinuteGain().qinZheng;
      if(!per) return 0;
      return Math.max(0, this.minFromEffMin((gained || 0) / per));
    },

    /* ---------- M2 征伐 ---------- */

    /* 11-29 名臣今日有效值：当日国势权重作用于 war/gov，让三席有取舍。
       effective 不存在（旧桩/旧档）时回退基础三维，保证兼容。 */
    ministerEffective: function(m){
      if(QZD.ministers && QZD.ministers.effective) return QZD.ministers.effective(m);
      return { war:m.war || 0, gov:m.gov || 0, lit:m.lit || 0 };
    },

    /* 上阵名臣带来的战力加成（按今日有效用兵） */
    ministerWarBonus: function(){
      var sum = 0;
      fieldedMinisters().forEach(function(m){ sum += (this.ministerEffective(m).war || 0); }, this);
      return sum * M.WAR_PER_POINT;
    },

    /* 上阵名臣带来的贡赋倍率（按今日有效理政，叠乘营造加成） */
    tributeMultiplier: function(){
      var sum = 0;
      fieldedMinisters().forEach(function(m){ sum += (this.ministerEffective(m).gov || 0); }, this);
      return (1 + sum * M.GOV_PER_POINT) *
        (1 + this.worksTributeBonus());
    },

    /* 文采换算的一次性入朝声望 */
    litShengWang: function(lit){
      return Math.floor((lit || 0) / M.LIT_PER_SHENGWANG);
    },

    /* ---------- M4 后宫 ---------- */

    /* 受孕率 = 体质系数 + 仁心（血统+后天有效值）×0.17%/级，封顶由 HAREM 配置。
       12-08 统一缩放：满级29 ≈ +4.9%，与旧版满级10×0.5%=+5% 持平。 */
    conceptionRate: function(ti){
      var H = QZD.config.HAREM;
      var rate = (ti || 0) / 100 * H.TI_BASE +
        QZD.formulas.emperorEffective('renXin') * H.RENXIN_PER_LEVEL;
      return Math.min(H.CONCEPTION_CAP, Math.max(0, rate));
    },

    /* 皇子属性：帝父对应维度（有效值 0–29）×系数 与生母属性取均值，再浮动 ±10。
       12-08 系数 10→5→3.5：统一缩放后满级皇子约 93，与旧版满级10的92.5持平；
       不顶格、母妃仍占约三成权重，与凝神/仁心的每级收益口径一致。 */
    princeAttr: function(emperorLevel, motherStat){
      var P = QZD.config.PRINCE;
      var per = (typeof P.ATTR_PER_EMPEROR === 'number') ? P.ATTR_PER_EMPEROR : 10;
      var base = ((emperorLevel || 0) * per + (motherStat || 0)) / 2;
      var roll = base + (Math.random() * 2 - 1) * P.VARIANCE;
      return Math.max(P.ATTR_MIN, Math.min(P.ATTR_MAX, Math.round(roll)));
    },

    /* 皇子累计培养投入：第 i 次（从 0 起）花费 TRAIN_COST + i×TRAIN_STEP。
       培养 n 次的总投入 = n×TRAIN_COST + TRAIN_STEP×n×(n-1)/2。
       致仕返还按此投入 × RETIRE_REFUND_RATIO，避免只看次数的失真。 */
    princeTrainInvested: function(trainCount){
      var P = QZD.config.PRINCE;
      var n = Math.max(0, Math.floor(Number(trainCount) || 0));
      var step = Number(P.TRAIN_STEP) || 0;
      return n * (Number(P.TRAIN_COST) || 0) + step * n * (n - 1) / 2;
    },

    /* 战力 = (国力 + 名臣战力加成) × (1 + 营造战力加成) × (1 + 当日征伐 BUFF) */
    combatPower: function(){
      var buff = QZD.checkin ? QZD.checkin.buffValue() : 0;
      return ((QZD.state.resources.guoJin || 0) + this.ministerWarBonus()) *
        (1 + this.worksPowerBonus()) * (1 + buff);
    },

    /* 出征军费（国力）
       12-06：坚城（守备≥500）享折扣——坚城单价本就高，再叠全额军费会永远打不动；
       折扣让坚城"重但可攒"，普通城仍是全额（有攻克重量）。 */
    marchCost: function(city){
      var def = city.defense || 0;
      var siege = (C.SIEGE || {});
      var mult = (def >= (siege.HARD_DEFENSE || 500)) ? (siege.HARD_COST_MULT || 0.75) : 1;
      return Math.ceil(def * C.COST_RATIO * mult);
    },

    /* 破城返还国力 */
    captureGuoJin: function(city){
      return Math.floor((city.defense || 0) * C.REWARD_RATIO);
    },

    /* ---------- M5 内政营造 ---------- */

    /* 各工程当前等级表 */
    worksLevels: function(){
      var w = QZD.state.works;
      return (w && w.levels) ? w.levels : {};
    },

    /* 12-06 祖制等效等级：每点祖制补回被扣的2级上限收益，满级总收益恒定不膨胀。
       后代少升10级（省钱省事）但满级产出与祖制0相同——祖制是"传承的捷径"，不是变弱。 */
    zuZhiBonusLevels: function(){
      var W = QZD.config.WORKS || {}, Z = W.ZUZHI || {};
      if(Z.ENABLED === false) return 0;
      var z = Math.max(0, Math.round((QZD.state && QZD.state.zuZhi) || 0));
      return z * (Z.MAX_LEVEL_COST || 2);
    },

    /* 营造产出（每分钟），按等级线性累加；祖制等效等级计入 */
    worksPerMinute: function(){
      var W = QZD.config.WORKS;
      var levels = this.worksLevels();
      var bonus = this.zuZhiBonusLevels();
      var out = { jinQian: 0, guoJin: 0 };
      W.ITEMS.forEach(function(item){
        var realLv = levels[item.id] || 0;
        if(!realLv) return;                       /* 未建工程不吃祖制加成 */
        var lv = realLv + bonus;
        var e = item.effect || {};
        out.jinQian += (e.jinQianPerMin || 0) * lv;
        out.guoJin += (e.guoJinPerMin || 0) * lv;
      });
      return out;
    },

    /* 营造带来的贡赋加成（分数，如 0.03 = +3%）；祖制等效等级计入 */
    worksTributeBonus: function(){
      var W = QZD.config.WORKS;
      var levels = this.worksLevels();
      var bonus = this.zuZhiBonusLevels();
      var sum = 0;
      W.ITEMS.forEach(function(item){
        var realLv = levels[item.id] || 0;
        if(realLv && item.effect && item.effect.tributePct) sum += item.effect.tributePct * (realLv + bonus);
      });
      return sum;
    },

    /* 营造带来的战力加成（分数）；祖制等效等级计入 */
    worksPowerBonus: function(){
      var W = QZD.config.WORKS;
      var levels = this.worksLevels();
      var bonus = this.zuZhiBonusLevels();
      var sum = 0;
      W.ITEMS.forEach(function(item){
        var realLv = levels[item.id] || 0;
        if(realLv && item.effect && item.effect.powerPct) sum += item.effect.powerPct * (realLv + bonus);
      });
      return sum;
    },

    /* 营造下一级造价：base × (1 + 当前等级 × COST_GROWTH) */
    worksCost: function(item){
      var W = QZD.config.WORKS;
      var lv = this.worksLevels()[item.id] || 0;
      var factor = 1 + lv * W.COST_GROWTH;
      return {
        jinQian: Math.round((item.cost.jinQian || 0) * factor),
        guoJin: Math.round((item.cost.guoJin || 0) * factor)
      };
    }
  };
})();
