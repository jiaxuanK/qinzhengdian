/* ============================================================
   ui/hotkeys.js · 全局快捷键（12-02 扩充）
   空格 暂停/继续 · E 收工 · R 歇一歇 · N 记灵感 · D 本月方向
   G 今日勤政 · M 奏折 · W 周回顾 · H 热力图 · 1/2/3 一级入口 · ? 说明
   输入框 / 文本域 / 下拉框内一律不拦截，避免影响打字
   ============================================================ */
(function(){
  var UI = QZD.ui;

  function inField(el){
    if(!el || !el.tagName) return false;
    var t = el.tagName;
    return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || !!el.isContentEditable;
  }

  function focusIdea(){
    UI.show('idea');
    /* 页面刚渲染完，下一帧再聚焦 */
    setTimeout(function(){
      var el = document.getElementById('idea-text');
      if(el) el.focus();
    }, 40);
  }

  function toggleFocus(){
    var P = QZD.pomodoro;
    if(!P || !P.isActive()){
      UI.toast('当前没有专注 · 到「今日勤政」选一份奏折开始');
      return;
    }
    var p = QZD.state.pomodoro;
    if(p.status === 'paused'){
      var r = P.resume();
      if(r && r.abandoned){
        UI.toast('暂歇超时，已按五成结算');
        UI.onStateChanged();
        return;
      }
      if(r && r.ok === false){ UI.toast(r.error || '继续失败'); return; }
      UI.toast('专注继续');
    }else{
      var r2 = P.pause();
      if(r2 && r2.ok === false){ UI.toast(r2.error || '暂停失败'); return; }
      UI.toast('已暂歇 · 按空格继续');
    }
    UI.onStateChanged();
  }

  /* 12-02 新增动作 */
  function finishFocus(){
    var P = QZD.pomodoro;
    if(!P || !P.isActive()){ UI.toast('当前没有专注'); return; }
    /* 复用页面上的完成按钮，保证结算/播报/休息层逻辑完全一致 */
    var btn = document.querySelector('[data-pomo="finish"]');
    if(btn && !btn.disabled){ btn.click(); }
    else UI.toast('点「完成并退出」收工');
  }
  function quickRest(){
    var P = QZD.pomodoro;
    if(P && P.isActive() && P.pauseForRest){
      var pr = P.pauseForRest();
      if(pr && pr.ok === false){ UI.toast(pr.error || '当前无法歇息'); return; }
    }
    if(QZD.ui.rest && QZD.ui.rest.open){
      var s = (QZD.rest && QZD.rest.suggestMethod) ? QZD.rest.suggestMethod() : null;
      QZD.ui.rest.open({ method: s || 'breath', trigger:'hotkey' });
    }
    UI.onStateChanged();
  }
  function gotoChronos(view){
    /* 合法视图 hour/subject/trend/grid/timeline/heat（没有 week）。
       W=trend 看趋势（含周维度），H=heat 热力图。必须调 chronos.setView，
       只改 settings 不改模块内 view 变量的话切页后不会生效。 */
    UI.show('chronos');
    setTimeout(function(){
      if(UI.chronos && UI.chronos.setView) UI.chronos.setView(view);
    }, 40);
  }
  function focusDirection(){
    UI.show('pomodoro');
    setTimeout(function(){
      var el = document.getElementById('dir-input');
      if(el) el.focus(); else UI.toast('到「今日专注」页写本月方向');
    }, 60);
  }

  function hkRow(k, d){
    return '<div class="hk-row"><kbd>' + k + '</kbd><span>' + d + '</span></div>';
  }

  function help(){
    UI.modal({
      title: '快捷键',
      body: '<div class="hk-list">' +
        hkRow('空格', '暂停 / 继续当前专注') +
        hkRow('E', '完成并退出（收工结算）') +
        hkRow('R', '歇一歇（按状态选休息法）') +
        hkRow('N', '记一条灵感（自动聚焦输入框）') +
        hkRow('D', '写本月方向') +
        hkRow('G', '今日勤政') +
        hkRow('M', '御案奏折') +
        hkRow('W', '趋势回顾（钦天监趋势视图）') +
        hkRow('H', '热力图（钦天监）') +
        hkRow('1 / 2 / 3', '总览 / 科研 / 朝野') +
        hkRow('?', '打开本说明') +
        hkRow('Esc', '关闭弹窗 / 收起浮层') +
      '</div>',
      ok: false, cancelText: '知道了'
    });
  }

  document.addEventListener('keydown', function(e){
    if(inField(e.target)) return;
    if(e.ctrlKey || e.metaKey || e.altKey) return;

    if(e.code === 'Space' || e.key === ' '){
      e.preventDefault();
      toggleFocus();
      return;
    }
    /* 11-18：F2 独立浮窗已取消（图片/手机均不可用），此快捷键移除 */
    if(e.key === 'n' || e.key === 'N'){
      e.preventDefault();
      focusIdea();
      return;
    }
    /* 12-02 扩充：收工/休息/导航/回顾。避开已占用的 N（灵感）与空格。 */
    var k = e.key.toLowerCase();
    if(k === 'e'){ e.preventDefault(); finishFocus(); return; }
    if(k === 'r'){ e.preventDefault(); quickRest(); return; }
    if(k === 'd'){ e.preventDefault(); focusDirection(); return; }
    if(k === 'g'){ e.preventDefault(); UI.show('pomodoro'); return; }
    if(k === 'm'){ e.preventDefault(); UI.show('memorials'); return; }
    if(k === 'w'){ e.preventDefault(); gotoChronos('trend'); return; }
    if(k === 'h'){ e.preventDefault(); gotoChronos('heat'); return; }
    if(k === '1'){ e.preventDefault(); UI.show('summary'); return; }
    if(k === '2'){ e.preventDefault(); UI.show('research'); return; }
    if(k === '3'){ e.preventDefault(); UI.show('court'); return; }
    if(e.key === '?'){
      e.preventDefault();
      help();
      return;
    }
  });

  UI.hotkeys = { help: help };
})();
