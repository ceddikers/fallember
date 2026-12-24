'use strict';
// THE OUTRIDER's body (plan 56, step 7): the secret boss of area 2 act 1, a rider with a lance on a heavy dark horse. Look A,
// "the Lancer", picked by the user 2026-12-15 from tools/outrider-concept.js (the other two looks are kept there).
// The only mounted fighter in the game. Horse and rider are one sprite. Her head and torso are pixel letters, the rest is code.
//
// The horse's legs are solved from where each hoof is, not posed by angle: a hoof on the floor stays on its spot while the body
// goes over it, so a walk, a canter and a gallop never slide. Each gait has the real order of footfalls (OU_GAIT).
// Ash-grey and black, sky blue the one accent (the pennant). Cloth: tail, braid, pennant, the two skirts of her coat.
//
// Facing the party (+x), every pose fl 1: the stage shows it mirrored. Channels of their own:
//   the horse   hy lowered   hr the body turned (- rears the nose up)   nk the neck bent down   hk the head tucked   er ears back (0..1)
//               ey eye shut   tn seen side-on (1) to end-on (0.3), for a turn   pw pawing in a rear   wd the wind of its going (0..1)   mw the mane's ripple
//   each leg    nf ff nh fh (near and far, fore and hind) with x (from where it stands), u (off the floor), c (folded)
//   the rider   the castRig channels, set on the saddle   face 0 open · 1 hurt · 2 smiling · 3 looking down
//               sl what is drawn: 0 the two of them, 1 her alone, 2 the horse alone (step 9)   ln the lance in her hand   sb the sabre drawn
//               ft 0 in the saddle .. 1 standing on the floor, rx from the horse's middle   lg how far up the lance she holds it   rn the reins held

const OU = { hip: 30, sh: 11.4, thigh: 7.8, shin: 8, headUp: 28.4, sc: 1.3, w: 1.18,
  pal: { 1: '#0c0c10', 2: '#1c1c22', 3: '#30303a', 4: '#4e4e5a', a: '#5a3428', s: '#9a6a4e', S: '#c4946e', T: '#e0b28c', e: '#0c0808', i: '#58a0d2', r: '#8e4a44',
    c: '#0a0a0c', C: '#18181c', d: '#2a2a30', D: '#46464e', k: '#141418', K: '#2c2c34', b: '#1e1610', B: '#463428', g: '#7c8490' },
  ramps: {
    coat: ['#0a0a0c', '#1a1a1f', '#2e2e36', '#4c4c56'], coatF: ['#060608', '#101014', '#1c1c22', '#2e2e36'],
    leg: ['#0c0c0e', '#1a1a1e', '#2c2c32', '#44444c'], boot: ['#0a0807', '#1a1412', '#2e2420', '#4a3c34'], leather: ['#140e0a', '#2c2018', '#463428', '#6a5240'],
    iron: ['#0e1014', '#24282e', '#444a54', '#7c8490'], steel: ['#2a2e36', '#626a76', '#a0a8b4', '#e0e6ee'], wood: ['#160f0a', '#2e2016', '#4a3624', '#6c523a'],
    skin: ['#4a2c22', '#8a5a42', '#bc8a66', '#dcae88'], sky: ['#16324e', '#2a6496', '#58a0d2', '#a4d8f4'],
    horse: ['#0a0708', '#1a1212', '#2e2120', '#4a3832'], horseF: ['#060405', '#0e0a0a', '#1a1312', '#2a201c'],
    mane: ['#050406', '#0e0c10', '#1e1c22', '#383640'], feath: ['#383840', '#5c5c66', '#84848e', '#aaaab4'], feathF: ['#1c1c22', '#303038', '#484850', '#5c5c66'],
    hoof: ['#0a0908', '#1c1a18', '#34302c', '#544e48'],
  } };
const OU_PAD = (rows, w) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
OU.heads = (function () {
  const open = OU_PAD([
    '..........111111........',
    '........1123332211......',
    '.......122333332221.....',
    '......12233332222221....',
    '.....1223222222222221...',
    '.....12222222222222221..',
    '....122222222S2222S21...',
    '....12222222sSSSSSSS1...',
    '....1222221sSeiSSSeiS...',
    '....122221asSSSSSSSSS...',
    '....12221.asSSSSSTSS....',
    '.....121..aasSSSSrSS....',
    '.....11....aasSSSSS.....',
    '.............aasss......',
    '..............aSa.......',
    '..............aSa.......'], 24);
  const w = o => open.map((r, j) => (o[j] ? OU_PAD([o[j]], 24)[0] : r));
  return [open,
    w({ 7: '....12222222sSsSSSsS1...', 8: '....1222221sSaaSSSaaS...', 11: '.....121..aasSSSrrSS....' }),          // hurt: eyes screwed up
    w({ 11: '.....121..aasSSrrrSS....' }),          // smiling
    w({ 8: '....1222221sSssSSSssS...', 9: '....122221asSeaSSSeaS...' })];          // looking down
})();
OU.torso = OU_PAD([
  '.....cCdDdc.....',
  '....cCdsSdDc....',
  '...cCdDdadDdc...',
  '..cCdDDdddDDdc..',
  '.cCdDDdkKkdDDdc.',
  '.cCdDDdkKKdDDdc.',
  '.cCdDdckKKkdDdc.',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '..cCdDckKKkdDc..',
  '...cCdckKKkdc...',
  '...bBBBgBBBBb...',
  '...cCbBBBbBBb...',
  '..cCdDckkkdDdc..',
  '..cCdDckKkdDdc..',
  '.cCdDDc.kKkDDdc.'], 16);
const OU_ARM = 7.6, OU_LANCE = 74;          // (the upper arm and the forearm, each; the lance, butt to point)

// ---------------------------------------------------------------- small helpers
const ouV = (x, y) => ({ x, y }), ouOff = (a, x, y) => ({ x: a.x + x, y: a.y + y }), ouMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const ouRot = (c, deg) => { const a = deg * D2R, co = Math.cos(a), si = Math.sin(a); return p => ({ x: c.x + (p.x - c.x) * co - (p.y - c.y) * si, y: c.y + (p.x - c.x) * si + (p.y - c.y) * co }); };
const ouDown = (p, L, deg) => ({ x: p.x + Math.sin(deg * D2R) * L, y: p.y + Math.cos(deg * D2R) * L });          // (L from p, degrees from straight down, + forward)
// two bones from a to b: where the joint between them is, bent forward (side 1) or back (-1). Too far apart, the bones give a little
function ouJoint(a, b, l1, l2, side) {
  const dx = b.x - a.x, dy = b.y - a.y, D0 = Math.hypot(dx, dy) || 0.01, k = Math.max(1, D0 / (l1 + l2 - 0.05)), L1 = l1 * k, L2 = l2 * k, D = Math.max(D0, Math.abs(L1 - L2) + 0.1);
  const m = (L1 * L1 + D * D - L2 * L2) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - m * m)), ux = dx / D0, uy = dy / D0;
  return { x: a.x + ux * m + uy * h * side, y: a.y + uy * m - ux * h * side };
}
function ouElbow(s, h, e) { const dx = h.x - s.x, dy = h.y - s.y, side = (e.x - s.x) * dy - (e.y - s.y) * dx > 0 ? 1 : -1; return ouJoint(s, h, OU_ARM, OU_ARM, side); }

