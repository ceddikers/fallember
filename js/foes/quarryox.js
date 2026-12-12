'use strict';
// THE QUARRY OX (area 1 act 1, plan 19): how he is drawn, how he moves, his effects and sounds. His moves and kit are
// in js/foes/quarryox-moves.js. Look A from docs/look/foes/millstone-looks.png, made bigger: the friend's "big bat man".
//
// Drawn the Bell Wardens' way (js/foes/warden.js), mirrored to face the party (fl 1: x+ is toward the party).
//  - HIM: huge, bald, a short dark beard, heavy brow; bare thick arms, a grey work shirt with the sleeves torn off,
//    a leather apron to his knees, a rust belt. Broad (his torso is 20 letters wide, the others' 16).
//  - THE MAUL: a millstone fixed on the end of an oak pole, iron-banded. Seen side-on it's a slab across the pole's end;
//    as it turns to you it becomes a wheel.
//
// Pose channels (cast.js's, plus):
//   pa    the pole's angle from his near hand (degrees, 0 toward the party, 90 down), blended the short way round
//   pl    how much of the pole's length shows (1 all; less as it swings toward or away from you, in the Hammer Throw)
//   st    the stone's turn to you: 0 edge-on (a slab), 1 face-on (a wheel)
//   mz    1 the maul in front of his body, 0 behind it
//   bt    how far the pole's butt end sticks out behind his near hand
//   rock  the lump of stone for the Drive, sitting at his feet
//   lf    0 his far hand on the pole, 1 where the pose puts it

const QX = { hip: 25, sh: 15, headUp: 32, thigh: 12, shin: 12, arm: [12, 12], pal: {
  2: '#2a1810', 3: '#4a3022', 4: '#6a4632',
  a: '#6a3e2c', s: '#a8705a', S: '#d49e80', e: '#100a08', i: '#d8c8b0',
  r: '#121216', R: '#262630', t: '#3e4050', T: '#5c6072', k: '#3a2416', K: '#5e3c24', o: '#6a2412', O: '#b04a22',
} };
QX.head = [
  '......aassa.....',
  '....aasSSSSs....',
  '...asSSSSSSSs...',
  '..asSSSSSSSSSs..',
  '..asSSSSSSSSSSs.',
  '.aasSSSSSSSSSSs.',
  '.aasSS222SS222s.',
  '.aasSSSeSSSSeSs.',
  '.aaasSSiSSSSiSs.',
  '.aaasSSSSSSSSSSs',
  '..aasSSSSSSSsSs.',
  '..aa3sS44444443.',
  '..aa34333333333.',
  '...a3434343433..',
  '....a33333333...',
  '...aasssssssa...',
  '..aassssssssaa..',
];
QX.torso = [
  '....asSSSStTtSSSsa..',
  '..aasSSSStTTTtSSSSsa',
  '.aasSSSSRtTTTTtSSSSs',
  '.asSSSRtTTTTTTTtSSSs',
  'aasSSRtTTTTTTTTTtSSs',
  'aasSRtTkKKKKKKKktSSs',
  '.asSRtTkKKKKKKKKtSs.',
  '..aRttkKKKKKKKKKtS..',
  '...RttkKKKKKKKKKt...',
  '...RttkKKKKKKKKKt...',
  '...ooOoOoOoOoOoOo...',
  '...RtkKKKKKKKKKKkt..',
  '...RtkKKKKKKKKKKkt..',
  '..RRtkKKKKKKKKKKktR.',
  '..RtkKKKKKKKKKKKKkt.',
];
QX.ramps = {
  stone: ['#1c1c20', '#3a3a40', '#62605e', '#9a968c'],
  stoneF: ['#141416', '#2a2a2e', '#46464a', '#6e6c66'],
  wood: ['#24160c', '#4a3020', '#7a5434', '#a8804e'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  boot: ['#100c0a', '#241c16', '#3e3226', '#5e4e3c'],
  skin: ['#6a3e2c', '#a8705a', '#d49e80', '#f0c4a4'],
  skinF: ['#52301e', '#8a5a46', '#b0806a', '#d0a48c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
};
const QX_POLE = 30, QX_R = 13;
const QX_TONE = ['#ffffff', '#ffe8c8', '#d8c8a8', '#8a8070', '#3a3630'];          // stone chips, pale

// the torso's rows (20 wide), leaning over the hips
function qxTorso(G, ch) {
  const rows = QX.torso, n = rows.length;
  rows.forEach((row, j) => { prPart(); prArt([row], ch, -10 + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); });
}
function qxRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: heavy steps, the hips dropping on each
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph);
    q.ff = lerp(p.ff, 2 + 8 * s, go); q.fb = lerp(p.fb, -2 - 8 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, Math.cos(ph)) * 2.6; q.fby = (p.fby || 0) + go * Math.max(0, -Math.cos(ph)) * 2.6;
    q.drop = p.drop + go * (1 - Math.abs(Math.cos(ph))) * 1.6;
  }
  const G = castRig(QX, q);
  G.p = q;
  G.sR = { x: G.sR.x - 1.5, y: G.sR.y }; G.sL = { x: G.sL.x + 1.5, y: G.sL.y };          // (broad shoulders)
  const at = castAt(G.hand, p.pa), L = QX_POLE * (p.pl == null ? 1 : p.pl);
  G.at = at; G.head = at(L); G.butt = at(-(p.bt == null ? 8 : p.bt));
  if (G.head.y > -QX_R * 0.4) G.head = { x: G.head.x, y: -QX_R * 0.4 };          // (it never sinks into the floor)
  const onPole = at(Math.min(-4, L * 0.3 - 10)), lf = clamp(p.lf || 0, 0, 1);
  G.handL = { x: lerp(onPole.x, G.handL.x, lf), y: lerp(onPole.y, G.handL.y, lf) };
  G.elR = bwElbow(G.sR, G.hand, QX.arm[0], QX.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, QX.arm[0], QX.arm[1]);
  return G;
}
// the stone on the pole's end: its face's normal along the pole (turn 0 edge-on, a slab; 1 face-on, a wheel)
function qxStone(c, ang, turn, R) {
  const a = ang * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x };
  const ru = lerp(4.6, QX_R, clamp(turn, 0, 1)), P = (k, s) => ({ x: c.x + u.x * k + n.x * s, y: c.y + u.y * k + n.y * s });
  const ring = (ku, kn, dk = 0) => { const pts = []; for (let i = 0; i < 22; i++) { const t = i / 22 * TAU; pts.push(P(Math.cos(t) * ku + dk, Math.sin(t) * kn)); } return pts; };
  prPart(); prPoly(ring(ru, QX_R, -1.8 * (1 - turn) - 1.2), R.stoneF, 0.6);
  prPart(); prPoly(ring(ru, QX_R), R.stone, 0.75);
  // the iron band round its edge (a line across the slab, a ring round the wheel)
  const band = ring(ru * 0.88, QX_R * 0.88);
  for (let i = 0; i < band.length; i++) if (turn > 0.35 || i % 2) prDot(band[i], i % 3 ? R.rust.l : R.rust.m);
  if (turn > 0.4) for (let i = 0; i < 7; i++) { const t = i / 7 * TAU + 0.4; prLine(P(Math.cos(t) * ru * 0.3, Math.sin(t) * QX_R * 0.3), P(Math.cos(t + 0.4) * ru * 0.78, Math.sin(t + 0.4) * QX_R * 0.78), R.stone.d, true); }
  if (turn <= 0.4) prLine(P(0, -QX_R * 0.8), P(0, QX_R * 0.8), R.stone.d, true);
  prPart(); prEll(P(0, 0), Math.max(1.3, 2.4 * turn), 2.4, R.wood, 0.5);
}
function qxMaul(G, p, R) {
  prPart(); prCap(G.butt, G.head, 1.8, 1.7, R.wood);
  prPart(); prCap(G.at(-(p.bt == null ? 8 : p.bt)), G.at(-(p.bt == null ? 8 : p.bt) + 2), 2.0, 2.0, R.iron);          // (an iron cap on the butt)
  qxStone(G.head, p.pa, p.st || 0, R);
}

