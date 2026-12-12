'use strict';
// THE INK MASTER's body (plan 44, step 1): the optional boss of area 1 act 2's road, a travelling painter. Look A, "the
// Road Painter", picked by the user 2026-12-12 from tools/inkmaster-concept.js (the other two looks are kept there).
// Drawn the way Sable and the rival are (js/cast.js): head and jacket in pixel letters, limbs, brush, hat, scrolls and
// cords in code so she poses freely. Everything that hangs (the hat, the ties, the seal, the jacket's tail, the lock of
// hair over her brow) and the brush's own hair is simulated cloth, so it trails every move and settles late.
//
// Dark body, paper-cream lights, one accent: the vermilion seal block at her hip.
//   1-5 hair   a s S T skin   e eye   k ink on her cheek   c C d D jacket   w W cream   b B belt
//
// Facing the party (+x), every pose fl 1: the stage shows her mirrored. Extra channels:
//   gf    how much of the shaft is ahead of her hand (the whole shaft is IK_SHAFT long; it slides through her hand when
//         an end would go into the floor)          two / tk  the far hand on the shaft (0..1), and how far along it
//   crk   the brush let go into the crook of her near arm, standing on its own end (0..1), so that hand is free
//   thm   her far thumb up          stn  grinding ink: the stone in her near hand, the stick in the far one
//   lf    the far arm drawn in front of her          sx  her whole body shifted along the floor
//   face  0 open · 1 hurt · 2 one eye shut, measuring · 3 both shut · 4 looking down · 5 blowing a hair away
//   blw   the lock of hair blown up

const IK_INK = ['#07080f', '#11131f', '#20253a', '#4a5474'];
const IK = { hip: 15.8, sh: 11, thigh: 6.8, shin: 7, headUp: 28.4,
  pal: { 1: '#07080f', 2: '#141826', 3: '#252d44', 4: '#435070', 5: '#7886a6', a: '#5a3428', s: '#9a6446', S: '#d09a6e', T: '#ecc094', e: '#0a0608', k: '#141826',
    c: '#0a0e18', C: '#161d2e', d: '#25304a', D: '#3e4e70', w: '#a89a80', W: '#ece2ca', b: '#38201a', B: '#5c382a' },
  ramps: {
    ink: IK_INK, skin: ['#5a3428', '#9a6446', '#c88c62', '#e8b888'],
    coat: ['#0a0e18', '#161d2e', '#25304a', '#3e4e70'], coatF: ['#070a12', '#0f1522', '#1a2338', '#2b3854'],
    leg: ['#12131a', '#23252f', '#383b48', '#565a6a'], legF: ['#0b0c11', '#181a22', '#282a35', '#3c404e'],
    paper: ['#6e6250', '#a89a80', '#d2c6aa', '#f0e8d2'], paperF: ['#4e4638', '#7c705c', '#a0947a', '#c4b89c'],
    straw: ['#4a3414', '#86622a', '#b88e44', '#e2bf74'], wood: ['#1c0e0a', '#38201a', '#5c382a', '#86583e'],
    hair: ['#141826', '#252d44', '#435070', '#7886a6'], verm: ['#4a0806', '#9a180e', '#d8301c', '#ff8a60'],
    seal: ['#5a0c08', '#a81c10', '#e03c20', '#ff8058'], jar: ['#1c1014', '#4a2a26', '#7a463a', '#b87e60'], stone: ['#2a2e3c', '#4c5366', '#7a849c', '#b8c4dc'],
  } };
const IK_PAD = rows => rows.map(r => (r + '................').slice(0, 16));
IK.head = (function () {
  const open = IK_PAD([
    '...1...11.......',
    '..121.1231.1....',
    '...1212343121...',
    '....12344321....',
    '.....1wWw1......',
    '...111333311....',
    '..1233444332....',
    '.123344554333...',
    '.1234455444431..',
    '123443S43SS4331.',
    '12343SSS3SSS31..',
    '1233sSeSSSSeS1..',
    '.123sSeSSSSeS...',
    '.12.asTSSSTkk...',
    '..1..asSSSSk....',
    '......aasa......']);
  const w = o => open.map((r, j) => o[j] || r);
  return [open,
    w({ 11: '1233sSeSSSSeS1..', 12: '.123sSSeSSeSS...', 14: '..1..asSeeSk....' }),          // hurt: screwed shut, mouth open
    w({ 10: '12343SSS3sss31..', 11: '1233sSeSSSSSS1..', 12: '.123sSeSSSeeS...' }),          // measuring: one eye shut
    w({ 11: '1233sSSSSSSSS1..', 12: '.123seeSSSeeS...' }),          // both shut
    w({ 11: '1233ssSsSSssS1..', 12: '.123sSeSSSSeS...' }),          // looking down
    w({ 11: '1233sSSSSSSSS1..', 12: '.123seeSSSeeS...', 14: '..1..asSSeSk....' })];          // blowing
})();
IK.torso = IK_PAD([
  '......aSSa......',
  '....cCWSTWDc....',
  '...cCdDWWdDDc...',
  '..cCdDWddWDDdc..',
  '..cCdWDddDWDdc..',
  '..cCWDDcdDDWdc..',
  '...cWdDcdDDWc...',
  '...cCdDcdDDdc...',
  '...cCdDcdDdc....',
  '....cCdcDDdc....',
  '....cCdcDDc.....',
  '....bBBBBBBb....',
  '....wWwWwWwb....',
  '...cCdDcdDdc....',
  '...cCdDcdDDdc...',
  '..cCdDDccDDDdc..']);
const IK_SHAFT = 40, IK_HAIR = 18;          // the brush: its shaft and its hair, in art pixels

// ---------------------------------------------------------------- poses
const IK_POSES = (function () {
  const P = {};
  // standing by: the brush on its end beside her with her weight on it, the far hand on her hip
  P.idle = { ff: 6, fb: -5, lean: -1, tip: -4, rEx: -8, rEy: -21, rHx: -10, rHy: -25, wa: -88, gf: 18, lEx: 9, lEy: -21, lHx: 5, lHy: -16 };
  P.home = Object.assign({}, P.idle);
  // measuring: the far arm straight out, thumb up, one eye shut (her pose when the party falls, too)
  P.measure = Object.assign({}, P.idle, { lEx: 8, lEy: -26, lHx: 16, lHy: -31, thm: 1, lf: 1, tip: 2, face: 2 });
  // aimed at: the brush brought up level under her eye in both hands, sighting along it at whoever it is
  P.sight = { ff: 8, fb: -8, drop: 3, lean: 3, tip: 4, rEx: -7, rEy: -22, rHx: -1, rHy: -27, wa: -3, gf: 24, two: 1, tk: 13, lf: 1, lEx: 6, lEy: -22, lHx: 11, lHy: -27, face: 2 };
  P.ready = { ff: 8, fb: -7, drop: 3, lean: 2, tip: 2, rEx: -6, rEy: -20, rHx: -1, rHy: -19, wa: -34, gf: 16, two: 1, tk: 11, lf: 1, lEx: 7, lEy: -19, lHx: 9, lHy: -25 };
  // an out-of-time cut caught on the shaft, held upright before her in both hands
  P.parry = { ff: 7, fb: -8, drop: 3, lean: -3, tip: 2, rEx: 0, rEy: -17, rHx: 8, rHy: -16, wa: -82, gf: 22, two: 1, tk: 12, lf: 1, lEx: 7, lEy: -24, lHx: 10, lHy: -29 };
  // struck: thrown back on her heels, the brush knocked over behind her
  P.hurt = { ff: 4, fb: -7, drop: 2, lean: -5, tip: -14, rEx: -8, rEy: -19, rHx: -11, rHy: -22, wa: -116, gf: 17, lEx: 8, lEy: -22, lHx: 13, lHy: -24, face: 1 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, { fl: 1, face: 0, gf: 18, two: 0, tk: 10, crk: 0, thm: 0, stn: 0, lf: 0, sx: 0, blw: 0, vm: 0, gone: 0, pot: 0, scr: 0, sr2: 0, rd: 0, wk: 0 }, P[n]);
  return P;
})();
const ikPoseAdd = (n, o) => { IK_POSES[n] = Object.assign({}, IK_POSES.idle, { lEx: 9, lEy: -21, lHx: 5, lHy: -16 }, o); };

