'use strict';
// THE LAUNDRESS's body (moves: laundress-moves.js; effects: laundress-fx.js; the staff's colours: porter.js). Forearms like bolsters, sleeves shoved up past
// the elbow, a spotted red scarf knotted on top, a green dress, a big cream apron, wooden shoes; a basket of washing on one hip, a cane beater on her shoulder.
//
// Pose channels over cast.js's (x+ toward the party):
//   bt ba   the beater: held, where its head points     bs  the basket on her hip     sh  the folded sheet under her far arm
//   wr wz wa cl cv   the wrung sheet: held; 1: between both hands, being wrung; or where it points, how long, how it curls
//   lj la lk   the long johns: held, where they point, how far their legs are kicked up     sw jy as ever

const LND_CANE = clbRamp(['#4a2a0c', '#9c6420', '#dca048', '#ffe4a4']);
const LNDK = clbPerson({ cloth: ['#0a2830', '#1c5458', '#389084', '#90d8b8'], clothF: ['#061a20', '#123a40', '#26645e', '#5c9c88'], red: ['#58101c', '#a42434', '#dc4844', '#ffa088'], skin: ['#743c34', '#c47c5c', '#eeb48c', '#ffe0c0'], dims: { hip: 31, sh: 22, thigh: 15, shin: 16, headUp: 41, arm: 15.6, step: 13, lift: 6, bob: 2.4 }, pal: Object.assign({ h: '#48180c', H: '#8c3c18', J: '#c86c2c', N: '#f4b468', c: '#d87860' }, TWN_PAL), ramps: Object.assign({ skinF: ['#482824', '#885844', '#b48464', '#d0a484'], sheet: ['#5c6488', '#98a4c4', '#ccd6ea', '#f0f4fc'], wick: ['#3c2008', '#84501c', '#c48c3c', '#f0cc80'], stock: ['#5c4a3a', '#a08868', '#d8c49c', '#f4e8c8'], teal: ['#0a2830', '#1c5458', '#389084', '#90d8b8'], tealF: ['#061a20', '#123a40', '#26645e', '#5c9c88'] }, TWN_R) });
LNDK.head = clbHead([
  '.........rRRr...........',
  '......rR.rRQRrRr........',
  '......rRRrRRrRQRr.......',
  '.....rrRRRrrRRRrr.......',
  '...rRRQRWRRRRRRRRr......',
  '..rRRRRRRRRWRRRRRRr.....',
  '..rRWRRRRRRRRRRWRRr.....',
  '..rRRRRRWRRRHHHJHHr.....',
  '..rrRRRrHJNJHHJNNJHh....',
  '...rrhHJJHHhSSSHHJHh....',
  '...hHJJHhSSSSSSSShJh....',
  '...hHHhaSHHHSSSHHHSs....',
  '....haaSSwkkSSSwkkSs....',
  '....asaSSSkkSSSSkkSs....',
  '.....aaSccSSSSTTccSs....',
  '......aSccSSSSTTccS.....',
  '......aaSSSSSSSSSS......',
  '.......aasSSSSSSs.......',
  '........aasssss.........',
  '........asSSSs..........']);