// ---------------------------------------------------------------- his poses
const QX_BASE = Object.assign({}, CAST_BASE, { fl: 1, pa: -138, pl: 1, st: 0.2, mz: 0, bt: 8, rock: 0, lf: 0, go: 0, gait: 0, run: 0, glow: 0 });
const qxT = (hx, hy, pa, o = {}) => Object.assign({}, QX_BASE, { rHx: hx, rHy: hy, pa }, o);
const QX_POSES = (function () {
  const P = {};
  // standing by: the maul on his shoulder, the stone behind his head
  P.idle = qxT(8, -28, -138, { ff: 7, fb: -7 });
  P.home = qxT(8, -28, -138, { ff: 7, fb: -7 });
  P.walk1 = qxT(8, -29, -136, { adv: 0.45, go: 1, run: 1, lean: 1 });
  P.walk2 = qxT(8, -29, -136, { adv: 0.86, go: 1, run: 1, lean: 1 });
  P.back1 = qxT(8, -28, -140, { adv: 0.45, go: 1, run: 1 });
  P.run1 = qxT(8, -26, 176, { adv: 0.5, go: 1, run: 1, lean: 4, tip: 6, bt: 8 });
  P.run2 = qxT(8, -26, 176, { adv: 0.9, go: 1, run: 1, lean: 4, tip: 6, bt: 8 });

  // ---- Splitter (44 off: the stone lands at 37, on their toes)
  P.spSet = qxT(8, -28, -136, { adv: 1, ff: 9, fb: -8 });
  // (v0.89.1, plan 43) the weight goes through his legs: down under the maul with his knees bent, up off them, the stone
  // carrying him back till his front foot leaves the floor, and planted and sunk again before it comes down
  P.spCrouch = qxT(3, -20, -150, { adv: 1, ff: 10, fb: -11, drop: 10, lean: 6, tip: 14, st: 0.2 });
  P.spSway = qxT(-7, -55, -132, { adv: 1, ff: 11, ffy: 6, fb: -10, drop: 3, lean: -7, tip: -20, mz: 1, st: 0.45 });
  P.spCoil = qxT(-6, -56, -124, { adv: 1, ff: 15, fb: -10, drop: 6, lean: -6, tip: -16, mz: 1, st: 0.4 });
  P.spLift = qxT(-2, -56, -100, { adv: 1, ff: 11, fb: -9, drop: 1, lean: -3, tip: -10, mz: 1, st: 0.3 });
  P.spTop = qxT(-4, -58, -114, { adv: 1, ff: 11, fb: -9, drop: 0, lean: -4, tip: -14, mz: 1, st: 0.35 });
  P.spSlam = qxT(14, -30, 40, { adv: 1, ff: 14, fb: -9, drop: 7, lean: 8, tip: 16, mz: 1, st: 0 });
  P.spSlamB = qxT(13, -36, 30, { adv: 1, ff: 14, fb: -7, fby: 3, drop: 2, lean: 5, tip: 4, mz: 1, st: 0 });          // (the stone jumps off the floor and he with it)
  P.spSlamF = qxT(14, -29, 41, { adv: 1, ff: 14, fb: -9, drop: 8, lean: 8, tip: 18, mz: 1, st: 0 });
  // the wedge: the maul left in the floor, his front foot drawn up and stamped down on the pole
  P.spTug = qxT(10, -26, 29, { adv: 1, ff: 13, fb: -12, drop: 8, lean: -7, tip: -16, mz: 1, st: 0 });          // (it is stuck: he hauls back on it, and gives it his foot instead)
  P.spFoot = qxT(10, -30, 44, { adv: 1, ff: 4, fb: -9, drop: 6, lean: 5, tip: 10, mz: 1, st: 0 });
  P.spFootUp = qxT(8, -32, 42, { adv: 1, ff: 10, ffy: 18, fb: -9, drop: 0, lean: -6, tip: -14, mz: 1, st: 0 });
  P.spStamp = qxT(11, -28, 42, { adv: 1, ff: 19, ffy: 9, fb: -9, drop: 5, lean: 5, tip: 12, mz: 1, st: 0 });
  P.spStampB = qxT(11, -31, 40, { adv: 1, ff: 19, ffy: 10, fb: -8, fby: 2, drop: 1, lean: 2, tip: 0, mz: 1, st: 0 });
  P.spStampF = qxT(11, -28, 42, { adv: 1, ff: 18, ffy: 8, fb: -9, drop: 6, lean: 5, tip: 14, mz: 1, st: 0 });
  P.spPull = qxT(6, -38, 70, { adv: 1, ff: 9, fb: -9, drop: 4, lean: -2, tip: -4, mz: 1, st: 0.1 });
  P.spHeft = qxT(4, -26, -128, { adv: 1, ff: 10, fb: -9, drop: 7, lean: 4, tip: 12, st: 0.2 });          // (it drops onto his shoulder and his knees give)
  P.spShoulder = qxT(8, -28, -138, { adv: 1, ff: 8, fb: -8 });

  // ---- Hammer Throw (40 off): round him at arm's length; front (on them), toward you, behind, away from you
  P.snSet = qxT(8, -28, -138, { adv: 1, ff: 10, fb: -9 });
  P.snWind = qxT(-7, -26, 168, { adv: 1, ff: 9, ffy: 2, fb: -13, drop: 6, lean: -6, tip: -12, mz: 0, st: 0.1 });
  P.snAway = qxT(-2, -31, 110, { adv: 1, ff: 5, ffy: 4, fb: -8, drop: 4, lean: 1, tip: -2, mz: 0, pl: 0.4, st: 0.9 });
  P.snFront = qxT(12, -32, 8, { adv: 1, ff: 14, fb: -10, drop: 5, lean: 7, tip: 12, mz: 1, st: 0.1 });
  P.snCam = qxT(6, -27, 62, { adv: 1, ff: 9, fb: -4, fby: 4, drop: 2, lean: 0, tip: 2, mz: 1, pl: 0.4, st: 1 });
  P.snBack = qxT(-8, -30, 172, { adv: 1, ff: 9, ffy: 2, fb: -13, drop: 5, lean: -7, tip: -12, mz: 0, st: 0.1 });
  P.snAway2 = qxT(-2, -31, 110, { adv: 1, ff: 5, ffy: 4, fb: -9, drop: 3, lean: 0, tip: -4, mz: 0, pl: 0.4, st: 0.9 });
  P.snFront2 = qxT(13, -32, 6, { adv: 1, ff: 15, fb: -10, drop: 6, lean: 8, tip: 14, mz: 1, st: 0.1 });
  P.snCam2 = qxT(6, -27, 62, { adv: 1, ff: 10, fb: -4, fby: 4, drop: 2, lean: 1, tip: 4, mz: 1, pl: 0.4, st: 1 });
  P.snBack2 = qxT(-9, -29, 174, { adv: 1, ff: 8, ffy: 4, fb: -14, drop: 8, lean: -9, tip: -16, mz: 0, st: 0.1 });
  P.snLast = qxT(14, -31, 10, { adv: 1, ff: 18, fb: -11, drop: 8, lean: 10, tip: 16, mz: 1, st: 0.1 });
  P.snOver = qxT(16, -26, 36, { adv: 1, ff: 18, fb: -4, fby: 6, drop: 4, lean: 13, tip: 22, mz: 1, st: 0.1 });          // (the maul goes on and takes him with it, his back foot off the floor)
  P.snLastF = qxT(14, -28, 30, { adv: 1, ff: 15, fb: -10, drop: 7, lean: 8, tip: 16, mz: 1, st: 0.1 });
  // dizzy after: the maul let down, the head lolling
  P.snStagger = qxT(10, -30, 84, { adv: 1, ff: 5, fb: -11, drop: 3, lean: -2, tip: 22, mz: 1, st: 0 });

  // ---- Quarry Drive (at home): the rock set down at his feet (30 in front), addressed, waggled at, driven
  P.dDown = qxT(0, -30, -80, { ff: 9, fb: -8, drop: 8, lean: 8, tip: 18, lf: 1, lHx: 24, lHy: -6, mz: 1 });
  P.dSet = qxT(8, -30, 45, { ff: 9, fb: -9, drop: 4, lean: 4, tip: 12, mz: 1, pl: 0.76, st: 0, rock: 1 });
  P.dWag1 = qxT(7, -32, 38, { ff: 8, ffy: 3, fb: -9, drop: 3, lean: 2, tip: 8, mz: 1, pl: 0.74, st: 0, rock: 1 });
  // (v0.89.1, plan 43) the maul lifted to point down the line at the one it is for, his weight back
  P.dAim = qxT(6, -46, -6, { ff: 10, ffy: 2, fb: -11, drop: 1, lean: -6, tip: 2, mz: 1, pl: 0.8, st: 0.1, rock: 1 });
  P.dWag2 = qxT(9, -28, 53, { ff: 10, fb: -8, fby: 3, drop: 6, lean: 6, tip: 18, mz: 1, pl: 0.74, st: 0, rock: 1 });
  P.dBack = qxT(-4, -54, -118, { ff: 10, fb: -9, drop: 2, lean: -2, tip: 6, mz: 1, st: 0.3, rock: 1 });
  P.dPress = qxT(11, -28, 44, { ff: 12, fb: -8, drop: 6, lean: 7, tip: 16, mz: 1, pl: 0.76, st: 0, rock: 1 });          // (his hips go at the rock first)
  P.dWind = qxT(-7, -54, -136, { ff: 8, ffy: 4, fb: -11, drop: 6, lean: -7, tip: 2, mz: 1, st: 0.4, rock: 1 });          // (wound right round over his back leg)
  P.dHit = qxT(10, -28, 48, { ff: 11, fb: -9, drop: 4, lean: 4, tip: 12, mz: 1, pl: 0.8, st: 0 });
  P.dThru = qxT(12, -52, -60, { ff: 11, fb: -8, drop: 1, lean: -2, tip: -10, mz: 1, st: 0.3 });
  P.dThruF = qxT(8, -54, -96, { ff: 12, fb: -3, fby: 6, drop: 0, lean: 3, tip: -14, mz: 1, st: 0.3 });
  // watching it land, a hand over his eyes
  P.dWatch = qxT(8, -28, -138, { ff: 8, fb: -8, lean: -1, tip: -6, lf: 1, lHx: 6, lHy: -44 });
  P.dWatchS = qxT(8, -29, -136, { ff: 9, fb: -5, fby: 3, drop: -1, lean: 4, tip: -12, lf: 1, lHx: 9, lHy: -46 });          // (up on his toes to see it land)
  P.dWatch2 = qxT(8, -28, -138, { ff: 8, fb: -8, lean: 0, tip: -2, lf: 1, lHx: 6, lHy: -43 });

  // ---- Butt End (22 off): the stone behind him, the butt jabbed forward
  P.bSet = qxT(8, -26, 176, { adv: 1, ff: 9, fb: -8, lean: 2, bt: 8 });
  P.bCock = qxT(0, -28, 178, { adv: 1, ff: 9, fb: -9, drop: 2, lean: -3, tip: -4, bt: 8 });
  P.bJab = qxT(16, -28, 178, { adv: 1, ff: 13, fb: -8, drop: 2, lean: 7, tip: 8, bt: 14 });
  P.bJabF = qxT(14, -28, 178, { adv: 1, ff: 13, fb: -8, drop: 3, lean: 6, tip: 8, bt: 12 });

  P.down = qxT(10, -26, 80, { ff: 8, fb: -5, drop: 11, lean: 4, tip: 20, mz: 1, st: 0 });
  return P;
})();

