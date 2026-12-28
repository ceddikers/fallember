'use strict';
// THE CHAMPION (area 6 act 2, secret boss; docs/plan/81 section 7.2, 84 and 85). What her cuts do to the place, and what they sound like. Names of its own start with chm.
//
// One clean white line to each cut, and nothing else in the air. But the line doesn't stop at whoever she's hitting: it runs right across the picture, and what's on one side of it slides along and comes back.
// Between the two halves it's another time of day (js/fields-lastbeach.js has the four of them): she gets younger as the day runs backward.
//   CHM_DAY[age]  dusk at ninety-one, late afternoon at sixty, noon at thirty-five, first thing in the morning at nineteen. chmDays(F): can this fight's place do that at all
//   chmSlice(E, N, o)  the picture cut along a line: E [[x, y] ...] from the side she cuts from, N which way that half goes
// Blocked clean, the line bends off the sword that stopped it and goes and cuts the sky instead.

const CHM_DAY = ['lastbeach', 'lastbeachgold', 'lastbeachnoon', 'lastbeachmorn'], chmDays = F => !!F && F.chmF0 != null, chmGapOf = n => ['lastbeachgold', 'lastbeachnoon', 'lastbeachlate', 'lastbeachgold'][clamp(Math.round(n), 0, 3)];          // (whichever of them stands out most against the one it's in)
a6Need('champion', CHM_DAY.concat(['lastbeachlate', 'lastbeachnight']));          // (whether or not they've loaded yet: it's asked again before the fight)
// what the sand's like, at each of them: dark to light. And the line it leaves on the ground
const CHM_WET = [['#120c28', '#3a2a50', '#7c5870', '#c08c84', '#ffd8b4'], ['#2c1c2c', '#6c4438', '#b07c50', '#e8bc78', '#fff0c0'], ['#24407c', '#5c7cac', '#a8bccc', '#e8e0c8', '#ffffff'], ['#28506c', '#5c8c94', '#a8b8a8', '#f0d8b4', '#fffcec']], CHM_GR = [['#0e0a24', '#a07488', '#ffd0ac'], ['#2a1a2c', '#a87850', '#fff0c0'], ['#1c3470', '#b8c4d0', '#ffffff'], ['#24506c', '#a4a898', '#fff8e4']], CHM_LT = [[255, 170, 146], [255, 214, 140], [214, 234, 255], [255, 232, 196]];
const chmDayAt = F => { const f = Stage.field, i = CHM_DAY.indexOf(f); return i >= 0 ? i : f === 'lastbeachnight' ? 0 : 0; };