// ---------------------------------------------------------------- her rig
// where her brush is held, and how much of it is ahead of that and behind it: an end that would go into the floor
// pushes the shaft back through her hand
function ikRig(p) {
  const G = castRig(IK, p), sx = p.sx || 0;
  for (const k of ['sR', 'sL', 'elR', 'hand', 'elL', 'handL']) G[k].x += sx;
  for (const L of [G.front, G.back]) for (const k of ['H', 'K', 'F']) L[k].x += sx;
  G.headX += sx; G.sx = sx;
  const k = p.crk || 0, rest = { x: -11 + sx, y: -25 };
  const H = G.grip = { x: lerp(G.hand.x, rest.x, k), y: lerp(G.hand.y, rest.y, k) };
  const s = Math.sin(p.wa * D2R), low = 60 * (p.rd || 0); let f = p.gf;          // (rd: she stands on something, and the floor is further down)
  if (s < -0.05) f = Math.max(f, IK_SHAFT - (-1 - H.y) / -s);          // (the near end on the floor)
  if (s > 0.05) f = Math.min(f, (-1.5 + low - H.y) / s - IK_HAIR * 0.8);          // (the hair's tip on the floor)
  G.f = f; G.b = IK_SHAFT - f;
  if (p.two > 0.02) {
    const q = castAt(H, p.wa)(Math.min(p.tk, f - 4)); G.handL = { x: lerp(G.handL.x, q.x, p.two), y: lerp(G.handL.y, q.y, p.two) };
    const e = bwElbow(G.sL, G.handL, 8, 8, -0.2); G.elL = { x: lerp(G.elL.x, e.x, p.two), y: lerp(G.elL.y, e.y, p.two) };
  }
  return G;
}
// a point of the 16-wide head map after the head's tip
function ikOnHead(G, tip, x, y) {
  const a = Math.round(tip / 8) * 8 * D2R, dx = x - 8, dy = y - 16;
  return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) };
}
const ikMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), ikOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
// her stage position for a point of her own art
const ikAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });
// the tip of the brush's hair (its bend taken in), in her art
function ikTip(p, bend = 0) { const G = ikRig(p); return castAt(G.grip, p.wa)(G.f + IK_HAIR, bend); }

// ---------------------------------------------------------------- the brush, the seal
// from the grip H at ang: a bamboo shaft, a horn collar, and a fat head of hair, cream at the root and soaked black to a
// point that bends (bend: how far the tip lags to the side; the cloth says)
function ikBrush(H, ang, R, f, b, bend, z = 1, red = false) {          // (z: how much of its length shows, turned flat overhead: Ink Rain)
  f *= z; b *= z;
  const at = castAt(H, ang), ink = red ? R.verm : R.ink;          // (red: dipped in the vermilion, from half health)
  prPart(); prCap(at(-b), at(f), 1.1, 1.2, R.wood);
  for (let k = -IK_SHAFT + 6; k < 0; k += 8) { prDot(at(f + k, -0.6), R.wood.h); prDot(at(f + k + 1, -0.6), R.wood.l); }          // (its joints, catching the light)
  prPart(); prCap(at(-b - 1), at(-b + 0.6), 1.4, 1.2, R.paper);
  const L = IK_HAIR * z, ux = Math.cos(ang * D2R), uy = Math.sin(ang * D2R), T = at(f + L), B0 = at(f);
  prPart();
  const [x0, y0, x1, y1] = prBox(Math.min(B0.x, T.x) - 14, Math.min(B0.y, T.y) - 14, Math.max(B0.x, T.x) + 14, Math.max(B0.y, T.y) + 14);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - B0.x, dy = y + 0.5 + PR.oy - B0.y, k = (dx * ux + dy * uy) / L, w0 = -uy * dx + ux * dy;
    if (k < 0 || k > 1) continue;
    const w = w0 - bend * Math.pow(k, 2.2), hw = k < 0.4 ? lerp(2, 5, Math.sin(k / 0.4 * Math.PI / 2)) : 5 * Math.pow(Math.max(0, 1 - (k - 0.4) / 0.6), 0.6);
    if (Math.abs(w) > hw + 0.15) continue;
    const i = y * PR.SW + x, s = Math.floor(w + 20), wet = 0.26 + 0.22 * hash2(s, 3, 5), lit = -w / hw;          // (each strand soaked to its own height)
    if (k < wet) prPut(i, R.paper, lit > 0.3 ? 3 : lit > -0.4 ? 2 : 1);
    else prPut(i, ink, lit > 0.45 && k < 0.8 && hash2(s, Math.floor(k * 5), 9) < 0.75 ? 3 : lit > 0.1 ? 2 : hash2(s, 1, 7) < 0.5 ? 1 : 0);
  }
  prPart(); prCap(at(f - 3), at(f + 0.6), 1.9, 2.3, R.ink); prLine(at(f - 0.4, -2), at(f - 0.4, 2), R.paper.l, true); prDot(at(f - 2, -0.8), R.ink.h);
}
// the seal: a little vermilion block with a pale carved face, at the end of its cord
function ikSeal(a, c, R) {
  prPart(); prNoRim(); prCap(a, c, 0.5, 0.5, R.paper);
  prPart(); prPoly([ikOff(c, -2, 0), ikOff(c, 2, 0), ikOff(c, 2, 5), ikOff(c, -2, 5)], R.seal, 0.3);
  prLine(ikOff(c, -2, 0), ikOff(c, 1.9, 0), R.seal.h, true); prLine(ikOff(c, -2, 1), ikOff(c, -2, 4), R.seal.l, true); prLine(ikOff(c, 1.5, 1), ikOff(c, 1.5, 4), R.seal.d, true);
  prLine(ikOff(c, -2, 4.2), ikOff(c, 1.9, 4.2), R.paper.l, true);
}

