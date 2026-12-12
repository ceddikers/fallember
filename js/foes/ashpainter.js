'use strict';
// THE ASH PAINTER'S BODY (moves: ashpainter-moves.js; effects and sounds: ashpainter-fx.js). Look B, "The Banner Back":
// very tall and thin, one of the ash people; a square mask of fired clay; a frame on his back with three painted cloths hanging
// off a crossbar (a bird, a horse, a bull); a brush as long as a spear whose head is a smouldering bundle; a pot of embers at
// his hip. Dark body, one accent: the wet fire on the brush and the cloths.
//
// Pose channels over cast.js's: pa the brush's angle from the near hand (0 at the enemy, 90 down; goes the short way round),
// sl how far the hand has slid up the shaft, two 0..1 the far hand on the shaft too, gr pixels along it from the near hand,
// pb the angle of the stick in the far hand once the brush is broken, bend how far the bristles trail, cl how hard the cloths
// and the robe blow back, go/gait/run the walk, kn kneeling. half 0/1 and n (cloths left) are set each frame, not by poses.

const AP_ARM = 14.5, AP_F = 32, AP_B = 32, AP_L = 25;
const AP_FIRE = ['#3a0c04', '#8a2006', '#d8480c', '#ff8a24', '#ffc860', '#fff2c0'], AP_FP = AP_FIRE.map(PK), AP_COAL = ['#08070a', '#141116', '#26202a'].map(PK);
const APK = { hip: 27, sh: 21, headUp: 41, thigh: 13.8, shin: 13.8, arm: [AP_ARM, AP_ARM],
  pal: { m: '#3e2a22', M: '#7c563f', N: '#b58c6c', W: '#e2c4a2', x: '#5e4232', e: '#050304', i: '#ff8a24', c: '#09080b', C: '#17141a', d: '#2a252d' },
  ramps: {
    apRobe: ['#09080b', '#17141a', '#2a252d', '#463e48'], apRobeF: ['#060507', '#0f0d11', '#1c181f', '#302a33'], apCloth: ['#120d0b', '#2a201a', '#4a3a2e', '#75604a'], apClothF: ['#0c0908', '#1c1511', '#33271f', '#524234'],
    apSheet: ['#241812', '#47321f', '#6d5033', '#9a7850'], apSheetF: ['#180f0b', '#322216', '#4e3824', '#70543a'], apArm: ['#0c0909', '#1f1715', '#3a2a24', '#5c443a'], apArmF: ['#080606', '#150f0e', '#281d19', '#40302a'],
    apClay: ['#3e2a22', '#7c563f', '#b58c6c', '#e2c4a2'], apWood: ['#0b0807', '#1c1410', '#33251c', '#57412f'], apCord: ['#2a1c12', '#5a3f28', '#8e6a44', '#bd9664'],
  } };
APK.head = [
  '................', '................', '..cccccccccc....', '..cCdddddCCCc...', '.cCdCCddCmmmmmm.', '.cCCdCCCmNNNWWWm', '.cdCCdCCmNNNNWWm', '.cCdCCdCmNNNNNWm',
  '.cCCdCCCmeeeNeem', '.cdCCdCCmNNiNNNm', '.cCdCCCCmNxNNNNm', '.cCCdCCCmMNxNNNm', '.ccCCdCCmMNNNNNm', '..cCCCCCmMMNNNMm', '..ccCCCCmmmmmmm.', '....cccc........',
];
// the three pictures (in the order they go: the bird first off, the bull last)
const AP_PICS = [
  ['#...........#', '##.........##', '.##.......##.', '.#####.#####.', '..#########..', '..#########..', '...#.###.#...', '...#######...', '....#####....', '....#####....', '.....#.#.....', '.....###.....'],
  ['.........##..', '........####.', '.......###.#.', '#.....####...', '##.########..', '.##########..', '..#########..', '..###...###..', '.##.#....#.#.', '.#..##..#...#', '#....#..#....', '......#......'],
  ['......#......', '#....###....#', '##...#.##..##', '###..###..###', '.#####.#####.', '..####.####..', '...##.#.##...', '.....###.....', '.....###.....', '....##.##....', '...##...##...', '...#.....#...'],
];
const apMix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }), apOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });

