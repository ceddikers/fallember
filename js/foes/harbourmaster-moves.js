'use strict';
// THE HARBOUR MASTER (area 4 act 3's boss, docs/plan/75-area-4-enemies.md 6.3): her moves, her rule, her mind (data and engine only: tools load this without a page).
// Drawn in harbourmaster.js, effects in harbourmaster-fx.js. Her second half, once the giant has turned round: harbourmaster2-moves.js. Every name starts with hbm.
// How a move is laid out: js/foes/porter-moves.js (twn). The pier's own rule, HEAVE: heave-moves.js.
//
// She has run this harbour for forty years and every boat in it has been late since the water went. The giant does what she tells it. She told it to pull until the boats
// come in, and she has never told it to stop.
//
// HER RULE: ORDERS. Every third move she blows her whistle at the giant, and strikes as she blows. Block that blow clean and the whistle goes wrong: it didn't hear.
// Otherwise it does what she said, straight away, before anybody else moves:
//   hbmWHaul  Haul    short, short        it pulls the whole pier (a heave, and a miss hurts everyone)
//   hbmWLift  Lift    long                 -> hbmLift  Everything Rolls     up goes the end of the pier, and down come the barrels (3)
//   hbmWHand  Hand    short, long          -> hbmHand  The Giant's Hand     flat, on whoever its shadow has stopped over (2)
//
//   hbmCatch  Hook and Chain          round and round over her head, out past you, and back the other way (2)
//   hbmLoad   Swing the Load          a grand piano somebody ordered. She does it with one finger (3)
//   hbmChart  Plot a Course           she lays the chart down under you and walks across it on her dividers (4)
//   hbmLate   You're Late             she looks at her watch. When it gets to the hour, she's there (1)
//   hbmRope   Cast Off                three chops, and a rope as thick as she is goes across everybody (the one row sweep)
//   hbmMine   In My Harbour?          three quick ones with the chart rolled up (3)

const HBM_HALF = 0.58, HBM_LAST = 0.22, HBM_ROUND = 2, HBM_HAUL = 0.12;
const hbmIs = u => !!u && u.kind === 'harbourmaster';
const HBM_LT = { wt: 5, str: 0.6 }, HBM_MD = { wt: 7, str: 0.85 }, HBM_HV = { wt: 11, str: 1.35, big: true };
const HBM_BT = {
  hbmW: [[0.62], [0.9], [0.48]], hbmLift: [[1.75, 0.5, 0.95], [2.0, 0.85, 0.5], [1.6, 0.7, 0.7]], hbmHand: [[1.45, 1.25], [1.95, 0.95], [1.3, 1.6]], hbmCatch: [[1.5, 0.92], [1.85, 0.74], [1.32, 1.2]], hbmLoad: [[1.7, 0.95, 1.35], [1.9, 1.25, 1.1], [1.6, 0.85, 1.75]],
  hbmChart: [[0.62, 0.62, 0.9], [0.5, 0.86, 0.72], [0.8, 0.5, 1.15]], hbmLate: [[3, 0.5], [4, 0.42], [2, 0.66], [3, 0.6]], hbmRope: [[0.42, 0.42, 0.62], [0.55, 0.36, 0.8], [0.36, 0.36, 0.95]], hbmMine: [[0.34, 0.62], [0.52, 0.42], [0.3, 0.9]],
};
const hbmBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? HBM_HV : HBM_MD)), hbmTail = (n, t = 0.34, r = 'run') => [[t, n, 0], [t + 0.2, r, 0.18], [t + 0.8, r, 0], [t + 1.04, 'idle', 0.24]];

