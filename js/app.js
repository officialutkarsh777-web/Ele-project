/* =========================================================
   Automatic Water Dispenser · interactions + simulator
   ========================================================= */
'use strict';

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initReveal();
  initPpt();
  initGallery();
  initCopyCode();
  initSimulator();
});

/* ---------------- header ---------------- */
function initHeader() {
  const header = $('#site-header');
  const toggle = $('#nav-toggle');
  const nav = $('#site-nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ---------------- scroll reveal ---------------- */
function initReveal() {
  const targets = $$('.section-head, .feature-card, .sim-grid, .brag-grid, .ppt-layout, .report-stats, .report-card, .gallery-grid, .code-card, .report-cta');
  if (!('IntersectionObserver' in window)) return;

  targets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 55}ms`;
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => io.observe(el));
}

/* ---------------- PPT carousel ---------------- */
function initPpt() {
  const SLIDE_COUNT = 10;
  const slides = Array.from({ length: SLIDE_COUNT }, (_, i) =>
    `assets/ppt/slide-${String(i + 1).padStart(2, '0')}.jpeg`);

  const image = $('#ppt-image');
  const counter = $('#ppt-counter');
  const dotsWrap = $('#slide-dots');
  const thumbsWrap = $('#ppt-thumbs');
  const prev = $('#ppt-prev');
  const next = $('#ppt-next');
  let index = 0;

  const dots = slides.map(() => {
    const dot = document.createElement('i');
    dotsWrap.appendChild(dot);
    return dot;
  });

  const thumbs = slides.map((src, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ppt-thumb';
    btn.setAttribute('aria-label', `Show slide ${i + 1}`);
    btn.innerHTML = `<img src="${src}" alt="" loading="lazy"><span>${i + 1}</span>`;
    btn.addEventListener('click', () => go(i));
    thumbsWrap.appendChild(btn);
    return btn;
  });

  function show(i) {
    index = (i + SLIDE_COUNT) % SLIDE_COUNT;
    image.src = slides[index];
    image.alt = `Project presentation slide ${index + 1}`;
    counter.textContent = `Slide ${index + 1} of ${SLIDE_COUNT}`;
    dots.forEach((d, k) => d.classList.toggle('is-active', k === index));
    thumbs.forEach((t, k) => t.classList.toggle('is-active', k === index));
  }

  /* ---- slideshow autoplay: starts when the PPT viewer is clicked ---- */
  const stage = $('#ppt-stage');
  const playBtn = $('#ppt-play');
  const progress = $('#ppt-progress');
  const PLAY_MS = 3800;
  let playing = false;
  let timer = null;

  function updatePlayUi() {
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.querySelector('span').textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (!playing) progress.classList.remove('is-running');
  }

  function restartProgress() {
    progress.classList.remove('is-running');
    void progress.offsetWidth; // restart the CSS animation
    progress.style.animationDuration = `${PLAY_MS}ms`;
    progress.classList.add('is-running');
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing) return;
    restartProgress();
    timer = setTimeout(() => {
      show(index + 1);
      schedule();
    }, PLAY_MS);
  }

  function play() {
    if (playing) return;
    playing = true;
    updatePlayUi();
    schedule();
  }

  function pause() {
    playing = false;
    clearTimeout(timer);
    updatePlayUi();
  }

  function toggle() { playing ? pause() : play(); }

  function go(i) {
    show(i);
    if (playing) schedule();
  }

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  playBtn.addEventListener('click', (event) => { event.stopPropagation(); toggle(); });
  stage.addEventListener('click', toggle);

  const viewer = $('.ppt-viewer');
  viewer.tabIndex = 0;
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); }
  });

  // Stop the timer when the deck scrolls out of view or the tab is hidden.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing) pause();
    }, { threshold: 0.15 }).observe($('#ppt'));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) pause();
  });

  show(0);
}

/* ---------------- gallery lightbox ---------------- */
function initGallery() {
  const lightbox = $('#lightbox');
  const img = $('#lightbox-img');
  const caption = $('#lightbox-caption');
  const closeBtn = $('#lightbox-close');
  let lastFocus = null;

  function open(card) {
    lastFocus = card;
    img.src = card.dataset.full;
    img.alt = card.querySelector('img').alt;
    caption.textContent = card.dataset.caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  $$('.gallery-card').forEach((card) => card.addEventListener('click', () => open(card)));
  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) close(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) close();
  });
}

/* ---------------- copy code ---------------- */
function initCopyCode() {
  const button = $('#copy-code');
  if (!button) return;

  button.addEventListener('click', async () => {
    const text = $('#sketch-code').textContent;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (error) {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand('copy');
      area.remove();
    }
    button.textContent = ok ? 'Copied!' : 'Copy failed';
    setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  });
}

/* =========================================================
   SIMULATOR
   Mirrors the Arduino sketch logic:
   - 500 ms container debounce
   - flow rate 17.3 mL/s
   - stop when cup removed or tank low
   - wait for cup removal after a cycle
   ========================================================= */
function initSimulator() {
  const VOLUMES = [100, 200, 250, 500];
  const FLOW = 17.3;               // mL per second
  const TANK_MAX = 2000;           // mL
  const FLOAT_THRESHOLD = 150;     // mL remaining when the float switch reads LOW
  const DEBOUNCE_MS = 500;
  const TICK_MS = 50;
  const CUP_VISUAL_MAX = 500;      // visual capacity of the cup

  const el = {
    device: $('.device'),
    tank: $('#tank'),
    tankWater: $('#tank-water'),
    tankLabel: $('#tank-label'),
    floatSwitch: $('#float-switch'),
    cup: $('#cup'),
    cupWater: $('#cup-water'),
    cupWrap: $('#cup-zone'),
    cupHint: $('#cup-hint'),
    stream: $('#stream'),
    irModule: $('#ir-module'),
    lcd1: $('#lcd-line-1'),
    lcd2: $('#lcd-line-2'),
    status: $('#status-pill'),
    progressBar: $('#progress-bar'),
    progressLabel: $('#progress-label'),
    progressValue: $('#progress-value'),
    volChips: $$('.volume-chip'),
    btnCup: $('#btn-cup'),
    btnRefill: $('#btn-refill'),
    btnDrain: $('#btn-drain'),
    btnReset: $('#btn-reset'),
    btnMute: $('#btn-mute'),
    tankSlider: $('#tank-slider'),
    tankSliderLabel: $('#tank-slider-label'),
    telIr: $('#tel-ir'),
    telFloat: $('#tel-float'),
    telRelay: $('#tel-relay'),
    telPump: $('#tel-pump'),
    telDispensed: $('#tel-dispensed'),
    telRemaining: $('#tel-remaining'),
    log: $('#sim-log'),
    ledGreen: $('#led-green'),
    ledRed: $('#led-red'),
    ledYellow: $('#led-yellow'),
    usDistance: $('#us-distance'),
    relayLed: $('#relay-led'),
    relayText: $('#relay-text'),
    buzzer: $('#buzzer-indicator'),
    pins: {
      2: $('#pin-2'), 3: $('#pin-3'), 4: $('#pin-4'), 7: $('#pin-7'),
      8: $('#pin-8'), 9: $('#pin-9'), 10: $('#pin-10')
    }
  };

  let audioCtx = null;
  let volumeFlashTimer = null;
  let state = null;

  /* ---------- helpers ---------- */
  const pad16 = (text) => String(text || '').padEnd(16, '\u00a0').slice(0, 16);

  const fmtTime = (date) => date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function log(message) {
    state.log.unshift({ time: fmtTime(new Date()), message });
    state.log = state.log.slice(0, 30);
    renderLog();
  }

  function renderLog() {
    el.log.innerHTML = state.log
      .map((entry) => `<li><time>${entry.time}</time><span>${entry.message}</span></li>`)
      .join('');
  }

  function beep(ms = 120, frequency = 880) {
    // visual buzzer
    el.buzzer.classList.add('is-beeping');
    clearTimeout(el.buzzer._timer);
    el.buzzer._timer = setTimeout(() => el.buzzer.classList.remove('is-beeping'), ms);
    if (el.pins[10]) el.pins[10].classList.add('on');
    setTimeout(() => { if (el.pins[10]) el.pins[10].classList.remove('on'); }, ms);

    if (state.muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + ms / 1000 + 0.03);
    } catch (error) {
      /* audio is optional */
    }
  }

  function setPump(on) {
    state.pump = on;
  }

  function setLcd(line1, line2) {
    state.lcd = [line1, line2];
  }

  /* ---------- state ---------- */
  function freshState() {
    return {
      phase: 'boot',            // boot | ready | dispensing | wait | refill
      tank: 1800,
      cupPresent: false,
      cupWater: 0,
      volIndex: 1,
      pump: false,
      green: false,
      red: false,
      detectStart: null,
      dispenseStart: 0,
      runTimeMs: 0,
      dispensed: 0,
      targetVolume: 0,
      lastPhaseLogged: '',
      muted: false,
      log: [],
      lcd: ['AUTO WATER', 'DISPENSER'],
      bootUntil: performance.now() + 1500
    };
  }

  function reset() {
    state = freshState();
    state.log = [];
    log('Power on · Arduino Uno booting');
    render();
  }

  /* ---------- actions ---------- */
  function toggleCup() {
    if (state.phase === 'boot') return;
    state.cupPresent = !state.cupPresent;
    if (state.cupPresent) {
      state.cupWater = 0;
      state.dispensed = 0;
      state.targetVolume = 0;
      state.detectStart = null;
      log('Cup placed on the tray');
    } else {
      log('Cup removed from the tray');
    }
    render();
  }

  function cycleVolume() {
    if (state.phase === 'dispensing' || state.phase === 'wait' || state.phase === 'boot') return;
    state.volIndex = (state.volIndex + 1) % VOLUMES.length;
    beep(40, 1200);
    log(`Volume set to ${VOLUMES[state.volIndex]} mL`);
    if (el.pins[4]) {
      el.pins[4].classList.add('on');
      clearTimeout(volumeFlashTimer);
      volumeFlashTimer = setTimeout(() => el.pins[4].classList.remove('on'), 160);
    }
    render();
  }

  function selectVolume(index) {
    if (state.phase === 'dispensing' || state.phase === 'wait' || state.phase === 'boot') return;
    if (index === state.volIndex) return;
    state.volIndex = index;
    beep(40, 1200);
    log(`Volume set to ${VOLUMES[state.volIndex]} mL`);
    render();
  }

  function refillTank() {
    state.tank = TANK_MAX;
    log('Tank refilled to 2.00 L');
    render();
  }

  function drainTank() {
    state.tank = 0;
    log('Tank drained (dry-run test)');
    render();
  }

  /* ---------- dispense cycle ---------- */
  function startDispense(now) {
    state.phase = 'dispensing';
    state.targetVolume = VOLUMES[state.volIndex];
    state.runTimeMs = (state.targetVolume / FLOW) * 1000;
    state.dispenseStart = now;
    state.dispensed = 0;
    state.cupWater = 0;
    setPump(true);
    setLcd('DISPENSING...', '');
    log(`Pump ON · target ${state.targetVolume} mL (${(state.runTimeMs / 1000).toFixed(1)} s)`);
  }

  function tickDispense(now) {
    const elapsed = now - state.dispenseStart;

    if (!state.cupPresent) { stopDispense('Cup removed'); return; }
    if (state.tank <= FLOAT_THRESHOLD) { stopDispense('Tank empty'); return; }

    const delivered = Math.min((elapsed / 1000) * FLOW, state.targetVolume);
    const delta = Math.max(0, delivered - state.dispensed);
    state.dispensed = delivered;
    state.cupWater = Math.min(CUP_VISUAL_MAX, state.cupWater + delta);
    state.tank = Math.max(0, state.tank - delta);

    if (elapsed >= state.runTimeMs) finishDispense();
  }

  function stopDispense(reason) {
    setPump(false);
    state.phase = 'wait';
    setLcd('STOPPED', 'Check container');
    beep(300, 520);
    log(`STOPPED early · ${reason}`);
  }

  function finishDispense() {
    setPump(false);
    state.phase = 'wait';
    setLcd('DONE', 'Take your water');
    beep(150, 1040);
    setTimeout(() => beep(150, 1040), 260);
    log(`DONE · ${Math.round(state.dispensed)} mL delivered`);
  }

  /* ---------- main loop ---------- */
  function tick(now) {
    if (!state) return;

    if (state.phase === 'boot') {
      if (now >= state.bootUntil) {
        state.phase = 'ready';
        log('Setup complete · system ready');
      }
      render();
      return;
    }

    if (state.phase === 'dispensing') {
      tickDispense(now);
      render();
      return;
    }

    if (state.phase === 'wait') {
      // waitForRemoval(): the sketch blocks here until the cup is removed
      if (!state.cupPresent) {
        state.cupWater = 0;
        state.dispensed = 0;
        state.targetVolume = 0;
        state.detectStart = null;
        state.phase = 'ready';
        log('Cup removed · back to READY');
      }
      render();
      return;
    }

    // loop(): dry-run protection comes first
    if (state.tank <= FLOAT_THRESHOLD) {
      setPump(false);
      state.green = false;
      state.red = true;
      setLcd('REFILL TANK', 'Pump disabled');
      state.detectStart = null;
      if (state.phase !== 'refill') log('Tank low · pump disabled');
      state.phase = 'refill';
      render();
      return;
    }

    if (state.phase === 'refill') log('Tank has water · ready');
    state.phase = 'ready';
    state.green = true;
    state.red = false;
    setLcd('READY', `Volume: ${VOLUMES[state.volIndex]} mL`);

    if (state.cupPresent) {
      if (state.detectStart === null) {
        state.detectStart = now;
      } else if (now - state.detectStart >= DEBOUNCE_MS) {
        startDispense(now);
      }
    } else {
      state.detectStart = null;
    }

    render();
  }

  /* ---------- rendering ---------- */
  function render() {
    if (!state) return;

    const vol = VOLUMES[state.volIndex];
    const tankPct = (state.tank / TANK_MAX) * 100;

    // tank
    el.tankWater.style.height = `${tankPct}%`;
    el.tank.classList.toggle('is-low', state.tank <= FLOAT_THRESHOLD);
    el.tankLabel.textContent = `${(state.tank / 1000).toFixed(2)} L`;
    el.tankSlider.value = String(Math.round(state.tank));
    el.tankSliderLabel.textContent = `${(state.tank / 1000).toFixed(2)} L`;

    // cup
    el.cup.classList.toggle('is-present', state.cupPresent);
    el.cupWater.style.height = `${Math.min(100, (state.cupWater / CUP_VISUAL_MAX) * 100)}%`;
    el.cupWater.style.opacity = state.cupPresent ? '1' : '0';
    el.cupHint.textContent = state.cupPresent ? 'click to remove cup' : 'click to place cup';
    el.btnCup.textContent = state.cupPresent ? 'Remove cup' : 'Place cup';

    // pump / stream
    el.device.classList.toggle('is-pumping', state.pump);
    el.stream.classList.toggle('is-pouring', state.pump);

    // IR beam
    el.irModule.classList.toggle('is-detecting', state.cupPresent);

    // LCD
    el.lcd1.textContent = pad16(state.lcd[0]);
    el.lcd2.textContent = pad16(state.lcd[1]);

    // status pill
    const statusMap = {
      boot: ['BOOTING', ''],
      ready: ['READY', ''],
      dispensing: ['DISPENSING', 'state-dispensing'],
      refill: ['REFILL TANK', 'state-refill'],
      wait: [state.lcd[0] === 'DONE' ? 'DONE · REMOVE CUP' : 'STOPPED · REMOVE CUP', 'state-wait']
    };
    const [statusText, statusClass] = statusMap[state.phase] || ['READY', ''];
    el.status.textContent = statusText;
    el.status.className = `stage-status ${statusClass}`.trim();

    // progress
    let pct = 0;
    let label = 'Ready';
    if (state.phase === 'dispensing') {
      pct = state.targetVolume ? (state.dispensed / state.targetVolume) * 100 : 0;
      label = `Dispensing ${state.targetVolume} mL`;
    } else if (state.phase === 'wait') {
      pct = state.targetVolume ? (state.dispensed / state.targetVolume) * 100 : 0;
      label = state.lcd[0] === 'DONE' ? 'Complete' : 'Stopped';
    } else if (state.phase === 'refill') {
      label = 'Waiting for water';
    }
    el.progressBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    el.progressLabel.textContent = label;
    el.progressValue.textContent = `${Math.round(pct)}%`;

    // volume chips
    const locked = ['boot', 'dispensing', 'wait'].includes(state.phase);
    el.volChips.forEach((chip, i) => {
      chip.classList.toggle('is-active', i === state.volIndex);
      chip.disabled = locked;
      chip.setAttribute('aria-pressed', String(i === state.volIndex));
    });

    // telemetry
    const waterOk = state.tank > FLOAT_THRESHOLD;
    el.telIr.textContent = state.cupPresent ? 'Object detected' : 'Clear';
    el.telIr.className = state.cupPresent ? 'active' : '';
    el.telFloat.textContent = waterOk ? 'Water OK' : 'Low · empty';
    el.telFloat.className = waterOk ? 'ok' : 'warn';
    el.telRelay.textContent = state.pump ? 'ON' : 'OFF';
    el.telRelay.className = state.pump ? 'active' : '';
    el.telPump.textContent = state.pump ? 'Running' : 'Idle';
    el.telPump.className = state.pump ? 'active' : '';
    el.telDispensed.textContent = `${Math.round(state.dispensed)} mL`;
    const remaining = state.phase === 'dispensing'
      ? Math.max(0, (state.runTimeMs - (performance.now() - state.dispenseStart)) / 1000)
      : null;
    el.telRemaining.textContent = remaining === null ? '–' : `${remaining.toFixed(1)} s`;

    // indicators
    el.ledGreen.classList.toggle('on', state.green);
    el.ledRed.classList.toggle('on', state.red);
    el.ledYellow.classList.toggle('on', state.pump);
    el.relayLed.classList.toggle('on', state.pump);
    el.relayText.textContent = state.pump ? 'ON' : 'OFF';
    el.btnMute.classList.toggle('is-muted', state.muted);
    el.btnMute.setAttribute('aria-pressed', String(state.muted));

    // HC-SR04 readout: distance from the sensor at the top of the tank to the water surface
    if (el.usDistance) {
      const distance = 22 - 18 * (state.tank / TANK_MAX);
      el.usDistance.textContent = `${Math.max(2, distance).toFixed(1)} cm`;
    }

    // board pin LEDs
    if (el.pins[2]) el.pins[2].classList.toggle('on', state.cupPresent);
    if (el.pins[3]) el.pins[3].classList.toggle('on', waterOk);
    if (el.pins[7]) el.pins[7].classList.toggle('on', state.pump);
    if (el.pins[8]) el.pins[8].classList.toggle('on', state.green);
    if (el.pins[9]) el.pins[9].classList.toggle('on-red', state.red);
  }

  /* ---------- events ---------- */
  el.cupWrap.addEventListener('click', toggleCup);
  el.cupWrap.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleCup(); }
  });
  el.btnCup.addEventListener('click', toggleCup);
  el.btnRefill.addEventListener('click', refillTank);
  el.btnDrain.addEventListener('click', drainTank);
  el.btnReset.addEventListener('click', reset);
  el.tankSlider.addEventListener('input', () => {
    state.tank = Number(el.tankSlider.value);
    render();
  });
  el.volChips.forEach((chip) => chip.addEventListener('click', () => selectVolume(Number(chip.dataset.index))));
  el.btnMute.addEventListener('click', () => {
    state.muted = !state.muted;
    el.btnMute.classList.toggle('is-muted', state.muted);
    el.btnMute.setAttribute('aria-pressed', String(state.muted));
    if (!state.muted) beep(60, 1200);
  });

  /* ---------- go ---------- */
  state = freshState();
  log('Power on · Arduino Uno booting');
  render();
  window.setInterval(() => tick(performance.now()), TICK_MS);
}
