'use strict';
// THE TIGER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What everything it does looks like, its camera and its sounds. Names of its own start with tgr.
const TGR_FX = ['#1c0a0c', '#74280e', '#e0781c', '#ffc45c', '#fff4d0'], tgrV = () => View.vis && View.vis.find(v => v && v.u && tgrIs(v.u));

// ================================================================ THE TALL GRASS
// All round them, up to your chest, and the color it is. Every clump of it's painted once in thirteen ways of lying, and the wind (the hill's own: DUNE.wave) says which. Whoever goes through it pushes it aside, and it comes back up behind them
//   three sizes, three lights (in the shade, as it is, with the wind lying on it), five of each
const TGG = { SZ: [{ W: 46, H: 34, L: [15, 26], n: 8, w: 6 }, { W: 66, H: 52, L: [26, 43], n: 9, w: 7 }, { W: 100, H: 80, L: [44, 68], n: 10, w: 8 }], LN: 13, VA: 5, A: null, F: null, C: [], P: [], t: 0 };
const TGG_T = [['#0e1220', '#2a1b20', '#5a321c', '#90561f', '#c08438'], ['#141424', '#40241e', '#84481a', '#c27628', '#eeac4c'], ['#1c1824', '#5e361e', '#ac681f', '#e49c38', '#ffd886'], ['#04050c', '#0a0a14', '#12101a', '#201a20', '#40302a']].map(L => L.map(PK)), TGG_K = ['#07060c', '#0e0a10', '#1a1014', '#2e1c18'].map(PK);
function tggNeed() {
  if (TGG.A) return TGG.A; const A = []; TGG.SZ.forEach((Z, z) => {
    const w = Z.W * TGG.LN, h = Z.H * TGG.VA * 4, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), D = g.createImageData(w, h), U = new Uint32Array(D.data.buffer);
    for (let v = 0; v < TGG.VA; v++) for (let to = 0; to < 4; to++) for (let l = 0; l < TGG.LN; l++) {
      const X0 = l * Z.W, Y0 = (v * 4 + to) * Z.H, T = TGG_T[to], put = (x, y, q) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= Z.W || y >= Z.H) return; U[(Y0 + y) * w + X0 + x] = q; };
      for (let b = 0; b < Z.n; b++) {
        const r = k => hash2(b + v * 17, k, 4101 + z * 7), dark = r(1) < 0.2, L = lerp(Z.L[0], Z.L[1], Math.pow(r(2), 0.8)), own = (r(3) - 0.5) * 0.5, ln = (l - 6) / 6 * (1.12 + 0.3 * r(4)), th = r(5) > 0.45 && z ? 1 : 0, li = (r(6) - 0.5) * 1.1, ear = r(7) < 0.34 && !dark; let x = Z.W / 2 + (r(8) - 0.5) * 2 * Z.w, y = Z.H - 2;
        for (let j = 0; j < L; j++) {
          const u = j / L, a = own * (0.4 + u) + ln * Math.pow(u, 1.15); x += Math.sin(a); y -= Math.cos(a); const f = dark ? clamp(Math.floor(u * 3.2 + bayer(j, b) * 0.8), 0, 3) : clamp(Math.floor(0.1 + u * 4.3 + li + 0.35 * Math.abs(ln) * Math.sin(Math.PI * u) + (bayer(x | 0, y | 0) - 0.5) * 0.9), 0, 4), Q = dark ? TGG_K : T; put(x, y, Q[f]); if (th && u < 0.72) put(x + 1, y, Q[Math.min(Q.length - 1, f + 1)]);
          if (ear && u > 0.76) { const s = j % 2 ? 1 : -1; put(x + s, y, T[Math.min(4, f)]); if (j % 3 === 0 && z) put(x + s * 2, y - 1, T[3]); }
        } } }
    g.putImageData(D, 0, 0); A.push({ c, W: Z.W, H: Z.H });
  }); return (TGG.A = A);
}
// where it stands. [x0, x1, rows (their floor lines), size, how far apart, how thin at the start of it and at the end]
const TGG_ST = [
  [-14, 384, [221, 227], 1, 7, 0, 0], [-14, 372, [236], 0, 8, 0, 10],          // along the top, behind them
  [356, 662, [230, 240, 251], 2, 9, 62, 0], [366, 662, [261, 270, 279, 285], 2, 9, 70, 0], [356, 662, [294, 300, 307], 1, 8, 84, 0], [420, 662, [317, 328, 340], 1, 9, 120, 0], [410, 662, [352, 364], 2, 11, 130, 0],          // where it is
  [-16, 122, [243, 252, 262, 272, 281], 2, 9, 0, 66], [-16, 130, [294, 302, 311], 1, 8, 0, 70], [-16, 110, [322, 336], 1, 9, 0, 70], [-16, 92, [352, 366], 2, 11, 0, 70],          // and on the left
  [-14, 640, [243, 248], 0, 13, 0, 0], [130, 380, [256, 272], 0, 44, 0, 0], [140, 360, [300, 318, 338], 0, 60, 0, 0],          // and what's come up by itself in between
];
function tggLay() {
  const C = []; TGG_ST.forEach(([x0, x1, Y, z, st, a, b], s) => Y.forEach((y, j) => { for (let x = x0, i = 0; x < x1; i++) { const r = k => hash2(i + j * 131, k, 4177 + s * 29), X = x + (r(1) - 0.5) * st, e = Math.min(a ? (X - x0) / a : 1, b ? (x1 - X) / b : 1); if (e >= 1 || r(2) < 0.12 + 0.88 * e) C.push({ x: X, y: y + (r(3) - 0.5) * (5 + 9 * (1 - e)), z: Math.max(0, e < 0.3 ? 0 : e < 0.62 && z ? z - 1 : z), va: Math.floor(r(4) * TGG.VA), ph: r(5) * 6.28, k: 0.8 + 0.5 * r(6), l: 0, v: 0, h: 1, g: y }); x += st * (0.75 + 0.5 * r(7)); } })); C.sort((p, q) => p.y - q.y); return C;
}
// one step of all of it
const tgrWind = { k: 1 };          // (how much wind there is: it drops for the big one)
function tggStep(t) {
  if (TGG.t === t) return; const dt = clamp(t - TGG.t, 0, 0.05); TGG.t = t; if (dt <= 0) return; const F = View.F, V = [], K = tgrWind.k;
  for (const v of View.vis || []) { if (!v || !v.u || v.alpha <= 0.02 || (v.u.side === 'hero' && v.x < 340 && v.x > 122)) continue; const big = tgrIs(v.u), up = -(v.lift || 0), sx = v.tgX == null ? v.x : v.tgX, vx = dt > 0 ? clamp((v.x - sx) / dt, -900, 900) : 0; v.tgX = v.x; if (up > 40) continue; const f = v.p && v.p.fl > 0.5 ? -1 : 1; V.push({ x: big ? v.x - 24 * f : v.x, y: v.y, r: big ? 74 : 24, big, vx, up: 1 - up / 40, out: big && v.u.tgPos === 'open' }); }
  TGG.P = TGG.P.filter(p => t < p.t1 && p.F === F);
  for (const c of TGG.C) {
    const w = DUNE.wave(c.x, c.y, t), g = Math.max(0, w); let T = (-0.5 - 3.5 * g - 0.4 * Math.sin(t * 4.1 + c.ph) * (0.25 + g)) * (0.25 + 0.75 * K), h = 1; c.w = w;
    for (const e of V) { const dx = c.x - e.x, dy = c.y - e.y; if (dy < -9 || dy > 26 || dx > e.r || dx < -e.r) continue; const n = (1 - Math.abs(dx) / e.r) * (dy < 0 ? 0.5 : 1 - dy / 40) * e.up; if (e.big) { T += clamp(e.vx / 60, -7, 7) * Math.min(1, n * 1.6) + (dx > 0 ? 1 : -1) * 0.9 * n; if (e.out) h = Math.min(h, 1 - 0.72 * Math.min(1, n * 2)); } else { T += (dx > 0 ? 1 : -1) * 6.5 * n + clamp(e.vx / 90, -4, 4) * n; if (dy > 0) h = Math.min(h, 1 - 0.62 * Math.min(1, n * 1.5)); } }
    if (TGG.sink) h = Math.min(h, TGG.sink(c)); for (const p of TGG.P) { if (t < p.t0) continue; const dx = c.x - p.x, dy = (c.y - p.y) * 1.6, d = Math.hypot(dx, dy); if (d > p.r) continue; const n = Math.pow(1 - d / p.r, 0.7) * (p.in ? clamp((t - p.t0) / p.in, 0, 1) : 1) * clamp((p.t1 - t) / (p.out || 0.3), 0, 1); T += (p.k == null ? (dx > 0 ? 1 : -1) * (p.f || 6) : p.k + (p.sh ? p.sh * Math.sin(t * 34 + c.ph) : 0)) * n; if (p.h != null) h = Math.min(h, lerp(1, p.h, Math.min(1, n * 1.4))); }
    c.v += ((T - c.l) * 90 * c.k - c.v * 10) * dt; c.l += c.v * dt; c.h += (h - c.h) * Math.min(1, dt * 14);
  } }
// from one floor line to another
function tggDraw(q, y0, y1, t) {
  tggStep(t); const A = TGG.A; if (!A) return; for (const c of TGG.C) {
    if (c.g < y0 || c.g >= y1 || c.h < 0.12) continue; const Z = A[c.z], l = clamp(Math.round(c.l), -6, 6), sn = Math.exp(-Math.pow((c.x - 566) / 170, 2)) * clamp((330 - c.y) / 90, 0, 1), to = clamp(Math.round(0.72 + c.w * 0.85 + sn * 0.45 + (c.va % 2) * 0.3), 0, 2), h = Math.max(4, Math.round(Z.H * c.h)); q.drawImage(Z.c, (l + 6) * Z.W, (c.va * 4 + (c.dk ? 3 : to)) * Z.H, Z.W, Z.H, Math.round(c.x - Z.W / 2), Math.round(c.y) - h + 2, Z.W, h);
  } }
