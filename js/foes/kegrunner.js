'use strict';
// THE KEG RUNNER's body (moves: kegrunner-moves.js; effects: kegrunner-fx.js). Plan 46, section 4.2; the look approved
// 2026-12-13 (tools/hollowdeep-concept.js, docs/look/foes/common46/hollowdeep-looks.png), taken apart here so he can move.
//
// Short and very wide: a leather cap with a candle stub on it, goggles, a red beard, a blast apron patched with iron, a frame on
// his back with room for six kegs, and a flat coal shovel.
//
// Pose channels over cast.js's:
//   rHx rHy  the near hand (free for the kegs)      lHx lHy wa sf sb  the far hand, the shovel's angle in it, how much of it is in front of and behind the hand
//   two lk   the near hand on the shovel too, lk behind the far one      st  the shovel stuck in the floor by itself
//   hk hka hkl  a keg in the near hand, its angle, lit      pk  a keg lying on the shovel      sk skx  a keg standing on the floor beside him
//   kn       kegs on the frame      fr  the frame swung back (degrees)      cap  his cap pulled down over his eyes      cd  the candle lit
//   fz       one fuse on his back burning (idle)      go gait  walking

const KRK = { hip: 15, sh: 10.5, thigh: 7, shin: 7.2, headUp: 28.5, pal: {
  1: '#0c0806', 2: '#20150e', 3: '#3a271a', 4: '#5c4029', 5: '#8a643f', a: '#3a2019', s: '#6e4030', S: '#9c6248', T: '#cc8e68', e: '#080506',
  b: '#1c0d08', B: '#4e2412', C: '#8a4420', D: '#c0703a', z: '#0e0a0a', Z: '#241a18' },
ramps: {
  shirt: ['#0f0c0c', '#231d1c', '#3c3330', '#625650'], shirtF: ['#0a0808', '#171312', '#282220', '#443b38'], apron: ['#150d08', '#33221a', '#57402e', '#876a4e'], patch: ['#14171b', '#30373f', '#586470', '#a2b2bc'], trou: ['#0a090a', '#1a1819', '#2c292a', '#4c4746'],
  boot: ['#070505', '#16100d', '#2c211a', '#5c4837'], skin: ['#3a2019', '#6e4030', '#9c6248', '#cc8e68'], wood: ['#170f0a', '#38271a', '#604631', '#957456'], stave: ['#0a0808', '#1e1817', '#362c29', '#5e504a'],
  red: ['#48080a', '#981614', '#da3624', '#ff8a62'], fuse: ['#8c8c90', '#c8c8c4', '#f0eee4', '#ffffff'], iron: ['#0d0e11', '#262a30', '#4b535c', '#9aa8b2'], glass: ['#0a1214', '#1c3438', '#3c6c70', '#b0f0e8'], wax: ['#8a7a5c', '#c8b890', '#eee2c0', '#fffbe8'], brass: ['#2c1a0a', '#6c4818', '#ac7c30', '#eec878'],
} };
const KR_HEAD = [
  '.....1111111......',
  '...11344444311....',
  '..1334555544321...',
  '..1344455554432...',
  '.13344445444432...',
  '.12333333333333221',
  '..122222222222221.',
  '..bbsSSSSSSSSSa...',
  '..bBsSSSSSSSSSs...',
  '..bBBsSSSSSSTTSa..',
  '.bBCBBsSSSSTTTSs..',
  '.bBCCBBCBBsSBCzz..',
  '.bBCDCBCCCBBCCzZ..',
  '.bBCDCCBCDCCBBzz..',
  '..bBCDCCBCDCCBzZ..',
  '..bBCCDCCBCCBzz...',
  '...bBCCDCBCBBz....',
  '....bBCCCBCBz.....',
  '.....bbBCBbz......',
  '.......bbb........'];

