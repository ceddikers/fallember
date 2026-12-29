'use strict';
// SUNFALL, what its other two files share (js/duo-sunfall-bird.js, js/duo-sunfall.js; docs/plan/89-pair-moves-storm.md): the clock, the colours, the sheet its birds and
// arrows are put together on, and the sea of clouds at night, that fire can light. The sun has gone down: what burns is the only light there is
const SFL_FIRE = ['#1c0712', '#470c18', '#861a1a', '#c4381a', '#ee6c1e', '#ffa238', '#ffd678', '#fff4cc'];
// two hawks. A pair, more pairs, a wall of them, and it drives them back along the rock, a beat of its wings at a time, to the very end of it. One more arrow, and
// the end of the rock goes, with them on it. The hawks go over after them, and so does he. Over the clouds he turns the whole flock with his sword, and they come
// together: spine, wings, feathers, eye. Quiet. She lets go of an empty string, and it falls: through the clouds, layer after layer, on to them, and turns back into
// an arrow as big as a tower. That goes in, and the clouds shut. Then it tears open, and the bird comes up out of the light, right across the sky, goes once round,
// and goes out feather by feather, a rain of burning arrows. The last hawk comes down to her hand, and is one feather
const SFLT = {
  slide: 1.96, rock: 2.06, pose: 2.86, out: 4.06, one: 4.34, halve: 4.56, brink: 10.3, last: 11.42, cleave: 11.72, push: 12.02, crack: 12.1, over: 12.72,
  sky: 13.9, turn: 15.2, form: 15.45, eye: 17.75, beat: 18.0, fold: 18.4, quiet: 18.5, string: 19.5, let: 19.95, dive: 20.35, side: 21.42, near: 21.86, pull: 22.02, whole: 22.56, away: 22.7, slam: 22.84,
  far: 22.86, sunk: 23.26, burst: 24.5, rise: 25.3, wide: 26.37, round: 27.0, top: 27.85, rain: 28.0, heart: 29.4, after: 30.4, land: 30.8, perch: 31.4, out2: 31.85, finish: 33.2,
};
const SFL_WOOD = ['#14200f', '#2c4a1c', '#4f8230', '#8a5a2a', '#c48a4a', '#e8c070', '#ffe6a0', '#fffbe0'], SFL_GREEN = ['#1a3416', '#3c6e26', '#7cb848', '#d6f09a'], SFL_GOLD = ['#5e1a14', '#b8401a', '#ee8424', '#ffc458'];
const SFL_CLOUD = ['#19134a', '#2b2062', '#46327e', '#6f4a90', '#a86a92', '#dc9484', '#ffc698'], SFL_ROCK = ['#120a20', '#2a1c38', '#47324e', '#6e5268', '#a68280'];
const SFL_SKY = ['#0a0e36', '#10174c', '#1a2464', '#2c3380', '#4a3f90', '#74509a', '#a86298', '#d87a88', '#f09a70'];
const sflK = (T, a, b) => smooth(clamp((T - a) / (b - a), 0, 1)), sflIn = (T, W) => T >= W[0] && T < W[1];
const sflQ = T => Math.floor(T * 24 + 1e-6) / 24;

