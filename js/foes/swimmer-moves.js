'use strict';
// THE SWIMMER (elite, area 4 act 3, plan 75): her moves, her rule, her mind (data and engine only). Drawn in swimmer.js, effects in swimmer-fx.js. Names start with swm.
//
// She's swum this sea every morning of her life, and she isn't going to stop because there's no water. She swims in the fog.
//
// HER RULE: HOLD YOUR BREATH. While she's under the fog (u.swUp false) hits on her do a third. She has breath for three moves (u.swB, a row of bubbles over her wake),
//  and every clean block knocks one more out of her. When it's gone she comes up coughing with her cap crooked (u.swUp): hits do more, until her next turn. Then she takes a breath and goes under again.
//
//   swmCrawl  Front Crawl    an arm over each one she passes: 3
//   swmFly    Butterfly      up, over, and down with both arms, twice
//   swmBack   Backstroke     drifts past, looking at the sky, kicking
//   swmTurn   Tumble Turn    a length needs a wall to turn on. You're the wall
//   swmBoard  Diving Board   climbs a lamp post, bounces (nobody knows how many times), and dives
//   swmSave   Lifesaver      one arm round somebody's chest, and off
//   swmSea    The Channel    (once, under 30%) lap after lap, and every one of them pulls the fog up higher behind her: 5 to 7
const SWM_LOW = 0.3, SWM_AIR = 3, SWM_UNDER = 0.34, SWM_OUT = 1.35, SWM_POP = 0.35, SWM_TOW = 0.5, swmIs = u => !!u && u.kind === 'swimmer', swmDown = u => swmIs(u) && !u.swUp && !u.down;
const SWM_BT = { swmCrawl: [[0.1, 0.5, 0.5], [0.4, 0.85, 0.45], [0.2, 0.46, 0.95]], swmFly: [[0.1, 0], [0.55, 0.3], [0.25, 0.7]], swmBack: [[0.2, 0.6], [0.7, 1.05], [0.45, 0.48]], swmTurn: [0.1, 0.5, 0.95], swmSave: [0.1, 0.45, 0.9], swmSea: [[0, 0], [0.25, 0.1], [0.1, 0.3]] };
// (coming back from a rest: a breath, and in head first. How long that takes)
const swmIn = (a, K, P) => { const u = a.actor; if (!a.swDive) return 0; K.push([0.26, 'brA', 0.22], [0.44, 'brA2', 0.16], [0.56, 'dvA', 0.1, 'out'], [0.74, 'dvB', 0.14, 'in']); P.push([0.46, u.x, 0], [0.74, u.x - 14, 0, 'lin', 0, 26]); return 0.78; };
// which side of g she comes from, going from x: 1 from the right, -1 from the left
const swmSide = (x, g) => (x > g.x + 8 ? 1 : -1);
function swmCrawlPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, SWM_BT.swmCrawl), K = [], P = [[0, u.x, 0]], fl = [[0, 1]], D = swmIn(a, K, P), L = []; let t = D + 0.95 + G[0], x = u.x;
  W.forEach((g, i) => {
    const s = swmSide(x, g), T = i ? t + Math.max(0.46, G[i], 0.3 + Math.abs(x - g.x) / 420) : t, y = sfkGy(a, g, 1), R = i % 2 ? 'L' : 'R'; if (i) { fl.push([t + 0.16, s > 0 ? 1 : 0]); P.push([t + 0.14, x + (fl[fl.length - 2][1] ? -16 : 16), P[P.length - 1][2]]); } P.push([T - 0.1, g.x + s * 38, y, 'in'], [T, g.x + s * 27, y, 'in']); x = g.x + s * 27;
    const t0 = i ? t + 0.12 : D + 0.1; for (let q = T - 0.62, j = 0; q > t0; q -= 0.24, j++) K.push([q, (j % 2) === (i % 2) ? 'crL' : 'crR', 0.2]); K.push([T - 0.28, 'cr' + R + '2', 0.18, 'out'], [T - 0.08, 'cr' + R + '3', 0.18, 'lin'], [T, 'cr' + R + '4', 0.08, 'in']); L.push(sfkB(a, T, g, { wt: i === 2 ? 9 : 7, str: i === 2 ? 0.8 : 0.62, big: i === 2, swA: i })); t = T;
  });
  K.sort((p, q) => p[0] - q[0]); P.push([t + 0.3, x - (fl[fl.length - 1][1] ? 24 : -24), P[P.length - 1][2], 'out']); sfkSet(F, a, K, L, { P, fl, crawl: true, D, home: { at: 0.44, dur: 0.72 } });
}
function swmFlyPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [w, h] = jgBeat(F, a, SWM_BT.swmFly), K = [], P = [[0, u.x, 0]], fl = [[0, 1]], D = swmIn(a, K, P), L = [], up = []; let t = D + 0.5 + w, x = u.x;
  W.forEach((g, i) => {
    const s = i ? (W[0] === g ? -1 : swmSide(x, g)) : 1, y = sfkGy(a, g, 1), J = i ? t + 0.62 + h : t, T = J + 0.6; if (i) { P.push([t + 0.2, x + (fl[0][1] ? -34 : 34), P[P.length - 1][2], 'out']); fl.push([t + 0.3, s > 0 ? 1 : 0]); } P.push([J, g.x + s * 104, y, 'lin'], [T, g.x + s * 22, y, 'lin', 0, 74], [T + 0.02, g.x + s * 22, y]); up.push(J);
    K.push([J - 0.28, 'bfG', 0.14], [J - 0.06, 'bfA', 0.18], [J + 0.08, 'bfB', 0.1, 'in'], [J + 0.3, 'bfC', 0.2], [T - 0.12, 'bfC2', 0.14, 'lin'], [T, 'bfD', 0.09, 'in'], [T + 0.16, 'bfE', 0.14, 'out']); L.push(sfkB(a, T, g, { wt: i ? 12 : 10, str: i ? 1.0 : 0.85, big: true, swF: i })); x = g.x + s * 22; t = T;
  });
  K.sort((p, q) => p[0] - q[0]); sfkSet(F, a, K, L, { P, fl, up, D, home: { at: 0.5, dur: 0.76 } });
}
// on her back, head first, feet last. She isn't looking at you at all
function swmBackPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), Q = W[0] !== W[1] && W[1].x > W[0].x ? [W[1], W[0]] : W, [w, h] = jgBeat(F, a, SWM_BT.swmBack), K = [], P = [[0, u.x, 0]], D = swmIn(a, K, P), T1 = D + 1.5 + w, T2 = T1 + Math.max(0.5, h), y1 = sfkGy(a, Q[0], 1), y2 = sfkGy(a, Q[1], 1), x1 = Q[0].x - 26, x2 = Math.min(x1 - 4, Q[1].x - 24);
  K.push([D + 0.2, 'bkR', 0.18]); for (let q = D + 0.5, j = 0; q < T1 - 0.45; q += 0.34, j++) K.push([q, j % 2 ? 'bkR' : 'bkA', 0.3]); K.push([T1 - 0.3, 'bkH', 0.18], [T1 - 0.07, 'bkU', 0.18, 'out'], [T1, 'bkK', 0.07, 'in']); if (T2 - T1 > 0.8) K.push([T1 + 0.36, 'bkH', 0.22]); K.push([T2 - 0.24, 'bkU', 0.18, 'out'], [T2 - 0.08, 'bkU2', 0.14, 'lin'], [T2, 'bkK2', 0.08, 'in'], [T2 + 0.16, 'bkH', 0.14]);
  P.push([D + 0.3, u.x - 20, y1 * 0.3], [T1, x1, y1, 'lin'], [T2, x2, y2, 'lin']); sfkSet(F, a, K, [sfkB(a, T1, Q[0], { wt: 7, str: 0.7, swK: 1 }), sfkB(a, T2, Q[1], { wt: 10, str: 1.0, big: true, swK: 2 })], { P, fl: [[0, 1], [D + 0.06, 0]], back: true, D, past: [-34, 0, 0.4], home: { at: 0.6, dur: 0.86 } });
}
function swmTurnPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, SWM_BT.swmTurn), y = sfkGy(a, g, 1), K = [], P = [[0, u.x, 0]], D = swmIn(a, K, P), J = D + 1.0 + w, T = J + 0.46, n = Math.round((J - D - 0.3) / 0.22);
  for (let i = 0; i < n; i++) K.push([D + 0.24 + i * 0.22, i % 2 ? 'crL' : 'crR', 0.2]); K.push([J, 'tbA', 0.12], [J + 0.03, 'tbA2', 0.03], [T - 0.14, 'tbB', 0.26, 'lin'], [T - 0.13, 'tbB2', 0.001], [T - 0.07, 'tbC', 0.06, 'out'], [T, 'tbD', 0.06, 'in'], [T + 0.12, 'tbD2', 0.1], [T + 0.22, 'tbE', 0.07, 'in'], [T + 0.5, 'tbF', 0.2]);
  P.push([D + 0.24, u.x + 16, y * 0.3], [J, g.x + 74, y, 'in'], [T, g.x + 37, y, 'lin', 14, 16]); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.4, big: true, swT: true })], { P, fl: [[0, 1]], tum: [J, T], D, home: { at: 0.14, dur: 0.6, hop: 10, back: true } });
}
// post: where the lamp post is, H how high the board, B: when she lands on the end of it, each time
function swmBoardPlan(F, a) {
  const u = a.actor, g = sfkOne(a), y = sfkGy(a, g, 1), K = [], P = [[0, u.x, 0]], D = swmIn(a, K, P), px = g.x + 78, ex = g.x + 24, H = 114, n = 1 + Math.floor(F.rng() * 3), k = u.mem.swN === n ? n % 3 + 1 : n, c0 = D + 0.5, c1 = c0 + 0.8, B = []; u.mem.swN = k;
  K.push([D + 0.2, 'crR', 0.2], [c0, 'clA', 0.12]); P.push([c0, px + 9, y], [c1, px + 9, y, 'lin', H + 4]); for (let i = 1; i <= 6; i++) K.push([c0 + i * 0.13, i % 2 ? 'clB' : 'clA', 0.11]); let t = c1 + 0.34; P.push([c1 + 0.12, px - 6, y, 'out', H], [t, ex, y, 'step', H]); K.push([c1 + 0.12, 'bdW', 0.12], [t - 0.04, 'bdA', 0.12], [t + 0.2, 'bdA', 0]);
  t += 0.42; let h = 22; for (let i = 0; i < k; i++) { K.push([t, 'bdC', 0.18, 'out'], [t + 0.13, 'bdJ', 0.1, 'in']); const d = 0.46 + i * 0.09; P.push([t + 0.06, ex, y, null, H], [t + 0.06 + d, ex, y, 'lin', H, h]); B.push(t, t + 0.06 + d); K.push([t + 0.02 + d, 'bdA', 0.14]); t += 0.12 + d; h += 14; } K.push([t + 0.04, 'bdC2', 0.12, 'out'], [t + 0.2, 'dvS', 0.12, 'in'], [t + 0.52, 'dvS2', 0.2], [t + 0.72, 'dvD', 0.18]); const T = t + 0.94; K.push([T, 'dvD2', 0.1], [T + 0.09, 'dvX', 0.08]);
  P.push([t + 0.1, ex, y, null, H], [t + 0.44, g.x + 14, y, 'out', H + 46], [T, g.x + 9, y, 'in', 0], [T + 0.02, g.x + 9, y]); B.push(t + 0.02); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 14, str: 1.55, big: true, swD: true })], { P, fl: [[0, 1]], board: { px, ex, H, B, t0: D + 0.12, off: t + 0.1, y: g.y }, D, home: { at: 0.8, dur: 0.6 } });
}
// she gets them under the arms and swims off with them. Nobody was drowning
function swmSavePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, SWM_BT.swmSave), y = sfkGy(a, g, 1), K = [], P = [[0, u.x, 0]], D = swmIn(a, K, P), T = D + 1.24 + w;
  K.push([D + 0.2, 'svW', 0.2], [D + 0.5, 'svW2', 0.12, 'in'], [D + 0.66, 'svW', 0.12]); for (let q = T - 0.62, j = 0; q > D + 0.7; q -= 0.24, j++) K.push([q, j % 2 ? 'crL' : 'crR', 0.2]); K.push([T - 0.26, 'svA', 0.2, 'out'], [T - 0.08, 'svA2', 0.16, 'lin'], [T, 'svB', 0.08, 'in']); K.sort((p, q) => p[0] - q[0]);
  P.push([D + 0.66, u.x - 6, 0], [T - 0.1, g.x + 42, y, 'in'], [T, g.x + 22, y, 'in']); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.15, big: true, swS: true })], { P, fl: [[0, 1]], tow: true, D, home: { at: 1.62, dur: 0.5 },
    carry: (h, s, k) => { const b = a.blows[0]; if (h !== b.tgt || k < 0 || !b.swTow) return null; const v = View.of(u); if (!v) return null; if (k < 1.34) { const z = smooth(clamp(k / 0.16, 0, 1)); return { dx: (v.x - 14 - h.x) * z, up: 10 * z + 2 * Math.sin(k * 13) * z, roll: -58 * z + 5 * Math.sin(k * 9), piv: 20, fl: 0 }; } const x0 = (a.swTx = a.swTx ?? v.x - 14 - h.x), q = clamp((k - 1.34) / 0.5, 0, 1); return q >= 1 ? null : { dx: x0 * (1 - q), up: 10 * (1 - q) + 40 * 4 * q * (1 - q), roll: -58 - 302 * smooth(q), piv: 24 }; } });
}
// THE CHANNEL. T: when each of her laps gets to somebody; W0: the wave starts to come up; W: when it gets to each of them
function swmSeaPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, SWM_BT.swmSea), Q = foeWild(R.H, 4, F.rng), Z = R.H.slice().sort((p, q) => q.x - p.x), K = [[0.26, 'stA', 0.24], [0.62, 'stB', 0.26], [0.98, 'stA', 0.26], [1.2, 'stC', 0.2], [1.36, 'stC2', 0.12, 'in'], [1.62, 'gogA', 0.18], [1.74, 'gogB', 0.08, 'in'], [2.0, 'rsA', 0.2], [2.2, 'rsA2', 0.16, 'lin'], [2.3, 'rsB', 0.1, 'in'], [2.5, 'crL', 0.16]], P = [[0, u.x, 0], [2.18, u.x, 0], [2.4, u.x - 60, 0, 'lin', 0, 20]], fl = [[0, 1]], L = [], T = [], turns = []; let t = 2.4, x = u.x - 60;
  Q.forEach((g, i) => {
    const l = i % 2 === 0, s = l ? 1 : -1, y = sfkGy(a, g, 1), e = l ? AW + 20 : -40; if (i) { P.push([t, e, P[P.length - 1][2]], [t + 0.02, e, y]); fl.push([t, l ? 1 : 0]); x = e; } const tt = t + (i === 0 ? 0.38 : Math.abs(e - g.x) / 760) + (i ? G[i % 2] * 0.5 : 0); T.push(tt); if (i) turns.push({ i, t0: t, t1: tt, e, x1: g.x + s * 25, y0: P[P.length - 3][2], y }); P.push([tt, g.x + s * 25, y, 'lin']); const n = i % 2 ? 'L' : 'R';
    for (let q = tt - 0.44, j = 0; q > t + 0.04; q -= 0.17, j++) K.push([q, (j % 2) === (i % 2) ? 'crL' : 'crR', 0.15]); K.push([tt - 0.2, 'cr' + n + '2', 0.14, 'out'], [tt - 0.07, 'cr' + n + '3', 0.1, 'lin'], [tt, 'cr' + n + '4', 0.07, 'in']); const o = l ? -44 : AW + 60, d = Math.abs(o - g.x) / 860; P.push([tt + 0.06, g.x + s * 21, y], [tt + 0.06 + d, o, y, 'lin']); for (let q = tt + 0.2, j = 0; q < tt + d; q += 0.17, j++) K.push([q, j % 2 ? 'cr' + n : n === 'L' ? 'crR' : 'crL', 0.15]); L.push(sfkB(a, tt, g, { wt: 7, str: 0.62, swL: i, big: i === 3 })); t = tt + 0.06 + d + 0.08; x = o;
  });
  const W0 = t + 0.5, V0 = W0 + 1.5, c = R.cy - u.y, W = []; Z.forEach((g, i) => W.push((i ? W[i - 1] + 0.52 : V0 + 0.95))); const E = W[W.length - 1], X = s => swmWaveX(a.sf, s); a.sf = { W0, V0, W, Z, far: E }; P.push([W0 - 0.02, AW + 120, c], [W0, X(W0).x + 60, c, null, 0]); for (let i = 1; i <= 16; i++) { const s = lerp(W0, E, i / 16), w = X(s), k = smooth(clamp((s - V0) / (E - V0), 0, 1)); P.push([s, w.x + w.W * lerp(0.38, 0.14, k), c, 'lin', Math.max(0, w.H * 1.02 - 328 + u.y + c) * lerp(1, 0.6, k * k)]); } P.push([E + 0.3, X(E).x + 14, c, 'in', 0]); K.push([W0 - 0.1, 'rdA', 0.1], [V0 - 0.2, 'rdA', 0], [V0 + 0.2, 'rdB', 0.24], [E - 0.2, 'rdB', 0], [E, 'rdC', 0.16, 'in']); fl.push([t + 0.1, 1]); K.sort((p, q) => p[0] - q[0]);
  W.forEach((w, i) => L.push(sfkB(a, w, Z[i], { wt: i === W.length - 1 ? 14 : 10, str: i === W.length - 1 ? 1.7 : 1.05, big: true, ranged: true, swZ: i + 1, swE: i === W.length - 1 }))); sfkSet(F, a, K, L, Object.assign(a.sf, { P, fl, sea: true, past: true, T, Q, turns, D: 0, home: { at: 1.3, dur: 0.9 } }));
}
// the wave: where the foot of it is, how high and how wide it has got, and how far over its lip has come (0 to 1). s seconds into the move
function swmWaveX(S, s) {
  const { W0, V0, far: E } = S, R = clamp((s - W0) / (V0 - W0), 0, 1), k = clamp((s - V0) / (E - V0), 0, 1), z = S.Z[S.Z.length - 1].x, f = S.Z[0].x, W = S.W; let x = lerp(AW + 30, AW - 150, easeOut(R)); if (s > V0) x = s < W[0] ? lerp(AW - 150, f - 10, Math.pow((s - V0) / (W[0] - V0), 1.35)) : lerp(f - 10, z - 34, W.length > 1 ? clamp((s - W[0]) / (E - W[0]), 0, 1) : 0); const d = s > E ? s - E : 0; return { x: x - d * 60, H: 208 * smooth(R) * (1 + 0.05 * k), W: lerp(150, 250, R) + 40 * k, c: clamp(R * 0.45 + smooth(clamp((s - V0) / Math.max(0.3, W[0] - V0), 0, 1)) * 0.55, 0, 1), d };
}
const swmOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], SWM_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  swmCrawl: Object.assign({ name: 'Front Crawl', who: 'swimmer', ranged: true, delay: 1.05, prep: swmCrawlPlan, lead: [], blows: swmOne, tail: [[0.2, 'crL', 0.18], [0.44, 'idle', 0.22]], end: 1.2 }, SWM_ROW),
  swmFly: Object.assign({ name: 'Butterfly', who: 'swimmer', ranged: true, delay: 1.1, prep: swmFlyPlan, lead: [], blows: swmOne, tail: [[0.18, 'bfE', 0.14, 'out'], [0.5, 'idle', 0.26]], end: 1.28, camTall: 130 }, SWM_ROW),
  swmBack: Object.assign({ name: 'Backstroke', who: 'swimmer', ranged: true, delay: 1.0, prep: swmBackPlan, lead: [], blows: swmOne, tail: [[0.2, 'bkH', 0.16], [0.56, 'bkA', 0.24], [0.8, 'idle', 0.2]], end: 1.48 }, SWM_ROW),
  swmTurn: { name: 'Tumble Turn', who: 'swimmer', ranged: true, delay: 1.05, prep: swmTurnPlan, lead: [], blows: swmOne, tail: [[0.1, 'tbD2', 0.09], [0.18, 'tbE', 0.07, 'in'], [0.44, 'tbF', 0.2], [0.8, 'idle', 0.24]], end: 0.9 },
  swmBoard: { name: 'Diving Board', who: 'swimmer', ranged: true, delay: 1.2, prep: swmBoardPlan, lead: [], blows: swmOne, tail: [[0.09, 'dvX', 0.08], [0.66, 'dvX', 0], [0.72, 'idle', 0.001]], end: 1.4, camTall: 230 },
  swmSave: { name: 'Lifesaver', who: 'swimmer', ranged: true, delay: 1.05, prep: swmSavePlan, lead: [], blows: swmOne, tail: [[0.3, 'crL', 0.2], [0.5, 'idle', 0.2]], end: 1.0 },
  swmSea: Object.assign({ name: 'THE CHANNEL', who: 'swimmer', ranged: true, delay: 1.5, prep: swmSeaPlan, lead: [], blows: swmOne, tail: [[0.34, 'rdC', 0], [0.7, 'upA', 0.2, 'out'], [1.0, 'up', 0.24]], end: 2.3, camTall: 250 }, SWM_ROW),
});
KITS.swimmer = { name: 'The Swimmer', art: 'swimmer', elite: true, hp: 2620, stats: { str: 68, mag: 30, def: 18, res: 18, spd: 30, eva: 0 }, stagger: 60, weak: ['storm'], resist: ['frost', 'water'], pickY: 30, moves: ['swmCrawl', 'swmFly', 'swmBack', 'swmTurn', 'swmBoard', 'swmSave', 'swmSea'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * SWM_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'swmSea'); } if (!u.mem.n) return sfkSay(u, 'swmCrawl'); if (u.mem.n === 1) return sfkSay(u, F.rng() < 0.5 ? 'swmFly' : 'swmTurn');
    return sfkPick(F, u, [['swmCrawl', 1], ['swmFly', 1.1], ['swmBack', 1], ['swmTurn', 1], ['swmBoard', sfkAgo(u, 'swmBoard') > 2 ? 1.2 : 0.2], ['swmSave', sfkAgo(u, 'swmSave') > 2 ? 1 : 0.2]]);
  } };
{
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    if (!swmIs(actor) || MOVES[id].who !== 'swimmer') return fs0.apply(this, arguments); const dive = !!actor.swUp && id !== 'swmSea'; if (actor.swB == null) actor.swB = SWM_AIR; const pd = MOVES[id].prep; void pd; actor.swDv = dive; if (dive || id === 'swmSea') actor.swB = SWM_AIR; if (dive) fightEmit(F, 'swmIn', { unit: actor }); actor.swUp = false; return fs0.apply(this, arguments);
  };
  for (const k of ['swmCrawl', 'swmFly', 'swmBack', 'swmTurn', 'swmBoard', 'swmSave']) { const p0 = MOVES[k].prep; MOVES[k].prep = (F, a) => { a.swDive = !!a.actor.swDv; a.actor.swDv = false; return p0(F, a); }; }
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = swmIs(u) && b.grade && !b.swSeen, h = b.tgt || a.target; if (!his) return fr0.apply(this, arguments); b.swSeen = true; const cl = b.grade === 'clean' && b.key !== 'dodge', S = a.sf || {};
    if (b.def.swS && !cl && b.key !== 'dodge') { b.swTow = true; sfkCut(a, b, [[0.14, 'svC', 0.12], [0.5, 'svD', 0.24], [0.86, 'svC', 0.26], [1.2, 'svD', 0.24], [1.36, 'svE', 0.1, 'in'], [1.6, 'crR', 0.2], [1.9, 'idle', 0.24]], 2.2, { past: [148, 0, 1.3] }); a.sf.fl = [[0, 1]]; }
    else if (b.def.swS) sfkCut(a, b, [[0.16, 'svA', 0.12, 'out'], [0.42, 'crL', 0.22], [0.72, 'crR', 0.24], [1.02, 'crL', 0.24], [1.3, 'idle', 0.22]], 1.34, { home: { at: 0.4, dur: 0.86 } });          // (nobody to tow: she swims back on her own)
    const r = fr0.apply(this, arguments); if (u.down) return r; if (cl && u.swB > 0 && !S.sea) { u.swB--; fightEmit(F, 'swmPop', { unit: u, n: u.swB, why: 'block' }); if (!u.swB) b.swOut = true; }
    if (b.swTow && h && !h.down) { fightPush(F, h, SWM_TOW, 'push'); fightEmit(F, 'swmTow', { unit: u, hero: h }); }
    if (b.i >= a.blows.length - 1) { if (S.sea) u.swB = 0; else if (u.swB > 0) { u.swB--; fightEmit(F, 'swmPop', { unit: u, n: u.swB, why: 'move' }); } if (u.swB <= 0) { u.swB = 0; u.swUp = true; const k = a.blows.some(q => q.swOut); fightEmit(F, 'swmUp', { unit: u, blocked: k }); if (k) fightPush(F, u, SWM_POP, 'push'); } } return r;
  };
  SFK_DMG.push((F, u) => (!swmIs(u) ? 1 : u.swUp ? SWM_OUT : SWM_UNDER)); sfkFights('swimmer', 'The Swimmer', { low: 0.29, x: 470 }); SFK_STAT.push((F, u, add) => { if (!swmIs(u)) return; if (u.swUp) add('swmUp', 1); else add('swmAir', u.swB ?? SWM_AIR); }); SFK_AUTO.push((F, u, id, m, t) => (swmIs(t) ? (t.swUp ? 26 : -8) : 0));
  sfkGloss([
    { id: 'swmAir', name: 'Under the Fog', icon: 'swmAir', short: 'Hits do a third while she is under. The number is how much breath she has left.', full: 'The Swimmer is under the fog, so hits on her do about a third. Each move she makes uses one breath, and each clean block knocks one more out of her. When she has none left she has to come up.' },
    { id: 'swmUp', name: 'Out of Breath', icon: 'swmUp', short: 'She has come up for air. Hits do 35% more until her next turn.', full: 'The Swimmer ran out of breath and came up coughing. Hits on her do 35% more damage. On her next turn she takes a breath and goes under again.' },
  ]);
}
