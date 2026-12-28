'use strict';
// What area 6's gear looks like (js/area6-arms.js has its rules): on the stage as it works, in the hand, and in the bags. Loaded after
// js/area5-gear.js and js/hours-gear.js. Names here start with a6 or A6.

// ---------------------------------------------------------------- what it sounds like
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  a6Leaf(S, t) { S.swish(t, { dur: 0.2, f0: 1400, fp: 5200, f1: 2600, q: 0.9, gain: 0.2, peak: 0.35 }); S.burst(t + 0.05, { dur: 0.05, f: 3400, q: 1, gain: 0.08 }); S.burst(t + 0.11, { dur: 0.03, f: 2300, q: 1.4, gain: 0.07 }); },
  a6Write(S, t) { for (let i = 0; i < 7; i++) S.scrape(t + i * 0.065, { dur: 0.05, f0: 2600 + 300 * (i % 3), f1: 3900, q: 5, gain: 0.05 }); },
  a6Open(S, t) { S.thump(t, { f0: 170, f1: 48, dur: 0.2, gain: 0.4 }); S.swish(t, { dur: 0.3, f0: 900, fp: 4600, f1: 1100, q: 0.9, gain: 0.34, peak: 0.16 }); for (const [f, g] of [[988, 0.05], [1480, 0.035]]) S.tone(t + 0.02, 0.6, { type: 'triangle', f0: f, f1: f, gain: g, attack: 0.004 }); },
  a6Pebble(S, t, k = 1) { S.burst(t, { dur: 0.018, f: 3600 + 240 * k, q: 2.6, gain: 0.26 }); S.thump(t, { f0: 260, f1: 120, dur: 0.06, gain: 0.24 }); S.swish(t + 0.03, { dur: 0.32, f0: 2600, fp: 1700, f1: 620, q: 0.8, gain: 0.17, peak: 0.12 }); for (let i = 0; i < 4; i++) S.tone(t + 0.07 + i * 0.05, 0.06, { type: 'sine', f0: 900 + 260 * i, f1: 1500 + 260 * i, gain: 0.03, attack: 0.004 }); },
  a6Pane(S, t, k = 1) { [1175, 1397, 1760, 2093, 2349].slice(0, 1 + k).forEach((f, i) => S.ring(t + i * 0.07, { f, dur: 1.1, gain: 0.045, parts: [1, 2.02, 3.1], vary: 0.004, air: 0.6 })); },
  a6Shut(S, t) { S.swish(t, { dur: 0.5, f0: 2200, fp: 700, f1: 90, q: 0.8, gain: 0.26, peak: 0.2 }); S.tone(t, 0.9, { type: 'sine', f0: 98, f1: 62, gain: 0.16, attack: 0.12 }); S.burst(t + 0.02, { dur: 0.03, f: 1500, q: 2.4, gain: 0.14 }); },
  a6Lamp(S, t) { S.tone(t, 1.0, { type: 'triangle', f0: 294, f1: 330, gain: 0.08, attack: 0.3 }); S.swish(t, { dur: 0.95, f0: 300, fp: 1500, f1: 380, q: 0.9, gain: 0.16, peak: 0.5 }); S.ring(t + 0.42, { f: 880, dur: 1.4, gain: 0.05, parts: [1, 1.5, 2.01], vary: 0.003, air: 0.8 }); },
  a6Tock(S, t) { for (const d of [0, 0.5]) { S.burst(t + d, { dur: 0.014, f: d ? 1900 : 2700, q: 4, gain: 0.26 }); S.thump(t + d, { f0: 420, f1: 190, dur: 0.04, gain: 0.13 }); } S.scrape(t + 0.16, { dur: 0.32, f0: 900, f1: 1500, q: 6, gain: 0.05 }); },
  a6Drive(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.3, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 900, q: 1, gain: 0.3 }); S.debris(t + 0.04, 7, 0.3, 500, 1700, 0.05); },
  a6Cloth(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.08, { dur: 0.12, f0: 700, fp: 2400, f1: 1100, q: 1.3, gain: 0.15, peak: 0.6 }); S.burst(t + 0.27, { dur: 0.04, f: 700, q: 1, gain: 0.2 }); },
  a6Pearl(S, t) { for (const [d, f] of [[0, 1568], [0.07, 2349]]) S.ring(t + d, { f, dur: 0.7, gain: 0.05, parts: [1, 2.4, 3.9], vary: 0.004, air: 0.5 }); },
  a6Cork(S, t) { for (const d of [0, 0.22]) { S.tone(t + d, 0.05, { type: 'sine', f0: 300, f1: 900, gain: 0.16, attack: 0.002 }); S.burst(t + d + 0.05, { dur: 0.05, f: 2600, q: 1.4, gain: 0.07 }); } },
});