// ================================================================ SOUNDS
Object.assign(SOUNDS, {
  // it comes up off her knees: steel, and cloth
  chmLift(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.22, f0: 500 * k, fp: 1500 * k, f1: 700, q: 0.8, gain: 0.07 * g, peak: 0.5 }); S.ring(t + 0.03, { f: 1180 * k, dur: 0.7, gain: 0.02 * g, parts: [1, 2.76, 5.4], attack: 0.05, air: 0.2, vary: 0 }); },
  // the swing. k: how quick
  chmCut(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.2 / k, f0: 420 * k, fp: 3600 * k, f1: 900, q: 1.1, gain: 0.36 * g, peak: 0.7 }); S.noise(t + 0.02, 0.16 / k, { filter: 'highpass', f0: 3000, f1: 7600, q: 0.6, gain: 0.06 * g, attack: 0.03 }); if (k < 0.9) S.thump(t + 0.06, { f0: 110, f1: 44, dur: 0.2, gain: 0.26 * g }); },
  // the line, going right across. One note, very high, and it hangs on
  chmLine(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.1, f0: 5200, fp: 9400, f1: 6800, q: 2.4, gain: 0.12 * g, peak: 0.3 }); S.ring(t + 0.01, { f: 3136 * k, dur: o.L || 0.9, gain: 0.045 * g, parts: [1, 2.004, 3.01], attack: 0.004, air: 0.3, vary: 0 }); S.ring(t + 0.02, { f: 2352 * k, dur: (o.L || 0.9) * 0.7, gain: 0.022 * g, parts: [1, 2.7], attack: 0.01, air: 0.2, vary: 0 }); },
  // one half of the picture going along the other
  chmPart(S, t, o = {}) { const g = o.g || 1, k = o.k || 1, L = o.L || 0.3; S.scrape(t, { dur: L, f0: 1500 * k, f1: 620 * k, gain: 0.1 * g, flutter: 0.2, peak: 0.25 }); S.noise(t, L * 1.3, { filter: 'lowpass', f0: 760 * k, f1: 120, q: 0.7, gain: 0.34 * g, attack: 0.012 }); S.thump(t, { f0: 96 * k, f1: 32, dur: 0.34, gain: 0.46 * g }); },
  chmShut(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 150, f1: 70, dur: 0.1, gain: 0.2 * g }); S.burst(t, { dur: 0.016, f: 2100, q: 2, gain: 0.12 * g }); },
  // off somebody's guard, and up into the sky
  chmOff(S, t, o = {}) { const g = o.g || 1; S.ring(t, { f: 2093, dur: 1.1, gain: 0.07 * g, parts: [1, 2.76, 5.4], attack: 0.002, air: 0.3, vary: 0 }); S.swish(t + 0.02, { dur: 0.3, f0: 1400, fp: 6200, f1: 9000, q: 1.2, gain: 0.14 * g, peak: 0.4 }); },
  // two fingers
  chmTing(S, t, o = {}) { const g = o.g || 1; S.ring(t, { f: 2637, dur: 0.9, gain: 0.07 * g, parts: [1, 2.76, 5.4, 8.9], attack: 0.002, air: 0.2, vary: 0 }); S.burst(t, { dur: 0.01, f: 5200, q: 3, gain: 0.18 * g }); S.swish(t + 0.03, { dur: 0.16, f0: 2200, fp: 5200, f1: 2600, q: 1.4, gain: 0.08 * g, peak: 0.4 }); },
  // bare feet on wet sand
  chmStep(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 66, dur: 0.07, gain: 0.12 * g }); S.noise(t + 0.004, 0.07, { filter: 'bandpass', f0: 1100 * k, f1: 520, q: 0.8, gain: 0.07 * g, attack: 0.006 }); },
  chmSand(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.5; S.noise(t, L, { filter: 'bandpass', f0: 2400, f1: 500, q: 0.6, gain: 0.22 * g, attack: 0.012 }); S.debris(t + 0.05, Math.round(12 * L), L, 900, 2600, 0.05 * g); },
  chmThud(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 84, f1: 26, dur: 0.5, gain: 0.7 * g }); S.noise(t, 0.3, { filter: 'lowpass', f0: 520, f1: 90, q: 0.7, gain: 0.34 * g, attack: 0.004 }); },
  // up it goes, over and over, and into her hand (or the sand)
  chmToss(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.16, f0: 500, fp: 1700, f1: 900, q: 0.9, gain: 0.18 * g, peak: 0.4 }); S.ring(t + 0.02, { f: 1320, dur: 0.5, gain: 0.03 * g, parts: [1, 2.76], attack: 0.01, vary: 0 }); },
  chmWhir(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.6, n = o.n || 3; for (let i = 0; i < n; i++) S.swish(t + L * (i + 0.2) / n, { dur: Math.min(0.2, L / n * 0.9), f0: 700, fp: 1900 + 200 * i, f1: 700, q: 1.2, gain: 0.12 * g, peak: 0.5 }); },
  chmCatch(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.02, f: 1300, q: 1.6, gain: 0.3 * g }); S.thump(t, { f0: 190, f1: 90, dur: 0.08, gain: 0.22 * g }); S.ring(t + 0.005, { f: 1568, dur: 0.5, gain: 0.03 * g, parts: [1, 2.76], attack: 0.003, vary: 0 }); },
  chmStick(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 140, f1: 46, dur: 0.2, gain: 0.42 * g }); S.noise(t, 0.16, { filter: 'bandpass', f0: 1800, f1: 600, q: 0.7, gain: 0.2 * g, attack: 0.004 }); for (let i = 0; i < 4; i++) S.ring(t + 0.03 + i * 0.07, { f: 392 - i * 7, dur: 0.26, gain: 0.05 * g * (1 - i * 0.2), parts: [1, 2.76, 5.4], attack: 0.004, vary: 0 }); },
  chmPull(S, t, o = {}) { const g = o.g || 1; S.scrape(t, { dur: 0.2, f0: 700, f1: 2300, gain: 0.12 * g, flutter: 0.3, peak: 0.6 }); S.ring(t + 0.16, { f: 1480, dur: 0.9, gain: 0.05 * g, parts: [1, 2.76, 5.4], attack: 0.01, air: 0.2, vary: 0 }); },
  // a kitchen chair: going over, and being sat on
  chmChairDown(S, t, o = {}) { const g = o.g || 1; for (const [d, f, k] of [[0, 260, 1], [0.05, 420, 0.6], [0.17, 300, 0.5], [0.25, 360, 0.3], [0.33, 300, 0.18]]) { S.thump(t + d, { f0: f, f1: f * 0.5, dur: 0.07, gain: 0.4 * g * k }); S.burst(t + d, { dur: 0.02, f: f * 4, q: 3, gain: 0.3 * g * k }); } S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, q: 0.7, gain: 0.16 * g, attack: 0.004 }); },
  chmSit(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 170, f1: 90, dur: 0.09, gain: 0.16 * g }); for (let i = 0; i < 3; i++) S.pluck(t + 0.03 + 0.05 * i, { f: 190 + 34 * i, dur: 0.06, gain: 0.05 * g }); },
  // another time of day coming in: a rush, and everything that lives in it
  chmDayIn(S, t, o = {}) { const g = o.g || 1, L = o.L || 1.2; S.noise(t, L, { filter: 'bandpass', f0: 300, f1: 3800, q: 0.5, gain: 0.3 * g, attack: L * 0.3 }); S.thump(t, { f0: 70, f1: 24, dur: 0.9, gain: 0.7 * g }); [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => S.ring(t + 0.05 + 0.07 * i, { f: f * (o.k || 1), dur: 1.8, gain: 0.04 * g, parts: [1, 2, 3.01], attack: 0.12, air: 0.4, vary: 0 })); },
  // she breathes out, and it goes quiet
  chmBreath(S, t, o = {}) { const g = o.g || 1, L = o.L || 1.1; S.noise(t, L, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.9, gain: 0.12 * g, attack: L * 0.25 }); },
});
rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('champion'); });

