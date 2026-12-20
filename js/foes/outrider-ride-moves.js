'use strict';
// THE OUTRIDER'S THREE BIG MOVES (docs/plan/56-three-more-secret-bosses.md, section 3, step 10): the rules, and where she is all the way
// through each. What they look like: outrider-ride-fx.js. Her rule and the ride: outrider-moves.js. On foot: outrider-onfoot-moves.js.
//
//   ouLong   The Long Ride   her ultimate, once, at half health. She rides off to the horizon until she is a dot, and comes back at a gallop.
//                            The lance through one fighter (1); the horse comes down on them as many times as there are fighters, never touching
//                            the ground, in any order, and often twice on the same one (1 each); then standing in the stirrups with the lance in both hands, down the middle at one of them
//                            (1). That last one blocked CLEAN throws her, whatever the gait.
//                            After it she never goes slower than a Canter, and she has the Rope.
//   ouRope   Rope            she leaves the lance in the ground and throws a loop over whoever hit the horse last. They are jerked off their
//                            feet (1), whipped round as she turns (2), and thrown over the horse's head as she stops (3).
//                            Any of them blocked CLEAN: they dig their heels in, the rope goes tight, and the horse loses half its Wind.
//                            The first one dodged: the loop misses, and that is all there is of it.
//   ouVault  Vault           on foot. She takes the lance out of the ground and vaults on it: both heels (1), off them and back to the lance,
//                            and the point of it (2). It is back in the ground behind her when she is done.

const OU_ROPE_WIND = 0.5, OU_ROPE_R = 62;
const OU_RP = { plant: 1.0, swing: 1.3, toss: 2.32, on: 2.66, L1: 2.8, L2: 1.35, L3: 2.7, sling: 0.5 };          // (L2, L3: after the one before)
const OU_LG = { salute: 0.95, dot: 3.62, L1: 6.35, hop: 1.75, gap: 0.56, last: 2.45, far: 198, R: 24, up: 13 };
const OU_VT = { take: 0.68, plant: 1.66, off: 2.08, L1: 2.32, L2: 1.15, pole: 46, d: 58, back: 1.12 };
Object.assign(OU_AFTER, { rope1: 3.5, rope2: 3.5, rope3: 2.6, hop: 2.5, last: 2.75, heel: 3.0, thrust: 2.05 });

