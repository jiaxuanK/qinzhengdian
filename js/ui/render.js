/* ============================================================
   ui/render.js · 统一渲染入口
   读 state → 刷 DOM；导航、页头、页面路由、弹窗、toast 都在这里
   ============================================================ */
(function(){
  var CFG = QZD.config;
  var UI = QZD.ui = QZD.ui || {};

  var pages = {};     /* id → 渲染函数，返回 HTML 字符串 */
  var hooks = {};     /* id → 挂载后回调（需要时再绑事件） */
  var groups = {};    /* 分组 id → [{id,name}] 页内标签 */
  var groupOf = {};   /* 子页 id → 所属分组 id */
  var groupTab = {};  /* 分组 id → 当前子页 id */
  var current = 'summary';   /* 12-08：原 'overview' 是死页面 ID，冷启动会短暂无内容 */

  UI.register = function(id, renderFn, mountFn){
    pages[id] = renderFn;
    if(mountFn) hooks[id] = mountFn;
  };

  /* 注册分组页：一个一级入口 + 若干页内标签（子页仍需各自 register） */
  UI.registerGroup = function(gid, tabs, defTab){
    if(!tabs || !tabs.length) return;
    groups[gid] = tabs;
    tabs.forEach(function(t){ groupOf[t.id] = gid; });
    if(!groupTab[gid]) groupTab[gid] = defTab || tabs[0].id;
    pages[gid] = function(){
      var cur = groupTab[gid];
      var bar = '<div class="tab-row wrap page-tabs">' + tabs.map(function(t){
        /* 12-01 门禁角标：未解锁的深玩法 tab 标锁，点进去由 UI.show 拦截并说明门槛 */
        var locked = QZD.gates && QZD.gates.isUnlocked && !QZD.gates.isUnlocked(t.id);
        return '<button class="tab' + (t.id === cur ? ' active' : '') + (locked ? ' tab-locked' : '') +
          '" data-gtab="' + t.id + '"' + (locked ? ' title="未开放 · 需更多专注"' : '') + '>' +
          (t.icon && QZD.icons ? QZD.icons.span(t.icon, 'tab-icon') : '') +
          '<span>' + t.name + '</span>' + (locked ? '<i class="tab-lock">锁</i>' : '') +
          '</button>';
      }).join('') + '</div>';
      var fn = pages[cur];
      return bar + (fn ? fn() : '<div class="empty">页面不存在</div>');
    };
  };

  function currentKey(){
    return groups[current] ? groupTab[current] : current;
  }

  UI.fmt = {
    /* 资源内部浮点，展示时取整；1e-9 抵消逐秒累加的浮点误差 */
    num: function(n){ return Math.floor((n || 0) + 1e-9).toLocaleString('en-US'); },
    time: function(ts){
      if(!ts) return '—';
      var d = new Date(ts);
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
             ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    },
    escape: function(str){
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
  };

  function pad(n){ return n < 10 ? '0' + n : '' + n; }

  function navName(id){
    for(var i = 0; i < CFG.NAV.length; i++){
      if(CFG.NAV[i].id === id) return CFG.NAV[i].name;
    }
    return '';
  }

  /* 存储被禁时的具体建议：内嵌浏览器 / iOS Safari / 其它，各给一句能照做的。 */
  function storageHint(){
    var ua = '';
    try { ua = navigator.userAgent || ''; } catch(e){}
    if(/MicroMessenger|QQ\/|Weibo|DingTalk|Feishu|Lark|WorkBuddy|AlipayClient/i.test(ua))
      return '当前是应用内置浏览器。点右上角「…」→「在浏览器打开」，用 Safari / Chrome 进殿即可保存。';
    if(/iPhone|iPad|iPod/i.test(ua))
      return '请用 Safari 普通标签页打开（不要用无痕浏览），并确认 设置 → Safari → 高级 → 网站数据 未被关闭。';
    return '请关闭无痕 / 隐私模式，或允许本站使用网站数据后再进殿。';
  }

  /* ---------- 页头：标题 + 存储告警（帝王面板已固定，由 buildTopbar 管理） ---------- */
  UI.refreshHeader = function(){
    var title = document.getElementById('page-title');
    if(title) title.textContent = navName(current);
    var warn = document.getElementById('storage-warn');
    if(warn){
      var canSave = QZD.stateIO.persistent ? QZD.stateIO.persistent() :
        (QZD.stateIO.backend() === 'local');
      warn.classList.toggle('show', !canSave);
      if(!canSave){
        var hint = document.getElementById('storage-hint');
        if(hint && !hint.textContent) hint.textContent = storageHint();
      }
    }
  };

  /* ---------- 导航 ---------- */
  function buildNav(){
    var nav = document.getElementById('nav');
    nav.innerHTML = CFG.NAV.map(function(item){
      return '<button class="nav-item" data-page="' + item.id + '">' +
        (item.icon && QZD.icons ? QZD.icons.span(item.icon, 'nav-icon') : '') +
        '<span>' + item.name + '</span></button>';
    }).join('');
    nav.addEventListener('click', function(e){
      var btn = e.target.closest('[data-page]');
      if(btn) UI.show(btn.getAttribute('data-page'));
    });
  }

  /* ---------- 固定顶栏：帝王面板（每页可见） ---------- */
  function buildTopbar(){
    var dims = document.getElementById('dims');
    if(!dims) return;
    try {
      if(QZD.ui._emperorPanel){
        dims.innerHTML = QZD.ui._emperorPanel(QZD.state);
      }
    } catch(e){ console.error('buildTopbar error:', e); }
  }
  function refreshTopbar(){
    /* 只更新资源数字，不重建 DOM；值没变则完全不触碰（省 CPU）。
       11-19 移除数字滚动：赚钱路径(overview.tick)本就绕过它、基本不生效，
       且每 2s 小幅跳动滚动反而晃眼，回归直接赋值。 */
    var s = QZD.state;
    CFG.RESOURCES.forEach(function(r){
      var el = document.getElementById('ov-res-' + r.key);
      var v = UI.fmt.num(s.resources[r.key]);
      if(el && el.textContent !== v) el.textContent = v;
    });
  }

  function markActive(){
    var items = document.querySelectorAll('.nav-item');
    for(var i = 0; i < items.length; i++){
      items[i].classList.toggle('active', items[i].getAttribute('data-page') === current);
    }
  }

  /* ---------- 页面路由 ---------- */
  /* 旧链接兼容：属地贡赋 → 宏图征伐 */
  var PAGE_ALIAS = { fiefs: 'conquest' };

  /* 检测是否在 PWA standalone 模式（桌面 Chrome 独立窗口 / iOS PWA）
     Chrome standalone PWA 里 location.hash = ... 有时会触发 Chrome 把 standalone
     session 切回浏览器 tab——所以 standalone 模式下跳过 hash 写入，只用内部 state。*/
  var IS_STANDALONE = (function(){
    try {
      if(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if(window.navigator && window.navigator.standalone === true) return true; /* iOS */
    } catch(e){}
    return false;
  })();

  /* 12-08：分组里第一个未锁的 tab（进分组时兜底，避免默认 tab 是锁着的名册） */
  function firstOpenTab(gid){
    var tabs = groups[gid] || [];
    for(var i=0;i<tabs.length;i++){
      if(!QZD.gates || !QZD.gates.isUnlocked || QZD.gates.isUnlocked(tabs[i].id)) return tabs[i].id;
    }
    return null;
  }

  UI.show = function(id){
    if(PAGE_ALIAS[id]) id = PAGE_ALIAS[id];
    /* 12-01 深玩法门禁：未达专注门槛的模块不可进入（导航/快捷入口均汇入此函数）。
       锁的是具体 tab id（roster/conquest/treasure 等），不是一级分组。
       12-08：拦截时不再直接 return —— 否则冷启动 hash=#court/roster 会白屏。
       改为回退到安全落点：分组→首个未锁 tab；子页→所属组首个未锁 tab；否则总览。 */
    if(QZD.gates && QZD.gates.isUnlocked && !QZD.gates.isUnlocked(id)){
      var info = QZD.gates.lockInfo ? QZD.gates.lockInfo(id) : null;
      var fallback = null;
      if(groups[id]) fallback = firstOpenTab(id);
      else if(groupOf[id]) fallback = firstOpenTab(groupOf[id]);
      if(info && QZD.ui.toast) QZD.ui.toast('「' + info.name + '」尚未开放 · ' + info.text +
        (fallback ? '，先带你看看别处' : ''));
      if(fallback) id = fallback;
      else id = 'summary';
    }
    /* 子页 → 先切到所属分组的对应标签 */
    if(groupOf[id]){
      var g = groupOf[id];
      groupTab[g] = id;
      id = g;
    }
    /* 12-08 分组入口：默认 tab 被锁时落到该组第一个未锁的 tab（修「进朝野=名册」锁漏） */
    if(groups[id] && QZD.gates && QZD.gates.isUnlocked &&
       !QZD.gates.isUnlocked(groupTab[id])){
      var open = firstOpenTab(id);
      if(open) groupTab[id] = open;
    }
    if(!pages[id]) id = 'summary';
    current = id;
    /* 12-03 知音提醒：真进了奏折页就静默，并从此刻重新计时 */
    if(QZD.nudge && QZD.nudge.noteVisit && currentKey() === 'memorials') QZD.nudge.noteVisit();
    var want = '#' + id + (groups[id] ? '/' + groupTab[id] : '');
    /* standalone 模式下跳过 hash（Chrome 会错误地开浏览器 tab）；
       但浏览器正文中允许写 hash（后退按钮 / 分享链接）*/
    if(!IS_STANDALONE && location.hash !== want) location.hash = want;
    markActive();
    UI.refreshHeader();
    UI.renderPage();
    if(UI.pomo) UI.pomo.render();
  };

  /* 11-19 省内存：立绘呼吸动画只在进入视口时播放（合成层按需创建）。
     单例观察器；无 IntersectionObserver 时给全部立绘补 .in-view 退化为原行为。 */
  var portraitObserver = null;
  function watchPortraits(root){
    var nodes = root.querySelectorAll('.portrait-svg, .portrait-fallback');
    if(!nodes.length) return;
    if(typeof IntersectionObserver === 'undefined'){
      for(var i = 0; i < nodes.length; i++) nodes[i].classList.add('in-view');
      return;
    }
    if(!portraitObserver){
      portraitObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          en.target.classList.toggle('in-view', en.isIntersecting);
        });
      }, { rootMargin: '80px' });   /* 提前 80px 预热，滚动时不闪 */
    }
    for(var j = 0; j < nodes.length; j++) portraitObserver.observe(nodes[j]);
  }

  /* 11-22 图标体系（单色线性）：按「去空格标题」查 QZD.icons 语义名，
     位于 :before 竖标之后、文字之前；图标由 icons.js 统一生成 SVG。 */
  var TITLE_ICONS = {
    '今日治学':'book', '江山':'crown', '国势':'shield', '批阅中的奏折':'scroll', '今日行动':'bolt',
    '本周进度':'chart', '速记进展':'pen', '科研台账':'layers', '便捷门':'link',
    '今日概览':'gauge', '习惯打卡':'check', '打卡热力图':'flame', '本周三事':'target',
    '科研成就':'trophy', '期限':'clock', '期限前瞻·日历':'calendar', '歇一歇':'moon',
    '进行中的奏折':'scroll', '近7天专注':'clock',
    '名册':'people', '科举':'scroll', '待录人才':'plus', '在朝名臣':'people', '后宫':'heart',
    '选秀':'star', '在宫妃嫔':'heart', '已致仕宗室':'back', '皇子':'people',
    '课题管理':'book', '本周星盘':'sparkle', '周内进度带':'bar', '专注趋势':'chart',
    '勤政画像':'shield', '本周目标':'target', '计划vs实际':'layers', '中断原因':'info',
    '深度与碎片':'layers', '中断时段':'clock', '帝王四维成长':'chart', '本周日程网格':'calendar',
    '议事厅':'chat', '待办总览':'scroll', '历次组会':'archive',
    '灵感罐':'bulb', '落笔':'pen',
    '文渊阁':'book', '今日精读':'book',
    '营造概览':'hammer', '工程营造':'hammer',
    '期限前瞻':'calendar', '畅想所':'bulb', '杂学':'info', '珍宝阁':'gem',
    '征服':'sword', '属地':'map', '征伐':'sword', '营造':'hammer', '珍宝':'gem', '起居':'history',
    '数据导出':'export', '完整存档':'save', '今日时间轴':'clock', '科研投入结构':'chart',
    '效率时段分析':'clock', '批语':'pen', '周几×时辰':'calendar', '单场时长分布':'bar',
    '兵势':'sword', '贡赋':'money', '已归版图':'map', '归档起居注':'history',
    '帝王设置':'gear', '存档信息':'save', '自动备份':'refresh', '立绘素材':'image',
    '测试工具':'tools', '历代年表':'history', '立书':'book', '货架':'cart', '我的珍藏':'gem'
  };
  /* 关键词兜底：标题含这些词时配图（顺序即优先级） */
  var TITLE_HINTS = [
    ['奏折','scroll'], ['专注','clock'], ['打卡','check'], ['日历','calendar'], ['趋势','chart'],
    ['目标','target'], ['灵感','bulb'], ['文献','book'], ['精读','book'], ['组会','chat'],
    ['方向','map'], ['热区','flame'], ['热力','flame'], ['大计','target'], ['课题','book']
  ];
  function decorateTitles(root){
    if(!root || !root.querySelectorAll) return;
    var nodes = root.querySelectorAll('.card-title');
    for(var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      if(el.getAttribute('data-ico')) continue;               /* 已装饰 */
      var raw = (el.textContent || '').trim();
      var key = raw.replace(/\s+/g, '');
      var icon = TITLE_ICONS[key];
      if(!icon){
        for(var j = 0; j < TITLE_HINTS.length; j++){
          if(key.indexOf(TITLE_HINTS[j][0]) >= 0){ icon = TITLE_HINTS[j][1]; break; }
        }
      }
      if(!icon) continue;
      if(!QZD.icons) continue;                       /* 测试桩无图标库时跳过 */
      el.setAttribute('data-ico', '1');
      var span = document.createElement('span');
      span.innerHTML = QZD.icons.span(icon, 'title-ico');
      /* 插到第一个文本节点前（:before 竖标由 CSS 生成，不受影响） */
      el.insertBefore(span.firstChild, el.firstChild);
    }
  }

  /* 11-22 按钮图标（单色线性）：仅高频动作词，语义名对应 QZD.icons。 */
  var BTN_ICONS = [
    ['新建奏折','plus'], ['立奏折','plus'], ['编辑','edit'], ['删除','trash'], ['移除','trash'],
    ['继续专注','play'], ['开始专注','play'], ['办结','done'], ['记一句','pen'],
    ['保存','save'], ['取消','back'], ['确认','done'], ['详情','search'], ['购买','cart'],
    ['采纳为下周三事','check'], ['记录组会','chat'], ['读完了','check'], ['设为今日','flag']
  ];
  function decorateButtons(root){
    if(!root || !root.querySelectorAll) return;
    var btns = root.querySelectorAll('button');
    for(var i = 0; i < btns.length; i++){
      var el = btns[i];
      if(el.getAttribute('data-ico')) continue;
      var raw = (el.textContent || '').trim();
      var key = raw.replace(/\s+/g, '');
      if(/[^\u4e00-\u9fa5]/.test(key)) continue;   /* 只处理纯中文按钮，跳过已带符号/emoji的 */
      var icon = null;
      for(var j = 0; j < BTN_ICONS.length; j++){
        if(key === BTN_ICONS[j][0]){ icon = BTN_ICONS[j][1]; break; }
      }
      if(!icon) continue;
      if(!QZD.icons) continue;
      el.setAttribute('data-ico', '1');
      var span = document.createElement('span');
      span.innerHTML = QZD.icons.span(icon, 'btn-ico');
      el.insertBefore(span.firstChild, el.firstChild);
    }
  }

  UI.renderPage = function(){
    var root = document.getElementById('page-root');
    /* 12-01 整页兜底：此前只有页面函数在 try 内，场景横幅/图标装饰/挂载钩子在包外 ——
       它们任何一处抛异常都会让 renderPage 直接死掉，#page-root 保持空白且无报错文字。
       现在整页一个 try，异常直接显示在页面上（F12 被禁用时这是唯一证据）。 */
    try {
      var fn = pages[current];
      var html = fn ? fn() : '<div class="empty">页面不存在</div>';
      /* 11-19 场景横幅：三个一级页面顶部各一条（金銮殿/御书房/舆图），
         金銮殿随时辰换色；纯 SVG + CSS，热区点击由 scenes.js 委托处理。 */
      var banner = (QZD.scenes && QZD.scenes.banner) ? QZD.scenes.banner(current) : '';
      if(!root) return;
      root.innerHTML = banner + html;
      decorateTitles(root);
      decorateButtons(root);
      watchPortraits(root);
      var key = currentKey();
      if(hooks[current]) hooks[current](root);
      else if(key !== current && hooks[key]) hooks[key](root);
    } catch(e){
      console.error('[renderPage]', current, '->', currentKey(), e);
      if(root){
        root.innerHTML = '<div class="empty" style="border:2px solid #b3542e;padding:16px;line-height:1.8">' +
          '页面渲染出错：' + String((e && e.message) || e) +
          '<br><span class="card-note">请把这段文字截图发给 AI（按 F12 或 Ctrl+Shift+I 也能看到控制台）。</span></div>';
      }
    }
  };

  UI.current = function(){ return current; };
  UI.currentTab = currentKey;
  UI.page = function(id){ return pages[id] || null; };

  UI.onStateChanged = function(){
    UI.refreshHeader();
    refreshTopbar();
    UI.renderPage();
    if(UI.pomo) UI.pomo.render();
  };

  /* 轻量刷帧：只更新真正每秒变化的内容，不重建整页。
     注意：roster 内含 Live2D 画布，若每秒 innerHTML 重建会销毁 WebGL 上下文；
     tasks 页含输入框与奏折列表，重建会清空正在输入的内容 —— 两者都禁止整页重绘 */
  UI.refreshLive = function(){
    var focusing = QZD.pomodoro && QZD.pomodoro.isActive();
    /* 12-08：原 current === 'overview' 分支已删除——导航里没有 overview 页
       （总览是 summary 分组 + tasks.js 的 ov 子页），QZD.overview.tick 从未触发。
       顶栏资源数字仍由 refreshTopbar() 更新。 */
    if(current === 'tasks' && QZD.tasks && QZD.tasks.tick){
      /* 今日勤政页含输入框与奏折列表：只更新数字，绝不重建 DOM */
      QZD.tasks.tick();
    }
    if(UI.pomo) UI.pomo.render();
  };

  function parseTarget(){
    var raw = location.hash.replace(/^#/, '') || 'summary';
    var seg = raw.split('/');
    return seg[1] || seg[0] || 'summary';
  }

  UI.init = function(){
    /* 注册分组页：必须等所有子页 register 完（main.js 最后执行） */
    (CFG.GROUPS || []).forEach(function(g){
      UI.registerGroup(g.id, g.tabs, g.tabs && g.tabs[0] && g.tabs[0].id);
    });
    buildNav();
    buildTopbar();
    /* 页面内跳转：data-goto 跳页面，data-gtab 切分组标签 */
    document.addEventListener('click', function(e){
      var btn = e.target.closest('[data-goto]');
      if(btn){ UI.show(btn.getAttribute('data-goto')); return; }
      var tab = e.target.closest('[data-gtab]');
      if(tab) UI.show(tab.getAttribute('data-gtab'));
    });
    window.addEventListener('hashchange', function(){
      UI.show(parseTarget());
    });
    UI.show(parseTarget());
  };

  /* ---------- 弹窗 ---------- */
  UI.modal = function(opts){
    opts = opts || {};
    /* 11-29 沉浸氛围 class：白名单，避免任意字符串进 class */
    var mood = opts.mood && /^(dawn|day|dusk|night)$/.test(opts.mood) ? opts.mood : '';
    var mask = document.createElement('div');
    mask.className = 'modal-mask';

    var foot = opts.ok
      ? '<button class="btn ghost" data-modal-cancel>' + (opts.cancelText || '取消') + '</button>' +
        '<button class="btn primary" data-modal-ok>' + (opts.okText || '确定') + '</button>'
      : '<button class="btn ghost" data-modal-cancel>' + (opts.cancelText || '关闭') + '</button>';

    mask.innerHTML =
      '<div class="dialog' + (opts.wide ? ' wide' : '') + (mood ? ' mood-' + mood : '') + '" role="dialog">' +
        '<h3 class="dialog-title">' + (opts.title || '') + '</h3>' +
        '<div class="dialog-body">' + (opts.body || '') + '</div>' +
        '<div class="dialog-foot">' + foot + '</div>' +
      '</div>';

    document.getElementById('modal-root').appendChild(mask);

    function close(){
      if(mask.parentNode) mask.parentNode.removeChild(mask);
    }
    function cancel(){
      close();
      if(opts.onCancel) opts.onCancel();
    }

    mask.addEventListener('click', function(e){
      if(e.target === mask) cancel();
      else if(e.target.closest('[data-modal-cancel]')) cancel();
      else if(e.target.closest('[data-modal-ok]')){
        /* onOk 返回 false 表示校验未过，弹窗保持打开 */
        var keep = false;
        if(opts.onOk) keep = opts.onOk(mask) === false;
        if(!keep) close();
      }
    });

    return { close: close, root: mask };
  };

  UI.confirm = function(text, onOk, opts){
    opts = opts || {};
    UI.modal({
      title: opts.title || '请确认',
      body: text,
      ok: true,
      okText: opts.okText || '确定',
      onOk: onOk,
      onCancel: opts.onCancel
    });
  };

  /* 公共：灵感编辑弹层（所有页面的 data-idea-edit 都调这个）*/
  UI.openIdeaEditor = function(ideaId){
    var idea = QZD.idea.list().filter(function(x){ return x.id === ideaId; })[0];
    if(!idea) return;
    document.querySelectorAll('.modal-mask').forEach(function(m){ if(m.parentNode) m.parentNode.removeChild(m); });
    var ESC = function(t){ return QZD.ui.fmt.escape(t); };
    UI.modal({
      title: '编辑灵感',
      body:
        '<div class="field"><label>标签</label><input id="ie-tag" value="' + ESC(idea.tag || '') + '" maxlength="16"></div>' +
        '<div class="field"><label>内容</label><textarea id="ie-text" rows="3" maxlength="200" style="width:100%;padding:8px;border:1px solid var(--line);border-radius:4px;font-size:12px;font-family:inherit">' + ESC(idea.text || '') + '</textarea></div>' +
        (idea.hatched
          ? '<p style="font-size:11px;color:#8a8574;margin-top:6px">当前关联：已挂到 ' +
              ESC(hatchLabelSimple(idea.hatchedType, idea.hatchedRef)) +
            '</p>'
          : '') +
        '<div style="display:flex;gap:6px;margin-top:8px">' +
          '<button class="chip sm danger" id="ie-remove">🗑 删除此灵感（会从所有模块解除关联）</button>' +
        '</div>',
      ok: true, okText: '保存',
      onOk: function(){
        QZD.idea.edit(ideaId, {
          tag: document.getElementById('ie-tag').value,
          text: document.getElementById('ie-text').value
        });
        UI.onStateChanged();
      }
    });
    setTimeout(function(){
      var rm = document.getElementById('ie-remove');
      if(rm) rm.addEventListener('click', function(){
        QZD.idea.remove(ideaId);
        document.querySelectorAll('.modal-mask').forEach(function(m){ if(m.parentNode) m.parentNode.removeChild(m); });
        UI.onStateChanged();
      });
    }, 20);
  };

  /* hatchLabel 简化版（避免循环依赖 pages/idea.js 没加载）*/
  function hatchLabelSimple(type, ref){
    if(!type) return '';
    var names = {
      subject:'课题', meeting:'议事厅', thesis:'文渊阁',
      goal:'千秋大计', memorial:'奏折', checkin:'常课', reading:'阅读',
      custom:'自定义', other:'独立落地'
    };
    return (names[type] || type) + (ref ? ' · ' + ref : '');
  }

  /* 公共 click 委托：data-idea-edit → 打开灵感编辑弹层
     因为 render.js 先于各页面绑定，所以它最先拿到事件并 return，
     各页面后续的 unlink handler 不受影响（点 × 才会 return）*/
  document.addEventListener('click', function(e){
    var edit = e.target.closest('[data-idea-edit]');
    if(edit){
      /* 排除 chip 内部的 × 按钮：那个走 unlink handler */
      if(!e.target.closest('b')){
        UI.openIdeaEditor(edit.getAttribute('data-idea-edit'));
        e.stopPropagation();
      }
      return;
    }
  }, false);

  /* ---------- toast ---------- */
  UI.toast = function(text){
    var host = document.getElementById('toast-root');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    host.appendChild(el);
    setTimeout(function(){ el.classList.add('out'); }, 1800);
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 2200);
  };

  /* ---------- 昭幸大屏：大立绘 + 叠在图上的文字（榻前片段或台词） ----------
     opts.scenes 为榻前片段数组时，文字层取代下方气泡、整段淡入；
     opts.morning/opts.after/opts.goodNews 提供时，大屏内点「下一幕」依次演
     榻前 → 罗帐淡出 → 次晨 → 喜讯，全程不关立绘（合并原过场窗）。
     点立绘换姿态与换段各自独立循环。不传 scenes 则沿用旧台词气泡。 */
  UI.favorScreen = function(consort, dlg, opts){
    if(!dlg || !consort) return;
    opts = opts || {};
    var scenes = Array.isArray(opts.scenes) && opts.scenes.length
      ? opts.scenes.slice() : null;
    var sceneIdx = 0;
    /* 时辰前缀按真实时间，避免白天侍寝也写「入夜」。只影响这行标签，文案池不动。 */
    function timeLabelOf(h){
      if(h >= 5 && h < 8) return '清晨 · 天光初透';
      if(h >= 8 && h < 11) return '上午 · 日上帘栊';
      if(h >= 11 && h < 13) return '日中 · 庭前昼静';
      if(h >= 13 && h < 17) return '午后 · 日影西斜';
      if(h >= 17 && h < 19) return '傍晚 · 暮色初合';
      if(h >= 19 && h < 23) return '入夜 · 灯下屏退左右';
      return '夜深 · 更漏沉沉';
    }
    /* 分幕：侍寝才有多幕，普通相处只有一屏。
       幕标签可由 opts.labels 覆盖（侍寝按开始时刻走清晨/日中/入夜不同时间线）。 */
    var LB = opts.labels || {};
    var curtains = [];
    if(scenes){
      curtains.push({ label: LB.first || '榻前', text: null });   /* text=null 表示当前 scene 段 */
      curtains.push({ label: LB.curtain || '罗帐落下',
        text: (LB.curtainText || '罗帐落下，帐钩轻晃，灯影隔了一层暖色。') + '\n\n—— 文字淡出 ——' });
      if(opts.morning) curtains.push({ label: LB.next || '次晨', text: opts.morning });
      if(opts.after)   curtains.push({ label: LB.after || '隔日', text: opts.after });
      if(opts.goodNews) curtains.push({ label: '喜讯', text: opts.goodNews });
    }
    var curtainIdx = 0;
    /* 11-29 沉浸：侍寝大屏也随时辰上光影。mood 由 story 传，白名单防注入。 */
    var mood = opts.mood && /^(dawn|day|dusk|night)$/.test(opts.mood) ? opts.mood : '';
    var lens = (typeof opts.lens === 'number' && opts.lens > 0 && opts.lens < 1.5)
      ? opts.lens : 0;
    var lensStyle = lens ? ' style="--lens:' + lens + '"' : '';
    var mask = document.createElement('div');
    mask.className = 'favor-mask' + (mood ? ' mood-' + mood : '');
    /* 11-29 环境音：侍寝大屏开启即按当前时辰配音景（用户手势内，可出声） */
    if(QZD.ambience && mood && QZD.ambience.isEnabled && QZD.ambience.isEnabled())
      QZD.ambience.playForMood ? QZD.ambience.playForMood(mood) : QZD.ambience.playForBand(mood);
    var portraitHtml = consort.video
      ? QZD.portrait.video(consort.video, consort.name)
      : QZD.portrait.svg(consort.id, consort.name,
          { kind: 'female', img: consort.img, model: consort.model });
    var hasPoses = Array.isArray(consort.poses) && consort.poses.length > 1;
    var poseHtml = '';
    if(hasPoses){
      /* 姿态记忆可见：poseIndex 存档持久，这里显示「第 N 张」+圆点，
         换姿态后关掉大屏、下次再从存档读回，仍停在该张。 */
      poseHtml = '<div class="favor-poses">' +
        '<span class="favor-pose-count" data-pose-count>' +
          ((consort.poseIndex || 0) + 1) + ' / ' + consort.poses.length + '</span>' +
        consort.poses.map(function(p, i){
          return '<button class="pose-dot' + (i === (consort.poseIndex || 0) ? ' active' : '') +
            '" data-pose="' + i + '" title="姿态 ' + (i + 1) + '"></button>';
        }).join('') + '</div>';
    }

    mask.innerHTML =
      '<div class="favor-screen" role="dialog" aria-modal="true">' +
        '<div class="favor-portrait" data-favor-portrait title="' +
          (hasPoses ? '轻点立绘，跳下一幕并换姿态' : '轻点立绘，换一句') + '">' +
          '<div class="favor-pic' + (lens ? ' story-lens' : '') + '"' + lensStyle + '>' + portraitHtml + '</div>' +
          '<div class="favor-scrim"></div>' +
          poseHtml +
          '<div class="favor-overlay">' +
            (scenes
              ? '<div class="favor-scene-time" data-favor-time>' + timeLabelOf(new Date().getHours()) + '</div>' +
                '<div class="favor-scene-wrap">' +
                '<div class="favor-scene" data-favor-scene></div></div>' +
                '<div class="favor-scene-hint" data-scene-hint>轻点立绘 · 跳下一幕' +
                '<span class="favor-scroll-tip"> · ↑↓ 可滑动</span></div>'
              : '<div class="favor-bubble-wrap">' +
                '<div class="favor-bubble"><span class="favor-say-name">' +
                  UI.fmt.escape(consort.name) + '：</span>' +
                  '<span data-favor-bubble></span></div>' +
                '</div>') +
          '</div>' +
        '</div>' +
        (curtains.length > 1
          ? '<button class="favor-next" data-favor-next>下一幕 · ' +
              UI.fmt.escape(curtains[1].label) + ' →</button>' : '') +
        '<button class="favor-close" aria-label="关闭" title="关闭">×</button>' +
      '</div>';

    /* 打字机：逐字显示台词。
       11-19：系统开启「减少动态效果」时直接显示全文，不跑定时器（省 CPU）。 */
    function typeInto(el, text, speed){
      if(!el) return;
      if(el.__typer) clearInterval(el.__typer);
      el.textContent = '';
      var reduce = false;
      try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch(e){}
      if(reduce){ el.textContent = text || ''; return; }
      var i = 0;
      el.__typer = setInterval(function(){
        i++;
        el.textContent = text.slice(0, i);
        if(i >= text.length){ clearInterval(el.__typer); el.__typer = null; }
      }, speed || 30);
    }
    /* 点击立绘：抖一下；抖完执行 done（多姿态切换用） */
    function shake(done){
      var pic = mask.querySelector('.favor-pic');
      if(!pic){ if(done) done(); return; }
      if(pic.__shaking) return;          /* 抖动未结束时不重复触发 */
      pic.__shaking = true;
      pic.classList.remove('shake');
      void pic.offsetWidth;
      pic.classList.add('shake');
      pic.addEventListener('animationend', function handler(){
        pic.classList.remove('shake');
        pic.__shaking = false;
        pic.removeEventListener('animationend', handler);
        if(done) done();
      });
    }

    /* 应用某个姿态：换图 + 同步圆点 */
    function applyPose(pc){
      if(!pc) return;
      consort.img = pc.img;
      consort.poseIndex = pc.poseIndex;
      var imgEl = mask.querySelector('.favor-pic img');
      if(imgEl) imgEl.src = pc.img;
      /* 新图再缩放抖动一下 */
      var pic = mask.querySelector('.favor-pic');
      if(pic){
        pic.classList.remove('pose-shake');
        void pic.offsetWidth;
        pic.classList.add('pose-shake');
        pic.addEventListener('animationend', function h(){
          pic.classList.remove('pose-shake');
          pic.removeEventListener('animationend', h);
        });
      }
      var ds = mask.querySelectorAll('[data-pose]');
      for(var i = 0; i < ds.length; i++){
        ds[i].classList.toggle('active',
          Number(ds[i].getAttribute('data-pose')) === pc.poseIndex);
      }
      var cnt = mask.querySelector('[data-pose-count]');
      if(cnt && Array.isArray(consort.poses)){
        cnt.textContent = (pc.poseIndex + 1) + ' / ' + consort.poses.length;
      }
    }

    /* 榻前文字层：整段淡入（长文不逐字念，避免等太久）；换段时重播淡入 */
    function renderSceneText(text){
      var el = mask.querySelector('[data-favor-scene]');
      if(!el) return;
      el.classList.remove('scene-in');
      void el.offsetWidth;
      el.textContent = text;
      el.classList.add('scene-in');
      /* 换段后滚动条回到顶部：长文从头读，不残留在上一段的位置 */
      var wrap = mask.querySelector('.favor-scene-wrap');
      if(wrap) wrap.scrollTop = 0;
      updateScrollTip();
    }
    /* 内容超出时才点亮「↑↓ 可滑动」提示；滚到底部即熄灭，不必等滑完才发现 */
    function updateScrollTip(){
      var wrap = mask.querySelector('.favor-scene-wrap');
      var hint = mask.querySelector('[data-scene-hint]');
      if(!wrap || !hint) return;
      var more = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight > 6;
      if(more) hint.classList.add('scrollable');
      else hint.classList.remove('scrollable');
      if(!wrap.__tipBound){
        wrap.__tipBound = true;
        wrap.addEventListener('scroll', updateScrollTip);
      }
    }
    function showScene(i){
      if(!scenes) return;
      sceneIdx = i % scenes.length;
      if(curtainIdx === 0) renderSceneText(scenes[sceneIdx]);  /* 榻前：显示当前片段 */
    }
    /* 下一幕：榻前 → 罗帐淡出 → 次晨 → 喜讯，全程不关大屏。
       只负责幕/文字；姿态由 advancePose 独立推进，两者不绑定。 */
    function nextCurtain(){
      if(curtainIdx >= curtains.length - 1) return false;
      curtainIdx++;
      var cur = curtains[curtainIdx];
      if(curtainIdx === 0) showScene(sceneIdx);
      else renderSceneText(cur.text || '');
      var btn = mask.querySelector('[data-favor-next]');
      if(btn){
        if(curtainIdx >= curtains.length - 1) btn.style.display = 'none';
        else btn.textContent = '下一幕 · ' + curtains[curtainIdx + 1].label + ' →';
      }
      return true;
    }
    /* 换下一张立绘：姿态索引独立 +1 循环，与幕/文案一一解耦 */
    function advancePose(){
      if(hasPoses) applyPose(QZD.harem.cyclePose(consort.id));
    }
    if(scenes){
      showScene(0);
    }else{
      typeInto(mask.querySelector('[data-favor-bubble]'), dlg.text, 28);
    }

    /* 换一句/换一段：有片段则换下一段榻前描写（仅榻前幕有效）；否则重抽台词。
       抖动由点击处统一处理，这里只换内容。 */
    function regreet(){
      if(scenes){ if(curtainIdx === 0) showScene(sceneIdx + 1); return; }
      if(!QZD.harem.buildDialogue) return;
      var nd = QZD.harem.buildDialogue(consort, !!dlg.pregnant);
      typeInto(mask.querySelector('[data-favor-bubble]'), nd.text, 28);
    }

    mask.addEventListener('click', function(e){
      if(e.target === mask || e.target.closest('.favor-close') || e.target.closest('[data-favor-close]')){
        var bb = mask.querySelector('[data-favor-bubble]');
        if(bb && bb.__typer) clearInterval(bb.__typer);
        var sc = mask.querySelector('[data-favor-scene]');
        if(sc) sc.classList.remove('scene-in');
        if(QZD.ambience && QZD.ambience.stop) QZD.ambience.stop();
        /* 12-01 关大屏后释放占用并恢复主界面音景，避免"侍寝一次后全程无声" */
        if(QZD.ambience && QZD.ambience.releaseHold) QZD.ambience.releaseHold();
        if(QZD.ambience && QZD.ambience.isArmed && QZD.ambience.isArmed() &&
           QZD.ambience.playForNow) QZD.ambience.playForNow();
        if(mask.parentNode) mask.parentNode.removeChild(mask);
        return;
      }
      /* 顶部圆点：直接跳到指定姿态 */
      var poseBtn = e.target.closest('[data-pose]');
      if(poseBtn){
        applyPose(QZD.harem.setPose(consort.id, Number(poseBtn.getAttribute('data-pose'))));
        return;
      }

      /* 下一幕：幕/文字 +1，同时立绘也换下一张（图文解耦、不一一绑定，
         只是两个循环各往前走一格）。幕到头时按钮已隐藏，点不到。 */
      if(e.target.closest('[data-favor-next]')){
        advancePose();
        nextCurtain();
        return;
      }

      /* 点击立绘 = 跳下一幕 + 下一张立绘 + 换文案，三个动作各自独立循环：
         - 有姿态：先抖一下换下一张图；
         - 有多幕且未到头：幕 +1（次晨/喜讯等）；
           幕已到头（或无分幕）：换文案（榻前下一段 / 台词重抽），保证点下去总有变化。 */
      if(e.target.closest('[data-favor-portrait]') && !e.target.closest('.favor-overlay')){
        var advanceTextAndCurtain = function(){
          var stepped = curtains.length > 1 ? nextCurtain() : false;
          if(!stepped) regreet();   /* 幕到头/无分幕时走文案，避免点了无反应 */
        };
        if(hasPoses){
          shake(function(){
            applyPose(QZD.harem.cyclePose(consort.id));  /* 立绘独立 +1 */
            advanceTextAndCurtain();                       /* 幕 +1，到头换文案 */
          });
        }else{
          advanceTextAndCurtain();
        }
      }
    });
    document.getElementById('modal-root').appendChild(mask);
    /* 挂载后才量得到真实高度：此时再判一次是否需要「可滑动」提示 */
    if(scenes) updateScrollTip();
  };
})();
