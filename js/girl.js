/* ============ Она: хрупкая, милая, белое платье, чёрные волосы, зелёные глаза ============ */
(function () {
  'use strict';
  const A = window.Art;
  const { TAU, rr, lg } = A;

  function drawGirlShadow(c, g, lift) {
    const l = lift || 0;
    c.save();
    c.fillStyle = `rgba(8, 4, 12, ${0.36 - l * 0.07})`;
    c.beginPath(); c.ellipse(g.x, g.y + 4, (35 - l * 4) * g.scale, 8.4 * g.scale, 0, 0, TAU); c.fill();
    c.restore();
  }

  function backHair(c, dx, dy, sway) {
    c.save();
    c.translate(dx * 0.7, -159.5 + dy * 0.45);
    const p = new Path2D();
    p.moveTo(0, -25);
    p.bezierCurveTo(-15, -26, -25, -18, -26, -4);
    p.bezierCurveTo(-29, 10, -25, 24, -24, 38);
    p.bezierCurveTo(-27, 50, -21, 62, -31 + sway * 0.72, 85);
    p.bezierCurveTo(-20 + sway * 0.4, 77, -16, 65, -15, 52);
    p.bezierCurveTo(-14, 62, -12, 69, -8, 76);
    p.lineTo(-8, 46); p.lineTo(8, 46);
    p.bezierCurveTo(8, 60, 11, 69, 16 + sway * 0.3, 78);
    p.bezierCurveTo(18, 62, 20, 51, 18, 38);
    p.bezierCurveTo(18, 24, 21, 10, 19, -4);
    p.bezierCurveTo(17, -18, 10, -25, 0, -25);
    p.closePath();
    c.fillStyle = lg(c, 0, -25, 0, 86, [[0, '#24243a'], [0.42, '#141420'], [1, '#08080f']]);
    c.fill(p);
    c.save(); c.clip(p); c.lineCap = 'round';
    c.strokeStyle = 'rgba(116, 126, 194, .34)'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(-9, -18); c.bezierCurveTo(-18, -6, -21, 16, -20, 38); c.bezierCurveTo(-20, 48, -23, 58, -25 + sway * 0.5, 71); c.stroke();
    c.strokeStyle = 'rgba(116, 126, 194, .22)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(10, -19); c.bezierCurveTo(17, -5, 17, 18, 15, 40); c.bezierCurveTo(14, 51, 16, 61, 15 + sway * 0.25, 71); c.stroke();
    c.strokeStyle = 'rgba(86, 96, 160, .26)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(-15, 48); c.bezierCurveTo(-19, 58, -20, 68, -24 + sway * 0.5, 80); c.stroke();
    c.beginPath(); c.moveTo(12, 48); c.bezierCurveTo(14, 58, 14, 66, 16 + sway * 0.2, 74); c.stroke();
    c.restore();
    c.restore();
  }

  function leg(c, x, far, tip) {
    tip = tip || 0; // подъём на цыпочках (в локальных пикселях): пятка вверх, носок на полу
    const f = tip / 9.6;
    const arx = x - 0.1 + (far ? -0.5 : 0.6);
    const ankX = arx + tip * 0.3;
    const ankY = -12 + tip * 0.8;
    c.save();
    c.lineCap = 'round';
    c.strokeStyle = far ? '#ebd0c9' : '#f8e1da'; c.lineWidth = 5.6;
    c.beginPath(); c.moveTo(x, -67); c.quadraticCurveTo(x - 0.5, -42 - tip * 0.12, ankX, ankY); c.stroke();
    // носочек
    c.strokeStyle = far ? '#eedfe3' : '#fffaf7'; c.lineWidth = 5.9;
    c.beginPath(); c.moveTo(ankX, ankY - 7); c.lineTo(ankX, ankY + 1); c.stroke();
    // туфелька: носок остаётся на полу, пятка приподнимается
    c.translate(x + (far ? -1.1 : 0.7), -4.4 + tip);
    c.translate(10.4, 2.1); c.rotate((far ? 0.08 : -0.02) + 0.46 * f); c.translate(-10.4, -2.1);
    c.fillStyle = far ? '#eadadd' : '#fffaf7';
    c.strokeStyle = 'rgba(168, 138, 154, .65)'; c.lineWidth = 0.9;
    c.beginPath(); c.moveTo(-6, 1.4); c.quadraticCurveTo(-7.2, -4.6, -2.4, -4.9); c.quadraticCurveTo(2, -5.1, 5, -2.7); c.quadraticCurveTo(9, -1.5, 11.2, 1.6); c.quadraticCurveTo(4, 3.7, -6, 2.3); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(188, 158, 174, .8)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-2.2, -4); c.quadraticCurveTo(1.2, -0.4, 4.6, 0.2); c.stroke();
    c.fillStyle = '#ffd3dd'; c.beginPath(); c.arc(2.5, -2.7, 1.5, 0, TAU); c.fill();
    c.restore();
  }

  function puff(c, x, y, far) {
    c.save();
    c.translate(x, y); c.rotate(far ? 0.22 : -0.12);
    c.fillStyle = far ? '#eee0e5' : lg(c, -9, -8, 9, 8, [[0, '#fffefc'], [1, '#ecdde3']]);
    c.strokeStyle = 'rgba(186, 155, 170, .6)'; c.lineWidth = 0.95;
    c.beginPath(); c.ellipse(0, 0, 10.2, 8.3, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(206, 180, 192, .65)'; c.lineWidth = 1.1;
    c.beginPath(); c.arc(0, 1.8, 8, 0.15, 2.95); c.stroke();
    c.beginPath(); c.moveTo(-3, -6.8); c.quadraticCurveTo(-5.2, -1, -3.6, 3.4); c.stroke();
    c.fillStyle = far ? '#f1e2e6' : '#fff9f6'; rr(c, -7.2, 7.2, 14.4, 3.4, 1.7); c.fill();
    c.strokeStyle = 'rgba(190, 160, 175, .65)'; c.lineWidth = 0.8; rr(c, -7.2, 7.2, 14.4, 3.4, 1.7); c.stroke();
    c.restore();
  }

  function arm(c, shoulder, elbow, hand, far) {
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = far ? '#eccfc8' : '#f7dfd8'; c.lineWidth = 5.1;
    c.beginPath(); c.moveTo(shoulder[0], shoulder[1]); c.quadraticCurveTo(elbow[0], elbow[1], hand[0], hand[1]); c.stroke();
    // ладошка
    const ang = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) + Math.PI / 2;
    c.save(); c.translate(hand[0], hand[1]); c.rotate(ang);
    c.fillStyle = far ? '#f0d5cd' : '#fbe6df';
    c.beginPath(); c.ellipse(0, 1.8, 3.1, 4.1, 0, 0, TAU); c.fill();
    c.restore();
    c.restore();
  }

  function bow(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
    c.fillStyle = '#fffbf8'; c.strokeStyle = 'rgba(186, 155, 170, .75)'; c.lineWidth = 0.9;
    // хвостики
    c.beginPath(); c.moveTo(-1.5, 2); c.quadraticCurveTo(-6, 8, -8.5, 13.5); c.quadraticCurveTo(-3.5, 11, -0.5, 4.5); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(1.5, 2); c.quadraticCurveTo(6, 8, 9, 13.5); c.quadraticCurveTo(3.5, 11, 0.5, 4.5); c.closePath(); c.fill(); c.stroke();
    // петли
    c.beginPath(); c.moveTo(0, 1); c.bezierCurveTo(-6, -8, -16, -8, -14, -1); c.bezierCurveTo(-13, 5, -5, 4, 0, 2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 1); c.bezierCurveTo(6, -8, 16, -8, 14, -1); c.bezierCurveTo(13, 5, 5, 4, 0, 2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff3ee'; rr(c, -2.8, -1.8, 5.6, 5.6, 2.4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(-1, -0.2, 1.1, 0, TAU); c.fill();
    c.restore();
  }

  function skirtAndTorso(c, sway, time, k, mode, tip) {
    const ss = sway * 1.15;
    // ножки
    leg(c, -4.4, true, tip);
    leg(c, 5.0, false, tip);

    // нижняя оборка
    c.save();
    for (let i = 0; i < 9; i++) {
      const bx = -33 + i * 8.1 + ss * (i / 8);
      const by = -51.5 + Math.sin(i * 1.15) * 1.2 - (i > 1 && i < 8 ? 2.4 : 0);
      c.fillStyle = i % 2 ? '#f6e9ec' : '#fbf2f3';
      c.beginPath(); c.arc(bx, by, 4.5, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(190, 160, 174, .55)'; c.lineWidth = 0.8;
      c.beginPath(); c.arc(bx, by, 4.5, 0.2, 2.8); c.stroke();
    }
    c.restore();

    // юбка
    c.save();
    const sk = new Path2D();
    sk.moveTo(-10, -103);
    sk.bezierCurveTo(-18, -86, -29, -69, -40 + ss, -55);
    sk.bezierCurveTo(-31 + ss, -48.5, -22 + ss, -52, -15 + ss, -53);
    sk.bezierCurveTo(-7 + ss, -49, 0 + ss, -51.5, 6 + ss, -53.5);
    sk.bezierCurveTo(14 + ss, -49.5, 24 + ss, -51, 35 + ss * 1.25, -56.5);
    sk.bezierCurveTo(25, -70, 14, -88, 10, -103);
    sk.closePath();
    c.fillStyle = lg(c, -38, 0, 38, 0, [[0, '#e4d0d8'], [0.28, '#fdf6f4'], [0.6, '#ffffff'], [1, '#ecd9e0']]);
    c.fill(sk);
    c.strokeStyle = 'rgba(184, 152, 168, .55)'; c.lineWidth = 0.9; c.stroke(sk);
    c.save(); c.clip(sk);
    // складки
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(185, 152, 170, .4)'; c.lineWidth = 1.05;
    c.beginPath(); c.moveTo(-5, -100); c.quadraticCurveTo(-14, -77, -24 + ss * 0.8, -55); c.stroke();
    c.beginPath(); c.moveTo(1.5, -100); c.quadraticCurveTo(0, -77, -1 + ss, -54); c.stroke();
    c.beginPath(); c.moveTo(7, -100); c.quadraticCurveTo(15, -78, 22 + ss * 0.9, -56); c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, .8)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-8, -98); c.quadraticCurveTo(-19, -79, -29 + ss * 0.8, -61); c.stroke();
    // кружевная кайма
    c.strokeStyle = 'rgba(224, 200, 210, .8)'; c.lineWidth = 1.6; c.setLineDash([2.2, 3.4]);
    c.beginPath(); c.moveTo(-39 + ss, -57.5); c.bezierCurveTo(-26 + ss, -52.5, -20 + ss, -55.5, -15 + ss, -56.5); c.bezierCurveTo(-4 + ss, -52.5, 0 + ss, -54.5, 6 + ss, -57); c.bezierCurveTo(16 + ss, -53, 24 + ss, -54.5, 33.5 + ss * 1.25, -59); c.stroke();
    c.setLineDash([]);
    c.restore();
    c.restore();

    // шея
    c.fillStyle = '#f0d1c9'; rr(c, -3.5, -146, 7, 12, 3.2); c.fill();
    c.fillStyle = 'rgba(176, 116, 118, .25)'; rr(c, -3.5, -143, 7, 4.2, 2); c.fill();

    // лиф
    c.save();
    const bod = new Path2D();
    bod.moveTo(-10.5, -102);
    bod.bezierCurveTo(-14, -112, -14.5, -126, -11.5, -135);
    bod.quadraticCurveTo(0, -140, 11.5, -135);
    bod.bezierCurveTo(14.5, -126, 14, -112, 10.5, -102);
    bod.closePath();
    c.fillStyle = lg(c, -13, 0, 14, 0, [[0, '#e5d1d9'], [0.28, '#fffaf7'], [0.68, '#fffefc'], [1, '#ead7de']]);
    c.fill(bod);
    c.strokeStyle = 'rgba(182, 150, 164, .55)'; c.lineWidth = 0.9; c.stroke(bod);
    // рюши-планка
    c.fillStyle = 'rgba(255, 249, 246, .96)'; rr(c, -3.7, -133.5, 7.8, 31, 2.3); c.fill();
    c.strokeStyle = 'rgba(198, 170, 183, .6)'; c.lineWidth = 0.8; rr(c, -3.7, -133.5, 7.8, 31, 2.3); c.stroke();
    c.strokeStyle = 'rgba(204, 178, 190, .62)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-2.1, -131.5); c.quadraticCurveTo(-3.1, -118, -2.1, -104); c.stroke();
    c.beginPath(); c.moveTo(2.3, -131.5); c.quadraticCurveTo(3.3, -118, 2.3, -104); c.stroke();
    // пуговки
    [-124, -116, -108].forEach(y => {
      c.fillStyle = '#e1bd9b'; c.beginPath(); c.arc(0.3, y, 1.65, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 249, 236, .9)'; c.beginPath(); c.arc(-0.25, y - 0.55, 0.6, 0, TAU); c.fill();
    });
    // кружевной воротник
    c.strokeStyle = 'rgba(255, 253, 250, .98)'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10.5, -135.5); c.quadraticCurveTo(-5, -137.8, -1, -132.6); c.quadraticCurveTo(3.5, -137.8, 10.5, -135.5); c.stroke();
    c.strokeStyle = 'rgba(200, 170, 184, .55)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-10.5, -134.2); c.quadraticCurveTo(-5, -136.5, -1, -131.4); c.quadraticCurveTo(3.5, -136.5, 10.5, -134.2); c.stroke();
    // талия — тонкий поясок
    c.strokeStyle = 'rgba(230, 205, 190, .9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10.2, -103.5); c.quadraticCurveTo(0, -101.8, 10.2, -103.5); c.stroke();
    c.restore();
    bow(c, 0.5, -133.2 + Math.sin(time * 2) * 0.25, 0.86, 0.03);
  }

  // Голова: o = { eyes, mouth, blush, hdx, hdy, tilt, shake, sway, time }
  function head(c, o) {
    c.save();
    c.translate(1.2 + o.hdx + (o.shake || 0), -159.5 + o.hdy);
    c.rotate(o.tilt || 0);

    // лицо
    c.fillStyle = lg(c, -13, -10, 13, 15, [[0, '#fff0e8'], [0.55, '#fbe1d8'], [1, '#f2cfc6']]);
    c.beginPath(); c.ellipse(0.6, 0.8, 14.2, 16.6, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(244, 182, 170, .3)'; c.beginPath(); c.ellipse(2, 13.2, 6.2, 2.6, 0, 0, TAU); c.fill();
    // румянец
    const bl = 0.16 + o.blush;
    const blc = (x, y, rx, ry) => {
      const g = c.createRadialGradient(x, y, 0, x, y, rx);
      g.addColorStop(0, `rgba(255, 128, 146, ${bl})`); g.addColorStop(1, 'rgba(255, 128, 146, 0)');
      c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
    };
    blc(-8.4, 7.3, 5.6, 3.4); blc(10.2, 6.9, 5.2, 3.2);
    if (o.blush > 0.3) {
      c.strokeStyle = `rgba(220, 105, 128, ${Math.min(0.55, (o.blush - 0.3) * 0.8)})`; c.lineWidth = 0.7; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.moveTo(-11 + i * 2.4, 8.6); c.lineTo(-12 + i * 2.4, 6.3); c.stroke();
        c.beginPath(); c.moveTo(8.4 + i * 2.2, 8.2); c.lineTo(7.6 + i * 2.2, 6); c.stroke();
      }
    }

    // глаза
    const eye = (cx, cy, flip, state) => {
      c.save(); c.translate(cx, cy);
      if (state === 'closed' || state === 'happy') {
        c.strokeStyle = '#21141e'; c.lineWidth = 1.55; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        if (state === 'happy') { c.moveTo(-3.9, 1.5); c.quadraticCurveTo(0, -2.8, 3.9, 1.5); }
        else { c.moveTo(-3.9, 0.4); c.quadraticCurveTo(0, 3.5, 3.9, 0.2); }
        c.stroke();
        c.lineWidth = 1.1;
        if (state === 'closed') {
          c.beginPath(); c.moveTo(flip * 3.8, 0.3); c.lineTo(flip * 5.2, 1.5); c.stroke();
          c.beginPath(); c.moveTo(flip * 2.2, 1.9); c.lineTo(flip * 3.2, 3.3); c.stroke();
        }
      } else if (state === 'lookdown') {
        c.strokeStyle = '#2a1922'; c.lineWidth = 1.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-3.8, 0.8); c.quadraticCurveTo(0, 2.6, 3.8, 0.8); c.stroke();
        c.fillStyle = '#3a2730'; c.beginPath(); c.ellipse(0.3, 1.5, 2.2, 1.3, 0, 0, TAU); c.fill();
      } else {
        // белок
        c.fillStyle = '#fffaf7'; c.beginPath(); c.ellipse(0, 0.1, 4.15, 3.0, -0.05 * flip, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.ellipse(0, 0.1, 4.15, 3.0, -0.05 * flip, 0, TAU); c.clip();
        // радужка
        const iris = c.createRadialGradient(0.5, 0.8, 0.3, 0.5, 0.4, 2.9);
        iris.addColorStop(0, '#8ee7a4'); iris.addColorStop(0.42, '#43ad71'); iris.addColorStop(0.78, '#24764e'); iris.addColorStop(1, '#174c38');
        c.fillStyle = iris; c.beginPath(); c.arc(0.55, 0.2, 2.72, 0, TAU); c.fill();
        c.fillStyle = 'rgba(16, 46, 34, .65)'; c.beginPath(); c.ellipse(0.55, 0.2, 2.7, 2.7, 0, Math.PI, TAU); c.fill();
        // зрачок
        c.fillStyle = '#0e231a'; c.beginPath(); c.arc(0.55, 0.25, 1.16, 0, TAU); c.fill();
        // блики
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-0.55, -0.8, 0.92, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(1.45, 1.15, 0.45, 0, TAU); c.fill();
        c.restore();
        // верхнее веко и ресницы
        c.strokeStyle = '#1e121b'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 1.55;
        c.beginPath(); c.moveTo(-4.3, 0.5); c.quadraticCurveTo(-1.2, -3.6, 4.2, 0.2); c.stroke();
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(flip * 4.1, 0.1); c.lineTo(flip * 5.35, -1.05); c.stroke();
        c.beginPath(); c.moveTo(flip * 3.1, -0.8); c.lineTo(flip * 4.0, -2.15); c.stroke();
        // нижнее веко
        c.strokeStyle = 'rgba(130, 84, 95, .42)'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-2.6, 2.8); c.quadraticCurveTo(0.4, 3.6, 3.2, 2.5); c.stroke();
      }
      c.restore();
    };
    const eyeStateL = o.eyes;
    eye(-5.5, 0.8, -1, eyeStateL);
    eye(7.1, 0.8, 1, eyeStateL);
    // брови
    c.strokeStyle = 'rgba(32, 20, 30, .72)'; c.lineWidth = 1.05; c.lineCap = 'round';
    const browY = o.eyes === 'happy' ? -5.6 : -4.9;
    c.beginPath(); c.moveTo(-9.2, browY + 0.5); c.quadraticCurveTo(-5.8, browY - 1.3, -2.3, browY + 0.1); c.stroke();
    c.beginPath(); c.moveTo(4.2, browY + 0.2); c.quadraticCurveTo(7.6, browY - 1.2, 10.8, browY + 0.6); c.stroke();

    // носик
    c.strokeStyle = 'rgba(176, 116, 120, .62)'; c.lineWidth = 0.85; c.lineCap = 'round';
    c.beginPath(); c.moveTo(2.2, 5.2); c.quadraticCurveTo(3.0, 6.1, 1.9, 6.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(1.1, 4.0, 0.9, 0, TAU); c.fill();

    // рот
    c.save(); c.translate(2.5, 9.7);
    if (o.mouth === 'kiss') {
      c.fillStyle = '#d96f88'; c.beginPath(); c.ellipse(0.3, 0.5, 2.15, 1.85, 0, 0, TAU); c.fill();
      c.fillStyle = '#f3a3b3'; c.beginPath(); c.ellipse(0.3, 0.9, 1.3, 0.85, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-0.45, 0.0, 0.5, 0, TAU); c.fill();
    } else if (o.mouth === 'happy') {
      c.fillStyle = '#c9607a'; c.beginPath(); c.moveTo(-2.6, -0.6); c.quadraticCurveTo(0.3, 4.1, 3.4, -0.4); c.quadraticCurveTo(0.3, 0.7, -2.6, -0.6); c.closePath(); c.fill();
      c.fillStyle = '#f4a5b2'; c.beginPath(); c.ellipse(0.4, 1.1, 1.6, 0.85, 0, 0, TAU); c.fill();
      c.strokeStyle = '#b9546f'; c.lineWidth = 1.25; c.beginPath(); c.moveTo(-2.6, -0.6); c.quadraticCurveTo(0.3, 4.1, 3.4, -0.4); c.stroke();
    } else if (o.mouth === 'pout') {
      c.strokeStyle = '#c4667c'; c.lineWidth = 1.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-1.6, 0.7); c.quadraticCurveTo(0.2, -0.6, 2.1, 0.5); c.stroke();
      c.fillStyle = 'rgba(255, 170, 180, .55)'; c.beginPath(); c.ellipse(0.3, 1.6, 1.7, 0.75, 0, 0, TAU); c.fill();
    } else {
      c.strokeStyle = '#c66a80'; c.lineWidth = 1.45; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-2.3, -0.2); c.quadraticCurveTo(0.2, 1.8, 2.9, -0.35); c.stroke();
      c.fillStyle = 'rgba(244, 160, 172, .8)'; c.beginPath(); c.ellipse(0.3, 1.25, 1.35, 0.55, 0, 0, TAU); c.fill();
    }
    c.restore();

    // верхняя шапка волос
    c.fillStyle = lg(c, -18, -24, 18, 6, [[0, '#26263c'], [0.45, '#151522'], [1, '#0a0a13']]);
    c.beginPath();
    c.moveTo(-17.5, -2);
    c.bezierCurveTo(-20, -14, -11, -24.2, 0, -24.8);
    c.bezierCurveTo(12, -25.4, 20, -17, 19, -5);
    c.bezierCurveTo(18, -1, 16.5, 2, 14.5, 3.5);
    c.bezierCurveTo(13.5, -3, 10, -10, 4.5, -15);
    c.bezierCurveTo(-2, -12, -9, -7, -14, -1.5);
    c.bezierCurveTo(-15.5, 1, -16.5, 1.5, -17.5, -2);
    c.closePath(); c.fill();

    // чёлка: два мягких изгиба от пробора
    c.fillStyle = lg(c, -17, -22, 15, 3, [[0, '#2a2a42'], [0.5, '#151522'], [1, '#0b0b14']]);
    // левая прядь
    c.beginPath();
    c.moveTo(1.2, -23.5);
    c.bezierCurveTo(-7, -22, -16, -14.5, -18.8, -4.2);
    c.bezierCurveTo(-19.3, -2, -18.9, 0.4, -17.6, 2.8);
    c.bezierCurveTo(-16, -2.5, -12.6, -6.6, -8.2, -9.4);
    c.bezierCurveTo(-9.4, -6, -9.6, -3.5, -8.7, -1.4);
    c.bezierCurveTo(-6.2, -7.5, -2, -15, 1.2, -23.5);
    c.closePath(); c.fill();
    // правая прядь
    c.beginPath();
    c.moveTo(1.8, -23.8);
    c.bezierCurveTo(9, -23, 18.2, -16.5, 19.4, -5.2);
    c.bezierCurveTo(19.8, -2.4, 19.1, 0.4, 18, 2.8);
    c.bezierCurveTo(16.6, -2.2, 13.4, -6.4, 8.8, -9.2);
    c.bezierCurveTo(10.2, -5.6, 10.6, -3, 10, -0.8);
    c.bezierCurveTo(7, -7.4, 4, -15, 1.8, -23.8);
    c.closePath(); c.fill();
    // тонкие пряди у лица
    c.strokeStyle = '#10101b'; c.lineWidth = 1.9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-15, -12); c.quadraticCurveTo(-18.4, -6, -17.3, 2.5); c.stroke();
    c.beginPath(); c.moveTo(15.8, -12); c.quadraticCurveTo(18.5, -5, 16.8, 3.5); c.stroke();

    // блики на волосах
    c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(125, 136, 210, .48)'; c.lineWidth = 1.7;
    c.beginPath(); c.moveTo(-7.2, -16.4); c.quadraticCurveTo(-1, -21.8, 6.2, -18.6); c.stroke();
    c.strokeStyle = 'rgba(125, 136, 210, .3)'; c.lineWidth = 1.25;
    c.beginPath(); c.moveTo(8.4, -16.2); c.quadraticCurveTo(13.6, -13.6, 16.2, -8.8); c.stroke();
    c.beginPath(); c.moveTo(-10.6, -14.4); c.quadraticCurveTo(-14, -11, -15.8, -6.6); c.stroke();
    c.restore();

    // боковые локоны, обрамляющие лицо
    const sideLock = (pts, side) => {
      c.fillStyle = lg(c, 0, -14, 0, 34, [[0, '#222236'], [0.5, '#12121e'], [1, '#08080f']]);
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      c.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
      c.bezierCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1], pts[6][0], pts[6][1]);
      c.bezierCurveTo(pts[7][0], pts[7][1], pts[8][0], pts[8][1], pts[9][0], pts[9][1]);
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120, 130, 200, .3)'; c.lineWidth = 1.15; c.lineCap = 'round';
      c.beginPath(); c.moveTo(pts[1][0] + side * 1.2, pts[1][1] + 4); c.bezierCurveTo(pts[2][0] + side, pts[2][1], pts[3][0] - side, pts[3][1] - 6, pts[4][0] - side * 0.5, pts[4][1] - 1); c.stroke();
    };
    // левый (дальний) локон
    sideLock([[-14.6, -11], [-19.2, -3], [-19.6, 10], [-18.4, 22], [-20.5 + o.sway * 0.5, 31], [-17.2 + o.sway * 0.8, 40], [-13.2 + o.sway * 0.5, 31], [-12.4, 21], [-12.2, 9], [-11.4, -1]], -1);
    // правый (ближний) локон
    sideLock([[14.2, -11], [18.6, -4], [19.4, 9], [18, 21], [21 + o.sway * 0.4, 31], [16 + o.sway * 0.8, 37], [13.2 + o.sway * 0.5, 29], [11.8, 19], [11.8, 8], [11.4, -1]], 1);
    c.strokeStyle = 'rgba(12, 12, 22, .9)'; c.lineWidth = 1.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-15.8, 18); c.quadraticCurveTo(-17.8 + o.sway * 0.5, 30, -16 + o.sway * 0.7, 41); c.stroke();

    c.restore();
  }

  function drawGirl(c, g, pose, time) {
    const mode = pose.mode || 'idle';
    const k = pose.k == null ? 0 : pose.k;
    const walking = mode === 'walk' && g.moving;
    const step = walking ? Math.sin(g.walk) : 0;
    const bob = walking ? -Math.abs(Math.cos(g.walk)) * 2.0 : Math.sin(time * 1.9 + 0.4) * 0.75;
    const sway = Math.sin(time * 1.45 + 0.2) * 1.5 + Math.sin(time * 0.62) * 0.65;
    const lift = mode === 'kiss' ? 12 * k : (mode === 'gift' || mode === 'compliment') ? Math.abs(Math.sin(time * 4.4)) * 0.9 * Math.min(1, k) : 0;
    const tip = mode === 'kiss' ? lift / g.scale : 0;

    let hdx = 0, hdy = 0, tilt = 0, shake = 0;
    if (mode === 'hug') { hdx = 3.2 * k; hdy = 1.7 * k + Math.sin(time * 1.8) * 0.35 * k; tilt = 0.075 * k; }
    else if (mode === 'kiss') {
      // она сама приподнимается на цыпочках и тянется к его губам
      hdx = 8.5 * k; hdy = -3.5 * k + Math.sin(time * 1.8) * 0.25 * k; tilt = -0.11 * k;
    }
    else if (mode === 'gift') { hdx = 0.5 * k; tilt = 0.025 * k; }
    else if (mode === 'compliment') { hdx = 0.8 * k; tilt = 0.035 * k; hdy = Math.sin(time * 4.0) * 0.5 * k; }
    else if (mode === 'refuse') { shake = Math.sin(time * 13) * 2.4 * k; hdx = -1.2 * k; tilt = 0.045 * k; }
    else if (mode === 'miss') { hdx = -0.8 * k; hdy = 1.1 * k + Math.sin(time * 1.5) * 0.3 * k; tilt = -0.05 * k; }

    let eyes = pose.blink ? 'closed' : 'open';
    if (mode === 'kiss' || (mode === 'hug' && k > 0.45)) eyes = 'closed';
    else if ((mode === 'gift' || mode === 'compliment') && k > 0.5) eyes = pose.blink ? 'closed' : 'happy';
    else if (mode === 'refuse' || mode === 'miss') eyes = 'lookdown';
    let mouth = 'smile';
    if (mode === 'kiss') mouth = 'kiss';
    else if ((mode === 'gift' || mode === 'compliment') && k > 0.5) mouth = 'happy';
    else if (mode === 'refuse' || mode === 'miss') mouth = 'pout';
    if (pose.wistful > 0.05 && k < 0.05) {
      // идёт следом, но с тоской в глазах
      eyes = 'lookdown'; mouth = 'pout';
      hdy += 0.9 * pose.wistful; hdx -= 0.6 * pose.wistful; tilt = -0.045 * pose.wistful;
    }
    let blush = o_blush(mode, k);

    // поза рук
    const idleFar = [-21.5, -94 + Math.sin(time * 1.9 + 0.9) * 1.1];
    const idleNear = [22.2, -94.5 + Math.sin(time * 1.9) * 1.2];
    const nearT = { hug: [28.5, -111.5], kiss: [18.5, -112.5], gift: [10.6, -117.5], compliment: [10.2, -118], refuse: [14.5, -116], miss: [5, -108] }[mode] || idleNear;
    const farT = { hug: [10, -113], kiss: [6, -112], gift: [3.2, -116], compliment: [2.8, -116.4], refuse: idleFar, miss: [-5, -108] }[mode] || idleFar;
    const nearE = { hug: [23, -115], kiss: [20, -110], gift: [20, -111], compliment: [19.5, -111.5], refuse: [22, -112], miss: [18, -107] }[mode] || [22, -110];
    const farE = { hug: [-12, -110], kiss: [-17, -110], gift: [-13, -110], compliment: [-13, -110], refuse: [-21, -110], miss: [-17, -107] }[mode] || [-21, -110];
    const nearHand = [idleNear[0] + (nearT[0] - idleNear[0]) * k, idleNear[1] + (nearT[1] - idleNear[1]) * k + (mode === 'hug' ? Math.sin(time * 1.8) * 0.5 : 0)];
    const farHand = [idleFar[0] + (farT[0] - idleFar[0]) * k, idleFar[1] + (farT[1] - idleFar[1]) * k];
    const nearEl = [22 + (nearE[0] - 22) * k, -110 + (nearE[1] + 110) * k];
    const farEl = [-21 + (farE[0] + 21) * k, -110 + (farE[1] + 110) * k];

    c.save();
    c.translate(g.x, g.y - lift);
    c.scale(g.dir * g.scale, g.scale);
    c.translate(0, bob * 0.55 + (walking ? Math.abs(step) * 0.7 : 0));

    backHair(c, hdx, hdy, sway);

    // дальняя рука и рукав
    arm(c, [-16.2, -127], farEl, farHand, true);
    puff(c, -16.2, -127.5, true);

    skirtAndTorso(c, sway, time, k, mode, tip);

    // голова
    head(c, { eyes, mouth, blush, hdx, hdy, tilt, shake, sway, time });

    // ближняя рука и рукав
    arm(c, [16.2, -127.5], nearEl, nearHand, false);
    puff(c, 16.4, -127.8, false);

    c.restore();
  }

  function o_blush(mode, k) {
    const base = 0.08;
    if (mode === 'kiss') return base + 0.4 * k;
    if (mode === 'hug') return base + 0.28 * k;
    if (mode === 'gift' || mode === 'compliment') return base + 0.25 * k;
    if (mode === 'refuse') return base + 0.1 * k;
    return base;
  }

  // Верхняя точка для облачка (в мировых координатах)
  function girlAnchor(g, pose) {
    const k = pose && pose.k ? pose.k : 0, mode = pose && pose.mode;
    let lift = 0, hdy = 0, hdx = 0;
    if (mode === 'kiss') { lift = 12 * k; hdy = -3.5 * k; hdx = 8.5 * k; }
    else if (mode === 'hug') { lift = 0; hdy = 1.7 * k; hdx = 3.2 * k; }
    else if (mode === 'miss') { hdy = 1.1 * k; hdx = -0.8 * k; }
    const x = g.x + (1.2 + hdx + 6) * g.dir * g.scale;
    const y = g.y - lift - (159.5 + hdy + 27) * g.scale - 10;
    return { x: A.clamp(x, 26, 1254), y };
  }

  window.Girl = { draw: drawGirl, drawShadow: drawGirlShadow, anchor: girlAnchor };
})();
