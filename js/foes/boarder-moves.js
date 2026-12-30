'use strict';
// THE BOARDER (area 5 act 1, plan 77 number 4): his moves, his rule, his mind (data and engine only). Drawn in boarder.js, effects in boarder-fx.js. Names start with brd.
//
// A pirate of the old kind: bare feet, a red sash, a short curved sword and a rope. Nobody has ever found out what the other end of the rope is tied to.
//
// HIS RULE: HE'S NEVER ON DECK. He hangs out over the sea, past the far rail, where swords hardly reach him (aloft). He swings in, hits, and swings out again.
//  - The deck leaning changes how long the swing takes (brdSlow): longer when it runs down to us, shorter when it runs down to them.
//  - An arrow or lightning cuts the rope while he's out there (once for each time he's been in). A clean block of the last cut knocks him off it. Either way he's in the
//    water (u.brdWet): any sword reaches him, we get back whatever he took, and his next turn goes on climbing all the way up again.
//
//   brdIn      Good Evening   one swing, one cut (1)
//   brdTwice   And Again      cuts on the way in, and on the way back (2)
//   brdBehind  Behind You     lets go at the top and comes down behind the row (2)
//   brdHat     My Hat         takes a charm on the end of his sword and wears it for two of his turns (1)
//   brdUp      Climbing Back  up the side of the boat, and up the rope
//   brdRide    He's Done This Before   with a Swordfish: lets go, and lands on its back (2)
//   brdSwap    Swap           two of them. They go past each other, and the hat changes heads (3)
const BRD_Y = 212, BRD_UP = 14, BRD_LOW = -21, BRD_L = 360, BRD_FALL = 0.42, brdIs = u => !!u && u.kind === 'boarder', brdOut = u => brdIs(u) && !u.down && !u.brdWet;
const BRD_BT = { brdIn: [0, 0.34, 0.7], brdTwice: [[0, 0.84], [0.3, 1.06], [0, 1.34]], brdBehind: [[0.36, 0.44], [0.36, 0.84], [0.66, 0.4]], brdHat: [0, 0.3, 0.62], brdRide: [[0, 0.42], [0.35, 0.42], [0, 0.66]], brdSwap: [[0, 0.8, 0.8], [0.3, 0.8, 1.06], [0, 1.0, 0.76]] };
const brdSlow = F => ({ '-2': 1.5, '-1': 1.3, 0: 1, 1: 0.8, 2: 0.66 }[F.ln && F.ln.on ? F.roll : 0] || 1);
// ---- one piece of a swing: from t0 to t1, hanging from X, th0 to th1 (degrees off straight down, + is their side); g0 to g1 down the stage; lowest z0 off the floor. way: 'dn' faster and faster, 'up' slower and slower
function brdArc(P, t0, t1, X, g0, g1, th0, th1, way, z0) {
  const n = Math.max(3, Math.ceil((t1 - t0) / 0.05)); for (let i = 1; i <= n; i++) { const k = i / n, e = way === 'dn' ? 1 - Math.cos(k * Math.PI / 2) : Math.sin(k * Math.PI / 2), th = lerp(th0, th1, e) * Math.PI / 180; P.push([t0 + (t1 - t0) * k, X + BRD_L * Math.sin(th), lerp(g0, g1, smooth(k)), 'lin', z0 + BRD_L * (1 - Math.cos(th))]); }
}
// home from wherever he is, along the far rail, behind everybody: down, along and up. It has to end where he hangs
function brdHome(P, t0, t1, u, low = 12) {
  const q = P[P.length - 1], n = Math.ceil((t1 - t0) / 0.05), x0 = q[1], g0 = q[2], z0 = q[4] || 0; for (let i = 1; i <= n; i++) { const k = (1 - Math.cos(Math.PI * i / n)) / 2, m = 1 - Math.pow(2 * k - 1, 2); P.push([t0 + (t1 - t0) * i / n, lerp(x0, u.x, k), lerp(g0, 0, smooth(clamp(k * 1.7, 0, 1))), 'lin', lerp(z0, BRD_UP, k) - m * (lerp(z0, BRD_UP, 0.5) - low)]); }
}
// he goes out and up on it first, as far as it'll go. Longer when he feels like it: a swing in and a bigger one out
function brdPull(u, K, P, go, x0, z0) {
  const lazy = go > 0.86, m = lazy ? go - 0.6 : 0; P.push([0.14, u.x, 0, 'lin', BRD_UP]); if (lazy) { P.push([0.14 + m * 0.5, u.x - 26, 0, null, BRD_UP - 5]); K.push([0.14 + m * 0.5, 'kick', 0.26]); } P.push([go, x0, 0, null, z0]); K.push([0.14, 'tuck', 0.14], [go - 0.2, 'back', 0.26]);
}
// the swing in: lets go of the top at go, and there's somebody at the bottom of it
function brdDown(F, a, g, go, dur, o = {}) {
  const u = a.actor, f = brdSlow(F), T = go + dur * f, gy = sfkGy(a, g, 2), X = g.x + (o.reach || 46) - 5, th = clamp(Math.asin(clamp((u.x + 24 - X) / BRD_L, 0.3, 0.9)) * 180 / Math.PI, 28, 50) * (f > 1 ? 1.08 : f < 1 ? 0.94 : 1), z0 = o.z ?? 7; return { T, gy, th, X, z0, f, x0: X + BRD_L * Math.sin(th * Math.PI / 180), h0: z0 + BRD_L * (1 - Math.cos(th * Math.PI / 180)) };
}
function brdInPlan(F, a) {
  const u = a.actor, g = sfkOne(a), hat = a.id === 'brdHat', w = jgBeat(F, a, BRD_BT[a.id]), go = 0.6 + w, K = [], P = [], D = brdDown(F, a, g, go, hat ? 1.06 : 0.94, { reach: hat ? 52 : 46 }), { T, gy, X, th, z0, f } = D; brdPull(u, K, P, go, D.x0, D.h0); const L = T - go, up = 0.44 * Math.sqrt(f);
  brdArc(P, go, T, X, 0, gy, th, 1.2, 'dn', z0); brdArc(P, T, T + up, X, gy, gy * 0.5, 1.2, -26, 'up', z0); brdHome(P, T + up, T + up + 1.16, u);
  if (hat) K.push([go + L * 0.45, 'swA', L * 0.36], [T - 0.1, 'tpA', 0.24], [T, 'tpC', 0.08, 'in']); else K.push([go + L * 0.42, 'swA', L * 0.34], [T - 0.08, 'ctA', Math.min(0.24, L * 0.3)], [T, 'ctC', 0.07, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, hat ? { wt: 5, str: 0.6, brdS: 'hat' } : { wt: 10, str: 1.35, big: true, brdS: 'in' })], { P, fl: [[0, 1]], go, T, X, pv: [[0.14, u.x - 4], [go, X], [T + up, X], [T + up + 0.5, (X + u.x) / 2], [T + up + 1.16, u.x - 4]], past: true, home: { at: 9, dur: 1 } });
  a.move = Object.assign({}, a.move, { tail: hat ? [[0.1, 'tpF', 0.09, 'out'], [0.36, 'tpG', 0.16], [0.62, 'wrA', 0.2], [0.86, 'wrB', 0.14], [1.2, 'wrB', 0], [1.56, 'idle', 0.26]] : [[0.1, 'ctF', 0.08, 'out'], [0.36, 'fly', 0.2], [0.9, 'swA', 0.3], [1.2, 'wv', 0.2], [1.56, 'idle', 0.26]], end: up + 1.24 });
}
function brdTwicePlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), G = jgBeat(F, a, BRD_BT.brdTwice), go = 0.6 + G[0], K = [], P = [], D = brdDown(F, a, A, go, 0.94), { T, gy, X, th, z0, f } = D; brdPull(u, K, P, go, D.x0, D.h0); const L = T - go, g2 = G[1] * Math.sqrt(f), T2 = T + g2, Xb = B.x - 41, gb = sfkGy(a, B, 2), top = T + g2 * 0.5, xt = Math.min(X, Xb) - BRD_L * Math.sin(26 * Math.PI / 180), th2 = Math.asin(clamp((Xb - xt) / BRD_L, 0.2, 0.9)) * 180 / Math.PI;
  brdArc(P, go, T, X, 0, gy, th, 1.2, 'dn', z0); { const thA = Math.asin(clamp((X - xt) / BRD_L, 0.2, 0.9)) * 180 / Math.PI; brdArc(P, T, top, X, gy, (gy + gb) / 2, 1.2, -thA, 'up', z0); } brdArc(P, top, T2, Xb, (gy + gb) / 2, gb, -th2, -1.2, 'dn', z0); { const e = T2 + 0.5, th3 = 20; brdArc(P, T2, e, Xb, gb, gb * 0.35, -1.2, th3, 'up', z0); const q = P[P.length - 1], n = 12; for (let i = 1; i <= n; i++) { const k = smooth(i / n); P.push([e + 0.6 * i / n, lerp(q[1], u.x, k), lerp(q[2], 0, k), 'lin', lerp(q[4], BRD_UP, k)]); } }
  K.push([go + L * 0.42, 'swA', L * 0.34], [T - 0.08, 'ctA', Math.min(0.24, L * 0.3)], [T, 'ctC', 0.07, 'in'], [T + 0.1, 'ctF', 0.08, 'out'], [top - 0.02, 'fly', g2 * 0.3], [T2 - 0.08, 'upA', Math.min(0.26, g2 * 0.4)], [T2, 'upC', 0.07, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, A, { wt: 7, str: 0.72, brdS: null }), sfkB(a, T2, B, { wt: 8, str: 0.88, big: true, brdS: 'back' })], { P, fl: [[0, 1], [top, 0], [T2 + 0.62, 1]], go, T, T2, top, X: Xb, pv: [[0.14, u.x - 4], [go, X], [T, X], [T2, Xb], [T2 + 0.5, Xb], [T2 + 1.1, u.x - 4]], past: true, home: { at: 9, dur: 1 } });
}
function brdBehindPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), G = jgBeat(F, a, BRD_BT.brdBehind), go = 0.6, K = [], P = [], f = brdSlow(F), X = A.x + 24, th = clamp(Math.asin(clamp((u.x + 24 - X) / BRD_L, 0.3, 0.9)) * 180 / Math.PI, 26, 35), z0 = 42, R = Math.PI / 180, x0 = X + BRD_L * Math.sin(th * R), ya = sfkGy(a, A, 2), yb = sfkGy(a, B, 2), over = go + 0.72 * f, let0 = over + 0.2; brdPull(u, K, P, go, x0, z0 + BRD_L * (1 - Math.cos(th * R)));
  brdArc(P, go, over, X, 0, ya * 0.8, th, 0, 'dn', z0); brdArc(P, over, let0, X, ya * 0.8, ya, 0, -14, 'up', z0); const land = let0 + 0.42, xa = Math.max(96, A.x - 66), mv = B !== A, T1 = land + G[0], T2 = T1 + Math.max(mv ? 0.6 : 0, G[1]), xb = Math.max(100, B.x - 48), gb = T2 + 0.62;
  P.push([land, xa, ya, 'lin', 0, 16], [T1 - 0.16, xa - 4, ya], [T1, A.x - 47, ya, 'in'], [T1 + 0.12, A.x - 44, ya, 'out'], [T2 - 0.22, xb - 14, yb, 'step', 0, mv ? 12 : 4], [T2 - 0.08, xb - 17, yb, 'out'], [T2, xb, yb, 'in'], [T2 + 0.14, xb + 3, yb, 'out'], [T2 + 0.44, xb - 2, yb], [gb, xb, yb, 'out', 26]); brdHome(P, gb, gb + 1.12, u, 22);
  K.push([go + 0.36 * f, 'swA', 0.24 * f], [over, 'fly', 0.24 * f], [let0, 'let', 0.12, 'out'], [let0 + 0.12, 'ball', 0.1], [land - 0.08, 'let2', 0.12], [land, 'lnd', 0.07, 'in'], [T1 - 0.1, 'b1A', 0.18], [T1, 'b1C', 0.07, 'in'], [T1 + 0.12, 'b1F', 0.1, 'out'], [T2 - 0.22, 'b2A', 0.2], [T2 - 0.08, 'b2B', 0.12], [T2, 'b2C', 0.07, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 6, str: 0.6, brdS: null }), sfkB(a, T2, B, { wt: 9, str: 0.98, big: true, brdS: 'behind' })], { P, fl: [[0, 1], [land - 0.24, 0], [gb + 0.9, 1]], go, T: T1, T2, let: let0, land, grab: gb, spin: [let0 + 0.05, land - 0.05, 360], X, pv: [[0.14, u.x - 4], [go, X], [land, X], [gb - 0.3, xb + 30], [gb + 0.5, (xb + u.x) / 2], [gb + 1.12, u.x - 4]], past: true, home: { at: 9, dur: 1 } });
  a.move = Object.assign({}, a.move, { tail: [[0.14, 'b2F', 0.1, 'out'], [0.42, 'rch', 0.2], [0.62, 'gr', 0.1, 'out'], [0.9, 'fly', 0.2], [1.3, 'wv', 0.26], [1.72, 'idle', 0.26]], end: 1.8 });
}
function brdUpPlan(F, a) {
  const u = a.actor, K = [[0.24, 'clB', 0.18, 'in'], [0.52, 'clC', 0.22, 'out'], [0.78, 'clD', 0.2], [0.98, 'std', 0.16], [1.16, 'shk', 0.1], [1.42, 'shk', 0], [1.54, 'crh', 0.1, 'in'], [1.7, 'gr', 0.1, 'out'], [2.0, 'idle', 0.24]], P = [[0.1, u.x, 0, 'lin', BRD_LOW], [0.24, u.x, 0, null, BRD_LOW - 4], [0.52, u.x - 2, 0, 'out', -2], [0.78, u.x - 3, 0, null, 12], [0.98, u.x, 0, null, 21], [1.54, u.x, 0, null, 21], [1.74, u.x, 0, 'out', 44], [2.0, u.x, 0, null, BRD_UP]];
  a.sf = { P, K, fl: [[0, 1]], up: 0.5, grab: 1.66, pv: [[0, u.x - 4]] }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: 2.1 }); se5Due(F, a.t0 + 0.9, () => { if (u.down) return; u.brdWet = null; u.grounded = 0; u.brdIn = false; fightEmit(F, 'brdDry', { unit: u }); });
}
// ---- with a fish. The fish is told where it's going too (F.brdRd: swordfish's state asks brdRider)
function brdRidePlan(F, a) {
  const u = a.actor, W = se5Mate(F, u, 'swordfish'), [A, B] = jgWho(F, a, 2), G = jgBeat(F, a, BRD_BT.brdRide), go = 0.6 + G[0], K = [], P = [], fx = W ? W.x - 20 : u.x - 40, T = go + 1.0, T2 = T + G[1], ya = sfkGy(a, A, 2), yb = sfkGy(a, B, 2), on = go + 0.42, R = 20; brdPull(u, K, P, go, u.x + 44, BRD_UP + 36);
  // off the rope, onto its back as it comes up out of the water, over the rail, along the row and out the other side
  const Q = [[on - 0.02, fx + 34, 0, 'lin', -8], [on + 0.2, lerp(fx, A.x + 60, 0.42), ya * 0.4, 'lin', 40, 12], [T, A.x + 50, ya, 'lin', 16, 6], [T2, B.x + 34 - (B === A ? 40 : 0), yb, 'lin', 13, 5], [T2 + 0.44, -110, yb + 4, 'lin', 6, 10]];
  P.push([on, fx + 30, 0, 'lin', -8 + R, 26]); for (const q of Q.slice(1)) P.push([q[0], q[1] + 2, q[2], 'lin', q[4] + R, q[5] || 0]); const e = T2 + 0.44; P.push([e + 0.02, -110, 0, 'lin', 60], [e + 0.2, -110, 0, 'lin', 60]); brdHome(P, e + 0.2, e + 1.3, u, 20);
  K.push([go + 0.1, 'let', 0.12, 'out'], [on - 0.06, 'let2', 0.16], [on, 'rdL', 0.07, 'in'], [on + 0.16, 'rd', 0.14], [T - 0.08, 'rd', 0.1], [T + 0.12, 'rdA', 0.12], [T2 - 0.08, 'rdB', 0.1], [T2, 'rdC', 0.07, 'in']);
  F.brdRd = W ? { by: u.id, id: W.id, t0: a.t0, on, T, T2, e, P: [[on - 0.36, fx + 70, 0, 'lin', -40]].concat(Q) } : null;
  sfkSet(F, a, K, [sfkB(a, T, A, { wt: 8, str: 0.75, brdS: null, brdF: 'bill' }), sfkB(a, T2, B, { wt: 9, str: 0.9, big: true, brdS: null })], { P, fl: [[0, 1]], go, T, T2, let: go + 0.02, grab: e + 0.1, on, pv: [[0.14, u.x - 4], [e, 60], [e + 0.7, (u.x + 60) / 2], [e + 1.3, u.x - 4]], past: true, home: { at: 9, dur: 1 } });
  a.move = Object.assign({}, a.move, { tail: [[0.12, 'rdF', 0.1, 'out'], [0.44, 'rd', 0.2], [0.64, 'fly', 0.05], [1.2, 'wv', 0.3], [1.72, 'idle', 0.3]], end: 1.82 });
}
// ---- two of them. The other one is told where he's going too (F.brdSw: boarder.js asks it)
function brdSwapPlan(F, a) {
  const u = a.actor, O = F.living('enemy').find(q => q !== u && brdOut(q)) || u, W = jgWho(F, a, 3), G = jgBeat(F, a, BRD_BT.brdSwap), go = 0.6 + G[0], K = [], P = [], D = brdDown(F, a, W[0], go, 0.94), { T, gy, X, th, z0, f } = D, r = Math.sqrt(f), T2 = T + G[1] * r, T3 = T2 + G[2] * r, top = T + G[1] * r * 0.5, k2 = [], p2 = [], ub = O, gB = sfkGy({ actor: ub }, W[1], 2), gC = sfkGy({ actor: ub }, W[2], 2), Xb = W[1].x + 41, Xc = W[2].x - 41;
  brdPull(u, K, P, go, D.x0, D.h0); brdArc(P, go, T, X, 0, gy, th, 1.2, 'dn', z0); brdArc(P, T, top, X, gy, 6, 1.2, -25, 'up', z0); { const q = P[P.length - 1], e = T2 + (T2 - top) * 1.25, n = 16; for (let i = 1; i <= n; i++) { const k = (1 - Math.cos(Math.PI * i / n)) / 2, m = 1 - Math.pow(2 * k - 1, 2); P.push([lerp(top, e, i / n), lerp(q[1], u.x, k), lerp(6, 0, k), 'lin', lerp(q[4], BRD_UP, k) - m * 12]); } }
  K.push([go + (T - go) * 0.42, 'swA', (T - go) * 0.34], [T - 0.08, 'ctA', 0.2], [T, 'ctC', 0.07, 'in'], [T + 0.1, 'ctF', 0.08, 'out'], [top, 'fly', 0.16], [T2 - 0.06, 'rchF', 0.2], [T2 + 0.1, 'rchG', 0.1], [T2 + 0.36, 'wrB', 0.2], [T2 + 0.8, 'idle', 0.3]);
  const g2 = Math.max(go + 0.2, T2 - 0.94 * f), thB = clamp(Math.asin(clamp((ub.x + 24 - Xb) / BRD_L, 0.3, 0.9)) * 180 / Math.PI, 28, 50), x2 = Xb + BRD_L * Math.sin(thB * Math.PI / 180); brdPull(ub, k2, p2, g2, x2, z0 + BRD_L * (1 - Math.cos(thB * Math.PI / 180))); brdArc(p2, g2, T2, Xb, 0, gB, thB, 1.2, 'dn', z0); const t3 = (T2 + T3) / 2, xt = Math.min(Xb, Xc) - BRD_L * Math.sin(26 * Math.PI / 180), an = x => Math.asin(clamp((x - xt) / BRD_L, 0.2, 0.9)) * 180 / Math.PI; brdArc(p2, T2, t3, Xb, gB, (gB + gC) / 2, 1.2, -an(Xb), 'up', z0); brdArc(p2, t3, T3, Xc, (gB + gC) / 2, gC, -an(Xc), -1.2, 'dn', z0); brdArc(p2, T3, T3 + 0.5, Xc, gC, gC * 0.35, -1.2, 20, 'up', z0); { const q = p2[p2.length - 1]; for (let i = 1; i <= 12; i++) { const k = smooth(i / 12); p2.push([T3 + 0.5 + 0.05 * i, lerp(q[1], ub.x, k), lerp(q[2], 0, k), 'lin', lerp(q[4], BRD_UP, k)]); } }
  k2.push([T2 - 0.08, 'ctA', 0.2], [T2 - 0.34, 'swA', 0.2], [T2, 'ctC', 0.07, 'in'], [T2 + 0.1, 'ctF', 0.08, 'out'], [t3, 'fly', 0.18], [T3 - 0.08, 'upA', 0.2], [T3, 'upC', 0.07, 'in'], [T3 + 0.12, 'upF', 0.1, 'out'], [T3 + 0.5, 'fly', 0.2], [T3 + 1.0, 'idle', 0.3]); k2.sort((p, q) => p[0] - q[0]);
  F.brdSw = O !== u ? { a: u.id, b: O.id, t0: a.t0, T2, end: T3 + 1.14, P: p2, K: k2, fl: [[0, 1], [t3, 0], [T3 + 0.62, 1]], pv: [[0.14, ub.x - 4], [g2, Xb], [T2, Xb], [T3, Xc], [T3 + 0.5, Xc], [T3 + 1.1, ub.x - 4]] } : null; if (O !== u) se5Due(F, a.t0 + T2, () => { const h = u.brdHt; u.brdHt = O.brdHt; O.brdHt = h; fightEmit(F, 'brdHats', { unit: u, by: O }); });
  sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), [sfkB(a, T, W[0], { wt: 7, str: 0.62, brdS: null }), sfkB(a, T2, W[1], { wt: 7, str: 0.62, brdS: null, brdO: true }), sfkB(a, T3, W[2], { wt: 9, str: 0.8, big: true, brdS: null, brdO: true })], { P, fl: [[0, 1]], go, T, T2, T3, X, pv: [[0.14, u.x - 4], [go, X], [top, X], [T2 + 0.4, u.x - 4]], past: true, home: { at: 9, dur: 1 } });
}
// ---------------------------------------------------------------- what he's got on
function brdGrab(F, h, by) {
  if (h.brdHas || h.ptrHas || h.down) return false; const C = ptrCharm(h), was = {}, mods = {}; for (const k in C.stat) { const n = C.stat[k]; if (k === 'hp') { const m = Math.max(1, h.hpMax - n); was.hpMax = h.hpMax - m; h.hpMax = m; h.hp = Math.min(h.hp, m); } else if (typeof h.st[k] === 'number') { const m = Math.max(k === 'crit' ? 0 : 1, h.st[k] - n); was[k] = h.st[k] - m; h.st[k] = m; if (k === 'spd') h.spd = m; } }
  if (C.fx.length && h.mods && C.list) for (const k of C.fx) { mods[k] = h.mods[k]; const base = Object.assign({}, F.mods); try { const i = C.list.indexOf(C.p); C.list.splice(i, 1); const M = Run.modsFor(h.kind); C.list.splice(i, 0, C.p); if (M[k] != null) modAdd(base, k, M[k]); } catch (e) { /* (as it was) */ } h.mods[k] = base[k]; }
  h.brdHas = { by: by.id, name: C.name, was, mods }; by.brdWear = { id: h.id, n: 2 }; fightEmit(F, 'brdGot', { unit: h, by, name: C.name }); return true;
}
function brdGive(F, u, why) { const W = u.brdWear; if (!W) return; u.brdWear = null; const h = F.units.concat(F.bench || []).find(q => q.id === W.id && q.brdHas); if (!h) return; const H = h.brdHas; h.brdHas = null; for (const k in H.was) if (k === 'hpMax') h.hpMax += H.was[k]; else { h.st[k] += H.was[k]; if (k === 'spd') h.spd = h.st.spd; } if (h.mods) for (const k in H.mods) h.mods[k] = H.mods[k]; fightEmit(F, 'brdBack', { unit: h, by: u, why }); }
// into the sea. at: the second of the fight he starts to fall
function brdDrop(F, u, why, at) { if (!brdOut(u)) return; u.brdWet = { at: at ?? F.t, why }; u.grounded = 99; fightEmit(F, 'brdDrop', { unit: u, why, at: u.brdWet.at }); brdGive(F, u, 'wet'); }
const BRD_ONE = [{ at: 1.6, input: 'guard', wt: 10, str: 1.35, big: true, keys: [] }], BRD_ROW = { spread: 'row', mix: true, wild: true }, BRD_M = { who: 'boarder', ranged: true, delay: 1.05, camTall: 150, lead: [], blows: BRD_ONE };
Object.assign(MOVES, {
  brdIn: Object.assign({ name: 'Good Evening', prep: brdInPlan, tail: [], end: 1.7 }, BRD_M), brdHat: Object.assign({ name: 'My Hat', prep: brdInPlan, tail: [], end: 1.7 }, BRD_M),
  brdTwice: Object.assign({ name: 'And Again', prep: brdTwicePlan, tail: [[0.12, 'upF', 0.1, 'out'], [0.5, 'fly', 0.2], [0.8, 'wv', 0.2], [1.12, 'idle', 0.26]], end: 1.2 }, BRD_M, BRD_ROW), brdBehind: Object.assign({ name: 'Behind You', prep: brdBehindPlan, tail: [], end: 1.8 }, BRD_M, BRD_ROW),
  brdUp: { name: 'Climbing Back', who: 'boarder', ranged: true, delay: 0.5, bare: true, prep: brdUpPlan, lead: [], blows: [], tail: [], end: 2.1 },
  brdRide: Object.assign({ name: "He's Done This Before", prep: brdRidePlan, tail: [], end: 1.8 }, BRD_M, BRD_ROW), brdSwap: Object.assign({ name: 'Swap', prep: brdSwapPlan, tail: [[0.3, 'idle', 0]], end: 1.2 }, BRD_M, BRD_ROW),
});
KITS.boarder = { name: 'Boarder', art: 'boarder', hp: 1480, stats: { str: 74, mag: 30, def: 16, res: 14, spd: 33, eva: 4 }, stagger: 34, weak: ['storm'], resist: ['water'], pickY: 44, wsNo: true, pulNo: true, aloft: 0.55, aloftStag: true,
  moves: ['brdIn', 'brdTwice', 'brdBehind', 'brdHat', 'brdUp', 'brdRide', 'brdSwap'],
  ai: (F, u) => {
    const m = u.mem; if (u.brdWet) return 'brdUp'; if (u.brdWear && --u.brdWear.n < 0) brdGive(F, u, 'bored'); const W = se5Mate(F, u, 'swordfish'), fish = W && !swfStuck(W) && !W.broken, two = F.living('enemy').some(q => q !== u && brdOut(q) && !q.broken);
    if (!m.n) return sfkSay(u, 'brdIn'); if (fish && !m.rode) { m.rode = 1; return sfkSay(u, 'brdRide'); } if (two && !F.brdSwN) { F.brdSwN = 1; return sfkSay(u, 'brdSwap'); }
    return sfkPick(F, u, [['brdIn', 0.9], ['brdTwice', 1.1], ['brdBehind', 1.1], ['brdHat', !u.brdWear && F.living('hero').some(h => !h.brdHas) && sfkAgo(u, 'brdHat') > 3 ? 0.9 : 0], ['brdRide', fish ? 0.8 : 0], ['brdSwap', two ? 0.8 : 0]]);
  } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); const L = F.units.filter(brdIs); L.forEach((u, n) => { u.y = BRD_Y; u.brdHt = n % 2; u.tagFoot = n > 0; /* (2026-12-25: the second one's name under his feet. Over his head there's no room beside the party's bars, and it slid across to the far side of the first one) */ u.x = L.length > 1 ? 296 + 58 * n : 352; }); return F; };          // (left of the mast, where our own names and hearts don't cover him)
  const cut = (a, b) => { const d = b.def || {}, el = d.el || (a.move && a.move.el); return !!(d.arrow || d.shaft || el === 'storm'); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = brdIs(u) && b.def && !b.brdSeen && b.grade, t0 = u.side === 'hero' && b.grade ? b.tgt || a.target : null; if (his) { b.brdSeen = true; u.brdIn = true; } const h = b.tgt || a.target, r = fr0.apply(this, arguments);
    if (his) {
      const how = b.def.brdS; if (how === 'hat' && !se5Clean(b) && b.grade !== 'dodge' && b.key !== 'dodge' && h && !h.down && b.dmg > 0) { if (brdGrab(F, h, u)) a.brdGot = h.id; } if (!how || !se5Clean(b) || u.down) return r;
      // knocked off it: up over everybody's head, over the rail, and down
      const S = a.sf, z = b.L - a.t0, q = se5At(S.P, z), s = how === 'in' || how === 'hat' ? 1 : -1, fall = z + 0.78, x1 = clamp(s > 0 ? q.x + 96 : q.x + 190, 300, 460); S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.1, q.x + 6 * s, q.gy, 'out', q.z], [fall, x1, -6, 'lin', 6, 64], [fall + BRD_FALL, x1, -6, 'lin', 6]]); S.let = S.let != null && S.let < z ? S.let : z + 0.03; S.grab = null; S.splash = fall; S.kn = z + 0.08; S.spin = [z + 0.12, fall + 0.1, -430 * s];
      S.fl = S.fl.filter(p => p[0] <= z); se5Tail(a, b, [[0.08, 'kn', 0.07, 'out'], [0.3, 'knB', 0.2], [0.78, 'kn', 0.3], [1.3, 'kn', 0]], 1.7); brdDrop(F, u, 'clean', a.t0 + fall); return r;
    }
    const e = b.struckU; if (t0 && brdIs(e) && !e.down && b.dmg > 0 && brdOut(e)) { if (e.broken) brdDrop(F, e, 'broken'); else if (e.brdIn && cut(a, b)) a.brdCut = e; if (a.brdCut === e && b === a.blows[a.blows.length - 1] && !e.brdWet) brdDrop(F, e, 'rope'); } return r;
  };
}
{ const load = () => {
  sfkFights('boarder', 'The Boarder', { x: 466 }); for (const e of ['', 'Act']) if (FIGHTS['boarder' + e]) FIGHTS['boarder' + e] = Object.assign({}, FIGHTS['boarder' + e], { field: 'opensea' });
  // (for filming: two of his moves are only ever used with somebody else there. 'boarderTwoAct', and 'boarderFishAct' where the swordfish is loaded first)
  for (const [n, k] of [['Two', 'boarder'], ['Fish', 'swordfish']]) if (KITS[k]) { sfkFights('boarder' + n, 'The Boarder', { enemies: [{ kind: 'boarder', x: 440, y: FIGHT_Y - 14 }, { kind: k, x: 520, y: FIGHT_Y + 16 }] }); for (const e of ['', 'Act']) if (FIGHTS['boarder' + n + e]) FIGHTS['boarder' + n + e] = Object.assign({}, FIGHTS['boarder' + n + e], { field: 'opensea' }); }
  SFK_STAT.push((F, u, add) => { if (brdIs(u) && u.brdWet && !u.down) add('brdWet'); if (u.brdHas) add('brdHas'); }); SFK_AUTO.push((F, u, id, m, t) => { if (!brdOut(t) || !t.brdIn) return 0; const d = (m.blows || [])[0] || {}, el = d.el || m.el; return d.arrow || d.shaft || el === 'storm' ? 34 : 0; });
  sfkGloss([{ id: 'brdWet', name: 'In the Water', icon: 'brdWet', short: 'He has to climb back up. Swords reach him now.', full: 'He is off his rope and holding on to the side of the boat. Swords do full damage, and his next turn goes on climbing back up. Arrows and storm magic cut the rope after he has swung in. So does blocking the last cut of a swing clean.' }, { id: 'brdHas', name: 'Charm Taken', icon: 'brdHas', short: 'The Boarder took their charm.', full: 'This fighter\'s charm has no effect while the Boarder wears it. Knocking him into the water gets it back. He also gives it back after two turns.' }]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