// a point of the head's picture after it has tipped (16-wide coordinates, as cast.js turns it)
function krOnHead(G, tip, x, y) { const a = Math.round(tip / 8) * 8 * D2R, dx = x - 8, dy = y - 16; return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }; }
// a small candle flame: one clean body, its tip leaning
function krFlame(p, s, lean, dim) {
  const [O, G, Y, W] = ['#c8600c', '#f8a41c', '#ffdc5c', '#fffbe0'].map(PK); prPart(); prNoRim();
  for (let y = -Math.ceil(s); y <= 2; y++) for (let x = -4; x <= 4; x++) {
    const k = (2 - y) / (s + 2), cx = lean * k * k, w = s * 0.34 * Math.pow(Math.max(0, 1 - k), 0.62) * Math.min(1, 0.45 + k * 2.6), d = Math.abs(x - cx); if (d > w + 0.35) continue;
    prDot(ntOff(p, x, y), k < 0.5 && d < w * 0.4 ? W : d < w * 0.72 && k < 0.74 ? Y : k > 0.86 || d > w * 0.95 ? O : G);
  }
}
// a powder keg: c its middle, ang the way its axis points. o: fuse (its length), fa (the way the fuse sets out), lit, end (its lid turned to us)
function krKeg(c, ang, R, o = {}) {
  const u = castAt(c, ang), W = R.stave, D = R.red, h = 6.7, r = 4.6, b = 5.9;
  prPart(); prPoly([u(-h, -r), u(-h * 0.5, -b * 0.96), u(0, -b), u(h * 0.5, -b * 0.96), u(h, -r), u(h, r), u(h * 0.5, b * 0.96), u(0, b), u(-h * 0.5, b * 0.96), u(-h, r)], W, 0.95);
  for (const q of [-0.6, -0.22, 0.18, 0.58]) ntLine([u(-h, r * q), u(0, b * q), u(h, r * q)], W.d, true);
  ntLine([u(-h * 0.9, -r * 0.8), u(0, -b * 0.8), u(h * 0.9, -r * 0.8)], W.l, true);
  for (const q of [-0.58, 0.58]) for (const w of [-0.7, 0.4]) ntLine([-1, -0.5, 0, 0.5, 1].map(v => u(h * q + w, b * 0.98 * v)), w < 0 ? D.l : D.m, true);
  for (const q of [-0.58, 0.58]) prDot(u(h * q - 0.6, -b * 0.6), D.h);
  if (o.end) { prPart(); prEll(u(h, 0), r * 0.5, r * 0.95, W); prDot(u(h, 0), R.fuse.l); }
  if (o.fuse) { const f = ntCurve(u(h + 0.5), o.fa === undefined ? ang : o.fa, 5, 2.1 * o.fuse, 0.1, 22, 1); prPart(); prNoRim(); prChain(f, [0.7, 0.7, 0.7, 0.6, 0.5], R.fuse); if (o.lit) krSparkle(f[4], o.lit); return f[4]; }
  return null;
}
// the end of a lit fuse: a hard white point with short rays (n: which way they're turned just now)
function krSparkle(p, n) {
  const W = PK('#ffffff'), Y = PK('#ffe08a'), O = PK('#ff8c28'), k0 = Math.floor(n * 20);
  for (let i = 0; i < 8; i++) { const a = i * 45 + hash2(k0, i, 3) * 30, l = (i % 2 ? 2 : 4) + 2 * hash2(k0, i, 4); for (let k = 1; k <= l; k++) { prPart(); prNoRim(); prDot(ntOff(p, Math.cos(a * D2R) * k, Math.sin(a * D2R) * k), k > l * 0.6 ? O : Y); } }
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) prDot(ntOff(p, x, y), W);
}
// the coal shovel
function krShovel(u, f, b, R) {
  prPart(); prCap(u(-b), u(f), 1.3, 1.4, R.wood); prLine(u(-b + 1, -0.8), u(f - 2, -0.8), R.wood.h, true);
  prPart(); prCap(u(-b, -3), u(-b, 3), 1.3, 1.3, R.wood);
  prPart(); prCap(u(f - 3), u(f + 1), 1.7, 2.2, R.iron);
  const w = 6.2; prPart(); prPoly([u(f + 1, -w * 0.55), u(f + 3.5, -w), u(f + 16, -w * 1.08), u(f + 17, -w * 0.7), u(f + 17, w * 0.7), u(f + 16, w * 1.08), u(f + 3.5, w), u(f + 1, w * 0.55)], R.iron, 0.7);
  ntLine([u(f + 3.5, -w + 0.7), u(f + 15.6, -w * 1.02 + 0.7)], R.iron.h, true); ntLine([u(f + 16.4, -w * 0.9), u(f + 16.4, w * 0.9)], R.iron.h, true); ntLine([u(f + 3, 0), u(f + 9, 0)], R.iron.d, true); ntLine([u(f + 5, w * 0.5), u(f + 13, w * 0.34)], R.iron.l, true);
}

