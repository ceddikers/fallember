'use strict';
// Small gifts, felt (polish, 2026-12-23). Three things happened without anything happening:
//  - The Ember Well filled a fighter's ultimate and cut straight to the map, with a line in the footer. Now their face comes up with the
//    ring round it, it fills, and it catches. Drinking and drawing embers stay on the well long enough to see the numbers land.
//  - The smith on the road tempered a piece and only the price moved. It is the hammer from town now (js/forgefx.js), and sharpening runs an
//    edge of light down every weapon.
//  - Trading up at the stall was a coin sound and a striped bar. Now the three are pressed into the one.
// Nothing here holds a player up: Space goes on, and pressing again on a list starts the next.

const StopFX = {
  on: null, bits: [],
  // o: { kind: 'ring' | 'heal' | 'embers' | 'whet', who, from }, then(): what comes after; false if nothing plays (no motion, the checking tools)
  start(o, then) {
    if (!App.live || !uiMotion() || App.screen !== 'run') return false;
    if (typeof ForgeShow !== 'undefined') ForgeShow.on = null;          // (one at a time)
    this.on = Object.assign({ t0: UIA.now(), then, life: { ring: 1.75, heal: 1.25, embers: 1.25, whet: 1.05, shrine: 0.94, train: 4.2, shrineOut: 0.42, got: o.kind === 'got' && gearOfItem(o.id) ? 3.4 : 1.2 }[o.kind], full: false }, o); this.bits = []; this.last = UIA.now();
    if (o.kind === 'got') Sfx.play(gearOfItem(o.id) ? 'lvJackpot' : 'lvBright', 0.12); else if (o.kind !== 'whet' && !/^(shrine|train)/.test(o.kind)) Sfx.play(o.kind === 'heal' ? 'mend' : 'flare');
    return true;
  },
  t() { return UIA.now() - this.on.t0; },
  // what comes after runs before the next picture is begun, not in the middle of this one: the screens fade into each other, and the one held for
  // it was half drawn (a frame of bare road)
  end() { const o = this.on; if (!o || o.over) return; if (o.then && this.drawing) { o.over = true; this.due = o; return; } this.on = null; if (o.then) o.then(); },
  next() { const o = this.due; this.due = null; if (o && this.on === o) { this.on = null; o.then(); } },
  key(code) { if (!this.on.then) return false; if (this.on.kind === 'train') { if (ACT_KEYS.has(code) || DODGE_KEYS.has(code)) TrainReel.press(); return true; } if ((ACT_KEYS.has(code) || DODGE_KEYS.has(code)) && this.t() > 0.25) this.end(); return true; },
  // sparks: up from (x, y), falling (g > 0) or rising (g < 0)
  burst(x, y, n, o = {}) { for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI * (0.1 + 0.8 * Math.random()) : Math.random() * TAU, v = (o.v || 90) * (0.35 + Math.random()); this.bits.push({ x: x + (Math.random() - 0.5) * (o.w || 4), y: y + (Math.random() - 0.5) * (o.h || 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 220 : o.g, a: -Math.random() * (o.late || 0), l: 0.35 + Math.random() * 0.5, c: o.c || ['#ffffff', '#ffd27a', '#f0801c'] }); } },
  step() {
    const g = UI.g, w = UIA.now(), dt = clamp(w - this.last, 0, 0.05); this.last = w;
    for (const p of this.bits) { p.a += dt; if (p.a < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= 1 - 1.4 * dt; const k = p.a / p.l; if (k >= 1) continue; const s = k < 0.4 ? 2 : 1; g.fillStyle = p.c[k < 0.25 ? 0 : k < 0.6 ? 1 : 2]; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    this.bits = this.bits.filter(p => p.a < p.l);
  },
  // the ring's own dots, once: [x, y, angle from the top, how far out]
  ringDots() { if (this.dots) return this.dots; const L = []; for (let j = -52; j <= 52; j++) for (let i = -52; i <= 52; i++) { const d = Math.hypot(i, j); if (d >= 44 && d <= 51.4) L.push([i, j, (Math.atan2(i, -j) + TAU) % TAU / TAU, d]); } return (this.dots = L); },
  draw() {
    const o = this.on; if (!o) return; if (gameWindowOpen()) { o.t0 += UIA.now() - this.last; this.last = UIA.now(); }          // (it waits while the options are open)
    let t = this.t(); const g = UI.g, X = 395, Y = 176, a = uiEase(t, 0.14) * (o.then ? 1 : clamp((o.life - t) / 0.2, 0, 1));
    if (t >= o.life) { this.end(); if (!o.over) return; t = o.life - 0.001; }          // (its last picture stays until the next screen is there)
    if (/^shrine/.test(o.kind)) return ShrineView.fx(o, t);          // (js/shrineview.js)
    if (o.kind === 'train') return TrainReel.fx(o, t);          // (js/trainreel.js)
    g.save(); g.globalAlpha = a;
    if (o.kind === 'ring') {
      g.fillStyle = 'rgba(8,5,7,0.8)'; g.fillRect(0, 0, UW, UH);
      const k = lerp(o.from, 1, smooth(clamp((t - 0.2) / 0.5, 0, 1))), full = t > 0.72, since = t - 0.72, f = full ? Math.max(0, 1 - since / 0.22) : 0, pop = full ? 1 + 0.1 * Math.max(0, 1 - since / 0.18) : 1;
      if (full && !o.full) { o.full = true; Sfx.play('ignite'); Sfx.play('lvBright', 0.05); for (let i = 0; i < 54; i++) { const q = i / 54 * TAU, v = 60 + Math.random() * 130; this.bits.push({ x: X + Math.cos(q) * 48, y: Y + Math.sin(q) * 48, vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: -40, a: 0, l: 0.4 + Math.random() * 0.5, c: ['#ffffff', '#ffd27a', '#f0801c'] }); } }
      { const G = g.createRadialGradient(X, Y, 20, X, Y, 130), L = 0.18 + 0.2 * k + 0.5 * f; G.addColorStop(0, `rgba(255,170,80,${L})`); G.addColorStop(1, 'rgba(120,30,10,0)'); g.fillStyle = G; g.fillRect(X - 130, Y - 130, 260, 260); }
      uiPortrait(o.who, full ? 'determined' : 'neutral', X - 32, Y - 32, 64);
      for (const [i, j, q, d] of this.ringDots()) {
        const lit = q <= k, edge = d < 45.4 || d > 50.2, head = lit && !full && k - q < 0.03;
        g.fillStyle = f > 0.35 ? '#ffffff' : lit ? (edge ? '#a8601c' : head ? '#ffffff' : d > 48.6 ? '#ffe39a' : d > 46.8 ? '#ffb84a' : '#e0802a') : edge ? '#120d16' : '#2a1c22';
        g.fillRect(Math.round(X + i * pop), Math.round(Y + j * pop), full && f > 0 ? 2 : 1, full && f > 0 ? 2 : 1);
      }
      if (full) { const s = KITS[o.who].name.toUpperCase() + ': ULTIMATE READY', b = uiBack(since, 0.26), T = bigText(s, 2, '#fff4dc', { outline: INK, ow: 2, shear: -0.05 }); g.save(); g.globalAlpha = a * clamp(since / 0.1, 0, 1); drawT(g, T, Math.round(X - T.tw / 2), Math.round(Y + 66 + (1 - b) * 14)); g.restore(); }
    } else if (o.kind === 'got') {
      // bought: it drops into view, hits, and shows what it is (a finished piece stays until Space, a few seconds at most)
      const G = gearOfItem(o.id), rar = G ? G.rar : ITEMS[o.id].rar, col = RARITY[rar].col, im = itemArt(o.id, true, G ? 4 : 3), s = t - 0.14, y0 = G ? 128 : 168;
      g.fillStyle = 'rgba(8,5,7,0.86)'; g.fillRect(184, 66, UW - 184, 262);
      if (s > 0 && !o.full) { o.full = true; this.burst(X, y0, 22 + rar * 9, { v: 170, w: 30, h: 30, g: 160, c: ['#ffffff', col, '#8a4a1c'] }); }
      if (s > 0) { const G2 = g.createRadialGradient(X, y0, 6, X, y0, 130), f = 0.22 + 0.5 * Math.max(0, 1 - s / 0.25); G2.addColorStop(0, `rgba(255,214,140,${f})`); G2.addColorStop(1, 'rgba(120,50,10,0)'); g.fillStyle = G2; g.fillRect(X - 130, Math.max(66, y0 - 130), 260, 328 - Math.max(66, y0 - 130)); }
      const k = s < 0 ? 2.2 - 1.2 * Math.pow(t / 0.14, 2) : 1 + 0.14 * Math.max(0, 1 - s / 0.14); g.save(); g.imageSmoothingEnabled = false; g.translate(X, y0); g.scale(k, k); g.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); g.restore();
      if (s > 0.06) {
        g.save(); g.globalAlpha *= clamp((s - 0.06) / 0.12, 0, 1); const nm = ITEMS[o.id].name.replace(/^Relic: /, '') + (o.n > 1 ? ' x' + o.n : ''), T = bigText(nm.toUpperCase(), 2, '#fff4dc', { outline: INK, ow: 2, shear: -0.05 }), ty = y0 + Math.round(im.height / 2) + 8;
        drawT(g, T, Math.round(X - T.tw / 2), ty); uiGems(X + (rar - 1) * 5 - Math.round((rar - 1) * 2.5), ty + T.th + 6 + (T.extra || 0), rar);
        if (G) { uiText((G.who ? 'For ' + KITS[G.who].name : 'For anyone') + '. It is in your pack', X, ty + T.th + 25 + (T.extra || 0), { color: HY.gold, align: 'center' }); uiWrapLines(gearText(G) || '', 330).forEach((l, i) => uiText(l, X, ty + T.th + 39 + (T.extra || 0) + i * 11, { color: CREAM, align: 'center' })); r2Foot('', [['SPACE', 'next']]); }
        g.restore();
      }
    } else if (o.kind === 'whet') {
      const W = o.L, n = W.length, gap = 58, x0 = X - (n - 1) * gap / 2; g.fillStyle = 'rgba(8,5,7,0.72)'; g.fillRect(184, 66, UW - 184, 262);
      W.forEach((id, i) => {
        const im = itemArt(id, false, 3), x = Math.round(x0 + i * gap - im.width / 2), y = Math.round(190 - im.height / 2), q = (t - 0.08 - i * 0.11) / 0.2;
        const [c, h] = mk(im.width, im.height); h.drawImage(im, 0, 0);
        if (q > 0 && q < 1.6) { h.globalCompositeOperation = 'source-atop'; const at = lerp(im.width + 10, -10, q); h.fillStyle = 'rgba(255,255,255,0.95)'; for (let r = 0; r < im.height; r++) h.fillRect(Math.round(at + (im.height / 2 - r) * 0.8) - 4, r, 8, 1); }
        g.drawImage(c, x, y - Math.round(4 * Math.max(0, 1 - Math.abs(q - 0.5) * 1.6)));
        if (q > 0.45 && !(o.hit || (o.hit = {}))[i]) { o.hit[i] = true; Sfx.play('brace', 0); this.burst(x + im.width * 0.7, y + im.height * 0.3, 12, { v: 110, up: true }); }
      });
      if (t > 0.3) { const T = bigText('SHARPENED', 2, '#fff4dc', { outline: INK, ow: 2, shear: -0.05 }); drawT(g, T, Math.round(X - T.tw / 2), Math.round(232 + (1 - uiBack(t - 0.3, 0.24)) * 12)); }
    } else {
      // up out of the well: embers toward the count on the left, or a warm light with motes in it
      const heal = o.kind === 'heal', C = heal ? ['#ffffff', '#ffe9a8', '#8adf7a'] : ['#ffffff', '#ffd27a', '#f0801c'];
      g.fillStyle = `rgba(8,5,7,0.55)`; g.fillRect(184, 66, UW - 184, 262);
      { const G = g.createRadialGradient(X, 300, 8, X, 300, 150), L = 0.5 * Math.sin(Math.PI * clamp(t / o.life, 0, 1)); G.addColorStop(0, heal ? `rgba(255,236,170,${L})` : `rgba(255,150,60,${L})`); G.addColorStop(1, 'rgba(120,30,10,0)'); g.fillStyle = G; g.fillRect(X - 150, 150, 300, 178); }
      if (t < 0.7) for (let i = 0, n = (this.owe = (this.owe || 0) + 120 * clamp(UIA.now() - this.last, 0, 0.05)) | 0; i < n; i++, this.owe--) this.bits.push({ x: X + (Math.random() - 0.5) * 60, y: 306, vx: heal ? (Math.random() - 0.5) * 60 : -150 - Math.random() * 190, vy: -90 - Math.random() * 90, g: heal ? -60 : -10, a: 0, l: 0.7 + Math.random() * 0.4, c: C });
      const T = bigText(o.text, 2, '#fff4dc', { outline: INK, ow: 2, shear: -0.05 }); drawT(g, T, Math.round(X - T.tw / 2), Math.round(180 + (1 - uiBack(t - 0.08, 0.26)) * 14));
    }
    this.step(); g.restore();
  },
};

const TradeFX = {
  on: null,
  start(from, to) { if (!App.live || !uiMotion()) return; this.on = { from, to, t0: UIA.now(), done: false }; StopFX.bits = []; StopFX.last = UIA.now(); },
  draw() {
    const o = this.on; if (!o) return; const g = UI.g, t = UIA.now() - o.t0, J = 0.3, L = 1.35; if (t > L || Town.mode !== 'trade') { this.on = null; return; }
    const X = Math.round(Town.DX + Town.DW / 2 + 6), Y = 244, a = uiEase(t, 0.08) * clamp((L - t) / 0.25, 0, 1);
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(18,13,14,0.96)'; g.fillRect(Town.DX + 14, 190, Town.DW - 40, 122);
    if (t < J) {          // drawn apart a little, then pressed together, faster and faster
      const q = t < 0.12 ? -0.25 * Math.sin(t / 0.12 * Math.PI / 2) : lerp(-0.25, 1, Math.pow((t - 0.12) / (J - 0.12), 3));
      [[-56, 6], [0, -34], [56, 6]].forEach(([dx, dy]) => { const im = itemArt(o.from, true, 2), k = 1 - q; g.drawImage(im, Math.round(X + dx * k - im.width / 2), Math.round(Y + dy * k - im.height / 2)); });
    } else {
      const s = t - J, col = (RARITY[ITEMS[o.to].rar] || RARITY[1]).col, im = itemArt(o.to, true, 3), k = 1 + 0.35 * Math.max(0, 1 - s / 0.16);
      if (!o.done) { o.done = true; Sfx.play(ITEMS[o.to].rar >= 3 ? 'lvJackpot' : 'lvBright'); StopFX.burst(X, Y, 26 + ITEMS[o.to].rar * 8, { v: 150, w: 20, h: 20, c: ['#ffffff', col, '#8a4a1c'] }); }
      { const G = g.createRadialGradient(X, Y, 4, X, Y, 90), f = 0.25 + 0.65 * Math.max(0, 1 - s / 0.25); G.addColorStop(0, `rgba(255,220,150,${f})`); G.addColorStop(1, 'rgba(120,50,10,0)'); g.fillStyle = G; g.fillRect(Town.DX + 14, 190, Town.DW - 40, 122); }
      g.save(); g.imageSmoothingEnabled = false; g.translate(X, Y); g.scale(k, k); g.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); g.restore();
      uiText('+1 ' + ITEMS[o.to].name, X, Y + 44, { color: s < 0.1 ? '#ffffff' : col, edge: 'line', align: 'center' });
    }
    StopFX.step(); g.restore();
  },
};

