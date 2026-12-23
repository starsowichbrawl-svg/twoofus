/* ============ Комната, окно, снег и волшебный свет ============ */
(function () {
  'use strict';
  const A = window.Art;
  const { TAU, rr, heartPath, archPath, lg, rg, seeded, leaf } = A;

  const W = 1280, H = 720;
  let bgCanvas = null, bgScale = 0;
  let bulbs = [], twinkles = [];
  let snow = [];

  /* ---------- Окно ---------- */
  const WIN = { x0: 454, x1: 826, baseY: 298, r: 186, bottom: 402 };

  // Контур проёма окна за вычетом штор (правило evenodd):
  // переплёты, звёзды и снег не должны рисоваться поверх занавесок
  function curtainPathInto(p, mirror) {
    const X = (x) => (mirror ? 1280 - x : x);
    p.moveTo(X(386), 64); p.lineTo(X(486), 64);
    p.bezierCurveTo(X(480), 136, X(468), 232, X(455), 294);
    p.bezierCurveTo(X(472), 356, X(494), 438, X(505), 506);
    p.bezierCurveTo(X(462), 518, X(424), 512, X(382), 504);
    p.bezierCurveTo(X(390), 434, X(399), 360, X(405), 296);
    p.bezierCurveTo(X(396), 226, X(388), 138, X(386), 64);
    p.closePath();
  }
  // Всё, кроме занавесок: страница минус оба полотна (evenodd).
  // Окно (рама, небо, переплёты) рисуется только там, где его не закрывают шторы,
  // поэтому рама не просвечивает сквозь полупрозрачную ткань.
  function clipOutsideCurtains(c) {
    const p = new Path2D();
    p.rect(0, 0, W, H);
    curtainPathInto(p, false);
    curtainPathInto(p, true);
    c.clip(p, 'evenodd');
  }
  // Открытая часть окна: внутри проёма И не под занавесками
  // (пересечение двух отсечений; evenodd на объединённом контуре так не умеет)
  function windowOpenClip(c) {
    const a = new Path2D();
    const cxm = (WIN.x0 + WIN.x1) / 2;
    a.moveTo(WIN.x0, WIN.bottom);
    a.lineTo(WIN.x0, WIN.baseY);
    a.arc(cxm, WIN.baseY, WIN.r, Math.PI, TAU, false);
    a.lineTo(WIN.x1, WIN.bottom);
    a.closePath();
    c.clip(a);
    clipOutsideCurtains(c);
  }

  function drawWindowBars(c, withSill) {
    // тень от переплётов
    c.save();
    c.fillStyle = 'rgba(10, 6, 24, .28)';
    c.fillRect(WIN.x0, WIN.baseY - 8, 7, WIN.bottom - WIN.baseY + 8);
    c.fillRect(WIN.x0 + 2, WIN.baseY - 3, WIN.x1 - WIN.x0, 6);
    // вертикальная и горизонтальная планки
    const gv = lg(c, 635, 0, 645, 0, [[0, '#3a2029'], [0.5, '#2a1620'], [1, '#1c0e16']]);
    c.fillStyle = gv; rr(c, 635, 102, 10, 300, 3); c.fill();
    c.fillStyle = 'rgba(255, 190, 160, .16)'; c.fillRect(637.2, 112, 1.6, 286);
    const gh = lg(c, 0, 252, 0, 262, [[0, '#3d222c'], [0.5, '#291620'], [1, '#1b0e15']]);
    c.fillStyle = gh; rr(c, 452, 252, 376, 10, 3); c.fill();
    c.fillStyle = 'rgba(255, 190, 160, .14)'; c.fillRect(458, 254, 364, 1.5);
    // внутренняя окантовка
    archPath(c, WIN.x0, WIN.x1, WIN.baseY, WIN.r, WIN.bottom);
    c.strokeStyle = '#1f1019'; c.lineWidth = 6; c.stroke();
    archPath(c, WIN.x0, WIN.x1, WIN.baseY, WIN.r, WIN.bottom);
    c.strokeStyle = 'rgba(255, 196, 158, .22)'; c.lineWidth = 1.6; c.stroke();
    if (withSill) {
      // подоконник
      c.fillStyle = 'rgba(8, 4, 14, .4)'; rr(c, 426, 416, 432, 12, 5); c.fill();
      c.fillStyle = lg(c, 0, 402, 0, 418, [[0, '#7f4a4b'], [0.45, '#5c343a'], [1, '#3a2029']]);
      rr(c, 420, 401, 440, 15, 5); c.fill();
      c.fillStyle = 'rgba(255, 208, 178, .42)'; rr(c, 428, 403, 424, 2, 1); c.fill();
    }
    c.restore();
  }

  function skyScene(c, R) {
    // небо
    c.fillStyle = lg(c, 0, 104, 0, 406, [
      [0, '#0e1232'], [0.24, '#231f4e'], [0.48, '#57356f'],
      [0.68, '#a54d76'], [0.82, '#e37d76'], [0.93, '#ffb27d'], [1, '#ffe0ab']
    ]);
    c.fillRect(450, 100, 380, 310);

    // звёзды
    for (let i = 0; i < 58; i++) {
      const x = 452 + R() * 376, y = 106 + R() * 195;
      const rr2 = 0.35 + R() * 1.1;
      c.globalAlpha = 0.25 + R() * 0.65;
      c.fillStyle = i % 5 === 0 ? '#ffe9d2' : '#f2e6ff';
      c.beginPath(); c.arc(x, y, rr2, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    // крупные звёздочки для мерцания
    twinkles = [];
    for (let i = 0; i < 9; i++) {
      getTwinkle(i, true);
    }
    // луна
    c.save();
    c.fillStyle = rg(c, 726, 170, 8, 70, [[0, 'rgba(255, 232, 188, .36)'], [0.5, 'rgba(255, 210, 160, .12)'], [1, 'rgba(255, 200, 150, 0)']]);
    c.beginPath(); c.arc(726, 170, 70, 0, TAU); c.fill();
    c.fillStyle = rg(c, 720, 162, 3, 24, [[0, '#fff6dc'], [0.7, '#ffe8bd'], [1, '#f7d095']]);
    c.beginPath(); c.arc(726, 170, 21, 0, TAU); c.fill();
    c.fillStyle = 'rgba(214, 166, 126, .22)';
    c.beginPath(); c.arc(719, 163, 4.5, 0, TAU); c.fill();
    c.beginPath(); c.arc(733, 176, 5.5, 0, TAU); c.fill();
    c.beginPath(); c.arc(724, 181, 2.6, 0, TAU); c.fill();
    c.restore();

    // мягкие облака у горизонта
    const cloud = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(x + w * 0.55, y + 3, w * 0.62, h * 0.75, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(x - w * 0.55, y + 4, w * 0.55, h * 0.7, 0, 0, TAU); c.fill();
    };
    cloud(520, 280, 72, 11, 'rgba(120, 72, 124, .38)');
    cloud(676, 300, 88, 12, 'rgba(226, 122, 128, .30)');
    cloud(748, 270, 62, 9, 'rgba(255, 166, 140, .22)');
    cloud(590, 328, 94, 11, 'rgba(255, 170, 132, .24)');

    // закатное солнце за домами
    c.fillStyle = rg(c, 688, 366, 4, 95, [[0, 'rgba(255, 236, 190, .9)'], [0.28, 'rgba(255, 190, 130, .5)'], [1, 'rgba(255, 150, 110, 0)']]);
    c.beginPath(); c.arc(688, 366, 95, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 240, 200, .9)'; c.beginPath(); c.arc(688, 364, 15, 0, TAU); c.fill();

    // далёкие холмы
    c.fillStyle = '#6c4571'; c.beginPath();
    c.moveTo(440, 406); c.lineTo(440, 366); c.quadraticCurveTo(500, 332, 560, 362); c.quadraticCurveTo(620, 340, 690, 364); c.quadraticCurveTo(760, 334, 840, 366); c.lineTo(840, 406); c.closePath(); c.fill();
    c.fillStyle = '#4c3360'; c.beginPath();
    c.moveTo(440, 406); c.lineTo(440, 386); c.quadraticCurveTo(520, 356, 600, 382); c.quadraticCurveTo(680, 358, 760, 382); c.quadraticCurveTo(800, 370, 840, 384); c.lineTo(840, 406); c.closePath(); c.fill();

    // домики
    const houses = [
      { x: 450, w: 44, h: 25, roof: 11, col: '#2e2150' },
      { x: 492, w: 36, h: 34, roof: 15, col: '#3a2858' },
      { x: 528, w: 48, h: 23, roof: 12, col: '#2a1e4a' },
      { x: 580, w: 34, h: 31, roof: 12, col: '#372655' },
      { x: 630, w: 46, h: 25, roof: 12, col: '#2c1f4c' },
      { x: 678, w: 34, h: 36, roof: 14, col: '#3c2958' },
      { x: 714, w: 48, h: 24, roof: 12, col: '#291d49' },
      { x: 764, w: 38, h: 33, roof: 13, col: '#352453' },
      { x: 796, w: 48, h: 26, roof: 11, col: '#2d204d' }
    ];
    const winRand = seeded(77);
    houses.forEach((h, i) => {
      const base = 406, top = base - h.h;
      c.fillStyle = h.col;
      c.fillRect(h.x, top, h.w, h.h + 2);
      // крыша
      c.beginPath(); c.moveTo(h.x - 4, top + 1); c.lineTo(h.x + h.w / 2, top - h.roof); c.lineTo(h.x + h.w + 4, top + 1); c.closePath();
      c.fillStyle = i % 2 ? '#241839' : '#2c1d44'; c.fill();
      // снег на крыше
      c.strokeStyle = 'rgba(255, 220, 220, .55)'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(h.x - 1, top); c.lineTo(h.x + h.w / 2, top - h.roof + 1.5); c.lineTo(h.x + h.w + 1, top); c.stroke();
      // труба
      if (i % 2 === 1) { c.fillStyle = '#201638'; c.fillRect(h.x + h.w - 12, top - h.roof + 1, 5, 9); }
      // окна
      const cols = Math.max(2, Math.floor(h.w / 15));
      for (let k = 0; k < cols; k++) {
        const wx = h.x + 6 + k * ((h.w - 14) / Math.max(1, cols - 1));
        const rows = h.h > 28 ? 2 : 1;
        for (let r = 0; r < rows; r++) {
          const wy = top + 7 + r * 11;
          const lit = winRand() > 0.25;
          if (lit) {
            c.fillStyle = 'rgba(255, 191, 110, .18)'; c.beginPath(); c.arc(wx + 1.5, wy + 2.5, 6, 0, TAU); c.fill();
            c.fillStyle = winRand() > 0.5 ? '#ffd48b' : '#ffbf76';
          } else c.fillStyle = '#1c1538';
          c.fillRect(wx, wy, 3.6, 5);
        }
      }
    });

    // фонарь на улочке
    c.strokeStyle = '#1f1636'; c.lineWidth = 2; c.beginPath(); c.moveTo(612, 406); c.lineTo(612, 366); c.quadraticCurveTo(612, 358, 620, 358); c.stroke();
    c.fillStyle = rg(c, 621, 361, 1, 22, [[0, 'rgba(255, 225, 150, .85)'], [0.4, 'rgba(255, 190, 110, .3)'], [1, 'rgba(255, 180, 100, 0)']]);
    c.beginPath(); c.arc(621, 361, 22, 0, TAU); c.fill();
    c.fillStyle = '#ffe4a6'; c.beginPath(); c.arc(621, 362, 3.4, 0, TAU); c.fill();

    // ёлочки
    const pine = (x, base, h, col) => {
      c.fillStyle = col;
      for (let k = 0; k < 3; k++) {
        const y = base - h * (0.18 + k * 0.26), w = h * (0.34 - k * 0.065);
        c.beginPath(); c.moveTo(x, y - h * 0.4); c.lineTo(x + w, y); c.lineTo(x - w, y); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255, 210, 215, .3)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x - w * 0.55, y - 1.5); c.lineTo(x, y - h * 0.2); c.lineTo(x + w * 0.55, y - 1.5); c.stroke();
      }
      c.fillStyle = '#1f1635'; c.fillRect(x - 1.6, base - h * 0.14, 3.2, h * 0.14 + 2);
    };
    pine(474, 406, 54, '#1e2c4a'); pine(548, 406, 42, '#263353'); pine(796, 406, 58, '#1d2a48'); pine(676, 406, 34, '#283555');

    // снежок на земле
    c.fillStyle = 'rgba(255, 222, 222, .72)'; c.fillRect(450, 399, 380, 7);
    c.fillStyle = 'rgba(255, 236, 228, .55)'; c.beginPath(); c.ellipse(640, 402, 210, 4, 0, 0, TAU); c.fill();
  }

  function getTwinkle(i, reset) {
    if (reset) {
      const R = seeded(900 + i * 17);
      twinkles[i] = { x: 470 + R() * 340, y: 112 + R() * 165, s: 2.5 + R() * 3.5, ph: R() * TAU, sp: 0.8 + R() * 1.4 };
    }
    return twinkles[i];
  }

  function drawWindow(c, R) {
    // окно целиком уходит «под» шторы: там, где лежит ткань, окно не рисуется вовсе
    c.save();
    clipOutsideCurtains(c);

    // тень на стене вокруг окна
    c.save();
    archPath(c, 442, 850, 298, 210, 420); c.fillStyle = 'rgba(10, 5, 18, .34)'; c.fill();
    c.restore();

    // внешняя рама
    archPath(c, 436, 844, 298, 204, 419);
    c.fillStyle = lg(c, 0, 92, 0, 420, [[0, '#42252f'], [0.5, '#2c1722'], [1, '#1d0e17']]); c.fill();
    c.strokeStyle = '#1a0c14'; c.lineWidth = 3; c.stroke();
    // тёплый кант рамы
    archPath(c, 448, 832, 298, 198, 405); c.strokeStyle = 'rgba(255, 186, 148, .22)'; c.lineWidth = 2; c.stroke();

    // небо в окне
    c.save();
    archPath(c, WIN.x0, WIN.x1, WIN.baseY, WIN.r, WIN.bottom); c.clip();
    skyScene(c, R);
    // блики на стекле
    c.fillStyle = 'rgba(255, 255, 255, .045)';
    c.beginPath(); c.moveTo(520, 90); c.lineTo(590, 90); c.lineTo(500, 410); c.lineTo(450, 410); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(660, 90); c.lineTo(684, 90); c.lineTo(590, 410); c.lineTo(566, 410); c.closePath(); c.fill();
    // тень сверху и снизу
    c.fillStyle = lg(c, 0, 104, 0, 250, [[0, 'rgba(8, 7, 28, .42)'], [1, 'rgba(8, 7, 28, 0)']]); c.fillRect(450, 100, 380, 155);
    c.fillStyle = lg(c, 0, 330, 0, 404, [[0, 'rgba(255, 170, 110, 0)'], [1, 'rgba(255, 170, 110, .16)']]); c.fillRect(450, 330, 380, 76);
    c.restore();

    drawWindowBars(c, true);

    // горшки и свечи на подоконнике
    const sillY = 401;
    // свечи слева
    const candle = (x, h, w) => {
      const y = sillY - h;
      c.fillStyle = rg(c, x, y - 12, 1, 36, [[0, 'rgba(255, 210, 130, .42)'], [1, 'rgba(255, 190, 110, 0)']]);
      c.beginPath(); c.arc(x, y - 12, 36, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 234, 214, .22)'; rr(c, x - w / 2, y + 3, w, h - 3, 3); c.fill();
      c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#f6dfca'], [0.5, '#fff4e4'], [1, '#e8c7ae']]); rr(c, x - w / 2 + 2, y + 7, w - 4, h - 11, 2.5); c.fill();
      c.strokeStyle = 'rgba(255, 248, 238, .5)'; c.lineWidth = 1; rr(c, x - w / 2, y + 3, w, h - 3, 3); c.stroke();
      // пламя
      c.fillStyle = 'rgba(255, 205, 110, .55)'; c.beginPath(); c.ellipse(x, y - 3, 5, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(x, y - 11); c.quadraticCurveTo(x + 4.5, y - 2, x, y + 2); c.quadraticCurveTo(x - 4.5, y - 2, x, y - 11); c.fill();
      c.fillStyle = '#fff8e0'; c.beginPath(); c.ellipse(x, y - 2, 1.7, 3.5, 0, 0, TAU); c.fill();
    };
    candle(484, 22, 11); candle(501, 32, 12); candle(520, 17, 10);
    // книги на подоконнике справа
    c.fillStyle = '#6c3d55'; rr(c, 742, sillY - 9, 44, 9, 2); c.fill();
    c.fillStyle = '#e2bfa2'; rr(c, 746, sillY - 16, 35, 7, 2); c.fill();
    c.fillStyle = '#9c5c6d'; rr(c, 752, sillY - 22, 28, 6, 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(757, sillY - 21, 1.5, 4);
    // маленький суккулент
    c.fillStyle = '#b77c62'; c.beginPath(); c.moveTo(798, sillY - 12); c.lineTo(818, sillY - 12); c.lineTo(815, sillY); c.lineTo(801, sillY); c.closePath(); c.fill();
    const succ = [[808, -14, -0.9, 8], [808, -14, 0.1, 10], [808, -14, 0.9, 8], [808, -14, -0.4, 9], [808, -14, 0.5, 9]];
    succ.forEach(([sx, sy, rot, l]) => leaf(c, sx, sillY - 11, l, 4, rot, '#457a6a', '#8bbda0'));
    c.restore();
  }

  function curtainPanel(c) {
    // левая штора (отражением получаем правую)
    c.save();
    const p = new Path2D();
    p.moveTo(386, 64); p.lineTo(486, 64);
    p.bezierCurveTo(480, 136, 468, 232, 455, 294);
    p.bezierCurveTo(472, 356, 494, 438, 505, 506);
    p.bezierCurveTo(462, 518, 424, 512, 382, 504);
    p.bezierCurveTo(390, 434, 399, 360, 405, 296);
    p.bezierCurveTo(396, 226, 388, 138, 386, 64);
    p.closePath();
    c.fillStyle = lg(c, 384, 0, 505, 0, [[0, 'rgba(112, 62, 90, .92)'], [0.25, 'rgba(190, 128, 150, .86)'], [0.55, 'rgba(146, 92, 122, .9)'], [0.8, 'rgba(206, 144, 160, .82)'], [1, 'rgba(120, 70, 98, .9)']]);
    c.fill(p);
    c.save(); c.clip(p);
    // складки
    const folds = [[402, 70, 418, 295], [425, 68, 432, 294], [450, 68, 444, 294], [474, 70, 454, 290]];
    folds.forEach(([x0, y0, x1, y1], i) => {
      c.strokeStyle = i % 2 ? 'rgba(255, 214, 214, .26)' : 'rgba(74, 36, 62, .32)';
      c.lineWidth = i % 2 ? 3 : 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - 5, (y0 + y1) / 2, x1, y1); c.stroke();
      c.beginPath(); c.moveTo(x1 - 2, y1); c.quadraticCurveTo(x1 + 8, 380, x1 + (i - 1.5) * 11, 512); c.stroke();
    });
    // лёгкое золотистое свечение снизу
    c.fillStyle = lg(c, 0, 300, 0, 512, [[0, 'rgba(255, 190, 140, 0)'], [1, 'rgba(255, 170, 130, .2)']]);
    c.fillRect(370, 300, 150, 220);
    c.restore();
    // подхват
    c.strokeStyle = '#d7a170'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(402, 296); c.quadraticCurveTo(432, 289, 457, 296); c.stroke();
    c.strokeStyle = '#ffe0b2'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(404, 294); c.quadraticCurveTo(432, 287, 455, 294); c.stroke();
    // кисточка
    c.strokeStyle = '#d7a170'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(455, 297); c.quadraticCurveTo(466, 312, 462, 332); c.stroke();
    c.fillStyle = '#e6b27d'; c.beginPath(); c.moveTo(458, 328); c.lineTo(466, 328); c.lineTo(469, 350); c.lineTo(455, 349); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120, 75, 45, .4)'; c.lineWidth = 1;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(459 + i * 2.5, 332); c.lineTo(458 + i * 3, 348); c.stroke(); }
    c.restore();
  }

  function drawCurtains(c) {
    // карниз
    c.fillStyle = '#2a151d'; rr(c, 368, 57, 544, 8, 4); c.fill();
    c.fillStyle = 'rgba(255, 196, 158, .3)'; rr(c, 372, 58.5, 536, 1.6, 1); c.fill();
    c.fillStyle = '#c99667'; c.beginPath(); c.arc(368, 61, 7, 0, TAU); c.fill(); c.beginPath(); c.arc(912, 61, 7, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 228, 190, .6)'; c.beginPath(); c.arc(366, 59, 2.2, 0, TAU); c.fill(); c.beginPath(); c.arc(910, 59, 2.2, 0, TAU); c.fill();
    // кольца
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = '#d8a575'; c.lineWidth = 1.8;
      const x = 396 + i * 16.5; c.beginPath(); c.arc(x, 64, 4, 0, TAU); c.stroke();
      c.beginPath(); c.arc(1280 - x, 64, 4, 0, TAU); c.stroke();
    }
    curtainPanel(c);
    c.save(); c.translate(1280, 0); c.scale(-1, 1); curtainPanel(c); c.restore();
  }

  /* ---------- Стена и пол ---------- */
  function drawWallAndFloor(c, R) {
    // стена
    c.fillStyle = lg(c, 0, 0, 0, 530, [[0, '#1a1127'], [0.42, '#2f1c37'], [0.8, '#3f263c'], [1, '#372033']]);
    c.fillRect(0, 0, W, 524);
    // мягкое пятно света от окна
    c.fillStyle = rg(c, 640, 270, 60, 520, [[0, 'rgba(255, 160, 120, .22)'], [0.45, 'rgba(220, 110, 115, .08)'], [1, 'rgba(120, 60, 100, 0)']]);
    c.fillRect(0, 0, W, 524);
    // обои: тонкие полосы и звёздочки
    c.save();
    for (let x = 0; x < W; x += 46) {
      c.fillStyle = (x / 46) % 2 ? 'rgba(255, 220, 205, .018)' : 'rgba(0, 0, 0, .035)';
      c.fillRect(x, 0, 23, 524);
    }
    for (let i = 0; i < 90; i++) {
      const x = R() * W, y = R() * 505;
      if (x > 360 && x < 920 && y > 60 && y < 510) continue;
      c.globalAlpha = 0.12 + R() * 0.16;
      c.fillStyle = '#ffd9c4';
      const s = 1.5 + R() * 3;
      c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
    }
    c.restore();
    // декоративный молдинг
    c.fillStyle = 'rgba(14, 8, 20, .35)'; c.fillRect(0, 470, W, 3);
    c.fillStyle = 'rgba(255, 205, 180, .12)'; c.fillRect(0, 468, W, 1.6);
    c.fillStyle = lg(c, 0, 470, 0, 524, [[0, 'rgba(18, 10, 25, .1)'], [1, 'rgba(18, 10, 25, .35)']]); c.fillRect(0, 472, W, 52);

    // пол
    c.fillStyle = lg(c, 0, 524, 0, 720, [[0, '#4a2b34'], [0.35, '#3a222b'], [1, '#21121b']]);
    c.fillRect(0, 524, W, 196);
    // доски
    c.save();
    c.strokeStyle = 'rgba(15, 7, 14, .28)'; c.lineWidth = 2;
    [556, 592, 638, 696].forEach(y => { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
    c.strokeStyle = 'rgba(255, 200, 170, .05)'; c.lineWidth = 1.2;
    [558, 594, 640, 698].forEach(y => { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); });
    const R2 = seeded(41);
    for (let i = -2; i < 14; i++) {
      const x = i * 112 + R2() * 40;
      c.strokeStyle = 'rgba(14, 7, 13, .24)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x, 524); c.lineTo(x + (x - 640) * 0.16 + R2() * 6, 720); c.stroke();
    }
    // блик от окна на полу
    c.fillStyle = rg(c, 650, 646, 10, 330, [[0, 'rgba(255, 170, 118, .24)'], [0.5, 'rgba(255, 140, 110, .08)'], [1, 'rgba(255, 140, 110, 0)']]);
    c.save(); c.translate(650, 646); c.scale(1, 0.36); c.beginPath(); c.arc(0, 0, 330, 0, TAU); c.fill(); c.restore();
    c.restore();

    // плинтус
    c.fillStyle = lg(c, 0, 510, 0, 530, [[0, '#2d1a25'], [0.5, '#4a2a34'], [1, '#1d1019']]);
    c.fillRect(0, 512, W, 14);
    c.fillStyle = 'rgba(255, 205, 180, .2)'; c.fillRect(0, 512, W, 1.6);
    c.fillStyle = 'rgba(6, 3, 10, .45)'; c.fillRect(0, 526, W, 5);
  }

  function drawGallery(c) {
    // рамка 1 — закат и сердце
    c.save(); c.translate(88, 150); c.rotate(-0.025);
    c.shadowColor = 'rgba(6, 3, 12, .5)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
    c.fillStyle = '#2a1820'; rr(c, -6, -6, 104, 122, 5); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#e9cdb8'; rr(c, 0, 0, 92, 110, 2); c.fill();
    c.fillStyle = lg(c, 0, 10, 0, 100, [[0, '#643b6c'], [0.5, '#d0767e'], [1, '#ffc488']]); c.fillRect(10, 10, 72, 72);
    c.fillStyle = '#ffd9a0'; c.beginPath(); c.arc(46, 66, 15, 0, TAU); c.fill();
    c.fillStyle = '#4c2c59'; c.beginPath(); c.moveTo(10, 82); c.quadraticCurveTo(34, 62, 54, 76); c.quadraticCurveTo(68, 66, 82, 78); c.lineTo(82, 82); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255, 246, 236, .9)'; heartPath(c, 46, 96, 13); c.fill();
    c.restore();

    // рамка 2 — ботаника
    c.save(); c.translate(204, 130); c.rotate(0.02);
    c.shadowColor = 'rgba(6, 3, 12, .5)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
    c.fillStyle = '#c99a6d'; rr(c, -5, -5, 72, 96, 4); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#f2e4d3'; rr(c, 0, 0, 62, 86, 2); c.fill();
    c.strokeStyle = '#7a9a84'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(31, 74); c.quadraticCurveTo(28, 50, 34, 20); c.stroke();
    leaf(c, 30, 62, 20, 6, -0.9, '#5b8c78', '#8fbba1');
    leaf(c, 31, 50, 21, 6, 0.85, '#5b8c78', '#8fbba1');
    leaf(c, 32, 38, 18, 5.5, -0.75, '#6c9c84', '#a3c8ac');
    leaf(c, 33, 27, 16, 5, 0.65, '#6c9c84', '#a3c8ac');
    c.restore();

    // круглая рамка-зеркало
    c.save(); c.translate(308, 186);
    c.shadowColor = 'rgba(6, 3, 12, .5)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
    c.fillStyle = '#c79563'; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#5a3646'; c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.fill();
    c.fillStyle = lg(c, -20, -25, 22, 25, [[0, '#7f5269'], [0.5, '#4a2d45'], [1, '#2c1a33']]); c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 232, 214, .12)'; c.beginPath(); c.ellipse(-9, -12, 16, 9, -0.6, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255, 228, 190, .45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 34, -2.4, -0.7); c.stroke();
    c.restore();
  }

  /* ---------- Ковёр ---------- */
  function drawRug(c) {
    const cx = 640, cy = 633, rx = 368, ry = 67;
    // тень
    c.save(); c.fillStyle = 'rgba(8, 4, 12, .4)'; c.beginPath(); c.ellipse(cx + 2, cy + 9, rx + 10, ry + 8, 0, 0, TAU); c.fill(); c.restore();
    // бахрома
    c.save(); c.strokeStyle = 'rgba(246, 222, 208, .72)'; c.lineWidth = 2; c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const a = -0.95 + i * 0.076;
      const px = cx - Math.cos(a) * (rx + 2), py = cy + Math.sin(a) * (ry + 1);
      c.beginPath(); c.moveTo(px, py); c.lineTo(px - 9 - (i % 3) * 2, py + (i % 2 ? 1.5 : -1)); c.stroke();
      const qx = cx + Math.cos(a) * (rx + 2), qy = cy + Math.sin(a) * (ry + 1);
      c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx + 9 + (i % 3) * 2, qy + (i % 2 ? 1.5 : -1)); c.stroke();
    }
    c.restore();
    // основа
    c.save();
    c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.fillStyle = '#e8c9bd'; c.fill();
    const inner = new Path2D(); inner.ellipse(cx, cy, rx - 14, ry - 7, 0, 0, TAU);
    c.fillStyle = lg(c, cx - rx, cy, cx + rx, cy, [[0, '#8f546c'], [0.35, '#b3748b'], [0.6, '#c98d9e'], [1, '#965a74']]);
    c.fill();
    c.save(); c.clip(inner);
    // узор
    c.strokeStyle = 'rgba(255, 232, 214, .5)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(cx, cy, rx - 26, ry - 14, 0, 0, TAU); c.stroke();
    c.setLineDash([5, 9]); c.strokeStyle = 'rgba(255, 225, 205, .38)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(cx, cy, rx - 44, ry - 23, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    // ромбики по кольцу
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU;
      const x = cx + Math.cos(a) * (rx - 78), y = cy + Math.sin(a) * (ry - 31);
      c.save(); c.translate(x, y); c.rotate(0.78);
      c.fillStyle = 'rgba(255, 226, 206, .5)'; c.fillRect(-3.2, -3.2, 6.4, 6.4);
      c.restore();
    }
    // центральный медальон
    c.fillStyle = 'rgba(255, 228, 210, .16)'; c.beginPath(); c.ellipse(cx, cy, 150, 29, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255, 232, 214, .42)'; c.lineWidth = 1.8; c.beginPath(); c.ellipse(cx, cy, 116, 22, 0, 0, TAU); c.stroke();
    // цветочки у краёв
    const flower = (x, y, s) => {
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU;
        c.fillStyle = 'rgba(255, 222, 205, .45)'; c.beginPath(); c.ellipse(x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.26, s * 0.36, s * 0.2, a, 0, TAU); c.fill();
      }
      c.fillStyle = 'rgba(255, 195, 160, .6)'; c.beginPath(); c.arc(x, y, s * 0.22, 0, TAU); c.fill();
    };
    flower(cx - 230, cy - 10, 7); flower(cx + 230, cy - 10, 7); flower(cx - 160, cy + 24, 6); flower(cx + 160, cy + 24, 6);
    c.restore();
    // край
    c.strokeStyle = 'rgba(255, 238, 224, .7)'; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy, rx - 5, ry - 2, 0, 0, TAU); c.stroke();
    c.restore();
  }

  /* ---------- Диван и кот ---------- */
  function drawSofa(c) {
    c.save();
    // тень
    c.fillStyle = 'rgba(7, 4, 12, .42)'; c.beginPath(); c.ellipse(196, 563, 186, 17, 0, 0, TAU); c.fill();
    // ножки
    const leg = (x) => { c.fillStyle = '#24131b'; rr(c, x, 540, 12, 30, 3); c.fill(); c.fillStyle = '#8f5a4a'; rr(c, x + 1, 556, 10, 4, 2); c.fill(); };
    leg(62); leg(324);
    // задняя спинка
    c.fillStyle = lg(c, 0, 330, 0, 500, [[0, '#7c4860'], [0.5, '#653a52'], [1, '#48283c']]);
    rr(c, 48, 334, 292, 160, 38); c.fill();
    c.strokeStyle = 'rgba(255, 200, 195, .18)'; c.lineWidth = 2; rr(c, 52, 338, 284, 152, 35); c.stroke();
    // стёжка
    c.strokeStyle = 'rgba(30, 12, 25, .24)'; c.lineWidth = 1.5;
    for (let i = 1; i < 5; i++) {
      const x = 52 + i * 57.5;
      c.beginPath(); c.moveTo(x, 355); c.quadraticCurveTo(x + 5, 408, x, 462); c.stroke();
      c.fillStyle = '#3d2134'; c.beginPath(); c.arc(x - 28, 404, 3.4, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 210, 200, .3)'; c.beginPath(); c.arc(x - 29, 403, 1.2, 0, TAU); c.fill();
    }
    // подушки на спинке
    c.save(); c.translate(126, 420); c.rotate(-0.12);
    c.fillStyle = 'rgba(30, 10, 25, .25)'; rr(c, -33, -28, 68, 62, 16); c.fill();
    c.fillStyle = lg(c, -30, -30, 30, 30, [[0, '#ffe7d6'], [1, '#e2bba9']]); rr(c, -36, -32, 68, 62, 16); c.fill();
    c.strokeStyle = 'rgba(170, 110, 105, .3)'; c.lineWidth = 1.4; c.setLineDash([3, 3]); rr(c, -31, -27, 58, 52, 12); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#d97c8f'; heartPath(c, -2, 0, 20); c.fill();
    c.restore();
    c.save(); c.translate(268, 424); c.rotate(0.13);
    c.fillStyle = 'rgba(30, 10, 25, .25)'; rr(c, -28, -29, 60, 60, 15); c.fill();
    c.fillStyle = lg(c, -25, -25, 25, 25, [[0, '#d99a7f'], [1, '#ad6b58']]); rr(c, -30, -32, 58, 58, 15); c.fill();
    c.strokeStyle = 'rgba(255, 228, 208, .25)'; c.lineWidth = 1.5; rr(c, -25, -27, 48, 48, 11); c.stroke();
    c.fillStyle = 'rgba(255, 225, 205, .4)'; c.beginPath(); c.arc(0, -4, 2.4, 0, TAU); c.fill();
    c.restore();

    // сиденье
    c.fillStyle = lg(c, 0, 448, 0, 516, [[0, '#955c74'], [0.5, '#7a4760'], [1, '#5a3149']]);
    rr(c, 40, 450, 314, 72, 26); c.fill();
    c.fillStyle = 'rgba(255, 212, 200, .2)'; rr(c, 56, 455, 280, 10, 8); c.fill();
    c.strokeStyle = 'rgba(35, 15, 28, .35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(196, 458); c.lineTo(196, 514); c.stroke();
    // передняя часть
    c.fillStyle = lg(c, 0, 506, 0, 556, [[0, '#5e344c'], [0.35, '#4c293f'], [1, '#351a2b']]);
    rr(c, 45, 506, 302, 46, 16); c.fill();
    c.fillStyle = 'rgba(255, 200, 190, .12)'; rr(c, 55, 508, 282, 3, 2); c.fill();
    // подлокотники
    const arm = (x, flip) => {
      c.fillStyle = lg(c, x, 0, x + 58, 0, flip ? [[0, '#6a3d56'], [0.5, '#8a536b'], [1, '#583047']] : [[0, '#583047'], [0.5, '#8a536b'], [1, '#6a3d56']]);
      rr(c, x, 408, 58, 146, 26); c.fill();
      c.fillStyle = 'rgba(255, 208, 198, .22)'; rr(c, x + 8, 414, 42, 11, 8); c.fill();
      c.strokeStyle = 'rgba(30, 12, 25, .24)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 29, 432); c.quadraticCurveTo(x + 34, 478, x + 29, 538); c.stroke();
    };
    arm(16, false); arm(320, true);

    // плед на левом подлокотнике
    c.save();
    c.fillStyle = lg(c, 30, 470, 125, 545, [[0, '#f4e2d0'], [0.5, '#e2c4ad'], [1, '#c8a28d']]);
    c.beginPath(); c.moveTo(36, 430); c.bezierCurveTo(80, 420, 108, 450, 116, 484); c.bezierCurveTo(126, 514, 128, 540, 128, 558);
    c.bezierCurveTo(98, 566, 64, 562, 42, 556); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(176, 114, 110, .45)'; c.lineWidth = 3;
    [74, 92, 110].forEach((x, i) => { c.beginPath(); c.moveTo(x, 438 + i * 4); c.quadraticCurveTo(x + 18, 500, x + 6, 559); c.stroke(); });
    c.strokeStyle = 'rgba(255, 245, 235, .6)'; c.lineWidth = 1.5;
    for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(46 + i * 7.6, 555 + (i % 2)); c.lineTo(44 + i * 7.6, 567 + (i % 3)); c.stroke(); }
    c.restore();

    // кот на спинке
    drawCat(c, 192, 334);
    c.restore();
  }

  function drawCat(c, x, y) {
    c.save(); c.translate(x, y);
    // хвост
    c.strokeStyle = '#efe0d4'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-26, -4); c.bezierCurveTo(-48, -8, -46, 12, -28, 10); c.stroke();
    c.strokeStyle = 'rgba(120, 85, 85, .22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, -4); c.bezierCurveTo(-48, -8, -46, 12, -28, 10); c.stroke();
    // тело
    c.fillStyle = lg(c, -32, -20, 34, 16, [[0, '#fff6ee'], [0.6, '#ecd9cc'], [1, '#cfb3a6']]);
    c.beginPath(); c.ellipse(-2, 0, 33, 19, 0, 0, TAU); c.fill();
    // пятнышко
    c.fillStyle = 'rgba(190, 155, 140, .5)'; c.beginPath(); c.ellipse(-14, -4, 11, 8, 0.3, 0, TAU); c.fill();
    // голова
    c.fillStyle = '#f7e9de'; c.beginPath(); c.ellipse(24, -6, 18, 15.5, 0, 0, TAU); c.fill();
    // ушки
    c.fillStyle = '#ecd6c8'; c.beginPath(); c.moveTo(13, -16); c.lineTo(13, -29); c.lineTo(23, -20); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(29, -20); c.lineTo(38, -28); c.lineTo(39, -14); c.closePath(); c.fill();
    c.fillStyle = 'rgba(244, 170, 170, .6)'; c.beginPath(); c.moveTo(15.5, -18); c.lineTo(15.5, -25); c.lineTo(20, -20.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(32, -20); c.lineTo(37, -25); c.lineTo(37.5, -17); c.closePath(); c.fill();
    // мордочка
    c.strokeStyle = '#6c4a50'; c.lineWidth = 1.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(18, -6); c.quadraticCurveTo(21, -3.6, 24, -6); c.stroke();
    c.beginPath(); c.moveTo(28, -6); c.quadraticCurveTo(31, -3.6, 34, -6); c.stroke();
    c.fillStyle = '#e7929b'; c.beginPath(); c.moveTo(25.5, -2.5); c.lineTo(27.5, -2.5); c.lineTo(26.5, -1); c.closePath(); c.fill();
    c.fillStyle = 'rgba(242, 160, 165, .5)'; c.beginPath(); c.ellipse(17.5, -1.5, 4, 2.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(35, -1.5, 4, 2.4, 0, 0, TAU); c.fill();
    // лапки под головой
    c.fillStyle = '#f9eee5'; c.beginPath(); c.ellipse(10, 8, 14, 7, -0.2, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(160, 120, 110, .35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(15, 9); c.lineTo(16, 13); c.stroke(); c.beginPath(); c.moveTo(19, 9); c.lineTo(20, 13); c.stroke();
    c.restore();
  }

  /* ---------- Торшер ---------- */
  function drawLamp(c) {
    c.save();
    // тёплое пятно на стене
    c.fillStyle = rg(c, 390, 190, 10, 190, [[0, 'rgba(255, 196, 120, .38)'], [0.5, 'rgba(255, 170, 100, .12)'], [1, 'rgba(255, 160, 100, 0)']]);
    c.beginPath(); c.arc(390, 190, 190, 0, TAU); c.fill();
    // световой конус вниз
    c.save(); c.globalCompositeOperation = 'screen';
    c.fillStyle = lg(c, 0, 210, 0, 600, [[0, 'rgba(255, 196, 120, .22)'], [0.6, 'rgba(255, 170, 100, .06)'], [1, 'rgba(255, 170, 100, 0)']]);
    c.beginPath(); c.moveTo(356, 212); c.lineTo(426, 212); c.lineTo(520, 600); c.lineTo(260, 600); c.closePath(); c.fill();
    c.restore();
    // основание и стойка
    c.fillStyle = 'rgba(8, 4, 12, .35)'; c.beginPath(); c.ellipse(393, 566, 34, 8, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, 360, 0, 426, 0, [[0, '#33201e'], [0.45, '#7a533d'], [1, '#2a1819']]); c.beginPath(); c.ellipse(393, 562, 27, 7.5, 0, 0, TAU); c.fill();
    c.fillStyle = lg(c, 386, 0, 400, 0, [[0, '#3b2622'], [0.5, '#a47755'], [1, '#3a2321']]); c.fillRect(388, 220, 9, 343);
    c.fillStyle = '#c79a6d'; c.beginPath(); c.arc(392.5, 345, 5.5, 0, TAU); c.fill();
    // абажур
    c.fillStyle = rg(c, 394, 210, 4, 62, [[0, 'rgba(255, 228, 170, .95)'], [0.6, 'rgba(255, 190, 120, .7)'], [1, 'rgba(255, 170, 100, 0)']]);
    c.beginPath(); c.arc(394, 200, 62, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(370, 158); c.lineTo(418, 158); c.lineTo(437, 216); c.lineTo(351, 216); c.closePath();
    c.fillStyle = lg(c, 351, 0, 437, 0, [[0, '#d69962'], [0.3, '#ffd9a1'], [0.55, '#ffe9be'], [0.8, '#ffd093'], [1, '#c88754']]); c.fill();
    c.strokeStyle = 'rgba(120, 72, 38, .5)'; c.lineWidth = 1.6;
    for (let i = 1; i < 5; i++) { const x = 351 + i * 17.2; c.beginPath(); c.moveTo(370 + i * 9.6, 158); c.lineTo(x, 216); c.stroke(); }
    c.strokeStyle = '#7f5235'; c.lineWidth = 3; c.beginPath(); c.moveTo(370, 158); c.lineTo(418, 158); c.stroke(); c.beginPath(); c.moveTo(351, 216); c.lineTo(437, 216); c.stroke();
    // нижний ободок с бахромой
    c.fillStyle = '#c98b55'; rr(c, 350, 214, 88, 5, 2.5); c.fill();
    c.strokeStyle = '#e8b77f'; c.lineWidth = 1.4;
    for (let i = 0; i < 15; i++) { const x = 355 + i * 5.5; c.beginPath(); c.moveTo(x, 219); c.lineTo(x - 1, 225); c.stroke(); }
    // цепочка
    c.strokeStyle = 'rgba(255, 224, 175, .7)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(426, 216); c.quadraticCurveTo(430, 246, 425, 268); c.stroke();
    c.fillStyle = '#ffdca0'; c.beginPath(); c.arc(425, 270, 3, 0, TAU); c.fill();
    c.restore();
  }

  /* ---------- Книжный стеллаж ---------- */
  function drawShelf(c) {
    c.save();
    // тень
    c.fillStyle = 'rgba(7, 4, 12, .4)'; c.beginPath(); c.ellipse(1026, 530, 104, 13, 0, 0, TAU); c.fill();
    const X = 938, Y = 164, Wd = 176, Hb = 362;
    // корпус
    c.fillStyle = lg(c, X, 0, X + Wd, 0, [[0, '#3b222c'], [0.45, '#2a1621'], [1, '#1d0e18']]);
    rr(c, X, Y, Wd, Hb, 5); c.fill();
    // задник
    c.fillStyle = lg(c, 0, Y, 0, Y + Hb, [[0, '#24121d'], [0.6, '#180c15'], [1, '#130912']]);
    c.fillRect(X + 10, Y + 16, Wd - 20, Hb - 26);
    // карниз и цоколь
    c.fillStyle = lg(c, 0, Y - 10, 0, Y + 8, [[0, '#5a333d'], [0.5, '#3a1f2a'], [1, '#26121c']]);
    rr(c, X - 9, Y - 11, Wd + 18, 19, 4); c.fill();
    c.fillStyle = 'rgba(255, 200, 170, .22)'; rr(c, X - 5, Y - 9, Wd + 10, 2, 1); c.fill();
    c.fillStyle = lg(c, 0, Y + Hb - 10, 0, Y + Hb + 6, [[0, '#3a1f2a'], [1, '#1e0f18']]);
    rr(c, X - 8, Y + Hb - 8, Wd + 16, 18, 4); c.fill();

    // полки
    const shelfY = [Y + 14, Y + 90, Y + 166, Y + 242, Y + 314];
    shelfY.forEach((sy, i) => {
      if (i > 0) {
        c.fillStyle = lg(c, 0, sy, 0, sy + 9, [[0, '#5c3540'], [0.4, '#3c202b'], [1, '#22101a']]);
        rr(c, X + 7, sy, Wd - 14, 8, 2); c.fill();
        c.fillStyle = 'rgba(255, 205, 180, .16)'; c.fillRect(X + 11, sy + 1, Wd - 22, 1.3);
        c.fillStyle = 'rgba(6, 3, 10, .4)'; c.fillRect(X + 10, sy + 8, Wd - 20, 5);
      }
    });
    // вертикальные стойки
    c.fillStyle = lg(c, X, 0, X + 11, 0, [[0, '#4b2a35'], [0.5, '#2e1822'], [1, '#1c0d16']]); c.fillRect(X + 2, Y + 6, 10, Hb - 14);
    c.fillStyle = lg(c, X + Wd - 11, 0, X + Wd, 0, [[0, '#321a25'], [0.5, '#21101a'], [1, '#3c202a']]); c.fillRect(X + Wd - 12, Y + 6, 10, Hb - 14);
    c.fillStyle = 'rgba(255, 200, 175, .12)'; c.fillRect(X + 11, Y + 18, 1.4, Hb - 34); c.fillRect(X + Wd - 12.4, Y + 18, 1.4, Hb - 34);

    const R = seeded(123);
    const bookColors = ['#c97786', '#e8d4c0', '#7b4f6c', '#a45d62', '#5f7c82', '#d6a77c', '#3e3350', '#b98a9a', '#d9b08e', '#6d4a66', '#8fa09a'];
    const bookRow = (x0, x1, baseY, maxH, minH, count) => {
      const step = (x1 - x0) / count;
      for (let i = 0; i < count; i++) {
        const w = step * (0.62 + R() * 0.26);
        const h = minH + R() * (maxH - minH);
        const x = x0 + i * step + (step - w) * 0.5;
        const col = bookColors[Math.floor(R() * bookColors.length)];
        c.fillStyle = col; rr(c, x, baseY - h, w, h, 1.5); c.fill();
        c.fillStyle = 'rgba(0, 0, 0, .16)'; c.fillRect(x + w - 1.8, baseY - h, 1.8, h);
        c.fillStyle = 'rgba(255, 255, 255, .18)'; c.fillRect(x + 1.2, baseY - h + 2, 1.1, h - 4);
        if (R() > 0.35) { c.fillStyle = 'rgba(255, 232, 200, .38)'; c.fillRect(x + 1, baseY - h + h * 0.22, w - 2, 1.6); c.fillRect(x + 1, baseY - h + h * 0.3, w - 2, 1); }
        if (R() > 0.6) { c.fillStyle = 'rgba(255, 232, 200, .3)'; c.fillRect(x + 1, baseY - 6, w - 2, 1.4); }
      }
    };
    const flatStack = (x, baseY, n, maxW) => {
      for (let i = 0; i < n; i++) {
        const w = maxW - i * 5 - R() * 4, h = 7 + R() * 3;
        c.fillStyle = bookColors[Math.floor(R() * bookColors.length)];
        rr(c, x + i * 2, baseY - (i + 1) * (h + 0.6), w, h, 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x + i * 2 + 3, baseY - (i + 1) * (h + 0.6) + 1.5, w - 12, 1.2);
      }
    };

    // 1 полка: книги + свисающее растение
    bookRow(X + 18, X + 96, shelfY[1] - 6, 54, 38, 7);
    // горшочек с лианой
    c.fillStyle = lg(c, 0, 0, 0, 1, [[0, '#c98d6d'], [1, '#8e5a46']]);
    c.fillStyle = '#b87a5f'; c.beginPath(); c.moveTo(X + 126, shelfY[1] - 28); c.lineTo(X + 152, shelfY[1] - 28); c.lineTo(X + 148, shelfY[1] - 6); c.lineTo(X + 130, shelfY[1] - 6); c.closePath(); c.fill();
    c.fillStyle = '#d89b7c'; rr(c, X + 122, shelfY[1] - 32, 34, 7, 3); c.fill();
    const vine = (x0, y0, len, drift, seed) => {
      const vr = seeded(seed);
      c.strokeStyle = '#3e7561'; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + drift, y0 + len * 0.3, x0 - drift * 0.6, y0 + len * 0.7, x0 + drift * 0.5, y0 + len); c.stroke();
      for (let i = 1; i <= 7; i++) {
        const t = i / 8, xx = x0 + Math.sin(t * 5 + seed) * 5 + drift * t * 0.5, yy = y0 + len * t;
        leaf(c, xx, yy, 13, 5, (i % 2 ? 0.9 : -0.8) + vr() * 0.3, '#3d7a64', '#75b493');
      }
    };
    vine(X + 131, shelfY[1] - 28, 88, -8, 3); vine(X + 146, shelfY[1] - 26, 108, 12, 7);
    leaf(c, X + 136, shelfY[1] - 34, 24, 8, -0.5, '#3d7a64', '#75b493'); leaf(c, X + 140, shelfY[1] - 34, 23, 8, 0.2, '#3d7a64', '#84bf9e'); leaf(c, X + 131, shelfY[1] - 34, 21, 7, -1.1, '#356e5a', '#69a889');

    // 2 полка: фото в рамке, стопка книг, свеча
    c.fillStyle = '#d7b18a'; rr(c, X + 20, shelfY[2] - 52, 42, 46, 3); c.fill();
    c.fillStyle = '#2c1a2c'; rr(c, X + 24, shelfY[2] - 48, 34, 38, 2); c.fill();
    c.fillStyle = 'rgba(255, 156, 148, .6)'; c.beginPath(); c.arc(X + 44, shelfY[2] - 34, 7, 0, TAU); c.fill();
    c.fillStyle = '#ffd8c4'; heartPath(c, X + 41, shelfY[2] - 22, 22); c.fill();
    c.fillStyle = '#ff98b1'; heartPath(c, X + 39, shelfY[2] - 25, 13); c.fill();
    flatStack(X + 74, shelfY[2] - 6, 3, 44);
    c.fillStyle = '#f1dcc8'; c.beginPath(); c.arc(X + 146, shelfY[2] - 22, 15, 0, TAU); c.fill();
    c.fillStyle = '#e2a66b'; c.beginPath(); c.arc(X + 146, shelfY[2] - 22, 12, 0, TAU); c.fill();
    c.fillStyle = '#f7e2cc'; c.beginPath(); c.ellipse(X + 146, shelfY[2] - 25, 19, 5, 0, 0, TAU); c.fill();
    c.fillStyle = '#f7e9d6'; c.fillRect(X + 142, shelfY[2] - 31, 8, 8);

    // 3 полка: винил и радио
    for (let i = 0; i < 5; i++) {
      const col = ['#ca7184', '#e7cbb6', '#5d7c82', '#d4a774', '#78506c'][i];
      c.fillStyle = col; rr(c, X + 102 + i * 9, shelfY[3] - 56, 8, 52, 1.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(X + 104 + i * 9, shelfY[3] - 52, 1.2, 44);
    }
    // проигрыватель
    c.fillStyle = '#3d5b61'; rr(c, X + 16, shelfY[3] - 36, 76, 32, 5); c.fill();
    c.fillStyle = '#284147'; rr(c, X + 20, shelfY[3] - 32, 68, 24, 3); c.fill();
    c.fillStyle = '#16262b'; c.beginPath(); c.arc(X + 38, shelfY[3] - 20, 10.5, 0, TAU); c.fill();
    c.fillStyle = '#c97786'; c.beginPath(); c.arc(X + 38, shelfY[3] - 20, 4, 0, TAU); c.fill();
    c.strokeStyle = '#d6b58c'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 68, shelfY[3] - 27); c.lineTo(X + 58, shelfY[3] - 14); c.stroke();
    c.fillStyle = '#d6b58c'; c.beginPath(); c.arc(X + 68, shelfY[3] - 27, 3, 0, TAU); c.fill();
    c.fillStyle = '#e8c290'; c.beginPath(); c.arc(X + 76, shelfY[3] - 14, 2.6, 0, TAU); c.fill(); c.beginPath(); c.arc(X + 82, shelfY[3] - 14, 2.6, 0, TAU); c.fill();

    // 4 полка: корзинка и книги
    c.fillStyle = '#9b6c52'; c.beginPath(); c.moveTo(X + 18, shelfY[4] - 34); c.lineTo(X + 62, shelfY[4] - 34); c.lineTo(X + 56, shelfY[4] - 6); c.lineTo(X + 24, shelfY[4] - 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60, 35, 25, .35)'; c.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X + 21 + i * 2, shelfY[4] - 27 + i * 8); c.lineTo(X + 59 - i * 2, shelfY[4] - 27 + i * 8); c.stroke(); }
    c.fillStyle = '#c99b7e'; rr(c, X + 15, shelfY[4] - 39, 50, 7, 3.5); c.fill();
    bookRow(X + 76, X + 156, shelfY[4] - 6, 48, 34, 5);

    // 5 полка (низ): альбомы
    flatStack(X + 22, shelfY[5] - 4, 3, 58);
    bookRow(X + 96, X + 156, shelfY[5] - 6, 34, 24, 4);

    // верхушка: свечи, книги, сухоцветы
    // стопка книг
    c.fillStyle = '#74465e'; rr(c, X + 36, Y - 24, 52, 11, 2.5); c.fill();
    c.fillStyle = '#e2c4ab'; rr(c, X + 42, Y - 34, 44, 10, 2.5); c.fill();
    c.fillStyle = '#a3606d'; rr(c, X + 46, Y - 43, 36, 9, 2.5); c.fill();
    // свечи
    const tCandle = (x, h) => {
      const top = Y - 11 - h;
      c.fillStyle = rg(c, x, top - 6, 1, 34, [[0, 'rgba(255, 200, 120, .45)'], [1, 'rgba(255, 180, 100, 0)']]); c.beginPath(); c.arc(x, top - 6, 34, 0, TAU); c.fill();
      c.fillStyle = lg(c, x - 6, 0, x + 6, 0, [[0, '#d8b79b'], [0.5, '#fff0db'], [1, '#cda98d']]); rr(c, x - 5, top, 10, h, 2.5); c.fill();
      c.fillStyle = 'rgba(255, 255, 255, .35)'; c.fillRect(x - 3, top + 4, 2, h - 8);
      c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(x, top - 10); c.quadraticCurveTo(x + 5, top - 2, x, top + 1); c.quadraticCurveTo(x - 5, top - 2, x, top - 10); c.fill();
      c.fillStyle = '#fff6de'; c.beginPath(); c.ellipse(x, top - 2, 1.8, 3.5, 0, 0, TAU); c.fill();
    };
    tCandle(X + 10, 24); tCandle(X + 24, 17);
    // ваза с сухоцветами
    c.fillStyle = lg(c, 0, 0, 1, 1, [[0, '#f2dcc8'], [1, '#b58d7c']]);
    c.fillStyle = '#d8b49f'; c.beginPath(); c.moveTo(X + 118, Y - 11); c.quadraticCurveTo(X + 112, Y - 30, X + 122, Y - 42); c.lineTo(X + 140, Y - 42); c.quadraticCurveTo(X + 150, Y - 30, X + 144, Y - 11); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255, 240, 225, .38)'; c.beginPath(); c.ellipse(X + 126, Y - 28, 3, 10, 0.15, 0, TAU); c.fill();
    c.strokeStyle = '#a4886e'; c.lineWidth = 2; c.lineCap = 'round';
    const stem = (dx, dy, bend, col, col2) => {
      c.strokeStyle = '#9d8269'; c.beginPath(); c.moveTo(X + 131, Y - 40); c.quadraticCurveTo(X + 131 + bend * 0.4, Y - 40 + dy * 0.55, X + 131 + dx, Y - 40 + dy); c.stroke();
      const px = X + 131 + dx, py = Y - 40 + dy;
      for (let i = 0; i < 7; i++) {
        const rr2 = 5 + (i % 3) * 2.5;
        c.fillStyle = i % 2 ? col : col2;
        c.beginPath(); c.ellipse(px + Math.sin(i * 2.1) * 5, py + i * 6.5 - 6, rr2, 9, 0.2 * Math.sin(i), 0, TAU); c.fill();
      }
    };
    stem(-26, -46, 10, '#e7c3ad', '#f4d8c2'); stem(-6, -62, -8, '#d9b19e', '#f1d4c4'); stem(20, -42, 14, '#e2bca8', '#f6dfd0'); stem(34, -22, 16, '#d8ae9a', '#f2d4c4');
    c.fillStyle = '#c9a27f'; rr(c, X + 119, Y - 48, 24, 8, 4); c.fill();
    c.restore();
  }

  /* ---------- Большое растение справа ---------- */
  function drawPlant(c) {
    const bx = 1192, by = 594;
    c.save();
    c.fillStyle = 'rgba(7, 4, 12, .42)'; c.beginPath(); c.ellipse(bx, by, 68, 12, 0, 0, TAU); c.fill();
    // листья сзади
    const stems = [
      [-36, -196, -0.85, 92, 27, '#255a4d', '#3f806b'],
      [42, -176, 0.88, 88, 26, '#255a4d', '#3f806b'],
      [-58, -122, -1.15, 76, 25, '#2c6656', '#4a8e76'],
      [60, -102, 1.19, 74, 24, '#2c6656', '#4a8e76'],
      [-12, -222, -0.28, 92, 29, '#2f6f5c', '#56a082'],
      [22, -234, 0.34, 86, 27, '#2f6f5c', '#5aa587']
    ];
    stems.forEach(([dx, dy, rot, len, wid, ca, cb]) => {
      c.strokeStyle = '#3c6e5c'; c.lineWidth = 4.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx + dx * 0.08, by - 78); c.quadraticCurveTo(bx + dx * 0.45, by - 78 + dy * 0.64, bx + dx, by + dy + 30); c.stroke();
      leaf(c, bx + dx, by + dy + 34, len, wid, rot, ca, cb);
    });
    // центральные листья
    leaf(c, bx - 8, by - 62, 124, 34, -0.42, '#347a63', '#6bb394');
    leaf(c, bx + 8, by - 60, 112, 31, 0.45, '#2e705b', '#5da789');
    leaf(c, bx - 2, by - 52, 96, 27, -0.04, '#3b846c', '#7ec0a0');
    // корзина-кашпо
    c.fillStyle = lg(c, bx - 42, 0, bx + 42, 0, [[0, '#6f4539'], [0.45, '#b47c62'], [0.75, '#ca9274'], [1, '#744739']]);
    c.beginPath(); c.moveTo(bx - 44, by - 74); c.lineTo(bx + 44, by - 74); c.quadraticCurveTo(bx + 42, by - 16, bx + 32, by); c.lineTo(bx - 32, by); c.quadraticCurveTo(bx - 42, by - 16, bx - 44, by - 74); c.closePath(); c.fill();
    c.fillStyle = lg(c, 0, by - 84, 0, by - 68, [[0, '#d9a283'], [0.5, '#b47a5f'], [1, '#855443']]);
    rr(c, bx - 50, by - 84, 100, 16, 8); c.fill();
    c.strokeStyle = 'rgba(60, 32, 25, .34)'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(bx - 41 + i * 1.6, by - 60 + i * 14); c.quadraticCurveTo(bx, by - 54 + i * 14, bx + 41 - i * 1.6, by - 60 + i * 14); c.stroke();
    }
    c.strokeStyle = 'rgba(255, 220, 190, .2)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(bx - 34, by - 68); c.quadraticCurveTo(bx - 36, by - 34, bx - 25, by - 8); c.stroke();
    c.restore();
  }

  // Небольшая корзинка с клубками у левого края
  function drawBasket(c) {
    const x = 86, y = 690;
    c.save();
    c.fillStyle = 'rgba(7, 4, 12, .38)'; c.beginPath(); c.ellipse(x + 2, y + 8, 62, 11, 0, 0, TAU); c.fill();
    // клубки
    const yarn = (cx, cy, r, col, col2) => {
      c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      c.strokeStyle = col2; c.lineWidth = 2; c.lineCap = 'round';
      c.beginPath(); c.arc(cx, cy, r * 0.72, -2.6, -0.4); c.stroke();
      c.beginPath(); c.arc(cx, cy, r * 0.48, 0.3, 2.4); c.stroke();
      c.beginPath(); c.arc(cx, cy, r * 0.86, 1.1, 2.6); c.stroke();
    };
    yarn(x - 22, y - 30, 19, '#f1b5c2', '#d4879d');
    yarn(x + 18, y - 26, 17, '#f4d7b8', '#d3ae87');
    yarn(x - 2, y - 46, 15, '#c58aa0', '#a56a83');
    // корзинка
    c.fillStyle = lg(c, x - 54, 0, x + 54, 0, [[0, '#6d4a35'], [0.45, '#a97956'], [0.75, '#c2936d'], [1, '#6f4934']]);
    c.beginPath(); c.moveTo(x - 56, y - 28); c.lineTo(x + 56, y - 28); c.lineTo(x + 44, y + 8); c.lineTo(x - 44, y + 8); c.closePath(); c.fill();
    c.fillStyle = '#c69670'; rr(c, x - 60, y - 35, 120, 13, 6); c.fill();
    c.strokeStyle = 'rgba(62, 38, 25, .35)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 50 + i * 2, y - 16 + i * 8); c.lineTo(x + 50 - i * 2, y - 16 + i * 8); c.stroke(); }
    c.restore();
  }

  /* ---------- Полная статичная комната ---------- */
  function build(scale) {
    bgScale = scale;
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = Math.round(W * scale); bgCanvas.height = Math.round(H * scale);
    const c = bgCanvas.getContext('2d');
    c.setTransform(scale, 0, 0, scale, 0, 0);
    const R = seeded(20240214);
    drawWallAndFloor(c, R);
    drawGallery(c);
    drawWindow(c, R);
    drawCurtains(c);
    drawRug(c);
    drawSofa(c);
    drawLamp(c);
    drawShelf(c);
    drawPlant(c);
    drawBasket(c);

    // волшебные огоньки по всей комнате
    bulbs = [];
    const wirePath = (p0, cp, p1) => {
      c.strokeStyle = 'rgba(30, 18, 26, .8)'; c.lineWidth = 1.8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(cp[0], cp[1], p1[0], p1[1]); c.stroke();
      const n = Math.max(3, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 42));
      for (let i = 1; i < n; i++) {
        const t = i / n, u = 1 - t;
        const x = u * u * p0[0] + 2 * u * t * cp[0] + t * t * p1[0];
        const y = u * u * p0[1] + 2 * u * t * cp[1] + t * t * p1[1] + 5;
        // проводок к лампочке
        c.strokeStyle = 'rgba(30, 18, 26, .7)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y + 1); c.stroke();
        // сама лампочка
        c.fillStyle = 'rgba(255, 196, 120, .2)'; c.beginPath(); c.arc(x, y + 5, 13, 0, TAU); c.fill();
        c.fillStyle = '#ffe7b0'; c.beginPath(); c.ellipse(x, y + 5, 3.3, 4.6, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255, 255, 255, .7)'; c.beginPath(); c.arc(x - 0.8, y + 4, 1.2, 0, TAU); c.fill();
        bulbs.push({ x, y: y + 5, ph: (x * 0.013 + y * 0.021) % TAU });
      }
    };
    wirePath([-10, 30], [150, 118], [322, 64]);
    wirePath([322, 64], [600, 128], [924, 66]);
    wirePath([924, 66], [1120, 112], [1290, 34]);

    // тёплый воздух и боке у окна
    const dr = seeded(88);
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 14; i++) {
      const x = 440 + dr() * 420, y = 180 + dr() * 270, r = 6 + dr() * 22;
      c.fillStyle = rg(c, x, y, 0, r, [[0, 'rgba(255, 190, 140, .12)'], [1, 'rgba(255, 180, 120, 0)']]);
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* ---------- Динамика: снег, звёзды, огоньки ---------- */
  function makeSnow() {
    const R = seeded(5150);
    snow = [];
    for (let i = 0; i < 64; i++) {
      snow.push({ x: 456 + R() * 368, y: 104 + R() * 298, r: 0.8 + R() * 1.7, vy: 16 + R() * 26, vx: -6 - R() * 9, ph: R() * TAU, a: 0.35 + R() * 0.55 });
    }
  }

  function drawDynamic(c, time, dt, opts) {
    if (!bgCanvas) return;
    // мерцание звёзд и падающий снег внутри окна (не заходя на занавески)
    c.save();
    windowOpenClip(c);
    // звёзды-искры
    for (let i = 0; i < twinkles.length; i++) {
      const s = twinkles[i];
      const k = 0.35 + 0.65 * Math.abs(Math.sin(time * s.sp + s.ph));
      c.globalAlpha = k * 0.85; c.fillStyle = '#fff0d8';
      const q = s.s * (0.6 + k * 0.5);
      c.beginPath(); c.moveTo(s.x, s.y - q); c.quadraticCurveTo(s.x, s.y, s.x + q, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y + q); c.quadraticCurveTo(s.x, s.y, s.x - q, s.y); c.quadraticCurveTo(s.x, s.y, s.x, s.y - q); c.fill();
    }
    c.globalAlpha = 1;
    if (!opts || !opts.noSnow) {
      for (let i = 0; i < snow.length; i++) {
        const f = snow[i];
        f.y += f.vy * dt; f.x += (f.vx + Math.sin(time * 0.9 + f.ph) * 7) * dt;
        if (f.y > 404) { f.y = 102; f.x = 460 + Math.random() * 360; }
        if (f.x < 452) f.x = 828;
        if (f.x > 830) f.x = 456;
        c.globalAlpha = f.a; c.fillStyle = '#fff2ef';
        c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
    c.restore();
    // переплёты поверх снега, но только в открытой части окна — за шторами их не видно
    c.save();
    windowOpenClip(c);
    drawWindowBars(c, false);
    c.restore();

    // тёплые огоньки гирлянды
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      const k = 0.55 + 0.45 * Math.sin(time * 1.4 + b.ph);
      const r = 11 + k * 5;
      c.fillStyle = rg(c, b.x, b.y, 0, r, [[0, `rgba(255, 206, 130, ${0.26 + k * 0.2})`], [0.5, 'rgba(255, 180, 110, .08)'], [1, 'rgba(255, 170, 100, 0)']]);
      c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill();
    }
    // дыхание торшера
    const lp = 0.56 + 0.08 * Math.sin(time * 0.9);
    c.fillStyle = rg(c, 392, 192, 10, 150, [[0, `rgba(255, 200, 125, ${lp * 0.24})`], [0.5, 'rgba(255, 170, 100, .05)'], [1, 'rgba(255, 160, 90, 0)']]);
    c.beginPath(); c.arc(392, 192, 150, 0, TAU); c.fill();
    c.restore();
  }

  makeSnow();

  window.Backdrop = {
    W, H, WIN,
    get scale() { return bgScale; },
    get ready() { return !!bgCanvas; },
    build(scale) { if (bgScale !== scale || !bgCanvas) build(scale); },
    draw(ctx, time, dt, opts) {
      if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, W, H);
      drawDynamic(ctx, time, dt, opts);
    },
    makeSnow
  };
})();
