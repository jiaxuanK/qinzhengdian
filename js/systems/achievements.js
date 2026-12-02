/* ============================================================
   systems/achievements.js · 成就 + 周回顾（纯读聚合，零新采集）
   ------------------------------------------------------------
   《专注工作台-改进思路》：
   - 成就：首次连续7天满分 / 单日4小时 / 某大任务全完成——低成本长期留存
   - 周回顾：每周一生成一行「上周专注 X 分 · 打卡 Y/Z 天 · 最投入的是周 N」
   数据都在 study.history + checkin.history，不采集新数据。
   注册到 QZD.achievements（调用方用这个）+ ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD;
  function st(){ return Q.state || {}; }
  function hist(){ return (st().study && st().study.history) || {}; }
  function ckHist(){ return (st().checkin && st().checkin.history) || {}; }

  /* 成就定义：判定函数接收历史，返回是否达成 */
  var DEFS = [
    { id:'perfect7', name:'七日不辍', desc:'连续 7 天打卡满分',
      test: function(){
        var h = ckHist(), n = 0, d = new Date();
        for(var i=0;i<7;i++){
          var key = Q.stateIO.todayStr(d);
          if(!(h[key] && h[key].score >= 100)) return false;
          d.setDate(d.getDate()-1);
        }
        return true;
      } },
    { id:'day4h', name:'一日千里', desc:'单日专注满 4 小时',
      test: function(){
        var h = hist();
        return Object.keys(h).some(function(k){ return (Number(h[k]) || 0) >= 240; });
      } },
    { id:'session50', name:'积少成多', desc:'累计专注 50 场',
      test: function(){ return ((st().study && st().study.sessionCount) || 0) >= 50; } },
    { id:'night10', name:'夜勤不倦', desc:'夜勤累计满 10 小时',
      test: function(){ return ((st().study && st().study.nightMin) || 0) >= 600; } }
  ];

  /* 已达成成就（不写存档，纯计算；避免"解锁"状态需迁移） */
  function unlocked(){
    return DEFS.filter(function(a){
      try { return a.test(); } catch(e){ return false; }
    }).map(function(a){ return { id:a.id, name:a.name, desc:a.desc }; });
  }

  /* 周回顾：上周（周一~周日）专注总量 / 打卡天数 / 最投入的一天 */
  function lastWeek(){
    var now = new Date();
    var day = (now.getDay() + 6) % 7;          /* 周一=0 */
    var end = new Date(now.getTime()); end.setDate(end.getDate() - day - 1);  /* 上周日 */
    var start = new Date(end.getTime()); start.setDate(start.getDate() - 6);  /* 上周一 */
    var WD = ['周一','周二','周三','周四','周五','周六','周日'];
    var total = 0, checkDays = 0, best = -1, bestDay = '';
    var h = hist(), ch = ckHist();
    for(var i=0;i<7;i++){
      var d = new Date(start.getTime()); d.setDate(d.getDate()+i);
      var key = Q.stateIO.todayStr(d);
      var min = Number(h[key]) || 0;
      total += min;
      if(min > best){ best = min; bestDay = WD[i]; }
      if(ch[key]) checkDays++;
    }
    /* 12-02 方向联动：把「做了多少」和「为了什么」放在同一句回顾里。
       只读方向标题，不计分、不绑定任务——方向层仍保持"只展示"的定位。 */
    var dirs = (Q.directions && Q.directions.current()) || [];
    var dirText = dirs.length ? ' · 本月方向：' + dirs.slice(0, 2).join('、') : '';
    return {
      from: Q.stateIO.todayStr(start), to: Q.stateIO.todayStr(end),
      minutes: Math.round(total), checkDays: checkDays,
      bestDay: best > 0 ? bestDay : '', bestMin: Math.max(0, best),
      direction: dirs.slice(0, 2),
      text: '上周专注 ' + Math.round(total) + ' 分 · 打卡 ' + checkDays + '/7 天' +
            (best > 0 ? ' · 最投入的是' + bestDay : '') + dirText
    };
  }

  var API = { defs: function(){ return DEFS.slice(); }, unlocked: unlocked, lastWeek: lastWeek };
  Q.achievements = API;
  if(Q.ui) Q.ui.achievements = API;
})();
