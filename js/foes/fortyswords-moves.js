'use strict';
// THE FORTY SWORDS (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with fty.
//
// A traveler. Every time they got this far they stuck their sword in the hill and went home. There are forty, and they're all still there.
//
// THE RULE: WHICH SWORD THEY GO FOR SAYS WHAT'S COMING. Each has its own place on the hill (FTY_AT) and its own rhythm. Block the last hit of one clean and it breaks (u.ftyGone):
// they can't use that one again in this fight, and it knocks them off balance (FTY_STAG). u.ftyN: how many are left. The First One can't be broken: they never swing it hard enough.
//
//   ftyWide    The Wide One     dragged through the grass, once round, and down                                       1 heavy
//   ftyThin    The Thin One     three quick thrusts                                                                   3
//   ftyHook    The Hooked One   it goes round you and pulls, and there's a guard with teeth waiting                    2
//   ftyBroke   The Broken One   they swing it as if all of it were still there. That goes by you. What's left doesn't  1, late
//   ftyPair    The Pair         two cuts, over your head, and two from behind                                         4
//   ftyLong    The Long One     longer than they are, three times round                                               3, wild
//   ftyFirst   The First One    a child's, made of wood. They look at it afterward                                    1, light
//   ftyAll     ALL FORTY        (on the second or third turn) a hand on the ground, and every one of them comes up    5, wild, and 1 on everybody
// After that one the swords are all standing round you (u.ftyAway), and whichever one they want comes to their hand.
const FTY_LOW = 0.6, FTY_N = 40, FTY_STAG = 15, ftyIs = u => !!u && u.kind === 'fortyswords';
// where each stands, counted from their own place: across, down
const FTY_AT = { wide: [62, -14], thin: [-60, -30], hook: [38, 22], broke: [-36, 24], pair: [12, -38], long: [100, 2], first: [-54, 42], home: [-20, 2] };
const FTY_KIND = { ftyWide: 'wide', ftyThin: 'thin', ftyHook: 'hook', ftyBroke: 'broke', ftyPair: 'pair', ftyLong: 'long', ftyFirst: 'first' };
const FTY_BT = {
  // how far they run with it
  ftyWide: [0.62, 0.96, 1.3],
  // how long before the first, and between them
  ftyThin: [[0.16, 0.34, 0.34], [0.4, 0.26, 0.52], [0.06, 0.58, 0.26]],
  // before it goes round you, and how long they pull
  ftyHook: [[0.2, 0.7], [0.5, 0.48], [0.06, 1.02]],
  // before the swing that isn't one, and how much later the real one is
  ftyBroke: [[0.2, 0.5], [0.44, 0.36], [0.06, 0.74]],
  // before the first, the second, how long they're in the air, the last
  ftyPair: [[0.14, 0.23, 0.84, 0.23], [0.38, 0.32, 0.7, 0.18], [0.04, 0.18, 1.02, 0.32]],
  ftyLong: [[0.3, 0.72, 0.72], [0.54, 0.54, 0.98], [0.14, 1.02, 0.54]],
  ftyFirst: [0.2, 0.6],
  // before the first line, between them, and how long they're up there
  ftyAll: [[0, 0.62, 0.62, 0.62, 0.62, 0.1], [0.24, 0.5, 0.5, 0.96, 0.5, 0.42], [0, 0.82, 0.48, 0.48, 0.86, 0.24]],
};
const ftyB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def)), ftySf = (a, o) => Object.assign({ home: { at: 0.6, dur: 0.54, hop: 14, back: true } }, o);
// what comes after the last hit is hung on the last hit
function ftyAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// they go and get it. gr: a hand's on it. up: it's out of the ground. rd: it's in their hand and they've turned round. two: how they hold it
function ftyTake(F, a, K, k) {
  const u = a.actor, A = FTY_AT[k], h = k === 'wide' || k === 'long' ? '3' : k === 'first' || k === 'broke' ? '1' : k === 'pair' ? '4' : '2';
  if (u.ftyAway) { K.push([0.22, 'cA', 0.2], [0.52, 'cA', 0], [0.62, 'cB', 0.09, 'in']); return { sd: k, call: true, gr: 0.56, up: 0.56, rd: 0.78, X: u.x, Y: 0, P: [[0, u.x, 0], [0.78, u.x, 0]], fl: [[0, 1]] }; }
  const r = A[0] > 0, X = u.x + A[0] + (r ? -15 : 15), Y = A[1] + 1, gr = 0.2 + Math.hypot(A[0], A[1]) / 260, up = gr + 0.36, rd = up + 0.24;
  K.push([gr * 0.5, 'wA', gr * 0.4], [gr, 'g' + h, gr * 0.44], [up - 0.1, 'h' + h, 0.24], [up, 'u' + h, 0.09, 'in'], [up + 0.08, 'u' + h, 0]);
  return { sd: k, call: false, gr, up, rd, X, Y, P: [[0, u.x, 0], [gr - 0.03, X, Y, 'walk'], [up + 0.02, X, Y]], fl: r ? [[0, 0], [up + 0.1, 1]] : [[0, 1]] };
}
// legs: one, then the other, from here to there
const ftyRun = (K, s0, s1, A, B, step) => { const n = Math.max(1, Math.round((s1 - s0) / step)); for (let i = 1; i <= n; i++) K.push([s0 + (s1 - s0) * i / n, i & 1 ? B : A, (s1 - s0) / n * 0.96]); };

