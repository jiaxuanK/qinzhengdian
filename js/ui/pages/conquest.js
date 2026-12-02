/* 宏图征伐：12 城分四档，战力达守备即可出征（确定性必胜） */
(function(){
  var CFG = QZD.config;
  var C = CFG.CONQUEST;
  var UI = QZD.ui;

  function stat(label, value, cls){
    return '<div class="realm-stat' + (cls ? ' ' + cls : '') + '">' +
      '<span>' + label + '</span><b>' + value + '</b></div>';
  }

  function rate(num){
    return (Math.round((num || 0) * 100) / 100).toFixed(2);
  }

  function cityCard(city){
    var K = QZD.conquest;
    var owned = K.owned(city.id);
    var info = K.inspect(city);
    var cost = QZD.formulas.marchCost(city);
    var reward = QZD.formulas.captureGuoJin(city);

    var action;
    if(owned){
      action = '<span class="badge ok">已归版图</span>';
    }else if(info.ok){
      action = '<button class="btn primary" data-march="' + city.id + '">出 征</button>';
    }else{
      action = '<button class="btn ghost" disabled>' + info.reason + '</button>';
    }

    return '<div class="city-card' + (owned ? ' owned' : '') + '">' +
      '<div class="city-top">' +
        '<div class="city-name">' + city.name +
          ' <span class="city-region">' + city.region + '</span></div>' +
        '<div class="city-action">' + action + '</div>' +
      '</div>' +
      '<div class="city-meta">' +
        '<span>守备 <b>' + city.defense + '</b></span>' +
        '<span>军费 国力 <b>' + cost + '</b></span>' +
        '<span>破城 国力 +' + reward + ' · 声望 +' + city.shengWang + '</span>' +
      '</div>' +
      '<div class="city-note">' + city.note +
        ' · 贡赋 金 +' + rate(city.tribute.jinQian) + '/分 · 国 +' + rate(city.tribute.guoJin) + '/分</div>' +
    '</div>';
  }

  function tierCard(tier){
    var cities = C.CITIES.filter(function(c){ return c.tier === tier.tier; });
    var owned = cities.filter(function(c){ return QZD.conquest.owned(c.id); }).length;
    return '<section class="card">' +
      '<div class="card-head"><span class="card-title">' + tier.name + '</span>' +
      '<span class="card-note">' + tier.note + ' · 已克 ' + owned + ' / ' + cities.length + '</span></div>' +
      '<div class="city-list">' + cities.map(cityCard).join('') + '</div>' +
    '</section>';
  }

  UI.register('conquest', function(){
    var K = QZD.conquest;
    var power = K.power();
    var buff = QZD.checkin.buffValue();
    var ownedCount = K.ownedList().length;
    var next = K.nextTarget();
    var nextPct = next ? Math.min(100, Math.floor(power / next.defense * 100)) : 100;
    var gap = next ? Math.max(0, Math.ceil(next.defense - power)) : 0;

    var head = '<section class="card">' +
      '<div class="card-head"><span class="card-title">兵 势</span>' +
      '<span class="card-note">1 国力 = 1 战力</span></div>' +
      '<div class="realm-stats">' +
        stat('当前战力', UI.fmt.num(power)) +
        stat('国力', UI.fmt.num(QZD.state.resources.guoJin)) +
        stat('属城', ownedCount + ' / ' + C.CITIES.length) +
        stat('战力 BUFF', buff ? '+' + Math.round(buff * 100) + '%' : '无', buff ? 'hot' : '') +
      '</div>' +
      (next
        ? '<p class="today-line">下一目标「' + next.name + '」 · 战力 ' +
          UI.fmt.num(power) + ' / ' + next.defense +
          (gap ? '（尚差 ' + gap + '）' : '（已可出征）') + '</p>' +
          '<div class="bar"><i style="width:' + nextPct + '%"></i></div>'
        : '<p class="today-line">十二城尽归版图，四海宾服。</p>') +
      '<p class="page-foot" style="margin-top:10px">出征必胜，但代价因打法而异：稳攻省名臣、强攻返还厚而折将、' +
        '离间不遣名臣但费财费声望门槛。守军在国势动荡时会反扑，安定充足则疆土永固。</p>' +
    '</section>';

    /* 11-30 国势经营：把"皇帝的责任感"看得见——收入 vs 开销 vs 净额 + 近几日趋势 */
    var econ = (function(){
      if(!QZD.fisc || !QZD.fisc.summary) return '';
      var sm = QZD.fisc.summary();
      var sign = function(n){ return (n >= 0 ? '+' : '') + n; };
      var cls = function(n){ return n >= 0 ? 'ok' : 'warn'; };
      var netJ = sm.net.jinQian, netG = sm.net.guoJin;
      /* 近 7 日净额小条（用 history 的 spend，income 无历史→只画开销趋势） */
      var hist = (QZD.state.fisc && QZD.state.fisc.history) || {};
      var days = Object.keys(hist).sort().slice(-7);
      var bars = '';
      if(days.length){
        var mx = 1;
        days.forEach(function(d){ mx = Math.max(mx, hist[d].spendJin || 0); });
        bars = '<div class="fisc-spark">' + days.map(function(d){
          var h = hist[d], v = h.spendJin || 0;
          var pct = Math.round(v / mx * 100);
          return '<i style="height:' + Math.max(4, pct) + '%" title="' +
            d + ' 耗银 ' + v + '"></i>';
        }).join('') + '</div>';
      }
      return '<section class="card fisc-card">' +
        '<div class="card-head"><span class="card-title">国 势 经 营</span>' +
          '<span class="card-note">属城 ' + sm.cities + ' 座 · 每日自动经营</span></div>' +
        '<div class="fisc-body">' +
          '<div class="realm-stats">' +
            stat('日入 库银', UI.fmt.num(sm.income.jinQian)) +
            stat('日耗 库银', UI.fmt.num(sm.upkeep.jinQian)) +
            stat('库银净额', sign(netJ), cls(netJ)) +
            stat('国力净额', sign(netG), cls(netG)) +
          '</div>' +
          /* 11-30 国势图：纯 SVG 元素，随属城/库银/兵力/安定真实变化 */
          (QZD.realmMap && QZD.realmMap.render
            ? '<div class="realm-map-box">' + QZD.realmMap.render() + '</div>' : '') +
        '</div>' +
        bars +
        '<p class="page-foot" style="margin-top:8px">属地越多，守土养兵的开销越重——但贡赋也水涨船高。' +
          '库银不足时量入为出，不会见底。这是治国的日常，不是惩罚。</p>' +
      '</section>';
    })();

    /* 11-30 七雄对手：各国国力条 + 性格，让"对手"可见 */
    var rivalsCard = (function(){
      if(!QZD.hegemony || !QZD.hegemony.all) return '';
      var list = QZD.hegemony.all();
      var cap = (C.HEGEMONY && C.HEGEMONY.GROW_CAP) || 3000;
      /* 12-01 旗帜：秦/赵有单列旗，其余五国用通用旗 + 代码叠字（省 5 张图）。
         图缺失时静默回退到纯文字，不破坏布局。 */
      var RM = QZD.realmMap || {};
      function flagHtml(r){
        var esc = (UI.fmt && UI.fmt.escape) ? UI.fmt.escape : function(s){ return String(s||''); };
        if(RM.has && RM.has('flag_generic')){
          if(r.id === 'qin' && RM.has('flag_qin')){
            return '<img class="rival-flag" src="assets/elements/flag_qin.png" alt="秦旗">';
          }
          if(r.id === 'zhao' && RM.has('flag_zhao')){
            return '<img class="rival-flag" src="assets/elements/flag_zhao.png" alt="赵旗">';
          }
          return '<span class="rival-flag-box"><img class="rival-flag" src="assets/elements/flag_generic.png" alt="">' +
                 '<b>' + esc(r.name) + '</b></span>';
        }
        return '';
      }
      var rows = list.map(function(r){
        var pct = Math.min(100, Math.round(r.power / cap * 100));
        return '<div class="rival-row" title="' + UI.fmt.escape(r.desc) + '">' +
          flagHtml(r) +
          '<span class="rival-name">' + UI.fmt.escape(r.name) +
            ' <small>' + UI.fmt.escape(r.persona) + '</small></span>' +
          '<span class="rival-bar"><i style="width:' + pct + '%"></i></span>' +
          '<span class="rival-num">' + r.power + '</span>' +
        '</div>';
      }).join('');
      return '<section class="card rivals-card">' +
        '<div class="card-head"><span class="card-title">七 雄</span>' +
          '<span class="card-note">国力日长 · 勤政削之 · 势盛则边患频</span></div>' +
        '<div class="rival-list">' + rows + '</div>' +
        '<p class="page-foot" style="margin-top:6px">列国不因你停手而止步——每日按性格 grow。' +
          '当前目标所在的国家，会被你的专注持续削弱；国力越盛，其城反扑越凶。</p>' +
      '</section>';
    })();

    /* 12-01 改为一张地图：城池按国分色、点城出征；取消兵势/国势/七雄/可征之城/属地卡片。
       若地图模块未加载（老缓存）则保留兵势卡兜底，确保页面不空。 */
    var map = (QZD.worldMap && QZD.worldMap.render) ? QZD.worldMap.render() : '';
    return map || (head + C.TIERS.map(tierCard).join(''));
  });

  /* 出征二次确认 */
  document.addEventListener('click', function(e){
    var btn = e.target.closest('[data-march]');
    if(!btn || btn.disabled) return;

    var city = QZD.conquest.cityById(btn.getAttribute('data-march'));
    if(!city) return;
    var K = QZD.conquest;

    /* 11-29 三策略选择：确定性取舍，明码标价，不随机赌博。 */
    var strategies = K.strategies();
    var rows = strategies.map(function(S){
      var si = K.inspect(city, S.id);
      var need = Math.ceil(city.defense * S.powerMult);
      var cost = Math.ceil(QZD.formulas.marchCost(city) * S.costMult);
      var rew = Math.floor(QZD.formulas.captureGuoJin(city) * S.rewardMult);
      var sw = Math.floor(city.shengWang * S.shengMult);
      var wearTxt = S.wearMinisters ? ('名臣磨损 ×' + S.wearMult) : '不遣名臣';
      return '<button class="strategy-row' + (si.ok ? '' : ' disabled') + '" data-strategy="' + S.id +
        '"' + (si.ok ? '' : ' disabled') + '>' +
        '<span class="sr-name">' + S.name + '</span>' +
        '<span class="sr-desc">' + S.desc + '</span>' +
        '<span class="sr-nums">需战力 ' + need + ' · 军费 ' + cost + ' · 国力+' + rew + ' 声望+' + sw +
        ' · ' + wearTxt + '</span>' +
        (si.ok ? '' : '<span class="sr-reason">' + si.reason + '</span>') +
        '</button>';
    }).join('');

    var m = UI.modal({
      title: '出 征 · ' + city.name,
      body: '<div class="strategy-pick"><p class="card-note">守备 ' + city.defense +
        ' · 当前战力 ' + UI.fmt.num(K.power()) + ' · 选定一种打法（必胜，代价不同）</p>' + rows + '</div>',
      ok: false, cancelText: '再想想'
    });
    var root = m && m.root;
    if(!root) return;
    function onPick(e){
      var b = e.target.closest('[data-strategy]');
      if(!b || b.disabled) return;
      var sid = b.getAttribute('data-strategy');
      if(m.close) m.close();
      var res = K.march(city.id, sid);
      if(!res.ok){ UI.toast(res.error); return; }
      UI.toast(K.strategyById(sid).name + '克复「' + city.name + '」 · 声望 +' + res.reward.shengWang);
      UI.onStateChanged();
    }
    root.addEventListener('click', onPick);
  });
})();
