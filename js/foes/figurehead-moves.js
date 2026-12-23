'use strict';
// THE FIGUREHEAD (elite, area 4 act 1, plan 75): her moves, her rule, her mind (data and engine only). Drawn in figurehead.js, effects in figurehead-fx.js. Names start
// with fig.
//
// A carved woman who walked off the front of her ship. She's all one piece: nothing on her bends that wasn't carved bent, and she doesn't walk, she sails.
//
// HER RULE: UNDER WAY. u.figN is how many knots she's making, 0 to 4; the sand curls up at her foot as high as that.
//  - she gains one at the start of each of her turns, unless somebody has hit her hard since the last one (a critical hit, or fire);
//  - a clean block takes one off, and a clean block of a charge takes two;
//  - the faster she goes the harder she hits; from three on she can't stop, so a charge goes right on past, and she has to come round again;
//  - at none at all she's becalmed: she stands there and creaks, and that's her turn gone.
//
//   figCast   Cast Off      a slow lean back, and then all of her, arm first. At three knots or more she comes back through somebody else
//   figBow    Bow Wave      heels right over, one side and then the other, and a wave of wet sand goes off each
//   figArm    The Arm       round with it, all the way; and then over the top with it
//   figSplit  Splinter      a crack runs up her, and bits of her come off at you
//   figCome   Come About    she turns round, which takes some room, and all of you are standing in it
//   figAhead  Dead Ahead    (only at four) straight through one of you and off the edge of the world, and back in from behind
//   figStill  Becalmed      nothing
//   figSail   Full Sail     (once, under 30%) her ship

const FIG_LOW = 0.3, FIG_MUL = [0.85, 0.95, 1.05, 1.18, 1.32], FIG_REACH = 86, figIs = u => !!u && u.kind === 'figurehead';
const FIG_BT = { figCast: [0.15, 0.6, 1.1], figCast2: [0.26, 0.6, 1.0], figBow: [[0.1, 0.72], [0.6, 1.25], [0.3, 0.95]], figArm: [[0.15, 0.95], [0.75, 0.7], [0.4, 1.4]], figSplit: [[0.45, 0.8], [0.85, 0.45], [0.5, 1.2]], figCome: [[0.4, 1.0], [0.44, 1.45], [0.36, 1.2]], figAhead: [1.0, 1.4, 1.8], figSail: [[0.9, 0.9, 0.95], [1.25, 0.7, 1.1], [0.72, 1.3, 0.85]] };
// she can't turn on the spot: she goes edge on, and then she's facing the other way. p: the pose she's in after
const figTurn = (K, t, p, d = 0.3) => { K.push([t - 0.02, 'tuA', d * 0.5, 'in'], [t, 'tuB', 0]); K.push([t + d * 0.6, p, d * 0.6, 'out']); };

