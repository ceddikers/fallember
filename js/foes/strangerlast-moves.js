'use strict';
// THE STRANGER, THE LAST TIME (area 6 act 3's boss, the last one in the game; docs/plan/81 section 6, 83 section 10; 2026-12-25). His rules, and THE OAR: the first part of four. Data and engine
// only. strangerlast2-moves.js has the six swords, the lamp and the run for the top. He's drawn in strangerlast.js, effects in strangerlast-fx.js and strangerlast2-fx.js. Names start with slz.
//
// He's seventy, he's rowed for three days, and he's in his shirtsleeves. They need him to put the lamp down. He can't. So he fights the best he ever has, with an oar.
//
// F.slzP: which part it is.  1 the oar (100% to 62%)   2 six people who said yes   3 the lamp (62% to 10%)   4 he goes for the top
//
// RULE 1, THE PULL. He rows the hill. Every move starts with one long pull at the sand, with nobody in the way, and that's the beat: whatever he hits, he hits on it (SLZ_BT, seconds: quicker as
//   he's hurt). Some beats he leaves out. Each pull rolls the whole hill under everybody.
// RULE 2, HE STANDS IN FRONT OF IT. The lamp's behind him, on his jacket. If a move of yours would hit everything he steps across, and it's SLZ_STEP times as much.
//
//   slzStroke   Stroke          up out of the sand, over the top, and flat                          3, wild
//   slzBack     Backwater       it goes past you. Then the same stroke, the other way, from behind  2
//   slzFeather  Feather         he turns the blade flat, and it skims. His one sweep                2, everyone
//   slzPush     Push Off        it goes in, and he goes up it and over all of you                   1 heavy
//   slzPole     Pole            it sticks. So he goes over the top of it, feet first                1 heavy
//   slzEasy     Easy            he lets it trail, and gets his breath. The next one's half a beat late
//   slzUp       Up You Get      the first time one of you falls. He gives you his hand
//   slzHill     THE WHOLE HILL  (once, at 76%) all of it. It stands up and it comes over             6
//   slzBreak    (at 62%)        he brings it round one last time, and Ash cuts it
const SLZ_BT = [1.1, 0.85, 0.65], SLZ_STEP = 1.5, SLZ_FLOOR = 0.62, SLZ_LAMP = { x: 548, y: 270 }, SLZ_UP = { at: 1.76, pull: 2.1, go: 3.3, end: 4.7 }, SLZ_RAISE = 0.3;
const slzIs = u => !!u && u.kind === 'strangerlast', slzHim = F => F && F.units.find(slzIs), slzRate = u => { const k = u.hp / u.hpMax; return SLZ_BT[k > 0.87 ? 0 : k > 0.75 ? 1 : 2]; };
const slzDef = o => Object.assign({ wt: 9, str: 0.6, big: true }, o);
// where the beats fall. C: his pull. n: how many beats after it each hit is
const slzPats = { slzStroke: [[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 4]], slzBack: [[1, 2], [1, 3], [2, 3]], slzFeather: [[1, 2], [1, 3], [2, 3.5]] };
function slzTime(F, a, L) { const u = a.actor, B = slzRate(u), late = u.mem.late || 0; u.mem.late = 0; const C = 0.84, n = L ? jgBeat(F, a, L) : [], T = n.map(k => C + (k + late) * B); return { B, C, late, n, T }; }
// the pull itself: reach, it bites, his whole back, and right through
const slzPullK = (B, C) => [[C - 0.44, 'rwD', 0.3], [C - 0.1, 'rwH', 0.3], [C, 'rwA', 0.1, 'in'], [C + 0.2 * B, 'rwB', 0.18 * B], [C + 0.46 * B, 'rwC', 0.26 * B, 'out']];
// a beat he leaves out is another pull, a short one. r: when
const slzRest = (r, B) => [[r - Math.min(0.34, B * 0.44), 'rwD', 0.18], [r - 0.09, 'rwH', Math.min(0.23, B * 0.3)], [r, 'rwA', 0.09, 'in'], [r + 0.16 * B, 'rwB', 0.14 * B], [r + 0.34 * B, 'rwC', 0.18 * B, 'out']];
// how somebody goes who's been hit with it. dx: how far (back is minus), up, L: how long
const slzGo = (h, b, q, dx, up, L) => { if (!b || !b.grade || rfeOut(b) || q <= 0 || q > L) return null; const c = b.grade === 'clean' ? 0.14 : 1, k = q / L, m = dx < 0 ? -Math.min(-dx, h.x - 24) : dx; return { dx: m * c * (k < 0.34 ? easeOut(k / 0.34) : 1 - smooth((k - 0.34) / 0.66)), up: up * c * Math.max(0, Math.sin(Math.PI * Math.min(1, k / 0.42))), roll: 0, piv: 20 }; };
const slzLate = (B, h, s, A, L) => { for (let i = B.length - 1; i >= 0; i--) { const b = B[i]; if (b && b.tgt === h) { const o = L(b, i), r = o && slzGo(h, b, s - (b.L - A.t0), o[0], o[1], o[2]); if (r) return r; } } return null; };
const slzHome = o => Object.assign({ at: 0.5, dur: 0.8, hop: 3, back: true }, o || {});
// where he stands for each of his strokes, so it's the blade that gets there
const SLZ_R = { u: 104, o: 100, f: 105, b: -106 }, SLZ_W = ['u', 'o', 'f'];