// push it: x, y where, r how far, k which way and how hard (or away from there, f), h how flat, sh shaking
const tgrPush = (x, y, r, t0, life, o = {}) => TGG.P.push(Object.assign({ F: View.F, x, y, r, t0, t1: t0 + life }, o));
if (typeof View !== 'undefined') {
  const r0 = View.reset; View.reset = function () {
    const r = r0.apply(this, arguments), F = this.F; tgrWind.k = 1; TGG.sink = null; if (!F || !F.units || !F.units.some(tgrIs) || typeof DUNE === 'undefined') return r; tggNeed(); tghNeed(); TGG.F = F; TGG.C = tggLay(); TGG.P = []; TGG.t = F.t || 0; for (const c of TGG.C) { c.w = DUNE.wave(c.x, c.y, TGG.t); c.l = -0.5 - 3.5 * Math.max(0, c.w); }
    // (which of it's behind whom)
    this.props = (this.props || []).filter(o => o.F === F); for (const [a, b, y] of [[0, 233, 229], [233, 256, 238], [256, 290, 286], [290, 314, 300], [314, 345, 326], [345, 400, 5e5]]) this.props.push({ F, t0: -1e9, t1: 1e9, y: () => y, draw: (q, t) => tggDraw(q, a, b, t) }); this.props.push({ F, t0: -1e9, t1: 1e9, y: () => { const v = tgrV(); return v ? v.y + 39 : 4e5; }, draw: tgrSeen }); return r;
  };
}

