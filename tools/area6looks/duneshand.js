'use strict';
// THE DUNE'S HAND (act 2, elite). A woman in dark red with one arm. Where the other was there's black iron sand, and it's as big as she wants it.
// Everything black in the picture is one arm: out of her shoulder, over the top, and down round Ash. It's made the way a magnet makes it: filings that run the way the arm runs, and stand up in spikes where it bends.
// One color: red-gold, and only on the edges, where the sun gets round it. Names start with dnh.
{
const W = A6W, H = A6H, SUN = [330, 86];
const DNH = {
  red: a5R(['#14040c', '#300814', '#58101e', '#861a26', '#bc3a36', '#f08a5c']), redF: a5R(['#0e030a', '#22060f', '#3e0c18', '#5e141e', '#86282a']), in: a5R(['#2c0c14', '#702418', '#b8542c', '#f09c4c', '#ffdc94']),
  blk: a5R(['#040207', '#0a060e', '#160e1a', '#281a2a', '#4c343c']), skin: a5R(['#341c28', '#6c4048', '#a87468', '#dcb094', '#fce4c4']), hair: a5R(['#050308', '#0b0710', '#160f1c', '#271c2e', '#463450']),
  gold: a5R(['#4c200c', '#94541c', '#dc9c3c', '#ffdc84', '#fffce0']), iron: a5R(['#050308', '#140c16', '#30202c', '#6c5058', '#d0a888']),
};
const DNH_IR = ['#050208', '#0b0510', '#160a18', '#2a0f1e', '#4e1820', '#8c2f1e', '#d0621f', '#fba63e', '#ffdc8c', '#fff8d8'].map(PK), DNH_IC = ['#050208', '#0b0510', '#160a18', '#2a0f1e', '#4e1820', '#8c2f1e', '#d0621f', '#fba63e', '#ffdc8c', '#fff8d8'], DNH_COOL = ['#050208', '#0c0716', '#181030', '#2c2050', '#4a3a74', '#7460a0'].map(PK);
const dnhPx = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

// ---------------------------------------------------------------- her
function dnhPaint() {
  const R = DNH, p = { hx: -1, hy: -50, cx: 0, cy: -69, cl: 0, ff: 5, fb: -4, tip: 10, rx: -24, ry: -72, lx: 14, ly: -49, er: -1, el: 1 }, G = a5eRig(p, { sw: 7.2, sy: -8.6, ua: 14, fa: 14, th: 25, ca: 25, hw: 2.4, nk: -13, hd: -8.4 }), { C, hd } = G, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y });
  // the back of the robe, along the sand behind her
  a5Mass([['p', a5Sp([[-4, -56], [-11, -40], [-20, -20], [-36, -7], [-54, -2, 1], [-44, 2], [-20, 2], [-2, 0], [4, -20]], 6), 6, 0.7]], R.redF, { dir: 2.3, len: 16, wid: 1.8, grain: 0.2, amb: 0.1, folds: [{ p: [[-6, -48], [-14, -22], [-34, -3]], w: 4, d: 0.34 }, { p: [[-4, -40], [-8, -16], [-22, 0]], w: 3.4, d: 0.3 }] });
  a5Recol(R.redF, (x, y) => (y > -11 - 10 * flbNoise(x / 4, 1, 31) + (x + 20) * 0.02 ? R.blk : null));
  // three long pins of iron through a knot of black hair
  for (const [a, l] of [[-164, 20], [-138, 23], [-112, 20]]) { const u = castAt(Q(-4.6, -9.6), a); prPart(); prNoRim(); prLine(u(-9), u(l), R.iron.t[3]); prLine(clbOff(u(-9), 0, 1), clbOff(u(l - 3), 0, 1), R.iron.t[1]); prPart(); prEll(u(l), 1.5, 1.5, R.gold); }
  a5Mass([['c', Q(-6.4, -10.4), Q(-3.6, -11.4), 4.6, 4.2]], R.hair, { dir: 0.5, len: 7, wid: 1.1, grain: 0.4, amb: 0.14 });
  // the one sleeve: wide, straight down to her knee
  a5Mass([['p', a5Sp([[4, -78], [10, -74], [15, -62], [21, -50, 1], [25, -26, 1], [17, -22], [11, -25, 1], [9, -44], [3, -60]], 6), 5, 0.75]], R.red, { dir: 1.45, len: 13, wid: 1.8, grain: 0.18, amb: 0.06, folds: [{ p: [[9, -70], [14, -50], [18, -24]], w: 3, d: 0.34 }, { p: [[7, -62], [11, -44], [13, -26]], w: 2.6, d: 0.3 }, { p: [[17, -56], [21, -42], [23, -28]], w: 2, d: 0.24 }] });
  a5Recol(R.red, (x, y) => (y > -26.5 + 0.2 * (x - 11) ? R.in : null));
  // the front of it, wrapped over and hanging straight
  a5Mass([['p', a5Sp([[-6.6, -62], [6.4, -62], [9.4, -48], [10, -26], [14, -1, 1], [3, 2], [-15, 1, 1], [-12, -26], [-9.6, -48]], 6), 8, 0.85]], R.red, { dir: 1.62, len: 18, wid: 1.9, grain: 0.17, amb: 0.08, folds: [{ p: [[-3, -58], [-7, -32], [-10, 0]], w: 3.6, d: 0.34 }, { p: [[1, -56], [-1, -30], [-3, 1]], w: 3, d: 0.3 }, { p: [[5, -52], [5, -28], [7, 0]], w: 3, d: 0.3 }] });
  a5Recol(R.red, (x, y) => (y > -9 - 17 * Math.pow(flbNoise(x / 3.4 + 3, y / 9, 32), 1.4) ? R.blk : null)); a5Ln([[5, -61], [8, -40], [9, -20], [12, -2]], R.gold.t[2]); a5Ln([[6, -61], [9, -40], [10, -20], [13, -2]], R.red.t[0]);
  // chest: bare shoulder on the side that's gone, collar crossed over
  a5Mass([['p', a5Sp([a5ePt(C(-3, -12)), a5ePt(C(-8.4, -9)), a5ePt(C(-8, -2)), a5ePt(C(-6, 6)), [-6.6, -58], [6.6, -58], a5ePt(C(6, 5)), a5ePt(C(8.2, -2)), a5ePt(C(7.8, -9.6)), a5ePt(C(3, -12.4))], 6), 7, 0.9]], R.red, { dir: 1.2, len: 10, wid: 1.8, grain: 0.14, amb: 0.1, folds: [{ p: [C(7, -8), C(1, 1), C(-5, 7)], w: 3, d: 0.32 }, { p: [C(8, -3), C(4, 4), C(0, 9)], w: 2.4, d: 0.24 }] });
  a5Mass([['p', a5Sp([a5ePt(C(4.4, -12.6)), a5ePt(C(-2.4, -12.6)), a5ePt(C(-9.2, -9.4)), a5ePt(C(-9, -4)), a5ePt(C(-3, -4)), a5ePt(C(2.6, -6))], 5), 4, 0.8]], R.skin, { grain: 0, amb: 0.12 }); a5Ln([C(-9, -3), C(-3, -3.4), C(2.6, -5.4), C(5.4, -12)], R.gold.t[2]); a5Ln([C(-9, -2), C(-3, -2.4), C(3.4, -4.6), C(6.4, -11.6)], R.red.t[0]);
  // a wide black belt with a gold cord
  a5Mass([['p', [[-7.4, -63.6], [7, -64.4], [7.6, -56], [-7.8, -55]], 3, 0.8]], R.blk, { dir: 0.05, len: 9, grain: 0.2, amb: 0.2 }); a5Ln([[-7.4, -59.6], [7.4, -60.2]], R.gold.t[3], false); a5Ln([[3, -60], [4, -52], [3, -44]], R.gold.t[2], false); a5Ln([[4, -60], [6, -53], [6, -47]], R.gold.t[2], false);
  // her neck, her face, and the hair cut straight across
  a5Mass([['c', C(0.8, -11), Q(-1, 4), 2.6, 2.5]], R.skin, { grain: 0, amb: 0.02 }); a5Mass([['c', Q(-3, -2.8), Q(0, -4.4), 7, 6.8]], R.hair, { dir: 2.6, len: 9, wid: 1.05, grain: 0.32, amb: 0.12 });
  a5eFace(hd, a5Pal({ a: '#6c4048', s: '#a87468', S: '#dcb094', T: '#f8dcbc', b: '#1c1018', k: '#0c060c', i: '#ff9c3c', w: '#ffe8b0', q: '#c08470' }), 'calm', 0);
  a5Mass([['p', [Q(-7.6, -0.6), Q(-7.6, -8), Q(-2, -11), Q(4.6, -9.8), Q(8, -5.6), Q(8, -3), Q(2, -3.4), Q(-2.6, -2.4)], 3, 0.7]], R.hair, { dir: 1.5, len: 9, wid: 1.05, grain: 0.36, amb: 0.16 }); a5Mass([['p', [Q(-7.8, -4), Q(-3.6, -4), Q(-3.4, 7), Q(-7, 9)], 2.2, 0.7]], R.hair, { dir: 1.55, len: 12, wid: 1.05, grain: 0.34, amb: 0.14 });
  // the shoulder the other one was on. It's black where it ends, and the black runs up it in cracks
  a5Mass([['c', C(-6.8, -7.8), C(-9.6, -5.4), 4.4, 3.6]], R.skin, { grain: 0, amb: 0.14 }); for (const L of [[[-12, -2], [-9, -5], [-8.4, -8], [-5, -9.4], [-4, -12]], [[-12, -5], [-10, -8], [-7, -11]], [[-11, -2], [-7.4, -3.4], [-5.4, -6.4], [-1.4, -7]]]) for (let i = 1; i < L.length; i++) prLine(C(...L[i - 1]), C(...L[i]), R.blk.t[1], true); prPart(); prCap(C(-10.4, -4.4), C(-12.4, -3), 3.4, 4, R.blk);
}
const dnhFig = () => a6Fig([-64, -118, 40, 8], dnhPaint, { act: 2, lit: { sun: '#ffc890', cool: '#8c6cc0', dim: 0.1, wash: 0.34 } });

