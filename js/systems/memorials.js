/* ============================================================
   systems/memorials.js · 御案奏折（唯一的专注对象）
   奏折 = 大任务：本身不计时，可拆小目标（subtasks）；
   小目标可开正计时；专注分钟按分钟累计，奖励按分钟发。
   状态：待批阅 → 批阅中 → 已办结；批阅中可搁置。
   ============================================================ */
(function(){
  var CFG = QZD.config;
  var C = CFG.MEMORIAL;
  var F = CFG.FOCUS || {};

  function state(){ return QZD.state; }

  function metaOf(list, key){
    for(var i = 0; i < list.length; i++){
      if(list[i].key === key) return list[i];
    }
    return null;
  }

  function find(id){
    var list = state().memorials || [];
    for(var i = 0; i < list.length; i++){
      if(list[i].id === id) return list[i];
    }
    return null;
  }

  function nextId(){
    var base = Date.now();
    var id = 'mem_' + base;
    var n = 0;
    while(find(id)){
      n++;
      id = 'mem_' + base + '_' + n;
    }
    return id;
  }

  function uid(prefix){
    return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  }

  function subsOf(m){ return (m && Array.isArray(m.subtasks)) ? m.subtasks : []; }
  function subParentOf(sb){ return (sb && typeof sb.parentId === 'string' && sb.parentId) ? sb.parentId : ''; }

  /* 直接子小目标（同一奏折下，parentId 匹配） */
  function subChildrenOf(m, parentId){
    var pid = parentId || '';
    return subsOf(m).filter(function(sb){ return subParentOf(sb) === pid; });
  }
  /* 小目标层级深度：沿 parentId 上溯，带环保护 */
  function subDepth(m, sb){
    var d = 0, seen = {}, cur = sb;
    while(cur && subParentOf(cur) && d < 20){
      var p = subParentOf(cur);
      if(seen[p]) break;
      seen[p] = true; cur = findSub(m, p); d++;
    }
    return d;
  }

  function findSub(m, subId){
    var subs = subsOf(m);
    for(var i = 0; i < subs.length; i++){
      if(subs[i].id === subId) return subs[i];
    }
    return null;
  }

  /* 按 id 全局定位小目标：返回 { memorial, sub } */
  function findSubById(subId){
    var list = state().memorials || [];
    for(var i = 0; i < list.length; i++){
      var sb = findSub(list[i], subId);
      if(sb) return { memorial: list[i], sub: sb };
    }
    return null;
  }

  /* 截止日：支持 'YYYY-MM-DD'（按当天 23:59 计）或时间戳 */
  function parseDue(v){
    if(v === null || v === undefined || v === '') return null;
    if(typeof v === 'number') return isFinite(v) ? v : null;
    var s = String(v).trim();
    if(/^\d{4}-\d{2}-\d{2}$/.test(s)){
      var p = s.split('-');
      return new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59).getTime();
    }
    var t = Date.parse(s);
    return isNaN(t) ? null : t;
  }

  /* 进度：小目标完成率 + 累计专注分钟 + 专注次数 */
  function progress(m){
    var subs = subsOf(m);
    var done = 0, subMin = 0;
    subs.forEach(function(s){
      if(s.done) done++;
      subMin += (s.focusMin || 0);
    });
    return {
      total: subs.length,
      done: done,
      pct: subs.length ? Math.round(done / subs.length * 100) : 0,
      focusMin: Math.round(((m.focusMin || subMin) || 0) * 10) / 10,
      sessions: m.sessions || 0,
      allDone: subs.length > 0 && done === subs.length
    };
  }

  /* 旧档兼容：旧官署一律按「一般」；旧急奏→紧急、常奏/缓奏→不紧急。只读映射，不改存档 */
  var OLD_TAG_MAP = { hanlin: 'normal', gongbu: 'normal', libu: 'normal', bingbu: 'normal' };
  var OLD_PRIO_MAP = { jizou: 'urgent', changzou: 'normal', huanzou: 'normal' };
  function normTag(t){ return metaOf(C.TAGS, t) ? t : (OLD_TAG_MAP[t] || 'normal'); }
  function normPrio(p){ return metaOf(C.PRIORITIES, p) ? p : (OLD_PRIO_MAP[p] || 'normal'); }

  /* 四象限归类：重要(important) × 紧急(urgent) → q1/q2/q3/q4 */
  function quadrantOf(m){
    var t = normTag(m && m.tag), u = normPrio(m && m.priority);
    if(t === 'important') return u === 'urgent' ? 'q1' : 'q2';
    return u === 'urgent' ? 'q3' : 'q4';
  }

  QZD.memorials = {
    flash: { id: null, until: 0 },

    find: find,
    findSub: findSub,
    findSubById: findSubById,
    subsOf: subsOf, subChildrenOf: subChildrenOf, subDepth: subDepth,
    progress: progress,
    /* 11-21 串线：按三事聚合挂靠奏折，算自动完成度
       返回 { goalId: { total, done, focusMin, items } } */
    byGoal: function(){
      var grouped = {};
      state().memorials.forEach(function(m){
        if(!m || !m.goalId) return;
        var g = grouped[m.goalId] = grouped[m.goalId] || { total:0, done:0, focusMin:0, items:[] };
        g.total++;
        if(m.status === 'banjie') g.done++;
        g.focusMin += Math.round(m.focusMin || 0);
        g.items.push(m);
      });
      return grouped;
    },
    normTag: normTag, normPrio: normPrio, quadrantOf: quadrantOf,
    tagName: function(key){ key = normTag(key); var m = metaOf(C.TAGS, key); return m ? m.name : key; },
    priorityName: function(key){ key = normPrio(key); var m = metaOf(C.PRIORITIES, key); return m ? m.name : key; },
    priorityCls: function(key){ key = normPrio(key); var m = metaOf(C.PRIORITIES, key); return m ? m.cls : ''; },
    statusName: function(key){ var m = metaOf(C.STATUS, key); return m ? m.name : key; },

    /* 御案列表：归档奏折不显示；刚办结的奏折保留到闪光结束 */
    active: function(tag){
      var now = Date.now();
      return (state().memorials || []).filter(function(m){
        var flashing = m.id === this.flash.id && now < this.flash.until;
        if(m.status === 'banjie' && !flashing) return false;
        if(tag && tag !== 'all' && m.tag !== tag) return false;
        return true;
      }, this).sort(function(a, b){ return b.createdAt - a.createdAt; });
    },

    /* 仍在办、且未办结的奏折（今日页摘要用） */
    running: function(){
      return (state().memorials || []).filter(function(m){
        return m.status !== 'banjie';
      }).sort(function(a, b){ return b.updatedAt - a.updatedAt; });
    },

    validate: function(draft){
      var title = String(draft.title || '').trim();
      if(!title) return '奏折标题不可为空';
      if(title.length > C.TITLE_MAX) return '标题不得超过 ' + C.TITLE_MAX + ' 字';
      if(!metaOf(C.TAGS, draft.tag)) return '请选择重要性';
      if(!metaOf(C.PRIORITIES, draft.priority)) return '请选择紧急性';
      return null;
    },

    /* 新建奏折：不再要求目标时长（没有固定番茄） */
    create: function(draft){
      var err = this.validate(draft);
      if(err) return { ok: false, error: err };
      var now = Date.now();
      var m = {
        id: nextId(),
        title: String(draft.title).trim(),
        note: String(draft.note || '').trim(),
        tag: draft.tag,
        priority: draft.priority,
        subjectId: draft.subjectId || null,
        /* 11-21 串线：奏折挂靠本周三事（周主线的具体战役） */
        goalId: draft.goalId || null,
        dueAt: parseDue(draft.dueAt),
        status: 'daipi',
        createdAt: now,
        updatedAt: now,
        finishedAt: null,
        /* 专注相关 */
        subtasks: [],
        focusMin: 0,
        sessions: 0
      };
      state().memorials.push(m);
      QZD.stateIO.pushLog('memorial', '御案新落一折：' + m.title);
      QZD.stateIO.save();
      return { ok: true, memorial: m };
    },

    /* 编辑奏折：改标题/重要性/紧急性/课题/截止日/备注。
       不动专注统计；课题若变，复用迁移把该折已记分钟搬到新课题，保证各视图同步。 */
    update: function(id, draft){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      draft = draft || {};
      var title = String(draft.title == null ? m.title : draft.title).trim();
      if(!title) return { ok: false, error: '奏折标题不可为空' };
      if(title.length > C.TITLE_MAX) return { ok: false, error: '标题不得超过 ' + C.TITLE_MAX + ' 字' };
      if(draft.tag != null && !metaOf(C.TAGS, draft.tag)) return { ok: false, error: '重要性无效' };
      if(draft.priority != null && !metaOf(C.PRIORITIES, draft.priority)) return { ok: false, error: '紧急性无效' };

      var oldSubject = m.subjectId || null;
      m.title = title;
      if(draft.tag != null) m.tag = draft.tag;
      if(draft.priority != null) m.priority = draft.priority;
      if(draft.note != null) m.note = String(draft.note).trim().slice(0, 200);
      if(draft.dueAt !== undefined) m.dueAt = parseDue(draft.dueAt);
      var newSubject = (draft.subjectId !== undefined) ? (draft.subjectId || null) : oldSubject;
      m.subjectId = newSubject;
      /* 11-21 串线：挂靠本周三事（undefined=不改，null=取消挂靠） */
      if(draft.goalId !== undefined) m.goalId = draft.goalId || null;
      m.updatedAt = Date.now();

      var moved = 0;
      if(newSubject !== oldSubject && QZD.study && QZD.study.moveMemorialMinutes){
        moved = QZD.study.moveMemorialMinutes(id, newSubject) || 0;
      }
      QZD.stateIO.pushLog('memorial', '修订奏折 · ' + m.title);
      QZD.stateIO.save();
      return { ok: true, memorial: m, movedMin: moved };
    },

    remove: function(id){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      if(m.status === 'pizhong') return { ok: false, error: '批阅中的奏折不可删除，请先搁置' };
      var list = state().memorials;
      list.splice(list.indexOf(m), 1);
      QZD.stateIO.pushLog('memorial', '御案撤下一折：' + m.title);
      QZD.stateIO.save();
      return { ok: true };
    },

    setStatus: function(id, status){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      if(m.status === 'banjie') return { ok: false, error: '奏折已办结' };
      if(status === 'gezhi' && m.status !== 'pizhong') return { ok: false, error: '仅批阅中的奏折可搁置' };
      if(status === 'gezhi' && QZD.pomodoro && QZD.pomodoro.isActive() && QZD.pomodoro.boundId() === m.id){
        return { ok: false, error: '奏折正在批阅，需先结束专注' };
      }
      if(status === 'pizhong' && (m.status !== 'daipi' && m.status !== 'gezhi')){
        return { ok: false, error: '当前状态不可批阅' };
      }
      m.status = status;
      m.updatedAt = Date.now();
      QZD.stateIO.save();
      return { ok: true, memorial: m };
    },

    /* 累计专注分钟（每分钟调用一次，不做办结判定） */
    addMinutes: function(id, min){
      var m = find(id);
      if(!m || !(min > 0)) return { memorial: m };
      if(typeof m.focusMin !== 'number') m.focusMin = 0;
      m.focusMin += min;
      m.updatedAt = Date.now();
      return { memorial: m };
    },

    /* 一次专注结束（完成或放弃都计一次） */
    addSession: function(id, n){
      var m = find(id);
      if(!m) return null;
      m.sessions = (m.sessions || 0) + (n || 1);
      QZD.stateIO.save();
      return m;
    },

    /* 放弃结算：已计入的分钟回吐一半（对应资源回收五成） */
    removeMinutes: function(id, min){
      var m = find(id);
      if(!m || !(min > 0)) return;
      if(typeof m.focusMin !== 'number') m.focusMin = 0;
      m.focusMin = Math.max(0, m.focusMin - min);
      m.updatedAt = Date.now();
    },

    /* ---------- 截止日（DDL） ---------- */
    parseDue: parseDue,
    setDue: function(id, v){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      m.dueAt = parseDue(v);
      m.updatedAt = Date.now();
      QZD.stateIO.save();
      return { ok: true, memorial: m };
    },
    /* 未办结且有截止日的奏折：overdue 已逾期 / soon 未来 days 天内 */
    dueList: function(days){
      var n = Number(days) || 7;
      var now = Date.now();
      var out = { overdue: [], soon: [], all: [] };
      (state().memorials || []).forEach(function(m){
        /* 奏折本身截止日 */
        if(m.status !== 'banjie' && m.dueAt){
          var item = { id: m.id, title: m.title, dueAt: m.dueAt,
                       days: Math.ceil((m.dueAt - now) / 86400000) };
          out.all.push(item);
          if(m.dueAt < now) out.overdue.push(item);
          else if(m.dueAt - now <= n * 86400000) out.soon.push(item);
        }
        /* 未办结小目标的独立截止日（旧档无 dueAt 自动跳过） */
        (m.subtasks || []).forEach(function(sb){
          if(sb.done || !sb.dueAt) return;
          var sitem = { id: m.id, subId: sb.id,
                        title: m.title + ' · ' + sb.title, dueAt: sb.dueAt,
                        days: Math.ceil((sb.dueAt - now) / 86400000) };
          out.all.push(sitem);
          if(sb.dueAt < now) out.overdue.push(sitem);
          else if(sb.dueAt - now <= n * 86400000) out.soon.push(sitem);
        });
      });
      out.overdue.sort(function(a, b){ return a.dueAt - b.dueAt; });
      out.soon.sort(function(a, b){ return a.dueAt - b.dueAt; });
      out.all.sort(function(a, b){ return a.dueAt - b.dueAt; });
      return out;
    },

    /* ---------- 小目标（支持无限层级：parentId 指向同一奏折下的父小目标） ---------- */
    addSub: function(id, title, dueAt, parentId){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      if(m.status === 'banjie') return { ok: false, error: '奏折已办结' };
      var name = String(title || '').trim().slice(0, F.SUB_TITLE_MAX || 24);
      if(!name) return { ok: false, error: '请填写小目标' };
      if(!Array.isArray(m.subtasks)) m.subtasks = [];
      var pid = parentId ? String(parentId) : '';
      if(pid && !findSub(m, pid)) return { ok: false, error: '上级小目标不存在' };
      if(m.subtasks.length >= (F.MAX_SUBS || 12)){
        return { ok: false, error: '小目标已达上限（' + (F.MAX_SUBS || 12) + '）' };
      }
      var sub = { id: uid('s'), title: name, done: false, doneAt: null, focusMin: 0,
                  dueAt: parseDue(dueAt), parentId: pid };
      m.subtasks.push(sub);
      m.updatedAt = Date.now();
      QZD.stateIO.pushLog('memorial', '拆出小目标 · ' + name);
      QZD.stateIO.save();
      return { ok: true, sub: sub, memorial: m };
    },

    /* 改小目标的独立截止日（null = 取消） */
    setSubDue: function(id, subId, v){
      var hit = findSubById(subId);
      if(!hit || hit.memorial.id !== id) return { ok: false, error: '小目标不存在' };
      hit.sub.dueAt = parseDue(v);
      hit.memorial.updatedAt = Date.now();
      QZD.stateIO.save();
      return { ok: true, sub: hit.sub };
    },

    /* 重命名小目标 */
    renameSub: function(id, subId, title){
      var hit = findSubById(subId);
      if(!hit || hit.memorial.id !== id) return { ok: false, error: '小目标不存在' };
      var name = String(title || '').trim().slice(0, F.SUB_TITLE_MAX || 24);
      if(!name) return { ok: false, error: '标题不能为空' };
      hit.sub.title = name;
      hit.memorial.updatedAt = Date.now();
      QZD.stateIO.save();
      return { ok: true, sub: hit.sub };
    },

    /* 一次修订小目标：名称 + 截止日（与「修订奏折」同款编辑体验） */
    updateSub: function(id, subId, fields){
      var hit = findSubById(subId);
      if(!hit || hit.memorial.id !== id) return { ok: false, error: '小目标不存在' };
      var f = fields || {};
      if(f.title != null){
        var name = String(f.title).trim().slice(0, F.SUB_TITLE_MAX || 24);
        if(!name) return { ok: false, error: '标题不能为空' };
        hit.sub.title = name;
      }
      if('dueAt' in f) hit.sub.dueAt = parseDue(f.dueAt);
      hit.memorial.updatedAt = Date.now();
      QZD.stateIO.save();
      return { ok: true, sub: hit.sub };
    },

    /* 删除小目标：连其所有子小目标一起删（多级） */
    removeSub: function(id, subId){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      var subs = subsOf(m), hit = findSub(m, subId);
      if(!hit) return { ok: false, error: '小目标不存在' };
      var gone = [subId], changed = true;
      while(changed){
        changed = false;
        subs.forEach(function(sb){
          if(gone.indexOf(sb.parentId || '') >= 0 && gone.indexOf(sb.id) < 0){
            gone.push(sb.id); changed = true;
          }
        });
      }
      m.subtasks = subs.filter(function(sb){ return gone.indexOf(sb.id) < 0; });
      m.updatedAt = Date.now();
      QZD.stateIO.pushLog('memorial', '删除小目标 · ' + hit.title +
        (gone.length > 1 ? '（含 ' + (gone.length - 1) + ' 个子项）' : ''));
      QZD.stateIO.save();
      return { ok: true, removed: gone.length };
    },

    setSubDone: function(id, subId, done){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      var s = findSub(m, subId);
      if(!s) return { ok: false, error: '小目标不存在' };
      s.done = !!done;
      s.doneAt = s.done ? Date.now() : null;
      m.updatedAt = Date.now();
      QZD.stateIO.pushLog('memorial', (s.done ? '小目标达成 · ' : '重开小目标 · ') + s.title);
      QZD.stateIO.save();
      return { ok: true, sub: s, memorial: m };
    },

    addSubFocusMin: function(subId, min){
      var hit = findSubById(subId);
      if(!hit || !(min > 0)) return null;
      hit.sub.focusMin = Math.round(((hit.sub.focusMin || 0) + min) * 10) / 10;
      return hit;
    },

    /* 改挂课题（null = 未分类）；同时把该奏折已记的专注分钟迁到新课题，
       让饼图 / 网格 / 周报立刻同步（用户明确要「搬历史」）。 */
    setSubject: function(id, subjectId){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      var old = m.subjectId || null;
      m.subjectId = subjectId || null;
      m.updatedAt = Date.now();
      var moved = 0;
      if(old !== m.subjectId && QZD.study && QZD.study.moveMemorialMinutes){
        moved = QZD.study.moveMemorialMinutes(id, m.subjectId) || 0;
      }
      QZD.stateIO.save();
      return { ok: true, memorial: m, movedMin: moved };
    },

    /* 手动办结（不再按目标时长自动办结） */
    finish: function(id, resultText){
      var m = find(id);
      if(!m) return { ok: false, error: '奏折不存在' };
      if(m.status === 'banjie') return { ok: false, error: '奏折已办结' };
      if(QZD.pomodoro && QZD.pomodoro.isActive() && QZD.pomodoro.boundId() === m.id){
        return { ok: false, error: '正在批阅此折，请先结束专注' };
      }
      m.status = 'banjie';
      m.finishedAt = Date.now();
      m.updatedAt = m.finishedAt;
      /* 12-03 封稿：把这一版的开始/封稿时刻、专注分钟、成果记成版本。
         resultText 由调用方（办结弹窗）传入，缺省用标题。 */
      if(QZD.versions && QZD.versions.seal){
        try { QZD.versions.seal(m, resultText); } catch(e){}
      }
      this.flash.id = m.id;
      this.flash.until = m.finishedAt + 1500;
      QZD.stateIO.pushLog('memorial', '奏折办结：' + m.title + ' · 累计专注 ' +
        Math.round(m.focusMin || 0) + ' 分 / ' + (m.sessions || 0) + ' 次');
      /* 12-07 办结联动（原写在 tick.js 的 finishedMemorial 死分支里，从未触发，
         现移到唯一办结入口，手动办结/收工自动办结都走这里）：
         F1 国势回补 + 知音"嫌烦"清零 + 帝王线剧情入口 + 提示音。 */
      if(QZD.ui && QZD.ui.beat && QZD.ui.beat.cue){ try { QZD.ui.beat.cue('memorial'); } catch(e){} }
      if(QZD.dynasty && QZD.dynasty.onMemorialDone){ try { QZD.dynasty.onMemorialDone(); } catch(e){} }
      if(QZD.nudge && QZD.nudge.onMemorialDone){ try { QZD.nudge.onMemorialDone(); } catch(e){} }
      if(QZD.emperorStory)
        QZD.emperorStory.onEvent('memorial', { memorialId: m.id });
      /* 11-29 超额判定入口 B：办结后若当日≥8h 且奏折全清 → 判超额。
         与收工入口共用 study.checkOvertime（内部 6h 窗口去重），不会重复发。 */
      var overtimeBonus = null;
      if(QZD.study && QZD.study.checkOvertime){
        var ot = QZD.study.checkOvertime();
        if(ot && ot.ok && ot.reward){
          QZD.resources.add(ot.reward);
          overtimeBonus = ot.reward;
          var names = { qinZheng:'勤政', jinQian:'金钱', guoJin:'国力', shengWang:'声望' };
          var txt = Object.keys(ot.reward).map(function(k){ return (names[k]||k) + ' +' + ot.reward[k]; }).join(' · ');
          QZD.stateIO.pushLog('memorial', '超额完成 · 嘉赏 · ' + txt);
          try { QZD.ui.toast('超额完成 · ' + txt); } catch(e){}
        }
      }
      QZD.stateIO.save();
      return { ok: true, memorial: m, overtimeBonus: overtimeBonus };
    }
  };
})();
