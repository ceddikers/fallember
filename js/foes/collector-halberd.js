'use strict';
// THE COLLECTOR WITH THE HALBERD (plan 45, 3.1; step 16): how its moves look. Their timings and the rule: collector-moves.js.
// Its effects, sounds and words: collector-halberd-fx.js.
//
// WHERE HE IS. Every move here goes along a path of its own (CQ_PATH: [seconds on the fight clock, stage x, stage y]), so he
// travels the whole way at a pace his feet can keep up with: cqWalk puts them down under him by how far he has come. Off the
// ground (cqAir): how high, and how far he has turned over.
// THE HALBERD OUT OF HIS HANDS is drawn in the world, not on him (cqWorld): stood on its point in the road, bent under his
// weight, or knocked away and stuck there. While it is, p.w is 0.
const cqSpot = (a, b, reach) => { const u = b.tgt || a.target, d = View.dirOf(a.actor); return { x: u.x - d * (reach + (View.artOf(u).front || 0)), y: u.y }; };
const CQ_POST = { body: 80, hand: 27, grip: 62, emb: 6 };          // (Swing the Post: where he stands to stab it in, the post that far in front of him, how high his hands are on it)
const CQ_FLY = { up: 2.14, g: 410 };          // (Mountain Wheel: when the shaft throws him)
// the blows of it that happen: a move ends early when nobody is left to hit
const cqReal = a => (a.done && a.bi < a.blows.length ? a.blows.slice(0, Math.max(1, a.bi)) : a.blows);
const CQ_PATH = {
  cqReap(a, H, B, E) { const s = cqSpot(a, B[0], 57); return [[a.t0 + 0.38, H], [B[0].L - 0.16, s], [E + 0.8, s], [E + 1.6, H]]; },
  cqGate(a, H, B, E) {
    const P = [[a.t0 + 0.3, H]]; B.forEach((b, i) => { const end = i === B.length - 1, s = cqSpot(a, b, end ? 54 : 27), k = cqSpot(a, b, end ? 58 : 38); P.push([b.L - (end ? 0.16 : 0.15), k], [b.L, s]); if (!end) P.push([b.L + 0.16, s]); });
    const z = P[P.length - 1][1]; return P.concat([[E + 0.5, z], [E + 1.6, H]]);
  },
  cqPost(a, H, B, E) { const s = cqSpot(a, B[0], CQ_POST.body), r = cqSpot(a, B[2] || B[0], 59); if (!B[2]) return [[a.t0 + 0.2, H], [a.t0 + 0.86, s], [E + 1.14, s], [E + 2.06, H]]; return [[a.t0 + 0.2, H], [a.t0 + 0.86, s], [E - 0.14, s], [E, r], [E + 0.5, r], [E + 1.46, H]]; },
  cqWheel(a, H, B, E) { const P = [[a.t0 + CQ_FLY.up, H]]; B.forEach(b => { const s = cqSpot(a, b, 56); P.push([b.L, s], [b.L + 0.05, s]); }); const z = P[P.length - 1][1]; return P.concat([[E + 1.3, z], [E + 2.36, H]]); },
};
// his place at fight time t: { x, y, go: is he walking it (0..1) }
function cqPathAt(a, t) {
  const B = cqReal(a), E = B[B.length - 1].L, H = { x: a.actor.x, y: a.actor.y }, sig = B.map(b => (b.tgt ? b.tgt.id : 0) + ',' + b.L.toFixed(3)).join('|') + a.t0 + (a.cqStuckAt ? 's' : '');
  const at = (P, t) => { let i = 0; while (i < P.length - 2 && t >= P[i + 1][0]) i++; const [t0, A] = P[i], [t1, Z] = P[i + 1], k = clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1), f = a.id === 'cqWheel' && t < E + 0.5 ? k : smooth(k); return { x: lerp(A.x, Z.x, f), y: lerp(A.y, Z.y, f) }; };
  // (somebody fell and a blow has a new one to go for: he is brought round to them over a quarter of a second, never jumped)
  if (a.cqSig !== sig) { const P = CQ_PATH[a.id](a, H, B, E), o = a.cqP ? at(a.cqP, t) : null, n = at(P, t); a.cqOff = o ? { x: o.x - n.x, y: o.y - n.y, t } : null; a.cqP = P; a.cqSig = sig; }
  const q = at(a.cqP, t), O = a.cqOff; if (O && t < O.t + 0.25) { const k = 1 - smooth((t - O.t) / 0.25); q.x += O.x * k; q.y += O.y * k; }
  return q;
}
{ const s0 = View.strikeAt; View.strikeAt = function (a) { return a && a.actor && a.actor.kind === 'collector' && CQ_PATH[a.id] && a.blows.length ? cqPathAt(a, cqClock(a, this.F ? this.F.t : a.t0)) : s0.apply(this, arguments); }; }
// (what a blow's pause took is made up evenly, right up to the next one: caught up at once, a man turning head over heels jumped
// a fifth of a turn)
{
  const d0 = View.dispTime; View.dispTime = function (a, t) {
    const w = this.warp, b = a && a.blows && a.blows[a.bi]; if (!a || !a.actor || a.actor.kind !== 'collector' || !CQ_PATH[a.id] || a.done || !b || !w || w.act !== a || w.slow) return d0.apply(this, arguments);
    const fe = w.t0 + w.hold, end = b.L - 0.1; return t <= fe || t >= end || end - fe < 0.1 || w.at >= b.L ? d0.apply(this, arguments) : w.at + (t - fe) * (end - w.at) / (end - fe);
  };
}
// the clock his move is drawn by: it stops on each blow that lands, so all of him stops with it, not only his pose
const cqClock = (a, t) => (View.dispTime ? View.dispTime(a, t) : t);
// off the ground: { up, roll }, or null
function cqAir(a, t) {
  if (a.id !== 'cqWheel') return typeof CQ_MV !== 'undefined' && CQ_MV[a.id] && CQ_MV[a.id].air && a.blows.length ? CQ_MV[a.id].air(a, t) : null; const B = cqReal(a), T0 = a.t0 + CQ_FLY.up, E = B[B.length - 1].L; if (t <= T0 || t >= E) return null;
  let s = T0, i = 0; while (i < B.length - 1 && t >= B[i].L) { s = B[i].L; i++; }
  const e = B[i].L, T = e - s, q = clamp(t - s, 0, T), k = q / T, first = s === T0, last = i === B.length - 1 && !first, h = first ? CQ_FLY.g * T * T / 8 : last ? 150 : 30 + 46 * T;
  // up straight, over slowly at the top, then head over heels; off the last one he goes over backward
  const roll = first ? castKeys(k, [[0, [0]], [0.18, [-12]], [0.5, [60]], [0.78, [420]], [1, [720]]])[0] : last ? -360 * smooth(clamp((k - 0.05) / 0.6, 0, 1)) : 360 * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
  return { up: 4 * h * k * (1 - k), roll, k, i, first, last };
}