// ================================================================ THE PICTURE, CUT ALONG A LINE
const chmLn = (g, x0, y0, x1, y1, k0, k1, w, c, gone = 0, sd = 0) => { g.fillStyle = c; const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))); for (let i = Math.floor(k0 * n); i < k1 * n; i++) { const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n)); if (x < -10 || y < -10 || x > AW + 10 || y > AH + 10) continue; if (gone && hash2(i / 9 | 0, 3, sd) < gone) continue; g.fillRect(x, y, w, w); } };
// E: a line of points right across the picture and out of it. at: where along it she hit them (from there it runs both ways)
function chmHair(g, E, run, w, T, gone, sd, dx = 0, dy = 0) { const M = Math.min(1, 0.02 + run * 1.1); for (let i = 1; i < E.length; i++) { const A = E[i - 1], B = E[i], fst = i === 1, k0 = fst ? 1 - M : 0, k1 = fst ? 1 : M; chmLn(g, A[0] + dx, A[1] + dy + w, B[0] + dx, B[1] + dy + w, k0, k1, 1, T[0], gone, sd); chmLn(g, A[0] + dx, A[1] + dy, B[0] + dx, B[1] + dy, k0, k1, w, T[3], gone, sd); } }
// that side of it, taken off and put down again a bit further on
function chmPiece(C, E, N, dx, dy, o) {
  const g = C.g, M = 1500, far = E.concat(E.slice().reverse().map(p => [p[0] + N[0] * M, p[1] + N[1] * M])), p = a6Pad(C, 's'); a6In(C, far, h => { if (!(o.id && a6Field(C, o.id))) a6All(C, o.T[0]); }); g.save(); g.translate(Math.round(dx * 2) / 2, Math.round(dy * 2) / 2); a6In(C, far, h => { h.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); if (o.sh) { h.globalAlpha = o.sh; a6All(C, o.T[0]); h.globalAlpha = 1; } }); g.restore();
  for (let i = 1; i < E.length; i++) { const A = E[i - 1], B = E[i]; chmLn(g, A[0] + dx, A[1] + dy, B[0] + dx, B[1] + dy, 0, 1, 1, o.T[3]); chmLn(g, A[0], A[1], B[0], B[1], 0, 1, 1, o.T[2]); }
}
// how far apart they are, s seconds after they start: quickly, a moment, and back
const chmOpen = (e, s) => (s <= 0 ? 0 : s < e.op ? 1 - Math.pow(1 - s / e.op, 3) : s < e.op + e.hd ? 1 : s < e.op + e.hd + e.sh ? 1 - smooth((s - e.op - e.hd) / e.sh) : 0);
// o: t0, go (how long the line's there first), n how far apart, d how far along, op hd sh how long each part takes, w how thick, id what's in between, T its colors, of: the blow (blocked: o.E2, o.N2 instead)
function chmSlice(E, N, o) {
  const F = View.F, e = Object.assign({ go: 0.05, n: 6, d: 9, op: 0.07, hd: 0.12, sh: 0.3, w: 1, T: CHM_TT[0], sd: 3, run: 0.05 }, o, { E, N }), end = e.go + e.op + e.hd + e.sh; if (!F.chmSl) F.chmSl = []; F.chmSl.push(e); if (F.chmSl.length > 24) F.chmSl.shift(); const still = chmStill();
  a6Pic(e.t0, 30, 'all', (C, s) => {
    const go = e.goAt != null ? e.goAt - e.t0 : e.go, z = go + end - e.go; if (s > z + 0.22) { e.dead = true; return; } const off = e.of && rfeOut(e.of), L = off && e.E2 ? e.E2 : E, n = off && e.N2 ? e.N2 : N, k = still ? 0 : chmOpen(e, s - go) * (off ? e.off ?? 0.7 : 1); if (k > 0.01) { const u = [L[L.length - 1][0] - L[L.length - 2][0], L[L.length - 1][1] - L[L.length - 2][1]], l = Math.hypot(u[0], u[1]) || 1; chmPiece(C, L, n, (u[0] / l * e.d + n[0] * e.n) * k, (u[1] / l * e.d + n[1] * e.n) * k, { id: e.id, T: e.T, sh: 0.1 * k }); return; }
    const late = clamp((s - (still ? 0.24 : z)) / 0.2, 0, 1); if (late < 1) chmHair(C.g, L, s / e.run, late > 0.3 ? 1 : e.w, e.T, late, e.sd);
  }, { z: 3 + (F.chmSl.length % 20) * 0.01 }); return e;
}
// the line one cut makes. x, y where it goes through them, dg which way (0: flat), s: 1 she's on their right. steep: it comes down from above. Gives back the line, which half goes, and the same two for when it's blocked
function chmLineOf(x, y, dg, s, steep, down) {
  const M = 1100, c = Math.cos(dg * D2R), n = Math.sin(dg * D2R); if (steep) { const E = [[x - c * M, y - n * M], [x, y], [x + c * M, y + n * M]], N = [-s * n, s * c]; return { E, N, E2: [E[0], E[1], [x - s * M * 0.97, y - M * 0.2]], N2: [-s * 0.6, -0.8] }; }
  const E = [[x + s * c * M, y + s * n * M], [x, y], [x - s * c * M, y - s * n * M]], N = down ? [-n, c] : [n, -c]; return { E, N, E2: [E[0], E[1], [x - s * M * 0.62, y - M * 0.78]], N2: [s * 0.3, -0.95] };
}

