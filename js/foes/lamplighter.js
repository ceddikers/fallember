'use strict';
// THE LAMPLIGHTER's body (moves: lamplighter-moves.js; effects: lamplighter-fx.js). Plan 46, section 4.1; the look approved
// 2026-12-13 (tools/hollowdeep-concept.js, docs/look/foes/common46/hollowdeep-looks.png), taken apart here so he can move.
//
// Very long and narrow: a black coat with many small buttons from his collar to his ankles, a soft flat cap, white gloves, and a
// pole twice as tall as he is: a taper on one side of its tip, a brass bell on the other, three little cups up the shaft.
//
// Pose channels over cast.js's:
//   rHx rHy  the near hand, always on the pole      gp  how far up the pole it holds      wa  the way the pole points (-90 up, 0 at the party)
//   yw   the pole swung round him, level (-90 the back of the stage, 90 toward us)      sp  the pole turned in his hands (0 the bell forward, 180 the taper)
//   br   its top turns with it (0: the top hangs level whatever the pole does)
//   two lk   the far hand on the pole too, lk further up it      lHx lHy  the far hand when it isn't
//   tn   him, turned (0 to the party, 90 to us, 180 away, 270 his back)
//   tk ox up  the end of the pole put to where it's going (state() says where): how far, and off it by this much
//   mt   a match alight in the far hand      mc  the match held to the taper      cl  a cloth in it      go gait  walking
// and worked out as he goes (state()): sk the skirt of the coat blown back, sb the bell's swing, fw the flames', f0 f1 f2 tl what's alight

const WKL = 118;          // the pole's length
const WICKK = { hip: 27, sh: 13, thigh: 12.5, shin: 13, headUp: 30.5, pal: {
  1: '#07070b', 2: '#14151d', 3: '#252733', 4: '#3c4050', 5: '#5c6274', a: '#5c4a52', s: '#9c8580', S: '#cdb8ac', T: '#eee0d2', e: '#120c12', k: '#7a4c4c', h: '#4c4c58', H: '#8c8c98', W: '#c8c8d0',
  c: '#08090e', C: '#14161f', d: '#232734', D: '#3b4152', B: '#a8772c', b: '#5e3c14' },
ramps: {
  coat: ['#06070b', '#14161f', '#262a38', '#4c5468'], coatF: ['#040508', '#0d0e15', '#1a1d28', '#323846'], lining: ['#1c0c10', '#38161c', '#5a242a', '#8a4440'], boot: ['#050507', '#101117', '#22242e', '#6a7084'], glove: ['#6c6c7c', '#b4b4c0', '#e2e2e8', '#ffffff'],
  iron: ['#0c0d12', '#262a34', '#484e60', '#98a0b2'], brass: ['#3a220a', '#84581c', '#c8943a', '#ffe49a'], wax: ['#8a7a5c', '#c8b890', '#eee2c0', '#fffbe8'], cloth: ['#6c1a1e', '#a03030', '#cc5446', '#f08c70'], wood: ['#4c3420', '#8a6a44', '#c8a878', '#f0dcb0'],
} };
const wickPad = rows => rows.map(r => (r + '................').slice(0, 16));
const WICK_HEAD = wickPad([
  '.....111111.....', '...1133444311...', '..133345554431..', '.13334444444431.', '.123333333333321', '..1222222222221.',
  '...hHssssssss...', '...WHsSeeSSSe...', '...HhsSSSSTSS...', '...hHsSSSSTTSS..', '...hasSSSSSSs...', '....asSSSkks....',
  '..cdcasSSSSa....', '..cDdcaSSSac....', '..cDddcassdDc...', '..cDddDccdDDc...', '..cCddDDdDDdc...', '...cCdddDddc....']);
const WICK_FACE = wickPad([          // to us
  '.....111111.....', '...1133443311...', '..133345544331..', '.13334455444331.', '.12333333333321.', '..122222222221..',
  '...hssssssssh...', '...HsSeSSeSsH...', '...hsSSSTSSsh...', '...hsSSTTSSsh...', '....sSSSSSSs....', '....asSkkSsa....',
  '..cdcasSSsacdc..', '..cDdcaSSacdDc..', '..cDddcaacddDc..', '..cDddDccDddDc..', '..cCddDDDDddCc..', '...cCddDDddCc...']);
const WICK_NAPE = wickPad([          // away from us
  '.....111111.....', '...1122332211...', '..122233332221..', '.12222333322221.', '.11222222222211.', '..111111111111..',
  '...hHhHhhHhHh...', '...hHHhHHhHHh...', '...hhHHhhHHhh...', '...hHhhHHhhHh...', '....hhHhhHhh....', '....ahhhhhha....',
  '..cdDDDDDDDDdc..', '..cDDddddddDDc..', '..cDddddddddDc..', '..cdddddddddDc..', '..cCddddddddCc..', '...cCddddddCc...']);
const WICK_BACKW = WICK_HEAD.map(r => [...r].reverse().join(''));