const LND_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 7, fb: -7, lean: 1, tip: 0, drop: 0, rHx: 9, rHy: -43, lHx: -13, lHy: -36, bt: 1, ba: -132, bs: 1, sh: 0, wr: 0, wz: 0, wa: 60, cl: 70, cv: 0, lj: 0, la: 90, lk: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, jy: 0, roll: 0, piv: 36, tm: 0, lf: 0, hid: 0, op: 0, tws: 0 });
const LND_POSES = (function () {
  const b = (o, from = LND_BASE) => Object.assign({}, from, o), P = { idle: b({}) }, N = { bt: 0, bs: 0 }; P.home = P.idle; P.homeW = b({ ...N, go: 1, lean: 4, rHx: 13, rHy: -38, lHx: -12, lHy: -38 }); P.wkGo = b({ ...N, go: 1, lean: 7, rHx: 14, rHy: -40, lHx: -13, lHy: -40 }); P.wkBt = b({ bs: 0, go: 1, lean: 8, rHx: 6, rHy: -45, ba: -146, lHx: 14, lHy: -40 }); P.wkLj = b({ ...N, go: 1, lean: 6, rHx: 13, rHy: -52, lj: 1, la: 100, lHx: -13, lHy: -40 }); P.wkSh = b({ ...N, go: 1, lean: 5, sh: 1, lHx: 9, lHy: -42, rHx: 15, rHy: -42, lf: 1 });
  // ---- Fresh Sheets, and the line
  P.shOut = b({ ...N, sh: 1, drop: 2, lean: 3, tip: 10, rHx: 18, rHy: -40, lHx: 13, lHy: -38, lf: 1 }); P.shLow = b({ ...N, drop: 12, lean: 2, tip: 12, ff: 12, fb: -13, rHx: 2, rHy: -16, lHx: 8, lHy: -14, lf: 1 }); P.shUp = b({ ...N, drop: -1, lean: 10, tip: -14, ff: 15, fb: -13, fby: 3, rHx: 24, rHy: -70, lHx: 18, lHy: -66, lf: 1 }); P.shUpF = b({ lean: 3, rHx: 15, rHy: -84, lHx: 9, lHy: -82, tip: -20 }, P.shUp);
  P.puA = b({ ...N, drop: -1, lean: -1, tip: -16, ff: 7, fb: -8, rHx: 11, rHy: -88, lHx: 9, lHy: -56, lf: 1, op: 0 }); P.puB = b({ ...N, drop: 9, lean: 5, tip: 8, ff: 10, fb: -11, rHx: 9, rHy: -42, lHx: 11, lHy: -76, lf: 1 });
  // ---- Wring
  const W = { ...N, wr: 1 }; P.wrA = b({ ...W, wz: 1, drop: 5, lean: 7, tip: 10, ff: 10, fb: -11, rHx: 28, rHy: -32, lHx: 9, lHy: -56, lf: 1 }); P.wrB = b({ drop: 7, rHx: 30, rHy: -48, lHx: 7, lHy: -36, lean: 9, tip: 4 }, P.wrA); P.wpUp = b({ ...W, drop: 1, lean: -6, ff: 8, fb: -11, rHx: -4, rHy: -74, lHx: 14, lHy: -44, lf: 1, wa: 230, cl: 62, cv: 50 });
  P.wp1A = b({ ...W, drop: 6, lean: -15, tip: -4, ff: 11, fb: -16, rHx: -17, rHy: -54, lHx: 21, lHy: -46, lf: 1, wa: 196, cl: 72, cv: 46 }); P.wp1 = b({ ...W, drop: 9, lean: 17, tip: 6, ff: 20, fb: -16, rHx: 29, rHy: -48, lHx: -17, lHy: -40, wa: 366, cl: 84, cv: -16 }); P.wp1F = b({ lean: 14, rHx: 20, rHy: -30, lHx: -12, wa: 424, cl: 76, cv: 60 }, P.wp1);
  P.wp2A = b({ ...W, drop: -2, lean: -14, tip: -14, ff: 9, fb: -12, fby: 4, rHx: -10, rHy: -80, lHx: 3, lHy: -78, lf: 1, wa: 560, cl: 70, cv: 40 }); P.wp2 = b({ ...W, drop: 14, lean: 22, tip: 14, ff: 22, fb: -18, rHx: 29, rHy: -46, lHx: 23, lHy: -42, lf: 1, wa: 732, cl: 86, cv: 12 }); P.wp2F = b({ drop: 15, lean: 23, rHy: -36, lHy: -32, wa: 742, cl: 84, cv: 8 }, P.wp2); P.wpDone = b({ ...W, lean: -2, tip: -6, rHx: 13, rHy: -44, lHx: -12, lHy: -42, wa: 806, cl: 60, cv: 20 });
  // ---- Beat
  const B = { bs: 0, bt: 1 }; P.btA1 = b({ ...B, drop: 7, lean: -15, tip: -4, ff: 11, fb: -15, rHx: -15, rHy: -52, lHx: 20, lHy: -50, lf: 1, ba: -186 }); P.bt1 = b({ ...B, drop: 7, lean: 16, tip: 6, ff: 19, fb: -15, rHx: 26, rHy: -45, lHx: -15, lHy: -44, ba: 2 }); P.bt1F = b({ lean: 13, rHx: 9, rHy: -36, lHx: -12, ba: 118, drop: 9 }, P.bt1); P.btA2 = b({ ...B, drop: 8, lean: 4, tip: 14, ff: 15, fb: -11, rHx: -3, rHy: -30, lHx: 17, lHy: -52, lf: 1, ba: 166 }); P.bt2 = b({ ...B, drop: 3, lean: 11, tip: -10, ff: 18, fb: -14, rHx: 27, rHy: -52, lHx: -17, lHy: -42, ba: -10 }); P.bt2F = b({ lean: 3, rHx: 11, rHy: -76, ba: -118, drop: 0 }, P.bt2);
  P.btA3 = b({ ...B, drop: 6, lean: -12, tip: -10, ff: 10, fb: -14, rHx: -9, rHy: -70, lHx: -2, lHy: -66, lf: 1, ba: -210 }); P.btA3b = b({ drop: -3, lean: -16, tip: -16, fby: 5, rHx: -10, rHy: -82, lHx: -2, lHy: -79, ba: -224, jy: 5 }, P.btA3); P.bt3 = b({ ...B, drop: 16, lean: 24, tip: 15, ff: 23, fb: -18, rHx: 27, rHy: -43, lHx: 20, lHy: -38, lf: 1, ba: 21 }); P.bt3F = b({ drop: 18, lean: 25, rHy: -36, lHy: -31, ba: 27 }, P.bt3); P.btWave = b({ ...B, lean: -9, tip: -10, rHx: 6, rHy: -36, ba: 62, lHx: 19, lHy: -60, lf: 1, op: 1 });
  // ---- Long Johns
  const L = { ...N, lj: 1 }; P.ljA1 = b({ ...L, drop: 4, lean: -7, ff: 9, fb: -12, rHx: 2, rHy: -46, lHx: 7, lHy: -58, lf: 1, la: 140, lk: 0 }); P.lj1 = b({ ...L, drop: 4, lean: 9, tip: 4, ff: 16, fb: -12, rHx: 22, rHy: -40, lHx: 20, lHy: -52, lf: 1, la: 14, lk: 1 }); P.ljA2 = b({ la: 116, rHx: 9, lHx: 8, rHy: -52, lHy: -62, lk: 0 }, P.lj1); P.lj2 = b({ la: -4, lk: -1, rHx: 23, rHy: -45, drop: 5 }, P.lj1); P.ljA3 = b({ la: 124, rHx: 6, lean: -2, lHx: 6, rHy: -44, lHy: -58, lk: 0 }, P.lj1); P.lj3 = b({ la: 6, lk: 1.4, drop: 7, lean: 13, rHx: 26, lHx: 23 }, P.lj1); P.lj3F = b({ la: 62, lk: 0.2, rHx: 19, lean: 7 }, P.lj3);
  P.ljUp = b({ ...L, drop: 2, lean: -10, tip: -12, ff: 8, fb: -13, rHx: -2, rHy: -80, lHx: 5, lHy: -82, lf: 1, la: 206, lk: 0.2 }); P.ljUpB = b({ drop: -1, lean: -16, fby: 4, rHx: -9, lHx: -2, la: 220 }, P.ljUp); P.ljBig = b({ ...L, drop: 12, lean: 22, tip: 10, ff: 22, fb: -18, rHx: 29, rHy: -46, lHx: 25, lHy: -54, lf: 1, la: 361, lk: 0.24 }); P.ljBigF = b({ drop: 13, la: 382, rHy: -38, lHy: -47, lk: 0.7 }, P.ljBig); P.ljDone = b({ ...L, lean: -3, tip: -4, rHx: 16, rHy: -52, lHx: 14, lHy: -58, lf: 1, la: 450, lk: 0 });
  // ---- Hang Out to Dry
  P.gbRub = b({ ...N, drop: 3, lean: 5, tip: 6, op: 1, rHx: 18, rHy: -43, lHx: 19, lHy: -47, lf: 1 }); P.gbA = b({ ...N, op: 1, drop: 7, lean: -9, tip: -4, ff: 11, fb: -14, rHx: 11, rHy: -30, lHx: 8, lHy: -62, lf: 1 }); P.gb = b({ ...N, drop: 8, lean: 18, tip: 4, ff: 18, fb: -15, rHx: 28, rHy: -38, lHx: 25, lHy: -46, lf: 1 }); P.gbUp = b({ ...N, drop: -1, lean: 5, tip: -14, ff: 13, fb: -9, rHx: 24, rHy: -68, lHx: 21, lHy: -73, lf: 1 }); P.gbPeg = b({ ...N, drop: -3, lean: 8, tip: -16, fby: 5, rHx: 26, rHy: -80, lHx: 21, lHy: -72, lf: 1 }, P.gbUp); P.gbClapA = b({ ...N, op: 1, lean: -2, tip: 2, rHx: 17, rHy: -38, lHx: 17, lHy: -56, lf: 1 }); P.gbClap = b({ rHy: -45, lHy: -50, rHx: 19, lHx: 18 }, P.gbClapA);
  P.guard = b({ bs: 0, drop: 5, lean: -4, ff: 10, fb: -10, rHx: 17, rHy: -40, lHx: 15, lHy: -56, lf: 1, ba: -70 }); P.daze = b({ ...N, drop: 9, lean: 13, tip: 20, rHx: 12, rHy: -26, lHx: 4, lHy: -26, lf: 1 });
  P.arOff = b({ hid: 1 }); P.arIn = b({ go: 1, lean: 3, ba: -140 }); P.arSet = b({ drop: 6, lean: 8, tip: 10, ff: 12, fb: -8 }); P.arSpin = b({ bs: 1, bt: 1, lean: -2, rHx: 15, rHy: -62, ba: -80, tip: -6 });
  P.flHit = b({ ...N, lean: -15, tip: -16, drop: 3, op: 1, rHx: -6, rHy: -66, lHx: -17, lHy: -58 }); P.flTw = b({ ...N, drop: 4, lean: 4, tip: -6, op: 1, rHx: 21, rHy: -74, lHx: -19, lHy: -72 }); P.flSit = b({ ...N, drop: 27, lean: -5, tip: 14, ff: 24, fb: 15, rHx: 17, rHy: -21, lHx: -13, lHy: -13, op: 1 }); return P;
})();
// the beater: a wrapped handle, a long shaft, and a knot of cane: two loops, one more at the top, a ring in the middle
function lndBeaterAt(h, an, R) {
  const u = castAt(h, an), loop = (c, rx, ry, n = 14) => { prPart(); prChain(Array.from({ length: n + 1 }, (_, i) => u(c[0] + Math.cos(i / n * TAU) * rx, c[1] + Math.sin(i / n * TAU) * ry)), Array(n + 1).fill(1.25), LND_CANE); };
  prPart(); prCap(u(4), u(27), 1.8, 1.5, LND_CANE); loop([33, -6], 7.4, 5.2); loop([33, 6], 7.4, 5.2); loop([42, 0], 7, 6.6); loop([34, 0], 3.6, 3.4, 9); prLine(u(27, -1), u(48, 1), LND_CANE.m, true); for (const [x, y] of [[27, 0], [36, -3.4], [36, 3.4], [41, -5], [41, 5], [48.6, 0]]) { prPart(); prEll(u(x, y), 1.8, 1.8, LND_CANE); prDot(u(x, y), LND_CANE.h); } prPart(); prCap(u(-10), u(5), 2, 2.1, R.red); for (let i = 0; i < 4; i++) prLine(u(-8 + i * 3.6, -1.8), u(-6.6 + i * 3.6, 1.8), R.red.h, true); return u;
}
// the long johns, held up by the shoulders: red wool, a row of buttons, a flap at the back, two legs with a mind of their own
function lndJohnsAt(h, an, lk, R, sw = 0) {
  const u = castAt(h, an), kick = clamp(Math.cos((an + 360) * D2R), 0, 1), leg = s => { const a = s * (8 + 10 * (1 - kick)) + lk * (s > 0 ? -34 : 10) * kick + sw * 1.4 * (1 - kick), q = castAt(u(24, s * 3.4), an + a), z = castAt(q(12), an + a - lk * (s > 0 ? 6 : 26) * kick); prPart(); prCap(q(0), q(12), 3.8, 3.2, R.red); prPart(); prCap(q(12), z(11), 3.2, 2.7, R.red); prPart(); prCap(z(10), z(12.4), 3, 3, R.cream); prPart(); prCap(z(13), z(14, s > 0 ? -5 : -4), 2.6, 2.2, R.red); prLine(q(1, -2), z(9, -1.6), R.red.h, true); };
  leg(-1); for (const s of [-1, 1]) { const q = castAt(u(2, s * 5), an + s * 40 + sw * 2); prPart(); prCap(q(0), q(11), 2.8, 2.2, s < 0 ? R.redF : R.red); prPart(); prCap(q(10.6), q(12.4), 2.4, 2.4, R.cream); } prPart(); prPoly([u(-1, -6.4), u(-1, 6.4), u(8, 7), u(17, 5.6), u(27, 7), u(27, -7), u(17, -5.6), u(8, -7)], R.red, 0.98); wndStrokes(R.red, 1.2, { len: 8, wid: 1.1, seed: 5 }); prLine(u(-0.6, -5), u(-0.6, 5), R.cream.l, true); for (let i = 0; i < 5; i++) prDot(u(3 + i * 4.4, -0.6), R.cream.h); leg(1); return u;
}
function lndBasketAt(c, R, an = 0, full = 1) {
  const u = castAt(c, an); if (full) for (const [x, y, r, C] of [[-8, -6, 5, R.sheet], [0, -8, 6, R.sheet], [8, -6, 5, R.blue], [4, -10, 4, R.red], [-4, -10, 3.4, R.sheet]]) { prPart(); prEll(u(x, y), r * 1.2, r * 0.9, C); prLine(u(x - r, y), u(x + r * 0.6, y - r * 0.6), C.h, true); } prPart(); prPoly([u(-14, -4), u(14, -4), u(11.4, 8), u(-11.4, 8)], R.wick, 0.95); for (let j = 0; j < 3; j++) for (let i = -6; i <= 6; i++) prLine(u(i * 2.1 - (j % 2), -1.4 + j * 3), u(i * 2.1 + 1 - (j % 2), -0.4 + j * 3), i & 1 ? R.wick.h : R.wick.d, true); prPart(); prCap(u(-14.6, -4), u(14.6, -4), 1.7, 1.7, R.wick); for (let i = -6; i <= 6; i++) prLine(u(i * 2.2, -5.4), u(i * 2.2 + 1.2, -2.8), R.wick.h, true); return u;
}
const lndRig = p => { const G = clbRig(LNDK, p), H = G.hand; G.end = p.bt > 0.5 ? castAt(H, p.ba)(46) : p.wr > 0.5 && p.wz < 0.5 ? bthTowelLine(p, H)[11] : p.lj > 0.5 ? castAt(H, p.la)(48) : H; G.far = p.bt > 0.5 ? castAt(H, p.ba)(26) : p.wr > 0.5 && p.wz < 0.5 ? bthTowelLine(p, H)[7] : p.lj > 0.5 ? castAt(H, p.la)(30) : H; return G; };
const lndTwist = (L, R, w = 3) => { const n = L.length; prPart(); prChain(L, L.map((q, i) => (i < 2 ? w * 0.75 : i > n - 3 ? w * 1.25 : w)), R.sheet); const Q = clbAlong(L, 3.4); for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], q = Q[i], d = Math.hypot(q.x - a.x, q.y - a.y) || 1, nx = -(q.y - a.y) / d * w * 0.9, ny = (q.x - a.x) / d * w * 0.9; prLine(clbOff(a, nx, ny), clbOff(q, -nx, -ny), i % 3 ? R.sheet.d : R.blue.l, true); prDot(clbOff(q, nx * 0.6, ny * 0.6), R.sheet.h); } };
const lndPaint = p => {
  const ch = castRamps(LNDK), R = LNDK.R, G = lndRig(p), H = G.hand, HL = G.handL, lx = G.lean, hy = G.hipY, sy = -31 - 22 + G.drop - (G.air || 0), X = (k, x) => x + lx * k, back = (p.bt > 0.5 || p.wr > 0.5 || p.lj > 0.5) && (H.x < 1 || p.bt > 0.5 && p.lf < 0.5 && Math.cos(p.ba * D2R) < -0.2); prBegin(-128, -140, 134, 46);
  const nk = { x: G.headX + 8, y: G.headY + 17 }, T = castAt(nk, Math.round(p.tip / 8) * 8);
  const arm = (s, e, h, A, C, r) => { prPart(); prCap(s, clbMix(s, e, 0.86), 4.6 * r, 4.2 * r, C); prPart(); prCap(clbMix(s, e, 0.74), clbMix(s, e, 1.02), 4.7 * r, 4.7 * r, R.cream); prPart(); prCap(e, clbMix(e, h, 0.42), 3.9 * r, 4.2 * r, A); prPart(); prCap(clbMix(e, h, 0.36), h, 4 * r, 2.4 * r, A); prLine(clbOff(clbMix(e, h, 0.1), -1, -2.4), clbOff(clbMix(e, h, 0.6), -0.6, -2.2), A.h, true); };
  const hand = (h, e, A, r) => wndHand(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R, A, 1.1 * r, p.op > 0.5 ? [[-32, 6], [-11, 7], [11, 6.6], [62, 5]] : WND_GRIP);
  const gear = () => { if (p.bt > 0.5) lndBeaterAt(H, p.ba, R); if (p.wr > 0.5 && p.wz < 0.5) lndTwist(bthTowelLine(p, H), R, 3.1); if (p.lj > 0.5) lndJohnsAt(clbMix(H, p.lf > 0.5 ? HL : H, 0.5), p.la, p.lk, R, p.sw); };
  if (back) gear(); if (!(p.lf > 0.5)) { arm(clbOff(G.sL, 3, 1), G.elL, HL, R.skinF, R.tealF, 0.94); if (p.bs < 0.5) hand(HL, G.elL, R.skinF, 0.94); }
  for (const [L, S, f] of [[G.back, R.creamF, 0.93], [G.front, R.stock, 1]]) { prPart(); prCap(L.H, L.K, 4.6 * f, 3.8 * f, S); prPart(); prCap(L.K, L.F, 3.8 * f, 2.6 * f, S); const F = clbOff(L.F, 0, -1.2); prPart(); prCap(clbOff(F, -2.6, 0), clbOff(F, 4.4, 0.6), 2.9 * f, 2.7 * f, R.wood); prPart(); prEll(clbOff(F, 7, -0.6), 2.2, 2, R.wood); prPart(); prPoly([clbOff(F, -5, 2), clbOff(F, -1.4, 2), clbOff(F, -1.8, 4), clbOff(F, -5, 4)], R.wood, 0.9); prLine(clbOff(F, -1, -2.2), clbOff(F, 5, -1.6), R.wood.h, true); }
  // the dress, hitched up on one side; the apron over it
  { const a = Math.min(G.back.K.x, G.front.K.x, G.back.F.x + 2), c = Math.max(G.back.K.x, G.front.K.x, G.front.F.x - 3), y = Math.min(-10, hy + 21 - Math.abs(p.sw) * 0.3), s = -p.sw * 0.9, w = { x: X(0.2, 0), y: hy - 5 }; prPart(); prPoly([{ x: a - 8 + s, y: y - 1 }, { x: c + 8 + s, y: y - 2 }, { x: c + 6 + s, y: y + 3 }, { x: a - 6 + s, y: y + 4 }], R.cream, 0.7); wndAt(w); wndCloth([[w.x - 10, w.y], [w.x + 10.5, w.y], [Math.max(w.x + 14, c + 5), hy + 8], [c + 9.6 + s, y - 1], [(a + c) / 2 + 5 + s, y + 1.6], [(a + c) / 2 - 3 + s, y - 0.4], [a - 9 + s, y + 1.4], [Math.min(w.x - 13.5, a - 4), hy + 7]], R.teal, 1.62, 5, { len: 13, wid: 1.2 });
    const q = { x: w.x + 3, y: w.y }, z = (a + c) / 2 + 3.4 + s; wndAt(q); wndCloth([[q.x - 7, q.y], [q.x + 7.4, q.y], [Math.max(q.x + 9, c + 2), hy + 8], [z + 7.6, y - 5], [z, y - 3], [z - 8.6, y - 4.4], [q.x - 9, hy + 8]], R.cream, 1.6, 6, { len: 12 }); prLine({ x: z - 8, y: y - 7 }, { x: z + 7.4, y: y - 7.6 }, R.red.l, true); prLine({ x: z - 8, y: y - 9 }, { x: z + 7.4, y: y - 9.6 }, R.red.m, true); prPart(); prPoly([{ x: q.x + 0.4, y: hy + 3 }, { x: q.x + 7, y: hy + 3 }, { x: q.x + 6.4, y: hy + 9.6 }, { x: q.x + 1, y: hy + 9.6 }], R.creamF, 0.9); for (let i = 0; i < 3; i++) prLine({ x: q.x + 1.6 + i * 2, y: hy + 0.6 }, { x: q.x + 1.8 + i * 2, y: hy + 4.4 }, R.wick.h, true); }
  const L = (x, y, k) => ({ x: X(k, x), y: y + hy }), sh = sy - hy; prPart(); prPoly([L(-9.4, 1, 0.1), L(-10.4, -8, 0.3), L(-12, -16, 0.6), L(-9.6, sh, 0.85), L(-3, sh - 3.6, 0.95), L(5, sh - 3.6, 0.95), L(10, sh + 0.6, 0.85), L(13.6, -14.6, 0.62), L(11, -7, 0.3), L(10, 1, 0.1)], R.teal, 0.98); wndStrokes(R.teal, 1.2, { len: 10, wid: 1.2, seed: 9 }); prPart(); prPoly([L(-1.6, sh - 4, 0.95), L(6.4, sh - 4, 0.95), L(5, sh + 3, 0.82)], R.skin, 0.9);
  prPart(); prPoly([L(-3, sh + 5, 0.8), L(10.4, sh + 5, 0.8), L(11.6, -13, 0.6), L(9.6, -4, 0.24), L(-3.6, -4, 0.24)], R.cream, 0.95); prLine(L(-2.6, sh + 5, 0.8), L(-5, sh - 3, 0.95), R.cream.l, true); prLine(L(-1.6, sh + 5, 0.8), L(-4, sh - 3, 0.95), R.cream.m, true); prLine(L(-2, sh + 6.4, 0.8), L(10, sh + 6.4, 0.8), R.red.l, true); prPart(); prPoly([L(-10, -5.6, 0.24), L(10.8, -5.6, 0.24), L(10.4, -1, 0.1), L(-9.8, -1, 0.1)], R.cream, 0.9); prLine(L(-9, -4.8, 0.24), L(10, -4.8, 0.24), R.cream.h, true); for (let i = 0; i < 2; i++) { const e = L(-10, -4, 0.2); wndAt(e); wndCloth([[e.x, e.y - 1], [e.x + 2, e.y + 2], [e.x - 5 - i * 3 - p.sw * 0.8, e.y + 11 + i * 3], [e.x - 9 - i * 3 - p.sw * 0.8, e.y + 8 + i * 3]], R.cream, 1.4, 3 + i, { len: 6 }); }
  prPart(); prArtRot(LNDK.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, nk.x, nk.y);
  { const f = -p.sw * 0.5; for (const [x, y, r] of [[-6, -13, 0], [-7, -15, 1]]) { const e = T(x, y); prPart(); prPoly([e, clbOff(e, -4 + f, 3 + r * 3), clbOff(e, -8 + f * 1.4, 9 + r * 3), clbOff(e, -4 + f * 1.4, 9 + r * 2), clbOff(e, 0.6, 3)], R.red, 0.95); } }
  if (p.sh > 0.5) { const c = { x: HL.x - 4, y: HL.y + 1 }; prPart(); prPoly([clbOff(c, -10, -6), clbOff(c, 9, -7), clbOff(c, 11, 4), clbOff(c, -9, 6)], R.sheet, 0.98); for (let i = 0; i < 4; i++) prLine(clbOff(c, -9, -3 + i * 2.6), clbOff(c, 9.6, -4 + i * 2.4), i % 2 ? R.sheet.d : R.sheet.h, true); prLine(clbOff(c, 4, -6), clbOff(c, 5, 4.6), R.blue.l, true); }
  if (p.bs > 0.5) { lndBasketAt({ x: -15 + lx * 0.2, y: hy - 7 }, R, -7); prPart(); prCap(clbMix(G.elL, HL, 0.7), { x: -7 + lx * 0.2, y: hy - 6 }, 2.6, 2.4, R.skinF); }
  if (p.lf > 0.5) { if (!back && p.lj > 0.5) gear(); arm(clbOff(G.sL, 3, 1), G.elL, HL, R.skinF, R.tealF, 0.96); hand(HL, G.elL, R.skinF, 0.96); }
  if (!back && !(p.lf > 0.5 && p.lj > 0.5)) gear(); arm(clbOff(G.sR, -3, 1), G.elR, H, R.skin, R.teal, 1);
  if (p.wr > 0.5 && p.wz > 0.5) lndTwist([clbOff(HL, -7, 9), clbOff(HL, -3, 3), HL, clbMix(HL, H, 0.25), clbMix(HL, H, 0.5), clbMix(HL, H, 0.75), H, clbOff(H, 4, 4), clbOff(H, 7, 11)], R, 3.6);
  hand(H, G.elR, R.skin, 1); if (p.wr > 0.5 && p.wz > 0.5) hand(HL, G.elL, R.skinF, 0.96);
};
twnArt('laundress', LND_POSES, lndPaint, { lit: 0.45,
  hitY: 36, art: { tall: 76, wide: 50, stride: 26, hitY: 36, hitX: 4, front: 13, mass: 1.25, camTall: 96, face: { x: 6, y: -58, size: 42 }, shoulder: () => ({ x: 0, y: -50 }) },
  // She's humming: her hips go one way and the basket goes the other, the beater bounces on her shoulder; now and then she wipes her forehead with her arm
  live(p, q, still) {
    const w = q * 2.5, s = Math.sin(w); p.lean += 2.2 * s; p.drop += 0.8 + 0.8 * Math.cos(w * 2); p.tip += 4 * Math.sin(w - 0.7); p.ba += 5 * Math.abs(Math.sin(w - 0.4)); p.rHy -= 1.2 * Math.abs(s); p.lHy += 0.8 * s;
    const T = q % 11, g = castBump(T, 5, 7.2, 0.35, 0.35) * still; if (g > 0) { p.rHx = lerp(p.rHx, 12 + 3 * Math.sin((T - 5) * 5), g); p.rHy = lerp(p.rHy, -60, g); p.ba = lerp(p.ba, -112, g); p.tip -= 10 * g; p.lean -= 3 * g; }
  },
  state(v, p, t, a, w) {
    p.sw = clamp(p.sw + 1.6 * Math.sin(t * 2.5 - 0.6), -10, 10); const go = twnSteps(v, 26, null); if (p.go > 0.5) p.gait = go; const G = lndRig(p); v.lndEnd = w(G.end); v.lndHand = w(G.hand); v.lndHandL = w(G.handL); v.lndP = p; if (a && !p.hid && (p.bt > 0.5 || p.wr > 0.5 && p.wz < 0.5 || p.lj > 0.5)) clbTrail(v, t, w(G.end), w(G.far)); else if (v.clbTr) v.clbTr.length = 0; },
});
NUM_STYLE.laundress = { slant: 0, line: '#0a2830', drop: '#1c5458', fill: ['#ffffff', '#f0fcf4', '#90d8b8', '#389084', '#1c5458'] };
