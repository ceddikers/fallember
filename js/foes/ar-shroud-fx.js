'use strict';
// THE SHROUDED MAN, AND THE NIGHT: what his moves look like, and THE NIGHT itself.
//   nigGiant(q, o)     the giant: a hole in the shape of him, and in it a clear night that isn't the one over your heads
//       o.g how it holds itself (NGP, ngMix) · o.sky the painted night { w, h, a, b, c } (js/fields-arena-night.js) · o.low the first row of the ground in each column (it stands behind it) · o.T a clock · o.a how much of it is there (0 .. 1) · o.eye
//       o.n, o.max lights lit on its sword, and how many there's room for · o.pre how many more the move being picked would light, o.blink whether they're on right now · o.key the same picture as last time if this is the same
// ---------------------------------------------------------------- the shape of it, filled in by hand: a number for every pixel, saying which part of him is in front there
const NGW = AW + 16, NGH = AH + 16, NGM = { id: new Uint8Array(NGW * NGH), im: null, P: null, c: null, x0: 0, x1: 0, y0: 0, y1: 0, key: '', pts: null };
function ngFill(L, id, W = NGW, H = NGH, I = NGM.id) {          // L: [x, y, x, y ..] in stage px
  let y0 = 1e9, y1 = -1e9; const n = L.length; for (let i = 0; i < n; i += 2) { const y = L[i + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; } y0 = Math.max(0, Math.ceil(y0 + 7.5)); y1 = Math.min(H - 1, Math.floor(y1 + 7.5)); if (y0 < NGM.y0) NGM.y0 = y0; if (y1 > NGM.y1) NGM.y1 = y1;
  const X = ngFill.X || (ngFill.X = new Float64Array(64)); for (let y = y0; y <= y1; y++) { let m = 0; const Y = y - 7.5; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const a = L[i + 1], b = L[j + 1]; if ((a > Y) !== (b > Y) && m < 63) X[m++] = L[i] + (L[j] - L[i]) * (Y - a) / (b - a); } if (m > 1) { for (let i = 1; i < m; i++) { const v = X[i]; let k = i - 1; while (k >= 0 && X[k] > v) { X[k + 1] = X[k]; k--; } X[k + 1] = v; } }
    for (let i = 0; i + 1 < m; i += 2) { const a = Math.max(0, Math.ceil(X[i] + 7.5)), b = Math.min(W - 1, Math.floor(X[i + 1] + 7.5)); if (a > b) continue; if (a < NGM.x0) NGM.x0 = a; if (b > NGM.x1) NGM.x1 = b; I.fill(id, y * W + a, y * W + b + 1); } }
}
// a strip with a thick end and a thin one, along points [[x, y] ..]: w0 half as wide at the start, w1 at the end
function ngStrip(P, w0, w1, id, pow = 1) { const L = [], R = [], n = P.length - 1; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = lerp(w0, w1, Math.pow(i / n, pow)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push(P[i][0] + nx, P[i][1] + ny); R.unshift(P[i][0] - nx, P[i][1] - ny); } ngFill(L.concat(R.reduce((o, v, i) => { if (i % 2 === 0) o.push(R[i], R[i + 1]); return o; }, [])), id); }
const ngBall = (x, y, r, id) => { const L = []; for (let i = 0; i < 14; i++) L.push(x + r * Math.cos(i * TAU / 14), y + r * Math.sin(i * TAU / 14)); ngFill(L, id); };
// a line round corners: [x, y] is rounded, [x, y, 1] stays a point
function ngCurve(L, n = 5) { const m = L.length, O = [], T = i => { const p = L[(i + m) % m]; if (p[2]) return [0, 0]; const a = L[(i - 1 + m) % m], b = L[(i + 1) % m]; return [(b[0] - a[0]) * 0.5, (b[1] - a[1]) * 0.5]; }; for (let i = 0; i < m; i++) { const a = L[i], b = L[(i + 1) % m], ta = T(i), tb = T(i + 1); for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2; O.push(h0 * a[0] + h1 * ta[0] + h2 * b[0] + h3 * tb[0], h0 * a[1] + h1 * ta[1] + h2 * b[1] + h3 * tb[1]); } } return O; }
// ---------------------------------------------------------------- the parts, from the back to the front. (LV: 0 as the sky is, 1 darker, 2 brighter)
const NG = { hair1: 1, hair2: 2, ck1: 3, ck2: 4, ck3: 5, armR: 6, body: 7, front: 8, fold: 9, face: 10, col1: 11, col2: 12, lock: 13, up: 14, plate: 15, fore: 16, hand: 17, claw: 18, grip: 19, sw: 20 }, NG_LV = new Uint8Array(32); for (const [k, v] of [['hair1', 0], ['hair2', 2], ['ck1', 1], ['ck2', 0], ['ck3', 2], ['armR', 1], ['body', 1], ['front', 0], ['fold', 2], ['face', 1], ['col1', 0], ['col2', 2], ['lock', 2], ['up', 0], ['plate', 2], ['fore', 0], ['hand', 0], ['claw', 2], ['grip', 1]]) NG_LV[NG[k]] = v; for (let i = 0; i < 5; i++) NG_LV[20 + i] = 2;
const NGC = { rim: PK('#ffe2d2'), rim1: PK('#ff9fb4'), rim2: PK('#b4557e'), in1: PK('#c79ae6'), in2: PK('#54387e'), ink: PK('#0a0716'), w: PK('#ffffff'), c: PK('#fff0dc'), r: PK('#ff9fb0'), d: PK('#a8446c'), k: PK('#2a1030'), b1: PK('#dfe8ff'), b2: PK('#8fa8ea'), b3: PK('#4a62b0') };
// ---------------------------------------------------------------- how it holds itself. Screen px:  hd its head · ht which way that's tipped · nk the root of its neck · sh the near shoulder, sr the far one · l the hand of steel, with the sword · r the other hand (0, 0: under the cloak)
//   el, er which side the elbows are on · pa the way the sword points (0 right, 90 down, 180 left) · ln how long a piece is · gp how far apart · cw how hard the wind's got the cloak · up lifted, the whole of it
const NG_REST = { hx: 357, hy: 97, hs: 0.8, ht: -4, nx: 382, ny: 136, sx: 392, sy: 146, qx: 430, qy: 118, lx: 272, ly: 158, rx: 0, ry: 0, el: 1, er: 1, pa: 190, ln: 37, gp: 5, cw: 1, up: 0, ey: 1, fr: 0 };
const ngP = o => Object.assign({}, NG_REST, o), NGP = {
  // the sword held out over you; and before that, its point still in the ground a long way behind the hills
  hold: ngP({}), stand: ngP({ hx: 360, hy: 100, ht: 4, lx: 309, ly: 146, pa: 146, cw: 0.7, ey: 0.6 }),
};
const ngMix = (A, B, k) => { const O = {}; for (const n in A) O[n] = n === 'pa' ? A.pa + (((B.pa - A.pa) % 360 + 540) % 360 - 180) * k : n === 'fr' ? (k < 0.5 ? A.fr : B.fr) : lerp(A[n], B[n], k); return O; };
function ngElbow(S, H, a, b, side) { let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 1; const m = a + b - 1; if (d > m) { H[0] = S[0] + dx * m / d; H[1] = S[1] + dy * m / d; dx = H[0] - S[0]; dy = H[1] - S[1]; d = m; } const k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)) * side; return [S[0] + dx / d * k + dy / d * h, S[1] + dy / d * k - dx / d * h]; }
function ngRig(g) {
  const u = g.up || 0, Q = (x, y) => [x, y - u], J = { head: Q(g.hx, g.hy), nk: Q(g.nx, g.ny), sL: Q(g.sx, g.sy), sR: Q(g.qx, g.qy), hL: Q(g.lx, g.ly), hR: g.rx || g.ry ? Q(g.rx, g.ry) : null }, ta = (g.ht || 0) * D2R, tc = Math.cos(ta), ts = Math.sin(ta), hs = g.hs, hd = (x, y, s) => { const q = [J.head[0] + (x * tc - y * ts) * hs, J.head[1] + (x * ts + y * tc) * hs]; if (s) q.push(1); return q; };
  J.elL = ngElbow(J.sL, J.hL, 74, 70, g.el); if (J.hR) J.elR = ngElbow(J.sR, J.hR, 74, 70, g.er); J.eye = hd(-16, 1); J.hip = Q(g.nx + 74, 216 + u * 0.4); J.back = Q(g.nx + 60, g.ny - 20);
  const a = g.pa * D2R, c = Math.cos(a), v = Math.sin(a), pc = []; for (let i = 0; i < 5; i++) { const d = 26 + i * (g.ln + g.gp); pc.push([J.hL[0] + c * d, J.hL[1] + v * d, g.pa]); } return { J, hd, pc, len: g.ln, W: 13.5, c, v, g };
}
function ngShape(g, R, T) {
  const { J, hd } = R, I = NGM.id, cw = g.cw, wv = (i, k) => Math.sin(T * (1.0 + 0.11 * (i % 5)) + i * 1.9 - k * 3.1) * k, C = (id, L, n) => ngFill(ngCurve(L, n), id), S = (P, a, b, id, pow) => ngStrip(P, a, b, id, pow); I.fill(0); NGM.x0 = NGW; NGM.x1 = 0; NGM.y0 = NGH; NGM.y1 = 0; const [nx, ny] = J.nk, [bx, by] = J.back, [px, py] = J.hip;
  // the hair, blown out behind it in long locks
  for (let i = 0; i < 10; i++) { const o = hd(8 + 2.4 * i, -26 + 4.4 * i), a = (-44 + 9.5 * i + 6 * (hash2(i, 3, 9303) - 0.5)) * D2R, L = (150 + 90 * hash2(i, 1, 9301)) * (0.75 + 0.25 * cw), P = []; for (let k = 0; k <= 9; k++) { const u = k / 9, b = a + 0.62 * u - 0.55 * u * u * (i < 5 ? 1.2 : 0.4); P.push([o[0] + Math.cos(b) * L * u, o[1] + Math.sin(b) * L * u + 9 * wv(i, u) + 7 * Math.sin(u * 5.5 + i * 1.3) * u]); } S(P, 11.5 - 0.5 * i, 0.4, i & 1 ? NG.hair2 : NG.hair1, 0.9); }
  // the cloak: a great weight of it down its back, and the end of it in strips
  for (let i = 0; i < 9; i++) { const u = i / 8, o = [lerp(bx - 8, px - 6, u), lerp(by + 6, py - 8, u)], a = lerp(17, 58, u) * D2R, L = lerp(158, 96, u) * (0.8 + 0.36 * hash2(i, 2, 9302)) * (0.7 + 0.3 * cw), P = []; for (let k = 0; k <= 8; k++) { const w = k / 8, b = a + 0.5 * w * (1 - u) - 0.12 * w; P.push([o[0] + Math.cos(b) * L * w, o[1] + Math.sin(b) * L * w + 8 * wv(i + 3, w) + 6 * Math.sin(w * 5 + i) * w]); } S(P, 19, 0.4, [NG.ck1, NG.ck3, NG.ck2][i % 3], 1.25); }
  C(NG.ck1, [[nx - 10, ny - 18], [nx + 24, ny - 34], [bx, by - 14], [px + 8, by + 40], [px + 22, 240], [nx - 30, 240], [nx - 34, ny + 40], [nx - 24, ny + 10]]);
  for (let i = 0; i < 9; i++) { const u = i / 8, x0 = lerp(nx + 62, nx - 18, u), y0 = ny - 20 + 26 * u * u - 14 * Math.sin(u * 3), x1 = lerp(px + 12, nx - 34, u) + 4 * wv(i, 1), P = []; for (let k = 0; k <= 6; k++) { const w = k / 6; P.push([lerp(x0, x1, w) + 5 * Math.sin(w * 4 + i * 2.1), lerp(y0, 238, w)]); } S(P, 6, i & 1 ? 11 : 15, [NG.ck2, NG.ck3, NG.ck1][i % 3]); }
  // the far arm, if it's out
  if (J.hR) { S([J.sR, J.elR], 17, 13, NG.armR); S([J.elR, J.hR], 14, 8, NG.armR); ngBall(J.hR[0], J.hR[1], 9, NG.armR); }
  // the chest, and what of the cloak is wrapped round it
  C(NG.front, [[nx - 34, ny - 2], [nx - 8, ny - 14], [nx + 30, ny - 16], [nx + 46, ny + 12], [nx + 40, ny + 40], [nx + 46, 226 + 4 * wv(1, 1), 1], [nx + 26, ny + 52], [nx + 20, 218 + 5 * wv(2, 1), 1], [nx + 4, ny + 46], [nx - 10, 222 + 5 * wv(4, 1), 1], [nx - 20, ny + 44], [nx - 40, 214 + 4 * wv(3, 1), 1], [nx - 34, ny + 30]]);
  C(NG.fold, [[nx - 30, ny + 2], [nx + 4, ny - 6], [nx + 34, ny + 14], [nx + 34, ny + 46, 1], [nx + 12, ny + 26], [nx - 16, ny + 18]]); C(NG.body, [[nx - 30, ny + 6], [nx - 8, ny + 14], [nx + 6, ny + 38], [nx - 6, ny + 62, 1], [nx - 20, ny + 34]]);
  C(NG.col1, [hd(-10, 34), hd(24, 30), [nx + 34, ny - 8], [nx + 22, ny + 12], [nx - 16, ny + 12]]);
  // the head: its hair swept back, one lit eye in the dark of it, and the collar up over where a mouth would be
  C(NG.hair1, [hd(-20, -4), hd(-23, -16), hd(-15, -29), hd(0, -36), hd(14, -39), hd(40, -56, 1), hd(25, -33), hd(58, -42, 1), hd(34, -21), hd(66, -20, 1), hd(38, -6), hd(50, 10, 1), hd(28, 14), hd(4, 16), hd(-12, 8)], 5);
  C(NG.hair2, [hd(-10, -28), hd(4, -34), hd(26, -45, 1), hd(16, -28), hd(40, -31, 1), hd(22, -14), hd(44, -8, 1), hd(16, -2), hd(4, -16)], 5);
  C(NG.face, [hd(-21, -10), hd(-25, 1), hd(-24, 9), hd(2, 13), hd(8, -4), hd(-2, -20)]);
  C(NG.col1, [hd(-29, 2, 1), hd(-15, 9), hd(2, 11), hd(18, 6), hd(37, -10, 1), hd(38, 18), hd(30, 40), hd(4, 47), hd(-18, 44), hd(-27, 28)]); C(NG.col2, [hd(-29, 2, 1), hd(-15, 9), hd(-7, 10), hd(-8, 28), hd(-4, 46), hd(-18, 44), hd(-27, 28)]); C(NG.col2, [hd(20, 5), hd(37, -10, 1), hd(38, 18), hd(30, 40), hd(22, 43), hd(25, 22)]);
  C(NG.lock, [hd(-14, -28, 1), hd(-22, -18), hd(-28, -6), hd(-31, 10, 1), hd(-23, -4), hd(-15, -14), hd(-8, -24)]); C(NG.lock, [hd(-8, -32, 1), hd(-10, -12), hd(-9, 4), hd(-13, 24, 1), hd(-2, 8), hd(1, -10), hd(4, -30, 1)]); C(NG.lock, [hd(8, -30, 1), hd(14, -10), hd(12, 10), hd(18, 30, 1), hd(24, 8), hd(22, -14)]);
  // the arm of steel: plates at the shoulder, a spike at the elbow
  const blade = () => { ngBlade(R); }, along = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return (k, w, s) => { const q = [a[0] + x * k - y * w, a[1] + y * k + x * w]; if (s) q.push(1); return q; }; };
  const U = along(J.sL, J.elL), F = along(J.elL, J.hL), lu = Math.hypot(J.elL[0] - J.sL[0], J.elL[1] - J.sL[1]), lf = Math.hypot(J.hL[0] - J.elL[0], J.hL[1] - J.elL[1]), sd = g.el; if (g.fr) blade();
  C(NG.up, [U(0, -15), U(lu * 0.5, -14), U(lu, -11), U(lu, 11), U(lu * 0.5, 14), U(0, 16)]); C(NG.fore, [F(-4, -12), F(lf * 0.34, -15), F(lf - 4, -8), F(lf - 4, 8), F(lf * 0.34, 14), F(-4, 11)]); C(NG.claw, [F(2, -13 * sd), F(-24, -22 * sd, 1), F(-8, -4 * sd), F(4, 8 * sd), F(22, 6 * sd), F(18, -14 * sd)]);
  C(NG.up, [U(30, -20), U(40, 0, 0), U(34, 22, 1), U(16, 19), U(12, -18)]); C(NG.plate, [U(14, -25), U(27, 0), U(18, 27, 1), U(-2, 22), U(-6, -22)]); C(NG.up, [U(-2, -29), U(12, -2), U(0, 28, 1), U(-22, 20), U(-26, -20)]); C(NG.plate, [F(lf * 0.4, -15), F(lf * 0.62, 0), F(lf * 0.46, 14), F(lf * 0.24, 0)]);
  if (!g.fr) blade();
  // the hand: four long fingers shut round the grip
  { const B = (k, w, s) => { const q = [J.hL[0] + R.c * k - R.v * w, J.hL[1] + R.v * k + R.c * w]; if (s) q.push(1); return q; }, t = Math.cos((g.pa) * D2R) * (J.hL[0] - J.elL[0]) + Math.sin(g.pa * D2R) * (J.hL[1] - J.elL[1]) > -20 ? 1 : 1, side = R.c * (J.elL[1] - J.hL[1]) - R.v * (J.elL[0] - J.hL[0]) > 0 ? 1 : -1; C(NG.hand, [B(-13, 9 * side), B(-12, -3 * side), B(13, -4 * side), B(15, 9 * side), B(2, 15 * side)]); for (let i = 0; i < 4; i++) C(i & 1 ? NG.hand : NG.claw, [B(-14 + 7.4 * i, 8 * side), B(-8 + 7.4 * i, 8 * side), B(-7 + 7.4 * i, -5 * side), B(-11 + 7.4 * i, -13 * side, 1), B(-14 + 7.4 * i, -5 * side)], 3); void t; }
}
// its sword: a grip, and five plates of night, one in the next
const NGL = { F: null, t: -1, k: 0, h: 0, o: 0, par: 0, ox: 0, oy: 0, bare: false };          // (what the giant's doing just now. bare: its sword's in front of everybody instead)
function ngBlade(R) { if (NGL.bare) return; const { J, pc, W, len, c, v } = R, at0 = (k, w) => [J.hL[0] + c * k - v * w, J.hL[1] + v * k + c * w]; ngStrip([at0(-26, 0), at0(28, 0)], 3.4, 3.8, NG.grip); ngFill([...at0(-26, -6), ...at0(-34, 0), ...at0(-26, 6), ...at0(-20, 0)], NG.claw); ngFill([...at0(19, -17), ...at0(25, -4), ...at0(25, 4), ...at0(19, 17), ...at0(28, 6), ...at0(28, -6)], NG.claw);
  for (let i = 4; i >= 0; i--) { const [x, y] = pc[i], last = i === 4, L = last ? len * 1.5 : len + 5, t = last ? len * 0.62 : len - 8, w = W * (1 - 0.05 * i), at = (k, q) => [x + c * k - v * q, y + v * k + c * q]; ngFill([...at(11, 0), ...at(-2, -w), ...at(t, -w), ...at(L, 0), ...at(t, w), ...at(-2, w)], NG.sw + i); } }