// ---------------------------------------------------------------- a sheet of pixels to put a bird or an arrow together on
const SFL_SHEET = { W: AW + 16, H: AH + 16, D: null, Z: null };
function sflBegin() {
  const S = SFL_SHEET; if (!S.D) { S.c = document.createElement('canvas'); S.c.width = S.W; S.c.height = S.H; S.g = S.c.getContext('2d', { willReadFrequently: true }); S.im = S.g.createImageData(S.W, S.H); S.D = new Uint32Array(S.im.data.buffer); S.Z = new Float32Array(S.W * S.H); }
  S.D.fill(0); S.x0 = 1e9; S.y0 = 1e9; S.x1 = -1; S.y1 = -1; return S;
}
const sflGrow = (S, a, b, c, d) => { if (a < S.x0) S.x0 = a; if (b < S.y0) S.y0 = b; if (c > S.x1) S.x1 = c; if (d > S.y1) S.y1 = d; };
// the sheet onto the picture, with a dark edge all round what's on it (line: a packed colour, 0 for none)
function sflEnd(q, S, line) {
  const W = S.W, D = S.D, x0 = Math.max(1, (S.x0 | 0) - 2), y0 = Math.max(1, (S.y0 | 0) - 2), x1 = Math.min(W - 2, (S.x1 | 0) + 2), y1 = Math.min(S.H - 2, (S.y1 | 0) + 2); if (x1 <= x0 || y1 <= y0) return;
  if (line) { const mark = 1; for (let y = y0; y <= y1; y++) { let i = y * W + x0; for (let x = x0; x <= x1; x++, i++) if (D[i] === 0 && (D[i - 1] > mark || D[i + 1] > mark || D[i - W] > mark || D[i + W] > mark)) D[i] = mark; } for (let y = y0; y <= y1; y++) { let i = y * W + x0; for (let x = x0; x <= x1; x++, i++) if (D[i] === mark) D[i] = line; } }
  S.g.putImageData(S.im, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); q.drawImage(S.c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, x0 - 8, y0 - 8, x1 - x0 + 1, y1 - y0 + 1);
}
function sflPoly(S, P, c) {
  const W = S.W, D = S.D, n = P.length; let a = 1e9, b = -1e9; for (const p of P) { const y = p[1] + 8; if (y < a) a = y; if (y > b) b = y; } a = Math.max(0, Math.ceil(a - 0.5)); b = Math.min(S.H - 1, Math.floor(b - 0.5));
  for (let y = a; y <= b; y++) { const Y = y - 7.5, X = []; for (let i = 0; i < n; i++) { const p = P[i], r = P[(i + 1) % n]; if ((p[1] <= Y) !== (r[1] <= Y)) X.push(p[0] + (Y - p[1]) / (r[1] - p[1]) * (r[0] - p[0])); } X.sort((m, k) => m - k); for (let i = 0; i + 1 < X.length; i += 2) { const x0 = Math.max(0, Math.round(X[i]) + 8), x1 = Math.min(W, Math.round(X[i + 1]) + 8); if (x1 > x0) { D.fill(c, y * W + x0, y * W + x1); sflGrow(S, x0, y, x1, y); } } }
}
// one arrow, or one feather, which is the same thing with its fire grown out. (x0, y0) its nock, (x1, y1) its point, hw half the vane's width, k 0 .. 1 how far
// the vane has grown, o: bend (px to the side), base (its tone at the root), up (how much hotter it is at the tip), side (which half is lit: 1 or -1),
// seed, t, head (how long the point is), plume (no point, a flame's end), fl (feathers at the nock, for a loose arrow)
function sflVane(S, R, x0, y0, x1, y1, hw, k, o) {
  const W = S.W, D = S.D, L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return; const ax = (x1 - x0) / L, ay = (y1 - y0) / L, nx = -ay, ny = ax, bend = o.bend || 0, hd = Math.min(o.head || 11, L * 0.4), HD = 1 - hd / L, wH = Math.max(2.6, Math.min(5.2, hw * 0.8)), M = Math.max(hw * k * 1.1, wH) + Math.abs(bend) + 1.5, top = R.length - 1, base = o.base, up = o.up, sd = o.side || 1, seed = o.seed || 0, t = o.t || 0, fl = o.fl || 0, plume = o.plume;
  const X0 = x0 + 8, Y0 = y0 + 8, ya = Math.max(0, Math.floor(Math.min(Y0, y1 + 8) - M)), yb = Math.min(S.H - 1, Math.ceil(Math.max(Y0, y1 + 8) + M)); let gx0 = 1e9, gx1 = -1, gy0 = 1e9, gy1 = -1;
  for (let y = ya; y <= yb; y++) {
    const dy = y + 0.5 - Y0; let a = 0, b = W; if (nx > 1e-3 || nx < -1e-3) { const p = (-M - dy * ny) / nx, r = (M - dy * ny) / nx; a = Math.max(a, Math.min(p, r) + X0); b = Math.min(b, Math.max(p, r) + X0); } else if (dy * ny > M || dy * ny < -M) continue;
    if (ax > 1e-3 || ax < -1e-3) { const p = (-1 - dy * ay) / ax, r = (L + 1 - dy * ay) / ax; a = Math.max(a, Math.min(p, r) + X0); b = Math.min(b, Math.max(p, r) + X0); } else { const s = dy * ay; if (s < -1 || s > L + 1) continue; }
    a = Math.floor(a); b = Math.ceil(b); if (a < 0) a = 0; if (b > W) b = W;
    for (let x = a; x < b; x++) {
      const dx = x + 0.5 - X0, s = dx * ax + dy * ay, u = s / L; if (u < 0 || u > 1) continue; const e = (dx * nx + dy * ny - bend * 4 * u * (1 - u)) * sd, A = e < 0 ? -e : e; let c;
      if (plume && u > 0.5) { const w = hw * k * Math.sqrt((1 - u) * 2) * (0.8 + 0.5 * Duo.nz(s * 0.12 - t * 9, seed * 3.7)); if (A > w) continue; c = base + up * u + (e < 0 ? 0.8 : -0.8) + (A < 1 ? 1 : 0) - (A > w - 1.1 ? 1 : 0); }
      else if (u > HD && !plume) { const w = wH * (1 - u) / (1 - HD); if (A > w + 0.35) continue; if (hd < 9) c = Math.min(top - 0.6, base + up + (e < 0 ? 1.5 : -0.4)); else { c = e < 0 ? top - 0.4 : top - 2.2; if (A > w - 0.7 && e > 0) c = top - 3.4; } }          // the point
      else {
        const fw = u < 0.1 ? 0.35 + u * 6.5 : u > 0.78 ? 1 - (u - 0.78) * 1.1 : 1; let w = hw * k * fw; if (w > 1.5) w *= 0.86 + 0.28 * Duo.nz(s * 0.11 - t * 7 + (e < 0 ? 9 : 0), seed * 5.3); if (HD - u < 2.4 / L && !plume) w = Math.min(w, 1);
        if (A < 0.95) c = base + up * u + 1.9; else if (fl && u < 0.24 && A < 2.9 && ((s + A) % 3) > 0.9) c = fl; else if (A > w) continue; else { c = base + up * u + (e < 0 ? 0.55 : -0.6) + (Duo.nz(s * 0.07 - t * 6, seed * 7.1 + A * 0.12) - 0.5) * 1.3; if (A > w - 1.15) c += e < 0 ? 0.9 : -1.7; else if (((s - A * 1.25 + 60) % 7) < 1.1) c -= 0.75; }
      }
      c = c + (bayer(x, y) - 0.5) * 0.35; const i = c < 0 ? 0 : c > top ? top : c | 0; D[y * W + x] = R[i]; if (x < gx0) gx0 = x; if (x > gx1) gx1 = x; if (y < gy0) gy0 = y; if (y > gy1) gy1 = y;
    }
  }
  if (gx1 >= 0) sflGrow(S, gx0, gy0, gx1, gy1);
}
// a long tail feather along points: a shaft with fire for barbs down both sides, lit half and dark half
function sflRibbon(S, R, P, w, base, up, sd, seed, t) {
  const n = P.length - 1, top = R.length - 1, f = j => R[clamp(Math.round(j), 0, top)];
  for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, u = i / n, m = Math.max(2, Math.round(L / 4)), W = w * (u < 0.3 ? 0.35 + u * 2.2 : 1 - (u - 0.3) * 0.5);
    for (const g of [-sd, sd]) for (let j = 0; j < m; j++) { const v = j / m, x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v, l = W * (0.75 + 0.6 * Duo.nz(i * 1.7 + v * 3 - t * 5, seed + (g > 0 ? 9 : 0))), c = base + up * u + (g === sd ? 1 : -0.6), ex = x + ux * l * 2.3 - uy * g * l, ey = y + uy * l * 2.3 + ux * g * l; sflPoly(S, [[x - ux * 2, y - uy * 2], [x + ux * 6.5, y + uy * 6.5], [ex, ey]], f(c - ((i * m + j) % 2 ? 0.8 : 0))); }
    const q = Math.max(1, w * 0.2); sflPoly(S, [[a[0] - uy * q, a[1] + ux * q], [b[0] - uy * q, b[1] + ux * q], [b[0] + uy * q, b[1] - ux * q], [a[0] + uy * q, a[1] - ux * q]], f(base + up * u + 2.3)); }
}
// how it is standing in the air: where it is (x, y: the middle of its body), sc; yaw (0 side on, 90 facing us), pitch (nose up), roll; lift, lift2, lift3 of the
// upper arm, forearm and hand (-1 down .. 1 up), fold (0 spread .. 1 shut), tr (the trailing edge blown up or down); hx, hy, ha: its head from its

