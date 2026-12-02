/* ============================================================
   ui/ambience.js · 专注背景音（Web Audio 现场合成，零音频文件）
   ------------------------------------------------------------
   12-01 重做：旧版是「雨=低通白噪 / 风=极低频噪声 / 更漏=滴答」，
   用户反馈像噪音、不像音乐、专注时奇怪。改为**柔和冥想和弦 drone**：
   - 根音 + 五度 + 八度的正弦波叠加（近似颂钵/正念音钵），无噪声
   - 极缓慢的音量呼吸（8~12 秒周期）+ 轻微失谐颤动，避免死板
   - band 名保留 rain/drop/wind（对外契约与测试不变），但内部改成三种调式：
       dawn(rain) → D 大调明亮、day(wind) → C 大调平稳、night(drop) → A 小调沉静
   音量远低于事件提示音（beat.js），只是"在此处"的底色，不打扰思考。

   设计约束同 beat.js：懒创建、静默降级、可关闭、首次手势才播放、切后台停。
   纯呈现层，不碰存档与判定。两个注册路径 QZD.ambience / UI.ambience 指向同一对象。
   ============================================================ */
(function(){
  var Q = QZD, UI = QZD.ui = QZD.ui || {};
  var ctx = null, enabled = true, nodes = [], timer = null, cur = '';
  /* externalHold：侍寝大屏等沉浸层占用音景时，tick 不得切回主界面音景 */
  var externalHold = false;
  var armed = false, hooksInstalled = false;
  if(Q.state && Q.state.settings && typeof Q.state.settings.ambienceEnabled === 'boolean'){
    enabled = Q.state.settings.ambienceEnabled;
  }

  /* 三种调式：频率(Hz)。根音+五度+八度+泛音，低音区柔和，不刺耳。
     保留 band 名 rain/drop/wind 只是对外契约，音色都是冥想和弦。 */
  var CHORDS = {
    rain: [146.83, 220.00, 293.66, 440.00],   /* D3 A3 D4 A4 —— 晨，明亮 */
    wind: [130.81, 196.00, 261.63, 392.00],   /* C3 G3 C4 G4 —— 昼，平稳 */
    drop: [110.00, 164.81, 220.00, 329.63]    /* A2 E3 A3 E4 —— 夜，沉静 */
  };

  function AC(){
    if(typeof window === 'undefined' || !window) return null;
    return window.AudioContext || window.webkitAudioContext || null;
  }
  function ensure(){
    if(!enabled) return null;
    if(ctx) return ctx;
    var C = AC();
    if(!C) return null;
    try{ ctx = new C(); }catch(e){ ctx = null; }
    return ctx;
  }
  function unlock(){
    var c = ensure();
    if(c && c.state === 'suspended' && c.resume){ try{ c.resume(); }catch(e){} }
    return c;
  }
  /* 停掉当前音景所有节点与定时器 */
  function stop(){
    if(timer){ clearInterval(timer); timer = null; }
    nodes.forEach(function(n){ try{ if(n.stop) n.stop(); }catch(e){} });
    nodes = [];
    cur = '';
  }

  /* 冥想和弦：每个频率一个正弦振荡器，经增益后汇入总线；
     总线做极缓呼吸，每个声部再叠一个极慢失谐 LFO 产生细微颤动。 */
  function start(kind){
    stop();
    var c = unlock();
    if(!c) return false;
    var freqs = CHORDS[kind] || CHORDS.wind;
    try{
      var bus = c.createGain();
      bus.gain.value = 0.0001;
      bus.connect(c.destination);
      /* 呼吸：8~12 秒一个来回，音量在 0.022~0.045 间缓慢起伏（远低于提示音） */
      var base = kind === 'drop' ? 0.028 : 0.034;
      var breath = c.createOscillator(), bg = c.createGain();
      breath.type = 'sine';
      breath.frequency.value = kind === 'drop' ? 0.085 : 0.11;   /* 约 9~12 秒周期 */
      bg.gain.value = base * 0.45;
      breath.connect(bg); bg.connect(bus.gain);
      bus.gain.setValueAtTime(base, c.currentTime);
      breath.start();
      nodes.push(breath);

      freqs.forEach(function(f, i){
        var osc = c.createOscillator(), g = c.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        /* 高声部更轻，避免尖；低声部托底 */
        g.gain.value = i === 0 ? 0.55 : (i === 3 ? 0.16 : 0.32);
        osc.connect(g); g.connect(bus);
        /* 极慢失谐颤动：±0.4Hz，像音钵的自然晃动 */
        var lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 0.05 + i * 0.013;
        lg.gain.value = 0.35 + i * 0.1;
        lfo.connect(lg); lg.connect(osc.frequency);
        osc.start(); lfo.start();
        nodes.push(osc, lfo);
      });
      cur = kind;
      return true;
    }catch(e){ stop(); return false; }
  }

  /* band 映射保持原契约：night→drop、dawn→rain、day/dusk→wind */
  function playForBand(band){
    if(!enabled) return false;
    var kind = band === 'night' ? 'drop' : (band === 'dawn' ? 'rain' : 'wind');
    if(cur === kind) return true;   /* 同一音景不重启 */
    return start(kind);
  }
  function bandForHour(h){
    if(h >= 5 && h < 8) return 'dawn';
    if(h >= 8 && h < 17) return 'day';
    if(h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  function playForNow(){
    return playForBand(bandForHour(new Date().getHours()));
  }

  /* 12-01 专注音景：柔和粉噪（比白噪温和，屏蔽环境杂音、不刺耳）。
     旧版专注时用按时辰的冥想和弦，但用户反馈专注更需要白噪一类的遮蔽音；
     这里用低通粉噪 + 极缓呼吸，收工后由 tick 切回冥想和弦。 */
  var focusPinkBuf = null;
  function playForFocus(){
    if(!enabled) return false;
    if(cur === 'focus') return true;   /* 同一音景不重启 */
    stop();
    var c = unlock();
    if(!c) return false;
    try{
      /* 粉噪：Voss-McCartney 近似（比纯白噪柔和，高频不刺耳） */
      if(!focusPinkBuf){
        var len = Math.floor(c.sampleRate * 3);
        focusPinkBuf = c.createBuffer(1, len, c.sampleRate);
        var d = focusPinkBuf.getChannelData(0);
        var b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
        for(var i=0;i<len;i++){
          var w = Math.random()*2-1;
          b0=0.99886*b0+w*0.0555179; b1=0.99332*b1+w*0.0750759;
          b2=0.96900*b2+w*0.1538520; b3=0.86650*b3+w*0.3104856;
          b4=0.55000*b4+w*0.5329522; b5=-0.7616*b5-w*0.0168980;
          d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11;
          b6=w*0.115926;
        }
      }
      var src = c.createBufferSource();
      src.buffer = focusPinkBuf; src.loop = true;
      var lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1800;   /* 削掉刺耳高频 */
      var g = c.createGain();
      g.gain.value = 0.055;                              /* 低于冥想和弦，长时间不累 */
      var breath = c.createOscillator(), bg = c.createGain();
      breath.frequency.value = 0.09;                     /* 约 11 秒呼吸 */
      bg.gain.value = 0.018;
      breath.connect(bg); bg.connect(g.gain);
      src.connect(lp); lp.connect(g); g.connect(c.destination);
      src.start(); breath.start();
      nodes.push(src, breath);
      cur = 'focus';
      return true;
    }catch(e){ stop(); return false; }
  }
  function arm(){
    var c = unlock();
    if(!c) return false;
    armed = true;
    /* 12-01 23:56 改：只解锁 AudioContext，不再启动主屏常驻背景音。
       声音只在专注(粉噪)/侍寝大屏(和弦)/事件提示(beat)时响。 */
    return true;
  }

  function installHooks(){
    if(hooksInstalled || typeof document === 'undefined' || !document || !document.addEventListener) return;
    hooksInstalled = true;
    var first = function(){
      if(document.removeEventListener){
        document.removeEventListener('pointerdown', first, true);
        document.removeEventListener('keydown', first, true);
      }
      arm();
    };
    document.addEventListener('pointerdown', first, true);
    document.addEventListener('keydown', first, true);
    document.addEventListener('visibilitychange', function(){
      if(document.hidden){ stop(); }
      /* 回前台不再自动恢复主屏背景音；专注中由 tick 重新起粉噪 */
    });
  }

  var api = {
    playForBand: playForBand,
    playForNow: playForNow,
    playForFocus: playForFocus,
    arm: arm,
    stop: stop,
    unlock: unlock,
    isAvailable: function(){ return !!AC(); },
    isEnabled: function(){ return enabled; },
    isArmed: function(){ return armed; },
    current: function(){ return cur; },
    /* 12-01 侍寝大屏专用：即使与主界面同 band 也强制重起一次。
       大屏是用户手势内打开的沉浸层，需要明确的"进入"声音反馈；
       旧的 playForBand 因 cur===kind 直接 return，导致大屏像没声音。 */
    playForMood: function(band){
      if(!enabled) return false;
      var kind = band === 'night' ? 'drop' : (band === 'dawn' ? 'rain'
               : band === 'day' ? 'wind' : band === 'dusk' ? 'wind' : '');
      if(!kind) return false;
      armed = true;               /* 大屏由真实点击打开，视为已解锁 */
      externalHold = true;        /* 占用音景，tick 不再切回 */
      return start(kind);         /* 不查 cur，强制重起 */
    },
    /* 大屏关闭时释放占用，交还主界面音景 */
    releaseHold: function(){
      externalHold = false;
      cur = '';
    },
    isHeld: function(){ return externalHold; },
    /* 供测试/调试：当前音景的和弦频率 */
    chordOf: function(kind){ return (CHORDS[kind] || CHORDS.wind).slice(); },
    setEnabled: function(v){
      enabled = !!v;
      if(Q.state){
        Q.state.settings = Q.state.settings || {};
        Q.state.settings.ambienceEnabled = enabled;
        if(Q.stateIO && Q.stateIO.save) Q.stateIO.save();
      }
      if(UI.beat && UI.beat.setEnabled) UI.beat.setEnabled(enabled);
      if(!enabled){
        armed = false;
        stop();
        if(ctx){ try{ ctx.close(); }catch(e){} ctx = null; }
      }
      /* 开启时只解锁，不起主屏常驻背景音 */
      return enabled;
    }
  };
  Q.ambience = api;
  UI.ambience = api;
  installHooks();
})();