ART.inkmaster = {
  rest: 'idle', mirror: true, wonPose: 'measure', poses: IK_POSES,
  face: { x: 1, y: -33 }, hitY: 23, hitX: 5, tall: 52, mass: 1, stepSfx: 'ikStep',
  shoulder: p => ikRig(p).sR,
  edge(p) { const G = ikRig(p), at = castAt(G.grip, p.wa); return [at(G.f - 2), at(G.f + IK_HAIR)]; },
  draw(p, st, o = {}) {
    const ch = castRamps(IK), R = IK.R, G = ikRig(p), A = ART.inkmaster, CL = o.cloth || clothRest(A.cloth(p, 0));
    const sx = G.sR.x, sy = G.sR.y, B = CL.br, be = castAt(G.grip, p.wa)(G.f + IK_HAIR), ua = p.wa * D2R, e = B[B.length - 1];
    const bend = clamp(-Math.sin(ua) * (e.x - be.x) + Math.cos(ua) * (e.y - be.y), -9, 9);
    prBegin(-100, -125, 100, p.rd > 0 ? 48 : 16);
    const behind = Math.cos(ua) < -0.35 && !(p.two > 0.5), brush = () => ikBrush(G.grip, p.wa, R, G.f, G.b, bend, p.sp > 0.5 && p.spz ? Math.max(0.16, p.spz) : 1, p.vm > 0.5);
    // on her back: three scrolls tied slantwise, the straw hat hung over them by its cord, swinging
    for (const [i, u] of [[0, -4], [1, 0], [2, 4]]) if (i !== 1 || !(p.gone > 0.5)) {          // (gone: the one she has kicked open)
      const a = { x: sx - 12 + u * 0.4, y: sy + 11 + u * 0.9 }, b = { x: sx + 5 + u * 0.4, y: sy - 9 + u * 0.9 - (i === 1 ? 3 : 0) };
      prPart(); prCap(a, b, 2, 2, i === 1 ? R.paper : R.paperF); prPart(); prCap(a, ikMix(a, b, 0.05), 1.3, 1.3, R.wood); prPart(); prCap(ikMix(a, b, 0.97), b, 1.3, 1.1, i === 1 ? R.seal : R.wood);
    }
    { const H = CL.hat, q = H[H.length - 1], a = Math.atan2(q.y - H[0].y, q.x - H[0].x) / D2R - 90, u = castAt({ x: sx - 4, y: sy + 5 }, 104 + clamp(a - 12, -34, 34)), rim0 = u(-16), rim1 = u(14), top = u(-1, 7.5);
      prPart(); prPoly([rim0, u(-2.4, 7.4), u(0.4, 7.4), rim1, u(6, -1.4), u(-8, -1.4)], R.straw, 0.5);
      for (let i = -14; i <= 12; i += 2) prLine(top, u(i, 0), i % 4 === 1 || i % 4 === -3 ? R.straw.d : R.straw.l, true);
      for (const k of [0.45, 0.75]) prLine(ikMix(top, rim0, k), ikMix(top, rim1, k), R.straw.m, true);
      prLine(rim0, rim1, R.straw.h, true); prDot(top, R.straw.h); }
    if (behind) brush();
    // an arm: a short tied sleeve, bare to the elbow, then black with ink to the fingertips
    const arm = (s, el, h, far) => {
      prPart(); prCap(s, ikMix(s, el, 0.6), 2.4, 2.3, far ? R.coatF : R.coat); prPart(); prCap(ikMix(s, el, 0.6), el, 1.5, 1.4, R.skin);
      prPart(); prCap(el, h, 1.4, 1.3, R.ink); prDot(ikMix(el, h, 0.2), R.skin.m); prPart(); prEll(h, 1.7, 1.5, R.ink); prDot(ikOff(h, -0.6, -0.8), R.ink.h);
    };
    const farArm = () => {
      if (p.sl > 0.5) ikBlock(G.handL, p.sr, R);          // (the seal's block, in her hand: js/foes/inkmaster-fx.js)
      arm(G.sL, G.elL, G.handL, true); if (p.pot > 0.5) ikPot(G.handL, R);          // (her little pot of red)
      if (p.thm > 0.15) { prPart(); prCap(G.handL, ikOff(G.handL, 0.4, -3.6 * p.thm), 0.9, 0.7, R.ink); prDot(ikOff(G.handL, 0, -3.8 * p.thm), R.ink.h); }
    };
    if (!(p.lf > 0.5)) farArm();
    // baggy trousers, full at the knee and tied in with cream cord at the shin; bare ankles, straw sandals
    for (const [L, W, f] of [[G.back, R.legF, 1], [G.front, R.leg, 0]]) {
      const m = ikMix(L.K, L.F, 0.55);
      prPart(); prCap(L.F, m, 1.1, 1.2, R.skin); prPart(); prCap(ikOff(L.F, -1, 1), ikOff(L.F, 3, 1.2), 1, 0.9, R.straw); prDot(ikOff(L.F, 1, -0.4), R.straw.h);
      prPart(); prChain([L.H, L.K, m], [2.8, 3.6, 2], W); prStrokes(W, Math.PI / 2, { len: 8, wid: 1, seed: 5 + f, clump: 0.25 });
      prPart(); prCap(ikOff(m, -1.6, 0), ikOff(m, 1.6, 0), 0.7, 0.7, f ? R.paperF : R.paper);
    }
    // the jacket's short tail, swinging, then the body
    { const T = CL.tail, q = T[T.length - 1], x = G.sx, y = G.hipY;
      prPart(); prPoly([{ x: x + G.lean * 0.1 - 6, y: y - 1 }, { x: x + 5, y: y - 1 }, { x: x + 6, y: y + 4 }, { x: x - 2, y: y + 5 }, q, ikMix(T[1], q, 0.4)], R.coat, 0.5); }
    { const G2 = G.sx ? Object.assign({}, G, { lean: G.lean }) : G, rows = IK.torso, n = rows.length;
      rows.forEach((row, j) => { prPart(); prArt([row], ch, -8 + Math.round(G.sx + G2.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); }); }
    if (!(p.sl > 0.5)) { const q = CL.seal[CL.seal.length - 1]; ikSeal({ x: G.sx + 4, y: G.hipY - 1 }, { x: q.x, y: Math.min(q.y, -5.5) }, R); }          // (it rests on the floor when she sits)
    prPart(); prArtRot(IK.head[clamp(Math.round(p.face || 0), 0, 5)], ch, Math.round(G.headX), G.headY, Math.round(p.tip / 8) * 8, Math.round(G.headX) + 8, G.headY + 16);
    for (const c of [CL.tie1, CL.tie2]) { prPart(); prNoRim(); prChain(c, [0.7, 0.6, 0.6, 0.5, 0.5], R.paper); }          // (the topknot's cord)
    prPart(); prNoRim(); prChain(CL.lock, [0.8, 0.7, 0.6, 0.5, 0.5], R.hair); for (let i = 1; i < 5; i++) prDot(CL.lock[i], R.hair.h);          // (the lock that won't stay out of her face)
    if (!behind) brush();
    if (p.lf > 0.5) farArm();
    arm(G.sR, G.elR, G.hand, false);
    if (p.scr > 0.5) ikRolled(G.hand, p.sr2 || 0, R);          // (the scroll in her hand, js/foes/inkscroll.js)
    if (p.stn > 0.5) { // the ink stone flat on her near hand, a wet pool in it, the stick going round under the far one
      const s = ikOff(G.hand, 3, -1.4);
      prPart(); prPoly([ikOff(s, -5, -1), ikOff(s, 5, -1), ikOff(s, 4, 1.8), ikOff(s, -4, 1.8)], R.stone, 0.4); prLine(ikOff(s, -4, -1), ikOff(s, 3.5, -1), R.stone.h, true); prLine(ikOff(s, -2, -1), ikOff(s, 1, -1), R.ink.d, true);
      prPart(); prCap(ikOff(G.handL, 0, 0), ikOff(G.handL, 0.6, 4), 1, 0.9, R.ink); prDot(ikOff(G.handL, 0, 2), R.seal.l); prPart(); prEll(G.handL, 1.7, 1.5, R.ink); prDot(ikOff(G.handL, -0.6, -0.8), R.ink.h);
    }
    sprKeep(st, true, o.tint, '#e8e8f4');
  },
  cloth(p, t) {
    const G = ikRig(p), n = ikOnHead(G, p.tip, 4, 4), l = ikOnHead(G, p.tip, 9, 7), r = castAt(G.grip, p.wa)(G.f), fwd = clamp(p.lean / 5, 0, 1), up = p.blw || 0, sd = p.tip;
    return {
      br: { at: r, dir: p.wa, n: 4, seg: IK_HAIR / 3, droop: 0.05, K: 34, Z: 0.42, bend: 40, front: 70 },
      hat: { at: { x: G.sR.x - 3, y: G.sR.y - 2 }, dir: 102 + 14 * fwd, n: 3, seg: 6, droop: 0, K: 14, Z: 0.28, wave: 0.8, wf: 1.7, bend: 60, front: 30 },
      tie1: { at: n, dir: 138 + sd + 14 * fwd, n: 5, seg: 2, droop: 0.6, K: 11, Z: 0.4, wave: 5, wf: 2.6, front: 6 },
      tie2: { at: n, dir: 158 + sd + 10 * fwd, n: 5, seg: 2, droop: 0.6, K: 10, Z: 0.4, wave: 6, wf: 2.1, front: 6 },
      lock: { at: l, dir: lerp(70 + sd, -50 + sd, up), n: 5, seg: 2, droop: 0.3 * (1 - up), K: 16, Z: 0.35, wave: 4 + 10 * up, wf: 3 + 20 * up, bend: 80, front: 20 },
      seal: { at: { x: G.sx + 4, y: G.hipY - 1 }, dir: 90, n: 3, seg: 2, droop: 0, K: 10, Z: 0.25, wave: 3, wf: 2.3, bend: 70, front: 20 },
      tail: { at: { x: G.sx - 5, y: G.hipY - 1 }, dir: 122 + 20 * fwd, n: 3, seg: 3.4, droop: 0.2, K: 10, Z: 0.35, wave: 3, wf: 2, bend: 60 },
    };
  },
  // struck: knocked back, the brush flung behind her; an out-of-time cut is caught on its shaft
  hurt(h) {
    const H = IK_POSES[h.parry ? 'parry' : 'hurt'], o = {};
    for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'gf', 'lEx', 'lEy', 'lHx', 'lHy', 'two', 'tk', 'lf', 'face', 'crk', 'thm', 'stn', 'blw', 'sx']) o[c] = H[c];
    return o;
  },
  // Standing by: a painter sizing up her next picture, on a 19 s loop:
  //  - measures the party: arm out, thumb up, one eye shut; moves the thumb down, tries it again; a small nod;
  //  - grinds ink: the brush let go into the crook of her arm, the stone out from behind her belt, the stick round and round;
  //  - steps back to look at a stroke that isn't there, hand to her chin, her head over one way and then the other;
  //  - blows the loose hair out of her face.
  idle(p, t, id) {
    castBreath(p, t, id);
    const T = (t + id * 1.7) % 19, q = Math.floor(T * 30) / 30, add = (o, k) => { for (const c in o) p[c] += (o[c] - p[c]) * k; };
    const me = castBump(T, 1.2, 5.4, 0.4, 0.45);
    if (me) {
      const [x, y, tip] = castKeys(q, [[1.6, [16, -31, 2]], [2.5, [16, -31, 2]], [2.8, [16.6, -26, 8]], [3.5, [16.6, -26, 8]], [3.85, [15.4, -34, -6]], [4.5, [15.4, -34, -6]], [4.7, [16, -31, 6]], [4.85, [16, -31, 0]]]);
      add({ lEx: 8, lEy: y * 0.5 - 10.5, lHx: x, lHy: y, tip, thm: 1, lean: 0 }, me); p.lf = 1; if (me > 0.6) p.face = 2;
    }
    if (T > 6.2 && T < 11) {
      //                          rEx  rEy  rHx  rHy  lEx  lEy  lHx  lHy crk tip
      const K = castKeys(q, [[6.2, [-8, -21, -10, -25, 9, -21, 5, -16, 0, -4]], [6.55, [-9, -20, -7, -14, 9, -21, 5, -16, 1, 4]], [6.75, [-9, -20, -7, -14, 9, -21, 5, -16, 1, 4]],
        [7.15, [-3, -18, 8, -18, 8, -20, 13, -23, 1, 12]], [10.1, [-3, -18, 8, -18, 8, -20, 13, -23, 1, 12]], [10.45, [-9, -20, -7, -14, 9, -21, 5, -16, 1, 2]], [10.6, [-9, -20, -7, -14, 9, -21, 5, -16, 1, 0]], [11, [-8, -21, -10, -25, 9, -21, 5, -16, 0, -4]]]);
      ['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'crk', 'tip'].forEach((c, i) => { p[c] = K[i]; });
      const g = castBump(T, 7.2, 10.1, 0.25, 0.2), a = q * 6.2;
      p.lHx += 1.8 * Math.cos(a) * g; p.lHy += 0.8 * Math.sin(a) * g; p.lEx += 0.8 * Math.cos(a) * g; p.lean += 1 * g;
      p.stn = T > 6.65 && T < 10.5 ? 1 : 0; p.lf = T > 6.9 && T < 10.35 ? 1 : 0; p.face = T > 7 && T < 10.3 ? 4 : 0;
    }
    if (T > 11.9 && T < 16.4) {
      // (each foot stays where it is put while her weight goes back over it, and forward again after)
      const b = castStep(T, 11.95, -5, -11), f = castStep(T, 12.3, 6, 0), b2 = castStep(T, 15.9, 0, 6), f2 = castStep(T, 15.6, 0, 6);
      const sx = Math.round(castKeys(q, [[12.05, [0]], [12.5, [-6]], [15.7, [-6]], [16.15, [0]]])[0]);
      p.sx = sx; p.fb = b.x + b2.x - sx; p.ff = f.x + f2.x - sx; p.fby = b.up + b2.up; p.ffy = f.up + f2.up;
      const c = castBump(T, 12.5, 15.7, 0.35, 0.3), tip = castKeys(q, [[12.6, [-4]], [13, [-12]], [13.9, [-12]], [14.25, [12]], [15.1, [12]], [15.4, [-4]]])[0];
      add({ lEx: 8, lEy: -20, lHx: 5.5, lHy: -29, tip, lean: -2 }, c); p.lf = c > 0.5 ? 1 : 0; if (T > 13 && T < 15) p.face = T > 13.9 ? 2 : 0;
    }
    const bl = castBump(T, 17.1, 18.2, 0.2, 0.3);
    if (bl) { p.tip += -8 * bl; p.lean -= bl; if (T > 17.3 && T < 17.95) { p.face = 5; p.blw = castBump(T, 17.32, 18.1, 0.06, 0.2); } }
  },
  // (js/view.js asks every frame) what shows on her besides the pose: she looks at whoever the player aims at along her
  // brush, and after a hit she looks at the blot it made, not at who hit her. Both eased here, over whatever she was doing.
  state(v, p, t, a) {
    const dt = clamp(t - (v.ikT == null ? t : v.ikT), 0, 0.1), busy = !!a || v.u.down || (v.react && t >= v.react.t0); if (v.ikT == null || t < v.ikT - 1e-6) { v.ikSee = 0; v.ikLook = 0; } v.ikT = t;
    const go = (k, on, s) => { v[k] = clamp((v[k] || 0) + (on ? dt : -dt) / s, 0, 1); return smooth(Math.floor(v[k] * 12) / 12); };
    const arr = View.arriveOf && View.F.arrive && View.F.arrive[v.u.id] != null && t < View.F.arrive[v.u.id] + ARRIVE.inkmaster.len;
    // a hit knocks the ink out of the brush: drops fly, and a blot lands on the floor in front of her
    if (v.hit && v.hit !== v.ikHit && !v.hit.parry) {
      v.ikHit = v.hit;
      if (!(v.ikBlot && t - v.ikBlot.t < 0.45) && (v.hit.amp || 0) > 1.5 && !v.u.down) {
        const q = ikAt(v, ikTip(p)), dir = View.dirOf(v.u), n = v.ikN = (v.ikN || 0) + 1, x = v.x + dir * (15 + 12 * hash2(n, v.u.id, 811)), y = v.y + 1 + 3 * hash2(n, v.u.id, 812);
        v.ikBlot = { t, x, y };
        Fx.kind('ikFling', { x0: q.x, y0: q.y, x1: x, y1: y, dir, t0: t + (v.hit.hold || 0), life: 0.5 });
        Fx.kind('ikBlot', { x, y, r: 5.5 + 2 * hash2(n, 3, 813), t0: t + (v.hit.hold || 0) + 0.36, life: 5, floor: true }); Sfx.play('ikSplat', (v.hit.hold || 0) + 0.36);
      }
    }
    const look = go('ikLook', !busy && !!v.ikBlot && t - v.ikBlot.t > 0.5 && t - v.ikBlot.t < 2.3, 0.28);
    const aimed = !busy && !look && !arr && typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id, see = go('ikSee', aimed || v.ikAimTest, 0.3);
    if (see > 0) { const S = IK_POSES.sight, f0 = p.fb; for (const c in S) if (c !== 'adv' && c !== 'fl' && c !== 'face' && c !== 'fb' && c in p) p[c] += (S[c] - p[c]) * see; p.fb = f0 + (S.fb - f0) * see; if (see > 0.5) p.face = 2; }
    if (look > 0) { p.tip += (18 - p.tip) * look; p.lean += 2.5 * look; p.lHx += (9 - p.lHx) * look * (1 - (p.two || 0)); p.lHy += (-17 - p.lHy) * look * (1 - (p.two || 0)); if (look > 0.4) p.face = 4; }
    // now and then a drop falls off the brush's tip
    const n = Math.floor(t / 1.3 + v.u.id * 0.37);
    if (v.ikDrip !== n) { const first = v.ikDrip == null; v.ikDrip = n; if (!first && !v.u.down && !arr && hash2(n, v.u.id, 821) < 0.75) { const G = ikRig(p), up = Math.sin(p.wa * D2R) < 0.2, q = ikAt(v, up ? castAt(G.grip, p.wa)(G.f + 7, Math.cos(p.wa * D2R) > 0.3 ? 5 : -5) : ikTip(p)); if (q.y < v.y - 6) Fx.kind('ikDrop', { red: !up && p.vm > 0.5, x: q.x, y: q.y, fy: v.y + 1, t0: t, life: Math.sqrt((v.y + 1 - q.y) / 260) + 0.5 }); } }
  },
  drawBack: (q, v, t) => ikEasel(q, v, t),
};

