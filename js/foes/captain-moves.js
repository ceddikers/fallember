'use strict';
// THE CAPTAIN (elite, area 4 act 1, plan 75): his moves, his rule, his mind (data and engine only). Drawn in captain.js, effects in captain-fx.js. Names start
// with cpt.
//
// He never left his ship. When it rotted from under him he kept the wheel, and he's still steering.
//
// HIS RULE: THE HEADING. The wheel has eight spokes and one of them is brass. u.cpN is how many spokes it has to go to the top (0: it's there).
//  - each of his moves turns it one spoke, and so does every hit he lands; each clean block turns it back one;
//  - with the brass one at the top, his next move is a BROADSIDE: the same move, and after it a gun out of the sand, heavier than all the rest. Then it's a long way
//    round again.
//
//   cptHard   Hard Over        bowls the wheel along the floor. It goes past, out of sight, and comes back
//   cptSpokes Spokes           gets one of you between the spokes, hangs on to it, and wrenches
//   cptCut    Cutlass          three plain good cuts
//   cptLash   Lash Her Down    gets on the wheel and rides it over somebody, and comes off it onto somebody else
//   cptOars   All Hands        stamps, and the crew he hasn't got puts its oars out
//   cptHold   Hold Fast        shoves you with the spinning wheel, and stays behind it: until his next turn it takes a part of what hits him and gives you some back. Block the
//                              shove clean and the wheel is knocked flat, and there's nothing to stay behind
//   cptDown   Going Down with Her   (once, under 30%) the floor tips, his ship's side comes up with its guns run out, and he rides down on you

const CPT_TOP = 7, CPT_LOW = 0.3, CPT_HOLD = 0.6, CPT_BACK = 0.25, CPT_FLY = 0.62, CPT_RIDE = 52;
const cptIs = u => !!u && u.kind === 'captain';
const CPT_BT = { cptHard: [[0.05, 1.3], [0.7, 1.75], [0.35, 2.25], [1.1, 1.4]], cptSpokes: [[0.1, 0.66], [0.55, 1.35], [0.3, 0.98]], cptCut: [[0.56, 0.95], [0.98, 0.52], [0.5, 1.35], [0.74, 0.74]], cptLash: [[0.35, 0.5], [1.05, 0.25], [0.6, 1.0]], cptOars: [[0.55, 0.95, 0.5], [0.95, 0.5, 0.8], [0.5, 0.55, 1.25]], cptHold: [0.3, 0.85, 1.45], cptDown: [[0.5, 0.5, 1.0], [1.0, 0.5, 0.5], [0.5, 1.0, 0.62]] };
// a walk: a few heavy steps
const cptGo = (P, t0, t1, x0, g0, x1, g1) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 42)); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
// the gun, if the brass spoke is at the top: his arm goes up while the port opens, and comes down
function cptGun(F, a, K, L, T, g) { if (!a.actor.cpBr) return null; const t = T + [1.0, 1.35, 1.7][Math.floor(F.rng() * 3)]; K.push([T + 0.44, 'brU', 0.24, 'out'], [t - 0.32, 'brU', 0], [t - 0.21, 'brD', 0.09, 'in'], [t + 0.05, 'brD', 0]); L.push(sfkB(a, t, g, { wt: 12, str: 1.35, big: true, cpB: true, ranged: true })); return t; }
const CPT_AFTER = [[0.36, 'brD', 0], [0.6, 'wkA', 0.22], [1.4, 'wkA', 0], [1.7, 'idle', 0.28]];
const cptSet = (F, a, K, L, o) => { sfkSet(F, a, K, L, o); if (o.gun) a.move = Object.assign({}, a.move, { tail: CPT_AFTER, end: 1.74 }); };

