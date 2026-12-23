/* ============ Только мы вдвоём — интерфейс, ввод, звук и главный цикл ============ */
(function () {
  'use strict';

  const G = window.Game, R = window.Renderer, A = window.Art, B = window.Backdrop;
  const $ = (id) => document.getElementById(id);

  const els = {
    shell: $('shell'), canvas: $('game'), hud: $('hud'),
    stageName: $('stageName'), stageHint: $('stageHint'), closenessPct: $('closenessPct'),
    closenessFill: $('closenessFill'), closenessBar: $('closenessBar'),
    moodFill: $('moodFill'), moodLabel: $('moodLabel'),
    soundBtn: $('soundBtn'), helpBtn: $('helpBtn'),
    toast: $('toast'), proximityHint: $('proximityHint'),
    giftTray: $('giftTray'), trayGrid: $('trayGrid'), trayClose: $('trayClose'),
    btnGift: $('btnGift'), btnCompliment: $('btnCompliment'), btnHug: $('btnHug'), btnKiss: $('btnKiss'),
    actionNote: $('actionNote'), touchMove: $('touchMove'),
    intro: $('intro'), startBtn: $('startBtn'), startBtnText: $('startBtnText'), freshBtn: $('freshBtn'),
    helpModal: $('helpModal'), helpClose: $('helpClose'), helpOk: $('helpOk'),
    finale: $('finale'), stayBtn: $('stayBtn'), restartBtn: $('restartBtn'),
    statTime: $('statTime'), statHugs: $('statHugs'), statKisses: $('statKisses'), statGifts: $('statGifts'),
    srLive: $('srLive'), rotateHint: $('rotateHint')
  };

  const ctx = els.canvas.getContext('2d');
  const S = new window.SoundEngine();
  const MUTE_KEY = 'two-of-us-muted';

  const MOVE_CODES = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS']);
  const ACTION_KEYS = {
    KeyE: 'gift', Digit1: 'gift', Numpad1: 'gift',
    KeyQ: 'compliment', Digit2: 'compliment', Numpad2: 'compliment',
    KeyH: 'hug', Digit3: 'hug', Numpad3: 'hug',
    KeyK: 'kiss', Digit4: 'kiss', Numpad4: 'kiss'
  };
  const DEFAULT_NOTE = 'A / D — идти · подойди к ней и выбери нежность';
  const ANIM_NOTES = {
    gift: 'Вручаешь подарок…',
    compliment: 'Говоришь нежные слова…',
    hug: 'Тёплые объятия…',
    kiss: 'Нежный поцелуй…'
  };

  /* ---------- Состояние интерфейса ---------- */
  let started = false, helpOpen = false, finaleOpen = false, trayOpen = false;
  let savedGame = null, pendingToast = null, muted = false;
  let bgTimer = 0;
  let visTime = 0, lastTs = 0, saveAcc = 0;
  let finaleFocusTimer = 0;
  const keys = new Set();
  const touch = { left: false, right: false, up: false, down: false };

  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { muted = false; }
  S.setMuted(muted);

  // Кэш значений HUD, чтобы не трогать DOM каждый кадр
  const hud = {};
  function resetHud() {
    hud.pct = -1; hud.pctRaw = -1; hud.stage = -1; hud.mood = -1; hud.moodLbl = '';
    hud.locked = null; hud.kissTitle = ''; hud.note = ''; hud.prox = null;
  }
  resetHud();

  function setFlag(el, cls, on) {
    const key = '_f_' + cls;
    if (el[key] === on) return;
    el[key] = on;
    el.classList.toggle(cls, on);
  }

  function blurActive() {
    const ae = document.activeElement;
    if (ae && ae !== document.body && typeof ae.blur === 'function') ae.blur();
  }

  function announce(text) {
    if (els.srLive) els.srLive.textContent = text;
  }

  /* ---------- Размер сцены и канваса ---------- */
  function layout() {
    const rect = els.shell.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    els.shell.style.fontSize = (w / 80) + 'px';

    // Рисуем в разрешении реального размера окна (с запасом на плотность пикселей),
    // а не в фиксированных 1280×720 — в полноэкранном режиме картинка остаётся чёткой.
    const nd = Math.min(window.devicePixelRatio || 1, 2);
    const renderScale = Math.max(1, Math.min(2.5, (w / 1280) * nd));
    const cw = Math.round(1280 * renderScale), ch = Math.round(720 * renderScale);
    if (els.canvas.width !== cw || els.canvas.height !== ch) {
      els.canvas.width = cw;
      els.canvas.height = ch;
    }
    ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

    // Кэш комнаты перерисовываем под новое разрешение (при ресайзе — с небольшой задержкой)
    if (!B.ready || Math.abs(B.scale - renderScale) > 0.001) {
      window.clearTimeout(bgTimer);
      if (!B.ready) {
        B.build(renderScale);
      } else {
        bgTimer = window.setTimeout(() => { B.build(renderScale); }, 140);
      }
    }
  }

  /* ---------- Меню подарков ---------- */
  const trayCards = [];
  let trayKey = '\u0000';

  function buildTray() {
    els.trayGrid.innerHTML = '';
    trayCards.length = 0;
    G.GIFTS.forEach((gift) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gift-card';
      btn.dataset.gift = gift.id;

      const tag = document.createElement('span');
      tag.className = 'wish-tag';
      tag.textContent = 'её желание';

      // Превью рисуем векторно в 2x и масштабируем стилями
      const cv = document.createElement('canvas');
      cv.width = 192; cv.height = 192;
      cv.setAttribute('aria-hidden', 'true');
      const cc = cv.getContext('2d');
      cc.setTransform(2, 0, 0, 2, 0, 0);
      A.drawGiftIcon(cc, gift.id, 48, 49, 0.98, 1);

      const name = document.createElement('span');
      name.className = 'gift-name';
      name.textContent = gift.name;

      const desc = document.createElement('span');
      desc.className = 'gift-desc';
      desc.textContent = gift.desc;

      btn.append(tag, cv, name, desc);
      btn.addEventListener('click', (e) => {
        if (G.gift(gift.id) && e.detail > 0) btn.blur();
      });
      els.trayGrid.appendChild(btn);
      trayCards.push({ id: gift.id, el: btn, gift, label: '' });
    });
  }

  function refreshTray(force) {
    const st = G.state;
    if (!st) return;
    const usable = trayOpen && !helpOpen && !finaleOpen && started && G.canAct() && (st.cooldowns.gift || 0) <= 0;
    const key = st.wish + '|' + (trayOpen ? '1' : '0') + '|' + (usable ? '1' : '0');
    if (!force && key === trayKey) return;
    trayKey = key;
    const wishGift = G.GIFT_MAP[st.wish];
    trayCards.forEach((c) => {
      const isWish = c.id === st.wish;
      c.el.classList.toggle('is-wish', isWish);
      c.el.disabled = !usable;
      const label = c.gift.full + ' — ' + c.gift.desc +
        (isWish && wishGift ? '. Её желание: ' + wishGift.wish.replace(/…$/, '') : '') +
        (isWish ? '. Сейчас это её желание' : '');
      if (c.label !== label) { c.label = label; c.el.setAttribute('aria-label', label); }
    });
  }

  function setTray(open) {
    const st = G.state;
    if (open && (!st || !G.canAct() || st.cooldowns.gift > 0)) return;
    if (trayOpen === open) { if (open) refreshTray(true); return; }
    trayOpen = open;
    els.giftTray.classList.toggle('is-open', open);
    els.giftTray.setAttribute('aria-hidden', open ? 'false' : 'true');
    els.btnGift.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      S.play('click');
    } else if (els.giftTray.contains(document.activeElement)) {
      blurActive();
    }
    refreshTray(true);
  }

  /* ---------- Тосты ---------- */
  const toastQueue = [];
  let toastText = '', toastTimeLeft = 0, toastGapLeft = 0;

  function resetToast() {
    toastQueue.length = 0;
    toastText = ''; toastTimeLeft = 0; toastGapLeft = 0;
    els.toast.classList.remove('is-visible', 'is-gold', 'is-soft');
    els.toast.textContent = '';
  }

  function showToast(text, tone, dur) {
    text = String(text == null ? '' : text);
    if (!text) return;
    if (toastText === text && toastTimeLeft > 0.4) return; // не повторяем одно и то же подряд
    if (toastQueue.length >= 5) toastQueue.shift();
    toastQueue.push({ text, tone: tone || '', dur: dur || 2.2 });
  }

  function updateToast(dt) {
    if (toastTimeLeft > 0) {
      toastTimeLeft -= dt;
      if (toastTimeLeft <= 0) {
        toastTimeLeft = 0;
        toastText = '';
        toastGapLeft = 0.28;
        els.toast.classList.remove('is-visible');
      }
      return;
    }
    if (toastGapLeft > 0) {
      toastGapLeft -= dt;
      if (toastGapLeft > 0) return;
    }
    const next = toastQueue.shift();
    if (!next) return;
    toastText = next.text;
    toastTimeLeft = next.dur;
    els.toast.textContent = next.text;
    els.toast.classList.remove('is-gold', 'is-soft');
    if (next.tone === 'gold') els.toast.classList.add('is-gold');
    else if (next.tone === 'soft') els.toast.classList.add('is-soft');
    // перезапуск анимации появления, даже если предыдущий тост ещё растворялся
    els.toast.classList.remove('is-visible');
    void els.toast.offsetWidth;
    els.toast.classList.add('is-visible');
  }

  /* ---------- Оверлеи ---------- */
  function hideIntro() {
    els.intro.classList.add('is-hidden');
    els.intro.setAttribute('aria-hidden', 'true');
    els.intro.inert = true;
  }

  function hideFinaleDom() {
    window.clearTimeout(finaleFocusTimer);
    els.finale.classList.remove('is-open', 'is-hidden');
    els.finale.classList.add('is-hidden');
    els.finale.setAttribute('aria-hidden', 'true');
    els.finale.inert = true;
  }

  function hideHelpDom() {
    els.helpModal.classList.remove('is-open');
    els.helpModal.classList.add('is-hidden');
    els.helpModal.setAttribute('aria-hidden', 'true');
    els.helpModal.inert = true;
  }

  function fmtTime(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ---------- Заглавный экран и старт ---------- */
  function refreshIntro() {
    savedGame = G.readSave();
    const has = !!savedGame;
    els.startBtnText.textContent = has ? 'Продолжить нашу историю' : 'Начать свидание';
    els.freshBtn.hidden = !has;
    if (has) {
      const pct = Math.round(savedGame.closeness);
      els.startBtn.title = 'Сохранённая близость: ' + pct + '%';
      els.freshBtn.title = 'Стереть сохранение и начать вечер с самого начала';
    } else {
      els.startBtn.removeAttribute('title');
      els.freshBtn.removeAttribute('title');
    }
  }

  function triggerStart() {
    if (started) return;
    S.init(); S.setMuted(muted); S.resume();
    if (savedGame) {
      const pct = Math.round(savedGame.closeness);
      pendingToast = { text: 'С возвращением ♥ Продолжаем с ' + pct + '% близости', tone: '', dur: 2.8 };
      G.startFromSave(savedGame);
    } else {
      pendingToast = { text: 'Подойди к любимой, скажи комплимент или подари подарок ♥', tone: '', dur: 3.2 };
      G.startFresh();
    }
    savedGame = null;
  }

  function launchFresh(message) {
    if (started) S.play('click');
    S.init(); S.setMuted(muted); S.resume();
    G.clearSave();
    savedGame = null;
    pendingToast = { text: message || 'Новый вечер — новая история ♥', tone: '', dur: 2.8 };
    G.startFresh();
  }

  // Вызывается движком (hooks.onStart) при старте новой игры или из сохранения
  function beginPlaying() {
    blurActive();
    started = true; helpOpen = false; finaleOpen = false; trayOpen = false;
    keys.clear(); clearTouch();
    els.shell.classList.add('is-playing');

    hideIntro();
    hideFinaleDom();
    hideHelpDom();

    els.giftTray.classList.remove('is-open');
    els.giftTray.setAttribute('aria-hidden', 'true');
    els.btnGift.setAttribute('aria-expanded', 'false');
    els.stageName.classList.remove('bump');

    resetHud();
    trayKey = '\u0000';
    resetToast();
    saveAcc = 0;

    S.init();
    S.setMuted(muted);
    S.resume();
    S.startMusic();

    const t = pendingToast;
    pendingToast = null;
    if (t) showToast(t.text, t.tone, t.dur);

    announce('Свидание началось. Иди к любимой, дари подарки, обнимай и говори нежные слова.');
  }

  /* ---------- Финал ---------- */
  function showFinale() {
    if (finaleOpen) return;
    const st = G.state;
    if (!st) return;
    G.beginFinale();
    finaleOpen = true;
    keys.clear(); clearTouch();
    if (trayOpen) setTray(false);
    resetToast();
    blurActive();

    els.statTime.textContent = fmtTime(st.stats.time);
    els.statHugs.textContent = String(st.stats.hugs);
    els.statKisses.textContent = String(st.stats.kisses);
    els.statGifts.textContent = String(st.stats.gifts + st.stats.compliments);

    els.finale.inert = false;
    els.finale.classList.remove('is-hidden');
    els.finale.setAttribute('aria-hidden', 'false');
    void els.finale.offsetWidth;
    els.finale.classList.add('is-open');

    S.play('finale');
    announce('Близость 100 процентов! Вы вместе ' + fmtTime(st.stats.time) + '. Объятий: ' + st.stats.hugs +
      ', поцелуев: ' + st.stats.kisses + ', подарков и нежных слов: ' + (st.stats.gifts + st.stats.compliments) + '.');

    window.clearTimeout(finaleFocusTimer);
    finaleFocusTimer = window.setTimeout(() => {
      if (!finaleOpen) return;
      try { els.stayBtn.focus({ preventScroll: true }); } catch (e) { els.stayBtn.focus(); }
    }, 420);
  }

  function stayTogether() {
    if (!finaleOpen) return;
    const st = G.state;
    G.continueTogether();
    finaleOpen = false;
    hideFinaleDom();
    blurActive();
    resetHud();
    S.play('click');
    showToast('Вы остаётесь вдвоём ♥ Близость — навсегда 100%', 'gold', 3.2);
    // пусть она скажет что-то тёплое, а случайные реплики подождут
    st.nextAmbient = st.clock + 28;
    G.say('girl', 'Как хорошо, что этот вечер не заканчивается…', 0.5, 3.4);
  }

  /* ---------- Помощь ---------- */
  function openHelp() {
    if (!started || helpOpen || finaleOpen) return;
    helpOpen = true;
    keys.clear(); clearTouch();
    if (trayOpen) setTray(false);
    els.helpModal.inert = false;
    els.helpModal.classList.remove('is-hidden');
    els.helpModal.setAttribute('aria-hidden', 'false');
    void els.helpModal.offsetWidth;
    els.helpModal.classList.add('is-open');
    S.play('click');
    window.setTimeout(() => {
      if (helpOpen) { try { els.helpClose.focus({ preventScroll: true }); } catch (e) { els.helpClose.focus(); } }
    }, 60);
  }

  function closeHelp() {
    if (!helpOpen) return;
    helpOpen = false;
    els.helpModal.classList.remove('is-open');
    els.helpModal.classList.add('is-hidden');
    els.helpModal.setAttribute('aria-hidden', 'true');
    els.helpModal.inert = true;
    keys.clear(); clearTouch();
    S.play('click');
    if (started && !finaleOpen) {
      try { els.helpBtn.focus({ preventScroll: true }); } catch (e) { els.helpBtn.focus(); }
    }
  }

  /* ---------- Звук ---------- */
  function applyMuteUi() {
    els.soundBtn.classList.toggle('is-muted', muted);
    els.soundBtn.setAttribute('aria-label', muted ? 'Включить звук' : 'Выключить звук');
    els.soundBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    els.soundBtn.title = muted ? 'Звук выключен' : 'Звук включён';
  }

  function toggleMute() {
    muted = !muted;
    S.init();
    S.setMuted(muted);
    if (!muted) S.resume();
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* ничего */ }
    applyMuteUi();
    if (!muted) { S.play('click'); if (started) S.startMusic(); }
    showToast(muted ? 'Звук выключен' : 'Звук включён ♪', 'soft', 1.5);
    els.soundBtn.blur();
  }

  /* ---------- Ввод ---------- */
  function readAxis() {
    let x = 0, y = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA') || touch.left) x -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD') || touch.right) x += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW') || touch.up) y -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS') || touch.down) y += 1;
    return { x, y };
  }

  function clearTouch() {
    touch.left = false; touch.right = false; touch.up = false; touch.down = false;
    if (els.touchMove) els.touchMove.querySelectorAll('button.is-down').forEach((b) => b.classList.remove('is-down'));
  }

  function doAction(type) {
    if (!started || helpOpen || finaleOpen) return;
    switch (type) {
      case 'gift': G.openGift(); break;
      case 'compliment': G.compliment(); break;
      case 'hug': G.hug(); break;
      case 'kiss': G.kiss(); break;
      default: break;
    }
  }

  /* Код клавиши: обычно e.code, но некоторые браузеры и инструменты присылают только e.key */
  function keyCodeOf(e) {
    if (e.code) return e.code;
    const k = e.key || '';
    if (k.length === 1) {
      const ch = k.toLowerCase();
      if (ch >= 'a' && ch <= 'z') return 'Key' + ch.toUpperCase();
      if (ch >= '0' && ch <= '9') return 'Digit' + ch;
    }
    if (k === ' ' || k === 'Spacebar') return 'Space';
    if (k === 'Esc') return 'Escape';
    return k;
  }

  function onKeyDown(e) {
    const code = keyCodeOf(e);

    if (code === 'Escape') {
      if (helpOpen) { e.preventDefault(); closeHelp(); return; }
      if (trayOpen) { e.preventDefault(); setTray(false); blurActive(); return; }
      return;
    }

    if (!started) {
      if ((code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && !e.repeat) {
        const ae = document.activeElement;
        const onControl = ae && ae !== document.body &&
          (ae.tagName === 'BUTTON' || ae.tagName === 'A' || ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
        if (!onControl) { e.preventDefault(); triggerStart(); }
      }
      return;
    }

    if (MOVE_CODES.has(code)) {
      if (helpOpen || finaleOpen) return; // в помощи стрелки листают подсказку
      blurActive();
      e.preventDefault();
      keys.add(code);
      return;
    }

    if (helpOpen || finaleOpen || e.repeat) return;

    const act = ACTION_KEYS[code];
    if (act) { e.preventDefault(); doAction(act); }
  }

  function onKeyUp(e) {
    keys.delete(keyCodeOf(e));
  }

  /* ---------- Синхронизация HUD и кнопок ---------- */
  const ACT_BTNS = [
    { key: 'gift', btn: els.btnGift, bar: els.btnGift.querySelector('.coolbar'), cw: -1 },
    { key: 'compliment', btn: els.btnCompliment, bar: els.btnCompliment.querySelector('.coolbar'), cw: -1 },
    { key: 'hug', btn: els.btnHug, bar: els.btnHug.querySelector('.coolbar'), cw: -1 },
    { key: 'kiss', btn: els.btnKiss, bar: els.btnKiss.querySelector('.coolbar'), cw: -1 }
  ];

  function moodLabelFor(m) {
    if (m < 32) return 'задумчивая';
    if (m < 48) return 'тихая';
    if (m < 64) return 'спокойная';
    if (m < 80) return 'тёплая';
    if (m < 92) return 'счастливая';
    return 'на седьмом небе';
  }

  function syncHud(st) {
    const pct = Math.max(0, Math.min(100, st.closeness));
    const pctText = Math.round(pct);
    const stage = G.STAGES[st.stage] || G.STAGES[0];

    if (pctText !== hud.pct || pct !== hud.pctRaw) {
      hud.pct = pctText; hud.pctRaw = pct;
      els.closenessPct.textContent = pctText + '%';
      els.closenessFill.style.width = pct + '%';
      els.closenessBar.setAttribute('aria-valuenow', String(pctText));
      if (hud.stage === st.stage) els.closenessBar.setAttribute('aria-valuetext', pctText + '% — ' + stage.name);
    }
    if (st.stage !== hud.stage) {
      hud.stage = st.stage;
      els.stageName.textContent = stage.name;
      els.stageHint.textContent = stage.hint;
      els.closenessBar.setAttribute('aria-valuetext', pctText + '% — ' + stage.name);
      els.closenessBar.setAttribute('aria-label', 'Близость: ' + stage.name);
    }

    const mood = Math.round(st.mood);
    if (mood !== hud.mood) {
      hud.mood = mood;
      els.moodFill.style.width = mood + '%';
    }
    const ml = moodLabelFor(mood);
    if (ml !== hud.moodLbl) {
      hud.moodLbl = ml;
      els.moodLabel.textContent = ml;
    }
  }

  function syncUI() {
    const st = G.state;
    if (!st) return;
    syncHud(st);

    const playing = started && !finaleOpen;
    const base = playing && !helpOpen;
    const anim = st.anim;
    const near = G.isNear();
    const usableAct = base && !anim;

    // подсказка «подойди поближе»
    const showProx = usableAct && !near && !trayOpen;
    if (hud.prox !== showProx) {
      hud.prox = showProx;
      els.proximityHint.classList.toggle('is-visible', showProx);
    }

    // кнопки действий
    for (let i = 0; i < ACT_BTNS.length; i++) {
      const a = ACT_BTNS[i];
      const btn = a.btn;
      const cd = st.cooldowns[a.key] || 0;
      const cooling = cd > 0;
      const disabled = !usableAct || cooling;
      if (btn.disabled !== disabled) btn.disabled = disabled;
      setFlag(btn, 'is-cooling', cooling);
      let w = 0;
      if (cooling) w = Math.min(100, (cd / G.COOLDOWNS[a.key]) * 100);
      if (Math.abs(a.cw - w) > 0.6) {
        a.cw = w;
        a.bar.style.width = w.toFixed(1) + '%';
      }
      setFlag(btn, 'is-blocked', usableAct && !near && !cooling);
    }

    // замок на поцелуе
    const locked = st.closeness < G.KISS_MIN;
    setFlag(els.btnKiss, 'is-locked', locked);
    const kissTitle = locked
      ? 'Поцелуй доступен с ' + G.KISS_MIN + '% близости'
      : (st.mood < G.KISS_MOOD ? 'Поцелуй — когда её настроение не ниже ' + G.KISS_MOOD : 'Поцелуй — она уже ждёт');
    if (kissTitle !== hud.kissTitle) { hud.kissTitle = kissTitle; els.btnKiss.title = kissTitle; }

    // подпись под панелью действий
    let note;
    if (!playing || helpOpen) note = DEFAULT_NOTE;
    else if (anim) note = ANIM_NOTES[anim.type] || DEFAULT_NOTE;
    else if (st.snuggle) note = 'Она сама прижалась к тебе…';
    else if (trayOpen) note = 'Выбери подарок · Esc — закрыть меню';
    else if (!near) note = st.closeness >= G.FOLLOW_MIN ? 'Она тянется за тобой следом ♥' : 'A / D — идти · подойди к ней поближе';
    else note = 'Вы рядом · выбери, как подарить заботу';
    if (note !== hud.note) { hud.note = note; els.actionNote.textContent = note; }

    refreshTray(false);
  }

  /* ---------- Главный цикл ---------- */
  function frame(ts) {
    window.requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!(dt > 0)) dt = 0;
    if (dt > 0.05) dt = 0.05;
    visTime += dt;

    const st = G.state;
    if (st) {
      if (started && !finaleOpen && !helpOpen) {
        G.update(dt);
        saveAcc += dt;
        if (saveAcc >= 2.5) { saveAcc = 0; G.save(); }
      } else if (!started || finaleOpen) {
        G.ambientHearts(dt);
      }
      G.updateFx(dt);
    }
    updateToast(dt);
    syncUI();
    try {
      R.draw(ctx, visTime, dt);
      frame.failed = false;
    } catch (err) {
      if (!frame.failed) { frame.failed = true; console.error('Ошибка отрисовки:', err); }
    }
  }

  /* ---------- Связываем движок с интерфейсом ---------- */
  G.hooks = {
    isPaused: () => helpOpen || finaleOpen || !started,
    getMove: readAxis,
    toast: (text, tone, dur) => showToast(text, tone, dur),
    sound: (name) => S.play(name),
    toggleTray: () => setTray(!trayOpen),
    closeTray: () => { if (trayOpen) setTray(false); },
    afterReward: (rw) => {
      const stage = G.STAGES[rw.stageAfter];
      if (!stage) return;
      els.stageName.classList.remove('bump');
      void els.stageName.offsetWidth;
      els.stageName.classList.add('bump');
      S.play('level');
      let msg;
      if (rw.stageAfter >= G.STAGES.length - 1) msg = '«Навсегда» — ты её самое любимое место ♥';
      else if (rw.stageAfter === 3) msg = '«Влюблённость» — она уже не может без тебя и минуты ♥';
      else if (rw.stageAfter === 2) msg = '«Доверие» — рядом с тобой ей спокойнее всего ♥';
      else msg = '«Тепло» — теперь она тянется за тобой ♥';
      showToast(msg, 'gold', 3.0);
    },
    onWishFulfilled: () => { refreshTray(true); },
    speak: (who, text) => announce((who === 'girl' ? 'Она: ' : 'Ты: ') + text),
    afterAnim: () => { refreshTray(true); },
    onFinale: showFinale,
    onStart: beginPlaying
  };

  /* ---------- События ---------- */
  els.startBtn.addEventListener('click', () => triggerStart());
  els.freshBtn.addEventListener('click', () => {
    if (started) return;
    launchFresh('Новый вечер — новая история ♥');
  });

  els.btnGift.addEventListener('click', (e) => { doAction('gift'); if (e.detail > 0) els.btnGift.blur(); });
  els.btnCompliment.addEventListener('click', (e) => { doAction('compliment'); if (e.detail > 0) els.btnCompliment.blur(); });
  els.btnHug.addEventListener('click', (e) => { doAction('hug'); if (e.detail > 0) els.btnHug.blur(); });
  els.btnKiss.addEventListener('click', (e) => { doAction('kiss'); if (e.detail > 0) els.btnKiss.blur(); });

  els.trayClose.addEventListener('click', () => { setTray(false); els.trayClose.blur(); });
  els.stageName.addEventListener('animationend', () => els.stageName.classList.remove('bump'));

  els.soundBtn.addEventListener('click', toggleMute);
  els.helpBtn.addEventListener('click', () => { openHelp(); if (document.activeElement === els.helpBtn) els.helpBtn.blur(); });
  els.helpClose.addEventListener('click', closeHelp);
  els.helpOk.addEventListener('click', closeHelp);
  els.helpModal.addEventListener('pointerdown', (e) => { if (e.target === els.helpModal) closeHelp(); });

  els.stayBtn.addEventListener('click', stayTogether);
  els.restartBtn.addEventListener('click', () => {
    if (!finaleOpen) return;
    launchFresh('Новый вечер — новая история ♥');
  });

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => { keys.clear(); clearTouch(); });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', () => window.setTimeout(layout, 120));
  window.addEventListener('pagehide', () => { G.save(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      keys.clear(); clearTouch();
      S.suspend();
      G.save();
    } else if (started && !muted) {
      S.resume();
    }
  });

  // Сенсорные стрелки
  if (els.touchMove) {
    els.touchMove.querySelectorAll('button[data-dir]').forEach((btn) => {
      const dir = btn.dataset.dir;
      const press = (e) => {
        e.preventDefault();
        keys.clear();
        touch[dir] = true;
        btn.classList.add('is-down');
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* необязательно */ }
      };
      const release = () => { touch[dir] = false; btn.classList.remove('is-down'); };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  /* ---------- Запуск ---------- */
  function init() {
    G.reset(false);
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) els.shell.classList.add('is-touch');
    buildTray();
    applyMuteUi();
    refreshIntro();
    layout();
    resetHud();
    syncUI();
    lastTs = 0;
    window.requestAnimationFrame(frame);
  }

  // Небольшой отладочный доступ (пригодится для проверки в консоли)
  window.__game = {
    Game: G, Sound: S, Renderer: R,
    get flags() { return { started, helpOpen, finaleOpen, trayOpen, muted }; },
    start: triggerStart, launchFresh, doAction, setTray, refreshTray, showFinale, stayTogether, openHelp, closeHelp, layout
  };

  init();
})();