// ---------------------------------------------------------------- the whistle. o: which order. S: when each blast starts and how long it is
const HBM_ORD = { haul: { S: [[0.44, 0.13], [0.7, 0.13]], sg: 'sgHaul', a: 'hkA', c: 'hkC', f: 'hkF' }, lift: { S: [[0.44, 0.62]], sg: 'sgLift', a: 'hkUA', c: 'hkUC', f: 'hkUF' }, hand: { S: [[0.44, 0.13], [0.7, 0.46]], sg: 'sgHand', a: 'hkA', c: 'hkC', f: 'hkF' } };
const hbmWPlan = o => function (F, a) {
  const u = a.actor, g = twnOnly(a), O = HBM_ORD[o], [w] = jgBeat(F, a, HBM_BT.hbmW), y = twnGy(a, g, 1), e = O.S[O.S.length - 1], s = e[0] + e[1], T = s + 0.36 + w, X = g.x + 44, K = [[0.24, 'wsA', 0.2]]; a.hbmO = o;
  for (const [t, d] of O.S) K.push([t, 'wsB', 0.05, 'in'], [t + d, 'wsB', 0], [t + d + 0.08, 'wsA', 0.07]); K.push([s + 0.2, O.sg, 0.14, 'in'], [T - 0.52, O.sg, 0], [T - 0.4, 'runW', 0.12], [T - 0.26, 'runW', 0], [T - 0.1, O.a, 0.16], [T, O.c, 0.07, 'in'], [T + 0.13, O.f, 0.12, 'out']);
  a.hbm = { o, S: O.S, g }; twnSet(F, a, { P: [[0.06, u.x, 0], [T - 0.52, u.x, 0], [T - 0.08, X + 16, y, 'in'], [T, X, y, 'in'], [T + 0.2, X + 4, y]], fl: [[0, 1]], home: { at: 0.34, dur: 0.5, face: 0 } }, K, [twnB(a, T, g, Object.assign({ pk: 'hook' }, HBM_MD, { str: 1 }))]);
};
// ---- and what it does
// barrels: T when each one gets there; S when it comes over the end of the pier
function hbmLiftPlan(F, a) { const W = jgWho(F, a, 3), G = jgBeat(F, a, HBM_BT.hbmLift), T = [G[0], G[0] + G[1], G[0] + G[1] + G[2]]; a.hbm = { W, T, end: T[2] }; twnSet(F, a, { P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }, [[0.16, 'sgLift', 0.14], [T[2] - 0.2, 'sgLift', 0], [T[2] + 0.3, 'wsA', 0.24]], T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'barrel', far: true, hbmN: i }, i === 2 ? HBM_HV : HBM_MD, i === 2 ? { str: 1.1 } : { str: 0.8 })))); }
// the shadow goes over all three of them, slower and slower, and stops
function hbmHandPlan(F, a) { const A = twnAll(F, a), W = jgWho(F, a, 2), G = jgBeat(F, a, HBM_BT.hbmHand), T = [G[0], G[0] + G[1]]; a.hbm = { W, T, A, seed: Math.floor(F.rng() * 1e6) }; twnSet(F, a, { P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }, [[0.16, 'sgHand', 0.14], [T[0], 'sgHand', 0], [T[0] + 0.3, 'sgLift', 0.2], [T[1] - 0.12, 'sgLift', 0], [T[1], 'sgHand', 0.08, 'in'], [T[1] + 0.3, 'sgHand', 0], [T[1] + 0.5, 'wsA', 0.2]], T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'palm', far: true, hbmN: i }, HBM_HV, { str: i ? 1.15 : 0.95 })))); }