// ================================================================ THE HILLSIDE
// A tiger as big as the hill, made of its grass. It's painted once, ahead of time: first the light on it, the white of its fur, its stripes and which way its coat lies, and then every blade of grass takes its color from that. After that its back, its head, its eyes and its stripes only have to be moved
//   body and head: { c, x, y } a canvas, and where its corner is from between its eyes. eye: the same, shut to open. band: single stripes, standing up. hole: the grass where something's come out of it
const TGH = { K: 1.6 }, tghF = (u, v) => ({ x: 146 + (u < 0 ? u * 0.9 : u) * 0.975 - v * 0.2, y: 70 + (u < 0 ? u * 0.9 : u) * 0.2 + v * 0.98 });
const tghCv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }, tghRnd = s => () => { s = (s + 0x6D2B79F5) | 0; let z = Math.imul(s ^ (s >>> 15), 1 | s); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
const TGH_C = [['#0a1c30', '#183c4a', '#305e58'], ['#17384a', '#35624f', '#6c8c4e'], ['#2c5648', '#6c8a46', '#c0b85a'], ['#4a7042', '#a8aa4c', '#fbe690'], ['#8c9444', '#f4d670', '#fffce0'], ['#02050f', '#050c1a', '#0c1a2c'], ['#040a18', '#0a1828', '#1c3a48'], ['#35586a', '#749492', '#b4c8ac'], ['#6c8878', '#ccd0a0', '#fffde4']].map(L => L.map(PK));
// one part of it. x0, y0, w, h: how much of the drawing (its corner's x0, y0), G: its muscles, mark(g, F, st, fs, blob): what's painted on it, dir(x, y): which way its coat lies there, n: how many blades
function tghPart(x0, y0, w, h, G, marks, dir, n, seed, o = {}) {
  const K = TGH.K, W = Math.round(w * K), H = Math.round(h * K), GR = Array.from({ length: 24 }, (_, i) => packRGB(i * 10 + 5, 0, 0)); prBegin(x0, y0, x0 + w, y0 + h); a6Sculpt(G, GR, null, { amb: 0.42 });
  const L = new Float32Array(W * H).fill(-1), M = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = PR.col[Math.min(PR.h - 1, (y / K) | 0) * PR.SW + Math.min(PR.w - 1, (x / K) | 0)]; if (c) L[y * W + x] = ((c & 255) - 5) / 230; }
  marks.forEach((f, i) => { const c = tghCv(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.scale(K, K); g.translate(-x0, -y0); g.fillStyle = '#fff'; f(g); const D = g.getImageData(0, 0, W, H).data; for (let j = 0; j < M.length; j++) if (D[j * 4 + 3] > 127 && L[j] >= 0) M[j] = i + 1; });          // (1 white, 2 black, 3 its nose, 4 its eyes)
  const c = tghCv(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), U = new Uint32Array(I.data.buffer), r = tghRnd(seed), T = TGH_C, U0 = [PK('#040814'), PK('#0a1626')], UW = ['#2c4c60', '#5c7c84', '#a0b49c'].map(PK), UG = ['#0a1c30', '#17384a', '#2c5648', '#4a7042'].map(PK);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (L[i] < 0) continue; const q = flbNoise(x / 3.2, y / 8, 7101) - 0.5, b = bayer(x, y) - 0.5, v = clamp((L[i] - 0.2) * 1.5 + q * 0.5, 0, 0.99); U[i] = M[i] >= 2 ? U0[q > 0.12 ? 1 : 0] : M[i] === 1 ? UW[clamp(Math.floor(v * 3 + b), 0, 2)] : UG[clamp(Math.floor(v * 3.4 + b), 0, 3)]; }
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && L[(y | 0) * W + (x | 0)] >= 0, rim = (x, y) => { for (let j = 3; j <= 14; j += 1.6) if (!on(x + j * 0.5, y - j)) return 1 - j / 17; return 0; };
  for (let k = 0; k < n; k++) {
    // from the top down
    const Y = (k + r() * 40) / n * H, X = r() * W, i = (Y | 0) * W + (X | 0), l0 = L[i]; if (!(l0 >= 0)) { r(); continue; } const m = M[i], x = X / K + x0, y = Y / K + y0; if (m > 2) continue; if (o.end && y > o.end - 10 * r()) continue; let [dx, dy, len] = dir(x, y, r); const q = Math.hypot(dx, dy) || 1; dx /= q; dy /= q;
    const e = rim(X, Y), l = l0 + 0.26 * (r() - 0.5) + 0.16 * Math.sin(x * 0.05 - y * 0.09 + 3 * flbNoise(x / 30, y / 20, 7123)), C = m === 2 ? T[r() > 0.8 ? 6 : 5] : m === 1 ? T[l > 0.52 || e > 0.4 ? 8 : 7] : e > 0.45 && r() > 0.2 ? T[4] : T[clamp(Math.floor((l - 0.24) * 6.6), 0, 3)];
    for (let j = 0; j < len; j++) { const u = j / len, a = Math.round(X + dx * j), b = Math.round(Y + dy * j + 0.02 * j * j * (1 - Math.abs(dy))); if (a < 0 || b < 0 || a >= W || b >= H) break; const p = b * W + a, z = M[p]; if (L[p] >= 0 && (m === 2 ? u > 0.3 && z !== 2 : z > 1 && u > 0.25)) break; U[p] = C[u < 0.4 ? 0 : u < 0.76 ? 1 : 2]; }
  }
  g.putImageData(I, 0, 0); return { c, x: (x0 - 146) * K, y: (y0 - 70) * K, L, M, W, H };
}
function tghNeed() {
  if (TGH.head) return TGH; const K = TGH.K, F = tghF, cap = (a, b, c, d, r, q, z = 0) => { const A = F(a, b), B = F(c, d); return [A.x, A.y, B.x, B.y, r, q, z]; };
  const st = (g, P, w) => { const S = a5Sp(P, 14, true), n = S.length - 1; for (let i = 0; i <= n; i++) { const z = i / n, r = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(z, 0.001, 0.999), 0.7)), 0.8); g.beginPath(); g.arc(S[i].x, S[i].y, Math.max(0.4, r), 0, TAU); g.fill(); } }, fs = (g, P, w) => { for (const s of [-1, 1]) st(g, P.map(([u, v]) => F(u * s, v)), w * (0.85 + 0.3 * hash2(P[0][1], s, 5))); }, blob = (g, u, v, ru, rv, a = 0) => { const p = F(u, v); g.beginPath(); g.ellipse(p.x, p.y, ru, rv, (a + 11) * D2R, 0, TAU); g.fill(); }, bl = (g, L) => { for (const [P, w] of L) st(g, P.map(([x, y]) => ({ x, y })), w); }, path = (g, q) => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.fill(); };
  // its back, and the shoulder
  TGH.body = tghPart(150, -8, 340, 172, [
    { m: [[258, 84, 262, 150, 56, 76, 0], [300, 104, 350, 130, 58, 90, 0], [390, 96, 430, 130, 62, 90, 0], [450, 100, 500, 130, 62, 90, 0], [226, 88, 236, 150, 44, 64, 0]], z: -30, k: 12 }, { m: [[196, 76, 222, 90, 46, 52, 0], [186, 104, 206, 128, 44, 48, 0]], z: -18, k: 12 }],
  [() => {}, g => bl(g, [[[[214, 40], [212, 66], [222, 100]], 5], [[[230, 32], [232, 60], [244, 96], [238, 128]], 6.4], [[[252, 22], [250, 56], [262, 92], [256, 126]], 6], [[[272, 24], [276, 60], [274, 104], [284, 140]], 7.4], [[[292, 34], [300, 66], [296, 96]], 5], [[[310, 42], [318, 76], [312, 118], [320, 150]], 7], [[[330, 46], [340, 72], [336, 100]], 5], [[[348, 42], [360, 78], [354, 120], [364, 152]], 7.6], [[[370, 36], [380, 66], [376, 98]], 5.4], [[[390, 32], [402, 70], [396, 118]], 7.4], [[[412, 34], [420, 64], [416, 92]], 5], [[[430, 34], [444, 74], [438, 122]], 7.6], [[[452, 36], [462, 66], [458, 98]], 5.4], [[[472, 38], [484, 78], [478, 126]], 7], [[[200, 138], [214, 150], [234, 152]], 5], [[[208, 122], [224, 130], [246, 126]], 4]])],
  (x, y, r) => [0.55 + 0.4 * (r() - 0.5), -0.85, (8 + 6 * r()) * 1.35], 34000, 7111, { end: 162 });
  // its head
  TGH.head = tghPart(62, -14, 176, 168, [
    { m: [cap(-46, -34, -56, -46, 17, 13), cap(46, -34, 56, -46, 17, 13)], z: -8, k: 5 },
    { m: [cap(-18, -14, 18, -14, 38, 38), cap(-20, 16, 20, 16, 36, 36), cap(-40, 26, -46, 44, 20, 16), cap(40, 26, 46, 44, 20, 16), cap(-14, 44, 14, 44, 28, 28), cap(0, 60, 0, 68, 15, 12)], z: 0, k: 10 },
    { m: [cap(0, -8, 0, 34, 10, 11, 26), cap(-13, 50, -9, 54, 14, 13, 17), cap(13, 50, 9, 54, 14, 13, 17), cap(-34, -14, -11, 0, 9, 8, 26), cap(34, -14, 11, 0, 9, 8, 26)], z: 0, k: 10 }],
  [g => { for (const s of [-1, 1]) { blob(g, 27 * s, -13, 14, 5.6, -26 * s); blob(g, 45 * s, 26, 14, 21, -16 * s); blob(g, 14 * s, 52, 16, 13); blob(g, 27 * s, 11, 13, 4.6, -14 * s); blob(g, 51 * s, -39, 8, 8); } blob(g, 0, 68, 20, 12); }, g => {
    fs(g, [[1, -46], [2, -36], [1, -22]], 2.4); fs(g, [[4, -42], [14, -45], [26, -50]], 3); fs(g, [[3, -33], [14, -35], [30, -42], [38, -40]], 3.6); fs(g, [[4, -24], [12, -26], [20, -31]], 3); fs(g, [[36, -30], [44, -24], [48, -12]], 3.4); fs(g, [[32, -26], [40, -17], [43, -5]], 2.6);
    fs(g, [[33, 2], [47, 4], [58, 16], [60, 32]], 4.4); fs(g, [[37, 14], [47, 20], [53, 34], [50, 48]], 4); fs(g, [[35, 28], [42, 36], [44, 50], [36, 62]], 3.4); fs(g, [[62, 2], [70, 20], [68, 42], [56, 60]], 4.4); fs(g, [[8, 9], [14, 1], [26, -5], [42, -6]], 3); fs(g, [[9, 6], [9, 14], [11, 24]], 2.2); fs(g, [[3, 0], [4, 8], [3, 16]], 1.4); fs(g, [[2, 22], [8, 26], [12, 32]], 1.3); fs(g, [[36, -42], [44, -54], [56, -60]], 2.8); fs(g, [[54, -60], [68, -54], [68, -40]], 3.2); fs(g, [[1, 52], [2, 58], [14, 62], [27, 71]], 2); for (const s of [-1, 1]) for (const [u, v] of [[14, 46], [20, 48], [16, 52], [23, 53], [18, 57]]) blob(g, u * s, v, 1.3, 1); },
  g => path(g, [[-13, 38], [0, 36], [13, 38], [8, 47], [1.4, 52], [-1.4, 52], [-8, 47]].map(p => F(...p))), g => { for (const s of [-1, 1]) path(g, a5Sp([[10, 9, 1], [17, 2], [27, -2], [38, -3, 1], [30, 5], [20, 9]].map(([u, v, c]) => Object.assign(F(u * s, v), { c })), 6)); }],
  (x, y, r) => { const fx = x - 140, fy = y - 104, fd = Math.hypot(fx * 0.9, fy), f = clamp(1 - (fd - 62) / 26, 0, 1); return [lerp(0.55 + 0.4 * (r() - 0.5), fx / (fd + 8) * 1.1 + 0.3 * (r() - 0.5), f), lerp(-0.85, fy / (fd + 8) - 0.34, f), lerp(8 + 6 * r(), 5 + 5 * r(), f) * 1.35]; }, 17000, 7117);
  // its eyes, two patches of sun, from shut to open, and its nose, a wet hollow
  { const H = TGH.head, E = [-24, 24].map(u => F(u, 3)).map(p => ({ x: (p.x - 62) * K, y: (p.y + 14) * K })), g = H.c.getContext('2d'), N = g.getImageData(0, 0, H.W, H.H), U = new Uint32Array(N.data.buffer), P = { a: PK('#a8a878'), b: PK('#2c2c3c'), c: PK('#0c0c18'), k: PK('#04060e'), i: PK('#ffb428'), y: PK('#ffe878'), w: PK('#fff9cc') }; for (let i = H.W * 4; i < U.length; i++) if (H.M[i] === 3) U[i] = H.M[i - H.W * 2] !== 3 ? P.a : hash2(i % H.W, Math.floor(i / H.W) >> 1, 3) > 0.8 ? P.b : P.c; g.putImageData(N, 0, 0);
    TGH.eye = [0, 0.3, 0.62, 1].map(k => { const c = tghCv(H.W, H.H), q = c.getContext('2d'), D = q.createImageData(H.W, H.H), O = new Uint32Array(D.data.buffer); for (let y = 1; y < H.H - 1; y++) for (let x = 0; x < H.W; x++) { const i = y * H.W + x; if (H.M[i] !== 4) continue; const e = E[x < (E[0].x + E[1].x) / 2 ? 0 : 1], m = e.y + (x - e.x) * 0.14, open = Math.abs(y - m - 1) < 9 * k; if (!open || H.M[i - H.W] !== 4 || H.M[i + H.W] !== 4) { O[i] = P.k; continue; } const d = Math.hypot(x - e.x, y - e.y); O[i] = d < 3.7 ? P.k : d < 6.4 ? P.i : y < m ? P.y : P.w; } for (const e of E) if (k > 0.5) for (const [a, b] of [[-2, -3], [-1, -3], [-2, -2]]) O[Math.round(e.y + b) * H.W + Math.round(e.x + a)] = PK('#ffffff'); q.putImageData(D, 0, 0); return c; }); }
  // a stripe by itself: a tall crooked patch of black grass, with the sun on one side of it
  TGH.band = [0, 1, 2, 3].map(n => { const W = 92, H = 196, c = tghCv(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), U = new Uint32Array(I.data.buffer), r = tghRnd(7301 + n * 77), T = TGH_C, B = (n & 1 ? -1 : 1) * (11 + 6 * r()), ph = 0.5 + r() * 0.9, wd = x => 12.5 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(x, 0.001, 0.999), 0.78)), 1.25), X0 = x => W / 2 + B * (Math.sin(x * 3.5 + ph) - 0.3); for (let k = 0; k < 1250; k++) { const u = 1 - (k + 50 * r()) / 1250, v = r() * 2 - 1; if (u < 0) continue; const w = wd(u), X = X0(u) + w * v, Y = H - 6 - u * (H - 26), L = (7 + 13 * r()) * (0.55 + 0.45 * Math.min(1, w / 8)), a = Math.atan2(-(H - 26), B * 3.5 * Math.cos(u * 3.5 + ph)) + 0.22 * (r() - 0.5) + 0.13 * v, C = v > 0.6 && r() < 0.42 ? T[r() < 0.45 ? 4 : 3] : T[r() > 0.8 ? 6 : 5]; for (let j = 0; j < L; j++) { const x = Math.round(X + Math.cos(a) * j), y = Math.round(Y + Math.sin(a) * j); if (x < 0 || y < 0 || x >= W || y >= H) break; U[y * W + x] = C[j < L * 0.4 ? 0 : j < L * 0.76 ? 1 : 2]; } } g.putImageData(I, 0, 0); return c; });
  // where it's come out of it: the grass laid open all round, and dark in the middle
  { const W = 210, H = 168, c = tghCv(W, H), g = c.getContext('2d'), I = g.createImageData(W, H), U = new Uint32Array(I.data.buffer), r = tghRnd(7411), d1 = PK('#03060e'), d2 = PK('#0c1c2c'); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - H / 2, x - W / 2), d = Math.hypot((x - W / 2) / 40, (y - H / 2) / 24) + 0.9 * (hash2(Math.round(a * 26), 1, 7141) - 0.5); if (d < 1) U[y * W + x] = hash2(Math.round((x + y * 0.5) / 2), y >> 3, 7143) > 0.72 ? d2 : d1; } for (let k = 0; k < 1150; k++) { const a = r() * TAU, q = 0.3 + 0.95 * r(), L = 14 + 26 * r(), C = TGH_C[clamp(Math.floor(0.6 + 3.2 * r() + 0.6 * Math.cos(a)), 0, 3)]; let X = W / 2 + Math.cos(a) * 52 * q, Y = H / 2 + Math.sin(a) * 36 * q, t = a + 0.9 * (r() - 0.5); for (let j = 0; j < L; j++) { const x = Math.round(X), y = Math.round(Y); if (x >= 0 && y >= 0 && x < W && y < H) U[y * W + x] = C[j < L * 0.4 ? 0 : j < L * 0.76 ? 1 : 2]; X += Math.cos(t); Y += Math.sin(t) * 0.9 - 0.16; t += 0.014 * Math.sign(Math.sin(t)); } } g.putImageData(I, 0, 0); TGH.hole = c; }
  return TGH;
}
// the hill's own wind drops with it
if (typeof DUNE !== 'undefined') { const w0 = DUNE.wave; DUNE.wave = (x, y, t) => w0(x, y, t) * tgrWind.k; }
const tgrS = (a, b, s) => smooth(clamp((s - a) / (b - a), 0, 1)), tgrT = (a, t) => (View.dispTime ? View.dispTime(a, t) : t) - a.t0, tgrAct = () => { const F = View.F, a = F && F.act; return a && a.actor && tgrIs(a.actor) && a.sf && a.sf.m ? a : null; };
// it's in the grass: there's nothing of it but its stripes, and an eye. The blades go across in front of them with the wind, and the stripes don't
function tgrSeen(q, t) {
  const v = tgrV(); if (!v || !v.p || !v.st || !v.st.w || !(v.p.gh > 0.05) || v.p.hid > 0.5) return; const st = v.st, fl = v.p.fl > 0.5, fa = v.tgFa || 0; q.save(); q.translate(Math.round(v.x), Math.round(v.y + (v.lift || 0))); if (fl) q.scale(-1, 1); q.imageSmoothingEnabled = false; q.globalAlpha = clamp(v.p.gh * 1.2, 0, 1);
  for (let x = 0; x < st.w; x += 2) { const X = v.x + (fl ? -1 : 1) * (st.ox + x), w = DUNE.wave(X, v.y, t), h = hash2(Math.round(X / 2 + w * 5), 5, 4391); if (h > 0.74) continue; if (fa > 0) { const r = hash2(x, 3, 4393); if (fa > 0.25 + 0.75 * r) continue; const k = Math.max(0, fa - 0.7 * r) * 1.4; q.drawImage(st.c, x, 0, 2, st.h, st.ox + x + (fl ? 1 : -1) * 70 * k * k, st.oy - 10 * k, 2, st.h); continue; } q.drawImage(st.c, x, 0, 2, st.h, st.ox + x, st.oy, 2, st.h); }
  q.restore(); q.globalAlpha = 1;
}