// THE WIDE ONE. As big as they are. They run with it behind them, and the point cuts a line in the grass
function ftyWidePlan(F, a) {
  const g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'wide'), s0 = M.rd + 0.14, w = jgBeat(F, a, FTY_BT.ftyWide), T = s0 + w + 0.34, X = g.x + 62;
  K.push([s0, 'dA', 0.2]); ftyRun(K, s0, T - 0.36, 'dA', 'dB', 0.17); K.push([T - 0.14, 'wU', 0.2, 'out'], [T - 0.1, 'wU', 0], [T, 'wD', 0.09, 'in'], [T + 0.12, 'wE', 0.1, 'out'], [T + 0.56, 'wE', 0], [T + 0.84, 'to', 0.24, 'out'], [T + 1.2, 'idle', 0.3]);
  sfkSet(F, a, K, [ftyB(a, T, g, { str: 1.78, wt: 20, fty: 'wide', ftyZ: 1 })], ftySf(a, Object.assign(M, { m: 'wide', g, W: [g], T: [T], rel: T + 0.88, run: [s0, T - 0.34], P: M.P.concat([[s0, M.X - 4, M.Y], [T - 0.34, X + 34, gy, 'in'], [T - 0.1, X + 10, gy, 'out', 0, 16], [T, X, gy, 'in'], [T + 0.6, X + 2, gy]]), home: { at: 0.72, dur: 0.56, hop: 18, back: true } }))); ftyAfter(a, 1.5);
}
// THE THIN ONE. All of them behind one point
function ftyThinPlan(F, a) {
  const g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'thin'), B = jgBeat(F, a, FTY_BT.ftyThin), s0 = M.rd, T0 = s0 + 0.62 + B[0], T1 = T0 + B[1], T2 = T1 + B[2], X = g.x + 77, P = [[s0 + 0.06, M.X, M.Y], [s0 + 0.46, X + 18, gy, 'out', 0, 10]];
  K.push([s0, 'tG', 0.14], [s0 + 0.2, 'tH', 0.18], [s0 + 0.46, 'tG', 0.22]); for (const t of [T0, T1, T2]) { K.push([t - 0.09, 'tB', Math.min(0.2, 0.14)], [t - 0.06, 'tB', 0], [t, 'tL', 0.055, 'in'], [t + 0.05, 'tL', 0], [t + 0.14, 'tG', 0.09]); P.push([t - 0.08, X + 19, gy], [t, X, gy, 'in'], [t + 0.05, X, gy], [t + 0.15, X + 16, gy, 'out']); }
  K.push([T2 + 0.2, 'tL', 0.06], [T2 + 0.5, 'tF', 0.2, 'out'], [T2 + 0.74, 'tF', 0], [T2 + 0.96, 'to', 0.2, 'out'], [T2 + 1.3, 'idle', 0.28]);
  sfkSet(F, a, K, [T0, T1, T2].map((t, i) => ftyB(a, t, g, Object.assign({ str: [0.56, 0.56, 0.72][i], wt: [6, 6, 9][i], fty: 'thin', ftyI: i }, i === 2 ? { ftyZ: 1 } : null))), ftySf(a, Object.assign(M, { m: 'thin', g, W: [g], T: [T0, T1, T2], rel: T2 + 1.0, P: M.P.concat(P) }))); ftyAfter(a, 1.55);
}
// THE HOOKED ONE. Low, from the side, a long way round. Once it's behind you they lean back
function ftyHookPlan(F, a) {
  const g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'hook'), B = jgBeat(F, a, FTY_BT.ftyHook), s0 = M.rd, T0 = s0 + 0.66 + B[0], T1 = T0 + B[1], X = g.x + 64;
  K.push([s0, 'hU', 0.16]); ftyRun(K, s0, T0 - 0.28, 'hU', 'hV', 0.2); K.push([T0 - 0.12, 'hW', 0.15], [T0 - 0.09, 'hW', 0], [T0, 'hS', 0.085, 'in'], [T0 + 0.1, 'hP', 0.1, 'out'], [T1 - 0.2, 'hQ', Math.max(0.1, T1 - T0 - 0.3)], [T1 - 0.1, 'hR', 0.09], [T1, 'hK', 0.085, 'in'], [T1 + 0.4, 'hK', 0], [T1 + 0.74, 'to', 0.24, 'out'], [T1 + 1.1, 'idle', 0.3]);
  sfkSet(F, a, K, [ftyB(a, T0, g, { str: 0.72, wt: 8, fty: 'hook', ftyI: 0 }), ftyB(a, T1, g, { str: 1.08, wt: 14, fty: 'guard', ftyI: 1, ftyZ: 1 })], ftySf(a, Object.assign(M, { m: 'hook', g, W: [g], T: [T0, T1], rel: T1 + 0.78, pull: 30, P: M.P.concat([[s0, M.X, M.Y], [T0 - 0.1, X + 16, gy, 'out'], [T0, X, gy, 'in'], [T0 + 0.12, X + 3, gy], [T1 - 0.1, X + 14, gy], [T1, g.x + 72, gy, 'in'], [T1 + 0.5, g.x + 72, gy]]) }))); ftyAfter(a, 1.35);
}
// THE BROKEN ONE. go: they swing the part that isn't there any more
function ftyBrokePlan(F, a) {
  const g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'broke'), B = jgBeat(F, a, FTY_BT.ftyBroke), s0 = M.rd, go = s0 + 0.62 + B[0], T = go + B[1], X = g.x + 78;
  K.push([s0, 'bU', 0.16]); ftyRun(K, s0, go - 0.2, 'bU', 'bV', 0.18); K.push([go - 0.07, 'bW', 0.13], [go, 'bS', 0.07, 'in'], [go + 0.12, 'bT', 0.11, 'out'], [T - 0.09, 'bR', Math.max(0.1, T - go - 0.24)], [T, 'bH', 0.08, 'in'], [T + 0.44, 'bH', 0], [T + 0.76, 'to', 0.22, 'out'], [T + 1.12, 'idle', 0.3]);
  sfkSet(F, a, K, [ftyB(a, T, g, { str: 1.62, wt: 17, fty: 'broke', ftyZ: 1 })], ftySf(a, Object.assign(M, { m: 'broke', g, W: [g], go, T: [T], rel: T + 0.8, P: M.P.concat([[s0, M.X, M.Y], [go - 0.06, X + 12, gy, 'out'], [go, X, gy, 'in'], [go + 0.14, X - 2, gy], [T - 0.08, g.x + 56, gy], [T, g.x + 43, gy, 'in'], [T + 0.5, g.x + 44, gy]]) }))); ftyAfter(a, 1.4);
}
// THE PAIR. ov: they're over your head. They come down facing the other way
function ftyPairPlan(F, a) {
  const g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'pair'), B = jgBeat(F, a, FTY_BT.ftyPair), s0 = M.rd, T0 = s0 + 0.58 + B[0], T1 = T0 + B[1], T2 = T1 + B[2], T3 = T2 + B[3], j0 = T1 + 0.16, j1 = T2 - 0.13, X = g.x + 45;
  K.push([s0, 'pU', 0.14]); ftyRun(K, s0, T0 - 0.2, 'pU', 'pV', 0.17); K.push([T0 - 0.09, 'pW', 0.1], [T0, 'pA', 0.07, 'in'], [T1 - 0.07, 'pX', Math.max(0.05, B[1] - 0.1)], [T1, 'pB', 0.065, 'in'], [j0 - 0.02, 'pJ', 0.12], [j0 + 0.14, 'pF', 0.13], [j1 - 0.16, 'pF', 0], [j1, 'pW', 0.14], [T2 - 0.06, 'pW', 0], [T2, 'pA', 0.055, 'in'], [T3 - 0.06, 'pX', Math.max(0.05, B[3] - 0.09)], [T3, 'pB', 0.055, 'in'], [T3 + 0.42, 'pB', 0], [T3 + 0.74, 'to', 0.22, 'out'], [T3 + 1.1, 'idle', 0.3]);
  sfkSet(F, a, K, [T0, T1, T2, T3].map((t, i) => ftyB(a, t, g, Object.assign({ str: [0.4, 0.44, 0.44, 0.58][i], wt: [5, 6, 6, 9][i], fty: 'pair', ftyI: i }, i === 3 ? { ftyZ: 1 } : null))), ftySf(a, Object.assign(M, { m: 'pair', g, W: [g], T: [T0, T1, T2, T3], rel: T3 + 0.78, ov: [j0, j1], fl: M.fl.concat([[(j0 + j1) / 2, 0]]), P: M.P.concat([[s0, M.X, M.Y], [T0 - 0.09, X + 14, gy, 'out'], [T0, X, gy, 'in'], [T1 - 0.07, X + 4, gy], [T1, X - 2, gy, 'in'], [j0, X, gy], [j1, g.x - 48, gy, 'lin', 0, 92], [T2 - 0.05, g.x - 50, gy], [T2, g.x - 43, gy, 'in'], [T3 - 0.06, g.x - 46, gy], [T3, g.x - 41, gy, 'in'], [T3 + 0.4, g.x - 41, gy]]), home: { at: 0.6, dur: 0.6, hop: 60, back: true } }))); ftyAfter(a, 1.45);
}
// THE LONG ONE. They're still a long way off when it gets there. From the right, from the left, and over the top
function ftyLongPlan(F, a) {
  const K = [], M = ftyTake(F, a, K, 'long'), W = jgWho(F, a, 3), B = jgBeat(F, a, FTY_BT.ftyLong), s0 = M.rd + 0.06, T0 = s0 + 0.66 + B[0], T = [T0, T0 + B[1], T0 + B[1] + B[2]], P = [[s0, M.X, M.Y]], D = [96, 96, 88];
  K.push([s0, 'l1', 0.2]); ftyRun(K, s0, T0 - 0.24, 'l1', 'l0', 0.22); T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g), x = g.x + D[i]; K.push([t - 0.11, 'l' + (i * 2 + 1), Math.max(0.1, i ? B[i] - 0.34 : 0.13)], [t - 0.08, 'l' + (i * 2 + 1), 0], [t, 'l' + (i * 2 + 2), 0.085, 'in'], [t + 0.12, 'k' + (i + 1), 0.1, 'out']); if (i) P.push([T[i - 1] + 0.16, P[P.length - 1][1], P[P.length - 1][2]]); P.push([t - 0.1, x + 14, gy, 'out'], [t, x, gy, 'in'], [t + 0.12, x - 3, gy, 'out']); });
  K.push([T[2] + 0.5, 'k3', 0], [T[2] + 0.82, 'to', 0.24, 'out'], [T[2] + 1.2, 'idle', 0.3]);
  sfkSet(F, a, K, T.map((t, i) => ftyB(a, t, W[i], Object.assign({ str: [0.66, 0.66, 0.84][i], wt: [9, 9, 13][i], fty: 'long', ftyI: i }, i === 2 ? { ftyZ: 1 } : null))), ftySf(a, Object.assign(M, { m: 'long', W, T, rel: T[2] + 0.86, P: M.P.concat(P), home: { at: 0.68, dur: 0.56, hop: 16, back: true } }))); ftyAfter(a, 1.5);
}
// THE FIRST ONE. They walk up to you with it. It's the same cut anybody learns first. Then they look at it, and take it back to where it was
function ftyFirstPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g), K = [], M = ftyTake(F, a, K, 'first'), w = jgBeat(F, a, FTY_BT.ftyFirst), s0 = M.rd, T = s0 + 0.86 + w, X = g.x + 47, bk = T + 1.06, pt = bk + 0.86, A = FTY_AT.first, P = [[s0, M.X, M.Y], [T - 0.34, X + 14, gy, 'walk'], [T - 0.08, X + 9, gy], [T, X, gy, 'in'], [T + 0.3, X + 1, gy], [T + 0.7, X + 10, gy]];
  K.push([s0, 'fG', 0.2]); ftyRun(K, s0, T - 0.36, 'fG', 'fH', 0.24); K.push([T - 0.12, 'fU', 0.22], [T - 0.08, 'fU', 0], [T, 'fD', 0.09, 'in'], [T + 0.22, 'fD', 0], [T + 0.52, 'fL', 0.28], [bk, 'fL', 0]);
  if (M.call) K.push([bk + 0.16, 'to', 0.16, 'out'], [bk + 0.5, 'idle', 0.28]); else { P.push([bk, X + 10, gy], [pt - 0.1, u.x + A[0] + 15, A[1] + 1, 'walk'], [pt + 0.3, u.x + A[0] + 15, A[1] + 1]); K.push([bk + 0.1, 'fG', 0.1]); ftyRun(K, bk, pt - 0.1, 'fG', 'fH', 0.2); K.push([pt, 'h1', 0.13], [pt + 0.2, 'g1', 0.12], [pt + 0.3, 'g1', 0], [pt + 0.66, 'idle', 0.3]); }
  const z = (M.call ? bk + 0.2 : pt + 0.28) - T; sfkSet(F, a, K, [ftyB(a, T, g, { str: 0.42, wt: 4, big: false, fty: 'first' })], ftySf(a, Object.assign(M, { m: 'first', g, W: [g], T: [T], rel: M.call ? bk + 0.18 : pt + 0.04, put: !M.call, bk, past: true, P: M.P.concat(P), home: M.call ? { at: z, dur: 0.5, hop: 14, back: true } : { at: z, dur: 0.36, steps: 2 } }))); ftyAfter(a, z + (M.call ? 0.7 : 0.6));
}
// ALL FORTY. kn: a hand flat on the hill. sh: they start to shake. ri: they're out. tu: the points come round. st: a foot on one of them, and that sends the rest of its line. top: as high as it goes, c1 c2: one in each hand. dv: down. TF: there. aw: they leave those two as well
function ftyAllPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, FTY_BT.ftyAll), W = jgWho(F, a, 5), R = sfkRow(F), kn = 0.42, sh = 0.72, ri = 1.16, tu = 2.2, T0 = 3.24 + B[0], T = [T0]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  const st = T.map(t => t - 0.42), top = T[4] + 0.36, c1 = top + 0.2, c2 = top + 0.52, dv = top + 0.98 + B[5], TF = dv + 0.34, UP = [34, 57, 79, 97, 111], AX = [-8, -66, -14, -72, -26], cx = R.cx + 14, cy = R.cy - u.y + 4, K = [], P = [[0, u.x, 0], [st[0] - 0.24, u.x, 0]];
  K.push([kn, 'kA', 0.34], [sh, 'kA', 0], [ri, 'kB', 0.3, 'io'], [ri + 0.5, 'kC', 0.42], [tu, 'kC', 0], [tu + 0.2, 'kD', 0.16, 'in'], [st[0] - 0.24, 'kD', 0]);
  st.forEach((t, i) => { P.push([t, u.x + AX[i], 0, i ? 'out' : 'out', UP[i], i ? 10 : 18], [t + 0.1, u.x + AX[i] + (i & 1 ? 4 : -4), 0, 'io', UP[i] - 5]); K.push([t - 0.03, 's' + (i & 1 ? 'B' : 'A'), 0.16], [t + 0.1, 's' + (i & 1 ? 'D' : 'C'), 0.08, 'in']); });
  P.push([top, u.x - 62, 0, 'out', 128], [dv - 0.08, u.x - 66, 0, 'io', 131], [dv, u.x - 64, 0, 'io', 132], [TF, cx, cy, 'in', 0], [TF + 1.1, cx, cy]);
  K.push([top - 0.1, 'xJ', 0.2], [c1, 'x1', 0.14, 'in'], [c2, 'x2', 0.18, 'in'], [dv - 0.2, 'x2', 0], [dv - 0.02, 'x3', 0.17], [dv + 0.12, 'x4', 0.1], [TF - 0.05, 'x4', 0], [TF, 'x5', 0.05, 'in'], [TF + 0.62, 'x5', 0], [TF + 1.02, 'x6', 0.34], [TF + 1.26, 'to', 0.2], [TF + 1.5, 'cA', 0.2], [TF + 1.92, 'cA', 0], [TF + 2.2, 'idle', 0.24]);
  sfkSet(F, a, K, T.map((t, i) => ftyB(a, t, W[i], { str: 0.42, wt: 7, fty: 'line', ftyI: i })).concat(rfeAll(F, a, TF, { str: 0.96, wt: 20, fty: 'fall', ftyI: 5 })), { m: 'all', fin: true, W, T: T.concat([TF]), kn, sh, ri, tu, st, UP, AX, top, c1, c2, dv, TF, aw: TF + 0.64, hm: [TF + 1.42, TF + 1.94], cx, cy, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, at: R.H.map(h => [h.x, h.y]), P, fl: [[0, 1]], home: { at: 1.24, dur: 0.6, hop: 34, back: true } });
  for (const b of a.blows) b.sfkFor = null; ftyAfter(a, 2.3);
}
const ftyM = (name, plan, o) => Object.assign({ name, who: 'fortyswords', ranged: true, delay: 1, camTall: 112, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), FTY_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  ftyWide: ftyM('The Wide One', ftyWidePlan), ftyThin: ftyM('The Thin One', ftyThinPlan), ftyHook: ftyM('The Hooked One', ftyHookPlan), ftyBroke: ftyM('The Broken One', ftyBrokePlan), ftyPair: ftyM('The Pair', ftyPairPlan), ftyLong: ftyM('The Long One', ftyLongPlan, FTY_ROW),
  ftyFirst: ftyM('The First One', ftyFirstPlan, { delay: 0.9, end: 2.3 }), ftyAll: ftyM('ALL FORTY', ftyAllPlan, Object.assign({ delay: 1.2, end: 2.6 }, FTY_ROW)),
});
KITS.fortyswords = { name: 'The Forty Swords', art: 'fortyswords', hp: 1700, stats: { str: 74, mag: 28, def: 22, res: 16, spd: 40, eva: 4 }, stagger: 56, weak: ['storm'], resist: ['wind'], pickY: 56, moves: ['ftyWide', 'ftyThin', 'ftyHook', 'ftyBroke', 'ftyPair', 'ftyLong', 'ftyFirst', 'ftyAll'],
  ai: (F, u) => { const m = u.mem, G = u.ftyGone || {}, w = (id, k) => [id, G[FTY_KIND[id]] ? 0 : k], n = F.living('hero').length; if (!m.ftyA && (u.hp <= u.hpMax * FTY_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.ftyA = 1; return sfkSay(u, 'ftyAll'); }
    const L = [w('ftyWide', 1.1), w('ftyThin', 1), w('ftyHook', 1), w('ftyBroke', 1), w('ftyPair', 1.1), w('ftyLong', n > 1 ? 1.15 : 0.7), ['ftyFirst', m.n ? 0.4 : 0], ['ftyAll', m.ftyA && sfkAgo(u, 'ftyAll') > 4 ? 0.9 : 0]]; return L.some(q => q[1] > 0) ? sfkPick(F, u, L) : sfkSay(u, 'ftyFirst'); } };

// ---------------------------------------------------------------- it breaks
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (ftyIs(u)) { u.ftyN = FTY_N; u.ftyGone = {}; u.ftyAway = false; } return F; };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (!o || (type !== 'land' && type !== 'actEnd')) return r; const a = o.act, u = a && a.actor; if (!ftyIs(u) || !a.sf || !a.sf.m) return r; const S = a.sf;
    if (type === 'land') { if (o.blow && o.blow.def && o.blow.def.ftyZ && o.grade === 'clean' && o.blow.key !== 'dodge' && !o.evaded && !S.broke) { S.broke = Math.max(0.01, F.t - a.t0); (u.ftyGone = u.ftyGone || {})[S.sd] = 1; u.ftyN = Math.max(0, (u.ftyN == null ? FTY_N : u.ftyN) - (S.sd === 'pair' ? 2 : 1)); if (!u.down && !u.broken && u.stagMax) u.stag = Math.min(u.stagMax * 0.98, (u.stag || 0) + FTY_STAG); fightEmit(F, 'ftySnap', { unit: u, kind: S.sd, left: u.ftyN, act: a }); } }
    else if (S.m === 'all') { u.ftyAway = true; fightEmit(F, 'ftyAway', { unit: u }); }
    return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('fortyswords'); sfkFights('fortyswords', 'The Forty Swords', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['fortyswords' + e]) FIGHTS['fortyswords' + e] = Object.assign({}, FIGHTS['fortyswords' + e], { field: 'dunes' });
  SFK_STAT.push((F, u, add) => { if (ftyIs(u)) add('ftySwords', u.ftyN == null ? FTY_N : u.ftyN); });
  sfkGloss([{ id: 'ftySwords', name: 'Forty Swords', icon: 'ftySwords', short: 'Block the last hit of a sword clean to break it.', full: 'The sword they pull out shows which attack is coming. Blocking the last hit of a sword clean breaks it: they cannot use that sword again, and their stagger bar goes up.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