// ---------------------------------------------------------------- her own work
// R: she lets go; A: past the first of them; m: as far as it goes; B: the second, from behind; C: back in her hand
function hbmCatchPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [t0, g] = jgBeat(F, a, HBM_BT.hbmCatch), A = t0 + 0.5, R = A - 0.24, B = A + g, m = A + Math.min(0.26, g * 0.4), C = B + 0.3, X = u.x - 58, y = twnGy(a, W[0], 0) * 0.5; a.hbm = { W, R, A, B, m, C, X, y: [u.y + twnGy(a, W[0], 0), u.y + twnGy(a, W[1], 0)] };
  const K = [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.56, 'ctA', 0.2], [R - 0.2, 'ctA', 0], [R - 0.05, 'ctW', 0.16], [R, 'ctT', 0.07, 'in'], [m, 'ctT', 0], [m + 0.12, 'ctP', 0.12, 'in'], [C - 0.12, 'ctP', 0], [C, 'ctK', 0.12], [C + 0.2, 'ctK', 0]];
  twnSet(F, a, { after: true, P: [[0.06, u.x, 0], [0.4, X, y, 'walk'], [R - 0.06, X + 6, y], [R, X - 6, y, 'in'], [m + 0.08, X - 6, y], [B, X + 12, y], [C, X + 14, y]], fl: [[0, 1]], home: { at: 0.7, dur: 0.44 } }, K, [twnB(a, A, W[0], Object.assign({ pk: 'hook', far: true }, HBM_MD, { str: 1 })), twnB(a, B, W[1], Object.assign({ pk: 'hook', far: true, hstBack: true }, HBM_HV, { str: 1.2 }))]);
}
// the piano: over from the right, through one of you, round behind you all, back through another; up; and she points at the floor
function hbmLoadPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, HBM_BT.hbmLoad), A = G[0], B = A + G[1], C = B + G[2]; a.hbm = { W, A, B, C, drop: C - 0.26 };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.4, u.x + 22, 0, 'walk']], fl: [[0, 1]], home: { at: 0.8, dur: 0.44 } }, [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.56, 'ldU', 0.18], [A - 0.5, 'ldU', 0], [A - 0.28, 'ldB', 0.2], [A, 'ldC', 0.12, 'in'], [A + 0.2, 'ldC', 0], [B - 0.26, 'ldB', 0.24], [B, 'ldC', 0.12, 'in'], [B + 0.3, 'ldU', 0.24], [C - 0.32, 'ldU', 0], [C - 0.24, 'ldD', 0.07, 'in'], [C + 0.4, 'ldD', 0]], [twnB(a, A, W[0], Object.assign({ pk: 'piano', far: true, hbmN: 0 }, HBM_MD, { str: 0.9 })), twnB(a, B, W[1], Object.assign({ pk: 'piano', far: true, hbmN: 1 }, HBM_MD, { str: 0.9 })), twnB(a, C, W[2], Object.assign({ pk: 'piano', far: true, hbmN: 2 }, HBM_HV, { str: 1.4 }))]);
}
// on her dividers: each step comes down on somebody. Q: where each leg stands, and from when; she's on the hinge, wherever that is
const HBM_DIV = 104;
function hbmDiv(Q, s, up) {          // the two feet and the top, s seconds in. Q: [sec it lands, leg, x, y], in order
  const at = l => { let a = null, b = null; for (const q of Q) if (q[1] === l) { if (q[0] <= s) a = q; else { b = q; break; } } if (!a) return { x: b[2], y: b[3], z: 0 }; if (!b) return { x: a[2], y: a[3], z: 0 }; const d = Math.min(0.42, b[0] - a[0] - 0.06), k = clamp((s - b[0] + d) / d, 0, 1), e = k * k * (3 - 2 * k), z = k < 0.72 ? Math.sin(k / 0.72 * Math.PI / 2) * 46 : 46 * (1 - Math.pow((k - 0.72) / 0.28, 1.8)); return { x: lerp(a[2], b[2], Math.min(1, e * 1.12)), y: lerp(a[3], b[3], e), z }; };
  const A = at(0), B = at(1), dx = Math.abs(A.x - B.x) / 2, h = Math.sqrt(Math.max(900, HBM_DIV * HBM_DIV - dx * dx)); return { A, B, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, h: (h + (A.z + B.z) * 0.22) * up };
}
function hbmChartPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, HBM_BT.hbmChart), T = [2.35]; for (const g of G) T.push(T[T.length - 1] + g); const hs = i => [W[i].x + 2, W[i].y + 2], X = u.x - 46, Q = [[0, 0, X - 4, u.y + 3], [0, 1, X + 20, u.y + 3]], mid = (hs(0)[0] + X) / 2 + 30; Q.push([T[0] - 0.62, 0, mid, u.y + 4], [T[0], 1, ...hs(0)], [T[1], 0, ...hs(1)], [T[2], 1, ...hs(2)], [T[3], 0, ...hs(3)]);
  const on = 1.36, off = T[3] + 0.3, P = [[0.06, u.x, 0], [0.4, X, 0, 'walk'], [on - 0.26, X + 8, 0]]; for (let s = on; s <= T[3] + 0.001; s += 0.05) { const q = hbmDiv(Q, s, 1); P.push([s, q.x, q.y - u.y, 'lin', q.h - 4]); } { const q = hbmDiv(Q, T[3], 1); P.push([T[3], q.x, q.y - u.y, 'lin', q.h - 4], [off, q.x + 4, q.y - u.y, 'lin', q.h - 6]); }
  const K = [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.52, 'chU', 0.16], [0.86, 'chU', 0], [1.02, 'dvA', 0.16], [on - 0.18, 'dvT', 0.14], [on, 'dvS', 0.16]]; T.forEach((t, i) => { K.push([t - 0.1, i % 2 ? 'dvL' : 'dvR', 0.2], [t, 'dvD', 0.08, 'in'], [t + 0.16, 'dvS', 0.14]); }); K.push([off, 'dvS', 0], [off + 0.16, 'jpT', 0.14], [off + 0.5, 'jpT', 0], [off + 0.58, 'jpL', 0.08, 'in']);
  a.hbm = { W, T, Q, on, off, X, lay: [0.56, 1.0] }; twnSet(F, a, { after: true, P, fl: [[0, 1]], home: { at: 0.3, dur: 0.3, face: 1, hop: 30 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'point', far: true, hbmN: i }, i === 3 ? HBM_HV : HBM_LT, i === 3 ? { str: 1.15 } : { str: 0.68 }))));
}
// n ticks, d apart; on the hour she's there. She doesn't move until the last one
function hbmLatePlan(F, a) {
  const u = a.actor, g = twnOnly(a), [n, d] = jgBeat(F, a, HBM_BT.hbmLate), y = twnGy(a, g, 1), t0 = 1.3, H = t0 + n * d, X = g.x + 46, L = []; for (let i = 0; i < n; i++) L.push(t0 + i * d); a.hbm = { g, L, H, n, d };
  const K = [[0.26, 'ltA', 0.22], [0.66, 'ltA', 0], [0.8, 'ltB', 0.14], [1.02, 'ltB', 0], [1.2, 'ltA', 0.16], [t0 + 0.06, 'ltA', 0]]; for (let i = 1; i < n; i++) K.push([L[i], 'ltR', i === 1 ? 0.2 : 0.06, 'in'], [L[i] + d * 0.45, 'ltR2', 0.08]); K.push([H - 0.2, 'ltR2', 0.08], [H - 0.08, 'ltRun', 0.08], [H, 'ltC', 0.07, 'in'], [H + 0.14, 'ltF', 0.12, 'out']);
  twnSet(F, a, { P: [[0.06, u.x, 0], [H - 0.24, u.x + 5, 0], [H - 0.03, X + 14, y, 'in'], [H, X, y, 'in'], [H + 0.2, X + 5, y]], fl: [[0, 1]], home: { at: 0.4, dur: 0.6, face: 0 } }, K, [twnB(a, H, g, Object.assign({ pk: 'hook' }, HBM_HV, { str: 1.9 }))]);
}
function hbmRopePlan(F, a) {
  const u = a.actor, A = twnAll(F, a), G = jgBeat(F, a, HBM_BT.hbmRope), C = [0.86, 0.86 + G[0], 0.86 + G[0] + G[1]], T = C[2] + G[2], Q = A.slice().sort((p, q) => q.x - p.x || p.y - q.y), gap = 0.0, K = [[0.2, 'run', 0.16], [0.42, 'run', 0]]; C.forEach((t, i) => K.push([t - 0.12, 'coA', i ? 0.16 : 0.24], [t, 'coC', 0.06, 'in'], [t + 0.1, 'coC', 0])); K.push([C[2] + 0.16, 'coD', 0.1, 'in'], [T + 0.3, 'coD', 0]);
  a.hbm = { C, T, X: u.x + 26 }; twnSet(F, a, { P: [[0.06, u.x, 0], [0.46, u.x + 50, 9, 'walk']], fl: [[0, 0], [0.5, 1]], home: { at: 0.6, dur: 0.44 } }, K, Q.map((h, i) => twnB(a, T + i * gap, h, Object.assign({ pk: 'rope', far: true, crash: true }, HBM_HV, { str: 1.05 }))));
}
function hbmMinePlan(F, a) {
  const u = a.actor, g = twnOnly(a), [g1, g2] = jgBeat(F, a, HBM_BT.hbmMine), A = 1.6, B = A + g1, C = B + g2, y = twnGy(a, g, 1), X = g.x + 44; a.hbm = { g, A, B, C, un: 0.5 };
  twnSet(F, a, { P: [[0.06, u.x, 0], [1.0, X + 24, y, 'walk'], [A - 0.12, X + 12, y], [A, X - 9, y, 'in'], [B, X - 4, y], [C - 0.1, X + 9, y], [C, X, y, 'in'], [C + 0.2, X + 3, y]], fl: [[0, 1]], home: { at: 0.4, dur: 0.6, face: 0 } }, [[0.2, 'im0', 0.18], [0.3, 'im0', 0], [0.5, 'walkC', 0.16], [0.94, 'walkC', 0], [1.14, 'imT', 0.14], [A - 0.22, 'imT', 0], [A - 0.08, 'imA', 0.14], [A, 'im1', 0.06, 'in'], [B - 0.1, 'im2a', 0.12], [B, 'im2', 0.06, 'in'], [C - 0.12, 'im3a', Math.min(0.3, g2 * 0.5)], [C, 'im3', 0.06, 'in'], [C + 0.14, 'im3f', 0.12, 'out']],
    [twnB(a, A, g, Object.assign({ pk: 'chart' }, HBM_LT, { str: 0.55 })), twnB(a, B, g, Object.assign({ pk: 'chart' }, HBM_LT, { str: 0.6 })), twnB(a, C, g, Object.assign({ pk: 'chart' }, HBM_HV, { str: 1.15 }))]);
}
const HBM_ROW = { ranged: true, spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  hbmWHaul: { name: 'Whistle: Haul', who: 'harbourmaster', ranged: true, delay: 0.7, hint: 'Block it clean and the giant doesn\'t hear her', prep: hbmWPlan('haul'), lead: [], blows: hbmBare(1), tail: hbmTail('hkF'), end: 1.4, camTall: 104 },
  hbmWLift: { name: 'Whistle: Lift', who: 'harbourmaster', ranged: true, delay: 0.7, hint: 'Block it clean and the giant doesn\'t hear her', prep: hbmWPlan('lift'), lead: [], blows: hbmBare(1), tail: hbmTail('hkUF'), end: 1.4, camTall: 104 },
  hbmWHand: { name: 'Whistle: Hand', who: 'harbourmaster', ranged: true, delay: 0.7, hint: 'Block it clean and the giant doesn\'t hear her', prep: hbmWPlan('hand'), lead: [], blows: hbmBare(1), tail: hbmTail('hkF'), end: 1.4, camTall: 104 },
  hbmLift: Object.assign({ name: 'Everything Rolls', who: 'harbourmaster', delay: 0, prep: hbmLiftPlan, lead: [], blows: hbmBare(3), tail: [[0.5, 'wsA', 0], [0.8, 'idle', 0.24]], end: 1.1, camTall: 130 }, HBM_ROW),
  hbmHand: Object.assign({ name: 'The Giant\'s Hand', who: 'harbourmaster', delay: 0, prep: hbmHandPlan, lead: [], blows: hbmBare(2), tail: [[0.5, 'wsA', 0], [0.8, 'idle', 0.24]], end: 1.1, camTall: 150 }, HBM_ROW),
  hbmCatch: Object.assign({ name: 'Hook and Chain', who: 'harbourmaster', delay: 1.1, prep: hbmCatchPlan, lead: [], blows: hbmBare(2), tail: [[0.56, 'ctK', 0], [0.78, 'run', 0.18], [1.04, 'run', 0], [1.24, 'idle', 0.2]], end: 1.28, camTall: 120 }, HBM_ROW),
  hbmLoad: Object.assign({ name: 'Swing the Load', who: 'harbourmaster', delay: 1.2, prep: hbmLoadPlan, lead: [], blows: hbmBare(3), tail: [[0.44, 'ldD', 0], [0.7, 'ltA', 0.24], [0.84, 'run', 0.16], [1.14, 'run', 0], [1.36, 'idle', 0.22]], end: 1.4, camTall: 150 }, HBM_ROW),
  hbmChart: Object.assign({ name: 'Plot a Course', who: 'harbourmaster', delay: 1.2, prep: hbmChartPlan, lead: [], blows: hbmBare(4), tail: [[0.3, 'dvS', 0], [0.46, 'jpT', 0.14], [0.56, 'jpT', 0], [0.62, 'jpL', 0.06, 'in'], [0.8, 'jpL', 0], [1.04, 'idle', 0.24]], end: 1.08, camTall: 190 }, HBM_ROW),
  hbmLate: { name: 'You\'re Late', who: 'harbourmaster', ranged: true, delay: 1.1, prep: hbmLatePlan, lead: [], blows: hbmBare(1), tail: hbmTail('ltF', 0.36), end: 1.44, camTall: 110 },
  hbmRope: { name: 'Cast Off', who: 'harbourmaster', ranged: true, spread: 'row', mix: true, delay: 1.25, prep: hbmRopePlan, lead: [], blows: hbmBare(3), tail: [[0.36, 'coD', 0], [0.6, 'run', 0.2], [0.98, 'run', 0], [1.2, 'idle', 0.22]], end: 1.24, camTall: 110 },
  hbmMine: { name: 'In My Harbour?', who: 'harbourmaster', ranged: true, delay: 1.0, prep: hbmMinePlan, lead: [], blows: hbmBare(3), tail: [[0.34, 'im3f', 0], [0.54, 'imT', 0.18], [0.66, 'walkC', 0.12], [1.02, 'walkC', 0], [1.26, 'idle', 0.24]], end: 1.3, camTall: 104 },
});

