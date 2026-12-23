/* ============ Он: чёрная одежда, чёрные волосы, голубые глаза, чёрные очки ============ */
(function () {
  'use strict';
  const A = window.Art;
  const { TAU, rr, lg } = A;
  const lerp = A.lerp;

  function drawGuyShadow(c, p) {
    c.save();
    c.fillStyle = 'rgba(8, 4, 12, .4)';
    c.beginPath(); c.ellipse(p.x, p.y + 4, 35 * p.scale, 8.6 * p.scale, 0, 0, TAU); c.fill();
    c.restore();
  }

  function leg(c, hipX, swing, far) {
    c.save();
    c.translate(hipX, -103);
    c.rotate(swing);
    // штаны
    c.fillStyle = far ? '#101019' : lg(c, -8, 0, 8, 0, [[0, '#161620'], [0.5, '#252534'], [1, '#0f0f17']]);
    c.beginPath();
    c.moveTo(-6.8, 0); c.lineTo(6.8, 0); c.lineTo(6, 76);
    c.quadraticCurveTo(6.8, 83, 4.6, 84); c.lineTo(-4.6, 84);
    c.quadraticCurveTo(-6.8, 83, -6, 76); c.closePath(); c.fill();
    c.strokeStyle = far ? 'rgba(85, 88, 120, .2)' : 'rgba(120, 124, 165, .3)'; c.lineWidth = 1.25; c.lineCap = 'round';
    c.beginPath(); c.moveTo(3.3, 7); c.lineTo(2.5, 71); c.stroke();
    // складка у колена
    c.strokeStyle = 'rgba(5, 5, 10, .45)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-5, 42); c.quadraticCurveTo(0, 45, 5.5, 41.5); c.stroke();
    // ботинок
    c.fillStyle = lg(c, -9, 86, 17, 102, [[0, '#22222f'], [0.45, '#12121a'], [1, '#08080d']]);
    c.beginPath();
    c.moveTo(-7.4, 77); c.lineTo(7.4, 77); c.lineTo(8, 88);
    c.quadraticCurveTo(15, 90, 18, 96); c.quadraticCurveTo(19.5, 101, 14, 102.4);
    c.lineTo(-8.4, 102.4); c.quadraticCurveTo(-10.8, 101, -10, 97); c.closePath(); c.fill();
    // подошва
    c.fillStyle = '#34333f'; rr(c, -9.8, 100, 27.6, 3.2, 1.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.08)'; rr(c, -8.2, 100.4, 24.4, 1, 0.5); c.fill();
    // шнуровка
    c.strokeStyle = 'rgba(168, 170, 198, .58)'; c.lineWidth = 1.15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(4, 84.5); c.lineTo(8.8, 86.5); c.moveTo(5, 88); c.lineTo(10.2, 91); c.stroke();
    // блик на носке
    c.strokeStyle = 'rgba(255, 255, 255, .14)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(9.5, 93); c.quadraticCurveTo(13.6, 95, 15, 98); c.stroke();
    c.restore();
  }

  function hand(c, x, y, ang, far, fingers) {
    c.save();
    c.translate(x, y); c.rotate(ang);
    c.fillStyle = far ? '#e7cbc0' : '#f8e1d6';
    c.beginPath(); c.ellipse(1.8, 0, 4.9, 3.7, 0, 0, TAU); c.fill();
    // большой палец
    c.beginPath(); c.ellipse(0.4, -3.2, 2.5, 1.75, -0.45, 0, TAU); c.fill();
    if (fingers) {
      c.strokeStyle = 'rgba(160, 110, 100, .4)'; c.lineWidth = 0.85; c.lineCap = 'round';
      c.beginPath(); c.moveTo(4, -2); c.lineTo(6, -2.4); c.moveTo(4.4, 0.2); c.lineTo(6.5, 0.2); c.moveTo(4, 2.2); c.lineTo(5.6, 2.5); c.stroke();
    }
    c.fillStyle = 'rgba(255, 255, 255, .28)'; c.beginPath(); c.ellipse(1.2, -1.2, 1.8, 0.9, -0.3, 0, TAU); c.fill();
    c.restore();
  }

  function arm(c, shoulder, elbow, handPt, near, fingers, handAng) {
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = near ? '#171721' : '#0d0d15'; c.lineWidth = near ? 9.4 : 8.8;
    c.beginPath(); c.moveTo(shoulder[0], shoulder[1]); c.quadraticCurveTo(elbow[0], elbow[1], handPt[0], handPt[1]); c.stroke();
    // блик на рукаве
    c.strokeStyle = near ? 'rgba(110, 116, 165, .28)' : 'rgba(85, 90, 128, .16)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(shoulder[0] - 2.2, shoulder[1] + 3); c.quadraticCurveTo(elbow[0] - 2.4, elbow[1], lerp(elbow[0], handPt[0], 0.35) - 2, lerp(elbow[1], handPt[1], 0.35)); c.stroke();
    // складка
    c.strokeStyle = 'rgba(5, 5, 10, .5)'; c.lineWidth = 1.3;
    const kx = lerp(shoulder[0], elbow[0], 0.55), ky = lerp(shoulder[1], elbow[1], 0.55);
    c.beginPath(); c.moveTo(kx - 4, ky + 2); c.quadraticCurveTo(kx, ky + 4, kx + 4, ky + 1); c.stroke();
    // манжета
    const dx = handPt[0] - elbow[0], dy = handPt[1] - elbow[1], dl = Math.hypot(dx, dy) || 1;
    const ux = dx / dl, uy = dy / dl;
    const cx = handPt[0] - ux * 5.6, cy = handPt[1] - uy * 5.6;
    c.strokeStyle = near ? '#2a2a3a' : '#1c1c28'; c.lineWidth = 10.6; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(cx - ux * 1.6, cy - uy * 1.6); c.lineTo(cx + ux * 1.6, cy + uy * 1.6); c.stroke();
    c.strokeStyle = 'rgba(150, 155, 200, .25)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(cx - uy * 4.7 - ux * 1.6, cy + ux * 4.7 - uy * 1.6); c.lineTo(cx - uy * 4.7 + ux * 1.6, cy + ux * 4.7 + uy * 1.6); c.stroke();
    const ang = handAng != null ? handAng : Math.atan2(dy, dx);
    hand(c, handPt[0], handPt[1], ang, !near, fingers);
    c.restore();
  }

  function torso(c, time) {
    c.save();
    // стройный силуэт: покатые плечи, чуть зауженная талия
    const body = new Path2D();
    body.moveTo(-18.5, -170);
    body.bezierCurveTo(-22.4, -165, -22.8, -151, -20.8, -135);
    body.bezierCurveTo(-19.4, -119, -18.8, -104, -18, -92);
    body.quadraticCurveTo(-17.4, -85.6, -12, -85);
    body.lineTo(12.6, -85);
    body.quadraticCurveTo(18, -85.6, 18.6, -92);
    body.bezierCurveTo(19.4, -104, 19.8, -119, 21, -135);
    body.bezierCurveTo(23, -150, 22.8, -164, 19, -170);
    body.quadraticCurveTo(0.5, -177.5, -18.5, -170);
    body.closePath();
    c.fillStyle = lg(c, -24, 0, 24, 0, [[0, '#0b0b12'], [0.3, '#171722'], [0.62, '#1f1f2d'], [0.85, '#14141d'], [1, '#0a0a10']]);
    c.fill(body);
    c.strokeStyle = 'rgba(2, 2, 6, .6)'; c.lineWidth = 1.2; c.stroke(body);

    c.save(); c.clip(body);
    // мягкие блики ткани
    c.strokeStyle = 'rgba(126, 134, 184, .24)'; c.lineWidth = 3.0; c.lineCap = 'round';
    c.beginPath(); c.moveTo(16.2, -162); c.quadraticCurveTo(20.2, -145, 17.8, -121); c.stroke();
    c.strokeStyle = 'rgba(126, 134, 184, .12)'; c.lineWidth = 1.9;
    c.beginPath(); c.moveTo(-15.4, -158); c.quadraticCurveTo(-18.6, -142, -16.8, -118); c.stroke();
    // складки у талии
    c.strokeStyle = 'rgba(4, 4, 9, .5)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-19, -113); c.quadraticCurveTo(-13, -107, -10.6, -101); c.stroke();
    c.beginPath(); c.moveTo(19.6, -115); c.quadraticCurveTo(14.4, -109, 12, -102); c.stroke();
    // нижняя резинка
    c.fillStyle = 'rgba(4, 4, 9, .55)'; c.fillRect(-22, -93.5, 46, 9.5);
    c.strokeStyle = 'rgba(132, 138, 180, .22)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-20, -93.5); c.lineTo(20, -93.5); c.stroke();
    c.restore();

    // молния
    c.strokeStyle = '#3d4154'; c.lineWidth = 3.8; c.beginPath(); c.moveTo(2, -168); c.lineTo(2, -89); c.stroke();
    c.strokeStyle = '#a7adc2'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(2, -167); c.lineTo(2, -89.5); c.stroke();
    c.strokeStyle = '#565b73'; c.lineWidth = 1; c.setLineDash([2, 2.2]);
    c.beginPath(); c.moveTo(2, -164); c.lineTo(2, -90); c.stroke(); c.setLineDash([]);
    // бегунок
    c.fillStyle = '#cdd2e2'; rr(c, -0.6, -96, 5.2, 8, 2); c.fill();
    c.fillStyle = '#7f869f'; rr(c, 0.9, -94, 2, 4.4, 1); c.fill();
    c.strokeStyle = '#b9bfd4'; c.lineWidth = 1.4; c.beginPath(); c.arc(2, -87, 2.6, 0, TAU); c.stroke();

    // клапаны карманов
    const pocket = (x, y, w, h, near) => {
      c.save();
      c.fillStyle = near ? '#14141e' : '#0e0e16'; c.strokeStyle = 'rgba(92, 98, 136, .38)'; c.lineWidth = 1;
      rr(c, x, y, w, h, 3); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(0, 0, 0, .5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 1, y + h + 1.5); c.lineTo(x + w - 1, y + h + 1.5); c.stroke();
      c.fillStyle = '#0b0b12'; rr(c, x + w / 2 - 2.1, y + h - 1.6, 4.2, 3.8, 1.5); c.fill();
      c.fillStyle = 'rgba(170, 178, 210, .65)'; c.beginPath(); c.arc(x + w / 2, y + h + 0.2, 1, 0, TAU); c.fill();
      c.restore();
    };
    pocket(-16.8, -119, 14.6, 11, false);
    pocket(4.6, -120, 15, 11.5, true);
    pocket(7.8, -148.5, 11.6, 6.6, true);

    // вертикальный шов по боку
    c.strokeStyle = 'rgba(4, 4, 9, .55)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(-15.6, -157); c.quadraticCurveTo(-18.6, -131, -17.6, -95); c.stroke();
    c.strokeStyle = 'rgba(126, 134, 184, .16)'; c.lineWidth = 0.95;
    c.beginPath(); c.moveTo(-14.5, -157); c.quadraticCurveTo(-17.4, -131, -16.5, -95); c.stroke();

    // аккуратный воротник-стойка (без меха)
    c.fillStyle = lg(c, -15, -178, 16, -158, [[0, '#262636'], [1, '#12121b']]);
    c.beginPath();
    c.moveTo(-14.6, -171.5);
    c.quadraticCurveTo(0.8, -178, 15.6, -171.5);
    c.lineTo(12.2, -158.5);
    c.quadraticCurveTo(1, -164.5, -10.6, -159);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(124, 132, 180, .34)'; c.lineWidth = 1.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-13.4, -171); c.quadraticCurveTo(0.8, -177, 14.4, -171); c.stroke();
    c.strokeStyle = 'rgba(4, 4, 9, .55)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(2, -175.5); c.lineTo(2, -163.5); c.stroke();

    c.restore();
  }

  // o = { eyes, mouth, blush, hdx, hdy, tilt, time }
  function head(c, o) {
    c.save();
    c.translate(1.3 + o.hdx, -186 + o.hdy);
    c.rotate(o.tilt || 0);

    // задние пряди (непослушные, до шеи)
    c.fillStyle = lg(c, 0, -26, 0, 22, [[0, '#1c1c2e'], [0.6, '#0d0d17'], [1, '#07070d']]);
    c.beginPath();
    c.moveTo(-18, -4);
    c.bezierCurveTo(-24, -14, -18, -26, -4, -27);
    c.bezierCurveTo(10, -28, 22, -21, 23, -9);
    c.bezierCurveTo(24, -2, 24, 5, 28, 11);
    c.bezierCurveTo(22, 9, 20, 6, 19, 2);
    c.bezierCurveTo(19, 10, 21, 16, 24, 21);
    c.bezierCurveTo(17, 17, 15, 10, 14, 4);
    c.lineTo(-15, 4);
    c.bezierCurveTo(-16, 10, -18, 15, -22, 19);
    c.bezierCurveTo(-21, 10, -21, 4, -19, 0);
    c.closePath(); c.fill();

    // ухо
    c.fillStyle = '#e6c7bc'; c.beginPath(); c.ellipse(-13.4, 3.2, 3.1, 4.8, -0.1, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(165, 110, 105, .45)'; c.lineWidth = 0.9; c.beginPath(); c.arc(-13.2, 3.2, 2.1, -1.1, 1.2); c.stroke();

    // лицо
    c.fillStyle = lg(c, -12, -14, 14, 18, [[0, '#fce9e1'], [0.5, '#f6ded5'], [1, '#e8c8be']]);
    c.beginPath();
    c.moveTo(-12.6, -5);
    c.bezierCurveTo(-14, 6, -11.4, 14.6, -4.4, 18.8);
    c.bezierCurveTo(-0.4, 21, 6.4, 20.2, 11.2, 15.6);
    c.bezierCurveTo(15.6, 10.8, 17.4, 3, 16.8, -5.8);
    c.bezierCurveTo(16.2, -15, 9, -20.4, 0.4, -20.4);
    c.bezierCurveTo(-8, -20.4, -12.6, -13.4, -12.6, -5);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(168, 112, 108, .3)'; c.lineWidth = 0.9; c.stroke();
    // лёгкая тень у линии челюсти
    c.fillStyle = 'rgba(206, 150, 142, .22)'; c.beginPath(); c.ellipse(3.6, 18.6, 7.5, 2.4, 0.05, 0, TAU); c.fill();

    // румянец
    const bl = 0.06 + o.blush;
    const bc = (x, y, rx, ry) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, `rgba(248, 128, 134, ${bl})`); g.addColorStop(1, 'rgba(248, 128, 134, 0)');
      c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
    };
    bc(-6, 8.8, 6.2, 3.5); bc(12, 8.2, 5.8, 3.2);

    // глаза (за очками)
    const eye = (cx, cy, flip, state) => {
      c.save(); c.translate(cx, cy);
      if (state === 'closed' || state === 'happy') {
        c.strokeStyle = '#1a1119'; c.lineWidth = 1.6; c.lineCap = 'round';
        c.beginPath();
        if (state === 'happy') { c.moveTo(-3.9, 1.2); c.quadraticCurveTo(0, -2.5, 3.9, 1.2); }
        else { c.moveTo(-3.9, 0.2); c.quadraticCurveTo(0, 2.9, 3.9, 0.1); }
        c.stroke();
      } else {
        c.fillStyle = '#fbf6f3'; c.beginPath(); c.ellipse(0, 0.1, 4.1, 2.65, 0, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.ellipse(0, 0.1, 4.1, 2.65, 0, 0, TAU); c.clip();
        const iris = c.createRadialGradient(0.4, 0.5, 0.2, 0.4, 0.2, 2.6);
        iris.addColorStop(0, '#9bd9ff'); iris.addColorStop(0.42, '#4fa7ee'); iris.addColorStop(0.8, '#2b73bd'); iris.addColorStop(1, '#1d4e89');
        c.fillStyle = iris; c.beginPath(); c.arc(0.4, 0.15, 2.42, 0, TAU); c.fill();
        c.fillStyle = 'rgba(14, 34, 65, .6)'; c.beginPath(); c.ellipse(0.4, 0.15, 2.4, 2.4, 0, Math.PI, TAU); c.fill();
        c.fillStyle = '#0c1b2f'; c.beginPath(); c.arc(0.4, 0.2, 1.05, 0, TAU); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-0.55, -0.65, 0.82, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.72)'; c.beginPath(); c.arc(1.3, 0.95, 0.4, 0, TAU); c.fill();
        c.restore();
        c.strokeStyle = '#181119'; c.lineWidth = 1.65; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(-4.3, -0.1); c.quadraticCurveTo(-1, -3.2, 4.1, -0.2); c.stroke();
        c.strokeStyle = 'rgba(115, 70, 82, .42)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-2.8, 2.55); c.quadraticCurveTo(0.3, 3.2, 3.2, 2.3); c.stroke();
      }
      c.restore();
    };
    eye(-4.9, 0.4, -1, o.eyes);
    eye(8.7, 0.4, 1, o.eyes);

    // брови (видны сквозь чёлку)
    c.strokeStyle = 'rgba(22, 17, 26, .8)'; c.lineWidth = 1.7; c.lineCap = 'round';
    const by = o.eyes === 'happy' ? -4.3 : -3.9;
    c.beginPath(); c.moveTo(-9.2, by + 0.4); c.quadraticCurveTo(-5.4, by - 1.5, -1.8, by + 0.2); c.stroke();
    c.beginPath(); c.moveTo(5.4, by + 0.1); c.quadraticCurveTo(9, by - 1.4, 12.4, by + 0.5); c.stroke();

    // нос
    c.strokeStyle = 'rgba(164, 106, 100, .58)'; c.lineWidth = 1.1; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(3.7, 5.4); c.quadraticCurveTo(5.3, 8.6, 2.7, 9.7); c.stroke();
    c.fillStyle = 'rgba(180, 120, 112, .38)'; c.beginPath(); c.ellipse(1.8, 9.9, 1.15, 0.65, 0.2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255, 255, 255, .42)'; c.beginPath(); c.ellipse(3.2, 5.8, 0.9, 1.5, 0.1, 0, TAU); c.fill();

    // рот
    c.save(); c.translate(3.0, 13.1);
    if (o.mouth === 'kiss') {
      c.fillStyle = '#c26776'; c.beginPath(); c.ellipse(0.2, 0.4, 2.25, 1.85, 0, 0, TAU); c.fill();
      c.fillStyle = '#e59aa2'; c.beginPath(); c.ellipse(0.2, 0.85, 1.3, 0.78, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(-0.5, -0.1, 0.45, 0, TAU); c.fill();
    } else if (o.mouth === 'happy') {
      c.strokeStyle = '#a85662'; c.lineWidth = 1.55; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-3.2, -0.4); c.quadraticCurveTo(0.2, 3.6, 3.6, -0.5); c.stroke();
      c.fillStyle = 'rgba(206, 112, 120, .5)'; c.beginPath(); c.ellipse(0.2, 0.9, 1.5, 0.6, 0, 0, TAU); c.fill();
    } else {
      c.strokeStyle = '#a85964'; c.lineWidth = 1.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-3.0, -0.2); c.quadraticCurveTo(0.2, 2.3, 3.5, -0.35); c.stroke();
      c.fillStyle = 'rgba(210, 125, 132, .4)'; c.beginPath(); c.ellipse(0, 1.05, 1.45, 0.52, 0, 0, TAU); c.fill();
    }
    c.restore();

    // шапка волос
    c.fillStyle = lg(c, -19, -25, 19, 4, [[0, '#242438'], [0.42, '#13131f'], [1, '#08080f']]);
    c.beginPath();
    c.moveTo(-19.5, 0.5);
    c.bezierCurveTo(-23, -11, -17.5, -24, -2.5, -26.5);
    c.bezierCurveTo(11.5, -28.4, 22.5, -20.4, 22.2, -6.8);
    c.bezierCurveTo(22.1, -2, 20.4, 2.2, 18.2, 3.8);
    c.bezierCurveTo(13.4, -6, 7, -13.2, 1.2, -18.2);
    c.bezierCurveTo(-5, -13, -12.2, -7, -15.2, -1);
    c.bezierCurveTo(-16.4, 2.8, -18.4, 3.6, -19.5, 0.5);
    c.closePath(); c.fill();

    // небрежная чёлка: несколько длинных прядей
    const bang = (pts) => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      c.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
      c.bezierCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1], pts[6][0], pts[6][1]);
      c.bezierCurveTo(pts[7][0], pts[7][1], pts[8][0], pts[8][1], pts[9][0], pts[9][1]);
      c.closePath(); c.fill();
    };
    c.fillStyle = lg(c, -20, -24, 22, 3, [[0, '#28283e'], [0.45, '#151522'], [1, '#0a0a13']]);
    // левая длинная прядь
    bang([[1, -22], [-7, -22.5], [-16, -16.5], [-20.4, -5.6], [-21.4, -1.6], [-20.6, 2.2], [-19, 5.4], [-16.4, 0.4], [-12.6, -5.4], [-8, -9], [-2.6, -16.2]]);
    // вторая слева, с кончиком у переносицы
    bang([[1, -22], [-3.4, -17], [-7.6, -10], [-8.6, -4.6], [-8.7, -1.6], [-7.8, 1], [-6.4, 3.2], [-4.4, -2.6], [-1.6, -9.4], [0.8, -16.4], [2.2, -21.6]]);
    // центральная прядь
    bang([[2, -22], [3.2, -15.6], [4, -9], [3.4, -3.6], [3, -1], [2.8, 1.4], [2.3, 3.2], [5.2, -2.6], [6.8, -9.4], [6.4, -16.2], [4.2, -21.8]]);
    // правая прядь
    bang([[2.6, -22], [9.6, -22], [17.6, -16.8], [21.4, -7], [22.4, -3], [22, 1.6], [20.8, 5.2], [18.4, -0.6], [14.6, -5.8], [10.6, -8], [6, -15.6], [3.4, -21.8]]);
    // тонкие выбившиеся пряди
    c.strokeStyle = '#0e0e19'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-18.2, -9.5); c.quadraticCurveTo(-21.4, -2, -20.4, 6.8); c.stroke();
    c.beginPath(); c.moveTo(19.4, -9); c.quadraticCurveTo(23, -1, 22.4, 7.6); c.stroke();
    c.beginPath(); c.moveTo(11, -15.4); c.quadraticCurveTo(15.4, -9, 16.8, -2.2); c.stroke();

    // блики на волосах
    c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(128, 140, 214, .48)'; c.lineWidth = 2.1;
    c.beginPath(); c.moveTo(-9.8, -17.4); c.quadraticCurveTo(-2.2, -23.4, 6, -20.2); c.stroke();
    c.strokeStyle = 'rgba(128, 140, 214, .32)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(9.4, -18); c.quadraticCurveTo(15.8, -14.8, 19.2, -8); c.stroke();
    c.strokeStyle = 'rgba(128, 140, 214, .2)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-12.8, -13.6); c.quadraticCurveTo(-16.4, -9.6, -18.2, -3.8); c.stroke();
    c.restore();

    // очки
    c.save();
    const lens = (x, y, w, h) => {
      c.save();
      rr(c, x, y, w, h, 2.4);
      c.fillStyle = lg(c, x, y, x + w, y + h, [[0, 'rgba(165, 210, 255, .2)'], [0.45, 'rgba(130, 170, 230, .06)'], [1, 'rgba(255, 255, 255, .04)']]);
      c.fill();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(255, 255, 255, .38)'; c.lineWidth = 1.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + w * 0.18, y + h * 0.82); c.lineTo(x + w * 0.52, y + h * 0.12); c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, .2)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x + w * 0.32, y + h * 0.9); c.lineTo(x + w * 0.64, y + h * 0.22); c.stroke();
      c.restore();
      c.restore();
    };
    lens(-11.5, -4.6, 12.8, 9.4);
    lens(2.4, -4.6, 12.8, 9.4);
    // оправа
    c.strokeStyle = '#09090e'; c.lineWidth = 1.5; c.lineJoin = 'round';
    rr(c, -11.5, -4.6, 12.8, 9.4, 2.4); c.stroke();
    rr(c, 2.4, -4.6, 12.8, 9.4, 2.4); c.stroke();
    c.lineWidth = 1.35; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1.3, -1.1); c.quadraticCurveTo(1.9, -2.3, 2.4, -1.1); c.stroke();
    c.beginPath(); c.moveTo(-11.5, -1.4); c.lineTo(-14.2, -1.9); c.stroke();
    c.beginPath(); c.moveTo(15.2, -1.4); c.lineTo(17.4, -2); c.stroke();
    // тонкий светлый кант сверху — как блик на стекле
    c.strokeStyle = 'rgba(255, 255, 255, .22)'; c.lineWidth = 0.55;
    c.beginPath(); c.moveTo(-9.8, -3.8); c.lineTo(0.4, -3.8); c.moveTo(4, -3.8); c.lineTo(14, -3.8); c.stroke();
    c.restore();

    c.restore();
  }

  function drawGuy(c, p, pose, time) {
    const mode = pose.mode || 'idle';
    const k = pose.k == null ? 0 : pose.k;
    const walking = mode === 'walk' && p.moving;
    const sw = walking ? Math.sin(p.walk) : 0;
    const bob = walking ? -Math.abs(Math.cos(p.walk)) * 2.3 : Math.sin(time * 1.7 + 1) * 0.9;
    const sway = Math.sin(time * 1.35 + 0.5) * 0.8;

    let hdx = 0, hdy = 0, tilt = 0;
    if (mode === 'hug') { hdx = 4.2 * k; hdy = 5.2 * k + Math.sin(time * 1.8) * 0.4 * k; tilt = 0.085 * k; }
    else if (mode === 'kiss') { hdx = 9.5 * k; hdy = 4 * k + Math.sin(time * 1.8) * 0.25 * k; tilt = 0.11 * k; }
    else if (mode === 'gift') { hdx = 1.2 * k; hdy = 1.6 * k; tilt = 0.025 * k; }
    else if (mode === 'compliment') { hdx = 0.6 * k; hdy = -0.4 * k; tilt = -0.012 * k; }

    let eyes = pose.blink ? 'closed' : 'open';
    if (mode === 'kiss' || (mode === 'hug' && k > 0.45)) eyes = 'closed';
    else if ((mode === 'gift' || mode === 'compliment') && k > 0.5) eyes = pose.blink ? 'closed' : 'happy';
    let mouth = 'smile';
    if (mode === 'kiss') mouth = 'kiss';
    else if ((mode === 'gift' || mode === 'compliment') && k > 0.5) mouth = 'happy';
    let blush = 0.03;
    if (mode === 'kiss') blush += 0.24 * k; else if (mode === 'hug') blush += 0.16 * k; else if (mode === 'gift' || mode === 'compliment') blush += 0.1 * k;

    // Цели для рук
    const breathe = Math.sin(time * 1.7 + 1) * 1.1;
    const nearIdle = [21 + sw * 6, -103 - Math.abs(sw) * 2 + breathe];
    const farIdle = [-23.5 - sw * 6.5, -98 - Math.abs(sw) * 1.6 + Math.sin(time * 1.7 + 1.7) * 1.1];
    const nearT = {
      hug: [40.5, -135.5 + Math.sin(time * 1.8) * 0.5],
      // в поцелуе руки бережно лежат на её спине и талии, а не у головы
      kiss: [40.5, -131 + Math.sin(time * 1.8) * 0.5],
      gift: [40.5, -124.5 + Math.sin(time * 3.2) * 0.7],
      compliment: [10.2, -141.5]
    }[mode] || nearIdle;
    const farT = { hug: [16, -112], kiss: [16, -112], gift: farIdle, compliment: [-21, -105] }[mode] || farIdle;
    const nearE = { hug: [31.5, -149], kiss: [30.5, -149], gift: [29, -139], compliment: [23.5, -134.5] }[mode] || [25.5 + sw * 2.5, -132];
    const farE = { hug: [22, -136], kiss: [22.5, -135], gift: [-25 - sw * 2.5, -131], compliment: [-25, -131] }[mode] || [-25 - sw * 2.5, -131];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const nearHand = mix(nearIdle, nearT, k);
    const farHand = mix(farIdle, farT, k);
    const nearEl = mix([25.5 + sw * 2.5, -132], nearE, k);
    const farEl = mix([-25 - sw * 2.5, -131], farE, k);
    const nearFingers = mode === 'hug' || mode === 'kiss';
    // угол кисти: в объятиях и поцелуе — бережный обнимающий жест за спиной
    let nearAng = null;
    if ((mode === 'hug' || mode === 'kiss') && k > 0.2) nearAng = Math.atan2(-0.2, 1) * k + Math.atan2(nearHand[1] - nearEl[1], nearHand[0] - nearEl[0]) * (1 - k) + 0.5 * k;

    c.save();
    c.translate(p.x, p.y);
    c.scale(p.dir * p.scale, p.scale);
    c.translate(0, bob * 0.5 + (walking ? Math.abs(sw) * 0.6 : 0));

    // ноги
    leg(c, -7.4, sw * 0.15, true);
    leg(c, 7.4, -sw * 0.15, false);

    // дальняя рука
    arm(c, [-19, -159], farEl, farHand, false, false);

    // шея
    c.fillStyle = '#e7c9bf'; rr(c, -5.4, -179, 10.8, 16, 4); c.fill();
    c.fillStyle = 'rgba(146, 92, 92, .28)'; rr(c, -5.4, -171, 10.8, 5, 2.5); c.fill();

    // куртка
    torso(c, time);

    // голова
    head(c, { eyes, mouth, blush, hdx, hdy, tilt, time });

    // ближняя рука поверх всего
    arm(c, [19.6, -159], nearEl, nearHand, true, nearFingers, nearAng);
    // манжета-резинка у запястья ближней руки (скрывает стык)
    c.restore();
  }

  function guyAnchor(p, pose) {
    const k = pose && pose.k ? pose.k : 0, mode = pose && pose.mode;
    let hdx = 0, hdy = 0;
    if (mode === 'hug') { hdx = 4.2 * k; hdy = 5.2 * k; }
    else if (mode === 'kiss') { hdx = 9.5 * k; hdy = 4 * k; }
    else if (mode === 'gift') { hdx = 1.2 * k; hdy = 1.6 * k; }
    const x = p.x + (1.3 + hdx + 4) * p.dir * p.scale;
    const y = p.y - (186 - hdy + 32) * p.scale - 10;
    return { x: A.clamp(x, 26, 1254), y };
  }

  window.Guy = { draw: drawGuy, drawShadow: drawGuyShadow, anchor: guyAnchor };
})();