ART.quarryox = {
  rest: 'idle', facing: 'left', poses: QX_POSES, mass: 2.2, stride: 18, stepSfx: 'qxStep', stepShake: 1,
  hitY: 36, hitX: 7, front: 6, tall: 70, face: { x: -4, y: -62 },
  shoulder: p => { const G = qxRig(p); return { x: G.head.x, y: G.head.y }; },
  hurt: (h, p) => ({ lean: p.lean - 2, tip: p.tip - 8, drop: p.drop + 1, pa: p.pa - 6 }),
  // Standing by: the maul on his shoulder, breathing slow. Now and then he rolls his thick neck; once in a while he
  // hitches the maul higher and settles it with a shrug.
  idle(p, t, id, c) {
    castBreath(p, t, id);
    const T = (t + id * 3.1) % 10.4;
    if (T > 2.5 && T < 4.5) { const k = castBump(T, 2.5, 4.5, 0.5, 0.5); p.tip += 12 * Math.sin((T - 2.5) * 3.1) * k; }
    else if (T > 7 && T < 8.4) { const k = castBump(T, 7, 8.4, 0.25, 0.5); p.rHy -= 4 * k; p.pa -= 8 * k; p.drop -= k; }
    if (c && c.aimed) { p.tip -= 4; }
  },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#d49e80', '#6a3e2c', '#262630'] }); },
  draw(p, st, o = {}) {
    const ch = castRamps(QX), R = QX.R, G = qxRig(p);
    prBegin(-100, Math.min(-150, G.head.y - QX_R - 6), Math.max(100, G.head.x + QX_R + 6), 16);
    if (p.mz < 0.5) qxMaul(G, p, R);
    castArm(G.sL, G.elL, G.handL, R.skinF, R.skinF, 2.6);
    for (const L of [G.back, G.front]) castLeg(L, R.leather, R.boot, { r: 2.6 });
    qxTorso(G, ch);
    castHead(QX, G, QX.head, ch, p.tip);
    if (p.mz >= 0.5) qxMaul(G, p, R);
    if (p.rock > 0.5) { prPart(); prEll({ x: 30, y: -3 }, 3.4, 2.6, R.stone, 0.7); }
    castArm(G.sR, G.elR, G.hand, R.skin, R.skin, 2.9);
    sprKeep(st, true, o.tint, '#ffe0c0');
  },
};
smoothArt(ART.quarryox, { hold: { lean: 0.5, drop: 0.5, tip: 2 } });