// ================================================================ WHERE IT WENT THROUGH THEM: a long thin gap that opens and shuts
FX_KINDS.chmMark = (q, e, u, dt) => { if (e.of && rfeOut(e.of)) return; const k = dt < 0.03 ? dt / 0.03 : dt < 0.07 ? 1 : Math.pow(1 - clamp((dt - 0.07) / (e.life - 0.07), 0, 1), 1.8), c = Math.cos(e.a * D2R), s = Math.sin(e.a * D2R), R = e.R * (0.6 + 0.4 * Math.min(1, dt / 0.04)), P = []; for (let i = 0; i <= 28; i++) { const z = i / 28 * 2 - 1, w = e.w * k * Math.pow(1 - z * z, 1.6); P.push([e.x + c * R * z + s * w / 2, e.y + s * R * z - c * w / 2, w, -s, c]); } chmArc(q, P, e.T); };
const chmMark = (x, y, a, t0, o = {}) => Fx.kind('chmMark', Object.assign({ x, y, a, R: 58, w: 7, t0, life: 0.24, T: CHM_TT[0] }, o));

// ================================================================ THE SAND
// dead straight, and it stays there a while
const chmGroove = (x0, x1, y0, y1, t0, life, w, n, run = 0.16) => { const F = View.F, d = Math.sign(x1 - x0), T = Math.abs(x1 - x0), G = CHM_GR[n]; if (T < 4) return; sfkStand(t0, life, -6e4, (q, s) => { if (View.F !== F) return; const L = T * Math.min(1, s / run), left = clamp((life - s) / 1.2, 0, 1); for (let i = 0; i < L; i++) { const k = i / T; if (left < 1 && hash2(i >> 1, 2, 97) > left) continue; const X = Math.round(x0 + d * i), W = Math.max(1, Math.round(w * (1 - 0.7 * k) * Math.min(1, left * 1.6))), Y = Math.round(lerp(y0, y1, k)); q.fillStyle = G[0]; q.fillRect(X, Y, 1, W); q.fillStyle = G[1]; q.fillRect(X, Y - 1, 1, 1); if (w > 1.5 && hash2(i >> 2, 4, 93) > 0.4) { q.fillStyle = G[2]; q.fillRect(X, Y + W, 1, 1); } } }); };
// and what goes up along it. h: how high
function chmWall(x0, x1, y0, y1, t0, h, n, o = {}) {
  const L = Math.abs(x1 - x0), d = Math.sign(x1 - x0), m = Math.max(3, Math.round(L / (o.gap || 15))), sd = o.seed || 3, r = (i, k) => hash2(i, k, 4300 + sd), B = [], G = [], run = o.run || 0.16; for (let i = 0; i < m; i++) { const k = (i + 0.4) / m, f = (o.grow ? 0.5 + 0.7 * k : 1 - 0.5 * k); B.push([x0 + d * L * k, lerp(y0, y1, k), { w: (8 + 6 * r(i, 1)) * (o.w || 1), h: h * (0.7 + 0.6 * r(i, 2)) * f, lean: d * (4 + 9 * r(i, 3)), at: run * k, life: (o.life || 0.5) + 0.16 * r(i, 4) }]); G.push([x0 + d * L * k + 4, lerp(y0, y1, k), { w: (7 + 5 * r(i, 5)) * (o.w || 1), h: h * 0.42 * (0.6 + 0.7 * r(i, 6)) * f, lean: d * (4 + 8 * r(i, 7)), at: run * k + 0.02, life: (o.life || 0.5) * 0.86 }]); }
  const put = (Q, dy) => { const by = {}; for (const [x, y, j] of Q) { const z = Math.round((y + dy) / 6) * 6; (by[z] = by[z] || []).push(Object.assign({ x }, j)); } for (const z in by) ygtJets(by[z], +z, t0, +z - (dy < 0 ? 0.6 : -3), { T: CHM_WET[n], seed: sd }); }; put(B, -2); if (!o.back) put(G, 4);
}