// ---------------------------------------------------------------- on the stage
if (typeof View !== 'undefined' && View.on && typeof FX_KINDS !== 'undefined') {
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const T5 = el => { const T = el && typeof mfxTones === 'function' && mfxTones(el); return T && T.length >= 5 ? T : ['#2a2438', '#6a5c84', '#b8a8d8', '#efe6ff', '#ffffff']; }, lit = el => (el && typeof MFX_LIT !== 'undefined' && MFX_LIT[el]) || [226, 214, 255];
  const PG = ['#6a5a3c', '#c8b48a', '#f6ead0', '#fffdf4'], out = (dt, at, len) => 1 - clamp((dt - at) / len, 0, 1), alpha = (q, a, fn) => { if (a <= 0) return; q.save(); q.globalAlpha *= a; fn(); q.restore(); };
  // a page: w and h across, squeezed to k of its width as it turns, with n lines written on it in the color of a spell
  const page = (q, x, y, w, h, k, T, n, seed) => {
    const W = Math.max(1, Math.round(w * Math.abs(k))), X = Math.round(x - W / 2), Y = Math.round(y - h / 2); px(q, X - 1, Y - 1, W + 2, h + 2, PG[0]); px(q, X, Y, W, h, k < 0 ? PG[1] : PG[2]); px(q, X, Y, W, 1, PG[3]); if (W < 4) return;
    for (let i = 0; i < Math.floor(h / 3) - 1; i++) { const v = clamp(n - i, 0, 1), L = (W - 3) * (0.55 + 0.45 * hash2(i, seed, 6101)) * v; if (L > 0.5) { px(q, X + 1.5, Y + 2 + i * 3, L, 1, T[i % 2 ? 2 : 1]); if (v < 1) px(q, X + 1.5 + L, Y + 1 + i * 3, 2, 2, T[4]); } }
  };
  // The White Page: a sheet comes down over her, the spell writes itself out on it, and it goes into her hands
  FX_KINDS.a6Sheet = (q, e, u, dt) => {
    const T = T5(e.el), inn = clamp(dt / 0.14, 0, 1), go = clamp((dt - 0.56) / 0.24, 0, 1), g = go * go, x = lerp(e.x, e.x + 13 * e.d, g), y = lerp(e.y - 52 - 14 * (1 - easeOut(inn)), e.y - 24, g); if (go >= 1) return;
    q.save(); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + dt * 1.4, r = 20 + 5 * Math.sin(dt * 9 + i); q.globalAlpha = 0.3 * inn * (1 - g); px(q, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, T[3]); } q.restore();
    page(q, x, y, 21 * (1 - 0.7 * g), 26 * (1 - 0.6 * g), inn * Math.cos(g * 5), T, dt * 15, e.seed); if (dt > 0.5 && dt < 0.62) alpha(q, 0.85, () => px(q, x - 11, y - 13, 22, 26, '#ffffff'));
  };
  // The Blank Book: what she has cast so far, a page each, going round over her head. e.els: their elements; e.end: when they leave
  FX_KINDS.a6Orbit = (q, e, u, dt, t) => { const v = e.v; if (!v || v.u.down || v.u.off) return; const k = clamp(dt / 0.3, 0, 1), o = e.end ? out(t, e.end, 0.12) : 1; if (o <= 0) return; e.els.forEach((el, i) => { const s = clamp((t - (e.born[i] || 0)) / 0.3, 0, 1), a = t * 1.7 + i * Math.PI, x = v.x + Math.cos(a) * 15 * k, y = v.y - (e.top || 60) + Math.sin(a) * 4 - 10 * (1 - easeOut(s)); alpha(q, o * s, () => page(q, x, y, 8, 10, Math.cos(t * 2.3 + i * 2), T5(el), 9, i + 3)); }); };
  // ...and a page going out to do it again: it opens over whoever it is, as big as they are, and the spell comes out of it
  FX_KINDS.a6Send = (q, e, u, dt) => {
    const T = T5(e.el), k = clamp(dt / e.fly, 0, 1); if (k < 1) { const v = k * k * (3 - 2 * k), x = lerp(e.x0, e.x1, v), y = lerp(e.y0, e.y1, v) - 34 * Math.sin(v * Math.PI), dx = (e.x1 - e.x0) / 12; for (let i = 1; i < 7; i++) alpha(q, 0.5 - i * 0.07, () => px(q, x - dx * i * 0.28, y + 2 * i * Math.cos(v * Math.PI) + (hash2(i, 1, e.seed) - 0.5) * 7, 6, 1, T[2])); page(q, x, y, 10, 13, Math.cos(dt * 22), T, 9, e.seed); return; }
    const s = dt - e.fly, b = easeOut(clamp(s / 0.12, 0, 1)), o = out(s, 0.16, 0.26), w = lerp(10, 34, b), h = lerp(13, 44, b), X = Math.round(e.x1), Y = Math.round(e.y1); if (o <= 0) return;
    q.save(); q.globalAlpha *= o; px(q, X - w / 2 - 1, Y - h / 2 - 1, w + 2, h + 2, T[0]); px(q, X - w / 2, Y - h / 2, w, h, s < 0.07 ? '#ffffff' : T[1]);
    q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const a = hash2(i, 2, e.seed) * TAU, r = 5 + s * (90 + 130 * hash2(i, 3, e.seed)); px(q, X + Math.cos(a) * r, Y + Math.sin(a) * r * 1.1, i % 3 ? 2 : 4, i % 3 ? 2 : 3, T[2 + i % 3]); }
    for (let i = 0; i < 7; i++) { const v = (i + 0.5) / 7; px(q, X - w * 0.4, Y - h / 2 + v * h, w * 0.8 * (0.5 + 0.5 * hash2(i, 5, e.seed)), 1, T[3]); } q.restore();
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4, r = 14 + s * 90; alpha(q, o, () => px(q, X + Math.cos(a) * r, Y + Math.sin(a) * r + 60 * s * s, 4, 3, PG[2 + i % 2])); }
  };
  // Flat Stone: it goes from one to the next, turning, and where it comes down the floor is water for a moment
  FX_KINDS.a6Stone = (q, e, u, dt) => {
    const L = e.hops; for (let i = 0; i < L.length; i++) {
      const h = L[i], s = dt - h.t, n = i + 1; if (s < 0) break; if (s < h.len) {
        const k = s / h.len, x = lerp(h.x0, h.x1, k), y = lerp(h.y0, h.y1, k) - h.h * 4 * k * (1 - k), f = Math.floor(dt * 40) % 4; for (let j = 1; j < 14; j++) { const kk = k - j * 0.03; if (kk < 0) break; alpha(q, 0.75 - j * 0.052, () => { const X = lerp(h.x0, h.x1, kk), Y = lerp(h.y0, h.y1, kk) - h.h * 4 * kk * (1 - kk); px(q, X - 4, Y - 1, 8, 2, '#a8d8e8'); px(q, X - 3, Y, 6, 1, '#ffffff'); }); }
        px(q, x - 10, y - 3, 20, 7, '#12161e'); px(q, x - 8, y - 4, 16, 9, '#12161e'); px(q, x - 9, y - 3, 18, 6, '#5c6876'); px(q, x - 7, y - 3, 14, 2, '#9eacb8'); px(q, x - 6 + f * 2, y - 3, 6, 1, '#ffffff'); px(q, x - 7, y + 2, 14, 2, '#36404e'); px(q, x - 4 + (3 - f) * 2, y, 4, 1, '#c8d4dc'); }
      const w = s - h.len; if (w >= 0 && w < 0.6) { const o = 1 - w / 0.6; q.save(); q.globalAlpha *= o; for (let r = 0; r < 3; r++) { const R = (w * 2.2 - r * 0.2) * 52; if (R < 3) continue; for (let a = 0; a < 40; a++) { const A = a * TAU / 40; if ((a + r) % 5 === 4) continue; px(q, h.fx + Math.cos(A) * R, h.fy + Math.sin(A) * R * 0.28, 3, r ? 1 : 2, r ? '#7cc4dc' : '#f0fdff'); } }
        for (let j = 0; j < 26; j++) { const z = c => hash2(j, c, 6200 + n), v = w / 0.5; if (v > 1) continue; const X = h.fx + (z(1) - 0.5) * 84 * v, Y = h.fy - Math.sin(v * Math.PI) * (16 + 46 * z(2)); px(q, X, Y, j % 3 ? 2 : 3, j % 3 ? 3 : 4, j % 3 ? '#8ad4ea' : '#ffffff'); } if (w < 0.1) for (let j = 0; j < 10; j++) { const A = j * TAU / 10 + 0.3; for (let R = 6; R < 22; R += 3) px(q, h.x1 + Math.cos(A) * R, h.y1 + Math.sin(A) * R, 3, 2, '#ffffff'); } q.restore(); }
    }
  };
  // Sea-Glass Lantern: the light through all its colors comes down on whoever she heals, a pane more each time
  FX_KINDS.a6Panes = (q, e, u, dt) => { const C = ['#58d8a0', '#4ab0e8', '#e8a860', '#c8f4ff', '#a0e060'], n = 3 + e.n * 3, v = e.v, o = Math.min(1, dt / 0.15) * out(dt, 0.75, 0.45); if (!v || o <= 0) return; q.save(); q.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const z = c => hash2(i, c, 6300), x = v.x + (z(1) - 0.5) * 38, y = v.y - 66 * z(2) - 4 + dt * 9, w = 5 + 7 * z(3), h = 6 + 9 * z(4), s = 2.5 * Math.sin(dt * 2 + i); q.globalAlpha = o * (0.3 + 0.24 * Math.sin(dt * 6 + i * 1.7)); q.fillStyle = C[i % 5]; q.beginPath(); q.moveTo(Math.round(x - w / 2 + s), Math.round(y - h / 2)); q.lineTo(Math.round(x + w / 2 + s), Math.round(y - h / 2 + 2)); q.lineTo(Math.round(x + w / 2 - s), Math.round(y + h / 2)); q.lineTo(Math.round(x - w / 2 - s), Math.round(y + h / 2 - 2)); q.closePath(); q.fill(); } q.restore(); };
  // The Dark Lantern: its light is dark. It stands round them until it is over (e.end)
  FX_KINDS.a6Shade = (q, e, u, dt, t) => { const v = e.v; if (!v || v.u.down) return; const o = Math.min(1, dt / 0.35) * (e.end ? out(t, e.end, 0.4) : 1); if (o <= 0) return; const H = v.u.kind === 'hero' ? 48 : 66, W = 21; q.save(); if (e.back) { for (let j = 0; j < H; j += 2) { const k = j / H, w = W * Math.sqrt(Math.max(0, 1 - Math.pow(k * 1.7 - 0.72, 2))) + 1.5 * Math.sin(t * 3 + j * 0.35); q.globalAlpha = 0.52 * o; px(q, v.x - w, v.y + 3 - j, w * 2, 2, '#080512'); } } else { for (let i = 0; i < 26; i++) { const z = c => hash2(i, c, 6400), k = (t * (0.28 + 0.3 * z(1)) + z(2)) % 1, a = z(3) * TAU + t * 0.7, w = W * (0.7 + 0.4 * Math.sin(k * Math.PI)); q.globalAlpha = o * (0.75 - 0.6 * k); px(q, v.x + Math.cos(a) * w, v.y + 4 - k * (H + 4) + Math.sin(a) * 3, i % 4 ? 2 : 3, i % 4 ? 4 : 6, i % 5 ? '#140e26' : '#7a68c8'); } for (let j = 0; j < H; j += 3) { const k = j / H, w = W * Math.sqrt(Math.max(0, 1 - Math.pow(k * 1.7 - 0.72, 2))) + 1.5 * Math.sin(t * 3 + j * 0.35); q.globalAlpha = 0.7 * o; for (const d of [-1, 1]) px(q, v.x + d * w - 1, v.y + 3 - j, 2, 3, (j + Math.floor(t * 8)) % 4 ? '#4a3c86' : '#8a7ae0'); } } q.restore(); };
  // The Keeper's Cap: the lighthouse, once round
  FX_KINDS.a6Beam = (q, e, u, dt) => { const k = dt / e.len; if (k >= 1) return; const a = lerp(0.72, 2.42, k), X = e.x, Y = e.y, o = Math.sin(Math.PI * k); q.save(); q.globalCompositeOperation = 'lighter'; for (const [w, c, al] of [[0.2, '#8a6420', 0.26], [0.12, '#d8a848', 0.22], [0.05, '#fff0b8', 0.26]]) { q.globalAlpha = al * Math.min(1, o * 1.6); q.fillStyle = c; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + Math.cos(a - w) * 460, Y + Math.sin(a - w) * 460); q.lineTo(X + Math.cos(a + w) * 460, Y + Math.sin(a + w) * 460); q.closePath(); q.fill(); } q.restore();
    alpha(q, Math.min(1, o * 2.2), () => { px(q, X - 7, Y - 4, 14, 9, '#1a1420'); px(q, X - 5, Y - 3, 10, 7, '#ffe8a0'); px(q, X - 3, Y - 2, 6, 5, '#ffffff'); px(q, X - 8, Y - 7, 16, 3, '#8a2028'); px(q, X - 5, Y - 9, 10, 2, '#c83a38'); px(q, X - 8, Y + 5, 16, 2, '#6a5a50'); }); };
  // Six O'Clock: a clock whose hands stay where they are
  FX_KINDS.a6Clock = (q, e, u, dt) => { const v = e.v; if (!v) return; const X = v.x, Y = v.y - 76, i1 = easeOut(clamp(dt / 0.14, 0, 1)), o = out(dt, 0.78, 0.25), R = 13 * i1; if (o <= 0) return; alpha(q, o, () => { for (let y = -R; y <= R; y++) { const w = Math.sqrt(R * R - y * y); px(q, X - w - 1, Y + y, w * 2 + 2, 1, '#2a2030'); if (Math.abs(y) < R - 1) { const w2 = Math.sqrt((R - 2) * (R - 2) - y * y) || 0; px(q, X - w2, Y + y, w2 * 2, 1, y < 0 ? '#fbf4e0' : '#ece0c4'); } } for (let i = 0; i < 12; i++) { const a = i * TAU / 12; px(q, X + Math.cos(a) * (R - 3.4) - 0.5, Y + Math.sin(a) * (R - 3.4) - 0.5, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#6a4a50'); }
      const pull = dt > 0.16 && dt < 0.52 ? 0.42 * Math.sin((dt - 0.16) / 0.36 * Math.PI) * (0.8 + 0.2 * Math.sin(dt * 90)) : 0; for (let r = -7; r < 6.5; r += 0.5) { const a = Math.PI / 2 + (r > 0 ? pull : 0); px(q, X + Math.cos(a) * r - 0.5, Y + Math.sin(a) * r - 0.5, 2, 2, r < 0 ? '#2a2030' : '#a82430'); } px(q, X - 1, Y - 1, 3, 3, '#d8a030'); if (dt > 0.52 && dt < 0.62) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; px(q, X + Math.cos(a) * (R + 4), Y + Math.sin(a) * (R + 4), 3, 2, '#fff4c0'); } }); };
  // The Gatepost: the post itself comes down behind them, with every name that has gone through cut into it
  FX_KINDS.a6Peg = (q, e, u, dt) => { const v = e.v; if (!v) return; const k = clamp(dt / 0.16, 0, 1), o = out(dt, 0.95, 0.4), X = v.x + 24 * e.d, Y = v.y - 4, y = Y - 170 * (1 - k * k); if (o <= 0) return; alpha(q, o, () => { const H = 86, sh = dt < 0.3 && k >= 1 ? Math.round(1.5 * Math.sin(dt * 90)) : 0; px(q, X - 7 + sh, y - H, 14, H, '#17120e'); px(q, X - 6 + sh, y - H + 1, 12, H - 1, '#5e5044'); px(q, X - 6 + sh, y - H + 1, 3, H - 1, '#8a7866'); px(q, X + 3 + sh, y - H + 1, 3, H - 1, '#3a3028'); px(q, X - 6 + sh, y - H + 1, 12, 2, '#b0a08c'); for (let i = 0; i < 18; i++) { const L = 3 + Math.floor(hash2(i, 1, 6500) * 5), new1 = i === 4 && dt > 0.24; px(q, X - 4 + sh, y - H + 6 + i * 4, L, 1, new1 ? '#fff0a8' : '#231b15'); if (new1) px(q, X - 4 + sh, y - H + 7 + i * 4, L, 1, '#e8a840'); } px(q, X - 8 + sh, y - H * 0.62, 16, 3, '#2c3440'); px(q, X - 8 + sh, y - H * 0.62, 16, 1, '#8a9cb0');
      if (k >= 1 && dt < 0.7) for (let i = 0; i < 14; i++) { const z = c => hash2(i, c, 6510), s = dt - 0.16, d = z(1) < 0.5 ? -1 : 1; px(q, X + d * (8 + s * 70 * z(2)), Y - Math.sin(clamp(s / 0.5, 0, 1) * Math.PI) * 13 * z(3), 3, 2, i % 2 ? '#b8a88c' : '#7a6a54'); } }); };
  // Gunnar's Wraps: the cloth goes round one more time. e.n: how many times now
  FX_KINDS.a6Strips = (q, e, u, dt, t) => { const v = e.v; if (!v) return; const n = Math.min(7, e.n), o = Math.min(1, dt / 0.08) * out(dt, 0.55, 0.3); if (o <= 0) return; for (let i = 0; i < n; i++) { const s = clamp(dt / 0.34 - i * 0.05, 0, 1), y = v.y - 14 - i * 6.5, W = lerp(30, 12, easeOut(s)); for (let j = 0; j < 22; j++) { const a = j / 21 * Math.PI * 1.7 * s + dt * 5 + i, b = Math.sin(a) < 0; if (b !== !!e.back) continue; alpha(q, o, () => { px(q, v.x + Math.cos(a) * W, y + Math.sin(a) * 3.2, 3, 3, '#3a1418'); px(q, v.x + Math.cos(a) * W, y + Math.sin(a) * 3.2, 3, 2, i === n - 1 ? '#ff6a58' : j % 5 ? '#efe2cc' : '#c8b498'); }); } } };
  // Beach Robe: the same thing out of the other pocket
  FX_KINDS.a6Pocket = (q, e, u, dt) => { const v = e.v; if (!v) return; for (let i = 0; i < e.n; i++) { const s = dt - i * 0.22, k = clamp(s / 0.42, 0, 1); if (s < 0 || k >= 1) continue; const x = v.x + (i % 2 ? -1 : 1) * lerp(13, 3, k), y = v.y - 20 - 36 * Math.sin(k * Math.PI * 0.75); px(q, x - 6, y - 5, 13, 14, '#141c28'); px(q, x - 3, y - 10, 7, 7, '#141c28'); px(q, x - 5, y - 4, 11, 12, '#b8dce8'); px(q, x - 5, y, 11, 8, '#e84a60'); px(q, x - 5, y, 11, 2, '#ffb0b8'); px(q, x - 3, y + 1, 2, 5, '#ffe0e4'); px(q, x - 2, y - 7, 5, 4, '#dff4fa'); px(q, x - 2, y - 10, 5, 3, '#a87040'); if (k > 0.75) for (let j = 0; j < 6; j++) { const a = j * TAU / 6; alpha(q, (1 - k) * 4, () => px(q, x + Math.cos(a) * 60 * (k - 0.7), y + Math.sin(a) * 60 * (k - 0.7), 3, 3, '#ffe8ec')); } } };
  // the Champion's Sword: a line on the blade for every time he has done it
  FX_KINDS.a6Notch = (q, e, u, dt) => { const v = e.v; if (!v) return; const o = out(dt, 0.35, 0.25); if (o <= 0) return; alpha(q, o, () => { for (let i = 0; i < e.n; i++) { const s = clamp(dt * 9 - i * 0.12, 0, 1), five = i % 5 === 4, x = v.x - 20 + i * 2.1 + Math.floor(i / 5) * 1.6; if (five) for (let j = 0; j < 9 * s; j++) px(q, x - 9 + j, v.y - 74 + 7 - j * 0.8, 1, 1, '#fff0b0'); else { px(q, x, v.y - 74, 1, 8 * s, '#f0b840'); } } }); };

  const add = (kind, t, life, o) => { const e = Object.assign({ type: kind, t0: t, life, front: true }, o); Fx.list.push(e); return e; };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (!e || typeof e.type !== 'string' || !e.type.startsWith('a6')) return r;
    const T = e.t, V = this, v = e.unit && this.of(e.unit), f = e.from && this.of(e.from), snd = (id, d = 0, arg) => { try { Sfx.play(id, Math.max(0, T + d - this.F.t), arg); } catch (x) { console.error(x); } }, mid = u => SigFx.body(V, u), dir = u => (u.side === 'enemy' ? 1 : -1), topOf = w => Math.max(52, ((KITS[w.u.kind] || {}).pickY || 46) + 14);
    const over = u => { const w = this.of(u); return u.side === 'hero' && w ? [w.x, w.y - ((ART[artOf(u.kind)] || {}).tall || 60) - 80] : [null, 0]; },          // (over the name of the piece, which comes up over their head at the same moment: js/boonpop.js)
      word = (u, s, kind, d) => this.num(u, ...over(u), s, kind, T + (d || 0)), glow = (x, y, R, c, a, d, L) => this.lights.push({ x, y, r: R, col: c, a, t0: T + d, life: L });
    if (e.type === 'a6White' && v) { add('a6Sheet', T, 0.82, { x: v.x, y: v.y, d: v.u.side === 'enemy' ? -1 : 1, el: e.el, seed: Math.round(T * 71) & 255 }); glow(v.x, v.y - 50, 54, lit(e.el), 0.36, 0.1, 0.7); snd('a6Leaf'); snd('a6Write', 0.08); snd('a6Pearl', 0.56); word(e.unit, 'FREE', 'haste', 0.5); }
    if (e.type === 'a6Page' && v) { let o = v.a6Orb; if (!o || o.end || !Fx.list.includes(o)) o = v.a6Orb = add('a6Orbit', T, 1e6, { v, els: [], born: [], top: topOf(v) + 12 }); const old = o.els.slice(); o.els = (e.els || [e.el]).slice(-2); o.born = o.els.map((q, i) => (old[i] === q ? o.born[i] : T + 0.1)); word(e.unit, 'PAGE ' + e.n + ' OF 3', 'word', 0.15); snd('a6Leaf'); }
    if (e.type === 'a6Pages' && v) {
      if (v.a6Orb) { v.a6Orb.end = T + 0.1; v.a6Orb.life = T - v.a6Orb.t0 + 0.3; v.a6Orb = null; } const top = v.y - topOf(v) - 12;
      for (const h of e.hits) { const c = mid(h.unit), at = 0.12 + h.page * 0.4, fly = 0.34, L = T + at + fly; add('a6Send', T + at, fly + 0.46, { x0: v.x + (h.page ? 12 : -12), y0: top, x1: c.x, y1: c.y, el: h.el, fly, seed: 11 + h.page * 7 + h.unit.id }); SigFx.struck(V, { unit: h.unit, dmg: h.n, killed: h.unit.down && !e.hits.some(q => q.unit === h.unit && q.page > h.page) }, L, e.unit, 'taken', dir(h.unit)); glow(c.x, c.y, 70, lit(h.el), 0.5, at + fly, 0.4); this.shake = { t0: L, amp: 3, dir: 1, len: 0.2 }; }
      for (const p of new Set(e.hits.map(h => h.page))) { snd('a6Leaf', 0.1 + p * 0.4); snd('a6Open', 0.46 + p * 0.4); }
    }
    if (e.type === 'a6Skip') {
      const a = mid(e.at), hops = [], fy = u => { const w = this.of(u); return w ? w.y + 2 : u.y; }; let p = { x: a.x, y: a.y }, t = 0.08, amp = 3; const alone = e.hits.length === 1 && e.hits[0].unit === e.at;
      e.hits.forEach((h, i) => { const c = mid(h.unit), len = alone ? 0.5 : 0.28; hops.push({ t, len, x0: p.x, y0: p.y, x1: c.x, y1: c.y, h: alone ? 74 : 26 + 4 * i, fx: c.x, fy: fy(h.unit) }); const L = T + t + len; SigFx.struck(V, { unit: h.unit, dmg: h.n, killed: h.unit.down }, L, e.from, 'taken', 1); this.shake = { t0: L, amp, dir: 1, len: 0.16 }; amp = Math.max(1.2, amp * 0.7); snd('a6Pebble', t + len, i + 1); p = { x: c.x, y: c.y }; t += len; });
      add('a6Stone', T, t + 0.7, { hops }); snd('whoosh', 0.04);
    }
    if (e.type === 'a6Razor' && v) { const c = mid(e.unit), a = mid(e.at), P = ['#1a2a34', '#4a8a94', '#e8b8d8', '#f4e8ff', '#ffffff']; if (!e.same) for (let i = 0; i < e.n; i++) Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 18 + i * 7, tones: P, shape: 'mark', fly: 1, life: 0.26, t0: T + 0.06 + i * 0.06, seed: 40 + i }); for (let i = 0; i < 2; i++) Fx.ring({ x: c.x, y: c.y, t0: T + (e.same ? 0.05 : 0.32) + i * 0.07, r0: 3, r1: 19 - i * 5, life: 0.3, tones: [P[4], P[3], P[2]] }); word(e.unit, (e.same ? '' : '+') + e.n + (e.n > 1 ? ' MARKS' : ' MARK') + (e.same ? ' STAYS'.slice(0, e.n > 1 ? 5 : 6) : ''), 'word', 0.34); snd('a6Pearl', 0.3); }
    if (e.type === 'a6Glass' && v) { for (const w of e.all ? this.F.living('hero').map(u => this.of(u)).filter(Boolean) : [v]) { add('a6Panes', T, 1.25, { v: w, n: e.n }); glow(w.x, w.y - 30, 46, [120, 230, 200], 0.3, 0.05, 0.9); } word(e.unit, 'HEAL +' + Math.round(e.k * 100) + '%', 'heal', 0.1); snd('a6Pane', 0, e.n); }
    if (e.type === 'a6Dark' && v) { if (!v.a6Sh) v.a6Sh = [add('a6Shade', T + 0.1, 1e6, { v, back: true, hitBehind: v.u }), add('a6Shade', T + 0.1, 1e6, { v })]; word(e.unit, 'HIDDEN', 'word', 0.3); snd('a6Shut', 0.05); }
    if (e.type === 'a6DarkEnd' && v && v.a6Sh) { for (const q of v.a6Sh) { q.end = T; q.life = T - q.t0 + 0.45; } v.a6Sh = null; }
    if (e.type === 'a6Lap' && v) { const L = 0.95, H = e.heals.map(h => ({ h, w: this.of(h.unit) })).filter(q => q.w), xs = H.map(q => q.w.x), X = (Math.min(...xs) + Math.max(...xs)) / 2, Y = Math.min(...H.map(q => q.w.y)) - 128; add('a6Beam', T + 0.05, L, { x: X, y: Math.max(30, Y), len: L }); for (const { h, w } of H) { const a = Math.atan2(w.y - 30 - Math.max(30, Y), w.x - X), d = 0.05 + L * clamp((a - 0.72) / 1.7, 0.1, 0.9); if (h.n) this.num(h.unit, null, 0, '+' + h.n, 'heal', T + d); this.num(h.unit, null, 0, '+1 FOCUS', 'haste', T + d + 0.3); glow(w.x, w.y - 30, 44, [255, 220, 140], 0.5, d - 0.08, 0.4); } snd('a6Lamp'); }
    if (e.type === 'a6Twice' && v) { add('a6Pocket', T + 0.1, 0.22 * e.n + 0.5, { v, n: e.n }); word(e.unit, e.n > 2 ? '3 TIMES' : 'TWICE', 'heal', 0.35); snd('a6Cork', 0.1); }
    if (e.type === 'a6Six' && v) { add('a6Clock', T, 1.05, { v }); word(e.unit, e.slow ? "CAN'T BE SLOWED" : "CAN'T BE PUSHED BACK", 'haste', 0.3); snd('a6Tock', 0.02); }
    if (e.type === 'a6Nyet' && v) { const c = mid(e.unit), a = f ? mid(e.from) : c; Fx.kind('sgComet', { x0: a.x + 8, y0: a.y - 8, x1: c.x, y1: c.y, h: 30, tones: SG_VIOLET, shape: 'mark', fly: 1, life: 0.24, t0: T + 0.04, seed: Math.round(T * 61) & 1023 }); Fx.ring({ x: c.x, y: c.y, t0: T + 0.28, r0: 3, r1: 18, life: 0.3, tones: [SG_VIOLET[4], SG_VIOLET[3], SG_VIOLET[2]] }); word(e.unit, '+' + e.n + (e.n > 1 ? ' MARKS' : ' MARK'), 'word', 0.3); snd('a6Pearl', 0.26); }
    if (e.type === 'a6Post' && v) { add('a6Peg', T + 0.08, 1.4, { v, d: dir(e.unit), hitBehind: e.unit }); this.shake = { t0: T + 0.24, amp: 2.4, dir: 1, len: 0.18 }; word(e.unit, 'STAGGER +' + Math.round(e.k * 100) + '%', 'word', 0.34); snd('a6Drive', 0.22); }
    if (e.type === 'a6Wraps' && v) { for (const back of [true, false]) add('a6Strips', T, 0.9, Object.assign({ v, n: e.n, back }, back ? { hitBehind: v.u } : {})); word(e.unit, 'NEXT HIT +' + Math.round(e.k * 100) + '%', 'haste', 0.15); snd('a6Cloth'); }
    if (e.type === 'a6Prac' && v) { add('a6Notch', T, 0.62, { v, n: e.n }); word(e.unit, 'PRACTICE +' + Math.round(e.k * 100) + '%', 'haste', 0.05); }
    return r;
  };
}