function cptHardPlan(F, a) {
  const u = a.actor, [w, back] = jgBeat(F, a, CPT_BT.cptHard), [A, B, C] = jgWho(F, a, 3), r = 0.94 + w, T1 = r + CPT_FLY, T2 = T1 + back, X = u.x - 18, K = [[0.34, 'hoA', 0.26], [0.66, 'hoB', 0.24, 'out'], [r - 0.16, 'hoB2', Math.max(0.05, r - 0.82), 'lin'], [r, 'hoC', 0.11, 'in'], [r + 0.12, 'hoC2', 0.1, 'out'], [r + 0.5, 'hoD', 0.26], ...Array.from({ length: Math.max(0, Math.floor((T2 - 0.3 - r - 0.5) / 0.56)) }, (_, i) => [r + 1.06 + 0.56 * i, i % 2 ? 'hoD' : 'hoD2', 0.24])], P = [[0.1, u.x, 0], [0.6, X, 0, 'step'], [r - 0.12, X + 5, 0], [r + 0.04, X - 24, 0, 'snap'], [T2 + 0.44, X - 24, 0], [T2 + 0.74, X + 12, 0, 'out']];
  const L = [sfkB(a, T1, A, { wt: 8, str: 1.0, big: true, cpW: 1 }), sfkB(a, T2, B, { wt: 8, str: 1.0, big: true, cpW: 2 })]; K.push([T2 + 0.3, 'hoE', 0.2], [T2 + 0.52, 'hoE', 0]); const gun = u.cpBr; if (gun) K.push([T2 + 0.58, 'hoF', 0.06, 'in'], [T2 + 0.84, 'hoF', 0]); const t = cptGun(F, a, K, L, T2 + (gun ? 0.5 : 0), C);
  cptSet(F, a, K, L, { P, fl: [[0, 1]], wh: { r, T1, T2, C: T2 + 0.55, A, B }, gun: t, home: { at: 0.8, dur: 0.6, steps: 1 } });
}
function cptSpokesPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, h] = jgBeat(F, a, CPT_BT.cptSpokes), T = 1.24 + w, T2 = T + h, gy = sfkGy(a, g, 1), X = g.x + 40, P = [[0.14, u.x, 0]], K = [[0.34, 'skA', 0.24], [0.9, 'skA', 0], [1.08, 'skB', 0.2, 'out'], [T - 0.07, 'skB2', Math.max(0.06, T - 1.16), 'lin'], [T, 'skC', 0.07, 'in'], [T + 0.09, 'skC2', 0.09, 'out'], [T + 0.3, 'skD', 0.2], [T2 - 0.09, 'skD2', Math.max(0.05, h - 0.4), 'lin'], [T2, 'skE', 0.08, 'in'], [T2 + 0.12, 'skF', 0.12, 'out']];
  cptGo(P, 0.14, 0.92, u.x, 0, X, gy); P.push([T - 0.08, X + 6, gy], [T, X - 5, gy, 'in'], [T2 - 0.1, X + 5, gy, 'lin'], [T2, X + 1, gy, 'in']); const L = [sfkB(a, T, g, { wt: 6, str: 0.75, cpS: 1 }), sfkB(a, T2, g, { wt: 11, str: 1.15, big: true, cpS: 2 })], t = cptGun(F, a, K, L, T2, jgWho(F, a, 2)[1]);
  cptSet(F, a, K, L, { P, fl: [[0, 1]], held: [T, T2], gun: t, home: { at: 0.62, dur: 0.86, steps: 4 } });
}
function cptCutPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [g1, g2] = jgBeat(F, a, CPT_BT.cptCut), far = Math.hypot(W[0].x - W[1].x, W[0].y - W[1].y) > 4, M = F.rng() < 0.5 ? [0, 0, 1] : [0, 1, 1], G = M.map(i => W[i]), mv = i => (far && M[i] !== M[i - 1] ? 0.34 : 0), T1 = 1.3, T2 = T1 + g1 + mv(1), T3 = T2 + g2 + mv(2), T = [T1, T2, T3], X = g => g.x + 36, Y = g => sfkGy(a, g, 1), P = [[0.3, u.x, 0]];
  cptGo(P, 0.3, 1.02, u.x, 0, X(G[0]) + 6, Y(G[0])); const K = [[0.26, 'cuA', 0.2], [0.42, 'cuB', 0.1, 'out'], [0.62, 'cuW', 0.16], [1.0, 'cuW', 0]];
  [['cu1', 0], ['cu2', 1], ['cu3', 2]].forEach(([n, i]) => { const t = T[i]; if (i === 2) { const s = T2 + 0.13, m = mv(2), x0 = X(G[1]) + 2, x1 = X(G[2]); K.push([s + 0.22 + m, 'cu3W', 0.18, 'out'], [t - 0.36, 'cu3V', Math.max(0.05, t - 0.36 - s - 0.24 - m), 'lin'], [t - 0.2, 'cu3A', 0.12, 'out'], [t - 0.07, 'cu3B', 0.12, 'lin'], [t, 'cu3C', 0.07, 'in'], [t + 0.1, 'cu3D', 0.1, 'out']); P.push([s, x0, Y(G[1])], [s + 0.2 + m, x1 + 16, Y(G[2]), m ? 'step' : null], [t - 0.36, x1 + 24, Y(G[2]), 'lin'], [t - 0.14, x1 + 12, Y(G[2]), 'out', 30], [t, x1 - 4, Y(G[2]), 'in', 0]); return; } const s = i ? T[i - 1] + 0.13 : 1.0, w = Math.max(0.1, t - 0.16 - s - 0.1); K.push([Math.min(t - 0.24, s + 0.22 + mv(i)), n + 'A', 0.16, 'out'], [t - 0.07, n + 'B', Math.min(0.5, w), 'lin'], [t, n + 'C', 0.07, 'in'], [t + 0.1, n + 'D', 0.1, 'out']); P.push([Math.max(s, t - 0.42), X(G[i ? i - 1 : 0]) + 2, Y(G[i ? i - 1 : 0])], [t - 0.1, X(G[i]) + (i === 2 ? 12 : 8), Y(G[i]), mv(i) ? 'step' : null, i === 2 ? 20 : 0], [t, X(G[i]) - 4, Y(G[i]), 'in', 0]); });
  const L = T.map((t, i) => sfkB(a, t, G[i], { wt: i === 2 ? 9 : 6, str: [0.6, 0.6, 1.0][i], big: i === 2, cpC: i })), t = cptGun(F, a, K, L, T3, jgWho(F, a, 3)[2]);
  cptSet(F, a, K, L, { P, fl: [[0, 1]], gun: t, home: { at: 0.66, dur: 0.86, steps: 4 } });
}
// on the wheel, over A and out past you all; turns it round out there; off it onto B
function cptLashPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [A, B, C] = jgWho(F, a, 3), [w1, w2] = jgBeat(F, a, CPT_BT.cptLash), up = 0.96, go = up + 0.2 + w1, T1 = go + 0.62, out = Math.max(62, R.x0 - 62), T1b = T1 + 0.42, lv = T1b + 0.2 + w2, T2 = lv + 0.56, Z = CPT_RIDE, x0 = u.x - 24, ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1);
  const P = [[0.1, u.x, 0], [0.62, u.x + 4, 0], [up, x0, 0, 'lin', Z, 30], [up + 0.24, x0 - 12, 0, null, Z], [lerp(up + 0.24, go, 0.6), x0 + 7, 0, null, Z], [go, x0 + 2, 0, null, Z], [T1, A.x + 2, ya, 'in', Z], [T1b, out, lerp(ya, yb, 0.5), 'out', Z], [lerp(T1b, lv, 0.6), out - 9, yb, null, Z], [lv, out, yb, null, Z], [T2, B.x - 37, yb, 'lin', 0, 58]];
  const K = [[0.3, 'laA', 0.24], [0.46, 'laA2', 0.12, 'in'], [0.62, 'laH', 0.14], [0.74, 'laJ', 0.1, 'out'], [up, 'laR', 0.12], [go - 0.1, 'laR', 0], [go + 0.1, 'laG', 0.2], [T1, 'laG', 0], [T1b, 'laR', 0.2], [lv - 0.14, 'laR', 0], [lv, 'laH2', 0.14], [lv + 0.16, 'laS', 0.14, 'out'], [T2 - 0.08, 'laS2', 0.24, 'lin'], [T2, 'laX', 0.07, 'in'], [T2 + 0.12, 'laX2', 0.12, 'out']];
  const L = [sfkB(a, T1, A, { wt: 9, str: 1.1, big: true, cpL: 1 }), sfkB(a, T2, B, { wt: 11, str: 1.1, big: true, cpL: 2, sfS: 1 })], t = cptGun(F, a, K, L, T2, C); cptSet(F, a, K, L, { P, fl: [[0, 1], [T1b + 0.06, 0]], ride: [up, lv + 0.02], lv, T1, gun: t, home: { at: 0.6, dur: 0.95, steps: 5 } });
}
function cptOarsPlan(F, a) {
  const u = a.actor, H = F.living('hero'), W = jgBeat(F, a, CPT_BT.cptOars), n = Math.max(2, H.length), Q = foeWild(H, n, F.rng), T = [], K = [[0.3, 'aoA', 0.2], [0.42, 'aoB', 0.09, 'in'], [0.62, 'aoA', 0.18], [0.74, 'aoB', 0.09, 'in'], [1.0, 'aoC', 0.22, 'out']]; for (const h of H) if (!Q.includes(h)) { const i = Q.findIndex((q, j) => Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; } let t = 1.7;
  for (let i = 0; i < n; i++) { t += i ? W[(i - 1) % 3] + (i > 3 ? 0.2 : 0) : W[2] * 0.4; T.push(t); K.push([t - 0.36, 'aoC', 0.14], [t - 0.14, 'aoA', 0.2, 'out'], [t, 'aoB', 0.09, 'in'], [t + 0.1, 'aoB', 0]); }
  const L = T.map((s, i) => sfkB(a, s, Q[i], { wt: i === n - 1 ? 9 : 7, str: i === n - 1 ? 0.95 : 0.8, cpO: i, big: i === n - 1 })), g = cptGun(F, a, K, L, T[n - 1], jgWho(F, a, 2)[1]); cptSet(F, a, K, L, { P: [[0, u.x, 0], [0.4, u.x, 0], [0.42, u.x, 0]], fl: [[0, 1]], oars: T, gun: g, home: { at: 0.4, dur: 0.3 } });
}
function cptHoldPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, CPT_BT.cptHold), T = 1.4 + w, gy = sfkGy(a, g, 1), K = [[0.32, 'hfA', 0.24], [0.6, 'hfB', 0.24], [T - 0.4, 'hfB2', Math.max(0.1, T - 1.0), 'lin'], [T - 0.08, 'hfR', 0.14], [T, 'hfC', 0.07, 'in'], [T + 0.12, 'hfC2', 0.1, 'out']], P = [[0.1, u.x, 0], [T - 0.42, u.x + 8, 0, 'lin'], [T, g.x + 44, gy, 'in'], [T + 0.16, g.x + 40, gy, 'out']], L = [sfkB(a, T, g, { wt: 10, str: 1.25, big: true, cpH: true })];
  cptSet(F, a, K, L, { P, fl: [[0, 1]], spin: T, home: { at: 0.4, dur: 0.6, back: true, ease: null } });
}
// GOING DOWN WITH HER. tip: [when the floor starts to go over, when it's as far as it goes, when it comes back]; fl8: the flash in each port; ports: which one each is
const CPT_PORTS = 5;
function cptDownPlan(F, a) {
  const u = a.actor, H = F.living('hero'), R = sfkRow(F), G = jgBeat(F, a, CPT_BT.cptDown), Q = jgWho(F, a, 6), X = Math.max(R.x1 + 150, u.x - 20), ports = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [ports[i], ports[j]] = [ports[j], ports[i]]; }
  for (const h of H) if (!Q.slice(0, 4).includes(h)) { const i = Q.findIndex((q, j) => j < 4 && Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; } if (H.length > 1 && Q[5] === Q[4]) Q[5] = H.find(h => h !== Q[4]);
  const f0 = 3.0, fl8 = [f0]; for (const g of G) fl8.push(fl8[fl8.length - 1] + g * 0.62); const s0 = fl8[3] + 1.05, T = [s0]; for (const g of G) T.push(T[T.length - 1] + g * 1.08);
  const up = T[3] + 0.5, T4 = up + 1.12, T5 = T4 + 0.98, A = Q[4], B = Q[5], Z = CPT_RIDE, L = T.map((t, i) => sfkB(a, t, Q[i], { wt: 8, str: 0.75, cpP: ports[i], big: true })).concat(sfkB(a, T4, A, { wt: 10, str: 1.0, big: true, cpL: 1 }), sfkB(a, T5, B, { wt: 14, str: 2.0, big: true, cpZ: true }));
  const K = [[0.3, 'gdA', 0.26], [0.6, 'gdA', 0], [0.76, 'gdB', 0.13, 'in'], [1.0, 'gdB', 0]]; for (let i = 0; i < 4; i++) K.push([1.24 + i * 0.32, i % 2 ? 'gdD' : 'gdC', 0.24]); K.push([2.5, 'gdE', 0.24, 'out']); for (const t of T) K.push([t - 0.3, 'gdE', 0.1], [t - 0.17, 'gdF', 0.1, 'in']);
  K.push([T[3] + 0.24, 'gdA', 0.24], [up - 0.06, 'laH', 0.16], [up + 0.06, 'laJ', 0.1, 'out'], [up + 0.26, 'laR', 0.14], [up + 0.5, 'laG', 0.2], [T4, 'laG', 0], [T4 + 0.16, 'laH2', 0.14], [T4 + 0.34, 'gdJ', 0.16, 'out'], [T5 - 0.24, 'gdJ', 0], [T5 - 0.08, 'gdK', 0.12, 'lin'], [T5, 'gdZ', 0.07, 'in'], [T5 + 0.14, 'gdZ2', 0.12, 'out']);
  const xo = Math.max(70, A.x - 34), P = [[0.1, u.x, 0], [0.56, X, 0, 'step'], [T[3] + 0.3, X, 0], [up, X + 4, 0], [up + 0.26, X, 0, 'lin', Z, 24], [up + 0.46, X + 8, 0, null, Z], [T4, A.x + 2, sfkGy(a, A, 1), 'in', Z], [T4 + 0.16, xo, sfkGy(a, A, 1), 'out', Z], [T4 + 0.56, lerp(xo, B.x + 30, 0.62), sfkGy(a, B, 1), 'out', 138], [T5 - 0.22, B.x + 32, sfkGy(a, B, 1), null, 142], [T5, B.x + 34, sfkGy(a, B, 1), 'in', 0]];
  sfkSet(F, a, K, L, { P, fl: [[0, 1], [T4 + 0.2, xo < B.x ? 0 : 1], [T4 + 0.6, 1]], low: true, tip: [1.0, 2.3, T5], hull: [1.3, 2.6], fl8, ports, T, X, planted: [0.76, T[3] + 0.24], ride: [up + 0.26, T4 + 0.18], home: { at: 1.7, dur: 1.0, steps: 4 } });
}

