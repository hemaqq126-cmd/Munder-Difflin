/* MAWA HQ — واجهة التطبيق: حالة، مشهد المكتب، صفحات، إجراءات */
(function () {
  'use strict';

  var API = '/api';
  var state = {
    agents: [], tasks: [], meetings: [], reports: [], activity: [],
    settings: { provider: '', model: '', hasKey: false, mode: 'demo', modeLabel: 'وضع تجريبي' },
    stats: { agents: 0, activeTasks: 0, doneTasks: 0, reports: 0 }
  };
  var currentView = 'office';
  var office = null;
  var lastSignature = '';
  var lastPageSig = '';
  var pollTimer = null;

  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    shield: '<path d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6l7-3z"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3 3 0 0 1 0 5.6"/><path d="M17.5 20a5.5 5.5 0 0 0-2-4.2"/>',
    crown: '<path d="M3 8l4 3 5-6 5 6 4-3-2 11H5L3 8z"/>',
    phone: '<path d="M5 3h3l2 5-2 2a12 12 0 0 0 6 6l2-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    check: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
    megaphone: '<path d="M4 10v4a2 2 0 0 0 2 2h2l8 4V4L8 8H6a2 2 0 0 0-2 2z"/><path d="M19 9a4 4 0 0 1 0 6"/>',
    userplus: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M18 8v6M15 11h6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
    book: '<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4V4z"/><path d="M20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7V4z"/>',
    chart: '<path d="M4 20V6M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="9" width="3" height="8"/><rect x="17" y="6" width="3" height="11"/>',
    plug: '<path d="M9 3v5M15 3v5"/><path d="M6 8h12v3a6 6 0 0 1-12 0V8z"/><path d="M12 17v4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
    building: '<path d="M4 21V9l8-6 8 6v12"/><path d="M9 21v-7h6v7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>'
  };

  var STATUS = {
    available: { ar: 'متاح', cls: '', color: '#4ade80' },
    busy: { ar: 'مشغول', cls: 'busy', color: '#ffa94d' },
    meeting: { ar: 'في اجتماع', cls: 'meeting', color: '#b197fc' },
    offline: { ar: 'خارج الخدمة', cls: 'offline', color: '#6b7ba3' }
  };

  var TASK_STATUS = { todo: 'جديدة', review: 'بانتظار المراجعة', doing: 'قيد التنفيذ', done: 'مكتملة' };

  var NAV_TITLES = {
    departments: 'أقسام الشركة', system: 'نظام الشركة', meetings: 'اجتماع',
    calls: 'مكالمات', tasks: 'المهام', social: 'استوديو السوشيال', hire: 'وظّف',
    mentors: 'المرشدون', guides: 'المرشدون', courses: 'المقررات', reports: 'التقارير', platforms: 'المنصات',
    skills: 'المهارات', docs: 'مكتب الوثائق', settings: 'الإعدادات',
    today: 'لوحة اليوم', leads: 'العملاء المحتملين', board2d: 'خريطة المقر', client: 'بوابة العميل'
  };

  // ---------------- أدوات ----------------
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function agentOptions(selected) {
    return (state.agents || []).map(function (a) {
      return '<option value="' + a.id + '"' + (selected === a.id ? ' selected' : '') + '>' +
        esc(a.name) + ' — ' + esc(a.role) + '</option>';
    }).join('');
  }

  function mdLite(text) {
    // تنسيق بسيط: **عريض** وسطور جديدة
    var html = esc(text || '');
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    return html;
  }

  // النسخة الساكنة: نفس استدعاءات الـ API بس بتتنفّذ محليًا على localStorage
  async function api(path, options) {
    return window.MawaLocal.api(path, options || {});
  }

  var toastTimer = null;
  function toast(msg, isError) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.className = 'toast show' + (isError ? ' err' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = 'toast'; }, 3200);
  }

  // ---------------- تحميل الحالة ----------------
  async function loadState() {
    try {
      var data = await api('/state');
      state = data;
      paintChrome();
      if (window.MawaManager && window.MawaManager.sync) window.MawaManager.sync();
      var sig = state.agents.map(function (a) { return a.id + ':' + a.status + ':' + a.name; }).join('|');
      if (currentView === 'office' && sig !== lastSignature) {
        lastSignature = sig;
        renderOffice();
      }
      var pageSig = state.tasks.map(function (t) { return t.id + t.status; }).join() + '|' +
        state.meetings.map(function (m) { return m.id + m.status + (m.transcript || []).length; }).join() + '|' +
        state.reports.length + '|' + (state.calls || []).length + '|' + (state.posts || []).length + '|' +
        (state.mentors || []).map(function (m) { return m.id + (m.qa || []).length + (m.notes || []).length; }).join() + '|' +
        (state.courses || []).map(function (c) { return c.id + (c.lessons || []).filter(function (l) { return l.done; }).length; }).join() + '|' +
        (state.skills || []).map(function (s2) { return s2.id + (s2.agentIds || []).length; }).join() + '|' +
        (state.docs || []).length + '|' + (state.platforms || []).length;
      var typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (currentView !== 'office' && currentView !== 'manager' && pageSig !== lastPageSig && !typing) {
        lastPageSig = pageSig;
        renderView(currentView, true);
      }
    } catch (err) {
      console.error(err);
    }
  }

  function paintChrome() {
    document.getElementById('stat-agents').textContent = state.stats.agents;
    document.getElementById('stat-active').textContent = state.stats.activeTasks;
    document.getElementById('stat-done').textContent = state.stats.doneTasks;
    document.getElementById('stat-reports').textContent = state.stats.reports;
    var badge = document.getElementById('mode-badge');
    badge.textContent = state.settings.mode === 'live' ? 'وضع مباشر' : 'وضع تجريبي';
    badge.className = 'badge ' + (state.settings.mode === 'live' ? 'badge-live' : 'badge-demo');
    document.getElementById('foot-mode').textContent = state.settings.mode === 'live' ? 'مباشر' : 'تجريبي';
    renderChips();
    renderHud();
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

  function renderHud() {
    var agents = state.agents || [], tasks = state.tasks || [];
    var T = (state.data && state.data.totals) || null;
    var working = (T && T.working != null) ? T.working : agents.filter(function (a) {
      return tasks.some(function (t) { return t.agentId === a.id && t.status === 'doing'; }) || a.status === 'busy';
    }).length;
    var waiting = (T && T.awaiting != null) ? T.awaiting : tasks.filter(function (t) { return t.status === 'todo'; }).length;
    var done = (T && T.doneToday != null) ? T.doneToday : tasks.filter(function (t) { return t.status === 'done'; }).length;
    var e1 = document.getElementById('cnt-working'); if (e1) e1.textContent = working;
    var e2 = document.getElementById('cnt-await'); if (e2) e2.textContent = waiting;
    var e3 = document.getElementById('cnt-done'); if (e3) e3.textContent = done;

    var box = document.getElementById('hud-filters');
    if (!box) return;
    var depts = [];
    agents.forEach(function (a) { if (!a.manager && a.dept && depts.indexOf(a.dept) === -1) depts.push(a.dept); });
    var cur = (window.MawaManager && window.MawaManager.currentDept) ? window.MawaManager.currentDept() : '';
    var html = '<button type="button" class="hud-filter' + (cur ? '' : ' on') + '" data-hud-dept="">الكل</button>';
    html += depts.map(function (d) {
      return '<button type="button" class="hud-filter' + (cur === d ? ' on' : '') + '" data-hud-dept="' + esc(d) + '">' +
        '<i class="hdot" style="background:' + deptHex(d) + '"></i>' + esc(d) + '</button>';
    }).join('');
    box.innerHTML = html;
  }

  function renderChips() {
    var wrap = document.getElementById('chips');
    wrap.innerHTML = state.agents.map(function (a) {
      var st = STATUS[a.status] || STATUS.available;
      return '<button class="chip" data-agent="' + a.id + '"><span class="dot ' + st.cls + '"></span>' + esc(a.name) + '</button>';
    }).join('');
  }

  var officeRetries = 0;

  // ---------------- مشهد المكتب الحيّ ----------------
  // التركيب لازم ما يفوتش: بنستنى المكتب يبقى له مقاس، وبنعيد المحاولة
  function mountOffice() {
    var canvas = document.getElementById('scene');
    if (!canvas) return false;
    if (!window.MawaIso || typeof window.MawaIso.mount !== 'function') return false;
    if (office) { try { office.resize(); } catch (e) {} return true; }
    if (!canvas.clientWidth || !canvas.clientHeight) return false;
    try {
      office = window.MawaIso.mount(canvas, {
        onProfile: function (id) {
          var mgr = state.agents.filter(function (a) { return a.manager; })[0];
          if (mgr && mgr.id === id && window.MawaManager) { window.MawaManager.open(); return; }
          openAgent(id);
        }
      });
      window.MawaOffice = office;
      try { office.setState(state); } catch (e) {}
      try { office.resize(); } catch (e) {}
      return true;
    } catch (e) {
      office = null;
      return false;
    }
  }

  function renderOffice() {
    if (!mountOffice()) {
      // لسه مفيش مقاس أو المكتب لسه مجاش — نعيد المحاولة
      if (!office && officeRetries < 12) {
        officeRetries++;
        setTimeout(function () { if (currentView === 'office' || currentView === 'manager') renderOffice(); }, 120 * officeRetries);
      }
      return;
    }
    try { office.setState(state); } catch (e) {}
  }

  function focusAgentInScene(id) {
    if (!office) renderOffice();
    if (office) office.focus(id);
  }

  // ---------------- الصفحات ----------------
  function setView(name) {
    currentView = name;
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.classList.toggle('active', b.dataset.view === name);
    });
    if (name === 'office') {
      document.getElementById('office-view').classList.add('active');
      document.getElementById('page-view').classList.remove('active');
      renderOffice();
      return;
    }
    if (name === 'manager') {
      var mgr = state.agents.filter(function (a) { return a.manager; })[0];
      setView('office');
      document.querySelectorAll('.nav-item').forEach(function (b) {
        b.classList.toggle('active', b.dataset.view === 'manager');
      });
      currentView = 'manager';
      if (mgr && office) office.focus(mgr.id);
      if (window.MawaManager) window.MawaManager.open();
      return;
    }
    document.getElementById('office-view').classList.remove('active');
    document.getElementById('page-view').classList.add('active');
    renderView(name);
  }

  function pageHead(title, sub, actions) {
    return '<div class="page-head"><div><h2 class="page-title">' + esc(title) + '</h2>' +
      '<p class="page-sub">' + sub + '</p></div><div class="page-actions">' + (actions || '') + '</div></div>';
  }

  function renderView(name, isPoll) {
    var el = document.getElementById('page-view');
    var html = '';
    if (name === 'tasks') html = viewTasks();
    else if (name === 'meetings') html = viewMeetings();
    else if (name === 'reports') html = viewReports();
    else if (name === 'hire') html = viewHire();
    else if (name === 'settings') html = viewSettings();
    else if (name === 'departments') html = viewDepartments();
    else if (name === 'system') html = viewSystem();
    else if (window.MawaSections && window.MawaSections[name]) html = window.MawaSections[name]();
    else html = viewSoon(name);
    el.innerHTML = html;
    if (window.MawaSections && window.MawaSections.afterRender) window.MawaSections.afterRender(name, el);
    if (name === 'tasks') {
      var sel = el.querySelector('#task-agent');
      if (sel && state.agents.length) {
        sel.innerHTML = '<option value="">— اختار موظف —</option>' + state.agents.map(function (a) {
          return '<option value="' + a.id + '">' + esc(a.name) + ' — ' + esc(a.role) + '</option>';
        }).join('');
      }
    }
  }

  function viewSoon(name) {
    var info = {
      calls: ['مكالمات', 'مكالمات صوتية بين الموظفين أو مع عملاء، مع تفريغ نصي تلقائي لكل مكالمة.', 'تحتاج ربط خدمة اتصال خارجية'],
      social: ['استوديو السوشيال', 'كتابة المنشورات وتجهيز صورها وجدولتها على المنصات.', 'يحتاج مفاتيح المنصات'],
      guides: ['المرشدون', 'مرشدون متخصصون (تسويق، مبيعات، مالية) تختار منهم نصايح جاهزة لكل قسم.', ''],
      courses: ['المقررات', 'دورات قصيرة داخل الشركة لتأهيل الموظف الجديد على أسلوب شغلك.', ''],
      platforms: ['المنصات', 'ربط واتساب وإنستجرام وتليجرام وجوجل درايف لتشتغل من مكان واحد.', 'يحتاج مفاتيح ومصادقة لكل منصة'],
      skills: ['المهارات', 'مهارات إضافية تفتحها للموظفين: بحث في الويب، تحليل ملفات، توليد صور.', ''],
      docs: ['مكتب الوثائق', 'ملفات الشركة والعقود والتقارير المحفوظة محليًا.', '']
    }[name] || [NAV_TITLES[name] || name, '', ''];
    return pageHead(info[0], info[1], '') +
      '<div class="card"><h3>القسم ده لسه في الخطة</h3>' +
      '<p>النسخة الأولى مركّزة على: المكتب الأيزومتري، الموظفين، المهام، الاجتماعات، والتقارير — وكلها شغالة فعلاً.</p>' +
      (info[2] ? '<p>عشان نفعّل «' + esc(info[0]) + '» هنحتاج: ' + esc(info[2]) + '.</p>' : '') +
      '<p class="hint">البنية جاهزة لإضافة القسم ده في النسخة الجاية من غير ما نعيد بناء حاجة.</p>' +
      '<button class="btn btn-sm" data-action="nav" data-view="tasks">روح للمهام</button></div>';
  }

  function viewDepartments() {
    var groups = {};
    state.agents.forEach(function (a) {
      groups[a.dept] = groups[a.dept] || [];
      groups[a.dept].push(a);
    });
    var outlets = (state.data && state.data.outlets) || [];
    function outletOf(name) {
      for (var i = 0; i < outlets.length; i += 1) if (outlets[i].name === name) return outlets[i];
      return null;
    }
    function fmtNum(n) {
      if (n == null) return '—';
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    var cards = Object.keys(groups).map(function (dept) {
      var o = outletOf(dept);
      var stats = o ? '<div class="dept-stats">' +
        '<span>اتنشر: <b>' + fmtNum(o.published) + '</b></span>' +
        '<span>مشاهدات: <b>' + fmtNum(o.views) + '</b></span>' +
        (o.latestVideo ? '<span>آخر فيديو: <b>' + esc(o.latestVideo.title) + '</b> ' + fmtNum(o.latestVideo.views) + '</span>' : '') +
        '<span>النهاردة: <b>' + esc(o.todayLabel || '—') + '</b></span>' +
        '</div>' : '';
      return '<div class="card"><h3>' + esc(dept) + ' <span class="pill">' + groups[dept].length + ' موظف</span></h3>' + stats +
        groups[dept].map(function (a) {
          var st = STATUS[a.status] || STATUS.available;
          var cur = (state.tasks || []).filter(function (t) { return t.agentId === a.id && t.status === 'doing'; })[0];
          return '<div class="kv"><span><span class="dot ' + st.cls + '" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:' + st.color + ';margin-inline-end:6px"></span>' +
            '<b>' + esc(a.name) + '</b> — ' + esc(a.role) +
            '<span class="kv-task">' + (cur ? ' · شغال على: ' + esc(cur.title) : (a.duty ? ' · ' + esc(a.duty) : ' · مفيش مهمة مفتوحة')) + '</span>' +
            '</span><button class="btn btn-sm" data-action="open-agent" data-id="' + a.id + '">افتح</button></div>';
        }).join('') + '</div>';
    }).join('');
    return pageHead('أقسام الشركة', 'كل قسم وموظفينه وحالتهم دلوقتي',
      '<button class="btn btn-primary" data-action="nav" data-view="hire">+ وظّف موظف</button>') +
      '<div class="grid grid-3">' + cards + '</div>';
  }

  function viewSystem() {
    return pageHead('نظام الشركة', 'حالة التشغيل والتخزين') +
      '<div class="grid grid-2">' +
      '<div class="card"><h3>التشغيل</h3>' +
      '<div class="kv"><span>وضع الموظفين</span><b>' + (state.settings.mode === 'live' ? 'مباشر (بمفتاح API)' : 'تجريبي (بدون مفتاح)') + '</b></div>' +
      '<div class="kv"><span>المزوّد</span><b>' + esc(state.settings.provider || '—') + '</b></div>' +
      '<div class="kv"><span>الموديل</span><b>' + esc(state.settings.model || 'افتراضي') + '</b></div>' +
      '<div class="kv"><span>التخزين</span><b>ملف JSON محلي</b></div>' +
      '<p class="hint">كل البيانات على جهازك في data/db.json — مفيش أي سيرفر خارجي غير مزوّد الموديل لو انت حطيت مفتاح.</p>' +
      '<button class="btn btn-sm" data-action="nav" data-view="settings">الإعدادات</button></div>' +
      '<div class="card"><h3>سجل النشاط</h3>' +
      (state.activity.length ? state.activity.map(function (a) {
        return '<div class="kv"><span>' + esc(a.text) + '</span><b style="font-weight:400;color:var(--muted-2);font-size:11px">' + fmtDate(a.at) + '</b></div>';
      }).join('') : '<div class="empty">مفيش نشاط لسه</div>') + '</div></div>';
  }

  function viewTasks() {
    var cols = { todo: [], doing: [], review: [], done: [] };
    state.tasks.forEach(function (t) { (cols[t.status] || cols.todo).push(t); });
    function card(t) {
      var agent = state.agents.filter(function (a) { return a.id === t.agentId; })[0];
      var h = (t.handoff || [])[0];
      return '<div class="task-card ' + (t.status === 'done' ? 'done' : '') + '">' +
        '<div class="t-title">' + esc(t.title) + (t.demo ? ' <span class="tag-demo">تجريبي</span>' : '') + '</div>' +
        (t.project ? '<div class="t-proj">' + esc(t.project) + '</div>' : '') +
        '<div class="t-meta"><span class="pill ' + t.status + '">' + TASK_STATUS[t.status] + '</span>' +
        (agent ? '<span>' + esc(agent.name) + '</span>' : '<span>بدون مسؤول</span>') +
        (t.dueAt ? '<span>ميعاد: ' + esc(t.dueAt) + '</span>' : '') + '</div>' +
        (t.output ? '<div class="t-out">المخرج المطلوب: ' + esc(t.output) + '</div>' : '') +
        (h ? '<div class="t-hand">آخر تسليم: ' + esc(h.fromName) + ' ← ' + esc(h.toName) +
          (h.delivered ? ' · سلّم: ' + esc(h.delivered) : '') +
          (h.nextStep ? ' · الجاي: ' + esc(h.nextStep) : '') + '</div>' : '') +
        '<div class="t-actions">' +
        (t.status === 'todo' ? '<button class="btn btn-sm btn-primary" data-action="task-move" data-id="' + t.id + '" data-status="doing">ابدأ</button>' : '') +
        (t.status === 'todo' && agent ? '<button class="btn btn-sm btn-ghost" data-action="run-task" data-id="' + t.id + '">شغّلها آلي</button>' : '') +
        (t.status === 'doing' ? '<button class="btn btn-sm" data-action="task-move" data-id="' + t.id + '" data-status="review">للمراجعة</button>' : '') +
        (t.status === 'review' ? '<button class="btn btn-sm btn-primary" data-action="task-move" data-id="' + t.id + '" data-status="done">اعتمدها</button>' : '') +
        (t.status === 'done' ? '<button class="btn btn-sm" data-action="show-result" data-id="' + t.id + '">عرض الناتج</button>' : '') +
        '<button class="btn btn-sm btn-ghost" data-action="task-handoff" data-id="' + t.id + '">سلّمها</button>' +
        '<button class="btn btn-sm btn-ghost" data-action="del-task" data-id="' + t.id + '">حذف</button>' +
        '</div></div>';
    }
    var board = ['todo', 'doing', 'review', 'done'].map(function (k) {
      return '<div class="col"><div class="col-head"><b>' + TASK_STATUS[k] + '</b><span>' + cols[k].length + '</span></div>' +
        (cols[k].length ? cols[k].map(card).join('') : '<div class="empty">مفيش مهام</div>') + '</div>';
    }).join('');

    var projects = [];
    (state.depts || []).forEach(function (d) { if (d.name) projects.push(d.name); });
    if (!projects.length) (state.agents || []).forEach(function (a) { if (a.dept && projects.indexOf(a.dept) === -1) projects.push(a.dept); });
    var form = '<div class="card" style="margin-bottom:14px">' +
      '<h3>مهمة جديدة</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>عنوان المهمة</span><input type="text" id="task-title" placeholder="مثال: جهّز خطة محتوى الأسبوع الجاي" /></label>' +
      '<label class="field"><span>المشروع / القسم</span><select id="task-project"><option value="">— اختار —</option>' +
      projects.map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>المسؤول عن التسليم (شخص واحد)</span><select id="task-agent"></select></label>' +
      '<label class="field"><span>الموعد</span><input type="date" id="task-due" /></label>' +
      '</div>' +
      '<label class="field"><span>المخرج المطلوب</span><input type="text" id="task-output" placeholder="مثال: ملف سكربت جاهز ٦٠ ثانية" /></label>' +
      '<label class="field"><span>تفاصيل (اختياري)</span><textarea id="task-detail" placeholder="اكتب المطلوب بالظبط، الجمهور، وأي ملاحظات"></textarea></label>' +
      '<button class="btn btn-primary" data-action="create-task">أضف المهمة</button></div>';

    return pageHead('المهام', 'كل شغل الشركة وحالته — مسؤول واحد لكل تسليم، والتسليم بين الأقسام متسجل', '') + form +
      '<div class="kanban kanban-4">' + board + '</div>';
  }

  function viewMeetings() {
    var form = '<div class="card" style="margin-bottom:14px"><h3>اجتماع جديد</h3>' +
      '<label class="field"><span>موضوع الاجتماع</span><input type="text" id="meeting-topic" placeholder="مثال: خطة إطلاق الخدمة الجديدة" /></label>' +
      '<div class="field"><span style="display:block;font-size:12px;color:var(--muted);margin-bottom:6px">مين يحضر؟</span>' +
      '<div class="checklist" id="meeting-agents">' +
      state.agents.map(function (a) {
        return '<label class="check-item" data-agent-pick="' + a.id + '"><input type="checkbox" value="' + a.id + '" />' + esc(a.name) + ' — ' + esc(a.role) + '</label>';
      }).join('') + '</div></div>' +
      '<button class="btn btn-primary" data-action="create-meeting">ابدأ الاجتماع</button>' +
      '<p class="hint">كل موظف بيدخل بمداخلة من دوره، والمقرّر بيلخّص القرارات في الآخر — كله بيتسجل في التقارير.</p></div>';

    var list = state.meetings.length ? state.meetings.map(function (m) {
      var running = m.status === 'running';
      return '<div class="card" style="margin-bottom:12px">' +
        '<div class="report-head"><div><b>' + esc(m.topic) + '</b>' +
        '<div class="report-meta">' + fmtDate(m.createdAt) + ' · ' + m.agentIds.length + ' مشارك · ' +
        (running ? '<span style="color:#ffd8a8">جاري</span>' : 'خلص') + '</div></div>' +
        '<span class="pill">' + (m.mode === 'live' ? 'مباشر' : 'تجريبي') + '</span></div>' +
        '<div style="margin-top:10px">' + (m.transcript || []).map(function (t) {
          return '<div style="margin-bottom:8px"><b style="font-size:12.5px">' + esc(t.agentName) + '</b>' +
            '<span class="report-meta"> · ' + esc(t.role) + '</span>' +
            '<div style="font-size:12.5px;color:#cfd9ee;line-height:1.8">' + mdLite(t.text) + '</div></div>';
        }).join('') + (running && !m.transcript.length ? '<div class="empty">الموظفين بيدخلوا الاجتماع…</div>' : '') + '</div>' +
        (m.summary ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;color:#9fb4ff">محضر الاجتماع</summary>' +
          '<div class="report-body">' + mdLite(m.summary) + '</div></details>' : '') +
        '</div>';
    }).join('') : '<div class="card"><div class="empty">مفيش اجتماعات لسه — اعمل أول اجتماع فوق</div></div>';

    return pageHead('اجتماع', 'اجتماعات الشركة ومداخلات كل موظف', '') + form + list;
  }

  function viewReports() {
    var list = state.reports.length ? state.reports.map(function (r) {
      return '<div class="report-item">' +
        '<div class="report-head"><div><div class="report-title">' + esc(r.title) + '</div>' +
        '<div class="report-meta">' + esc(r.agentName || '') + (r.dept ? ' · ' + esc(r.dept) : '') + ' · ' + fmtDate(r.createdAt) +
        ' · ' + (r.kind === 'meeting' ? 'محضر اجتماع' : 'تقرير مهمة') + '</div></div>' +
        '<span class="pill ' + (r.mode === 'live' ? 'done' : '') + '">' + (r.mode === 'live' ? 'مباشر' : 'تجريبي') + '</span></div>' +
        '<details style="margin-top:8px"><summary style="cursor:pointer;font-size:12.5px;color:#9fb4ff">اقرا التقرير</summary>' +
        '<div class="report-body">' + mdLite(r.body) + '</div></details></div>';
    }).join('') : '<div class="card"><div class="empty">مفيش تقارير لسه — شغّل مهمة أو اجتماع والتقرير هيظهر هنا</div></div>';
    return pageHead('التقارير', 'كل شغل خلص ومحاضر الاجتماعات', '') + '<div class="card">' + list + '</div>';
  }

  function viewHire() {
    return pageHead('وظّف', 'ضيف موظف جديد للمكتب — هيتوزّع على مكتب فاضي على طول', '') +
      '<div class="card" style="max-width:620px">' +
      '<label class="field"><span>الاسم</span><input type="text" id="hire-name" placeholder="مثال: هبة مصطفى" /></label>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>الدور الوظيفي</span><input type="text" id="hire-role" placeholder="مثال: مسؤولة تسويق" /></label>' +
      '<label class="field"><span>القسم</span><input type="text" id="hire-dept" placeholder="مثال: قسم التسويق" /></label>' +
      '</div>' +
      '<label class="field"><span>تعليمات الموظف (أسلوبه وشغله)</span><textarea id="hire-instructions" placeholder="مثال: تكتب إعلانات قصيرة بالعامية، بتبدأ بفكرة واحدة واضحة، وبتسأل قبل ما تفترض."></textarea></label>' +
      '<button class="btn btn-primary" data-action="create-agent">وظّفه</button>' +
      '<p class="hint">بدون مفتاح API الموظف بيشتغل بمخرجات تجريبية موسومة بوضوح. حطّ مفتاحك من الإعدادات وهو يشتغل بالموديل نفسه.</p>' +
      '</div>';
  }

  function viewSettings() {
    var s = state.settings;
    return pageHead('الإعدادات', 'تشغيل الموظفين بمفتاح API بتاعك — أو سيبها تجريبي', '') +
      '<div class="card" style="max-width:640px">' +
      '<label class="field"><span>مزوّد الموديل</span><select id="set-provider" disabled>' +
      '<option value=""' + (s.provider === '' ? ' selected' : '') + '>بدون مفتاح — وضع تجريبي</option>' +
      '<option value="openai"' + (s.provider === 'openai' ? ' selected' : '') + '>OpenAI</option>' +
      '<option value="anthropic"' + (s.provider === 'anthropic' ? ' selected' : '') + '>Anthropic</option>' +
      '<option value="gemini"' + (s.provider === 'gemini' ? ' selected' : '') + '>Google Gemini</option>' +
      '</select></label>' +
      '<label class="field"><span>مفتاح API ' + (s.hasKey ? '(محفوظ محليًا — اكتب مفتاح جديد لو عايز تغيّره)' : '') + '</span>' +
      '<input type="password" id="set-key" disabled placeholder="مش متاح في النسخة الساكنة" /></label>' +
      '<label class="field"><span>الموديل (اختياري)</span><input type="text" id="set-model" value="' + esc(s.model || '') + '" placeholder="gpt-4o-mini / claude-3-5-haiku-latest / gemini-2.0-flash" /></label>' +
      '<p class="hint">النسخة الساكنة دي شغالة بوضع تجريبي بالكامل: مفيش سيرفر ومفيش مفاتيح، وكل البيانات محفوظة في المتصفح على جهازك (localStorage). لو عايز الموظفين يشتغلوا بموديل حقيقي، شغّل نسخة Node من نفس المشروع وحط مفتاحك من الإعدادات هناك.</p>' +
      '<button class="btn btn-sm" data-action="reset-local">رجّع البيانات الافتراضية</button>' +
      '</div>' + settingsTeam() + settingsDepts() + settingsAccess();
  }

  function settingsTeam() {
    var rows = (state.agents || []).map(function (a) {
      return '<div class="set-row" data-agent-row="' + a.id + '">' +
        '<div class="set-main"><b>' + esc(a.name) + '</b>' + (a.demo ? ' <span class="tag-demo">تجريبي</span>' : '') +
        '<small>' + esc(a.role) + ' · ' + esc(a.dept) + '</small>' +
        '<small class="set-duty">' + esc(a.duty || a.instructions || 'مفيش مسؤوليات مكتوبة') + '</small></div>' +
        '<div class="set-actions">' +
        '<button class="btn btn-sm" data-action="edit-person" data-id="' + a.id + '">تعديل</button>' +
        (a.manager ? '' : '<button class="btn btn-sm btn-ghost btn-danger" data-action="del-person" data-id="' + a.id + '">حذف</button>') +
        '</div></div>';
    }).join('');
    return '<div class="card" style="margin-top:14px"><h3>الفريق (' + state.agents.length + ')</h3>' +
      '<p class="hint">تعديل الاسم والدور والقسم والمسؤوليات، أو ضيف شخص جديد. العناصر المعلّمة «تجريبي» بيانات عرض ومسموح تحذفها.</p>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="set-add"><input type="text" id="person-name" placeholder="الاسم" />' +
      '<input type="text" id="person-role" placeholder="الدور" />' +
      '<input type="text" id="person-dept" placeholder="القسم" />' +
      '<input type="text" id="person-duty" placeholder="المسؤوليات" />' +
      '<button class="btn btn-primary btn-sm" data-action="add-person">ضيف</button></div></div>';
  }

  function settingsDepts() {
    var rows = (state.depts || []).map(function (d) {
      var n = (state.agents || []).filter(function (a) { return a.dept === d.name; }).length;
      return '<div class="set-row"><div class="set-main"><b>' + esc(d.name) + '</b>' +
        '<small>' + n + ' شخص · ' + (d.demo ? 'تجريبي' : 'بيانات حقيقية') + '</small></div>' +
        '<div class="set-actions"><button class="btn btn-sm btn-ghost btn-danger" data-action="del-dept" data-id="' + d.id + '">حذف</button></div></div>';
    }).join('');
    return '<div class="card" style="margin-top:14px"><h3>الأقسام والمشاريع (' + (state.depts || []).length + ')</h3>' +
      '<div class="set-list">' + rows + '</div>' +
      '<div class="set-add"><input type="text" id="dept-name" placeholder="اسم قسم أو مشروع جديد" />' +
      '<button class="btn btn-primary btn-sm" data-action="add-dept">ضيف</button></div></div>';
  }

  function settingsAccess() {
    var mode = state.mode || 'owner';
    var modes = [['owner', 'المالك — كل حاجة'], ['team', 'الفريق — الشغل المسموح بس'], ['client', 'عميل — مشروعه ومخرجاته']];
    return '<div class="card" style="margin-top:14px"><h3>الصلاحيات والوضع</h3>' +
      '<p class="hint">تبديل بسيط للعرض بس (مفيش حسابات ولا تسجيل دخول في النسخة الساكنة). المالك بيشوف كل حاجة، الفريق بيشوف الشغل، والعميل بيشوف مشروعه ومخرجاته فقط.</p>' +
      '<div class="mode-row">' + modes.map(function (m) {
        return '<button class="btn btn-sm' + (mode === m[0] ? ' btn-primary' : '') + '" data-action="set-mode" data-mode="' + m[0] + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="mode-row" style="margin-top:12px">' +
      '<button class="btn btn-sm' + (state.showLeads ? ' btn-primary' : '') + '" data-action="toggle-leads">' +
      (state.showLeads ? 'قسم العملاء المحتملين ظاهر' : 'قسم العملاء المحتملين مخفي') + '</button>' +
      '<button class="btn btn-sm btn-danger" data-action="purge-demo">امسح كل البيانات التجريبية</button>' +
      '</div></div>';
  }

  // ---------------- درج الموظف ----------------
  function openAgent(id) {
    var a = state.agents.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    var st = STATUS[a.status] || STATUS.available;
    var tasks = state.tasks.filter(function (t) { return t.agentId === a.id; });
    var reports = state.reports.filter(function (r) { return r.agentId === a.id; }).slice(0, 3);
    var lastAt = '';
    tasks.forEach(function (t) {
      [t.createdAt, t.finishedAt, (t.handoff && t.handoff[0] ? t.handoff[0].at : '')].forEach(function (x) { if (x && x > lastAt) lastAt = x; });
    });
    reports.forEach(function (r) { if (r.createdAt && r.createdAt > lastAt) lastAt = r.createdAt; });
    var drawer = document.getElementById('drawer');
    drawer.innerHTML =
      '<div class="drawer-head"><div>' +
      '<h2 class="dw-name">' + esc(a.name) + '</h2>' +
      '<p class="dw-role">' + esc(a.role) + ' · ' + esc(a.dept) + (a.demo ? ' · <span class="tag-demo">دور تجريبي</span>' : '') + '</p>' +
      '<div class="dw-status"><span class="dot ' + st.cls + '"></span>' + st.ar +
      (lastAt ? ' <span class="dw-last">آخر تحديث: ' + fmtDate(lastAt) + '</span>' : '') + '</div>' +
      '<div class="dw-duty">المسؤوليات: <b>' + esc(a.duty || a.instructions || 'لسه مش مكتوبة') + '</b></div>' +
      '<div class="dw-now">شغال دلوقتي على: <b>' + esc((tasks.filter(function (t) { return t.status === 'doing'; })[0] || {}).title || (a.duty || 'مفيش مهمة مفتوحة')) + '</b></div>' +
      '</div><button class="icon-btn" data-action="close-drawer" aria-label="قفل">✕</button></div>' +
      '<div class="drawer-body">' +
      '<div class="dw-section"><h4>تعليمات الموظف</h4>' +
      '<div class="dw-instructions" id="dw-inst">' + esc(a.instructions || 'مفيش تعليمات مسجلة') + '</div>' +
      '<button class="btn btn-sm" style="margin-top:8px" data-action="edit-inst" data-id="' + a.id + '">عدّل التعليمات</button></div>' +

      '<div class="dw-section"><h4>كلّفه بمهمة</h4>' +
      '<label class="field"><span>عنوان المهمة</span><input type="text" id="dw-task-title" placeholder="المهمة المطلوبة" /></label>' +
      '<label class="field"><span>تفاصيل</span><textarea id="dw-task-detail" placeholder="اختياري"></textarea></label>' +
      '<button class="btn btn-primary btn-sm" data-action="assign-task" data-id="' + a.id + '">ابدأ الشغل</button></div>' +

      '<div class="dw-section"><h4>مهامه (' + tasks.length + ')</h4>' +
      (tasks.length ? tasks.map(function (t) {
        return '<div class="dw-task"><span>' + esc(t.title) +
          ((t.handoff && t.handoff[0]) ? '<small class="dw-hand">سلّمها ' + esc(t.handoff[0].fromName) + ' لـ ' + esc(t.handoff[0].toName) + (t.handoff[0].nextStep ? ' · الجاي: ' + esc(t.handoff[0].nextStep) : '') + '</small>' : '') +
          '</span>' +
          '<span style="display:flex;gap:6px;align-items:center"><span class="pill ' + t.status + '">' + TASK_STATUS[t.status] + '</span>' +
          (t.status === 'done' ? '<button class="btn btn-sm" data-action="show-result" data-id="' + t.id + '">الناتج</button>' : '') +
          '</span></div>';
      }).join('') : '<div class="empty">مفيش مهام لسه</div>') + '</div>' +

      '<div class="dw-section"><h4>آخر تقاريره</h4>' +
      (reports.length ? reports.map(function (r) {
        return '<div class="dw-task"><span>' + esc(r.title) + '</span><span class="report-meta">' + fmtDate(r.createdAt) + '</span></div>';
      }).join('') : '<div class="empty">مفيش تقارير</div>') + '</div>' +

      (window.MawaSections ? window.MawaSections.agentExtras(a) : '') +
      '<div class="dw-section"><h4>الحالة</h4>' +
      '<select id="dw-status">' + Object.keys(STATUS).map(function (k) {
        return '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + STATUS[k].ar + '</option>';
      }).join('') + '</select>' +
      '<button class="btn btn-sm" style="margin-top:8px" data-action="save-status" data-id="' + a.id + '">حدّث الحالة</button>' +
      '<button class="btn btn-sm btn-danger" style="margin-top:8px;margin-inline-start:6px" data-action="fire-agent" data-id="' + a.id + '">شيله من الشركة</button>' +
      '</div></div>';
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.getElementById('overlay').classList.add('show');
  }

  function closeDrawer() {
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('drawer').setAttribute('aria-hidden', 'true');
    document.getElementById('overlay').classList.remove('show');
  }

  // ---------------- الإجراءات ----------------
  async function doAction(action, id, el) {
    try {
      if (window.MawaActions && window.MawaActions[action]) {
        return await window.MawaActions[action](id, el);
      }
      if (action === 'nav') { setView(el.dataset.view); return; }
      if (action === 'open-agent') { openAgent(id); return; }
      if (action === 'close-drawer') { closeDrawer(); return; }
      if (action === 'create-agent') {
        var name = document.getElementById('hire-name').value.trim();
        var role = document.getElementById('hire-role').value.trim();
        if (!name || !role) { toast('اكتب الاسم والدور', true); return; }
        await api('/agents', {
          method: 'POST',
          body: JSON.stringify({
            name: name, role: role,
            dept: document.getElementById('hire-dept').value.trim(),
            instructions: document.getElementById('hire-instructions').value.trim()
          })
        });
        toast('اتعيّن ' + name + ' في الشركة');
        lastSignature = '';
        await loadState();
        setView('office');
        return;
      }
      if (action === 'create-task') {
        var title = document.getElementById('task-title').value.trim();
        if (!title) { toast('اكتب عنوان المهمة', true); return; }
        await api('/tasks', {
          method: 'POST',
          body: JSON.stringify({
            title: title,
            detail: document.getElementById('task-detail').value.trim(),
            agentId: document.getElementById('task-agent').value,
            project: (document.getElementById('task-project') || {}).value || '',
            dueAt: (document.getElementById('task-due') || {}).value || '',
            output: (document.getElementById('task-output') || {}).value || ''
          })
        });
        toast('اتضافت المهمة');
        await loadState();
        return;
      }
      if (action === 'assign-task') {
        var t2 = document.getElementById('dw-task-title').value.trim();
        if (!t2) { toast('اكتب المهمة الأول', true); return; }
        var created = await api('/tasks', {
          method: 'POST',
          body: JSON.stringify({ title: t2, detail: document.getElementById('dw-task-detail').value.trim(), agentId: id })
        });
        await api('/tasks/' + created.task.id + '/run', { method: 'POST' });
        toast('الموظف بدأ الشغل');
        closeDrawer();
        await loadState();
        setView('tasks');
        return;
      }
      if (action === 'run-task') {
        await api('/tasks/' + id + '/run', { method: 'POST' });
        toast('بدأ التنفيذ');
        await loadState();
        return;
      }
      if (action === 'del-task') {
        var gone = state.tasks.filter(function (t) { return t.id === id; })[0];
        if (!confirm('تحذف مهمة «' + (gone ? gone.title : '') + '»؟ مش هترجع تاني.')) return;
        await api('/tasks/' + id, { method: 'DELETE' });
        await loadState();
        return;
      }
      if (action === 'show-result') {
        var task = state.tasks.filter(function (t) { return t.id === id; })[0];
        if (!task) return;
        var drawer = document.getElementById('drawer');
        drawer.innerHTML = '<div class="drawer-head"><div><h2 class="dw-name">' + esc(task.title) + '</h2>' +
          '<p class="dw-role">' + TASK_STATUS[task.status] + ' · ' + (task.mode === 'live' ? 'مباشر' : 'وضع تجريبي') + '</p></div>' +
          '<button class="icon-btn" data-action="close-drawer">✕</button></div>' +
          '<div class="drawer-body"><div class="report-body" style="max-height:none">' + mdLite(task.result || 'لسه مفيش ناتج') + '</div></div>';
        drawer.classList.add('open');
        document.getElementById('overlay').classList.add('show');
        return;
      }
      if (action === 'create-meeting') {
        var topic = document.getElementById('meeting-topic').value.trim();
        var picks = Array.prototype.slice.call(document.querySelectorAll('#meeting-agents input:checked')).map(function (i) { return i.value; });
        if (!topic) { toast('اكتب موضوع الاجتماع', true); return; }
        if (!picks.length) { toast('اختار موظف واحد على الأقل', true); return; }
        await api('/meetings', { method: 'POST', body: JSON.stringify({ topic: topic, agentIds: picks }) });
        toast('الاجتماع بدأ');
        await loadState();
        return;
      }
      if (action === 'save-settings') {
        var provider = document.getElementById('set-provider').value;
        var key = document.getElementById('set-key').value.trim();
        await api('/settings', {
          method: 'POST',
          body: JSON.stringify({ provider: provider, apiKey: key, model: document.getElementById('set-model').value.trim() })
        });
        toast(provider ? 'الإعدادات اتحفظت' : 'رجعنا للوضع التجريبي');
        await loadState();
        return;
      }
      if (action === 'clear-key') {
        await api('/settings', { method: 'POST', body: JSON.stringify({ provider: '', apiKey: '', model: '' }) });
        toast('اتمسح المفتاح');
        await loadState();
        return;
      }
      if (action === 'save-status') {
        await api('/agents/' + id, { method: 'PATCH', body: JSON.stringify({ status: document.getElementById('dw-status').value }) });
        toast('اتحدّثت الحالة');
        closeDrawer();
        await loadState();
        return;
      }
      if (action === 'edit-inst') {
        var box = document.getElementById('dw-inst');
        var current = (state.agents.filter(function (a) { return a.id === id; })[0] || {}).instructions || '';
        box.innerHTML = '<textarea id="dw-inst-text" style="min-height:110px">' + esc(current) + '</textarea>' +
          '<button class="btn btn-sm btn-primary" style="margin-top:8px" data-action="save-inst" data-id="' + id + '">احفظ</button>';
        return;
      }
      if (action === 'save-inst') {
        await api('/agents/' + id, { method: 'PATCH', body: JSON.stringify({ instructions: document.getElementById('dw-inst-text').value }) });
        toast('اتحفظت التعليمات');
        openAgent(id);
        await loadState();
        return;
      }
      if (action === 'fire-agent') {
        var ag = state.agents.filter(function (a) { return a.id === id; })[0];
        if (!confirm('متأكد إنك عايز تشيل ' + (ag ? ag.name : 'الموظف') + ' من الشركة؟')) return;
        await api('/agents/' + id, { method: 'DELETE' });
        closeDrawer();
        toast('اتشال من الشركة');
        lastSignature = '';
        await loadState();
        return;
      }
    } catch (err) {
      toast(err.message || 'حصل خطأ', true);
    }
  }

  // ---------------- الأحداث ----------------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action]');
    if (t) {
      if (t.tagName === 'INPUT') return; // الـ checkbox بيتعامل معاه في حدث change
      e.preventDefault();
      doAction(t.dataset.action, t.dataset.id, t);
      return;
    }
    var label = e.target.closest('[data-agent]');
    if (label) {
      if (label.classList.contains('chip')) focusAgentInScene(label.dataset.agent);
      openAgent(label.dataset.agent);
      return;
    }
    var navItem = e.target.closest('.nav-item');
    if (navItem) { setView(navItem.dataset.view); }
  });

  document.getElementById('overlay').addEventListener('click', closeDrawer);

  document.addEventListener('change', function (e) {
    var item = e.target.closest('[data-agent-pick]');
    if (item) item.classList.toggle('on', e.target.checked);
  });

  // تكبير وتصغير المشهد (المحرّك بيتعامل مع السحب والعجلة بنفسه)
  document.getElementById('zoom-in').addEventListener('click', function () {
    if (office) office.zoomBy(1.28);
  });
  document.getElementById('zoom-out').addEventListener('click', function () {
    if (office) office.zoomBy(1 / 1.28);
  });
  document.getElementById('zoom-reset').addEventListener('click', function () {
    if (office) office.unfocus();
  });

  document.getElementById('btn-activity').addEventListener('click', function () { setView('system'); });

  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-hud-dept]');
    if (!f) return;
    e.preventDefault();
    var d = f.getAttribute('data-hud-dept') || '';
    if (window.MawaManager) window.MawaManager.showDept(d);
    renderHud();
    if (d) {
      var first = (state.agents || []).filter(function (a) { return a.dept === d && !a.manager; })[0];
      if (first && office) office.focus(first.id);
    } else if (office) {
      office.unfocus();
    }
  });

  // ساعة
  function tickClock() {
    var d = new Date();
    var txt = d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' +
      d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('clock').textContent = txt;
  }

  // أيقونات القائمة
  document.querySelectorAll('.nav-ic').forEach(function (el) {
    var name = el.dataset.icon;
    if (ICONS[name]) {
      el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    }
  });

  window.addEventListener('resize', function () {
    if (office && currentView === 'office') office.resize();
  });

  // ---------------- الواجهة المشتركة مع أقسام الشركة ----------------
  window.MawaCtx = {
    getState: function () { return state; },
    api: api,
    esc: esc,
    toast: toast,
    fmtDate: fmtDate,
    mdLite: mdLite,
    agentOptions: agentOptions,
    openAgent: function (id) { openAgent(id); },
    setView: function (name) { setView(name); },
    paintHud: function () { renderHud(); },
    officeRefresh: function () {
      lastSignature = '';
      if (office) office.setState(state);
      if (currentView === 'office' || currentView === 'manager') {
        var cv = currentView;
        currentView = 'office';
        renderOffice();
        currentView = cv;
      }
    },
    refresh: async function () {
      await loadState();
      if (currentView !== 'office' && currentView !== 'manager') renderView(currentView);
    }
  };

  // ---------------- التشغيل ----------------
  function kickOffice() {
    if (currentView === 'office' || currentView === 'manager') renderOffice();
  }
  document.addEventListener('DOMContentLoaded', kickOffice);
  window.addEventListener('load', function () { setTimeout(kickOffice, 0); });
  [0, 60, 200, 500, 1000, 2000, 3500].forEach(function (t) { setTimeout(kickOffice, t); });
  requestAnimationFrame(kickOffice);
  if (window.ResizeObserver) {
    try {
      var ro = new ResizeObserver(function () { kickOffice(); });
      var cv0 = document.getElementById('scene');
      if (cv0) ro.observe(cv0);
    } catch (e) {}
  }
  tickClock();
  setInterval(tickClock, 30000);
  (window.MawaLocal && window.MawaLocal.loadData ? window.MawaLocal.loadData() : Promise.resolve(null))
    .then(function () { return loadState(); })
    .then(function () {
    var hash = location.hash.replace(/^#\/?/, '');
    if (hash.indexOf('agent/') === 0) {
      setView('office');
      openAgent(hash.slice('agent/'.length));
    } else if (hash && (NAV_TITLES[hash] || hash === 'office')) {
      setView(hash);
    } else {
      setView('office');
    }
    pollTimer = setInterval(loadState, 2500);
  });
})();
