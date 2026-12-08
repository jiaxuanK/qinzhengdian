/* ============================================================
   ui/relation.js · 12-04 关系门界面
   ------------------------------------------------------------
   一场戏一个弹窗：先给景（place）、再给她在做什么（act）、
   再给她那句（say），然后三选一。
   选完立刻给回话；过去的门留一样东西，没过去的门留着下次。
   不自动弹、不催、不重复演。
   ============================================================ */
(function(){
  var Q = QZD;

  /* render.js 在 ui/* 之后加载，UI 必须惰性取 */
  function esc(s){ return Q.ui.fmt.escape(s); }

  function rewardText(got, g){
    var R = Q.relation, A = (Q.config.RELATION || {}).ADDRESS || {};
    var out = [];
    if(got.address){
      out.push('她改了口——往后，她可以称你作「' + got.address + '」。');
    }
    if(got.phrase){
      out.push('她留下一句话：「' + got.phrase + '」');
    }
    if(got.pose){
      out.push('她留下了一个姿态。');
    }
    if(!out.length) out.push('这一场过去了。');
    return out.join('<br>');
  }

  function open(c){
    var UI = Q.ui, R = Q.relation;
    if(!c){ UI.toast('没有这个人'); return; }
    if(!R){ UI.toast('关系门暂未开放'); return; }
    var g = R.available(c);
    if(!g){ UI.toast('她这会儿没什么要说的'); return; }
    var pack = R.sceneOf(c, g.key);
    if(!pack || !pack.scene){ UI.toast('这一场缺了景'); return; }

    /* 先收掉已有弹窗，避免两层叠着 */
    document.querySelectorAll('.modal-mask').forEach(function(m){
      if(m.parentNode) m.parentNode.removeChild(m);
    });

    var sc = pack.scene;
    var CFG = Q.config.RELATION || {};
    var U = CFG.UI || {};

    var mm = UI.modal({
      title: esc(g.name) + ' · ' + esc(c.name),
      body: '', ok: false, cancelText: '改日'
    });
    var bodyEl = mm.root.querySelector('.dialog-body');

    function choicesHtml(){
      return '<div class="rel-choices">' +
        (sc.choices || []).map(function(ch){
          return '<button class="rel-choice" data-rel="' + esc(ch.id) + '">' +
            '<b>' + esc(ch.name) + '</b></button>';
        }).join('') +
      '</div>';
    }

    function sceneHtml(){
      return '<div class="rel-wrap">' +
        '<p class="rel-place">' + esc(sc.place) + '</p>' +
        '<p class="rel-act">' + esc(sc.act) + '</p>' +
        '<p class="rel-say">' + esc(sc.say) + '</p>' +
        choicesHtml() +
        '<p class="card-note" style="margin:8px 0 0">三选一。选什么都算数——' +
          '包括什么都不说。</p>' +
      '</div>';
    }

    function resultHtml(res){
      var body = '<div class="rel-wrap">' +
        '<p class="rel-say">' + esc(sc.say) + '</p>' +
        '<div class="rel-reply">' + esc(res.reply) + '</div>';
      if(res.passed){
        body += '<div class="rel-got">' + rewardText(res.reward || {}, g) + '</div>';
        var G = CFG.GAIN || {};
        if(G.favor || G.dote){
          body += '<p class="card-note" style="margin:6px 0 0">喜爱 +' +
            (G.favor || 0) + ' · 宠爱 +' + (G.dote || 0) + '</p>';
        }
      }else{
        body += '<p class="rel-keep">' + esc(U.KEEP || '（这一层没过去。）') + '</p>';
      }
      body += '</div>';
      return body;
    }

    bodyEl.innerHTML = sceneHtml();

    bodyEl.addEventListener('click', function(ev){
      var t = ev.target;
      if(!t || !t.closest) return;

      var b = t.closest('[data-rel]');
      if(!b) return;
      var id = b.getAttribute('data-rel');

      var res = R.choose(c, g.key, id);
      if(!res.ok){ UI.toast(res.error); return; }

      /* 过门才落分量：没过门只是把话听完了，不该白拿 */
      if(res.passed && QZD.harem && QZD.harem.grantAffection){
        var G = CFG.GAIN || {};
        if(G.favor || G.dote) QZD.harem.grantAffection(c.id, G.favor || 0, G.dote || 0);
      }

      bodyEl.innerHTML = resultHtml(res);
      /* 结果出来后，底部的「改日」改成「好」——这一场已经演完了，不必再劝人改日 */
      var foot = mm.root.querySelector('[data-modal-cancel]');
      if(foot){ foot.textContent = '好'; foot.className = 'btn primary'; }
      if(QZD.stateIO && QZD.stateIO.save) QZD.stateIO.save();
      if(UI.onStateChanged) UI.onStateChanged();
    });
  }

  Q.relationUI = { open: open };
})();
