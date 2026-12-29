'use strict';
// SUNFALL (2026-12-26, a hunt with hawks and a longer fall 2026-12-27, painted again as a night with fire for its only light 2026-12-27; docs/plan/89-pair-moves-storm.md):
// Ash and Tess. He cuts her arrows into hawks, the hawks hunt, and in the end they are one bird and he rides it down. Built on js/pairkit.js, with the enemies on their feet
// (js/pairfoes.js). js/duo-sunfall-sky.js (clock, colours, clouds) and js/duo-sunfall-bird.js (everything over the clouds) come before this one. This file: the hawks, the hunt,
// the fall off the rock, afterwards, and the move
// the rock behind her, that he comes down on

// ---------------------------------------------------------------- her arrows, and hits
// one arrow on its way, with the air it has torn behind it. f(u): where its point is, u 0 .. 1 over its flight; o: len, thick, drag
function sflShot(q, T, t0, t1, f, o = {}) {
  const u = (T - t0) / (t1 - t0); if (u < 0 || u > (o.end || 1)) return; const a = f(u), b = f(Math.max(0, u - 0.03)), L = o.len || 34, l = Math.hypot(a[0] - b[0], a[1] - b[1]), dx = l > 0.3 ? (a[0] - b[0]) / l : o.dx || 1, dy = l > 0.3 ? (a[1] - b[1]) / l : o.dy || 0, C = ['#1a2c38', '#3c5a5c', '#8aa08c'];
  for (const [n, k, m] of [[-2.5, 1, 1], [2.5, 0, 1], [0, 2, 0.6]]) for (let i = 0; i < 16; i++) { const v = u - (o.drag || 0.045) * (i * 0.55 + 1) * m; if (v < 0) break; const p = f(v), w = i < 5 ? 2 : 1; if (hash2(i, k, 915) < i / 20) continue; Duo.rect(q, p[0] - dx * L * 0.8 - dy * n * (1 + i * 0.1), p[1] - dy * L * 0.8 + dx * n * (1 + i * 0.1), 3 + 4 * hash2(i, k, 916), w > 1 && !n ? 2 : 1, C[k]); }
  const S = sflBegin(); sflArrow(S, o.R ? Duo.ramp(o.R) : null, a[0], a[1], dx, dy, L, o.thick || 1); sflEnd(q, S, Duo.hex('#070a12'));
}
// an arrow by its point and the way it goes, painted dot by dot: a leaf of steel with a ridge down it, sinew, dark wood, three pale feathers with a green thread at each end
// of them, a nock. m: how thick. o: half (1 or -1: only that side of it, cut lengthways, with the cut face burning), t, burn (0 .. 1: how much of it the fire has eaten), hot
const SFH_ARW = ['#161a22', '#2a3642', '#54686f', '#8fa2a0', '#c8d4c4', '#241410', '#4a2a1a', '#7a4c2c', '#a8743e', '#b8a684', '#343c3e', '#5c6660', '#8c9486', '#6aa054'], SFH_COAL = ['#3a0c10', '#7a1a14', '#c43c18', '#f07a24', '#ffb850', '#ffe8a8'];
function sflArrow(S, R, x, y, dx, dy, L, m = 1, lit, o = {}) {
  const C = Duo.ramp(SFH_ARW), K = Duo.ramp(SFH_COAL), W = S.W, D = S.D, blk = R && R[0] === R[7] ? R[0] : 0, wd = 5.2 * m, X = x + 8, Y = y + 8, ex = X - dx * L, ey = Y - dy * L, x0 = Math.max(1, Math.floor(Math.min(X, ex) - wd - 2)), x1 = Math.min(W - 2, Math.ceil(Math.max(X, ex) + wd + 2)), y0 = Math.max(1, Math.floor(Math.min(Y, ey) - wd - 2)), y1 = Math.min(S.H - 2, Math.ceil(Math.max(Y, ey) + wd + 2)), hl = 10.5 * m, t = o.t || 0;
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const px = i + 0.5 - X, py = j + 0.5 - Y, s = -(px * dx + py * dy), n = -px * dy + py * dx, A = Math.abs(n), sd = (n < 0) === (dx >= 0 || Math.abs(dy) > 0.9) ? 1 : -1; if (s < -0.5 || s > L + 1) continue; let c = -1, face = false; if (o.half) { if (n * o.half < -0.9 * m) continue; face = n * o.half < 0.75 * m; }
    if (s < hl) { const u = s / hl, w = (u < 0.62 ? 3.7 * Math.sin(Math.min(1, u / 0.62) * 1.45) : u < 0.8 ? 3.7 - (u - 0.62) * 5 : 1.5) * m; if (A <= w) c = A < 0.55 * m ? 4 : A > w - 0.8 ? (sd > 0 ? 2 : 0) : sd > 0 ? 3 : 1; }
    else if (s < hl + 4.5 * m) { if (A <= 1.35 * m) c = (Math.floor(s / 1.2) & 1) ? 9 : 6; }
    else if (s > L - 15 * m && s < L - 2 && !lit) { const u = (s - L + 15 * m) / (13.5 * m), w = (0.9 + 3 * Math.max(0, u) ** 0.75) * m * (u > 0.88 ? 1 - (u - 0.88) * 4 : 1); if (A < 0.95 * m) c = sd > 0 ? 8 : 6; else if (A <= w) { const b = ((s - A * 1.1 + 90) % (3.2 * m)) / m; c = b < 0.8 ? 10 : A > w - 0.9 ? (sd > 0 ? 11 : 10) : sd > 0 ? 12 : 11; } if ((u < 0.09 || u > 0.93) && A < 1.7 * m) c = 13; }
    if (c < 0 && s >= hl && s <= L && A <= 1.05 * m) c = s > L - 2 ? 5 : A > 0.55 * m ? (sd > 0 ? 7 : 5) : (sfnNz(s * 0.05, 3) > 0.6 ? 7 : 6) + (sd > 0 ? 1 : 0); if (c < 0) continue; let k = blk || C[c];
    if (o.half) { const e = sfnNz(s * 0.02 + 4, n * 0.02 + 7) * 0.6 + 0.4 * Math.abs(s / L - 0.5) * 2 - (o.burn || 0); if (e < 0) continue; if (e < 0.09) k = K[clamp(Math.floor(5 - e * 45), 1, 5)]; else if (face) k = K[clamp(Math.floor(1.6 + 3.2 * (o.hot == null ? 1 : o.hot) * sfnNz(s * 0.03 - t * 2.4, 9) + 1.4 * (o.hot || 0)), 0, 5)]; else if (o.hot > 0.3 && A < 2.4 * m && c > 4) k = K[clamp(Math.floor(3 * o.hot - A * 0.6), 0, 3)]; }
    D[j * W + i] = k; if (i < S.x0) S.x0 = i; if (i > S.x1) S.x1 = i; if (j < S.y0) S.y0 = j; if (j > S.y1) S.y1 = j;
  }
}
// a hit: one torn shape out of the far side of them. Her arrows tear out leaf blades, his fire tears out forked tongues. They start in the wound, fly clear of it and thin away in a quarter of a second
const SFL_PUFF = ['#4a1012', '#8e2416', '#c8461a', '#ee7424', '#ffa03c', '#ffc866'];
function sflBlade(q, x, y, a, r0, len, w, bend, C) {
  const N = 9, ca = Math.cos(a), sa = Math.sin(a), at = (u, m) => { const l = r0 + len * u, b = bend * u * u * len, W = w * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9) ** 0.75) * m; return [x + ca * l - sa * (b + W), y + sa * l + ca * (b + W)]; };
  const strip = (lo, hi, u0, u1, c) => { const A = [], B = []; for (let i = 0; i <= N; i++) { const u = lerp(u0, u1, i / N); A.push(at(u, lo)); B.unshift(at(u, hi)); } Duo.poly(q, A.concat(B), c); };
  strip(-1.4, 1.4, 0, 1, C[0]); strip(-1, 1, 0.03, 0.96, C[1]); strip(-1, 0.1, 0.05, 0.93, C[3]); if (w > 2) strip(-1, -0.5, 0.2, 0.8, C[4]);
}
// a lick of fire: white-yellow at its root, red and split at its tip, bending along its length. Each tone is a shorter, thinner lick inside the last
function sflLick(q, x, y, a, r0, len, w, bend, t, seed) {
  const N = 14, ca = Math.cos(a), sa = Math.sin(a);
  for (const [m, l, c] of [[1.3, 1.05, '#4a1012'], [1, 1, '#a82a16'], [0.8, 0.84, '#e25a1c'], [0.56, 0.64, '#ff9a34'], [0.3, 0.42, '#ffe08a']]) {
    const A = [], B = []; for (let i = 0; i <= N; i++) { const u = i / N, d = r0 + len * l * u, wv = Math.sin(u * 7 - t * 26 + seed) * u * w * 0.55, b = bend * u * u * len * l + wv, r = w * m * (0.55 + 0.45 * Math.min(1, u * 5)) * (1 - u) ** 0.7, n = u > 0.25 && u < 0.95 ? (hash2(i, seed, 81 + (t * 15 | 0)) - 0.4) * w * 0.7 * m : 0; A.push([x + ca * d - sa * (b - r - n), y + sa * d + ca * (b - r - n)]); B.unshift([x + ca * d - sa * (b + r), y + sa * d + ca * (b + r)]); } Duo.poly(q, A.concat(B), c); }
}
function sflHit(q, x, y, a, d, R = SFL_PUFF, size = 1, seed = 1, round = false) {
  if (d < 0 || d > 0.26) return; d = Math.floor(d * 30 + 0.01) / 30; const fire = R === SFL_PUFF, k = 1 - (1 - d / 0.26) ** 2.6, out = smooth(clamp((d - 0.05) / 0.2, 0, 1)), n = round ? 11 : fire ? 5 : 7, side = seed % 2 ? 1 : -1, C = [R[0], R[1], R[2], R[3], '#dcf08c'];
  const L = []; for (let i = 0; i < n; i++) { const h = hash2(i, seed, 761), h2 = hash2(i, seed, 762), v = i / (n - 1) * 2 - 1; L.push({ e: round ? (i + h2 * 0.6) / n * TAU : a + v * (fire ? 0.62 : 0.95) + (h2 - 0.5) * 0.34, big: (round ? 0.7 : 1 - 0.5 * Math.abs(v + (h - 0.5) * 0.7)) * (0.6 + 0.7 * h), b: v * 0.5 + (h2 - 0.5) * 0.4, i }); }
  L.sort((p, r) => p.big - r.big); for (const t of L) { const r0 = (3 + 40 * k * k) * size, len = (14 + (fire ? 78 : 52) * k * (1 - 0.3 * out)) * t.big * size; if (fire) sflLick(q, x, y, t.e, r0, len, 7 * t.big * size * (1 - 0.94 * out), side * (0.25 + 0.5 * k), d, t.i * 3 + seed); else sflBlade(q, x, y, t.e, r0 + 6 * t.big, len, 4.2 * t.big * size * (1 - 0.92 * out), t.b * (0.5 + k), C); }
}

