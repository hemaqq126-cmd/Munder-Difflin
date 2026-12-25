/* MAWA HQ — النسخة الساكنة: نفس التطبيق بدون سيرفر.
   كل البيانات بتتخزن في localStorage، ونفس استدعاءات الـ API بتتنفّذ هنا محليًا. */
(function () {
  'use strict';

  var KEY = 'mawa-hq-static-v1';
  var SEED = {
 "version": 3,
 "createdAt": "2026-12-08T20:14:17.886Z",
 "agents": [
  {
   "id": "ag_instinct",
   "name": "Instinct",
   "role": "المدير العام",
   "dept": "مكتب المدير",
   "instructions": "يدير الشركة: يوزّع الشغل، يتابع المهام والاجتماعات، وينفّذ طلبات صاحب الشركة بالكلام.",
   "slot": 0,
   "manager": true,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu6k6adh",
   "name": "طارق المنصور",
   "role": "مدير تطوير الأعمال",
   "dept": "قسم العمليات",
   "instructions": "يتابع الشراكات وتطوير الأعمال وتقارير الأداء.",
   "slot": 7,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu6nnzin",
   "name": "محمود عبد الله",
   "role": "منسّق الاجتماعات",
   "dept": "قسم الاجتماعات",
   "instructions": "تنظّم أجندة الاجتماعات وتلخّص القرارات في نهاية كل اجتماع.",
   "slot": 1,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu62hg9z",
   "name": "خالد الشاذلي",
   "role": "مسؤول المهام",
   "dept": "قسم المهام",
   "instructions": "تقسّم الطلبات الكبيرة إلى مهام صغيرة وتتابع تنفيذها حتى الإغلاق.",
   "slot": 2,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu6za34d",
   "name": "يوسف رافي",
   "role": "محلل بيانات",
   "dept": "قسم التقارير",
   "instructions": "تحلّل الأرقام وتكتب تقارير واضحة فيها الخلاصة والأرقام والتوصية.",
   "slot": 3,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu60wanl",
   "name": "ندى عاطف",
   "role": "كاتبة محتوى",
   "dept": "قسم المحتوى",
   "instructions": "تكتب منشورات ورسائل بلهجة مصرية بسيطة وقريبة من الجمهور.",
   "slot": 4,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu6t6v4p",
   "name": "سليم الشريف",
   "role": "منسّق تشغيل",
   "dept": "قسم العمليات",
   "instructions": "تتابع سير العمل اليومي وتنبه عند أي تعطيل أو تأخير.",
   "slot": 5,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "ag_mxf50uu6cs6ed",
   "name": "ليلى فؤاد",
   "role": "مسؤولة أبحاث",
   "dept": "قسم الأبحاث",
   "instructions": "تجمع المعلومات من مصادر متعددة وتقارن بينها قبل التوصية.",
   "slot": 6,
   "manager": false,
   "status": "available",
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "tasks": [
  {
   "id": "task_mxf59fm23p6cj",
   "title": "لخّص شغل الأسبوع ده في 5 نقاط",
   "detail": "",
   "agentId": "ag_mxf50uu60wanl",
   "status": "done",
   "result": "**ملخص:** ندى عاطف (كاتبة محتوى) خلّص \"لخّص شغل الأسبوع ده في 5 نقاط\".\n\n**الخطوات اللي اتعملت**\n1. قراءة الطلب وتحديد المطلوب بالظبط: لخّص شغل الأسبوع ده في 5 نقاط.\n2. تجميع اللي محتاجينه من معلومات وأرقام قبل الشغل.\n3. تنفيذ الشغل على دفعات صغيرة ومراجعة كل دفعة.\n4. كتابة الناتج النهائي في صورة قابلة للتسليم.\n\n**النتيجة**\n- نسخة أولية جاهزة للمراجعة من قسم المحتوى.\n- نقطة تحتاج قرار من المدير: هل نكمل على نفس الخطة ولا نغيّر الاتجاه؟\n\n**الخطوة الجاية**\n- مراجعة المدير، وبعدها التحويل لمرحلة التنفيذ.\n\n_(مخرج تجريبي — التطبيق شغال من غير مفتاح API. حطّ مفتاحك من الإعدادات والمخرجات تبقى من الموديل نفسه.)_",
   "mode": "demo",
   "createdAt": "2026-12-08T20:20:58.058Z",
   "startedAt": "2026-12-08T20:20:58.085Z",
   "finishedAt": "2026-12-08T20:20:58.688Z"
  },
  {
   "id": "task_mxf50w1ech9mx",
   "title": "تجهيز أجندة اجتماع الإطلاق",
   "detail": "",
   "agentId": "ag_mxf50uu6nnzin",
   "status": "todo",
   "result": "",
   "mode": "",
   "createdAt": "2026-12-08T20:14:19.442Z",
   "startedAt": "",
   "finishedAt": ""
  },
  {
   "id": "task_mxf50w1bdnrbj",
   "title": "تحليل نتائج الشهر",
   "detail": "",
   "agentId": "ag_mxf50uu6za34d",
   "status": "todo",
   "result": "",
   "mode": "",
   "createdAt": "2026-12-08T20:14:19.439Z",
   "startedAt": "",
   "finishedAt": ""
  },
  {
   "id": "task_mxf50w0zvrrqn",
   "title": "خطة محتوى الأسبوع الجاي",
   "detail": "5 منشورات لخدمة تصميم السوشيال",
   "agentId": "ag_mxf50uu60wanl",
   "status": "done",
   "result": "**ملخص:** ندى عاطف (كاتبة محتوى) خلّص \"خطة محتوى الأسبوع الجاي\".\n\n**الخطوات اللي اتعملت**\n1. قراءة الطلب وتحديد المطلوب بالظبط: 5 منشورات لخدمة تصميم السوشيال.\n2. تجميع اللي محتاجينه من معلومات وأرقام قبل الشغل.\n3. تنفيذ الشغل على دفعات صغيرة ومراجعة كل دفعة.\n4. كتابة الناتج النهائي في صورة قابلة للتسليم.\n\n**النتيجة**\n- نسخة أولية جاهزة للمراجعة من قسم المحتوى.\n- نقطة تحتاج قرار من المدير: هل نكمل على نفس الخطة ولا نغيّر الاتجاه؟\n\n**الخطوة الجاية**\n- مراجعة المدير، وبعدها التحويل لمرحلة التنفيذ.\n\n_(مخرج تجريبي — التطبيق شغال من غير مفتاح API. حطّ مفتاحك من الإعدادات والمخرجات تبقى من الموديل نفسه.)_",
   "mode": "demo",
   "createdAt": "2026-12-08T20:14:19.427Z",
   "startedAt": "2026-12-08T20:14:19.436Z",
   "finishedAt": "2026-12-08T20:14:20.037Z"
  }
 ],
 "meetings": [
  {
   "id": "meet_mxf50w1hqvk20",
   "topic": "إطلاق الخدمة الجديدة",
   "agentIds": [
    "ag_mxf50uu60wanl",
    "ag_mxf50uu6za34d",
    "ag_mxf50uu6nnzin"
   ],
   "status": "done",
   "transcript": [
    {
     "agentId": "ag_mxf50uu60wanl",
     "agentName": "ندى عاطف",
     "role": "كاتبة محتوى",
     "text": "من ناحية قسم المحتوى، أقدر أخلّص الجزء الخاص بيّا في يومين لو الأولويات اتحددت والأرقام وصلتني بدري. فخلّينا نتفق على صاحب القرار قبل ما نقفل الاجتماع.",
     "mode": "demo",
     "at": "2026-12-08T20:14:19.445Z"
    },
    {
     "agentId": "ag_mxf50uu6za34d",
     "agentName": "يوسف رافي",
     "role": "محلل بيانات",
     "text": "بالنسبة لي كـمحلل بيانات، أقترح نقسّم \"إطلاق الخدمة الجديدة\" لثلاث مراحل، وكل مرحلة لها مخرَج واضح نقيسه. ومعايا تفاصيل أكتر لو حبيتوا.",
     "mode": "demo",
     "at": "2026-12-08T20:14:20.146Z"
    },
    {
     "agentId": "ag_mxf50uu6nnzin",
     "agentName": "محمود عبد الله",
     "role": "منسّق الاجتماعات",
     "text": "أنا شايف إن الموضوع \"إطلاق الخدمة الجديدة\" محتاج نحدد الأول الناتج المطلوب قبل أي شغل، وإلا هنلف في نفس المكان. ده رأيي، ومستعد أعدّله لو الأرقام قالت غير كده.",
     "mode": "demo",
     "at": "2026-12-08T20:14:20.846Z"
    }
   ],
   "summary": "**موضوع الاجتماع:** إطلاق الخدمة الجديدة\n\n**اللي اتكلم فيه**\n- ندى عاطف (كاتبة محتوى): عرض موقف قسمه وطلب قرار واضح.\n- يوسف رافي (محلل بيانات): عرض موقف قسمه وطلب قرار واضح.\n- محمود عبد الله (منسّق الاجتماعات): عرض موقف قسمه وطلب قرار واضح.\n\n**القرارات المقترحة**\n1. تحديد الناتج المطلوب من \"إطلاق الخدمة الجديدة\" قبل بداية التنفيذ.\n2. تقسيم الشغل على المراحل وتحديد مسؤول لكل مرحلة.\n3. مراجعة من المدير قبل التسليم النهائي.\n\n_(ملخص تجريبي — بدون مفتاح API.)_",
   "mode": "demo",
   "createdAt": "2026-12-08T20:14:19.445Z",
   "finishedAt": "2026-12-08T20:14:21.547Z"
  }
 ],
 "reports": [
  {
   "id": "rep_mxf59g3kfzdpv",
   "kind": "task",
   "title": "لخّص شغل الأسبوع ده في 5 نقاط",
   "agentId": "ag_mxf50uu60wanl",
   "agentName": "ندى عاطف",
   "dept": "قسم المحتوى",
   "body": "**ملخص:** ندى عاطف (كاتبة محتوى) خلّص \"لخّص شغل الأسبوع ده في 5 نقاط\".\n\n**الخطوات اللي اتعملت**\n1. قراءة الطلب وتحديد المطلوب بالظبط: لخّص شغل الأسبوع ده في 5 نقاط.\n2. تجميع اللي محتاجينه من معلومات وأرقام قبل الشغل.\n3. تنفيذ الشغل على دفعات صغيرة ومراجعة كل دفعة.\n4. كتابة الناتج النهائي في صورة قابلة للتسليم.\n\n**النتيجة**\n- نسخة أولية جاهزة للمراجعة من قسم المحتوى.\n- نقطة تحتاج قرار من المدير: هل نكمل على نفس الخطة ولا نغيّر الاتجاه؟\n\n**الخطوة الجاية**\n- مراجعة المدير، وبعدها التحويل لمرحلة التنفيذ.\n\n_(مخرج تجريبي — التطبيق شغال من غير مفتاح API. حطّ مفتاحك من الإعدادات والمخرجات تبقى من الموديل نفسه.)_",
   "mode": "demo",
   "taskId": "task_mxf59fm23p6cj",
   "createdAt": "2026-12-08T20:20:58.688Z"
  },
  {
   "id": "rep_mxf50xnv4khss",
   "kind": "meeting",
   "title": "محضر اجتماع: إطلاق الخدمة الجديدة",
   "agentId": "",
   "agentName": "ندى عاطف، يوسف رافي، محمود عبد الله",
   "dept": "قسم الاجتماعات",
   "body": "**موضوع الاجتماع:** إطلاق الخدمة الجديدة\n\n**اللي اتكلم فيه**\n- ندى عاطف (كاتبة محتوى): عرض موقف قسمه وطلب قرار واضح.\n- يوسف رافي (محلل بيانات): عرض موقف قسمه وطلب قرار واضح.\n- محمود عبد الله (منسّق الاجتماعات): عرض موقف قسمه وطلب قرار واضح.\n\n**القرارات المقترحة**\n1. تحديد الناتج المطلوب من \"إطلاق الخدمة الجديدة\" قبل بداية التنفيذ.\n2. تقسيم الشغل على المراحل وتحديد مسؤول لكل مرحلة.\n3. مراجعة من المدير قبل التسليم النهائي.\n\n_(ملخص تجريبي — بدون مفتاح API.)_\n\n---\n\n**مداخلات الأعضاء**\n\n**ندى عاطف:** من ناحية قسم المحتوى، أقدر أخلّص الجزء الخاص بيّا في يومين لو الأولويات اتحددت والأرقام وصلتني بدري. فخلّينا نتفق على صاحب القرار قبل ما نقفل الاجتماع.\n\n**يوسف رافي:** بالنسبة لي كـمحلل بيانات، أقترح نقسّم \"إطلاق الخدمة الجديدة\" لثلاث مراحل، وكل مرحلة لها مخرَج واضح نقيسه. ومعايا تفاصيل أكتر لو حبيتوا.\n\n**محمود عبد الله:** أنا شايف إن الموضوع \"إطلاق الخدمة الجديدة\" محتاج نحدد الأول الناتج المطلوب قبل أي شغل، وإلا هنلف في نفس المكان. ده رأيي، ومستعد أعدّله لو الأرقام قالت غير كده.",
   "mode": "demo",
   "meetingId": "meet_mxf50w1hqvk20",
   "createdAt": "2026-12-08T20:14:21.547Z"
  },
  {
   "id": "rep_mxf50whx83okx",
   "kind": "task",
   "title": "خطة محتوى الأسبوع الجاي",
   "agentId": "ag_mxf50uu60wanl",
   "agentName": "ندى عاطف",
   "dept": "قسم المحتوى",
   "body": "**ملخص:** ندى عاطف (كاتبة محتوى) خلّص \"خطة محتوى الأسبوع الجاي\".\n\n**الخطوات اللي اتعملت**\n1. قراءة الطلب وتحديد المطلوب بالظبط: 5 منشورات لخدمة تصميم السوشيال.\n2. تجميع اللي محتاجينه من معلومات وأرقام قبل الشغل.\n3. تنفيذ الشغل على دفعات صغيرة ومراجعة كل دفعة.\n4. كتابة الناتج النهائي في صورة قابلة للتسليم.\n\n**النتيجة**\n- نسخة أولية جاهزة للمراجعة من قسم المحتوى.\n- نقطة تحتاج قرار من المدير: هل نكمل على نفس الخطة ولا نغيّر الاتجاه؟\n\n**الخطوة الجاية**\n- مراجعة المدير، وبعدها التحويل لمرحلة التنفيذ.\n\n_(مخرج تجريبي — التطبيق شغال من غير مفتاح API. حطّ مفتاحك من الإعدادات والمخرجات تبقى من الموديل نفسه.)_",
   "mode": "demo",
   "taskId": "task_mxf50w0zvrrqn",
   "createdAt": "2026-12-08T20:14:20.037Z"
  }
 ],
 "calls": [
  {
   "id": "call_mxf59riodfcf7",
   "createdAt": "2026-12-08T20:21:13.488Z",
   "agentId": "",
   "topic": "متابعة تسليم الشهر",
   "party": "مكتب الأمل للمحاسبة",
   "durationMin": 12,
   "outcome": "اتفقنا على تسليم أول دفعة يوم الخميس",
   "at": "2026-12-08T20:21:13.487Z"
  },
  {
   "id": "call_mxf5167g7mgih",
   "createdAt": "2026-12-08T20:14:32.620Z",
   "agentId": "ag_mxf50uu6nnzin",
   "topic": "متابعة تسليم الشهر",
   "party": "مكتب الأمل للمحاسبة",
   "durationMin": 15,
   "outcome": "اتفقنا على تسليم أول دفعة يوم الخميس، وهيحتاجوا فاتورة قبلها.",
   "at": "2026-12-08T20:14:32.618Z"
  },
  {
   "id": "call_mxf50uu6kyu9d",
   "agentId": "ag_mxf50uu6nnzin",
   "topic": "متابعة عرض السعر",
   "party": "شركة النور للتوريدات",
   "durationMin": 12,
   "outcome": "طلبوا عرض تفصيلي بالأرقام قبل نهاية الأسبوع، والخطوة الجاية نبعت الملف بكرة.",
   "at": "2026-12-07T11:20:00.000Z",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "call_mxf50uu6lbr5p",
   "agentId": "ag_mxf50uu60wanl",
   "topic": "مراجعة بريف محتوى",
   "party": "مخبز الحرمين",
   "durationMin": 8,
   "outcome": "اتفقنا على ٥ منشورات الأسبوع الجاي، وصاحب المخبز هيبعت صور المنتجات.",
   "at": "2026-12-06T09:05:00.000Z",
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "posts": [
  {
   "id": "post_mxf50uu6zfr2s",
   "platform": "youtube",
   "title": "الأرض مش كورة كاملة",
   "body": "سكربت جاهز: الأرض مفلطح شوية عند القطبين، والفرق بين القطرين ٤٢ كم. الوصف والهاشتاجات متجهزين.",
   "status": "ready",
   "slot": "2026-12-09T11:00",
   "agentId": "ag_mxf50uu60wanl",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "post_mxf50uu6llw0n",
   "platform": "tiktok",
   "title": "الحمار الوحشي مخطط ليه؟",
   "body": "مكتوب على شكل ١٠ نقاط، ناقص مراجعة الأرقام قبل التصوير.",
   "status": "published",
   "slot": "2026-12-09T13:30",
   "agentId": "ag_mxf50uu60wanl",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "post_mxf50uu6gr15v",
   "platform": "instagram",
   "title": "كواليس التصوير",
   "body": "فكرة: ٤ صور من ورا الكواليس مع تعليق قصير عن يوم التصوير.",
   "status": "idea",
   "slot": "2026-12-09T18:00",
   "agentId": "ag_mxf50uu60wanl",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "post_mxf50uu6ul8rk",
   "platform": "facebook",
   "title": "عرض الخدمات الجديدة",
   "body": "منشور تعريفي بالباقات الجديدة، اتنشر الأسبوع اللي فات وجاب ١٤ رسالة.",
   "status": "published",
   "slot": "2026-12-05T10:00",
   "agentId": "ag_mxf50uu60wanl",
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "mentors": [
  {
   "id": "mnt_mxf50uu679isz",
   "name": "مرشد التسويق",
   "speciality": "تسويق ومحتوى",
   "bio": "بيتابع شكل المحتوى اللي بينزل، وملاحظاته كلها من شغل الشركة نفسه.",
   "notes": [
    {
     "id": "note_mxf50uu6ecn9w",
     "title": "أول ٣ ثواني",
     "body": "لو الفيديو مبدأش بسؤال أو رقم غريب، الناس بتخرج. ابدأ بالسؤال وبعدها اسم القناة."
    },
    {
     "id": "note_mxf50uu63kox6",
     "title": "العنوان قبل السكربت",
     "body": "اكتب عنوان الفيديو الأول. لو العنوان مشدّش، السكربت مش هينفع حتى لو حلو."
    }
   ],
   "qa": [
    {
     "id": "qa_mxf51ac55sh7o",
     "question": "أعمل عنوان الفيديو إزاي؟",
     "answer": "من مكتبة ملاحظات مرشد التسويق (تسويق ومحتوى):\n\n• **العنوان قبل السكربت**: اكتب عنوان الفيديو الأول. لو العنوان مشدّش، السكربت مش هينفع حتى لو حلو.\n• **أول ٣ ثواني**: لو الفيديو مبدأش بسؤال أو رقم غريب، الناس بتخرج. ابدأ بالسؤال وبعدها اسم القناة.\n\nالخلاصة: امشي على الملاحظة اللي فوق قبل أي حاجة تانية، ولو محتاج تفاصيل أكتر اسألني تاني.\n\n_(مخرج تجريبي — بدون مفتاح API.)_",
     "mode": "demo",
     "at": "2026-12-08T20:14:37.973Z"
    }
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "mnt_mxf50uu6aq3jt",
   "name": "مرشد المالية",
   "speciality": "تسعير وتكاليف",
   "bio": "بيسأل عن التكلفة الحقيقية قبل أي سعر، وبيرفض السعر اللي مش محسوب.",
   "notes": [
    {
     "id": "note_mxf50uu68hl6k",
     "title": "التسعير على التكلفة",
     "body": "احسب تكلفة الساعة الأولى، وبعدها ضيف هامش ٣٠٪ على الأقل قبل أي خصم."
    }
   ],
   "qa": [],
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "courses": [
  {
   "id": "crs_mxf50uu6rbae1",
   "title": "أساسيات كتابة السكربت",
   "dept": "قسم المحتوى",
   "description": "من الفكرة للسكربت الجاهز للتصوير.",
   "lessons": [
    {
     "id": "lsn_mxf50uu6t8vgg",
     "title": "اختيار الفكرة واختبار العنوان",
     "done": true
    },
    {
     "id": "lsn_mxf50uu65m90o",
     "title": "بناء أول ٣ ثواني",
     "done": true
    },
    {
     "id": "lsn_mxf50uu613xqd",
     "title": "١٠ نقاط في ٤٠ ثانية",
     "done": true
    },
    {
     "id": "lsn_mxf50uu6wntjh",
     "title": "الوصف والهاشتاجات",
     "done": false
    }
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "crs_mxf50uu603ais",
   "title": "تشغيل الاجتماعات وتوثيق القرارات",
   "dept": "قسم الاجتماعات",
   "description": "إزاي تخرج من أي اجتماع بقرارات مكتوبة ومسؤول لكل قرار.",
   "lessons": [
    {
     "id": "lsn_mxf50uu6vy21o",
     "title": "أجندة قبل الاجتماع",
     "done": true
    },
    {
     "id": "lsn_mxf50uu69tt0w",
     "title": "مداخلة كل عضو",
     "done": false
    },
    {
     "id": "lsn_mxf50uu60ji5n",
     "title": "المحضر في ٥ دقايق",
     "done": false
    }
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "platforms": [
  {
   "id": "plt_mxf50uu656lgt",
   "name": "يوتيوب",
   "handle": "@kanet-mat3raf",
   "followers": 13150,
   "lastPublished": "2026-12-07",
   "status": "connected",
   "notes": "الحساب الأساسي للشورتس، النشر من متصفح الشركة.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "plt_mxf50uu67li8e",
   "name": "تيك توك",
   "handle": "@kanet.mat3raf",
   "followers": 3800,
   "lastPublished": "2026-12-06",
   "status": "needs-auth",
   "notes": "محتاج تسجيل دخول جديد كل فترة.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "plt_mxf50uu6t9lim",
   "name": "إنستجرام",
   "handle": "@mawa.studio",
   "followers": 2100,
   "lastPublished": "2026-12-04",
   "status": "connected",
   "notes": "صور الكواليس والمنشورات القصيرة.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "plt_mxf50uu6uyktn",
   "name": "فيسبوك",
   "handle": "MAWA",
   "followers": 940,
   "lastPublished": "2026-12-05",
   "status": "connected",
   "notes": "صفحة الشركة، بتستخدم لعرض الخدمات.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "skills": [
  {
   "id": "skl_mxf50uu6fvj84",
   "name": "كتابة سكربت قصير",
   "description": "تحويل الفكرة لسكربت ٤٠ ثانية بنقاط واضحة.",
   "agentIds": [
    "ag_mxf50uu60wanl",
    "ag_mxf50uu6nnzin"
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "skl_mxf50uu6ooo4z",
   "name": "تحليل أرقام",
   "description": "قراءة الأرقام وكتابة الخلاصة والتوصية.",
   "agentIds": [
    "ag_mxf50uu6za34d",
    "ag_mxf50uu6nnzin"
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "skl_mxf50uu6ob8c1",
   "name": "تنظيم أجندة",
   "description": "ترتيب اجتماع من غير ما يطول أو يخرج عن الموضوع.",
   "agentIds": [
    "ag_mxf50uu6nnzin",
    "ag_mxf50uu6t6v4p"
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "skl_mxf50uu67u5ov",
   "name": "مراجعة تقارير",
   "description": "مراجعة أي تقرير قبل ما يتسلّم للعميل.",
   "agentIds": [
    "ag_mxf50uu6k6adh",
    "ag_mxf50uu6cs6ed"
   ],
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "docs": [
  {
   "id": "doc_mxf50uu6iwxnr",
   "title": "عقد خدمة محتوى — مخبز الحرمين",
   "type": "عقد",
   "dept": "قسم المحتوى",
   "owner": "ندى عاطف",
   "link": "",
   "notes": "١٢ منشور شهريًا، مراجعة واحدة لكل منشور، الدفع أول الشهر.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "doc_mxf50uu64tb9g",
   "title": "تقرير أداء نوفمبر",
   "type": "تقرير",
   "dept": "قسم التقارير",
   "owner": "يوسف رافي",
   "link": "",
   "notes": "أرقام المشاهدات والتفاعل، ومقارنة بالشهر اللي فات.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "doc_mxf50uu616pjr",
   "title": "قالب بريف العميل",
   "type": "قالب",
   "dept": "قسم المهام",
   "owner": "خالد الشاذلي",
   "link": "",
   "notes": "٦ أسئلة بنسألها للعميل قبل أي شغل.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  },
  {
   "id": "doc_mxf50uu67ifzc",
   "title": "سياسة المراجعة قبل النشر",
   "type": "سياسة",
   "dept": "قسم العمليات",
   "owner": "سليم الشريف",
   "link": "",
   "notes": "مفيش نشر قبل مراجعة المدير، والمراجعة بتاخد يوم شغل واحد.",
   "createdAt": "2026-12-08T20:14:17.886Z"
  }
 ],
 "settings": {
  "provider": "",
  "apiKey": "",
  "model": ""
 },
 "activity": [
  {
   "id": "act_mxf59ripz0zjz",
   "text": "إضافة في calls: متابعة تسليم الشهر",
   "kind": "info",
   "at": "2026-12-08T20:21:13.489Z"
  },
  {
   "id": "act_mxf59g3k9bbqi",
   "text": "خلص ندى عاطف المهمة: لخّص شغل الأسبوع ده في 5 نقاط",
   "kind": "done",
   "at": "2026-12-08T20:20:58.688Z"
  },
  {
   "id": "act_mxf59fmuwr9au",
   "text": "بدأ ندى عاطف شغل مهمة: لخّص شغل الأسبوع ده في 5 نقاط",
   "kind": "task",
   "at": "2026-12-08T20:20:58.086Z"
  },
  {
   "id": "act_mxf59fm3iz910",
   "text": "اتضافت مهمة: لخّص شغل الأسبوع ده في 5 نقاط",
   "kind": "task",
   "at": "2026-12-08T20:20:58.059Z"
  },
  {
   "id": "act_mxf51ac5nxuug",
   "text": "سؤال لـمرشد التسويق: أعمل عنوان الفيديو إزاي؟",
   "kind": "mentor",
   "at": "2026-12-08T20:14:37.973Z"
  },
  {
   "id": "act_mxf5167iuoznw",
   "text": "إضافة في calls: متابعة تسليم الشهر",
   "kind": "info",
   "at": "2026-12-08T20:14:32.622Z"
  },
  {
   "id": "act_mxf50xnvf7ahy",
   "text": "خلص اجتماع: إطلاق الخدمة الجديدة",
   "kind": "done",
   "at": "2026-12-08T20:14:21.547Z"
  },
  {
   "id": "act_mxf50whxoomcv",
   "text": "خلص ندى عاطف المهمة: خطة محتوى الأسبوع الجاي",
   "kind": "done",
   "at": "2026-12-08T20:14:20.037Z"
  },
  {
   "id": "act_mxf50w1hcy2bs",
   "text": "بدأ اجتماع: إطلاق الخدمة الجديدة",
   "kind": "meeting",
   "at": "2026-12-08T20:14:19.445Z"
  },
  {
   "id": "act_mxf50w1egdmaw",
   "text": "اتضافت مهمة: تجهيز أجندة اجتماع الإطلاق",
   "kind": "task",
   "at": "2026-12-08T20:14:19.442Z"
  },
  {
   "id": "act_mxf50w1b407yq",
   "text": "اتضافت مهمة: تحليل نتائج الشهر",
   "kind": "task",
   "at": "2026-12-08T20:14:19.439Z"
  },
  {
   "id": "act_mxf50w18x82t6",
   "text": "بدأ ندى عاطف شغل مهمة: خطة محتوى الأسبوع الجاي",
   "kind": "task",
   "at": "2026-12-08T20:14:19.436Z"
  },
  {
   "id": "act_mxf50w106aq40",
   "text": "اتضافت مهمة: خطة محتوى الأسبوع الجاي",
   "kind": "task",
   "at": "2026-12-08T20:14:19.428Z"
  }
 ]
};

  var TASK_LABEL = { todo: 'قيد الانتظار', doing: 'قيد التنفيذ', done: 'مكتمل' };

  function nowISO() { return new Date().toISOString(); }
  function uid(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var db = null;

  /* ترقية البيانات القديمة: المدير بقى Instinct، وطارق نزل وسط الفريق */
  function migrate(d) {
    if ((Number(d.version) || 0) >= 3) return d;
    var mgr = null, i;
    for (i = 0; i < d.agents.length; i += 1) if (d.agents[i].manager) { mgr = d.agents[i]; break; }
    if (mgr && mgr.name !== 'Instinct') {
      var used = d.agents.map(function (a) { return a.slot; });
      var free = 0;
      while (used.indexOf(free) !== -1) free += 1;
      mgr.manager = false;
      mgr.role = '\u0645\u062f\u064a\u0631 \u062a\u0637\u0648\u064a\u0631 \u0627\u0644\u0623\u0639\u0645\u0627\u0644';
      mgr.dept = '\u0642\u0633\u0645 \u0627\u0644\u0639\u0645\u0644\u064a\u0627\u062a';
      mgr.slot = free;
      if (!mgr.instructions) mgr.instructions = '\u064a\u062a\u0627\u0628\u0639 \u0627\u0644\u0634\u0631\u0627\u0643\u0627\u062a \u0648\u062a\u0637\u0648\u064a\u0631 \u0627\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u062a\u0642\u0627\u0631\u064a\u0631 \u0627\u0644\u0623\u062f\u0627\u0621.';
    }
    var hasInstinct = d.agents.some(function (a) { return a.manager && a.name === 'Instinct'; });
    if (!hasInstinct) {
      d.agents.unshift({
        id: 'ag_instinct', name: 'Instinct', role: '\u0627\u0644\u0645\u062f\u064a\u0631 \u0627\u0644\u0639\u0627\u0645',
        dept: '\u0645\u0643\u062a\u0628 \u0627\u0644\u0645\u062f\u064a\u0631',
        instructions: '\u064a\u062f\u064a\u0631 \u0627\u0644\u0634\u0631\u0643\u0629 \u0648\u064a\u0646\u0641\u0651\u0630 \u0637\u0644\u0628\u0627\u062a \u0635\u0627\u062d\u0628 \u0627\u0644\u0634\u0631\u0643\u0629 \u0628\u0627\u0644\u0643\u0644\u0627\u0645.',
        slot: 0, manager: true, status: 'available', createdAt: nowISO()
      });
    }
    d.version = 3;
    return d;
  }

  function ensure(d) {
    ['agents', 'tasks', 'meetings', 'reports', 'calls', 'posts', 'mentors', 'courses', 'platforms', 'skills', 'docs', 'activity', 'leads', 'depts'].forEach(function (k) {
      if (!Array.isArray(d[k])) d[k] = [];
    });
    migrate(d);
    if (d.mode !== 'owner' && d.mode !== 'team' && d.mode !== 'client') d.mode = 'owner';
    if (typeof d.showLeads !== 'boolean') d.showLeads = true;
    // العناصر اللي جاية من بيانات العرض بتتعلّم «تجريبي» عشان تتحذف بزرار واحد
    ['meetings', 'reports', 'calls', 'posts', 'mentors', 'courses', 'platforms', 'skills', 'docs', 'leads'].forEach(function (k) {
      (d[k] || []).forEach(function (x) { if (x.demo === undefined && !x.userCreated) x.demo = true; });
    });
    if (!d.data) {
      ['agents', 'tasks'].forEach(function (k) {
        (d[k] || []).forEach(function (x) { if (x.demo === undefined && !x.userCreated) x.demo = true; });
      });
    }
    d.settings = Object.assign({ provider: '', apiKey: '', model: '' }, d.settings || {});
    d.settings.provider = '';
    d.settings.apiKey = '';
    return d;
  }

  function load() {
    if (db) return db;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) db = JSON.parse(raw);
    } catch (e) { db = null; }
    if (!db) db = ensure(clone(SEED));
    var before = Number(db.version) || 0;
    db = ensure(db);
    if ((Number(db.version) || 0) !== before) save();
    return db;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      console.error('تعذّر الحفظ في المتصفح', e);
    }
  }

  function log(text, kind) {
    var d = load();
    d.activity.unshift({ id: uid('act'), text: text, kind: kind || 'info', at: nowISO() });
    d.activity = d.activity.slice(0, 60);
    save();
  }

  function agentById(id) { return load().agents.find(function (a) { return a.id === id; }); }

  function publicState() {
    var d = load();
    return {
      data: d.data || null,
      agents: d.agents,
      tasks: d.tasks.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }),
      meetings: d.meetings.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }),
      reports: d.reports.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }),
      calls: d.calls.slice().sort(function (a, b) { return ((a.at || a.createdAt) < (b.at || b.createdAt) ? 1 : -1); }),
      posts: d.posts.slice().sort(function (a, b) { return String(a.slot || '9').localeCompare(String(b.slot || '9')); }),
      mentors: d.mentors,
      courses: d.courses,
      platforms: d.platforms,
      skills: d.skills,
      docs: d.docs.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }),
      leads: d.leads,
      depts: d.depts,
      mode: d.mode,
      showLeads: d.showLeads,
      activity: d.activity,
      settings: { provider: '', model: '', hasKey: false, mode: 'demo', modeLabel: 'وضع تجريبي' },
      stats: {
        agents: d.agents.length,
        activeTasks: d.tasks.filter(function (t) { return t.status !== 'done'; }).length,
        doneTasks: d.tasks.filter(function (t) { return t.status === 'done'; }).length,
        reports: d.reports.length
      },
      serverTime: nowISO()
    };
  }

  // ---------- مولّد المخرجات التجريبية (نفس نصوص نسخة Node) ----------
  function demoTask(agent, task) {
    var title = task.title || 'مهمة بدون عنوان';
    var detail = (task.detail || '').trim();
    return [
      '**ملخص:** ' + agent.name + ' (' + agent.role + ') خلّص "' + title + '".',
      '',
      '**الخطوات اللي اتعملت**',
      '1. قراءة الطلب وتحديد المطلوب بالظبط: ' + (detail || title) + '.',
      '2. تجميع اللي محتاجينه من معلومات وأرقام قبل الشغل.',
      '3. تنفيذ الشغل على دفعات صغيرة ومراجعة كل دفعة.',
      '4. كتابة الناتج النهائي في صورة قابلة للتسليم.',
      '',
      '**النتيجة**',
      '- نسخة أولية جاهزة للمراجعة من ' + agent.dept + '.',
      '- نقطة تحتاج قرار من المدير: هل نكمل على نفس الخطة ولا نغيّر الاتجاه؟',
      '',
      '**الخطوة الجاية**',
      '- مراجعة المدير، وبعدها التحويل لمرحلة التنفيذ.',
      '',
      '_(مخرج تجريبي — النسخة الساكنة شغالة من غير مفتاح API.)_'
    ].join('\n');
  }

  function demoSpeech(agent, topic, index) {
    var openers = [
      'من ناحية ' + agent.dept + '،',
      'بالنسبة لي كـ' + agent.role + '،',
      'أنا شايف إن',
      'خليني أبدأ بالنقطة اللي تخصني:'
    ];
    var bodies = [
      'الموضوع "' + topic + '" محتاج نحدد الأول الناتج المطلوب قبل أي شغل، وإلا هنلف في نفس المكان.',
      'أقدر أخلّص الجزء الخاص بيّا في يومين لو الأولويات اتحددت والأرقام وصلتني بدري.',
      'في نقطة خطر: لو دخلنا على "' + topic + '" من غير مراجعة، هنجمع شغل نضيّع وقت في تصحيحه بعدين.',
      'أقترح نقسّم "' + topic + '" لثلاث مراحل، وكل مرحلة لها مخرَج واضح نقيسه.',
      'محتاج من الفريق قرار واحد النهارده: نبدأ بالسرعة ولا بالجودة؟ الاتنين مع بعض مش هينفعوا في نفس الوقت.'
    ];
    var closers = [
      'فخلّينا نتفق على صاحب القرار قبل ما نقفل الاجتماع.',
      'ومعايا تفاصيل أكتر لو حبيتوا.',
      'ده رأيي، ومستعد أعدّله لو الأرقام قالت غير كده.'
    ];
    return [openers[index % openers.length], bodies[(index * 2 + 1) % bodies.length], closers[index % closers.length]].join(' ');
  }

  function demoMeetingSummary(topic, agents) {
    return [
      '**موضوع الاجتماع:** ' + topic,
      '',
      '**اللي اتكلم فيه**'
    ].concat(agents.map(function (a) { return '- ' + a.name + ' (' + a.role + '): عرض موقف قسمه وطلب قرار واضح.'; })).concat([
      '',
      '**القرارات المقترحة**',
      '1. تحديد الناتج المطلوب من "' + topic + '" قبل بداية التنفيذ.',
      '2. تقسيم الشغل على المراحل وتحديد مسؤول لكل مرحلة.',
      '3. مراجعة من المدير قبل التسليم النهائي.',
      '',
      '_(ملخص تجريبي — النسخة الساكنة.)_'
    ]).join('\n');
  }

  function words(text) {
    return String(text || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(function (w) { return w.length > 2; });
  }

  function demoMentorAnswer(mentor, question) {
    var notes = mentor.notes || [];
    if (!notes.length) return 'مكتبة ملاحظات ' + mentor.name + ' فاضية لسه. ضيف ملاحظة أو اتنين وأنا أجاوب منها.';
    var qWords = new Set(words(question));
    var scored = notes.map(function (n) {
      var hits = 0;
      words(n.title + ' ' + n.body).forEach(function (w) { if (qWords.has(w)) hits += 1; });
      return { note: n, hits: hits };
    }).sort(function (a, b) { return b.hits - a.hits; });
    var picked = (scored[0].hits > 0 ? scored.filter(function (x) { return x.hits > 0; }) : scored).slice(0, 2).map(function (x) { return x.note; });
    var matched = scored[0].hits > 0;
    return [
      'من مكتبة ملاحظات ' + mentor.name + ' (' + mentor.speciality + '):',
      '',
      picked.map(function (n) { return '• **' + n.title + '**: ' + n.body; }).join('\n'),
      '',
      matched
        ? 'الخلاصة: امشي على الملاحظة اللي فوق قبل أي حاجة تانية، ولو محتاج تفاصيل أكتر اسألني تاني.'
        : 'مفيش ملاحظة مطابقة للسؤال بالظبط، دي أقرب اللي عندي. لو الموضوع جديد سجّله كملاحظة وأنا هستخدمه بعد كده.',
      '',
      '_(مخرج تجريبي — النسخة الساكنة.)_'
    ].join('\n');
  }

  // ---------- تنفيذ المهام والاجتماعات (بمحاكاة نفس توقيت السيرفر) ----------
  function runTask(id) {
    var d = load();
    var t = d.tasks.find(function (x) { return x.id === id; });
    if (!t) return;
    var a = agentById(t.agentId);
    if (!a) return;
    t.status = 'doing';
    t.startedAt = nowISO();
    a.status = 'busy';
    save();
    log('بدأ ' + a.name + ' شغل مهمة: ' + t.title, 'task');

    setTimeout(function () {
      var d2 = load();
      var t2 = d2.tasks.find(function (x) { return x.id === id; });
      if (!t2) return;
      var a2 = d2.agents.find(function (x) { return x.id === t2.agentId; }) || a;
      t2.status = 'done';
      t2.result = demoTask(a2, t2);
      t2.mode = 'demo';
      t2.finishedAt = nowISO();
      a2.status = 'available';
      d2.reports.unshift({
        id: uid('rep'), kind: 'task', title: t2.title, agentId: a2.id, agentName: a2.name,
        dept: a2.dept, body: t2.result, mode: 'demo', taskId: t2.id, createdAt: nowISO()
      });
      save();
      log('خلص ' + a2.name + ' المهمة: ' + t2.title, 'done');
    }, 1800);
  }

  function runMeeting(id) {
    var d = load();
    var m = d.meetings.find(function (x) { return x.id === id; });
    if (!m) return;
    var agents = m.agentIds.map(agentById).filter(Boolean);
    agents.forEach(function (a) { a.status = 'meeting'; });
    m.status = 'running';
    save();
    log('بدأ اجتماع: ' + m.topic, 'meeting');

    agents.forEach(function (agent, i) {
      setTimeout(function () {
        var d2 = load();
        var m2 = d2.meetings.find(function (x) { return x.id === id; });
        if (!m2) return;
        m2.transcript.push({
          agentId: agent.id, agentName: agent.name, role: agent.role,
          text: demoSpeech(agent, m2.topic, i), mode: 'demo', at: nowISO()
        });
        save();
        if (i === agents.length - 1) {
          setTimeout(function () {
            var d3 = load();
            var m3 = d3.meetings.find(function (x) { return x.id === id; });
            if (!m3) return;
            m3.status = 'done';
            m3.summary = demoMeetingSummary(m3.topic, agents);
            m3.mode = 'demo';
            m3.finishedAt = nowISO();
            agents.forEach(function (a) {
              var live = d3.agents.find(function (x) { return x.id === a.id; });
              if (live) live.status = 'available';
            });
            d3.reports.unshift({
              id: uid('rep'), kind: 'meeting', title: 'محضر اجتماع: ' + m3.topic,
              agentId: '', agentName: agents.map(function (a) { return a.name; }).join('، '),
              dept: 'قسم الاجتماعات',
              body: m3.summary + '\n\n---\n\n**مداخلات الأعضاء**\n\n' + m3.transcript.map(function (t) {
                return '**' + t.agentName + ':** ' + t.text;
              }).join('\n\n'),
              mode: 'demo', meetingId: m3.id, createdAt: nowISO()
            });
            save();
            log('خلص اجتماع: ' + m3.topic, 'done');
          }, 900);
        }
      }, (i + 1) * 900);
    });
  }

  // ---------- راوتر الـ API المحلي ----------
  var COLLECTIONS = {
    calls: { prefix: 'call', required: 'topic', fields: ['agentId', 'topic', 'party', 'durationMin', 'outcome', 'at'] },
    posts: { prefix: 'post', required: 'title', fields: ['platform', 'title', 'body', 'status', 'slot', 'agentId'], defaults: { status: 'idea' } },
    mentors: { prefix: 'mnt', required: 'name', fields: ['name', 'speciality', 'bio'], defaults: { notes: [], qa: [] } },
    courses: { prefix: 'crs', required: 'title', fields: ['title', 'dept', 'description'], defaults: { lessons: [] } },
    platforms: { prefix: 'plt', required: 'name', fields: ['name', 'handle', 'followers', 'lastPublished', 'status', 'notes'], defaults: { status: 'connected' } },
    skills: { prefix: 'skl', required: 'name', fields: ['name', 'description'], defaults: { agentIds: [] } },
    docs: { prefix: 'doc', required: 'title', fields: ['title', 'type', 'dept', 'owner', 'link', 'notes'] },
    leads: { prefix: 'lead', required: 'name', fields: ['name', 'stage', 'lastContact', 'nextAction', 'nextDate', 'ownerId', 'value', 'notes', 'demo'], defaults: { stage: 'new' } },
    depts: { prefix: 'dept', required: 'name', fields: ['name', 'color', 'note', 'demo'], defaults: {} }
  };

  function fail(msg) { throw new Error(msg); }

  async function api(path, options) {
    options = options || {};
    var method = (options.method || 'GET').toUpperCase();
    var body = {};
    if (options.body) {
      try { body = JSON.parse(options.body); } catch (e) { fail('صيغة الطلب غير صحيحة'); }
    }
    await delay(40);
    var d = load();
    var parts = String(path).replace(/^\/+/, '').split('/').filter(Boolean);
    var resource = parts[0], id = parts[1], action = parts[2], sub = parts[3];

    if (method === 'GET' && resource === 'state') return publicState();
    if (method === 'GET' && resource === 'reports') return { reports: publicState().reports };

    if (resource === 'agents') {
      if (method === 'POST' && !id) {
        if (!(body.name || '').trim() || !(body.role || '').trim()) fail('الاسم والدور مطلوبين');
        if (d.agents.length >= 16) fail('المكاتب كلها مليانة (16 مكتب). شيل موظف أو وسّع المقر الأول.');
        var used = d.agents.map(function (a) { return a.slot; });
        var slot = 0;
        while (used.indexOf(slot) !== -1) slot += 1;
        var agent = {
          id: uid('ag'), name: body.name.trim(), role: body.role.trim(),
          dept: (body.dept || 'قسم عام').trim(), instructions: (body.instructions || '').trim(),
          duty: (body.duty || '').trim(),
          slot: slot, manager: false, status: 'available', createdAt: nowISO(), userCreated: true, demo: false
        };
        d.agents.push(agent);
        save();
        log('اتعيّن موظف جديد: ' + agent.name + ' — ' + agent.role, 'hire');
        return { agent: agent };
      }
      if (method === 'PATCH' && id) {
        var a2 = d.agents.find(function (x) { return x.id === id; });
        if (!a2) fail('الموظف غير موجود');
        ['name', 'role', 'dept', 'duty', 'instructions', 'status'].forEach(function (k) {
          if (typeof body[k] === 'string') a2[k] = body[k].trim();
        });
        a2.userEdited = true;
        save();
        return { agent: a2 };
      }
      if (method === 'DELETE' && id) {
        var a3 = d.agents.find(function (x) { return x.id === id; });
        if (!a3) fail('الموظف غير موجود');
        d.agents = d.agents.filter(function (x) { return x.id !== id; });
        // مهامه تفضل موجودة بس من غير مسؤول، عشان مايفضلش في مهمة معلّقة على موظف مش موجود
        (d.tasks || []).forEach(function (t) { if (t.agentId === id) t.agentId = ''; });
        save();
        log('اتشال الموظف: ' + a3.name, 'info');
        return { ok: true };
      }
    }

    if (resource === 'tasks') {
      if (method === 'POST' && !id) {
        if (!(body.title || '').trim()) fail('عنوان المهمة مطلوب');
        var task = {
          id: uid('task'), title: body.title.trim(), detail: (body.detail || '').trim(),
          agentId: body.agentId || '', status: (body.status || 'todo'),
          project: (body.project || '').trim(), output: (body.output || '').trim(),
          dueAt: (body.dueAt || '').trim(), handoff: [],
          result: '', mode: '',
          createdAt: nowISO(), startedAt: '', finishedAt: '', userCreated: true, demo: false
        };
        d.tasks.unshift(task);
        save();
        log('اتضافت مهمة: ' + task.title, 'task');
        return { task: task };
      }
      if (method === 'PATCH' && id) {
        var t = d.tasks.find(function (x) { return x.id === id; });
        if (!t) fail('المهمة غير موجودة');
        ['title', 'detail', 'agentId', 'status', 'project', 'output', 'dueAt', 'result'].forEach(function (k) {
          if (typeof body[k] === 'string') t[k] = body[k].trim();
        });
        t.userEdited = true;
        save();
        return { task: t };
      }
      if (method === 'DELETE' && id) {
        d.tasks = d.tasks.filter(function (x) { return x.id !== id; });
        save();
        return { ok: true };
      }
      if (method === 'POST' && id && action === 'run') {
        var t2 = d.tasks.find(function (x) { return x.id === id; });
        if (!t2) fail('المهمة غير موجودة');
        if (!t2.agentId) fail('حدّد موظف للمهمة الأول');
        if (t2.status === 'doing') fail('المهمة شغالة بالفعل');
        t2.status = 'doing';
        save();
        runTask(id);
        return { task: t2 };
      }
      if (method === 'POST' && id && action === 'handoff') {
        var th = d.tasks.find(function (x) { return x.id === id; });
        if (!th) fail('المهمة غير موجودة');
        var to = body.toAgentId ? d.agents.find(function (x) { return x.id === body.toAgentId; }) : null;
        if (!to) fail('اختار مين عليه الخطوة الجاية');
        var fromA = d.agents.find(function (x) { return x.id === th.agentId; });
        th.handoff = th.handoff || [];
        th.handoff.unshift({
          id: uid('hnd'), at: nowISO(),
          fromId: th.agentId || '', fromName: fromA ? fromA.name : '—',
          toId: to.id, toName: to.name,
          delivered: (body.delivered || '').trim(),
          nextStep: (body.nextStep || '').trim(),
          status: (body.status || 'review')
        });
        th.agentId = to.id;
        th.status = body.status || 'review';
        save();
        log('تسليم «' + th.title + '» من ' + (fromA ? fromA.name : '—') + ' لـ ' + to.name, 'task');
        return { task: th };
      }
    }

    if (resource === 'meetings' && method === 'POST' && !id) {
      if (!(body.topic || '').trim()) fail('موضوع الاجتماع مطلوب');
      var ids = (body.agentIds || []).filter(function (x) { return !!agentById(x); });
      if (!ids.length) fail('اختار موظف واحد على الأقل');
      var meeting = {
        id: uid('meet'), topic: body.topic.trim(), agentIds: ids, status: 'running',
        transcript: [], summary: '', mode: '', createdAt: nowISO(), finishedAt: ''
      };
      d.meetings.unshift(meeting);
      save();
      runMeeting(meeting.id);
      return { meeting: meeting };
    }

    if (resource === 'meetings' && method === 'DELETE' && id) {
      var mt = d.meetings.find(function (x) { return x.id === id; });
      if (!mt) fail('الاجتماع غير موجود');
      d.meetings = d.meetings.filter(function (x) { return x.id !== id; });
      save();
      return { ok: true };
    }

    if (resource === 'reports' && method === 'DELETE' && id) {
      var rp = d.reports.find(function (x) { return x.id === id; });
      if (!rp) fail('التقرير غير موجود');
      d.reports = d.reports.filter(function (x) { return x.id !== id; });
      save();
      return { ok: true };
    }

    if (resource === 'settings' && method === 'POST') {
      if (body.mode === 'owner' || body.mode === 'team' || body.mode === 'client') {
        d.mode = body.mode;
        save();
      }
      if (typeof body.showLeads === 'boolean') {
        d.showLeads = body.showLeads;
        save();
      }
      return { settings: publicState().settings, mode: d.mode, showLeads: d.showLeads };
    }

    if (COLLECTIONS[resource]) {
      var spec = COLLECTIONS[resource];
      var list = d[resource];
      var item = id ? list.find(function (x) { return x.id === id; }) : null;

      if (resource === 'mentors' && id && action === 'ask' && method === 'POST') {
        if (!item) fail('المرشد غير موجود');
        var question = (body.question || '').trim();
        if (!question) fail('اكتب السؤال الأول');
        var answer = demoMentorAnswer(item, question);
        item.qa = item.qa || [];
        item.qa.unshift({ id: uid('qa'), question: question, answer: answer, mode: 'demo', at: nowISO() });
        item.qa = item.qa.slice(0, 12);
        save();
        log('سؤال لـ' + item.name + ': ' + question.slice(0, 60), 'mentor');
        return { mentor: item, answer: answer, mode: 'demo' };
      }

      if (resource === 'mentors' && id && action === 'notes') {
        if (!item) fail('المرشد غير موجود');
        if (method === 'POST') {
          if (!(body.title || '').trim() || !(body.body || '').trim()) fail('عنوان الملاحظة ونصها مطلوبين');
          item.notes = item.notes || [];
          item.notes.unshift({ id: uid('note'), title: body.title.trim(), body: body.body.trim() });
          save();
          return { mentor: item };
        }
        if (method === 'DELETE' && sub) {
          item.notes = (item.notes || []).filter(function (n) { return n.id !== sub; });
          save();
          return { mentor: item };
        }
      }

      if (resource === 'courses' && id && action === 'lessons') {
        if (!item) fail('المقرر غير موجود');
        if (method === 'POST') {
          if (!(body.title || '').trim()) fail('عنوان الدرس مطلوب');
          item.lessons = item.lessons || [];
          item.lessons.push({ id: uid('lsn'), title: body.title.trim(), done: false });
          save();
          return { course: item };
        }
        if (method === 'PATCH' && sub) {
          var lesson = (item.lessons || []).find(function (l) { return l.id === sub; });
          if (!lesson) fail('الدرس غير موجود');
          if (typeof body.done === 'boolean') lesson.done = body.done;
          save();
          return { course: item };
        }
        if (method === 'DELETE' && sub) {
          item.lessons = (item.lessons || []).filter(function (l) { return l.id !== sub; });
          save();
          return { course: item };
        }
      }

      if (resource === 'skills' && id && action === 'assign' && method === 'POST') {
        if (!item) fail('المهارة غير موجودة');
        var ag = agentById(body.agentId);
        if (!ag) fail('الموظف غير موجود');
        item.agentIds = item.agentIds || [];
        if (body.on === false) item.agentIds = item.agentIds.filter(function (x) { return x !== ag.id; });
        else if (item.agentIds.indexOf(ag.id) === -1) item.agentIds.push(ag.id);
        save();
        return { skill: item };
      }

      if (method === 'POST' && !id) {
        var record = Object.assign({ id: uid(spec.prefix), createdAt: nowISO() }, spec.defaults || {});
        spec.fields.forEach(function (f) {
          if (body[f] !== undefined) record[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];
        });
        if (!record[spec.required]) fail('الحقل مطلوب: ' + spec.required);
        list.unshift(record);
        save();
        return { item: record };
      }
      if (method === 'PATCH' && id) {
        if (!item) fail('العنصر غير موجود');
        spec.fields.forEach(function (f) {
          if (body[f] !== undefined) item[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];
        });
        save();
        return { item: item };
      }
      if (method === 'DELETE' && id) {
        if (!item) fail('العنصر غير موجود');
        d[resource] = list.filter(function (x) { return x.id !== id; });
        save();
        return { ok: true };
      }
    }

    fail('مسار غير معروف: ' + path);
  }


  /* ---- data.json: أرقام الشركة الحقيقية، ولو الملف مش موجود بنرجع للبيانات المحلية ---- */
  var DATA_URL = 'data.json';

  function taskStatus(s) {
    if (s === 'review') return 'review';
    if (s === 'done') return 'done';
    if (s === 'doing' || s === 'busy') return 'doing';
    return 'todo';
  }

  function applyData(json) {
    if (!json || !Array.isArray(json.outlets) || !Array.isArray(json.people)) return false;
    var d = load();
    d.data = json;
    var key = String(json.version || '') + '|' + String(json.updatedAt || '');
    if (d.dataVersion === key) { save(); return true; }
    var stamp = json.updatedAt ? (json.updatedAt + 'T00:00:00.000Z') : nowISO();
    var oldAgents = d.agents || [];
    var oldTasks = d.tasks || [];
    var keepAgents = oldAgents.filter(function (a) { return a.userCreated; });
    var editedAgents = {};
    oldAgents.forEach(function (a) { if (a.userEdited) editedAgents[a.id] = a; });
    var oldTaskById = {};
    oldTasks.forEach(function (t) { oldTaskById[t.id] = t; });
    var keepTasks = oldTasks.filter(function (t) { return t.userCreated; });
    d.agents = json.people.map(function (p) {
      return {
        id: p.id, name: p.name, role: p.role, dept: p.outlet || 'قسم عام',
        duty: p.duty || '', instructions: p.duty || '', slot: (p.slot != null ? p.slot : null),
        manager: !!p.manager, status: p.status || 'available', createdAt: stamp, demo: false
      };
    });
    d.tasks = (json.tasks || []).map(function (t) {
      return {
        id: t.id, title: t.title, detail: '', agentId: t.owner || '',
        status: taskStatus(t.status), dueAt: t.due || '', project: t.outlet || '',
        output: t.output || '', handoff: [], createdAt: stamp, demo: false
      };
    });
    // الشغل اللي المستخدم عمله أو عدّله بيفضل موجود بعد تحديث data.json
    var taken = {};
    d.agents.forEach(function (a) { if (a.slot != null) taken[a.slot] = 1; });
    keepAgents.forEach(function (a) {
      if (a.slot == null || taken[a.slot]) {
        var free = 0;
        while (taken[free]) free += 1;
        a.slot = free;
      }
      taken[a.slot] = 1;
    });
    d.agents = d.agents.map(function (a) {
      var e = editedAgents[a.id];
      if (!e) return a;
      ['name', 'role', 'dept', 'duty', 'status', 'instructions'].forEach(function (k) {
        if (e[k] !== undefined && e[k] !== '') a[k] = e[k];
      });
      a.userEdited = true;
      return a;
    }).concat(keepAgents);
    d.tasks = d.tasks.map(function (t) {
      var o = oldTaskById[t.id];
      if (!o) return t;
      if (o.handoff && o.handoff.length) { t.handoff = o.handoff; t.agentId = o.agentId; }
      if (o.userEdited) {
        ['status', 'project', 'output', 'dueAt', 'agentId', 'title', 'detail'].forEach(function (k) {
          if (o[k] !== undefined && o[k] !== '') t[k] = o[k];
        });
        t.userEdited = true;
      }
      return t;
    }).concat(keepTasks);
    var nameOf = {};
    json.people.forEach(function (p) { nameOf[p.id] = p.name; });
    d.docs = (json.deliverables || []).map(function (x) {
      return { id: x.id, title: x.title, type: x.kind || 'ملف', dept: x.outlet || '',
        owner: nameOf[x.owner] || x.owner || '', link: '', notes: '', createdAt: stamp };
    });
    d.depts = (json.outlets || []).map(function (o, i) {
      return { id: 'dept_' + (o.id || i), name: o.name, color: o.color || '', demo: false };
    });
    d.dataVersion = key;
    db = ensure(d);
    save();
    return true;
  }

  function loadData() {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(DATA_URL + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (json) { return applyData(json) ? json : null; })
      .catch(function () { return null; });
  }

  window.MawaLocal = {
    api: api,
    state: publicState,
    loadData: loadData,
    reset: function () {
      db = ensure(clone(SEED));
      save();
    }
  };

  // زر "رجّع البيانات الافتراضية" في الإعدادات
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-action="reset-local"]');
    if (!btn) return;
    e.preventDefault();
    if (!window.confirm('هيرجع كل حاجة للبيانات الافتراضية ويمسح اللي عملته. نكمل؟')) return;
    window.MawaLocal.reset();
    if (window.MawaCtx) window.MawaCtx.refresh();
  });
})();