// ---------------------------------------------------------------- the arm
// one solid thing made of capsules in three dimensions, run together: how near it is at each pixel, which way it faces and which way it runs
function dnhField(L, K = 0.3) {
  const N = W * H, E = new Float64Array(N), Z = new Float32Array(N).fill(-1e9), near = new Float32Array(N).fill(-1e9), dx = new Float32Array(N), dy = new Float32Array(N), rr = new Float32Array(N), id = new Int16Array(N).fill(-1);
  L.forEach((c, n) => {
    const [ax, ay, az] = c.a, [bx, by, bz] = c.b, ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey || 1e-6, D = Math.sqrt(L2), m = Math.max(c.r0, c.r1);
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - m)); y <= Math.min(H - 1, Math.max(ay, by) + m); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - m)); x <= Math.min(W - 1, Math.max(ax, bx) + m); x++) {
      const X = x + 0.5 - ax, Y = y + 0.5 - ay, t = clamp((X * ex + Y * ey) / L2, 0, 1), r = lerp(c.r0, c.r1, t), u = X - ex * t, v = Y - ey * t, d = r * r - u * u - v * v; if (d <= 0) continue; const i = y * W + x, z = lerp(az, bz, t) + Math.sqrt(d); E[i] += Math.exp(K * z); if (z > near[i]) { near[i] = z; dx[i] = ex / D; dy[i] = ey / D; rr[i] = r; id[i] = n; }
    }
  });
  for (let i = 0; i < N; i++) if (id[i] >= 0) Z[i] = Math.log(E[i]) / K;
  const nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), ao = new Float32Array(N), T = 7, at = (i, h) => { const z = Z[i]; return z < -1e8 || z < h - T ? h - 3.2 : z > h + T ? h : z; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (id[i] < 0) continue; const h = Z[i], l = x ? at(i - 1, h) : h, r = x < W - 1 ? at(i + 1, h) : h, u = y ? at(i - W, h) : h, d = y < H - 1 ? at(i + W, h) : h, a = (l - r) / 2, b = (u - d) / 2, m = 1 / Math.sqrt(a * a + b * b + 1); nx[i] = a * m; ny[i] = b * m; nz[i] = m; let o = 0; for (let k = 1; k <= 9; k++) for (const [e, f] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const X = x + e, Y = y + f; if (X >= 0 && Y >= 0 && X < W && Y < H && Z[Y * W + X] > h + T) o = Math.max(o, 1 - (k - 1) / 9); } ao[i] = o; }
  return { Z, nx, ny, nz, dx, dy, rr, id, ao };
}
const dnhChain = (P, tag) => P.slice(1).map((q, i) => ({ a: P[i], b: q, r0: P[i][3], r1: q[3], tag }));
// one spike the way a magnet pulls it up: wide at the foot, drawn in quickly, long and thin at the top. One side of it has the sun on it
function dnhSpike(g, x, y, ux, uy, len, wd, lit, v0, h) {
  const sg = (-uy * (SUN[0] - x) + ux * (SUN[1] - y)) > 0 ? 1 : -1;
  for (let k = 0; k < len; k += 0.6) { const u = k / len, w = wd * Math.pow(1 - u, 1.5); for (let j = -w; j <= w; j += 0.6) { const e = w < 0.7 ? lit * 0.6 : j * sg / w, v = v0 + (e > 0.25 ? 1 + 5.6 * lit * (0.35 + 0.65 * u) : 0) + (h - 0.5) * 0.8; dnhPx(g, x + ux * k - uy * j, y + uy * k + ux * j, DNH_IC[clamp(Math.floor(v), 0, 9)]); } }
}
A6.duneshand = { act: 2, tier: 'elite', name: "The Dune's Hand", fig: dnhFig, finish: { bloom: 0.8, vig: 0.4, th: 200 }, draw(S) {
  const g = S.g, X = 304, Y = 206, AX = 116, AY = 209, sm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  a6Beach(g, { light: 1.3, gate: 0 }); a6Glow(g, 300, 74, 70, '#ffb870', 0.5);
  // the gate, a long way off, to say how big this is
  { const c = (x, y, w, h) => { dnhPx(g, x, y, '#34244a', w, h); dnhPx(g, x + w - 1, y, '#ffe4b0', 1, h); }; c(279, 50, 3, 25); c(294, 49, 3, 22); c(274, 47, 27, 3); c(280, 54, 16, 2); dnhPx(g, 274, 46, '#ffe4b0', 27, 1); }
  // the light comes in low under it, and there isn't much of it left: bands of shadow from every finger, and one strip that he's standing in
  { const I = g.getImageData(0, 0, W, H), D = I.data, sh = [[0.05, 0.12, 14], [0.2, 0.31, 46], [0.33, 0.475, 104], [0.572, 0.84, 170]]; for (let y = 98; y < H; y++) for (let x = 0; x < W; x++) { const m = (y - 94 + 5 * (flbNoise(x / 26, y / 5, 71) - 0.5)) / Math.max(4, 336 - x); let k = 0, dk = 0; for (const [a, b, e] of sh) { const c = lerp(a, b, 0.5), w = (b - a) / 2 * Math.pow(clamp((e - x) / 62, 0, 1), 0.7); k = Math.max(k, sm(w + 0.006, w - 0.006, Math.abs(m - c)) * (x < e ? 1 : 0)); }
    const i = (y * W + x) * 4, near = sm(240, 100, x); if (k > bayer(x, y)) for (const [z, c] of [[0, 14], [1, 7], [2, 34]]) D[i + z] = lerp(D[i + z], c, 0.66); else if (x < 260 && m > 0.44 && m < 0.6) { const q = near * (0.42 + 0.2 * (flbNoise(x / 14, y / 1.6, 73) > 0.56 ? 1.6 : 0)); D[i] = Math.min(255, D[i] + 190 * q); D[i + 1] = Math.min(255, D[i + 1] + 104 * q); D[i + 2] = Math.min(255, D[i + 2] + 22 * q); } } g.putImageData(I, 0, 0); }
  // all the iron in the beach has turned to face it, and it's coming
  { const PO = [[156, 205, 1.3], [86, 206, 1.2], [34, 184, 1], [372, 214, -2.2]]; for (let n = 0; n < 1500; n++) { const h = k => hash2(n, k, 72), y = 112 + 113 * Math.pow(h(1), 0.8), x = 400 * h(2); let u = 0, v = 0, near = 1e9; for (const [a, b, s] of PO) { const dx = x - a, dy = (y - b) * 2.6, d = dx * dx + dy * dy + 30; u += s * dx / d; v += s * dy / d; near = Math.min(near, d); } const D = Math.hypot(u, v) || 1, sc = (y - 90) / 120, l = (3 + 7 * h(3)) * sc, k = 26 / Math.sqrt(near); if (h(4) > 0.16 + 0.9 * k || (Math.abs(x - AX - 4) < 26 && Math.abs(y - AY) < 11 && h(8) > 0.25)) continue; for (let j = 0; j < l; j++) dnhPx(g, x + u / D * j, y + v / D * j / 2.6, j > l - 1.6 && h(5) > 0.5 ? '#c8622c' : h(6) > 0.5 ? '#0a0610' : '#1c0f22', h(7) > 0.7 && j < l * 0.6 ? 2 : 1); } }
  const hand = [
    ...dnhChain([[315, 131, 34, 4.6], [334, 145, 30, 7.4], [362, 142, 22, 12], [385, 116, 4, 20], [388, 74, -14, 29], [358, 36, -22, 36], [312, 12, -16, 37], [250, 12, -4, 37]], 'arm'),
    ...dnhChain([[250, 12, -4, 37], [214, 34, 6, 37], [186, 42, 10, 31]], 'palm'),
    ...dnhChain([[176, 10, -20, 20], [104, -12, -16, 17], [44, 14, -10, 14], [14, 70, -6, 8], [8, 100, -6, 0.8]], 'f4'),
    ...dnhChain([[168, 34, 2, 21], [100, 30, 8, 18], [50, 66, 14, 15], [34, 122, 18, 9], [38, 162, 18, 0.8]], 'f3'),
    ...dnhChain([[182, 62, 28, 21], [130, 74, 38, 18], [92, 108, 44, 15], [80, 152, 46, 9], [90, 190, 46, 0.8]], 'f2'),
    ...dnhChain([[236, 46, 26, 30], [240, 92, 40, 21], [214, 134, 46, 17], [178, 162, 48, 9], [146, 182, 48, 0.8]], 'th'),
  ];
  const F = dnhField(hand);
  // how much sun there is on it here, how much sky, and the grain of it
  const lit = (i, x, y) => { const lx = SUN[0] - 24 - x, ly = SUN[1] + 4 - y, D = Math.hypot(lx, ly) || 1, q = Math.hypot(F.nx[i], F.ny[i]) || 1e-6, d = (F.nx[i] * lx + F.ny[i] * ly) / D / q, e = Math.sqrt(1 - F.nz[i] * F.nz[i]); return sm(-0.05, 0.9, d) * Math.pow(e, 1.7) * (1 - 0.75 * F.ao[i]) * (0.7 + 0.3 * Math.exp(-D / 160)); }, sky = i => Math.max(0, -F.nx[i] * 0.6 - F.ny[i] * 0.75) * (1 - F.ao[i]);
  const grain = (i, x, y) => { const U = x * F.dx[i] + y * F.dy[i], V = y * F.dx[i] - x * F.dy[i] + 3 * flbNoise(U / 22, F.id[i], 51), ln = Math.floor(V / 1.25), l = 6 + 16 * hash2(ln, 2, 52); return hash2(ln, Math.floor((U + 40 * hash2(ln, 1, 52)) / l), 53) - 0.5; };
  const im = a6Img((x, y) => { const i = y * W + x; if (F.id[i] < 0) return 0; const r = lit(i, x, y), s = grain(i, x, y), c = sky(i); if (r < 0.14 && c > 0.12) return a6Pick(DNH_COOL, 0.8 + 3.8 * c + 2.2 * s - F.ao[i] * 1.6, x, y); return a6Pick(DNH_IR, 1.0 + 7.4 * r + s * (1.5 + 2.4 * r) - 1.4 * F.ao[i], x, y); });
  const f = dnhFig(); a6Shadow(g, f, X, Y, { len: 1.3, a: 0.5, col: '#1c0c24' }); a6Mirror(g, f, X, Y, { a: 0.3, len: 0.4 }); a6Put(g, f, X, Y);
  // the long ones, at the joints
  const C0 = [128, 150]; for (const [x, y, R, n, sd, a1] of [[104, -8, 16, 9, 1], [44, 12, 14, 9, 2], [16, 60, 9, 6, 3], [100, 24, 16, 9, 4], [48, 62, 14, 10, 5], [33, 112, 9, 6, 6], [130, 62, 16, 7, 13], [92, 104, 14, 9, 14], [78, 146, 9, 5, 15], [242, 90, 20, 7, 7, 0.2], [218, 136, 16, 8, 8, 0.75], [180, 10, 18, 8, 10], [390, 90, 26, 8, 11, 0.1], [368, 142, 12, 7, 12, 1.1]]) for (let k = 0; k < n; k++) { const h = z => hash2(k, z, sd + 60), a0 = a1 != null ? a1 : Math.atan2(y - C0[1], x - C0[0]), a = a0 + (k / (n - 1) - 0.5) * 2 + (h(1) - 0.5) * 0.5, r = R * 0.6; dnhSpike(g, x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a), Math.sin(a), R * 0.5 + 7 + 25 * Math.pow(h(2), 1.7), 2 + 2.6 * h(3), a1 != null ? 0.55 : 0.22 * h(4), 0.9, h(5)); }
  g.drawImage(im, 0, 0);
  const L = []; for (let n = 0; n < 11000; n++) { const x = Math.floor(W * hash2(n, 1, 41)), y = Math.floor(H * hash2(n, 2, 41)), i = y * W + x; if (F.id[i] < 0) continue; const e = Math.sqrt(1 - F.nz[i] * F.nz[i]); if (hash2(n, 6, 41) > 0.08 + 1.0 * e * e) continue; L.push([F.Z[i] + 3 * hash2(n, 3, 41), n, x, y, i, e]); } L.sort((a, b) => a[0] - b[0]);
  for (const [, n, x, y, i, e] of L) { const h = k => hash2(n, k, 42), cl = flbNoise(x / 9, y / 9, 43), R = F.rr[i], k = clamp((R - 3) / 9, 0, 1); let ux = F.dx[i] * lerp(2.4, 0.9, k) + F.nx[i] * 1.3 * k + (h(1) - 0.5) * 0.5 * k, uy = F.dy[i] * lerp(2.4, 0.9, k) + F.ny[i] * 1.3 * k + (h(2) - 0.5) * 0.5 * k; const D = Math.hypot(ux, uy) || 1, len = (3 + 11 * Math.pow(h(3), 2.6)) * (0.4 + 1.1 * e) * (0.35 + 1.5 * cl) * (0.45 + 0.55 * k); dnhSpike(g, x, y, ux / D, uy / D, len, len > 9 ? 2 : 1.1, lit(i, x, y), 0.8 + 1.5 * sky(i), h(4)); }
  // under the elbow the sand's standing up to meet it, and what lets go flies across
  { const P = []; for (let q = 0; q < 40; q++) { const h = k => hash2(q, k, 74), x = 354 + 50 * Math.pow(h(1), 0.8), y = 190 + 32 * h(2), near = Math.exp(-Math.pow((x - 380) / 16, 2)); P.push([x, y, (372 - x) * 0.012 + (h(3) - 0.5) * 0.3, 5 + (8 + 16 * near) * h(4) + 7 * near, 1.8 + 2.6 * h(5) * (0.5 + near), 0.12 + 0.5 * h(6), h(7)]); } P.sort((a, b) => a[1] - b[1]); for (const [x, y, a, l, w, lt, c] of P) { const m = Math.hypot(a, 1); dnhSpike(g, x, y, a / m, -1 / m, l, w, lt, 0.7, c); }
    a6Bits(g, 150, (i, h) => { const u = Math.pow(h(1), 0.8), x = 384 + (h(2) - 0.5) * (44 - 26 * Math.sin(Math.PI * u)), y = lerp(200, 134, u); return { x, y, c: h(3) > 0.72 ? '#e8883c' : '#0c0610', w: 1, h: 1 + 3 * h(4) }; }, 75); }
  // and it runs off the fingers
  for (const [x, y, y1, n, sp, sd] of [[60, 74, 178, 34, 26, 1], [112, 86, 176, 30, 30, 2], [24, 80, 160, 18, 14, 3], [228, 128, 196, 22, 16, 4]]) for (let q = 0; q < n; q++) { const h = k => hash2(q, k, sd + 90), x0 = x + (h(1) - 0.5) * sp, a = y + 8 * h(2) + (y1 - y) * Math.pow(h(3), 1.3), l = 3 + 12 * h(4) * h(4); for (let j = 0; j < l; j++) if (a + j < y1) dnhPx(g, x0, a + j, j > l - 2 && h(5) > 0.4 ? '#d8702c' : '#120a16'); }
  a6Put(g, a6Rim(a6Hero(), '#ffb060', 0.9, -0.4, { w: 2, dim: 0.35 }), AX, AY, { right: true });
} };
}