// ---------------------------------------------------------------- her easel and her ink jar
// They stand behind her the whole fight: she walks on from them. Drawn once each as sprites (art pixels from their feet).
const IK_EASEL_X = 67, IK_JAR_X = 13;          // (how far behind her home spot they stand)
const IK_PROPS = {};
function ikProp(k) {
  if (IK_PROPS[k]) return IK_PROPS[k];
  castRamps(IK); const R = IK.R, st = {};
  prBegin(-30, -60, 30, 8);
  if (k === 'jar') {
    prPart(); prPoly([{ x: -4, y: -11 }, { x: 4, y: -11 }, { x: 7, y: -7 }, { x: 7, y: -3 }, { x: 4.5, y: 0 }, { x: -4.5, y: 0 }, { x: -7, y: -3 }, { x: -7, y: -7 }], R.jar, 0.95);
    for (const [dx, l] of [[-5, 4], [-4, 7], [-3, 5], [-1, 3], [0, 6], [2, 3], [3, 5]]) prLine({ x: dx, y: -10.5 }, { x: dx, y: -10.5 + l }, hash2(dx, 1, 3) < 0.3 ? R.ink.l : R.ink.m, true);
    for (const [dx, dy] of [[-5, -7], [-5, -6], [-4, -8]]) prDot({ x: dx, y: dy }, R.ink.h);
    prPart(); prEll({ x: 0, y: -11 }, 5.2, 1.7, R.jar); prPart(); prEll({ x: 0, y: -11 }, 3.8, 0.9, R.ink); prDot({ x: -1.5, y: -11.4 }, R.ink.h); prDot({ x: -0.5, y: -11.4 }, R.ink.h);
  } else {
    const ch = { p: R.paper.h, P: R.paper.l, d: R.paper.m }, X = (u, w) => ({ x: lerp(-13, 12, u), y: lerp(-47, -17, w) + lerp(2, -2, u) });          // (the board, turned a little toward us)
    prPart(); prCap({ x: 4, y: -44 }, { x: 14, y: -3 }, 0.9, 0.9, R.wood);          // the back leg
    for (const [a, b] of [[-2, -13], [2, 9]]) { prPart(); prCap({ x: a, y: -53 }, { x: b, y: 0 }, 1.1, 1.2, R.wood); prLine({ x: a - 0.6, y: -52 }, { x: b - 0.6, y: -2 }, R.wood.h, true); }
    prPart(); prPoly([X(-0.05, -0.05), X(1.05, -0.05), X(1.05, 1.05), X(-0.05, 1.05)], R.wood, 0.2);
    prPart(); prPoly([X(0, 0), X(1, 0), X(1, 1), X(0, 1)], R.paper, 0); const id = PR.cur;
    const px = (u, w, c) => { const q = X(u, w), i = Math.floor(q.y - PR.oy) * PR.SW + Math.floor(q.x - PR.ox); if (PR.id[i] === id) PR.col[i] = c; };
    const wash = PK('#b4ae9e'), wash2 = PK('#8c8a86'), dark = PK('#20253a'), mid = PK('#4c5268');
    for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) { const u = i / 60, w = j / 60, r = 0.44 + 0.16 * Math.sin(u * 5 + 0.6) * Math.cos(u * 2.4); px(u, w, w < r ? R.paper.h : w < r + 0.06 ? wash2 : w < r + 0.24 ? wash : R.paper.h); }          // (a far hill going down into mist)
    const pine = (u, w0, h, c, n) => { for (let i = 0; i <= 30; i++) px(u, w0 - h * i / 30, c); for (let b = 0; b < n; b++) { const k = (b + 0.6) / n, L = 0.17 * (0.3 + 0.7 * k) * (0.8 + 0.4 * hash2(b, n, 3)); for (let s = -8; s <= 8; s++) if (hash2(s, b, n) < 0.85) px(u + L * s / 8, w0 - h * (1 - k * 0.85) + 0.05 * Math.abs(s / 8), c); } };
    pine(0.2, 0.86, 0.5, mid, 5); pine(0.82, 0.8, 0.4, wash2, 4);
    if (k === 'easel2') pine(0.5, 0.97, 0.74, dark, 7);          // (the last tree, as she turns round)
    prPart(); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) prDot(ikOff(X(0.88, 0.84), dx, dy), dy ? R.seal.l : R.seal.h);
    prPart(); prCap(ikOff(X(-0.08, 1.06), 0, 0.6), ikOff(X(1.08, 1.06), 0, 0.6), 1.1, 1.1, R.wood); prLine(X(-0.08, 1.05), X(1.08, 1.05), R.wood.h, true);          // (the shelf)
  }
  sprKeep(st, true, null, '#e8e8f4');
  return (IK_PROPS[k] = st);
}
function ikEasel(q, v, t) {
  const back = -View.dirOf(v.u), x = v.u.x + back * IK_EASEL_X, y = v.u.y - 9, jx = v.u.x + back * IK_JAR_X, jy = v.u.y - 5, F = View.F, t0 = F.arrive && F.arrive[v.u.id];
  const done = t0 == null || t > t0 + 0.72, a = v.fallT !== null && v.alpha < 1 ? v.alpha : 1;
  q.globalAlpha = 0.35 * a; q.fillStyle = '#05060c';
  for (const [cx, cy, rx] of [[x, y, 17], [jx, jy, 8]]) for (let d = -2; d <= 2; d++) { const w = Math.round(rx * Math.sqrt(1 - d * d / 6.5)); q.fillRect(Math.round(cx - w), Math.round(cy + d), w * 2, 1); }
  q.globalAlpha = 1;
  const put = (st, X, Y) => { q.globalAlpha = a; q.drawImage(st.c, 0, 0, st.w, st.h, Math.round(X) + st.ox, Math.round(Y) + st.oy, st.w, st.h); q.globalAlpha = 1; };
  put(ikProp(done ? 'easel2' : 'easel'), x, y); put(ikProp('jar'), jx, jy);
}

