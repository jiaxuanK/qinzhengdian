/* ============================================================
   ui/breath.js · 歇一歇（节拍呼吸放松层）
   ------------------------------------------------------------
   节奏：吸 4s → 屏息 2s → 呼 6s，一个周期 12 秒。
   零常驻开销：只有打开休息层才起 1 秒定时器，关闭即清。
   不碰专注计时、不记收益、不写存档 —— 纯粹放松。
   ============================================================ */
(function(){
  var Q = QZD;
  var UI = QZD.ui = QZD.ui || {};
  var PHASES = [
    { key:'inhale', name:'吸 气', dur:4 },
    { key:'hold',   name:'屏 息', dur:2 },
    { key:'exhale', name:'呼 气', dur:6 }
  ];
  var CYCLE = 12;
  /* 视觉节奏表：从 config.REST.METHODS 读，缺省回退到呼吸法。
     每种方法 = 一个视觉母题 + 一套阶段提示，彻底告别「五个方法同一个环」。 */
  var VISUALS = {
    breath:  { visual:'ring',     cycle:12, phases:PHASES.slice() },
    eyes:    { visual:'horizon',  cycle:20, phases:[{name:'望向远处',dur:15},{name:'轻轻眨眼',dur:5}] },
    gong:    { visual:'gong',     cycle:160, phases:[
                {name:'按揉攒竹穴',dur:32,desc:'眉头内侧凹陷处 · 拇指按揉'},
                {name:'挤按睛明穴',dur:32,desc:'鼻根两侧 · 食指按住向内挤'},
                {name:'按揉四白穴',dur:32,desc:'颧骨下方凹陷 · 中指按揉'},
                {name:'轮刮眼眶',  dur:32,desc:'拇指按太阳穴 · 食指刮上下眼眶'},
                {name:'揉天应穴',  dur:32,desc:'发际正中下方 · 双手拇指按揉'}
              ] },
    wake:    { visual:'figure',   cycle:50, phases:[
                {name:'站 起',dur:5},{name:'仰 头',dur:8},{name:'按风池',dur:15},
                {name:'快眨眼',dur:10},{name:'快呼吸',dur:12}
              ] },
    stretch: { visual:'figure',   cycle:24, phases:[{name:'站 起',dur:4},{name:'伸 展',dur:8},{name:'转 肩',dur:8},{name:'归 位',dur:4}] },
    listen:  { visual:'waves',    cycle:30, phases:[{name:'听最响的',dur:10},{name:'找最轻的',dur:10},{name:'听全景',dur:10}] },
    write:   { visual:'page',     cycle:20, phases:[{name:'随便写',dur:20}] }
  };
  function visuals(){
    var src = (Q.rest && Q.rest.methods) ? Q.rest.methods() : [];
    var out = {};
    src.forEach(function(m){
      out[m.id] = {
        visual: m.visual || 'ring',
        cycle: m.cycle || 12,
        /* phases 带上 desc（动作提示）；旧方法没有 desc 就是空串，不影响 */
        phases: (m.phases && m.phases.length) ? m.phases.map(function(p){
          return { name: p.name, dur: p.dur, desc: p.desc || '' };
        }) : PHASES.slice()
      };
    });
    return Object.keys(out).length ? out : VISUALS;
  }
  function visualOf(method){
    var v = visuals();
    return v[method] || VISUALS[method] || VISUALS.breath;
  }
  var timer = null, startAt = 0, minutes = 3, lastWord = '', lastCount = '', currentMethod = 'breath';
  /* 眼保健操：已播过的拍号，避免同拍重复发声 */
  var lastPlayedBeat = '';
  /* 11-26 休息回执：整段休息的起点（切方法不重置，回执按整段算） */
  var restStartAt = 0;

  function overlay(){ return document.getElementById('rest-overlay'); }

  function ensure(){
    var o = overlay();
    if(o) return o;
    o = document.createElement('div');
    o.id = 'rest-overlay';
    o.className = 'rest-overlay';
    o.style.display = 'none';
    o.innerHTML =
      '<div class="rest-inner">' +
        '<div class="rest-head"><b>歇 一 歇</b>' +
          '<button type="button" class="rest-x" data-rest-close title="关闭（Esc）">×</button></div>' +
        '<div class="rest-methods" id="rest-methods"></div>' +
        '<div class="rest-stage" id="rest-stage"></div>' +
        '<div class="rest-beats" id="rest-beats"><span>吸 4 秒</span><i></i><span>停 2 秒</span><i></i><span>呼 6 秒</span></div>' +
        '<div class="rest-mins">' +
          '<button type="button" class="rest-min" data-rest-min="1">1 分钟</button>' +
          '<button type="button" class="rest-min active" data-rest-min="3">3 分钟</button>' +
          '<button type="button" class="rest-min" data-rest-min="5">5 分钟</button>' +
          '<button type="button" class="rest-min" data-rest-min="0">不限时</button>' +
        '</div>' +
        '<div class="rest-companion" id="rest-companion" style="display:none"></div>' +
        '<div class="rest-resume" id="rest-resume"></div>' +
        '<div class="rest-foot"><span id="rest-count">3:00</span> · 不记收益，只管放松 · Esc 退出</div>' +
      '</div>';
    document.body.appendChild(o);
    o.addEventListener('click', function(e){
      if(e.target.closest('[data-rest-close]')){ cancelRest(); return; }
      /* 工具箱：切换方法（不重置计时，落点保留） */
      var mb = e.target.closest('[data-rest-method]');
      if(mb){
        var mid = mb.getAttribute('data-rest-method');
        var c = Q.rest && Q.rest.begin ? Q.rest.begin({ method:mid, minutes:minutes,
                    trigger: (Q.rest.context()||{}).trigger || 'manual' }) : null;
        if(currentMethod === 'write') saveNote();   /* 从纸页切走：先收好写的内容 */
        currentMethod = mid;
        renderStage(mid);        /* 换舞台：环/地平线/穴位点/人形/声波/纸页 */
        renderMeta(c);
        startAt = Date.now();    /* 阶段从头起步 */
        lastWord = ''; lastCount = '';
        restartTimer();          /* 拍子重新对齐，别让节拍漂移 */
        tick();
        return;
      }
      /* 回场：手动续上同一折 */
      if(e.target.closest('[data-rest-resume]')){ doResume(); return; }
      var m = e.target.closest('[data-rest-min]');
      if(m){
        minutes = parseInt(m.getAttribute('data-rest-min'), 10) || 0;
        var all = o.querySelectorAll('.rest-min');
        for(var i=0; i<all.length; i++) all[i].classList.remove('active');
        m.classList.add('active');
        startAt = Date.now();
        lastWord = ''; lastCount = '';
        if(Q.rest && Q.rest.begin){
          var c2 = Q.rest.context() || {};
          renderMeta(Q.rest.begin({ method:c2.method || 'breath', minutes:minutes, trigger:c2.trigger || 'manual' }));
        }
        tick();
        return;
      }
    });
    return o;
  }

  function fmt(sec){
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function phaseAt(sec){
    var p = sec % CYCLE, acc = 0;
    for(var i=0; i<PHASES.length; i++){
      acc += PHASES[i].dur;
      if(p < acc) return { phase: PHASES[i], left: Math.ceil(acc - p) };
    }
    return { phase: PHASES[PHASES.length-1], left: 1 };
  }

  function setText(sel, txt){
    var el = document.querySelector(sel);
    if(el && el.textContent !== txt) el.textContent = txt;
  }

  function esc(s){ return UI.fmt && UI.fmt.escape ? UI.fmt.escape(s) : String(s || ''); }

  /* 按视觉母题渲染中央舞台。每次切方法都会重建，动画从头起步。 */
  function renderStage(method){
    var stage = document.getElementById('rest-stage');
    if(!stage) return;
    var v = visualOf(method).visual;
    var html = '';
    if(v === 'horizon'){
      /* 远眺：暮色天光 + 视线光路 + 远处焦点 + 闭眼压暗层。
         光路的作用是把视线"推"到远处（20-20-20 的第一步是把目光推远，不是留在屏幕上）。 */
      html = '<div class="rest-horizon" id="rest-horizon">' +
               '<div class="rh-sky"></div>' +
               '<div class="rh-sun"></div>' +
               '<div class="rh-guide"></div>' +
               '<div class="rh-focus"></div>' +
               '<div class="rh-hill rh-hill-a"></div>' +
               '<div class="rh-hill rh-hill-b"></div>' +
               '<div class="rh-line"></div>' +
               '<div class="rh-dim"></div>' +
               '<div class="rest-word" id="rest-word">望向远处</div>' +
             '</div>';
    }else if(v === 'figure'){
      /* 12-01 醒神/舒展：弃用看不懂的方块小人，改大字动作 + 说明 + 节拍。
         动作全靠文字说清，配合节拍音；不做表达不清的图像。 */
      html = '<div class="rest-action" id="rest-action">' +
               '<div class="ra-step" id="ra-step">第 1 步</div>' +
               '<div class="ra-name" id="rest-word">站起来</div>' +
               '<div class="ra-desc" id="rest-sub">双脚与肩同宽，慢慢站起</div>' +
               '<div class="ra-count" id="ra-count">5 秒</div>' +
               '<div class="ra-track"><i id="ra-bar"></i></div>' +
               '<div class="ra-hint">跟着文字做 · 拍子会响</div>' +
             '</div>';
    }else if(v === 'waves'){
      /* 正念听：三圈声波由近及远扩散 */
      html = '<div class="rest-waves">' +
               '<i></i><i></i><i></i><b class="rw-core"></b>' +
               '<div class="rest-word" id="rest-word">听最响的</div>' +
             '</div>';
    }else if(v === 'page'){
      /* 随手写：真的能写——横线纸页上放输入框，歇完存进灵感罐 */
      html = '<div class="rest-page">' +
               '<label class="rp-label" for="rest-note">想到什么就写，不评判、不停笔</label>' +
               '<textarea id="rest-note" class="rest-note" ' +
                 'placeholder="脑子里飘过的任何东西…（歇完自动收进朱批灵感罐）"></textarea>' +
             '</div>';
    }else if(v === 'gong'){
      /* 眼保健操：闭眼按揉。
         视觉必须极简 —— 盯着动画看就等于没闭眼；拍子靠声音（节拍音），
         屏幕上只留一个明灭的暗点 + 节名 + 手法提示 + 拍号。 */
      html = '<div class="rest-gong">' +
               '<div class="rg-pulse" id="rest-pulse"></div>' +
               '<div class="rest-word" id="rest-word">按揉攒竹穴</div>' +
               '<div class="rg-sub" id="rest-sub">眉头内侧凹陷处 · 拇指按揉</div>' +
               '<div class="rg-count" id="rest-gcount">第 1 / 5 节</div>' +
             '</div>';
    }else{
      /* 节拍呼吸：原呼吸环 */
      html = '<div class="rest-ring" id="rest-ring">' +
               '<div class="rest-core"></div>' +
               '<div class="rest-word" id="rest-word">跟着圈，慢慢来</div>' +
             '</div>';
    }
    stage.innerHTML = html;
    stage.setAttribute('data-visual', v);
    lastWord = '';
    lastPlayedBeat = '';
  }

  /* 渲染工具箱方法条 + 回场条（落点来自 rest 系统） */
  function renderMeta(ctx){
    var methods = (Q.rest && Q.rest.methods) ? Q.rest.methods() : (UI.rest.methods ? UI.rest.methods() : []);
    var box = document.querySelector('#rest-methods');
    if(box && methods.length){
      var html = '';
      for(var i=0; i<methods.length; i++){
        var m = methods[i];
        html += '<button type="button" class="rest-method' + (ctx && ctx.method === m.id ? ' active' : '') +
                '" data-rest-method="' + m.id + '" title="' + esc(m.desc) + '">' + esc(m.name) + '</button>';
      }
      box.innerHTML = html;
    }
    var beats = document.querySelector('#rest-beats');
    if(beats && ctx && ctx.methodInfo && ctx.methodInfo.beats){
      beats.innerHTML = '<span>' + esc(ctx.methodInfo.beats) + '</span>';
    }
    var rb = document.querySelector('#rest-resume');
    if(rb){
      rb.innerHTML = (ctx && ctx.resume)
        ? '<span>歇好就回去，别断在这一折 · </span>' +
          '<button type="button" class="rest-resume-btn" data-rest-resume>续上《' + esc(ctx.title || '这一折') + '》 →</button>'
        : '';
    }
    /* 11-29 妃子同休：带陪伴妃子时，显示一句她同休的姿态。
       不给好感/宠爱/资源——她只是陪你歇，不是又一轮刷奖励。 */
    var cb = document.querySelector('#rest-companion');
    if(cb){
      if(ctx && ctx.companionId && Q.rest && Q.rest.companionRestLine){
        var c = Q.harem && Q.harem.consortById ? Q.harem.consortById(ctx.companionId) : null;
        var line = Q.rest.companionRestLine(ctx.method);
        cb.innerHTML = line ? '<span class="rc-name">' + esc(c ? c.name : '她') + '</span> · ' + esc(line) : '';
        cb.style.display = line ? '' : 'none';
      }else{
        cb.innerHTML = ''; cb.style.display = 'none';
      }
    }
  }

  /* 回场：从专注中进来时恢复原场；从收工进来时重开同一折 */
  function doResume(){
    var c = Q.rest && Q.rest.context ? Q.rest.context() : null;
    var p = Q.state && Q.state.pomodoro;
    var r = null;
    if(p && p.status === 'paused' && c && c.resume &&
       p.boundMemorialId === c.memorialId && Q.pomodoro.resume){
      r = p.restPause && Q.pomodoro.resumeFromRest
        ? Q.pomodoro.resumeFromRest()             /* 歇息暂停：专用恢复，不计额度 */
        : Q.pomodoro.resume();                    /* 原场未结算，直接恢复 */
      if(r && r.ok === false){ if(UI.toast) UI.toast(r.error || '恢复失败'); return; }
    }else if(Q.rest && Q.rest.resume){
      r = Q.rest.resume();                        /* 收工后重开同一折 */
      if(r && r.ok === false){ if(UI.toast) UI.toast(r.error || '续上失败'); return; }
    }
    close(false);
    if(UI.toast) UI.toast('已续上 · 继续这一折');
  }

  function cancelRest(){
    if(Q.rest && Q.rest.cancel) Q.rest.cancel();
    close(false);
  }

  /* 随手写：把纸页上的字收进朱批灵感罐。只在有内容时写，不写盘空记录。 */
  function saveNote(){
    var ta = document.getElementById('rest-note');
    var text = ta && ta.value ? String(ta.value).trim() : '';
    if(!text) return false;
    if(Q.idea && Q.idea.add){
      var r = Q.idea.add(text, '歇息');
      if(r && r.ok && UI.toast) UI.toast('写下的已收进朱批灵感罐');
    }
    return true;
  }

  /* 按方法的 cycle 与 phases 算当前阶段提示（呼吸法沿用原 phaseAt，契约不变） */
  function stageOf(method, sec){
    if(method === 'breath') return phaseAt(sec);
    var v = visualOf(method), list = v.phases, cycle = v.cycle || 12;
    if(method === 'gong'){
      /* 眼保健操：每拍 1 秒，每节 4 个八拍 = 32 秒。返回拍号供节拍音使用。 */
      var pos = sec % cycle, idx = 0, start = 0;
      for(var i=0;i<list.length;i++){
        if(pos < start + list[i].dur){ idx = i; break; }
        start += list[i].dur;
        idx = i;
      }
      var ph = list[idx] || { name:'按揉攒竹穴', dur:32, desc:'' };
      var t = pos - start;
      var beat = Math.floor(t);
      return {
        phase: ph,
        left: Math.ceil(ph.dur - t),
        gong: {
          name: ph.name,
          desc: ph.desc || '',
          section: idx + 1,
          sections: list.length,
          beat: beat + 1,
          totalBeats: ph.dur,
          beatInOctave: beat % 8 + 1,
          octave: Math.floor(beat / 8) + 1
        }
      };
    }
    var p = sec % cycle, acc = 0;
    for(var i=0; i<list.length; i++){
      acc += list[i].dur;
      if(p < acc) return { phase:list[i], left:Math.ceil(acc - p) };
    }
    return { phase:list[list.length-1], left:1 };
  }

  /* 节拍音：闭眼时唯一能跟的线索。
     八拍首拍 = 起句重音；第 5 拍 = 揉四拍转松四拍（音高下沉）；其余为轻拍；
     换节时用更高的分隔音提示换穴位。 */
  function playBeat(g){
    var B = (Q.ui && Q.ui.beat) ? Q.ui.beat : null;
    if(!B || !B.ping) return false;
    var key = g.section + '-' + g.beat;
    if(key === lastPlayedBeat) return false;
    lastPlayedBeat = key;
    /* 节拍声由 1 秒定时器触发，不在用户手势里：若上下文被浏览器挂起
       （切后台再回来等），先恢复再排程，否则声音会静默丢失 */
    if(B.unlock) B.unlock();
    if(g.beat === 1 && g.section > 1) B.ping(990, 160, 0.15);   /* 换节分隔音 */
    else if(g.beatInOctave === 1) B.ping(880, 120, 0.14);      /* 八拍首拍：起句重音 */
    else if(g.beatInOctave === 5) B.ping(520, 70, 0.10);      /* 揉→松 */
    else B.ping(660, 55, 0.07);                               /* 其余轻拍 */
    return true;
  }

  function tick(){
    var o = overlay();
    if(!o || o.style.display === 'none'){ close(); return; }
    var elapsed = (Date.now() - startAt) / 1000;
    if(minutes > 0 && elapsed >= minutes * 60){ close(true); return; }
    var st = stageOf(currentMethod, elapsed);
    if(currentMethod === 'gong'){
      /* 眼保健操：节名常驻 · 手法提示 · 拍号跳动 · 节拍音同步。
         视觉拍点：每拍重启动画 —— 声音万一被浏览器挂起时，至少"看得见拍子" */
      var g = st.gong;
      setText('#rest-word', g.name);
      setText('#rest-sub', g.desc);
      setText('#rest-gcount', '第 ' + g.section + ' / ' + g.sections + ' 节 · 第 ' +
        g.beatInOctave + ' 拍（第 ' + g.octave + ' 个八拍）');
      var pulse = document.getElementById('rest-pulse');
      if(pulse){
        var bk = 'b' + g.beat;
        if(pulse.getAttribute('data-beat') !== bk){
          pulse.setAttribute('data-beat', bk);
          pulse.style.animation = 'none';
          void pulse.offsetWidth;   /* 强制回流：重启动画 = 视觉拍点与声音对齐 */
          pulse.style.animation = '';
        }
      }
      playBeat(g);
    }else{
      var word = st.phase.name + ' · ' + st.left;
      if(word !== lastWord){ setText('#rest-word', word); lastWord = word; }
    }
    /* 12-01 醒神/舒展：文字动作卡——动作名 / 说明 / 倒计时 / 进度条。
       不用 SVG 小人（看不懂在做什么），全靠文字 + 节拍音说清。 */
    if(currentMethod === 'stretch' || currentMethod === 'wake'){
      var act = document.getElementById('rest-action');
      if(act){
        var vv = visualOf(currentMethod);
        var phaseName = (st.phase.name || '').replace(/\s/g,'');
        var totalSec = st.phase.dur || 1;
        var frac = Math.max(0, Math.min(1, (totalSec - st.left) / totalSec));
        var idx = 1;
        for(var pi=0; pi<vv.phases.length; pi++){
          if(vv.phases[pi].name === st.phase.name){ idx = pi + 1; break; }
        }
        setText('#ra-step', '第 ' + idx + ' / ' + vv.phases.length + ' 步');
        setText('#rest-word', phaseName);
        setText('#rest-sub', st.phase.desc || '');
        setText('#ra-count', st.left + ' 秒');
        var bar = document.getElementById('ra-bar');
        if(bar) bar.style.width = (frac * 100).toFixed(0) + '%';
        lastWord = '';   /* 让通用分支不覆盖这里的动作名 */
      }
    }
    /* 远眺法：闭眼那一节把画面压暗 —— 不压暗你就会忍不住盯着屏幕 */
    if(currentMethod === 'eyes'){
      var stg = document.getElementById('rest-stage');
      var pkey = 'eye-' + (st.phase.name || '').replace(/\s/g,'');
      if(stg && stg.getAttribute('data-phase') !== pkey){ stg.setAttribute('data-phase', pkey); }
    }
    var cnt = minutes > 0 ? fmt(Math.max(0, minutes*60 - Math.floor(elapsed))) : fmt(Math.floor(elapsed));
    if(cnt !== lastCount){ setText('#rest-count', cnt); lastCount = cnt; }
  }

  /* opts: { method, minutes, event, trigger } —— event 为收工结算结果，用于取回场落点 */
  /* 定时器：只在休息层打开时存在。
     重启一次是为了让 1 秒的拍子重新对齐 startAt —— 切方法后若沿用旧定时器，
     节拍会整体偏移，闭眼跟拍就散了。 */
  function restartTimer(){
    if(timer){ clearInterval(timer); timer = null; }
    timer = setInterval(tick, 1000);
  }

  function open(opts){
    opts = opts || {};
    var o = ensure();
    startAt = Date.now();
    restStartAt = startAt;          /* 11-26 整段休息起点（回执按它算时长） */
    lastWord = ''; lastCount = '';
    minutes = opts.minutes > 0 ? opts.minutes : (Q.rest ? Q.rest.shortMin() : 3);
    /* 12-01 默认方法 = 犯困建议（长场/午后/深夜 → 醒神），用户仍可自由切换 */
    currentMethod = opts.method ||
      (Q.rest && Q.rest.suggestMethod ? Q.rest.suggestMethod() : null) || 'breath';
    o.style.display = 'flex';
    /* 先按方法建舞台，否则 tick 找不到 #rest-word */
    renderStage(currentMethod);
    /* 进入休息即登记落点：从专注中 or 收工事件里取，不写盘、不产出 */
    var ctx = Q.rest && Q.rest.begin
      ? Q.rest.begin({ method: currentMethod, minutes: minutes,
                       event: opts.event || null, trigger: opts.trigger || 'manual' })
      : null;
    renderMeta(ctx);
    var all = o.querySelectorAll('.rest-min');
    for(var i=0; i<all.length; i++){
      var mv = parseInt(all[i].getAttribute('data-rest-min'), 10) || 0;
      if(all[i].classList && all[i].classList.toggle) all[i].classList.toggle('active', mv === minutes);
    }
    /* 重置呼吸动画，让每次进入都从「吸气」起步 */
    var ring = document.getElementById('rest-ring');
    if(ring){ ring.style.animation = 'none'; void ring.offsetWidth; ring.style.animation = ''; }
    tick();
    restartTimer();
  }

  function close(done){
    var o = overlay();
    /* 11-26 休息回执：只有真的开着休息层才算一次（tick 里因隐藏而收尾的不算） */
    var wasOpen = !!(o && o.style.display !== 'none');
    var restMin = (Date.now() - restStartAt) / 60000;
    if(o) o.style.display = 'none';
    if(timer){ clearInterval(timer); timer = null; }
    saveNote();                       /* 随手写：无论到点还是手动关，写过的都收进灵感罐 */
    if(wasOpen && Q.rest && Q.rest.record){
      var ctx0 = Q.rest.context ? Q.rest.context() : null;
      var rr = Q.rest.record({ method:currentMethod, minutes:restMin,
                               companionId:ctx0 ? ctx0.companionId : null });
      if(rr && rr.ok && rr.gain > 0 && UI.toast) UI.toast('歇得回神 · 安定 +' + rr.gain);
      /* 11-29 爱好谱：真休息攒闲情（非消耗品，只记不换） */
      if(rr && rr.ok && rr.leisure && rr.leisure.ok && UI.toast){
        UI.toast('闲情 +' + rr.leisure.gain + ' · 歇过也算数');
      }
    }
    if(done){
      /* 到点且有回场落点：不弹「回来继续」的空话，直接把人送回那一折 */
      var c = Q.rest && Q.rest.context ? Q.rest.context() : null;
      if(c && c.resume){ doResume(); return; }
      if(UI.toast) UI.toast('歇好了 · 回来继续');
    }
  }

  document.addEventListener('click', function(e){
    if(e.target.closest('[data-rest-open]')){ open(); return; }
    if(e.target.closest('[data-rest-close]')){ close(); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && overlay() && overlay().style.display !== 'none') close();
  });

  UI.rest = {
    open: open, close: close,
    phases: function(){ return PHASES.slice(); },
    cycle: CYCLE,
    visuals: visuals,
    /* stageOf 暴露给测试：眼保健操的拍号推算是本轮最易错的一处，
       值得用真实输入断言，而不是只查源码字符串 */
    stageOf: stageOf,
    isOpen: function(){ var o = overlay(); return !!o && o.style.display !== 'none'; }
  };
})();
