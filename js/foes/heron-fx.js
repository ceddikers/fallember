'use strict';
// THE HERON, its effects and sounds (plan 75). What it leaves behind is thin and white and very quiet: a line where its bill went, and rings on the water after.
const HRN_LT = ['#ffffff', '#d8fff0', '#7cc8b8', '#2c6468', '#0c2430'];
// its water: a sheet of it round its feet wherever it goes, with it upside down inside
function hrnPool(v) {
  sfkProp(v, 'pool', () => -9e5, (q, t) => {
    const F = View.F, S = v.hrPl || (v.hrPl = { x: v.x, y: v.y, r: 40, t }), dt = clamp(t - S.t, 0, 0.1); S.t = t; const a = F.act && F.act.actor === v.u && !F.act.done ? F.act : null, st = a && a.sf && !a.sf.low && a.sf.at && !v.sfW, up = -(v.lift || 0), down = v.u.down, want = down ? 66 : up > 6 ? 16 : st ? 74 : 40;
    S.x += (v.x - S.x) * Math.min(1, dt * 7); S.y += (v.y - S.y) * Math.min(1, dt * 7); S.r += (want - S.r) * Math.min(1, dt * (want > S.r ? 2.2 : 4)); if (a && a.sf && a.sf.low) return; const L = S.x - (st ? 16 : 0), r = S.r, ry = r * 0.2;
    const edge = (y, d) => r * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * (1 + 0.07 * Math.sin(y * 1.1 + d * 2) + 0.04 * Math.sin(y * 2.7 + d));
    for (let y = -Math.ceil(ry); y <= ry; y++) { const l = edge(y, 1), w = edge(y, 4), Y = Math.round(S.y + y), k = (y + ry) / (2 * ry); q.globalAlpha = 0.8 * v.alpha; q.fillStyle = k < 0.16 ? '#5c9890' : k < 0.36 ? '#3c7074' : k < 0.66 ? '#26505a' : '#173642'; q.fillRect(Math.round(L - l), Y, Math.round(l + w), 1); if (hash2(y, 2, 9) > 0.45 && Math.abs(y) < ry - 1) { const n = hash2(y, 6, 5) + 0.05 * Math.sin(t * 0.8 + y); q.globalAlpha = 0.55 * v.alpha; q.fillStyle = k < 0.4 ? '#c8f0d8' : '#6cac9c'; q.fillRect(Math.round(L - l + n * (l + w) * 0.8), Y, Math.round(3 + 13 * hash2(y, 2, 9)), 1); } }
    q.globalAlpha = v.alpha; q.fillStyle = '#eafff4'; for (let i = -9; i <= 9; i++) { const k = i / 9.5, x = L + r * k, y = S.y - ry * Math.sqrt(1 - k * k) - 0.5; if (hash2(i, 3, 4) > 0.3) q.fillRect(Math.round(x), Math.round(y), 3, 1); } q.globalAlpha = v.alpha;
    sfkMirror(q, v.st, v.x, S.y, v.flip, up, t, { a: 0.8, clip: ry, sq: 0.42, len: 60, whole: 0.95 }); q.globalAlpha = 1;
  });
}
// ONE BIG SHAPE: a needle of light right through them, and the still air rung round it like water something has dropped into
FX_KINDS.hrnLance = (q, e, u, dt) => {
  const o = bxPop(dt, 0.05), a = e.a || 0, R = e.R, f = bxFade(u, 0.3), c = Math.cos(a), s = Math.sin(a), T = e.T, D = Math.abs(c) > 0.5 ? (e.dir || 1) * Math.sign(c) : 1;
  // the water it went in through, laid open: a blade of it peels back off each side of the bill
  for (const m of [-1, 1]) { const n = Math.ceil(R * 2.6), L = m < 0 ? 1.45 : 1.15, H = m < 0 ? 0.86 : 0.64; for (let i = 0; i < n; i++) { const g = i / n; if (g > o || g < f * 0.96) continue; const X = R * (0.34 - L * g * (1 + 0.2 * u)), Y = m * R * (0.1 + H * Math.pow(g, 0.72) * (1 + 0.16 * u)), w = R * 0.15 * Math.sin(Math.PI * Math.pow(0.04 + 0.96 * g, 0.7)) * (1 - 0.4 * f) + 0.5, N = Math.ceil(w * 1.4); for (let j = -N; j <= N; j++) { const z = j / N, Xj = X - 0.3 * j / 1.4, Yj = Y + m * j / 1.4, x = Math.round(e.x + D * c * Xj - s * Yj), y = Math.round(e.y + D * s * Xj + c * Yj); if (z < -0.2 && bayer(x, y) < -z * 0.7 + f * 0.5) continue; fxPx(q, x, y, T[z > 0.62 ? 4 : z > 0.1 ? 3 : z > -0.5 ? 2 : 1]); } } }
  if (f < 1) sfkNeedle(q, e.x, e.y, a, R * 3 * o, Math.max(0.7, R * 0.085 * (1 - f)), [T[4], T[3], T[2]], f * 0.4, 1 - f * 0.2);
  for (let i = 0; i < 9; i++) { const z = hash2(i, 5, e.seed), k = dt / (0.3 + 0.3 * z); if (k > 1) continue; const g = a + (hash2(i, 6, e.seed) - 0.5) * 0.9, r = R * (0.4 + 1.5 * k * (0.5 + z)); fxPx(q, Math.round(e.x + Math.cos(g) * r), Math.round(e.y + Math.sin(g) * r + 30 * k * k), T[k < 0.5 ? 4 : 3]); }
};
// the sound of nothing, then the sound of one thing
Object.assign(SOUNDS, {
  hrnStep(S, t, o = {}) { S.pluck(t, { f: o.i ? 740 : 620, gain: 0.05, dur: 0.12 }); S.noise(t, 0.07, { filter: 'bandpass', f0: 1800, f1: 900, q: 2, gain: 0.05, attack: 0.004 }); },
  hrnFold(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 420, f1: 900, q: 5, gain: 0.12, attack: 0.09 }); S.tone(t, 0.22, { type: 'sine', f0: 196, f1: 262, gain: 0.05, attack: 0.08 }); },
  hrnGo(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.08, f0: 2600, fp: 9000, f1: 4000, q: 2.4, gain: 0.3 * g, peak: 0.7 }); S.burst(t + 0.055, { dur: 0.01, f: 3400, q: 4, gain: 0.32 * g }); S.ring(t + 0.06, { f: 1976, dur: 0.9, gain: 0.03 * g, parts: [1, 2.01, 3.4] }); },
  hrnCry(S, t, o = {}) { const g = o.g || 1; for (const [d, f] of [[0, 1], [0.16, 0.86]]) { S.tone(t + d, 0.16, { type: 'sawtooth', f0: 330 * f, f1: 210 * f, gain: 0.07 * g, attack: 0.012 }); S.noise(t + d, 0.17, { filter: 'bandpass', f0: 1300 * f, f1: 760 * f, q: 3, gain: 0.2 * g, attack: 0.012 }); } },
  hrnRing(S, t, o = {}) { S.ring(t, { f: 1318 * [1, 1.122, 1.335, 1.498, 0.891][(o.i || 0) % 5], dur: 1.6, gain: 0.045, parts: [1, 2, 3.01] }); S.pluck(t, { f: 660, gain: 0.05, dur: 0.3 }); },
  hrnTouch(S, t) { S.pluck(t, { f: 1760, gain: 0.07, dur: 0.5 }); S.ring(t, { f: 880, dur: 2.4, gain: 0.05, parts: [1, 1.5, 2.01] }); },
  hrnMirror(S, t) { S.noise(t, 1.6, { filter: 'bandpass', f0: 380, f1: 1500, q: 0.8, gain: 0.16, attack: 0.5 }); [0, 0.22, 0.44, 0.66].forEach((d, i) => S.ring(t + d, { f: 523 * [1, 1.26, 1.5, 2][i], dur: 1.8, gain: 0.025, parts: [1, 2.01] })); },
  hrnUp(S, t, o = {}) { S.swish(t, { dur: 0.2, f0: 700, fp: 6400, f1: 9000, q: 1.6, gain: 0.26, peak: 0.55 }); S.noise(t, 0.4, { filter: 'highpass', f0: 2200, f1: 5000, gain: 0.09, attack: 0.005 }); S.ring(t + 0.02, { f: 1318 * [1, 1.122, 1.335, 1.498, 0.891][(o.i || 0) % 5], dur: 1.2, gain: 0.05, parts: [1, 2.01, 3.2] }); },
  hrnFall(S, t) { S.swish(t, { dur: 0.32, f0: 9000, fp: 4000, f1: 500, q: 1.2, gain: 0.24, peak: 0.8 }); },
  hrnSea(S, t) { S.thump(t, { f0: 130, f1: 28, dur: 0.7, gain: 0.6 }); S.noise(t, 1.2, { filter: 'bandpass', f0: 1800, f1: 260, q: 0.6, gain: 0.34, attack: 0.008 }); [0, 0.07, 0.15].forEach((d, i) => S.ring(t + d, { f: 659 * [1, 1.5, 2][i], dur: 2.2, gain: 0.05, parts: [1, 2.01, 3] })); },
});