// one small flame: a single clean body, its tip drawn up. s its height; lean: its tip blown over; T its colours (blue: one of the party's)
const WICK_GOLD = ['#c8600c', '#f8a41c', '#ffdc5c', '#fffbe0'], WICK_COLD = ['#2c6cc8', '#5cb4f4', '#b4ecff', '#ffffff'];
function wickFlameAt(put, s, lean = 0, T = WICK_GOLD) {
  for (let y = -Math.ceil(s); y <= 2; y++) for (let x = -7; x <= 7; x++) {
    const k = (2 - y) / (s + 2), cx = lean * k * k, w = s * 0.34 * Math.pow(Math.max(0, 1 - k), 0.62) * Math.min(1, 0.45 + k * 2.6), d = Math.abs(x - cx); if (d > w + 0.35) continue;
    put(x, y, T[k < 0.5 && d < w * 0.4 ? 3 : d < w * 0.72 && k < 0.74 ? 2 : k > 0.86 || d > w * 0.95 ? 0 : 1]);
  }
}
const WICK_PK = {};
function wickFlame(p, s, lean, cold) { prPart(); prNoRim(); wickFlameAt((x, y, c) => prDot(ntOff(p, x, y), WICK_PK[c] || (WICK_PK[c] = PK(c))), s, lean, cold ? WICK_COLD : WICK_GOLD); }
const wickCup = (p, R) => { prPart(); prPoly([ntOff(p, -2.6, -1.6), ntOff(p, 2.6, -1.6), ntOff(p, 1.5, 2), ntOff(p, -1.5, 2)], R.brass, 0.6); prLine(ntOff(p, -2.4, -1.5), ntOff(p, 2, -1.5), R.brass.h, true); };
// the bell: a brass snuffer hung mouth down, big enough for a head. sw: its mouth swung this far to one side
function wickBell(p, R, sw = 0) {
  const a = -sw / 11, c = Math.cos(a), s = Math.sin(a), o = (x, y) => ({ x: p.x + x * c - y * s, y: p.y + x * s + y * c });
  prPart(); prCap(o(0, -3), o(0, 1), 1, 1, R.iron);
  prPart(); prPoly([o(-1.6, 0), o(1.6, 0), o(3.6, 2.4), o(4.6, 7), o(6.8, 10.6), o(-6.8, 10.6), o(-4.6, 7), o(-3.6, 2.4)], R.brass, 0.95);
  prLine(o(-2.4, 2.4), o(-3.6, 7.4), R.brass.h, true); prLine(o(-1.4, 2.4), o(-2.4, 7.4), R.brass.h, true); prLine(o(3.4, 4), o(4.4, 8), R.brass.d, true);
  prPart(); prCap(o(-6.4, 10.6), o(6.4, 10.6), 1.1, 1.1, R.brass); prLine(o(-6, 10), o(1, 10), R.brass.h, true); prLine(o(-5, 11.6), o(5, 11.6), R.brass.d, true);
}

// ---------------------------------------------------------------- poses (x+ toward the party)
const WICK_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 4, fb: -2, lean: 0, tip: 0, rHx: 14, rHy: -34, lHx: -8, lHy: -23, gp: 33, wa: -90, yw: 0, sp: 0, br: 0, two: 0, lk: 12, tn: 0, tk: 0, ox: 0, up: 0, mt: 0, mc: 0, cl: 0, go: 0, gait: 0,
  sk: 0, sf: 0, sb: 0, fw: 0, f0: 1, f1: 1, f2: 0, tl: 1, clk: 0 });