// ================================================================ what's left behind it
const TGR_CUT = ['#2c1620', '#7a4018', '#c07826', '#f4b850', '#ffe49c'].map(PK), TGR_GCUT = ['#0a1c30', '#35624f', '#6c8c4e', '#c0b85a', '#fbe690'].map(PK), TGR_SOIL = ['#120a10', '#2c1a1c', '#50321f', '#7c5430', '#b08850'];
// cut grass, turning over as it comes down. a: which way (degrees), fan, sp, w h: over how much of the place, floor: where it comes to lie
function tgrCut(x, y, t0, n, o = {}) {
  const sd = (o.seed || 1) * 7 + 4300, L = o.life || 1.2, T = o.T || TGR_CUT; sfkStand(t0, L, o.z == null ? 4.9e5 : o.z, (q, s) => a6Dots(q, dot => { for (let i = 0; i < n; i++) {
    const h = k => hash2(i, k, sd), l = L * (0.55 + 0.45 * h(1)); if (s > l) continue; const a = ((o.a == null ? -90 : o.a) + (h(2) - 0.5) * (o.fan == null ? 110 : o.fan)) * D2R, v = (o.sp || 190) * (0.3 + 0.8 * h(3)), dr = (1 - Math.exp(-3 * s)) / 3, X = x + (h(4) - 0.5) * (o.w || 14) + Math.cos(a) * v * dr - (o.wind || 20) * s * s * (0.5 + h(9)); let Y = y + (h(5) - 0.5) * (o.h || 10) + Math.sin(a) * v * dr + (o.g || 88) * s * s * (0.5 + 0.6 * h(6)), A = h(8) * 6.28 + s * (h(7) - 0.5) * 17; const fl = o.floor == null ? 1e9 : o.floor + 9 * h(10); if (Y > fl) { Y = fl; A = 0.3 * (h(8) - 0.5); }
    const N = (5 + 11 * h(11)) * (o.k || 1) * Math.min(1, 2.4 * (1 - s / l)), c = 1 + Math.floor(h(12) * 3.6); for (let j = 0; j < N; j++) dot(X + Math.cos(A) * (j - N / 2), Y + Math.sin(A) * (j - N / 2) * 0.8, T[clamp(c + (j > N * 0.6 ? 1 : 0) - (j < N * 0.25 ? 1 : 0), 0, 4)]); } })); }
// it goes into the tall grass, or comes out of it: it's thrown aside, and some of it comes along
function tgrDive(x, y, t0, d, k = 1, sd = 1) { tgrPush(x + d * 8, y, 74, t0 - 0.03, 0.85, { f: 7 * k, in: 0.05, out: 0.55, h: 0.7 }); tgrCut(x, y - 26, t0, Math.round(16 * k), { a: d < 0 ? 205 : -25, fan: 96, sp: 270 * k, w: 30, h: 44, seed: sd, floor: y + 8 }); }
// its feet come down
function tgrPaws(x, y, t0, k = 1, sd = 1) { a6Toss(x, y, t0, Math.round(9 * k), TGR_SOIL, { sp: 120 * k, fan: 150, w: 34, floor: y + 4, seed: sd + 5, life: 0.6 }); tgrCut(x, y - 2, t0, Math.round(8 * k), { T: TGR_GCUT, a: -90, fan: 150, sp: 130 * k, w: 40, h: 4, seed: sd + 9, floor: y + 3, k: 0.7, life: 0.8 }); }
// three claws: a tear and a dark one under it, the middle one the longest. They get longer the way the paw's going
const TGR_CL = ['#2c0a10', '#8c2410', '#f07c1c', '#ffd070', '#fffbe8'], TGR_CD = ['#020106', '#05030a', '#0a0610', '#160a12', '#2c1216'], TGR_LA = ['#02040c', '#050c1a', '#0c1c28', '#4a7042', '#f4d670'];
const tgrLine = (e, L, w, off, bow, k, sh) => { const c = Math.cos(e.a), s = Math.sin(e.a), P = []; for (let i = 0; i <= 12; i++) { const u = i / 12, z = (u * k - 0.5) * L + sh, y = off + bow * (1 - Math.pow(2 * u * k - 1, 2)), r = w * Math.pow(Math.sin(Math.PI * clamp(u * 0.93 + 0.035, 0, 1)), 0.8); P.push([e.x + c * z - s * y, e.y + s * z + c * y, r]); } return P; };
Object.assign(FX_KINDS, {
  tgrClaw(q, e, u, dt) { const o = bxPop(dt, 0.05), f = bxFade(u, 0.34); if (o <= 0) return; const R = e.R; for (const [k, l, h] of [[-1, 1.56, -0.1], [1, 1.4, 0.12], [0, 2, 0]]) { const w = R * (k ? 0.062 : 0.082); hrStroke(q, tgrLine(e, R * l, w * 2.1, k * R * 0.27 + 2, -R * 0.15, o, h * R), TGR_CD, f, e.seed + 3 + k); hrStroke(q, tgrLine(e, R * l * 0.94, w, k * R * 0.27, -R * 0.15, o, h * R), TGR_CL, f, e.seed + k, true); } },
  tgrLash(q, e, u, dt) { const o = bxPop(dt, 0.045), f = bxFade(u, 0.4); if (o <= 0) return; const R = e.R; hrStroke(q, tgrLine(e, R * 2.1, R * 0.23, 0, -R * 0.3, o, 0), TGR_LA, f, e.seed); hrStroke(q, tgrLine(e, R * 1.8, R * 0.045, -R * 0.15, -R * 0.3, o, R * 0.06), TGR_CL, f, e.seed + 1, true); },
});