const cptOne = [{ at: 2, input: 'guard', wt: 9, str: 1.2, big: true, keys: [] }], CPT_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  cptHard: Object.assign({ name: 'Hard Over', who: 'captain', ranged: true, delay: 1.1, prep: cptHardPlan, lead: [], blows: cptOne, tail: [[0.32, 'hoE', 0.2], [0.52, 'hoE', 0], [0.58, 'hoF', 0.06, 'in'], [0.86, 'hoF', 0], [1.2, 'wkA', 0.26], [1.5, 'idle', 0.28]], end: 1.55 }, CPT_ROW),
  cptSpokes: { name: 'Spokes', who: 'captain', ranged: true, delay: 1.1, prep: cptSpokesPlan, lead: [], blows: cptOne, tail: [[0.4, 'skF', 0], [0.66, 'wkA', 0.24], [1.46, 'wkA', 0], [1.72, 'idle', 0.26]], end: 1.76 },
  cptCut: Object.assign({ name: 'Cutlass', who: 'captain', ranged: true, delay: 1, prep: cptCutPlan, lead: [], blows: cptOne, tail: [[0.42, 'cu3D', 0], [0.66, 'cuW', 0.2], [1.5, 'cuW', 0], [1.74, 'cuA', 0.22], [2.0, 'idle', 0.24]], end: 2.04 }, CPT_ROW),
  cptLash: Object.assign({ name: 'Lash Her Down', who: 'captain', ranged: true, delay: 1.2, prep: cptLashPlan, lead: [], blows: cptOne, tail: [[0.4, 'laX2', 0], [0.66, 'wkA', 0.24], [1.56, 'wkA', 0], [1.84, 'idle', 0.26]], end: 1.88 }, CPT_ROW),
  cptOars: Object.assign({ name: 'All Hands', who: 'captain', ranged: true, delay: 1.2, prep: cptOarsPlan, lead: [], blows: cptOne, tail: [[0.3, 'aoB', 0], [0.7, 'idle', 0.36]], end: 0.9 }, CPT_ROW),
  cptHold: { name: 'Hold Fast', who: 'captain', ranged: true, delay: 0.9, prep: cptHoldPlan, lead: [], blows: cptOne, tail: [[0.34, 'hfC2', 0], [0.6, 'hfB', 0.2], [1.1, 'hfB', 0], [1.3, 'hfW', 0.2]], end: 1.34 },
  cptDown: Object.assign({ name: 'Going Down with Her', who: 'captain', ranged: true, delay: 1.5, camTall: 190, prep: cptDownPlan, lead: [], blows: cptOne, tail: [[0.8, 'gdZ2', 0], [1.06, 'cuV', 0.24], [1.24, 'hoE', 0.12], [1.38, 'hoF', 0.07, 'in'], [1.66, 'hoF', 0], [1.9, 'wkA', 0.22], [2.72, 'wkA', 0], [2.96, 'idle', 0.24]], end: 3.0 }, CPT_ROW),
});

