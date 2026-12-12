/* =========================================================
   AquaDose brag reel · injected canvas animation + recorder
   Opens an overlay on the main page, renders a 15 s promo
   following the site artifacts, and records it to WebM.
   ========================================================= */
(() => {
  'use strict';
  if (window.__brag) return;

  const style = document.createElement('style');
  style.textContent = `
    #brag-overlay { position: fixed; inset: 0; z-index: 400; display: grid; place-items: center;
      padding: 20px; background: rgba(2,8,14,.92); backdrop-filter: blur(10px); }
    #brag-overlay .brag-box { display: flex; flex-direction: column; gap: 12px; align-items: center; width: min(1280px, 96vw); }
    #brag-canvas { width: 100%; height: auto; border-radius: 18px; border: 1px solid rgba(148,197,226,.2);
      box-shadow: 0 30px 80px rgba(0,0,0,.55); background: #04121f; }
    #brag-overlay .brag-bar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center; }
    #brag-record { appearance: none; border: 0; cursor: pointer; padding: 13px 24px; border-radius: 999px;
      font: 700 15px/1 "Segoe UI", system-ui, sans-serif; color: #03222e;
      background: linear-gradient(120deg, #38e1d6, #4cc9f0); box-shadow: 0 12px 30px rgba(56,225,214,.26); }
    #brag-record:disabled { opacity: .5; cursor: progress; }
    #brag-record:hover:not(:disabled) { transform: translateY(-2px); }
    #brag-close { appearance: none; border: 1px solid rgba(148,197,226,.28); background: rgba(255,255,255,.05);
      color: #eaf4fb; width: 40px; height: 40px; border-radius: 50%; font-size: 20px; cursor: pointer; }
    #brag-meta { font: 13px "Segoe UI", system-ui, sans-serif; color: #9fb8ca; }
    #brag-meta strong { color: #eaf4fb; }
    #brag-preview { display: none; width: min(760px, 100%); border-radius: 14px; border: 1px solid rgba(148,197,226,.2); }
    #brag-preview.show { display: block; }
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.id = 'brag-overlay';
  overlay.innerHTML = `
    <div class="brag-box">
      <canvas id="brag-canvas" width="1280" height="720" aria-label="Brag reel animation"></canvas>
      <div class="brag-bar">
        <button type="button" id="brag-record">▶ Record brag video</button>
        <span id="brag-meta">15 s · 1280×720 · soundtrack · records in the browser</span>
        <button type="button" id="brag-close" aria-label="Close brag reel">×</button>
      </div>
      <video id="brag-preview" controls></video>
    </div>`;
  document.body.appendChild(overlay);

  const canvas = document.getElementById('brag-canvas');
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 720;
  const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
  const MONO = '"Cascadia Code", Consolas, monospace';
  const PAL = {
    text: '#eaf4fb', muted: '#9fb8ca', faint: '#6f8b9f',
    aqua: '#38e1d6', cyan: '#4cc9f0', blue: '#3a86ff', green: '#3ddc97',
    red: '#ff5d73', amber: '#ffd166'
  };

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function glow(x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function text(str, x, y, opts = {}) {
    const { size = 24, weight = 700, color = PAL.text, align = 'left', alpha = 1, font = FONT, letter = 0, baseline = 'middle' } = opts;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;
    if (letter) {
      const chars = [...str];
      const width = chars.reduce((w, ch) => w + ctx.measureText(ch).width + letter, -letter);
      let cx = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
      for (const ch of chars) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + letter; }
    } else {
      ctx.fillText(str, x, y);
    }
    ctx.restore();
  }

  function gradText(str, x, y, size, align = 'center', alpha = 1) {
    const g = ctx.createLinearGradient(x - 320, y, x + 320, y);
    g.addColorStop(0, PAL.aqua); g.addColorStop(0.55, PAL.cyan); g.addColorStop(1, '#8db8ff');
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = g;
    ctx.font = `800 ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  function pill(label, cx, cy, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = `700 13px ${FONT}`;
    const w = ctx.measureText(label).width + 34;
    rr(cx - w / 2, cy - 16, w, 32, 16);
    ctx.fillStyle = 'rgba(56,225,214,.1)'; ctx.fill();
    ctx.strokeStyle = 'rgba(56,225,214,.32)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = PAL.aqua;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy);
    ctx.restore();
  }

  function card(x, y, w, h, r = 20, fill = 'rgba(255,255,255,.045)', stroke = 'rgba(148,197,226,.18)') {
    rr(x, y, w, h, r);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
  }

  function kicker(label, x, y, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    circle(x + 4, y, 4); ctx.fillStyle = PAL.aqua; ctx.fill();
    text(label, x + 16, y, { size: 13, weight: 700, color: PAL.aqua, letter: 2.4 });
    ctx.restore();
  }

  function drawBackground(t) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#04121f'); g.addColorStop(0.5, '#071c2e'); g.addColorStop(1, '#04121f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    glow(W * 0.82, H * 0.06, 520, 'rgba(58,134,255,.20)');
    glow(W * 0.08, H * 0.86, 480, 'rgba(56,225,214,.13)');
    ctx.strokeStyle = 'rgba(148,197,226,.05)'; ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let i = 0; i < 26; i++) {
      const seed = i * 137.5;
      const x = (seed * 3.1) % W;
      const speed = 14 + (i % 5) * 9;
      const y = H + 40 - ((t * speed + seed) % (H + 80));
      const r = 1.5 + (i % 4);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(76,201,240,${0.10 + (i % 3) * 0.04})`; ctx.stroke();
    }
  }

  const dropPath = new Path2D('M32 4C22 18 12 30 12 42a20 20 0 0 0 40 0C52 30 42 18 32 4Z');
  function drawDroplet(cx, cy, scale, alpha = 1) {
    const g = ctx.createLinearGradient(cx - 60 * scale, cy - 60 * scale, cx + 60 * scale, cy + 60 * scale);
    g.addColorStop(0, PAL.aqua); g.addColorStop(1, PAL.blue);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(cx - 32 * scale, cy - 32 * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(56,225,214,.45)'; ctx.shadowBlur = 40;
    ctx.fill(dropPath);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(22, 44); ctx.bezierCurveTo(22, 52, 27, 58, 34, 60); ctx.stroke();
    ctx.restore();
  }

  /* ---------- slides (reuse already-loaded PPT thumbnails) ---------- */
  const loadedThumbs = [...document.querySelectorAll('.ppt-thumb img')];
  const slideImgs = loadedThumbs.length === 10
    ? loadedThumbs
    : Array.from({ length: 10 }, (_, i) => {
        const img = new Image();
        img.src = `assets/ppt/slide-${String(i + 1).padStart(2, '0')}.jpeg`;
        return img;
      });

  function drawImageContain(img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) {
      rr(x, y, w, h, 10); ctx.fillStyle = '#071a2c'; ctx.fill();
      return;
    }
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.save();
    rr(x, y, w, h, 10); ctx.clip();
    ctx.fillStyle = '#020b14'; ctx.fillRect(x, y, w, h);
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  /* ---------- scenes ---------- */
  function sceneIntro(t) {
    const a = easeOut(clamp01(t * 2.6));
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.55 + i * 0.33) % 1);
      circle(640, 250, 100 + p * 180);
      ctx.strokeStyle = `rgba(56,225,214,${0.22 * (1 - p)})`; ctx.lineWidth = 1; ctx.stroke();
    }
    drawDroplet(640, 245, 1.55 + Math.sin(t * Math.PI) * 0.05, a);
    text('AQUADOSE', 640, 396, { size: 46, weight: 800, align: 'center', alpha: a, letter: 12 });
    gradText('Automatic Water Dispenser', 640, 456, 42, 'center', a);
    text('Contactless sensing · measured volume · Arduino Uno', 640, 515, { size: 19, weight: 500, color: PAL.muted, align: 'center', alpha: a });
    pill('NMIET · EEE MINI PROJECT 2026–27', 640, 562, a);
  }

  function sceneSim(t) {
    const a = easeOut(clamp01(t * 3));
    kicker('WORKING SIMULATOR', 80, 78, a);
    text('Place a cup. It measures.', 80, 126, { size: 38, weight: 800, alpha: a });

    card(80, 178, 590, 452, 26);
    const tx = 140, ty = 220, tw = 168, th = 196;
    rr(tx, ty, tw, th, 14);
    ctx.strokeStyle = 'rgba(180,222,245,.4)'; ctx.lineWidth = 2; ctx.stroke();
    const fill = lerp(0.28, 0.82, easeInOut(clamp01(t * 1.3)));
    ctx.save();
    rr(tx, ty, tw, th, 14); ctx.clip();
    const wg = ctx.createLinearGradient(0, ty + th * (1 - fill), 0, ty + th);
    wg.addColorStop(0, 'rgba(56,225,214,.8)'); wg.addColorStop(1, 'rgba(58,134,255,.85)');
    ctx.fillStyle = wg;
    ctx.fillRect(tx, ty + th * (1 - fill), tw, th * fill);
    for (let i = 0; i < 6; i++) {
      const p = (t * 1.4 + i * 0.17) % 1;
      ctx.beginPath();
      ctx.arc(tx + 20 + (i * 27) % (tw - 40), ty + th - 12 - p * 120, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - p)})`; ctx.fill();
    }
    ctx.restore();
    text('2 L tank', tx, ty + th + 22, { size: 12, weight: 600, color: PAL.faint });

    rr(tx + 52, ty - 30, 64, 20, 5);
    ctx.fillStyle = '#12404f'; ctx.fill();
    ctx.strokeStyle = 'rgba(76,201,240,.5)'; ctx.stroke();
    circle(tx + 70, ty - 20, 5); circle(tx + 98, ty - 20, 5);
    ctx.fillStyle = '#cfe1ec'; ctx.fill();

    ctx.fillStyle = '#2a495e';
    ctx.fillRect(tx + tw / 2 - 4, ty + th, 8, 42);
    ctx.beginPath();
    ctx.moveTo(tx + tw / 2 - 15, ty + th + 42);
    ctx.lineTo(tx + tw / 2 + 15, ty + th + 42);
    ctx.lineTo(tx + tw / 2 + 9, ty + th + 64);
    ctx.lineTo(tx + tw / 2 - 9, ty + th + 64);
    ctx.closePath();
    ctx.fillStyle = '#41677f'; ctx.fill();

    if (t > 0.55) {
      const sg = ctx.createLinearGradient(0, ty + th + 64, 0, ty + th + 140);
      sg.addColorStop(0, 'rgba(180,245,250,.9)'); sg.addColorStop(1, 'rgba(76,201,240,.6)');
      ctx.fillStyle = sg;
      ctx.fillRect(tx + tw / 2 - 2.5, ty + th + 64, 5, 78);
    }

    const cupX = tx + tw / 2 - 42, cupY = ty + th + 138, cupW = 84, cupH = 104;
    ctx.beginPath();
    ctx.moveTo(cupX + 5, cupY); ctx.lineTo(cupX + cupW - 5, cupY);
    ctx.lineTo(cupX + cupW - 12, cupY + cupH); ctx.lineTo(cupX + 12, cupY + cupH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(190,232,250,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,232,250,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.clip();
    const cupFill = lerp(0.02, 0.62, clamp01((t - 0.55) * 1.6));
    const cg = ctx.createLinearGradient(0, cupY + cupH * (1 - cupFill), 0, cupY + cupH);
    cg.addColorStop(0, 'rgba(56,225,214,.8)'); cg.addColorStop(1, 'rgba(58,134,255,.9)');
    ctx.fillStyle = cg;
    ctx.fillRect(cupX, cupY + cupH * (1 - cupFill), cupW, cupH * cupFill);
    ctx.restore();
    rr(cupX - 22, cupY + cupH + 8, cupW + 44, 12, 5);
    ctx.fillStyle = '#24404f'; ctx.fill();

    const lx = 710, ly = 210, lw = 480, lh = 132;
    card(lx, ly, lw, lh, 14, '#0d2417', 'rgba(168,224,160,.28)');
    rr(lx + 14, ly + 14, lw - 28, lh - 28, 7);
    ctx.fillStyle = '#9ad894'; ctx.fill();
    text('DISPENSING...', lx + 30, ly + 52, { size: 24, weight: 700, color: '#0a2b1e', font: MONO });
    text('200 mL', lx + 30, ly + 90, { size: 24, weight: 700, color: '#0a2b1e', font: MONO });

    [['Target volume', '200 mL'], ['Flow rate', '17.3 mL/s'], ['Run time', '11.6 s']].forEach((it, i) => {
      const x = 710 + i * 162, y = 372;
      card(x, y, 150, 88, 12);
      text(it[0], x + 14, y + 28, { size: 11, weight: 700, color: PAL.faint, letter: 0.6 });
      text(it[1], x + 14, y + 58, { size: 21, weight: 800 });
    });

    [[PAL.green, 'D8', true], [PAL.amber, 'pump', true], [PAL.red, 'D9', false]].forEach((led, i) => {
      const x = 724 + i * 130;
      circle(x, 510, 9);
      ctx.fillStyle = led[2] ? led[0] : '#1b2b36';
      ctx.shadowColor = led[2] ? led[0] : 'transparent';
      ctx.shadowBlur = led[2] ? 16 : 0;
      ctx.fill(); ctx.shadowBlur = 0;
      text(led[1], x + 18, 510, { size: 12, weight: 700, color: PAL.muted });
    });

    ['100', '200', '250', '500'].forEach((c, i) => {
      const x = 712 + i * 118;
      rr(x, 556, 104, 38, 19);
      ctx.fillStyle = i === 1 ? 'rgba(56,225,214,.9)' : 'rgba(255,255,255,.05)'; ctx.fill();
      ctx.strokeStyle = i === 1 ? 'transparent' : 'rgba(148,197,226,.3)'; ctx.stroke();
      text(c + ' mL', x + 52, 575, { size: 13, weight: 700, align: 'center', color: i === 1 ? '#03222e' : PAL.muted });
    });
  }

  function scenePpt(t) {
    const a = easeOut(clamp01(t * 3));
    kicker('THE PRESENTATION', 80, 78, a);
    text('10 slides, ready to show.', 80, 126, { size: 38, weight: 800, alpha: a });

    const frameX = 120, frameY = 180, frameW = 1040, frameH = 380;
    card(frameX - 12, frameY - 12, frameW + 24, frameH + 86, 22, 'rgba(255,255,255,.03)');

    const idx = Math.floor(t * 9) % 10;
    drawImageContain(slideImgs[idx], frameX, frameY, frameW, frameH);

    const tw = 88, gap = 12, total = 10 * tw + 9 * gap;
    const startX = (W - total) / 2;
    for (let i = 0; i < 10; i++) {
      const x = startX + i * (tw + gap);
      const y = 582;
      rr(x, y, tw, 52, 6);
      ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill();
      const im = slideImgs[i];
      if (im && im.complete && im.naturalWidth) {
        ctx.save();
        rr(x, y, tw, 52, 6); ctx.clip();
        const s = Math.max(tw / im.naturalWidth, 52 / im.naturalHeight);
        ctx.globalAlpha = i === idx ? 1 : 0.45;
        ctx.drawImage(im, x + (tw - im.naturalWidth * s) / 2, y + (52 - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
        ctx.restore();
      }
      if (i === idx) {
        rr(x - 2, y - 2, tw + 4, 56, 8);
        ctx.strokeStyle = PAL.aqua; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    text(`Slide ${idx + 1} of 10 · autoplay starts when you click the deck`, W / 2, 668, { size: 13, weight: 600, color: PAL.faint, align: 'center' });
  }

  function sceneReport(t) {
    const a = easeOut(clamp01(t * 3));
    kicker('PROJECT REPORT', 80, 78, a);
    text('Engineered, calibrated, tested.', 80, 126, { size: 38, weight: 800, alpha: a });

    const stats = [
      ['17.3 mL/s', 'calibrated flow rate', PAL.aqua],
      ['< 0.5%', 'average volume error', PAL.cyan],
      ['< 0.1 s', 'stop when cup removed', PAL.green],
      ['₹2,060', 'prototype cost', PAL.amber]
    ];
    stats.forEach((s, i) => {
      const p = easeOut(clamp01((t - i * 0.1) * 3));
      const x = 90 + (i % 2) * 530;
      const y = 196 + Math.floor(i / 2) * 168;
      ctx.save();
      ctx.globalAlpha *= p;
      card(x, y, 500, 140, 18);
      text(s[0], x + 30, y + 56, { size: 42, weight: 800, color: s[2] });
      text(s[1], x + 30, y + 102, { size: 15, weight: 600, color: PAL.muted });
      rr(x + 30, y + 120, 440 * p, 4, 2);
      ctx.fillStyle = s[2] + '88'; ctx.fill();
      ctx.restore();
    });

    [['100 mL', 99.6], ['200 mL', 199.2], ['250 mL', 250.4], ['500 mL', 498.4]].forEach((r, i) => {
      text(r[0], 90 + i * 280, 566, { size: 12, weight: 700, color: PAL.faint });
    });
    text('Volume accuracy: five trials per preset', 90, 604, { size: 14, weight: 600, color: PAL.muted });
  }

  function sceneCode(t) {
    const a = easeOut(clamp01(t * 3));
    kicker('ARDUINO CODE', 80, 78, a);
    text('The sketch that runs it.', 80, 126, { size: 38, weight: 800, alpha: a });

    card(100, 182, 1080, 420, 18, 'rgba(3,14,24,.92)', 'rgba(148,197,226,.24)');
    [PAL.red, PAL.amber, PAL.green].forEach((c, i) => { circle(130 + i * 22, 208, 5); ctx.fillStyle = c; ctx.fill(); });
    text('automatic_water_dispenser.ino', 222, 208, { size: 12, weight: 600, color: PAL.faint, font: MONO });

    const lines = [
      '// Automatic Water Dispenser System',
      '#include <Wire.h>',
      '#include <LiquidCrystal_I2C.h>',
      '',
      'const int IR_PIN     = 2;',
      'const int FLOAT_PIN  = 3;',
      'const int RELAY_PIN  = 7;',
      'const float FLOW_ML_PER_S = 17.3;',
      '',
      'bool containerDetected() {',
      '  if (!irSeesObject()) return false;',
      '  unsigned long t0 = millis();',
      '  while (millis() - t0 < 500) {',
      '    if (!irSeesObject()) return false;'
    ];
    const chars = Math.floor(t * 300);
    let used = 0;
    lines.forEach((line, i) => {
      const visible = Math.max(0, Math.min(line.length, chars - used));
      used += line.length + 4;
      if (visible <= 0) return;
      let color = '#cfe7f5';
      if (line.trim().startsWith('//')) color = PAL.faint;
      else if (line.includes('#include')) color = PAL.aqua;
      else if (line.includes('const')) color = PAL.amber;
      else if (line.includes('void') || line.includes('bool')) color = PAL.cyan;
      text(line.slice(0, visible), 140, 252 + i * 22, { size: 14, weight: 500, color, font: MONO });
    });
    if ((t * 2) % 1 < 0.5) {
      ctx.fillStyle = PAL.aqua;
      ctx.fillRect(140, 252 + 24 * 14 + 2, 8, 14);
    }
  }

  function sceneOutro(t) {
    const a = easeOut(clamp01(t * 3));
    drawDroplet(640, 220, 1.25, a);
    text('AquaDose', 640, 342, { size: 54, weight: 800, align: 'center', alpha: a, letter: 2 });
    text('A smart, hygienic and sustainable solution.', 640, 404, { size: 22, weight: 500, color: PAL.muted, align: 'center', alpha: a });
    text('Utkarsh Sharma · Soham Khare · Soham Bhange · Srishti Bhenge · Prithviraj', 640, 480, { size: 15, weight: 600, color: PAL.muted, align: 'center', alpha: a });
    text('NMIET · Talegaon Dabhade, Pune · 2026–27', 640, 516, { size: 13, weight: 600, color: PAL.faint, align: 'center', alpha: a });
  }

  const SCENES = [
    { name: 'Intro', dur: 3.0, draw: sceneIntro },
    { name: 'Simulator', dur: 3.2, draw: sceneSim },
    { name: 'PPT', dur: 2.6, draw: scenePpt },
    { name: 'Report', dur: 2.4, draw: sceneReport },
    { name: 'Code', dur: 2.2, draw: sceneCode },
    { name: 'Outro', dur: 1.6, draw: sceneOutro }
  ];
  const TOTAL = SCENES.reduce((sum, s) => sum + s.dur, 0);
  const TRANSITION = 0.45;

  function sceneAt(t) {
    let acc = 0;
    for (let i = 0; i < SCENES.length; i++) {
      const s = SCENES[i];
      if (t < acc + s.dur || i === SCENES.length - 1) return { index: i, scene: s, start: acc, local: clamp01((t - acc) / s.dur) };
      acc += s.dur;
    }
    return { index: 0, scene: SCENES[0], start: 0, local: 0 };
  }

  function drawChrome(t) {
    const p = clamp01(t / TOTAL);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(0, H - 4, W, 4);
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, PAL.aqua); g.addColorStop(1, PAL.cyan);
    ctx.fillStyle = g; ctx.fillRect(0, H - 4, W * p, 4);
    text('AQUADOSE', W - 42, 40, { size: 12, weight: 800, color: 'rgba(234,244,251,.5)', align: 'right', letter: 3 });
    text('NMIET · EEE MINI PROJECT', W - 42, 58, { size: 10, weight: 600, color: 'rgba(159,184,202,.42)', align: 'right', letter: 1.6 });
    text(sceneAt(t).scene.name.toUpperCase(), 42, H - 28, { size: 10, weight: 700, color: 'rgba(159,184,202,.5)', letter: 2 });
  }

  function drawFrame(t) {
    drawBackground(t);
    const info = sceneAt(t);
    const prev = info.index > 0 ? SCENES[info.index - 1] : null;
    if (!prev) {
      info.scene.draw(info.local);
    } else {
      const into = t - info.start;
      if (into < TRANSITION) {
        prev.draw(1);
        const p = easeInOut(into / TRANSITION);
        ctx.save();
        circle(W / 2, H / 2, Math.max(2, p * 780)); ctx.clip();
        info.scene.draw(info.local);
        ctx.restore();
        circle(W / 2, H / 2, Math.max(2, p * 780));
        ctx.strokeStyle = `rgba(56,225,214,${0.45 * (1 - p)})`; ctx.lineWidth = 2; ctx.stroke();
      } else {
        info.scene.draw(info.local);
      }
    }
    drawChrome(t);
  }

  /* ---------- audio ---------- */
  function buildAudio(duration) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = 0.16;
    master.connect(ac.destination);
    const dest = ac.createMediaStreamDestination();
    master.connect(dest);
    const t0 = ac.currentTime + 0.08;

    const pad = ac.createGain();
    pad.gain.setValueAtTime(0.0001, t0);
    pad.gain.linearRampToValueAtTime(0.5, t0 + 1.6);
    pad.gain.setValueAtTime(0.5, t0 + duration - 2.6);
    pad.gain.linearRampToValueAtTime(0.0001, t0 + duration - 0.2);
    pad.connect(master);
    [110, 164.81, 220, 329.63].forEach((f, i) => {
      const o = ac.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = (i - 1.5) * 5;
      o.connect(pad);
      o.start(t0); o.stop(t0 + duration);
    });

    const pluck = (t, freq, amp) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.46);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.5);
    };
    const kick = (t) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(125, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.17);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.28);
    };
    const droplet = (t, seed) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      const f = 880 + seed * 140;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      o.connect(g).connect(master); o.start(t); o.stop(t + 0.36);
    };

    const notes = [440, 523.25, 659.25, 783.99, 659.25, 523.25, 440, 392];
    const beat = 0.375;
    for (let i = 0; i * beat < duration - 0.8; i++) {
      const t = t0 + i * beat;
      pluck(t, notes[i % notes.length], i % 4 === 0 ? 0.13 : 0.075);
      if (i % 4 === 0) kick(t);
    }
    [0, 3, 6.2, 8.8, 11.2, 13.4].forEach((s, i) => droplet(t0 + s, i));

    return { ac, dest, stop: () => setTimeout(() => ac.close().catch(() => {}), duration * 1000 + 900) };
  }

  /* ---------- recording ---------- */
  let recording = false;
  let startTime = 0;
  let rafId = 0;

  function pickMime() {
    const options = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    return options.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function record() {
    if (recording) return;
    const mime = pickMime();
    if (!window.MediaRecorder || !mime || !canvas.captureStream) {
      document.getElementById('brag-meta').textContent = 'MediaRecorder is not available in this browser.';
      return;
    }
    recording = true;
    const btn = document.getElementById('brag-record');
    btn.disabled = true;
    btn.textContent = '● Recording…';

    const audio = buildAudio(TOTAL);
    const stream = canvas.captureStream(30);
    if (audio) stream.addTrack(audio.dest.stream.getAudioTracks()[0]);

    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1800000, audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      cancelAnimationFrame(rafId);
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      download(blob, `aquadose-brag.${ext}`);
      const preview = document.getElementById('brag-preview');
      preview.src = URL.createObjectURL(blob);
      preview.classList.add('show');
      document.getElementById('brag-meta').innerHTML = `<strong>Saved</strong> · ${(blob.size / 1048576).toFixed(2)} MB · ${mime} · download started`;
      btn.disabled = false;
      btn.textContent = '↻ Render again';
      if (audio) audio.stop();
      recording = false;
      window.__bragDone = { size: blob.size, mime, name: `aquadose-brag.${ext}` };
    };
    rec.start(250);
    startTime = performance.now();
    const loop = (now) => {
      const t = (now - startTime) / 1000;
      if (t >= TOTAL) { drawFrame(TOTAL - 0.001); return; }
      drawFrame(t);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, TOTAL * 1000 + 350);
  }

  document.getElementById('brag-record').addEventListener('click', record);
  document.getElementById('brag-close').addEventListener('click', () => {
    cancelAnimationFrame(rafId);
    overlay.remove();
    delete window.__brag;
  });

  drawFrame(0.9);
  window.__brag = { start: record, canvas, get done() { return window.__bragDone; } };
})();
