/* MAWA HQ — المدير: شريط أوامر بالعربي المصري بيفهم الطلب وينفّذه على بيانات الشركة.
   كل حاجة محليّة: مفيش سيرفر ومفيش خدمة مدفوعة. */
(function () {
  'use strict';

  var LOG_KEY = 'mawa-hq-manager-log-v1';

  /* ================= تطبيع النص ================= */
  function norm(s) {
    var t = String(s == null ? '' : s);
    t = t.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
    t = t.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
         .replace(/\u0649/g, '\u064A')
         .replace(/\u0629/g, '\u0647')
         .replace(/\u0624/g, '\u0648')
         .replace(/\u0626/g, '\u064A');
    t = t.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); });
    t = t.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); });
    t = t.replace(/[^\p{L}\p{N}\s]/gu, ' ');
    return t.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function toks(s) { var n = norm(s); return n ? n.split(' ') : []; }

  function lev(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j += 1) prev[j] = j;
    for (i = 1; i <= m; i += 1) {
      cur[0] = i;
      for (j = 1; j <= n; j += 1) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      for (j = 0; j <= n; j += 1) prev[j] = cur[j];
    }
    return prev[n];
  }

  /* مقارنة كلمة بكلمة: بتقبل "ال" و"و" في الأول، والتصريفات القريبة، والغلطات البسيطة */
  var PREFIX_ONE = ['\u0648', '\u0641', '\u0628', '\u0644', '\u0643'];
  function tokEq(t, p) {
    if (t === p) return true;
    if (t.length > 2 && t.slice(0, 2) === '\u0627\u0644' && t.slice(2) === p) return true;
    if (t.length > p.length + 1 && PREFIX_ONE.indexOf(t.charAt(0)) >= 0 && t.slice(1) === p) return true;
    if (t.length > p.length + 2 && t.slice(0, 2) === '\u0628\u0627\u0644' && t.slice(3) === p) return true;
    if (p.length >= 3 && t.length > p.length && t.length - p.length <= 2 && t.indexOf(p) === 0) return true;
    if (p.length >= 5 && t.length >= 5 && t.charAt(0) === p.charAt(0) && lev(t, p) <= 1) return true;
    return false;
  }

  function hit(text, phrase) {
    var p = norm(phrase);
    if (!p) return false;
    var pw = p.split(' '), tw = text.split(' '), i, j;
    if (pw.length === 1) {
      for (i = 0; i < tw.length; i += 1) if (tokEq(tw[i], pw[0])) return true;
      return false;
    }
    for (i = 0; i + pw.length <= tw.length; i += 1) {
      var ok = true;
      for (j = 0; j < pw.length; j += 1) { if (!tokEq(tw[i + j], pw[j])) { ok = false; break; } }
      if (ok) return true;
    }
    return false;
  }

  function anyHit(text, list) {
    for (var i = 0; i < list.length; i += 1) if (hit(text, list[i])) return list[i];
    return '';
  }

  /* ================= كلمات الأوامر ================= */
  var V = {
    hire: ['وظف', 'اوظف', 'عين', 'اتعين', 'اتوظف', 'وظفلي', 'عينلي', 'اجيب موظف', 'موظف جديد', 'موظف جديده',
           'اضف موظف', 'ضيف موظف', 'جيب موظف', 'هات موظف', 'ابعت موظف', 'نزل موظف', 'ضم موظف', 'شغل حد', 'hire', 'توظيف'],
    fire: ['شيل', 'اطرد', 'فصل', 'امشي', 'اخرج', 'استغني عن', 'اقصي', 'شيله'],
    done: ['خلص', 'خلصت', 'خلصها', 'اقفل', 'اقفلها', 'انهي', 'انهيتها', 'تمت', 'اتمت', 'مكتمله', 'خليها مكتمله',
           'خلي مهمه مكتمله', 'done', 'قفل مهمه', 'علّم مهمه'],
    task: ['مهمه', 'مهمه جديده', 'كلف', 'كلفه', 'اسند', 'اسندله', 'اطلب من', 'خليه يعمل', 'خليها تعمل',
           'عايزه يعمل', 'نفذ', 'ضيف مهمه', 'اضف مهمه', 'حدد مهمه', 'مطلوب من', 'كلفلي'],
    move: ['انقل', 'انقله', 'انقلها', 'نقله', 'غير قسم', 'غير القسم', 'حوله', 'حط في', 'ينتقل', 'قسمه', 'انقلي'],
    meeting: ['اجتماع', 'ميتنج', 'ميتينج', 'اجتمع', 'نادي', 'استدعي', 'meeting', 'اجتماع طارئ'],
    post: ['فكره', 'فكره جديده', 'بوست', 'منشور', 'انشر', 'بوست جديد', 'ايديا', 'سوشيال', 'post'],
    doc: ['وثيقه', 'وثيقه جديده', 'مستند', 'document', 'ضيف ملف', 'اضف ملف', 'ارفع ملف', 'مكتب الوثائق', 'ضيف وثيقه', 'اضف وثيقه'],
    call: ['اتصل', 'مكالمه', 'رن', 'call', 'كلم', 'اتكلم مع', 'اتصل ب'],
    status: ['كام موظف', 'مين في الشركه', 'الوضع ايه', 'ايه الاخبار', 'احصائيات', 'ملخص الشركه',
             'مين شغال', 'قولي الاخبار', 'الشركه فيها ايه', 'تقرير سريع', 'فين الشغل'],
    help: ['بتعرف تعمل ايه', 'تقدر تعمل ايه', 'مساعده', 'help', 'تعمل ايه'],
    chat: ['كلم المدير', 'اتكلم معاك', 'عايز اكلمك', 'انت مين', 'مين معايا']
  };

  var ROLE_WORDS = ['كاتب', 'كاتبه', 'محتوي', 'مسؤول', 'مسوول', 'مسئول', 'مدير', 'محلل', 'محلله', 'مصمم', 'مصممه',
    'مطور', 'مبرمج', 'محاسب', 'منسق', 'منسقه', 'مسوق', 'تسويق', 'مبيعات', 'سوشيال', 'خدمه', 'عملاء', 'باحث', 'باحثه',
    'مهندس', 'دعم', 'اداري', 'سكرتير', 'موارد', 'بشريه', 'منتج', 'انتاج', 'جوده', 'مشرف', 'مشرفه', 'مستشار',
    'متدرب', 'فني', 'مراجع', 'محرر', 'مصور', 'مونتاج', 'جرافيك', 'علاقات', 'تطوير', 'بيانات', 'ماليه', 'حسابات',
    'لوجستيك', 'مخازن', 'امن', 'سيبراني', 'بزنس', 'بيزنس', 'تنفيذي', 'تشغيل', 'عمليات', 'ابحاث', 'تقارير'];

  var FILLER = ['حد', 'جديد', 'جديده', 'اسمه', 'اسمها', 'باسم', 'لي', 'لنا', 'علي', 'ان', 'انه', 'انها', 'يكون',
    'عشان', 'من', 'في', 'عايز', 'عاوز', 'محتاج', 'عندي', 'كمان', 'دلوقتي', 'يا', 'لو', 'سمحت', 'ممكن', 'و',
    'يعمل', 'تعمل', 'ينفذ', 'بتنفيذ', 'يقوم', 'خليه', 'خلي', 'مهمه', 'جديدا', 'بس', 'بقي',
    'موظف', 'كموظف', 'كوظيفه', 'وظيفته', 'وظيفتها', 'بصفه', 'دوره', 'دورها', 'رول', 'يبقي'];

  function isFiller(t) {
    for (var i = 0; i < FILLER.length; i += 1) if (tokEq(t, FILLER[i])) return true;
    return false;
  }
  function isRoleWord(t) {
    for (var i = 0; i < ROLE_WORDS.length; i += 1) if (tokEq(t, ROLE_WORDS[i])) return true;
    return false;
  }

  /* ================= مطابقة الموظفين ================= */
  function findAgents(text, state) {
    var out = [];
    // الكلام المصري بيلزّق حروف الجر بالاسم (لسارة، وبسارة، وسارة) — بنطابق الاتنين
    var plain = String(text || '').split(' ').map(function (w) { return stripPrefix(w); }).join(' ');
    (state.agents || []).forEach(function (a) {
      var nameT = toks(a.name), matched = 0, first = false, i;
      for (i = 0; i < nameT.length; i += 1) {
        if (hit(text, nameT[i]) || hit(plain, nameT[i])) { matched += 1; if (i === 0) first = true; }
      }
      var score = 0;
      if (hit(text, a.name) || hit(plain, a.name)) score = 10;
      else if (first) score = 6;
      else if (matched > 0) score = 3;
      if (!score && a.role && hit(text, a.role)) score = 2;
      if (score) out.push({ agent: a, score: score });
    });
    out.sort(function (x, y) { return y.score - x.score; });
    return out;
  }

  function managerAgent(state) {
    return (state.agents || []).filter(function (a) { return a.manager; })[0] || null;
  }

  /* ================= تقسيم الكلام لكلمات (بنحتفظ بالشكل الأصلي للعرض) ================= */
  function words(s) {
    var raw = String(s == null ? '' : s)
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    return raw.map(function (w) { return { raw: w, n: norm(w) }; });
  }
  function nText(W) { return W.map(function (w) { return w.n; }).join(' '); }
  function span(W, a, b) { return W.slice(a, b).map(function (w) { return w.raw; }).join(' ').trim(); }

  function findPhrase(W, phrase) {
    var pw = toks(phrase), i, j;
    for (i = 0; i + pw.length <= W.length; i += 1) {
      var ok = true;
      for (j = 0; j < pw.length; j += 1) { if (!tokEq(W[i + j].n, pw[j])) { ok = false; break; } }
      if (ok) return { start: i, end: i + pw.length };
    }
    return null;
  }
  function firstPhrase(W, list) {
    var best = null;
    list.forEach(function (p) {
      var f = findPhrase(W, p);
      if (f && (!best || f.start < best.start)) best = f;
    });
    return best;
  }
  function firstRoleIndex(W, from) {
    for (var i = from; i < W.length; i += 1) if (isRoleWord(W[i].n)) return i;
    return -1;
  }
  function extractDept(W) {
    for (var i = 0; i < W.length; i += 1) {
      if (isDeptWord(W[i].n)) {
        var out = [], j;
        for (j = i + 1; j < W.length && out.length < 2; j += 1) {
          if (isFiller(W[j].n) || isDeptWord(W[j].n)) break;
          out.push(W[j]);
        }
        if (out.length) {
          return { name: 'قسم ' + out.map(function (w) { return w.raw; }).join(' '), start: i, end: i + 1 + out.length };
        }
      }
    }
    return null;
  }
  function extractDeptAfter(W, mark) {
    for (var i = 0; i < W.length - 1; i += 1) {
      if (tokEq(W[i].n, mark)) {
        var out = [], j;
        for (j = i + 1; j < W.length && out.length < 3; j += 1) {
          if (isFiller(W[j].n) || isDeptWord(W[j].n)) continue;
          if (isRoleWord(W[j].n) && out.length) break;
          out.push(W[j]);
        }
        if (out.length) return 'قسم ' + out.map(function (w) { return w.raw; }).join(' ');
      }
    }
    return '';
  }

  var DEPT_BY_ROLE = [
    [['محتوي', 'كاتب', 'كاتبه', 'محرر', 'سوشيال', 'مصور', 'مونتاج', 'جرافيك', 'بوست'], 'قسم المحتوى'],
    [['محلل', 'محلله', 'بيانات', 'تقارير', 'ارقام'], 'قسم التقارير'],
    [['اجتماع', 'منسق', 'منسقه', 'اجنده'], 'قسم الاجتماعات'],
    [['مهمه', 'مهام', 'متابعه'], 'قسم المهام'],
    [['تسويق', 'مسوق', 'مبيعات', 'علاقات', 'بزنس', 'بيزنس'], 'قسم التسويق'],
    [['مطور', 'مبرمج', 'مهندس', 'تقني', 'تقنيه'], 'قسم التقنية'],
    [['محاسب', 'مالي', 'ماليه', 'حسابات'], 'قسم المالية'],
    [['دعم', 'عملاء', 'خدمه'], 'قسم خدمة العملاء'],
    [['موارد', 'بشريه', 'توظيف', 'hr'], 'قسم الموارد البشرية'],
    [['تشغيل', 'عمليات', 'لوجستيك', 'مخازن'], 'قسم العمليات'],
    [['انتاج', 'منتج', 'جوده'], 'قسم الإنتاج']
  ];
  function deptFromRole(role) {
    var r = norm(role || '');
    if (!r) return '';
    for (var i = 0; i < DEPT_BY_ROLE.length; i += 1) {
      for (var j = 0; j < DEPT_BY_ROLE[i][0].length; j += 1) {
        if (r.indexOf(norm(DEPT_BY_ROLE[i][0][j])) >= 0) return DEPT_BY_ROLE[i][1];
      }
    }
    return '';
  }

  function dropFillers(W, extra) {
    return W.filter(function (w) {
      if (isFiller(w.n)) return false;
      for (var i = 0; i < (extra || []).length; i += 1) if (tokEq(w.n, norm(extra[i]))) return false;
      return true;
    });
  }
  function dropAgentWords(W, agent) {
    if (!agent) return W;
    var nameT = toks(agent.name);
    return W.filter(function (w) {
      for (var i = 0; i < nameT.length; i += 1) if (tokEq(w.n, nameT[i])) return false;
      return true;
    });
  }
  function afterMarker(W, markers) {
    for (var i = 0; i < W.length; i += 1) {
      for (var j = 0; j < markers.length; j += 1) {
        if (tokEq(W[i].n, norm(markers[j]))) {
          return span(W, i + 1, W.length).replace(/^[\s,.:;-]+/, '');
        }
      }
    }
    return '';
  }

  function stripPrefix(n) {
    var pre = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك'];
    for (var i = 0; i < pre.length; i += 1) {
      if (n.length > pre[i].length + 1 && n.indexOf(pre[i]) === 0) return n.slice(pre[i].length);
    }
    return n;
  }
  function isDeptWord(n) { return stripPrefix(n) === 'قسم'; }

  function stripWords(W, lists) {
    var keys = [];
    (lists || []).forEach(function (l) {
      (l || []).forEach(function (p) { toks(p).forEach(function (t) { keys.push(t); }); });
    });
    return W.filter(function (w) {
      if (isFiller(w.n)) return false;
      for (var i = 0; i < keys.length; i += 1) if (tokEq(w.n, keys[i])) return false;
      return true;
    });
  }
  function cleanTitle(s) {
    return String(s || '').replace(/^(?:ب|ل|ك|في|علي|ان|انه)\s+/g, '').replace(/\s+(?:بس|بقي|كده)$/g, '').trim();
  }

  /* ---------- وظّف ---------- */
  function parseHire(W, N) {
    var trig = firstPhrase(W, V.hire);
    var rest = trig ? W.slice(trig.end) : W;
    var deptInfo = extractDept(rest) || extractDept(W);
    var i, role = '', roleIdx = -1;
    var markers = ['وظيفته', 'وظيفتها', 'وظيفه', 'بصفه', 'دوره', 'دورها', 'رول', 'كوظيفه', 'كمهنه'];
    for (i = 0; i < rest.length && roleIdx < 0; i += 1) {
      for (var j = 0; j < markers.length; j += 1) if (tokEq(rest[i].n, norm(markers[j]))) { roleIdx = i + 1; break; }
    }
    if (roleIdx < 0) {
      for (i = 0; i < rest.length; i += 1) {
        var n = rest[i].n;
        if (n.length > 3 && n.charAt(0) === '\u0643' && isRoleWord(n.slice(1))) { roleIdx = i; role = rest[i].raw.slice(1); break; }
      }
      if (roleIdx >= 0) role = (role + ' ' + span(rest, roleIdx + 1, rest.length)).trim();
    }
    if (!role) {
      var ri = firstRoleIndex(rest, 0);
      if (ri >= 0) { roleIdx = ri; role = span(rest, ri, rest.length); }
    }
    var nameEnd = roleIdx >= 0 ? roleIdx : rest.length;
    var nameWords = [];
    for (i = 0; i < nameEnd; i += 1) {
      if (deptInfo && i >= deptInfo.start && i < deptInfo.end) continue;
      if (isFiller(rest[i].n) || isDeptWord(rest[i].n)) continue;
      nameWords.push(rest[i].raw);
    }
    var name = nameWords.join(' ').trim();
    var dept = (deptInfo && deptInfo.name) || '';
    var slots = { name: name, role: cleanTitle(role), dept: dept || deptFromRole(role) };
    if (!slots.name) return { intent: 'hire', slots: slots, missing: 'name', question: 'أوظّف مين؟ اكتب اسمه.' };
    if (!slots.role) return { intent: 'hire', slots: slots, missing: 'role', question: 'أوظّف ' + slots.name + ' على إيه؟ يعني دوره إيه؟' };
    return { intent: 'hire', slots: slots };
  }

  /* ---------- مهمة ---------- */
  function parseTask(W, N, state) {
    var found = findAgents(N, state);
    var agent = found[0] ? found[0].agent : null;
    var rest = stripWords(dropAgentWords(W, agent), [V.task, V.meeting, ['مهمه'], ['بمهمه'], ['جديده'], ['مطلوب'], ['اطلب']]);
    var title = cleanTitle(span(rest, 0, rest.length));
    var slots = { agentId: agent ? agent.id : '', agentName: agent ? agent.name : '', title: title };
    if (!slots.title) return { intent: 'task', slots: slots, missing: 'title', question: 'المهمة إيه؟ اكتب المطلوب بالظبط.' };
    if (!slots.agentId) return { intent: 'task', slots: slots, missing: 'agent', question: 'أسند «' + slots.title + '» لمين؟' };
    return { intent: 'task', slots: slots };
  }

  /* ---------- خلّص مهمة ---------- */
  function parseDone(W, N, state) {
    var open = (state.tasks || []).filter(function (t) { return t.status !== 'done'; });
    var found = findAgents(N, state);
    var agent = found[0] ? found[0].agent : null;
    var pool = agent ? open.filter(function (t) { return t.agentId === agent.id; }) : open;
    var rest = stripWords(dropAgentWords(W, agent), [V.done, ['مهمه'], ['بتاعه'], ['بتاع'], ['اللي']]);
    var qw = rest.map(function (w) { return w.n; });
    var scored = pool.map(function (t) {
      var tt = toks(t.title), hits = 0;
      tt.forEach(function (x) {
        for (var i = 0; i < qw.length; i += 1) if (tokEq(qw[i], x)) { hits += 1; break; }
      });
      return { task: t, hits: hits, ratio: tt.length ? hits / tt.length : 0 };
    }).filter(function (x) { return x.hits > 0; }).sort(function (a, b) { return b.hits - a.hits || b.ratio - a.ratio; });
    if (scored.length === 1) return { intent: 'done', slots: { taskId: scored[0].task.id, title: scored[0].task.title } };
    if (scored.length > 1 && scored[0].hits > scored[1].hits) return { intent: 'done', slots: { taskId: scored[0].task.id, title: scored[0].task.title } };
    if (!scored.length && pool.length === 1) return { intent: 'done', slots: { taskId: pool[0].id, title: pool[0].title } };
    if (!pool.length) return { intent: 'done', slots: {}, say: 'مفيش مهام مفتوحة' + (agent ? ' عند ' + agent.name : '') + ' أقفلها.' };
    var opts = (scored.length ? scored.map(function (x) { return x.task; }) : pool).slice(0, 4);
    return {
      intent: 'done', slots: { options: opts.map(function (t) { return t.id; }) }, missing: 'which',
      question: 'أقفل أنهي مهمة؟ ' + opts.map(function (t, i) { return (i + 1) + ') ' + t.title; }).join(' · ')
    };
  }

  /* ---------- نقل قسم ---------- */
  function parseMove(W, N, state) {
    var found = findAgents(N, state);
    var agent = found[0] ? found[0].agent : null;
    var dept = '';
    var d1 = extractDept(W);
    if (d1) dept = d1.name;
    if (!dept) dept = extractDeptAfter(W, 'الي') || extractDeptAfter(W, 'ل') || extractDeptAfter(W, 'في');
    var slots = { agentId: agent ? agent.id : '', agentName: agent ? agent.name : '', dept: dept };
    if (!agent) return { intent: 'move', slots: slots, missing: 'agent', question: 'أنقل مين؟' };
    if (!dept) return { intent: 'move', slots: slots, missing: 'dept', question: 'أنقل ' + agent.name + ' لقسم إيه؟' };
    return { intent: 'move', slots: slots };
  }

  /* ---------- اجتماع ---------- */
  function parseMeeting(W, N, state) {
    var found = findAgents(N, state).filter(function (x) { return !x.agent.manager; });
    var ids = found.map(function (x) { return x.agent.id; });
    var topic = afterMarker(W, ['عن', 'بخصوص', 'حول', 'موضوع', 'عشان', 'بشان']);
    if (!topic) {
      var rest = stripWords(dropAgentWords(W, found[0] ? found[0].agent : null), [V.meeting, ['اجتماع'], ['ميتنج']]);
      topic = cleanTitle(span(rest, 0, rest.length));
    }
    var slots = { topic: cleanTitle(topic), agentIds: ids, everyone: !ids.length };
    if (!slots.topic) return { intent: 'meeting', slots: slots, missing: 'topic', question: 'الاجتماع عن إيه؟' };
    return { intent: 'meeting', slots: slots };
  }

  /* ---------- بوست ---------- */
  var PLATFORMS = [['facebook', ['فيسبوك', 'فيس', 'فيسبوك']], ['tiktok', ['تيك توك', 'تيكتوك', 'تيك']],
    ['instagram', ['انستجرام', 'انستا', 'انستقرام']], ['youtube', ['يوتيوب', 'يوتيوب']]];
  function parsePost(W, N, state) {
    var platform = 'facebook';
    PLATFORMS.forEach(function (p) { if (anyHit(N, p[1])) platform = p[0]; });
    var title = afterMarker(W, ['عن', 'بخصوص', 'حول', 'موضوع']);
    if (!title) {
      var rest = stripWords(W, [V.post, ['بوست'], ['فكره'], ['جديده'], ['منشور'], ['انشر']]);
      title = cleanTitle(span(rest, 0, rest.length));
    }
    var slots = { title: cleanTitle(title), platform: platform };
    if (!slots.title) return { intent: 'post', slots: slots, missing: 'title', question: 'الفكرة عن إيه؟' };
    return { intent: 'post', slots: slots };
  }

  /* ---------- وثيقة ---------- */
  function parseDoc(W, N) {
    var type = 'أخرى';
    if (anyHit(N, ['عقد', 'اتفاقيه'])) type = 'عقد';
    else if (anyHit(N, ['تقرير'])) type = 'تقرير';
    else if (anyHit(N, ['قالب'])) type = 'قالب';
    else if (anyHit(N, ['سياسه'])) type = 'سياسة';
    var title = afterMarker(W, ['باسم', 'اسمها', 'اسمه', 'عن', 'بخصوص']);
    if (!title) {
      var rest = stripWords(W, [V.doc, ['وثيقه'], ['مستند'], ['ملف'], ['جديده'], ['باسم']]);
      title = cleanTitle(span(rest, 0, rest.length));
    }
    var slots = { title: cleanTitle(title), type: type };
    if (!slots.title) return { intent: 'doc', slots: slots, missing: 'title', question: 'الوثيقة اسمها إيه؟' };
    return { intent: 'doc', slots: slots };
  }

  /* ---------- مكالمة ---------- */
  function parseCall(W, N, state) {
    var found = findAgents(N, state);
    var agent = found[0] ? found[0].agent : null;
    var party = afterMarker(W, ['مع', 'بخصوص', 'ل']);
    var topic = afterMarker(W, ['بخصوص', 'عن', 'حول']);
    var dur = 10;
    for (var i = 0; i < W.length; i += 1) {
      if (/^\d{1,3}$/.test(W[i].n) && i + 1 < W.length && hit(W[i + 1].n, 'دقيق')) { dur = Number(W[i].n); break; }
    }
    if (!topic) {
      var rest = stripWords(dropAgentWords(W, agent), [V.call, ['مكالمه'], ['اتصل']]);
      topic = cleanTitle(span(rest, 0, rest.length));
    }
    var slots = { agentId: agent ? agent.id : '', agentName: agent ? agent.name : '', topic: cleanTitle(topic), party: cleanTitle(party), durationMin: dur };
    if (!agent) return { intent: 'call', slots: slots, missing: 'agent', question: 'أسجّل مكالمة لمين من الفريق؟' };
    if (!slots.topic) return { intent: 'call', slots: slots, missing: 'topic', question: 'المكالمة عن إيه؟' };
    return { intent: 'call', slots: slots };
  }

  /* ---------- شيل موظف ---------- */
  function parseFire(W, N, state) {
    var found = findAgents(N, state).filter(function (x) { return !x.agent.manager; });
    var agent = found[0] ? found[0].agent : null;
    if (!agent) return { intent: 'fire', slots: {}, missing: 'agent', question: 'أشيل مين من الشركة؟' };
    return { intent: 'fire', slots: { agentId: agent.id, agentName: agent.name }, needConfirm: true };
  }

  /* ---------- ملخص الشركة ---------- */
  function parseStatus(state) {
    var a = state.agents || [], t = state.tasks || [], m = state.meetings || [];
    var open = t.filter(function (x) { return x.status !== 'done'; }).length;
    var mgr = managerAgent(state);
    var busiest = a.map(function (x) {
      return { n: x.name, c: t.filter(function (k) { return k.agentId === x.id && k.status !== 'done'; }).length };
    }).sort(function (x, y) { return y.c - x.c; })[0];
    return {
      intent: 'status', slots: {},
      say: 'الشركة فيها **' + a.length + ' موظفين** (أنا ' + (mgr ? mgr.name : 'المدير') + ' مديرهم). ' +
        'المهام المفتوحة **' + open + '** من ' + t.length + '، والتقارير ' + (state.reports || []).length + '. ' +
        (m ? 'آخر اجتماع: «' + (m[0].topic || '—') + '». ' : '') +
        (busiest && busiest.c ? 'أكتر واحد مشغول: **' + busiest.n + '** بـ' + busiest.c + ' مهمة.' : 'كل الموظفين فاضيين دلوقتي.')
    };
  }

  /* ================= الموزّع: من الكلام للنية ================= */
  function parse(input, state) {
    var W = words(input), N = nText(W);
    if (!N) return null;
    var agents = findAgents(N, state);
    var hasAgent = agents.length > 0;
    var mgr = managerAgent(state);

    if (anyHit(N, V.chat) || (hit(N, 'المدير') && anyHit(N, ['كلم', 'اتكلم', 'اقعد', 'افتح']))) {
      return { intent: 'chat', slots: {}, say: 'أنا معاك. اطلب أي حاجة وأنا أنفّذها على طول.' };
    }
    if (anyHit(N, V.help)) return { intent: 'help', slots: {} };
    if (hit(N, 'السلام عليكم') || hit(N, 'ازيك') || hit(N, 'عامل ايه') || hit(N, 'صباح الخير')) {
      return { intent: 'chat', slots: {}, say: 'أهلاً يا فندم. أنا ' + (mgr ? mgr.name : 'المدير') + '، مدير الشركة. اطلب وأنا أنفّذ.' };
    }
    if (hit(N, 'شكرا') || hit(N, 'تسلم') || hit(N, 'متشكر')) return { intent: 'chat', slots: {}, say: 'العفو. تحت أمرك.' };

    if (anyHit(N, V.fire) && (hasAgent || hit(N, 'موظف'))) return parseFire(W, N, state);
    if (anyHit(N, V.done) && (hit(N, 'مهمه') || hasAgent)) return parseDone(W, N, state);
    if (anyHit(N, V.hire) || (hit(N, 'موظف') && anyHit(N, ['عايز', 'عاوز', 'محتاج', 'جيب', 'عين']))) return parseHire(W, N);
    if (anyHit(N, V.move)) return parseMove(W, N, state);
    if (anyHit(N, V.meeting)) return parseMeeting(W, N, state);
    if (anyHit(N, V.doc)) return parseDoc(W, N);
    if (anyHit(N, V.post) && !hit(N, 'مهمه')) return parsePost(W, N, state);
    if (anyHit(N, V.call) && (hasAgent || hit(N, 'مكالمه') || hit(N, 'اتصل'))) return parseCall(W, N, state);
    if (anyHit(N, V.task)) return parseTask(W, N, state);
    if (anyHit(N, V.status)) return parseStatus(state);
    return { intent: 'unknown', slots: {} };
  }

  /* ================= التنفيذ ================= */
  function ctx() { return window.MawaCtx; }

  async function afterChange() {
    var c = ctx();
    await c.refresh();
    if (c.officeRefresh) c.officeRefresh();
  }

  function num(n) { return String(n); }

  async function run(plan) {
    var api = ctx().api;
    var st = ctx().getState();
    var s = plan.slots || {};

    if (plan.intent === 'hire') {
      var res = await api('/agents', {
        method: 'POST',
        body: JSON.stringify({ name: s.name, role: s.role, dept: s.dept || 'قسم عام', instructions: '' })
      });
      await afterChange();
      var who = res.agent;
      var total = (ctx().getState().agents || []).length;
      return {
        say: 'تمام، **' + who.name + '** معانا من دلوقتي: ' + who.role + ' في ' + who.dept + '. ' +
          'باب الاستقبال فتح و**' + who.name + '** في المقر على مكتب جديد — الشركة بقت ' + total + ' موظف.',
        actions: [{ label: 'شوفه في المكتب', act: 'focus', arg: who.id }]
      };
    }

    if (plan.intent === 'task') {
      var tr = await api('/tasks', { method: 'POST', body: JSON.stringify({ title: s.title, agentId: s.agentId, detail: '' }) });
      await afterChange();
      return {
        say: 'أسندت لـ**' + s.agentName + '** مهمة: «' + tr.task.title + '». ظاهرة في قسم المهام وعلى بطاقته في المكتب.',
        actions: [{ label: 'افتح المهام', act: 'view', arg: 'tasks' }, { label: 'شوفه', act: 'focus', arg: s.agentId }]
      };
    }

    if (plan.intent === 'done') {
      await api('/tasks/' + s.taskId, { method: 'PATCH', body: JSON.stringify({ status: 'done' }) });
      await afterChange();
      return { say: 'قفلت مهمة «' + s.title + '» وخلّيتها مكتملة.', actions: [{ label: 'افتح المهام', act: 'view', arg: 'tasks' }] };
    }

    if (plan.intent === 'move') {
      var before = (st.agents.filter(function (a) { return a.id === s.agentId; })[0] || {}).dept || '';
      await api('/agents/' + s.agentId, { method: 'PATCH', body: JSON.stringify({ dept: s.dept }) });
      await afterChange();
      return {
        say: 'نقلت **' + s.agentName + '** ' + (before ? 'من ' + before + ' ' : '') + 'لـ' + s.dept + '. لونه في المكتب اتغيّر على طول.',
        actions: [{ label: 'شوفه في المكتب', act: 'focus', arg: s.agentId }]
      };
    }

    if (plan.intent === 'meeting') {
      var ids = s.agentIds && s.agentIds.length ? s.agentIds : (st.agents || []).filter(function (a) { return !a.manager; }).map(function (a) { return a.id; });
      await api('/meetings', { method: 'POST', body: JSON.stringify({ topic: s.topic, agentIds: ids }) });
      await afterChange();
      return {
        say: 'بدأت اجتماع عن «' + s.topic + '» مع ' + ids.length + ' من الفريق. بيتكلموا دلوقتي، والملخص هيظهر في قسم الاجتماعات.',
        actions: [{ label: 'افتح الاجتماع', act: 'view', arg: 'meetings' }]
      };
    }

    if (plan.intent === 'post') {
      var pr = await api('/posts', { method: 'POST', body: JSON.stringify({ title: s.title, platform: s.platform, status: 'idea', body: '' }) });
      await afterChange();
      var pl = { facebook: 'فيسبوك', tiktok: 'تيك توك', instagram: 'إنستجرام', youtube: 'يوتيوب' }[s.platform] || s.platform;
      return {
        say: 'كتبت فكرة بوست على ' + pl + ': «' + pr.item.title + '». موجودة في استوديو السوشيال كمسودة، وتقدر تنقلها لـمكتوب أو جاهز.',
        actions: [{ label: 'افتح الاستوديو', act: 'view', arg: 'social' }]
      };
    }

    if (plan.intent === 'doc') {
      await api('/docs', { method: 'POST', body: JSON.stringify({ title: s.title, type: s.type, dept: '', owner: '', link: '', notes: '' }) });
      await afterChange();
      return { say: 'ضفت وثيقة «' + s.title + '» نوعها ' + s.type + ' في مكتب الوثائق.', actions: [{ label: 'افتح الوثائق', act: 'view', arg: 'docs' }] };
    }

    if (plan.intent === 'call') {
      await api('/calls', {
        method: 'POST',
        body: JSON.stringify({ topic: s.topic, agentId: s.agentId, party: s.party || '', durationMin: s.durationMin || 10, outcome: '', at: new Date().toISOString() })
      });
      await afterChange();
      return {
        say: 'سجّلت مكالمة لـ**' + s.agentName + '**' + (s.party ? ' مع «' + s.party + '»' : '') + ' عن «' + s.topic + '» — ' + (s.durationMin || 10) + ' دقيقة.',
        actions: [{ label: 'افتح المكالمات', act: 'view', arg: 'calls' }]
      };
    }

    if (plan.intent === 'fire') {
      await api('/agents/' + s.agentId, { method: 'DELETE' });
      await afterChange();
      return { say: '**' + s.agentName + '** مش معانا خلاص، ومكانه في المقر فضل فاضي.', actions: [] };
    }

    return { say: plan.say || '', actions: [] };
  }

  /* ================= الطلبات الناقصة والتأكيد ================= */
  var pending = null;

  var CANCEL_WORDS = ['الغاء', 'بلاش', 'سيبه', 'مش عايز', 'لا شكرا', 'كمل بعدين', 'بطّل', 'بطل'];
  var YES_WORDS = ['اه', 'ايوه', 'ايوا', 'اكيد', 'نعم', 'ماشي', 'تمام', 'يلا', 'موافق', 'شيله', 'ايوه شيله'];

  function fillPending(text, state) {
    var W = words(text), N = nText(W);
    var p = pending, plan = p.plan, s = plan.slots;
    if (anyHit(N, CANCEL_WORDS)) { pending = null; return { intent: 'cancelled', say: 'تمام، لغيت الطلب.' }; }

    if (p.missing === 'confirm') {
      pending = null;
      if (anyHit(N, YES_WORDS)) { plan.needConfirm = false; return plan; }
      return { intent: 'cancelled', say: 'ماشي، سيبتها زي ما هي.' };
    }

    var fresh = parse(text, state);
    if (fresh && fresh.intent !== 'unknown' && fresh.intent !== 'chat' && fresh.intent !== 'status' && fresh.intent !== 'help' && fresh.intent !== plan.intent) {
      pending = null;
      return fresh;
    }
    if (p.missing === 'name') {
      var nm = cleanTitle(span(stripWords(W, []), 0, W.length));
      if (!nm) return null;
      pending = null;
      if (s.role) return { intent: 'hire', slots: { name: nm, role: s.role, dept: s.dept || deptFromRole(s.role) } };
      return { intent: 'hire', slots: { name: nm, role: '', dept: s.dept || '' }, missing: 'role', question: 'أوظّف ' + nm + ' على إيه؟ يعني دوره إيه؟' };
    }
    if (p.missing === 'role') {
      var d = extractDept(W);
      var restW = d ? W.slice(0, d.start).concat(W.slice(d.end)) : W;
      var r = cleanTitle(span(stripWords(restW, [['وظيفه'], ['بصفه'], ['دوره'], ['دورها']]), 0, restW.length));
      if (!r) return null;
      pending = null;
      return { intent: 'hire', slots: { name: s.name, role: r, dept: (d && d.name) || s.dept || deptFromRole(r) } };
    }
    if (p.missing === 'agent') {
      var found = findAgents(N, state);
      if (!found.length) { pending = null; return { intent: 'cancelled', say: 'مش لاقي الموظف ده في الشركة. اكتب اسمه زي ما هو مكتوب في المكتب.' }; }
      pending = null;
      s.agentId = found[0].agent.id; s.agentName = found[0].agent.name;
      return { intent: plan.intent, slots: s };
    }
    if (p.missing === 'dept') {
      var dd = extractDept(W);
      var dn = dd ? dd.name : 'قسم ' + cleanTitle(span(stripWords(W, []), 0, W.length));
      if (!dn || dn === 'قسم ') return null;
      pending = null;
      s.dept = dn;
      return { intent: 'move', slots: s };
    }
    if (p.missing === 'topic' || p.missing === 'title') {
      var v = cleanTitle(text);
      if (!v) return null;
      pending = null;
      s[p.missing] = v;
      return { intent: plan.intent, slots: s };
    }
    if (p.missing === 'which') {
      var idx = -1, i;
      for (i = 0; i < W.length; i += 1) if (/^[1-9]$/.test(W[i].n)) { idx = Number(W[i].n) - 1; break; }
      var opts = s.options || [];
      var tasks = state.tasks || [];
      if (idx >= 0 && opts[idx]) {
        var t0 = tasks.filter(function (x) { return x.id === opts[idx]; })[0];
        pending = null;
        return { intent: 'done', slots: { taskId: opts[idx], title: t0 ? t0.title : '' } };
      }
      var best = null;
      opts.forEach(function (id) {
        var t = tasks.filter(function (x) { return x.id === id; })[0];
        if (!t) return;
        var tt = toks(t.title), hits = 0;
        tt.forEach(function (x) { for (var k = 0; k < W.length; k += 1) if (tokEq(W[k].n, x)) { hits += 1; break; } });
        if (hits && (!best || hits > best.hits)) best = { id: id, title: t.title, hits: hits };
      });
      if (best) { pending = null; return { intent: 'done', slots: { taskId: best.id, title: best.title } }; }
      return null;
    }
    pending = null;
    return null;
  }

  var HELP = 'أنا بفهم الطلبات دي: «وظّف سارة كاتبة محتوى» · «أسند لندى مهمة خطة الأسبوع» · ' +
    '«انقل خالد لقسم التقارير» · «اعمل اجتماع عن خطة الشهر» · «انشر فكرة عن العرض الجديد» · ' +
    '«ضيف وثيقة باسم عقد الشراكة» · «اقفل مهمة تحليل نتائج الشهر» · «سجّل مكالمة لسليم مع شركة النور عن التجديد» · ' +
    '«شيل يوسف من الشركة» · «كام موظف في الشركة».';

  var WELCOME = 'أنا المدير. اكتب طلبك بالكلام وأنا أنفّذه على الشركة على طول، والصفحات اليدوية كلها زي ما هي.';

  async function respond(text) {
    var state = ctx().getState();
    var plan = null;
    if (pending) plan = fillPending(text, state);
    if (!plan) plan = parse(text, state);
    if (!plan) return { say: 'اكتب طلبك الأول.' };
    if (plan.intent === 'cancelled') return { say: plan.say };
    if (plan.missing) {
      var tries = pending && pending.plan === plan && pending.tries ? pending.tries + 1 : 1;
      pending = { plan: plan, missing: plan.missing, tries: tries };
      if (tries > 2) {
        pending = null;
        return { say: 'مش هقدر أكمل من غير تفاصيل أوضح. اكتبها كاملة كده: «وظّف سارة عبد الله كاتبة محتوى».' };
      }
      return { say: plan.question };
    }
    if (plan.needConfirm) {
      pending = { plan: plan, missing: 'confirm', tries: 1 };
      return { say: 'متأكد إني أشيل **' + plan.slots.agentName + '** من الشركة؟ رد بـ«اه» أو «لا».' };
    }
    if (plan.intent === 'unknown') {
      pending = null;
      return { say: 'مش فاهم الطلب ده بالظبط. أقدر أوظّف، أسند مهمة، أنقل موظف قسم، أعمل اجتماع، أنشر فكرة، أضيف وثيقة، أقفل مهمة، أسجّل مكالمة، أو أقولك وضع الشركة.\nجرّب: «وظّف سارة كاتبة محتوى».' };
    }
    if (plan.intent === 'help') return { say: HELP };
    if (plan.intent === 'chat' || plan.intent === 'status') return { say: plan.say };
    pending = null;
    return await run(plan);
  }

  /* ================= الواجهة ================= */
  var log = [];
  var mode = 'chat';
  var curDept = '';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function bold(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function fmtDay(iso) {
    try { return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { return ''; }
  }
  function deptHex(dept) {
    var d = String(dept || '');
    if (d.indexOf('المدير') >= 0) return '#f4c33d';
    if (d.indexOf('المحتوى') >= 0) return '#6f8dff';
    if (d.indexOf('التسويق') >= 0) return '#f5a04a';
    if (d.indexOf('الاجتماعات') >= 0) return '#a98bff';
    if (d.indexOf('المهام') >= 0) return '#43d1a0';
    if (d.indexOf('التقارير') >= 0) return '#54c8f0';
    if (d.indexOf('الموارد') >= 0) return '#ff8fb1';
    if (d.indexOf('الإنتاج') >= 0) return '#63d9b4';
    return '#93a3c6';
  }
  var STATUS_AR = { todo: 'قيد الانتظار', review: 'مستني موافقة', doing: 'قيد التنفيذ', done: 'مكتمل' };

  function loadLog() {
    try { var raw = localStorage.getItem(LOG_KEY); if (raw) log = JSON.parse(raw) || []; } catch (e) { log = []; }
    if (!Array.isArray(log)) log = [];
  }
  function saveLog() {
    try { localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-40))); } catch (e) { /* تجاهل */ }
  }

  function renderLog() {
    var box = $('mgr-log');
    if (!box) return;
    box.innerHTML = log.map(function (m) {
      if (m.who === 'me') return '<div class="mgr-msg me"><div class="bub">' + esc(m.text) + '</div></div>';
      var acts = (m.actions || []).map(function (a) {
        return '<button type="button" class="mgr-act" data-mgr-act="' + esc(a.act) + '" data-mgr-arg="' + esc(a.arg || '') + '">' + esc(a.label) + '</button>';
      }).join('');
      return '<div class="mgr-msg bot"><div class="bub"><div class="who">المدير · ' + fmtTime(m.at) + '</div>' + bold(m.text) +
        (acts ? '<div class="mgr-acts">' + acts + '</div>' : '') + '</div></div>';
    }).join('');
    var body = $('panel-body');
    if (body) body.scrollTop = 0;
    var lg = $('mgr-log');
    if (lg) lg.scrollTop = lg.scrollHeight;
  }

  function push(who, text, actions) {
    log.push({ who: who, text: text, at: new Date().toISOString(), actions: actions || [] });
    if (log.length > 40) log = log.slice(-40);
    saveLog();
    renderLog();
  }

  function taskRow(t, st) {
    var ag = (st.agents || []).filter(function (a) { return a.id === t.agentId; })[0];
    var cls = t.status === 'done' ? 'done' : t.status === 'doing' ? 'doing' : '';
    return '<div class="p-row"><div><div class="t">' + esc(t.title) + '</div>' +
      '<div class="m">' + (ag ? esc(ag.name) : 'من غير موظف') + ' · ' + fmtDay(t.createdAt) + '</div></div>' +
      '<span class="p-badge ' + cls + '">' + (STATUS_AR[t.status] || t.status) + '</span></div>';
  }

  function renderLists() {
    var st = ctx().getState();
    var tasks = (st.tasks || []).slice();
    var docs = (st.docs || []).slice();
    if (mode === 'dept') {
      var ids = (st.agents || []).filter(function (a) { return a.dept === curDept; }).map(function (a) { return a.id; });
      tasks = tasks.filter(function (t) { return ids.indexOf(t.agentId) >= 0; });
      docs = docs.filter(function (d) { return d.dept === curDept; });
    } else {
      tasks = tasks.filter(function (t) { return t.status !== 'done'; })
        .concat(tasks.filter(function (t) { return t.status === 'done'; }));
    }
    var tbox = $('panel-tasks');
    if (tbox) tbox.innerHTML = tasks.length ? tasks.slice(0, 6).map(function (t) { return taskRow(t, st); }).join('')
      : '<div class="p-empty">مفيش مهام هنا لسه.</div>';
    var dbox = $('panel-docs');
    if (dbox) dbox.innerHTML = docs.length ? docs.slice(0, 4).map(function (d) {
      return '<div class="p-row"><div><div class="t">' + esc(d.title) + '</div><div class="m">' +
        (d.owner ? esc(d.owner) + ' · ' : '') + fmtDay(d.createdAt) + '</div></div>' +
        '<span class="p-badge">' + esc(d.type || 'ملف') + '</span></div>';
    }).join('') : '<div class="p-empty">مفيش تسليمات لسه.</div>';
  }

  function teamBox() {
    var b = $('panel-team');
    if (!b) {
      b = document.createElement('div');
      b.id = 'panel-team';
      b.className = 'panel-list';
      var body = $('panel-body');
      if (body) body.insertBefore(b, body.firstChild);
    }
    return b;
  }

  function renderTeam() {
    var box = teamBox();
    if (!box) return;
    if (mode !== 'dept') { box.innerHTML = ''; return; }
    var st = ctx().getState();
    var team = (st.agents || []).filter(function (a) { return a.dept === curDept; });
    box.innerHTML = '<div class="panel-sec">الفريق</div>' + (team.length ? team.map(function (a) {
      var t = (st.tasks || []).filter(function (k) { return k.agentId === a.id && k.status === 'doing'; })[0];
      var stt = a.status === 'meeting' ? 'في اجتماع' : a.status === 'offline' ? 'خارج الخدمة' : (t ? 'شغال' : 'متاح');
      var now = t ? ('شغال على: ' + t.title) : (a.duty || 'مفيش مهمة مفتوحة');
      return '<div class="p-team" data-team-agent="' + esc(a.id) + '">' +
        '<span class="p-av" style="background:' + deptHex(a.dept) + '">' + esc((a.name || '?').slice(0, 1)) + '</span>' +
        '<div class="p-info"><div class="nm">' + esc(a.name) + '</div><div class="rl">' + esc(a.role) + '</div>' +
        '<div class="tk">' + esc(now) + '</div></div>' +
        '<span class="st">' + esc(stt) + '</span></div>';
    }).join('') : '<div class="p-empty">مفيش حد في القسم ده.</div>');
  }

  function setMode(m, dept) {
    mode = m;
    curDept = dept || '';
    var panel = $('panel');
    if (panel) panel.setAttribute('data-mode', m);
    var title = $('panel-title'), sub = $('panel-sub');
    if (m === 'dept') {
      var st = ctx().getState();
      var n = (st.agents || []).filter(function (a) { return a.dept === curDept; }).length;
      var outs = (st.data && st.data.outlets) || [];
      var o = null;
      for (var oi = 0; oi < outs.length; oi += 1) if (outs[oi].name === curDept) o = outs[oi];
      var extra = '';
      if (o) {
        var vw = (o.views == null) ? '—' : String(o.views).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        extra = ' · ' + o.published + ' فيديو · ' + vw + ' مشاهدة' + (o.todayLabel ? ' · ' + o.todayLabel : '');
      }
      if (title) title.textContent = curDept || 'قسم';
      if (sub) sub.textContent = n + ' عضو' + extra + ' · اضغط على حد تكلمه';
      var sec = $('sec-tasks'); if (sec) sec.textContent = 'مهام القسم';
      var sec2 = $('sec-docs'); if (sec2) sec2.textContent = 'تسليمات القسم';
    } else {
      if (title) title.textContent = 'المدير — Instinct';
      if (sub) sub.textContent = 'اطلب أي حاجة بالكلام وأنا أنفّذها';
      var s1 = $('sec-tasks'); if (s1) s1.textContent = 'المهام';
      var s2 = $('sec-docs'); if (s2) s2.textContent = 'التسليمات';
    }
    renderTeam();
    renderLists();
  }

  function sync() {
    if (!window.MawaCtx) return;
    setMode(mode, curDept);
  }
  function showDept(d) {
    openPanel();
    setMode(d ? 'dept' : 'chat', d);
  }
  function currentDept() { return mode === 'dept' ? curDept : ''; }

  function openPanel() {
    var p = $('panel');
    if (p) p.hidden = false;
    var sc = $('panel-scrim');
    if (sc) sc.hidden = false;
    if (mode === 'chat') {
      var body = $('panel-body');
      if (body) body.scrollTop = 0;
      var lg2 = $('mgr-log');
      if (lg2) lg2.scrollTop = lg2.scrollHeight;
    }
  }
  function closePanel() {
    var p = $('panel'); if (p) p.hidden = true;
    var sc = $('panel-scrim'); if (sc) sc.hidden = true;
  }

  var busy = false;
  async function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true;
    var inp = $('mgr-text');
    if (inp) { inp.value = ''; inp.style.height = 'auto'; }
    if (mode === 'dept') setMode('chat', '');
    push('me', text);
    var reply;
    try {
      reply = await respond(text);
    } catch (err) {
      reply = { say: 'حصلت مشكلة وأنا بنفّذ: ' + ((err && err.message) || 'خطأ غير معروف') + '. مفيش حاجة اتغيّرت.', actions: [] };
    }
    push('mgr', reply.say || '', reply.actions || []);
    busy = false;
    if (window.MawaCtx && window.MawaCtx.paintHud) window.MawaCtx.paintHud();
  }

  function setupMic() {
    var btn = $('mgr-mic');
    if (!btn) return;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { btn.hidden = true; return; }
    btn.hidden = false;
    var rec = null, listening = false;
    btn.addEventListener('click', function () {
      if (listening) { try { rec.stop(); } catch (e) {} return; }
      try { rec = new SR(); } catch (e) { btn.hidden = true; return; }
      rec.lang = 'ar-EG';
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = function (ev) {
        var txt = '';
        for (var i = ev.resultIndex; i < ev.results.length; i += 1) txt += ev.results[i][0].transcript;
        var box = $('mgr-text');
        if (box) box.value = txt;
      };
      rec.onerror = function () { listening = false; btn.classList.remove('on'); };
      rec.onend = function () {
        listening = false;
        btn.classList.remove('on');
        var box = $('mgr-text');
        if (box && box.value.trim()) send(box.value);
      };
      listening = true;
      btn.classList.add('on');
      try { rec.start(); } catch (e) { listening = false; btn.classList.remove('on'); }
    });
  }

  function init() {
    var panel = $('panel');
    if (!panel) return;
    loadLog();
    if (!log.length) push('mgr', WELCOME);
    renderLog();
    sync();

    var form = $('mgr-form');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var box = $('mgr-text');
      send(box ? box.value : '');
    });

    var inp = $('mgr-text');
    if (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(inp.value); }
      });
      inp.addEventListener('input', function () {
        inp.style.height = 'auto';
        inp.style.height = Math.min(96, inp.scrollHeight) + 'px';
      });
    }

    document.addEventListener('click', function (e) {
      var act = e.target.closest('[data-mgr-act]');
      if (act) {
        e.preventDefault();
        var kind = act.getAttribute('data-mgr-act'), arg = act.getAttribute('data-mgr-arg');
        if (kind === 'view' && window.MawaCtx && window.MawaCtx.setView) window.MawaCtx.setView(arg);
        if (kind === 'focus' && window.MawaOffice) {
          if (window.MawaCtx && window.MawaCtx.setView) window.MawaCtx.setView('office');
          window.MawaOffice.focus(arg);
        }
        return;
      }
      var team = e.target.closest('[data-team-agent]');
      if (team) {
        e.preventDefault();
        if (window.MawaOffice) window.MawaOffice.focus(team.getAttribute('data-team-agent'));
        return;
      }
      if (e.target.closest('#panel-close') || e.target.closest('#panel-scrim')) { e.preventDefault(); closePanel(); }
    });

    setupMic();
  }

  window.MawaManager = {
    open: openPanel,
    close: closePanel,
    send: send,
    parse: parse,
    respond: respond,
    sync: sync,
    showDept: showDept,
    currentDept: currentDept,
    reset: function () { log = []; pending = null; saveLog(); push('mgr', WELCOME); }
  };

  function bootSheet() {
    try {
      if (window.matchMedia && window.matchMedia('(max-width: 860px) and (orientation: portrait)').matches) {
        var p = document.getElementById('panel');
        if (p) p.hidden = true;
        var sc = document.getElementById('panel-scrim');
        if (sc) sc.hidden = true;
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  bootSheet();
})();