// ---------------------------------------------------------------- poses
const OU_LEGS = ['nf', 'ff', 'nh', 'fh'];
const OU_BASE = { fl: 1, face: 0, hy: 0, hr: 0, nk: 4, hk: 0, er: 0, ey: 0, tn: 1, pw: 0, wd: 0, mw: 0, ft: 0, rx: 0, lg: 18, rn: 1, sl: 0, ln: 1, sb: 0 };
for (const l of OU_LEGS) for (const c of 'xuck') OU_BASE[l + c] = 0;
const OU_SEAT = { ff: 4, fb: 2, ffy: 12, fby: 12 };
const OU_POSES = (function () {
  const P = {};
  // standing square, the lance upright with its butt by her stirrup
  P.idle = { rEx: -5, rEy: -36, rHx: 5, rHy: -35, wa: -86, lEx: 6, lEy: -35, lHx: 10, lHy: -33 };
  P.home = Object.assign({}, P.idle);
  P.ready = { lean: 2, tip: 4, rEx: -5, rEy: -37, rHx: 5, rHy: -36, wa: -52, lEx: 7, lEy: -36, lHx: 11, lHy: -34, nk: 10, hk: 6, er: 0.2, nfx: 2, nhx: 3 };
  // aimed at: the lance comes down level and she looks along it; the horse stands taller under her
  P.hover = { lean: 3, tip: 10, rEx: -6, rEy: -40, rHx: 4, rHy: -40, wa: 4, lEx: 7, lEy: -36, lHx: 11, lHy: -34, nk: -2, hk: 12, er: 0.4, nfx: 3, fhx: 3, lg: 24 };
  // riding: upright at a canter; low over the neck at a gallop, the lance couched under her arm
  P.ride = { lean: 2, tip: 2, rEx: -6, rEy: -37, rHx: 4, rHy: -36, wa: -62, lEx: 8, lEy: -36, lHx: 12, lHy: -34, wd: 0.55, nk: 10 };
  P.couch = { lean: 5, tip: 8, rEx: -7, rEy: -38, rHx: 2, rHy: -37, wa: 1, lEx: 9, lEy: -36, lHx: 14, lHy: -34, wd: 1, nk: 18, hk: -6, er: 0.6, lg: 16 };
  // pulled up hard: the quarters under it, the fore feet braced, then up on its hind legs
  P.stop = { lean: -4, tip: -6, rEx: -8, rEy: -36, rHx: 0, rHy: -36, wa: -78, lEx: 2, lEy: -37, lHx: 7, lHy: -37, hr: -11, hy: 4, nk: -8, hk: 22, er: 0.7, nhx: 9, fhx: 11, nfx: 7, ffx: 9, wd: 0.25 };
  P.rear = { lean: 8, tip: 4, rEx: -5, rEy: -44, rHx: -2, rHy: -50, wa: -118, lEx: 9, lEy: -38, lHx: 13, lHy: -38, hr: -42, hy: 3, nk: 20, hk: 16, er: 0.5, nhx: 4, fhx: 7 };
  // down on all four again, the knees giving
  P.land = { lean: 3, tip: 10, rEx: -6, rEy: -35, rHx: 4, rHy: -34, wa: -74, lEx: 6, lEy: -35, lHx: 10, lHy: -33, hr: 4, hy: 4, nk: 16, hk: 4, er: 0.2 };
  // leaning down its neck to pat it, the lance resting on her shoulder
  P.pat = { lean: 7, tip: 16, face: 2, rEx: -5, rEy: -36, rHx: 1, rHy: -36, wa: -104, lEx: 11, lEy: -38, lHx: 17, lHy: -39, rn: 0, nk: 2, er: 0 };
  // struck: she is rocked back in the saddle, and the horse steps back to stay under her
  P.hurt = { lean: -10, tip: -22, face: 1, rEx: -9, rEy: -36, rHx: -1, rHy: -40, wa: -112, lEx: 2, lEy: -38, lHx: 7, lHy: -38, nk: -10, hk: 14, er: 0.8, nhx: -6, nhu: 4, nhc: 0.5, ffx: -4, ffu: 3, ffc: 0.5, hr: -5 };
  // the horse struck: the head thrown up, a fore foot snatched off the floor; she sits it out with a hand on its neck
  P.hurtH = { lean: 2, tip: 4, rEx: -6, rEy: -37, rHx: 3, rHy: -37, wa: -70, lEx: 9, lEy: -38, lHx: 15, lHy: -39, rn: 0, nk: -26, hk: 24, er: 1, ey: 1, hr: -8, hy: 1, nfx: 3, nfu: 7, nfc: 0.9, fhx: 5 };
  // the party is down: the lance lifted, the horse's neck bowed
  P.won = { lean: -1, tip: -6, face: 2, rEx: -2, rEy: -46, rHx: 4, rHy: -51, wa: -84, lEx: 6, lEy: -35, lHx: 10, lHy: -33, nk: 14, hk: 26, er: 0, nfx: 5, nfu: 8, nfc: 0.9 };
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, OU_SEAT, OU_BASE, P[n]);
  return P;
})();
const ouPose = (n, o) => { OU_POSES[n] = Object.assign({}, CAST_BASE, OU_SEAT, OU_BASE, o); };

// ---------------------------------------------------------------- the gaits
// land: when each hoof comes down, as a part of one stride. duty: how much of the stride it stays down. stride: pixels covered.
//   walk    four even beats, near side then far side, always two or three feet down
//   canter  three beats: a hind foot, then the other hind with a fore foot, then the leading fore; then all four in the air
//   gallop  four quick beats, hind, hind, fore, fore; then all four gathered under it in the air
const OU_GAIT = {
  walk: { stride: 34, duty: 0.62, up: 4.5, over: 0, curl: 0.55, land: { nh: 0, nf: 0.25, fh: 0.5, ff: 0.75 }, body: ph => ({ hy: 0.4 - 0.6 * Math.cos(ph * 4 * Math.PI), hr: 0, nk: 3.5 * Math.sin(ph * 4 * Math.PI) }), nk: 8, hk: 2 },
  canter: { stride: 92, duty: 0.28, up: 9, over: 5, curl: 0.95, land: { fh: 0, nh: 0.24, ff: 0.28, nf: 0.52 }, body: ph => ({ hy: 0.8 - 2.6 * Math.cos((ph - 0.9) * 2 * Math.PI), hr: -5.5 * Math.cos(ph * 2 * Math.PI), nk: 5 * Math.cos(ph * 2 * Math.PI) }), nk: 8, hk: 8 },
  gallop: { stride: 146, duty: 0.18, up: 12, over: 11, curl: 1, land: { fh: 0, nh: 0.13, ff: 0.33, nf: 0.47 }, body: ph => ({ hy: 2 - 2.8 * Math.cos((ph - 0.82) * 2 * Math.PI), hr: -4 * Math.cos((ph + 0.04) * 2 * Math.PI), nk: 6 * Math.cos((ph + 0.04) * 2 * Math.PI) }), nk: 20, hk: -7 },
};
const ouFrac = x => x - Math.floor(x);
// one hoof, k of the way through its own stride from the moment it lands: { x, u, c }
function ouHoofAt(G, k, hind) {
  const S = G.duty * G.stride, mid = hind ? 2 : 0;
  if (k < G.duty) return { x: mid + S * (0.5 - k / G.duty), u: 0, c: 0 };
  const s = (k - G.duty) / (1 - G.duty), e = smooth(s);
  return { x: mid + S * (e - 0.5) + G.over * (Math.sin(Math.PI * clamp((s - 0.4) / 0.6, 0, 1)) - 0.6 * Math.sin(Math.PI * clamp(s / 0.4, 0, 1))), u: G.up * Math.pow(Math.sin(Math.PI * s), 0.85) * (hind ? 0.85 : 1), c: G.curl * Math.sin(Math.PI * Math.min(1, s * 1.15)) };
}
// a gait laid over the pose: ph strides gone, w how much of it
function ouGait(p, kind, ph, w = 1) {
  if (w <= 0) return;
  const G = OU_GAIT[kind], B = G.body(ph), mix = (c, v) => { p[c] += (v - p[c]) * w; };
  for (const l of OU_LEGS) { const h = ouHoofAt(G, ouFrac(ph - G.land[l]), l[1] === 'h'); mix(l + 'x', h.x); mix(l + 'u', h.u); mix(l + 'c', h.c); }
  mix('hy', B.hy); mix('hr', B.hr); mix('nk', G.nk + B.nk); mix('hk', G.hk - B.nk * 0.5);
  p.mw = ph * 2 * Math.PI;
  p.drop += (kind === 'walk' ? 0 : 0.5 * B.hy - 0.4) * w;          // (she gives with it at the hips)
}

