/* ============================================================
   ui/nighttalk.js · 12-04 夜话界面
   ------------------------------------------------------------
   一个弹窗走完三轮：她说 → 你写 → 她复述追问 → 你写 → 她收束。
   不新建页面、不做常驻聊天框（避免变成随时在线的依赖）。
   ============================================================ */
(function(){
  var Q = QZD;

  /* render.js 在 ui/* 之后加载，所以 UI 必须惰性取，不能在 IIFE 顶部抓 */
  function esc(s){ return Q.ui.fmt.escape(s); }

  function lineHtml(x, c){
    if(x.who === 'her'){
      return '<div class="nt-line nt-her"><span class="nt-who">' + esc(c.name) + '</span>' +
        '<p>' + esc(x.text) + '</p></div>';
    }
    return '<div class="nt-line nt-me"><span class="nt-who">你</span>' +
      '<p>' + esc(x.text) + '</p></div>';
  }

  function open(c){
    var UI = Q.ui;
    if(!c){ UI.toast('没有可说话的人'); return; }
    var N = Q.nighttalk;
    if(!N || !N.enabled()){ UI.toast('夜话暂未开放'); return; }
    /* 先收掉已有弹窗，避免两层叠在一起 */
    document.querySelectorAll('.modal-mask').forEach(function(m){
      if(m.parentNode) m.parentNode.removeChild(m);
    });
    var res = N.begin(c);
    if(!res.ok){ UI.toast(res.error); return; }

    var recall = N.recallLine();
    var lines = [{ who:'her', text:res.open }];
    var over = null;      /* { crisis:bool, memory:string, action:string } */
    var sending = false;

    var mm = UI.modal({
      title: '夜话 · ' + esc(c.name),
      body: '', ok: false, cancelText: '改日', wide: true
    });
    var bodyEl = mm.root.querySelector('.dialog-body');

    function render(){
      var html = (recall ? '<p class="talk-recall">' + esc(recall) + '</p>' : '') +
        '<div class="nt-thread">' + lines.map(function(x){ return lineHtml(x, c); }).join('') + '</div>';

      if(over){
        if(over.crisis){
          html += '<div class="nt-crisis">这一夜就到这里。别一个人待着——' +
            '去敲隔壁的门，或给认识的人打个电话。</div>';
        }else{
          html += '<div class="nt-done">' +
            (over.memory ? '<p class="talk-memory">她记住了：' + esc(over.memory) + '</p>' : '') +
            '<p class="card-note">今夜就到这儿。' +
              (over.action ? '去做一件小事：' + esc(over.action) : '') + '</p></div>';
        }
      }else{
        html += '<div class="nt-input-row">' +
          '<input class="talk-input nt-input" maxlength="80" placeholder="写一句就好，不必写全">' +
          '<button type="button" class="btn primary" data-nt-send>说完了</button></div>' +
          '<p class="card-note" style="margin:6px 0 0">三轮就收。不想说时，随时点「改日」。</p>';
      }

      /* 外层包一层：宽弹窗的 .dialog-body 在 >=620px 是两列网格，
         不包的话气泡和输入框会被并排。nt-wrap 跨满整行。 */
      bodyEl.innerHTML = '<div class="nt-wrap">' + html + '</div>';
      bodyEl.scrollTop = bodyEl.scrollHeight;
      if(!over){
        var ni = bodyEl.querySelector('.nt-input');
        if(ni) ni.focus();
      }
    }

    function send(){
      if(sending || over) return;
      var inp = bodyEl.querySelector('.nt-input');
      var text = inp ? String(inp.value || '').trim() : '';
      if(!text){ UI.toast('写一句就好'); return; }
      sending = true;
      lines.push({ who:'me', text:text });
      var r = N.answer(c, text);
      if(!r.ok){
        lines.pop();
        UI.toast(r.error);
        sending = false;
        return;
      }
      lines.push({ who:'her', text:r.reply });
      if(r.crisis) over = { crisis:true };
      else if(r.done) over = { crisis:false, memory:r.memory || '', action:r.action || '' };
      sending = false;
      render();
    }

    bodyEl.addEventListener('click', function(ev){
      var t = ev.target;
      if(t && t.closest && t.closest('[data-nt-send]')) send();
    });
    bodyEl.addEventListener('keydown', function(ev){
      if(ev.key !== 'Enter') return;
      if(!ev.target || !ev.target.classList || !ev.target.classList.contains('nt-input')) return;
      ev.preventDefault();
      send();
    });

    render();
  }

  Q.nighttalkUI = { open: open };
})();
