'use strict';
// THE HOST, the second half (docs/plan/75-area-4-enemies.md 6.2): the wall slides away and it's the ballroom. A hundred chairs, and nobody in any of them. He opens
// his eyes and sees it, and takes his gloves off. The first half: host-moves.js. How this looks: host2-fx.js. His rule goes on.
//
//   hstBall    The Ballroom             the next room comes in; he looks; the tray goes down on the floor; the gloves (once, at 58%)
//   hstWaltz   May I Have This Dance?   round and round one of you in three-time. He only ever hits on the one (4)
//   hstCarve   Carving                  a knife and a fork, and he has sharpened the knife (5)
//   hstSwing   The Big Light            across the room on it, and back, and off (3)
//   hstFeast   Dinner Is Served         under 22%, once: soup, fish, the roast, and pudding (10)

const HSG_TY = 238;          // (where the long table stands)
const HST2_BT = {
  hstWaltz: [[0.25, 3, 3, 3], [0.21, 3, 6, 3], [0.29, 3, 3, 6], [0.23, 6, 3, 3]], hstCarve: [[0.62, 0.52, 0.84, 1.0], [0.52, 0.52, 1.1, 0.72], [0.84, 0.52, 0.52, 1.25]], hstSwing: [[0.92, 0.86], [1.14, 0.8], [0.88, 1.2]],
  hstFeast: [[0.5, 1.55, 0.46, 0.46, 1.45, 1.0, 0.95, 1.7, 1.3], [0.46, 1.7, 0.56, 0.46, 1.4, 1.24, 0.82, 1.7, 1.85], [0.62, 1.55, 0.46, 0.74, 1.5, 0.96, 1.1, 1.7, 2.3]],
};
function hstBallPlan(F, a) {
  const u = a.actor; a.hst = { snap: 0.62, slide: [0.72, 2.1], open: a.t0 + 2.55, bare: a.t0 + 4.42, tray: 3.5, g: [4.0, 4.42] };
  a.tw = { P: [[0, u.x, 0]], fl: [[0, 1], [2.24, 0], [2.9, 1]], home: { at: 9, dur: 0.1 } };
  jgLead(a, [[0.22, 'snapA', 0.2], [0.5, 'snapA', 0], [0.62, 'snapB', 0.06, 'in'], [1.3, 'snapB', 0], [1.7, 'weB', 0.36], [2.05, 'weB', 0], [2.35, 'baL', 0.28], [2.8, 'baL', 0], [3.0, 'baR', 0.26], [3.24, 'baR', 0], [3.5, 'baT', 0.24], [3.64, 'baT', 0], [3.86, 'baG', 0.2], [4.0, 'baGb', 0.1, 'in'], [4.16, 'baG2', 0.14], [4.3, 'baG2', 0], [4.42, 'baG2b', 0.1, 'in'], [4.62, 'baG2b', 0], [4.86, 'baF', 0.22], [5.06, 'baF', 0], [5.3, 'idle', 0.22]]);
}
// N: the ones, in seconds; b: a beat. He goes half way round to each one, and all the way round to the last
function hstWaltzPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [b, ...n] = jgBeat(F, a, HST2_BT.hstWaltz), T1 = 2.0, N = [T1]; for (const k of n) N.push(N[N.length - 1] + k * b); const cy = twnGy(a, g, 0), Q = ang => [g.x + Math.cos(ang) * 43, cy + 1 + Math.sin(ang) * 15], A = [0, Math.PI, TAU, TAU * 2], P = [[0.06, u.x, 0], [0.7, g.x + 74, cy + 2, 'walk'], [1.3, g.x + 74, cy + 2], [T1 - 0.1, ...Q(0.1)], [T1, ...Q(0)]], fl = [[0, 1]], K = [[0.2, 'runN', 0.16], [0.64, 'runN', 0], [0.9, 'wzBow', 0.24], [1.26, 'wzBow', 0], [1.5, 'wzA', 0.22], [T1 - 0.13, 'wz1a', 0.18], [T1, 'wz1c', 0.07, 'in'], [T1 + 0.1, 'wz1c', 0]];
  for (let i = 1; i < 4; i++) { const s = N[i - 1], e = N[i], d = e - s, m = Math.round(d / b); for (let j = 1; j <= 8; j++) { const k = j / 8; P.push([lerp(s + 0.08, e, k), ...Q(lerp(A[i - 1], A[i], k)), 'lin']); } const turns = i === 3 ? 4 : 2; for (let j = 1; j <= turns; j++) fl.push([s + 0.08 + (d - 0.08) * (j - 0.5) / turns, (i + 1 + j + (i === 3 ? 1 : 0)) % 2 ? 1 : 0]); for (let j = 1; j < m; j++) K.push([s + j * b, j % 2 ? 'wzA' : 'wzB', b * 0.6]); const n2 = i === 3 ? 'wz4' : i === 2 ? 'wz3' : 'wz2'; K.push([e - 0.09, n2 + 'a', Math.min(0.14, b * 0.6)], [e, n2 + 'c', 0.07, 'in']); if (i < 3) K.push([e + 0.1, n2 + 'c', 0]); }
  K.push([N[3] + 0.14, 'wz4f', 0.13, 'out']); a.hst = { g, N, b, n: n.reduce((p, q) => p + q, 0), A }; const f2 = [[0, 1], [N[0] + 0.5 * (N[1] - N[0]), 0], [N[1] + 0.5 * (N[2] - N[1]), 1], [N[2] + 0.24 * (N[3] - N[2]), 0], [N[2] + 0.74 * (N[3] - N[2]), 1]];
  twnSet(F, a, { P, fl: f2, home: { at: 0.7, dur: 0.6, face: 0 } }, K, N.map((t, i) => twnB(a, t, g, Object.assign({ pk: 'step', hstN: i }, i === 3 ? HST_HV : i ? HST_MD : HST_LT, i < 3 ? { str: 0.7 } : { str: 1.2 }))));
}
function hstCarvePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 5), G = jgBeat(F, a, HST2_BT.hstCarve), T = [2.0]; for (const g of G) T.push(T[T.length - 1] + g); const P = [[0.06, u.x, 0], [1.6, u.x, 0]], K = [[0.24, 'crS', 0.2], [0.5, 'crS1', 0.1, 'in'], [0.72, 'crS2', 0.12, 'in'], [0.92, 'crS1', 0.1, 'in'], [1.06, 'crS2', 0.1, 'in'], [1.2, 'crS1', 0.09, 'in'], [1.46, 'crL', 0.2], [1.62, 'crL', 0]];
  T.forEach((t, i) => { const h = W[i], X = h.x + 52, y = twnGy(a, h, 1), n = ['cr1', 'cr2', 'cr3', 'cr1', 'cr5'][i], s = i ? T[i - 1] + 0.14 : 1.62, r = Math.min(0.34, (t - s) * 0.6), last = i === 4; P.push([s, i ? W[i - 1].x + 50 : u.x, i ? twnGy(a, W[i - 1], 1) : 0], [t - 0.11, X + (last ? 16 : 12), y, 'out'], [t, X, y, 'in']); if (t - s > 0.5) K.push([s + 0.1, 'crRun', 0.1], [t - 0.3, 'crRun', 0]); K.push([t - 0.09, n + 'a', last ? 0.22 : 0.13], [t, n + 'c', 0.06, 'in']); if (last) K.push([t + 0.14, 'cr5f', 0.12, 'out']); else K.push([t + 0.12, n + 'f', 0.11, 'out']); });
  a.hst = { W, T, S: [0.5, 0.72, 0.92, 1.06, 1.2] }; twnSet(F, a, { P, fl: [[0, 1]], home: { at: 0.6, dur: 0.66, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'blade', hstN: i }, i === 4 ? HST_HV : HST_LT, i === 4 ? {} : { str: 0.66 }))));
}
// a pendulum: it hangs from up here
const HST_LAMP = { x: 330, y: -210, len: 326 };
function hstSwingPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [g1, g2] = jgBeat(F, a, HST2_BT.hstSwing), A = 1.95, B = A + g1, C = B + g2, y = i => twnGy(a, W[i], 1), hang = 96, up = X => { const d = clamp((X - HST_LAMP.x) / HST_LAMP.len, -0.9, 0.9); return HST_LAMP.y + Math.sqrt(1 - d * d) * HST_LAMP.len; };          // (how far down the lamp is over a place)
  const z = (X, gy) => Math.max(4, u.y + gy - up(X) - 92 + 0) * 1, X0 = u.x + 34, a1 = 1.24, L = -30, m = (A + B) / 2 + 0.02, P = [[0.06, u.x, 0], [0.62, u.x + 74, 0, 'walk'], [0.86, u.x + 74, 0], [1.08, X0 + 24, 0, 'in'], [a1, X0, y(0) * 0.4, 'out', 66]], way = (x0, y0, x1, y1, s, e, ease) => { for (let j = 1; j <= 7; j++) { const k = j / 7, q = ease ? ease(k) : k, X = lerp(x0, x1, q), g = lerp(y0, y1, q); P.push([lerp(s, e, k), X, g, 'lin', lerp(66, -4, Math.sin(Math.min(1, Math.max(0, 1 - Math.abs(X - HST_LAMP.x) / 210)) * Math.PI / 2))]); } };
  way(X0, y(0) * 0.4, W[0].x + 40, y(0), a1 + 0.08, A, k => k * k * (1.5 - 0.5 * k)); way(W[0].x + 40, y(0), W[0].x - 46, (y(0) + y(1)) / 2, A + 0.02, m, k => 1 - Math.pow(1 - k, 1.7)); way(W[0].x - 46, (y(0) + y(1)) / 2, W[1].x - 28, y(1), m, B, k => k * k); const X2 = Math.max(W[2].x + 110, 356); P.push([B + 0.02, W[1].x - 26, y(1), 'lin', 8], [B + g2 * 0.34, X2 - 34, (y(1) + y(2)) / 2, null, 70], [B + g2 * 0.62, X2 - 20, y(2), 'out', 122], [C - 0.1, W[2].x + 56, y(2), null, 62], [C, W[2].x + 52, y(2), 'in', 0]);
  a.hst = { W, A, B, C, m, grab: a1, off: B + g2 * 0.34, X0 }; twnSet(F, a, { after: true, P, fl: [[0, 0], [0.7, 1], [m, 0], [B + g2 * 0.3, 1]], home: { at: 0.62, dur: 0.62, face: 0 } },
    [[0.2, 'runN', 0.16], [0.58, 'runN', 0], [0.8, 'swW', 0.14], [0.9, 'runN', 0.1], [1.04, 'runN', 0], [1.14, 'swJ', 0.08], [a1, 'swH', 0.1], [A - 0.14, 'swHb', 0.2], [A, 'swK', 0.08, 'in'], [A + 0.12, 'swK', 0], [m, 'swHb', 0.2], [B - 0.12, 'swHb', 0], [B, 'swK', 0.08, 'in'], [B + 0.12, 'swK', 0], [B + g2 * 0.34, 'swO', 0.14], [B + g2 * 0.62, 'swT', 0.12], [C - 0.12, 'swD', 0.12], [C, 'swL', 0.07, 'in'], [C + 0.14, 'swLf', 0.13, 'out']],
    [twnB(a, A, W[0], Object.assign({ pk: 'heel' }, HST_MD, { str: 1 })), twnB(a, B, W[1], Object.assign({ pk: 'heel', hstBack: true }, HST_MD, { str: 1 })), twnB(a, C, W[2], Object.assign({ pk: 'heel' }, HST_HV, { str: 1.45 }))]);
}
// DINNER IS SERVED. L: when each cover comes off
// how far the house has gone past them. t0 it sets off, v how quick, tS the cover comes down and it stops dead, tR to tE it goes the rest of the way home, all: the lot
function hsgAt(m, s) {
  if (s <= m.t0) return 0; const q = Math.min(s, m.tS) - m.t0; let d = q < 0.5 ? m.v * q * q : m.v * (q - 0.25); if (s > m.tS) { const k = Math.min(1, (s - m.tS) / 0.22); d += m.v * 0.22 * (k - k * k / 2); } if (s > m.tR) d += m.rest * smooth(clamp((s - m.tR) / (m.tE - m.tR), 0, 1)); return d;
}
// where a chair is: n counts along the table, w is where one is (in chairs)
const HSG_GAP = 160 / 3, hsgLead = (m, s) => 720 * Math.pow(1 - clamp((s - m.t0) / 0.58, 0, 1), 3) - 860 * Math.pow(clamp((s - m.tR - 0.1) / 0.8, 0, 1), 2), hsgChair = (m, s, n) => 6.7 + HSG_GAP * n - hsgAt(m, s) + hsgLead(m, s);
function hstFeastPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 9), G = jgBeat(F, a, HST2_BT.hstFeast), T = [4.75]; for (const g of G) T.push(T[T.length - 1] + Math.max(0.46, g)); const y = i => twnGy(a, W[i], 1), up = 36, S = 430, L = [T[0] - 0.95, T[2] - 0.95, T[5] - 0.98, T[8] - 0.95];
  // the house: seven windows go by, and it's back where it was
  const calm = typeof Settings !== 'undefined' && Settings.motion === 'reduced', all = calm ? 0 : 1469, rest = calm ? 0 : 140, mv = { t0: 0.86, tS: T[8], tR: T[9] + 2.2, tE: T[9] + 3.3, all, rest }; mv.v = (all - rest) / (mv.tS - mv.t0 - 0.25 + 0.11);
  // up on the table: from one silver lid to the next
  const dy = HSG_TY - u.y, B = [[1.5, calm ? 273 : 396], [1.96, calm ? 326 : 392], [2.42, calm ? 380 : 430], [2.88, calm ? 433 : 436]].reduce((L, [t, x]) => { const n = Math.max(L.length ? L[L.length - 1].n + 1 : 0, Math.round((x - hsgChair(mv, t, 0)) / HSG_GAP)); L.push({ t, n, x: hsgChair(mv, t, n) }); return L; }, []), hop = [30, 15, 18, 17], D = []; B.forEach((b, i) => D.push([b.t, b.x, dy, null, 41, hop[i]], [b.t + 0.1, b.x - mv.v * 0.1, dy, 'lin', 41]));
  const c1 = T[0] - 1.3, m = (T[5] + T[6]) / 2 + 0.05, r0 = T[4] + 0.42, P = [[0.06, u.x, 0], [1.16, u.x, 0], ...D, [c1, S, 4, null, 0, 26], [T[4] + 0.2, S, 4], [r0, S + 84, y(5), 'walk'], [r0 + 0.12, S + 84, y(5)], [r0 + 0.4, S + 30, y(5), 'in'], [r0 + 0.54, S + 2, y(5), null, up, 16], [T[5], W[5].x + 34, y(5), 'lin', up], [m - 0.12, -90, y(5), 'lin', up], [m - 0.1, -90, y(6)], [T[6], W[6].x - 34, y(6), 'lin', up], [T[6] + 0.16, W[6].x + 32, y(6), 'lin', up], [T[6] + G[6] * 0.5, W[7].x + 104, (y(6) + y(7)) / 2, 'out', 132], [T[7] - 0.1, W[7].x + 62, y(7), null, 66], [T[7], W[7].x + 60, y(7), 'in', 0], [T[7] + 0.34, W[7].x + 62, y(7)], [T[7] + 0.72, S, 6, null, 0, 40], [T[8] + 0.16, S, 6]];
  const g = W[8], X = g.x + 112, yy = twnGy(a, g, 6); P.push([T[9] - 0.62, X + 26, yy, 'walk'], [T[9] - 0.14, X + 30, yy], [T[9], X, yy, 'in']);
  const K = [[0.3, 'fsC', 0.2], [0.46, 'fsCc', 0.06, 'in'], [0.62, 'fsC', 0.1], [0.76, 'fsCc', 0.06, 'in'], [0.9, 'fsCc', 0], [1.14, 'swT', 0.2], [1.28, 'swO', 0.1], [B[0].t, 'fsS1', 0.12], [B[0].t + 0.12, 'fsS1', 0], [B[1].t - 0.14, 'fsS2', 0.14], [B[1].t + 0.1, 'fsS2', 0], [B[1].t + 0.24, 'fsD2', 0.1], [B[2].t, 'fsD1', 0.14], [B[2].t + 0.12, 'fsD1', 0], [B[2].t + 0.24, 'fsD2', 0.1], [B[3].t, 'fsD3', 0.14], [B[3].t + 0.12, 'fsD3', 0], [c1 - 0.26, 'swO', 0.16], [c1 - 0.08, 'swT', 0.12], [c1 + 0.08, 'fsA', 0.14], [L[0] - 0.08, 'fsA', 0], [L[0], 'fsU', 0.1, 'out'], [T[0] - 0.16, 'fsU', 0], [T[0], 'fsPa', 0.12, 'in'], [T[1] - 0.1, 'fsPb', 0.16], [T[1], 'fsPa', 0.1, 'in'], [T[1] + 0.14, 'fsPa', 0], [T[1] + 0.3, 'fsD2', 0.14], [T[1] + 0.48, 'fsA', 0.14], [L[1] - 0.06, 'fsA', 0], [L[1], 'fsU', 0.1, 'out'], [T[2] - 0.14, 'fsPb', 0.14], [T[2], 'fsPa', 0.08, 'in'], [T[3] - 0.1, 'fsPb', 0.14], [T[3], 'fsPa', 0.08, 'in'], [T[4] - 0.1, 'fsPb', 0.14], [T[4], 'fsPa', 0.08, 'in'],
    [T[4] + 0.3, 'runN', 0.14], [r0 - 0.1, 'runN', 0], [r0 + 0.1, 'fsR', 0.16], [r0 + 0.38, 'fsR', 0], [r0 + 0.46, 'swJ', 0.08], [r0 + 0.58, 'fsRd', 0.12], [m - 0.1, 'fsRd', 0], [m, 'fsRe', 0.1], [T[6] + 0.1, 'fsRe', 0], [T[6] + 0.24, 'swO', 0.12], [T[6] + G[6] * 0.5 + 0.04, 'swT', 0.14], [T[7] - 0.12, 'swD', 0.12], [T[7], 'swL', 0.07, 'in'], [T[7] + 0.14, 'swLf', 0.12, 'out'], [T[7] + 0.34, 'swLf', 0], [T[7] + 0.5, 'swO', 0.12], [T[7] + 0.72, 'fsA', 0.14], [L[3], 'snapA', 0.14], [L[3] + 0.12, 'snapB', 0.06, 'in'], [T[8] - 0.12, 'snapB', 0], [T[8], 'fsPa', 0.1, 'in'], [T[8] + 0.2, 'fsPa', 0], [T[8] + 0.36, 'runN', 0.14], [T[9] - 0.62, 'runN', 0], [T[9] - 0.4, 'glA', 0.18], [T[9] - 0.09, 'glB', 0.28], [T[9], 'glC', 0.08, 'in'], [T[9] + 0.16, 'glF', 0.14, 'out']];
  a.hst = { W, T, L, B, mv, calm, r0, m, up, S, c1, lay: 0.9, y: [y(5), y(6)], g, end: T[9] }; const wt = i => (i === 9 ? Object.assign({}, HST_HV, { str: 2.1, wt: 15 }) : i === 8 ? Object.assign({}, HST_HV, { str: 1.0 }) : i === 5 || i === 6 || i === 7 ? HST_LT : Object.assign({}, HST_LT, { str: 0.62 })), K9 = ['soup', 'soup', 'fish', 'fish', 'fish', 'roast', 'roast', 'heel', 'bell', 'gong'];
  twnSet(F, a, { after: true, P, fl: [[0, 1], [B[1].t + 0.2, 0], [B[1].t + 0.32, 1], [B[2].t + 0.2, 0], [B[2].t + 0.32, 1], [T[1] + 0.26, 0], [T[1] + 0.4, 1], [T[4] + 0.16, 0], [r0 + 0.02, 1], [m - 0.11, 0], [T[6] + 0.2, 1], [T[8] + 0.24, 1]], hid: [[m - 0.14, m - 0.08]], home: { at: 2.8, dur: 0.6, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[Math.min(i, 8)], Object.assign({ pk: K9[i], hstN: i, far: i !== 7 && i !== 9 }, i < 2 ? { el: 'fire' } : {}, wt(i)))));
}
Object.assign(MOVES, {
  hstBall: { name: 'The Ballroom', who: 'host', hint: 'Every chair is empty, and he has seen it', ranged: true, bare: true, delay: 0.5, prep: hstBallPlan, lead: [], blows: [], tail: [], end: 5.4 },
  hstWaltz: { name: 'May I Have This Dance?', who: 'host', ranged: true, delay: 1.15, prep: hstWaltzPlan, lead: [], blows: hstBare(4), tail: [[0.34, 'wz4f', 0], [0.62, 'wzE', 0.22], [0.78, 'runN', 0.16], [1.26, 'runN', 0], [1.5, 'idle', 0.24]], end: 1.54, camTall: 116 },
  hstCarve: { name: 'Carving', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: hstCarvePlan, lead: [], blows: hstBare(5), tail: [[0.36, 'cr5f', 0], [0.6, 'runN', 0.2], [1.2, 'runN', 0], [1.44, 'idle', 0.24]], end: 1.48, camTall: 152 },
  hstSwing: { name: 'The Big Light', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: hstSwingPlan, lead: [], blows: hstBare(3), tail: hstTail('swLf', 0.36, 'runN'), end: 1.5, camTall: 170 },
  hstFeast: { name: 'DINNER IS SERVED', who: 'host', ult: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, prep: hstFeastPlan, lead: [], blows: hstBare(10), tail: [[0.6, 'glF', 0], [0.98, 'fsLk', 0.34], [1.3, 'fsLk', 0], [1.52, 'fsLk2', 0.26], [1.68, 'fsLk2', 0], [1.86, 'fsN', 0.2], [2.52, 'fsN', 0], [2.72, 'fsLk', 0.2], [2.84, 'runN', 0.14], [3.4, 'runN', 0], [3.64, 'idle', 0.24]], end: 3.68, camTall: 150 },
});
KITS.host.phaseMove = (F, u) => !u.hstHalf && u.hp / u.hpMax <= HST_HALF ? 'hstBall' : null;
function hst2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, phase = KITS.host.phaseMove(F, u);
  if (phase) { u.hstHalf = true; m.hst2 = 0; return phase; }
  if (!u.hstHalf) return null;
  if (k <= HST_LAST && !m.hstUlt) { m.hstUlt = true; return twnDid(u, 'hstFeast'); } if (!m.hst2) { m.hst2 = 1; return twnDid(u, F.rng() < 0.5 ? 'hstWaltz' : 'hstCarve'); } return null;
}
const hst2List = (F, u) => (u.hstHalf ? [['hstWaltz', 1.7], ['hstCarve', F.living('hero').length > 1 ? 1.7 : 1], ['hstSwing', F.living('hero').length > 1 ? 1.6 : 0.8]] : []);
KITS.host.moves.push('hstBall', 'hstWaltz', 'hstCarve', 'hstSwing', 'hstFeast');
