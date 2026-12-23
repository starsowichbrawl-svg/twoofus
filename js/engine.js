/* ============ Игровая логика: забота, объятия, поцелуи и финал ============ */
(function () {
  'use strict';
  const A = window.Art;
  const { clamp } = A;
  const W = 1280, H = 720;
  const SAVE_KEY = 'two-of-us-save-v2';

  const NEAR = 175;
  const KISS_MIN = 25;
  const KISS_MOOD = 40;
  const BOUNDS = { pxMin: 386, pxMax: 934, gxMin: 392, gxMax: 920, yMin: 594, yMax: 622 };

  const STAGES = [
    { min: 0, name: 'Искра', hint: 'Подойди к ней, скажи комплимент или подари что-нибудь' },
    { min: 25, name: 'Тепло', hint: 'Она уже тянется за тобой — можно обнять и поцеловать' },
    { min: 50, name: 'Доверие', hint: 'Рядом с тобой ей спокойнее — и она идёт следом' },
    { min: 75, name: 'Влюблённость', hint: 'Ей трудно без тебя — скоро сама прижмётся обняться' },
    { min: 100, name: 'Навсегда', hint: 'Ты — её самое любимое место на свете' }
  ];
  const STAGE_HINTS = [
    'Подойди к ней, скажи комплимент или подари что-нибудь',
    'Она уже тянется за тобой — можно обнять и поцеловать',
    'Рядом с тобой ей спокойнее — и она идёт следом',
    'Ей трудно без тебя — скоро сама прижмётся обняться',
    'Ты — её самое любимое место на свете'
  ];

  // Привязанность: с какой близости она идёт следом и с какой дистанции начинает тосковать
  const FOLLOW_MIN = 25;
  const MISS_DIST = 236;

  const COOLDOWNS = { gift: 2.6, compliment: 2.0, hug: 5.0, kiss: 6.0 };
  const DURATIONS = { gift: 2.4, compliment: 2.1, hug: 2.9, kiss: 2.95 };
  const TWEEN = 0.42;

  const GIFTS = [
    { id: 'flowers', name: 'Белые лилии', desc: 'знак нежности', full: 'Букет белых лилий',
      wish: 'Хочется белых лилий…',
      lineWish: 'Белые лилии… такие нежные и чистые, как наша любовь. Спасибо, любимый!',
      line: 'Какие красивые лилии! Спасибо, любимый.' },
    { id: 'tea', name: 'Чай с малиной', desc: 'согревает', full: 'Тёплый чай с малиной',
      wish: 'Согреться бы чаем с малиной…',
      lineWish: 'Ммм, тёплый… Ты будто прочитал мои мысли. Спасибо!',
      line: 'Спасибо, милый. Сейчас согреюсь.' },
    { id: 'chocolate', name: 'Шоколад', desc: 'к чаю', full: 'Шоколад ручной работы',
      wish: 'Так хочется шоколада…',
      lineWish: 'Сладкий… но ты всё равно слаще. Спасибо, любимый!',
      line: 'Ой, шоколад! Спасибо, милый.' },
    { id: 'plush', name: 'Зайка', desc: 'мягкий друг', full: 'Плюшевый зайка',
      wish: 'Обнять бы мягкого зайку…',
      lineWish: 'Он такой мягкий! Теперь у меня два самых любимых… и ты, и зайка.',
      line: 'Какой хорошенький! Спасибо, милый.' }
  ];
  const GIFT_MAP = Object.fromEntries(GIFTS.map(g => [g.id, g]));

  const COMPLIMENTS = [
    { say: 'Ты сегодня особенно красивая.', reply: 'Ты заставляешь меня краснеть…' },
    { say: 'Твоя улыбка — моё любимое место.', reply: 'Глупый… говори ещё.' },
    { say: 'У тебя самые нежные глаза на свете.', reply: 'А у тебя — самые честные. Я верю.' },
    { say: 'С тобой даже тишина звучит тепло.', reply: 'Тогда давай помолчим вместе…' },
    { say: 'Я счастлив, когда ты рядом.', reply: 'Я тоже. Больше, чем говорю.' },
    { say: 'В целом мире нет никого роднее тебя.', reply: 'И не будет. Я рядом.' },
    { say: 'Ты — самое красивое, что случилось со мной.', reply: 'Прекрати… у меня уже щёки горят.' },
    { say: 'Мне нравится, как ты улыбаешься, когда думаешь, что я не смотрю.', reply: 'А я и не прячусь. Смотри.' },
    { say: 'Ты как тёплый свет в этом вечере.', reply: 'А ты — как дом, в который хочется возвращаться.' },
    { say: 'Спасибо, что ты есть.', reply: 'Это тебе спасибо, что выбрал меня.' },
    { say: 'Мне хочется беречь твою улыбку.', reply: 'Тогда не отпускай её. И меня.' },
    { say: 'Рядом с тобой весь мир становится тише и добрее.', reply: 'Потому что это наш с тобой мир.' }
  ];
  const HUG_LINES = [
    'Самое любимое место на свете — в твоих объятиях.',
    'Я чувствую себя в безопасности, когда ты рядом.',
    'Не отпускай меня ещё немного…',
    'Ты обнимаешь так, будто весь мир может подождать.',
    'В твоих руках тише, чем где-либо.',
    'Мне так тепло… Спасибо, что ты рядом.'
  ];
  const KISS_LINES = [
    'Я люблю тебя. Больше всего на свете.',
    'Твои губы — как самое тёплое «доброе утро».',
    'С тобой хочется остановить время.',
    'Поцелуй меня ещё раз… Только не торопись.',
    'Я бы выбирала тебя в каждой жизни.'
  ];
  const REFUSE_LINES = [
    'Не так быстро, милый… Сначала согрей меня заботой.',
    'Поцелуи — для самых близких моментов. Побудь со мной ещё чуть-чуть…',
    'Ещё чуть-чуть нежности, и я растаю…'
  ];
  const REFUSE_MOOD = 'Мне немного не хватает тепла… Обними меня, хорошо?';
  const AMBIENT_LINES = [
    'Какой тёплый вечер…',
    'Снег за окном будто замедлил время.',
    'Я так рада, что ты рядом.',
    'Знаешь, с тобой даже тишина уютная.',
    'Люблю такие тихие вечера. Наши.',
    'Ты всегда так смотришь… Мне нравится.',
    'Кажется, этот вечер я запомню навсегда.'
  ];
  // Тоска вдали — тем сильнее, чем крепче привязанность
  const MISS_LINES = [
    'Где же ты? Мне так пусто без тебя…',
    'Возвращайся скорее, я уже скучаю…',
    'Без тебя и вечер какой-то холодный…',
    'Я всё поглядываю туда, где ты стоял…',
    'Подойди ко мне, пожалуйста… Я скучаю.',
    'Мне тебя не хватает… Очень.'
  ];
  const RETURN_LINES = [
    'Ты вернулся! Я так соскучилась…',
    'Вот и ты… Сразу стало теплее.',
    'Как хорошо, что ты снова рядом!',
    'Я уже начала скучать… Не уходи так надолго.',
    'Ты здесь… Теперь всё хорошо.'
  ];
  const SNUGGLE_LINES = [
    'Можно я просто прижмусь к тебе?',
    'Мне так тепло рядом с тобой…',
    'Кажется, я приросла к тебе сердцем…',
    'Я уже не могу без твоих объятий…',
    'Я не могу без тебя и минуты…',
    'Можно я побуду рядом? Минуточку…'
  ];

  const Game = {
    W, H, NEAR, KISS_MIN, KISS_MOOD, BOUNDS, STAGES, STAGE_HINTS, FOLLOW_MIN, MISS_DIST,
    COOLDOWNS, DURATIONS, GIFTS, GIFT_MAP,
    COMPLIMENTS, HUG_LINES, KISS_LINES, AMBIENT_LINES, MISS_LINES, RETURN_LINES, SNUGGLE_LINES,
    hooks: {},
    state: null,
    decks: {},
  };

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function makeDeck(len) { return shuffle([...Array(len).keys()]); }
  Game.resetDecks = function () {
    Game.decks = {
      compliment: makeDeck(COMPLIMENTS.length), hug: makeDeck(HUG_LINES.length), kiss: makeDeck(KISS_LINES.length),
      ambient: makeDeck(AMBIENT_LINES.length), refuse: makeDeck(REFUSE_LINES.length),
      miss: makeDeck(MISS_LINES.length), return: makeDeck(RETURN_LINES.length), snuggle: makeDeck(SNUGGLE_LINES.length)
    };
  };
  function deckPick(name, arr) {
    let d = Game.decks[name];
    if (!d || !d.length) { d = Game.decks[name] = makeDeck(arr.length); }
    const i = d.pop();
    if (d.length && d[d.length - 1] === i) { // не повторять подряд
      const j = Math.floor(Math.random() * d.length);
      [d[d.length - 1], d[j]] = [d[j], d[d.length - 1]];
    }
    return arr[i];
  }
  Game.deckPick = deckPick;

  function freshState() {
    return {
      started: false, finale: false, freePlay: false, finaleDelay: 0, anim: null,
      closeness: 0, mood: 62, wish: 'flowers', stage: 0,
      cooldowns: { gift: 0, compliment: 0, hug: 0, kiss: 0 },
      stats: { hugs: 0, kisses: 0, gifts: 0, compliments: 0, time: 0 },
      player: { x: 772, y: 608, dir: -1, scale: 1.2, walk: 0, moving: false, blinkOff: 0.6, blinkEvery: 3.7 },
      girl: { x: 630, y: 604, dir: 1, scale: 1.25, walk: 0, moving: false, blinkOff: 2.2, blinkEvery: 4.4 },
      bubbles: { girl: null, guy: null },
      speeches: [],
      particles: [], floaters: [],
      clock: 0, nextAmbient: 15, ambientCuddle: false,
      // привязанность: её порывы, тоска вдали и общие объятия
      nextSnuggle: 18, snuggle: null, missTimer: 0, missPending: false, returnPending: false, nextMissLine: 0,
      wishAlpha: 0, proximityPulse: 0,
      lastRewardTime: -10, freeHeartTimer: 0
    };
  }

  Game.freshState = freshState;

  Game.reset = function (started) {
    Game.state = freshState();
    Game.resetDecks();
    Game.state.wish = GIFTS[Math.floor(Math.random() * GIFTS.length)].id;
    if (started) {
      Game.state.started = true;
      Game.state.nextAmbient = 15;
    }
    return Game.state;
  };

  Game.stageIndexFor = function (c) {
    let idx = 0;
    for (let i = 0; i < STAGES.length; i++) if (c >= STAGES[i].min) idx = i;
    return idx;
  };

  Game.pickWish = function (prev) {
    const pool = GIFTS.filter(g => g.id !== prev);
    return pool[Math.floor(Math.random() * pool.length)].id;
  };

  /* ---------- Сохранение ---------- */
  Game.readSave = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== 1) return null;
      if (!(s.closeness > 0 && s.closeness < 100)) return null;
      if (!GIFT_MAP[s.wish]) return null;
      return s;
    } catch (e) { return null; }
  };
  Game.save = function () {
    const st = Game.state;
    try {
      if (!st || !st.started || st.finale || st.freePlay || st.closeness <= 0 || st.closeness >= 100) return;
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 1, closeness: st.closeness, mood: Math.round(st.mood), wish: st.wish, stats: st.stats
      }));
    } catch (e) { /* приватный режим — просто играем без сохранения */ }
  };
  Game.clearSave = function () { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} };

  Game.startFresh = function () {
    Game.reset(true);
    Game.hooks.onStart && Game.hooks.onStart();
    return Game.state;
  };

  Game.startFromSave = function (saved) {
    Game.reset(false);
    const st = Game.state;
    st.started = true;
    st.closeness = clamp(Math.round(saved.closeness), 0, 99);
    st.mood = clamp(Math.round(saved.mood || 60), 15, 100);
    st.wish = GIFT_MAP[saved.wish] ? saved.wish : st.wish;
    if (saved.stats) {
      ['hugs', 'kisses', 'gifts', 'compliments'].forEach(k => { st.stats[k] = Math.max(0, parseInt(saved.stats[k], 10) || 0); });
      st.stats.time = Math.max(0, Number(saved.stats.time) || 0);
    }
    st.stage = Game.stageIndexFor(st.closeness);
    st.nextAmbient = 16;
    st.nextSnuggle = 14;
    st.nextMissLine = 10;
    Game.hooks.onStart && Game.hooks.onStart();
    return st;
  };

  /* ---------- Речь и облачка ---------- */
  Game.sayDur = function (text, min) { return clamp(text.length * 0.054 + 0.95, min || 2.0, 4.4); };

  Game.clearSpeech = function () {
    const st = Game.state;
    st.speeches.length = 0;
    st.bubbles.girl = null; st.bubbles.guy = null;
  };

  Game.say = function (who, text, delay, dur) {
    const st = Game.state;
    const d = dur || Game.sayDur(text, 2.1);
    st.speeches.push({ who, text, delay: delay || 0, left: d, dur: d, started: false, bubble: null });
  };

  function updateSpeech(dt) {
    const st = Game.state;
    for (const who of ['girl', 'guy']) {
      const b = st.bubbles[who];
      if (b) { b.left -= dt; if (b.left <= 0) st.bubbles[who] = null; }
    }
    for (let i = st.speeches.length - 1; i >= 0; i--) {
      const sp = st.speeches[i];
      if (sp.delay > 0) { sp.delay -= dt; if (sp.delay > 0) continue; }
      if (!sp.started) {
        sp.started = true;
        const b = { text: sp.text, left: sp.dur, total: sp.dur };
        sp.bubble = b;
        st.bubbles[sp.who] = b;
        if (Game.hooks.speak) Game.hooks.speak(sp.who, sp.text);
      }
      sp.left -= dt;
      if (sp.left <= 0) {
        if (st.bubbles[sp.who] === sp.bubble) st.bubbles[sp.who] = null;
        st.speeches.splice(i, 1);
      }
    }
  }
  Game.updateSpeech = updateSpeech;

  /* ---------- Частицы и всплывающие числа ---------- */
  const HEART_COLORS = ['#ff8fae', '#ffb2c6', '#ff6e94', '#ffd0bf', '#ffe1d2', '#f7a8c0'];
  const SPARK_COLORS = ['#ffe3a8', '#fff3dc', '#ffb8c8', '#ffd08f'];

  Game.spawnHearts = function (x, y, n, opt) {
    const st = Game.state; if (!st) return;
    opt = opt || {};
    for (let i = 0; i < n; i++) {
      if (st.particles.length > 300) st.particles.shift();
      const ang = opt.burst != null ? (-Math.PI / 2 + (Math.random() - 0.5) * (opt.burst || 2.6)) : -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const sp = (opt.speed || 55) * (0.45 + Math.random() * 0.9);
      const size = (opt.big ? 17 : 11) * (0.65 + Math.random() * 0.75);
      st.particles.push({
        kind: 'heart', x: x + (Math.random() - 0.5) * (opt.spread || 46), y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 24, vy: Math.sin(ang) * sp - (opt.up || 26) * Math.random(),
        g: -14 - Math.random() * 16, drag: 0.985, wob: 0.7 + Math.random() * 1.2, wph: Math.random() * 6,
        life: (opt.life || 1.7) * (0.75 + Math.random() * 0.5), max: 0, size, rot: (Math.random() - 0.5) * 0.6, vr: (Math.random() - 0.5) * 1.2,
        color: opt.color || HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)], outline: Math.random() < 0.22, dot: Math.random() < 0.2
      });
      const p = st.particles[st.particles.length - 1]; p.max = p.life;
    }
  };

  Game.spawnSparkles = function (x, y, n, opt) {
    const st = Game.state; if (!st) return;
    opt = opt || {};
    for (let i = 0; i < n; i++) {
      if (st.particles.length > 300) st.particles.shift();
      const ang = Math.random() * Math.PI * 2, sp = (opt.speed || 70) * (0.3 + Math.random());
      st.particles.push({
        kind: 'spark', x: x + (Math.random() - 0.5) * (opt.spread || 60), y: y + (Math.random() - 0.5) * (opt.spreadY || 46),
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 16, g: 24, drag: 0.965, life: 0.65 + Math.random() * 0.65, max: 0,
        size: (opt.size || 7) * (0.55 + Math.random() * 0.9), rot: Math.random() * 2, vr: (Math.random() - 0.5) * 3,
        color: (opt.colors || SPARK_COLORS)[Math.floor(Math.random() * (opt.colors || SPARK_COLORS).length)]
      });
      const p = st.particles[st.particles.length - 1]; p.max = p.life;
    }
  };

  Game.spawnRing = function (x, y, opt) {
    const st = Game.state; if (!st) return;
    opt = opt || {};
    st.particles.push({ kind: 'ring', x, y, life: opt.life || 0.7, max: opt.life || 0.7, size: opt.size || 26, grow: opt.grow || 95, color: opt.color || '#ffb3c6', line: opt.line || 3 });
  };

  Game.spawnFloat = function (x, y, text, opt) {
    const st = Game.state; if (!st) return;
    opt = opt || {};
    st.floaters.push({ x: clamp(x, 60, 1220), y, text: String(text), t: 0, dur: opt.dur || 1.55, color: opt.color || '#ffe5d8', size: opt.size || 23, heart: opt.heart !== false });
  };

  Game.ambientHearts = function (dt) {
    // редкие сердечки для заглавного экрана и финала
    const st = Game.state; if (!st) return;
    st.freeHeartTimer -= dt;
    if (st.freeHeartTimer <= 0) {
      st.freeHeartTimer = 0.55 + Math.random() * 0.6;
      const x = 420 + Math.random() * 520, y = 520 + Math.random() * 90;
      Game.spawnHearts(x, y, 1, { spread: 0, speed: 25, up: 26, life: 2.6, big: true });
    }
  };

  Game.updateFx = function (dt) {
    const st = Game.state; if (!st) return;
    for (let i = st.particles.length - 1; i >= 0; i--) {
      const p = st.particles[i];
      p.life -= dt;
      if (p.life <= 0) { st.particles.splice(i, 1); continue; }
      if (p.kind !== 'ring') {
        p.vy += (p.g || 0) * dt;
        p.vx *= Math.pow(p.drag || 0.98, dt * 60);
        p.x += (p.vx + (p.kind === 'heart' ? Math.sin((p.life + p.wph) * 2.6) * 16 * (p.wob || 1) : 0)) * dt;
        p.y += p.vy * dt;
        p.rot += (p.vr || 0) * dt;
      }
    }
    for (let i = st.floaters.length - 1; i >= 0; i--) {
      const f = st.floaters[i];
      f.t += dt; f.y -= dt * 30;
      if (f.t >= f.dur) st.floaters.splice(i, 1);
    }
  };

  /* ---------- Награды и уровни ---------- */
  Game.addReward = function (closeness, mood) {
    const st = Game.state;
    const beforeC = st.closeness, beforeM = st.mood, beforeStage = st.stage;
    st.closeness = clamp(Math.round((st.closeness + closeness) * 10) / 10, 0, 100);
    st.mood = clamp(st.mood + mood, 0, 100);
    const newStage = Game.stageIndexFor(st.closeness);
    const rw = {
      closeness: Math.round((st.closeness - beforeC) * 10) / 10,
      mood: Math.round((st.mood - beforeM) * 10) / 10,
      stageBefore: beforeStage, stageAfter: newStage, leveled: newStage > beforeStage
    };
    st.stage = newStage;
    if (rw.leveled && Game.hooks.afterReward) Game.hooks.afterReward(rw);
    return rw;
  };

  /* ---------- Взаимодействия ---------- */
  Game.paused = function () { return Game.hooks.isPaused ? Game.hooks.isPaused() : false; };
  Game.canAct = function () {
    const st = Game.state;
    return !!(st && st.started && !st.finale && !st.anim && !Game.paused());
  };
  Game.distance = function () {
    const st = Game.state;
    return Math.hypot(st.player.x - st.girl.x, (st.player.y - st.girl.y) * 1.1);
  };
  Game.isNear = function () { return Game.distance() <= NEAR; };

  function blockAmbient() {
    const st = Game.state;
    st.nextAmbient = st.clock + 21;
    // любое действие или объятие прерывает её порыв прижаться
    st.snuggle = null;
    st.nextSnuggle = st.clock + 12 + Math.random() * 9;
    st.returnPending = false;
  }

  function nearCheck() {
    const st = Game.state;
    if (Game.distance() > NEAR) {
      st.proximityPulse = 1;
      if (Game.hooks.toast) Game.hooks.toast('Подойди к любимой поближе ♥', '', 1.9);
      if (Game.hooks.sound) Game.hooks.sound('softNo');
      return false;
    }
    return true;
  }

  Game.openGift = function () {
    const st = Game.state;
    if (!Game.canAct() || st.cooldowns.gift > 0) return;
    if (!nearCheck()) return;
    if (Game.hooks.toggleTray) Game.hooks.toggleTray();
  };

  Game.compliment = function () {
    const st = Game.state;
    if (!Game.canAct() || st.cooldowns.compliment > 0) return false;
    if (!nearCheck()) return false;
    if (Game.hooks.closeTray) Game.hooks.closeTray();
    Game.clearSpeech();
    blockAmbient();
    const c = deckPick('compliment', COMPLIMENTS);
    st.cooldowns.compliment = COOLDOWNS.compliment;
    st.stats.compliments++;
    const rw = Game.addReward(5, 7);
    const gd = Game.sayDur(c.say, 1.7), rd = Game.sayDur(c.reply, 2.2);
    Game.say('guy', c.say, 0.14, gd);
    Game.say('girl', c.reply, 0.14 + gd + 0.1, rd);
    st.anim = { type: 'compliment', t: 0, dur: DURATIONS.compliment, kIn: 0.24, kOut: 0.3, reward: rw, ev1: false };
    if (Game.hooks.sound) Game.hooks.sound('compliment');
    return true;
  };

  Game.gift = function (id) {
    const st = Game.state;
    const gift = GIFT_MAP[id];
    if (!gift || !Game.canAct() || st.cooldowns.gift > 0) return false;
    if (!nearCheck()) return false;
    if (Game.hooks.closeTray) Game.hooks.closeTray();
    Game.clearSpeech();
    blockAmbient();
    st.cooldowns.gift = COOLDOWNS.gift;
    st.stats.gifts++;
    const g = st.girl, p = st.player;
    const side = p.x >= g.x ? 1 : -1;
    const mid = clamp((g.x + p.x) / 2, 394, 898);
    let gxT, pxT;
    if (side === 1) { gxT = clamp(mid - 52, 392, 840); pxT = clamp(gxT + 108, 392, 934); }
    else { pxT = clamp(mid - 52, 386, 830); gxT = clamp(pxT + 108, 400, 924); }
    const ty = clamp((g.y + p.y) / 2, 598, 616);
    g.dir = side; p.dir = -side;
    st.anim = {
      type: 'gift', t: 0, dur: DURATIONS.gift, tween: TWEEN, kIn: 0.34, kOut: 0.34,
      from: { gx: g.x, gy: g.y, px: p.x, py: p.y },
      to: { gx: gxT, gy: ty, px: pxT, py: ty },
      side, giftId: id, matched: st.wish === id, ev1: false, reward: null
    };
    if (Game.hooks.sound) Game.hooks.sound('click');
    return true;
  };

  Game.hug = function () {
    const st = Game.state;
    if (!Game.canAct() || st.cooldowns.hug > 0) return false;
    if (!nearCheck()) return false;
    if (Game.hooks.closeTray) Game.hooks.closeTray();
    Game.clearSpeech();
    blockAmbient();
    const lowMood = st.mood < 35;
    st.cooldowns.hug = COOLDOWNS.hug;
    st.stats.hugs++;
    const rw = Game.addReward(lowMood ? 6 : 9, lowMood ? 13 : 8);
    const g = st.girl, p = st.player;
    const mid = clamp((g.x + p.x) / 2, 394, 898);
    const ty = clamp((g.y + p.y) / 2, 598, 616);
    g.dir = 1; p.dir = -1;
    st.anim = {
      type: 'hug', t: 0, dur: DURATIONS.hug, tween: TWEEN, kIn: 0.4, kOut: 0.38,
      from: { gx: g.x, gy: g.y, px: p.x, py: p.y },
      to: { gx: mid - 24, gy: ty, px: mid + 28, py: ty },
      reward: rw, ev1: false
    };
    return true;
  };

  Game.kiss = function () {
    const st = Game.state;
    if (!Game.canAct() || st.cooldowns.kiss > 0) return false;
    if (!nearCheck()) return false;
    if (Game.hooks.closeTray) Game.hooks.closeTray();
    Game.clearSpeech();
    blockAmbient();
    if (st.closeness < KISS_MIN) {
      st.cooldowns.kiss = 1.8;
      Game.say('girl', deckPick('refuse', REFUSE_LINES), 0.06, 2.7);
      if (Game.hooks.toast) Game.hooks.toast(`Поцелуй станет возможен при близости ${KISS_MIN}% — согрей её заботой ♥`, '', 2.7);
      if (Game.hooks.sound) Game.hooks.sound('softNo');
      return false;
    }
    if (st.mood < KISS_MOOD) {
      st.cooldowns.kiss = 1.8;
      Game.say('girl', REFUSE_MOOD, 0.06, 2.6);
      if (Game.hooks.toast) Game.hooks.toast(`Ей нужно чуть больше тепла: подними настроение до ${KISS_MOOD}`, '', 2.6);
      if (Game.hooks.sound) Game.hooks.sound('softNo');
      return false;
    }
    st.cooldowns.kiss = COOLDOWNS.kiss;
    st.stats.kisses++;
    const rw = Game.addReward(14, 10);
    const g = st.girl, p = st.player;
    const mid = clamp((g.x + p.x) / 2, 394, 898);
    const ty = clamp((g.y + p.y) / 2, 598, 616);
    g.dir = 1; p.dir = -1;
    st.anim = {
      type: 'kiss', t: 0, dur: DURATIONS.kiss, tween: TWEEN, kIn: 0.42, kOut: 0.42,
      from: { gx: g.x, gy: g.y, px: p.x, py: p.y },
      to: { gx: mid - 22, gy: ty, px: mid + 23, py: ty },
      reward: rw, ev1: false
    };
    return true;
  };

  /* ---------- События внутри анимаций ---------- */
  function giftPropFinal(anim) {
    const st = Game.state;
    return { x: st.girl.x + anim.side * 25, y: st.girl.y - 126 * st.girl.scale };
  }

  function animEvents(a) {
    const st = Game.state;
    if (a.type === 'compliment' && !a.ev1 && a.t >= 0.35) {
      a.ev1 = true;
      const g = st.girl;
      Game.spawnHearts(g.x, g.y - 196, 5, { spread: 46, speed: 42, up: 36, life: 1.6 });
      Game.spawnSparkles(g.x, g.y - 192, 6, { spread: 52, size: 6 });
      Game.spawnFloat(g.x + (st.player.x >= g.x ? 46 : -46), g.y - 216, `+${a.reward.closeness}`, { color: '#ffd7dd' });
    } else if (a.type === 'hug' && !a.ev1 && a.t >= 0.66) {
      a.ev1 = true;
      const mid = clamp((st.girl.x + st.player.x) / 2, 360, 920);
      const cy = (st.girl.y + st.player.y) / 2 - 176;
      Game.spawnHearts(mid + 8, cy + 10, 11, { spread: 86, speed: 58, burst: 2.5, up: 46, big: true, life: 1.9 });
      Game.spawnSparkles(mid, cy, 13, { spread: 96, size: 7.5 });
      Game.spawnRing(mid, cy + 8, { size: 22, grow: 86, life: 0.75, color: 'rgba(255, 190, 204, .8)' });
      Game.spawnFloat(mid + 66, cy - 40, `+${a.reward.closeness}`, { color: '#ffd7dd' });
      if (Game.hooks.sound) Game.hooks.sound('hug');
      Game.say('girl', deckPick('hug', HUG_LINES), 0.14, 2.55);
      a.lineSpoken = true;
    } else if (a.type === 'kiss' && !a.ev1 && a.t >= 0.7) {
      a.ev1 = true;
      const mid = clamp((st.girl.x + st.player.x) / 2, 360, 920);
      const cy = (st.girl.y + st.player.y) / 2 - 202;
      Game.spawnHearts(mid, cy + 2, 20, { spread: 110, speed: 76, burst: 3.0, up: 58, big: true, life: 2.2 });
      Game.spawnSparkles(mid, cy, 26, { spread: 120, spreadY: 80, size: 8.5, speed: 95 });
      Game.spawnSparkles(mid, cy, 8, { spread: 150, spreadY: 90, size: 5, colors: ['#ffffff', '#ffe9c4'], speed: 40 });
      Game.spawnRing(mid, cy + 6, { size: 20, grow: 130, life: 0.85, color: 'rgba(255, 170, 195, .9)', line: 3.4 });
      Game.spawnRing(mid, cy + 6, { size: 10, grow: 80, life: 0.7, color: 'rgba(255, 225, 200, .8)', line: 2.2 });
      Game.spawnFloat(mid + 78, cy - 46, `+${a.reward.closeness}`, { color: '#ffe0c2', size: 26 });
      if (Game.hooks.sound) Game.hooks.sound('kiss');
      Game.say('girl', deckPick('kiss', KISS_LINES), 0.16, 2.6);
      a.lineSpoken = true;
    } else if (a.type === 'gift' && !a.ev1 && a.t >= 0.88) {
      a.ev1 = true;
      const gift = GIFT_MAP[a.giftId];
      const fp = giftPropFinal(a);
      const rw = Game.addReward(a.matched ? 15 : 8, a.matched ? 13 : 9);
      a.reward = rw;
      Game.spawnHearts(fp.x, fp.y, a.matched ? 13 : 7, { spread: 54, speed: 56, burst: 2.4, up: 44, big: true, life: 1.8 });
      Game.spawnSparkles(fp.x, fp.y - 4, a.matched ? 20 : 9, { spread: 70, spreadY: 55, size: 7.5 });
      Game.spawnRing(fp.x, fp.y, { size: 16, grow: a.matched ? 100 : 55, life: 0.7, color: a.matched ? 'rgba(255, 214, 160, .9)' : 'rgba(255, 190, 204, .7)' });
      Game.spawnFloat(st.girl.x + a.side * 54, st.girl.y - 214, `+${rw.closeness}`, { color: a.matched ? '#ffe0ad' : '#ffd7dd', size: a.matched ? 27 : 23, heart: true });
      if (a.matched) st.wish = Game.pickWish(st.wish);
      Game.say('girl', a.matched ? gift.lineWish : gift.line, 0.06, Game.sayDur(a.matched ? gift.lineWish : gift.line, 2.3));
      if (Game.hooks.sound) Game.hooks.sound('gift');
      if (a.matched && Game.hooks.toast) Game.hooks.toast('Желание исполнено! +15 ♥', 'gold', 2.3);
      if (a.matched && Game.hooks.onWishFulfilled) Game.hooks.onWishFulfilled();
    }
  }

  function applyTween(a) {
    if (!a.to || !a.from) return;
    const u = 1 - Math.pow(1 - clamp(a.t / (a.tween || 0.4), 0, 1), 3);
    const st = Game.state;
    st.girl.x = a.from.gx + (a.to.gx - a.from.gx) * u;
    st.girl.y = a.from.gy + (a.to.gy - a.from.gy) * u;
    st.player.x = a.from.px + (a.to.px - a.from.px) * u;
    st.player.y = a.from.py + (a.to.py - a.from.py) * u;
  }

  function finishAnim(a) {
    const st = Game.state;
    if (a.to) {
      st.girl.x = a.to.gx; st.girl.y = a.to.gy; st.player.x = a.to.px; st.player.y = a.to.py;
    }
    st.anim = null;
    blockAmbient();
    if (a.type === 'kiss' && !a.lineSpoken && a.ev1 === false) {
      // страховка, если кадры пропущены
    }
    if (Game.hooks.afterAnim) Game.hooks.afterAnim(a);
  }

  /* ---------- Движение ---------- */
  function updateMovement(dt) {
    const st = Game.state;
    const p = st.player, g = st.girl;
    const move = Game.hooks.getMove ? Game.hooks.getMove() : { x: 0, y: 0 };
    let dx = move.x, dy = move.y;
    if (dx || dy) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      if (Game.hooks.closeTray) Game.hooks.closeTray();
      // если ты пошёл — её порыв обняться прерывается
      if (st.snuggle) { st.snuggle = null; st.nextSnuggle = Math.max(st.nextSnuggle, st.clock + 12); }
      p.x = clamp(p.x + dx * 242 * dt, BOUNDS.pxMin, BOUNDS.pxMax);
      p.y = clamp(p.y + dy * 128 * dt, BOUNDS.yMin, BOUNDS.yMax);
      p.walk += dt * 10.5;
      p.moving = true;
      if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
    } else {
      p.moving = false;
      p.dir = g.x >= p.x ? 1 : -1;
    }
    g.moving = false;
    g.dir = p.x >= g.x ? 1 : -1;
  }

  /* ---------- Привязанность: она тянется следом, тоскует вдали и сама ищет объятий ---------- */
  // Комфортная дистанция, которую она держит рядом с тобой (0 — ещё не следует)
  function followDist(c) {
    if (c < FOLLOW_MIN) return 0;
    const u = clamp((c - FOLLOW_MIN) / (100 - FOLLOW_MIN), 0, 1);
    return A.lerp(156, 84, u);
  }
  Game.followDist = followDist;

  function updateAttachment(dt) {
    const st = Game.state;
    const g = st.girl, p = st.player;
    const c = st.closeness;
    const a = clamp(c / 100, 0, 1);
    const dist = Game.distance();

    if (st.snuggle) {
      // 1. Её порыв прижаться: сама подходит вплотную и обнимает
      const sn = st.snuggle;
      sn.t += dt;
      const w = clamp(sn.t / 0.5, 0, 1);
      const e = w * w * (3 - 2 * w);
      g.x = clamp(sn.fromX + (sn.toX - sn.fromX) * e, BOUNDS.gxMin, BOUNDS.gxMax);
      g.y = clamp(sn.fromY + (sn.toY - sn.fromY) * e, BOUNDS.yMin, BOUNDS.yMax);
      g.moving = w < 1 && Math.abs(sn.toX - sn.fromX) > 1.5;
      g.dir = p.x >= g.x ? 1 : -1;
      if (!sn.ev && sn.t >= 0.42) {
        sn.ev = true;
        const line = deckPick('snuggle', SNUGGLE_LINES);
        Game.say('girl', line, 0.02, Game.sayDur(line, 2.2));
        Game.spawnHearts((g.x + p.x) / 2, (g.y + p.y) / 2 - 186, 7, { spread: 64, speed: 42, up: 40, life: 1.7 });
        if (Game.hooks.sound) Game.hooks.sound('hug');
      }
      if (sn.t >= sn.dur) {
        st.snuggle = null;
        st.nextSnuggle = st.clock + 15 + Math.random() * 9;
      }
    } else {
      // 2. Она идёт следом, а с ростом близости держится всё ближе и спешит всё быстрее
      const hold = followDist(c);
      if (hold > 0 && dist > hold + 8) {
        const u = clamp((c - FOLLOW_MIN) / (100 - FOLLOW_MIN), 0, 1);
        const sideTo = p.x >= g.x ? -1 : 1;
        const targetX = clamp(p.x + sideTo * hold, BOUNDS.gxMin, BOUNDS.gxMax);
        const targetY = clamp(p.y, BOUNDS.yMin, BOUNDS.yMax);
        const ddx = targetX - g.x, ddy = (targetY - g.y) * 0.7;
        const len = Math.hypot(ddx, ddy);
        if (len > 0.6) {
          const speed = A.lerp(78, 196, u);
          const step = Math.min(len, speed * dt);
          g.x = clamp(g.x + ddx / len * step, BOUNDS.gxMin, BOUNDS.gxMax);
          g.y = clamp(g.y + ddy / len * step, BOUNDS.yMin, BOUNDS.yMax);
          g.walk += dt * (9 + u * 2.6);
          g.moving = true;
        }
      }
    }

    // 3. Настроение: рядом с любимым теплеет, а вдали тоска тем сильнее, чем крепче привязанность
    const nearZone = dist <= NEAR;
    let moodDelta;
    if (nearZone) {
      const warm = clamp((c - 40) / 60, 0, 1);
      moodDelta = -0.24 * (1 - warm) + warm * (0.12 + 0.22 * a);
    } else {
      moodDelta = -(0.24 + 0.4 * a + 0.3 * a * a);
    }
    st.mood = clamp(st.mood + moodDelta * dt, 15, 100);

    // 4. Тоска в разлуке и радость встречи
    const apart = c >= FOLLOW_MIN && dist > MISS_DIST;
    const canTalk = !st.snuggle && !st.bubbles.girl && !st.bubbles.guy && st.speeches.length === 0;
    if (apart) {
      st.missTimer += dt;
      st.returnPending = false;
      if (st.missTimer >= 2.2) st.missPending = true;
      if (st.missPending && c >= 35 && canTalk && st.clock >= st.nextMissLine && !st.anim) {
        const line = deckPick('miss', MISS_LINES);
        Game.say('girl', line, 0.05, Game.sayDur(line, 2.2));
        st.nextMissLine = st.clock + 10 + Math.random() * 5;
      }
    } else {
      st.missTimer = 0;
      if (st.missPending && nearZone) {
        st.missPending = false;
        st.returnPending = true;
        Game.spawnHearts(g.x + (p.x >= g.x ? 14 : -14), g.y - 188, 7, { spread: 46, speed: 46, up: 40, big: true, life: 1.6 });
        if (Game.hooks.sound) Game.hooks.sound('compliment');
      }
      if (st.returnPending && canTalk) {
        st.returnPending = false;
        const line = deckPick('return', RETURN_LINES);
        Game.say('girl', line, 0.04, Game.sayDur(line, 2.0));
      }
    }

    // 5. При крепкой близости она сама прижимается обняться, когда вы рядом и никуда не спешите
    if (!st.snuggle && c >= 75 && nearZone && !g.moving && !p.moving && !st.anim && canTalk &&
        !st.finale && Math.abs(p.x - g.x) >= 18) {
      st.nextSnuggle -= dt;
      if (st.nextSnuggle <= 0) {
        const left = g.x <= p.x;
        st.snuggle = {
          t: 0, dur: 3.8,
          fromX: g.x, fromY: g.y,
          toX: clamp(p.x + (left ? -50 : 50), BOUNDS.gxMin, BOUNDS.gxMax),
          toY: clamp(p.y, BOUNDS.yMin, BOUNDS.yMax),
          ev: false
        };
        st.nextSnuggle = 16 + Math.random() * 9;
        if (Game.hooks.closeTray) Game.hooks.closeTray();
      }
    }
  }

  /* ---------- Главный апдейт ---------- */
  Game.update = function (dt) {
    const st = Game.state;
    if (!st || !st.started || st.finale) return;
    dt = Math.min(dt, 0.05);
    st.clock += dt;
    const activeAnim = st.anim;

    if (activeAnim) {
      activeAnim.t += dt;
      applyTween(activeAnim);
      animEvents(activeAnim);
      if (activeAnim.t >= activeAnim.dur) finishAnim(activeAnim);
    }

    updateSpeech(dt);

    // кулдауны
    for (const k in st.cooldowns) st.cooldowns[k] = Math.max(0, st.cooldowns[k] - dt);

    if (!st.anim) {
      st.stats.time += dt;
      updateMovement(dt);
      updateAttachment(dt);
      // редкие милые реплики, когда вы просто рядом
      const idleSpeech = !st.bubbles.girl && !st.bubbles.guy && st.speeches.length === 0 && !st.snuggle;
      if (idleSpeech && st.closeness < 100 && st.clock >= st.nextAmbient) {
        const line = deckPick('ambient', AMBIENT_LINES);
        Game.say('girl', line, 0.05, Game.sayDur(line, 2.2));
        st.nextAmbient = st.clock + (15 + Math.random() * 8);
      }
      // финальный отсчёт
      if (st.closeness >= 100 && !st.freePlay) {
        st.finaleDelay -= dt;
        if (st.finaleDelay <= 0) {
          st.finaleDelay = 0;
          if (Game.hooks.onFinale) Game.hooks.onFinale();
        }
      }
    }

    if (st.proximityPulse > 0) st.proximityPulse = Math.max(0, st.proximityPulse - dt * 1.5);

    // мягкое появление облачка желания
    const speechActive = st.anim || st.snuggle || st.bubbles.girl || st.bubbles.guy || st.speeches.length > 0 || st.ambientCuddle;
    const wantWish = st.started && !st.finale && !speechActive && st.closeness < 100;
    st.wishAlpha += ((wantWish ? 1 : 0) - st.wishAlpha) * Math.min(1, dt * 7);
  };

  Game.beginFinale = function () {
    const st = Game.state;
    if (!st) return;
    Game.clearSpeech();
    st.anim = null;
    st.snuggle = null;
    st.missPending = false;
    st.returnPending = false;
    st.finale = true;
    st.ambientCuddle = true;
    st.finaleDelay = 0;
    const g = st.girl, p = st.player;
    const mid = clamp((g.x + p.x) / 2, 394, 898);
    const ty = clamp((g.y + p.y) / 2, 598, 616);
    g.x = mid - 24; p.x = mid + 28; g.y = ty; p.y = ty; g.dir = 1; p.dir = -1;
    g.moving = false; p.moving = false;
    Game.clearSave();
  };

  Game.continueTogether = function () {
    const st = Game.state;
    st.finale = false; st.freePlay = true; st.ambientCuddle = false;
    st.snuggle = null; st.missPending = false; st.returnPending = false; st.missTimer = 0;
    st.nextSnuggle = st.clock + 12 + Math.random() * 6;
    st.nextAmbient = st.clock + 13;
    st.cooldowns = { gift: 0, compliment: 0, hug: 0, kiss: 0 };
    st.bubbles.girl = null; st.bubbles.guy = null; st.speeches.length = 0;
  };

  // Поза для отрисовки персонажа в текущий момент
  Game.poseFor = function (who) {
    const st = Game.state;
    const a = st.anim;
    if (!a) {
      if (st.snuggle) {
        const sn = st.snuggle;
        const env = Math.min(clamp(sn.t / 0.5, 0, 1), clamp((sn.dur - sn.t) / 0.45, 0, 1));
        return { mode: 'hug', k: env * env * (3 - 2 * env) };
      }
      if (who === 'girl' && st.ambientCuddle) return { mode: 'hug', k: 1 };
      if (who === 'girl') {
        // вдали от тебя она тоскует — тем заметнее, чем крепче привязанность
        const wist = st.closeness >= 40 && Game.distance() > MISS_DIST - 26 ? clamp((st.closeness - 36) / 24, 0, 1) : 0;
        if (st.girl.moving) return { mode: 'walk', k: 0, wistful: wist };
        if (wist > 0) return { mode: 'miss', k: wist };
        return { mode: 'idle', k: 0 };
      }
      return { mode: st.player.moving ? 'walk' : 'idle', k: 0 };
    }
    const env = clamp((a.t - 0.04) / (a.kIn || 0.35), 0, 1) * clamp((a.dur - a.t) / (a.kOut || 0.34), 0, 1);
    const k = env * env * (3 - 2 * env);
    if (a.type === 'gift' || a.type === 'compliment') {
      return { mode: a.type, k: clamp(env * 1.15, 0, 1) };
    }
    if (a.type === 'hug' || a.type === 'kiss') return { mode: a.type, k };
    return { mode: 'idle', k: 0 };
  };

  // Точка, где появляется подарок
  Game.giftPropState = function (a, time) {
    const st = Game.state;
    const p = st.player;
    if (!a) return null;
    if (a.t < 0.18) return null;
    const start = { x: p.x - a.side * 48 * p.scale, y: p.y - 142 * p.scale };
    const fin = giftPropFinal(a);
    const u = clamp((a.t - 0.45) / 0.5, 0, 1);
    const e = u * u * (3 - 2 * u);
    let x = start.x + (fin.x - start.x) * e;
    let y = start.y + (fin.y - start.y) * e - Math.sin(e * Math.PI) * 22;
    let alpha = clamp((a.t - 0.18) / 0.2, 0, 1);
    if (a.t > a.dur - 0.32) alpha *= clamp((a.dur - a.t) / 0.32, 0, 1);
    const bob = Math.sin(time * 3.2) * 2.4 * e;
    return { x, y: y + bob, alpha, scale: 1.08 + 0.08 * e, rot: Math.sin(time * 2.4) * 0.03 * e + (1 - e) * -0.15 * a.side };
  };

  // Доступ к позе для облачков
  Game.anchors = function () {
    const st = Game.state;
    const pg = Game.poseFor('girl'), pp = Game.poseFor('guy');
    return {
      girl: window.Girl.anchor(st.girl, pg),
      guy: window.Guy.anchor(st.player, pp),
      pg, pp
    };
  };

  window.Game = Game;
})();