// ---------------------------------------------------------------- ink on the stage
// Ink is black with a cold wet shine along its upper edge: on a dark field the shine is what shows it.
const IK_WET = { d: '#05060c', m: '#141a2c', l: '#2c3858', h: '#7e94c4', s: '#d4e0f8' };
const ikPx = (q, x, y, c, a = 1, w = 1, h = 1) => { if (a <= 0.03) return; q.globalAlpha = Math.round(clamp(a, 0, 1) * 8) / 8; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// one drop in the air: a body r across, stretched along the way it's going (vx, vy), a shine on top
function ikBlob(q, x, y, r, vx, vy, W = IK_WET) {
  const s = Math.hypot(vx, vy) || 1, n = clamp(Math.round(s / 60), 0, 5);
  for (let j = n; j > 0; j--) ikPx(q, x - vx / s * j * 1.2, y - vy / s * j * 1.2, j > n / 2 ? W.l : W.m, 1 - j / (n + 2));
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 0.6) ikPx(q, x + dx, y + dy, dy < 0 && dx <= 0 ? W.l : W.d);
  ikPx(q, x - (r > 1 ? 1 : 0), y - r, W.h); if (r > 1) ikPx(q, x, y - r, W.s);
}
// drops flung off the brush in an arc: the big one to (x1, y1), small ones round it
FX_KINDS.ikFling = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const T = 0.36, n = e.n || 8;
  for (let i = 0; i < n; i++) {
    const big = i === 0, k0 = big ? 0 : 0.06 * hash2(i, e.seed, 831), tt = T * (big ? 1 : 0.75 + 0.5 * hash2(i, e.seed, 832)), k = (dt - k0) / tt; if (k < 0 || k > 1) continue;
    const x1 = e.x1 + (big ? 0 : (hash2(i, e.seed, 833) - 0.4) * 34 * e.dir), y1 = e.y1 + (big ? 0 : (hash2(i, e.seed, 834) - 0.5) * 6), h = big ? 14 : 8 + 18 * hash2(i, e.seed, 835);
    const x = lerp(e.x0, x1, k), y = lerp(e.y0, y1, k) - h * 4 * k * (1 - k);
    ikBlob(q, x, y, big ? 2 : hash2(i, e.seed, 836) < 0.4 ? 1 : 0, (x1 - e.x0) / tt, (y1 - e.y0 - h * 4 * (1 - 2 * k)) / tt, _W);
  }
  q.globalAlpha = 1;
};
// a blot on the floor (e.r across): it lands with arms thrown out, sits wet and shining, dries dull and fades
FX_KINDS.ikBlot = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const r = e.r * easeOut(clamp(dt / 0.09, 0, 1)), a = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)), wet = 1 - smooth(clamp((u - 0.25) / 0.35, 0, 1)), n = 11;
  const edge = an => { let m = 0; for (let i = 0; i < n; i++) { const c = (i + 0.7 * hash2(i, e.seed, 841)) / n * TAU, d = Math.abs(Math.atan2(Math.sin(an - c), Math.cos(an - c))), L = 0.25 + 0.75 * hash2(i, e.seed, 842); m = Math.max(m, L * Math.max(0, 1 - d / 0.2)); } return r * (0.72 + 0.65 * m); };
  for (let dy = -Math.ceil(r * 0.7); dy <= Math.ceil(r * 0.7); dy++) for (let dx = -Math.ceil(r * 1.6); dx <= Math.ceil(r * 1.6); dx++) {
    const X = dx / 1.25, Y = dy / 0.42, d = Math.hypot(X, Y), E = edge(Math.atan2(Y, X)); if (d > E) continue;
    const top = Math.hypot(X, (dy - 1) / 0.42) > edge(Math.atan2((dy - 1) / 0.42, X));
    ikPx(q, e.x + dx, e.y + dy, top ? (wet > 0.5 ? _W.h : _W.l) : dy < 0 && wet > 0.3 && hash2(dx, dy, e.seed) < 0.35 ? _W.l : _W.d, a * 0.95);
  }
  if (wet > 0.6) { ikPx(q, e.x - r * 0.35, e.y - 1, _W.s, a); ikPx(q, e.x - r * 0.35 + 1, e.y - 1, _W.h, a); }
  for (let i = 0; i < 6; i++) { const an = hash2(i, e.seed, 843) * TAU, d = r * (1.5 + 1.1 * hash2(i, e.seed, 844)); ikPx(q, e.x + Math.cos(an) * d * 1.3, e.y + Math.sin(an) * d * 0.42, i % 2 ? _W.m : _W.l, a); }
  // the crown thrown up as it lands
  if (dt < 0.24) for (let i = 0; i < 7; i++) { const an = -Math.PI * (0.15 + 0.7 * i / 6), k = dt / 0.24, sp = e.r * (1.6 + hash2(i, e.seed, 845)); ikPx(q, e.x + Math.cos(an) * sp * k * 1.4, e.y + Math.sin(an) * sp * 1.6 * k + 16 * k * k, i % 2 ? _W.l : _W.h, 1 - k * 0.5); }
  q.globalAlpha = 1;
};
// one drop off the tip of the brush, and the dot it makes
FX_KINDS.ikDrop = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const T = Math.sqrt((e.fy - e.y) / 260), y = e.y + 260 * dt * dt;
  if (dt < T) { ikPx(q, e.x, y - 2, _W.m); ikPx(q, e.x, y - 1, _W.l); ikPx(q, e.x, y, _W.h); }
  else { const k = (dt - T) / 0.5; ikPx(q, e.x - 1, e.fy, _W.d, 1 - k, 3); ikPx(q, e.x, e.fy - 1, _W.h, 1 - k * 2); if (k < 0.3) for (const s of [-1, 1]) ikPx(q, e.x + s * (2 + k * 8), e.fy - 2 - k * 6 + k * k * 30, _W.l); }
  q.globalAlpha = 1;
};
// the brush going into the jar and coming out: ink slopping over the lip, then strings of it pulled up after the hair
FX_KINDS.ikDip = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  for (let i = 0; i < 10; i++) { const s = hash2(i, e.seed, 851) - 0.5, v = 34 + 46 * hash2(i, e.seed, 852), x = e.x + s * (6 + 40 * dt), y = e.y - v * dt + 150 * dt * dt; if (y < e.y + 11) ikBlob(q, x, y, hash2(i, e.seed, 853) < 0.4 ? 1 : 0, s * 40, -v + 300 * dt, _W); }
  q.globalAlpha = 1;
};
// the jar from its lip down, drawn over her brush while it's in there
FX_KINDS.ikJarF = function (q, e) { const st = ikProp('jar'), c = -10 - st.oy; q.drawImage(st.c, 0, c, st.w, st.h - c, Math.round(e.x) + st.ox, Math.round(e.y) + st.oy + c, st.w, st.h - c); };
// the first drops of the fight, flicked off the brush across the floor toward the party: a fan of them low over the
// ground, each ending in its own blot, smaller the further it got
function ikFlick(x0, y0, fy, dir, t) {
  for (let i = 0; i < 9; i++) {
    const d = 16 + i * 13 + 6 * hash2(i, 5, 861), y1 = fy + 1 + (hash2(i, 5, 862) - 0.4) * 13, t1 = 0.12 + i * 0.026;
    Fx.kind('ikShot', { x0, y0, x1: x0 + dir * d, y1, h: 4 + 5 * hash2(i, 5, 863), T: t1, r: i < 3 ? 2 : 1, t0: t, life: t1 });
    Fx.kind('ikBlot', { x: x0 + dir * d, y: y1, r: 6.4 - i * 0.42, t0: t + t1, life: 3.4 + 0.2 * i, floor: true });
    Sfx.play(i % 2 ? 'ikDrip' : 'ikSplat', t1);
  }
}
FX_KINDS.ikShot = function (q, e, u) { const _W = e.red ? IK_RED : IK_WET; const x = lerp(e.x0, e.x1, u), y = lerp(e.y0, e.y1, u) - e.h * 4 * u * (1 - u); ikBlob(q, x, y, e.r, (e.x1 - e.x0) / e.T, (e.y1 - e.y0 - e.h * 4 * (1 - 2 * u)) / e.T, _W); q.globalAlpha = 1; };
// the sheet of ink the brush throws off as it whips round (x, y the middle of the swing, angles in degrees from the
// party's side, 90 down): solid and wet behind the tip, each bristle's line running dry at its own length further back,
// a cold shine near the outer edge, and drops flung off the outside
FX_KINDS.ikSwipe = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const head = easeOut(clamp(dt / e.T, 0, 1)), gone = clamp((dt - e.T) / (e.life - e.T), 0, 1), W = e.r1 - e.r0, sg = Math.sign(e.a1 - e.a0), R = Math.ceil(e.r1 + 1);
  for (let dy = -R; dy <= R; dy++) { if (e.y + dy > e.fy) break; for (let dx = -R; dx <= R; dx++) {
    const d = Math.hypot(dx, dy); if (d < e.r0 - 1 || d > e.r1) continue;
    let a = Math.atan2(dy, dx) / D2R; while ((a - e.a0) * sg < 0) a += 360 * sg; const k = (a - e.a0) / (e.a1 - e.a0); if (k > head || k < 0) continue;
    const b = Math.floor(d - e.r0), w = b / W, mid = 1 - Math.abs(w - 0.55) * 1.5, dry = 0.14 + 0.72 * hash2(b, e.seed, 871) * (1.25 - mid) + gone * (0.75 + 0.5 * hash2(b, e.seed, 872));
    if (d < e.r0 + W * 0.5 * (1 - k) || k < dry - 0.16 || (k < dry && hash2(Math.floor(k * 30), b, e.seed) < 0.6)) continue;
    ikPx(q, e.x + dx * e.dir, e.y + dy, b === Math.round(W * 0.72) && hash2(Math.floor(k * 22), b, e.seed + 1) < 0.35 + 0.5 * k ? (k > 0.6 ? _W.h : _W.l) : hash2(b, 4, e.seed) < 0.3 ? _W.l : hash2(b, 5, e.seed) < 0.5 ? _W.m : _W.d);
  } }
  for (let i = 0; i < 16; i++) {
    const k = 0.25 + 0.75 * hash2(i, e.seed, 873), born = e.T * k, s = dt - born; if (s < 0 || s > 0.3) continue;
    const a = lerp(e.a0, e.a1, k) * D2R, ta = a + sg * Math.PI / 2, v = 60 + 90 * hash2(i, e.seed, 874), r = e.r1 - 2, x = e.x + e.dir * (Math.cos(a) * (r + s * 70) + Math.cos(ta) * v * s), y = e.y + Math.sin(a) * (r + s * 70) + Math.sin(ta) * v * s + 160 * s * s;
    if (y < e.fy) ikBlob(q, x, y, hash2(i, e.seed, 875) < 0.3 ? 1 : 0, e.dir * Math.cos(ta) * v, Math.sin(ta) * v, _W);
  }
  q.globalAlpha = 1;
};
// her last stroke: one slow circle painted on the air, wet and thick where it starts, running dry as it closes; a few
// runs of ink creep down from it and it thins away. e.T: how long she takes over it
const IK_RING = { a0: 200, sweep: 338, r: 9.5 };
FX_KINDS.ikRing = function (q, e, u, dt) { const _W = e.red ? IK_RED : IK_WET;
  const k1 = clamp(dt / e.T, 0, 1), go = smooth(clamp((dt - e.hold) / (e.life - e.hold), 0, 1)), R = IK_RING.r;
  for (let j = 0; j <= 200; j++) {
    const k = j / 200; if (k > ikRingEase(k1)) break;
    const a = (IK_RING.a0 + IK_RING.sweep * k) * D2R, w = 2.5 * (1 - 0.6 * k) * (0.85 + 0.3 * Math.sin(k * 9));
    for (let b = -3; b <= 3; b++) { const o = b / 3; if (Math.abs(b) > w + 0.4) continue; if (hash2(b, 2, e.seed) < (k - 0.55) * 1.5 && hash2(j >> 2, b, e.seed) < 0.75) continue; if (hash2(j >> 2, b, e.seed + 1) < go * 1.1) continue;
      ikPx(q, e.x + e.dir * Math.cos(a) * (R + o * w), e.y + Math.sin(a) * (R + o * w), b === (Math.sin(a) < 0 ? Math.round(w) : -Math.round(w)) ? _W.h : b % 2 ? _W.m : _W.d); }
  }
  for (let i = 0; i < 5; i++) { const k = 0.1 + 0.17 * i, a = (IK_RING.a0 + IK_RING.sweep * k) * D2R, since = dt - e.T * k - 0.2; if (since < 0) continue; const L = Math.min(5 + 9 * hash2(i, e.seed, 881), since * 7), x = e.x + e.dir * Math.cos(a) * R, y = e.y + Math.sin(a) * R + 1; for (let j = 0; j < L; j++) ikPx(q, x, y + j, _W.d, 1 - go * 1.2); ikPx(q, x, y + L, _W.h, 1 - go * 1.2); }
  q.globalAlpha = 1;
};
const ikRingEase = k => 0.5 * k + 0.5 * smooth(k);          // (how far round the brush is, for the ring and for her arm)