// ---------------------------------------------------------------- a hawk
// Made of fire: a small hot body with a dark hood and a pale throat, an arm to each wing that is nearly white along its front edge, and behind it feather after
// feather, each hot at its root and burnt almost black at its end, the finger feathers going off as licks of their own. A real bird underneath: shoulder, wrist,
// fingers that spread and bend up on the way down and shut on the way up, a tail that fans, legs that swing forward to strike, a head that stays level
const SFH_FIRE = ['#1a0710', '#3e0b16', '#741618', '#ac2a18', '#dc5019', '#f68428', '#ffb64a', '#ffdf94'], SFH_FAR = ['#12060f', '#260915', '#430f1a', '#68191b', '#92301b', '#bd5220', '#e07c30', '#f6a64e'];
const SFH_B = { W: 560, H: 560, D: null };
function sfhSheet(R) {
  const S = SFH_B; if (!S.D) { S.c = document.createElement('canvas'); S.c.width = S.W; S.c.height = S.H; S.g = S.c.getContext('2d', { willReadFrequently: true }); S.im = S.g.createImageData(S.W, S.H); S.D = new Uint32Array(S.im.data.buffer); S.x0 = 0; S.y0 = 0; S.x1 = S.W - 1; S.y1 = S.H - 1; }
  for (let y = Math.max(0, S.y0 - 2); y <= Math.min(S.H - 1, S.y1 + 2); y++) S.D.fill(0, y * S.W + Math.max(0, S.x0 - 2), y * S.W + Math.min(S.W, S.x1 + 3)); S.x0 = S.W; S.y0 = S.H; S.x1 = -1; S.y1 = -1; S.R = Duo.ramp(R); S.top = R.length - 1; S.up = 0; return S;
}
// a strip along points [x, y, half its width]: f(u along it 0 .. 1, e across it, w half its width there, x, y) gives a tone, or less than nothing for none
function sfhStrip(S, P, f) {
  const n = P.length - 1, W = S.W, H = S.H, D = S.D, R = S.R, top = S.top, up = S.up;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[i + 1], X = b[0] - a[0], Y = b[1] - a[1], L = Math.hypot(X, Y); if (L < 0.05) continue; const ax = X / L, ay = Y / L, M = Math.max(a[2], b[2], 0.6) + 0.6, lo = i ? -0.7 : 0, hi = i < n - 1 ? L + 0.7 : L;
    const xa = Math.max(1, Math.floor(Math.min(a[0], b[0]) - M)), xb = Math.min(W - 2, Math.ceil(Math.max(a[0], b[0]) + M)), ya = Math.max(1, Math.floor(Math.min(a[1], b[1]) - M)), yb = Math.min(H - 2, Math.ceil(Math.max(a[1], b[1]) + M)); if (xa > xb || ya > yb) continue; if (xa < S.x0) S.x0 = xa; if (xb > S.x1) S.x1 = xb; if (ya < S.y0) S.y0 = ya; if (yb > S.y1) S.y1 = yb;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const dx = x + 0.5 - a[0], dy = y + 0.5 - a[1], s = dx * ax + dy * ay; if (s < lo || s > hi) continue; const k = s < 0 ? 0 : s > L ? 1 : s / L, w = a[2] + (b[2] - a[2]) * k, e = dy * ax - dx * ay; if ((e < 0 ? -e : e) > (w < 0.55 ? 0.55 : w)) continue; const c = f((i + k) / n, e, w, x, y); if (c < 0) continue; const j = c + up + (bayer(x, y) - 0.5) * 0.3; D[y * W + x] = R[j < 0 ? 0 : j > top ? top : j | 0]; }
  }
}
function sfhPoly(S, P, c) { let a = 1e9, b = -1e9; for (const p of P) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; } a = Math.max(1, Math.ceil(a - 0.5)); b = Math.min(S.H - 2, Math.floor(b - 0.5)); const n = P.length, C = S.R[clamp(Math.floor(c + S.up), 0, S.top)]; for (let y = a; y <= b; y++) { const Y = y + 0.5, X = []; for (let i = 0; i < n; i++) { const p = P[i], r = P[(i + 1) % n]; if ((p[1] <= Y) !== (r[1] <= Y)) X.push(p[0] + (Y - p[1]) / (r[1] - p[1]) * (r[0] - p[0])); } X.sort((m, k) => m - k); for (let i = 0; i + 1 < X.length; i += 2) { const x0 = Math.max(1, Math.round(X[i])), x1 = Math.min(S.W - 1, Math.round(X[i + 1])); if (x1 > x0) { S.D.fill(C, y * S.W + x0, y * S.W + x1); if (x0 < S.x0) S.x0 = x0; if (x1 > S.x1) S.x1 = x1; if (y < S.y0) S.y0 = y; if (y > S.y1) S.y1 = y; } } } }
// how it holds its wings. a1 the arm up or down, a2 the hand, s1 the arm forward, s2 the hand back, sp the fingers spread, ch how deep the wing is, ar how long,
// be the ends bent up (or down), fan the tail, legs let down
const SFL_HP = {
  up0: { a1: 56, a2: 74, s1: 14, s2: 6, sp: 1, ch: 1, be: -3, fan: 0.3 }, dn1: { a1: 40, a2: 52, s1: 22, s2: -4, sp: 1.08, ch: 1.04, be: 6, fan: 0.55 }, dn2: { a1: 8, a2: 14, s1: 26, s2: -4, sp: 1.14, ch: 1.08, be: 11, fan: 0.7 }, dn3: { a1: -24, a2: -26, s1: 24, s2: 2, sp: 1.08, ch: 1.02, be: 10, fan: 0.6 },
  up1: { a1: -26, a2: -56, s1: 16, s2: 34, sp: 0.6, ch: 0.9, be: -5, fan: 0.4 }, up2: { a1: 0, a2: -58, s1: 16, s2: 54, sp: 0.36, ch: 0.84, be: -7, fan: 0.25 }, up3: { a1: 30, a2: -18, s1: 14, s2: 56, sp: 0.36, ch: 0.86, be: -7, fan: 0.2 }, up4: { a1: 50, a2: 40, s1: 12, s2: 34, sp: 0.64, ch: 0.94, be: -5, fan: 0.25 },
  glide: { a1: 12, a2: 4, s1: 20, s2: 12, sp: 1.06, ch: 1.04, be: 7, fan: 0.6 }, stoop: { a1: 16, a2: -2, s1: 30, s2: 88, sp: 0.04, ch: 0.62, ar: 0.62, be: 0, fan: 0.03 }, half: { a1: 24, a2: 8, s1: 34, s2: 64, sp: 0.34, ch: 0.84, ar: 0.9, be: 0, fan: 0.15 },
  claw: { a1: 48, a2: 72, s1: -6, s2: 26, sp: 1.2, ch: 1.06, be: 4, fan: 1, legs: 1 }, claw2: { a1: 26, a2: 50, s1: 6, s2: 14, sp: 1.2, ch: 1.06, be: 8, fan: 1, legs: 1 }, sit: { a1: -58, a2: -70, s1: -6, s2: 84, sp: 0.04, ch: 0.7, ar: 0.62, be: 0, fan: 0.1, legs: 0.35 },
};
const SFL_BEAT = ['up0', 'dn1', 'dn2', 'dn3', 'up1', 'up2', 'up3', 'up4'];
// two of those ways, k of the way from one to the other
const sfhMix = (a, b, k) => { const A = SFL_HP[a] || a, B = SFL_HP[b] || b, o = {}; for (const n of ['a1', 'a2', 's1', 's2', 'sp', 'ch', 'be', 'fan']) o[n] = lerp(A[n], B[n], k); o.ar = lerp(A.ar || 1, B.ar || 1, k); o.legs = lerp(A.legs || 0, B.legs || 0, k); return o; };
// painted at (X, Y) on the sheet. yaw: 0 side on, 90 coming at us; pitch: nose up; roll. o: gb how much of its body there is, gw of its arms, gf of its feathers
// (all 0 .. 1, for when it's only just being made), v its flicker, look: how far its head is turned, wind [x, y]: which way its fire goes
function sfhBird(S, X, Y, sc, pose, yaw, pitch, roll, o = {}) {
  const p = typeof pose === 'string' ? SFL_HP[pose] : pose, yw = yaw * D2R, pt = pitch * D2R, rl = roll * D2R, cp = Math.cos(pt), sp = Math.sin(pt), cy = Math.cos(yw), sy = Math.sin(yw), cr = Math.cos(rl), sr = Math.sin(rl);
  const turn = v => [v[0] * cy - v[2] * sy, v[1], v[0] * sy + v[2] * cy], F = turn([cp, sp, 0]), U = turn([-sp * cr, cp * cr, sr]), Z = turn([sp * sr, -cp * sr, cr]);
  const dir = v => [F[0] * v[0] + U[0] * v[1] + Z[0] * v[2], -(F[1] * v[0] + U[1] * v[1] + Z[1] * v[2]), F[2] * v[0] + U[2] * v[1] + Z[2] * v[2]], put = v => { const d = dir(v); return [X + d[0] * sc, Y + d[1] * sc, d[2]]; };
  const add = (a, d, l) => [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l], nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, mix = (a, b, k) => nrm([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]), on = (A, B, u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
  const gb = o.gb == null ? 1 : o.gb, gw = o.gw == null ? 1 : o.gw, gf = o.gf == null ? gw : o.gf, v0 = o.v || 0, big = sc >= 0.8, nz = (m, n) => Duo.nz(m, n); let wx = -F[0] * 0.9, wy = F[1] * 0.9 - 0.5; if (o.wind) { wx = o.wind[0]; wy = o.wind[1]; } { const l = Math.hypot(wx, wy) || 1; wx /= l; wy /= l; }
  // a lick of fire off (a), blown along the wind from the way (dx, dy) it was already going; and a scrap of it torn loose
  const lick = (a, dx, dy, l, w, c, h) => {
    if (l * sc < 1.6 || o.cold) return; const j = (hash2(h, v0, 781) - 0.5) * 0.7, k = 0.55 + 0.75 * hash2(h, v0, 782), L = l * k * sc, P = []; let x = a[0] - dx * 1.5 * sc, y = a[1] - dy * 1.5 * sc; const N = 5; for (let i = 0; i <= N; i++) { const u = i / N, m = Math.min(1, u * 1.5), ex = lerp(dx, wx - wy * j, m), ey = lerp(dy, wy + wx * j, m); P.push([x, y, Math.max(0.3, w * sc * (u < 0.25 ? 0.75 + u : 1.05 * Math.pow(1 - u, 0.8)))]); const s = L / N, wv = Math.sin(u * 5 + h * 2.1 + v0 * 1.9) * 0.45; x += (ex - ey * wv) * s; y += (ey + ex * wv) * s; }
    sfhStrip(S, P, (u, e, ww) => c - 2.6 * u - (Math.abs(e) > ww * 0.55 ? 1 : 0)); if (big && h < 140 && hash2(h, v0, 783) > 0.45) { const g = (0.25 + 0.5 * hash2(h, v0, 784)) * l * sc, z = w * sc * 0.55; sfhStrip(S, [[x + wx * g - wx * z, y + wy * g - wy * z, z * 0.3], [x + wx * g, y + wy * g, z], [x + wx * (g + z * 2.4), y + wy * (g + z * 2.4), 0.3]], () => c - 1.8); }
  };
  const wing = g => {
    const e = (el, sw) => { const a = el * D2R, b = sw * D2R; return [Math.sin(b) * Math.cos(a), Math.sin(a), g * Math.cos(b) * Math.cos(a)]; }, ar = (p.ar || 1) * (0.2 + 0.8 * gw), d1 = e(p.a1, p.s1), d2 = e(p.a2, -p.s2), P0 = [6.5, 2.6, g * 3.4], P1 = add(P0, d1, 21 * ar), P2 = add(P1, d2, 13 * ar), back = [-1, 0, 0], n1 = nrm([0, g * d1[2], -g * d1[1]]), n2 = nrm([0, g * d2[2], -g * d2[1]]), top = dir(n1)[2] > 0, off = o.off || 0;
    // one feather: from its root along d, l long, its end bent along the wing's own up
    const feather = (root, d, l, w0, w1, c0, c1, nn, k, fw) => {
      l *= gf; if (l * sc < 1.5) return; if (S.under) { if (!k.skirt || !big) return; const b = (p.be || 0) * 0.055 * l * (k.b || 0), h = (u, m) => put([root[0] + d[0] * l * u + nn[0] * b * m, root[1] + d[1] * l * u + nn[1] * b * m, root[2] + d[2] * l * u + nn[2] * b * m]), a = h(0.55, 0.3), e = h(0.86, 0.74), L = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return lick(e, (e[0] - a[0]) / L, (e[1] - a[1]) / L, k.skirt * gf, w1 * 1.9, 3 + off, k.id + (g > 0 ? 140 : 180)); } const P = [], N = big ? 5 : 3; for (let i = 0; i <= N; i++) { const u = i / N, q = add(root, d, l * u), b = (p.be || 0) * 0.055 * l * u * u * (k.b || 0); const s = put([q[0] + nn[0] * b, q[1] + nn[1] * b, q[2] + nn[2] * b]); P.push([s[0], s[1], Math.max(0.5, sc * (u < 0.62 ? lerp(w0, w1, u / 0.62) : w1 * Math.sqrt(Math.max(0.02, 1 - ((u - 0.62) / 0.38) ** 2.2) * (1 - (k.cut || 0)) + (k.cut || 0) * (1 - (u - 0.62) * 1.6))))]); }
      const a = P[0], b = P[N], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ax = (b[0] - a[0]) / L, ay = (b[1] - a[1]) / L, f = dir(fw), sd = f[1] * ax - f[0] * ay < 0 ? 1 : -1, hh = k.id * 7.3 + v0 * 3.1, t0 = c0 + off, t1 = c1 + off, bars = k.bar && sc > 1.3; if (k.lick) lick([lerp(a[0], b[0], 0.92), lerp(a[1], b[1], 0.92)], ax, ay, k.lick * gf, w1 * 1.05, t1 + 2.9, k.id + (g > 0 ? 0 : 40));
      sfhStrip(S, P, (u, e, w, x, y) => { const l = e * sd, A = e < 0 ? -e : e; let c = t0 + (t1 - t0) * Math.pow(u, k.pw || 0.8) + (l < 0 ? 0.55 : -0.55) + (nz(u * 2.2 + hh, k.id * 1.7 + 5) - 0.5) * 1.3; if (big && A < 0.5 + 0.12 * sc && u < 0.85) c += 0.8; if (w > 1.3 && l > w - 1.05) c -= w > 2 ? 1.8 : 1.1; if (bars && ((u * 9 + A * 0.12) % 2) < 0.7 && u > 0.3) c -= 0.7; return c < 0 ? 0 : c; });
    };
    const fwd = [1, 0, 0], out = mix(fwd, d2, 0.55), nf = big ? 6 : 5, ns = big ? 10 : 6, idg = g > 0 ? 0 : 50;
    const long = () => {          // the long ones: secondaries off the arm, then the hand's, the fingers last
      for (let i = 0; i < ns; i++) { const u = i / (ns - 1); feather(on(P0, P1, 0.02 + u * 0.98), mix(back, d1, 0.05 + 0.13 * u), (17 + 3.5 * u) * p.ch, 1.8, big ? 2.05 : 2.9, 5.9, 1.5, n1, { id: i + idg, b: 0.25, pw: 0.95, lick: i % 2 ? 9 : 0, skirt: 10, bar: 1 }, fwd); }
      const m = big ? 4 : 2; for (let i = 0; i < m; i++) { const u = i / m; feather(on(P1, P2, u * 0.45), mix(back, d2, clamp((0.16 + 0.2 * u) * p.sp, 0, 1)), (21 + 2 * u) * (0.9 + 0.1 * p.ch), 1.9, 2.1, 5.9, 1.5, n2, { id: 14 + i + idg, b: 0.5, pw: 0.95, lick: i % 2 ? 0 : 9, skirt: 11, bar: 1 }, fwd); }
      for (let i = 0; i < nf; i++) { const u = i / (nf - 1), q = clamp((0.36 + 0.66 * u ** 0.9) * p.sp, 0, 1.06); feather(on(P1, P2, 0.45 + 0.55 * u), mix(back, d2, q), (25 + 8 * Math.sin(0.7 + u * 1.9)) * (0.9 + 0.1 * p.ch), 1.9, 1.75 - 0.25 * u + 0.5 * Math.max(0, 1 - p.sp), 6.2, 1.7, n2, { id: 20 + i + idg, b: 1, pw: 0.95, cut: 0.5, lick: 13 + 6 * u, skirt: 13, bar: 1 }, out); }
    }, short = () => {          // the short ones over their roots, two rows, and the arm itself
      const n = big ? 9 : 0; for (let i = 0; i < n; i++) { const u = i / (n - 1); feather(on(P0, P1, u), mix(back, d1, 0.08), 10.5 * p.ch, 1.7, 1.75, 6.1, 3.4, n1, { id: 30 + i + idg, b: 0, pw: 1 }, fwd); } for (let i = 0; i < (big ? 5 : 0); i++) { const u = i / 4; feather(on(P1, P2, u * 0.9), mix(back, d2, clamp((0.18 + 0.5 * u) * p.sp, 0, 1)), 11, 1.6, 1.5, 6.2, 3.6, n2, { id: 40 + i + idg, b: 0.2, pw: 1 }, out); }
      for (let i = 0; i < (big ? 8 : 0); i++) { const u = (i + 0.4) / 8; feather(on(P0, P1, u), mix(back, d1, 0.06), 5.6, 1.5, 1.6, 6.9, 5.2, n1, { id: 46 + i + idg, b: 0, pw: 1 }, fwd); }
      const a = put(add(P0, back, 2)), a1 = put(on(P0, P1, 0.55)), b = put(P1), c = put(add(P2, d2, 2)), c1 = put(on(P1, P2, 0.5)), arm = [[a[0], a[1], 3.2 * sc * (0.4 + 0.6 * gb)], [a1[0], a1[1], 2.6 * sc], [b[0], b[1], 2.2 * sc], [c1[0], c1[1], 1.6 * sc], [c[0], c[1], 0.8 * sc]], d = dir(fwd), L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, sd = d[1] * (c[0] - a[0]) / L - d[0] * (c[1] - a[1]) / L < 0 ? 1 : -1;
      if (gw > 0.05) sfhStrip(S, arm, (u, e, w) => { const l = e * sd / w; return 6.7 + off * 0.7 - l * 1.4 + (l < -0.3 ? 0.9 : 0) - 1.1 * u; });
    };
    return { draw() { S.under = true; long(); S.under = false; if (top) { long(); short(); } else { short(); long(); if (big) short(); } }, z: dir(add(P0, d1, 14))[2] };
  };
  // the body: one smooth shape round its backbone, dark along the back, pale gold on the breast
  const body = () => {
    const m = gb < 1 ? lerp(0.16, 1, gb) : 1, K = [[-15, 0.6, 1.5], [-10, 0.2, 3], [-5, -0.5, 4.7], [0, -1, 5.9], [5, -0.6, 6.1], [9.5, 0.9, 4.9], [13, 2.5, 3.7]].map(k => { const q = put([k[0], k[1] * m, 0]); return [q[0], q[1], k[2] * sc * m, q[2]]; }), B = dir([0, -1, 0]), n = K.length - 1; let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const k of K) { xa = Math.min(xa, k[0] - k[2]); xb = Math.max(xb, k[0] + k[2]); ya = Math.min(ya, k[1] - k[2]); yb = Math.max(yb, k[1] + k[2]); }
    xa = Math.max(1, Math.floor(xa)); ya = Math.max(1, Math.floor(ya)); xb = Math.min(S.W - 2, Math.ceil(xb)); yb = Math.min(S.H - 2, Math.ceil(yb)); S.x0 = Math.min(S.x0, xa); S.y0 = Math.min(S.y0, ya); S.x1 = Math.max(S.x1, xb); S.y1 = Math.max(S.y1, yb);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      let bd = 1.0001, bx = 0, by = 0, bq = 0; for (let i = 0; i < n; i++) { const a = K[i], b = K[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey; let k = l2 > 0.01 ? ((x + 0.5 - a[0]) * ex + (y + 0.5 - a[1]) * ey) / l2 : 1; k = k < 0 ? 0 : k > 1 ? 1 : k; const r = a[2] + (b[2] - a[2]) * k, dx = (x + 0.5 - a[0] - ex * k) / r, dy = (y + 0.5 - a[1] - ey * k) / r, d = dx * dx + dy * dy; if (d < bd) { bd = d; bx = dx; by = dy; bq = i + k; } }
      if (bd > 1) continue; const nzz = Math.sqrt(1 - bd), s = bx * B[0] + by * B[1] + nzz * B[2], k = smooth((s + 0.42) / 0.75); let c = lerp(2.9 - by * 1.1, 6.4 - bd * 1.1, k); c += (nz(bq * 1.3 + v0 * 0.4, bx * 1.3 + 8) - 0.5) * 1.1; if (k > 0.45 && big && ((bq * 2.6 + Math.abs(bx * B[1] - by * B[0]) * 0.8) % 1) < 0.34 && bq < 5.4) c -= 1.5; const j = c + S.up + (bayer(x, y) - 0.5) * 0.45; S.D[y * S.W + x] = S.R[j < 0 ? 0 : j > S.top ? S.top : j | 0];
    }
    if (big && gb > 0.6) for (let i = 0; i < 4; i++) { const a = put([-9 + i * 6, 4.6 - Math.abs(i - 1.6) * 0.7, 0]); lick(a, wx, wy, 6 + 3 * hash2(i, v0, 787), 1.3, 5.2, 90 + i); }
  };
  const tail = () => { const f = p.fan, n = big ? 9 : 5; for (let i = 0; i < n; i++) { const j = i % 2 ? n - 1 - (i >> 1) : i >> 1, m = n > 1 ? j / (n - 1) * 2 - 1 : 0, an = m * 0.75 * f, d = [-Math.cos(an), -0.03 - 0.1 * f, Math.sin(an)], a = [-12.5, 0.5, m * 1.6], l = (20.5 - 2.5 * Math.abs(m)) * (0.35 + 0.65 * gb), P = []; for (let k = 0; k <= 3; k++) { const q = put(add(a, d, l * k / 3)); P.push([q[0], q[1], sc * [1.2, 1.7, 2.1, 1.5][k] * (big ? 1 : 1.4)]); } const A = P[0], B = P[3], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, h = 70 + j; if (i % 2 === 0) lick(B, (B[0] - A[0]) / L, (B[1] - A[1]) / L, 9, 1.5, 3.4, h); sfhStrip(S, P, (u, e, w) => { let c = 5.3 - 3.6 * u + (nz(u * 2 + h * 3.1 + v0, 3) - 0.5) + (e * m < 0 ? 0.5 : -0.4); if (u > 0.5 && u < 0.64) c -= 1.7; if (u > 0.8) c -= 0.9; if (w > 1.3 && Math.abs(e) > w - 0.9) c -= 0.9; return Math.max(0, c); }); } };
  const legs = () => {
    const k = (p.legs || 0) * gb; if (k < 0.1) return; for (const g of [1, -1]) {
      const h = [2, -4, g * 2.6], kn = [lerp(2, 8, k), -8.4, g * 3.3], an = [lerp(-1, 14.5, k), lerp(-12, -11, k), g * 3.8], a = put(h), b = put(kn), c = put(an), sh = g * dir([0, 0, 1])[2] > 0 ? 0 : -1.2;
      sfhStrip(S, [[a[0], a[1], 2.7 * sc], [lerp(a[0], b[0], 0.6), lerp(a[1], b[1], 0.6), 2.5 * sc], [b[0], b[1], 1.3 * sc]], (u, e, w) => 4.6 + sh - 2.2 * u + (e < 0 ? 0.6 : -0.7)); sfhStrip(S, [[b[0], b[1], 0.95 * sc], [c[0], c[1], 0.85 * sc]], (u, e, w) => (e * (c[0] - b[0] > 0 ? 1 : -1) < -w * 0.1 ? 4 : 1.4) + sh * 0.6);
      for (const t of [[7.4, 2.6, -4.2], [9, 0.2, 0], [7.4, 1.6, 4.2], [-4.4, -1.2, 0]]) { const q = [an[0] + t[0] * 0.6, an[1] + t[1] + 0.8, an[2] + t[2]], z = [an[0] + t[0], an[1] + t[1] - 0.4, an[2] + t[2] * 1.1], y = [an[0] + t[0] * 0.98, an[1] + t[1] - 4, an[2] + t[2] * 1.1], d = put(q), f = put(z), i = put(y); sfhStrip(S, [[c[0], c[1], 1.05 * sc], [d[0], d[1], 0.95 * sc], [f[0], f[1], 0.85 * sc]], (u, e, w) => (e * (t[0] > 0 ? 1 : -1) < -w * 0.15 ? 3.8 : 1.2) + sh * 0.5); sfhStrip(S, [[f[0], f[1], 0.8 * sc], [lerp(f[0], i[0], 0.5) + 0.7 * sc * Math.sign(t[0]), lerp(f[1], i[1], 0.5), 0.6 * sc], [i[0], i[1], 0.25 * sc]], u => 5.2 + 2.2 * u + sh * 0.5); }
    }
  };
  const head = () => {          // level, whatever the rest of it is doing: a dark hood down to a dark stripe under the eye, a pale throat, a hooked beak
    const hp = (p.hd || 0) * D2R + pt * (o.level == null ? 0.3 : o.level), lk = (o.look || 0) * D2R, c = Math.cos(hp), s = Math.sin(hp), cl = Math.cos(lk), sl = Math.sin(lk), f3 = turn([c * cl, s, c * sl]), u3 = turn([-s * cl, c, -s * sl]), z3 = turn([-sl, 0, cl]), n = put([13.2, 2.9, 0]), hx = n[0] + (f3[0] * 1.8 + u3[0] * 1.5) * sc, hy = n[1] - (f3[1] * 1.8 + u3[1] * 1.5) * sc, at = v => [hx + (f3[0] * v[0] + u3[0] * v[1] + z3[0] * v[2]) * sc, hy - (f3[1] * v[0] + u3[1] * v[1] + z3[1] * v[2]) * sc], zz = v => f3[2] * v[0] + u3[2] * v[1] + z3[2] * v[2], m = Math.sqrt(Math.max(0.12, gb)), rr = 4.5 * sc * m;
    const xa = Math.max(1, Math.floor(hx - rr)), xb = Math.min(S.W - 2, Math.ceil(hx + rr)), ya = Math.max(1, Math.floor(hy - rr)), yb = Math.min(S.H - 2, Math.ceil(hy + rr)); S.x0 = Math.min(S.x0, xa); S.y0 = Math.min(S.y0, ya); S.x1 = Math.max(S.x1, xb); S.y1 = Math.max(S.y1, yb);
    const beak = () => { sfhPoly(S, [at([2.6, 1.9, 0]), at([6, 1.5, 0]), at([8.2, -0.2, 0]), at([8.3, -2.6, 0]), at([6.9, -1.3, 0]), at([3, -1.7, 0])], 1); sfhPoly(S, [at([2.6, 2.1, 0]), at([6, 1.7, 0]), at([8.1, -0.1, 0]), at([6.2, 0.6, 0]), at([2.6, 0.5, 0])], 5.4); sfhPoly(S, [at([2.4, 1.9, 0]), at([4.1, 1.8, 0]), at([4.1, -0.9, 0]), at([2.4, -1.5, 0])], 6.6); };
    if (gb > 0.35 && f3[2] < -0.2) beak(); if (rr > 1) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const dx = (x + 0.5 - hx) / rr, dy = -(y + 0.5 - hy) / rr, d = dx * dx + dy * dy; if (d > 1) continue; const q = Math.sqrt(1 - d), a = dx * f3[0] + dy * f3[1] + q * f3[2], b = dx * u3[0] + dy * u3[1] + q * u3[2]; if (b > 0.72 && a > 0.1) continue; const hood = b > -0.08 - 0.5 * a * a * (a > 0 ? 0 : 1) || (a > 0.05 && a < 0.42 && b > -0.62); let c = hood ? 1.35 + (b > 0.5 ? 1.5 : 0) + (dy > 0.72 ? 1.2 : 0) : 6.5 - d * 0.8 + (b < -0.7 ? -0.8 : 0); c += S.up + (bayer(x, y) - 0.5) * 0.4; S.D[y * S.W + x] = S.R[clamp(c | 0, 0, S.top)]; }
    if (gb > 0.35 && f3[2] >= -0.2) beak(); for (const g of [-1, 1]) { const e = [1.5, 0.75, g * 3.6]; if (zz(e) < 0.6 || gb < 0.45) continue; const a = at([1.7, 0.7, g * 3.1]), r = Math.max(1, Math.round(sc * 1.15)), x0 = Math.round(a[0] - r / 2), y0 = Math.round(a[1] - r / 2); for (let j = -1; j <= r; j++) for (let i = -1; i <= r; i++) { const xx = x0 + i, yy = y0 + j, inn = i >= 0 && j >= 0 && i < r && j < r && (r < 3 || (i + j > 0 && i + j < 2 * r - 2)); if (xx > 0 && yy > 0 && xx < S.W && yy < S.H) S.D[yy * S.W + xx] = S.R[inn ? (r > 2 && i > r * 0.45 && i < r * 0.85 && j > r * 0.2 && j < r * 0.75 ? 0 : 7) : 0]; } if (sc > 0.7) { const b0 = at([-0.6, 2.5, g * 3]), b1 = at([3.7, 1.35, g * 2.2]); sfhStrip(S, [[b0[0], b0[1], 0.55 * sc], [b1[0], b1[1], 0.5 * sc]], () => 4.6); } }
  };
  const A = wing(1), B = wing(-1); if (gw < 0.03) A.draw = B.draw = () => {}; const near = A.z >= B.z ? A : B, far = near === A ? B : A, drawF = () => { S.up -= 1.1; far.draw(); S.up += 1.1; }, front = F[2] > 0.25, above = U[2] > 0.3, below = U[2] < -0.3;
  if (front) { tail(); drawF(); if (above) near.draw(); body(); if (!above) near.draw(); legs(); head(); } else if (F[2] < -0.25) { head(); drawF(); if (below) near.draw(); legs(); body(); if (!below) near.draw(); tail(); } else { drawF(); tail(); legs(); if (below) near.draw(); body(); head(); if (!below) near.draw(); }
}
// that, with a dark edge round it, as a picture: { c, ox, oy }
function sfhOut(S, line) { const W = S.W, D = S.D, x0 = Math.max(1, S.x0 - 1), y0 = Math.max(1, S.y0 - 1), x1 = Math.min(W - 2, S.x1 + 1), y1 = Math.min(S.H - 2, S.y1 + 1); S.x0 = x0; S.y0 = y0; S.x1 = x1; S.y1 = y1; if (line && x1 >= x0) { for (let y = y0; y <= y1; y++) for (let i = y * W + x0, e = y * W + x1; i <= e; i++) if (D[i] === 0 && (D[i - 1] > 1 || D[i + 1] > 1 || D[i - W] > 1 || D[i + W] > 1)) D[i] = 1; for (let y = y0; y <= y1; y++) for (let i = y * W + x0, e = y * W + x1; i <= e; i++) if (D[i] === 1) D[i] = line; } return S; }
function sflHawkPic(sc, pose, yaw, pitch, roll, o = {}) {
  const S = sfhSheet(o.R || SFH_FIRE), cx = S.W >> 1, cy = S.H >> 1; if (o.up) S.up = o.up; sfhBird(S, cx, cy, sc, pose, yaw, pitch, roll, o); sfhOut(S, Duo.hex(o.line || SFH_FIRE[0])); const c = document.createElement('canvas'), w = S.x1 - S.x0 + 1, h = S.y1 - S.y0 + 1; c.width = Math.max(1, w); c.height = Math.max(1, h); if (w > 0 && h > 0) c.getContext('2d').putImageData(S.im, -S.x0, -S.y0, S.x0, S.y0, w, h); return { c, ox: S.x0 - cx, oy: S.y0 - cy };
}

// kept pictures of them: turned to the nearest of a few ways and sizes
const SFL_PICS = new Map(), SFL_SC = [0.28, 0.4, 0.54, 0.7, 0.85, 1, 1.18, 1.4, 1.7, 2.1, 2.6];
// when there are a hundred at once only so many get a new picture in one frame; the others keep the one they had a moment ago. SFL_WHO: which of them this is, and when
let SFL_WHO = null, SFL_NEW = 0, SFL_AHEAD = false; const SFL_HAD = new Map(), SFL_ROOM = 15, SFL_KEPT = new Map();          // SFL_KEPT: the ones painted ahead, never thrown away
function sflHawk(q, x, y, sc, pose, yaw, pitch, roll, v = 0, o) {
  let s = SFL_SC[0]; for (const k of SFL_SC) if (Math.abs(k - sc) < Math.abs(s - sc)) s = k; const n = s < 0.6 ? 30 : 15, Y = ((Math.round(yaw / n) * n) % 360 + 360) % 360, P = Math.round(pitch / n) * n, L = Math.round(roll / n) * n, gb = o && o.gb != null ? Math.round(o.gb * 10) / 10 : 1, gw = o && o.gw != null ? Math.round(o.gw * 10) / 10 : 1, k = pose + '|' + s + '|' + Y + '|' + P + '|' + L + '|' + (v & 1) + '|' + gb + '|' + gw + (o && o.R ? o.n : '');
  let e = SFL_PICS.get(k) || SFL_KEPT.get(k); const w = SFL_WHO, had = w && !e && !SFL_AHEAD && SFL_NEW >= SFL_ROOM && SFL_HAD.get(w[0]); if (had && Math.abs(w[1] - had[1]) < 0.16) { q.drawImage(had[0].c, Math.round(x) + had[0].ox, Math.round(y) + had[0].oy); return; } if (!e) { SFL_NEW += 0.5 + s * s; e = sflHawkPic(s, pose, Y, P, L, Object.assign({}, o, { v: v & 1, gb, gw })); (SFL_AHEAD ? SFL_KEPT : SFL_PICS).set(k, e); if (SFL_PICS.size > 1400) SFL_PICS.delete(SFL_PICS.keys().next().value); } if (w) SFL_HAD.set(w[0], [e, w[1]]); q.drawImage(e.c, Math.round(x) + e.ox, Math.round(y) + e.oy);
}

const SFL_HK2 = ['#12060f', '#260915', '#430f1a', '#68191b', '#92301b', '#bd5220', '#e07c30', '#f6a64e'];          // the far ones, darker

