/* ============================================================
   systems/soul.js · 12-03 知音台词（正面鼓励，不是侍奉）
   - 时机：start 破冰 / seal 封稿
   - 按妃子性格取句；同性格同时机不连着说同一句（记 lastIndex）
   - 不写存档之外的东西；lastIndex 存在 state.soul 里，旧档自动补
   - 与亲密剧情无关——日常沟通就正面说话
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = Q.config.SOUL_LINES || {};

  function S(){
    if(!Q.state.soul || typeof Q.state.soul !== 'object') Q.state.soul = {};
    if(!Q.state.soul.lastIndex || typeof Q.state.soul.lastIndex !== 'object') Q.state.soul.lastIndex = {};
    return Q.state.soul;
  }

  /* 值日妃子：优先皇后（正宫知音），否则第一位在宫里的 */
  function speaker(){
    var list = Q.state.consorts || [];
    var q = list.filter(function(c){ return c && c.isQueen; })[0];
    return q || (list.length ? list[0] : null);
  }

  /* 取一句：key 是 start/seal，personality 为性格 key */
  function lineOf(moment, personality){
    var bank = CFG[moment] || {};
    var key = personality || 'wen';
    var arr = bank[key];
    if(!arr || !arr.length){
      var def = moment === 'seal' ? CFG.DEFAULT_SEAL : CFG.DEFAULT_START;
      return def || '陛下，只管眼前这一步。';
    }
    var s = S(), cacheKey = moment + ':' + key;
    /* 注意：不能用 `|| -1`——索引 0 是合法值，会被当 falsy 打回 -1，导致永远取第 0 句 */
    var raw = s.lastIndex[cacheKey];
    var last = (raw === undefined || raw === null) ? -1 : (Number(raw) || 0);
    /* 避开上一句：从下一句开始取 */
    var idx = arr.length > 1 ? (last + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length : 0;
    s.lastIndex[cacheKey] = idx;
    return arr[idx];
  }

  /* 由妃子直接取（她不在则用默认） */
  function lineFor(moment, consort){
    return lineOf(moment, consort ? consort.personality : 'wen');
  }

  Q.soul = { lineOf: lineOf, lineFor: lineFor, speaker: speaker, state: S };
})();