// ---------------------------------------------------------------- where everything is for a pose
function ouRig(p) {
  const sc = OU.sc, tn = p.tn, up = smooth(clamp((-p.hr - 12) / 16, 0, 1));          // (up: how far into a rear: it turns about its hips, and the fore feet leave the floor)
  const pv = ouV(lerp(0, -12, up) * sc * tn, -23 * sc), R0 = ouRot(pv, p.hr), T = q => { const r = R0(ouV(q.x * sc * tn, q.y * sc)); return ouV(r.x, r.y + p.hy); };
  const O = { T, up, tn };
  const leg = (l, far) => {
    const hind = l[1] === 'h', x = p[l + 'x'], u = p[l + 'u'], c = p[l + 'c'], ox = far ? 2 : 0, oy = far ? -1.4 : 0;
    const top = ouOff(T(hind ? ouV(-12, -22.4) : ouV(12 + x * 0.12 / sc, -21.5)), ox, oy);
    let hoof = ouV((x + (hind ? -15.5 : 16)) * tn + ox, -1.2 - u + oy), curl = c;
    if (!hind && up > 0) { const a = Math.sin(p.pw + (far ? Math.PI : 0)); hoof = ouMix(hoof, ouOff(top, (12 + 4 * a) * tn, 9 - 5 * a), up); curl = lerp(curl, 0.75 + 0.25 * a, up); }
    const k = p[l + 'k'] || 0;          // (k: the leg thrown out to strike, a fore foot forward and down, a hind foot straight back)
    if (k > 0) { hoof = ouMix(hoof, ouOff(top, (hind ? -27 : 21) * tn, hind ? -4 : 5), k); curl = lerp(curl, hind ? 0.9 : 0.1, k); }
    const pa = (lerp(30, hind ? -80 : -110, curl) + (hind ? 0 : p.hr * up * 0.4)) * (tn < 0.5 ? tn * 2 : 1), fet = ouV(hoof.x - Math.sin(pa * D2R) * 3.2, hoof.y - Math.cos(pa * D2R) * 3.2);
    const rel = (hoof.x - top.x) / tn, a0 = hind ? clamp(27 + (rel + 0.5) * 1.3 + u * 1.6, -6, 72) : clamp(-9 + rel * 2 + u * 2.2 + up * 34, -38, 78);
    const el = ouDown(top, (hind ? 9.75 : 7.8), a0 * tn), kn = ouJoint(el, fet, hind ? 9.6 : 8.9, hind ? 8.6 : 7.5, hind ? -1 : 1);
    return { P: [top, el, kn, fet, hoof], pa };
  };
  for (const l of OU_LEGS) O[l] = leg(l, l[0] === 'f');
  // the neck and the head, each turned about its own joint
  const nb = ouV(12, -27), poll = ouV(23, -44), str = (c, k) => q => ouV(c.x + (q.x - c.x) * k, c.y + (q.y - c.y) * k), NS = str(nb, 1.14), HS = str(poll, 1.22), NR = ouRot(nb, p.nk), HR = ouRot(poll, p.hk);
  O.Tn = q => T(NR(NS(q))); O.Th = q => T(NR(NS(HR(HS(q)))));
  O.bit = O.Th(ouV(29.8, -32.8)); O.tail = T(ouV(-18.5, -28)); O.saddle = T(ouV(0, -29.4)); O.rump = T(ouV(-18, -26));
  // the rider: her rig set on the saddle, or on the floor beside the horse
  const G = castRig(OU, p), ft = p.ft, sx = lerp(O.saddle.x, p.rx, ft), sy = lerp(O.saddle.y + 29.4, 14, ft), M = q => ouOff(q, sx, sy);
  for (const L of [G.front, G.back]) { L.H = M(L.H); L.K = M(L.K); L.F = M(L.F); }
  for (const k of ['sR', 'sL', 'elR', 'elL', 'hand', 'handL']) G[k] = M(G[k]);
  G.headX += sx; G.headY += sy; G.hipY += sy; G.hipX = sx;
  // (a hand is never further from the shoulder than the arm is long)
  for (const [s, h] of [['sR', 'hand'], ['sL', 'handL']]) { const d = Math.hypot(G[h].x - G[s].x, G[h].y - G[s].y), m = OU_ARM * 2 - 0.4; if (d > m) G[h] = ouMix(G[s], G[h], m / d); }
  G.elR = ouElbow(G.sR, G.hand, G.elR); G.elL = ouElbow(G.sL, G.handL, G.elL);
  O.G = G; O.lance = castAt(G.hand, p.wa);
  // (the butt of the lance stops at the floor: it slides up through her hand instead of going into the ground)
  { const dn = -Math.sin(p.wa * D2R); O.lg = dn > 0.2 ? Math.min(p.lg, Math.max(2, (2 - G.hand.y) / dn)) : p.lg; }
  O.tip = O.lance(OU_LANCE - O.lg);
  return O;
}
const ouTip = a => Math.round(a / 8) * 8;
function ouOnHead(G, tip, x, y) { const a = ouTip(tip) * D2R, dx = x - 8, dy = y - 16; return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }; }
const ouAt = (v, q) => ({ x: v.flip ? v.x - q.x - 0.5 : v.x + q.x, y: v.y + (v.lift || 0) + q.y });

