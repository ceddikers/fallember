'use strict';
// SIX-SHOT's body (plan 44, step 8): the optional road boss of area 2 act 1, a gunman with six rounds. Look C, "the
// Showman", picked by the user 2026-12-12 from tools/sixshot-concept.js (the other two looks are kept there).
// Drawn the way the Ink Master is (js/foes/inkmaster.js): head, hat and body in pixel letters, limbs, pistol, sabre,
// feather and coat in code. The coat's skirts, its held-open front, the feather, the lace and the scabbard are simulated
// cloth, so they trail every move and settle late. The hat is its own piece: it can be tipped, knocked crooked, pulled down.
//
// Dark body, brass the one accent, the coat's wine-red lining the one surprise.
//   1-4 hat   R r G g Y band and buckle   h H J hair   s S T a skin   e i eye   m moustache   c C d D coat   W P w shirt   b B leather
//
// Facing the party (+x), every pose fl 1: the stage shows him mirrored. Extra channels:
//   gs    which way up the pistol is: 1 as it is fired, -1 lying back over his shoulder (a roll goes through 0)
//   sbl   how long the blade looks (under 1: it points out at us, half way round a flat cut)
//   sb    the sabre drawn, in his far hand (0 or 1)          sba  the way its blade points (0 toward the party, 90 the floor)
//   slx   pixels slid toward the party (or back) on his heels          rn  his legs at a run          jy  off the floor, the whole of him
//   sink  the barrel down inside the holster (0..1), as it goes in or comes out
//   cy    the cylinder swung out (0..1)          hol  the pistol in its holster (over 0.5), that hand empty
//   ht hx hy   the hat: degrees tipped (+ down over his eyes), and pixels moved on his head
//   op    the coat's front held open by his far elbow (0..1)          lf  the far arm drawn in front of him (2: of the pistol too)
//   cn    a coin in his far hand: 1 rolling over the knuckles, 2 in the air (over 1.5); cp how far over, cz how high
//   smk   a thread of smoke off the muzzle          blw  blowing it away          fgr  the near hand's fingers spread
//   cfl   the coat thrown up behind him (a jump)          seat  sat up on the rail, the skirts over the back of it
//   ho    the hat off his head, its brim in his far hand (over 0.5); hoa the way it is turned          hg  that hand on the brim as he wears it (0..1)
//   hh    a hole through the hat (over 0.5), and his finger through the hole (over 1.5)          fj  the feather jerked          dis  the pistol knocked out of his hand
//   face  0 open · 1 hurt · 2 amused, eyes half shut · 3 shut · 4 looking down · 5 blowing · 6 one brow up

const SIX_PAD = (rows, w = 24) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
const SIX = { hip: 17.4, sh: 11.6, thigh: 7.6, shin: 7.8, headUp: 29,
  pal: { 1: '#08060b', 2: '#1a1420', 3: '#302538', 4: '#4e3e58', G: '#e0ac40', g: '#946418', Y: '#ffe69c', h: '#1c0e0a', H: '#4a2616', J: '#7c4424',
    a: '#4a281c', s: '#94603e', S: '#cc9464', T: '#e8b888', e: '#0a0606', i: '#4a7a4c', m: '#4a2212', M: '#7a3e1e', P: '#dcd0b4',
    c: '#08060b', C: '#15101a', d: '#261d2c', D: '#42344a', k: '#0e0c10', K: '#2a242c', w: '#948670', W: '#d8ccb0', b: '#1a0e08', B: '#5e3a22', r: '#5c1020', R: '#9c2834' },
  ramps: {
    night: ['#08060b', '#15101a', '#261d2c', '#42344a'], nightF: ['#050407', '#0e0b12', '#1a141f', '#2d2433'],
    wine: ['#2c0610', '#5c1020', '#8a2030', '#b84244'], leg: ['#0e0c10', '#1e1a20', '#322c33', '#4c444c'], legF: ['#09080a', '#151217', '#231f25', '#363037'],
    boot: ['#0a0706', '#20140f', '#3a261a', '#624430'], leather: ['#1a0e08', '#3c2214', '#5e3a22', '#8a5c36'],
    brass: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], iron: ['#0e1014', '#262a32', '#484e5a', '#8c96a4'], steel: ['#2a2e38', '#6a7280', '#a8b2c0', '#eef4fa'],
    bone: ['#5a5040', '#948670', '#c2b498', '#e6dcc2'], skin: ['#4a281c', '#8a5638', '#be8456', '#e0ac7c'], glove: ['#6a665e', '#a8a296', '#d0cabc', '#f0ece0'],
    glassR: ['#6a1228', '#c02c48', '#f0607a', '#ffd0d8'], glassG: ['#7a4c0c', '#d09424', '#f8c850', '#fff6cc'], glassB: ['#1c4a74', '#3f90c8', '#84d0f4', '#eefaff'], glassH: ['#6a380a', '#b86a1c', '#f0a03c', '#ffe8b4'],
    smoke: ['#3a3640', '#625e6a', '#8e8a96', '#bab6c0'], rail: ['#100c0e', '#2a2224', '#4a3e3c', '#7c6c60'],
  } };
// the hat, its brim's middle at column 11, row 9
SIX.hat = SIX_PAD([
  '........11111111........',
  '.......1223333321.......',
  '.......1222333321.......',
  '.......1222233321.......',
  '.......RrRRRRrRGY.......',
  '.......RrRRRRrRgG.......',
  '.1.....1222222221....1..',
  '121...1122222222211.131.',
  '13311122222222222221131.',
  '.1343333222222222333331.',
  '..1112222222222222211...']);
// his head under it (the top of his hair shows when the hat is pushed back), then the faces
SIX.heads = (function () {
  const open = SIX_PAD([
    '',
    '',
    '',
    '.......hHHHHHHh.........',
    '......hJJHHHHHHh........',
    '....hHJHHHHHHHHHh.......',
    '....hJHHHHHHHHHHh.......',
    '....hJHhsssssssss.......',
    '...hJHJhsSSSSSSSS.......',
    '..hJHhJmsSeSSSSeS.m.....',
    '..hHJHhhmSiSSTSiSm......',
    '..hHhJh.sMmmmsmmMm......',
    '...hh...aSSSssSSa.......',
    '.........asSSSa.........',
    '..........sms...........']);
  const w = o => open.map((r, j) => (o[j] ? SIX_PAD([o[j]])[0] : r));
  return [open,
    w({ 9: '..hJHhJmsSeSSSSeS.m.....', 10: '..hHJHhhmSSeSTeSSm......', 12: '...hh...aSSeeSSa........' }),          // hurt
    w({ 9: '..hJHhJmsssSSSsss.m.....', 10: '..hHJHhhmSeSSTSeSm......', 12: '...hh...aSSssrSa........' }),          // amused
    w({ 9: '..hJHhJmsSSSSSSSS.m.....', 10: '..hHJHhhmeeSSTeeSm......' }),          // shut
    w({ 9: '..hJHhJmsssSSSsss.m.....', 10: '..hHJHhhmSeSSTSeSm......' }),          // looking down
    w({ 9: '..hJHhJmsSSSSSSSS.m.....', 10: '..hHJHhhmeeSSTeeSm......', 12: '...hh...aSSSSeea........' }),          // blowing
    w({ 8: '...hJHJhshhSSSSSS.......', 9: '..hJHhJmsSSSSSShh.m.....', 10: '..hHJHhhmSeSSTSeSm......' })];          // one brow up
})();
SIX.torso = SIX_PAD([
  '....rWWWWWWRr...',
  '...crWPWWPWRDc..',
  '..crRWWWWWWRDdc.',
  '..crRbBwWbBRDdc.',
  '.cCrRwGBbGwRDdc.',
  '.cCdrRwBGwRDDdc.',
  '.cCdrRbGBbRDDdc.',
  '..cCdrGBwGBDdc..',
  '..cCdrBwWwBDdc..',
  '..cCdrRkKkRDdc..',
  '...cCdrkKkRdc...',
  '...bBBBBGYGBb...',
  '...cCrrkKkRdc...',
  '..cCdrRkKkRDdc..',
  '..cCdrR.kkRDdc..',
  '.cCddrr..kRDDdc.'], 16);
const SIX_ARM = 8.3;          // the upper arm and the forearm, each