// ---------------------------------------------------------------- the ridge
// The top of the mountain, one long back of rock and black-green grass they fight their way along: X in it counts from where the hunt starts. Kept as what it is
// made of, spot by spot, and lit again every drawing by whatever is burning near it. The rock runs out at SFL_END, and the last piece of it breaks off with them on it
const SFL_END = 1262, SFL_CRK = 1006, SFH_RW = 1290, SFH_RY = 226, SFH_RH = 150;
const SFH_GRASS = ['#03070b', '#050c12', '#081519', '#0d1f21', '#142b2b', '#213c37'], SFH_ROCK = ['#04060c', '#080d17', '#0e1724', '#162334', '#223246', '#36495c'], SFH_GLIT = ['#160b0a', '#331a0c', '#5f2a10', '#964213', '#cc661c', '#f29430', '#ffc058', '#ffe292'];
// where the ground starts, far side and near side
const sflTopY = X => { const e = clamp((X - 1000) / (SFL_END - 1000), 0, 1); return lerp(247, 284, e ** 3.2) + (10 * (sfnNz(X * 0.011 + 3, 2) - 0.5) + 4 * (sfnNz(X * 0.05, 7) - 0.5)) * (1 - e ** 3); }, sflLipY = X => { const e = clamp((X - 1000) / (SFL_END - 1000), 0, 1); return lerp(312, 289, e ** 3) + (6 * (sfnNz(X * 0.014, 12) - 0.5) + 5 * (sfnNz(X * 0.07, 22) - 0.5)) * (1 - e ** 3); };
const sflCrack = Y => { const u = Y / 12, i = Math.floor(u), f = u - i, z = k => (k & 1 ? 1 : -1) * (3 + 7 * hash2(k, 5, 941)) + 9 * (hash2(k, 6, 941) - 0.5); return SFL_CRK - (Y - 286) * 0.42 + lerp(z(i), z(i + 1), f); };          // where it breaks
const sfhBare = (X, Y) => sfnNz(X * 0.02 + 5, Y * 0.06 + 3) * 0.75 + sfnNz(X * 0.07, Y * 0.17) * 0.25 + 0.55 * smooth(clamp((X - 860) / 200, 0, 1));          // over 0.63 the rock shows
// the rock behind her that he comes down on: its outline from the middle of its foot, and the faces it has: [x, y, how light, which way it leans]
const SFH_RX = 176, SFH_RS = 283, SFH_RP = [[-31, 6], [-35, -7], [-26, -18], [-22, -30], [-7, -35], [11, -34], [21, -27], [24, -14], [33, -5], [31, 6]], SFH_RF = [[-28, -6, 0.2, -0.9, 0.1], [-17, -22, 0.34, -0.6, -0.5], [-2, -33, 0.72, 0, -1], [12, -31, 0.8, 0.4, -0.9], [-10, -10, 0.16, -0.5, 0.2], [3, -17, 0.32, 0.1, 0.1], [2, -2, 0.12, 0, 0.4], [16, -14, 0.5, 0.7, 0], [14, 1, 0.28, 0.6, 0.3], [27, -2, 0.6, 0.8, -0.3], [-22, 2, 0.1, -0.6, 0.4]];
const sfhIn = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// a cliff, broken in blocks that stand out more or less: how light it is at night, and which way it leans
const sfhBlock = (x, y) => { const X = x + 26 * (sfnNz(x * 0.012, y * 0.02) - 0.5) + 7 * (sfnNz(x * 0.06, y * 0.07) - 0.5), Y = y + 34 * (sfnNz(x * 0.014 + 7, y * 0.012) - 0.5) + 7 * (sfnNz(x * 0.07 + 3, y * 0.06) - 0.5), h = 25, l = Math.floor(Y / h), w = 24 + 26 * hash2(l, 2, 961), m = X + w * hash2(l, 1, 961), b = Math.floor(m / w), fx = m - b * w, fy = Y - l * h, p = hash2(b, l, 962), L = hash2(b, l, 963) - 0.5, r = sfnNz(x * 0.11, y * 0.05) - 0.5; let v = 0.1 + 0.24 * p + 0.16 * L + 0.26 * r - 0.1 * fy / h, nx = L * 1.4, ny = 0; if (fx < 1.3 || fy > h - 1.4) v = 0.02; else if (fy < 2) { v += 0.2; ny = -0.8; } else if (fx > w - 2.2) { v += 0.12; nx = 0.8; } return [v, nx, ny]; };
// what it is made of: v how light it is at night, k 1 grass 2 rock 3 the face under the edge, nx and ny which way it leans
const SFH_R = { x: 0, n: 0 }; function sfhRidge(ms) {
  const R = SFH_R, W = SFH_RW, H = SFH_RH, n = W * H; if (R.done) return R; if (!R.v) { R.v = new Float32Array(n); R.nx = new Float32Array(n); R.ny = new Float32Array(n); R.k = new Uint8Array(n); R.base = new Uint32Array(n); R.top = new Float32Array(W); R.tufts = null; }
  const t0 = performance.now(), G = Duo.ramp(SFH_GRASS), K = Duo.ramp(SFH_ROCK), hi = (X, Y) => { const j = X + 14 * sfnNz(Y * 0.07, 3), a = Math.abs(sfnNz(j * 0.026 + 7, Y * 0.075) * 2 - 1), b = Math.abs(sfnNz(j * 0.07 + 30, Y * 0.17 + 9) * 2 - 1); return 10 * Math.min(0.5, a) + 4 * Math.min(0.4, b) + 1.4 * sfnNz(X * 0.3, Y * 0.4); };
  for (; R.x < W; R.x++) {
    if (ms && performance.now() - t0 > ms) return R; const x = R.x, X = x - 14, a = sflTopY(X), b = sflLipY(X); R.top[x] = a; for (let y = 0; y < H; y++) {
      const Y = y + SFH_RY, i = y * W + x; if (Y < a) continue; let v, k, nx = 0, ny = 0; if (Y < b) {
        const u = (Y - a) / Math.max(4, b - a), m = sfhBare(X, Y); if (m > 0.63) { const h = hi(X, Y); nx = (hi(X + 1.5, Y) - hi(X - 1.5, Y)) / 3; ny = (hi(X, Y + 1.5) - hi(X, Y - 1.5)) / 3; k = 2; v = 0.36 + 0.42 * clamp(-ny * 0.8 + nx * 0.5, -0.7, 0.9) + (h - 3) * 0.035 - 0.12 * u; if (h < 0.75) v = 0.02; if (m < 0.65) v = 0.05; } else { k = 1; v = 0.12 + 0.3 * sfnNz(X * 0.03 + 9, Y * 0.12) + 0.16 * (1 - u); }
      } else {          // the rock under it, broken in blocks
        const d = Y - b, end = SFL_END - 5 - d * 0.62 - 16 * sfnNz(Y * 0.07, 8) - 7 * (Math.floor((Y + 5) / 13) % 2); if (X > end) continue; const c = sfhBlock(X, Y); k = 3; nx = c[1]; ny = c[2]; v = c[0] - d * 0.0035; if (d < 2) { v = 0.62; ny = -1; } if (X > end - 3) { v = Math.max(v, 0.6); nx = 0.9; }
      }
      R.v[i] = v; R.k[i] = k; R.nx[i] = clamp(nx, -1.6, 1.6); R.ny[i] = clamp(ny, -1.6, 1.6); const C = k === 1 ? G : K; R.base[i] = C[clamp(Math.floor(v * 6 + (bayer(x, y) - 0.5) * 0.7), 0, 5)];
    }
  }
  for (let y = -37; y < 8; y++) for (let x = -37; x < 36; x++) { if (!sfhIn(SFH_RP, x, y)) continue; let a = null, d = 1e9, e = 1e9; const wx = x + 5 * (sfnNz(x * 0.1, y * 0.1) - 0.5), wy = y + 5 * (sfnNz(x * 0.1 + 9, y * 0.1 + 4) - 0.5); for (const c of SFH_RF) { const m = (wx - c[0]) ** 2 + (wy - c[1]) ** 2 * 1.3; if (m < d) { e = d; d = m; a = c; } else if (m < e) e = m; } const i = (y + SFH_RS - SFH_RY) * W + x + SFH_RX + 14, rim = !sfhIn(SFH_RP, x + 1, y - 1), cr = Math.sqrt(e) - Math.sqrt(d) < 0.9, v = cr ? 0.06 : a[2] + 0.2 * (sfnNz(x * 0.2, y * 0.2) - 0.5); R.v[i] = v; R.k[i] = rim ? 4 : 2; R.nx[i] = a[3]; R.ny[i] = a[4]; R.base[i] = K[clamp(Math.floor(v * 6 + (bayer(x + 40, y + 40) - 0.5) * 0.6), 0, 5)]; }
  // the grass: tufts in rows from the back to the front, longer toward us
  const T = R.tufts = []; for (let r = 0; r < 19; r++) { const L = []; for (let c = 0; c < W / 5.2; c++) { const X = c * 5.2 + (r % 2) * 2.6 + 4 * (hash2(c, r, 871) - 0.5) - 14, a = sflTopY(X), b = sflLipY(X), Y = a + 1 + r * 3.7 + 2.4 * (hash2(c, r, 872) - 0.5) * (r ? 1 : 0.4); if (Y > b + 1 || X > SFL_END - 6 || (Math.abs(X - SFH_RX) < 38 && Y < SFH_RS + 3)) continue; const m = sfhBare(X, Y); if (m > 0.6 && hash2(c, r, 873) > 0.06) continue; const u = clamp((Y - a) / 64, 0, 1); L.push({ X, Y, r, h: (7 + 11 * u) * (0.6 + 0.75 * sfnNz(X * 0.03 + 30, r * 0.35)) * (m > 0.53 ? 0.62 : 1), t: 0.4 + 1.7 * sfnNz(X * 0.028 + 9, r * 0.3) + 0.5 * (1 - u), s: c * 31 + r }); } T.push(L); }
  R.done = true; return R;
}
// how much light there is at a spot of the ground: L: [X, Y where it burns, the ground under it, how far it reaches, how strong]
const sfhShine = (L, X, Y, nx, ny, flat) => { let g = 0; for (let j = 0; j < L.length; j++) { const l = L[j], dx = X - l[0]; if (dx > l[3] * 2.2 || dx < -l[3] * 2.2) continue; const dz = (Y - l[2]) * 2.3, h = l[2] - l[1] + 10, d2 = dx * dx + dz * dz + h * h, f = l[4] * Math.exp(-d2 / (l[3] * l[3]) * 1.5); if (f < 0.02) continue; const d = Math.sqrt(d2), k = flat * h / d - (nx * dx * 0.9 + ny * dz * 0.45) / d; if (k > 0) g += f * (0.3 + k); } return g; };
// which way the grass leans at X: long waves of wind from the right, and what the wings press down. P: [X, how wide, how hard (its sign: all of it one way), 1 if it goes out both ways]
const sfhLean = (X, r, T, P) => { let w = -0.18 - 1.15 * Math.max(0, sfnNz(X * 0.0065 + T * 0.62, r * 0.09 + T * 0.04) - 0.36) - 0.35 * (sfnNz(X * 0.03 + T * 1.3, r * 0.3) - 0.5); for (const p of P) { const d = (X - p[0]) / p[1]; if (d > 2 || d < -2) continue; const e = Math.exp(-d * d * 1.6); w = p[3] ? w * (1 - 0.7 * e) + e * p[2] * (d < 0 ? -1 : 1) * Math.min(1, Math.abs(d) * 2.4 + 0.25) : lerp(w, p[2], e); } return w; };
const SFH_G = {};
// The ground at T with everything on it: back 0 (the rock, and the grass behind them) or 1 (the grass in front of their feet). cam: how far along the ridge, L: its
// lights, P: what presses it, o: sun (how much of the last light is behind it, 0 .. 1.4), slab: 1 the piece that breaks off alone, -1 all but that, dy
function sfhGround(q, name, T, cam, front, L, P, o = {}) {
  const R = sfhRidge(), hz = o.hz || 24, f = Math.floor(T * hz + 1e-6), t = f / hz, E = Duo.seen(), W = 760, H = SFH_RH; let K = SFH_G[name]; if (!K) { K = SFH_G[name] = { c: document.createElement('canvas'), f: -1 }; K.c.width = W; K.c.height = H; K.g = K.c.getContext('2d', { willReadFrequently: true }); K.im = K.g.createImageData(W, H); K.D = new Uint32Array(K.im.data.buffer); }
  const x0 = Math.floor((E[0] + cam - 40) / 24) * 24, x1 = Math.min(x0 + W, Math.ceil(E[2] + cam + 40)), key = f + '|' + x0 + '|' + (E[2] >> 5) + '|' + (o.slab || 0); if (K.key !== key) {
    K.key = key; K.x0 = x0; const D = K.D, w = x1 - x0, ya = 0, yb = Math.min(H, E[3] - SFH_RY + 6), GL = Duo.ramp(SFH_GLIT), RL = Duo.ramp(SFN_LIT), G = Duo.ramp(SFH_GRASS), sun = o.sun == null ? 0.35 : o.sun, sc = Duo.ramp(['#5a5a48', '#a8683a', '#e8933c', '#f6c070']); D.fill(0);
    if (!front) for (let y = ya; y < yb; y++) { const Y = y + SFH_RY, cr = o.slab ? sflCrack(Y) : 0; for (let x = 0; x < w; x++) { const X = x + x0, i = y * SFH_RW + X + 14; if (X < -14 || X >= SFH_RW - 14 || !R.k[i]) continue; if (o.slab && (o.slab > 0 ? X <= cr : X > cr)) continue; const k = R.k[i]; let c = R.base[i]; const g = L.length ? sfhShine(L, X, Y, R.nx[i], R.ny[i], k === 3 ? 0.12 : 0.8) : 0; if (g > 0.06) { const v = R.v[i], j = Math.floor(g * (0.25 + (k === 1 ? 0.5 : 1.15) * v) * 8 + (bayer(X, Y) - 0.5) * 0.8); if (j > 0) c = (k === 1 ? GL : RL)[j > 7 ? 7 : j]; } if (sun > 0.05 && (k === 4 || (k === 2 && Y < R.top[X + 14] + 1.3))) c = sc[clamp(Math.floor(sun * 2.6), 0, 3)]; D[y * W + x] = c; } }
    const put = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && x < w && y >= 0 && y < H) D[y * W + x] = c; };
    for (let r = 0; r < R.tufts.length; r++) { const A = R.tufts[r]; for (const b of A) {
      if (b.X < x0 - 14 || b.X > x1 + 14 || (b.Y > 296.5) !== !!front) continue; if (o.slab && (o.slab > 0 ? b.X <= sflCrack(b.Y) + 3 : b.X > sflCrack(b.Y) - 3)) continue; const ln = sfhLean(b.X, r, t, P), gust = sun > 0.7 ? sfnNz(b.X * 0.022 - t * 0.75, b.Y * 0.05 + 2) + 0.12 * (r < 4) : 0, g = L.length ? sfhShine(L, b.X, b.Y, 0, 0, 0.85) : 0, n = r > 9 ? 5 : 4, y0 = b.Y - SFH_RY;
      for (let j = 0; j < n; j++) { const s = b.s * 7 + j, l = ln + (j - (n - 1) / 2) * 0.26 + 0.24 * (hash2(s, 1, 874) - 0.5), h = b.h * (0.62 + 0.55 * hash2(s, 2, 874)), co = 1 / Math.sqrt(1 + l * l), N = Math.max(3, Math.round(h)); let x = b.X - x0 + (j - (n - 1) / 2) * 1.5; const y1 = y0 + 1.6 * hash2(s, 3, 874);
        for (let k = 0; k < N; k++) { const u = k / N, m = l * (0.35 + 1.1 * u) * co * 1.15, xx = x + m * k * 0.72, yy = y1 - k * (co * 0.55 + 0.45 * (1 - u * Math.min(1, Math.abs(l) * 0.6))); let c; const gg = g * (0.32 + 0.85 * u) + (l * (g > 0 ? 1 : 0)) * 0; if (gg > 0.13) c = GL[clamp(Math.floor(gg * 7.4 + (hash2(s, 4, 874) - 0.5) * 1.6), 0, 7)]; else c = G[clamp(Math.floor(b.t * 0.55 + u * 2.3 - 0.5 + (hash2(s, 5, 874) - 0.5)), 0, 5)]; if (r < 2 && u > 0.55 && sun > 0.1 && gg < 0.4) c = sc[clamp(Math.floor(sun * 2.4 + (u - 0.8) * 2 + (hash2(s, 6, 874) - 0.7)), 0, 3)]; else if (sun > 0.7 && u > 0.5 && gg < 0.3) { const e = (gust - 0.47) * 13 + (u - 0.75) * 4.5 + (hash2(s, 6, 874) - 0.5) * 1.3; if (e > 0) c = sc[e > 2 ? 2 : e | 0]; } put(xx, yy, c); if (r > 11 && u < 0.45) put(xx + 1, yy, c); } } } }
    K.g.putImageData(K.im, 0, 0);
  }
  if (o.raw) return K; q.drawImage(K.c, 0, 0, W, H, Math.round(K.x0 - cam), SFH_RY + Math.round(o.dy || 0), W, H); return K;
}

// ---- what is behind the ridge: the night sky and the sea of clouds far below, black mountains standing up out of it, heaps of cloud nearer by
const SFH_V = { W: 780, H: 272, hz: 172, sun: 468 };
const sfhView = (n, sun, ms) => sfnView('sfh' + n, { W: SFH_V.W, H: SFH_V.H, hz: SFH_V.hz, up: 270, f: 330, sun: [SFH_V.sun, sun], x0: 300, z0: 900 }, ms);
// that as a picture, with fire on it if there is any (L as for sfnLight). Painted again hz times a second while lights move
const SFH_BG = {}; function sfhBack(n, sun, T, L, hz = 12) { const M = sfhView(n, sun), k = L && L.length ? Math.floor(T * hz) : -1; let K = SFH_BG[n]; if (!K) { K = SFH_BG[n] = { c: document.createElement('canvas'), k: null }; K.c.width = M.W; K.c.height = M.H; K.g = K.c.getContext('2d'); K.im = K.g.createImageData(M.W, M.H); K.D = new Uint32Array(K.im.data.buffer); sfnSky(K.D, M.W, M.H, M.hz, [SFH_V.sun, sun], 230); } if (K.k !== k) { K.k = k; sfnLight(M, K.D, L || [], M.hz - 3, M.H); K.g.putImageData(K.im, 0, 0); } return K.c; }
// mountains, far (0) and nearer (1): black, an edge of the last light down their right sides, their feet in the cloud
const sfhPeaks = (k, dark) => Duo.still('sfhPeaks' + k + (dark ? 'n' : ''), k ? 1000 : 860, 130, (put, D, W, H) => { const C = Duo.ramp(k ? ['#02040a', '#050a14', '#0a1320', '#12202e', dark ? '#142634' : '#8a5a34'] : ['#050b16', '#081220', '#0d1c2c', '#17303f', dark ? '#1b3342' : '#a8683a']), n = k ? 5 : 8;
  for (let x = 0; x < W; x++) { let h = 0, s = 0; const vs = []; for (let i = 0; i < n; i++) { const c = (i + 0.5 + 0.7 * (hash2(i, k, 771) - 0.5)) * W / n, w = (k ? 62 : 46) * (0.5 + hash2(i, k, 772)), t = (k ? 104 : 56) * (0.3 + 0.7 * hash2(i, k, 773)), v = Math.max(t * Math.max(0, 1 - Math.abs(x - c) / w) ** 1.15, t * 0.6 * Math.max(0, 1 - Math.abs(x - c - w * 0.5 * (hash2(i, k, 780) > 0.5 ? 1 : -1)) / (w * 0.7))); if (v > h) h = v; vs.push([v, x - c]); } const rg = 0.8 + 0.24 * sfnNz(x * 0.09, k * 9 + 3) + 0.16 * sfnNz(x * 0.31, k * 9 + 5); h *= rg; if (h < 2) continue;
    for (let y = 0; y < h; y++) { const e = y / h; for (let i = n - 1; i >= 0; i--) if (vs[i][0] * rg >= h - y - 0.01) { s = vs[i][1]; break; } const r = s + 34 * (sfnNz(3 + k * 5 + s * 0.02, y * 0.055) - 0.5) + 14 * (sfnNz(x * 0.12, y * 0.12) - 0.5) - 3; if (y > h - 9 && sfnNz(x * 0.08, k) * 9 > h - y) continue; put(x, H - 1 - (h - y), C[y < 1.5 && s > -2 ? 4 : r > 0 ? (y < 14 && sfnNz(x * 0.2, y * 0.2) > 0.6 ? 4 : sfnNz(x * 0.16, y * 0.1 + 5) > 0.5 + e * 0.3 ? 3 : 2) : sfnNz(x * 0.2, y * 0.09) > 0.62 ? 2 : e > 0.7 ? 1 : e > 0.35 ? 0 : 1]); } } });
// heaps of cloud nearer to us, going past quicker: the front of a view of their own, cut out along the tops of the heaps
const SFH_NW = 1060, sfhNear = ms => { const M = sfnView('sfhNear', { W: SFH_NW, H: 190, hz: 40, up: 205, f: 330, sun: [700, 0.7], x0: 2600, z0: 5200 }, ms); if (!M.done) return null; return Duo.still('sfhNear', SFH_NW, 190, (put, D, W, H) => { const E = Duo.ramp(['#1a344a', '#2a4c5e', '#86866a', '#cf9450']); for (let x = 0; x < W; x++) { let top = null; for (let y = 0; y < H; y++) { const i = y * W + x; if (!M.on[i] || M.Z[i] - 5200 > 720) continue; if (top === null) { top = y; const g = Math.exp(-(((x - 760) / 240) ** 2)); put(x, y, E[clamp(Math.floor(0.4 + 3.2 * g), 0, 3)]); put(x, y + 1, E[g > 0.5 ? 1 : 0]); y++; continue; } put(x, y, M.base[i]); } } }); };
const sflSlide = (q, C, x, y) => { x = Math.round(x) - 8; q.drawImage(C, x, Math.round(y)); };
// dy: how far the ridge has gone up past us (falling). L: fire on the clouds
// the sun itself, small and far, half behind the edge of the world
const sfhDisc = () => Duo.still('sfhDisc', 80, 40, (put, D, W, H) => { const R = Duo.ramp(['#8e2414', '#c8441a', '#ee7a26', '#ffa840', '#ffc868']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - 40, y - 34); if (r > 33 || ((y === 24 || y === 29 || y === 30 || y > 34) && sfnNz(x * 0.06 + y, y) > 0.34)) continue; put(x, y, R[clamp(Math.floor(4.7 - 2.6 * (y / 36) ** 1.5 - 1.2 * (r / 33) ** 6 + (sfnNz(x * 0.05, y * 0.12) - 0.5) + (bayer(x, y) - 0.5) * 0.5), 0, 4)]); } });
function sfhVista(q, T, cam, n, sun, L, dy = 0, dim = 0) { sflSlide(q, sfhBack(n, sun, T, L), -26 - cam * 0.05, -8 + dy * 0.1); if (n === 'S') q.drawImage(sfhDisc(), 394, 128); sflSlide(q, sfhPeaks(0, n === 'N'), -30 - cam * 0.09, 80 + dy * 0.16); sflSlide(q, sfhPeaks(1, n === 'N'), -20 - cam * 0.17, 112 + dy * 0.28); const C = sfhNear(); if (C) { sflSlide(q, C, -60 - cam * 0.34, 172 + dy * 0.45); if (dy < -10) { const by = Math.round(172 + dy * 0.45) + 186; if (by < AH + 9) { q.fillStyle = '#07111f'; q.fillRect(-9, by, AW + 18, AH + 9 - by); } sflSlide(q, C, -390 + cam * 0.1, 296 + dy * 0.55); } } if (dim) { q.fillStyle = 'rgba(2,5,13,' + dim + ')'; q.fillRect(-9, -9, AW + 18, AH + 18); } }

// ---------------------------------------------------------------- fire on a body
// A fighter or an enemy as the night and the fires near it make them: L: [x, y on the screen, how far it reaches, how strong]. The side toward a fire has its colour in
// three steps, that side's edge burns, and the rest is in the night. o: night (its colour), over (only what the light puts on it, to lie over somebody who is drawn
// already), marks (claw marks on it: [age, x, y from its feet, which way, how big]), edge (an edge of light there always is: [x, y, colour])
const SFH_CAN = {}; const sfhCan = (k, w, h) => { let c = SFH_CAN[k]; if (!c) { c = SFH_CAN[k] = document.createElement('canvas'); c.width = 80; c.height = 80; c.q = c.getContext('2d'); } if (c.width < w || c.height < h) { c.width = Math.max(c.width, w + 24); c.height = Math.max(c.height, h + 24); } const g = c.q; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height); return c; };
function sfhBody(q, v, L, o = {}) {
  const st = v && v.st; if (!st || !st.w || v.alpha === 0) return; const w = st.w, h = st.h, sc = st.sc || 1, A = sfhCan('a', w, h), a = A.q, X0 = Math.round(v.x), Y0 = Math.round(v.y + (v.lift || 0)), f = v.flip ? -1 : 1, r = v.p && v.p.roll ? v.p.roll * D2R : 0, pv = (v.p && v.p.piv) || 20, C = Math.cos(r), N = Math.sin(r);
  // a spot of the screen, in its picture
  const spot = (x, y) => { const dx = (x - X0) * f, dy = y - Y0 + (r ? pv : 0), lx = r ? C * dx + N * dy : dx, ly = r ? -N * dx + C * dy - pv : dy; return [(lx - st.ox) / sc, (ly - st.oy) / sc]; };
  if (!o.over) { a.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); a.globalCompositeOperation = 'multiply'; a.fillStyle = v.flashT != null && View.F && View.F.t - v.flashT < 0.07 ? '#1e2438' : o.night || '#4a5a80'; a.fillRect(0, 0, w, h); }
  for (const l of L) {
    const hot = v.flashT != null && View.F && View.F.t - v.flashT < 0.07; const [lx, ly] = spot(l[0], l[1]), R = l[2] / sc, k = Math.min(1.3, l[3]), kb = Math.min(0.62, k * (o.soft || 0.72)); if (k < 0.04) continue; const nx = clamp(lx, 0, w) - lx, ny = clamp(ly, 0, h) - ly; if (Math.hypot(nx, ny) > R) continue;
    const B = sfhCan('b', w, h), b = B.q; b.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); b.globalCompositeOperation = 'multiply'; b.fillStyle = hot ? '#a04c22' : l[4] || '#ff8c40'; b.fillRect(0, 0, w, h); b.globalCompositeOperation = 'lighter'; b.fillStyle = o.warm || '#2c0d04'; b.fillRect(0, 0, w, h);
    b.globalCompositeOperation = 'destination-in'; const g = b.createRadialGradient(lx, ly, 0, lx, ly, R); for (const [u, c] of [[0, 1], [0.34, 1], [0.341, 0.6], [0.54, 0.6], [0.541, 0.3], [0.76, 0.3], [0.761, 0.1], [0.999, 0.1], [1, 0]]) g.addColorStop(u, 'rgba(0,0,0,' + Math.min(1, c * kb) + ')'); b.fillStyle = g; b.fillRect(0, 0, w, h);
    a.globalCompositeOperation = o.over ? 'source-over' : 'lighter'; a.globalAlpha = o.over ? 0.8 : 1; a.drawImage(B, 0, 0); a.globalAlpha = 1;
    const cx = w / 2, cy = h * 0.45, dl = Math.hypot(lx - cx, ly - cy) || 1, E = sfhCan('e', w, h), e = E.q, t = Duo.tinted(st, k > 0.75 ? '#ffc25e' : k > 0.4 ? '#f28c30' : '#c04c1c'), m = (o.rim || 2) / sc; e.drawImage(t, 0, 0, w, h, 0, 0, w, h); e.globalCompositeOperation = 'destination-out'; e.drawImage(st.c, 0, 0, w, h, Math.round(-(lx - cx) / dl * m), Math.round(-(ly - cy) / dl * m), w, h); e.globalCompositeOperation = 'destination-in'; const g2 = e.createRadialGradient(lx, ly, 0, lx, ly, R * 1.1); g2.addColorStop(0, '#000'); g2.addColorStop(0.8, '#000'); g2.addColorStop(0.801, 'rgba(0,0,0,0.5)'); g2.addColorStop(0.999, 'rgba(0,0,0,0.5)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); e.fillStyle = g2; e.fillRect(0, 0, w, h);
    a.globalCompositeOperation = 'source-over'; a.drawImage(E, 0, 0);
  }
  if (o.edge) { const E = sfhCan('e', w, h), e = E.q; e.drawImage(Duo.tinted(st, o.edge[2]), 0, 0, w, h, 0, 0, w, h); e.globalCompositeOperation = 'destination-out'; e.drawImage(st.c, 0, 0, w, h, -Math.round(o.edge[0] * f / sc), -Math.round(o.edge[1] / sc), w, h); a.globalCompositeOperation = 'source-over'; a.drawImage(E, 0, 0); }
  if (o.marks) { a.globalCompositeOperation = 'source-over'; for (const m of o.marks) sfhClaws(a, (m[1] - st.ox) / sc, (m[2] - st.oy) / sc, m[3], m[0], m[4] / sc); }
  a.globalCompositeOperation = 'destination-in'; a.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); Duo.blit(q, { c: A, w, h, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 0 }, X0, Y0, { flip: v.flip, roll: r, piv: v.p && v.p.piv });
}
// three claw marks side by side, d seconds old: pale gold where they have just gone in, then coals, then black
function sfhClaws(q, x, y, dir, d, size = 1) {
  if (d < 0 || d > 1.5) return; const k = 1 - (1 - clamp(d / 0.06, 0, 1)) ** 2, a = 0.86, ca = Math.cos(a) * dir, sa = Math.sin(a), T = d < 0.08 ? ['#a03a18', '#ffb850', '#fff0c0'] : d < 0.26 ? ['#6a2016', '#f28c30', '#ffd074'] : d < 0.6 ? ['#4a1412', '#d4601e', '#f28c30'] : d < 1 ? ['#2c0c10', '#a03a18', '#c04c1c'] : ['#1a080c', '#3a1214', '#6a2016'];
  for (let i = -1; i <= 1; i++) { const L = (i ? 27 : 34) * size, W = (i ? 2.7 : 3.4) * size, ox = x + i * 8 * size * dir, oy = y - L * 0.42 + (i ? 3 : 0) * size; for (const [m, c, u0, u1] of [[1.5, T[0], 0, 1], [0.95, T[1], 0.06, 0.92], [0.42, T[2], 0.16, 0.74]]) { const A = [], B = []; for (let j = 0; j <= 7; j++) { const u = lerp(u0, u1, j / 7) * k, r = W * m * Math.sin(Math.PI * clamp((u / k - u0) / (u1 - u0), 0, 1) ** 0.8), b = 5 * size * Math.sin(u * Math.PI) * dir, X = ox + ca * L * u * 0.75 + b, Y = oy + sa * L * u; A.push([X + r * sa * dir, Y - r * 0.5]); B.unshift([X - r * sa * dir, Y + r * 0.5]); } Duo.poly(q, A.concat(B), c); } }
}
// burning bits that fly off a blow, each a short streak the way it is going, and go out on the way down: from (x, y), d seconds ago
function sfhSparks(q, x, y, d, o = {}) {
  const n = o.n || 9, life = o.life || 0.5, C = ['#ffd888', '#ffb04a', '#f07a24', '#b8441c', '#5a1a14'], s = o.seed || 1; if (d < 0.02) return; for (let i = 0; i < n; i++) { const l = life * (0.5 + 0.7 * hash2(i, s, 901)), u = d / l; if (u >= 1) continue; const a = (o.a || 0) + (hash2(i, s, 902) - 0.5) * (o.spread || 1.6), v = (o.v || 150) * (0.4 + 0.9 * hash2(i, s, 903)), g = o.g == null ? 120 : o.g, at = t => { const e = 1 - Math.exp(-t * 5), r = v * e * 0.3 + 5 + 20 * hash2(i, s, 905); return [x + Math.cos(a) * r, y + Math.sin(a) * r + g * t * t]; }, z = (o.size || 3) > 2.5 && hash2(i, s, 904) > 0.6 && u < 0.5 ? 2 : 1, k = Math.min(4, Math.floor(u * 4.6)); for (let j = 3; j >= 0; j--) { const p = at(Math.max(0, d - j * 0.012)); Duo.rect(q, p[0], p[1], j ? 1 : z, j ? 1 : z, C[Math.min(4, k + (j + 1 >> 1))]); } }
}