// ---------------------------------------------------------------- drawing: the horse
function ouLeg(L, rad, C, F, H, w, tn) {
  const P = L.P; prPart(); prChain(P, rad.map(r => r * w), C);
  prEll(P[2], rad[2] * w + 0.5, rad[2] * w + 0.4, C); prEll(P[3], rad[3] * w + 0.45, rad[3] * w + 0.35, C);
  const fr = ouRot(ouV(0, 0), -L.pa), hr = ouRot(ouV(0, 0), -(L.pa - 30)), at = (r, x, y) => { const v = r(ouV(x * lerp(0.75, 1, tn), y)); return ouV(P[4].x + v.x * w, P[4].y + v.y * w); };
  // (the long hair over the hoof)
  prPart(); prNoRim(); prPoly([at(fr, -2, -6.4), at(fr, 2, -6.4), at(fr, 3.5, -0.8), at(fr, 1.4, 0.8), at(fr, -1.6, 1), at(fr, -3.5, -0.4)], F, 0.4); prStrokes(F, Math.PI / 2 - L.pa * D2R, { len: 4, wid: 1, seed: 11 });
  prPart(); prPoly([at(hr, -2, -1.5), at(hr, 1.8, -1.5), at(hr, 2.8, 0.9), at(hr, -2.3, 0.9)], H, 0.3);
}
function ouHorse(p, O, R, CL) {
  const w = OU.w, sc = OU.sc, T = O.T, C = R.horse, tn = O.tn, HL = [4.8, 3.4, 2.4, 1.8, 1.6], FL = [3.6, 3, 2.4, 1.9, 1.7];
  ouLeg(O.fh, HL.map(r => r * 0.92), R.horseF, R.feathF, R.hoof, w, tn); ouLeg(O.ff, FL.map(r => r * 0.92), R.horseF, R.feathF, R.hoof, w, tn);
  // the tail
  prPart(); prRibbon(CL.tail, 1.8 * w, 3.5 * w, R.mane, { phase: 2 }); { const P = CL.tail, n = P.length - 1; prStrokes(R.mane, Math.atan2(P[n].y - P[0].y, P[n].x - P[0].x), { len: 7, wid: 1, seed: 3 }); }
  prPart(); prCap(O.tail, ouMix(CL.tail[0], CL.tail[1], 0.8), 1.8 * w, 1.6 * w, C);
  // the body: barrel, shoulder, quarters
  prPart();
  prPoly([[-18.5, -28.4], [-15, -30.6], [-7, -29.6], [0, -28.8], [6, -29.6], [10, -31.6], [14, -30.4], [17.5, -27], [18.6, -23], [16, -19.2], [9, -17.2], [0, -16.6], [-8, -17.2], [-14, -18.6], [-18.6, -21.6], [-19.8, -25.2]].map(([x, y]) => T(ouV(x, y + (y > -24 ? (w - 1) * 3 : -(w - 1) * 1.5)))), C, 0.85);
  prEll(T(ouV(-12.5, -24.5)), 7.2 * w * sc * lerp(0.7, 1, tn), 6.4 * w * sc * 0.95, C); prEll(T(ouV(12.5, -24)), 5.4 * w * sc * lerp(0.75, 1, tn), 6.4 * w * sc * 0.92, C);
  if (tn > 0.6) { prLine(T(ouV(-6, -17.6)), T(ouV(6, -17.2)), C.d, true); prLine(T(ouV(-16, -26)), T(ouV(-9, -19.5)), C.d, true); prLine(T(ouV(8, -28)), T(ouV(9.5, -20)), C.d, true); }
  // the neck, arched, and the head
  const Tn = O.Tn, Th = O.Th;
  prPart(); prPoly([[9, -31.5], [14.5, -36.5], [18.5, -41], [22, -43.8], [24.5, -42.6], [23.6, -38.2], [21, -33], [18.6, -26.6], [17, -21.5], [10, -21.5]].map(([x, y]) => Tn(ouV(x, y))), C, 0.7);
  prPart(); prPoly([[22.4, -44.6], [26, -43.2], [30.4, -37.8], [32.6, -34.4], [32.4, -32.4], [30, -31.6], [28.6, -33.2], [26.4, -35], [23.4, -36.2], [21.6, -38.6]].map(([x, y]) => Th(ouV(x, y))), C, 0.75);
  prEll(Th(ouV(24.2, -38.2)), 4.2, 3.9, C); prEll(Th(ouV(31.4, -33.2)), 2.65, 2.35, C);
  { const e = Th(ouV(25.4, -40.8)); prDot(Th(ouV(25.4, -41.8)), C.d); prDot(Th(ouV(24.6, -40.8)), C.d); prDot(e, p.ey > 0.5 ? C.d : PK('#040202')); if (p.ey <= 0.5) prDot(ouOff(e, 1, 0), PK('#8a7a70')); }          // (the eye, with a little light in it)
  prDot(Th(ouV(31.8, -34.2)), C.d); prLine(Th(ouV(30, -32.2)), Th(ouV(32, -32.4)), C.d, true);
  { const b = p.er; prPart(); prPoly([ouV(22.2, -44), ouV(22.6 - 3.6 * b, -48 + 1.6 * b), ouV(24.6, -44.4)].map(Th), C, 0.4); }
  // the bridle and the bit
  prPart(); prNoRim(); prLine(Th(ouV(22.8, -44)), Th(ouV(24, -37)), R.leather.l); prLine(Th(ouV(24, -37)), O.bit, R.leather.l); prLine(Th(ouV(25.6, -42.2)), Th(ouV(31.6, -35.6)), R.leather.l); prDot(O.bit, R.iron.h);
  // the mane: down the crest, hanging, or blown back; a ripple runs down it
  { const N = 9, top = [], bot = []; for (let i = 0; i < N; i++) { const k = i / (N - 1), q = ouMix(ouV(22.2, -44.4), ouV(8.5, -31.6), k), c = ouV(q.x - 0.2, q.y - Math.sin(k * Math.PI) * 2.6 - 0.6), len = lerp(3.8, 3.4 + 1.4 * k, p.wd) + 2 * hash2(i, 5, 12), rip = 12 * Math.sin(p.mw - i * 0.8) * (0.25 + p.wd);
      top.push(Tn(c)); const d = (lerp(110 - k * 25, 204, p.wd) - p.nk * lerp(0.5, 1, p.wd) + rip) * D2R; bot.push(Tn(ouV(c.x + Math.cos(d) * len, c.y + Math.sin(d) * len))); }
    prPart(); prPoly(top.concat(bot.reverse()), R.mane, 0.5); prStrokes(R.mane, lerp(0.6, 1, p.wd) * Math.PI, { len: 5, wid: 1, seed: 4 });
    prPart(); prCap(Th(ouV(23, -44.4)), Th(ouV(lerp(25.8, 21, p.wd), lerp(-40.6, -45.4, p.wd))), 1.7, 0.9, R.mane); }
  // once they have knocked her off it, a ribbon tied in its mane (js/flats.js)
  if (typeof ouRibbonOn === 'function' && ouRibbonOn()) { const b = Tn(ouV(16.4, -39.6)), sw = Math.sin(p.mw) * (0.6 + 1.6 * p.wd), e = (x, y) => ouV(b.x + lerp(x, -7 - y * 0.3, p.wd) + sw, b.y + lerp(y, 1 + x * 0.4, p.wd)); prPart(); prCap(b, e(-2, 7), 1, 0.8, R.sky); prCap(b, e(2, 6), 1, 0.8, R.sky); prPart(); prEll(ouOff(b, -1.8, -0.6), 1.7, 1.3, R.sky); prEll(ouOff(b, 1.8, -0.8), 1.7, 1.3, R.sky); prDot(b, R.sky.h); }
  // the near legs, over the body
  ouLeg(O.nf, FL, C, R.feath, R.hoof, w, tn); ouLeg(O.nh, HL, C, R.feath, R.hoof, w, tn);
  // the saddle, its blanket roll behind, the girth
  { const r = ouRot(ouV(0, 0), p.hr), S = O.saddle, at = (x, y) => { const v = r(ouV(x * sc * tn, y * 1.2)); return ouV(S.x + v.x, S.y + v.y); };
    prPart(); prNoRim(); prLine(at(1, 3), at(1.6, 12), R.leather.d); prLine(at(2, 3), at(2.6, 12), R.leather.m);
    prPart(); prPoly([at(-6.5, -1.6), at(-4.5, -0.4), at(4.5, -0.4), at(6.6, -2.6), at(6, 1.6), at(4, 4), at(-5, 4), at(-6.4, 1.6)], R.leather, 0.6);
    prPart(); prCap(at(-9, -0.6), at(-8, 1.8), 2.3, 2.1, R.coat); prDot(at(-9, 0), R.sky.m); prDot(at(-8.6, 1), R.sky.m); }
}
// ---------------------------------------------------------------- drawing: the lance, the rider
function ouLance(O, p, R, CL) {
  const at = O.lance, back = O.lg, T = OU_LANCE - O.lg - 12;
  prPart(); prRibbon(CL.pen, 2.7, 2.2, R.sky, { phase: 0.4 });
  prPart(); prCap(at(-back), at(T), 0.85, 0.75, R.wood); prLine(at(-back + 1, -0.5), at(T - 1, -0.5), R.wood.l, true);
  prPart(); prCap(at(-back - 1), at(-back + 0.8), 1, 1, R.iron); prPart(); prCap(at(-2.5), at(2.5), 1.1, 1.1, R.leather);
  prPart(); prPoly([at(T, -1.1), at(T + 4, -2.1), at(T + 12, 0), at(T + 4, 2.1), at(T, 1.1)], R.steel, 0.5); prLine(at(T + 1, 0), at(T + 11, 0), R.steel.h, true);
  prPart(); prCap(at(T - 1.5), at(T + 0.5), 1.2, 1.2, R.iron); prPart(); prNoRim(); prLine(at(T - 3), at(T - 8), R.sky.m);
}
// her sabre: the scabbard at her far hip, under the coat, with the hilt in front of her; and the blade in her hand. One curve for the two of them
const OU_SHEATH = 160, OU_BLADE = 27, ouCurve = s => -3.6 * Math.pow(clamp((s - 3) / 24, 0, 1), 2);
const ouMouth = (p, G) => ouV(G.hipX + 5 + 0.3 * p.lean, G.hipY - 0.8);
function ouScabbard(p, G, R) {
  const at = castAt(ouMouth(p, G), OU_SHEATH), B = []; for (let s = 0; s <= 26; s += 3.25) B.push(at(s, ouCurve(s + 1)));
  prPart(); prChain(B, B.map((q, i) => 1.25 - i * 0.05), R.boot); prPart(); prCap(at(0), at(2), 1.35, 1.3, R.iron); prDot(at(8, ouCurve(9)), R.sky.m); prDot(at(9, ouCurve(10)), R.sky.m); prPart(); prCap(at(25, ouCurve(26)), at(27, ouCurve(27)), 1.1, 0.8, R.iron);
  if (p.sb <= 0.5) { prPart(); prCap(at(-1), at(-6, 0.8), 1, 0.95, R.leather); prPart(); prCap(at(-0.6, -2), at(-0.6, 2), 0.7, 0.7, R.iron); prDot(at(-7, 1), R.sky.l); prDot(at(-7, 2), R.sky.m); }
}
function ouSabre(p, G, R) {
  const at = castAt(G.hand, p.wa), U = [], L = [], n = 9; for (let i = 0; i <= n; i++) { const s = lerp(1.5, OU_BLADE, i / n), w = i === n ? 0 : 1.15 * (1 - 0.25 * i / n); U.push(at(s, ouCurve(s) - w)); L.push(at(s, ouCurve(s) + w)); }
  prPart(); prPoly(U.concat(L.reverse()), R.steel, 0.4); for (let i = 1; i < n; i++) { const s = lerp(2, OU_BLADE, i / n), z = lerp(2, OU_BLADE, (i + 1) / n); prLine(at(s, ouCurve(s) + 0.4), at(z, ouCurve(z) + 0.4), R.steel.h, true); }
  prPart(); prCap(at(1.4, -2.2), at(1.4, 2.4), 0.8, 0.8, R.iron); prPart(); prCap(at(-3.5), at(1), 0.9, 0.95, R.leather); prPart(); prNoRim(); prLine(at(-4), at(-7, 2.5), R.sky.m); prDot(at(-8, 4), R.sky.l);
}
ART.outrider = {
  rest: 'idle', hz: 60, mirror: true, wonPose: 'won', poses: OU_POSES,
  face: { x: 1, y: -62 }, hitY: 44, hitX: 4, front: 28, tall: 92, mass: 2.2, stepSfx: 'ouHoof',
  shoulder: p => ouRig(p).G.sR,
  draw(p, st, o = {}) {
    const ch = castRamps(OU), R = OU.R, O = ouRig(p), G = O.G, CL = o.cloth || clothRest(ART.outrider.cloth(p, 0)), foot = p.ft > 0.5, her = p.sl !== 2, hrs = p.sl !== 1;
    prBegin(-130, -150, 130, 16);
    const arm = (s, e, h, W, r) => { prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, h, r - 0.2, r - 0.4, W); prPart(); prCap(ouMix(e, h, 0.66), ouMix(e, h, 0.9), r - 0.1, r - 0.1, R.leather); prPart(); prEll(h, 1.4, 1.3, R.skin); };
    const skirt = (P, W, far) => { prPart(); prRibbon(P, 2.6, 4.6, W, { phase: far ? 1.6 : 0.3 }); };
    if (her && !foot) skirt(CL.skF, R.coatF, true);
    if (hrs) ouHorse(p, O, R, CL);
    // the reins: from the bit to her far hand, hanging a little; let go, they lie on its neck
    if (hrs) { const a = O.bit, b = her && p.rn > 0.5 ? G.handL : O.Tn(ouV(12, -33)), m = ouOff(ouMix(a, b, 0.5), 0, p.wd > 0.6 ? 1 : 3.5); prPart(); prNoRim(); let q = a; for (let i = 1; i <= 8; i++) { const k = i / 8, n = ouV(lerp(lerp(a.x, m.x, k), lerp(m.x, b.x, k), k), lerp(lerp(a.y, m.y, k), lerp(m.y, b.y, k), k)); prLine(q, n, R.leather.l); q = n; } }
    if (!her) { sprKeep(st, true, o.tint, '#e2e8f0'); return; }
    // the rider
    if (foot) { skirt(CL.skF, R.coatF, true); castLeg(G.back, R.leg, R.boot, { r: 2, boot: 0.15 }); castLeg(G.front, R.leg, R.boot, { r: 2.1, boot: 0.15 }); }
    arm(G.sL, G.elL, G.handL, R.coatF, 1.9); ouScabbard(p, G, R);
    { const n = OU.torso.length; OU.torso.forEach((row, j) => { prPart(); prArt([row], ch, -8 + Math.round(G.hipX) + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); }); }
    // the braid: one long rope of hair, banded
    { const P = CL.braid; for (let i = 0; i < P.length - 1; i++) { prPart(); prCap(P[i], P[i + 1], 1.6 - i * 0.08, 1.5 - i * 0.08, R.leg); if (i % 2) prDot(ouMix(P[i], P[i + 1], 0.5), R.leg.h); } const e = P[P.length - 1]; prPart(); prCap(e, ouOff(e, (e.x - P[P.length - 2].x) * 0.8, (e.y - P[P.length - 2].y) * 0.8), 1, 0.6, R.leg); prDot(P[P.length - 2], R.sky.m); }
    prPart(); prArtRot(OU.heads[clamp(Math.round(p.face || 0), 0, 3)], ch, Math.round(G.headX) - 4, G.headY - 1, ouTip(p.tip), Math.round(G.headX) + 8, G.headY + 16);
    skirt(CL.skN, R.coat, false);
    if (!foot) { castLeg(G.front, R.leg, R.boot, { r: 2.2, boot: 0.2 }); const F = G.front.F; prPart(); prNoRim(); prLine(ouOff(F, -1, -1), ouOff(F, -0.6, -8), R.leather.d); prPart(); prCap(ouOff(F, -1.6, 1.4), ouOff(F, 2, 1.4), 0.6, 0.6, R.iron); }
    if (p.ln > 0.5) ouLance(O, p, R, CL); if (p.sb > 0.5) ouSabre(p, G, R);
    arm(G.sR, G.elR, G.hand, R.coat, 2.1); prPart(); prEll(ouOff(G.sR, 0, 0.6), 2.8, 2.2, R.coat);
    sprKeep(st, true, o.tint, '#e2e8f0');
  },
  cloth(p, t) {
    const O = ouRig(p), G = O.G, w = p.wd, T = OU_LANCE - O.lg, r = clamp(-p.hr, 0, 45);
    return {
      tail: { at: O.tail, dir: lerp(116, 186, w) + r * 0.3, n: 9, seg: lerp(3.3, 4.2, w), droop: lerp(0.8, -0.03, w), K: 9, Z: 0.3, wave: lerp(3, 8, w), wf: lerp(1.4, 9, w), bend: 40, front: 6 },
      braid: { at: ouOnHead(G, p.tip, 2.6, 10), dir: lerp(102, 186, w), n: 8, seg: 2.5, droop: lerp(0.55, -0.05, w), K: 12, Z: 0.3, wave: lerp(2, 7, w), wf: lerp(1.6, 9, w), bend: 40, front: 8 },
      pen: { at: O.lance(T - 15, 0), dir: lerp(lerp(158, 183, w), 48, p.ft), n: 8, seg: 2.6, droop: lerp(0.62, -0.02, w), K: 14, Z: 0.26, wave: lerp(10, 14, w), wf: lerp(3, 13, w), bend: 46, front: 60 },
      skN: { at: ouV(G.hipX - 2, G.hipY + 0.5), dir: lerp(106, 168, w), n: 6, seg: 2.7, droop: lerp(0.5, 0.15, w), K: 13, Z: 0.34, wave: lerp(2, 7, w), wf: lerp(1.6, 10, w), bend: 40, front: 6 },
      skF: { at: ouV(G.hipX + 1, G.hipY + 0.5), dir: lerp(116, 172, w), n: 6, seg: 2.6, droop: lerp(0.5, 0.15, w), K: 12, Z: 0.34, wave: lerp(2, 7, w), wf: lerp(1.5, 10, w), bend: 40, front: 6 },
    };
  },
  // a blow on her, or on the horse (h.horse: the two targets of step 8; OU_TEST.horse for the films)
  hurt(h) { const H = OU_POSES[ouHitsHorse(h) ? 'hurtH' : 'hurt'], o = {}; for (const c of OU_MOVED) o[c] = H[c]; return o; },
  // Standing by, on a 24 s loop, started at one of its four parts. The horse is never quite still; now and then one of them does something:
  //  - the horse stamps a fore foot, twice;
  //  - she leans down its neck and says something in its ear, and it flicks an ear back to listen;
  //  - it shakes its mane out, and she has to sit up and hold on to her hair;
  //  - it pulls at the bit, she lays the lance across her knees and lets it have its head.
  idle(p, t, id, ctx) {
    const s0 = ctx ? Math.max(ctx.since || 0, OU_FREE[id] <= t ? OU_FREE[id] : 0) : 0, T = (t - s0 + (ctx ? [0, 6, 12, 17.4][Math.floor(hash2(Math.round(s0 * 30), id, 561) * 4) % 4] : 0)) % 24, q = Math.floor(T * 30) / 30;
    const br = Math.sin(t * 1.7 + id), ease = smooth(clamp((t - s0) / 0.6, 0, 1));
    p.hy += (0.5 + 0.5 * br) * 0.8 * ease; p.nk += (1.6 * Math.sin(t * 0.8 + id) + 0.8 * br) * ease; p.hk += 1.4 * Math.sin(t * 1.1 + 1) * ease; p.mw = t * 1.6;
    p.rHy += 0.5 * br * ease; p.er = Math.max(p.er, hash2(Math.floor(t * 2.5), id, 9) < 0.1 ? 0.8 : 0);          // (an ear flicked at a fly)
    if (hash2(Math.floor(t * 8), id, 31) < 0.035) p.ey = 1;
    // the weight off one hind foot, and then the other
    const rest = smooth(clamp(Math.sin(t * 0.52 + id) * 3 - 1.6, 0, 1)) * ease; p.nhx += 3 * rest; p.nhu += 1.2 * rest; p.nhc += 0.42 * rest; p.hr += 0.8 * rest;
    const S = (a, u, c, x) => ({ nfu: u, nfc: c, nfx: x, nk: 10, hk: 8, er: 0 });
    ouPlay(p, q, [[1.0, null], [1.25, S(0, 8, 0.9, 4)], [1.4, S(0, 0, 0, 2), 'in'], [1.7, S(0, 0, 0, 2)], [1.95, S(0, 9, 1, 4)], [2.1, S(0, 0, 0, 2), 'in'], [2.9, null]]);
    const L = { lean: 10, tip: 22, lEx: 11, lEy: -37, lHx: 17, lHy: -39, rn: 0, face: 3, nk: -4, hk: 10, er: 0.9, rHx: 4, rHy: -37, wa: -98 };
    ouPlay(p, q, [[6.6, null], [7.3, L], [8.0, Object.assign({}, L, { tip: 26 })], [8.6, Object.assign({}, L, { tip: 20, face: 2 })], [9.1, Object.assign({}, L, { nk: 8, hk: 22, er: 0.1, face: 2 })], [9.6, Object.assign({}, L, { nk: -2, hk: 8, er: 0, face: 2 })], [10.4, null]]);
    // the mane shaken out: the neck stretched down, then rolled quick from side to side, so it shows as the head going in and out
    if (q > 12.4 && q < 14.6) { const k = smooth(clamp((q - 12.4) / 0.4, 0, 1)) * (1 - smooth(clamp((q - 14) / 0.6, 0, 1))), sh = Math.sin((q - 12.8) * 34) * smooth(clamp((q - 12.8) / 0.15, 0, 1)) * (1 - smooth(clamp((q - 13.7) / 0.3, 0, 1))); p.nk += (14 + 4 * sh) * k; p.hk += 14 * sh * k; p.mw = q * 34; p.wd = Math.max(p.wd, 0.4 * Math.abs(sh) * k); p.er = k; p.ey = 1; p.lean += (-2 + 1.2 * sh) * k; p.tip += (-8 + 3 * sh) * k; }
    const K = { rEx: -6, rEy: -32, rHx: 2, rHy: -32, wa: -7, lg: 34, lEx: 8, lEy: -35, lHx: 14, lHy: -34, nk: 20, hk: 2, tip: 8, face: 3 };
    ouPlay(p, q, [[17.6, null], [18.4, K], [19, Object.assign({}, K, { nk: 34, hk: -14, lHx: 16 })], [19.4, Object.assign({}, K, { nk: 28, hk: 6 })], [19.9, Object.assign({}, K, { nk: 36, hk: -16, lHx: 16, face: 0, tip: 0 })], [21.4, Object.assign({}, K, { nk: 30, face: 0, tip: -2 })], [22.4, null]]);
  },
  // (js/view.js asks every frame) the lance brought down at whoever aims at her; the horse steadied after a blow on it; its breath
  state(v, p, t, a) {
    const dt = clamp(t - (v.ouT == null ? t : v.ouT), 0, 0.1), A0 = View.F && View.F.arrive && View.F.arrive[v.u.id], arr = A0 != null && t < A0 + ARRIVE.outrider.len, hit = v.react && t >= v.react.t0, busy = !!a || v.u.down || hit || arr;
    if (v.ouT == null || t < v.ouT - 1e-6) { v.ouSee = 0; v.ouPat = null; } v.ouT = t;
    const aimed = !busy && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id) || v.dlAimTest);
    v.ouSee = clamp((v.ouSee || 0) + (aimed ? dt : -dt) / 0.42, 0, 1);
    const over = (n, k) => { const H = OU_POSES[n]; for (const c of OU_MOVED) p[c] = c in OU_SWITCH ? (k > 0.5 ? H[c] : p[c]) : lerp(p[c], H[c], k); };
    if (v.ouSee > 0) over('hover', smooth(Math.floor(v.ouSee * 20) / 20));
    // the horse was struck: once it has all four feet down she pats its neck, twice, and it settles
    if (v.hit && v.hit !== v.ouHit && !v.hit.parry && !v.u.down) { v.ouHit = v.hit; const h = ouHitsHorse(v.hit); v.ouPat = h ? v.hit.t0 + (v.hit.hold || 0) : null; Sfx.play(h ? 'ouNeigh' : 'ouSnort', 0.05); }
    if (v.ouPat != null && !busy) { const u = t - v.ouPat, k = smooth(clamp((u - 0.35) / 0.3, 0, 1)) * (1 - smooth(clamp((u - 1.5) / 0.45, 0, 1))); if (u > 2) v.ouPat = null; else if (k > 0) { over('pat', k); ouPats(p, u - 0.75, k); } }
    if (v.ouSee > 0 || v.ouPat != null) OU_FREE[v.u.id] = t;
    // its breath on the air, now and then
    const n = Math.floor(t / 2.6); if (v.ouBr !== n) { const first = v.ouBr == null; v.ouBr = n; if (!first && !v.u.down && !arr) { const b = ouAt(v, ouRig(p).Th(ouV(32.6, -33))); Fx.kind('ouBreath', { x: b.x, y: b.y, d: View.dirOf(v.u), t0: t, life: 0.9, seed: n }); } }
  },
};
const OU_FREE = {}, OU_TEST = {};          // (when she was last left alone: the idle starts from there; OU_TEST: the films' switches)
const ouHitsHorse = h => !!(OU_TEST.horse || (h && h.horse));
const OU_SWITCH = { face: 1, fl: 1, rn: 1, ey: 1, sb: 1 };
const OU_MOVED = ['lean', 'tip', 'drop', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'wa', 'lg', 'face', 'rn', 'hy', 'hr', 'nk', 'hk', 'er', 'ey'].concat(...OU_LEGS.map(l => [l + 'x', l + 'u', l + 'c']));
// two pats on the neck from s = 0, 0.3 s apart
function ouPats(p, s, k = 1) { const u = s / 0.3; if (u > 0 && u < 2) { const b = Math.abs(Math.sin(u * Math.PI)); p.lHy -= 3.2 * b * k; p.lHx -= 0.8 * b * k; } }
// a gesture: partial poses at their times, eased; what a key leaves out is the pose she was in
function ouPlay(p, T, K) {
  const n = K.length; if (T <= K[0][0] || T >= K[n - 1][0]) return false;
  let i = 0; while (i < n - 2 && T >= K[i + 1][0]) i++;
  const u = clamp((T - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1), e = K[i + 1][2], f = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u), A = K[i][1] || {}, B = K[i + 1][1] || {}, p0 = Object.assign({}, p);
  for (const c of new Set(Object.keys(A).concat(Object.keys(B)))) { const a = c in A ? A[c] : p0[c], b = c in B ? B[c] : p0[c]; p[c] = OU_SWITCH[c] ? (u > 0.5 ? b : a) : lerp(a, b, f); }
  return true;
}