// ---------------------------------------------------------------- poses
const SIX_BASE = { fl: 1, face: 0, gs: 1, cy: 0, hol: 0, ht: 0, hx: 0, hy: 0, op: 0, lf: 0, cn: 0, cp: 0, cz: 0, smk: 0, blw: 0, fgr: 0, cfl: 0, seat: 0, sink: 0, sb: 0, sba: 0, slx: 0, rn: 0, jy: 0, am: 0, hb: 0, sp: 0, sbl: 1, ho: 0, hoa: 0, hg: 0, hh: 0, fj: 0, dis: 0 };
const SIX_POSES = (function () {
  const P = {};
  // standing by: one hand on his hip holding the coat open, the pistol lying back on his shoulder
  P.idle = { ff: 8, fb: -3, lean: -1, tip: -6, rEx: -9, rEy: -21, rHx: -6, rHy: -27, wa: -146, gs: -1, lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1 };
  P.home = Object.assign({}, P.idle);
  // ready: side-on, the pistol up beside his cheek
  P.ready = { ff: 9, fb: -7, drop: 2, lean: -1, tip: 0, rEx: -4, rEy: -20, rHx: 4, rHy: -24, wa: -74, lEx: -1, lEy: -21, lHx: -4, lHy: -16 };
  // aimed at: the pistol put away, his hand stopped just above it
  P.hover = { ff: 10, fb: -7, drop: 2, lean: 1, tip: 2, rEx: -12, rEy: -24, rHx: -7.5, rHy: -21, wa: 98, hol: 1, fgr: 1, lEx: 9, lEy: -22, lHx: 8, lHy: -15, face: 2 };
  // an out-of-time cut caught on the barrel
  P.parry = { ff: 7, fb: -8, drop: 3, lean: -3, tip: 0, rEx: 0, rEy: -18, rHx: 8, rHy: -20, wa: -80, lEx: -2, lEy: -22, lHx: -7, lHy: -18, face: 4 };
  P.hurt = { ff: 4, fb: -7, drop: 2, lean: -5, tip: -14, rEx: -8, rEy: -21, rHx: -13, rHy: -25, wa: -118, gs: -0.8, lEx: 7, lEy: -24, lHx: 12, lHy: -27, face: 1 };
  // the party is down: the hat off, held out wide, a bow from the waist
  P.bow = { ff: 10, fb: -5, drop: 1, lean: 8, tip: 26, rEx: -9, rEy: -19, rHx: -6, rHy: -14, wa: 98, hol: 1, lEx: 10, lEy: -22, lHx: 4, lHy: -20, lf: 1, face: 3 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, SIX_BASE, P[n]);
  return P;
})();
const sixPoseAdd = (n, o) => { SIX_POSES[n] = Object.assign({}, CAST_BASE, SIX_BASE, o); };