function figCastPlan(F, a) {
  const u = a.actor, on = u.figN >= 3, [A, B] = jgWho(F, a, 2), w = jgBeat(F, a, FIG_BT.figCast), r = 1.0 + w, T = r + 0.44, gy = sfkGy(a, A, 1), R = sfkRow(F), K = [[0.5, 'coA', 0.44], [r - 0.12, 'coB', Math.max(0.1, r - 0.66), 'lin'], [r + 0.1, 'coG', 0.2, 'in'], [T - 0.09, 'coG', 0], [T, 'coC', 0.08, 'in']], P = [[0.1, u.x, 0], [r - 0.08, u.x + 20, 0, 'lin'], [T, A.x + FIG_REACH, gy, 'in']], L = [sfkB(a, T, A, { wt: 11, str: 1.35, big: true, figG: 1 })];
  if (!on) { K.push([T + 0.12, 'coD', 0.12, 'out']); P.push([T + 0.18, A.x + 62, gy, 'out']); sfkSet(F, a, K, L, { P, fl: [[0, 1]], go: r, home: { at: 0.5, dur: 0.9, back: true } }); return; }
  const w2 = jgBeat(F, a, FIG_BT.figCast2), out = Math.max(66, R.x0 - 66), T1 = T + 0.42, go = T1 + 0.24 + w2, T2 = go + 0.4, gb = sfkGy(a, B, 1);
  K.push([T + 0.12, 'coT', 0.1, 'out'], [T1 - 0.1, 'coT', 0]); figTurn(K, T1 + 0.12, 'coA', 0.32); K.push([go - 0.06, 'coB', Math.max(0.08, w2 - 0.2), 'lin'], [go + 0.1, 'coG', 0.14, 'in'], [T2 - 0.09, 'coG', 0], [T2, 'coC', 0.08, 'in'], [T2 + 0.12, 'coT', 0.1, 'out']);
  P.push([T1, out, lerp(gy, gb, 0.4), 'out'], [go - 0.06, out - 8, gb, 'lin'], [T2, B.x - FIG_REACH, gb, 'in'], [T2 + 0.7, Math.min(u.x, B.x + 190), lerp(gb, 0, 0.7), 'out']); L.push(sfkB(a, T2, B, { wt: 10, str: 1.1, big: true, figG: 1, sfS: 1 }));
  sfkSet(F, a, K, L, { P, fl: [[0, 1], [T1 + 0.12, 0]], go: r, go2: go, home: { at: 0.62, dur: 0.76 }, past: true });
}
function figBowPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), R = sfkRow(F), [w, g] = jgBeat(F, a, FIG_BT.figBow), X = R.x1 + 124, t1 = 1.16 + w, t2 = t1 + g, FL = 0.5, T1 = t1 + FL, T2 = t2 + FL, mid = R.cy - u.y, K = [[0.4, 'boA', 0.36], [0.94, 'boA', 0], [1.12, 'boL', 0.2], [t1 - 0.1, 'boL2', Math.max(0.05, w), 'lin'], [t1, 'boR', 0.12, 'in'], [t1 + 0.14, 'boR2', 0.12, 'out'], [t2 - 0.1, 'boR3', Math.max(0.1, g - 0.3), 'lin'], [t2, 'boM', 0.12, 'in'], [t2 + 0.14, 'boM2', 0.12, 'out']];
  const P = [[0.1, u.x, 0], [0.98, X, mid - 8, null], [t1 - 0.1, X + 6, mid - 12, 'lin'], [t1 + 0.1, X - 8, mid + 2, 'out'], [t2 - 0.1, X + 2, mid + 10, 'lin'], [t2 + 0.1, X - 12, mid - 2, 'out']];
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 8, str: 0.9, figW: 0 }), sfkB(a, T2, B, { wt: 9, str: 1.0, figW: 1, big: true })], { P, fl: [[0, 1]], wv: [t1, t2], home: { at: 0.4, dur: 0.8, back: true } });
}
function figArmPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), [w, g] = jgBeat(F, a, FIG_BT.figArm), T1 = 1.5 + w, far = A !== B, T2 = T1 + g + (far ? 0.36 : 0.1), ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1), X = A.x + 66, X2 = B.x + 76;
  const K = [[0.36, 'arA', 0.3], [0.94, 'arA', 0], [1.1, 'arB', 0.2], [T1 - 0.24, 'arB2', Math.max(0.06, w), 'lin'], [T1 - 0.12, 'tuB', 0.09, 'in'], [T1, 'arC', 0.09, 'out'], [T1 + 0.12, 'arD', 0.11, 'out'], [T1 + 0.42 + (far ? 0.2 : 0), 'arE', 0.3], [T2 - 0.24, 'arF', Math.max(0.1, T2 - T1 - 0.7 - (far ? 0.2 : 0)), 'lin'], [T2 - 0.1, 'arG', 0.12, 'in'], [T2, 'arH', 0.08, 'in'], [T2 + 0.14, 'arH2', 0.13, 'out']];
  const P = [[0.16, u.x, 0], [1.0, X + 12, ya, null], [T1 - 0.2, X + 20, ya, 'lin'], [T1, X, ya, 'in'], [T1 + 0.16, X - 4, ya, 'out'], [T2 - 0.24, X2 + 22, yb, null], [T2, X2, yb, 'in']];
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 8, str: 0.9, figA: 1 }), sfkB(a, T2, B, { wt: 11, str: 1.25, big: true, figA: 2 })], { P, fl: [[0, 1]], spin: T1, home: { at: 0.5, dur: 0.9, back: true } });
}
function figSplitPlan(F, a) {
  const u = a.actor, W = foeWild(F.living('hero'), 3, F.rng), [g1, g2] = jgBeat(F, a, FIG_BT.figSplit), R = sfkRow(F), X = R.x1 + 142, t1 = 1.62, S = [t1, t1 + g1, t1 + g1 + g2], K = [[0.3, 'spA', 0.26], [0.7, 'spA', 0], [1.06, 'spB', 0.2], [t1 - 0.16, 'spB2', 0.36, 'lin']];
  S.forEach((t, i) => { if (i) K.push([Math.min(t - 0.2, S[i - 1] + 0.34), i === 1 ? 'spL' : 'spB', 0.2], [t - 0.1, i === 1 ? 'spL2' : 'spB2', Math.max(0.06, t - S[i - 1] - 0.46), 'lin']); K.push([t, i === 1 ? 'spD' : 'spC', 0.08, 'in'], [t + 0.12, i === 1 ? 'spD' : 'spC', 0]); });
  sfkSet(F, a, K, S.map((t, i) => sfkB(a, t + 0.3, W[i], { wt: i === 2 ? 8 : 6, str: i === 2 ? 0.85 : 0.62, figS: i, big: i === 2 })), { P: [[0.1, u.x, 0], [0.7, X, R.cy - u.y, null], [S[2] + 0.1, X + 8, R.cy - u.y, 'lin']], fl: [[0, 1]], cut: S, home: { at: 0.4, dur: 0.8, back: true } });
}
// round the back of you, and round the front. Nobody's order but the one you're standing in
function figComePlan(F, a) {
  const u = a.actor, R = sfkRow(F), H = R.H.slice().sort((p, q) => p.y - q.y), n = H.length, N1 = Math.ceil(n / 2), one = n === 1, back = (one ? H : H.slice(0, N1)).sort((p, q) => q.x - p.x), front = (one ? H : H.slice(N1)).sort((p, q) => p.x - q.x), [w, g] = jgBeat(F, a, FIG_BT.figCome), yT = back.reduce((s, h) => s + h.y, 0) / back.length - u.y - 9, yB = front.reduce((s, h) => s + h.y, 0) / front.length - u.y + 7;
  const K = [[0.4, 'cmA', 0.36], [0.8 + w, 'cmA2', w + 0.2, 'lin'], [1.0 + w, 'cmG', 0.2]], P = [[0.1, u.x, 0], [0.8 + w, u.x + 14, lerp(0, yT, 0.4), 'lin']], L = []; let t = 1.46 + w, was = null;
  back.forEach((h, i) => { if (was) t += Math.max(0.34, (was.x - h.x) / 330); P.push([t, h.x + 50, yT, i ? 'lin' : 'in']); K.push([t - 0.1, 'cmG', 0.05], [t, 'cmH', 0.08, 'in'], [t + 0.12, 'cmG', 0.12]); L.push(sfkB(a, t, h, { wt: 8, str: 0.95, figC: L.length })); was = h; });
  const out = Math.max(58, R.x0 - 74), tt = t + 0.5; P.push([tt, out, yT, 'out']); figTurn(K, tt + 0.08, 'cmA2', 0.34); t = tt + 0.28 + g * 0.55; P.push([t - 0.1, out - 8, yB, null]); K.push([t, 'cmG', 0.14]); t += 0.44; was = null;
  front.forEach((h, i) => { if (was) t += Math.max(0.34, (h.x - was.x) / 330); P.push([t, h.x - 62, yB, i ? 'lin' : 'in']); K.push([t - 0.1, 'cmG', 0.05], [t, 'cmH', 0.08, 'in'], [t + 0.12, 'cmG', 0.12]); L.push(sfkB(a, t, h, { wt: i === front.length - 1 ? 10 : 8, str: 1.0, big: i === front.length - 1, figC: L.length, sfS: 1 })); was = h; });
  P.push([t + 0.8, u.x - 26, yB * 0.4, 'out']); K.push([t + 0.3, 'cmG', 0]); sfkSet(F, a, K, L, { P, fl: [[0, 1], [tt + 0.08, 0]], go: 0.8 + w, turn: tt, home: { at: 0.62, dur: 0.76 }, past: true });
}
function figAheadPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), w = jgBeat(F, a, FIG_BT.figAhead), r = 1.5, T = r + 0.36, gy = sfkGy(a, A, 1), gb = sfkGy(a, B, 1), T1 = T + 0.4, T2 = T1 + w + 0.3, K = [[0.5, 'coA', 0.44], [r - 0.12, 'coB', 0.8, 'lin'], [r + 0.08, 'coG', 0.18, 'in'], [T - 0.08, 'coG', 0], [T, 'coC', 0.07, 'in'], [T + 0.12, 'coT', 0.1, 'out'], [T1 + 0.1, 'coT', 0], [T1 + 0.12, 'coG', 0], [T2 - 0.08, 'coG', 0], [T2, 'coC', 0.07, 'in'], [T2 + 0.12, 'coT', 0.1, 'out']];
  const P = [[0.1, u.x, 0], [r - 0.08, u.x + 30, 0, 'lin'], [T, A.x + FIG_REACH, gy, 'in'], [T1, -130, gy, 'lin'], [T2 - 0.36, -150, gb, null], [T2, B.x - FIG_REACH, gb, 'lin'], [T2 + 0.8, Math.min(u.x, B.x + 210), lerp(gb, 0, 0.7), 'out']];
  sfkSet(F, a, K, [sfkB(a, T, A, { wt: 11, str: 1.35, big: true, figG: 2 }), sfkB(a, T2, B, { wt: 12, str: 1.5, big: true, figG: 2, sfS: 1 })], { P, fl: [[0, 1], [T1 + 0.1, 0]], go: r, off: T1, back: T2, home: { at: 0.62, dur: 0.76 }, past: true });
}
// FULL SAIL. ship: when it starts to come up, when it's down on its keel. sx: where its stem is at each moment ([s, x, ease])
function figSailPlan(F, a) {
  const u = a.actor, R = sfkRow(F), Q = jgWho(F, a, 5), G = jgBeat(F, a, FIG_BT.figSail), H = R.H; for (const h of H) if (!Q.includes(h)) { const i = Q.findIndex((q, j) => Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; } if (H.length > 1 && Q[4] === Q[3]) Q[3] = H.find(h => h !== Q[4]);
  const X0 = Math.max(R.x1 + 150, 392), ys = Math.min(...H.map(h => h.y)) - u.y + 1, up = 1.5, dn = 2.55, T1 = 4.0, T2 = T1 + G[0], T3 = T2 + G[1] + 0.2, T4 = T3 + G[2] + 0.45, T5 = T4 + 1.35, A = Q[3], B = Q[4], S = [[0, X0 + 6], [T1 - 0.72, X0 + 6], [T1 - 0.4, X0 - 18, 'out'], [T2 - 0.74, X0 - 20], [T2 - 0.4, X0 - 44, 'out'], [T4 - 0.62, X0 - 18, null], [T4, A.x + 34, 'in'], [T4 + 0.16, A.x + 22, 'out'], [T4 + 0.5, A.x + 30, null]];
  const L = [sfkB(a, T1, Q[0], { wt: 9, str: 0.85, figF: 0 }), sfkB(a, T2, Q[1], { wt: 9, str: 0.9, figF: 1 }), sfkB(a, T3, Q[2], { wt: 11, str: 1.1, big: true, figF: 2 }), sfkB(a, T4, A, { wt: 13, str: 1.3, big: true, figF: 3 }), sfkB(a, T5, B, { wt: 14, str: 2.0, big: true, figF: 4 })];
  const K = [[0.44, 'fsA', 0.4], [1.3, 'fsA', 0], [1.5, 'fsB', 0.16, 'in'], [1.76, 'fsJ', 0.2, 'out'], [2.3, 'fsJ', 0], [dn, 'fsS', 0.2, 'in'], [T1 - 0.7, 'fsS', 0], [T1 - 0.4, 'fsD', 0.2, 'in'], [T1 + 0.1, 'fsS', 0.4], [T2 - 0.72, 'fsS', 0], [T2 - 0.4, 'fsD', 0.2, 'in'], [T2 + 0.1, 'fsS', 0.4], [T3 - 0.66, 'fsS', 0], [T3 - 0.42, 'fsP', 0.2, 'out'], [T3, 'fsP', 0], [T3 + 0.4, 'fsS', 0.3], [T4 - 0.62, 'fsR', 0.3], [T4 - 0.1, 'fsD', 0.3, 'in'], [T4, 'fsD', 0], [T4 + 0.2, 'fsR', 0.16, 'out'], [T5 - 0.86, 'fsK', 0.2, 'in'], [T5 - 0.62, 'fsU', 0.16, 'out'], [T5 - 0.26, 'fsV', 0.24], [T5 - 0.08, 'fsV', 0], [T5, 'fsZ', 0.08, 'in'], [T5 + 0.14, 'fsZ2', 0.12, 'out']];
  const x5 = B.x + 86, gb = sfkGy(a, B, 1), P = [[0.1, u.x, 0], [1.1, X0 + 52, ys * 0.6, null], [1.5, X0 + 52, ys * 0.6], [2.06, X0 + 12, ys, 'out', 172], [dn, X0 + 1, ys, 'in', 60], ...S.filter(k => k[0] > dn).map(([t, x, e]) => [t, x + 1, ys, e, 60]), [T5 - 0.72, A.x + 31, ys, null, 60], [T5 - 0.3, lerp(A.x + 31, x5, 0.7), lerp(ys, gb, 0.7), 'out', 178], [T5 - 0.15, lerp(A.x + 31, x5, 0.78), gb, 'lin', 170], [T5, x5, gb, 'in', 0]];
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], low: true, shipY: u.y + ys, ship: [up, dn], sx: S, on: [dn, T5 - 0.82], ends: T4 + 0.42, T: [T1, T2, T3, T4, T5], home: { at: 1.5, dur: 1.0, back: true } });
}