// STROKE. He doesn't walk. He pulls, and it's the hill that goes
function slzStrokePlan(F, a) {
  const rest = [], u = a.actor, q = slzTime(F, a, slzPats.slzStroke), { B, C, T } = q, W = jgWho(F, a, 3), o = Math.floor(F.rng() * 3), J = T.map((_, i) => SLZ_W[(o + i) % 3]), K = slzPullK(B, C), P = [[C + 0.06, u.x, 0]], y = h => sfkGy(a, h, 1);
  T.forEach((t, i) => { const g = i ? t - T[i - 1] : t - C, j = J[i], X = W[i].x + SLZ_R[j], w = clamp(g * 0.26, 0.12, 0.26), long = g > B * 1.4; for (let r = t - B; r > (i ? T[i - 1] : C) + B * 0.5; r -= B) { rest.push(r); K.push(...slzRest(r, B)); } void long; K.push([t - w, j + 'A', Math.min(0.26, g * 0.3)], [t - 0.06, j + 'A', 0], [t, j + 'C', 0.06, 'in'], [t + 0.15, j + 'F', 0.13, 'out']); if (i < 2 && T[i + 1] - t <= B * 1.5) K.push([Math.max(t + 0.16, T[i + 1] - Math.max(0.5, w * 2.4)), j + 'F', 0]);          // (not if he pulls in between: he'd jump back to the end of the last stroke)
   
    { const r = rest.filter(q => q < t && q > (i ? T[i - 1] : C)).sort((p, q) => p - q); if (r.length) { const px = i ? W[i - 1].x + SLZ_R[J[i - 1]] - 12 : u.x - 40, py = i ? y(W[i - 1]) : 0; P.push([r[0] - 0.16, px + 34, py, 'walk'], [r[r.length - 1] + 0.06, px + 34, py]); } } P.push([t - 0.02, X, y(W[i]), i ? 'out' : 'out'], [t + 0.14, X - 12, y(W[i]), 'out']); }); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], slzDef({ wt: i === 2 ? 11 : 9, str: i === 2 ? 0.74 : 0.58, slzK: i, slzJ: J[i] }))), { P, fl: [[0, 1]], kd: { m: 'stroke', B, C, T, W, J, rest }, home: slzHome(), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, (b, i) => (b.def.slzJ === 'o' ? [-16, 4, 0.5] : b.def.slzJ === 'u' ? [-34, 26, 0.7] : [-46, 9, 0.6])) }); stvStay(a);
}
// BACKWATER. He's gone by. From there it's the same stroke, backwards
function slzBackPlan(F, a) {
  const rest = [], u = a.actor, { B, C, T } = slzTime(F, a, slzPats.slzBack), R = sfkRow(F), W = jgWho(F, a, 2), y = h => sfkGy(a, h, 1), g = T[1] - T[0], X0 = W[0].x + SLZ_R.f, X1 = Math.max(118, W[1].x + SLZ_R.b), K = slzPullK(B, C), w = Math.min(0.26, (T[0] - C) * 0.3);
  if (T[0] - C > B * 1.4) { const r = T[0] - B; rest.push(r); K.push(...slzRest(r, B)); }
  K.push([T[0] - w, 'fA', w], [T[0] - 0.06, 'fA', 0], [T[0], 'fC', 0.06, 'in'], [T[0] + 0.14, 'fF', 0.12, 'out'], [T[1] - Math.min(0.4, g * 0.52), 'fF', 0], [T[1] - 0.16, 'bA', 0.18], [T[1] - 0.06, 'bA', 0], [T[1], 'bC', 0.06, 'in'], [T[1] + 0.3, 'bC', 0]);
  sfkSet(F, a, K, [sfkB(a, T[0], W[0], slzDef({ str: 0.66, slzK: 0, slzJ: 'f' })), sfkB(a, T[1], W[1], slzDef({ wt: 12, str: 1.0, slzK: 1, slzJ: 'b', back: true }))],
    { P: [[C + 0.06, u.x, 0], [T[0] - 0.02, X0, y(W[0]), 'out'], [T[0] + 0.1, X0 - 16, y(W[0]), 'lin'], [T[1] - 0.16, X1 - 12, y(W[1]) + 6, 'walk'], [T[1] - 0.02, X1 - 8, y(W[1]), 'out'], [T[1] + 0.12, X1 + 4, y(W[1]), 'out'], [T[1] + 0.3, X1 + 6, y(W[1])]], fl: [[0, 1]], kd: { m: 'back', B, C, T, W, J: ['f', 'b'], x0: R.x0, rest }, home: slzHome({ at: 0.46, dur: 0.96, hop: 40 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, (b, i) => (i ? [62, 14, 0.9] : [-26, 6, 0.46])) }); stvStay(a);
}
// FEATHER. Flat, and all the way round, and round again
function slzFeatherPlan(F, a) {
  const rest = [], u = a.actor, { B, C, T } = slzTime(F, a, slzPats.slzFeather), R = sfkRow(F), X = R.cx + 98, cy = R.cy - u.y, K = slzPullK(B, C), w = Math.min(0.26, (T[0] - C) * 0.3), D = slzDef({ wt: 8, str: 0.42, slzJ: 'f' }); if (T[0] - C > B * 1.4) { const r = T[0] - B; rest.push(r); K.push(...slzRest(r, B)); }
  K.push([T[0] - w, 'fA', w], [T[0] - 0.08, 'fA', 0], [T[0], 'fC', 0.08, 'in'], [T[0] + 0.12, 'fF', 0.1, 'lin']);
  // he doesn't stop in between. Round he goes, till it's time
  const s0 = T[0] + 0.14, n = Math.max(1, Math.round((T[1] - 0.34 - s0) / 0.46)), d = (T[1] - 0.34 - s0) / n, sp = [], fl = [[0, 1]]; for (let i = 0; i < n; i++) { const z = s0 + i * d; sp.push(z); fl.push([z, 0], [z + d * 0.52, 1]); K.push([z + d * 0.26, 'fC', d * 0.24], [z + d * 0.52, 'fF', d * 0.24], [z + d * 0.8, i < n - 1 ? 'fC' : 'fF', d * 0.24], [z + d, 'fF', d * 0.18]); }
  K.push([T[1] - 0.18, 'fA', 0.16], [T[1] - 0.08, 'fA', 0], [T[1], 'fC', 0.08, 'in'], [T[1] + 0.16, 'fF', 0.14, 'out'], [T[1] + 0.34, 'fF', 0]);
  sfkSet(F, a, K, rfeAll(F, a, T[0], Object.assign({}, D, { slzK: 0 })).concat(rfeAll(F, a, T[1], Object.assign({}, D, { slzK: 1, wt: 10, str: 0.52 }))), { P: [[C + 0.06, u.x, 0], [T[0] - 0.02, X, cy, 'out'], [T[0] + 0.12, X - 7, cy, 'out'], [T[1] - 0.18, X + 6, cy, 'walk'], [T[1], X - 3, cy, 'in'], [T[1] + 0.34, X - 8, cy, 'out']], fl, kd: { m: 'feather', B, C, T, X, cy: R.cy, J: ['f', 'f'], rest, sp, d }, home: slzHome(), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, b => (b.def.slzK ? [-34, 8, 0.6] : [-14, 4, 0.36])) }); stvStay(a);
}
// PUSH OFF. pl: it goes in. T: he's down, and it's in front of him
function slzPushPlan(F, a) {
  const u = a.actor, { B, C, late } = slzTime(F, a), g = sfkOne(a), k = jgBeat(F, a, B > 1 ? [1, 1.36, 0.8] : B > 0.8 ? [1, 1.5, 1.24] : [1, 2, 1.5]), pl = C + (1 + late) * B, T = pl + k * B, X0 = Math.min(u.x - 20, g.x + 124), X = Math.max(84, g.x - 82), gy = sfkGy(a, g, 1), H = 96 + 34 * clamp((T - pl) / 1.4, 0, 1);
  sfkSet(F, a, slzPullK(B, C).concat([[pl - 0.1, 'pA', 0.22], [pl, 'pA', 0], [pl + 0.2, 'pB', 0.18], [lerp(pl, T, 0.46), 'pB', 0], [lerp(pl, T, 0.66), 'pC', 0.2], [T - 0.07, 'pC', 0], [T, 'pD', 0.07, 'in'], [T + 0.36, 'pD', 0]]), [sfkB(a, T, g, slzDef({ wt: 16, str: 1.62, slzK: 0, slzJ: 'p', back: true }))],
    { P: [[C + 0.06, u.x, 0], [pl - 0.02, X0, gy * 0.6, 'out'], [pl + 0.08, X0 - 6, gy * 0.6], [T, X, gy, 'lin', 0, H], [T + 0.36, X, gy]], fl: [[0, 1], [lerp(pl, T, 0.6), 0]], kd: { m: 'push', B, C, T: [T], pl, g, X0, X, H, J: ['p'] }, home: slzHome({ at: 0.6, dur: 0.96, hop: 52 }), carry: (h, s, z, A) => (h === g ? slzGo(h, A.blows[0], s - T, 40, 20, 0.9) : null) }); stvStay(a);
}
// POLE. st: it's stuck. up: he's over the top of it
function slzPolePlan(F, a) {
  const u = a.actor, { B, C, late } = slzTime(F, a), g = sfkOne(a), st = C + (1 + late) * B, T = st + jgBeat(F, a, [0.7, 1.16, 0.92]), X0 = g.x + 122, X = g.x + 47, gy = sfkGy(a, g, 1), up = lerp(st, T, 0.52);
  sfkSet(F, a, slzPullK(B, C).concat([[st - 0.2, 'oA', 0.22], [st - 0.06, 'oA', 0], [st, 'oC', 0.06, 'in'], [st + 0.1, 'oC', 0], [up - 0.04, 'kB', Math.min(0.34, (up - st) * 0.7)], [Math.max(up, T - 0.2), 'kB', 0], [T, 'kC', 0.18, 'in'], [T + 0.12, 'kC', 0], [T + 0.36, 'pD', 0.2]]), [sfkB(a, T, g, slzDef({ wt: 15, str: 1.5, slzK: 0, slzJ: 'k' }))],
    { P: [[C + 0.06, u.x, 0], [st - 0.02, X0, gy, 'out'], [st + 0.08, X0 - 2, gy], [up, (X0 + X) / 2 + 20, gy, 'out', 26, 6], [Math.max(up + 0.01, T - 0.22), (X0 + X) / 2 + 14, gy, 'lin', 30], [T, X, gy, 'in', 4], [T + 0.12, X - 2, gy, 'lin', 5], [T + 0.36, X + 26, gy, 'out', 0, 6]], fl: [[0, 1]], kd: { m: 'pole', B, C, T: [T], st, up, g, X0, X, tip: { x: X0 - 120, y: g.y + 1 }, J: ['k'] }, home: slzHome({ at: 0.66 }), carry: (h, s, z, A) => (h === g ? slzGo(h, A.blows[0], s - T, -96, 26, 1) : null) }); stvStay(a);
}
// EASY
function slzEasyPlan(F, a) { const u = a.actor; u.mem.late = 0.5; a.sf = { K: [], P: [[0.1, u.x, 0], [2.3, u.x, 0]], fl: [[0, 1]], kd: { m: 'easy', B: slzRate(u) }, home: null }; }
// UP YOU GET. He puts the oar down. He holds out his hand
const slzDown = F => F.units.find(h => h.side === 'hero' && h.down && !h.off);
function slzUpPlan(F, a) {
  const u = a.actor, q = SLZ_UP, h = slzDown(F) || sfkOne(a), X = h.x + 41, gy = sfkGy(a, h, 1); a.slzH = h; a.sf = { K: [], P: [[0.5, u.x, 0], [q.at - 0.16, X + 3, gy, 'walk'], [q.pull, X, gy], [q.pull + 0.4, X + 6, gy, 'out'], [q.go, X + 7, gy], [q.end - 0.6, u.x, 0, 'walk']], fl: [[0, 1], [q.go + 0.06, 0], [q.end - 0.56, 1]], kd: { m: 'up', h, X }, home: null };
}
// THE WHOLE HILL. c1 c2 c3: three pulls, each one longer. st: it's stood up, and he's gone up it. T: four times he comes down the face of it, and every time there's somebody at the bottom. fall: the
// top comes over. tow: and it all goes back up the hill, and takes you with it
const SLZ_HL = { c1: 1.7, c2: 2.9, c3: 4.3, st: 5.7, k: 6.7 }, SLZ_HB = [[0, 0.92, 0.7, 1.16, 1.7, 1.66], [0, 0.7, 1.2, 0.8, 1.96, 1.44], [0.3, 0.76, 0.84, 1.1, 1.56, 1.8]];
// where the hill is while it's standing up (its middle), how tall, and how far over. s: seconds into it
const SLZ_WV = { y: 264, H: 158 }, slzKeys = (L, s) => { if (s <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (s <= L[i][0]) { const u = clamp((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), 0, 1); return lerp(L[i - 1][1], L[i][1], L[i][2] === 'in' ? u * u : L[i][2] === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u)); } return L[L.length - 1][1]; };
const slzWx = (J, s) => J.cx + slzKeys([[SLZ_HL.c3, 226], [SLZ_HL.st, 178, 'out'], [J.T[3] + 0.2, 140], [J.fall - 0.42, 132], [J.fall, 62, 'in']], s), slzWc = (J, s) => slzKeys([[SLZ_HL.c3 + 0.1, 0.05], [SLZ_HL.st, 0.88], [J.T[3] + 0.3, 1.04], [J.fall - 0.42, 1.12], [J.fall, 1.96, 'in']], s), slzWh = (J, s) => SLZ_WV.H * slzKeys([[SLZ_HL.c3, 0.24], [SLZ_HL.st, 1], [J.fall - 0.4, 1.06], [J.fall, 1.1]], s);
function slzHillPlan(F, a) {
  const u = a.actor, q = SLZ_HL, G = jgBeat(F, a, SLZ_HB), R = sfkRow(F), W = jgWho(F, a, 4), T = [q.k + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const fall = T[3] + G[4], tow = fall + G[5], y = h => sfkGy(a, h, 1), J = ['o', 'u', 'f', 'o'], cx = R.cx, K = [[0.2, 'idle', 0], [0.6, 'eA', 0.4], [q.c1 - 0.5, 'rwD', 0.4], [q.c1 - 0.1, 'rwH', 0.34], [q.c1, 'rwA', 0.1, 'in'], [q.c1 + 0.24, 'rwB', 0.2], [q.c1 + 0.56, 'rwC', 0.32, 'out'], [q.c2 - 0.42, 'rwD', 0.24], [q.c2 - 0.1, 'rwH', 0.28], [q.c2, 'rwA', 0.1, 'in'], [q.c2 + 0.26, 'rwB', 0.22], [q.c2 + 0.66, 'wC', 0.4, 'out'], [q.c3 - 0.44, 'rwD', 0.24], [q.c3 - 0.12, 'rwH', 0.28], [q.c3, 'wA', 0.12, 'in'], [q.c3 + 0.34, 'rwB', 0.3], [q.c3 + 0.94, 'wC', 0.6], [q.st - 0.26, 'wC', 0], [q.st, 'pB', 0.2], [q.st + 0.3, 'wR', 0.28]];
  // up on it, and down, and up on it again. X Y: where on it he is (up is off the ground)
  const M = { cx, T, fall }, top = i => { const s = i > 3 ? T[3] + 0.44 : T[i] - 0.36; return [slzWx(M, s) + 4, 0, u.y - SLZ_WV.y + 0.93 * slzWh(M, s)]; }, P = [[q.st - 0.2, u.x, 0], [q.st + 0.42, top(0)[0], 0, 'out', top(0)[2]], [T[0] - 0.38, top(0)[0] - 6, 0, 'lin', top(0)[2] + 4]];
  T.forEach((t, i) => { const h = W[i], X = h.x + SLZ_R[J[i]], n = T[i + 1], tp = top(i + 1); P.push([t - 0.02, X, y(h), 'in', 0, -10], [t + 0.12, X - 10, y(h), 'lin', 6]); K.push([t - 0.34, 'wR', 0], [t - 0.13, J[i] + 'A', 0.18], [t - 0.06, J[i] + 'A', 0], [t, J[i] + 'C', 0.06, 'in'], [t + 0.14, J[i] + 'F', 0.12, 'out'], [t + 0.4, 'wR', 0.22]); P.push([Math.min(t + 0.44, (n || fall) - 0.34), tp[0], 0, 'out', tp[2]]); if (n) P.push([n - 0.36, tp[0] - 4, 0, 'lin', tp[2] + 3]); });
  P.push([fall - 0.42, slzWx(M, fall - 0.42) - 26, 0, 'walk', u.y - SLZ_WV.y + 1.0 * SLZ_WV.H], [fall, cx - 92, 2, 'in', 0, 8], [fall + 0.5, cx - 104, 2, 'out'], [tow - 0.5, cx - 122, 2, 'walk'], [tow, 280, 0, 'in', 44], [tow + 0.36, 354, 0, 'lin', 84], [tow + 0.62, 420, 0, 'lin', 58], [tow + 0.88, u.x, 0, 'out']); K.push([fall - 0.5, 'wR', 0], [fall - 0.24, 'pC', 0.24], [fall - 0.08, 'pC', 0], [fall, 'pD', 0.08, 'in'], [fall + 0.6, 'pD', 0], [tow - 0.5, 'bA', 0.34], [tow - 0.12, 'bA', 0], [tow, 'bC', 0.12, 'in'], [tow + 0.22, 'bC', 0], [tow + 0.4, 'wR', 0.18], [tow + 0.7, 'wR', 0], [tow + 0.9, 'rwC', 0.2]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], slzDef({ wt: 9, str: 0.46, slzK: i, slzJ: J[i], slzU: true }))).concat(rfeAll(F, a, fall, slzDef({ wt: 18, str: 1.12, slzK: 4, slzFall: true })), rfeAll(F, a, tow, slzDef({ wt: 13, str: 0.72, slzK: 5, slzTow: true, back: true }))),
    { P, fl: [[0, 1], [fall - 0.2, 0], [tow - 0.36, 1]], kd: { m: 'hill', T, W, J, fall, tow, cx, x0: R.x0, x1: R.x1, cy: R.cy, B: 0.8 }, past: true, home: slzHome({ at: 1.2, dur: 0.4 }),
      carry: (h, s, z, A) => { // it pulls the ground out from under you first. Then it comes back
        const b = A.blows.find(e => e.tgt === h && e.def.slzFall), t2 = A.blows.find(e => e.tgt === h && e.def.slzTow); if (s >= tow && t2) return slzGo(h, t2, s - tow, 74, 12, 1.3); if (s >= fall) return slzGo(h, b, s - fall, -92, 30, 1.4); const k = smooth(clamp((s - q.c3 - 0.3) / 1.6, 0, 1)) * (1 - smooth(clamp((s - fall + 0.3) / 0.3, 0, 1))), r = slzLate(A.blows, h, s, A, (e, i) => (i < 4 ? [-24, 10, 0.5] : null)); return k > 0.01 || r ? { dx: 15 * k + (r ? r.dx : 0), up: r ? r.up : 0, roll: 0, piv: 20 } : null; } }); stvStay(a);
}
// IT BREAKS. One last time. It's for Ash
const SLZ_BR = { C: 0.9, T: 2.5, a: 3.9, look: 4.5, lay: 5.9, up: 7.3, lamp: 8.6, tap: 9.5, end: 11.0 };
function slzBreakPlan(F, a) {
  const u = a.actor, q = SLZ_BR, g = F.units.find(h => h.kind === 'hero' && h.side === 'hero' && !h.down && !h.off) || sfkOne(a), X = g.x + SLZ_R.o, gy = sfkGy(a, g, 1), L = SLZ_LAMP;
  sfkSet(F, a, [[q.C - 0.44, 'rwD', 0.3], [q.C - 0.1, 'rwH', 0.3], [q.C, 'wA', 0.1, 'in'], [q.C + 0.3, 'rwB', 0.24], [q.C + 0.7, 'wC', 0.4, 'out'], [q.T - 0.3, 'oA', 0.4], [q.T - 0.07, 'oA', 0], [q.T, 'oC', 0.07, 'in']], [sfkB(a, q.T, g, slzDef({ wt: 14, str: 1.2, slzK: 0, slzJ: 'o', slzCut: true }))],
    { own: true, P: [[q.C + 0.1, u.x, 0], [q.T - 0.02, X, gy, 'out'], [q.T + 0.2, X + 8, gy, 'out'], [q.look, X + 12, gy, 'out'], [q.up, X + 12, gy], [q.lamp - 0.2, L.x - 26, L.y - u.y + 2, 'walk'], [q.tap, L.x - 26, L.y - u.y + 2], [q.end - 0.1, u.x, 0, 'walk']], fl: [[0, 1], [q.up + 0.1, 0], [q.tap - 0.1, 1]], kd: { m: 'break', g, X, T: [q.T], B: 0.8, J: ['o'] }, past: true, home: { at: q.end - q.T - 0.14, dur: 0.1, back: true }, carry: (h, s, z, A) => (h === g ? slzGo(h, A.blows[0], s - q.T, -20, 6, 0.6) : null) }); stvStay(a);
}
const slzMv = (name, prep, more) => Object.assign({ name, who: 'strangerlast', ranged: true, delay: 1, prep, lead: [], blows: HES_B1, tail: [], end: 1, camTall: 176 }, more || {}), slzMr = (name, prep, more) => Object.assign(slzMv(name, prep, more), HES_ROW);
Object.assign(MOVES, {
  slzStroke: slzMr('Stroke', slzStrokePlan, { delay: 1.05, tail: [[0.24, 'uF', 0], [0.5, 'rwD', 0.24], [0.9, 'rwC', 0.3], [1.3, 'idle', 0.3]], end: 1.32 }),
  slzBack: slzMr('Backwater', slzBackPlan, { delay: 1.05, tail: [[0.34, 'bC', 0], [0.5, 'pA', 0.16], [0.7, 'pB', 0.16], [1.26, 'pB', 0], [1.44, 'rwD', 0.16], [1.66, 'idle', 0.2]], end: 1.68 }),
  slzFeather: slzMr('Feather', slzFeatherPlan, { delay: 1.05, tail: [[0.34, 'fF', 0], [0.6, 'rwD', 0.24], [1.0, 'rwC', 0.3], [1.36, 'idle', 0.3]], end: 1.38 }),
  slzPush: slzMv('Push Off', slzPushPlan, { delay: 1.1, tail: [[0.44, 'pD', 0], [0.62, 'pA', 0.18], [0.84, 'pB', 0.18], [1.4, 'pB', 0], [1.58, 'rwD', 0.16], [1.8, 'idle', 0.2]], end: 1.82 }),
  slzPole: slzMv('Pole', slzPolePlan, { delay: 1.05, tail: [[0.5, 'pD', 0], [0.76, 'rwD', 0.24], [1.1, 'rwC', 0.3], [1.46, 'idle', 0.3]], end: 1.48 }),
  slzEasy: { name: 'Easy', who: 'strangerlast', ranged: true, bare: true, delay: 0.8, prep: slzEasyPlan, lead: [[0.1, 'idle', 0], [0.6, 'eA', 0.4], [1.1, 'eA', 0], [1.4, 'eB', 0.26], [1.84, 'eB', 0], [2.2, 'idle', 0.3]], blows: [], tail: [], end: 2.3, camTall: 150 },
  slzUp: { name: 'Up You Get', who: 'strangerlast', ranged: true, bare: true, delay: 0.9, prep: slzUpPlan, lead: [[0.16, 'idle', 0], [0.4, 'gC', 0.22], [SLZ_UP.at - 0.36, 'gC', 0], [SLZ_UP.at, 'gA', 0.34], [SLZ_UP.pull, 'gA', 0], [SLZ_UP.pull + 0.4, 'gB', 0.36, 'out'], [SLZ_UP.go - 0.3, 'gB', 0], [SLZ_UP.go, 'gC', 0.28], [SLZ_UP.end - 0.5, 'gC', 0], [SLZ_UP.end - 0.1, 'idle', 0.3]], blows: [], tail: [], end: SLZ_UP.end, camTall: 160 },
  slzHill: slzMr('THE WHOLE HILL', slzHillPlan, { ult: true, noCounter: true, delay: 1.5, tail: [[0.8, 'rwC', 0], [1.3, 'eA', 0.44], [2.3, 'eA', 0], [2.7, 'idle', 0.36]], end: 2.76, camTall: 210 }),
  slzBreak: slzMv('One Last Time', slzBreakPlan, { noCounter: true, delay: 0.7, tail: [[0.1, 'oC', 0], [SLZ_BR.a - SLZ_BR.T - 0.9, 'hA', 0.12], [SLZ_BR.look - SLZ_BR.T, 'hA', 0], [SLZ_BR.look - SLZ_BR.T + 0.4, 'hB', 0.36], [SLZ_BR.lay - SLZ_BR.T - 0.5, 'hB', 0], [SLZ_BR.lay - SLZ_BR.T, 'hC', 0.46], [SLZ_BR.lay - SLZ_BR.T + 0.04, 'hD', 0], [SLZ_BR.up - SLZ_BR.T - 0.4, 'hD', 0], [SLZ_BR.up - SLZ_BR.T, 'gC', 0.4], [SLZ_BR.lamp - SLZ_BR.T - 0.4, 'gC', 0], [SLZ_BR.lamp - SLZ_BR.T, 'inE', 0.4], [SLZ_BR.lamp - SLZ_BR.T + 0.04, 'inC', 0], [SLZ_BR.lamp - SLZ_BR.T + 0.2, 'inC', 0], [SLZ_BR.tap - SLZ_BR.T - 0.1, 'si', 0.6], [SLZ_BR.end - SLZ_BR.T, 'si', 0]], end: SLZ_BR.end - SLZ_BR.T }),
});
KITS.strangerlast = { name: 'The Stranger', art: 'strangerlast', boss: true, hp: 52000, stats: { str: 112, mag: 84, def: 34, res: 34, spd: 36, eva: 0 }, stagger: 118, weak: ['wind', 'water'], resist: ['fire', 'light'], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], pickY: 78, hvNo: true, sfkNo: true, pulNo: true, trFav: 'turn',
  moves: ['slzStroke', 'slzBack', 'slzFeather', 'slzPush', 'slzPole', 'slzEasy', 'slzUp', 'slzHill', 'slzBreak'],
  ai: (F, u) => {
    const k = u.hp / u.hpMax, m = u.mem, P = F.slzP || 1; if (P > 1) return typeof slzAi2 === 'function' ? slzAi2(F, u) : sfkSay(u, 'slzEasy');
    // Use the same whole-HP floor as damage and turn priority. A rounded-up
    // floor can sit above 62% forever, especially at levels between 30 and 50.
    if (u.hp <= u.minHp && !m.brk) { m.brk = true; return sfkSay(u, 'slzBreak'); }
    if (!m.upG && slzDown(F)) { m.upG = true; return sfkSay(u, 'slzUp'); }
    if (k <= 0.76 && !m.hill) { m.hill = true; return sfkSay(u, 'slzHill'); }
    if (!m.n) return sfkSay(u, 'slzStroke'); if (m.last !== 'slzEasy' && m.n > 4 && sfkAgo(u, 'slzEasy') > 5 && F.rng() < 0.4) return sfkSay(u, 'slzEasy');
    return sfkPick(F, u, [['slzStroke', 1.2], ['slzBack', 1], ['slzFeather', sfkAgo(u, 'slzFeather') > 2 ? 0.9 : 0], ['slzPush', 1], ['slzPole', 1]]);
  } };
{
  const all = a => !!(a && a.actor && a.actor.side === 'hero' && a.move && a.move.all);
  let CUR = null; const fu0 = fightUpdate; fightUpdate = function (F) {
    CUR = F; const a = F.act, u = a && a.actor; if (a && slzIs(u)) {
      if (a.id === 'slzUp' && !a.slzUpd && F.t >= a.t0 + SLZ_UP.pull) { a.slzUpd = true; const h = a.slzH; if (h && h.down) { h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * SLZ_RAISE)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {}; fightEmit(F, 'boonRise', { unit: h, heal: h.hp }); fightEmit(F, 'slzUp', { unit: h }); } }
      if (a.id === 'slzBreak' && !F.slzBroke && a.done && F.t >= a.t0 + SLZ_BR.T) { F.slzBroke = true; fightEmit(F, 'slzBroke', { unit: u }); }
    } return fu0.apply(this, arguments); };
  // he steps in front of it
  const fd0 = fightDamage; fightDamage = function (from, to) { let n = fd0.apply(this, arguments); const F = CUR, a = F && F.act; if (a && slzIs(to) && from && from.side === 'hero' && (F.slzP || 1) === 1 && all(a)) { n = Math.max(1, Math.round(n * SLZ_STEP)); if (!a.slzSt) { a.slzSt = true; fightEmit(F, 'slzStep', { unit: to }); } } return n; };
  // the oar's nearly gone: it's his turn now
  const en0 = fightEndAction; fightEndAction = function (F) { const r = en0.apply(this, arguments), u = slzHim(F), a = F.lastAct; if (!u || F.over || u.down) return r; const P = F.slzP || 1; if (P === 1 && !u.mem.brk && u.hp <= u.minHp) { const lo = Math.min(...F.units.filter(q => !q.down && !q.off && q !== u).map(q => q.next)); u.next = Math.min(u.next, Math.max(F.now, lo - 0.01)); u.skip = false; u.broken = false; u.stag = 0; } if (a && a.id === 'slzBreak' && F.slzP === 1) { F.slzP = 2; u.minHp = Math.round(u.hpMax * 0.1); fightEmit(F, 'slzPart', { unit: u, n: 2 }); if (typeof slzSixOn === 'function') slzSixOn(F, u); } return r; };
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t, ctx) { const v = av0.apply(this, arguments); return t && slzIs(t) && v > 0 && (F.slzP || 1) === 1 && MOVES[id] && MOVES[id].all ? v * SLZ_STEP : v; }; }
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = slzHim(F); if (!u) return F; F.slzP = def.slzP || 1; F.slzI0 = def.slzI || 0; u.minHp = Math.round(u.hpMax * (F.slzP === 1 ? SLZ_FLOOR : F.slzP < 4 ? 0.1 : 0.05)); if (F.slzP > 1) { u.mem.brk = u.mem.hill = u.mem.upG = true; F.slzBroke = true; } if (F.slzP === 2 && typeof slzSixOn === 'function') slzSixOn(F, u); return F; };
  rfeReady(() => {
    sfkFights('strangerlast', 'The Stranger', { low: 0.625, x: 468 }); for (const k of ['strangerlast', 'strangerlastAct', 'strangerlastLow', 'strangerlastOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'dunelast', act: 3, area: 6 });
    const A = FIGHTS.strangerlastAct || FIGHTS.strangerlast; Object.assign(FIGHTS, { strangerlastSix: Object.assign({}, A, { slzP: 2, sfkLow: 0.62 }), ...Object.fromEntries([1, 2, 3, 4, 5].map(n => ['strangerlastSix' + n, Object.assign({}, A, { slzP: 2, slzI: n, sfkLow: 0.62 })])), strangerlastLamp: Object.assign({}, A, { slzP: 3, sfkLow: 0.62 }), strangerlastRun: Object.assign({}, A, { slzP: 4, sfkLow: 0.1 }), strangerlastMid: Object.assign({}, A, { sfkLow: 0.8 }) });
    SFK_STAT.push((F, u, add) => { if (slzIs(u) && (F.slzP || 1) === 1) add('slzFront'); });
    sfkGloss([{ id: 'slzFront', name: 'In Front of It', icon: 'slzFront', short: 'He takes half again as much from moves that hit every enemy.', full: "The lamp is on the ground behind him. If a move would hit every enemy, he steps in front of the lamp and takes half again as much damage." }]);
  });
}
