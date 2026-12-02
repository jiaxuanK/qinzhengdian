/* ============================================================
   systems/titles.js · 身份称号（诸侯王 → 称帝）
   ------------------------------------------------------------
   七雄背景下玩家不是皇帝，而是独立诸侯。帝阶最高阶「霸主」才称帝：
   - 王阶段：国号+王（如「勤王」），自称「寡人」
   - 皇阶段：国号+皇（如「勤皇」），自称「朕」
   纯读 regime.rankInfo()，不改存档判定；国号存 meta.realmName。
   注册到 QZD.titles（调用方用这个），挂 QZD.ui.titles 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  function C(){ return Q.config.TITLES || {}; }

  function realm(){
    var s = Q.state || {};
    var m = s.meta || {};
    return (m.realmName || C().DEFAULT_REALM || '勤').slice(0, 6);
  }

  /* 是否已称帝：帝阶 rankId == EMPEROR_RANK_ID */
  function isEmperor(){
    var T = C();
    if(!T.ENABLED) return true;      /* 关闭时沿用旧称（皇帝） */
    if(!Q.regime || !Q.regime.rankInfo) return false;
    return Q.regime.rankInfo().rankId === (T.EMPEROR_RANK_ID || 'bazhu');
  }

  /* 完整称号对象 */
  function current(){
    var T = C();
    var emp = isEmperor();
    var r = realm();
    var label = emp ? (T.HUANG_LABEL || '皇') : (T.WANG_LABEL || '王');
    var self  = emp ? (T.HUANG_SELF || '朕') : (T.WANG_SELF || '寡人');
    var rankName = (Q.regime && Q.regime.rankInfo) ? Q.regime.rankInfo().rankName : '';
    return {
      realm: r,
      label: label,
      title: r + label,              /* 勤王 / 勤皇 */
      self: self,                    /* 寡人 / 朕 */
      isEmperor: emp,
      rankName: rankName,
      full: r + label + ' · ' + rankName
    };
  }

  /* 称帝进度：距最高阶还差多少专注分 */
  function progress(){
    var T = C();
    var want = null;
    var ranks = (Q.config.REGIME || {}).RANKS || [];
    for(var i=0;i<ranks.length;i++){
      if(ranks[i].id === (T.EMPEROR_RANK_ID || 'bazhu')){ want = ranks[i].min; break; }
    }
    var have = (Q.regime && Q.regime.rankInfo) ? Q.regime.rankInfo().focusMin : 0;
    return { have:Math.round(have), need:want, done:want === null || have >= want };
  }

  var api = {
    realm: realm, isEmperor: isEmperor, current: current, progress: progress
  };
  Q.titles = api;
  if(Q.ui) Q.ui.titles = api;
})();