// ---------------------------------------------------------------- the last of the sun
// the two of them black against it, on the top of the ridge. It is enormous, half gone behind the edge of the world, and going: the clouds lying across it stay where they are
const SFH_SUN = ['#4a0f12', '#7a1c12', '#ae3214', '#dc561a', '#f58228', '#ffaa40', '#ffcc70'], SFH_EVE = ['#040914', '#081422', '#0d2232', '#173640', '#3a463c', '#6a4426', '#9c4a1a', '#cc661e'];
const sfhSunAt = (T, S, t0) => { const d = T - (t0 || SFLT.pose); return [S.mem.px + 24, S.mem.py - 112 + 15 * d + 9 * d * d, 104]; };
const sfhSunView = ms => sfnView('sfhSun', { W: 672, H: 130, hz: 9, up: 178, f: 560, sun: [330, 2.1], x0: 1500, z0: 2600 }, ms), sfhSunSea = () => { const M = sfhSunView(); return Duo.still('sfhSunSea', 672, 130, (put, D, W, H) => { const C = Duo.ramp(['#040811', '#070f1c', '#0b1a28', '#112836', '#1b3a44', '#4a3a30', '#a04a1c', '#e07424', '#ffb04a']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (M.on[i]) put(x, y, C[Math.floor(clamp(M.v[i] * 9 + (bayer(x, y) - 0.5) * 0.7 - (y < 5 ? 1 : 0), 0, 8.9))]); } }); };
function sfhSunset(q, T, S, o = {}) {
  const gy = S.mem.py + 5, [cx, cy, r0] = o.at || sfhSunAt(T, S), R = Duo.ramp(SFH_SUN), K = Duo.ramp(SFH_EVE), hz = gy - 88;          // hz: the edge of the world
  // the layers of cloud across it: [row, how thick, how far it wanders, how quick]
  const B = [[-26, 1.6, 5, 3], [-15, 2.6, 6, -4], [-3, 3.6, 6, 5], [9, 5, 7, -6]];
  Duo.cel(q, 'sfhSun', T, 14, cx - 330, gy - 260, 660, 260, (x, y, t) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), u = (y - hz) / 40; if (y > hz + 3 * (sfnNz(x * 0.02, 5) - 0.5)) return 0;
    let bar = 0; for (let k = 0; k < 4; k++) { const b = B[k], m = hz + b[0] + b[2] * (sfnNz(x * 0.011 + t * b[3] * 0.012, k * 7) - 0.5) * 2, w = b[1] * clamp(sfnNz(x * 0.009 + k * 3 + t * b[3] * 0.008, 40 + k) * 3.4 - 0.7, 0, 1.5), e = y - m; if (e > -w && e < w) { bar = e < -w + 1.6 ? 2 : 1; break; } }
    if (bar) { const g = Math.exp(-((dx / 150) ** 2)); return bar === 2 ? (r < r0 + 4 ? R[4] : K[clamp(Math.floor(3 + 4.4 * g), 0, 7)]) : r < r0 ? R[u > -0.1 ? 0 : 1] : K[clamp(Math.floor(1.6 + 2.4 * g), 0, 7)]; }
    if (r < r0) { const v = 0.9 - 0.5 * clamp((y - (hz - 96)) / 96, 0, 1) - 0.28 * (r / r0) ** 5 + 0.44 * (sfnNz(x * 0.022 + 2, y * 0.05 - t * 0.35) * 0.6 + sfnNz(x * 0.06, y * 0.13 - t * 0.8) * 0.4 - 0.5); return Duo.tone(R, clamp(v, 0.16, 0.99), x, y, 0.5); }
    if (r < r0 + 2) return R[2]; const v = 0.1 + 0.62 * Math.exp(-(r - r0) / 60) * clamp(1.15 - Math.abs(dy + 40) / 300, 0.3, 1) + 0.3 * Math.exp(-(hz - y) / 26) * Math.exp(-((dx / 260) ** 2)) + 0.12 * (sfnNz(x * 0.006 + 8, y * 0.05) - 0.5); return Duo.tone(K, clamp(v, 0.02, 0.97), x, y, 0.7);
  });
  if (!o.bare) for (let i = 0; i < 26; i++) { const x = cx - 300 + 600 * hash2(i, 1, 733), y = gy - 255 + 90 * hash2(i, 2, 733); if (Math.hypot(x - cx, y - cy) > r0 + 60) Duo.rect(q, x, y, 1, 1, '#8fb4b0'); }
  // the sea of clouds between it and us, the sun along the tops of it
  q.drawImage(sfhSunSea(), Math.round(cx - 330 - 5 * (T - SFLT.pose)), hz - 12);
  // the top of the ridge, black: rock and grass, the wind in it
  const G = '#04060c', E = Duo.seen(); if (!o.bare) Duo.poly(q, SFH_RP.map(p => [S.mem.rx + p[0], S.mem.ry + p[1]]), G); if (!o.bare) for (const [a, b] of [[5, 6], [6, 7], [7, 8]]) { const p = SFH_RP[a], r = SFH_RP[b]; for (let i = 0; i <= 14; i++) Duo.rect(q, S.mem.rx + lerp(p[0], r[0], i / 14) - 1, S.mem.ry + lerp(p[1], r[1], i / 14), 1, 1, '#c8561c'); }
  for (let x = E[0]; x < E[2]; x++) { const top = gy - 2 - 5 * sfnNz(x * 0.03, 4) - 2 * sfnNz(x * 0.2, 9); Duo.rect(q, x, top, 1, 80, G); const g = Math.exp(-(((x - cx) / 130) ** 2)); if (g > 0.3 && hash2(x, 4, 752) > 0.4) Duo.rect(q, x, top, 1, 1, g > 0.7 ? '#b84a1a' : '#6a2416'); }
  for (let i = Math.floor(E[0] / 3); i < E[2] / 3; i++) { const x = i * 3 + 2 * hash2(i, 1, 753), h = (6 + 15 * sfnNz(i * 0.09, 8)) * (0.6 + 0.6 * hash2(i, 2, 753)), l = (sfhLean(x + 400, 3, T, []) * 0.8 + 0.3 * (hash2(i, 3, 753) - 0.5)) * h, y = gy + 1; q.fillStyle = G; for (let k = 0; k < h; k++) { const u = k / h; q.fillRect(Math.round(x + l * u * u), Math.round(y - k - 2), u < 0.5 ? 2 : 1, 1); } if (Math.abs(x + l - cx) < 120 && hash2(i, 5, 753) > 0.35) Duo.rect(q, x + l, y - h - 2, 1, 2, '#d4601e'); }
}
// her on her own in front of the last light, up close
function sflAlone(q, T, S, t0, far) {
  const M = S.mem; sfhSunset(q, T, S, { bare: true, at: [M.px + 8, M.py - 34, 76] }); if (far) far(q, M.px + 8, M.py - 34); const v = View.of(S.a.partner), L = SFLT;
  // light along her edges (not while the string goes, or its smear lights up too)
  if (!sflIn(T, [L.let, L.let + 0.14])) for (const [x, y] of [[1, -1], [-1, -1], [0, -1], [1, 0], [-1, 0]]) Duo.shape(q, v, y ? '#ffcf70' : '#e87a30', { dx: x, dy: y });
}

// ---------------------------------------------------------------- half an arrow, and out of it a hawk
// d seconds after his blade has gone through it lengthways, (x, y) the middle of this half, g: -1 the upper half (the far hawk), 1 the lower (the near one). The half peels
// off, its cut face coals; the coals catch along its length; the flames draw together into a shoulder, an elbow, fingers; the wood goes; the head turns, and looks
const SFH_HD = 0.52, sfhHk = (d, a, b) => smooth(clamp((d / SFH_HD - a) / (b - a), 0, 1));
// a sheet of tongues of fire that joins up on all sides (256 by 256, 0 nothing .. 7 palest): each a body with a dark edge, hot low down in the middle, its end torn off. Kept
function sfhTongues() {
  if (Duo._st.sfhTg) return Duo._st.sfhTg; const D = new Uint8Array(65536);
  for (let i = 0; i < 150; i++) { const big = i < 60, L = (big ? 74 : 40) * (0.7 + 0.7 * hash2(i, 1, 971)), w = (big ? 15 : 7.5) * (0.7 + 0.6 * hash2(i, 2, 971)), x0 = hash2(i, 3, 971) * 256, y0 = hash2(i, 4, 971) * 256, ph = hash2(i, 5, 971) * 6.3, am = 3 + 6 * hash2(i, 6, 971), hot = 0.55 + 0.45 * hash2(i, 7, 971);
    for (let h = 0; h < L; h++) { const u = h / L, m = x0 + am * Math.sin(ph + u * 3.4) * u * 1.5, e = w * Math.min(1, 0.35 + u * 3.6) * (1 - u) ** 0.62 * (0.86 + 0.28 * sfnNz(h * 0.09, i * 3)); for (let x = Math.floor(m - e); x <= m + e; x++) { const d = Math.abs(x + 0.5 - m) / (e + 0.01), z = (1 - d ** 1.7) * (1.12 - u * 0.95) * hot, k = d > 1 - 1.3 / (e + 0.5) || u > 0.94 ? 1 : 1.6 + z * 6.6; D[(Math.floor(y0 - h) & 255) * 256 + (x & 255)] = Math.max(1, Math.min(7, Math.floor(k + (bayer(x & 255, h & 255) - 0.5) * 0.5))); } } }
  return Duo._st.sfhTg = D;
}
function sfhHatch(q, x, y, sc, g, d, T, ang, wide = 1) {
  const S = sfhSheet(SFH_FIRE), W = S.W, cx = W >> 1, cy = S.H >> 1, a = ang * D2R, dx = Math.cos(a), dy = Math.sin(a), L = 52 * sc * 0.82, gb = sfhHk(d, 0.2, 0.62), gw = sfhHk(d, 0.34, 0.74), gf = sfhHk(d, 0.46, 1), burn = 1.25 * sfhHk(d, 0.42, 0.86), hot = sfhHk(d, 0, 0.16), m = 1.15 * sc * 0.8;
  if (gb > 0.02) sfhBird(S, cx, cy, sc, d > SFH_HD * 0.93 ? 'up0' : 'up4', g > 0 ? 12 : 0, -ang, g > 0 ? 14 : 24, { gb, gw, gf: Math.max(0.02, gf), v: Math.floor(T * 30), look: 34 * (1 - sfhHk(d, 0.72, 0.96)) * (gb > 0.5 ? 1 : 0), level: 0.6 });
  // the flames off the cut: low all the way along it, tall where the shoulder is going to be, blown back
  const fk = sfhHk(d, 0.03, 0.28) * (1 - sfhHk(d, 0.52, 0.86)); if (fk > 0.02) { const R = S.R, G = sfhTongues(), half = L * 0.47, tall = (7 + 20 * sfhHk(d, 0.14, 0.44)) * sc * 0.8 * fk; for (let h = -2; h < tall * 1.35; h++) for (let s = -half - 26; s <= half; s++) {
    const b = s + h * 0.62 + 5 * (sfnNz(h * 0.03 - T * 1.7, 4) - 0.5) * Math.min(1, h / 8), u = b / half; if (u < -1 || u > 1) continue; const e = tall * (0.3 + 0.75 * Math.exp(-(((u - 0.3) / 0.4) ** 2))) * (0.3 + 1.4 * sfnNz(b * 0.09 / Math.sqrt(sc), T * 1.9 + 6)) * Math.min(1, (1 - Math.abs(u)) * 6), z = 1 - Math.max(0, h) / e + 0.9 * (sfnNz(b * 0.09 + 3, h * 0.04 - T * 2.9) - 0.5) + 0.17 * (G[((Math.round(h * -1 + T * 210) & 255) << 8) + (Math.round(b + 40 * g) & 255)] - 4); if (z < 0.12) continue;
    const X = Math.round(cx + dx * s + dy * h * 0), Y = Math.round(cy + dy * s - h); if (X < 2 || Y < 2 || X > W - 3 || Y > S.H - 3) continue; S.D[Y * W + X] = R[clamp(Math.floor(z * 5.4 + 0.4 - 1.2 * Math.max(0, h) / (tall + 6)), 0, 7)]; if (X < S.x0) S.x0 = X; if (X > S.x1) S.x1 = X; if (Y < S.y0) S.y0 = Y; if (Y > S.y1) S.y1 = Y; } }
  sfhOut(S, Duo.hex('#12050c'));
  if (burn < 1.2) { S.x0 = Math.min(S.x0, cx - 60); S.D && 0; const Z = { D: S.D, W: S.W, H: S.H, x0: 1e9, y0: 1e9, x1: -1, y1: -1 }; sflArrow(Z, null, cx - 8 + dx * L * 0.5, cy - 8 + dy * L * 0.5, dx, dy, L, m, false, { half: g > 0 ? 1 : -1, t: T, burn, hot }); if (Z.x1 > 0) { S.x0 = Math.min(S.x0, Z.x0 - 1); S.y0 = Math.min(S.y0, Z.y0 - 1); S.x1 = Math.max(S.x1, Z.x1 + 1); S.y1 = Math.max(S.y1, Z.y1 + 1); } }
  const w = S.x1 - S.x0 + 1, h = S.y1 - S.y0 + 1; if (w < 2 || h < 2) return; const K = sfhCan('hatch', w, h); K.q.putImageData(S.im, -S.x0, -S.y0, S.x0, S.y0, w, h); q.drawImage(K, 0, 0, w, h, Math.round(x) + S.x0 - cx, Math.round(y) + S.y0 - cy, w, h); void wide;
}
// where the two halves of the first arrow are, d seconds after the cut: [x, y, how big, how it is turned]
const sfhHalfAt = (S, g, d) => { const b = S.mem.cutAt(0), u = clamp(d / SFH_HD, 0, 1.4), e = 1 - (1 - Math.min(1, u)) ** 2, o = 4 * Math.max(0, 1 - u * 4); return g > 0 ? [b[0] + 26 + 40 * u, b[1] + 3 + 5 * e, 1.5, o + 7 * e * (1 - smooth(clamp(u * 1.6 - 0.6, 0, 1)) * 2)] : [b[0] + 24 - 44 * e * u, b[1] - 3 - 62 * e, 1.18 + 0.2 * Math.max(0, 1 - u * 4), -o - 16 * e]; };
const SFH_THRU = 0.055;          // how long after the blade has met its point an arrow has gone right through

// ---------------------------------------------------------------- the hunt
// All of it is in the crag's own measure: X along the rock, and sflCam(S, T) is how far the camera has gone. Each blow of a hawk: [when, whom, which hawk,
// which side it comes from (-1 left), how hard]
const SFL_RAKES = [[5.46, 0, 0, -1, 0.45], [5.96, 0, 1, 1, 0.45], [6.68, 1, 2, -1, 0.6], [6.92, 0, 0, 1, 0.45], [7.14, 1, 3, -1, 0.6], [7.32, 2, 4, -1, 0.6], [7.52, 0, 1, -1, 0.45], [7.68, 1, 5, 1, 0.6], [7.86, 2, 2, -1, 0.6], [8.06, 2, 0, 1, 0.6]];
const SFL_BEATS = [8.36, 8.72, 9.08, 9.44, 9.8, 10.14], SFL_CUTS = [4.56, 6.2, 6.72, 8.12, 8.46, 8.76, 9.02, 9.24, 9.46, 9.64, 9.8, 9.95, 10.1, 10.24, 11.72, 7.24, 7.62];
// the wall's own blows: [when, whom]
const SFL_WALLS = [[8.38, 0], [8.56, 1], [8.74, 2], [8.92, 0], [9.1, 1], [9.26, 2], [9.44, 0], [9.58, 1], [9.74, 2], [9.9, 0], [10.02, 1], [10.16, 2]];
const sflCam = (S, T) => { const C = S.mem.cam, k = clamp((T - SFLT.out) * 60, 0, C.length - 1.001), i = k | 0; return lerp(C[i], C[i + 1], k - i); };
// where an enemy stands on the rock
function sflFoeX(S, i, T) {
  const F = S.mem.foe[i]; let x = F.x0; for (const r of F.hits) if (T > r[0] && r[0] < 8.2) x += r[5] * (1 - Math.exp(-(T - r[0]) * 8)); if (T <= SFL_BEATS[0]) return x; let p = 0; for (const b of SFL_BEATS) if (T > b) p += psEase.out(clamp((T - b) / 0.32, 0, 1)) / SFL_BEATS.length; x = lerp(x, F.xb, p);
  if (T > SFLT.push) x += 26 * (1 - Math.exp(-(T - SFLT.push) * 6)); return x;
}
// how far the last piece of the rock has tipped and dropped
const sflTip2 = T => { const d = T - SFLT.crack; return d <= 0 ? [0, 0] : [0.03 * Math.min(1, d * 14) + 0.5 * clamp((d - 0.08) / 0.6, 0, 1) ** 2, d < 0.3 ? 2 : 2 + 620 * (d - 0.3) ** 2]; }, sflDropAt = (X, T) => { const [a, f] = sflTip2(T); return Math.max(0, Math.tan(a) * (X - SFL_CRK) + f); };
// the middle of its back, where the claws go in
const sflBack = (S, i, T) => { const F = S.mem.foe[i], o = S.J.L[i]; return [sflFoeX(S, i, T), o.y - F.hp + sflDropAt(F.x0, SFLT.out)]; };
// a way through the air: K: [T, X, Y, z (1 near us, -1 far off)], round its corners smoothly
function sflFly(K, T) {
  const n = K.length - 1; if (T <= K[0][0]) return K[0].slice(1); if (T >= K[n][0]) return K[n].slice(1); let i = 0; while (i < n - 1 && K[i + 1][0] <= T) i++; const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n, i + 2)], h = c[0] - b[0], u = (T - b[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map(j => { const m = (c[j] - a[j]) / Math.max(0.02, c[0] - a[0]) * h, r = (d[j] - b[j]) / Math.max(0.02, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * c[j] + (u3 - u2) * r; });
}
// the six that hunt: out of his cut, on to one, up, round, and down on another
function sflWays(S) {
  const M = S.mem, W = []; for (let h = 0; h < 6; h++) {
    const c = h >> 1, t0 = SFL_CUTS[c], b = M.cutAt(c), up = h % 2 ? 1 : -1, A = u => sfhHalfAt(S, h ? -1 : 1, u * SFH_HD), K = c ? [[t0, b[0], b[1], 0], [t0 + 0.2, b[0] + 26, b[1] + up * 7 - 3, 0.1]] : [0, 0.4, 0.8, 1.04].map(u => { const p = A(u); return [t0 + u * SFH_HD, p[0], p[1], h ? -0.3 : 0.5]; }), R = SFL_RAKES.filter(r => r[2] === h).map(r => { const p = sflBack(S, S.J.i(r[1]), r[0]); return [r[0], p[0] + r[3] * 7, p[1] - 15, -r[3]]; }); let a = c ? [t0 + 0.34, b[0] + 52, b[1] - (h % 2 ? 26 : 34), 1] : h ? [t0 + 0.72, b[0] + 70, b[1] - 66, 1] : [t0 + 0.66, b[0] + 92, b[1] - 40, 1];
    for (const [ri, r] of R.entries()) {
      if (!h && !ri) { K.push([t0 + 0.64, b[0] + 82, b[1] - 34, 0.5], [r[0] - 0.17, r[1] - 62, r[2] - 58, 0.42], [r[0] - 0.09, r[1] - 34, r[2] - 34, 0.2]); a = r; continue; }
      const dt = r[0] - a[0], d = r[3], z = (h + (r[0] * 10 | 0)) % 2 ? 1 : -1; K.push([a[0], a[1], a[2], K.length > 2 ? 0.25 * z : 0]); if (K.length > 3) K.push([a[0] + 0.15, a[1] + a[3] * 58, a[2] - 38, 0.3 * z]);
      if (a[3] === d) { if (dt > 0.75) K.push([a[0] + dt * 0.45, (a[1] + r[1]) / 2 + d * 14, Math.min(a[2], r[2]) - 84, 0.95 * z]); if (dt > 0.42) K.push([r[0] - Math.min(0.3, dt * 0.36), r[1] - d * 116, r[2] - 78, -0.35 * z]); } else if (dt > 0.42) K.push([a[0] + dt * 0.52, r[1] + a[3] * 104, Math.min(a[2], r[2]) - 76, 0.9 * z]);
      K.push([r[0] - 0.11, r[1] - d * 46, r[2] - 34, 0]); a = r;
    }
    K.push([a[0], a[1], a[2], 0], [a[0] + 0.16, a[1] + a[3] * 60, a[2] - 44, 0.2], [Math.max(a[0] + 0.5, 8.3), a[1] + a[3] * 20 - 90, 120 + h * 9, -0.4], [Math.max(a[0] + 0.9, 8.75), a[1] + 40, 130 + h * 10, 0]); K.sort((p, r) => p[0] - r[0]); W.push({ K, hits: R.map(r => r[0]) });
  } return W;
}
// where the front of the wall is, and hawk j's own place in it
const sflWallX = (S, T) => { const L = S.mem.lead; let x = sflFoeX(S, L, Math.min(T, SFLT.push)) - 58; for (const b of SFL_BEATS) { const d = T - b; if (d > -0.16 && d < 0.3) x += 16 * Math.sin(clamp((d + 0.16) / 0.46, 0, 1) * Math.PI); } return x; };

// one of the six at T
function sflHunter(S, h, T) {
  const w = S.mem.ways[h], t0 = SFL_CUTS[h >> 1]; if (T < t0) return null; if (h < 2 && T < t0 + SFH_THRU) return null; if (h < 2 && T < t0 + SFH_HD) { const d = T - t0, p = sfhHalfAt(S, h ? -1 : 1, d); return { h, t0, x: p[0], y: p[1], z: h ? -0.3 : 0.5, sc: p[2], ang: p[3], hatch: d, gb: 0.25 + 0.75 * d / SFH_HD, v: 0 }; } const p = sflFly(w.K, T), a = sflFly(w.K, T - 0.03), b = sflFly(w.K, T + 0.03), f = v => Math.atan2((v[1][2] - v[0][2]) * 90, v[1][0] - v[0][0]), y1 = f([a, p]), y2 = f([p, b]); let dy = y2 - y1; if (dy > Math.PI) dy -= TAU; if (dy < -Math.PI) dy += TAU; const vx = (b[0] - a[0]) / 0.06, vy = (b[1] - a[1]) / 0.06, vz = (b[2] - a[2]) / 0.06 * 90, sp = Math.hypot(vx, vy, vz), yaw = (y1 + dy / 2) / D2R, pitch = clamp(Math.atan2(-vy, Math.hypot(vx, vz)) / D2R, -60, 48), sg = Math.cos(yaw * D2R) >= -0.05 ? 1 : -1, roll = clamp(sg * 18 + dy / 0.03 * 5, -60, 60); let pose = null;
  let nr = p[2]; for (const t of w.hits) { const c = T - t; if (Math.abs(c) < 0.2) nr = Math.max(nr, 0.04); if (c > -0.17 && c < 0.07) pose = c < 0 ? 'claw' : 'claw2'; else if (c > -0.36 && c <= -0.17 && pitch < -18) pose = 'stoop'; } const ph = T * 4.3 + h * 0.37, d = T - t0; if (!pose) pose = pitch < -42 ? 'half' : Math.floor(ph) % 4 === 3 && Math.abs(pitch) < 24 && d > 0.8 ? 'glide' : SFL_BEAT[Math.floor(ph * 8) % 8];
  const gb = clamp((d - 0.02) / 0.08, 0, 1), gw = clamp((d - 0.06) / 0.12, 0, 1); if (h > 1 && d < 0.2) pose = gw < 0.5 ? 'up3' : gw < 1 ? 'up4' : 'up0'; if (h < 2 && d < SFH_HD + 0.16) pose = d < SFH_HD + 0.05 ? 'up0' : d < SFH_HD + 0.1 ? 'dn1' : 'dn2'; const o = { x: p[0], y: p[1], z: nr, h, t0, sc: 1.28 + 0.34 * p[2], pose, yaw, pitch: gw < 1 ? pitch * gw : pitch, roll: gw < 1 ? 8 : roll, v: Math.floor(T * 14) + h, gb, gw };
  const k = smooth(clamp((T - 8.3) / 0.5, 0, 1)); if (k > 0) { const e = sfhSeatAt(S, h, T); if (k >= 1) return e; for (const n of ['x', 'y', 'z', 'sc']) o[n] = lerp(o[n], e[n], k); if (k > 0.6) { o.yaw = e.yaw; o.pitch = e.pitch; o.roll = e.roll; } } return o;
}
// the two big ones out of the last arrow of all
function sflLastPair(S, g, T) {
  const d = T - SFLT.cleave; if (d < SFH_THRU) return null; const p = S.mem.cutAt(14), H = 0.24, e = Math.max(0, Math.min(d, 0.36) - 0.2), X = p[0] + (g > 0 ? 42 : 38) + 150 * Math.min(d, 0.3) + 66 * smooth((Math.min(d, 0.3) - SFH_THRU) / 0.18) + 5200 * e * e + 700 * Math.max(0, d - 0.36), over = X - SFL_END + 20, ph = (d - 0.36) * 4; if (d < H) { const u = (d - SFH_THRU) / (H - SFH_THRU); return { x: X, y: p[1] + g * 8 - (g > 0 ? 14 : 72) * smooth(u), z: g > 0 ? 0.9 : 0.4, sc: lerp(2.35, g > 0 ? 2.7 : 2.3, u), big: g, hatch: u * SFH_HD, ang: g > 0 ? lerp(8, 4, u) : lerp(-8, -12, u), gb: u, v: 0 }; } return { x: X, y: p[1] - (g > 0 ? 10 : 76) - 22 * smooth(clamp((d - H) * 6, 0, 1)) + (over > 0 ? over * 0.5 + over * over * 0.005 : 0), z: g > 0 ? 0.9 : 0.4, sc: g > 0 ? 2.7 : 2.3, big: g, pose: d < 0.3 ? 'dn1' : d < 0.34 ? 'dn2' : d < 0.4 ? 'dn3' : over > 40 ? 'stoop' : SFL_BEAT[Math.floor(ph * 8) % 8], yaw: g > 0 ? 15 : 0, pitch: over > 0 ? -Math.min(45, over * 0.4) : 6, roll: g > 0 ? 15 : 30, v: 0 };
}
// all of them at T, the far ones first
function sflAloft(S, T) {
  const L = []; for (let h = 0; h < 6; h++) { const o = sflHunter(S, h, T); if (o) L.push(o); } if (T > 7.2) { for (let k = 0; k < SFL_WALLS.length; k++) { const o = sfhLunge(S, k, T); if (o) L.push(o); } for (let k = 3; k < SFL_CUTS.length; k++) if (k !== 14) for (const g of [k & 1]) { const o = sfhSmall(S, k, g, T); if (o) L.push(o); } } for (const g of [-1, 1]) { const o = sflLastPair(S, g, T); if (o) L.push(o); } if (T > SFLT.push) for (let j = 0; j < 9; j++) { const o = sfhOver(S, j, T); if (o) L.push(o); } return L.sort((a, b) => a.z - b.z);
}
const sfhAl = (S, T) => { if (S.mem.alT !== T) { S.mem.alT = T; S.mem.al = sflAloft(S, T); } return S.mem.al; };
// what burns at T, in the ridge's own measure: [X, Y, how far it reaches, how strong], the strongest first
function sfhFires(S, T) {
  if (S.mem.fiT === T) return S.mem.fi; const c = sflCam(S, T), L = []; for (const o of sfhAl(S, T)) { if (o.x < c - 120 || o.x > c + AW + 120 || o.dim || o.small || (T > 8.75 && o.z < 0)) continue; L.push([o.x, o.y, 52 + 46 * o.sc, (0.5 + 0.2 * o.z) * (o.gb == null ? 1 : 0.35 + 0.65 * o.gb) * (0.94 + 0.12 * hash2(Math.floor(T * 14), o.v | 0, 905))]); }
  if (T > 7.6 && T < SFLT.over) { const up = sfhRise(T), X = sflWallX(S, T) - 210 * (1 - up) ** 1.4, k = up * (1 - sfhGone(T)), g = 1 + 0.25 * sfhSurge(T); L.push([X + 18, 220, 150, 0.62 * k * g], [X - 130, 214, 170, 0.5 * k], [X + 104, 140, 170, 0.3 * k * g]); }
  for (const f of S.mem.fires) { const d = T - f[0]; if (d >= 0 && d < f[4]) L.push([f[1](T), f[2], f[3], f[5] * (1 - d / f[4]) ** 1.5]); } L.sort((a, b) => b[3] * b[2] - a[3] * a[2]); S.mem.fiT = T; return (S.mem.fi = L);
}
// the grass under their wings
const sfhPress = (S, T) => { const P = []; for (const o of sfhAl(S, T)) if (o.y > 170 && !o.dim) P.push([o.x, 46 * o.sc, 1.5 * clamp((o.y - 170) / 70, 0, 1), 1]); if (T > 7.6 && T < SFLT.over) { const up = sfhRise(T); P.unshift([sflWallX(S, T) - 210 * (1 - up) ** 1.4 + 60, 230, 1.7 * up, 0]); } return P.slice(0, 5); };
// the way one of them has come, still burning: a torn tail of fire behind it that comes apart into scraps, darker the longer ago it was. P: where it was, from now backward
function sfhTrail(q, P, w, T, seed) {
  const n = P.length - 1; if (n < 3) return; const E = (u, r) => { const i = Math.min(n - 0.01, Math.max(0, u) * n), k = i | 0, f = i - k, a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [lerp(a[0], b[0], f) - (b[1] - a[1]) / l * r, lerp(a[1], b[1], f) + (b[0] - a[0]) / l * r - 7 * u * u]; };
  // scraps, each a bent lick lying along the way it went; the ones behind first
  for (let i = 15; i >= 0; i--) { const u = ((i + hash2(i, seed, 906)) / 16 + T * 1.3) % 1, v = u * 0.92, s = (hash2(i, seed + Math.floor(i / 16 + T * 1.3), 907) - 0.5) * 2, L = (0.2 + 0.12 * hash2(i, seed, 908)) * (1 - v * 0.45), r = w * 0.42 * (1 - v) ** 0.7 * (0.6 + 0.6 * hash2(i, seed, 909)) * Math.min(1, 0.45 + u * 8), o = s * w * (0.25 + 0.6 * v); if (r < 0.7) continue; const c = v < 0.16 ? 3 : v < 0.38 ? 2 : v < 0.68 ? 1 : 0, C = ['#4a1014', '#8a2216', '#cc4c1a', '#f28c30', '#ffc45c'];
    for (const [m, k, z] of [[1, c, 1], [0.5, c + 1, 0.62]]) { const A = [], B = []; for (let j = 0; j <= 6; j++) { const t = j / 6, e = m * r * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88) ** 0.6), p = v + t * L * z, b = o * (1 + 0.5 * t) + 2 * Math.sin(t * 5 + i + T * 9); if (p > 1) break; A.push(E(p, b + e)); B.unshift(E(p, b - e)); } if (A.length > 2) Duo.poly(q, A.concat(B), C[k]); } }
  for (let i = 0; i < 6; i++) { const u = (hash2(i, seed, 916) + T * 1.5) % 1, p = E(0.25 + 0.75 * u, w * 1.5 * (hash2(i, seed, 917) - 0.5) * 2), s = u < 0.5 ? 2 : 1; Duo.rect(q, p[0], p[1], s, s, u < 0.3 ? '#ffb850' : u < 0.65 ? '#d4601e' : '#6a2016'); }
}
// the two big ones, each picture kept (painted ahead)
const sfhBigPic = o => { const P = Math.round(o.pitch / 15) * 15, k = 'sfhBig' + o.big + o.pose + P; return Duo._st[k] || (Duo._st[k] = sflHawkPic(o.sc, o.pose, o.yaw, P, o.roll, {})); };
function sflFlock(q, S, T, near) {
  const c = sflCam(S, T), M = S.mem; for (const o of sfhAl(S, T)) { if (o.z >= 0 !== near || o.x - c < -110 || o.x - c > AW + 110 || o.y > AH + 90) continue;
    if (o.hatch != null) { sfhHatch(q, o.x - c, o.y, o.sc, o.big || (o.h ? -1 : 1), o.hatch, T, o.ang); continue; }
    if (o.big) { const e = sfhBigPic(o); q.drawImage(e.c, Math.round(o.x - c) + e.ox, Math.round(o.y) + e.oy); continue; }
    if (o.path && o.path.length > 3) sfhTrail(q, o.path.map(p => [p[0] - c, p[1]]), 8 * o.sc, T, o.v + 40);
    if (o.h != null && T - o.t0 > 0.3) { const P = [], f = o.fold || 0; for (let k = 0; k <= 10; k++) { const t = T - 0.03 - k * 0.026; if (t < o.t0 + 0.1) break; const p = sflFly(M.ways[o.h].K, t); P.push([p[0] - c, p[1]]); } if (P.length > 3 && f < 0.5) sfhTrail(q, P, 8.5 * o.sc, T, o.h + 1); }
    sflHawk(q, o.x - c, o.y, o.sc, o.pose, o.yaw, o.pitch, o.roll, o.v, o); }
}

