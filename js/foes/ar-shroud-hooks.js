'use strict';
// THE SHROUDED MAN, AND THE NIGHT in the rest of the game (docs/plan/88, 6.2): the line under each new move's name, the shape that's left where a hit lands, what it all sounds like, the icon for the giant's sword, and what you'd say after losing.
// His old moves have theirs already (js/foetells.js, js/foes/shroud-fx.js), and nothing of those changes here. Loads after ar-shroud-big.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arShroud = 'He';
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arShroud');
// ---------------------------------------------------------------- what's left where it lands
// a slit cut in the air, and the night behind it. R how long, a which way
FX_KINDS.nigSlit = (q, e, u, dt, t) => FX_KINDS.shrGash(q, { x: e.x, y: e.y, an: e.dir < 0 ? Math.PI - (e.a || 0) : e.a || 0, L: e.R, w: e.w || e.R * 0.115, n: 0, big: e.R > 60, seed: e.seed }, u, dt, t);
// night with the light still in it, for what's thrown about in the hits (the sky itself's too dark down here on the floor)
let NIG_INK = null; const nigInk = () => { if (NIG_INK) return NIG_INK; const c = document.createElement('canvas'), q = c.getContext('2d'), K = ['#5478d0', '#3f60ba', '#2f4a9c', '#22367e', '#18275e', '#101a44']; c.width = 656; c.height = 112; for (let y = 0; y < 112; y++) for (let x = 0; x < 656; x++) { q.fillStyle = hash2(x, y, 9487) > 0.985 ? '#ffffff' : K[clamp(Math.floor((y - 30) / 58 * 6 + (bayer(x, y) - 0.5) * 1.3), 0, 5)]; q.fillRect(x, y, 1, 1); } return (NIG_INK = c); };
// a star with four long arms, made of night (or of cracked stone): behind whoever it hit
FX_KINDS.nigShard = (q, e, u, dt) => {
  const C = nigInk(), g = easeOut(clamp(dt / 0.07, 0, 1)), out = smooth(clamp((u - 0.35) / 0.65, 0, 1)), n = e.stone ? 9 : 4, P = []; q.imageSmoothingEnabled = false;
  for (let i = 0; i < n * 2; i++) { const h = hash2(i, 3, e.seed), an = (e.a || 0) + i * Math.PI / n, r = i & 1 ? e.R * (e.stone ? 0.34 + 0.12 * h : 0.2) * (1 - out) : e.R * (e.stone ? 0.6 + 0.42 * h : i % 4 ? 0.72 : 1) * g * (1 - 0.35 * out); P.push([e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.92]); }
  if (e.stone) { q.fillStyle = '#1c2236'; const L = P.map(p => p); for (let i = 0; i < L.length; i++) nigLn(q, L[i], L[(i + 1) % L.length], i & 1 ? '#7f89ac' : '#454e70', 2); for (let i = 0; i < n; i++) nigLn(q, [lerp(e.x, L[i * 2][0], 0.3), lerp(e.y, L[i * 2][1], 0.3)], L[i * 2], '#0c0f1a', 1); return; }
  nigPoly(q, C, P, { dy: Math.round(222 - e.y) }); for (let i = 0; i < P.length; i++) nigLn(q, P[i], P[(i + 1) % P.length], SHX[u < 0.2 ? 0 : i & 1 ? 2 : 1], u < 0.3 ? 2 : 1);
};
// night, thrown up off the floor all round somebody: eleven tongues of it, leaning outwards, and they fall over
FX_KINDS.nigSpill = (q, e, u, dt) => {
  const C = nigInk(), y0 = e.y + 14; q.imageSmoothingEnabled = false;
  for (const [i, k] of [[5, 0], [4, 0], [6, 0], [3, 0], [7, 0], [2, 1], [8, 1], [1, 1], [9, 1], [0, 1], [10, 1]]) {
    const h = n => hash2(i, n, e.seed), t = i / 10 * 2 - 1, z = clamp((dt - 0.015 * Math.abs(t) * 3) / (0.36 + 0.12 * h(1)), 0, 1), g = Math.sin(Math.PI * Math.pow(z, 0.55)); if (g <= 0.03) continue; const bx = e.x + t * e.R * (0.72 + 0.3 * z), by = y0 - 9 * Math.sqrt(1 - t * t) * (k ? -0.3 : 1), H = e.R * (0.62 + 0.5 * h(2)) * (1.05 - 0.45 * Math.abs(t)) * g, tx = bx + t * e.R * (0.24 + 0.5 * z), ty = by - H, w = 7 + 4 * h(3), L = [], R = [];
    for (let j = 0; j <= 6; j++) { const v = j / 6, x = lerp(bx, tx, v * v), y = lerp(by, ty, 1 - (1 - v) * (1 - v)), W = w * (1 - Math.pow(v, 1.6)); L.push([x - W, y]); R.push([x + W, y]); } nigPoly(q, C, L.concat(R.slice().reverse()), { dy: Math.round(214 - by) }); const lit = t < 0 ? L : R, dark = t < 0 ? R : L; for (let j = 0; j < 6; j++) { nigLn(q, dark[j], dark[j + 1], '#1a2452', 1); nigLn(q, lit[j], lit[j + 1], j > 3 ? SHX[0] : j > 1 ? '#b8ccff' : '#7c9ad8', 1); } q.fillStyle = SHX[0]; q.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); if (h(5) > 0.4) q.fillRect(Math.round(tx + t * 7), Math.round(ty - 5 + 30 * z * z), 2, 2);
  }
};
for (const k of ['nigSlit', 'nigShard', 'nigSpill']) FX_FLOOR.add(k);
if (typeof sfkHook === 'function') {
  const slit = (R, a, o) => ['nigSlit', Object.assign({ R, a, life: R > 60 ? 0.6 : 0.44 }, o)];
  sfkHook('arShroud', {
    tones: ['#0a0a1e', '#1f2c62', '#7a3c68', '#ff9fb4', '#fff0e4'], drops: [], note: 'I shut the last piece with Sophie, and she had nothing left.',
    tells: { nigFirst: "Next time he won't miss", nigLate: 'The sword lands a moment after his arm', nigSteps: 'The pieces come back as he drops', nigHands: 'It never lands from the side it starts', nigLadle: 'It pours the night out over {T}', nigRally: 'It keeps coming back while you block it', nigCut: 'The giant cuts all of you at once', nigUp: 'Rocks hit you on the way up', nigFall: 'The last cut comes as you hit the ground' },
    shapes: {
      nigLate: [slit(44, 0.55), slit(62, -0.62)], nigSteps: slit(74, 0.82, { w: 8 }), nigHands: [slit(42, 0.4), slit(62, -0.46)], nigLadle: ['nigSpill', { R: 38, life: 0.56 }],
      nigRally: (V, o) => o.put('nigShard', { R: 50 + 5 * o.i, a: 0.62 + 0.12 * o.i, life: 0.46 }), nigCut: slit(84, 0.52, { w: 9, life: 0.7 }), nigUp: ['nigShard', { R: 40, stone: true, life: 0.4 }],
      nigFall: [slit(76, 0.62, { w: 8 }), slit(76, -0.62, { w: 8 }), slit(76, 0.1, { w: 8 }), slit(88, 0.16, { w: 10, life: 0.7 })],
    },
    snd: { nigLate: ['nigHit', 'nigHitBig'], nigSteps: 'nigHitBig', nigHands: ['nigHit', 'nigHitBig'], nigLadle: 'nigSplash', nigRally: 'nigStarHit', nigCut: 'nigHitBig', nigUp: 'nigRockHit', nigFall: 'nigHitBig' },
    hits: { nigLate: 2, nigSteps: 1, nigHands: 2, nigLadle: 1, nigRally: '1-5', nigCut: 1, nigUp: 3, nigFall: 4 }, rhythm: {},
  });
}
// the giant's sword, with a star in it
if (typeof STATUS_ART !== 'undefined') STATUS_ART.nigNight = { pal: { a: '#fff4e0', b: '#ff9fb4', c: '#7ea0f0', d: '#33478f' }, rows: ['.....bb', '....bcb', '...bab.', '..bcdb.', '.bab...', 'bdb....', '.b.....'] };
// ================================================================ what it all sounds like. The night's low and long, the sword's glass and thin
{
  const PENT = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], GL = [1, 2.01, 3.4], crack = (S, t, L, g, f = 3600) => L.forEach((d, i) => S.burst(t + d, { dur: 0.03, f: f - 340 * i, q: 1.5, gain: g * (1 - 0.1 * i) })), low = (S, t, L, dur, g, at) => L.forEach((f, i) => S.tone(t, dur, { type: i ? 'triangle' : 'sine', f0: f, f1: f * 1.004, gain: g * (i ? 0.45 : 1), attack: at }));
  Object.assign(SOUNDS, {
    nigLamp(S, t, o = {}) { const f = PENT[Math.min(9, Math.round((o.i || 0) * 9 / Math.max(1, (o.max || 10) - 1)))]; S.ring(t, { f, dur: 0.8, gain: 0.105, parts: GL }); S.burst(t, { dur: 0.014, f: 3400, q: 1.4, gain: 0.2 }); },
    nigArm(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 1300, f1: 260, q: 0.8, gain: 0.34, peak: 0.5 }); },
    nigStep(S, t, o = {}) { const i = o.i || 0; S.ring(t, { f: PENT[2 + i], dur: 0.55, gain: 0.085, parts: GL }); S.thump(t, { f0: 210, f1: 80, dur: 0.12, gain: 0.26 }); S.burst(t, { dur: 0.02, f: 2600, q: 1.2, gain: 0.2 }); },
    nigSwap(S, t) { for (let i = 0; i < 5; i++) S.burst(t + 0.012 * i, { dur: 0.016, f: 2400 + 420 * i, q: 2.2, gain: 0.5 }); S.swish(t, { dur: 0.13, f0: 700, fp: 3200, f1: 900, q: 1, gain: 0.2, peak: 0.5 }); },
    nigStar(S, t, o = {}) { const i = o.i || 0; S.swish(t, { dur: 0.2, f0: 5200, fp: 3600, f1: 1500, q: 1.2, gain: 0.1, peak: 0.15 }); S.ring(t, { f: PENT[4 + i], dur: 1.1, gain: 0.085, parts: [1, 2.76] }); S.burst(t, { dur: 0.014, f: 4200, q: 1.4, gain: 0.18 }); },
    nigFillS(S, t, o = {}) { const d = o.dur || 0.5; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 1900, q: 1.4, gain: 0.16, attack: d * 0.7 }); S.tone(t, d, { type: 'sine', f0: 196, f1: 392, gain: 0.05, attack: d * 0.6 }); },
    nigPour(S, t) { S.noise(t, 0.62, { filter: 'lowpass', f0: 1800, f1: 420, gain: 0.3, attack: 0.18 }); S.swish(t, { dur: 0.56, f0: 1500, fp: 700, f1: 240, q: 0.7, gain: 0.26, peak: 0.6 }); },
    nigSplash(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.4, gain: 0.5 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 2600, f1: 300, gain: 0.4, attack: 0.006 }); S.burst(t, { dur: 0.05, f: 900, q: 0.9, gain: 0.45 }); S.ring(t + 0.03, { f: 1319, dur: 0.5, gain: 0.03, parts: GL }); },
    nigSplitS(S, t) { S.burst(t, { dur: 0.03, f: 5200, q: 1, gain: 0.42 }); S.swish(t, { dur: 0.24, f0: 5200, fp: 2200, f1: 300, q: 0.7, gain: 0.34, peak: 0.12 }); S.thump(t + 0.05, { f0: 98, f1: 24, dur: 1, gain: 0.56 }); S.noise(t + 0.04, 1.1, { filter: 'lowpass', f0: 900, f1: 90, gain: 0.34, attack: 0.02 }); crack(S, t + 0.08, [0, 0.07, 0.17, 0.3, 0.46], 0.3, 2600); },
    nigDig(S, t) { S.thump(t, { f0: 120, f1: 28, dur: 0.6, gain: 0.55 }); S.burst(t, { dur: 0.05, f: 1300, q: 0.9, gain: 0.5 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1200, f1: 140, gain: 0.32, attack: 0.008 }); crack(S, t + 0.03, [0, 0.05, 0.12], 0.34, 2400); },
    nigTear(S, t) { S.noise(t, 1.5, { filter: 'lowpass', f0: 160, f1: 620, gain: 0.42, attack: 0.5 }); S.thump(t + 0.5, { f0: 76, f1: 24, dur: 1.1, gain: 0.46 }); crack(S, t + 0.06, [0, 0.13, 0.24, 0.33, 0.4, 0.46, 0.52, 0.57], 0.34, 2700); S.tone(t, 1.4, { type: 'sawtooth', f0: 41, f1: 58, gain: 0.05, attack: 0.6 }); },
    nigRockIn(S, t) { S.swish(t, { dur: 0.52, f0: 160, fp: 760, f1: 420, q: 0.8, gain: 0.34, peak: 0.88 }); },
    nigRockHit(S, t) { S.thump(t, { f0: 150, f1: 38, dur: 0.36, gain: 0.52 }); S.burst(t, { dur: 0.05, f: 1050, q: 0.8, gain: 0.6 }); S.noise(t, 0.34, { filter: 'lowpass', f0: 2200, f1: 260, gain: 0.36, attack: 0.004 }); crack(S, t + 0.04, [0, 0.05, 0.13, 0.22], 0.26, 2500); },
    nigRise(S, t) { low(S, t, [55, 82.4, 110, 164.8], 2.1, 0.13, 0.5); S.noise(t, 1.5, { filter: 'bandpass', f0: 260, f1: 900, q: 0.8, gain: 0.12, attack: 0.8 }); S.ring(t + 0.35, { f: 880, dur: 1.8, gain: 0.04, parts: [1, 1.5, 2.01] }); },
    nigBat(S, t, o = {}) { const i = o.i || 0; S.burst(t, { dur: 0.026, f: 2200 + 240 * i, q: 1.1, gain: 0.5 }); S.ring(t, { f: PENT[3 + i], dur: 0.6, gain: 0.12, parts: GL }); S.thump(t, { f0: i & 1 ? 120 : 190, f1: i & 1 ? 36 : 70, dur: i & 1 ? 0.36 : 0.16, gain: i & 1 ? 0.44 : 0.3 }); S.swish(t, { dur: 0.3, f0: 900, fp: 2600, f1: 700, q: 1, gain: 0.16, peak: 0.3 }); },
    nigStarHit(S, t) { S.burst(t, { dur: 0.04, f: 3000, q: 1, gain: 0.44 }); S.thump(t, { f0: 180, f1: 56, dur: 0.2, gain: 0.42 }); S.ring(t, { f: 1175, dur: 0.6, gain: 0.07, parts: [1, 2.4, 3.9] }); S.noise(t, 0.26, { filter: 'highpass', f0: 3200, f1: 5200, gain: 0.12, attack: 0.004 }); },
    nigPast(S, t) { S.swish(t, { dur: 0.7, f0: 700, fp: 3600, f1: 4800, q: 1, gain: 0.22, peak: 0.35 }); PENT.slice(4, 9).forEach((f, i) => S.ring(t + 0.06 * i, { f, dur: 0.6, gain: 0.045 - 0.006 * i, parts: GL })); },
    nigArmUp(S, t, o = {}) { const d = o.dur || 1.2; S.noise(t, d, { filter: 'bandpass', f0: 130, f1: 420, q: 0.8, gain: 0.26, attack: d * 0.6 }); S.tone(t, d, { type: 'sine', f0: 49, f1: 65, gain: 0.12, attack: d * 0.5 }); },
    nigArmDown(S, t, o = {}) { const d = o.dur || 1.35; S.noise(t, d, { filter: 'bandpass', f0: 180, f1: 1500, q: 0.8, gain: 0.4, attack: d * 0.96 }); S.noise(t, d, { filter: 'lowpass', f0: 90, f1: 420, gain: 0.34, attack: d * 0.94 }); S.tone(t, d, { type: 'sine', f0: 73, f1: 46, gain: 0.12, attack: d * 0.7 }); },
    nigGreatHit(S, t) { S.thump(t, { f0: 92, f1: 22, dur: 1.2, gain: 0.6 }); S.noise(t, 1.1, { filter: 'lowpass', f0: 1500, f1: 80, gain: 0.42, attack: 0.006 }); S.burst(t, { dur: 0.06, f: 900, q: 0.8, gain: 0.5 }); crack(S, t + 0.05, [0, 0.08, 0.2, 0.36, 0.55], 0.26, 2300); },
    nigHit(S, t) { S.burst(t, { dur: 0.034, f: 3900, q: 1, gain: 0.4 }); S.thump(t, { f0: 185, f1: 62, dur: 0.18, gain: 0.4 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 3000, f1: 900, q: 0.8, gain: 0.26, attack: 0.003 }); S.ring(t, { f: 988, dur: 0.4, gain: 0.03, parts: GL }); },
    nigHitBig(S, t) { S.burst(t, { dur: 0.044, f: 3300, q: 0.9, gain: 0.5 }); S.thump(t, { f0: 150, f1: 40, dur: 0.38, gain: 0.54 }); S.noise(t, 0.34, { filter: 'bandpass', f0: 2600, f1: 500, q: 0.7, gain: 0.34, attack: 0.003 }); S.ring(t, { f: 740, dur: 0.7, gain: 0.04, parts: GL }); },
    nigStall(S, t) { for (let i = 0; i < 12; i++) S.burst(t + 0.05 * i + 0.02 * hash2(i, 1, 3), { dur: 0.012, f: 2600 + 1800 * hash2(i, 2, 3), q: 2, gain: 0.2 * (1 - i / 14) }); S.thump(t, { f0: 110, f1: 40, dur: 0.3, gain: 0.4 }); S.thump(t + 0.55, { f0: 96, f1: 34, dur: 0.34, gain: 0.44 }); S.tone(t, 1, { type: 'triangle', f0: 220, f1: 147, gain: 0.05, attack: 0.05 }); },
    nigGo(S, t) { S.thump(t, { f0: 84, f1: 20, dur: 1.2, gain: 0.55 }); S.swish(t, { dur: 0.9, f0: 300, fp: 2400, f1: 700, q: 0.7, gain: 0.42, peak: 0.34 }); S.noise(t, 1, { filter: 'lowpass', f0: 1500, f1: 300, gain: 0.28, attack: 0.1 }); },
    nigAir(S, t, o = {}) { const d = o.dur || 8; S.noise(t, d, { filter: 'bandpass', f0: 380, f1: 1150, q: 0.6, gain: 0.17, attack: 0.6 }); S.noise(t, d, { filter: 'lowpass', f0: 150, f1: 330, gain: 0.2, attack: d * 0.8 }); },
    nigWindS(S, t, o = {}) { const d = o.dur || 1.1; [0, 0.3, 0.55, 0.75].forEach((k, i) => S.swish(t + k * d, { dur: 0.34 - 0.04 * i, f0: 300 + 160 * i, fp: 1500 + 700 * i, f1: 500, q: 1, gain: 0.24, peak: 0.6, pan: i & 1 ? 0.5 : -0.5 })); low(S, t, [65.4, 98], d, 0.12, d * 0.8); S.ring(t + d, { f: 784, dur: 0.9, gain: 0.07, parts: GL }); },
    nigAirCut(S, t, o = {}) { S.swish(t, { dur: 0.3, f0: 500, fp: 3000 + 300 * (o.i || 0), f1: 380, q: 0.7, gain: 0.42, peak: 0.4 }); },
    nigLong(S, t, o = {}) { low(S, t, [49, 73.4, 98], o.dur || 2, 0.12, 1.2); },
    nigHigh(S, t, o = {}) { const d = o.dur || 1.8; S.tone(t, d, { type: 'sine', f0: 1760, f1: 1762, gain: 0.05, attack: 0.3 }); S.tone(t, d, { type: 'sine', f0: 2637, f1: 2640, gain: 0.016, attack: 0.8 }); },
    nigLand(S, t) { S.burst(t, { dur: 0.08, f: 1500, q: 0.7, gain: 0.5 }); S.thump(t, { f0: 88, f1: 18, dur: 1.9, gain: 0.52 }); S.thump(t + 0.12, { f0: 60, f1: 20, dur: 1.6, gain: 0.3 }); S.noise(t, 2.6, { filter: 'lowpass', f0: 2200, f1: 70, gain: 0.4, attack: 0.008 }); crack(S, t + 0.12, [0, 0.09, 0.2, 0.34, 0.5, 0.72], 0.26, 2200); },
    nigBits(S, t, o = {}) { const i = o.i || 0; crack(S, t, [0, 0.06, 0.15], 0.2 - 0.03 * i, 1900 - 200 * i); S.thump(t, { f0: 130, f1: 50, dur: 0.16, gain: 0.24 - 0.04 * i }); },
    nigWind(S, t, o = {}) { S.noise(t, o.dur || 3, { filter: 'bandpass', f0: 320, f1: 520, q: 0.9, gain: 0.12, attack: 1.2 }); },
    nigKnee(S, t) { S.thump(t, { f0: 130, f1: 40, dur: 0.3, gain: 0.44 }); S.burst(t + 0.05, { dur: 0.03, f: 2400, q: 1.2, gain: 0.3 }); S.ring(t + 0.05, { f: 659, dur: 1.2, gain: 0.05, parts: [1, 2.76, 5.4] }); },
  });
}