// ---------------------------------------------------------------- poses
if (typeof ouPose === 'function') {
  const P = (n, base, o) => ouPose(n, Object.assign({}, OU_POSES[base], o, { adv: 1 })), N = (n, base, o) => P(n, base, Object.assign({ ln: 0 }, o));
  P('rpSet', 'ride', { lean: 6, tip: 12, rEx: 2, rEy: -38, rHx: 8, rHy: -36, wa: -80, lg: 33 });
  N('rpTake', 'ride', { lean: 2, tip: 14, rEx: -3, rEy: -33, rHx: 3, rHy: -28 });
  N('rpSwing', 'ride', { lean: 1, tip: -4, rEx: -5, rEy: -47, rHx: 0, rHy: -57, wd: 0.8, nk: 14 });
  N('rpWind', 'ride', { lean: -5, tip: -8, rEx: -11, rEy: -45, rHx: -11, rHy: -54, wd: 0.8, nk: 14 });
  N('rpToss', 'ride', { lean: 12, tip: 14, rEx: 5, rEy: -43, rHx: 14, rHy: -39, wd: 0.9, nk: 18 });
  N('rpDrag', 'couch', { lean: 9, tip: 12, rEx: 0, rEy: -35, rHx: 7, rHy: -33, wd: 1 });
  N('rpHaul', 'couch', { lean: 15, tip: 22, rEx: 2, rEy: -34, rHx: 10, rHy: -31, nk: 30, hk: -10, wd: 1 });          // (the weight on the other end of it comes on)
  N('rpStop', 'stop', { lean: -9, tip: -8, rEx: -8, rEy: -40, rHx: -9, rHy: -46, hr: -13 });
  N('rpOver', 'stop', { lean: 12, tip: 20, rEx: 4, rEy: -38, rHx: 12, rHy: -32, hr: -4 });          // (and over the top)
  N('rpTaut', 'rear', { lean: -2, tip: -14, rEx: -8, rEy: -40, rHx: -12, rHy: -38, hr: -34, nk: -18, hk: 30, er: 1, ey: 1 });
  N('rpTautB', 'stop', { lean: -12, tip: -18, rEx: -11, rEy: -38, rHx: -14, rHy: -34, hr: -15, nk: -22, hk: 32, er: 1, ey: 1 });
  N('rpCoil', 'ride', { lean: 0, tip: 10, rEx: -5, rEy: -35, rHx: 3, rHy: -35 });
  P('rpGrab', 'ride', { lean: 6, tip: 10, rEx: 2, rEy: -38, rHx: 8, rHy: -36, wa: 83, lg: 33 });
  // the salute, the long way out and back, the leap, each landing on somebody, the last run
  P('lUp', 'rear', { lean: 6, tip: -6, rEx: -1, rEy: -50, rHx: 3, rHy: -58, wa: -92, lg: 24, hr: -44 });
  P('lFar', 'couch', { lean: 4, wa: -40, lg: 22 });
  P('lGather', 'ride', { hr: 4, hy: 5, nk: 20, hk: 0, er: 1, nfx: 8, ffx: 10, nhx: 8, fhx: 10, lean: 8, tip: 10, wa: -120, wd: 0.8 });
  P('lLeap', 'ride', { hr: -17, hy: -2, nk: 4, hk: 12, er: 0.8, nfk: 0.35, ffk: 0.25, nfu: 8, ffu: 8, nfc: 1, ffc: 1, nhx: -9, fhx: -7, nhu: 3, fhu: 2, lean: 9, tip: 8, wa: -138, wd: 0.9 });
  P('lTop', 'ride', { hr: 0, hy: -2, nk: 16, hk: 4, er: 0.8, nfu: 14, ffu: 14, nfc: 1, ffc: 1, nfx: 2, ffx: 4, nhu: 13, fhu: 12, nhc: 1, fhc: 1, nhx: 2, fhx: 4, lean: 5, tip: 10, rHy: -46, rEy: -42, wa: -150, wd: 0.9 });
  P('lDown', 'ride', { hr: 13, hy: 0, nk: 30, hk: -8, er: 1, nfk: 1, ffk: 0.85, nhx: -6, fhx: -4, nhu: 13, fhu: 11, nhc: 0.8, fhc: 0.7, lean: 2, tip: 16, rHy: -46, rEy: -42, wa: -156, wd: 0.9 });
  P('lPush', 'ride', { hr: 4, hy: 4, nk: 22, hk: 0, er: 1, nfx: 7, ffx: 9, nfu: 2, ffu: 2, nhx: 4, fhx: 6, nhu: 8, fhu: 7, nhc: 0.6, fhc: 0.6, lean: 8, tip: 14, wa: -146, wd: 0.8 });
  const UP = { rn: 0, ff: 5, fb: 1, drop: -6, rEx: -5, rEy: -46, rHx: 1, rHy: -44, lEx: 6, lEy: -44, lHx: 11, lHy: -42 }, U = (n, base, o) => P(n, base, Object.assign({}, UP, o));
  U('lRise', 'ride', { lean: -2, tip: -4, rHy: -50, lHy: -52, wa: -64, lg: 14, nk: 6, hk: 10 });
  U('lStand', 'couch', { lean: 8, tip: 10, wa: 2, lg: 14, nk: 26 });
  U('lAim', 'couch', { lean: 12, tip: 16, rHx: 0, lHx: 10, lHy: -41, wa: 20, lg: 16, nk: 30, hk: -10 });
  U('lHit', 'couch', { lean: 17, tip: 20, rEx: -1, rHx: 7, lHx: 14, rHy: -41, lHy: -37, wa: 19, lg: 16, nk: 32, hk: -10 });
  U('lThru', 'couch', { lean: 4, tip: 2, rHy: -50, rHx: -3, lHx: 6, lHy: -52, wa: -44, lg: 16 });
  // the vault, on foot. (wa while the pole is planted: worked out from where it stands)
  if (OU_POSES.sStand || typeof View === 'undefined') ouVaultPoses(); else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', ouVaultPoses);          // (sStand is laid down in outrider-onfoot-fx.js)
}
function ouVaultPoses() {
  const S = (n, o) => ouPose(n, Object.assign({}, OU_POSES.sStand, { ln: 1, lg: 16 }, o));
  S('vRun', { ff: 6, fb: -6, drop: 3, lean: 8, tip: 4, rEx: -3, rEy: -38, rHx: 4, rHy: -34, lEx: 8, lEy: -37, lHx: 12, lHy: -36, wa: -14, wd: 0.9 });
  S('vPlant', { ff: 8, fb: -8, drop: 2, lean: 5, tip: -6, rEx: 1, rEy: -46, rHx: 8, rHy: -47, lEx: 8, lEy: -42, lHx: 12, lHy: -40, wa: 34, wd: 0.8 });
  S('vHang', { ff: 12, fb: 8, ffy: 18, fby: 17, drop: 0, lean: 1, tip: 2, rEx: 3, rEy: -46, rHx: 8, rHy: -50, lEx: 7, lEy: -42, lHx: 10, lHy: -42, wd: 0.9 });
  S('vTuck', { ff: 8, fb: 6, ffy: 24, fby: 22, drop: 2, lean: 5, tip: 14, rEx: 3, rEy: -44, rHx: 8, rHy: -44, lEx: 6, lEy: -40, lHx: 10, lHy: -39, wd: 0.9 });
  S('vHeels', { ln: 0, ff: 7, fb: 3, ffy: 11, fby: 12, drop: -2, lean: -3, tip: 12, rEx: -8, rEy: -42, rHx: -13, rHy: -46, lEx: -4, lEy: -42, lHx: -9, lHy: -48, wd: 0.9 });
  S('vOff', { ln: 0, ff: 6, fb: 4, ffy: 22, fby: 21, drop: 4, lean: 6, tip: 20, rEx: 3, rEy: -36, rHx: 8, rHy: -32, lEx: 5, lEy: -36, lHx: 9, lHy: -33, wd: 0.6 });
  S('vLand', { ln: 0, ff: 11, fb: -8, drop: 10, lean: 8, tip: 2, rEx: 4, rEy: -36, rHx: 10, rHy: -34, lEx: 8, lEy: -33, lHx: 12, lHy: -27, wd: 0.3 });
  S('vGrip', { ff: 9, fb: -8, drop: 6, lean: 2, tip: 4, rEx: 4, rEy: -40, rHx: 11, rHy: -41, lEx: 6, lEy: -36, lHx: 11, lHy: -33, wa: 92, lg: 33, wd: 0.2 });
  S('vSpin', { ff: 6, fb: -6, drop: 3, lean: -3, tip: -6, rEx: -2, rEy: -48, rHx: 2, rHy: -56, lEx: 6, lEy: -42, lHx: 9, lHy: -48, wa: -120, lg: 30, wd: 0.7 });
  S('vDraw', { ff: 5, fb: -11, drop: 7, lean: -7, tip: 4, rEx: -12, rEy: -38, rHx: -11, rHy: -34, lEx: 4, lEy: -38, lHx: 8, lHy: -33, wa: -8, lg: 32, wd: 0.5 });
  S('vThrust', { ff: 15, fb: -13, drop: 9, lean: 14, tip: 16, rEx: 5, rEy: -37, rHx: 12, rHy: -35, lEx: -3, lEy: -38, lHx: 1, lHy: -32, wa: -18, lg: 28, wd: 0.9 });
  S('vBack', { ff: 6, fb: -6, drop: 3, lean: 8, tip: 4, rEx: -2, rEy: -38, rHx: 5, rHy: -35, wa: -66, lg: 26, wd: 0.8 });
  S('vSet', { ff: 8, fb: -6, drop: 5, lean: 5, tip: 12, rEx: 4, rEy: -40, rHx: 10, rHy: -40, wa: 83, lg: 33, wd: 0.2 });
}