// ================================================================ THE HILLSIDE, moving
// where the big one is, and how much of it there is: k how far up out of the ground, x y between its eyes, z how near, e how open its eyes are, r how hard it's running
function tghAt(S, s) {
  const T = S.T, k = tgrS(S.fm - 0.95, S.op - 0.1, s), r = tgrS(S.rs - 0.1, S.rs + 0.5, s) * (1 - 0.6 * tgrS(S.go, T[4], s)), p = clamp((s - S.rs) / (T[3] - S.rs), 0, 1), lu = clamp((s - S.go + 0.1) / (T[4] - S.go + 0.1), 0, 1); let st = 0; for (let i = 0; i < 4; i++) st += Math.exp(-Math.pow((s - T[i] + 0.04) / 0.13, 2));
  const br = tgrS(S.fm - 0.2, S.op + 0.35, s) * (1 - tgrS(S.op + 0.5, S.rs, s)), ph = (s - S.rs) * TAU * 1.7; return { k, r, ph, br, st, e: s < S.op ? 0 : s < S.op + 0.08 ? 1 : s < S.op + 0.18 ? 2 : s > S.rs - 0.3 && s < S.go - 0.2 && st < 0.5 ? 2 : 3, x: 404 - 48 * smooth(p) - 46 * lu * lu - 5 * st + 4 * r * Math.sin(ph * 0.5), y: 92 - 5 * smooth(p) + 26 * lu * lu + 7 * st + 7 * r * Math.sin(ph) + (1 - k) * 196 - 5 * br, z: 1 + 0.24 * smooth(p) + 0.5 * lu * lu + 0.05 * st };
}
function tghDraw(g, S, s, o = {}) {
  const Q = tghAt(S, s), H = TGH; if (Q.k <= 0 || !H.head) return Q; const { x, y, z } = Q, B = H.body, n = 4, w = B.W, base = o.base || 236; g.save(); g.beginPath(); g.rect(-20, -20, 680, base + 20); g.clip(); g.imageSmoothingEnabled = false;
  // its back goes up and down as it runs, and its shoulders one after the other
  for (let q = 0; q < w; q += n) { const X = x + (B.x + q) * z; if (X > 652 || X < -20) continue; const sh = Math.exp(-Math.pow((q - 104) / 44, 2)), dy = 9 * Q.r * Math.sin(Q.ph - q / 64) * Math.min(1, q / 90) - 11 * Q.br * Math.exp(-Math.pow((q - 190) / 150, 2)) + sh * (5 * Math.sin(s * 2.7) * Q.k * (1 - Q.r) + 9 * Q.r * Math.sin(Q.ph + 1.4)); g.drawImage(B.c, q, 0, Math.min(n, w - q), B.H, X, y + B.y * z + dy, n * z + 0.6, B.H * z); }
  const A = H.head, hx = x + A.x * z, hy = y + A.y * z + 3 * Q.r * Math.sin(Q.ph + 0.8); g.drawImage(A.c, hx, hy, A.W * z, A.H * z); g.drawImage(H.eye[Q.e], hx, hy, A.W * z, A.H * z);
  // the hole in it, where the real one's come from
  if (s >= S.go) { const k = Math.min(1, (s - S.go) / 0.11), c = H.hole, X = 494 - 60 * clamp((s - S.go) / 0.9, 0, 1), Y = 196; g.drawImage(c, X - c.width / 2 * k, Y - c.height / 2 * k, c.width * k, c.height * k); }
  g.restore(); return Q;
}
// the ground, going by under them: its stripes, as they'd look if you were on its back
const TGH_ST = Array.from({ length: 9 }, (_, i) => { const r = k => hash2(i, k, 7511); return { X: i * 150 + 60 * (r(1) - 0.5), w: 15 + 13 * r(2), a: 26 * (r(3) - 0.5), b: r(4) * 6, y0: 0.02 + 0.2 * r(5), y1: 0.76 + 0.24 * r(6) }; });
function tghGround(g, d, k) {
  if (k <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#26364e'; for (let i = 0; i < 9; i++) { const Q = TGH_ST[i], X0 = ((Q.X - d) % 1350 + 1350) % 1350 - 560, L = [], R = []; for (let j = 0; j <= 26; j++) { const u = lerp(Q.y0, Q.y1, j / 26), y = 208 + 160 * u, p = (y - 150) / 138, w = Q.w * k * Math.pow(Math.sin(Math.PI * clamp(j / 26, 0.02, 0.98)), 0.6) * p, x = 320 + (X0 + Q.a * Math.sin(u * 4 + Q.b)) * p, h = q => (hash2(j, i * 5 + q, 7513) - 0.5) * 9 * p; L.push([x - w + h(1), y]); R.unshift([x + w + h(2), y]); } const P = L.concat(R); if (P[13][0] < -120 || P[13][0] > 760) continue; g.beginPath(); P.forEach((c, j) => (j ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1]))); g.fill(); } g.restore();
}
// one of its stripes, standing up, on its way through. x y: its foot, h: how tall, ln: how far its top's ahead of its foot (-: it's behind)
function tghBand(q, i, x, y, h, ln, k = 1) { const B = TGH.band && TGH.band[i & 3]; if (!B) return; const z = h / B.height, w = B.width * z * k; q.imageSmoothingEnabled = false; for (let r = 0; r < B.height; r += 4) { const u = 1 - r / B.height; q.drawImage(B, 0, r, B.width, 4, Math.round(x - w / 2 + ln * u * u), Math.round(y - h + r * z), w, Math.ceil(4 * z)); } }
// it all comes apart, and the wind has it. The picture of it as it was then, in pieces
function tghGone(C, S, s) {
  const g = C.g, W = 660, H = 262, n = 6, m = 15; let G = S.tgOff; if (!G) {
    const c = TGH.pad || (TGH.pad = tghCv(W, H)), p = c.getContext('2d', { willReadFrequently: true }), c2 = TGH.pad2 || (TGH.pad2 = tghCv(W, H)), p2 = c2.getContext('2d', { willReadFrequently: true }); p.clearRect(0, 0, W, H); p.save(); p.translate(10, 10); tghDraw(p, S, S.br, { base: 244 }); p.restore(); const I = p.getImageData(0, 0, W, H), D = new Uint32Array(I.data.buffer), L = [];
    for (let x = 0; x < W; x += n) for (let y = -Math.floor(m * hash2(x, 1, 7609)); y < H; y += m) { if (y < 0 || y + m > H) continue; const a = (X, Y) => (D[Y * W + X] >>> 24 ? 1 : 0); if (a(x + 3, y + 7) + a(x + 1, y + 2) + a(x + 4, y + 12) > 0) { const h = k => hash2(x, y, 7600 + k); L.push([x, y, 0.0011 * Math.hypot(x - 440, y - 200) + 0.16 * h(1), h(2), h(3), h(4)]); } }
    // (each piece of it's two blades, thick at the foot)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!(D[i] >>> 24)) continue; const cx = Math.floor(x / n), y1 = y + Math.floor(m * hash2(cx * n, 1, 7609)), cy = Math.floor(y1 / m), u = 1 - (y1 % m) / m, q = x % n, h = hash2(cx, cy, 7611), w = 2 * u * (h - 0.4), a = Math.abs(q - 1.1 - w) < 1.2 * (1 - u * 0.8), b = u < 0.7 && u > 0.08 && Math.abs(q - 4.2 - w) < 0.95 * (1 - u); if (!a && !b) D[i] = 0; } p2.putImageData(I, 0, 0); G = S.tgOff = { c, c2, L };
  }
  const e = s - S.br, M = g.getTransform(), K = M.a; for (const [x, y, d] of G.L) if (e <= d) g.drawImage(e > d - 0.09 ? G.c2 : G.c, x, y, n, m, x - 10, y - 10, n, m); for (const [x, y, d, a, b, z] of G.L) { const u = e - d; if (u > 1 || u <= 0) continue; const X = x - 7 - (110 + 260 * a) * u - 420 * u * u, Y = y - 3 - 50 * b * u + (30 + 70 * a) * u * u + 6 * Math.sin(u * 12 + b * 9); if (X < -20) continue; const r = -(0.25 + 1.25 * z) * Math.min(1, u * 4) + 0.7 * Math.sin(u * (8 + 9 * a) + z * 9) * Math.min(1, u * 3), k = Math.min(1, (1 - u) * 2.2), co = Math.cos(r) * K, si = Math.sin(r) * K; g.setTransform(co, si, -si, co, M.e + X * K, M.f + Y * K); g.drawImage(G.c2, x, y, n, m, -3, -7.5 * k, n, m * k); } g.setTransform(M);
}
// all of it, over the place and behind everybody
function tghPlay(V, a, S) {
  const T0 = a.t0, F = View.F; if (S.tgOn) return; S.tgOn = true; const at = t => (F.act === a ? (S.tgE = { s: tgrT(a, t), t }).s : S.tgE ? S.tgE.s + t - S.tgE.t : t - T0);
  a6Pic(T0 + S.low, S.br + 1.3 - S.low + 0.6, 'back', (C, _, t) => {
    const s = at(t); if (s < S.br) { const Q = tghDraw(C.g, S, s, { base: 244 }); C.g.save(); C.g.globalCompositeOperation = 'multiply'; C.g.globalAlpha = 0.5 * Q.k; C.g.fillStyle = '#6c84b4'; C.g.fillRect(-20, 206, 680, 180); C.g.restore(); } else { if (s < S.br + 1.1) { C.g.save(); C.g.globalCompositeOperation = 'multiply'; C.g.globalAlpha = 0.5 * (1 - tgrS(S.br, S.br + 0.5, s)); C.g.fillStyle = '#6c84b4'; C.g.fillRect(-20, 206, 680, 180); C.g.restore(); tghGone(C, S, s); } }
    const run = s - S.rs; if (run > 0 && s < S.br + 0.3) tghGround(C.g, 250 * run * run / (run + 0.5) + 640 * run, tgrS(S.rs, S.rs + 0.4, s) * (1 - tgrS(S.T[4] + 0.1, S.br + 0.3, s)));
    // a wood going past, a long way back
    if (run > 0.1 && s < S.br + 0.2) for (let i = 0; i < 26; i++) { const b = S.rs + 0.1 + i * 0.17 + 0.07 * hash2(i, 4, 7521), u = s - b; if (u < 0 || u > 1.4 || b > S.T[4] - 0.3) continue; tghBand(C.g, i, 690 - (520 + 90 * hash2(i, 5, 7521)) * u, 238, 84 + 50 * hash2(i, 3, 7521), 26); }
  });
  // the stripes that come for somebody: each of them stands up over the one it's meant for, and comes down
  S.W.forEach((g0, i) => { if (i > 3) return; const Ti = S.T[i], v0 = 800, g = { x: g0.x, y: g0.y, t: 0 }; sfkStand(T0 + Ti - 0.62, 1.3, () => g.y + 1, (q, _, t) => { const s = at(t), u = s - Ti, N = (a.blows[i] && a.blows[i].tgt) || g0, m = u < 0 ? 1 - Math.exp(-16 * clamp(t - g.t, 0, 0.1)) : 0; g.x += (N.x - g.x) * m; g.y += (N.y - g.y) * m; g.t = t; const x1 = g.x; if (F.act === a && a.done && i >= a.blows.length) return; const x = x1 + 14 - v0 * u, r = tgrS(-0.42, -0.16, u), h = lerp(120, 190, r) * (1 - 0.35 * tgrS(0.02, 0.3, u)), ln = u < -0.13 ? lerp(-8, 46, r) : lerp(46, -92, tgrS(-0.13, 0.05, u)); if (x < -70 || x > 700) return; tghBand(q, i, x, g.y + 5, h, ln, 1.12); }); });
}
// who's out in front of it while it's up: it's between them and the sun
if (typeof Light !== 'undefined') { const l0 = Light.at; Light.at = function (x) { const r = l0.apply(this, arguments), a = tgrAct(); if (!a || !a.sf.fin) return r; const s = tgrT(a, View.F.t), k = tgrS(a.sf.fm - 0.4, a.sf.op, s) * (1 - tgrS(a.sf.br, a.sf.br + 0.5, s)); return k > 0 ? Object.assign({}, r, { shade: Math.max(r.shade || 0, 0.3 * k), rimR: (r.rimR || 0) * (1 - 0.4 * k) }) : r; }; }
{ const h0 = View.sceneHide; View.sceneHide = function (F, t) { const h = h0 ? h0.apply(this, arguments) || 0 : 0, a = F && F.act, S = a && a.actor && tgrIs(a.actor) && a.sf && a.sf.fin ? a.sf : null; if (!S) return h; const s = tgrT(a, t); return Math.max(h, tgrS(S.low - 0.2, S.low + 0.3, s) * (1 - tgrS(S.br + 0.8, S.br + 1.2, s))); }; }

// ================================================================ off their feet, and into the grass
const tgrHeld = (u, t) => { const a = tgrAct(), D = a && a.sf.dn; if (!D || D.g !== u) return null; const s = tgrT(a, t), k = s - D.t0; if (k < 0 || s > D.end) return null; const cl = a.blows[0] && (a.blows[0].grade === 'clean' || a.blows[0].grade === 'dodge' || a.blows[0].evaded), go = 1 - Math.pow(1 - clamp(k / D.sl, 0, 1), 2.2), up = tgrS(D.up, D.up + 0.24, s), hm = clamp((s - D.up - 0.14) / Math.max(0.1, D.end - D.up - 0.2), 0, 1); return { D, s, k, cl, go, up, hm }; };
if (typeof SE5_POS !== 'undefined') SE5_POS.push((v, t) => { const h = tgrHeld(v.u, t); if (!h) return null; const { D, s } = h, a = tgrAct(), hp = smooth(h.hm); let j = 0; for (const b of a.blows.slice(1)) { const e = s - (b.L - a.t0); if (e > 0 && e < 0.16) j = 4 * (1 - e / 0.16); } return { x: lerp(lerp(v.u.x, D.x, h.go), v.u.x, hp) - j, y: v.u.y + lerp(0, FIGHT_Y + D.gy - v.u.y, h.go * (1 - hp)), up: v.u.down ? 0 : 11 * Math.sin(Math.PI * clamp(h.k / 0.24, 0, 1)) + 24 * Math.sin(Math.PI * h.hm) }; });
if (typeof View !== 'undefined') { const p0 = View.poseOf; View.poseOf = function (v, t) { if (v.u && v.u.side === 'hero' && v.p && v.p.tgR) v.p = Object.assign({}, v.p, { roll: 0, piv: 0, tgR: 0 }); const r = p0.apply(this, arguments), h = v.u && v.u.side === 'hero' && !v.u.down && Settings.motion !== 'reduced' ? tgrHeld(v.u, t) : null; if (h && r && r.p) { const k = clamp(h.k / 0.15, 0, 1) * (1 - h.up), R = (h.cl ? -16 : -76) * k; if (Math.abs(R) > 0.5) r.p = Object.assign({}, r.p, { roll: (r.p.roll || 0) + R, piv: h.cl ? 6 : 10, tgR: 1 }); } return r; }; }

// (a hit while they're down shows on them, not where they used to stand)
if (typeof View !== 'undefined') { const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), h = a && a.target && this.F ? tgrHeld(a.target, this.F.t) : null; if (!h || h.k < 0.2 || h.hm > 0.6) return c; const v = this.of(a.target); return { x: v.x - (h.cl ? 4 : 15), y: v.y + (v.lift || 0) - (h.cl ? 22 : 11), moved: true }; }; }

