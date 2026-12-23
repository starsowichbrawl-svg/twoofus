/* ============ Нежная музыка и звуки — синтез через Web Audio ============ */
(function () {
  'use strict';

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // Тёплая прогрессия: Fmaj7 — Am7 — Dm7 — Bbmaj7
  const CHORDS = [
    { bass: 41, notes: [53, 57, 60, 64], mel: [72, 76, 79, 76, 74, 72, 76, 69] },
    { bass: 45, notes: [57, 60, 64, 67], mel: [76, 79, 84, 79, 76, 74, 72, 76] },
    { bass: 38, notes: [50, 53, 57, 60], mel: [74, 77, 81, 77, 76, 74, 72, 69] },
    { bass: 46, notes: [58, 62, 65, 69], mel: [74, 77, 81, 84, 81, 77, 76, 72] }
  ];
  const BAR = 4.8;

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.delay = null;
      this.muted = false;
      this.musicStarted = false;
      this.timer = null;
      this.nextBar = 0;
      this.barIndex = 0;
    }

    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        this.master.connect(this.ctx.destination);

        // Лёгкое эхо для «стеклянных» нот
        this.delay = this.ctx.createDelay(1.2);
        this.delay.delayTime.value = 0.36;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.26;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.22;
        this.delay.connect(fb); fb.connect(this.delay);
        this.delay.connect(wet); wet.connect(this.master);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.82;
        this.musicGain.connect(this.master);
        this.musicGain.connect(this.delay);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.9;
        this.sfxGain.connect(this.master);
        this.sfxGain.connect(this.delay);
      } catch (e) { this.ctx = null; }
    }

    resume() {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }

    suspend() {
      if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
    }

    setMuted(muted) {
      this.muted = !!muted;
      if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    }

    /* ---------- Музыка ---------- */
    startMusic() {
      if (!this.ctx || this.musicStarted) return;
      this.musicStarted = true;
      this.nextBar = this.ctx.currentTime + 0.15;
      this.barIndex = 0;
      this.timer = setInterval(() => this._schedule(), 260);
      this._schedule();
    }

    _schedule() {
      if (!this.ctx) return;
      while (this.nextBar < this.ctx.currentTime + 1.1) {
        this._scheduleBar(this.barIndex, this.nextBar);
        this.barIndex = (this.barIndex + 1) % CHORDS.length;
        this.nextBar += BAR;
      }
    }

    _scheduleBar(index, t0) {
      const ch = CHORDS[index];
      const c = this.ctx;

      // Мягкая подложка-пэд
      ch.notes.forEach((n, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        const f = c.createBiquadFilter();
        o.type = i % 2 ? 'sine' : 'triangle';
        o.frequency.value = midi(n);
        o.detune.value = (i - 1.5) * 3;
        f.type = 'lowpass'; f.frequency.value = 720; f.Q.value = 0.4;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.028, t0 + 1.4);
        g.gain.setValueAtTime(0.028, t0 + BAR - 1.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + BAR + 1.2);
        o.connect(f); f.connect(g); g.connect(this.musicGain);
        o.start(t0); o.stop(t0 + BAR + 1.4);
      });

      // Тёплый бас
      const bass = c.createOscillator();
      const bg = c.createGain();
      bass.type = 'sine'; bass.frequency.value = midi(ch.bass);
      bg.gain.setValueAtTime(0.0001, t0);
      bg.gain.exponentialRampToValueAtTime(0.07, t0 + 0.12);
      bg.gain.exponentialRampToValueAtTime(0.0001, t0 + BAR - 0.3);
      bass.connect(bg); bg.connect(this.musicGain);
      bass.start(t0); bass.stop(t0 + BAR);

      // Колокольчиковая мелодия
      const step = BAR / 8;
      ch.mel.forEach((n, i) => {
        if (i === 5 && index % 2 === 1) return; // маленькая пауза для дыхания
        const start = t0 + i * step + (i % 2 ? 0.015 : 0);
        this._bell(midi(n), start, 0.045, 1.5, 'sine', this.musicGain);
        if (i % 4 === 0) this._bell(midi(n + 12), start + 0.02, 0.014, 1.9, 'triangle', this.musicGain);
      });
    }

    _bell(freq, t, peak, dur, type, dest) {
      const c = this.ctx;
      if (!c) return;
      const o = c.createOscillator();
      const o2 = c.createOscillator();
      const g = c.createGain();
      const g2 = c.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      o2.type = 'sine'; o2.frequency.value = freq * 2.004; g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest || this.sfxGain);
      o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    }

    /* ---------- Звуковые эффекты ---------- */
    play(name) {
      if (!this.ctx || this.muted) return;
      this.resume();
      const c = this.ctx;
      const t = c.currentTime + 0.01;
      const sfx = this.sfxGain;
      const bell = (n, dt, peak, dur) => this._bell(midi(n), t + dt, peak || 0.11, dur || 1.1, 'sine', sfx);

      switch (name) {
        case 'click':
          bell(84, 0, 0.05, 0.35);
          break;
        case 'softNo':
          bell(69, 0, 0.07, 0.7); bell(65, 0.13, 0.06, 0.9);
          break;
        case 'compliment':
          bell(76, 0, 0.09, 0.9); bell(81, 0.1, 0.08, 1.1);
          break;
        case 'gift':
          bell(79, 0, 0.09, 0.8); bell(84, 0.09, 0.09, 0.9); bell(88, 0.18, 0.08, 1.2); bell(84, 0.3, 0.05, 1.0);
          break;
        case 'hug':
          bell(72, 0, 0.075, 1.3); bell(76, 0.16, 0.065, 1.4); bell(79, 0.32, 0.055, 1.6);
          break;
        case 'kiss':
          this._pop(t, 0.2);
          bell(81, 0.08, 0.08, 0.9); bell(85, 0.17, 0.08, 1.0); bell(88, 0.26, 0.075, 1.2); bell(93, 0.38, 0.05, 1.5);
          break;
        case 'level':
          [72, 76, 79, 84, 88].forEach((n, i) => bell(n, i * 0.085, 0.075, 1.35));
          break;
        case 'finale':
          [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => bell(n, i * 0.12, 0.085, 2.4));
          break;
        default: break;
      }
    }

    _pop(t, gain) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(620, t);
      o.frequency.exponentialRampToValueAtTime(170, t + 0.11);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.14, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(this.sfxGain);
      o.start(t); o.stop(t + 0.2);
    }
  }

  window.SoundEngine = SoundEngine;
})();