// ---------------------------------------------------------------- riding
// The horse ridden d pixels along at a gait (w of it laid over the pose), a thud and dust for each hoof as it comes down.
function ouRide(v, p, kind, d, w = 1) {
  const G = OU_GAIT[kind], ph = d / G.stride, was = v.ouPh && v.ouPh.kind === kind ? v.ouPh.ph : null; v.ouPh = { kind, ph };
  ouGait(p, kind, ph, w);
  if (was == null || ph <= was || ph - was > 0.5 || w < 0.5) return;
  const t = View.F.t, dir = p.fl > 0.5 ? -1 : 1;
  for (const l of OU_LEGS) if (Math.floor(ph - G.land[l]) > Math.floor(was - G.land[l])) {
    const hind = l[1] === 'h', far = l[0] === 'f', x = v.x + dir * ((hind ? -15.5 : 16) + G.duty * G.stride * 0.5), y = v.y - (far ? 1 : 0);
    if ((v.ouZ || 1) < 0.9) { if ((v.ouZ || 1) > 0.3) Sfx.play('ouHoofFar'); continue; }          // (off toward the horizon)
    if (x < -30 || x > AW + 30) { Sfx.play(kind === 'walk' ? 'ouHoof' : 'ouHoofFar'); continue; }
    Sfx.play(kind === 'walk' ? 'ouHoof' : 'ouHoofHard');
    if (kind === 'walk') Fx.kind('ouDust', { x, y, d: -dir, r: 2.4, n: 3, t0: t, life: 0.4, seed: Math.floor(ph * 4) + (hind ? 5 : 0) });
    else { const big = kind === 'gallop' ? 1.25 : 1; Fx.kind('ouDust', { x: x - dir * 4, y, d: -dir, r: (hind ? 7 : 5) * big, t0: t, life: 0.75 * big, seed: Math.floor(ph * 8) + (far ? 3 : 0) + (hind ? 7 : 0) }); if (hind) Fx.kind('ouClods', { x, y, d: -dir, n: 4, t0: t, life: 0.5, seed: Math.floor(ph * 9) + (far ? 5 : 1) }); }
  }
}