// ---- what the claws leave: three tears side by side, the way the hawk was going, hot in the middle, and a few burning bits off them
function sflRake(q, x, y, dir, d, size = 1, seed = 1) {
  if (d < 0 || d > 0.24) return; d = Math.floor(d * 30 + 0.01) / 30; const k = 1 - (1 - clamp(d / 0.07, 0, 1)) ** 2, out = smooth(clamp((d - 0.06) / 0.17, 0, 1)), a = 0.62 + 0.14 * (seed % 3 - 1), ca = Math.cos(a) * dir, sa = Math.sin(a), C = ['#3a0c12', '#a82a16', '#ee6c1e', '#ffc458'];
  for (let i = -1; i <= 1; i++) { const L = (i ? 38 : 50) * size, w = (i ? 3 : 4.4) * size * (1 - out), ox = x + i * 9 * sa * size * dir - ca * L * 0.42, oy = y - i * 9 * Math.abs(ca) * size - sa * L * 0.42, s0 = out * 0.7, s1 = k; if (s1 <= s0 || w < 0.4) continue; const at = (u, m) => { const W = w * Math.sin(Math.PI * clamp((u - s0) / (s1 - s0), 0, 1)) ** 0.7 * m, b = 7 * Math.sin(u * Math.PI) * size; return [ox + ca * L * u + sa * (b + W) * dir, oy + sa * L * u - Math.abs(ca) * (b + W)]; }; for (const [m, c] of [[1.7, 0], [1.15, 1], [0.8, 2], [0.36, 3]]) { const A = [], B = []; for (let j = 0; j <= 8; j++) { const u = lerp(s0, s1, j / 8); A.push(at(u, m)); B.unshift(at(u, -m)); } Duo.poly(q, A.concat(B), C[c]); } }
  for (let i = 0; i < 7; i++) { const v = 90 + 130 * hash2(i, seed, 795), b = a + (hash2(i, seed, 796) - 0.5) * 1.5, X = x + Math.cos(b) * dir * v * d, Y = y + Math.sin(b) * v * d * 0.7 - 60 * d + 260 * d * d, s = (3.6 - 11 * d) * (0.6 + 0.7 * hash2(i, seed, 797)); if (s > 0.8) { Duo.rect(q, X - s / 2 - 1, Y - s / 2 - 1, s + 2, s + 2, C[0]); Duo.rect(q, X - s / 2, Y - s / 2, s, s, C[d < 0.1 ? 3 : 2]); } }
}
// their heels ploughing: the furrow each one leaves, and the earth it throws up
function sflFurrow(q, S, T) {          // at every beat it is shoved along: a gouge that starts shallow and ends deep, torn, with the earth it pushed up at the end of it
  const c = sflCam(S, T); S.J.each((i, o) => { const w = 15 + 9 * o.w, stop = Math.min(T, SFLT.crack); for (let k = 0; k < SFL_BEATS.length; k++) { const b = SFL_BEATS[k]; if (T < b) break; const a = sflFoeX(S, i, b) + w * 0.2, z = sflFoeX(S, i, Math.min(stop, b + 0.32)) + w * 0.5, n = z - a, age = T - b; if (n < 5 || z - c < -30 || a - c > AW + 20) continue;
    const mid = X => o.y + 3 + 9 * (sfnNz(X * 0.013, i * 3 + 2) - 0.5) + 3 * (sfnNz(X * 0.06, i * 3 + 7) - 0.5), y = X => mid(X) + (T >= SFLT.crack && X > sflCrack(o.y + 3) ? sflDropAt(X, T) : 0), E = age < 0.3 ? '#8a3a1c' : age < 0.8 ? '#4c2620' : '#1e242e';
    for (let X = Math.floor(a); X < z; X++) { const x = Math.round(X - c); if (x < -8 || x > AW + 8) continue; const u = (X - a) / n, h = (0.6 + 4.2 * u ** 0.7) * (0.35 + 1.1 * sfnNz(X * 0.045, i * 5 + 3)) * Math.min(1, (z - X) / 4 + 0.3); if (h < 1.1) continue; const Y = Math.round(y(X)), t = Math.round(h * 0.45), e = Math.round(h * 0.55), j = sfnNz(X * 0.16, i + 40); q.fillStyle = '#04050a'; q.fillRect(x, Y - t, 1, t + e); if (j > 0.42) { q.fillStyle = E; q.fillRect(x, Y + e, 1, 1); } if (j < 0.5) { q.fillStyle = '#141a22'; q.fillRect(x, Y - t - 1, 1, 1); } }
    const X = z - 1, r = Math.min(11, 3 + n * 0.12), Y = y(X); for (let m = -r; m <= r; m++) { const g = Math.max(1, Math.round(r * 0.62 * Math.sqrt(1 - (m / (r + 0.5)) ** 2) * (0.7 + 0.6 * hash2(m + 20, i * 9 + k, 908)))), x = Math.round(X + m - c), l = m < 0 ? 0 : 1; q.fillStyle = l ? '#0b0f17' : '#161c26'; q.fillRect(x, Math.round(Y + 2 - g), 1, g); if (hash2(m + 40, i * 9 + k, 909) > 0.35) { q.fillStyle = l ? '#1e242e' : E; q.fillRect(x, Math.round(Y + 2 - g), 1, 1); } } } });
}
const SFL_DIRT = ['#05070c', '#0e131c', '#1c2430', '#5a2a1a', '#c8601e'];
function sflClods(q, S, T) {
  const c = sflCam(S, T); S.J.each((i, o) => { for (let k = 0; k < SFL_BEATS.length; k++) { const b = SFL_BEATS[k], d = T - b; if (d < 0 || d > 0.7) continue; for (let m = 0; m < 3; m++) { const t = b + m * 0.07; if (T > t) Duo.debris(q, sflFoeX(S, i, t) - c + 16, o.y + 4, T - t, SFL_DIRT, { n: 5, spread: 44, h: 22 + 8 * m, size: 3.6, seed: i * 31 + k * 7 + m, dir: 1, stay: 0.08 }); } } });
}
const sflUnder = (q, x, y, w, a = 1) => { for (let j = -3; j <= 3; j++) { const n = Math.round(w * Math.sqrt(1 - (j / 3.6) ** 2)); q.fillStyle = 'rgba(2,3,8,' + 0.6 * a + ')'; q.fillRect(Math.round(x - n), Math.round(y + j), n * 2, 1); } };
const SFH_CHIP = ['#04060c', '#0b111c', '#16202e', '#27364a', '#8a4a24'];
// the last piece of the ridge, once it has broken off: it tips and goes, its columns sliding down past the break
function sfhSlabDraw(q, S, T, near, L, P, sun) { const c = sflCam(S, T), K = sfhGround(q, near ? 'slabN' : 'slabF', T, c, near, L, P, { sun, slab: 1, raw: true, hz: 15 }), [a] = sflTip2(T), gap = 3 * Math.min(1, (T - SFLT.crack) * 12) + 26 * a, x0 = Math.max(0, SFL_CRK - 60 - K.x0); for (let x = x0; x < 760; x += 3) { const X = K.x0 + x; if (X > SFL_END + 20) break; q.drawImage(K.c, x, 0, 3, SFH_RH, Math.round(X - c + gap), SFH_RY + Math.round(sflDropAt(X, T)), 3, SFH_RH); } }
// the crack, going down through the rock with the fire showing in it, and then the broken edge it leaves, cooling
function sfhCrack(q, S, T) {
  const d = T - SFLT.push - 0.02; if (d < 0 || T > SFLT.over) return; const c = sflCam(S, T), Y0 = sflTopY(SFL_CRK) - 1, n = clamp(d / 0.16, 0, 1) * 130, k = Math.max(0, 1 - Math.max(0, T - SFLT.crack - 0.12) / 0.5); if (k <= 0) return; const go = (w, col) => { for (let j = 0; j < n; j += 2) { const Y = Y0 + j, r = w * (0.5 + 0.9 * sfnNz(Y * 0.05, 5)) * (1 - 0.5 * j / 130) * k; if (r < 0.5) continue; Duo.rect(q, sflCrack(Y) - c - r, Y, r * 2 + 1, 2, col); } }; const g = 1 + 1.5 * clamp((T - SFLT.crack) * 5, 0, 1); go(5.2 * g, '#3a1214'); go(3.9 * g, '#02040a'); for (let j = 0; j < n; j += 2) { const Y = Y0 + j, r = 3.9 * g * (0.5 + 0.9 * sfnNz(Y * 0.05, 5)) * (1 - 0.5 * j / 130) * k; if (r > 0.8) Duo.rect(q, sflCrack(Y) - c - r - 1, Y, 2, 2, j < 34 ? '#ff9a38' : j < 76 ? '#c4401a' : '#6a2016'); }
  for (const [j, s, l] of [[14, 1, 26], [30, -1, 34], [44, 1, 18], [58, -1, 22]]) { if (n < j) continue; const Y = Y0 + j, e = clamp((d - 0.05) * 7, 0, 1) * l; for (let i = 0; i < e; i += 2) Duo.rect(q, sflCrack(Y) - c + s * i, Y + i * 0.35 + 4 * (sfnNz(i * 0.12, j) - 0.5), 2, 2, i < e * 0.4 ? '#02040a' : '#0b111c'); }
}
// stones off the edge
function sflStones(q, S, T) {
  const c = sflCam(S, T), go = (t0, n, x0, w, sd, big) => { for (let i = 0; i < n; i++) { const t = t0 + 0.5 * hash2(i, sd, 801) * (n > 6 ? 1 : 0.2), d = T - t; if (d < 0 || d > 1.1) continue; const X = x0 + w * (hash2(i, sd, 802) - 0.3), s = big * (0.4 + 0.8 * hash2(i, sd, 803) ** 1.5); Duo.chunk(q, X - c + (16 + 30 * hash2(i, sd, 804)) * d, 296 - 14 * d + 520 * d * d + 6 * hash2(i, sd, 805), s, i + d * 6 * (i % 2 ? 1 : -1), SFH_CHIP, i + sd); } };
  go(9.8, 5, SFL_END - 14, 14, 3, 4); go(10.16, 14, SFL_END - 18, 22, 7, 7); go(10.3, 3, SFL_END - 12, 14, 23, 13); go(10.55, 9, SFL_END - 18, 22, 29, 6); go(10.75, 8, SFL_END - 22, 26, 11, 5); go(11.2, 6, SFL_END - 16, 20, 13, 4); go(SFLT.crack, 16, SFL_CRK + 4, 26, 17, 6); go(SFLT.crack + 0.1, 12, SFL_CRK + 90, 170, 19, 7);
}
// the arrow going through his blade: whole on this side of it, in two lengthways on the other, the cut catching. tip: its point, x: where the blade is
function sfhCleft(q, tip, x, y, L, m, T) {
  const S = sflBegin(), W = S.W, D = S.D, Y = Math.round(y) + 8, X0 = Math.max(2, Math.round(x) + 8), K = Duo.ramp(SFH_COAL); sflArrow(S, null, tip, y, 1, 0, L, m); const x1 = Math.min(W - 2, S.x1), B = new Uint32Array(40); S.y0 -= 12; S.y1 += 12;
  for (let X = X0; X <= x1; X++) { const g = Math.round(1 + (X - X0) * (m > 1.5 ? 0.15 : 0.12)); for (let j = 0; j < 15; j++) { B[j] = D[(Y - 1 - j) * W + X]; B[20 + j] = D[(Y + j) * W + X]; D[(Y - 1 - j) * W + X] = 0; D[(Y + j) * W + X] = 0; } for (let j = 0; j < 15; j++) { if (B[j]) D[(Y - 1 - j - g) * W + X] = j ? B[j] : K[3 + (hash2(X, Math.floor(T * 30), 918) > 0.5 ? 1 : 2)]; if (B[20 + j]) D[(Y + j + g) * W + X] = j ? B[20 + j] : K[3 + (hash2(X, Math.floor(T * 30), 919) > 0.5 ? 1 : 2)]; } }
  sflEnd(q, S, Duo.hex('#070a12'));
}