{
  const R = RunUI, b = { draw: R.draw, key: R.key, click: R.click, hover: R.hover, open: R.open };
  R.draw = function () {
    const r = b.draw.apply(this, arguments);
    if (StopFX.on && App.screen === 'run') { StopFX.drawing = true; try { StopFX.draw(); } finally { StopFX.drawing = false; } }
    if (typeof ForgeShow !== 'undefined' && ForgeShow.on && App.screen === 'run') { if (this.mode === 'smith') ForgeShow.draw(); else ForgeShow.on = null; }
    return r;
  };
  R.key = function (code) { if (StopFX.on && StopFX.on.then && code !== 'Escape') return StopFX.key(code); return b.key.apply(this, arguments); };
  R.click = function (x, y, button) { if (StopFX.on && StopFX.on.then) return StopFX.key('Space'); return b.click.apply(this, arguments); };
  if (b.hover) R.hover = function () { if (StopFX.on && StopFX.on.then) return; return b.hover.apply(this, arguments); };
  R.open = function () { if (StopFX.on) StopFX.on = null; return b.open.apply(this, arguments); };
  const rr = renderRun; renderRun = function () { if (StopFX.due) StopFX.next(); return rr.apply(this, arguments); };
  const tr = Town.trade, dr = Town.draw;
  Town.trade = function (id) { const to = tradeOf(id), n = Bank.items[to] || 0, r = tr.apply(this, arguments); this.flash = null; if ((Bank.items[to] || 0) > n) { TradeFX.start(id, to); if (TradeFX.on) this.msg = null; } return r; };
  Town.draw = function () { const r = dr.apply(this, arguments); if (TradeFX.on) TradeFX.draw(); return r; };
}
