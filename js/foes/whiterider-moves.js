'use strict';
// THE WHITE RIDER (elite, area 5 act 2, docs/plan/82 section 5, 2026-12-25): its moves, its rule, its mind (data and engine only). Drawn in whiterider.js, effects in whiterider-fx.js.
// Names start with whd.
//
// White armor, and you can't see where the horse stops. It comes over the water at a gallop and doesn't leave a ripple. A lance five meters long.
//
// ITS RULE: STAND YOUR GROUND (the Jouster's rule, js/foes/jouster-moves.js).
//  - Every other turn it charges, in a dead straight line, and it has already lowered its lance at somebody (h.whdNext): everybody can see who it's coming for.
//  - Block the charge clean and the lance breaks (u.whdOn false). It only has a sword now, and takes half as much again from everything, until it has had a turn. Then there's another lance.
//
//   whdTilt    Tilt            off to the right, round, and back in a dead straight line (1 huge)
//   whdHigh    Over the Top    the horse goes over all of you. The lance doesn't (1 huge)
//   whdWheel   Wheel           sword, hooves, sword (3, wild)
//   whdWalk    At a Walk       it walks through you as if you weren't there. Head first, and then what's behind (2)
//   whdLast    THE LAST HUNDRED METERS   (once, under 30%) one charge, from the horizon, and everyone it ever beat rides with it (4 wild, and everyone)
const WHD_LOW = 0.3, WHD_OPEN = 1.5, WHD_LN = 178, WHD_LANE = -12, WHD_OUT = 850, whdIs = u => !!u && u.kind === 'whiterider';
// how far in front of the one it's hitting its own feet are: the lance, the lance from above, the sword, the front hooves, the forehead, and the back hooves (it has gone past)
const WHD_AT = { tilt: 160, high: 16, cut: 62, hoof: 42, horn: 52, kick: -58 };
const WHD_BT = { whdTilt: [[0.1, 640], [0.5, 560], [0.86, 780]], whdHigh: [[0.05, 620, 0.5], [0.5, 560, 0.62], [0.24, 700, 0.44]], whdWheel: [[0, 0.52, 0.72], [0.26, 0.76, 0.5], [0.08, 0.6, 0.98]], whdWalk: [[0, 0.72], [0.34, 1.12], [0.14, 0.9]], whdLast: [[0.6, 1.02, 0.76], [0.84, 0.9, 0.62], [0.56, 1.14, 0.86]] };
const whdNext = F => F.living('hero').find(h => h.whdNext != null) || null;
function whdCall(F, u, h) { for (const q of F.units.concat(F.bench || [])) q.whdNext = null; if (!h) return; h.whdNext = u.id; fightEmit(F, 'whdNext', { unit: h, by: u }); }
function whdPick(F, not) { const H = F.living('hero'), L = H.filter(h => h !== not), Q = L.length ? L : H; return Q[Math.floor(F.rng() * Q.length)] || null; }
// up on its back legs, round, and off to the right. It gives back when it's out of the picture
function whdOff(u, K, P, fl) { K.push([0.34, 'rrA', 0.28, 'out'], [0.5, 'rrA2', 0.16], [0.64, 'glU', 0.1, 'in']); P.push([0.5, u.x, 0], [1.06, WHD_OUT, 0, 'in']); fl.push([0.44, 0]); return 1.08; }
// past everybody, off to the left, and in again from the right, quietly. T: from here, at speed v. It gives back when it's home
function whdRound(u, P, T, x, gy, v) { const t1 = T + (x + 230) / v; P.push([t1, -230, gy, 'lin'], [t1 + 0.01, WHD_OUT, 0], [t1 + 0.24, WHD_OUT, 0], [t1 + 1.06, u.x, 0, 'out']); return t1 + 1.06; }
const whdTail = (a, L, end) => { a.move = Object.assign({}, a.move, { tail: L, end }); };
function whdTiltPlan(F, a) {
  const u = a.actor, g = whdNext(F) || sfkOne(a), [w, v] = jgBeat(F, a, WHD_BT.whdTilt), gy = g.y - u.y + WHD_LANE, X = g.x + WHD_AT.tilt, K = [], P = [], fl = [[0, 1]], t = whdOff(u, K, P, fl), s0 = t + w, T = s0 + (WHD_OUT - X) / v;
  fl.push([t, 1]); P.push([t, WHD_OUT, gy], [s0, WHD_OUT, gy], [T, X, gy, 'lin']); K.push([t, 'chA', 0.02], [T - 0.24, 'chA', 0], [T - 0.07, 'chB', 0.16], [T, 'chC', 0.065, 'in']); const e = whdRound(u, P, T, X, gy, v), o = e - T;
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 2.05, big: true, whdT: 1 })], { P, fl, T, s0, v, past: true, home: { at: 9, dur: 1 }, id: g.id }); whdTail(a, [[0.1, 'chC', 0], [0.3, 'chD', 0.18], [0.7, 'glU', 0.3], [o - 0.2, 'glU', 0], [o + 0.02, 'skA', 0.16], [o + 0.4, 'idle', 0.34]], o + 0.44);
}
// h: how long it takes to get up there
function whdHighPlan(F, a) {
  const u = a.actor, g = whdNext(F) || sfkOne(a), R = sfkRow(F), [w, v, h] = jgBeat(F, a, WHD_BT.whdHigh), gy = g.y - u.y + WHD_LANE, gt = g.y - u.y + 3, X = g.x + WHD_AT.high, K = [], P = [], fl = [[0, 1]], t = whdOff(u, K, P, fl), s0 = t + w, xj = Math.min(560, X + 420 * h), tj = s0 + (WHD_OUT - xj) / v, T = tj + h, xl = X - 180, tl = T + 0.42;
  fl.push([t, 1]); P.push([t, WHD_OUT, gy], [s0, WHD_OUT, gy], [tj, xj, gy, 'lin'], [T, X, gt, 'lin', 108, 27], [T + 0.09, X - 14, gt, 'lin', 107], [tl, xl, gy, 'lin', 0, 22]);
  K.push([t, 'chA', 0.02], [tj - 0.2, 'chA', 0], [tj - 0.05, 'jp0', 0.13], [tj + 0.08, 'jpA', 0.1, 'out'], [T - 0.18, 'jpB', Math.max(0.12, h - 0.3)], [T - 0.07, 'jpB2', 0.1, 'out'], [T, 'jpC', 0.065, 'in']); const e = whdRound(u, P, tl, xl, gy, v), o = e - T;
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 2.15, big: true, whdT: 2 })], { P, fl, T, s0, tj, tl, v, past: true, home: { at: 9, dur: 1 }, id: g.id }); whdTail(a, [[0.1, 'jpC', 0], [0.26, 'jpD', 0.15, 'out'], [0.4, 'jpE', 0.12], [0.56, 'glU', 0.14], [o - 0.2, 'glU', 0], [o + 0.02, 'skA', 0.16], [o + 0.4, 'idle', 0.34]], o + 0.44);
}
// home at a canter, from (x, gy) at T, and whatever it's going to be holding. It gives back when it's there
function whdHome(u, P, fl, T, x, gy) { const d = Math.max(0.5, Math.abs(u.x - x) / 330); P.push([T, x, gy], [T + d, u.x, 0]); fl.push([T + 0.02, 0], [T + d - 0.05, 1]); return T + d; }
// a lance out of nothing, or the one it left standing there: at s seconds into the move
function whdLance(F, a, s) { const u = a.actor, S = a.sf; S.lnT = s; se5Due(F, a.t0 + s, () => { if (u.down) return; const was = u.whdOn; u.whdOn = true; if (!was) fightEmit(F, 'whdNew', { unit: u }); whdCall(F, u, whdPick(F, null)); }); }
function whdWheelPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [w, g1, g2] = jgBeat(F, a, WHD_BT.whdWheel), on = u.whdOn, t0 = on ? 0.66 : 0.24, y = W.map(h => sfkGy(a, h, -4)), X = [W[0].x + WHD_AT.cut, W[1].x + WHD_AT.hoof, W[2].x + WHD_AT.cut - 4], T1 = t0 + 0.34 + (u.x - X[0]) / 330 + w, T2 = T1 + g1 + (W[0] !== W[1] ? 0.04 : 0), T3 = T2 + g2, K = [], P = [[t0, u.x, 0]], fl = [[0, 1]];
  if (on) K.push([0.2, 'plA', 0.18, 'out'], [0.34, 'plB', 0.08, 'in'], [0.62, 'swI', 0.2]); else K.push([0.2, 'swI', 0.14]); K.push([T1 - 0.3, 'swI', 0], [T1 - 0.12, 'swA', 0.17], [T1 - 0.06, 'swA2', 0.05], [T1, 'swB', 0.06, 'in'], [T1 + 0.1, 'swB', 0], [T1 + 0.2, 'swC', 0.09, 'out']);
  P.push([T1 - 0.1, X[0] + 14, y[0], 'lin'], [T1, X[0], y[0], 'in'], [T1 + 0.12, X[0], y[0]], [T2 - 0.08, X[1] + 12, y[1]], [T2, X[1], y[1], 'in'], [T2 + 0.14, X[1], y[1]], [T3 - 0.08, X[2] + 12, y[2]], [T3, X[2], y[2], 'in'], [T3 + 0.42, X[2] + 2, y[2]]);
  K.push([T2 - 0.14, 'hvA', 0.17, 'out'], [T2 - 0.06, 'hvA2', 0.07], [T2, 'hvB', 0.065, 'in'], [T2 + 0.12, 'hvB', 0], [T3 - 0.2, 'tnA', Math.min(0.26, g2 - 0.34), 'out'], [T3 - 0.07, 'tnA2', 0.1], [T3, 'tnB', 0.06, 'in']); fl.push([T3 - 0.3, 0], [T3 - 0.15, 1]);
  const e = whdHome(u, P, fl, T3 + 0.44, X[2] + 2, y[2]), o = e - T3; sfkSet(F, a, K, [sfkB(a, T1, W[0], { wt: 8, str: 0.74, big: true, whdW: 0 }), sfkB(a, T2, W[1], { wt: 9, str: 0.8, big: true, whdW: 1 }), sfkB(a, T3, W[2], { wt: 10, str: 0.95, big: true, whdW: 2 })], { P, fl, T: [T1, T2, T3], past: true, home: { at: 9, dur: 1 }, plant: on ? [0.33, e + 0.12] : null }); whdLance(F, a, e + 0.14);
  whdTail(a, [[0.12, 'tnB', 0], [0.36, 'swC', 0.2, 'out'], [0.54, 'swI', 0.16], [o - 0.04, 'swI', 0], [o + 0.12, 'plB', 0.12], [o + 0.3, 'plA', 0.16, 'out'], [o + 0.66, 'idle', 0.32]], o + 0.7);
}
function whdWalkPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, gap] = jgBeat(F, a, WHD_BT.whdWalk), gy = sfkGy(a, g, -9), X1 = g.x + WHD_AT.horn, X2 = g.x + WHD_AT.kick, T1 = 1.62 + w, T2 = T1 + gap, B = u.whdOn ? 'wk' : 'swI', K = [[0.26, B, 0.2], [T1 - 0.34, B, 0], [T1 - 0.1, 'hnA', 0.24], [T1 - 0.05, 'hnA2', 0.05], [T1, 'hnB', 0.055, 'in'], [T1 + 0.1, 'hnB', 0], [T1 + 0.26, B, 0.16], [T2 - 0.28, B, 0], [T2 - 0.1, 'kkA', 0.18], [T2 - 0.05, 'kkA2', 0.05], [T2, 'kkB', 0.055, 'in']], fl = [[0, 1]];
  const P = [[0.2, u.x, 0], [T1 - 0.1, X1 + 12, gy, 'lin'], [T1, X1, gy, 'in'], [T1 + 0.1, X1, gy], [T2 - 0.12, X2 + 4, gy, 'lin'], [T2, X2, gy], [T2 + 0.44, X2 - 8, gy]], e = whdHome(u, P, fl, T2 + 0.46, X2 - 8, gy), o = e - T2;
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 8, str: 0.86, big: true, whdK: 0 }), sfkB(a, T2, g, { wt: 11, str: 1.1, big: true, whdK: 1 })], { P, fl, T: [T1, T2], past: true, home: { at: 9, dur: 1 } }); const was = u.whdOn; whdLance(F, a, e + 0.14);
  whdTail(a, [[0.12, 'kkB', 0], [0.34, B, 0.2], [o - 0.02, B, 0], ...(was ? [[o + 0.3, 'skA', 0.24], [o + 0.6, 'idle', 0.3]] : [[o + 0.12, 'plB', 0.12], [o + 0.3, 'plA', 0.16, 'out'], [o + 0.66, 'idle', 0.32]])], o + 0.7);
}
// THE LAST HUNDRED METERS. Out along the back of a swell a long way off, and everyone it ever beat gets up out of the water behind it. Three of them come down at you, and it comes over the top of all of you in between. Then it goes right
// out to the end of the sea, and turns round. go: it's off; f0 f1: it's going along the far swell; first: the first of them gets there
const WHD_FT = { go: 0.56, f0: 1.06, f1: 2.72, first: 3.6 }, WHD_GAP = 2.9;
// the two swells it rides on, and the one nearest: [how far down the picture, how high, how many in 960, how fast it's going, where it starts]
const WHD_HL = [[205, 9, 6, 26, 0.6], [246, 15, 4, 44, 2.1], [352, 12, 3, -34, 0]];
const whdHl = (i, X) => { const [, A, n, , p] = WHD_HL[i], q = X / 960 * TAU; return A * (0.62 + 0.38 * Math.sin(q * 2 + p * 2)) * (2 * Math.pow(0.5 + 0.5 * Math.sin(q * n + p + 0.7 * Math.sin(q * 3 + p)), 1.7) - 1) + A * (0.3 * Math.sin(q * (n + 1) * 2 + p * 3) + 0.24 * Math.sin(q * 3 + p)); };
// the top of one of them at x, s seconds in: how far down the picture, and how steep (degrees)
const whdSwell = (i, x, s) => { const X = x - WHD_HL[i][3] * s, y = -whdHl(i, X); return [WHD_HL[i][0] + y, Math.atan((-whdHl(i, X + 5) + whdHl(i, X - 5)) / 10) / D2R]; };
function whdLastPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, WHD_BT.whdLast), W = foeWild(R.H, 4, F.rng), T = [WHD_FT.first]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } for (const q of G) T.push(T[T.length - 1] + q);
  const r0 = T[2] + 0.78, dot = T[3] + 1.2, tn = dot + 0.44, TF = tn + WHD_GAP, bk = TF, K = [[0.34, 'rrA', 0.28, 'out'], [0.5, 'rrA2', 0.16], [0.62, 'glU', 0.12, 'in']], L = T.map((t, i) => sfkB(a, t, W[i], { wt: 9, str: 0.62, big: true, ranged: true, whdG: i })).concat(rfeAll(F, a, TF, { wt: 17, str: 1.7, whdF: true })); u.whdOn = true;
  // in along the near swell, up the face of the last bit of it, and over everybody
  const g = W[2], t3 = T[2], h = 0.5, xj = g.x + 16 + 210, tj = t3 - h, in0 = tj - (WHD_OUT - 60 - xj) / 520, gt = g.y - u.y + 3, X = g.x + WHD_AT.high, ln = 249 - u.y, P = [[0.5, u.x, 0], [WHD_FT.go, u.x + 6, 0], [in0 - 0.02, WHD_OUT, ln]], roll = [[0, 0]];
  for (let s = in0; s < tj + 0.001; s += 0.04) { const x = WHD_OUT - 60 - 520 * (s - in0), [y, d] = whdSwell(1, x, s); P.push([s, x, ln, 'lin', 249 - y]); roll.push([s, -d]); } const z0 = P[P.length - 1][4]; roll.push([tj + 0.1, 12], [t3, -10], [t3 + 0.4, 0]);
  P.push([t3, X, gt, 'lin', 112, 27 - z0 * 0.1], [t3 + 0.09, X - 14, gt, 'lin', 111], [t3 + 0.42, X - 190, gt, 'lin', 0, 22], [t3 + 0.76, -260, gt, 'lin']);
  K.push([in0, 'chA', 0], [tj - 0.05, 'jp0', 0.13], [tj + 0.08, 'jpA', 0.1, 'out'], [t3 - 0.18, 'jpB', 0.2], [t3 - 0.07, 'jpB2', 0.1, 'out'], [t3, 'jpC', 0.065, 'in'], [t3 + 0.1, 'jpC', 0], [t3 + 0.26, 'jpD', 0.15, 'out'], [t3 + 0.4, 'jpE', 0.12], [t3 + 0.56, 'glU', 0.14], [TF - 0.1, 'chB', 0], [TF, 'chC', 0.065, 'in']);
  // straight through, and round on its back legs, and home
  const y9 = R.cy + 22 - u.y, fl = [[0, 1], [0.44, 0], [in0 - 0.1, 1]]; P.push([TF - 0.02, R.cx + 160, R.cy - 6 - u.y, 'lin'], [TF, R.cx + 150, R.cy - 6 - u.y, 'lin'], [TF + 0.13, R.cx - 60, R.cy + 4 - u.y, 'lin'], [TF + 0.62, 118, y9, 'out'], [TF + 1.02, 104, y9, 'out']); fl.push([TF + 0.6, 0]); const e = whdHome(u, P, fl, TF + 1.24, 104, y9), o = e - TF;
  sfkSet(F, a, K, L, { P, fl, hid: [[WHD_FT.go, in0], [t3 + 0.76, bk]], T, TF, W, r0, dot, tn, in0, tj, rollK: roll, fin: true, past: true, home: { at: 9, dur: 1 }, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }); stvStay(a);
  whdTail(a, [[0.1, 'chC', 0], [0.26, 'skA', 0.14], [0.54, 'skA', 0], [0.72, 'rrA', 0.2, 'out'], [0.92, 'rrA2', 0.14], [1.14, 'skA', 0.12, 'in'], [1.34, 'glU', 0.18], [o, 'glU', 0], [o + 0.14, 'skA', 0.14], [o + 0.44, 'idle', 0.3]], o + 0.48); se5Due(F, a.t0 + e, () => { if (!u.down) whdCall(F, u, whdPick(F, null)); });
}
const whdM = (name, prep, o) => Object.assign({ name, who: 'whiterider', ranged: true, delay: 1.1, camTall: 150, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  whdTilt: whdM('Tilt', whdTiltPlan, { aimAt: F => whdNext(F) }), whdHigh: whdM('Over the Top', whdHighPlan, { camTall: 250, aimAt: F => whdNext(F) }), whdWheel: whdM('Wheel', whdWheelPlan, Object.assign({ delay: 1 }, RFE_ROW)), whdWalk: whdM('At a Walk', whdWalkPlan, { delay: 1 }),
  whdLast: whdM('THE LAST HUNDRED METERS', whdLastPlan, Object.assign({ delay: 1.3, camTall: 190 }, RFE_ROW)),
});
KITS.whiterider = { name: 'White Rider', art: 'whiterider', hp: 3300, stats: { str: 82, mag: 40, def: 24, res: 20, spd: 35, eva: 0 }, stagger: 62, weak: ['fire'], resist: ['water'], immune: ['frozen'], pickY: 86, pulNo: true, moves: ['whdTilt', 'whdHigh', 'whdWheel', 'whdWalk', 'whdLast'],
  ai: (F, u) => {
    const m = u.mem; if (u.hp / u.hpMax <= WHD_LOW && !m.whdFin) { m.whdFin = true; m.whdC = 1; return sfkSay(u, 'whdLast'); } if (!u.whdOn) { m.whdC = 0; return sfkPick(F, u, [['whdWheel', 1.2], ['whdWalk', 1]]); }
    m.whdC = m.whdC ? 0 : 1; if (!m.whdC) return sfkPick(F, u, [['whdWheel', 1], ['whdWalk', 1]]); m.whdN = (m.whdN || 0) + 1; return sfkSay(u, m.whdN === 1 ? 'whdTilt' : m.whdN === 2 ? 'whdHigh' : F.rng() < 0.5 ? 'whdTilt' : 'whdHigh');
  } };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.whdNext = null; for (const u of F.units) if (whdIs(u)) { u.whdOn = !def.whdOff; const L = F.living('hero'); if (L.length && !whdNext(F)) L[Math.floor(F.rng() * L.length)].whdNext = u.id; } return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, its = whdIs(u) && b.def && b.def.whdT && b.grade && !b.whdSeen; if (its) b.whdSeen = true; const r = fr0.apply(this, arguments); if (!its) return r; for (const q of F.units) if (q.whdNext === u.id) q.whdNext = null;
    if (!se5Clean(b) || u.down) return r; u.whdOn = false; if (a.sf) a.sf.brk = b.L - a.t0; a.move = Object.assign({}, a.move, { tail: a.move.tail.map((q, i) => (i === 1 ? [q[0], b.def.whdT === 2 ? 'jpD' : 'chX', 0.12, 'out'] : q[1] === 'glU' ? [q[0], 'swI', q[2]] : q)) }); fightEmit(F, 'whdBreak', { unit: u, by: b.tgt || a.target, at: b.L }); return r;
  };
  // whoever it's coming for has gone: it finds somebody else
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); if (F.whdHas == null) F.whdHas = F.units.some(whdIs); if (F.whdHas && !F.act && !F.over) { const u = F.units.find(q => whdIs(q) && !q.down && q.whdOn); if (u && !whdNext(F)) { const h = whdPick(F, null); if (h) whdCall(F, u, h); } } return r; };
}
{ const load = () => {
  sfkFights('whiterider', 'The White Rider', { low: 0.33, x: 470 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['whiterider' + e]) FIGHTS['whiterider' + e] = Object.assign({}, FIGHTS['whiterider' + e], { field: 'raftcanal' }); if (FIGHTS.whiteriderAct) FIGHTS.whiteriderOff = Object.assign({}, FIGHTS.whiteriderAct, { whdOff: true });
  SFK_STAT.push((F, u, add) => { if (u.whdNext != null) add('whdNext'); if (whdIs(u)) add(u.whdOn ? 'whdLn' : 'whdNo'); }); SFK_DMG.push((F, u) => (whdIs(u) && !u.whdOn ? WHD_OPEN : 1)); SFK_AUTO.push((F, u, id, m, t) => (whdIs(t) && !t.whdOn ? 26 : 0));
  sfkGloss([
    { id: 'whdNext', name: 'Its Lance Is on You', icon: 'whdNext', short: 'The White Rider charges this fighter next. Block it clean to break the lance.', full: 'The White Rider picks who it will charge before it does it. Block the charge clean and the lance breaks.' },
    { id: 'whdLn', name: 'Stand Your Ground', icon: 'whdLn', short: 'It charges every other turn. Block the charge clean to break its lance.', full: "The White Rider charges one of you every other turn. Block the charge clean and its lance breaks. Then it only has a sword, and hits on it do 50% more damage until it's had a turn." },
    { id: 'whdNo', name: 'Broken Lance', icon: 'whdNo', short: 'It only has a sword. Hits on it do 50% more damage until its next turn is over.', full: "You blocked the charge clean and the lance broke. Hits on it do 50% more damage. After its next turn it has a new lance." },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