// ---------------------------------------------------------------- his rig
const sixMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), sixOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
// the elbow between s and h for arms of one length, on the side the pose's own elbow e is (part way: the arm turned to us)
function sixElbow(s, h, e) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.hypot(dx, dy) || 0.01, m = sixMix(s, h, 0.5), H = Math.sqrt(Math.max(0, SIX_ARM * SIX_ARM - D * D / 4)), nx = -dy / D, ny = dx / D;
  const k = clamp(((e.x - m.x) * nx + (e.y - m.y) * ny) / Math.max(H, 2), -1, 1);
  return { x: m.x + nx * H * k, y: m.y + ny * H * k };
}
function sixRig(p) {
  const G = castRig(SIX, p); if (p.hg > 0) G.handL = sixMix(G.handL, sixHat(G, p, 8, 1), p.hg);
  G.elR = sixElbow(G.sR, G.hand, G.elR); G.elL = sixElbow(G.sL, G.handL, G.elL);
  return G;
}
// a point of the 16-wide head map after the head's tip
const sixTip = a => Math.round(a / 8) * 8;
function sixOnHead(G, tip, x, y) {
  const a = sixTip(tip) * D2R, dx = x - 8, dy = y - 16;
  return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) };
}
// a point of the hat, dx dy from the middle of its brim
function sixHat(G, p, dx = 0, dy = 0) { const c = sixOnHead(G, p.tip, 7 + (p.hx || 0), 6 + (p.hy || 0)), a = sixTip(p.tip + (p.ht || 0)) * D2R; return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) }; }
// where the hat is: on his head, or held out by the front of its brim; c the middle of the brim, a the way it is turned
function sixHatAt(G, p) { if (!(p.ho > 0.5)) return { c: sixHat(G, p), a: sixTip(p.tip + (p.ht || 0)) }; const a = sixTip(p.hoa), k = a * D2R; return { c: { x: G.handL.x - 8 * Math.cos(k) + Math.sin(k), y: G.handL.y - 8 * Math.sin(k) - Math.cos(k) }, a }; }
const sixHatPt = (H, dx, dy) => { const a = H.a * D2R; return { x: H.c.x + dx * Math.cos(a) - dy * Math.sin(a), y: H.c.y + dx * Math.sin(a) + dy * Math.cos(a) }; };
const sixMuzzle = p => castAt(sixRig(p).hand, p.wa)(20.5, -2.6 * p.gs);
const sixAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });
// put a hand at a point of his art: what its channels must be ('r' near, 'l' far)
function sixReach(p, w, q) { const l = Math.round(p.lean) * 0.6, d = Math.round(p.drop) - Math.round(p.air || 0); return { [w + 'Hx']: q.x - l, [w + 'Hy']: q.y - d }; }
// a gesture: partial poses at their times, eased; what a key leaves out is the pose he was in. Switches flip half way
const SIX_SWITCH = { face: 1, lf: 1, cn: 1, hol: 1, sb: 1 };
function sixPlay(p, T, K) {
  const n = K.length; if (T <= K[0][0] || T >= K[n - 1][0]) return false;
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++;
  const u = clamp((T - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), e = K[i + 1][2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), A = K[i][1] || {}, B = K[i + 1][1] || {}, p0 = Object.assign({}, p);
  for (const c of new Set(Object.keys(A).concat(Object.keys(B)))) { const a = c in A ? A[c] : p0[c], b = c in B ? B[c] : p0[c]; p[c] = SIX_SWITCH[c] ? (u > 0.5 ? b : a) : lerp(a, b, f); }
  return true;
}

// ---------------------------------------------------------------- the pistol, the holster, the sabre, a coin
// H the hand on its grip, aimed along ang; s which way up (gs); open: the cylinder swung out to the side
function sixGun(H, ang, R, s, open = 0, sink = 0) {
  const L = lerp(19, 9, sink);
  const at0 = castAt(H, ang), at = (k, w = 0) => at0(k, w * s), mid = -2.3 * s;
  prPart(); prCap(at(0, -1.4), at(-2.4, 3.2), 1.5, 1.9, R.leather); prDot(at(-1.4, 1.4), R.leather.h); prDot(at(-2.4, 3.8), R.brass.l);
  prPart(); prCap(at(6, -2.6), at(L, -2.6), 1.35, 1.2, R.iron); prLine(at(7, -3.4), at(L - 1, -3.4), R.iron.h, true);
  if (sink < 0.5) { prPart(); prCap(at(8, -0.7), at(13, -0.9), 0.7, 0.6, R.brass); }
  if (sink < 0.3) { prPart(); prCap(at(L - 0.4, -4), at(L - 0.4, -1.2), 1, 1, R.brass); prDot(at(L - 0.6, -4.8), R.brass.h); }
  prPart(); prCap(at(-0.6, -2.2), at(6.4, -2.2), 1.9, 1.6, R.iron);
  if (open > 0.3) { // swung out below the frame: its face turned to us, six chambers in a ring
    const c = at0(3.2, mid + s * 5.4 * open); prPart(); prCap(at(5.4, -1), c, 0.7, 0.7, R.iron);
    prPart(); prEll(c, 3.5, 3.5, R.brass); for (let i = 0; i < 6; i++) { const a = (i * 60 + 30 + (open > 1 ? (open - 1) * 900 : 0)) * D2R; prDot({ x: c.x + Math.cos(a) * 2.1, y: c.y + Math.sin(a) * 2.1 }, R.iron.d); }
  } else {
    const q = (k, w) => at0(k, mid + w);          // (round, so it stays as wide however the pistol is rolled)
    prPart(); prPoly([q(1, -3.1), q(6, -3.1), q(6.8, 0), q(6, 3.1), q(1, 3.1), q(0.4, 0)], R.brass, 0.95);
    for (const w of [-1.9, 0, 1.9]) { prLine(q(1.8, w), q(4.8, w), R.brass.d, true); prDot(q(5, w), R.iron.d); }
    prLine(q(1.6, -2.7 * Math.sign(s || 1)), q(5.4, -2.7 * Math.sign(s || 1)), R.brass.h, true);
  }
  prPart(); prCap(at(-1, -3.4), at(-2.6, -5.8), 0.8, 0.7, R.iron); prDot(at(-3, -6), R.iron.h);
  prPart(); prNoRim(); prChain([at(3.4, 0.6), at(2.8, 2.4), at(1, 2.4)], [0.5, 0.5, 0.5], R.brass);
}
// the holster on his near hip, low and tied down; with the pistol in it, the grip and the hammer stand out of its mouth
const SIX_HOL = { x: -6.5, y: 4.5 };          // (its mouth, from the middle of the hips)
function sixHolster(a, ang, R, full) {
  const at = castAt(a, ang);
  if (full) { prPart(); prCap(at(1, 0), at(-3.4, 1.2), 1.4, 1.5, R.leather); prPart(); prCap(at(-3.6, 1), at(-5.4, 2.8), 1.4, 1.7, R.leather); prDot(at(-5, 2), R.leather.h); prDot(at(-6, 3), R.brass.l); prPart(); prCap(at(-2.4, -1.6), at(-4.4, -2.6), 0.8, 0.7, R.iron); prDot(at(-4.6, -2.8), R.iron.h); prPart(); prCap(at(-0.6, -1), at(-0.6, 1.4), 1.6, 1.4, R.brass); }
  prPart(); prPoly([at(-0.4, -2.2), at(-0.4, 2), at(4, 1.8), at(8, 1), at(8, -0.9), at(4, -1.8)], R.leather, 0.8); prLine(at(0.2, -2), at(0.2, 1.6), R.leather.h, true); prDot(at(7.4, 0), R.brass.l); prDot(at(3, 0), R.brass.l);
}
// the sabre in its scabbard, hung from the belt behind him
function sixScabbard(a, ang, R, hilt) {
  const at = castAt(a, ang); prPart(); prChain([at(0), at(8, 1), at(16, 3), at(21, 5)], [1.5, 1.5, 1.3, 1], R.leather); prDot(at(9, 0.4), R.brass.l); prPart(); prCap(at(18.6, 4), at(21.6, 5.4), 1.2, 0.9, R.brass); prPart(); prCap(at(0.4), at(1.8), 1.8, 1.8, R.brass);
  if (hilt) { prPart(); prCap(at(-1), at(-6, 1), 1, 1, R.leather); prPart(); prNoRim(); prChain([at(-1, 2), at(-4, 4), at(-7, 2)], [0.6, 0.6, 0.6], R.brass); prDot(at(-7, 1), R.brass.h); }
}
// the sabre drawn: a short curved blade, its edge on the outside of the bow, and a brass guard round his knuckles
const SIX_BLADE = 25, sixBladeAt = (H, ang, l = 1) => { const at = castAt(H, ang); return k => at(2 + (SIX_BLADE - 2) * k * l, (-3.4 * Math.sin(Math.PI * k * 0.62) + 4.6 * k * k) * (0.4 + 0.6 * l)); };
function sixSabre(H, ang, R, l = 1) {
  const at = castAt(H, ang), B = sixBladeAt(H, ang, l), n = 9, P = Array.from({ length: n }, (_, i) => B(i / (n - 1)));
  prPart(); prChain(P, P.map((_, i) => (i < n - 2 ? 1.15 - 0.03 * i : i === n - 2 ? 0.8 : 0.45)), R.steel);
  for (let i = 0; i < n - 1; i++) prLine(sixOff(P[i], 0, -0.6), sixOff(P[i + 1], 0, -0.6), R.steel.h, true);
  prPart(); prCap(at(-3.4), at(1.4), 1.1, 1.1, R.leather); prPart(); prCap(at(1.8, -2.4), at(1.8, 2.6), 0.9, 0.9, R.brass); prPart(); prNoRim(); prChain([at(1.6, 2.6), at(-1.4, 3.6), at(-3.8, 1.2)], [0.7, 0.7, 0.7], R.brass); prDot(at(-0.6, 3.2), R.brass.h);
}
// a brass coin at c, turned by phi: flat on, a disc with a bright face; edge on, a line
function sixCoin(c, phi, R) {
  const k = Math.abs(Math.sin(phi)), n = k > 0.75 ? 2 : k > 0.35 ? 1 : 0; prPart();
  for (let y = -n; y <= n; y++) for (let x = -2; x <= 2; x++) { if (Math.abs(x) + Math.abs(y) > (n === 2 ? 3 : 2)) continue; prDot(sixOff(c, x, y), x + y < 0 || n === 0 ? R.brass.h : x + y < 2 ? R.brass.l : R.brass.m); }
}

// a little bottle held by its body, its neck along ang (c: which, by SIX_BOTTLE in sixshot2-fx.js)
const SIX_GLASS = ['glassR', 'glassG', 'glassB', 'glassH'];
function sixBottle(H, ang, c, R) {
  const at = castAt(H, ang), G = R[SIX_GLASS[Math.round(c)] || SIX_GLASS[0]]; prPart(); prCap(at(-1.6), at(2.4), 2.5, 2.3, G); for (const k of [-0.6, 0.4, 1.4]) prDot(at(k, -1.4), G.h);
  prPart(); prCap(at(4.4), at(6), 1, 1, R.bone); prPart(); prCap(at(6.8), at(7.8), 1, 1, R.leather);
}

const SIX_FREE = {};          // (when each of them was last left alone: his idle starts from there)
ART.sixshot = {
  rest: 'idle', mirror: true, wonPose: 'bow', poses: SIX_POSES,
  face: { x: 1, y: -33 }, hitY: 24, hitX: 5, tall: 56, mass: 1, stepSfx: 'sixStep',
  shoulder: p => sixRig(p).sR,
  draw(p, st, o = {}) {
    if (p.ho > 0.5 && !(p.lf > 0.5)) p = Object.assign({}, p, { lf: 1 });          // (his hat is in that hand, whatever hits him)
    const ch = castRamps(SIX), R = SIX.R, G = sixRig(p), A = ART.sixshot, CL = o.cloth || clothRest(A.cloth(p, 0)), y0 = G.hipY, hip = { x: 0, y: y0 };
    prBegin(-100, -125, 100, 16);
    { const C = CL.sc, q = C[C.length - 1]; sixScabbard(C[0], Math.atan2(q.y - C[0].y, q.x - C[0].x) / D2R, R, !(p.sb > 0.5)); }
    // the coat: the far skirt, then the front held open on its red lining
    const low = clamp((G.drop - 8) / 5, 0, 1);          // (sat on the floor: the skirts lie flat behind him)
    const tail = (P, W, w, ph) => { const w1 = lerp(w, 2.2, low), w0 = lerp(2.6, 2, low); prPart(); prRibbon(P.map(q => sixOff(q, 2.4, 0)), w0 + 0.4, w1 + 1.2, R.wine, { phase: ph }); prPart(); prRibbon(P, w0, w1, W, { phase: ph }); };
    tail(CL.ft, R.nightF, 5, 2.1);
    { const F = CL.fp, n = F.length, e = F[n - 1], k = p.op, a = sixOff(G.sL, 2, 1), b = sixMix({ x: 5, y: y0 - 4 }, sixOff(G.elL, 2, 0), k);
      const pts = [a, b].concat(F.slice(1), [{ x: e.x - 3.5, y: e.y + 1.6 }, { x: e.x - 5.5, y: e.y - 0.6 }, { x: 4, y: y0 + 1 }, { x: 3, y: y0 - 4 }]);
      prPart(); prPoly(pts, R.wine, 0.6); prStrokes(R.wine, 1.4, { len: 9, wid: 1, seed: 9, clump: 0.2 });
      for (let i = 0; i < n - 1; i++) prLine(i ? F[i] : b, F[i + 1], R.night.l); }
    // an arm: a night sleeve, a turned-back red cuff, lace at the wrist
    const hand = (h, far, spread) => {
      if (spread > 0.3) { prPart(); prCap(sixOff(h, -1.4, -0.4), sixOff(h, 1.6, -0.2), 1.1, 1.1, R.skin); for (const [x, y] of [[-2, 2], [0, 2.6], [2, 2]]) { prPart(); prNoRim(); prCap(sixOff(h, x * 0.6, 0.6), sixOff(h, x * (0.7 + 0.3 * spread), y * spread), 0.6, 0.5, R.skin); } }
      else { prPart(); prEll(h, 1.6, 1.5, R.skin); if (!far) prDot(sixOff(h, -0.6, -0.8), R.skin.h); }
    };
    const arm = (s, e, h, far) => {
      const W = far ? R.nightF : R.night, r = far ? 2 : 2.1, c = sixMix(e, h, 0.45), d = sixMix(e, h, 0.75);
      prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, c, r - 0.2, r, W);
      prPart(); prCap(c, d, 2.1, 2.6, R.wine); prDot(sixMix(c, d, 0.5), R.brass.l); prPart(); prEll(sixMix(d, h, 0.4), 1.8, 1.6, R.glove);
    };
    const farArm = () => {
      const H = G.handL; if (p.sb > 0.5) sixSabre(H, p.sba, R, p.sbl); if (p.bt > 0.5) sixBottle(sixOff(H, 0.6, -(p.bz || 0)), -90 - 95 * clamp(-(p.tip + 10) / 14, 0, 1) + (p.bz > 1 ? p.bz * 24 : 0), p.btc || 0, R);
      if (p.cn > 0.5) { // the hand held flat, knuckles up, a coin walking over them and back underneath
        const u = ((p.cp % 1) + 1) % 1, over = u < 0.72, k = over ? u / 0.72 : (u - 0.72) / 0.28;
        if (p.cn < 1.5 && !over) sixCoin({ x: H.x + lerp(-3, 3.4, k), y: H.y + 2 }, 0, R);
        arm(G.sL, G.elL, H, true); prPart(); prCap(sixOff(H, -2, 0.2), sixOff(H, 3, -0.2), 1.2, 1, R.skin); for (const x of [-1, 1, 3]) prDot(sixOff(H, x, -1), R.skin.h);
        if (p.cn > 1.5) sixCoin({ x: H.x + 1, y: H.y - 2 - p.cz }, p.cp * TAU * 4, R); else if (over) sixCoin({ x: H.x + lerp(3.6, -3, k), y: H.y - 2.4 - Math.abs(Math.sin(k * 3 * Math.PI)) * 1.4 }, k * 3 * Math.PI, R);
      } else { arm(G.sL, G.elL, H, true); hand(H, true, p.lfg || 0); if (p.cy > 0.9 && p.lf > 1.5 && H.x > 1) { prPart(); prNoRim(); prCap(sixOff(H, -0.4, -2), sixOff(H, 0.2, -4), 0.8, 0.6, R.brass); } }          // (a round between his fingers)
    };
    if (!(p.lf > 0.5)) farArm();
    castLeg(G.back, R.legF, R.boot, { r: 2, boot: 0 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0 });
    for (const L of [G.back, G.front]) { prPart(); prCap(sixOff(L.K, -2.2, 0.4), sixOff(L.K, 2.4, -0.4), 1.2, 1.2, R.leather); prDot(sixOff(L.F, -2.6, 0), R.brass.h); }
    // thrown out wide (Coat Tail): the whole back of it between the two skirts, the lining showing along its edge
    if (p.sp > 0.05) {
      const N = CL.nt, F = CL.ft, n = N.length, k = p.sp, top = sixMix(N[0], sixOff(G.sR, -2, 1), 0.85), out = (q, w) => ({ x: lerp(hip.x - 3, q.x, 1 + 1.3 * k * w), y: lerp(y0, q.y, 1 + 0.5 * k * w) });
      const up = N.map((q, i) => { const w = i / (n - 1), o = out(q, w); return { x: o.x, y: o.y - 26 * k * Math.sin(w * Math.PI * 0.66) }; }), dn = F.map((q, i) => out(q, i / (n - 1)));
      const a = up[n - 1], b = dn[n - 1], hem = Array.from({ length: 7 }, (_, i) => { const w = (i + 1) / 8, c = sixMix(a, b, w); return { x: c.x - 3.5 * Math.sin(w * Math.PI) - (i % 2 ? 1.6 : 0), y: c.y }; });
      prPart(); prPoly([top].concat(up.slice(1), hem, dn.slice(1).reverse(), [{ x: hip.x - 2, y: y0 + 2 }]), R.night, 0.8);
      for (let i = 0; i < 4; i++) { const w = (i + 0.6) / 4.4, e = sixMix(a, b, w), s = sixMix(top, hip, 0.3 + 0.5 * w), m = sixMix(s, e, 0.55); prLine(s, sixOff(m, 0, -2 + i), R.night.d, true); prLine(sixOff(m, 0, -2 + i), e, R.night.d, true); prLine(sixOff(m, 0, -3 + i), sixOff(e, 1, -1), R.night.h, true); }
      prPart(); prNoRim(); prChain([a].concat(hem, [b]), Array(hem.length + 2).fill(1), R.wine);
    }
    tail(CL.nt, R.night, 5.2, 0.4);
    const hm = sixOff(hip, SIX_HOL.x + G.lean * 0.05, SIX_HOL.y), ha = 98 - 70 * low;
    castTorso(SIX, G, SIX.torso, ch);
    const gun = () => sixGun(G.hand, p.wa, R, p.gs, p.cy, p.sink || 0), into = p.sink > 0.15 && !(p.hol > 0.5);
    if (into) gun();
    sixHolster(hm, ha, R, p.hol > 0.5);
    // the feather, long and curled back off the band; then his head, the hat on it
    const hatH = sixHatAt(G, p), held = p.ho > 0.5, feather = () => { const P = CL.pl, n = P.length - 1; prPart();
      for (let i = 0; i < 60; i++) { const k = i / 59, j = Math.min(n - 1, Math.floor(k * n)), q = sixMix(P[j], P[j + 1], k * n - j), L = 1 + 5.5 * Math.sin(Math.PI * Math.pow(k, 0.7)) + (hash2(i, 2, 6) < 0.3 ? -1.4 : 0);
        for (let d = -L * 0.45; d <= L; d += 0.5) prDot({ x: q.x - Math.abs(d) * 0.75, y: q.y + d * 0.9 }, d < -L * 0.2 ? R.wine.l : Math.abs(d) < 0.6 ? R.wine.h : (i + Math.floor(d)) % 4 === 0 ? R.wine.d : d < L * 0.5 ? R.wine.l : R.wine.m); }
      for (let i = 0; i < n; i++) prLine(P[i], P[i + 1], R.wine.h, true); };
    const hat = () => { const x = Math.round(hatH.c.x), y = Math.round(hatH.c.y); prPart(); prArtRot(SIX.hat, ch, x - 11, y - 9, hatH.a, x, y);
      if (p.hh > 0.5) { const q = sixHatPt(hatH, 1, -6); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) prDot(sixOff(q, i, j), i || j ? R.leather.d : R.iron.d); if (p.hh > 1.5) { const e = sixHatPt(hatH, 1.5, -10.5 - (p.hh - 2)); prPart(); prCap(q, e, 1, 0.9, R.skin); prDot(sixOff(e, 0, -0.6), R.skin.h); } } };
    if (!held) feather();
    const X = Math.round(G.headX);
    prPart(); prArtRot(SIX.heads[clamp(Math.round(p.face || 0), 0, 6)], ch, X - 4, G.headY + 1, sixTip(p.tip), X + 8, G.headY + 16);
    if (!held) hat();
    { const c = { x: X + 9, y: G.headY + 17.5 }, J = CL.jb, q = J[J.length - 1]; prPart(); prPoly([sixOff(c, -2.4, -0.4), sixOff(c, 2.4, -0.4), sixOff(c, 2.8, 1.6), sixOff(q, 1.6, 0), sixOff(q, -0.6, 0.6), sixOff(c, -2.4, 2)], R.bone, 0.6); prLine(c, q, R.bone.d, true); prDot(sixOff(c, 0.4, 0), R.wine.h); }          // (lace at his throat)
    if (p.lf > 0.5 && p.lf < 1.5) { farArm(); if (held) { feather(); hat(); } }
    if (!(p.hol > 0.5) && !into && !(p.dis > 0.5)) gun();
    arm(G.sR, G.elR, G.hand, false); hand(G.hand, false, p.fgr);
    prPart(); prEll(sixOff(G.sR, 0, 0.6), 2.9, 2.3, R.night); prDot(sixOff(G.sR, -1, -1), R.brass.l); prDot(sixOff(G.sR, 1, -1), R.brass.l);
    if (p.lf > 1.5) { farArm(); if (held) { feather(); hat(); } }
    sprKeep(st, true, o.tint, '#ffd8c8');
  },
  cloth(p, t) {
    const G = sixRig(p), y = G.hipY, fwd = clamp(p.lean / 5, 0, 1), f = p.cfl || 0, se = p.seat || 0, lo = clamp((p.drop - 8) / 5, 0, 1), HH = sixHatAt(G, p), a = sixHatPt(HH, -3, -5), T = HH.a, el = sixOff(G.elL, 2, 0), k = p.op;
    return {
      pl: { at: a, dir: 228 + T + 55 * (p.fj || 0), n: 8, seg: 3.4, droop: 0.62, K: 30, Z: 0.62, wave: 3, wf: 1.9, bend: 24, front: 40 },
      nt: { at: { x: -4, y: y + 0.5 }, dir: 100 + 14 * fwd + 58 * f + 24 * se + 64 * lo, n: 8, seg: 2.15, droop: 0.5, K: 11, Z: 0.34, wave: 3 + 5 * f, wf: 2 + 5 * f, bend: 40, front: 6 },
      ft: { at: { x: -2, y: y + 0.5 }, dir: 112 + 14 * fwd + 66 * f + 16 * se + 56 * lo, n: 8, seg: 2.1, droop: 0.5, K: 9, Z: 0.34, wave: 3 + 5 * f, wf: 1.7 + 5 * f, bend: 40, front: 6 },
      fp: { at: { x: lerp(5, el.x, k), y: lerp(y - 4, el.y, k) }, dir: lerp(88, 80, k) + 30 * f, n: 5, seg: lerp(3.4, 4, k), droop: 0.2, K: 12, Z: 0.34, wave: 3, wf: 1.8, bend: 40, front: 30 },
      sc: { at: { x: -3, y: y - 1 }, dir: 136 + 10 * fwd + 24 * f, n: 2, seg: 20, droop: 0, K: 14, Z: 0.3, wave: 0.6, wf: 1.5, bend: 70, front: 10 },
      jb: { at: { x: G.headX + 9, y: G.headY + 17.5 }, dir: 88, n: 3, seg: 2.6, droop: 0.2, K: 14, Z: 0.3, wave: 2, wf: 2.2, bend: 60, front: 20 },
    };
  },
  // struck: thrown back on his heels, the pistol flung up; an out-of-time cut is caught on its barrel
  hurt(h) {
    const H = SIX_POSES[h.parry ? 'parry' : 'hurt'], o = {};
    for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'gs', 'cy', 'hol', 'lEx', 'lEy', 'lHx', 'lHy', 'op', 'lf', 'face', 'cn', 'cz', 'smk', 'blw', 'fgr']) o[c] = H[c];
    return o;
  },
  // Standing by: a man with an audience, on a 22 s loop:
  //  - a coin walks over his knuckles and back, goes up off his thumb, and is caught without a look;
  //  - the pistol comes down off his shoulder: the cylinder out, a look, a spin of it, and snapped shut with the wrist;
  //  - the muzzle brought up to his mouth, and the smoke blown off it;
  //  - the brim pushed up with a thumb.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    // (each time he is left alone he starts on one of the four, never half way through one)
    const s0 = ctx ? Math.max(ctx.since || 0, SIX_FREE[id] <= t ? SIX_FREE[id] : 0) : 0, T = (t - s0 + (ctx ? [0.2, 7.4, 13.4, 17.7][Math.floor(hash2(Math.round(s0 * 30), id, 921) * 4) % 4] : 0)) % 22, q = Math.floor(T * 30) / 30;
    const C = { lf: 1, cn: 1, op: 0, lEx: 8, lEy: -20, lHx: 13, lHy: -24, lean: 0, tip: 4, face: 4 }, cU = Object.assign({}, C, { cn: 2, lHy: -27, tip: -14, face: 0 });
    if (sixPlay(p, q, [[1.2, null], [1.65, C], [4.9, C], [5.02, Object.assign({}, C, { lHy: -21.5 })], [5.14, cU, 'out'], [5.7, Object.assign({}, cU, { lHy: -25, lHx: 12 })], [5.86, Object.assign({}, cU, { lHx: 11.5, lHy: -25, tip: -10, face: 2 })], [5.98, Object.assign({}, C, { cn: 0, lHx: 11, lHy: -22, tip: -8, face: 2 }), 'out'], [6.35, { lf: 1, cn: 0, op: 0, lEx: 8, lEy: -20, lHx: 10, lHy: -21, tip: -8, face: 2 }], [6.8, null]])) {
      if (q < 4.95) { const k = castKeys(q, [[1.65, [0]], [2.9, [0.72]], [3.15, [1]], [4.4, [1.72]], [4.65, [2]], [4.9, [2.3]]])[0]; p.cp = k; p.lHy += 0.5 * Math.sin(k * 20); }
      else if (p.cn > 1.5) { const k = clamp((q - 5.08) / 0.86, 0, 1); p.cz = 26 * 4 * k * (1 - k) * 0.9; p.cp = k; }
    }
    // the pistol: held low before him, its cylinder out
    const O = { gs: 1, wa: -28, rEx: -4, rEy: -20, rHx: 3, rHy: -21, cy: 0, lean: 1, tip: 8, face: 4 }, Oo = Object.assign({}, O, { cy: 1, wa: -44, tip: 14, rHy: -22, lEx: 8, lEy: -19, lHx: 9, lHy: -20, lf: 1, op: 0 });
    if (sixPlay(p, q, [[8.2, null], [8.62, Object.assign({}, O, { wa: -8 })], [8.82, O], [8.94, Object.assign({}, Oo, { wa: -62 }), 'out'], [9.15, Oo], [9.9, Oo], [10.0, Object.assign({}, Oo, { lHx: 10.5, lHy: -24 }), 'out'], [10.9, Object.assign({}, Oo, { lHx: 10, lHy: -21, cy: 2 }), 'out'], [11.25, Object.assign({}, Oo, { cy: 1, lHx: 9, lHy: -18 })], [11.4, Object.assign({}, O, { cy: 1, wa: -20, lEx: 8, lEy: -20, lHx: 7, lHy: -17 })], [11.5, Object.assign({}, O, { wa: -66, rHy: -23, tip: 0, face: 2 }), 'out'], [11.85, Object.assign({}, O, { wa: -50, tip: -4, face: 2 })], [12.35, null]])) p.cy = p.cy > 1 ? p.cy : p.cy;
    // the muzzle up to his mouth
    const M = { gs: 1, wa: -80, rEx: -2, rEy: -18, rHx: 7.5, rHy: -14.5, lean: 0, tip: 2, smk: 1, face: 4 };
    if (sixPlay(p, q, [[14.2, null], [14.75, M], [15.1, M], [15.3, Object.assign({}, M, { tip: -10, lean: -2, face: 3 })], [15.46, Object.assign({}, M, { tip: 8, lean: 2, face: 5, blw: 1, rHx: 8 }), 'out'], [15.95, Object.assign({}, M, { tip: 10, lean: 2, face: 5, blw: 1, rHx: 8 })], [16.1, Object.assign({}, M, { tip: 0, smk: 0, face: 2 })], [16.4, Object.assign({}, M, { tip: -4, smk: 0, face: 2 })], [16.95, null]]) && T < 14.5) p.smk = 0;
    // the brim
    if (q > 18.4 && q < 20.6) {
      const G = sixRig(p), at = a => sixReach(p, 'l', a), b = sixHat(G, p, 8, 1), U = Object.assign({ lf: 1, op: 0, lEx: 9, lEy: -23 }, at(b));
      const up = Object.assign({}, U, at({ x: b.x - 1.5, y: b.y - 4 }), { ht: -14, hx: -1, hy: 1, tip: -8, face: 2 });
      sixPlay(p, q, [[18.4, null], [18.8, U], [18.95, U], [19.12, up, 'out'], [19.7, up], [20.15, { ht: -6, face: 2 }], [20.6, null]]);
    }
  },
  // (js/view.js asks every frame) what shows on him besides the pose, eased here over whatever he was doing: his hand
  // over the holster while the player aims at him; the hat a blow has knocked crooked, put straight before anything
  // else, between one hit of a string and the next; after a miss of his own, the look he gives the pistol, and two slaps.
  state(v, p, t, a) {
    const dt = clamp(t - (v.sxT == null ? t : v.sxT), 0, 0.1), arr = View.arriveOf && View.F.arrive && View.F.arrive[v.u.id] != null && t < View.F.arrive[v.u.id] + ARRIVE.sixshot.len, hit = v.react && t >= v.react.t0, busy = !!a || v.u.down || hit || arr;
    if (v.sxT == null || t < v.sxT - 1e-6) { v.sxSee = 0; v.sxK = 0; v.sxFix = null; } v.sxT = t;
    const go = (k, on, s) => (v[k] = clamp((v[k] || 0) + (on ? dt : -dt) / s, 0, 1)), st = k => Math.floor(k * 15) / 15;
    // aimed at: the pistol swings over once on its way down into the holster, and the hand comes back up off it
    const aimed = !busy && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id) || v.sxAimTest), see = st(go('sxSee', aimed, 0.62));
    if (see > 0) {
      const H = SIX_POSES.hover, b = Object.assign({}, p), C = ['ff', 'fb', 'lean', 'tip', 'rEx', 'rEy', 'lEx', 'lEy', 'lHx', 'lHy', 'op', 'drop'], k = smooth(clamp(see / 0.7, 0, 1));
      for (const c of C) p[c] = lerp(b[c], H[c], k);
      const D = { x: -7, y: -17.5 }, put = smooth(clamp(see / 0.62, 0, 1)), off = smooth(clamp((see - 0.68) / 0.32, 0, 1));
      p.rHx = lerp(lerp(b.rHx, D.x, put), H.rHx, off); p.rHy = lerp(lerp(b.rHy, D.y, put) - 3 * Math.sin(put * Math.PI), H.rHy, off); p.wa = lerp(b.wa, 98, put); p.gs = lerp(b.gs, 1, clamp(see / 0.3, 0, 1));
      p.hol = see > 0.64 ? 1 : 0; p.sink = smooth(clamp((put - 0.72) / 0.28, 0, 1)); p.fgr = off; p.cn = 0; p.cy = 0; p.smk = 0; p.blw = 0; p.lf = 0; if (see > 0.5) p.face = 2;
    }
    // the hat: a hit knocks it one way or the other, and leaves it there
    if (v.hit && v.hit !== v.sxHit && !v.hit.parry) {
      v.sxHit = v.hit;
      if ((v.hit.amp || 0) > 1.5) { const n = v.sxN = (v.sxN || 0) + 1, fw = n % 2 === 0; v.sxFrom = v.sxHat || { ht: 0, hx: 0, hy: 0 }; v.sxTo = fw ? { ht: 22, hx: 1, hy: 2 } : { ht: -28, hx: -2, hy: 1 }; v.sxHitT = t + (v.hit.hold || 0); v.sxFix = null; v.sxK = 1; Sfx.play('sixHat', v.hit.hold || 0); }
    }
    if (v.sxK && !v.u.down) {
      const s = t - v.sxHitT; let h, g = 0, fx = 9;
      if (v.sxFix == null) { const k = easeOut(clamp(s / 0.09, 0, 1)), wob = Math.sin(clamp(s, 0, 0.4) * 22) * 5 * Math.max(0, 1 - s / 0.35); h = { ht: lerp(v.sxFrom.ht, v.sxTo.ht, k) + (s > 0 ? wob * k : 0), hx: lerp(v.sxFrom.hx, v.sxTo.hx, k), hy: lerp(v.sxFrom.hy, v.sxTo.hy, k) }; if (s > 0.2 && !a && !arr) { v.sxFix = t; v.sxFrom = h; } }
      if (v.sxFix != null) {
        const u = Math.floor((t - v.sxFix) * 30) / 30, k = smooth(clamp((u - 0.15) / 0.13, 0, 1)), F = v.sxFrom; h = { ht: lerp(F.ht, 0, k), hx: lerp(F.hx, 0, k), hy: lerp(F.hy, 0, k) };
        fx = u; g = a ? 0 : u < 0.15 ? smooth(u / 0.15) : u < 0.46 ? 1 : 1 - smooth((u - 0.46) / 0.28);
        if (u > 0.76) { v.sxK = 0; v.sxFix = null; h = { ht: 0, hx: 0, hy: 0 }; }
      }
      // (hit again with his hand up there: it comes down with the blow, not all at once)
      g = v.sxG = Math.max(g, (v.sxG || 0) - dt / 0.14);
      if (g > 0) {
        const G = sixRig(p), pp = Object.assign({}, p, { ht: p.ht + h.ht, hx: p.hx + h.hx, hy: p.hy + h.hy }), T = sixReach(p, 'l', sixHat(G, pp, 8, 1)); p.lHx = lerp(p.lHx, T.lHx, g); p.lHy = lerp(p.lHy, T.lHy, g); p.lEx = lerp(p.lEx, 10, g); p.lEy = lerp(p.lEy, -24, g); p.op = lerp(p.op, 0, g); p.cn = 0; if (g > 0.4) { p.lf = 1; if (!hit) p.face = 6; } if (fx < 0.3) p.tip += 6 * g;
      }
      v.sxHat = h; p.ht += h.ht; p.hx += h.hx; p.hy += h.hy;
    } else if (v.u.down && v.sxHat) { if (v.sxDown == null) v.sxDown = t; const k = 1 - smooth(clamp((t - v.sxDown) / 0.3, 0, 1)), h = v.sxHat; p.ht += h.ht * k; p.hx += h.hx * k; p.hy += h.hy * k; if (k <= 0) { v.sxHat = null; v.sxK = 0; } }          // (down: the fall's own poses have it from here)
    else v.sxHat = null;
    if (!v.u.down) v.sxDown = null;
    // after a miss (v.sxMiss: when; his shots set it, step 10): the pistol held up in front of his nose, turned over, and slapped twice
    if (v.sxMiss != null && !busy) {
      const u = t - v.sxMiss, L = { gs: 1, wa: -42, rEx: -3, rEy: -19, rHx: 4.5, rHy: -21, tip: 4, lean: 1, face: 6 }, B = Object.assign({}, L, { gs: -1, wa: -50, tip: 10 });
      const up = Object.assign({}, L, { op: 0, lf: 2, lEx: 12, lEy: -27, lHx: 14, lHy: -36, face: 4, tip: 4 }), hit = Object.assign({}, up, { wa: -30, lEx: 12, lEy: -22, lHx: 10, lHy: -26.5, rHy: -18.5, tip: 14, lean: 2 });
      if (u > 3) v.sxMiss = null;
      else sixPlay(p, Math.floor(u * 30) / 30, [[0, null], [0.42, L], [0.9, L], [1.08, B], [1.45, B], [1.68, up], [1.76, hit, 'in'], [1.9, up, 'out'], [1.98, hit, 'in'], [2.16, Object.assign({}, up, { lHx: 11, lHy: -25 }), 'out'], [2.5, Object.assign({}, L, { lf: 0, face: 2, tip: -4 })], [3, null]]);
    }
    if (see > 0 || v.sxK || v.sxMiss != null) SIX_FREE[v.u.id] = t;
    // smoke off the muzzle, and his breath taking it away
    const n = Math.floor(t * 12);
    if (v.sxPuff !== n) { const first = v.sxPuff == null; v.sxPuff = n; if (!first && p.smk > 0.5 && !(p.hol > 0.5)) { const m = sixAt(v, sixMuzzle(p)), d = View.dirOf(v.u), b = p.blw > 0.5; Fx.kind('sixPuff', { x: m.x, y: m.y - 1, vx: b ? d * (34 + 26 * hash2(n, 1, 901)) : d * 2, vy: b ? -5 + 10 * hash2(n, 2, 902) : -13, r: b ? 2.4 : 1.1, t0: t, life: b ? 0.6 : 0.9, dir: d }); } }
  },
  drawBack: (q, v, t) => sixFence(q, v, t),
};