KITS.captain = { name: 'The Captain', art: 'captain', elite: true, hp: 2700, stats: { str: 70, mag: 40, def: 24, res: 16, spd: 25, eva: 0 }, stagger: 60, weak: ['storm'], resist: ['water'], pickY: 50,
  moves: ['cptHard', 'cptSpokes', 'cptCut', 'cptLash', 'cptOars', 'cptHold', 'cptDown'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * CPT_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'cptDown'); } if (!u.mem.n) return sfkSay(u, 'cptCut'); const row = F.living('hero').length > 1;
    return sfkPick(F, u, [['cptHard', 1.1], ['cptSpokes', 1], ['cptCut', 1], ['cptLash', 1], ['cptOars', row ? 1 : 0.7], ['cptHold', u.cpN <= 0 ? 0 : sfkAgo(u, 'cptHold') > 2 ? 0.8 : 0]]);
  } };
const cptTurn = (F, u, d) => { const w = u.cpN ?? 3; u.cpN = clamp(w + d, 0, CPT_TOP); if (u.cpN !== w) fightEmit(F, 'cptTurn', { unit: u, d, n: u.cpN }); };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (cptIs(u) && u.cpN == null) u.cpN = 3; return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    if (cptIs(actor)) { actor.cpHold = false; if (actor.cpN <= 0 && id !== 'cptHold' && id !== 'cptDown') { actor.cpBr = true; } else actor.cpBr = false; }
    const r = fs0.apply(this, arguments); if (cptIs(actor) && MOVES[id]) { if (actor.cpBr) { actor.cpN = CPT_TOP; fightEmit(F, 'cptBroad', { unit: actor }); } else cptTurn(F, actor, -1); } return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = cptIs(u) && b.grade && !b.cpSeen; if (his) b.cpSeen = true; const r = fr0.apply(this, arguments);
    if (his && !u.down) { if (b.grade === 'clean' && b.key !== 'dodge') cptTurn(F, u, 1); else if (b.grade !== 'clean' && b.dmg > 0 && b.key !== 'dodge') cptTurn(F, u, -1); if (b.def.cpH) { if (b.grade === 'clean' && b.key !== 'dodge') { u.cpFlat = true; fightEmit(F, 'cptKnock', { unit: u }); } else { u.cpFlat = false; u.cpHold = true; } } }
    return r;
  };
  // behind the spinning wheel: some of what hits him goes back to whoever did it (it never knocks anybody out)
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) {
    const r = fh0.call(this, F, u, dmg, ...k), a = F.act, h = a && a.actor; if (cptIs(u) && u.cpHold && dmg > 0 && h && h.side === 'hero' && !h.down && !u.cpIn) { u.cpIn = true; const n = Math.min(h.hp - 1, Math.max(1, Math.round(dmg * CPT_BACK))); if (n > 0) { fh0.call(this, F, h, n); if (F.stats) F.stats.taken += n; fightEmit(F, 'cptBack', { unit: u, hero: h, dmg: n }); } u.cpIn = false; } return r;
  };
}
{
  const load = () => {
    sfkFights('captain', 'The Captain', { low: 0.29, x: 460 });
    SFK_DMG.push((F, u) => (cptIs(u) && u.cpHold ? CPT_HOLD : 1));
    SFK_STAT.push((F, u, add) => { if (!cptIs(u)) return; if (u.cpN <= 0) add('cptGun'); else add('cptHead', u.cpN); if (u.cpHold) add('cptFast'); });
    SFK_AUTO.push((F, u, id, m, t) => (cptIs(t) && t.cpHold ? -((m.cost || 0) * 10) : 0));
    sfkGloss([
      { id: 'cptHead', name: 'Heading', icon: 'cptHead', short: 'How many spokes until the brass one is at the top. Then his next move comes with a cannon shot.', full: "The Captain's wheel has eight spokes and one of them is brass. Every move he makes turns the wheel one spoke, and so does every hit he lands. Every clean block turns it back one. When the brass spoke is at the top, his next move ends with a cannon shot." },
      { id: 'cptGun', name: 'Broadside', icon: 'cptGun', short: 'The brass spoke is at the top. His next move ends with a cannon shot.', full: 'The brass spoke of his wheel is at the top. His next move ends with one more hit, a cannon shot, and it is a heavy one. After that the wheel has a long way to go round again.' },
      { id: 'cptFast', name: 'Hold Fast', icon: 'cptFast', short: 'He is behind his spinning wheel. He takes less damage, and a quarter of it goes back to whoever hit him.', full: 'The Captain is standing behind his spinning wheel until his next turn. He takes less damage, and a quarter of it goes back to whoever hit him. It never knocks anybody out. Block the shove clean and he does not get to do it.' },
    ]);
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
