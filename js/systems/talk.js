/* ============================================================
   systems/talk.js · 12-04 连续闲话（共享对话引擎）
   ------------------------------------------------------------
   用途：闲话由她先迎接，之后说话与动作在同一轮次里接续，离开才结算。
   - 说话：顺手写一句今天的事 → 对象/情绪/意图识别 → 她倾听、同喜或接住；
   - 动作：抱 / 牵 / 亲 / 递茶 / 挑灯 / 静坐 / 逗笑，与说话共用同一场；
   - 回应按性格取句，情感浓度随喜爱度上升，命中偏好才多给亲近（每日一次）；
   - 每次给一句收束，按最后情绪与关系换着说；危机词直接停角色扮演；
   - 只记一句摘要（最近 3 条），不存原文长文。

   设计铁律：
   1) 不考人：选错不扣，只是反应淡一点；没有「正确答案」；
   2) 不诊断、不给建议、不承诺「我懂你」；
   3) 不刷数值：偏好加成每人每日一次；
   4) 纯本地：无网络、无模型、无音频。
   ============================================================ */
(function(){
  var Q = QZD;
  var CFG = (Q.config && Q.config.TALK) || {};

  function today(){
    return (Q.stateIO && Q.stateIO.todayStr) ? Q.stateIO.todayStr() : new Date().toISOString().slice(0, 10);
  }

  function S(){
    if(!Q.state.talk || typeof Q.state.talk !== 'object' || Array.isArray(Q.state.talk)) Q.state.talk = {};
    if(!Q.state.talk.lastIdx || typeof Q.state.talk.lastIdx !== 'object') Q.state.talk.lastIdx = {};
    return Q.state.talk;
  }

  function enabled(){ return CFG.ENABLED !== false; }

  function personalityOf(c){ return (c && c.personality) || 'wen'; }

  /* 说话对象：她 / 学业科研 / 世事 / 家里 / 自己（默认）。
     打分代替「首个命中」：长词更准；「研究对象」不再误判成家里人。 */
  function aboutDetail(s){
    s = String(s || '');
    if(!s) return { key:'self', score:0 };
    var list = CFG.ABOUT || [], best = '', score = 0;
    for(var i = 0; i < list.length; i++){
      var w = list[i].words || [];
      for(var j = 0; j < w.length; j++){
        if(!w[j] || s.indexOf(w[j]) < 0) continue;
        var n = w[j].length * 2 + (j < 3 ? 1 : 0);
        if(n > score){ score = n; best = list[i].key; }
      }
    }
    return { key:best || 'self', score:score };
  }
  function aboutOf(s){ return aboutDetail(s).key; }

  /* 否定：不烦 / 没意思 / 别提了，不该命中「烦 / 有意思 / 提」。 */
  function negated(s, at, w){
    if(!w || /^[不没别无非]/.test(w)) return false;
    var pre = s.slice(Math.max(0, at - 2), at);
    return /[不没别无非]$/.test(pre);
  }

  /* 转折后取后半句：人说话的重点通常在「但是/总算」之后。
     「实验又失败了，但总算跑通了」→ 扫「但总算跑通了」→ 顺，不是烦。 */
  var TURNS = ['但是','不过','可是','总算','终于','好在','幸好','结果','偏偏'];
  /* 转折后取后半句；句首转折（「但是总算跑通了」）也算。 */
  function turnTail(s){
    s = String(s || '');
    var cut = -1;
    for(var i = 0; i < TURNS.length; i++){
      var at = s.lastIndexOf(TURNS[i]);
      if(at >= 0 && at > cut && (s.length - at) >= 4) cut = at;
    }
    return cut >= 0 ? s.slice(cut) : s;
  }

  /* 打分：长词 > 短词；转折后半句加分；专指词在表前加分；否定跳过。
     返回 best 词与分数，全不中 score=0。 */
  function scoreMatch(s, words, tail){
    var best = 0, hit = '';
    for(var i = 0; i < (words || []).length; i++){
      var w = words[i];
      if(!w) continue;
      var at = s.lastIndexOf(w);
      if(at < 0 || negated(s, at, w)) continue;
      var n = w.length * 2 + (tail ? 4 : 0) + (i < 3 ? 1 : 0);
      if(n > best){ best = n; hit = w; }
    }
    return { score:best, word:hit };
  }

  /* 情绪识别：打分取最高；正向（顺/得意/喜欢/想念）略占优。
     全不中返回 null（走通用回应），返回值带 about 与 all 标签。 */
  function detect(text){
    var s = String(text || '');
    if(!s) return null;
    var about = aboutOf(s);
    var tail = turnTail(s);
    var list = CFG.EMO || [], rule = (CFG.TALKX && CFG.TALKX.RULE) || {};
    var pos = { good:1, proud:1, fond:1, longing:1 };
    var ranked = [], all = [];
    for(var i = 0; i < list.length; i++){
      var m = scoreMatch(tail, list[i].words || [], tail !== s);
      if(m.score <= 0) continue;
      var n = m.score + (list.length - i) * 0.25;
      all.push(list[i].key);
      if(pos[list[i].key]) n += (rule.POSITIVE_BONUS || 0);
      ranked.push({ key:list[i].key, label:list[i].label, score:n });
    }
    if(!ranked.length) return null;
    ranked.sort(function(a, b){ return b.score - a.score; });
    var best = ranked[0], second = ranked[1] || { score:0 };
    return { key:best.key, label:best.label, about:about, score:best.score,
             second:second.score, margin:best.score - second.score, all:all };
  }

  function fmt(t, ctx){
    return String(t || '').replace(/\{(\w+)\}/g, function(m, k){
      return (ctx && ctx[k] !== undefined && ctx[k] !== null) ? String(ctx[k]) : m;
    });
  }

  /* 从一组句子里取一句，避开上一次（同组同性格） */
  function pick(bank, key){
    if(!bank || !bank.length) return '';
    var s = S(), last = s.lastIdx[key];
    var idx = 0;
    if(bank.length > 1){
      var prev = (last === undefined || last === null) ? -1 : (Number(last) || 0);
      idx = (prev + 1 + Math.floor(Math.random() * (bank.length - 1))) % bank.length;
      if(idx === prev) idx = (idx + 1) % bank.length;
    }
    s.lastIdx[key] = idx;
    return bank[idx];
  }

  function preferOf(c){ return (CFG.PREFER || {})[personalityOf(c)] || 'tell'; }

  /* ============================================================
     对话引擎 v2：五层判定
     优先级：意图 > 对象 > 情绪 > 强度 > 语气
     ============================================================ */
  function X(){ return CFG.TALKX || {}; }

  function hitIn(s, words){
    for(var i = 0; i < words.length; i++){
      if(words[i] && s.indexOf(words[i]) >= 0) return words[i];
    }
    return '';
  }

  function intentOf(s){
    var list = X().INTENT || [], tail = turnTail(s);
    /* 求认同的强信号优先：「是不是 / 你说 / 对不对」是在问，不是陈述自责 */
    for(var k = 0; k < list.length; k++){
      if(list[k].key === 'approve' && hitIn(s, list[k].words || [])) return 'approve';
    }
    var best = '', score = 0;
    for(var i = 0; i < list.length; i++){
      if(list[i].key === 'approve') continue;
      var m = scoreMatch(s, list[i].words || [], tail !== s);
      if(m.score > score){ score = m.score; best = list[i].key; }
    }
    return best || 'vent';
  }

  /* 危机词全局共用夜话那份：闲话里说「不想活」，不能继续角色扮演。 */
  function crisisOf(text){
    var list = ((Q.config && Q.config.NIGHTALK) || {}).CRISIS || [];
    var s = String(text || '');
    for(var i = 0; i < list.length; i++) if(list[i] && s.indexOf(list[i]) >= 0) return list[i];
    return '';
  }

  /* 12-04 知音时刻：拖着没开始 / 反复改。
     只认"卡在当下"的话，且 seal 优先（反复改比没开始更具体）。 */
  function soulMomentOf(text){
    var s = String(text || '');
    var w = (CFG.SOUL_WORDS || {});
    var seal = w.seal || [];
    for(var i=0;i<seal.length;i++) if(seal[i] && s.indexOf(seal[i]) >= 0) return 'seal';
    var start = w.start || [];
    for(var j=0;j<start.length;j++) if(start[j] && s.indexOf(start[j]) >= 0) return 'start';
    return '';
  }

  /* 表达喜爱：对她 + 想念/喜欢，或点到名字的夸赞。走专用反应，不混通用回应。 */
  function affectionHit(about, emo, text){
    if(about !== 'her') return false;
    if(emo && (emo.key === 'fond' || emo.key === 'longing')) return true;
    var A = CFG.AFFECTION || {};
    if(hitIn(String(text || ''), A.GUILT || [])) return true;
    return !!hitIn(String(text || ''), A.WORDS || []);
  }

  function degreeOf(s){
    var D = X().DEGREE || {};
    /* 重：命中重词，或感叹号 >= 2，或同一词连用 */
    if(hitIn(s, D.heavy || [])) return 'heavy';
    var bangs = (s.match(/[！!]/g) || []).length;
    if(bangs >= 2) return 'heavy';
    if(/(.{2,4})\1/.test(s)) return 'heavy';
    if(hitIn(s, D.light || [])) return 'light';
    return 'mid';
  }

  function toneOf(s){
    var T = X().TONE || {};
    if(hitIn(s, T.hesitate || [])) return 'hesitate';
    if(hitIn(s, T.probe || [])) return 'probe';
    if(hitIn(s, T.ask || [])) return 'ask';
    if(hitIn(s, T.exclaim || [])) return 'exclaim';
    return 'plain';
  }

  /* 承接上一轮：它 / 又 / 这个 / 还是…… 这类省略句，沿用上一轮对象与情绪。
     prev 取 reply.tags 或上层传来的 {about,emo}。 */
  var ELLIPSIS = /^(它|他|她|它们|这|那|这个|那个|这事|那事|这件|那件|又|还是|也|更|刚才)/;
  function analyze(text, prev, opts){
    var raw = String(text || '');
    var s = raw.trim();
    opts = opts || {};
    var ad = aboutDetail(s);
    var emo = detect(s);
    var about = ad.key;
    /* 角色扮演：闲话就是「对她说」。没点名别的对象时（有情绪或单纯讲今天的事），
       默认归她——她只倾听陪伴，不把日常叙述当成听不懂。 */
    if(about === 'self' && opts.defaultAbout === 'her') about = 'her';
    var carry = !!(prev && prev.about && ELLIPSIS.test(s));
    if(carry) about = prev.about;
    if(prev && prev.emo && !emo && ELLIPSIS.test(s)) emo = prev.emo;

    /* 置信度：对象与情绪都有证据才高；两种情绪打架、只有单个短词都降低。 */
    var es = emo ? emo.score : 0;
    var conf = Math.min(1, (es + ad.score) / 14);
    if(emo && emo.margin < 1.5 && es < 8) conf -= 0.25;
    if(about === 'self' && !emo) conf = Math.min(conf, 0.25);
    if(carry) conf = Math.max(conf, 0.55);   /* 有上一轮兜着，别再追问同一句 */

    var need = false;
    if(!s) need = true;
    else if(about === 'self' && !emo && opts.defaultAbout !== 'her') need = true;
    else if(emo && es < 7 && emo.margin < 1.5 && ad.score < 4) need = true;
    return {
      raw: raw,
      about: about,
      intent: intentOf(s),
      emo: emo,
      emos: (emo && emo.all) || [],
      degree: degreeOf(s),
      tone: toneOf(s),
      aboutScore: ad.score,
      confidence: Math.max(0, conf),
      carried: carry,
      needClarify: need
    };
  }

  /* 复述听到的半句：不判断、不猜对象，只把关键词递回去。 */
  function thingOf(text){
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if(!s) return '这句';
    var parts = s.split(/[，。！？；、,.!?;\n]/).map(function(x){ return x.trim(); })
                 .filter(function(x){ return x.length >= 2; });
    return (parts[0] || s).slice(0, 18);
  }

  function clarifyReply(c, text, a){
    var p = personalityOf(c);
    var bank = (CFG.CLARIFY || {})[p] || (CFG.CLARIFY || {}).wen || [];
    var line = pickFrom(bank, 'clar:' + p);
    return { text: applyAddress(fmt(line, { thing:thingOf(text) }), c),
             emo: a.emo || null, about: a.about || 'self', tags: a,
             clarify: true, silent: false, parts:['clarify'] };
  }

  /* 从片段库取一句，避开最近三次用过的（同 key 同句） */
  function pickFrom(bank, key){
    if(!bank || !bank.length) return '';
    var s = S();
    if(!s.recent || typeof s.recent !== 'object') s.recent = {};
    var used = Array.isArray(s.recent[key]) ? s.recent[key] : [];
    var pool = [];
    for(var i = 0; i < bank.length; i++){
      if(used.indexOf(i) < 0) pool.push(i);
    }
    if(!pool.length) pool = bank.map(function(_, i){ return i; });
    var idx = pool[Math.floor(Math.random() * pool.length)];
    used.push(idx);
    var keep = Math.max(1, Math.min(3, bank.length - 1));   /* 记住最近用过的几个 */
    s.recent[key] = used.slice(-keep);
    return bank[idx];
  }

  function tierOf(c){
    return (Q.formulas && Q.formulas.intimacyOf) ? (Q.formulas.intimacyOf(c).index || 0) : 0;
  }

  /* 她说喜欢：她要接住、回敬、有身体动作。不催事、不叠通用 ECHO。 */
  function affectionReply(c, text, a){
    var p = personalityOf(c), A = CFG.AFFECTION || {}, tier = tierOf(c);
    if(A.GUILT && hitIn(text, A.GUILT)) return apologyReply(c, text, a);
    if(A.COMPANION && hitIn(text, A.COMPANION)) return companionReply(c, text, a);
    var bank = (A.REPLY || {})[p] || (A.REPLY || {}).wen || [];
    var line = pickFrom(bank, 'aff:' + p);
    var moodKey = (A.COMPANION && hitIn(text, A.COMPANION))
      ? 'companion' : ((a.emo && a.emo.key) || 'other');
    var mb = (A.MOOD || {})[moodKey] || (A.MOOD || {}).other || [];
    var mood = pickFrom(mb, 'affmood:' + moodKey);
    var deep = '';
    if(tier >= 2){
      var db = (A.DEEP || {})[p] || (A.DEEP || {}).wen || [];
      if(db.length) deep = pickFrom(db, 'affdeep:' + p);
    }
    /* 亲密档越高越主动：抱住、亲一亲。生疏档不越界。 */
    var active = '';
    if(tier >= 1 && Math.random() < (0.2 + tier * 0.2)){
      var ab = (A.ACTIVE || {})[p] || (A.ACTIVE || {}).wen || [];
      if(ab.length) active = pickFrom(ab, 'affactive:' + p);
    }
    var bb = ((X().BODY || {})[tier] || (X().BODY || {})[0] || []);
    var body = pickFrom(bb, 'affbody:' + tier);
    var parts = ['hold'];
    if(mood) parts.push('mood');
    if(active) parts.push('active');
    if(deep) parts.push('deep');
    parts.push('body');
    return { text: applyAddress([line, mood, active, deep, body].filter(Boolean).join(' '), c),
             emo: a.emo || null, about: 'her', tags: a,
             affection: true, silent: false, parts: parts, news: '' };
  }

  /* 道歉：她不端着、不把话推回去，也不说「臣妾听着，您说」。 */
  function apologyReply(c, text, a){
    var p = personalityOf(c), A = CFG.AFFECTION || {};
    var ab = (A.APOLOGY || {})[p] || (A.APOLOGY || {}).wen || [];
    var line = pickFrom(ab, 'apology:' + p);
    var mb = (A.MOOD || {}).guilt || [];
    var mood = pickFrom(mb, 'affmood:guilt');
    return { text: applyAddress([line, mood].filter(Boolean).join(' '), c),
             emo: a.emo || null, about: 'her', tags: a,
             affection:true, apology:true, silent:false,
             parts:['apology','mood'], news:'' };
  }

  /* 「陪我说说话」：她真的开口讲自己的一天，不说「您说臣妾听着」。 */
  function doteBandOf(c){
    var d = Math.max(0, Number(c && c.dote) || 0);
    return d >= 66 ? 'high' : (d >= 33 ? 'mid' : 'low');
  }

  /* 多久没见她：共忆账本按人记了 lastAt，旧档退回最近一次召幸。 */
  function daysSinceVisit(c){
    var id = c && c.id, last = 0;
    if(Q.story && Q.story.state){
      var st = Q.story.state() || {};
      var r = (st.shared && st.shared.byConsort) ? st.shared.byConsort[id] : null;
      last = (r && Number(r.lastAt)) || 0;
      if(!last && st.lastSummon && st.lastSummon.consortId === id){
        last = Number(st.lastSummon.at) || 0;
      }
    }
    if(!last) return 0;
    return Math.max(0, Math.floor((Date.now() - last) / 86400000));
  }

  function shareModeFor(c){
    var p = personalityOf(c), tier = tierOf(c), dote = Math.max(0, Number(c && c.dote) || 0);
    var modes = ['today','memory'];
    if(Q.harem && Q.harem.princes){
      var kids = (Q.harem.princes() || []).filter(function(k){
        return k && c && k.motherId === c.id;
      });
      if(kids.length) modes.push('family');
    }
    if(dote >= 33 || tier >= 1) modes.push('love');
    if(dote >= 50 || tier >= 2) modes.push('coax');
    return pickFrom(modes, 'sharemode:' + p);
  }

  function shareBodyFor(c, mode){
    var p = personalityOf(c), S = (CFG.AFFECTION || {}).SHARE || {};
    if(mode === 'today') return herNewsLine(c, 'x:company:' + p);
    if(mode === 'family' && Q.harem && Q.harem.princes){
      var kids = (Q.harem.princes() || []).filter(function(k){
        return k && c && k.motherId === c.id;
      });
      if(kids.length){
        var kid = kids[kids.length - 1];
        return fmt(pickFrom(S.familyChild || [], 'share:familyChild:' + p),
                   { child: kid.name || '孩子' });
      }
    }
    return pickFrom(S[mode] || S.memory || [], 'share:' + mode + ':' + p);
  }

  function missLineFor(c){
    var days = daysSinceVisit(c);
    if(days < 3) return '';
    return fmt(pickFrom((CFG.AFFECTION || {}).MISS || [], 'miss:' + personalityOf(c)),
               { days: days });
  }

  function doteWantLine(c){
    var band = doteBandOf(c);
    var wb = (((CFG.AFFECTION || {}).DOTE_WANT || {})[band] || []);
    return pickFrom(wb, 'dote:' + band);
  }

  function companionReply(c, text, a){
    var p = personalityOf(c), A = CFG.AFFECTION || {};
    var lb = (A.COMPANION_LEAD || {})[p] || (A.COMPANION_LEAD || {}).wen || [];
    var lead = pickFrom(lb, 'complead:' + p);
    var mode = shareModeFor(c);
    var body = shareBodyFor(c, mode);
    var miss = missLineFor(c);
    var want = miss ? '' : doteWantLine(c);
    var lines = [lead, body];
    if(miss) lines.push(miss);
    if(want) lines.push(want);
    var parts = ['companion','share'];
    if(miss) parts.push('miss');
    if(want) parts.push('want');
    return { text: applyAddress(lines.filter(Boolean).join(' '), c),
             emo:null, about:'her', tags:a,
             affection:true, companion:true, silent:false,
             shareMode:mode, doteBand:doteBandOf(c), daysAway:daysSinceVisit(c),
             parts:parts, news:'' };
  }

  function herNewsLine(c, key){
    var p = personalityOf(c);
    var nb = (X().HER_NEWS || {})[p] || (X().HER_NEWS || {}).wen || [];
    return pickFrom(nb, key);
  }

  /* 闲话页第一句：她迎接你，不是提问、不是开场白模板。 */
  function greetingFor(c){
    var p = personalityOf(c);
    var gb = (CFG.GREET || {})[p] || (CFG.GREET || {}).wen || [];
    return pickFrom(gb, 'greet:' + p);
  }

  /* 问她今日时，她讲一件今天的事。 */
  function openingFor(c){ return herNewsLine(c, 'x:open:' + personalityOf(c)); }

  /* 「问她今日」：她主动分享，仍然只是她的事，不转去问你下一步。 */
  function shareReply(c){
    return { text: applyAddress(herNewsLine(c, 'x:share:' + personalityOf(c)), c),
             emo:null, about:'her', tags:{ about:'her', emo:null },
             affection:true, silent:false, parts:['hold','mood'], news:'' };
  }

  /* 12-04「陪我说说话」：一次只说一类一句，多轮累积，不再一次堆一整段。
     九类：news 近况 / care 关心 / admire 崇拜 / chat 闲谈 / love 想念喜爱 / insight 见解 / ask 追问 / learn 共学 / encourage 知音鼓励。
     避开上一轮同类；encourage 直接走 SOUL_LINES（start/seal 随机）。 */
  function companyLine(c, ctx){
    var p = personalityOf(c);
    var bank = CFG.COMPANY_BANK || {};
    var types = ['news','care','admire','chat','love','insight','ask','learn','encourage'];
    var prev = (ctx && ctx.prevCompany) || '';
    var pool = types.filter(function(t){ return t !== prev; });
    var t = pool[Math.floor(Math.random() * pool.length)];
    var text = '';
    if(t === 'encourage'){
      if(Q.soul && Q.soul.lineFor){
        var moment = Math.random() < 0.5 ? 'start' : 'seal';
        text = Q.soul.lineFor(moment, c);
      }
      if(!text) text = bank.DEFAULT_CARE || '陛下，慢慢来。';
    }else{
      var one = bank[t] || {};
      var lines = one[p] || one.wen || [];
      text = lines.length ? pickFrom(lines, 'company:' + t + ':' + p)
                          : (bank['DEFAULT_' + t.toUpperCase()] || '');
      /* 12-07：见解/共学/关心时，偶尔先引一句诗，再落回她自己的话 */
      if((t === 'insight' || t === 'learn' || t === 'care') &&
         Q.quote && Q.quote.poem && Math.random() < 0.18){
        var poem = Q.quote.poem(p);
        if(poem) text = '（轻声）' + poem + ' ' + text;
      }
    }
    return { text: applyAddress(text, c), emo:null, about:(t === 'news' ? 'her' : 'self'),
             companyType:t, tags:{ about:(t === 'news' ? 'her' : 'self'), company:t },
             silent:false, parts:['company', t], news:'' };
  }

  /* 连续闲话里的动作选项：抱 / 牵 / 亲 / 递茶 / 挑灯 / 静坐 / 逗笑等。
     她的反应接住动作，给神态与身体动作；与说话共用同一轮次，不单独结算。 */
  function actionReply(c, id){
    /* 12-04 动作两段式：mine = 我怎么做（ACTION_MINE），text = 她怎么反应（ACTION_REACT）。
       text 仍是单句反应（测试/结算只认它），mine 单独作为对话里「我」那一行。 */
    var mine = pickFrom(((CFG.ACTION_MINE || {})[id] || []), 'actmine:' + id);
    var react = pickFrom(((CFG.ACTION_REACT || {})[id] || []), 'actreact:' + id);
    return { text: applyAddress(react, c), mine: mine,
             emo:null, about:'her', tags:{ about:'her', emo:null },
             affection:true, action:id, silent:false, parts:['react'], news:'' };
  }

  /* 拼句：起 + 承 + 转 + 收 */
  function compose(c, text, ctx){
    ctx = ctx || {};
    var a = analyze(text, ctx.prev, { defaultAbout: ctx.defaultAbout });
    var XC = X();
    var tier = tierOf(c);
    var p = personalityOf(c);
    var emoKey = (a.emo && a.emo.key) || '';
    var happy = { good:1, proud:1, fond:1, longing:1 };
    var listenHappy = { good:1, proud:1, fond:1, longing:1, reunion:1 };
    var bodyHappy = { good:1, proud:1, reunion:1 };
    var ek = emoKey;
    var rule = XC.RULE || {};
    var parts = [];

    /* 她偶尔只回一个动作 */
    var silentRate = a.degree === 'heavy'
      ? (rule.HEAVY_SILENT || 0) : (rule.SILENT_RATE || 0);
    if(Math.random() < silentRate && (XC.SILENT || []).length){
      return { text: pickFrom(XC.SILENT, 'x:silent'), tags: a, silent: true, parts: ['silent'] };
    }

    /* 起 */
    var holdBank = (XC.HOLD || {})[emoKey];
    if(!holdBank){
      /* 没命中情绪：按对象取一句，再兜底 */
      var ab = (XC.HOLD_ABOUT || {})[a.about] || (XC.HOLD_ABOUT || {}).self;
      if(ab && ab.length) parts.push(pickFrom(ab, 'x:holdabout:' + a.about));
      else parts.push((CFG.EMO_REPLY || {})[emoKey] || '嗯，臣妾听着。');
    }else{
      parts.push(pickFrom(holdBank, 'x:hold:' + emoKey));
    }

    /* 承：对她走对象库；对别的事只倾听、陪着、同喜同悲，不分析不派任务 */
    if(a.degree !== 'light'){
      var echoBank, echoKey;
      if(a.about !== 'her'){
        var band = listenHappy[ek] ? 'high'
                 : (ek || a.intent === 'complain' || a.degree === 'heavy') ? 'low' : 'mid';
        echoBank = (XC.LISTEN || {})[band] || [];
        echoKey = 'x:listen:' + band;
      }else if(happy[ek]){
        /* 正向别落回「臣妾听着，您说」：她先同喜，哪怕意图词没抓到。 */
        echoBank = (((XC.ECHO || {}).her || {}).brag) || [];
        echoKey = 'x:echo:her:brag';
      }else{
        var herBank = ((XC.ECHO || {}).her || {});
        var emoBank = ek ? herBank[ek] : null;
        if(emoBank && emoBank.length){
          echoBank = emoBank;
          echoKey = 'x:echo:her:emo:' + ek;
        }else{
          echoBank = ((XC.ECHO || {})[a.about] || {})[a.intent] ||
                     ((XC.ECHO || {})[a.about] || {}).vent;
          echoKey = 'x:echo:' + a.about + ':' + a.intent;
        }
      }
      if(echoBank && echoBank.length) parts.push(pickFrom(echoBank, echoKey));
    }

    /* 转：只在求认同/迷茫/报喜，且非重情绪 */
    var allowTurn = !(a.degree === 'heavy' && rule.HEAVY_BAN_TURN);
    var turnKey = (a.intent === 'approve' || a.intent === 'brag') ? a.intent
                : (emoKey === 'lost' ? 'lost' : (a.intent === 'blame' ? 'blame' : ''));
    if(allowTurn && turnKey){
      var turnBank = (XC.TURN || {})[turnKey];
      if(turnBank && turnBank.length && Math.random() < 0.55){
        parts.push(pickFrom(turnBank, 'x:turn:' + turnKey));
      }
    }

    /* 记忆入句：她偶尔接上上次那句话（摘要本来就有，现在真正参与生成） */
    var recall = '';
    var mem = (c && Array.isArray(c.memories) && c.memories.length)
      ? c.memories[c.memories.length - 1] : null;
    if(mem && mem.text && a.degree !== 'heavy' && Math.random() < (rule.RECALL_RATE || 0)){
      recall = pickFrom(XC.RECALL || [], 'x:recall');
      if(recall) parts.push(fmt(recall, { text: mem.text }));
    }

    /* 时辰与案上状态：只有界面传了才注入，不凭空造数据 */
    if(ctx.hour !== undefined && Math.random() < (rule.TIME_RATE || 0)){
      var band = ctx.hour >= 5 && ctx.hour < 11 ? 'dawn'
               : (ctx.hour >= 11 && ctx.hour < 17 ? 'noon' : 'night');
      var tb = ((XC.TIME || {})[band] || []);
      if(tb.length) parts.push(pickFrom(tb, 'x:time:' + band));
    }
    if(a.about === 'work' && Number(ctx.pending) > 0 && Math.random() < (rule.STATE_RATE || 0)){
      var sb = (XC.STATE || []).filter(function(x){ return /\{n\}/.test(x); });
      if(sb.length) parts.push(fmt(pickFrom(sb, 'x:state'), { n: ctx.pending }));
    }

    /* 陪伴浓度：随喜爱档加码；重情绪下不叠，免得她抢话 */
    var warmRate = (rule.WARM_RATE || 0) * (1 + tier * 0.6);
    if(a.degree !== 'heavy' && Math.random() < warmRate){
      var wb = (XC.WARM || {})[tier] || (XC.WARM || {})[0] || [];
      if(wb.length) parts.push(pickFrom(wb, 'x:warm:' + tier));
    }

    /* 收：身体动作，按亲密度档；正向用同喜收尾，不拉远、不劝「慢慢说」。 */
    var bodyPos = XC.BODY_POS || {};
    var bodyBank = bodyHappy[ek]
      ? (bodyPos[tier] || bodyPos[0])
      : ((XC.BODY || {})[tier] || (XC.BODY || {})[0]);
    if(bodyBank && bodyBank.length){
      parts.push(pickFrom(bodyBank, 'x:body:' + tier));
    }

    /* 她也有事：约 30%，轮着说三件小事；重情绪下她不抢话 */
    var news = '';
    if(a.degree !== 'heavy' && Math.random() < (rule.NEWS_RATE || 0)){
      var nb = (XC.HER_NEWS || {})[p];
      if(Array.isArray(nb) && nb.length) news = pickFrom(nb, 'x:news:' + p);
      else if(typeof nb === 'string') news = nb;
    }

    /* 12-04 倾诉防堆砌：负向情绪/工作倾诉时，保留「起 + 承 + 收（身体动作）」，
       砍掉中间的转/记忆/时辰/状态/暖等额外层——这些是动作堆砌的来源。
       正向场景（报喜/离别/重逢）保持完整拼句。 */
    /* 负向情绪，或无情绪但明确是抱怨/倾诉/自责/工作对象，都算倾诉 */
    var venting = a.degree !== 'light' && (
      (ek ? !happy[ek] : false) ||
      (!ek && (a.intent === 'complain' || a.intent === 'blame'))
    ) && (a.about !== 'her' || a.intent === 'vent' || a.intent === 'blame' || a.intent === 'complain');
    var out;
    if(venting && parts.length > 3){
      /* 起 + 承 + 中间的文字层（状态/时辰等，非动作） + 收（身体动作）。
         丢掉纯括号动作的暖场层与多余转句——那是堆砌的主要来源。 */
      var middle = parts.slice(2, parts.length - 1).filter(function(seg){
        return !/^（[^）]*）$/.test(String(seg));
      });
      out = parts[0] + parts[1] + middle.join('') + parts[parts.length - 1];
    }else{
      out = parts.join('');
    }
    if(news) out += ' ' + news;
    return { text: out, tags: a, silent: false, parts: parts,
             news: news, recall: recall };
  }

  /* 12-04 倾诉修复：一层层各取一句会堆出 3–5 个括号动作（提线木偶感）。
     只保留最后一个动作（通常是收尾的身体动作），其余去掉；
     若去掉后只剩动作，就留一个动作一句文字，不让它变成纯动作串。 */
  function limitActions(text){
    var s = String(text || '');
    var re = /（[^）]*）/g;
    var acts = s.match(re) || [];
    /* 1–2 个动作是正常对话（起+收），不动；只有 ≥3 才是堆砌 */
    if(acts.length <= 2) return s;
    /* 用正则匹配的位置从后往前删（倒序删不影响前面的下标），保留第一个动作：
       保留最早那个（常是承接情绪的），删掉后面堆上来的。 */
    var matches = [], m;
    re.lastIndex = 0;
    while((m = re.exec(s)) !== null) matches.push({ at:m.index, len:m[0].length });
    for(var i = matches.length - 1; i >= 1; i--){
      s = s.slice(0, matches[i].at) + s.slice(matches[i].at + matches[i].len);
    }
    return s;
  }

  /* 偏好加成（预览）：只算不写。命中且今日未用过 → 喜爱 +1、宠爱 +2；否则喜爱 +1。
     真正落账在 commit()，避免「勤政不足没相处成，却把当日加成用掉了」。 */
  function previewBonus(c, kind){
    var t = today();
    if(!c) return { favor:0, dote:0, hit:false, first:false };
    var used = (c.talkDate === t && !!c.talkBonus);
    var hit = preferOf(c) === kind;
    return { favor:1, dote:(hit && !used) ? 2 : 0, hit:hit, first:!!(hit && !used) };
  }

  /* 相处成功后才提交：记当日加成、记一句摘要 */
  function commit(c, kind, text, emo){
    if(!c) return null;
    var t = today();
    if(c.talkDate !== t){ c.talkDate = t; c.talkBonus = 0; }
    if(preferOf(c) === kind) c.talkBonus = 1;
    if(kind === 'tell' && text) return remember(c, text, emo);
    return null;
  }

  /* 她的称呼：门一之前恒「陛下」，过了门按档位给「您 / 你」。
     文案里写死的「陛下」在这一步统一换掉——没过门时 addressOf 就是「陛下」，
     等于什么也没换，所以旧档不会突然变味。 */
  function applyAddress(text, c){
    if(!text) return text;
    var addr = (Q.relation && Q.relation.addressOf) ? Q.relation.addressOf(c) : '';
    if(!addr || addr === '陛下') return text;
    return String(text).split('陛下').join(addr);
  }

  /* 她的回应。kind: ask / tell / quiet；text 为玩家写的那一句（可空）。
     顺序：危机词 → 表达喜爱 → 五层判定 + 四段拼句 → v1 兜底。 */
  function replyFor(c, kind, text, ctx){
    var p = personalityOf(c);
    if(kind === 'ask'){
      var ab = (CFG.ASK_REPLY || {})[p] || (CFG.ASK_REPLY || {}).wen || [];
      return { text:applyAddress(pickFrom(ab, 'x:ask:' + p) || '（想了想）也没什么好说的。', c),
               emo:null, about:'self' };
    }
    if(kind === 'quiet'){
      var qb = (CFG.QUIET_REPLY || {})[p] || (CFG.QUIET_REPLY || {}).wen || [];
      return { text:applyAddress(pickFrom(qb, 'x:quiet:' + p) || '（没说话，只在你身边坐下）', c),
               emo:null, about:'self' };
    }
    /* 危机：停角色扮演，给渠道，不走任何回应库 */
    if(crisisOf(text)){
      var nt = (Q.config && Q.config.NIGHTALK) || {};
      return { text: nt.CRISIS_REPLY || '', crisis:true, emo:null, about:'self',
               tags:analyze(text), silent:false, parts:['crisis'] };
    }
    /* 12-04 知音拦截：说到「还没开始/拖着/反复改」，她正面鼓励（SOUL_LINES）。
       危机词已先拦，所以这里说的是"卡在当下"而非心理危机。 */
    var soulHit = soulMomentOf(text);
    if(soulHit && Q.soul && Q.soul.lineFor){
      var sl = Q.soul.lineFor(soulHit, c);
      return { text:applyAddress(sl, c), emo:null, about:'self', soul:soulHit,
               tags:{ intent:soulHit, about:'self' }, silent:false, parts:['soul'] };
    }
    var a = analyze(text, ctx && ctx.prev, { defaultAbout: ctx && ctx.defaultAbout });
    if(affectionHit(a.about, a.emo, text)) return affectionReply(c, text, a);
    if(a.needClarify) return clarifyReply(c, text, a);
    var r = compose(c, text, ctx || {});
    if(!r.text){
      var v1 = v1Reply(c, text);
      v1.text = applyAddress(v1.text, c);
      return v1;
    }
    return {
      text: applyAddress(r.text, c),
      emo: a.emo || null,
      about: a.about || 'self',
      tags: a,
      silent: !!r.silent,
      news: r.news || ''
    };
  }

  /* v1 兜底：整句模板（TALKX 缺失或拼不出时用） */
  function v1Reply(c, text){
    var p = personalityOf(c);
    var emo = detect(text);
    var about = (emo && emo.about) || aboutOf(text);
    if(about === 'her'){
      var bank = (CFG.REPLY_HER || {})[p] || {};
      var line = (emo && bank[emo.key]) || bank.other || '';
      if(!line) line = '（她没接话，只把茶盏往你手边挪了挪）';
      return { text: line, emo: emo, about: about };
    }
    if(about === 'world'){
      var w = (CFG.REPLY_WORLD || {})[p] ||
        '（她听你说完，才道）这事臣妾也说不好。您是怎么看的？';
      return { text: w, emo: emo, about: about };
    }
    if(about === 'life'){
      var lf = (CFG.REPLY_LIFE || {})[p] ||
        '（她没多问）这些事臣妾帮不上，但您想说，臣妾听着。';
      return { text: lf, emo: emo, about: about };
    }
    var head = emo ? (CFG.EMO_REPLY || {})[emo.key] : '';
    var tail = (CFG.TELL_TAIL || {})[p] || '';
    if(!head) head = '嗯，臣妾听着。';
    return { text: head + (tail ? ' ' + tail : ''), emo: emo, about: about };
  }

  /* 鼓励：正向先同喜，挫折才往前推；对她说亲密收束，世事/家里不叠鼓励。 */
  function encourageFor(c, ctx){
    ctx = ctx || {};
    var p = personalityOf(c);
    if(ctx.about === 'world' || ctx.about === 'life') return '';
    if(ctx.about === 'her' || ctx.affection){
      var hb = (CFG.ENCOURAGE_HER || {})[p] || (CFG.ENCOURAGE_HER || {}).wen || [];
      return applyAddress(fmt(pickFrom(hb, 'enc:her:' + p), ctx), c);
    }
    var bank, key;
    var NEG = { selfblame:1, wronged:1, unfair:1, afraid:1, annoyed:1,
                tired:1, empty:1, lost:1, lonely:1, guilt:1, parting:1 };
    if(ctx.emo === 'good' || ctx.emo === 'proud'){
      bank = (CFG.ENCOURAGE || {}).positive || []; key = 'enc:positive';
    }else if(ctx.emo && NEG[ctx.emo]){
      bank = (CFG.ENCOURAGE || {}).listen || []; key = 'enc:listen';
    }else if(Number(ctx.min) >= 30){ bank = (CFG.ENCOURAGE || {}).effort; key = 'enc:effort'; }
    else if(Number(ctx.hour) >= 23){ bank = (CFG.ENCOURAGE || {}).late; key = 'enc:late'; }
    else {
      var base = (CFG.ENCOURAGE || {}).base || {};
      bank = base[p] || base.wen;
      key = 'enc:base:' + p;
    }
    return applyAddress(fmt(pickFrom(bank, key), ctx), c);
  }
  /* 记忆：只存一句摘要，最近 3 条；重复内容不重复记 */
  function remember(c, text, emo){
    if(!c) return null;
    var t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if(!t) return null;
    if(!Array.isArray(c.memories)) c.memories = [];
    if(c.memories.length && c.memories[c.memories.length - 1].text === t) return c.memories[c.memories.length - 1];
    var rec = { at:Date.now(), text:t, emo:(emo && emo.key) || '' };
    c.memories.push(rec);
    var max = CFG.MEMORY_MAX || 3;
    if(c.memories.length > max) c.memories = c.memories.slice(-max);
    return rec;
  }

  function memoriesOf(c){ return (c && Array.isArray(c.memories)) ? c.memories.slice() : []; }
  function lastMemory(c){
    var m = memoriesOf(c);
    return m.length ? m[m.length - 1] : null;
  }

  /* 相处弹窗顶部的一句：接上次的话，没有就空 */
  function recallLine(c){
    var m = lastMemory(c);
    if(!m) return '';
    return '上回你说：' + m.text;
  }

  /* 只读快照，供界面/测试 */
  function state(c){
    var s = S();
    return {
      enabled: enabled(), prefer: preferOf(c),
      lastMemory: lastMemory(c),
      memories: memoriesOf(c),
      bonusUsedToday: !!(c && c.talkDate === today() && c.talkBonus)
    };
  }

  Q.talk = {
    enabled: enabled, detect: detect, aboutOf: aboutOf, turnTail: turnTail,
    analyze: analyze, compose: compose, intentOf: intentOf, degreeOf: degreeOf, toneOf: toneOf,
    scoreMatch: scoreMatch, turnTail: turnTail, crisisOf: crisisOf,
    aboutDetail: aboutDetail, thingOf: thingOf, clarifyReply: clarifyReply,
    greetingFor: greetingFor, openingFor: openingFor,
    shareReply: shareReply, actionReply: actionReply,
    doteBandOf: doteBandOf, daysSinceVisit: daysSinceVisit,
    shareModeFor: shareModeFor, shareBodyFor: shareBodyFor,
    missLineFor: missLineFor, doteWantLine: doteWantLine,
    affectionHit: affectionHit, affectionReply: affectionReply, tierOf: tierOf,
    applyAddress: applyAddress,
    replyFor: replyFor, companyLine: companyLine, previewBonus: previewBonus,
    commit: commit, encourageFor: encourageFor, remember: remember, memoriesOf: memoriesOf,
    lastMemory: lastMemory, recallLine: recallLine, preferOf: preferOf,
    state: state, fmt: fmt, _pick: pick
  };
})();
