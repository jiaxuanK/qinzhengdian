/* ============================================================
   ui/beat.js · 节拍音与事件提示音（Web Audio 现场合成，零音频文件）
   ------------------------------------------------------------
   用途：
   - 眼保健操要求「闭眼按揉」，用节拍声给拍子
   - 主流程的收工 / 办结 / 出生 / 危机 / 复国给短促提示音
   不引入 mp3/wav：不增加安装包、PWA 缓存与部署清单的维护成本。

   设计约束：
   1. 懒创建：首次发声才 new AudioContext，页面加载不占音频资源
   2. 静默降级：环境不支持时返回 false，不抛错、不阻断游戏
   3. 自动播放策略：suspended 时 resume；首次用户手势还会统一 unlock
   4. 可关：setEnabled(false) 关闭并释放上下文
   5. 事件提示音只用于关键节点，不随每次 tick / 鼠标移动发声
   ============================================================ */
(function(){
  var Q = QZD, UI = QZD.ui = QZD.ui || {};
  var ctx = null, enabled = true;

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

  /* 在 delayMs 毫秒后打一声。用 AudioContext 时间轴排程，
     多音符提示音不会被 setInterval / 后台标签页的定时器节流打乱。 */
  function tone(freq, delayMs, ms, vol){
    var c = ensure();
    if(!c) return false;
    if(c.state === 'suspended' && c.resume){ try{ c.resume(); }catch(e){} }
    var dur = (ms || 80) / 1000;
    var peak = (vol == null ? 0.12 : vol);
    try{
      var t0 = c.currentTime + (Math.max(0, delayMs || 0) / 1000);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq || 880;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
      return true;
    }catch(e){ return false; }
  }

  function ping(freq, ms, vol){ return tone(freq, 0, ms, vol); }

  /* 事件短音：低音量、少音符，只标记"发生了什么"，不做持续背景音乐。
     [频率, 延迟ms, 时长ms, 音量]
     12-01 音量校准：0.04–0.08 在笔记本扬声器上近于无声，统一抬到 0.07–0.11
     （仍远低于眼保健操节拍音 0.07–0.15，避免抢拍子）。 */
  var CUES = {
    start:    [[440,0,70,0.085],[660,90,90,0.085]],
    finish:   [[523,0,90,0.11],[659,110,100,0.10],[784,230,160,0.095]],
    memorial: [[660,0,80,0.10],[880,100,130,0.095]],
    birth:    [[523,0,90,0.09],[659,110,100,0.09],[784,230,130,0.09],[1046,380,180,0.075]],
    restore:  [[392,0,120,0.095],[523,140,120,0.095],[659,280,160,0.095],[784,460,200,0.085]],
    danger:   [[330,0,140,0.085],[220,170,220,0.075]],
    abandon:  [[330,0,100,0.07],[262,120,150,0.06]],
    test:     [[660,0,90,0.11],[880,120,120,0.10],[1046,270,170,0.095]]
  };
  function cue(name){
    var list = CUES[name] || CUES.test;
    var played = false;
    for(var i = 0; i < list.length; i++){
      var n = list[i];
      if(tone(n[0], n[1], n[2], n[3])) played = true;
    }
    return played;
  }

  UI.beat = {
    ping: ping,
    cue: cue,
    unlock: unlock,
    isAvailable: function(){ return !!AC(); },
    isEnabled: function(){ return enabled; },
    state: function(){
      return { enabled:enabled, available:!!AC(), context:ctx ? ctx.state : 'uncreated' };
    },
    setEnabled: function(v){
      enabled = !!v;
      if(!enabled && ctx){ try{ ctx.close(); }catch(e){} ctx = null; }
      return enabled;
    }
  };
})();