// ---------------------------------------------------------------- in the hand
if (typeof WEAPON_LOOKS !== 'undefined') {
  const OAK = ['#140d0a', '#3c2a1e', '#74553a', '#c8a274'], IRON = ['#14181e', '#48545f', '#93a3b0', '#f0f8fc'], LEAD = ['#1a1c22', '#474c58', '#838a98', '#d8dee8'], PEARL = ['#5a5c78', '#b4a8c8', '#ece4f0', '#ffffff'], PINK = ['#7a4a6a', '#d898b8', '#f8d0dc', '#fff4f8'], WOOD = ['#3a2412', '#96663a', '#d8a868', '#fbe4b4'], RED = ['#3a0a10', '#96242c', '#dc4a40', '#ffb8a4'], PAPER = ['#8c7c60', '#d8ccb0', '#fbf6e8', '#ffffff'], GOLD = ['#4a2e0c', '#a0701e', '#e4b040', '#fff0ac'], STONE = ['#2a2622', '#5e554a', '#94887a', '#d0c6b4'], YEW = ['#0e2018', '#24523a', '#4a8a5a', '#a8d8a0'], ROPE = ['#3a2a18', '#7a5c34', '#b8945a', '#ecd49a'], NIGHT = ['#06040c', '#1a1430', '#3c3064', '#8a7ac8'], CLOTH = ['#5a5048', '#a89a88', '#e4d8c4', '#fffaf0'];
  Object.assign(WEAPON_LOOKS, {
    // Keel: the front of a boat. Broad, square at the end, black oak with iron down the edge that does the work
    keel: { blade: { half: [[0, 1.5, 1.5], [0.06, 2.4, 1.9], [0.45, 3.0, 1.9], [0.74, 3.5, 1.8], [0.8, 3.6, 1.7], [0.92, 3.8, -0.9], [1, 3.6, -2.9]], core: [0.1, 0.12] }, steel: OAK, guard: IRON.slice(0, 3), grip: '#3a2c22', soul: ['#2a1c14', '#5a4028', '#a88050'], x: ['a6keel'] },
    // the Stranger's: nothing on it at all, and every line of it right
    plainSword: { blade: { half: [[0, 1.3], [0.05, 1.9], [0.7, 1.75], [0.9, 1.4], [1, 0.1]], core: [0.1, 0.12] }, steel: ['#2c3440', '#7a8896', '#ccd8e0', '#ffffff'], guard: ['#23262c', '#565e68', '#a4b0ba'], grip: '#4a3626', soul: ['#8a98a6', '#c4d0da', '#ffffff'], x: ['a6plain'] },
    championSword: { blade: { half: [[0, 1.3], [0.05, 2.2], [0.3, 2.1], [0.34, 1.6], [0.38, 2.1], [0.55, 2.1], [0.59, 1.5], [0.63, 2.1], [0.84, 2.0], [1, 0.2]], core: [0.1, 0.66] }, steel: ['#22262e', '#6a7684', '#b8c4d0', '#ffffff'], guard: GOLD.slice(0, 3), grip: '#5a2028', soul: ['#8a5a10', '#f0b838', '#fff4b8'], x: ['a6champ'] },
    blankBook: { cover: ['#8a8498', '#d0ccd8', '#f2f0f6', '#ffffff'], trim: ['#6a6e7c', '#a8b0c0', '#e4eaf4', '#ffffff'], corners: 'none', emblem: 'none', crystal: ['#8a90b8', '#d8e0ff', '#ffffff', '#ffffff'], page: ['#b8ac94', '#e8e0cc', '#fffcf2', '#ffffff'], shape: 'thick', w: 1.04, h: 1, x: ['a6blank'], glow: '#f0f0ff' },
    whitePage: { cover: ['#b0a48c', '#e4dcc8', '#fdfaf0', '#ffffff'], trim: ['#a89468', '#d8c490', '#f4e8c0', '#ffffff'], corners: 'none', emblem: 'none', crystal: ['#c89838', '#ffe490', '#fffbe0', '#ffffff'], page: ['#c8bca0', '#f0e8d4', '#fffef8', '#ffffff'], shape: 'rect', w: 0.66, h: 0.9, x: ['a6sheet'], glow: '#fff2c0', aura: 'motes' },
    razorShell: { len: 28, w: 1.0, blade: 'straight', guard: 'a6none', steel: PEARL, guardC: PINK, core: PINK, x: ['a6razor'], glow: '#f0dcff' },
    notYet: { len: 28, w: 0.9, blade: 'needle', guard: 'a6none', steel: ['#22343a', '#6e949c', '#c4e4e4', '#ffffff'], guardC: YEW, core: RED, x: ['a6yew'], glow: '#b8f0c8' },
    oarBow: { wood: WOOD, tips: RED, grip: ROPE, len: 14, bend: 2.8, flex: 1.0, x: ['a6oar'] },
    gatepost: { wood: STONE, tips: IRON, grip: RED, len: 15, bend: 2.0, flex: 0.8, x: ['a6post'], glow: '#ffe0a0' },
    glassLantern: { wood: ['#26333a', '#4c6670', '#84a4a8', '#cfe8e4'], brass: LEAD, lamp: ['#1c7a5a', '#58d8a0', '#c8fff0', '#ffffff'], cage: 'a6glass', crook: 'hook', bells: 0, glow: '#7af0c8' },
    emptyLantern: { wood: ['#1e2430', '#465264', '#8494a8', '#dce8f4'], brass: ['#3a3220', '#8a7848', '#d8c888', '#fffbe0'], lamp: ['#5a78a8', '#b8d8ff', '#f0faff', '#ffffff'], cage: 'a6empty', crook: 'hook', bells: 0, glow: '#c8e0ff', aura: 'motes' },
    darkLantern: { wood: NIGHT, brass: ['#0c0c12', '#2c2c3a', '#5c5c74', '#a8a8c8'], lamp: ['#04020a', '#120a26', '#3a2a74', '#a08cff'], cage: 'a6dark', crook: 'hook', bells: 0, glow: '#4a38a0' },
  });
  const R = a => Looks.ramp(a);
  if (typeof lookSwordX === 'function') { const sx = lookSwordX; lookSwordX = function (H, T, P) {
    sx(H, T, P); const X = P.lookX; if (!X || !X.some(f => /^a6/.test(f))) return; const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return; const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), q = k => 1.8 + Math.max(1.5, L - 1.8) * k, I = R(IRON), O = R(OAK), G = R(GOLD), C = R(RED), S = R(['#2c3440', '#7a8896', '#ccd8e0', '#ffffff']);
    if (X.includes('a6keel')) {          // planks along it, iron along its edge and round its end, bolts through it
      prLine(at(q(0.1), 0.1), at(q(0.84), 0.3), O.d, true); prLine(at(q(0.12), 1.4), at(q(0.92), 2.0), O.d, true); prLine(at(q(0.08), -1.3), at(q(0.76), -1.3), O.h, true);
      prPart(); prChain([at(q(0.08), 2.4), at(q(0.45), 3.2), at(q(0.8), 3.9), at(q(1) + 0.6, 4.0)], [0.6, 0.8, 1.0, 0.4], I, 0.6); prLine(at(q(0.1), 2.9), at(q(1), 4.5), I.h, true); prLine(at(q(0.1), 2.2), at(q(0.98), 3.6), I.l, true); prPart(); prCap(at(q(0.8), -1.5), at(q(1) + 0.4, 3.6), 0.6, 0.5, I, 0.6); prLine(at(q(0.8), -1.7), at(q(0.98), 2.8), I.h, true); for (const k of [0.24, 0.46, 0.68]) { prDot(at(q(k), 0.8), I.h); prDot(at(q(k), -0.6), I.m); }
      const e = at(-3.2); prPart(); prCap(at(-1.2, -1.5), at(-1.2, 1.5), 0.7, 0.7, R(ROPE), 0.6); prPart(); prEll(e, 1.3, 1.3, I, 0.5); prDot(e, I.d);
    }
    if (X.includes('a6plain')) { prLine(at(q(0.05), 0), at(q(0.78), 0), S.m, true); prLine(at(q(0.05), -1.1), at(q(0.92), -0.6), S.h, true); prPart(); prCap(at(1.6, -4.4), at(1.6, 4.4), 0.8, 0.8, R(['#23262c', '#565e68', '#a4b0ba', '#e8f0f6']), 0.6); prPart(); prEll(at(-3.6), 1.2, 1.2, R(['#23262c', '#565e68', '#a4b0ba', '#e8f0f6']), 0.5); }
    if (X.includes('a6champ')) {          // wings on the guard, the nicks of a thousand fights, and a ribbon somebody's kept washing
      for (const s of [-1, 1]) { prPart(); prChain([at(1.4, s * 1.2), at(2.2, s * 3.6), at(4.2, s * 5.2)], [1.0, 0.8, 0.3], G, 0.6); prDot(at(2.4, s * 3.4), G.h); } prPart(); prEll(at(1.6), 1.5, 1.5, C, 0.5); prDot(at(1.9, -0.4), C.h); for (const k of [0.36, 0.61]) prDot(at(q(k), 1.6), '#ffffff');
      const e = at(-3.4); prPart(); prEll(e, 1.2, 1.2, G, 0.5); prPart(); prChain([e, { x: e.x - 2.2, y: e.y + 2 }, { x: e.x - 1.4, y: e.y + 5 }, { x: e.x - 3.2, y: e.y + 7.4 }], [0.9, 0.9, 0.8, 0.3], C, 0.6); prDot({ x: e.x - 1.7, y: e.y + 4 }, C.h);
    }
  }; }
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    const X = L.x || []; if (!X.some(f => /^a6/.test(f))) return lr(at, L); const S = R(L.steel), G = R(L.guardC), C = R(L.core), n = L.len;
    if (X.includes('a6razor')) {          // a razor clam: one long curved half for a blade, the other for a handle, and the hinge between them
      prPart(); prChain([at(1), at(7, 1.0), at(15, 1.2), at(n - 5, 0.5), at(n, -0.9)], [2.0, 2.1, 1.9, 1.3, 0.3], S, 0.6); prLine(at(2, -1.4), at(n - 6, -0.8), S.h, true); prLine(at(3, 2.4), at(n - 7, 1.6), G.m, true); for (const d of [5, 9.5, 14, 18.5]) { prLine(at(d, -0.7), at(d + 0.9, 2.6), S.m, true); prDot(at(d + 0.4, 1), G.l); }
      prPart(); prChain([at(0.6, 0.4), at(-3, 1.8), at(-6.6, 2.0)], [1.7, 1.8, 1.0], R(['#2a3a30', '#5e7a58', '#a8b888', '#e8ecc8']), 0.6); prLine(at(-1, 0.4), at(-6, 1), '#e8ecc8', true); prPart(); prEll(at(0.6), 1.4, 1.9, R(GOLD), 0.5); prDot(at(0.6, -0.5), '#fff0ac');
    } else {          // Not Yet: a green branch for a hilt, still growing, two red berries, and a thin cold blade out of it
      prPart(); prCap(at(1.6), at(n), 0.95, 0.25, S, 0.6); prLine(at(3, -0.5), at(n - 2, -0.1), S.h, true); prPart(); prChain([at(2.6, -3.2), at(1, -1.4), at(0.4, 1.4), at(-1.6, 3.4), at(-4.4, 2.6)], [0.6, 0.9, 0.9, 0.7, 0.5], G, 0.6); for (const [d, w, e, x] of [[3, -2.8, 5.4, -4.4], [2.2, -3.4, 3, -5.8], [1.4, 2.2, 4.2, 3.8], [-1.2, 3.4, -0.2, 5.6], [5, -0.4, 7.6, -2.2]]) { prPart(); prCap(at(d, w), at(e, x), 0.75, 0.2, G, 0.6); }
      for (const [d, w] of [[2.2, 2.2], [-2.6, 4]]) { prPart(); prEll(at(d, w), 1.15, 1.15, C, 0.5); prDot(at(d + 0.3, w - 0.4), C.h); } prPart(); prCap(at(-0.4), at(-4.4), 0.95, 1.1, R(['#2a1a14', '#5a3a28', '#8a6040', '#c89a68']), 0.6);
    }
  }; }
  if (typeof lookBookX === 'function') { const bx = lookBookX; lookBookX = function (at, Rr, L, w, h, lit, open) {
    bx(at, Rr, L, w, h, lit, open); const X = L.x || [], P = R(X.includes('a6sheet') ? ['#b4a47c', '#f4ecd8', '#fffcf0', '#ffffff'] : PAPER), T = (typeof App !== 'undefined' && App.wall) || 0;
    if (X.includes('a6blank')) {          // pages coming up out of it, blank until she says something
      const n = open ? 4 : 1; for (let i = 0; i < n; i++) { const s = open ? (i - 1.5) * 0.42 + 0.08 * Math.sin(T * 5 + i) : 0.5, b = open ? 8.4 : 3.6, p = (a, o) => at(Math.sin(a) * o, -h * 0.4 - Math.cos(a) * o); prPart(); prPoly([at(s * 1.2 - 0.5, 0), p(s - 0.16, b), p(s + 0.2, b), at(s * 1.2 + 0.5, 0)], P, i & 1 ? 0.3 : 0.7); if (open && lit) { const C = ['#ff8a4a', '#6ac8ff', '#c8a0ff', '#8ae07a']; prDot(p(s, b * 0.72), C[i]); prDot(p(s + 0.06, b * 0.5), C[i]); } }
      prPart(); prCap(at(0.4, h - 0.4), at(1, h + 3.6), 0.6, 0.4, R(RED), 0.6);
    }
    if (X.includes('a6sheet')) {          // one page, much too big for the covers, with its corner curling
      const s = open ? 0.92 : 0.7, W = 5 * s, H = 6.6 * s, y = open ? -3.4 : 0.6, k = 0.5 * Math.sin(T * 2.4), O = (a, b) => at(a / (L.w || 1), b / (L.h || 1)); prPart(); prPoly([O(-W, y - H + k), O(W, y - H - k), O(W + 0.4, y + H * 0.62), O(W - 2, y + H), O(-W + 0.3, y + H)], P, 0.15); prPart(); prPoly([O(W + 0.4, y + H * 0.62), O(W - 2, y + H), O(W - 2.1, y + H * 0.58)], R(['#8a7450', '#b8a67e', '#d8c8a0', '#fffdf4']), 0.5);
      for (let i = 0; i < 5; i++) { const v = open || lit ? clamp((T * 0.9 + i * 0.2) % 1.6, 0.4, 1) : 1; prLine(O(-W + 1.2, y - H + 1.8 + i * 2 * s / 0.9), O(-W + 1.2 + (W * 2 - 2.8) * v * [1, 0.7, 0.9, 1, 0.5][i], y - H + 1.8 + i * 2 * s / 0.9), lit ? '#e8a020' : '#b89a5c', true); }
    }
  }; }
  if (typeof lookBow === 'function') { const lb = lookBow; lookBow = function (G, B, Rr, p) {
    lb(G, B, Rr, p); const L = Looks.of('archer') || {}, X = L.x || []; if (!X.includes('a6oar') && !X.includes('a6post')) return; const plus = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL, W = R(L.wood), C = R(RED), I = R(IRON), O = R(ROPE);
    for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
      const l = Math.hypot(tip.x - m.x, tip.y - m.y) || 1, a = { x: (tip.x - m.x) / l, y: (tip.y - m.y) / l }, s = { x: -a.y, y: a.x };
      if (X.includes('a6oar')) {          // the blade of an oar at each end, with a red band, and rope where the two were lashed together
        prPart(); prPoly([plus(m, [a, -0.6], [s, -0.6]), plus(tip, [a, -3.6], [s, -2.3]), plus(tip, [a, 2.6], [s, -2.7]), plus(tip, [a, 3.4], [s, -1.6]), plus(tip, [a, 3.4], [s, 1.6]), plus(tip, [a, 2.6], [s, 2.7]), plus(tip, [a, -3.6], [s, 2.3]), plus(m, [a, -0.6], [s, 0.6])], W, 0.35); prLine(plus(m), plus(tip, [a, 3]), W.d, true); prLine(plus(tip, [a, -3], [s, -1.7]), plus(tip, [a, 2.2], [s, -2]), W.h, true); prPart(); prCap(plus(tip, [a, -2.2], [s, -2.1]), plus(tip, [a, -2.2], [s, 2.1]), 0.6, 0.6, C, 0.6);
        for (const k of [0.2, 0.42]) { const q = mid(g, m, k); prPart(); prCap(plus(q, [s, -1.3]), plus(q, [s, 1.3]), 0.5, 0.5, O, 0.6); }
      } else {          // two lengths of the post, square, with the names in it and an iron strap
        prPart(); prPoly([plus(g, [a, 1.6], [s, -1.5]), plus(m, [s, -1.8]), plus(tip, [a, 1.4], [s, -1.6]), plus(tip, [a, 1.4], [s, 1.3]), plus(m, [s, 1.5]), plus(g, [a, 1.6], [s, 1.3])], W, 0.5); for (let i = 0; i < 5; i++) { const q = mid(plus(g, [a, 2]), tip, 0.16 + i * 0.17); prLine(plus(q, [s, -0.9]), plus(q, [s, i % 2 ? 0.2 : 0.8]), i === 3 && sd > 0 ? '#ffd880' : W.d, true); } const q = mid(m, tip, 0.5); prPart(); prCap(plus(q, [s, -2]), plus(q, [s, 1.8]), 0.7, 0.7, I, 0.6); prDot(plus(q, [s, -1.2]), I.h);
      }
    }
    if (X.includes('a6post')) { prPart(); prEll(plus(g, [u, 1.6]), 1.5, 1.5, I, 0.5); prDot(plus(g, [u, 1.8]), I.h); }
  }; }
  if (typeof lookLantern === 'function') { const ll = lookLantern; lookLantern = function (G, Rr, p) {
    ll(G, Rr, p); const L = Looks.of('healer'); if (!L || !/^a6/.test(L.cage || '')) return; const B = R(L.brass), lit = R(L.lamp), g = clamp(p.glow, 0, 1), on = g > 0.25, c = G.lamp, P = (x, y) => ({ x: c.x + x, y: c.y + y }), T = (typeof App !== 'undefined' && App.wall) || 0;
    if (L.cage === 'a6glass') {          // bits of bottle and window, each its own color, held together with lead
      const K = on ? [['#0e5a42', '#2cb880', '#8af4c8', '#f0fff8'], ['#0e3a6a', '#3a94dc', '#a4dcff', '#f4fcff'], ['#5a3410', '#c07c34', '#f8c878', '#fff6dc'], ['#4a5a5e', '#a8c8cc', '#e4fcfc', '#ffffff']] : [['#0a3228', '#1e6e54', '#3e9a78', '#7ac8a8'], ['#0c2440', '#245a84', '#4484b0', '#8abcd8'], ['#38220c', '#744c22', '#a47038', '#d0a468'], ['#30383c', '#64787c', '#94a8ac', '#c8dcdc']];
      const V = [[-2.2, -4], [2.2, -4], [4.2, -0.6], [3.0, 3.6], [-3.0, 3.6], [-4.2, -0.6], [-0.4, 0.2], [1, -2]].map(a => P(a[0], a[1])); prPart(); prPoly([V[0], V[1], V[2], V[3], V[4], V[5]], R(LEAD), 0.4); for (const [i, ids] of [[0, [0, 7, 6, 5]], [3, [0, 1, 7]], [1, [1, 2, 6, 7]], [2, [2, 3, 6]], [0, [3, 4, 6]], [1, [4, 5, 6]]]) { prPart(); prPoly(ids.map(j => V[j]), R(K[i]), 0.4); } for (const [a, b] of [[0, 7], [1, 7], [7, 6], [2, 6], [3, 6], [4, 6], [5, 6]]) prLine(V[a], V[b], LEAD[0], true); if (on) { prDot(P(-1.6, -1.6), '#ffffff'); prDot(P(1.8, 1.2), '#ffffff'); }
      prPart(); prCap(P(-2.4, -4.6), P(2.4, -4.6), 0.8, 0.8, B, 0.6); prPart(); prCap(P(-3, 4.2), P(3, 4.2), 0.7, 0.7, B, 0.6);
    } else if (L.cage === 'a6empty') {          // the frame, and where the light was. It still hums
      for (const s of [-1, 1]) { prPart(); prChain([P(0.6 * s, -5), P(3.6 * s, -2.4), P(3.8 * s, 1.6), P(1.6 * s, 4.4)], [0.6, 0.6, 0.6, 0.6], B, 0.6); } prPart(); prCap(P(-2, 4.8), P(2, 4.8), 0.8, 0.8, B, 0.6); prPart(); prEll(P(0, -5.4), 1.5, 1.0, B, 0.5); prDot(P(-0.4, -5.6), B.h);
      const r = on ? 2.4 + 0.5 * Math.sin(T * 9) : 2.0; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + T * 0.8; if (on || i % 3 === 0) prDot(P(Math.cos(a) * r, Math.sin(a) * r * 1.1), on ? lit.l : B.m); } if (on) { prDot(P(0, 0), '#ffffff'); prDot(P(1, 0), lit.l); prDot(P(-1, 0), lit.l); }
    } else {          // a smuggler's lamp: a tin drum, a shutter half drawn, and what comes out of it is dark
      prPart(); prPoly([P(-3.4, -3.2), P(3.4, -3.2), P(3.4, 3.8), P(-3.4, 3.8)], B, 0.55); prPart(); prEll(P(0.4, 0.4), 2.3, 2.4, on ? lit : R(NIGHT), 0.4); prDot(P(0.4, 0.4), on ? lit.h : NIGHT[2]); prPart(); prPoly([P(-3.2, -2.4), P(-0.4, -2.4), P(-0.4, 3.2), P(-3.2, 3.2)], B, 0.7); prLine(P(-0.6, -2.2), P(-0.6, 3), B.h, true); prPart(); prCap(P(-2.4, -4), P(2.4, -4), 0.8, 0.8, B, 0.6); prPart(); prCap(P(0, -4.6), P(0, -6), 1.2, 0.7, B, 0.6); prPart(); prCap(P(-3.6, 4.2), P(3.6, 4.2), 0.7, 0.7, B, 0.6);
      if (on) for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, r = 5 + 2.4 * ((T * 1.4 + i * 0.37) % 1); prDot(P(0.4 + Math.cos(a) * r, 0.4 + Math.sin(a) * r), i % 3 ? '#1a1038' : '#7a68d8'); }
    }
  }; }
}