// ---------------------------------------------------------------- effects
const qxPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// The driven rock: a lump tumbling along a low arc to them
FX_KINDS.qxRock = (q, e, u) => {
  const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u) - Math.sin(u * Math.PI) * e.h, a = u * 14;
  const T = ['#9a968c', '#62605e', '#3a3a40', '#1c1c20'];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const rx = dx * Math.cos(a) - dy * Math.sin(a), ry = dx * Math.sin(a) + dy * Math.cos(a);
    if (rx * rx / 10 + ry * ry / 6 > 1) continue;
    qxPx(q, x + dx, y + dy, T[clamp(Math.round(1 + (rx + ry) * 0.35), 0, 3)]);
  }
  // a short streak behind it
  for (let i = 1; i < 6; i++) if (u - i * 0.03 > 0) qxPx(q, lerp(e.x0, e.x1, u - i * 0.03), lerp(e.y0, e.y1, u - i * 0.03) - Math.sin((u - i * 0.03) * Math.PI) * e.h, i < 3 ? '#d8c8a8' : '#6e6c66');
};
// A slab of floor heaving up under them: a tilted block rising out of a crack, then dropping back
FX_KINDS.qxHeave = (q, e, u) => {
  const rise = u < 0.25 ? easeOut(u / 0.25) : u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4, h = 10 * rise, w = 14;
  for (let x = -w; x <= w; x++) {
    const top = e.y - h - x * 0.25 * rise;
    for (let y = Math.floor(top); y <= e.y; y++) qxPx(q, e.x + x, y, y === Math.floor(top) ? '#9a968c' : x === -w || x === w ? '#1c1c20' : (x + y) % 5 ? '#46464a' : '#3a3a40');
  }
};

function qxStageAt(av, pose, f, x, y) {
  const G = qxRig(Object.assign({}, QX_POSES[pose])), pt = f(G);
  return { x: x - pt.x, y: (y == null ? av.y : y) + pt.y };
}