// ---------------------------------------------------------------- poses (x+ toward the party)
const KR_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 8, fb: -7, lean: 2, tip: 0, rHx: -4, rHy: -10, lHx: 14, lHy: -12, wa: 88, sf: -2, sb: 17, two: 0, lk: 10, st: 0, hk: 0, hka: -80, hkl: 0, pk: 0, sk: 0, skx: 2, kn: 6, fr: 0, cap: 0, cd: 1, fz: 0, go: 0, gait: 0 });
const krP = (o, from = KR_BASE) => Object.assign({}, from, o);
const KR_POSES = (function () {
  const P = { idle: krP({}) }; P.home = P.idle;
  // ---- Serve. One off the top of the frame; its fuse up to the candle on his cap; dropped, one bounce, and the flat of the shovel
  P.svReach = krP({ lean: -3, tip: -14, drop: -1, rHx: -14, rHy: -40, ff: 9, fb: -8 });
  P.svTake = krP({ lean: 2, tip: -2, drop: 2, rHx: 2, rHy: -27, hka: -60, ff: 9 });
  P.svLight = krP({ lean: 0, tip: 16, drop: 0, rHx: 15, rHy: -35, hka: -118, ff: 9 });
  P.svDrop = krP({ lean: 5, tip: 12, drop: 2, rHx: 18, rHy: -24, hka: -90, ff: 10, fb: -9, lHx: 9, lHy: -15, wa: 108 });
  P.svCoil = krP({ lean: -7, tip: 12, drop: 4, ff: 12, fb: -11, lHx: 4, lHy: -21, wa: 158, sf: 3, sb: 15, two: 1, fr: -6 });
  P.svHit = krP({ lean: 7, tip: 4, drop: 3, ff: 17, fb: -12, lHx: 14, lHy: -21, wa: 28, sf: 4, sb: 16, two: 1, fr: 5 });
  P.svFollow = krP({ lean: 2, tip: -12, drop: 0, ff: 16, fb: -12, lHx: 14, lHy: -33, wa: -62, sf: 4, sb: 16, two: 1, fr: 8 });
  P.svWatch = krP({ lean: 3, tip: -2, drop: 4, ff: 13, fb: -10, lHx: 13, lHy: -18, wa: -14, sf: 4, sb: 16, two: 1 });
  P.svCoil2 = krP({ lean: -10, tip: 4, drop: 5, lHx: 1, lHy: -24, wa: 172, ff: 14, fb: -12 }, P.svCoil);
  P.svHit2 = krP({ lean: 10, tip: 2, drop: 5, lHx: 15, lHy: -22, wa: 14, ff: 19, fb: -14 }, P.svHit);
  P.svSwingF = krP({ lean: 5, drop: 2 }, P.svFollow);
  P.svGood = krP({ lean: -1, tip: -8, drop: 0, rHx: 5, rHy: -30, lHx: 14, lHy: -13 });
  P.svOh = krP({ lean: -7, tip: -16, drop: 3, ff: 12, fb: -10, rHx: -8, rHy: -33, lHx: 14, lHy: -30, wa: -72, sf: 4, sb: 12 });
  P.svBlown = krP({ lean: -15, tip: -28, drop: 4, air: 9, ff: 16, ffy: 5, fb: 4, rHx: -16, rHy: -38, lHx: 14, lHy: -40, wa: -108, sf: 4, sb: 12, fr: -14, kn: 0, cd: 0 });
  P.svSat = P.krDaze = krP({ lean: -3, tip: 18, drop: 11.5, ff: 17, fb: 11, rHx: -11, rHy: -16, lHx: 12, lHy: -18, wa: 24, sf: -1, sb: 14, fr: -7, kn: 0, cd: 0 });
  // ---- Three on the Floor. The shovel stood in the floor; three bowled underarm, whole body after each; then fingers in his ears
  const ro = o => krP(Object.assign({ st: 1, lHx: 11, lHy: -20 }, o));
  P.roTake = ro({ lean: -5, tip: -6, drop: 3, rHx: -15, rHy: -26, hka: -60, ff: 10, fb: -9 });
  P.roTake2 = ro({ lean: -3, tip: -4, drop: 2, rHx: -14, rHy: -24, hka: -60, ff: 12, fb: -9, lHx: 13, lHy: -24 });
  P.roBack = ro({ lean: -2, tip: 4, drop: 5, rHx: -16, rHy: -15, hka: -10, ff: 14, fb: -9, lHx: 15, lHy: -26 });
  P.roLet = ro({ lean: 13, tip: 6, drop: 8, rHx: 12, rHy: -13, hka: 0, ff: 18, fb: -14, lHx: 2, lHy: -22, fr: 8 });
  P.roLetF = ro({ lean: 10, tip: -4, drop: 6, rHx: 17, rHy: -22, ff: 18, fb: -13, fby: 3, lHx: 0, lHy: -22, fr: 6 });
  P.roWatch = ro({ lean: 7, tip: -4, drop: 5, ff: 12, fb: -9, rHx: 7, rHy: -17, lHx: 14, lHy: -18 });
  P.roEars = ro({ lean: 0, tip: 12, drop: 5, ff: 9, fb: -8, rHx: -4, rHy: -37, lHx: 11, lHy: -36 });
  P.roEarsB = krP({ lean: -6, tip: 20, drop: 8, ff: 10, fb: -10, fr: -5 }, P.roEars);
  P.roPeek = ro({ lean: 5, tip: -8, drop: 2, rHx: 2, rHy: -24, lHx: 13, lHy: -33 });
  // ---- Fire in the Hole. Down with it between his feet; sits; pats it; cap down; off he goes, the shovel first
  P.rdSet = krP({ lean: 6, tip: 14, drop: 6, ff: 10, fb: -9, rHx: 3, rHy: -16, hka: -90, hka: -90, skx: 3 });
  P.rdSit = krP({ lean: -2, tip: 2, drop: -2, ff: 17, fb: -12, ffy: 1, fby: 0, rHx: -7, rHy: -14, lHx: 15, lHy: -17, wa: 60, skx: 2 });
  P.rdPat = krP({ rHx: -5, rHy: -7, tip: 10, lean: -3 }, P.rdSit); P.rdPatB = krP({ rHx: -7, rHy: -11 }, P.rdPat);
  P.rdCap = krP({ rHx: 9, rHy: -39, tip: 6, lean: -1, cap: 1 }, P.rdSit);
  P.rdTuck = krP({ lean: 8, tip: 8, drop: 2, ffy: 4, fby: 3, rHx: 4, rHy: -18, lHx: 14, lHy: -21, wa: 4, sf: 4, sb: 14, two: 1, cap: 1 }, P.rdSit);
  const fly = o => krP(Object.assign({ cap: 1, two: 1, lHx: 15, lHy: -22, sf: 4, sb: 16, skx: 2 }, o));
  P.rdGo = fly({ adv: 0.03, air: 20, lean: -6, tip: -12, drop: 0, ff: 9, fb: 2, ffy: 3, wa: -46, lHy: -28, fr: -10 });
  P.rdTop = fly({ adv: 0.46, air: 84, lean: 3, tip: 0, ff: 2, fb: -8, ffy: 5, fby: 8, wa: -14, lHy: -28, fr: -4 });
  P.rdOver = fly({ adv: 0.84, air: 62, lean: 11, tip: 12, ff: -2, fb: -12, ffy: 8, fby: 14, wa: 30, fr: 8 });
  P.rdHit = fly({ adv: 1, air: 0, lean: 13, tip: 14, drop: 8, ff: 16, fb: -13, wa: 48, lHx: 14, lHy: -24, fr: 12 });
  P.rdHitF = fly({ adv: 1, lean: 9, tip: 18, drop: 10, ff: 16, fb: -13, wa: 60, lHx: 14, lHy: -25, fr: 2 });
  P.rdLean = krP({ adv: 1, lean: 3, tip: -10, drop: 3, ff: 10, fb: -9, rHx: 7, rHy: -38, cap: 0 });
  P.rdTurn = krP({ adv: 1, lean: -2, drop: 1, go: 0.4 });
  P.rdHome = krP({ adv: 0, go: 1, lean: -1, drop: 1, lHx: 13, lHy: -18, wa: 70 });
  // ---- Dust Up, Wrong End, More Kegs
  P.duBack = krP({ lean: 4, tip: 10, drop: 2, ff: 6, fb: -16, fby: 6, rHx: -8, rHy: -22, lHx: 14, lHy: -15, skx: 15 });
  P.duKick = krP({ lean: -7, tip: 2, drop: 1, ff: 4, fb: 18, fby: 7, rHx: -13, rHy: -24, lHx: 11, lHy: -15, wa: 98, skx: 15 });
  P.duKickF = krP({ lean: -9, tip: -4, drop: 0, fb: 15, fby: 11, rHx: -14, rHy: -27 }, P.duKick);
  P.duLook = krP({ lean: 4, tip: 10, drop: 3, ff: 10, rHx: 9, rHy: -17 });
  P.feLow = krP({ lean: 6, tip: 8, drop: 6, ff: 14, fb: -10, two: 1, lHx: 12, lHy: -20, wa: 30, sf: 3, sb: 16 });
  P.feUp = krP({ lean: -4, tip: -14, drop: -1, ff: 13, fb: -10, two: 1, lHx: 12, lHy: -34, wa: -58, sf: 3, sb: 16 });
  P.feUpF = krP({ lean: -7, tip: -20, lHx: 8, lHy: -36, wa: -84 }, P.feUp);
  P.loSet = krP({ lean: 2, tip: 6, drop: 0, lHx: 14, lHy: -23, rHx: -8, rHy: -15 });
  P.loTapB = krP({ lean: 4, tip: 12, drop: 3, lHx: 14, lHy: -15, rHx: -8, rHy: -14 });
  P.loBrace = krP({ lean: 8, tip: 16, drop: 5, ff: 13, fb: -11, lHx: 15, lHy: -17, rHx: 9, rHy: -17 });
  P.loUp = krP({ lean: -2, tip: -8, drop: -2, rHx: -1, rHy: -22, lHx: 13, lHy: -13, fr: 5 });
  // ---- arriving, and falling
  P.arCrouch = krP({ st: 1, lean: 5, tip: 22, drop: 9, ff: 10, fb: -9, rHx: -4, rHy: -37, lHx: 11, lHy: -36, cd: 0 });
  P.arCough = krP({ lean: 11, tip: 20, drop: 5, ff: 11, rHx: 12, rHy: -32, cd: 0 }); P.arCoughB = krP({ lean: 3, tip: 2, drop: 2, rHx: 10, rHy: -31 }, P.arCough);
  P.arWave = krP({ lean: -1, tip: -6, drop: 1, rHx: 14, rHy: -38, cd: 0 }); P.arWaveB = krP({ rHx: 3, rHy: -39, tip: -10 }, P.arWave);
  P.arBump = krP({ lean: 13, tip: -20, drop: 2, ff: 15, fb: -6, fby: 4, rHx: 12, rHy: -30, fr: 14 });
  P.flHit = krP({ lean: -11, tip: -20, drop: 4, ff: 12, fb: -9, rHx: -10, rHy: -32, lHx: 13, lHy: -30, wa: 40, fr: -9 });
  P.flSit = krP({ st: 0, lean: -2, tip: 14, drop: 11.5, ff: 17, fb: 11, rHx: -10, rHy: -17, lHx: 13, lHy: -18, wa: 24, sf: -1, sb: 14, fr: -6 });
  P.flSee = krP({ lean: 3, tip: 2, drop: 11, rHx: 3, rHy: -24 }, P.flSit);
  P.flEars = krP({ lean: -3, tip: 26, rHx: -4, rHy: -37, lHx: 11, lHy: -36, st: 2 }, P.flSit);
  P.flPeek = krP({ lean: 4, tip: 2, rHx: 2, rHy: -27, lHx: 12, lHy: -32 }, P.flEars);
  P.flDone = krP({ lean: 8, tip: 40, drop: 12.5, rHx: 5, rHy: -15, lHx: 14, lHy: -15 }, P.flEars);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function krRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // a waddle: short steps, and the whole of him rocks over each foot
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 1 + 9 * s, go); q.fb = lerp(p.fb, 1 - 9 * s, go); q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 4; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 4;
    q.drop = p.drop + go * 1.8 * Math.abs(s); q.lean = p.lean + go * 2 * s; q.fr = p.fr - go * 5 * s;
  }
  const G = castRig(KRK, q); G.p = q; G.s1 = ntOff(G.sR, -5, 2); G.s2 = ntOff(G.sL, 4, 2);
  const fit = (s, h, m) => { const d = Math.hypot(h.x - s.x, h.y - s.y); return d > m ? ntMix(s, h, m / d) : h; };
  G.handL = fit(G.s2, G.handL, 17.5);
  // (stuck in the floor, or fallen flat on it: not in his hand)
  G.u = p.st > 1.5 ? castAt({ x: 24, y: -2 }, 4) : p.st > 0.5 ? castAt({ x: 21, y: -13 }, 82) : castAt(G.handL, p.wa); G.sf = p.st > 0.5 ? -2 : p.sf; G.sb = p.st > 0.5 ? 17 : p.sb;
  // (it stands on the floor, never in it: the shaft slides up through his hand)
  if (p.st < 0.5 && G.air < 3) { const dn = Math.sin(p.wa * D2R), low = G.u(G.sf + 17, 0).y + 6.5 * Math.abs(Math.cos(p.wa * D2R)); if (dn > 0.3 && low > 2) { const k = Math.min(9, (low - 2) / dn); G.sf -= k; G.sb += k; } }
  if (p.two > 0) G.hand = ntMix(G.hand, G.u(-p.lk), smooth(clamp(p.two, 0, 1)));
  G.hand = fit(G.s1, G.hand, 19); G.elR = ntElbow(G.s1, G.hand, 1, 10); G.elL = ntElbow(G.s2, G.handL, 1, 9.2);
  // the frame: hung from his shoulders, its foot over his hips. fr swings it
  const sink = Math.min(G.drop, 7) - G.air, k = 0.04 + (q.lean - 2) * 0.016 + q.fr * 0.011; G.frame = (x, y) => ({ x: G.lean * 0.7 - 16.5 + x - (y + 24) * k, y: y + sink + x * k * 0.7 }); G.frameA = -90 + Math.atan(k) / D2R;
  G.keg = i => G.frame(i % 2 ? 5.6 : -5.8, -15 - 16 * (i >> 1) + (hash2(i >> 1, i % 2, 4) * 1.4 - 0.7));
  G.held = ntOff(G.hand, 2, -4); G.pan = G.u(G.sf + 10, -8); G.candle = krOnHead(G, q.tip, 11.2, -3);
  return G;
}
function krArm(s, e, h, R, far) {
  const W = far ? R.shirtF : R.shirt; prPart(); prCap(s, e, 3.6, 3.1, W); prPart(); prCap(ntMix(s, e, 0.75), e, 3.6, 3.5, W);
  prPart(); prCap(e, h, 3, 2.4, R.skin); prPart(); prCap(ntMix(e, h, 0.62), h, 2.9, 2.9, R.boot); prDot(ntOff(h, -1, -1.6), R.boot.h);
}