// ---------------------------------------------------------------- LOW WATER: the floor of the whole stage, flat and full of sky
const HRN_SEA = {};
function hrnSea() {
  if (HRN_SEA.c) return HRN_SEA.c; const top = SEA_HOR + 6, c = document.createElement('canvas'); c.width = AW + 40; c.height = AH - top + 20; const g = c.getContext('2d'), P = ['#86b89c', '#6ca28e', '#548a80', '#427474', '#345f66', '#284c57', '#1e3c48', '#162e3a', '#10222d'];
  for (let y = 0; y < c.height; y++) { const k = y / c.height; for (let x = 0; x < c.width; x += 2) { const v = Math.pow(k, 0.8) * 8.4 + (flbNoise(x / 130, y / 7, 3131) - 0.5) * 1.5 - 1.7 * Math.exp(-(((x - 210) / 90) ** 2)) * (1 - k); g.fillStyle = P[clamp(Math.floor(v + bayer(x >> 1, y)), 0, 8)]; g.fillRect(x, y, 2, 1); } }
  HRN_SEA.top = top; return (HRN_SEA.c = c);
}
// the heron's own picture, in a pose, for the one under the water
const hrnPic = (n, o) => { const S = HRN_SEA.p || (HRN_SEA.p = {}), k = n; if (!S[k]) { const st = {}, P = Object.assign({}, HRN_POSES[n], { fl: 0 }, o); hrnDraw(P, st); sprKeep(st, true, null, '#d8fff0'); S[k] = st; } return S[k]; };
const hrnWhite = n => { const S = HRN_SEA.w || (HRN_SEA.w = {}); if (!S[n]) { const s = hrnPic(n), c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0, s.w, s.h, 0, 0, s.w, s.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7cc8b8'; g.fillRect(0, 0, s.w, s.h); S[n] = { c, w: s.w, h: s.h, ox: s.ox, oy: s.oy }; } return S[n]; };
function hrnLowScene(V, a) {
  const F = V.F, v = V.of(a.actor), S = a.sf, T0 = a.t0, on = T0 + 0.66, end = () => (a.done ? a.lastL + 0.5 : 1e9), c = hrnSea(), top = HRN_SEA.top, Y = FIGHT_Y; void F;
  const k0 = t => smooth(clamp((t - on) / 1.1, 0, 1)) * (1 - smooth(clamp((t - end()) / 1.1, 0, 1)));
  const where = t => {          // (under the surface: beside whoever is next, ahead of it by a breath)
    let was = { x: S.cx, y: Y }, tw = T0 + S.fth - 0.2; for (let i = 0; i < 5; i++) { const b = a.blows[i]; if (!b) break; const g = b.tgt || a.target, n = { x: g.x + 24, y: g.y + 1 }; if (t < b.L + 0.16) { const k = smooth(clamp((t - tw) / Math.max(0.2, b.L - HRN_RISE - tw), 0, 1)); return { x: lerp(was.x, n.x, k), y: lerp(was.y, n.y, k), k, b, i, s: t - b.L, go: k > 0.02 && k < 0.97 }; } was = n; tw = b.L + 0.2; } return null; };
  sfkStand(on, 60, -8e5, (q, s, t) => {
    const k = k0(t); if (k <= 0) return; const R = 700 * k, yM = Y; q.save(); q.beginPath(); for (let y = top; y < AH + 16; y += 2) { const dy = (y - yM) / 0.3, w = Math.sqrt(Math.max(0, R * R - dy * dy)); if (w > 0) q.rect(Math.round(S.cx - w), y, Math.round(w * 2), 2); } q.clip(); q.globalAlpha = 0.94; q.drawImage(c, -20, top); q.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const y = top + 4 + (AH - top) * Math.pow(hash2(i, 1, 6), 1.3), x = ((hash2(i, 2, 6) * 700 + t * (3 + 5 * hash2(i, 3, 6))) % 700) - 30; q.globalAlpha = 0.2 + 0.25 * hash2(i, 4, Math.floor(t * 3)); q.fillStyle = '#eafff0'; q.fillRect(Math.round(x), Math.round(y), Math.round(8 + 36 * hash2(i, 5, 6) * (y - top) / 150), 1); }
    // everybody in it, upside down
    for (const w of V.vis) if (w.alpha > 0 && !(w.u.down && w.fallT != null && t > w.fallT + 1)) sfkMirror(q, w.st, w.x, w.y, w.flip, -(w.lift || 0), t, { a: 0.8, sq: 0.9, len: 120, wave: 1.4, whole: 0.97 });
    // and the heron, who is only in there now
    const W = !a.done && t > T0 + S.hid[0] ? where(t) : null; if (W) {
      const n = W.go ? 'stB' : W.s > -0.24 ? 'suC' : 'stA', st = hrnPic(n), wh = hrnWhite(n), o = { sq: 0.94, len: 130, wave: W.go ? 3 : 1, whole: 1, fade: 0.3 }; q.globalAlpha = 1;          // (edged in light, so you can always see where it is)
      if (W.go) for (let i = 0; i < 11; i++) for (const d of [-1, 1]) { const z = (i + (t * 9) % 1) / 11, x = W.x + 14 + 74 * z, y = W.y + d * (3 + 13 * z); q.globalAlpha = 0.8 * (1 - z); q.fillStyle = '#eafff4'; q.fillRect(Math.round(x), Math.round(y), Math.round(9 - 5 * z), 1); }
      else for (let i = 0; i < 2; i++) { const z = ((t * 1.6 + i * 0.5) % 1), r = 16 + 26 * z; q.globalAlpha = 0.9 * (1 - z); q.fillStyle = '#f4fff8'; for (let j = 0; j < 40; j++) if (j % 5) { const g = j / 40 * TAU; q.fillRect(Math.round(W.x + Math.cos(g) * r), Math.round(W.y + Math.sin(g) * r * 0.26), 2, 1); } }
      q.globalAlpha = 1; for (const [x, y] of [[-1, 0], [1, 0], [0, 1]]) sfkMirror(q, wh, W.x + x, W.y + y, true, 0, t, Object.assign({ a: 0.6 }, o)); sfkMirror(q, st, W.x, W.y, true, 0, t, Object.assign({ a: 1.1 }, o)); q.globalAlpha = 1; }
    if (R < 640) { q.globalAlpha = 1; } q.restore(); if (k < 1 && !a.done) for (let y = top; y < AH; y += 1) { const dy = (y - yM) / 0.3, w = Math.sqrt(Math.max(0, R * R - dy * dy)); if (w <= 0) continue; q.fillStyle = '#f4fff8'; for (const d of [-1, 1]) if (hash2(y, d, 4) > 0.3) q.fillRect(Math.round(S.cx + d * w - 2), y, 4, 1); }
  });
  sfkStand(on, 60, -7e5, (q, s, t) => { const k = k0(t) * (a.done && t > a.lastL ? 0.5 : 1); if (k <= 0) return; q.globalAlpha = 0.5 * k; q.fillStyle = '#04141c'; q.fillRect(-20, -20, AW + 40, top + 20); q.globalAlpha = 0.2 * k; q.fillRect(-20, top, AW + 40, AH); q.globalAlpha = 1; });
  // THE FEATHER. It comes down rocking, and its own reflection comes up to meet it
  const f0 = T0 + 0.9, f1 = T0 + S.fth, fx = (sfkRow(V.F).x1 + S.cx) / 2 + 6; const fp = t => { const k = clamp((t - f0) / (f1 - f0), 0, 1), r = Math.sin(k * 11) * (1 - k * 0.55); return { x: fx + 34 * r, y: Y + 8 - (Y - 60) * Math.pow(1 - k, 1.25) + 6 * Math.abs(r) * (1 - k), a: 0.5 * Math.cos(k * 11) * (1 - k * 0.6) }; };
  const fT = ['#8c98a4', '#c0ccd4', '#e8f4f4', '#ffffff', '#ffffff'], fT2 = ['#38586a', '#587c88', '#8cb0b0', '#b4d4cc', '#d8f0e0'];
  sfkStand(f0, S.fth - 0.9 + 1.4, Y + 9, (q, s, t) => { if (t < f0) return; const p = fp(t), sunk = clamp((t - f1) / 1.2, 0, 1), my = 2 * (Y + 8) - p.y + 3; q.globalAlpha = 0.75 * (1 - sunk); if (my < AH + 20) bxFeather(q, p.x - 9, my, -p.a, 18, 4.4, fT2, 0.5, sunk, 3); q.globalAlpha = 1; bxFeather(q, p.x - 9, p.y, p.a, 18, 4.4, fT, -0.5, sunk, 3); });
  Fx.kind('a4Ripple', { floor: true, x: fx + 34 * Math.sin(11) * 0.45, y: Y + 9, r: 92, seed: 5, t0: f1, life: 1.5 }); Fx.kind('a4Ripple', { floor: true, x: fx + 34 * Math.sin(11) * 0.45, y: Y + 9, r: 50, seed: 8, t0: f1 + 0.3, life: 1.2 });
}
// it comes up out of the floor through somebody: a white line with a bird in it
function hrnRise(b, i, t0, D) {
  const g = b.tgt, x0 = g.x + 22, y0 = g.y + 1, a = -Math.PI / 2 - 0.2 * (i % 2 ? -0.6 : 1), dx = Math.cos(a), dy = Math.sin(a), w = hrnWhite('dvB');
  sfkStand(t0 - 0.07, 0.62, g.y + 3, (q, s) => {
    const k = clamp(s / 0.17, 0, 1), d = 330 * easeOut(k), f = clamp((s - 0.12) / 0.5, 0, 1), px = g.x - 2 + (1 - 0) * dx * 0; void x0; if (f >= 1) return; const w0 = (i % 2 ? 3 : 3.8) * (1 - f); for (let j = 0; j < d; j++) { const z = j / Math.max(1, d), h = Math.max(0.5, w0 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, z * 0.8 + 0.2)))), X = px + dx * j, Y = y0 + dy * j; if (hash2(j >> 2, i, 7) < f * 1.1 - 0.15) continue; q.fillStyle = HRN_LT[2]; q.fillRect(Math.round(X - h), Math.round(Y), Math.max(1, Math.round(h * 2)), 1); if (h > 1.2) { q.fillStyle = '#b0ecdc'; q.fillRect(Math.round(X - h * 0.4), Math.round(Y), Math.max(1, Math.round(h * 0.8)), 1); } }
    if (s < 0.2) { q.save(); q.translate(Math.round(px + dx * d), Math.round(y0 + dy * d)); q.rotate(a + Math.PI / 2); q.scale(i % 2 ? 1 : -1, -1); q.globalAlpha = 1 - clamp((s - 0.1) / 0.1, 0, 1); q.drawImage(w.c, w.ox - 12, w.oy + 30); q.restore(); q.globalAlpha = 1; } });
  void D;
}