ART.quarryox.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), strike = V.strikeAt(a), at = a.move.ranged ? { x: a.actor.x, y: a.actor.y } : strike, id = a.id;
  const thud = (x, T, n, amp) => { for (const dd of [-1, 1]) Fx.dust({ x: x + dd * 10, y: at.y, dir: dd, n, t0: T }); if (amp) V.shake = { t0: T, amp }; };
  const chips = (c, T, n, seed) => Fx.kind('sqGrit', { x: c.x, y: c.y, n, dir, t0: T, life: 0.6, seed });
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    if (id === 'qxSplit' && b.def.split === 1 && due('s1', L)) {
      const c = qxStageAt(av, 'spSlam', G => G.head, at.x, at.y);
      Fx.kind('sqCrack', { x: c.x, y: at.y, t0: L, life: 1.8, seed: 51 }); chips({ x: c.x, y: at.y }, L, 16, 53);
      Fx.ring({ x: c.x, y: at.y + 1, r0: 6, r1: 50, ry: 0.28, t0: L, life: 0.4, tones: QX_TONE.slice(0, 3) }); thud(c.x, L, 8, 6); Sfx.play('qxSlam', L - t);
    }
    if (id === 'qxSplit' && b.def.split === 2) {
      if (due('s2', L - 0.06)) { Fx.kind('qxHeave', { x: tv.x, y: tv.y + 2, t0: L - 0.06, life: 0.9 }); chips({ x: tv.x, y: tv.y }, L, 12, 57); V.shake = { t0: L, amp: 4 }; }
      if (due('s2r', L - 0.2)) Sfx.play('qxRumble', L - 0.2 - t);
    }
    if (id === 'qxSpin' && due('sn' + i, L)) {
      const c = { x: tv.x + dir * 4, y: tv.y - 20 };
      Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.3, n: b.def.big ? 8 : 5, speed: 80, t0: L, tones: QX_TONE });
      chips(c, L, b.def.big ? 12 : 6, 60 + i); V.shake = { t0: L, amp: b.def.big ? 5 : 3 }; Sfx.play('sqStone', L - t);
    }
    if (id === 'qxDrive') {
      const T0 = L - 0.44;
      if (due('dv', T0)) {
        const c = qxStageAt(av, 'dHit', () => ({ x: 30, y: -3 }), a.actor.x, a.actor.y);
        Fx.kind('qxRock', { x0: c.x, y0: c.y, x1: tv.x + dir * 2, y1: tv.y - 20, h: 26, t0: T0, life: 0.44 });
        chips({ x: c.x, y: a.actor.y }, T0, 8, 71); Sfx.play('qxCrack', T0 - t);
      }
      if (due('dl', L)) { const c = { x: tv.x, y: tv.y - 20 }; chips(c, L, 14, 73); Fx.ring({ x: c.x, y: c.y, r0: 3, r1: 18, ry: 0.9, t0: L, life: 0.22, tones: QX_TONE.slice(0, 3) }); V.shake = { t0: L, amp: 3 }; Sfx.play('sqStone', L - t); }
    }
    if (id === 'qxButt' && due('bj', L)) { Fx.ring({ x: tv.x + dir * 3, y: tv.y - 22, r0: 2, r1: 12, ry: 0.9, t0: L, life: 0.16, tones: QX_TONE.slice(0, 3) }); V.shake = { t0: L, amp: 2 }; }
  });
  if (id === 'qxSpin') for (const [k, T] of [['w1', 1.6], ['w2', 2.14], ['w3', 2.66]]) if (due(k, a.t0 + T)) Sfx.play('sqWhoosh', a.t0 + T - t);
};

if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  qxStep(S, t) { S.thump(t, { f0: 90, f1: 50, dur: 0.1, gain: 0.1 }); S.burst(t, { dur: 0.08, f: 500, f1: 200, type: 'lowpass', gain: 0.07 }); },
  qxHeave(S, t) { S.swish(t, { dur: 0.5, f0: 180, fp: 600, f1: 500, q: 0.9, gain: 0.12, peak: 0.85 }); S.tone(t + 0.1, 0.3, { type: 'triangle', f0: 110, f1: 80, gain: 0.05, attack: 0.1 }); },
  qxSlam(S, t) { S.burst(t, { dur: 0.36, f: 1000, f1: 140, type: 'lowpass', gain: 0.26 }); S.thump(t, { f0: 80, f1: 34, dur: 0.38, gain: 0.36 }); S.debris(t + 0.04, 8, 0.45, 900, 2600, 0.04); },
  qxStamp(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.12, gain: 0.16 }); },
  qxRumble(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 200, f1: 90, q: 1, gain: 0.14 }); S.thump(t + 0.2, { f0: 70, f1: 36, dur: 0.3, gain: 0.3 }); S.debris(t + 0.22, 6, 0.4, 900, 2400, 0.035); },
  qxSwing(S, t) { S.swish(t, { dur: 0.3, f0: 180, fp: 600, f1: 380, q: 0.9, gain: 0.1, peak: 0.7 }); },
  qxDrive(S, t) { S.swish(t, { dur: 0.4, f0: 200, fp: 700, f1: 450, q: 0.9, gain: 0.1, peak: 0.8 }); },
  // stone on stone, the drive's crack, and the rock's whistle as it goes
  qxCrack(S, t) { S.burst(t, { dur: 0.03, f: 3200, f1: 1600, q: 3, gain: 0.2 }); S.thump(t, { f0: 200, f1: 100, dur: 0.06, gain: 0.12 }); S.tone(t + 0.04, 0.36, { type: 'sine', f0: 1400, f1: 700, gain: 0.025, attack: 0.04 }); },
  qxJab(S, t) { S.swish(t, { dur: 0.14, f0: 300, fp: 900, f1: 600, q: 1, gain: 0.08, peak: 0.6 }); },
});
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.quarryox = { slant: 0, line: '#140c08', drop: '#3a2416', fill: ['#ffffff', '#f4e4d0', '#d8b898', '#8a6a4a', '#3a2416'] };