const figOne = [{ at: 2, input: 'guard', wt: 9, str: 1.2, big: true, keys: [] }], FIG_ROW = { spread: 'row', mix: true, wild: true }, FIG_TAIL = [[0.5, 'coD', 0], [0.8, 'glB', 0.26], [1.3, 'glB', 0], [1.6, 'idle', 0.28]];
Object.assign(MOVES, {
  figCast: Object.assign({ name: 'Cast Off', who: 'figurehead', ranged: true, delay: 1, prep: figCastPlan, lead: [], blows: figOne, tail: FIG_TAIL, end: 1.64 }, FIG_ROW),
  figBow: Object.assign({ name: 'Bow Wave', who: 'figurehead', ranged: true, delay: 1.1, prep: figBowPlan, lead: [], blows: figOne, tail: [[0.3, 'glB', 0.28], [1.0, 'glB', 0], [1.3, 'idle', 0.28]], end: 1.34 }, FIG_ROW),
  figArm: Object.assign({ name: 'The Arm', who: 'figurehead', ranged: true, delay: 1.1, prep: figArmPlan, lead: [], blows: figOne, tail: [[0.44, 'arH2', 0], [0.8, 'glB', 0.3], [1.3, 'glB', 0], [1.6, 'idle', 0.28]], end: 1.64 }, FIG_ROW),
  figSplit: Object.assign({ name: 'Splinter', who: 'figurehead', ranged: true, delay: 1, prep: figSplitPlan, lead: [], blows: figOne, tail: [[0.3, 'glB', 0.28], [1.0, 'glB', 0], [1.3, 'idle', 0.28]], end: 1.34 }, FIG_ROW),
  figCome: Object.assign({ name: 'Come About', who: 'figurehead', ranged: true, delay: 1.3, prep: figComePlan, lead: [], blows: figOne, tail: FIG_TAIL, end: 1.64 }, FIG_ROW),
  figAhead: Object.assign({ name: 'Dead Ahead', who: 'figurehead', ranged: true, delay: 1.3, prep: figAheadPlan, lead: [], blows: figOne, tail: FIG_TAIL, end: 1.7 }, FIG_ROW),
  figStill: { name: 'Becalmed', who: 'figurehead', ranged: true, delay: 0.8, bare: true, lead: [[0.3, 'stA', 0.26, 'out'], [0.62, 'stB', 0.3], [0.9, 'stC', 0.26], [1.06, 'stC', 0], [1.15, 'stD', 0.09, 'in'], [1.25, 'stE', 0.1, 'out'], [1.4, 'stF', 0.15], [1.95, 'stF', 0], [2.2, 'stG', 0.25], [2.5, 'idle', 0.3]], blows: [], tail: [], end: 2.5 },
  figSail: Object.assign({ name: 'Full Sail', who: 'figurehead', ranged: true, delay: 1.5, camTall: 230, prep: figSailPlan, lead: [], blows: figOne, tail: [[1.1, 'fsZ2', 0], [1.5, 'glB', 0.34], [2.3, 'glB', 0], [2.6, 'idle', 0.28]], end: 2.64 }, FIG_ROW),
});
for (const n of ['figCast', 'figAhead', 'figCome']) { const p0 = MOVES[n].prep; MOVES[n].prep = function (F, a) { p0(F, a); if (a.sf.past) a.move = Object.assign({}, a.move, { tail: [[0.6, n === 'figCome' ? 'cmG' : 'coT', 0], [0.76, 'coG', 0.14], [1.24, 'glF', 0.2], [1.36, 'tuA', 0.1, 'in'], [1.38, 'tuB', 0], [1.56, 'glB', 0.18, 'out'], [1.86, 'idle', 0.28]], end: 1.9 }); }; }