// ================================================================ what happens when
// where it goes from the short grass into the tall, and out again
function tgrCross(v, a, S) { if (S.tgX) return S.tgX; const L = [], e = a.t0 + Math.max(...S.T) + 3; let p = null; for (let s = 0; s < e - a.t0; s += 0.02) { const w = sfkWhere(v, a, s, -1), i = w.x > 366 || w.x < 104; if (p && i !== p.i && Math.abs(w.x - p.x) < 60 && w.gy > -46 && (w.z || 0) < 46) L.push({ s, x: w.x, gy: w.gy, d: Math.sign(w.x - p.x) || -1, into: i, v: Math.abs(w.x - p.x) / 0.02 }); p = { x: w.x, i }; } return (S.tgX = L); }
function tgrPlayFx(V, a, t, due, dir) {
  const S = a.sf; if (!S || !S.m || !S.T) return; const X = clbDo(V, a, t, due, dir), T0 = a.t0, m = S.m, Y = FIGHT_Y, u = a.actor, L0 = a.lastL - T0, W = s => (a.done && s > L0 ? sfkWhere(X.av, a, L0, s - L0) : sfkWhere(X.av, a, s, -1)), sd = X.sd(1), n = S.T.length, off = S.cut != null;
  if (S.fin) { tgrHillFx(V, a, t, due, dir, X); }
  // in and out of the grass
  if (!S.stop) tgrCross(X.av, a, S).forEach((c, i) => X.at('x' + i, T0 + c.s - (c.into ? 0.05 : 0.02), T => { const k = clamp(c.v / 420, 0.4, 1.3); tgrDive(c.x + c.d * 6, Y + c.gy, T, c.d, k, sd + i * 3); X.play('tgrRus', T, { L: 0.26 + 0.14 * k, g: 0.5 + 0.5 * k }); }));
  if (S.stop != null) {
    // it's been thrown back, and it comes down where you can see it
    X.at('st', T0 + S.stop + 0.08, T => { X.play('tgrHuff', T, {}); tgrCut(W(S.stop).x, Y + W(S.stop).gy - 30, T, 12, { a: -60, fan: 120, sp: 220, seed: sd + 2 }); });
    X.at('sl', T0 + S.stop + 0.5, T => { const w = W(S.stop + 0.5); X.play('tgrLand', T, { g: 0.9 }); X.shake(T, 3, 0.16); tgrPaws(w.x, Y + w.gy, T, 1.2, sd + 4); });
  }
  if (m === 'out') {
    X.at('s0', T0 + 0.03, T => X.play('tgrGrowl', T, { L: 0.5, g: 0.5 })); X.at('s1', T0 + S.s - 0.15, T => { tgrPush(S.P[0][1] - 20, Y, 80, T, 0.8, { f: 5, in: 0.12, out: 0.4 }); X.play('tgrRus', T, { L: 0.45, g: 0.8 }); });
    for (let i = 0, q = S.s + 0.2; q < S.c - 0.12 && i < 8; i++, q += 0.24) { const z = q; X.at('r' + i, T0 + z, T => X.play('tgrRus', T, { L: 0.15, g: 0.26 + 0.07 * i, k: 0.9 + 0.05 * i })); }
    X.at('co', T0 + S.c + 0.02, T => X.play('tgrGrowl', T, { L: 0.24, g: 1, k: 1.35 })); X.at('go', T0 + S.c + 0.24, T => { const w = W(S.c + 0.22); tgrDive(w.x, Y + w.gy, T, S.d, 1.25, sd); X.play('tgrOff', T, {}); });
    X.hit(0, (b, x, y, o) => { X.play('tgrSlam', b.L, { g: o ? 0.5 : 1 }); X.shake(b.L, o ? 3 : 7, 0.24); const w = W(S.T[0]); tgrPaws(w.x + S.d * 40, Y + w.gy, b.L + 0.03, 1.3, sd + 7); });
  }
  if (m === 'by') {
    X.at('cr', T0 + 0.04, T => X.play('tgrGrowl', T, { L: 0.34, g: 0.8 })); [[S.go, S.in1], [S.out, S.in2]].forEach(([p, q], j) => { X.at('of' + j, T0 + p + 0.06, T => X.play('tgrOff', T, { g: 0.7 })); for (let i = 0; i < 7; i++) { const s = p + 0.16 + i * 0.32; if (s > q) break; X.at('p' + j + i, T0 + s, T => { X.play('tgrRun', T, { k: 1 + 0.06 * (i & 1) }); const w = W(s); if (w.x < 372 && w.x > 100) tgrPaws(w.x, Y + w.gy, T, 0.7, sd + i + j * 9); }); } });
    [0, 1].forEach(i => X.hit(i, (b, x, y, o) => { X.play('tgrRip', b.L, { g: o ? 0.5 : 1, k: i ? 0.94 : 1.06 }); X.shake(b.L, o ? 2 : 4.5, 0.16); }));
  }
  if (m === 'down') {
    X.at('cr', T0 + 0.04, T => X.play('tgrGrowl', T, { L: 0.36, g: 0.8 })); X.at('go', T0 + S.c + 0.12, T => { const w = W(S.c + 0.1); if (w.x > 360) tgrDive(w.x, Y + w.gy, T, -1, 1.2, sd); else tgrPaws(w.x + 60, Y + w.gy, T, 1, sd); X.play('tgrOff', T, {}); });
    X.hit(0, (b, x, y, o) => { X.play('tgrSlam', b.L, { g: 0.95 }); X.shake(b.L, o ? 3 : 6, 0.2); X.play('tgrDrag', b.L + 0.06, { L: 0.4 }); if (S.dn) for (let i = 0; i < 4; i++) tgrCut(lerp(b.tgt ? b.tgt.x : x, TGR_DX, (i + 0.6) / 4), Y + S.dn.gy, b.L + 0.09 * (i + 0.6), 7, { T: TGR_GCUT, a: -60, fan: 90, sp: 150, seed: sd + 20 + i, floor: Y + S.dn.gy + 5, k: 0.8 }); });
    const h0 = S.dn || { t0: S.T[0], gy: 0 }; if (S.dn) X.at('in', T0 + h0.t0 + 0.26, T => { tgrDive(TGR_DX + 26, Y + h0.gy, T, -1, 1.35, sd + 31); X.play('tgrRus', T, { L: 0.5, g: 1.2 }); });
    // you can't see what it's doing. You can see the grass
    if (!off) X.at('sh', T0 + S.T[0] + 0.42, T => { const L = S.T[2] - S.T[0] - 0.2; tgrPush(TGR_DX + 16, Y + h0.gy, 96, T, L + 0.3, { f: 3, sh: 3.4, in: 0.1, out: 0.3 }); X.play('tgrGrowl', T, { L, g: 0.9, k: 1.15 }); });
    [1, 2].forEach(i => X.hit(i, (b, x, y, o) => { X.play('tgrRip', b.L, { g: o ? 0.6 : 1, k: i === 2 ? 0.9 : 1.1 }); X.shake(b.L, o ? 2 : 4.5, 0.15); tgrPush(TGR_DX + 10, Y + h0.gy, 100, b.L - 0.02, 0.5, { f: 9, in: 0.03, out: 0.4 }); tgrCut(TGR_DX + 4, Y + h0.gy - 26, b.L, 15, { a: -95, fan: 130, sp: 270, w: 50, h: 24, seed: sd + 40 + i, floor: Y + h0.gy + 8 }); }));
  }
  if (m === 'round') {
    X.at('s1', T0 + S.s - 0.16, T => { tgrPush(S.P[0][1] - 20, Y, 80, T, 0.7, { f: 5, in: 0.12, out: 0.4 }); X.play('tgrRus', T, { L: 0.4, g: 0.8 }); });
    S.T.forEach((q, i) => { const g = q - S.in; X.at('g' + i + 'o', T0 + g, T => { const w = W(g - 0.01); tgrDive(w.x, Y + w.gy, T, S.D[i], 1.1, sd + i * 11); X.play('tgrOff', T, { g: 0.8, k: 1 + 0.06 * i }); }); X.at('g' + i + 'r', T0 + (i ? (S.T[i - 1] + S.out + g) / 2 : g - 0.3), T => X.play('tgrRus', T, { L: 0.2, g: 0.45, k: 1.1 })); X.hit(i, (b, x, y, o) => { X.play(i === 3 ? 'tgrSlam' : 'tgrRip', b.L, { g: o ? 0.5 : 0.95, k: 1.06 - 0.05 * i }); X.shake(b.L, o ? 2 : i === 3 ? 5.5 : 4, 0.16); }); });
  }
}
// THE HILLSIDE
function tgrHillFx(V, a, t, due, dir, X) {
  const S = a.sf, T0 = a.t0, s = tgrT(a, t), T = S.T, Y = FIGHT_Y; if (s > S.low - 0.4) tghPlay(V, a, S);
  // no wind at all, and then all of it
  tgrWind.k = s < 0.35 ? 1 : s < S.low ? 1 - tgrS(0.35, S.low, s) : s < S.br ? 0 : s < S.br + 0.22 ? 2 * tgrS(S.br, S.br + 0.22, s) : lerp(2, 1, tgrS(S.br + 0.5, S.br + 2.4, s));
  const kd = tgrS(S.fm - 0.75, S.op - 0.1, s) * (1 - tgrS(S.br + 0.05, S.br + 0.6, s)); TGG.sink = kd > 0 ? c => 1 - kd * (c.x > 330 ? (c.k < 1.02 ? 0.97 : 0.4 + 0.55 * (c.ph / 6.28)) : c.y < 256 ? 0.35 + 0.5 * (c.ph / 6.28) : 0.3) : null;
  // the shadows between the blades: they line up
  if (s > S.low - 0.1 && s < S.br + 1) { const w = tgrS(S.low, S.fm - 0.25, s); if (S.tgW !== w) { S.tgW = w; for (const c of TGG.C) { const q = c.x - 0.24 * (c.y - 290) + 7 * Math.sin(c.y * 0.05 + c.x * 0.006), m = ((q % 58) + 58) % 58, i = Math.floor(q / 58); c.dk = s < S.br && Math.abs(m - 29) < (12 + 7 * hash2(i, 3, 7533)) * w * (0.45 + 0.55 * Math.sin(Math.PI * clamp((c.y - 214) / 166, 0.06, 0.94))); } } }
  X.at('w0', T0 + 0.3, q => X.play('tgrStill', q, { L: S.low - 0.2 })); X.at('w1', T0 + S.low + 0.25, q => X.play('tgrHush', q, { L: S.op - S.low + 0.3 })); X.at('w2', T0 + S.fm - 0.55, q => { X.play('tgrRise', q, { L: S.rs - S.fm + 0.3 }); V.shake = { t0: q, amp: 2.4, dir: -1, len: 1.1 }; });
  X.at('ey', T0 + S.op, q => X.play('tgrEyes', q, {})); X.at('br', T0 + S.op + 0.45, q => { X.play('tgrBreath', q, { L: S.rs - S.op - 0.4 }); tgrPush(200, 280, 260, q + 0.3, 0.9, { k: -3.4, in: 0.3, out: 0.5 }); }); X.at('rs', T0 + S.rs - 0.05, q => { X.play('tgrComes', q, { L: S.go - S.rs + 0.1 }); V.shake = { t0: q, amp: 4, dir: -1, len: 0.6 }; });
  for (let i = 0; i < 9; i++) { const q = S.rs + 0.3 + i * 0.294 * 2; if (q > S.go - 0.1) break; X.at('ft' + i, T0 + q, e => { X.play('tgrFoot', e, { g: 0.5 + 0.06 * i }); if (!(V.shake && V.shake.amp > 3 && e - V.shake.t0 < V.shake.len)) V.shake = { t0: e, amp: 2.6, dir: -1, len: 0.14 }; }); }
  [0, 1, 2, 3].forEach(i => { X.pre(i, 0.4, 'v', (b, q) => X.play('tgrPast', q, { k: 1 - 0.05 * i })); X.hit(i, (b, x, y, o, v) => { X.play('tgrWhip', b.L, { g: o ? 0.5 : 1, k: 1.06 - 0.06 * i }); X.shake(b.L, o ? 2.4 : 5, 0.18); tgrCut(x, y - 6, b.L, 18, { T: TGR_GCUT, a: 200, fan: 120, sp: 300, seed: 60 + i, floor: v.u.y + 6, w: 22, h: 50 }); }); });
  X.at('go', T0 + S.go, q => { X.play('tgrRoar', q, {}); X.play('tgrOff', q, { g: 1.2 }); V.shake = { t0: q, amp: 5, dir: -1, len: 0.3 }; tgrCut(486, 200, q, 46, { T: TGR_GCUT, a: 185, fan: 260, sp: 360, w: 50, h: 40, seed: 81, z: 2.4e2, life: 1.3 }); tgrCut(470, 206, q, 22, { a: 185, fan: 160, sp: 300, w: 40, h: 30, seed: 82 }); });
  X.hit(4, (b, x, y, o) => { X.play('tgrSlam', b.L, { g: o ? 0.8 : 1.3, k: 0.86 }); X.shake(b.L, o ? 5 : 10, 0.34); const w = sfkWhere(X.av, a, T[4], -1); tgrPaws(w.x - 40, Y + w.gy, b.L + 0.03, 1.8, 91); tgrCut(w.x - 30, Y + w.gy - 30, b.L, 26, { T: TGR_GCUT, a: 200, fan: 180, sp: 320, w: 30, h: 40, seed: 92, floor: Y + w.gy + 8 }); });
  X.at('gn', T0 + S.br, q => { X.play('tgrGone', q, {}); for (const [i, x, y] of [[0, 520, 120], [1, 380, 150], [2, 260, 210], [3, 600, 200]]) tgrCut(x, y, q + 0.05 * i, 26, { T: TGR_GCUT, a: 184, fan: 60, sp: 420, w: 190, h: 120, g: 40, wind: 160, seed: 95 + i, life: 1.7, z: i > 1 ? 4.9e5 : 200 }); });
}
if (typeof ART !== 'undefined' && ART.tiger) ART.tiger.actFx = tgrPlayFx;
// when it's over, it's an ordinary hill again
{ const e0 = fightEmit; fightEmit = function (F, type, o) {
  const r = e0.apply(this, arguments); if (View.F !== F) return r;
  if (type === 'actEnd' && o && o.act && tgrIs(o.act.actor)) { tgrWind.k = 1; TGG.sink = null; for (const c of TGG.C) c.dk = false; }
  if (type === 'tgrOpen') { const v = View.of(o.unit); if (v) View.num(o.unit, v.x, v.y - 74, 'OUT IN THE OPEN', 'haste', F.t); }
  if (type === 'tgrNear') { const v = View.of(o.unit); if (v) { v.tgNr = F.t; if (o.n < 4) View.num(o.unit, o.unit.x - 10, v.y - 66, 'NEARER', 'bad', F.t); Sfx.play('tgrRus', 0.05, { L: 0.5, g: 0.5 }); Sfx.play('tgrGrowl', 0.2, { L: 0.5, g: 0.35 }); } }
  return r; }; }