// ---------------------------------------------------------------- poses
{
  const A = (n, o) => cqPoseAdd(n, Object.assign({ adv: 1 }, o)), N = { wh: 0, gf: 1, gp: 26, fk: -20 };
  // taking it in both hands, and giving it back to the far one: hTake and hTake0 are the same grip, told from either hand
  A('hTake', { w: 1, wh: 1, gp: 34, lHx: 14, lHy: -41, wa: -84, gn: 1, nk: -5, tw: 0.4, drop: 2, ff: 10, fb: -8, tip: 6, face: 4 });
  const t0 = { w: 1, wh: 0, gp: 29, rHx: 13.5, rHy: -36, lHx: 14, lHy: -41, wa: -84, gf: 1, fk: 5, tw: 0.4, drop: 2, ff: 10, fb: -8, tip: 6 };
  A('hTake0', Object.assign({ face: 4 }, t0)); A('hBack', t0);
  A('hPlant', { ff: 10, fb: -8, tip: 8, rHx: -4, rHy: -30, lHx: 26, lHy: -33, drop: 3, lean: 1 });
  // the head let fall forward, under, and trailing low behind him
  A('hDrop', { wh: 0, rHx: 11, rHy: -39, wa: 24, gp: 44, gf: 0, lHx: 18, lHy: -31, drop: 3, lean: 3, tip: 10, tw: 0.3, ff: 11, fb: -8, face: 4 });
  A('hUnder', { wh: 0, rHx: 1, rHy: -40, wa: 92, gp: 54, wz: 0.74, gf: 0, lHx: 17, lHy: -31, drop: 3, lean: 4, tip: 8, ws: 0, ff: 11, fb: -8 });
  A('hTrail', { wh: 0, rHx: -15, rHy: -31, wa: 156, gp: 36, ws: 1, gf: 0, lHx: 13, lHy: -34, drop: 3, lean: 7, tip: 8, tw: -0.2, cfl: 0.5 });
  A('hTrail2', { wh: 0, rHx: -17, rHy: -30, wa: 160, gp: 36, ws: 1, gf: 0, lHx: 11, lHy: -36, drop: 4, lean: 9, tip: 8, tw: -0.3, cfl: 0.6 });
  // and up again after a blow, and carried home upright
  A('hLift', Object.assign({}, N, { wa: -26, rHx: 11, rHy: -44, gp: 34, fk: -16, lean: 2, drop: 3, tip: 2, ff: 14, fb: -10, tw: 0.4 }));
  A('hCarry', { wh: 0, rHx: 6, rHy: -37, wa: -80, gp: 34, gf: 0, lHx: 15, lHy: -27, lean: -1, drop: 1, tip: 2, tw: 0.2 });
  A('hCarryB', { wh: 0, rHx: 6, rHy: -37, wa: -80, gp: 34, gf: 0, lHx: 15, lHy: -27, lean: -1, drop: 1, tip: 2, tw: 0.2 });

  // ---- Reaping Turn
  A('rtCoil', Object.assign({}, N, { wa: 163, rHx: -18, rHy: -28, gp: 32, fk: -22, ws: 1, lean: -5, drop: 8, tip: 4, tw: -0.5, ff: 15, fb: -13, face: 4, sho: 1 }));
  A('rtPass', Object.assign({}, N, { wa: 96, rHx: 0, rHy: -39, gp: 54, wz: 0.66, fk: -22, ws: 1, lean: 4, drop: 8, tip: 8, tw: 0.2, ff: 19, fb: -14 }));
  A('rtRise', Object.assign({}, N, { wa: -8, rHx: 17, rHy: -41, gp: 26, ws: 1, lean: 11, drop: 4, tip: 2, tw: 0.8, ff: 21, fb: -14, cfl: 0.6 }));
  A('rtRiseF', Object.assign({}, N, { wa: -58, rHx: 12, rHy: -58, gp: 24, fk: -18, ws: 1, lean: 4, drop: 0, tip: -8, tw: 0.6, ff: 16, fb: -9, fby: 2, cfl: 0.7 }));
  A('rtUp', Object.assign({}, N, { wa: -90, rHx: 3, rHy: -66, gp: 24, fk: -18, ws: 1, lean: -1, drop: -2, tip: -8, tw: 0.8, ff: 8, fb: -6, cfl: 0.8 }));
  const T = Object.assign({}, N, { wa: -90, rHx: 0, rHy: -66, gp: 24, fk: -18, ws: 0, lean: 0, drop: -1, tip: 0, tw: 1, yw: 1, ff: 5, fb: -5, cfl: 1 });
  A('rtT1', T); A('rtT2', Object.assign({}, T, { fl: 0 }));
  A('rtT3', Object.assign({}, T, { fl: 0, yw: 0, tw: 0.2, wa: -84, lean: 3, drop: 4, ff: 9, fb: -6, fby: 3, rHx: 2, tip: 4 }));
  A('rtHigh', Object.assign({}, N, { wa: -120, rHx: 1, rHy: -66, gp: 20, fk: -16, ws: -1, lean: -6, drop: -3, tip: -8, tw: 0.2, ff: 14, fb: -10, ffy: 5, cfl: 0.4 }));
  A('rtChop', Object.assign({}, N, { wa: 24, rHx: 16, rHy: -37, gp: 26, fk: -22, ws: -1, lean: 14, drop: 10, tip: 16, tw: 0.8, ff: 23, fb: -15, cfl: 0.9, face: 1 }));
  A('rtChopF', Object.assign({}, N, { wa: 31, rHx: 16, rHy: -38, gp: 26, fk: -22, ws: -1, lean: 16, drop: 12, tip: 22, tw: 0.8, ff: 23, fb: -15, face: 4 }));

  // ---- Gate Bar: one hand high on the shaft and one low, and all of him behind it
  const G = { wh: 0, gf: 1, gp: 22, fk: 24, ws: -1 };
  A('gbBar', Object.assign({}, G, { rHx: 7, rHy: -30, wa: -79, lean: 0, drop: 2, tip: 4, tw: 0.4, ff: 10, fb: -9 }));
  A('gbCome', Object.assign({}, G, { rHx: 8, rHy: -31, wa: -76, lean: 9, drop: 4, tip: 8, tw: 0.4, cfl: 0.4, face: 4 }));
  A('gbBack1', Object.assign({}, G, { rHx: 2, rHy: -32, wa: -80, lean: -3, drop: 5, tip: 2, tw: 0.1, ff: 13, fb: -13, face: 4 }));
  A('gbPush1', Object.assign({}, G, { rHx: 15, rHy: -35, wa: -75, lean: 14, drop: 7, tip: 8, tw: 0.7, ff: 21, fb: -17, face: 1, cfl: 0.5 }));
  A('gbPush1F', Object.assign({}, G, { rHx: 16, rHy: -35, wa: -72, lean: 16, drop: 8, tip: 12, tw: 0.7, ff: 21, fb: -17 }));
  A('gbBack2', Object.assign({}, G, { rHx: 1, rHy: -27, wa: -68, lean: -1, drop: 12, tip: 8, tw: -0.1, ff: 15, fb: -13, face: 4 }));
  A('gbPush2', Object.assign({}, G, { rHx: 14, rHy: -35, wa: -98, lean: 11, drop: 1, tip: -6, tw: 0.6, ff: 17, fb: -14, fby: 4, face: 1, cfl: 0.5 }));
  A('gbPush2F', Object.assign({}, G, { rHx: 14, rHy: -37, wa: -104, lean: 10, drop: -1, tip: -10, tw: 0.6, ff: 16, fb: -12, fby: 3 }));
  A('gbBack3', Object.assign({}, G, { rHx: 1, rHy: -41, wa: -84, lean: -6, drop: 0, tip: -6, tw: 0.1, ff: 17, fb: -9, ffy: 8, face: 4 }));
  A('gbPush3', Object.assign({}, G, { rHx: 17, rHy: -31, wa: -62, lean: 17, drop: 10, tip: 14, tw: 0.8, ff: 23, fb: -17, face: 1, cfl: 0.7 }));
  A('gbPush3F', Object.assign({}, G, { rHx: 17, rHy: -30, wa: -60, lean: 18, drop: 11, tip: 18, tw: 0.8, ff: 23, fb: -17 }));
  A('gbTurn', Object.assign({}, G, { rHx: 4, rHy: -41, wa: -82, gp: 40, fk: 17, lean: -2, drop: 2, tip: 2, tw: 0.2, ff: 12, fb: -11 }));
  A('gbLow', Object.assign({}, G, { rHx: -3, rHy: -42, wa: -64, gp: 46, fk: 17, wz: 0.82, lean: -5, drop: 7, tip: 6, tw: -0.3, ff: 15, fb: -13, face: 4 }));
  A('gbButt', Object.assign({}, G, { rHx: 13, rHy: -43, wa: -196, gp: 46, fk: 17, lean: 9, drop: 2, tip: -4, tw: 0.8, ff: 20, fb: -13, fby: 3, face: 1, cfl: 0.6 }));
  A('gbButtF', Object.assign({}, G, { rHx: 9, rHy: -52, wa: -226, gp: 46, fk: 17, lean: -1, drop: -2, tip: -12, tw: 0.7, ff: 16, fb: -10, fby: 2 }));

  // ---- Swing the Post: turned point down on the run, driven in, and then he leaves the ground
  A('spUp', { wh: 0, rHx: 9, rHy: -54, wa: 4, gp: 24, gf: 0, lHx: 17, lHy: -32, drop: 1, lean: 3, tip: 4, tw: 0.3, ff: 12, fb: -9 });
  A('spRun', { wh: 0, rHx: 6, rHy: -66, wa: 74, gp: 15, gf: 0, lHx: 16, lHy: -37, drop: 2, lean: 7, tip: 6, tw: 0.2, cfl: 0.7, face: 4 });
  A('spStab', { wh: 0, rHx: 20, rHy: -60, wa: 90, gp: 17, gf: 0, lHx: 18, lHy: -44, drop: 5, lean: 12, tip: 14, tw: 0.8, ff: 20, fb: -14, face: 1 });
  A('spGrab', { w: 0, wh: 0, rHx: 20, rHy: -64, lHx: 19, lHy: -55, drop: 4, lean: 11, tip: 4, tw: 0.8, ff: 17, fb: -10, fby: 3, lf: 1 });
  const S = { w: 0, wh: 0, lf: 1, tw: 0.6, drop: 0, cfl: 1 };
  A('spTuck', Object.assign({}, S, { rHx: 13, rHy: -64, lHx: 12, lHy: -56, ff: 15, fb: 4, ffy: 19, fby: 15, lean: 3, tip: 8, face: 4 }));
  A('spKick', Object.assign({}, S, { rHx: 5, rHy: -67, lHx: 6, lHy: -62, ff: 6, fb: 0, ffy: -1, fby: 1, lean: 0, tip: 14, face: 1 }));
  A('spLand', Object.assign({}, S, { rHx: 18, rHy: -58, lHx: 18, lHy: -49, ff: 15, fb: -12, lean: 8, drop: 9, tip: 14, cfl: 0 }));
  A('spGrip', { wh: 0, rHx: 19, rHy: -49, wa: 90, gp: 27, gf: 1, fk: -14, ws: 1, lf: 1, lean: 8, drop: 6, tip: 10, tw: 0.8, ff: 17, fb: -13, face: 4 });
  A('spHaul', { wh: 0, rHx: 17, rHy: -51, wa: 86, gp: 27, gf: 1, fk: -14, ws: 1, lf: 1, lean: 11, drop: 13, tip: 20, tw: 0.8, ff: 19, fb: -14, face: 1, sho: 2 });
  A('spRip', Object.assign({}, N, { wa: -14, rHx: 17, rHy: -42, gp: 26, fk: -18, ws: 1, lean: 5, drop: 3, tip: -2, tw: 0.8, ff: 22, fb: -13, cfl: 0.8, face: 1 }));
  A('spRipF', Object.assign({}, N, { wa: -100, rHx: 4, rHy: -67, gp: 24, fk: -18, ws: 1, lean: -7, drop: -2, tip: -14, tw: 0.4, ff: 18, fb: -11, fby: 2, cfl: 0.4 }));

  // ---- Mountain Wheel
  A('mwHigh', { wh: 0, rHx: 10, rHy: -62, wa: -104, gp: 32, gf: 1, fk: 14, lean: -2, drop: -2, tip: -6, tw: 0.5, ff: 11, fb: -8, ffy: 4 });
  A('mwStab', { wh: 0, rHx: 17, rHy: -42, wa: -110, gp: 46, gf: 1, fk: 14, lean: 5, drop: 6, tip: 10, tw: 0.6, ff: 15, fb: -10, face: 4 });
  const M = { w: 0, wh: 0, lf: 1, tw: 0.5 };
  A('mwHold', Object.assign({}, M, { rHx: 15, rHy: -50, lHx: 12, lHy: -58, lean: 3, drop: 2, tip: 2, ff: 14, fb: -10, face: 4 }));
  A('mwPull', Object.assign({}, M, { rHx: 8, rHy: -44, lHx: 12, lHy: -47, lean: -9, drop: 6, tip: -2, ff: 23, fb: -9, face: 1, sho: 2 }));
  A('mwHang', Object.assign({}, M, { rHx: 4, rHy: -30, lHx: 8, lHy: -32, lean: -19, drop: 16, tip: -14, ff: 27, fb: -2, face: 1, sho: 3 }));
  A('mwHang2', Object.assign({}, M, { rHx: 2, rHy: -24, lHx: 6, lHy: -26, lean: -21, drop: 19, tip: -18, ff: 28, fb: -3, face: 2, sho: 3 }));
  const F = Object.assign({}, N, { gp: 22, fk: -16, ws: -1, tw: 0.6, cfl: 1 });
  A('mwGo', Object.assign({}, F, { rHx: 10, rHy: -64, wa: 62, lean: -6, drop: -2, tip: -14, ff: -2, fb: -12, ffy: -2, fby: 3 }));
  A('mwFly', Object.assign({}, F, { rHx: 6, rHy: -66, wa: -60, lean: 2, drop: -2, tip: -14, ff: 2, fb: -10, ffy: 2, fby: 9 }));
  A('mwTop', Object.assign({}, F, { rHx: 1, rHy: -66, wa: -118, lean: -6, drop: 0, tip: -12, ff: 6, fb: -8, ffy: 8, fby: 14, face: 4 }));
  A('mwBall', Object.assign({}, F, { rHx: 7, rHy: -65, wa: -84, lean: 6, drop: 0, tip: 14, ff: 15, fb: 6, ffy: 18, fby: 15, face: 1 }));
  A('mwChop', Object.assign({}, F, { rHx: 16, rHy: -37, wa: 26, gp: 24, fk: -20, lean: 14, drop: 10, tip: 18, ff: 22, fb: -14, face: 1 }));
  A('mwTop2', Object.assign({}, F, { rHx: 5, rHy: -66, wa: -70, lean: 3, drop: 0, tip: 4, ff: 12, fb: 2, ffy: 16, fby: 14, face: 4 }));
  A('mwTop3', Object.assign({}, F, { rHx: -1, rHy: -66, wa: -140, lean: -9, drop: -2, tip: -10, ff: 8, fb: -12, ffy: 10, fby: 16, face: 1, sho: 2 }));
  A('mwEnd', Object.assign({}, F, { rHx: 16, rHy: -35, wa: 30, gp: 24, fk: -20, lean: 18, drop: 14, tip: 22, ff: 25, fb: -16, face: 1 }));
  A('mwEndF', Object.assign({}, F, { rHx: 16, rHy: -35, wa: 31, gp: 24, fk: -20, lean: 19, drop: 16, tip: 30, ff: 25, fb: -16, face: 3, cfl: 0 }));
}