// ---------------------------------------------------------------- the fence
// A broken stretch of it stands behind him the whole fight: the tall post he sat against is SIX_POST pixels behind where
// he stands. Drawn once as a sprite, in art pixels from that post's foot, +x toward the party.
const SIX_POST = 34, SIX_RAIL = 25;          // (how far back; how high the rail he sits on is)
const SIX_PROPS = {};
function sixFenceArt() {
  if (SIX_PROPS.f) return SIX_PROPS.f;
  castRamps(SIX); const R = SIX.R, st = {};
  prBegin(-112, -62, 60, 10);
  const rail = (a, b, r = 1.7, seed = 1) => { prPart(); prCap(a, b, r, r * 0.9, R.rail, 0.8); prStrokes(R.rail, Math.atan2(b.y - a.y, b.x - a.x), { len: 12, wid: 1, seed, clump: 0.3 }); prLine({ x: a.x, y: a.y - r + 0.4 }, { x: b.x, y: b.y - r * 0.9 + 0.4 }, R.rail.h, true); };
  const post = (x, h, w, lean, seed) => { prPart(); prPoly([{ x: x - w, y: 0 }, { x: x + w, y: 0 }, { x: x + w + lean, y: -h + 2 }, { x: x + lean + 0.5, y: -h }, { x: x - w + lean, y: -h + 3 }], R.rail, 0.7); prStrokes(R.rail, Math.PI / 2, { len: 11, wid: 1, seed, clump: 0.3 }); prLine({ x: x - w + lean, y: -h + 3 }, { x: x - w, y: -1 }, R.rail.h, true); };
  // back along the fence, away from the party: one rail still up, one with an end on the ground
  post(-62, 38, 2.2, -2, 5); post(-104, 30, 2, 3, 8);
  rail({ x: -62, y: -25 }, { x: -2, y: -24 }, 1.7, 3); rail({ x: -56, y: -1.5 }, { x: 0, y: -10 }, 1.6, 4); rail({ x: -104, y: -23 }, { x: -62, y: -24 }, 1.6, 6); rail({ x: -104, y: -10 }, { x: -74, y: -8 }, 1.5, 7);
  // the rail he sits on, out to a short post, and a little past it where it broke
  rail({ x: 0, y: -SIX_RAIL + 1.8 }, { x: 29, y: -SIX_RAIL + 2.2 }, 1.8, 9); rail({ x: 1, y: -10 }, { x: 14, y: -4 }, 1.5, 10);
  for (const [dx, dy] of [[31, -1], [32, 0.4], [30.6, 1.4]]) { prPart(); prNoRim(); prCap({ x: 28, y: -SIX_RAIL + 2.2 + dy * 0.6 }, { x: dx, y: -SIX_RAIL + 2.2 + dy }, 0.8, 0.5, R.rail); }
  post(24, 27, 2, 0.6, 11); post(0, 52, 2.6, 0, 2);
  for (const y of [-24, -10]) { prPart(); prCap({ x: -3, y: y + 0.6 }, { x: 3, y: y - 0.8 }, 0.9, 0.9, R.leather); }          // (rope where the rails are tied on)
  for (const [x, n] of [[0, 5], [24, 4], [-62, 5], [-104, 4]]) for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 1.9; prPart(); prNoRim(); prCap({ x: x + d, y: 1 }, { x: x + d * 1.7, y: -2 - 3 * hash2(i, x, 911) }, 0.6, 0.5, R.rail); }          // (dead grass round their feet)
  sprKeep(st, true, null, '#e8c8b8');
  return (SIX_PROPS.f = st);
}
const SIX_FY = -6;          // (the fence stands this much further up the stage than he does)
function sixFence(q, v) {
  const d = View.dirOf(v.u), st = sixFenceArt(), x = Math.round(v.u.x - d * SIX_POST), y = Math.round(v.u.y + SIX_FY), a = 1;          // (it stays up when he is gone: FX_KINDS.sixFence)
  q.globalAlpha = 0.4 * a; q.fillStyle = '#05060c'; for (const [dx, w] of [[0, 7], [24, 5], [-62, 6], [-104, 5]]) { q.fillRect(Math.round(x + d * dx) - w, y, w * 2, 1); q.fillRect(Math.round(x + d * dx) - w + 2, y + 1, w * 2 - 4, 1); }
  q.globalAlpha = a; q.save(); q.translate(x, y); if (d < 0) q.scale(-1, 1); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); q.globalAlpha = 1;
}