// ---------------------------------------------------------------- (plan 30) how he comes on, and how he falls
// He comes on at work: he walks in from off the right with the maul on his shoulder, swings it down and sets it on its
// head in front of him with a thunk, leans on it a breath with both hands like a man at the end of a shift, then
// heaves it back up onto his shoulder. He falls the same way, only he doesn't get up: he plants the maul, leans on it,
// his hands slide down the pole as his knees go, and he sits, head bowed; the maul stays standing where he set it.
Object.assign(QX_POSES, {
  lfWalk: qxT(8, -29, -136, { go: 1, run: 1, lean: 1 }),
  lfSwing: qxT(10, -44, -30, { ff: 9, fb: -8, drop: 1, lean: -1, tip: -6, mz: 1, st: 0.2 }),
  lfSet: qxT(13, -34, 82, { ff: 11, fb: -8, drop: 4, lean: 4, tip: 12, mz: 1, st: 0 }),
  lfLean: qxT(15, -38, 86, { ff: 9, fb: -8, drop: 3, lean: 5, tip: 4, mz: 1, st: 0, lf: 1, lHx: 15, lHy: -41 }),
  lfHeft: qxT(6, -50, -60, { ff: 9, fb: -8, drop: 1, lean: -2, tip: -8, mz: 1, st: 0.3 }),
  lfHeft2: qxT(4, -48, -110, { ff: 8, fb: -7, drop: 2, lean: -1, tip: -4, mz: 0, st: 0.3 }),
  lfPlantF: qxT(14, -38, 88, { ff: 6, fb: -10, drop: 3, lean: 5, tip: 18, mz: 1, st: 0, lf: 1, lHx: 13, lHy: -41 }),
  lfSlide: qxT(14, -38, 88, { ff: 10, fb: -4, drop: 12, lean: 6, tip: 24, mz: 1, st: 0, lf: 1, lHx: 12, lHy: -36 }),
  lfSat: qxT(14, -40, 88, { ff: 17, fb: 12, drop: 22, lean: 2, tip: 28, mz: 1, st: 0, lf: 1, lHx: 16, lHy: -24 }),
  lfBowed: qxT(14, -39, 88, { ff: 17, fb: 12, drop: 22, lean: 3, tip: 34, mz: 1, st: 0, lf: 1, lHx: 17, lHy: -23 }),
});
ARRIVE.quarryox = {
  len: 1.85,
  keys: [[0, 'lfWalk', 0], [0.86, 'lfWalk', 0], [1.0, 'lfSwing', 0.16], [1.12, 'lfSet', 0.12, 'in'], [1.36, 'lfLean', 0.2], [1.5, 'lfLean', 0], [1.66, 'lfHeft', 0.16], [1.85, 'idle', 0.2, 'in']],
  at(v, s, p) { p.go *= 1 - LIFE.k(s, 0.84, 0.14); return { dx: s < 0.88 ? lerp(LIFE.edge(v, 60), 6, LIFE.k(s, 0, 0.88)) : 6 * (1 - LIFE.eo(s, 0.88, 0.16)) }; },
  cues: [[1.12, (V, v, t) => { Sfx.play('qxStamp'); Fx.dust({ x: v.u.x - 19, y: v.u.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: v.u.x - 19, y: v.u.y, dir: -1, n: 4, t0: t }); LIFE.shake(V, t, 1.5, 0.2); }],
    [1.66, () => Sfx.play('qxHeave')], [1.84, (V, v, t) => Sfx.play('qxStep')]],
};
// While he sinks, the maul stands where he set it: his hand slides down a pole that stays put (its angle, how much of
// it shows below the hand and how much sticks up above it, worked out from where the pose puts the hand)
function qxStanding(p, k) {
  if (k <= 0) return;
  // the pole stands straight up at x 18, its stone on the floor, its butt at y -43; his near hand rides on it
  const X = 18, Sy = -QX_R * 0.4, topY = -43, lx = Math.round(p.lean) * 0.6, dr = Math.round(p.drop);
  const hy = Math.min(Sy - 8, p.rHy + dr), hx = X;
  p.rHx = lerp(p.rHx, hx - lx, k); p.rHy = lerp(p.rHy, hy - dr, k);
  p.pa = lerp(p.pa, 90, k); p.pl = lerp(p.pl, (Sy - hy) / QX_POLE, k); p.bt = lerp(p.bt, hy - topY, k);
}
FALL.quarryox = {
  len: 1.7, lie: 0.7,
  keys: [[0, 'lfSwing', 0], [0.12, 'lfSwing', 0.12], [0.24, 'lfPlantF', 0.12, 'in'], [0.4, 'lfPlantF', 0], [0.78, 'lfSlide', 0.38, 'in'], [1.08, 'lfSat', 0.3, 'in'], [1.7, 'lfBowed', 0.5]],
  at(v, s, p) { qxStanding(p, LIFE.k(s, 0.2, 0.06)); },
  cues: [[0.2, (V, v, t) => { Sfx.play('qxStamp'); Fx.dust({ x: v.u.x - 18, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [0.5, () => Sfx.play('qxHeave')], [1.08, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.u.x + 2, y: v.u.y, dir: -1, n: 5, t0: t }); Fx.dust({ x: v.u.x - 6, y: v.u.y, dir: 1, n: 4, t0: t }); LIFE.shake(V, t, 1.5, 0.2); }]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Quarry Ox's renewal
// He splits stone for a living: his effects are clean breaks and weight. The maul leaves the ribbon of its real swing;
// what it hits comes apart in big square-cut blocks along a straight line; the Splitter runs one straight seam across
// the floor and stands a spire of it up under them; the drive is a struck rock that bursts; the butt end goes through
// in three hard lines. Chalk white and oak, no fire in it. His old effects stay under these.
{
  const X = A1FX, CH = ['#ffffff', '#ffe8c8', '#d8c8a8', '#8a8070', '#3a3630'], BL = ['#16161a', '#46464a', '#85827a', '#e6dcc6'], DUST = ['#e4dac6', '#b4aa96', '#7a7264'];
  // the weight going up: chalk sifting down off the maul, and a glint walking round its rim at the top
  FX_KINDS.a1qxSift = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), a = dt - h(1) * e.life * 0.6; if (a < 0) continue; const y = e.y + 5 + 150 * a * a * (0.4 + h(2)) + 14 * a; if (y > e.fy) continue; const x = e.x + (h(3) - 0.5) * e.r * 1.6; q.globalAlpha = 0.8 * (1 - a / e.life * 0.6); q.fillStyle = i % 3 ? DUST[1] : DUST[0]; q.fillRect(Math.round(x + Math.sin(a * 9 + i) * 1.5), Math.round(y), 1, i % 4 ? 1 : 2); q.globalAlpha = 1; }          // (grains, not streaks)
    const g = clamp((u - 0.45) / 0.4, 0, 1); if (g > 0 && g < 1) { const an = (-200 + 170 * g) * D2R, x = e.x + Math.cos(an) * e.r, y = e.y + Math.sin(an) * e.r, s = 9 * Math.sin(Math.PI * g); for (const k of [0, 90, 180, 270]) X.shard(q, x, y, k, s, 3, [null, CH[1], CH[0], CH[0]]); }
  };
  // a clean break: four big wedges of light from the point, then square blocks carried off the way the maul was going
  FX_KINDS.a1qxBreak = (q, e, u, dt) => {
    const k = clamp((u - 0.08) / 0.24, 0, 1);
    if (k < 1) for (const [an, L] of [[0, 1.5], [180, 0.8], [-58, 1], [58, 1], [-122, 0.6], [122, 0.6]]) X.shard(q, e.x, e.y, e.dir > 0 ? an : 180 - an, e.r * L * (1 - k) * Math.min(1, u * 9), e.r * 0.42, [null, u < 0.15 ? CH[1] : CH[3], u < 0.15 ? CH[0] : CH[2], CH[0]]);
    X.debris(q, { x: e.x, y: e.y, n: e.big ? 13 : 7, sp: e.big ? 170 : 120, up: 100, dir: e.dir, fy: e.fy, size: e.big ? 7 : 5.5, seed: e.seed, lie: 0.7 }, dt, BL);
    for (let i = 0; i < (e.big ? 9 : 5); i++) { const h = j => hash2(i, j, e.seed + 9); X.puff(q, e.x + e.dir * easeOut(u) * (8 + 34 * h(1)), e.y + (h(2) - 0.5) * 22, 4 + 5 * h(3), clamp((u - 0.06) / 0.34, 0, 1), DUST, e.seed + i); }
  };
  // the seam: one straight split run from x0 to x1, opened and white for a moment, square edges lifted along it
  FX_KINDS.a1qxSeam = (q, e, u, dt) => {
    const n = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0) || 1, go = clamp(dt / e.run, 0, 1), gone = clamp((u - 0.7) / 0.3, 0, 1);
    for (let i = 0; i < n * go; i++) { if (hash2(i >> 1, 1, e.seed) < gone) continue; const y = e.y + ((hash2(i >> 3, 2, e.seed) * 3) | 0) - 1, w = 1 + 3 * Math.sin(Math.PI * Math.min(1, (i + 4) / n)), hot = dt - i / n * e.run;
      q.fillStyle = '#08080a'; q.fillRect(Math.round(e.x0 + d * i), y - (w >> 1), 1, Math.ceil(w) + 1); q.fillStyle = hot < 0.12 ? CH[0] : hot < 0.3 ? CH[2] : BL[2]; q.fillRect(Math.round(e.x0 + d * i), y - (w >> 1) - 1, 1, 1); }
    X.cracks(q, { x: e.x0, y: e.y, n: 6, r: e.r, seed: e.seed, straight: 0.8, hot: 0.4 }, u, dt, [CH[0], CH[2], BL[2]]);
  };
  FX_FLOOR.add('a1qxSeam');
  // blocks of floor stood up: the maul's (low and wide) or the spire from below (tall, one great block and its shoulders)
  FX_KINDS.a1qxBlocks = (q, e, u, dt) => {
    const rise = dt < 0.07 ? easeOut(dt / 0.07) : dt < 0.34 ? 1 : 1 - easeIn((dt - 0.34) / 0.36);
    if (!e.back) X.bank(q, { x: e.x, y: e.y, n: 18, w: e.r * 2.3, r: 7, rise: 8, seed: e.seed + 4 }, u, DUST);
    const B = (x, w, h, tip, z) => { if (h < 2) return; const y = e.y + z; X.poly(q, [[x - w - 1, y + 1], [x - w + tip - 1, y - h - 1], [x + w * 0.4 + tip, y - h - w * 0.5 - 1], [x + w + tip + 1, y - h * 0.82 - 1], [x + w + 1, y + 1]], BL[0]);
      X.poly(q, [[x - w, y], [x - w + tip, y - h], [x + w * 0.3 + tip, y - h * 0.95], [x + w * 0.3, y]], BL[2]); X.poly(q, [[x + w * 0.3, y], [x + w * 0.3 + tip, y - h * 0.95], [x + w + tip, y - h * 0.82], [x + w, y]], BL[1]);
      X.poly(q, [[x - w + tip, y - h], [x + w * 0.4 + tip, y - h - w * 0.5], [x + w + tip, y - h * 0.82], [x + w * 0.3 + tip, y - h * 0.94]], dt < 0.12 ? CH[0] : BL[3]); };
    if (e.back) { B(e.x - e.r * 0.8, 5, e.r * 0.7 * rise, -6 * rise, -2); B(e.x + e.r * 0.8, 6, e.r * 0.85 * rise, 7 * rise, -2); B(e.x, 10, e.r * 1.6 * rise, e.dir * 5 * rise, 0); return; }
    if (e.tall) { B(e.x - e.r * 0.45, 5, e.r * 0.5 * rise, -5 * rise, 2); B(e.x + e.r * 0.45, 5, e.r * 0.45 * rise, 4 * rise, 2); }
    else for (let i = 0; i < 6; i++) { const f = i / 5 - 0.5, h = hash2(i, 1, e.seed); B(e.x + f * e.r * 2.2, 5 + 2 * h, e.r * (0.45 + 0.4 * h) * (1.1 - Math.abs(f)) * rise, f * 26 * rise, (i % 2) * 2); }
    X.debris(q, { x: e.x, y: e.y - 8, n: 14, sp: 120, up: e.tall ? 220 : 150, w: e.r, fy: e.y + 2, size: 6, seed: e.seed + 1, lie: 0.9 }, dt, BL);
  };
  FX_KINDS.a1qxSpire = (q, e, u, dt) => FX_KINDS.a1qxBlocks(q, e, u, dt);          // (its tall blocks stand behind him, 2026-12-12: they hid him)
  FX_FLOOR.add('a1qxSpire');
  // the struck rock's flight: a cone of air behind it, white at the rock, left hanging along the arc
  FX_KINDS.a1qxFlight = (q, e, u) => {
    const at = s => [lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s) - Math.sin(s * Math.PI) * e.h], h = Math.min(1, u / 0.6), t0 = clamp((u - 0.1) * 1.2, 0, 1);
    const n = Math.ceil(Math.abs(e.x1 - e.x0)); for (let i = 0; i < n; i++) { const s = i / n; if (s > h || s < t0) continue; const p = at(s), w = 9 * (s - t0) / Math.max(0.1, h - t0); const k = h - s; for (const o of [-1, -0.45, 0, 0.5, 1]) if (hash2(i >> 3, o * 9, e.seed) < 0.95 - k * 1.1) X.px(q, p[0], p[1] + o * w / 2, o === 0 || k < 0.06 ? CH[0] : Math.abs(o) < 1 ? CH[2] : DUST[2], 0.75); }
  };
  // the butt end: three hard lines driven through the point, and flat rings of shoved air strung along them
  FX_KINDS.a1qxDrive = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 3)), k = clamp((u - 0.35) / 0.65, 0, 1), f = e.dir > 0 ? 0 : 180;
    for (const [o, L, w] of [[0, 62, 7], [-7, 38, 4], [7, 38, 4]]) X.shard(q, e.x - e.dir * (26 - 30 * go) + e.dir * k * 20, e.y + o, f, L * go * (1 - k), w * (1 - k * 0.6), [null, CH[2], CH[1], CH[0]]);
    for (let i = 0; i < 2; i++) { const s = clamp(u * 1.5 - i * 0.2, 0, 1); if (s > 0) X.band(q, e.x + e.dir * (4 + i * 14 + s * 10), e.y, 8 + 10 * easeOut(s), 3.5, 0, 360, 1, 1, [CH[0], CH[2], CH[3]], clamp((s - 0.3) / 0.7, 0, 1), e.seed + i, 0.75); }
  };

  const ax0 = ART.quarryox.actFx;
  ART.quarryox.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [255, 236, 200], sd = 400 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.32, t0: T }); } };
    const head = p => { const R = qxRig(p); return { x: dir * R.head.x, y: R.head.y }; };
    if (id === 'qxSpin' || id === 'qxSplit' || id === 'qxDrive') X.trail(V, a, t, { pt: p => (p.mz >= 0.5 || p.mz == null ? head(p) : null), len: id === 'qxSpin' ? 0.16 : 0.14, pre: id === 'qxDrive' ? 0.6 : 0.2, w: 17, T: [CH[0], CH[2], '#7a7264'], min: 34 });
    const sift = (k, T, life) => { if (due('43' + k, T)) { const h = head(av.p || ART.quarryox.poses.idle); Fx.kind('a1qxSift', { x: av.x + h.x, y: av.y + h.y, r: 13, n: 22, fy: a.actor.y, t0: T, life, seed: sd }); X.glow(V, { x: av.x + h.x, y: av.y + h.y, r: 44, col: G, a: 0.2, t0: T, life, grow: true }); } };
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'qxSplit' && !i) {
        sift('s', L - 0.46, 0.36); const x = qxStageAt(av, 'spSlam', R => R.head, st.x, st.y).x;
        put('k', L, 'a1qxBlocks', { x, y: c.fy + 1, r: 22, life: 1.1 }, 80); put('m', L, 'a1qxSeam', { x: x, x0: x - dir * 6, x1: c.fx + dir * 34, y: c.fy + 2, r: 34, run: 0.16, life: 2.8 });
      }
      if (id === 'qxSplit' && i) { put('u', L - 0.05, 'a1qxBlocks', { x: c.fx, y: c.fy + 3, r: 27, tall: true, life: 1.2 }, 76); put('v', L - 0.05, 'a1qxSpire', { x: c.fx, y: c.fy + 1, r: 29, back: true, life: 1.2 }); }
      if (id === 'qxSpin') { put('h' + i, L, 'a1qxBreak', { x: c.x, y: c.y, r: b.def.big ? 30 : 21, big: !!b.def.big, fy: c.fy + 2, life: b.def.big ? 1.1 : 0.9 }, b.def.big ? 70 : 46); }
      if (id === 'qxDrive') {
        const T0 = L - 0.44, p = qxStageAt(av, 'dHit', () => ({ x: 30, y: -3 }), a.actor.x, a.actor.y);
        put('t', T0, 'a1qxBreak', { x: p.x, y: p.y - 3, r: 17, fy: a.actor.y + 2, life: 0.7 }, 44); put('f', T0, 'a1qxFlight', { x0: p.x, y0: p.y, x1: c.fx + dir * 2, y1: c.y, h: 26, x: p.x, y: p.y, life: 0.73 });
        put('l', L, 'a1qxBreak', { x: c.x, y: c.y, r: 28, big: true, fy: c.fy + 2, life: 1.1 }, 64);
      }
      if (id === 'qxButt') { put('j', L - 0.04, 'a1qxDrive', { x: c.x, y: c.y - 2, life: 0.36 }, 46); put('d', L, 'a1qxBreak', { x: c.x + dir * 6, y: c.y, r: 13, fy: c.fy + 2, life: 0.6 }); }
    });
  };
}