// ---------------------------------------------------------------- in the bags (letters: js/itemicons.js)
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    a6keel: '.......sss./......lCcs./.....lCcCs./....lCcCcs./...lCcCcs../..lCcCcs.../.lCcCcs..../.sCcCs...../.osss....../bbo......../bb.........',
    a6blank: '..wwwwwww../.CwwwwwwwC./.CwwwwwwwC./.CwwwwwwwC./.CwwwwwwwC./.CwwwwwwwC./.CwwwwwwwC./.CwwwwwwwC./.CCCCCCCCC./.wlwlwlwlw./.....r.....',
    a6razor: '........ww./.......wcl./......wcwl./.....wcwl../....wcwl.../...wcwl..../...ywl...../..DyC....../.DcC......./.DC......../DC.........',
    a6oar: '....rrr..../...CrrrC.../..w.CcCC.../.w...Cc..../.w....Cc.../lllllllllww/.w....Cc.../.w...Cc..../..w.CcCC.../...CrrrC.../....rrr....',
    a6glass: '.....s...../....s.s..../...sssss.../..sgguus.../.sgggsuus../.sggsuoos../.sssswwos../.suusgwws../..suuggs.../...sssss.../...........',
    a6robe: '..CC...CC../.CwCwwwCrC./CrwCrrrCwrC/CwrCwwwCrwC/CC.CrrrC.CC/C..CwwwC..C/...CrrrC.../...CwwwC.../..CrrrrrC../..CwwwwwC../..CC...CC..',
    a6pebble: '..CC...CC../.CcwCCCcwC./CcDcwcDccDC/CDccDccwcDC/CC.CcwcD.CC/C..CDccC..C/...CcwcC.../...CDccC.../..CcwDcwC../..CcDccDC../...CC.CC...',
    a6cloak: '...CC.CC.../..CcwCwcC../.CcwcCcwcC./.CwcDcDcwC./CcwcDcDcwcC/CwcDcccDcwC/CwcDcDcDcwC/wcDcDcDcDcw/c.wcD.Dcw.c/w.c.w.w.c.w/..w.c.c.w..',
    a6flat: '.........../.........../...CCCCC.../.CCccwwcCC./CccwwwccccC/CcccccccDDC/.CDDDDDDDC./..CCCCCCC../.u...u...u./..uuu.uuu../...........',
    a6hole: '.....o...../....o.o..../...o...o.../...CCCCC.../..CcwwccC../.CcwwcccDC./.CcwCCCcDC./.CccC.CcDC./.CccCCCDDC./..CccDDDC../...CCCCC...',
    a6spade: '....sss..../...s...s.../..s.....s../.CCCCCCCCC./.CwccccccC./..CwccccC../..CwcyyyC../..CccyccC../..CcyyyC.../...CccDC.../...CCCCC...',
    a6shoes: '.........../..CCC....../..CwcC..CCC/..CwcC.CwcC/..CrcC.CwcC/.CwrrcCCrcC/CwccccCwrrC/CccccDCcccC/CCCCCCCccDC/bbbbbbCCCCC/......bbbbb',
    a6cap: '.........../....CCCC.../..CCccccC../.CcwcccccC./.CwccyyccC./CcccyyyycDC/CoooooooooC/CCCCCCCCCCC/.CwwcccccDC/..CCCCCCCC./...........',
    a6sheet: '.CCCCCCCC../.CwwwwwwwC./.CwoooowwwC/.CwwwwwwwwC/.CwooooowwC/.CwwwwwwwwC/.CwooowwwwC/.CwwwwwwwwC/.CwooooCCCC/.CwwwwCwwC./.CCCCCCCC..',
    a6clock: '...CCCCC.../..CwwowwC../.CwwwBwwwC./CwwwwBwwwwC/CowwwBwwwoC/CwwwwrwwwwC/CwwwwrwwwwC/.CwwwrwwwC./..CwworwC../...CCCCC.../..y.....y..',
    a6yew: '..........w/.........wl/........wl./.......wl../..c...wl.../.cC..wl..../..C.wlcC.../.ccrlC.c.../..Cbr....../..b.C....../.b....r....',
    a6post: '...CCCC..../..wCwcwC.../..w.CDcC.../.w..CwcC.../.w..CDcC.../llllssslwww/.w..CwcC.../.w..CDyC.../..w.CwcC.../..wCDcDC.../...CCCC....',
    a6plain: '.........ww/........wws/.......wws./......wws../.....wws.../....wws..../.d.wws...../..dds....../..bdd....../.b...d...../d..........',
    a6empty: '....oo...../...o..o..../....oo...../..yoooooy../..o.....o../..o..w..o../..o.w.w.o../..o..w..o../..o.....o../..yoooooy../...oooo....',
    a6wraps: '..CCCC...../.CwwwwC..../CwDwwDwC.../CwwDDwwC.../CDwwwwDC.../.CDDDDC..../.CwwwwCCC../..CDDDCwwC./..CwwwwDwC./...CCCCwDC./......CCC..',
    a6dark: '....dd...../...d..d..../....dd...../..dddddd.../.dssdDDDd../.dssdCCDd.D/.dssdCcCdDD/.dssdCCDd.D/.dssdDDDd../..dddddd.../...d..d....',
    a6champ: '.........ww/........wls/.......wys./......wys../.....wys.../.y..wys..../.yywys...../..yry....../..ryyy...../.r.y.y...../r..........',
  });
  Object.assign(IT_SPECIAL, { keel: 'a6keel', blankBook: 'a6blank', razorShell: 'a6razor', oarBow: 'a6oar', glassLantern: 'a6glass', beachRobe: 'a6robe', pebbleMail: 'a6pebble', marramCloak: 'a6cloak', flatStone: 'a6flat', lookingStone: 'a6hole', bucketSpade: 'a6spade', somebodyShoes: 'a6shoes', keepersCap: 'a6cap', whitePage: 'a6sheet', sixOClock: 'a6clock', notYet: 'a6yew', gatepost: 'a6post', plainSword: 'a6plain', emptyLantern: 'a6empty', gunnarWraps: 'a6wraps', darkLantern: 'a6dark', championSword: 'a6champ' });
  Object.assign(IT_PAL, { keel: ['#3c2a1e', '#74553a', '#241812'], blankBook: ['#a8a4b8', '#f2f0f6', '#7a7688'], razorShell: ['#8a7a98', '#f0d8e8', '#6a7a58'], oarBow: ['#96663a', '#e0b478', '#6a4424'], glassLantern: ['#474c58', '#838a98', '#1a1c22'], beachRobe: ['#2c5a80', '#fff4e0', '#1c3e5a'], pebbleMail: ['#4e5864', '#a4b0ba', '#6e7a86'], marramCloak: ['#4a5a24', '#a8b050', '#6a7830'], flatStone: ['#3e4856', '#7e8c9a', '#58646f'], lookingStone: ['#5a5650', '#b8b0a4', '#7e776c'], bucketSpade: ['#a82028', '#f05848', '#7a1418'],
    somebodyShoes: ['#5a3420', '#b87a48', '#7a4c2c'], keepersCap: ['#1c2a48', '#40609a', '#142038'], whitePage: ['#a89468', '#fdfaf0', '#d8c490'], sixOClock: ['#5a4030', '#ece0c4', '#a08860'], notYet: ['#24523a', '#5aa868', '#183a28'], gatepost: ['#4e463c', '#94887a', '#6a6054'], plainSword: ['#565e68', '#a4b0ba', '#23262c'], emptyLantern: ['#8a7848', '#d8c888', '#5a4c28'], gunnarWraps: ['#6a5a4c', '#efe2cc', '#b8543c'], darkLantern: ['#3a2a74', '#a08cff', '#120a26'], championSword: ['#a0701e', '#f0c860', '#5a3c0c'] });
}
