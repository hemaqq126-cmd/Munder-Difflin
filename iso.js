/* MAWA HQ — محرّك المكتب الحيّ (Canvas 2D، من غير مكتبات ولا صور)
   مساحة أكبر + موظفين بيمشوا + ركنة قهوة + مطعم + غرفة اجتماعات + كاميرا بتقرّب على الشخص */
(function (global) {
  'use strict';

  /* ---------------- الإسقاط الأيزومتري ---------------- */
  var TW = 64, TH = 32, ZS = 34;

  function proj(x, y, z) {
    z = z || 0;
    return [(x - y) * (TW / 2), (x + y) * (TH / 2) - z * ZS];
  }

  /* ---------------- مقاس المقر وتوزيعه ---------------- */
  var WORLD = { W: 24.4, D: 21.8 };

  var DESK = { w: 2.2, d: 1.4, h: 0.72 };
  var COLS = [1.8, 5.0, 8.2, 11.4];
  var ROWS = [1.8, 4.9, 8.0, 11.1];
  var AISLE_X = [0.85, 15.0];
  var AISLE_Y = 13.7;

  var MANAGER = { x0: 16.4, y0: 1.3, x1: 21.6, y1: 5.9, h: 2.7 };
  var MEETING = { x0: 16.4, y0: 7.5, x1: 23.6, y1: 13.9, h: 2.7 };
  var COFFEE = { x0: 1.1, y0: 17.7, x1: 6.1, y1: 21.0 };
  var RESTO = { x0: 7.5, y0: 17.7, x1: 14.1, y1: 21.2 };
  var LOUNGE = { x0: 16.4, y0: 16.1, x1: 21.8, y1: 19.8 };
  var DOOR = { x: 23.1, y: 18.8 };

  var SLOTS = [];
  (function () {
    for (var r = 0; r < ROWS.length; r += 1) {
      for (var c = 0; c < COLS.length; c += 1) {
        SLOTS.push({ x: COLS[c], y: ROWS[r], row: r, col: c, i: SLOTS.length });
      }
    }
  })();

  /* نقاط الوقوف */
  function deskStand(slot) { return { x: slot.x + DESK.w / 2, y: slot.y + 2.02 }; }

  var MEET_C = { x: (MEETING.x0 + MEETING.x1) / 2, y: (MEETING.y0 + MEETING.y1) / 2 };
  var MGR_STAND = { x: MANAGER.x0 + 2.31, y: MANAGER.y0 + 3.16 };

  /* ---------------- ألوان ---------------- */
  var C = {
    floorA: '#f6f0e4', floorB: '#e9dfcc', grid: 'rgba(120,110,90,0.10)',
    wall: '#f8f3e9', wall2: '#efe7d8', wallTop: '#ffffff', base: '#ddd2bd',
    desk: { top: '#ffffff', left: '#f0f1f5', right: '#d9dce4' },
    panel: { top: '#f7f8fb', left: '#e6e8ee', right: '#d3d7e0' },
    metal: { top: '#ccd2dc', left: '#a9b0bd', right: '#9aa2b0' },
    screen: { top: '#2b3450', left: '#1b2236', right: '#3a4668' },
    chair: { top: '#f0803f', left: '#c85a26', right: '#dc6a2c' },
    plant: ['#4fbf76', '#2f8f52', '#79d99b'],
    pot: { top: '#d99a58', left: '#b0723a', right: '#c2823f' },
    table: { top: '#ffffff', left: '#eceef4', right: '#d6dae3' },
    wood: { top: '#c99a6a', left: '#9d7248', right: '#b08355' },
    counter: { top: '#fdfbf6', left: '#e3dccd', right: '#cfc7b5' },
    sofa: { top: '#8f9fc4', left: '#5f6f96', right: '#6f7ea6' },
    glass: 'rgba(140,190,235,0.16)', glassEdge: 'rgba(120,165,215,0.55)',
    rug: 'rgba(122,190,150,0.32)'
  };

  function deptColor(dept) {
    var d = String(dept || '');
    if (d.indexOf('المدير') >= 0) return '#ffd166';
    if (d.indexOf('المحتوى') >= 0) return '#7c9dff';
    if (d.indexOf('التسويق') >= 0) return '#ffb066';
    if (d.indexOf('الاجتماعات') >= 0) return '#b197fc';
    if (d.indexOf('المهام') >= 0) return '#4dd4ac';
    if (d.indexOf('التقارير') >= 0) return '#7fd7ff';
    if (d.indexOf('الإنتاج') >= 0) return '#63d9b4';
    if (d.indexOf('الموارد') >= 0) return '#ff8fb1';
    return '#8aa4e8';
  }

  /* ---------------- رسم أساسي ---------------- */
  function poly(ctx, list, fill, alpha) {
    ctx.beginPath();
    ctx.moveTo(list[0][0], list[0][1]);
    for (var i = 1; i < list.length; i += 1) ctx.lineTo(list[i][0], list[i][1]);
    ctx.closePath();
    if (alpha != null) { var a = ctx.globalAlpha; ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = a; }
    else { ctx.fillStyle = fill; ctx.fill(); }
  }

  function line(ctx, a, b, color, w) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color; ctx.lineWidth = w || 1; ctx.stroke();
  }

  function box(ctx, x, y, z0, w, d, h, c, alpha) {
    var t = [proj(x, y, z0 + h), proj(x + w, y, z0 + h), proj(x + w, y + d, z0 + h), proj(x, y + d, z0 + h)];
    var f = [proj(x, y + d, z0 + h), proj(x + w, y + d, z0 + h), proj(x + w, y + d, z0), proj(x, y + d, z0)];
    var r = [proj(x + w, y, z0 + h), proj(x + w, y + d, z0 + h), proj(x + w, y + d, z0), proj(x + w, y, z0)];
    poly(ctx, t, c.top, alpha); poly(ctx, f, c.left, alpha); poly(ctx, r, c.right, alpha);
  }

  function floorRect(ctx, x0, y0, x1, y1, fill, alpha) {
    poly(ctx, [proj(x0, y0), proj(x1, y0), proj(x1, y1), proj(x0, y1)], fill, alpha);
  }

  function floorEllipse(ctx, cx, cy, rx, ry, fill, alpha) {
    var p = proj(cx, cy, 0);
    ctx.beginPath(); ctx.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI * 2);
    if (alpha != null) { var a = ctx.globalAlpha; ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = a; }
    else { ctx.fillStyle = fill; ctx.fill(); }
  }

  function shadow(ctx, cx, cy, rx, ry) { floorEllipse(ctx, cx, cy, rx, ry, 'rgba(4,10,24,0.26)'); }

  function glowRing(ctx, cx, cy, color, alpha, t) {
    var p = proj(cx, cy, 0);
    var pulse = 1 + Math.sin(t * 2.2) * 0.06;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 34 * pulse, 17 * pulse, 0, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.globalAlpha = alpha == null ? 0.5 : alpha; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 22 * pulse, 11 * pulse, 0, 0, Math.PI * 2);
    ctx.globalAlpha = (alpha == null ? 0.5 : alpha) * 0.45; ctx.stroke();
    ctx.restore();
  }

  function chair(ctx, x, y, facing) {
    box(ctx, x, y, 0, 0.62, 0.62, 0.4, C.chair);
    var by = facing === 'n' ? y + 0.52 : y;
    box(ctx, x + 0.04, by, 0.4, 0.54, 0.1, 0.5, C.chair);
  }

  function monitor(ctx, x, y, w, z0) {
    box(ctx, x + w / 2 - 0.14, y + 0.16, z0, 0.28, 0.12, 0.12, C.metal);
    box(ctx, x, y, z0 + 0.1, w, 0.1, 0.52, C.screen);
    var p = proj(x + 0.08, y + 0.105, z0 + 0.18);
    var q = proj(x + w - 0.08, y + 0.105, z0 + 0.56);
    poly(ctx, [[p[0], p[1]], [q[0], p[1]], [q[0], q[1]], [p[0], q[1]]], '#4a6bb5', 0.85);
  }

  function desk(ctx, slot, agent) {
    var x = slot.x, y = slot.y, cx = x + DESK.w / 2, cy = y + DESK.d / 2;
    floorRect(ctx, x - 0.18, y + 0.08, x + DESK.w + 0.18, y + DESK.d + 1.28,
      agent ? deptColor(agent.dept) : '#c9d0dc', agent ? 0.42 : 0.18);
    if (!agent) ctx.globalAlpha = 0.26;
    shadow(ctx, cx, cy + 0.25, 40, 19);
    box(ctx, x + 0.06, y - 0.02, 0, DESK.w - 0.12, 0.1, 0.6, C.panel);
    box(ctx, x, y + 0.12, 0, DESK.w, DESK.d, DESK.h, C.desk);
    monitor(ctx, x + 0.56, y + 0.24, 1.05, DESK.h);
    box(ctx, x + DESK.w / 2 - 0.4, y + 0.82, DESK.h, 0.8, 0.28, 0.04, C.metal);
    box(ctx, x + DESK.w - 0.36, y + 0.4, DESK.h, 0.18, 0.18, 0.2, { top: '#fff', left: '#e3e9f5', right: '#cfd8e8' });
    chair(ctx, cx - 0.31, y + DESK.d + 0.34, 'n');
    if (!agent) {
      var p = proj(cx, y + 0.9, 0.9);
      ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#6d778c';
      ctx.font = '600 10px "Noto Sans Arabic", Tahoma, sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('متاح', p[0], p[1]); ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  function pingPong(ctx, x, y) {
    var w = 2.6, d = 1.35;
    shadow(ctx, x + w / 2, y + d / 2, 46, 22);
    box(ctx, x + 0.5, y + 0.3, 0, 0.1, 0.1, 0.62, C.metal);
    box(ctx, x + w - 0.6, y + 0.3, 0, 0.1, 0.1, 0.62, C.metal);
    box(ctx, x + 0.5, y + d - 0.4, 0, 0.1, 0.1, 0.62, C.metal);
    box(ctx, x + w - 0.6, y + d - 0.4, 0, 0.1, 0.1, 0.62, C.metal);
    box(ctx, x, y, 0.62, w, d, 0.1, { top: '#2f56a8', left: '#1f3d80', right: '#264a92' });
    var a = proj(x + 0.12, y + 0.12, 0.72), b = proj(x + w - 0.12, y + 0.12, 0.72);
    line(ctx, a, b, 'rgba(255,255,255,0.75)', 1.4);
    var c = proj(x + 0.12, y + d - 0.12, 0.72), e = proj(x + w - 0.12, y + d - 0.12, 0.72);
    line(ctx, c, e, 'rgba(255,255,255,0.75)', 1.4);
    var n1 = proj(x + w / 2, y, 0.72), n2 = proj(x + w / 2, y + d, 0.72);
    line(ctx, n1, n2, 'rgba(255,255,255,0.9)', 1.6);
    var t1 = proj(x + w / 2, y + d / 2, 1.06);
    ctx.beginPath(); ctx.arc(t1[0], t1[1], 3.2, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  }

  function plant(ctx, x, y, k) {
    k = k || 1;
    shadow(ctx, x + 0.22 * k, y + 0.22 * k, 16 * k, 8 * k);
    box(ctx, x, y, 0, 0.44 * k, 0.44 * k, 0.38 * k, C.pot);
    var p = proj(x + 0.22 * k, y + 0.22 * k, 0.62 * k);
    var p2 = proj(x + 0.1 * k, y + 0.34 * k, 0.86 * k);
    var p3 = proj(x + 0.34 * k, y + 0.1 * k, 0.9 * k);
    ctx.beginPath(); ctx.arc(p[0], p[1], 11 * k, 0, Math.PI * 2); ctx.fillStyle = C.plant[1]; ctx.fill();
    ctx.beginPath(); ctx.arc(p2[0], p2[1], 8 * k, 0, Math.PI * 2); ctx.fillStyle = C.plant[0]; ctx.fill();
    ctx.beginPath(); ctx.arc(p3[0], p3[1], 7.5 * k, 0, Math.PI * 2); ctx.fillStyle = C.plant[2]; ctx.fill();
  }

  function roundTable(ctx, x, y, r, h) {
    h = h || 0.62;
    shadow(ctx, x, y, r * 26, r * 13);
    box(ctx, x - 0.07, y - 0.07, 0, 0.14, 0.14, h, C.metal);
    var p = proj(x, y, h);
    ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 26, r * 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.table.top; ctx.fill();
    ctx.strokeStyle = 'rgba(120,145,190,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  }

  function stool(ctx, x, y) {
    shadow(ctx, x, y, 10, 5);
    box(ctx, x - 0.06, y - 0.06, 0, 0.12, 0.12, 0.42, C.metal);
    var p = proj(x, y, 0.45);
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7d8cb0'; ctx.fill();
  }

  function coffeeCorner(ctx) {
    var z = COFFEE;
    floorRect(ctx, z.x0, z.y0, z.x1, z.y1, 'rgba(255,190,120,0.06)');
    /* كاونتر */
    box(ctx, z.x0 + 0.3, z.y0 + 0.2, 0, 3.4, 0.75, 0.95, C.counter);
    box(ctx, z.x0 + 0.3, z.y0 + 0.2, 0.95, 3.4, 0.75, 0.06, { top: '#d9b48a', left: '#b08b5f', right: '#c49a6b' });
    /* ماكينة القهوة */
    box(ctx, z.x0 + 0.7, z.y0 + 0.35, 1.01, 0.7, 0.5, 0.55, { top: '#3a4a6d', left: '#222c44', right: '#2c3852' });
    var mp = proj(z.x0 + 1.05, z.y0 + 0.62, 1.3);
    ctx.beginPath(); ctx.arc(mp[0], mp[1], 5, 0, Math.PI * 2); ctx.fillStyle = '#ffb066'; ctx.fill();
    /* أكواب */
    for (var i = 0; i < 3; i += 1) {
      box(ctx, z.x0 + 2.2 + i * 0.22, z.y0 + 0.42, 1.01, 0.14, 0.14, 0.16, { top: '#fff', left: '#e6ebf7', right: '#cfd8e8' });
    }
    /* ترابيزتين */
    roundTable(ctx, z.x0 + 1.3, z.y0 + 2.0, 0.9);
    roundTable(ctx, z.x0 + 3.5, z.y0 + 2.3, 0.9);
    stool(ctx, z.x0 + 0.75, z.y0 + 2.0); stool(ctx, z.x0 + 1.85, z.y0 + 2.0);
    stool(ctx, z.x0 + 2.95, z.y0 + 2.3); stool(ctx, z.x0 + 4.05, z.y0 + 2.3);
    tag(ctx, 'ركنة القهوة', z.x0 + 2.5, z.y0 + 0.1, 2.9);
  }

  function restaurant(ctx) {
    var z = RESTO;
    floorRect(ctx, z.x0, z.y0, z.x1, z.y1, 'rgba(120,220,180,0.05)');
    /* كاونتر الأكل */
    box(ctx, z.x0 + 0.3, z.y0 + 0.15, 0, 3.0, 0.7, 0.95, { top: '#e8f0f8', left: '#c3cfdf', right: '#b0bdd2' });
    box(ctx, z.x0 + 0.35, z.y0 + 0.2, 0.95, 0.9, 0.5, 0.18, { top: '#ffd8a8', left: '#e0b483', right: '#eec091' });
    box(ctx, z.x0 + 1.5, z.y0 + 0.2, 0.95, 0.9, 0.5, 0.18, { top: '#a8e6b8', left: '#84c497', right: '#96d7a8' });
    /* طربيزات */
    roundTable(ctx, z.x0 + 1.4, z.y0 + 2.0, 1.0, 0.68);
    roundTable(ctx, z.x0 + 4.1, z.y0 + 1.9, 1.0, 0.68);
    roundTable(ctx, z.x0 + 2.9, z.y0 + 3.0, 1.0, 0.68);
    stool(ctx, z.x0 + 0.85, z.y0 + 2.0); stool(ctx, z.x0 + 1.95, z.y0 + 2.0);
    stool(ctx, z.x0 + 3.55, z.y0 + 1.9); stool(ctx, z.x0 + 4.65, z.y0 + 1.9);
    stool(ctx, z.x0 + 2.35, z.y0 + 3.0); stool(ctx, z.x0 + 3.45, z.y0 + 3.0);
    tag(ctx, 'المطعم', z.x0 + 3.2, z.y0 + 0.05, 2.9);
  }

  function meetingRoom(ctx) {
    var z = MEETING;
    floorRect(ctx, z.x0, z.y0, z.x1, z.y1, 'rgba(170,200,255,0.06)');
    var cx = MEET_C.x, cy = MEET_C.y, w = 3.6, d = 2.0, h = 0.66;
    shadow(ctx, cx, cy + 0.2, 60, 28);
    box(ctx, cx - w / 2, cy - d / 2, 0, w, d, h, C.table);
    box(ctx, cx - w / 2 + 0.25, cy - d / 2 + 0.25, h, w - 0.5, d - 0.5, 0.03, { top: 'rgba(140,170,255,0.2)', left: 'rgba(140,170,255,0.14)', right: 'rgba(140,170,255,0.14)' });
    box(ctx, cx - 1.1, cy - 0.55, h, 0.5, 0.34, 0.04, C.metal);
    box(ctx, cx + 0.5, cy + 0.2, h, 0.5, 0.34, 0.04, C.metal);
    chair(ctx, cx - w / 2 - 0.8, cy - 0.9, 'e');
    chair(ctx, cx - w / 2 - 0.8, cy + 0.35, 'e');
    chair(ctx, cx + w / 2 + 0.2, cy - 0.9, 'w');
    chair(ctx, cx + w / 2 + 0.2, cy + 0.35, 'w');
    chair(ctx, cx - 1.0, cy - d / 2 - 0.85, 's');
    chair(ctx, cx + 0.35, cy - d / 2 - 0.85, 's');
    chair(ctx, cx - 1.0, cy + d / 2 + 0.25, 'n');
    chair(ctx, cx + 0.35, cy + d / 2 + 0.25, 'n');
    /* شاشة على الحيطة */
    var sp = proj(z.x0 + 1.6, z.y0 + 0.05, 1.5);
    var sp2 = proj(z.x0 + 3.6, z.y0 + 0.05, 1.5);
    var sp3 = proj(z.x0 + 3.6, z.y0 + 0.05, 2.5);
    var sp4 = proj(z.x0 + 1.6, z.y0 + 0.05, 2.5);
    poly(ctx, [sp, sp2, sp3, sp4], '#0e1830');
    poly(ctx, [sp, sp2, sp3, sp4], '#4a6bb5', 0.5);
    plant(ctx, z.x1 - 0.9, z.y0 + 0.3, 0.85);
    tag(ctx, 'غرفة الاجتماعات', (z.x0 + z.x1) / 2, z.y0 + 0.1, 3.0);
  }

  function managerRoom(ctx) {
    var z = MANAGER;
    floorRect(ctx, z.x0, z.y0, z.x1, z.y1, 'rgba(255,214,140,0.05)');
    var x = z.x0 + 1.0, y = z.y0 + 1.1;
    shadow(ctx, x + 1.3, y + 1.0, 42, 19);
    box(ctx, x, y, 0, 2.6, 1.6, 0.76, C.desk);
    monitor(ctx, x + 0.5, y + 0.2, 1.2, 0.76);
    box(ctx, x + 0.9, y + 0.95, 0.76, 0.8, 0.28, 0.04, C.metal);
    chair(ctx, x + 1.0, y + 1.75, 'n');
    plant(ctx, z.x1 - 0.9, z.y0 + 0.3, 0.9);
    box(ctx, z.x0 + 0.15, z.y0 + 0.1, 0, 1.2, 0.32, 1.45, { top: '#3b4a6d', left: '#2a3450', right: '#323e5c' });
    tag(ctx, 'مكتب المدير العام', (z.x0 + z.x1) / 2, z.y0 + 0.1, 3.2);
  }

  function lounge(ctx) {
    var z = LOUNGE;
    floorRect(ctx, z.x0, z.y0, z.x1, z.y1, 'rgba(160,180,255,0.04)');
    var x = z.x0 + 0.5, y = z.y0 + 0.7;
    shadow(ctx, x + 1.1, y + 0.5, 40, 18);
    box(ctx, x, y, 0, 2.2, 0.85, 0.42, C.sofa);
    box(ctx, x, y, 0.42, 0.22, 0.85, 0.42, C.sofa);
    box(ctx, x + 1.98, y, 0.42, 0.22, 0.85, 0.42, C.sofa);
    box(ctx, x + 0.22, y - 0.02, 0.42, 1.76, 0.18, 0.4, { top: '#6779a3', left: '#414e70', right: '#4c5a80' });
    box(ctx, x + 0.55, y + 1.3, 0, 1.1, 0.62, 0.34, C.table);
    /* باب الاستقبال */
    var d = DOOR;
    var p1 = proj(d.x - 0.9, d.y + 0.4, 0), p2 = proj(d.x + 0.5, d.y + 0.4, 0);
    line(ctx, p1, p2, 'rgba(180,205,255,0.35)', 3);
    tag(ctx, 'الاستقبال', z.x0 + 1.6, z.y0 + 0.05, 2.9);
  }

  /* وسم الغرفة على الأرض */
  function tag(ctx, text, x, y, z) {
    var p = proj(x, y, z || 0);
    ctx.save();
    ctx.font = '700 11px "Noto Sans Arabic", Tahoma, sans-serif';
    ctx.textAlign = 'center';
    var w = ctx.measureText(text).width + 16;
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = 'rgba(12,20,40,0.85)';
    roundRect(ctx, p[0] - w / 2, p[1] - 9, w, 18, 9);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#cfe0ff';
    ctx.fillText(text, p[0], p[1] + 4);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------------- الموظف ---------------- */
  function drawAgent(ctx, a, t, selected) {
    var p = proj(a.x, a.y, 0);
    var walking = a.mode === 'walking';
    var seated = a.seated;
    var bob = walking ? Math.abs(Math.sin(a.walkPhase)) * 2.2 : 0;
    if (a.seated) bob = Math.sin(t * 2.4 + (a.x + a.y)) * 0.7;
    var lift = seated ? 0.5 : 0;

    shadow(ctx, a.x, a.y + 0.05, seated ? 11 : 13, seated ? 5.5 : 6.5);

    if (!seated) {
      var sw = walking ? Math.sin(a.walkPhase) * 0.1 : 0;
      box(ctx, a.x - 0.14, a.y - 0.06 + sw, 0, 0.13, 0.13, 0.42, { top: '#2f3a55', left: '#232c42', right: '#28314a' });
      box(ctx, a.x + 0.02, a.y - 0.06 - sw, 0, 0.13, 0.13, 0.42, { top: '#2f3a55', left: '#232c42', right: '#28314a' });
    }

    var bodyBase = lift + (seated ? 0.1 : 0.4);
    var torsoH = seated ? 0.62 : 0.72;
    var col = a.color || '#7c9dff';
    /* الجسم */
    var b1 = proj(a.x - 0.18, a.y - 0.18, bodyBase);
    var b2 = proj(a.x + 0.18, a.y + 0.18, bodyBase + torsoH);
    var w = Math.abs(b2[0] - b1[0]) + 12;
    var h = Math.abs(b2[1] - b1[1]) - bob;
    var cxp = (b1[0] + b2[0]) / 2, cyp = (b1[1] + b2[1]) / 2;
    ctx.save();
    var grd = ctx.createLinearGradient(cxp - w / 2, 0, cxp + w / 2, 0);
    grd.addColorStop(0, shade(col, -0.22));
    grd.addColorStop(0.55, col);
    grd.addColorStop(1, shade(col, 0.16));
    ctx.fillStyle = grd;
    roundRect(ctx, cxp - w / 2, cyp - h / 2 - 6, w, h + 8, 5);
    ctx.fill();
    /* ياقة */
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(cxp, cyp - h / 2 - 2, 2.6, 0, Math.PI * 2); ctx.fill();
    /* الراس */
    var hp = proj(a.x, a.y, bodyBase + torsoH + 0.2);
    var hr = seated ? 7 : 7.6;
    ctx.beginPath(); ctx.arc(hp[0], hp[1] - bob - 2, hr, 0, Math.PI * 2);
    ctx.fillStyle = a.skin || '#e8b98f'; ctx.fill();
    /* شعر */
    ctx.beginPath();
    ctx.arc(hp[0], hp[1] - bob - 2.6, hr, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fillStyle = a.hair || '#2a2233'; ctx.fill();
    /* اتجاه النظر */
    if (a.face) {
      ctx.beginPath();
      ctx.arc(hp[0] + a.face * 2.2, hp[1] - bob - 1.2, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = '#20263a'; ctx.fill();
    }
    ctx.restore();

    if (selected) {
      glowRing(ctx, a.x, a.y + 0.05, '#9fc0ff', 0.75, t);
      var bp = proj(a.x, a.y, bodyBase + torsoH + 0.9);
      ctx.save();
      ctx.font = '700 11px "Noto Sans Arabic", Tahoma, sans-serif';
      ctx.textAlign = 'center';
      var badge = a.presenceLabel || 'على مكتبه';
      var bw = ctx.measureText(badge).width + 14;
      ctx.fillStyle = 'rgba(30,45,85,0.92)';
      roundRect(ctx, bp[0] - bw / 2, bp[1] - 9, bw, 18, 9); ctx.fill();
      ctx.fillStyle = '#dbe6ff';
      ctx.fillText(badge, bp[0], bp[1] + 4);
      ctx.restore();
    }
  }

  function shade(hex, amt) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt > 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  }

  /* ---------------- المحرّك ---------------- */
  function mount(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var state = { agents: [], tasks: [] };
    var agents = [];
    var cam = { x: 0, y: 0, s: 1 };
    var fitScale = 1;
    var filter = 'all';
    var selected = null;
    var raf = null, last = 0, tSec = 0, dpr = 1;
    var lastW = 0, lastH = 0;
    var dragging = false, dragMoved = false, dragSX = 0, dragSY = 0, dragCX = 0, dragCY = 0;
    var pinch = null;
    var camAnim = null;
    var initialised = false;

    var card = document.getElementById('scene-card');

    /* --- أهداف التنقل --- */
    var SPOTS = [
      { id: 'coffee1', label: 'في ركنة القهوة ☕', x: COFFEE.x0 + 1.3, y: COFFEE.y0 + 2.0, sit: true, w: 3 },
      { id: 'coffee2', label: 'في ركنة القهوة ☕', x: COFFEE.x0 + 3.5, y: COFFEE.y0 + 2.3, sit: true, w: 3 },
      { id: 'resto1', label: 'في المطعم 🍽', x: RESTO.x0 + 1.4, y: RESTO.y0 + 2.0, sit: true, w: 2 },
      { id: 'resto2', label: 'في المطعم 🍽', x: RESTO.x0 + 4.1, y: RESTO.y0 + 1.9, sit: true, w: 2 },
      { id: 'resto3', label: 'في المطعم 🍽', x: RESTO.x0 + 2.9, y: RESTO.y0 + 3.0, sit: true, w: 2 },
      { id: 'meet1', label: 'في الاجتماعات', x: MEET_C.x - 1.0, y: MEET_C.y + 1.35, sit: true, w: 3 },
      { id: 'meet2', label: 'في الاجتماعات', x: MEET_C.x + 0.35, y: MEET_C.y + 1.35, sit: true, w: 3 },
      { id: 'meet3', label: 'في الاجتماعات', x: MEET_C.x - 1.0, y: MEET_C.y - 1.85, sit: true, w: 2 },
      { id: 'meet4', label: 'في الاجتماعات', x: MEET_C.x + 0.35, y: MEET_C.y - 1.85, sit: true, w: 2 },
      { id: 'lounge1', label: 'في الاستراحة', x: LOUNGE.x0 + 1.4, y: LOUNGE.y0 + 1.9, sit: true, w: 2 },
      { id: 'lounge2', label: 'في الاستراحة', x: LOUNGE.x0 + 2.9, y: LOUNGE.y0 + 1.9, sit: true, w: 1 },
      { id: 'manager', label: 'عند مكتب المدير', x: MGR_STAND.x, y: MGR_STAND.y + 1.3, sit: false, w: 1 }
    ];

    /* --- مسار المشي: ممرات بس --- */
    function route(from, to) {
      var pts = [{ x: from.x, y: from.y }];
      var ax1 = nearestAisle(from.x), ax2 = nearestAisle(to.x);
      if (Math.abs(from.y - to.y) > 0.4 || ax1 !== ax2) {
        pts.push({ x: ax1, y: from.y });
        if (Math.abs(from.y - AISLE_Y) > 0.5) pts.push({ x: ax1, y: AISLE_Y });
        if (ax2 !== ax1) pts.push({ x: ax2, y: AISLE_Y });
        if (Math.abs(to.y - AISLE_Y) > 0.5) pts.push({ x: ax2, y: to.y });
      }
      pts.push({ x: to.x, y: to.y });
      /* نشيل النقط المتكررة */
      var out = [];
      pts.forEach(function (p) {
        var q = out[out.length - 1];
        if (!q || Math.abs(q.x - p.x) > 0.05 || Math.abs(q.y - p.y) > 0.05) out.push(p);
      });
      return out;
    }

    function nearestAisle(x) { return Math.abs(x - AISLE_X[0]) < Math.abs(x - AISLE_X[1]) ? AISLE_X[0] : AISLE_X[1]; }

    /* --- تهيئة موظف جديد --- */
    function slotUsed(i) {
      return agents.some(function (o) { return o.slot && o.slot.i === i; });
    }
    function pickSlot(pref) {
      if (pref != null && SLOTS[pref] && !slotUsed(pref)) return SLOTS[pref];
      for (var i = 0; i < SLOTS.length; i += 1) if (!slotUsed(i)) return SLOTS[i];
      return SLOTS[0];
    }

    function spawn(a, idx, fromDoor) {
      var isMgr = !!a.manager;
      var slot = isMgr ? null : pickSlot(a.slot);
      var home = isMgr ? MGR_STAND : deskStand(slot);
      var o = {
        id: a.id, name: a.name, dept: a.dept, role: a.role, status: a.status,
        manager: isMgr, slot: slot, home: home,
        x: fromDoor ? DOOR.x : home.x, y: fromDoor ? DOOR.y : home.y,
        mode: fromDoor ? 'walking' : 'seated', seated: !fromDoor,
        presence: 'desk', presenceLabel: isMgr ? 'في مكتبه' : 'على مكتبه',
        path: fromDoor ? route(DOOR, home) : [], walkPhase: Math.random() * 6,
        face: 0, timer: 3 + Math.random() * 16, spot: null,
        color: deptColor(a.dept),
        skin: ['#e8b98f', '#d69a6d', '#f0c8a4', '#b97a52'][idx % 4],
        hair: ['#2a2233', '#3b2b22', '#1f1a26', '#4a3427'][(idx + 2) % 4]
      };
      agents.push(o);
      return o;
    }

    /* --- حالة المشهد من بيانات التطبيق --- */
    function setState(s) {
      state = s || state;
      var list = (state.agents || []);
      var seen = {};
      list.forEach(function (a) { seen[a.id] = true; });
      /* موظفين جداد: أول تحميل يبدأوا قاعدين على مكاتبهم، وأي حد جديد بعد كده يدخل من الباب */
      var fromDoor = agents.length > 0;
      list.forEach(function (a, i) {
        var ex = agents.filter(function (o) { return o.id === a.id; })[0];
        if (!ex) { spawn(a, i, fromDoor); return; }
        ex.name = a.name; ex.dept = a.dept; ex.role = a.role; ex.status = a.status;
        ex.color = deptColor(a.dept);
        if (a.status === 'offline' && ex.mode !== 'gone' && ex.mode !== 'walking-out') {
          ex.mode = 'walking-out'; ex.path = route({ x: ex.x, y: ex.y }, DOOR); ex.seated = false;
        }
        if (a.status !== 'offline' && ex.mode === 'gone') {
          ex.x = DOOR.x; ex.y = DOOR.y; ex.mode = 'walking'; ex.path = route(DOOR, ex.home);
        }
      });
      /* موظفين اتشالوا */
      agents = agents.filter(function (o) {
        if (seen[o.id]) return true;
        o.removed = true;
        if (o.mode === 'gone') return false;
        o.mode = 'walking-out'; o.path = route({ x: o.x, y: o.y }, DOOR); o.seated = false;
        return true;
      });
      if (selected && !seen[selected.id]) { selected = null; hideCard(); }
      initialised = true;
      updateCard();
    }

    /* --- حركة --- */
    function update(dt) {
      agents.forEach(function (a) {
        if (a.mode === 'walking' || a.mode === 'walking-out') {
          var tgt = a.path[0];
          if (!tgt) {
            if (a.mode === 'walking-out') {
              if (a.removed) { a.mode = 'gone'; }
              else { a.mode = 'gone'; }
              return;
            }
            a.mode = 'idle';
            a.seated = !!(a.spot && a.spot.sit);
            a.timer = 8 + Math.random() * 12;
            return;
          }
          var dx = tgt.x - a.x, dy = tgt.y - a.y;
          var dist = Math.hypot(dx, dy);
          var speed = 2.7;
          if (dist < 0.06) { a.path.shift(); return; }
          a.x += (dx / dist) * speed * dt;
          a.y += (dy / dist) * speed * dt;
          a.walkPhase += dt * 11;
          a.face = Math.abs(dx) > 0.02 ? (dx > 0 ? 1 : -1) : a.face;
          a.seated = false;
          return;
        }
        if (a.mode === 'idle') {
          a.timer -= dt;
          if (a.timer <= 0) {
            /* ارجع لمكتبك */
            a.spot = null;
            a.presence = 'desk'; a.presenceLabel = 'على مكتبه';
            a.mode = 'walking';
            a.path = route({ x: a.x, y: a.y }, a.home);
            return;
          }
          return;
        }
        if (a.mode === 'seated') {
          a.timer -= dt;
          if (a.timer <= 0 && !a.manager) {
            var pool = SPOTS.filter(function (sp) {
              return sp.w > 0 && !agents.some(function (o) { return o !== a && o.spot && o.spot.id === sp.id; });
            });
            if (!pool.length) { a.timer = 4; return; }
            var total = pool.reduce(function (n, s) { return n + s.w; }, 0);
            var r = Math.random() * total, pick = pool[0];
            for (var i = 0; i < pool.length; i += 1) { r -= pool[i].w; if (r <= 0) { pick = pool[i]; break; } }
            a.spot = pick;
            a.presence = pick.id.replace(/\d+$/, '');
            a.presenceLabel = pick.label;
            a.mode = 'walking';
            a.seated = false;
            a.path = route({ x: a.x, y: a.y }, { x: pick.x, y: pick.y });
            a.timer = 10 + Math.random() * 16;
          }
        }
      });
      agents = agents.filter(function (a) { return a.mode !== 'gone' || !a.removed; });
    }

    /* --- كاميرا --- */
    function bounds() {
      var pts = [proj(0, 0, 0), proj(WORLD.W, 0, 0), proj(0, WORLD.D, 0), proj(WORLD.W, WORLD.D, 0), proj(0, 0, 3.2), proj(WORLD.W, 0, 3.2)];
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      pts.forEach(function (p) {
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
      });
      return { minX: minX, maxX: maxX, minY: minY, maxY: maxY, w: maxX - minX, h: maxY - minY };
    }

    function resize() {
      var w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
      dpr = Math.min(2, global.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      lastW = w; lastH = h;
      fit();
    }

    function defaultCam(w, h) {
      var b = bounds();
      var s = Math.min((w - 40) / b.w, (h - 28) / b.h);
      fitScale = s;
      if (w < 640) {
        /* على الموبايل نبدأ قرّب على منطقة المكاتب بدل ما المقر كله يبقى صغير */
        var cs = s * 1.9;
        var p = proj(7.4, 8.0, 0.8);
        return { x: w / 2 - p[0] * cs, y: h / 2 - p[1] * cs, s: cs };
      }
      var shift = w > 900 ? 150 : 0;
      return {
        x: w / 2 - shift - ((b.minX + b.maxX) / 2) * s,
        y: h / 2 - ((b.minY + b.maxY) / 2) * s,
        s: s
      };
    }

    function fit() {
      var w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
      var d = defaultCam(w, h);
      cam.s = d.s; cam.x = d.x; cam.y = d.y;
    }

    function animateTo(tx, ty, ts, ms) {
      camAnim = { x0: cam.x, y0: cam.y, s0: cam.s, x1: tx, y1: ty, s1: ts, t0: performance.now(), ms: ms || 650 };
    }

    function focus(id) {
      var a = agents.filter(function (o) { return o.id === id; })[0];
      if (!a) return;
      selected = a;
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var p = proj(a.x, a.y, 0.8);
      var s = Math.max(fitScale * 2.3, 1.05);
      s = Math.min(s, 3.2);
      var ty = w < 640 ? h * 0.34 : h / 2;   /* نخلي الشخص فوق بطاقة التفاصيل */
      animateTo(w / 2 - p[0] * s, ty - p[1] * s, s, 700);
      showCard(a);
    }

    function unfocus() {
      selected = null;
      hideCard();
      var w = canvas.clientWidth, h = canvas.clientHeight;
      var d = defaultCam(w, h);
      animateTo(d.x, d.y, d.s, 600);
    }

    /* --- بطاقة الموظف --- */
    function presenceOf(a) {
      if (a.status === 'offline') return 'خارج الخدمة';
      if (a.manager && a.presence === 'desk') return 'في مكتبه — المدير العام';
      if (a.presence === 'meeting') return 'في اجتماع';
      if (a.presence === 'coffee') return 'في ركنة القهوة ☕';
      if (a.presence === 'resto') return 'في المطعم 🍽';
      if (a.presence === 'lounge') return 'في الاستراحة';
      if (a.presence === 'manager') return 'عند مكتب المدير';
      return a.status === 'busy' ? 'على مكتبه — مشغول' : 'على مكتبه';
    }

    function showCard(a) {
      if (!card) return;
      card.hidden = false;
      updateCard();
    }

    function hideCard() { if (card) card.hidden = true; }

    function updateCard() {
      if (!card || card.hidden || !selected) return;
      var a = selected;
      var task = (state.tasks || []).filter(function (t) { return t.agentId === a.id && t.status !== 'done'; })[0];
      var dot = a.status === 'busy' ? '#ffa94d' : a.status === 'meeting' ? '#b197fc' : a.status === 'offline' ? '#6b7ba3' : '#4ade80';
      card.innerHTML =
        '<button class="sc-close" id="sc-close" aria-label="إغلاق">✕</button>' +
        '<div class="sc-name"><span class="sc-dot" style="background:' + dot + '"></span>' + escapeHtml(a.name) + '</div>' +
        '<div class="sc-role">' + escapeHtml(a.role || '') + (a.dept ? ' · ' + escapeHtml(a.dept) : '') + '</div>' +
        '<div class="sc-state">' + escapeHtml(presenceOf(a)) + '</div>' +
        (task ? '<div class="sc-task">شغال على: <b>' + escapeHtml(task.title) + '</b></div>' : '<div class="sc-task">مفيش مهمة مفتوحة دلوقتي</div>') +
        '<button class="btn btn-sm sc-btn" data-sc-profile="' + escapeHtml(a.id) + '">' + (a.manager ? 'كلّم المدير' : 'الملف الكامل') + '</button>';
      var btn = card.querySelector('[data-sc-profile]');
      if (btn) btn.addEventListener('click', function () { if (opts.onProfile) opts.onProfile(a.id); });
      var cl = card.querySelector('#sc-close');
      if (cl) cl.addEventListener('click', unfocus);
    }

    function escapeHtml(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* --- الرسم --- */
    function draw() {
      var w = canvas.clientWidth || 800, h = canvas.clientHeight || 500;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      /* خلفية */
      var bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#fbf7ee'); bg.addColorStop(1, '#efe6d5');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.scale(cam.s, cam.s);

      /* أرضية */
      var fp = [proj(0, 0), proj(WORLD.W, 0), proj(WORLD.W, WORLD.D), proj(0, WORLD.D)];
      var fg = ctx.createLinearGradient(fp[2][0], fp[2][1], fp[0][0], fp[0][1]);
      fg.addColorStop(0, C.floorA); fg.addColorStop(1, C.floorB);
      poly(ctx, fp, '#e2d7c1');
      poly(ctx, fp, fg, 0.9);

      /* شبكة */
      var i;
      ctx.beginPath();
      for (i = 0; i <= WORLD.W; i += 2) { var a1 = proj(i, 0), a2 = proj(i, WORLD.D); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); }
      for (i = 0; i <= WORLD.D; i += 2) { var b1 = proj(0, i), b2 = proj(WORLD.W, i); ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]); }
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.stroke();

      /* سجاد وأرضيات المناطق */
      floorRect(ctx, 1.15, 1.15, 14.15, 13.05, 'rgba(126,201,160,0.55)');
      floorRect(ctx, 1.15, 1.15, 14.15, 13.05, 'rgba(255,255,255,0.10)');
      floorRect(ctx, 15.9, 15.2, 22.9, 20.6, 'rgba(255,214,120,0.22)');
      coffeeCornerFloor(ctx);
      restaurantFloor(ctx);

      /* حوائط خلفية */
      var wh = 3.1;
      poly(ctx, [proj(0, 0, wh), proj(WORLD.W, 0, wh), proj(WORLD.W, 0, 0), proj(0, 0, 0)], C.wall);
      poly(ctx, [proj(0, 0, wh), proj(0, WORLD.D, wh), proj(0, WORLD.D, 0), proj(0, 0, 0)], C.wall2);
      poly(ctx, [proj(0, 0, wh), proj(WORLD.W, 0, wh), proj(WORLD.W, 0, wh + 0.12), proj(0, 0, wh + 0.12)], C.wallTop);
      poly(ctx, [proj(0, 0, wh), proj(0, WORLD.D, wh), proj(0, WORLD.D, wh + 0.12), proj(0, 0, wh + 0.12)], C.wallTop);
      /* لافتة الشركة */
      var sg = proj(6.2, 0.03, 2.35);
      ctx.save();
      ctx.font = '800 26px "Segoe UI", Tahoma, sans-serif';
      ctx.fillStyle = 'rgba(70,84,120,0.85)';
      ctx.textAlign = 'center';
      ctx.fillText('MAWA', sg[0], sg[1]);
      ctx.restore();
      /* لوحات على الحيطة */
      board(ctx, 1.6, 2.6, 0.9, 2.2, 1);
      board(ctx, 5.2, 2.2, 1.0, 2.1, 3);

      /* عناصر مرتبة حسب العمق */
      var items = [];
      /* نعرض المكاتب المشغولة + كام مكتب فاضي بس، والباقي يظهر لما الشركة تكبر */
      var shown = {};
      SLOTS.forEach(function (slot, idx) {
        var occ = agents.filter(function (a) { return a.slot && a.slot.i === idx; })[0];
        if (occ) shown[idx] = true;
      });
      var spare = 3;
      SLOTS.forEach(function (slot, idx) {
        if (shown[idx] || spare <= 0) return;
        shown[idx] = true; spare -= 1;
      });
      SLOTS.forEach(function (slot, idx) {
        if (!shown[idx]) return;
        var occ = agents.filter(function (a) { return a.slot && a.slot.i === idx; })[0];
        items.push({ k: slot.x + DESK.w + slot.y + DESK.d, f: function () { desk(ctx, slot, occ); } });
      });
      items.push({ k: MANAGER.x1 + MANAGER.y1, f: function () { managerRoom(ctx); } });
      items.push({ k: MEETING.x1 + MEETING.y1, f: function () { meetingRoom(ctx); } });
      items.push({ k: COFFEE.x1 + COFFEE.y1, f: function () { coffeeCorner(ctx); } });
      items.push({ k: RESTO.x1 + RESTO.y1, f: function () { restaurant(ctx); } });
      items.push({ k: LOUNGE.x1 + LOUNGE.y1, f: function () { lounge(ctx); } });
      items.push({ k: 3.4 + 15.1, f: function () { pingPong(ctx, 2.6, 14.4); } });
      [[0.35, 0.4, 1], [15.2, 1.2, 0.95], [15.2, 6.6, 0.9], [0.4, 15.6, 0.95], [14.6, 16.0, 0.9], [22.9, 15.4, 0.95], [0.4, 21.0, 0.85]]
        .forEach(function (p) { items.push({ k: p[0] + p[1], f: function () { plant(ctx, p[0], p[1], p[2]); } }); });

      agents.forEach(function (a) {
        if (a.mode === 'gone') return;
        var sel = selected && selected.id === a.id;
        items.push({ k: a.x + a.y + (a.seated ? 2.6 : 0.12), f: function () { drawAgent(ctx, a, tSec, sel); } });
      });

      items.sort(function (p, q) { return p.k - q.k; });
      items.forEach(function (it) { it.f(); });

      /* حواجز زجاجية أمامية للغرف */
      glassFront(ctx, MANAGER);
      glassFront(ctx, MEETING);

      ctx.restore();

      /* أسماء الموظفين فوق روسهم */
      drawLabels(w, h);
    }

    function coffeeCornerFloor(ctx) {
      floorRect(ctx, COFFEE.x0, COFFEE.y0, COFFEE.x1, COFFEE.y1, 'rgba(255,190,120,0.05)');
    }
    function restaurantFloor(ctx) {
      floorRect(ctx, RESTO.x0, RESTO.y0, RESTO.x1, RESTO.y1, 'rgba(120,220,180,0.05)');
    }

    function board(ctx, x, w, z0, z1, seed) {
      var p1 = proj(x, 0.02, z0), p2 = proj(x + w, 0.02, z0), p3 = proj(x + w, 0.02, z1), p4 = proj(x, 0.02, z1);
      poly(ctx, [p1, p2, p3, p4], '#c7d2e6');
      var m = 0.05;
      var q1 = proj(x + m, 0.015, z0 + m), q2 = proj(x + w - m, 0.015, z0 + m), q3 = proj(x + w - m, 0.015, z1 - m), q4 = proj(x + m, 0.015, z1 - m);
      poly(ctx, [q1, q2, q3, q4], '#f4f7fd');
      var cols = ['#ffd166', '#ff9f9f', '#9fe3ff', '#c3f7c9', '#d5c2ff', '#ffc38f'];
      var n = 0;
      for (var rr = 0; rr < 3; rr += 1) {
        for (var cc = 0; cc < 4; cc += 1) {
          var u0 = x + 0.12 + cc * ((w - 0.24) / 4), u1 = u0 + ((w - 0.24) / 4) * 0.72;
          var v0 = z1 - 0.42 - rr * 0.48, v1 = v0 + 0.32;
          poly(ctx, [proj(u0, 0.01, v0), proj(u1, 0.01, v0), proj(u1, 0.01, v1), proj(u0, 0.01, v1)], cols[(seed + n * 3) % cols.length]);
          n += 1;
        }
      }
    }

    function glassFront(ctx, room) {
      var p1 = proj(room.x0, room.y1, 0), p2 = proj(room.x1, room.y1, 0), p3 = proj(room.x1, room.y1, room.h), p4 = proj(room.x0, room.y1, room.h);
      poly(ctx, [p1, p2, p3, p4], 'rgba(150,185,255,0.06)');
      line(ctx, p1, p4, C.glassEdge, 1.4);
      line(ctx, p2, p3, C.glassEdge, 1.4);
      line(ctx, p4, p3, 'rgba(225,238,255,0.5)', 1.6);
      var q1 = proj(room.x1, room.y0, 0), q2 = proj(room.x1, room.y1, 0), q3 = proj(room.x1, room.y1, room.h), q4 = proj(room.x1, room.y0, room.h);
      poly(ctx, [q1, q2, q3, q4], 'rgba(150,185,255,0.05)');
      line(ctx, q1, q4, C.glassEdge, 1.4);
      line(ctx, q4, q3, 'rgba(225,238,255,0.5)', 1.6);
    }

    function drawLabels(w, h) {
      var minS = w < 640 ? fitScale * 1.35 : fitScale * 0.6;
      if (cam.s < minS) return;
      ctx.save();
      ctx.textAlign = 'center';
      var boxes = [];
      agents.forEach(function (a) {
        if (a.mode === 'gone') return;
        var p = proj(a.x, a.y, a.seated ? 2.05 : 2.2);
        var sx = p[0] * cam.s + cam.x, sy = p[1] * cam.s + cam.y;
        if (sx < -80 || sx > w + 80 || sy < -40 || sy > h + 60) return;
        var isSel = selected && selected.id === a.id;
        var dot = a.status === 'busy' ? '#ffa94d' : a.status === 'meeting' ? '#b197fc' : a.status === 'offline' ? '#6b7ba3' : '#4ade80';
        var name = a.name || '';
        var role = a.role || '';
        ctx.font = (isSel ? '800 ' : '700 ') + '11px "Noto Sans Arabic", Tahoma, sans-serif';
        var tw = ctx.measureText(name).width;
        ctx.font = '700 10px "Noto Sans Arabic", Tahoma, sans-serif';
        var rw = role ? ctx.measureText(role).width : 0;
        var bw = Math.max(tw, rw) + 26;
        var bh = role ? 30 : 17;
        /* ما نرسمش اسم فوق اسم */
        var rect = { x: sx - bw / 2, y: sy - bh, w: bw, h: bh + 3 };
        var clash = boxes.some(function (r) {
          return !(rect.x + rect.w < r.x || rect.x > r.x + r.w || rect.y + rect.h < r.y || rect.y > r.y + r.h);
        });
        if (clash && !isSel) return;
        boxes.push(rect);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = isSel ? 'rgba(58,86,160,0.95)' : 'rgba(12,20,40,0.82)';
        roundRect(ctx, sx - bw / 2, sy - bh, bw, bh, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = dot;
        ctx.beginPath(); ctx.arc(sx + bw / 2 - 9, sy - bh / 2, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e6edff';
        if (role) {
          ctx.font = (isSel ? '800 ' : '700 ') + '11px "Noto Sans Arabic", Tahoma, sans-serif';
          ctx.fillText(name, sx - 3, sy - bh + 13);
          ctx.font = '700 10px "Noto Sans Arabic", Tahoma, sans-serif';
          ctx.fillStyle = '#c9d6ef';
          ctx.fillText(role, sx - 3, sy - 3.5);
        } else {
          ctx.fillText(name, sx - 3, sy - 4.5);
        }
      });
      ctx.restore();
    }

    /* --- حلقة الرسم --- */
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!last) last = now;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tSec += dt;

      if (canvas.clientWidth !== lastW || canvas.clientHeight !== lastH) resize();
      if (canvas.offsetParent === null) return;   /* الشاشة مش ظاهرة */

      if (camAnim) {
        var k = Math.min(1, (now - camAnim.t0) / camAnim.ms);
        var e = k < 0.5 ? 2 * k * k : -1 + (4 - 2 * k) * k;
        cam.x = camAnim.x0 + (camAnim.x1 - camAnim.x0) * e;
        cam.y = camAnim.y0 + (camAnim.y1 - camAnim.y0) * e;
        cam.s = camAnim.s0 + (camAnim.s1 - camAnim.s0) * e;
        if (k >= 1) camAnim = null;
      }

      update(dt);
      draw();
      if (selected && card && !card.hidden) updateCardLive();
    }

    var cardTick = 0;
    function updateCardLive() {
      cardTick += 1;
      if (cardTick % 40 !== 0) return;
      var a = selected;
      var st = card.querySelector('.sc-state');
      if (a && st) st.textContent = presenceOf(a);
    }

    /* --- تفاعل --- */
    function screenToWorldPt(mx, my) { return { x: (mx - cam.x) / cam.s, y: (my - cam.y) / cam.s }; }

    function pickAgent(mx, my) {
      var best = null, bestD = 30;
      agents.forEach(function (a) {
        if (a.mode === 'gone') return;
        var p = proj(a.x, a.y, a.seated ? 0.9 : 1.0);
        var sx = p[0] * cam.s + cam.x, sy = p[1] * cam.s + cam.y;
        var d = Math.hypot(sx - mx, sy - my);
        if (d < bestD) { bestD = d; best = a; }
      });
      return best;
    }

    function onDown(e) {
      if (e.touches && e.touches.length === 2) {
        pinch = {
          d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
          s: cam.s
        };
        return;
      }
      var pt = pointer(e);
      dragging = true; dragMoved = false;
      dragSX = pt.x; dragSY = pt.y; dragCX = cam.x; dragCY = cam.y;
      camAnim = null;
    }

    function onMove(e) {
      if (pinch && e.touches && e.touches.length === 2) {
        var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        var k = Math.max(0.4, Math.min(4, d / (pinch.d || d)));
        var rect = canvas.getBoundingClientRect();
        var cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        var cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
        var ns = Math.max(fitScale * 0.7, Math.min(3.4, pinch.s * k));
        cam.x = cx - ((cx - cam.x) / cam.s) * ns;
        cam.y = cy - ((cy - cam.y) / cam.s) * ns;
        cam.s = ns;
        return;
      }
      if (!dragging) return;
      var p = pointer(e);
      var dx = p.x - dragSX, dy = p.y - dragSY;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      cam.x = dragCX + dx; cam.y = dragCY + dy;
    }

    function onUp(e) {
      if (pinch) { pinch = null; dragging = false; return; }
      if (dragging && !dragMoved) {
        var p = pointer(e.changedTouches ? e.changedTouches[0] : e);
        var a = pickAgent(p.x, p.y);
        if (a) focus(a.id); else unfocus();
      }
      dragging = false;
    }

    function pointer(e) {
      var rect = canvas.getBoundingClientRect();
      var src = e.touches ? e.touches[0] : (e.changedTouches ? e.changedTouches[0] : e);
      return { x: src.clientX - rect.left, y: src.clientY - rect.top };
    }

    function onWheel(e) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var mx = e.clientX - rect.left, my = e.clientY - rect.top;
      var k = Math.exp(-e.deltaY * 0.0016);
      var ns = Math.max(fitScale * 0.7, Math.min(3.4, cam.s * k));
      cam.x = mx - ((mx - cam.x) / cam.s) * ns;
      cam.y = my - ((my - cam.y) / cam.s) * ns;
      cam.s = ns;
      camAnim = null;
    }

    canvas.addEventListener('mousedown', onDown);
    global.addEventListener('mousemove', onMove);
    global.addEventListener('mouseup', onUp);
    canvas.addEventListener('touchstart', function (e) { onDown(e); }, { passive: true });
    canvas.addEventListener('touchmove', function (e) { if (e.touches.length === 2) e.preventDefault(); onMove(e); }, { passive: false });
    canvas.addEventListener('touchend', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', function (e) {
      var p = pointer(e);
      var a = pickAgent(p.x, p.y);
      if (a) focus(a.id);
    });

    resize();
    raf = requestAnimationFrame(frame);

    return {
      setState: setState,
      resize: resize,
      fit: fit,
      focus: focus,
      unfocus: unfocus,
      zoomBy: function (k) {
        var w = canvas.clientWidth / 2, h = canvas.clientHeight / 2;
        var ns = Math.max(fitScale * 0.7, Math.min(3.4, cam.s * k));
        cam.x = w - ((w - cam.x) / cam.s) * ns;
        cam.y = h - ((h - cam.y) / cam.s) * ns;
        cam.s = ns; camAnim = null;
      },
      setFilter: function (f) {
        filter = f;
        /* نبرز الفئة المطلوبة */
        agents.forEach(function (a) { a.dim = false; });
        if (f === 'manager') agents.forEach(function (a) { if (!a.manager) a.dim = true; });
        if (f === 'meeting') agents.forEach(function (a) { if (a.presence !== 'meeting') a.dim = true; });
      },
      getAgents: function () {
        return agents.map(function (a) {
          return { id: a.id, name: a.name, mode: a.mode, x: +a.x.toFixed(2), y: +a.y.toFixed(2), presence: a.presence, seated: !!a.seated };
        });
      },
      getCam: function () { return { x: cam.x, y: cam.y, s: cam.s, fit: fitScale }; },
      screenOf: function (id) {
        var a = agents.filter(function (o) { return o.id === id; })[0];
        if (!a) return null;
        var p = proj(a.x, a.y, a.seated ? 0.9 : 1.0);
        return { x: p[0] * cam.s + cam.x, y: p[1] * cam.s + cam.y };
      },
      destroy: function () { cancelAnimationFrame(raf); }
    };
  }

  global.MawaIso = { mount: mount, WORLD: WORLD, SLOTS: SLOTS };
})(window);