// ---------------------------------------------------------------- how he stands, hides, counts, is struck
ART.kegrunner = {
  rest: 'idle', facing: 'left', poses: KR_POSES, mass: 1.5, stride: 15, stepSfx: 'krStep', noSwing: true, hitY: 24, hitX: 10, front: 12, tall: 60, face: { x: 4, y: -32 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip - 14, drop: p.drop + 2, fr: p.fr - 12, rHy: p.rHy - 6 }),
  // Standing by: one of the fuses on his back has caught. He smells it, looks round at it, and pinches it out. Aimed at: he gets
  // behind a keg (or his shovel, when he has none left). Hurt: he pats them over and counts
  idle(p, t, id, c) {
    const v = c && c.krV, n = v ? krOf(v.u).n : 6;
    const dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.35) : 0;
    const br = 0.5 + 0.5 * Math.sin(t * 1.8 + id); p.drop += 1.1 * br; p.rHy += 0.8 * br; p.fr += 0.8 * Math.sin(t * 1.8 + id - 0.7);
    let aim = c && c.aimed ? 1 : 0; if (v) { const A = v.krAim || (v.krAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt : -dt) / 0.22, 0, 1); aim = smooth(A.k); }
    if (aim > 0) {
      const to = n ? { rHx: 16, rHy: -24, hka: -88 } : { lHx: 15, lHy: -17, wa: -88, sf: -2, sb: 10 }; for (const k in to) p[k] = lerp(p[k], to[k], aim); p.hk = n && aim > 0.35 ? 1 : 0; p.drop += 4 * aim; p.lean -= 3 * aim; p.tip += 12 * aim;
    }
    // (each of these eases in over the one before it, so being hit or aimed at in the middle of one never snaps him out of it)
    const s = v ? t - (v.krCount || -9) : 9, ct = s > 0 && s < 1.7 ? castBump(s, 0.1, 1.6, 0.3, 0.3) * (1 - aim) : 0, T = (t + id * 3.3) % 12, calm = (1 - aim) * (1 - ct);
    if (n < 4) { const k = castBump(T, 4, 6, 0.4, 0.4) * calm; p.tip -= 8 * k; p.lean -= 2 * k; }
    else {
      p.fz = T > 3.2 && T < 6.72 && aim < 0.5 ? 1 : 0;
      const look = castBump(T, 4.5, 6.1, 0.3, 0.2) * calm, go = castBump(T, 5.5, 7, 0.3, 0.3) * calm, sn = castBump(T, 3.9, 4.5, 0.12, 0.2) * Math.sin(T * 26) * calm;
      p.tip += -22 * look + 6 * sn; p.lean += -4 * look - 2 * go; p.rHx = lerp(p.rHx, -15, go); p.rHy = lerp(p.rHy, -41, go); if (T > 5.9 && T < 6.5) p.lean += 1.5 * Math.sin(T * 20) * calm;          // (a tug at it: it comes out on the second)
    }
    if (ct) { const tap = Math.max(0, Math.sin((s - 0.35) * 13)) * castBump(s, 0.4, 1.3, 0.05, 0.05); p.rHx = lerp(p.rHx, -15, ct); p.rHy = lerp(p.rHy, -27 - 8 * clamp((s - 0.4) / 0.8, 0, 1) + 2 * tap, ct); p.tip -= 18 * ct; p.lean -= 3 * ct; }
    if (dz > 0) { const D = KR_POSES.krDaze; for (const k in D) if (!['adv', 'kn', 'cd', 'gait'].includes(k)) p[k] = lerp(p[k], D[k], dz); p.tip += 6 * Math.sin(t * 1.9) * dz; p.lean += 1.6 * Math.sin(t * 1.9 - 0.5) * dz; p.fz = 0; if (dz > 0.3) p.hk = 0; }
  },
  state(v, p, t, a) {
    const K = krOf(v.u), mine = a && a.actor === v.u, q = mine ? t - a.t0 : 0, had = mine ? a.krHad : K.n; let n = K.n;
    if (mine) {
      const took = T => q >= T; n = had; p.hk = p.hkl = p.pk = p.sk = 0;
      if (a.id === 'krServe') { if (took(0.34)) n--; p.hk = took(0.34) && q < 1.1 ? 1 : 0; p.hkl = took(0.8) ? 1 : 0; if (a.krBack === 2 && !a.krHome) n = 0; }
      if (a.id === 'krRoll') for (const T of KR_BOWL) { if (took(T - 0.3)) n--; if (q >= T - 0.3 && q < T) p.hk = 1; p.hkl = 1; }
      if (a.id === 'krRide') { if (took(0.3)) n--; p.hk = took(0.3) && q < 0.52 ? 1 : 0; p.sk = q >= 0.52 && q < KR_BLAST ? 1 : 0; p.skl = took(1.12) ? 1 : 0; }
      if (a.id === 'krDust') { if (took(0.3)) n--; p.hk = took(0.3) && q < 0.52 ? 1 : 0; p.sk = q >= 0.52 && q < 0.96 ? 1 : 0; p.skl = 0; p.skx = lerp(10, 15, smooth(clamp((q - 0.5) / 0.3, 0, 1))); }
      if (a.id === 'krFeed') { if (took(0.3)) n--; p.hk = took(0.3) && q < 0.94 ? 1 : 0; p.hkl = took(0.8) ? 1 : 0; p.pk = q >= 0.94 && q < 1.13 ? 1 : 0; }
      if (a.id === 'krLoad') { n = clamp(Math.floor((q - 1.42) / 0.12) + 1, 0, KR_FULL); const s = (q - 1.42) / 0.12; if (s > 0 && s < 6.6) { p.drop += 2.4 * (1 - (s % 1)); p.fr -= 3 * (1 - (s % 1)); } }
      if (a.krBack === 2 && !a.krHome) v.krOut = true;
      if (a.id === 'krLoad' && q > 2.1) v.krOut = false;
    }
    if (v.krHole != null && t - v.krHole < 2.5) p.cd = 0;          // (put out by his own bang, coming in)
    p.kn = n - (!mine && p.hk > 0.5 ? 1 : 0); if (v.krOut) p.cd = 0; if (p.kn < 3) p.fz = 0;
    if (v.krFall != null) { const f = t - v.krFall; p.hk = 0; p.kn = Math.max(1, p.kn); p.fz = f > 0.8 && f < 2.3 ? 1 : 0; if (f > 3.2) p.cd = 0; }          // (one last fuse, and it's a dud)
    const s = v.flip ? -1 : 1, Q = v.krQ || (v.krQ = { x: v.x, g: 0, n: 0 }), d = v.x - Q.x; if (Math.abs(d) < 40 && p.go > 0.1) { Q.g += d * s / 12; const k = Math.floor(Q.g + 0.5); if (k !== Q.n) { Sfx.play('krStep', 0); Fx.dust({ x: v.x, y: v.y, dir: -Math.sign(d) || 1, n: 3, t0: t }); Sfx.play('krRattle', 0.03); } Q.n = k; } Q.x = v.x; p.gait = Q.g;
    v.krP = p;
  },
  draw(p, st, o = {}) {
    const ch = castRamps(KRK), R = KRK.R, G = krRig(p), q = G.p, t = st.t || 0, L = G.lean, y = G.hipY, S = G.sR.y;
    prBegin(-75, -190, 75, 22);
    // the frame: two rails, three shelves, the kegs that are left, ropes to hold them in
    const f = G.frame; for (const x of [-10.5, 9]) { prPart(); prCap(f(x, -9), f(x, -58), 1.3, 1.2, R.wood); prLine(f(x - 0.6, -10), f(x - 0.6, -57), R.wood.l, true); }
    for (const yy of [-15, -31, -47]) { prPart(); prCap(f(-12.5, yy + 6.8), f(11, yy + 6.8), 1.3, 1.3, R.wood); prLine(f(-12, yy + 6), f(10, yy + 6), R.wood.h, true); }
    for (let i = 0; i < Math.round(p.kn); i++) krKeg(G.keg(i), G.frameA + (hash2(i >> 1, i % 2, 2) - 0.5) * 9, R, { fuse: i > 3 ? 1.1 : 0.7, fa: -90 + (i % 2 ? 45 : -50), lit: p.fz > 0.5 && i === (Math.round(p.kn) > 5 ? 5 : Math.min(3, Math.round(p.kn) - 1)) ? t + 1 : 0 });
    for (const yy of [-21, -39]) { prPart(); prNoRim(); prChain([f(-11, yy), f(0, yy + 2.5), f(10, yy)], [0.7, 0.7, 0.7], R.wood); }
    const front = p.two > 0.4 || p.st < 0.5; if (!front) krArm(G.s2, G.elL, G.handL, R, true);
    for (const A of [G.back, G.front]) {
      prPart(); prCap(ntOff(A.H, A === G.front ? 3 : -3, 0), A.K, 4.4, 3.9, R.trou); prPart(); prCap(A.K, A.F, 3.8, 3.2, R.boot); prPart(); prCap(ntOff(A.F, -1.5, 0.2), ntOff(A.F, 5, 0.4), 2.5, 2.2, R.boot); prLine(ntOff(A.F, 2, -1.6), ntOff(A.F, 5.6, -1.4), R.boot.h, true); prLine(ntOff(A.F, -3, 2), ntOff(A.F, 7, 2), R.boot.d, true);
    }
    if (p.sk > 0.5) krKeg({ x: p.skx, y: -6.6 }, -90, R, { fuse: 0.9, fa: -10, lit: p.skl > 0.5 ? t + 1 : 0 });
    // a barrel of a body, the blast apron hung over it
    const hem = Math.min(y + (p.sk > 0.5 ? 1.5 : 8), -3 - G.air), sw = clamp(-L * 0.25, -3, 3);
    prPart(); prPoly([{ x: L - 9, y: S - 2 }, { x: L + 8, y: S - 2 }, { x: L + 12.5, y: S + 4 }, { x: L * 0.6 + 13, y: y - 2 }, { x: 10.5, y: y + 4 }, { x: -9.5, y: y + 4 }, { x: L * 0.6 - 12, y: y - 2 }, { x: L - 12.5, y: S + 4 }], R.shirt, 0.95); prStrokes(R.shirt, 1.5, { len: 6, wid: 1, seed: 5, clump: 0.18 });
    prPart(); prPoly([{ x: L - 1, y: S + 3 }, { x: L + 9.5, y: S + 3 }, { x: L * 0.6 + 13.4, y: y - 3 }, { x: 14 + sw, y: hem - 0.5 }, { x: 4 + sw, y: hem + 1 }, { x: -5 + sw, y: hem }, { x: L * 0.6 - 5, y: y - 3 }], R.apron, 0.9); prStrokes(R.apron, 1.6, { len: 7, wid: 1, seed: 11, clump: 0.16 });
    for (const [x, yy, w, h] of [[0.5, -3, 6, 5.5], [8, 0.5, 5, 6]]) { const c = { x: x + L * 0.4, y: y + yy }; prPart(); prPoly([c, ntOff(c, w, -0.5), ntOff(c, w + 0.3, h), ntOff(c, 0.2, h + 0.4)], R.patch, 0.7); for (const [m, n] of [[1, 1], [w - 1, 0.8], [1, h - 1], [w - 1, h - 1.2]]) prDot(ntOff(c, m, n), R.patch.h); }
    prPart(); prCap({ x: L * 0.6 - 11, y: y - 0.5 }, { x: L * 0.6 - 5, y: y + 0.6 }, 1.4, 1.4, R.boot); for (const x of [-1, 10]) { prPart(); prCap({ x: L + x, y: S - 2 }, { x: L + x * 0.95, y: S + 5 }, 1.4, 1.3, R.wood); prDot({ x: L + x, y: S + 4 }, R.brass.h); }
    // the head: no neck, the beard down on the apron; goggles; the candle on his cap
    const tip = q.tip, at = (x, yy) => krOnHead(G, tip, x + 1, yy);
    prPart(); prArtRot(KR_HEAD, ch, G.headX + 1, G.headY + 1, Math.round(tip / 8) * 8, G.headX + 8, G.headY + 16);
    for (const x of [12.6, 7.4]) { const c = at(x, 9.8); prPart(); prEll(c, 2.9, 2.7, R.brass); prPart(); prEll(c, 1.9, 1.8, R.glass); prDot(ntOff(c, -0.8, -0.8), R.glass.h); prDot(ntOff(c, 0.2, -0.8), R.glass.h); }
    if (p.cap > 0.05) { const d = 5 * clamp(p.cap, 0, 1), W = { d: ch[1], m: ch[3], l: ch[4], h: ch[5], sep: ch[1] }; prPart(); prPoly([at(1, 3), at(15, 3), at(17.5, 6 + d), at(15, 7.2 + d), at(1.5, 7 + d)], W, 0.6); prLine(at(2, 6 + d), at(16, 6 + d), W.d, true); }
    const c = at(10, -0.4 + 2 * clamp(p.cap, 0, 1)); prPart(); prCap(ntOff(c, -1.6, 2), ntOff(c, 2, 2), 1.5, 1.5, R.iron); prPart(); prCap(ntOff(c, 0.2, -1.6), ntOff(c, 0.2, 1), 1.3, 1.5, R.wax);
    if (p.cd > 0.5) krFlame(ntOff(c, 0.2, -4.6), 6 + Math.sin(t * 13) * 0.7 + Math.sin(t * 7.3) * 0.6, clamp(-1 - L * 0.1 + Math.sin(t * 5) * 0.8 - (p.go || 0), -3, 3));
    // the shovel, and what he has hold of
    const keg = () => krKeg(G.held, p.hka + q.lean * 0.5, R, { fuse: 1, fa: p.hka - 30, lit: p.hkl > 0.5 ? t + 1 : 0 });
    if (!(p.two > 0.4)) { krShovel(G.u, G.sf, G.sb, R); if (p.hk > 0.5) keg(); krArm(G.s1, G.elR, G.hand, R, false); if (front) { prPart(); prCap(ntOff(G.handL, -1.8, 0), ntOff(G.handL, 1.6, 0), 2.7, 2.5, R.boot); prDot(ntOff(G.handL, -1, -1.6), R.boot.h); const e = ntMix(G.elL, G.handL, 0.3); if (G.handL.x - G.s2.x > 9 || G.handL.y < S) { prPart(); prCap(G.s2, G.elL, 3.4, 3, R.shirtF); prPart(); prCap(e, G.handL, 2.7, 2.3, R.skin); prPart(); prCap(ntMix(e, G.handL, 0.55), G.handL, 2.8, 2.7, R.boot); prDot(ntOff(G.handL, -1, -1.6), R.boot.h); } } }
    else {
      prPart(); prCap(G.s2, G.elL, 3.4, 3, R.shirtF); prPart(); prCap(G.elL, G.handL, 2.8, 2.4, R.skin);
      krShovel(G.u, G.sf, G.sb, R); if (p.pk > 0.5) krKeg(G.pan, p.wa - 20, R, { fuse: 1, lit: t + 1 });
      if (p.hk > 0.5) keg(); krArm(G.s1, G.elR, G.hand, R, false);
      prPart(); prCap(ntOff(G.handL, -1.6, 0.6), ntOff(G.handL, 1.6, -0.6), 2.7, 2.5, R.boot); prDot(ntOff(G.handL, -1, -1.6), R.boot.h);
    }
    sprKeep(st, true, o.tint, '#ffe0b8');
  },
};
smoothArt(ART.kegrunner, { lag: { fr: 0.06 }, hold: { lean: 0.5, drop: 0.4, tip: 1.2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.kegrunner = { slant: 0, line: '#120808', drop: '#48080a', fill: ['#fff6dc', '#ffd27a', '#ff8c28', '#da3624', '#48080a'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'kegrunner') c.krV = v; return c; };
}