// ---------------------------------------------------------------- the wall
// One breaking wave of fire as high as the picture, made of hawks. Its own measure: u from its front (0, the wall's X on the ridge) back to -470, y down the picture.
// SFH_WF: its front from the foot up and over to the lip; SFH_WT: its back, from the lip away. It is kept as how far each spot is from the front and how far up along it
const SFH_WW = 650, SFH_WH = 300, SFH_WU = -476, SFH_WF = [[44, 300], [26, 274], [8, 246], [-3, 215], [-4, 186], [6, 157], [27, 130], [55, 112], [86, 105], [116, 111], [141, 128], [150, 144]], SFH_WT = [[150, 144], [147, 116], [128, 86], [98, 66], [58, 53], [8, 48], [-60, 52], [-150, 68], [-250, 96], [-350, 138], [-440, 190], [-480, 226]];
const SFH_WV = { x: 0 }; function sfhWaveMade(ms) {
  const M = SFH_WV, W = SFH_WW, H = SFH_WH; if (M.done) return M; const t0 = performance.now(); if (!M.n) { M.n = new Float32Array(W * H); M.s = new Float32Array(W * H); M.d = new Float32Array(W * H); M.on = new Uint8Array(W * H); M.P = SFH_WF.concat(SFH_WT.slice(1), [[-480, 300]]); }
  const near = (P, x, y) => { let b = 1e9, at = 0, L = 0; for (let i = 0; i + 1 < P.length; i++) { const p = P[i], r = P[i + 1], ex = r[0] - p[0], ey = r[1] - p[1], l2 = ex * ex + ey * ey, l = Math.sqrt(l2), t = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / l2, 0, 1), dx = x - p[0] - ex * t, dy = y - p[1] - ey * t, m = dx * dx + dy * dy; if (m < b) { b = m; at = L + l * t; } L += l; } return [Math.sqrt(b), at]; };
  for (; M.x < W; M.x++) { if (ms && performance.now() - t0 > ms) return M; const x = M.x, u = x + SFH_WU; for (let y = 0; y < H; y++) { const i = y * W + x; if (!sfhIn(M.P, u, y)) continue; const a = near(SFH_WF, u, y), b = near(SFH_WT, u, y); M.on[i] = 1; M.n[i] = a[0]; M.s[i] = a[1]; M.d[i] = b[0]; } } M.done = true; return M;
}
const SFH_WC = ['#13060d', '#220811', '#3c0e14', '#661a16', '#9a2c17', '#d0501b', '#f4862c', '#ffc05a'], SFH_WK = ['#0f040a', '#1e0810', '#360d14', '#561517', '#7e2417', '#a83c18', '#cc5c1e', '#e88834'];
// it, painted: fire going up its face and over, laid in long feathers, coming apart along its back. hot: how fierce, tear: 0 .. 1 how much of it has gone
function sfhWave(T, hot, tear) {
  const M = sfhWaveMade(), W = SFH_WW, H = SFH_WH, K = sfhLive('wave', W, H), f = Math.floor(T * 20) + '|' + (tear > 0 ? Math.floor(T * 30) : 0); if (K.f === f) return K.c; K.f = f; const D = K.D, C = Duo.ramp(SFH_WC), G = sfhTongues(), t = Math.floor(T * 20) / 20, r1 = Math.round(t * 230), r2 = Math.round(t * 130); D.fill(0);
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W; x < W; x++, i++) {
    if (!M.on[i]) continue; const n = M.n[i], u = x + SFH_WU, d = M.d[i], back = u < -110 ? clamp((-110 - u) / 340, 0, 1) : 0, A = d + (u < -110 ? 0 : 6); let edge = A; if (A < 180) { edge = A - 44 * sfnNz(u * 0.05 + y * 0.03 + t * 1.6, y * 0.022 + t * 1.3) - (back ? 130 * back * sfnNz(u * 0.034 + y * 0.02 + t * 1.2, y * 0.014 + 30 + t * 0.6) : 0); if (edge < 0) continue; }
    const fr = n < 36 ? 0 : n > 120 ? 1 : (n - 36) / 84, s = M.s[i] * (1 - fr) + ((300 - y) * 1.05 + u * 0.35 + 60) * fr, w = n + 5 * Math.sin(s * 0.045 - t * 6 + n * 0.02) + 2.5 * Math.sin(s * 0.12 - t * 9.5 + n * 0.05);
    // tongues of it up the face and over: a row in front, and through the gaps another one, darker
    const a = G[(((r1 - s) & 255) << 8) + (w & 255)], b = G[(((r2 - s) & 255) << 8) + ((w * 0.9 + 97) & 255)]; let v = a ? a : b * 0.55, hole = back * 0.62 + tear * 1.5; if (hole > 0.02 && sfnNz(u * 0.05 + y * 0.02 + t * 1.4, y * 0.045 + t * 2.4) * 0.72 + a * 0.05 < hole * 0.78) continue;
    v += 1.5 * Math.exp(-n / 24) - 0.9 + (hot - 1) * 0.9 - back * 0.8; if (n < 2.6) v += 1.6; else if (n < 6) v += 0.6; if (edge < 9) v = Math.min(v, 2.2 + 0.15 * edge); D[i] = C[v < 0 ? 0 : v > 7 ? 7 : v | 0];
  }
  K.g.putImageData(K.im, 0, 0); return K.c;
}
// the hawks it is made of behind that front, wing in wing, on their way up its face and over: as many as it takes, [how far in from the front, how far on]
const SFH_WL = (() => { const L = []; [[330, 5, 1.5], [262, 6, 1.45], [200, 6, 1.5], [146, 6, 1.45], [98, 6, 1.4], [54, 6, 1.35]].forEach(([n, m, sc], k) => { for (let i = 0; i < m; i++) L.push({ n: n + 16 * (hash2(i, k, 931) - 0.5), s: (i + (k % 2) * 0.5 + 0.3 * (hash2(i, k, 932) - 0.5)) / m, sc, k: k, i, v: 0.17 + 0.012 * k }); }); return L; })(), SFH_WQ = ['up0', 'up0', 'dn1', 'dn2', 'dn3', 'up2', 'up3', 'up4'];
const sfhCurve = s => { let i = 0; const P = SFH_WF; for (; i + 2 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (s < l) break; s -= l; } const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = s / l; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const sfhWingPic = (sc, pose, pitch, k) => { const n = 'sfhWP' + sc + pose + pitch + k; return Duo._st[n] || (Duo._st[n] = sflHawkPic(sc, pose, 0, pitch, 24, k > 3 ? { R: SFL_HK2 } : { R: SFH_WK })); };
function sfhWings(q, T, x0, y0, up, gone, surge) {
  for (const o of SFH_WL) { const u = (o.s + T * o.v) % 1, p = sfhCurve(20 + u * 330), nx = p[3], ny = -p[2], x = p[0] + nx * o.n * (1 - 0.35 * u), y = p[1] + ny * o.n * (1 - 0.35 * u) * (u > 0.6 ? 0.55 : 1); if (hash2(o.i, o.k, 933) < (gone - 0.5) * 1.4) continue; const an = Math.atan2(-p[3], p[2]) / D2R, P = clamp(Math.round((an - 14) / 15) * 15, -30, 75), Y = y + y0 + (1 - u) * 10; if (Y > 268) continue; const e = sfhWingPic(o.sc, SFH_WQ[Math.floor(T * 7 + o.i * 2.7 + o.k) % 8], P, o.k); q.drawImage(e.c, Math.round(x + x0 + surge * 30 * Math.max(0, 1 - y / 300) ** 1.4) + e.ox, Math.round(Y) + e.oy); }
}
// how far its top is thrown forward at T (a beat of all their wings), how far it has come up out of the ridge (0 .. 1), how much has torn away
const sfhSurge = T => { let v = 0; for (const b of SFL_BEATS) { const d = T - b; if (d > -0.24 && d < 0.5) v += d < 0 ? -0.5 * Math.sin((d + 0.24) / 0.24 * Math.PI) : Math.exp(-d * 6) * Math.min(1, d * 22); } if (T > 10.3) v += 0.16 * Math.sin((T - 10.3) * 2.6); const g = SFLT.push - 0.12; if (T > g - 0.34) v += T < g ? -0.9 * smooth((T - g + 0.34) / 0.3) : 1.5 * Math.min(1, (T - g) * 9); return v; };
const sfhRise = T => { const u = clamp((T - 7.56) / 1.24, 0, 1); return u * u * (3 - 2 * u); }, sfhGone = T => clamp((T - SFLT.push + 0.02) / 0.42, 0, 1), sfhPour = T => { const d = Math.max(0, T - SFLT.push + 0.06); return 240 * d + 1100 * d * d; };          // (at the end all of it goes, over the edge after them)
// it in the picture, c: how far the camera has gone; behind everybody
function sfhWaveDraw(q, S, T) {
  if (T < 7.58 || T > SFLT.over) return; const up = sfhRise(T), c = sflCam(S, T) + 210 * (1 - up) ** 1.4, gone = sfhGone(T), C = sfhWave(T, 1 + 0.5 * Math.max(0, sfhSurge(T)), gone), k = sfhSurge(T), X = sflWallX(S, T) + SFH_WU - c + sfhPour(T), dy = (1 - up) * 262 + 0.42 * Math.max(0, sflWallX(S, T) + sfhPour(T) - SFL_END + 60); for (let y = 0; y < SFH_WH; y += 4) { const Y = y + dy; if (Y > 296) break; const h = 1 - y / 300, x = X + k * 30 * h ** 1.4 + 2.5 * Math.sin(y * 0.03 - T * 5) * h; q.drawImage(C, 0, y, SFH_WW, 4, Math.round(x), Math.round(Y), SFH_WW, 4); }
  for (let i = 0; i < 17; i++) { const v = 0.1 + 0.05 * hash2(i, 1, 934), r = (hash2(i, 2, 934) + T * v) % 1, u = lerp(-452, -96, r), top = u < -350 ? lerp(190, 138, (u + 440) / 90) : u < -250 ? lerp(138, 96, (u + 350) / 100) : lerp(96, 56, (u + 250) / 154), y = lerp(top + 34, 262, hash2(i, 3, 934)) + 5 * Math.sin(T * 3 + i), n = i & 3; if (gone > 0.15 + 0.6 * hash2(i, 4, 934)) continue; const e = sfhWingPic([1.5, 1.45, 1.4, 1.35][n], SFH_WQ[Math.floor(T * 6.4 + i * 2.7) % 8], i % 3 ? 0 : 15, n); q.drawImage(e.c, Math.round(sflWallX(S, T) - c + sfhPour(T) + u + k * 30 * (1 - y / 300)) + e.ox, Math.round(y + dy) + e.oy); }
  sfhWings(q, T, sflWallX(S, T) - c + sfhPour(T), dy, up, gone, k);
}
// the hawks its front is made of, wing over wing: [u, y, how big, yaw, pitch, roll], from the ground up
const SFH_SEAT = [[24, 244, 1.45, 0, 2, 18], [-14, 196, 1.6, 0, 4, 24], [4, 146, 1.6, 0, -2, 28], [44, 104, 1.5, 0, -16, 30], [96, 82, 1.36, 0, -30, 32], [-66, 238, 1.3, 15, 8, 20]];
function sfhSeatAt(S, j, T) {
  const s = SFH_SEAT[j], k = sfhSurge(T), h = 1 - s[1] / 300, X = sflWallX(S, T); let n = 9; for (const t of SFL_BEATS) if (T > t - 0.2) n = T - t; const go = SFLT.push - 0.12, off = 0.07 * (hash2(j, 5, 791) - 0.5); let pose, x = X + s[0] + k * 30 * h ** 1.4 + 3 * Math.sin(T * 4 + j * 2), y = s[1] + 3.5 * Math.sin(T * 5.2 + j * 1.7) - 6 * Math.max(0, k), yaw = s[3], pitch = s[4], roll = s[5];
  if (T < SFL_BEATS[5] + 0.22) { const e = n + off; pose = e < -0.02 ? 'up0' : e < 0.03 ? 'dn1' : e < 0.07 ? 'dn2' : e < 0.13 ? 'dn3' : ['up1', 'up2', 'up3', 'up4'][clamp(Math.floor((e - 0.13) / 0.055), 0, 3)]; } else pose = ['up0', 'up0', 'dn1', 'dn1', 'dn2', 'dn1', 'up0', 'up0'][Math.floor(T * 2.1 * 4 + j * 1.3) % 8];          // (at the edge they stand on the air, wings half open)
  if (T > go - 0.3 && T < go) pose = T < go - 0.2 ? 'up4' : 'up0';
  if (T >= go) { const d = T - go, v = 520 + 60 * j, X1 = sflWallX(S, go) + s[0] + v * d + 520 * d * d, over = X1 - SFL_END + 40; x = X1; y = s[1] + (over > 0 ? over * 0.5 + over * over * 0.004 : 0); pitch = over > 0 ? -Math.min(58, over * 0.4) : -4; pose = d < 0.05 ? 'dn1' : d < 0.1 ? 'dn2' : d < 0.17 ? 'dn3' : over > 60 ? 'stoop' : 'half'; }
  return { x, y, z: -0.02 - 0.001 * (9 - j), sc: s[2], pose, yaw, pitch, roll, v: j, R: T > SFLT.cleave + 0.06 ? SFL_HK2 : null, n: 'dk' };
}
// the ones that come out of it to strike, and go back in: k of SFL_WALLS
function sfhLunge(S, k, T) {
  const w = SFL_WALLS[k], d = T - w[0]; if (d < -0.26 || d > 0.28) return null; const p = sflBack(S, S.J.i(w[1]), w[0]), X = sflWallX(S, w[0]), a = [X - 34, p[1] - 62 + 30 * (k % 3)], hx = p[0] - 9, hy = p[1] - 17; if (d < 0) { const u = (d + 0.26) / 0.26, e = u ** 1.7; return { x: lerp(a[0], hx, e), y: lerp(a[1], hy, e) - 26 * Math.sin(u * Math.PI), z: 0.3, sc: 1.3, pose: u < 0.4 ? 'half' : 'claw', yaw: 15, pitch: u < 0.4 ? -20 : 14, roll: 24, v: k, gf: 1 }; } const u = d / 0.28; return { x: lerp(hx, a[0] + 10, smooth(u)), y: hy - 58 * Math.sin(Math.min(1, u * 1.2) * 1.57), z: u < 0.5 ? 0.3 : -0.03, sc: 1.3, pose: u < 0.24 ? 'claw2' : u < 0.44 ? 'dn1' : u < 0.62 ? 'dn2' : 'dn3', yaw: 15, pitch: 34, roll: 24, v: k };
}
// what his strokes on the run send up into it: small quick ones, two from every arrow
function sfhSmall(S, k, g, T) {
  const t0 = SFL_CUTS[k], d = T - t0, D = 0.62 + 0.12 * hash2(k, g, 921); if (d < 0 || d > D) return null; const b = S.mem.bladeX(t0), u = d / D, X = sflWallX(S, T), tx = X + (g ? 40 : -50) + 50 * (hash2(k, g, 922) - 0.5), ty = (g ? 92 : 130) + 40 * hash2(k, g, 923), e = 1 - (1 - u) ** 1.6, x = lerp(b[0] + 16, tx, e), y = lerp(b[1], ty, u * u * 0.7 + 0.3 * u) + (g ? 26 : -14) * Math.sin(u * Math.PI), ph = d * 9 + g * 0.4; return { x, y, z: u > 0.72 ? -0.03 : -0.01, sc: 0.7 - 0.12 * u, pose: SFL_BEAT[Math.floor(ph * 8) % 8], yaw: 15, pitch: clamp(70 * u - 8, 0, 48), roll: g ? 24 : 40, v: k * 2 + g, gb: clamp(d / 0.07, 0, 1), gw: clamp((d - 0.03) / 0.1, 0, 1), small: true };
}
// and when the rock goes, the ones that go over its edge after them, one behind the other
function sfhOver(S, j, T) {
  const t0 = SFLT.push - 0.02 + 0.066 * j + 0.03 * hash2(j, 1, 951), d = T - t0; if (d < 0) return null; const v = 780 + 240 * hash2(j, 2, 951), y0 = 120 + 100 * ((j * 5 % 9) / 9), at = e => { const X = sflCam(S, t0) - 60 + v * e, o = Math.max(0, X - SFL_END + 90); return [X, y0 + 16 * Math.sin(e * 5 + j) + o * 0.45 + o * o * 0.0052]; }, p = at(d), n = at(d + 0.03), an = Math.atan2(n[1] - p[1], n[0] - p[0]) / D2R, P = []; for (let k = 0; k < 8; k++) { const e = d - 0.05 - k * 0.03; if (e < 0) break; P.push(at(e)); }
  return { x: p[0], y: p[1], z: j % 2 ? 0.4 : -0.03, sc: j % 3 === 1 ? 1.5 : 1.05, pose: an > 18 ? 'stoop' : d < 0.12 ? 'dn2' : 'half', yaw: 0, pitch: -clamp(an, 0, 58), roll: 30, v: j, path: P };
}
// little flames that stay in the grass where it has been
function sfhGrassFire(q, S, T) {
  if (T < 8.3) return; const c = sflCam(S, T), X1 = Math.min(sflWallX(S, Math.min(T, SFLT.push)) + 30, SFL_END - 30), X0 = Math.max(470, c - 20); for (let i = Math.ceil(X0 / 13); i * 13 < Math.min(X1, c + AW + 20); i++) { if (hash2(i, 1, 924) > 0.62) continue; const X = i * 13 + 9 * hash2(i, 2, 924), Y = 288 + 22 * hash2(i, 3, 924), b = 8.3 + (X - 480) / 330, d = T - b, k = clamp(d * 5, 0, 1) * Math.exp(-Math.max(0, d) * (0.5 + 0.7 * hash2(i, 4, 924))); if (d < 0 || k < 0.12) continue; const h = (7 + 13 * hash2(i, 5, 924)) * k * (0.7 + 0.5 * sfnNz(i * 0.7, T * 0.9)); for (const [m, l, col] of [[1, 1, '#5a1616'], [0.76, 0.8, '#b43a18'], [0.46, 0.55, '#f08428']]) for (let g = -1; g <= 1; g++) { const A = [], B = [], hh = h * (g ? 0.62 : 1), w = (1.6 + hh * 0.13) * m, x0 = X - c + g * (2.4 + h * 0.12); for (let j = 0; j <= 5; j++) { const u = j / 5, x = x0 + (0.45 + 0.2 * g) * hh * u * u + 2.6 * Math.sin(u * 4 - T * 13 + i + g) * u, r = w * (1 - u) ** 0.8 * (0.5 + 0.9 * Math.min(1, u * 4)); A.push([x + r, Y - hh * l * u]); B.unshift([x - r, Y - hh * l * u]); } Duo.poly(q, A.concat(B), col); } }
}

// ---------------------------------------------------------------- over the edge
// the face of the mountain, going up past them: 0 as it is at night, 1 with fire beside it
const sfhCliff = k => Duo.still('sfhCliff' + k, 240, 1300, (put, D, W, H) => { const K = Duo.ramp(k ? SFN_LIT : SFH_ROCK);
  for (let y = 0; y < H; y++) { const e = 120 + sfnNz(3, y * 0.013) * 60 + sfnNz(9, y * 0.05) * 26 + (Math.floor(y / 31 + sfnNz(1, y * 0.02)) % 3) * 9; for (let x = 0; x < e && x < W; x++) { const c = sfhBlock(x * 0.8 + 300, y * 0.8), v = k ? c[0] * 1.25 + 0.26 * Math.max(0, c[1]) + 0.24 * x / e - 0.02 : c[0] + 0.12 * x / e; put(x, y, x > e - 3 ? K[k ? 5 : 4] : K[clamp(Math.floor(v * (k ? 8 : 6) + (bayer(x, y) - 0.5) * 0.4), 0, k ? 5 : 4)]); } } });
// a bank of cloud as big as the picture, for going into and coming out of: at night, its top edge in heaps
const sflBank = () => { const M = sfnView('sfhBank', { W: 700, H: 560, top: true, sc: 0.5, x0: 4100, z0: 900 }); return Duo.still('sflBank', 700, 560, (put, D, W, H) => { const E = Duo.ramp(['#1a344a', '#2a4c5e', '#4a6c70']); for (let x = 0; x < W; x++) { const top = Math.round(64 - 58 * sfnLump(x * 0.52 + 40, 90) - 14 * sfnLump(x * 1.5, 30)); for (let y = Math.max(0, top); y < H; y++) { const i = y * W + x; put(x, y, y < top + 2 ? E[2] : y < top + 4 ? E[1] : M.base[i]); } } }); };
// the clouds under them, coming up
// its far part is left off, or it has an edge of the world of its own, ruled across the picture: where its nearer heaps end, column by column
const SFH_CUT = {}, sfhCut = M => { const t = SFH_CUT.t = new Int16Array(M.W); for (let x = 0; x < M.W; x++) { let y = 0; while (y < M.H - 1 && (!M.on[y * M.W + x] || M.Z[y * M.W + x] - 3000 > 760)) y++; t[x] = y; } return t; };
const sfhDeck = ms => sfnView('sfhDeck', { W: 720, H: 340, hz: 26, up: 185, f: 330, sun: [560, 0.3], x0: 9000, z0: 3000 }, ms);
// a piece of that rock, r big, turned by a (in steps, so its light side stays where the light is)
const sfhRock = (i, r, a) => { const n = Math.round(a / 0.13), W = Math.ceil(r * 2.6); return Duo.still('sfhRk' + i + '_' + n, W, W, (put) => { const K = Duo.ramp(SFH_ROCK), C = Math.cos(n * 0.13), N = Math.sin(n * 0.13), o = W / 2, F = Array.from({ length: 9 }, (_, j) => { const b = j / 9 * TAU + 0.5 * hash2(i, j, 841), d = j % 3 ? 0.72 : 0.3; return [Math.cos(b) * d, Math.sin(b) * d, 0.5 + 0.6 * hash2(i, j, 842)]; }), out = (x, y) => { const b = Math.atan2(y, x), d = Math.hypot(x, y), m = 0.86 + 0.2 * Math.cos(b * 2 + i) + 0.1 * Math.cos(b * 5 + i * 2) + 0.12 * (sfnNz(x * 2 + i * 7 + 20, y * 2 + 20) - 0.5); return d - m; };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const X = (x - o) / r, Y = (y - o) / r, u = X * C + Y * N, v = -X * N + Y * C, d = out(u, v); if (d > 0) continue; let p = 9, q = 9, f = null; for (const g of F) { const e = Math.hypot(u - g[0], v - g[1]) + 0.1 * (sfnNz(u * 6 + 30, v * 6 + 30) - 0.5); if (e < p) { q = p; p = e; f = g; } else if (e < q) q = e; } const fx = f[0] * C - f[1] * N, fy = f[0] * N + f[1] * C, l = -fy * 0.95 - fx * 0.42, c = sfnNz(u * 5 + 40, v * 9 + 40); let t = 1.9 + 2.3 * l + 1.3 * (c - 0.5) + (q - p < 0.05 ? -1.5 : q - p < 0.1 && l > 0 ? 0.9 : 0); if (d > -0.07) { const e = Math.hypot(X, Y) || 1; t = Y / e < -0.25 ? 4.8 : 0.4; } put(x, y, K[clamp(Math.floor(t + (bayer(x, y) - 0.5) * 0.6), 0, 5)]); } }); };
// where each of them is as they fall
const sflFalls = (S, i, d) => { const n = S.J.n, F = S.mem.foe[i], r = F.rank - (Math.min(n, 3) - 1) / 2; return [clamp(380 + r * 112 + 20 * Math.sin(d * 3 + i * 2) + d * 26, 60, 600), 96 + 26 * r + 140 * smooth(clamp(d / 1.1, 0, 1)) + 12 * Math.sin(d * 7 + i * 2.4)]; };
// the hawks that come down after them, wings half shut, each with its fire streaming up behind it. [when it comes in, from where, to where, how near]
const SFH_COM = Array.from({ length: 17 }, (_, j) => { const z = j % 6 === 1 ? 1 : j % 3 === 0 ? 0.55 : 0.12; return { z, t: -0.5 + 1.25 * (j / 17) + 0.05 * hash2(j, 1, 822), x0: 20 + 230 * hash2(j, 2, 822), x1: 210 + 380 * ((j * 7 % 17) / 17), sc: z > 0.8 ? 2.1 : z > 0.4 ? 1.3 : 0.62, dur: 0.86 - 0.3 * z, j }; });
const sfhComAt = (c, d, e = 0) => { const u = (d - c.t) / c.dur + e; return u < 0 || u > 1.3 ? null : [lerp(c.x0, c.x1, 1 - (1 - Math.min(1.3, u)) ** 2), -110 + 470 * u ** 1.25, u]; };
function sfhComets(q, S, T, d, near) {
  for (const c of SFH_COM) { if (c.z > 0.8 !== near) continue; const p = sfhComAt(c, d); if (!p) continue; const g = sfhComAt(c, d, 0.03) || p, P = []; for (let k = 0; k <= 9; k++) { const o = sfhComAt(c, d, -0.03 - k * (c.z > 0.8 ? 0.05 : 0.042)); if (!o) break; P.push(o); } if (P.length > 3) sfhTrail(q, P, 9 * c.sc, T, c.j + 20); const an = Math.atan2(g[1] - p[1], g[0] - p[0]) / D2R, m = c.j % 3; sflHawk(q, p[0], p[1], c.sc, m === 1 ? 'half' : 'stoop', m === 2 ? 15 : 0, -clamp(an, 0, 58), [15, 45, 30][m], c.j, c.z < 0.4 ? { R: SFL_HK2, n: 'dk' } : null); }
}
const sfhComL = (S, d) => { const L = []; for (const c of SFH_COM) { if (c.z < 0.4) continue; const p = sfhComAt(c, d); if (p) L.push([p[0], p[1], 80 + 50 * c.sc, c.z > 0.8 ? 1 : 0.7]); } return L.slice(0, 6); };
function sfhDrop(q, T, S) {
  const d = T - SFLT.over, up = 300 * d + 760 * d * d, L = sfhComL(S, d); sfhVista(q, T, 760 + 60 * d, 'G', 0.8, [], -330 * smooth(clamp(d / 1.25, 0, 1)), 0.42);
  // the clouds under them, with the fire that is coming down on them
  { const M = sfhDeck(), y = Math.round(lerp(400, 84, smooth(clamp(d / 1.15, 0, 1)))), K = sfhLive('deck', M.W, M.H), f = Math.floor(T * 20); if (K.f !== f) { K.f = f; const r = Math.max(0, 318 - y), A = []; for (const l of L) { const cx = clamp(Math.round(l[0]) + 30, 0, M.W - 1), cy = clamp(Math.round(230 - 90 * d), 40, M.H - 1), i = cy * M.W + cx; if (M.on[i]) A.push([M.X[i], M.Z[i], 60 + Math.max(0, y + cy - l[1]) * 0.4, 190, 0.25 * clamp(d * 1.4, 0, 1)]); } sfnLight(M, K.D, A, 0, Math.min(M.H, r + 70)); const C = SFH_CUT.t || sfhCut(M), E = Duo.ramp(['#1a344a', '#2a4c5e']); for (let x = 0; x < M.W; x++) { const e = C[x]; for (let j = 0; j < e; j++) K.D[j * M.W + x] = 0; if (e < M.H - 1) K.D[e * M.W + x] = E[x % 3 ? 1 : 0]; } K.g.putImageData(K.im, 0, 0); } q.drawImage(K.c, -30 - Math.round(20 * d), y); }
  // the cliff, and on it the light of whatever is burning beside it
  const cx = Math.round(-14 - 150 * d - 90 * d * d), y = Math.round(-20 - up); q.drawImage(sfhCliff(0), cx, y); for (const l of L) if (l[0] < cx + 330) { const r = l[2] * (1.15 - (l[0] - cx - 120) / 380); if (r < 20) continue; q.save(); q.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, m = r * (0.8 + 0.4 * hash2(i, Math.floor(T * 15), 911)); q.lineTo(Math.round(l[0] - 20 + Math.cos(a) * m), Math.round(l[1] - 10 + Math.sin(a) * m)); } q.clip(); q.drawImage(sfhCliff(1), cx, y); q.restore(); }
  // pieces of the rock they were standing on, coming down with them
  for (let i = 0; i < 15; i++) { const big = i < 4, z = hash2(i, 1, 821), X = 250 + 330 * hash2(i, 2, 821) + 40 * d * (z - 0.4), Y = -60 + 380 * hash2(i, 3, 821) + (z - 0.45) * 330 * d + 40 * d; if (big) { const c = sfhRock(i, 27 + 15 * z, i + d * 0.9 * (i % 2 ? 1 : -1)); q.drawImage(c, Math.round(X - c.width / 2), Math.round(Y - c.height / 2)); } else Duo.chunk(q, X, Y, 4 + 9 * z, i + d * 3 * (i % 2 ? 1 : -1), SFH_CHIP, i + 40); }
}
// and then they pull up: back up through the cloud, past us, on the way to the wheel
function sflThrough(q, T) {
  for (let i = 0; i < 40; i++) { const z = hash2(i, 1, 881), t0 = SFLT.sky - 0.34 + 0.56 * hash2(i, 2, 881), u = (T - t0) / (0.44 - 0.14 * z); if (u < 0 || u > 1) continue; SFL_WHO = ['t' + i, T]; const x = 320 + ((i * 17 % 40) / 39 - 0.5) * 640 * (1 - 0.3 * u) + 26 * (hash2(i, 3, 881) - 0.5), y = 400 - 560 * (u * 0.75 + 0.25 * u * u), ph = T * 5 + i * 0.37, m = x < 320 ? 1 : -1; sflHawk(q, x, y, 0.62 + 1.3 * z * z, SFL_BEAT[Math.floor(ph * 8) % 8], m > 0 ? 60 : 120, 52, 20 * m, i, z < 0.35 ? { R: SFL_HK2, n: 'dk' } : null); }
  SFL_WHO = null;
}
function sfhDropFront(q, T, S, near) { const d = T - SFLT.over; sfhComets(q, S, T, d, near); if (near) { const y = lerp(420, -90, clamp((d - 0.72) / 0.46, 0, 1) ** 1.3); if (y < AH) q.drawImage(sflBank(), -30, Math.round(y)); sflThrough(q, T); } }

