'use strict';
// Three looks for THE ASH PAINTER (plan 25, 2.5; area 2 act 1's third elite; 2026-12-13). Not loaded by the game:
// tools/ashpainter.html stands them beside the hero. Needs tools/storm-concept.js (stRig, stP, stRamps, ST_R) and
// js/foes/brazier.js (bzNoise) loaded first.
//
// One of the ash people: burnt herders' cloth, fired clay for a face. Very tall and thin. Painted with embers, not ink: the
// brush is as long as a spear and its head is a smouldering bundle. Dark body, one accent: the wet fire on the brush.
// Nothing here may look like the Ink Master (a young woman with a topknot, a straw hat and scrolls on her back).
//  A · THE LONG FACE: bent like a hook over the work. A clay mask as long as a forearm, hanging; white hair tied in a rope
//      down to the knees; robe open to the waist at the back and tied round it.
//  B · THE BANNER BACK: a crossbar on the back with painted cloths hanging off it, each with an ember beast on it; a square
//      mask; shoulders wide, legs bound.
//  C · THE KILN HEAD: no face at all. A tall clay jar over the whole head, one brush stroke of fire painted across the
//      front of it; a narrow pleated robe, perfectly straight.
// Poses: idle (measuring one of them along the brush), stroke (one long level stroke), high (the brush up in both hands).

Object.assign(ST_R, {
  apRobe: ['#09080b', '#17141a', '#2a252d', '#463e48'], apRobeF: ['#060507', '#0f0d11', '#1c181f', '#302a33'],
  apCloth: ['#120d0b', '#2a201a', '#4a3a2e', '#75604a'], apClothF: ['#0c0908', '#1c1511', '#33271f', '#524234'],
  apArm: ['#0c0909', '#1f1715', '#3a2a24', '#5c443a'], apArmF: ['#080606', '#150f0e', '#281d19', '#40302a'],
  apClay: ['#3e2a22', '#7c563f', '#b58c6c', '#e2c4a2'], apHair: ['#3a3634', '#6c6560', '#a39a90', '#d8d0c2'],
  apWood: ['#0b0807', '#1c1410', '#33251c', '#57412f'], apCord: ['#2a1c12', '#5a3f28', '#8e6a44', '#bd9664'], apSeal: ['#3a0a06', '#7e180c', '#c03418', '#ff7a44'],
});
const AP_FIRE = ['#3a0c04', '#8a2006', '#d8480c', '#ff8a24', '#ffc860', '#fff2c0'].map(PK), AP_COAL = ['#08070a', '#141116', '#26202a'].map(PK);
const apPal = { h: '#3a3634', H: '#6c6560', J: '#a39a90', K: '#d8d0c2', m: '#3e2a22', M: '#7c563f', N: '#b58c6c', W: '#e2c4a2', x: '#5e4232', e: '#050304', i: '#ff8a24', f: '#ffc860', r: '#d8480c', c: '#09080b', C: '#17141a', d: '#2a252d' };
const apKit = o => stRamps(apPal, o), apP = o => stP(Object.assign({ ff: 7, fb: -7, bend: 0, glow: 1, cl: 0, two: 0, f: 34, b: 30 }, o));
const apMix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }), apOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });

