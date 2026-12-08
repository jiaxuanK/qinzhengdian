/* ============================================================
   systems/relation.js · 12-04 关系门
   ------------------------------------------------------------
   三道门：g1 她改口（相熟 25）/ g2 她的过去（亲近 50）/ g3 她的选择（相知 75）
   - 跨档只开一场，演完即过；不点就留着，不催不消失；
   - 三选一，选完留下一样东西（称呼 / 口癖），不可逆、不可转移；
   - 「不说」不推进门，保留机会。
   门读的是情感浓度档位，不是数值本身。
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = (Q.config && Q.config.RELATION) || {};

  function gates(){ return CFG.GATES || []; }
  function gateOf(key){
    var list = gates();
    for(var i = 0; i < list.length; i++) if(list[i].key === key) return list[i];
    return null;
  }
  function tierOf(c){
    return (Q.formulas && Q.formulas.intimacyOf) ? (Q.formulas.intimacyOf(c).index || 0) : 0;
  }
  function R(c){
    if(!c) return null;
    if(!c.relation || typeof c.relation !== 'object' || Array.isArray(c.relation)){
      c.relation = { passed:[], seen:{} };
    }
    if(!Array.isArray(c.relation.passed)) c.relation.passed = [];
    if(!c.relation.seen || typeof c.relation.seen !== 'object') c.relation.seen = {};
    return c.relation;
  }

  /* 当前可开的门：档位够、还没过。返回最近的一门（只给一门，不一次堆三场） */
  function available(c){
    if(!c) return null;
    var r = R(c), t = tierOf(c);
    var list = gates();
    for(var i = 0; i < list.length; i++){
      var g = list[i];
      if(r.passed.indexOf(g.key) >= 0) continue;
      if(t < (g.tier || 0)) continue;
      return g;
    }
    return null;
  }

  function passed(c){
    if(!c) return [];
    var r = R(c);
    return gates().filter(function(g){ return r.passed.indexOf(g.key) >= 0; })
                  .map(function(g){ return g.key; });
  }

  function hasPassed(c, key){
    if(!c) return false;
    return R(c).passed.indexOf(key) >= 0;
  }

  /* 取场景：按她的性格，缺则回退 wen */
  function sceneOf(c, gateKey){
    var g = gateOf(gateKey);
    if(!g) return null;
    var p = (c && c.personality) || 'wen';
    var s = (g.scenes || {})[p];
    var used = p;
    if(!s){ s = (g.scenes || {}).wen; used = 'wen'; }
    return s ? { gate:g, scene:s, personality:used } : null;
  }

  /* 演完：记通过 + 落 reward。choice.reward 为 null 时不推进门。 */
  function choose(c, gateKey, choiceId){
    var g = gateOf(gateKey);
    if(!g) return { ok:false, error:'没有这一门' };
    var r = R(c);
    if(r.passed.indexOf(g.key) >= 0) return { ok:false, error:'这一场已经演过了' };
    var pack = sceneOf(c, gateKey);
    if(!pack) return { ok:false, error:'场景缺失' };
    var list = pack.scene.choices || [];
    var ch = null;
    for(var i = 0; i < list.length; i++) if(list[i].id === choiceId) ch = list[i];
    if(!ch) return { ok:false, error:'没有这个选择' };

    /* 「不说」一类：不推进门，保留机会 */
    if(!ch.reward){
      r.seen[g.key] = (r.seen[g.key] || 0) + 1;
      return { ok:true, passed:false, reply:ch.reply, reward:null,
               gate:g, scene:pack.scene };
    }

    r.passed.push(g.key);
    var got = {};
    if(ch.reward.address && !c.address){ c.address = ch.reward.address; got.address = ch.reward.address; }
    if(ch.reward.phrase && !c.phrase){ c.phrase = ch.reward.phrase; got.phrase = ch.reward.phrase; }
    if(ch.reward.pose && !c.storyPose){ c.storyPose = ch.reward.pose; got.pose = ch.reward.pose; }
    r.seen[g.key] = (r.seen[g.key] || 0) + 1;
    return { ok:true, passed:true, reply:ch.reply, reward:got, gate:g, scene:pack.scene };
  }

  /* 她对你的称呼：门一之前只称「陛下」，之后按亲密度给「您 / 你」 */
  function addressOf(c){
    var A = CFG.ADDRESS || {};
    if(!hasPassed(c, 'g1')) return A.before || '陛下';
    return tierOf(c) >= 3 ? (A.deep || '你') : (A.after || '您');
  }

  /* 结算页那句提示：有可开的门才说话 */
  function pendingHint(c){
    var g = available(c);
    return g ? (g.hint || '她似乎有话想说') : '';
  }

  function state(c){
    var g = available(c);
    return {
      available: g ? g.key : '', name: g ? g.name : '',
      passed: passed(c), address: addressOf(c),
      total: gates().length, done: passed(c).length
    };
  }

  Q.relation = {
    gates: gates, gateOf: gateOf, available: available, passed: passed, hasPassed: hasPassed,
    sceneOf: sceneOf, choose: choose, addressOf: addressOf, pendingHint: pendingHint,
    tierOf: tierOf, state: state
  };
})();
