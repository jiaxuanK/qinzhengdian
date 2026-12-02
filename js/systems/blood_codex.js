/* ============================================================
   systems/blood_codex.js · 异闻录（血脉图鉴 + 异象触发反馈）
   ------------------------------------------------------------
   12-02 方案3+4：
   - 方案3：异象触发时轻量 toast + 起居注打标签 + 首次触发记入图鉴
   - 方案4：图鉴记录已拥有血脉 / 已触发异象 / 已解锁终章分叉
   硬约束（项目铁律）：凡俗永不触发；异象只写反常不点破身份、不进台词、
   不写修真打斗；toast 只报血脉名，不写「她是九尾」这类点破。
   注册 QZD.bloodCodex + ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD, IO = Q.stateIO;
  function S(){
    if(!Q.state) return { seen:{}, omens:[], endings:[] };
    if(!Q.state.bloodCodex || typeof Q.state.bloodCodex !== 'object')
      Q.state.bloodCodex = { seen:{}, omens:[], endings:[] };
    var c = Q.state.bloodCodex;
    if(!c.seen || typeof c.seen !== 'object' || Array.isArray(c.seen)) c.seen = {};
    if(!Array.isArray(c.omens)) c.omens = [];
    if(!Array.isArray(c.endings)) c.endings = [];
    return c;
  }
  function nameOf(key){
    var list = (Q.config.BLOOD && Q.config.BLOOD.LIST) || [];
    for(var i=0;i<list.length;i++) if(list[i].key === key) return list[i].name;
    return key;
  }
  /* 拥有某血脉的妃子（活着的名册里） */
  function ownersOf(key){
    var out = [], all = (Q.state && Q.state.consorts) || [];
    for(var i=0;i<all.length;i++) if((all[i].blood || 'ren') === key) out.push(all[i]);
    return out;
  }
  /* 异象触发：记图鉴 + 中性 toast（只报名，不点破） */
  function markOmen(blood, resonanceId, consortName){
    if(!blood || blood === 'ren') return false;   /* 凡俗永不触发 */
    var c = S(), first = c.omens.indexOf(resonanceId) < 0;
    if(first) c.omens.push(resonanceId);
    if(!c.seen[blood]) c.seen[blood] = { at: Date.now(), name: consortName || '' };
    if(IO && IO.save) IO.save();
    if(Q.ui && Q.ui.toast) Q.ui.toast('异象 · ' + nameOf(blood));
    return first;
  }
  /* 终章分叉解锁（由 story 在 reward 时调用；这里只记组 id） */
  function markEnding(groupId){
    if(!groupId) return false;
    var c = S();
    if(c.endings.indexOf(groupId) >= 0) return false;
    c.endings.push(groupId);
    if(IO && IO.save) IO.save();
    return true;
  }
  /* 图鉴条目：12 血脉全列，未拥有显示「未遇」，不泄露 sign/talent */
  function entries(){
    var list = (Q.config.BLOOD && Q.config.BLOOD.LIST) || [];
    var c = S(), res = Q.config.BLOOD_RESONANCE || [];
    return list.map(function(b){
      var owned = ownersOf(b.key).length > 0;
      var seen = owned || !!c.seen[b.key];
      var total = res.filter(function(r){ return r.blood === b.key; }).length;
      var lit = res.filter(function(r){ return r.blood === b.key && c.omens.indexOf(r.id) >= 0; }).length;
      return {
        key:b.key, name:b.name,
        owned: owned, seen: seen,
        sign: seen ? (b.sign || '') : '未遇',
        talent: seen && b.talent ? b.talent.label : (seen ? '无' : '？？'),
        lit: lit, total: total
      };
    });
  }
  function endings(){
    var g = (Q.config.BLOOD_ENDINGS && Q.config.BLOOD_ENDINGS.groups) || {};
    var c = S();
    return Object.keys(g).map(function(k){
      return { id:k, name:g[k].name || k, unlocked:c.endings.indexOf(k) >= 0 };
    });
  }
  var API = {
    markOmen: markOmen, markEnding: markEnding,
    entries: entries, endings: endings, state: S,
    omensCount: function(){ return S().omens.length; }
  };
  Q.bloodCodex = API;
  if(Q.ui) Q.ui.bloodCodex = API;
})();