// a star of it: four arms, a hot middle
function ngStar(P, x, y, r, c0, c1, c2) { x = Math.round(x) + 8; y = Math.round(y) + 8; const put = (i, j, c) => { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < NGW && Y < NGH) P[Y * NGW + X] = c; }; for (let k = -r; k <= r; k++) { const a = Math.abs(k), c = a < r * 0.34 ? c0 : a < r * 0.7 ? c1 : c2; put(k, 0, c); put(0, k, c); } if (r > 2) for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { put(i, j, c1); if (r > 5) put(2 * i, 2 * j, c2); } if (r > 4) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) put(i, j, c0); } }
const ngLine = (P, a, b, c, gap, low) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 5; i < n - 5; i++) { if (gap && i % gap > gap * 0.6) continue; const x = Math.round(lerp(a[0], b[0], i / n)) + 8, y = Math.round(lerp(a[1], b[1], i / n)) + 8; if (x >= 0 && y >= 0 && x < NGW && y < NGH && NGM.id[y * NGW + x] && !(low && y - 8 >= low[x] - 1)) P[y * NGW + x] = c; } };
function ngPaint(o, R) {
  const I = NGM.id, W = NGW, sky = o.sky, low = o.low; if (!NGM.im) { NGM.c = document.createElement('canvas'); NGM.c.width = NGW; NGM.c.height = NGH; NGM.g = NGM.c.getContext('2d'); NGM.im = NGM.g.createImageData(NGW, NGH); NGM.P = new Uint32Array(NGM.im.data.buffer); }
  const P = NGM.P, L = [sky.a, sky.b, sky.c], sk = o.sink, L2 = sk && [sk.up.a, sk.up.b, sk.up.c], al = o.a ?? 1, x0 = Math.max(1, NGM.x0), x1 = Math.min(W - 2, NGM.x1), y0 = Math.max(1, NGM.y0), y1 = Math.min(NGH - 2, NGM.y1); P.fill(0);
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
    const d = I[i]; if (!d || (low && y - 8 >= low[x])) continue; if (al < 1 && bayer(x, y) * 0.98 >= al) continue; const l = I[i - 1], r = I[i + 1], u = I[i - W], b = I[i + W];
    if (!l || !u) { const h = (x * 73 + y * 151 >> 3) % 9; P[i] = h === 0 ? NGC.rim2 : h < 5 ? NGC.rim : NGC.rim1; continue; } if (!r || !b) { P[i] = ((x * 91 + y * 57) >> 3) % 7 < 5 ? NGC.rim1 : NGC.rim2; continue; }
    if (l !== d && l < d || u !== d && u < d) { if (((x * 31 + y * 17) >> 2) % 6 !== 0) { P[i] = d >= 20 ? NGC.rim1 : NGC.in1; continue; } } else if (r !== d && r < d || b !== d && b < d) { P[i] = NGC.in2; continue; }
    const v = NG_LV[d]; P[i] = sk ? (y - sk.d >= 164 ? L[v][i - W * sk.d] : L2[v][i]) : L[v][i]; if (v !== 1) { const e = I[i - 2 * W - 2], g = I[i - 3 * W - 1]; if (e > d && e !== d || g > d && g !== d) P[i] = sky.b[i]; }          // (a little dark under whatever's in front of it)
  }
  // its joints are stars, and there's a line from one to the next
  const J = R.J, T = o.T || 0, cst = [['eye', 'sL'], ['sL', 'elL'], ['elL', 'hL'], ['sL', 'back'], ['back', 'hip']]; for (const [a, b] of cst) ngLine(P, J[a], J[b], NGC.b2, 4, low);
  const lit = (x, y) => { const X = Math.round(x) + 8, Y = Math.round(y) + 8; return X > 0 && Y > 0 && X < W && Y < NGH && I[Y * W + X] && !(low && Y - 8 >= low[X] - 2); }; ['sL', 'elL', 'hL', 'hip', 'back'].forEach((n, k) => { const [x, y] = J[n]; if (lit(x, y)) ngStar(P, x, y, [8, 7, 6, 7, 6][k] + (Math.sin(T * 2.1 + k * 2.2) > 0.72 ? 1 : 0), NGC.w, NGC.b1, NGC.b2); });
  const ey = (o.eye ?? 1) * R.g.ey; if (ey > 0.05) { const [x, y] = J.eye; ngStar(P, x, y, Math.round(5 + 6 * ey), NGC.w, NGC.c, NGC.r); }          // (the one eye)
}
// the lights along its sword. Where they are: [[x, y] ..], evenly along the five pieces
function ngLights(R, max) { const L = [], g = R.g, all = 5 * g.ln + 4 * g.gp + 14; for (let i = 0; i < max; i++) { const d = 26 + 17 + (all - 30) * (i + 0.5) / max; L.push([R.J.hL[0] + R.c * d, R.J.hL[1] + R.v * d]); } return L; }
function ngLamp(P, x, y, on, blink) { x = Math.round(x) + 8; y = Math.round(y) + 8; const put = (i, j, c) => { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < NGW && Y < NGH) P[Y * NGW + X] = c; }; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.abs(i) + Math.abs(j); if (d > 4) continue; put(i, j, on ? (d < 2 ? NGC.w : d < 4 ? NGC.c : NGC.r) : blink ? (d === 4 ? NGC.w : d === 3 ? NGC.r : NGC.k) : d === 4 ? NGC.r : d === 3 ? NGC.d : NGC.k); } if (on) for (const [i, j] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) put(i, j, NGC.c); }
function nigGiant(q, o) {
  const g = o.g, R = ngRig(g), k = o.key == null ? '' : o.key; if (!k || k !== NGM.key) { NGM.key = k; ngShape(g, R, o.T || 0); ngPaint(o, R); if (o.max && !NGL.bare) ngLights(R, o.max).forEach(([x, y], i) => ngLamp(NGM.P, x, y, i < o.n, i >= o.n && i < o.n + (o.pre || 0) && o.blink)); NGM.g.putImageData(NGM.im, 0, 0); }
  q.drawImage(NGM.c, -8, -8); return R;
}
// ================================================================ what's going on, once a frame
const NIG_FIELDS = ['arnight', 'arnightup', 'arnightfall', 'arash'], nigParts = n => (typeof FIELDS !== 'undefined' && FIELDS[n] && FIELDS[n].parts) || null;
// NIG_BACKS (behind everybody, in front of the giant), NIG_LANES (just behind whoever it's for), NIG_FRONTS (in front of everybody): [id](q, S). NIG_HOLDS[id](S, g): how the giant holds itself in this attack
const NIG_BACKS = {}, NIG_LANES = {}, NIG_FRONTS = {}, NIG_HOLDS = {}, NIG_SND = {}, nigK = (s, a, b) => clamp((s - a) / (b - a), 0, 1), nigE = (s, a, b) => smooth(nigK(s, a, b));
let NIG_WHERE = S => { const J = NIG_HALF, U = NIG_ULT; return S.id === 'up' ? (S.s >= J.cloud + 0.6 ? 1 : 0) : S.id === 'fall' ? (S.s < U.go + 0.2 ? 1 : S.s < U.last || !S.st.down ? 2 : 3) : S.u.nigP || 0; };
// S: { F, u, v, t, a, st, id, s (the attack's clock), T (its hits), g (who it's for), p (which place), on: the giant's counting, up: it's holding its sword out }
function nigNow(v = nigV(), t = typeof View !== 'undefined' && View.F ? View.F.t : 0) {
  if (!v) return null; const F = View.F, o = v.nigS; if (o && o.t === t && o.F === F) return o; const u = v.u, act = F.act && F.act.actor === u ? F.act : null, a = act && act.sf && act.sf.st ? act : null, st = a ? a.sf.st : null, S = { F, u, v, t, act, a, st, id: st ? st.id : null, s: a ? arS(v, a, t) : -1, T: st ? st.T : [], g: st && (st.g || a.target) };
  if (!a) { const f = u.down && v.fallT != null && v.fallShownT != null && v.fallFromT === v.fallT ? t - Math.max(v.fallT, v.fallShownT) : -1, n = F.arrive && F.arrive[u.id], L = typeof ARRIVE !== 'undefined' && ARRIVE.arShroud; if (f >= 0) { S.id = 'out'; S.s = f; } else if (n != null && L && t < n + L.len) { S.id = 'in'; S.s = t - n; } }
  // (nobody was left before the ground was: it's over, and it goes on falling)
  if (a && S.id === 'fall') v.nigKeep = { F, a, s: S.s, t }; else if (!a && !S.id && u.nigP === 2 && v.nigKeep && v.nigKeep.F === F) { const K = v.nigKeep; S.kept = true; S.a = K.a; S.st = K.a.sf.st; S.id = 'fall'; S.T = S.st.T; S.g = K.a.target; S.w = K.s + t - K.t; S.s = Math.min(S.w, Math.max(K.s, NIG_ULT.last - 1.4)); }
  S.on = nigOn(u) && !u.down; S.p = NIG_WHERE(S); S.up = S.id === 'up' ? S.s > NIG_HALF.top : S.on; return (v.nigS = S);
}
// ---------------------------------------------------------------- how many lights there are on the giant's sword. They come on one after another
const nigLit = (v, t) => { const L = v.nigL; if (!L) return { n: v.u.nigBig || 0, z: 9 }; const d = L.n - L.from, z = t - L.t0, k = clamp(Math.floor(z / 0.13) + 1, 0, Math.abs(d)); return { n: L.from + Math.sign(d) * (d < 0 ? Math.min(Math.abs(d), Math.floor(z / 0.05)) : k), z }; };
// the choice that's being made: { h who, n how many pieces it shuts, own: it's the last of his, big: it's the last of the giant's }
function nigPick(S) { const F = S.F, u = S.u; if (F.over || F.act || !F.turn || F.turn.side !== 'hero' || typeof Menu === 'undefined' || !Menu.mode || u.shrOpen == null || u.mem.due) return null; const m = Menu.previewMove(); if (!m) return null; const n = Math.min(shrPieces(m), u.shrOpen); return { h: F.turn, n, own: n >= u.shrOpen, big: S.on && !u.mem.giant && (u.nigBig || 0) + n >= nigMax(F) }; }
// ================================================================ the giant, live
// what he does, it does: from a pose of his to how the giant holds itself
function ngFrom(p, g) { const G = shrRig(p), S = p.sh > 0.5 ? G.sR : G.sL, H = G.grip, z = 3.5; return Object.assign({}, g, { hx: g.hx - (p.lean - 1) * 1.7, hy: g.hy + p.drop * 1.3 - 4, ht: g.ht - (p.tip - 6) * 0.8, nx: g.nx - (p.lean - 1) * 1.1, ny: g.ny + p.drop * 0.6, sx: g.sx - (p.lean - 1) * 1.1, sy: g.sy + p.drop * 0.6, lx: g.sx - (p.lean - 1) * 1.1 - (H.x - S.x) * z, ly: g.sy + p.drop * 0.6 + (H.y - S.y) * z, pa: 180 - G.an, gp: 5 + 20 * p.sp, cw: clamp(0.8 + p.cl * 0.03, 0.4, 1.4), ey: clamp(p.eye * 0.6, 0.5, 1.4), fr: 0 }); }
function ngHold(S) {
  const K = NGL, t = S.t, v = S.v, p = v.p, fresh = K.F !== S.F, dt = fresh ? 9 : clamp(t - K.t, 0, 0.1); if (fresh) K.k = K.h = K.o = K.par = 0; K.F = S.F; K.t = t; if (S.id !== 'cut') K.bare = false; const ap = (n, to, r) => { K[n] += (to - K[n]) * (1 - Math.exp(-dt * r)); };
  ap('h', S.up ? 1 : 0, 3.4); ap('k', !S.up && S.act && (S.act.blows.length || S.id === 'first') && p && p.ln > 3.5 && S.id !== 'up' ? 1 : 0, 11); ap('o', S.u.down ? 1 : 0, 2);
  let g = ngMix(NGP.stand, NGP.hold, smooth(K.h)); const b = Math.sin(t * 1.15), c = Math.sin(t * 0.8 + 1); g = Object.assign({}, g, { hy: g.hy + 1.6 * b, ny: g.ny + 1.1 * b, sy: g.sy + 1.3 * b, lx: g.lx + 1.2 * c, ly: g.ly + 2.2 * Math.sin(t * 1.15 - 0.5), pa: g.pa + 0.9 * c, ht: g.ht + 1.6 * c });
  if (K.k > 0.02) g = ngMix(g, ngFrom(p, g), K.k); const f = S.id && NIG_HOLDS[S.id]; if (f) g = f(S, g) || g;
  // (it's a long way off, so it doesn't slide past the way the ridge does when the camera moves in: its face stays where you can see it. The sword it's holding over you stays put)
  ap('par', f || S.id === 'up' || S.id === 'fall' || S.id === 'in' ? 0 : 1, 5); const cm = View.camNow, ox = K.ox = cm ? Math.round(clamp((cm.x - AW / 2) * 1.2, -64, 64) * K.par) : 0, oy = K.oy = cm ? Math.round(clamp((cm.y - AH / 2) * 0.9, -8, 46) * K.par) : 0;
  if (ox || oy) { const w = 1 - smooth(K.h); g = Object.assign({}, g, { hx: g.hx + ox, hy: g.hy + oy, nx: g.nx + ox, ny: g.ny + oy, sx: g.sx + ox, sy: g.sy + oy, qx: g.qx + ox, qy: g.qy + oy, lx: g.lx + ox * w, ly: g.ly + oy * w }); if (g.rx || g.ry) { g.rx += ox; g.ry += oy; } } return g;
}
let NIG_THERE = S => (S.id === 'out' ? 1 - nigE(S.s, 1.9, 3.7) : 1);          // (how much of it there is: it comes when he does, and goes when the night's been used up)
function nigNightDraw(q, S, o = {}) {
  const P = nigParts(S.p === 0 ? 'arnight' : 'arnightup'); if (!P || !P.night) return; const a = o.a ?? NIG_THERE(S); if (a <= 0) return; const g = o.g || ngHold(S), C = nigLit(S.v, S.t), max = S.on ? nigMax(S.F) : 0, pk = max ? nigPick(S) : null, bl = Math.floor(S.t * 3.2) % 2 === 0, calm = NGL.k < 0.02 && NGL.h > 0.98 | NGL.h < 0.02 && !(S.id && NIG_HOLDS[S.id]) && a >= 1 && C.z > 1.2;
  if (max || !o.sky) { const R = nigGiant(q, Object.assign({ g, sky: o.sky || P.night, low: o.low === undefined ? P.low : o.low, T: S.t, a, n: C.n, max, pre: pk ? pk.n : 0, blink: bl, key: calm && !o.sky ? S.p + ':' + NGL.ox + ':' + NGL.oy + ':' + Math.floor(S.t * 12) + ':' + C.n + ':' + max + ':' + (pk ? pk.n + (bl ? 'b' : 'c') : '') : '' }, o)); S.R = R;
    // a light that's just come on
    if (max && C.z < 1.1 && S.v.nigL && S.v.nigL.n > S.v.nigL.from) { const L = ngLights(R, max); for (let i = S.v.nigL.from; i < S.v.nigL.n; i++) { const z = S.t - S.v.nigL.t0 - 0.13 * (i - S.v.nigL.from); if (z >= 0 && z < 0.4 && L[i]) shrStar(q, L[i][0], L[i][1], 26 * (1 - z / 0.4), S.t, 0); } } if (o.after) o.after(R); return R; }
}
// ================================================================ the places, moving
// a row of the night, wherever it's wanted: [x0, x1) in row y, with an edge
const NIG_SKY = {}; function nigSky(n, k = 'a') { const id = n + k; if (NIG_SKY[id]) return NIG_SKY[id]; const P = nigParts(n), N = P && P.night; if (!N) return null; const c = document.createElement('canvas'); c.width = N.w; c.height = N.h; const g = c.getContext('2d'), im = g.createImageData(N.w, N.h); new Uint32Array(im.data.buffer).set(N[k]); g.putImageData(im, 0, 0); return (NIG_SKY[id] = c); }
function nigRow(q, C, y, x0, x1, dy = 0, edge = 1) { x0 = Math.round(x0); x1 = Math.round(x1); y = Math.round(y); const w = x1 - x0; if (w < 1 || y < -8 || y > 367) return; let sy = (((y + 8 + Math.round(dy)) % 220) + 220) % 220; if (sy > 109) sy = 219 - sy; const sx = clamp(x0 + 8, 0, 655); if (C) q.drawImage(C, sx, sy, Math.min(w, 656 - sx), 1, x0, y, Math.min(w, 656 - sx), 1); if (edge) { q.fillStyle = hash2(y >> 1, 1, 9401) > 0.2 ? SHX[2] : SHX[3]; q.fillRect(x0, y, 1, 1); q.fillStyle = hash2(y >> 1, 2, 9401) > 0.3 ? SHX[3] : SHX[4]; q.fillRect(x1 - 1, y, 1, 1); } }
// the wind over the ridge: what it carries
function nigWind(q, S, w, n, y0, y1, sp, up = 0) { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 9402), v = sp * (0.6 + 0.9 * h(1)), x = 700 - ((w * v + 760 * h(2)) % 760), y = lerp(y0, y1, h(3)) + 7 * Math.sin(w * (0.8 + h(4)) + i) - up * ((760 - x) % 97), l = Math.max(1, Math.round(v / 60)); q.fillStyle = h(5) > 0.8 ? '#c79ab4' : h(5) > 0.4 ? '#5e6488' : '#363c58'; q.fillRect(Math.round(x), Math.round(y), l, 1); } }
// the cut that's gone through the ridge. v.nigSp { x, y, t0 }: past whoever it was that shut the sword
function nigSplitY(P, x) { return P.y + 0.055 * (x - P.x) + 5 * (bzNoise(x / 34, 3, 9403) - 0.5) + 2.6 * (bzNoise(x / 9, 5, 9403) - 0.5); }
function nigSplit(q, S, on = S.p === 1) {
  const P = S.v.nigSp; if (!P || S.p > 1) return; const z = S.t - P.t0; if (z < 0) return; const X0 = 660 - 700 * Math.pow(clamp(z / 0.13, 0, 1), 0.7), op = smooth(clamp((z - 0.12) / 0.3, 0, 1)), hot = clamp(1 - (z - 0.2) / 1.6, 0, 1), sky = nigSky('arnight', 'b'), lo = on ? 58 : -8, hi = on ? 588 : 648;
  for (let x = Math.max(lo, Math.floor(X0)); x < hi; x++) { const y = nigSplitY(P, x), d = (y - 190) / 90, h = Math.max(1, op * d * (4.6 + 3.4 * bzNoise(x / 15, 9, 9404)) * (on ? clamp((x - lo) / 40, 0, 1) * clamp((hi - x) / 40, 0, 1) : 1)), a = Math.round(y - h * 0.5), H = Math.max(1, Math.round(h)); if (sky && H > 1) q.drawImage(sky, x + 8, 60 + (x * 7 % 30), 1, H, x, a, 1, H); else { q.fillStyle = '#04050a'; q.fillRect(x, a, 1, H); }
    q.fillStyle = hot > 0 ? SHX[clamp(Math.round((1 - hot) * 4 + hash2(x >> 1, 1, 9405)), 0, 4)] : hash2(x >> 1, 2, 9405) > 0.4 ? '#c48aa4' : '#5e3f66'; q.fillRect(x, a - 1, 1, 1); q.fillStyle = hot > 0.4 ? SHX[2] : '#8f98b8'; q.fillRect(x, a + H, 1, 1); if (z < 0.16) { q.fillStyle = SHX[0]; q.fillRect(x, a - 2, 1, H + 3); } }
}
let nigClimb = () => false, nigFalling = () => false;          // (ar-shroud-up.js and ar-shroud-big.js: true if they've drawn the whole place themselves)
if (typeof FIELD_ANIM !== 'undefined') {
  const place = n => ({ back(q, w) { const S = nigNow(); if (!S || S.F !== View.F) return; q.imageSmoothingEnabled = false; if (!(S.id === 'up' && nigClimb(q, S, w)) && !(S.id === 'fall' && nigFalling(q, S, w))) { if (n < 2) { nigNightDraw(q, S); nigSplit(q, S); nigWind(q, S, w, 26, 206, 350, 150); } } const f = S.id && NIG_BACKS[S.id]; if (f) f(q, S); } });
  FIELD_ANIM.arnight = place(0); FIELD_ANIM.arnightup = place(1); FIELD_ANIM.arnightfall = place(2);
}
if (typeof a6Need === 'function') a6Need('arShroud', NIG_FIELDS);
if (typeof View !== 'undefined') {
  const up0 = View.update; View.update = function () { const r = up0.apply(this, arguments), v = this.F && nigOf(this.F) ? nigV() : null; if (v) { const S = nigNow(v, this.F.t), n = S && NIG_FIELDS[S.p]; if (n && Stage.field !== n && NIG_FIELDS.includes(Stage.field) && Stage.cache[n]) Stage.use(n); } return r; };
  const on0 = View.on; View.on = function (e) {
    if (e.type === 'nigFill') { const v = this.of(e.unit); if (v) { v.nigL = { from: e.from, n: e.n, t0: e.t ?? this.F.t }; if (e.n > e.from && typeof Sfx !== 'undefined') for (let i = 0; i < e.n - e.from; i++) Sfx.play('nigLamp', 0.13 * i, { i: e.from + i, max: e.max }); } return; }
    if (e.type === 'nigPlace' || e.type === 'nigOut') { const v = this.of(e.unit); if (v && e.type === 'nigOut') v.nigOutT = e.t ?? this.F.t; return; } return on0.apply(this, arguments);
  };
}
// ================================================================ round everybody
function nigProps(v) {
  const F = View.F, P = View.props = View.props || [], add = (y, f) => P.push({ F, t0: -1, t1: 1e7, y: typeof y === 'function' ? y : () => y, draw: (q, t) => { const S = nigNow(v, t); if (S && !(S.u.down && S.v.fallT == null)) { q.imageSmoothingEnabled = false; f(q, S); } } });
  add(() => v.u.y - 0.5, (q, S) => { const f = S.id && NIG_MIDS[S.id]; if (f) f(q, S); });
  add(() => { const S = v.nigS; return S && S.g ? S.g.y - 0.5 : -1e4; }, (q, S) => { const f = S.id && NIG_LANES[S.id]; if (f) f(q, S); }); add(8.8e4, (q, S) => { const f = S.id && NIG_FRONTS[S.id]; if (f) f(q, S); nigMark(q, S); });
}
// before you've said yes: a thin cut over whoever he'd go for, and a star over all of you if it's the giant's as well
function nigMark(q, S) {
  const c = nigPick(S); if (!c || !(c.own || c.big)) return; const t = S.t, bob = Math.round(Math.sin(t * 4)); if (c.own) { const v = View.of(c.h); if (v) { const x = Math.round(v.x), y = Math.round(v.y - 62 + bob); for (let i = -13; i <= 13; i++) { const k = 1 - Math.abs(i) / 13, w = Math.round(2.2 * k); for (let j = -w; j <= w; j++) { q.fillStyle = Math.abs(j) < w || !w ? SHX[k > 0.4 ? 0 : 2] : SHX[3]; q.fillRect(x + i, y + Math.round(i * 0.55) + j, 1, 1); } } } }
  if (c.big && !c.own) for (const h of S.F.living('hero')) { const v = View.of(h); if (v) shrStar(q, Math.round(v.x), Math.round(v.y - 62 + bob), 8 + Math.round(1.4 * Math.sin(t * 7)), t, 0); }
}
const NIG_POSE = {}, NIG_MIDS = {};          // NIG_POSE[id](S, p): his pose, when it has to fit something · NIG_MIDS[id](q, S): just behind him, in front of whoever's further off
function nigState(v, p, t, a, S) { const f = a && S && NIG_POSE[S.id], N = f && nigNow(v, t); if (N && N.st) f(N, p); if (!View.F.nigPropped) { View.F.nigPropped = true; nigProps(v); } }
// ================================================================ his cuts
// where he is and how he's holding it at a time (the fight's clock), from what's written down for the attack: { p, G, w(point of his) -> on the stage }. n, x, gy: another way to hold it, somewhere else (the sword without him)
function nigPt(a, T, raw, o) { const v = View.of(a.actor), D = raw || !View.dispTime ? T : View.dispTime(a, T), p = Object.assign({}, poseAt(actionKeys(a), NIG_POSES, 'idle', o && o.dt ? D - o.dt : D)), G = shrRig(p), Q = o && o.x != null ? { x: o.x, gy: o.gy, z: o.z || 0 } : nigWhere(a, D - a.t0), Y = v.u.y + (Q.gy || 0) - (Q.z || 0) - (p.jy || 0); return { p, G, x: Q.x, y: Y, w: c => ({ x: Q.x - c.x, y: Y + c.y }) }; }
const nigBlade = P => [P.w(P.G.grip), ...P.G.pc.map(c => P.w(c)), P.w(P.G.tip)];
// (the same for a cut that comes round low in front of him: drawn, the point's kept out of the floor and jumps from one side to the other, so the sweep's worked out lying down instead)
const nigBladeF = P => [0, 0.25, 0.5, 0.75, 1].map(k => { const th = P.p.pa * D2R, s = Math.sin(th), d = k * P.G.len; return P.w({ x: P.G.grip.x + Math.cos(th) * d, y: P.G.grip.y + s * (1 - 0.55 * Math.max(0, s)) * d }); });
// a sweep of night behind an edge. e.f(T): the blade at a time, [{ x, y } hand .. tip], or null
FX_KINDS.nigArc = (q, e, u, dt) => { const T = e.a ? shrDT(e, dt) : e.t0 + dt, C = e.C || (e.C = []); for (let t = e.at1 == null ? e.t0 : e.at1 + 0.0025; t <= Math.min(T, e.T1); t += 0.0025) { const L = e.f(t); if (L) C.push({ t, L }); e.at1 = t; } shrSweep(q, C, T, e.tail || 0.17, { ground: e.ground }); }; FX_FLOOR.add('nigArc');          // (behind whoever's being hit)
// the light and the shake of a cut (the slit it leaves is in ar-shroud-hooks.js)
function nigGash(c, T, an, big) { View.lights.push({ x: c.x, y: c.y, r: big ? 140 : 90, col: SHR_LT, a: big ? 0.5 : 0.34, t0: T, life: big ? 0.28 : 0.2 }); View.shake = { t0: T, amp: big ? 5 : 2.6, dir: -1, len: big ? 0.28 : 0.16 }; }
const nigHitAt = (a, b, up = 24) => { const v = View.of(b.tgt || a.target), o = v && nigRide(v, View.F.t); return v ? { x: o ? o.x : v.u.x, y: (o ? o.y - o.up : v.u.y) - up, fy: o ? o.y : v.u.y, v } : null; };
// NIG_FX[id](V, a, S, X): the things that happen once. X.at(key, s, f): f(T) when the attack's clock gets to s · X.play(name, s, o) · X.arc(key, s0, s1, f, o) · X.live(i): the hit hasn't been called off
const NIG_FX = {};
function nigActFx(V, a, t, due) {
  const st = a.sf && a.sf.st, v = V.of(a.actor); if (!st || !v || !v.p) return; const f = NIG_FX[st.id]; if (!f) return; const T0 = a.t0, last = a.lastL - T0, off = s => (a.done && s > last + 0.001 ? a.tailLate || 0 : 0), at = (k, s, g) => { const T = T0 + s + off(s); if (due('n' + k, T)) g(T); };
  f(V, a, st, { v, t, at, T0, play: (n, s, o) => at('p' + n + s.toFixed(2), s, T => Sfx.play(n, T - t, o)), arc: (k, s0, s1, g, o) => at('a' + k, s0, T => Fx.kind('nigArc', Object.assign({ a, f: g, t0: T0 + s0, T1: T0 + s1, life: s1 - s0 + 0.7 }, o))), live: i => !(a.done && i >= a.bi), B: a.blows, L: i => a.blows[i].L - T0 });
}
// NIG_CAMS[id](S, c): the camera, { z, x, y } · NIG_RIDE[id](S, u): the party, if the ground's moving under them: { x, up, th (degrees) }
const NIG_CAMS = {}, NIG_RIDE = {}, nigCamK = (K, s) => { let r = K[K.length - 1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const A = K[i - 1], B = K[i], k = smooth(clamp((s - A[0]) / (B[0] - A[0]), 0, 1)); r = [0, lerp(A[1], B[1], k), lerp(A[2], B[2], k), lerp(A[3], B[3], k)]; break; } return { z: r[1], x: r[2], y: r[3] }; };
if (typeof ART !== 'undefined' && ART.arShroud) ART.arShroud.cineCam = (V, a, t, c) => { const S = nigNow(nigV(), t), f = S && S.id && S.a === a && NIG_CAMS[S.id]; return f && !(typeof Settings !== 'undefined' && Settings.motion === 'reduced') ? f(S, c) || c : c; };
function nigRide(v, t) { const F = View.F, b = F && nigOf(F) ? nigV() : null; if (!b || !v || !v.u || v.u.side !== 'hero') return null; const S = nigNow(b, t), f = S && S.id && NIG_RIDE[S.id], o = f ? f(S, v.u) : null; return o ? { x: v.u.x + (o.x || 0), y: v.u.y + (o.y || 0), up: o.up || 0, th: o.th || 0 } : null; }
if (typeof View !== 'undefined') {
  const hook = () => { if (View.posHook && View.posHook.nigR) return; const h0 = View.posHook, h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r) return r; const o = nigRide(v, t); return o ? { x: o.x, y: o.y, up: o.up, flip: null } : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.nigR = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); if (this.F && nigOf(this.F)) hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  // (whoever goes down falls from the pose they were drawn in, so the leaning's taken out of it first)
  const p0 = View.poseOf; View.poseOf = function (v, t) { const h = v.u && v.u.side === 'hero'; if (h && v.p && v.p.nigR) v.p = Object.assign({}, v.p, { roll: 0, piv: 0, nigR: 0 }); const r = p0.apply(this, arguments), o = h ? nigRide(v, t) : null; if (o && o.th) r.p = Object.assign({}, r.p, { roll: o.th, piv: 22, nigR: 1 }); return r; };
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.actor && nigIs(a.actor) ? a.target : null, v = u ? this.of(u) : null, o = v && nigRide(v, this.F.t); return o ? { x: c.x + o.x - u.x, y: c.y + o.y - u.y - o.up } : c; };
}
if (typeof ART !== 'undefined' && ART.arShroud) { const old = ART.shroud.actFx; ART.arShroud.actFx = function (V, a, t, due, dir) { if (a.sf && a.sf.st && /^nig/.test(a.id)) nigActFx(V, a, t, due); else old.apply(this, arguments); }; }
// ---------------------------------------------------------------- Next to You: he cuts the ridge in half
NIG_FX.first = (V, a, st, X) => {
  X.play('shrDrawS', 0.3); X.arc('a', 0.7, 1.0, T => nigBlade(nigPt(a, T, true)));
  X.at('cut', 0.86, T => { const g = st.g, v = X.v; v.nigSp = { x: g.x, y: g.y + 13, t0: T }; Fx.kind('shrBlink', { x: g.x, y: g.y + 12, an: 0.055, t0: T, life: 0.16 }); V.shake = { t0: T, amp: 9, dir: -1, len: 0.6 }; Sfx.play('nigSplitS', T - X.t); V.lights.push({ x: g.x, y: g.y, r: 210, col: SHR_LT, a: 0.6, t0: T, life: 0.4 }); for (let i = 0; i < 12; i++) Fx.dust({ x: 620 - i * 54, y: nigSplitY(v.nigSp, 620 - i * 54) + 2, dir: i & 1 ? 1 : -1, n: 4, t0: T + 0.01 * i }); });
  X.at('dust', 1.2, T => { for (let i = 0; i < 8; i++) Fx.dust({ x: 40 + i * 80, y: nigSplitY(X.v.nigSp, 40 + i * 80) + 4, dir: i & 1 ? 1 : -1, n: 3, t0: T + 0.02 * i }); });
};
// ---------------------------------------------------------------- Late Arrival: the same cut, but the sword's 0.42 s behind, and it does it where you are
const nigLateX = S => ({ x: S.g.x + 62, gy: S.g.y - S.u.y, dt: NIG_LATE });
// where the five pieces are, if they aren't in his hand: [{ x, y, an }]
function nigLateAt(a, st, s) {
  const [A, B] = st.A, T = st.T, o = { x: st.g.x + 62, gy: st.g.y - a.actor.y, dt: NIG_LATE }, pcs = P => P.G.pc.map(c => { const at = castAt(c, c.a)(SHR_PL / 2), q = P.w(at); return { x: q.x, y: q.y, an: 180 - c.a }; }), gh = z => pcs(nigPt(a, a.t0 + z, true, o)), own = z => pcs(nigPt(a, a.t0 + z, true)), mix = (P, Q, k, up, sp) => P.map((c, i) => { const j = clamp(k * (1 + 4 * sp) - sp * (4 - i), 0, 1), e = j * j * (3 - 2 * j), d = ((Q[i].an - c.an) % 360 + 540) % 360 - 180; return { x: lerp(c.x, Q[i].x, e), y: lerp(c.y, Q[i].y, e) - up * 4 * e * (1 - e), an: c.an + d * e }; });
  if (s < A) return null; if (s < T[0] - 0.14) return mix(own(A), gh(T[0] - 0.14), nigK(s, A, T[0] - 0.14), 26, 0.12); if (s < T[0] + 0.2) return gh(s);
  const hang = z => gh(T[0] + 0.16).map((c, i) => ({ x: c.x - 3 * i * nigE(z, T[0] + 0.2, T[0] + 0.5), y: c.y + 2 * Math.sin(z * 5 + i * 0.9), an: c.an + 3 * Math.sin(z * 4 + i) })); if (s < B) return hang(s); if (s < T[1] - 0.14) return mix(hang(B), gh(T[1] - 0.14), nigK(s, B, T[1] - 0.14), -14, 0.1); if (s < T[1] + 0.2) return gh(s); if (s < T[1] + 0.42) return mix(gh(T[1] + 0.16), own(T[1] + 0.44), nigK(s, T[1] + 0.2, T[1] + 0.42), 40, 0.14); return null;
}
const nigLateDraw = (q, S) => { const L = nigLateAt(S.a, S.st, S.s); if (!L) return; const c = S.st.T.some(T => S.s > T - 0.14 && S.s < T + 0.12); if (!c) for (let i = 0; i < 4; i++) shrThread(q, L[i], L[i + 1], S.t, 0.5); L.forEach((p, i) => nigPiece(q, p.x, p.y, p.an, i)); };
const nigPiece = (q, x, y, an, i, al) => shrLoose(q, x, y, an, i === 4, al);
NIG_FRONTS.late = nigLateDraw;
NIG_FX.late = (V, a, st, X) => {
  const o = { x: st.g.x + 62, gy: st.g.y - a.actor.y, dt: NIG_LATE }; X.play('shrDrawS', 0.2); st.A.forEach((A, i) => { X.arc('h' + i, A - 0.1, A + 0.05, T => (i ? null : nigBlade(nigPt(a, T, true))), { tail: 0.12 }); X.play(i ? 'nigArm' : 'shrFive', A - 0.05); X.at('gl' + i, st.T[i] - 0.2, T => { Sfx.play('shrDrawS', T - X.t); const L = nigLateAt(a, st, st.T[i] - 0.14); Fx.kind('shrGlint', { x: L[4].x, y: L[4].y, r: 17, t0: T, life: 0.2 }); }); X.arc('s' + i, st.T[i] - 0.12, st.T[i] + 0.14, T => nigBlade(nigPt(a, T, true, o))); });
  st.T.forEach((T, i) => X.at('hit' + i, T, W => { const c = nigHitAt(a, X.B[i]); if (c && X.live(i)) nigGash(c, W, i ? -2.5 : 2.6, i > 0); })); X.play('shrCatch', st.T[1] + 0.42);
};
// ---------------------------------------------------------------- Five Steps: thrown out in front of him, up them, and they catch up with his hand
function nigStepAt(a, st, i, s) {
  const y0 = a.actor.y, on = st.on[i], T = st.T[0] + SHR_CLK[i] - (i === 4 ? 0.16 : 0), th = 0.44 + 0.03 * i, go = T - 0.24, Q = z => { const P = nigPt(a, a.t0 + z, true), c = P.G.pc[i], q = P.w(castAt(c, c.a)(SHR_PL / 2)); return { x: q.x, y: q.y, an: 180 - c.a }; };
  if (s < th || s >= T) return null; const dip = s > on ? 4 * Math.exp(-(s - on) * 9) * Math.sin(Math.min(Math.PI, (s - on) * 16)) : 0, R = { x: st.X[i], y: y0 + st.gy * i / 4 - st.Z[i] + 5 + dip + 1.5 * Math.sin(s * 4 + i), an: 180 + 5 * Math.sin(i * 2.1) }; if (s < th + 0.2) { const P = Q(th), k = 1 - Math.pow(1 - (s - th) / 0.2, 3); return { x: lerp(P.x, R.x, k), y: lerp(P.y, R.y, k) - 14 * 4 * k * (1 - k), an: P.an + (360 + R.an - P.an) * k, hot: 1 - k }; }
  if (s < go) return R; const P = Q(s), k = Math.pow(nigK(s, go, T), 1.6), d = ((P.an - R.an) % 360 + 540) % 360 - 180; return { x: lerp(R.x, P.x, k) + 30 * 4 * k * (1 - k), y: lerp(R.y, P.y, k), an: R.an + (d + 360) * k, hot: 0.5 + 0.5 * k, from: R };
}
// a flat piece of night, lying in the air: x, y the middle of its top · k how far it's opened · hot: somebody's just stepped on it
function nigPlank(q, S, x, y, k, hot = 0) {
  if (k <= 0) return; const C = nigSky(S.p ? 'arnightup' : 'arnight', 'c'); x = Math.round(x); y = Math.round(y); const at = (L, dy = 0) => L.map(p => [x + p[0] * k, y + p[1] * Math.min(1, 0.3 + k) + dy]), T = at([[-37, 2], [-15, -5], [9, -4], [22, -6], [29, -2], [25, 1], [30, 4], [11, 6], [-13, 5]]);
  // (how thick it is, and what hangs off the bottom of it)
  const U = [[-37, 2], [-13, 5], [11, 6], [30, 4], [24, 9], [13, 10], [7, 17], [2, 10], [-8, 9], [-13, 14], [-17, 8]].map(p => [x + p[0] * k, y + p[1] * k]); nigPoly(q, nigSky(S.p ? 'arnightup' : 'arnight', 'b'), U, {}); for (let i = 3; i < U.length; i++) nigLn(q, U[i], U[(i + 1) % U.length], SHX[i & 1 ? 5 : 4], 1);
  nigPoly(q, C, T, { dy: -70 }); for (let i = 0; i < T.length; i++) nigLn(q, T[i], T[(i + 1) % T.length], hot > 0.3 ? SHX[0] : i > 4 ? SHX[1] : i === 2 ? SHX[4] : SHX[3], i > 4 && hot > 0.3 ? 2 : 1);
}
NIG_BACKS.steps = (q, S) => {
  for (let i = 0; i < 5; i++) { const p = nigStepAt(S.a, S.st, i, S.s), on = S.st.on[i]; if (!p) continue; if (p.from) for (let k = 1; k < 8; k++) { const o = nigStepAt(S.a, S.st, i, S.s - 0.014 * k); if (o) { q.fillStyle = SHX[clamp(k - 1, 0, 5)]; q.fillRect(Math.round(o.x) - 3, Math.round(o.y) - 1, 7 - (k >> 1), 3); } } else { const z = 0.47 + 0.03 * i, go = S.st.T[0] + SHR_CLK[i] - (i === 4 ? 0.16 : 0) - 0.24; nigPlank(q, S, p.x, p.y + 1, nigE(S.s, z + 0.12, z + 0.26) * (1 - nigE(S.s, go - 0.12, go)), S.s > on ? Math.exp(-(S.s - on) * 7) : 0); } nigPiece(q, p.x, p.y, p.an, i); }
};
NIG_FX.steps = (V, a, st, X) => {
  const T = st.T[0]; X.play('shrDrawS', 0.16); X.play('shrLet', 0.46); st.on.forEach((s, i) => X.at('on' + i, s, W => { Sfx.play('nigStep', W - X.t, { i }); const p = nigStepAt(a, st, i, s + 0.01) || { x: st.X[i], y: a.actor.y - st.Z[i] }; Fx.sparks({ x: p.x, y: p.y, dx: 0.4, dy: -0.6, n: 5, speed: 60, t0: W, tones: SHX.slice(1, 5) }); })); X.play('shrLeap', st.up);
  SHR_CLK.forEach((d, i) => X.at('ck' + i, T + d - (i === 4 ? 0.16 : 0), W => { Sfx.play('shrClack', W - X.t, { i }); const P = nigPt(a, a.t0 + T + d, true), g = P.w(P.G.pc[Math.max(0, i - 1)]); Fx.sparks({ x: g.x, y: g.y, dx: 0.6, dy: -0.8, n: 5, speed: 80, t0: W, tones: SHX.slice(0, 4) }); }));
  X.arc('c', T - 0.13, T + 0.14, W => nigBlade(nigPt(a, W, true)), { tail: 0.2 }); X.play('shrRush', T - 0.36); X.at('hit', T, W => { const c = nigHitAt(a, X.B[0]); if (c && X.live(0)) { nigGash(c, W, 2.36, true, { L: 74, w: 8 }); for (const d of [-1, 1]) Fx.dust({ x: c.x + 20, y: c.fy, dir: d, n: 8, t0: W }); } });
};
// ---------------------------------------------------------------- Change Hands: it comes apart halfway round, runs across his back, and comes at them from the other side
function nigRun(q, a, s0, s1, s, back) { const z = (s - s0) / (s1 - s0); if (z < 0 || z > 3.4) return; const A = nigPt(a, a.t0 + s0, true), B = nigPt(a, a.t0 + s1, true), p0 = A.w(A.G.grip), p1 = B.w(B.G.grip), m = A.w({ x: A.G.x - 15, y: A.G.y - 34 }); for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) { const j = clamp(z * 1.5 - 0.11 * i - 0.05 * k, 0, 1); if (j <= 0 || j >= 1) continue; const x = (1 - j) * (1 - j) * p0.x + 2 * j * (1 - j) * m.x + j * j * p1.x, y = (1 - j) * (1 - j) * p0.y + 2 * j * (1 - j) * m.y + j * j * p1.y; if (k === 0) nigPiece(q, x, y, 180 + 200 * j + 30 * i, i); else { q.fillStyle = SHX[clamp(k >> 1, 0, 4)]; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, k < 4 ? 3 : 2, k < 3 ? 3 : 2); } } }
NIG_LANES.hands = (q, S) => { for (const T of S.T) nigRun(q, S.a, T - 0.125, T - 0.05, S.s); };
NIG_FX.hands = (V, a, st, X) => {
  X.play('shrRush', st.T[0] - 0.66); X.at('dst', st.T[0] - 0.3, W => Fx.dust({ x: X.v.x, y: X.v.y, dir: 1, n: 5, t0: W }));
  st.T.forEach((T, i) => { const f = W => { const P = nigPt(a, W, true); return P.p.ln > 3.5 ? nigBladeF(P) : null; }; X.play('shrFive', T - 0.18); X.arc('a' + i, T - 0.17, T - 0.095, f, { tail: 0.13 }); X.play('nigSwap', T - 0.1); X.arc('b' + i, T - 0.045, T + 0.1, f, { tail: 0.17 }); X.at('hit' + i, T, W => { const c = nigHitAt(a, X.B[i]); if (c && X.live(i)) nigGash(c, W, i ? 2.7 : -2.75, i > 0); }); });
};
// ---------------------------------------------------------------- The Ladle: his five go up, and join two that were there already
// where its seven stars are, from who it's for: the bowl over their head, the handle away from him. t: how far it's tipped (0 .. 1)
const NIG_DIP = [[-38, -4], [-31, 30], [19, 34], [27, 1], [58, -9], [84, -23], [116, -26]];
function nigDipAt(g, k) { const cx = g.x + 6, cy = 112, a = -1.18 * k, c = Math.cos(a), n = Math.sin(a); return NIG_DIP.map(([x, y]) => { const X = x - 27, Y = y - 1; return { x: cx + 27 + X * c - Y * n - 6 * k, y: cy + 1 + X * n + Y * c - 6 * k }; }); }
const nigPourT = st => ({ go: st.tip + 0.34, at: st.T[0] });
NIG_BACKS.ladle = (q, S) => {
  const st = S.st, s = S.s, g = S.g, a = S.a, end = st.T[0] + 0.3, k = nigE(s, st.tip, st.tip + 0.42), D = nigDipAt(g, k), up = 0.58; if (s < up || s > end + 0.42) return; const mine = [1, 2, 3, 4, 5], arr = i => 0.84 + 0.12 * i, out = nigK(s, end, end + 0.4);
  // the bowl fills: night, up to its rim
  const fill = nigE(s, 1.5, st.tip - 0.05) * (1 - nigE(s, st.tip + 0.34, st.T[0] + 0.1)); if (fill > 0.02 && !out) { const C = nigSky(S.p ? 'arnightup' : 'arnight', 'c'), Q = [D[0], D[1], D[2], D[3]], y0 = Math.min(...Q.map(p => p.y)), y1 = Math.max(...Q.map(p => p.y)), top = lerp(y1, y0 + 3, fill); for (let y = Math.ceil(top); y < y1; y++) { const X = []; for (let i = 0; i < 4; i++) { const p = Q[i], r = Q[(i + 1) % 4]; if ((p.y > y) !== (r.y > y)) X.push(p.x + (r.x - p.x) * (y - p.y) / (r.y - p.y)); } if (X.length > 1) nigRow(q, C, y, Math.min(...X) + 1, Math.max(...X) - 1, -60, 0); } q.fillStyle = SHX[1]; for (let x = -40; x < 40; x++) if (hash2(x + 50, Math.floor(s * 9), 9406) > 0.6) q.fillRect(Math.round(g.x + x * 0.6), Math.round(top) - 1, 1, 1); }
  const seg = (A, B, z) => { if (z <= 0) return; const n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y) * z); for (let i = 0; i < n; i++) { const u = i / n * z; if (out && hash2(i, 7, 9407) < out) continue; q.fillStyle = i > n - 4 && z < 1 ? SHX[0] : (i >> 1) % 5 === 4 ? SHX[4] : SHX[2]; q.fillRect(Math.round(lerp(A.x, B.x, u)), Math.round(lerp(A.y, B.y, u)), 1, 1); } }, ln = [[6, 5], [5, 4], [4, 3], [3, 2], [2, 1], [1, 0], [0, 3]]; ln.forEach(([i, j], n) => seg(D[i], D[j], nigK(s, 1.02 + 0.07 * n, 1.14 + 0.07 * n)));
  D.forEach((p, i) => { const m = mine.indexOf(i); if (m < 0) { const on = nigK(s, 0.9, 1.05); shrStar(q, p.x, p.y, (4 + 5 * on) * (1 - out), S.t, 1 - on); return; } const h = arr(m); if (s < h) { const P = nigPt(a, a.t0 + up, true), o = P.w(P.G.pc[m]), z = nigK(s, up + 0.02 * m, h), e = 1 - Math.pow(1 - z, 2.4); for (let j = 0; j < 8; j++) { const w = Math.max(0, e - 0.03 * j); q.fillStyle = SHX[clamp(j >> 1, 0, 5)]; q.fillRect(Math.round(lerp(o.x, p.x, w)), Math.round(lerp(o.y, p.y, w) - 24 * w * (1 - w)), 2, 2); } nigPiece(q, lerp(o.x, p.x, e), lerp(o.y, p.y, e) - 24 * e * (1 - e), 180 + 540 * e, m); return; } const f = Math.max(0, 1 - (s - h) / 0.25); shrStar(q, p.x, p.y, (9 + 13 * f + Math.sin(s * 6 + i)) * (1 - out), S.t, 0); });
};
// what comes out of it: a long pour of night, and it breaks on whoever's under it
NIG_LANES.ladle = (q, S) => {
  const st = S.st, s = S.s, g = S.g, { go, at } = nigPourT(st), z = s - go; if (z < 0 || s > at + 0.62) return; const D = nigDipAt(g, 1), lip = { x: D[0].x + 2, y: D[0].y + 2 }, gx = g.x, y1 = g.y - 30, k = clamp(z / (at - go), 0, 1), head = lerp(lip.y, y1, k * k), tail = s > at ? lerp(lip.y, g.y - 2, Math.pow(nigK(s, at, at + 0.26), 1.4)) : lip.y, C = nigSky(S.p ? 'arnightup' : 'arnight', 'c'); q.imageSmoothingEnabled = false;
  const cx = y => { const u = clamp((y - lip.y) / (y1 - lip.y), 0, 1.3); return lerp(lip.x, gx, Math.min(1, Math.pow(u, 0.6))) + 2.4 * Math.sin(y * 0.09 - s * 22); }, end = s > at ? g.y - 1 : head; for (let y = Math.round(tail); y < end; y++) { const u = clamp((y - lip.y) / (y1 - lip.y), 0, 1.3), w = (13 + 4.2 * Math.sin(y * 0.14 - s * 30) + (s > at ? 0 : 9 * Math.exp(-Math.pow((head - y - 12) / 12, 2)))) * (s <= at && head - y < 6 ? Math.sqrt((head - y) / 6) : 1) * (0.7 + 0.4 * u) * (s > at ? Math.min(1, Math.sqrt((y - tail) / 46)) * (1 - 0.75 * nigK(s, at, at + 0.26)) : 1), x = cx(y); nigRow(q, C, y, x - w, x + w, s * -260 % 90 - 40); }
  if (s > at) { const m = s - at, r = 34 * (1 - Math.exp(-m * 12)), al = 1 - m / 0.62; for (let j = -5; j <= 5; j++) { const w = r * Math.sqrt(1 - (j / 5.6) ** 2); for (let x = -w; x <= w; x++) if (bayer(Math.round(gx + x), g.y + j) < al * 1.1) { q.fillStyle = Math.abs(x) > w - 2 ? SHX[3] : hash2(Math.round(x), j, 9408) > 0.95 ? '#ffffff' : hash2(Math.round(x) >> 2, j, 9408) > 0.5 ? '#1d3068' : '#0a1028'; q.fillRect(Math.round(gx + x), Math.round(g.y + 1 + j), 1, 1); } } for (let i = 0; i < 26; i++) { const h = c => hash2(i, c, 9409), d = i & 1 ? 1 : -1, vx = d * (40 + 120 * h(1)), vy = -(70 + 130 * h(2)), x = gx + vx * m, y = g.y - 16 + vy * m + 420 * m * m; if (y > g.y + 4) continue; const l = 1 + Math.round(3 * h(3)); q.fillStyle = i % 4 === 0 ? '#ffffff' : i % 4 === 1 ? '#7c9ad8' : i % 4 === 2 ? '#2a4284' : SHX[3]; q.fillRect(Math.round(x), Math.round(y), l, l); } }
};
NIG_FX.ladle = (V, a, st, X) => {
  X.play('shrHum', 0.2, { dur: 0.5 }); X.play('shrLet', 0.56); for (let i = 0; i < 5; i++) X.play('nigStar', 0.84 + 0.12 * i, { i }); X.play('nigFillS', 1.5, { dur: st.tip - 1.5 }); X.play('nigPour', st.tip + 0.3); X.at('hit', st.T[0], W => { const c = nigHitAt(a, X.B[0]); if (c && X.live(0)) { V.shake = { t0: W, amp: 5, dir: 0, len: 0.3 }; V.lights.push({ x: c.x, y: c.y, r: 130, col: [150, 180, 255], a: 0.6, t0: W, life: 0.4 }); } });
  for (let i = 0; i < 5; i++) X.play('shrClack', st.T[0] + 0.62 + 0.04 * i, { i });
};