// ---------------------------------------------------------------- the colours: midnight blue down to deep sea green, the last of the sun as one gold line, and fire
const SFN_SKY = ['#03060f', '#050b1a', '#081428', '#0c2036', '#143046', '#264650', '#5a5a48', '#a8683a', '#e8933c'];          // from straight up down to the edge of the world
const SFN_CLOUD = ['#050a16', '#0a1424', '#102236', '#1a344a', '#2a4c5e', '#4a6c70', '#86866a', '#cf9450', '#f6c070'];          // cloud: its hollows, its body at night, its crests in the last light
const SFN_LIT = ['#1c0a10', '#3a1214', '#6a2016', '#a03a18', '#d4601e', '#f28c30', '#ffb850', '#ffdc88'];          // cloud, rock, grass or an enemy with fire on it
// ---------------------------------------------------------------- the sea of clouds
// the game's noise, smooth between its points, so that nothing big has steps in it
const sfnNz = (x, y) => { x *= 16; y *= 16; const N = Duo._nz || Duo.mkNoise(), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = (j & 1023) << 10, b = ((j + 1) & 1023) << 10, m = i & 1023, n = (i + 1) & 1023; return ((N[a | m] * (1 - u) + N[a | n] * u) * (1 - v) + (N[b | m] * (1 - u) + N[b | n] * u) * v) * 0.00392156862745098; };
// heaps of round lumps seen from above, that go on for ever: how high they stand, 0 .. 1, on a square of 512 that fits itself on all sides
const SFN_T = { D: null }; function sfnTile() {
  if (SFN_T.D) return SFN_T.D; const N = 512, D = new Float32Array(N * N), n = 13, c = N / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5 * (j % 2) + 0.8 * (hash2(i, j, 811) - 0.5)) * c, y = (j + 0.8 * (hash2(i, j, 812) - 0.5)) * c, r = c * (0.56 + 0.5 * hash2(i, j, 813)), z = 0; for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) { const d = ((a - x) ** 2 + (b - y) ** 2) / (r * r); if (d >= 1) continue; const v = z + Math.sqrt(1 - d) * r / c, k = ((b + N) & (N - 1)) * N + ((a + N) & (N - 1)); if (v > D[k]) D[k] = v; } } return (SFN_T.D = D); }