// ---------------------------------------------------------------- the body for a pose
function apRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1), kn = clamp(p.kn || 0, 0, 1);
  if (go > 0) {          // a long slow stride, the frame on his back nodding after each step
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph), c = Math.cos(ph);
    q.ff = lerp(p.ff, 2 + 15 * s, go); q.fb = lerp(p.fb, 1 - 15 * s, go); q.ffy = (p.ffy || 0) + go * Math.max(0, c) * 4; q.fby = (p.fby || 0) + go * Math.max(0, -c) * 4;
    q.drop = p.drop + go * 2.4 * Math.abs(s); q.lean = p.lean + go * 1.6 * s; q.tip = p.tip + go * 3 * Math.abs(s); q.pa = p.pa + go * 3 * c; q.cl = p.cl + go * 2 * Math.abs(s);
  }
  const G = castRig(APK, q); G.p = q;
  if (kn > 0) {
    const mix = (L, H, K, F) => { for (const [k, v] of [['H', H], ['K', K], ['F', F]]) L[k] = { x: lerp(L[k].x, v.x, kn), y: lerp(L[k].y, v.y, kn) }; };
    mix(G.back, { x: -2, y: G.hipY + 1 }, { x: -5, y: -3 }, { x: -19, y: -2 }); mix(G.front, { x: 2, y: G.hipY + 1 }, { x: 6, y: -3 }, { x: -9, y: -1 });
  }
  const half = p.half > 0.5, two = half ? 0 : smooth(clamp(p.two, 0, 1)), an = q.pa; G.half = half;
  G.f = half ? 20 : AP_F + p.sl; G.b = half ? 10 : AP_B - p.sl;
  let a = an * D2R, ux = Math.cos(a), uy = Math.sin(a); const len = G.f + AP_L, fl = (p.emb || 1) - G.hand.y; if (uy * len > fl && Math.abs(ux) > 0.1) { uy = Math.max(0, fl / len); ux = Math.sign(ux) * Math.sqrt(1 - uy * uy); }          // (its head stops at the ground)
  G.u = { x: ux, y: uy }; G.an = Math.atan2(uy, ux) / D2R; G.at = castAt(G.hand, G.an); G.tip = G.at(G.f + AP_L * 0.9, p.bend * 0.8); G.mid = G.at(G.f + AP_L * 0.55, p.bend * 0.3);
  if (two > 0) G.handL = apMix(G.handL, G.at(p.gr), two);
  G.atL = castAt(G.handL, p.pb); G.tipL = G.atL(26);
  G.elR = bwElbow(G.sR, G.hand, AP_ARM, AP_ARM); G.elL = bwElbow(G.sL, G.handL, AP_ARM, AP_ARM);
  return G;
}
// ---------------------------------------------------------------- parts
// the bristles: black at the root, red through them, white at the point; ht how hot
function apHead(B0, ux, uy, L, bend, ht, t, big = 1) {
  prPart(); const T = { x: B0.x + ux * L, y: B0.y + uy * L }, [x0, y0, x1, y1] = prBox(Math.min(B0.x, T.x) - 18, Math.min(B0.y, T.y) - 18, Math.max(B0.x, T.x) + 18, Math.max(B0.y, T.y) + 18);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - B0.x, dy = y + 0.5 + PR.oy - B0.y, k = (dx * ux + dy * uy) / L; if (k < 0 || k > 1) continue;
    const w = -uy * dx + ux * dy - bend * k * k, hw = (k < 0.36 ? lerp(2.4, 6.4, Math.sin(k / 0.36 * Math.PI / 2)) : 6.4 * Math.pow(Math.max(0, 1 - (k - 0.36) / 0.64), 0.62)) * big; if (Math.abs(w) > hw + 0.2) continue;
    const s = Math.floor(w * 1.2 + 30), heat = k * 1.35 - 0.36 + 0.34 * (hash2(s, 2, 5) - 0.5) + 0.3 * (bzNoise(w / 2.2, k * 5 - t * 1.6, 3) - 0.5) + (ht - 1) * 0.5 - Math.abs(w) / hw * 0.1, i = y * PR.SW + x;
    PR.col[i] = heat > 0.12 ? AP_FP[clamp(Math.floor(heat * 6.6), 0, 5)] : AP_COAL[hash2(s, 1, 7) < 0.4 ? 2 : hash2(s, 3, 7) < 0.6 ? 1 : 0]; PR.id[i] = PR.cur;
  }
}
function apBrush(G, R, p) {
  const at = G.at, f = G.f, b = G.b, t = p.T;
  prPart(); prCap(at(-b), at(f), 1.3, 1.5, R.apWood); for (let k = -b + 4; k < f - 5; k += 9) prLine(at(k, -1.4), at(k, 1.4), R.apWood.d, true);
  if (!G.half) { prPart(); prCap(at(-b - 2), at(-b + 1), 1.9, 1.6, R.apCord); const e = at(-b - 3); prPart(); prNoRim(); prChain([e, apOff(e, -p.cl * 0.3, 5), apOff(e, 1 - p.cl * 0.8, 10)], [0.7, 0.7, 0.5], R.apCord); }
  else for (const [s, l] of [[-1, 2.5], [0, 4.4], [1, 1.6]]) { prLine(at(-b, s), at(-b - l, s), AP_FP[l > 4 ? 3 : 2]); }          // (splintered where it broke, and still hot)
  for (const k of [6, 9, 12]) { prPart(); prCap(at(k, -1.6), at(k + 1, 1.6), 0.8, 0.8, R.apCord); }
  apHead(at(f), G.u.x, G.u.y, AP_L, p.bend, p.hot, t);
  prPart(); prCap(at(f - 3), at(f + 1.4), 2.3, 3, R.apCord); prLine(at(f - 1, -2.6), at(f - 1, 2.6), R.apCord.d, true);
}
function apStick(G, R, p) {          // the other half of it, in his far hand: its broken end frayed, and lit
  const at = G.atL; prPart(); prCap(at(-9), at(22), 1.5, 1.3, R.apWood); for (const k of [-2, 8, 16]) prLine(at(k, -1.4), at(k, 1.4), R.apWood.d, true);
  const c = Math.cos(p.pb * D2R), s = Math.sin(p.pb * D2R); apHead(at(19), c, s, 13, p.bend * 0.4, p.hot + 0.2, p.T + 3, 0.46);
}
function apPot(a, R, t, sw) {
  const c = { x: a.x + sw, y: a.y + 9 }; prPart(); prNoRim(); prLine(a, { x: c.x - 3, y: c.y - 4 }, R.apCord.l); prLine(apOff(a, 1, 0), { x: c.x + 3, y: c.y - 4 }, R.apCord.m);
  prPart(); prEll(c, 5.4, 5, R.apClay, 0.9); prPart(); prCap(apOff(c, -3.4, -4.4), apOff(c, 3.4, -4.4), 1.3, 1.3, R.apClay);
  for (let x = -3; x <= 3; x++) { prDot(apOff(c, x, -4.6), AP_FP[hash2(x, Math.floor(t * 6), 3) < 0.5 ? 4 : 3]); if (Math.abs(x) < 3) prDot(apOff(c, x, -5.6), AP_FP[hash2(x, Math.floor(t * 6), 4) < 0.5 ? 2 : 3]); }
  for (const [x, l] of [[-3, 5], [-1, 3], [2, 6], [3, 3]]) for (let y = 0; y < l; y++) prDot(apOff(c, x, -3 + y), AP_FP[y > l - 2 ? 3 : 1]);
}
function apArm(s, e, h, R, far, r) {
  const A = far ? R.apArmF : R.apArm, C = far ? R.apRobeF : R.apRobe, m = apMix(s, e, 0.42);
  prPart(); prCap(m, e, r, r * 0.86, A); prPart(); prCap(e, h, r * 0.88, r * 0.72, A);
  for (const k of [0.35, 0.6]) { const a = apMix(e, h, k); prLine(apOff(a, -1.6, 1), apOff(a, 1.6, -1), A.d, true); }
  prPart(); prEll(h, 2.6, 2.3, A); prDot(apOff(h, 1, -1), AP_FP[2]); prDot(apOff(h, 0, 1), AP_FP[1]); prDot(apOff(h, 2, 0), AP_FP[3]);          // (paint on his fingers)
  prPart(); prPoly([apOff(s, -3.6, -3), apOff(s, 3.4, -3.4), apOff(m, 4.4, 0), apOff(m, 3, 4), apOff(m, -1, 5), apOff(m, -5, 3.4)], C, 0.9); prStrokes(C, 1.4, { len: 6, wid: 1, seed: 6, clump: 0.25 });
  prPart(); prCap(apOff(m, -3.8, 1), apOff(m, 3.4, -0.6), 0.8, 0.8, R.apCord);
}
// where a point (u across, v down) of a hanging cloth is
const apSheetAt = (a, w, h, k, t, sd) => (u, v) => ({ x: a.x + u * w - k * v * v * 22 + Math.sin(t * 1.7 + v * 3 + sd) * 1.5 * v, y: a.y + v * h - Math.abs(k) * v * 10 + Math.sin(u * 3 + t + sd) * 0.6 });
function apSheet(a, w, h, k, C, pic, t, sd, lit) {
  const at = apSheetAt(a, w, h, k, t, sd), P = []; for (const v of [0, 0.25, 0.5, 0.75, 1]) P.push(at(1, v)); for (let i = 0; i <= 6; i++) P.push(apOff(at(1 - i / 6, 1), 0, i % 2 ? -3.4 : 0)); for (const v of [0.75, 0.5, 0.25, 0]) P.push(at(0, v));
  prPart(); prPoly(P, C, 0.5); prStrokes(C, Math.PI / 2 + k * 0.3, { len: 12, wid: 1, seed: sd, clump: 0.12 });
  for (const s of [0.07, 0.93]) for (let v = 0.04; v < 0.9; v += 0.02) prDot(at(s, v), C.d);          // (a hem)
  const G = AP_PICS[pic], n = G.length, m = G[0].length, pw = w * 0.82, ph = pw * n / m, v0 = 0.42 - ph / h / 2;
  for (let y = 0; y < ph * 1.5; y++) for (let x = 0; x < pw * 1.5; x++) {
    const gx = x / 1.5 / pw, gy = y / 1.5 / ph, c = G[Math.min(n - 1, Math.floor(gy * n))][Math.min(m - 1, Math.floor(gx * m))]; if (c !== '#') continue;
    const r = hash2(Math.floor(gx * 26), 3, pic), fl = bzNoise(gx * 5, gy * 5 - t * 0.9, pic + 4); prDot(at(0.09 + gx * 0.82, v0 + gy * ph / h), AP_FP[clamp(Math.round(2.2 + (fl - 0.5) * 2.6 + (r - 0.5) + lit * 2), 1, 5)]);
  }
  for (const [u, l] of [[0.3, 0.16], [0.62, 0.24], [0.74, 0.1]]) for (let i = 0; i < l; i += 0.02) prDot(at(u, v0 + ph / h + i - 0.04), AP_FP[i > l - 0.03 ? 3 : 1]);          // (it ran, before it dried)
}
// the frame: where its crossbar is
const apBar = (G, p) => ({ x: G.lean - 9 - p.cl * 0.2, y: G.sR.y - 30 + p.cl * 0.25 });
const AP_HANG = [[4, -1, 16, 27], [-15, 0, 20, 54], [-36, 1, 20, 43]];          // (bird over his shoulder, horse, bull: from the bar's middle; width, height)
function apFrame(G, R, p) {
  const B = apBar(G, p), t = p.T, k = 0.1 + p.cl * 0.075, u = G.lean, pick = p.n | 0;
  prPart(); prCap({ x: u - 6, y: G.hipY - 4 }, B, 1.6, 1.4, R.apWood);
  // (the first to go is the bull, at the back, then the bird, and the horse last: n is how many are left)
  const on = [pick > 1, pick > 0, pick > 2];
  for (const i of [2, 0, 1]) { const [dx, dy, w, h] = AP_HANG[i]; if (on[i]) apSheet({ x: B.x + dx, y: B.y + dy }, w, h, k * (i === 1 ? 1 : 1.1), i === 1 ? R.apSheet : R.apSheetF, [2, 1, 0][i], t, 3 + i * 3, p.lit); else if (p.n < 3) for (const e of [1, w - 3]) { prPart(); prNoRim(); const s = { x: B.x + dx + e, y: B.y + dy }; prChain([s, apOff(s, -p.cl * 0.3, 4), apOff(s, -p.cl * 0.8 + Math.sin(t * 3 + e) * 0.8, 8)], [1.4, 1.2, 0.5], R.apSheetF); } }          // (rags left on the bar)
  prPart(); prChain([{ x: B.x - 38, y: B.y + 4 }, { x: B.x - 14, y: B.y - 1 }, { x: B.x + 4, y: B.y - 2 }, { x: B.x + 24, y: B.y + 2 }], [1.1, 1.5, 1.5, 1], R.apWood);
  for (const dx of [-32, -22, -12, 0, 8, 17]) { prPart(); prCap({ x: B.x + dx, y: B.y - 2 + Math.abs(dx + 6) * 0.06 }, { x: B.x + dx, y: B.y + 2.4 + Math.abs(dx + 6) * 0.06 }, 0.8, 0.8, R.apCord); }
}
function apBody(G, R, p) {
  const y = G.hipY, u = G.lean, sh = G.sR.y, cl = p.cl, kn = clamp(p.kn, 0, 1);
  for (const [L, f] of [[G.back, 1], [G.front, 0]]) { const C = f ? R.apClothF : R.apCloth; castLeg(L, f ? R.apRobeF : R.apRobe, C, { r: 3.4, boot: 0.1 }); for (const k of [0.3, 0.5, 0.7]) { const q = apMix(L.K, L.F, k); prLine(apOff(q, -2.6, 1), apOff(q, 2.6, -1), C.d, true); } }
  // the robe from the belt to below the knee, its hem singed and blown back
  const fx = Math.max(G.front.K.x, G.back.K.x) + 5, hx = Math.min(G.front.K.x, G.back.K.x) - 7 - cl * 0.9, N = 7, A = [{ x: u * 0.2 - 9, y: y - 4 }, { x: u * 0.2 + 9, y: y - 4 }, { x: u * 0.2 + 10, y: y + 4 }], hem = Math.min(-1, lerp(y + 19, -1, kn));
  for (let i = 0; i <= N * 2; i++) { const k = i / (N * 2); A.push({ x: lerp(fx, hx, k), y: Math.min(-0.5, hem - (i % 2 ? 2.4 + 2 * hash2(i, 1, 8) : 0.6 * hash2(i, 2, 4)) - Math.max(0, cl) * k * 0.6) }); }
  A.push({ x: u * 0.2 - 10.5 - cl * 0.15, y: y + 4 }); prPart(); prPoly(A, R.apRobe, 0.8); prStrokes(R.apRobe, Math.PI / 2 + 0.04 * cl, { len: 14, wid: 1, seed: 11, clump: 0.2 });
  for (let i = 3; i < A.length - 1; i += 2) if (hash2(i, 5, 2) < 0.75) prDot(apOff(A[i], 0, -1), AP_FP[hash2(i, Math.floor(p.T * 3), 2) < 0.5 ? 1 : 2]);
  // his chest; paint dried down it
  prPart(); prPoly([{ x: u - 12, y: sh }, { x: u + 10, y: sh - 1 }, { x: u * 0.8 + 11, y: sh + 8 }, { x: u * 0.4 + 8, y: y - 3 }, { x: u * 0.4 - 9, y: y - 3 }, { x: u * 0.8 - 13, y: sh + 8 }], R.apRobe, 0.95); prStrokes(R.apRobe, 1.5, { len: 10, wid: 1, seed: 15, clump: 0.2 });
  for (let i = 0; i < 9; i++) { const x = Math.round(u * 0.7 + 2 + (hash2(i, 1, 12) - 0.5) * 14), yy = Math.round(sh + 5 + hash2(i, 2, 12) * 13), c = hash2(i, 3, 12); prDot({ x, y: yy }, AP_FP[c < 0.5 ? 1 : c < 0.85 ? 2 : 3]); if (c > 0.4) prDot({ x, y: yy + 1 }, AP_FP[1]); if (c > 0.75) prDot({ x: x + 1, y: yy }, AP_FP[1]); }
  for (const d of [0, 3]) { prPart(); prCap({ x: u * 0.4 - 9, y: y - 4 + d }, { x: u * 0.4 + 9, y: y - 4 + d }, 1.2, 1.2, R.apCord); }
  prPart(); prCap({ x: u - 10, y: sh + 1 }, { x: u * 0.5 + 8, y: y - 5 }, 1, 1, R.apCord); prPart(); prCap({ x: u + 8, y: sh + 1 }, { x: u * 0.5 - 8, y: y - 5 }, 1, 1, R.apCord);
  apPot({ x: u * 0.3 - 8, y }, R, p.T, -cl * 0.4 + Math.sin(p.T * 2) * 0.6);
}