// ---------------------------------------------------------------- afterwards
// a picture of our own that is painted again now and then
const SFH_L = {}, sfhLive = (n, W, H) => { let K = SFH_L[n]; if (!K) { K = SFH_L[n] = { c: document.createElement('canvas'), f: null }; K.c.width = W; K.c.height = H; K.g = K.c.getContext('2d'); K.im = K.g.createImageData(W, H); K.D = new Uint32Array(K.im.data.buffer); } return K; };
// how much is still burning out there, under the clouds
const sfhLeftK = T => 0.3 + 0.7 * (1 - smooth(clamp((T - SFLT.after) / 2.9, 0, 1)));
function sfhAfter(q, T, S) {
  const M = sfhView('N', 0.06), k = sfhLeftK(T), i = (SFH_V.hz + 12) * M.W + 470, b = 0.92 + 0.1 * Math.sin(T * 2.1); sfhVista(q, T, 0, 'N', 0.06, [[M.X[i], M.Z[i], -1, 900, 1.9 * k * b], [M.X[i] - 200, M.Z[i] - 300, -1, 2100, 0.85 * k]]);
}
// where the last hawk is, how it stands, and how strong its light is
function sfhPerchAt(T, S) {
  const M = S.mem, hx = M.px + 21, hy = M.py - 34, d = T - SFLT.after, D = SFLT.perch - SFLT.after, u = clamp(d / D, 0, 1), e = 1 - (1 - u) ** 1.7, sit = T - SFLT.perch, out = clamp((T - SFLT.out2) / 0.4, 0, 1); if (sit < 0) return { x: lerp(M.fx + 200, hx + 1, e), y: lerp(60, hy - 14, e) - 30 * Math.sin(u * Math.PI) * (1 - u) + 22 * Math.sin(u * Math.PI) * u, u, out: 0, k: 0.35 + 0.65 * u }; return { x: hx + 1, y: hy - 14 + (sit < 0.05 ? 3 : sit < 0.13 ? 6 : sit < 0.2 ? 2 : 0), u: 1, sit, out, k: 1 - 0.45 * out };
}
// where the feather is
const sfhFeatherAt = (T, S) => { const d = T - SFLT.out2 - 0.06, k = Math.min(1, d / 0.96), sw = 1 - k * 0.55, g0 = 1 - (1 - Math.min(1, k / 0.26)) ** 2, st = sflK(k, 0, 0.26); return d < 0 ? null : [lerp(S.mem.px + 27, S.mem.fx + 15, k) + 20 * Math.sin(k * 9.4) * sw * st, lerp(S.mem.py - 44 - 20 * g0, S.mem.py - 5, k ** 1.5) - 6 * Math.cos(k * 18.8) * sw * st, 1 - clamp((d - 0.96) / 0.42, 0, 1)]; };
// the light there is on the ledge: [x, y, how far, how strong]
function sfhAfterL(T, S) { const L = [], f = sfhFeatherAt(T, S), h = T < SFLT.out2 + 0.4 ? sfhPerchAt(T, S) : null, n = 0.94 + 0.1 * hash2(Math.floor(T * 12), 3, 912); if (h) L.push([h.x, h.y, 120, 0.95 * h.k * (1 - 0.8 * h.out) * n]); if (f && f[2] > 0) L.push([f[0], f[1], 74, 0.8 * f[2] * n]); return L; }
// the last hawk: down out of the dark to her hand, wings up to brake, shut; then it burns away from the top, and a feather is what's left
const sfhBurnt = n => { const k = 'sfhBurnt' + n; let e = Duo._st[k]; if (e) return e; const p = sflHawkPic(0.7, 'sit', 165, 60, 0, {}), W = p.c.width, H = p.c.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(p.c, 0, 0); const im = g.getImageData(0, 0, W, H), D = new Uint32Array(im.data.buffer), F = Duo.ramp(['#4a1614', '#8e2c16', '#d4601e', '#ffb850']), u = 0.1 + n / 9 * 1.45; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!D[i]) continue; const v = u - 0.5 * (1 - Math.min(1, Math.hypot((x - W * 0.5) / W * 2.1, (y - H * 0.5) / H * 1.9))) - 1.0 * sfnNz(x * 0.2 + 9, y * 0.2 + 9); if (v > 0) D[i] = 0; else if (v > -0.1) D[i] = F[clamp(Math.floor((v + 0.1) * 40), 0, 3)]; } g.putImageData(im, 0, 0); return (Duo._st[k] = { c, ox: p.ox, oy: p.oy }); };
function sfhPerch(q, T, S) {
  if (T >= SFLT.out2 + 0.4) return; const p = sfhPerchAt(T, S), ph = T * 4.4, u = p.u; if (p.sit == null) { const P = []; for (let k = 0; k <= 9; k++) { const t = T - 0.04 - k * 0.034; if (t < SFLT.after) break; const o = sfhPerchAt(t, S); P.push([o.x, o.y]); } if (P.length > 3 && u < 0.86) sfhTrail(q, P, 7 * (1 - 0.6 * u), T, 77); return sflHawk(q, p.x, p.y, 0.7, u > 0.74 ? (Math.floor(T * 14) % 2 ? 'claw' : 'claw2') : u > 0.3 && u < 0.62 ? 'glide' : SFL_BEAT[Math.floor(ph * 8) % 8], 165 - 10 * u, u > 0.7 ? 34 : -16, -22 * (1 - u), Math.floor(T * 14)); }
  if (p.out <= 0) return sflHawk(q, p.x, p.y, 0.7, p.sit < 0.07 ? 'up0' : p.sit < 0.14 ? 'up4' : 'sit', p.sit < 0.14 ? 160 : 165, p.sit < 0.14 ? 45 : 60, 0, Math.floor(T * 10)); const e = sfhBurnt(clamp(Math.floor(p.out * 9), 0, 9)); q.drawImage(e.c, p.x + e.ox, p.y + e.oy); sfhSparks(q, p.x, p.y - 12, T - SFLT.out2, { a: -1.57, spread: 1.8, v: 90, g: -30, n: 12, size: 2, life: 0.8, seed: 88 });
}
// one feather comes down between them, still burning, and goes out: a bent quill, a narrow side and a wide one, barbs that split, and a few tongues of fire off its back
function sflFeather(q, T, S) {
  const d = T - SFLT.out2 - 0.06, D = 0.96; if (d < 0) return; const k = Math.min(1, d / D), sw = 1 - k * 0.55, lie = sflK(k, 0.88, 1), g0 = 1 - (1 - Math.min(1, k / 0.26)) ** 2, st = sflK(k, 0, 0.26), x = lerp(S.mem.px + 27, S.mem.fx + 15, k) + 20 * Math.sin(k * 9.4) * sw * st, y = lerp(S.mem.py - 44 - 20 * g0, S.mem.py - 5, k ** 1.5) - 6 * Math.cos(k * 18.8) * sw * st + lie * 4, a = lerp(lerp(1.1, -0.2 + 0.66 * Math.cos(k * 9.4) * sw, st), 0.05, lie), out = clamp((d - D) / 0.42, 0, 1), c = Math.cos(a), s = Math.sin(a), Sh = sflBegin(), F = Duo.ramp(SFL_FIRE), G = Duo.ramp(['#1a1420', '#2c2430', '#4a3e4a', '#6c5c66', '#8e7c84', '#b0a0a4', '#d2c6c4', '#efe6de']), L = 16, f = (1 - out * 1.6) * (1 - 0.35 * k);
  const at = (u, n) => { const b = 3.6 * (1 - u * u) - 1.8, X = u * L, Y = n - b; return [x + c * X - s * Y, y + s * X + c * Y]; }, V = [-1.2 * Math.cos(k * 9.4) * sw * st, -1];
  if (f > 0.1) for (let i = 0; i < 2; i++) { const u = 0.92 - i * 0.34, p = at(u, -1), h = (6 + 8 * Duo.nz(i * 3.1, T * 7)) * f; sflVane(Sh, F, p[0], p[1] + 2, p[0] + V[0] * h * 0.7 + 2 * Math.sin(T * 11 + i * 1.7), p[1] - h, 2.5 * f, 1, { plume: true, base: 3.4 + 0.4 * (i % 3), up: -1, seed: i + 3, t: T, side: i % 2 ? 1 : -1 }); }
  // pixel by pixel in its own frame: u along it, n across it
  const W = Sh.W, r = L + 9, X0 = Math.round(x) + 8, Y0 = Math.round(y) + 8; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = c * i + s * j, u = X / L, n = -s * i + c * j + 3.6 * (1 - u * u) - 1.8; if (u < -1.16 || u > 1) continue; const up = n < 0, A = Math.abs(n), w = u < -0.7 ? 0 : (up ? 4 : 5.4) * Math.min(1, ((u + 0.7) / 0.24) ** 0.6) * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.2) / 0.8) ** 2.2)), b = X - A * 0.95, sp = ((b + 60) % 13) < 1.3 && A > w * 0.4, jag = 1 * (((b + 60) % 4) / 4); let t; if (A < (u > 0.8 ? 0.6 : 0.9)) t = 5.9; else if (A > w - jag || sp) continue; else t = (up ? 5.4 : 4) - 1.9 * A / Math.max(3, w) + (((b + 60) % 4) < 1.2 ? -0.9 : 0.2) + 2 * Math.max(0, u - 0.1) - 0.3; const hot = out < 1 && Duo.nz(i * 0.15 + 20, j * 0.15 + 20) > out * 1.25 - 0.12; const yy = Y0 + j, xx = X0 + i; if (yy < 1 || xx < 1 || yy > Sh.H - 2 || xx > W - 2) continue; Sh.D[yy * W + xx] = (hot ? F : G)[clamp(Math.floor(t), 1, 7)]; }
  Sh.x0 = Math.min(Sh.x0, X0 - r); Sh.x1 = Math.max(Sh.x1, X0 + r); Sh.y0 = Math.min(Sh.y0, Y0 - r); Sh.y1 = Math.max(Sh.y1, Y0 + r); sflEnd(q, Sh, Duo.hex('#1c0712'));
  if (out > 0) for (let i = 0; i < 5; i++) { const e = clamp((d - D) * 1.6 - i * 0.12, 0, 1); if (e > 0 && e < 1) Duo.rect(q, x + (i - 2) * 7 + 3 * Math.sin(e * 5 + i), y - 6 - e * 28, 3 - e * 1.5, 3 - e * 1.5, e < 0.4 ? '#8a7278' : '#544654'); }
}
// embers still coming down out of the dark, slowly, past them and behind them
function sfhEmbers(q, T, near) { const C = ['#ffb850', '#f28c30', '#c04c1c', '#6a2016']; for (let i = 0; i < 40; i++) { const z = hash2(i, 1, 913); if (z > 0.7 !== near) continue; const v = 16 + 34 * z, l = 330 / v, u = ((T * 0.9 + hash2(i, 2, 913) * l) % l) / l, x = 30 + 560 * hash2(i, 3, 913) + 14 * Math.sin(T * (0.8 + z) + i * 2) - 26 * u, y = 20 + 300 * u, s = z > 0.85 ? 2 : 1; if (hash2(i, Math.floor(T * 7), 914) > 0.86) continue; Duo.rect(q, x, y, s, s, C[clamp(Math.floor(hash2(i, 4, 913) * 2 + u * 2.4), 0, 3)]); } }

