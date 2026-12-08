/* ============================================================
   systems/versions.js · 12-03 奏折版本化（封稿 + 开下一版）
   - 封稿 = 办结时记一个版本：开始时刻、封稿时刻、专注分钟、成果一句话
   - 开下一版 = 从已办结折派生新折（versionOf 链），旧折只读
   - 目的：给"反复改"装闸门——不封稿不许开下一版；写不出理由不许动笔
   - 不改现有状态机（daipi/pizhong/gezhi/banjie），只加字段与新折
   ============================================================ */
(function(){
  var Q = QZD;
  function state(){ return Q.state; }
  function list(){ return state().memorials || (state().memorials = []); }
  function find(id){
    var l = list();
    for(var i=0;i<l.length;i++) if(l[i].id === id) return l[i];
    return null;
  }

  /* 真实第一次动手时刻：focusLog 里该折最早的 start；没有则退回 createdAt */
  function firstWorkAt(m){
    var logs = (state().study && state().study.focusLog) || [];
    var best = 0;
    for(var i=0;i<logs.length;i++){
      if(!logs[i] || logs[i].memorialId !== m.id) continue;
      var s = Number(logs[i].start) || 0;
      if(s && (!best || s < best)) best = s;
    }
    return best || Number(m.createdAt) || Date.now();
  }

  /* 封稿：由 finish 调用，把这一版记进 m.versions[]
     result 一句话由调用方传入（成果摘要），缺省用标题 */
  function seal(m, resultText){
    if(!m) return null;
    if(!Array.isArray(m.versions)) m.versions = [];
    /* 旧折（版本化之前建的）没有 version 字段，封稿时补 1 */
    if(!Number(m.version)) m.version = 1;
    var startAt = firstWorkAt(m);
    var sealedAt = Number(m.finishedAt) || Date.now();
    var v = {
      version: Number(m.version) || 1,
      startAt: startAt,
      sealedAt: sealedAt,
      minutes: Math.round(Number(m.focusMin) || 0),
      sessions: Number(m.sessions) || 0,
      result: String(resultText || m.title || '').trim().slice(0, 80),
      reason: String(m.versionReason || '').trim().slice(0, 120)
    };
    m.versions.push(v);
    return v;
  }

  /* 开下一版：从已办结折派生新折，旧折只读。
     reason 必填——写不出为什么改，就不许开。 */
  function nextVersion(id, reason){
    var m = find(id);
    if(!m) return { ok:false, error:'奏折不存在' };
    if(m.status !== 'banjie') return { ok:false, error:'先封稿办结，才能开下一版' };
    reason = String(reason||'').trim();
    if(reason.length < 4) return { ok:false, error:'写清楚为什么要改（至少4个字），这是开新版的闸门' };
    /* 已经从这折开过下一版 → 不允许重复开（避免分叉） */
    var l = list();
    for(var i=0;i<l.length;i++){
      if(l[i].versionOf === m.id) return { ok:false, error:'已开过下一版，请到那一版继续' };
    }
    var now = Date.now();
    var vnum = (Number(m.version) || 1) + 1;
    var fresh = {
      id: 'm' + now.toString(36) + Math.floor(Math.random()*10000).toString(36),
      title: m.title,
      note: m.note || '',
      tag: m.tag, priority: m.priority,
      subjectId: m.subjectId || null,
      goalId: m.goalId || null,
      dueAt: m.dueAt || null,
      status: 'daipi',
      createdAt: now, updatedAt: now, finishedAt: null,
      subtasks: [], focusMin: 0, sessions: 0,
      version: vnum,
      versionOf: m.id,
      versionReason: reason,
      versions: []
    };
    l.push(fresh);
    if(Q.stateIO && Q.stateIO.pushLog)
      Q.stateIO.pushLog('memorial', '开第 ' + vnum + ' 版 · ' + m.title + ' · 理由：' + reason);
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return { ok:true, memorial:fresh, from:m };
  }

  /* 版本链：从根折顺 versionOf 找到全部，按 version 排序 */
  function chainOf(id){
    var m = find(id);
    if(!m) return [];
    var root = m;
    var guard = 0;
    while(root.versionOf && guard++ < 50){
      var p = find(root.versionOf);
      if(!p) break;
      root = p;
    }
    var l = list();
    var chain = l.filter(function(x){
      if(x === root) return true;
      var cur = x, g = 0;
      while(cur && cur.versionOf && g++ < 50){
        if(cur.versionOf === root.id) return true;
        cur = find(cur.versionOf);
      }
      return false;
    });
    chain.sort(function(a,b){ return (Number(a.version)||1) - (Number(b.version)||1); });
    return chain;
  }

  /* 旧版只读判定 */
  function isSealed(m){
    return !!(m && (m.status === 'banjie' || (m.versions && m.versions.length)));
  }

  /* 当前版的投入概览（给卡片显示，取代只看小目标的进度条）：
     version 第几版 / minutes 已专注分钟 / days 从动手到封稿(或现在)跨几天 / sealed 是否已封稿 */
  function investOf(m){
    if(!m) return { version:1, minutes:0, days:0, sealed:false };
    var vs = Array.isArray(m.versions) ? m.versions : [];
    var sealed = isSealed(m);
    var start = firstWorkAt(m);
    var end = sealed ? (Number(m.finishedAt) || Date.now()) : Date.now();
    /* 未封稿时从第一次动手算起；没动过手则 0 天 */
    var days = start && end ? Math.max(0, Math.floor((end - start) / 86400000)) : 0;
    return {
      version: Number(m.version) || 1,
      minutes: Math.round(Number(m.focusMin) || 0),
      sessions: Number(m.sessions) || 0,
      days: days,
      sealed: sealed,
      versions: vs.length
    };
  }

  Q.versions = {
    seal: seal, nextVersion: nextVersion, chainOf: chainOf,
    firstWorkAt: firstWorkAt, isSealed: isSealed, investOf: investOf, find: find
  };
})();