// the brush: the near hand at H, the shaft f ahead of it and b behind, charred; a cord binding; then the head, a bundle of hair
// that smoulders: black at the root, red through it, white at the point. bend: how far the point trails
function apBrush(H, ang, p, R, big = 1) {
  const at = castAt(H, ang), f = p.f, b = p.b, L = 25 * big, ux = Math.cos(ang * D2R), uy = Math.sin(ang * D2R), B0 = at(f), T = at(f + L, p.bend), t = p.T || 0;
  prPart(); prCap(at(-b), at(f), 1.3, 1.5, R.apWood); for (let k = -b + 4; k < f - 5; k += 9) prLine(at(k, -1.4), at(k, 1.4), R.apWood.d, true);
  prPart(); prCap(at(-b - 2), at(-b + 1), 1.9, 1.6, R.apCord); prPart(); prNoRim(); prChain([at(-b - 2), apOff(at(-b - 4), 0, 5), apOff(at(-b - 3), 1, 11)], [0.7, 0.7, 0.5], R.apCord);
  for (const k of [f * 0.3, f * 0.3 + 3, f * 0.3 + 6]) { prPart(); prCap(at(k, -1.6), at(k + 1, 1.6), 0.8, 0.8, R.apCord); }
  prPart(); const [x0, y0, x1, y1] = prBox(Math.min(B0.x, T.x) - 16, Math.min(B0.y, T.y) - 16, Math.max(B0.x, T.x) + 16, Math.max(B0.y, T.y) + 16);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - B0.x, dy = y + 0.5 + PR.oy - B0.y, k = (dx * ux + dy * uy) / L, w0 = -uy * dx + ux * dy; if (k < 0 || k > 1) continue;
    const w = w0 - p.bend * k * k, hw = (k < 0.36 ? lerp(2.4, 6.4, Math.sin(k / 0.36 * Math.PI / 2)) : 6.4 * Math.pow(Math.max(0, 1 - (k - 0.36) / 0.64), 0.62)) * big; if (Math.abs(w) > hw + 0.2) continue;
    const s = Math.floor(w * 1.2 + 30), heat = k * 1.35 - 0.36 + 0.34 * (hash2(s, 2, 5) - 0.5) + 0.3 * (bzNoise(w / 2.2, k * 5 - t * 1.6, 3) - 0.5) + (p.glow - 1) * 0.5 - Math.abs(w) / hw * 0.1, i = y * PR.SW + x;
    PR.col[i] = heat > 0.12 ? AP_FIRE[clamp(Math.floor(heat * 6.6), 0, 5)] : AP_COAL[hash2(s, 1, 7) < 0.4 ? 2 : hash2(s, 3, 7) < 0.6 ? 1 : 0]; PR.id[i] = PR.cur;
  }
  prPart(); prCap(at(f - 3), at(f + 1.4), 2.3, 3, R.apCord); prLine(at(f - 1, -2.6), at(f - 1, 2.6), R.apCord.d, true);
  return { at, tip: T, mid: at(f + L * 0.6, p.bend * 0.4) };
}
// the pot of embers hung at the hip, its mouth alight; the carved seal on a cord beside it
function apPot(a, R, t, sw = 0) {
  const c = { x: a.x + sw, y: a.y + 9 }; prPart(); prNoRim(); prLine(a, { x: c.x - 3, y: c.y - 4 }, R.apCord.l); prLine(apOff(a, 1, 0), { x: c.x + 3, y: c.y - 4 }, R.apCord.m);
  prPart(); prEll(c, 5.4, 5, R.apClay, 0.9); prPart(); prCap(apOff(c, -3.4, -4.4), apOff(c, 3.4, -4.4), 1.3, 1.3, R.apClay);
  for (let x = -3; x <= 3; x++) { prDot(apOff(c, x, -4.6), AP_FIRE[hash2(x, Math.floor(t * 6), 3) < 0.5 ? 4 : 3]); if (Math.abs(x) < 3) prDot(apOff(c, x, -5.6), AP_FIRE[hash2(x, Math.floor(t * 6), 4) < 0.5 ? 2 : 3]); }
  for (const [x, l] of [[-3, 5], [-1, 3], [2, 6], [3, 3]]) for (let y = 0; y < l; y++) prDot(apOff(c, x, -3 + y), AP_FIRE[y > l - 2 ? 3 : 1]);          // (paint run down it)
}
function apSeal(a, R, sw = 0) {
  const c = { x: a.x + sw, y: a.y + 8 }; prPart(); prNoRim(); prLine(a, c, R.apCord.l);
  prPart(); prPoly([c, apOff(c, 4, 0), apOff(c, 4, 7), apOff(c, 0, 7)], R.apSeal, 0.3); prLine(c, apOff(c, 4, 0), R.apSeal.h, true); prDot(apOff(c, 1, 3), R.apSeal.h); prDot(apOff(c, 2, 4), R.apSeal.h); prDot(apOff(c, 3, 2), R.apSeal.d);
}
// an arm: the sleeve hauled up and tied at the shoulder, then bare and stained, ember paint dried on the fingers
function apArm(s, e, h, R, far, o = {}) {
  const A = far ? R.apArmF : R.apArm, C = far ? R.apRobeF : R.apRobe, r = o.r || 2.5, m = apMix(s, e, 0.42);
  prPart(); prCap(m, e, r, r * 0.86, A); prPart(); prCap(e, h, r * 0.88, r * 0.72, A);
  for (const k of [0.35, 0.6]) { const a = apMix(e, h, k); prLine(apOff(a, -1.6, 1), apOff(a, 1.6, -1), A.d, true); }
  prPart(); prEll(h, 2.5, 2.2, A); prDot(apOff(h, 1, -1), AP_FIRE[2]); prDot(apOff(h, 0, 1), AP_FIRE[1]); prDot(apOff(h, 2, 0), AP_FIRE[3]);
  prPart(); prPoly([apOff(s, -3.6, -3), apOff(s, 3.4, -3.4), apOff(m, 4.4, 0), apOff(m, 3, 4), apOff(m, -1, 5), apOff(m, -5, 3.4)], C, 0.9); prStrokes(C, 1.4, { len: 6, wid: 1, seed: 6, clump: 0.25 });
  prPart(); prCap(apOff(m, -3.8, 1), apOff(m, 3.4, -0.6), 0.8, 0.8, R.apCord);
}
// the robe from the waist down: w0 at the belt, spreading to the hem behind (hx) and before (fx)
function apSkirt(G, R, o) {
  const y = G.hipY, hem = o.hem == null ? -1 : o.hem, hx = o.hx, fx = o.fx, w = o.w, u = G.lean * 0.2, N = 7, A = [{ x: u - w, y: y - 4 }, { x: u + w, y: y - 4 }, { x: u + w + 1.4, y: y + 4 }];
  for (let i = 0; i <= N * 2; i++) { const k = i / (N * 2); A.push({ x: lerp(fx, hx, k), y: Math.min(-0.5, hem - (i % 2 ? 2.6 + 2 * hash2(i, 1, o.seed || 4) : 0.6 * hash2(i, 2, 4)) - (o.kick || 0) * k * 9) }); }
  A.push({ x: u - w - 1.6, y: y + 4 }); prPart(); prPoly(A, R.apRobe, 0.8); prStrokes(R.apRobe, o.ang == null ? Math.PI / 2 : o.ang, { len: 15, wid: 1, seed: 11, clump: 0.2 });
  for (let i = 3; i < A.length - 1; i += 2) if (hash2(i, 5, 2) < 0.7) prDot(apOff(A[i], 0, -1), AP_FIRE[hash2(i, 6, 2) < 0.5 ? 1 : 2]);          // (singed)
}
// splashes of ember paint dried on the cloth just drawn
function apStains(R, c, r, n, seed) { for (let i = 0; i < n; i++) { const a = hash2(i, 1, seed) * TAU, d = Math.sqrt(hash2(i, 2, seed)) * r, x = Math.round(c.x + Math.cos(a) * d), y = Math.round(c.y + Math.sin(a) * d * 1.4), k = hash2(i, 3, seed); prDot({ x, y }, AP_FIRE[k < 0.5 ? 1 : k < 0.85 ? 2 : 3]); if (k > 0.4) prDot({ x, y: y + 1 }, AP_FIRE[1]); if (k > 0.75) prDot({ x: x + 1, y }, AP_FIRE[1]); } }
const apGlow = { glowOf(v, t, out) { const p = v.p; if (!p) return; const C = v.art.kit, G = stRig(C, p), a = castAt(G.hand, p.wa)(p.f + 17, p.bend * 0.5), s = v.flip ? -1 : 1; out.push({ x: v.x + s * a.x, y: v.y + a.y, r: 40, col: [255, 140, 60], a: 0.26 + 0.03 * Math.sin(t * 7) }); } };
const apTwo = (G, p, C) => { if (p.two > 0.5) { G.handL = castAt(G.hand, p.wa)(p.two); G.elL = bwElbow(G.sL, G.handL, C.arm[0], C.arm[1]); } return G; };

