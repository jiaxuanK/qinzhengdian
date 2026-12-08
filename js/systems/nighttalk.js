/* ============================================================
   systems/nighttalk.js · 12-04 夜话（三轮深聊）
   ------------------------------------------------------------
   一次夜话固定三轮，五到八分钟，第 3 轮一定收。
   轮次结构：
     1) 她问：今日最费神的一件事 → 你写一句
     2) 她复述（事 + 情绪）+ 只问一个小问题 → 你写一句
     3) 她收束 + 一个两分钟能做的动作

   复用 talk.js 的对象/情绪识别，但不走「下一步怎么走」的口径。
   铁律：
   1) 不给建议、不诊断、不评价对错；
   2) 不承诺「我懂你」「我一直在」；
   3) 只存一句摘要（最近 5 条），不存原文；
   4) 危机词命中 → 立刻停止角色扮演，给求助渠道。
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = (Q.config && Q.config.NIGHTALK) || {};

  function today(){
    return (Q.stateIO && Q.stateIO.todayStr) ? Q.stateIO.todayStr() : new Date().toISOString().slice(0, 10);
  }

  function S(){
    if(!Q.state.nighttalk || typeof Q.state.nighttalk !== 'object' || Array.isArray(Q.state.nighttalk)){
      Q.state.nighttalk = {};
    }
    var s = Q.state.nighttalk;
    if(!Array.isArray(s.mem)) s.mem = [];
    if(typeof s.round !== 'number') s.round = 0;
    if(s.lastDate !== today()){ s.count = 0; }
    return s;
  }

  function enabled(){ return CFG.ENABLED !== false; }

  function personalityOf(c){ return (c && c.personality) || 'wen'; }

  function fmt(t, ctx){
    return String(t || '').replace(/\{(\w+)\}/g, function(m, k){
      return (ctx && ctx[k] !== undefined && ctx[k] !== null) ? String(ctx[k]) : m;
    });
  }

  /* 危机词：命中即停角色扮演。返回命中的词，没命中返回 '' */
  function crisisOf(text){
    var s = String(text || '');
    var list = CFG.CRISIS || [];
    for(var i = 0; i < list.length; i++){
      if(list[i] && s.indexOf(list[i]) >= 0) return list[i];
    }
    return '';
  }

  /* 从一句里取出「事」：取第一个成句的分句，截 18 字。
     不删情绪词——删了反而读不通。 */
  function thingOf(text){
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if(!s) return '';
    var parts = s.split(/[，。！？；、,.!?;\n]/).map(function(x){ return x.trim(); })
                 .filter(function(x){ return x.length >= 4; });
    var t = parts[0] || s;
    return t.slice(0, 18);
  }

  /* 今天还能不能主动邀约（手动点进来不受限） */
  function canInvite(){
    var s = S();
    return s.count < (CFG.MAX_PER_DAY || 1);
  }

  function noteInvite(){
    var s = S();
    s.count = (s.count || 0) + 1;
    s.lastDate = today();
    s.lastAt = Date.now();
  }

  /* 开始一轮夜话：返回开场问句。已经聊到一半则接着上一轮。 */
  function begin(c){
    if(!enabled()) return { ok:false, error:'夜话暂未开放' };
    if(!c) return { ok:false, error:'没有可说话的人' };
    var s = S();
    if(s.round > 0 && s.cid === c.id){
      return { ok:true, resumed:true, round:s.round, open:s.open, first:s.first };
    }
    var p = personalityOf(c);
    s.round = 1;
    s.cid = c.id;
    s.cname = c.name;
    s.open = (CFG.OPEN || {})[p] || '今日最费神的是哪一件事？';
    s.first = '';
    s.emo = '';
    return { ok:true, resumed:false, round:1, open:s.open };
  }

  /* 答一句。返回 { ok, reply, round, done, crisis, action } */
  function answer(c, text){
    if(!enabled()) return { ok:false, error:'夜话暂未开放' };
    var s = S();
    if(s.round !== 1 && s.round !== 2) return { ok:false, error:'这一夜已经说完了' };
    var raw = String(text || '').trim();
    if(!raw) return { ok:false, error:'写一句就好' };
    if(raw.length > (CFG.MAX_LEN || 80)) raw = raw.slice(0, CFG.MAX_LEN || 80);

    /* 危机词：不角色扮演，直接给渠道，本轮结束 */
    var hit = crisisOf(raw);
    if(hit){
      s.round = 0; s.open = ''; s.first = ''; s.emo = '';
      return { ok:true, crisis:true, reply:CFG.CRISIS_REPLY || '',
               round:0, done:true, emo:null, action:'' };
    }

    var p = personalityOf(c);
    var emo = (Q.talk && Q.talk.detect) ? Q.talk.detect(raw) : null;
    var emoLabel = (emo && emo.label) || CFG.EMO_FALLBACK || '说不清的闷';

    if(s.round === 1){
      s.first = raw;
      s.emo = (emo && emo.key) || '';
      var thing = thingOf(raw) || '这件事';
      var reflect = fmt((CFG.REFLECT || {})[p] || '你是说，{thing}。', { thing:thing, emo:emoLabel });
      /* 对象比情绪更具体时，用对象的追问。
         注意 emo 可能为 null（没命中情绪词），这时要单独判对象。 */
      var aboutKey = (emo && emo.about) ||
        ((Q.talk && Q.talk.aboutOf) ? Q.talk.aboutOf(raw) : 'self');
      var byAbout = (CFG.FOLLOW_ABOUT || {})[aboutKey] || '';
      var follow = byAbout ||
        (CFG.FOLLOW || {})[(emo && emo.key) || ''] || CFG.FOLLOW_DEFAULT ||
        '那时候，你最想做什么？';
      s.round = 2;
      s.open = reflect + ' ' + follow;
      return { ok:true, reply:s.open, round:2, done:false, emo:emo, thing:thing, emoLabel:emoLabel };
    }

    /* 第 2 轮：收束 + 动作，写一条摘要 */
    var actions = CFG.ACTIONS || [];
    var action = actions.length
      ? (Q.talk && Q.talk._pick ? Q.talk._pick(actions, 'nt:action') : actions[0])
      : '';
    var close = fmt((CFG.CLOSE || {})[p] || '{action}', { action:action });
    var rec = remember(c, s.first, s.emo);
    s.round = 0; s.open = ''; s.first = ''; s.emo = '';
    return { ok:true, reply:close, round:0, done:true, emo:emo,
             action:action, memory:rec ? rec.text : '' };
  }

  /* 只存摘要：第一条 + 情绪标签，最多 5 条 */
  function remember(c, text, emoKey){
    var s = S();
    var t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if(!t) return null;
    if(s.mem.length && s.mem[s.mem.length - 1].text === t) return s.mem[s.mem.length - 1];
    var rec = { at:Date.now(), cid:(c && c.id) || '', name:(c && c.name) || '',
                text:t, emo:emoKey || '' };
    s.mem.push(rec);
    var max = CFG.MEMORY_MAX || 5;
    if(s.mem.length > max) s.mem = s.mem.slice(-max);
    return rec;
  }

  function memories(){ return S().mem.slice(); }
  function lastMemory(){ var m = S().mem; return m.length ? m[m.length - 1] : null; }

  /* 开场前的一句：接上次夜话，没有就空 */
  function recallLine(){
    var m = lastMemory();
    if(!m) return '';
    return '上次夜话你说：' + m.text;
  }

  function state(c){
    var s = S();
    return {
      enabled: enabled(), canInvite: canInvite(), countToday: s.count || 0,
      round: s.round || 0, inProgress: !!(s.round > 0 && c && s.cid === c.id),
      memories: memories(), lastMemory: lastMemory()
    };
  }

  Q.nighttalk = {
    enabled: enabled, begin: begin, answer: answer, canInvite: canInvite, noteInvite: noteInvite,
    crisisOf: crisisOf, thingOf: thingOf, memories: memories, lastMemory: lastMemory,
    recallLine: recallLine, state: state, fmt: fmt, _S: S
  };
})();
