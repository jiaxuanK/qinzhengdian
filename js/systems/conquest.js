/* ============================================================
   systems/conquest.js · M2 宏图征伐 + 属地贡赋
   确定性结算：战力 ≥ 守备即可出征（必胜），出征扣军费
   贡赋按真实时间实时入账，离线补算最多 8 小时
   ============================================================ */
(function(){
  var C = QZD.config.CONQUEST;

  function state(){ return QZD.state; }

  function territories(){
    if(!Array.isArray(QZD.state.territories)) QZD.state.territories = [];
    return QZD.state.territories;
  }

  /* 12-06 代际分卷：当前卷（默认1）；所有城池 = 卷1 CITIES + v2/v3 */
  function currentVolume(){
    var v = (state() && (state().currentVolume || (state().regime && state().regime.currentVolume))) || 1;
    return Math.max(1, Math.min(C.VOLUMES ? C.VOLUMES.MAX : 1, Math.round(v)));
  }
  function allCities(){
    var out = (C.CITIES || []).slice();
    var V = C.VOLUMES || {};
    if(V.v2) out = out.concat(V.v2);
    if(V.v3) out = out.concat(V.v3);
    return out;
  }
  function citiesOfVolume(v){
    var V = C.VOLUMES || {};
    return (v === 1) ? (C.CITIES || []).slice() : ((V['v'+v] || []).slice());
  }
  function cityById(id){
    var all = allCities();
    for(var i = 0; i < all.length; i++){
      if(all[i].id === id) return all[i];
    }
    return null;
  }

  /* 11-29 三策略：取配置，缺省稳攻 */
  function strategyById(id){
    var list = C.STRATEGIES || [];
    for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i];
    for(var j = 0; j < list.length; j++) if(list[j].id === C.DEFAULT_STRATEGY) return list[j];
    return { id:'steady', name:'稳攻', powerMult:0.7, costMult:1, rewardMult:1,
             wearMult:0.5, shengMult:1, wearMinisters:true };
  }

  function territoryOf(id){
    var list = territories();
    for(var i = 0; i < list.length; i++){
      if(list[i].cityId === id) return list[i];
    }
    return null;
  }

  /* 11-29 守军反扑：确定性按时间+国势触发，非随机。
     克城后每 CHECK_HOURS 检查一次，若安定 < STABILITY_BELOW 则失守；
     安定充足时永不反扑——玩家能靠"守好国势"保住领土，这是可控的后果。 */
  function checkRebel(now){
    var R = C.REBEL || {};
    if(!R.ENABLED) return { lost:[] };
    var interval = (R.CHECK_HOURS || 12) * 3600 * 1000;
    var stab = (QZD.state.dynasty && QZD.state.dynasty.stability);
    if(typeof stab !== 'number') stab = (C.REBEL.STABILITY_BELOW || 60) + 1;  /* 无国势数据＝不反扑 */
    var list = territories(), lost = [];
    for(var i = list.length - 1; i >= 0; i--){
      var t = list[i];
      var since = now - (t.rebelAt || t.capturedAt || now);
      if(since < interval) continue;
      t.rebelAt = now;                       /* 本次检查点推进，避免反复判 */
      var city = cityById(t.cityId);
      /* 11-30 七雄：敌方国力越高，其属城反扑阈值越宽松（更容易反扑） */
      var bonus = (QZD.hegemony && QZD.hegemony.rebelThresholdBonus)
        ? QZD.hegemony.rebelThresholdBonus(t.cityId) : 0;
      var threshold = (R.STABILITY_BELOW || 60) + bonus;
      if(stab < threshold){
        list.splice(i, 1);                   /* 失守：从版图移除，停止贡赋 */
        lost.push(city ? city.name : t.cityId);
        QZD.stateIO.pushLog('conquest', '边患 · 「' + (city ? city.name : t.cityId) + '」守军反扑，复失其地' +
          (bonus > 0 ? '（敌国势盛）' : '') + '。');
      }
    }
    if(lost.length) try { QZD.ui.toast('边患告急 · ' + lost.join('、') + ' 复失'); } catch(e){}
    return { lost:lost };
  }

  /* 每秒结算所有属城贡赋；span 超过上限的部分丢弃 */
  function settle(now){
    now = now || Date.now();
    checkRebel(now);                         /* 11-29：反扑检查（低频，内部按小时门槛） */
    var capMs = C.OFFLINE_CAP_HOURS * 3600 * 1000;
    var mult = QZD.formulas.tributeMultiplier();   /* 名臣理政加成 */
    var gained = { jinQian: 0, guoJin: 0 };
    var list = territories();

    /* 属地贡赋只在勤政（专注）期间入账；暂停/停止勤政时只推进时间戳，不产出 */
    if(!QZD.pomodoro || !QZD.pomodoro.isActive()){
      for(var g = 0; g < list.length; g++){ list[g].lastAt = now; }
      return { jinQian: 0, guoJin: 0 };
    }

    for(var i = 0; i < list.length; i++){
      var t = list[i];
      var city = cityById(t.cityId);
      if(!city) continue;
      if(!t.lastAt || t.lastAt > now) t.lastAt = now;

      var span = now - t.lastAt;
      if(span < 1000) continue;              /* 不足 1 秒不推进，避免精度损耗 */

      var eff = Math.min(span, capMs);
      t.lastAt = now;
      gained.jinQian += city.tribute.jinQian * mult * eff / 60000;
      gained.guoJin += city.tribute.guoJin * mult * eff / 60000;
    }

    QZD.resources.add(gained);
    return gained;
  }

  function fmtDec(n){
    return (Math.round((n || 0) * 10) / 10).toFixed(1);
  }

  QZD.conquest = {
    cityById: cityById,
    territoryOf: territoryOf,
    /* 11-29 三策略 + 反扑 */
    strategies: function(){ return (C.STRATEGIES || []).slice(); },
    strategyById: strategyById,
    checkRebel: checkRebel,

    owned: function(id){ return !!territoryOf(id); },

    ownedList: function(){
      return territories().map(function(t){
        return { territory: t, city: cityById(t.cityId) };
      }).filter(function(x){ return !!x.city; });
    },

    /* 当前战力（含当日 BUFF） */
    power: function(){ return QZD.formulas.combatPower(); },

    cost: function(city){ return QZD.formulas.marchCost(city); },

    /* 每分钟贡赋合计（含名臣理政加成） */
    totals: function(){
      var mult = QZD.formulas.tributeMultiplier();
      var out = { jinQian: 0, guoJin: 0 };
      territories().forEach(function(t){
        var city = cityById(t.cityId);
        if(!city) return;
        out.jinQian += city.tribute.jinQian;
        out.guoJin += city.tribute.guoJin;
      });
      out.jinQian *= mult;
      out.guoJin *= mult;
      return out;
    },

    /* 下一座未克城池（按表中顺序） */
    nextTarget: function(){
      /* 12-06 分卷：只把"当前卷"未克城当攻城目标；旧卷城留版图纳贡但不再打 */
      var list = citiesOfVolume(currentVolume());
      for(var i = 0; i < list.length; i++){
        if(!territoryOf(list[i].id)) return list[i];
      }
      return null;
    },
    /* 12-06 分卷查询（供地图/测试用） */
    currentVolume: currentVolume,
    citiesOfVolume: citiesOfVolume,
    allCities: allCities,

    /* 12-06 三役攻坚：收工时对普通城自动推进一役，满3役走 march('steady') 真正打下。
       坚城（defense≥HARD_DEFENSE）不自动——须手动出征上名臣，保住消耗闭环。
       国力不够不推进（不预支/不赤字）；返回 {ok, city, stage, captured, reason}。 */
    advanceSiege: function(minutes){
      var S = C.SIEGE || {};
      if(S.ENABLED === false) return { ok:false, reason:'三役未开启' };
      var min = Math.max(0, Number(minutes) || 0);
      var st = state();
      /* 累计分钟制：每满 MIN_PER_STAGE(180) 分推一役，不满累计留到下次——短场不浪费。
         一场长专注可推多役；国力不够/坚城仍不推进。 */
      var need = S.MIN_PER_STAGE || 180;
      st.siegeMin = Math.max(0, Number(st.siegeMin) || 0) + min;
      var steps = Math.floor(st.siegeMin / need);
      if(steps <= 0) return { ok:false, reason:'攻坚分钟未满', waiting:need - st.siegeMin };
      var stages = [], captured = null;
      for(var k = 0; k < steps; k++){
        var city = this.nextTarget();
        if(!city){ st.siegeMin = 0; break; }
        if((city.defense || 0) >= (S.HARD_DEFENSE || 500)){
          /* 遇到坚城停住：分钟退还，等手动打完再继续 */
          st.siegeMin = Math.max(0, st.siegeMin - need * (steps - k));
          return { ok:false, reason:'坚城须御驾亲征', city:city, hard:true, stages:stages };
        }
        if(!st.siege || typeof st.siege !== 'object' || Array.isArray(st.siege)) st.siege = {};
        var stage = Math.max(0, Math.min(2, Number(st.siege[city.id]) || 0)) + 1;
        st.siegeMin -= need;
        if(stage >= 3){
          var cost = Math.ceil((QZD.formulas.marchCost ? QZD.formulas.marchCost(city) : (city.defense||0) * C.COST_RATIO));
          if((st.resources.guoJin || 0) + 1e-9 < cost){
            /* 国力不足：这一役不推进，分钟退还 */
            st.siegeMin += need;
            return { ok:false, reason:'国力不足，暂按兵不动', city:city, stage:2, cost:cost, stages:stages };
          }
          var r = this.march(city.id, S.FINAL_STRATEGY || 'steady');
          if(!r.ok){ st.siegeMin += need; return { ok:false, reason:r.error, city:city, stage:2, stages:stages }; }
          delete st.siege[city.id];
          stages.push({ city:city, stage:3, captured:true, march:r });
          captured = city;
        }else{
          st.siege[city.id] = stage;
          stages.push({ city:city, stage:stage, captured:false });
        }
      }
      if(QZD.stateIO && QZD.stateIO.save) QZD.stateIO.save();
      return { ok:true, stages:stages, captured:!!captured, stage:stages.length?stages[stages.length-1].stage:0,
               city:stages.length?stages[stages.length-1].city:null, siegeMin:st.siegeMin };
    },

    siegeStage: function(cityId){
      var st = state();
      return (st.siege && typeof st.siege[cityId] === 'number') ? st.siege[cityId] : 0;
    },

    /* 出征可行性：给人看的拒绝理由（按策略算门槛与军费） */
    inspect: function(city, strategyId){
      if(territoryOf(city.id)) return { ok: false, reason: '已归版图' };
      var S = strategyById(strategyId);
      var power = QZD.formulas.combatPower();
      var need = Math.ceil((city.defense || 0) * S.powerMult);
      if(power + 1e-9 < need){
        return { ok: false, reason: S.name + '战力尚缺 ' + Math.ceil(need - power), power: power, need:need };
      }
      var cost = Math.ceil(QZD.formulas.marchCost(city) * S.costMult);
      if(state().resources.guoJin + 1e-9 < cost){
        return { ok: false, reason: '国力不足军费', power: power, cost: cost };
      }
      return { ok: true, power: power, cost: cost, need:need, strategy:S };
    },

    /* 出征：按策略确定性结算（战力够则必胜，只是代价/收益不同） */
    march: function(id, strategyId){
      var city = cityById(id);
      if(!city) return { ok: false, error: '城池不存在' };
      if(territoryOf(id)) return { ok: false, error: '该城已归版图' };
      /* 12-06 M6：坚城须≥1名归心/死节上阵名臣攻坚（堵住"不上名臣更好"的死结） */
      var SG = C.SIEGE || {};
      if((city.defense || 0) >= (SG.HARD_DEFENSE || 500)){
        if(!QZD.ministers || !QZD.ministers.canAssaultHard || !QZD.ministers.canAssaultHard())
          return { ok:false, error:'坚城须至少一名归心/死节名臣上阵' };
      }

      var S = strategyById(strategyId);
      var power = QZD.formulas.combatPower();
      var need = Math.ceil((city.defense || 0) * S.powerMult);
      if(power + 1e-9 < need){
        return { ok: false, error: S.name + '战力不足，尚缺 ' + Math.ceil(need - power) };
      }

      var cost = Math.ceil(QZD.formulas.marchCost(city) * S.costMult);
      if(state().resources.guoJin + 1e-9 < cost){
        return { ok: false, error: '国力不足以支付军费（需 ' + cost + '）' };
      }

      QZD.resources.remove({ guoJin: cost });
      var reward = {
        guoJin: Math.floor(QZD.formulas.captureGuoJin(city) * S.rewardMult),
        shengWang: Math.floor(city.shengWang * S.shengMult)
      };
      QZD.resources.add(reward);

      var now = Date.now();
      territories().push({ cityId: city.id, capturedAt: now, lastAt: now, rebelAt: now });

      QZD.stateIO.pushLog('conquest',
        '御驾亲征 · ' + S.name + '克复「' + city.name + '」 · 国力 +' + reward.guoJin + ' · 声望 +' + reward.shengWang);
      /* 11-19 消耗回路：出征磨损上阵名臣；11-29 按策略倍率，离间不遣名臣 */
      var wear = null;
      if(S.wearMinisters && QZD.ministers && QZD.ministers.wearFromSortie){
        wear = QZD.ministers.wearFromSortie(S.wearMult);
        if(wear && wear.retired && wear.retired.length){
          QZD.stateIO.pushLog('conquest', '沙场老臣致仕：' + wear.retired.join('、') + ' · 上阵位已腾出');
        }
      }
      QZD.stateIO.save();
      return { ok: true, city: city, strategy:S.id, cost: cost, reward: reward,
               power: power, need:need, wear: wear };
    },

    /* 启动补算：页面关闭期间按真实时间补贡赋（封顶 8 小时） */
    restore: function(){
      var gained = settle(Date.now());
      if(gained.jinQian + gained.guoJin > 0){
        QZD.stateIO.pushLog('conquest',
          '属城贡赋入账 · 金钱 +' + fmtDec(gained.jinQian) + ' · 国力 +' + fmtDec(gained.guoJin));
        QZD.stateIO.save();
        return gained;
      }
      return null;
    },

    settle: settle
  };
})();