// ---------------------------------------------------------------- each move
ART.heron.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf; if (!av || !S) return; const id = a.id;
  if (id === 'hrnLow') { hrnLowFx(V, a, t, due, X); return; }
  a.blows.forEach((b, i) => {
    if (!b || !X.live(i)) return; const L = b.L, g = b.tgt || a.target;
    if (b.def.hrnG) { const bt = T0 + S.beats[i]; at('bt' + i, bt - 0.05, () => { play('sfkWhump', bt - 0.05, { k: 1 + 0.12 * i }); shake(bt + 0.05, 3); const x0 = av.x - 34, y0 = u.y + 2, x1 = g.x + 10, y1 = g.y + 2, d = Math.sign(x1 - x0) || -1; play('a4Splash', bt + 0.08, { k: 1.3, g: 0.6 });
      sfkStand(bt + 0.05, L - bt - 0.02, tt => lerp(y0, y1, clamp((tt - bt) / (L - bt), 0, 1)) + 1, (q, s) => { const k = clamp(s / (L - bt - 0.05), 0, 1), x = lerp(x0, x1, Math.pow(k, 0.85)), y = lerp(y0, y1, k); edgSurge(q, x, y, d, 14 + 26 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), 30, t + s, 1, { C: SFK_WC, seed: 5 + i }); for (let j = 0; j < 7; j++) { const z = hash2(j, i, 3), yy = y - 14 - 40 * z; q.globalAlpha = 0.7; A1FX.ln(q, x - d * (10 + 30 * z), yy, x - d * (34 + 50 * z), yy + 1, SFK_WET[1], 1, 1); } q.globalAlpha = 1; });
      for (let j = 0; j < 5; j++) Fx.feather({ x: av.x - 10 + 9 * j, y: av.y + (av.lift || 0) - 60 - 5 * j, floorY: u.y + 4, t0: bt + 0.03 * j, tones: ['#7c8ca0', '#3c4a5e', '#1c2434'] }); });
      X.hit(i, (q, x, y) => { Fx.kind('a4Splash', { x: g.x + 4, y: g.y + 2, w: 40, h: 46, n: 14, dir: -0.8, seed: i + 3, t0: t, life: 0.6 }); Sfx.play('a4Splash', 0, { k: 1.1 }); }); return; }
    const tell = L - HRN_TELL; at('q' + i, T0 + (b.def.hrnW < 1e8 ? b.def.hrnW : 0) - 0.1, () => sfkHush(V.F, t, L - 0.02, 0.16)); if (b.def.hrnD) { at('dv', T0 + S.up - 0.02, () => { play('sfkWhump', T0 + S.up - 0.02, { k: 0.8 }); play('hrnCry', T0 + S.up + 0.3); sfkThud(av.x, u.y, T0 + S.up, 0.7); }); at('df', L - 0.32, () => play('hrnFall', L - 0.32)); at('dh', L - 0.02, () => { shake(L, 9, 0.3); play('a4Splash', L, { k: 0.8 }); sfkThud(g.x + 5, g.y + 2, L, 1.25, { seed: 7 }); for (let j = 0; j < 9; j++) Fx.feather({ x: g.x + 16 + 10 * (j % 3), y: g.y - 40 - 9 * j, floorY: g.y + 4, t0: L + 0.02 * j, tones: ['#8c9cb0', '#44546a', '#1c2434'] }); }); }
    else { at('fo' + i, tell, () => { play('hrnFold', tell); }); at('go' + i, L - 0.055, () => { play('hrnGo', L - 0.055); shake(L, 5, 0.18); });
      at('nl' + i, L - 0.05, () => { const s = b.def.sfS < 0 ? 1 : -1, sh = id === 'hrnShade'; if (!sh) sfkStand(L - 0.05, 0.3, g.y + 3, (q, k) => { const h = av.hrHd, p = av.hrTip; if (!h || !p) return; const z = k / 0.3, an = Math.atan2(p.y - h.y, p.x - h.x); sfkNeedle(q, lerp(h.x, p.x, 0.6), lerp(h.y, p.y, 0.6), an, 190 * (1 - z * 0.4), 3 * (1 - z), [HRN_LT[0], HRN_LT[1], HRN_LT[2]], z * 0.7, 1); }); void s; }); }
    X.hit(i, (q, x, y, dodged) => { Fx.kind('a4Ripple', { floor: true, x: g.x, y: g.y + 1, r: 46, seed: i + 3, t0: t, life: 0.9 }); if (id === 'hrnShade' || b.def.hrnD) Fx.kind('a4Ripple', { floor: true, x: g.x, y: g.y + 1, r: 74, seed: i + 5, t0: t + 0.1, life: 1.0 }); if (dodged) return; light(g.x, g.y - 24, 60, t, 0.2, 0.2, [220, 255, 240]); }, 26);
  });
  if (id === 'hrnShade') { const b = a.blows[0], L = b.L, g = b.tgt || a.target; at('shO', T0 + S.open - 0.1, () => { play('sfkWhump', T0 + S.open + 0.1, { k: 0.7, g: 1.2 }); sfkDark(T0 + S.open, L - T0 - S.open + 0.3, 0.66, { y: g.y - 8, in: 0.22, out: 0.26 }); }); if (!a.done || a.bi > 0) at('shE', L - 0.03, () => { sfkStand(L - 0.03, 0.34, g.y + 3, (q, s) => { const z = s / 0.34; sfkNeedle(q, g.x, g.y - 26, Math.PI / 2, 190 * (1 - z * 0.3), 5 * (1 - z), HRN_LT, 0, 1 - z * 0.4); }); }); }
  if (id === 'hrnTake') at('up', T0 + 0.36, () => { play('sfkWhump', T0 + 0.36); sfkThud(u.x, u.y, T0 + 0.38, 0.7); });
  if (a.done && a.sfCut == null && id !== 'hrnShade' && id !== 'hrnTake') at('pl', a.lastL + 0.4, () => play('hrnStep', a.lastL + 0.42));
};
function hrnLowFx(V, a, t, due, X) {
  const { av, u, T0, play, shake, light, at } = X, S = a.sf; at('sc', T0 + 0.02, () => { hrnLowScene(V, a); play('hrnCry', T0 + 0.08, { g: 1.1 }); }); at('wd', T0 + 0.58, () => { play('sfkWhump', T0 + 0.58, { k: 0.6, g: 1.4 }); play('hrnMirror', T0 + 0.68); shake(T0 + 0.66, 6, 0.4); sfkThud(S.cx, u.y, T0 + 0.66, 1); });
  at('hs', T0 + 0.9, () => sfkHush(V.F, T0 + 0.9, a.blows.length ? a.blows[a.blows.length - 1].L : t + 6, 0.05)); at('in', T0 + S.hid[0] - 0.16, () => { play('hrnFall', T0 + S.hid[0] - 0.2); play('a4Wet', T0 + S.hid[0] - 0.02, { k: 1.4 }); Fx.kind('a4Splash', { x: S.cx - 14, y: u.y + 2, w: 20, h: 26, n: 9, t0: T0 + S.hid[0] - 0.05, life: 0.5 }); Fx.kind('a4Ripple', { floor: true, x: S.cx - 14, y: u.y + 2, r: 70, t0: T0 + S.hid[0], life: 1.3 }); });
  at('ft', T0 + S.fth, () => play('hrnTouch', T0 + S.fth));
  a.blows.forEach((b, i) => {
    if (!X.live(i)) return; const L = b.L, g = b.tgt || a.target; if (b.def.hrnZ) { at('z0', L - 0.62, () => { sfkStand(L - 0.62, 0.62, g.y - 2, (q, s) => { const k = clamp(s / 0.3, 0, 1); q.globalAlpha = 0.9; sfkNeedle(q, g.x + 4, g.y - 150, Math.PI / 2, 420 * k, 1.6, [HRN_LT[1], HRN_LT[1], HRN_LT[2]], 0, 1); q.globalAlpha = 1; }); play('hrnFall', L - 0.4); }); at('z1', L - 0.03, () => { play('hrnSea', L); shake(L, 14, 0.6); V.punch = { t0: L, amp: 0.1, x: g.x, y: g.y - 30 };
      sfkStand(L - 0.02, 0.9, g.y - 1, (q, s) => { const k = s / 0.9, o = 1 - Math.pow(1 - Math.min(1, s / 0.1), 2), W = 15 * o * (1 - k * k); for (let y = -20; y < g.y; y++) { const n = hash2(y >> 1, Math.floor(s * 22), 6), w = W * (0.72 + 0.5 * n) * (y > g.y - 24 ? 1 + (y - g.y + 24) / 24 : 1); if (hash2(y >> 2, 3, 8) < k * 1.3 - 0.3) continue; for (const [f, c] of [[1, HRN_LT[4]], [0.8, HRN_LT[3]], [0.5, HRN_LT[2]], [0.16, HRN_LT[1]]]) { q.fillStyle = c; q.fillRect(Math.round(g.x + 4 - w * f), y, Math.max(1, Math.round(w * f * 2)), 1); } } });
      for (const h of V.F.units) if (h.side === 'hero') for (const [r, d] of [[60, 0], [104, 0.14]]) Fx.kind('a4Ripple', { floor: true, x: h.x, y: h.y + 2, r, seed: r + h.id, t0: L + d, life: 1.4 }); for (let j = 0; j < 16; j++) Fx.feather({ x: g.x - 50 + 7 * j, y: g.y - 60 - 40 * hash2(j, 2, 3), floorY: g.y + 6, t0: L + 0.05 + 0.02 * j, tones: ['#c8d8e0', '#7c90a4', '#2c384c'] }); }); }
    else { at('rs' + i, L - 0.07, () => { hrnRise(b, i, L, 0); play('hrnUp', L - 0.05, { i }); shake(L, 6, 0.2); Fx.kind('a4Splash', { x: g.x, y: g.y + 2, w: 26, h: 40, n: 11, seed: i + 2, t0: L - 0.05, life: 0.5 }); }); at('rt' + i, L + 0.02, () => { play('hrnRing', L + 0.05, { i }); Fx.kind('a4Ripple', { floor: true, x: g.x, y: g.y + 2, r: 66, seed: i + 4, t0: L, life: 1.2 }); }); at('rf' + i, L - HRN_RISE + 0.04, () => play('hrnFold', L - HRN_RISE + 0.04)); }
    X.hit(i, () => light(g.x, g.y - 24, 90, t, 0.24, 0.24, [220, 255, 240]));
  });
}
ART.heron.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || (typeof Settings !== 'undefined' && Settings.motion === 'reduced')) return null; const s = t - a.t0;
  if (S.low) { const k = smooth(clamp((s - 0.3) / 0.7, 0, 1)) * (1 - smooth(clamp((t - (a.done ? a.lastL + 0.9 : 1e9)) / 0.7, 0, 1))), q = smooth(clamp((s - 0.95) / 0.6, 0, 1)) * (1 - smooth(clamp((s - 2.5) / 0.7, 0, 1))); const R = sfkRow(V.F), Z = a.blows.length > 5 ? a.blows[5].L - a.t0 : 1e9, u = smooth(clamp((s - 2.6) / 0.8, 0, 1)) * (1 - smooth(clamp((s - Z + 0.62) / 0.34, 0, 1))); return k > 0 ? { z: lerp(c.z, 1.08 + 0.36 * q + 0.36 * u, k), x: lerp(c.x, lerp(lerp(AW / 2 - 20, S.cx - 50, q), R.cx + 78, u), k), y: lerp(c.y, lerp(lerp(FIGHT_Y - 78, FIGHT_Y - 44, q), FIGHT_Y - 24, u), k) } : null; }
  if (a.id === 'hrnTake') { const k = smooth(clamp((s - S.up + 0.1) / 0.4, 0, 1)) * (1 - smooth(clamp((s - S.dive - 0.3) / 0.5, 0, 1))); return k > 0 ? { z: lerp(c.z, 1.12, k), x: lerp(c.x, AW / 2 - 40, k), y: lerp(c.y, FIGHT_Y - 100, k) } : null; }
  const i = Math.min(a.bi, a.blows.length - 1), b = a.blows[i]; if (!b) return null; const w = b.def.hrnW < 1e8 ? smooth(clamp((s - b.def.hrnW + 0.1) / 1.6, 0, 1)) * (1 - smooth(clamp((t - b.L - 0.1) / 0.3, 0, 1))) : 0;          // (it comes in very slowly for as long as it waits)
  return sfkCam(V, a, t, c, { z: 1.4 + 0.26 * w, up: a.id === 'hrnShade' ? 62 : 56 });
};
{
  const s0 = ART.heron.state; ART.heron.state = function (v, p, t, a) {
    const r = s0.call(this, v, p, t, a); v.sfSt = 68; if (v.fallT != null && t > v.fallT + 2.7) v.clipY = v.y + 7; sfkSteps(v, p, t, i => { const x = v.x + (p.fl > 0.5 ? -1 : 1) * 14; Sfx.play('hrnStep', 0, { i }); Fx.kind('a4Ripple', { floor: true, x, y: v.y + 1, r: 22, seed: 3 + i, t0: t, life: 0.7 }); });
    if (a && a.sf && a.sf.low && a.actor === v.u) { const s = t - a.t0; if (s > 2.2 && s < a.sf.hid[0] + 0.1) v.clipY = v.y + 2; if (!a.done && s > a.sf.hid[0] && s < a.sf.hid[1]) v.alpha = 0; } return r;
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), V = this, v = e.unit && V.of(e.unit);
    if (e.type === 'hrnScare' && v) { Sfx.play('hrnCry'); Fx.kind('a4Splash', { x: v.x, y: v.y, w: 26, h: 26, n: 9, t0: e.t, life: 0.5 }); for (let j = 0; j < 4; j++) Fx.feather({ x: v.x + 6 * j, y: v.y - 60 - 6 * j, floorY: v.y + 4, t0: e.t + 0.02 * j, tones: ['#8c9cb0', '#44546a', '#1c2434'] }); V.num(e.hero, null, 0, 'TOO SOON', 'haste', e.t + 0.02); }
    if (e.type === 'hrnUpset' && v) { Sfx.play('hrnCry', 0.3, { g: 1.3 }); Sfx.play('sfkWhump', 0.36); Sfx.play('sfkWhump', 0.62, { k: 1.2 }); Sfx.play('sfkWhump', 1.12, { k: 0.9 }); for (let j = 0; j < 14; j++) Fx.feather({ x: v.x - 10 + 5 * j, y: v.y - 50 - 5 * (j % 5), floorY: v.y + 4, t0: e.t + 0.3 + 0.03 * j, tones: ['#8c9cb0', '#44546a', '#1c2434'] }); V.num(e.unit, null, 0, 'FED UP', 'haste', e.t + 1.3); }
    return r;
  };
}
clbIcons(A => {
  A.hrnPat = { pal: { a: '#ffffff', b: '#a8c0c8', c: '#4c6070', d: '#e8a834', e: '#141a26' }, rows: ['..aab..', '.aeabdd', '..aa...', '..ba...', '...ab..', '..aab..', '.cbb...'] };
  A.hrnRuf = { pal: { a: '#d8f0f0', b: '#8094a6', c: '#2c384c', d: '#ffd860' }, rows: ['c.b.b.c', 'bcbabcb', '.babab.', 'b.aaa.b', '.bbabb.', '..dad..', '..d.d..'] };
});