// ---------------------------------------------------------------- effects: one rolling body of dust, clods, breath
const OU_DUST = ['#3e2a2a', '#5a3e38', '#7a5648', '#9c7460'];
const ouPx = (q, x, y, c, a = 1) => { if (a <= 0.05) return; q.globalAlpha = Math.ceil(clamp(a, 0, 1) * 5) / 5; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a few lobes rolling up and back, merged into one cloud and lit from above; it thins from the edges in
FX_KINDS.ouDust = function (q, e, u, dt) {
  const r = e.r, L = [], n = e.n || 5;
  for (let i = 0; i < n; i++) { const h = hash2(i, e.seed, 1), g = hash2(i, e.seed, 2), k = easeOut(u); L.push([e.d * (2 + i * r * 0.55) * (0.5 + k) + (h - 0.5) * 3, -r * 0.35 - (2 + g * r * 0.9) * k, r * (0.55 + 0.4 * h) * (0.55 + 0.75 * k)]); }
  const R = r * 1.6, x0 = Math.min(...L.map(l => l[0])) - R, x1 = Math.max(...L.map(l => l[0])) + R, y0 = Math.min(...L.map(l => l[1])) - R;
  for (let y = Math.floor(y0); y <= 1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    const wx = x + 1.2 * Math.sin(y * 0.6 + e.seed + dt * 5), wy = y + 1.1 * Math.sin(x * 0.5 + e.seed * 2); let f = 0, gy = 0, gx = 0;
    for (const [lx, ly, lr] of L) { const dx = (wx - lx) / (lr * 1.4), dy = (wy - ly) / (lr * 1.4), z = 1 - dx * dx - dy * dy; if (z > 0) { f += z * z; gx += dx * z; gy += dy * z; } }
    if (f < 0.26 + 0.75 * u * u) continue;
    const j = hash2(Math.floor(x + e.x) >> 1, y >> 1, e.seed); if (f < 0.42 + 0.9 * u * u && j < 0.5) continue;
    const l = -(gy * 0.9 + gx * 0.35 * e.d * -1) * 1.5 + (j - 0.5) * 0.25; ouPx(q, e.x + x, e.y + y, OU_DUST[l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.25 ? 1 : 0], 0.95 - u * 0.5);
  }
  q.globalAlpha = 1;
};
FX_KINDS.ouClods = function (q, e, u, dt) { for (let i = 0; i < e.n; i++) { const h = hash2(i, e.seed, 4), g = hash2(i, e.seed, 5), x = e.x + e.d * (20 + 60 * h) * dt, y = Math.min(e.y, e.y - 2 - (60 + 50 * g) * dt + 170 * dt * dt); ouPx(q, x, y, OU_DUST[0]); if (h > 0.5) ouPx(q, x + 1, y, '#2e241e'); } q.globalAlpha = 1; };
FX_KINDS.ouBreath = function (q, e, u) { const x = e.x + e.d * (2 + 9 * easeOut(u)), y = e.y + 1 - 3 * u, r = 1.2 + 2.6 * u; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (Math.hypot(i, j * 1.3) <= r && hash2(i + 9, j + 9, e.seed) > u * 0.9) ouPx(q, x + i, y + j, '#d8d4d0', 0.4 * (1 - u)); q.globalAlpha = 1; };
// her, far off: a rider a few pixels tall at the head of a long low line of dust
FX_KINDS.ouFar = function (q, e, u, dt) {
  const x = lerp(e.x0, e.x1, u), y = e.y, s = lerp(1, 1.6, u), N = Math.round(46 * s);
  for (let i = 3; i < N; i++) { const k = i / N, h = (1 + 6 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * (1 - k * 0.5)) * s, X = x - e.d * i; for (let j = 0; j < h; j++) { const n = hash2(Math.round(X) >> 1, j >> 1, 3); if (n < k * 0.9 + (j / h) * 0.3 - 0.1) continue; ouPx(q, X, y - j, OU_DUST[j > h * 0.6 ? 3 : j > h * 0.3 ? 2 : 1], (0.85 - k * 0.6) * Math.min(1, u * 6)); } }
  const bob = Math.floor(dt * 9) % 2, B = [[-2, -2], [-1, -2], [0, -2], [1, -2], [2, -3], [3, -4], [0, -3], [0, -4], [-1, -3], [-2 + bob, -1], [2 - bob, -1]]; for (const [a, b] of B) ouPx(q, x + a * e.d, y + b - (b < -1 ? bob : 0), '#120e10'); ouPx(q, x + 1 * e.d, y - 6 - bob, '#58a0d2'); ouPx(q, x, y - 6 - bob, '#58a0d2'); ouPx(q, x + 1 * e.d, y - 5 - bob, '#2e2016');
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- her entrance
// HER ENTRANCE (9 s, star). A line of dust runs along the horizon with a dot at the head of it, and turns in. The hooves get louder. She
// comes through behind the party at a gallop, right to left and off the stage; comes back in front of them at a canter, looking them
// over; reins in, the horse sits down on its quarters and goes up, wheels round on its hind legs, and lands facing them. Two pats.
const OU_IN = { far: 0.1, farL: 2.3, a0: 2.3, a1: 4.6, b0: 4.72, b1: 7.1, up: 7.55, turn: 7.8, land: 8.2, pat: 8.85, off: 820, far2: 540, skid: 34 };
ouPose('eRide', Object.assign({}, OU_POSES.couch)); ouPose('ePass', Object.assign({}, OU_POSES.ride, { face: 2 }));
ouPose('eTurn', Object.assign({}, OU_POSES.rear, { tn: 0.34, hr: -40 }));
ARRIVE.outrider = {
  len: 10, star: true, cam: { dx: -132, dy: -118, z: 0.625 },
  keys: [[0, 'eRide'], [OU_IN.a1, 'eRide'], [OU_IN.b0, 'ePass'], [OU_IN.b1, 'ePass'], [OU_IN.b1 + 0.22, 'stop', 0.22, 'out'], [OU_IN.up - 0.02, 'stop'], [OU_IN.turn + 0.06, 'rear', 0.26, 'out'], [OU_IN.land - 0.14, 'rear'], [OU_IN.land, 'land', 0.14, 'in'], [OU_IN.land + 0.12, 'land'], [OU_IN.land + 0.5, 'pat', 0.38], [9.5, 'pat'], [10, 'idle', 0.5]],
  at(v, s, p) {
    const d = View.dirOf(v.u), I = OU_IN; let x = 0;
    if (s < I.a0) return { dx: -d * 900, alpha: 0 };
    if (s < I.b0) {          // (through behind them, at a gallop)
      const k = clamp((s - I.a0) / (I.a1 - I.a0), 0, 1); x = lerp(-280, I.off - 280, k); p.dz = 30; p.wa += 2 * Math.sin(s * 9); ouRide(v, p, 'gallop', I.off * k);
    } else if (s < I.b1 + 0.45) {          // (back in front of them, at a canter; the last of it is the skid)
      const k = clamp((s - I.b0) / (I.b1 - I.b0), 0, 1), sk = easeOut(clamp((s - I.b1) / 0.45, 0, 1)); p.fl = 0; p.dz = lerp(-24, 0, smooth(clamp((k - 0.72) / 0.28, 0, 1)));
      x = lerp(I.far2, I.skid, k) - I.skid * sk; ouRide(v, p, 'canter', (I.far2 - I.skid) * k, s < I.b1 ? 1 : 1 - smooth(clamp((s - I.b1) / 0.2, 0, 1)));
    } else if (s < I.land) {          // (up, and round)
      const k = smooth(clamp((s - I.turn) / 0.34, 0, 1)), c = Math.cos(k * Math.PI); p.tn = Math.max(0.34, Math.abs(c)); p.fl = k < 0.5 ? 0 : 1; p.pw = (s - I.up) * 13;
    }
    if (s >= I.pat && s < I.pat + 0.65) ouPats(p, s - I.pat);
    return { dx: d * x };
  },
  cues: [
    [OU_IN.far, (V, v, t) => { const d = View.dirOf(v.u); Fx.kind('ouFar', { x0: v.u.x + d * 330, x1: v.u.x - d * 150, y: OU_FAR_Y, d: -d, t0: t, life: OU_IN.farL }); Sfx.play('ouFar'); }],
    [OU_IN.b1, (V, v, t) => { Sfx.play('ouSkid'); for (let i = 0; i < 3; i++) Fx.kind('ouDust', { x: v.x - 12 + i * 9, y: v.y + 1, d: 1, r: 8, t0: t + i * 0.09, life: 0.9, seed: 40 + i }); }],
    [OU_IN.up, () => Sfx.play('ouNeigh')], [OU_IN.turn, () => Sfx.play('ouCloth')],
    [OU_IN.land, (V, v, t) => { const d = View.dirOf(v.u); Sfx.play('ouStomp'); V.shake = { t0: t, amp: 3, dir: d, len: 0.25 }; for (const s of [1, -1]) Fx.kind('ouDust', { x: v.x + d * 16 + s * 4, y: v.y + 1, d: s, r: 8, t0: t, life: 0.85, seed: 50 + s }); Fx.kind('ouClods', { x: v.x + d * 18, y: v.y, d, n: 7, t0: t, life: 0.5, seed: 8 }); }],
    [OU_IN.pat + 0.28, () => Sfx.play('ouPat')], [OU_IN.pat + 0.58, () => Sfx.play('ouPat')], [9.5, () => Sfx.play('ouSnort')],
  ],
};
const OU_FAR_Y = FIGHT_Y - 92;          // (the far edge of the ground)

// ---------------------------------------------------------------- her fall
// HER FALL (6.6 s). Rocked back; she sags onto its neck. It lowers its head and stands still for her. She brings her leg over, slides down
// its near side with the lance for a prop, and stands against its shoulder with her head down. It brings its head round to her. She looks
// at the party, and pats its neck twice. She never lies down.
ouPose('fSag', { lean: 9, tip: 24, face: 1, rEx: -4, rEy: -34, rHx: 4, rHy: -33, wa: -70, lEx: 11, lEy: -38, lHx: 17, lHy: -39, rn: 0, nk: 14, hk: 8, hy: 1 });
ouPose('fSwing', { lean: 4, tip: 14, drop: -3, ff: 5, fb: -3, ffy: 13, fby: 17, face: 3, rEx: -2, rEy: -36, rHx: 8, rHy: -36, wa: -92, lg: 42, lEx: 8, lEy: -38, lHx: 14, lHy: -39, rn: 0, nk: 18, hk: 6, ft: 0.12, rx: 5 });
ouPose('fSlide', { lean: 1, tip: 12, ff: 5, fb: 0, ffy: 12, fby: 12, face: 1, rEx: 2, rEy: -36, rHx: 10, rHy: -38, wa: -92, lg: 34, lEx: 4, lEy: -40, lHx: 9, lHy: -45, rn: 0, nk: 20, hk: 6, ft: 0.8, rx: 8 });
ouPose('fLand', { lean: 3, tip: 18, drop: 4, ff: 6, fb: -2, ffy: 14, fby: 14, face: 1, rEx: 4, rEy: -34, rHx: 10, rHy: -36, wa: -92, lg: 41, lEx: 4, lEy: -36, lHx: 8, lHy: -40, rn: 0, nk: 20, hk: 6, ft: 1, rx: 8 });
ouPose('fLean', { lean: -3, tip: 18, drop: 1, ff: 8, fb: 1, ffy: 14, fby: 14, face: 3, rEx: 3, rEy: -33, rHx: 8, rHy: -36, wa: -94, lg: 42, lEx: 4, lEy: -33, lHx: 4, lHy: -30, rn: 0, nk: 18, hk: 4, ft: 1, rx: 8 });
ouPose('fNose', Object.assign({}, OU_POSES.fLean, { nk: 24, hk: 34, er: 0, tip: 12 }));
ouPose('fLook', Object.assign({}, OU_POSES.fNose, { tip: -2, face: 2, lEx: 9, lEy: -40, lHx: 14, lHy: -42, nk: 21, hk: 28 }));
// Back up into the saddle (1.5 s, for step 9): a dip at the knees, a spring off the lance, her leg over, and the horse taking her weight.
ouPose('mDip', Object.assign({}, OU_POSES.fLand, { drop: 7, lean: 5, tip: 4, face: 0, lEx: 5, lEy: -38, lHx: 8, lHy: -45, nk: 8, hk: 4 }));
ouPose('mUp', Object.assign({}, OU_POSES.fSwing, { face: 0, tip: 4, lean: 6, drop: -5, nk: 2, hk: 8, hy: 1 }));
ouPose('mSit', Object.assign({}, OU_POSES.idle, { drop: 2, hy: 3, nk: 12, tip: 6, lean: 2, wa: -78 }));
const OU_MOUNT = [[0, 'fLean'], [0.35, 'mDip', 0.3], [0.45, 'mDip'], [0.8, 'mUp', 0.35, 'out'], [1.08, 'mSit', 0.26, 'in'], [1.5, 'idle', 0.36]];
FALL.outrider = {
  len: 6.6, lie: 1.2,
  keys: [[0, 'hurt'], [0.45, 'fSag', 0.45, 'out'], [1.4, 'fSag'], [1.85, 'fSwing', 0.45], [2.0, 'fSwing'], [2.5, 'fSlide', 0.5, 'in'], [2.66, 'fLand', 0.16, 'in'], [2.8, 'fLand'], [3.3, 'fLean', 0.5], [3.9, 'fLean'], [4.5, 'fNose', 0.6], [4.8, 'fNose'], [5.3, 'fLook', 0.5]],
  at(v, s, p) { if (s > 1.2) { p.mw = s * 1.6; p.hy += 0.4 + 0.4 * Math.sin(s * 2); } if (s > 5.5 && s < 6.2) ouPats(p, s - 5.55); return {}; },
  cues: [[0.35, () => Sfx.play('ouCloth')], [0.9, () => Sfx.play('ouSnort')], [1.7, () => Sfx.play('ouCloth')], [2.66, (V, v, t) => { Sfx.play('ouHoof'); Fx.dust({ x: v.x + View.dirOf(v.u) * 8, y: v.y, dir: 1, n: 3, t0: t }); }], [4.5, () => Sfx.play('ouSnort')], [5.82, () => Sfx.play('ouPat')], [6.12, () => Sfx.play('ouPat')]],
};

// ---------------------------------------------------------------- sounds: hooves on dry ground, leather, a horse
Object.assign(SOUNDS, {
  ouHoof(S, t) { S.thump(t, { f0: 130, f1: 62, dur: 0.09, gain: 0.2 }); S.burst(t, { dur: 0.03, f: 900, q: 1.6, gain: 0.07 }); },
  ouHoofHard(S, t) { S.thump(t, { f0: 150, f1: 52, dur: 0.12, gain: 0.34 }); S.burst(t, { dur: 0.045, f: 700, f1: 260, type: 'lowpass', gain: 0.16 }); },
  ouHoofFar(S, t) { S.thump(t, { f0: 100, f1: 46, dur: 0.1, gain: 0.14 }); },
  ouStomp(S, t) { for (const d of [0, 0.05]) { S.thump(t + d, { f0: 160, f1: 40, dur: 0.26, gain: 0.5 }); S.burst(t + d, { dur: 0.1, f: 600, f1: 180, type: 'lowpass', gain: 0.24 }); } },
  ouFar(S, t) { for (let i = 0; i < 30; i++) { const k = i / 30, a = t + i * 0.075; if (i % 4 !== 3) S.thump(a, { f0: 80, f1: 44, dur: 0.07, gain: 0.02 + 0.1 * k * k }); } S.swish(t, { dur: 2.4, f0: 180, fp: 420, f1: 260, q: 0.5, gain: 0.05, peak: 0.9, pan: 0 }); },
  ouSkid(S, t) { S.burst(t, { dur: 0.42, f: 1400, f1: 320, type: 'lowpass', gain: 0.22 }); S.swish(t, { dur: 0.4, f0: 900, fp: 600, f1: 240, q: 0.7, gain: 0.1, peak: 0.2, pan: 0 }); },
  ouCloth(S, t) { S.swish(t, { dur: 0.22, f0: 320, fp: 760, f1: 340, q: 0.7, gain: 0.08, peak: 0.5, pan: 0.3 }); },
  ouPat(S, t) { S.burst(t, { dur: 0.04, f: 420, q: 1.2, gain: 0.16 }); S.thump(t, { f0: 180, f1: 110, dur: 0.05, gain: 0.1 }); },
  ouSnort(S, t) { for (let i = 0; i < 7; i++) S.burst(t + i * 0.034, { dur: 0.04, f: 520 - i * 24, q: 0.9, gain: 0.1 * (1 - i / 9) }); },
  ouNeigh(S, t) { for (let i = 0; i < 13; i++) { const k = i / 12, f = 1180 - 620 * k + (i % 2 ? 90 : -60); S.tone(t + i * 0.052, 0.066, { type: 'sawtooth', f0: f, f1: f * 0.93, gain: 0.05 * (1 - k * 0.6), attack: 0.008 }); S.burst(t + i * 0.052, { dur: 0.05, f: f * 1.6, q: 2, gain: 0.04 * (1 - k * 0.5) }); } },
});

// ---------------------------------------------------------------- a kit to stand her up (her moves are step 8)
KITS.outrider = { name: 'The Outrider', art: 'outrider', bossy: true, hp: 11000, stats: { str: 60, mag: 10, def: 16, res: 14, spd: 34, eva: 0 }, stagger: 50, passive: true };          // (passive like the training post until her moves are written)
FIGHTS.outrider = { name: 'The Outrider', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'outrider', x: 452, y: FIGHT_Y }] };
