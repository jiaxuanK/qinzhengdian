/* ============================================================
   ui/world-map.js · 征伐地图（正六边形蜂巢属地）
   ------------------------------------------------------------
   12 城 = 4列×3行交错的正六边形，紧密无缝：
   - 同颜色=同一国家（未克显示国色）；已克=改成王师色（打下就变色）
   - 六边形中心用 assets/elements/city_on|off.png 图标（缺失回退文字城名）
   - 国名用 flag_*.png 小旗（缺失回退文字）
   - 城名写在六边形内；点未克之城出征（复用 conquest data-march）
   - 下方表格写清每国加成：守备/贡赋金/贡赋国/国力威胁，配 coin/spear/grain 图标
   纯呈现层：只读 state，出征仍走 conquest 既有逻辑。
   ============================================================ */
(function(){
  var Q = QZD;
  var API = {};
  var IMG = 'assets/elements/';
  var ROYAL = '#3E6B5C';  /* 王师色：已克属地改这个色（七雄背景不用"清"） */
  /* 12-06 代际分卷：当前查看的卷（可切回旧卷看旧土）；默认跟随 state.currentVolume */
  var viewVolume = 0;   /* 0 = 跟随当前卷 */

  /* 元素图可用性探测（复用 realm-map 的探测，避免重复加载图片） */
  function has(k){
    if(Q.realmMap && Q.realmMap.has) return Q.realmMap.has(k);
    return false;
  }
  function img(k, w, h, alt){
    return '<img class="wm-el" src="' + IMG + k + '.png" width="' + w +
      '" height="' + h + '" alt="' + (alt || '') + '">';
  }

  function owned(id){
    var list = (Q.state && Q.state.territories) || [];
    for(var i=0;i<list.length;i++) if(list[i].cityId === id) return true;
    return false;
  }
  function rivalOfCity(cityId){
    var R = (Q.config.CONQUEST.HEGEMONY || {}).RIVALS || [];
    for(var i=0;i<R.length;i++){
      if((R[i].cities || []).indexOf(cityId) >= 0) return R[i];
    }
    return null;
  }
  function currentViewVolume(){
    var cv = (Q.state && Q.state.currentVolume) || 1;
    return viewVolume || cv;
  }
  function totalCityCount(){
    var C = Q.config.CONQUEST || {}, V = C.VOLUMES || {};
    return (C.CITIES || []).length + (V.v2 || []).length + (V.v3 || []).length;
  }
  /* 卷切换标签：已开卷（≤当前卷）可切回看旧土；未开卷灰显 */
  function volumeTabs(){
    var V = (Q.config.CONQUEST || {}).VOLUMES || {};
    var cv = (Q.state && Q.state.currentVolume) || 1;
    var vv = currentViewVolume();
    return '<div class="wm-vtabs">' + (V.NAMES || []).map(function(name, i){
      var v = i + 1;
      var open = v <= cv;
      return '<button class="wm-vtab' + (v === vv ? ' active' : '') + (open ? '' : ' locked') + '"' +
        ' data-wvol="' + v + '"' + (open ? '' : ' disabled') + '>' + name + (open ? '' : ' · 未开') + '</button>';
    }).join('') + '</div>';
  }
  function posOf(cityId, vol){
    var C = Q.config.CONQUEST || {};
    var P = (C.HEGEMONY || {}).CITY_POS || {};
    if(P[cityId]) return P[cityId];                 /* 卷1坐标写死 */
    var V = C.VOLUMES || {};
    var v = vol || currentViewVolume();
    var list = v === 2 ? V.v2 : (v === 3 ? V.v3 : null);
    var order = V.POS_ORDER || [];
    if(list){
      for(var i=0;i<list.length;i++) if(list[i].id === cityId) return order[i] || [400,100];
    }
    return [400,100];
  }

  /* 正六边形顶点（pointy-top）：给出中心与半径，返回 points 字符串 */
  function hexPoints(cx, cy, size){
    var pts = [];
    for(var i=0;i<6;i++){
      var a = Math.PI / 180 * (60 * i - 90);
      pts.push((cx + size * Math.cos(a)).toFixed(1) + ',' +
               (cy + size * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  /* 六边形属地：同色=同国，已克改王师色；中心图标+城名 */
  function hexCells(){
    var C = Q.config.CONQUEST || {};
    var V = C.VOLUMES || {};
    var v = currentViewVolume();
    var list = v === 1 ? (C.CITIES || []) : (v === 2 ? (V.v2 || []) : (V.v3 || []));
    var H_ = C.HEGEMONY || {};
    var size = H_.HEX_SIZE || 58;
    var out = '';
    list.forEach(function(city){
      var p = posOf(city.id, v);
      var r = rivalOfCity(city.id);
      var isOwned = owned(city.id);
      var color = isOwned ? ROYAL : ((r && r.color) || '#8F6BB8');
      var info = (Q.conquest && Q.conquest.inspect) ? Q.conquest.inspect(city) : { ok:false };
      out += '<g class="wm-hex" data-wm-hex="' + city.id + '" ' +
        (isOwned ? '' : (info.ok ? 'data-march="' + city.id + '" style="cursor:pointer"' : '')) + '>';
      /* 六边形本体 */
      out += '<polygon points="' + hexPoints(p[0], p[1], size) + '" ' +
        'fill="' + color + '" fill-opacity="' + (isOwned ? '.55' : '.30') + '" ' +
        'stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>';
      /* 中心图标：city_on/off 或回退文字 */
      if(has('city_on') && has('city_off')){
        out += '<image x="' + (p[0]-13) + '" y="' + (p[1]-26) + '" width="26" height="26" ' +
          'href="' + IMG + (isOwned ? 'city_on' : 'city_off') + '.png"/>';
      }else{
        out += '<circle cx="' + p[0] + '" cy="' + (p[1]-12) + '" r="8" ' +
          'fill="' + color + '" opacity=".85"/>';
      }
      /* 城名（六边形内，图标下方） */
      out += '<text x="' + p[0] + '" y="' + (p[1] + 16) +
        '" text-anchor="middle" font-size="13" font-family="serif" font-weight="bold" ' +
        'fill="#2B2A26" stroke="#F6F2E8" stroke-width="2.5" paint-order="stroke">' +
        city.name + '</text>';
      /* 12-06 三役攻坚进度：未克城显示 0/3~2/3，让每天推进看得见 */
      if(!isOwned && Q.conquest && Q.conquest.siegeStage){
        var stg = Q.conquest.siegeStage(city.id);
        if(stg > 0){
          out += '<text x="' + p[0] + '" y="' + (p[1] + 31) +
            '" text-anchor="middle" font-size="10" font-family="serif" ' +
            'fill="' + ROYAL + '" stroke="#F6F2E8" stroke-width="2" paint-order="stroke">' +
            '攻坚 ' + stg + '/3</text>';
        }
      }
      /* 国名小旗（四列上方）或文字角标 */
      if(r){
        out += '<text x="' + (p[0] + size*0.62) + '" y="' + (p[1] - size*0.5) +
          '" text-anchor="middle" font-size="11" font-family="serif" font-weight="bold" ' +
          'fill="' + (isOwned ? ROYAL : r.color) + '" stroke="#F6F2E8" stroke-width="2" ' +
          'paint-order="stroke">' + (isOwned ? '王' : r.name) + '</text>';
      }
      out += '<title>' + city.name + ' · ' + (isOwned ? '已归版图（纳贡中）' :
        ((r ? r.name : '无主') + ' · 守备 ' + city.defense)) + '</title>';
      out += '</g>';
    });
    return out;
  }

  /* 七雄旗帜图例：flag 图 + 国名，已克单独一色 */
  function legend(){
    var R = (Q.config.CONQUEST.HEGEMONY || {}).RIVALS || [];
    var items = R.map(function(r){
      var flag = has('flag_generic')
        ? img((r.id === 'qin' && has('flag_qin')) ? 'flag_qin'
             : (r.id === 'zhao' && has('flag_zhao')) ? 'flag_zhao' : 'flag_generic',
              18, 18, r.name)
        : '';
      return '<span class="wm-leg-item"><i style="background:' + r.color + '"></i>' +
        flag + r.name + '</span>';
    }).join('');
    return '<div class="wm-legend">' + items +
      '<span class="wm-leg-item"><i style="background:' + ROYAL + '"></i>已克（王师）</span></div>';
  }

  /* 下方加成表：逐国列出守备/贡赋/国力威胁，图标来自 elements */
  function bonusTable(){
    var R = (Q.config.CONQUEST.HEGEMONY || {}).RIVALS || [];
    var cities = (Q.config.CONQUEST || {}).CITIES || [];
    var icoJin = has('coin') ? img('coin',14,14,'金') : '金';
    var icoGuo = has('spear') ? img('spear',14,14,'国') : '国';
    var icoDef = has('grain') ? img('grain',14,14,'守') : '守';
    var rows = R.map(function(r){
      var own = (r.cities || []).filter(owned).length;
      var total = (r.cities || []).length;
      var def = 0, jin = 0, guo = 0;
      (r.cities || []).forEach(function(id){
        var c = cities.filter(function(x){ return x.id === id; })[0];
        if(!c) return;
        def += c.defense || 0;
        jin += (c.tribute && c.tribute.jinQian) || 0;
        guo += (c.tribute && c.tribute.guoJin) || 0;
      });
      var flag = has('flag_generic')
        ? img((r.id === 'qin' && has('flag_qin')) ? 'flag_qin'
             : (r.id === 'zhao' && has('flag_zhao')) ? 'flag_zhao' : 'flag_generic',
              16, 16, r.name) : '';
      return '<tr class="' + (own === total ? 'wm-owned' : '') + '">' +
        '<td><i class="wm-dot" style="background:' + r.color + '"></i>' + flag + r.name +
          ' <small>' + r.persona + '</small></td>' +
        '<td>' + own + '/' + total + '</td>' +
        '<td>' + icoDef + ' ' + Math.round(def) + '</td>' +
        '<td>+' + jin.toFixed(2) + '</td>' +
        '<td>+' + guo.toFixed(2) + '</td>' +
      '</tr>';
    }).join('');
    var power = (Q.hegemony && Q.hegemony.all) ? Q.hegemony.all() : [];
    var powerMap = {};
    power.forEach(function(p){ powerMap[p.name] = p.power; });
    /* 国力威胁列并入：在每国行末追加 —— 简化为 name→power 的小字，避免表过宽 */
    return '<div class="wm-table-wrap"><table class="wm-table">' +
      '<thead><tr><th>势力</th><th>克城</th><th>总守备</th><th>' + icoJin + ' 金/分</th><th>' +
        icoGuo + ' 国/分</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* 整张地图 */
  function render(){
    var K = Q.conquest, C = (Q.config.CONQUEST || {});
    var ownedN = K && K.ownedList ? K.ownedList().length : 0;
    var totals = K && K.totals ? K.totals() : { jinQian:0, guoJin:0 };
    var power = K && K.power ? K.power() : 0;
    var view = (C.HEGEMONY && C.HEGEMONY.MAP_VIEW) || '0 0 860 400';
    return '<section class="card world-map-card">' +
      '<div class="card-head"><span class="card-title">山 河 形 势</span>' +
        '<span class="card-note">六边形属地 · 同色同国 · 攻占即易色</span></div>' +
      volumeTabs() +
      '<div class="wm-canvas">' +
        '<svg class="wm-overlay" viewBox="' + view + '" preserveAspectRatio="xMidYMid meet">' +
          '<rect x="0" y="0" width="860" height="400" fill="#EFE9D8"/>' +
          hexCells() +
        '</svg>' +
      '</div>' +
      legend() +
      '<div class="wm-stats">' +
        '<span>战力 <b>' + power + '</b></span>' +
        '<span>属城 <b>' + ownedN + '/' + totalCityCount() + '</b></span>' +
        '<span>贡赋 金 <b>+' + (totals.jinQian || 0).toFixed(2) + '</b>/分</span>' +
        '<span>国 <b>+' + (totals.guoJin || 0).toFixed(2) + '</b>/分</span>' +
      '</div>' +
      bonusTable() +
      '<p class="page-foot" style="margin-top:6px">正六边形属地紧密相邻；未克显国色，攻占后改王师色并纳贡。' +
        '国力日长、勤政削之；国势盛则其城反扑愈频。</p>' +
    '</section>';
  }

  /* 12-06 卷切换：点击已开卷标签 → 重渲染；未开卷 disabled 不触发 */
  API.setViewVolume = function(v){
    var cv = (Q.state && Q.state.currentVolume) || 1;
    var n = Math.max(1, Math.min(cv, Math.round(v) || 1));
    viewVolume = n;
    if(Q.ui && Q.ui.onStateChanged) Q.ui.onStateChanged();
    return n;
  };
  if(Q.ui && Q.ui.onClick){
    /* 若宿主提供统一 click 注册，挂这里；否则靠下面全局监听 */
  }
  document.addEventListener('click', function(e){
    var btn = e.target && e.target.closest && e.target.closest('[data-wvol]');
    if(!btn || btn.disabled) return;
    API.setViewVolume(parseInt(btn.getAttribute('data-wvol'), 10));
  });

  API.render = render;
  API.hexCells = hexCells;
  API.hexPoints = hexPoints;
  API.bonusTable = bonusTable;
  API.legend = legend;
  API.rivalOfCity = rivalOfCity;
  API.volumeTabs = volumeTabs;
  Q.worldMap = API;
  if(Q.ui) Q.ui.worldMap = API;
})();