// nobody's hit it: it comes on by itself, low, one foot after the other
function tgrStand(v, p, t, a) {
  const S = v.tgr, x = v.x; if (a || v.u.down || S.sx == null) { S.sx = x; S.ex = S.ex || 0; if (!a) return; } const d = x - S.sx, dt = clamp(t - (S.st || t), 0, 0.06); S.st = t; if (a) return; if (Math.abs(d) < 0.6 || Math.abs(d) > 90) { S.sx = x; S.wk = Math.max(0, (S.wk || 0) - dt * 4); } else { const m = clamp(d, -44 * dt, 44 * dt); S.sx += m; S.ex -= m; S.wk = Math.min(1, (S.wk || 0) + dt * 4); } if (S.wk > 0) { p.wa = Math.max(p.wa || 0, S.wk); S.d += S.ex; } v.x = Math.round(S.sx);
}

// ================================================================ the camera
if (typeof ART !== 'undefined' && ART.tiger) ART.tiger.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || !S.m || !S.T) return null; const s = tgrT(a, t), v = V.of(a.actor), n = a.blows.length, i = a.done ? n - 1 : Math.min(a.bi, n - 1), g = (a.blows[i] && a.blows[i].tgt) || a.target; if (!v || !g) return null; const calm = Settings.motion === 'reduced';
  if (S.fin) { const T = S.T[4]; return a6Keys(calm ? [[0, null], [0.7, [1, 320, 180]], [T + 2, [1, 320, 180]], [T + 2.7, null]] : [[0, null], [0.9, [1, 320, 180]], [S.go - 0.05, [1, 320, 180]], [T - 0.04, [1.14, 306, 192]], [T + 0.4, [1.14, 300, 192]], [S.br + 0.9, [1, 320, 180]], [T + 2, [1, 320, 180]], [T + 2.7, null]], s, c); }
  if (S.stop != null) return sfkFrame(V, a, t, c, Math.min(g.x, S.end) - 90, S.end + 170, { z: 1.4, up: 52, stay: 1.1, ease: 4 });
  if (S.m === 'out') { if (s < S.c + 0.1) return sfkFrame(V, a, t, c, 20, 524, { z: 1.3, up: 48, ease: 6 }); return sfkFrame(V, a, t, c, Math.min(g.x, v.x) - 96, Math.max(g.x, v.x) + 110, { z: 1.5, up: 56, ease: 7, stay: 0.4 }); }
  if (S.m === 'down') return s < S.T[0] + 0.1 ? sfkFrame(V, a, t, c, g.x - 110, Math.max(v.x, g.x) + 120, { z: 1.42, up: 54, ease: 6 }) : sfkFrame(V, a, t, c, 0, 384, { z: 1.62, up: 46, ease: 4.5, stay: 0.7 });
  return sfkFrame(V, a, t, c, 22, S.m === 'by' ? 512 : 474, { z: 1.4, up: 48, ease: 5, stay: 0.4 });
};
// ================================================================ how it comes, and how it goes
const TGR_CM = { a: 0.9, b: 2.15, up: 2.7, len: 3.3 }, TGR_FA = { dn: 2.0, off: 2.35, len: 4.0 };
if (typeof ARRIVE !== 'undefined') ARRIVE.tiger = { len: TGR_CM.len, there: true, shot: [[0, [1.24, 440, 220]], [TGR_CM.a, [1.3, 452, 226]], [TGR_CM.up, [1.62, 476, 246]], [TGR_CM.len - 0.1, [1.62, 476, 246]], [TGR_CM.len + 0.4, null]],
  // only grass, and the wind in it. Then there's some of it that doesn't move with the rest. Then it looks at you
  keys: [[0, 'gone', 0], [TGR_CM.a - 0.012, 'gone', 0], [TGR_CM.a, 'creep', 0], [TGR_CM.b, 'creep', 0], [TGR_CM.b + 0.2, 'hide', 0.18], [TGR_CM.up - 0.2, 'hide', 0], [TGR_CM.up + 0.16, 'idle', 0.34], [TGR_CM.len, 'idle', 0]], at: (v, s) => ({ dx: Math.round(118 * (1 - tgrS(TGR_CM.a, TGR_CM.b, s))), dy: 0, alpha: 1 }),
  cues: [[0.05, () => Sfx.play('tgrWind', 0, { L: 1.4 })], ...[0, 1, 2, 3].map(i => [TGR_CM.a + 0.1 + i * 0.32, () => Sfx.play('tgrRus', 0, { L: 0.24, g: 0.45 + 0.1 * i })]), [TGR_CM.up - 0.12, () => Sfx.play('tgrGrowl', 0, { L: 0.7, g: 0.9 })]] };
