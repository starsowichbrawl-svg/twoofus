/* ============ Отрисовка кадра: комната, герои, облачка и частицы ============ */
(function () {
  'use strict';
  const A = window.Art, B = window.Backdrop;
  const { TAU, clamp, rr, heartPath, lg } = A;
  const W = 1280, H = 720;

  const wrapCache = new Map();
  function wrapText(c, text, maxW) {
    const key = text + '|' + maxW;
    if (wrapCache.has(key)) return wrapCache.get(key);
    const words = text.split(' ');
    const lines = []; let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    wrapCache.set(key, lines);
    return lines;
  }

  const THEMES = {
    girl: { fill: '#fff5ec', fill2: '#fbe7dc', stroke: 'rgba(176, 102, 122, .45)', text: '#442636', shadow: 'rgba(15, 6, 16, .45)', sub: 'rgba(110, 65, 80, .55)' },
    guy: { fill: '#2a1c36', fill2: '#1d1228', stroke: 'rgba(170, 200, 255, .38)', text: '#fdf0e7', shadow: 'rgba(5, 2, 10, .5)', sub: 'rgba(220, 225, 255, .55)' }
  };

  function drawBubbleShape(c, x, y, w, h, tailX, tailH, theme, r) {
    const rad = r || 16;
    // тень
    c.save();
    c.shadowColor = theme.shadow; c.shadowBlur = 20; c.shadowOffsetY = 8;
    c.fillStyle = theme.fill;
    rr(c, x, y, w, h, rad); c.fill();
    // хвостик
    c.beginPath();
    c.moveTo(tailX - 10, y + h - 1.5);
    c.quadraticCurveTo(tailX - 3, y + h + tailH * 0.55, tailX, y + h + tailH);
    c.quadraticCurveTo(tailX + 4, y + h + tailH * 0.5, tailX + 11, y + h - 1.5);
    c.closePath(); c.fill();
    c.restore();
    // заливка градиентом
    c.fillStyle = lg(c, 0, y, 0, y + h, [[0, theme.fill], [1, theme.fill2 || theme.fill]]);
    rr(c, x, y, w, h, rad); c.fill();
    c.beginPath();
    c.moveTo(tailX - 10, y + h - 1.2);
    c.quadraticCurveTo(tailX - 3, y + h + tailH * 0.55, tailX, y + h + tailH);
    c.quadraticCurveTo(tailX + 4, y + h + tailH * 0.5, tailX + 11, y + h - 1.2);
    c.closePath(); c.fill();
    // обводка (без шва у хвостика)
    c.strokeStyle = theme.stroke; c.lineWidth = 1.3; c.lineJoin = 'round';
    rr(c, x, y, w, h, rad); c.stroke();
    c.strokeStyle = theme.stroke; c.lineWidth = 1.3; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(tailX - 10, y + h - 0.8);
    c.quadraticCurveTo(tailX - 3, y + h + tailH * 0.55, tailX, y + h + tailH);
    c.quadraticCurveTo(tailX + 4, y + h + tailH * 0.5, tailX + 11, y + h - 0.8);
    c.stroke();
  }

  function drawSpeech(c, who, bubble, anchor, time) {
    const th = THEMES[who];
    c.save();
    c.font = '500 16.5px Georgia, "Times New Roman", serif';
    const lines = wrapText(c, bubble.text, 252);
    const lineH = 22.5;
    const padX = 18, padY = 12.5;
    let maxW = 0;
    for (const l of lines) maxW = Math.max(maxW, c.measureText(l).width);
    const w = Math.ceil(maxW + padX * 2), h = Math.ceil(lines.length * lineH + padY * 2 - 3);
    const tailH = 11;
    const bx = clamp(anchor.x - w / 2, 12, W - 12 - w);
    const by = anchor.y - 12 - tailH - h;
    const tailX = clamp(anchor.x, bx + 22, bx + w - 22);
    const fadeIn = clamp((bubble.total - bubble.left) / 0.16, 0, 1);
    const fadeOut = clamp(bubble.left / 0.22, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    const ease = 1 - Math.pow(1 - fadeIn, 3);
    c.globalAlpha = alpha;
    c.translate(anchor.x, anchor.y); c.scale(0.9 + 0.1 * ease, 0.9 + 0.1 * ease); c.translate(-anchor.x, -anchor.y);
    drawBubbleShape(c, bx, by, w, h, tailX, tailH, th, 17);
    // маленькая метка-сердечко
    c.fillStyle = who === 'girl' ? 'rgba(226, 116, 142, .85)' : 'rgba(255, 172, 190, .85)';
    if (who === 'guy') heartPath(c, bx + 17, by - 2, 13), c.fill();
    c.fillStyle = th.text; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) c.fillText(lines[i], bx + w / 2, by + padY + lineH * (i + 0.5) - 1.5);
    c.restore();
  }

  function drawWish(c, alpha, anchor, wish, time, pulse) {
    if (alpha < 0.015) return;
    const gift = window.Game.GIFT_MAP[wish];
    if (!gift) return;
    c.save();
    c.font = '500 16.5px Georgia, "Times New Roman", serif';
    const lines = wrapText(c, gift.wish, 210);
    const lineH = 21.5;
    let maxW = 0; for (const l of lines) maxW = Math.max(maxW, c.measureText(l).width);
    const iconW = 44, gap = 8, padX = 14, padY = 11;
    const w = Math.ceil(iconW + gap + maxW + padX * 2);
    const textBlock = lines.length * lineH - 3;
    const h = Math.max(58, Math.ceil(textBlock + padY * 2));
    const bob = Math.sin(time * 1.7 + 0.6) * 2.4;
    const ay = anchor.y + bob;
    const bx = clamp(anchor.x - w / 2, 12, W - 12 - w);
    const by = ay - 12 - 11 - h;
    const tailX = clamp(anchor.x, bx + 24, bx + w - 24);
    const sc = 0.88 + 0.12 * alpha + (pulse > 0 ? Math.sin(pulse * Math.PI) * 0.06 : 0);
    c.globalAlpha = alpha;
    c.translate(anchor.x, ay); c.scale(sc, sc); c.translate(-anchor.x, -ay);
    drawBubbleShape(c, bx, by, w, h, tailX, 11, {
      fill: '#fff7ef', fill2: '#f8e6d7', stroke: 'rgba(214, 158, 128, .68)', shadow: 'rgba(15, 6, 16, .42)'
    }, 19);
    // иконка подарка
    A.drawGiftIcon(c, gift.id, bx + padX + iconW / 2, by + h / 2 + 1, 0.68, 1);
    // текст
    c.fillStyle = '#4b2c37'; c.textAlign = 'left'; c.textBaseline = 'middle';
    const tx = bx + padX + iconW + gap;
    for (let i = 0; i < lines.length; i++) c.fillText(lines[i], tx, by + (h - textBlock) / 2 + lineH * (i + 0.5) - 2);
    // искорка-подсказка
    c.fillStyle = 'rgba(255, 230, 170, .95)';
    star(c, bx + w - 9, by + 3, 6, 2.5);
    c.restore();
  }

  function star(c, x, y, r, inner) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 - Math.PI / 2, rr2 = i % 2 ? inner : r;
      const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }

  /* ---------- Нить привязанности ---------- */
  function drawBond(c, st, time) {
    const c0 = st.closeness;
    if (!st.started || c0 < 20) return;
    const G = window.Game;
    const g = st.girl, p = st.player;
    const pg = G.poseFor('girl');
    const gLift = pg.mode === 'kiss' ? 12 * pg.k : 0;
    const grow = clamp((c0 - 20) / 12, 0, 1);        // нить проявляется к 30–35%
    const a = clamp((c0 - 20) / 80, 0, 1);           // сила привязанности 0..1
    const dist = Math.hypot(p.x - g.x, (p.y - g.y) * 1.1);
    const apart = clamp((dist - 185) / 170, 0, 1);   // 0 — рядом, 1 — далеко и тоскует
    const close = clamp(1 - (dist - 50) / 130, 0, 1);
    const p0x = g.x, p0y = g.y - gLift - 121 * g.scale;
    const p1x = p.x, p1y = p.y - 127 * p.scale;
    const mx = (p0x + p1x) / 2, my = (p0y + p1y) / 2;
    // рядом нить красиво провисает петлёй, вдали — натягивается струной
    const sag = (1 - apart) * (24 + 10 * a) + 7 + close * 16;
    const cx = mx + Math.sin(time * 0.85) * 7 * (1 - apart);
    const cy = my + sag * 2;
    const alpha = grow * (0.34 + 0.56 * a) * (0.86 + 0.14 * apart);
    const width = 1.25 + 1.85 * a;
    const beatSp = 1.5 + 1.5 * a + apart * 1.5;
    const beat = 0.8 + 0.2 * Math.pow(Math.abs(Math.sin(time * beatSp)), 0.65);
    const curve = () => { c.beginPath(); c.moveTo(p0x, p0y); c.quadraticCurveTo(cx, cy, p1x, p1y); };

    c.save();
    c.lineCap = 'round';
    // тёплое свечение
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = alpha * 0.5 * beat;
    c.strokeStyle = apart > 0.35 ? 'rgba(255, 96, 140, 1)' : 'rgba(255, 120, 150, 1)';
    c.lineWidth = width * (4 + 2 * apart);
    curve(); c.stroke();
    // сама нить
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = alpha * (0.82 + 0.18 * beat);
    const grad = c.createLinearGradient(p0x, p0y, p1x, p1y);
    grad.addColorStop(0, '#ff8fb0'); grad.addColorStop(0.5, '#ffc0a4'); grad.addColorStop(1, '#ffd7a2');
    c.strokeStyle = grad; c.lineWidth = width;
    curve(); c.stroke();
    // тонкий блик по нити
    c.globalAlpha = alpha * 0.5; c.strokeStyle = 'rgba(255, 244, 232, .9)'; c.lineWidth = Math.max(0.55, width * 0.3);
    curve(); c.stroke();
    // бегущие искорки, а с 50% — маленькие сердечки
    const n = c0 >= 50 ? 4 : 3;
    const speed = 0.15 + 0.22 * a + apart * 0.34;
    for (let i = 0; i < n; i++) {
      const u = ((time * speed + i / n) % 1 + 1) % 1;
      const v = 1 - u;
      const x = v * v * p0x + 2 * v * u * cx + u * u * p1x;
      const y = v * v * p0y + 2 * v * u * cy + u * u * p1y;
      const edge = Math.sin(u * Math.PI);
      if (edge < 0.03) continue;
      c.globalAlpha = clamp(alpha * edge * beat * 1.15, 0, 1);
      const sz = (3.0 + 3.4 * a) * (0.62 + 0.38 * edge);
      if (c0 >= 50) {
        heartPath(c, x, y, sz * 2.05);
        c.fillStyle = i % 2 ? '#ff8fae' : '#ffc8a2'; c.fill();
        c.fillStyle = 'rgba(255, 255, 255, .55)';
        c.beginPath(); c.arc(x - sz * 0.35, y - sz * 0.3, Math.max(0.6, sz * 0.2), 0, TAU); c.fill();
      } else {
        c.fillStyle = '#ffe6c6';
        c.beginPath(); c.arc(x, y, sz * 0.52, 0, TAU); c.fill();
      }
    }
    // на пике близости в петле нити бьётся сердечко
    if (c0 >= 75 && close > 0.15) {
      const u = 0.5, v = 0.5;
      const x = v * v * p0x + 2 * v * u * cx + u * u * p1x;
      const y = v * v * p0y + 2 * v * u * cy + u * u * p1y + 4;
      const s = (10 + 3 * Math.sin(time * beatSp * 1.7)) * (0.6 + 0.4 * close) * grow;
      const sm = clamp((close - 0.15) / 0.35, 0, 1);
      c.globalAlpha = clamp(alpha * 1.25 * beat, 0, 1) * sm * sm * (3 - 2 * sm);
      heartPath(c, x, y, s); c.fillStyle = '#ff7d9f'; c.fill();
      c.fillStyle = 'rgba(255, 255, 255, .5)';
      c.beginPath(); c.arc(x - s * 0.17, y - s * 0.14, Math.max(0.5, s * 0.075), 0, TAU); c.fill();
    }
    c.restore();
  }

  function drawParticles(c, st) {
    // кольца
    for (const p of st.particles) {
      if (p.kind !== 'ring') continue;
      const u = 1 - p.life / p.max;
      const rx = p.size + u * p.grow;
      c.save();
      c.globalAlpha = Math.max(0, (1 - u) * 0.85);
      c.strokeStyle = p.color; c.lineWidth = Math.max(0.6, p.line * (1 - u * 0.55));
      c.beginPath(); c.ellipse(p.x, p.y, rx, rx * 0.52, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    // сердечки и искры
    c.save();
    for (const p of st.particles) {
      if (p.kind === 'ring') continue;
      const u = p.life / p.max;
      const life = clamp(p.life / 0.45, 0, 1) * clamp((p.max - p.life) / 0.12, 0, 1);
      c.save();
      c.globalAlpha = clamp(life * (p.kind === 'spark' ? (0.35 + 0.65 * Math.abs(Math.sin((p.life + p.wph) * 5.2))) : 1), 0, 1);
      c.translate(p.x, p.y);
      if (p.kind === 'heart') {
        c.rotate(p.rot);
        const s = p.size * (0.72 + 0.28 * Math.min(1, (p.max - p.life) / 0.16));
        heartPath(c, 0, 0, s);
        if (p.outline) { c.strokeStyle = p.color; c.lineWidth = 2.1; c.lineJoin = 'round'; c.stroke(); }
        else {
          c.fillStyle = p.color; c.fill();
          c.fillStyle = 'rgba(255, 255, 255, .42)';
          c.beginPath(); c.ellipse(-s * 0.2, -s * 0.22, s * 0.13, s * 0.09, -0.6, 0, TAU); c.fill();
        }
      } else {
        const s = p.size;
        c.rotate(p.rot);
        c.fillStyle = p.color;
        c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(0, 0, s, 0); c.quadraticCurveTo(0, 0, 0, s); c.quadraticCurveTo(0, 0, -s, 0); c.quadraticCurveTo(0, 0, 0, -s); c.fill();
      }
      c.restore();
    }
    c.restore();
    // всплывающие «+5»
    for (const f of st.floaters) {
      const u = f.t / f.dur;
      const a = clamp(f.t / 0.14, 0, 1) * clamp((f.dur - f.t) / 0.4, 0, 1);
      const sc = 0.7 + 0.3 * (1 - Math.pow(1 - clamp(f.t / 0.22, 0, 1), 3)) + (u > 0.15 ? 0.05 * Math.sin(f.t * 7) : 0);
      c.save();
      c.globalAlpha = a;
      c.translate(f.x, f.y); c.scale(sc, sc);
      c.font = `700 ${f.size}px Georgia, "Times New Roman", serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(20, 8, 20, .6)'; c.shadowBlur = 8; c.shadowOffsetY = 2;
      c.fillStyle = f.color;
      c.strokeStyle = 'rgba(60, 22, 42, .45)'; c.lineWidth = 3; c.lineJoin = 'round';
      c.strokeText(f.text, 0, 0); c.fillText(f.text, 0, 0);
      if (f.heart) {
        const tw = c.measureText(f.text).width;
        c.shadowColor = 'transparent';
        heartPath(c, tw / 2 + 13, 2, 17); c.fillStyle = '#ff8fae'; c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(tw / 2 + 10, -2, 1.6, 1.1, -0.5, 0, TAU); c.fill();
      }
      c.restore();
    }
  }

  function drawPerson(c, who, st, time) {
    const pose = window.Game.poseFor(who);
    const ch = who === 'girl' ? st.girl : st.player;
    const blink = ((time + ch.blinkOff) % ch.blinkEvery) < 0.12;
    pose.blink = blink;
    if (who === 'girl') {
      window.Girl.drawShadow(c, ch, pose.mode === 'kiss' ? pose.k : 0);
      window.Girl.draw(c, ch, pose, time);
    } else {
      window.Guy.drawShadow(c, ch);
      window.Guy.draw(c, ch, pose, time);
    }
  }

  function draw(ctx, time, dt) {
    const G = window.Game, st = G.state;
    if (!st) return;

    // 1. Комната, снег, огоньки
    B.draw(ctx, time, dt);

    // 2. Персонажи
    const a = st.anim;
    const forceGirlFirst = st.ambientCuddle || st.snuggle || (a && (a.type === 'hug' || a.type === 'kiss' || a.type === 'gift' || a.type === 'compliment'));
    ctx.save();
    if (forceGirlFirst) {
      drawPerson(ctx, 'girl', st, time);
      drawPerson(ctx, 'guy', st, time);
    } else if (st.player.y >= st.girl.y) {
      drawPerson(ctx, 'girl', st, time);
      drawPerson(ctx, 'guy', st, time);
    } else {
      drawPerson(ctx, 'guy', st, time);
      drawPerson(ctx, 'girl', st, time);
    }
    ctx.restore();

    // 2.5. Нить привязанности между сердцами
    drawBond(ctx, st, time);

    // 3. Подарок в руках / в полёте
    if (a && a.type === 'gift') {
      const prop = G.giftPropState(a, time);
      if (prop) {
        ctx.save();
        ctx.globalAlpha = prop.alpha;
        ctx.translate(prop.x, prop.y); ctx.rotate(prop.rot); ctx.scale(prop.scale, prop.scale);
        // мягкое свечение вокруг подарка
        ctx.fillStyle = A.rg(ctx, 0, 0, 4, 52, [[0, 'rgba(255, 214, 170, .34)'], [1, 'rgba(255, 200, 150, 0)']]);
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fill();
        A.drawGiftIcon(ctx, a.giftId, 0, 0, 1, 1);
        ctx.restore();
      }
    }

    // 4. Облачка
    if (st.started && !st.finale) {
      const an = G.anchors();
      // желание
      drawWish(ctx, st.wishAlpha, an.girl, st.wish, time, st.proximityPulse > 0 ? 1 - st.proximityPulse : 0);
      if (st.bubbles.girl) drawSpeech(ctx, 'girl', st.bubbles.girl, an.girl, time);
      if (st.bubbles.guy) drawSpeech(ctx, 'guy', st.bubbles.guy, an.guy, time);
    }

    // 5. Частицы и всплывающие числа
    drawParticles(ctx, st);

    // 6. Тёплая дымка поверх (очень мягкая)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(640, 310, 40, 640, 360, 520);
    g.addColorStop(0, 'rgba(255, 170, 120, .05)'); g.addColorStop(1, 'rgba(255, 150, 100, 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  window.Renderer = { draw, star };
})();