// ---------------------------------------------------------------- the moves
Object.assign(MOVES, {
  ouRope: {
    name: 'Rope', who: 'outrider', ouRide: true, holdPc: true, reach: OU_ROPE_R, delay: 1.3, aimAt: F => { const u = ouOf(F); return (u && F.living('hero').find(q => q.id === u.mem.hitBy && !q.veiled)) || null; },
    lead: [[0.3, 'gGo', 0.3], [0.86, 'rpSet', 0.3], [1.0, 'rpSet', 0], [1.2, 'rpTake', 0.18], [1.5, 'rpSwing', 0.28], [2.1, 'rpSwing', 0], [2.26, 'rpWind', 0.16], [2.38, 'rpToss', 0.12, 'in'], [2.56, 'rpToss', 0]],
    blows: [ouBlow(OU_RP.L1, 'rope1', { wt: 8, str: 0.7, keys: [[-0.1, 'rpDrag', 0.14], [0, 'rpHaul', 0.1, 'in'], [0.1, 'rpHaul', 0], [0.34, 'rpDrag', 0.24]] }),
      ouBlow(OU_RP.L1 + OU_RP.L2, 'rope2', { wt: 9, str: 0.8, keys: [[-0.12, 'rpHaul', 0.18, 'in'], [0, 'rpHaul', 0], [0.1, 'rpHaul', 0], [0.4, 'rpDrag', 0.3]] }),
      ouBlow(OU_RP.L1 + OU_RP.L2 + OU_RP.L3, 'rope3', { wt: 12, str: 1.15, big: true, keys: [[-0.66, 'rpDrag', 0], [-0.44, 'rpStop', 0.2, 'out'], [-0.3, 'rpStop', 0], [-0.1, 'rpOver', 0.2, 'in'], [0, 'rpOver', 0], [0.2, 'rpOver', 0]] })],
    tail: [], end: OU_AFTER.rope3,
  },
  ouLong: {
    name: 'The Long Ride', who: 'outrider', hint: 'She rides a long way off, and then she comes back', ouRide: true, holdPc: true, ult: true, banner: true, reach: OU_PASS_R, delay: 1.2, spread: 'row', mix: true, plan: ouLongPlan,
    lead: [[0.34, 'stop', 0.3, 'out'], [0.62, 'lUp', 0.28, 'out'], [0.84, 'lUp', 0], [1.08, 'gGo', 0.24], [1.5, 'lFar', 0.4], [5.5, 'lFar', 0], [5.95, 'gDown', 0.4], [6.13, 'gLance', 0.18]],
    blows: [ouBlow(OU_LG.L1, 'lance', { wt: 10, str: 0.9, big: true, keys: [[0, 'gHit', 0.14, 'in'], [0.12, 'gHit', 0], [0.34, 'gThru', 0.22, 'out'], [0.8, 'gWheel', 0.3]] }),
      ...[0, 1, 2].map(i => ouBlow(OU_LG.L1 + OU_LG.hop + i * OU_LG.gap, 'hop', { wt: 8, str: 0.6, body: true, keys: i ? [[-0.33, 'lPush', 0.06], [-0.18, 'lTop', 0.14, 'out'], [0, 'lDown', 0.16, 'in']] : [[-0.52, 'lGather', 0.2], [-0.4, 'lLeap', 0.12, 'out'], [-0.18, 'lTop', 0.2], [0, 'lDown', 0.16, 'in']] })),
      ouBlow(OU_LG.L1 + OU_LG.hop + 2 * OU_LG.gap + OU_LG.last, 'last', { wt: 14, str: 1.5, big: true, keys: [[-2.2, 'lPush', 0.08], [-2.08, 'lTop', 0.12, 'out'], [-1.92, 'lLeap', 0.14], [-1.74, 'gGo', 0.16], [-1.4, 'gGo', 0], [-1.06, 'lRise', 0.32, 'out'], [-0.9, 'lRise', 0], [-0.56, 'lStand', 0.3], [-0.16, 'lAim', 0.34], [0, 'lHit', 0.12, 'in'], [0.16, 'lHit', 0], [0.42, 'lThru', 0.26, 'out']] })],
    tail: ouTail(OU_AFTER.last), end: OU_AFTER.last,
  },
  ouVault: {
    name: 'Vault', who: 'outrider', ouFoot: true, reach: 12, delay: 1.1,
    lead: [[0, 'sStand', 0], [0.2, 'sRunO', 0.18], [0.54, 'sRunO', 0], [0.66, 'vSet', 0.12], [0.72, 'vSet', 0], [0.94, 'vRun', 0.2], [1.46, 'vRun', 0], [1.64, 'vPlant', 0.16], [1.84, 'vHang', 0.2, 'out'], [2.06, 'vTuck', 0.2]],
    blows: [ouBlow(OU_VT.L1, 'heel', { wt: 10, str: 0.95, body: true, keys: [[0, 'vHeels', 0.2, 'in'], [0.08, 'vHeels', 0], [0.2, 'vOff', 0.12], [0.4, 'vOff', 0], [0.52, 'vLand', 0.12]] }),
      ouBlow(OU_VT.L1 + OU_VT.L2, 'thrust', { wt: 10, str: 1.05, big: true, keys: [[-0.5, 'vGrip', 0.12], [-0.42, 'vGrip', 0], [-0.2, 'vSpin', 0.2], [-0.08, 'vDraw', 0.12], [0, 'vThrust', 0.08, 'in'], [0.18, 'vThrust', 0]] })],
    tail: [], end: OU_AFTER.thrust,
  },
});
// what is left of each after the way it ended
{
  const HOME = e => [[e - 1.5, 'rpCoil', 0], [e - 1.32, 'rpGrab', 0.18], [e - 0.95, 'gHome', 0.36], [e - 0.34, 'gHome', 0], [e, 'gStand', 0.34]];
  const OFF = e => [[0.14, 'rpTautB', 0.12, 'out'], [0.34, 'rpTaut', 0.2, 'out'], [0.56, 'rpTaut', 0], [0.78, 'rpTautB', 0.2], [1.02, 'rpCoil', 0.24]].concat(HOME(e)), MISS = e => [[0.3, 'rpToss', 0.2], [0.62, 'rpCoil', 0.32]].concat(HOME(e)), END = e => [[0.46, 'rpCoil', 0.28]].concat(HOME(e));
  const t0 = ouTail; ouTail = function (e, a) { return a && a.id === 'ouRope' ? (a.ouTaut ? OFF : a.bi >= 3 ? END : MISS)(e) : t0(e); };
  OU_FTAIL.heel = [[0.14, 'vOff', 0.12], [0.4, 'vOff', 0], [0.52, 'vLand', 0.12], [0.7, 'vGrip', 0.14], [0.86, 'vGrip', 0], [1.06, 'vBack', 0.2], [1.94, 'vBack', 0], [2.06, 'vSet', 0.12], [2.16, 'vSet', 0], [2.34, 'sRun', 0.16], [2.78, 'sRun', 0], [2.98, 'sStand', 0.2]];
  OU_FTAIL.thrust = [[0.36, 'vDraw', 0.18], [0.52, 'vBack', 0.16], [1.0, 'vBack', 0], [1.12, 'vSet', 0.12], [1.22, 'vSet', 0], [1.4, 'sRun', 0.16], [1.82, 'sRun', 0], [2.02, 'sStand', 0.2]];
}
// one through the lance, then the horse on them in an order of its own, then any one of them
function ouLongPlan(F, a) {
  const B = a.blows, H = [...new Set(B.map(b => b.tgt))].filter(Boolean), n = H.length, r = makeRng((Math.imul(F.seed, 2654435761) ^ Math.imul(F.n + 23, 1597334677)) >>> 0), R = H.slice(); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; }
  const W = foeWild(R, n, r), E = B[B.length - 1]; a.blows = B.slice(0, 1 + n).concat(E); a.blows[0].tgt = H[0]; W.forEach((h, i) => { const b = a.blows[1 + i]; b.tgt = h; b.L = a.t0 + OU_LG.L1 + OU_LG.hop + i * OU_LG.gap; });
  E.tgt = H[Math.floor(r() * n)]; E.L = a.blows[n].L + OU_LG.last; a.blows.forEach((b, i) => { b.i = i; }); a.target = H[0];
}

