'use strict';
// THE WHITE HARE (docs/plan/88-arena-salt-glass-last.md 4.2): its body. Moves and rule: ar-hare-moves.js. What it does in each of them: ar-hare-fx.js and ar-hare-up.js. The place: js/fields-arena-salt.js.
//
// A hare as big as a hill. Bones in three directions (js/foes/ar-lion.js: lmnFrame, lmnP, lmnIk), round shapes over them worked out at half the size, and on those about six thousand locks of fur, each of them lit by itself. The salt that's blown over it is plates on its back.
// World: x to our right, h up, z toward us (a floor row of the stage is LMN_KZ of a z).
//   x y where it stands · bx by its middle away from there (by in floor rows) · z how far off the ground · sc how big · hh how high its middle is over the ground · th which way it faces (PI our left, PI / 2 us) · ph its front up · ro rolled over · be curled to its left · ar its back arched up
//   np ny its neck up, to its left · hp hy hr its head the same · ey its eye open · an its brow down · br breathing in · tl its tail up
//   ea eb its ears, the left one and the right one: 0 flat along its back, 1 straight up · eas ebs out to the side · eac ebc how far the end hangs over · eX eY eH eW a place on the flat its right ear points at instead, and how much
//   salt how much of the salt is still on it (0..1) · row it's drawn as if it stood on this row (null: its own)
//   its feet, A front left, B front right, C hind left, D hind right:
//     Af As Ah forward of its middle, to its left, how high · Au how far off the flat the foot is (it points down)
//     Ax Ay Az the same counted from its chest or its hips, Aw how much of that · AX AY AH a place on the flat, AW how much of that
const HAR_TR = 92, HAR_NK = 40, HAR_FT = 64, HAR_TAU = Math.PI * 2;
const harFt = (n, f, s, h = 0, u = 0) => ({ [n + 'f']: f, [n + 's']: s, [n + 'h']: h, [n + 'u']: u, [n + 'w']: 0, [n + 'W']: 0 }), harRel = (n, x, y, z, u = 0, w = 1) => ({ [n + 'x']: x, [n + 'y']: y, [n + 'z']: z, [n + 'u']: u, [n + 'w']: w }), harAtF = (n, X, Y, h = 0, u = 0, w = 1) => ({ [n + 'X']: X, [n + 'Y']: Y, [n + 'H']: h, [n + 'u']: u, [n + 'W']: w });
const HAR_ALL = { x: 0, y: 0, bx: 0, by: 0, z: 0, sc: 1.08, hh: 0, th: Math.PI, ph: 0, ro: 0, be: 0, ar: 0, np: 0, ny: 0, hp: 0, hy: 0, hr: 0, ey: 0, an: 0, br: 0, tl: 0, ea: 0, eb: 0, eas: 0, ebs: 0, eac: 0, ebc: 0, eX: 0, eY: 0, eH: 0, eW: 0, salt: 1, wind: 1, row: 0, dim: 0, gone: 0 };
for (const n of 'ABCD') Object.assign(HAR_ALL, harFt(n, 0, 0), harRel(n, n < 'C' ? 26 : 30, -60, n === 'A' || n === 'C' ? 24 : -24, 0.7, 0), harAtF(n, 0, 0, 0, 0, 0));
// asleep, and up
const HAR_LIE = Object.assign({}, HAR_ALL, { x: 492, y: 296, hh: 54, th: Math.PI - 0.14, ph: -0.02, be: 0.16, ar: 0.95, np: -0.1, ny: 0.05, hp: 0.5, hy: 0.12 }, harFt('A', 150, 30), harFt('B', 140, -14), harFt('C', 6, 48), harFt('D', -10, -46));
const HAR_ON = Object.assign({}, HAR_ALL, { x: 486, y: 292, hh: 92, th: Math.PI - 0.14, ph: 0.2, be: 0.12, ar: 1.05, np: 0.62, ny: 0.05, hp: -0.72, hy: 0.12, ey: 1, an: 0.8, ea: 1, eb: 0.92, ebs: 0.1 }, harFt('A', 88, 18), harFt('B', 70, -18), harFt('C', 0, 46), harFt('D', -14, -44)), HAR_REST = HAR_LIE;
let HAR_K = null;
const harRow = L => new Uint32Array(arRamp(L)), harKit = () => HAR_K || (HAR_K = {
  fur: harRow(['#0a0e20', '#131a35', '#1d284a', '#2c3a63', '#3f507e', '#566a9a', '#7488b4', '#97a9cc', '#bccbe4', '#e8f0fc']),
  tip: harRow(['#05060d', '#090b16', '#0f1324', '#181e36', '#242c4a', '#363f62', '#525c82', '#7f8aad', '#b4bfd8', '#dfe7f5']),
  salt: harRow(['#16203e', '#26345c', '#3c4f80', '#5d74a4', '#8399c2', '#aabcda', '#cddaee', '#f2f7ff']),
  ear: harRow(['#170a18', '#2a1024', '#451a34', '#672842', '#8e3c50', '#b75a60', '#de8a78', '#f8c09c']),
  eye: harRow(['#1a0604', '#4a0f06', '#8f220a', '#d2480e', '#ff8420', '#ffc050', '#fff0b8']),
  nose: harRow(['#05060c', '#10111e', '#22243a', '#444a6a', '#8890b4']), claw: harRow(['#0a0c16', '#1c2136', '#3a4262', '#77829f', '#cdd6ea']),
});
// ================================================================ its bones
function harBones(P) {
  const k = P.sc, M = lmnFrame(P.th, P.ph, P.ro), bz = P.by / LMN_KZ, O = [P.x + P.bx, P.z + P.hh * k, bz], R = { P, k, O, M, y0: P.y }, at = u => lmnP(O, M, u * HAR_TR * k, -(P.ar / 4) * HAR_TR * u * u * k, (P.be / 4) * HAR_TR * u * u * k), n = [Math.cos(P.th), 0, Math.sin(P.th)], sd = [Math.sin(P.th), 0, -Math.cos(P.th)];
  R.Mc = lmnFrame(P.th - P.be / 2, P.ph - P.ar / 2, P.ro); R.Mp = lmnFrame(P.th + P.be / 2, P.ph + P.ar / 2, P.ro); R.C = at(1); R.H = at(-1); R.S = at(0);
  const thn = P.th - P.be / 2 - P.ny, phn = P.ph - P.ar / 2 + P.np; R.Mn = lmnFrame(thn, phn, P.ro * 0.7 + P.hr * 0.4); R.nk = lmnP(R.C, R.Mc, 20 * k, 12 * k, 0); R.hd = lmnP(R.nk, R.Mn, HAR_NK * k, 0, 0); R.Mh = lmnFrame(thn - P.hy, phn + P.hp, P.ro * 0.5 + P.hr);
  R.leg = {}; for (const N of 'ABCD') {
    const q = N.toLowerCase(), front = q < 'c', s = q === 'a' || q === 'c' ? 1 : -1, Mb = front ? R.Mc : R.Mp, up = clamp(P[N + 'u'], 0, 1.4), w = P[N + 'w'], W0 = P[N + 'W']; let F = [P.x + (n[0] * P[N + 'f'] + sd[0] * P[N + 's']) * k, P[N + 'h'] * k, (n[2] * P[N + 'f'] + sd[2] * P[N + 's']) * k]; if (w > 0) F = lmnMx(F, lmnP(front ? R.C : R.H, Mb, P[N + 'x'] * k, P[N + 'y'] * k, P[N + 'z'] * k), w); if (W0 > 0) F = lmnMx(F, [P[N + 'X'], P[N + 'H'], (P[N + 'Y'] - P.y) / LMN_KZ], W0);
    // where the foot points: flat along the ground, or hanging down
    const G = lmnN(lmnMx(n, Mb.F, 0.55 * w)), D = lmnN([G[0] * (1 - 0.7 * up), G[1] * 0.4 * w - 0.96 * up, G[2] * (1 - 0.7 * up)]), l1 = front ? 47 : 62, l2 = front ? 58 : 74, ft = front ? 17 : HAR_FT, lf = front ? 9 : 8;
    const S = front ? lmnP(R.C, Mb, -2 * k, -14 * k, 22 * s * k) : lmnP(R.H, Mb, 6 * k, -8 * k, 21 * s * k), W = [F[0] - D[0] * ft * k, F[1] - D[1] * ft * k + lf * k * (1 - Math.min(1, up)), F[2] - D[2] * ft * k], pole = front ? [-Mb.F[0] + Mb.L[0] * 0.2 * s, -Mb.F[1] + 0.15, -Mb.F[2] + Mb.L[2] * 0.2 * s] : [Mb.F[0] + Mb.L[0] * 0.25 * s, Mb.F[1] + 0.35, Mb.F[2] + Mb.L[2] * 0.25 * s], K = lmnIk(S, W, l1 * k, l2 * k, lmnN(pole));
    R.leg[q] = { q, front, s, S, E: K.B, W: K.C, F: [F[0] + K.C[0] - W[0], F[1] + K.C[1] - W[1], F[2] + K.C[2] - W[2]], D, Mb, up };
  }
  return R;
}
// ================================================================ the fur: where each lock grows, worked out once
//   a lock is 13 numbers: where on the shape (3), which way is out there (3), which way it lies (3), how long, how wide, lighter or darker, a number of its own
const HAR_SETS = new Map(), HAR_N = 13;
const harHash = (i, j) => hash2(i, j, 4417);
// lay(u, v, w): which way the fur lies there, from the shape's own three directions. o: len, w (half as wide as it gets), more (how thick it grows), cut(u, v, w) true where there's none
function harSetEgg(id, rf, rh, rs, o) {
  let T = HAR_SETS.get(id); if (T) return T; const p = 1.6, A = 4 * Math.PI * Math.pow((Math.pow(rf * rh, p) + Math.pow(rf * rs, p) + Math.pow(rh * rs, p)) / 3, 1 / p), n = Math.round(A * (o.more ?? 1) * 1.7 / (o.len * o.w * 1.5)), L = [], id0 = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) & 4095;
  for (let i = 0; i < n; i++) {
    const w0 = 1 - 2 * (i + 0.5) / n, a = i * 2.399963 + 0.5 * harHash(i, id0), r = Math.sqrt(Math.max(0, 1 - w0 * w0)); let u = Math.cos(a) * r, v = Math.sin(a) * r, w = w0; if (o.cut && o.cut(u, v, w)) continue; const m = Math.hypot(u / rf, v / rh, w / rs), nx = u / rf / m, ny = v / rh / m, nz = w / rs / m; let [dx, dy, dz] = o.lay(u, v, w); const d = dx * nx + dy * ny + dz * nz; dx -= d * nx; dy -= d * ny; dz -= d * nz; const q = Math.hypot(dx, dy, dz) || 1; dx /= q; dy /= q; dz /= q;
    const j = 0.34 * (harHash(i, id0 + 1) - 0.5), cx = ny * dz - nz * dy, cy = nz * dx - nx * dz, cz = nx * dy - ny * dx; dx += cx * j; dy += cy * j; dz += cz * j; L.push([u, v, w, nx, ny, nz, dx, dy, dz, o.len * (0.72 + 0.6 * harHash(i, id0 + 2)), o.w * (0.8 + 0.45 * harHash(i, id0 + 3)), harHash(i, id0 + 4) - 0.5 - (o.dim || 0), harHash(i, id0 + 5), u * rf * dx + v * rh * dy + w * rs * dz]);
  }
  L.sort((a, b) => b[13] - a[13]); T = new Float32Array(L.length * HAR_N); L.forEach((l, i) => T.set(l.slice(0, HAR_N), i * HAR_N)); HAR_SETS.set(id, T); return T;
}
// the same for a bone with flesh on it: how far along it (0..1), and round it. o.dir 1: it lies toward its end, -1: toward its start
function harSetCone(id, len, r0, r1, o) {
  let T = HAR_SETS.get(id); if (T) return T; const A = Math.PI * (r0 + r1) * len, n = Math.round(A * (o.more ?? 1) * 1.7 / (o.len * o.w * 1.5)), L = [], id0 = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) & 4095, sl = (r0 - r1) / len;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = i * 2.399963 + 0.6 * harHash(i, id0), c = Math.cos(a), s = Math.sin(a), q = 1 / Math.hypot(1, sl), j = 0.36 * (harHash(i, id0 + 1) - 0.5), dr = o.dir || 1; if (o.cut && o.cut(u, c, s)) continue; L.push([u, c, s, sl * q, c * q, s * q, dr, -s * j + c * 0.1, c * j + s * 0.1, o.len * (0.72 + 0.6 * harHash(i, id0 + 2)), o.w * (0.8 + 0.45 * harHash(i, id0 + 3)), harHash(i, id0 + 4) - 0.5 - (o.knee || 0) * Math.max(0, 1 - u / 0.4), harHash(i, id0 + 5), u * dr]); }
  // the round end it starts with
  { const m = Math.round(2 * Math.PI * r0 * r0 * (o.more ?? 1) * 1.7 / (o.len * o.w * 1.5)), dr = o.dir || 1; for (let i = 0; i < m; i++) { const e = (i + 0.5) / m, r = Math.sqrt(1 - e * e), a = i * 2.399963, c = Math.cos(a) * r, s = Math.sin(a) * r; let dx = 0.9 * dr, dy = -0.75, dz = 0.1; const dn = -e * dx + c * dy + s * dz; dx += e * dn; dy -= c * dn; dz -= s * dn; const q = Math.hypot(dx, dy, dz) || 1; L.push([-e * r0 / len, c, s, -e, c, s, dx / q, dy / q, dz / q, o.len * (0.72 + 0.6 * harHash(i, id0 + 12)), o.w * (0.8 + 0.45 * harHash(i, id0 + 13)), harHash(i, id0 + 14) - 0.5 - (o.knee || 0), harHash(i, id0 + 15), -e * r0 / len * dr]); } }
  L.sort((a, b) => b[13] - a[13]); T = new Float32Array(L.length * HAR_N); L.forEach((l, i) => T.set(l.slice(0, HAR_N), i * HAR_N)); HAR_SETS.set(id, T); return T;
}
// ================================================================ painting it
//   B: the picture (P, W by H) and at half its size how near the body is there (Z), which shape (I), and how deep in a fold (a)
function harBuf(W, H) {
  W += W & 1; H += H & 1; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), w = W >> 1, h = H >> 1;
  return { c, g, im, W, H, P: new Uint32Array(im.data.buffer), q: { W: w, H: h, Z: new Float32Array(w * h).fill(-1e9), I: new Uint8Array(w * h), ox: 0, oy: 0, b: [0, 0, 0, 0] }, a: new Float32Array(w * h), z2: null, ox: 0, oy: 0, b: [0, 0, 0, 0] };
}
function harClear(B) { const [x0, y0, x1, y1] = B.b, q = B.q, w = q.W; for (let j = y0; j < y1; j++) B.P.fill(0, j * B.W + x0, j * B.W + x1); for (let j = Math.max(0, (y0 >> 1) - 1); j < Math.min(q.H, (y1 >> 1) + 1); j++) { const a = j * w + Math.max(0, (x0 >> 1) - 1), b = j * w + Math.min(w, (x1 >> 1) + 1); q.Z.fill(-1e9, a, b); q.I.fill(0, a, b); B.a.fill(0, a, b); } B.b = [B.W, B.H, 0, 0]; }
const harAx = v => [v[0], -LMN_KY * v[1] + LMN_KZ * v[2], LMN_KZ * v[1] + LMN_KY * v[2]], harHf = p => [p[0] / 2, p[1] / 2, p[2] / 2];
// a round shape, and the fur on it
function harEgg(S, id, O, M, f, h, s, rf, rh, rs, k, fur, m = 0) { const K = S.k, c = lmnXY(lmnP(O, M, f * K, h * K, s * K), S.y0); lmnEgg(S.L, S.y0 / 2, harHf(O), M, f * K / 2, h * K / 2, s * K / 2, rf * K / 2, rh * K / 2, rs * K / 2, k * K / 2, m); if (fur) S.E.push({ id, m, x: c.x, y: c.y, z: c.z, A: harAx(M.F), B: harAx(M.U), C: harAx(M.L), rf: rf * K, rh: rh * K, rs: rs * K, K, T: harSetEgg(fur.id || id, rf, rh, rs, fur) }); }
function harCone(S, id, p, q, r0, r1, k, pole, fur, m = 0) {
  const K = S.k; lmnCone(S.L, S.y0 / 2, harHf(p), harHf(q), r0 * K / 2, r1 * K / 2, k * K / 2, m); if (!fur) return; const F = lmnN([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), d = pole[0] * F[0] + pole[1] * F[1] + pole[2] * F[2], U = lmnN([pole[0] - F[0] * d, pole[1] - F[1] * d, pole[2] - F[2] * d]), L = [F[1] * U[2] - F[2] * U[1], F[2] * U[0] - F[0] * U[2], F[0] * U[1] - F[1] * U[0]], c = lmnXY(p, S.y0), len = lmnD(p, q);
  S.E.push({ id, m, cone: 1, x: c.x, y: c.y, z: c.z, A: harAx(F), B: harAx(U), C: harAx(L), len, r0: r0 * K, r1: r1 * K, K, T: harSetCone(fur.id || id, len / K, r0, r1, fur) });
}
// the light: a low moon behind it and to its left, and the salt it stands on
const HAR_ML = lmnN([-0.52, -0.78, 0.34]), harLit = (nx, ny, nz) => { const a = Math.max(0, nx * HAR_ML[0] + ny * HAR_ML[1] + nz * HAR_ML[2]), b = Math.max(0, -nx * 0.3 + nz * 0.9), c = Math.max(0, ny), e = 1 - Math.max(0, nz); return 1.5 + 5.6 * a * Math.sqrt(a) + 2.5 * b - 1.5 * c + (a > 0.1 ? 1.8 * e * e * a : 0); };
// one lock: dark where it comes out from under the one before it, lighter toward its end, and it ends in a point
function harLock(B, x0, y0, z0, x1, y1, z1, w, v, R, near = 6) {
  const W = B.W, H = B.H; x0 -= B.ox; y0 -= B.oy; x1 -= B.ox; y1 -= B.oy; const dx = x1 - x0, dy = y1 - y0, ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy, flat = ax >= ay, big = flat ? ax : ay, n = big > 1 ? Math.ceil(big) : 1, c = big / (Math.sqrt(dx * dx + dy * dy) || 1) || 1;
  const lx = x0 < x1 ? x0 : x1, hx = x0 < x1 ? x1 : x0, ly = y0 < y1 ? y0 : y1, hy = y0 < y1 ? y1 : y0; if (hx < 3 || hy < 3 || lx > W - 4 || ly > H - 4) return; const b = B.b, m = w + 1; { const l = Math.max(0, Math.floor(lx - m)), t = Math.max(0, Math.floor(ly - m)), r = Math.min(W, Math.ceil(hx + m + 1)), d = Math.min(H, Math.ceil(hy + m + 1)); if (l < b[0]) b[0] = l; if (t < b[1]) b[1] = t; if (r > b[2]) b[2] = r; if (d > b[3]) b[3] = d; }
  if (flat) harAlong(B.P, B.q.Z, W, B.q.W, W, H, R, R.length - 1, x0, y0, z0 + near, dx / n, dy / n, (z1 - z0) / n, n, w / c, v - 1.7, 1.05, W, 1); else harAlong(B.P, B.q.Z, W, B.q.W, H, W, R, R.length - 1, y0, x0, z0 + near, dy / n, dx / n, (z1 - z0) / n, n, w / c, v - 1.7, 0.7, 1, W);
}
// (the pixels of it, all numbers. a goes the long way, b across; sb is one step across in the picture, sa one along)
function harAlong(P, Z, W, hw, A, C, R, N, a0, b0, z0, da, db, dz, n, w, v, side, sb, sa) {
  const za = sa === 1 ? 1 : hw, zb = sa === 1 ? hw : 1, d1 = 1 / n; for (let i = 0; i <= n; i++) {
    const o = Math.round(a0 + da * i); if (o < 0 || o >= A) continue; const u = i * d1, e0 = u - 0.34, h = w * (u < 0.34 ? 0.5 + 1.47 * u : 1 - e0 * e0 * 2.2), mid = b0 + db * i, z = (z0 + dz * i) * 0.5; let a = Math.round(mid - h), e = Math.round(mid + h); if (e < a) continue; const st = e > a ? 2 * side / (e - a) : 0; let q = v + 2.7 * (u < 0.7 ? u / 0.7 : 1) + (e > a ? side : 0); if (a < 0) { q += a * st; a = 0; } if (e >= C) e = C - 1;
    let k = a * sb + o * sa; const zo = (o >> 1) * za; for (let j = a; j <= e; j++, k += sb, q -= st) if (Z[zo + (j >> 1) * zb] <= z) P[k] = R[q <= 0 ? 0 : q >= N ? N : q | 0];
  }
}
// all the fur on one shape. o.v lighter or darker, o.flash
function harFur(B, e, o, R) {
  const Y0 = o.y0;
  const { T, A, B: U, C, K, cone, rf, rh, rs, len, r0, r1 } = e, Z = B.q.Z, hw = B.q.W, hh = B.q.H, OX = B.ox, OY = B.oy, v0 = (o.v || 0) + 4.5 * (o.flash || 0), t = o.t || 0, wd = o.wind || 0, skip = K < 0.62 ? 2 : 1, big = skip > 1 ? 1.5 : 1;
  for (let i = 0; i < T.length; i += HAR_N * skip) {
    const nz = T[i + 3] * A[2] + T[i + 4] * U[2] + T[i + 5] * C[2]; if (nz < -0.3) continue; let a, b, c; if (cone) { const r = r0 + (r1 - r0) * T[i]; a = T[i] * len; b = T[i + 1] * r; c = T[i + 2] * r; } else { a = T[i] * rf; b = T[i + 1] * rh; c = T[i + 2] * rs; }
    const x = e.x + a * A[0] + b * U[0] + c * C[0], y = e.y + a * A[1] + b * U[1] + c * C[1], z = e.z + a * A[2] + b * U[2] + c * C[2]; if (LMN_KZ * z - LMN_KY * (y - Y0) < 0.5) continue; const X = (x - OX) / 2 | 0, Y = (y - OY) / 2 | 0; if (X < 1 || Y < 1 || X >= hw - 1 || Y >= hh - 1) continue; const o1 = Y * hw + X; if (Z[o1] * 2 > z + 6 * K + 3) continue;
    const nx = T[i + 3] * A[0] + T[i + 4] * U[0] + T[i + 5] * C[0], ny = T[i + 3] * A[1] + T[i + 4] * U[1] + T[i + 5] * C[1], l = T[i + 9] * K * big, lf = 0.16 + 0.1 * T[i + 12], dx = T[i + 6] * A[0] + T[i + 7] * U[0] + T[i + 8] * C[0], dy = T[i + 6] * A[1] + T[i + 7] * U[1] + T[i + 8] * C[1], dz = T[i + 6] * A[2] + T[i + 7] * U[2] + T[i + 8] * C[2];
    const w = wd * Math.sin(t * 1.7 + x * 0.021 + y * 0.012) * (0.6 + 0.4 * T[i + 12]) * K; harLock(B, x, y, z, x + dx * l + nx * l * lf + w, y + dy * l + ny * l * lf, z + dz * l + nz * l * lf, T[i + 10] * K * big, harLit(nx, ny, nz) + 1.7 * T[i + 11] - 0.095 * B.a[o1] + v0, R);
  }
}
// what's under the fur: dark. And how deep in a fold each place is
const harDeep = (Z, n, i, j, w, h, d, z) => { let s = 0, e = i >= d ? Z[n - d] - z : 0; if (e > 1.5) s += e < 8 ? e : 8; e = i + d < w ? Z[n + d] - z : 0; if (e > 1.5) s += e < 8 ? e : 8; e = j >= d ? Z[n - d * w] - z : 0; if (e > 1.5) s += e < 8 ? e : 8; e = j + d < h ? Z[n + d * w] - z : 0; if (e > 1.5) s += e < 8 ? e : 8; return s; };
function harUnder(B, o) {
  const { P, W, a: O } = B, q = B.q, { Z, I } = q, w = q.W, h = q.H, R = harKit().fur, [x0, y0, x1, y1] = q.b; if (x1 <= x0) return; B.b = [Math.min(B.b[0], x0 * 2), Math.min(B.b[1], y0 * 2), Math.max(B.b[2], x1 * 2), Math.max(B.b[3], y1 * 2)]; const v0 = (o.v || 0) + 4.5 * (o.flash || 0);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
    const n = j * w + i; if (!I[n]) continue; const z = Z[n], oc = harDeep(Z, n, i, j, w, h, 4, z) + 0.6 * harDeep(Z, n, i, j, w, h, 8, z); O[n] = oc;
    const gx = I[n - 1] && I[n + 1] ? (Z[n + 1] - Z[n - 1]) / 2 : 0, gy = I[n - w] && I[n + w] ? (Z[n + w] - Z[n - w]) / 2 : 0, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), v = harLit(-gx * l, -gy * l, l) * 0.62 - 1.3 - 0.095 * oc + v0, c = R[v <= 0 ? 0 : v >= 9 ? 9 : v | 0], m = j * 2 * W + i * 2; P[m] = P[m + 1] = P[m + W] = P[m + W + 1] = c;
  }
}
// a flat piece with corners L ([x, y, z]…), one color, where nothing's in front of it
function harPoly(B, L, c, near = 6) {
  const { P, W, H } = B, Z = B.q.Z, hw = B.q.W; let y0 = 1e9, y1 = -1e9, mz = 0; for (const p of L) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); mz += p[2] / L.length; } y0 = Math.max(0, Math.ceil(y0 - B.oy - 0.5)); y1 = Math.min(H - 1, Math.floor(y1 - B.oy + 0.5)); const b = B.b;
  for (let y = y0; y <= y1; y++) { let l = 1e9, r = -1e9; const yy = y + B.oy + 0.5; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; if ((p[1] <= yy) !== (q[1] <= yy)) { const x = p[0] + (q[0] - p[0]) * (yy - p[1]) / (q[1] - p[1]); if (x < l) l = x; if (x > r) r = x; } } if (r < l) continue; const a = Math.max(0, Math.round(l - B.ox)), e = Math.min(W - 1, Math.round(r - B.ox) - 1); for (let x = a; x <= e; x++) { if (Z[(y >> 1) * hw + (x >> 1)] * 2 > mz + near) continue; P[y * W + x] = c; } if (e >= a) { if (a < b[0]) b[0] = a; if (e + 1 > b[2]) b[2] = e + 1; if (y < b[1]) b[1] = y; if (y + 1 > b[3]) b[3] = y + 1; } }
}
function harLine(B, x0, y0, z0, x1, y1, z1, c, near = 6) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const u = i / n; harDot(B, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u, c, near); } }
function harDot(B, x, y, z, c, near = 6) { x = Math.floor(x - B.ox); y = Math.floor(y - B.oy); if (x < 0 || y < 0 || x >= B.W || y >= B.H || B.q.Z[(y >> 1) * B.q.W + (x >> 1)] * 2 > z + near) return; B.P[y * B.W + x] = c; const b = B.b; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1; }
// ---------------------------------------------------------------- one ear. dir: which way it goes at its root, out: which way it opens, len and wide in px, hang: how far its end hangs over, k 0..1 how much of the moon comes through it
const harBite = (u, w, at, r, deep) => { const e = Math.abs(u - at) / r; return e < 1 && Math.abs(w) > 1 - deep * (1 - e * e); };
function harEar(B, y0, p, dir, out, len, wide, hang, sd, o) {
  const K = harKit(), n = Math.ceil(len * 1.25), F = lmnN(dir), d0 = out[0] * F[0] + out[1] * F[1] + out[2] * F[2], N0 = lmnN([out[0] - F[0] * d0, out[1] - F[1] * d0, out[2] - F[2] * d0]), v0 = (o.v || 0) + 4.5 * (o.flash || 0), glow = o.glow || 0, st = len / n, Z = B.q.Z, hw2 = B.q.W, OX = B.ox, OY = B.oy, W = B.W, H = B.H, P = B.P, b = B.b;
  let q0 = p[0], q1 = p[1], q2 = p[2], D0 = F[0], D1 = F[1], D2 = F[2], N1 = N0[0], N2 = N0[1], N3 = N0[2];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = hang * 1.9 * u * u / n * 3, c = Math.cos(a), s = Math.sin(a), e0 = D0 * c + N1 * s, e1 = D1 * c + N2 * s, e2 = D2 * c + N3 * s; N1 = N1 * c - D0 * s; N2 = N2 * c - D1 * s; N3 = N3 * c - D2 * s; D0 = e0; D1 = e1; D2 = e2; const X0 = D1 * N3 - D2 * N2, X1 = D2 * N1 - D0 * N3, X2 = D0 * N2 - D1 * N1;
    const hw = wide * (u < 0.38 ? 0.42 + 0.58 * Math.sin(u / 0.38 * Math.PI / 2) : Math.pow(1 - (u - 0.38) / 0.62, 0.62)), m = Math.max(2, Math.ceil(hw * 1.5)), tip = u > 0.77 + 0.03 * Math.sin(u * 60);
    for (let j = -m; j <= m; j++) {
      const w = j / m; if (sd * w > 0 && (harBite(u, w, 0.56, 0.035, 0.5) || harBite(u, w, 0.7, 0.022, 0.34))) continue; const cup = 0.42 * hw * (1 - w * w), px = q0 + X0 * w * hw - N1 * cup, py = q1 + X1 * w * hw - N2 * cup, pz = q2 + X2 * w * hw - N3 * cup, x = Math.floor(px - OX), y = Math.floor(y0 - py * LMN_KY + pz * LMN_KZ - OY); if (x < 0 || y < 0 || x >= W || y >= H || Z[(y >> 1) * hw2 + (x >> 1)] * 2 > py * LMN_KZ + pz * LMN_KY + 8) continue;
      // which side of it we see: the inside (it opens toward N) or the back of it
      const n0 = N1 + X0 * w * 0.9, n1 = N2 + X1 * w * 0.9, n2 = N3 + X2 * w * 0.9, see = n2 * LMN_KY + n1 * LMN_KZ > 0, edge = Math.abs(w) > 0.86; let col;
      if (tip) { const v = 2.2 + (edge && w * X0 < 0 ? 4 : 0) + 1.6 * (hash2(j, i >> 2, 73) - 0.5) - (see ? 1 : 0) + v0; col = K.tip[v <= 0 ? 0 : v >= 9 ? 9 : v | 0]; }
      else if (see && !edge) { const vein = Math.abs(((w * 2.2 + 0.5 * Math.sin(u * 9 + w)) % 1 + 1) % 1 - 0.5) < 0.09 ? -1.3 : 0, v = 1.7 + 3.6 * glow + 1.2 * (1 - Math.abs(w)) + vein - 1.8 * Math.max(0, 0.16 - u) * 6 + 0.7 * (hash2(j, i >> 1, 74) - 0.5) + v0 * 0.7; col = K.ear[v <= 0 ? 0 : v >= 7 ? 7 : v | 0]; }
      else { const v = (edge ? 6.4 + (w * X0 - N1 * 0.3 < 0 ? 2.4 : -2.6) : harLit(-n0, (n1 * LMN_KY - n2 * LMN_KZ), 0.6)) + 2.2 * (hash2(j, i >> 3, 75) - 0.5) + v0; col = K.fur[v <= 0 ? 0 : v >= 9 ? 9 : v | 0]; }
      P[y * W + x] = col; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x >= b[2]) b[2] = x + 1; if (y >= b[3]) b[3] = y + 1;
    }
    q0 += D0 * st; q1 += D1 * st; q2 += D2 * st;
  }
}
// ---------------------------------------------------------------- the whole of it
const HAR_BACK = (u, v, w) => [-1, -0.34 - 0.3 * v, 0.12 * w], HAR_DOWN = (u, v, w) => [-0.5, -1, 0.1 * w];
function harShapes(S, R, br) {
  const { k, C, H, S: Mi, M, Mc, Mp, Mn, Mh, hd, leg, P } = R, E = (...a) => harEgg(S, ...a), G = (...a) => harCone(S, ...a);
  // ---- its tail, and its feet: what's under something else comes first
  E('tail', H, Mp, -66, 14 + 16 * P.tl, 0, 19, 17, 14, 4, { len: 15, w: 2.2, more: 1.3, lay: (u, v) => [-1, 0.5 + 0.3 * v, 0] });
  for (const n of 'dcba') {
    const l = leg[n], g = l.s > 0 ? 'n' : 'f', D = l.D, up = lmnN([0.001, 1, 0.001]), sd = lmnN([D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]]), Mw = { F: D, L: sd, U: [sd[1] * D[2] - sd[2] * D[1], sd[2] * D[0] - sd[0] * D[2], sd[0] * D[1] - sd[1] * D[0]] }; l.Mw = Mw;
    if (l.front) {
      for (const q of [-1, 0, 1]) E('ftoe' + q, l.F, Mw, -4 - Math.abs(q) * 3, 7, q * 6, 11, 7, 5, 1, { id: 'ftoe', len: 7, w: 1.7, lay: () => [1, -0.3, 0] }); E('fpaw', l.F, Mw, -14, 8, 0, 13, 8.5, 10, 4, { len: 8, w: 1.8, lay: () => [1, -0.2, 0] });
      G('fore', l.E, l.W, 14, 9.5, 5, l.Mb.F, { len: 10, w: 1.9, dir: 1 }); G('farm', l.S, l.E, 23, 14, 8, l.Mb.F, { len: 12, w: 2.1, dir: 1 });
    } else {
      for (const q of [-1.5, -0.5, 0.5, 1.5]) E('htoe' + q, l.F, Mw, -5 - Math.abs(q) * 3, 8, q * 6.4, 14, 8, 5, 1, { id: 'htoe', len: 9, w: 1.9, lay: () => [1, -0.3, 0] }); G('foot', l.W, lmnP(l.F, Mw, -16 * k, 8 * k, 0), 11, 13, 5, Mw.U, { len: 11, w: 2, dir: 1 });
      G('shank', l.E, l.W, 17, 10, 7, l.Mb.F, { len: 14, w: 2.2, dir: 1, knee: 1.5 }); G('thigh', [0, 1, 2].map(i => lerp(l.S[i], l.E[i], 0.42)), l.E, 27, 20, 16, l.Mb.F, { len: 17, w: 2.5, dir: 1 }); E('knee' + l.s, l.E, l.Mb, -5, 0, -2 * l.s, 25, 23, 18, 15, { id: 'knee', len: 21, w: 2.7, more: 1.2, dim: 1.5, lay: (u, v, w) => [-1, -0.12, 0.05 * w] });
    }
  }
  // ---- the trunk, from its rump to its chest
  E('rump', H, Mp, -32, -8, 0, 32, 42, 38, 20, { len: 19, w: 2.7, lay: HAR_DOWN }); E('hips', H, Mp, -4, 0, 0, 50, 56, 46, 26, { len: 19, w: 2.8, lay: HAR_BACK });
  for (const n of 'dc') { const l = leg[n]; E('haunch' + l.s, l.S, l.Mb, -2, 2, 6 * l.s, 50, 48, 26, 14, { id: 'haunch', len: 18, w: 2.7, lay: (u, v, w) => [-0.75, -0.8, 0.1 * w] }); }
  E('loin', H, Mp, 42, 4, 0, 60, 52 + br * 2, 43, 30, { len: 20, w: 2.8, lay: HAR_BACK }); E('belly', Mi, M, 4, -3, 0, 80, 48 + br * 4, 43 + br * 3, 30, { len: 19, w: 2.7, lay: HAR_BACK });
  for (const n of 'ba') { const l = leg[n]; E('blade' + l.s, l.S, l.Mb, -6, 12, 1 * l.s, 26, 34, 13, 10, { id: 'blade', len: 14, w: 2.3, lay: HAR_DOWN }); }
  E('chest', C, Mc, -14, -4, 0, 56, 48 + br * 3, 41 + br * 2, 26, { len: 18, w: 2.6, lay: HAR_BACK }); E('breast', C, Mc, 22, -14, 0, 25, 34, 30, 18, { len: 20, w: 2.6, more: 1.2, lay: (u, v, w) => [-0.5, -1, 0.3 * w] });
  // ---- neck and head
  G('neck', lmnP(hd, Mh, -8 * k, -2 * k, 0), lmnP(C, Mc, 8 * k, 12 * k, 0), 24, 36, 16, Mn.U, { len: 17, w: 2.4, more: 1.2, dir: 1 });
  E('skull', hd, Mh, -4, 6, 0, 31, 25, 21.5, 8, { len: 10, w: 1.7, lay: (u, v, w) => [-1, 0.1, 0.1 * w] }); G('snout', lmnP(hd, Mh, 12 * k, 3 * k, 0), lmnP(hd, Mh, 43 * k, -7 * k, 0), 20.5, 14.5, 8, Mh.U, { len: 7, w: 1.4, dir: -1 });
  for (const s of [-1, 1]) { E('pad' + s, hd, Mh, 47, -11, 6 * s, 13, 10, 8.5, 3, { id: 'pad', len: 6, w: 1.3, lay: (u, v, w) => [-1, -0.35, 0.2 * w] }); E('cheek' + s, hd, Mh, 8, -11, 10.5 * s, 23, 17, 10.5, 6, { id: 'cheek', len: 9, w: 1.6, lay: (u, v, w) => [-1, -0.25, 0.1 * w] }); E('brow' + s, hd, Mh, 12 + 2 * P.an, 17 - 3.4 * P.an, 14 * s, 15, 5.5 + 1.5 * P.an, 7, 3, { id: 'brow', len: 8, w: 1.5, lay: () => [-1, 0.2, 0] }); }
  E('chin', hd, Mh, 38, -20, 0, 14, 6.5, 8, 4, { len: 8, w: 1.5, lay: () => [-0.8, -0.8, 0] }); E('nose', hd, Mh, 57, -4.5, 0, 4, 4.5, 5, 2, null, 1);
}
function harHare(B, R, o = {}) {
  const { P, k, y0 } = R, was = B.b.slice(), S = { L: [], E: [], k, y0 }, br = P.br || 0, K = harKit();
  harClear(B); B.ox = Math.round((o.x ?? P.x + P.bx) - B.W * 0.5) & ~1; B.oy = Math.round(o.y ?? P.y - P.z * LMN_KY - B.H * 0.8) & ~1; B.q.ox = B.ox / 2; B.q.oy = B.oy / 2;
  harShapes(S, R, br);
  lmnFill(B.q, S.L); { const { Z, I, W, b } = B.q, y9 = y0 / 2 - B.q.oy; for (let j = Math.max(b[1], Math.floor(y9 - 40)); j < b[3]; j++) for (let i = b[0], n = j * W + i; i < b[2]; i++, n++) if (I[n] && LMN_KZ * Z[n] - LMN_KY * (j - y9) < -1) { I[n] = 0; Z[n] = -1e9; } } harUnder(B, o); const fo = { v: o.v, flash: o.flash, t: P.t, wind: P.wind, y0 };
  for (const e of S.E) harFur(B, e, fo, K.fur);
  harTrim(B, R, S, o); { const x0 = Math.min(was[2] > was[0] ? was[0] : 1e9, B.b[0]), a0 = Math.min(was[2] > was[0] ? was[1] : 1e9, B.b[1]), x1 = Math.max(was[2], B.b[2]), y1 = Math.max(was[3], B.b[3]); if (x1 > x0 && y1 > a0) B.g.putImageData(B.im, 0, 0, x0, a0, x1 - x0, y1 - a0); } return B;
}
// ---------------------------------------------------------------- what's finer than fur: the salt on its back, its eye, its nose, whiskers, claws, ears
const HAR_BH = [[-1.75, 6], [-1.6, 22], [-1.35, 41], [-1, 58], [-0.54, 57], [0, 48], [0.5, 46], [0.85, 45], [1.1, 40], [1.3, 28]], HAR_BS = [[-1.75, 6], [-1.6, 18], [-1.35, 38], [-1, 50], [-0.54, 47], [0, 45], [0.5, 44], [0.85, 43], [1.1, 38], [1.3, 28]];
const harTab = (T, u) => { if (u <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (u <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (u - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
// a place on its back: u along the trunk (-1 its hips, 1 its chest), a the angle from the top toward its left, h over the fur
function harOn(R, u, a, h) {
  const { P, k, O, M } = R, v = clamp(u, -1.25, 1.12), F = lmnFrame(P.th - P.be * v / 2, P.ph - P.ar * v / 2, P.ro), c = lmnP(O, M, v * HAR_TR * k, -(P.ar / 4) * HAR_TR * v * v * k, (P.be / 4) * HAR_TR * v * v * k), x = (u - v) * HAR_TR * k, q = harTab(HAR_BH, u) + h, w = harTab(HAR_BS, u) + h; return lmnP(c, F, x, (q * Math.cos(a) - (u < -1 ? 8 * Math.min(1, (-1 - u) / 0.35) : 0)) * k, w * Math.sin(a) * k);
}
// (the same place for the crust, quicker: what never changes about it is worked out once, and how its back bends is read off a list. The first three numbers are where it is just now)
const HAR_BN = 72, HAR_BT0 = new Float64Array(HAR_BN * 12), harVert = (x, y, h) => { const u = x / HAR_TR, a = y / 48, v = clamp(u, -1.25, 1.12); return [0, 0, 0, (v + 1.25) / 2.37 * (HAR_BN - 1), (u - v) * HAR_TR, Math.cos(a), Math.sin(a), harTab(HAR_BH, u) + h, harTab(HAR_BS, u) + h, u < -1 ? 8 * Math.min(1, (-1 - u) / 0.35) : 0]; };
const harBend = R => { const { P, k, O, M } = R, T = HAR_BT0; for (let i = 0; i < HAR_BN; i++) { const v = -1.25 + 2.37 * i / (HAR_BN - 1), F = lmnFrame(P.th - P.be * v / 2, P.ph - P.ar * v / 2, P.ro), c = lmnP(O, M, v * HAR_TR * k, -(P.ar / 4) * HAR_TR * v * v * k, (P.be / 4) * HAR_TR * v * v * k), j = i * 12; for (let n = 0; n < 3; n++) { T[j + n] = c[n]; T[j + 3 + n] = F.F[n]; T[j + 6 + n] = F.U[n]; T[j + 9 + n] = F.L[n]; } } };
const harPut = (V, k, y0) => { const T = HAR_BT0, i = Math.min(HAR_BN - 2, V[3] | 0), f = V[3] - i, a = i * 12, x = V[4] * k, y = (V[7] * V[5] - V[9]) * k, z = V[8] * V[6] * k, g = n => { const p = T[a + n], q = T[a + 3 + n], r = T[a + 6 + n], s = T[a + 9 + n]; return p + (T[a + 12 + n] - p) * f + (q + (T[a + 15 + n] - q) * f) * x + (r + (T[a + 18 + n] - r) * f) * y + (s + (T[a + 21 + n] - s) * f) * z; }, X = g(0), Y = g(1), Z = g(2); V[0] = X; V[1] = y0 - Y * LMN_KY + Z * LMN_KZ; V[2] = Y * LMN_KZ + Z * LMN_KY; return V; };
let HAR_PL = null; const HAR_PLATES = () => {
  if (HAR_PL) return HAR_PL; const D = 21, Q = 48, pts = [], out = []; for (let i = -2; i < 18; i++) for (let j = -6; j <= 6; j++) { const n = (i + 2) * 20 + j + 6; pts.push([(-1.68 * HAR_TR) + i * D * 0.88 + 7 * (harHash(n, 81) - 0.5), (j + (i & 1) * 0.5) * D + 8 * (harHash(n, 82) - 0.5), n]); }
  for (const p of pts) {
    if (Math.abs(p[1]) > 96 || p[0] > 1.2 * HAR_TR || p[0] < -1.7 * HAR_TR) continue; let C = [[p[0] - 40, p[1] - 40], [p[0] + 40, p[1] - 40], [p[0] + 40, p[1] + 40], [p[0] - 40, p[1] + 40]];
    for (const q of pts) { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); if (!d || d > 62) continue; const nx = dx / d, ny = dy / d, c = d / 2 - 0.9 - 0.8 * harHash(p[2] + q[2], 83), N = []; for (let i = 0; i < C.length; i++) { const a = C[i], b = C[(i + 1) % C.length], sa = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny - c, sb = (b[0] - p[0]) * nx + (b[1] - p[1]) * ny - c; if (sa <= 0) N.push(a); if ((sa < 0) !== (sb < 0)) { const t = sa / (sa - sb); N.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } C = N; if (!C.length) break; }
    if (C.length < 3) continue; const n = p[2], e = Math.abs(p[1]) / 96; out.push({ n, x: p[0], y: p[1], C, h: 2.5 + 3 * harHash(n, 84), tx: 0.24 * (harHash(n, 85) - 0.5), ty: 0.24 * (harHash(n, 86) - 0.5), v: 1.5 * (harHash(n, 87) - 0.5), go: clamp(0.62 * harHash(n, 88) + 0.55 * e * e + 0.25 * clamp((-1.2 - p[0] / HAR_TR) / 0.4, 0, 1) + 0.2 * clamp((p[0] / HAR_TR - 0.8) / 0.4, 0, 1), 0, 0.99), cr: harHash(n, 89) });
  }
  // no plate stays on when the ones round it are off: it's gone as soon as only one of them is left
  const G = out.map(p => { const N = out.filter(q => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 31).map(q => q.go).sort((a, b) => a - b); return Math.max(p.go, N[1] ?? 0.99); }); out.forEach((p, i) => { p.go = G[i]; });
  for (const p of out) { const V = (x, y, h) => harVert(x, y, h + (x - p.x) * p.tx + (y - p.y) * p.ty); p.m = V(p.x, p.y, p.h); p.top = p.C.map(c => V(c[0], c[1], p.h)); p.bot = p.C.map(c => V(c[0], c[1], p.h - 6)); p.dots = []; for (let i = 0; i < 7; i++) { const a = harHash(p.n * 9 + i, 101) * HAR_TAU, r = harHash(p.n * 9 + i, 102) * 8; p.dots.push(V(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, p.h)); } } return HAR_PL = out;
};
function harSalt(B, R, o) {
  const { P, y0, k } = R, T = harKit().salt, L = []; harBend(R); for (const p of HAR_PLATES()) { if (p.go >= P.salt * 0.93) continue; harPut(p.m, k, y0); L.push(p); } L.sort((a, b) => a.m[2] - b.m[2]);
  for (const p of L) {
    const { m, top, bot } = p, n = top.length; for (const V of top) harPut(V, k, y0); let nx = 0, ny = 0, nz = 0; for (let i = 0; i < n; i++) { const a = top[i], b = top[(i + 1) % n]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); } const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; if (Math.abs(p.y) > 48) continue; }
    const v = harLit(nx, ny, nz) * 0.78 - 0.55 + p.v + (o.v || 0) + 4 * (o.flash || 0), cl = q => T[q <= 0 ? 0 : q >= 7 ? 7 : q | 0]; for (const V of bot) harPut(V, k, y0); for (let j = 0; j < n; j++) { const a = top[j], b = top[(j + 1) % n], c = bot[(j + 1) % n], d = bot[j]; harPoly(B, [a, b, c, d], cl(v - 3.6 + ((b[1] - a[1]) * -0.5 > 0 ? 0.8 : 0)), 9); }
    harPoly(B, top, cl(v), 11); // one crack across it, and grains
    if (p.cr > 0.45) { const a = top[(p.n) % n], b = top[(p.n + 2) % n], c = [(a[0] + b[0]) / 2 + 3 * (p.cr - 0.7), (a[1] + b[1]) / 2 + 2, (a[2] + b[2]) / 2]; harLine(B, a[0], a[1], a[2], c[0], c[1], c[2], cl(v - 1.6), 12); if (p.cr > 0.75) harLine(B, c[0], c[1], c[2], b[0], b[1], b[2], cl(v - 1.6), 12); }
    for (let i = 0; i < 7; i++) { const e = harPut(p.dots[i], k, y0); harDot(B, e[0], e[1], e[2], cl(v + (i & 1 ? 1.4 : -1.2)), 12); }
    for (let j = 0; j < n; j++) { const a = top[j], b = top[(j + 1) % n], cx = (a[0] + b[0]) / 2 - m[0], cy = (a[1] + b[1]) / 2 - m[1]; if (cx * -0.55 + cy * -0.8 > 1.2) harLine(B, a[0], a[1], a[2], b[0], b[1], b[2], cl(v + 2.4), 12); }
  }
}
function harTrim(B, R, S, o) {
  const { P, k, y0, Mh, hd, leg } = R, K = harKit(), v0 = (o.v || 0) + 4.5 * (o.flash || 0), a0 = lmnXY(hd, y0), [aF, aU, aL] = [Mh.F, Mh.U, Mh.L].map(harAx), e9 = { x: 0, y: 0, z: 0 }, at = (f, h, s) => ({ x: a0.x + (aF[0] * f + aU[0] * h + aL[0] * s) * k, y: a0.y + (aF[1] * f + aU[1] * h + aL[1] * s) * k, z: a0.z + (aF[2] * f + aU[2] * h + aL[2] * s) * k }), eAt = (f, h, s) => { e9.x = a0.x + (aF[0] * f + aU[0] * h + aL[0] * s) * k; e9.y = a0.y + (aF[1] * f + aU[1] * h + aL[1] * s) * k; e9.z = a0.z + (aF[2] * f + aU[2] * h + aL[2] * s) * k; return e9; }, cl = (T, q) => T[q <= 0 ? 0 : q >= T.length - 1 ? T.length - 1 : q | 0];
  // claws
  for (const n of 'dcba') { const l = leg[n]; for (const q of l.front ? [-1, 0, 1] : [-1.5, -0.5, 0.5, 1.5]) { const a = lmnXY(lmnP(l.F, l.Mw, (6 - Math.abs(q) * 3) * k, 6 * k, q * 6.2 * k), y0), b = lmnXY(lmnP(l.F, l.Mw, (15 - Math.abs(q) * 3) * k, 1 * k, q * 6.6 * k), y0); harLock(B, a.x, a.y, a.z + 2, b.x, b.y, b.z + 2, 1.7 * k, 3.2, K.claw, 5); } }
  // the salt
  if (P.salt > 0.01) harSalt(B, R, o);
  // its ears: the further one first
  const E = [['ea', 1], ['eb', -1]].map(([c, s]) => {
    const r = P[c], sp = P[c + 's'] || 0, p = lmnP(hd, Mh, -15 * k, 23 * k, 8.5 * s * k), z0 = [0, 0, 0], q = harOn(R, 0.12, 0.5 * s, 15), lie = lmnN([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), up = lmnN(lmnP(z0, Mh, 0.16, 1, (0.2 + sp) * s)), eW = c === 'eb' ? P.eW || 0 : 0, d = clamp(lie[0] * up[0] + lie[1] * up[1] + lie[2] * up[2], -0.98, 0.98), w = Math.acos(d), sn = Math.sin(w), A = Math.sin((1 - r) * w) / sn, Q = Math.sin(r * w) / sn;
    let dir = lmnN([lie[0] * A + up[0] * Q, lie[1] * A + up[1] * Q, lie[2] * A + up[2] * Q]); if (eW > 0) { const g = lmnN([P.eX - p[0], P.eH - p[1], (P.eY - y0) / LMN_KZ - p[2]]); dir = lmnN(lmnMx(dir, g, eW)); } const o1 = lmnP(z0, R.Mc, 0, 0.75, 0.9 * s), o2 = lmnP(z0, Mh, 0.75, 0, 0.7 * s), e = clamp(r, 0, 1), o3 = [lerp(o1[0], o2[0], e), lerp(o1[1], o2[1], e), lerp(o1[2], o2[2], e)]; return { p, dir, out: eW > 0 ? lmnMx(o3, [-0.2, 0.7, 0.7], eW) : o3, s, hang: (P[c + 'c'] || 0) - 0.16 * (1 - e) * (1 - eW), z: lmnXY(p, y0).z };
  }).sort((a, b) => a.z - b.z); for (const e of E) if (o.ear && e.s < 0) R.far = e; else harEar(B, y0, e.p, e.dir, e.out, 146 * k, 16.5 * k, e.hang, e.s, { v: o.v, flash: o.flash, glow: o.glow ?? 0.5 });
  // its nose, and the split under it
  for (const s of [-1, 1]) { const a = at(61.5, -4.6, 0), b = at(59.4, -1.4, 4.4 * s), c = at(60.4, -7, 1.6 * s), d = at(58.6, -4, 5 * s); harPoly(B, [[a.x, a.y, a.z + 3], [b.x, b.y, b.z + 3], [d.x, d.y, d.z + 3], [c.x, c.y, c.z + 3]], cl(K.nose, 1.4 + (s < 0 ? 1 : 0) + v0), 9); } { const a = at(60, -0.8, 3), b = at(60, -0.8, -3); harLine(B, a.x, a.y - 1, a.z + 4, b.x, b.y - 1, b.z + 4, cl(K.nose, 3.4 + v0), 9); }
  { let p = at(61, -7, 0); for (const [f, h] of [[60.6, -11], [58.6, -15], [55, -18]]) { const q = at(f, h, 0); harLine(B, p.x, p.y, p.z + 3, q.x, q.y, q.z + 3, cl(K.fur, 0.5 + v0), 9); p = q; } }
  // whiskers
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { let p = at(50 - i * 2.2, -10 + (i % 3) * 3, 13 * s); for (let j = 1; j <= 9; j++) { const u = j / 9, q = at(50 - i * 2.2 - 6 * u - 14 * u * u, -10 + (i % 3) * 3 + (3 - i) * 3.4 * u - 9 * u * u, (13 + 40 * u) * s); harLine(B, p.x, p.y, p.z + 4, q.x, q.y, q.z + 4, cl(K.fur, (s > 0 ? 8 : 5) - 3 * u + v0), 8); p = q; } }
  // its eyes: a door that's shut, or a fire behind it
  for (const s of [-1, 1]) {
    const Nx = lmnP([0, 0, 0], Mh, 0.22, 0.1, s), nz = harAx(lmnN(Nx))[2]; if (nz < 0.08) continue; const rx = 9.4, ry = 8.2, op = clamp(P.ey, 0, 1), an = P.an || 0, st = 0.45 / k; let lx = null;
    for (let b = -ry - 2.4; b <= ry + 2.4; b += st) for (let a = -rx - 2.6; a <= rx + 2.6; a += st) {
      const d = Math.hypot(a / rx, b / ry); if (d > 1.24) continue; if (op < 0.12) { const l0 = -0.56 + 0.62 * (a / rx) * (a / rx), y = b / ry; if (d > 1.02 || y < l0 - 0.1) continue; const q = eAt(15 + a, 8.5 + b, (20.8 - 0.02 * (a * a + b * b) - 0.1 * a) * s), ln = y < l0 + 0.2; if (!ln && d > 0.7 + 0.32 * hash2(Math.floor(a), Math.floor(b), 78)) continue; harDot(B, q.x, q.y, q.z + 3, ln ? cl(K.nose, 0) : cl(K.fur, 4.6 + 2.1 * y - 0.7 * (a / rx) + 1.5 * (hash2(Math.floor((b * 1.3 - a * 0.35) * 1.1), Math.floor(a / 4 + b * 0.3), 77) - 0.5) + v0), 10); continue; } const q = eAt(15 + a, 8.5 + b, (20.5 - 0.02 * (a * a + b * b) - 0.1 * a) * s), lid = lerp(-0.62, 0.98, op) - op * an * (0.32 + 0.4 * a / rx) + 0.45 * (a / rx) * (a / rx) * (1 - op), low = lerp(-0.62 + 0.45 * (a / rx) * (a / rx), -0.98, op); let c;
      if (d > 1) { if (op < 0.12) continue; c = cl(K.fur, (b > 0 && a < 4 ? 1.4 : 0.4) + v0); if (d > 1.14 && b < 0) c = cl(K.fur, 6.4 + v0); } else if (b / ry > lid) { c = cl(K.fur, 5.6 + 1.6 * (b / ry) - 0.8 * (a / rx) + 1.5 * Math.sin(a * 1.9 + b * 0.8) * (0.3 + 0.7 * (1 - op)) + v0); if (b / ry < lid + 0.24) c = cl(K.nose, 0); } else if (b / ry < low) { if (op < 0.12) continue; c = cl(K.nose, 0); }
      else { const e = Math.hypot((a - 0.6) / rx, (b - 0.4) / ry); c = e < 0.36 ? cl(K.nose, 0) : cl(K.eye, 5.4 - 5.2 * (e - 0.36) - (b / ry > lid - 0.3 ? 1.6 : 0) + 1.2 * (b < -2 ? 1 : 0) + 1.2 * Math.sin(Math.atan2(b, a) * 11) * 0.5); if (a > -5 && a < -2.2 && b > 1.4 && b < 4.2) c = cl(K.eye, 6); }
      harDot(B, q.x, q.y, q.z + 3, c, 10);
    }
    void lx;
  }
}
// ================================================================ in a fight
//   HAR_KEYS[id](hr, v, a)   what its body does in that attack: { K keys (arPose), live(P, s, S, t), in, end }. Where: ar-hare-fx.js and ar-hare-up.js. Times are seconds into the attack
//   HAR_SCENE(v, t)          its arrival and its fall: { id, s }, or null
//   harNow(v, t)             everything about it at t, worked out once a picture: { P numbers, R bones, id, s, k (0 asleep, 1 up), at (where a blow lands on it), ear }
const HAR_KEYS = {}; let HAR_SCENE = () => null;
const harV = () => { const F = typeof View !== 'undefined' && View.F, u = F && harOf(F); return u ? View.of(u) : null; }, harMine = v => { const F = View.F, a = F && F.act; return a && a.actor === v.u && a.sf && a.sf.hr ? a : null; };
const harHurt = (v, t, d) => { const F = View.F; return v.hit && (!(F.act && F.act.actor === v.u) || (F.act.done && v.hit.t0 > F.act.lastL)) ? clamp(1 - (t - v.hit.t0) / d, 0, 1) : 0; }, harDaze = (v, t) => (v.dazeT != null && t >= v.dazeT ? smooth(clamp((t - v.dazeT) / 0.4, 0, 1)) : v.rise ? 1 - smooth(clamp((t - v.rise.t0) / 0.45, 0, 1)) : 0);
// how far it's got getting up (1) or lying down again (0)
const HAR_RISE = 1.25, HAR_SINK = 1.15, harUpK = (v, t) => { const a = v.hrUpT, b = v.hrDnT; if (a == null && b == null) return v.u.hrWake ? 1 : 0; return b == null || (a != null && a > b) ? clamp((t - a) / HAR_RISE, 0, 1) : 1 - clamp((t - b) / HAR_SINK, 0, 1); };
const harEarAt = u => { const n = u.hrWake || u.hrSoon ? 9 : u.hrN || 0, m = harMax(u); return n >= m ? 1 : n / m * (m > 2 ? 1 : 1.1); };
// (its front half is up before its back half)
const HAR_REAR = new Set(['hh', 'ar', 'x', 'y', 'bx', 'by', 'be', 'th', 'tl'].concat(['C', 'D'].flatMap(n => 'fshuxyzwXYHW'.split('').map(c => n + c))));
function harRestP(t, w) {
  const v = w.v, S = v.hrS, k = S.k, k1 = smooth(clamp(k / 0.72, 0, 1)), k2 = smooth(clamp((k - 0.2) / 0.8, 0, 1)), P = {}, q = 1 - k1; for (const c in HAR_ALL) P[c] = lerp(HAR_LIE[c], HAR_ON[c], HAR_REAR.has(c) ? k2 : k1); if (k > 0 && k < 1) { const b = Math.sin(Math.PI * k); P.ph += 0.2 * b; P.np += 0.12 * b; }
  const b = 0.5 - 0.5 * Math.cos(S.bre); P.br = b * lerp(1.25, 0.9, k1) - 0.1; P.hh += lerp(2.6, 1.3, k1) * b; P.hp += lerp(-0.035, 0.02, k1) * b; P.np += lerp(0.02, 0.025, k1) * b; P.ea = S.ear; P.salt = S.salt; P.wind = 0.8;
  if (q > 0.5) { const e = t % 6.1; P.eb += 0.07 * bump(e, 1.2, 0.18) + 0.05 * bump(e, 1.5, 0.16); const f = t % 7.7; P.Ch += 5 * bump(f, 3.1, 0.12) + 4 * bump(f, 3.42, 0.12); }          // (an ear and a foot that twitch)
  if (k1 > 0.5) { const n = Math.floor(t / 2.6), m = smooth(clamp((t - n * 2.6) / 0.28, 0, 1)), at = i => 0.34 * (hash2(i, 3, 901) - 0.42), y = lerp(at(n - 1), at(n), m); P.ny += 0.4 * y; P.hy += y; P.ea += 0.09 * Math.sin(t * 1.9) - 0.12 * bump(t % 3.4, 0.6, 0.14); P.eb += 0.08 * Math.sin(t * 1.9 + 1.4) - 0.16 * bump(t % 4.3, 2.2, 0.14); if (t % 4.4 < 0.12) P.ey = 0.12; }
  const d = harDaze(v, t); if (d > 0) { P.eb = lerp(P.eb, k1 * 0.4, d); if (k1 > 0.5) { P.ea = lerp(P.ea, 0.5, d * 0.8); P.np = lerp(P.np, 0.1, d); P.hp = lerp(P.hp, -0.2, d); P.hh = lerp(P.hh, 78, d); P.ey = lerp(P.ey, 0.45, d); P.ro += 0.05 * d * Math.sin(t * 2.1); } }
  const h = harHurt(v, t, 0.32); if (h > 0) { P.x += lerp(3, 9, k1) * h * h; P.ro += lerp(0.028, 0.05, k1) * h * Math.sin((1 - h) * 9); P.br += 0.9 * h; P.np += 0.14 * h * k1; P.hp -= 0.2 * h * k1; if (k1 > 0.5) P.ey = 1; } return P;
}
const harSort = K => { if (K && K.K) K.K.sort((a, b) => a[0] - b[0]); return K; };
function harNow(v, t) {
  const S = v.hrS || (v.hrS = { w: { v, u: null }, t: null }); if (S.F !== View.F) Object.assign(S, { F: View.F, t: null, bre: 0, ear: 0, ev: 0, salt: null, fall: [], lp: null }); if (S.t === t && S.P) return S; const u = v.u;
  let dt = S.t == null ? 1 : t - S.t; const cut = dt < -1e-6 || dt > 0.3; if (cut) { dt = 0; S.w.arS = null; S.lp = null; } S.t = t; S.dt = dt; S.k = harUpK(v, t); S.bre += dt * lerp(1.42, 2.7, S.k);
  // its ear goes to where the noise says, a little too far, and back
  { const g = S.k > 0.4 && (v.hrDnT == null || (v.hrUpT ?? -1) >= v.hrDnT) ? 1 : harEarAt(u); if (cut) { S.ear = g; S.ev = 0; } else for (let i = 0; i < 4; i++) { const h = dt / 4; S.ev += ((g - S.ear) * 190 - S.ev * 17) * h; S.ear += S.ev * h; } }
  { const g = (u.arBig ? 0.4 : u.arHalf ? 0.52 : 1 - 0.3 * clamp((1 - u.hp / u.hpMax) * 2, 0, 1)); S.salt = S.salt == null || cut ? g : S.salt + (g - S.salt) * Math.min(1, dt * 1.6); }
  let a = harMine(v), sc = HAR_SCENE(v, t), K = null, id = null, s = 0; if (sc && sc.id === 'fall') a = null; else if (a) sc = null;
  if (a) { const hr = a.sf.hr; id = hr.id; if (hr.T.length && hr.who.length <= a.blows.length && hr.who.some((q, i) => a.blows[i].tgt && a.blows[i].tgt !== q)) { hr.who = hr.who.map((q, i) => a.blows[i].tgt || q); hr.K = undefined; if (S.w.arS) S.w.arS.src = null; } if (hr.K === undefined) hr.K = harSort(HAR_KEYS[id] ? HAR_KEYS[id](hr, v, a) : null); K = hr.K; s = arS(v, a, t); }
  else if (sc) { id = sc.id; s = sc.s; if (!S.scK || S.scI !== id) { S.scK = harSort(HAR_KEYS[id] ? HAR_KEYS[id](null, v, null) : null); S.scI = id; } K = S.scK; }
  S.id = id; S.s = s; S.K = K; S.hr = a ? a.sf.hr : null; S.a = a; S.eRow = S.spot = null; const P = S.P = arPose(S.w, t, harRestP, K && K.K, { in: K && K.in != null ? K.in : 0.22, out: K && K.end != null ? K.end : 0.5, key: id || 'rest', s }); P.t = t; if (K && K.live) K.live(P, s, S, t);
  const R = S.R = harBones(P), kk = P.sc, c = lmnXY(lmnP(R.C, R.Mc, 20 * kk, -8 * kk, 34 * kk), P.y); S.at = [clamp(c.x, 150, 560), clamp(c.y, 120, 318)]; const h = lmnXY(R.hd, P.y); S.head = [h.x, h.y]; const n = lmnXY(lmnP(R.hd, R.Mh, 60 * kk, -4 * kk, 0), P.y); S.nose = [n.x, n.y]; if (typeof harEach === 'function') harEach(v, S, t); return S;
}
// painting it is most of the work in a picture, so while it only lies there breathing it's painted about 18 times a second, and 30 times otherwise. In between, a body in the air is slid along to where it is
function harPaint(v, S, t) {
  if (S.pt === t) return; S.pt = t; const { P, R } = S, fl = harHurt(v, t, 0.14), calm = S.B && !S.id && (S.k <= 0 || S.k >= 1) && !(harHurt(v, t, 0.4) > 0) && Math.abs(S.ev) < 0.15 && t - (v.hrEarT ?? -9) > 0.6, ear = S.eRow != null; if (S.lp != null && S.B && t > S.lp && t - S.lp < (calm && S.k <= 0 ? 0.053 : 0.03) && S.lpE === ear) return; S.lp = t; S.lpE = ear; S.lpX = P.x + P.bx; S.lpZ = P.y - P.z * LMN_KY;
  const B = S.B || (S.B = harBuf(680, 460)); harHare(B, R, { v: -4.4 * P.dim, flash: 0.5 * fl, glow: 0.5 + 0.4 * clamp((P.ea - 0.4) / 0.4, 0, 1), ear });
  // (its other ear by itself, when it lies among the three of them)
  if (S.eRow != null && R.far) { const E = S.E2 || (S.E2 = harBuf(360, 330)), was = E.b.slice(), e = R.far; harClear(E); E.ox = Math.round(e.p[0] - 250) & ~1; E.oy = Math.round(P.y - e.p[1] * LMN_KY + e.p[2] * LMN_KZ - 200) & ~1; E.q.ox = E.ox / 2; E.q.oy = E.oy / 2; harEar(E, P.y, e.p, e.dir, e.out, 146 * P.sc, 16.5 * P.sc, e.hang, e.s, { v: -4.4 * P.dim, flash: 0.5 * fl, glow: 0.5 }); const x0 = Math.min(was[2] > was[0] ? was[0] : 1e9, E.b[0]), y0 = Math.min(was[2] > was[0] ? was[1] : 1e9, E.b[1]), x1 = Math.max(was[2], E.b[2]), y1 = Math.max(was[3], E.b[3]); if (x1 > x0 && y1 > y0) E.g.putImageData(E.im, 0, 0, x0, y0, x1 - x0, y1 - y0); }
}
function harShow(q, B, dx = 0, dy = 0) { const [x0, y0, x1, y1] = B.b, w = x1 - x0, h = y1 - y0; if (w > 0 && h > 0) q.drawImage(B.c, x0, y0, w, h, B.ox + x0 + dx, B.oy + y0 + dy, w, h); }
// its shadow on the salt: away from the moon, toward us
function harShade(q, S) {
  const { P, R } = S, row = [], up = Math.max(0, P.z), k = P.sc / (1 + up * 0.006); if (P.gone > 0.5) return; const el = (x, y, rx, ry) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const e = 1 - (j * j) / (ry * ry); if (e <= 0) continue; const w = rx * Math.sqrt(e), Y = Math.round(y + j); if (Y > SAL_HZ + 2) (row[Y] || (row[Y] = [])).push([x - w, x + w]); } }, g = (p, rx, ry) => el(p[0], P.y + p[2] * LMN_KZ + 6, rx * k, ry * k), lo = clamp((110 - P.hh) / 60, 0, 1);
  for (let i = 0; i <= 7; i++) g(lmnMx(R.C, R.H, i / 7 * 1.15), 44 + 8 * lo, 13 + 6 * lo); g(R.hd, 26 + 6 * lo, 8 + 2 * lo); for (const n of 'abcd') { const l = R.leg[n]; if (l.F[1] - up < 16) g(l.F, 20, 5.5); }
  q.fillStyle = `rgba(5,8,24,${(0.55 * (1 - 0.6 * clamp(up / 400, 0, 1))).toFixed(3)})`; for (const y in row) { const L = row[y].sort((a, b) => a[0] - b[0]); let x0 = L[0][0], x1 = L[0][1]; const put = () => q.fillRect(Math.round(x0), +y, Math.max(1, Math.round(x1) - Math.round(x0)), 1); for (const [a, b] of L) { if (a > x1 + 1) { put(); x0 = a; x1 = b; } else if (b > x1) x1 = b; } put(); }
}
if (typeof AR_BARE !== 'undefined') AR_BARE.add('arsalt');
if (typeof a5Art === 'function' && typeof View !== 'undefined') {
  const P = edgPoser(Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND)), POSES = { idle: P({}), guard: P({}), hurt: P({}), daze: P({}) };
  a5Art('arHare', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 34, hitX: 60, smooth: { hold: {} }, state: v => { v.shK = 0; if (View.F) { const S = harNow(v, View.F.t), t = View.F.t, x = clamp(S.at[0] + 6, 230, 470), y = clamp(S.at[1] - 78, 128, 230), g = v.hrTg; if (!g || t < g.t || t - g.t > 0.5) v.hrTg = { x, y, t }; else { const k = 1 - Math.exp(-(t - g.t) * 14); g.x += (x - g.x) * k; g.y += (y - g.y) * k; g.t = t; } v.tag = { x: v.hrTg.x, y: v.hrTg.y, t }; } }, art: { tall: 70, wide: 150, front: 60, mass: 5, camTall: 270, planted: true, blurK: () => 0, face: { x: 50, y: 90, size: 72 }, hurt: () => ({}) } });
  if (typeof a6Need === 'function') a6Need('arHare', ['arsalt']);
  const rs0 = View.reset; View.reset = function () {
    const r = rs0.apply(this, arguments), u = this.F && harOf(this.F); if (!u) return r; const v = this.of(u);
    sfkProp(v, '!harB', () => { const S = harNow(v, View.F.t); return S.P.row || S.P.y + 2; }, (q, t) => { const S = harNow(v, t), P = S.P; if (P.gone < 0.98) { harPaint(v, S, t); const air = P.z > 4 && S.lp !== t; harShow(q, S.B, air ? Math.round(P.x + P.bx - S.lpX) : 0, air ? Math.round(P.y - P.z * LMN_KY - S.lpZ) : 0); } if (typeof harOver === 'function') harOver(q, v, S, t); });
    sfkProp(v, '!harE', () => { const S = harNow(v, View.F.t); return S.eRow ?? -1e4; }, (q, t) => { const S = harNow(v, t); if (S.eRow == null || S.P.gone > 0.98) return; harPaint(v, S, t); if (S.E2) harShow(q, S.E2); });
    sfkProp(v, '!harD', () => 317.5, q => { const p = FIELDS.arsalt.parts; if (p && View.F && Stage.field === 'arsalt') q.drawImage(p.drift, 300, 262); }); return r;
  };
  // a blow on it lands on its shoulder. Whoever strikes it stands in front of it
  const hook = () => { const h0 = View.posHook; if (h0 && h0.har) return; const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r || !v.u || v.u.kind !== 'arHare' || !this.F) return r; const S = harNow(v, t); return { x: clamp(S.at[0] + 26, 170, 560), y: clamp(S.P.y + 20, 262, 330), up: 0 }; }; if (h0) for (const k in h0) h[k] = h0[k]; h.har = true; View.posHook = h; }; hook(); const r1 = View.reset; View.reset = function () { hook(); return r1.apply(this, arguments); };
  const c0 = View.contactAt; View.contactAt = function (a) { const u = a.target; if (!u || u.kind !== 'arHare') return c0.apply(this, arguments); const S = harNow(this.of(u), this.F.t); return { x: S.at[0], y: S.at[1] }; };
  const on0 = View.on; View.on = function (e) {
    const v = e.unit && e.unit.kind === 'arHare' && this.F ? this.of(e.unit) : null; if (v && e.type === 'hrEar') { v.hrEarT = e.t; v.hrEarN = [e.was, e.n]; } if (v && e.type === 'hrWake') { const id = this.F.act && this.F.act.id; v.hrUpT = id === 'harHalf' ? e.t - 9 : e.t; } if (v && e.type === 'hrSleep') { const id = this.F.act && this.F.act.id; v.hrDnT = id === 'harMoon' ? e.t - 9 : e.t; } if (v && typeof harHear === 'function') harHear(v, e); return on0.apply(this, arguments);
  };
  FIELD_ANIM.arsalt = { back(q) { const v = harV(); if (!v) return; const S = harNow(v, View.F.t); if (typeof harGround === 'function') harGround(q, v, S, View.F.t); harShade(q, S); } };
}