// it looks at you, and it goes down into the grass. Its color goes, and then the wind has the stripes too
if (typeof FALL !== 'undefined') FALL.tiger = { len: TGR_FA.len, lie: 0, shot: [[0.3, null], [1.1, [1.5, 462, 246]], [TGR_FA.len, [1.42, 452, 240]]], at: (v, s) => { v.tgFa = clamp((s - TGR_FA.off) / 1.3, 0, 1); return { dx: 0, dy: 0, alpha: s >= TGR_FA.dn + 0.02 ? 0 : 1 }; },
  keys: [[0, 'hurt', 0.05, 'out'], [0.42, 'hurt', 0], [0.95, 'look', 0.4], [1.45, 'look', 0], [TGR_FA.dn, 'hide', 0.46], [TGR_FA.len, 'hide', 0]], cues: [[0.5, () => Sfx.play('tgrHuff', 0, { g: 0.7 })], [1.5, () => Sfx.play('tgrGrowl', 0, { L: 0.6, g: 0.4, k: 0.86 })], [1.62, () => Sfx.play('tgrRus', 0, { L: 0.5, g: 0.8 })], [TGR_FA.off, (V, v, t) => { Sfx.play('tgrWind', 0, { L: 1.5, g: 1.2 }); tgrCut(v.x + 20, v.y - 20, t + 0.1, 26, { a: 190, fan: 50, sp: 130, w: 150, h: 40, g: 26, wind: 90, seed: 7, life: 1.6 }); }]] };

// ================================================================ what it sounds like
Object.assign(SOUNDS, {
  tgrRus(S, t, o = {}) { const g = o.g == null ? 1 : o.g, L = o.L || 0.3, k = o.k || 1; S.noise(t, L, { filter: 'bandpass', f0: 2600 * k, f1: 4600 * k, q: 0.7, gain: 0.17 * g, attack: L * 0.35 }); S.noise(t, L * 0.8, { filter: 'highpass', f0: 5200 * k, f1: 7400, gain: 0.07 * g, attack: L * 0.3 }); S.debris(t, Math.round(26 * L), L, 2400, 6800, 0.09 * g); },
  tgrWind(S, t, o = {}) { const g = o.g || 1, L = o.L || 1.2; S.noise(t, L, { filter: 'bandpass', f0: 420, f1: 760, q: 0.7, gain: 0.16 * g, attack: L * 0.45 }); S.noise(t + 0.1, L * 0.9, { filter: 'highpass', f0: 3200, f1: 4600, gain: 0.05 * g, attack: L * 0.5 }); },
  tgrGrowl(S, t, o = {}) { const g = o.g == null ? 1 : o.g, L = o.L || 0.5, k = o.k || 1; S.scrape(t, { dur: L, f0: 128 * k, f1: 92 * k, q: 3.4, gain: 0.95 * g, flutter: 27 * k, peak: 0.35 }); S.scrape(t, { dur: L, f0: 330 * k, f1: 220 * k, q: 2.2, gain: 0.3 * g, flutter: 27 * k, peak: 0.4 }); S.tone(t, L, { type: 'sawtooth', f0: 58 * k, f1: 45 * k, gain: 0.1 * g, attack: L * 0.3 }); },
  tgrHuff(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.26, { filter: 'bandpass', f0: 760, f1: 300, q: 0.9, gain: 0.36 * g, attack: 0.02 }); S.scrape(t, { dur: 0.24, f0: 210, f1: 120, q: 3, gain: 0.5 * g, flutter: 34, peak: 0.2 }); },
  tgrOff(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 128 * k, f1: 46, dur: 0.16, gain: 0.42 * g }); S.noise(t, 0.22, { filter: 'bandpass', f0: 3000 * k, f1: 1100, q: 0.7, gain: 0.26 * g, attack: 0.008 }); S.swish(t + 0.04, { dur: 0.32, f0: 260 * k, fp: 900 * k, f1: 340, q: 1, gain: 0.24 * g, peak: 0.6 }); },
  tgrRun(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; for (const [d, a] of [[0, 1], [0.075, 0.8]]) { S.thump(t + d, { f0: 104 * k, f1: 44, dur: 0.11, gain: 0.34 * g * a }); S.noise(t + d, 0.06, { filter: 'lowpass', f0: 1100, f1: 300, gain: 0.12 * g * a, attack: 0.003 }); } },
  tgrPad(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 86, f1: 48, dur: 0.09, gain: 0.13 * g }); S.noise(t, 0.09, { filter: 'bandpass', f0: 2600, f1: 3600, q: 0.8, gain: 0.035 * g, attack: 0.02 }); },
  tgrLand(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 92, f1: 36, dur: 0.26, gain: 0.55 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1500, f1: 260, gain: 0.26 * g, attack: 0.003 }); S.debris(t + 0.03, 8, 0.26, 900, 3400, 0.1 * g); },
  tgrSlam(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.thump(t, { f0: 112 * k, f1: 32, dur: 0.36, gain: 0.72 * g }); S.burst(t, { dur: 0.024, f: 820 * k, q: 0.8, gain: 0.4 * g }); S.noise(t, 0.26, { filter: 'lowpass', f0: 2600 * k, f1: 220, q: 0.9, gain: 0.42 * g, attack: 0.002 }); for (let i = 0; i < 3; i++) S.scrape(t + 0.012 + i * 0.017, { dur: 0.13, f0: (1900 - 260 * i) * k, f1: 760, q: 2.6, gain: 0.2 * g, flutter: 70, peak: 0.2 }); },
  tgrRip(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; for (let i = 0; i < 3; i++) S.scrape(t + i * 0.015, { dur: 0.15, f0: (2500 - 340 * i) * k, f1: 880 * k, q: 2.4, gain: 0.32 * g, flutter: 76, peak: 0.16 }); S.noise(t, 0.13, { filter: 'bandpass', f0: 3400 * k, f1: 1300, q: 0.9, gain: 0.3 * g, attack: 0.002 }); S.thump(t, { f0: 170 * k, f1: 62, dur: 0.12, gain: 0.36 * g }); },
  tgrDrag(S, t, o = {}) { const L = o.L || 0.4; S.noise(t, L, { filter: 'bandpass', f0: 1500, f1: 800, q: 0.7, gain: 0.3, attack: 0.03 }); S.scrape(t, { dur: L, f0: 300, f1: 180, q: 1.6, gain: 0.34, flutter: 19, peak: 0.3 }); S.debris(t, 9, L, 800, 3600, 0.1); },
  // the big one
  tgrStill(S, t, o = {}) { const L = o.L || 0.9; S.noise(t, L, { filter: 'bandpass', f0: 720, f1: 150, q: 0.8, gain: 0.24, attack: 0.05 }); S.noise(t, L * 0.7, { filter: 'highpass', f0: 4600, f1: 2600, gain: 0.06, attack: 0.04 }); },
  tgrHush(S, t, o = {}) { const L = o.L || 1.6; S.tone(t, L, { type: 'sine', f0: 41, f1: 49, gain: 0.3, attack: L * 0.6 }); S.debris(t + 0.2, 7, L * 0.8, 3000, 6000, 0.035); },
  tgrRise(S, t, o = {}) { const L = o.L || 1.7; S.scrape(t, { dur: L, f0: 62, f1: 98, q: 2, gain: 1.1, flutter: 8, peak: 0.55 }); S.noise(t, L, { filter: 'lowpass', f0: 170, f1: 420, gain: 0.34, attack: L * 0.5 }); S.noise(t, L, { filter: 'bandpass', f0: 1700, f1: 3300, q: 0.7, gain: 0.1, attack: L * 0.6 }); },
  tgrEyes(S, t) { S.ring(t, { f: 73.4, dur: 2.4, gain: 0.34, parts: [1, 1.5, 2.01, 3.02], attack: 0.04 }); S.ring(t + 0.02, { f: 1174, dur: 0.9, gain: 0.05, parts: [1, 2.76] }); S.thump(t, { f0: 70, f1: 34, dur: 0.4, gain: 0.4 }); },
  tgrBreath(S, t, o = {}) { const L = o.L || 0.9; S.noise(t, L, { filter: 'bandpass', f0: 210, f1: 520, q: 0.7, gain: 0.5, attack: L * 0.4 }); S.scrape(t, { dur: L, f0: 84, f1: 60, q: 3, gain: 0.8, flutter: 21, peak: 0.5 }); },
  tgrComes(S, t, o = {}) { const L = o.L || 3; S.noise(t, L, { filter: 'lowpass', f0: 130, f1: 420, gain: 0.34, attack: L * 0.6 }); S.noise(t, L, { filter: 'bandpass', f0: 1100, f1: 2800, q: 0.6, gain: 0.1, attack: L * 0.7 }); S.scrape(t, { dur: Math.min(1.1, L), f0: 104, f1: 70, q: 2.8, gain: 1, flutter: 24, peak: 0.25 }); },
  tgrFoot(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 66, f1: 27, dur: 0.34, gain: 0.7 * g }); S.thump(t + 0.09, { f0: 58, f1: 26, dur: 0.28, gain: 0.5 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 500, f1: 120, gain: 0.24 * g, attack: 0.01 }); },
  tgrPast(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.62, f0: 210 * k, fp: 1300 * k, f1: 260, q: 0.9, gain: 0.46, peak: 0.64 }); S.noise(t + 0.06, 0.5, { filter: 'bandpass', f0: 2100 * k, f1: 4200 * k, q: 0.7, gain: 0.14, attack: 0.3 }); },
  tgrWhip(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.noise(t, 0.16, { filter: 'bandpass', f0: 4200 * k, f1: 1200, q: 0.8, gain: 0.42 * g, attack: 0.002 }); S.thump(t, { f0: 148 * k, f1: 48, dur: 0.2, gain: 0.5 * g }); S.debris(t, 14, 0.24, 1800, 6400, 0.15 * g); S.burst(t, { dur: 0.016, f: 1500 * k, q: 1, gain: 0.32 * g }); },
  tgrRoar(S, t) { S.scrape(t, { dur: 1.15, f0: 236, f1: 120, q: 1.5, gain: 1.25, flutter: 33, peak: 0.22 }); S.scrape(t + 0.02, { dur: 1.05, f0: 620, f1: 300, q: 1.6, gain: 0.6, flutter: 41, peak: 0.24 }); S.tone(t, 1.1, { type: 'sawtooth', f0: 118, f1: 62, gain: 0.2, attack: 0.09 }); S.noise(t, 1.1, { filter: 'bandpass', f0: 980, f1: 420, q: 0.7, gain: 0.34, attack: 0.08 }); },
  tgrGone(S, t) { S.noise(t, 1.7, { filter: 'bandpass', f0: 520, f1: 1150, q: 0.6, gain: 0.3, attack: 0.14 }); S.noise(t, 1.5, { filter: 'highpass', f0: 2600, f1: 5200, gain: 0.15, attack: 0.1 }); S.debris(t, 30, 1.2, 2200, 7000, 0.1); },
});
if (typeof ART !== 'undefined' && ART.tiger) ART.tiger.stepSfx = 'tgrPad';