// ================================================================ ONE CUT LANDING
const CHM_SL = [{ go: 0.34, n: 4, d: 11, op: 0.26, hd: 0.14, sh: 0.5, w: 1, run: 0.12 }, { go: 0.05, n: 9, d: 13, op: 0.07, hd: 0.15, sh: 0.36, w: 2, run: 0.05 }, { go: 0.2, n: 8, d: 12, op: 0.06, hd: 0.16, sh: 0.34, w: 1, run: 0.04 }, { go: 0.04, n: 4, d: 8, op: 0.05, hd: 0.05, sh: 0.18, w: 1, run: 0.04 }];
const CHM_AT_Y = { door: 27, hay: 8, well: 26, needle: 27, home: 27 };
function chmLand(V, a, b, X, C, n, t) {
  const F = V.F, g = b.tgt, id = C ? C.id : 'door', s = b.def.sfS ? -1 : 1, dy = n, T = CHM_TT[n], out = rfeOut(b), up = CHM_AT_Y[id] || 26, i = b.def.chI || 0, h = hash2(i + 1, Math.floor(a.t0 * 7), 71) - 0.5, x = g.x + s * 3, y = g.y - up + (b.def.chN ? (b.def.chN - 1) * 7 + 3 : 0), S = CHM_SL[n], cl = b.grade === 'clean', heavy = n === 1;
  const steep = id === 'well' || id === 'home', dg = id === 'well' ? (s > 0 ? 100 : 80) + 6 * h : id === 'home' ? (s > 0 ? 124 : 56) + 8 * h : id === 'needle' ? 4 * h + (b.def.chN || 0) * 3 : (b.def.chD < 0 ? 4 : -4) * s + 6 * h, L = chmLineOf(x, y, dg, s, steep, id === 'hay' && !(b.def.chD < 0));
  const turn = b.def.chTo != null && chmDays(F) && typeof chmPour === 'function', o = { t0: t, T, id: chmDays(F) ? chmGapOf(n) : null, of: b, sd: i + 3 + Math.floor(a.t0) % 40 }; if (turn) chmPour(L, t, CHM_DAY[b.def.chTo], { n, of: b }); if (n === 2) { const B = a.blows, z = B[B.length - 1]; o.goAt = z.L + 0.16 + 0.05 * i; } if (id === 'needle') { o.d = 0; o.n = n === 1 ? 5 : 3; } if (!turn) chmSlice(L.E, L.N, Object.assign({}, S, L, o));
  X.play('chmLine', t, { g: n === 0 ? 0.7 : 1, k: [1, 0.75, 1, 1.19][n] * (1 + 0.06 * i), L: n === 0 ? 1.4 : 0.8 }); if (n !== 2 || b.i === a.blows.length - 1) X.play('chmPart', (n === 2 ? o.goAt : t + S.go), { g: [0.5, 1.1, 1, 0.5][n], k: [1.2, 0.7, 1, 1.4][n], L: S.op + S.hd + 0.1 }); if (out) X.play('chmOff', t, { g: 0.7 });
  X.shake(t, [4, 12, 7, 6][n] * (out ? 0.7 : 1), [0.16, 0.34, 0.2, 0.18][n]); X.light(x, y, [70, 130, 100, 90][n], t, 0.4, 0.26, CHM_LT[n]); V.punch = { t0: t, amp: (heavy ? 0.06 : 0.035) * (cl ? 0.6 : 1), x, y };
  chmMark(x - s * 6, y, dg, t - 0.005, { of: b, T, R: [50, 74, 62, 56][n], w: [4, 12, 7, 7][n] * (id === 'needle' ? 0.6 : 1), life: [0.3, 0.3, 0.22, 0.2][n] });
  // and on the ground, in the same line
  const gy = g.y + 3; if (id === 'well') { chmGroove(g.x + s * 50, g.x - s * [330, 230, 170, 120][n], gy, gy + 2, t, [4.5, 4, 3, 2.4][n], [1, 5, 2, 2][n], n, [0.5, 0.2, 0.14, 0.12][n]); if (n) chmWall(g.x + s * 24, g.x - s * [0, 190, 110, 90][n], gy, gy + 2, t, [0, 46, 32, 34][n], n, { seed: 5, run: 0.18, w: heavy ? 1.5 : 1 }); else chmWall(g.x + s * 10, g.x - s * 260, gy, gy + 2, t + 0.1, 8, n, { seed: 5, run: 0.6, w: 0.6, gap: 22, back: true }); X.play('chmSand', t, { g: [0.4, 1.3, 0.8, 0.7][n], L: heavy ? 0.8 : 0.5 }); if (heavy) X.play('chmThud', t); }
  else if (id === 'hay') { const d = b.def.chD < 0 ? 1 : -1; chmGroove(g.x - d * 64, g.x + d * [130, 120, 100, 90][n], gy, gy - 1, t - 0.03, [4, 3.4, 2.6, 2.2][n], [1, 3, 1, 1][n], n, 0.12); if (n) chmWall(g.x - d * 40, g.x + d * 96, gy, gy - 1, t - 0.02, [0, 32, 18, 18][n], n, { seed: 7 + i, run: 0.14, life: 0.4, grow: true }); X.play('chmSand', t, { g: [0.3, 0.9, 0.5, 0.5][n], L: 0.4 }); }
  else if (heavy) { chmGroove(g.x + s * 40, g.x - s * 150, gy, gy, t, 3, 2, n, 0.12); chmWall(g.x - s * 6, g.x - s * 110, gy, gy, t, 30, n, { seed: 9 + i, run: 0.12, life: 0.44, grow: true }); X.play('chmSand', t, { g: 0.8, L: 0.4 }); }
  else if (id === 'door') chmGroove(g.x + s * 30, g.x - s * [220, 0, 110, 90][n], gy, gy, t + (n ? 0 : 0.1), 2.6, 1, n, n ? 0.1 : 0.4);
}

