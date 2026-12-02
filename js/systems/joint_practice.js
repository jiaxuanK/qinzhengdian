/* ============================================================
   systems/joint_practice.js · 一起练（相处才艺入口改造）
   ------------------------------------------------------------
   12-02 用户：「她不光陪我还一起练习才艺」——才艺入口主语从「她的特长」
   改成「我的成长性爱好」，两人一同练同一件事、一起成长：
   - 我：记次数 + 累计分钟 + 一句成果（日记/画/帖/曲/诗）
   - 她：走 life.addPoints 加对应 skill 点，能升级、涨绑定属性
   - 不给金钱/国力（心的进度，非消耗品）；少量喜爱宠爱由 summon 侧给
   注册 QZD.jointPractice + ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  function C(){ return Q.config.JOINT_PRACTICE || {}; }
  function S(){
    if(!Q.state) return { byHobby:{}, total:0 };
    if(!Q.state.jointPractice || typeof Q.state.jointPractice !== 'object')
      Q.state.jointPractice = { byHobby:{}, total:0 };
    var s = Q.state.jointPractice;
    if(!s.byHobby || typeof s.byHobby !== 'object' || Array.isArray(s.byHobby)) s.byHobby = {};
    if(typeof s.total !== 'number') s.total = 0;
    return s;
  }
  function hobbies(){ return (C().HOBBIES || []).slice(); }
  function types(){ return (C().TYPES || []).slice(); }
  function typeOf(id){
    var ts = types();
    for(var i=0;i<ts.length;i++) if(ts[i].id === id) return ts[i];
    return null;
  }
  function hobbyOf(id){
    var h = hobbies();
    for(var i=0;i<h.length;i++) if(h[i].id === id) return h[i];
    return null;
  }
  /* 依类型选她同练的才艺：优先她已习得的（成长连贯），否则取类型默认首项 */
  function skillForType(typeId, consort){
    var t = typeOf(typeId);
    if(!t || !t.sheSkills || !t.sheSkills.length) return null;
    var owned = (consort && consort.life && consort.life.skills) || {};
    for(var i=0;i<t.sheSkills.length;i++){
      if(owned[t.sheSkills[i]]) return t.sheSkills[i];
    }
    return t.sheSkills[0];
  }
  /* 按类型分组的选项：我选过的爱好排前，组内按配置顺序 */
  function orderedOptions(){
    var picked = (Q.state && Q.state.settings && Array.isArray(Q.state.settings.hobbies))
      ? Q.state.settings.hobbies : [];
    var all = hobbies();
    var sorted = all.slice().sort(function(a,b){
      var pa = picked.indexOf(a.id) >= 0 ? 0 : 1;
      var pb = picked.indexOf(b.id) >= 0 ? 0 : 1;
      return pa - pb;
    });
    /* 打上类型名，供 UI 分组显示 */
    return sorted.map(function(h){
      var t = typeOf(h.type);
      h.typeName = t ? t.name : '其它';
      h.typeDesc = t ? t.desc : '';
      h.typeColor = t ? t.color : '';
      return h;
    });
  }
  /* 类型分组视图：UI 直接遍历 */
  function grouped(){
    var ts = types(), all = hobbies();
    return ts.map(function(t){
      return {
        id:t.id, name:t.name, desc:t.desc, color:t.color,
        items:all.filter(function(h){ return h.type === t.id; })
      };
    });
  }
  /* 完成一次：记我的成果 + 让她的才艺一起涨。
     minutes 可选：不传用配置默认（兼容旧调用），专注收工传实际分钟。 */
  function record(consortId, hobbyId, workText, minutes){
    var h = hobbyOf(hobbyId);
    if(!h) return { ok:false, error:'没有这个练习项目' };
    var c = Q.harem && Q.harem.consortById ? Q.harem.consortById(consortId) : null;
    if(!c) return { ok:false, error:'她不在宫中' };
    var s = S();
    if(!s.byHobby[hobbyId]) s.byHobby[hobbyId] = { count:0, minutes:0, works:[] };
    var rec = s.byHobby[hobbyId];
    var myMin = (typeof minutes === 'number' && minutes > 0)
      ? Math.round(minutes) : (Number(C().MY_MINUTES) || 15);
    rec.count++;
    rec.minutes += myMin;
    s.total++;
    var work = String(workText || '').trim().slice(0, Number(C().WORK_MAX) || 80);
    if(work) rec.works.push({ at:Date.now(), text:work });
    if(rec.works.length > 50) rec.works = rec.works.slice(-50);   /* 作品集上限 */

    /* 她那边：按爱好的类型选才艺，优先她已习得的（成长连贯），未学过自动入门 */
    var herSkill = skillForType(h.type, c);
    var herGain = 0, levelUp = false;
    if(herSkill && Q.life && Q.life.practice){
      var before = 0;
      if(c.life && c.life.skills && c.life.skills[herSkill]) before = c.life.skills[herSkill].level || 0;
      /* 她的才艺点按专注时长给：每 15 分 1 点，封顶 4（与 LIFE.FOCUS_* 同口径），
         这样长时间专注对她也有可见成长，而不是固定 2 点。 */
      var herPts = Math.max(1, Math.min(4, Math.round(myMin / 15)));
      var lr = Q.life.practice(c, herPts, herSkill);
      var after = (c.life && c.life.skills && c.life.skills[herSkill]) ? (c.life.skills[herSkill].level || 0) : 0;
      herGain = lr && lr.ok ? herPts : 0;
      levelUp = after > before;
    }
    /* 共忆：她的才艺点与我的作品集已记；这里只补两人共同经历的一笔 */
    if(Q.story && Q.story.noteShared) Q.story.noteShared('practice', {
      consortId: consortId, hobby: h.name, minutes: myMin,
      skill: herSkill, level: after, levelUp: levelUp
    });
    /* 同练成艺：她的才艺升级回执，写「一起练成的那一门」 */
    if(levelUp && Q.story && Q.story.noteSkill) Q.story.noteSkill({
      consortId: consortId, hobby: h.name, skill: herSkill,
      level: after, levelUp: true
    });
    if(Q.stateIO && Q.stateIO.pushLog) Q.stateIO.pushLog('practice',
      '一同练「' + h.name + '」· ' + c.name + ' 同练' + herSkill + ' +' + herGain +
      ' 点 · 专注 ' + myMin + ' 分' + (work ? ' · ' + work : ''));
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return {
      ok:true, hobby:h, hobbyId:hobbyId, consort:c, work:work,
      myMinutes:myMin, herGain:herGain, herSkill:herSkill, levelUp:levelUp,
      line:h.line
    };
  }
  function practice(consortId, hobbyId, workText){ return record(consortId, hobbyId, workText); }
  /* 专注收工回调：按实际专注分钟记进度 + 她的才艺点，成果文案留待补 */
  function finishFocus(hobbyId, consortId, minutes){ return record(consortId, hobbyId, '', minutes); }
  /* 收工后补一句成果到作品集（不重复计次/加点） */
  function addWork(hobbyId, text){
    var h = hobbyOf(hobbyId);
    if(!h) return { ok:false, error:'没有这个练习项目' };
    var work = String(text || '').trim().slice(0, Number(C().WORK_MAX) || 80);
    if(!work) return { ok:false };
    var s = S();
    if(!s.byHobby[hobbyId]) s.byHobby[hobbyId] = { count:0, minutes:0, works:[] };
    var rec = s.byHobby[hobbyId];
    rec.works.push({ at:Date.now(), text:work });
    if(rec.works.length > 50) rec.works = rec.works.slice(-50);
    if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
    return { ok:true, work:work };
  }
  /* 进度总览（给作品集/回看用） */
  function stats(){
    var s = S(), out = [];
    hobbies().forEach(function(h){
      var r = s.byHobby[h.id] || { count:0, minutes:0, works:[] };
      var t = typeOf(h.type);
      out.push({ id:h.id, name:h.name, work:h.work, type:h.type,
                 typeName:t ? t.name : '其它',
                 herSkills:t ? t.sheSkills.slice() : [],
                 count:r.count, minutes:r.minutes,
                 works:(r.works || []).slice().reverse() });   /* 最新在前 */
    });
    return { total:s.total, items:out };
  }
  var API = {
    enabled: function(){ return C().ENABLED !== false; },
    hobbies: hobbies, hobbyOf: hobbyOf, types: types, typeOf: typeOf,
    skillForType: skillForType, grouped: grouped, orderedOptions: orderedOptions,
    practice: practice, finishFocus: finishFocus, addWork: addWork,
    stats: stats, state: S
  };
  Q.jointPractice = API;
  if(Q.ui) Q.ui.jointPractice = API;
})();