const wickP = (o, from = WICK_BASE) => Object.assign({}, from, o);
const WICK_POSES = (function () {
  const P = { idle: wickP({}) }; P.home = P.idle;
  P.snWalk = wickP({ adv: 1, go: 1, lean: 3, rHx: 14, rHy: -37, wa: -86 });
  P.snHome = wickP({ adv: 0, go: 1, lean: -2, rHx: 14, rHy: -37, wa: -92 });
  // ---- Snuff. The pole whirled in his palms till the bell is at the front; over, slowly, the whole length of it; the bell on
  //      their head like a hat; up; and down hard. Then a bow
  P.snSet = wickP({ adv: 1, two: 1, lk: 11, rHx: 10, rHy: -32, wa: -87, ff: 7, fb: -5, drop: 1 });
  P.snTurn = wickP({ lean: -3, tip: -6, rHx: 9, rHy: -34, wa: -92, drop: 0 }, P.snSet);
  P.snOver = wickP({ tk: 1, lean: 7, tip: 6, drop: 2, rHx: 8, rHy: -30, lk: 13, ff: 13, fb: -9 }, P.snSet);
  P.snLift = wickP({ up: 24, lean: -4, tip: -8, drop: 0, rHx: 4, rHy: -33, ff: 11, fb: -8 }, P.snOver);
  P.snRap = wickP({ up: 9, lean: 12, tip: 12, drop: 5, rHx: 11, rHy: -29, ff: 18, fb: -13 }, P.snOver);
  P.snRapF = wickP({ up: 15, lean: 9, tip: 8, drop: 4 }, P.snRap);
  P.snUp = wickP({ adv: 1, rHx: 13, rHy: -35, wa: -82, ff: 6, fb: -4, lean: 0 });
  P.snBow = wickP({ adv: 1, lean: 15, tip: 30, drop: 2, rHx: 14, rHy: -31, gp: 30, wa: -90, lHx: -3, lHy: -22, ff: 5, fb: -5 });
  P.snRise = wickP({ adv: 1, lean: -1, tip: -2 });
  // ---- House Rules. Heels together, the pole straight up before his face; round once; then it comes down level and goes through them
  P.ruSet = wickP({ adv: 1, two: 1, lk: 10, rHx: 10, rHy: -33, wa: -90, drop: -1, tip: -6, ff: 2, fb: -1 });
  P.ruTurn = wickP({ drop: -1, tip: -4 }, P.ruSet);
  const sw = (yw, o) => wickP(Object.assign({ adv: 1, two: 1, lk: 13, gp: 16, wa: 0, yw, tn: yw * 0.75, rHx: 12, rHy: -35, ff: 12, fb: -10, drop: 3, lean: 2 }, o));
  P.ruLevel = sw(-78, { lean: -4, drop: 2, tip: -4 }); P.ruSweepA = sw(-41, { lean: 3, drop: 4 }); P.ruSweepB = sw(1, { lean: 7, drop: 5, ff: 15 }); P.ruSweepC = sw(43, { lean: 5, drop: 5 }); P.ruThru = sw(96, { lean: -2, drop: 3 });
  P.ruUp = wickP({ wa: -90, gp: 33, lean: -1, tip: -6, drop: 0, rHx: 13, ff: 5, fb: -3, yw: 60, tn: 0, two: 0 }, P.ruThru);
  // ---- Back of the House. Up on his toes to see over the front one; out it goes, hand over hand; the collar; and home with it
  P.hkLook = wickP({ adv: 1, drop: -2, lean: 5, tip: -14, two: 0, lHx: 8, lHy: -47, ff: 6, fb: -4, sp: 180 });
  P.hkLevel = wickP({ adv: 1, two: 1, lk: 12, gp: 74, wa: -14, rHx: 9, rHy: -34, lean: 0, tip: 2, drop: 1, ff: 8, fb: -6, sp: 180 });
  P.hkOut = wickP({ tk: 1, ox: 9, up: 15, lean: 8, drop: 2, rHx: 10, ff: 12, fb: -8 }, P.hkLevel);
  P.hkDip = wickP({ ox: 5, up: 0, lean: 9, drop: 3 }, P.hkOut);
  P.hkTug = wickP({ ox: 0, up: 0, lean: -9, tip: -6, drop: 6, rHx: 1, rHy: -31, ff: 16, fb: -12 }, P.hkOut);
  P.hkPull = wickP({ lean: -14, tip: -12, drop: 8, rHx: -3, rHy: -32, ff: 17, fb: -14 }, P.hkTug);
  P.hkDrop = wickP({ adv: 1, wa: -70, gp: 40, rHx: 12, rHy: -35, sp: 90, tip: 10, lean: 2, ff: 6, fb: -4 });
  // ---- Light the Way. The taper set to the floor as you'd light a fuse; he watches it go; and when it's there, up
  P.wyLook = wickP({ sp: 180, two: 1, lk: 12, gp: 36, rHx: 12, rHy: -34, wa: -78, tip: 4, lean: 1 });
  P.wyDown = wickP({ tk: 1, up: 9, br: 1, gp: 40, wa: 4, lean: 8, tip: 14, drop: 3, ff: 13, fb: -9, rHx: 12, rHy: -32 }, P.wyLook);
  P.wyTouch = wickP({ up: 0, lean: 11, tip: 18, drop: 5, ff: 15, fb: -11 }, P.wyDown);
  P.wyWatch = wickP({ tk: 0.4, up: 22, lean: 3, tip: -4, drop: 1, br: 0.6 }, P.wyDown);
  P.wyCoil = wickP({ sp: 180, two: 1, lk: 12, gp: 34, br: 0, wa: -58, lean: 6, tip: 6, drop: 5, rHx: 12, rHy: -27, ff: 9, fb: -7 });
  P.wyRaise = wickP({ sp: 180, two: 1, lk: 12, gp: 30, wa: -94, lean: -5, tip: -18, drop: -3, rHx: 9, rHy: -43, ff: 6, fb: -4 });
  P.wyTap = wickP({ sp: 60, wa: -90, drop: 1, tip: 4, rHy: -33 });
  // ---- Striking a Match. He looks up at it; brings it down to his face; the match on his boot; round it with his glove; done
  P.mtSee = wickP({ tip: -24, lean: -3 });
  P.mtDown = wickP({ wa: -16, gp: 104, sp: 180, rHx: 13, rHy: -31, tip: 6, lean: 1, lHx: 2, lHy: -24, ff: 7, fb: -5 });
  P.mtBoot = wickP({ lean: 9, tip: 18, drop: 5, lHx: -4, lHy: -11, ff: 10, fb: -8 }, P.mtDown);
  P.mtStrike = wickP({ lean: 3, tip: 4, drop: 2, lHx: 13, lHy: -19, mt: 1 }, P.mtDown);
  P.mtCup = wickP({ lean: 6, tip: 12, drop: 2, mt: 1, mc: 1 }, P.mtDown);
  P.mtUp = wickP({ wa: -84, gp: 36, sp: 60, tip: -16, lean: -2, rHy: -35, lHx: 6, lHy: -30 });
  // ---- Good Evening. A hand to his cap; the taper up to the lantern
  P.evHat = wickP({ lean: 6, tip: 14, lHx: 9, lHy: -50 });
  P.evReach = wickP({ two: 1, lk: 13, gp: 34, sp: 180, wa: -64, lean: 2, tip: -10, rHx: 11, rHy: -34, ff: 8, fb: -6 });
  P.evTouch = wickP({ tk: 1, lean: 6, drop: 1, ff: 11, fb: -8 }, P.evReach);
  P.evBack = wickP({ tip: 8, lean: 2, sp: 90, two: 0, wa: -80, lHx: 3, lHy: -26 }, P.evReach);
  // ---- coming in, dazed, falling
  P.arWalk = wickP({ go: 1, lean: 3, rHy: -37, wa: -86 });
  P.arSee = wickP({ tip: -16, lean: -1, sp: 180 });
  P.arReach = wickP({ two: 1, lk: 13, gp: 24, sp: 180, wa: -84, lean: 1, tip: -24, drop: -2, rHx: 11, rHy: -40, ff: 5, fb: -3 });
  P.arTouch = wickP({ tk: 1, drop: -3, lean: 3 }, P.arReach);
  P.arNod = wickP({ tip: 14, lean: 2, sp: 90 });
  P.wickDaze = wickP({ two: 1, lk: 9, gp: 45, rHx: 11, rHy: -36, wa: -86, lean: 9, tip: 34, drop: 13, ff: 14, fb: -13 });
  P.flHit = wickP({ lean: -9, tip: -18, drop: 3, ff: 9, fb: -8, rHx: 11, wa: -98, lHx: 8, lHy: -44 });
  P.flKnee = wickP({ two: 1, lk: 10, gp: 42, rHx: 12, rHy: -33, wa: -88, lean: 4, tip: 16, drop: 14, ff: 12, fb: -16 });
  P.flLook = wickP({ tip: -22, lean: 0 }, P.flKnee);
  P.flDown = wickP({ two: 0, wa: -16, gp: 104, sp: 180, rHx: 13, rHy: -36, lean: 5, tip: 12, lHx: 8, lHy: -40, drop: 14 }, P.flKnee);
  P.flPinch = wickP({ mc: 1, lean: 6, tip: 14 }, P.flDown);
  P.flOut = wickP({ mc: 0, lHx: 4, lHy: -30, lean: 7, tip: 24 }, P.flDown);
  P.flDone = wickP({ mc: 0, lHx: 3, lHy: -28, lean: 10, tip: 48, drop: 16, rHy: -32, wa: -11 }, P.flDown);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
// p.T: where the end of the pole is wanted, { x, y, how } ('bell' its lip, 'hook', 'taper')
function wickRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // a long unhurried step
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 1 + 11 * s, go); q.fb = lerp(p.fb, 1 - 11 * s, go); q.ffy = go * Math.max(0, c) * 3.5; q.fby = go * Math.max(0, -c) * 3.5; q.drop = p.drop + go * 1.6 * Math.abs(s);
  }
  const G = castRig(WICKK, q), tc = Math.cos(p.tn * D2R), ts = Math.sin(p.tn * D2R); G.p = q; G.tc = tc; G.ts = ts;
  const face = h => (p.tn ? { x: G.lean * 0.6 + (h.x - G.lean * 0.6) * tc, y: h.y + (h.x - G.lean * 0.6) * ts * 0.3 } : h);
  G.hand = face(G.hand); G.handL = face(G.handL); G.sR = face(G.sR); G.sL = face(G.sL);
  // the pole: which way it points on the screen, and what's at the top of it
  const a = p.wa * D2R, y = p.yw * D2R, lv = Math.cos(a); let d = { x: lv * Math.cos(y), y: Math.sin(a) + lv * Math.sin(y) * 0.42 }, gp = p.gp; G.sd = Math.cos(p.sp * D2R);
  const ro = (p.br || 0) * (Math.atan2(d.y, d.x) + Math.PI / 2), rot = (x, k) => ({ x: x * Math.cos(ro) - k * Math.sin(ro), y: x * Math.sin(ro) + k * Math.cos(ro) });
  const off = { bell: rot(13 * G.sd, 5), taper: rot(-10 * G.sd, -11), hook: rot(-9 * G.sd, 3) }; off.bell.y += 10.6;
  if (p.tk > 0 && p.T) {
    const o = off[p.T.how], X = p.T.x + p.ox - o.x - G.hand.x, Y = p.T.y - p.up - o.y - G.hand.y, D = Math.hypot(X, Y), k = smooth(clamp(p.tk, 0, 1)), m = Math.min(D, WKL - 4), A0 = Math.atan2(d.y, d.x), A = lerp(A0, Math.atan2(Y, X), k);
    d = { x: Math.cos(A), y: Math.sin(A) }; gp = lerp(gp, WKL - m, k);
  }
  if (d.y < -0.3 && Math.abs(p.yw) < 1) gp = Math.min(gp, (G.hand.y + G.air) / d.y);          // (its foot on the floor, never in it)
  G.d = d; G.gp = gp; G.u = (k, s = 0) => ({ x: G.hand.x + (k - gp) * d.x - s * d.y, y: G.hand.y + (k - gp) * d.y + s * d.x });
  G.top = G.u(WKL); G.foot = G.u(0); const at = (x, k) => { const r = rot(x, k); return { x: G.top.x + r.x, y: G.top.y + r.y }; }; G.b = at;
  G.bell = at(13 * G.sd, 5); G.lip = { x: G.bell.x + (p.sb || 0), y: G.bell.y + 10.6 }; G.wick = at(-10 * G.sd, -6); G.hook = at(-9 * G.sd, 3);
  const lv2 = smooth(clamp(Math.abs(d.x) / 0.6, 0, 1));
  G.cups = [[0.6, 1], [0.68, -1], [0.86, -1]].map(([k, s]) => { const c = G.u(WKL * k); return { q: c, c: { x: c.x + s * 5.5 * (G.sd > 0 ? 1 : -1) * Math.max(0.35, Math.abs(G.sd)) * (1 - lv2), y: c.y - 1 - 5 * lv2 } }; });
  if (p.two > 0) G.handL = ntMix(G.handL, G.u(gp + p.lk), smooth(clamp(p.two, 0, 1)));
  if (p.mc > 0) G.handL = ntMix(G.handL, { x: G.wick.x - 2, y: G.wick.y + 3 }, smooth(clamp(p.mc, 0, 1)));
  const fit = (s, h, m) => { const D = Math.hypot(h.x - s.x, h.y - s.y); return D > m ? ntMix(s, h, m / D) : h; };
  G.s1 = ntOff(G.sR, 1, 1); G.s2 = ntOff(G.sL, lerp(-7, 1, clamp(Math.max(p.two, (p.lHx + 2) / 8), 0, 1)) * (tc < 0 ? -1 : 1), 1.5); G.handL = fit(G.s2, G.handL, 23);
  G.elR = ntElbow(G.s1, G.hand, tc < -0.2 ? -1 : 1, 12); G.elL = ntElbow(G.s2, G.handL, p.two < 0.5 && p.lHx < 0 ? -0.6 : tc < -0.2 ? -1 : 1, 12);
  return G;
}
function wickArm(s, e, h, W, R) {
  prPart(); prCap(s, e, 2.3, 1.9, W); prPart(); prCap(e, h, 1.9, 1.6, W); prLine(ntOff(s, -1, 0), ntOff(e, -1, 0), W.h, true);
  prPart(); prCap(ntMix(e, h, 0.8), ntMix(e, h, 0.95), 1.9, 2, R.glove); prPart(); prEll(h, 2, 1.8, R.glove); prDot(ntOff(h, 1, 0.4), R.glove.d);
}
function wickPole(G, p, R) {
  const u = G.u, t = G.top, b = G.b, sd = G.sd, w = Math.max(0.15, Math.abs(sd)) * (sd < 0 ? -1 : 1);
  for (const { q, c } of G.cups) { prPart(); prChain([ntOff(q, 0, 2.5), { x: lerp(q.x, c.x, 0.7), y: Math.max(c.y + 3.6, q.y + 1) }, ntOff(c, 0, 2)], [0.8, 0.8, 0.8], R.iron); }
  prPart(); prCap(u(0), t, 1.15, 0.95, R.iron); const hx = -0.8 * Math.abs(G.d.y), hy = -0.8 * Math.abs(G.d.x); prLine(ntOff(u(2), hx, hy), ntOff(u(WKL - 2), hx, hy), R.iron.h, true);
  prPart(); prCap(u(-1), u(4), 1.6, 1.5, R.brass);
  for (const k of [0.34, 0.5, 0.78]) { prPart(); prCap(u(WKL * k - 1), u(WKL * k + 1), 1.7, 1.7, R.brass); prDot(ntOff(u(WKL * k), -0.7, -0.7), R.brass.h); }
  for (const { c } of G.cups) wickCup(c, R);
  const A = [b(0, 3), b(-w * 5, 0), b(-w * 9, 1), b(-w * 10, 4)], B = [b(0, 3), b(w * 6, -2), b(w * 11, -1.4), b(w * 13, 2)];
  for (const P of [A, B]) { prPart(); prChain(P, [1.2, 1.1, 1, 0.9], R.iron); ntLine(P.map(q => ntOff(q, 0, -0.8)), R.iron.h, true); }
  prPart(); prEll(b(0, -1), 1.9, 2.3, R.brass); prDot(b(-0.6, -2), R.brass.h);
  const x = -10 * sd; prPart(); prCap(b(x, 5.5), b(x, 4.5), 2.6, 2.8, R.brass); prLine(ntOff(b(x, 3.6), -2.2, 0), ntOff(b(x, 3.6), 1.6, 0), R.brass.h, true); prPart(); prCap(b(x, -3), b(x, 2.6), 1.25, 1.35, R.wax);
  wickBell(G.bell, R, p.sb);
}
function wickLit(G, p, t) {          // the flames on it, the party's own ones blue
  const fl = (c, v, s, i) => { if (Math.abs(v) < 0.05) return; const k = Math.min(1, Math.abs(v)); wickFlame(c, s * k * (1 + 0.07 * Math.sin(t * 13 + i * 2.1) + 0.05 * Math.sin(t * 7.3 + i)), clamp(p.fw + 0.8 * Math.sin(t * 5 + i * 1.7), -5, 5), v < 0); };
  G.cups.forEach(({ c }, i) => fl(ntOff(c, 0, -3), p['f' + i], 8.5, i)); fl(G.wick, p.tl, 11, 5);
}