// ================================================================ AS IT'S PLAYED
const chmBlowAge = (a, b) => (b.def.chA != null ? b.def.chA : a.sf && a.sf.age != null ? a.sf.age : 0);
function chmPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, F = V.F, J = S && S.kd, B = a.blows, { T0, play, at } = X; if (!J) return; const seen = (n, s, f) => { const K = a.chSeen || (a.chSeen = {}); if (ygtT(a, t) >= s && !K[n]) { K[n] = 1; f(t); } }, h0 = X.hit; Object.assign(X, { seen, hit: (i, f) => { if (B[i] && t < B[i].L - 0.002) return; h0(i, f); } });
  // her feet
  const n0 = S.age || 0; (S.P || []).forEach((e, i) => { if (e[3] === 'step' && e[0] > 0) seen('st' + i, e[0] - 0.02, T => play('chmStep', T, { g: [0.5, 1, 0.5, 0.6][n0], k: [1.3, 0.8, 1.1, 1.2][n0] })); });
  if (J.come && n0 === 0) at('lf', T0 + 0.3, T => { play('chmLift', T, { g: 1 }); play('chmSit', T + 0.04, { g: 0.5 }); });
  for (const e of S.sw || []) if (e[1] === 'f') { seen('fl' + e[0], e[0], T => { play('chmToss', T); play('chmWhir', T + 0.06, { L: e[2].to - e[0], n: Math.max(2, Math.abs(e[2].n || 2)) }); }); seen('ct' + e[0], e[2].to, T => { if (e[2].at) { play('chmStick', T); ygtCrown(e[2].at[0], e[2].at[1], T, 0.6, { seed: 3, T: CHM_WET[chmDayAt(F)] }); X.shake(T, 5, 0.18); } else play('chmCatch', T); }); }
  if (typeof chm2Play === 'function' && chm2Play(V, a, t, X)) return;
  B.forEach((b, i) => { const n = chmBlowAge(a, b), C = J.cuts[b.def.chC], sw = CHM_SW[n]; X.pre(i, sw + 0.05, 'sw', (q, T) => play('chmCut', T, { g: [0.7, 1.25, 1, 0.9][n], k: [0.85, 0.72, 1.2, 1.35][n] })); if (X.live(i)) at('ln' + i, b.L, T => chmLand(V, a, b, X, C, n, T)); if (n === 1 && chmTell(B, i)) at('sy' + i, b.L + 0.34, T => chmSpeak(V, a, b, T)); });
}

