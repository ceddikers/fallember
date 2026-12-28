'use strict';
// THE FLOCK (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body. Names of its own start with mur.
//
// Every bird there is, is one of MUR_N birds, and it's the same bird all through the fight. A shape is a place for each of them (murCloud, murFlow, murHand, murWall, murOne): murPlace asks where they all ought to be
// this moment, going from one shape into the next a bird at a time, and murDraw puts them there. Nothing's ever swapped for anything: if what it's doing changes in the middle, they make up the distance (M.D).
//   O: a place for everybody. X, Y on the stage; A, B which way they're pointing; Z how big (how near they are); K 1: behind whoever's being held
const MUR_N = 8800, MUR_W = 736, MUR_H = 456, MUR_X0 = -48, MUR_Y0 = -72;
const MUR_SN = new Float32Array(4096); for (let i = 0; i < 4096; i++) MUR_SN[i] = Math.sin(i / 4096 * Math.PI * 2);
const murS = x => MUR_SN[(x * 651.8986469) & 4095], murC = x => MUR_SN[(x * 651.8986469 + 1024) & 4095];
// what's its own about each of them: U, V spread evenly over a square (so any part of it is even too); G: across, soft at the edges; R, Q, H: anything
const MUR_B = (() => { const f = () => new Float32Array(MUR_N), U = f(), V = f(), G = f(), R = f(), Q = f(), H = f(), P = f(), CA = f(), SA = f(); for (let i = 0; i < MUR_N; i++) { U[i] = (0.5 + i * 0.7548776662466927) % 1; V[i] = (0.5 + i * 0.5698402909980532) % 1; const a = hash2(i, 1, 7001), b = hash2(i, 2, 7001), c = hash2(i, 3, 7001); R[i] = a; Q[i] = b; H[i] = c; const g = V[i] * 2 - 1; G[i] = g * (0.72 + 0.28 * a) + (b > 0.93 ? g * 0.9 : 0); P[i] = Math.sqrt(R[i]); CA[i] = Math.cos(b * TAU); SA[i] = Math.sin(b * TAU); } return { U, V, G, R, Q, H, P, CA, SA }; })();
const murNew = () => ({ X: new Float32Array(MUR_N), Y: new Float32Array(MUR_N), A: new Float32Array(MUR_N), B: new Float32Array(MUR_N), Z: new Float32Array(MUR_N), K: new Uint8Array(MUR_N) });
const murK = (z, a, b) => smooth(clamp((z - a) / (b - a), 0, 1)), murIn = (z, a, b, p = 2.4) => Math.pow(clamp((z - a) / (b - a), 0, 1), p), murOut = (z, a, b, p = 2.4) => 1 - Math.pow(1 - clamp((z - a) / (b - a), 0, 1), p);
// something that goes from value to value: [[when, what, how], ...]. How: in, out, or nothing for both
function murKeys(L, z) { if (z <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (z < L[i][0]) { const a = L[i - 1], b = L[i], k = (z - a[0]) / Math.max(1e-6, b[0] - a[0]), e = b[2]; return lerp(a[1], b[1], e === 'in' ? Math.pow(k, 2.6) : e === 'out' ? 1 - Math.pow(1 - k, 2.6) : e === 'lin' ? k : smooth(k)); } return L[L.length - 1][1]; }

// ================================================================ THE SHAPES
// ---------------------------------------------------------------- loose. A sheet that turns over in the air: where it's edge on they're all in front of each other and it goes dark. c: x, y the middle, s how big, am how much it's drawn itself in
function murCloud(O, t, c) {
  const { U, G, R, Q, H, P, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O, s0 = c.s, am = c.am || 0, W = 112 * s0 * (1 - 0.16 * am), w = t * 0.42, sp = 1 + 0.6 * am, x0 = c.x, y0 = c.y, H0 = 47 * s0 * (1 - 0.1 * am), tk = t * (2.5 + 2 * am);
  for (let i = 0; i < MUR_N; i++) {
    const a = TAU * U[i] + w * (0.8 + 0.4 * H[i]), r = P[i], ca = murC(a), sa = murS(a); let s = r * ca; const q = r * sa, wv = murS(s * 8.2 - tk + q * 1.5 + 90); s += 0.055 * wv;
    const f = 0.34 + 0.66 * Math.abs(murC(s * 1.55 + t * 0.52 * sp + 9)), st = Q[i] > 0.955 ? 1 + 0.5 * H[i] : 1;
    X[i] = x0 + W * s * st + 12 * s0 * murS(q * 2.1 + t * 0.47 + 20) + 1.6 * murS(t * 3 + i); Y[i] = y0 + s0 * (21 * murS(s * 2.1 + t * 0.6 + 40) + 8 * murS(s * 4.4 - t * 0.9 + 40)) + H0 * q * f * st + 1.6 * murC(t * 2.7 + i * 1.7);
    A[i] = -sa * 2 + 0.3 * CA[i]; B[i] = ca * 0.7 * f + 0.3 * SA[i]; Z[i] = 1.05 + (wv > 0.25 ? 1.3 * wv : 0) + 0.8 * R[i] * R[i]; K[i] = 0;
  }
}
// ---------------------------------------------------------------- along a line in the air. P: murPath. s: how far along it the front one is, L how long it all is. w(u): how wide, u from the front (0) to the back (1)
function murPath(pts, step = 2) {
  const Q = a5Sp(pts, 26, true), X = [Q[0].x], Y = [Q[0].y]; let px = Q[0].x, py = Q[0].y, need = step; for (let i = 1; i < Q.length; i++) { let dx = Q[i].x - px, dy = Q[i].y - py, d = Math.hypot(dx, dy); while (d >= need) { px += dx / d * need; py += dy / d * need; X.push(px); Y.push(py); dx = Q[i].x - px; dy = Q[i].y - py; d = Math.hypot(dx, dy); need = step; } need -= d; px = Q[i].x; py = Q[i].y; if (need < 1e-3) need = step; }
  const n = X.length, TX = new Float32Array(n), TY = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3), dx = X[b] - X[a], dy = Y[b] - Y[a], d = Math.hypot(dx, dy) || 1; TX[i] = dx / d; TY[i] = dy / d; }
  return { X: Float32Array.from(X), Y: Float32Array.from(Y), TX, TY, n, step, len: (n - 1) * step };
}
// how far along it comes nearest to x, y, looking from s0 on
function murNear(P, x, y, s0 = 0) { let b = 1e9, k = 0; for (let i = Math.floor(s0 / P.step); i < P.n; i++) { const d = Math.hypot(P.X[i] - x, P.Y[i] - y); if (d < b) { b = d; k = i; } else if (d > b + 90) break; } return k * P.step; }
// who's where along it, so it's as thick with birds at the wide part as at the narrow
function murShare(w) { const N = 200, C = new Float32Array(N + 1), T = new Float32Array(MUR_N), W = new Float32Array(MUR_N); for (let i = 0; i < N; i++) C[i + 1] = C[i] + Math.max(0.6, w((i + 0.5) / N)); for (let i = 0; i < MUR_N; i++) { const q = MUR_B.U[i] * C[N]; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (C[m] <= q) a = m; else b = m; } T[i] = (a + (q - C[a]) / (C[b] - C[a])) / N; W[i] = w(T[i]); } return { T, W }; }
// o: ex how much wider (a number), ez more of it toward the back, loose: how far off they stray, big: how near they are
function murFlow(O, t, P, S, s, L, o = {}) {
  const { G, R, Q, H, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O, ex = o.ex == null ? 1 : o.ex, ez = o.ez || 0, lo = o.loose || 0, big = o.big || 0, tw = o.tw || 0, tp = (o.tp || 0) + 400, n = P.n - 1, TT = S.T, TW = S.W, own = S.own, bh = !!o.bh;
  for (let i = 0; i < MUR_N; i++) {
    const u = TT[i], q = (s - u * L - (Q[i] > 0.9 ? 40 * H[i] * u : 0)) / P.step; let j = q | 0; const f = q - j; let x, y, tx, ty; if (q < 0) { x = P.X[0] + P.TX[0] * q * P.step; y = P.Y[0] + P.TY[0] * q * P.step; tx = P.TX[0]; ty = P.TY[0]; } else if (j >= n) { x = P.X[n] + P.TX[n] * (q - n) * P.step; y = P.Y[n] + P.TY[n] * (q - n) * P.step; tx = P.TX[n]; ty = P.TY[n]; } else { x = P.X[j] + (P.X[j + 1] - P.X[j]) * f; y = P.Y[j] + (P.Y[j + 1] - P.Y[j]) * f; tx = P.TX[j]; ty = P.TY[j]; }
    const c = (own ? 1 : G[i]) * TW[i] * (ex + ez * u) + lo * (CA[i] * R[i]) * (0.3 + u) + (tw ? (i & 1 ? tw : -tw) * murS(u * 21 - tp) * Math.min(1, u * 7) : 0), e = lo * SA[i] * H[i] * (0.3 + u), wv = murS(u * 22 - t * 16 + G[i] * 2 + 60);
    X[i] = x - ty * c + tx * e; Y[i] = y + tx * c + ty * e; A[i] = tx * 2 - ty * 0.24 * CA[i]; B[i] = ty * 2 + tx * 0.24 * CA[i]; Z[i] = 1.7 + big + 0.9 * wv + 1.2 * R[i]; K[i] = bh && H[i] > 0.42 ? 1 : 0;
  }
}
// ---------------------------------------------------------------- a hand. x, y the middle of its palm; r which way the fingers go (0: down); c: 0 open .. 1 shut; s how big; ax, ay where the arm comes from
// its fingers: where each one starts, how it points (open, shut), how each joint bends when it shuts, how long, how wide, and whether it goes round behind
const MUR_FG = [{ x: -27, y: 2, o: 62, k: 20, b: -70, l: [22, 21, 17], w: 9.5, back: 0 }, { x: -17, y: 21, o: 26, k: 20, b: -44, l: [26, 22, 17], w: 8, back: 1 }, { x: -2, y: 26, o: 5, k: 6, b: -30, l: [28, 24, 18], w: 8.4, back: 1 }, { x: 14, y: 24, o: -18, k: -4, b: 48, l: [27, 23, 18], w: 8.2, back: 0 }, { x: 27, y: 14, o: -44, k: -17, b: 66, l: [23, 20, 16], w: 7.2, back: 0 }];
const MUR_FJ = MUR_FG.map(() => new Float32Array(24));
function murHand(O, t, c) {
  const { U, V, G, R, Q, H, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O, s = c.s || 1, k = c.c, cr = Math.cos(c.r || 0), sr = Math.sin(c.r || 0), fl = c.fl || 0, x0 = c.x, y0 = c.y, wx = c.wx || 0, wy = c.wy || 0;
  MUR_FG.forEach((f, j) => { const J = MUR_FJ[j], m = fl * murS(t * 2.3 + j * 1.3 + 40), kk = clamp(k + m * 0.16, -0.35, 1.1); let a = lerp(f.o, f.k, kk) * D2R, x = f.x, y = f.y; for (let i = 0; i < 3; i++) { J[i * 6] = x; J[i * 6 + 1] = y; const dx = -Math.sin(a), dy = Math.cos(a); J[i * 6 + 2] = dx; J[i * 6 + 3] = dy; J[i * 6 + 4] = f.l[i]; x += dx * f.l[i]; y += dy * f.l[i]; a += f.b * D2R * kk * (i ? 0.9 : 1); } });
  // the arm: from the wrist back to where the rest of them are
  const ax = c.ax - x0, ay = c.ay - y0, lx = ax * cr + ay * sr, ly = -ax * sr + ay * cr, al = Math.hypot(lx, ly + 24) || 1, mx = lx * 0.35 + (c.bend || 0), my = -24 * s + (ly + 24 * s) * 0.55;
  for (let i = 0; i < MUR_N; i++) {
    const u = U[i], v = V[i]; let x, y, dx, dy, b = 0, z = 1.8 + 1.2 * R[i];
    if (u < 0.3) { const a = TAU * v, r = Math.sqrt(u / 0.3), ca = murC(a), sa = murS(a), p = 1 + 0.16 * ca * ca * sa * sa * 4; x = 31 * r * ca * p * (1 - 0.06 * k); y = 1 + 27 * r * sa * p; dx = -x * 0.012 + 0.3 * CA[i]; dy = 1; x *= s; y *= s; z += 0.6 * murS(r * 9 - t * 6 + 60); }
    else if (u < 0.8) { const e = (u - 0.3) * 10, j = e | 0, F = MUR_FG[j], J = MUR_FJ[j], g = (e - j) * (F.l[0] + F.l[1] + F.l[2]); let q = 0, d = g; while (q < 2 && d > J[q * 6 + 4]) { d -= J[q * 6 + 4]; q++; } const h = g / (F.l[0] + F.l[1] + F.l[2]), o = q * 6, w = F.w * (1 - 0.34 * h) * (h > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((h - 0.86) / 0.16, 2))) : 1) * (1 + 0.14 * murS(h * 19 + 50)), cc = (v * 2 - 1) * w; dx = J[o + 2]; dy = J[o + 3]; x = (J[o] + dx * d - dy * cc) * s; y = (J[o + 1] + dy * d + dx * cc) * s; b = F.back; z += 0.5 * murS(h * 14 - t * 8 + j + 60); }
    else { const e = (u - 0.8) * 5, n = 1 - e, w = (15 + 5 * e + 16 * e * e * R[i]) * s, px = 2 * n * e * mx + e * e * lx, py = n * n * -22 * s + 2 * n * e * my + e * e * ly, tx = 2 * n * mx + 2 * e * (lx - mx), ty = 2 * n * (my + 22 * s) + 2 * e * (ly - my), td = Math.hypot(tx, ty) || 1; dx = -tx / td; dy = -ty / td; x = px - dy * G[i] * w; y = py + dx * G[i] * w + 3 * murS(e * 9 - t * 7 + 60) * e; z += 0.7 * murS(e * 16 + t * 9 + 60); }
    if (Q[i] > 0.94) { x += CA[i] * 12 * H[i]; y += SA[i] * 12 * H[i]; } X[i] = x0 + x * cr - y * sr + wx * (y / 60); Y[i] = y0 + x * sr + y * cr + wy * (y / 60); A[i] = (dx * cr - dy * sr) * 2 + 0.4 * CA[i]; B[i] = (dx * sr + dy * cr) * 2 + 0.4 * SA[i]; Z[i] = z; K[i] = b;
  }
}
// ---------------------------------------------------------------- a wall, in three pieces. g[j]: { x, y the middle of where it stands, sy: how much deck it takes up (sh: and how far across, for that), a how far it's leaning (radians, to the left), b how much its top is ahead of the rest, h how high }
function murWall(O, t, g) {
  const { U, V, G, R, Q, H, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O;
  for (let i = 0; i < MUR_N; i++) {
    const e = U[i] * 3, j = e | 0, q = g[j], d = e - j - 0.5, h0 = V[i], h = Math.min(1.04, h0 + 0.018 * murS(h0 * 15 - t * 5.2 + d * 3 + j + 60)) * (1 + 0.07 * (murS(d * 9 + j * 2.4 + t * 0.7 + 60) * h0)), a = q.a + q.b * h, m = q.a + q.b * h * 0.5, r = h * q.h, sa = murS(m + TAU), ca = murC(m + TAU), th = (R[i] - 0.5) * 9 + (Q[i] > 0.93 ? CA[i] * 14 * H[i] : 0);
    X[i] = q.x - d * q.sy * (q.sh || 0.44) - sa * r + ca * th; Y[i] = q.y + d * q.sy - ca * r - sa * th * 0.6 + (Q[i] > 0.93 ? SA[i] * 9 * H[i] : 0); A[i] = -murS(a + TAU) * 2 + 0.5 * CA[i]; B[i] = -murC(a + TAU) * 2 + 0.5 * SA[i]; Z[i] = 1.8 + 1.2 * R[i] + 0.8 * murS(h0 * 15 - t * 5.2 + d * 3 + j + 60); K[i] = q.k > 0 && H[i] > 0.42 ? 1 : 0;
  }
}
// ---------------------------------------------------------------- a knot: all of it going round one middle, as tight as it'll go. f: how flat, sag: how far it's hanging down
function murKnot(O, t, c) {
  const { U, V, G, R, Q, H, P, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O, r0 = c.r, f = c.f || 0.86, sg = c.sag || 0, w = t * (c.w == null ? 1.9 : c.w), T = w + 60;
  for (let i = 0; i < MUR_N; i++) {
    const v = Math.sqrt(V[i]), a = TAU * U[i] + w * (0.7 + 0.5 * (1 - V[i])), far = Q[i] > 0.9 ? 0.3 + 0.75 * H[i] * H[i] : 0, ca = murC(a), sa = murS(a), wv = murS(a * 3 - v * 9 + 60);
    // (never round: two or three arms of it are always on their way out and being pulled back in)
    const lp = 0.2 * murS(a * 2 + T * 0.7) + 0.15 * murS(a * 3 - T * 1.1 + 200) + 0.09 * murS(a * 5 + T * 1.7) + 0.05 * murS(a * 9 - T * 2.6 + 400), r = v * (0.9 + (0.25 + 0.75 * v * v) * lp * 1.5) + far * (0.6 + 1.6 * Math.max(0, lp)) + 0.16 * (R[i] - 0.5) * v, y = r * sa;
    X[i] = c.x + r0 * r * ca * (1 + sg * 0.3 * y) + 1.4 * CA[i]; Y[i] = c.y + r0 * f * y * (1 + 0.04 * wv) + sg * r0 * 0.5 * (1 - r * r * ca * ca) + 1.4 * SA[i]; A[i] = -sa * 2 + 0.4 * CA[i]; B[i] = ca * 2 * f + 0.4 * SA[i]; Z[i] = 1.7 + 1.1 * R[i] + 1.1 * Math.max(0, wv); K[i] = 0;
  }
}
// ---------------------------------------------------------------- one bird. The shape of it is the one on its card (docs/look/foes/area6/cards/05-flock.png): the wing on this side, the far one, its body and tail, its head, its feet
const MUR_BIRD = [
  [[222, 92], [206, 62], [178, 38], [140, 20], [96, 10], [50, 8], [2, 18, 1], [-4, 26, 1], [30, 28], [-8, 40, 1], [-8, 48, 1], [36, 42], [4, 60, 1], [8, 67, 1], [48, 54], [24, 76, 1], [32, 80, 1], [66, 62], [54, 84, 1], [64, 85, 1], [92, 68], [124, 76], [156, 82], [184, 94], [208, 112]],
  [[220, 92], [232, 58], [258, 30], [296, 10], [340, -4], [420, -18], [430, 6, 1], [386, 14], [424, 26, 1], [418, 34, 1], [372, 30], [402, 50, 1], [392, 56, 1], [350, 44], [370, 70, 1], [360, 74, 1], [326, 56], [336, 80, 1], [326, 82, 1], [298, 70], [276, 86], [258, 106]],
  [[204, 92], [222, 82], [244, 92], [260, 110], [276, 124], [316, 132, 1], [310, 140, 1], [288, 136], [316, 150, 1], [306, 156, 1], [282, 144], [302, 168, 1], [290, 170, 1], [270, 148], [276, 176, 1], [264, 174, 1], [254, 146], [232, 138], [212, 124], [200, 108]],
  [[214, 88], [198, 84], [184, 84], [170, 88], [160, 96], [151, 100], [143, 108], [142, 120, 1], [150, 114], [160, 114], [170, 118], [184, 122], [204, 124], [220, 116]],
  [[214, 118], [198, 128], [184, 136], [170, 136], [150, 130, 1], [160, 140], [140, 142, 1], [157, 147], [142, 156, 1], [164, 153], [160, 165, 1], [174, 150], [190, 146], [208, 140], [226, 130]],
  [[232, 128], [218, 142], [206, 152], [192, 154], [174, 150, 1], [182, 159], [164, 163, 1], [180, 166], [168, 177, 1], [188, 171], [186, 183, 1], [198, 167], [212, 162], [228, 152], [242, 138]],
];
let MUR_SL = null;
const MUR_CX = 222, MUR_CY = 96, MUR_G = 1.32, MUR_SH = [[208, 96], [238, 94]];          // (the middle of its chest, on the card, and where its wings start)
// a place in it for every bird, worked out once. p which part (0, 1 the wings), r how far out along it (0 to 1), a which way they point there
function murSlots() {
  if (MUR_SL) return MUR_SL; const N = MUR_N, S = { X: new Float32Array(N), Y: new Float32Array(N), P: new Uint8Array(N), R: new Float32Array(N), A: new Float32Array(N), B: new Float32Array(N), Z: new Float32Array(N), T: new Float32Array(N), L: new Float32Array(N), F: new Float32Array(N) };
  const M = MUR_BIRD.map(L => { const q = a5Sp(L, 7), m = new Uint8Array(460 * 230); for (let y = 0; y < 230; y++) { const C = [], yy = y - 24 + 0.5; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if ((a.y > yy) !== (b.y > yy)) C.push((b.x - a.x) * (yy - a.y) / (b.y - a.y) + a.x); } C.sort((a, b) => a - b); for (let i = 0; i + 1 < C.length; i += 2) for (let x = Math.max(0, Math.round(C[i] + 20)); x < Math.min(460, C[i + 1] + 20); x++) m[y * 460 + x] = 1; } return m; });
  const on = (x, y) => { const i = ((y + 24) | 0) * 460 + ((x + 20) | 0); for (let j = 0; j < 6; j++) if (M[j][i]) return j; return -1; }, pt = [0, 1, 2, 3, 4, 4]; let n = 0;
  for (let i = 0; n < N && i < 400000; i++) {
    const x = hash2(i, 1, 7031) * 456 - 18, y = hash2(i, 2, 7031) * 208 - 22, j = on(x, y); if (j < 0) continue; const w = flbNoise(x / 15 + y / 40, (y - Math.abs(x - 222) * 0.3) / 7, 532), ed = on(x + 2, y + 1) < 0 || on(x - 2, y - 1) < 0 || on(x + 1, y + 3) < 0; if (hash2(i, 3, 7031) > 0.42 + 0.72 * w + (j > 1 ? 0.3 : 0) + (ed ? 0.3 : 0)) continue;
    const dx = x - MUR_CX, dy = y - MUR_CY, wing = Math.abs(dx) > 22 && y < 92 - 0.1 * Math.abs(dx), a = (wing ? Math.atan2(dy * 0.7 - 6 + 0.00024 * dx * dx, dx) : Math.atan2(dy + 30, dx * 1.6 - 12)) + 0.8 * (flbNoise(x / 24, y / 18, 521) - 0.5), p = pt[j], sh = MUR_SH[p] || [MUR_CX, MUR_CY], h = hash2(i, 4, 7031);
    S.X[n] = dx * MUR_G; S.Y[n] = dy * MUR_G; S.P[n] = p; S.R[n] = p < 2 ? Math.min(1, Math.hypot(x - sh[0], y - sh[1]) / 214) : 0; S.A[n] = Math.cos(a) * 2; S.B[n] = Math.sin(a) * 2; S.Z[n] = 3.4 + 4.4 * h * h + (j > 1 ? 0.6 : 0);
    // when it's its turn to get there: its body first, then its wings from the shoulder out, its head and its feet last
    S.T[n] = p === 2 ? 0.12 * h : p === 3 ? 0.3 + 0.16 * h : p === 4 ? 0.5 + 0.3 * h : 0.1 + 0.8 * S.R[n] + 0.1 * h;
    // and where it goes when it folds itself up to come down: L how far back from the beak, F how far across
    S.L[n] = p === 3 ? 0.01 + 0.2 * clamp((x - 142) / 78, 0, 1) : p === 2 ? 0.16 + 0.5 * clamp((x - 200) / 116, 0, 1) : p === 4 ? 0.34 + 0.3 * h : 0.2 + 0.8 * S.R[n]; S.F[n] = p < 2 ? (p ? 1 : -1) * (S.L[n] > 0.72 ? 0.28 + 0.72 * hash2(i, 5, 7031) : 1 - 0.98 * Math.pow(hash2(i, 5, 7031), 1.4)) : (hash2(i, 5, 7031) * 2 - 1) * 0.5; n++;
  }
  return (MUR_SL = S);
}
// x, y its chest. L, R: how far each wing's turned from how it is on the card, degrees, below 0 down on the left (a function of how far behind the shoulder that bit of the wing is, in seconds). s how big
const MUR_WT = [new Float32Array(66), new Float32Array(66)], MUR_WU = [new Float32Array(66), new Float32Array(66)];
function murOne(O, t, c) {
  const S = murSlots(), { R, Q, H, CA, SA } = MUR_B, { X, Y, A, B, Z, K } = O, s = c.s || 1; for (let j = 0; j < 2; j++) for (let i = 0; i < 66; i++) { const a = (j ? c.R : c.L)(0.16 * i / 64 - 0.08) * (0.42 + 0.58 * i / 64) * D2R; MUR_WT[j][i] = Math.cos(a); MUR_WU[j][i] = Math.sin(a); }
  const near = c.near || 0; for (let i = 0; i < MUR_N; i++) {
    let x = S.X[i], y = S.Y[i], a = S.A[i], b = S.B[i], z = S.Z[i]; const p = S.P[i], r = S.R[i];
    if (p < 2) { const e = r * 64, j = e | 0, f = e - j, co = MUR_WT[p][j] + (MUR_WT[p][j + 1] - MUR_WT[p][j]) * f, si = MUR_WU[p][j] + (MUR_WU[p][j + 1] - MUR_WU[p][j]) * f, sx = (MUR_SH[p][0] - MUR_CX) * MUR_G, sy = (MUR_SH[p][1] - MUR_CY) * MUR_G, m = 1 + near * r * (p ? 0.4 : 1), dx = (x - sx) * m, dy = (y - sy) * m; x = sx + dx * co - dy * si; y = sy + dx * si + dy * co; const a0 = a; a = a0 * co - b * si; b = a0 * si + b * co; z *= 1 + near * r * 0.5; }
    else if (p === 3) y += c.hd || 0; const wv = murS(r * 13 - t * 5 + p + 60); X[i] = c.x + x * s + 1.5 * murS(t * 7 + i * 2.3) + wv * 1.2; Y[i] = c.y + y * s + 1.5 * murC(t * 6.3 + i * 1.9); A[i] = a; B[i] = b; Z[i] = z * (0.86 + 0.2 * wv); K[i] = p === 0 && H[i] > 0.42 ? 1 : 0;          // (some of that wing goes by behind whoever it hits, so you can still see them in it)
   
  }
}
// folded up and coming down: murFlow, but everybody keeps the part they had. Its outline is a hawk's, its wings back along it
const MUR_FW = u => 50 * (u < 0.17 ? 0.28 * Math.sqrt(u / 0.17) : u < 0.42 ? lerp(0.3, 1, smooth((u - 0.17) / 0.25)) : lerp(1, 0.36, Math.pow((u - 0.42) / 0.58, 1.3)));
let MUR_FS = null; const murFold = () => { if (MUR_FS) return MUR_FS; const S = murSlots(), W = new Float32Array(MUR_N); for (let i = 0; i < MUR_N; i++) W[i] = S.F[i] * MUR_FW(S.L[i]); return (MUR_FS = { T: S.L, W, own: true }); };

// ================================================================ WHERE THEY ALL ARE
// ---------------------------------------------------------------- from one place to another, each in its own time. at: when the first goes, sp: how long till the last does, D how long each takes, o(i): whose turn (0 to 1), arc: how far they swing out on the way
function murMix(O, N, z, at, sp, D, ord, arc = 0, dy = 0) {
  const { CA, SA, R } = MUR_B, a = O, b = N; if (z <= at) return; const all = z >= at + sp + D; for (let i = 0; i < MUR_N; i++) {
    let k = all ? 1 : (z - at - sp * ord[i]) / D; if (k <= 0) continue; if (k >= 1) { a.X[i] = b.X[i]; a.Y[i] = b.Y[i]; a.A[i] = b.A[i]; a.B[i] = b.B[i]; a.Z[i] = b.Z[i]; a.K[i] = b.K[i]; continue; } k = k * k * (3 - 2 * k);
    const m = 4 * k * (1 - k), dx = b.X[i] - a.X[i], y0 = a.Y[i], e = m * arc * (0.4 + R[i]); a.X[i] += dx * k + CA[i] * e; a.Y[i] = y0 + (b.Y[i] - y0) * k + SA[i] * e + dy * m; a.A[i] += (b.A[i] - a.A[i]) * k + dx * 0.006 * m; a.B[i] += (b.B[i] - a.B[i]) * k + (b.Y[i] - y0) * 0.006 * m; a.Z[i] += (b.Z[i] - a.Z[i]) * k; if (k > 0.5) a.K[i] = b.K[i];
  }
}
// ---------------------------------------------------------------- what it is when nobody's doing anything. sh: which shape
const MUR_SPW = u => (u < 0.09 ? lerp(0.5, 9, Math.pow(u / 0.09, 0.8)) : u < 0.17 ? lerp(9, 5, smooth((u - 0.09) / 0.08)) : u < 0.55 ? lerp(5, 6, (u - 0.17) / 0.38) : lerp(6, 0.8, Math.pow((u - 0.55) / 0.45, 1.15)));
let MUR_SPS = null; const murSp = () => MUR_SPS || (MUR_SPS = murShare(MUR_SPW));
let MUR_ST = null; const murSt = () => MUR_ST || (MUR_ST = murShare(u => (13 + 7 * Math.sin(u * 9) + 5 * Math.sin(u * 23 + 1)) * (0.12 + 0.88 * Math.min(1, u * 9)) * (0.3 + 0.7 * Math.min(1, (1 - u) * 7))));
function murRest(O, t, sh, u, p) {
  const x = u.x, y = u.y, am = p.am || 0, b = Math.sin(t * 1.3), F = View.F, n = F && F.units ? F.units.filter(q => q.side === 'enemy' && !q.down && !q.off).length : 1;
  if (sh === 'cloud') return murCloud(O, t, { x: x + 7 * Math.sin(t * 0.43) + 10 * am, y: y - 90 + 6 * Math.sin(t * 0.61) - 8 * am, s: n > 1 ? 0.8 : 1, am });
  if (sh === 'spear') { const a = (-7 + 3 * Math.sin(t * 0.9) - 5 * am) * D2R, c = Math.cos(a), s = Math.sin(a), cx = x + 2 + 7 * am, cy = y - 78 + 3 * b, L = 178; murFlow(O, t, { X: [cx + 90 * c, cx - 90 * c], Y: [cy - 90 * s, cy + 90 * s], TX: [-c, -c], TY: [s, s], n: 2, step: 180, len: 180 }, murSp(), 179, L, { ex: 1.5 + 0.12 * b, loose: 3 }); return; }
  if (sh === 'hand') return murHand(O, t, { x: x - 2 + 6 * am, y: y - 72 + 3 * b, r: Math.PI + (0.1 * Math.sin(t * 0.8) - 0.14), c: 0.12 + 0.12 * b + 0.3 * am, s: 0.92, fl: 1, ax: x + 26, ay: y + 2, bend: 0 });
  if (sh === 'wall') { const L = 0.05 * Math.sin(t * 0.9) - 0.05 * am; return murWall(O, t, [0, 1, 2].map(j => ({ x: x - 4 + (1 - j) * 29, y: y - 4 + (j - 1) * 11, sy: 11.5, sh: 2.6, a: L + 0.03 * Math.sin(t * 1.1 + j), b: 0.1 * Math.sin(t * 0.9 - 0.8 + j * 0.4), h: 118 + 4 * Math.sin(t * 0.7 + j * 2) }))); }
  if (sh === 'lump') return murKnot(O, t, { x: x + 5 * Math.sin(t * 1.5), y: y - 44, r: 46, f: 0.62, sag: 0.5, w: 0.7 });
  murKnot(O, t, { x, y: y - 80 + 3 * b, r: 42 - 3 * am + 1.5 * Math.sin(t * 2.6), f: 0.95 });
}
// ---------------------------------------------------------------- the spear. z: how many seconds in
function murSpearPath(S, u) {
  if (S.pth) return S.pth; const A = { x: S.gx + 1, y: S.gy - 25 }, B = { x: lerp(A.x, u.x, 0.68), y: Math.min(u.y - 104, A.y - 36) }, d = Math.hypot(A.x - B.x, A.y - B.y), ux = (A.x - B.x) / d, uy = (A.y - B.y) / d, P = murPath([[B.x - ux * 330, B.y - uy * 330], [B.x - ux * 200, B.y - uy * 200], [B.x - ux * 90, B.y - uy * 90], [B.x, B.y], [lerp(B.x, A.x, 0.5), lerp(B.y, A.y, 0.5)], [A.x, A.y], [A.x - 96, A.y + 26], [A.x - 200, A.y + 4], [Math.min(-50, A.x - 290), A.y - 90], [-20, 66], [110, 26], [270, 36], [400, 78], [u.x + 60, u.y - 88], [u.x + 190, u.y - 86]]);
  S.sB = murNear(P, B.x, B.y); S.sA = murNear(P, A.x, A.y, S.sB); S.sH = murNear(P, u.x + 60, u.y - 88, S.sA + 500); return (S.pth = P);
}
function murSpearS(S, z) {
  const T = S.T, w = z - T, zs = T - 0.15; if (w >= 0) return S.sA + 12 + 640 * w + 200 * (1 - Math.exp(-w / 0.12)); const pull = S.p === 2 ? 34 * Math.sin(Math.PI * clamp((z - 0.72) / 0.42, 0, 1)) + 84 * murK(z, zs - 0.7, zs - 0.05) : 84 * murK(z, zs - 0.64, zs - 0.04), s0 = S.sB - pull + 1.6 * Math.sin(z * 46) * murK(z, zs - 0.4, zs); if (z < zs) return s0; const a = S.sB - 84; return a + (S.sA + 12 - a) * Math.pow((z - zs) / 0.15, 1.7);
}
function murSpearAt(O, W, S, z, t, u, p) {
  if (z < 1.1) murRest(O, t, S.from, u, p); if (z <= 0) return; const P = murSpearPath(S, u), w = z - S.T, s = murSpearS(S, z), L = 196 - 26 * murK(z, S.T - 0.75, S.T - 0.2) * (1 - murK(w, -0.13, -0.02)) + 70 * murK(w, -0.1, 0.12) + 110 * murK(w, 0.15, 0.7), e = murK(w, 0.1, 0.75), g = 1 - murK(z, 0.6, S.T - 0.2), wd = murK(z, 0.7, S.T - 0.5) * (1 - murK(w, -0.13, -0.03));
  murFlow(z < 1.1 ? W : O, t, P, murSp(), s, L, { ex: 1 + 0.6 * g * (w < 0 ? 1 : 0) + 1.5 * e, ez: 1.1 * e, loose: 4 + 9 * g * (w < 0 ? 1 : 0) + 24 * e, big: 0.5, tw: 7 * wd, bh: 1, tp: 5 * z + 9 * Math.pow(Math.max(0, z - S.T + 1.1), 2) }); if (z < 1.1) murMix(O, W, z, 0.04, 0.4, 0.5, murOrd('sp'), 34, -20);
  if (w > 1.0) { murRest(W, t, 'spear', u, p); murMix(O, W, w, 1.12 - 0.04, 0.3, 0.46, murOrd('sp'), 0, 0); }
}
// whose turn it is, for each way of going. Worked out once
const MUR_OR = {}, murOrd = k => MUR_OR[k] || (MUR_OR[k] = (() => { const { U, V, R, H } = MUR_B, S = k[0] === 'b' ? murSlots() : null, T = k === 'sp' ? murSp().T : null, o = new Float32Array(MUR_N); for (let i = 0; i < MUR_N; i++) o[i] = k === 'sp' ? 0.8 * T[i] + 0.2 * R[i] : k === 'ha' ? (U[i] >= 0.8 ? 0.5 + 0.4 * (U[i] - 0.8) * 5 : U[i] < 0.3 ? 0.3 * R[i] : 0.3 + 0.6 * (((U[i] - 0.3) * 10) % 1)) + 0.1 * H[i] : k === 'wa' ? 0.8 * V[i] + 0.2 * R[i] : k === 'bi' ? S.T[i] : k === 'bf' ? 1 - 0.7 * S.L[i] - 0.3 * R[i] : R[i]; return o; })());
// ---------------------------------------------------------------- the hand. Where its palm is and how shut it is; up: how far off the deck whoever it's got is, and how far across
function murHandZ(S, z, u) {
  const { T, U } = S, X = S.gx, Y = S.gy, top = Y - 142, hold = Y - 76, sw = Math.sin(z * 2.2), y = murKeys([[0.5, top - 16], [T - 0.5, top + 4], [T - 0.16, top - 22, 'out'], [T, hold, 'in'], [T + 0.16, hold + 3, 'out'], [T + 0.26, hold], [U - 0.32, hold - 82], [U - 0.17, hold - 92, 'out'], [U, hold + 12, 'in'], [U + 0.3, hold + 20, 'out']], z), up = murKeys([[T + 0.2, 0], [U - 0.32, 80], [U - 0.17, 90, 'out'], [U, 0, 'in']], z), g = murK(z, T + 0.2, T + 0.5) * (1 - murIn(z, U - 0.17, U)), dx = g * (13 + 5 * Math.sin((z - T) * 17) * (1 - murK(z, T + 0.3, U - 0.2)));
  return { x: X + 3 + 20 * (1 - murK(z, T - 0.4, T - 0.02)) * (0.6 + 0.4 * sw) + dx, y, c: murKeys([[T - 0.5, 0.05], [T - 0.18, -0.24, 'out'], [T - 0.07, -0.2], [T + 0.015, 0.94, 'in'], [T + 0.16, 0.92], [T + 0.34, 1.06], [U - 0.06, 1.02], [U + 0.05, 0.4, 'in']], z), r: (-0.1 + 0.16 * g + 0.05 * sw * (1 - murK(z, T - 0.3, T))), up, dx, ax: lerp(X + 150, X + 118, g), ay: lerp(Y - 236, Y - 262, g) };
}
function murHandAt(O, W, S, z, t, u, p) {
  if (z < 1.25) murRest(O, t, S.from, u, p); if (z <= 0) return; const { CA, SA, R, V, U, H } = MUR_B, h = murHandZ(S, Math.min(z, S.U + 0.3), u), w = z - S.U; murHand(z < 1.25 ? W : O, t, { x: h.x, y: h.y, r: h.r, c: h.c, s: 1.06, fl: 1 - murK(z, S.T - 0.3, S.T), ax: h.ax, ay: h.ay, bend: 26 });
  if (z < 1.25) murMix(O, W, z, 0.02, 0.42, 0.58, murOrd('ha'), 40, -46);
  // they're down: it goes to pieces against the deck, and what's left runs out along it and up round the outside
  if (w > 0.02) { const e = 1 - Math.exp(-w * 5.4), X = O.X, Y = O.Y, c = S.gx + 2, g = S.gy; for (let i = 0; i < MUR_N; i++) { const a0 = TAU * ((V[i] * 7.31) % 1), a = a0 + 0.3 * murS(a0 * 3 + S.gx) + 0.12 * murS(a0 * 7 + 2), d = (30 + 150 * R[i] * (0.55 + 0.45 * murC(a0 * 3 + S.gx))) * e, l = clamp((w - 0.02 - 0.05 * H[i]) / 0.12, 0, 1), tw = a + 1.9 * w * (1 - 0.4 * R[i]), k = l * l * (3 - 2 * l), up = (12 + 60 * H[i]) * Math.sin(Math.PI * Math.min(1, w / 0.62)) * 0.6 + 90 * H[i] * murK(w, 0.3, 0.9), nx = c + Math.cos(tw) * d, ny = g + Math.sin(tw) * d * 0.4 - up; X[i] += (nx - X[i]) * k; Y[i] += (ny - Y[i]) * k; O.A[i] += (-Math.sin(tw) * 2 - O.A[i]) * k; O.B[i] += (Math.cos(tw) * 0.7 - O.B[i]) * k; O.K[i] = Math.sin(tw) < -0.1 ? 1 : k > 0.5 ? 0 : O.K[i]; } }
  if (w > 0.3) { murRest(W, t, 'hand', u, p); murMix(O, W, w, 0.3, 0.4, 0.66, murOrd('r'), 16, -34); }
}
// ---------------------------------------------------------------- the wall. How far each piece has gone over
function murWallZ(S, z, j) {
  const q = S.L[j], T = q.T, T0 = Math.min(...S.L.map(e => e.T)), n = S.L.filter(e => e.T < z).length, D = 352 - (q.y - 288) * 0.42 - q.gx, end = Math.PI / 2 - Math.atan2(24, Math.max(40, D)), lean = murKeys([[0.7, -0.05], [1.05, -0.17, 'out'], [T0 - 0.26, 0.15], [T0 + 0.5, 0.2], [T0 + 2, 0.28]], z) + 0.035 * Math.sin(z * 9 + j * 2.1) * murK(z, 0.9, 1.4) + 0.05 * n * Math.max(0, 1 - Math.abs(z - (T - 0.6)) * 3), k = murIn(z, T - 0.3, T, 2.5), a = lerp(lean, end - 0.1, k) + (z > T ? 0.2 * (1 - Math.exp(-(z - T) * 40)) : 0);
  return { x: 352 - (q.y - 288) * 0.42, y: lerp(q.y, q.gy + 2, k), sy: lerp(50, 62, k), a: Math.min(a, 1.6), b: 0.12 + 0.34 * k * (1 - murK(z, T, T + 0.05)) - 0.1 * murK(z, 0.8, 1.1) * (1 - k), h: (176 + 5 * Math.sin(z * 3 + j * 2)) * lerp(1, 1.06, k), k };
}
function murWallAt(O, W, S, z, t, u, p) {
  if (z < 1.35) murRest(O, t, S.from, u, p); if (z <= 0) return; const { U, V, R, H, CA, SA } = MUR_B, g = [0, 1, 2].map(j => murWallZ(S, z, j)); murWall(z < 1.35 ? W : O, t, g); if (z < 1.35) murMix(O, W, z, 0.0, 0.56, 0.62, murOrd('wa'), 20, 74);
  // each piece breaks on the deck, and runs back over the edge of it the way it came
  const wt = S.L.map(e => z - e.T), hi = Math.max(...wt); if (hi <= 0.03) return; const eo = wt.map(w => 26 * (1 - Math.exp(-(w - 0.03) * 7))), X = O.X, Y = O.Y, A = O.A, B = O.B;
  for (let i = 0; i < MUR_N; i++) { const j = (U[i] * 3) | 0, w = wt[j]; if (w <= 0.03) continue; const b = w > 0.53 ? 1 : (w - 0.03) / 0.5, hp = (8 + 40 * H[i] * H[i]) * 4 * b * (1 - b), q = w - 0.26 - 0.16 * (1 - V[i]), bk = q > 0 ? q : 0; X[i] += -eo[j] * R[i] + 210 * bk * bk + 190 * bk; Y[i] += -hp + (R[i] - 0.5) * 24 * b; if (bk > 0) { const k = bk > 0.2 ? 1 : bk * 5; Y[i] += 3 * murS(X[i] * 0.06 + t * 8 + 90) * (bk > 0.25 ? 1 : bk * 4); A[i] += (2 - A[i]) * k; B[i] += (0.3 * SA[i] - B[i]) * k; } }
  if (hi < 0.44) return; murRest(W, t, 'wall', u, p); for (let i = 0; i < MUR_N; i++) { const w = wt[(U[i] * 3) | 0]; let k = (w - 0.44 - 0.3 * (1 - V[i])) / 0.58; if (k <= 0) continue; k = k > 1 ? 1 : k * k * (3 - 2 * k); X[i] += (W.X[i] - X[i]) * k; Y[i] += (W.Y[i] - Y[i]) * k; A[i] += (W.A[i] - A[i]) * k; B[i] += (W.B[i] - B[i]) * k; }
}
// ---------------------------------------------------------------- one bird. How it goes about it: where its chest is, and its wings, when
const MUR_BX = 355, MUR_BY = 106;
function murBirdPlanOf(S) {
  if (S.wL) return S; const T = S.T, sh = { x: MUR_BX + (MUR_SH[0][0] - MUR_CX) * MUR_G, y: MUR_BY + (MUR_SH[0][1] - MUR_CY) * MUR_G - 16 }, up = 24;
  // which bit of the wing it's going to be that gets them (r: how far out along it), how far round that has to go, and how much later it gets there than the shoulder does
  const B = S.W.map(g => { const x = g.x - sh.x, y = g.y - 24 - sh.y, d = Math.hypot(x, y) / (214 * MUR_G); let r = d; for (let i = 0; i < 6; i++) r = d / (1 + 0.24 * r); r = Math.min(0.94, r); return { b: (((Math.atan2(y, x) / D2R - murWingA(r)) % 360 + 540) % 360 - 180) / (0.42 + 0.58 * r), t: 0.16 * r - 0.08 }; }), b = B.map(e => e.b), C = T.slice(0, 4).map((e, i) => e - B[i].t);
  S.wL = [[0, 6], [S.up - 0.5, -3], [S.up + 0.1, -11], [C[0] - 0.2, up, 'out'], [C[0], b[0], 'in'], [C[0] + 0.05, b[0] - 5], [C[0] + 0.13, b[0] - 13, 'out'], [(T[0] + T[1]) / 2, Math.min(b[0], b[1]) + 34], [C[1], b[1], 'in'], [C[1] + 0.05, b[1] - 5], [C[1] + 0.14, b[1] - 14, 'out'], [C[2] - 0.22, up + 3, 'out'], [C[2], b[2], 'in'], [C[2] + 0.05, b[2] - 5], [C[2] + 0.13, b[2] - 13, 'out'], [(T[2] + T[3]) / 2, Math.min(b[2], b[3]) + 34], [C[3], b[3], 'in'], [C[3] + 0.05, b[3] - 5], [C[3] + 0.14, b[3] - 14, 'out'], [T[3] + 0.6, 18, 'out'], [S.D, 26]];
  // the far one goes with it, not so far down: it's the sea it's hitting
  S.wR = S.wL.map(k => [k[0], k[1] > 0 ? -k[1] : -k[1] * 0.62, k[2]]);
  const c = { x: S.cx, y: S.cy - 26 }; S.FP = murPath([[640, 250], [586, 150], [520, 74], [444, 40], [372, 62], [lerp(372, c.x, 0.55), lerp(62, c.y, 0.46)], [c.x, c.y], [c.x - 84, c.y + 84], [c.x - 190, c.y + 118], [-60, c.y + 40], [-64, 190], [20, 84], [170, 38], [330, 40], [440, 96], [560, 210], [660, 230]]); S.fA = murNear(S.FP, 420, 44); S.fB = murNear(S.FP, c.x, c.y, S.fA + 60); return S;
}
// which way that bit of the wing points when it's just how it is on the card
let MUR_WA = null; function murWingA(r) { if (!MUR_WA) { const S = murSlots(), a = new Float32Array(25), n = new Float32Array(25); for (let i = 0; i < MUR_N; i++) if (S.P[i] === 0) { const k = (S.R[i] * 24) | 0, g = Math.atan2(S.Y[i] - (MUR_SH[0][1] - MUR_CY) * MUR_G, S.X[i] - (MUR_SH[0][0] - MUR_CX) * MUR_G) / D2R; a[k] += g < 0 ? g + 360 : g; n[k]++; } MUR_WA = a.map((q, k) => (n[k] > 4 ? q / n[k] : 200)); } return MUR_WA[clamp((r * 24) | 0, 0, 23)]; }
const murBeatAt = (S, z) => { let b = 0; for (const T of [S.T[0], S.T[2]]) b += Math.exp(-Math.pow((z - T - 0.12) / 0.2, 2)); return b; };
function murBirdC(S, z) { const b = murBeatAt(S, z), n = Math.max(0, ...[S.T[0], S.T[1], S.T[2], S.T[3]].map(T => (z < T ? murIn(z, T - 0.22, T, 2) : 1 - murK(z, T + 0.05, T + 0.4)))); return { x: MUR_BX + 3 * Math.sin(z * 1.3), y: MUR_BY - 16 * b + 5 * Math.sin(z * 1.9) - 10 * murK(z, S.up, S.T[0] - 0.2) * (z < S.T[0] ? 1 : 0), near: 0.24 * n, hd: 7 * b - 4 * murK(z, S.T[0] - 0.5, S.T[0] - 0.2) * (z < S.T[0] ? 1 : 0) }; }
function murFoldS(S, z) { const w = z - S.D, z0 = S.D - 0.3; if (w >= 0) return S.fB + 56 + 560 * w + 250 * (1 - Math.exp(-w / 0.16)); if (z >= z0) return S.fA + 16 + (S.fB + 56 - S.fA - 16) * Math.pow((z - z0) / 0.3, 1.8); return S.fA - 70 * (1 - murK(z, S.T[3] + 0.3, z0 - 0.3)) + 16 * murK(z, z0 - 0.3, z0) + 5 * Math.sin(z * 5); }
function murBirdAt(O, W, S, z, t, u, p) {
  murBirdPlanOf(S); const { R, H, V, CA, SA } = MUR_B, w = z - S.D, c = murBirdC(S, z); if (z < S.up + 0.9) murRest(O, t, S.from, u, p);
  const f0 = S.T[3] + 0.34, mx = z < S.up + 0.9, fo = z > f0 + 1.0; if (z > 0 && z < S.D && !fo) { murOne(mx ? W : O, t, { x: c.x, y: c.y, near: c.near, hd: c.hd, L: d => murKeys(S.wL, z - d), R: d => murKeys(S.wR, z - d) }); if (mx) murMix(O, W, z, 0.1, 1.5, 0.95, murOrd('bi'), 46, -30); }
  if (z > f0) { const e = murK(w, 0.05, 0.62); murFlow(fo ? O : W, t, S.FP, murFold(), murFoldS(S, z), 208 + 60 * murK(w, 0, 0.2) + 420 * murK(w, 0.1, 1), { ex: 1 + 0.5 * e, loose: 4 + 60 * e, big: 1.6 - 1.4 * e, bh: 1 }); if (!fo) murMix(O, W, z, f0, 0.28, 0.5, murOrd('bf'), 10, 0); }
  if (w > 0.02) { const X = O.X, Y = O.Y, e = murK(w, 0.02, 0.5) * (1 - murK(w, 0.75, 1.5)); if (e > 0) for (let i = 0; i < MUR_N; i++) { X[i] += e * (CA[i] * 118 * R[i] - 10); Y[i] += e * (SA[i] * 84 * R[i] - 40 * H[i]); O.Z[i] *= 1 - 0.3 * e; } }
  if (w > 1.2) { murRest(W, t, 'knot', u, p); murMix(O, W, w, 1.3, 0.42, 0.52, murOrd('r'), 8, 0); }
}
// ---------------------------------------------------------------- letting go: it goes off like a shaken cloth, and then it's smoke
function murLooseAt(O, W, S, z, t, u, p) { murRest(O, t, S.from, u, p); murRest(W, t, 'cloud', u, p); murMix(O, W, z, 0.02, 0.3, 0.62, murOrd('r'), 58, -8); }
const MUR_DO = { spear: murSpearAt, hand: murHandAt, wall: murWallAt, bird: murBirdAt, loose: murLooseAt }, MUR_HOLD = { spear: 'spear', hand: 'hand', wall: 'wall', bird: 'knot', loose: 'cloud' };
// ---------------------------------------------------------------- how it comes: low and long out of where the sun is, over everybody's heads, and round
let MUR_AP = null; const MUR_AL = 2.9, murArP = u => (MUR_AP && MUR_AP.x === u.x ? MUR_AP.P : (MUR_AP = { x: u.x, P: murPath([[1300, 120], [900, 136], [690, 140], [600, 146], [500, 150], [400, 152], [300, 146], [212, 160], [150, 200], [150, 256], [214, 304], [320, 318], [430, 300], [u.x + 20, 236], [u.x + 20, u.y - 100], [u.x - 60, u.y - 126]]) }).P);
function murComesAt(O, W, z, t, u, p) { const P = murArP(u), e = murNear(P, u.x + 20, u.y - 100, 1480), k = lerp(clamp(z / 2.2, 0, 1), murOut(z, 0, 2.4, 1.6), 0.35), nr = murK(z, 0.2, 1.1); murFlow(O, t, P, murSt(), 560 + (e + 90 - 560) * k, 380, { ex: lerp(0.35, 1.05, nr), ez: 0.8 * nr, loose: lerp(5, 17, nr), big: lerp(-1.2, 0.5, nr), bh: 1 }); if (z > 1.75) murRest(W, t, murOn(u) ? 'knot' : 'cloud', u, p); murMix(O, W, z, 1.75, 0.5, 0.62, murOrd('r'), 14, 0); }
// ---------------------------------------------------------------- and that's where they are: M.O. M: what it remembers from one picture to the next
const MUR_SEEN = new WeakMap();
function murOf(v) { let M = MUR_SEEN.get(v); if (!M || M.F !== View.F) { M = { F: View.F, O: murNew(), W: murNew(), X: new Float32Array(MUR_N), Y: new Float32Array(MUR_N), DX: new Float32Array(MUR_N), DY: new Float32Array(MUR_N), VX: new Float32Array(MUR_N), VY: new Float32Array(MUR_N), key: null, t: null, dT: -9, hold: murOn(v.u) && !(View.F && View.F.act && View.F.act.actor === v.u) ? 'knot' : 'cloud', H: [] }; MUR_SEEN.set(v, M); } return M; }
// how far into its move it is: with the clock stopped when the picture is, and going on after the last hit
function murClock(v, a, t) { const T = View.dispTime ? View.dispTime(a, t) : t; if (!a.blows.length) return T - a.t0; const C = jgClock(v, a, t); return C.w >= 0 ? a.lastL - a.t0 + C.w : a.done && (a.move.tail || []).length ? Math.min(C.s, a.lastL - a.t0) : C.s; }
function murPlace(v, p, t) {
  const M = murOf(v), u = v.u, F = View.F, a = F && F.act && F.act.actor === u ? F.act : null, O = M.O, dt = M.t == null ? 0 : clamp(t - M.t, 0, 0.1), was = M.t != null && Math.abs(t - M.t) < 0.3; let key, z = 0; M.a = null;
  const ar = F && F.arrive && F.arrive[u.id], s = ar != null ? t - ar : 99, dead = v.fallT != null && t >= v.fallT ? t - (v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT || 0) : v.fallT) : -1;
  if (dead >= 0) { key = 'f'; if (M.key !== 'f') { M.FX = Float32Array.from(M.X); M.FY = Float32Array.from(M.Y); } murGoes(M, O, dead, t, u); }
  else if (a && a.sf && MUR_DO[a.sf.m]) { const S = a.sf; key = 'a' + a.t0; if (S.from == null) S.from = M.hold; z = murClock(v, a, t); M.a = a; M.z = z; MUR_DO[S.m](O, M.W, S, z, t, u, p); M.hold = MUR_HOLD[S.m]; const q = sfkShift(a, z); M.sh = q; if (q.x || q.y) { const X = O.X, Y = O.Y; for (let i = 0; i < MUR_N; i++) { X[i] += q.x; Y[i] += q.y; } } }
  else if (s < MUR_AL && s > -5) { key = 'r'; murComesAt(O, M.W, Math.max(0, s), t, u, p); M.hold = murOn(u) ? 'knot' : 'cloud'; }
  else { const on = murOn(u); if (!on) M.hold = 'cloud'; else if (u.broken || fxHelpless(u)) M.hold = 'lump'; else if (M.hold === 'cloud') M.hold = 'knot'; key = 'i' + M.hold; murRest(O, t, M.hold, u, p); }
  // it's changed its mind: they start from where they are
  if (M.key !== key) { if (M.key != null && was) { const X = O.X, Y = O.Y; for (let i = 0; i < MUR_N; i++) { M.DX[i] = M.X[i] - X[i]; M.DY[i] = M.Y[i] - Y[i]; } M.dT = t; } M.key = key; }
  if (t - M.dT < 1.5 && t >= M.dT) { const { R } = MUR_B, X = O.X, Y = O.Y, e = t - M.dT; for (let i = 0; i < MUR_N; i++) { const k = Math.exp(-e * (4.5 + 6 * R[i])) * (1 + e * (4.5 + 6 * R[i])); X[i] += M.DX[i] * k; Y[i] += M.DY[i] * k; } }
  if (dead < 0) murHoles(M, v, O, t, p);
  // which way they're really going
  if (dt > 0.002 && was) { const X = O.X, Y = O.Y, e = Math.min(1, dt * 26); for (let i = 0; i < MUR_N; i++) { const vx = (X[i] - M.X[i]) / dt, vy = (Y[i] - M.Y[i]) / dt; M.VX[i] += (vx - M.VX[i]) * e; M.VY[i] += (vy - M.VY[i]) * e; } } else if (!was) { M.VX.fill(0); M.VY.fill(0); }
  M.X.set(O.X); M.Y.set(O.Y); M.t = t; let cx = 0, cy = 0, n = 0; for (let i = 0; i < MUR_N; i += 12) { cx += clamp(O.X[i], -20, AW + 20); cy += O.Y[i]; n++; } M.cx = cx / n; M.cy = cy / n;
  // (whatever's thrown at it goes to where it is, and not to where it was standing: murState)
  const go = M.a && M.a.sf.m !== 'loose', f = 1 - Math.exp(-dt * (go ? 13 : 7)); if (!was || !M.off) M.off = { x: 0, y: 0 }; M.off.x += ((go ? M.cx - u.x : 0) - M.off.x) * f; M.off.y += ((go ? M.cy + 84 - u.y : 0) - M.off.y) * f; return M;
}
// ---------------------------------------------------------------- hit: there's a hole right through it, with sky in it, and it closes
function murHoles(M, v, O, t, p) {
  const h = v.hit; if (h && h.t0 !== M.hT && t >= h.t0) { M.hT = h.t0; const n = M.hN = (M.hN || 0) + 1, on = murOn(v.u), sh = M.hold, w = sh === 'cloud' ? 40 : sh === 'spear' ? 34 : 16, dy = sh === 'spear' ? 5 : sh === 'lump' ? 9 : 22; M.H.push({ x: v.x - 8 + (hash2(n, 1, 71) - 0.5) * 2 * w, y: v.y + (v.lift || 0) - (sh === 'lump' ? 46 : sh === 'cloud' ? 86 : 78) + (hash2(n, 2, 71) - 0.5) * 2 * dy, t0: h.t0, r: (on ? 19 : 25) + Math.min(9, (h.amp || 3) * 1.4), on, dir: View.dirOf(v.u) }); if (M.H.length > 5) M.H.shift(); }
  const X = O.X, Y = O.Y, Z = O.Z, { H, R, SA } = MUR_B; for (const q of M.H) {
    const s = t - q.t0, D = q.on ? 0.85 : 0.6; if (s < 0 || s > D) continue; const e = s < 0.06 ? s / 0.06 : s < 0.16 ? 1 : 1 - smooth((s - 0.16) / (D - 0.16)), r = q.r * e, b = q.r * 2.3, th = q.on ? 1 : 0.5, far = 46 * th * Math.min(1, s / 0.12) * (1 - smooth(clamp((s - 0.12) / (D - 0.12), 0, 1))); if (r < 0.3 && far < 0.3) continue;
    for (let i = 0; i < MUR_N; i++) { const dx = X[i] - q.x, dy = Y[i] - q.y; if (dx > b || dx < -b || dy > b || dy < -b) continue; const d = Math.sqrt(dx * dx + dy * dy); if (d >= b) continue; const k = (r + d * (b - r) / b) / (d < 1 ? 1 : d), g = 1 - d / b; X[i] = q.x + dx * k + far * g * (0.5 + H[i]) * (H[i] > 0.35 ? 1 : 0.1); Y[i] = q.y + dy * k + far * g * SA[i] * 0.7 * R[i]; Z[i] += g * 0.8 * e; }
  }
  if (p.am > 0 && murOn(v.u)) { const w = p.am, x0 = v.u.x, X1 = O.X; for (let i = 0; i < MUR_N; i++) { const s = murS((X1[i] - x0) * 0.09 + t * 11 + 90); X1[i] += s * 1.3 * w; Z[i] += 0.7 * s * w; } }          // (somebody's pointing something at it: a shiver goes through it, front to back)
}
// ---------------------------------------------------------------- beaten: there's nobody telling them what to be. It comes apart, and they go, all different ways, out over the water
function murGoes(M, O, z, t, u) {
  const { U, V, R, Q, H, CA, SA } = MUR_B, X = O.X, Y = O.Y, x0 = u.x, y0 = u.y - 80; for (let i = 0; i < MUR_N; i++) {
    const fx = M.FX[i], fy = M.FY[i], w = Math.max(0, z - 0.34 - 0.75 * R[i]), sg = Math.sin(Math.PI * Math.min(1, z / 0.5)) * 6, a = -0.5 - 1.7 * H[i] + 0.3 * SA[i], v = 60 + 250 * w + 90 * Q[i], s = w * v, dn = Q[i] > 0.985 ? 1 : 0, ca = Math.cos(a), sa = Math.sin(a), tw = 10 * Math.sin(w * 5 + i) * Math.min(1, w);
    if (dn) { X[i] = fx + 14 * Math.sin(z * 2.6 + i) * Math.min(1, z); Y[i] = fy + sg + 26 * z * (0.6 + H[i]); O.A[i] = Math.cos(z * 3 + i); O.B[i] = Math.sin(z * 3 + i); } else { X[i] = fx + (fx - x0) * 0.24 * smooth(Math.min(1, z / 0.6)) + ca * s * 1.2 - sa * tw; Y[i] = fy + (fy - y0) * 0.2 * smooth(Math.min(1, z / 0.6)) + sg + sa * s * 0.8 + ca * tw; O.A[i] = ca * 2; O.B[i] = sa * 2; }
    O.Z[i] = 2.4 - Math.min(1.3, w) + 0.6 * R[i]; O.K[i] = 0;
  }
}