// ---------------------------------------------------------------- the rule: heard, or not
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments); if (a.hbmO && b.grade === 'clean' && !a.hbmCut) { a.hbmCut = true; fightEmit(F, 'hbmCut', { unit: a.actor, order: a.hbmO }); } return r; };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act; if (a && a.hbmO && a.actor && !a.actor.down && !a.hbmCut) F.hbmOrder = { u: a.actor, o: a.hbmO }; if (a && (a.id === 'hbmLift' || a.id === 'hbmHand')) a.free = true; return fe0(F); };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const O = F.hbmOrder; if (O && !F.over && !F.script) {
      F.hbmOrder = null; const L = F.living('hero').filter(h => !h.off); if (!O.u.down && L.length) { fightEmit(F, 'hbmHeard', { unit: O.u, order: O.o }); if (O.o === 'haul') { F.hbmBig = true; if (!hvNow(F)) F.hbmBig = false; } else { fightStart(F, O.u, O.o === 'lift' ? 'hbmLift' : 'hbmHand', L[Math.floor(F.rng() * L.length)]); if (F.act) { F.act.free = true; F.act.hasted = true; } return; } }
    }
    return nt0(F);
  };
}
// a haul she ordered is no ordinary one: whoever lets go gets hurt
function hbmAfter(F, u, g) { if (!F.hbmBig) return; F.hbmBig = false; if (g === 'miss') for (const h of F.living('hero').filter(q => !q.off)) { const n = Math.min(h.hp - 1, Math.round(h.hpMax * HBM_HAUL)); if (n > 0) { h.hp -= n; fightEmit(F, 'hvSlid', { unit: h, dmg: n }); } } }