// ---------------------------------------------------------------- poses
const AP_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 9, fb: -9, lean: 2, tip: 0, drop: 2, rHx: 13, rHy: -36, lHx: -11, lHy: -37, pa: 276, pb: 118, sl: 0, two: 1, gr: 14, bend: -3, cl: 0, go: 0, gait: 0, run: 0, kn: 0, hot: 1, lit: 0, T: 0, half: 0, n: 3, emb: 1 });
const AP_POSES = (function () {
  const P = { idle: Object.assign({}, AP_BASE) }, A = o => Object.assign({}, AP_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)); P.home = P.idle;
  P.apWalk = S({ go: 1, run: 1, lean: 6, tip: 4, drop: 3, rHx: 12, rHy: -42, two: 0, pa: 302, cl: 5, lHx: -10, lHy: -34 });
  P.apWalkB = A({ go: 1, run: 1, lean: -2, tip: 2, drop: 3, rHx: 12, rHy: -42, two: 0, pa: 290, cl: -4 });
  P.apStand = S({ lean: 1, rHx: 14, rHy: -44, two: 0, pa: 298 });
  // Join: cast overarm like a line, then back up from under; and then hauled tight
  P.apDip = A({ lean: -7, tip: -6, drop: 3, ff: 12, fb: -11, rHx: -5, rHy: -62, two: 0, pa: 200, bend: 4, cl: -3, lHx: 13, lHy: -52 });
  P.apDipF = A({ lean: -10, tip: -8, drop: 5, ff: 13, fb: -12, rHx: -8, rHy: -61, two: 0, pa: 192, bend: 2, cl: -1, hot: 1.3, lHx: 16, lHy: -54 });
  P.apDipL = A({ lean: -9, tip: -6, drop: 4, ff: 13, fb: -12, rHx: -6, rHy: -62, two: 0, pa: 204, bend: 2, hot: 1.3, lHx: 15, lHy: -52 });
  P.apFlick = A({ lean: 13, tip: 8, drop: 7, ff: 18, fb: -13, rHx: 23, rHy: -58, two: 0, pa: 346, bend: -11, cl: 8, hot: 1.2, lHx: -15, lHy: -50, pb: 170 });
  P.apFlickF = A({ lean: 15, tip: 12, drop: 8, ff: 18, fb: -13, rHx: 23, rHy: -50, two: 0, pa: 8, bend: 5, cl: 3, lHx: -16, lHy: -48, pb: 165 });
  P.apFlickW = A({ lean: 10, tip: 14, drop: 10, ff: 18, fb: -13, rHx: 8, rHy: -46, two: 0, pa: 30, bend: 3, cl: -2, hot: 1.3, lHx: -13, lHy: -44 });
  P.apFlickB = A({ lean: 4, tip: -6, drop: 4, ff: 18, fb: -12, rHx: 23, rHy: -62, two: 0, pa: 322, bend: 11, cl: 7, lHx: -14, lHy: -40 });
  P.apFlickBF = A({ lean: -1, tip: -10, drop: 2, ff: 17, fb: -11, rHx: 18, rHy: -72, two: 0, pa: 298, bend: -4, cl: 1, lHx: -13, lHy: -38 });
  P.apPull = A({ lean: -9, tip: 0, drop: 7, ff: 14, fb: -15, rHx: -3, rHy: -50, two: 1, gr: 15, pa: 348, bend: 3, cl: -6, hot: 1.3 });
  P.apPullF = A({ lean: -12, tip: 4, drop: 9, ff: 14, fb: -16, rHx: -6, rHy: -50, two: 1, gr: 15, pa: 352, bend: 0, cl: 0, hot: 1.2 });
  // Burning Line: lashed out along the ground, shaken down its length, and lit at his end
  P.apLowW = A({ lean: -8, tip: -8, drop: 1, ff: 11, fb: -11, rHx: 0, rHy: -74, two: 1, gr: -12, pa: 238, bend: 4, cl: -3, hot: 1.2 });
  P.apLowA = A({ lean: 16, tip: 16, drop: 12, ff: 19, fb: -14, rHx: 22, rHy: -50, two: 1, gr: -13, pa: 20, bend: -11, cl: 10, hot: 1.2 });
  P.apLowB = A({ lean: 8, tip: 12, drop: 10, ff: 18, fb: -13, rHx: 13, rHy: -52, two: 1, gr: -13, pa: 8, bend: 7, cl: 0 });
  P.apLowC = A({ lean: 13, tip: 16, drop: 12, ff: 19, fb: -14, rHx: 19, rHy: -50, two: 1, gr: -13, pa: 22, bend: -6, cl: 4, hot: 0.8 });
  P.apTouchW = A({ lean: -2, tip: 8, drop: 4, ff: 15, fb: -11, rHx: 12, rHy: -58, two: 1, gr: -13, pa: 324, bend: 2, hot: 1.5 });
  P.apTouch = A({ lean: 14, tip: 20, drop: 15, ff: 19, fb: -14, rHx: 14, rHy: -53, two: 1, gr: -13, pa: 42, bend: -3, cl: 6, hot: 1.7 });
  P.apTouchF = A({ lean: 12, tip: -4, drop: 14, ff: 19, fb: -14, rHx: 13, rHy: -52, two: 1, gr: -13, pa: 42, bend: -3, cl: 1, hot: 1.2 });
  // Downstroke
  P.apOverW = S({ lean: 2, tip: 2, drop: 5, ff: 13, fb: -10, rHx: 12, rHy: -56, gr: -13, pa: 300, hot: 1.2 });
  P.apOver = S({ lean: -5, tip: -12, drop: -2, ff: 14, fb: -10, fby: 2, rHx: 4, rHy: -78, gr: -13, pa: 240, bend: 6, cl: -5, hot: 1.5 });
  P.apOverH = S({ lean: -9, tip: -16, drop: -3, ff: 15, fb: -11, ffy: 3, rHx: 1, rHy: -78, gr: -13, pa: 226, bend: 2, cl: -1, hot: 1.8 });
  P.apDownHit = S({ lean: 16, tip: 16, drop: 14, ff: 20, fb: -14, rHx: 21, rHy: -56, gr: -13, pa: 40, bend: -10, cl: 11, hot: 1.5 });
  P.apDownF = S({ lean: 17, tip: 22, drop: 16, ff: 20, fb: -14, rHx: 19, rHy: -56, gr: -13, pa: 44, bend: 3, cl: 2 });
  // Three Dots: jabs, both hands on it; then he turns it up and knocks its foot on the ground
  const J = o => S(Object.assign({ two: 1, gr: 15, hot: 1.4 }, o));
  P.apJabW = J({ lean: -7, tip: 2, drop: 5, ff: 12, fb: -12, rHx: -8, rHy: -50, pa: 4, cl: -4 });
  P.apJab1 = J({ lean: 13, tip: 8, drop: 8, ff: 20, fb: -13, rHx: 17, rHy: -49, pa: 13, bend: -3, cl: 8 });
  P.apJabW2 = J({ lean: 2, tip: 6, drop: 9, ff: 18, fb: -13, rHx: -2, rHy: -44, pa: 8, cl: 0 });
  P.apJab2 = J({ lean: 14, tip: 4, drop: 10, ff: 21, fb: -14, rHx: 17, rHy: -43, pa: 11, bend: 3, cl: 8 });
  P.apJabW3 = J({ lean: -10, tip: -2, drop: 4, ff: 14, fb: -13, ffy: 4, rHx: -10, rHy: -58, pa: 12, cl: -5, hot: 1.8 });
  P.apJab3 = J({ lean: 19, tip: 12, drop: 13, ff: 23, fb: -16, rHx: 18, rHy: -56, pa: 14, bend: -4, cl: 11, hot: 1.8 });
  P.apJab3F = J({ lean: 20, tip: 14, drop: 14, ff: 23, fb: -16, rHx: 15, rHy: -55, pa: 14, bend: 2, cl: 3 });
  P.apTurnOff = S({ lean: -3, tip: 12, drop: 3, ff: 8, fb: -11, rHx: 12, rHy: -44, two: 0, pa: 282, cl: -5, lHx: -10, lHy: -38 });
  const tap = { lean: 0, tip: -4, drop: 1, two: 0, rHx: 14, rHy: -50, pa: 280, lHx: -12, lHy: -40, hot: 1.3 }, hit = { lean: 5, tip: 14, drop: 5, two: 0, rHx: 14, rHy: -37, pa: 274, bend: 2, cl: 4, lHx: -13, lHy: -42, hot: 1.9 }, hitF = { lean: 4, tip: 4, drop: 4, two: 0, rHx: 14, rHy: -36, pa: 275, cl: 0, lHx: -12, lHy: -40 };
  P.apTapW = A(tap); P.apTap = A(hit); P.apTapF = A(hitF); P.apTapWS = S(tap); P.apTapS = S(hit); P.apTapFS = S(hitF);          // (S: where he struck from)
  // Circle: the hand goes round and the brush's head with it; pushed off; hauled in
  const C = o => A(Object.assign({ two: 0, lean: 6, drop: 5, ff: 16, fb: -12, lHx: -12, lHy: -44 }, o));
  P.apRgW = C({ lean: 4, tip: 8, rHx: 17, rHy: -38, pa: 12 }); P.apRg1 = C({ lean: 11, tip: 4, rHx: 25, rHy: -54, pa: 2, bend: 8, cl: 4, hot: 1.3 }); P.apRg2 = C({ lean: 5, tip: -8, rHx: 17, rHy: -72, pa: 346, bend: 9, cl: 2, hot: 1.4 });
  P.apRg3 = C({ lean: -2, tip: -2, rHx: 4, rHy: -56, pa: 354, bend: -8, cl: -3, hot: 1.4 }); P.apRg4 = C({ lean: 5, tip: 8, rHx: 17, rHy: -40, pa: 14, bend: -8, cl: 1, hot: 1.3 });
  P.apPushW = A({ lean: -8, tip: 2, drop: 5, ff: 12, fb: -13, rHx: -8, rHy: -52, gr: 15, pa: 0, cl: -4 }); P.apPush = A({ lean: 15, tip: 8, drop: 9, ff: 20, fb: -14, rHx: 18, rHy: -56, gr: 15, pa: 358, bend: -2, cl: 9 }); P.apPushF = A({ lean: 16, tip: 2, drop: 9, ff: 20, fb: -14, rHx: 16, rHy: -56, gr: 15, pa: 354, cl: 2 });
  P.apCinW = C({ lean: 10, rHx: 20, rHy: -60, pa: 344, bend: 3 }); P.apCinW2 = C({ lean: 13, tip: -4, rHx: 24, rHy: -64, pa: 340, bend: 2, hot: 1.6 });
  P.apCinch = A({ lean: -11, tip: 6, drop: 8, ff: 13, fb: -16, rHx: -4, rHy: -52, two: 1, gr: 14, pa: 4, bend: 9, cl: -10, hot: 1.6 }); P.apCinchF = A({ lean: -13, tip: 10, drop: 10, ff: 13, fb: -16, rHx: -6, rHy: -52, two: 1, gr: 14, pa: 8, cl: 1 });
  // Thrown Cloth: the far hand goes back over his shoulder for it, tears it down, whirls it and lets it go
  const K = o => A(Object.assign({ two: 0, rHx: 10, rHy: -38, pa: 282 }, o));
  P.apGrab = K({ lean: -5, tip: -14, drop: 2, lHx: -9, lHy: -74, pb: 250, cl: 0, lit: 0.4 }); P.apRip = K({ lean: 8, tip: 10, drop: 7, ff: 14, fb: -12, lHx: 18, lHy: -50, pb: 340, cl: 9, lit: 0.2 });
  P.apWh1 = K({ lean: 3, tip: 0, drop: 4, ff: 14, fb: -12, lHx: 14, lHy: -74, pb: 300, cl: 3 }); P.apWh2 = K({ lean: -4, tip: -6, drop: 3, ff: 14, fb: -12, lHx: -6, lHy: -78, pb: 250, cl: -3 }); P.apWh3 = K({ lean: -11, tip: -4, drop: 5, ff: 15, fb: -13, ffy: 3, lHx: -20, lHy: -62, pb: 200, cl: -4 });
  P.apThrow = K({ lean: 15, tip: 10, drop: 9, ff: 21, fb: -14, rHx: -6, rHy: -42, pa: 250, lHx: 27, lHy: -62, pb: 350, cl: 10 }); P.apThrowF = K({ lean: 17, tip: 4, drop: 10, ff: 21, fb: -14, rHx: -6, rHy: -42, pa: 252, lHx: 25, lHy: -46, pb: 30, cl: 2 });
  // Two Brushes: a half in each hand, both at once, down across each other and back up
  const X = o => A(Object.assign({ two: 0, hot: 1.5 }, o));
  P.apXw = X({ lean: -6, tip: -8, drop: 2, ff: 13, fb: -12, rHx: -8, rHy: -70, pa: 226, lHx: 4, lHy: -76, pb: -112, cl: -4 }); P.apXwH = X({ lean: -9, tip: -10, drop: 4, ff: 14, fb: -13, rHx: -11, rHy: -68, pa: 218, lHx: 0, lHy: -77, pb: -122, cl: 0, hot: 1.8 });
  P.apX1 = X({ lean: 14, tip: 12, drop: 10, ff: 20, fb: -14, rHx: 24, rHy: -46, pa: 24, lHx: 18, lHy: -44, pb: 42, bend: -10, cl: 10 }); P.apX1F = X({ lean: 15, tip: 16, drop: 12, ff: 20, fb: -14, rHx: 19, rHy: -42, pa: 40, lHx: 10, lHy: -42, pb: 62, bend: 2, cl: 2 });
  P.apXw2 = X({ lean: 13, tip: 18, drop: 13, ff: 20, fb: -14, rHx: 12, rHy: -42, pa: 48, lHx: 4, lHy: -44, pb: 76, cl: 0, hot: 1.8 }); P.apX2 = X({ lean: -2, tip: -8, drop: 2, ff: 18, fb: -12, rHx: 22, rHy: -70, pa: 312, lHx: 10, lHy: -76, pb: -70, bend: 10, cl: 6 }); P.apX2F = X({ lean: -6, tip: -12, drop: 1, ff: 17, fb: -12, rHx: 12, rHy: -78, pa: 286, lHx: -2, lHy: -78, pb: -96, bend: -2, cl: 0 });
  // Crossed Out: great slow strokes at the sky, weight going from foot to foot; he looks; then each one struck through
  const K2 = o => A(Object.assign({ two: 1, gr: -14, hot: 1.5 }, o));
  P.apSkW = K2({ lean: 3, tip: 12, drop: 7, ff: 12, fb: -11, rHx: 12, rHy: -48, pa: 330, cl: 0 });
  P.apSkA = K2({ lean: 7, tip: -16, drop: 1, ff: 16, fb: -10, fby: 3, rHx: 17, rHy: -73, pa: 314, bend: 9, cl: 5 }); P.apSkB = K2({ lean: -1, tip: -20, drop: -2, ff: 12, fb: -11, rHx: 5, rHy: -78, pa: 272, bend: 9, cl: -2 }); P.apSkC = K2({ lean: -9, tip: -22, drop: 2, ff: 12, fb: -14, ffy: 3, rHx: -5, rHy: -74, pa: 232, bend: -8, cl: -6 });
  P.apSkLook = A({ lean: -7, tip: -18, drop: 1, ff: 8, fb: -12, rHx: 12, rHy: -38, two: 0, pa: 278, lHx: 12, lHy: -66, cl: -2, hot: 1.2 });
  P.apCutAw = K2({ lean: -8, tip: -14, drop: 2, ff: 14, fb: -12, ffy: 2, rHx: -5, rHy: -74, pa: 222, cl: -4, hot: 1.8 }); P.apCutA = K2({ lean: 13, tip: 2, drop: 9, ff: 20, fb: -14, rHx: 22, rHy: -58, pa: 16, bend: -11, cl: 11 }); P.apCutAF = K2({ lean: 15, tip: 8, drop: 11, ff: 20, fb: -14, rHx: 18, rHy: -54, pa: 32, bend: 3, cl: 3 });
  P.apCutBw = K2({ lean: 14, tip: 14, drop: 13, ff: 20, fb: -14, rHx: 13, rHy: -52, pa: 36, cl: 0, hot: 1.8 }); P.apCutB = K2({ lean: -5, tip: -12, drop: 1, ff: 18, fb: -12, rHx: 10, rHy: -77, pa: 288, bend: 11, cl: 7 }); P.apCutBF = K2({ lean: -9, tip: -16, drop: 2, ff: 17, fb: -12, rHx: 1, rHy: -77, pa: 250, bend: -3, cl: -1 });
  P.apTakeW = K2({ lean: -4, tip: -18, drop: -1, ff: 12, fb: -12, rHx: 5, rHy: -78, pa: 270, cl: -2, hot: 1.9 }); P.apTakeH = K2({ lean: -8, tip: -24, drop: -2, ff: 12, fb: -13, ffy: 2, rHx: 2, rHy: -78, pa: 258, cl: 0, hot: 2.1 }); P.apTake = K2({ lean: 15, tip: 14, drop: 15, ff: 21, fb: -15, rHx: 18, rHy: -57, pa: 40, bend: -11, cl: 12, hot: 1.6 }); P.apTakeF = K2({ lean: 17, tip: 4, drop: 17, ff: 21, fb: -15, rHx: 16, rHy: -57, pa: 44, bend: 3, cl: 2 });
  P.apBowed = A({ lean: 5, tip: 18, drop: 4, rHx: 14, rHy: -40, two: 0, pa: 280 });
  const KW = { two: 1, gr: -27, pa: 0 }; P.apKneeW = A(Object.assign({ lean: -2, tip: 10, drop: 4, ff: 11, fb: -5, ffy: 12, rHx: 18, rHy: -58, cl: -2 }, KW)); P.apKnee = A(Object.assign({ lean: 6, tip: 22, drop: 9, ff: 11, fb: -5, ffy: 17, rHx: 18, rHy: -45, cl: 5, hot: 2 }, KW));
  P.apKneeF = A({ lean: -5, tip: -10, drop: 3, ff: 14, fb: -12, rHx: 23, rHy: -60, two: 0, pa: 326, lHx: -18, lHy: -58, pb: 214, cl: -6, hot: 2 });
  // arriving; falling
  P.apArLook = A({ lean: -5, tip: -6, drop: 1, two: 0, rHx: 13, rHy: -38, pa: 278, lHx: -8, lHy: -74, pb: 250, cl: 2 }); P.apArStop = A({ lean: 5, tip: 12, drop: 5, cl: -8, two: 0, rHx: 14, rHy: -38, pa: 278 });
  P.apFlJolt = A({ lean: -13, tip: -20, drop: 6, ff: 13, fb: -14, rHx: 6, rHy: -60, two: 0, pa: 250, lHx: -14, lHy: -56, pb: 200, cl: -9 }); P.apFlSway = A({ lean: 8, tip: 20, drop: 8, ff: 12, fb: -8, two: 0, rHx: 14, rHy: -44, pa: 282, cl: 5 });
  P.apFlKnee = A({ kn: 1, lean: 5, tip: 18, drop: 14, two: 0, rHx: 15, rHy: -44, pa: 278, lHx: 5, lHy: -30, pb: 100, cl: -4 }); P.apFlMark = A({ kn: 1, lean: 15, tip: 24, drop: 16, two: 0, rHx: 15, rHy: -46, pa: 280, lHx: 23, lHy: -20, pb: 60 }); P.apFlMark2 = A({ kn: 1, lean: 12, tip: 22, drop: 16, two: 0, rHx: 15, rHy: -46, pa: 280, lHx: 7, lHy: -19, pb: 90 }); P.apFlBow = A({ kn: 1, lean: 8, tip: 40, drop: 17, two: 0, rHx: 14, rHy: -47, pa: 282, lHx: 4, lHy: -24, pb: 100, hot: 0.4 });
  return P;
})();

