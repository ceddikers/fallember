'use strict';
// THE SAINT: how she comes, how she falls, and her sounds (moves: saint-moves.js; body: saint.js; the moves' effects: saint-fx.js).

// A moon comes down out of the dark, swinging a little from side to side like a seat on two ropes, and she is sitting in it. A foot to the
// floor. She gets up, and it turns upright behind her.
Object.assign(SAI_POSES, (() => {
  const A = (...o) => Object.assign({}, SAI_BASE, ...o), sit = { drop: 8, lean: -5, tip: 16, ff: 21, ffy: 5, fb: 12, fby: 13, lHx: 12, lHy: -38, la: 40, rHx: -16, rHy: -37, ra: 150, mo: -84, mx: -4, my: -61, cl: 1 }, P = {};
  P.arT = A(sit, { jy: 250 }); P.arA = A(sit, { jy: 96 }); P.arB = A(sit, { jy: 20, tip: 12 }); P.arD = A(sit, { jy: 0, ff: 18, ffy: 0, fb: 8, fby: 9, drop: 9, lean: -2, tip: 18 });
  P.arU = A({ drop: 5, lean: 5, tip: 16, ff: 12, fb: -2, lHx: 16, lHy: -42, la: 20, mo: -62, my: -50, cl: 3 }); P.arS = A({ tip: 12, cl: 1, gl: 0 }); P.arL = A({ tip: -2, lHx: 18, lHy: -54, la: -20, gl: 1, cl: 1 });
  // down on a knee, a hand up for it; it wanes behind her, and is gone
  P.flJ = A({ lean: -7, tip: -14, drop: 4, ff: 10, fb: -9, cl: -7, mo: -10, lHx: 18, lHy: -44 }); P.flS = A({ lean: 6, tip: 16, drop: 13, ff: 13, fb: -11, cl: 4, lHx: 20, lHy: -34, la: 50, mo: -30 }); P.flK = A({ kn: 1, lean: 8, tip: 20, drop: 24, ff: 14, fb: -14, cl: 1, lHx: 16, lHy: -22, la: 80, rHx: -4, rHy: -26 });
  P.flU = A(P.flK, { lean: 2, tip: -18, lHx: 20, lHy: -60, la: -70, lf: 0 }); P.flW = A(P.flU, { mt: 0.03, mq: 0.998, lHy: -62 }); P.flO = A(P.flW, { mn: 0 }); P.flE = A(P.flK, { mn: 0, lean: 13, tip: 28, drop: 25, lHx: 20, lHy: -18, cl: -1, lf: 0.6 }); return P;
})());
const saiSwing = s => 34 * Math.sin(s * 2.1 + 0.6) * (1 - smooth(clamp((s - 0.6) / 2, 0, 1)));
ARRIVE.saint = {
  len: 4.9, keys: [[0, 'arT', 0], [1.5, 'arA', 1.5, 'out'], [2.5, 'arB', 1], [2.86, 'arD', 0.34], [3.1, 'arD', 0], [3.55, 'arU', 0.4], [3.95, 'arS', 0.4], [4.15, 'arS', 0], [4.6, 'arL', 0.45], [4.9, 'idle', 0.3]], at(v, s) { return { dx: saiSwing(s) }; },
  cues: [[0.02, (V, v, t) => { Fx.kind('saiDim', { k: 0.5, in: 0.5, out: t + 3.6, off: 0.9, t0: t, life: 4.6 }); Sfx.play('saiCome'); for (let i = 0; i < 5; i++) Fx.kind('saiMotes', { x: v.u.x, y: v.u.y - 150 + i * 26, w: 150, h: 60, n: 16, sp: 20, up: -60, t0: t + i * 0.45, life: 2, seed: 11 + i }); }], ...[0.5, 1.2, 1.9].map((s, i) => [s, () => Sfx.play('saiBell', 0, { i, soft: true })]),
    [2.84, (V, v, t) => { Sfx.play('saiStep'); Fx.kind('saiRipple', { x: v.u.x - 16, y: v.u.y + 1, R: 60, t0: t, life: 0.9 }); }], [3.2, () => Sfx.play('saiTurn')], [4.2, () => Sfx.play('saiBell', 0, { i: 4 })]],
};
FALL.saint = {
  len: 5, lie: 0.7, keys: [[0, 'flJ', 0.12, 'out'], [0.36, 'flJ', 0], [0.8, 'flS', 0.4], [1.24, 'flK', 0.4, 'in'], [1.7, 'flK', 0], [2.3, 'flU', 0.5], [3.4, 'flW', 1.1], [3.5, 'flO', 0.02], [3.8, 'flO', 0], [4.7, 'flE', 0.8]],
  cues: [[0.02, () => Sfx.play('saiCutS', 0, { big: true })], [1.22, (V, v, t) => { Sfx.play('saiStep'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 3, t0: t }); }], [2.3, () => Sfx.play('saiHush', 0, { dur: 1.2 })],
    [3.44, (V, v, t) => { const s = V.dirOf(v.u); Fx.kind('saiBreak', { x: v.u.x + s * 2, y: v.u.y - 45, r: SAI_R, open: saiWA(s, -24), t0: t, life: 1.6 }); Sfx.play('saiBell', 0, { i: 5, soft: true }); }]],
};
// the hairline that is left of it, coming apart and drifting down
FX_KINDS.saiBreak = (q, e, u, dt) => { const g = 88, n = 150; for (let i = 0; i < n; i++) { const a = (e.open + g + (360 - 2 * g) * i / n) * D2R, k = dt / (e.life * (0.3 + 0.7 * hash2(i, 3, 8))); if (k > 1) continue; saiPx(q, e.x + Math.cos(a) * (e.r - 0.6) + 8 * (hash2(i, 5, 8) - 0.5) * k, e.y + Math.sin(a) * (e.r - 0.6) + 16 * k * k * hash2(i, 4, 8) - 10 * k * hash2(i, 6, 8), saiHex(0.8 + k * 4.6)); } };