// ---------------------------------------------------------------- the move
(function () {
  const P0 = MOVES.sunfall.pair, L = SFLT, hit = (at, o) => Object.assign({ at, input: 'press', keys: [] }, o), her = (at, o) => hit(at, Object.assign({ input: 'auto', partner: true }, o)), fire = { el: 'fire' };
  // hers: on one knee, the bow straight up; on the run, drawn and loosed; her arm up for the hawk
  const kn = { ff: 8, fb: -9, drop: 7 }, rn = [{ ff: 10, fb: -8, drop: 4 }, { ff: 3, fb: -3, drop: 0, air: 3 }]; Object.assign(ARCH_POSES, {
    sflUpD: castPose(archAim(4, -33, -86, 0.5, Object.assign({ lean: -2, tip: -14, rHx: -1, rHy: -27, rEx: -8, rEy: -23 }, kn))), sflUpF: castPose(archAim(3, -36, -88, 1, Object.assign({ lean: -4, tip: -22, rHx: -1, rHy: -22, rEx: -9, rEy: -19 }, kn))), sflUpE: castPose(archAim(3, -36, -88, 1, Object.assign({ lean: -4, tip: -22, rHx: -1, rHy: -22, rEx: -9, rEy: -19 }, kn, { wk: 0 }))),
    sflUpL: castPose(Object.assign({}, ARCH_POSES.shLoose, kn, { lean: -2, tip: -20, lHx: 3, lHy: -38 })), sflUpLF: castPose(Object.assign({}, ARCH_POSES.shLooseF, kn, { lean: -2, tip: -16, lHx: 4, lHy: -34 })),
    sflRnD: castPose(archAim(11, -23, 0, 1, Object.assign({ lean: 3, tip: 0 }, rn[0]))), sflRnL: castPose(Object.assign({}, ARCH_POSES.loose, rn[1], { lean: 2, tip: 0 })), sflRnN: castPose(Object.assign({}, ARCH_POSES.nock, rn[1], { lean: 3 })),
    sflArm: castPose(Object.assign({}, ARCH_POSES.settle, { ff: 5, fb: -6, drop: 1, lean: -2, tip: -14, fb: -7, tip: -12, rEx: 7, rEy: -27, rHx: 17, rHy: -33, lEx: -6, lEy: -18, lHx: -10, lHy: -11, wa: 200 })), sflArmD: castPose(Object.assign({}, ARCH_POSES.settle, { ff: 5, fb: -6, drop: 2, lean: -1, tip: -6, fb: -7, tip: -8, rEx: 8, rEy: -23, rHx: 17, rHy: -27, lEx: -6, lEy: -18, lHx: -10, lHy: -11, wa: 200 })),
  });
  // his: four steps of a run, with the blade back behind him or out in front
  { const legs = [[15, 0, -13, 7], [3, 0, -2, 10], [-13, 7, 15, 0], [-2, 10, 3, 0]], b = { crouch: 12, leanF: 0.5, leanS: 0, twist: 0.5, spin: 0, headYaw: 0, hRf: -6, hRs: 9, hRu: 60, hLf: 20, hLs: -9, hLu: 75, bYaw: -3.4, bPitch: 0.1, k: 1, stOn: 1, sth: 8, stf: 0, stt: 11, std: 3, sLs: -4, sRs: 4, adv: 1, air: 0, rest: 0, lunge: 1, coil: 0, face: 0, bk: 0, dz: 0 }; legs.forEach(([lf, lu, rf, ru], i) => { const g = { sLf: lf, sLu: lu, sRf: rf, sRu: ru, crouch: i % 2 ? 10 : 13 }; GCH.poses['sflRb' + i] = Object.assign({}, b, g); GCH.poses['sflRf' + i] = Object.assign({}, b, g, { twist: 0.05, leanF: 0.34, hRf: 30, hRs: 7, hRu: 66, hLf: 26, hLs: 3, hLu: 63, bYaw: -0.2, bPitch: i % 4 === 0 ? 0.55 : -0.1 }); }); }

  const setup = (S, A, J) => {
    const n = J.n, M = S.mem; M.v = { actor: View.of(S.a.actor), partner: View.of(S.a.partner) }; const px = 214, py = 292; Object.assign(M, { px, py, rx: px - 38, ry: py - 9, fx: px + 26, sx: 322, sy: 128 }); const RT = M.ry - 33;          // RT: the top of the rock
    // ---- the enemies on the rock: who is hit when, and from which side
    const order = J.L.map((o, i) => i).sort((a, b) => J.L[a].x - J.L[b].x), rank = i => order.indexOf(i); M.lead = order[0];
    M.foe = J.L.map((o, i) => { const r = rank(i), H = SFL_RAKES.filter(k => J.i(k[1]) === i).map(k => [k[0], k[1], k[2], k[3], k[4], (k[3] < 0 ? 50 : -12) / Math.max(1, SFL_RAKES.filter(q => J.i(q[1]) === i).length / 4)]); return { x0: Math.max(o.x, 392), rank: r, hits: H, hp: Math.min(o.hy + 16, 72), xb: n === 1 ? 1176 : 1108 + Math.min(r, 2) * 60 + (r > 2 ? 20 : 0) }; });
    // ---- the two of them, along the rock
    const AK = [[4.06, 248, 291, 'cut', 0, false], [4.4, 242, 291, 'io', 0, false], [L.halve, 260, 291, 'in', 0, false], [4.8, 268, 291, 'out', 0, false], [5.5, 276, 291, 'io', 0, false], [5.98, 270, 291, 'io', 0, false], [6.2, 326, 291, 'in', 0, false], [6.42, 344, 291, 'out', 0, false], [6.72, 372, 291, 'arc26', 0, false], [6.98, 384, 291, 'out', 0, false], [7.1, 378, 291, 'io', 0, false], [7.24, 408, 291, 'in', 0, false], [7.36, 418, 291, 'out', 0, false], [7.48, 414, 291, 'io', 0, false], [7.62, 446, 291, 'in', 0, false], [7.76, 456, 291, 'out', 0, false], [7.98, 448, 291, 'io', 0, false], [8.3, 484, 291, 'in', 0, false], [9.16, 622, 291, 'lin', 0, false], [9.52, 700, 291, 'arc40', 0, false], [10.2, 838, 291, 'lin', 0, false], [10.5, 866, 291, 'out', 0, false], [11.3, 858, 291, 'io', 0, false], [11.62, 842, 291, 'io', 0, false], [L.cleave, 886, 291, 'in', 0, false], [12.0, 902, 291, 'out', 0, false], [12.3, 908, 291, 'io', 0, false], [L.over + 0.02, 1022, 291, 'arc46', 0, false]];
    const TK = [[4.06, 166, 294, 'cut', 0, false], [L.one, 166, 294, 'lin', 0, false], [L.one + 0.12, 160, 294, 'out', 0, false], [5.9, 172, 294, 'io', 0, false], [6.7, 218, 294, 'io', 0, false], [7.0, 252, 294, 'io', 0, false], [7.2, 258, 294, 'out', 0, false], [7.36, 280, 294, 'io', 0, false], [7.6, 288, 294, 'out', 0, false], [8.0, 326, 294, 'io', 0, false], [8.3, 356, 294, 'in', 0, false], [10.2, 690, 294, 'lin', 0, false], [10.6, 726, 294, 'out', 0, false], [L.last, 722, 294, 'io', 0, false], [L.last + 0.14, 714, 294, 'out', 0, false], [12.1, 730, 294, 'io', 0, false], [L.over, 800, 294, 'in', 0, false]];
    // the camera along the rock: between him and the nearest of them, without a jerk
    const mid = T => (Duo.walk(AK, T).x + sflFoeX(S, M.lead, Math.min(T, L.crack))) / 2 - 302, raw = []; for (let i = 0; i <= 570; i++) raw.push(clamp(mid(L.out + i / 60), 0, 690)); M.cam = raw.map((_, i) => { let v = 0, w = 0; for (let j = -17; j <= 17; j++) { const k = clamp(i + j, 0, raw.length - 1), g = 18 - Math.abs(j); v += raw[k] * g; w += g; } return v / w; });
    const H = [[0, M.rx - 40, py, 'cut', 260, false], [L.rock - 0.4, M.rx - 46, M.ry, 'cut', 230, false], [L.rock, M.rx, M.ry, 'in', M.ry - RT, false]], W = [[0, px - 190, py, 'cut', 0, false], [L.slide - 0.55, px - 170, py, 'cut', 0, false], [L.slide, px, py, 'out', 0, false], [L.pose, px + 32, py, 'cut', 0, false]];
    for (let i = 0; L.out + i / 60 < L.over; i++) { const t = L.out + i / 60, a = Duo.walk(AK, t), b = Duo.walk(TK, t), c = sflCam(S, t); H.push([t, a.x - c, a.y, i ? 'lin' : 'cut', a.up, false]); W.push([t, b.x - c, b.y, i ? 'lin' : 'cut', b.up, false]); }
    S.path = { actor: H, partner: W };
    const at = (t, k) => { const b = Duo.blade(S, 'actor', t); return [lerp(b[0][0], b[1][0], k) + sflCam(S, t), lerp(b[0][1], b[1][1], k)]; }, cuts = {}; M.cutAt = c => cuts[c] || (cuts[c] = at(SFL_CUTS[c], 0.6)); M.bladeX = T => at(T, 0.75); M.bowAt = T => { const o = Duo.at(S, 'partner', T); return [o.x + 13 + sflCam(S, T), o.y - o.up - 23]; };
    // ---- the hawks
    S.track = S.track || {}; if (!S.track.actor) for (const w in S.K.poses) Duo.trackOf(S, w); M.ways = sflWays(S);
    // ---- what the claws leave on whom, and the light of each blow
    M.marks = J.L.map(() => []); M.fires = []; const mark = (t, i, side, big, k) => { const F = M.foe[i]; M.marks[i].push({ t, side, y: -F.hp + 8 * (hash2(k, 1, 909) - 0.3), dx: 7 * (hash2(k, 2, 909) - 0.5), big, f: null }); M.fires.push([t, T => sflFoeX(S, i, T), 292 - F.hp, 74, 0.16, 0.5]); };
    SFL_RAKES.forEach((h, k) => mark(h[0], J.i(h[1]), h[3], h[4] > 0.5 ? 1.15 : 1, k)); SFL_WALLS.forEach((w, k) => mark(w[0], J.i(w[1]), -1, 0.95, k + 20)); J.each(i => mark(L.push, i, -1, 1.25, i + 50));
    // ---- on their feet: raked, turning to hit back, always a moment late, and driven back
    J.each((i, o) => {
      const F = M.foe[i], hits = F.hits.map(h => [h[0], h[3]]).concat(SFL_WALLS.filter(w => J.i(w[1]) === i).map(w => [w[0], -1]), [[L.push, -1]]).sort((a, b) => a[0] - b[0]);
      J.carry(i, L.out, T => {
        const c = sflCam(S, T), X = sflFoeX(S, i, T); let h = 0, r = 0; for (const e of hits) { const d = T - e[0]; if (d < 0) break; h = Math.max(h * (1 - smooth(clamp((d - 0.1) / 0.2, 0, 1))), 1 - smooth(clamp((d - 0.1) / 0.2, 0, 1))); r = -e[1] * 9 * Math.exp(-d * 9); }
        // heels over the edge: leaning out, and catching itself
        const e = sflK(T, L.brink - 0.1, L.brink + 0.3); r += e * (7 + 5 * Math.sin(T * 5.2 + i * 1.9)); const D = sflDropAt(X, T), g = sflK(T, L.crack + 0.05, L.crack + 0.4); r += g * 10; h = Math.max(h, 0.75 * g);
        return { x: X - c + g * 10, y: o.y + D, up: 0, roll: r, hurt: h, air: false };
      });
      J.carry(i, L.over, T => { const p = sflFalls(S, i, T - L.over); return { x: p[0], y: o.y, up: o.y - o.hy - p[1], roll: [-34, 26, 74, -58, 48][i % 5] * (0.55 + 0.75 * (T - L.over)) + 7 * Math.sin(T * 5 + i * 2), hurt: 0.55 + 0.45 * Math.sin(T * 9 + i * 2), air: false }; });
      // turning round, and swinging at where the hawk was
      const R = F.hits; R.forEach((h, k) => { const side = k === 0 ? 1 : h[3], next = R[k + 1] ? R[k + 1][0] : 8.5; DuoFoe.face(S, i, h[0] + 0.12, side > 0); if (next - h[0] > 0.5) DuoFoe.act(S, i, Math.min(h[0] + 0.46, next - 0.06), 'strike', { n: k % 2, lead: 0.28, speed: 1.2 }); });
      if (R[0] && R[0][0] < 6) DuoFoe.act(S, i, R[0][0] - 0.12, 'strike', { n: 0, lead: 0.5, speed: 1 }); DuoFoe.face(S, i, 8.3, false); for (const t of [8.66, 9.36, 10.02]) DuoFoe.act(S, i, t + 0.09 * F.rank, 'strike', { n: F.rank % 2, lead: 0.3, speed: 1.3 }); DuoFoe.act(S, i, L.brink + 0.2, 'wind', { n: 0, t: 0.5 }); DuoFoe.act(S, i, L.last - 0.2 + 0.1 * F.rank, 'strike', { n: 1, lead: 0.3, speed: 1.1 }); DuoFoe.act(S, i, L.push + 0.01, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.over + 0.4 + 0.1 * i, 'strike', { n: 0, lead: 0.36, speed: 1.2 }); DuoFoe.act(S, i, L.over + 0.95, 'hurt', { k: 1 }); DuoFoe.act(S, i, L.land + 0.6, 'free');
    });
    // ---- over the clouds
    SFB.foes(S, J);
    // ---- after: they come down on their feet, and their knees give
    J.each((i, o) => { const t = L.after + 0.5 + 0.13 * i; M.down = M.down || []; M.down[i] = t; J.carry(i, L.far, T => { const u = clamp((T - t + 0.5) / 0.5, 0, 1), d = T - t; return { x: o.x, y: o.y, up: d < 0 ? 330 * (1 - u * u) : 0, roll: d < 0 ? 8 + 10 * (1 - u) : 15 * Math.exp(-d * 4.2) * Math.cos(d * 9), hurt: d < 0 ? 0.6 + 0.4 * u : d < 0.06 ? 1 : 1 - smooth(clamp((d - 0.62) / 0.5, 0, 1)), air: false }; }); });

    // ---- him: head down after them; up out of the clouds in the middle of the flock; on its shoulder; down with it
    for (let t = L.over + 0.26; t < L.sky; t += 1 / 60) { const d = (t - L.over - 0.26) / 0.8; H.push([t, 90 + 170 * d + 40 * d * d, 300, d < 0.02 ? 'cut' : 'lin', 300 - (-70 + 300 * d), false]); } H.splice(H.findIndex(h => h[0] >= L.over + 0.26), 0, [L.over, 60, 300, 'cut', 420, false]);
    SFB.path(H, S);
    H.push([L.after, M.fx + 94, py + 2, 'cut', 262, true], [L.land, M.fx + 54, py + 2, 'in', 0, true]); H.sort((a, b) => a[0] - b[0]);
    W.push([L.over, -60, py, 'cut', 0, false], [L.sky, px, py, 'cut', 0, false], [L.after, px, py, 'cut', 0, false]);
    return { actor: H, partner: W };
  };
  // one arrow on her string, solid
  const nocked = (q, S, T, x, dy, dark) => { const Sh = sflBegin(), R = Duo.ramp(dark ? Array(8).fill('#07030c') : SFL_WOOD); sflArrow(Sh, R, x, S.mem.py - 63 + dy, 0, -1, 40, dark ? 1.15 : 0.85); sflEnd(q, Sh, Duo.hex(dark ? '#07030c' : '#140c14')); };
  const slices = (f, n) => Array(n).fill(f);
  const inSet = T => T >= L.pose && T < L.after, HUNT = [L.out, L.over];

  // ---- the hunt, behind them and in front of them
  // ---- the opening: the last of the sun on the back of the ridge
  const open = (q, T, S, near) => { if (!near) sfhVista(q, T, 0, 'S', 1.6); sfhGround(q, near ? 'openN' : 'openF', T, 0, near, [], [], { sun: 1.25, hz: 18 }); if (!near) for (const w of ['partner', 'actor']) { const o = Duo.at(S, w, T); if (T > L.rock && w === 'actor') continue; sflUnder(q, o.x - 6, o.y, 16, 1 - Math.min(0.8, o.up / 90)); } };
  // ---- afterwards, on the same ledge in the dark
  const last = (q, T, S, near) => { const A = sfhAfterL(T, S), G = A.map(l => [l[0], l[1], 294, l[2] * 0.95, l[3] * 0.9]); if (!near) { sfhAfter(q, T, S); sfhEmbers(q, T, false); } sfhGround(q, near ? 'lastN' : 'lastF', T, 0, near, G, [], { sun: 0.16, hz: 18 }); if (!near) { S.J.each((i, o) => { const v = o.v; if (v && v.st && !PairScene.hides(v.u)) sflUnder(q, v.x, v.y + 1, o.w < 0.3 ? 46 : 26, 0.8); }); for (const w of ['partner', 'actor']) { const o = Duo.at(S, w, T); if (o) sflUnder(q, o.x, o.y, 14, 1 - Math.min(0.8, o.up / 90)); } } };
  const lights = (S, T) => { if (T >= L.after) return sfhAfterL(T, S); if (T >= L.over) return sfhComL(S, T - L.over); const c = sflCam(S, T); return sfhFires(S, T).slice(0, 5).map(f => [f[0] - c, f[1], f[2] * 1.05, f[3]]); };
  const ground = (q, T, S, near) => { const t = Math.floor(T * 24) / 24, sun = 0.42 - 0.26 * clamp((T - L.out) / 8, 0, 1); sfhGround(q, near ? 'near' : 'far', T, sflCam(S, T), near, S.mem.glT === t ? S.mem.gl : ((S.mem.glT = t), (S.mem.gl = sfhFires(S, T).slice(0, 5).map(f => [f[0], f[1], 292, f[2], f[3] * 0.82]), S.mem.gp = sfhPress(S, T), S.mem.gl)), S.mem.gp, { sun, slab: T >= L.crack ? -1 : 0 }); if (T >= L.crack) sfhSlabDraw(q, S, T, near, S.mem.gl, S.mem.gp, sun); };
  const huntBack = (q, T, S) => { const c = sflCam(S, T); sfhVista(q, T, c, 'G', 0.8, [], 0, 0.12 + 0.3 * smooth(clamp((T - 4.4) / 4, 0, 1))); sfhWaveDraw(q, S, T); ground(q, T, S, 0); sflFurrow(q, S, T); sfhCrack(q, S, T); const l = lights(S, T)[0]; S.J.each((i, o) => { const v = o.v; if (!v || !v.st || PairScene.hides(v.u)) return; sflUnder(q, v.x, v.y + 1, o.w < 0.3 ? 46 : 26, 0.8); if (l) sprShadow(q, v.st, v.x, v.y, clamp((v.x - l[0]) / 90, -1.3, 1.3), 0.3, 0.6 * Math.min(1, l[3])); }); for (const w of ['partner', 'actor']) { const o = Duo.at(S, w, T); if (T < L.over - 0.4 || w === 'partner') sflUnder(q, o.x, o.y, 14, 1 - Math.min(0.6, o.up / 60)); } sflFlock(q, S, T, false); };
  // an enemy with the night and the fires on it, over itself; and the two of them
  const foeLit = (q, T, S, i) => { const o = S.J.L[i]; if (!o || !o.v || PairScene.hides(o.v.u)) return; const v = o.v, M = []; for (const m of S.mem.marks[i]) { const d = T - m.t; if (d < 0 || d > 1.5) continue; if (m.f == null) m.f = v.flip ? -1 : 1; M.push([d, m.side * m.f * (4 + 9 * o.w) + m.dx, m.y, -m.side * m.f, m.big]); } sfhBody(q, v, T < L.pose ? [] : lights(S, T), { marks: M.slice(-3), night: T < L.pose ? '#6a5a5c' : null, edge: [1, -1, T < L.pose ? '#f0a040' : '#33424c'], soft: T < L.over ? 0.72 - 0.22 * sfhRise(T) : 0.72 }); };
  const ourLit = (q, T, S, w) => { const v = S.mem.v[w]; if (!v || PairScene.hides(v.u)) return; sfhBody(q, v, T < L.pose ? [] : lights(S, T).slice(0, 3), T < L.pose ? { night: '#a0908c', edge: [1, -1, '#ffb850'] } : w === 'actor' ? { over: true, rim: 1, warm: '#200a04' } : { rim: 1, warm: '#200a04', night: '#93a2c4', edge: [1, -1, T < L.over ? ['#b0703c', '#bc743a', '#ca7a38', '#d87f36', '#e88434'][Math.floor(4.99 * sfhRise(T))] : '#b0703c'] }); };
  const arrows = (q, T, S, two) => { const c = sflCam(S, T); SFL_CUTS.forEach((t, k) => { if ((k === 0 || k === 14) !== two) return;
    const big = k === 14, t0 = k === 0 ? L.one : big ? L.last : t - 0.17; if (T < t0 || T > t + 0.14) return; const b = S.mem.bowAt(t0), e = S.mem.cutAt(k), w = big ? clamp((T - t0) / (t - t0), 0, 1) : 0, len = k === 0 ? 54 : big ? 74 + 26 * w : 38, m = k === 0 ? 1.25 : big ? 1.75 + 0.4 * w : 1.05, f = u => [lerp(b[0], e[0], u) - c, lerp(b[1], e[1], u) - (big || !k ? 10 : 8) * Math.sin(u * Math.PI)], te = k === 0 || big ? t - 0.018 : t;
    if (T < te) return sflShot(q, T, t0, te, f, { len, thick: m, drag: 0.09 });
    // as the blade goes through it: whole on this side of it, in two on the other
    if ((k === 0 || big) && T < t + SFH_THRU) { const v = clamp((T - te) / (SFH_THRU + 0.018), 0, 1); sfhCleft(q, e[0] - c + (len + 3) * v + 3, e[0] - c, e[1], len, m, T); } }); };
  const huntFront = (q, T, S) => {
    const c = sflCam(S, T); ground(q, T, S, 1); sfhGrassFire(q, S, T); sflClods(q, S, T); sflStones(q, S, T); arrows(q, T, S, false); sflFlock(q, S, T, true);
    S.J.each((i, o) => { for (const m of S.mem.marks[i]) { const d = T - m.t; if (d >= 0 && d < 0.6) sfhSparks(q, sflFoeX(S, i, m.t) - c + m.side * 10, 292 + m.y, d, { a: m.side < 0 ? -0.5 : -2.6, n: 11, v: 230, seed: Math.round(m.t * 50), size: 3.4 }); } });
  };
  // ---- the blows. The six hunting rakes and the wall's are one enemy at a time; the last four are for all of them
  const mine = new Set([0, 2, 3, 5, 7, 8, 9]), wall = new Set([1, 4, 8, 11]);
  const actorPoses = () => {
    const P = [[0, 'ulHang', 0.01], [L.rock - 0.12, 'ulCoil', 0.1], [L.rock, 'slamLoP', 0.05, 'in'], [L.rock + 0.42, 'settle', 0.26], [L.pose - 0.02, 'fsReachP', 0.01],
      [L.out, 'cwLow', 0.01], [4.4, 'gatherB', 0.16], [L.halve, 'cutA', 0.06, 'in'], [L.halve + 0.12, 'followA', 0.14, 'out'], [4.98, 'sbWatch', 0.24], [5.62, 'settle', 0.2], [5.9, 'reLow', 0.16], [6.06, 'sflRb0', 0.08], [6.14, 'sflRb1', 0.06], [6.2, 'sflRf2', 0.05, 'in'], [6.3, 'followB', 0.1, 'out'], [6.5, 'ps1G', 0.1], [6.72, 'ps2C', 0.06, 'in'], [6.82, 'brSkidB', 0.1], [7.1, 'gatherA', 0.12], [7.24, 'cutA', 0.05, 'in'], [7.33, 'followA', 0.1, 'out'], [7.5, 'gatherC', 0.12], [7.62, 'cutC', 0.05, 'in'], [7.71, 'followC', 0.1, 'out'], [7.92, 'reLow', 0.14]];
    // from here he doesn't stop: a stroke out in front, a stroke back behind him, on the run
    let leg = 0; const cut = SFL_CUTS.slice(3, 14); let t = 8.0; for (; t < 10.2; t += 0.092) { if (t > 9.12 && t < 9.5) { leg++; continue; } let n = 0; while (n < cut.length && cut[n] < t + 0.03) n++; P.push([t, (n % 2 ? 'sflRf' : 'sflRb') + (leg++ % 4), 0.075, 'lin']); } for (const c of [9.24, 9.46]) P.push([c - 0.08, c < 9.3 ? 'ps1G' : 'ps3G', 0.06], [c, c < 9.3 ? 'ps2C' : 'ps3C', 0.05, 'in']);
    P.push([10.24, 'brSkidB', 0.07], [10.5, 'brSkidA', 0.16], [10.9, 'cfWatch', 0.2], [11.3, 'cwLow', 0.18], [11.5, 'gatherC', 0.16], [L.cleave, 'cutC', 0.05, 'in'], [L.cleave + 0.12, 'followC', 0.12, 'out'], [L.crack + 0.16, 'reLow', 0.14], [L.crack + 0.34, 'dash', 0.1], [L.over - 0.2, 'hop', 0.1],
      [L.over + 0.02, 'hfThrust', 0.01], [L.over + 0.7, 'fl4', 0.2], ...SFB.poses, [L.after, 'ulHang', 0.01], [L.land - 0.1, 'ulCoil', 0.1], [L.land, 'slamLoP', 0.05, 'in'], [L.land + 0.4, 'sbWatch', 0.24], [L.out2 + 0.2, 'settle', 0.3]);
    return P.sort((a, b) => a[0] - b[0]);
  };
  const partnerPoses = () => {
    const P = [[0, 'fsSlide', 0.01], [L.slide, 'fsSlideE', 0.12], [L.slide + 0.3, 'pfWatch', 0.16], [L.slide + 0.46, 'nock', 0.12], [L.slide + 0.68, 'sflUpD', 0.18], [L.pose - 0.02, 'sflUpF', 0.12], [L.out, 'draw', 0.01], [L.out + 0.12, 'full', 0.12], [L.one, 'loose', 0.03, 'in'], [L.one + 0.1, 'looseF', 0.1, 'out'], [4.9, 'raShade', 0.2], [5.7, 'nock', 0.14], [5.86, 'draw', 0.1], [5.96, 'full', 0.08], [6.03, 'loose', 0.03, 'in'], [6.12, 'rnDn', 0.08], [6.26, 'rnUp', 0.08], [6.38, 'nock', 0.08], [6.48, 'full', 0.07], [6.55, 'loose', 0.03, 'in'], [6.66, 'looseF', 0.1], [6.8, 'rnUp', 0.08], [6.92, 'rnDn', 0.06], [7.0, 'full', 0.07], [7.07, 'loose', 0.03, 'in'], [7.16, 'looseF', 0.08], [7.27, 'rnUp', 0.08], [7.37, 'full', 0.08], [7.45, 'loose', 0.03, 'in'], [7.55, 'looseF', 0.1], [7.68, 'rnUp', 0.1], [7.78, 'rnDn', 0.09], [7.87, 'rnUp', 0.08]];
    let t0 = 7.9; for (const c of SFL_CUTS.slice(3, 14)) { const t = c - 0.17; if (t - 0.07 > t0 + 0.03) P.push([t - 0.07, 'sflRnD', 0.05]); if (t - t0 > 0.24) P.push([t - 0.16, 'rnDn', 0.06]); P.push([t, 'sflRnL', 0.03, 'in']); t0 = t; }
    P.push([10.2, 'fsSlideL', 0.1], [10.5, 'kneel', 0.16], [10.8, 'nock', 0.14], [11.0, 'draw', 0.16], [11.16, 'full', 0.16], [L.last, 'loose', 0.03, 'in'], [L.last + 0.1, 'looseF', 0.1, 'out'], [12.1, 'rnUp', 0.12], [12.24, 'rnDn', 0.1], [12.36, 'rnUp', 0.1], [12.48, 'rnDn', 0.1],
      ...SFB.herPoses, [L.after, 'raShade', 0.01], [L.after + 0.35, 'sflArm', 0.24], [L.perch, 'sflArmD', 0.07, 'in'], [L.perch + 0.14, 'sflArm', 0.2], [L.out2 + 0.1, 'pfWatch', 0.3], [L.out2 + 0.9, 'settle', 0.3]); return P.sort((a, b) => a[0] - b[0]);
  };
  const F = (k, T, S) => S.J.at(k, T);
  Duo.move('sunfall', {
    noCut: true, dashAt: null,
    lead: [[0.14, 'ulCall', 0.12], [1.3, 'ulCoil', 0.01]], tail: [[0.8, 'settle', 0.2], [1.1, 'idle', 0.25]], end: 0.9,
    blows: [
      ...SFL_RAKES.map((r, k) => (mine.has(k) ? hit : her)(r[0], { hop: r[1], wt: 4, str: r[4] })), ...SFL_WALLS.map((r, k) => (wall.has(k) ? her : hit)(r[0], Object.assign({ hop: r[1], wt: 3, str: 0.375, mag: wall.has(k) ? 0 : 0.075 }, fire))),
      hit(L.push, { hop: 0, all: true, wt: 9, str: 0.3 }), ...SFB.blows(hit, her, fire),
    ],
    pair: Object.assign({}, P0, {
      finish: L.finish, path: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null, fx: null, land: null, hopAt: null,
      lines: [[2.1, 'archer', 'One arrow. You light it.', 0.75, [-104, 12]], [L.pose + 0.08, 'hero', 'Just one?', 0.66], [11.12, 'archer', 'Now it\'s a hundred.', 0.75]],
      title: [L.pose + 0.1, [['SUN', 'archer'], ['FALL', 'hero']], 0.95], keys: [[0, 'idle', 0.01]],
      slow: [[L.halve - 0.05, 0.56, 0.42], [5.4, 0.08, 0.45], [L.cleave - 0.05, 0.12, 0.35], ...SFB.slow],
      shots: [
        [1.2, () => [324, 182], 1.02, 0, 0.02], [L.rock + 0.06, A => [A.S.mem.px + 62, 226], 1.6, 0.55, 0.05], [L.pose, A => [A.S.mem.px + 20, A.S.mem.py - 76], 1.3, 0, 0.04],
        [L.out, A => [214, 256], 1.8, 0, 0.05], [L.one + 0.02, A => { const p = A.S.mem.cutAt(0); return [p[0] - sflCam(A.S, L.halve) + 6, p[1] - 2]; }, 2.7, 0.18, 0.1], [L.halve + 0.06, (A, T) => { const a = sfhHalfAt(A.S, 1, T - L.halve), b = sfhHalfAt(A.S, -1, T - L.halve), c = sflCam(A.S, T); return [a[0] * 0.7 + b[0] * 0.3 - c - 4, a[1] - 13]; }, 2.5, 0.2, 0.02], [L.halve + 0.3, (A, T) => { const a = sfhHalfAt(A.S, 1, T - L.halve), c = sflCam(A.S, T); return [a[0] - c - 6, a[1] - 36]; }, 1.95, 0.24], [5.12, A => [F(0, 5.46, A.S).x - 30, 222], 1.6, 0.3, 0.05],
        [6.04, (A, T) => [Duo.at(A.S, 'actor', T).x + 50, 240], 1.7, 0.2], [6.42, (A, T) => [lerp(F(0, T, A.S).x, F(1, T, A.S).x, 0.5) - 24, 222], 1.42, 0.3], [7.0, () => [290, 216], 1.44, 0.3, 0.04], [7.94, (A, T) => [Duo.at(A.S, 'actor', T).x + 44, 244], 1.8, 0.24], [8.3, () => [326, 190], 1.14, 0.42, 0.02], [8.84, (A, T) => { const o = Duo.at(A.S, 'actor', T); return [o.x + 34, 236]; }, 1.72, 0.34, 0.02], [9.14, (A, T) => { const o = Duo.at(A.S, 'actor', T); return [o.x + 40, 232 - o.up * 0.6]; }, 1.6, 0.2], [9.56, (A, T) => { const o = Duo.at(A.S, 'actor', T); return [o.x + 24, 216]; }, 1.4, 0.34, 0.02],
        [10.18, (A, T) => [SFL_END - sflCam(A.S, T) - 36, 296], 2.3, 0.2, 0.03], [10.52, (A, T) => [SFL_END - sflCam(A.S, T) - 48, 252], 1.8, 0.34, 0.03], [10.72, () => [352, 200], 1.12, 0.4, 0.04], [11.14, (A, T) => { const o = Duo.at(A.S, 'partner', T); return [o.x + 60, 262]; }, 2.1, 0, 0.1], [L.last + 0.1, (A, T) => { const o = Duo.at(A.S, 'actor', T); return [o.x + 22, 258]; }, 2.2, 0.14, 0.1], [L.cleave + 0.06, (A, T) => [360, 214], 1.3, 0.2], [L.crack + 0.05, (A, T) => [440, 218], 1.36, 0.2, 0.05],
        [L.over, () => [320, 180], 1.06, 0, 0.04], ...SFB.shots, [L.after, A => [A.S.mem.fx + 44, 212], 1.45, 0, 0.02], [L.perch - 0.06, A => [A.S.mem.fx + 8, 246], 2.3, 0.5, 0.03], [L.out2 + 0.5, A => [A.S.mem.fx + 84, 226], 1.42, 0.9, 0.01],
      ],
      kit: {
        setup, prep: [() => Duo.mkNoise(), ...slices(() => sfhRidge(11), 11), ...slices(() => sfhWaveMade(11), 12), ...slices((n => () => { const t0 = performance.now(); for (; n < 256 && performance.now() - t0 < 11; n++) sfhWingPic([1.5, 1.45, 1.4, 1.35][n & 3], SFH_WQ[1 + (n >> 2 & 7) % 7], -30 + 15 * (n >> 5), n & 3); })(0), 70), ...slices(() => sfhView('G', 0.8, 11), 12), ...slices(() => sfhView('S', 1.6, 11), 12), ...slices(() => sfhNear(11), 8), () => sfhBack('G', 0.8, 0), () => sfhBack('S', 1.6, 0), () => sfhPeaks(0), () => sfhPeaks(1), () => sfhPeaks(0, true), () => sfhPeaks(1, true), () => sfhDisc(), () => sfhTongues(), ...slices(() => sfhSunView(11), 8), () => sfhSunSea(), ...slices(() => sfhView('N', 0.06, 11), 12), ...slices(() => sfhDeck(11), 9), () => sfhCliff(0), () => sfhCliff(1), ...slices(() => sfnView('sfhBank', { W: 700, H: 560, top: true, sc: 0.5, x0: 4100, z0: 900 }, 11), 14), () => sflBank(), ...SFB.prep],
        poses: { actor: actorPoses(), partner: partnerPoses() },
        turns: { actor: [[L.rock - 0.4, L.rock - 0.02, -360, 0, 26, 'out'], [6.46, 6.7, 0, 360, 24], [9.18, 9.5, 0, 360, 24], [L.over, L.sky, 62, 78, 24], ...SFB.turns, [L.after, L.land - 0.03, -540, 0, 26]], partner: [] },
        ghosts: [[6.06, 6.24, 'actor'], [9.18, 9.5, 'actor'], [L.cleave - 0.06, L.cleave + 0.06, 'actor']],
        trails: [...SFL_CUTS.map(t => [t - 0.06, t + 0.05, 'actor', BX_FIRE, 0.055]), ...SFB.trails],
        sets: [[0, 99]],
        sil: [[L.pose, L.out, 'actor', '#07030c', '#ffb040', 1], [L.pose, L.out, 'partner', '#07030c', '#ffb040', 1]],
        lit: (T, x) => (T < L.pose ? { shade: 0.62, rimL: 0, rimR: 0.55, sh: 0 } : T >= L.out && T < L.over ? { shade: 0.42, rimL: 0, rimR: 0.12, sh: 0 } : T >= L.over && T < L.sky ? { shade: 0.35, rimL: 0.1, rimR: 0.1, sh: 0 } : T >= L.after ? { shade: 0.45, rimL: 0, rimR: 0.1, sh: 0 } : T >= L.sky && T < L.after ? SFB.lit(T, x) : null),
        hides: (w, T) => { if (T >= L.sky && T < L.after) return SFB.hides(w, T); if (sflIn(T, [L.pose, L.out])) return typeof w === 'number'; if (T >= L.out && T < L.over) return false; if (sflIn(T, [L.over, L.sky])) return w === 'partner' || (w === 'actor' && T < L.over + 0.26); return false; },
        stops: [[L.halve, 0.08], [5.46, 0.06], [5.96, 0.05], [6.2, 0.04], [6.68, 0.05], [6.92, 0.04], [7.32, 0.05], [7.68, 0.04], [8.06, 0.05], ...SFL_BEATS.map(t => [t, 0.03]), [L.cleave, 0.1], [L.push, 0.09], ...SFB.stops],
        ink: SFB.ink,
        shakes: [[L.rock, 4, 0.25], [L.halve, 3, 0.2, 1], ...SFL_RAKES.map(r => [r[0], 3, 0.16, r[3] < 0 ? 1 : -1]), ...SFL_BEATS.map((t, k) => [t, 2.5 + 0.4 * k, 0.2, 1]), [L.cleave, 5, 0.2, 1], [L.push, 8, 0.3, 1], [L.crack, 7, 0.5], ...SFB.shakes, [L.after + 0.55, 3, 0.2]],
        punch: [[L.halve, 0.1, 0.25], [5.46, 0.08, 0.2], [6.68, 0.06, 0.2], [L.cleave, 0.12, 0.25], [L.push, 0.12, 0.25], ...SFB.punch],
        glow: (T, S) => { const G = []; if (T > L.out && T < L.over) for (const o of (S.mem.al || []).slice(-2)) G.push([o.x - sflCam(S, T), o.y, 60, [255, 120, 50], 0.05]); SFB.glow(G, T, S);  return G; },
        snd: [[1.62, 'brSkid'], [L.rock - 0.3, 'whoosh'], [L.rock, 'thud'], [L.pose, 'flCall'], [L.pose + 0.05, 'gRumble'], [L.out + 0.04, 'draw'], [L.one, 'twang'], [L.halve, 'brBlink'], [L.halve + 0.05, 'ignite'], [4.86, 'gulFlap'], [4.96, 'gulCry', { k: 1.25, L: 0.5 }], [5.16, 'blkDive'], ...SFL_RAKES.map(r => [r[0], 'ikClaws']), [5.72, 'gulCry', { k: 1.4, L: 0.4 }], ...SFL_CUTS.filter((t, k) => k && k !== 14).flatMap(t => [[t - 0.17, 'twang'], [t, 'brBlink']]), [6.24, 'ignite'], [6.76, 'ignite'], [7.05, 'gulCry', { k: 1.15, L: 0.45 }], [7.4, 'gulFlap'], [7.75, 'gulCry', { k: 1.35, L: 0.4 }], [8.1, 'cxSwellFire'], ...SFL_BEATS.flatMap(t => [[t - 0.06, 'shpWings', { n: 1, d: 0.3, k: 0.8, g: 1.6 }], [t, 'ikWing'], [t + 0.02, 'ajCrumble']]), ...SFL_WALLS.map(w => [w[0], 'ikClaws']), [8.9, 'gulCry', { k: 1.3, L: 0.4 }], [9.6, 'gulCry', { k: 1.1, L: 0.5 }], [10.2, 'rock'], [10.46, 'shpWings', { n: 4, d: 0.27, k: 0.7, g: 1.1 }], [10.76, 'ajCrumble'], [11.0, 'draw'], [11.25, 'ajCrumble'], [L.last, 'twang'], [L.last + 0.02, 'gWhoosh'], [L.cleave, 'brBlink'], [L.cleave + 0.03, 'flBurst'], [L.push - 0.26, 'gulCry', { k: 0.8, L: 0.6, g: 1.4 }], [L.push - 0.04, 'ofuWings'], [L.push, 'gPound'], [L.crack, 'nfaBigCrack'], [L.crack + 0.25, 'hbmRumble'], [L.over, 'gWind'], [L.over + 0.1, 'dDive'], [L.over + 0.4, 'gulCry', { k: 1.2, L: 0.5 }], [L.over + 0.7, 'gWhoosh'], [L.sky - 0.28, 'shpWings', { n: 5, d: 0.12, k: 0.8, g: 1.3 }], ...SFB.snd, [L.land - 0.3, 'whoosh'], [L.land, 'thud'], [L.after + 0.5, 'gPound'], [L.perch - 0.2, 'gulFlap'], [L.perch, 'gulFlap'], [L.out2, 'ignite'], [L.out2 + 0.4, 'gulFlap'], [L.finish - 0.45, 'sbHiss']],
        back(q, T, S) {
          if (inSet(T) && typeof Stir !== 'undefined') Stir.L.length = 0; if (T < L.pose) return open(q, T, S, 0); if (sflIn(T, [L.pose, L.out])) return sfhSunset(q, T, S); if (sflIn(T, HUNT)) return huntBack(q, T, S); if (sflIn(T, [L.over, L.sky])) { sfhDrop(q, T, S); return sfhDropFront(q, T, S, false); } if (sflIn(T, [L.sky, L.after])) return SFB.back(q, T, S);
          if (T >= L.after) return last(q, T, S, 0);
        },
        floor(q, T, S) {},
        mid: [0, 1, 2, 3, 4].map(i => ({ y: (T, S) => (S.J.L[i] && S.J.L[i].v ? S.J.L[i].v.y + 0.01 : -99), draw(q, T, S) { if (S.J.L[i] && (T < L.pose || sflIn(T, [L.out, L.sky]) || T >= L.after)) foeLit(q, T, S, i); else if (sflIn(T, [L.side, L.far])) SFB.foe(q, T, S, i); } })).concat(['partner', 'actor'].map(w => ({ y: (T, S) => (S.mem.v[w] ? S.mem.v[w].y + 0.01 : -99), draw(q, T, S) { if (T < L.pose || sflIn(T, [L.out, L.sky]) || T >= L.after) ourLit(q, T, S, w); } })), { y: (T, S) => (S.mem.v.actor ? S.mem.v.actor.y - 0.02 : -99), draw(q, T, S) { if (sflIn(T, [L.one, L.cleave + 0.2])) arrows(q, T, S, true); } }),
        front(q, T, S) {
          if (T < L.pose) open(q, T, S, 1); if (T >= L.rock && T < L.rock + 0.6) Duo.debris(q, S.mem.rx, S.mem.ry - 28, T - L.rock, SFH_CHIP, { n: 8, spread: 60, h: 24, size: 3, seed: 4, stay: 0.02 });
          if (sflIn(T, HUNT)) huntFront(q, T, S); if (sflIn(T, [L.over, L.sky])) sfhDropFront(q, T, S, true);
          if (sflIn(T, [L.pose, L.out])) nocked(q, S, T, S.mem.px + 35, 0, true); if (sflIn(T, [L.sky, L.after])) SFB.front(q, T, S);
          if (T >= L.after) { last(q, T, S, 1); S.J.each((i, o) => { const t = S.mem.down[i]; Duo.debris(q, o.x, o.y + 2, T - t, SFL_DIRT, { n: 8, spread: 60, h: 34, size: 3.6, seed: i + 13, stay: 0.1 }); }); Duo.debris(q, S.mem.fx + 54, S.mem.py + 3, T - L.land, SFL_DIRT, { n: 7, spread: 44, h: 22, size: 3, seed: 31, stay: 0.1 }); sfhPerch(q, T, S); sflFeather(q, T, S); sfhEmbers(q, T, true); }
        },
        // (a charge broken by one of these hits puts its own mark up, a ring and a star)
        tick(S, T) { SFL_NEW = 0; SFB.tick(S, T);
          const ring = f => f.t0 >= S.t0 + L.out && (f.type === 'ring' || f.type === 'star' || (T >= L.out && T < L.after)); if (Fx.list.some(ring)) Fx.list = Fx.list.filter(f => !ring(f)); },
      },
    }),
  });
})();