ART.ashpainter = {
  rest: 'idle', facing: 'left', poses: AP_POSES, kit: APK, mass: 1.4, stride: 28, stepSfx: 'apStep', stepShake: 0.2, noSwing: true, hitY: 42, hitX: 8, front: 10, tall: 94, face: { x: 6, y: -56 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  edge(p) { const G = apRig(p); return [G.at(G.f), G.tip]; },
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip - 14, drop: p.drop + 2, pa: p.pa + 6, cl: p.cl - 8, bend: p.bend + 4 }),
  // Standing by: his weight goes from one foot to the other. Every so often he reaches back and tugs the near cloth straight; later
  // he bounces the brush once and the embers fall off it. With a half in each hand he can't keep still: he taps one on the other.
  idle(p, t, id, ctx) {
    castBreath(p, t, id);
    const T = (t + id * 2.3) % 11, sw = Math.sin(t * 0.8 + id), h = p.half > 0.5;
    p.lean += 1.3 * sw; p.cl += 1 * Math.sin(t * 0.8 + id - 0.9); p.pa += 1.2 * Math.sin(t * 0.8 + id - 0.5); p.bend += 1.4 * Math.sin(t * 1.3 + id);
    if (h) {
      const c = (t + id) % 5.2, b = castBump(c, 1.4, 3.1, 0.3, 0.35), k = Math.pow(Math.max(0, Math.sin((c - 1.6) * TAU * 1.6)), 3) * b;
      p.lHx += 24 * b; p.lHy += -14 * b - 4 * k; p.pb -= 40 * b + 26 * k; p.rHy -= 6 * b; p.pa += 20 * b; p.tip += 5 * b; p.drop += 1.6 * Math.abs(Math.sin(t * 2.4)); p.lean += 1.5 * Math.sin(t * 2.4);
    } else {
      const g = castBump(T, 2.2, 4.4, 0.5, 0.5), tug = castBump(T, 3, 3.3, 0.12, 0.2) + castBump(T, 3.5, 3.8, 0.12, 0.2), bo = castBump(T, 7, 7.5, 0.35, 0.1), kn = castBump(T, 7.5, 7.8, 0.06, 0.4);
      if (p.n > 0) { p.two -= g; p.lHx += 4 * g; p.lHy += -38 * g + 5 * tug; p.tip -= 12 * g; p.lean -= 4 * g; p.cl += 3 * tug; }
      p.rHy -= 5 * bo; p.drop += 2 * kn; p.bend += 3 * kn; p.hot += 0.5 * kn; p.tip += 4 * bo;
    }
    if (ctx && ctx.aimed) { p.lean -= 3; p.drop += 3; p.tip += 5; p.cl -= 2; }
  },
  state(v, p, t, a) {
    const u = v.u; p.T = Math.floor(t * 12) / 12; p.half = u.apHalf ? 1 : 0; p.n = u.apCloths == null ? AP_CLOTHS : u.apCloths;
    if (a && a.actor === u) {
      if (a.id === 'apCloth' && t < a.t0 + AP_RIP - 0.04) p.n++;
      if (a.id === 'apSky' && a.blows.length && t > a.blows[a.blows.length - 1].L + AP_BREAK) p.half = 1;
    }
    if (v.apBurnt != null) p.n = 0;
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p) return; const G = apRig(p), s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha;
    out.push({ x: v.x + s * G.mid.x, y: v.y + G.mid.y, r: 34 + 12 * p.hot, col: [255, 140, 60], a: (0.14 + 0.09 * p.hot + 0.025 * Math.sin(t * 7)) * al });
    if (G.half) out.push({ x: v.x + s * G.tipL.x, y: v.y + G.tipL.y, r: 26, col: [255, 140, 60], a: 0.2 * al });
  },
  draw(p, st, o = {}) {
    const ch = castRamps(APK), R = APK.R, G = apRig(p), back = G.u.x < -0.2, farFront = p.two > 0.5 && !G.half || p.lHx > 2;
    prBegin(-150, -185, 150, 16);
    apFrame(G, R, p);
    if (back) apBrush(G, R, p);
    if (!farFront) { if (G.half) apStick(G, R, p); apArm(G.sL, G.elL, G.handL, R, true, 2.8); }
    apBody(G, R, p);
    castHead(APK, G, APK.head, ch, p.tip);
    if (farFront) { if (G.half) apStick(G, R, p); apArm(G.sL, G.elL, G.handL, R, true, 2.8); }
    if (!back) apBrush(G, R, p);
    apArm(G.sR, G.elR, G.hand, R, false, 3);
    sprKeep(st, true, o.tint, '#ffc890');
  },
};
smoothArt(ART.ashpainter, { lag: { cl: 0.14, bend: 0.07 }, hold: { lean: 0.6, drop: 0.5, tip: 1.4 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ashpainter = { slant: 0, line: '#140a06', drop: '#3a1a0c', fill: ['#fff2c0', '#ffc860', '#ff8a24', '#d8480c', '#6a1a06'] };
