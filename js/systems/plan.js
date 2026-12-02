/* ============================================================
   systems/plan.js · 本周三事 + 专注进展流水
   - 本周三事：每周一自动换页，最多 3 条，可勾完成
   - 进展流水：每次专注收工顺手记一句「这次做了什么」，
     供周报「完成事项 / 本周进展」使用
   ============================================================ */
(function(){
  var IO = QZD.stateIO;

  function st(){ return QZD.state; }
  function P(){
    if(!st().plan || typeof st().plan !== 'object') st().plan = {};
    var p = st().plan;
    if(typeof p.weekKey !== 'string') p.weekKey = '';
    if(!Array.isArray(p.goals)) p.goals = [];
    if(!Array.isArray(p.progress)) p.progress = [];
    if(!Array.isArray(p.nextGoals)) p.nextGoals = [];
    return p;
  }
  function ds(d){ return IO.todayStr(d); }
  function mondayOf(d){
    var x = new Date(d.getTime()); x.setHours(0, 0, 0, 0);
    var day = (x.getDay() + 6) % 7;          /* 周一 = 0 */
    x.setDate(x.getDate() - day);
    return x;
  }
  function weekKey(){ return ds(mondayOf(new Date())); }

  /* 12-02 A3 三事滚存：换周时未完成的三事带入本周并标「顺延」，
     最多 2 条（上限防负债感），顺延超过 2 周的自动放弃。
     若上周预留了「下周三事」则优先用它。 */
  var CARRY_MAX = 2, CARRY_WEEKS_MAX = 2;
  function ensureWeek(){
    var p = P(), wk = weekKey();
    if(p.weekKey !== wk){
      /* 三事弧：旧周若有未竟，先把它写成故事，再换本周簿子 */
      var undone = (p.goals || []).filter(function(g){
        return g && !g.done && g.text;
      }).map(function(g){ return String(g.text).slice(0, 40); });
      if(undone.length && QZD.emperorStory && QZD.emperorStory.noteGoal){
        QZD.emperorStory.noteGoal('rollover', { week:p.weekKey, undone:undone });
      }
      p.weekKey = wk;
      if(p.nextGoals.length){
        p.goals = p.nextGoals.map(function(t, i){
          return { id: 'wg' + Date.now().toString(36) + i, text: String(t).slice(0, 60), done: false };
        });
        p.nextGoals = [];
      }else{
        /* 从旧目标里挑未完成的，带 rolled 周数；超上限丢弃 */
        var carry = (p.goals || []).filter(function(g){
          return g && !g.done && g.text;
        }).slice(0, CARRY_MAX).map(function(g){
          var weeks = (g.rolledWeeks || 0) + 1;
          return {
            id: 'wg' + Date.now().toString(36) + Math.random().toString(36).slice(2,5),
            text: String(g.text).slice(0, 60),
            done: false, rolled: true, rolledWeeks: weeks, from: g.id
          };
        }).filter(function(g){ return g.rolledWeeks <= CARRY_WEEKS_MAX; });
        p.goals = carry;
      }
      IO.save();
    }
    return p;
  }

  function goals(){ return ensureWeek().goals; }

  function setGoals(texts){
    var p = ensureWeek();
    var list = (texts || []).map(function(t){ return String(t || '').trim(); }).filter(Boolean).slice(0, 3);
    if(!list.length) return { ok: false, error: '至少填写一件事' };
    p.goals = list.map(function(t, i){
      return { id: 'wg' + Date.now().toString(36) + i, text: t.slice(0, 60), done: false };
    });
    IO.save();
    return { ok: true, goals: p.goals };
  }

  /* 预留下周三事：换周时自动接上（周报「采纳建议」用） */
  function setNextGoals(texts){
    var p = P();
    var list = (texts || []).map(function(t){ return String(t || '').trim(); }).filter(Boolean).slice(0, 3);
    if(!list.length) return { ok: false, error: '没有可采纳的建议' };
    p.nextGoals = list;
    IO.save();
    return { ok: true, goals: list };
  }
  function nextGoals(){ return P().nextGoals.slice(); }

  function clearGoals(){
    var p = ensureWeek();
    p.goals = [];
    IO.save();
    return { ok: true };
  }

  function toggleGoal(id){
    var p = ensureWeek();
    for(var i = 0; i < p.goals.length; i++){
      if(p.goals[i].id !== id) continue;
      p.goals[i].done = !p.goals[i].done;
      if(p.goals[i].done && QZD.emperorStory && QZD.emperorStory.noteGoal){
        var doneCount = p.goals.filter(function(g){ return g && g.done; }).length;
        QZD.emperorStory.noteGoal('done', {
          week:p.weekKey, goal:p.goals[i].text,
          doneCount:doneCount, total:p.goals.length
        });
      }
      IO.save();
      return { ok: true, goal: p.goals[i] };
    }
    return { ok: false, error: '目标不存在' };
  }

  /* 11-21 升级4：三事关联千秋大计节点（null=取消关联） */
  function setGoalNode(id, nodeId){
    var p = ensureWeek();
    for(var i = 0; i < p.goals.length; i++){
      if(p.goals[i].id !== id) continue;
      p.goals[i].goalNodeId = nodeId || null;
      IO.save();
      return { ok: true, goal: p.goals[i] };
    }
    return { ok: false, error: '目标不存在' };
  }

  /* 记一条专注进展（专注收工后调用） */
  function addProgress(o){
    o = o || {};
    var text = String(o.text || '').trim().slice(0, 200);
    if(!text) return { ok: false, error: '请填写本次进展' };
    var p = P();
    p.progress.push({
      at: Date.now(),
      text: text,
      minutes: Math.round((Number(o.minutes) || 0) * 10) / 10,
      memorialId: o.memorialId || null,
      subjectId: o.subjectId || null,
      title: String(o.title || '').slice(0, 60),
      /* 11-21 串线：这条进展挂到哪件本周三事（目标→记录→周报对账） */
      goalId: o.goalId || null
    });
    while(p.progress.length > 200) p.progress.shift();
    IO.save();
    return { ok: true };
  }

  /* 12-02 收工三问：完成度 / 卡点 / 下一步。
     只做经验沉淀，不挂任何资源或安定度奖励；可跳过。 */
  function wrapups(){
    if(!Array.isArray(P().wrapups)) P().wrapups = [];
    return P().wrapups;
  }
  function addWrapup(o){
    o = o || {};
    var degree = String(o.degree || '').trim().slice(0, 12);
    var block = String(o.block || '').trim().slice(0, 120);
    var next = String(o.next || '').trim().slice(0, 120);
    if(!degree && !block && !next) return { ok:false, skipped:true };
    var rec = {
      at: Date.now(), degree: degree, block: block, next: next,
      minutes: Math.round((Number(o.minutes) || 0) * 10) / 10,
      memorialId: o.memorialId || null, title: String(o.title || '').slice(0, 60),
      companionId: o.companionId || o.consortId || null
    };
    wrapups().push(rec);
    while(wrapups().length > 100) wrapups().shift();
    IO.pushLog('life', '收工三问 · 完成度' + (degree || '未填') +
      ' · 卡点：' + (block || '无') + ' · 下一步：' + (next || '无'));
    /* 三问有她陪着收尾，才进共忆；否则只沉淀为帝王治国格的收束证据 */
    if(rec.companionId && QZD.story && QZD.story.noteShared){
      QZD.story.noteShared('wrapup', { consortId: rec.companionId, degree: degree,
                                       block: block, next: next, title: rec.title });
    }
    if(QZD.emperorStory){
      QZD.emperorStory.onEvent('wrapup', {
        minutes: rec.minutes, degree: degree, memorialId: rec.memorialId
      });
      /* 卡点弧：只有真写下卡住/受阻才推，顺畅的一概不打扰 */
      var stuck = /卡|阻|难|停/.test(degree) || (!/顺/.test(degree) && !!block);
      if(stuck) QZD.emperorStory.onEvent('stuck', {
        degree: degree, block: block || '这里空着',
        next: next || '明日再落第一笔', minutes: rec.minutes
      });
    }
    IO.save();
    return { ok:true, wrapup:rec };
  }
  function recentWrapups(n){
    var k = Math.max(1, Math.min(100, Number(n) || 10));
    return wrapups().slice(-k).reverse();
  }

  /* 最近 n 天进展（新→旧） */
  function recent(days){
    var n = Number(days) || 7;
    var from = Date.now() - n * 86400000;
    return P().progress.filter(function(x){ return x.at >= from; })
      .sort(function(a, b){ return b.at - a.at; });
  }

  /* 11-21 串线：按三事分组的本周进展。返回 { goalId: [progress,...] }，未挂靠的不入组。 */
  function progressByGoal(days){
    var list = recent(days || 7), grouped = {};
    list.forEach(function(x){
      if(!x.goalId) return;
      (grouped[x.goalId] = grouped[x.goalId] || []).push(x);
    });
    return grouped;
  }

  QZD.plan = {
    weekKey: weekKey,
    goals: goals,
    setGoals: setGoals,
    setNextGoals: setNextGoals,
    nextGoals: nextGoals,
    clearGoals: clearGoals,
    toggleGoal: toggleGoal,
    setGoalNode: setGoalNode,
    addProgress: addProgress,
    addWrapup: addWrapup, recentWrapups: recentWrapups,
    progress: function(){ return P().progress; },
    recent: recent,
    progressByGoal: progressByGoal
  };
})();