// ---------------------------------------------------------------- the halberd out in the world
// Swing the Post: { x, y, t0, t1 } the post stood there between those times; how far round it he is (degrees: 0 on his own side,
// 180 over the one he's after), and leaning out (0..1)
function cqPostOf(a) {
  if (a.id !== 'cqPost' || a.blows.length < 3) return null; const cut = cqReal(a).length < 3; if (a.cqPo) { if (cut) a.cqPo.t1 = cqReal(a)[cqReal(a).length - 1].L + 0.74; return a.cqPo; }
  const d = View.dirOf(a.actor), s = cqPathAt(a, a.t0 + 0.88); return (a.cqPo = { x: s.x + d * CQ_POST.hand, y: s.y, t0: a.t0 + 0.88, t1: a.blows[2].L - 0.36, g: a.t0 + 0.98, d });
}
function cqSwingAt(a, t) {
  const P = cqPostOf(a), [A, B, C] = a.blows, R = cqReal(a), cut = R.length < 3, Z = R[R.length - 1], e = cut ? Z.L + 0.46 : C.L - 0.56; if (!P || t < P.g || t > e + 0.06) return null;
  const th = cut && t > Z.L ? 180 + 360 * (R.length - 1) + 180 * Math.pow(clamp((t - Z.L) / (e - Z.L), 0, 1), 0.85) : t < A.L ? 180 * Math.pow((t - P.g) / (A.L - P.g), 1.5) : t < B.L ? 180 + 360 * (t - A.L) / (B.L - A.L) : 540 + 180 * Math.pow(clamp((t - B.L) / (e - B.L), 0, 1), 0.85);
  // (he faces the way he is going: turned over as he leaves the one he struck, and again before the next lap: the rack folds as he does)
  const q = th % 360, yw = Math.max(0, 1 - Math.abs(q - 216) / 36, 1 - Math.abs(q - 322) / 36);
  return { th, yw: smooth(yw), away: q > 216 && q < 322, out: smooth(clamp((t - P.g) / 0.26, 0, 1)) * (1 - smooth(clamp((t - e + 0.16) / 0.16, 0, 1))), back: th % 360 < 180 };          // (back: he is on the far side of it from us)
}
// his place, turned out from the post: his hands stay on it
function cqSwingBody(a, t, p) {
  const P = cqPostOf(a), S = cqSwingAt(a, t); if (!S) return null;
  if (S.yw > 0) { p.yw = S.yw; p.tw = lerp(p.tw, 1, S.yw); for (const k of ['rHx', 'lHx', 'ff', 'fb']) p[k] *= 1 - 0.88 * S.yw; }
  const f = 64 * S.out * D2R, D = S.away ? -P.d : P.d, fx = (S.away ? 1 : -1) * Math.cos(S.th * D2R) * Math.sin(f), r = -Math.atan2(fx, Math.cos(f)), G = cqRig(p), pv = p.piv || 44, h = { x: (G.hand.x + G.handL.x) / 2, y: (G.hand.y + G.handL.y) / 2 }, c = Math.cos(r), s = Math.sin(r);
  return { roll: r / D2R, D, x: P.x - D * (h.x * c - (h.y + pv) * s), up: CQ_POST.grip - 4 - pv + (h.x * s + (h.y + pv) * c), S };
}
// a whole halberd on the stage along at(k, w), as a sprite of its own
function cqWorld(q, st, x, y, at, dir, key) {
  if (st.key !== key) { st.key = key; castRamps(CQ); prBegin(-110, -120, 110, 30); cqWeapon(1, at, CQ.R, st.side || -1); const T = st.tas; if (T) { const c = cqTie(1, at); cqTassel(c, T.map((o, i) => cqOff(c, o[0], o[1])), CQ.R.red, 1); } sprKeep(st, true, null, '#ffe6cc'); }
  const l = Light.at(x); sprDraw(q, st, x, y, { flip: dir < 0, shade: l.shade, rimL: l.rimL, rimR: l.rimR });
}
const cqTail = (t, ph, w = 1) => Array.from({ length: 7 }, (_, i) => [w * (i * 0.5 * Math.sin(t * 3 + ph - i * 0.7) + i * 0.4 * (w - 1)), i * 3.3]);
// bent: from its foot b to his hands h (both from where he stands), which hold it L from the foot: part of a circle that long,
// bowed out away from him
function cqBent(b, h, L) {
  const dx = h.x - b.x, dy = h.y - b.y, C = Math.hypot(dx, dy), al = Math.atan2(dx, -dy), q = clamp(C / Math.max(C, L), 0.05, 1); let x = Math.sqrt(Math.max(0, 6 * (1 - q)));
  for (let i = 0; i < 6 && x > 0.02; i++) { const f = Math.sin(x) / x - q, g = (Math.cos(x) * x - Math.sin(x)) / (x * x); x = clamp(x - f / g, 0.001, 3); }          // (sin x / x = chord over length; x half the angle it turns through)
  const S = Math.max(C, L); return { b, d0: al + x, K: x < 0.02 ? 0 : -2 * x / S, s: S };
}
const cqBentAt = B => Object.assign((k, w = 0) => {
  const s = k + 18 - 6, a = B.d0 + B.K * clamp(s, 0, B.s + 4), L = clamp(s, 0, B.s + 4), x = B.K ? (Math.cos(B.d0) - Math.cos(B.d0 + B.K * L)) / B.K : Math.sin(B.d0) * L, y = B.K ? (Math.sin(B.d0 + B.K * L) - Math.sin(B.d0)) / B.K : Math.cos(B.d0) * L, e = s - L;
  return { x: B.b.x + x + Math.sin(a) * e + Math.cos(a) * w, y: B.b.y - y - Math.cos(a) * e + Math.sin(a) * w };
}, { bend: true });
// what of his is out there at fight time t, drawn behind him (front false) or before him
function cqOut(q, v, t, front) {
  const a = View.F && View.F.act && View.F.act.actor === v.u ? View.F.act : null, dir = View.dirOf(v.u), f = Math.floor(t * 30), T = a && CQ_PATH[a.id] && a.blows.length ? cqClock(a, t) : t;
  if (a && a.id === 'cqPost') {
    const P = cqPostOf(a), S = P && cqSwingAt(a, T); if (P && T >= P.t0 && T < P.t1 && front === !!(S ? S.back : false)) {
      const st = a.cqSt || (a.cqSt = { side: 1 }), u = T - P.t0, lean = S ? -Math.cos(S.th * D2R) * 5 * S.out : 0, wob = 2.5 * Math.exp(-u * 7) * Math.sin(u * 60), an = 90 + lean + wob, at0 = castAt({ x: 0, y: CQ_POST.emb }, an); st.tas = cqTail(t, 1, S ? 2.2 * S.out : 1);
      cqWorld(q, st, P.x, P.y, (k, w) => at0(k - 63, w), dir, f);
    }
  }
  if (a && a.id === 'cqWheel' && front) {
    const s = T - a.t0; if (s >= 0.6 && s < CQ_FLY.up && v.p) {
      const st = a.cqSt || (a.cqSt = { side: -1 }), G = cqRig(v.p), B = cqBent({ x: 33, y: 2 }, { x: (G.hand.x + G.handL.x) / 2, y: (G.hand.y + G.handL.y) / 2 + (s > 1.7 ? 0.6 * Math.sin(t * 70) : 0) }, lerp(46, 66, smooth(clamp((s - 0.75) / 0.6, 0, 1)))); a.cqB = B; st.tas = cqTail(t, 2);
      cqWorld(q, st, v.x, v.y, cqBentAt(B), dir, f);
    }
  }
  // knocked out of his hands: over and over through the air, and into the ground before him
  const L = v.cqGone; if (L && L.w === 1 && !front) {
    const s = t - L.t0, D = 0.62, st = L.st || (L.st = { side: -1 }); st.tas = cqTail(t, 3, s < D ? 2 : 1);
    if (s < D) { const k = s / D, at0 = castAt({ x: 0, y: 0 }, lerp(L.a0, 448 + 8, k)), x = lerp(L.x0, L.x1, k), y = lerp(L.y0, L.y1 - 34, k) - 4 * 62 * k * (1 - k); cqWorld(q, st, x, y, (n, w) => at0(n - 28, w), dir, f); }
    else { const u = s - D, at0 = castAt({ x: 0, y: 7 }, 88 + 8 * Math.exp(-u * 5) * Math.cos(u * 44)); cqWorld(q, st, L.x1, L.y1, (n, w) => at0(n - 63, w), dir, u < 1.4 ? f : 'r' + Math.floor(t * 10)); }
  }
}
{
  const b0 = ART.collector.drawBack; ART.collector.drawBack = function (q, v, t) { if (b0) b0.call(this, q, v, t); cqOut(q, v, t, false); };
  FX_KINDS.cqFront = (q, e, u, dt, t) => cqOut(q, e.v, t, true);
}
// taking it up out of the ground (a.cqPick, no other weapon to take): [seconds, pose, ease]
const CQ_PULL = [[0, 'cqNone'], [0.26, 'cqLean'], [0.36, 'cqLean'], [0.56, 'cqTug', 'in'], [0.74, 'cqFree', 'out'], [1.0, 'idle']];
cqPoseAdd('cqNone', { w: 0, wh: 1, wa: 88, gp: 24, ws: -1, ff: 10, fb: -8, tip: 8, drop: 1, rHx: -10, rHy: -27, lHx: 16, lHy: -27 });
cqPoseAdd('cqLean', { w: 0, wh: 1, wa: 88, gp: 24, ws: -1, ff: 14, fb: -10, tip: 8, drop: 4, lean: 6, rHx: -8, rHy: -28, lHx: 25, lHy: -50, face: 4 });
cqPoseAdd('cqTug', { w: 1, wh: 1, wa: 88, gp: 24, ff: 14, fb: -10, tip: 0, drop: 2, lean: 2, rHx: -10, rHy: -28, lHx: 27, lHy: -55, face: 4, ws: -1 });
cqPoseAdd('cqFree', { w: 1, wh: 1, wa: -20, gp: 34, ff: 12, fb: -9, tip: 0, drop: 0, rHx: -9, rHy: -28, lHx: 27, lHy: -46, ws: -1 });