const sfnLump = (x, y) => { const D = SFN_T.D || sfnTile(), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = (j & 511) << 9, b = ((j + 1) & 511) << 9, m = i & 511, n = (i + 1) & 511; return (D[a | m] * (1 - u) + D[a | n] * u) * (1 - v) + (D[b | m] * (1 - u) + D[b | n] * u) * v; };
// how high the cloud stands at (X, Z). d: how much of its small stuff can still be seen from here, 0 .. 1
function sfnH(X, Z, d = 1) {
  const wx = X + 90 * (sfnNz(X * 0.0022 + 9, Z * 0.0022) - 0.5), wz = Z + 120 * (sfnNz(X * 0.0017 + 3, Z * 0.0026 + 20) - 0.5), bank = 1 - Math.abs(sfnNz(wx * 0.0010 + 5, wz * 0.0030) * 2 - 1), b = Math.max(0, bank * 1.25 - 0.25), heap = sfnLump(wx * 0.24, wz * 0.33);
  let h = 52 * b ** 1.4 + (0.35 + 0.65 * b) * 62 * heap; if (d > 0.02) { const knob = sfnLump(wx * 0.62 + 200, wz * 0.78 + 90); h += (0.45 + 0.55 * b) * d * (27 * knob * (0.35 + 0.65 * heap) + (d > 0.3 ? 12 * (d - 0.3) * sfnLump(wx * 1.6 + 77, wz * 1.9 + 310) : 0)); } return h;
}
// A view of it, worked out once and kept: for every spot of the picture where on the sea it is (X, Z), how high (h), which way it leans (nx, nz) and how light it is
// at night (v). o: W, H, hz (row of the horizon), up (how high we are over it, 160 or more), f (how wide the view), sun [column of the picture, how strong], x0, z0
// (where we stand), top (true: looking straight down, sc places to a dot). ms: work on it for that long and leave the rest for the next call (for prep)
function sfnView(name, o, ms) {
  const K = Duo._st, key = 'sfnView' + name, { W = 656, H = 376, hz = 176, up = 190, f = 330, sun = [470, 1], x0 = 0, z0 = 0 } = o || {}; let M = K[key]; if (M && M.done) return M; const n = W * H, t0 = performance.now(), late = () => ms && performance.now() - t0 > ms;
  if (!M) { M = K[key] = { W, H, hz, o, done: false, X: new Float32Array(n), Z: new Float32Array(n), h: new Float32Array(n), nx: new Float32Array(n), nz: new Float32Array(n), v: new Float32Array(n), on: new Uint8Array(n), base: new Uint32Array(n), y: 0, z: Math.max(30, (up - 120) * f / (H - hz)), reach: new Float32Array(W).fill(H + 1) }; sfnTile(); if (late()) return M; }
  const C = Duo.ramp(SFN_CLOUD), put = (x, y, X, Z, h, nx, nz, v) => { const i = y * W + x; M.X[i] = X; M.Z[i] = Z; M.h[i] = h; M.nx[i] = nx; M.nz[i] = nz; M.v[i] = v; M.on[i] = 1; M.base[i] = C[clamp(Math.floor(v * 9 + (bayer(x, y) - 0.5) * 0.7), 0, 8)]; };
  if (o.top) { const s = o.sc || 1.3; for (; M.y < H; M.y++) { if (late()) return M; const y = M.y; for (let x = 0; x < W; x++) { const X = x0 + (x - W / 2) * s, Z = z0 - (y - H / 2) * s; if (o.at) { const a = o.at(x, y); put(x, y, X, Z, a[0], a[1], a[2], a[3]); continue; } const h = sfnH(X, Z), nx = (sfnH(X + 4, Z) - sfnH(X - 4, Z)) / 8, nz = (sfnH(X, Z + 4) - sfnH(X, Z - 4)) / 8; put(x, y, X, Z, h, nx, nz, clamp(0.1 + h / 150 * 0.26 + (-nx * 0.5 + nz * 0.42) * 0.42, 0.02, 0.6)); } } M.done = true; return M; }
  const cx = W / 2, reach = M.reach; for (; M.z < 60000; M.z *= M.z < 9000 ? 1.013 : 1.05) {          // from near to far: each column keeps the highest row it has got to
    if (late()) return M; const z = M.z, k = f / z, d = clamp(k * 2.6 - 0.12, 0, 1), far = clamp(z / 4200, 0, 1), e = Math.max(4, 2.2 / k), cap = up - 30;
    for (let x = 0; x < W; x++) {
      const X = (x - cx) / k + x0, Z = z + z0, h = Math.min(cap, sfnH(X, Z, d)), y = hz + (up - h) * k; if (y >= reach[x]) continue; const a = Math.max(0, Math.ceil(y)), b = Math.min(H, Math.ceil(reach[x])); reach[x] = y; if (b <= a) continue;
      const nx = (sfnH(X + e, Z, d) - sfnH(X - e, Z, d)) / (2 * e), nz = (sfnH(X, Z + e, d) - h) / e, dx = (x - sun[0]) / W, near = Math.exp(-((dx * 2.3) ** 2)), lean = clamp(dx * 2.2, -1, 1);
      // the last light is behind them: only their far tops have it, their near sides are in the night
      const rim = clamp(-nz * 2.3 - lean * nx * 1.3 - 0.12, 0, 1), body = clamp(0.13 + h / 150 * 0.3 - lean * nx * 0.4 - Math.max(0, nz) * 0.1, 0.02, 0.5), lit = rim * near * sun[1] * (0.35 + 0.65 * clamp(h / 90, 0, 1)), v = body * (1 - far * 0.35) + far * 0.16 + lit * 0.62 * (1 - far * 0.45) + far * near * sun[1] * 0.2;
      for (let j = a; j < b; j++) put(x, j, X, Z, h, nx, nz, v); }
  }
  const S = Duo.ramp(SFN_SKY); for (let x = 0; x < W; x++) for (let y = Math.max(0, hz - 2); y < H; y++) { const i = y * W + x; if (M.on[i]) break; M.base[i] = Duo.tone(S, 0.48 + 0.5 * sun[1] * Math.exp(-(((x - sun[0]) / W * 2) ** 2)), x, y, 0.8); }
  M.done = true; return M;
}
// the night sky down to the horizon, with stars
function sfnSky(D, W, H, hz, sun = [470, 1], stars = 190) {
  const K = Duo.ramp(SFN_SKY); for (let y = 0; y < Math.min(H, hz); y++) for (let x = 0; x < W; x++) { const dx = (x - sun[0]) / W, u = y / hz, glow = sun[1] * Math.exp(-((dx * 2) ** 2)) * Math.exp(-(1 - u) * 5.2); D[y * W + x] = Duo.tone(K, clamp(0.05 + 0.44 * u ** 2.4 + 0.5 * glow + 0.05 * (sfnNz(x * 0.008 + 3, y * 0.045) - 0.5), 0, 0.99), x, y, 0.8); }
  for (let i = 0; i < stars; i++) { const x = hash2(i, 1, 731) * W | 0, y = hash2(i, 2, 731) ** 1.5 * hz * 0.8 | 0, b = hash2(i, 3, 731), put = (a, c, k) => { if (a >= 0 && c >= 0 && a < W && c < hz) D[c * W + a] = Duo.hex(k); }; put(x, y, b > 0.85 ? '#d8ecdc' : b > 0.5 ? '#4c7a86' : '#26485a'); if (b > 0.96) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y + c, '#4c7a86'); }
}
// Fire over it, or under it. L: lights [X, Z, how high over the cloud (less than nothing: inside it, and the cloud glows from within), how far it reaches, how strong].
// D gets the picture. Rows y0 .. y1 only
function sfnLight(M, D, L, y0 = 0, y1 = M.H) {
  const { W, X, Z, h, nx, nz, v, on, base } = M, R = Duo.ramp(SFN_LIT), n = L.length; for (let y = y0; y < y1; y++) for (let i = y * W, e = i + W, x = 0; i < e; i++, x++) {
    if (!on[i]) { if (base[i]) D[i] = base[i]; continue; } let g = 0; for (let j = 0; j < n; j++) { const l = L[j], dx = l[0] - X[i], dz = l[1] - Z[i], r2 = l[3] * l[3], d2 = dx * dx + dz * dz; if (d2 > r2 * 4) continue; const fall = l[4] * Math.exp(-d2 / r2 * 1.6); if (l[2] >= 0) { const dy = l[2] + 60 - h[i], q = Math.sqrt(d2 + dy * dy) || 1, lam = (dy - dx * nx[i] - dz * nz[i]) / q / Math.sqrt(1 + nx[i] * nx[i] + nz[i] * nz[i]); if (lam > 0) g += fall * lam * 1.15; } else g += fall * (1.25 - h[i] / 90); }
    const q = g + v[i] * 0.25 * (g > 0.06 ? 1 : 0); D[i] = g > 0.05 && q + (bayer(x, y) - 0.5) * 0.1 > 0.12 + v[i] * 0.35 ? R[clamp(Math.floor(q * 8 + (bayer(x, y) - 0.5) * 0.7), 0, 7)] : base[i]; }
}