// ================================================================ PUTTING THEM ON THE STAGE
// a bird that size, pointing that way: which pixels. [16 ways][9 sizes][3 beats of its wings]
const MUR_NZ = 9, MUR_TK = (() => { const T = []; for (let d = 0; d < 16; d++) { const a = d / 16 * TAU, c = Math.cos(a), s = Math.sin(a); for (let n = 0; n < MUR_NZ; n++) for (let f = 0; f < 3; f++) { const P = new Set(), L = [0.6, 1.4, 2.2, 3.1, 4.1, 5.2, 6.4, 7.6, 9][n], put = (x, y) => P.add(Math.round(y) * MUR_W + Math.round(x)); for (let q = 0; q <= L; q += 0.5) { put(c * (q - L / 2), s * (q - L / 2)); if (n > 4 && q > 1 && q < L - 1) put(c * (q - L / 2) - s, s * (q - L / 2) + c); } if (n > 1 && f) { const e = f === 1 ? 1 : -1, k = n > 6 ? 4 : n > 4 ? 3 : n > 3 ? 2 : 1; for (let q = 1; q <= k; q++) { put(-s * e * q - c * q * 0.7, c * e * q - s * q * 0.7); if (n > 4) put(-s * e * q - c * (q * 0.7 + 1), c * e * q - s * (q * 0.7 + 1)); } if (n > 3) put(s * e - c * 0.6, -c * e - s * 0.6); } T.push(Int32Array.from(P)); } } return T; })();
const MUR_C1 = ['#010208', '#03040c', '#070917', '#0e1126', '#1c1c3a'].map(PK), MUR_C0 = ['#10142c', '#1c2244', '#2c345e', '#424c80', '#5e689c'].map(PK), MUR_LT = ['#8c5468', '#c07c70', '#f0a878', '#ffd0a0'].map(PK), MUR_FC = { revive: '#ffe28a', bless: '#fff0b0', haste: '#8ce0ff', protect: '#9cc0ff', regen: '#8cf0a0', shell: '#d8a4ff' };
const MUR_CELL = 7, MUR_GW = Math.ceil(MUR_W / MUR_CELL) + 5, MUR_GH = Math.ceil(MUR_H / MUR_CELL) + 5, MUR_D = new Float32Array(MUR_GW * MUR_GH), MUR_E = new Uint8Array(MUR_GW * MUR_GH), MUR_SK = new Uint8Array(MUR_GW * MUR_GH);
const murPad = () => { const c = document.createElement('canvas'), m = new ImageData(MUR_W, MUR_H); return { c, g: c.getContext('2d'), m, b: new Uint32Array(m.data.buffer), y0: 0, y1: 0 }; };
const murMixC = (L, d) => { if (!d) return L; const [r, g, b] = hexRGB(d.color), a = d.a; return L.map(c => packRGB(Math.round(lerp(c & 255, r, a)), Math.round(lerp((c >> 8) & 255, g, a)), Math.round(lerp((c >> 16) & 255, b, a)))); };
const murLerpC = (a, b, k) => packRGB(Math.round(lerp(a & 255, b & 255, k)), Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)), Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, k)));
// lays the birds of M down. fr: the picture for those in front; bk: for those behind whoever's in its hand, and what the water shows of it
const MUR_WET = { f: null, m: null }, murWet = (x, y) => { const F = Stage.field; if (MUR_WET.f !== F) { MUR_WET.f = F; MUR_WET.m = new Uint8Array((MUR_W >> 1) * MUR_H); } const i = y * (MUR_W >> 1) + (x >> 1), q = MUR_WET.m[i]; return q ? q === 2 : (MUR_WET.m[i] = A6_WET[F].on((x & ~1) + MUR_X0, y + MUR_Y0) > 0 ? 2 : 1) === 2; };
function murLay(M, fr, bk, o) {
  const { X, Y, A, B, Z, K } = M.O, { R, Q, H } = MUR_B, { VX, VY } = M, g = MUR_D, ls = o.one >= 1 ? 0 : 1 - o.one, C1 = murMixC(!ls ? MUR_C1 : ls >= 1 ? MUR_C0 : MUR_C1.map((c, i) => murLerpC(c, MUR_C0[i], ls)), o.tint), LT = murMixC(MUR_LT, o.tint), F = fr.b, D = bk ? bk.b : null, W = MUR_W, HH = MUR_H, t = o.t, GW = MUR_GW; g.fill(0);
  for (const q of bk ? [fr, bk] : [fr]) { if (q.y1 > q.y0) q.b.fill(0, q.y0 * W, q.y1 * W); q.y0 = HH; q.y1 = 0; }
  for (let i = 0; i < MUR_N; i++) { const x = X[i] - MUR_X0, y = Y[i] - MUR_Y0; if (x < 0 || y < 0 || x >= W || y >= HH) continue; g[((y / MUR_CELL) | 0) * GW + ((x / MUR_CELL) | 0)] += Z[i]; }
  // where the light gets at it: a side of it with nothing beyond it, toward the sun
  for (let j = 1; j < MUR_GH - 1; j++) for (let i = 0; i < GW - 3; i++) { const c = j * GW + i, d = g[c]; if (d < 1) { MUR_E[c] = 0; MUR_SK[c] = 0; continue; } const r = g[c + 1] + g[c + 1 - GW] * 0.35, k = 1 - r / (d * 0.9); MUR_E[c] = k > 0 && d > 10 ? Math.min(255, k * 255) : 0; MUR_SK[c] = d > 34 ? 0 : d > 20 ? 1 : d > 10 ? 2 : 3; }
  let y0 = HH, y1 = 0, x0 = W, x1 = 0, b0 = HH, b1 = 0, c0 = W, c1 = 0; const wet = bk && o.wl != null, wl = o.wl - MUR_Y0, lit = o.lit == null ? 1 : o.lit, near = 9;
  for (let i = 0; i < MUR_N; i++) {
    const fx = X[i] - MUR_X0, fy = Y[i] - MUR_Y0; if (fx < near || fy < near || fx >= W - near || fy >= HH - near) continue; const x = fx + 0.5 | 0, y = fy + 0.5 | 0, c = ((fy / MUR_CELL) | 0) * GW + ((fx / MUR_CELL) | 0);
    const vx = VX[i] * 0.02, vy = VY[i] * 0.02, dx = A[i] + vx, dy = B[i] + vy, sp = vx * vx + vy * vy, ad = Math.abs(dx), bd = Math.abs(dy); let d;          // (which sixteenth of the way round)
    { const mn = ad < bd ? ad : bd, mx = ad < bd ? bd : ad, r = mn / (mx + 1e-6), q = r < 0.199 ? 0 : r < 0.668 ? 1 : 2; d = ad >= bd ? q : 4 - q; if (dx < 0) d = 8 - d; if (dy < 0) d = (16 - d) & 15; }
    let n = Z[i] - 1 + (sp > 30 ? 1.6 : sp > 8 ? 0.8 : 0) + 0.5 | 0; if (n < 0) n = 0; else if (n > MUR_NZ - 1) n = MUR_NZ - 1; const f = (t * (9 + 4 * R[i]) + i * 0.37) % 3 | 0, T = MUR_TK[(d * MUR_NZ + n) * 3 + f], h = H[i]; let col = C1[Math.min(4, MUR_SK[c] + (h > 0.72 ? 1 : 0) + (h > 0.93 ? 1 : 0))];
    const e = MUR_E[c] * lit; if (e > 90 && Q[i] * 255 < e * 0.62) col = LT[Math.min(3, (R[i] * 3.2 * (0.5 + e / 400)) | 0)];
    // spread out, they turn one after another, and each one's got the light on it as it does: it goes through all of them in a band
    if (ls && R[i] < 0.5 * ls * lit) { const b = murS(fx * 0.03 + fy * 0.021 - t * 2.3 + 0.9 * murS(fy * 0.045 + t)) - 0.2; if (b > 0 && R[i] < b * 0.62 * ls * lit) col = LT[Math.min(3, (b * 3.4 * (0.45 + h)) | 0)]; }
    if (o.got && i % 397 < o.got.length) col = o.got[i % 397];
    const bu = K[i] && D ? D : F, at = y * W + x; for (let j = 0; j < T.length; j++) bu[at + T[j]] = col;
    if (bu === F) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; } else { if (y < b0) b0 = y; if (y > b1) b1 = y; if (x < c0) c0 = x; if (x > c1) c1 = x; }
    if (wet && (i & 1)) { const yy = (wl + (wl - fy) * 0.4) | 0; if (yy > wl - 40 && yy < HH - near && murWet(x, yy)) { const xx = (x + 2.2 * murS(yy * 0.7 + t * 2.4 + 60)) | 0; if (((yy * 7 + ((t * 3) | 0)) & 7) > 1) { D[yy * W + xx] = 0x70200c06; D[yy * W + xx + 1] = 0x70200c06; if (yy < b0) b0 = yy; if (yy > b1) b1 = yy; if (xx < c0) c0 = xx; if (xx > c1) c1 = xx; } } }
  }
  fr.y0 = Math.max(0, y0 - near); fr.y1 = Math.min(HH, y1 + near + 1); fr.x0 = Math.max(0, x0 - near); fr.x1 = Math.min(W, x1 + near + 1); if (bk) { bk.y0 = Math.max(0, b0 - near); bk.y1 = Math.min(HH, b1 + near + 1); bk.x0 = Math.max(0, c0 - near); bk.x1 = Math.min(W, c1 + near + 1); }
}
const murUp = q => { const w = Math.max(1, q.x1 - q.x0), h = Math.max(1, q.y1 - q.y0); if (q.c.width !== MUR_W || q.c.height !== MUR_H) { q.c.width = MUR_W; q.c.height = MUR_H; } else q.g.clearRect(0, 0, MUR_W, MUR_H); if (q.y1 > q.y0 && q.x1 > q.x0) q.g.putImageData(q.m, -q.x0, -q.y0, q.x0, q.y0, w, h); return { w, h }; };
// the one with nobody to ask: a picture for its card, the turn order and the book. All of it as one bird, small, with its eye open
function murPicture(st) {
  const M = { O: murNew(), VX: new Float32Array(MUR_N), VY: new Float32Array(MUR_N) }, s = 0.34, fr = murPad(); murOne(M.O, 1.2, { x: 300, y: 150, s, L: () => 9, R: () => -9 }); for (let i = 0; i < MUR_N; i++) { M.O.X[i] = Math.round(M.O.X[i]); M.O.Z[i] = 1.4 + 0.24 * M.O.Z[i]; } murLay(M, fr, null, { one: 1, t: 0.4, lit: 0.8 }); const w = fr.x1 - fr.x0, h = fr.y1 - fr.y0, c = st.c || (st.c = document.createElement('canvas')), E = [300 + (170 - MUR_CX) * MUR_G * s - MUR_X0 - fr.x0, 150 + (98 - MUR_CY) * MUR_G * s - MUR_Y0 - fr.y0];
  c.width = w * 4; c.height = h; const g = st.g = c.getContext('2d'); g.putImageData(fr.m, -fr.x0, -fr.y0, fr.x0, fr.y0, w, h); for (const [x, y, q, k] of [[-3, -1, 7, '#04050c'], [-3, 0, 7, '#04050c'], [-2, 0, 4, '#ff9850'], [-2, 1, 4, '#ffb070'], [-1, 0, 2, '#fff4d0'], [-3, 2, 7, '#04050c']]) { g.fillStyle = k; g.fillRect(Math.round(E[0]) + x, Math.round(E[1]) + y, q, 1); } st.w = w; st.h = h; st.ox = -Math.round(w / 2); st.oy = -146; st.drawn = 1; ART.flock.face = { x: Math.round(E[0]) + st.ox, y: Math.round(E[1]) + 1 + st.oy, size: 44 }; return st;
}
function murDraw(p, st, d = {}) {
  const v = st.murV; if (!v || !View.F || p.tq == null) return murPicture(st); const t = View.F.t, M = murPlace(v, p, t), dark = typeof murDusk === 'function' ? murDusk(t) : 0; if (!M.fr) { M.fr = murPad(); M.bk = murPad(); } const wet = typeof A6_WET !== 'undefined' && A6_WET[Stage.field] && v.fallT == null;
  let got = null; if (v.u.murGot && v.u.murGot.length) { got = v.u.murGot.filter(id => (id === 'bless' ? v.u.bless > 0 : id === 'haste' ? v.u.haste > 0 : fxHas(v.u, id))).map(id => PK(MUR_FC[id] || '#ffffff')); if (!got.length) got = null; }
  M.one = clamp((M.one == null ? (murOn(v.u) ? 1 : 0) : M.one) + (murOn(v.u) || M.a && M.a.sf.m !== 'loose' ? 0.06 : -0.05), 0, 1);
  murLay(M, M.fr, M.bk, { one: M.one, tint: d.tint, t, got, wl: wet ? v.u.y + 8 : null, lit: 1 - 0.55 * dark }); if (typeof murEye === 'function') murEye(M, v, t);
  murUp(M.bk); const { w, h } = murUp(M.fr), f = M.fr; st.c = f.c; st.g = f.g; st.w = w; st.h = h; st.ox = MUR_X0 + f.x0 - Math.round(v.x); st.oy = MUR_Y0 + f.y0 - Math.round(v.y + (v.lift || 0)); st.drawn = (st.drawn || 0) + 1; return st;
}
// ================================================================ and as one of the fighters
const murP = edgPoser(Object.assign({}, EDG_STAND, { wk: 0, wg: 0, hid: 0, roll: 0, piv: 40, lean: 0, tip: 0, drop: 0, am: 0, dk: 0, hu: 0 })), MUR_POSES = { idle: murP({}), guard: murP({ am: 1 }), hurt: murP({ hu: 1 }), daze: murP({ dk: 1 }), on: murP({}) };
ARRIVE.flock = { len: MUR_AL, there: false, cam: { z: 0, dx: -110, dy: -40 }, keys: [[0, 'on', 0], [2, 'on', 0], [MUR_AL, 'idle', 0.4]], cues: [[0.05, (V, v, t) => { Sfx.play('murPass', 0, { L: 2.1 }); }], [1.75, () => Sfx.play('murTurn', 0, { g: 0.8 })]] };
FALL.flock = { len: 2.7, lie: 0.1, keys: [[0, 'hurt', 0.06, 'out'], [0.5, 'on', 0.4], [2.7, 'on', 0]], cues: [[0.02, () => Sfx.play('murBreak', 0)], [0.4, () => Sfx.play('murGo', 0)]] };
a6Art('flock', 1, MUR_POSES, () => {}, { rim: '#ffd8b0', piv: 40, hitY: 84, hitX: 4, stride: 400, smooth: { hold: {} },
  state(v, p, t, a) {
    p.tq = Math.round(t * 240); p.fl = 0; v.flip = false; v.st.murV = v;          // (it's drawn the way round it is: the light's on the side the sun's on)
    v.shK = 0; if (v.a6R) v.a6R.L.length = 0;
    // it's in front of everybody while it's on them, and where it stands when it isn't
    const S = a && a.sf, on = S && MUR_DO[S.m] && S.m !== 'loose'; if (on || (View.F && View.F.arrive && t - (View.F.arrive[v.u.id] ?? -99) < MUR_AL)) v.ord = { t, y: 9e3 }; if (v.fallT != null) v.ord = { t, y: 9e3 };
    if (typeof murState === 'function') murState(v, p, t, a);
  },
  art: { tall: 150, camTall: 170, wide: 96, front: 34, mass: 1, face: { x: -30, y: -90, size: 40 }, hurt: (h, p) => ({ hu: 1 }) } });
ART.flock.draw = (p, st, d) => murDraw(p, st, d);
