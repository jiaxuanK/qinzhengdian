/* ============================================================
   tick.js · 1 秒主循环
   跨天重置 / 番茄结算与实时产出 / 页面刷新 / 每 5 秒兜底存档
   ============================================================ */
(function(){
  /* 11-19 时辰氛围：按真实小时切 body[data-ambient]，只在跨时段时写一次 DOM，
     不跑独立定时器（挂在 2s 主循环里比对小时），零额外开销。 */
  var lastAmbient = '';
  function ambientOf(h){
    if(h >= 5 && h < 8) return 'dawn';
    if(h >= 8 && h < 17) return 'day';
    if(h >= 17 && h < 20) return 'dusk';
    return 'night';
  }
  function updateAmbient(){
    try {
      var a = ambientOf(new Date().getHours());
      if(a !== lastAmbient){ document.body.setAttribute('data-ambient', a); lastAmbient = a; }
    } catch(e){}
  }

  QZD.tick = {
    timer: null,
    lastSaveAt: Date.now(),

    start: function(){
      updateAmbient();   /* 首启立即上色 */
      if(this.timer) return;
      /* 11-19 省 CPU：1s → 2s。pomodoro.tick 按真实经过时间(dt)累计分钟，
         不是按调用次数，降频不丢专注分钟；暂停超时也是秒级宽限，不受影响。
         主卡计时显示 2s 刷新一次，秒数跳动肉眼几乎无感。 */
      this.timer = setInterval(function(){ QZD.tick.step(); }, 2000);
    },

    /* 番茄结算事件的播报。
       opts.deferRest=true：收工手动路径专用 —— 进展速记弹窗先关、休息层再拉，
       避免两个弹层叠在一起。返回 { restDue } 供调用方延后打开。 */
    announce: function(ev, opts){
      if(!ev) return null;
      if(ev.type === 'finished'){
        /* 12-01 主流程声音反馈：只在收工这一关键节点响一次 */
        if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('finish');
        /* 12-02 一起练是私人成长：她的才艺点已在 jointPractice 按类型加过，
           这里跳过 L2 练习点与国势安定，避免双加/违和。帝王线剧情与场次统计照常。 */
        if(!ev.isJoint && QZD.life) QZD.life.onFocusEnd(ev.companionId, ev.minutes);
        if(!ev.isJoint && QZD.dynasty) QZD.dynasty.onFocusEnd(ev.minutes);
        /* S1：收工也是剧情情境（内部按每日一次 + focusQuiet 自行约束）
           12-02 一起练是私人爱好，不触发工作向的收工剧情 */
        if(!ev.isJoint && QZD.story) QZD.story.onFocusEnd();
        /* 共忆：只要这场有她陪着，就记进共享账本；一起练另记 joint，不重复算工作专注 */
        if(ev.companionId && QZD.story && QZD.story.noteShared){
          QZD.story.noteShared(ev.isJoint ? 'joint' : 'focus', {
            consortId: ev.companionId, minutes: ev.minutes, title: ev.title || ''
          });
        }
        /* 御极纪：本代专注分钟 / 周专注达到门槛时，讲帝王自己的长进。
           12-02 一起练是私人爱好，不走工作线；但仍记入治国格的「一起坐过」 */
        if(!ev.isJoint && QZD.emperorStory)
          QZD.emperorStory.onEvent('focus', { minutes: ev.minutes });
        else if(ev.isJoint && QZD.emperorStory)
          QZD.emperorStory.onEvent('joint', { minutes: ev.minutes,
                                              companionId: ev.companionId });
        /* 12-02 一起练不计场次（场次是工作日专注的统计口径） */
        var cnt = (!ev.isJoint && QZD.study) ? QZD.study.bumpSession() : 0;
        /* 12-01 文案带标题与小目标完成标记：收工按钮路径不再自己弹 toast，统一走这里，
           否则同一个收工会弹两条 */
        var text = ev.isJoint
          ? ('爱好养成 · ' + (ev.title || '一同练') + ' · ' + Math.floor(ev.minutes || 0) + ' 分（不计入工作 10h）')
          : (ev.late ? '昨日勤政，已入档 · ' : '收工 · ') +
            (ev.title ? ev.title + ' · ' : '') + Math.floor(ev.minutes || 0) + ' 分钟';
        if(ev.subtaskDone) text += ' · 小目标已完成';
        /* 11-26 切屏折价：人不在（页面切后台）的那部分没算满，明说 */
        if(ev.awayLostMin && ev.awayLostMin >= 1){
          text += ' · 离席折算 ' + Math.round(ev.awayLostMin) + ' 分';
        }
        QZD.ui.toast(text);
        var restDue = false;
        /* 晨课的签约金/剧情/倍率都在开场处理，收工只由 pomodoro.settleFinish 记一笔，
           此处不再发奖或弹窗，避免重复。 */
        if(!ev.isJoint && QZD.study && QZD.study.shouldBreak()){
          /* 休息嵌入奏折：直接拉起带落点的微休息，歇完一键续回这一折。
             只在「完成」结算时触发；放弃不打断、也无需恢复。 */
          if(QZD.rest && QZD.rest.isLongDue(cnt)){
            QZD.ui.toast('已连续专注 ' + cnt + ' 场 · 可长歇 15 分钟（歇完续回这一折）');
          }
          restDue = !!(QZD.ui.rest && QZD.ui.rest.open);
          if(restDue && !(opts && opts.deferRest)){
            /* 12-01 自动休息的默认方法 = 犯困建议（长场/午后/深夜 → 醒神），不再永远是呼吸 */
            var suggest = (QZD.rest && QZD.rest.suggestMethod) ? QZD.rest.suggestMethod() : null;
            QZD.ui.rest.open({ method: suggest || 'breath', trigger:'auto', event:ev });
          }
        }
        return { restDue: restDue };
      }else if(ev.type === 'abandoned'){
        if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('abandon');
        if(QZD.life) QZD.life.onFocusEnd(ev.companionId, ev.minutes);
        if(QZD.dynasty) QZD.dynasty.onFocusEnd(ev.minutes);
        if(QZD.story) QZD.story.onFocusEnd();
        /* 卡点弧：中止也是真实经历，记入治国格并讲一次「明日怎么重来」 */
        if(!ev.isJoint && QZD.emperorStory) QZD.emperorStory.onEvent('abandoned', {
          minutes: ev.minutes, title: ev.title || '', auto: !!ev.auto,
          block: ev.auto ? '暂停超时，这一场没能坐到底' : '这一场中途放下了',
          next: '下一回把开场再缩短一点'
        });
        QZD.ui.toast('专注中止 · 按五成结算' + (ev.auto ? '（暂停超时）' : ''));
        if(QZD.study) QZD.study.bumpSession();
      }else if(ev.type === 'progress'){
        if(ev.claimed && ev.claimed.length){
          QZD.ui.toast('任务已赏：' + ev.claimed.map(function(p){ return p.name; }).join('、'));
        }
        /* 12-07：办结联动（国势回补/嫌烦清零/帝王线/提示音）已统一移到 memorials.finish()
           唯一入口；这里只保留 toast，且 finishedMemorial 实际从未置 true（历史死标记）。 */
        if(ev.finishedMemorial && ev.memorial){
          QZD.ui.toast('奏折「' + ev.memorial.title + '」已办结');
        }
      }else if(ev.type === 'birth'){
        if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue) QZD.ui.beat.cue('birth');
        (ev.births || []).forEach(function(b){
          QZD.ui.toast('喜得皇子「' + b.prince.name + '」 · 生母 ' + b.mother.name);
        });
      }
    },

    step: function(){
      var now = Date.now();
      updateAmbient();
      /* 12-01 23:56 改：主界面不再常驻背景音（用户"不用一直主屏有声音"）。
         只在【专注进行中】播粉噪；非专注不播任何持续背景音。
         侍寝大屏由 playForMood 自行管声音，关屏后 releaseHold 停掉即可。 */
      if(QZD.ambience && QZD.ambience.isArmed && QZD.ambience.isArmed() &&
         !(QZD.ambience.isHeld && QZD.ambience.isHeld())){
        var focusing = !!(QZD.pomodoro && QZD.pomodoro.isActive && QZD.pomodoro.isActive());
        if(focusing && QZD.ambience.playForFocus) QZD.ambience.playForFocus();
        else if(QZD.ambience.current && QZD.ambience.current() === 'focus' && QZD.ambience.stop){
          QZD.ambience.stop();   /* 刚收工：停粉噪，回归安静 */
        }
      }
      var changed = QZD.stateIO.checkDailyReset();
      var ev = QZD.pomodoro.tick(now);
      /* 11-19 注：conquest/works 的 settle 非专注时虽不产钱，但会把 lastAt
         推进到 now——跳过会导致下次专注时把整段离开时间算成产出。故保留调用。
         省 CPU 交给 P1 的 2s 降频（已砍半），此处不做危险优化。 */
      var tribute = QZD.conquest.settle(now);
      var births = QZD.harem.settle(now);
      QZD.works.settle(now);

      /* 专注免打扰：勤政进行中不弹随机事件 / 任务进度 / 临盆提示 */
      var quiet = !!(QZD.state.settings && QZD.state.settings.focusQuiet &&
                     QZD.pomodoro.isActive());

      /* S1：跨日也是一次剧情情境（与开机同日时由 lastRollDate 去重） */
      if(changed && QZD.story) QZD.story.roll();

      if(ev && !(quiet && ev.type === 'progress')) this.announce(ev);
      if(births && births.length && !quiet) this.announce({ type: 'birth', births: births });

      if(changed || ev || (births && births.length)){
        QZD.ui.onStateChanged();
      }else{
        QZD.ui.refreshHeader();
        var live = QZD.pomodoro.isActive() || tribute.jinQian > 0 || tribute.guoJin > 0 ||
          QZD.harem.hasPregnant();
        if(live) QZD.ui.refreshLive();
      }

      /* 12-03 知音提醒：每 5 秒判一次是否该轻轻催一折（内部再判专注/弹窗/当前页） */
      if(QZD.nudge && QZD.nudge.tick) QZD.nudge.tick();

      /* 12-07 妃子提醒：「稍后再看」到期补弹一次（内部判专注/弹窗/后台） */
      if(QZD.ui && QZD.ui.reminders && QZD.ui.reminders.checkPopup) QZD.ui.reminders.checkPopup();

      if(now - this.lastSaveAt >= QZD.config.SAVE_INTERVAL_MS){
        this.lastSaveAt = now;
        /* 12-07：无变化不写盘，省掉空闲时每 5 秒的 localStorage + IDB + Cache 三重写 */
        if(QZD.stateIO.saveIfChanged) QZD.stateIO.saveIfChanged();
        else QZD.stateIO.save();
      }
    }
  };
})();
