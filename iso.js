/* MAWA HQ — محرّك رسم المكتب الأيزومتري بـ SVG بدون أي مكتبات أو صور مدفوعة */
(function (global) {
  'use strict';

  var TW = 64, TH = 32, ZS = 30;          // إسقاط أيزومتري 2:1
  var W = 16.8, D = 13.4;                  // مقاس أرضية المقر بالوحدات
  var OX = D * (TW / 2) + 34;
  var OY = 158;
  var WIDTH = Math.ceil(OX + W * (TW / 2) + 34);
  var HEIGHT = Math.ceil(OY + (W + D) * (TH / 2) + 46);

  function P(x, y, z) {
    z = z || 0;
    return [OX + (x - y) * (TW / 2), OY + (x + y) * (TH / 2) - z * ZS];
  }

  function pts(list) {
    return list.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  }

  function poly3(list, fill, extra) {
    return '<polygon points="' + pts(list) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }

  function box(x, y, w, d, h, z0, colors, extra) {
    var z = z0 || 0;
    var top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    var frontY = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
    var frontX = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
    return poly3(top, colors.top, extra || '') +
      poly3(frontY, colors.left, extra || '') +
      poly3(frontX, colors.right, extra || '');
  }

  // مستطيل على مستوى ثابت y أو x
  function rectOnY(x0, x1, z0, z1, y, fill, extra) {
    return poly3([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, extra);
  }
  function rectOnX(y0, y1, z0, z1, x, fill, extra) {
    return poly3([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, extra);
  }
  function floorRect(x0, y0, x1, y1, fill, extra) {
    return poly3([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], fill, extra);
  }
  function ellipseFloor(cx, cy, rx, ry, fill, extra) {
    var c = P(cx, cy, 0);
    return '<ellipse cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) +
      '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function circleAt(x, y, z, r, fill) {
    var c = P(x, y, z);
    return '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '"/>';
  }

  var C = {
    floorA: '#4265cc', floorB: '#2b4592', grid: 'rgba(255,255,255,0.05)',
    wall: '#242f57', wallTop: '#38497f', base: '#3a4f86',
    deskTop: '#ffffff', deskLeft: '#e7ecf8', deskRight: '#c9d4e7',
    panelTop: '#eef2fb', panelLeft: '#dde5f3', panelRight: '#c2cee2',
    metal: '#b6c1d6', metalDark: '#8e9ab3',
    monitor: { top: '#2b3450', left: '#1b2236', right: '#3a4668' },
    screen: '#3b5590', screenGlow: '#8fb2ff',
    chair: { top: '#39415a', left: '#262d42', right: '#2f374e' },
    glass: 'rgba(150,185,255,0.14)', glassEdge: 'rgba(196,219,255,0.6)',
    glassFront: 'rgba(150,185,255,0.07)',
    plant: '#3fae72', plant2: '#2f8f5c', plant3: '#57c98a',
    pot: '#c8823c', potDark: '#a8682c',
    board: '#f4f7fd', boardEdge: '#c7d2e6',
    tableTop: '#f4f7fc', tableLeft: '#dde4f2', tableRight: '#c2cee4',
    rug: 'rgba(255,255,255,0.035)',
    sofa: { top: '#5a6c96', left: '#3a4667', right: '#465476' }
  };

  var STICKY = ['#ffd166', '#ff9f9f', '#9fe3ff', '#c3f7c9', '#d5c2ff', '#ffc38f'];

  // مواضع المكاتب: ٣ أعمدة × ٤ صفوف (آخر صف فيه مكتبين + ركنة)
  var COLS = [0.8, 3.8, 6.8];
  var ROWS = [1.8, 5.0, 8.2, 11.2];
  var SLOTS = [];
  for (var r = 0; r < ROWS.length; r += 1) {
    for (var c = 0; c < COLS.length; c += 1) {
      if (r === 3 && c === 2) continue; // مكان الركنة
      SLOTS.push({ x: COLS[c], y: ROWS[r], row: r });
    }
  }

  var DESK_W = 2.2, DESK_D = 1.4, DESK_H = 0.72;

  var MANAGER_ROOM = { x0: 10.8, y0: 0.5, x1: 14.8, y1: 4.2, h: 2.6 };
  var MEETING_ROOM = { x0: 10.8, y0: 5.2, x1: 16.4, y1: 12.4, h: 2.6 };

  function glow(cx, cy, color, op) {
    return ellipseFloor(cx, cy, 78, 39, 'none',
      ' stroke="' + color + '" stroke-width="2" opacity="' + (op || 0.55) + '"') +
      ellipseFloor(cx, cy, 54, 27, 'none', ' stroke="' + color + '" stroke-width="1" opacity="0.28"');
  }

  function shadow(cx, cy, rx, ry) {
    return ellipseFloor(cx, cy, rx, ry, 'rgba(4,10,24,0.22)');
  }

  function chair(x, y) {
    return box(x, y, 0.66, 0.66, 0.4, 0, C.chair) +
      box(x + 0.06, y + 0.56, 0.54, 0.1, 0.52, 0.4, C.chair) +
      box(x + 0.27, y + 0.27, 0.12, 0.12, 0.06, 0, C.metalDark);
  }

  function monitor(x, y, w, d, h, z0) {
    var s = '';
    s += box(x + w / 2 - 0.15, y + 0.2, 0.3, 0.15, 0.13, z0, {
      top: C.metal, left: C.metalDark, right: C.metalDark
    });
    s += box(x, y, w, d, h, z0 + 0.11, C.monitor);
    s += rectOnY(x + 0.08, x + w - 0.08, z0 + 0.24, z0 + 0.11 + h - 0.09, y + d + 0.004, C.screen, ' opacity="0.95"');
    s += rectOnY(x + 0.14, x + w - 0.14, z0 + 0.28, z0 + 0.11 + h - 0.2, y + d + 0.008, C.screenGlow, ' opacity="0.18"');
    return s;
  }

  function desk(slot, agent, isManager) {
    var x = slot.x, y = slot.y;
    var cx = x + DESK_W / 2, cy = y + DESK_D / 2;
    var s = '';
    s += shadow(cx, cy + 0.3, 82, 37);
    var st = agent ? (agent.status || 'available') : '';
    if (st === 'busy') s += glow(cx, cy + 0.2, '#ffa94d');
    else if (st === 'meeting') s += glow(cx, cy + 0.2, '#b197fc');
    else if (agent) s += glow(cx, cy + 0.2, '#6b8cff');
    else s += glow(cx, cy + 0.2, 'rgba(150,175,255,0.45)', 0.3);

    // حاجز خلفي
    s += box(x + 0.08, y - 0.04, DESK_W - 0.16, 0.1, isManager ? 1.05 : 0.88, 0, {
      top: C.panelTop, left: C.panelLeft, right: C.panelRight
    });
    // سطح المكتب
    s += box(x, y + 0.14, DESK_W, DESK_D, DESK_H, 0, {
      top: C.deskTop, left: C.deskLeft, right: C.deskRight
    });
    s += rectOnY(x, x + DESK_W, DESK_H - 0.05, DESK_H, y + 0.14 + DESK_D + 0.004, 'rgba(20,30,60,0.07)');
    // شاشة + كيبورد + كوب
    s += monitor(x + 0.58, y + 0.3, isManager ? 1.25 : 1.1, 0.11, 0.56, DESK_H);
    if (isManager) s += monitor(x + 0.58, y + 0.46, 1.25, 0.11, 0.58, DESK_H);
    s += box(x + DESK_W / 2 - 0.42, y + 0.94, 0.84, 0.3, 0.045, DESK_H, {
      top: '#ccd5e4', left: '#aab5c9', right: '#9aa6bd'
    });
    s += box(x + DESK_W - 0.42, y + 0.46, 0.2, 0.2, 0.22, DESK_H, {
      top: '#ffffff', left: '#e3e9f5', right: '#cfd8e8'
    });
    // كرسي
    s += chair(cx - 0.33, y + DESK_D + 0.4);
    return s;
  }

  function plant(x, y, scale) {
    var k = scale || 1;
    var s = shadow(x + 0.25 * k, y + 0.25 * k, 32 * k, 15 * k);
    s += box(x, y, 0.46 * k, 0.46 * k, 0.4 * k, 0, {
      top: C.pot, left: C.potDark, right: '#b87433'
    });
    s += circleAt(x + 0.23 * k, y + 0.23 * k, 0.66 * k, 19 * k, C.plant2);
    s += circleAt(x + 0.1 * k, y + 0.38 * k, 0.88 * k, 14 * k, C.plant);
    s += circleAt(x + 0.38 * k, y + 0.1 * k, 0.95 * k, 13 * k, C.plant3);
    s += circleAt(x + 0.26 * k, y + 0.28 * k, 1.06 * k, 11 * k, C.plant);
    return s;
  }

  // لوحة ملاحظات على الحائط الخلفي (y = 0)
  function board(x, w, z0, z1, seed) {
    var s = '';
    s += rectOnY(x, x + w, z0, z1, 0.02, C.boardEdge, ' opacity="0.95"');
    s += rectOnY(x + 0.05, x + w - 0.05, z0 + 0.05, z1 - 0.05, 0.015, C.board);
    var cols = 4, rows = 3, i = 0;
    for (var rr = 0; rr < rows; rr += 1) {
      for (var cc = 0; cc < cols; cc += 1) {
        var u0 = 0.09 + cc * (0.82 / cols), u1 = u0 + 0.14;
        var v0 = z1 - 0.46 - rr * 0.5, v1 = v0 + 0.34;
        s += rectOnY(x + u0 * w, x + u1 * w, v0, v1, 0.01, STICKY[(seed + i * 3) % STICKY.length], ' opacity="0.95"');
        i += 1;
      }
    }
    return s;
  }

  function glassRoom(room, side) {
    var s = '';
    var x0 = room.x0, y0 = room.y0, x1 = room.x1, y1 = room.y1, h = room.h;
    var fill = side === 'back' ? C.glass : C.glassFront;
    s += rectOnY(x0, x1, 0, h, side === 'back' ? y0 : y1, fill,
      ' stroke="' + C.glassEdge + '" stroke-width="2"');
    s += rectOnX(y0, y1, 0, h, side === 'back' ? x0 : x1, fill,
      ' stroke="' + C.glassEdge + '" stroke-width="2"');
    // شبابيك زجاج
    var i, xx, yy;
    for (i = 1; i < 4; i += 1) {
      xx = x0 + ((x1 - x0) * i) / 4;
      s += poly3([P(xx - 0.015, side === 'back' ? y0 : y1, 0), P(xx + 0.015, side === 'back' ? y0 : y1, 0),
        P(xx + 0.015, side === 'back' ? y0 : y1, h), P(xx - 0.015, side === 'back' ? y0 : y1, h)],
        'rgba(215,232,255,0.55)');
    }
    for (i = 1; i < 3; i += 1) {
      yy = y0 + ((y1 - y0) * i) / 3;
      s += poly3([P(side === 'back' ? x0 : x1, yy - 0.015, 0), P(side === 'back' ? x0 : x1, yy + 0.015, 0),
        P(side === 'back' ? x0 : x1, yy + 0.015, h), P(side === 'back' ? x0 : x1, yy - 0.015, h)],
        'rgba(215,232,255,0.55)');
    }
    // حافة علوية
    s += poly3([P(x0, side === 'back' ? y0 : y1, h), P(x1, side === 'back' ? y0 : y1, h),
      P(x1, side === 'back' ? y0 : y1, h + 0.07), P(x0, side === 'back' ? y0 : y1, h + 0.07)],
      'rgba(225,238,255,0.7)');
    s += poly3([P(side === 'back' ? x0 : x1, y0, h), P(side === 'back' ? x0 : x1, y1, h),
      P(side === 'back' ? x0 : x1, y1, h + 0.07), P(side === 'back' ? x0 : x1, y0, h + 0.07)],
      'rgba(225,238,255,0.7)');
    return s;
  }

  function meetingTable() {
    var rm = MEETING_ROOM;
    var cx = (rm.x0 + rm.x1) / 2, cy = (rm.y0 + rm.y1) / 2;
    var w = 3.0, d = 1.9, h = 0.66;
    var x = cx - w / 2, y = cy - d / 2;
    var s = shadow(cx, cy + 0.2, 92, 42);
    s += box(x, y, w, d, h, 0, { top: C.tableTop, left: C.tableLeft, right: C.tableRight });
    s += box(x + 0.26, y + 0.26, w - 0.52, d - 0.52, 0.03, h, {
      top: 'rgba(140,170,255,0.18)', left: 'rgba(140,170,255,0.12)', right: 'rgba(140,170,255,0.12)'
    });
    // لابتوبات وأوراق على الترابيزة
    s += box(x + 0.35, y + 0.35, 0.5, 0.35, 0.04, h, { top: '#ccd5e4', left: '#aab5c9', right: '#9aa6bd' });
    s += box(x + w - 0.9, y + d - 0.75, 0.5, 0.35, 0.04, h, { top: '#ccd5e4', left: '#aab5c9', right: '#9aa6bd' });
    var seats = [
      { x: x - 0.85, y: y + 0.15 }, { x: x - 0.85, y: y + 1.05 },
      { x: x + w + 0.2, y: y + 0.15 }, { x: x + w + 0.2, y: y + 1.05 },
      { x: x + 0.45, y: y - 0.8 }, { x: x + 1.5, y: y - 0.8 }
    ];
    seats.forEach(function (p) { s += chair(p.x, p.y); });
    return s;
  }

  function lounge(x, y) {
    var s = shadow(x + 1.2, y + 0.6, 70, 32);
    // كنبة
    s += box(x, y, 2.0, 0.8, 0.42, 0, C.sofa);
    s += box(x, y, 0.22, 0.8, 0.85, 0.42, C.sofa);
    s += box(x + 1.78, y, 0.22, 0.8, 0.85, 0.42, C.sofa);
    s += box(x + 0.22, y - 0.02, 1.56, 0.18, 0.78, 0.42, { top: '#6779a3', left: '#414e70', right: '#4c5a80' });
    // ترابيزة قهوة
    s += box(x + 0.5, y + 1.15, 1.0, 0.6, 0.34, 0, {
      top: '#e9eef8', left: '#cdd6e6', right: '#b9c5da'
    });
    return s;
  }

  function render(state) {
    var agents = (state.agents || []).slice();
    var items = [], labels = [], tags = [], hits = [], svg = [];

    // ---------- الأرضية ----------
    var floorPts = pts([P(0, 0), P(W, 0), P(W, D), P(0, D)]);
    svg.push('<defs><linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + C.floorA + '"/><stop offset="100%" stop-color="' + C.floorB + '"/>' +
      '</linearGradient><radialGradient id="glowGrad"><stop offset="0%" stop-color="#7b9dff" stop-opacity="0.55"/>' +
      '<stop offset="100%" stop-color="#7b9dff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="floorClip"><polygon points="' + floorPts + '"/></clipPath></defs>');
    svg.push('<polygon points="' + floorPts + '" fill="url(#floorGrad)"/>');
    var hi = P(W * 0.42, D * 0.42);
    svg.push('<g clip-path="url(#floorClip)"><ellipse cx="' + hi[0].toFixed(1) + '" cy="' + hi[1].toFixed(1) +
      '" rx="430" ry="250" fill="url(#glowGrad)"/></g>');
    var g = [], i, j;
    for (i = 0; i <= W; i += 1) {
      g.push('<line x1="' + P(i, 0)[0].toFixed(1) + '" y1="' + P(i, 0)[1].toFixed(1) +
        '" x2="' + P(i, D)[0].toFixed(1) + '" y2="' + P(i, D)[1].toFixed(1) + '" stroke="' + C.grid + '" stroke-width="1"/>');
    }
    for (j = 0; j <= D; j += 1) {
      g.push('<line x1="' + P(0, j)[0].toFixed(1) + '" y1="' + P(0, j)[1].toFixed(1) +
        '" x2="' + P(W, j)[0].toFixed(1) + '" y2="' + P(W, j)[1].toFixed(1) + '" stroke="' + C.grid + '" stroke-width="1"/>');
    }
    svg.push(g.join(''));

    // ---------- الحوائط الخلفية ----------
    var wallH = 3.0;
    svg.push(rectOnY(0, W, 0, wallH, 0, C.wall));
    svg.push(rectOnX(0, D, 0, wallH, 0, '#1f2a4d'));
    svg.push(poly3([P(0, 0, wallH), P(W, 0, wallH), P(W, 0, wallH + 0.1), P(0, 0, wallH + 0.1)], C.wallTop));
    svg.push(poly3([P(0, 0, wallH), P(0, D, wallH), P(0, D, wallH + 0.1), P(0, 0, wallH + 0.1)], C.wallTop));
    svg.push(rectOnY(0, W, 0, 0.14, 0.01, C.base));
    svg.push(rectOnX(0, D, 0, 0.14, 0.01, C.base));

    // لافتة الشركة
    var signC = P(8.7, 0.02, 2.4);
    svg.push('<text x="' + signC[0].toFixed(1) + '" y="' + signC[1].toFixed(1) +
      '" fill="#dfe8ff" font-size="24" font-weight="800" letter-spacing="3" text-anchor="middle" opacity="0.85">MAWA</text>');
    svg.push(rectOnY(7.5, 9.9, 1.85, 1.89, 0.01, 'rgba(160,190,255,0.45)'));

    // لوحات الملاحظات
    svg.push(board(1.3, 2.4, 0.85, 2.3, 1));
    svg.push(board(4.7, 2.0, 0.95, 2.15, 3));

    // ---------- أرضيات الغرف ----------
    svg.push(floorRect(MANAGER_ROOM.x0, MANAGER_ROOM.y0, MANAGER_ROOM.x1, MANAGER_ROOM.y1, 'rgba(170,200,255,0.07)'));
    svg.push(floorRect(MEETING_ROOM.x0, MEETING_ROOM.y0, MEETING_ROOM.x1, MEETING_ROOM.y1, 'rgba(170,200,255,0.07)'));
    svg.push(ellipseFloor(4.4, 7.2, 168, 84, C.rug));

    // ---------- الجدران الزجاجية الخلفية ----------
    svg.push(glassRoom(MANAGER_ROOM, 'back'));
    svg.push(glassRoom(MEETING_ROOM, 'back'));

    // ---------- الأثاث ----------
    var mr = MANAGER_ROOM;
    items.push({
      k: 90,
      s: (function () {
        var x = mr.x0 + 0.9, y = mr.y0 + 1.0, out = '';
        out += shadow(x + 1.3, y + 1.1, 84, 38);
        out += box(x, y, 2.6, 1.7, 0.76, 0, { top: '#ffffff', left: '#e7ecf8', right: '#c9d4e7' });
        out += monitor(x + 0.6, y + 0.28, 1.25, 0.11, 0.58, 0.76);
        out += box(x + 0.9, y + 1.02, 0.84, 0.3, 0.045, 0.76, { top: '#ccd5e4', left: '#aab5c9', right: '#9aa6bd' });
        out += chair(x + 0.97, y + 1.85);
        out += plant(mr.x1 - 0.85, mr.y0 + 0.3, 0.85);
        out += box(mr.x0 + 0.15, mr.y0 + 0.12, 1.4, 0.35, 1.5, 0, {
          top: '#3b4a6d', left: '#2a3450', right: '#323e5c'
        });
        return out;
      })()
    });
    items.push({ k: 210, s: meetingTable() });

    // المكاتب
    var bySlot = {};
    agents.forEach(function (a) { if (!a.manager) bySlot[a.slot] = a; });

    SLOTS.forEach(function (slot, idx) {
      if (!slot) return;
      var agent = bySlot[idx] || null;
      var depth = (slot.x + DESK_W / 2) + (slot.y + DESK_D / 2);
      items.push({ k: depth * 10, s: desk(slot, agent, false) });
      if (agent) {
        var lift = slot.row % 2 === 0 ? 0 : 0.34;
        var lp = P(slot.x + DESK_W / 2, slot.y + 0.3, 1.68 + lift);
        labels.push({
          id: agent.id, name: agent.name, dept: agent.dept,
          status: agent.status || 'available', x: lp[0], y: lp[1]
        });
        hits.push(poly3([
          P(slot.x - 0.05, slot.y + 0.05), P(slot.x + DESK_W + 0.05, slot.y + 0.05),
          P(slot.x + DESK_W + 0.05, slot.y + DESK_D + 1.1), P(slot.x - 0.05, slot.y + DESK_D + 1.1)
        ], 'transparent', ' data-agent="' + agent.id + '" style="cursor:pointer"'));
      }
    });

    // ركنة الاستراحة + نباتات
    items.push({ k: 420, s: lounge(COLS[2] + 0.2, ROWS[3] + 0.1) });
    items.push({ k: 50, s: plant(0.25, 0.35, 1.0) });
    items.push({ k: 175, s: plant(9.2, 1.4, 0.9) });
    items.push({ k: 300, s: plant(9.2, 6.4, 0.95) });
    items.push({ k: 380, s: plant(0.3, 12.5, 0.95) });
    items.push({ k: 520, s: plant(16.0, 0.3, 1.0) });

    items.sort(function (a, b) { return a.k - b.k; });
    items.forEach(function (it) { svg.push(it.s); });

    // ---------- الجدران الأمامية ----------
    svg.push(glassRoom(MANAGER_ROOM, 'front'));
    svg.push(glassRoom(MEETING_ROOM, 'front'));

    var manager = agents.filter(function (a) { return a.manager; })[0];
    if (manager) {
      var mp = P(MANAGER_ROOM.x0 + 2.2, MANAGER_ROOM.y0 + 0.9, 1.95);
      labels.push({
        id: manager.id, name: manager.name, dept: 'المدير العام',
        status: manager.status || 'available', x: mp[0], y: mp[1]
      });
      hits.push(poly3([
        P(MANAGER_ROOM.x0 + 0.5, MANAGER_ROOM.y0 + 0.4), P(MANAGER_ROOM.x0 + 3.6, MANAGER_ROOM.y0 + 0.4),
        P(MANAGER_ROOM.x0 + 3.6, MANAGER_ROOM.y1 - 0.3), P(MANAGER_ROOM.x0 + 0.5, MANAGER_ROOM.y1 - 0.3)
      ], 'transparent', ' data-agent="' + manager.id + '" style="cursor:pointer"'));
    }

    svg.push(hits.join(''));

    // وسوم الغرف
    var t1 = P((MANAGER_ROOM.x0 + MANAGER_ROOM.x1) / 2, MANAGER_ROOM.y0 + 0.2, 3.35);
    tags.push({ text: 'مكتب المدير العام', x: t1[0], y: t1[1] });
    var t2 = P((MEETING_ROOM.x0 + MEETING_ROOM.x1) / 2, MEETING_ROOM.y0 + 0.2, 3.35);
    tags.push({ text: 'غرفة الاجتماعات', x: t2[0], y: t2[1] });

    return {
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + WIDTH + '" height="' + HEIGHT +
        '" viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '">' + svg.join('') + '</svg>',
      width: WIDTH, height: HEIGHT, labels: labels, tags: tags
    };
  }

  global.MawaIso = { render: render, SLOTS: SLOTS, WIDTH: WIDTH, HEIGHT: HEIGHT };
})(window);