// ---------------------------------------------------------------- A · the Long Face
const APA = apKit({ hip: 30, sh: 22, headUp: 43, thigh: 15.3, shin: 15.3, arm: [15.5, 15.5] });
APA.head = [
  '................',
  '....hhhhh.......',
  '..hhHJJKJh......',
  '.hHJJKJJJJh.....',
  '.hJHJJKKhhhhh...',
  'hHJHHJJhMNNNWm..',
  'hJHHJHhMNNNWWWm.',
  'hHHJHHhMNNNNWWm.',
  'hJHHHhhMNNNNNWm.',
  '.hHHhhMNNNNNNNm.',
  '.hhHhhMeeNNeeNm.',
  '..hhhhMNeeNNeem.',
  '....hhMNNNNNNNm.',
  '.....hMNNNxNNNm.',
  '.....hmMNNxNNNm.',
  '......mMNNxNNNm.',
  '......mMNNNNNm..',
  '......mMMNNNNm..',
  '.......mMNeNNm..',
  '.......mMNNNm...',
  '.......mMMNNm...',
  '........mMMm....',
  '........mmm.....',
];
ART.apA = Object.assign({
  rest: 'idle', facing: 'left', kit: APA, mass: 1.2, stride: 26, hitY: 44, hitX: 6, front: 8, tall: 96, face: { x: 10, y: -58 },
  poses: {
    idle: apP({ lean: 11, tip: 8, drop: 3, ff: 9, fb: -6, rHx: 4, rHy: -54, lHx: -9, lHy: -26, wa: 6, b: 44, f: 26 }),
    stroke: apP({ lean: 17, tip: 14, drop: 10, ff: 18, fb: -15, rHx: 24, rHy: -44, lHx: -12, lHy: -50, wa: 10, b: 30, f: 36, bend: -9, cl: 1 }),
    high: apP({ lean: -3, tip: -14, drop: 1, ff: 10, fb: -10, rHx: 3, rHy: -82, two: -13, wa: 238, b: 22, f: 34, bend: 6 }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(APA), R = APA.R, G = apTwo(stRig(APA, p), p, APA), y = G.hipY, u = G.lean, sh = G.sR.y, act = p.cl > 0.5; p.T = st.t || 0;
    prBegin(-130, -180, 140, 16);
    if (p.wa > 180) apBrush(G.hand, p.wa, p, R);
    if (p.two < -0.5 === false) apArm(G.sL, G.elL, G.handL, R, true);
    // the rope of white hair, down the back to the knees, tied off every hand's breadth
    { const P = [], a = { x: u - 7, y: sh - 7 }; for (let i = 0; i <= 8; i++) { const k = i / 8; P.push({ x: a.x - 9 * Math.sin(k * 2.2) - (act ? 24 * k * k : 2 * k), y: a.y + 52 * k - (act ? 20 * k * k : 0) }); } prPart(); prChain(P, [3.4, 3.2, 3, 2.8, 2.7, 2.5, 2.4, 2.2, 1], R.apHair); prStrokes(R.apHair, 1.5, { len: 7, wid: 1, seed: 3 }); for (const i of [2, 4, 6]) { prPart(); prCap(apOff(P[i], -2.6, 0), apOff(P[i], 2.6, 0.6), 0.9, 0.9, R.apCord); } }
    for (const [L, f] of [[G.back, 1], [G.front, 0]]) { castLeg(L, f ? R.apClothF : R.apCloth, f ? R.apArmF : R.apArm, { r: 2.6, boot: 0.35 }); }
    apSkirt(G, R, { w: 7.5, hx: act ? G.back.F.x - 14 : -15, fx: G.front.F.x + 2, kick: act ? 1 : 0, ang: act ? 1.9 : 1.6, hem: -5 });
    // the top half of the robe let down and knotted round the waist by its sleeves
    prPart(); prPoly([{ x: u * 0.3 - 9, y: y - 6 }, { x: u * 0.3 + 8, y: y - 6 }, { x: u * 0.3 + 10, y: y + 3 }, { x: u * 0.3 + 2, y: y + 7 }, { x: u * 0.3 - 11, y: y + 4 }], R.apRobeF, 0.9); prStrokes(R.apRobeF, 0.2, { len: 9, wid: 1, seed: 5 });
    for (const [dx, l] of [[-5, 17], [-2, 22]]) { prPart(); prChain([{ x: u * 0.3 + dx, y: y }, { x: u * 0.3 + dx - 2 - (act ? 8 : 0), y: y + l * 0.5 }, { x: u * 0.3 + dx - 3 - (act ? 18 : 0), y: y + l - (act ? 6 : 0) }], [2, 2.6, 3], R.apRobeF); }
    // a thin back bent right over, ribs and spine through the wrap
    prPart(); prPoly([{ x: u - 9, y: sh - 1 }, { x: u - 3, y: sh - 5 }, { x: u + 6, y: sh - 2 }, { x: u + 7, y: sh + 7 }, { x: u * 0.5 + 6, y: y - 4 }, { x: u * 0.5 - 6, y: y - 4 }, { x: u * 0.75 - 10, y: sh + 10 }], R.apCloth, 0.95);
    for (let k = 0; k < 6; k++) { const yy = lerp(sh + 2, y - 6, k / 5), x = lerp(u, u * 0.5, k / 5); prLine({ x: x - 9, y: yy + 2 }, { x: x + 7, y: yy - 1 }, R.apCloth.d, true); }
    apStains(R, { x: u * 0.8 + 2, y: sh + 10 }, 8, 9, 7);
    prPart(); prCap({ x: u - 8, y: sh + 2 }, { x: u * 0.4 + 7, y: y - 5 }, 1, 1, R.apCord);
    apPot({ x: u * 0.3 - 6, y: y + 1 }, R, p.T, act ? -5 : 0); apSeal({ x: u * 0.3 + 5, y: y + 1 }, R, act ? -3 : 0);
    castHead(APA, G, APA.head, ch, p.tip);
    if (p.two < -0.5) apArm(G.sL, G.elL, G.handL, R, true);
    if (p.wa <= 180) apBrush(G.hand, p.wa, p, R);
    apArm(G.sR, G.elR, G.hand, R, false);
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, apGlow);

// ---------------------------------------------------------------- B · the Banner Back
const APB = apKit({ hip: 27, sh: 21, headUp: 41, thigh: 13.8, shin: 13.8, arm: [14.5, 14.5] });
APB.head = [
  '................',
  '................',
  '..cccccccccc....',
  '..cCdddddCCCc...',
  '.cCdCCddCmmmmmm.',
  '.cCCdCCCmNNNWWWm',
  '.cdCCdCCmNNNNWWm',
  '.cCdCCdCmNNNNNWm',
  '.cCCdCCCmeeeNeem',
  '.cdCCdCCmNNNNNNm',
  '.cCdCCCCmNxNNNNm',
  '.cCCdCCCmMNxNNNm',
  '.ccCCdCCmMNNNNNm',
  '..cCCCCCmMMNNNMm',
  '..ccCCCCmmmmmmm.',
  '....cccc........',
];
// a painted cloth from a, hanging w wide and h long, blown back by k; an ember beast on it in a few strokes
function apBanner(a, w, h, k, R, C, beast, t, seed) {
  const X = (u, v) => a.x + u * w - k * v * v * 20 + Math.sin(t * 1.7 + v * 3 + seed) * 1.6 * v, Y = (u, v) => a.y + v * h - k * v * 9 + Math.sin(u * 3 + t + seed) * 0.6;
  const P = []; for (const v of [0, 0.25, 0.5, 0.75, 1]) P.push({ x: X(1, v), y: Y(1, v) }); for (let i = 0; i <= 6; i++) P.push({ x: X(1 - i / 6, 1), y: Y(1 - i / 6, 1) - (i % 2 ? 3.4 : 0) }); for (const v of [0.75, 0.5, 0.25, 0]) P.push({ x: X(0, v), y: Y(0, v) });
  prPart(); prPoly(P, C, 0.5); prStrokes(C, Math.PI / 2 + k * 0.3, { len: 12, wid: 1, seed, clump: 0.2 });
  for (const S of beast) for (let i = 0; i < S.length - 1; i++) { const p0 = S[i], p1 = S[i + 1], n = 8; for (let j = 0; j <= n; j++) { const u = lerp(p0[0], p1[0], j / n), v = lerp(p0[1], p1[1], j / n), q = { x: X(u, v), y: Y(u, v) }; prDot(q, AP_FIRE[j % 3 ? 3 : 4]); prDot(apOff(q, 0, 1), AP_FIRE[2]); } }
}
const AP_HORSE = [[[0.15, 0.62], [0.2, 0.45], [0.5, 0.42], [0.72, 0.38], [0.8, 0.2], [0.95, 0.27]], [[0.22, 0.48], [0.18, 0.8]], [[0.42, 0.45], [0.45, 0.82]], [[0.68, 0.42], [0.74, 0.8]]], AP_BIRD = [[[0.5, 0.2], [0.52, 0.7]], [[0.1, 0.3], [0.3, 0.42], [0.5, 0.36], [0.72, 0.42], [0.92, 0.26]], [[0.4, 0.82], [0.52, 0.68], [0.64, 0.82]]], AP_BULL = [[[0.12, 0.4], [0.35, 0.34], [0.65, 0.4], [0.82, 0.55]], [[0.74, 0.46], [0.9, 0.3]], [[0.2, 0.42], [0.2, 0.78]], [[0.62, 0.45], [0.6, 0.8]]];
ART.apB = Object.assign({
  rest: 'idle', facing: 'left', kit: APB, mass: 1.5, stride: 22, hitY: 42, hitX: 8, front: 10, tall: 92, face: { x: 6, y: -56 },
  poses: {
    idle: apP({ lean: 2, tip: 0, drop: 2, ff: 9, fb: -9, rHx: 13, rHy: -36, lHx: 13, lHy: -50, wa: -84, b: 33, f: 34, bend: -4 }),
    stroke: apP({ lean: 12, tip: 8, drop: 9, ff: 17, fb: -14, rHx: 22, rHy: -42, two: -14, wa: 4, b: 26, f: 34, bend: -9, cl: 1 }),
    high: apP({ lean: -4, tip: -12, drop: 2, ff: 12, fb: -10, rHx: 5, rHy: -76, two: -13, wa: 246, b: 22, f: 32, bend: 6 }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(APB), R = APB.R, G = apTwo(stRig(APB, p), p, APB), y = G.hipY, u = G.lean, sh = G.sR.y, act = p.cl > 0.5 ? 1 : 0, t = p.T = st.t || 0;
    prBegin(-140, -185, 140, 16);
    // the frame on the back: an upright, a crossbar bent at the ends, three cloths
    const B = { x: u - 9, y: sh - 30 }, tl = p.lean * 0.5; prPart(); prCap({ x: u - 6, y: y - 4 }, B, 1.6, 1.4, R.apWood);
    apBanner({ x: B.x - 33, y: B.y + 1 }, 19, 45, 0.15 + act * 0.9, R, R.apClothF, AP_BULL, t, 3); apBanner({ x: B.x + 4, y: B.y - 1 }, 15, 24, 0.1 + act * 0.5, R, R.apClothF, AP_BIRD, t, 5); apBanner({ x: B.x - 15, y: B.y }, 20, 56, 0.12 + act * 0.8, R, R.apCloth, AP_HORSE, t, 9);
    prPart(); prChain([{ x: B.x - 36, y: B.y + 4 }, { x: B.x - 14, y: B.y - 1 }, { x: B.x + 4, y: B.y - 2 }, { x: B.x + 24, y: B.y + 2 + tl * 0.2 }], [1.1, 1.5, 1.5, 1], R.apWood); for (const dx of [-30, -20, -12, 0, 8, 16]) { prPart(); prCap({ x: B.x + dx, y: B.y - 2 }, { x: B.x + dx, y: B.y + 2.4 }, 0.8, 0.8, R.apCord); }
    if (p.wa > 180) apBrush(G.hand, p.wa, p, R);
    if (p.two > -0.5) apArm(G.sL, G.elL, G.handL, R, true, { r: 2.8 });
    for (const [L, f] of [[G.back, 1], [G.front, 0]]) { const C = f ? R.apClothF : R.apCloth; castLeg(L, f ? R.apRobeF : R.apRobe, C, { r: 3.4, boot: 0.1 }); for (const k of [0.3, 0.5, 0.7]) { const q = apMix(L.K, L.F, k); prLine(apOff(q, -2.6, 1), apOff(q, 2.6, -1), C.d, true); } }
    apSkirt(G, R, { w: 9, hx: act ? G.back.K.x - 14 : -15, fx: G.front.K.x + 6, hem: y + 18, kick: act * 0.6, seed: 8 });
    prPart(); prPoly([{ x: u - 12, y: sh }, { x: u + 10, y: sh - 1 }, { x: u * 0.8 + 11, y: sh + 8 }, { x: u * 0.4 + 8, y: y - 3 }, { x: u * 0.4 - 9, y: y - 3 }, { x: u * 0.8 - 13, y: sh + 8 }], R.apRobe, 0.95); prStrokes(R.apRobe, 1.5, { len: 10, wid: 1, seed: 15, clump: 0.2 });
    apStains(R, { x: u * 0.7 + 2, y: sh + 12 }, 8, 8, 12);
    for (const d of [0, 3]) { prPart(); prCap({ x: u * 0.4 - 9, y: y - 4 + d }, { x: u * 0.4 + 9, y: y - 4 + d }, 1.2, 1.2, R.apCord); } prPart(); prCap({ x: u - 10, y: sh + 1 }, { x: u * 0.5 + 8, y: y - 5 }, 1, 1, R.apCord); prPart(); prCap({ x: u + 8, y: sh + 1 }, { x: u * 0.5 - 8, y: y - 5 }, 1, 1, R.apCord);
    apPot({ x: u * 0.3 - 8, y: y }, R, t, act ? -4 : 0); apSeal({ x: u * 0.3 + 5, y: y }, R, act ? -3 : 0);
    castHead(APB, G, APB.head, ch, p.tip);
    if (p.two < -0.5) apArm(G.sL, G.elL, G.handL, R, true, { r: 2.8 });
    if (p.wa <= 180) apBrush(G.hand, p.wa, p, R);
    apArm(G.sR, G.elR, G.hand, R, false, { r: 3 });
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, apGlow);

// ---------------------------------------------------------------- C · the Kiln Head
const APC = apKit({ hip: 31, sh: 20, headUp: 42, thigh: 15.8, shin: 15.8, arm: [14.5, 14.5] });
// the jar: standing on the shoulders, its foot ring down, its mouth up and smoking; one stroke of fire across it
function apJar(G, p, R) {
  const at = castAt({ x: G.lean + 2, y: G.sR.y + 1 }, -90 + p.tip), S = [[0, 5], [2, 6.4], [6, 8], [12, 8.6], [18, 8], [23, 6.2], [25, 5.2], [26.5, 5.6], [28, 5.6]], P = S.map(([k, w]) => at(k, w)).concat(S.slice().reverse().map(([k, w]) => at(k, -w)));
  prPart(); prPoly(P, R.apClay, 0.95);
  for (const [k, w] of [[3, 6.6], [23.6, 5.8]]) prLine(at(k, -w), at(k, w), R.apClay.d, true);
  for (let k = 5; k < 22; k++) if (hash2(k, 1, 3) < 0.5) prDot(at(k, -5 + 10 * hash2(k, 2, 3)), R.apClay.m);          // (grit in the clay)
  let w = -6; for (const k of [25, 23.6, 22, 20.8, 19, 17.4, 16]) { w += 1.5 * (hash2(Math.floor(k), 4, 9) - 0.3); prDot(at(k, w), R.apClay.d); prDot(at(k - 0.7, w), R.apClay.d); }          // (cracked in the firing)
  for (let i = -5; i <= 5; i++) prDot(at(28, i), AP_FIRE[Math.abs(i) > 3 ? 1 : 2]);
  // (the stroke: thick where the brush came down, dry where it left)
  for (let i = 0; i <= 30; i++) { const f = i / 30, k = 15 - 5.6 * f + 2.4 * Math.sin(f * 3), ww = lerp(-3.2, 8.2, f), th = 2.2 * Math.sin(Math.min(1, f * 1.6 + 0.35) * Math.PI * 0.62) * (1 - f * 0.45); for (let d = -th; d <= th; d += 0.6) if (f < 0.7 || hash2(i, Math.round(d), 5) < 0.7) prDot(at(k + d, ww), AP_FIRE[Math.abs(d) > th - 0.8 ? 2 : f < 0.5 ? 4 : 3]); }
  for (const [ww, l] of [[-1.8, 4], [1.2, 3]]) for (let d = 0; d < l; d++) prDot(at(12.2 - d, ww), AP_FIRE[d > l - 2 ? 1 : 2]);
}
ART.apC = Object.assign({
  rest: 'idle', facing: 'left', kit: APC, mass: 1.2, stride: 22, hitY: 44, hitX: 6, front: 8, tall: 98, face: { x: 4, y: -64 },
  poses: {
    idle: apP({ lean: 0, tip: 4, drop: 0, ff: 5, fb: -5, rHx: 18, rHy: -58, lHx: -8, lHy: -38, wa: -4, b: 14, f: 24, bend: 5 }),
    stroke: apP({ lean: 10, tip: 6, drop: 8, ff: 17, fb: -15, rHx: 25, rHy: -50, lHx: -14, lHy: -58, wa: 2, b: 20, f: 40, bend: -9, cl: 1 }),
    high: apP({ lean: -2, tip: -14, drop: 0, ff: 8, fb: -8, rHx: 5, rHy: -84, two: -12, wa: 250, b: 20, f: 34, bend: 6 }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(APC), R = APC.R, G = apTwo(stRig(APC, p), p, APC), y = G.hipY, u = G.lean, sh = G.sR.y, act = p.cl > 0.5 ? 1 : 0, t = p.T = st.t || 0;
    prBegin(-130, -190, 140, 16);
    if (p.wa > 180) apBrush(G.hand, p.wa, p, R);
    if (p.two > -0.5) apArm(G.sL, G.elL, G.handL, R, true);
    for (const [L, f] of [[G.back, 1], [G.front, 0]]) { prPart(); prCap(L.K, L.F, 2.2, 1.8, f ? R.apArmF : R.apArm); prPart(); prCap(apOff(L.F, -2, 1), apOff(L.F, 4, 1.2), 1.4, 1.2, f ? R.apWood : R.apCord); }
    // a train of cloth from the back of the neck, stole-fashion, its ends burnt
    { const P = [0, 1, 2, 3, 4].map(i => { const k = i / 4; return { x: u - 7 - 7 * k - act * 26 * k * k, y: lerp(sh + 2, -6, k) - act * 22 * k * k }; }); prPart(); prChain(P, [3.4, 4, 4.6, 5, 4.4], R.apClothF); prStrokes(R.apClothF, 1.5, { len: 10, wid: 1, seed: 31 }); }
    apSkirt(G, R, { w: 7, hx: act ? G.back.F.x - 8 : -11, fx: act ? G.front.F.x - 1 : 10, kick: act * 0.7, hem: -3, ang: act ? 1.8 : Math.PI / 2, seed: 19 });
    for (const k of [0.2, 0.45, 0.7]) rbFoldAp(apMix({ x: u * 0.2 - 6, y }, { x: u * 0.2 + 7, y }, k), apMix({ x: act ? G.back.F.x - 4 : -9, y: -5 }, { x: act ? G.front.F.x - 3 : 9, y: -5 }, k), R.apRobe.d);          // (pleats)
    prPart(); prPoly([{ x: u - 9, y: sh }, { x: u + 8, y: sh - 1 }, { x: u * 0.8 + 8.4, y: sh + 8 }, { x: u * 0.3 + 6.6, y: y - 3 }, { x: u * 0.3 - 7, y: y - 3 }, { x: u * 0.8 - 10, y: sh + 8 }], R.apRobe, 0.95); prStrokes(R.apRobe, 1.5, { len: 12, wid: 1, seed: 25, clump: 0.2 });
    // the stole over the near shoulder, lighter, and a broad belt
    prPart(); prPoly([{ x: u - 8, y: sh - 1 }, { x: u - 2, y: sh - 2 }, { x: u * 0.3 + 7, y: y - 4 }, { x: u * 0.3 + 2, y: y - 3 }], R.apCloth, 0.6); prStrokes(R.apCloth, 1.1, { len: 9, wid: 1, seed: 27 }); apStains(R, { x: u * 0.7, y: sh + 11 }, 7, 8, 21);
    prPart(); prPoly([{ x: u * 0.25 - 7.4, y: y - 7 }, { x: u * 0.25 + 7, y: y - 7 }, { x: u * 0.25 + 7.4, y: y + 1 }, { x: u * 0.25 - 7.8, y: y + 1 }], R.apClothF, 0.9); prPart(); prCap({ x: u * 0.25 - 7.6, y: y - 3 }, { x: u * 0.25 + 7.2, y: y - 3 }, 0.9, 0.9, R.apCord);
    apPot({ x: u * 0.2 - 7, y: y + 1 }, R, t, act ? -5 : 0); apSeal({ x: u * 0.2 + 4, y: y + 1 }, R, act ? -3 : 0);
    apJar(G, p, R);
    // the cloth wound round where the jar sits
    prPart(); prCap({ x: u - 8, y: sh + 1 }, { x: u + 9, y: sh + 0.4 }, 2.8, 2.5, R.apCloth); prStrokes(R.apCloth, 0.1, { len: 6, wid: 1, seed: 28 });
    if (p.two < -0.5) apArm(G.sL, G.elL, G.handL, R, true);
    if (p.wa <= 180) apBrush(G.hand, p.wa, p, R);
    apArm(G.sR, G.elR, G.hand, R, false);
    sprKeep(st, true, o.tint, '#ffc890');
  },
}, apGlow);
function rbFoldAp(a, b, c) { prLine(a, b, c, true); }

for (const [k, n] of [['apA', 'The Long Face'], ['apB', 'The Banner Back'], ['apC', 'The Kiln Head']]) KITS[k] = { name: n, art: k, hp: 5200, stats: { str: 50, mag: 85, def: 16, res: 24, spd: 24 }, stagger: 38, moves: [] };
