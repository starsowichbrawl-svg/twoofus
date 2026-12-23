/* ============ Общие графические helpers и иконки подарков ============ */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rad = (deg) => deg * Math.PI / 180;

  function rr(c, x, y, w, h, r) {
    const q = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + q, y);
    c.lineTo(x + w - q, y);
    c.quadraticCurveTo(x + w, y, x + w, y + q);
    c.lineTo(x + w, y + h - q);
    c.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
    c.lineTo(x + q, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - q);
    c.lineTo(x, y + q);
    c.quadraticCurveTo(x, y, x + q, y);
    c.closePath();
  }

  // Сердечко: (x, y) — центр, s — ширина
  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.38);
    c.bezierCurveTo(x - s * 0.62, y - s * 0.02, x - s * 0.52, y - s * 0.5, x - s * 0.24, y - s * 0.5);
    c.bezierCurveTo(x - s * 0.1, y - s * 0.5, x - s * 0.01, y - s * 0.4, x, y - s * 0.29);
    c.bezierCurveTo(x + s * 0.01, y - s * 0.4, x + s * 0.1, y - s * 0.5, x + s * 0.24, y - s * 0.5);
    c.bezierCurveTo(x + s * 0.52, y - s * 0.5, x + s * 0.62, y - s * 0.02, x, y + s * 0.38);
    c.closePath();
  }

  // Арочное окно
  function archPath(c, x0, x1, baseY, topR, bottom) {
    const cx = (x0 + x1) / 2;
    c.beginPath();
    c.moveTo(x0, bottom);
    c.lineTo(x0, baseY);
    c.arc(cx, baseY, topR, Math.PI, TAU, false);
    c.lineTo(x1, bottom);
    c.closePath();
  }

  function lg(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    return g;
  }
  function rg(c, x, y, r0, r1, stops) {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    return g;
  }

  function seeded(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Листик для растений
  function leaf(c, x, y, len, wid, rot, colA, colB) {
    c.save();
    c.translate(x, y); c.rotate(rot);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(wid, -len * 0.25, wid * 0.9, -len * 0.72, 0, -len);
    c.bezierCurveTo(-wid * 0.9, -len * 0.72, -wid, -len * 0.25, 0, 0);
    c.closePath();
    c.fillStyle = lg(c, -wid, 0, wid, -len, [[0, colA || '#2f6f5e'], [1, colB || '#4f9b7d']]);
    c.fill();
    c.strokeStyle = 'rgba(18, 58, 48, .45)'; c.lineWidth = Math.max(0.7, wid * 0.07); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(wid * 0.1, -len * 0.5, 0, -len * 0.92); c.stroke();
    c.strokeStyle = 'rgba(190, 240, 210, .18)'; c.lineWidth = Math.max(0.5, wid * 0.045);
    if (wid > 5) {
      for (let i = 1; i <= 3; i++) {
        const yy = -len * (0.18 + i * 0.17);
        c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(wid * 0.35, yy - len * 0.06, wid * 0.62 * (1 - i * 0.14), yy - len * 0.16); c.stroke();
        c.beginPath(); c.moveTo(0, yy); c.quadraticCurveTo(-wid * 0.35, yy - len * 0.06, -wid * 0.62 * (1 - i * 0.14), yy - len * 0.16); c.stroke();
      }
    }
    c.restore();
  }

  /* ============ Иконки подарков ============ */
  // Рисуют в локальных координатах, центр (x, y), базовый размер ~64
  function drawGiftIcon(c, id, x, y, scale, alpha) {
    c.save();
    c.translate(x, y);
    c.scale(scale || 1, scale || 1);
    if (alpha != null) c.globalAlpha *= alpha;
    c.lineJoin = 'round'; c.lineCap = 'round';

    if (id === 'flowers') {
      // стебли и длинные ланцетные листья
      c.strokeStyle = '#4f8a68'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-3, 10); c.quadraticCurveTo(-9, -4, -13.5, -15); c.stroke();
      c.beginPath(); c.moveTo(2, 10); c.quadraticCurveTo(2, -8, 1, -23); c.stroke();
      c.beginPath(); c.moveTo(6, 10); c.quadraticCurveTo(11, -2, 14, -12); c.stroke();
      c.strokeStyle = '#5a9674'; c.lineWidth = 2.1;
      c.beginPath(); c.moveTo(-5, 9); c.quadraticCurveTo(-13, 3, -19, -4); c.stroke();
      leaf(c, -4, 5, 25, 5.2, -0.95, '#3d7a60', '#6cab86');
      leaf(c, 5, 4, 24, 4.9, 0.92, '#3d7a60', '#6cab86');
      leaf(c, 1, 6, 21, 4.4, -0.14, '#478669', '#78b690');
      // бутон
      c.save(); c.translate(-19.5, -4.5); c.rotate(-0.62);
      c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(6.2, 2.5, 6.2, -8, 0, -12.5); c.bezierCurveTo(-6.2, -8, -6.2, 2.5, 0, 7); c.closePath();
      c.fillStyle = lg(c, -6, 0, 6, 0, [[0, '#ffffff'], [0.5, '#f3eefb'], [1, '#cfc5e6']]); c.fill();
      c.strokeStyle = 'rgba(140, 132, 185, .45)'; c.lineWidth = 0.6; c.stroke();
      c.strokeStyle = 'rgba(150, 172, 148, .55)'; c.lineWidth = 0.75;
      c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(0.9, -2, 0, -11); c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, .85)'; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-2.6, -1); c.quadraticCurveTo(-2.6, -5.5, -0.9, -9.6); c.stroke();
      c.restore();
      // белая лилия: шесть заострённых лепестков и золотые тычинки
      const lily = (bx, by, r, rot) => {
        c.save(); c.translate(bx, by); c.rotate(rot || 0);
        for (let layer = 0; layer < 2; layer++) {
          for (let i = 0; i < 3; i++) {
            c.save();
            c.rotate(layer === 0 ? i * TAU / 3 : (i + 0.5) * TAU / 3);
            const len = r * (layer === 0 ? 1 : 0.92);
            const w = r * (layer === 0 ? 0.27 : 0.25);
            c.beginPath();
            c.moveTo(0, -r * 0.06);
            c.bezierCurveTo(w, -len * 0.28, w * 0.8, -len * 0.76, 0, -len);
            c.bezierCurveTo(-w * 0.8, -len * 0.76, -w, -len * 0.28, 0, -r * 0.06);
            c.closePath();
            c.fillStyle = lg(c, 0, -r * 0.06, 0, -len, layer === 0
              ? [[0, '#d9d3ee'], [0.35, '#f5f1fb'], [0.8, '#ffffff'], [1, '#f1ecf9']]
              : [[0, '#e2ddf3'], [0.3, '#f8f5fc'], [0.75, '#ffffff'], [1, '#f6f2fb']]);
            c.fill();
            c.strokeStyle = 'rgba(138, 130, 184, .42)'; c.lineWidth = 0.6; c.stroke();
            // центральная прожилка
            c.strokeStyle = 'rgba(150, 172, 148, .5)'; c.lineWidth = 0.75;
            c.beginPath(); c.moveTo(0, -r * 0.14); c.quadraticCurveTo(w * 0.12, -len * 0.5, 0, -len * 0.82); c.stroke();
            // блик на лепестке
            c.strokeStyle = 'rgba(255, 255, 255, .85)'; c.lineWidth = 0.8;
            c.beginPath(); c.moveTo(-w * 0.38, -len * 0.38); c.quadraticCurveTo(-w * 0.42, -len * 0.62, -w * 0.1, -len * 0.84); c.stroke();
            c.restore();
          }
        }
        // тычинки с пыльниками
        for (let i = 0; i < 6; i++) {
          const a = -1.18 + (i / 5) * 2.36 + Math.sin(i * 2.1) * 0.1;
          const l = r * (0.34 + (i % 3) * 0.055);
          const tx = Math.sin(a) * l, ty = -Math.cos(a) * l + r * 0.04;
          c.strokeStyle = '#e6c36a'; c.lineWidth = Math.max(0.85, r * 0.078); c.lineCap = 'round';
          c.beginPath(); c.moveTo(0, r * 0.03); c.quadraticCurveTo(tx * 0.45, ty * 0.5 - r * 0.04, tx, ty); c.stroke();
          c.save(); c.translate(tx, ty); c.rotate(a * 0.9);
          c.fillStyle = '#d67c28'; c.beginPath(); c.ellipse(0, 0, r * 0.17, r * 0.085, 0, 0, TAU); c.fill();
          c.fillStyle = '#f8b75c'; c.beginPath(); c.ellipse(-r * 0.04, -r * 0.03, r * 0.08, r * 0.035, 0, 0, TAU); c.fill();
          c.restore();
        }
        // пестик
        c.strokeStyle = '#a6c98c'; c.lineWidth = Math.max(0.9, r * 0.085); c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, r * 0.02); c.lineTo(r * 0.07, -r * 0.33); c.stroke();
        c.fillStyle = '#c9e1ab'; c.beginPath(); c.arc(r * 0.07, -r * 0.35, r * 0.075, 0, TAU); c.fill();
        c.restore();
      };
      lily(-14.5, -15, 11.5, -0.3);
      lily(14.5, -12, 10.5, 0.38);
      lily(0.5, -25.5, 13, 0.08);
      // упаковка-конус (перламутрово-сиреневая)
      c.beginPath(); c.moveTo(-10, 4); c.lineTo(-23, 26); c.quadraticCurveTo(-4, 35, 21, 24); c.lineTo(10, 4); c.closePath();
      c.fillStyle = lg(c, -20, 4, 20, 30, [[0, '#f8f0f8'], [0.55, '#e4cfe5'], [1, '#b596c5']]); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(-8, 8); c.lineTo(-17, 25); c.stroke();
      c.beginPath(); c.moveTo(8, 8); c.lineTo(18, 23); c.stroke();
      c.fillStyle = 'rgba(112, 74, 134, .22)';
      c.beginPath(); c.moveTo(0, 8); c.lineTo(-4, 28); c.lineTo(2, 30); c.closePath(); c.fill();
      // лента сиреневая с золотой бусиной
      c.fillStyle = '#9a7ad3';
      rr(c, -11, 3.5, 22, 6, 3); c.fill();
      c.beginPath(); c.ellipse(-9, 1, 6, 3.4, -0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(8, 0.5, 6, 3.4, 0.45, 0, TAU); c.fill();
      c.fillStyle = '#c2a8ef'; c.beginPath(); c.arc(0, 6, 2.8, 0, TAU); c.fill();
      c.fillStyle = '#ffe6b0'; c.beginPath(); c.arc(0, 6, 1.2, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-0.8, 5.2, 0.8, 0, TAU); c.fill();
    } else if (id === 'tea') {
      // блюдце
      c.fillStyle = 'rgba(40, 20, 30, .25)';
      c.beginPath(); c.ellipse(1, 27, 23, 5.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#f4ddd2'; c.beginPath(); c.ellipse(0, 24, 21, 5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(190, 130, 130, .5)'; c.beginPath(); c.ellipse(0, 24, 12, 2.5, 0, 0, TAU); c.fill();
      // ручка
      c.strokeStyle = '#f6e2d9'; c.lineWidth = 4.6;
      c.beginPath(); c.arc(17, 4, 10, -1.15, 1.3); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(17, 4, 10, -1.0, -0.2); c.stroke();
      // стакан
      c.beginPath(); c.moveTo(-17, -12); c.lineTo(16, -12); c.lineTo(13, 19); c.quadraticCurveTo(12.5, 23, 8, 23); c.lineTo(-9, 23); c.quadraticCurveTo(-13.5, 23, -14, 19); c.closePath();
      c.fillStyle = 'rgba(255, 244, 238, .32)'; c.fill();
      // чай
      c.save();
      c.beginPath(); c.moveTo(-15.2, -3); c.lineTo(14.3, -3); c.lineTo(12.2, 18); c.quadraticCurveTo(12, 21, 8, 21); c.lineTo(-9, 21); c.quadraticCurveTo(-12.6, 21, -13, 18); c.closePath(); c.clip();
      c.fillStyle = lg(c, 0, -3, 0, 21, [[0, '#e79a5c'], [0.5, '#c8673a'], [1, '#9c4426']]); c.fillRect(-18, -4, 36, 28);
      c.fillStyle = 'rgba(255, 200, 130, .38)'; c.beginPath(); c.ellipse(0, -2.5, 13, 3, 0, 0, TAU); c.fill();
      c.restore();
      // стеклянные блики и контур
      c.strokeStyle = 'rgba(255, 246, 240, .85)'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(-17, -12); c.lineTo(16, -12); c.lineTo(13, 19); c.quadraticCurveTo(12.5, 23, 8, 23); c.lineTo(-9, 23); c.quadraticCurveTo(-13.5, 23, -14, 19); c.closePath(); c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, .6)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(-11.5, -8); c.lineTo(-10, 13); c.stroke();
      c.beginPath(); c.ellipse(0, -12, 16.5, 3.4, 0, 0, TAU); c.stroke();
      // ягодка малины на краю
      c.fillStyle = '#d94867'; c.beginPath(); c.arc(9, -12, 4.2, 0, TAU); c.fill();
      c.fillStyle = '#ff8ba1'; c.beginPath(); c.arc(7.8, -13.3, 1.5, 0, TAU); c.fill();
      c.fillStyle = '#6da37d'; c.beginPath(); c.ellipse(11, -16, 3, 1.5, 0.6, 0, TAU); c.fill();
      // пар
      c.strokeStyle = 'rgba(255, 240, 228, .68)'; c.lineWidth = 2.1;
      const steam = (sx, amp, top) => {
        c.beginPath(); c.moveTo(sx, -17);
        c.bezierCurveTo(sx - amp, -22, sx + amp, -27, sx - amp * 0.3, top);
        c.stroke();
      };
      steam(-8, 4, -37); steam(1, 4.5, -41); steam(9, 3.5, -35);
    } else if (id === 'chocolate') {
      // коробка-сердце
      heartPath(c, 0, 2, 56);
      c.fillStyle = lg(c, -22, -18, 22, 30, [[0, '#f08fa4'], [0.55, '#c95470'], [1, '#8f3555']]); c.fill();
      c.strokeStyle = 'rgba(255, 222, 214, .75)'; c.lineWidth = 2; c.stroke();
      heartPath(c, 0, 1, 43);
      c.fillStyle = lg(c, 0, -18, 0, 24, [[0, '#5b2d3d'], [1, '#311722']]); c.fill();
      c.strokeStyle = 'rgba(255, 190, 170, .4)'; c.lineWidth = 1.2; c.stroke();
      // конфеты
      const choc = (cx, cy, r, col, hi) => {
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(cx + 1, cy + 2.4, r, r * 0.86, 0, 0, TAU); c.fill();
        c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
        c.fillStyle = hi; c.beginPath(); c.ellipse(cx - r * 0.3, cy - r * 0.35, r * 0.42, r * 0.28, -0.5, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.9;
        c.beginPath(); c.arc(cx, cy, r * 0.62, -2.4, -1.0); c.stroke();
      };
      choc(-9, -6, 6.2, '#f4d6bd', '#fff1e2');
      choc(2, -9, 6.2, '#d69a86', '#f6cdbb');
      choc(11, -3, 6, '#8c563d', '#c58f70');
      choc(-3, 4, 6.4, '#fff0dc', '#ffffff');
      choc(6, 8, 5.8, '#e8b8a5', '#ffe0d2');
      // бантик сверху
      c.fillStyle = '#ffd2c4';
      c.beginPath(); c.ellipse(-8, -20, 8, 4.5, -0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(8, -20, 8, 4.5, 0.5, 0, TAU); c.fill();
      c.fillStyle = '#c95470'; c.beginPath(); c.arc(0, -19, 4, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-1.2, -20.2, 1.2, 0, TAU); c.fill();
      // искорки
      c.fillStyle = 'rgba(255, 235, 200, .9)';
      const sp = (sx, sy, r) => { c.beginPath(); c.moveTo(sx, sy - r); c.quadraticCurveTo(sx, sy, sx + r, sy); c.quadraticCurveTo(sx, sy, sx, sy + r); c.quadraticCurveTo(sx, sy, sx - r, sy); c.quadraticCurveTo(sx, sy, sx, sy - r); c.fill(); };
      sp(-25, -12, 3.6); sp(25, 9, 3); sp(16, -23, 2.4);
    } else if (id === 'plush') {
      // лапки и тело
      const fur = '#f1ddcd', furShade = '#d7b9a6', furLight = '#fff3e8';
      c.fillStyle = 'rgba(30, 14, 24, .25)'; c.beginPath(); c.ellipse(0, 28, 21, 5, 0, 0, TAU); c.fill();
      c.fillStyle = furShade;
      c.beginPath(); c.ellipse(-12, 17, 8.5, 6, -0.3, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(12, 17, 8.5, 6, 0.3, 0, TAU); c.fill();
      // уши
      c.save(); c.translate(-8, -20); c.rotate(-0.2);
      c.fillStyle = lg(c, 0, -16, 0, 10, [[0, furLight], [1, furShade]]);
      c.beginPath(); c.ellipse(0, -6, 5.8, 15, 0, 0, TAU); c.fill();
      c.fillStyle = '#f7b9c5'; c.beginPath(); c.ellipse(0, -5, 2.8, 10, 0, 0, TAU); c.fill(); c.restore();
      c.save(); c.translate(8, -20); c.rotate(0.2);
      c.fillStyle = lg(c, 0, -16, 0, 10, [[0, furLight], [1, furShade]]);
      c.beginPath(); c.ellipse(0, -6, 5.8, 15, 0, 0, TAU); c.fill();
      c.fillStyle = '#f7b9c5'; c.beginPath(); c.ellipse(0, -5, 2.8, 10, 0, 0, TAU); c.fill(); c.restore();
      // тело
      c.fillStyle = lg(c, -14, 0, 16, 24, [[0, furLight], [0.6, fur], [1, furShade]]);
      c.beginPath(); c.ellipse(0, 12, 15, 16.5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255, 250, 244, .65)'; c.beginPath(); c.ellipse(1, 15, 8, 10, 0, 0, TAU); c.fill();
      // лапки передние
      c.fillStyle = fur; c.beginPath(); c.ellipse(-10, 9, 5, 8.5, 0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(11, 9, 5, 8.5, -0.45, 0, TAU); c.fill();
      // голова
      c.fillStyle = lg(c, -12, -22, 12, -2, [[0, furLight], [0.65, fur], [1, furShade]]);
      c.beginPath(); c.ellipse(0, -10, 15.5, 13.8, 0, 0, TAU); c.fill();
      // мордочка
      c.fillStyle = '#fff8f1'; c.beginPath(); c.ellipse(0, -6.2, 6.5, 5, 0, 0, TAU); c.fill();
      // глаза
      c.fillStyle = '#3a2530';
      c.beginPath(); c.ellipse(-6, -11, 2.2, 2.8, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(6, -11, 2.2, 2.8, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-6.7, -12, 0.9, 0, TAU); c.fill(); c.beginPath(); c.arc(5.3, -12, 0.9, 0, TAU); c.fill();
      // носик и ротик
      c.fillStyle = '#e78598'; c.beginPath(); c.moveTo(0, -7.4); c.lineTo(-2.2, -8.8); c.quadraticCurveTo(0, -9.6, 2.2, -8.8); c.closePath(); c.fill();
      c.strokeStyle = '#a86a78'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, -7.4); c.lineTo(0, -5.6); c.quadraticCurveTo(-1.8, -4.2, -3.2, -5.4); c.stroke();
      c.beginPath(); c.moveTo(0, -5.6); c.quadraticCurveTo(1.8, -4.2, 3.2, -5.4); c.stroke();
      // румянец
      c.fillStyle = 'rgba(247, 150, 170, .55)';
      c.beginPath(); c.ellipse(-10, -6.5, 3.6, 2.2, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(10, -6.5, 3.6, 2.2, 0, 0, TAU); c.fill();
      // бантик на шее
      c.fillStyle = '#e7728f';
      c.beginPath(); c.ellipse(-7, 0, 6.2, 3.6, -0.35, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(7, 0, 6.2, 3.6, 0.35, 0, TAU); c.fill();
      c.fillStyle = '#ffabc0'; c.beginPath(); c.arc(0, 0.2, 3, 0, TAU); c.fill();
      // шовчики
      c.strokeStyle = 'rgba(150, 105, 95, .35)'; c.lineWidth = 0.9; c.setLineDash([2, 2]);
      c.beginPath(); c.moveTo(-5, 15); c.quadraticCurveTo(0, 18, 5, 15); c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }

  window.Art = { TAU, clamp, lerp, rad, rr, heartPath, archPath, lg, rg, seeded, leaf, drawGiftIcon };
})();
