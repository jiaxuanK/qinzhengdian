/* ============================================================
   js/ui/reminders.js · 12-03 妃子提醒卡片
   - 总览页入口卡（今日提醒 X/Y，点开弹窗）
   - 弹窗：妃子立绘 + 一句性格台词 + 今日清单（可勾选）+ 自定义事项
   - 复用 QZD.portrait.svg / UI.modal；不改现有系统
   ============================================================ */
(function(){
  var UI = QZD.ui;
  var R = QZD.reminders;

  function esc(s){ return UI.fmt.escape(String(s == null ? '' : s)); }

  /* 清单 HTML：可勾选（data-rm-toggle），更新走事件委托 */
  function listHtml(items){
    if(!items.length) return '<div class="card-note">今日无待办，清清爽爽。</div>';
    return '<div class="rm-list">' + items.map(function(it){
      return '<label class="rm-item' + (it.done ? ' done' : '') + '">' +
        '<input type="checkbox" data-rm-toggle="' + esc(it.id) + '"' + (it.done ? ' checked' : '') + '>' +
        '<span class="rm-text">' + esc(it.text) + '</span>' +
        (it.custom ? '<button type="button" class="rm-del" data-rm-del="' + esc(it.id) + '" title="删除">×</button>' : '') +
      '</label>';
    }).join('') + '</div>';
  }

  /* 12-07：上次收工时刻并入提醒卡片（不再单独弹 toast）。用妃子口吻点一句。
     无记录时也显示一行（今日还没专注过），让"上次专注"这个概念始终可见。 */
  function lastFocusLine(){
    var c = R && R.speaker ? R.speaker() : null;
    var who = c ? esc(c.name) : '宫人';
    var info = (QZD.study && QZD.study.lastFocusInfo) ? QZD.study.lastFocusInfo() : null;
    if(info && info.ok){
      return '<div class="rm-last-focus has">' +
        '<span class="rm-lf-icon">◷</span>' +
        '<span class="rm-lf-body"><b>上次专注</b> ' + esc(info.at) +
          ' · 距今 <em>' + esc(info.gapText) + '</em></span></div>';
    }
    return '<div class="rm-last-focus">' +
      '<span class="rm-lf-icon">◷</span>' +
      '<span class="rm-lf-body">' + who + '：今日还没有专注过，去坐一场吧。</span></div>';
  }

  /* 弹窗：妃子卡片 + 清单 */
  function openReminder(opts){
    opts = opts || {};
    if(!R) return;
    var c = R.speaker();
    var items = R.todayItems();
    var st = R.stats();
    var art = '';
    if(c){
      var img = QZD.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model });
      art = '<div class="rm-art">' + img + '<span class="rm-art-name">' + esc(c.name) + '</span></div>';
    }
    var body =
      '<div class="rm-modal-wrap">' + art +
        '<div class="rm-modal-main">' +
          '<p class="rm-line">' + esc(R.lineFor(c)) + '</p>' +
          lastFocusLine() +
          ((QZD.quote && QZD.quote.html) ? QZD.quote.html('LOGIN', { key:'login' }) : '') +
          '<p class="card-note">今日提醒 ' + st.done + '/' + st.total + ' · 只作提示，不计入 10h、不惩罚</p>' +
          listHtml(items) +
          '<div class="rm-add">' +
            '<input id="rm-new-text" maxlength="80" placeholder="加一条提醒，如：交会议摘要" autocomplete="off">' +
            '<select id="rm-new-cycle">' +
              '<option value="once">仅一次</option>' +
              '<option value="daily" selected>每天</option>' +
              '<option value="weekly">每周</option>' +
              '<option value="monthly">每月</option>' +
            '</select>' +
            '<button type="button" class="btn ghost" id="rm-add-btn">添加</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    var m = UI.modal({
      title: '今日提醒 · ' + (c ? esc(c.name) + '来报' : '宫中记事'),
      body: '<div class="joint-body">' + body + '</div>',  /* wide 弹窗单栏，避免被文献卡双栏样式挤压 */
      wide: true,
      ok: true, okText: '知道了', cancelText: '稍后再看',
      /* 12-08：知道了＝确认并跳速行页（开始专注/速记进展/快捷入口都在这页）。
         稍后再看＝只延后 5 分钟，到期补弹一次。 */
      onOk: function(){
        R.markPopup();
        setTimeout(function(){ UI.show('quick'); }, 0);
        if(opts.onClose) opts.onClose();
      }
    });
    /* 12-08：「知道了」跳速行；「稍后再看」延后 5 分钟，到期补弹一次 */
    var root = m && m.root;
    if(root){
      var cancelBtn = root.querySelector('[data-modal-cancel]');
      if(cancelBtn) cancelBtn.addEventListener('click', function(){ R.snoozePopup(5); });
      root.addEventListener('click', function(e){
        var t = e.target;
        if(!t || !t.closest) return;
        var cb = t.closest('[data-rm-toggle]');
        if(cb){ R.toggle(cb.getAttribute('data-rm-toggle')); refreshModal(root); scheduleBadge(); return; }
        var del = t.closest('[data-rm-del]');
        if(del){ R.removeCustom(del.getAttribute('data-rm-del')); refreshModal(root); scheduleBadge(); return; }
      });
      var addBtn = root.querySelector('#rm-add-btn');
      if(addBtn) addBtn.addEventListener('click', function(){
        var inp = root.querySelector('#rm-new-text');
        var cyc = root.querySelector('#rm-new-cycle');
        if(!inp || !String(inp.value||'').trim()) return;
        var cycle = cyc ? cyc.value : 'daily';
        var wd = null, day = null;
        if(cycle === 'weekly') wd = [new Date().getDay()];
        if(cycle === 'monthly') day = new Date().getDate();
        var r = R.addCustom(inp.value, cycle, wd, day);
        if(r.ok){ inp.value = ''; refreshModal(root); scheduleBadge(); }
      });
    }
    return m;
  }

  /* 弹窗内清单局部刷新（不重建整窗，避免滚动跳动） */
  function refreshModal(root){
    var main = root.querySelector('.rm-modal-main');
    if(!main) return;
    var items = R.todayItems(), st = R.stats();
    var note = main.querySelector('.card-note');
    if(note) note.textContent = '今日提醒 ' + st.done + '/' + st.total + ' · 只作提示，不计入 10h、不惩罚';
    var old = main.querySelector('.rm-list');
    if(old){ old.outerHTML = listHtml(items); }
  }

  /* 总览页入口卡 */
  function card(){
    if(!R) return '';
    var st = R.stats();
    var c = R.speaker();
    var face = c ? QZD.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model }) : '';
    return '<section class="card rm-card">' +
      '<div class="card-head"><span class="card-title">今日提醒</span>' +
      '<span class="card-note">' + st.done + ' / ' + st.total + ' 已办</span></div>' +
      '<div class="rm-card-body">' +
        (face ? '<div class="rm-card-face">' + face + '</div>' : '') +
        '<div class="rm-card-main">' +
          '<p class="rm-card-line">' + esc(R.lineFor(c)) + '</p>' +
          '<div class="bar"><i style="width:' + (st.total ? Math.round(st.done/st.total*100) : 0) + '%"></i></div>' +
          '<button type="button" class="btn ghost" data-rm-open>查看今日清单</button>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* 登录弹窗（main.js 调）：12-07 起每次上线都弹（含上次收工行），非一天一次 */
  function onLaunch(){
    if(!R || !R.shouldPopup) return false;
    setTimeout(function(){
      /* 延迟后复查：这 300ms 内可能有别的弹窗/存档更新，避免重复弹 */
      if(R.shouldPopup()) openReminder();
    }, 300);
    return true;
  }

  /* 「稍后再看」到期补弹：只补这一次，随后清延后；专注/弹窗/后台都不弹 */
  function checkPopup(){
    if(!R || !R.shouldPopup || !R.state) return false;
    var s = R.state();
    if(!s.snoozeUntil || Date.now() < s.snoozeUntil) return false;
    if(!R.shouldPopup()) return false;
    if(document.querySelector('.modal-mask')) return false;
    if(QZD.pomodoro && QZD.pomodoro.isActive && QZD.pomodoro.isActive()) return false;
    if(document.hidden) return false;
    openReminder({ onClose: refreshBadge });
    R.markPopup();
    return true;
  }

  /* 顶栏常驻角标：迷你头像 + 未完成数，所有页面可见，点开弹卡片 */
  function refreshBadge(){
    var badge = document.getElementById('rm-badge');
    if(!badge || !R) return;
    var st = R.stats(), c = R.speaker();
    var face = c ? QZD.portrait.svg(c.id, c.name, { kind:'female', img:c.img, model:c.model }) : '';
    /* 沉浸/休息等全屏遮罩时不显示，避免干扰 */
    var hidden = document.querySelector('.zen-overlay, .rest-overlay, .favor-mask');
    badge.style.display = hidden ? 'none' : '';
    badge.innerHTML = (face ? '<span class="rm-badge-face">' + face + '</span>' : '') +
      '<span class="rm-badge-num">' + (st.total - st.done) + '</span>' +
      '<span class="rm-badge-label">提醒</span>';
    badge.setAttribute('title', '今日提醒 · ' + st.done + '/' + st.total + ' 已办，点开查看');
    badge.classList.toggle('has-todo', (st.total - st.done) > 0);
  }

  /* 事件委托：总览卡按钮 + 顶栏角标 + 弹窗内勾选/删除/添加（全局只挂一次） */
  document.addEventListener('click', function(e){
    var t = e.target;
    if(!t || !t.closest) return;
    if(t.closest('[data-rm-open]') || t.closest('#rm-badge')){
      openReminder({ onClose: refreshBadge });
    }
  });

  /* 页面切换 / 状态变更后刷新角标（节流到下一帧，避免频繁重建头像） */
  var badgeTimer = null;
  function scheduleBadge(){
    if(badgeTimer) clearTimeout(badgeTimer);
    badgeTimer = setTimeout(refreshBadge, 80);
  }
  if(typeof UI.onStateChanged === 'function'){
    var origState = UI.onStateChanged;
    UI.onStateChanged = function(){ origState(); scheduleBadge(); };
  }
  document.addEventListener('qzd:pagechange', scheduleBadge);
  scheduleBadge();

  QZD.ui.reminders = {
    card: card, openReminder: openReminder, onLaunch: onLaunch, checkPopup: checkPopup,
    listHtml: listHtml, refreshBadge: refreshBadge
  };
})();