// ---------------------------------------------------------------- how it comes down, and how it goes
ARRIVE.heron = { len: 3.0, there: false, star: true,
  keys: [[0, 'flG', 0], [0.5, 'flG', 0], [0.72, 'flU', 0.2], [0.86, 'flD', 0.13, 'in'], [1.06, 'flU', 0.2], [1.2, 'flD', 0.13, 'in'], [1.4, 'flU', 0.2], [1.52, 'flD2', 0.11, 'in'], [1.72, 'stA', 0.18, 'out'], [1.95, 'stC', 0.22], [2.1, 'stC', 0], [2.5, 'wkA', 0.36], [2.6, 'wkA', 0], [3.0, 'idle', 0.36]],
  at: (v, s) => { const k = clamp(s / 1.55, 0, 1), m = 1 - Math.pow(1 - k, 1.7); return { dx: 230 * (1 - m), dy: -170 * Math.pow(1 - k, 1.5) - 7 * Math.sin(k * 14) * (1 - k) }; },
  cues: [[0.3, () => Sfx.play('hrnCry', 0)], [0.8, () => Sfx.play('sfkWhump', 0, { g: 0.7 })], [1.14, () => Sfx.play('sfkWhump', 0, { g: 0.8, k: 1.1 })], [1.46, () => Sfx.play('sfkWhump', 0, { g: 0.9 })], [1.56, (V, v, t) => { Sfx.play('a4Splash', 0, { k: 1.3, g: 0.7 }); Fx.kind('a4Splash', { x: v.u.x, y: v.u.y + 1, w: 40, h: 26, n: 13, t0: t, life: 0.6 }); for (const [r, d] of [[40, 0], [70, 0.16]]) Fx.kind('a4Ripple', { floor: true, x: v.u.x, y: v.u.y + 1, r, seed: r, t0: t + d, life: 1.2 }); }]] };