// ---------------------------------------------------------------- how he stands, hides his eyes, is struck
ART.lamplighter = {
  rest: 'idle', facing: 'left', poses: WICK_POSES, mass: 1.1, stride: 24, stepSfx: 'wickStep', noSwing: true, hitY: 30, hitX: 7, front: 8, tall: 62, face: { x: 2, y: -52 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  // struck: his free hand goes up to the flames before he thinks of himself
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip + 6, drop: p.drop + 2, wa: p.wa - 5, two: 0, lHx: 8, lHy: -50, fw: -3 }),
  // Standing by: he finds a dull spot on the brass, breathes on it and rubs it up with a red cloth; looks up and counts the flames.
  // Aimed at: he shades his eyes to see who it is
  idle(p, t, id, c) {
    const v = c && c.wickV, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.4) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
    const br = 0.5 + 0.5 * Math.sin(t * 1.5 + id); p.drop += 0.9 * br; p.lHy += 0.6 * br; p.sk += 0.8 * Math.sin(t * 1.1 + id);
    let aim = c && c.aimed ? 1 : 0; if (v) { const A = v.wickAim || (v.wickAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt : -dt) / 0.24, 0, 1); aim = smooth(A.k); }
    const calm = (1 - aim) * (1 - dz), T = (t + id * 3.3) % 13;
    const rub = castBump(T, 3, 6.2, 0.45, 0.45) * calm, see = castBump(T, 8.4, 10.6, 0.5, 0.5) * calm;
    if (rub > 0) { const s = Math.sin(T * 15) * castBump(T, 3.9, 5.8, 0.15, 0.15), huff = castBump(T, 3.35, 3.95, 0.2, 0.2) * calm; p.lHx = lerp(p.lHx, 16, rub); p.lHy = lerp(p.lHy, -41 + 2.6 * s, rub); p.cl = rub > 0.5 ? 1 : 0; p.tip += 10 * rub + 8 * huff; p.lean += 2 * rub + 3 * huff; p.sb += 0.6 * s; }
    if (see > 0) { p.tip -= 22 * see; p.lean -= 1.5 * see; const n = Math.floor(clamp((T - 9) / 0.4, 0, 3)); p.tip += n % 2 ? 3 * see : 0; }
    if (aim > 0) { p.lHx = lerp(p.lHx, 10, aim); p.lHy = lerp(p.lHy, -48, aim); p.lean += 4 * aim; p.tip += 2 * aim; p.ff += 2 * aim; p.cl = 0; }
    if (dz > 0) { const D = WICK_POSES.wickDaze; for (const k of ['two', 'lk', 'gp', 'rHx', 'rHy', 'wa', 'lean', 'tip', 'drop', 'ff', 'fb']) p[k] = lerp(p[k], D[k], dz); p.lean += 1.6 * Math.sin(t * 1.8) * dz; p.wa += 2.5 * Math.sin(t * 1.8 + 0.4) * dz; p.tip += 4 * Math.sin(t * 1.8 - 0.6) * dz; }
  },
  state(v, p, t, a) {
    const S = wickOf(v.u), mine = a && a.actor === v.u, q = mine ? t - a.t0 : 0, dir = View.dirOf(v.u); p.T = null;
    const loc = (x, y, how) => ({ x: (x - v.x) * dir, y: y - v.y, how });
    if (mine && a.blows.length) {
      const h = View.of(a.blows[0].tgt || a.target);
      if (h && a.id === 'wickSnuff') p.T = loc(h.x + dir * 1, h.y + (h.lift || 0) - 27, 'bell');
      if (h && a.id === 'wickHook') p.T = loc(h.x + dir * 10, h.y + (h.lift || 0) - 25, 'hook');
      if (a.id === 'wickWay') p.T = { x: 92, y: -2, how: 'taper' };
      if (a.id === 'wickSnuff') p.sp = q < 1.0 ? 0 : 720 * (1 - Math.pow(1 - clamp((q - 1.0) / 0.5, 0, 1), 2.2));
      if (a.id === 'wickRules') p.tn += 360 * wickWaltz(q);
      if (a.id === 'wickHook' && q > 1.3 && q < 1.98) { const s = Math.sin((q - 1.3) / 0.68 * Math.PI * 5); p.lk += 7 * s; p.rHx += 2.4 * s; }          // (hand over hand)
    }
    if (mine && a.id === 'wickMoth' && a.wickBug) { const m = View.of(a.wickBug); if (m) { const L = wickMothLamp(m); p.T = loc(L.x - dir * 1, L.y + 4, 'taper'); } }
    if (v.wickArr != null && View.wickLamp) p.T = loc(View.wickLamp.x, View.wickLamp.y + 9, 'taper');
    // what's alight. (while one is on its way to him, or from him, the view keeps its cup dark: wickHide, till when)
    const lit = i => { const L = S.f[i]; if (!L || (v.wickHide && v.wickHide[i] > t)) return 0; return L.id === 'own' ? 1 : -1; };
    p.f0 = lit(0); p.f1 = lit(1); p.f2 = lit(2); p.tl = S.f.length || (v.wickTl != null && t < v.wickTl) ? 1 : 0;
    if (v.wickFall != null) p.tl = t > v.wickFall + 2.12 || !v.wickFallLit ? 0 : 1;
    // the coat, the bell and the flames all come after him
    const dg = View.dragOf(v, t); p.sk += clamp(dg * 0.5, -9, 9); p.sf = mine && a.id === 'wickRules' ? 9 * castBump(q, 0.95, 2.1, 0.3, 0.3) : 0; p.fw -= clamp(dg * 0.45, -4.5, 4.5);
    p.clk = Math.floor(t * 20);
    const bx = wickRig(p).bell.x * dir + v.x, B = v.wickB || (v.wickB = { x: bx, v: 0, t, s: 0, sv: 0 }); let n = Math.min(6, Math.round((t - B.t) * 60)); if (t - B.t > 0.3 || t < B.t) { B.x = bx; B.v = 0; B.s = B.sv = 0; n = 0; B.t = t; }
    if (n > 0) { const vx = (bx - B.x) / n * 60; for (let i = 0; i < n; i++) { const acc = vx - B.v; B.v += acc * 0.5; B.sv += -acc * 0.07 - B.s * 1.2 - B.sv * 0.045; B.s = clamp(B.s + B.sv / 60, -9, 9); } B.x = bx; B.t += n / 60; }
    p.sb += B.s * dir + (v.wickTink != null && t > v.wickTink && t - v.wickTink < 1.2 ? 5 * Math.sin((t - v.wickTink) * 17) * Math.exp(-(t - v.wickTink) * 3.4) : 0);
    v.wickP = p; v.wickG = wickRig(p);
  },
  // Back of the House: hooked, and brought to the front on their face
  carryOf(v, t, a) {
    if (a.id !== 'wickHook') return null; const b = a.blows[0]; if (!b || t < b.L || !b.grade || b.grade === 'clean') return null;
    if (a.wickFar == null) a.wickFar = Math.max(0, View.strikeAt(a).x + View.dirOf(a.actor) * 46 - v.u.x);
    const s = t - b.L, half = b.grade === 'good' ? 0.45 : 1, go = easeOut(clamp(s / 0.42, 0, 1)), back = smooth(clamp((s - 1.0) / 0.6, 0, 1));
    return { x: Math.round(a.wickFar * half * go * (1 - back)), y: Math.round(s < 0.36 ? -9 * half * Math.sin(Math.PI * s / 0.36) : 0) };
  },
  draw(p, st, o = {}) {
    const ch = castRamps(WICKK), R = WICKK.R, G = wickRig(p), q = G.p, t = st.t || 0, L = G.lean, y = G.hipY, S = -(WICKK.hip + WICKK.sh) + G.drop, tc = G.tc, ts = G.ts, sk = p.sk || 0, sf = p.sf || 0;
    const E = [G.foot, G.top, G.bell, G.wick, { x: -26, y: -76 }, { x: 24, y: 6 }]; prBegin(Math.min(...E.map(e => e.x)) - 17, Math.min(...E.map(e => e.y)) - 22, Math.max(...E.map(e => e.x)) + 17, Math.max(8, ...E.map(e => e.y + 20)));
    const behind = (p.tn && ts < -0.25) || Math.cos(p.wa * D2R) * Math.sin(p.yw * D2R) < -0.35, farOn = p.two > 0.5 || p.lHx > 2 || p.mc > 0.2;
    if (behind) { wickPole(G, p, R); wickArm(G.s1, G.elR, G.hand, R.coatF, R); }
    if (behind || !farOn) wickArm(G.s2, G.elL, G.handL, R.coatF, R);
    for (const [A, W] of [[G.back, R.coatF], [G.front, R.coat]]) { prPart(); prCap(A.K, A.F, 2, 1.6, W); const d = tc < -0.3 ? -1 : 1; prPart(); prCap(ntOff(A.F, -0.8 * d, 0.6), ntOff(A.F, 5.4 * d * Math.max(0.35, Math.abs(tc)), 1.1), 1.5, 1, R.boot); prLine(ntOff(A.F, d, -0.2), ntOff(A.F, 4 * d, 0.2), R.boot.h, true); }
    // the coat: one long narrow fall of cloth from a small shoulder to the ankle, split behind. Wider when he's square to us
    const k = 1 + 0.22 * Math.abs(ts), hem = Math.min(-6 + G.drop * 0.16, -2) - G.air, fr = Math.max(0, q.ff - 5) * 0.5, bk = Math.max(0, -q.fb - 3) * 0.55, d = tc < -0.3 ? -1 : 1;
    const X = (x, yy) => ({ x: x * k * d, y: yy });
    prPart(); prPoly([X(L * 0.5 - 4, y - 4), X(L * 0.3 + 1, y - 2), X(-1, hem + 1), X(-9 - bk - sk * 1.25 - sf, hem - 1 - Math.abs(sk) * 0.5), X(-7 - bk * 0.6 - sk * 0.5 - sf * 0.4, y + 8)], Math.abs(sk) > 4 || sf > 3 ? R.lining : R.coatF, 0.7);
    const C = [X(L - 4.5, S - 1), X(L + 4, S - 1), X(L * 0.9 + 6, S + 5), X(L * 0.5 + 4.2, y + 1), X(L * 0.4 + 6 + sf * 0.3, y + 11), X(8 + fr - sk * 0.55 + sf, hem - sf * 0.25), X(1 - sk * 0.5, hem + 2), X(-6 - bk - sk * 0.9 - sf, hem + 0.5 - sf * 0.25), X(-5.5 - bk * 0.4 - sk * 0.35 - sf * 0.3, y + 10), X(L * 0.5 - 4.6, y + 1), X(L * 0.9 - 6.6, S + 5)]; if (d < 0) C.reverse();
    prPart(); prPoly(C, R.coat, 0.95);
    for (const [a0, b0, c] of [[-2, -4.4 - bk * 0.5, 'd'], [0.6, -1, 'd'], [-3.4, -5.6 - bk * 0.8, 'l'], [4, 6 + fr * 0.6, 'l'], [-0.6, -2.4, 'm']]) prLine(X(L * 0.4 + a0, y + 3), X(b0 - sk * 0.7, hem), R.coat[c], true);
    prLine(X(L * 0.9 - 5.4, S + 2), X(L * 0.5 - 4, y), R.coat.h, true); prLine(X(L * 0.5 - 4.2, y + 2), X(-5.5 - bk * 0.9 - sk * 0.8, hem - 2), R.coat.l, true);
    // its front edge and the many small buttons: at the front of him, so round the far side when he has his back to us
    if (ts > -0.45) {
      const e = 1 - clamp(ts, 0, 1), F = k0 => X(lerp(lerp(L + 2.6 * e, L * 0.5 + 2.4 * e, clamp(k0 / 0.35, 0, 1)), 5.2 * e + (fr * 0.6 - sk * 0.5) * k0, clamp((k0 - 0.35) / 0.65, 0, 1)), lerp(S + 2, hem - 4, k0));
      for (let i = 0; i < 12; i++) prLine(ntOff(F(i / 12), -1.4 * d, 0), ntOff(F((i + 1) / 12), -1.4 * d, 0), R.coat.d, true);
      for (let i = 0; i < 11; i++) { const c = F(i / 11.5); prDot(c, R.brass.l); prDot(ntOff(c, 0, 1), R.brass.m); }
    } else { prLine({ x: L * 0.7, y: S + 3 }, { x: -1 - sk * 0.4, y: hem }, R.coat.d, true); prLine({ x: L * 0.6 - 4, y }, { x: L * 0.6 + 4, y }, R.coat.h, true); for (const x of [-3, 3]) prDot({ x: L * 0.6 + x, y: y + 1 }, R.brass.l); }
    if (ts < 0.3 && ts > -0.45) prLine(X(L * 0.5 - 4.6, y), X(L * 0.5 - 1, y + 0.6), R.coat.h, true);
    // the head, whichever way he's turned
    const rows = ts > 0.7 ? WICK_FACE : ts < -0.7 ? WICK_NAPE : tc < 0 ? WICK_BACKW : WICK_HEAD; prPart(); prArtRot(rows, ch, G.headX, G.headY, Math.round(q.tip * (tc < 0 ? -1 : 1) * Math.max(0.2, Math.abs(tc)) / 8) * 8, G.headX + 8, G.headY + 16);
    if (!behind) {
      wickPole(G, p, R);
      if (farOn) wickArm(G.s2, G.elL, G.handL, R.coatF, R);
      wickArm(G.s1, G.elR, G.hand, R.coat, R);
    }
    if (p.cl > 0.5) { const h = G.handL; prPart(); prPoly([ntOff(h, -3, -2), ntOff(h, 3, -2.4), ntOff(h, 3.4, 2), ntOff(h, 1, 6), ntOff(h, -1, 4), ntOff(h, -3, 5.4)], R.cloth, 0.8); prPart(); prEll(ntOff(h, -0.4, 0), 1.9, 1.5, R.glove); }
    if (p.mt > 0.3) { const h = G.handL, e = ntOff(h, 2.4, -4); prPart(); prNoRim(); prLine(ntOff(h, 1, -1), e, R.wood.l); wickFlame(ntOff(e, 0.3, -1.6), 5 * clamp(p.mt, 0, 1), p.fw * 0.5); }
    wickLit(G, p, t);
    sprKeep(st, true, o.tint, '#ffe6b8');
  },
};
// House Rules: one turn, slow to start, and he's facing them again as the pole comes level
const wickWaltz = q => { const k = clamp((q - 0.98) / 1.14, 0, 1); return k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); };
// the moth's lantern on the stage
function wickMothLamp(m) { if (!m.p || typeof lmJoints !== 'function') return { x: m.x, y: m.y - 58 }; const J = lmJoints(m.p), L = J.T(J.lamp), y = (m.p.yaw || 0) * D2R; return { x: m.x + L.x * Math.cos(y) * (m.flip ? -1 : 1), y: m.y + (m.lift || 0) + L.y - L.x * Math.sin(y) * LM.tilt }; }          // (as its own light is placed: moth.js lmLampLight)
smoothArt(ART.lamplighter, { lag: {}, hold: { lean: 0.4, drop: 0.3, tip: 1 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.lamplighter = { slant: 0, line: '#0c0a12', drop: '#3a220a', fill: ['#fffbe8', '#ffe49a', '#f8b43c', '#c8761c', '#6c3a10'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'lamplighter') c.wickV = v; return c; };
}