KITS.figurehead = { name: 'The Figurehead', art: 'figurehead', elite: true, hp: 2600, stats: { str: 68, mag: 30, def: 26, res: 14, spd: 28, eva: 0 }, stagger: 58, weak: ['fire'], resist: ['water'], pickY: 56,
  moves: ['figCast', 'figBow', 'figArm', 'figSplit', 'figCome', 'figAhead', 'figStill', 'figSail'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * FIG_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'figSail'); } if ((u.figN ?? 1) <= 0) return sfkSay(u, 'figStill'); if (!u.mem.n) return sfkSay(u, 'figCast'); if (u.figN >= 4 && sfkAgo(u, 'figAhead') > 2) return sfkSay(u, 'figAhead'); const row = F.living('hero').length > 1;
    return sfkPick(F, u, [['figCast', 1.2], ['figBow', 1], ['figArm', 1], ['figSplit', 0.9], ['figCome', u.figN >= 2 ? (row ? 1 : 0.6) : 0.3]]);
  } };
const figKnot = (F, u, d, why) => { const w = u.figN ?? 1, n = clamp(w + d, 0, 4); if (n === w) return; u.figN = n; fightEmit(F, 'figKnot', { unit: u, d, n, why }); };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (figIs(u) && u.figN == null) { u.figN = 1; u.figHard = true; } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    const r = fs0.apply(this, arguments); if (figIs(actor)) { if (id === 'figStill') { figKnot(F, actor, 1, 'still'); actor.figHard = true; } else { if (!actor.figHard) figKnot(F, actor, 1, 'go'); actor.figHard = false; } } return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = figIs(u) && b.grade && !b.figSeen; if (his) { b.figSeen = true; if (!b.figM) { b.figM = true; b.def = Object.assign({}, b.def, { str: (b.def.str || 1) * FIG_MUL[clamp(u.figN ?? 1, 0, 4)] }); } } const r = fr0.apply(this, arguments);
    if (his && !u.down && b.grade === 'clean' && b.key !== 'dodge') figKnot(F, u, b.def.figG ? -2 : -1, 'block');
    const t = b.struckU; if (u.side === 'hero' && figIs(t) && !t.down && b.dmg > 0 && !t.figHard && (b.crit || fightElement(t, b.def, a.move) > 1)) { t.figHard = true; fightEmit(F, 'figHard', { unit: t }); } return r;
  };
}
{
  const load = () => {
    sfkFights('figurehead', 'The Figurehead', { low: 0.29, x: 462 });
    SFK_STAT.push((F, u, add) => { if (!figIs(u)) return; if (u.figN <= 0) add('figCalm'); else add('figWay', u.figN); if (u.figHard && u.figN > 0) add('figSlow'); });
    SFK_AUTO.push((F, u, id, m, t) => (figIs(t) && !t.figHard && fightElement(t, {}, m) > 1 ? 40 : 0));
    sfkGloss([
      { id: 'figWay', name: 'Under Way', icon: 'figWay', short: 'How fast she is going, from 1 to 4. She hits harder with each one, and from 3 she cannot stop.', full: 'The Figurehead gets faster at the start of each of her turns, up to 4, and she hits harder each time. From 3 on she cannot stop, so a charge goes past you and comes back. A clean block takes one off, or two if you block a charge. A critical hit or a fire hit stops her getting any faster on her next turn. At 0 she stands still for a turn.' },
      { id: 'figSlow', name: 'Held Back', icon: 'figSlow', short: 'Somebody hit her hard, so she will not get any faster on her next turn.', full: 'A critical hit or a fire hit landed on her since her last turn, so she will not get any faster at the start of her next one.' },
      { id: 'figCalm', name: 'Becalmed', icon: 'figCalm', short: 'She has stopped dead. She does nothing on her next turn.', full: 'She has no speed left at all, so she stands there and creaks for her next turn. After that she starts to move again.' },
    ]);
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