// ---------------------------------------------------------------- sixty, telling you what you did wrong. From when you really pressed
const CHM_SAYS = { clean: ['Good.', 'Better.', 'There it is.', 'Again.'], early: ['Too early.', 'Wait for it.', 'You jumped.', "I hadn't started."], late: ['Late.', 'You were thinking.', "You're watching my hands.", 'Sooner.'], none: ['Hands up.', 'Are you awake?', "What's that sword for?", 'Block it!'] };
const chmTell = (B, i) => i === B.length - 1 || B[i + 1].L - B[i].L > 0.95, chmWas = b => (!b.grade || b.key == null ? 'none' : b.grade === 'clean' ? 'clean' : (b.d || 0) < 0 ? 'early' : 'late');
function chmSpeak(V, a, b, T) { const u = a.actor, F = V.F, k = chmWas(b), M = F.chmSd || (F.chmSd = {}), L = CHM_SAYS[k].filter(s => s !== M[k]); if (typeof rv2Say !== 'function' || F.over || u.down) return; const s = L[Math.floor(hash2(Math.floor(T * 13), 5, 73) * L.length)]; M[k] = s; rv2Say(V, u, s, T, 0.95, { color: '#ffe8b0' }); }

// ================================================================ BETWEEN TURNS
// two fingers, and it goes past her
function chmTurned(V, u, t) {
  const v = V.of(u); if (!v) return; Sfx.play('chmTing', 0); const d = chmDirOf(v), x = v.x + d * 25, y = v.y - 48, T = CHM_TT[chmDayAt(V.F)]; Fx.kind('chmMark', { x: x + d * 22, y: y - 34, a: d > 0 ? -58 : -122, R: 46, w: 5, t0: t, life: 0.26, T }); a6Toss(x, y, t, 7, [T[0], T[1], T[2], T[3], '#ffffff'], { a: d > 0 ? -40 : -140, fan: 70, sp: 150, g: 260, life: 0.4, w: 3, seed: 3, y: v.y + 1 }); V.num(u, null, 0, 'TURNED ASIDE', 'bad', t + 0.12);
}
{
  const o0 = View.on; View.on = function (e) { const r = o0.apply(this, arguments); if (!e.type || !e.type.startsWith('chm')) return r; const t = e.t != null ? e.t : this.F.t; if (e.type === 'chmTurn' && e.unit) chmTurned(this, e.unit, t); if (typeof chm2On === 'function') chm2On(this, this.F, e, t); return r; }; for (const k in o0) View.on[k] = o0[k];
  // the light, and which time of day it is. It's dusk when she's ninety-one, and nothing's changed yet
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); if (F && F.chm) { F.chmF0 = CHM_DAY.includes(Stage.field) || Stage.field === 'lastbeachlate' ? Stage.field : null; if (F.chmF0 && F.chm.age && Stage.cache[CHM_DAY[F.chm.age]]) Stage.use(CHM_DAY[F.chm.age]); } return r; }; for (const k in rs0) View.reset[k] = rs0[k];
}