// ---------------------------------------------------------------- her entrance and her fall
// HER ENTRANCE (ARRIVE.inkmaster, 3.7 s, star). She is at her easel with her back to the party, finishing a tree: two
// strokes, a look at it. She turns round, sees them, and comes: the brush goes down into the jar as she passes it and
// comes out streaming, over her shoulder, and as her last step lands she whips it down and round and the first drops of
// the fight go out across the floor. Then the brush stands on its end and she leans on it.
// HER FALL (FALL.inkmaster, 4.5 s). Knocked back a step; she leans on the brush, slides down it and sits, worn out. From
// there she paints one slow circle on the air and looks at it. Then she lays the brush across her knees and bows her head.
{
  // at the easel, the brush held close up under its head, reaching to the paper
  const E = { fl: 0, ff: 5, fb: -5, lean: 2, tip: -6, gf: 5, rEx: 0, rEy: -20, rHx: 9, rHy: -23, lEx: 8, lEy: -19, lHx: 3, lHy: -16 };
  ikPoseAdd('eA', Object.assign({}, E, { wa: -38 }));
  ikPoseAdd('eB', Object.assign({}, E, { wa: -20, rHy: -20, tip: 0 }));
  ikPoseAdd('eC', Object.assign({}, E, { wa: -54, rHx: 10, rHy: -26, lean: 3, tip: -10 }));
  ikPoseAdd('eLook', { fl: 0, ff: 5, fb: -6, lean: -2, tip: -14, gf: 5, rEx: -5, rEy: -19, rHx: 3, rHy: -20, wa: -70, lEx: 9, lEy: -21, lHx: 5, lHy: -16 });
  // the turn: feet together, the brush straight up before her, so the flip is a turn of the body under it
  const U = { ff: 2, fb: -2, lean: 0, tip: 0, gf: 4, rEx: -5, rEy: -20, rHx: 0, rHy: -24, wa: -90, lEx: 5, lEy: -20, lHx: 1, lHy: -17 };
  ikPoseAdd('eT0', Object.assign({}, U, { fl: 0 })); ikPoseAdd('eT1', Object.assign({}, U, { fl: 1 }));
  ikPoseAdd('eSee', { fl: 1, ff: 5, fb: -4, lean: 0, tip: -6, gf: 4, rEx: -2, rEy: -22, rHx: 5, rHy: -27, wa: -60, lEx: 9, lEy: -21, lHx: 5, lHy: -16 });
  // down into the jar, hair first, and up out of it
  ikPoseAdd('eDip', { ff: 7, fb: -7, lean: 3, tip: 14, gf: 2, drop: 1, rEx: 1, rEy: -27, rHx: 7, rHy: -31, wa: 78, lEx: 7, lEy: -19, lHx: 4, lHy: -16, face: 4 });
  ikPoseAdd('eDip2', { ff: 8, fb: -6, lean: 4, tip: 12, gf: 2, drop: 3, rEx: 2, rEy: -25, rHx: 9, rHy: -28, wa: 82, lEx: 7, lEy: -19, lHx: 4, lHy: -16, face: 4 });
  ikPoseAdd('ePull', { ff: 7, fb: -6, lean: 1, tip: 0, gf: 10, rEx: -2, rEy: -27, rHx: 4, rHy: -35, wa: 40, lEx: 8, lEy: -22, lHx: 9, lHy: -27 });
  // over the shoulder, both hands on it, walking; then the whip down and across, and the follow-through
  ikPoseAdd('eWind', { ff: 6, fb: -6, drop: 1, lean: -3, tip: -4, gf: 15, rEx: -7, rEy: -26, rHx: -5, rHy: -32, wa: -142, two: 1, tk: -9, lf: 1, lEx: 4, lEy: -27, lHx: 3, lHy: -28 });
  ikPoseAdd('eWhip', { ff: 13, fb: -10, drop: 6, lean: 6, tip: 8, gf: 14, rEx: 5, rEy: -20, rHx: 11, rHy: -18, wa: 14, two: 1, tk: -9, lf: 1, lEx: 6, lEy: -16, lHx: 4, lHy: -18 });
  ikPoseAdd('eWhipF', { ff: 13, fb: -10, drop: 5, lean: 7, tip: 10, gf: 16, rEx: 3, rEy: -17, rHx: 8, rHy: -14, wa: 27, two: 1, tk: -9, lf: 1, lEx: 5, lEy: -15, lHx: 2, lHy: -17 });
  ikPoseAdd('eUp', { ff: 8, fb: -6, drop: 1, lean: 0, tip: -8, gf: 18, rEx: -4, rEy: -22, rHx: -3, rHy: -30, wa: -74, lEx: 8, lEy: -20, lHx: 6, lHy: -18 });
  // her fall
  ikPoseAdd('fStag', { ff: 3, fb: -9, drop: 2, lean: -5, tip: -10, gf: 18, rEx: -8, rEy: -20, rHx: -11, rHy: -24, wa: -98, lEx: 7, lEy: -18, lHx: 11, lHy: -15, face: 1 });
  ikPoseAdd('fLean', { ff: 6, fb: -6, drop: 4, lean: 4, tip: 14, gf: 12, rEx: 2, rEy: -20, rHx: 10, rHy: -24, wa: -88, two: 1, tk: 6, lf: 1, lEx: 6, lEy: -24, lHx: 10, lHy: -30, face: 3 });
  const S = { ff: 13, fb: 8, drop: 11.5, lean: 0, lf: 1 };
  ikPoseAdd('fSit', Object.assign({}, S, { lean: 2, tip: 16, gf: 12, rEx: 2, rEy: -19, rHx: 10, rHy: -22, wa: -86, two: 1, tk: 6, lEx: 7, lEy: -22, lHx: 10, lHy: -28, face: 3 }));
  ikPoseAdd('fBreath', Object.assign({}, S, { lean: -2, tip: -8, gf: 12, rEx: 1, rEy: -19, rHx: 9, rHy: -22, wa: -82, two: 1, tk: 6, lEx: 7, lEy: -22, lHx: 10, lHy: -28, face: 3 }));
  ikPoseAdd('fPaint', Object.assign({}, S, { lean: 1, tip: -2, gf: 10, rEx: 0, rEy: -20, rHx: 8, rHy: -23, wa: -30, lEx: 3, lEy: -18, lHx: 7, lHy: -13, face: 0 }));
  ikPoseAdd('fSee', Object.assign({}, S, { lean: -3, tip: -12, gf: 12, rEx: -2, rEy: -18, rHx: 6, rHy: -18, wa: -22, lEx: 2, lEy: -18, lHx: 6, lHy: -13, face: 0 }));
  ikPoseAdd('fLay', Object.assign({}, S, { lean: 1, tip: 10, gf: 16, rEx: -3, rEy: -18, rHx: 4, rHy: -22, wa: -2, two: 1, tk: 9, lEx: 8, lEy: -18, lHx: 12, lHy: -20, face: 4 }));
  ikPoseAdd('fBow', Object.assign({}, S, { lean: 3, tip: 20, gf: 16, rEx: -2, rEy: -18, rHx: 4, rHy: -21.5, wa: -1, two: 1, tk: 9, lEx: 8, lEy: -18, lHx: 12, lHy: -19, face: 3 }));
}
// a walk laid over a pose: d pixels gone so far, w how much of it (0..1). Each foot is down for one step and swings for
// the next, so the one on the floor stays where it was put
function ikWalk(p, d, stride, w) {
  const foot = ph => { const c = ((ph % 2) + 2) % 2; return c < 1 ? { x: stride * (0.5 - c), up: 0 } : { x: stride * (c - 1.5), up: 3 * Math.sin((c - 1) * Math.PI) }; };
  const a = foot(d / stride + 0.5), b = foot(d / stride + 1.5);
  p.ff += (a.x + 1 - p.ff) * w; p.fb += (b.x - 1 - p.fb) * w; p.ffy += a.up * w; p.fby += b.up * w; p.drop += Math.max(0, 1 - Math.max(a.up, b.up) / 2) * w;
}
// her way in: how far behind her spot she is, s seconds in (a step to the jar, then two long ones home)
const IK_IN = s => castKeys(s, [[1.5, [31]], [1.86, [26]], [2.22, [26]], [2.82, [0]]])[0];
ARRIVE.inkmaster = {
  len: 3.7, star: true,
  keys: [[0, 'eA'], [0.2, 'eB', 0.18], [0.4, 'eA', 0.18], [0.72, 'eC', 0.22], [0.98, 'eLook', 0.2], [1.22, 'eLook'], [1.36, 'eT0', 0.14, 'in'], [1.39, 'eT1', 0.03], [1.56, 'eSee', 0.17, 'out'], [1.9, 'eDip', 0.28], [2.04, 'eDip2', 0.12],
    [2.28, 'ePull', 0.18, 'out'], [2.6, 'eWind', 0.3], [2.72, 'eWind'], [2.84, 'eWhip', 0.1, 'in'], [2.94, 'eWhipF', 0.1, 'out'], [3.12, 'eWhipF'], [3.42, 'eUp', 0.28], [3.56, 'idle', 0.14, 'in'], [3.7, 'idle']],
  at(v, s, p) {
    const d = IK_IN(Math.floor(s * 30) / 30), w = s < 1.5 ? 0 : s < 1.9 ? bump(s, 1.5, 0.4) : s > 2.25 && s < 2.8 ? Math.min(1, (s - 2.25) / 0.12) * (1 - smooth(clamp((s - 2.68) / 0.12, 0, 1))) : 0;
    if (w > 0) ikWalk(p, 31 - d, 9.5, w);
    p.fl = p.fl > 0.5 ? 1 : 0;
    return { dx: -View.dirOf(v.u) * d };
  },
  cues: [
    [0.06, () => Sfx.play('ikPaint')], [0.5, () => Sfx.play('ikPaint')],
    [1.34, () => Sfx.play('ikCloth')], [1.72, () => Sfx.play('ikStep')],
    [1.8, (V, v, t) => Fx.kind('ikJarF', { x: v.u.x - V.dirOf(v.u) * IK_JAR_X, y: v.u.y - 5, t0: t, life: 0.42 })],          // (the jar's front, over the brush that's gone into it)
    [1.9, (V, v, t) => { const b = -V.dirOf(v.u); Fx.kind('ikDip', { x: v.u.x + b * IK_JAR_X, y: v.u.y - 16, t0: t, life: 0.45 }); Sfx.play('ikDip'); }],
    [2.12, (V, v, t) => { const b = -V.dirOf(v.u); Fx.kind('ikDip', { x: v.u.x + b * IK_JAR_X, y: v.u.y - 17, t0: t, life: 0.45 }); Sfx.play('ikDrip', 0.05); Sfx.play('ikDrip', 0.16); }],
    [2.46, () => Sfx.play('ikStep')],
    [2.76, (V, v, t) => { const dir = V.dirOf(v.u); Sfx.play('ikSwish'); Fx.kind('ikSwipe', { x: v.u.x + dir * 6, y: v.u.y - 24, dir, fy: v.u.y - 1, r0: 30, r1: 42, a0: -128, a1: 26, T: 0.09, t0: t, life: 0.5 }); }],
    [2.82, (V, v, t) => { const dir = V.dirOf(v.u); ikFlick(v.u.x + dir * 40, v.u.y - 9, v.u.y, dir, t); Sfx.play('ikStep'); Fx.dust({ x: v.u.x + dir * 12, y: v.u.y, dir: -dir, n: 3, t0: t }); V.shake = { t0: t, amp: 1.2, len: 0.16 }; }],
    [3.55, (V, v, t) => { Sfx.play('ikTap'); Fx.dust({ x: v.u.x - V.dirOf(v.u) * 11, y: v.u.y, dir: V.dirOf(v.u), n: 2, t0: t }); }],
  ],
};
// where the circle is painted: ahead of her as she sits, at the height of her eyes (in her art)
const IK_RING_AT = { x: 33, y: -30 }, IK_RING_T0 = 2.1, IK_RING_LEN = 0.95;
FALL.inkmaster = {
  len: 4.5, lie: 0.8,
  keys: [[0, 'hurt'], [0.36, 'fStag', 0.36, 'out'], [0.74, 'fLean', 0.36], [0.92, 'fLean'], [1.26, 'fSit', 0.34, 'in'], [1.6, 'fBreath', 0.3], [1.72, 'fBreath'], [2.08, 'fPaint', 0.34], [3.06, 'fPaint'], [3.34, 'fSee', 0.26, 'out'], [3.62, 'fSee'], [4.02, 'fLay', 0.36], [4.4, 'fBow', 0.36]],
  at(v, s, p) {
    // painting: the hair's tip follows the circle, her hand going a little of the way with it
    const w = smooth(clamp((s - 1.95) / 0.15, 0, 1)) * (1 - smooth(clamp((s - 3.06) / 0.16, 0, 1)));
    if (w > 0) {
      const k = ikRingEase(clamp((Math.floor(s * 30) / 30 - IK_RING_T0) / IK_RING_LEN, 0, 1)), a = (IK_RING.a0 + IK_RING.sweep * k) * D2R, T = { x: IK_RING_AT.x + Math.cos(a) * IK_RING.r, y: IK_RING_AT.y + Math.sin(a) * IK_RING.r };
      p.rHx += Math.cos(a) * 2.5 * w; p.rHy += Math.sin(a) * 3 * w; p.rEx += Math.cos(a) * 1.2 * w; p.rEy += Math.sin(a) * 1.5 * w; p.tip += Math.sin(a) * 5 * w;
      const H = castRig(IK, p).hand, d = Math.hypot(T.x - H.x, T.y - H.y);
      p.wa += (Math.atan2(T.y - H.y, T.x - H.x) / D2R - p.wa) * w; p.gf += (d - IK_HAIR - p.gf) * w;
    }
    return { dx: -View.dirOf(v.u) * 5 * smooth(clamp((s - 0.05) / 0.3, 0, 1)) };
  },
  cues: [
    [0.3, () => Sfx.play('ikStep')], [0.72, () => Sfx.play('ikTap')],
    [1.24, (V, v, t) => { Sfx.play('ikSit'); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 3, t0: t }); Fx.dust({ x: v.x, y: v.y, dir: -1, n: 3, t0: t }); }],
    [IK_RING_T0, (V, v, t) => { const c = ikAt(v, IK_RING_AT); Fx.kind('ikRing', { x: c.x, y: c.y, dir: V.dirOf(v.u), T: IK_RING_LEN, hold: 2.0, t0: t, life: 3.1 }); Sfx.play('ikPaintLong'); }],
    [4.0, () => Sfx.play('ikTap')],
  ],
};

