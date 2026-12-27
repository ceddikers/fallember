'use strict';
// THE THING IN THE SHAFT: the body (docs/plan/87-arena-stone-fire-sky.md 1.3). Moves: ar-shaft-moves.js. The place: js/fields-arena-shaft.js. Its attacks, scenes and effects: ar-shaft-fx.js.
//
// Four times as big as the thing on the roof, so there's never all of it to see: eight arms that get to both walls, a chest that's only ribs with violet light in it (you can see through it), a long skull with six eyes, and long gray hair over everything.
// All of it is drawn live, pixel by pixel. It has three layers: under the lift (-1), behind the party (0), and in front of everybody (1).
//
// Its pose is a set of numbers (shRest), and each attack moves them with keys (SH_KEYS, ar-shaft-fx.js). In stage px:
//   bx by   its hips, where the back end of it goes (nearly always out of the picture) · cx cy ca   the middle of its chest, and which way its neck comes out of it (PI / 2: straight down)
//   op gl   the ribs (0 shut, 1 as wide as a gate) and the light in them · hx hy ha hw   its skull, turned by ha, looking to our right by hw (it's nearly always less than 0) · ey its eyes
//   hd hw2  which way its hair falls (1 down, -1 up), how much it's blown about · fl   the height of the floor, for hair that lies on it
//   x0 y0 … x7 y7   its hands · o0 … open (0 holding on, 1 spread) · a0 m0 …   which way the fingers point, and how much that counts (0: just the way the arm comes in) · l0 … that hand's layer (9: the same as the rest of it)
//   ly   the layer it's in itself · rf 1: its ribs are in front of everybody · ld lt   the lift: down by, tipped by
const SH_SH = [[18, -27], [32, -22], [14, 27], [28, 24], [4, -29], [2, 29], [40, 6], [36, 16]], SH_LEN = [190, 180, 180, 170, 168, 168, 150, 156], SH_SG = [-1, -1, 1, 1, -1, 1, -1, 1];
const SH_HOLD = [[64, 128], [46, 206], [604, 140], [612, 214], [250, 112], [440, 120], [502, 243], [555, 258]], SH_HANG = [[356, 206], [370, 238], [450, 242], [468, 212]];
const SH_EYES = [[-7, 3, 2.3], [7, 3, 2.3], [-14.5, -1, 1.9], [14.5, -1, 1.9], [-11.5, 11, 1.4], [11.5, 11, 1.4]];
let SH_KIT = null;
const shKit = () => SH_KIT || (SH_KIT = (() => {
  const brow = x => -6 - 0.3 * Math.abs(x), hw = y => (y < -34 ? 0 : y < -18 ? 24 * Math.sqrt(1 - Math.pow((y + 18) / 17, 2)) : y < -4 ? 24 + 1.5 * Math.sin((y + 18) / 14 * Math.PI) : y < 12 ? lerp(24, 19, (y + 4) / 16) : y < 22 ? lerp(19, 12.5, (y - 12) / 10) : y < 47 ? 12.5 * Math.pow(1 - (y - 22) / 25.5, 0.62) + 0.6 : 0);
  const skull = (x, y) => {
    let w = hw(y); const ax = Math.abs(x); if (y > 9 && y < 22 && ax >= w && ax < w + 7 * (1 - Math.abs(y - 12) / 9) * (y < 12 ? 0.4 : 1)) return [5 - ax * 0.2, 0, -0.6]; if (ax >= w) return null;
    let z = 21 * Math.sqrt(1 - (ax * ax) / (w * w)) * (y < 12 ? 1 : lerp(1, 0.75, (y - 12) / 35)), m = 0, v = 0; const b = brow(x); if (y > b - 9 && y < b) z += 7 * Math.pow(Math.sin((y - b + 9) / 9 * Math.PI / 2), 1.4) * (1 - 0.45 * ax / 24); else if (y >= b && y < b + 4) z += -3 * (1 - (y - b) / 4); if (y > b) z += 5.5 * Math.exp(-(x * x) / 13) * smooth(clamp((y - b) / 5, 0, 1)); z += 5 * Math.exp(-(Math.pow((ax - 17) / 5, 2) + Math.pow((y - 7) / 5, 2)));
    for (const [ex, ey, r] of SH_EYES) { const d = Math.hypot((x - ex) / (r * 1.75), (y - ey) / (r * 2)); if (d < 1) { z -= 9 * (1 - d * d); m = d < 0.8 ? 1 : 0; v -= d < 0.8 ? 1.4 : 1.2; } }
    if (ax > 1.4 && ax < 3.2 && y > 25 && y < 35) { z -= 4; m = 1; v -= 2; }
    const c1 = Math.abs(x - 6 - 2.4 * Math.sin(y * 0.5) - (y + 30) * 0.16) < 0.55 && y < -11, c2 = Math.abs(x + 10 + 1.8 * Math.sin(y * 0.7) + (y + 20) * 0.3) < 0.5 && y < -14, c3 = Math.abs(y - 16 - 0.4 * x - 1.4 * Math.sin(x)) < 0.5 && x > 2 && x < 12; if (c1 || c2 || c3) { z -= 1.6; v -= 2.4; }
    return [z, m, v + 1.7 * (arN2(x / 5, y / 7, 471) - 0.5) - (y > 30 ? 0.8 : 0)];
  };
  return {
    hide: arRamp(['#07060a', '#0e0c12', '#17141c', '#221e29', '#302b38', '#423c4c', '#5a5365', '#787084', '#9c94a8']), hideC: arRamp(['#07050c', '#0e0a18', '#181028', '#24183c', '#342254', '#4a3270']), bone: arRamp(['#17130f', '#2a2520', '#443d35', '#625a4d', '#857b6a', '#a89d88', '#c9bea6', '#e6dcc6', '#fdf8ea']), boneC: arRamp(['#0e0b18', '#1b152e', '#2c2348', '#423468', '#5e4c8c']), dark: arRamp(['#050308', '#0a0610', '#140a1e', '#22102e']),
    hair: arRamp(['#0b0c12', '#171921', '#262933', '#3a3e4a', '#525764', '#707683', '#949aa6', '#bcc2ca', '#e4e8ee']), glow: arRamp(['#1a0624', '#3e0e58', '#6e22a0', '#a456e0', '#d8a8ff', '#f6e8ff']),
    skull: arSculpt('shSkull', 76, 96, 38, 42, skull),
    skin: arSkin('shSkin', 260, 30, (u, a, v) => 1.7 * (arN(u / 34, a / 7, 473) - 0.5) + (Math.abs(((v * 5 + arN(u / 60, 2, 474)) % 1) - 0.5) < 0.07 ? -1.1 : 0) + (arN(u / 9, a / 11, 475) > 0.74 ? -0.9 : 0)),
    B: [arBuf(760, 560), arBuf(760, 560), arBuf(760, 560)],
  };
})());
const shV = () => { const F = View.F, u = F && shOf(F); return u ? View.of(u) : null; }, shPt = (P, u, w, z = 0) => ({ x: P.cx + Math.cos(P.ca) * u + Math.sin(P.ca) * w, y: P.cy + Math.sin(P.ca) * u - Math.cos(P.ca) * w, z });
// where an arm goes: shoulder, elbow (it's always the one nearer the top of the picture), and the hand
function shBones(P, i) {
  const S = shPt(P, SH_SH[i][0], SH_SH[i][1]), H = { x: P['x' + i], y: P['y' + i] }, dx = H.x - S.x, dy = H.y - S.y, D = Math.hypot(dx, dy) || 1, L = Math.max(SH_LEN[i], D * 1.05), h = Math.sqrt(Math.max(0, L * L - D * D)) / 2, up = clamp(dx / 50, -1, 1), E = { x: (S.x + H.x) / 2 + dy / D * h * up, y: (S.y + H.y) / 2 - dx / D * h * up }, fx = H.x - E.x, fy = H.y - E.y, a0 = Math.atan2(fy, fx), m = P['m' + i]; let da = P['a' + i] - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); return { S, E, H, a: a0 + da * m, f: a0 };
}
const shWind = (t, ph, u, k) => (4.5 + 5 * k) * u * Math.sin(t * (1.4 + 14 * k) + ph - u * (2.4 + 4 * k));
function shArm(B, P, i, z, t, fl) {
  const K = shKit(), b = shBones(P, i), { S, E, H } = b, c = Math.cos(b.a), s = Math.sin(b.a), W = { x: H.x - c * 9, y: H.y - s * 9 }, m1 = { x: lerp(S.x, E.x, 0.52), y: lerp(S.y, E.y, 0.52) }, m2 = { x: lerp(E.x, W.x, 0.45), y: lerp(E.y, W.y, 0.45) }, O = { cold: K.hideC, sky: 4, dusk: 0.13, flash: fl, amb: 0.08 };
  const A = arSpine([Object.assign({ r: 9, z }, S), Object.assign({ r: 7.4, z: z + 2 }, m1), Object.assign({ r: 7.8, z: z + 6 }, E), Object.assign({ r: 5.6, z: z + 5 }, m2), Object.assign({ r: 4.6, z: z + 4 }, W)], 22); arTube(B, A, K.hide, Object.assign({ skin: K.skin }, O));
  // hair off the underside of it, all the way along
  for (let j = 0; j < 9; j++) { const H1 = n => hash2(i * 11 + j, n, 481), p = A[2 + Math.round(18 * (j + 0.6 * H1(1)) / 9)], L = (16 + 30 * H1(2)) * (j < 6 ? 1 : 0.6), k = P.hd < 0 ? 1 : 0, Q = []; for (let n = 0; n < 5; n++) { const u = n / 4; Q.push([p.x + shWind(t, i * 2 + j, u, k * 0.7) + P.hw2 * u * L * 0.5, p.y + (P.hd >= 0 ? 1 : -1) * (p.r * 0.5) * (n ? 1 : 0) + L * u * P.hd]); } arStrand(B, Q, 1.5, K.hair, 1.6 + 2.6 * H1(3), z + 8); }
  // the hand: a palm, four fingers and a thumb, and a claw on each
  const o = P['o' + i], sg = SH_SG[i]; arTube(B, [{ x: W.x, y: W.y, r: 4.8, z: z + 6 }, { x: H.x, y: H.y, r: 7.6, z: z + 8 }, { x: H.x + c * 6, y: H.y + s * 6, r: 6.2, z: z + 8 }], K.hide, O);
  for (let k = 0; k < 5; k++) {
    const th = k === 4, off = th ? -sg * (1.35 - 0.3 * o) : (k - 1.5) * (0.17 + 0.25 * o), cv = th ? sg * (0.55 - 0.2 * o) : sg * ((1 - o) * 0.92 + 0.14), g = b.a + off, l = th ? 0.72 : 1 - 0.07 * Math.abs(k - 1.5), zz = z + 9 + (th ? 4 : (1.5 - k) * sg), p0 = { x: H.x + Math.cos(b.a + off * 1.5) * 6, y: H.y + Math.sin(b.a + off * 1.5) * 6 }, st = (p, a, n) => ({ x: p.x + Math.cos(a) * n, y: p.y + Math.sin(a) * n }), p1 = st(p0, g + cv * 0.4, 14 * l), p2 = st(p1, g + cv * 1.25, 12 * l), p3 = st(p2, g + cv * 1.9 + sg * 0.16, 8 * l), p4 = st(p3, g + cv * 2.2 + sg * 0.62, 8 * l), at = (p, r) => ({ x: p.x, y: p.y, r, z: zz });
    arTube(B, arSpine([at(p0, 3.7), at(p1, 3.4), at(p2, 2.7)], 6), K.hide, O); arTube(B, arSpine([at(p2, 2.7), at(p3, 2.1), at(p4, 0.6)], 6), K.bone, { cold: K.boneC, amb: 0.2, flash: fl, v: 0.6 });
  }
  if (o > 0.55) { const e = Math.min(1, (o - 0.55) * 4), nx = -s, ny = c; for (let u = -4; u <= 4; u++) for (let w = -2; w <= 2; w++) { const d = Math.hypot(u / 4.2, w / (2.2 * e)); if (d > 1) continue; B.dot(H.x + c * w + nx * u, H.y + s * w + ny * u, K.glow[d < 0.35 ? 5 : d < 0.65 ? 4 : d < 0.86 ? 2 : 0], z + 30); } }
}
// a rib from its hinge round to its tip. side -1, 1, i 0 to 5 along the chest
const SH_RIB = [[-34, 24], [-20, 32], [-6, 36], [8, 36], [22, 31], [35, 23]];
function shRib(P, i, side) {
  const [u0, w] = SH_RIB[i], L = w * 1.62 / 6, Q = []; let x = 0, z = 0; const om = P.op * 1.95; for (let k = 0; k <= 6; k++) { Q.push([u0 + 7 * Math.pow(k / 6, 1.5) + (i - 2.5) * 1.6 * P.op * k / 6, side * (w + x), z, [3.8, 3.9, 3.7, 3.4, 2.9, 2.2, 1.1][k]]); const a = om + 1.25 - 1.85 * k / 6; x += -Math.cos(a) * L; z += Math.sin(a) * L; }
  return Q.map(([u, e, zz, r]) => { const p = shPt(P, u, e, zz), q = arProj(Object.assign(p, { r }), P.cx, P.cy, 300); return q; });
}
function shRibs(B, P, z, fl, t, dim = 0) { const K = shKit(); for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const S = shRib(P, i, sd).map(p => Object.assign(p, { z: p.z + z })); arTube(B, arSpine(S, 13), K.bone, { cold: K.boneC, sky: 4.6, dusk: 0.14, amb: 0.1, flash: fl, v: -dim, gain: dim ? 0.72 : 0.92, shade: (s, nx, ny, nz) => (P.gl > 0.3 && nz < 0.35 ? 1.2 * P.gl : 0) - (s < 0.12 ? 1.4 : 0) }); } void t; }
// its back end, spine and shoulders, the light in its chest, its neck and its skull
function shTorso(B, P, z, t, fl, noRibs) {
  const K = shKit(), O = { cold: K.hideC, sky: 4, dusk: 0.13, flash: fl, amb: 0.07, skin: K.skin }, a = shPt(P, -46, 0), up = { x: lerp(a.x, P.bx, 0.5) - 8, y: lerp(a.y, P.by, 0.5) };
  arTube(B, arSpine([{ x: P.bx, y: P.by, r: 22, z: z - 40 }, { x: up.x, y: up.y, r: 19, z: z - 40 }, { x: a.x, y: a.y, r: 15, z: z - 34 }], 18), K.hide, O);
  { const L = []; for (let u = -50; u <= 48; u += 14) L.push(Object.assign({ r: u < 0 ? 9 : 8, z: z - 30 }, (({ x, y }) => ({ x, y }))(shPt(P, u, 0)))); arTube(B, arSpine(L, 16), K.hide, O); for (let u = -44; u < 46; u += 11) { const p = shPt(P, u, 0), n = 2.2; for (let j = -5; j <= 5; j++) { const q = shPt(P, u + 1.5 * Math.abs(j) / 5, j * n / 2); B.dot(q.x, q.y, K.bone[clamp(5 - Math.abs(j), 1, 5)], z - 20); } void p; } }
  // shoulders: a yoke of hide across the neck end of it, and one across the top, so the arms come out of something
  for (const [u, w, r] of [[34, 30, 9], [8, 33, 7.4], [-12, 30, 6]]) { const p = [-1, -0.5, 0, 0.5, 1].map(k => Object.assign({ r: r * (1.1 - 0.25 * Math.abs(k)), z: z - 26 + 8 * Math.abs(k) }, (({ x, y }) => ({ x, y }))(shPt(P, u + 5 * (1 - Math.abs(k)), w * k)))); arTube(B, arSpine(p, 14), K.hide, O); }
  // the light: brightest along the middle, and it only covers what's behind it bit by bit, so a lamp still shows through
  const g = P.gl, R = 46; if (g > 0.02) for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const u = x * Math.cos(P.ca) + y * Math.sin(P.ca), w = x * Math.sin(P.ca) - y * Math.cos(P.ca), d = Math.hypot(u / 42, w / 30); if (d >= 1) continue; const n = arN2(x / 9 + 30, y / 9 - t * 1.6, 482), k = (1 - d) * (0.55 + 0.9 * n) * g; if (bayer(x + 400, y + 400) < k * 0.72) B.dot(P.cx + x, P.cy + y, K.glow[clamp(Math.floor(k * 6.4), 0, 5)], z - 18); }
  if (!noRibs) shRibs(B, P, z, fl, t);
  const n0 = shPt(P, 42, 0), hb = arOnCarved(P.hx, P.hy, { a: P.ha, yaw: P.hw }, 0, -12, -8), md = { x: (n0.x + hb.x) / 2 + (hb.y - n0.y) * 0.12, y: (n0.y + hb.y) / 2 - (hb.x - n0.x) * 0.12 }; arTube(B, arSpine([{ x: n0.x, y: n0.y, r: 13, z: z - 16 }, { x: md.x, y: md.y, r: 10, z: z - 8 }, { x: hb.x, y: hb.y, r: 11, z: z - 4 }], 12), K.hide, O);
}
function shHead(B, P, z, t, fl) {
  const K = shKit(), o = { a: P.ha, yaw: P.hw, R: [K.bone, K.dark], z: z + 12, flash: fl, amb: 0.1, gain: 0.92 }; arCarved(B, K.skull, P.hx, P.hy, o);
  SH_EYES.forEach(([x, y, r], i) => { const e = clamp(P.ey * 1.5 - 0.08 * i, 0, 1); if (e <= 0.05) return; const p = arOnCarved(P.hx, P.hy, o, x, y, 13), R = r * (0.7 + 0.5 * Math.min(1.4, P.ey)), h = Math.ceil(R + 1.6); for (let b = -h; b <= h; b++) for (let a = -h; a <= h; a++) { const d = Math.hypot(a, b / Math.max(0.25, e)) / R; if (d > 1.65) continue; if (d > 1 && bayer(Math.round(p.x + a), Math.round(p.y + b)) > 1.65 - d) continue; B.dot(p.x + a, p.y + b, K.glow[d < 0.45 ? 5 : d < 0.8 ? 4 : d < 1.05 ? 3 : 1], z + 60); } });
}
// ---------------------------------------------------------------- hair. Every lock starts somewhere on it and comes along a bit late
function shTrail(v, P, t) { const L = v.shTr || (v.shTr = []); if (L.length && (t < L[L.length - 1].t - 1e-6 || t - L[L.length - 1].t > 1.5)) L.length = 0; if (!L.length || t > L[L.length - 1].t) L.push({ t, hx: P.hx, hy: P.hy, cx: P.cx, cy: P.cy }); while (L.length > 90) L.shift(); return (d, a, b) => { const T = t - d; let i = L.length - 1; while (i > 0 && L[i - 1].t > T) i--; if (i <= 0) return [L[0][a], L[0][b]]; const p = L[i - 1], q = L[i], k = clamp((T - p.t) / Math.max(1e-6, q.t - p.t), 0, 1); return T >= q.t ? [q[a], q[b]] : [lerp(p[a], q[a], k), lerp(p[b], q[b], k)]; }; }
function shLock(P, T, t, rx, ry, ox, oy, L, ph, who, side) {
  const [a, b] = who === 'h' ? ['hx', 'hy'] : ['cx', 'cy'], now = T(0, a, b), Q = [[rx, ry]], n = 9, k = P.hd < 0 ? Math.min(1, -P.hd) : 0; for (let j = 1; j <= n; j++) {
    const u = j / n, [px, py] = T(0.26 * u, a, b), e = Math.sin(Math.min(1, u * 2.6) * Math.PI / 2); let x = rx + (px - now[0]) * u + ox * e + shWind(t, ph, u, k * 0.8) + P.hw2 * L * 0.6 * u * u, y = ry + (py - now[1]) * u + oy * e + L * u * P.hd; if (Math.abs(P.hd) < 0.5) x += side * L * u * 0.5 * (1 - 2 * Math.abs(P.hd)); if (y > P.fl) { x += side * (y - P.fl) * 0.75 + 3 * Math.sin(ph + u * 5); y = P.fl + 2.5 * Math.sin(ph * 3 + u * 4) + 4 * hash2(Math.round(ph * 10), 3, 483); } Q.push([x, y]);
  } return Q;
}
function shHair(B, v, P, z, t, front) {
  const K = shKit(), T = v.shTf || (() => [0, 0]), o = { a: P.ha, yaw: P.hw }; if (!front) {
    for (let i = 0; i < 20; i++) { const H = n => hash2(i, n, 484), w = -36 + 72 * (i + H(1)) / 20, p = shPt(P, 26 + 18 * H(2), w * 0.8), L = (70 + 80 * H(3)) * (0.55 + 0.45 * Math.abs(P.hd)); arStrand(B, shLock(P, T, t, p.x, p.y, w * 0.22, 0, L, i * 1.7, 'c', w < 0 ? -1 : 1), 2.6, K.hair, 1.1 + 2.6 * H(4), z - 14 + 4 * H(5)); }
    for (let i = 0; i < 18; i++) { const H = n => hash2(i, n, 485), g = Math.PI * (1.04 + 0.92 * (i + 0.5) / 18), p = arOnCarved(P.hx, P.hy, o, Math.cos(g) * 21, -14 + Math.sin(g) * 16, 0), L = (86 + 74 * H(3)) * (0.55 + 0.45 * Math.abs(P.hd)); arStrand(B, shLock(P, T, t, p.x, p.y, Math.cos(g + P.ha) * 15, P.hd < 0 ? -4 : Math.sin(g) * 9, L, i * 2.3 + 5, 'h', Math.cos(g) < 0 ? -1 : 1), 3, K.hair, 2 + 2.8 * H(4) + (H(6) > 0.86 ? 1.8 : 0), z - 6 + 8 * H(5)); }
  } else for (let i = 0; i < 13; i++) {          // (parted down the middle, over the sides of its face)
    const H = n => hash2(i, n, 486), s = i % 2 ? 1 : -1, x0 = s * (4 + 15 * H(1)), p = arOnCarved(P.hx, P.hy, o, x0, -29 + 9 * Math.abs(x0) / 19, 14), L = (70 + 78 * H(3)) * (0.55 + 0.45 * Math.abs(P.hd)); arStrand(B, shLock(P, T, t, p.x, p.y, s * (13 + 8 * H(2)), P.hd < 0 ? -3 : 10, L, i * 3.1 + 2, 'h', s), 2.7, K.hair, 3 + 2.7 * H(4) + (H(6) > 0.8 ? 1.6 : 0), z + 40 + 4 * H(5));
  }
}
// ---------------------------------------------------------------- when nothing's going on
const SH_REST = {
  up: { bx: 380, by: -76, cx: 408, cy: 92, ca: 1.57, hx: 396, hy: 170, ha: 0.2, hw: -0.34, hd: 1, fl: 400, H: SH_HOLD },
  fall: { bx: 650, by: 306, cx: 586, cy: 204, ca: 3.36, hx: 508, hy: 184, ha: 0.34, hw: -0.36, hd: -1, fl: 999, H: [[392, 128], [452, 124], [562, 328], [614, 130], [418, 186], [531, 212], [500, 243], [556, 262]] },
  low: { bx: 600, by: 186, cx: 516, cy: 204, ca: 2.98, hx: 440, hy: 210, ha: 0.2, hw: -0.36, hd: 1, fl: 326, H: [[384, 176], [432, 312], [566, 326], [612, 300], [462, 130], [590, 266], [476, 334], [522, 308]] },
  flat: { bx: 622, by: 300, cx: 520, cy: 270, ca: 3.24, hx: 442, hy: 280, ha: 1.22, hw: -0.12, hd: 1, fl: 306, H: [[372, 300], [398, 322], [478, 330], [572, 330], [420, 250], [560, 246], [452, 316], [604, 318]] },
};
const SH_LAMPH = [0, 1, 4, 3];          // (the hands that have a lamp, in the second half. At the bottom it's down to the first and the third of them)
function shRest(t, v) {
  const u = v.u, q = t * 1.15, br = Math.sin(q), st = u.shLow ? 'low' : u.shFall ? 'fall' : 'up', R = SH_REST[st], op = arOpenK(v, t), gt = u.shGrip ?? 3; v.shSg = v.shSg == null || Math.abs((v.shSgT ?? t) - t) > 0.5 ? 3 - gt : v.shSg + (3 - gt - v.shSg) * clamp((t - v.shSgT) * 5, 0, 1); v.shSgT = t;
  const sag = st === 'up' ? 9 * v.shSg : 0, sw = 4 * Math.sin(t * 0.8), k = st === 'fall' ? 1 : 0, sh = k ? 1.6 * Math.sin(t * 23) : 0, P = { bx: R.bx, by: R.by, cx: R.cx + sw * 0.6 + sh, cy: R.cy + sag + 1.6 * br, ca: R.ca + 0.03 * Math.sin(t * 0.7), op: 0.1 + 0.08 * br, gl: 0.42 + 0.16 * br, hx: R.hx + sw + sh, hy: R.hy + sag * 1.15 + 2.2 * Math.sin(q - 0.6), ha: R.ha + 0.05 * Math.sin(t * 0.63), hw: R.hw + 0.05 * Math.sin(t * 0.47), ey: 1, hd: R.hd, hw2: 0.05 * Math.sin(t * 0.5), fl: R.fl, ly: 0, rf: 0, ld: 0, lt: 0, gone: 0 }; { const b = t % 4.7; if (b < 0.14) P.ey = 0.1; }
  for (let i = 0; i < 8; i++) { const lamp = st !== 'up' && SH_LAMPH.includes(i) && (st === 'fall' || i === 0 || i === 4), f = i * 1.3, h = R.H[i]; P['x' + i] = h[0] + (lamp ? 5 * Math.sin(t * 0.9 + f) : 0) + (st === 'low' ? 0 : sh * 0.4); P['y' + i] = h[1] + (lamp ? 4 * Math.sin(t * 1.3 + f) : 0) + 0.7 * Math.sin(t * 1.6 + f); P['o' + i] = lamp ? 0.05 : st === 'low' ? 0.75 : 0.08; P['a' + i] = st === 'low' && !lamp ? (i % 2 ? 1.2 : 1.9) : 1.57; P['m' + i] = lamp ? 0.7 : st === 'low' ? 0.55 : 0; P['l' + i] = 9; }
  if (st === 'up') for (let p = 0; p < 2; p++) { const e = smooth(clamp(v.shSg - p, 0, 1)); if (e > 0) for (const i of [p * 2, p * 2 + 1]) { const s = SH_HANG[i]; P['x' + i] = lerp(P['x' + i], s[0] + 9 * Math.sin(t * 1.7 + i), e); P['y' + i] = lerp(P['y' + i], s[1] + 3 * Math.sin(t * 2.1 + i) + sag * 0.6, e); P['o' + i] = lerp(P['o' + i], 0.45, e); P['a' + i] = 1.57 + 0.2 * Math.sin(t * 1.7 + i); P['m' + i] = e; } }
  // on the floor: down in about a third of a second, faster and faster, and then it just heaves
  if (op > 0 || v.fallT != null) { const e = v.fallT != null ? 1 : u.arOpen ? Math.pow(clamp((t - (v.arOpT ?? -9)) / 0.34, 0, 1), st === 'low' ? 1 : 2.2) : op, Z = SH_REST.flat, hv = Math.sin(t * 2.7), dy = st === 'fall' ? -6 : 0; for (const c of ['bx', 'by', 'cx', 'cy', 'ca', 'hx', 'hy', 'ha', 'hw', 'fl']) P[c] = lerp(P[c], Z[c] + (c === 'cy' ? -2 * hv : c === 'hy' ? -1 * hv + dy * 0 : 0), e); P.op = lerp(P.op, 0.3 + 0.12 * hv, e); P.gl = lerp(P.gl, 0.75 + 0.25 * hv, e); P.ey = lerp(P.ey, 0.5 + 0.12 * hv, e); if (st === 'fall') P.hd = -1; for (let i = 0; i < 8; i++) { P['x' + i] = lerp(P['x' + i], Z.H[i][0], e); P['y' + i] = lerp(P['y' + i], Z.H[i][1] - (i % 3 === 0 ? 1.5 * hv : 0), e); P['o' + i] = lerp(P['o' + i], 0.6, e); P['a' + i] = 2.4; P['m' + i] = 0.35 * e; } }
  return P;
}
// ---------------------------------------------------------------- where it is right now
const SH_KEYS = {}, SH_MORE = [];          // (the attacks, and what scenes change: ar-shaft-fx.js)
function shPose(v, t) {
  if (v.shP && v.shP.t === t && v.shP.u === v.u) return v.shP; const F = View.F, a = F && F.act && F.act.actor === v.u && F.act.sf && F.act.sf.sh ? F.act : null; if (a && !a.sf.ar) { const M = a.sf.sh; a.sf.ar = SH_KEYS[M.id] ? SH_KEYS[M.id](a, M, v) : []; }
  const R = arPose(v, t, shRest, a ? a.sf.ar : null, { in: 0.16, out: v.u.arOpen ? 0.02 : 0.5 }), P = Object.assign({}, R, { t, u: v.u }); for (const f of SH_MORE) f(v, P, t, a); v.shTf = shTrail(v, P, t); return (v.shP = P);
}
// ---------------------------------------------------------------- drawing it, one layer at a time
function shtDraw(q, v, P, t, ly) {
  if (P.gone > 0.5) return; const F = View.F, h = v.hit && !(F.act && F.act.actor === v.u) ? clamp(1 - (t - v.hit.t0) / 0.13, 0, 1) : 0, L = i => (P['l' + i] > 5 ? Math.round(P.ly) : Math.round(P['l' + i])), me = Math.round(P.ly) === ly, A = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => L(i) === ly), rib = P.rf > 0.5; if (!me && !A.length && !(rib && ly === 1)) return;
  const B = shKit().B[ly + 1]; B.begin(-60, -90); for (const i of A) shArm(B, P, i, me ? (i < 4 ? -46 : i < 6 ? -40 : 34) : 40, t, h); if (me) { shHair(B, v, P, 0, t, false); shTorso(B, P, 0, t, h, rib && ly !== 1); shHead(B, P, 0, t, h); shHair(B, v, P, 0, t, true); } if (rib && ly === 1) shRibs(B, P, 0, h, t, 1.2); B.end(q);
}
// a lamp somebody's holding: it hangs from the hand, and swings a bit after it
const shLampOf = (v, P, i) => { const n = SH_LAMPH.indexOf(i), u = v.u; return n >= 0 && (u.shLamps ? u.shLamps[n] : 0) ? { x: P['x' + i], y: P['y' + i] + 23, i, n } : null; };
{
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  a5Art('arShaft', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 34, hitX: 0, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; void p; void t; }, art: { tall: 70, wide: 60, front: 26, mass: 3, camTall: 270, planted: true, blurK: () => 0, face: { x: 62, y: 74, size: 62 }, hurt: () => ({}) } });
  const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); const u = this.F && shOf(this.F); if (u) { const v = this.of(u); sfkProp(v, '!shFr', () => 5e4, (q, t) => shFront(q, v, t)); } return r; };
}