// ---------------------------------------------------------------- where she is
// THE ROPE: out to where the lance stands, back past them with the loop, round the far end, the whole length, round again, and stopped dead
function ouRopeCourse(a) {
  const H = a.actor, T = a.target, n = a.done ? a.bi : 3, L1 = a.blows[0].L - a.t0, L2 = L1 + OU_RP.L2, L3 = L2 + OU_RP.L3, Y = ouLaneY(T.y - 5), Y2 = ouLaneY(Y > 282 ? Y - 34 : Y + 34), Q = OU_LANCE_AT; let z;
  const P = [[0, H.x, H.y], [0.34, H.x + 22, H.y], [0.86, Q.x - 14, Q.y - 1], [OU_RP.plant, Q.x - 8, Q.y - 1], [1.22, Q.x + 14, Q.y - 6], [1.42, Q.x + 12, Q.y - 14], [1.66, Q.x - 22, lerp(Q.y, Y, 0.5)], [OU_RP.toss, T.x + 98, Y], [L1, T.x - 66, Y]], turns = [[0.02, 0.3, -1], [1.12, 0.32, 1]];
  if (n === 1) { P.push([L1 + 0.22, T.x - 80, Y], [L1 + 0.9, T.x - 78, Y]); turns.push([L1 + 0.86, 0.34, -1]); z = L1; }
  else {
    P.push([L1 + 0.34, 86, Y], [L1 + 0.56, 58, lerp(Y, Y2, 0.4)], [L1 + 0.8, 88, Y2], [L2, 262, Y2]); turns.push([L1 + 0.42, 0.32, -1]);
    if (n === 2) { P.push([L2 + 0.22, 276, Y2], [L2 + 0.9, 274, Y2]); z = L2; }
    else { P.push([L2 + 0.92, 548, Y2], [L2 + 1.16, 594, lerp(Y2, Y, 0.3)], [L2 + 1.4, 560, Y], [L3 - 0.66, T.x + 136, Y], [L3 - 0.42, T.x + 98, Y], [L3 + 0.36, T.x + 96, Y]); turns.push([L2 + 1.06, 0.32, 1], [L3 + 0.34, 0.34, -1]); z = L3; }
  }
  // home by way of the lance
  const E = z + ouAfter(a, a.blows[n - 1]), g = E - 1.32; P.push([g, Q.x - 7, Q.y - 1], [g + 0.23, Q.x + 15, Q.y - 7], [g + 0.43, Q.x + 6, Q.y - 15], [g + 0.69, Q.x - 32, Q.y - 13], [E - 0.14, H.x + 5, H.y], [E, H.x, H.y]); turns.push([g + 0.13, 0.36, 1]);
  return Object.assign(ouLine(ouPts(P), turns), { grab: g });
}
// THE LONG RIDE: round and away to the horizon, the dot turns, and in again; by them, back over the top of them, out to the edge, and down the middle
function ouLongCourse(a) {
  const H = a.actor, D = OU_LG, n = a.done ? a.bi : a.blows.length, B = a.blows, N = B.length - 2, L = B.map(b => b.L - a.t0), T = B[0].tgt || a.target, Y = ouLaneY(T.y + 4), fin = a.ouThrown ? OU_STAY : H, P = [], turns = [[0.92, 0.32, -1], [1.98, 0.36, 1], [D.dot, 0.34, -1], [5.3, 0.36, 1]], F = D.far;
  const at = (t, x, y, z = 1) => P.push({ t, x, y, z }), home = (t, f) => { const E = t + ouAfter(a, B[n - 1]); at(E - 0.16, fin.x - 3, fin.y); at(E, fin.x, fin.y); if (f < 0) turns.push([E - 0.34, 0.32, 1]); };
  at(0, H.x, H.y); at(D.salute, H.x, H.y); at(1.34, 506, 284); at(1.72, 590, 268, 0.84); at(2.08, 612, 250, 0.6); at(2.5, 556, 228, 0.35); at(3.0, 450, 208, 0.16); at(3.35, 382, F + 2, 0.1); at(D.dot, 352, F, 0.08); at(4.0, 350, F, 0.08);
  at(4.34, 378, F + 1, 0.1); at(4.75, 462, F + 11, 0.22); at(5.12, 566, 230, 0.46); at(5.42, 618, 254, 0.72); at(5.72, 584, lerp(268, Y, 0.6), 0.94); at(5.98, 470, Y); at(L[0], T.x + OU_PASS_R, Y); const Z = L[0];
  if (n === 1) { at(Z + 0.46, T.x - 48, Y); at(Z + 0.78, T.x - 104, Y - 8); at(Z + 1.0, T.x - 116, Y - 20); at(Z + 1.26, T.x - 92, Y - 30); turns.push([Z + 0.84, 0.34, -1]); home(Z, -1); return ouLine(P, turns); }
  const R = []; let d = 1;          // (R: which way it faces and where it is as it comes down on each of them: 1 to the right)
  for (let i = 1; i <= N; i++) { const h = B[i].tgt, w = i > 1 ? B[i - 1].tgt : null; if (w) { const dx = h.x - w.x; if (Math.abs(dx) > 14) d = dx > 0 ? 1 : -1; } R.push({ h, d, x: h.x - d * D.R, y: h.y + 3 }); }
  const J = R[0], Y1 = ouLaneY(J.y); at(Z + 0.34, T.x - 70, Y); at(Z + 0.66, 78, lerp(Y, Y1, 0.2)); at(Z + 0.88, 56, lerp(Y, Y1, 0.55)); at(Z + 1.08, 84, lerp(Y, Y1, 0.85)); at(L[1] - 0.42, J.x - 102, Y1); turns.push([Z + 0.72, 0.32, -1]);
  const m = Math.min(N, n - 1); for (let i = 0; i < m; i++) { at(L[1 + i], R[i].x, ouLaneY(R[i].y)); if (i + 1 < m && R[i + 1].d !== R[i].d) turns.push([L[1 + i] + 0.14, 0.26, -R[i + 1].d]); }
  const K = L[m], q = R[m - 1]; if (q.d < 0) turns.push([K + 0.12, 0.3, -1]); at(K + 0.48, q.h.x + 96, ouLaneY(lerp(q.y, 288, 0.3)));
  if (n <= N + 1) { at(K + 0.9, 520, 274); at(K + 1.2, 566, 272); turns.push([K + 1.05, 0.34, 1]); home(K, 1); return Object.assign(ouLine(P, turns), { R }); }
  const G = B[n - 1].tgt || a.target, X = L[n - 1], Yl = ouLaneY(G.y + 4); at(K + 0.92, 566, 282); at(K + 1.1, 600, lerp(282, Yl, 0.4)); at(K + 1.34, 606, Yl); at(X - 0.82, 600, Yl); at(X - 0.6, 560, Yl); at(X, G.x + OU_PASS_R + 3, Yl); turns.push([K + 1.02, 0.34, 1]);
  at(X + 0.46, G.x - 64, Yl); at(X + 0.78, G.x - 116, Yl - 8); at(X + 1.0, G.x - 126, Yl - 20); at(X + 1.26, G.x - 98, Yl - 30); turns.push([X + 0.84, 0.34, -1]); home(X, -1); return Object.assign(ouLine(P, turns), { R });
}
// how far off the floor the horse is in the leap, or null when it isn't
function ouLongUp(a, T) {
  const B = a.blows, N = B.length - 2, m = a.done ? Math.min(N, a.bi - 1) : N, U = OU_LG.up; if (m < 1) return null; const t0 = B[1].L - 0.42, K = B[m].L, t1 = K + 0.48; if (T <= t0 || T >= t1) return null;
  if (T < B[1].L) { const k = (T - t0) / 0.42; return { up: U * k + 58 * 4 * k * (1 - k) }; }
  for (let i = 1; i < m; i++) if (T < B[i + 1].L) { const k = (T - B[i].L) / (B[i + 1].L - B[i].L), g = clamp((k - 0.16) / 0.84, 0, 1); return { up: U - 5 * Math.sin(Math.PI * clamp(k / 0.16, 0, 1)) + 160 * g * (1 - g) }; }
  const k = (T - K) / 0.48, g = clamp((k - 0.14) / 0.86, 0, 1); return { up: U * (1 - g) - 5 * Math.sin(Math.PI * clamp(k / 0.14, 0, 1)) + 136 * g * (1 - g) };
}
{ const c0 = ouCourse; ouCourse = function (a) { return a.id === 'ouRope' && a.blows.length ? ouRopeCourse(a) : a.id === 'ouLong' && a.blows.length ? ouLongCourse(a) : c0(a); }; }
// THE VAULT: to the lance, in with it, up on it, down on them, off them back to it, in again, and back to put it where it was
const ouPoleAt = a => a.target.x + OU_VT.pole;
function ouVaultWay(a, T) {
  const H = a.actor, G = a.target, V = OU_VT, n = a.done ? a.bi : 2, Y = ouLaneY(G.y + 3), X0 = ouPoleAt(a), L1 = V.L1, L2 = L1 + V.L2, Q = OU_LANCE_AT, key = 'v' + n, hx = X0 + V.d * Math.sin(55 * Math.PI / 180) + 8, z = n < 2 ? L1 + 2.06 : L2 + V.back;          // (z: when the lance goes back in the ground)
  if (!a._ouC || a._ouC.key !== key) {
    const W = Q.x - 8, P = [[0, H.x, H.y], [0.16, H.x + 4, H.y], [0.6, W - 6, Q.y - 1], [V.take, W, Q.y - 1], [0.78, W - 3, Q.y - 1], [V.plant, hx, Y], [V.off, X0 + 4, Y], [L1, G.x + 15, Y], [L1 + 0.52, X0 + 25, Y], [L1 + 0.9, X0 + 23, Y]];
    if (n > 1) P.push([L2 - 0.1, G.x + 64, Y], [L2, G.x + 53, Y], [L2 + 0.22, G.x + 52, Y], [L2 + 0.42, G.x + 68, Y]); P.push([z - 0.06, W - 3, Q.y - 1], [z, W, Q.y - 1], [z + 0.12, W - 2, Q.y - 1], [z + 0.72, H.x + 5, H.y], [z + 0.86, H.x, H.y]);
    a._ouC = Object.assign(ouLine(ouPts(P), []), { key });
  }
  const s = T - a.t0, W = ouOn(a._ouC, s), O = { x: W.x, y: W.y, d: W.d, sp: W.sp, up: 0, roll: 0, air: false, pole: null, z, L1, L2, n };
  O.fl = s < V.take - 0.02 || (s > (n < 2 ? L1 + 1.0 : L2 + 0.46) && s < z + 0.1) ? 0 : 1;
  if (s >= V.plant && s < V.off) { const k = (s - V.plant) / (V.off - V.plant); O.pole = lerp(55, -10, Math.pow(k, 0.85)); O.roll = -78 * smooth(clamp((k - 0.1) / 0.9, 0, 1)); O.air = true; }
  else if (s >= V.off && s < L1) { const k = (s - V.off) / (L1 - V.off); O.up = lerp(44, 17, k * k); O.roll = lerp(-78, -58, k); O.air = true; }
  else if (s >= L1 && s < L1 + 0.52) { const k = clamp((s - L1 - 0.07) / 0.45, 0, 1); O.up = k > 0 ? ouArc(k, 46, 17) : 17; O.roll = k >= 1 ? 0 : k > 0 ? lerp(-58, -360, smooth(k)) : -58; O.air = true; }
  O.run = O.air || (s > L1 && s < (n < 2 ? L1 + 1.0 : L2 + 0.44)) ? 0 : smooth(clamp((W.sp - 36) / 70, 0, 1)); return O;
}
{ const c0 = ouCutWay; ouCutWay = function (a, T) { return a.id === 'ouVault' ? ouVaultWay(a, T) : c0(a, T); }; }