FX_KINDS.sixFence = (q, e) => sixFence(q, e.v);

// ---------------------------------------------------------------- smoke
const SIX_SMOKE = ['#3a3640', '#625e6a', '#8e8a96', '#bab6c0'];
const sixPx = (q, x, y, c, a = 1, w = 1, h = 1) => { if (a <= 0.05) return; q.globalAlpha = Math.ceil(clamp(a, 0, 1) * 5) / 5; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// one curl of powder smoke: it rises or is blown, opens out, and goes thin from the middle
FX_KINDS.sixPuff = function (q, e, u, dt) {
  const r = e.r * (0.6 + 1.5 * u), k = 1 - Math.exp(-dt * 3), x = e.x + e.vx * k / 3 * 1.6 + Math.sin(dt * 7 + e.seed) * 1.2 * u, y = e.y + e.vy * dt, n = Math.ceil(r);
  for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const d = Math.hypot(dx, dy) / r; if (d > 1 || hash2(dx + 9, dy + 9, e.seed) < u * 1.2 - 0.35 + (1 - d) * u * 0.5) continue; sixPx(q, x + dx, y + dy, dy + dx * 0.5 < -r * 0.2 ? SIX_SMOKE[3] : d < 0.6 ? SIX_SMOKE[2] : SIX_SMOKE[1], 0.9 - u * 0.5); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- his entrance and his fall
// HIS ENTRANCE (ARRIVE.sixshot, 3.8 s, star). He is up on the fence rail, his back against the post and one boot on the
// rail, hat over his eyes. The pistol comes up off his knee and pushes the brim back with its barrel: he has a look at
// who it is. A leg swings down, he shoves off, and lands with the coat coming down after him; he stands, gives it a moment
// to settle, and the pistol goes round his finger and up onto his shoulder.
// HIS FALL (FALL.sixshot, 4.5 s). Three steps back on his heels until the post stops him. The pistol goes round once more
// and into the holster. He slides down the post, stretches his legs out, and pulls the hat over his face.
{
  const N = 360;          // (the pistol's angle starts a turn ahead, so it can spin back through the whole of it)
  const R0 = { ff: 12.5, fb: 4.5, ffy: 14.5, fby: 0, air: 10, lean: -3, lEx: 7, lEy: -19, lHx: 5, lHy: -15.5, seat: 1 };
  sixPoseAdd('aSit', Object.assign({}, R0, { tip: 8, ht: 24, hx: 0.5, hy: 4.5, face: 3, rEx: 1, rEy: -22, rHx: 12, rHy: -23.5, wa: 62 + N }));
  sixPoseAdd('aUnder', Object.assign({}, R0, { tip: 4, ht: 24, hx: 0.5, hy: 4.5, face: 3, rEx: 0, rEy: -18, rHx: 6, rHy: -18, wa: -78 + N }));
  sixPoseAdd('aPush', Object.assign({}, R0, { tip: -8, ht: -14, hx: -1, hy: 1, face: 0, rEx: 0, rEy: -20, rHx: 6, rHy: -22, wa: -84 + N }));
  sixPoseAdd('aLook', Object.assign({}, R0, { tip: -2, ht: -14, hx: -1, hy: 1, face: 2, rEx: 0, rEy: -19, rHx: 8, rHy: -21, wa: -58 + N }));
  sixPoseAdd('aGath', { ff: 8, fb: 4, ffy: 2, fby: 0, air: 10, drop: 1, lean: 5, tip: 6, ht: -8, hy: 0.5, rEx: -8, rEy: -20, rHx: -6, rHy: -14, wa: 20 + N, lEx: -2, lEy: -21, lHx: -5, lHy: -15, face: 2 });
  sixPoseAdd('aAir', { ff: 10, fb: -4, ffy: 5, fby: 2, air: 10, lean: 2, tip: 4, ht: -8, hy: 0.5, rEx: -10, rEy: -27, rHx: -15, rHy: -31, wa: -70 + N, lEx: 9, lEy: -31, lHx: 8, lHy: -39, lf: 1, cfl: 1, face: 2 });
  sixPoseAdd('aLand', { ff: 11, fb: -8, drop: 8, lean: 6, tip: 10, ht: -4, rEx: -9, rEy: -22, rHx: -13, rHy: -20, wa: 60 + N, lEx: 10, lEy: -24, lHx: 14, lHy: -19, lf: 1, cfl: 0.4, face: 4 });
  sixPoseAdd('aRise', { ff: 10, fb: -6, drop: 0, lean: -1, tip: -2, ht: -4, rEx: -6, rEy: -20, rHx: -2, rHy: -14, wa: 40 + N, lEx: 6, lEy: -20, lHx: 8, lHy: -13, face: 0 });
  sixPoseAdd('aTwirl', { ff: 9, fb: -4, lean: 0, tip: -6, rEx: -7, rEy: -20, rHx: 4, rHy: -21, wa: 30 + N, gs: 1, lEx: 9, lEy: -22, lHx: 6, lHy: -17, op: 0.5, face: 2 });
  sixPoseAdd('aUp', { ff: 8, fb: -3, lean: -2, tip: -8, rEx: -9, rEy: -21, rHx: -4, rHy: -27, wa: -120, gs: -0.6, lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1, face: 2 });
  // his fall
  sixPoseAdd('fStag', { ff: 4, fb: -6, drop: 1, lean: -5, tip: -10, ht: -20, hx: -1.5, hy: 1.5, rEx: -8, rEy: -22, rHx: -12, rHy: -18, wa: 20, gs: 1, lEx: 8, lEy: -23, lHx: 14, lHy: -22, face: 1 });
  sixPoseAdd('fPost', { ff: 8, fb: 1, drop: 2, lean: -4, tip: -14, ht: -20, hx: -1.5, hy: 1.5, rEx: -8, rEy: -20, rHx: -3, rHy: -16, wa: 10, lEx: 4, lEy: -20, lHx: 6, lHy: -13, face: 3 });
  sixPoseAdd('fBreath', { ff: 8, fb: 1, drop: 3, lean: -3, tip: 4, ht: -20, hx: -1.5, hy: 1.5, rEx: -6, rEy: -19, rHx: 4, rHy: -19, wa: -10, lEx: 4, lEy: -19, lHx: 5, lHy: -13, face: 4 });
  sixPoseAdd('fSpun', { ff: 8, fb: 1, drop: 3, lean: -3, tip: 6, ht: -20, hx: -1.5, hy: 1.5, rEx: -12, rEy: -21, rHx: -7, rHy: -17, wa: 98 + N, sink: 1, lEx: 4, lEy: -19, lHx: 5, lHy: -13, face: 4 });
  sixPoseAdd('fHol', Object.assign({}, SIX_POSES.fSpun, { hol: 1, rHy: -16 }));
  const S = { ff: 16, fb: 9, drop: 14, hol: 1, wa: 98 + N, ht: -20, hx: -1.5, hy: 1.5, rEx: -9, rEy: -18, rHx: -5, rHy: -14.5, lEx: 8, lEy: -19, lHx: 9, lHy: -16 };
  sixPoseAdd('fSit', Object.assign({}, S, { lean: -2, tip: 10, face: 3 }));
  sixPoseAdd('fBack', Object.assign({}, S, { lean: -4, tip: -10, face: 0 }));
  sixPoseAdd('fBrim', Object.assign({}, S, { lean: -4, tip: -8, lEx: 10, lEy: -24, lHx: 9, lHy: -32, lf: 1, face: 2 }));
  sixPoseAdd('fPull', Object.assign({}, S, { lean: -4, tip: 6, ht: 26, hx: 1, hy: 4.5, lEx: 10, lEy: -24, lHx: 9, lHy: -28, lf: 1, face: 3 }));
  sixPoseAdd('fRest', Object.assign({}, S, { fb: 13, lean: -4, tip: 8, ht: 26, hx: 1, hy: 4.5, rEx: -6, rEy: -18, rHx: 3, rHy: -16.5, lEx: 7, lEy: -19, lHx: 5, lHy: -17.5, lf: 1, face: 3 }));
}
// a walk laid over a pose: d pixels gone so far (going down when he goes backwards), w how much of it. The foot on the
// floor stays where it was put
function sixWalk(p, d, stride, w) {
  const foot = ph => { const c = ((ph % 2) + 2) % 2; return c < 1 ? { x: stride * (0.5 - c), up: 0 } : { x: stride * (c - 1.5), up: 3 * Math.sin((c - 1) * Math.PI) }; };
  const a = foot(d / stride + 0.5), b = foot(d / stride + 1.5);
  p.ff += (a.x + 2 - p.ff) * w; p.fb += (b.x - p.fb) * w; p.ffy += a.up * w; p.fby += b.up * w;
}
const SIX_SEAT = SIX_POST - 9;          // (where his hips are on the rail and against the post)
const sixQ = s => Math.floor(s * 30 + 1e-6) / 30;
ARRIVE.sixshot = {
  len: 3.8, star: true, cam: { dx: 4, dy: -96 },
  keys: [[0, 'aSit'], [0.62, 'aSit'], [1.0, 'aUnder', 0.34], [1.1, 'aUnder'], [1.3, 'aPush', 0.2], [1.44, 'aPush'], [1.68, 'aLook', 0.2], [1.92, 'aLook'], [2.14, 'aGath', 0.22], [2.3, 'aAir', 0.16, 'out'], [2.48, 'aAir'], [2.58, 'aLand', 0.1, 'in'], [2.7, 'aLand'], [3.0, 'aRise', 0.28], [3.14, 'aRise'], [3.24, 'aTwirl', 0.1], [3.6, 'aUp', 0.34, 'out'], [3.8, 'idle', 0.2]],
  at(v, s0, p) {
    const s = sixQ(s0), u = clamp((s - 2.14) / 0.42, 0, 1), d = View.dirOf(v.u);
    if (s > 2.14) p.air = u < 1 ? 10 * (1 - u) + 4 * 7 * u * (1 - u) : 0;
    if (s < 0.95) { const b = Math.floor(s * 10) % 20 < 10 ? 0 : 1; p.rHy += b * 0.6; p.tip += b * 2; }          // (asleep, or near it)
    // the muzzle under the brim, for as long as it is pushing it
    const w = smooth(clamp((s - 0.78) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.44) / 0.18, 0, 1)));
    if (w > 0) { const G = sixRig(p), m = castAt({ x: 0, y: 0 }, p.wa)(20.5, -2.6 * p.gs), b = sixHat(G, p, 7, 2.5), T = sixReach(p, 'r', { x: b.x - m.x, y: b.y - m.y }); p.rHx = lerp(p.rHx, T.rHx, w); p.rHy = lerp(p.rHy, T.rHy, w); }
    p.face = s < 1.16 ? 3 : s < 1.5 ? 0 : s < 2.5 ? 2 : s < 2.8 ? 4 : s < 3.1 ? 0 : 2;
    return { dx: -d * SIX_SEAT * (1 - u), dy: SIX_FY * (1 - u) };
  },
  cues: [
    [0.8, () => Sfx.play('sixCloth')], [1.06, () => Sfx.play('sixClick')],
    [2.1, () => Sfx.play('sixWood')], [2.2, () => Sfx.play('sixFlap')],
    [2.56, (V, v, t) => { Sfx.play('sixLand'); for (const d of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 4, t0: t }); V.shake = { t0: t, amp: 1.2, len: 0.14 }; }],
    [3.2, () => Sfx.play('sixSpin')], [3.6, () => Sfx.play('sixClick')],
  ],
};
FALL.sixshot = {
  len: 4.5, lie: 0.9,
  keys: [[0, 'hurt'], [0.3, 'fStag', 0.3, 'out'], [0.86, 'fStag'], [1.0, 'fPost', 0.14, 'in'], [1.2, 'fPost'], [1.46, 'fBreath', 0.24], [1.5, 'fBreath'], [2.0, 'fSpun', 0.5], [2.04, 'fHol', 0.03], [2.16, 'fHol'], [2.5, 'fSit', 0.4, 'in'], [2.62, 'fSit'], [2.9, 'fBack', 0.28], [3.02, 'fBack'], [3.3, 'fBrim', 0.26], [3.4, 'fBrim'], [3.66, 'fPull', 0.24], [3.82, 'fPull'], [4.25, 'fRest', 0.4]],
  at(v, s0, p) {
    const s = sixQ(s0), X = castKeys(s, [[0.06, [0]], [0.36, [7]], [0.66, [17]], [0.98, [SIX_SEAT]]])[0], w = smooth(clamp((s - 0.06) / 0.1, 0, 1)) * (1 - smooth(clamp((s - 0.86) / 0.14, 0, 1)));
    if (w > 0) sixWalk(p, -X, 8.4, w);
    const b = smooth(clamp((s - 3.1) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 3.84) / 0.24, 0, 1)));          // (his fingers on the brim)
    if (b > 0) { const T = sixReach(p, 'l', sixHat(sixRig(p), p, 8, 1)); p.lHx = lerp(p.lHx, T.lHx, b); p.lHy = lerp(p.lHy, T.lHy, b); }
    p.face = s < 0.9 ? 1 : s < 1.3 ? 3 : s < 2.3 ? 4 : s < 2.8 ? 3 : s < 3.1 ? 0 : s < 3.5 ? 2 : 3;
    return { dx: -View.dirOf(v.u) * X, dy: SIX_FY * X / SIX_SEAT };
  },
  cues: [
    [0, (V, v, t) => { if (!v.sxFence) { v.sxFence = true; Fx.kind('sixFence', { v, x: v.u.x, y: v.u.y, t0: t, life: 600, floor: true }); } }],
    [0.34, () => Sfx.play('sixStep')], [0.62, () => Sfx.play('sixStep')],
    [0.98, (V, v, t) => { Sfx.play('sixWood'); Fx.dust({ x: v.x, y: v.y, dir: -View.dirOf(v.u), n: 3, t0: t }); }],
    [1.56, () => Sfx.play('sixSpin')], [2.0, () => Sfx.play('sixHolster')],
    [2.18, () => Sfx.play('sixCloth')],
    [2.48, (V, v, t) => { Sfx.play('sixSit'); for (const d of [1, -1]) Fx.dust({ x: v.x, y: v.y, dir: d, n: 3, t0: t }); }],
    [3.5, () => Sfx.play('sixCloth')],
  ],
};

