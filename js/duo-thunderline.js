'use strict';
// THUNDERLINE (2026-12-27, docs/plan/89-pair-moves-storm.md): Sophie and Tess. Lightning runs down a line of arrows, gets up, and it's a stag, and they ride
// it. Built on js/pairkit.js. The keys at the start, the place (js/pairthunder.js, stormridge), the lines and the damage are as they were.
const THL_BODY = ['#050716', '#0a0e2a', '#111a46', '#1a2c6c', '#2a4a9c', '#4676cc', '#7eb2f0', '#cfeaff'], THL_GOLD = ['#24140e', '#5e3616', '#a86c1e', '#e6ac36', '#ffdc72', '#fff6cc'];

// ---------------------------------------------------------------- the stag
// An animal with bones, worked out from the side (x forward, y up, its shoulders 100 high) with its left and right legs apart in depth, turned a little
// toward us. Its body is storm cloud: muscles as solid lumps with a light side, dark inside, the fur lying the way fur lies. One bolt runs through all of
// it, hoof to haunch to flank to neck, and out of the top of its head as antlers.
// a pose: y how high its middle is (null: its lowest hoof stands on the floor), p nose up, f how far the hips are tucked under, n1 n2 the two halves of the
// neck, h the way the nose points, t the tail, and a leg each: how upper leg, lower leg, shank and foot hang, in degrees from straight down, forward positive
const THL_STAND = { y: null, air: 0, lv: 1, p: 0, f: 0, n1: 52, n2: 66, h: -16, t: -50, ear: 0, LF: [-38, 4, 1, 34], RF: [-33, 9, 4, 34], LH: [30, -43, 5, 30], RH: [22, -50, -4, 28] };
const THL_POSES = {
  stand: THL_STAND,
  // lying down, its legs folded under it, its head along the ground
  lie: { y: 25, air: 0, lv: 0, p: 2, f: 0.5, n1: 8, n2: -14, h: -18, t: -70, ear: -20, LF: [-52, 68, -104, -110], RF: [-44, 74, -98, -110], LH: [74, -72, 82, 70], RH: [66, -78, 80, 70] },
  // up on its back legs first, its knees still on the ground, the way they get up
  rump: { y: null, air: 0, lv: 1, p: -19, f: 0.3, n1: 20, n2: 6, h: -40, t: -30, ear: -10, LF: [-38, 22, -88, -100], RF: [-30, 30, -80, -100], LH: [28, -48, 8, 30], RH: [14, -56, -8, 26] },
  // one front foot planted, pushing up
  push: { y: null, air: 0, lv: 1, p: -7, f: 0.2, n1: 34, n2: 30, h: -34, t: -40, ear: 0, LF: [-20, 24, 20, 46], RF: [-34, 4, -70, -90], LH: [30, -46, 4, 32], RH: [18, -54, -6, 28] },
  // right up on its back legs
  rear: { y: null, air: 0, lv: 0, p: 40, f: 0.9, n1: 70, n2: 62, h: -4, t: -80, ear: -30, LF: [6, 78, -34, -50], RF: [26, 96, 2, -20], LH: [54, -26, 26, 44], RH: [40, -40, 10, 36] },
  slam: { y: null, air: 0, lv: 1, p: -9, f: -0.1, n1: 26, n2: 12, h: -58, t: -10, ear: -30, LF: [-30, 16, 14, 60], RF: [-22, 24, 20, 62], LH: [44, -36, 20, 44], RH: [34, -46, 8, 40] },
  // its head down, the antlers pointing at them
  low: { y: null, air: 0, lv: 1, p: -6, f: 0.15, n1: 12, n2: -20, h: -74, t: -20, ear: -40, LF: [-42, 0, -2, 30], RF: [-20, 24, 20, 50], LH: [36, -42, 10, 36], RH: [10, -56, -14, 20] },
  // sat back on its haunches, about to go
  coil: { y: null, air: 0, lv: 1, p: 7, f: 0.9, n1: 14, n2: -18, h: -70, t: -60, ear: -50, LF: [-28, 20, 14, 44], RF: [-8, 40, 30, 44], LH: [66, -44, 34, 50], RH: [54, -54, 22, 46] },
  // off the end of the ridge: stretched out, going up
  leap: { y: 100, air: 0, lv: 0, p: 24, f: -0.55, n1: 34, n2: 14, h: -34, t: 10, ear: -50, LF: [12, 82, 34, 0], RF: [0, 66, -20, -50], LH: [-16, -62, -56, -60], RH: [-6, -52, -46, -50] },
};
// a gallop, one leg from when it comes down: four angles, by how much of the stride has gone
const THL_FORE = [[0, -18, 34, 34, 56], [0.08, -26, 14, 14, 66], [0.16, -34, -9, -8, 66], [0.25, -42, -32, -34, 12], [0.34, -48, -36, -74, -66], [0.46, -44, 2, -108, -104], [0.59, -28, 46, -78, -84], [0.73, -12, 68, -4, -26], [0.87, -10, 56, 44, 16]];
const THL_HIND = [[0, 50, -8, 34, 52], [0.09, 38, -26, 18, 64], [0.18, 20, -44, -4, 62], [0.28, 2, -50, -32, 10], [0.37, -4, -60, -50, -44], [0.48, 14, -76, -20, -78], [0.62, 46, -66, 6, -62], [0.77, 66, -38, 24, -14], [0.9, 62, -14, 42, 26]];
const thlLoop = (K, u) => { u -= Math.floor(u); const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > u) i--; const g = j => { const m = ((j % n) + n) % n, w = Math.floor(j / n); return [K[m][0] + w, K[m]]; }, [t0, a] = g(i - 1), [t1, b] = g(i), [t2, c] = g(i + 1), [t3, d] = g(i + 2), h = t2 - t1, s = (u - t1) / h, s2 = s * s, s3 = s2 * s, o = []; for (let k = 1; k < 5; k++) { const m1 = (c[k] - a[k]) / (t2 - t0) * h, m2 = (d[k] - b[k]) / (t3 - t1) * h; o.push((2 * s3 - 3 * s2 + 1) * b[k] + (s3 - 2 * s2 + s) * m1 + (3 * s2 - 2 * s3) * c[k] + (s3 - s2) * m2); } return o; };
// u: strides. Back feet, back foot, stretch, front foot, front foot, gather. low: 0 .. 1, its head down
const thlGallop = (u, low = 0) => { const c = Math.cos((u - 0.1) * TAU), s = Math.sin((u - 0.1) * TAU), a = 7 * Math.max(0, Math.sin((u - 0.3) * TAU * 2 - 0.4)); return { y: null, air: thlAir(u), lv: 0, p: 1 + 6 * s, f: 0.12 + 0.62 * Math.cos((u + 0.02) * TAU), n1: lerp(34, 12, low) - 7 * s, n2: lerp(26, -14, low) - 9 * s, h: lerp(-30, -72, low) + 5 * s, t: 2 + 14 * c, ear: -50, LH: thlLoop(THL_HIND, u), RH: thlLoop(THL_HIND, u + 0.11), LF: thlLoop(THL_FORE, u - 0.42), RF: thlLoop(THL_FORE, u - 0.55) }; };
// how far off the ground its lowest hoof is: twice a stride it isn't touching at all
const thlAir = u => { u -= Math.floor(u); const b = (a, z, h) => u > a && u < z ? h * Math.sin((u - a) / (z - a) * Math.PI) : 0; return b(0.27, 0.43, 5) + b(0.8, 0.91, 9); };
const thlMix = (A, B, k) => { if (k <= 0) return A; if (k >= 1) return B; const o = {}; for (const q in A) { const a = A[q], b = B[q]; o[q] = Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : a == null || b == null ? (k < 0.5 ? a : b) : lerp(a, b, k); } if (A.y == null !== (B.y == null)) { const ya = A.y == null ? thlBones(A).y : A.y, yb = B.y == null ? thlBones(B).y : B.y; o.y = lerp(ya, yb, k); } return o; };
// its bones in a pose: every joint, [x, y, z]
function thlBones(P) {
  const R = (a, x, y) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [x * c - y * s, x * s + y * c]; }, at = (o, a, x, y, z = 0) => { const r = R(a, x, y); return [o[0] + r[0], o[1] + r[1], z]; };
  const go = y0 => {
    const qa = P.p + P.f * 26, root = [0, y0], C = at(root, P.p, 22, 0), L = at(root, P.p, -6, P.f * 5), Q = at(L, qa, -26, 0), B = { root, C, L, Q, ca: P.p, qa, y: y0 };
    const leg = (o, an, len, z) => { const J = [[o[0], o[1], z]]; let p = o; for (let i = 0; i < len.length; i++) { const a = an[i] * D2R; p = [p[0] + Math.sin(a) * len[i], p[1] - Math.cos(a) * len[i], z]; J.push(p); } return J; };
    const Sp = at(C, P.p, 15, -11), Hp = at(Q, qa, -2, 1); B.LF = leg(Sp, P.LF, [16, 25, 22, 8], 10); B.RF = leg(Sp, P.RF, [16, 25, 22, 8], -10); B.LH = leg(Hp, P.LH, [26, 30, 27, 8], 10); B.RH = leg(Hp, P.RH, [26, 30, 27, 8], -10);
    const N0 = at(C, P.p, 11, 9), N1 = at(N0, P.n1, 24, 0), N2 = at(N1, P.n2, 21, 0); Object.assign(B, { N0, N1, N2, na: P.n1, nb: P.n2, ha: P.h, H: at(N2, P.h, 3, 1) }); return B;
  };
  let y0 = P.y == null ? 0 : P.y, B, pp = P.p; const low = ks => { let m = 1e9; for (const k of ks) for (const j of B[k].slice(1)) m = Math.min(m, j[1] - 2.6); return m; }; B = go(y0);
  if (P.y == null) { if (P.lv) { P = Object.assign({}, P); for (let i = 0; i < 4; i++) { P.p += Math.atan2(low(['LH', 'RH']) - low(['LF', 'RF']), 62) / D2R * P.lv * 0.9; B = go(y0); } } y0 = (P.air || 0) - low(['LF', 'RF', 'LH', 'RH']); B = go(y0); } B.at = at; return B;
}

// ---- the sheet it is drawn on
const THL_SH = { W: 560, H: 470, OX: 260, OY: 420 };
function thlSheet() { const S = THL_SH; if (!S.D) { S.c = document.createElement('canvas'); S.c.width = S.W; S.c.height = S.H; S.g = S.c.getContext('2d', { willReadFrequently: true }); S.im = S.g.createImageData(S.W, S.H); S.D = new Uint32Array(S.im.data.buffer); const n = S.W * S.H; S.Z = new Float32Array(n); S.A = new Float32Array(n); S.M = new Float32Array(n); S.U = new Float32Array(n); S.V = new Float32Array(n); S.I = new Uint8Array(n); S.K = new Uint8Array(n); S.a = new Float32Array(n); S.b = new Float32Array(n); } S.D.fill(0); S.Z.fill(-1e9); S.I.fill(0); S.K.fill(0); S.x0 = 1e9; S.y0 = 1e9; S.x1 = -1; S.y1 = -1; return S; }
const thlGrow = (S, a, b, c, d) => { if (a < S.x0) S.x0 = Math.max(0, a); if (b < S.y0) S.y0 = Math.max(0, b); if (c > S.x1) S.x1 = Math.min(S.W - 1, c); if (d > S.y1) S.y1 = Math.min(S.H - 1, d); };
// one group of muscles, melted together. caps: [x0, y0, z0, r0, x1, y1, z1, r1, seed], in sheet pixels. K: how softly
function thlFlesh(S, id, caps, K, lift = 0) {
  const W = S.W, { A, M, a: U, b: V } = S; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const c of caps) { const R = Math.max(c[3], c[7]) + 1; x0 = Math.min(x0, c[0] - R, c[4] - R); x1 = Math.max(x1, c[0] + R, c[4] + R); y0 = Math.min(y0, c[1] - R, c[5] - R); y1 = Math.max(y1, c[1] + R, c[5] + R); }
  x0 = Math.max(1, x0 | 0); y0 = Math.max(1, y0 | 0); x1 = Math.min(W - 2, Math.ceil(x1)); y1 = Math.min(S.H - 2, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return; const wd = 2.77 / K; for (let y = y0; y <= y1; y++) A.fill(-1e9, y * W + x0, y * W + x1 + 1);
  for (const [ax, ay, az, ar, bx, by, bz, br, sd] of caps) {
    const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey, L = Math.sqrt(L2) || 1, R = Math.max(ar, br), a0 = Math.max(y0, Math.floor(Math.min(ay - ar, by - br))), a1 = Math.min(y1, Math.ceil(Math.max(ay + ar, by + br))), b0 = Math.max(x0, Math.floor(Math.min(ax - ar, bx - br))), b1 = Math.min(x1, Math.ceil(Math.max(ax + ar, bx + br)));
    for (let y = a0; y <= a1; y++) for (let x = b0, i = y * W + b0; x <= b1; x++, i++) {
      const px = x + 0.5 - ax, py = y + 0.5 - ay, s = (px * ey - py * ex) / L; if (s > R || s < -R) continue; let t = L2 ? (px * ex + py * ey) / L2 : 0; const tt = t; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = ar + (br - ar) * t, qx = px - ex * t, qy = py - ey * t, d = r * r - qx * qx - qy * qy; if (d <= 0) continue;
      const h = Math.sqrt(d) * 0.9 + az + (bz - az) * t; const o = A[i], g = h > o ? h - o : o - h; if (h > M[i] || o < -1e8) { M[i] = h; U[i] = tt * L + sd * 37; V[i] = s + sd * 11; } A[i] = (h > o ? h : o) + (g < wd ? (wd - g) * (wd - g) / (4 * wd) : 0);
    }
  }
  const { Z, I } = S; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (A[i] > -1e8) { const h = A[i] + lift; if (h > Z[i]) { Z[i] = h; I[i] = id; S.U[i] = U[i]; S.V[i] = V[i]; } } thlGrow(S, x0, y0, x1, y1);
}
const THL_XS = new Float64Array(64);
function thlPoly(S, P, c) { const W = S.W, D = S.D, n = P.length; let a = 1e9, b = -1e9; for (const p of P) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; } a = Math.max(0, Math.ceil(a - 0.5)); b = Math.min(S.H - 1, Math.floor(b - 0.5)); const X = THL_XS; for (let y = a; y <= b; y++) { const Y = y + 0.5; let m = 0; for (let i = 0; i < n; i++) { const p = P[i], r = P[i + 1 < n ? i + 1 : 0]; if ((p[1] <= Y) !== (r[1] <= Y)) { const v = p[0] + (Y - p[1]) / (r[1] - p[1]) * (r[0] - p[0]); let j = m++; while (j > 0 && X[j - 1] > v) { X[j] = X[j - 1]; j--; } X[j] = v; } } for (let i = 0; i + 1 < m; i += 2) { const x0 = Math.max(0, Math.round(X[i])), x1 = Math.min(W, Math.round(X[i + 1])); if (x1 > x0) { D.fill(c, y * W + x0, y * W + x1); thlGrow(S, x0, y, x1, y); } } } }
// a line of a bolt on the sheet: straight pieces with hard corners, w0 thick at its start, w1 at its end. L: [width added, share of the width, colour, shift] from the outside in
function thlZig(S, P, w0, w1, L, ok) {
  const n = P.length - 1, W = S.W, D = S.D; let len = 0; const at = [0]; for (let i = 0; i < n; i++) at.push(len += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]));
  for (const [m, k, c, sh] of L) for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], v = Math.abs(dy) >= Math.abs(dx), N = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); for (let j = 0; j <= N; j++) { const u = j / N, q = lerp(at[i], at[i + 1], u) / (len || 1), w = lerp(w0, w1, q) * k + (q > 0.96 ? m * 0.4 : m); if (w < 0.6) continue; const wi = Math.max(1, Math.round(w)), x = Math.round(a[0] + dx * u - (v ? wi / 2 : 0) + (v ? sh : 0)), y = Math.round(a[1] + dy * u - (v ? 0 : wi / 2) + (v ? 0 : sh)); if (x < 1 || y < 1 || x > W - 12 || y > S.H - 12) continue; const st = v ? 1 : W; for (let z = 0, r = y * W + x; z < wi; z++, r += st) { if (ok && !ok[S.I[r]]) continue; if (c) D[r] = c; else if (S.K[r] < 5) { const t = S.K[r] + 1; S.K[r] = t + 16; D[r] = Duo.ramp(THL_BODY)[t]; } } } }
  for (const p of P) thlGrow(S, p[0] - w0 - 2 | 0, p[1] - w0 - 2 | 0, p[0] + w0 + 2 | 0, p[1] + w0 + 2 | 0);
}
// THE STAG on the sheet. P: a pose; o: sc (how big), yaw (turned toward us, degrees), t, wind (how hard its mane blows back), horn (0 .. 1 how far the
// antlers have grown), ink (one flat colour: no shading), hornInk (the antlers' own), R (its colours)
function thlStag(P, o = {}) {
  const S = thlSheet(), B = thlBones(P), sc = o.sc || 1.35, yw = (o.yaw == null ? 16 : o.yaw) * D2R, cy = Math.cos(yw), sy = Math.sin(yw), T = o.t || 0, f = Math.floor(T * 12 + 1e-6), wind = o.wind || 0, C = Duo.ramp(o.R || THL_BODY), G = Duo.ramp(o.G || THL_GOLD), W = S.W, D = S.D, OX = S.OX, OY = S.OY;
  const X = p => OX + (p[0] * cy + (p[2] || 0) * sy) * sc, Y = p => OY - p[1] * sc, Zd = p => ((p[2] || 0) * cy + p[0] * sy * 0.5) * sc, sc2 = p => [X(p), Y(p)], { at } = B;
  const cap = (a, r, b, q, sd = 0) => [X(a), Y(a), Zd(a), r * sc, X(b), Y(b), Zd(b), q * sc, sd], ch = (x, y, z) => at(B.C, B.ca, x, y, z), pv = (x, y, z) => at(B.Q, B.qa, x, y, z), hd = (x, y, z) => at(B.H, B.ha, x, y, z);
  const fore = (J, n) => { const z = J[0][2], el = J[1], k = at(J[2], 0, 0, 0, z); return [cap(ch(2, 12, z * 0.7), 6, J[0], 10.5, n), cap(J[0], 10, el, 8.4, n + 1), cap(el, 7.8, J[2], 4.3, n + 2), cap(k, 4.6, k, 4.6, n + 3), cap(J[2], 3.6, J[3], 3, n + 4), cap(J[3], 3.9, J[3], 3.9, n + 5), cap(J[3], 3.2, J[4], 3.2, n + 6)]; };
  const hind = (J, n) => { const z = J[0][2], hk = J[2]; return [cap(pv(4, 6, z * 0.7), 11, J[0], 15, n), cap(J[0], 15.5, J[1], 10.5, n + 1), cap(pv(-13, 0, z * 0.7), 9, [lerp(J[1][0], hk[0], 0.45), lerp(J[1][1], hk[1], 0.45), z], 6, n + 7), cap(J[1], 9.6, hk, 4.6, n + 2), cap(hk, 4.8, hk, 4.8, n + 3), cap(hk, 4, J[3], 3.1, n + 4), cap(J[3], 4, J[3], 4, n + 5), cap(J[3], 3.3, J[4], 3.3, n + 6)]; };
  // far side first: it is only covered by what's nearer
  thlFlesh(S, 1, fore(B.RF, 1), 0.5, -14 * sc); thlFlesh(S, 2, hind(B.RH, 11), 0.5, -16 * sc);
  thlFlesh(S, 3, [cap(ch(2, -3, 0), 21.5, ch(-22, -2, 0), 19.5, 21), cap(ch(4, 13, 0), 9, ch(-14, 10.5, 0), 9, 22), cap(ch(17, -5, 0), 14, ch(20, 1, 0), 12.5, 23), cap(ch(-22, -1, 0), 18.5, pv(4, 1, 0), 15.5, 24), cap(pv(8, 5, 0), 14, pv(-13, 3, 0), 11.5, 25), cap(pv(-13, 5, 0), 7, pv(-20, 3, 0), 4, 26)], 0.3, 0);
  thlFlesh(S, 4, hind(B.LH, 31), 0.42, 3 * sc); thlFlesh(S, 5, fore(B.LF, 41), 0.42, 4 * sc);
  const nm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), 0], up = (o, a, d) => at(o, a, 0, d);
  thlFlesh(S, 6, [cap(up(B.N0, B.na, 0), 18, up(B.N1, B.na, -1), 13.5, 51), cap(up(B.N1, B.nb, -1), 13.5, up(B.N2, B.nb, 0), 9.2, 52), cap(up(B.N0, B.na, -12), 12, up(B.N1, B.nb, -10), 9, 53)], 0.4, 6 * sc);
  thlFlesh(S, 7, [cap(hd(-1, 0, 0), 9, hd(5, -0.5, 0), 7.6, 61), cap(hd(5, 0.4, 0), 6.8, hd(24, -3.4, 0), 4.3, 62), cap(hd(2, -5, 0), 6, hd(18, -7, 0), 3.4, 63), cap(hd(24, -4, 0), 4.6, hd(26, -4.6, 0), 4, 64)], 0.7, 14 * sc);
  if (o.under !== 0) thlLocks(S, B, { sc2, sc, f, wind, C, G, ch, pv, hd, at, back: 1, ink: o.ink, crest: o.crest, ruff: o.ruff });
  // ---- light on it: from over its shoulder in front, and a little gold thrown up at it from the ground
  const { Z, I, U, V } = S, lx = o.lx == null ? 0.42 : o.lx, ly = o.ly == null ? -0.8 : o.ly, lz = 0.3, tone = [0, -0.3, -0.3, 0, 0.02, 0.04, 0.03, 0.08], x0 = Math.max(1, S.x0), y0 = Math.max(1, S.y0), x1 = Math.min(W - 2, S.x1), y1 = Math.min(S.H - 2, S.y1), nT = C.length;
  const u1 = 0.055 / sc, u2 = 0.12 / sc, v1 = 0.3 / sc, v2 = 0.62 / sc; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
    const id = I[i]; if (!id) continue; if (o.ink) { D[i] = o.ink; continue; } const h = Z[i], a = Z[i - 1], b = Z[i + 1], c = Z[i - W], d = Z[i + W], la = I[i - 1] && Math.abs(a - h) < 7, lb = I[i + 1] && Math.abs(b - h) < 7, lc = I[i - W] && Math.abs(c - h) < 7, ld = I[i + W] && Math.abs(d - h) < 7;
    const gx = la && lb ? (b - a) / 2 : la ? Math.min(h - a, -0.6) : lb ? Math.max(b - h, 0.6) : 0, gy = lc && ld ? (d - c) / 2 : lc ? Math.min(h - c, -0.6) : ld ? Math.max(d - h, 0.6) : 0, m = 1 / Math.sqrt(gx * gx + gy * gy + 1), l = (-gx * lx - gy * ly + lz) * m;
    const fur = Duo.nz(U[i] * u1 + 3, V[i] * v1 + id * 5) * 0.62 + Duo.nz(U[i] * u2 + 30, V[i] * v2) * 0.38 - 0.5; let v = 0.2 + l * 0.62 + tone[id] + fur * (0.34 + 0.2 * Math.max(0, l));
    let near = 0; if (a > h + 2.5 && I[i - 1] !== id || b > h + 2.5 && I[i + 1] !== id || c > h + 2.5 && I[i - W] !== id || d > h + 2.5 && I[i + W] !== id) near = 1; if (near) v -= 0.22;
    const edge = !I[i - 1] || !I[i + 1] || !I[i - W] || !I[i + W], topE = !I[i - W] || !I[i - 2 * W] || (lx > 0 ? !I[i + 1] : !I[i - 1]);
    if (edge && !topE) { D[i] = C[S.K[i] = id < 3 ? 1 : 3]; continue; } if (topE && id > 2) v = Math.max(v, 0.78 + fur * 0.5); else if (topE) v = Math.max(v, 0.42);
    const k = v * nT + (bayer(x, y) - 0.5) * 0.45; D[i] = C[S.K[i] = k < 0 ? 0 : k >= nT ? nT - 1 : k | 0];
  }
  // its hooves: cloven, the sole flat when it stands on them
  for (const [J, an, far] of [[B.RF, P.RF, 1], [B.RH, P.RH, 1], [B.LF, P.LF, 0], [B.LH, P.LH, 0]]) { const a = J[4], h = (an[3] - 33) * D2R, c = Math.cos(h), s = Math.sin(h), r = (u, v) => sc2([a[0] + u * c - v * s, a[1] + u * s + v * c, a[2]]), pl = (L, k) => thlPoly(S, L.map(p => r(p[0], p[1])), k); if (far && I[Math.round(Y(a)) * W + Math.round(X(a))] > 2) continue; if (o.ink) { pl([[-4, 3.6], [2, 4.6], [7.6, -3], [-4.6, -3]], o.ink); continue; }
    pl([[-5, 4.4], [2.6, 5.4], [9, -3.8], [-5.6, -3.8]], C[0]); pl([[-4, 3.6], [2, 4.6], [7.6, -3], [-4.6, -3]], far ? G[1] : G[2]); pl([[-1, 4.2], [2, 4.6], [7.6, -3], [2.2, -3]], far ? G[2] : G[4]); pl([[0.4, 3], [1.4, 3], [2.6, -3], [1.2, -3]], C[1]); }
  // the face: a dark hollow with the light in it, the nose
  if (!o.ink) { const e = sc2(hd(7, 1.6, 7)), n = sc2(hd(28, -3.4, 0)), c = Math.cos(B.ha * D2R), s = -Math.sin(B.ha * D2R), r = (o, u, v) => [o[0] + (c * u + s * v) * sc, o[1] + (s * u - c * v) * sc]; thlPoly(S, [r(e, -4.6, 0.6), r(e, -1, 3.2), r(e, 4.2, 1), r(e, 2, -2.4), r(e, -2.6, -2.2)], C[0]); thlPoly(S, [r(e, -2.8, 0.7), r(e, 0.4, 1.9), r(e, 3, 0.3), r(e, 0, -1)], G[5]); thlPoly(S, [r(n, -2.4, 2.2), r(n, 1.4, 1.4), r(n, 1.2, -1.6), r(n, -1.6, -2)], C[0]); }
  if (o.under !== 0) thlLocks(S, B, { sc2, sc, f, wind, C, G, ch, pv, hd, at, back: 0, ink: o.ink });
  // ---- the bolt that runs through it
  if (!o.ink) {
    const L = [[2, 1, G[1], 0], [0, 1, G[3], 0], [-1, 0.6, G[5], 0]], q = (P, w0, w1, ok) => { const R = P.map(sc2); thlZig(S, R, w0 * sc, w1 * sc, [[9, 1, 0, 0], [5, 1, 0, 0]], ok); thlZig(S, R, w0 * sc, w1 * sc, L, ok); }, nr = [0, 0, 0, 1, 1, 1, 1, 1], lf = B.LF, lh = B.LH, on = (a, b, k, d) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [a[0] + dx * k - dy / n * d, a[1] + dy * k + dx / n * d, a[2]]; };
    // along its flank, haunch to shoulder, and up its neck to the eye
    q([pv(-12, -4, 11), pv(-2, 4, 14), pv(-1, -5, 15), pv(13, 3, 16), pv(13, -5, 17), ch(-12, 5, 19), ch(-12, -3, 19), ch(4, 6, 18), ch(5, -1, 18), ch(16, 7, 14)], 2, 4, nr);
    q([ch(14, 6, 14), on(B.N0, B.N1, 0.5, 4), on(B.N0, B.N1, 0.55, -4), on(B.N1, B.N2, 0.35, 3), on(B.N1, B.N2, 0.45, -4), hd(-3, 0, 6)], 3.8, 1.8, nr);
    // down its legs into the ground
    q([ch(6, 2, 14), on(lf[0], lf[1], 0.4, 4), on(lf[0], lf[1], 0.9, -3), on(lf[1], lf[2], 0.35, 2.4), on(lf[1], lf[2], 0.55, -2.4), lf[2], on(lf[2], lf[3], 0.5, 1), lf[3]], 3.4, 1.4, nr);
    q([pv(-2, 0, 15), on(lh[0], lh[1], 0.5, 5), on(lh[0], lh[1], 0.75, -5), on(lh[1], lh[2], 0.3, 4), on(lh[1], lh[2], 0.6, -3), lh[2], on(lh[2], lh[3], 0.45, 1.2), lh[3]], 3.4, 1.4, nr);
  }
  thlHorns(S, B, { sc2, sc, f, hd, C, G, k: o.horn == null ? 1 : o.horn, ink: o.hornInk || o.ink });
  // a dark edge all round it
  { const x0 = Math.max(1, S.x0 - 2), y0 = Math.max(1, S.y0 - 2), x1 = Math.min(W - 2, S.x1 + 2), y1 = Math.min(S.H - 2, S.y1 + 2), e = C[0]; if (!o.ink) { for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (D[i] === 0 && (D[i - 1] > 1 || D[i + 1] > 1 || D[i - W] > 1 || D[i + W] > 1)) D[i] = 1; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (D[i] === 1) D[i] = e; } S.x0 = x0; S.y0 = y0; S.x1 = x1; S.y1 = y1; }
  S.B = B; S.pt = p => [X(p) - OX, Y(p) - OY]; return S;
}
// its mane, the ruff under its throat and its tail: locks of it that end in points and kink like a bolt does
function thlLocks(S, B, o) {
  const { sc2, sc, f, C, G, at, ch, pv, hd, back } = o, w = o.wind, lock = (a, an, len, wd, seed, dk, md, lt) => { const j = 0.82 + 0.36 * hash2(seed, f, 71), L = len * j, d = an * D2R, c = Math.cos(d), s = Math.sin(d), p = (u, v) => sc2([a[0] + c * u - s * v, a[1] + s * u + c * v, a[2] || 0]), k = wd * 0.5, pl = (P, col) => thlPoly(S, P.map(e => p(e[0], e[1])), col); if (o.ink) { pl([[-4, k], [L * 0.44, k * 1.3], [L * 0.42, k * 0.3], [L, -k * 0.4], [L * 0.6, -k * 0.9], [-4, -k]], o.ink); return; }
    pl([[-4, k], [L * 0.44, k * 1.35], [L * 0.41, k * 0.3], [L * 0.8, k * 0.8], [L, -k * 0.5], [L * 0.62, -k * 0.95], [L * 0.64, -k * 0.3], [L * 0.2, -k * 1.1], [-4, -k]], C[dk]); pl([[-4, k], [L * 0.44, k * 1.35], [L * 0.38, k * 0.2], [L * 0.1, -k * 0.5], [-4, -k * 0.5]], C[md]); pl([[L * 0.44, k * 0.35], [L * 0.8, k * 0.8], [L, -k * 0.5], [L * 0.66, 0]], C[md]); pl([[-2, k], [L * 0.44, k * 1.35], [L * 0.42, k * 0.75], [L * 0.02, k * 0.4]], C[lt]); };
  const along = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), 0], N = [B.N0, B.N1, B.N2], up = (k, d) => { const i = k < 0.5 ? 0 : 1, a = along(N[i], N[i + 1], k * 2 - i), an = i ? B.nb : B.na; return at(a, an, 0, d); }, ang = k => lerp(B.na, B.nb, k), J = [[B.RF, 1], [B.RH, 1], [B.LF, 0], [B.LH, 0]];
  // the hair at its fetlocks
  for (const [L, far] of J) if (far === back) { const a = L[3], b = L[2], an = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; lock([a[0], a[1], a[2]], lerp(an + 62, 176, w * 0.7), 11 + w * 7, 5, 90 + far * 2 + (L === B.LF ? 1 : 0), far ? 1 : 2, far ? 2 : 4, far ? 3 : 6); }
  if (back) {
    // the tail
    const tb = pv(-20, 5); lock(tb, 180 + B.qa + 34 - w * 34, 20, 8, 3, 2, 3, 5); lock(tb, 180 + B.qa + 6 - w * 12, 17, 7, 4, 3, 4, 6);
    // down the back of its neck, and the ruff under it
    if (o.crest !== 0) for (let i = 0; i < 8; i++) { const k = 1 - i / 6.6, a = up(k, lerp(9, 15, 1 - k)); lock(a, ang(clamp(k, 0, 1)) + 180 - 46 + w * 34 - i * 2, 20 + 6 * hash2(i, 2, 5) + w * 10, 11, 10 + i, 2, 3, 6); }
    for (let i = 0; i < 8; i++) { const k = 0.0 + i / 9, a = up(k, -lerp(21, 9, k)); lock(a, lerp(ang(k) - 124, 196, w * 0.72) + i * 3, (22 + 8 * hash2(i, 3, 5) * (1 - k)) * (o.ruff || 1), 12, 30 + i, 1, 2, 4); }
  } else {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const k = 0.1 + i * 0.15 + r * 0.06, a = up(k, r ? -10 : -2); a[2] = 11; lock(a, lerp(ang(k) - 146, ang(k) + 184, 0.2 + w * 0.6) + (i % 2 ? 9 : -4), 16 + 5 * hash2(i, 4 + r, 5), 9, 50 + i + r * 9, 1, r ? 2 : 3, r ? 4 : 5); }
    for (let i = 0; i < 4; i++) lock(ch(5 - i * 7, 15 - i * 0.8, 6), 180 + B.ca - 18 + i * 4 + 12 * (1 - w), 17 - i, 8, 60 + i, 2, 4, 6);
    // an ear, laid back
    const e = hd(-3, 7, 7), an = B.ha + 146; lock(e, an, 18, 9, 70, 1, 4, 7);
  }
}
// the antlers: two of them, each a bolt that branches
const THL_HORN = [
  [0, [[-1, 7, 4], [-7, 15, 8], [-5, 23, 12], [-18, 35, 18], [-15, 45, 21], [-25, 58, 26], [-17, 70, 28], [-20, 80, 28], [-6, 98, 24]], 8.4, 2.4],
  [0.08, [[-5, 13, 8], [4, 14, 10], [6, 21, 10], [18, 22, 12], [21, 28, 12], [31, 38, 11]], 5.2, 1.4], [0.2, [[-7, 24, 13], [4, 29, 17], [4, 35, 18], [17, 41, 19], [18, 47, 19], [25, 58, 18]], 5, 1.4],
  [0.4, [[-17, 46, 22], [-4, 51, 27], [-5, 58, 27], [9, 66, 29], [9, 72, 28], [15, 84, 26]], 4.8, 1.4], [0.55, [[-24, 58, 26], [-36, 66, 29], [-34, 73, 30], [-46, 88, 30]], 4.6, 1.2], [0.68, [[-18, 72, 28], [-29, 84, 29], [-26, 91, 29], [-33, 108, 28]], 4.4, 1.2]];
function thlHorns(S, B, o) {
  const { sc2, sc, f, hd, C, G, k } = o; if (k <= 0) return; for (const side of o.only ? [1] : [-1, 1]) for (const [t0, P, w0, w1] of THL_HORN) {
    const kk = clamp((k - t0) / (1 - t0), 0, 1); if (kk <= 0) continue; const n = P.length - 1, m = kk * n, Q = []; for (let i = 0; i <= n && i <= m + 1; i++) { let p = P[i]; if (i > m) { const a = P[i - 1], u = m - i + 1; if (u < 0.05) break; p = [lerp(a[0], p[0], u), lerp(a[1], p[1], u), lerp(a[2], p[2], u)]; } const j = i && i < n ? 1.1 : 0; Q.push(sc2(hd(p[0] + (hash2(i, f, 81 + t0 * 50) - 0.5) * j, p[1] + (hash2(i, f, 82 + t0 * 50) - 0.5) * j, p[2] * side))); } if (Q.length < 2) continue;
    if (o.ink) thlZig(S, Q, w0 * sc, w1 * sc, [[1, 1, o.ink, 0]]); else thlZig(S, Q, w0 * sc, w1 * sc, side < 0 ? [[2.4, 1, C[1], 0], [0, 1, G[1], 0], [-1, 0.7, G[2], -1], [-1.4, 0.3, G[3], -2]] : [[3, 1, C[1], 0], [0.6, 1, G[2], 0], [-0.4, 0.84, G[3], -0.5], [-1, 0.62, G[4], -1], [-1.6, 0.34, G[5], -1.4]]);
  }
}
// ---------------------------------------------------------------- its bones
// What it is before it has a hide, and what's left when the hide has gone: the same animal, every bone of it a bolt. They come in the order the lightning
// takes: in at the back feet, up the legs, along the spine, the ribs dropping off it one by one, down the front legs, up the neck, and the skull shuts.
// k: how far that has got, 0 .. 1. raw: 0 a bone, 1 still a live bolt that jumps about (each goes from the one to the other as it comes)
const THL_ASH = ['#080c22', '#221a30', '#4e3a3c', '#7c5e40', '#a88a5c'], THL_BONE = ['#101a4a', '#7a5226', '#d49a34', '#ffe08a', '#fffbe0'], THL_LIVE = ['#1c3a9c', '#4c86e4', '#a8d6ff', '#e8f6ff', '#fffdf0'];
// a bone on the sheet: points [x, y, width], thick where the points say. L: as in thlZig
function thlTube(S, P, L) {
  const W = S.W, D = S.D; for (const [m, k, c, sh] of L) for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], v = Math.abs(dy) >= Math.abs(dx), N = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); for (let j = 0; j <= N; j++) { const u = j / N, w = lerp(a[2], b[2], u) * k + m; if (w < 0.6) continue; const wi = Math.min(24, Math.max(1, Math.round(w))), x = Math.round(a[0] + dx * u - (v ? wi / 2 : 0) + (v ? sh : 0)), y = Math.round(a[1] + dy * u - (v ? 0 : wi / 2) + (v ? 0 : sh)); if (x < 1 || y < 1 || x > W - 26 || y > S.H - 26) continue; const st = v ? 1 : W; for (let z = 0, r = y * W + x; z < wi; z++, r += st) D[r] = c; } }
  for (const p of P) thlGrow(S, p[0] - p[2] - 4 | 0, p[1] - p[2] - 4 | 0, p[0] + p[2] + 4 | 0, p[1] + p[2] + 4 | 0);
}
const THL_WHITE = () => Duo.ramp(['#101a4a', '#a86c1e', '#ffe08a', '#fff6cc', '#ffffff']);
function thlSkel(P, o = {}) {
  const S = thlSheet(), B = thlBones(P), sc = o.sc || 1.35, yw = (o.yaw == null ? 16 : o.yaw) * D2R, cy = Math.cos(yw), sy = Math.sin(yw), T = o.t || 0, f = Math.floor(T * 20 + 1e-6), C = Duo.ramp(THL_BONE), V = Duo.ramp(THL_LIVE), G = Duo.ramp(THL_GOLD), K = Duo.ramp(THL_BODY), A = Duo.ramp(THL_ASH), { at } = B, k = o.k == null ? 1 : o.k, dim = o.dim || 0, raw = o.raw || 0, one = o.ink;
  const X = p => S.OX + (p[0] * cy + (p[2] || 0) * sy) * sc, Y = p => S.OY - p[1] * sc, sc2 = p => [X(p), Y(p)], ch = (x, y, z) => at(B.C, B.ca, x, y, z), pv = (x, y, z) => at(B.Q, B.qa, x, y, z), hd = (x, y, z) => at(B.H, B.ha, x, y, z); let id = 0;
  const live = (t0, t1) => o.out ? 0 : clamp(raw + (k >= 1 && !raw ? 0 : 1 - smooth(clamp((k - t1) / 0.2, 0, 1))), 0, 1);
  // one of them: from t0 to t1 it comes, from its first point to its last. pts: [x, y, z, width]
  const bone = (t0, t1, pts, far) => {
    const n = pts.length - 1, u = clamp((k - t0) / (t1 - t0), 0, 1), sd = ++id * 7; if (u <= 0) return; const r = live(t0, t1), m = u * n, Q = []; for (let i = 0; i <= n && i <= m + 1; i++) { let p = pts[i]; if (i > m) { const a = pts[i - 1], e = m - i + 1; if (e < 0.05) break; p = [0, 1, 2, 3].map(q => lerp(a[q], p[q], e)); } const j = (i ? 15 : 7) * r; Q.push([X(p) + (hash2(i, f, sd) - 0.5) * j * 1.3, Y(p) + (hash2(i, f, sd + 1) - 0.5) * j, p[3] * sc * (1 + 0.25 * r) * (far ? 0.86 : 1)]); } if (Q.length < 2) return;
    if (one) return thlTube(S, Q, [[1, 1, one, 0]]); if (r > 0.45) return thlTube(S, Q, far ? [[2, 1, V[0], 0], [0, 0.8, V[1], 0]] : [[3, 1, V[0], 0], [1, 1, V[1], 0], [-0.4, 0.8, V[2], 0], [-1, 0.5, V[4], 0]]);
    const dk = r > 0.08 ? V[0] : C[0], E = o.out && u < 1 ? THL_WHITE() : dim > t0 ? A : C; thlTube(S, Q, far ? [[2, 1, dk, 0], [0, 1, dim > t0 ? A[1] : G[1], 0], [-1, 0.7, dim > t0 ? A[2] : G[2], -0.6]] : [[2.6, 1, dk, 0], [0.6, 1, E[1], 0], [-0.4, 0.86, E[2], -0.5], [-1, 0.66, E[3], -0.9], [-1.8, 0.4, E[4], -1.2]]);
  };
  const mix = (a, b, u, d, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [a[0] + dx * u - dy / n * d, a[1] + dy * u + dx / n * d, a[2], w]; }, end = (a, w) => [a[0], a[1], a[2] || 0, w];
  const hoof = (J, an, far, u) => { if (u <= 0.5) return; const a = J[4], h = (an[3] - 33) * D2R, c = Math.cos(h), s = Math.sin(h), r = (p, v) => sc2([a[0] + p * c - v * s, a[1] + p * s + v * c, a[2]]), pl = (L, q) => thlPoly(S, L.map(p => r(p[0], p[1])), one || q); pl([[-5, 4.4], [2.6, 5.4], [9, -3.8], [-5.6, -3.8]], K[0]); pl([[-4, 3.6], [2, 4.6], [7.6, -3], [-4.6, -3]], far ? G[1] : G[2]); pl([[-1, 4.2], [2, 4.6], [7.6, -3], [2.2, -3]], far ? G[2] : G[4]); if (!one) pl([[0.4, 3], [1.4, 3], [2.6, -3], [1.2, -3]], K[1]); };
  // the back legs go up from the hoof, the front ones down from the shoulder
  const hind = (J, an, far, t0, t1) => { const h = (t1 - t0) / 3, t = i => t0 + h * i; bone(t(0), t(1), [end(J[4], 3), end(J[3], 5), mix(J[3], J[2], 0.35, -1.4, 3.2), mix(J[3], J[2], 0.65, 1.6, 3.4), mix(J[3], J[2], 1.1, 0, 5.4)], far); bone(t(1), t(2), [end(J[2], 5.6), mix(J[2], J[1], 0.3, 2.2, 4), mix(J[2], J[1], 0.62, -2, 4.2), end(J[1], 6.8)], far); bone(t(2), t(3), [end(J[1], 7), mix(J[1], J[0], 0.35, -2.4, 5), mix(J[1], J[0], 0.7, 2, 5.2), end(J[0], 8)], far); hoof(J, an, far, (k - t0) * 9); };
  const fore = (J, an, far, t0, t1) => { const h = (t1 - t0) / 4, t = i => t0 + h * i, z = J[0][2]; bone(t(0), t(1.4), [end(ch(2, 14, z * 0.6), 4.5), end(ch(9, 4, z * 0.9), 6.5), end(J[0], 7.4)], far); bone(t(1), t(2), [end(J[0], 7.4), mix(J[0], J[1], 0.5, 1.6, 5), end(J[1], 6.6)], far); bone(t(2), t(3), [end(J[1], 6.8), mix(J[1], J[2], 0.32, 2, 4.2), mix(J[1], J[2], 0.64, -1.8, 4), end(J[2], 5.8)], far); bone(t(3), t(4), [end(J[2], 5.4), mix(J[2], J[3], 0.35, -1.3, 3.4), mix(J[2], J[3], 0.7, 1.2, 3.2), end(J[3], 5), end(J[4], 3.4)], far); hoof(J, an, far, (k - t(3)) * 9); };
  const ribs = far => { for (let i = 0; i < 8; i++) { const x = 9 - i * 5.6, z = far ? -1 : 1, d = 1 - 0.055 * i * (i > 4 ? 1.5 : 1), t0 = 0.4 + i * 0.03, Pt = (a, b, c, w) => { const p = x > -20 ? ch(a, b, c * z) : ch(a, b, c * z); return [p[0], p[1], p[2], w]; }, kn = i % 2 ? 1.2 : -1; bone(t0, t0 + 0.14, [Pt(x, 13, 2, 3.6), Pt(x - 5, 9, 11, 3.4), Pt(x - 6.5 + kn, 1, 15, 3), Pt(x - 4.5 - kn, -7 * d, 15, 2.8), Pt(x - 0.5 + kn, -14.5 * d, 12, 2.4), Pt(x + 4, -19.5 * d, 5, 1.6)], far); } };
  hind(B.RH, P.RH, 1, 0, 0.27); fore(B.RF, P.RF, 1, 0.5, 0.78); ribs(1);
  // the spine, a zigzag with a point standing up out of every joint of it
  { const q = [pv(-24, 1, 0), pv(-17, 6, 0), pv(-10, 9.5, 0), pv(-2, 11, 0), pv(6, 12, 0), ch(-28, 13, 0), ch(-21, 14.6, 0), ch(-14, 14, 0), ch(-7, 15.4, 0), ch(0, 15.6, 0), ch(6, 16.6, 0), B.at(B.N0, B.na, 2, 5, 0)], n = q.length - 1, w = i => i < 2 ? 2.6 + i : i > 9 ? 6 : 5.2;
    for (let i = 1; i <= n; i++) { const u = (k - 0.27 - 0.2 * i / n) / 0.05; if (u <= 0) continue; const a = q[i], b = q[Math.max(0, i - 1)], r = live(0.27, 0.3 + 0.2 * i / n), h = (i < 3 ? 4 : i > 7 ? 11.5 : 8) * Math.min(1, u), dx = a[0] - b[0], dy = a[1] - b[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, pt = (e, v) => sc2([a[0] + ux * e - uy * v, a[1] + uy * e + ux * v, 0]); thlPoly(S, [pt(-3.6, 0), pt(2.8, 0), pt(-3.4, h + 1.6)], one || (r > 0.45 ? V[0] : C[0])); if (!one) { thlPoly(S, [pt(-2.4, 0), pt(1.6, 0), pt(-3, h)], r > 0.45 ? V[2] : C[2]); thlPoly(S, [pt(-0.6, 0), pt(1.6, 0), pt(-3, h)], r > 0.45 ? V[4] : C[3]); } }
    for (let i = 0; i < n; i++) bone(0.27 + 0.2 * i / n, 0.27 + 0.2 * (i + 1) / n, [end(q[i], w(i)), mix(q[i], q[i + 1], 0.45, i % 2 ? 1.6 : -1.6, w(i) * 0.76), end(q[i + 1], w(i + 1))], 0); }
  ribs(0);
  // the breastbone, the hips
  bone(0.62, 0.74, [end(ch(17, -13, 0), 4.4), end(ch(8, -19, 4), 3.4), end(ch(-6, -19.5, 5), 3), end(ch(-16, -16, 5), 1.8)], 0); bone(0.25, 0.36, [end(pv(8, 11, 5), 7), end(pv(0, 5, 10), 5), end(pv(-3, 0, 11), 8), end(pv(-16, -2, 9), 5)], 0);
  hind(B.LH, P.LH, 0, 0.03, 0.3); fore(B.LF, P.LF, 0, 0.52, 0.8);
  { const N = [B.at(B.N0, B.na, 2, 5, 0), B.at(B.N0, B.na, 12, 3, 0), B.at(B.N1, B.nb, 0, 1, 0), B.at(B.N1, B.nb, 11, 1.4, 0), B.at(B.N2, B.nb, 0, 1, 0)]; for (let i = 0; i < 4; i++) { const t = 0.58 + i * 0.05; bone(t, t + 0.06, [end(N[i], 7.4 - i * 0.6), mix(N[i], N[i + 1], 0.5, i % 2 ? 2 : -2, 5), end(N[i + 1], 6.8 - i * 0.6)], 0); } }
  // the skull: a dome, a long nose, the hole of the eye with something in it, and under it the jaw, that shuts
  if (k > 0.78) {
    const r = live(0.78, 0.86), u = clamp((k - 0.78) / 0.05, 0, 1), jaw = -26 * (1 - smooth(clamp((k - 0.86) / 0.1, 0, 1))) - (o.jaw || 0), j = () => (r > 0.45 ? (hash2(f, id++, 3) - 0.5) * 5 : 0), h = (x, y) => { const p = sc2(hd(x * (0.5 + 0.5 * u), y, 4)); return [p[0] + j(), p[1] + j()]; }, jc = Math.cos(jaw * D2R), js = Math.sin(jaw * D2R), w = (x, y) => h(-1 + (x + 1) * jc - (y + 8) * js, -5 + (x + 1) * js + (y + 8) * jc), H = r > 0.45 ? [V[0], V[1], V[2], V[4], V[4]] : C, pl = (L, c) => thlPoly(S, L.map(p => p), one || c);
    pl([w(-4, -3), w(2, -10.5), w(14, -10.6), w(25, -8.2), w(28, -10), w(26, -14), w(12, -15.6), w(0, -13.4), w(-5, -8)], H[0]); pl([w(-3, -4), w(1.6, -9), w(1, -12.4), w(-3.6, -8)], H[3]); pl([w(0, -11), w(14, -11.6), w(25, -9.6), w(25, -12.6), w(12, -14.4), w(1, -12.6)], H[2]); pl([w(3, -11.4), w(14, -11.8), w(24, -10), w(14, -12.8), w(3, -12.2)], H[3]);
    pl([h(-8, 5), h(-2, 9.6), h(7, 9.4), h(14, 5), h(28, 1.6), h(31, -2), h(30, -6.8), h(16, -7.4), h(6, -8.6), h(-4, -7), h(-9, -1)], H[0]); pl([h(-6.6, 4.4), h(-1.6, 8.2), h(6.6, 8), h(13, 3.8), h(27, 0.4), h(29.4, -2.2), h(28.6, -5.6), h(16, -6), h(6, -7), h(-3.4, -5.6), h(-7.4, -0.8)], H[2]); pl([h(-5.6, 4), h(-1.4, 7), h(6.2, 6.8), h(13, 2.6), h(27, -0.6), h(28, -2.4), h(12, -0.6), h(3, 3), h(-4, 1)], H[3]); pl([h(-3, 5), h(0, 6.6), h(5.6, 6.2), h(12, 2.2), h(4, 4.6)], H[4]);
    if (!one) { pl([h(2, 2.6), h(5.6, 4.4), h(10.4, 2.4), h(9.6, -1.8), h(5, -2.8), h(2, -0.6)], K[0]); pl([h(20, -1.2), h(27, -2), h(26.4, -4), h(20.6, -3)], K[1]); pl([h(-4, -3), h(2, -4.6), h(1, -6), h(-4, -4.6)], C[1]); if (k > 0.94) pl([h(3.8, 1.8), h(8.8, 0.9), h(8.6, -0.4), h(5, 0.2)], V[3]); }
  }
  if (o.horn) thlHorns(S, B, { sc2, sc, f: Math.floor(T * 12 + 1e-6), hd, C: K, G, k: o.horn, ink: one });
  if (!one) { const W = S.W, D = S.D, x0 = Math.max(1, S.x0 - 2), y0 = Math.max(1, S.y0 - 2), x1 = Math.min(W - 2, S.x1 + 2), y1 = Math.min(S.H - 2, S.y1 + 2), e = raw > 0.5 ? V[0] : K[0]; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (D[i] === 0 && (D[i - 1] > 1 || D[i + 1] > 1 || D[i - W] > 1 || D[i + W] > 1)) D[i] = 1; for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (D[i] === 1) D[i] = e; S.x0 = x0; S.y0 = y0; S.x1 = x1; S.y1 = y1; }
  S.B = B; S.pt = p => [X(p) - S.OX, Y(p) - S.OY]; return S;
}
// all of a pose leaned back: nose up by r degrees, legs and all
const thlTurn = (P, r) => { const o = Object.assign({}, P); for (const k of ['p', 'n1', 'n2', 'h']) o[k] += r; for (const k of ['LF', 'RF', 'LH', 'RH']) o[k] = P[k].map(v => v + r); return o; };
// drawn on the picture with its feet at (x, y)
function thlPut(q, S, x, y, flip) { const x0 = Math.max(0, S.x0 - 3), y0 = Math.max(0, S.y0 - 3), w = Math.min(S.W, S.x1 + 4) - x0, h = Math.min(S.H, S.y1 + 4) - y0; if (w <= 0 || h <= 0) return; S.g.putImageData(S.im, 0, 0, x0, y0, w, h); q.drawImage(S.c, x0, y0, w, h, Math.round(x) - S.OX + x0, Math.round(y) - S.OY + y0, w, h); }
// ---------------------------------------------------------------- lightning with a body to it
// A channel of straight pieces with hard corners, dark all round, its light side and its white heart inside, and forks that leave it at a slant and come to a
// point. tip: 1 it starts in a point as well, 2 it ends in one whatever its taper, 3 both. P: its points. o: w, R (5 tones), forks, seed, taper, gone (0 .. 1: it breaks into splinters that thin out)
const THL_BOLT = ['#0a1038', '#2c4cae', '#66a0f0', '#c4e2ff', '#fff9dc'], THL_HOT = ['#2a1810', '#8a5420', '#e6ac36', '#ffe48c', '#fffbe6'];
function thlBolt(q, P, o = {}) {
  const R = o.R || THL_BOLT, w = o.w || 5, tp = o.taper == null ? 0.55 : o.taper, sd = o.seed || 1, gone = o.gone || 0; if (P.length < 2 || w < 0.8 || gone >= 1) return; const L = [];
  const add = (A, w0, w1, lev, s0) => {
    const N = [A[0]]; for (let i = 1; i < A.length; i++) { const a = A[i - 1], b = A[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 15) { const m = 0.36 + 0.28 * hash2(i, s0, 90), k = (hash2(i, s0, 94) - 0.5) * Math.min(12, d * 0.5); N.push([a[0] + (b[0] - a[0]) * m - (b[1] - a[1]) / d * k, a[1] + (b[1] - a[1]) * m + (b[0] - a[0]) / d * k]); } N.push(b); }
    const n = N.length - 1; let len = 0; const at = [0]; for (let i = 1; i <= n; i++) at.push(len += Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1])); if (len < 2) return;
    const Q = N.map((p, i) => [p[0], p[1], Math.max(0.5, lerp(w0, w1, at[i] / len) * (0.8 + 0.42 * hash2(i, s0, 97)))]); if (lev || tp > 0.7) Q[n][2] = 0.4; if (!lev && o.tip & 1) { Q[0][2] = 0.5; if (n > 2) Q[1][2] *= 0.5; } if (!lev && o.tip & 2) { Q[n][2] = 0.5; if (n > 2) Q[n - 1][2] *= 0.6; } L.push({ P: Q, lev }); if (lev > 1 || !o.forks) return;
    const m = lev ? (hash2(s0, 7, 98) < 0.6 ? 1 : 0) : Math.min(9, Math.max(1, Math.round(len * o.forks / 44)));
    for (let b = 0; b < m; b++) {
      const f = lev ? 0.4 + 0.3 * hash2(b, s0, 98) : (b + 0.2 + 0.6 * hash2(b, s0, 98)) / m, s = f * len; let i = 0; while (i < n - 1 && at[i + 1] < s) i++; const a = Q[i], e = Q[Math.min(n, i + 2)], z = Q[Math.max(0, i - 1)], side = lev ? (hash2(b, s0, 99) < 0.5 ? -1 : 1) : (b + (sd & 1)) % 2 ? 1 : -1, an = Math.atan2(e[1] - z[1], e[0] - z[0]) + side * (0.5 + 0.45 * hash2(b, s0, 100)), wb = a[2] * (lev ? 0.6 : 0.62); if (wb < 0.9) continue;
      const G = (lev ? 12 + 16 * hash2(b, s0, 101) : 20 + 54 * hash2(b, s0, 101)) * Math.min(1.7, 0.5 + w / 9), B = [[a[0], a[1]]]; let x = a[0], y = a[1]; for (let k = 1; k <= 4; k++) { const c = an + (k % 2 ? 1 : -1) * side * 0.42 * (0.6 + 0.8 * hash2(b * 4 + k, s0, 102)); x += Math.cos(c) * G / 4; y += Math.sin(c) * G / 4; B.push([x, y]); } add(B, wb, 0.4, lev + 1, s0 * 5 + b * 3 + 1);
    }
  };
  add(P, w, w * (1 - tp), 0, sd); if (!L.length) return;
  // one tone of it: k of the width, m added, moved over by s of the width toward the light, along the first part of it (to)
  const run = (S, k, m, col, s, to) => {
    const A = S.P, n = A.length - 1; q.fillStyle = col; for (let i = 0; i < Math.ceil(n * to); i++) {
      let u0 = 0, u1 = 1, thin = 1; if (gone) { const g = gone * 1.5 - 0.5 * hash2(i, sd + S.lev * 7, 103); if (g >= 1) continue; if (g > 0) { u0 = g * 0.6 * hash2(i, sd, 104); u1 = 1 - g * 0.6 * hash2(i, sd, 105); thin = 1 - g * 0.65; } }
      const a = A[i], b = A[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], M = Math.max(Math.abs(dx), Math.abs(dy)), v = Math.abs(dy) >= Math.abs(dx), sl = Math.min(1.36, Math.hypot(dx, dy) / (M || 1)), j1 = Math.max(1, Math.ceil(M));
      for (let j = Math.floor(j1 * u0); j <= j1 * u1; j++) { const u = j / j1, sp = gone && thin < 1 ? thin * (0.35 + 0.65 * Math.sin(Math.PI * clamp((u - u0) / Math.max(0.01, u1 - u0), 0.08, 0.92))) : 1, w1 = (a[2] + (b[2] - a[2]) * u) * sl * sp, W = Math.round(w1 * k + m); if (W < 1) continue; const c = -s * w1, x = Math.round(a[0] + dx * u + (v ? c - W / 2 : 0)), y = Math.round(a[1] + dy * u + (v ? 0 : c - W / 2)); q.fillRect(x, y, v ? W : 1, v ? 1 : W); }
    }
  };
  for (const S of L) run(S, 1, S.lev ? 2.4 : 4, R[0], 0, 1); for (const S of L) run(S, 1, 0, R[S.lev > 1 ? 2 : 1], 0, 1); for (const S of L) if (S.lev < 2) run(S, S.lev ? 0.66 : 0.76, 0, R[2], 0.05, S.lev ? 0.9 : 1); for (const S of L) if (S.lev < 2 && w > 2.4) run(S, S.lev ? 0.36 : 0.5, 0, R[3], 0.1, S.lev ? 0.6 : 1); if (w > 5 && gone < 0.6) run(L[0], 0.24, 0, R[4], 0.12, tp > 0.3 ? 0.9 : 1);
}
// ---------------------------------------------------------------- the film's clock
const THL_T = {
  back: 1.6, shots: [1.94, 2.06, 2.17, 2.27, 2.36],
  line: 2.5, rods: [2.56, 2.68, 2.79, 2.89, 2.98, 3.06], walk: 3.2, pose: 3.66, out: 4.36,
  // the chase: a line of arrows behind her; two lines, one each side of them; the whole crest going up; and the cage
  swing: 5.26, a: [5.32, 5.6, 5.88, 6.14, 6.38], smash: 6.3, slap: 6.52, h: [6.68, 6.82, 6.96, 9.02, 9.12, 9.22, 10.18, 10.42, 10.66],
  swing2: 7.56, vault: 7.62, cloud: 8.02, b: [8.14, 8.24, 8.34, 8.44, 8.54, 8.64], swing3: 8.5, drop: 8.76, fork: 8.94, land: 9.12,
  crest: 9.82, c: [10.86, 11.0, 11.14, 11.46, 11.58, 11.7, 11.82, 11.94], slow: 11.0, stop: 11.8, rock: 11.38, shut: 12.3, bars: 12.66, spill: 12.84,
  // off the ridge: bolts on legs, bones, the storm for a hide, antlers
  leave: 13.0, legs: 13.2, bones: 13.5, whole: 14.75, storm: 14.6, wound: 15.72, horn: 15.7, caught: 16.16, jump: 16.3, on: 16.6, dive: 16.56, both: 16.88,
  // the herd
  herd: 17.0, up: [17.24, 17.46, 17.64, 17.8, 17.94], wide: 18.34, climb: 19.46, quiet: 20.7, low: 21.3, go: 22.24,
  // down the sky
  down: 22.1, wall: 22.86, near: 23.58, draw: 23.52, loose: 24.22, ridge: 24.5, row: [24.76, 25.04, 25.3, 25.54], big: 25.92, ink: 25.94,
  far: 26.18, boom: 26.21, swell: 26.78, drain: 27.7, last: 28.42, after: 29.3, shake: 30.34, gone: 30.76, finish: 32.0,
};

const THL_WOOD = ['#1e120e', '#4a2c1a', '#80552e', '#c0925a'], THL_VANE = ['#0c2416', '#1c5228', '#3c9440', '#92dc64'], THL_SOD = ['#08090c', '#1a1818', '#302a26', '#4c4434', '#6c8250'], THL_STEEL = ['#1c2030', '#4a5468', '#8c9ab0', '#dce8f4'];
const THL_CL = ['#05081a', '#0a102a', '#121c42', '#1e2e60', '#324a86', '#5474ae', '#8cacd6'], THL_CLIT = ['#0a0c22', '#161e42', '#2a3866', '#4e5a80', '#8c8272', '#d8b060', '#ffe8a0'];
// and how it goes at the end: from the points of its antlers back to its tail. w: 1 all there .. 0 gone. What's coming off is kept, for thlSpark: [when, x, y from its feet, colour]
const THL_GO = 0.52, thlGoM = (S, x, y) => 0.6 * (x - S.x0) / Math.max(1, S.x1 - S.x0) + 0.4 * (S.y1 - y) / Math.max(1, S.y1 - S.y0);
function thlGoes(S, w) {
  const W = S.W, D = S.D, G = Duo.ramp(THL_BOLT), L = []; for (let y = S.y0; y <= S.y1; y++) for (let x = S.x0, i = y * W + x; x <= S.x1; x++, i++) { if (!D[i]) continue; const m = thlGoM(S, x, y); if (!thlGoes.L && hash2(x, y, 443) < 0.022) L.push([m, x - S.OX, y - S.OY, D[i]]); const e = w - m - (Duo.nz(x * 0.16, y * 0.16) - 0.5) * 0.16; if (e < 0) D[i] = 0; else if (e < 0.02) D[i] = G[4]; else if (e < 0.05) D[i] = G[3]; else if (e < 0.09) D[i] = G[2]; }
  if (!thlGoes.L && L.length) thlGoes.L = L.map(([m, x, y, c]) => [THL_GO * clamp((1.02 - m) / 1.04, 0, 1), x, y, '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map(n => n.toString(16).padStart(2, '0')).join('')]);
}
// ---- how it gets its hide, and how it loses it
// how far along it a spot of the sheet is: 0 at its tail, 0.5 at its shoulders, 0.92 at its nose, and a leg goes on from where it hangs
function thlAlong(S) {
  const B = S.B, p = a => { const r = S.pt(a); return [r[0] + S.OX, r[1] + S.OY]; }, Q = p(B.Q), N = p(B.N0), H = p(B.at(B.H, B.ha, 14, -1)), ax = N[0] - Q[0], ay = N[1] - Q[1], a2 = ax * ax + ay * ay, al = Math.sqrt(a2), sc = al / Math.hypot(B.N0[0] - B.Q[0], B.N0[1] - B.Q[1]), hx = H[0] - N[0], hy = H[1] - N[1], h2 = hx * hx + hy * hy;
  return (x, y) => { const dx = x - Q[0], dy = y - Q[1], u = (dx * ax + dy * ay) / a2, d = (dy * ax - dx * ay) / al / sc, v = ((x - N[0]) * hx + (y - N[1]) * hy) / h2, t = 0.06 + 0.46 * Math.min(u, 1.05) + (d > 20 ? Math.min(0.36, (d - 20) * 0.0048) : 0); return v > 0 && d < 26 ? Math.max(t, 0.52 + 0.4 * v) : t; };
}
// up to w it's there, and where it stops it's still loose cloud. torn: the other way, past w it's there, and the edge burns
function thlHide(S, w, torn) {
  const at = thlAlong(S), W = S.W, D = S.D, C = Duo.ramp(THL_BODY), G = Duo.ramp(THL_HOT); for (let y = S.y0; y <= S.y1; y++) for (let x = S.x0, i = y * W + x; x <= S.x1; x++, i++) { if (!D[i]) continue; const e0 = torn ? at(x, y) - w : w - at(x, y); if (e0 < -0.08) { D[i] = 0; continue; } if (e0 > 0.13) continue; const n = (Duo.nz(x * 0.09, y * 0.09) - 0.5) * 0.12 + (Duo.nz(x * 0.31 + 9, y * 0.31) - 0.5) * 0.04, e = torn ? e0 + n : e0 - n; if (e < 0) D[i] = 0; else if (torn) { if (e < 0.016) D[i] = G[3]; else if (e < 0.036) D[i] = G[2]; else if (e < 0.05) D[i] = C[1]; } else if (e < 0.02) D[i] = C[6]; else if (e < 0.05) D[i] = C[bayer(x, y) > 0.5 ? 5 : 4]; }
}
// the same on the stage: the middle of its body there, which way is up off its back, how thick it is
// an arrow: its point at (x, y), a the way from the point back to the feathers, L long, w thick. o: bare (its head is in the ground), hot 0 .. 1 (lightning in it)
function thlArrow(q, x, y, a, L, w, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u - s * v, y + s * u + c * v], pl = (P, col) => Duo.poly(q, P.map(e => p(e[0], e[1])), col), h = w * 0.5, hot = o.hot > 0.5, W = hot ? THL_HOT : THL_WOOD, V = hot ? ['#5e3616', '#e6ac36', '#ffe48c', '#fffbe6'] : THL_VANE, S = THL_STEEL, up = c * -0.3 + -s * 0 > 0 ? 1 : -1;
  pl([[w * 1.5, h + 1], [L, h + 1], [L, -h - 1], [w * 1.5, -h - 1]], W[0]); pl([[w, h], [L, h], [L, -h], [w, -h]], W[1]); pl([[w, up * h], [L, up * h], [L, 0], [w, 0]], W[hot ? 4 : 2]); if (w > 3) pl([[w, up * h], [L, up * h], [L, up * h * 0.4], [w, up * h * 0.4]], W[3]);
  const f0 = L * 0.72, f1 = L * 0.98; for (const g of [1, -1]) { pl([[f0, g * h], [f0 + w * 2.2, g * w * 2.4], [f1 + w * 1.4, g * w * 2.4], [f1, g * h]], V[0]); pl([[f0 + w * 0.8, g * h], [f0 + w * 2.4, g * w * 2], [f1 + w, g * w * 2], [f1 - 1, g * h]], V[g === up ? 3 : 1]); if (w > 2) for (let i = 0; i < 4; i++) { const u = lerp(f0 + w * 2, f1, i / 4); pl([[u, g * h], [u + w * 1.2, g * w * 2], [u + w * 1.5, g * w * 2], [u + w * 0.5, g * h]], V[g === up ? 2 : 0]); } }
  if (!o.bare) { pl([[-w * 0.5, 0], [w * 3, w * 1.5], [w * 2.3, 0], [w * 3, -w * 1.5]], S[0]); pl([[0, 0], [w * 2.7, up * w * 1.2], [w * 2, 0]], S[3]); pl([[0, 0], [w * 2.7, -up * w * 1.2], [w * 2, 0]], S[1]); }
}
// a hit: a lump of storm cloud with the light in the middle of it, and the bolts it throws out
function thlBurst(q, T, x, y, r, seed, d, life = 0.3) {
  if (d < 0 || d > life) return; const u = d / life, f = Math.floor(T * 20), n = 7, B = [[x, y, r * (0.5 + 0.35 * Math.min(1, d * 18)), r * 0.4]]; for (let i = 0; i < n; i++) { const a = i / n * TAU + hash2(i, seed, 1), s = r * (0.25 + 0.75 * (1 - Math.exp(-d * 14))) * (0.7 + 0.5 * hash2(i, seed, 2)); B.push([x + Math.cos(a) * s, y + Math.sin(a) * s * 0.85, r * (0.26 + 0.2 * hash2(i, seed, 3)) * (1 - u * 0.5), 0]); }
  Duo.billow(q, B, ['#0a0e2a', '#1a2c6c', '#3c66bc', '#8cc0f4', '#ffe48c', '#fffbe6'], { light: [0, -0.1, 1], rough: 0.3, seed, t: T, lift: 0.02 - u * 0.75, line: 0, eat: clamp((u - 0.35) * 1.6, 0, 1) });
  for (let i = 0; i < 5; i++) { const a = (i + hash2(f, i, seed)) / 5 * TAU, L = r * (1.4 + 1.3 * hash2(f, i, seed + 1)); thlBolt(q, Duo.jag(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, x + Math.cos(a) * L, y + Math.sin(a) * L, f * 3 + i, 0.2), { w: Math.max(1, r * 0.17 * (1 - u)), R: i % 2 ? THL_BOLT : THL_HOT, forks: 0.4, seed: f + i * 7, taper: 0.9, gone: clamp(u * 1.4 - 0.4, 0, 0.9) }); }
}
// grass and earth kicked up
const thlSod = (q, x, y, d, seed, o = {}) => { const e = Object.assign({ n: 10, spread: 60, h: 46, size: 4, seed, stay: 0.12, g: 760 }, o); [[0.4, 1.1, 0.7, 1], [0.35, 0.62, 1.5, 0.8], [0.35, 0.3, 2.1, 0.7]].forEach((l, i) => Duo.debris(q, x, y, d, THL_SOD, Object.assign({}, e, { n: Math.ceil(e.n * l[0]), h: e.h * l[1], spread: e.spread * l[2], size: e.size * l[3], seed: seed + i * 17 }))); };
// a bolt that has gone from place to place, through everything in between, and hangs there a moment
function thlChain(q, T, t0, P, w, seed, life = 0.34, run = 0.05) {
  const d = T - t0; if (d < 0 || d > life) return; const f = Math.floor(T * 18), k = clamp((d + 0.02) / run, 0, 1), m = (P.length - 1) * k, A = []; for (let i = 0; i < P.length && i <= m + 1; i++) { let p = P[i]; if (i > m) { const u = m - i + 1; if (u < 0.05) break; p = [lerp(P[i - 1][0], p[0], u), lerp(P[i - 1][1], p[1], u)]; } if (A.length) { const J = Duo.jag(A[A.length - 1][0], A[A.length - 1][1], p[0], p[1], f * 5 + i + seed, 0.17); J.shift(); A.push(...J); } else A.push(p); }
  if (A.length > 1) thlBolt(q, A, { w: w * (1 - d / life * 0.45), R: THL_BOLT, forks: 0.7, seed: f * 3 + seed, taper: 0.1, gone: clamp((d / life - 0.45) * 1.5, 0, 0.85) });
}
// rain, thick enough to see: slanted ticks, the near ones longer
function thlRain(q, T, n, o = {}) { const sx = o.sx == null ? 0.5 : o.sx, v = o.v || 620, lit = o.lit || 0; for (let i = 0; i < n; i++) { const z = hash2(i, 1, 811), sp = v * (0.7 + 0.8 * z), y = ((hash2(i, 2, 811) * 420 + T * sp) % 420) - 30, x = ((hash2(i, 3, 811) * 900 + y * sx * -1 + (o.vx || 0) * T * (0.5 + z) + 9000) % 900) - 130, L = 4 + 9 * z; q.fillStyle = lit > 0.4 ? (z > 0.6 ? '#fff6cc' : '#9ec4ec') : z > 0.75 ? '#8aa4d0' : z > 0.4 ? '#4c659a' : '#2c4070'; for (let s = 0; s < L; s += 2) q.fillRect(Math.round(x + s * sx * (o.dir || 1)), Math.round(y - s), z > 0.85 ? 2 : 1, 2); } }

// ---------------------------------------------------------------- storm cloud, painted ahead
// a heap of it: one big lump with smaller ones growing out of its top, and smaller ones out of those
function thlHeap(L, x, y, r, seed, deep, z = 0) { L.push([x, y, r, z]); if (deep <= 0 || r < 5) return; const n = 5 + (hash2(seed, 1, 21) * 3 | 0); for (let i = 0; i < n; i++) { const a = (-172 + 164 * (i + 0.3 + 0.4 * hash2(seed, i, 22)) / n) * D2R, k = 0.34 + 0.3 * hash2(seed, i, 23); thlHeap(L, x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.74, r * k, seed * 7 + i + 1, deep - 1, z + r * (0.1 + 0.35 * hash2(seed, i, 24))); } }
// the lumps as heights and light: { W, H, Z, V }. light: where it comes from
function thlLumps(W, H, balls, light, rough = 0.2, seed = 0) {
  const M = { W, H, Z: new Float32Array(W * H).fill(-1e9), V: new Float32Array(W * H), n: 0, all: balls.length }, { Z, V } = M, ll = Math.hypot(...light), lx = light[0] / ll, ly = light[1] / ll, lz = light[2] / ll;
  M.to = k => { for (const end = Math.ceil(k * M.all); M.n < end; M.n++) { const bi = M.n, [bx, by, r, bz, id] = balls[bi], own = id != null, nx = own ? 32 - bx * 0.13 + id * 5 : bi * 5, ny = own ? 32 - by * 0.13 : 0, R1 = r * (1 + rough), a = Math.max(0, Math.floor(bx - R1)), c = Math.min(W, Math.ceil(bx + R1)), e = Math.max(0, Math.floor(by - R1)), f = Math.min(H, Math.ceil(by + R1)); for (let y = e; y < f; y++) { const dy = y + 0.5 - by; for (let x = a; x < c; x++) { const dx = x + 0.5 - bx, rr = r * (1 + rough * (Duo.nz(x * 0.13 + nx + seed, y * 0.13 + ny) * 2 - 1)), d2 = dx * dx + dy * dy; if (d2 >= rr * rr) continue; const dz = Math.sqrt(rr * rr - d2), z = bz + dz, i = y * W + x; if (z > Z[i]) { Z[i] = z; V[i] = (dx * lx + dy * ly + dz * lz) / rr; } } } } return M; };
  return M;
}
// a picture kept under a name, like Duo.still, that can be painted some rows at a time (k: how much of it by now, 0 .. 1) while the keys are being pressed
const THL_WIP = {};
function thlSlow(name, W, H, k, row, over) {
  if (Duo._st[name]) return Duo._st[name]; let e = THL_WIP[name]; if (!e) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H); e = THL_WIP[name] = { c, g, I, D: new Uint32Array(I.data.buffer), y: 0 }; }
  for (const end = Math.ceil(k * H); e.y < end; e.y++) row(e.y, e.D, W); if (e.y >= H) { if (over) over((x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) e.D[y * W + x] = c; }, e.D, W, H); e.g.putImageData(e.I, 0, 0); Duo._st[name] = e.c; delete THL_WIP[name]; } return e.c;
}
const thlLumpStill = (name, M, R, o = {}, part = 1) => { const C = Duo.ramp(R), N = C.length; return thlSlow(name, M.W, M.H, part, (y, D, W) => { for (let x = 0; x < W; x++) { const i = y * W + x, z = M.Z[i]; if (z < -1e8) { if (o.sky) D[i] = o.sky(x, y); continue; } const cr = x && y && (M.Z[i - W] - z > 5 || M.Z[i - 1] - z > 6) || (x < W - 1 && M.Z[i + 1] - z > 6), v = (M.V[i] * 0.5 + 0.5) * (o.gain || 1) + (o.lift || 0), k = Math.floor(v * N - (o.sub ? o.sub(x, y) : 0) + (bayer(x, y) - 0.5) * 0.5) - (cr ? 1 : 0); D[i] = C[clamp(k, 0, N - 1)]; } }); };
// the bank of storm behind the run and the jump: wide, so it can slide. lit: the same with a bolt behind it
const thlBankM = (k = 1) => (thlBankM.m || (thlBankM.m = (() => { const L = []; for (let i = 0; i < 9; i++) thlHeap(L, 40 + i * 104 + 30 * hash2(i, 1, 31), 214 - 26 * hash2(i, 2, 31) - (i % 3 === 1 ? 46 : 0), 62 + 26 * hash2(i, 3, 31), 100 + i, 2, i % 2 ? 0 : -40); for (let i = 0; i < 8; i++) thlHeap(L, 20 + i * 122, 20 + 24 * hash2(i, 5, 31), 50 + 20 * hash2(i, 6, 31), 200 + i, 1, -120); return thlLumps(900, 300, L, [0.3, -0.55, 0.5], 0.2, 3); })())).to(k);
const thlBank = (lit, k = 1) => thlLumpStill(lit ? 'thlBankL' : 'thlBank', thlBankM(), lit ? THL_CLIT : THL_CL, { gain: lit ? 0.96 : 0.86, lift: lit ? -0.13 : -0.1, sky: () => Duo.hex(lit ? '#141c44' : '#060a1e') }, k);

// the same bank over the ridge itself, down to the grass
const thlRoof = lit => Duo.still(lit ? 'thlRoofL' : 'thlRoof', AW + 16, 260, (put, D, W, H) => { const c = thlBank(lit), B = new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer), far = Duo.ramp(lit ? ['#2a3866', '#1c2850'] : ['#141d40', '#0c132c']); for (let x = 0; x < W; x++) { const X = x - 8, cr = Math.min(H - 8, srCrest(X)), h = [cr - 20 - 26 * Duo.fbm(X * 0.012, 5), cr - 6 - 16 * Duo.fbm(X * 0.02, 9)]; for (let y = 0; y < cr + 8; y++) { const Y = y - 8; put(x, y, Y > h[1] ? far[1] : Y > h[0] ? far[0] : B[Math.min(299, y + 62) * c.width + (x + 200)]); } } });
// ---- down the line: the ridge from its near end, going away to a point
const THL_LX = z => 320 + 150 * Math.sin(1.1 / (0.35 + z * 0.5) + 0.35) / (1 + z * 0.9), THL_LY = z => 118 + 176 / z;
// the sky and the low ground behind it
const thlRidge0 = () => thlRidge0.m || (thlRidge0.m = (() => { const W = AW + 16, H = AH + 16, D = new Uint32Array(W * H);
    const M = thlBankM(), C = Duo.ramp(THL_CL), F = Duo.ramp(['#070a1a', '#0c1228', '#141c3a', '#1e2a50']);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = x - 8, Y = y - 8; if (Y < 134) { const i = Math.min(299, y + 96) * M.W + ((x + 120) % 900), z = M.Z[i]; D[y * W + x] = (z < -1e8 ? Duo.hex('#060a1e') : C[clamp(Math.floor((M.V[i] * 0.5 + 0.42) * 6.4 + (bayer(x, y) - 0.5) * 0.5), 0, 5)]); } else D[y * W + x] = F[clamp(Math.floor((0.9 - (Y - 134) / 110 + (Duo.nz(X * 0.02, Y * 0.07) - 0.5) * 0.7) * 4 + (bayer(x, y) - 0.5) * 0.7), 0, 3)]; }
    return D;
})());
function thlRidge() {
  return Duo.still('thlRidge', AW + 16, AH + 16, (put, D, W, H) => {
    D.set(thlRidge0()); const G = Duo.ramp(['#05080e', '#0a1216', '#14221e', '#223a2a', '#365438', '#587a48']);
    // hills on both sides, then the ridge itself: grass down the middle, rock falling away
    for (let l = 0; l < 2; l++) for (let x = 0; x < W; x++) { const h = Math.round(20 - l * 8 + 24 * Duo.fbm(x * 0.022 + l * 30, 7 + l) - 10 * Math.exp(-(((x - 330) / 70) ** 2))); for (let y = 150 + l * 10 - h; y < 170 + l * 10; y++) put(x, y, Duo.hex(y < 152 + l * 10 - h ? ['#26365e', '#1a2748'][l] : ['#0c1228', '#080d1c'][l])); }
    for (let y = 0; y < H; y++) { const Y = y - 8; if (Y < 128) continue; const z = 176 / (Y - 118), cx = THL_LX(z), hw = 210 / z; for (let x = 0; x < W; x++) { const X = x - 8, u = (X - cx) / hw, e = 0.62 + 0.24 * Duo.nz(9 / z + (X > cx ? 40 : 0), 3) + 0.12 * Duo.nz(40 / z, X > cx ? 7 : 1); const a = Math.abs(u); if (a > e * 1.75) continue; if (a > e) { const k = (a - e) / (e * 0.75), r = Duo.nz(u * 5 + 20, 26 / z) * 0.6 + Duo.nz(u * 13, 70 / z) * 0.4; if (k > 0.4 + r * 0.8) continue; put(x, y, G[clamp(Math.floor((r * 0.8 - k * 0.5 + (u > 0 ? 0.2 : 0)) * 5), 0, 3)]); continue; }
      const path = Math.exp(-((u / 0.2) ** 2)), bl = Duo.nz(u * 26 + 7, 60 / z + u * 6) * 0.62 + Duo.nz(u * 60, 130 / z) * 0.38; let v = 0.32 + (bl - 0.5) * 1.1 + 0.16 * (1 - a / e) - Math.min(0.2, z * 0.02) - path * 0.18; put(x, y, a > e - 0.05 && bl > 0.45 ? G[4] : G[clamp(Math.floor(v * 6 + (bayer(x, y) - 0.5) * 0.5), 0, 5)]); } }
  });
}
const THL_LZ = [7.6, 4.8, 3.1, 2.05, 1.38, 0.9], thlRod = i => { const z = THL_LZ[i]; return { x: THL_LX(z) - 8 / z, y: THL_LY(z), L: 164 / z, w: 9 / z, a: (-90 - 14 + (i % 2) * 7) * D2R }; };
function thlLine(q, T) {
  q.drawImage(thlRidge(), -8, -8); const walk = T - THL_T.walk, on = i => T >= THL_T.walk + i * 0.055;
  if (walk > 0) { const f = Math.floor(T * 18), a = thlRod(0); thlBolt(q, Duo.jag(a.x + 60 * (hash2(f, 1, 2) - 0.2), -10, a.x + Math.cos(a.a) * a.L, a.y + Math.sin(a.a) * a.L, f, 0.14), { w: 7, R: THL_BOLT, forks: 0.8, seed: f, taper: 0.2 }); }
  for (let i = 0; i < 6; i++) {
    const r = thlRod(i), d = T - THL_T.rods[i]; if (d < -0.05) continue; const nx = r.x + Math.cos(r.a) * r.L, ny = r.y + Math.sin(r.a) * r.L; if (d < 0) { const k = 1 + d / 0.05; thlArrow(q, lerp(r.x - 150 / THL_LZ[i], r.x, k), lerp(r.y - 330 / THL_LZ[i], r.y, k), r.a, r.L, r.w, {}); continue; }
    if (on(i)) Duo.pool(q, r.x, r.y, 120 / THL_LZ[i] + 12, ['#14204c', '#2c4cae', '#66a0f0', '#fff0b0'], 0.95, 0.3);
    Duo.rect(q, r.x - r.w * 1.6, r.y - r.w * 0.3, r.w * 3.4, Math.max(1, r.w * 0.8), THL_SOD[0]); const wob = Math.sin(d * 70) * Math.exp(-d * 11) * 0.12; thlArrow(q, r.x, r.y, r.a + wob, r.L, r.w, { bare: true, hot: on(i) ? 1 : 0 }); Duo.rect(q, r.x - r.w * 1.3, r.y - r.w * 0.2, r.w * 2.7, Math.max(1, r.w * 0.5), THL_SOD[2]);
    thlSod(q, r.x, r.y, d, i + 5, { n: 9, spread: 84 / THL_LZ[i], h: 80 / THL_LZ[i], size: 8 / THL_LZ[i], g: 520 / Math.max(1, THL_LZ[i] * 0.7) });
    if (on(i) && i < 5 && T >= THL_T.walk + (i + 0.4) * 0.055) { const b = thlRod(i + 1), f = Math.floor(T * 20), k = clamp((T - THL_T.walk - (i + 0.4) * 0.055) / 0.04, 0, 1), bx = b.x + Math.cos(b.a) * b.L, by = b.y + Math.sin(b.a) * b.L; thlBolt(q, Duo.jag(nx, ny, lerp(nx, bx, k), lerp(ny, by, k), f + i * 3, 0.24), { w: 20 / (THL_LZ[i] + 0.8), R: THL_BOLT, forks: 0.7, seed: f + i, taper: -0.4 }); }
  }
  thlRain(q, T, 90, { lit: walk > 0 ? 1 : 0 });
}
// the two of them, black against it. What stands up behind them is a pair of antlers, if you know to look
function thlSplash(q, T, S) {
  const a = Duo.at(S, 'actor', T), b = Duo.at(S, 'partner', T), cx = (a.x + b.x) / 2, gy = Math.round(a.y + 4), k = T - THL_T.pose, f = Math.floor(T * 12), up = Math.min(1, 0.25 + k * 7), lit = k < 0.09 || !Duo.calm() && hash2(f, 1, 5) > 0.6; Duo.rect(q, -8, -8, AW + 16, AH + 16, '#060a1e'); q.drawImage(thlBank(lit), Math.round(cx - 470 - k * 12), gy - 262);
  const P = [[6, 0], [13, 34], [8, 50], [40, 84], [36, 104], [64, 134], [58, 156], [78, 190]], arm = [[1, [[13, 34], [40, 40], [46, 56], [74, 62], [84, 84]], 9], [3, [[40, 84], [74, 88], [80, 104], [112, 116], [120, 140]], 8], [4, [[36, 104], [16, 122], [20, 138], [4, 168]], 7], [5, [[64, 134], [96, 146], [100, 164], [124, 190]], 6]];
  for (const s of [-1, 1]) { const pt = (p, i) => [cx + s * (p[0] * 0.92 + (i ? (hash2(i, f, 61 + s) - 0.5) * 7 : 0)), gy - p[1] * 0.78 * up - (i ? (hash2(i, f, 62 + s) - 0.5) * 7 : 0)]; thlBolt(q, P.map(pt), { w: 15, R: THL_BOLT, forks: 0.25, seed: f + s, taper: 0.55 }); for (const [n, A, w] of arm) if (up > 0.6) thlBolt(q, A.map((p, i) => i ? pt(p, i + n * 7) : pt(p, n)), { w, R: THL_BOLT, forks: 0.3, seed: f * 3 + n + s, taper: 0.7 }); }
  Duo.rect(q, -8, gy, AW + 16, 120, '#04060e'); for (let x = -8; x < AW + 8; x++) { const h = Math.round(2 + Duo.nz(x * 0.4, 3) * 7 * Duo.nz(x * 0.05, 9) + (x % 7 === 0 ? 5 * hash2(x, 1, 1) : 0)); Duo.rect(q, x + (h > 5 ? 1 : 0), gy - h, 1, h, '#04060e'); } thlRain(q, T, 70, { lit: 1 });
}

function thlSlide(q, c, W, off, y) { let x = -(((off % W) + W) % W) - 8; for (; x < AW + 8; x += W) q.drawImage(c, Math.round(x), y); }
// the tops of the cloud below the ridge, for where it ends
const thlSeaM = (k = 1) => (thlSeaM.m || (thlSeaM.m = (() => { const L = []; for (let i = 0; i < 12; i++) thlHeap(L, 10 + i * 68 + 16 * hash2(i, 1, 51), 42 + 14 * hash2(i, 2, 51), 30 + 9 * hash2(i, 3, 51), 520 + i, 1, -8); for (let i = 0; i < 9; i++) thlHeap(L, 40 + i * 90 + 20 * hash2(i, 4, 51), 88 + 10 * hash2(i, 5, 51), 46, 540 + i, 1, 12); return thlLumps(760, 116, L, [0.3, -0.6, 0.5], 0.2, 7); })())).to(k);
const THL_FX = 188, THL_FY = 258;          // the end of the ridge, from there
const thlStars = (q, T, n, y1, seed) => { for (let i = 0; i < n; i++) { const x = hash2(i, seed, 1) * (AW + 16) - 8, y = hash2(i, seed, 2) * y1 - 6, b = hash2(i, seed, 3), tw = Math.floor(T * 4 + b * 9) % 11; Duo.rect(q, x, y, 1, 1, b > 0.86 && tw ? '#ffffff' : b > 0.5 ? '#8ea6d8' : '#4c62a0'); if (b > 0.95) { Duo.rect(q, x - 1, y, 3, 1, '#c4dcff'); Duo.rect(q, x, y - 1, 1, 3, '#c4dcff'); } } };
const thlNight = lit => Duo.still(lit ? 'thlNightL' : 'thlNight', AW + 16, AH + 16, (put, D, W, H) => { const R = Duo.ramp(lit ? ['#1c2c66', '#30489a', '#5878c0', '#94acd8', '#e0d4b4', '#fff2c4'] : ['#050a24', '#08123a', '#0e1e54', '#1a3270', '#2e5290', '#5a86b8']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, Duo.tone(R, clamp((y - 20) / 250, 0, 0.99), x, y, 0.9)); });
// the gap in the cloud over the ridge: when each pixel of it opens (O), how broken its edge is there (N), and the night behind it (S)
const thlGap = () => thlGap.m || (thlGap.m = (() => {
  const W = AW, H = 220, n = W * H, O = new Float32Array(n).fill(99), N = new Float32Array(n), S = new Uint32Array(n), k = thlNight(), P = new Uint32Array(k.getContext('2d').getImageData(0, 0, k.width, k.height).data.buffer), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), I = g.createImageData(W, H);
  for (let x = 0; x < W; x++) { const cr = srCrest(x); for (let Y = 0; Y < H; Y++) { const y = Y + 20; if (y > cr) break; const i = Y * W + x, u = (x - 330) / 250, v = (y - 120) / 110; O[i] = Math.sqrt(u * u + v * v) + (Duo.nz(x * 0.03, y * 0.06) - 0.5) * 0.7 + (Duo.nz(x * 0.12, y * 0.2) - 0.5) * 0.2; N[i] = Duo.nz(x * 0.09, y * 0.12); S[i] = P[(y + 8) * k.width + x + 8]; } }
  return { O, N, S, c, g, I, D: new Uint32Array(I.data.buffer) };
})());
// the storm over the ridge, seen whole: heaps of it on a wide dark base
// ---------------------------------------------------------------- the chase: the top of the ridge, and all there is behind it
// Everything goes by at its own speed: the storm, the hills, the cloud lying in the valley, the spurs of rock, the ridge itself, and what's near enough to
// be in the way. Every strip is 960 wide and joins up with itself (Duo.nz comes round again every 64).
const THL_V = 430, THL_D0 = THL_V * (THL_T.slow - THL_T.out), THL_DS = THL_D0 + THL_V * (THL_T.stop - THL_T.slow) / 2, THL_XE = THL_DS + 512;
// how far they've run: a steady pace, then she's skidding, then it stands still, then the camera goes on without the ridge
const thlD = T => { if (T < THL_T.slow) return THL_V * (T - THL_T.out); if (T < THL_T.stop) { const u = (T - THL_T.slow) / (THL_T.stop - THL_T.slow); return THL_D0 + THL_V * (THL_T.stop - THL_T.slow) * (u - u * u / 2); } if (T < THL_T.leave || T >= THL_T.quiet) return THL_DS; const d = T - THL_T.leave; return THL_DS + (d < 0.6 ? 700 * d * d : 252 + 840 * (d - 0.6)); };
const THL_DUSK = ['#080a1e', '#0f1130', '#191a46', '#29265e', '#40356e', '#6a4a74', '#9c6468', '#c98a58'], THL_DUSKL = ['#0d1232', '#18225a', '#26387e', '#3a529e', '#5472b6', '#7a90c4', '#9c98ae', '#c4a87c'];
// lumps near either end of a strip again at the other end, so it joins up with itself
const thlRound = (L, W) => L.flatMap(b => { const r = b[2] * 1.4, o = [b]; if (b[0] - r < 0) o.push([b[0] + W, ...b.slice(1)]); if (b[0] + r > W) o.push([b[0] - W, ...b.slice(1)]); return o; });
const thlDuskM = (k = 1) => (thlDuskM.m || (thlDuskM.m = (() => { const L = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const R = 78 - r * 15, x = 20 + i * 96 + (r & 1) * 46 + 30 * hash2(i, r, 131), y = -6 + r * 44 + 20 * hash2(i, r, 132), id = r * 60 + i * 6; L.push([x, y, R * (0.8 + 0.5 * hash2(i, r, 133)), -r * 26, id]); for (let j = 0; j < 5; j++) { const a = (20 + 140 * hash2(i * 5 + j, r, 134)) * D2R, e = R * 0.86; L.push([x + Math.cos(a) * e, y + Math.sin(a) * e * 0.62, R * (0.24 + 0.24 * hash2(i * 5 + j, r, 135)), -r * 26 + 16, id + j + 1]); } } return thlLumps(960, 250, thlRound(L, 960), [0.25, 0.72, 0.42], 0.2, 5); })())).to(k);
// the sky behind the run: the storm from underneath, a last strip of evening under it, and the rain hanging out of it in curtains
const thlDusk = (lit, k = 1) => { const M = thlDuskM(), C = Duo.ramp(lit ? THL_DUSKL : THL_DUSK), N = 8, B = Duo.ramp(lit ? ['#2c3c7c', '#4c60a2', '#7c86ae', '#b8a07c'] : ['#4a3058', '#7c4456', '#a85c4c', '#c88048']); return thlSlow(lit ? 'thlDuskL' : 'thlDusk', 960, 250, k, (y, D, W) => { for (let x = 0; x < W; x++) {
  const i = y * W + x, z = M.Z[i], u = x / W * 64, e = smooth(clamp((x - W + 170) / 170, 0, 1)), half = (o, v) => lerp(Duo.nz(u * 0.5 + o, v), Duo.nz((u - 64) * 0.5 + 64 + o, v), e), veil = half(y * 0.012, 3) * 0.7 + Duo.nz(u * 2 + y * 0.05, 8) * 0.3, gate = 150 + 26 * half(0, 21); if (z < -1e8 || y > gate + 10 * Duo.nz(u * 3, 4)) { const h = (y - 140) / 96; let v = h * 3.6 - 0.2 + (Duo.nz(u, y * 0.12) - 0.5) * 0.9; if (veil > 0.56) v -= (veil - 0.56) * 13; D[i] = v < -0.6 ? C[3] : B[clamp(Math.floor(v + (bayer(x, y) - 0.5) * 0.7), 0, 3)]; continue; }
  const cr = x && y && (M.Z[i - W] - z > 5 || M.Z[i - 1] - z > 6) || (x < W - 1 && M.Z[i + 1] - z > 6), v = (M.V[i] * 0.5 + 0.5) * (0.42 + 0.62 * y / 180) + (lit ? 0.02 : -0.05); D[i] = C[clamp(Math.floor(v * N + (bayer(x, y) - 0.5) * 0.5) - (cr ? 1 : 0), 0, N - 1)]; } }); };
// far hills, two rows
const thlFells = () => Duo.still('thlFells', 960, 90, (put, D, W, H) => { const C = [['#5a3f62', '#3a2c56'], ['#3c3260', '#241f48'], ['#28254e', '#171636']]; for (let l = 0; l < 3; l++) for (let x = 0; x < W; x++) { const u = x / W * 64, h = Math.round([44, 26, 8][l] + [38, 34, 24][l] * (Duo.nz(u * [1, 1, 2][l] + l * 9, 13 + l) * 0.7 + Duo.nz(u * 4, 3 + l) * 0.22 + Duo.nz(u * 12, 5 + l) * 0.08)); for (let y = Math.max(0, H - h); y < H; y++) put(x, y, Duo.hex(y < H - h + 2 ? C[l][0] : C[l][1])); } });
// the cloud lying in the valley beside the ridge
const THL_FOG = ['#0e0c26', '#181438', '#261e4c', '#382b5e', '#523c6c', '#80586e'];
const thlValeM = () => thlValeM.m || (thlValeM.m = (() => { const L = [], W = 960; for (let r = 0; r < 3; r++) for (let i = 0; i < [16, 13, 11][r]; i++) { const n = [16, 13, 11][r], x = (i + 0.5 * (r & 1)) * W / n + 18 * (hash2(i, r, 121) - 0.5), y = 74 + r * 26 + 20 * (hash2(i, r, 122) - 0.5) - (r === 0 && i % 3 === 0 ? 18 : 0), R = 30 + r * 9 + 9 * hash2(i, r, 123), id = 300 + r * 80 + i * 5; L.push([x, y, R, r * 20, id]); for (let j = 0; j < 4; j++) { const a = (-166 + 44 * j + 22 * hash2(i * 4 + j, r, 124)) * D2R; L.push([x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.66, R * (0.32 + 0.24 * hash2(i * 4 + j, r, 125)), r * 20 + 8, id + j + 1]); } } return thlLumps(W, 150, thlRound(L, W), [0.36, -0.62, 0.42], 0.2, 7).to(1); })());
const thlVale = () => thlLumpStill('thlVale', thlValeM(), THL_FOG, { gain: 0.9, lift: -0.1 });
// spurs of rock standing out of it, with what's left of the trees
const thlSpurs = () => Duo.still('thlSpurs', 960, 150, (put, D, W, H) => {
  const R = Duo.ramp(['#070a18', '#0e1326', '#181f38', '#2a2f4e', '#5c4c5e']); for (const [x0, w, h, sd] of [[90, 120, 96, 1], [330, 70, 60, 2], [540, 150, 120, 3], [800, 90, 78, 4]]) for (let i = -w; i <= w; i++) { const u = i / w, top = h * (1 - Math.abs(u) ** 1.25) * (0.74 + 0.5 * Duo.nz(i * 0.06 + sd * 9, 2)) - (Math.floor(i / 9) & 1 ? 4 : 0); for (let y = 0; y < top; y++) { const X = (x0 + i + W) % W, Y = H - 1 - y, g = Duo.nz(i * 0.12 + y * 0.05, y * 0.03 + sd * 5), e = top - y; put(X, Y, R[e < 2 ? 4 : e < 4 ? 3 : clamp(Math.floor(g * 3.2 + (i > (h - y) * 0.3 - 4 + 22 * (Duo.nz(y * 0.13 + sd * 3, 9) - 0.5) ? 0.5 : -0.4)), 0, 3)]); } }
  const tree = (x, y, h, lean, sd) => { const go = (x, y, a, L, w, d) => { const n = Math.ceil(L); for (let i = 0; i < n; i++) { x += Math.cos(a); y += Math.sin(a); a += (hash2(i, sd + d, 7) - 0.5) * 0.26; for (let k = 0; k < Math.max(1, w * (1 - i / n * 0.5)); k++) put((x + k + W) % W, y, R[k === 0 ? 0 : k > w * 0.6 ? 4 : 1]); if (d < 3 && i > n * 0.3 && hash2(i, sd + d * 3, 8) < 0.16) go(x, y, a + (hash2(i, sd, 9) < 0.5 ? -1 : 1) * (0.5 + 0.4 * hash2(i, sd, 10)), L * 0.46 * (1 - i / n * 0.4), w * 0.6, d + 1); } }; go(x, y, -Math.PI / 2 + lean, h, 5, 0); };
  tree(112, 70, 54, 0.3, 11); tree(560, 44, 40, 0.42, 23); tree(505, 80, 46, 0.2, 31); tree(806, 88, 56, 0.35, 47);
  // their feet are in the cloud: heaps of it eat into them from below
  const F = Duo.ramp(['#382b5e', '#523c6c', '#6c4e74']), top = new Int16Array(W); for (let i = 0; i < 40; i++) { const c = i * 24 + 14 * hash2(i, 1, 161), r = 13 + 15 * hash2(i, 2, 161), up = 2 + 12 * hash2(i, 3, 161); for (let x = Math.ceil(c - r); x <= c + r; x++) { const h = Math.round(up + Math.sqrt(1 - ((x - c) / r) ** 2) * r * 0.7), X = (x + W) % W; if (h > top[X]) top[X] = h; } }
  for (let x = 0; x < W; x++) for (let y = 0; y < top[x]; y++) { const i = (H - 1 - y) * W + x; if (D[i]) D[i] = y > top[x] - 2 ? F[2] : y > top[x] - 5 && bayer(x, y) < 0.6 ? F[1] : 0; }
});
// the ridge: grass bent over by the wind, a track worn down the middle of it, stones
const THL_GRASS = ['#060911', '#0c1419', '#152421', '#22372a', '#385034', '#5c6c3a', '#a08c48'];
const thlTurf = () => Duo.still('thlTurf', 960, 118, (put, D, W, H) => {
  const G = Duo.ramp(THL_GRASS), E = Duo.ramp(['#0c0c14', '#191820', '#2a2630', '#40363a', '#5e4c44']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W * 64, top = 8 + 4 * Duo.nz(u, 2) + 3 * Duo.nz(u * 4, 8); if (y < top) continue; const f = (y - 10) / (H - 10), row = 1 + f * 2.2, n = lerp(Duo.nz(u * 4, y * 0.3 / row + 3), Duo.nz(u * 2, y * 0.3 / row + 3), f) * 0.55 + Duo.nz(u * 14 + y * 0.4, y * 0.24) * 0.45, trk = Math.exp(-(((y - 40 - 7 * Duo.nz(u, 31)) / 15) ** 2)); let v = 0.5 + (n - 0.5) * 1.05 - f * 0.34 + (y < top + 3 ? 0.5 : 0); if (trk > 0.35 + 0.4 * Duo.nz(u * 5, y * 0.2)) { put(x, y, E[clamp(Math.floor((0.62 - f * 0.4 + (n - 0.5) * 1.1) * 5 + (bayer(x, y) - 0.5) * 0.5), 0, 4)]); continue; } put(x, y, G[clamp(Math.floor(v * 7 + (bayer(x, y) - 0.5) * 0.45), 0, 6)]); }
  // blades along the far edge and in tufts, all leaning the way the wind goes
  const blade = (x, y, h, c, d) => { for (let i = 0; i < h; i++) put((Math.round(x - (i * i) / h * 0.55) + W) % W, y - i, i > h - 2 ? d : c); }; for (let i = 0; i < 420; i++) { const x = hash2(i, 1, 141) * W, u = x / W * 64; blade(x, 11 + 4 * Duo.nz(u, 2) + 3 * Duo.nz(u * 4, 8), 4 + 7 * hash2(i, 2, 141), G[2 + (i % 3)], G[i % 4 ? 5 : 6]); } for (let i = 0; i < 70; i++) { const x = hash2(i, 3, 141) * W, y = 26 + 84 * hash2(i, 4, 141) ** 0.8; if (y > 34 && y < 58) continue; for (let j = 0; j < 7; j++) blade(x + j * 1.7 - 5, y + (j % 3), 6 + 8 * hash2(i, j, 142) * (0.6 + y / 110), G[1 + (j % 3)], G[y < 60 ? 5 : 4]); }
});
// a rock: cut out of planes, so it has faces, with the evening on one side of it. s: half its width
function thlRock(i) {
  const [w, h, sd] = [[34, 34, 3], [22, 20, 8], [46, 52, 14], [30, 17, 21], [60, 40, 33], [38, 46, 57]][i], W = w * 2 + 12, H = h + 14; return Duo.still('thlRock' + i, W, H, (put, D) => {
    const R = Duo.ramp(['#080a16', '#121528', '#1e2238', '#30334c', '#4c4a5c', '#7a6660', '#b48c60']), P = []; for (let k = 0; k < 15; k++) { const a = hash2(k, sd, 1) * TAU, e = 0.25 + 1.0 * hash2(k, sd, 2), nx = Math.cos(a) * Math.sin(e), ny = Math.sin(a) * Math.sin(e), nz = Math.cos(e); P.push([nx, ny, nz, 0.72 + 0.3 * hash2(k, sd, 3)]); } for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.04 + 0.92 * k / 6); P.push([Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0.28, 0.86 + 0.16 * hash2(k, sd, 4)]); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = (x - W / 2) / w, Y = (y - H + 4) / h; if (Y > 0.02 + 0.05 * Math.sin(x)) continue; let z = 1e9, b = null; for (const p of P) { const q = (p[3] - p[0] * X - p[1] * (Y + 0.12)) / p[2]; if (q < z) { z = q; b = p; } } if (z <= 0) continue; const l = b[0] * 0.62 - b[1] * 0.66 + b[2] * 0.2, n = Duo.nz(x * 0.3 + sd, y * 0.3) - 0.5, edge = z < 0.16; let v = 0.3 + l * 0.62 + n * 0.28 - 0.16 * (1 + Y); put(x, y, edge && l < 0.3 ? R[0] : R[clamp(Math.floor(v * 7 + (bayer(x, y) - 0.5) * 0.4), 0, 6)]); }
    const G = Duo.ramp(THL_GRASS); for (let j = 0; j < w; j++) { const x = W / 2 - w + j * 2 + 2 * hash2(j, sd, 6), hh = 4 + 8 * hash2(j, sd, 7); for (let k = 0; k < hh; k++) put(x - k * k / hh * 0.5, H - 3 - k + 2 * hash2(j, sd, 9), G[k > hh - 2 ? 4 : 1 + j % 2]); }
  });
}
// where they lie: how far along, how near (0 behind the track, 1 in front of it), which
const THL_ROCKS = [[330, 0, 1], [560, 0, 0], [700, 1, 3], [905, 0, 3], [1420, 0, 2], [1290, 1, 1], [1560, 0, 1], [1905, 1, 3], [2050, 0, 0], [2230, 0, 3], [2480, 1, 1], [2560, 0, 2], [2790, 0, 1], [2890, 1, 3]];
// near enough to be black: grass and stones going past in front of everything
const thlNear = () => Duo.still('thlNear', 1200, 96, (put, D, W, H) => { const C = Duo.ramp(['#04050c', '#090c16', '#141a26']); for (const [x0, w, h, sd] of [[60, 70, 46, 1], [330, 40, 26, 2], [640, 96, 62, 3], [960, 52, 32, 4]]) for (let i = -w; i <= w; i++) { const u = i / w, top = h * Math.sqrt(1 - u * u) * (0.8 + 0.3 * Duo.nz(i * 0.1 + sd, 4)) + 8; for (let y = 0; y < top; y++) put((x0 + i + W) % W, H - 1 - y, C[top - y < 2 ? 2 : top - y < 6 && u > 0 ? 1 : 0]); } for (let i = 0; i < 330; i++) { const x = hash2(i, 1, 151) * W, h = 12 + 34 * hash2(i, 2, 151) ** 1.6, w = 1 + (i % 3 === 0 ? 1 : 0); for (let k = 0; k < h; k++) for (let j = 0; j <= w; j++) put((Math.round(x - k * k / h * 0.7) + j + W) % W, H - 1 - k, C[k > h * 0.7 ? 1 : 0]); } });
// the shadow under somebody running
const thlUnder = (q, x, y, w, up = 0) => { const r = w * (1 - clamp(up / 160, 0, 0.6)); for (let j = -3; j <= 3; j++) { const n = r * Math.sqrt(1 - (j / 3.7) ** 2); Duo.rect(q, x - n, y + j, n * 2, 1, '#05060e'); } };
// how somebody runs: eight drawings to a stride, both arms going. In two of the eight she's off the ground, in the rest one foot is on it. u: strides
const thlRunPose = u => { const s = k => Math.sin((u + k) * TAU), c = k => Math.cos((u + k) * TAU), foot = k => { const w = c(k); return [Math.round(9.5 * w), Math.max(0, Math.round(-s(k) * 8 + (w < -0.3 ? 2.4 : 0)))]; }, a = foot(0), b = foot(0.5), hop = Math.cos(u * 2 * TAU); return { ff: a[0] + 2, ffy: a[1], fb: b[0], fby: b[1], drop: 2 - Math.round(1.4 * hop), air: hop > 0.9 ? 3 : 0, lean: 7, tip: 6 }; };
if (typeof ARCH_POSES !== 'undefined') {
  const P = ARCH_POSES; for (let i = 0; i < 8; i++) { const u = i / 8, w = Math.sin(u * TAU); P['thlR' + i] = castPose(Object.assign(thlRunPose(u), { lEx: 6 - 2 * w, lEy: -18, lHx: 10 - 5 * w, lHy: -16 - 3 * w, wa: 34 - 16 * w, pull: 0, wk: 0, rEx: -7 + 3 * w, rEy: -18, rHx: -6 + 9 * w, rHy: -14 - 4 * Math.abs(w), glow: 0.2 })); }
  // in the air, turned back, shooting at the ground behind her; landing backwards; off the cloud's edge; on the rock
  P.thlDn = castPose(archAim(8, -19, 42, 1, { ff: 7, ffy: 7, fb: -8, fby: 3, drop: 2, lean: 3, tip: 14, glow: 1 }));
  P.thlDnL = castPose({ ff: 9, ffy: 5, fb: -8, fby: 6, drop: 1, lean: 1, tip: 12, lEx: 7, lEy: -19, lHx: 11, lHy: -15, wa: 46, pull: 0, wk: 0, rEx: -8, rEy: -24, rHx: -12, rHy: -28, glow: 0.8 });
  P.thlFd = castPose({ ff: 3, fb: -5, ffy: 7, fby: 4, lean: -2, tip: -10, rEx: -8, rEy: -30, rHx: -3, rHy: -31, lEx: 0, lEy: -33, lHx: 4, lHy: -31, wa: -90, pull: 1, glow: 1 }); P.thlFl = castPose({ ff: 4, fb: -5, ffy: 5, fby: 7, lean: -2, tip: -10, rEx: -8, rEy: -25, rHx: -12, rHy: -22, lEx: 4, lEy: -30, lHx: 5, lHy: -36, wa: -90, wk: 0, glow: 0.8 });
  P.thlSk = castPose(archAim(9, -18, 16, 1, { ff: 12, fb: -4, drop: 5, lean: -5, tip: 6, glow: 1 }));
  P.thlSkL = castPose({ ff: 13, fb: -4, drop: 6, lean: -6, tip: 4, lEx: 6, lEy: -20, lHx: 11, lHy: -18, wa: 20, pull: 0, wk: 0, rEx: -8, rEy: -21, rHx: -12, rHy: -23, glow: 0.7 });
  P.thlCl = castPose(archAim(8, -18, 56, 1, { ff: 9, fb: -7, drop: 6, lean: 5, tip: 18, glow: 1 }));
  P.thlClL = castPose({ ff: 9, fb: -8, drop: 5, lean: 3, tip: 16, lEx: 7, lEy: -18, lHx: 10, lHy: -14, wa: 60, pull: 0, wk: 0, rEx: -8, rEy: -25, rHx: -11, rHy: -30, glow: 0.8 });
  P.thlBk = castPose(Object.assign(thlRunPose(0.1), { lean: -4, tip: -4, lEx: 6, lEy: -19, lHx: 9, lHy: -17, wa: 20, wk: 0, rEx: -9, rEy: -18, rHx: -9, rHy: -13 }));
}
if (typeof MAGE_POSES !== 'undefined') {
  // down on the cloud with one hand in it to the wrist; a fistful of it pulled up; and slapped down again
  const P = MAGE_POSES, k = o => mp(Object.assign({ drop: 6, lean: 3, tip: 4, rEx: -6, rEy: -15, rHx: -9, rHy: -20, lEx: 8, lEy: -10, lHx: 12, lHy: -3, bx: -11, by: -31, bo: 1, br: -14, glow: 0.9, palm: 0, look: 1 }, o));
  P.thlKn = k({}); P.thlKn2 = k({ lean: 5, tip: 8, lHx: 14, lHy: -1, rHx: -11, rHy: -23, by: -34 }); P.thlHaul = k({ drop: 3, lean: -3, tip: -10, lEx: 9, lEy: -25, lHx: 8, lHy: -34, rHx: -11, rHy: -18, palm: 1, glow: 1 }); P.thlSlap = k({ drop: 8, lean: 8, tip: 12, lEx: 10, lEy: -10, lHx: 16, lHy: 0, rEx: 2, rEy: -12, rHx: 10, rHy: -2, by: -30, glow: 1 }); P.thlOpen = k({ drop: 3, lean: -1, tip: -4, lEx: 10, lEy: -20, lHx: 17, lHy: -24, rEx: -9, rEy: -19, rHx: -16, rHy: -23, bx: 3, by: -42, palm: 1, glow: 1 }); P.thlClap = k({ drop: 5, lean: 5, tip: 8, lEx: 9, lEy: -18, lHx: 13, lHy: -18, rEx: 3, rEy: -17, rHx: 11, rHy: -17, bx: 6, by: -38, palm: 1, glow: 1 });
}
// what's inside somebody the lightning goes through: they're black, and every bone they have is light. Worked out from the shape of their own picture
function thlXray(st) {
  return DuoFoe.kept(st, 'thlX', () => {
    const { c, g, im } = DuoFoe.px(st), W = st.w, H = st.h, D = new Uint32Array(im.data.buffer), A = im.data, d = new Float32Array(W * H), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[y * W + x]);
    for (let i = 0; i < d.length; i++) d[i] = A[i * 4 + 3] > 90 ? 99 : 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4); } for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4); }
    let top = 0; for (const v of d) top = Math.max(top, v); const K = Duo.hex('#04050e'), E = Duo.hex('#3a62d0'), B = Duo.hex('#ffe9a4'), F = Duo.hex('#f0a838'), bone = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const v = at(x, y); if (v < 2.2) continue; const r = (a, b) => v > a && v >= b || v >= a && v > b, ns = r(at(x, y - 1), at(x, y + 1)), we = r(at(x - 1, y), at(x + 1, y)); if ((ns && we) || (v > 3 && (ns || we) && v >= at(x - 1, y - 1) && v >= at(x + 1, y + 1)) || (v > 3 && (ns || we) && v >= at(x + 1, y - 1) && v >= at(x - 1, y + 1))) bone[y * W + x] = v > top * 0.55 ? 3 : 2; else if (v > top * 0.36 && v < top * 0.86 && v > 4 && (x + (y >> 2)) % 6 < 2) bone[y * W + x] = 1; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!d[i]) { D[i] = 0; continue; } let b = bone[i]; if (!b && d[i] > 2.5) { if (x && bone[i - 1] > 1 || y && bone[i - W] > 1) b = 1; if (x && bone[i - 1] > 2 || y && bone[i - W] > 2 || x < W - 1 && bone[i + 1] > 2) b = 2; } D[i] = b > 1 ? B : b ? F : d[i] < 1.5 ? E : K; }
    g.putImageData(im, 0, 0); return { c, w: W, h: H, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 0 };
  });
}
// what the herd does to them. The arrow knocks them over backwards; the first row picks them up, the next ones have them off their antlers before they're down again, higher and
// further round every time, and then they're all on the biggest antlers there are, and thrown off them, over its back
const THL_HOOK = n => (n === 1 ? [[214, 78]] : n === 2 ? [[236, 74], [180, 104]] : [[250, 70], [206, 112], [166, 62], [232, 128], [188, 40]]);
function thlToss(S, i, T, x0) {
  const J = S.J, L = J.of(i), w = L.w < 0.7 ? L.w * 0.8 : L.w, t = [...THL_T.row.map((t, r) => t + (r ? i * 0.03 : 0)), THL_T.big], hk = THL_HOOK(J.n)[i % 5], bx = lerp(x0, hk[0], L.w < 0.7 ? 0.5 : 1), up = [0, 4, 84 + 14 * (i % 2), 112 - 16 * (i % 2), hk[1]], arc = [22, 16, 20, 24], turn = [0, 14, 130 + 20 * i, 255 - 15 * i, 370 + 12 * i], xs = [x0, lerp(x0, bx, 0.1) - 14 * w, lerp(x0, bx, 0.4) - 6, lerp(x0, bx, 0.7) - 10 * w, bx];
  let r = 4; while (r > 0 && T < t[r]) r--; if (T < t[0]) return null; const d = T - t[r]; if (r === 4) return { x: bx - 210 * w * d, up: Math.max(0, up[4] * w + (430 * d - 620 * d * d) * w), roll: turn[4] + 430 * d };
  const k = clamp(d / (t[r + 1] - t[r]), 0, 1); return { x: lerp(xs[r], xs[r + 1], k), up: Math.max(0, (lerp(up[r], up[r + 1], k) + 4 * arc[r] * k * (1 - k)) * w), roll: lerp(turn[r], turn[r + 1], k) };
}
// where each of them is while they're after her. i: 0 is the front one. Every one runs on its own feet: it pushes off, it's off the ground for a moment, it comes down
// the boulder in the way at the start: she goes over it, the front one goes through it. Where it is just then
const THL_SMX = 402;
const THL_CAGE = [226, 92], thlSpot = (n, i) => n === 1 ? [226, 286] : n === 2 ? [[272, 290], [158, 278]][i] : i < 3 ? [[304, 292], [214, 274], [126, 298]][i] : [170 + 40 * (i - 3), 268];
function thlFoeAt(S, i, T) {
  const J = S.J, L = J.of(i), n = J.n, s = thlSpot(n, i), big = L.w < 0.5, w = big ? 0.4 : 1, f = 2.7 + 0.35 * hash2(i, 1, 161), u = T * f + i * 0.37, k = u - Math.floor(u), run = 1 - smooth(clamp((T - THL_T.slow - 0.3) / 0.5, 0, 1)), m = S.mem; let x = s[0] + 9 * Math.sin(T * 1.9 + i * 2.1) * run, up = Math.max(0, Math.sin(k * Math.PI) * 2 - 1) * 7 * w * run, roll = 6 * Math.cos(k * Math.PI) * w * run, hurt = 0;
  x -= 260 * (1 - smooth(clamp((T - THL_T.out - 0.12 - i * 0.12) / 0.75, 0, 1)));          // they come in from behind
  for (const [t, who, far] of [[THL_T.swing, 0, 62], [THL_T.swing2, 1 % n, 96], [THL_T.swing2 + 0.1, 0, 34], [THL_T.swing3, 0, 74], [THL_T.smash, 0, THL_SMX - 78 - s[0]]]) if (who === i) { const d = T - t; if (d > -0.42 && d < 0.5) x += far * (t === THL_T.smash ? 1 : w) * (d < 0 ? smooth((d + 0.42) / 0.42) ** 2 : 1 - smooth(d / 0.5)); }
  if (m.hits) for (const h of m.hits) if (h.k === i) { const d = T - h.t; if (d > 0 && d < 0.95) { x -= 50 * w * (d < 0.12 ? 0 : d < 0.4 ? smooth((d - 0.12) / 0.28) : 1 - smooth((d - 0.4) / 0.55)); hurt = Math.max(hurt, d < 0.42 ? 1 : 1 - smooth((d - 0.42) / 0.3)); if (d < 0.14) { up = 0; roll = 0; } } }
  const sh = T - THL_T.shut; if (sh > 0) { hurt = Math.max(hurt, sh < 0.24 ? 1 : 1 - smooth((sh - 0.24) / 0.2)); x += sh < 0.06 ? 0 : 3 * Math.sin(T * 40) * Math.max(0, 1 - sh * 3); } const bk = T - THL_T.bars - 0.02 - i * 0.05; if (bk > 0) { hurt = Math.max(hurt, bk < 0.3 ? 1 : 0.6); x -= (i === 1 ? -1 : 1) * 16 * w * smooth(clamp(bk / 0.16, 0, 1)); } else if (bk > -0.34) x += (i === 1 ? -1 : 1) * 12 * w * smooth((bk + 0.34) / 0.34);
  if (T > THL_T.ridge) { hurt = 0.3; const e = thlToss(S, i, T, x); if (e) return { x: Math.max(30, e.x), y: s[1], up: e.up, roll: e.roll, hurt: 1, air: true }; }
  return { x: Math.max(27, x), y: s[1], up, roll, hurt, air: false };
}
// the arrows in the ground: [when it's in, how far along the ridge, y, its lean, which line of them: 0 the one, 1 near, 2 far, 3 the cage's]
const THL_FLY = 0.09, thlPegs = () => thlPegs.m || (thlPegs.m = (() => {
  const L = []; THL_T.a.forEach((t, i) => L.push([t + THL_FLY, thlD(t) + 372 - (i % 2) * 14, 291 + (i % 2) * 5, -112 + 9 * (i % 3), 0])); THL_T.b.forEach((t, i) => L.push([t + THL_FLY, [36, 62, 148, 170, 268, 292][i] + thlD(THL_T.h[4]), i % 2 ? 262 : 309, -100 + 16 * (i % 2) - i, i % 2 ? 2 : 1]));
  [[92, 264], [360, 312], [190, 261], [70, 309], [288, 263], [172, 315], [376, 268], [268, 316]].forEach((p, i) => L.push([THL_T.c[i] + THL_FLY, THL_DS + p[0], p[1], -90 + (p[0] - 226) * 0.07 + 5 * (i % 3 - 1), 3])); return L;
})());
const THL_PEG = 42, thlNock = (p, T) => { const a = p[3] * D2R; return [p[1] - thlD(T) + Math.cos(a) * THL_PEG, p[2] + Math.sin(a) * THL_PEG]; };
function thlPegsAt(q, T, near) {          // near: those nearer than the ones who run between them
  if (T < THL_T.out || T >= THL_T.leave + 0.7) return; const f = Math.floor(T * 14); thlPegs().forEach((p, i) => { const d = T - p[0], x = p[1] - thlD(T); if (d < 0 || x < -30 || x > AW + 30 || (p[2] > 286) !== near) return; if (p[4] === 3 && T > THL_T.row[0]) return; const hot = p[4] === 0 ? T > THL_T.slap : p[4] < 3 ? T > THL_T.fork : T > THL_T.shut - 0.2, wob = Math.sin(d * 70) * Math.exp(-d * 11) * 0.16; if (hot) Duo.pool(q, x, p[2], 46, ['#14204c', '#2c4cae', '#66a0f0', '#e6c070'], 0.75, 0.24); thlArrow(q, x, p[2], p[3] * D2R + wob, THL_PEG, 4, { bare: true, hot: hot ? 1 : 0 }); Duo.rect(q, x - 6, p[2] - 1, 12, 3, THL_SOD[1]); Duo.rect(q, x - 5, p[2] - 2, 5, 1, THL_SOD[3]); if (hot && hash2(f, i, 3) > 0.5) { const n = thlNock(p, T); thlBolt(q, Duo.jag(n[0], n[1], n[0] + (hash2(f, i, 5) - 0.5) * 34, n[1] - 14 - 16 * hash2(f, i, 6), f, 0.3), { w: 3.4, R: THL_BOLT, forks: 0.3, seed: f + i, taper: 0.8 }); } if (d < 0.6) thlSod(q, x, p[2], d, i + 21, { n: 7, spread: 44, h: 38, size: 3.6 }); });
}
// lightning along a line of them, faster than anybody. It has gone from the first to the last of the points by t1; what it leaves lives a few drawings
function thlRunner(q, T, t0, t1, P0, w, seed, R = THL_BOLT, life = 0.26) {          // P0: [when it gets there, x, y]
  const n = P0.length - 1; if (n < 1) return; t0 = P0[0][0]; t1 = P0[n][0]; if (T < t0 || T > t1 + life) return; const P = P0.map(p => [p[1], p[2]]), at = t => { if (t <= t0) return 0; for (let i = 0; i < n; i++) if (t < P0[i + 1][0]) return i + (t - P0[i][0]) / Math.max(1e-4, P0[i + 1][0] - P0[i][0]); return n; }, f = Math.floor(T * 20), k = at(T), tail = at(T - 0.16) * 0.96, A = []; for (let i = 0; i < n; i++) { if (i + 1 < tail || i > k) continue; const a = P[i], b = P[i + 1], u1 = Math.min(1, k - i), J = Duo.jag(a[0], a[1], lerp(a[0], b[0], u1), lerp(a[1], b[1], u1), f * 5 + i + seed, 0.2); if (A.length) J.shift(); A.push(...J); }
  if (A.length > 1) thlBolt(q, A, { w, R, forks: 0.75, seed: f * 3 + seed, taper: -0.35, tip: (tail > 0 ? 1 : 0) + (T >= t1 ? 2 : 0), gone: clamp((T - t1) / life * 1.2 - 0.2, 0, 0.85) });
  if (T < t1 && A.length) { const e = A[A.length - 1]; for (let i = 0; i < 4; i++) { const a = (i + hash2(f, i, seed)) / 4 * TAU, L = 16 + 22 * hash2(f, i, seed + 1); thlBolt(q, Duo.jag(e[0], e[1], e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L, f + i, 0.25), { w: w * 0.5, R: i % 2 ? THL_HOT : R, forks: 0, seed: f + i, taper: 0.9 }); } }
}
// ---- her cloud
const THL_NIMB = ['#0a0e28', '#141c46', '#24336e', '#3c5296', '#6680b8', '#a2b0d0'], THL_NIMBL = ['#10183e', '#1e2f74', '#3252a8', '#5a80c4', '#b08a4c', '#ecbc5c'];
// size: half how long it is. part: 0 the back of it, 1 what comes up in front of her
function thlNimbus(q, T, x, y, size, lit, part, seed = 0) {
  Duo.cel(q, 'thlNb' + part + seed, T, 20, x - size * 2.6, y - size * 0.7, size * 3.9, size * 1.5, null, { ph: part * 0.5, paint: (g, t) => {
    const L = []; if (part) { for (let i = 0; i < 5; i++) L.push([x + (i - 1.8) * size * 0.34, y + 6 + 2 * Math.sin(t * 7 + i * 2), size * (0.23 + 0.07 * hash2(i, 1, 171)), 20 + i]); } else { for (let i = 0; i < 8; i++) L.push([x + (i / 7 - 0.5) * size * 1.7, y + 9 + 3 * Math.sin(t * 6 + i * 1.7) + (i % 2) * 4, size * (0.36 + 0.14 * Math.sin((i + 0.6) / 8 * Math.PI)), i % 2 ? 6 : 0]); L.push([x + size * 0.86, y + 5, size * 0.3, 4]);
      // rags of it left behind
      for (let i = 0; i < 9; i++) { const u = ((i / 9 + t * 1.6) % 1); L.push([x - size * (0.8 + 1.5 * u), y + 9 + 5 * Math.sin(i * 2.3 + t * 4) - 6 * u, size * 0.3 * (1 - u) + 1.5, -6]); } }
    Duo.billow(g, L, lit ? THL_NIMBL : THL_NIMB, { light: lit ? [0.1, 0.1, 1] : [0.5, -0.8, 0.4], rough: 0.24, seed: 5 + seed, t: t * 0.5, lift: lit ? -0.24 : 0 });
  } });
}
// ---- the ground behind them going up: every fifty paces of the crest torn out in slabs, turf and all, and lightning coming up between them
const thlCrestF = T => -70 + 440 * (T - THL_T.crest), thlCrests = () => thlCrests.m || (thlCrests.m = (() => { const L = []; let X = Math.ceil((thlD(THL_T.crest) - 70) / 50) * 50; for (let T = THL_T.crest; T < 11.02; T += 1 / 120) while (thlCrestF(T) + thlD(T) >= X) { L.push([T, X, L.length]); X += 50; } return L; })());
const THL_CLAY = ['#07070e', '#15121c', '#2a2028', '#453238', '#6c4c48', '#a4765c'];
// one slab of it: stood up on its edge, w wide, h high, leaning over by a (radians). hot: how much light is on it from under
function thlSlab(g, x, y, w, h, a, seed, hot) {
  const c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + u * c + v * s, y + u * s * 0.4 - v * c], C = THL_CLAY, G = THL_GRASS, r = i => hash2(seed, i, 186), t0 = h * (0.86 + 0.14 * r(1)), t1 = h * (0.8 + 0.2 * r(2)), tm = h * (0.92 + 0.12 * r(3)), m = w * (r(4) - 0.5) * 0.4, th = 5 + w * 0.2, pl = (P, col) => Duo.poly(g, P, col);
  pl([p(-w / 2 - 2, -4), p(-w / 2 - 3, t0 + 2), p(m, tm + 3), p(w / 2 + 2, t1 + 2), p(w / 2 + th + 2, t1 - 3), p(w / 2 + th + 2, -4)], C[0]);
  pl([p(w / 2, -4), p(w / 2, t1), p(w / 2 + th, t1 - 4), p(w / 2 + th * 0.8, h * 0.4), p(w / 2 + th, -4)], C[1]);
  pl([p(-w / 2, -4), p(-w / 2 - 1, t0), p(m, tm), p(w / 2, t1), p(w / 2, -4)], C[3]); pl([p(-w / 2, -4), p(-w / 2, h * 0.34), p(-w * 0.1, h * 0.26), p(w * 0.2, h * 0.42), p(w / 2, h * 0.3), p(w / 2, -4)], C[2]);
  pl([p(-w / 2, t0 * 0.5), p(-w / 2 - 1, t0), p(m, tm), p(m - w * 0.16, tm * 0.7)], C[4]); pl([p(-w * 0.12, h * 0.62), p(w * 0.12, h * 0.5), p(w * 0.05, h * 0.4), p(-w * 0.2, h * 0.52)], C[2]); pl([p(w * 0.14, h * 0.78), p(w * 0.34, h * 0.7), p(w * 0.26, h * 0.6), p(w * 0.1, h * 0.68)], C[4]);
  if (hot > 0.1) { pl([p(-w / 2, -4), p(-w / 2, h * 0.5 * hot), p(-w * 0.18, h * 0.26 * hot), p(w * 0.1, h * 0.44 * hot), p(w / 2, h * 0.2 * hot), p(w / 2, -4)], hot > 0.6 ? '#e6a040' : '#a05a28'); if (hot > 0.55) pl([p(-w * 0.4, -4), p(-w * 0.3, h * 0.2 * hot), p(w * 0.1, h * 0.16 * hot), p(w * 0.3, -4)], '#ffd890'); }
  // the turf it still has on, and the roots hanging off it
  pl([p(-w / 2 - 3, t0 - 5), p(-w / 2 - 3, t0 + 2), p(m, tm + 4), p(w / 2 + 2, t1 + 3), p(w / 2 + th + 1, t1 - 1), p(w / 2 + th, t1 - 6), p(w / 2, t1 - 4), p(m, tm - 5)], G[2]); pl([p(-w / 2 - 3, t0), p(-w / 2 - 2, t0 + 3), p(m, tm + 5), p(w / 2 + 1, t1 + 4), p(w / 2, t1 + 1), p(m, tm + 1)], G[5]);
  for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * w, v = lerp(t0, t1, i / 5) + 3, b = 5 + 7 * r(i + 10); pl([p(u - 1.6, v - 2), p(u - 3 - 4 * r(i + 20), v + b), p(u + 1.6, v - 2)], G[i % 3 ? 4 : 6]); } for (let i = 0; i < 3; i++) { const u = (r(i + 30) - 0.5) * w * 0.8, b = 7 + 9 * r(i + 33); pl([p(u, lerp(t0, t1, u / w + 0.5) - 3), p(u + 2, lerp(t0, t1, u / w + 0.5) - 3 - b), p(u + 2.4, lerp(t0, t1, u / w + 0.5) - 3)], C[1]); }
}
function thlCrest(q, T, near) {
  if (T < THL_T.crest || T > THL_T.stop + 0.5) return; Duo.cel(q, 'thlCr' + near, T, 20, -8, 20, 520, 310, null, { ph: near * 0.5, paint: (g, t) => {
    const f = Math.floor(t * 20); for (const [t0, X, k] of thlCrests()) {
      const d = t - t0, x = X - thlD(t); if (d < 0 || d > 1.3 || x < -110) continue; if (near && k % 2) continue; const y = near ? 318 + 3 * hash2(k, 1, 181) : 262 + 5 * hash2(k, 2, 181), up = d < 0.12 ? 1 - (1 - d / 0.12) ** 2 : 1, dn = clamp((d - 0.42 - 0.2 * hash2(k, 8, 181)) / 0.5, 0, 1), H = (near ? 44 : 92) * (0.72 + 0.6 * hash2(k, 3, 181)), hot = d < 0.08 ? 1 : clamp(1 - (d - 0.08) / 0.5, 0, 1);
      // the lightning that does it, first behind the slabs
      if (d < 0.34) { const h = (near ? 90 : 230) * Math.min(1, 0.4 + d * 8), lean = (hash2(k, 4, 181) - 0.3) * 60; thlBolt(g, Duo.jag(x, y, x + lean, y - h, f + k * 3, 0.15), { w: (near ? 9 : 17) * (1 - d * 1.6), R: k % 2 ? THL_BOLT : THL_HOT, forks: 0.8, seed: f + k, taper: 0.7, gone: clamp(d * 3.4 - 0.4, 0, 0.85) }); }
      const n = near ? 2 : 3; g.save(); g.beginPath(); g.rect(-8, 0, 540, y + 5); g.clip(); for (const i of [2, 0, 1]) { if (i >= n) continue; const e = [-0.8, 0.55, -0.05][i], w = (near ? 24 : 32) * (0.8 + 0.5 * hash2(k, i, 182)), h = H * [0.74, 0.66, 1.06][i] * (0.8 + 0.35 * hash2(k, i, 183)), a = e * 0.42 + 0.1 + (hash2(k, i, 185) - 0.5) * 0.2 + dn * (e > 0 ? 0.5 : -0.35); thlSlab(g, x + e * 26, y + 4 + (1 - up) * h + dn * dn * h * 1.15, w, h, a, k * 7 + i, hot * (i === 2 ? 0.8 : 1)); } g.restore();
      thlSod(g, x, y, d, 200 + k, { n: near ? 6 : 9, spread: 100, h: near ? 70 : 150, size: near ? 5 : 6.5, stay: 0.1 }); if (dn > 0) thlSod(g, x, y, d - 0.7, 260 + k, { n: 4, spread: 60, h: 18, size: 4, stay: 0.1 });
    }
  } });
}
// Where the lightning has run, the turf's open: a furrow burnt along the ground from arrow to arrow, its lips thrown back, still hot at the bottom, going out behind them with
// the ridge. F: { X0, X1: along the ridge, t(X): when it got there, y, w, s }
const THL_EMB = ['#120a10', '#34121a', '#74201a', '#c05020', '#f09a34', '#ffd870', '#fffbe0'], thlFurs = () => thlFurs.m || (thlFurs.m = (() => { const f = (t0, t1, x0, x1, y, w, s) => { const a = x0 + thlD(t0), b = x1 + thlD(t1); return { X0: a, X1: b, t: X => lerp(t0, t1, clamp((X - a) / (b - a), 0, 1)), y, w, s, t0 }; }; return [f(THL_T.slap + 0.06, 7.04, -60, 392, 297, 8, 1), f(THL_T.fork, 9.32, -60, 412, 306, 9, 2), f(THL_T.fork, 9.32, -60, 412, 263, 6, 3)]; })());
function thlFurrow(q, T, near) {
  const D = thlD(T), st = 11; thlFurs().forEach(F => { if (F.y > 280 !== near || T < F.t0 || F.X1 - D < -60) return; const i0 = Math.max(0, Math.floor((D - 30 - F.X0) / st)), i1 = Math.min(Math.floor((F.X1 - F.X0) / st), Math.ceil((D + AW + 30 - F.X0) / st)), N = []; let y = 0; for (let i = 0; i <= i1; i++) { const h = k => hash2(i, k, F.s + 1040), X = F.X0 + i * st + (h(1) - 0.5) * 6; y = y * 0.72 + (h(2) - 0.5) * 7; if (i < i0) continue; const e = T - F.t(X); if (e < 0) break; const g = Math.min(1, e / 0.05), u = Math.min(1, (F.X1 - X) / 60 + 0.15); N.push({ x: X - D, y: F.y + y, a: F.w * (0.55 + 0.7 * h(3)) * g * u, b: F.w * (0.5 + 0.6 * h(4)) * g * u, e, i, h: [h(5), h(6), h(7), h(8)] }); }
    if (N.length < 2) return; const band = (up, dn, c) => Duo.poly(q, [...N.map(up), ...N.slice().reverse().map(dn)], c);
    band(p => [p.x - 2, p.y - p.a - 2.5], p => [p.x, p.y + p.b + 4], THL_SOD[0]); band(p => [p.x, p.y - p.a - 1], p => [p.x, p.y + p.b + 3], THL_SOD[2]); band(p => [p.x, p.y - p.a + 1], p => [p.x, p.y + p.b], '#0a070c'); band(p => [p.x, p.y + p.b], p => [p.x, p.y + p.b + 1.5], THL_SOD[3]);
    for (let j = 0; j + 1 < N.length; j++) { const a = N[j], b = N[j + 1], hot = clamp(1 - a.e / (0.55 + 0.9 * a.h[0]), 0, 1); if (hot < 0.04) continue; const c = 1 + hot * 5.2, k = i => THL_EMB[clamp(Math.floor(c - i), 0, 6)], z = (t, m) => [[a.x, a.y - a.a * t], [b.x, b.y - b.a * t], [b.x, b.y + b.b * m], [a.x, a.y + a.b * m]]; Duo.poly(q, z(0.7, 0.86), k(2)); Duo.poly(q, z(0.36, 0.6), k(1)); if (a.h[1] > 0.3) Duo.poly(q, z(0.05, 0.34), k(0)); }
    // what's been turned over: clods on both sides with the grass still on, and the light of it on their insides
    for (const p of N) { if (p.h[2] < 0.42) { const s = 4 + 7 * p.h[3], up = p.h[0] > 0.5, y0 = up ? p.y - p.a : p.y + p.b + 2, d = up ? -1 : 0.55; Duo.poly(q, [[p.x - s, y0], [p.x - s * 0.7, y0 + d * s * 0.9], [p.x + s * 0.2, y0 + d * s * 1.15], [p.x + s, y0 + d * s * 0.3], [p.x + s * 0.8, y0]], THL_CLAY[1]); Duo.poly(q, [[p.x - s * 0.6, y0], [p.x - s * 0.5, y0 + d * s * 0.7], [p.x + s * 0.2, y0 + d * s * 0.9], [p.x + s * 0.6, y0]], up && p.e < 0.5 ? '#b0602a' : THL_CLAY[3]); Duo.poly(q, [[p.x - s * 0.8, y0 + d * s * 0.8], [p.x + s * 0.2, y0 + d * s * 1.3], [p.x + s, y0 + d * s * 0.4], [p.x + s * 0.2, y0 + d * s]], THL_GRASS[up ? 5 : 3]); } if (p.i % 5 === 0) thlSod(q, p.x, p.y, p.e, p.i + F.s * 50, { n: 8, spread: 66, h: near ? 66 : 48, size: near ? 5 : 3.8 }); }
  });
}
// under each of the ones it goes through, the ground comes up with them: slabs of the turf on edge, lit from below, and back down again
function thlHeaved(q, T, S, near) {
  const m = S.mem; for (const h of m.hits) { if (h.i > 5) continue; const d = T - h.t; if (d < 0 || d > 0.95) continue; const o = S.J.at(h.k, h.t), big = Math.min(1.5, S.J.of(h.k).tall / 74 + 0.2), x = o.x - (thlD(T) - thlD(h.t)), y = near ? o.y + 9 : o.y - 7, up = d < 0.1 ? 1 - (1 - d / 0.1) ** 2 : 1, dn = clamp((d - 0.3 - 0.15 * hash2(h.i, 3, 1050)) / 0.45, 0, 1), hot = d < 0.08 ? 1 : clamp(1 - (d - 0.08) / 0.5, 0, 1), n = near ? 3 : 4; if (x < -140) continue; q.save(); q.beginPath(); q.rect(-8, 0, AW + 16, y + 4); q.clip(); for (let i = 0; i < n; i++) { const r = k => hash2(h.i * 7 + i, k, near ? 1051 : 1052), e = n === 3 ? [-1, 0.9, -0.2][i] : [-0.95, 0.85, -0.35, 0.3][i], H = (near ? 20 + 16 * r(1) : 48 + 34 * r(1) - 20 * Math.abs(e)) * big, w = (near ? 20 : 26) * (0.8 + 0.5 * r(2)); thlSlab(q, x + e * (near ? 46 : 40) * big, y + 3 + (1 - up) * H + dn * dn * H * 1.15, w, H, e * 0.62 + (r(3) - 0.5) * 0.25 + dn * e * 0.4, h.i * 9 + i + (near ? 70 : 0), hot * (0.7 + 0.3 * r(4))); } q.restore(); thlSod(q, x, y, d, 330 + h.i * 3 + (near ? 1 : 0), { n: near ? 8 : 12, spread: 120, h: near ? 60 : 110, size: near ? 5.5 : 5, stay: 0.1 }); if (dn > 0) thlSod(q, x, y, d - 0.55, 360 + h.i, { n: 5, spread: 80, h: 16, size: 4, stay: 0.1 }); }
}
// every time one of them comes down where she just was: the turf goes up in one piece and breaks
function thlGouge(q, T, S) {
  [[THL_T.swing, 0, 1], [THL_T.swing2, 1, 0.9], [THL_T.swing3, 0, 1.1]].forEach(([t, i, k], j) => { const d = T - t; if (d < 0 || d > 0.8) return; const e = i % S.J.n, o = S.J.at(e, t), W = S.J.of(e).w < 0.5 ? 60 : 34, x = o.x + W - (thlD(T) - thlD(t)), y = o.y + 3; for (let c = 0; c < 9; c++) { const h = a => hash2(c, a, 1060 + j), vx = lerp(-60, 260, h(1)), vy = -(120 + 190 * h(2)) * k, X = o.x + W + vx * d - (thlD(T) - thlD(t)) * 0.7, Y = y + vy * d + 460 * d * d; if (Y > y + 6) continue; const s = 3 + 7 * h(3) ** 1.5, a = d * 8 * (h(4) - 0.4) + c; Duo.rock(q, X, Y, s, a, THL_CLAY.slice(0, 5), c, -0.5, -0.8); if (s > 4) Duo.poly(q, [[X - s, Y - s * 0.4], [X - s * 0.2, Y - s * 1.25], [X + s * 0.9, Y - s * 0.6], [X, Y - s * 0.5]], THL_GRASS[c % 2 ? 5 : 4]); } thlSod(q, x, y, d, 380 + j, { n: 16, spread: 130, h: 84, size: 5.4 }); if (x > -60) { Duo.poly(q, [[x - 34, y], [x - 12, y - 4], [x + 22, y - 3], [x + 40, y + 1], [x + 12, y + 5], [x - 20, y + 4]], THL_SOD[0]); Duo.poly(q, [[x - 20, y + 4], [x + 12, y + 5], [x + 40, y + 1], [x + 14, y + 8], [x - 18, y + 7]], THL_SOD[3]); } });
}
// ---- the cage: every arrow round them a bar of lightning, bent over at the top till they meet
const thlCageTop = S => { let h = 60; S.J.each((i, L) => { h = Math.max(h, L.tall); }); return clamp(222 - h * 1.15, 52, 138); };
function thlBars(q, T, near, S, o = {}) {
  const t0 = THL_T.shut - 0.16, end = o.end || 99; if (T < t0 || T > end + 0.3) return; const cx = 230, top = thlCageTop(S), br = clamp((T - end) / 0.3, 0, 1), dx = thlD(T) - THL_DS; if (dx > 700) return; Duo.cel(q, 'thlBar' + (near ? 1 : 0), T, 15, 30 - dx, 40, 410, 290, null, { ph: near ? 0.5 : 0, paint: (g, t) => {
    const f = Math.floor(t * 12), k = clamp((t - THL_T.shut + 0.1) / 0.1, 0, 1), rise = clamp((t - t0) / 0.07, 0, 1), hit = t > THL_T.bars && t < THL_T.bars + 0.24 || t > THL_T.shut && t < THL_T.shut + 0.12, tips = [], bars = []; thlPegs().filter(p => p[4] === 3 && (p[2] > 286) === near).forEach((p, i) => {
      const x0 = p[1] - thlD(t), y0 = p[2] + 1, s = (x0 - cx) / 140, out = [x0 + s * 90, 34], a1 = [x0 + s * 26, y0 - 78], e = [lerp(out[0], cx + s * 14, k * k), lerp(out[1], top + (near ? 8 : 0), k * k)], m = [lerp(x0 + s * 50, x0 * 0.72 + cx * 0.28 + s * 12, k), lerp(110, top + 34, k)], P = []; const Q = []; for (let j = 0; j <= 12; j++) { const u = j / 12 * rise, a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3, w = j && j < 12 ? 1 : 0, X = a * x0 + b * a1[0] + c * m[0] + d * e[0], Y = a * y0 + b * a1[1] + c * m[1] + d * e[1], z = (j % 5 === f % 5 || hash2(j, f, 199 + i) > 0.72 ? 19 : 8) * (hash2(j, f, 191 + i) - 0.5) * w; P.push([X + z, Y + (hash2(j, f, 192 + i) - 0.5) * 9 * w]); Q.push([X - z * 0.8 + 7 * Math.sin(j * 1.1 + f) * w, Y + (hash2(j, f, 196 + i) - 0.5) * 9 * w]); }
      bars.push([P, i, Q]); tips.push(P[6]);
    });
    // rungs from bar to bar
    if (k >= 1 && !br) for (let i = 0; i + 1 < tips.length; i++) { const L = tips.slice().sort((a, b) => a[0] - b[0]), a = L[i], b = L[i + 1]; thlBolt(g, Duo.jag(a[0], a[1], b[0], b[1], f + i, 0.12), { w: near ? 4.5 : 3.6, R: THL_BOLT, forks: 0.4, seed: f + i, taper: 0.2, gone: hash2(f, i, 198) > 0.7 ? 0.5 : 0 }); }
    for (const [P, i, Q] of bars) { thlBolt(g, Q, { w: near ? 5 : 4, R: hit || near ? THL_BOLT : THL_HOT, forks: 0.5, seed: f + i * 3 + 1, taper: 0.5, gone: br * 0.9 }); thlBolt(g, P, { w: (near ? 10 : 7.5) * (0.7 + 0.5 * hash2(f, i, 197)), R: hit || near ? THL_HOT : THL_BOLT, forks: hit ? 0.7 : 0.4, seed: f + i * 3, taper: 0.55, gone: br * 0.9 }); }
    if (k >= 1 && near && !br) for (let i = 0; i < 3; i++) { const a = -Math.PI * (0.15 + 0.7 * hash2(f, i, 194)), L = 20 + 26 * hash2(f, i, 195); thlBolt(g, Duo.jag(cx, top + 6, cx + Math.cos(a) * L, top + 6 + Math.sin(a) * L, f + i, 0.2), { w: 6, R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.4, seed: f + i, taper: 0.8 }); }
  } });
}
// ---------------------------------------------------------------- the whole of that place, back to front
// the storm coming up behind her at the start of the run, each one nearer: when, where it comes down, how wide it is, and whether the sky lights up
const THL_AWAY = [[4.6, 236, 4, 0], [4.86, 498, 5.5, 1], [5.2, 254, 5, 0], [5.42, 468, 7, 1], [5.72, 300, 6.5, 0], [6.0, 404, 9, 1], [7.36, 250, 8, 0], [7.72, 372, 9, 1], [8.06, 214, 8, 0], [8.3, 452, 10, 1], [8.6, 310, 11, 1]];
function thlAway(q, T) {
  THL_AWAY.forEach(([t, x, w], i) => { const d = T - t; if (d < 0 || d > 0.34) return; const f = Math.floor(d * 24), y = 214 + 6 * hash2(i, 1, 231), h = Math.min(1, 0.45 + d * 12); thlBolt(q, Duo.jag(x + (hash2(i, 2, 231) - 0.4) * 90, 40, x, 40 + (y - 40) * h, i * 7 + (f >> 1), 0.17), { w: w * (d < 0.05 ? 1.5 : 1 - d * 1.6), R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.9, seed: i * 5 + (f >> 1), taper: 0.5, gone: clamp(d * 3.6 - 0.35, 0, 0.9) }); });
}
const thlLit = T => { if (Duo.calm()) return false; for (const [t, d] of [...THL_AWAY.filter(a => a[3]).map(a => [a[0], 0.05]), [THL_T.slap, 0.05], ...THL_T.h.map(t => [t, 0.055]), [THL_T.fork, 0.05], [THL_T.crest + 0.02, 0.07], [THL_T.shut, 0.09], [THL_T.caught, 0.1], ...THL_T.up.map(t => [t, 0.05]), ...THL_T.row.map(t => [t, 0.06])]) if (T >= t && T < t + d) return true; return false; };
function thlEdge(q, x, y, off) {          // the last of the turf, and the broken face of the ridge under it
  const F = ['#070913', '#10142a', '#1d2240', '#343454', '#6e5a5e', '#a88254'], E = [[-8, 0], [8, 6], [14, 18], [2, 32], [9, 50], [-6, 66], [-2, 88], [-20, 130]]; q.save(); q.beginPath(); for (let r = 0; r < 130; r++) { let i = 0; while (i < E.length - 2 && E[i + 1][1] < r) i++; const a = E[i], b = E[i + 1], X = Math.round(x + lerp(a[0], b[0], clamp((r - a[1]) / (b[1] - a[1]), 0, 1))); q.rect(-10, y + r, X + 10, 1); } q.clip(); thlSlide(q, thlTurf(), 960, off, y); const fc = (P, c) => Duo.poly(q, P.map(p => [Math.round(x + p[0]), Math.round(y + p[1])]), c);
  fc([[-30, 15], [-4, 8], [16, 14], [6, 32], [12, 50], [-4, 66], [0, 88], [-18, 132], [-70, 132], [-44, 84], [-52, 48], [-36, 30]], F[0]); fc([[-24, 17], [0, 11], [13, 17], [3, 31], [-20, 34], [-34, 28]], F[2]); fc([[-6, 12], [2, 11], [13, 17], [6, 24], [-2, 20]], F[4]); fc([[-1, 11], [4, 11], [13, 17], [9, 18]], F[5]); fc([[-32, 38], [-4, 36], [8, 50], [-8, 62], [-40, 58]], F[1]); fc([[-10, 38], [0, 37], [8, 50], [-6, 54]], F[3]); fc([[-34, 66], [-10, 68], [-4, 86], [-20, 118], [-50, 110]], F[1]); fc([[-14, 70], [-9, 70], [-4, 86], [-14, 96]], F[2]); q.restore();
}
const thlGloom = T => T < THL_T.ridge ? 0.5 * smooth(clamp((T - THL_T.drop) / 3.2, 0, 1)) - 0.3 * smooth(clamp((T - THL_T.leave) / 1, 0, 1)) + 0.0 : 0.5;
const THL_G = 236;          // where the turf starts, behind their feet
function thlRidgeRun(q, T, S) {
  const d = thlD(T), lit = thlLit(T), xe = THL_XE - d; Duo.rect(q, -8, -8, AW + 16, AH + 16, lit ? '#32489a' : '#29265e'); thlSlide(q, thlDusk(lit), 960, d * 0.03 + 40, -10); { const k = lit ? 0 : thlGloom(T); if (k > 0.02) { q.globalAlpha = k; Duo.rect(q, -8, -8, AW + 16, 260, '#0a0a24'); q.globalAlpha = 1; } } thlSlide(q, thlFells(), 960, d * 0.1, 148); if (T < THL_T.crest) thlAway(q, T); thlSlide(q, thlVale(), 960, d * 0.26 + 100, 146); if (xe > -30) { thlSlide(q, thlSpurs(), 960, d * 0.52, 104); }
  Duo.rect(q, -8, 288, AW + 16, 80, '#0e0c26'); thlSlide(q, thlTops(lit), 1016, d * 0.86 + 300, THL_G - 14);
  if (xe > AW + 24) thlSlide(q, thlTurf(), 960, d, THL_G); else if (xe > -40) thlEdge(q, xe, THL_G, d);
}
// the cloud under the ridge's end, near to: what they run on after it
const thlTopsM = (k = 1) => (thlTopsM.m || (thlTopsM.m = (() => { const L = []; for (let r = 0; r < 3; r++) for (let i = -1; i < 14 - r * 2; i++) { const W = 1016, n = [13, 11, 9][r], x = (i + 0.5 * (r & 1)) * W / n + 14 * (hash2((i + n) % n, r, 201) - 0.5), y = 62 + r * 34 + 10 * hash2((i + n) % n, r, 202), R = 30 + r * 11 + 9 * hash2((i + n) % n, r, 203); const id = 700 + r * 90 + ((i + n) % n) * 5; L.push([x, y, R, r * 22, id]); for (let j = 0; j < 4; j++) { const a = (-160 + 46 * j + 20 * hash2((i + n) % n, j, 204)) * D2R; L.push([x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.6, R * (0.34 + 0.22 * hash2((i + n) % n, j + r * 4, 205)), r * 22 + 8, id + j + 1]); } } return thlLumps(1016, 158, L, [0.35, -0.62, 0.42], 0.2, 7); })())).to(k);
const thlTops = (lit, k = 1) => thlLumpStill(lit ? 'thlTopsL' : 'thlTops', thlTopsM(), lit ? ['#14184a', '#222a70', '#364a98', '#5a72b0', '#8a7a6c', '#c89a54'] : ['#0b0a24', '#15133a', '#231f54', '#363070', '#504888', '#806c94'], { gain: 0.92, lift: -0.08 }, k);
// a patch of a picture, its edge broken up, drawn from another: how the cloud lights up from inside where something comes down on it
function thlPatch(q, c, W, off, y, cx, cy, rx, ry, k, seed) { if (rx < 3) return; q.save(); q.beginPath(); for (let j = -Math.floor(ry); j < ry; j++) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)), a = w * (0.72 + 0.5 * hash2(j >> 2, seed, 211)) * k, b = w * (0.72 + 0.5 * hash2(j >> 2, seed, 212)) * k; q.rect(Math.round(cx - a), Math.round(cy + j), Math.round(a + b), 1); } q.clip(); thlSlide(q, c, W, off, y); q.restore(); }
// rocks: the ones behind the track, the ones in front of it, and the last one
const thlRockAt = (q, i, x, y) => { const c = thlRock(i); q.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 4)); };
function thlRocksAt(q, T, near) { const d = thlD(T); for (const [X, n, i] of THL_ROCKS) if (n === near) { const x = X - d; if (x > -80 && x < AW + 80) thlRockAt(q, i, x, near ? 322 : 258); } if (!near) { const x = THL_VX - d; if (x > -80 && x < AW + 80) thlRockAt(q, 4, x, 282); } }
const THL_VX = thlD(THL_T.vault) + 446, THL_LAST = THL_XE - 40;
// what's in front of everybody: the near grass, and the rain on a slant
function thlRunFront(q, T) { const d = thlD(T), xe = THL_XE - d, off = d * 1.75; if (T < THL_T.slow + 0.5) { const x1 = THL_T.slow + 0.5 - T; thlSlide(q, thlNear(), 1200, off, 266 + 40 * smooth(clamp(1 - x1 / 0.6, 0, 1))); } thlRain(q, T, 110, { sx: 1.15, v: 760, vx: -420, lit: thlLit(T) ? 1 : 0 }); }
// what hits them on the way: a line of light through the place where each one is, then they're black with their bones showing, then they stumble on
function thlHits(q, T, S) {
  const m = S.mem; for (const h of m.hits) { const d = T - h.t; if (d < -0.02 || d > 0.36) continue; const v = View.vis.find(e => e.u === S.foes[h.k]); if (v && v.st && d >= 0 && d < 0.125) Duo.blit(q, thlXray(v.st), v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv }); const o = S.J.at(h.k, h.t), x = o.x - (T > h.t + 0.1 ? 60 * (d - 0.1) : 0); if (d >= 0.09) thlBurst(q, T, x, o.cy + 4, 20, h.i + 5, d - 0.09, 0.24); }
}
// a boulder on the track. She goes over it with a flip, and the front one of them goes straight through it
const THL_STONE = ['#121528', '#262a42', '#4c4a5c', '#7a6660', '#b48c60'];
function thlBoulder(q, T, near) {
  const t0 = THL_T.smash, d = T - t0, x = THL_SMX - (thlD(T) - thlD(t0)); if (T < THL_T.out || x > AW + 80 || d > 1) return;
  if (d < 0) { if (!near) { thlUnder(q, x, 291, 44, 0); thlRockAt(q, 5, x, 293); } return; } if (!near) { if (x > -90) { thlUnder(q, x, 291, 38, 0); for (let i = 0; i < 5; i++) Duo.chunk(q, x - 30 + i * 15, 288 - 3 * hash2(i, 1, 501), 7 + 6 * hash2(i, 2, 501), i, THL_STONE, i + 500); } return; }
  // the dust of it, left behind
  if (d < 0.62) Duo.cel(q, 'thlSmD', T, 20, 60, 150, 480, 160, null, { paint: (g, t) => { const e = t - t0, L = []; if (e < 0) return; for (let i = 0; i < 20; i++) { const a = -Math.PI * (0.02 + 0.96 * hash2(i, 1, 502)), r = 104 * (1 - Math.exp(-e * 9)) * (0.4 + 0.7 * hash2(i, 2, 502)); L.push([THL_SMX - 20 + Math.cos(a) * r - 330 * e, 280 + Math.sin(a) * r * 0.75, (17 + 15 * hash2(i, 3, 502)) * Math.min(1, 0.6 + e * 9) * (1 + e * 0.5), i % 4 * 4]); } Duo.billow(g, L, ['#1a1a2c', '#33303f', '#544a50', '#7e6a5e', '#a88c6c'], { light: [0.5, -0.7, 0.4], rough: 0.42, seed: 57, eat: smooth(clamp((e - 0.1) / 0.46, 0, 1)), t: e }); } });
  // and the pieces: they go the way it's going, over her head, and a few of them come past us
  for (let i = 0; i < 20; i++) { const h = k => hash2(i, k, 504), s0 = 6 + 19 * h(1) ** 1.8, X = THL_SMX + 52 * (h(2) - 0.5), Y = 288 - 40 * h(3), vx = i < 3 ? 60 + 90 * i : lerp(-170, 330, h(4)), vy = -(200 + 260 * h(5)), g = 1250, near1 = i < 3 ? 1 + d * 1.6 : 1, y = Y + vy * d + g * d * d / 2; if (y > 330 || i >= 3 && y > 296 && d > 0.2) continue; const x1 = X + vx * d, a = Math.round((d * (6 + 9 * h(6)) * (vx > 0 ? 1 : -1)) * 5) / 5, s = s0 * near1; Duo.rock(q, x1, y, s, a, THL_STONE, i, -0.5, -0.8); }
  Duo.debris(q, x + 30, 290, d, THL_STONE, { n: 20, spread: 170, h: 84, size: 4.6, seed: 58, dir: 1.4, g: 900, stay: 0.2 });
}
// what their feet throw up behind them, every time they come down
function thlKicks(q, T, S) {
  if (T < THL_T.out + 0.6 || T > THL_T.stop + 0.4) return; const J = S.J; J.each(i => { const L = J.of(i), big = L.w < 0.5, f = 2.7 + 0.35 * hash2(i, 1, 161), m0 = Math.floor(T * f + i * 0.37); for (let m = m0; m > m0 - 2; m--) { const t = (m - i * 0.37) / f, d = T - t; if (d < 0 || d > 0.46 || t < THL_T.out + 0.6 || t > THL_T.stop) continue; const o = J.at(i, t); thlSod(q, o.x - 16 - (thlD(T) - thlD(t)), o.y + 1, d, m * 3 + i * 41, { n: big ? 13 : 10, spread: big ? 90 : 66, h: big ? 62 : 46, size: big ? 5.4 : 4.4 }); } });
}
// ---------------------------------------------------------------- where the stag is and what it's doing
const THL_ST = Object.assign({}, THL_STAND);
THL_POSES.proud = Object.assign({}, THL_STAND, { p: 2, n1: 60, n2: 78, h: 2, LF: [-34, 4, 1, 34] });
THL_POSES.pull = Object.assign({}, THL_STAND, { p: 4, f: 0.7, n1: 58, n2: 70, h: -22, ear: -30, LF: [-6, 30, 34, 60], RF: [6, 40, 40, 62], LH: [56, -30, 34, 60], RH: [44, -44, 22, 52] });
THL_POSES.coilD = Object.assign({}, THL_POSES.coil, { p: 2, f: 1.25, n1: 4, n2: -24, h: -78, LF: [-46, 30, 6, 40], RF: [-20, 64, 30, 44], LH: [88, -62, 54, 62], RH: [74, -76, 40, 56] });
THL_POSES.nod = Object.assign({}, THL_STAND, { p: 0, n1: 34, n2: 30, h: -34, ear: -6 });
THL_POSES.shake = Object.assign({}, THL_STAND, { p: -4, n1: 28, n2: 14, h: -30, ear: 30, LF: [-30, 14, 8, 36], RF: [-40, 0, -4, 32] });
THL_POSES.leapD = Object.assign({}, THL_POSES.leap, { p: 2, n1: 22, n2: 0, h: -48 }); THL_POSES.half = thlMix(THL_STAND, THL_POSES.coilD, 0.55); THL_POSES.push = thlMix(THL_POSES.coilD, THL_POSES.leapD, 0.5);
const THL_YAW = 16, thlU = T => 0.06 + (T - THL_T.legs) * 2.42;          // its strides
// which foot comes down when, in a stride
const THL_FALL = [[0, 'LH'], [0.89, 'RH'], [0.42, 'LF'], [0.55, 'RF']];
// a walk: each leg goes over the ground and swings through, one after another
const THL_WF = [[0, -14, 12, 12, 44], [0.2, -26, 4, 2, 36], [0.42, -38, -8, -10, 34], [0.6, -46, -24, -30, 10], [0.7, -40, 0, -66, -60], [0.82, -22, 34, -34, -50], [0.92, -12, 30, 8, 10]], THL_WH = [[0, 40, -30, 14, 40], [0.2, 30, -42, 4, 32], [0.42, 16, -54, -8, 28], [0.6, 6, -62, -24, 8], [0.7, 14, -66, -30, -40], [0.82, 36, -56, 0, -30], [0.92, 44, -36, 14, 10]];
const thlWalk = u => ({ y: null, air: 0, lv: 1, p: 0, f: 0.05, n1: 44 + 4 * Math.sin(u * 2 * TAU), n2: 46 + 5 * Math.sin(u * 2 * TAU + 0.6), h: -20 - 4 * Math.sin(u * 2 * TAU), t: -46, ear: 0, LH: thlLoop(THL_WH, u), LF: thlLoop(THL_WF, u - 0.24), RH: thlLoop(THL_WH, u + 0.5), RF: thlLoop(THL_WF, u + 0.26) });
const THL_QX = 446, THL_QY = 288, THL_QS = 0.92, THL_BIG = 1.42;
const THL_QK = [[THL_T.quiet - 0.2, 'pull', 'io'], [THL_T.quiet + 0.16, 'pull', 'lin'], [THL_T.quiet + 0.44, 'proud', 'io'], [THL_T.low - 0.1, 'proud', 'lin'], [THL_T.low + 0.42, 'low', 'io'], [THL_T.down - 0.18, 'low', 'lin'], [THL_T.down - 0.01, 'coilD', 'io'], [99, 'coilD', 'lin']];
function thlState(T) {
  if (T >= THL_T.after) {          // small, at a walk, in front of them; it stops and shakes itself
    const d = T - THL_T.after, w = THL_T.shake - 0.12, u = 0.3 + Math.min(d, w - THL_T.after) * 1.9, x = 412 - 178 * Math.min(d, w - THL_T.after); let P = thlWalk(u); if (T > w) { const k = smooth(clamp((T - w) / 0.12, 0, 1)), s = clamp((T - THL_T.shake) / 0.45, 0, 1), a = T > THL_T.shake && s < 1 ? Math.sin((T - THL_T.shake) * 46) * (1 - s * 0.6) : 0; P = thlMix(P, THL_POSES.shake, k); P = Object.assign({}, P, { n1: P.n1 + 13 * a, n2: P.n2 + 20 * a, h: P.h - 24 * a, p: P.p + 3 * a }); if (s >= 1) P = thlMix(P, THL_POSES.proud, smooth(clamp((T - THL_T.shake - 0.45) / 0.2, 0, 1))); }
    return { P, x, y: 279, sc: 0.44, yaw: 20, flip: true, wind: T > w ? 0.5 + 0.4 * Math.sin(T * 46) : 0.08, u };
  }
  const u = thlU(T);
  if (T >= THL_T.ridge) { const d = T - THL_T.big, x = 420 + (d < 0 ? -d * 1050 : -d * 560), P = Object.assign({}, thlGallop(u, 1)), dn = smooth(clamp((d + 0.3) / 0.2, 0, 1)), up = smooth(clamp((d + 0.03) / 0.16, 0, 1)); P.n1 += -6 - 8 * dn + 40 * up; P.n2 += -10 - 10 * dn + 46 * up; P.h += -4 - 10 * dn + 34 * up; return { P, x, y: 316, sc: THL_BIG, yaw: 20, flip: true, wind: 1, u }; }
  if (T >= THL_T.near) { const d = T - THL_T.near, r = T > THL_T.loose ? Math.exp(-(T - THL_T.loose) * 7) * Math.sin(Math.min(1, (T - THL_T.loose) * 14) * Math.PI) : 0, P = thlTurn(thlGallop(u, 0.42), -13); P.n1 += 10 * r; P.n2 += 14 * r; return { P, x: 420 - 16 * d + 6 * Math.sin(T * 5) + 16 * r, y: 372, sc: THL_BIG, yaw: 27, flip: true, wind: 1, u }; }
  if (T >= THL_T.wall) { const d = T - THL_T.wall, x = 470 - 128 * d; return { P: thlTurn(thlGallop(u, 0.8), -20), x, y: thlEdge0(x) + 30, sc: 0.98, yaw: 19, flip: true, wind: 1, u }; }
  if (T >= THL_T.down) { const d = T - THL_T.down, a = smooth(clamp(d / 0.14, 0, 1)), g = smooth(clamp((d - 0.3) / 0.2, 0, 1)), L = Object.assign({}, THL_POSES.leap, { p: 10 - 26 * smooth(clamp(d / 0.4, 0, 1)), n1: 14, n2: -8, h: -52 }); let P = thlMix(THL_POSES.coilD, L, a); if (g > 0) { const R = thlTurn(thlGallop(u, 0.8), -18); R.y = 88; P = thlMix(P, R, g); } return { P, x: THL_QX - 60 * d - 260 * d * d, y: THL_QY + (d < 0.1 ? 0 : 10 * (d - 0.1) + 70 * (d - 0.1) ** 2), sc: THL_QS, yaw: 18, flip: true, wind: 1, u }; }
  if (T >= THL_T.quiet) { let i = 0; const K = THL_QK; while (i < K.length - 1 && K[i + 1][0] <= T) i++; const A = K[i], B = K[i + 1]; let P = THL_POSES[A[1]]; if (B && B[1] !== A[1]) P = thlMix(P, THL_POSES[B[1]], (psEase[B[2]] || psEase.lin)(clamp((T - A[0]) / (B[0] - A[0]), 0, 1))); const br = Math.sin((T - THL_T.quiet) * 5.2), z = T - THL_T.low - 0.36, dn = z > 0 && T < THL_T.down ? -9 * Math.sin(z * 11) * Math.exp(-z * 6) : 0; P = Object.assign({}, P, { n1: P.n1 + br * 1.6 + dn, n2: P.n2 + br * 1.8 + dn * 1.3 }); const e = clamp((T - THL_T.quiet) / 0.4, 0, 1); return { P, x: THL_QX + 34 * (1 - e) ** 2, y: THL_QY, sc: THL_QS, yaw: 18, flip: true, wind: 0.1 + 0.5 * (1 - e), u }; }
  if (T >= THL_T.wide) return { P: thlGallop(u, 0.25), x: 322 + 8 * Math.sin(T * 4), y: 318, sc: 1.02, yaw: 60, wind: 0.9, u };
  const low = 0.7 - 0.7 * smooth(clamp((T - THL_T.whole) / 0.8, 0, 1)), k = smooth(clamp((T - THL_T.legs + 0.1) / 1.25, 0, 1)), dip = t => T > t ? 6 * Math.exp(-(T - t) * 7) * Math.sin(Math.min(Math.PI, (T - t) * 16)) : 0, D = dip(THL_T.on) + dip(THL_T.both), P = Object.assign({}, thlGallop(u, low)); P.n1 -= D; P.p -= D * 0.4; if (T > THL_T.caught - 0.12 && T < THL_T.caught + 0.5) { const q = smooth(clamp((T - THL_T.caught + 0.12) / 0.14, 0, 1)) * (1 - smooth(clamp((T - THL_T.caught - 0.1) / 0.4, 0, 1))); P.n1 += 22 * q; P.n2 += 30 * q; P.h += 26 * q; }
  return { P, x: lerp(604, 300, k) + 6 * Math.sin(T * 3), y: 304, sc: 1, yaw: THL_YAW, wind: 1, u };
}
// a point of its bones as a place on the stage
const thlOn = (st, p) => { const a = st.yaw * D2R; return [st.x + (st.flip ? -1 : 1) * (p[0] * Math.cos(a) + (p[2] || 0) * Math.sin(a)) * st.sc, st.y - p[1] * st.sc]; };
// where they stand on it: 0 Tess, over its shoulders, 1 Sophie, behind her
const thlSeat = (st, w) => { const B = thlBones(st.P); return thlOn(st, w ? B.at(B.L, B.ca, -15, 20) : B.at(B.C, B.ca, 0, 23)); };
// the picture of it, changed 24 times a second and kept between
const THL_KEPT = {};
function thlKeep(q, name, T, st, hz, fn, ph = 0) {          // ph: so two of them don't fall on the same frame
  const k = Math.floor(T * hz + ph + 1e-6); let e = THL_KEPT[name]; if (!e) { e = THL_KEPT[name] = { c: document.createElement('canvas') }; e.c.width = THL_SH.W; e.c.height = THL_SH.H; e.g = e.c.getContext('2d'); }
  if (e.k !== k) { const S = fn((k - ph) / hz, e.g); e.g.clearRect(0, 0, THL_SH.W, THL_SH.H); thlPut(e.g, S, S.OX, S.OY); e.k = k; }
  q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(st.x), Math.round(st.y)); if (st.flip) q.scale(-1, 1); q.drawImage(e.c, -THL_SH.OX, -THL_SH.OY); q.restore();
}
function thlStagAt(q, name, T, o = {}) { const st = thlState(T); thlKeep(q, name, T, st, o.hz || 24, Tq => { const s0 = thlState(Math.max(Tq, o.from || 0)), S = thlStag(s0.P, Object.assign({ sc: s0.sc, yaw: s0.yaw, t: Tq, wind: s0.wind }, o)); if (o.pre) o.pre(S, Tq); return S; }); return st; }
// ---------------------------------------------------------------- the herd, painted ahead
// A stag in every part of its stride, at a few sizes, stamped wherever there is one. The ones further back are darker and have fewer colours.
const THL_FARB = ['#04061a', '#080d2a', '#0d1740', '#15245a', '#203878', '#34559c', '#5a80c0', '#8cb0dc'], THL_FARG = ['#120c1a', '#2e1a1c', '#5a361a', '#8e5e20', '#b8863a', '#d4ac62'], THL_DIMB = ['#040618', '#070b26', '#0b1336', '#111d4c', '#192c66', '#264284', '#3c62a4', '#5c86c0'], THL_DIMG = ['#0e0a1c', '#1e1424', '#3a2226', '#5e3a26', '#80562e', '#9c7440'];
const THL_KIND = {
  side: { sc: 0.8, yaw: 20, n: 8, low: 0.25 }, mid: { sc: 0.5, yaw: 20, n: 6, low: 0.25, R: THL_FARB, G: THL_FARG }, small: { sc: 0.27, yaw: 20, n: 6, low: 0.2, R: THL_FARB, G: THL_FARG }, up1: { sc: 0.52, yaw: 20, n: 6, low: 0.1, turn: 10 }, up2: { sc: 0.28, yaw: 20, n: 6, low: 0.25, turn: 10, horn: 0.85 }, up3: { sc: 0.24, yaw: 20, n: 5, low: 0.25, turn: 10, R: THL_FARB, G: THL_FARG, horn: 0.8 },
  front: { sc: 0.86, yaw: 62, n: 8, low: 0.5 }, front2: { sc: 0.62, yaw: 62, n: 6, low: 0.5, R: THL_FARB, G: THL_FARG }, front3: { sc: 0.4, yaw: 62, n: 5, low: 0.5, R: THL_DIMB, G: THL_DIMG },
  dive1: { sc: 0.78, yaw: 20, n: 8, low: 0.8, turn: -20 }, dive2: { sc: 0.52, yaw: 20, n: 6, low: 0.7, turn: -20, R: THL_FARB, G: THL_FARG }, dive3: { sc: 0.36, yaw: 20, n: 6, low: 0.6, turn: -20, R: THL_DIMB, G: THL_DIMG, horn: 0.8 }, dive4: { sc: 0.23, yaw: 20, n: 5, low: 0.5, turn: -20, R: THL_DIMB, G: THL_DIMG, horn: 0.7 },
  near: { sc: 1.42, yaw: 20, n: 4, low: 1, R: THL_DIMB, G: THL_FARG }, charge: { sc: 0.94, yaw: 20, n: 8, low: 1 }, bone: { sc: 0.8, yaw: 20, n: 4, low: 0.25, bone: 1 }, bone2: { sc: 0.5, yaw: 20, n: 3, low: 0.25, bone: 1 },
  home1: { sc: 0.22, yaw: 20, n: 5, low: 0.4, turn: 12, horn: 0.8 }, home2: { sc: 0.17, yaw: 20, n: 5, low: 0.4, turn: 24, horn: 0.7 },
  // how they set off: down on their haunches, the push, the first leap, and the first strides, bigger as they come by
  set1: { sc: 0.66, yaw: 22, n: 4, poses: ['half', 'coilD', 'push', 'leapD'] }, run1: { sc: 0.7, yaw: 20, n: 5, low: 0.9 }, run2: { sc: 0.82, yaw: 20, n: 5, low: 1 }, set2: { sc: 0.4, yaw: 22, n: 3, poses: ['half', 'coilD', 'leapD'], R: THL_FARB, G: THL_FARG }, set3: { sc: 0.24, yaw: 22, n: 3, poses: ['half', 'coilD', 'leapD'], R: THL_DIMB, G: THL_DIMG },
  rest: { sc: 0.66, yaw: 22, n: 3, poses: ['proud', 'nod', 'stand'] }, rest2: { sc: 0.4, yaw: 22, n: 3, poses: ['stand', 'proud', 'nod'], R: THL_FARB, G: THL_FARG }, rest3: { sc: 0.24, yaw: 22, n: 3, poses: ['nod', 'stand', 'proud'], R: THL_DIMB, G: THL_DIMG },
};
const THL_MINI = {};
function thlMini(kind, i) {
  const K = THL_KIND[kind], k = kind + i; if (THL_MINI[k]) return THL_MINI[k]; const P = K.poses ? THL_POSES[K.poses[i]] : thlTurn(thlGallop(i / K.n, K.low), K.turn || 0), S = K.bone ? thlSkel(P, { sc: K.sc, yaw: K.yaw, t: i * 0.3, k: 1.3, raw: 0.7, horn: 1 }) : thlStag(P, { sc: K.sc, yaw: K.yaw, t: i * 0.27, wind: K.poses ? 0.12 : 0.9, R: K.R, G: K.G, horn: K.horn });
  const x0 = Math.max(0, S.x0 - 2), y0 = Math.max(0, S.y0 - 2), w = Math.min(S.W, S.x1 + 3) - x0, h = Math.min(S.H, S.y1 + 3) - y0, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(S.im, -x0, -y0, x0, y0, w, h); return (THL_MINI[k] = { c, ox: S.OX - x0, oy: S.OY - y0 });
}
// one of them with its feet at (x, y). u: its strides
function thlStamp(q, kind, u, x, y, flip, s = 1) { const K = THL_KIND[kind], e = thlMini(kind, Math.floor((u - Math.floor(u)) * K.n) % K.n); if (x < -260 || x > AW + 260) return; if (s !== 1) { q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); q.scale(flip ? -s : s, s); q.drawImage(e.c, -e.ox, -e.oy); q.restore(); return; } if (!flip) return q.drawImage(e.c, Math.round(x) - e.ox, Math.round(y) - e.oy); q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(-1, 1); q.drawImage(e.c, -e.ox, -e.oy); q.restore(); }
// cloud kicked up along a line of them: a strip of it, painted ahead, that slides. i: 0 far .. 2 near
const thlSpray = i => Duo.still('thlSpray' + i, 720, 74, (put, D, W, H) => {
  const R = Duo.ramp([['#12102e', '#1a1742', '#28235a', '#3a3472', '#524a8a'], ['#14123a', '#1e1e50', '#302f6c', '#48488c', '#706ca6'], ['#161640', '#22265e', '#364082', '#5464a4', '#8c90be']][i]), s = [0.6, 0.85, 1.1][i], L = []; for (let j = 0; j < 26; j++) { const x = j * W / 26 + 12 * hash2(j, i, 221), r = (14 + 15 * hash2(j, i, 222)) * s; for (const o of [-W, 0, W]) L.push([x + o, H - 8 - 10 * hash2(j, i, 223) * s, r, 10 * hash2(j, i, 224)], [x + o + r * 0.5, H - 8 - r * 0.9, r * 0.56, 12 * hash2(j, i, 225)]); }
  const M = thlLumps(W, H, L, [0.35, -0.75, 0.4], 0.26, 3 + i).to(1); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x, z = M.Z[j]; if (z < -1e8) continue; const up = !y || M.Z[j - W] < -1e8, cr = y && x && (M.Z[j - W] - z > 4 || M.Z[j - 1] - z > 5); D[j] = R[clamp(Math.floor((M.V[j] * 0.5 + 0.5) * 5 + (bayer(x, y) - 0.5) * 0.5) - (cr ? 1 : 0) + (up ? 1 : 0), 0, 4)]; }
});
// ---- off the end of the ridge
// where the last bolts are, before they've any legs: hops from cloud top to cloud top
const thlHoofT = (T0, T1) => { const L = [], a = thlU(T0), b = thlU(T1); for (let n = Math.floor(a) - 1; n <= Math.floor(b); n++) for (const [o, leg] of THL_FALL) { const u = n + o; if (u >= a && u < b) L.push([THL_T.legs + (u - 0.06) / 2.42, leg, n * 4 + leg.charCodeAt(0) + leg.charCodeAt(1)]); } return L.sort((p, r) => p[0] - r[0]); };
const thlSteps = () => thlSteps.m || (thlSteps.m = thlHoofT(THL_T.legs, THL_T.wide).map(([t, leg, id]) => { const st = thlState(t), h = thlOn(st, thlBones(st.P)[leg][4]); return [t, h[0], leg[0] === 'R' ? 292 : 299, id]; }));
// its hide comes up out of the cloud it's running on: from the tail to the nose, streaming back off it before it takes
const thlWoundK = T => lerp(-0.06, 1.1, clamp((T - THL_T.storm - 0.1) / (THL_T.wound - THL_T.storm - 0.1), 0, 1));
function thlSpool(st) {
  const B = thlBones(st.P), sc = st.sc, Q = thlOn(st, B.Q), N = thlOn(st, B.N0), H = thlOn(st, B.at(B.H, B.ha, 14, -1)), up = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1; return [y / m, -x / m]; }, na = up(Q, N), nh = up(N, H);
  return s => { const v = Math.max(0, (s - 0.52) / 0.4), u = (s - 0.06) / 0.46, k = Math.min(1, v * 3), nx = lerp(na[0], nh[0], k), ny = lerp(na[1], nh[1], k), dn = lerp(5, 1, k) * sc, r = (v > 0 ? lerp(19, 8, Math.min(1, v)) : 18 + 4 * Math.sin(clamp(u, 0, 1) * Math.PI)) * sc, x = v > 0 ? lerp(N[0], H[0], v) : lerp(Q[0], N[0], u), y = v > 0 ? lerp(N[1], H[1], v) : lerp(Q[1], N[1], u); return [x - nx * dn, y - ny * dn, nx, ny, r]; };
}
const THL_ROPE = ['#070c26', '#0f1a42', '#1a2d62', '#2a4688', '#4268b2', '#7aa4de'];
function thlWrap(q, T, side) {          // side: -1 what goes behind its bones, 1 what comes round in front
  if (T < THL_T.storm - 0.1 || T > THL_T.wound + 0.4) return; Duo.cel(q, 'thlWr' + side, T, 20, -8, 70, 480, 270, null, { ph: side > 0 ? 0.5 : 0, paint: (g, t) => {
    const st = thlState(t), at = thlSpool(st), w = thlWoundK(t), L = [], off = clamp((t - THL_T.wound + 0.06) / 0.4, 0, 1);
    // three ropes of it, up out of the cloud under its feet, round its haunches and on to where the hide has got to
    for (let i = 0; i < 3; i++) { const h = clamp(w - i * 0.13, 0, 0.98); if (w < i * 0.13 - 0.05) continue; for (let j = 0; j < 30; j++) { const s = h - j * 0.0105; if (s < 0) break; const th = (h * 60 - j * 0.52) + i * 2.1, z = Math.sin(th), c = at(s); if ((z >= 0) !== (side > 0)) continue; const e = Math.cos(th) * (c[4] + 3), a = j / 30, r = (12 - 7 * a) * (0.7 + 0.5 * hash2(j + Math.floor(h * 40), i, 57)) * (1 - off); L.push([c[0] + c[2] * e - a * 12, c[1] + c[3] * e, r, z * 12 + 20]); }
      if (side < 0) { const c = at(Math.max(0.02, h - 0.02)), x1 = st.x - 190 - i * 54, y1 = 306, x0 = c[0] - 6, y0 = c[1] + c[4] * 0.6, k0 = clamp((t - THL_T.storm + 0.1 - i * 0.08) / 0.24, 0, 1); for (let j = 0; j < 20; j++) { const u = j / 19 + ((t * 5) % 1) / 19; if (u < 1 - k0 || u > 1) continue; const b = Math.sin(u * Math.PI) * (60 - i * 12), r = lerp(8, 24, u) * (0.7 + 0.6 * hash2((j - Math.floor(t * 5) + 900) % 97, i, 58)) * (1 - off); L.push([lerp(x0, x1, u) + 8 * Math.sin(u * 9 - t * 12), lerp(y0, y1, u) + b * 0.5 + 7 * Math.sin(u * 8 - t * 14 + i), r, -u * 12 + i * 3]); } } }
    // and rags of it blown back off its edge
    if (side > 0) for (let i = 0; i < 9; i++) { const u = (t * 3.4 + i / 9) % 1, c = at(clamp(w - 0.04, 0, 0.95)), e = (hash2(i, 1, 59) - 0.5) * 2 * c[4]; if (w > 1.04 || w < 0) break; L.push([c[0] + c[2] * e - u * 110, c[1] + c[3] * e - 16 * u * Math.sin(i), 9 * (1 - u) + 1, 26]); }
    if (L.length) Duo.billow(g, L, THL_ROPE, { light: [0.45, -0.75, 0.3], rough: 0.3, seed: 14, t: t * 0.4, lift: -0.02 });
  } });
}
const thlGrown = T => clamp((T - THL_T.bones) / (THL_T.whole - THL_T.bones), 0, 1) + 0.24 * clamp((T - THL_T.whole) / 0.1, 0, 1);
// the bolt that ran out of arrows: over the edge, along the cloud, and what it comes down on, it comes down on with feet. It's all one line, from where it left
// the ridge to where its neck will be, with four legs under it; and each part of it goes out as the bone that takes its place gets there
function thlLegs(q, T) {
  if (T < THL_T.legs - 0.1 || T > THL_T.bones + 1.2) return; const f = Math.floor(T * 20), st = thlState(Math.max(T, THL_T.legs)), B = thlBones(st.P), k = clamp((T - THL_T.legs + 0.04) / 0.22, 0, 1), end = (t0, d) => clamp((T - t0) / d, 0, 0.99), j = (n, a) => (hash2(n, f, 77) - 0.5) * a, on = (p, n, a = 8) => { const o = thlOn(st, p); return [o[0] + j(n, a), o[1] + j(n + 40, a)]; };
  const leg = (nm, top, i, t0) => { const J = B[nm], g = Math.min(1, Math.max(0, k * 2.1 - 0.7 - i * 0.16)); if (g <= 0.12) return; const h = on(top, i, 0), P = [[h[0], h[1] + 4], on(J[1], i + 4), on(J[2], i + 8), on(J[3], i + 12, 5), [thlOn(st, J[4])[0], Math.min(thlOn(st, J[4])[1], 306)]], m = g * 4, Q = []; for (let n = 0; n <= 4 && n <= m + 1; n++) Q.push(n > m ? [lerp(P[n - 1][0], P[n][0], m - n + 1), lerp(P[n - 1][1], P[n][1], m - n + 1)] : P[n]); if (Q.length > 1) thlBolt(q, Q, { w: i > 1 ? 13 : 9, R: i > 1 ? THL_HOT : THL_BOLT, forks: i > 1 ? 0.3 : 0, seed: f + i, taper: 0.5, gone: end(t0, 0.32) }); };
  leg('RH', B.Q, 0, 13.6); leg('RF', B.C, 1, 14.16);
  { const h = on(B.Q, 3, 4), P = [], g = end(THL_T.bones - 0.06, 0.6), x0 = Math.max(-70, 374 - (thlD(T) - THL_DS)), go = clamp((T - THL_T.legs + 0.1) / 0.14, 0, 1); for (let i = 0; i <= 8; i++) { const u = i / 8, e = Math.sin(u * Math.PI); if (u > go + 0.12) break; const v = Math.min(u, go); P.push([lerp(x0, h[0] - 12, v), lerp(284, h[1] + 4, v) - 8 * e - Math.sin(u * 8 + T * 15) * 9 * e]); }
    const N1 = B.at(B.N1, B.nb, 0, 0), Z = [on(B.Q, 3, 4), on(B.L, 5, 10), on(B.C, 6, 10), on(B.N0, 7, 8), on(N1, 8, 12), on(B.N2, 9, 16)].slice(0, 2 + Math.ceil(k * 4)), one = T > THL_T.legs + 0.03; if (one && g <= 0) thlBolt(q, [...P.slice(0, -1), ...Z], { w: 14, R: THL_HOT, forks: 0.4, seed: f, taper: 0.45 }); else { if (P.length > 1) thlBolt(q, P, { w: 13, R: THL_HOT, forks: 0.5, seed: f, taper: go < 1 ? 0.4 : 0.1, tip: go < 1 ? 2 : 0, gone: g }); if (one) { Z[0][0] -= 14; thlBolt(q, Z, { w: 15, R: THL_HOT, forks: 0.5, seed: f + 9, taper: 0.8, tip: 1, gone: end(13.98, 0.4) }); } } }
  leg('LH', B.Q, 2, 13.66); leg('LF', B.C, 3, 14.2);
}
// where its feet come down the cloud lights up, and lightning goes out from it
function thlStepLight(q, T) { if (T > THL_T.wide + 0.1) return; const d = thlD(T); for (const [t, x, y, id] of thlSteps()) { const e = T - t; if (e < 0 || e > 0.42 || t < THL_T.legs + 0.1) continue; const cx = x - (d - thlD(t)), r = 74 * (1 - Math.exp(-e * 18)), k = 1 - smooth(clamp((e - 0.08) / 0.34, 0, 1)); thlPatch(q, thlTops(true), 1016, d * 0.86 + 300, THL_G - 14, cx, y + 4, r, r * 0.42, k, id); } }
function thlStepBolts(q, T) { const d = thlD(T), f = Math.floor(T * 20); for (const [t, x, y, id] of thlSteps()) { const e = T - t; if (e < 0 || e > 0.2 || t < THL_T.legs + 0.1) continue; const cx = x - (d - thlD(t)) * 0.7; for (let i = 0; i < 3; i++) { const a = [2.7, 3.5, 0.3][i] + 0.5 * (hash2(f, i, id) - 0.5), L = (44 + 50 * hash2(f, i, id + 1)) * Math.min(1, 0.4 + e * 9); thlBolt(q, Duo.jag(cx, y, cx + Math.cos(a) * L, y + Math.sin(a) * L * 0.4, f + i, 0.2), { w: 7 * (1 - e * 3.6), R: i % 2 ? THL_BOLT : THL_HOT, forks: 0.6, seed: f + i + id, taper: 0.8 }); } } }
function thlPuffs(q, T, near) {          // cloud thrown up by them
  const d = thlD(T); Duo.cel(q, 'thlPf' + near, T, 20, -8, 200, AW + 16, 150, null, { ph: near ? 0.5 : 0, paint: (g, t) => { const L = []; for (const [t0, x, y, id] of thlSteps()) { const e = t - t0; if (e < 0 || e > 0.4 || (id % 2 ? 1 : 0) !== near) continue; const cx = x - (thlD(t) - thlD(t0)) * 0.6; for (let i = 0; i < 4; i++) { const u = e / 0.4; L.push([cx - 10 - i * 12 - 30 * u, y + 2 - (10 + 22 * hash2(id, i, 231)) * Math.sin(Math.min(1, u * 1.2) * Math.PI) * (1 - i * 0.12), (13 - i * 1.6) * Math.sin(Math.min(1, 0.25 + u) * Math.PI) + 1, i * 3]); } } if (L.length) Duo.billow(g, L, THL_NIMB, { light: [0.5, -0.7, 0.4], rough: 0.28, seed: 31 }); } });
}
// what goes over their feet: the hair of its shoulders
function thlOver(q, T, st) {
  thlKeep(q, 'over', T, st, 24, Tq => {
    const st = thlState(Tq), S = thlSheet(), B = thlBones(st.P), a = st.yaw * D2R, sc = st.sc, sc2 = p => [S.OX + (p[0] * Math.cos(a) + (p[2] || 0) * Math.sin(a)) * sc, S.OY - p[1] * sc], C = Duo.ramp(THL_BODY), f = Math.floor(Tq * 12 + 1e-6), w = st.wind;
    for (let i = 0; i < 12; i++) { const o = i < 6 ? B.at(B.C, B.ca, 9 - i * 3.4, 18.4 - (i % 2) * 1.6) : B.at(B.L, B.ca, -6 - (i - 6) * 3.4, 15.4 - (i % 2) * 1.4), an = (180 + B.ca + 4 + 14 * (1 - w) + (i % 3) * 7) * D2R, L = (9 + (i % 2) * 3) * (0.85 + 0.3 * hash2(i, f, 7)), k = 2.7, c = Math.cos(an), s = Math.sin(an), p = (u, v) => sc2([o[0] + c * u - s * v, o[1] + s * u + c * v, 4]); thlPoly(S, [p(-3, k + 0.6), p(L * 0.5, k * 1.4), p(L + 1, -k * 0.5), p(L * 0.5, -k * 1.2), p(-3, -k - 1)], C[3]); thlPoly(S, [p(-3, k), p(L * 0.46, k * 1.2), p(L * 0.8, -k * 0.2), p(L * 0.4, -k * 0.5), p(-3, -k * 0.5)], C[i % 2 ? 4 : 5]); thlPoly(S, [p(-2, -k * 0.2), p(L * 0.5, 0), p(L * 0.44, -k * 0.8), p(-2, -k * 0.9)], C[6]); } return S;
  });
}
// ---- the others get up. [when, x, y, which picture, how far on in its stride]
const THL_MORE = [[0, 118, 288, 'side', 0.36], [1, 470, 282, 'side', 0.62], [2, 214, 270, 'mid', 0.15], [2, 566, 268, 'mid', 0.8], [3, 384, 266, 'mid', 0.45], [3, 60, 266, 'mid', 0.95], [4, 616, 282, 'side', 0.2], [4, 304, 262, 'mid', 0.7], [4, 140, 260, 'mid', 0.05], [4, 488, 258, 'mid', 0.3]];
function thlMore(q, T) {
  const f = Math.floor(T * 20), st = thlState(T); for (const e of THL_MORE.slice().sort((a, b) => a[2] - b[2])) {
    const t0 = THL_T.up[e[0]] + (e[4] % 0.3) * 0.12, d = T - t0; if (d < -0.02) continue; const u = thlU(T) + e[4], x = e[1] + 7 * Math.sin(T * 2.3 + e[4] * 9) + 26 * clamp(d, 0, 1), rise = 1 - (1 - clamp(d / 0.2, 0, 1)) ** 2, y = e[2] + 46 * (1 - rise);
    if (d < 0.12) { const F = thlOn(st, thlBones(st.P).LF[4]); thlBolt(q, Duo.jag(F[0], 298, x, e[2] + 6, f + e[0], 0.09), { w: 12 * (1 - Math.max(0, d) * 5), R: THL_HOT, forks: 0.7, seed: f, taper: 0 }); }
    if (d < 0) continue; q.save(); q.beginPath(); q.rect(-8, -8, AW + 16, e[2] + 12); q.clip(); if (d < 0.17) thlStamp(q, e[3] === 'side' ? 'bone' : 'bone2', u, x, y); else thlStamp(q, e[3], u, x, y); q.restore();
    if (d < 0.5) thlBurst(q, T, x - 60 * d, e[2] + 2, e[3] === 'side' ? 26 : 17, e[1], d, 0.34);
  }
}
// ---- and all of them at once, coming on: row behind row, shoulder to shoulder. [y, picture, how far apart, when that row gets up, which spray lies along its feet]
const THL_ROWS = [[178, 'front3', 58, 0.72, 0, 80], [200, 'front3', 66, 0.56, 0, 80], [228, 'front2', 92, 0.4, 1, 124], [258, 'front2', 104, 0.2, 1, 124], [292, 'front', 150, -1, 2, 0], [328, 'front', 176, -1, 2, 0]];
function thlHerd(q, T, t0, o = {}) {
  const d = T - t0, f = Math.floor(T * 18), flip = o.flip; THL_ROWS.forEach(([y0, kind, gap, at, sp, deep], r) => {
    const age = o.all ? 9 : d - at, y = y0 + (o.dy ? o.dy(r) : 0), bank = () => { thlSlide(q, thlSpray(sp), 720, (flip ? -1 : 1) * T * (180 + r * 90) + r * 210, y - 52 + sp * 2); Duo.rect(q, -8, y + 20 + sp * 2, AW + 16, 40, ['#12102e', '#14123a', '#161640'][sp]); }; if (age < 0) return bank(); const n = Math.ceil(AW / gap / 2) + 1, k = clamp(age / 0.36, 0, 1) - 1, up = 1 + 2.3 * k * k * k + 1.3 * k * k, sway = 9 * Math.sin(T * 1.7 + r * 1.9), cut = age < 0.36;
    if (age < 0.16) for (let i = -2; i <= 2; i++) thlBolt(q, Duo.jag(320 + i * 130, y0 + 34, 320 + i * 150 + 40 * (hash2(f, i + 5, r) - 0.5), y0 - 6, f + i + r * 9, 0.2), { w: 9 - age * 40, R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.9, seed: f + i, taper: 0.4 });
    if (cut) { q.save(); q.beginPath(); q.rect(-8, -8, AW + 16, y + 24); q.clip(); }
    for (let i = -n; i <= n; i++) { if (r === 5 && Math.abs(i) < 1) continue; const j = i + r * 31, x = 322 + (i + (r & 1 ? 0.5 : 0)) * gap + (hash2(j, r, 241) - 0.5) * gap * 0.34 + sway, u = thlU(T) * (0.96 + 0.08 * hash2(j, r, 242)) + hash2(j, r, 243), yy = y + (hash2(j, r, 244) - 0.5) * 10; if (x < -130 || x > AW + 130) continue; thlStamp(q, kind, u, x, yy + deep * (1 - up) + (cut ? 14 * hash2(j, r, 245) * -k : 0), flip); } if (cut) q.restore();
    bank();
  });
}
// ---------------------------------------------------------------- up the storm, and round at the top of it
// All of it from a long way off: a tower of cloud standing on the plain, and the herd going up round the outside of it like a road. 672 x 520: the picture moves down as they climb
const THL_TH = 520, thlTowX = y => 338 + 16 * Math.sin(y * 0.017), thlTowW = y => 132 + 88 * smooth(clamp((y - 250) / 180, 0, 1)) + 62 * smooth(clamp((250 - y) / 130, 0, 1)) + 7 * Math.sin(y * 0.09);
// where they are on it. s: half turns; the even ones are on this side
const thlTurnAt = s => { const n = Math.floor(s), u = s - n, y = 414 - s * 55, w = thlTowW(y) + 6; if (s >= 4) return [lerp(thlTowX(y) - w, 420, 0.5 - 0.5 * Math.cos(Math.min(1, u) * Math.PI)), lerp(194, 88, smooth(Math.min(1, u * 1.1))), 1, false]; const c = Math.cos(u * Math.PI); return [thlTowX(y) + (n % 2 ? c : -c) * w, y, n % 2 ? 0 : 1, n % 2 === 1]; };
const thlTowerM = () => thlTowerM.m || (thlTowerM.m = (() => {
  const L = [], add = (x, y, R, z, id, m = 5) => { L.push([x, y, R, z, id]); for (let j = 0; j < m; j++) { const a = (-200 + 360 / m * j + 26 * hash2(id, j, 351)) * D2R; L.push([x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.76, R * (0.3 + 0.26 * hash2(id, j, 352)), z + 6, id * 7 + j]); } };
  for (let r = 0; r < 12; r++) { const y = 414 - r * 29, w = thlTowW(y), n = 9; for (let i = 0; i < n; i++) { const a = ((i + (r & 1) * 0.5) / (n - 0.5) - 0.5) * 2.9, id = 2000 + r * 20 + i; add(thlTowX(y) + Math.sin(a) * w * 0.9 + 12 * (hash2(id, 1, 353) - 0.5), y + 12 * (hash2(id, 2, 353) - 0.5), 25 + 13 * hash2(id, 3, 353), Math.cos(a) * w * 0.62, id); } }
  // where it bulges out at the sides
  for (const [y, s, R] of [[392, -1, 46], [350, 1, 40], [300, -1, 36], [262, 1, 34], [206, -1, 40], [178, 1, 46], [140, -1, 38]]) add(thlTowX(y) + s * (thlTowW(y) - R * 0.35), y, R, -30, 2350 + y, 7);
  // the road round it
  for (const p of [0, 2, 4]) for (let i = 0; i <= 15; i++) { const u = i / 15, e = thlTurnAt(p + Math.min(0.999, u)), id = 2400 + p * 30 + i; add(e[0], e[1] + 19 + 4 * hash2(id, 1, 354), 14 + 5 * hash2(id, 2, 354), 0.62 * 180 * Math.sin(0.35 + u * 2.44) + 34, id, 3); }
  // the top of it blown out flat, a long way to one side
  for (let i = 0; i < 52; i++) { const u = i / 51, x = lerp(84, 668, u), k = Math.min(1, Math.min(u * 5 + 0.34, (1 - u) * 2 + 0.34)), id = 2600 + i; add(x, 106 - 16 * k + 6 * hash2(id, 1, 355), (13 + 11 * hash2(id, 2, 355)) * k, 24 * k, id, 2); if (k > 0.6 && i % 2) add(x, 84 - 10 * hash2(id, 3, 355), 14 + 8 * hash2(id, 4, 355), 6, id + 60, 2); }
  return thlLumps(672, THL_TH, L, [-0.74, -0.2, 0.52], 0.2, 11);
})());
const THL_TOWC = ['#0e0c28', '#1b1640', '#2e2560', '#47367a', '#654a8a', '#8e6690', '#c08888', '#e8b48c', '#ffdf9c', '#fff2c8'];
// dark towards the side away from the evening, and underneath. b: how much light there is inside it just there
const thlTowPx = (M, x, y, b) => { const i = y * M.W + x, z = M.Z[i]; if (z < -1e8) return 0; const cr = x && y && (M.Z[i - M.W] - z > 5 || M.Z[i - 1] - z > 6) || (x < M.W - 1 && M.Z[i + 1] - z > 6), v = (M.V[i] * 0.5 + 0.5) * 6.4 - clamp((x - thlTowX(y)) / 200, -0.5, 1.2) * 1.5 - Math.max(0, y - 380) * 0.03 - 0.7; return Duo.ramp(THL_TOWC)[clamp(Math.floor(v + b + (bayer(x, y) - 0.5) * 0.6) - (cr ? 1 : 0), 0, b > 0.4 ? 9 : 6)]; };
const thlTower = (k = 1) => { const M = thlTowerM().to(1); return thlSlow('thlTower', M.W, M.H, k, (y, D, W) => { for (let x = 0; x < W; x++) D[y * W + x] = thlTowPx(M, x, y, 0); }); };
// lit from inside, wherever they are on it and wherever it goes off: only those bits are painted again. L: [x, y, how wide, how much]
function thlTowerLit(L) {
  const M = thlTowerM().to(1), g = thlTowerLit; if (!g.c) { g.c = document.createElement('canvas'); g.c.width = M.W; g.c.height = M.H; g.x = g.c.getContext('2d', { willReadFrequently: true }); g.I = g.x.createImageData(M.W, M.H); g.D = new Uint32Array(g.I.data.buffer); } g.x.clearRect(0, 0, M.W, M.H);
  for (const [cx, cy, r, s] of L) { const x0 = clamp(Math.floor(cx - r), 0, M.W), x1 = clamp(Math.ceil(cx + r), 0, M.W), y0 = clamp(Math.floor(cy - r * 0.7), 0, M.H), y1 = clamp(Math.ceil(cy + r * 0.7), 0, M.H); if (x1 - x0 < 2 || y1 - y0 < 2) continue; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { let b = 0; for (const e of L) { const q = 1 - ((x - e[0]) / e[2]) ** 2 - ((y - e[1]) / (e[2] * 0.7)) ** 2; if (q > 0) b = Math.max(b, q * e[3]); } g.D[y * M.W + x] = b > 0.15 ? thlTowPx(M, x, y, b) : 0; } g.x.putImageData(g.I, 0, 0, x0, y0, x1 - x0, y1 - y0); }
  return g.c;
}
// the evening behind it, from the stars down to where the sun went, with long flat clouds in it that still have some of it underneath
const thlTwi = () => Duo.still('thlTwi', 688, 640, (put, D, W, H) => { const S = Duo.ramp(['#0b0a24', '#110e30', '#1b143e', '#2a1c4c', '#402858', '#5e3a5e', '#865060', '#b06c58', '#d08c58']), C = [Duo.hex('#150f34'), Duo.hex('#281a48'), Duo.hex('#7a4a5c')], st = []; for (let i = 0; i < 26; i++) st.push([hash2(i, 1, 371) * W, 200 + 236 * hash2(i, 2, 371) ** 0.7, 50 + 120 * hash2(i, 3, 371), 4 + 9 * hash2(i, 4, 371), i]); for (let y = 0; y < H; y++) { const h = clamp(y / 448, 0, 1) ** 2.1 * 8.4; for (let x = 0; x < W; x++) D[y * W + x] = S[clamp(Math.floor(h + (Duo.nz(x * 0.01, y * 0.05) - 0.5) * 0.9 + (bayer(x, y) - 0.5) * 0.8), 0, 8)]; } for (const [cx, cy, w, h, i] of st) for (let y = -h; y < h; y++) for (let x = -w; x < w; x++) { const e = 1 - (x / w) ** 2 - (y / h) ** 2 + (Duo.nz(x * 0.05 + i * 9, y * 0.16 + i) - 0.5) * 1.2; if (e > 0.3 && cy + y < H - 1) put(cx + x, cy + y, C[y > h * 0.35 && e < 0.75 ? 2 : y > -h * 0.1 ? 1 : 0]); } });
const thlClimbS = T => lerp(2.1, 4.86, clamp((T - THL_T.climb) / (THL_T.quiet - THL_T.climb), 0, 1)), thlClimbY = T => lerp(-126, 42, smooth(clamp((T - THL_T.climb + 0.06) / (THL_T.quiet - THL_T.climb), 0, 1)));
// the two of them on its back, that small. Made one at a time while the arrows are going up, so it isn't all to do at the cut
function thlLittle(q, v, w, x, y, fl) {
  const st = Duo.poseSt(v, w ? 'rtCrouch' : 'hdLand'); let e = st.thlLit; if (!e) {
    const s = 0.62 * (st.sc || 1), W = Math.ceil(st.w * s) + 4, H = Math.ceil(st.h * s) + 4, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(st.c, 0, 0, st.w, st.h, 2, 2, W - 4, H - 4);
    const I = g.getImageData(0, 0, W, H), D = new Uint32Array(I.data.buffer), A = I.data, on = new Uint8Array(W * H), K = Duo.hex('#0a0818'); for (let i = 0; i < D.length; i++) if (A[i * 4 + 3] > 120) { on[i] = 1; for (let j = 0; j < 3; j++) A[i * 4 + j] = clamp((A[i * 4 + j] - 90) * 1.25 + 104, 0, 255); A[i * 4 + 3] = 255; } for (let i = 0; i < D.length; i++) if (!on[i]) D[i] = (i > 0 && on[i - 1]) || on[i + 1] || (i >= W && on[i - W]) || on[i + W] ? K : 0; g.putImageData(I, 0, 0); e = st.thlLit = { c, ox: st.ox * 0.62 - 2, oy: st.oy * 0.62 - 2 };
  }
  q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); if (fl) q.scale(-1, 1); q.drawImage(e.c, Math.round(e.ox), Math.round(e.oy)); q.restore();
}
function thlSmall(S, T) { const m = S.mem, i = m.small || 0; if (i > 3 || T < THL_T.line + 0.2 + i * 0.2) return; m.small = i + 1; const c = thlSmall.c || (thlSmall.c = document.createElement('canvas')), v = m.V[i & 1 ? 'actor' : 'partner']; if (v) thlLittle(c.getContext('2d'), v, i & 1, 0, 0, i > 1); }
function thlClimb(q, T, S) {
  const Y = Math.round(thlClimbY(T)), f = Math.floor(T * 18), s0 = thlClimbS(T); q.drawImage(thlTwi(), -16, Math.round(-8 + Y * 0.9));
  for (let i = 0; i < 70; i++) { const x = hash2(i, 1, 261) * AW, y = hash2(i, 2, 261) * 190 + Y; Duo.rect(q, x, y, 1, 1, i % 3 ? '#5c6698' : '#c4ccec'); } q.drawImage(thlDeep(), 0, 176, 720, 284, -10, 438 + Math.round(Y * 0.9), 720, 284); thlTinyCage(q, THL_CX - 2, 262 + THL_CY + 6 + Math.round(Y * 0.9), T);
  // the rain under it
  for (let i = 0; i < 46; i++) { const x = 160 + 370 * hash2(i, 1, 361), y = 424 + ((hash2(i, 2, 361) + T * 1.6) % 1) * 44; Duo.rect(q, x - (y - 424) * 0.3, y + Y, 1, 7, i % 3 ? '#2c3264' : '#4a5288'); }
  // two by two all the way up; the ones going round the back first, then the cloud, then these
  const L = []; for (let i = 0; i < 62; i++) { const s = s0 - (i ? 0.1 : 0) - (i >> 1) * 0.1 - 0.05 * hash2(i, 1, 262); if (s < 0) continue; const e = thlTurnAt(s); L.push([e[0] + (i ? 8 * (hash2(i, 2, 262) - 0.5) : 0), e[1] + Y + (i ? (i & 1 ? 7 : -9) + 4 * (hash2(i, 3, 262) - 0.5) : 2), e[2], e[3], i]); }
  L.sort((a, b) => a[1] - b[1]); for (const [x, y, fr, fl, i] of L) if (!fr) thlStamp(q, 'up3', thlU(T) + hash2(i, 4, 262), x, y, fl); q.drawImage(thlTower(), -16, Y);
  const lead = thlTurnAt(s0), G = [[lead[0] + 16, lead[1] + 6, 92, 3.1], ...[0.55, 1.1, 1.7, 2.3, 2.9, 3.5].flatMap((d, i) => { const e = thlTurnAt(Math.max(0, s0 - d)); return e[2] && hash2(f >> 1, i, 362) > 0.3 ? [[e[0] + 16, e[1] + 10, 58, 2.1]] : []; })]; if (!Duo.calm()) for (let i = 0; i < 2; i++) { const g = Math.floor(T * 5 + i * 0.5), e = T * 5 + i * 0.5 - g; if (e < 0.5) G.push([220 + 250 * hash2(g, i, 363), 150 + 250 * hash2(g, i, 364), 120, 4.4 * (1 - e)]); }
  Duo.cel(q, 'thlTowL', T, 18, -8, 0, AW + 16, AH, null, { paint: g => g.drawImage(thlTowerLit(G), -16, Y) });
  if (!Duo.calm()) for (let i = 0; i < 2; i++) { const g = Math.floor(T * 5 + i * 0.5), e = T * 5 + i * 0.5 - g; if (e > 0.55) continue; const x = 204 + 250 * hash2(g, i, 363), y = 150 + 250 * hash2(g, i, 364) + Y, sd = hash2(g, i, 365) > 0.5 ? 1 : -1; thlBolt(q, Duo.jag(x, y, x + sd * (90 + 60 * hash2(g, i, 366)), y + 60 + 50 * hash2(g, i, 367), g * 3 + i, 0.2), { w: 9 * (1 - e), R: i ? THL_HOT : THL_BOLT, forks: 1, seed: g + i, taper: 0.7, gone: e }); }
  for (const [x, y, fr, fl, i] of L) { if (!fr) continue; if (hash2(f, i, 263) < 0.24) Duo.poly(q, [[x - 14, y + 1], [x - 4, y - 3], [x + 8, y - 2], [x + 16, y + 2], [x + 4, y + 5], [x - 8, y + 4]], i % 2 ? '#7aa4e0' : '#f0c878'); thlStamp(q, i ? 'up2' : 'up1', thlU(T) + hash2(i, 4, 262), x, y, fl); if (!i) { const o = { P: thlTurn(thlGallop(thlU(T) + hash2(0, 4, 262), 0.1), 10), x, y, sc: 0.52, yaw: 20, flip: fl }; for (const w of [1, 0]) { const g = thlSeat(o, w), v = S.mem.V[w ? 'actor' : 'partner']; if (v) thlLittle(q, v, w, g[0], g[1] + 1, fl); } } }
  thlRain(q, T, 60, { sx: 0.7, v: 660, vx: -160 });
}
// ---- the top. What they can see from there: the plain, a long way down, the ridge on it like a bit of string, and a cage no bigger than a lantern
const THL_CX = 118, THL_CY = 282;
const thlDeep = (k = 1) => {
  const S = Duo.ramp(['#0d0b26', '#171238', '#2a1e50', '#4a3260', '#7a4a60', '#a86c54']), F = Duo.ramp(['#070a1c', '#0b1228', '#121c36', '#1b2a44', '#28394c', '#3c4a4e']), C = Duo.ramp(['#0a0f2a', '#152048', '#243664', '#3c5282', '#6078a2']);
  return thlSlow('thlDeep', 720, 460, k, (y, D, W) => { for (let x = 0; x < W; x++) { const u = Duo.nz(x * 0.012, y * 0.05), hz = 176; if (y < hz) { D[y * W + x] = S[clamp(Math.floor((y / hz) ** 1.8 * 6 + (u - 0.5) * 1.6 + (bayer(x, y) - 0.5) * 0.7), 0, 5)]; continue; } const z = 60 / (y - hz + 9), n = Duo.nz(x * 0.02 + y * 0.004, y * 0.09) * 0.6 + Duo.nz(x * 0.07, y * 0.24) * 0.4, riv = Math.abs(x - 330 - 170 * Math.sin(y * 0.021 + 0.6) - 24 * Math.sin(y * 0.08)) < 2.5 + (y - hz) * 0.022; let v = 0.22 + (n - 0.5) * 0.9 + 0.32 * Math.min(1, z * 0.6); D[y * W + x] = riv ? C[clamp(2 + (Duo.nz(x * 0.1, y * 0.4) > 0.55 ? 1 : 0), 0, 4)] : F[clamp(Math.floor(v * 6 + (bayer(x, y) - 0.5) * 0.6), 0, 5)]; } }, (put, D, W, H) => {
  // the ridge, from above and a little to one side: lit along the top
  for (let x = 0; x < THL_CX + 38; x++) { const y0 = THL_CY + 6 + 0.1 * (THL_CX - x) + 5 * Math.sin(x * 0.05) + 3 * Duo.nz(x * 0.2, 3), h = 13 + 6 * Duo.nz(x * 0.14, 9) - Math.max(0, x - THL_CX - 24) * 0.9; for (let k = -3; k < h; k++) { const r = Duo.nz(x * 0.3, k * 0.24); put(x + 8, y0 + k + 8, k < -1 ? Duo.hex('#7c7450') : k < 1 ? Duo.hex('#4a5238') : F[clamp(Math.floor(r * 4 - k * 0.09), 0, 3)]); } }
  // scraps of cloud between here and there
  for (let i = 0; i < 9; i++) { const cx = hash2(i, 1, 271) * W, cy = 200 + 230 * hash2(i, 2, 271), w = 50 + 70 * hash2(i, 3, 271); if (Math.abs(cx - THL_CX) < w && Math.abs(cy - THL_CY) < 26) continue; for (let y = -12; y < 9; y++) for (let x = -w; x < w; x++) { const e = 1 - (x / w) ** 2 - (y / (y < 0 ? 12 : 6)) ** 2 + (Duo.nz(x * 0.06 + i * 9, y * 0.12) - 0.5) * 1.1; if (e > 0.25) put(cx + x, cy + y, C[clamp(Math.floor(1 + (-y / 12) * 2.4 + Duo.nz(x * 0.1, y * 0.3) * 1.6), 0, 4)]); } }
  });
};
// the edge of the cloud they stand on: it falls away to the left
const thlBrow = () => Duo.still('thlBrow', 720, 330, (put, D, W, H) => { const L = [], top = x => 78 + (x < 330 ? (330 - x) * 0.72 : 0) - (x > 500 ? (x - 500) * 0.2 : 0); for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) { const x = 70 + i * 56 + (r & 1) * 27, y = top(x) + 24 + r * 46, R = 27 + r * 6 + 9 * hash2(i, r, 281); L.push([x, y, R, r * 24]); for (let j = 0; j < 4; j++) { const a = (-165 + 45 * j + 20 * hash2(i, j + r * 5, 282)) * D2R; L.push([x + Math.cos(a) * R * 0.84, y + Math.sin(a) * R * 0.52, R * (0.3 + 0.2 * hash2(i, j + r * 5, 283)), r * 24 + 10]); } } const M = thlLumps(W, H, L, [-0.62, -0.6, 0.46], 0.2, 4).to(1), R = Duo.ramp(['#0c0b28', '#171540', '#26235e', '#3a387e', '#5c5a9e', '#a08cb0']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = M.Z[i]; if (z < -1e8) continue; const cr = x && y && (M.Z[i - W] - z > 5 || M.Z[i - 1] - z > 6), up = y < 2 || M.Z[i - W] < -1e8 || M.Z[i - 2 * W] < -1e8; D[i] = R[clamp(Math.floor((M.V[i] * 0.5 + 0.5) * 5.4 + (bayer(x, y) - 0.5) * 0.5 - y * 0.004) - (cr ? 1 : 0) + (up ? 1 : 0), 0, 5)]; } });
// who stands there with them. [x, y, picture, which of its three, how far on]
const THL_STILLS = [[330, 268, 'rest', 0], [560, 246, 'rest', 1], [640, 250, 'rest', 2], [250, 306, 'rest', 1], [508, 232, 'rest2', 0], [404, 234, 'rest2', 2], [600, 230, 'rest2', 1], [356, 240, 'rest2', 0], [300, 256, 'rest2', 2], [456, 226, 'rest2', 1], [534, 220, 'rest3', 0], [482, 216, 'rest3', 1], [430, 218, 'rest3', 2], [380, 224, 'rest3', 0], [576, 215, 'rest3', 2], [330, 238, 'rest3', 1], [622, 213, 'rest3', 1], [282, 256, 'rest3', 0]];
const thlDownS = T => (T < THL_T.down ? 0 : T - THL_T.down);          // how long they've been on the way down
function thlTinyCage(q, x, y, T) { const f = Math.floor(T * 9); Duo.pool(q, x, y + 3, 40, ['#2a1e30', '#6a4020', '#b8782c', '#ffdc8a'], 0.8, 0.4); for (let i = 0; i < 6; i++) { const u = (i / 5 - 0.5) * 2, w = i % 2 ? 1 : 2; for (let k = 0; k < 15; k++) { const e = k / 14; Duo.rect(q, x + u * 10 * Math.cos(e * 1.45) + (hash2(k >> 2, f, i) - 0.5) * 1.6, y + 2 - k + (i % 2 ? -3 : 0), w, 1, k > 11 ? '#fff6cc' : i % 2 ? '#8ac0ff' : '#ffd368'); } } for (let i = 0; i < 3; i++) Duo.rect(q, x - 6 + i * 5, y - 3, 2, 4, '#0a0812'); }
function thlQuiet(q, T, S) {
  const d = thlDownS(T), ox = 150 * d + 320 * d * d, oy = -40 * d - 330 * d * d, sl = (T - THL_T.quiet) * 3; q.drawImage(thlDeep(), Math.round(-26 + sl + ox * 0.18), Math.round(-14 + oy * 0.16)); thlTinyCage(q, Math.round(THL_CX - 18 + sl + ox * 0.18), Math.round(THL_CY - 8 + oy * 0.16), T);
  const L = THL_STILLS.map(e => [e[0], e[1] + 28, e[2], e[3]]).sort((a, b) => a[1] - b[1]), run = d > 0; let brow = false; for (const [x, y, kind, i] of L) {
    if (!brow && y > 272) { q.drawImage(thlBrow(), Math.round(-40 + ox), Math.round(THL_QY - 92 + oy)); brow = true; }
    const first = kind === 'rest' && x < THL_QX, w = first ? T - THL_T.down + 0.05 - (x > 300 ? 0.05 : 0) : clamp((T - THL_T.go - 0.05 - (Math.abs(x - THL_QX) * 0.0012) - (kind === 'rest' ? i * 0.15 : 0)) / 1, -1, 9); const big = kind === 'rest', e = Math.max(0, w), v = big ? 1 : lerp(1, 0.62, smooth(Math.min(1, e * 6))), X = x + (ox - (first ? 380 : 170) * e - (first ? 1300 : 660) * e * e) * v, Y = y + (oy + 24 * e + 560 * e * e) * v - 20 * Math.sin(Math.min(1, e * 3) * Math.PI);
    // down on their haunches, off them, a leap, and then they're running, and nearer all the time
    if (w > -0.24 && w < 0.17) thlStamp(q, big ? 'set1' : kind === 'rest2' ? 'set2' : 'set3', w < -0.13 ? 0.01 : w < 0.02 ? (big ? 0.26 : 0.34) : big && w < 0.07 ? 0.51 : 0.99, X, Y, true); else if (w >= 0.17) { const u = 0.4 + (w - 0.17) * 2.42; if (big) thlStamp(q, w < 0.27 ? 'run1' : w < 0.37 ? 'run2' : 'charge', u, X, Y, true); else thlStamp(q, kind === 'rest2' ? 'mid' : 'small', u, X, Y, true, lerp(kind === 'rest2' ? 0.8 : 0.9, 1, clamp((w - 0.17) / 0.3, 0, 1))); }
    else thlStamp(q, kind, (i + 0.5) / 3, X, Y, true);
  }
  // the steam that comes off them
  if (T < THL_T.go + 0.2) Duo.cel(q, 'thlSteam', T, 12, 200, 60, 450, 220, null, { paint: (g, t) => { const B = []; const add = (x, y, s, sd) => { for (let i = 0; i < 13; i++) { const u = ((t * 0.4 + i / 13 + hash2(sd, 1, 285)) % 1), k = Math.sin(Math.min(1, u * 1.1 + 0.08) * Math.PI); B.push([x + (7 * Math.sin(u * 7 + sd - t * 1.4) + 5 * Math.sin(u * 13 + sd)) * s * (0.4 + u) + 16 * u * s, y + 6 - 74 * u * s, (2.5 + 5.5 * u) * s * k, (i % 3) * 2]); } }; const st = thlState(t); add(st.x + 6, st.y - 112, 1.15, 1); add(st.x + 38, st.y - 110, 1, 2); for (const [x, y0, k, i] of THL_STILLS) { const y = y0 + 28; if (k === 'rest') add(x + 12, y - 78, 0.8, x); else if (k === 'rest2') add(x + 6, y - 48, 0.55, x); } Duo.billow(g, B, ['#34305c', '#4c4676', '#686294', '#8a84b0'], { light: [-0.6, -0.7, 0.4], rough: 0.5, seed: 41, line: null, eat: 0.4, t: t * 0.35 }); } });
}
function thlQuietFront(q, T) { const d = thlDownS(T); if (d > 0) { const ox = 150 * d + 320 * d * d, oy = -40 * d - 330 * d * d; Duo.cel(q, 'thlAval', T, 20, -8, 60, AW + 16, 300, null, { paint: (g, t) => { const e = thlDownS(t), B = []; for (let i = 0; i < 34; i++) { const u = i / 34, x = 660 - (430 + 620 * e) * u * Math.min(1, e * 3.4) - 30 * hash2(i, 1, 286), y = 262 + (1 - u) * -12 + 230 * e * u + 30 * hash2(i, 2, 286), r = (9 + 20 * hash2(i, 3, 286)) * Math.min(1, e * 5) * (0.8 + 0.3 * Math.sin(t * 13 + i)); B.push([x, y, r, i % 5 * 3]); } Duo.billow(g, B, ['#14143a', '#23265e', '#3a4284', '#5c6aac', '#9a9cc8'], { light: [-0.5, -0.75, 0.4], rough: 0.28, seed: 43, t: t * 0.7 }); } }); } thlRain(q, T, d > 0 ? 80 : 46, { sx: 0.5, v: d > 0 ? 700 : 430, vx: d > 0 ? 260 : -40 }); }
// ---- down the sky. The front of the storm is one long slope of cloud coming down out of the top of the picture, and they're running down it in lines, one behind another.
// First all of it, with the ridge down there in front of it; then right beside the first of them, where she has her bow drawn
const THL_SL = 101 / 240, thlEdge0 = x => 330 - (x - 190) * THL_SL;          // the line of the nearest slope
// a piece of the slope, painted ahead: it's the same again every 240 across and 101 up, so it can run for ever
const thlSlopeM = () => thlSlopeM.m || (thlSlopeM.m = (() => { const L = []; for (let r = 0; r < 6; r++) for (let i = -2; i < 27; i++) { const n = ((i % 6) + 6) % 6, x = i * 40 + (r & 1) * 20 + 14 * hash2(n, r, 321), y = 440 - x * THL_SL + 24 + r * 42 + 12 * hash2(n, r, 322) - (r === 0 && n % 3 === 0 ? 10 : 0), R = 25 + r * 6 + 9 * hash2(n, r, 323), id = 1100 + r * 60 + n * 6; L.push([x, y, R, r * 22, id]); for (let j = 0; j < 4; j++) { const a = (-190 + 44 * j + 20 * hash2(n * 4 + j, r, 324)) * D2R; L.push([x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.7, R * (0.3 + 0.24 * hash2(n * 4 + j, r, 325)), r * 22 + 9, id + j + 1]); } } return thlSlopeLumps(L); })());
// the noise on each lump goes with where it is in the pattern, not with where it is in the picture
const thlSlopeLumps = L => thlLumps(980, 470, L, [-0.62, -0.62, 0.46], 0.2, 6);
const thlSlope = (i, k = 1) => thlLumpStill('thlSlope' + i, thlSlopeM().to(1), [['#0b0a26', '#13113a', '#1f1c52', '#2f2b6c', '#48448a', '#7468a0'], ['#0d0c2e', '#181746', '#282762', '#3c3e80', '#5c62a4', '#9088b4'], ['#10123c', '#1a2058', '#2a397e', '#4259a0', '#6880b8', '#a8a4c0'], ['#3a4a90', '#5a78bc', '#86a4d4', '#b4c4dc', '#d8cca8', '#e8c888']][i], { gain: 1, lift: -0.02, sub: (x, y) => { const e = y - 440 + x * THL_SL; return clamp((e - 8) / 34, -0.4, i === 2 ? 2 : 2.9); } }, k);
// the picture of it with its edge dy below the nearest line, running by
function thlSlopeAt(q, i, T, dy, v) { const u = T * v / 240, f = u - Math.floor(u); q.drawImage(thlSlope(i), Math.round(-256 + f * 240), Math.round(thlEdge0(0) + dy - 440 + 256 * THL_SL - f * 101)); }
// a line of them along it
function thlRank(q, T, kind, dy, gap, seed, o = {}) { const L = [], v = o.v || 0; for (let i = -1; i < AW / gap + 2; i++) { const x = (i + 0.5 * (seed & 1)) * gap + (hash2(i, seed, 331) - 0.5) * gap * 0.36 + 14 * Math.sin(T * 2.1 + i * 2.3 + seed) + v; if (o.skip && Math.abs(x - o.skip[0]) < o.skip[1] || x < (o.from || -200)) continue; L.push([x, i]); } for (let n = L.length - 1; n >= 0; n--) { const [x, i] = L[n]; thlStamp(q, kind, thlU(T) * (0.97 + 0.06 * hash2(i, seed, 332)) + hash2(i, seed, 333), x, thlEdge0(x) + dy + 7 * (hash2(i, seed, 334) - 0.5), true); } }
function thlWall(q, T, S) {
  const near = T >= THL_T.near, d = T - (near ? THL_T.near : THL_T.wall), f = Math.floor(T * 18), hit = T > THL_T.loose && T < THL_T.loose + 0.07;
  if (near) { Duo.rect(q, -8, -8, AW + 16, AH + 16, '#171238'); thlSlide(q, thlDusk(hit), 960, -T * 240, -40 - Math.round(60 * d)); }
  else { const x = -66 + 16 * d, y = -104 - 22 * d; q.drawImage(thlDeep(), Math.round(x), Math.round(y)); const cx = Math.round(THL_CX + 8 + x), cy = Math.round(THL_CY + 6 + y); thlTinyCage(q, cx, cy, T); if (!Duo.calm() && hash2(f >> 1, 4, 341) > 0.45) thlBolt(q, Duo.jag(300, 190, cx + 8, cy - 6, f, 0.14), { w: 9, R: hash2(f >> 1, 5, 341) > 0.5 ? THL_HOT : THL_BOLT, forks: 0.7, seed: f, taper: 0.6 }); }
  // four lines of them, each on its own fold of the cloud, the furthest right along the top against the sky
  const D = near ? [-150, -74, -8] : [-160, -98, -30], lite = i => !Duo.calm() && hash2(Math.floor(T * 11) + i * 7, 6, 341) > 0.8;
  thlRank(q, T, 'dive4', D[0] - 26, 44, 3, { from: near ? -200 : 210 }); thlSlopeAt(q, 0, T, D[0] - 22, 300);
  thlRank(q, T, 'dive3', D[0] + 14, near ? 78 : 70, 1, { from: near ? -200 : 130 }); for (let i = 0; i < 2; i++) { const g = Math.floor(T * 7 + i * 0.5), e = T * 7 + i * 0.5 - g, x = 250 + 380 * hash2(g, i, 342); if (e < 0.6) thlBolt(q, Duo.jag(x, thlEdge0(x) + D[0] - 30, x - 70 + 40 * hash2(g, i, 343), thlEdge0(x) + D[1] + 20, g * 3 + i, 0.2), { w: 9 * (1 - e), R: i ? THL_BOLT : THL_HOT, forks: 0.8, seed: g + i, taper: 0.5, gone: e }); }
  thlSlopeAt(q, 1, T, D[1] - 22, 440); thlRank(q, T, 'dive2', D[1] + 14, near ? 128 : 112, 2, { from: near ? -200 : 150 });
  thlSlopeAt(q, lite(1) || hit ? 2 : 1, T, D[2] - 10, 620); if (!near) thlRank(q, T, 'dive1', D[2] + 28, 176, 5, { from: 560 }); else thlRank(q, T, 'dive1', D[2] + 26, 236, 5, { v: -30 });
}
// ---- through the cage, row after row of them. Each: [when its front one gets to the enemies, how far off the others are, which line of the ground they're on]
const thlRowsAt = () => thlRowsAt.m || (thlRowsAt.m = THL_T.row.slice(1).flatMap((t, r) => [[t, 0, 0], [t, 74, 1], [t, 30, 2], [t, 190, r % 3]].map(([t, dx, l], i) => [t, dx + 26 * hash2(r, i, 301), l, r * 4 + i]))), THL_LANE = [264, 291, 320];
const thlRowX = (e, T) => 250 + e[1] - (T - e[0]) * 1500;
function thlCharge(q, T, lane) {
  for (const e of thlRowsAt()) { if (e[2] !== lane) continue; const x = thlRowX(e, T) + 84; if (x < -240 || x > AW + 240) continue; const y = THL_LANE[lane] + 3 * hash2(e[3], 1, 302), u = thlU(T) * 1.25 + hash2(e[3], 2, 302), f = Math.floor(T * 20); thlStamp(q, 'charge', u, x, y, true);
    // what's thrown up behind its feet
    for (let i = 0; i < 3; i++) thlSod(q, x + 40 + i * 44, y, 0.05 + i * 0.09, e[3] * 5 + i + Math.floor(T * 11) * 3, { n: 4, spread: 34, h: 34, size: 4 }); thlBolt(q, Duo.jag(x + 20, y - 4, x + 150, y - 10 - 20 * hash2(f, e[3], 303), f + e[3], 0.12), { w: 8, R: e[3] % 2 ? THL_BOLT : THL_HOT, forks: 0.6, seed: f + e[3], taper: 0.9 }); }
}
// the storm itself, that they are the front of: it comes down onto the ridge behind them
function thlRoll(q, T) {
  const d = T - THL_T.row[1] + 0.05; if (d < 0) return; Duo.cel(q, 'thlRoll', T, 18, 150, 20, 520, 320, null, { paint: (g, t) => { const e = clamp((t - THL_T.row[1] + 0.05) / 1.1, 0, 1), X = lerp(700, 372, 1 - (1 - e) ** 2), L = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { const x = X + r * 60 + 26 * Math.sin(i * 1.9 + r + t * 3) + (6 - i) * -5 * (i < 3 ? 1 : -1) * 0.6, y = 330 - i * 50 + 9 * Math.sin(t * 5 + i + r * 2); L.push([x, y, 40 + 12 * hash2(i, r, 311), 20 - r * 14 + i]); if (r === 0) L.push([x - 30, y + 12, 18 + 9 * hash2(i, 5, 311), 30]); } Duo.billow(g, L, ['#070a1e', '#0e1534', '#1a2656', '#2c4080', '#4a66a8', '#86a0cc'], { light: [-0.7, -0.5, 0.4], rough: 0.24, seed: 47, t: t * 0.5 }); } });
  const f = Math.floor(T * 14); for (let i = 0; i < 2; i++) if (hash2(f, i, 312) > 0.4) { const x = 470 + 130 * hash2(f, i, 313); thlBolt(q, Duo.jag(x, 60 + 60 * hash2(f, i, 314), x - 90 + 60 * hash2(f, i, 315), 230, f + i, 0.2), { w: 8, R: i ? THL_HOT : THL_BOLT, forks: 0.8, seed: f + i, taper: 0.5 }); }
}
// ---------------------------------------------------------------- from straight above
// What it leaves in the plain: the biggest pair of antlers there ever was. Each branch: [when it's reached (0 .. 1 of the way), points, how wide it starts, how wide it ends]
const THL_IX = 320, THL_IY = 262, THL_BRAND = [
  [0, [[4, 6], [16, -8], [30, -20], [38, -40], [62, -52], [70, -72], [98, -84], [118, -80], [142, -100], [150, -122], [176, -140], [184, -166], [206, -190], [204, -214]], 15, 3.4],
  [0.1, [[30, -20], [54, -18], [70, -6], [98, -8], [112, 6], [146, 2], [158, 14]], 8, 2], [0.24, [[62, -52], [58, -78], [70, -96], [60, -122], [74, -144], [64, -172], [76, -196]], 9, 2],
  [0.36, [[98, -84], [130, -66], [152, -70], [176, -50], [206, -54], [222, -36], [256, -40], [276, -24]], 9, 2], [0.52, [[142, -100], [134, -126], [144, -148], [132, -176], [142, -206]], 7.5, 1.8], [0.62, [[176, -140], [210, -132], [228, -114], [258, -118], [282, -96], [318, -100]], 8, 1.8], [0.78, [[184, -166], [222, -176], [240, -196], [276, -198], [296, -220]], 6.5, 1.6],
  [0.3, [[70, -96], [90, -112], [92, -132], [108, -150]], 5, 1.4], [0.5, [[176, -50], [186, -28], [206, -18], [212, 4]], 5, 1.4], [0.74, [[228, -114], [236, -140], [258, -152]], 5, 1.2], [0.26, [[98, -8], [118, -26], [138, -24]], 4.5, 1.2], [0.7, [[258, -118], [276, -140], [304, -144]], 4, 1.2]];
// for every pixel: how deep in it is (0 the edge .. 1 the middle) and when it's reached. Worked out once, ahead, a side at a time
const thlBrand = (k = 1) => {
  const W = AW + 16, H = AH + 16, m = thlBrand.m || (thlBrand.m = { E: new Float32Array(W * H).fill(-9), A: new Float32Array(W * H).fill(9), n: 0, L: (() => { const L = []; for (const s of [1, -1]) THL_BRAND.forEach(([t0, P, w0, w1], b) => { let A = P.map((p, i) => [THL_IX + s * p[0] * 1.0 + (i ? (hash2(i, b, 321 + s) - 0.5) * 9 : 0), THL_IY + p[1] * 0.98 + (i ? (hash2(i, b, 322 + s) - 0.5) * 9 : 0)]); for (let r = 0; r < 2; r++) { const N = [A[0]]; for (let i = 1; i < A.length; i++) { const a = A[i - 1], c = A[i], d = Math.hypot(c[0] - a[0], c[1] - a[1]), j = (hash2(i, b * 7 + r, 323 + s) - 0.5) * d * 0.42; N.push([(a[0] + c[0]) / 2 - (c[1] - a[1]) / d * j, (a[1] + c[1]) / 2 + (c[0] - a[0]) / d * j], c); } A = N; } const n = A.length - 1, t1 = b === 0 ? 1 : Math.min(1.15, t0 + 0.34); for (let i = 0; i < n; i++) { const a = A[i], c = A[i + 1], wa = lerp(w0, w1, (i / n) ** 0.8) * (0.78 + 0.5 * hash2(i, b, 324 + s)), wb = lerp(w0, w1, ((i + 1) / n) ** 0.8) * (0.78 + 0.5 * hash2(i + 1, b, 324 + s)); L.push([a, c, wa, wb, lerp(t0, t1, i / n), lerp(t0, t1, (i + 1) / n)]); } }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 10 + 7 * hash2(i, 1, 325); L.push([[THL_IX, THL_IY + 4], [THL_IX + Math.cos(a) * r, THL_IY + 4 + Math.sin(a) * r * 0.8], 12, 5, 0, 0.02]); } return L; })() });
  for (const end = Math.ceil(k * m.L.length); m.n < end; m.n++) { const [a, c, wa, wb, ta, tb] = m.L[m.n], R = Math.max(wa, wb) * 2.6 + 8, ex = c[0] - a[0], ey = c[1] - a[1], l2 = ex * ex + ey * ey || 1; for (let y = Math.max(0, Math.floor(Math.min(a[1], c[1]) - R) + 8); y < Math.min(H, Math.max(a[1], c[1]) + R + 8); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], c[0]) - R) + 8); x < Math.min(W, Math.max(a[0], c[0]) + R + 8); x++) { const px = x - 8 - a[0], py = y - 8 - a[1], u = clamp((px * ex + py * ey) / l2, 0, 1), d = Math.hypot(px - ex * u, py - ey * u), w = lerp(wa, wb, u), e = 1 - d / w, i = y * W + x; if (e > m.E[i]) { m.E[i] = e; m.A[i] = lerp(ta, tb, u); } } } return m;
};
// the plain, from up there: fields and woods, a river, the shadow of the ridge
const thlPlain = (k = 1) => {
  const G = Duo.ramp(['#060a18', '#0a1322', '#101d2c', '#182a34', '#24383a', '#364a40']), T = Duo.ramp(['#050914', '#08111c', '#0e1c24', '#17302c']), R = Duo.ramp(['#101c3c', '#1c3058', '#30507e', '#5478a0']);
  return thlSlow('thlPlain', AW + 16, AH + 16, k, (y, D, W) => { for (let x = 0; x < W; x++) { const cx = Math.floor((x + 26 * Duo.nz(x * 0.02, y * 0.02) + y * 0.35) / 46), cy = Math.floor((y + 24 * Duo.nz(x * 0.02 + 9, y * 0.02) - x * 0.12) / 30), fl = hash2(cx, cy, 331), n = Duo.nz(x * 0.05, y * 0.05) * 0.6 + Duo.nz(x * 0.2, y * 0.2) * 0.4, wood = Duo.nz(x * 0.016 + 30, y * 0.02) + (n - 0.5) * 0.3, riv = Math.abs(y - 96 - 60 * Math.sin(x * 0.011 + 0.7) - 14 * Math.sin(x * 0.04) + x * 0.06), i = y * W + x; if (riv < 5 + 2 * n) { D[i] = R[riv > 4 ? 0 : clamp(Math.floor(1 + n * 2.6), 0, 3)]; continue; } if (wood > 0.6) { const c = Duo.nz(x * 0.32, y * 0.32); D[i] = T[clamp(Math.floor(c * 4.2 - (Duo.nz(x * 0.32, (y + 3) * 0.32) > c ? 0 : 0.8)), 0, 3)]; continue; } const fur = Math.floor((fl > 0.5 ? x + y * 0.4 : y * 1.3 - x * 0.3) / 4) & 1; D[i] = G[clamp(Math.floor((0.24 + fl * 0.4 + (n - 0.5) * 0.7) * 6 + (fur ? 0.5 : 0) + (bayer(x, y) - 0.5) * 0.5), 0, 5)]; } }, (put, D, W, H) => {
  // the ridge: a spine of rock from the left edge to where they came down, light on one side
  for (let x = 0; x < THL_IX + 6; x++) { const c = 300 - 0.12 * x + 9 * Math.sin(x * 0.03) + 5 * Duo.nz(x * 0.09, 4), w = 13 + 9 * Duo.nz(x * 0.06, 6); for (let k = -w; k <= w; k++) { const r = Duo.nz(x * 0.16 + k * 0.08, k * 0.13 + 7), u = k / w; put(x + 8, c + k + 8, Math.abs(u) < 0.08 ? Duo.hex('#5a6448') : G[clamp(Math.floor((u < 0 ? 0.62 : 0.2) * 6 + (r - 0.5) * 5 - Math.abs(u) * 1.6), 0, 5)]); } for (let k = 0; k < 9; k++) if (bayer(x, k) > k / 9) put(x + 8, c + w + k + 8, G[0]); }
  });
};
// the cloud they came down through, from above: what's left of it round the edges of the picture. k: how far it has been blown back
const thlHoleM = (k = 1) => (thlHoleM.m || (thlHoleM.m = (() => { const L = []; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, e = 1 + 0.26 * hash2(i, 1, 341), x = 410 + Math.cos(a) * 330 * e, y = 262 + Math.sin(a) * 206 * e, R = 34 + 26 * hash2(i, 2, 341); L.push([x, y, R, 0]); for (let j = 0; j < 4; j++) { const b = a + Math.PI + (j - 1.5) * 0.7; L.push([x + Math.cos(b) * R * 0.86, y + Math.sin(b) * R * 0.86, R * (0.3 + 0.22 * hash2(i, j + 3, 341)), 8]); } L.push([x + Math.cos(a) * 50, y + Math.sin(a) * 40, R * 1.3, -14], [x + Math.cos(a) * 110, y + Math.sin(a) * 80, R * 1.6, -20]); } return thlLumps(820, 524, L, [-0.4, -0.6, 0.6], 0.22, 6); })())).to(k);
const thlHole = (k = 1) => thlLumpStill('thlHole', thlHoleM(), ['#0a0f2a', '#141d46', '#24346c', '#3c5490', '#6c86b6'], { gain: 0.9, lift: -0.06 }, k);
const THL_HEAT = ['#0b070e', '#1e0c14', '#3e1018', '#74201a', '#b0401c', '#e07a26', '#ffb84a', '#ffe49a', '#fffbe8'];
// the light of it on the plain, in four strengths
const thlGlare = li => Duo.still('thlGlare' + li, AW + 16, AH + 16, (put, D, W, H) => { const A = Duo.hex('#7c4a30', 150), B = Duo.hex('#553650', 120), C = Duo.hex('#33305c', 120); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j - 8, r = Math.hypot(x - THL_IX, (y - THL_IY + 60) * 1.4), v = li * 0.34 - r / 460 + (Duo.nz(x * 0.03 + 9, y * 0.05 + 9) - 0.5) * 0.4; if (v < 0.04) continue; const k = v + (bayer(i, j) - 0.5) * 0.3; D[j * W + i] = k > 0.86 ? A : k > 0.5 ? B : C; } });
const THL_CLOD = ['#120c14', '#2a1c22', '#5a3828', '#a8642c', '#ffc46a'];
// how it gets up: hind legs first, the way they do
const thlRise = d => { const K = [[0, 'lie'], [0.12, 'lie'], [0.34, 'rump'], [0.5, 'push'], [0.66, 'stand'], [0.86, 'proud'], [9, 'proud']]; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= d) i++; return thlMix(THL_POSES[K[i][1]], THL_POSES[K[i + 1][1]], smooth(clamp((d - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1))); };
// the bolt they came down as: past us, through the hole and into the plain. It's as wide as a road where it goes by, and it stands there while the ground takes it in
function thlComeDown(q, T) {
  const d = T - THL_T.boom, z = T - THL_T.far; if (d > 0.36) return; const f = Math.floor(T * 24), go = d < 0 ? 0.45 + 0.5 * clamp(z / (THL_T.boom - THL_T.far), 0, 1) : 1, K = [[446, -56], [424, -14], [392, 26], [414, 60], [398, 92], [360, 126], [374, 152], [366, 176], [334, 206], [338, 228], [THL_IX, THL_IY]], out = clamp((d - 0.1) / 0.26, 0, 1);
  const path = (s, n) => { const P = []; for (let i = 0; i < K.length; i++) { const u = i / (K.length - 1); if (u > go + 0.1) break; const j = (1 - u) * s; P.push([K[i][0] + (hash2(i, f, 521 + n) - 0.5) * j + n * 26 * (1 - u) * (i % 2 ? 1 : -1), K[i][1] + (hash2(i, f, 531 + n) - 0.5) * j * 0.6]); } return P; };
  if (d >= 0) { const r = 1 - (1 - clamp(d / 0.2, 0, 1)) ** 2, B = []; for (let i = 0; i < 30; i++) { const an = i / 30 * TAU + 0.5 * hash2(i, 1, 541), v = (i % 3 ? 0.5 + 0.6 * hash2(i, 2, 541) : 0.2) * (60 + 130 * r); B.push([THL_IX + Math.cos(an) * v, THL_IY + Math.sin(an) * v * 0.62 - 10 * r, (i % 3 ? 15 + 17 * hash2(i, 3, 541) : 26) * (0.7 + 0.5 * r) * (1 - 0.5 * out), i % 3 ? 0 : 12]); }
    Duo.cel(q, 'thlHitG', T, 24, 60, 90, 520, 260, null, { ph: 0.5, paint: g => Duo.billow(g, B, ['#1e0c14', '#4a1c18', '#8c3a1c', '#d8782a', '#ffc45c', '#fff2c0'], { light: [0, -0.15, 1], rough: 0.42, seed: 61, lift: 0.1 - 1.9 * d, eat: clamp((d - 0.08) * 3.2, 0, 0.92), t: T }) });
    // the ground jumps, all round it
    for (let i = 0; i < 34; i++) { const an = i / 34 * TAU + 0.2 * hash2(i, 1, 542), v = 0.5 + 0.6 * hash2(i, 2, 542), R = 30 + 250 * v * (1 - Math.exp(-d * 9)), s = (6 + 17 * hash2(i, 3, 542) ** 2) * (1 - clamp(d / 0.36, 0, 1) * 0.6); Duo.rock(q, THL_IX + Math.cos(an) * R, THL_IY + Math.sin(an) * R * 0.62 - 46 * Math.sin(clamp(d / 0.36, 0, 1) * Math.PI) * v, s, d * 8 + i, THL_CLOD, i, -Math.cos(an) * 0.7, -Math.sin(an) * 0.7 - 0.2); } }
  if (out < 1) { thlBolt(q, path(20, 1), { w: 32 * (1 - out * 0.7), R: THL_BOLT, forks: 0.9, seed: f + 3, taper: 0.7, gone: out, tip: d < 0 ? 2 : 0 }); thlBolt(q, path(12, 0), { w: 50 * (1 - out * 0.6), R: THL_HOT, forks: 1.2, seed: f, taper: 0.62, gone: clamp(out * 1.1 - 0.1, 0, 1), tip: d < 0 ? 2 : 0 }); }
}
function thlFar(q, T, S) {
  const d = T - THL_T.boom, z = T - THL_T.far, f = Math.floor(T * 20); q.drawImage(thlPlain(), -8, -8);
  // the light of it over the whole plain, going down in steps
  const li = d < 0 ? 0 : d < 0.05 ? 4 : d < 0.5 ? 3 : d < 0.66 ? 2 : T < THL_T.swell + 0.1 ? 4 : T < THL_T.swell + 0.5 ? 3 : T < THL_T.swell + 0.9 ? 2 : T < THL_T.swell + 1.4 ? 1 : 0;
  if (li) q.drawImage(thlGlare(li), -8, -8);
  // the brand: it runs out along every branch, then it goes up again all at once, and then it cools from the thin ends in
  if (d >= 0) { const M = thlBrand(), W = AW + 16, C = Duo.ramp(THL_HEAT), CH = Duo.ramp(['#05050a', '#0c0a12', '#16121c', '#241c26', '#3a2c30']), go = clamp(d / 0.52, 0, 1), sw = T - THL_T.swell; Duo.cel(q, 'thlBr', T, d < 1.3 ? 24 : 12, -8, -8, AW + 16, AH + 16, (x, y, t) => {
    const i = (y + 8) * W + x + 8, e0 = M.E[i]; if (e0 < -1.6) return 0; const dt = t - THL_T.boom, a = M.A[i], age = dt - a * 0.5; if (age < 0) return 0; const s = t - THL_T.swell, big = s > 0 ? 1.5 * Math.min(1, s / 0.07) * Math.max(0, 1 - s / 0.8) : 0.5 * Math.max(0, 1 - age / 0.12), e = e0 + big * 0.62 + (Duo.nz(x * 0.14, y * 0.14) - 0.5) * 0.55; if (e < 0) return e > -0.16 && s > 0.3 ? C[0] : 0;
    const cool = s < 0 ? 0.04 + Math.min(0.2, age * 0.4) : Math.max(0, s - 0.12) * 0.42, d1 = Math.min(1, e / (1 + big * 0.62)), n = Duo.nz(x * 0.09 + 5, y * 0.09 - t * 0.6) - 0.5; let h = (1 - cool) * (0.36 + 0.62 * d1) + n * (0.16 + 0.4 * Math.min(1, cool)) + (s < 0 ? 0.3 * Math.max(0, 1 - age / 0.09) : 0.12 * Math.max(0, 1 - s / 0.12));
    // at the end the light goes out of it, from the tips in, and what it leaves is black
    const dr = (t - THL_T.drain) / (THL_T.last - THL_T.drain); if (dr > 0) { const g = 1.2 * (1 - Math.min(1, dr) ** 1.25) - a - n * 0.1 - 0.12 * clamp(dr - 0.7, 0, 1); if (g < 0) { const em = Math.max(0, 0.34 + g) * 1.5 + (Duo.nz(x * 0.2 + 9, y * 0.2 + t * 0.7) - 0.62) * 1.6; return a > 0.13 && e > 0.12 && e < 0.62 && em > 0.12 ? C[em > 0.34 ? 5 : 4] : CH[e < 0.1 ? 0 : clamp(Math.floor((0.2 + 0.5 * n + 0.45 * d1 + (e < 0.34 ? 0.3 : 0)) * 5), 0, 4)]; } else if (g < 0.05) h = 0.7 + 0.4 * d1; }
    return C[clamp(Math.floor(h * 8.4 + (bayer(x, y) - 0.5) * 0.7), e < 0.1 ? 0 : 1, 8)]; });
    // where it's still running: the ends of it, live
    if (d < 0.6) for (const s of [1, -1]) for (const [t0, P] of THL_BRAND) { const t1 = t0 === 0 ? 1 : Math.min(1.15, t0 + 0.34), u = (d / 0.5 - t0) / (t1 - t0); if (u <= 0.02 || u > 1.25) continue; const k = Math.min(1, u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), a = P[i], b = P[i + 1], x = THL_IX + s * lerp(a[0], b[0], k - i), y = THL_IY + lerp(a[1], b[1], k - i) * 0.98; for (let j = 0; j < 2; j++) { const an = hash2(f, j + i, 351 + s) * TAU, L = 14 + 26 * hash2(f, j + i, 352 + s); thlBolt(q, Duo.jag(x, y, x + Math.cos(an) * L, y + Math.sin(an) * L, f + j + i, 0.25), { w: 5, R: j ? THL_BOLT : THL_HOT, forks: 0.4, seed: f + i * 3 + j, taper: 0.8 }); } }
    // the second time, lightning stands up out of the whole length of it
    if (sw > -0.02 && sw < 0.34) for (let i = 0; i < 12; i++) { const L = M.L[Math.floor(hash2(i, Math.floor(T * 14), 353) * (M.L.length - 10))], x = L[0][0], y = L[0][1], h = (50 + 90 * hash2(i, f, 354)) * Math.min(1, 0.4 + sw * 9); thlBolt(q, Duo.jag(x, y, x + (hash2(i, f, 355) - 0.5) * 40, y - h, f + i, 0.16), { w: 9 * (1 - sw * 2.4), R: i % 2 ? THL_BOLT : THL_HOT, forks: 0.6, seed: f + i, taper: 0.8, gone: clamp(sw * 3 - 0.3, 0, 0.8) }); } }
  thlComeDown(q, T);
  // steam, where the rain comes down on it
  if (T > THL_T.swell + 0.5) Duo.cel(q, 'thlHiss', T, 14, -8, -8, AW + 16, AH + 16, null, { ph: 0.5, paint: (g, t) => { const M = thlBrand(), L = []; const out = clamp((THL_T.after - 0.3 - t) / 0.6, 0, 1); for (let i = 0; i < 24; i++) { const c = (t - THL_T.swell - 0.5) * 0.8 + i / 24, n = Math.floor(c), u = c - n, s = M.L[Math.floor(hash2(i, n, 361) * (M.L.length - 10))]; if (n < 1 && u < i / 24) continue; const k = Math.sin(Math.min(1, u * 1.1) * Math.PI) * (0.5 + 0.5 * out), w = 0.7 + 0.7 * hash2(i, n, 362); for (let j = 0; j < 7; j++) { const v = Math.max(0, u - j * 0.055); L.push([s[0][0] + (46 * v + 7 * Math.sin(v * 9 + i)) * w, s[0][1] - (44 * v - 6 * Math.sin(v * 7 + i * 2)) * w, (6.5 - j * 0.75) * k * w, j]); } } if (L.length) Duo.billow(g, L, t < THL_T.drain + 0.2 ? ['#3a3048', '#584a5a', '#7e6a70', '#a08884'] : ['#1c1c36', '#2a2a48', '#3c3c5a', '#52506c'], { light: [0.1, 0.8, 0.4], rough: 0.5, seed: 53, line: null, eat: 0.34, t: t * 0.4 }); } });
  // what's left in the middle, when it has all run back there: one of them, no bigger than it should be, getting up
  if (T > THL_T.last - 0.16) { const d0 = T - THL_T.last; if (d0 < 0.3) { const r = 26 * Math.sin(clamp((d0 + 0.16) / 0.46, 0, 1) * Math.PI); Duo.poly(q, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, k = r * (i % 2 ? 0.55 : 1.1) * (0.8 + 0.4 * hash2(i, f, 365)); return [THL_IX + Math.cos(a) * k * 1.3, THL_IY + 2 + Math.sin(a) * k * 0.7]; }), '#ffb84a'); Duo.poly(q, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, k = r * 0.6 * (i % 2 ? 0.55 : 1.1); return [THL_IX + Math.cos(a) * k * 1.3, THL_IY + 2 + Math.sin(a) * k * 0.7]; }), '#fff0b8'); } if (d0 > 0) { Duo.pool(q, THL_IX, THL_IY + 7, 52, ['#0e1636', '#18265e', '#24408e', '#345cb4'], 0.75, 0.4); thlUnder(q, THL_IX + 2, THL_IY + 7, 15, 0); const st = { x: THL_IX + 2, y: THL_IY + 8, flip: true }; thlKeep(q, 'calf', T, st, 24, Tq => { const P = thlRise(Tq - THL_T.last), e = clamp((Tq - THL_T.last - 0.05) / 0.2, 0, 1), S = thlStag(P, { sc: 0.36, yaw: 20, t: Tq, wind: 0.1, ink: e < 0.3 ? Duo.hex('#ffe49a') : 0 }); return S; }); } }
  // the rain, going away from us
  for (let i = 0; i < 120; i++) { const u = (hash2(i, 1, 371) + T * (1.5 + 0.8 * hash2(i, 2, 371))) % 1, a = hash2(i, Math.floor(hash2(i, 1, 371) + T * (1.5 + 0.8 * hash2(i, 2, 371))), 372) * TAU, r0 = 120 + 330 * hash2(i, 3, 371), r = r0 * (1.25 - 0.5 * u), x = 320 + Math.cos(a) * r, y = 180 + Math.sin(a) * r * 0.7, L = 9 * (1 - u) + 1; q.fillStyle = u < 0.5 ? '#8aa4d0' : '#4c659a'; for (let s = 0; s < L; s++) q.fillRect(Math.round(x + Math.cos(a) * s), Math.round(y + Math.sin(a) * s * 0.7), 1, 1); }
  // the hole they came through, wider and wider
  const e = clamp(z / 0.9, 0, 1), k = 1 - (1 - e) ** 3, s = lerp(0.82, 1.16, k) + z * 0.03, W = 820 * s, H = 524 * s; q.save(); q.imageSmoothingEnabled = false; q.drawImage(thlHole(), Math.round(324 - W / 2), Math.round(176 - H / 2), Math.round(W), Math.round(H)); q.restore();
}
// ---- afterwards, on the ridge: what it burned there
function thlScar(q, T) { const k = clamp((T - THL_T.after) / 2.4, 0, 1), P = [[[0, 0], [30, -5], [52, -2], [84, -10], [120, -6], [150, -13]], [[30, -5], [44, 6], [70, 8], [88, 15]], [[84, -10], [96, -18], [122, -20]], [[0, 0], [-28, 5], [-50, 1], [-80, 9], [-104, 5]], [[-28, 5], [-40, -8], [-66, -12]], [[52, -2], [66, -12], [70, -19]]], f = Math.floor(T * 10); for (const [w, m] of [[9, 0], [6, 1], [3, 2]]) for (const L of P) for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], n = 10; for (let j = 0; j < n; j++) { const u = j / n, x = 496 + lerp(a[0], b[0], u), y = 292 + lerp(a[1], b[1], u), h = 1 - k * 0.8 - 0.4 * hash2(Math.round(x * 0.2), f >> 2, 381), c = m === 0 ? '#0c0a10' : m === 1 ? (h > 0.4 ? '#74201a' : '#2a1014') : h > 0.6 ? '#ffb84a' : h > 0.3 ? '#d8601e' : '#74201a', ww = w * (1 - 0.5 * i / L.length); Duo.rect(q, x - ww / 2, y - ww * 0.2, Math.ceil(Math.abs(b[0] - a[0]) / n) + 2, Math.max(1, ww * 0.42), c); } } }
// it shakes itself, and there's nothing there but a spark
function thlSparkAt(T) { const d = T - THL_T.gone, st = thlState(THL_T.gone), k = smooth(clamp((d - 0.3) / 0.92, 0, 1)); return [lerp(st.x - 26, THL_ANT[0], k) - 30 * Math.sin(k * Math.PI) * (1 - k), lerp(st.y - 64 - 5 * Math.sin(Math.min(1, d * 2) * Math.PI), THL_ANT[1], k) + 2 * Math.sin(T * 2.4) * k]; }
// where they end up: antlers, in stars, over the two of them, and it's where the antlers meet
const THL_ANT = [326, 142], THL_ANTS = [[-9, -9], [9, -9], [-21, -19], [21, -19], [-20, -39], [20, -39], [-38, -25], [38, -25], [-47, -47], [47, -47], [-30, -57], [30, -57], [-60, -31], [60, -31]].map(p => [p[0] * 1.3, p[1] * 1.28]);
// ---------------------------------------------------------------- what goes on over and around all of that
function thlSkelAt(q, T, o = {}) { const st = thlState(T), v = (a, t, d) => a == null ? d : typeof a === 'function' ? a(t) : a; thlKeep(q, 'skel', T, st, 24, Tq => { const t = Math.max(Tq, o.from || 0), s0 = thlState(t); return thlSkel(s0.P, { sc: s0.sc, yaw: s0.yaw, t, k: v(o.k, t, 1), horn: v(o.horn, t, 0), raw: v(o.raw, t, 0), dim: v(o.dim, t, 0) }); }, 0.5); return st; }
const thlLegsWarm = u => { { thlStag(thlGallop(u, 0.4), { sc: 1, yaw: 16, t: u, wind: 1 }); thlSkel(thlGallop(u, 0.4), { sc: 1, yaw: 16, t: u, k: 1, raw: 0.5 }); } };
// when the small one's feet come down
const thlWalkT = () => { const L = []; for (let t = THL_T.after + 0.1; t < THL_T.shake - 0.15; t += 0.132) L.push(t); return L; };
// her cloud, in two halves: they're in it to the ankles. Gone the moment the last of them has stepped off it
function thlCloudAt(q, T, part) { if (T < THL_T.out || T > THL_T.dive + 0.36) return; const c = thlNbAt(T), g = clamp((T - THL_T.dive) / 0.34, 0, 1), lit = [THL_T.slap, THL_T.fork, THL_T.crest, THL_T.shut].some(t => T > t - 0.05 && T < t + 0.12); thlNimbus(q, T, c[0] - 6, 270 - c[1] + 3 + 30 * g * g, 40 * (1 - 0.7 * g), lit, part); if (lit && part) { const f = Math.floor(T * 20); for (let i = 0; i < 4; i++) { const a = (i + hash2(f, i, 401)) / 4 * TAU, L = 26 + 30 * hash2(f, i, 402); thlBolt(q, Duo.jag(c[0], 274 - c[1], c[0] + Math.cos(a) * L, 274 - c[1] + Math.sin(a) * L * 0.8, f + i, 0.25), { w: 6, R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.4, seed: f + i, taper: 0.8 }); } } }
// arrows on the way from her bow to where they'll stand
const THL_GREEN = ['#0c2416', '#1c5228', '#3c9440', '#92dc64', '#dcffb8'];
function thlTrail(q, x0, y0, x1, y1, w) {          // from a point at (x0, y0) to w wide at (x1, y1), with a dark edge, and light along the top of it
  const n = Math.hypot(x1 - x0, y1 - y0); if (n < 6 || w < 0.8) return; const nx = -(y1 - y0) / n, ny = (x1 - x0) / n, up = ny > 0 ? -1 : 1, W = (a, b, c) => Duo.poly(q, [[x0, y0], [x1 + nx * a, y1 + ny * a], [x1 + nx * b, y1 + ny * b]], c); W(w * 0.5 + 1.2, -w * 0.5 - 1.2, THL_GREEN[0]); W(w * 0.5, -w * 0.5, THL_GREEN[2]); W(up * w * 0.5, 0, THL_GREEN[3]); W(up * w * 0.36, up * w * 0.1, THL_GREEN[4]);
}
function thlFlights(q, T, S) {
  for (const p of thlPegs()) {
    const t0 = p[0] - THL_FLY, k = (T - t0) / THL_FLY; if (k < 0 || k >= 1.9) continue; const o = Duo.at(S, 'partner', t0), u = Math.min(1, k), x1 = p[1] - thlD(T), y1 = p[2] - 4, bx = o.x, by = o.y - o.up - 21, a = Math.atan2(by - y1, bx - x1), x0 = bx - Math.cos(a) * 14, y0 = by - Math.sin(a) * 14, x = lerp(bx - Math.cos(a) * 46, x1, u), y = lerp(by - Math.sin(a) * 46, y1, u), n = Math.hypot(x - x0, y - y0);
    // the way it went stays in the air for a moment: from where the bow was, thin at that end
    if (n > 44) { const s = k > 1 ? 0.8 * (k - 1) : 0; thlTrail(q, lerp(x0, x, s), lerp(y0, y, s), x, y, 5 * (k > 1 ? 1.9 - k : 1)); } if (k < 1) thlArrow(q, x, y, a, 40, 4, {});
  }
}
// the lightning that comes after them. The first time down the one line of arrows, the second time down both rows of them at once. far: 1 what's behind everybody
function thlForks(q, T, S, far) {
  const body = k => { const o = S.J.at(k, T); return [o.x, o.cy]; }, hs = S.mem.hits, line = (id, t0, h, t1, x1) => { const P = [[t0, -40, id === 0 ? 236 : 40], ...h.map(e => [e.t, ...body(e.k)])]; for (const p of thlPegs()) { if (p[4] !== id || T < p[0]) continue; const n = thlNock(p, T); if (n[0] < -30) continue; P.push([null, n[0], n[1]]); } const L = P.filter(p => p[0] != null).sort((a, b) => a[0] - b[0]); for (const p of P) if (p[0] == null) { let i = 0; while (i < L.length - 1 && L[i + 1][1] < p[1]) i++; const a = L[i], b = L[i + 1]; p[0] = b ? lerp(a[0], b[0], clamp((p[1] - a[1]) / Math.max(1, b[1] - a[1]), 0.1, 0.9)) : Math.min(t1, a[0] + (p[1] - a[1]) * 0.0009); } P.push([t1, x1, id === 2 ? 262 : 300]); return P.sort((a, b) => a[0] - b[0]); };
  if (!far && T > THL_T.slap && T < 7.4) thlRunner(q, T, 0, 0, line(0, THL_T.slap + 0.06, hs.slice(0, 3), 7.04, 380), 13, 1, THL_BOLT, 0.3);
  if (T > THL_T.fork - 0.02 && T < 9.7) thlRunner(q, T, 0, 0, line(far ? 2 : 1, THL_T.fork, hs.slice(3, 6), 9.32, 400), far ? 9 : 14, far ? 5 : 2, far ? THL_BOLT : THL_HOT, 0.3);
  // from her hand and away behind them; the second time out of the cloud over their heads
  if (!far && T > THL_T.slap - 0.02 && T < THL_T.slap + 0.24) { const c = thlNbAt(T); thlChain(q, T, THL_T.slap - 0.01, [[c[0] - 10, 282 - c[1]], [lerp(c[0], -40, 0.4), 246], [-40, 240]], 13, 4, 0.24, 0.06); }
  if (far && T > THL_T.fork - 0.1 && T < THL_T.fork + 0.24) { const c = thlNbAt(T), f = Math.floor(T * 20); thlChain(q, T, THL_T.fork - 0.09, [[c[0] + 10, 236 - c[1]], [330, 70], [140, 46], [-30, 60]], 12, 6, 0.3, 0.07); if (T > THL_T.fork) for (let i = 0; i < 2; i++) thlBolt(q, Duo.jag(60 + i * 40, -10, -20 + i * 16, i ? 262 : 300, f + i, 0.12), { w: 13 - i * 4, R: i ? THL_HOT : THL_BOLT, forks: 0.8, seed: f + i, taper: 0.1 }); }
}
// one of them gets out between the bars: along the ground, past her feet and over the edge
function thlSpill(q, T) { if (T < THL_T.spill || T > THL_T.legs + 0.3) return; const s = thlD(T) - THL_DS, P = [[THL_T.spill, 352, 292], [THL_T.spill + 0.08, 420, 302], [THL_T.spill + 0.15, 500, 298], [THL_T.spill + 0.22, 548, 322], [THL_T.legs + 0.02, 600, 300]].map(p => [p[0], p[1] - s, p[2]]); for (const [i, w] of [[0, 11], [1, 7]]) thlRunner(q, T, 0, 0, P.map((p, j) => [p[0] + i * 0.03, p[1], p[2] + (i ? 12 * (j % 2 ? -1 : 1) : 0)]), w, 7 + i * 5, i ? THL_BOLT : THL_HOT, 0.24); if (T < THL_T.spill + 0.6) for (let i = 0; i < 3; i++) thlSod(q, 400 + i * 45 - s, 298, T - THL_T.spill - 0.07 - i * 0.03, 411 + i, { n: 7, spread: 50, h: 50, size: 4.5 }); }
// what they leave behind when they go off the end: the enemies in their cage, getting smaller to the left
function thlLeft(q, T, S) { const s = thlD(T) - THL_DS; if (s > 480) return; S.J.each(i => { const v = S.mem.FV[i], m = S.mem; if (!m['left' + i] && v && v.st) m['left' + i] = { st: DuoFoe.snap(v), y: v.y + (v.lift || 0), x: v.x, flip: v.flip }; const e = m['left' + i]; if (!e) return; thlUnder(q, e.x - s, S.J.at(i, T).y + 2, 24, 0); Duo.blit(q, e.st, e.x - s, e.y, { flip: e.flip }); }); }
// the antlers catch: out of the top of its head, into the storm
function thlCrown(q, T) { const d = T - THL_T.caught + 0.03; if (d < 0 || d > 0.62) return; const st = thlState(T), B = thlBones(st.P), f = Math.floor(T * 20); [[-6, 98, 24], [15, 84, 26], [-33, 108, 28], [-46, 88, 30], [-6, 98, -24]].forEach((p, i) => { const o = thlOn(st, B.at(B.H, B.ha, ...p)); thlBolt(q, Duo.jag(o[0], o[1], o[0] + (i - 1.6) * 74 + (hash2(f, i, 5) - 0.5) * 50, -14, f + i * 3, 0.16), { w: (i === 4 ? 9 : 16 - i * 2) * (1 - d * 0.8), R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.9, seed: f + i, taper: 0.2, gone: clamp(d * 2 - 0.4, 0, 0.9) }); }); }
// small ones that jump from point to point of its antlers, and under its hide
function thlSparks(q, T) {
  if (!(T > THL_T.caught + 0.3 && T < THL_T.climb || T >= THL_T.quiet && T < THL_T.ridge || T > THL_T.big - 0.4 && T < THL_T.far || T >= THL_T.after && T < THL_T.gone)) return; const st = thlState(T), B = thlBones(st.P), f = Math.floor(T * 12), calm = T >= THL_T.quiet && T < THL_T.go, TP = [[31, 38, 11], [25, 58, 18], [15, 84, 26], [-6, 98, 24], [-33, 108, 28], [-46, 88, 30]];
  if (hash2(f, 1, 9) < (calm ? 0.4 : 0.85)) { const i = Math.floor(hash2(f, 2, 9) * 5), a = thlOn(st, B.at(B.H, B.ha, ...TP[i])), b = thlOn(st, B.at(B.H, B.ha, ...TP[i + 1])); thlBolt(q, Duo.jag(a[0], a[1], b[0], b[1], f, 0.3), { w: (calm ? 3 : 5) * Math.min(1, st.sc + 0.1), R: THL_BOLT, forks: 0.4, seed: f, taper: 0.3 }); }
}
// ---- from in front: the evening behind them, and row after row
function thlFront(q, T) { const lit = thlLit(T) || [0, 0.2, 0.4, 0.56, 0.72, 0.86].some(d => T >= THL_T.wide + d && T < THL_T.wide + d + 0.05); Duo.rect(q, -8, -8, AW + 16, AH + 16, '#29265e'); thlSlide(q, thlDusk(lit), 960, 300 + T * 14, -56); thlSlide(q, thlVale(), 960, 200 + T * 20, 96); Duo.rect(q, -8, 200, AW + 16, AH - 160, '#12102e'); thlHerd(q, T, THL_T.wide); }
// one of the two again, over what has just been drawn
const thlMe = (q, S, w) => { const v = S.mem.V[w]; if (v && v.st) Duo.blit(q, v.st, v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv }); };
// the last arrow: all of the storm that will go into it goes down between the antlers into her hands
const THL_AIM = 163 * D2R;
function thlWallFront(q, T, S) {
  const near = T >= THL_T.near, f = Math.floor(T * 18);
  if (near) {
    const st = thlState(T), o = Duo.at(S, 'partner', Math.min(T, THL_T.loose)), hx = o.x + 7, hy = o.y - o.up - 25, B = thlBones(st.P), c = Math.cos(THL_AIM), s = Math.sin(THL_AIM), tip = z => thlOn(st, B.at(B.H, B.ha, -33, 108, z));
    // a string of lightning from the tip of one antler to the tip of the other, and she has hold of the middle of it
    if (T > THL_T.draw + 0.06 && T < THL_T.loose) { const k = smooth(clamp((T - THL_T.draw - 0.06) / 0.5, 0, 1)), L = 84 + 74 * k, w = 5 + 4.4 * k; for (const [i, z] of [[0, -28], [1, 28]]) { const p = tip(z); thlBolt(q, Duo.jag(p[0], p[1], hx, hy, f + i * 5, 0.07), { w: 7 + 4 * k, R: THL_BOLT, forks: 0.4, seed: f + i, taper: 0.1 }); } [[-46, 88, 30], [15, 84, -26]].forEach((e, i) => { if (k < 0.4 + i * 0.3) return; const p = thlOn(st, B.at(B.H, B.ha, ...e)), m = 0.4 + 0.18 * i; thlBolt(q, Duo.jag(p[0], p[1], hx + c * L * m, hy + s * L * m, f + i * 7, 0.2), { w: 6 * k, R: THL_BOLT, forks: 0.4, seed: f + i, taper: 0.3 }); }); thlArrow(q, hx + c * L, hy + s * L, THL_AIM + Math.PI, L, w, { hot: 1 }); thlMe(q, S, 'partner'); }
    if (T >= THL_T.loose && T < THL_T.loose + 0.26) { const d = T - THL_T.loose, D = 110 + d * 2300; for (let i = 0; i < 3; i++) thlBolt(q, Duo.jag(hx, hy, hx + c * D, hy + s * D + (i - 1) * 26, f + i, i ? 0.13 : 0.05), { w: i ? 13 : 30 - d * 70, R: i === 1 ? THL_BOLT : THL_HOT, forks: 0.9, seed: f + i, taper: -0.3, gone: clamp(d * 3 - 0.1, 0, 0.8) }); thlArrow(q, hx + c * D, hy + s * D, THL_AIM + Math.PI, 130, 12, { hot: 1 }); for (const z of [-28, 28]) { const p = tip(z); for (let i = 0; i < 2; i++) thlBolt(q, Duo.jag(p[0], p[1], p[0] - 60 - 60 * hash2(f, i, 451), p[1] - 70 + 90 * hash2(f, i + z, 452), f + i, 0.2), { w: 8 * (1 - d * 3), R: i ? THL_HOT : THL_BOLT, forks: 0.6, seed: f + i, taper: 0.8 }); } }
  }
  // the cloud their feet throw up, in front of all of them
  Duo.cel(q, 'thlToe', T, 20, -8, 40, AW + 16, 320, null, { paint: (g, t) => { const B = [], n = t >= THL_T.near, z = n ? 1.5 : 1, st = thlState(t); for (let i = 0; i < 22; i++) { const c = t * 2.6 + i / 22, u = c - Math.floor(c), sd = i + 40 * Math.floor(c), x0 = st.x + (i % 2 ? -40 : 56) * z, x = x0 + (250 * u + 30 * hash2(sd, 1, 455)) * z, y = thlEdge0(x) + (n ? 78 : 40) + 12 * hash2(sd, 3, 455) - 44 * z * u * (1 - u) * 2 * hash2(sd, 4, 455), r = (7 + 17 * u) * z * Math.min(1, (1 - u) * 3) * (0.8 + 0.4 * hash2(sd, 2, 455)); if (r < 2) continue; B.push([x, y, r, (i % 5) * 4], [x + r * 0.8, y + r * 0.3, r * 0.7, (i % 5) * 4 - 3], [x - r * 0.5, y - r * 0.55, r * 0.55, (i % 5) * 4 + 3]); } Duo.billow(g, B, ['#14143e', '#22245e', '#363c80', '#5660a2', '#9094c0'], { light: [-0.6, -0.7, 0.4], rough: 0.3, seed: 57, t: t * 0.6 }); } });
  thlRain(q, T, 120, { sx: -0.7, v: -300, vx: 200 });
}
// on the ridge: her arrow gets there first, then them
const THL_TURF = ['#0a0b16', '#17151f', '#2a2329', '#443630', '#665040', '#947850'];
// behind them: where the arrow lands, the ridge going up round them, and the light the last one comes in
const thlHornAt = T => { const st = thlState(T), B = thlBones(st.P); return thlOn(st, B.at(B.H, B.ha, 4, 66, 0)); };
function thlBehind(q, T, S) {
  const R = THL_T.row, W = S.J.n === 1 ? 1.5 : 1, B = [], d0 = T - R[0], b = T - THL_T.big; if (d0 >= 0 && d0 < 0.5) thlBurst(q, T, 232, 262, 46, 9, d0, 0.36);
  // the ridge is torn up along the way they run: it goes up in front of each row and stays up behind them
  for (let r = 1; r < 4; r++) for (let j = 0; j < 9; j++) { const x = 610 - j * 74 + 30 * hash2(j, r, 601), d = T - R[r] - (250 - x) / 1500 + 0.02; if (d < 0 || d > 0.55) continue; const y = THL_LANE[(j + r) % 3]; thlSod(q, x, y, d, j * 7 + r * 61, { n: 7, spread: 70, h: 70 + 22 * r, size: 5.5 }); for (let k = 0; k < 2; k++) { const h = n => hash2(j * 3 + k, n + r * 7, 602), X = x + (h(1) * 1.5 - 1) * 260 * d, Y = y - (150 + 260 * h(2)) * d + 620 * d * d; if (Y < y + 4) Duo.rock(q, X, Y, 4 + 12 * h(3) ** 2, d * 9 * (k ? 1 : -1) + j, THL_STONE, j + k, 0.5, -0.7); } }
  // and it breaks over the enemies: a heap of it under each of them, thrown up and to the side they're run down to, higher every time
  for (let r = 1; r < 4; r++) S.J.each(i => { const e = T - R[r] - i * 0.03; if (e < 0 || e > 0.5) return; const p = S.J.body(i, R[r] + i * 0.03), x0 = p[0] + 16, y0 = 292; for (let k = 0; k < 12; k++) { const a = -Math.PI * (k % 2 ? 0.03 + 0.22 * hash2(k, r * 9 + i, 605) : 0.66 + 0.33 * hash2(k, r * 9 + i, 605)), v = (40 + 20 * r) * W * (1 - Math.exp(-e * 8)) * (0.45 + 0.7 * hash2(k, r * 9 + i, 606)); B.push([x0 + Math.cos(a) * v * 1.15 - 90 * e, y0 + Math.sin(a) * v + 60 * e * e, (9 + 12 * hash2(k, r * 9 + i, 607)) * W * Math.min(1, 0.5 + e * 9) * clamp(1.5 - e * 3, 0, 1), k % 4 * 5]); } });
  if (B.length) Duo.cel(q, 'thlTram', T, 24, -8, 40, 656, 300, null, { ph: 0.5, paint: g => Duo.billow(g, B, THL_TURF, { light: [0.7, -0.6, 0.35], rough: 0.4, seed: 71, eat: 0.12 + 0.5 * clamp((T - R[3] - 0.1) / 0.4, 0, 1), t: T * 0.6 }) });
  if (b > -0.02) { const p = thlHornAt(THL_T.big + clamp(b, 0, 0.12)); thlBurst(q, T, p[0] + 4, p[1] + 10, 54, 3, b + 0.03, 0.34); }
}
function thlTrample(q, T, S) {
  const R = THL_T.row, f = Math.floor(T * 20), W = S.J.n === 1 ? 1.5 : 1; if (T < R[1] - 0.25 || T > R[3] + 0.6) return;
  for (let r = 1; r < 4; r++) S.J.each(i => { const e = T - R[r] - i * 0.03; if (e < 0 || e > 0.4) return; const p = S.J.body(i, T), v = View.vis.find(o => o.u === S.foes[i]); if (e < 0.075 && v && v.st) Duo.blit(q, thlXray(v.st), v.x, v.y + (v.lift || 0), { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });
    for (let k = 0; k < 6; k++) { const h = n => hash2(k + i * 9, n + r * 11, 608), X = p[0] + 20 + (h(1) * 1.6 - 1.1) * 380 * e, Y = 290 - (190 + 270 * h(2)) * e + 660 * e * e; if (Y < 296) Duo.rock(q, X, Y, 4 + 9 * W * h(3) ** 2, e * 11 * (k % 2 ? 1 : -1) + k, THL_STONE, k + i, 0.5, -0.7); }
    if (e < 0.17) for (let k = 1; k < (r === 3 ? 3 : 2); k++) { const x = p[0] + (k - 1) * 60 * W + 10 * (hash2(f, k + i, 609) - 0.5), A = Duo.jag(x + 74, -16, x + 6, k === 1 ? p[1] : 230, f * 3 + k + i * 5, 0.13), C = Duo.jag(x + 6, k === 1 ? p[1] : 230, x - 22, 293, f * 3 + k + i * 5 + 1, 0.16); C.shift(); thlBolt(q, [...A, ...C], { w: (k === 1 ? 9 + 2.4 * r : 7) * W * (1 - e * 3.4), R: k === 1 ? THL_HOT : THL_BOLT, forks: 0.6, seed: f + k * 7 + i, taper: 0.35, gone: clamp(e * 7 - 0.4, 0, 0.9) }); } });
}
// two of them come by right in front of us: we're standing among them
function thlPast(q, T) { [[THL_T.row[1] + 0.17, 458, 0], [THL_T.row[3] + 0.12, 466, 2]].forEach(([t, y, i]) => { const x = 330 - (T - t) * 2500; if (x < -330 || x > 970) return; const e = thlMini('near', (i + Math.floor(T * 20)) % 4); q.save(); q.translate(Math.round(x), y); q.scale(-1, 1); q.drawImage(e.c, -e.ox, -e.oy); q.restore(); }); }
function thlLast(q, T, S) {
  const f = Math.floor(T * 20), t0 = THL_T.row[0], d = T - t0; if (d > -0.14 && d < 0) { const k = 1 + d / 0.14, x = lerp(620, 236, k), y = lerp(-20, 268, k), a = Math.atan2(-20 - 268, 620 - 236); thlBolt(q, Duo.jag(x + 250 * Math.cos(a), y + 250 * Math.sin(a), x, y, f, 0.06), { w: 16, R: THL_HOT, forks: 0.6, seed: f, taper: -0.7 }); thlArrow(q, x, y, a, 90, 9, { hot: 1 }); }
  if (d >= 0 && d < 0.5) { thlSod(q, 232, 294, d, 421, { n: 16, spread: 150, h: 110, size: 7 }); }
  thlTrample(q, T, S); thlPast(q, T);
  const b = T - THL_T.big; if (b > -0.02) { const p = thlHornAt(T); for (let i = 0; i < 6; i++) { const a = [-0.3, -1.1, -1.9, -2.7, 2.7, 0.5][i] + 0.5 * (hash2(f, i, 431) - 0.5), r = 34, l = 150 + 130 * hash2(f, i, 432); thlBolt(q, Duo.jag(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, f + i, 0.16), { w: 13 - i, R: i % 2 ? THL_HOT : THL_BOLT, forks: 0.8, seed: f + i, taper: 0.7 }); } }
}
// the spark that's left of it
function thlSpark(q, T) {
  const d = T - THL_T.gone, st = thlState(THL_T.gone - 0.001), R = Duo.ramp(['#24140e', '#a86c1e', '#ffb84a', '#ffe48c', '#fff9dc']); const N = thlGoes.L || []; let got = 0;
  // each bit of it lifts off where it was, and is drawn along to the spark: blue as its hide was, then light, then gold
  N.forEach(([t0, bx, by, c], i) => { const u = (d - t0) / (0.24 + 0.16 * hash2(i, 3, 441)); if (u >= 1) got++; if (u < 0 || u > 1) return; const P = thlSparkAt(T), k = u * u * (3 - 2 * u), x = lerp(st.x - bx, P[0], k) + (10 + 12 * hash2(i, 4, 441)) * Math.sin(u * Math.PI), y = lerp(st.y + by, P[1], k) - (6 + 16 * hash2(i, 5, 441)) * Math.sin(u * Math.PI), s = u < 0.6 ? (i % 3 ? 2 : 3) : i % 3 ? 1 : 2; Duo.rect(q, x - 1, y - 1, s, s, u < 0.3 ? c : u < 0.72 ? (i % 4 ? '#7eb2f0' : '#c4e2ff') : '#ffdc72'); });
  const grown = N.length ? got / N.length : clamp(d / 0.6, 0, 1); if (grown < 0.02) return; for (let j = 14; j >= 1; j--) { const t = T - j * 0.03; if (t < THL_T.gone) continue; const p = thlSparkAt(t), r = Math.max(1, 4 - j * 0.28); Duo.rect(q, p[0] - r / 2, p[1] - r / 2 + j * 0.5, r, r, j < 4 ? '#ffdc72' : j < 9 ? '#c07a26' : '#5e3616'); }
  const p = thlSparkAt(T), f = Math.floor(T * 14), a = Math.round((5 + (f % 2) * 2) * (0.35 + 0.65 * grown)); Duo.poly(q, [[p[0] - a - 1, p[1]], [p[0], p[1] - a - 3], [p[0] + a + 1, p[1]], [p[0], p[1] + a + 3]], '#a86c1e'); Duo.poly(q, [[p[0] - a + 1, p[1]], [p[0], p[1] - a], [p[0] + a - 1, p[1]], [p[0], p[1] + a]], '#ffdc72'); Duo.rect(q, p[0] - 2, p[1] - 2, 4, 4, '#fff9dc');
}
// and the others, a long way off: out from behind the hill, up over the clouds and into the hole in them, and what each one is up there is a star
const thlHomeAt = u => { const v = 1 - u; return [v * v * 36 + 2 * v * u * 196 + u * u * 322, v * v * 238 + 2 * v * u * 236 + u * u * 124]; };
function thlHome(q, T) {
  const t0 = THL_T.gone + 0.02; if (T < t0) return; const n = THL_ANTS.length, f = Math.floor(T * 16); q.save(); q.beginPath(); q.moveTo(-8, 0); q.lineTo(AW + 8, 0); for (let x = AW + 8; x >= -8; x -= 16) q.lineTo(x, srCrest(x) - 1); q.closePath(); q.clip();
  for (let j = n - 1; j >= 0; j--) {
    const u = (T - t0) * 1.6 - j * 0.045 - 0.02 * hash2(j, 1, 511); if (u < 0) continue; const o = THL_ANTS[(j * 5 + 3) % n], end = 0.94, e = Math.min(u, end) / end, p = thlHomeAt(e), k = 1 - 0.6 * e, w = smooth(clamp((e - 0.55) / 0.45, 0, 1)), dx = 14 * (hash2(j, 2, 511) - 0.5) * k * (1 - w), dy = ((j & 1 ? 10 : -7) + 5 * (hash2(j, 3, 511) - 0.5)) * k * (1 - w), x = lerp(p[0], THL_ANT[0] + o[0], w) + dx, y = lerp(p[1], THL_ANT[1] + o[1], w) + dy;
    // the light it runs on, and it, and what's left of it
    if (u < end) { if (w < 0.5) for (let i = 1; i < 6; i++) { const b = thlHomeAt(Math.max(0, e - i * 0.024)); Duo.rect(q, b[0] + dx - 2, b[1] + dy + 1, 6 - i, 1, i < 3 ? '#8ac0ff' : '#2c4cae'); } thlStamp(q, e < 0.62 ? 'home1' : 'home2', T * 2.6 + hash2(j, 7, 511), x, y + 8 * (1 - w) + 8 * w, false); if (u > end - 0.12) { const r = 8 * (u - end + 0.12) / 0.12; Duo.poly(q, [[x - r, y], [x, y - r * 1.5], [x + r, y], [x, y + r * 1.5]], '#ffe49a'); } }
    else { const d = u - end, a = d < 0.1 ? 5 : d < 0.2 ? 4 : 3 + (hash2(f >> 2, j, 512) > 0.72 ? 1 : 0), X = Math.round(x), Y = Math.round(y); Duo.rect(q, X - a, Y, a * 2 + 1, 1, '#7c94dc'); Duo.rect(q, X, Y - a, 1, a * 2 + 1, '#7c94dc'); Duo.rect(q, X - 1, Y - 1, 3, 3, j % 3 ? '#dcebff' : '#ffe49a'); }
  }
  q.restore();
}
// ---------------------------------------------------------------- the move
// where her cloud is: [T, x, how high, ease]
const THL_NB = [[THL_T.out, 268, 118], [4.9, 352, 92], [5.5, 384, 94], [6.2, 372, 86], [THL_T.slap, 362, 78], [7.0, 384, 92], [7.5, 430, 92], [THL_T.cloud - 0.06, 470, 62], [THL_T.cloud + 0.06, 472, 56], [8.36, 470, 84], [THL_T.drop, 476, 98], [9.4, 440, 92], [9.95, 470, 74], [10.5, 500, 92], [11.0, 512, 84], [11.5, 558, 96], [12.0, 532, 104], [THL_T.shut, 516, 98], [12.86, 508, 94], [13.02, 508, 90], [13.16, 504, 92], [13.5, 488, 100], [14.3, 474, 112], [15.2, 462, 118], [15.9, 470, 112], [THL_T.jump, 456, 104], [THL_T.dive, 440, 110], [THL_T.both, 372, 92]].map(k => [k[0], k[1], 270, 'io', k[2], false]);
// one of them has a flag as big as the stage, and a boat. They aren't up here with her (what's set here is worked out anew each time she's drawn)
const thlNoFlag = S => { for (const v of S.mem.FV || []) if (v && v.bnrA) { v.bnrA.hide = true; v.bnrA.in2 = 1; v.bnrA.cut = undefined; v.bnrPole = null; } };
// the light on everybody
const thlLight = T => (T >= THL_T.out && T < THL_T.leave ? { shade: 0.18, rimR: 0.5, rimL: T > THL_T.crest ? 0.9 : 0.3 } : T >= THL_T.leave && T < THL_T.ridge ? { shade: 0.1, rimR: T < THL_T.quiet ? 0.6 : 0.2, rimL: T < THL_T.quiet ? 0.2 : 0.6 } : T >= THL_T.ridge && T < THL_T.far ? { shade: 0.16, rimR: 0.95, rimL: 0.1 } : null);
const thlNbAt = T => { const o = Duo.walk(THL_NB, T); return [o.x, o.up + 3 * Math.sin(T * 5.3)]; };
(function () {
  const was = MOVES.thunderline, P0 = was.pair, blow = (at, o) => Object.assign({ at, input: 'auto', el: 'storm', hop: 0, keys: [] }, o), tess = (at, o) => blow(at, Object.assign({ partner: true }, o));
  const RY = 319, RIDE = (T, w) => { const st = thlState(T), p = thlSeat(st, w); return [p[0], RY, RY - p[1]]; }, HOP = [2, 1, 0], CUTS = [THL_T.wide, THL_T.climb, THL_T.quiet, THL_T.wall, THL_T.near, THL_T.ridge], flipAt = T => T >= THL_T.quiet;
  // the ones she has for a jump have a jump and a turn of their own in them, and here it's the path that says how high she is and how far round
  const jumps = () => { const P = typeof ARCH_POSES !== 'undefined' && ARCH_POSES; if (P && P.hdTuck && !P.thlJt) for (const [a, b, o] of [['thlJs', 'hdSpring', {}], ['thlJt', 'hdTuck', {}], ['thlJl', 'hdLand', {}], ['thlJo', 'hdOpen', { wa: -60 }]]) P[a] = Object.assign({}, P[b], { jy: 0, roll: 0, piv: 22 }, o); };
  const setup = (S, A, J) => {
    jumps(); const n = J.n, H = A.home.actor, M = A.home.partner, m = S.mem; m.n = n; m.H = H; m.V = {}; for (const w of ['actor', 'partner']) m.V[w] = View.of(S.a[w]); m.FV = S.foes.map(u => View.of(u));
    m.hits = THL_T.h.map((t, i) => ({ t, i, k: HOP[i % 3] % n }));
    // ---- the enemies: on their feet from beginning to end. After her along the ridge, in the cage, and braced against what comes down on it
    if (typeof ARCH_POSES !== 'undefined') { const P = ARCH_POSES, L = thlPegs().filter(p => p[4] === 1 || p[4] === 2); THL_T.b.forEach((t, i) => { const c = thlNbAt(t), g = L[i], x = c[0] - 26, y = 270 - c[1] - 19, a = clamp(Math.atan2(g[2] - y, x - g[1] + thlD(g[0])) / D2R, 24, 80), q = { ff: 10, fb: -7, drop: 5, lean: 4 + a * 0.06, tip: 10 + a * 0.16 }; P['thlC' + i] = castPose(archAim(8, -18, a, 1, Object.assign({ glow: 1 }, q))); P['thlK' + i] = Object.assign({}, P.thlClL, q, { wa: a }); }); }
    J.each(i => {
      const o = (T, k, e) => DuoFoe.act(S, i, T, k, e); J.carry(i, THL_T.out, T => thlFoeAt(S, i, T)); DuoFoe.face(S, i, THL_T.out, true); o(THL_T.out, 'free');
      if (i === 0) { o(THL_T.swing, 'strike', { lead: 0.62, n: 0 }); o(THL_T.smash, 'strike', { lead: 0.36, n: 1 }); o(THL_T.swing2 + 0.1, 'strike', { lead: 0.5, n: 0 }); o(THL_T.swing3, 'strike', { lead: 0.48, n: 1 }); } if (i === 1) o(THL_T.swing2, 'strike', { lead: 0.62, n: 1 });
      if (i === 0) for (const t of [THL_T.swing, THL_T.smash, THL_T.swing2 + 0.1, THL_T.swing3]) o(t + 0.14, 'free', { blend: 0.26 }); if (i === 1) o(THL_T.swing2 + 0.14, 'free', { blend: 0.26 });
      const hs = m.hits.filter(h => h.k === i); hs.forEach((h, j) => { o(h.t, 'hold'); const nx = hs[j + 1] ? hs[j + 1].t : 99; if (nx > h.t + 0.2) o(h.t + 0.13, 'hurt', { blend: 0.05 }); if (nx > h.t + 0.6) o(h.t + 0.52, 'free', { blend: 0.2 }); });
      o(THL_T.slow + 0.62 + i * 0.05, 'wind', { t: 0.45, n: i }); o(THL_T.shut, 'hold'); o(THL_T.shut + 0.16, 'hurt', { blend: 0.05 }); o(THL_T.bars, 'strike', { lead: 0.26, n: i, speed: 1.5 }); o(THL_T.bars + 0.02 + i * 0.05, 'hurt', { blend: 0.04 });
      o(THL_T.ridge - 0.8, 'wind', { t: 0.3, n: i, shake: 0 }); o(THL_T.row[0], 'hurt', { blend: 0.05, k: 1 });
      // where they lie when it's over, breathing; and then, one after another, they get up, and it takes them a while
      { const L = J.of(i), at0 = THL_T.far + 0.1, flat = L.w >= 0.7 && L.lie !== 0, r0 = flat ? L.lie : L.w < 0.7 ? 0 : i % 2 ? 6 : -5, dn = flat ? -Math.max(0, L.piv - 13) : -Math.min(20, L.tall * 0.27), up0 = THL_T.after + 0.86 + i * 0.17, len = 0.62; o(at0, 'free', { blend: 0.01 }); DuoFoe.face(S, i, at0, false);
        J.carry(i, at0, T => { const b = Math.sin(T * 5.2 + i * 1.7), k = clamp((T - up0) / len, 0, 1), e = k < 0.45 ? 0.42 * smooth(k / 0.45) : k < 0.6 ? 0.42 - 0.08 * Math.sin((k - 0.45) / 0.15 * Math.PI) : lerp(0.42, 1, smooth((k - 0.6) / 0.4)), z = T - up0 - len, sway = z > 0 ? 3 * Math.sin(z * 9) * Math.exp(-z * 3) : 0; return { x: L.x, y: L.y, up: dn * (1 - e) + (k < 1 ? 0.8 * b * (1 - e) : 0), roll: r0 * (1 - e) + sway, hurt: z > 0 ? 0.4 * Math.exp(-z * 2.4) : (0.8 + 0.2 * b) * (1 - 0.5 * e), air: false }; }); J.stand(i, up0 + len + 1.1, 0.05, true); }
    });
    // ---- Sophie: on her cloud, then on its back
    const x0 = H[0], y0 = H[1], a = [[0, x0, y0, 'cut', 0, false], [THL_T.pose - 0.02, x0 + 6, y0, 'cut', 0, false]], cl = (L, t0, t1, dx) => { for (let t = t0; t <= t1 + 1e-6; t += 1 / 30) { const c = thlNbAt(t), k = typeof dx === 'function' ? dx(t) : dx; L.push([t, c[0] + k, 270, t === t0 && t0 === THL_T.out ? 'cut' : 'lin', c[1], t > 11.55 && t < 12.84]); } };
    const st = (t, t0, d) => smooth(clamp((t - t0) / d, 0, 1)), sh = t => -4 + 16 * (st(t, THL_T.cloud - 0.3, 0.3) - st(t, THL_T.drop + 0.1, 0.4)) - 13 * (st(t, 12.95, 0.2) - st(t, THL_T.jump, 0.2)); cl(a, THL_T.out, THL_T.dive - 0.02, sh);
    // ---- Tess: on foot. Forwards, backwards, in the air, and never where they are
    const Y = 288, p = [[0, M[0], M[1], 'cut', 0, false], [THL_T.back, M[0] - 8, M[1] + 2, 'cut', 0, false], [THL_T.shots[0], x0 - 44, y0 - 1, 'out', 0, false], [THL_T.pose - 0.02, x0 - 32, y0, 'cut', 0, true],
      [THL_T.out, 366, Y, 'cut', 70, false], [4.6, 404, Y, 'fall', 0, false], [5.02, 432, Y, 'lin', 0, true], [5.28, 444, Y, 'rise', 54, true], [5.5, 430, Y, 'fall', 0, true], [5.61, 430, Y, 'arc4', 0, true], [5.73, 433, Y, 'arc5', 0, true], [5.85, 435, Y, 'arc5', 0, true], [5.97, 439, Y, 'arc4', 0, true], [6.0, 440, Y, 'lin', 0, false], [6.18, 450, Y, 'rise', 76, false], [6.35, 444, Y, 'fall', 0, true], [6.48, 432, Y, 'lin', 0, true], [6.52, 432, Y, 'lin', 0, false], [7.2, 448, Y, 'io', 0, false], [7.48, 446, Y, 'lin', 0, false], [THL_T.vault, 446, 283, 'arc16', 38, false], [THL_T.vault + 0.07, 446 - 30, 283, 'lin', 36, false]];
    { const c = thlNbAt(THL_T.cloud); p.push([THL_T.cloud, c[0] - 26, 270, 'arc50', c[1], true]); cl(p, THL_T.cloud + 0.033, THL_T.drop - 0.05, -26); for (const k of p) if (k[0] > THL_T.cloud - 0.01) k[5] = true; }
    // off the front of it: down on her knees, up, over and down in front of it
    { const c = thlNbAt(THL_T.drop), x = c[0] - 26, h = c[1] + Y - 270; p.push([THL_T.drop - 0.03, x, Y, 'cut', h, true], [THL_T.drop + 0.03, x, Y, 'lin', h - 4, false], [THL_T.drop + 0.12, x - 3, Y, 'rise', h + 15, false], [THL_T.land, 446, Y, 'fall', 0, false]); } p.push([THL_T.land + 0.2, 438, Y, 'lin', 0, false], [9.8, 428, Y, 'io', 0, false], [10.4, 452, Y, 'io', 0, false], [10.8, 474, Y, 'io', 0, false], [10.82, 474, Y, 'lin', 0, true], [10.95, 477, Y, 'arc5', 0, true], [11.06, 480, Y, 'arc4', 0, true]);
    const RX = THL_LAST - THL_DS; p.push([THL_T.rock, THL_LAST - thlD(THL_T.rock) + 8, 290, 'arc27', 36, true]); for (let t = THL_T.rock + 0.04; t < THL_T.stop; t += 0.04) p.push([t, THL_LAST - thlD(t) + 8 - 14 * (t - THL_T.rock) / (THL_T.stop - THL_T.rock), 290, 'lin', 36, true]); p.push([THL_T.stop, RX - 6, 290, 'lin', 36, true], [12.76, RX - 6, 290, 'lin', 36, true], [12.8, RX - 6, 290, 'lin', 36, false], [12.9, RX - 2, 290, 'lin', 33, false]);
    { const c = thlNbAt(13.16); p.push([13.16, c[0] + 15, 270, 'arc22', c[1], false]); cl(p, 13.2, THL_T.jump - 0.02, 15); }
    // ---- both of them on its back
    const ride = (L, w, t0, t1) => { const C = [...CUTS, THL_T.down]; for (let t = t0; t < t1 - 0.004; t += 1 / 30) { if (C.some(c => Math.abs(c - t) < 0.022)) continue; const g = RIDE(t, w); L.push([t, g[0], g[1], 'lin', g[2], flipAt(t)]); } for (const c of C) if (c > t0 && c < t1) for (const [t, e] of [[c - 0.002, 'lin'], [c, 'cut']]) { const g = RIDE(t, w); L.push([t, g[0], g[1], e, g[2], flipAt(t)]); } L.sort((u, v) => u[0] - v[0]); };
    const off = (L, t, dx) => { const c = thlNbAt(t); L.push([t, c[0] + dx, RY, 'cut', c[1] + RY - 270, false]); }; off(p, THL_T.jump, 15); off(a, THL_T.dive, sh(THL_T.dive));
    { const g = RIDE(THL_T.on, 0); p.push([THL_T.on, g[0], g[1], 'arc38', g[2], false]); ride(p, 0, THL_T.on + 0.03, THL_T.far); const h = RIDE(THL_T.both, 1); a.push([THL_T.both, h[0], h[1], 'arc34', h[2], false]); ride(a, 1, THL_T.both + 0.03, THL_T.far); }
    // ---- and off it, on the ridge again
    a.push([THL_T.after, 296, 288, 'cut', 34, true], [THL_T.after + 0.18, 300, 288, 'fall', 0, true], [THL_T.gone + 0.5, 300, 288, 'lin', 0, false]); p.push([THL_T.after, 336, 284, 'cut', 60, true], [THL_T.after + 0.26, 342, 284, 'fall', 0, true], [THL_T.gone + 0.36, 342, 284, 'lin', 0, true]);
    return { actor: a, partner: p };
  };
  const inSet = T => T >= THL_T.line && T < THL_T.after, runs = (t0, t1, sp = 3.1) => { const L = []; for (let t = t0, i = 0; t < t1; t += 1 / (8 * sp), i++) L.push([t, 'thlR' + (i % 8), 1 / (8 * sp) - 0.004, 'lin']); return L; };
  // where the sound of its feet comes
  const feet = (t0, t1) => thlHoofT(t0, t1).map(e => [e[0], 'hoof']);
// Only about 39 pictures fit into the time the keys take, so the ones for the second half are painted one at a time later on, while the arrows are going up
// and in the first steps of the run, when there's little else to draw
const thlSet = (k, a, b) => () => { for (let i = a; i < b; i++) thlMini(k, i); };
const THL_LATER = [thlSet('mid', 0, 6), thlSet('small', 0, 6), thlSet('front2', 0, 6), thlSet('front3', 0, 5), thlSet('rest', 0, 3), () => { for (let i = 0; i < 3; i++) for (const k of ['rest2', 'rest3']) thlMini(k, i); }, thlSet('set1', 0, 2), thlSet('set1', 2, 4), () => { for (let i = 0; i < 3; i++) for (const k of ['set2', 'set3']) thlMini(k, i); }, thlSet('run1', 0, 3), thlSet('run1', 3, 5), thlSet('run2', 0, 3), thlSet('run2', 3, 5), ...[0.25, 0.5, 0.75, 1].map(k => () => thlTowerM().to(k)), ...[0.25, 0.5, 0.75, 1].map(k => () => thlTower(k)), thlSet('up1', 0, 6), thlSet('up2', 0, 6), thlSet('up3', 0, 5), () => thlTwi(), ...[0.35, 0.7, 1].map(k => () => thlDeep(k)), () => thlBrow(), ...[0, 1, 2, 3].map(i => thlSet('near', i, i + 1)), thlSet('dive1', 0, 4), thlSet('dive1', 4, 8), thlSet('dive2', 0, 6), thlSet('dive3', 0, 6), thlSet('dive4', 0, 5), thlSet('home1', 0, 5), thlSet('home2', 0, 5), ...[0.5, 1].map(k => () => thlSlopeM().to(k)), ...[0, 1, 2].map(i => () => thlSlope(i)), ...[0.35, 0.7, 1].map(k => () => thlPlain(k)), ...[1, 2, 3, 4].map(i => () => thlGlare(i)), ...[0.25, 0.5, 0.75, 1].map(k => () => thlBrand(k)), ...[0.5, 1].map(k => () => thlHoleM(k)), () => thlHole(), () => thlGap()];
  Duo.move('thunderline', {
    noCut: true, dashAt: null,
    lead: [[0.14, 'gather', 0.12], [1.3, 'ready', 0.01]], tail: [[0.4, 'vic', 0.2], [1.0, 'settle', 0.2], [1.3, 'idle', 0.25]], end: 0.9,
    blows: [
      ...THL_T.h.map((t, i) => tess(t, { hop: HOP[i % 3], wt: 5, str: 0.25, mag: 0.0833 })), blow(THL_T.shut, { all: true, wt: 6, mag: 0.4 }), tess(THL_T.row[0], { all: true, wt: 8, str: 0.35, mag: 0.2 }), blow(THL_T.row[1], { all: true, wt: 6, mag: 0.3 }), tess(THL_T.row[2], { all: true, wt: 7, str: 0.3, mag: 0.2 }), blow(THL_T.row[3], { all: true, wt: 7, mag: 0.4 }),
      blow(THL_T.big, { all: true, wt: 12, mag: 0.6 }), tess(THL_T.big + 0.04, { all: true, wt: 6, str: 0.35, mag: 0.25 }), tess(THL_T.boom, { all: true, wt: 18, str: 1.0, mag: 0.85, reap: 1, pushAll: 0.7 }),
    ],
    pair: Object.assign({}, P0, {
      finish: THL_T.finish, path: null, fx: null, land: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null,
      lines: [[1.9, 'archer', 'Hit me with it.', 0.6], [THL_T.pose + 0.02, 'mage', "Don't let go.", 0.6]],
      title: [THL_T.pose + 0.06, [['THUNDER', 'mage'], ['LINE', 'archer']], 0.62],
      keys: [[0, 'idle', 0.01]],
      slow: [[5.2, 0.14, 0.6], [THL_T.smash - 0.03, 0.18, 0.5], [THL_T.h[0] - 0.06, 0.4, 0.55], [THL_T.fork + 0.02, 0.34, 0.6], [THL_T.shut - 0.1, 0.1, 0.45], [THL_T.caught - 0.06, 0.12, 0.4], [THL_T.loose - 0.44, 0.38, 0.55], [THL_T.big - 0.2, 0.17, 0.35]],
      shots: [
        [1.2, A => [A.home.actor[0] - 12, 238], 1.75, 0, 0.06], [THL_T.line, () => [320, 184], 1.02, 0, 0.05], [THL_T.pose, A => [A.home.actor[0] - 13, 224], 1.7, 0, 0.08],
        [THL_T.out, () => [372, 206], 1.6, 0, 0.0], [4.5, () => [414, 218], 1.74, 0.3, 0.02], [4.92, () => [386, 212], 1.62, 0.22, 0.02], [5.1, () => [398, 209], 1.68, 0.14, 0.03], [5.44, () => [376, 212], 1.6, 0.22, 0.0], [5.92, () => [410, 210], 1.68, 0.2, -0.03], [THL_T.smash + 0.02, () => [410, 214], 1.7, 0.12, 0.03], [THL_T.slap - 0.1, () => [346, 200], 1.5, 0.12, 0.02], [THL_T.h[0] - 0.09, () => [190, 216], 1.62, 0.1, -0.03], [THL_T.h[2] - 0.12, () => [318, 216], 1.62, 0.14, 0.03], [7.12, () => [362, 219], 1.56, 0.26, 0.02], [THL_T.vault - 0.12, () => [424, 220], 1.95, 0.18, -0.03], [THL_T.vault + 0.18, () => [440, 198], 1.8, 0.16, 0.02], [THL_T.cloud + 0.04, () => [446, 208], 1.95, 0.16, 0.0], [8.3, () => [388, 212], 1.56, 0.24, 0.03], [THL_T.drop - 0.02, () => [340, 190], 1.2, 0.16, 0.02], [THL_T.h[3] - 0.03, () => [262, 200], 1.24, 0.12, -0.02], [THL_T.h[5] - 0.1, () => [330, 210], 1.5, 0.16, 0.02], [9.44, () => [366, 221], 1.6, 0.26, 0.03],
        [THL_T.crest - 0.02, () => [306, 188], 1.08, 0.16, 0.03], [10.04, () => [292, 196], 1.28, 0.24, -0.03], [10.54, () => [366, 208], 1.52, 0.26, 0.03], [11.06, () => [404, 216], 1.74, 0.2, 0.02], [11.56, () => [380, 206], 1.42, 0.3, 0.0], [THL_T.shut - 0.2, () => [306, 186], 1.09, 0.16, 0.02], [THL_T.bars - 0.16, () => [300, 196], 1.2, 0.14, -0.02], [THL_T.spill - 0.02, () => [414, 200], 1.32, 0.16, 0.03], [THL_T.leave + 0.1, () => [430, 200], 1.2, 0.24, 0.02], [THL_T.legs + 0.24, () => [410, 206], 1.3, 0.4, 0.0], [THL_T.legs + 0.8, () => [340, 204], 1.32, 0.6, 0.04], [THL_T.storm - 0.06, () => [312, 196], 1.2, 0.4, 0.03], [THL_T.horn - 0.02, () => [366, 178], 1.14, 0.3, 0.02], [THL_T.jump - 0.04, () => [376, 172], 1.16, 0.2, 0.02], [THL_T.both - 0.06, () => [326, 178], 1.1, 0.24, 0.02], [THL_T.up[1], () => [324, 184], 1.03, 0.4, 0.02],
        [THL_T.wide, () => [326, 214], 1.36, 0, 0.02], [THL_T.wide + 0.24, () => [322, 190], 1.05, 0.7, 0.02], [THL_T.climb, () => [330, 178], 1.22, 0, 0.0], [THL_T.climb + 0.02, () => [326, 180], 1.0, 1.0, 0.0], [THL_T.quiet, () => [414, 194], 1.2, 0, 0.0], [THL_T.quiet + 0.24, () => [326, 184], 1.02, 0.66, 0.02], [THL_T.go - 0.24, () => [374, 200], 1.16, 0.2, 0.03], [THL_T.go + 0.02, () => [340, 196], 1.06, 0.16, 0],
        [THL_T.wall, () => [326, 180], 1.0, 0, 0.0], [THL_T.wall + 0.04, () => [312, 184], 1.05, 0.66, 0.02], [THL_T.near, () => [372, 196], 1.36, 0, 0], [THL_T.near + 0.04, () => [336, 194], 1.24, 0.56, 0.02], [THL_T.loose, () => [312, 190], 1.08, 0.08, 0], [THL_T.ridge, () => [290, 192], 1.12, 0, 0.02], [THL_T.row[1] - 0.04, () => [306, 190], 1.08, 0.14, 0], [THL_T.row[2] - 0.05, () => [268, 218], 1.36, 0.1, 0], [THL_T.row[3] - 0.06, () => [302, 194], 1.1, 0.12, 0], [THL_T.big - 0.2, () => [300, 184], 1.16, 0.12, 0.06],
        [THL_T.far, () => [320, 180], 1.14, 0, 0], [THL_T.far + 0.06, () => [320, 180], 1.0, 1.4, 0], [THL_T.drain + 0.1, () => [320, 228], 1.42, 1.0, 0.05], [THL_T.after, () => [330, 224], 1.5, 0, 0.02], [THL_T.after + 0.6, () => [306, 226], 1.62, 0.6, 0.03], [THL_T.gone + 0.06, () => [318, 184], 1.12, 0.7, 0],
      ],
      kit: {
        setup, // (about 39 of these fit into the time the keys take. The rest would all fall on the first frame of the scene)
        prep: [() => Duo.mkNoise(), ...[0.5, 1].map(k => () => thlBankM(k)), ...[0.5, 1].map(k => () => thlBank(false, k)), () => thlBank(true), () => thlRidge0(), () => thlRidge(), () => thlTurf(), ...[0.5, 1].map(k => () => thlDuskM(k)), ...[0.5, 1].map(k => () => thlDusk(false, k)), () => thlDusk(true), () => { thlFells(); }, () => { thlVale(); }, () => { thlSpurs(); thlNear(); }, () => { for (let i = 0; i < 6; i++) thlRock(i); }, () => { thlTopsM(); thlTops(false); thlTops(true); },
          () => thlLegsWarm(0.1), () => thlLegsWarm(0.6), ...['side', 'front', 'charge'].flatMap(k => [0, 1].map(h => () => { for (let i = h * 4; i < h * 4 + 4; i++) thlMini(k, i); })), () => { for (let i = 0; i < 4; i++) thlMini('bone', i); }, () => { for (let i = 0; i < 3; i++) thlMini('bone2', i); }, () => { for (let i = 0; i < 3; i++) thlSpray(i); }, () => thlRoof(false), () => thlRoof(true)],
        poses: {
          actor: [[0, 'ready', 0.01], [THL_T.shots[2], 'gather', 0.12], [THL_T.pose - 0.1, 'wishCall', 0.05], [THL_T.out, 'thlKn2', 0.01], [5.0, 'thlKn', 0.2], [THL_T.swing - 0.1, 'thlKn2', 0.1], [5.7, 'thlKn', 0.2], [THL_T.slap - 0.2, 'thlHaul', 0.14], [THL_T.slap, 'thlSlap', 0.05, 'in'], [THL_T.h[2] + 0.1, 'thlKn2', 0.16], [7.4, 'thlKn', 0.2], [THL_T.cloud, 'thlKn2', 0.06], [THL_T.fork - 0.3, 'thlHaul', 0.14], [THL_T.fork, 'thlOpen', 0.05, 'in'], [THL_T.h[5] + 0.14, 'thlKn', 0.2], [THL_T.crest - 0.24, 'thlHaul', 0.14], [THL_T.crest, 'thlSlap', 0.05, 'in'], [THL_T.crest + 0.4, 'thlKn2', 0.2], [11.2, 'thlKn', 0.2], [THL_T.shut - 0.5, 'thlOpen', 0.3], [THL_T.shut - 0.06, 'thlClap', 0.05, 'in'], [THL_T.spill, 'thlKn', 0.16], [THL_T.legs, 'thlKn2', 0.16], [THL_T.bones - 0.02, 'thlHaul', 0.16], [THL_T.bones + 0.3, 'thlOpen', 0.14], [THL_T.bones + 0.56, 'thlKn', 0.16], [THL_T.storm - 0.26, 'thlHaul', 0.2], [THL_T.storm + 0.06, 'thlClap', 0.08, 'in'], [THL_T.storm + 0.34, 'thlKn2', 0.18], [THL_T.wound - 0.42, 'thlOpen', 0.22], [THL_T.wound - 0.1, 'thlKn', 0.16], [THL_T.caught - 0.2, 'thlHaul', 0.12], [THL_T.caught, 'thlOpen', 0.05, 'in'], [THL_T.jump + 0.1, 'rtCrouch', 0.1], [THL_T.dive + 0.03, 'rtReach', 0.06], [THL_T.both, 'rtCrouch', 0.06], [THL_T.both + 0.24, 'gather', 0.16], [THL_T.up[0], 'thlOpen', 0.12], [THL_T.up[2], 'gather', 0.14], [THL_T.wide, 'braced', 0.01], [THL_T.wide + 0.4, 'thlOpen', 0.24],
            [THL_T.quiet, 'rtCrouch', 0.01], [THL_T.quiet + 0.3, 'hold', 0.3], [THL_T.go - 0.24, 'braced', 0.14], [THL_T.go + 0.03, 'rtCrouch', 0.06], [THL_T.wall, 'rtCrouch', 0.01], [THL_T.near, 'braced', 0.01], [THL_T.near + 0.04, 'stormUp', 0.24], [THL_T.loose, 'stormDown', 0.04, 'in'], [THL_T.ridge, 'braced', 0.01], [THL_T.after, 'rtCrouch', 0.01], [THL_T.after + 0.4, 'settle', 0.2], [THL_T.shake + 0.1, 'hold', 0.2], [THL_T.gone + 0.3, 'rsShut', 0.2], [THL_T.gone + 0.7, 'vic', 0.2]],
          partner: [[0, 'ready', 0.01], [THL_T.back + 0.2, 'drawUp', 0.08], ...THL_T.shots.flatMap(t => [[t - 0.055, 'fullUp', 0.05], [t, 'looseUp', 0.02]]), [THL_T.pose - 0.1, 'nhB2B', 0.02], [THL_T.out, 'thlJs', 0.02], [4.44, 'thlJt', 0.08], [4.56, 'thlJl', 0.05], ...runs(4.66, 4.98), [5.0, 'hdCrouch', 0.03], [5.05, 'thlJs', 0.04], [5.18, 'drawLo', 0.08], [5.28, 'thlDn', 0.06], [5.32, 'thlDnL', 0.02, 'in'], [5.5, 'thlJl', 0.05], [5.57, 'fullLo', 0.05], [5.6, 'looseLo', 0.02, 'in'], [5.68, 'thlBk', 0.06], [5.79, 'drawLo', 0.06], [5.86, 'fullLo', 0.05], [5.88, 'looseLo', 0.02, 'in'], [5.98, 'hdCrouch', 0.05], [6.03, 'thlJs', 0.03], [6.11, 'thlFd', 0.06], [6.14, 'thlFl', 0.02, 'in'], [6.24, 'thlJt', 0.06], [6.33, 'fsSlide', 0.04], [6.38, 'fsSlideL', 0.02, 'in'], [6.52, 'hdRise', 0.08], ...runs(6.6, 7.42),
            [7.5, 'hdCrouch', 0.06], [THL_T.vault, 'thlJl', 0.05], [THL_T.vault + 0.06, 'hdCrouch', 0.04], [THL_T.vault + 0.12, 'thlJs', 0.04], [THL_T.vault + 0.22, 'thlJt', 0.07], [THL_T.cloud, 'thlJl', 0.05], ...THL_T.b.flatMap((t, i) => [[t - 0.045, 'thlC' + i, 0.035, 'out'], [t, 'thlK' + i, 0.02, 'in']]), [THL_T.drop - 0.03, 'hdCrouch', 0.06], [THL_T.drop + 0.05, 'thlJs', 0.04], [THL_T.drop + 0.16, 'thlJt', 0.06], [THL_T.land - 0.06, 'thlJo', 0.07], [THL_T.land, 'thlJl', 0.03], ...runs(9.2, 10.78, 3.5), [10.83, 'fullLo', 0.04], [10.86, 'looseLo', 0.02, 'in'], [10.97, 'fullLo', 0.05], [11.0, 'looseLo', 0.02, 'in'], [11.11, 'fullLo', 0.05], [11.14, 'looseLo', 0.02, 'in'], [11.21, 'thlJt', 0.06], [THL_T.rock, 'thlJl', 0.04], [11.43, 'thlSk', 0.04], ...THL_T.c.slice(3).flatMap(t => [[t - 0.03, 'thlSk', 0.05], [t, 'thlSkL', 0.02, 'in']]), [12.1, 'hdAbsorb', 0.1], [THL_T.shut + 0.2, 'hdRise', 0.2], [THL_T.spill, 'raShade', 0.1], [12.88, 'hdCrouch', 0.06], [12.94, 'thlJs', 0.04], [13.06, 'thlJo', 0.06], [13.16, 'thlJl', 0.04], [THL_T.legs + 0.16, 'hdRise', 0.16], [THL_T.bones + 0.12, 'braced', 0.14], [THL_T.bones + 0.5, 'raShade', 0.2], [THL_T.storm - 0.1, 'hdCrouch', 0.12], [THL_T.storm + 0.28, 'hdAbsorb', 0.2], [THL_T.wound - 0.44, 'hdRise', 0.2], [THL_T.wound - 0.1, 'raShade', 0.18], [THL_T.caught - 0.06, 'hdAbsorb', 0.08, 'in'],
            [THL_T.jump - 0.1, 'hdCrouch', 0.07], [THL_T.jump, 'thlJs', 0.03], [THL_T.jump + 0.09, 'thlJt', 0.05], [THL_T.on - 0.05, 'thlJo', 0.05], [THL_T.on, 'thlJl', 0.03], [THL_T.on + 0.12, 'nhReach', 0.1], [THL_T.both, 'tsHaul', 0.08], [THL_T.both + 0.24, 'hdAbsorb', 0.14], [THL_T.up[1], 'braced', 0.16], [THL_T.wide, 'hdAbsorb', 0.01], [THL_T.wide + 0.5, 'braced', 0.2], [THL_T.quiet, 'hdAbsorb', 0.01], [THL_T.quiet + 0.4, 'bsListen', 0.3], [THL_T.go - 0.2, 'hdAbsorb', 0.12], [THL_T.wall, 'braced', 0.01], [THL_T.near, 'nock', 0.01], [THL_T.near + 0.06, 'drawLo', 0.1], [THL_T.near + 0.3, 'fullLo', 0.2], [THL_T.loose, 'looseLo', 0.02, 'in'], [THL_T.loose + 0.14, 'looseLoF', 0.1], [THL_T.ridge, 'hdAbsorb', 0.01],
            [THL_T.after, 'thlJo', 0.01], [THL_T.after + 0.24, 'thlJl', 0.05], [THL_T.after + 0.6, 'hdRise', 0.2], [THL_T.shake, 'settle', 0.2], [THL_T.gone + 0.3, 'raShade', 0.22]],
        },
        turns: { actor: [[11.5, 11.7, -8, 0, 20], [THL_T.dive + 0.02, THL_T.dive + 0.16, 0, -20, 22, 'io'], [THL_T.dive + 0.16, THL_T.both - 0.02, -20, 0, 22, 'io'], [THL_T.down + 0.1, THL_T.wall, 0, 20, 4]], partner: [[5.02, 5.28, 0, -20, 26, 'io'], [5.28, 5.48, -20, 0, 26, 'io'], [5.98, 6.33, 0, 360, 26], [THL_T.vault + 0.14, THL_T.cloud - 0.03, 0, 360, 26, 'io'], [THL_T.drop + 0.08, THL_T.land - 0.05, 0, 360, 26, 'io'], [11.12, THL_T.rock - 0.02, 0, -360, 26, 'io'], [THL_T.jump + 0.04, THL_T.on - 0.03, 0, -360, 26, 'io'], [THL_T.down + 0.1, THL_T.wall, 0, 20, 4]] },
        sets: [[THL_T.line, THL_T.after]],
        sil: [[THL_T.pose, THL_T.out, 'actor', '#04060e', '#c4e2ff', 1], [THL_T.pose, THL_T.out, 'partner', '#04060e', '#ffe48c', -1]],
        lit: (T, x) => { const S = Duo.live(), L = thlLight(T); if (L && S && T < THL_T.quiet) { const o = Duo.at(S, 'partner', T); if (o && Math.abs(o.x - x) < 3) return { shade: 0, rimL: 1, rimR: 1 }; } return L; },
        hides: (w, T) => { if (T >= THL_T.line && T < THL_T.pose || T >= THL_T.far && T < THL_T.after) return true; const foe = typeof w === 'number'; if (foe) return T >= THL_T.pose && T < THL_T.out || T >= THL_T.leave && T < THL_T.ridge; return T >= THL_T.climb && T < THL_T.quiet || T >= THL_T.ridge && T < THL_T.big - 0.42; },
        stops: [[THL_T.smash, 0.06], [THL_T.h[0], 0.05], [THL_T.h[2], 0.05], [THL_T.h[4], 0.06], [THL_T.h[6], 0.05], [THL_T.h[8], 0.05], [THL_T.shut, 0.1], [THL_T.bars, 0.05], [THL_T.caught, 0.08], [THL_T.row[0], 0.09], [THL_T.row[2], 0.05], [THL_T.big, 0.14], [THL_T.swell, 0.1]],
        ink: [[THL_T.ink, { tones: ['#fff2b0', '#0a0a1a', '#ffcf3a'], n: -1, at: () => [214, 190], art: (q, k, S, ac, fg, bg) => {
          for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + 0.2 * k + hash2(i, k, 6) * 0.2, r = 470; Duo.brush(q, 214 + Math.cos(a) * r, 190 + Math.sin(a) * r * 0.8, 214 + Math.cos(a) * (90 + 50 * hash2(i, k, 7)), 190 + Math.sin(a) * (80 + 40 * hash2(i, k, 8)), 6 + 15 * hash2(i, k, 9), ac, i + k * 20); } for (let i = 0; i < 3; i++) Duo.brush(q, 660, 316 + i * 7, 20 + 90 * i, 318 + i * 9, 7 + 3 * i, fg, 50 + i + k * 7);
          const st = thlState(THL_T.ink), o = { sc: st.sc, yaw: st.yaw, t: THL_T.ink, wind: 1 }; q.save(); q.translate(Math.round(st.x), Math.round(st.y)); q.scale(-1, 1); thlPut(q, thlStag(st.P, Object.assign({ ink: Duo.hex(bg) }, o, { sc: st.sc * 1.02 })), 0, 2); thlPut(q, thlStag(st.P, Object.assign({ ink: Duo.hex(fg), hornInk: Duo.hex(k === 1 ? ac : fg) }, o)), 0, 0); if (k === 1) thlPut(q, thlSkel(st.P, Object.assign({ ink: Duo.hex(bg) }, o)), 0, 0); q.restore();
        } }]],
        shakes: [[THL_T.out + 0.2, 3, 0.2], [THL_T.swing, 4, 0.2], [THL_T.smash, 9, 0.28], [THL_T.slap, 4, 0.2], ...THL_T.h.map((t, i) => [t, 4 + (i % 3 === 2 ? 1 : 0), 0.18, i % 2 ? 1 : -1]), [THL_T.crest, 7, 1.2], [THL_T.shut, 9, 0.4], [THL_T.bars, 5, 0.25], [THL_T.legs, 3, 0.3], [THL_T.caught, 9, 0.5], [THL_T.on, 2, 0.15], ...THL_T.up.map(t => [t, 5, 0.25]), [THL_T.wide, 3, 1.2], [THL_T.climb, 2, 0.9], [THL_T.go, 7, 0.6], [THL_T.wall, 4, 0.7], [THL_T.near, 3, 0.7], [THL_T.loose, 10, 0.3], ...THL_T.row.map((t, i) => [t, 9 + 2 * i, 0.32, i % 2 ? 1 : -1]), [THL_T.big, 16, 0.4], [THL_T.boom, 15, 0.7], [THL_T.swell, 16, 1.0]],
        punch: [[THL_T.smash, 0.08, 0.2], [THL_T.h[0], 0.05, 0.16], [THL_T.h[2], 0.06, 0.2], [THL_T.h[4], 0.08, 0.2], [THL_T.crest, 0.06, 0.3], [THL_T.shut, 0.14, 0.3], [THL_T.caught, 0.12, 0.3], ...THL_T.up.map(t => [t, 0.04, 0.15]), [THL_T.loose, 0.12, 0.2], ...THL_T.row.map(t => [t, 0.07, 0.16]), [THL_T.swell, 0.08, 0.4]],
        glow: (T, S) => { const L = []; if (T > THL_T.bones && T < THL_T.ridge && !(T >= THL_T.climb && T < THL_T.quiet)) { const st = thlState(T); L.push([st.x + (st.flip ? -50 : 50), st.y - 120, 170, [255, 214, 120], 0.05]); } return L; },
        snd: [[THL_T.back + 0.2, 'gust'], ...THL_T.shots.map(t => [t, 'twang']), ...THL_T.rods.map(t => [t, 'dcThunk']), [THL_T.walk, 'csBolt'], [THL_T.walk + 0.12, 'zap'], [THL_T.walk + 0.22, 'rvZap'], [THL_T.pose, 'huThunder'],
          // the run
          [THL_T.out, 'gust'], [THL_AWAY[1][0], 'huThunder'], [THL_AWAY[3][0], 'rvThunder'], [THL_AWAY[5][0], 'huThunder'], ...[...runs(4.66, 5.0), ...runs(6.6, 7.42), ...runs(9.2, 10.78, 3.5)].filter((e, i) => i % 4 === 0).map(e => [e[0], 'step']), [THL_T.swing - 0.1, 'whoosh'], [THL_T.swing, 'gPound'], ...[...THL_T.a, ...THL_T.b, ...THL_T.c].flatMap(t => [[t, 'twang'], [t + THL_FLY, 'dcThunk']]), [6.04, 'whoosh'], [THL_T.smash - 0.2, 'gWhoosh'], [THL_T.smash, 'gPound'], [THL_T.smash + 0.03, 'gRumble'], [THL_T.slap - 0.3, 'charge'], [THL_T.slap, 'csBolt'], ...THL_T.h.map((t, i) => [t, ['csBolt', 'zap', 'rvZap'][i % 3]]), [THL_T.swing2, 'whoosh'], [THL_T.vault, 'step'], [THL_T.vault + 0.16, 'gWhoosh'], [THL_T.swing3, 'gPound'], [THL_T.fork - 0.06, 'huThunder'], [THL_T.land, 'step'], [THL_T.crest, 'gRumble'], [THL_T.crest + 0.02, 'ultBoom'], [THL_T.crest + 0.5, 'gRumble'], [THL_T.crest + 0.9, 'rvThunder'], [THL_T.rock - 0.1, 'whoosh'], [THL_T.rock + 0.06, 'gust'], [THL_T.shut - 0.5, 'charge'], [THL_T.shut, 'huThunder'], [THL_T.shut + 0.06, 'dcThunk'], [THL_T.bars, 'gPound'], [THL_T.bars + 0.02, 'zap'], [THL_T.spill, 'rvZap'], [13.0, 'whoosh'],
          // it gets up
          [THL_T.legs, 'csBolt'], ...feet(THL_T.legs + 0.1, THL_T.wide), [THL_T.bones, 'zap'], [THL_T.bones + 0.4, 'rvZap'], [THL_T.bones + 0.8, 'zap'], [THL_T.storm - 0.1, 'gWind'], [THL_T.storm + 0.4, 'gWhoosh'], [THL_T.horn, 'charge'], [THL_T.caught, 'huThunder'], [THL_T.caught + 0.02, 'csBolt'], [THL_T.jump, 'whoosh'], [THL_T.on, 'step'], [THL_T.dive, 'gust'], [THL_T.both, 'step'],
          // and the others
          ...THL_T.up.flatMap((t, i) => [[t, i % 2 ? 'rvThunder' : 'huThunder'], [t + 0.03, 'zap']]), [THL_T.wide, 'ultBoom'], ...[0.2, 0.4, 0.56, 0.72, 0.86].map(d => [THL_T.wide + d, 'huThunder']), [THL_T.wide + 0.1, 'gRumble'], [THL_T.wide + 0.7, 'gRumble'], ...feet(THL_T.wide, THL_T.quiet - 0.3), [THL_T.climb, 'gRumble'], [THL_T.climb + 0.1, 'gust'], [THL_T.climb + 0.6, 'rvThunder'],
          [THL_T.quiet + 0.06, 'sbHiss'], [THL_T.low + 0.4, 'sbHiss'],
          [THL_T.go, 'huThunder'], [THL_T.go + 0.04, 'gWhoosh'], [THL_T.down + 0.2, 'gRumble'], ...feet(THL_T.wall, THL_T.far), [THL_T.wall, 'gWind'], [THL_T.wall + 0.5, 'gRumble'], [THL_T.near - 0.1, 'charge'], [THL_T.loose, 'twang'], [THL_T.loose + 0.01, 'csBolt'], [THL_T.ridge, 'gRumble'], ...THL_T.row.flatMap((t, i) => [[t, i % 2 ? 'gPound' : 'huThunder'], [t + 0.03, 'rvZap']]), [THL_T.big - 0.3, 'gWhoosh'], [THL_T.big, 'ultBoom'],
          [THL_T.boom, 'huThunder'], [THL_T.boom + 0.05, 'gRumble'], [THL_T.boom + 0.3, 'rvThunder'], [THL_T.swell, 'ultBoom'], [THL_T.swell + 0.02, 'huThunder'], [THL_T.swell + 0.7, 'sbHiss'], [THL_T.swell + 1.3, 'sbHiss'], [THL_T.swell + 1.9, 'gWind'], [THL_T.drain, 'gWhoosh'], [THL_T.drain + 0.3, 'pages'], [THL_T.last, 'zap'], [THL_T.last + 0.4, 'hoof'], [THL_T.last + 0.56, 'hoof'],
          [THL_T.after + 0.2, 'step'], ...thlWalkT().map(t => [t, 'hoof']), [THL_T.shake, 'gust'], [THL_T.gone, 'zap'], [THL_T.gone + 0.06, 'pages']],
        back(q, T, S) {
          if (T >= THL_T.line && T < THL_T.pose) { thlSmall(S, T); return thlLine(q, T); } if (T >= THL_T.pose && T < THL_T.out) return thlSplash(q, T, S);
          if (T >= THL_T.out && T < THL_T.wide) { thlRidgeRun(q, T, S); if (T > THL_T.legs) thlStepLight(q, T); return; }
          if (T >= THL_T.wide && T < THL_T.climb) { thlFront(q, T); return; } if (T >= THL_T.climb && T < THL_T.quiet) return thlClimb(q, T, S); if (T >= THL_T.quiet && T < THL_T.wall) return thlQuiet(q, T, S); if (T >= THL_T.wall && T < THL_T.ridge) return thlWall(q, T, S);
          if (T >= THL_T.ridge && T < THL_T.far) { thlRidgeRun(q, T, S); return thlRoll(q, T); } if (T >= THL_T.far && T < THL_T.after) return thlFar(q, T, S);
          if (T >= THL_T.after) {          // the cloud over the ridge, open
            q.drawImage(thlRoof(false), -8, -8); const of = t => clamp(0.52 + (t - THL_T.after) * 0.2 + 0.3 * smooth(clamp((t - THL_T.gone - 0.2) / 0.6, 0, 1)), 0, 1.25), To = Math.min(T, THL_T.gone + 0.9), k = of(To), C = Duo.ramp(THL_CL); Duo.cel(q, 'thlOp', To, 12, 0, 20, AW, 220, null, { paint: (g, t) => { const K = thlGap(), kt = of(t); for (let i = 0; i < K.D.length; i++) { const e = kt - K.O[i]; K.D[i] = e < -0.16 ? 0 : e >= 0 ? K.S[i] : e < -0.1 && K.N[i] < 0.5 ? 0 : C[clamp(Math.floor(6.4 + e * 34 + (K.N[i] - 0.5) * 3), 3, 6)]; } K.g.putImageData(K.I, 0, 0); g.drawImage(K.c, 0, 20); } });
            for (let i = 0; i < 150; i++) { const x = 640 * hash2(i, 1, 91), y = 24 + 190 * hash2(i, 2, 91), u = (x - 330) / 250, v = (y - 120) / 110; if (Math.sqrt(u * u + v * v) + 0.12 > k || y > srCrest(x) - 4) continue; const b = hash2(i, 3, 91); Duo.rect(q, x, y, 1, 1, b > 0.7 ? '#ffffff' : '#8ea6d8'); if (b > 0.93) { Duo.rect(q, x - 1, y, 3, 1, '#c4dcff'); Duo.rect(q, x, y - 1, 1, 3, '#c4dcff'); } } thlHome(q, T); }
        },
        floor(q, T, S) { if (T >= THL_T.after) { thlScar(q, T); if (T < THL_T.gone + THL_GO) { const st = thlState(T), k = 1 - smooth(clamp((T - THL_T.gone) / THL_GO, 0, 1)); if (k > 0.05) Duo.pool(q, st.x, st.y + 2, 70 * k, ['#14204c', '#2c4cae', '#5a86d0', '#a08c60'], 0.6 * k, 0.2); thlUnder(q, st.x + 14 * (1 - k), st.y + 1, 34 * k, 0); } } },
        mid: [
          { y: () => -9e4, draw(q, T, S) { if (T >= THL_T.line && T < THL_T.after) thlNoFlag(S);
            // (a picture's drawn in the order everyone stood in the one before: they're on their rows before we can see them, or an enemy's in front of the stag for one picture)
            if (T >= THL_T.after - 0.25 && T < THL_T.after) { S.J.each(i => { const v = S.mem.FV[i]; if (v) v.y = Math.round(S.J.at(i, THL_T.after).y); }); for (const w of ['actor', 'partner']) if (S.mem.V[w]) S.mem.V[w].y = Duo.at(S, w, THL_T.after).y; }
            if (T >= THL_T.after) S.J.each(i => { const o = S.J.at(i, T), v = S.mem.FV[i]; if (v && o.up < -0.5 && Math.abs(o.roll) < 30) v.clipY = o.y + 3; }); } },
          { y: () => 90, draw(q, T, S) { if (T >= THL_T.out && T < THL_T.leave || T >= THL_T.ridge && T < THL_T.far) S.J.each(i => { const o = S.J.at(i, T); thlUnder(q, o.x, o.y + 2, Math.min(70, 24 * S.J.of(i).w ** -0.5), o.up); }); if (T >= THL_T.out && T < THL_T.leave) { const o = Duo.at(S, 'partner', T); if (o.up < 70 && !(T > THL_T.vault - 0.08 && T < THL_T.vault + 0.2) && T < THL_T.rock - 0.05) thlUnder(q, o.x, 289, 17, o.up); } } },
          { y: () => 92, draw(q, T, S) { if (T >= THL_T.out && T < THL_T.leave + 0.9) { thlFurrow(q, T, false); thlCrest(q, T, 0); thlHeaved(q, T, S, false); thlRocksAt(q, T, 0); thlKicks(q, T, S); thlPegsAt(q, T, false); thlForks(q, T, S, 1); thlBars(q, T, false, S); const x = THL_LAST - thlD(T); if (x > -90 && x < AW + 90) thlRockAt(q, 4, x, 297); } if (T >= THL_T.ridge && T < THL_T.far) { thlBars(q, T, false, S, { end: THL_T.row[0] }); thlRockAt(q, 4, THL_LAST - THL_DS, 297); thlCharge(q, T, 0); } } },
          { y: () => 93, draw(q, T, S) { if (T >= THL_T.leave && T < THL_T.leave + 0.95) thlLeft(q, T, S); } },
          { y: () => 287.5, draw(q, T, S) { if (T < THL_T.wide) thlBoulder(q, T, false); } },
          { y: () => 269, draw(q, T, S) { thlCloudAt(q, T, 0); } }, { y: () => 271, draw(q, T, S) { thlCloudAt(q, T, 1); } },
          { y: () => 262, draw(q, T, S) { if (T >= THL_T.ridge && T < THL_T.far) { thlBehind(q, T, S); thlCharge(q, T, 1); } } },
          { y: () => 300, draw(q, T, S) {
            if (T >= THL_T.out && T < THL_T.leave + 0.9) { thlFurrow(q, T, true); thlPegsAt(q, T, true); thlForks(q, T, S, 0); thlHeaved(q, T, S, true); thlGouge(q, T, S); thlCrest(q, T, 1); thlBars(q, T, true, S); thlHits(q, T, S); thlBoulder(q, T, true); thlRocksAt(q, T, 1); thlSpill(q, T); }
            if (T >= THL_T.ridge && T < THL_T.far) { thlBars(q, T, true, S, { end: THL_T.row[0] }); thlHits(q, T, S); thlCharge(q, T, 2); }
            if (T >= THL_T.herd && T < THL_T.wide) thlMore(q, T);
          } },
          { y: () => 283, draw(q, T, S) { if (T >= THL_T.after && T < THL_T.gone + THL_GO) thlStagAt(q, 'stag', T, { from: THL_T.after, pre: T > THL_T.gone - 0.05 ? (s, t) => thlGoes(s, 1.02 - 1.04 * clamp((t - THL_T.gone) / THL_GO, 0, 1)) : null }); } },
          { y: () => 318, draw(q, T, S) {
            if (T >= THL_T.legs - 0.05 && T < THL_T.wide) {
              thlPuffs(q, T, 0); thlWrap(q, T, -1); thlLegs(q, T); if (T > THL_T.bones && T < THL_T.wound + 0.06) thlSkelAt(q, T, { k: thlGrown, raw: t => clamp(1 - (t - THL_T.bones - 0.3) / 0.9, 0, 1) }); if (T > THL_T.storm - 0.1) thlStagAt(q, 'stag', T, { horn: clamp((T - THL_T.horn) / (THL_T.caught - THL_T.horn), 0, 1), pre: T < THL_T.wound + 0.12 ? (s, t) => thlHide(s, thlWoundK(t) + (t > THL_T.wound ? 1 : 0)) : null }); thlWrap(q, T, 1); thlCrown(q, T); thlPuffs(q, T, 1); thlStepBolts(q, T);
            } else if (T >= THL_T.wide && T < THL_T.climb || T >= THL_T.quiet && T < THL_T.far) { thlStagAt(q, 'stag', T, { from: T >= THL_T.ridge ? THL_T.ridge : T >= THL_T.near ? THL_T.near : T >= THL_T.wall ? THL_T.wall : T >= THL_T.quiet ? THL_T.quiet : THL_T.wide }); }
          } },
        ],
        front(q, T, S) {
          const f = Math.floor(T * 18);
          // up and away, one after another
          if (T < THL_T.line) THL_T.shots.forEach((t, i) => { const d = T - t; if (d < 0 || d > 0.4) return; const o = Duo.at(S, 'partner', t), a = (-56 - i * 1.5) * D2R, k = 20 + d * 900, c = Math.cos(a), s = Math.sin(a), X = o.x + 8, Y = o.y - 26, b = Math.max(6, k - 210); if (k > 50) thlTrail(q, X + c * b, Y + s * b, X + c * (k - 30), Y + s * (k - 30), 4.4 * (1 - d * 1.8)); thlArrow(q, X + c * k, Y + s * k, a + Math.PI, 34, 3, {}); });
          if (T >= THL_T.out && T < THL_T.leave) thlFlights(q, T, S);
          if (T >= THL_T.out && T < THL_T.wide) thlRunFront(q, T);
          if (T > THL_T.on - 0.02 && T < THL_T.far && !(T >= THL_T.climb && T < THL_T.quiet)) { const st = thlState(T); if (T < THL_T.ridge || T > THL_T.big - 0.5) thlOver(q, T, st); }
          thlSparks(q, T);
          if (T >= THL_T.wide && T < THL_T.climb) { thlSlide(q, thlSpray(2), 720, -T * 260, 296); thlRain(q, T, 80, { sx: 0.3, v: 700, vx: 120 }); }
          if (T >= THL_T.quiet && T < THL_T.wall) thlQuietFront(q, T);
          if (T >= THL_T.wall && T < THL_T.ridge) { thlWallFront(q, T, S); }
          if (T >= THL_T.ridge && T < THL_T.far) { thlLast(q, T, S); thlRain(q, T, 90, { sx: 1.1, v: 760, vx: -260, lit: thlLit(T) ? 1 : 0 }); }
          if (T >= THL_T.gone - 0.02 && T < THL_T.finish + 0.4) thlSpark(q, T);
        },
        tick(S, T, V) { { const m = S.mem, i = m.later || 0; if (i < THL_LATER.length && T > 1.9 + i * 0.1) { m.later = i + 1; THL_LATER[i](); } } if (inSet(T)) View.lights = View.lights.filter(l => l.follow || l.r !== 60 || l.life !== 0.3); if (typeof ThunderFx === 'undefined') return; if (inSet(T)) { ThunderFx.fl = 0; return; } ThunderFx.fl = 0; ThunderFx.stand = 0; },
      },
    }),
  });
  // the ridge has thin lightning of its own a long way off: not while this is on
  if (typeof tlStroke === 'function') { const f = tlStroke; tlStroke = function () { const s = Duo.live(); if (s && s.a.move === MOVES.thunderline) return; return f.apply(this, arguments); }; }
})();