// ---------------------------------------------------------------- what comes of them
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.id !== 'ouRope' || a.actor.down) return fr0(F, a, b); sigOath(F, a, b);
    const tight = b.key === 'act' && b.grade === 'clean', slip = a.bi === 0 && b.key === 'dodge' && (b.grade === 'clean' || b.grade === 'good'), h = ouHorseOf(F); if (!tight && !slip) return fr0(F, a, b);
    a.cut = true; if (tight) a.ouTaut = { L: b.L, i: b.i }; else a.ouSlip = true; a.blows = a.blows.concat([{ def: b.def, i: 9, L: b.L + 9, grade: null, tgt: a.target }]);          // (the horse's Wind is what it costs her: no counter on top)
    const r = fr0(F, a, b); a.blows = a.blows.filter(q => q.i !== 9); if (tight && h && !h.down) { fightEmit(F, 'ouTaut', { unit: h, act: a }); ouBlown(F, OU_ROPE_WIND); } return r;
  };
  // whoever hit the horse last is the one the Rope is for; and once she has made the Long Ride the horse never walks again
  const fh0 = fightHurt; fightHurt = function (F, u, n) { if (ouHorseIs(u) && n > 0 && F.act && F.act.actor.side === 'hero') { const q = ouOf(F); if (q) q.mem.hitBy = F.act.actor.id; } return fh0(F, u, n); };
  const em0 = fightEmit; fightEmit = function (F, type, data) { const r = em0(F, type, data), u = type === 'actEnd' && data.act && data.act.move.ouRests && data.act.actor; if (u && u.mem.rode && !u.winded && !u.down && !ouGaitOf(u)) ouSetGait(F, u, 1, 'up'); return r; };
  // test fights: at half health, with the Long Ride to come; and with it done, so she has the Rope
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = ouOf(F); if (u && def.ouHalf) u.hp = Math.round(u.hpMax * 0.49); if (u && def.ouRode) u.mem.rode = true; return F; };
  FIGHTS.ouHalf = Object.assign({}, FIGHTS.outrider, { ouGait: 1, ouHalf: 1 }); FIGHTS.ouRoped = Object.assign({}, FIGHTS.ouHalf, { ouRode: 1 });
  if (typeof withParty === 'function') for (const id of ['ouHalf', 'ouRoped']) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
}