// ---------------------------------------------------------------- his sounds: spurs, brass, leather, old wood
Object.assign(SOUNDS, {
  sixStep(S, t) { S.burst(t, { dur: 0.05, f: 800, f1: 260, type: 'lowpass', gain: 0.09 }); for (let i = 0; i < 2; i++) S.tone(t + 0.03 + i * 0.035, 0.07, { type: 'triangle', f0: 3900 + 500 * i, f1: 3700, gain: 0.018, attack: 0.001 }); },
  sixLand(S, t) { S.thump(t, { f0: 130, f1: 60, dur: 0.16, gain: 0.26 }); S.burst(t, { dur: 0.07, f: 700, f1: 200, type: 'lowpass', gain: 0.16 }); for (let i = 0; i < 3; i++) S.tone(t + 0.04 + i * 0.045, 0.09, { type: 'triangle', f0: 3700 + 400 * i, f1: 3500, gain: 0.022, attack: 0.001 }); },
  sixClick(S, t) { S.burst(t, { dur: 0.016, f: 2600, q: 4, gain: 0.15 }); S.burst(t + 0.03, { dur: 0.02, f: 1500, q: 3, gain: 0.14 }); },
  sixSpin(S, t) { for (let i = 0; i < 6; i++) { const k = t + 0.05 * i * (1 + i * 0.06); S.swish(k, { dur: 0.05, f0: 600, fp: 1500, f1: 700, q: 1.2, gain: 0.05, peak: 0.5, pan: 0.3 }); S.burst(k, { dur: 0.01, f: 3000, q: 5, gain: 0.05 }); } },
  sixHolster(S, t) { S.burst(t, { dur: 0.06, f: 900, f1: 300, type: 'lowpass', gain: 0.22 }); S.burst(t + 0.02, { dur: 0.02, f: 1900, q: 3, gain: 0.09 }); },
  sixHat(S, t) { S.burst(t, { dur: 0.05, f: 500, f1: 220, type: 'lowpass', gain: 0.14 }); },
  sixCloth(S, t) { S.swish(t, { dur: 0.18, f0: 400, fp: 950, f1: 420, q: 0.8, gain: 0.07, peak: 0.5, pan: 0.3 }); },
  sixFlap(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.1, { dur: 0.12, f0: 260, fp: 700 - 80 * i, f1: 260, q: 0.9, gain: 0.13 - 0.03 * i, peak: 0.4, pan: 0.3 }); },
  sixWood(S, t) { S.burst(t, { dur: 0.05, f: 420, q: 2.5, gain: 0.34 }); S.tone(t, 0.12, { type: 'triangle', f0: 190, f1: 120, gain: 0.14, attack: 0.002 }); S.scrape(t + 0.05, { dur: 0.2, f0: 380, f1: 520, q: 5, gain: 0.04, flutter: 40, peak: 0.3 }); },
  sixSit(S, t) { S.thump(t, { f0: 110, f1: 52, dur: 0.17, gain: 0.24 }); S.swish(t, { dur: 0.16, f0: 380, fp: 800, f1: 380, q: 0.8, gain: 0.06, peak: 0.3, pan: 0.3 }); },
});
