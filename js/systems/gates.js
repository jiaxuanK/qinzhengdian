/* ============================================================
   systems/gates.js · 深玩法门禁（专注时长解锁）
   ------------------------------------------------------------
   12-01 用户确认「真锁导航」：名册侍寝/征伐/珍宝阁需专注到门槛才开放。
   - 门槛读 config.AFTER_WORK.STEPS（单场轨道 min / 总量轨道 total，满足其一）
   - 数据源 study.longestToday（今日最长完成场）+ study.doneMin（今日总量）
   - 纯读 state，不改判定；每天跨日自动重置（数据本身按日清零）
   - **无绕过、无体验模式**（12-01 用户明确去掉）：锁就是真锁，专注到时间即开；
     门槛本身是每日重置的，不是不可逆惩罚，留破例反而让门槛失去意义。
   注册到 QZD.gates（调用方用这个）+ ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  var API = {};

  function conf(){ return Q.config.AFTER_WORK || {}; }
  function study(){ return (Q.state && Q.state.study) || {}; }

  /* 页面 id → 门槛 step（用 goto 字段匹配）。
     注意：STEPS[0].goto='court' 是收工卡跳"与她相处"的快捷目标（跳分组首页=名册），
     不能拿它锁整个 court 分组（会连带锁死征伐/珍宝阁的进入路径）。
     实际锁的是名册 tab 'roster'——侍寝就在这里。 */
  var GOTO_TAB = { court:'roster' };
  function stepFor(pageId){
    /* 分组 id（court/summary/research）一律不锁：它们是导航入口，
       锁了会连带挡住同组其它模块。真正锁的是 GOTO_TAB 映射后的具体 tab。 */
    var groups = (Q.config.GROUPS || []).map(function(g){ return g.id; });
    if(groups.indexOf(pageId) >= 0) return null;
    var steps = conf().STEPS || [];
    for(var i=0;i<steps.length;i++){
      var g = steps[i].goto;
      var target = GOTO_TAB[g] || g;   /* court → roster */
      if(target === pageId) return steps[i];
    }
    return null;
  }

  /* 是否已解锁：满足单场或总量其一；未配置门槛的页面默认开放。
     没有任何绕过路径——只认真实专注数据。 */
  function isUnlocked(pageId){
    var s = stepFor(pageId);
    if(!s) return true;
    var st = study();
    var longest = st.longestToday || 0, done = st.doneMin || 0;
    return longest + 1e-9 >= s.min || done + 1e-9 >= s.total;
  }

  /* 锁定原因与进度（导航角标 / 拦截提示用） */
  function lockInfo(pageId){
    if(isUnlocked(pageId)) return null;
    var s = stepFor(pageId);
    if(!s) return null;
    var st = study();
    var longest = Math.round(st.longestToday || 0), done = Math.round(st.doneMin || 0);
    return {
      name: s.name,
      min: s.min, total: s.total,
      longest: longest, done: done,
      bySession: Math.min(100, Math.round(longest / s.min * 100)),
      byTotal: Math.min(100, Math.round(done / s.total * 100)),
      text: '需专注：单场 ' + longest + '/' + s.min + ' 分，或今日总量 ' + done + '/' + s.total + ' 分'
    };
  }

  /* 受门禁管理的实际 tab 列表（给设置页显示门槛用；court→roster） */
  function gatedPages(){
    return (conf().STEPS || []).map(function(s){ return GOTO_TAB[s.goto] || s.goto; });
  }

  API.stepFor = stepFor;
  API.isUnlocked = isUnlocked;
  API.lockInfo = lockInfo;
  API.gatedPages = gatedPages;
  Q.gates = API;
  if(Q.ui) Q.ui.gates = API;
})();
