/* MAWA HQ — أقسام الشركة السبعة: مكالمات، سوشيال، مرشدون، مقررات، منصات، مهارات، وثائق
   كل قسم بيقرا ويكتب في نفس الحالة (data/db.json) وبيستخدم نفس تنسيق الصفحات. */
(function () {
  'use strict';

  var PLATFORMS = [['facebook', 'فيسبوك'], ['tiktok', 'تيك توك'], ['instagram', 'إنستجرام'], ['youtube', 'يوتيوب']];
  var POST_STATUS = [['idea', 'فكرة'], ['written', 'مكتوب'], ['ready', 'جاهز'], ['published', 'منشور']];
  var PLATFORM_LABEL = {};
  PLATFORMS.forEach(function (p) { PLATFORM_LABEL[p[0]] = p[1]; });
  var STATUS_LABEL = {};
  POST_STATUS.forEach(function (p) { STATUS_LABEL[p[0]] = p[1]; });

  function ctx() { return window.MawaCtx; }
  function S() { return ctx().getState(); }
  function esc(s) { return ctx().esc(s); }
  function fmt(iso) { return ctx().fmtDate(iso); }
  function md(t) { return ctx().mdLite(t); }
  function refresh() { return ctx().refresh(); }
  function agentName(id) {
    var a = (S().agents || []).filter(function (x) { return x.id === id; })[0];
    return a ? a.name : '';
  }
  function agentOptions(selected) {
    return '<option value="">— اختار موظف —</option>' + (S().agents || []).map(function (a) {
      return '<option value="' + a.id + '"' + (selected === a.id ? ' selected' : '') + '>' + esc(a.name) + ' — ' + esc(a.role) + '</option>';
    }).join('');
  }
  function head(title, sub, actions) {
    return '<div class="page-head"><div><h2 class="page-title">' + esc(title) + '</h2>' +
      '<p class="page-sub">' + sub + '</p></div><div class="page-actions">' + (actions || '') + '</div></div>';
  }
  function card(inner, style) {
    return '<div class="card"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>';
  }
  function stat(rows) {
    return '<div class="grid grid-3" style="margin-bottom:14px">' + rows.map(function (r) {
      return '<div class="card" style="padding:12px 14px"><div style="font-size:11.5px;color:var(--muted)">' + r[0] +
        '</div><div style="font-size:20px;font-weight:700;margin-top:4px">' + r[1] + '</div></div>';
    }).join('') + '</div>';
  }
  function slotLabel(slot) {
    if (!slot) return 'بدون ميعاد';
    var parts = String(slot).split('T');
    return parts[0] + (parts[1] ? ' · ' + parts[1] : '');
  }

  // ===================== مكالمات =====================
  function viewCalls() {
    var calls = S().calls || [];
    var totalMin = calls.reduce(function (a, c) { return a + (Number(c.durationMin) || 0); }, 0);
    var form = card('<h3>سجّل مكالمة</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>موضوع المكالمة</span><input type="text" id="call-topic" placeholder="مثال: متابعة عرض السعر" /></label>' +
      '<label class="field"><span>الموظف اللي اتكلم</span><select id="call-agent">' + agentOptions('') + '</select></label>' +
      '<label class="field"><span>الطرف التاني</span><input type="text" id="call-party" placeholder="اسم العميل أو الشركة" /></label>' +
      '<label class="field"><span>المدة (دقيقة)</span><input type="text" id="call-duration" inputmode="numeric" value="10" /></label>' +
      '</div>' +
      '<label class="field"><span>نتيجة المكالمة</span><textarea id="call-outcome" placeholder="اللي اتفقنا عليه والخطوة الجاية"></textarea></label>' +
      '<button class="btn btn-primary" data-action="create-call">احفظ المكالمة</button>', 'margin-bottom:14px');

    var rows = calls.length ? '<table class="simple"><thead><tr><th>الموظف</th><th>الموضوع</th><th>الطرف التاني</th><th>المدة</th><th>النتيجة</th><th>التاريخ</th><th></th></tr></thead><tbody>' +
      calls.map(function (c) {
        return '<tr><td><button class="btn btn-sm btn-ghost" data-action="open-agent" data-id="' + c.agentId + '">' + esc(agentName(c.agentId) || '—') + '</button></td>' +
          '<td>' + esc(c.topic) + '</td><td>' + esc(c.party || '—') + '</td>' +
          '<td>' + (Number(c.durationMin) || 0) + ' د</td>' +
          '<td style="color:var(--muted);font-size:12px">' + esc(c.outcome || '') + '</td>' +
          '<td style="color:var(--muted-2);font-size:11.5px">' + fmt(c.at || c.createdAt) + '</td>' +
          '<td><button class="btn btn-sm btn-ghost" data-action="del-call" data-id="' + c.id + '">حذف</button></td></tr>';
      }).join('') + '</tbody></table>' : '<div class="empty">مفيش مكالمات مسجلة لسه</div>';

    return head('مكالمات', 'كل مكالمة اتعملت، مين اللي اتكلم، وطلعت بإيه', '') +
      stat([['عدد المكالمات', calls.length], ['إجمالي الدقايق', totalMin], ['موظفين اتكلموا', new Set(calls.map(function (c) { return c.agentId; })).size]]) +
      form + card('<h3>سجل المكالمات</h3>' + rows);
  }

  // ===================== استوديو السوشيال =====================
  function viewSocial() {
    var posts = S().posts || [];
    var form = card('<h3>منشور جديد</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>العنوان</span><input type="text" id="post-title" placeholder="مثال: الأرض مش كورة كاملة" /></label>' +
      '<label class="field"><span>المنصة</span><select id="post-platform">' +
      PLATFORMS.map(function (p) { return '<option value="' + p[0] + '">' + p[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>ميعاد النشر</span><input type="datetime-local" id="post-slot" /></label>' +
      '<label class="field"><span>الكاتب</span><select id="post-agent">' + agentOptions('') + '</select></label>' +
      '</div>' +
      '<label class="field"><span>نص المنشور / السكربت</span><textarea id="post-body" placeholder="اكتب النص هنا"></textarea></label>' +
      '<button class="btn btn-primary" data-action="create-post">ضيف للطابور</button>', 'margin-bottom:14px');

    var board = '<div class="kanban kanban-4">' + PLATFORMS.map(function (p) {
      var list = posts.filter(function (x) { return x.platform === p[0]; });
      return '<div class="col"><div class="col-head"><b>' + p[1] + '</b><span>' + list.length + '</span></div>' +
        (list.length ? list.map(function (post) {
          var idx = POST_STATUS.findIndex(function (s) { return s[0] === post.status; });
          var next = POST_STATUS[Math.min(idx + 1, POST_STATUS.length - 1)];
          return '<div class="task-card">' +
            '<div class="t-title">' + esc(post.title) + '</div>' +
            '<div class="t-meta"><span class="pill ' + (post.status === 'published' ? 'done' : post.status === 'ready' ? 'doing' : '') + '">' + STATUS_LABEL[post.status] + '</span>' +
            '<span>' + slotLabel(post.slot) + '</span></div>' +
            (post.body ? '<div class="hint" style="margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(post.body) + '</div>' : '') +
            '<div class="t-actions">' +
            (idx < POST_STATUS.length - 1 ? '<button class="btn btn-sm btn-primary" data-action="advance-post" data-id="' + post.id + '">→ ' + next[1] + '</button>' : '') +
            '<button class="btn btn-sm btn-ghost" data-action="del-post" data-id="' + post.id + '">حذف</button>' +
            '</div></div>';
        }).join('') : '<div class="empty">فاضي</div>') + '</div>';
    }).join('') + '</div>';

    var schedule = posts.filter(function (p) { return p.status !== 'published'; }).map(function (p) {
      return '<div class="kv"><span>' + slotLabel(p.slot) + ' — ' + esc(p.title) + ' <span class="pill">' + PLATFORM_LABEL[p.platform] + '</span></span>' +
        '<b style="font-weight:500">' + STATUS_LABEL[p.status] + '</b></div>';
    }).join('') || '<div class="empty">مفيش حاجة مجدولة</div>';

    return head('استوديو السوشيال', 'طابور المنشورات على كل منصة من الفكرة للنشر', '') +
      form + board +
      '<div style="height:14px"></div>' + card('<h3>الجدول الجاي</h3>' + schedule);
  }

  // ===================== المرشدون =====================
  function viewMentors() {
    var mentors = S().mentors || [];
    var form = card('<h3>مرشد جديد</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>اسم المرشد</span><input type="text" id="mentor-name" placeholder="مثال: مرشد المبيعات" /></label>' +
      '<label class="field"><span>التخصص</span><input type="text" id="mentor-speciality" placeholder="مثال: مبيعات ومتابعة عملاء" /></label>' +
      '</div>' +
      '<label class="field"><span>وصف قصير</span><input type="text" id="mentor-bio" placeholder="بيشتغل إزاي وفي إيه" /></label>' +
      '<button class="btn btn-primary" data-action="create-mentor">ضيف المرشد</button>', 'margin-bottom:14px');

    var list = mentors.length ? mentors.map(function (m) {
      var notes = m.notes || [];
      var qa = m.qa || [];
      return '<div class="card" style="margin-bottom:12px">' +
        '<div class="report-head"><div><div class="report-title">' + esc(m.name) + ' <span class="pill">' + esc(m.speciality) + '</span></div>' +
        '<div class="report-meta">' + esc(m.bio || '') + ' · ' + notes.length + ' ملاحظة · ' + qa.length + ' سؤال</div></div>' +
        '<button class="btn btn-sm btn-ghost" data-action="del-mentor" data-id="' + m.id + '">حذف</button></div>' +

        '<div style="margin-top:12px"><div class="hint" style="margin-bottom:6px">اسأله أي حاجة وهو بيجاوب من ملاحظاته</div>' +
        '<div style="display:flex;gap:8px"><input type="text" data-ask="' + m.id + '" placeholder="مثال: أبدأ الفيديو إزاي؟" style="flex:1" />' +
        '<button class="btn btn-sm btn-primary" data-action="ask-mentor" data-id="' + m.id + '">اسأل</button></div></div>' +

        (qa.length ? '<div style="margin-top:10px">' + qa.slice(0, 3).map(function (q) {
          return '<div style="margin-bottom:8px"><div style="font-size:12px;color:#9fb4ff">' + esc(q.question) + '</div>' +
            '<div class="report-body" style="max-height:none;margin-top:4px">' + md(q.answer) + '</div></div>';
        }).join('') + '</div>' : '') +

        '<details style="margin-top:8px"' + (notes.length ? '' : ' open') + '><summary style="cursor:pointer;font-size:12.5px;color:#9fb4ff">مكتبة الملاحظات (' + notes.length + ')</summary>' +
        '<div style="margin-top:8px">' + (notes.length ? notes.map(function (n) {
          return '<div class="dw-task" style="align-items:flex-start"><span><b style="font-size:12.5px">' + esc(n.title) + '</b>' +
            '<div style="color:var(--muted);font-size:12px;line-height:1.7;margin-top:2px">' + esc(n.body) + '</div></span>' +
            '<button class="btn btn-sm btn-ghost" data-action="del-note" data-id="' + m.id + '" data-note="' + n.id + '">حذف</button></div>';
        }).join('') : '<div class="empty">مفيش ملاحظات</div>') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
        '<input type="text" data-note-title="' + m.id + '" placeholder="عنوان الملاحظة" style="flex:1;min-width:120px" />' +
        '<input type="text" data-note-body="' + m.id + '" placeholder="نص الملاحظة" style="flex:2;min-width:160px" />' +
        '<button class="btn btn-sm" data-action="add-note" data-id="' + m.id + '">أضف</button></div>' +
        '</details></div>';
    }).join('') : '<div class="card"><div class="empty">مفيش مرشدين لسه</div></div>';

    return head('المرشدون', 'مرشدون متخصصون، كل واحد ليه مكتبة ملاحظات بتجاوب مكانه', '') + form + list;
  }

  // ===================== المقررات =====================
  function viewCourses() {
    var courses = S().courses || [];
    var form = card('<h3>مقرر جديد</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>اسم المقرر</span><input type="text" id="course-title" placeholder="مثال: أساسيات كتابة السكربت" /></label>' +
      '<label class="field"><span>القسم</span><input type="text" id="course-dept" placeholder="مثال: قسم المحتوى" /></label>' +
      '</div>' +
      '<label class="field"><span>وصف</span><input type="text" id="course-desc" placeholder="المقرر بيعلم إيه" /></label>' +
      '<button class="btn btn-primary" data-action="create-course">ضيف المقرر</button>', 'margin-bottom:14px');

    var list = courses.length ? '<div class="grid grid-2">' + courses.map(function (c) {
      var lessons = c.lessons || [];
      var done = lessons.filter(function (l) { return l.done; }).length;
      var pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
      return '<div class="card">' +
        '<div class="report-head"><div><div class="report-title">' + esc(c.title) + '</div>' +
        '<div class="report-meta">' + esc(c.dept || '') + ' · ' + done + '/' + lessons.length + ' درس</div></div>' +
        '<span class="pill ' + (pct === 100 ? 'done' : '') + '">' + pct + '%</span></div>' +
        '<div class="progress" style="margin:10px 0;background:linear-gradient(to left,#6b8cff 0%,#4ade80 ' + pct +
        '%,rgba(255,255,255,0.08) ' + pct + '%,rgba(255,255,255,0.08) 100%)"></div>' +
        (c.description ? '<p style="font-size:12px">' + esc(c.description) + '</p>' : '') +
        lessons.map(function (l) {
          return '<label class="check-item' + (l.done ? ' on' : '') + '" style="width:100%;margin-bottom:6px">' +
            '<input type="checkbox"' + (l.done ? ' checked' : '') + ' data-action="toggle-lesson" data-id="' + c.id + '" data-lesson="' + l.id + '" />' +
            '<span style="flex:1;' + (l.done ? 'opacity:.65' : '') + '">' + esc(l.title) + '</span>' +
            '<button class="btn btn-sm btn-ghost" data-action="del-lesson" data-id="' + c.id + '" data-lesson="' + l.id + '">✕</button></label>';
        }).join('') +
        '<div style="display:flex;gap:6px;margin-top:8px"><input type="text" data-lesson-input="' + c.id + '" placeholder="درس جديد" style="flex:1" />' +
        '<button class="btn btn-sm" data-action="add-lesson" data-id="' + c.id + '">أضف درس</button></div>' +
        '<button class="btn btn-sm btn-ghost" style="margin-top:10px" data-action="del-course" data-id="' + c.id + '">حذف المقرر</button>' +
        '</div>';
    }).join('') + '</div>' : '<div class="card"><div class="empty">مفيش مقررات لسه</div></div>';

    return head('المقررات', 'دورات قصيرة لتأهيل الموظفين على أسلوب الشغل', '') + form + list;
  }

  // ===================== المنصات =====================
  function viewPlatforms() {
    var platforms = S().platforms || [];
    var rows = platforms.map(function (p) {
      return '<tr data-platform-row="' + p.id + '">' +
        '<td><input type="text" value="' + esc(p.name) + '" data-f="name" /></td>' +
        '<td><input type="text" dir="ltr" value="' + esc(p.handle || '') + '" data-f="handle" /></td>' +
        '<td><input type="text" value="' + esc(p.followers || 0) + '" data-f="followers" style="max-width:90px" /></td>' +
        '<td><input type="text" value="' + esc(p.lastPublished || '') + '" data-f="lastPublished" style="max-width:130px" /></td>' +
        '<td><select data-f="status">' +
        [['connected', 'متصل'], ['needs-auth', 'محتاج دخول'], ['paused', 'موقوف']].map(function (s) {
          return '<option value="' + s[0] + '"' + (p.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
        }).join('') + '</select></td>' +
        '<td><input type="text" value="' + esc(p.notes || '') + '" data-f="notes" /></td>' +
        '<td style="white-space:nowrap"><button class="btn btn-sm btn-primary" data-action="save-platform" data-id="' + p.id + '">حفظ</button></td>' +
        '</tr>';
    }).join('');

    var form = card('<h3>منصة جديدة</h3>' +
      '<div class="grid grid-3">' +
      '<label class="field"><span>المنصة</span><input type="text" id="platform-name" placeholder="مثال: تليجرام" /></label>' +
      '<label class="field"><span>الحساب</span><input type="text" id="platform-handle" placeholder="@account" /></label>' +
      '<label class="field"><span>المتابعين</span><input type="text" id="platform-followers" inputmode="numeric" placeholder="0" /></label>' +
      '</div>' +
      '<button class="btn btn-primary" data-action="create-platform">ضيف المنصة</button>', 'margin-bottom:14px');

    return head('المنصات', 'حسابات القنوات والمتابعين وآخر نشر — بتتعدل بإيدك', '') + form +
      card('<h3>الحسابات المرتبطة</h3>' + (platforms.length ?
        '<table class="simple"><thead><tr><th>المنصة</th><th>الحساب</th><th>المتابعين</th><th>آخر نشر</th><th>الحالة</th><th>ملاحظات</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<div class="empty">مفيش منصات لسه</div>') +
        '<p class="hint">الأرقام دي بتتكتب بإيدك دلوقتي. الربط التلقائي بالمنصات (سحب المتابعين والنشر) بيحتاج مفاتيح API لكل منصة — مكانه جاهز في النسخة الجاية.</p>');
  }

  // ===================== المهارات =====================
  function viewSkills() {
    var skills = S().skills || [];
    var form = card('<h3>مهارة جديدة</h3>' +
      '<div class="grid grid-2">' +
      '<label class="field"><span>اسم المهارة</span><input type="text" id="skill-name" placeholder="مثال: كتابة سكربت قصير" /></label>' +
      '<label class="field"><span>وصف</span><input type="text" id="skill-desc" placeholder="المهارة بتعمل إيه" /></label>' +
      '</div>' +
      '<button class="btn btn-primary" data-action="create-skill">ضيف المهارة</button>', 'margin-bottom:14px');

    var list = skills.length ? skills.map(function (s) {
      var ids = s.agentIds || [];
      return '<div class="card" style="margin-bottom:12px">' +
        '<div class="report-head"><div><div class="report-title">' + esc(s.name) + '</div>' +
        '<div class="report-meta">' + esc(s.description || '') + '</div></div>' +
        '<button class="btn btn-sm btn-ghost" data-action="del-skill" data-id="' + s.id + '">حذف</button></div>' +
        '<div class="checklist" style="margin-top:10px">' +
        (ids.length ? ids.map(function (id) {
          return '<span class="check-item on">' + esc(agentName(id) || 'موظف محذوف') +
            ' <button class="btn btn-sm btn-ghost" style="padding:0 4px" data-action="unassign-skill" data-id="' + s.id + '" data-agent="' + id + '">✕</button></span>';
        }).join('') : '<span class="hint">مفيش موظف متسند عليها</span>') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:10px;max-width:420px">' +
        '<select data-skill-agent="' + s.id + '" style="flex:1">' + agentOptions('') + '</select>' +
        '<button class="btn btn-sm" data-action="assign-skill" data-id="' + s.id + '">أسند</button></div></div>';
    }).join('') : '<div class="card"><div class="empty">مفيش مهارات لسه</div></div>';

    return head('المهارات', 'كل مهارة ومين من الموظفين بيعرفها', '') + form + list;
  }

  // ===================== مكتب الوثائق =====================
  function viewDocs() {
    var docs = S().docs || [];
    var depts = [];
    docs.forEach(function (d) { if (d.dept && depts.indexOf(d.dept) === -1) depts.push(d.dept); });

    var form = card('<h3>وثيقة جديدة</h3>' +
      '<div class="grid grid-3">' +
      '<label class="field"><span>العنوان</span><input type="text" id="doc-title" placeholder="مثال: عقد خدمة محتوى" /></label>' +
      '<label class="field"><span>النوع</span><select id="doc-type">' +
      ['عقد', 'تقرير', 'قالب', 'سياسة', 'أخرى'].map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>القسم</span><input type="text" id="doc-dept" placeholder="مثال: قسم المحتوى" /></label>' +
      '<label class="field"><span>المسؤول</span><input type="text" id="doc-owner" placeholder="اسم الموظف" /></label>' +
      '<label class="field"><span>لينك (اختياري)</span><input type="text" id="doc-link" dir="ltr" placeholder="https://..." /></label>' +
      '<label class="field"><span>ملاحظات</span><input type="text" id="doc-notes" placeholder="أي تفاصيل مهمة" /></label>' +
      '</div>' +
      '<button class="btn btn-primary" data-action="create-doc">أضف الوثيقة</button>', 'margin-bottom:14px');

    var rows = docs.map(function (d) {
      var hay = (d.title + ' ' + (d.owner || '') + ' ' + (d.notes || '') + ' ' + (d.type || '')).toLowerCase();
      return '<tr data-doc-row data-search="' + esc(hay) + '" data-dept="' + esc(d.dept || '') + '">' +
        '<td><b>' + esc(d.title) + '</b></td>' +
        '<td><span class="pill">' + esc(d.type || '—') + '</span></td>' +
        '<td>' + esc(d.dept || '—') + '</td>' +
        '<td>' + esc(d.owner || '—') + '</td>' +
        '<td style="color:var(--muted);font-size:12px">' + esc(d.notes || '') + '</td>' +
        '<td>' + (d.link ? '<a href="' + esc(d.link) + '" target="_blank" rel="noopener" style="color:#9fb4ff">فتح</a>' : '—') + '</td>' +
        '<td><button class="btn btn-sm btn-ghost" data-action="del-doc" data-id="' + d.id + '">حذف</button></td></tr>';
    }).join('');

    return head('مكتب الوثائق', 'العقود والتقارير والقوالب ومين مسؤول عنها', '') + form +
      card('<h3>الوثائق (' + docs.length + ')</h3>' +
        '<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">' +
        '<input type="text" id="doc-search" placeholder="ابحث بالعنوان أو المسؤول أو الملاحظات" style="flex:1;min-width:220px" />' +
        '<select id="doc-filter" style="max-width:220px"><option value="">كل الأقسام</option>' +
        depts.map(function (d) { return '<option value="' + esc(d) + '">' + esc(d) + '</option>'; }).join('') + '</select></div>' +
        '<div id="doc-list">' + (docs.length ?
          '<table class="simple"><thead><tr><th>العنوان</th><th>النوع</th><th>القسم</th><th>المسؤول</th><th>ملاحظات</th><th>لينك</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>'
          : '<div class="empty">مفيش وثائق لسه</div>') + '</div>' +
        '<p class="hint">الوثائق دلوقتي سجلات (عنوان + نوع + مسؤول + لينك + ملاحظات). رفع الملفات نفسه جاي في النسخة الجاية.</p>');
  }

  // ===================== فلترة الوثائق بعد الرسم =====================
  function afterRender(name, el) {
    if (name !== 'docs') return;
    var search = el.querySelector('#doc-search');
    var filter = el.querySelector('#doc-filter');
    function apply() {
      var q = (search && search.value || '').trim().toLowerCase();
      var dept = filter && filter.value || '';
      el.querySelectorAll('[data-doc-row]').forEach(function (row) {
        var okQ = !q || (row.dataset.search || '').indexOf(q) !== -1;
        var okD = !dept || row.dataset.dept === dept;
        row.style.display = okQ && okD ? '' : 'none';
      });
    }
    if (search) search.addEventListener('input', apply);
    if (filter) filter.addEventListener('change', apply);
  }

  // ===================== لوحة الموظف: مهاراته ومكالماته =====================
  function agentExtras(agent) {
    var skills = (S().skills || []).filter(function (s) { return (s.agentIds || []).indexOf(agent.id) !== -1; });
    var calls = (S().calls || []).filter(function (c) { return c.agentId === agent.id; }).slice(0, 4);
    var posts = (S().posts || []).filter(function (p) { return p.agentId === agent.id; }).slice(0, 3);
    return '<div class="dw-section"><h4>مهاراته (' + skills.length + ')</h4>' +
      (skills.length ? '<div class="checklist">' + skills.map(function (s) {
        return '<span class="check-item on">' + esc(s.name) + '</span>';
      }).join('') + '</div>' : '<div class="empty">مفيش مهارات متسندة</div>') +
      '<button class="btn btn-sm" style="margin-top:8px" data-action="nav" data-view="skills">أسند مهارة</button></div>' +

      '<div class="dw-section"><h4>مكالماته (' + calls.length + ')</h4>' +
      (calls.length ? calls.map(function (c) {
        return '<div class="dw-task" style="align-items:flex-start"><span>' + esc(c.topic) +
          '<div style="color:var(--muted);font-size:11.5px">' + esc(c.party || '') + ' · ' + (Number(c.durationMin) || 0) + ' د</div></span>' +
          '<span class="report-meta">' + fmt(c.at || c.createdAt) + '</span></div>';
      }).join('') : '<div class="empty">مفيش مكالمات</div>') +
      '<button class="btn btn-sm" style="margin-top:8px" data-action="nav" data-view="calls">سجّل مكالمة</button></div>' +

      '<div class="dw-section"><h4>منشوراته (' + posts.length + ')</h4>' +
      (posts.length ? posts.map(function (p) {
        return '<div class="dw-task"><span>' + esc(p.title) + '</span><span class="pill">' + STATUS_LABEL[p.status] + '</span></div>';
      }).join('') : '<div class="empty">مفيش منشورات</div>') + '</div>';
  }

  // ===================== الإجراءات =====================
  var A = {};

  A['create-call'] = async function () {
    var topic = document.getElementById('call-topic').value.trim();
    if (!topic) return ctx().toast('اكتب موضوع المكالمة', true);
    await ctx().api('/calls', {
      method: 'POST',
      body: JSON.stringify({
        topic: topic,
        agentId: document.getElementById('call-agent').value,
        party: document.getElementById('call-party').value,
        durationMin: Number(document.getElementById('call-duration').value) || 0,
        outcome: document.getElementById('call-outcome').value,
        at: new Date().toISOString()
      })
    });
    ctx().toast('اتسجلت المكالمة');
    await refresh();
  };
  A['del-call'] = async function (id) {
    await ctx().api('/calls/' + id, { method: 'DELETE' });
    await refresh();
  };

  A['create-post'] = async function () {
    var title = document.getElementById('post-title').value.trim();
    if (!title) return ctx().toast('اكتب عنوان المنشور', true);
    await ctx().api('/posts', {
      method: 'POST',
      body: JSON.stringify({
        title: title,
        platform: document.getElementById('post-platform').value,
        slot: document.getElementById('post-slot').value,
        agentId: document.getElementById('post-agent').value,
        body: document.getElementById('post-body').value,
        status: 'idea'
      })
    });
    ctx().toast('اتضاف للطابور');
    await refresh();
  };
  A['advance-post'] = async function (id) {
    var post = (S().posts || []).filter(function (p) { return p.id === id; })[0];
    if (!post) return;
    var idx = POST_STATUS.findIndex(function (s) { return s[0] === post.status; });
    var next = POST_STATUS[Math.min(idx + 1, POST_STATUS.length - 1)][0];
    await ctx().api('/posts/' + id, { method: 'PATCH', body: JSON.stringify({ status: next }) });
    ctx().toast('اتنقل لـ ' + STATUS_LABEL[next]);
    await refresh();
  };
  A['del-post'] = async function (id) {
    await ctx().api('/posts/' + id, { method: 'DELETE' });
    await refresh();
  };

  A['create-mentor'] = async function () {
    var name = document.getElementById('mentor-name').value.trim();
    if (!name) return ctx().toast('اكتب اسم المرشد', true);
    await ctx().api('/mentors', {
      method: 'POST',
      body: JSON.stringify({
        name: name,
        speciality: document.getElementById('mentor-speciality').value,
        bio: document.getElementById('mentor-bio').value
      })
    });
    ctx().toast('اتضاف المرشد');
    await refresh();
  };
  A['del-mentor'] = async function (id) {
    await ctx().api('/mentors/' + id, { method: 'DELETE' });
    await refresh();
  };
  A['add-note'] = async function (id) {
    var t = document.querySelector('[data-note-title="' + id + '"]');
    var b = document.querySelector('[data-note-body="' + id + '"]');
    if (!t.value.trim() || !b.value.trim()) return ctx().toast('اكتب العنوان والنص', true);
    await ctx().api('/mentors/' + id + '/notes', { method: 'POST', body: JSON.stringify({ title: t.value, body: b.value }) });
    ctx().toast('اتضافت الملاحظة');
    await refresh();
  };
  A['del-note'] = async function (id, el) {
    await ctx().api('/mentors/' + id + '/notes/' + el.dataset.note, { method: 'DELETE' });
    await refresh();
  };
  A['ask-mentor'] = async function (id) {
    var input = document.querySelector('[data-ask="' + id + '"]');
    var q = input.value.trim();
    if (!q) return ctx().toast('اكتب سؤالك', true);
    input.value = '';
    var res = await ctx().api('/mentors/' + id + '/ask', { method: 'POST', body: JSON.stringify({ question: q }) });
    ctx().toast(res.mode === 'live' ? 'رد المرشد جاهز' : 'رد المرشد جاهز (وضع تجريبي)');
    await refresh();
  };

  A['create-course'] = async function () {
    var title = document.getElementById('course-title').value.trim();
    if (!title) return ctx().toast('اكتب اسم المقرر', true);
    await ctx().api('/courses', {
      method: 'POST',
      body: JSON.stringify({
        title: title,
        dept: document.getElementById('course-dept').value,
        description: document.getElementById('course-desc').value
      })
    });
    ctx().toast('اتضاف المقرر');
    await refresh();
  };
  A['del-course'] = async function (id) {
    await ctx().api('/courses/' + id, { method: 'DELETE' });
    await refresh();
  };
  A['add-lesson'] = async function (id) {
    var input = document.querySelector('[data-lesson-input="' + id + '"]');
    if (!input.value.trim()) return ctx().toast('اكتب عنوان الدرس', true);
    await ctx().api('/courses/' + id + '/lessons', { method: 'POST', body: JSON.stringify({ title: input.value }) });
    await refresh();
  };
  A['toggle-lesson'] = async function (id, el) {
    await ctx().api('/courses/' + id + '/lessons/' + el.dataset.lesson, {
      method: 'PATCH',
      body: JSON.stringify({ done: el.checked })
    });
    await refresh();
  };
  A['del-lesson'] = async function (id, el) {
    await ctx().api('/courses/' + id + '/lessons/' + el.dataset.lesson, { method: 'DELETE' });
    await refresh();
  };

  A['save-platform'] = async function (id, el) {
    var row = document.querySelector('[data-platform-row="' + id + '"]');
    var body = {};
    row.querySelectorAll('[data-f]').forEach(function (input) {
      body[input.dataset.f] = input.dataset.f === 'followers' ? Number(input.value) || 0 : input.value;
    });
    await ctx().api('/platforms/' + id, { method: 'PATCH', body: JSON.stringify(body) });
    ctx().toast('اتحفظت بيانات المنصة');
    await refresh();
  };
  A['create-platform'] = async function () {
    var name = document.getElementById('platform-name').value.trim();
    if (!name) return ctx().toast('اكتب اسم المنصة', true);
    await ctx().api('/platforms', {
      method: 'POST',
      body: JSON.stringify({
        name: name,
        handle: document.getElementById('platform-handle').value,
        followers: Number(document.getElementById('platform-followers').value) || 0
      })
    });
    ctx().toast('اتضافت المنصة');
    await refresh();
  };

  A['create-skill'] = async function () {
    var name = document.getElementById('skill-name').value.trim();
    if (!name) return ctx().toast('اكتب اسم المهارة', true);
    await ctx().api('/skills', {
      method: 'POST',
      body: JSON.stringify({ name: name, description: document.getElementById('skill-desc').value })
    });
    ctx().toast('اتضافت المهارة');
    await refresh();
  };
  A['assign-skill'] = async function (id) {
    var sel = document.querySelector('[data-skill-agent="' + id + '"]');
    if (!sel.value) return ctx().toast('اختار موظف', true);
    await ctx().api('/skills/' + id + '/assign', { method: 'POST', body: JSON.stringify({ agentId: sel.value }) });
    ctx().toast('اتسندت المهارة');
    await refresh();
  };
  A['unassign-skill'] = async function (id, el) {
    await ctx().api('/skills/' + id + '/assign', { method: 'POST', body: JSON.stringify({ agentId: el.dataset.agent, on: false }) });
    await refresh();
  };
  A['del-skill'] = async function (id) {
    await ctx().api('/skills/' + id, { method: 'DELETE' });
    await refresh();
  };

  A['create-doc'] = async function () {
    var title = document.getElementById('doc-title').value.trim();
    if (!title) return ctx().toast('اكتب عنوان الوثيقة', true);
    await ctx().api('/docs', {
      method: 'POST',
      body: JSON.stringify({
        title: title,
        type: document.getElementById('doc-type').value,
        dept: document.getElementById('doc-dept').value,
        owner: document.getElementById('doc-owner').value,
        link: document.getElementById('doc-link').value,
        notes: document.getElementById('doc-notes').value
      })
    });
    ctx().toast('اتضافت الوثيقة');
    await refresh();
  };
  A['del-doc'] = async function (id) {
    await ctx().api('/docs/' + id, { method: 'DELETE' });
    await refresh();
  };

  // تشييك الدروس بيتعامل معاه من حدث change مش click
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-action="toggle-lesson"]');
    if (el) A['toggle-lesson'](el.dataset.id, el);
  });

  window.MawaSections = {
    calls: viewCalls,
    social: viewSocial,
    mentors: viewMentors,
    courses: viewCourses,
    platforms: viewPlatforms,
    skills: viewSkills,
    docs: viewDocs,
    afterRender: afterRender,
    agentExtras: agentExtras
  };
  window.MawaActions = A;
})();