// ================================================================ THE CAMERA: her, whoever it's being done to, and the rest of you
// everybody who's on the beach, standing or not: the picture stays where it is when somebody goes down
const chmStage = F => F.units.filter(u => u.side === 'hero' && !u.off), chmFloor = H => Math.max(336, ...H.map(h => h.y + 20));
function chmCam(V, a, t, c) {
  if (typeof chm2Cam === 'function') { const r = chm2Cam(V, a, t, c); if (r !== undefined) return r; } const J = a.sf && a.sf.kd, H = chmStage(V.F); if (!J || !J.cuts || !J.cuts.length || !H.length) return null; const x = J.cuts.map(q => q.X), x0 = Math.min(...H.map(h => h.x), ...x) - 58, x1 = Math.max(...H.map(h => h.x + 40), ...x) + 74, y1 = chmFloor(H), top = J.cuts.some(q => q.id === 'well') ? 124 : 102, hi = Math.min(...J.cuts.map(q => q.g.y)), z = clamp(Math.min(AW / (x1 - x0), 298 / Math.max(80, y1 - (hi + 2 - top))), 1, 1.5);
  return sfkFrame(V, a, t, c, x0, x1, { z, y: y1, up: 180 / z, ease: 4, from: J.come ? Math.max(0, J.come[1] - 0.5) : 0.2 });
}
ART.champion.actFx = chmPlay; ART.champion.cineCam = chmCam;