// ---------------------------------------------------------------- sounds: glass, a low bell, cloth, and water
Object.assign(SOUNDS, {
  saiStep(S, t) { S.burst(t, { dur: 0.012, f: 2600, q: 2, gain: 0.05 }); S.thump(t, { f0: 130, f1: 60, dur: 0.06, gain: 0.1 }); S.noise(t + 0.02, 0.2, { filter: 'bandpass', f0: 1100, f1: 500, gain: 0.03, attack: 0.06 }); },
  // (the bell: five notes, each a little higher; each with its own quiet fifth)
  saiBell(S, t, o = {}) { const f = [523, 587, 698, 784, 1046, 392][o.i || 0] || (o.i > 0 ? 1046 : 523), g = o.soft ? 0.5 : 1; S.tone(t, 2.2, { type: 'sine', f0: f, f1: f, gain: 0.09 * g, attack: 0.003 }); S.tone(t, 1.6, { type: 'sine', f0: f * 2.76, f1: f * 2.75, gain: 0.03 * g, attack: 0.002 }); S.tone(t, 1.2, { type: 'triangle', f0: f * 1.5, f1: f * 1.5, gain: 0.02 * g, attack: 0.02 }); S.burst(t, { dur: 0.01, f: 4200, q: 1.4, gain: 0.05 * g }); },
  saiTurn(S, t) { S.swish(t, { dur: 0.8, f0: 260, fp: 900, f1: 320, q: 0.9, gain: 0.2, peak: 0.5 }); S.tone(t, 1, { type: 'sine', f0: 1046, f1: 1318, gain: 0.02, attack: 0.4 }); },
  saiRoll(S, t, o = {}) { const d = o.dur || 2; S.noise(t, d, { filter: 'lowpass', f0: 320, f1: 420, gain: 0.2, attack: 0.3 }); for (let i = 0; i < d * 5; i++) S.scrape(t + i * 0.2, { dur: 0.16, f0: 1200 + 300 * (i % 3), f1: 2100, q: 3, gain: 0.035, flutter: 24 }); S.tone(t, d, { type: 'sine', f0: 196, f1: 220, gain: 0.05, attack: 0.5 }); },
  saiWhoom(S, t, o = {}) { S.swish(t, { dur: 0.34, f0: 240, fp: 1500 + 300 * (o.i || 0), f1: 300, q: 0.8, gain: 0.36, peak: 0.5 }); S.tone(t, 0.4, { type: 'sine', f0: 98, f1: 147, gain: 0.1, attack: 0.12 }); },
  saiCutS(S, t, o = {}) { const g = o.big ? 1.35 : 1, k = 1 + 0.08 * (o.i || 0); S.burst(t, { dur: 0.02, f: 3800 * k, q: 1.1, gain: 0.19 * g }); S.noise(t, o.big ? 0.5 : 0.26, { filter: 'highpass', f0: 3200, f1: 1500, gain: 0.1 * g, attack: 0.002 }); S.thump(t, { f0: 160, f1: 38, dur: o.big ? 0.45 : 0.2, gain: 0.36 * g }); for (const f of [1046, 1568, 2349]) S.tone(t, o.big ? 1.1 : 0.5, { type: 'triangle', f0: f * k, f1: f * k * 0.995, gain: 0.024 * g, attack: 0.001 }); if (o.up) S.swish(t, { dur: 0.5, f0: 300, fp: 2600, f1: 1200, q: 0.8, gain: 0.26, peak: 0.3 }); },
  saiSlide(S, t) { S.scrape(t, { dur: 0.5, f0: 500, f1: 1500, q: 2.2, gain: 0.07, flutter: 14 }); S.swish(t, { dur: 0.5, f0: 200, fp: 900, f1: 400, q: 0.8, gain: 0.2, peak: 0.7 }); },
  saiLift(S, t) { for (const [f, d] of [[392, 0], [523, 0.07], [784, 0.14]]) S.tone(t + d, 0.9, { type: 'sine', f0: f, f1: f, gain: 0.04, attack: 0.01 }); S.swish(t, { dur: 0.3, f0: 300, fp: 1100, f1: 700, q: 1, gain: 0.16, peak: 0.4 }); },
  saiClose(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 523, f1: 1568, gain: 0.05, attack: 0.36 }); S.scrape(t + 0.2, { dur: 0.3, f0: 1400, f1: 3400, q: 3, gain: 0.07, flutter: 40 }); },
  saiShutS(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 0.9, gain: 0.3 }); S.thump(t, { f0: 210, f1: 32, dur: 0.55, gain: 0.5 }); for (const [f, d] of [[523, 0], [1046, 0], [1443, 0.01], [2093, 0.02]]) S.tone(t + d, 2, { type: 'triangle', f0: f, f1: f * 0.997, gain: 0.04, attack: 0.001 }); S.noise(t, 0.6, { filter: 'highpass', f0: 4200, f1: 1800, gain: 0.1, attack: 0.002 }); },
  saiHush(S, t, o = {}) { const d = o.dur || 1.4; for (const f of [147, 220, 311]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 1.01, gain: 0.035, attack: d * 0.5 }); S.noise(t, d, { filter: 'bandpass', f0: 600, f1: 300, q: 1.6, gain: 0.03, attack: d * 0.5 }); },
  saiTread(S, t) { S.thump(t, { f0: 90, f1: 34, dur: 0.3, gain: 0.4 }); S.burst(t, { dur: 0.02, f: 1800, q: 1, gain: 0.14 }); S.scrape(t, { dur: 0.1, f0: 2600, f1: 900, q: 2, gain: 0.1, flutter: 60 }); },
  saiDrop(S, t, o = {}) { const k = o.low ? 0.55 : 1; S.tone(t, 0.14, { type: 'sine', f0: 900 * k, f1: 1900 * k, gain: 0.09, attack: 0.002 }); S.tone(t + 0.1, 0.5, { type: 'sine', f0: 1400 * k, f1: 1380 * k, gain: 0.03, attack: 0.01 }); if (o.low) S.noise(t, 0.4, { filter: 'lowpass', f0: 1400, f1: 300, gain: 0.16, attack: 0.01 }); },
  saiStill(S, t, o = {}) { const d = o.dur || 3; S.tone(t, d, { type: 'sine', f0: 110, f1: 110, gain: 0.07, attack: 0.6 }); S.tone(t, d, { type: 'sine', f0: 329, f1: 332, gain: 0.02, attack: 1 }); },
  saiLeap(S, t, o = {}) { S.noise(t, 0.5, { filter: 'bandpass', f0: 900, f1: 3000, q: 0.7, gain: 0.26, attack: 0.02 }); S.swish(t, { dur: 0.36, f0: 300, fp: 1900 + 200 * (o.i || 0), f1: 500, q: 0.8, gain: 0.26, peak: 0.5 }); },
  saiWax(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 784, f1: 1046, gain: 0.03, attack: 0.5 }); S.tone(t + 0.6, 0.8, { type: 'sine', f0: 2093, f1: 2093, gain: 0.02, attack: 0.01 }); },
  saiCome(S, t) { for (const f of [131, 196, 294]) S.tone(t, 3.4, { type: 'sine', f0: f, f1: f, gain: 0.05, attack: 1.4 }); S.noise(t, 3, { filter: 'bandpass', f0: 500, f1: 900, q: 1.2, gain: 0.03, attack: 1.5 }); },
});