FALL.heron = { len: 4.3, lie: 0.1, keys: [[0, 'hurt', 0.1, 'out'], [0.34, 'fa1', 0.3, 'out'], [0.7, 'fa1', 0], [1.2, 'fa2', 0.46], [1.5, 'fa2', 0], [1.9, 'fa3', 0.38, 'in'], [2.2, 'fa3', 0], [2.7, 'fa4', 0.46], [3.1, 'fa4', 0], [4.3, 'fa5', 1.2, 'in']],
  cues: [[0.3, () => Sfx.play('hrnCry', 0, { g: 0.7 })], [1.86, (V, v, t) => { Sfx.play('sfkWhump', 0, { k: 0.8, g: 0.8 }); Fx.kind('a4Splash', { x: v.u.x, y: v.u.y + 2, w: 64, h: 22, n: 15, t0: t, life: 0.6 }); for (const [r, d] of [[60, 0], [96, 0.2]]) Fx.kind('a4Ripple', { floor: true, x: v.u.x, y: v.u.y + 2, r, seed: r, t0: t + d, life: 1.6 }); }], [2.5, (V, v, t) => { Sfx.play('hrnTouch', 0.9); for (let j = 0; j < 3; j++) Fx.feather({ x: v.u.x - 30 + 22 * j, y: v.u.y - 70 - 10 * j, floorY: v.u.y + 5, t0: t + 0.1 * j, tones: ['#e8f4f4', '#a4b6c0', '#4e6076'] }); }]] };