// ---------------------------------------------------------------- on him, every frame
{
  const s0 = ART.collector.state;
  ART.collector.state = function (v, p, t, a) {
    const u = v.u; if (v.cqGone && t < v.cqGone.t0 - 1e-6) v.cqGone = null;
    // nothing in his hands
    if (u.wpn === 0 && v.cqW !== 0 && !u.mem.cqAway) { v.cqW = 0; v.cqChg = null; v.cqBare = t; }
    const pick = a && a.cqPick && t < a.cqPick.t0 + CQ_PICK ? a.cqPick : null;
    if (v.cqW === 0 && a && !pick && !(v.cqGone && v.cqGone.act === a)) {          // (act: broken in the middle of a move of his own, it lies there till the next)
      v.cqW = u.wpn; v.cqGone = null; }
    s0.call(this, v, p, t, a);
    if (pick) {
      const s = cqQ(t - pick.t0), K = pick.ground ? (pick.w === 2 ? CQ_PULL2 : CQ_PULL).map(([at, n, e]) => [at, CQ_POSES[n === 'idle' ? CQ_REST[pick.w] : n], e]) : CQ_DRAW[pick.w], o = cqTrack(K, Math.min(s, K[K.length - 1][0]));
      Object.assign(p, o); if (!pick.ground || p.w) p.w = pick.w; if (!p.w) p.rkm = CQ_ALL & ~(1 << pick.w); const C = pick.ground ? (pick.w === 2 ? CQ_PULL2_CUES : CQ_PULL_CUES) : CQ_CUES['D' + pick.w]; pick.cue = pick.cue || 0; while (pick.cue < C.length && s >= C[pick.cue][0]) C[pick.cue++][1](v, t);
      if (p.w) { v.cqGone = null; v.cqW = u.wpn; }
    } else if (v.cqW === 0) { p.w = 0; p.wh = 0; const k = smooth(clamp((t - (v.cqBare || 0)) / 0.3, 0, 1)); p.lHx = lerp(p.lHx, 15, k); p.lHy = lerp(p.lHy, -26, k); p.rkm = u.mem.cqAway ? CQ_ALL : CQ_ALL & ~(1 << (u.mem.cqGot || 1)); }
    if (u.lost) p.rkm = cqMask(p) & ~u.lost;
    if (a && CQ_PATH[a.id] && !pick) {
      const T = cqClock(a, t), s = T - a.t0, dir = View.dirOf(u);
      if (a.id === 'cqPost') { const P = cqPostOf(a); if (P) p.w = T >= P.t0 && T < P.t1 ? 0 : 1; const W = cqSwingBody(a, T, p); if (W) { p.roll = W.roll; v.flip = W.D < 0; const E = cqReal(a).length < 3 ? cqReal(a)[cqReal(a).length - 1].L + 0.52 : a.blows[2].L - 0.5, k = smooth(clamp((E - T) / 0.08, 0, 1)); v.x = Math.round(lerp(v.x, W.x, k)); v.lift -= Math.round(W.up * k); } }
      else if (a.id === 'cqWheel') { p.w = s >= 0.6 && s < CQ_FLY.up ? 0 : 1; const W = cqAir(a, T); if (W) { p.roll = W.roll; v.lift -= Math.round(W.up); } }
      else if (typeof cqKitState === 'function') cqKitState(v, p, a, T);
      if (!p.w && u.wpn) p.rkm = CQ_ALL & ~(1 << u.wpn);          // (out in the world: its hook on the rack is empty)
      // his feet, by how far he has gone
      const X = dir * cqPathAt(a, T).x, dt = clamp(t - (v.cqWT == null ? t : v.cqWT), 0, 0.1), sp = dt > 0 ? (X - v.cqWX) / dt : 0; if (v.cqWA !== a) { v.cqWA = a; v.cqWD = 0; v.cqWW = 0; v.cqWN = 0; } else if (dt > 0) v.cqWD += X - v.cqWX; v.cqWX = X; v.cqWT = t;
      const air = p.roll || v.lift < -1 || p.nowalk, want = air ? 0 : clamp((Math.abs(sp) - 24) / 50, 0, 1); v.cqWW += clamp(want - v.cqWW, -dt / 0.08, dt / 0.08);
      if (v.cqWW > 0.01) {
        const st = 20 + 12 * clamp((Math.abs(sp) - 80) / 120, 0, 1); cqWalk(p, v.cqWD, 26, v.cqWW); p.drop += v.cqWW * (1 + 1.2 * Math.sin(v.cqWD / 26 * Math.PI)); p.tsw += 0.4 * v.cqWW * Math.sign(sp);
        const n = Math.floor(v.cqWD / 26); if (n !== v.cqWN && v.cqWW > 0.5) { Sfx.play('cqStep'); Fx.dust({ x: v.x + dir * 8, y: v.y, dir: -dir * Math.sign(sp || 1), n: 3, t0: t }); } v.cqWN = n;
      }
    }
  };
}
const CQ_PULL_CUES = [[0.3, cqSay('cqCloth')], [0.5, v => { Sfx.play('cqPull'); const L = v.cqGone; if (L) Fx.kind('pgRocks', { x: L.x1, y: L.y1, n: 7, sp: 70, dir: 0, t0: View.F.t, life: 1, seed: 4 }); }], [0.62, cqSay('cqSwing')], [0.98, cqThud(30, 3, 0.8, 'cqPlant')]];
