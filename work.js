/* MAWA HQ — الشغل اليومي: لوحة اليوم، تسليم المهام بين الأقسام، العملاء المحتملين،
   خريطة المقر 2D للموبايل والأجهزة الأبطأ، وتبديل وضع الصلاحيات.
   بيمتد على نفس الحالة المحفوظة في المتصفح (MawaLocal) ومش بيلمس السيرفر. */
(function () {
  'use strict';

  function ctx() { return window.MawaCtx; }
  function S() { return ctx().getState(); }
  function esc(s) { return ctx().esc(s); }
  function api(p, o) { return ctx().api(p, o); }
  function toast(m, e) { ctx().toast(m, e); }
  function refresh() { return ctx().refresh(); }
  function fmt(iso) { return ctx().fmtDate(iso); }

  var TASK_STATUS = { todo: 'جديدة', doing: 'قيد التنفيذ', review: 'بانتظار المراجعة', done: 'مكتملة' };
  var STAGE = { new: 'جديد', contacted: 'اتكلمنا', quote: 'عرض سعر', nego: 'مفاوضات', won: 'كسبنا', lost: 'خسرنا' };
  var STAGE_KEYS = ['new', 'contacted', 'quote', 'nego', 'won', 'lost'];
  var AVAIL = { available: 'متاح', busy: 'مشغول', meeting: 'في اجتماع', offline: 'بره الخدمة' };

  function todayISO() {
    var d = new Date();
    var m = ('0' + (d.getMonth() + 1)).slice(-2);
    var day = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function head(title, sub, actions) {
    return '<div class="page-head"><div><h2 class="page-title">' + esc(title) + '</h2>' +
      '<p class="page-sub">' + sub + '</p></div><div class="page-actions">' + (actions || '') + '</div></div>';
  }
  function agentOf(id) {
    return (S().agents || []).filter(function (a) { return a.id === id; })[0];
  }
  function personChip(a) {
    var st = AVAIL[a.status] || AVAIL.available;
    return '<button class="pchip" data-action="open-agent" data-id="' + a.id + '">' +
      '<i class="dot ' + (a.status === 'busy' ? 'busy' : a.status === 'meeting' ? 'meeting' : a.status === 'offline' ? 'offline' : '') + '"></i>' +
      '<span class="pchip-n">' + esc(a.name) + '</span>' +
      '<span class="pchip-r">' + esc(a.role) + '</span>' +
      '<span class="pchip-s">' + esc(st) + '</span></button>';
  }

  // ===================== لوحة اليوم =====================
  function taskLine(t, withActions) {
    var a = agentOf(t.agentId);
    var h = (t.handoff || [])[0];
    return '<div class="day-row">' +
      '<div class="day-main"><b>' + esc(t.title) + '</b>' +
      '<small>' + (t.project ? esc(t.project) + ' · ' : '') + (a ? esc(a.name) : 'بدون مسؤول') +
      (t.dueAt ? ' · ميعاد ' + esc(t.dueAt) : '') + '</small>' +
      (h ? '<small class="day-hand">سلّمها ' + esc(h.fromName) + ' لـ ' + esc(h.toName) + (h.delivered ? ' · ' + esc(h.delivered) : '') + '</small>' : '') +
      '</div>' +
      '<div class="day-side"><span class="pill ' + t.status + '">' + TASK_STATUS[t.status] + '</span>' +
      (withActions ? actionsFor(t) : '') + '</div></div>';
  }
  function actionsFor(t) {
    var s = '';
    if (t.status === 'todo') s += '<button class="btn btn-sm btn-primary" data-action="task-move" data-id="' + t.id + '" data-status="doing">ابدأ</button>';
    if (t.status === 'doing') s += '<button class="btn btn-sm" data-action="task-move" data-id="' + t.id + '" data-status="review">للمراجعة</button>';
    if (t.status === 'review') s += '<button class="btn btn-sm btn-primary" data-action="task-move" data-id="' + t.id + '" data-status="done">اعتمد</button>';
    s += '<button class="btn btn-sm btn-ghost" data-action="task-handoff" data-id="' + t.id + '">سلّم</button>';
    return s;
  }

  function viewToday() {
    var d0 = todayISO();
    var tasks = (S().tasks || []).filter(function (t) { return t.status !== 'done'; });
    var late = tasks.filter(function (t) { return t.dueAt && t.dueAt < d0; });
    var dueToday = tasks.filter(function (t) { return t.dueAt && t.dueAt === d0 && t.status !== 'review'; });
    var noDate = tasks.filter(function (t) { return !t.dueAt; });
    var review = (S().tasks || []).filter(function (t) { return t.status === 'review'; });
    var leads = (S().leads || []).filter(function (l) { return l.nextDate && l.nextDate <= d0 && l.stage !== 'won' && l.stage !== 'lost'; });

    function col(title, sub, list, cls) {
      return '<div class="col day-col ' + cls + '"><div class="col-head"><b>' + title + '</b><span>' + list.length + '</span></div>' +
        '<div class="day-sub">' + sub + '</div>' +
        (list.length ? list.map(function (t) { return taskLine(t, true); }).join('') : '<div class="empty">مفيش حاجة هنا</div>') +
        '</div>';
    }

    var leadsBlock = '';
    if (S().showLeads && leads.length) {
      leadsBlock = '<div class="card" style="margin-top:14px"><h3>متابعات عملاء مستحقة النهاردة</h3>' +
        leads.map(function (l) {
          return '<div class="day-row"><div class="day-main"><b>' + esc(l.name) + '</b><small>' +
            (STAGE[l.stage] || l.stage) + ' · الإجراء الجاي: ' + esc(l.nextAction || '—') + ' · ' + esc(l.nextDate) +
            '</small></div><div class="day-side"><button class="btn btn-sm" data-action="nav" data-view="leads">افتح السجل</button></div></div>';
        }).join('') + '</div>';
    }

    return head('لوحة اليوم', 'المتأخر، المطلوب النهاردة، واللي مستني قرارك — من نفس بيانات المقر', '') +
      '<div class="kanban kanban-3 day-board">' +
      col('متأخر', 'عدّى ميعاده ولسه مخلصش', late, 'late') +
      col('المطلوب النهاردة', 'ميعاده النهاردة', dueToday, 'due') +
      col('مستني قرارك', 'خلص وبانتظار اعتمادك', review, 'review') +
      '</div>' +
      (noDate.length ? '<div class="card" style="margin-top:14px"><h3>مهام من غير ميعاد (' + noDate.length + ')</h3>' +
        noDate.map(function (t) { return taskLine(t, true); }).join('') + '</div>' : '') +
      leadsBlock;
  }

  // ===================== خريطة المقر 2D =====================
  function viewBoard2d() {
    var agents = S().agents || [];
    var depts = (S().depts || []).slice();
    if (!depts.length) {
      agents.forEach(function (a) { if (a.dept && !depts.some(function (d) { return d.name === a.dept; })) depts.push({ id: 'd_' + a.dept, name: a.dept }); });
    }
    var tasks = S().tasks || [];
    var rooms = depts.map(function (d) {
      var people = agents.filter(function (a) { return a.dept === d.name; });
      if (!people.length) return '';
      var open = tasks.filter(function (t) {
        return t.status !== 'done' && people.some(function (p) { return p.id === t.agentId; });
      });
      return '<div class="room" style="--room:' + (d.color || '#7b61d8') + '">' +
        '<div class="room-head"><b>' + esc(d.name) + '</b><span>' + open.length + ' مهمة مفتوحة</span></div>' +
        '<div class="room-people">' + people.map(personChip).join('') + '</div>' +
        '<div class="room-foot"><button class="btn btn-sm" data-action="dept-open" data-dept="' + esc(d.name) + '">شوف القسم</button>' +
        '<button class="btn btn-sm btn-ghost" data-action="nav" data-view="tasks">مهامه</button></div></div>';
    }).join('');

    var review = tasks.filter(function (t) { return t.status === 'review'; }).length;
    var late = tasks.filter(function (t) { return t.status !== 'done' && t.dueAt && t.dueAt < todayISO(); }).length;

    return head('خريطة المقر — عرض 2D', 'نفس المقر ونفس الناس، من غير رسومات — أسرع على الموبايل والأجهزة البطيئة',
      '<button class="btn btn-sm btn-primary" data-action="nav" data-view="office">افتح المقر 3D</button>') +
      '<div class="board2d">' +
      '<div class="room room-reception"><div class="room-head"><b>الاستقبال</b><span>مدخل المقر</span></div>' +
      '<div class="room-people"><div class="room-note">كل الناس اللي تحت شغالة دلوقتي على الشغل المسجل في المهام.</div></div>' +
      '<div class="room-foot"><button class="btn btn-sm" data-action="nav" data-view="today">لوحة اليوم</button>' +
      '<button class="btn btn-sm btn-ghost" data-action="nav" data-view="settings">إعدادات الفريق</button></div></div>' +
      rooms +
      '<div class="room room-board"><div class="room-head"><b>لوحة المهام</b><span>' + tasks.length + ' مهمة</span></div>' +
      '<div class="room-kpis"><span class="kpi"><b>' + tasks.filter(function (t) { return t.status === 'doing'; }).length + '</b> قيد التنفيذ</span>' +
      '<span class="kpi"><b>' + review + '</b> بانتظار المراجعة</span>' +
      '<span class="kpi ' + (late ? 'kpi-warn' : '') + '"><b>' + late + '</b> متأخر</span></div>' +
      '<div class="room-foot"><button class="btn btn-sm btn-primary" data-action="nav" data-view="tasks">افتح المهام</button></div></div>' +
      '<div class="room room-meeting"><div class="room-head"><b>غرفة الاجتماعات</b><span>' + (S().meetings || []).length + ' اجتماع</span></div>' +
      '<div class="room-people"><div class="room-note">الاجتماعات بتتسجل بمحضر ومداخلات لكل موظف.</div></div>' +
      '<div class="room-foot"><button class="btn btn-sm" data-action="nav" data-view="meetings">افتح الاجتماعات</button></div></div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><h3>دليل سريع</h3><div class="dir-list">' +
      agents.map(function (a) {
        return '<button class="dir-row" data-action="open-agent" data-id="' + a.id + '">' +
          '<b>' + esc(a.name) + '</b><span>' + esc(a.role) + '</span><span class="dir-dept">' + esc(a.dept) + '</span>' +
          '<span class="dir-st">' + esc(AVAIL[a.status] || 'متاح') + '</span></button>';
      }).join('') + '</div></div>';
  }

  // ===================== العملاء المحتملين =====================
  function viewLeads() {
    if (!S().showLeads) {
      return head('العملاء المحتملين', 'القسم مخفي حاليًا', '') +
        '<div class="card"><p>القسم ده متطفي من الإعدادات لأن أهداف المقر مش شاملة مبيعات.</p>' +
        '<button class="btn btn-primary btn-sm" data-action="toggle-leads">شغّله</button></div>';
    }
    var leads = S().leads || [];
    var byStage = {};
    STAGE_KEYS.forEach(function (k) { byStage[k] = []; });
    leads.forEach(function (l) { (byStage[l.stage] || byStage['new']).push(l); });

    var form = '<div class="card" style="margin-bottom:14px"><h3>عميل محتمل جديد</h3><div class="grid grid-3">' +
      '<label class="field"><span>الاسم</span><input type="text" id="lead-name" placeholder="اسم العميل أو الشركة" /></label>' +
      '<label class="field"><span>المرحلة</span><select id="lead-stage">' + STAGE_KEYS.map(function (k) {
        return '<option value="' + k + '">' + STAGE[k] + '</option>';
      }).join('') + '</select></label>' +
      '<label class="field"><span>المسؤول</span><select id="lead-owner">' +
      (S().agents || []).map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>آخر تواصل</span><input type="date" id="lead-contact" /></label>' +
      '<label class="field"><span>الإجراء الجاي</span><input type="text" id="lead-next" placeholder="مثال: ابعت عرض السعر" /></label>' +
      '<label class="field"><span>ميعاد الإجراء الجاي</span><input type="date" id="lead-date" /></label>' +
      '</div><button class="btn btn-primary" data-action="lead-add">ضيف</button></div>';

    var cols = STAGE_KEYS.map(function (k) {
      return '<div class="col"><div class="col-head"><b>' + STAGE[k] + '</b><span>' + byStage[k].length + '</span></div>' +
        (byStage[k].length ? byStage[k].map(function (l) {
          var own = agentOf(l.ownerId);
          return '<div class="task-card"><div class="t-title">' + esc(l.name) + (l.demo ? ' <span class="tag-demo">تجريبي</span>' : '') + '</div>' +
            '<div class="t-meta">' + (own ? '<span>' + esc(own.name) + '</span>' : '') +
            (l.nextDate ? '<span>' + esc(l.nextDate) + '</span>' : '') + '</div>' +
            (l.nextAction ? '<div class="t-out">الجاي: ' + esc(l.nextAction) + '</div>' : '') +
            '<div class="t-actions">' +
            '<select class="mini-select" data-action="lead-stage" data-id="' + l.id + '">' + STAGE_KEYS.map(function (k2) {
              return '<option value="' + k2 + '"' + (l.stage === k2 ? ' selected' : '') + '>' + STAGE[k2] + '</option>';
            }).join('') + '</select>' +
            '<button class="btn btn-sm btn-ghost btn-danger" data-action="lead-del" data-id="' + l.id + '">حذف</button>' +
            '</div></div>';
        }).join('') : '<div class="empty">فاضي</div>') + '</div>';
    }).join('');

    return head('العملاء المحتملين', 'المرحلة، آخر تواصل، الإجراء الجاي وموعده — سجل بسيط مش CRM كامل', '') +
      form + '<div class="kanban kanban-4 lead-board">' + cols + '</div>';
  }

  // ===================== بوابة العميل =====================
  function viewClient() {
    var depts = S().depts || [];
    var pick = (window.__mawaClientPick || (depts[0] || {}).name || '');
    var tasks = (S().tasks || []).filter(function (t) { return t.project === pick; });
    var docs = (S().docs || []).filter(function (d) { return d.dept === pick; });
    return head('بوابة العميل', 'العميل بيشوف مشروعه ومخرجاته وحالة الشغل بس — مفيش بيانات فريق ولا تكاليف',
      '<button class="btn btn-sm" data-action="set-mode" data-mode="owner">رجّع لوضع المالك</button>') +
      '<div class="card"><label class="field"><span>المشروع</span><select id="client-project">' +
      depts.map(function (d) { return '<option value="' + esc(d.name) + '"' + (d.name === pick ? ' selected' : '') + '>' + esc(d.name) + '</option>'; }).join('') +
      '</select></label><p class="hint">دي شاشة عرض توضيحية: مفيش تسجيل دخول ولا صلاحيات حقيقية في النسخة الساكنة.</p></div>' +
      '<div class="card" style="margin-top:14px"><h3>حالة الشغل</h3>' +
      (tasks.length ? tasks.map(function (t) {
        return '<div class="day-row"><div class="day-main"><b>' + esc(t.title) + '</b>' +
          '<small>' + (t.output ? 'المخرج: ' + esc(t.output) : '') + (t.dueAt ? ' · التسليم ' + esc(t.dueAt) : '') + '</small></div>' +
          '<div class="day-side"><span class="pill ' + t.status + '">' + TASK_STATUS[t.status] + '</span></div></div>';
      }).join('') : '<div class="empty">مفيش مهام على المشروع ده</div>') + '</div>' +
      '<div class="card" style="margin-top:14px"><h3>المخرجات المسلّمة</h3>' +
      (docs.length ? docs.map(function (d) {
        return '<div class="day-row"><div class="day-main"><b>' + esc(d.title) + '</b><small>' + esc(d.type || '') + ' · ' + fmt(d.createdAt) + '</small></div></div>';
      }).join('') : '<div class="empty">لسه مفيش مخرجات</div>') + '</div>';
  }

  // ===================== الإجراءات =====================
  function drawerOpen(html) {
    var dr = document.getElementById('drawer');
    dr.innerHTML = html;
    dr.classList.add('open');
    dr.setAttribute('aria-hidden', 'false');
    document.getElementById('overlay').classList.add('show');
  }
  function drawerClose() {
    var dr = document.getElementById('drawer');
    dr.classList.remove('open');
    dr.setAttribute('aria-hidden', 'true');
    document.getElementById('overlay').classList.remove('show');
  }

  function handoffForm(id) {
    var t = (S().tasks || []).filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var cur = agentOf(t.agentId);
    drawerOpen('<div class="drawer-head"><div><h2 class="dw-name">تسليم: ' + esc(t.title) + '</h2>' +
      '<p class="dw-role">المسؤول الحالي: ' + (cur ? esc(cur.name) : 'مفيش') + '</p></div>' +
      '<button class="icon-btn" data-action="close-drawer">✕</button></div><div class="drawer-body">' +
      '<div class="dw-section"><h4>إيه اللي اتسلّم؟</h4>' +
      '<input type="text" id="ho-delivered" placeholder="مثال: سكربت جاهز ٦٠ ثانية" /></div>' +
      '<div class="dw-section"><h4>مين عليه الخطوة الجاية؟</h4>' +
      '<select id="ho-to">' + (S().agents || []).map(function (a) {
        return '<option value="' + a.id + '"' + (a.id === t.agentId ? '' : '') + '>' + esc(a.name) + ' — ' + esc(a.role) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="dw-section"><h4>الخطوة الجاية</h4>' +
      '<input type="text" id="ho-next" placeholder="مثال: مونتاج النسخة النهائية" /></div>' +
      '<div class="dw-section"><h4>الحالة بعد التسليم</h4>' +
      '<select id="ho-status"><option value="review">بانتظار المراجعة</option><option value="doing">قيد التنفيذ</option><option value="todo">جديدة</option></select></div>' +
      '<div class="dw-section"><button class="btn btn-primary" data-action="handoff-save" data-id="' + t.id + '">سجّل التسليم</button></div>' +
      '</div>');
  }

  function personForm(id) {
    var a = id ? agentOf(id) : null;
    var depts = (S().depts || []).map(function (d) { return d.name; });
    if (!depts.length) depts = ['قسم عام'];
    drawerOpen('<div class="drawer-head"><div><h2 class="dw-name">' + (a ? 'تعديل ' + esc(a.name) : 'شخص جديد') + '</h2>' +
      '<p class="dw-role">' + (a ? esc(a.role) : 'ضيف عضو فريق للمقر') + '</p></div>' +
      '<button class="icon-btn" data-action="close-drawer">✕</button></div><div class="drawer-body">' +
      '<div class="dw-section"><h4>الاسم</h4><input type="text" id="pp-name" value="' + esc(a ? a.name : '') + '" /></div>' +
      '<div class="dw-section"><h4>الدور الوظيفي</h4><input type="text" id="pp-role" value="' + esc(a ? a.role : '') + '" placeholder="مثال: مسؤول نشر" /></div>' +
      '<div class="dw-section"><h4>القسم</h4><select id="pp-dept">' + depts.map(function (d) {
        return '<option value="' + esc(d) + '"' + (a && a.dept === d ? ' selected' : '') + '>' + esc(d) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="dw-section"><h4>المسؤوليات</h4><input type="text" id="pp-duty" value="' + esc(a ? (a.duty || '') : '') + '" placeholder="مثال: يكتب السكربت ويسلّمه للمونتاج" /></div>' +
      '<div class="dw-section"><h4>الحالة</h4><select id="pp-status">' + Object.keys(AVAIL).map(function (k) {
        return '<option value="' + k + '"' + (a && a.status === k ? ' selected' : '') + '>' + AVAIL[k] + '</option>';
      }).join('') + '</select></div>' +
      '<div class="dw-section"><button class="btn btn-primary" data-action="person-save" data-id="' + (a ? a.id : '') + '">احفظ</button></div>' +
      '</div>');
  }

  var A = {
    'task-move': async function (id, el) {
      var st = el.dataset.status;
      await api('/tasks/' + id, { method: 'PATCH', body: JSON.stringify({ status: st }) });
      toast('اتنقلت لـ ' + TASK_STATUS[st]);
      await refresh();
    },
    'task-handoff': function (id) { handoffForm(id); },
    'handoff-save': async function (id) {
      var to = document.getElementById('ho-to').value;
      var delivered = document.getElementById('ho-delivered').value.trim();
      var next = document.getElementById('ho-next').value.trim();
      var status = document.getElementById('ho-status').value;
      if (!to) { toast('اختار مين عليه الخطوة الجاية', true); return; }
      if (!delivered) { toast('اكتب إيه اللي اتسلّم', true); return; }
      await api('/tasks/' + id + '/handoff', { method: 'POST', body: JSON.stringify({ toAgentId: to, delivered: delivered, nextStep: next, status: status }) });
      drawerClose();
      toast('اتسجل التسليم');
      await refresh();
    },
    'add-person': async function () {
      var name = document.getElementById('person-name');
      var role = document.getElementById('person-role');
      var dept = document.getElementById('person-dept');
      var duty = document.getElementById('person-duty');
      if (!name.value.trim() || !role.value.trim()) { toast('الاسم والدور مطلوبين', true); return; }
      await api('/agents', { method: 'POST', body: JSON.stringify({ name: name.value, role: role.value, dept: dept.value, duty: duty.value }) });
      toast('اتضاف للفريق');
      await refresh();
    },
    'edit-person': function (id) { personForm(id); },
    'person-save': async function (id) {
      var body = {
        name: document.getElementById('pp-name').value.trim(),
        role: document.getElementById('pp-role').value.trim(),
        dept: document.getElementById('pp-dept').value,
        duty: document.getElementById('pp-duty').value.trim(),
        status: document.getElementById('pp-status').value
      };
      if (!body.name || !body.role) { toast('الاسم والدور مطلوبين', true); return; }
      await api('/agents/' + id, { method: 'PATCH', body: JSON.stringify(body) });
      drawerClose();
      toast('اتحفظ');
      await refresh();
    },
    'del-person': async function (id) {
      if (!window.confirm('متأكد تحذف الشخص ده من الشركة؟')) return;
      await api('/agents/' + id, { method: 'DELETE' });
      toast('اتشال');
      await refresh();
    },
    'add-dept': async function () {
      var el = document.getElementById('dept-name');
      if (!el.value.trim()) { toast('اكتب اسم القسم', true); return; }
      await api('/depts', { method: 'POST', body: JSON.stringify({ name: el.value }) });
      toast('اتضاف القسم');
      await refresh();
    },
    'del-dept': async function (id) {
      if (!window.confirm('حذف القسم؟ الموظفين هيفضلوا موجودين.')) return;
      await api('/depts/' + id, { method: 'DELETE' });
      await refresh();
    },
    'dept-open': function (id, el) {
      var name = el.dataset.dept;
      if (window.MawaManager && window.MawaManager.showDept) window.MawaManager.showDept(name);
      ctx().setView('office');
      setTimeout(function () { if (window.MawaManager) window.MawaManager.showDept(name); }, 350);
    },
    'set-mode': async function (id, el) {
      var mode = el.dataset.mode;
      await api('/settings', { method: 'POST', body: JSON.stringify({ mode: mode }) });
      await refresh();
      applyMode();
      if (mode === 'client') ctx().setView('client');
      else if (mode === 'owner') ctx().setView('office');
      toast('الوضع بقى: ' + (mode === 'owner' ? 'المالك' : mode === 'team' ? 'الفريق' : 'عميل'));
    },
    'toggle-leads': async function () {
      await api('/settings', { method: 'POST', body: JSON.stringify({ showLeads: !S().showLeads }) });
      await refresh();
      applyMode();
      toast(S().showLeads ? 'قسم العملاء ظاهر' : 'قسم العملاء اتخفي');
    },
    'purge-demo': async function () {
      if (!window.confirm('هيمسح كل العناصر المعلّمة «تجريبي». الشغل الحقيقي مش هيتأثر. نكمل؟')) return;
      var st = S();
      var groups = ['meetings', 'reports', 'calls', 'posts', 'mentors', 'courses', 'platforms', 'skills', 'docs', 'leads', 'tasks'];
      var n = 0, failed = 0;
      for (var i = 0; i < groups.length; i += 1) {
        var list = (st[groups[i]] || []).slice();
        for (var j = 0; j < list.length; j += 1) {
          if (!list[j].demo) continue;
          try {
            await api('/' + groups[i] + '/' + list[j].id, { method: 'DELETE' });
            n += 1;
          } catch (e) {
            failed += 1;
          }
        }
      }
      toast(failed ? ('اتمسح ' + n + ' عنصر، و' + failed + ' معندهمش حذف') : ('اتمسح ' + n + ' عنصر تجريبي'), failed > 0);
      await refresh();
      await refresh();
    },
    'lead-add': async function () {
      var name = document.getElementById('lead-name');
      if (!name.value.trim()) { toast('اكتب اسم العميل', true); return; }
      await api('/leads', { method: 'POST', body: JSON.stringify({
        name: name.value,
        stage: document.getElementById('lead-stage').value,
        ownerId: document.getElementById('lead-owner').value,
        lastContact: document.getElementById('lead-contact').value,
        nextAction: document.getElementById('lead-next').value,
        nextDate: document.getElementById('lead-date').value
      }) });
      toast('اتضاف');
      await refresh();
    },
    'lead-del': async function (id) {
      await api('/leads/' + id, { method: 'DELETE' });
      await refresh();
    },
    'open-agent': function (id) { if (ctx().openAgent) ctx().openAgent(id); },
    'close-drawer': function () { drawerClose(); }
  };

  document.addEventListener('change', async function (e) {
    var sel = e.target.closest('[data-action="lead-stage"]');
    if (sel) {
      await api('/leads/' + sel.dataset.id, { method: 'PATCH', body: JSON.stringify({ stage: sel.value }) });
      await refresh();
      return;
    }
    if (e.target.id === 'client-project') {
      window.__mawaClientPick = e.target.value;
      await refresh();
    }
  });

  // ===================== الوضع والقائمة =====================
  function activeView() {
    var b = document.querySelector('.nav-item.active');
    return b ? b.dataset.view : 'office';
  }

  function applyMode() {
    var st = S();
    var mode = st.mode || 'owner';
    document.body.dataset.mode = mode;
    var hide = {};
    if (mode === 'client') {
      hide = { office: 1, departments: 1, system: 1, meetings: 1, manager: 1, calls: 1, tasks: 1, social: 1, hire: 1, mentors: 1, courses: 1, reports: 1, platforms: 1, skills: 1, docs: 1, settings: 1, today: 1, leads: 1, board2d: 1 };
    } else if (mode === 'team') {
      hide = { settings: 1, system: 1, hire: 1 };
    }
    if (!st.showLeads) hide.leads = 1;
    document.querySelectorAll('.nav-item').forEach(function (b) {
      var v = b.dataset.view;
      b.hidden = !!hide[v];
    });
    var badge = document.getElementById('mode-badge');
    if (badge) badge.textContent = mode === 'owner' ? 'وضع تجريبي · مالك' : mode === 'team' ? 'عرض الفريق' : 'عرض عميل';
    if (mode === 'client' && activeView() !== 'client') ctx().setView('client');
  }

  // ===================== التسجيل =====================
  function register() {
    var sec = window.MawaSections;
    if (!sec) return;
    sec.today = viewToday;
    sec.board2d = viewBoard2d;
    sec.leads = viewLeads;
    sec.client = viewClient;
    var prevAfter = sec.afterRender;
    sec.afterRender = function (name, el) {
      if (prevAfter) { try { prevAfter(name, el); } catch (e) {} }
      applyMode();
    };
    if (window.MawaActions) {
      Object.keys(A).forEach(function (k) { if (!window.MawaActions[k]) window.MawaActions[k] = A[k]; });
    }
    applyMode();
    // على الموبايل نبدأ بخريطة 2D إلا لو المستخدم اختار غير كده قبل كده
    try {
      var pref = localStorage.getItem('mawa-view-pref');
      if (!pref && window.innerWidth < 760) ctx().setView('board2d');
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action="nav"]');
    if (t) { try { localStorage.setItem('mawa-view-pref', t.dataset.view); } catch (err) {} }
    var o = e.target.closest('[data-action="open-office-3d"], #btn-2d');
    if (o) {
      e.preventDefault();
      try { localStorage.setItem('mawa-view-pref', 'board2d'); } catch (err) {}
      ctx().setView('board2d');
    }
    var b3 = e.target.closest('[data-action="open-office-3d"]');
    if (b3) { try { localStorage.setItem('mawa-view-pref', 'office'); } catch (err) {} ctx().setView('office'); }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(register, 0); });
  } else {
    setTimeout(register, 0);
  }
  setTimeout(register, 600);
  setTimeout(applyMode, 1500);
})();