// ---------------------------------------------------------------- her sounds: wet hair on paper, drops, bamboo
Object.assign(SOUNDS, {
  ikPaint(S, t) { S.scrape(t, { dur: 0.2, f0: 900, f1: 2200, q: 0.8, gain: 0.07, flutter: 24, peak: 0.4 }); },
  ikPaintLong(S, t) { S.scrape(t, { dur: 0.95, f0: 800, f1: 1700, q: 0.8, gain: 0.06, flutter: 16, peak: 0.3 }); S.scrape(t + 0.5, { dur: 0.45, f0: 1500, f1: 2600, q: 1, gain: 0.03, flutter: 30, peak: 0.5 }); },
  ikSwish(S, t) { S.swish(t, { dur: 0.22, f0: 260, fp: 1300, f1: 500, q: 1.1, gain: 0.26, peak: 0.5, pan: 0.4 }); S.scrape(t + 0.06, { dur: 0.16, f0: 2400, f1: 900, q: 0.9, gain: 0.05, flutter: 60, peak: 0.2 }); },
  ikSplat(S, t) { S.burst(t, { dur: 0.06, f: 700, f1: 260, type: 'lowpass', gain: 0.352 }); S.drop(t + 0.01, 420, 0.077); S.drop(t + 0.05, 640, 0.044); },
  ikDrip(S, t) { S.drop(t, 760, 0.045); },
  ikDip(S, t) { S.burst(t, { dur: 0.12, f: 480, f1: 180, type: 'lowpass', gain: 0.306 }); for (let i = 0; i < 4; i++) S.drop(t + 0.04 + i * 0.05, 300 + i * 90, 0.068); },
  ikTap(S, t) { S.burst(t, { dur: 0.03, f: 1100, q: 3, gain: 0.2 }); S.tone(t, 0.09, { type: 'triangle', f0: 420, f1: 300, gain: 0.08, attack: 0.002 }); },
  ikStep(S, t) { S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.07 }); },
  ikCloth(S, t) { S.swish(t, { dur: 0.16, f0: 500, fp: 1100, f1: 500, q: 0.8, gain: 0.07, peak: 0.5, pan: 0.2 }); },
  ikSit(S, t) { S.thump(t, { f0: 110, f1: 55, dur: 0.16, gain: 0.22 }); S.swish(t, { dur: 0.14, f0: 400, fp: 900, f1: 400, q: 0.8, gain: 0.05, peak: 0.3, pan: 0 }); },
});
