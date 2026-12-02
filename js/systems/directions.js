/* ============================================================
   systems/directions.js · 方向层（月/学期目标）
   ------------------------------------------------------------
   《专注工作台-改进思路》：打卡/番茄解决"今天做没做"，方向解决"做这些有没有用"。
   - 只展示、可编辑、不计分、不做惩罚——避免又长出一套绩效系统
   - 每月一条（key=YYYY-MM），可写 1~3 条方向，跨月保留历史
   注册到 QZD.directions（调用方用这个）+ ui 兼容。
   ============================================================ */
(function(){
  var Q = QZD, IO = Q.stateIO;
  function S(){
    if(!Q.state) return {};
    if(!Q.state.directions || typeof Q.state.directions !== 'object') Q.state.directions = {};
    return Q.state.directions;
  }
  function monthKey(){
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  /* 当月方向：无则返回空数组 */
  function current(){
    return (S()[monthKey()] || []).slice();
  }
  function set(items){
    var arr = (items || []).map(function(x){ return String(x || '').trim().slice(0, 40); })
                          .filter(function(x){ return !!x; }).slice(0, 3);
    S()[monthKey()] = arr;
    if(IO && IO.save) IO.save();
    return arr;
  }
  function add(text){
    var arr = current();
    var t = String(text || '').trim().slice(0, 40);
    if(!t || arr.indexOf(t) >= 0 || arr.length >= 3) return current();
    return set(arr.concat([t]));
  }
  function remove(idx){
    var arr = current();
    if(idx < 0 || idx >= arr.length) return arr;
    arr.splice(idx, 1);
    return set(arr);
  }
  var API = {
    monthKey: monthKey, current: current, set: set, add: add, remove: remove
  };
  Q.directions = API;
  if(Q.ui) Q.ui.directions = API;
})();