// ---------------------------------------------------------------- her mind: an order, then HBM_ROUND moves of her own
function hbmAi(F, u) {
  const m = u.mem; if (typeof hbm2Ai === 'function') { const id = hbm2Ai(F, u); if (id) return id; }
  if (m.hbmW == null) m.hbmW = 0; if (m.hbmW <= 0) { m.hbmW = HBM_ROUND; const L = ['hbmWHand', 'hbmWLift', 'hbmWHaul'].filter(k => k !== m.hbmO); return (m.hbmO = m.hbmO ? L[Math.floor(F.rng() * L.length)] : 'hbmWHand'); } m.hbmW--;
  const row = F.living('hero').length > 1; return twnPick(F, u, [['hbmCatch', row ? 1.1 : 0.7], ['hbmLoad', row ? 1.1 : 0.6], ['hbmChart', row ? 1.1 : 0.5], ['hbmLate', 1], ['hbmRope', row ? 0.8 : 0.3], ['hbmMine', 1.1]].concat(typeof hbm2List === 'function' ? hbm2List(F, u) : []));
}
KITS.harbourmaster = { name: 'The Harbour Master', art: 'harbourmaster', boss: true, hp: 36000, stats: { str: 102, mag: 66, def: 30, res: 28, spd: 38 }, stagger: 92, weak: ['storm'], resist: ['water'], immune: ['sleep', 'frozen', 'confused', 'doom'], hvAfter: hbmAfter,
  moves: ['hbmWHaul', 'hbmWLift', 'hbmWHand', 'hbmLift', 'hbmHand', 'hbmCatch', 'hbmLoad', 'hbmChart', 'hbmLate', 'hbmRope', 'hbmMine'], ai: hbmAi };
// (to try her: tools/film.html?fight=hbmAct. hbmHalf, hbmFace, hbmLow: her second half)
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.harbourmaster = { name: 'The Harbour Master', field: 'pierend', heroes: H(), enemies: [{ kind: 'harbourmaster', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { const A = FIGHTS.hbmAct = withParty(FIGHTS.harbourmaster, two, []); FIGHTS.hbmHalf = Object.assign({}, A, { hbmHp: 0.51 }); FIGHTS.hbmFace = Object.assign({}, A, { hbmHp: 0.48, hbmUp: true, field: 'pierface' }); FIGHTS.hbmLow = Object.assign({}, A, { hbmHp: 0.16, hbmUp: true, field: 'pierface' }); }
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(hbmIs); if (u) { if (def.hbmHp) u.hp = Math.round(u.hpMax * def.hbmHp); if (def.hbmUp) u.hbmHalf = true; } return F; };
}
