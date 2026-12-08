/* ============================================================
   main.js · 启动链路：探测存储 → 读档/建档 → 跨天判定 → 渲染 → 起 tick
   ============================================================ */
(function(){
  function fmtDec(n){ return (Math.round((n || 0) * 10) / 10).toFixed(1); }

  function startAfterAssets(){
  QZD.stateIO.checkDailyReset();

  /* 皇后立绘始终以当前装扮清单为准：清档、换图、旧缓存清单失效后
     都不会残留旧路径或空立绘；玩家手动选过的装扮仍由 state.queen.outfit 保留。 */
  if(QZD.queen && QZD.queen.refreshPortrait) QZD.queen.refreshPortrait();

  /* 刷新 / 误关页面后按真实时间补齐番茄结算 */
  var restored = QZD.pomodoro.restore();

  /* 属城贡赋按真实时间补算（离线封顶 8 小时） */
  var tribute = QZD.conquest.restore();

  /* 后宫孕期按真实时间补算：离线期间到期的皇子立即临盆 */
  var births = QZD.harem.restore();

  /* 立绘：图库改过之后，把「同一文件夹多张图」的妃子重新绑回整套姿态。
     老档里的普通妃子只分到一张图，文件夹里的第二三张一直闲着，
     绑回去就能像稀有妃一样点立绘切换（复用名册现成的多姿态通道）。 */
  var posesR = QZD.harem.rebindPoses ? QZD.harem.rebindPoses() : null;
  if(posesR && posesR.changed) QZD.stateIO.save();

  /* 营造产出按真实时间补算（离线封顶 8 小时） */
  var workshop = QZD.works.restore();

  QZD.ui.init();
  QZD.ui.refreshHeader();

  /* 12-07 登录回执合并：启动期收集零散 toast（签到/营造/贡赋/国势），最后合成一条。
     "上次收工"不进这里——它并入妃子提醒卡片。 collector 只活到启动结束。 */
  var loginToasts = [];
  function collectLogin(txt){ if(txt) loginToasts.push(String(txt)); }
  if(QZD.dynasty && QZD.dynasty.setToastCollector) QZD.dynasty.setToastCollector(collectLogin);

  /* P0：每日首次登录弹一次内帑分配（不阻塞、可跳过） */
  if(QZD.privy) QZD.privy.onLaunch();

  /* L2：换周结算 / 在线练习点 / 回归小结 */
  if(QZD.life) QZD.life.onLaunch();

  /* S1：开机情境判定（会进剧情队列弹窗）。记录是否弹了——若弹了，登录帝王线剧情改静默只写起居注，
     避免启动时两个剧情弹窗排队（12-07 方案B：只合剧情，功能保留）。 */
  var storyR = QZD.story ? QZD.story.onLaunch() : null;

  /* 11-19 传代检查：跨周（周日24:00）自动改元继统、归档年表、周期和亲。
     须先于其他结算，让新代的帝阶/质子态就位。 */
  var genR = null;
  if(QZD.regime && QZD.regime.checkGeneration) genR = QZD.regime.checkGeneration();
  /* 御极纪：7 天传代本身也是一章；新代起每条帝王线重新可演 */
  if(genR && genR.ok && QZD.emperorStory)
    QZD.emperorStory.onEvent('generation', { generation: genR.generation });

  /* 11-19 登录打卡：每日首次打开自动签到（须先于国势结算，
     让 settle 的今日登录分档读得到 state.login.lastDate） */
  var loginR = null;
  if(QZD.checkin && QZD.checkin.onLogin) loginR = QZD.checkin.onLogin();
  /* 御极纪：登录给帝王自己的剧情，与妃子线并行、共用弹窗队列 */
  if(QZD.emperorStory && loginR && loginR.ok){
    QZD.emperorStory.onEvent('login', {
      streak: loginR.streak, total: loginR.total,
      silent: !!(storyR && storyR.ok)   /* 开机剧情已弹窗 → 登录剧情只写起居注 */
    });
  }

  /* F1/F2/F3：国势日结算（缺席缓降 / 分级事件 / 拨乱反正，只给 toast） */
  if(QZD.dynasty) QZD.dynasty.onLaunch();

  /* 登录打卡反馈：累登里程碑给明确 toast，普通签到给轻提示 */
  if(loginR && loginR.ok){
    if(loginR.gained){
      collectLogin('签到 · 连登 ' + loginR.streak + ' 天 · ' + loginR.gained.text);
    }else{
      collectLogin('签到成功 · 连登 ' + loginR.streak + ' 天');
    }
  }

  /* 桌面版：每天首次启动自动备份存档 + 导出周报数据 */
  if(QZD.backup) QZD.backup.autoRun();
  if(restored) QZD.tick.announce(restored);
  if(births) QZD.tick.announce({ type: 'birth', births: births });
  if(workshop){
    collectLogin('营造 +' + fmtDec(workshop.jinQian) + '金 / +' + fmtDec(workshop.guoJin) + '国');
  }
  if(tribute){
    collectLogin('贡赋 +' + fmtDec(tribute.jinQian) + '金 / +' + fmtDec(tribute.guoJin) + '国');
  }
  /* 12-07 启动期 toast 收集结束：合成一条登录回执（签到/营造/贡赋/国势），
     延迟 1.2s 让弹窗先走完。"上次收工"不在这里——已并入妃子提醒卡片。 */
  if(QZD.dynasty && QZD.dynasty.setToastCollector) QZD.dynasty.setToastCollector(null);
  if(loginToasts.length){
    setTimeout(function(){ QZD.ui.toast('登录回执 · ' + loginToasts.join(' / ')); }, 1200);
  }

  /* 12-03 妃子提醒：每次登录弹一次（立绘卡片 + 今日清单 + 上次收工），可跳过。
     上次收工时刻由 reminders 卡片自己读 study.lastFocusInfo()，不单独弹 toast。 */
  if(QZD.ui.reminders && QZD.ui.reminders.onLaunch) QZD.ui.reminders.onLaunch();

  QZD.tick.start();

  /* 页面切走时立即存档 */
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'hidden') QZD.stateIO.save();
  });
  }

  function start(){
    QZD.stateIO.load();
    var picsAllowed = !QZD.state.settings || QZD.state.settings.userpicsEnabled !== false;
    /* 清档后图包保留但暂不生效：恢复公开清单，等用户手动应用或重新导入。 */
    if(!picsAllowed && QZD.userpics && QZD.userpics.unbindFromGame){
      QZD.userpics.unbindFromGame();
    }
    /* 本机图包不再阻塞进殿：先渲染，再在空闲时按本浏览器 IndexedDB 生成 blob 清单。
       每个用户图包彼此独立；导入/导出/清除入口不变。绑定后若有重绘则刷新一次页面。 */
    startAfterAssets();
    if(picsAllowed && QZD.userpics && QZD.userpics.ensureApplied){
      var applyWhenIdle = function(){
        QZD.userpics.ensureApplied().then(function(r){
          /* 图包清空后补回来的立绘要落盘，否则下次开机又得重算 */
          if(r && r.fixed){ QZD.stateIO.save(); }
          /* 皇后换装清单也是异步生成的（图在本机 IndexedDB）：
             应用完要补一次重绘，否则名册还停在首屏的内建默认装。 */
          if(r && (r.fixed || (r.ok && (r.queen > 0 || r.rebound > 0))) &&
             QZD.ui && QZD.ui.renderPage){
            QZD.ui.renderPage();
          }
        }).catch(function(){});
      };
      if(window.requestIdleCallback) requestIdleCallback(applyWhenIdle, { timeout: 1200 });
      else setTimeout(applyWhenIdle, 0);
    }
  }

  /* 探测存储 → localStorage 可用则同步启动；被禁则先异步回读 IndexedDB 镜像再启动 */
  QZD.stateIO.probe();
  if(QZD.stateIO.backend() === 'local'){
    start();
  }else{
    QZD.stateIO.hydrate(start);
  }
})();
