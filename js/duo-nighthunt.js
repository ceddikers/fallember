'use strict';
// NIGHT HUNT (Tess and Celestia), staged for the pair kit (js/pairkit.js, docs/plan/89-pair-moves-storm.md; the fight and the climax made again
// 2026-12-27). Celestia puts the moon out and carries its light in her lantern. The enemies are never thrown about: her low light throws their
// shadows out long over the forest floor, Tess nails the shadows down with arrows, and the bodies can't get away from them. When the light walks
// round them they're dragged round after it. Then the moon itself is hauled down behind the trees, its shadow makes a bow of it, and the arrow takes
// their shadows clean off them, down a road through miles of forest to the lake at the end. When the shadows come back, they land.

// ---------------------------------------------------------------- the clock (seconds from the scene's start)
const NHT = {
  land: 1.62, here: 1.95, say1: 2.3, say2: 3.02, lift: 3.42, out: 3.62, dark: 4.12, title: 3.72, off: 4.3,
  // pinned: the lantern opened, the arrows in the shadows (a1 ..), the light walking round, two of them tearing loose, the one through all three
  wood: 4.62, crack: 5.0, a1: 5.9, a2: 6.25, chg: 6.68, a3: 7.06, a4: 7.44, walk: 7.72, pop: 7.94, mid: 8.62, a5: 8.96, rip1: 9.5, rip2: 9.66, drop: 9.74,
  a6: 10.42, a7: 10.98, low: 11.22, perch: 11.52, aim: 11.7, big: 12.42, exit: 13.3,
  // the moon hauled down, and the bow made of it
  climb: 13.5, rope: 13.94, heave: [14.2, 14.7, 15.25], full: 15.75,
  whip: [15.85, 15.99, 16.13, 16.25, 16.37, 16.51], say3: 16.0, fold: 16.75, shade: 16.65, bow: 17.45,
  grab: 17.4, say4: 17.47, pull: [17.85, 18.35, 18.87], taut: 19.12,
  // let go: through the tree (take) and their shadows with it, them standing there without; beside it; behind it; the lake; the shadows home again
  loose: 20.0, take: 20.2, bare: 20.6, chase: 21.5, lane: 23.05, crane: 23.45, burst: 24.85, wave: 25.3, back: 26.4, home: 27.1, slam: 27.55,
  // the road again, its trees standing up; and the two of them
  over: 28.62, shut: 29.6, after: 30.5, finish: 32.8,
};
// ---------------------------------------------------------------- colours: the night, from black to moonlight; the moon's own; the bark; Tess's green
const NHW_N = ['#03050c', '#070c1a', '#0d172c', '#142542', '#1f385c', '#335479', '#4f7799', '#7aa3b8', '#afd0d5', '#dff0ea'];
const NHW_M = ['#0b1426', '#182740', '#2b4364', '#4a6c8e', '#7399b0', '#a2c3cc', '#d6e9e4'];
const NHW_LEAF = ['#1a2c22', '#2f5238', '#5d8a58', '#a9cf94'];
const NHW_WOOD = ['#05070e', '#0e1626', '#1c2c44', '#34506e', '#6f97ae'];
const nhwC = i => Duo.hex(NHW_N[i < 0 ? 0 : i > 9 ? 9 : i | 0]);
// a level 0 .. 9.99 of the night, its steps broken by the dither
const nhwTone = (v, x, y, d = 0.7) => { const k = v + (bayer(x, y) - 0.5) * d; return NHW_P[k < 0 ? 0 : k > 9 ? 9 : k | 0]; };
const NHW_P = Uint32Array.from(NHW_N, c => (0xff000000 | (parseInt(c.slice(5, 7), 16) << 16) | (parseInt(c.slice(3, 5), 16) << 8) | parseInt(c.slice(1, 3), 16)) >>> 0);
const nhwK = (T, a, b) => clamp((T - a) / (b - a), 0, 1);

// ---------------------------------------------------------------- painting the wood: brightness first (0 .. 1), so the same trees can be shown dark and lit
const NHW_W = 656, NHW_H = 376;          // the stage and 8 px round it
// a trunk into V (its own brightness; -1 where there's nothing). x: its middle at the floor, w: how thick, y1: where it stands, y0: its top
function nhwTrunk(V, x, w, y0, y1, lo, hi, seed, o = {}) {
  const lean = o.lean || 0, side = o.side == null ? 1 : o.side, fl = o.flare == null ? 0.8 : o.flare;
  for (let y = Math.max(0, y0); y < Math.min(NHW_H, y1 + 6); y++) {
    const d = y1 - y, hw = w / 2 * (1 + fl * Math.exp(-Math.max(0, d) / (w * 0.55 + 3))) * (o.taper ? lerp(1, o.taper, clamp(d / (y1 - y0), 0, 1)) : 1), cx = x + lean * d + (Duo.nz(y * 0.03 + seed, seed * 1.7) - 0.5) * w * 0.34;
    for (let X = Math.floor(cx - hw - 2); X <= Math.ceil(cx + hw + 2); X++) {
      if (X < 0 || X >= NHW_W) continue; const edge = hw + (Duo.nz(y * 0.16 + seed * 3, X > cx ? 7 : 3) - 0.5) * Math.min(4, w * 0.12), u = (X - cx) / edge; if (u < -1 || u > 1) continue; if (y > y1 + 4 * (1 - u * u) + 3 * Duo.nz(X * 0.2, seed)) continue;
      const g = Duo.nz(u * (2 + w * 0.09) + seed * 5 + Duo.nz(y * 0.02, seed) * 2, y * 0.045 + seed), p = Duo.nz(u * w * 0.2 + seed, y * 0.13), c = Math.abs(g - 0.5) < 0.05 + 0.02 * p ? 0.4 : 1;
      let v = (0.3 + 0.36 * u * side + 0.4 * (g - 0.35) + 0.2 * (p - 0.5)) * c; if (u * side > 0.82) v = 0.75 + 0.25 * p; if (u * side < -0.86) v = 0.1; V[y * NHW_W + X] = lo + (hi - lo) * clamp(v, 0, 1);
    }
  }
}
// a hanging bough of needles from (x, y) out to one side: strokes that droop, lit along the top
function nhwBough(V, x, y, len, dir, lo, hi, seed) {
  const n = Math.round(len / 3); for (let i = 0; i < n; i++) {
    const k = i / n, bx = x + dir * len * k, by = y + len * 0.3 * k * k + (Duo.nz(k * 6, seed) - 0.5) * 5, L = (7 + 15 * Math.sin(Math.min(1, k * 1.25 + 0.12) * Math.PI)) * (0.7 + 0.6 * hash2(i, seed, 1));
    for (let s = 0; s < L; s++) { const t = s / L, X = Math.round(bx + dir * s * 0.4 + (hash2(i, seed, 2) - 0.5) * 3), Y = Math.round(by + s * (0.75 + 0.3 * t)); for (let w = 0; w < (t < 0.55 ? 3 : 2); w++) { const XX = X + w; if (XX >= 0 && XX < NHW_W && Y >= 0 && Y < NHW_H) V[Y * NHW_W + XX] = lo + (hi - lo) * clamp(0.85 - t * 0.9 + (hash2(i, s >> 2, seed) - 0.5) * 0.35, 0, 1); } }
  }
}
// a clump of fern at (x, y): bent fronds, each a row of leaflets
function nhwFern(V, x, y, s, lo, hi, seed) {
  for (let f = 0; f < 9; f++) { const a = (f / 8 - 0.5) * 2.3 + (hash2(f, seed, 5) - 0.5) * 0.3, L = s * (0.75 + 0.4 * hash2(f, seed, 6)); for (let k = 0; k < L; k++) { const t = k / L, X = x + Math.sin(a) * k * (0.9 + 0.3 * t), Y = y - Math.cos(a) * k * (1 - 0.55 * t * t) * 0.9, w = Math.round((1 - t) * s * 0.2 * (k % 3 === 0 ? 0.3 : 1)); for (let j = -w; j <= w; j++) { const XX = Math.round(X + j), YY = Math.round(Y + Math.abs(j) * 0.6); if (XX >= 0 && XX < NHW_W && YY >= 0 && YY < NHW_H) V[YY * NHW_W + XX] = lo + (hi - lo) * clamp(0.55 + 0.5 * t - Math.abs(j) * 0.1 + (hash2(k, f, seed) - 0.5) * 0.3, 0, 1); } } }
}
const NHW_MAP = {};
// a brightness map as a picture: level = a + b * v
const nhwPic = (name, map, a, b, d = 0.7) => Duo.still(name, NHW_W, NHW_H, (put, D) => { const V = map(); for (let y = 0; y < NHW_H; y++) for (let x = 0; x < NHW_W; x++) { const v = V[y * NHW_W + x]; D[y * NHW_W + x] = v < 0 ? 0 : nhwTone(a + b * v, x - 8, y - 8, d); } });
// high in the trees: everything that stands in front of the sky (-1 where the sky shows)
function nhwHighMap() {
  if (NHW_MAP.high) return NHW_MAP.high; const V = new Float32Array(NHW_W * NHW_H).fill(-1);
  // the tops of the wood far below
  for (let r = 0; r < 3; r++) for (let x = 0; x < NHW_W; x++) { const p = [17, 24, 35][r], c = Math.floor(x / p), m = (c + 0.5 + (hash2(c, r, 7) - 0.5) * 0.5) * p, h = [20, 30, 40][r] * (0.5 + 0.7 * hash2(c, r, 8)), t = Math.max(0, 1 - Math.abs(x - m) / (p * 0.62)), y0 = Math.round([318, 334, 356][r] - h * t + 5 * Duo.nz(x * 0.4, r * 9)); for (let y = Math.max(0, y0); y < NHW_H; y++) V[y * NHW_W + x] = clamp([0.22, 0.13, 0.05][r] + (y - y0 < 3 ? 0.22 : 0) + 0.16 * (Duo.nz(x * 0.3, y * 0.3) - 0.5), 0, 1); }
  const T = (x, w, s, lo, hi) => nhwTrunk(V, x + 8, w, 0, 400, lo, hi, s, { side: x < 340 ? 1 : -1, flare: 0, lean: (hash2(s, 2, 4) - 0.5) * 0.05 });
  T(104, 8, 61, 0.04, 0.6); T(498, 9, 63, 0.04, 0.6); T(546, 15, 64, 0.03, 0.8); T(598, 9, 65, 0.04, 0.6); T(632, 38, 66, 0.02, 1);
  for (let i = 0; i < 10; i++) nhwBough(V, 120 + i * 9, 4 + 9 * hash2(i, 1, 34), 34 + 20 * hash2(i, 2, 34), i % 2 ? 1 : -1, 0.02, 0.5, i + 80);
  for (let i = 0; i < 22; i++) { const x = 470 + 190 * hash2(i, 1, 35); nhwBough(V, x, 4 + 60 * hash2(i, 2, 35) * (x - 440) / 210, 36 + 34 * hash2(i, 3, 35), i % 2 ? 1 : -1, 0.02, 0.6, i + 110); }
  for (let i = 0; i < 9; i++) nhwBough(V, 520 + 130 * hash2(i, 1, 36), 190 + 70 * hash2(i, 2, 36), 30 + 26 * hash2(i, 3, 36), i % 2 ? 1 : -1, 0.02, 0.6, i + 140);
  nhwTrunk(V, 30, 92, 0, 420, 0.02, 1, 67, { side: 1, flare: 0 });
  for (let i = 0; i < 16; i++) nhwBough(V, -6 + 120 * hash2(i, 1, 37), 6 + 74 * hash2(i, 2, 37), 40 + 30 * hash2(i, 3, 37), i % 3 ? 1 : -1, 0.02, 0.62, i + 170);
  return (NHW_MAP.high = V);
}
// the branch the two of them stand on, by itself, so it can bend: 300 x 110, its root at (0, 40), its top at y 30 where they stand
const NHW_BR = { x: 52, y: 174, w: 300, h: 112 };
function nhwBranchPic(g) {
  return Duo.still('nhwBr' + g, NHW_BR.w, NHW_BR.h, (put, D) => {
    const a = [0.1, 0.5, 0.9, 1.3][g], b = [2.2, 3.6, 5.2, 7][g], W = NHW_BR.w, limb = (x0, y0, x1, y1, w0, w1, bow, s) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= L; i++) { const k = i / L, cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k + bow * Math.sin(k * Math.PI) + (Duo.nz(k * 9, s) - 0.5) * 3, r = lerp(w0, w1, k ** 0.8) * (0.9 + 0.3 * Duo.nz(k * 14, s + 9)) + (Math.sin(k * 21 + s) > 0.93 ? 1.5 : 0); for (let y = Math.floor(cy - r); y <= cy + r; y++) { const u = (y + 0.5 - cy) / r, n = Duo.nz(cx * 0.07 + s, y * 0.5), gr = Math.abs(Duo.nz(cx * 0.05, u * 2.4 + s * 3) - 0.5) < 0.06; let v = 0.52 - 0.5 * u + 0.4 * (n - 0.5); if (u < -0.72) v = 0.86 + 0.2 * n; if (gr) v *= 0.4; if (u > 0.75) v = 0.06; put(cx, y, nhwTone(a + b * clamp(v, 0, 1), cx | 0, y, 0.6)); } } };
    const tuft = (x, y, n, s, dir) => { for (let i = 0; i < n; i++) { const an = 0.55 + 1.5 * hash2(i, s, 1), L = 7 + 13 * hash2(i, s, 2), X = x + dir * (i / n) * 26, Y = y + (hash2(i, s, 3) - 0.5) * 4; for (let k = 0; k < L; k++) { const t = k / L, px = X + dir * Math.cos(an) * k, py = Y + Math.sin(an) * k * 0.9; put(px, py, nhwTone(a + b * clamp(0.8 - t * 0.7 + (hash2(i, 4, s) - 0.5) * 0.4, 0, 1), px | 0, py | 0, 0.6)); put(px + 1, py, nhwTone(a + b * clamp(0.6 - t * 0.6, 0, 1), px | 0, py | 0, 0.6)); } } };
    limb(96, 44, 150, 78, 4, 1.4, 6, 3); tuft(118, 62, 16, 11, 1); tuft(136, 72, 14, 12, 1); limb(-4, 42, 250, 33, 14, 4, 5, 1); limb(236, 34, 296, 14, 4, 1.2, 4, 2); limb(206, 38, 252, 62, 3, 1, 4, 5);
    tuft(222, 36, 18, 13, 1); tuft(246, 30, 18, 14, 1); tuft(268, 22, 16, 15, 1); tuft(228, 50, 14, 16, 1); tuft(182, 44, 12, 17, 1); tuft(60, 52, 10, 18, -1);
    for (let i = 0; i < 60; i++) { const x = 8 + 210 * hash2(i, 1, 41), h = 2 + 3 * hash2(i, 2, 41); for (let k = 0; k < h; k++) put(x + (hash2(i, 3, 41) - 0.5) * k, 46 - 14 * (1 - x / 260) - 0 + k + 4, nhwTone(a + b * 0.3, x | 0, k, 0.5)); }          // (moss hanging under it)
  });
}
// how far the branch is bent, and the y of its top at x
const nhwBend = T => { let b = 0; for (const t of [NHT.land, NHT.here]) if (T > t) b += 5 * Math.exp(-(T - t) * 6) * Math.cos((T - t) * 22); if (T > NHT.off) b -= 6 * Math.exp(-(T - NHT.off) * 5) * Math.cos((T - NHT.off) * 20); for (const t of [NHT.climb + 0.4, NHT.climb + 0.43]) if (T > t) b += 5 * Math.exp(-(T - t) * 6) * Math.cos((T - t) * 22); if (T > NHT.grab) { const p = nhwPull(T); b += 9 * p; if (T > NHT.loose) b -= 14 * Math.exp(-(T - NHT.loose) * 7) * Math.cos((T - NHT.loose) * 26); } return b; };
function nhwBranch(q, T, g) {
  const c = nhwBranchPic(g), b = nhwBend(T), n = 10; if (Math.abs(b) < 0.4) { q.drawImage(c, NHW_BR.x, NHW_BR.y); return; }
  for (let x = 0; x < NHW_BR.w; x += n) { const k = x / NHW_BR.w; q.drawImage(c, x, 0, n, NHW_BR.h, NHW_BR.x + x, NHW_BR.y + Math.round(b * k * k * 1.6), n, NHW_BR.h); }
}
const nhwOn = (x, T) => { const k = clamp((x - NHW_BR.x) / NHW_BR.w, 0, 1); return Math.round(nhwBend(T) * k * k * 1.6); };
// the sky behind it all
const nhwSkyPic = () => Duo.still('nhwSky', NHW_W, NHW_H, (put, D) => {
  for (let y = 0; y < NHW_H; y++) for (let x = 0; x < NHW_W; x++) { const m = Duo.fbm(x * 0.011 + 4, y * 0.02 + 2); let v = 1.15 + 0.9 * (y / NHW_H) + 1.3 * (m - 0.5); D[y * NHW_W + x] = nhwTone(v, x, y, 0.8); }
  for (let i = 0; i < 70; i++) put(hash2(i, 1, 51) * NHW_W, hash2(i, 2, 51) * 250, nhwC(i % 7 ? 4 : 6));
  // far trunks in the mist
  const V = new Float32Array(NHW_W * NHW_H).fill(-1); for (let i = 0; i < 26; i++) nhwTrunk(V, 6 + i * 26 + 14 * hash2(i, 1, 52), 3 + 5 * hash2(i, 2, 52), 0, 420, 0, 1, i + 200, { flare: 0, lean: (hash2(i, 3, 52) - 0.5) * 0.04 }); for (let i = 0; i < V.length; i++) if (V[i] >= 0) D[i] = nhwTone(0.7 + 1.1 * V[i] + 0.5 * ((i / NHW_W | 0) / NHW_H), i % NHW_W, i / NHW_W | 0, 0.6);
});

// ---------------------------------------------------------------- the moon
const NHW_MN = 240;
function nhwMoonMap() {
  if (NHW_MAP.moon) return NHW_MAP.moon; const N = NHW_MN, V = new Float32Array(N * N), seas = [[-0.34, -0.36, 0.36, 0.3], [0.12, -0.5, 0.26, 0.2], [0.34, -0.14, 0.24, 0.26], [-0.56, 0.1, 0.24, 0.38], [0.02, 0.12, 0.22, 0.15], [0.6, -0.42, 0.14, 0.19], [-0.2, 0.44, 0.24, 0.14], [0.5, 0.26, 0.15, 0.2]];
  const pits = [[0.12, 0.7, 0.1], [-0.18, 0.06, 0.09], [-0.52, -0.04, 0.05], [0.38, 0.5, 0.13], [0.62, 0.1, 0.08], [-0.44, 0.62, 0.11], [0.74, -0.1, 0.07], [0.18, 0.4, 0.07], [0.8, 0.24, 0.07], [0.66, 0.5, 0.09], [0.5, -0.66, 0.08], [0.72, -0.5, 0.05], [0.86, -0.02, 0.045], [0.56, 0.68, 0.06]]; for (let i = 0; i < 64; i++) { const a = hash2(i, 1, 61) * TAU, r = Math.sqrt(hash2(i, 2, 61)) * 0.96; pits.push([Math.cos(a) * r, Math.sin(a) * r, 0.018 + 0.045 * hash2(i, 3, 61) ** 2]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, r2 = u * u + v * v; if (r2 > 1.02) { V[j * N + i] = -1; continue; } const z = Math.sqrt(Math.max(0, 1 - r2)), U = u * (1 + 0.2 * (1 - z)), W = v * (1 + 0.2 * (1 - z)), n = Duo.fbm(U * 5 + 20, W * 5 + 20);
    let k = 0.66 + 0.24 * (n - 0.5) + 0.1 * (Duo.nz(U * 22, W * 22 + 9) - 0.5) - 0.3 * (1 - z) ** 2 + 0.05 * (u - v); let sea = 0; for (const s of seas) { const d = Math.hypot((U - s[0]) / s[2], (W - s[1]) / s[3]) + (Duo.fbm(U * 7 + s[0] * 9, W * 7) - 0.5) * 0.9; sea = Math.max(sea, clamp((1.05 - d) * 5, 0, 1)); } k -= 0.25 * sea;
    for (let p = 0; p < 2; p++) { const s = pits[p], dx = U - s[0], dy = W - s[1], d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); if (d > s[2]) k += 0.2 * Math.max(0, Duo.nz(a * 5 + 30, p * 9) - 0.45) * 2.2 * Math.max(0, 1 - (d - s[2]) / 0.6); }
    for (const s of pits) { const dx = U - s[0], dy = W - s[1], sq = Math.max(0.35, z), d = Math.hypot(dx / (Math.abs(s[0]) > 0.6 ? sq * 0.8 + 0.2 : 1), dy) / s[2]; if (d > 1.25) continue; const l = (dx * 0.8 - dy * 0.6) / s[2]; if (d < 0.78) k += -0.1 - 0.3 * l; else k += (d < 1.05 ? 0.12 : 0.04) + 0.22 * l; }
    V[j * N + i] = clamp(k, 0.02, 1);
  }
  return (NHW_MAP.moon = V);
}
// The moon at (cx, cy), R across half of it. c: how far the shadow has slid over from the left (-1 none .. 1 all). o: dark (0 .. 1: how much of the
// shadowed side still shows), bend, sq (its horns pulled in, as a bow's), hot (0 .. 1: brighter), hz
function nhwMoon(q, name, T, cx, cy, R, c, o = {}) {
  const M = nhwMoonMap(), N = NHW_MN, P = Duo.ramp(NHW_M), dark = o.dark == null ? 1 : o.dark, bend = o.bend || 0, sq = o.sq || 1, hot = o.hot || 0, rim = nhwC(9), H = R * sq;
  Duo.cel(q, name, T, o.hz || 24, cx - R - Math.abs(bend) - 2, cy - H - 2, R * 2 + Math.abs(bend) * 2 + 4, H * 2 + 4, (x, y) => {
    const v = (y + 0.5 - cy) / H, a = v < 0 ? -v : v; if (a >= 1) return 0; const u = (x + 0.5 - cx + bend * a * a) / R, W = Math.sqrt(1 - v * v); if (u < -W || u > W) return 0; const m = M[((v + 1) * 0.5 * N | 0) * N + ((u + 1) * 0.5 * N | 0)]; if (m < 0) return 0;
    const d = u - c * W; if (d < 0 || c > 0.985) { if (dark <= 0 || bayer(x, y) >= dark) return 0; const k = m * 1.5 + (u < -W + 2.2 / R ? 0.8 : 0); return P[k > 1.05 ? 1 : 0]; }
    if (u > W - 1.6 / R && hot >= 0) return rim; const s = c <= -0.99 ? 1 : clamp(d * R / (5 + 0.13 * R) + (m - 0.6) * 0.9, 0, 1); let k = (m + hot * 0.3) * (0.22 + 0.78 * s); if (c > 0.1) k += 0.12 * clamp((u - W + 0.2) * 4, 0, 1); return Duo.tone(P, k, x, y, 0.5);
  });
}
// the mist it lights up round itself, in steps, with the trees' shapes of dark in it
function nhwHalo(q, name, T, cx, cy, R, r, a) {
  if (a <= 0.02) return; cx = Math.round(cx / 6) * 6; cy = Math.round(cy / 6) * 6; r = Math.round(r / 6) * 6; Duo.cel(q, name, T, 10, cx - r, cy - r, r * 2, r * 2, (x, y, t) => { const d = Math.hypot(x - cx, y - cy); if (d > r) return 0; const k = Math.min(1, 1 - (d - R) / (r - R)), m = 0.5 + 0.7 * (Duo.nz(x * 0.022 + t * 0.14, y * 0.042 + 7) - 0.5), v = a * (k * k * 3.4 + 1.8 * k * (m - 0.5) * 2) + (bayer(x, y) - 0.5) * 0.8; return v < 0.5 ? 0 : nhwC(1.6 + Math.min(3.4, v)); });
}
// ---------------------------------------------------------------- shafts of moonlight
// Into the buffer B (its corner at x0, y0): the four-sided patch P, row by row, each pixel fn(x, y, u, k): u -1 .. 1 across it, k 0 .. 1 along it
function nhwQuad(B, x0, y0, w, h, a, b, wa, wb, fn) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, P = [[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], D = B.D, bw = B.w;
  let ya = 1e9, yb = -1e9; for (const p of P) { ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); } ya = Math.max(y0, Math.floor(ya)); yb = Math.min(y0 + h - 1, Math.ceil(yb));
  for (let y = ya; y <= yb; y++) { const Y = y + 0.5; let xa = 1e9, xb = -1e9; for (let i = 0; i < 4; i++) { const p = P[i], r = P[(i + 1) % 4]; if ((p[1] <= Y) !== (r[1] <= Y)) { const X = p[0] + (Y - p[1]) / (r[1] - p[1]) * (r[0] - p[0]); if (X < xa) xa = X; if (X > xb) xb = X; } } xa = Math.max(x0, Math.round(xa)); xb = Math.min(x0 + w - 1, Math.round(xb));
    for (let x = xa; x <= xb; x++) { const rx = x + 0.5 - a[0], ry = Y - a[1], k = (rx * ux + ry * uy) / L, W = wa + (wb - wa) * k, u = (rx * nx + ry * ny) / (W || 1), c = fn(x, y, u, k); if (c) { const j = (y - y0) * bw + x - x0; if (c > D[j]) D[j] = c; } } }
}
// ---------------------------------------------------------------- arrows, and what a hit looks like
// Light knocked off something hit at (x, y), going along a: a torn flash for two drawings, then splinters of it, solid, thick at the front. s: its size
function nhwHit(q, x, y, a, s, d, seed, wide = 1.1) {
  if (d < 0 || d > 0.34) return; const F = Math.floor(d * 30);
  if (F < 3) { const n = 11, P = [], Q = []; for (let i = 0; i < n * 2; i++) { const b = i / (n * 2) * TAU, f = Math.max(0, Math.cos(b - a)), r = (i % 2 ? 0.34 : 0.6 + 0.5 * hash2(i, seed + F, 1)) * s * (0.5 + 0.9 * f * f) * [1, 1.25, 0.9][F]; P.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); Q.push([x + Math.cos(b) * r * 0.58, y + Math.sin(b) * r * 0.58]); } Duo.poly(q, P, NHW_N[F === 2 ? 5 : 7]); Duo.poly(q, Q, NHW_N[F === 2 ? 7 : 9]); }
  const e = 1 - Math.exp(-d * 11), z = 1 - nhwK(d, 0.1, 0.34); for (let i = 0; i < 10; i++) { const b = a + (hash2(i, seed, 2) - 0.5) * 2 * wide, far = s * (0.7 + 1.5 * hash2(i, seed, 3)) * e, L = s * (0.35 + 0.6 * hash2(i, seed, 4)) * z, w = (1.6 + s * 0.085 * hash2(i, seed, 5)) * z, cx = x + Math.cos(b) * far, cy = y + Math.sin(b) * far + d * d * 160 * hash2(i, seed, 6), c = Math.cos(b), n = Math.sin(b); if (w < 0.6) continue; Duo.poly(q, [[cx + c * L * 0.4, cy + n * L * 0.4], [cx - n * w, cy + c * w], [cx - c * L * 0.8, cy - n * L * 0.8], [cx + n * w, cy - c * w]], NHW_N[i % 3 === 0 ? 9 : i % 3 === 1 ? 7 : 5]); }
}
// needles and bark knocked loose, turning silver and dark as they come down
function nhwLitter(q, x, y, d, n, sp, h, seed) {
  if (d < 0 || d > 1.5) return; for (let i = 0; i < n; i++) { const a = (hash2(i, seed, 11) - 0.5) * 2, vy = h * (1.6 + 2.2 * hash2(i, seed, 12)), X = x + a * sp * (1 - Math.exp(-d * 4)) + 5 * Math.sin(d * 7 + i), Y = Math.min(y + 6 * hash2(i, seed, 13), y - vy * d * Math.exp(-d * 1.6) + 70 * d * d), f = Math.floor(d * 11 + i) % 4; if (d > 0.7 + 0.7 * hash2(i, seed, 14)) continue; Duo.rect(q, X, Y, f === 1 ? 1 : 3, f === 3 ? 2 : 1, NHW_N[f === 0 ? 8 : f === 1 ? 6 : f === 2 ? 4 : 7]); }
}
// ---------------------------------------------------------------- the wood where their shadows are nailed down
// what her light brings out of the ground: moss and leaves, from black to the brightest of it
const NHW_G = ['#04070d', '#0a131c', '#10212b', '#1a3238', '#294744', '#3f6153', '#618267', '#8da784', '#bccda8', '#e2ead0'], NHW_GP = Uint32Array.from(NHW_G, c => Duo.hex(c));
const nhwMoss = (v, x, y, d = 0.7) => { const k = v + (bayer(x, y) - 0.5) * d; return NHW_GP[k < 0 ? 0 : k > 9 ? 9 : k | 0]; };
// the two places with that ground: where it starts, its trunks [middle, how thick, where it stands, seed], and which of them is the great one
const NHW_FS = 0.42, NHW_GH = 168;          // how flat the ground lies; how many rows of it there are
const NHF = {
  pin: { n: 'pin', y: 200, gt: 4, tr: [[112, 48, 242, 401], [232, 19, 216, 402], [352, 26, 212, 403], [622, 30, 224, 404], [548, 118, 268, 405], [22, 26, 222, 407]] },
  bow: { n: 'bow', y: 262, gt: 4, tr: [[170, 14, 272, 411], [228, 18, 268, 412], [456, 17, 268, 413], [500, 22, 274, 414], [604, 112, 298, 415], [112, 15, 270, 417]] },
  home: { n: 'home', y: 222, gt: -1, tr: [[250, 13, 246, 431], [432, 14, 247, 432], [206, 22, 254, 433], [478, 21, 253, 434], [140, 34, 264, 435], [548, 36, 266, 436], [52, 60, 282, 437], [636, 64, 288, 438]] },
};
const nhwCv = (k, w = NHW_W, h = NHW_GH) => { let e = NHW_MAP['cv' + k]; if (!e) { const c = document.createElement('canvas'); c.width = w; c.height = h; e = NHW_MAP['cv' + k] = { c, g: c.getContext('2d') }; e.g.imageSmoothingEnabled = false; } return e; };
// the ground itself, how pale it is (0 .. 1): rows from the far edge to the near, everything on it bigger the nearer it is
function nhwGround() {
  if (NHW_MAP.gr) return NHW_MAP.gr; const H = NHW_GH, V = new Float32Array(NHW_W * H), set = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < NHW_W && y >= 0 && y < H) V[y * NHW_W + x] = clamp(v, 0.03, 1); };
  for (let j = 0; j < H; j++) { const k = (j + 1) / H, z = 1 / (k + 0.2); for (let i = 0; i < NHW_W; i++) { const u = (i - 328) * z * 0.0125 + 32, w = z * 1.7, n = Duo.fbm(u + 9, w + 3), m = Duo.nz(u * 6.5 + 30, j * 0.42), e = Duo.nz(u * 2.1 + 50, w * 1.8 + 8); let v = 0.3 + 0.85 * (n - 0.5) + 0.3 * (m - 0.5) + (e > 0.6 ? 0.14 : 0); if (hash2(i >> 1, j, 5) > 0.984) v += 0.12 + 0.3 * k; V[j * NHW_W + i] = clamp(v, 0.04, 0.9); } }
  // roots running over it, stones, and fallen leaves
  for (let i = 0; i < 13; i++) { let x = hash2(i, 1, 412) * NHW_W, y = 8 + 150 * hash2(i, 2, 412), a = (hash2(i, 3, 412) - 0.5) * 0.7 + (i % 2 ? Math.PI : 0); const k = y / H, L = (40 + 80 * hash2(i, 4, 412)) * (0.4 + k); for (let s = 0; s < L; s++) { a += (hash2(s >> 3, i, 5) - 0.5) * 0.16; x += Math.cos(a); y += Math.sin(a) * 0.4; const r = (1 + 3.4 * k) * (1 - s / L) + 0.6; for (let j = -r; j <= r + 1; j++) set(x, y + j, j < -r * 0.4 ? 0.8 : j < r * 0.4 ? 0.5 : j < r ? 0.24 : 0.08); } }
  for (let i = 0; i < 40; i++) { const x = hash2(i, 1, 12) * NHW_W, y = 5 + 158 * hash2(i, 2, 12), r = (2 + 8 * hash2(i, 3, 12) ** 2) * (0.35 + 0.9 * y / H); for (let b = -r * 0.62; b <= r * 0.5; b++) for (let c = -r; c <= r; c++) if ((c / r) ** 2 + (b / (r * 0.62)) ** 2 <= 1) set(x + c, y + b, 0.5 - 0.75 * (b / r) + 0.16 * (hash2(Math.round(x + c), Math.round(y + b), 3) - 0.5)); for (let c = -r; c <= r; c++) set(x + c, y + r * 0.5 * Math.sqrt(1 - (c / r) ** 2) + 1, 0.05); }
  for (let i = 0; i < 260; i++) { const y = 3 + 162 * hash2(i, 2, 13), k = y / H, x = hash2(i, 1, 13) * NHW_W, s = 1 + 2.6 * k * hash2(i, 3, 13); for (let c = -s; c <= s; c++) { set(x + c, y - c * 0.4 * (i % 2 ? 1 : -1), 0.66); if (s > 1.6) set(x + c, y - c * 0.4 * (i % 2 ? 1 : -1) + 1, 0.2); } }
  return (NHW_MAP.gr = V);
}
const nhwGroundPic = () => Duo.still('nhwGrD', NHW_W, NHW_GH, (put, D) => { const V = nhwGround(); for (let y = 0; y < NHW_GH; y++) for (let x = 0; x < NHW_W; x++) D[y * NHW_W + x] = nhwTone(0.45 + 1.75 * V[y * NHW_W + x] - 0.35 * y / NHW_GH, x, y, 0.6); });
// behind it: mist, and the far trunks with undergrowth at their feet (cut out, so the light can stand behind them)
const nhwMistPic = P => Duo.still('nhwMs' + P.n, NHW_W, P.y + 14, (put, D, W, H) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = nhwTone(0.55 + 1.5 * Duo.fbm(x * 0.012 + 4, y * 0.02 + 2) * (0.4 + 0.8 * y / H), x, y, 0.8); });
const nhwFarPic = P => Duo.still('nhwFr' + P.n, NHW_W, NHW_H, (put, D) => {
  const V = new Float32Array(NHW_W * NHW_H).fill(-1), F = P.y + 8; for (let i = 0; i < 30; i++) nhwTrunk(V, 4 + i * 22.5 + 16 * hash2(i, 1, 452), 4 + 7 * hash2(i, 2, 452), 0, F + 2 + 4 * hash2(i, 4, 452), 0, 1, i + 460, { flare: 0.5, lean: (hash2(i, 3, 452) - 0.5) * 0.09 });
  for (let x = 0; x < NHW_W; x++) { const h = 7 + 17 * Duo.fbm(x * 0.035, 3) + 5 * Duo.nz(x * 0.3, 5); for (let y = Math.round(F - h); y < F + 3; y++) V[y * NHW_W + x] = clamp(0.5 * (1 - (y - F + h) / h) + (Duo.nz(x * 0.25, y * 0.25) - 0.5) * 0.4, 0, 1); } for (let i = 0; i < 26; i++) nhwFern(V, i * 26 + 18 * hash2(i, 1, 459), F + 3, 9 + 9 * hash2(i, 3, 459), 0.1, 0.8, i + 460);
  for (let i = 0; i < V.length; i++) if (V[i] >= 0) D[i] = nhwTone(0.25 + 1.1 * V[i], i % NHW_W, i / NHW_W | 0, 0.6);
});
// the great tree: bark in long plates, knots, roots as thick as a man. k: 0 in the dark, 1 lit from the left and in front, 2 from the right
function nhwGreatBole(V, x, w, y1, k) {
  const l = k === 2 ? 0.62 : -0.62, kn = [[-0.16, 0.28, 13], [0.24, 0.66, 10], [-0.3, 0.88, 9]];
  for (let y = 0; y < Math.min(NHW_H, y1 + 18); y++) { const d = Math.max(0, y1 - y), fl = Math.exp(-d / 26), hw = w / 2 * (1 + 0.42 * fl), cx = x + 5 * Math.sin(y * 0.02); for (let X = Math.floor(cx - hw - 6); X <= cx + hw + 6; X++) {
    if (X < 0 || X >= NHW_W) continue; const e = hw + (Duo.nz(y * 0.14 + (X > cx ? 7 : 1), 4) - 0.5) * 6, u = (X - cx) / e; if (u < -1 || u > 1) continue; const lobe = Math.abs(Math.sin((u + 0.13) * 4.6)); if (y > y1 - 4 + 15 * lobe * (1 - 0.4 * u * u)) continue;
    const z = Math.sqrt(1 - u * u), a0 = Math.asin(u) * 9 + 1.5 * (Duo.nz(y * 0.02, 9) - 0.5) + 0.8 * (Duo.nz(u * 3 + 5, y * 0.05) - 0.5) + 30, f = a0 - Math.floor(a0), id = Math.floor(a0), g = Duo.nz(a0 * 2.6, y * 0.05), br = (y * 0.0125 + hash2(id, 3, 71) * 7) % 1; let t = 0.66 + 0.42 * (g - 0.5) + (f < 0.24 ? 0.2 : f > 0.74 ? -0.22 : 0) + 0.24 * (hash2(id, Math.floor(y * 0.0125 + hash2(id, 3, 71) * 7), 5) - 0.5); if (f > 0.9 || f < 0.04) t *= 0.28; else if (br < 0.03 + 0.05 * Math.abs(f - 0.5)) t *= 0.45; else if (br < 0.09) t += 0.14; t *= 1 - 0.55 * fl * (1 - lobe);
    for (const [bx, by, r] of kn) { const dx = (X - cx - bx * w) * 1.25, dy = y - (y1 - by * (y1 - 34)), q = Math.hypot(dx, dy) / r; if (q < 1) t = q < 0.42 ? 0.1 : 0.55 + 0.35 * Math.sin(q * 13) - 0.2 * dy / r; }
    const lb = k ? clamp(l * u + 0.78 * z, 0, 1) : 0.6 + 0.3 * z; V[y * NHW_W + X] = clamp(t * lb * 1.12 + (k && u * Math.sign(l) > 0.93 ? 0.3 : 0), 0.02, 1);
  } }
}
// one trunk. k 0: as it is in the dark. 1, 2: what the light picks out of it from the left, from the right
const nhwBoleBox = (P, i) => { const [x, w, y] = P.tr[i]; return [Math.max(0, Math.floor(x + 8 - w * 1.5 - 8)), Math.min(NHW_W, Math.ceil(x + 8 + w * 1.5 + 8)), Math.min(NHW_H, y + 22)]; };
const nhwBole = (P, i, k) => { const [x, w, y, s] = P.tr[i], [a, b, H] = nhwBoleBox(P, i), W = b - a; return Duo.still('nhwBo' + P.n + i + k, W, H, (put, D) => {
  const V = new Float32Array(NHW_W * NHW_H).fill(-1), great = i === P.gt; if (great) nhwGreatBole(V, x + 8, w, y + 8, k); else nhwTrunk(V, x + 8, w, 0, y + 8, 0, 1, s, { side: k === 1 ? -1 : 1, lean: (hash2(s, 1, 4) - 0.5) * 0.07 });
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const v = V[Y * NHW_W + X + a]; if (v < 0) continue; if (!k) { D[Y * W + X] = nhwTone(0.2 + 1.25 * v, X, Y, 0.5); continue; } if (great ? v > 0.1 : v > 0.42) D[Y * W + X] = nhwTone(great ? 0.6 + 7 * v : 0.6 + 6.6 * v, X, Y, 0.6); }
}); };
const nhwBoleDraw = (q, P, i, k, lean = 0) => { const [a, , H] = nhwBoleBox(P, i), c = nhwBole(P, i, k); if (Math.abs(lean) < 0.004) return q.drawImage(c, a - 8, -8); const y = P.tr[i][2]; q.save(); q.imageSmoothingEnabled = false; q.transform(1, 0, -lean, 1, y * lean, 0); q.drawImage(c, a - 8, -8); q.restore(); };
// what is nearest to us: ferns, and boughs over the top, black, sliding a little as the camera moves
const nhwNear = () => Duo.still('nhwNr', NHW_W + 80, NHW_H, (put, D, W) => {
  const V = new Float32Array(NHW_W * NHW_H).fill(-1); for (let i = 0; i < 34; i++) nhwBough(V, hash2(i, 1, 471) * NHW_W, -16 + 34 * hash2(i, 2, 471) + 26 * Math.abs(i / 17 - 1), 36 + 44 * hash2(i, 3, 471), i % 2 ? 1 : -1, 0, 0.7, i + 470);
  for (let i = 0; i < V.length; i++) if (V[i] >= 0) D[(i / NHW_W | 0) * W + i % NHW_W + 40] = nhwTone(0.2 + 1.7 * V[i], i % NHW_W, i / NHW_W | 0, 0.5);
  const U = new Float32Array(NHW_W * NHW_H).fill(-1); for (let i = 0; i < 9; i++) nhwFern(U, 6 + i * 13, 350 + 8 * (i % 3), 30 - i * 1.6 + 8 * hash2(i, 1, 48), 0.1, 0.8, i + 480); for (let i = 0; i < 9; i++) nhwFern(U, 260 + i * 15, 352 + 7 * (i % 3), 15 + i * 1.8 + 8 * hash2(i, 2, 48), 0.1, 0.8, i + 490);
  for (let y = 0; y < NHW_H; y++) for (let x = 0; x < 200; x++) { const v = U[y * NHW_W + x], v2 = U[y * NHW_W + x + 200]; if (v >= 0) D[y * W + x + 20] = nhwTone(0.1 + 1.3 * v, x, y, 0.5); if (v2 >= 0) D[y * W + x + W - 220] = nhwTone(0.1 + 1.3 * v2, x, y, 0.5); }
});
function nhwNearDraw(q, a = 1) { const c = View.camNow || { x: 320, y: 180 }, dx = clamp((320 - c.x) * 0.3, -34, 34), dy = clamp((180 - c.y) * 0.22, -14, 14); q.drawImage(nhwNear(), Math.round(-48 + dx), Math.round(-8 + dy - (1 - a) * 80)); }

// the light: where it stands on the ground (x, y), o how far the lantern is open, g how much of the shadows' length has run out, r how many times
// its height a shadow is long (null: by how near the light is), a and h the way the crack looks and half how wide it is (radians on the ground)
const nhwSide = (P, T) => { let f = 0; for (let i = -3; i <= 3; i++) f += Duo.walk(P, Math.max(NHT.wood + 1e-4, T + i * 0.03)).flip ? -1 : 1; return f / 7; };
function nhwLight(T, S) {
  if (T >= NHT.climb) return nhwMoonLight(T, S); const o = Duo.at(S, 'partner', T), f = nhwSide(S.path.partner, T), d = T - NHT.crack, k = nhwK(T, NHT.low, NHT.low + 0.5), out = nhwK(T, NHT.exit, NHT.exit + 0.16), hit = T - NHT.big;
  const op = d < 0 ? 0 : (1 + 0.55 * Math.exp(-d * 7)) * (T < NHT.crack + 0.1 ? d / 0.1 : 1) * (0.94 + 0.06 * Math.sin(T * 9)) * (1 - out);
  return { x: o.x + f * 13, y: o.y, f: 150000 + 350000 * k, o: op, g: d < 0 ? 0 : 1 + 0.16 * Math.exp(-d * 5) * Math.cos(d * 19) - Math.exp(-d * 13), r: k > 0 ? lerp(2.4, 8, k * k) : null, rm: 2.75 * (1 - nhwK(T, NHT.walk + 0.2, NHT.mid)), a: T < NHT.walk ? Math.PI - 0.22 : 0, h: T < NHT.walk ? lerp(0.1, 0.92, psEase.outb(nhwK(T, NHT.crack, NHT.crack + 0.3))) + 2.4 * nhwK(T, NHT.walk - 0.3, NHT.walk) : T > NHT.low ? lerp(3.1, 0.62, smooth(k)) + (hit > 0 ? 0.1 * Math.exp(-hit * 4) : 0) : 4 };
}
const nhwBright = (L, x, y) => { const dx = x - L.x, dz = (y - L.y) / NHW_FS; return L.o / (1 + (dx * dx + dz * dz) / L.f); };
// the ground as the light shows it, repainted a few times a second
function nhwLitGround(P, T, L) {
  const e = nhwCv('lit' + P.n), k = Math.floor(T * 30); if (e.k === k) return e.c; e.k = k; const V = nhwGround(), B = Duo.buf(NHW_W, NHW_H), D = B.D, bw = B.w, o = L.o, f = L.f;
  for (let j = 0; j < NHW_GH; j++) { const dz = (j + P.y - L.y) / NHW_FS, z2 = dz * dz, r = j * bw, g = j * NHW_W; for (let i = 0; i < NHW_W; i++) { const dx = i - 8 - L.x, d2 = dx * dx + z2, I = o / (1 + d2 / f) + 0.3 * o / (1 + d2 / 1500), v = V[g + i], q = 0.45 + v * (1.1 + 8 * I) + 2.3 * I + (BAYER4[(j & 3) * 4 + ((i) & 3)] / 16 - 0.47) * 0.75; D[r + i] = NHW_GP[q < 0 ? 0 : q > 9 ? 9 : q | 0]; } }
  B.g.putImageData(B.im, 0, 0, 0, 0, NHW_W, NHW_GH); e.g.clearRect(0, 0, NHW_W, NHW_GH); e.g.drawImage(B.c, 0, 0, NHW_W, NHW_GH, 0, 0, NHW_W, NHW_GH); return e.c;
}
// how somebody's shadow lies: F their feet, H their height. n: the arrow holding it down, { h: how far up it, x, y, tree }. st: how hard they're pulling.
// Gives strips, from the feet to the head: [from, to (up them), where that starts, which way their width goes, which way their height goes, on the tree or not]
function nhwLay(F, H, L, P, n, st, sd, T) {
  const dx = F[0] - L.x, dz = (F[1] - L.y) / NHW_FS, D = Math.hypot(dx, dz) || 1, ux = dx / D, uz = dz / D, G = P.tr[P.gt], tx = G[0] - G[1] * 0.46; let r = L.r == null ? Math.max(L.rm || 0, clamp(0.95 + D / 118, 1.1, 2.75)) : L.r; r = Math.min(r, (L.r == null ? 236 : 900) / H) * L.g;
  const b = [ux * r, uz * NHW_FS * r], a = [uz, -ux * NHW_FS], C = { a, b, F, H, hT: 1e9, S: [] }; if (r <= 0.02) return C;
  if (ux > 0.1 && F[0] < tx + 20) { const yy = F[1] + b[1] / b[0] * (tx - F[0]); if (yy > G[2] - 34 && yy < G[2] + 26) { C.hT = Math.max(0.5, (tx - F[0]) / b[0]); C.s = P.n === 'pin' ? 2.7 : clamp((tx - L.x) / Math.max(30, F[0] - L.x), 1, 1.95); C.wy = clamp(yy, G[2] - 12, G[2] + 9); } }
  const onTree = C.hT < H, hT = Math.min(H, C.hT), fl = n && !n.tree && n.h * H < hT ? n : null, N = 13, wall = [G[0] - 6 + (P.n === 'pin' ? [0, -21, -9] : [0, -21, 21])[sd % 3], C.wy], sw = onTree ? (n && n.tree && n.h * H > hT + 3 ? (C.wy - n.y) / (n.h * H - hT) : C.s) : 0;
  const at = h => { if (h <= hT) { if (!fl) return [F[0] + b[0] * h, F[1] + b[1] * h]; const hn = fl.h * H; return h < hn ? [lerp(F[0], fl.x, h / hn), lerp(F[1], fl.y, h / hn)] : [fl.x + b[0] * (h - hn), fl.y + b[1] * (h - hn)]; } return [wall[0], wall[1] - (h - hT) * sw]; };
  C.at = at; C.onTree = onTree; for (let i = 0; i < N; i++) { const h0 = H * i / N, h1 = H * (i + 1) / N, cut = h0 < hT && h1 > hT ? [[h0, hT], [hT + 0.01, h1]] : [[h0, h1]]; for (const [p, q] of cut) {
    const w = p > hT, A = at(p), Q = at(q), m = (p + q) / 2, wv = (1.1 + 2.6 * st) * Math.sin(T * (7 + 9 * st) + m * 0.13 + sd * 2) * (m / H) * (w ? 0.5 : 1), pn = n ? 1 - (0.2 + 0.42 * st) * Math.exp(-(((m - n.h * H) / (H * 0.17)) ** 2)) : 1, aa = w ? [(P.n === 'pin' ? 0.98 : Math.min(0.62, 0.42 * C.s)) * pn, 0] : [a[0] * pn, a[1] * pn]; C.S.push([p, q, [A[0] + (w ? wv : a[0] * wv), A[1] + (w ? 0 : a[1] * wv)], aa, [(Q[0] - A[0]) / (q - p), (Q[1] - A[1]) / (q - p)], w]); } }
  return C;
}
// the strips of it drawn (tree: the ones on the tree, or the ones on the ground), from their picture st
function nhwLayDraw(g, C, st, flip, tree, col = '#000000') {
  if (!st || !st.w) return; const c = Duo.tinted(st, col), sc = st.sc || 1, f = flip ? -1 : 1; for (const [p, q, O, A, B, w] of C.S) { if (w !== tree) continue; const s0 = clamp((-st.oy - q) / sc, 0, st.h), s1 = clamp((-st.oy - p) / sc, 0, st.h); if (s1 - s0 < 0.2) continue; const L = (s1 - s0) * sc; g.save(); g.imageSmoothingEnabled = false; g.transform(A[0] * f, A[1] * f, -B[0], -B[1], O[0], O[1]); g.drawImage(c, 0, s0, st.w, s1 - s0, st.ox, -L - 0.35, st.w * sc, L + 0.7); g.restore(); }
}
// which arrow holds enemy k's shadow at T (the last one in it that's still standing)
const nhwHeld = (S, k, T) => { let r = null; for (const n of S.mem.nails) if (n.k === k && T >= n.t0 && T < n.t1) r = n; return r; };
const nhwStrain = (S, k, T) => { const n = nhwHeld(S, k, T); if (!n) return 0; const d = T - n.t0; return clamp(0.25 + d * 0.9, 0, 1) * (0.72 + 0.28 * Math.sin(T * 13 + k * 2)); };
const nhwCast = (S, k, T, P, L) => { const o = S.J.at(k, T), J = S.J.of(k); return nhwLay([o.x, o.y - 1], J.tall, L, P, nhwHeld(S, k, T), nhwStrain(S, k, T), k, T); };
// the ground: dark, then what's lit of it, with the bars of the trunks and everybody's shadow cut out of the light
function nhwGroundDraw(q, T, S, P, L) {
  q.drawImage(nhwGroundPic(), -8, P.y); if (L.o <= 0.02) return; const M = nhwCv('mk'), E = nhwCv('en'), X = nhwCv('tm'), m = M.g, e = E.g, x = X.g, far = 1500; for (const g of [m, e, x]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, NHW_W, NHW_GH); g.translate(8, -P.y); }
  const way = a => [L.x + Math.cos(a) * far, L.y + Math.sin(a) * far * NHW_FS];
  P.tr.forEach(([tx, w, ty], i) => { if (P.n === 'bow' && i === P.gt && L.x > tx - 70) return; const dx = tx - L.x, dz = (ty - L.y) / NHW_FS, D = Math.hypot(dx, dz), r = w * 0.52; if (D < r + 3) return; const a = Math.atan2(dz, dx), h = Math.asin(Math.min(0.96, r / D)); for (const [k, al] of [[1.32, 0.45], [0.92, 1]]) { const hh = h * k, p = b => [L.x + Math.cos(b) * D * 0.99, L.y + Math.sin(b) * D * 0.99 * NHW_FS]; m.globalAlpha = al; Duo.poly(m, [p(a - hh), way(a - hh), way(a), way(a + hh), p(a + hh)], '#000'); } m.globalAlpha = 1; });
  if (L.h < 3) { const a0 = L.a + L.h, a1 = L.a + TAU - L.h, R = [[L.x, L.y]]; for (let i = 0; i <= 14; i++) R.push(way(lerp(a0, a1, i / 14))); Duo.poly(m, R, '#000'); }
  if (P.n !== 'bow' || T < NHT.take || T > NHT.slam) S.J.each(k => { const v = nhwV(S.foes[k]); if (!v || v.alpha === 0 || S.K.hides(k, T)) return; const C = nhwCast(S, k, T, P, L); nhwLayDraw(e, C, v.st, v.flip, false); });
  for (const w of ['actor', 'partner']) { if (S.K.hides(w, T)) continue; const o = Duo.at(S, w, T), v = nhwV(nhwUnit(S, w)); if (!v || !v.st || o.up > 60 || w === 'partner' && T < NHT.climb) continue; const C = nhwLay([o.x, o.y - 1], 48, L, P, null, 0, 5, T); if (o.up > 2) { const c = C.b; for (const s of C.S) { s[2][0] += c[0] * o.up; s[2][1] += c[1] * o.up; } } nhwLayDraw(e, C, v.st, v.flip, false); }
  // the tear round each arrow: the light coming through
  e.globalCompositeOperation = 'destination-out'; for (const n of S.mem.nails) if (!n.tree && P.n === 'pin' && T >= n.t0 && T < n.t1) Duo.poly(e, nhwRent(n, T, S), '#000'); e.globalCompositeOperation = 'source-over';
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(nhwLitGround(P, T, L), 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(M.c, 0, 0); x.drawImage(E.c, 0, 0); q.drawImage(X.c, -8, P.y); q.save(); q.globalAlpha *= 0.62; q.drawImage(E.c, -8, P.y); q.restore();
}
// the hole an arrow makes in a shadow, pulled long towards the one who's pulling
function nhwRent(n, T, S) {
  const d = T - n.t0, o = S.J.at(n.k, T), a = Math.atan2((o.y - n.y) / NHW_FS, o.x - n.x), st = nhwStrain(S, n.k, T), R = (d < 0.12 ? 15 - d * 50 : 7 + 3 * st), P = []; for (let i = 0; i < 18; i++) { const b = i / 18 * TAU, f = Math.max(0, Math.cos(b - a)), r = R * (i % 2 ? 0.5 : 0.9 + 0.5 * hash2(i, n.id, 7)) * (1 + (1.1 + 1.6 * st) * f ** 3); P.push([n.x + Math.cos(b) * r, n.y + Math.sin(b) * r * (n.tree ? 1 : 0.55)]); } return P;
}
// the light in the mist behind the trees, in steps: brighter where a bank of mist hangs, darker between them
function nhwGlow(q, T, P, L, up = 26, R = 210) {
  if (L.o <= 0.03) return; const cx = Math.round(L.x / 8) * 8, cy = Math.round((L.y - up) / 6) * 6; Duo.cel(q, 'nhwGl' + P.n, T, P.n === 'home' ? 10 : 15, cx - R * 1.35, -8, R * 2.7, P.y + 14, (x, y, t) => { const dx = (x - cx) / 1.35, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy); if (d > R) return 0; const k = 1 - d / R, bank = 0.68 * Duo.nz(x * 0.021 + 40 + t * 0.35, y * 0.062 + 7) + 0.32 * Duo.nz(x * 0.055 - t * 0.5, y * 0.15 + 21), v = L.o * (k * k * 4.6 + 3.8 * k * (bank - 0.44) + 0.9 * k) + (bayer(x, y) - 0.5) * 0.9; return v < 0.55 ? 0 : nhwC(1.4 + Math.min(5.2, v)); }, { ph: 0.5 });
}
// a trunk with the light on it; the great one has their shadows climbing it
function nhwBoleLit(q, T, S, P, i, L, lean = 0) {
  const [x, w, y] = P.tr[i]; nhwBoleDraw(q, P, i, 0, lean); if (L.o <= 0.05) return; const I = nhwBright(L, x, y), dx = L.x - x, back = y > L.y + 6, edge = clamp(Math.abs(dx) / (w * 0.9), 0, 1), al = v => Math.min(1, Math.ceil(v * 5) / 5), on = Math.min(1, I * 1.5);
  const wide = P.n === 'pin' && T > NHT.low + 0.05 && (i === 2 || i === P.gt); if (i !== P.gt && !wide) { q.save(); if (dx < w * 0.8) { q.globalAlpha = al(on * (dx < 0 ? 1 : 1 - edge)); nhwBoleDraw(q, P, i, 1, lean); } if (dx > -w * 0.8) { q.globalAlpha = al(on * (dx > 0 ? 1 : 1 - edge)); nhwBoleDraw(q, P, i, 2, lean); } q.restore(); return; }
  const X = nhwCv('tr', NHW_W, NHW_H), g = X.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, NHW_W, NHW_H); g.translate(8, 8); nhwBoleDraw(g, P, i, dx < 0 ? 1 : 2, lean); g.globalCompositeOperation = 'destination-out';
  if (wide) { g.setTransform(1, 0, 0, 1, 0, 0); { const M = nhwHugeMap(T, S), h = Math.round(S.mem.wall[1] + 12); g.drawImage(M, 0, 0, NHW_W, h, -4, 4, NHW_W, h); g.drawImage(M, 0, h, NHW_W, 82, -4, h + 4, NHW_W, 136); } g.globalAlpha = 1; if (T >= NHT.big && T < NHT.big + 0.055) { g.globalCompositeOperation = 'source-in'; g.fillStyle = NHW_N[2]; g.fillRect(0, 0, NHW_W, NHW_H); g.globalCompositeOperation = 'destination-over'; g.fillStyle = NHW_N[8]; } g.globalCompositeOperation = 'source-over'; }
  else if (dx < 0 && S.mem.shades !== 0 && !(P.n === 'bow' && T > NHT.take)) { S.J.each(k => { const v = nhwV(S.foes[k]); if (!v || v.alpha === 0 || S.K.hides(k, T)) return; const C = nhwCast(S, k, T, P, L); if (!C.onTree) return; g.globalAlpha = 0.94; nhwLayDraw(g, C, v.st, v.flip, true); g.globalAlpha = 1; }); g.globalCompositeOperation = 'source-over'; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; q.save(); q.globalAlpha = al(on * 1.15); q.drawImage(X.c, -8, -8); q.restore();
}

// ---------------------------------------------------------------- arrows, and what a hit on a shadow looks like
// a piece of torn shadow: thick at (x, y), running out along a, curling; black, with the moon along one side of it
function nhwRag(q, x, y, a, L, w, curl, edge = 5, body = 0, seed) {          // (seed: one flying loose. It keeps its shape, and it's torn off at that end too)
  if (L < 3 || w < 0.7) return; const n = 8, A = [], B = [], C = [], E = [], sx = seed == null ? Math.round(x + a * 40) : seed; w *= 0.5; L *= 1.36; let X = x, Y = y, b = a; for (let i = 0; i <= n; i++) { const k = i / n, r = w * (i === n ? 0.1 : (1 - 0.78 * k) * (0.45 + 1.1 * hash2(i, sx, 71)) * (seed == null ? 1 : i ? i === 1 ? 0.75 : 1 : 0.12)), s = Math.sin(b), c = Math.cos(b); A.push([X - s * r, Y + c * r]); B.unshift([X + s * r, Y - c * r]); C.push([X + s * r * 0.15, Y - c * r * 0.15]); E.push([X + s * (r - 1.3), Y - c * (r - 1.3)]); X += c * L / n; Y += s * L / n; b += curl * 1.5 / n * (0.3 + 1.4 * k) + (hash2(i, sx, 72) - 0.5) * 0.7; }
  Duo.poly(q, [...A, ...B], NHW_N[body]); Duo.poly(q, [...C, ...B], NHW_N[Math.max(1, edge - 2)]); if (w > 2.4) Duo.poly(q, [...E, ...B], NHW_N[edge + 1]);
}
// where a shadow has been opened: what was under it, lit up all at once, the edge of it torn, going back down the way light goes, from the outside in
function nhwShine(q, x, y, a, s, d, seed, flat) {
  if (d < 0 || d > 0.42) return; const Tq = Math.floor(d * 24) / 24, R = s * (1.05 + 1.1 * (1 - Math.exp(-Tq * 26))), rx = Math.ceil(R * 1.5), ry = Math.ceil(R * flat * 1.15), k = 1 - smooth(clamp((Tq - 0.05) / 0.37, 0, 1)), sg = Math.sign(Math.cos(a) || 1), C = flat > 0.8 ? NHW_P : NHW_GP, cx = x + sg * R * 0.22; Duo.cel(q, 'nhwSh' + seed, d, 24, Math.round(cx - rx), Math.round(y - ry), rx * 2, ry * 2, (X, Y) => { const u = (X - cx) / rx, v = (Y - y) / ry, r = Math.sqrt(u * u + v * v), n = Duo.nz(X * 0.09 + seed, Y * 0.17 + seed), g = Duo.nz(X * 0.31 + 5, Y * 0.5 + seed), e = (0.82 + 0.5 * (n - 0.5) + 0.22 * (g - 0.5)) * (0.4 + 0.6 * k) - r; if (e < 0) return 0; const t = 9.4 * k * (0.5 + 1.1 * e) + 2.6 * (g - 0.4) + 1.6 * (n - 0.5) + (bayer(X, Y) - 0.5) * 0.9 + (e < 0.035 ? 2 : 0); return t < 2.2 ? 0 : C[Math.min(9, t | 0)]; });
}
// Nailed: their shadow comes up off the ground with them, a black skin of it stretched from the arrow to their feet, folds running to the arrow, and it splits. After that it lies
// there tight for as long as they pull. n: the arrow
function nhwSkin(q, n, T, S) {
  if (n.tree || n.big || T < n.t0 || T >= n.t1 + 0.3) return; const hz = 24, Tq = Math.floor(T * hz) / hz, d = Math.max(0.01, Tq - n.t0), off = T > n.t1 ? clamp((T - n.t1) / 0.3, 0, 1) : 0, o = S.J.at(n.k, Math.min(Tq, n.t1 - 0.01)), st = off ? 1 : nhwStrain(S, n.k, Tq), ax = n.x + (off ? (o.x - n.x) * off * 0.7 : 0), ay = n.y + 1, bx = o.x + Math.sign(n.x - o.x) * 6, by = o.y, dx = bx - ax, W = Math.abs(dx); if (W < 16) return; const tall = Math.min(1.5, S.J.of(n.k).tall / 74), up = d < 0.07 ? d / 0.07 : 1, H = ((n.k === 1 && n.t0 < NHT.walk ? 38 : 54) * tall * up * Math.exp(-Math.max(0, d - 0.07) * 5.2) + (9 + 9 * st + 17 * (off ? 1 - off : nhwK(Tq, n.t1 - 0.34, n.t1) ** 2)) * Math.min(1, W / 50)) * (1 - 0.6 * off) * (off ? 1 + 0.8 * Math.sin(off * Math.PI) : 1), pre = off ? 1 : nhwK(Tq, n.t1 - 0.34, n.t1) ** 2, rip = clamp((d - 0.04) / 0.3, 0, 1) * Math.exp(-Math.max(0, d - 0.4) * 5) * 0.5 + 0.34 * pre + off * 0.42, s = n.id * 13 + 1, x0 = Math.floor(Math.min(ax, bx)) - 4, y0 = Math.floor(Math.min(ay, by) - H * 1.35) - 2, w = Math.ceil(W) + 8, h = Math.ceil(Math.max(ay, by)) + 8 - y0, sg = Math.sign(dx);
  Duo.cel(q, 'nhwSk' + n.id, T, hz, x0, y0, w, h, (X, Y) => {
    const t = (X - ax) / dx; if (t < 0 || t > 1) return 0; const p = Math.sin(Math.PI * Math.pow(t, 0.74)), g = lerp(ay, by, t), wob = Duo.nz(X * 0.07 + s, Tq * 9), top = H * p * (0.72 + 0.62 * wob), v = (g - Y) / Math.max(1, top); if (v > 1 || Y > g + 3 + 4 * p) return 0; const edge = (1 - v) * top, a = Duo.nz(X * 0.06 + s, v * 2.6 + s), b = Duo.nz(X * 0.19 + s, v * 5 + 3), hole = a * 0.7 + b * 0.3 - (1 - rip) + 0.22 - (v < 0.12 ? 0.3 : 0); if (rip > 0.02 && hole > 0) return 0; const rim = rip > 0.02 && hole > -0.045, f = Math.sin(v * (13 + 9 * p) + 5 * a + sg * t * 3) * 0.5 + 0.5; if (edge < 1.6) return nhwC(d < 0.16 ? 9 : 7); if (rim) return nhwC(d < 0.2 ? 8 : 5); const k = 0.15 + 4.2 * f ** 9 * smooth(clamp((b - 0.36) * 4, 0, 1)) * (0.4 + 0.9 * v) + (edge < 4 ? 1.6 : 0) + (d < 0.12 ? 1 : 0) + (bayer(X, Y) - 0.5) * 0.8; return nhwC(clamp(k, 0, 6)); });
}
// a shadow torn at (x, y), d seconds ago: a flat flash of light through the hole, then black rags of it thrown up. a: the way it's knocked. on: how flat the thing it lies on is (1 a wall)
function nhwTear(q, x, y, a, s, d, seed, flat = 0.5, n0 = 9, from = 0) {
  if (d < 0 || d > 0.6) return; const F = Math.floor(d * 30); if (!from && s < 38) nhwShine(q, x, y, a, s, d, seed, flat); if (F < 0) { const n = 15, P = [], Q = [], ca = Math.cos(a); for (let i = 0; i < n; i++) { const b = i / n * TAU, l = 1 + 1.1 * Math.max(0, Math.cos(b) * Math.sign(ca || 1)), r = (0.45 + 0.5 * hash2(i, seed + F, 1)) * s * [0.9, 1.15, 0.8][F] * l; P.push([x + Math.cos(b) * r * 1.2, y + Math.sin(b) * r * flat]); Q.push([x + Math.cos(b) * r * 0.74, y + Math.sin(b) * r * 0.55 * flat]); } Duo.poly(q, P, NHW_N[F === 2 ? 4 : 6]); Duo.poly(q, Q, NHW_N[F === 2 ? 6 : 9]); }
  const e = 1 - Math.exp(-d * 8), z = 1 - nhwK(d, 0.16, 0.6); for (let i = 0; i < n0; i++) { const h = (i + hash2(i, seed, 2)) / n0, b = -Math.PI / 2 + (h - 0.5) * 2.7 + Math.cos(a) * 0.35, far = from + s * (0.3 + 1.7 * hash2(i, seed, 3)) * e, L = s * (0.6 + 0.5 * hash2(i, seed, 4)) * (0.3 + 0.7 * z), w = Math.min(L * 0.32, 3 + s * 0.26 * (0.5 + hash2(i, seed, 5))) * z; nhwRag(q, x + Math.cos(b) * far * 1.1, y + Math.sin(b) * far * 0.9 + d * d * 110, b + d * 3 * (h - 0.5), L, w, (hash2(i, seed, 6) - 0.5) * 2, i % 3 ? 4 : 6); }
}
// A shadow getting loose from an arrow, d seconds ago: nothing's hit and there's no light in it. The black goes back to whoever was pulling in long strips, close over the ground, and the earth the arrow stood in comes up
function nhwRip(q, n, T, S) {
  const d = T - n.t1; if (d < 0 || d > 0.55) return; const o = S.J.at(n.k, n.t1), to = Math.sign(o.x - n.x) || 1, W = Math.abs(o.x - n.x), z = 1 - nhwK(d, 0.16, 0.55), e = 1 - Math.exp(-d * 9); for (let i = 0; i < 6; i++) { const h = hash2(i, n.id, 151), b = hash2(i, n.id, 152), far = (0.12 + 0.75 * h) * Math.max(40, W) * e, L = (24 + 30 * b) * (0.45 + 0.55 * z); nhwRag(q, n.x + to * far, n.y - 1 - (6 + 26 * h) * Math.sin(Math.min(1, d * 2.6) * Math.PI) * (0.4 + b), (to > 0 ? 0 : Math.PI) - to * (0.25 + 0.7 * b) * (1 - d * 1.6), L, (11 + 9 * b) * z, to * (b - 0.4) * 1.6, 4, 0, i * 5 + n.id * 17); }
  for (let i = 0; i < 12; i++) { const h = hash2(i, n.id, 153), v = 70 + 130 * hash2(i, n.id, 154), x = n.x - to * (h - 0.25) * 90 * d * 2, y = n.y - v * d + 420 * d * d, r = (1.4 + 3 * hash2(i, n.id, 155)) * (1 - d * 1.2); if (y < n.y + 3 && r > 0.7) Duo.chunk(q, x, y, r, d * 11 + i, NHW_WOOD, i + n.id); }
}
// one of her arrows in the air, its point at (x, y), flying along a; a wedge of cut light behind it. s: its size
function nhwShot(q, x, y, a, tr = 44, s = 1.35) {
  const c = Math.cos(a), n = Math.sin(a), at = (k, m) => [x - c * k * s - n * m * s, y - n * k * s + c * m * s]; if (tr) { const R = tr / s; Duo.poly(q, [at(8, -4), at(8, 4), at(8 + R, 0)], NHW_N[4]); Duo.poly(q, [at(6, -2.6), at(6, 2), at(6 + R * 0.7, 0)], NHW_N[6]); Duo.poly(q, [at(4, -1.4), at(4, 1), at(4 + R * 0.4, 0)], NHW_N[8]); }
  Duo.poly(q, [at(2, -1.7), at(2, 1.7), at(25, 1.7), at(25, -1.7)], NHW_N[1]); Duo.poly(q, [at(2, -1), at(2, 1), at(24, 1), at(24, -1)], NHW_N[7]); Duo.poly(q, [at(-8, 0), at(3, -4.4), at(1, 0), at(3, 4.4)], NHW_N[2]); Duo.poly(q, [at(-6.6, 0), at(2, -3.4), at(1, 0)], NHW_N[9]); Duo.poly(q, [at(-6.6, 0), at(2, 3.4), at(1, 0)], NHW_N[6]); Duo.poly(q, [at(16, 0), at(27, -5), at(22, 0)], NHW_LEAF[3]); Duo.poly(q, [at(16, 0), at(27, 5), at(22, 0)], NHW_LEAF[1]);
}
// an arrow standing in a shadow: it bends towards whoever is pulling, its tail still shaking from the hit
function nhwNail(q, n, T, S) {
  const d = T - n.t0; if (d < 0 || T >= n.t1) return; const o = S.J.at(n.k, T), st = nhwStrain(S, n.k, T), to = Math.sign(o.x - n.x) || 1, L = n.big ? 86 : 31, w = n.big ? 3.4 : 1.6, sh = 0.5 * Math.exp(-d * 6) * Math.sin(d * 62), bend = (n.big ? 0.06 : 0.62) * st * to * -Math.sign(Math.sin(n.a) || -1) * 0.9 + sh * (n.big ? 0.12 : 1), P = [], m = 7; let x = n.x, y = n.y, a = n.a; P.push([x, y, a]); for (let i = 0; i < m; i++) { a += bend / m; x += Math.cos(a) * L / m; y += Math.sin(a) * L / m; P.push([x, y, a]); }
  const side = (r, f = 0, t = m) => P.slice(f, t + 1).map(p => [p[0] - Math.sin(p[2]) * r, p[1] + Math.cos(p[2]) * r]), band = (r0, r1, c, f, t) => Duo.poly(q, [...side(r0, f, t), ...side(r1, f, t).reverse()], c);
  // the shadow drawn up round it in folds
  if (!n.tree) for (let i = 0; i < 4; i++) { const b = Math.atan2(-9 - 4 * i, to * (5 + i * 5 * (0.5 + st))), l = (9 + 7 * st) * (1 - i * 0.12) * Math.min(1, d * 9); nhwRag(q, n.x + to * i * 4 - 3, n.y + 1.5 - i * 0.4, b, l, 3.2, to * 0.8, 5); }
  band(-w - 1, w + 1, NHW_N[1]); band(-w, w, NHW_N[6]); band(n.a > -Math.PI / 2 && n.a < Math.PI / 2 ? -w : 0, n.a > -Math.PI / 2 && n.a < Math.PI / 2 ? 0.2 : w, NHW_N[8]);
  const e = P[m], c = Math.cos(e[2]), s = Math.sin(e[2]), F = (k, r) => [e[0] + c * k - s * r, e[1] + s * k + c * r], z = n.big ? 2.3 : 1.15; Duo.poly(q, [F(-12 * z, 0), F(-1 * z, -4.8 * z), F(4 * z, -4 * z), F(1, 0), F(4 * z, 4 * z), F(-1 * z, 4.8 * z)], NHW_LEAF[0]); Duo.poly(q, [F(-10 * z, 0), F(-1 * z, -3.8 * z), F(3 * z, -3.2 * z), F(0, 0)], NHW_LEAF[3]); Duo.poly(q, [F(-10 * z, 0), F(-1 * z, 3.8 * z), F(3 * z, 3.2 * z), F(0, 0)], NHW_LEAF[2]);
}
// an arrow pulled out by it: flicked up and away, end over end, slowly enough to be seen, and down on the ground
function nhwLoose(q, n, T) { const d = T - n.t1; if (d < 0 || d > 0.95 || n.gone) return; const s = n.to || 1, e = Math.min(d, 0.6), x = n.x + s * 118 * e, y = n.y - 14 - 215 * e + 372 * e * e, a = d < 0.6 ? n.a + s * d * 15.4 : s > 0 ? 0.12 : Math.PI - 0.12, c = Math.cos(a), k = Math.sin(a); if (d > 0.8 && Math.floor(T * 30) % 2) return; nhwShot(q, x + c * -17, y + k * -17, a + Math.PI, 0, 1.45); }
// Tess's bough in it, bending as she comes and goes. 0: hers. 1: the one she hangs from
const NHW_ST = [326, 207, 25];          // where the stone is, how high its top
const NHW_LB = [{ x: 104, y: 112, w: 200, tree: 0, top: 26, a: [3.4, 0.2] }, { x: 346, y: 84, w: 130, tree: 2, top: 26, a: [3, 0.3] }];
const nhwLimbPic = (i, g) => { const B = NHW_LB[i], W = B.w; return Duo.still('nhwLm' + i + g, W, 84, (put) => {
  const a = [0.2, 0.5][g], b = [2.2, 6.2][g], limb = (x0, y0, x1, y1, w0, w1, bow, s) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let j = 0; j <= L; j++) { const k = j / L, cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k + bow * Math.sin(k * Math.PI) + (Duo.nz(k * 9, s) - 0.5) * 3, r = lerp(w0, w1, k ** 0.8) * (0.9 + 0.3 * Duo.nz(k * 14, s + 9)); for (let y = Math.floor(cy - r); y <= cy + r; y++) { const u = (y + 0.5 - cy) / r, n = Duo.nz(cx * 0.07 + s, y * 0.5); let v = 0.45 + 0.42 * u * (g ? 1 : -1) + 0.4 * (n - 0.5); if (u * (g ? 1 : -1) > 0.62) v = 0.86 + 0.2 * n; if (Math.abs(Duo.nz(cx * 0.05, u * 2.4 + s * 3) - 0.5) < 0.06) v *= 0.4; put(cx, y, nhwTone(a + b * clamp(v, 0, 1), cx | 0, y, 0.6)); } } };          // (lit from under, by the lantern)
  const tuft = (x, y, n, s, dir) => { for (let j = 0; j < n; j++) { const an = 0.55 + 1.5 * hash2(j, s, 1), L = 6 + 12 * hash2(j, s, 2), X = x + dir * (j / n) * 24, Y = y + (hash2(j, s, 3) - 0.5) * 4; for (let k = 0; k < L; k++) { const t = k / L, px = X + dir * Math.cos(an) * k, py = Y + Math.sin(an) * k * 0.9; put(px, py, nhwTone(a + b * clamp(0.3 + t * 0.5 + (hash2(j, 4, s) - 0.5) * 0.4, 0, 1), px | 0, py | 0, 0.6)); put(px + 1, py, nhwTone(a + b * clamp(0.15 + t * 0.3, 0, 1), px | 0, py | 0, 0.6)); } } };
  const z = W / 200; limb(W * 0.4, 36, W * 0.62, 62, 3.4, 1.2, 5, 3 + i); tuft(W * 0.52, 52, 13, 11 + i, 1); limb(-4, 34, W * 0.86, 28, 11 * Math.sqrt(z), 3, 4, 1 + i); limb(W * 0.8, 29, W - 4, 15, 3, 1, 3, 2 + i); tuft(W * 0.74, 31, 15, 13 + i, 1); tuft(W * 0.84, 24, 13, 14 + i, 1); tuft(W * 0.16, 42, 9, 18 + i, -1); tuft(W * 0.6, 34, 9, 19 + i, 1);
}); };
const NHW_SAG = [[[NHT.crack - 0.12, 6], [NHT.walk + 0.28, -7], [NHT.perch, 6], [NHT.big - 0.06, -6], [NHT.exit, -8]], [[NHT.mid - 0.22, 7], [NHT.a5 - 0.05, -3], [NHT.drop, -8]]];
const nhwSag = (i, T) => { let b = 0; for (const [t, k] of NHW_SAG[i]) if (T > t) b += k * Math.exp(-(T - t) * 4.6) * Math.cos((T - t) * 19); return b; };
const nhwLimbOn = (i, x, T) => { const B = NHW_LB[i], k = clamp((x - B.x) / B.w, 0, 1); return nhwSag(i, T) * k * k * 1.5; };
function nhwLimb(q, T, S, i, L) {
  // (the one she hung from comes away with her: it swings down on its bark and stays there, its end on the ground)
  if (i === 1 && T > NHT.drop) { const B = NHW_LB[1], d = T - NHT.drop, r = d < 0.42 ? 1.5 * (d / 0.42) ** 2.2 : 1.5 - 0.2 * Math.exp(-(d - 0.42) * 6) * Math.abs(Math.sin((d - 0.42) * 16)), I = Math.min(1, Math.ceil(nhwBright(L, B.x, NHF.pin.y + 10) * 4) / 5) * (T > NHT.low ? 0 : 1); q.save(); q.imageSmoothingEnabled = false; q.translate(B.x + 6, B.y + 26); q.rotate(r); q.drawImage(nhwLimbPic(1, 0), -6, -26); if (I > 0.05) { q.globalAlpha *= I; q.drawImage(nhwLimbPic(1, 1), -6, -26); } q.restore(); return; }
  const B = NHW_LB[i], n = 10, I = nhwBright(L, B.x + B.w * 0.5, NHF.pin.y + 10), dr = (c, al) => { q.save(); q.globalAlpha *= al; for (let x = 0; x < B.w; x += n) q.drawImage(c, x, 0, n, 84, B.x + x, Math.round(B.y + nhwLimbOn(i, B.x + x, T)), n, 84); q.restore(); }; dr(nhwLimbPic(i, 0), 1); const al = Math.min(1, Math.ceil(I * 1.15 * 5) / 5); if (al > 0.05) dr(nhwLimbPic(i, 1), al);
}
// the stone she gets up on with the light
const nhwStonePic = () => Duo.still('nhwStn', 84, 46, (put) => { for (let y = 0; y < 46; y++) for (let x = 0; x < 84; x++) { const u = (x - 42) / 40, top = 8 + 17 * u * u + 5 * (Duo.nz(x * 0.13, 4) - 0.5) + (u > 0.3 ? 5 : 0); if (Math.abs(u) > 1 || y < top || y > 44 - 5 * u * u + 2 * Duo.nz(x * 0.3, 8)) continue; const n = Duo.fbm(x * 0.07 + 3, y * 0.11 + 5), cr = Math.abs(Duo.nz(x * 0.09 + 7, y * 0.07 + 2) - 0.5) < 0.03; let v = y - top < 3 ? 5.4 + n * 2 : 0.9 + 2.2 * n - 1.2 * (y - top) / 36; if (Math.abs(u) > 0.9 && y - top < 14) v = 5; if (cr) v = 0.5; put(x, y, y - top < 5 && n > 0.45 ? nhwMoss(v, x, y, 0.6) : nhwTone(v, x, y, 0.6)); } });
// her eyes in the dark, where the light catches them
function nhwEyes(q, T, S) {
  const N = NHT; if (T < N.wood + 0.2 || T > N.walk || (T * 1.3) % 1.9 > 1.78) return; const L = nhwLight(T, S), o = Duo.at(S, 'actor', T), v = nhwV(S.a.actor); if (!v) return; const p = Duo.pose(S, 'actor', T, v.art), x = o.x + (o.flip ? -1 : 1) * (3 + (p.lean || 0)), y = o.y - o.up - 33 + (p.drop || 0); for (const e of [0, 4]) { Duo.rect(q, x + e, y, 2, 2, '#b8f07c'); Duo.rect(q, x + e - 1, y, 1, 1, '#4c7a3a'); }
}
// leaves and dust hanging in the light, and stirred by it when it comes
function nhwMotes(q, T, S, P, L) {
  if (L.o < 0.1) return; for (let i = 0; i < 46; i++) { const h = hash2(i, 1, 71), z = hash2(i, 2, 71), x = ((h * 700 + T * (6 + 10 * z)) % 700) - 30, y = P.y - 60 + 150 * z - ((T * (4 + 7 * hash2(i, 3, 71)) + 60 * h) % 60) + 5 * Math.sin(T * 1.7 + i), I = nhwBright(L, x, y + 30); if (I < 0.22) continue; const f = Math.floor(T * 6 + i) % 4, c = NHW_N[I > 0.6 ? 8 : I > 0.4 ? 7 : 5]; Duo.rect(q, x, y, f === 1 ? 1 : z > 0.6 ? 3 : 2, f === 2 ? 2 : 1, c); }
}
// feet that won't be moved ploughing the ground: a furrow and what it throws up
function nhwSkid(q, T, S, k, t0, t1) {
  if (T < t0 || T > t1 + 0.5) return; for (let i = 0; i < 9; i++) { const t = t0 + (t1 - t0) * i / 9, d = T - t; if (d < 0 || d > 0.4) continue; const a = S.J.at(k, t), b = S.J.at(k, t + 0.03), v = Math.hypot(b.x - a.x, b.y - a.y) / 0.03; if (v < 30) continue; for (const s of [-1, 1]) { const h = hash2(i, k + s, 33), X = a.x + s * 17 + (h - 0.5) * 12 - Math.sign(b.x - a.x) * -d * 40, Y = a.y - 30 * h * d * 6 * (1 - d * 2.4), z = (2 + 3.4 * h) * (1 - d * 2); if (z > 0.8) Duo.chunk(q, X, Y, z, T * 6 + i, NHW_WOOD, i * 3 + s); } }
}

// ---------------------------------------------------------------- the lantern set down on the ground: the wood behind them lights up like a wall, and their shadows stand on it as tall as the trees
// the wall: trunk against trunk, [middle, how thick, how far its face is in front of the next], round, lit from the left
const NHW_WT = Array.from({ length: 19 }, (_, i) => [246 + i * 23 + 8 * hash2(i, 1, 501), 25 + 10 * hash2(i, 2, 501), Math.round((hash2(i, 3, 501) - 0.5) * 9)]);
const nhwWallPic = () => Duo.still('nhwWl', NHW_W, NHF.pin.y + 14, (put, D, W, H) => {
  const V = new Float32Array(NHW_W * NHW_H).fill(-1), F = NHF.pin.y + 8; NHW_WT.map((t, i) => [t, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([[x, w], i]) => nhwTrunk(V, x + 8, w, 0, F + 4, 0, 1, i + 510, { side: -1, flare: 0.35, lean: (hash2(i, 4, 501) - 0.5) * 0.05 }));
  for (let x = 0; x < W; x++) { const h = 6 + 15 * Duo.fbm(x * 0.04, 8) + 6 * Duo.nz(x * 0.3, 5); for (let y = Math.round(F - h); y < H; y++) V[y * NHW_W + x] = clamp(0.62 * (1 - (y - F + h) / h) + (Duo.nz(x * 0.25, y * 0.25) - 0.5) * 0.4, 0, 1); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = V[y * NHW_W + x], far = clamp((x - 236) / 70, 0, 1) * (1 - 0.35 * clamp((x - 560) / 90, 0, 1)); if (v < 0 || far * 1.3 < 0.12 + bayer(x, y)) continue; D[y * W + x] = nhwTone(v < 0.07 ? 1.6 : 3.9 + 1.2 * y / H + v * (3.2 + 1.1 * y / H) * (0.6 + 0.4 * far), x, y, 0.8); }
});
// how far the shadows are up it at T (0 .. 1), and how much light there is on it
const nhwUp = T => psEase.outb(nhwK(T, NHT.low + 0.06, NHT.low + 0.5)), nhwWallOn = T => T < NHT.low || T >= NHT.climb ? 0 : nhwK(T, NHT.low, NHT.low + 0.16) * (1 - nhwK(T, NHT.exit, NHT.exit + 0.14));
// what one of them casts: black, standing as it does when nothing's going on, cut down to what's in the picture, and whether it goes on four legs
function nhwLoom(S, k, v) {
  const L = S.mem.cast || (S.mem.cast = []); if (L[k]) return L[k]; let st = null; try { if (v.art.poses) st = Duo.poseSt(v, v.art.rest || 'idle'); } catch (e) { st = null; } if (!st || !st.w) st = v.st;
  const c = Duo.tinted(st, '#000000'), D = DuoFoe.px(st).im.data; let x0 = st.w, x1 = -1, y0 = st.h, y1 = -1; for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (D[(y * st.w + x) * 4 + 3] > 90) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) { x0 = y0 = 0; x1 = st.w - 1; y1 = st.h - 1; } const w = x1 - x0 + 1, h = y1 - y0 + 1, e = document.createElement('canvas'); e.width = st.w; e.height = st.h; e.getContext('2d').drawImage(c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); return (L[k] = { c: e, x: x0, y: y0, w, h, beast: w > h * 1.15 });
}
// All of their shadows, painted the once: from the ground at the foot of the wall, each as tall as it gets, a thread of light round each, drawn together until they lie across one another.
// Pinned, they hold where the arrow is, and everything above and below it goes with whoever is pulling.
function nhwHugeMap(T, S) {
  const e = nhwCv('hg', NHW_W, NHW_H), f = Math.floor(T * 60); if (e.f === f) return e.c; e.f = f; const g = e.g, N = NHT, J = S.J, up = nhwUp(T), mt = smooth(nhwK(T, N.big - 0.34, N.big - 0.04)), d = T - N.big, py = S.mem.wall[1] + 4; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, NHW_W, NHW_H); g.translate(8, 8);
  J.each(k => {
    const v = nhwV(S.foes[k]); if (!v || !v.st || !v.st.w || v.alpha === 0) return; const C = nhwLoom(S, k, v), rk = J.L.filter((l, i) => i < J.n && i !== k && (l.x < J.L[k].x || l.x === J.L[k].x && i < k)).length, side = J.n > 1 ? rk - (J.n - 1) / 2 : 0;
    const tall = (J.n > 1 ? (Math.abs(side) < 0.4 ? 164 : 140 - 10 * (rk % 2)) : 172) * Math.max(0.12, up) * (1 + 0.03 * Math.sin(T * 5 + k * 2)), x = S.mem.wall[0] + side * lerp(188, 104, mt) / Math.max(1, J.n - 1) - 8 * (1 - mt) + 4 * Math.sin(T * 6.4 + k * 2.4) * (1 - 0.4 * mt), foot = 209;
    const pull = d < 0 ? 0 : (d < 0.12 ? -0.2 * d / 0.12 : 0.03 + 0.13 * Math.sin((d - 0.12) * 9.5 + k * 1.1)), sk = d < 0 ? 0.03 * Math.sin(T * 5.2 + k * 2) : pull, yn = d < 0 ? foot : py, fx = d < 0 ? 1 : 1 + 0.05 * Math.sin(d * 17 + k), f = v.flip ? -1 : 1;
    // something that goes on four legs is up on the back two; anything else is only stretched
    const r = C.beast ? 0.2 + 0.68 * clamp(up, 0, 1.1) + 0.08 * Math.sin(T * 4.6 + k * 2.1) : 0, X0 = C.beast ? 0.8 : 0.5, hr = (C.w * X0 * Math.sin(r) + C.h * Math.cos(r)) * (C.beast ? 1.16 : 1), s = tall / hr, sx = fx * (C.beast ? (J.n > 1 ? 0.68 : 0.84) : J.n > 1 ? 0.8 : 0.9), off = C.beast ? ((X0 - 0.5) * C.w * Math.cos(r) - C.h / 2 * Math.sin(r)) * s * sx : 0;
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), yn); g.transform(f, 0, sk * f, 1, 0, 0); g.translate(off, foot - yn); g.scale(sx, C.beast ? 1.16 : 1); g.rotate(r); const put = (a, b) => g.drawImage(C.c, C.x, C.y, C.w, C.h, -C.w * X0 * s + a, -C.h * s + b, C.w * s, C.h * s);
    if (k) { g.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [-2, -2], [2, -2]]) put(a, b); g.globalCompositeOperation = 'source-over'; } put(0, 0); g.restore();
  });
  // the hole through all of them, the light behind it, and the tears that run out from it
  if (d >= 0) { const n = 20, r0 = d < 0.05 ? 46 : 19 + 5 * Math.sin(d * 9.5), P = [], [x, y] = [S.mem.wall[0] + 4, py]; for (let i = 0; i < n; i++) { const a = i / n * TAU, long = Math.abs(Math.cos(a)) * 0.9 + 0.45, r = r0 * long * (i % 2 ? 0.42 : 0.8 + 0.9 * hash2(i, 3, 502)); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } g.globalCompositeOperation = 'destination-out'; Duo.poly(g, P, '#000'); for (let i = 0; i < 7; i++) { const a = [-1.9, -1.2, -0.5, 0.35, 1.25, 1.95, 2.75][i], L = (34 + 44 * hash2(i, 4, 502)) * (1 - Math.exp(-d * 14)) * (1 + 0.14 * Math.sin(d * 9.5 + i)); nhwCrackLine(g, x, y, a, L, 5.5, i); } g.globalCompositeOperation = 'source-over'; }
  g.setTransform(1, 0, 0, 1, 0, 0); return e.c;
}
// a tear running out from (x, y): broad, bent, to a point
function nhwCrackLine(g, x, y, a, L, w, i) { const A = [], B = []; for (let j = 0; j <= 5; j++) { const k = j / 5, b = a + (hash2(i, j, 503) - 0.5) * 0.5 * k, X = x + Math.cos(b) * L * k, Y = y + Math.sin(b) * L * k, r = w * (1 - k) * (0.7 + 0.6 * hash2(j, i, 504)); A.push([X - Math.sin(a) * r, Y + Math.cos(a) * r]); B.unshift([X + Math.sin(a) * r, Y - Math.cos(a) * r]); } Duo.poly(g, [...A, ...B], '#000'); }
// the wall with them on it, each trunk's piece of them a little higher or lower than the next. For a blink as they're hit it is the other way about: them pale, the wood black
function nhwHuge(q, T, S) {
  const on = nhwWallOn(T); if (on <= 0) return; const H = NHF.pin.y + 14, M = nhwHugeMap(T, S), X = nhwCv('wl', NHW_W, H), g = X.g, flash = T >= NHT.big && T < NHT.big + 0.055; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, NHW_W, H); if (!flash) { g.drawImage(nhwWallPic(), 0, 0); g.globalCompositeOperation = 'destination-out'; }
  NHW_WT.forEach(([x, , o], i) => { const a = i ? Math.round((NHW_WT[i - 1][0] + x) / 2) + 8 : 0, b = i < NHW_WT.length - 1 ? Math.round((NHW_WT[i + 1][0] + x) / 2) + 8 : NHW_W; if (b > a) g.drawImage(M, a, 0, b - a, H - Math.abs(o), a, o, b - a, H - Math.abs(o)); });
  g.globalAlpha = 1; if (flash) { g.globalCompositeOperation = 'source-in'; g.fillStyle = NHW_N[8]; g.fillRect(0, 0, NHW_W, H); g.globalCompositeOperation = 'source-over'; }
  q.save(); q.globalAlpha *= Math.ceil(on * 5) / 5; q.drawImage(X.c, -8, -8); q.restore();
}
const NHW_SL = 0.3;          // how far a shaft of moonlight leans: this many px across for each px up
// ---------------------------------------------------------------- the moon hauled down, and the bow made of it
const NHB = { x: 340, y: 180, R: 120, rest: 216, end: 148 };          // where the moon stops, and her hand: where the light comes to it, and fully drawn
// where the string is held
function nhwHand(T) {
  let x = NHB.rest; const to = [196, 172, NHB.end]; NHT.pull.forEach((t, i) => { if (T > t) { const d = T - t, k = d < 0.2 ? 1 - (1 - d / 0.2) ** 3 : 1, a = i ? to[i - 1] : NHB.rest; x = lerp(a, to[i], k) + (i < 2 && d > 0.24 ? 4 * nhwK(d, 0.24, 0.4) : 0); } });
  if (T > NHT.taut) x += 0.8 * Math.sin(T * 46) * (T < NHT.taut + 0.25 ? 1 : 0.4); return x;
}
const nhwPull = T => T > NHT.loose ? 0 : clamp((NHB.rest - nhwHand(T)) / (NHB.rest - NHB.end), 0, 1);
// the moon: its middle, its size, how far the shadow is over it, how its horns are pulled
function nhwMoonAt(T) {
  let m = 0.05 * nhwK(T, NHT.climb, NHT.climb + 0.5); NHT.heave.forEach((t, i) => { if (T > t) { const d = T - t, a = [0.05, 0.36, 0.7][i], b = [0.36, 0.7, 1][i]; m = lerp(a, b, psEase.outb(clamp(d / 0.34, 0, 1))); } });
  const c = T < NHT.shade ? -1 : lerp(-1, 0.56, smooth(nhwK(T, NHT.shade, NHT.bow))), p = nhwPull(T), d = T - NHT.loose, ring = d > 0 ? Math.exp(-d * 9) * Math.cos(d * 44) : 0, on = smooth(nhwK(T, NHT.fold, NHT.bow));
  return { x: lerp(372, NHB.x, m) + (d > 0 ? 10 * ring : 0), y: lerp(-104, NHB.y, m), R: lerp(74, NHB.R, m), m, c: d > 0 ? lerp(0.56, 1.02, nhwK(d, 0.02, 0.2)) : c, bend: on * (8 + 28 * p) * (d > 0 ? 0 : 1) - (d > 0 ? 16 * ring : 0), sq: 1 - 0.075 * p * on, dark: T < NHT.bow - 0.1 ? 1 : 1 - Math.floor(4 * nhwK(T, NHT.bow - 0.1, NHT.bow + 0.35)) / 4 };
}
const nhwHorn = (T, s) => { const g = nhwMoonAt(T); return [g.x - g.bend + 1, g.y + s * (g.R * g.sq - 2)]; };
// the shafts, let go of the ground: from a (on the moon) to b, half as wide as wa and wb; tight: 0 a loose shaft of light .. 1 a cord of it
function nhwRays(T) {
  const g = nhwMoonAt(T), out = [], hand = [nhwHand(T), NHB.y];
  for (let i = 0; i < 6; i++) {
    const X = [88, 226, 276, 418, 468, 612][i], fat = [1, 0.42, 1.35, 0.5, 1.25, 0.6][i], top = [X + NHW_SL * 190, -14], low = [X - NHW_SL * 200, 380], s = i === 0 ? -1 : i === 5 ? 1 : [0, -0.55, -0.2, 0.2, 0.55][i], on = i === 0 || i === 5, z = Math.sqrt(1 - s * s * 0.98);
    // the end on the moon
    let a = [lerp(top[0], g.x + (on ? 0 : -0.3 * g.R * z), smooth(clamp(g.m * 1.2, 0, 1))), lerp(top[1], g.y + s * g.R * 0.97, smooth(clamp(g.m * 1.2, 0, 1)))];
    // the loose end: down on the wood, swinging out like a searchlight as the moon sinks, then round into her hand
    const spread = [168, 146, 122, 98, 74, 30][i] * D2R, t = NHT.whip[i], w = nhwK(T, t - 0.3, t), Lf = 470; let b = low; if (g.m > 0) { const k = smooth(clamp(g.m * 1.15, 0, 1)), sway = 0.1 * Math.sin(T * 5 + i * 2) * k, f = [a[0] + Math.cos(spread + sway) * Lf, a[1] + Math.sin(spread + sway) * Lf]; b = [lerp(low[0], f[0], k), lerp(low[1], f[1], k)]; }
    let wa = lerp(23, 13, clamp(g.m, 0, 1)) * fat, wb = lerp(30, 40, clamp(g.m, 0, 1)) * fat, tight = 0;          // (no two the same width or the same way apart: gaps in the needles)
    if (w > 0) { const e = w * w * (3 - 2 * w), a0 = Math.atan2(b[1] - a[1], b[0] - a[0]), h = [hand[0] - a[0], hand[1] - a[1]], a1 = Math.atan2(h[1], h[0]), L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), L1 = Math.hypot(h[0], h[1]); let da = a1 - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const an = a0 + da * e, L = lerp(L0, L1, w ** 3); b = [a[0] + Math.cos(an) * L, a[1] + Math.sin(an) * L]; tight = clamp(0.35 * w ** 2 + 0.65 * nhwK(T, t, t + 0.28), 0, 1); wa = lerp(wa, 3.2, tight ** 0.6); wb = lerp(wb, 2.6, Math.max(w ** 2 * 0.8, tight)); }
    if (!on && T > NHT.fold) { const k = nhwK(T, NHT.fold + (i - 1) * 0.05, NHT.fold + 0.3 + (i - 1) * 0.05), e = psEase.inb ? k * k : k; a = [lerp(a[0], 474, e), lerp(a[1], NHB.y, e)]; if (k >= 1) continue; }
    if (on && T > NHT.fold) a = nhwHorn(T, s); out.push({ i, a, b, wa, wb, tight, on });
  }
  return out;
}
function nhwRayDraw(q, T, R, name = 'nhwRy') {
  const L = nhwRays(T), busy = T > NHT.heave[0] && T < NHT.fold + 0.6; Duo.cel(q, name, T, busy ? 30 : 24, -8, -8, NHW_W, NHW_H, null, { paint: (g, t) => {
    const B = Duo.buf(NHW_W, NHW_H), D = B.D; D.fill(0); for (const r of L) { const k0 = r.tight; if (k0 > 0.97) continue; const al = [70, 96, 128, 168, 210, 255]; nhwQuad(B, -8, -8, NHW_W, NHW_H, r.a, r.b, r.wa, r.wb, (x, y, u, k) => {
      const a = u < 0 ? -u : u; if (a > 0.84 && k0 < 0.6 && bayer(x, y) < (a - 0.84) * 6) return 0; const st = Duo.nz(u * 2.4 + r.i * 9, k * 2 + t * 0.15), mist = k0 < 0.6 ? (1 - k0 / 0.6) * (1.9 * (0.66 * Duo.nz(x * 0.019 + 3 + t * 0.3, y * 0.05 + 11) + 0.34 * Duo.nz(x * 0.06 - t * 0.4, y * 0.13 + 5)) - 1.06) : 0, v = (0.35 + 0.75 * st) * (1 - a * 0.55) * (1 - 0.45 * k * (1 - k0)) + k0 * 0.9 + mist + (bayer(x, y) - 0.5) * 0.2; if (v < 0.12) return 0;          // (loose, it only shows where there's mist for it to fall on)
      const j = v < 0.25 ? 0 : v < 0.5 ? 1 : v < 0.75 ? 2 : v < 1 ? 3 : v < 1.3 ? 4 : 5; return Duo.hex(NHW_N[5 + Math.min(3, j >> 1) + (k0 > 0.5 && a < 0.4 ? 1 : 0)], al[j]);
    }); }
    B.g.putImageData(B.im, 0, 0, 0, 0, NHW_W, NHW_H); g.drawImage(B.c, 0, 0, NHW_W, NHW_H, -8, -8, NHW_W, NHW_H);
  } });
  for (const r of L) if (r.tight > 0.97) nhwCord(q, r.a, r.b, r.on ? 1 : 0.8, T + r.i);
}
// a cord of it, solid: dark under, light along the top, twisted
function nhwCord(q, a, b, w, T) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, f = ny < 0 ? -1 : 1, at = (k, m) => [lerp(a[0], b[0], k) + nx * m * f, lerp(a[1], b[1], k) + ny * m * f]; Duo.poly(q, [at(0, -3.6 * w), at(1, -3 * w), at(1, 3 * w), at(0, 3.6 * w)], NHW_N[3]); Duo.poly(q, [at(0, -2.4 * w), at(1, -2 * w), at(1, 2 * w), at(0, 2.4 * w)], NHW_N[6]); Duo.poly(q, [at(0, -2.4 * w), at(1, -2 * w), at(1, 0.2), at(0, 0.2)], NHW_N[8]);
  const n = Math.round(L / 9); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; Duo.poly(q, [at(k - 1.5 / L, -2 * w), at(k + 0.8 / L, -2 * w), at(k + 3.4 / L, 2 * w), at(k + 1 / L, 2 * w)], NHW_N[i % 2 ? 7 : 5]); }
}
const NHW_NK = 27;          // how much of it sticks out behind the feathers
// the arrow: x0 its nock, x1 its point. A solid thing, lit from above; light runs along it to the point. made: 0 .. 1 how much of its head has grown
function nhwGreat(q, T, x0, x1, y, made = 1, sc = 1) {
  if (x1 - x0 < 30) return; const S = sc, hl = 62 * S * made, xs = x1 - hl * 0.78, R = [9, 8, 8, 7, 6, 5, 3], n = 7;
  Duo.rect(q, x0, y - 4 * S - 1, xs - x0, 9 * S + 1, NHW_N[2]); for (let j = 0; j < n; j++) Duo.rect(q, x0, y + (j - 3.5) * S, xs - x0, Math.max(1, S), NHW_N[R[j]]);
  for (let i = 0; i < 9; i++) { const k = ((i / 9 + T * 1.7) % 1), X = lerp(x0, xs, k), w = 16 + 14 * hash2(i, 3, 91); Duo.rect(q, X, y - 1.5 * S, Math.min(w, xs - X), 2 * S, NHW_N[9]); } for (let X = x0 + 92; X < xs - 8; X += 46) { Duo.rect(q, X, y - 5 * S, 5 * S, 9 * S, NHW_N[6]); Duo.rect(q, X, y - 5 * S, 5 * S, 2 * S, NHW_N[9]); Duo.rect(q, X + 4 * S, y - 4 * S, S, 8 * S, NHW_N[3]); }
  // feathers of light
  for (const s of [1, -1]) { const F = (a, m) => [x0 + (a + NHW_NK) * S, y + s * m * S], up = s < 0; Duo.poly(q, [F(12, 3), F(-6, 19), F(28, 20), F(58, 3)], NHW_N[2]); Duo.poly(q, [F(14, 3), F(-3, 17.5), F(27, 18.5), F(54, 3)], NHW_N[up ? 7 : 4]); if (up) Duo.poly(q, [F(-3, 17.5), F(1, 14), F(30, 15), F(27, 18.5)], NHW_N[9]); for (let i = 0; i < 6; i++) Duo.poly(q, [F(16 + i * 7, 3), F(17.4 + i * 7, 3), F(3 + i * 5.4, 17), F(1.6 + i * 5.4, 17)], NHW_N[up ? 5 : 3]); }
  // the point: a long leaf of it with a ridge down the middle
  if (made > 0.05) { const H = (a, m) => [x1 - a * hl, y + m * S * (0.3 + 0.7 * made)]; Duo.poly(q, [H(-0.06, 0), H(0.34, -10), H(0.84, -19), H(0.74, -5), H(1, 0), H(0.74, 6), H(0.84, 20), H(0.34, 12)], NHW_N[2]); Duo.poly(q, [H(-0.02, 0), H(0.35, -8.4), H(0.8, -16.5), H(0.71, -4), H(0.94, 0)], NHW_N[8]); Duo.poly(q, [H(-0.02, 0), H(0.35, -8.4), H(0.8, -16.5), H(0.42, -6)], NHW_N[9]); Duo.poly(q, [H(-0.02, 0), H(0.35, 9.4), H(0.8, 17), H(0.71, 5), H(0.94, 0)], NHW_N[5]); Duo.poly(q, [H(0.35, 9.4), H(0.8, 17), H(0.71, 5), H(0.6, 6)], NHW_N[4]); Duo.poly(q, [H(-0.02, 0), H(0.94, -1.6), H(0.94, 1)], NHW_N[7]); }
}
// loose needles and bark, drawn up off the wood by the moon; they stop when everything does
function nhwDrift(q, T) {
  const t = T < NHT.taut ? T : NHT.taut + (T > NHT.loose ? 0 : 0.12 * (1 - Math.exp(-(T - NHT.taut) * 5))), g = nhwMoonAt(T); if (T > NHT.loose + 0.02) return; const a = nhwK(T, NHT.heave[0], NHT.full);
  for (let i = 0; i < 54; i++) { if (hash2(i, 9, 81) > a) continue; const sp = 26 + 44 * hash2(i, 1, 81), y = 330 - ((hash2(i, 2, 81) * 310 + (t - 9) * sp) % 310), x = 110 + 520 * hash2(i, 3, 81) + 7 * Math.sin(t * 1.9 + i), f = Math.floor(t * 7 + i * 1.7) % 4, near = Math.hypot(x - g.x, y - g.y) < g.R * 1.7, b = i % 5 === 0; if (b) { Duo.poly(q, [[x - 3, y - f], [x + 2, y - 2 + f], [x + 3, y + f], [x - 1, y + 2]], NHW_N[near ? 1 : 2]); Duo.poly(q, [[x - 3, y - f], [x + 2, y - 2 + f], [x, y]], NHW_N[near ? 4 : 5]); } else Duo.rect(q, x, y, f % 2 ? 3 : 2, f === 3 ? 2 : 1, NHW_N[near ? 8 : 5]); }
}
// up in the trees at the start: the moon, and its light going out
function nhwHigh(q, T, S) {
  q.drawImage(nhwSkyPic(), -8, -8); const k = smooth(nhwK(T, NHT.out, NHT.dark)), c = lerp(-1, 1.02, k), x = 205, y = 143, R = 63, lv = k < 0.35 ? 2 : k < 0.7 ? 1 : 0; nhwHalo(q, 'nhwH0', T, x, y, R, 190, 1 - k); nhwMoon(q, 'nhwM0', T, x, y, R, c, { dark: 1 - 0.75 * nhwK(T, NHT.dark, NHT.dark + 0.2), hz: 30 });
  q.drawImage(nhwPic('nhwHi' + lv, nhwHighMap, [0.05, 0.1, 0.2][lv], [1.5, 2.8, 4.4][lv]), -8, -8); nhwBranch(q, T, lv);
}
// ---------------------------------------------------------------- the road: the wood from behind them, then from over the tops of it
const NHL = { f: 300, w: 5.6, z0: 14, z1: 900, row: 1.115, a0: 12, rate: Math.log(900 / 12) / (NHT.burst - NHT.lane) };          // how strongly near things are big; half the road; the nearest and the last trees; the arrow's place and speed
// the camera over it: up off the road as it goes; looking up as the water stands; down to the road again as the shadows come back along it; high once more
const nhwEye = T => { const N = NHT; if (T >= N.over) return { H: 46, yh: lerp(214, 152, smooth(nhwK(T, N.over + 1, N.over + 1.95))) }; const k = nhwK(T, N.crane, N.crane + 0.92), e = k * k * (3 - 2 * k), up = smooth(nhwK(T, N.burst - 0.12, N.burst + 0.34)), dn = nhwK(T, N.back - 0.05, N.home - 0.06), f = dn * dn * (3 - 2 * dn); const top = lerp(27, 46, smooth(nhwK(T, N.burst - 0.3, N.burst + 0.5))); return { H: 7 * Math.pow(top / 7, e * (1 - 0.92 * f)), yh: lerp(150, 146, e) + 62 * up * (1 - f) + 6 * f }; };
// the sky over the whole wood: banks of cloud, lit from below along the edge of the world
const nhwOpenSky = () => Duo.still('nhwOpS', NHW_W, 260, (put, D, W, H) => { for (let i = 0; i < 60; i++) put(hash2(i, 1, 53) * W, hash2(i, 2, 53) * 190, nhwC(i % 6 ? 3 : 5)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y / H, n = Duo.fbm(x * 0.007 + 3, y * 0.03 + 5) + 0.28 * (k - 0.4), c = clamp((n - 0.46) * 5, 0, 1), under = Duo.fbm(x * 0.007 + 3, (y + 7) * 0.03 + 5) + 0.28 * (k - 0.38) - n; const v = 0.35 + 1.25 * k * k + c * (0.7 + 1.1 * k) + (c > 0 && under < -0.012 ? 1.2 * k : 0) + (Duo.nz(x * 0.05, y * 0.2) - 0.5) * 0.5 * c; if (!D[y * W + x] || c > 0.3) D[y * W + x] = nhwTone(v, x, y, 0.8); } });
const nhwArrowZ = T => NHL.a0 * Math.exp((T - NHT.lane) * NHL.rate), nhwPass = z => NHT.lane + Math.log(z / NHL.a0) / NHL.rate;
const nhwFar = z => Math.log(z / NHL.z0) / Math.log(NHL.z1 / NHL.z0);          // 0 near .. 1 at the end of it
const nhwBack = z => NHT.wave + 0.72 * (1 - nhwFar(z)), nhwShut = z => NHT.shut + 0.85 * (1 - nhwFar(z));          // when the wind off the last blow gets here; when these trees stand up again
const nhwLie = (X, z) => { const a = Math.abs(X); return a < 9 ? 0 : 9 * (Duo.nz(X * 0.021 + 7, Math.log(z) * 2.6) - 0.42) * smooth(clamp((a - 9) / 26, 0, 1)); };          // the lie of the land
const NHW_SZ = [4, 5, 7, 9, 12, 16, 21, 28, 37, 49, 65, 86, 114, 150, 200, 262];
// a pine: s its size (a place in NHW_SZ), kind 0 .. 2, leaning over to the right by l fifths, lit: 0 dark, 1 a little light from the left, 2 a lot, 3 silver all over
function nhwPine(s, kind, l, lit) {
  const h = NHW_SZ[s], W = Math.ceil(h * 1.5) + 4, H = h + 4, name = 'nhwP' + s + '_' + kind + '_' + l + '_' + lit; return Duo.still(name, W, H, (put, D) => {
    const cx = W * 0.32, lean = l * 0.2, per = Math.max(2.6, h * (0.075 + 0.02 * kind)), P = NHW_P, slim = [0.15, 0.185, 0.13][kind];
    for (let y = 0; y < H; y++) { const up = (H - 1 - y) / (h * Math.cos(Math.min(1, lean * 0.55))), j = (1 - up) * h; if (j < 0) continue; const off = lean * h * 0.62 * Math.pow(Math.max(0, up), 1.5), fr = (j / per) % 1, k = j / h, hw = k > 0.93 ? Math.max(0.6, h * 0.018) : (0.012 + slim * Math.pow(k, 0.85)) * h * (0.55 + 0.6 * fr);
      for (let x = 0; x < W; x++) { const X = x + 0.5 - cx - off, e = hw * (1 + (h > 14 ? (Duo.nz(y * 0.5 + kind * 9, X > 0 ? 3 : 8) - 0.5) * 0.5 : 0)), u = X / Math.max(0.6, e); if (u < -1 || u > 1) continue; const n = h > 9 ? Duo.nz(x * 0.32 + kind * 5, y * 0.32 + s) - 0.5 : 0; let v;
        if (lit === 3) v = 4.4 + 3 * fr + 1.4 * n - 1.4 * u; else { v = 0.5 + 1.5 * fr * (1 - k * 0.3) + 1.1 * n - 0.35 * u; if (lit) { const g = clamp(0.25 - u, 0, 1.2); v += g * (lit === 2 ? 6.4 : 2.6) * (0.45 + 0.6 * fr) + (lit === 2 && u < -0.62 ? 1.2 : 0); } } if (fr < 0.16 && h > 14) v -= lit ? 1.6 : 0.7; put(x, y, P[clamp(Math.round(v + (h > 20 ? (bayer(x, y) - 0.5) * 0.7 : 0)), 0, 9)]); } }
  });
}
const nhwPineAt = (q, x, y, s, kind, lean, lit) => { const l = Math.min(6, Math.round(Math.abs(lean) * 5)), c = nhwPine(s, kind, l, lit), m = c.width * 0.32; if (lean < 0) { q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(-1, 1); q.drawImage(c, -Math.round(m), 3 - c.height); q.restore(); } else q.drawImage(c, Math.round(x - m), Math.round(y) + 3 - c.height); };
// a row of far ones, as one picture
const nhwRow = (s, r, lit) => Duo.still('nhwR' + s + '_' + r + '_' + lit, 700, NHW_SZ[s] + 6, (put, D, W, H) => { const g = document.createElement('canvas'); g.width = W; g.height = H; const q = g.getContext('2d'), h = NHW_SZ[s], n = Math.floor(W / Math.max(2.4, h * 0.42)); for (let i = 0; i < n; i++) nhwPineAt(q, (i + 0.5 + (hash2(i, r, 1) - 0.5) * 0.8) / n * W, H - 4 + (hash2(i, r, 2) - 0.5) * 2, clamp(s - (hash2(i, r, 3) < 0.4 ? 1 : 0), 0, 15), i % 3, 0, lit); const I = new Uint32Array(q.getImageData(0, 0, W, H).data.buffer); D.set(I); });
// where every tree stands
function nhwWood() {
  if (NHW_MAP.wood) return NHW_MAP.wood; const L = []; let r = 0; for (let z = NHL.z1; z >= NHL.z0; z /= NHL.row, r++) { const px = NHL.f * 12 / z, R = { z, r, px, T: [] }; let s = 0; while (s < 15 && Math.abs(NHW_SZ[s + 1] - px) < Math.abs(NHW_SZ[s] - px)) s++; R.s = s; if (px > 14) { const st = 0.5 * 12, n = Math.ceil(380 / (NHL.f / z) / st); for (let i = -n; i <= n; i++) { const X = (i + 0.5 * (r % 2) + (hash2(i + 60, r, 5) - 0.5) * 0.7) * st, h = hash2(i + 60, r, 6); R.T.push({ X, s: clamp(s + (h < 0.25 ? -1 : h > 0.86 ? 1 : 0), 0, 15), kind: Math.floor(hash2(i + 60, r, 7) * 3), n: hash2(i + 60, r, 8), up: nhwLie(X, z), pale: Duo.nz(X * 0.03 + 30, Math.log(z) * 3 + 8) > 0.66 }); } } L.push(R); }
  return (NHW_MAP.wood = L);
}
// how far the trees at z have been pushed over: 0 standing, 1 lying back from the road (over 1 as it goes by)
function nhwOver(z, T) { const d = T - nhwPass(z), c = T - nhwShut(z); if (d <= 0) return 0; let k = d < 0.12 ? 1.35 * smooth(d / 0.12) : 1 + 0.35 * Math.exp(-(d - 0.12) * 5) * Math.cos((d - 0.12) * 13); if (c > 0) { const e = clamp(c / 0.26, 0, 1); k = c < 0.26 ? k * (1 - e * e) : -0.16 * Math.exp(-(c - 0.26) * 7) * Math.sin((c - 0.26) * 20); } return k; }
// the light round the moon when it isn't changing size: one picture, moved with it
const NHW_RI = [104, 92, 80, 66, 54, 43, 33, 25, 19];
const nhwRing = R => { const r = Math.round(R * 2.2 + 46); return Duo.still('nhwRi' + R, r * 2, r * 2, (put, D, W) => { for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - r, y - r); if (d > r || d < R - 16) continue; const k = Math.min(1, 1 - (d - R) / (r - R)), v = 1.1 * (k * k * 3.4 + 3.6 * k * 0.7 * (Duo.nz(x * 0.022, y * 0.042 + 7) - 0.5)) + (bayer(x, y) - 0.5) * 0.8; if (v >= 0.5) D[y * W + x] = nhwC(1.6 + Math.min(3.4, v)); } }); };
function nhwLane(q, T, S) {
  const E = nhwEye(T), f = NHL.f, az = nhwArrowZ(T), wet = T - NHT.burst; Duo.rect(q, -8, -8, NHW_W, E.yh, NHW_N[0]); q.drawImage(nhwOpenSky(), -8, Math.round(E.yh) - 252);
  // the lake, the water standing up out of it, and the moon in the middle of that
  const lit = wet > 0 || az > 260 ? 1 : 0; if (wet > 0) { const m = nhwMoonUp(T, E); const R = NHW_RI.reduce((a, b) => Math.abs(b - m.R) < Math.abs(a - m.R) ? b : a), c = nhwRing(R); q.drawImage(c, Math.round((m.x - c.width / 2) / 4) * 4, Math.round((m.y - c.width / 2) / 4) * 4); }
  q.drawImage(nhwLake(lit), -8, Math.round(E.yh) - 11); if (wet > 0) { const m = nhwMoonUp(T, E), dk = T - NHT.over; if (dk < 0) nhwPlume(q, 'nhwWb', wet, 320, E.yh + 3, NHW_UP[0]); q.save(); q.beginPath(); q.rect(-9, -9, 660, Math.round(E.yh) + 14); q.clip(); nhwMoon(q, 'nhwM2', T, m.x, m.y, m.R, -1, { hot: Math.max(0, 0.7 - wet), hz: wet < 1.8 || T > NHT.over && T < NHT.after ? 60 : 12 }); nhwRun(q, T, m); q.restore(); if (dk < 0) { nhwSpray(q, wet, 320, E.yh + 3, NHW_UP[0]); nhwPlume(q, 'nhwWf', wet, 320, E.yh + 8, NHW_UP[1]); nhwSpray(q, wet, 320, E.yh + 8, NHW_UP[1]); nhwBoil(q, wet, 320, E.yh + 9); } }
  else if (T > NHT.crane + 0.4) { const p = [320, E.yh + f * (E.H - NHW_AH) / az]; nhwHalo(q, 'nhwH6', T, p[0], Math.min(p[1], E.yh + 30), 14, 150, 1.2); }
  // the ground, and the road on it
  const y0 = Math.round(E.yh) + 14, up = T < NHT.crane + 0.95; Duo.cel(q, 'nhwRd', T, up ? 40 : 24, -8, y0, NHW_W, 330 - y0, null, { paint: (g, t) => { const B = Duo.buf(NHW_W, NHW_H), D = B.D, w = NHW_W, h = 330 - y0; for (let j = 0; j < h; j++) { const z = f * E.H / (j + 14.7), lz = Math.log(z) * 7, o = z > az ? 0 : clamp(nhwOver(clamp(z, 6, 2000), T), 0, 1), hw = f * NHL.w * o / z, pz = z / f, near = Math.exp(-Math.max(0, T - nhwPass(z)) * 3), y = y0 + j; for (let i = 0; i < w; i++) { const x = i - 8, a = Math.abs(x + 0.5 - 320), X = (x - 320) * pz; if (a > hw || hw < 0.4) { D[j * B.w + i] = nhwTone(0.5 + 1.5 * Duo.nz(X * 0.7 + 40, lz * 1.6) * (z < 60 ? 1 : 0.6) + (hw > 1 ? 2.6 * Math.max(0, 1 - (a - hw) / (hw * 0.5 + 2)) : 0), x, y, 0.7); continue; } const u = a / hw, n = Duo.nz(X * 0.5 + 9, lz) - 0.5, m = Duo.nz(X * 2.2 + 70, lz * 3.2) - 0.5; D[j * B.w + i] = nhwTone(6.7 + 1.4 * near + 1.8 * n + 1.9 * m - 1.7 * u * u - (m > 0.2 ? 1 : 0), x, y, 0.6); } } B.g.putImageData(B.im, 0, 0, 0, 0, w, h); g.drawImage(B.c, 0, 0, w, h, -8, y0, w, h); } });
  nhwFan(q, T, E, false); nhwTrees(q, T, E, false, S); nhwFan(q, T, E, true); nhwComing(q, T, S, E);
}
// the light of the spear as it goes away over the wood: broad beams up under the cloud (low: along the tree tops, with the long shadows of the trees between them)
function nhwFan(q, T, E, low) {
  const N = NHT, k = smooth(nhwK(T, N.lane + 0.5, N.crane + 0.75)); if (k <= 0 || T >= N.burst || !low) return;
  const az = nhwArrowZ(T), cx = 320, cy = Math.round(E.yh + NHL.f * (E.H - NHW_AH) / az), R = Math.round((low ? 150 : 190) * (0.55 + 0.45 * k) / 10) * 10, y0 = low ? cy - 4 : cy - R, h = low ? Math.min(326 - y0, R) : Math.min(R, cy + 8); if (h < 8) return;
  Duo.cel(q, low ? 'nhwFnL' : 'nhwFnS', T, 15, cx - R * 1.6, y0 < -8 && !low ? -8 : y0, R * 3.2, low ? h : cy - Math.max(-8, y0), (x, y, t) => {
    const dx = (x - cx) / 1.6, dy = (y - cy) * (low ? 1.25 : 1), d = Math.hypot(dx, dy); if (d > R || d < 5) return 0; const a = Math.atan2(dy, dx), n = Duo.nz(a * (low ? 4.6 : 8.5) + 40 + (low ? 0.8 : -0.7) * t, 3) - 0.5, u = d / R, f = (1 - u) * (1 - u), g = bayer(x, y);
    if (low) { if (Math.abs(x + 0.5 - cx) < (y - E.yh) * NHL.w / E.H * 1.9) return 0; if (n > 0.04) return f * (0.7 + 2.2 * n) * k > g * 0.8 + 0.1 ? nhwTone(6.6 - 4.4 * u, x, y, 0.9) : 0; return n < -0.05 && f * 1.7 * k > g + 0.08 ? nhwC(0) : 0; }
    return n > -0.02 && (1 - u) * (0.75 + 2.4 * n) * k > g * 0.85 + 0.04 ? nhwTone(6.4 - 4 * u + 2 * n, x, y, 0.9) : 0;
  });
}
// mist lying between the rows of trees, in torn strips
// Torn off a tree, kept as pictures: 0 and 1 a spray of fir with its needles, 2 a length of bark, 3 a bare twig. lv: 0 dark, 1 half lit, 2 lit
const nhwScrap = (i, lv) => Duo.still('nhwSc' + i + lv, 48, 34, (put) => {
  const a = [0.4, 1.4, 2.6][lv], b = [2.2, 4.2, 6][lv], dot = (x, y, v) => put(x, y, nhwTone(a + b * clamp(v, 0, 1), x | 0, y | 0, 0.5)); if (i === 2) { for (let x = 5; x < 43; x++) { const u = (x - 24) / 19, h = 5.4 * Math.sqrt(Math.max(0, 1 - u ** 4)) + 2.4 * (Duo.nz(x * 0.33, 4) - 0.5), c = 17 + 3 * u * u; for (let y = Math.ceil(c - h); y <= c + h; y++) { const w = (y - c) / Math.max(1, h), g = Duo.nz(x * 0.1 + 3, y * 0.6 + 9); dot(x, y, y - c + h < 1.4 ? 0.95 : 0.55 - 0.4 * w + 0.5 * (g - 0.5) - (Math.abs(g - 0.5) < 0.06 ? 0.4 : 0)); } } return; }
  const wood = (x0, y0, x1, y1, w, bow) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let j = 0; j <= n; j++) { const k = j / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + bow * Math.sin(k * Math.PI), r = w * (1 - 0.7 * k); for (let q = -r; q <= r; q++) dot(x, y + q, q < -r * 0.2 ? 0.8 : 0.25); } };
  if (i === 3) { wood(4, 20, 44, 13, 1.9, -3); wood(18, 16, 30, 6, 1.2, 0); wood(28, 14, 40, 22, 1.2, 1); return; }
  const y0 = 19, y1 = i ? 13 : 17, bow = i ? 4 : -4; for (let pass = 0; pass < 2; pass++) for (let j = 0; j < 30; j++) { const k = 0.14 + 0.86 * j / 30, x = 4 + 40 * k, y = lerp(y0, y1, k) + bow * Math.sin(k * Math.PI), s = pass ? -1 : 1, l = (5 + 9 * Math.sin(Math.min(1, k * 1.1 + 0.1) * Math.PI)) * (0.7 + 0.5 * hash2(j, i, 161)), an = 0.75 + 0.45 * hash2(j, i, 162); for (let q = 0; q < l; q++) dot(x + Math.cos(an) * q * 0.8 - 2, y + s * Math.sin(an) * q * 0.8, (s < 0 ? 0.9 : 0.5) - 0.55 * q / l + 0.3 * (hash2(j, q >> 1, i) - 0.5)); }
  wood(1, y0, 44, y1, 1.8, bow);
});
// one of them at (x, y), s long, turned by a. The smallest are only a needle
const nhwToss = (q, i, lv, x, y, s, a) => { if (s < 5) { const f = Math.abs(Math.cos(a)); return Duo.rect(q, x, y, Math.max(1, s * f), Math.max(1, s * 0.5 * (1 - f)), NHW_N[[3, 5, 7][lv]]); } const z = Math.min(1.7, s / 44); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); q.rotate(Math.round(a * 8) / 8); q.scale(z, z); q.drawImage(nhwScrap(i, lv), -24, -17); q.restore(); };
const nhwMist = (k, lit) => Duo.still('nhwMi' + k + '_' + lit, 760, 26, (put, D, W, H) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = (1 - Math.abs(y - 13) / 13) * 0.9 + (Duo.fbm(x * 0.018 + k * 13, y * 0.12 + k * 5) - 0.5) * 2.6 - 0.35; if (v > 0 && bayer(x, y) < v * 1.1) put(x, y, nhwC((lit ? 4 : 2) + (v > 0.55 ? 1 : 0))); } });
// the trees themselves, from the far end to the near
function nhwTrees(q, T, E, ink, S) {
  const f = NHL.f, az = nhwArrowZ(T), lit = T > NHT.burst, flying = T < NHT.burst; let gone = false;
  for (const R of nhwWood()) {
    const { z } = R, px = f / z, y = E.yh + E.H * px; if (y - R.px * 1.7 > 330) continue; const hot = flying && !ink && Math.abs(Math.log(z / az)) < 0.3; const o = nhwOver(z, T), wv = T - nhwBack(z), silver = wv > 0 && wv < 0.2, sway = wv > 0 ? 0.8 * Math.exp(-wv * 3) * Math.sin(wv * 13) : 0;
    if (wv > -0.05 && wv < 0.07 && R.r % 2 === 0 && T < NHT.over) { const h = Math.round(clamp(R.px * 2.3, 9, 330) * (1 - 0.5 * nhwK(wv, 0.01, 0.07))), c = nhwBank(R.r % 3); q.drawImage(c, 0, 0, 760, 60, -60 + (R.r * 31) % 50, Math.round(y) - h, 760, h); }
    if (T >= NHT.over && !gone && z < 415) { gone = true; nhwBlack(q, T, E, S); } if (flying && !gone && az > z) { gone = true; nhwAway(q, T, E, az, S); }
    if (E.H > 14 && R.r % 3 === 1 && z > 74) { const c = nhwMist(R.r % 5, lit ? 1 : 0), ox = Math.round(-60 + 40 * hash2(R.r, 1, 3) - T * 3), Y = Math.round(y - R.px * 0.3 - 13), gap = Math.round(o * NHL.w * px * 1.3), m = 320 - ox; q.drawImage(c, 0, 0, m - gap, 26, ox, Y, m - gap, 26); q.drawImage(c, m + gap, 0, 760 - m - gap, 26, 320 + gap, Y, 760 - m - gap, 26); }
    if (!R.T.length) { const c = nhwRow(R.s, R.r, silver ? 3 : hot || lit && z > 420 ? 1 : 0), gap = o * NHL.w * px, ox = Math.round(-30 - (R.r * 13) % 17 + sway * 4), Y = Math.round(y) + 3 - c.height, m = 320 - ox; if (gap < 0.6) q.drawImage(c, ox, Y); else { const a = Math.round(m - gap), b = Math.round(m + gap); q.drawImage(c, 0, 0, a, c.height, ox, Y, a, c.height); q.drawImage(c, b, 0, c.width - b, c.height, ox + b, Y, c.width - b, c.height); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) nhwPineAt(q, 320 + s * (gap + 1 + i * 3), y, R.s, i, s * (0.5 - i * 0.2) * o, silver ? 3 : 2 - i); } }
    else for (const t of R.T) {
      const side = t.X < 0 ? -1 : 1, a = Math.abs(t.X), out = NHL.w + 0.8 + a * 0.42, X = o > 0 && a < out ? lerp(a, out, Math.min(1.1, o)) : a, x = 320 + side * X * px + sway * px * 0.8; if (x < -R.px * 0.7 || x > 640 + R.px * 0.7) continue; const n = Math.max(0, X - NHL.w), lean = side * o * (1.05 * Math.exp(-n / 7) + 0.25 * Math.exp(-n / 26)) + sway * (0.7 + 0.6 * t.n), L = ink && n > 6 ? (t.n > 0.35 ? 1 : 0) : silver ? 3 : hot && n < 30 ? 2 : o > 0.3 && n < 6 ? 2 : o > 0.3 && n < 15 || t.pale || lit && t.n > 0.55 ? 1 : 0;
      nhwPineAt(q, x, y + (t.n - 0.5) * R.px * 0.1 - t.up * px, t.s, t.kind, lean || side * 0.001, L);
    }
    // what is torn up as it goes by, and as the wind comes back
    const d = T - nhwPass(z); if (d > 0 && d < 0.42 && z < 420) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, R.r, 21), X = s * (2 + 5 * hash2(i, R.r, 22) + 16 * d * h), Y = 1 + 26 * h * d * (1.25 - 2 * d), S = px * (0.35 + 0.7 * hash2(i, R.r, 23)) * (1 - d * 1.6), a = T * 11 + i * 2, x = 320 + X * px, y1 = y - Y * px; if (S > 0.7) nhwToss(q, (i + R.r) % 4, h > 0.62 ? 2 : i % 3 ? 1 : 0, x, y1, S * 3.6, a * 0.6); }
    if (wv > -0.02 && wv < 0.24) { const n = Math.min(26, 6 + Math.round(z / 16)); for (let i = 0; i < n; i++) { const h = hash2(i, R.r, 31), x = ((i + hash2(i, R.r, 32)) / n) * 680 - 20, Y = (8 + 40 * h * Math.min(1, wv * 7)) * px, S = px * (0.35 + 0.5 * h) * (1 - wv * 3.4), an = -0.5 - 2.1 * hash2(i, R.r, 33) + wv * 7; if (S < 0.7) continue; nhwToss(q, (i * 3 + R.r) % 4, i % 3 ? 1 : 2, x, y - Y, S * 4, an); } }
  }
  if (flying && !gone) nhwAway(q, T, E, az, S);
}
// what the wind off it brings: needles past the camera
function nhwGale(q, T) {
  const d = T - NHT.wave - 0.25; if (d < 0 || d > 1.3) return; for (let i = 0; i < 90; i++) { const t = hash2(i, 1, 95) * 0.7, k = (d - t) / 0.42; if (k < 0 || k > 1) continue; const a = hash2(i, 2, 95) * TAU, r = 30 + 420 * k * k * (0.6 + 0.8 * hash2(i, 3, 95)), x = 320 + Math.cos(a) * r, y = 140 + Math.sin(a) * r * 0.7, s = 1 + 8 * k * k * (0.5 + hash2(i, 4, 95)), b = a + 0.6 * Math.sin(T * 12 + i); nhwToss(q, i % 4, i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 0, x, y, s * 2.4, b); }
}

// ---------------------------------------------------------------- the opening in the wood where the moon is set down
// what frames it: the tree they stand in, and the boughs over the top (by brightness, so it can be lit)
function nhwSideMap() {
  if (NHW_MAP.side) return NHW_MAP.side; const V = new Float32Array(NHW_W * NHW_H).fill(-1); for (let i = 0; i < 15; i++) { const x = 470 + 190 * hash2(i, 1, 35); nhwBough(V, x, -14 + 40 * hash2(i, 2, 35) * (x - 440) / 210, 34 + 34 * hash2(i, 3, 35), i % 2 ? 1 : -1, 0.02, 0.6, i + 110); }
  nhwTrunk(V, 30, 92, 0, 420, 0.02, 1, 67, { side: 1, flare: 0 }); for (let i = 0; i < 16; i++) nhwBough(V, -6 + 120 * hash2(i, 1, 37), 6 + 74 * hash2(i, 2, 37), 40 + 30 * hash2(i, 3, 37), i % 3 ? 1 : -1, 0.02, 0.62, i + 170); return (NHW_MAP.side = V);
}
// the undergrowth the moon settles into
const nhwNest = () => Duo.still('nhwNest', 220, 40, (put) => { const V = new Float32Array(NHW_W * NHW_H).fill(-1); for (let i = 0; i < 17; i++) { const x = 14 + i * 12 + 8 * hash2(i, 1, 58), m = Math.abs(x - 110) / 110; nhwFern(V, x, 38, 9 + 15 * m + 6 * hash2(i, 2, 58), 0.1, 0.9, i + 580); } for (let y = 0; y < 40; y++) for (let x = 0; x < 220; x++) { const v = V[y * NHW_W + x]; if (v >= 0) put(x, y, nhwTone(0.3 + 2.6 * v * (1 - y / 60), x, y, 0.5)); } });
// how far a tree standing at x is pushed over (to the right) by what's gone by
const nhwTipAt = x => { let t = NHT.loose; while (nhwTip(t) < x + 40 && t < NHT.loose + 1) t += 0.01; return t; }, NHW_TP = {};
function nhwGust(T, x) { if (T < NHT.loose) return 0; if (T >= NHT.home) { const d = T - NHT.slam; return d < 0 ? 0.05 + 0.015 * Math.sin(T * 6 + x) : -0.07 * Math.exp(-d * 3) * Math.cos(d * 11); } const t = NHW_TP[x] || (NHW_TP[x] = nhwTipAt(x)), d = T - t; return d < 0 ? 0 : 0.34 * (1 - Math.exp(-d * 26)) * (0.72 * Math.exp(-d * 1.5) + 0.4 * Math.exp(-d * 4) * Math.cos(d * 17)); }
// the light in here. While the moon's in it: from its foot. Then off the arrow, going away; and off the lake at the end, from the right
function nhwMoonLight(T, S) {
  const N = NHT; if (T < N.loose + 0.03) { const g = nhwMoonAt(T), dim = g.c > 0 ? 1 - 0.5 * clamp(g.c / 0.56, 0, 1) : 1, thud = T - N.heave[2]; return { x: g.x, y: 283, f: 70000, o: lerp(0.08, 1.05, smooth(clamp(g.m, 0, 1))) * dim + (thud > 0 ? 0.4 * Math.exp(-thud * 5) : 0), g: 1, r: 2.7, a: 0, h: 4 }; }
  if (T < N.chase) { const d = T - N.loose, x = nhwTip(T) - 90; return { x: clamp(x, 330, 780), y: lerp(283, 306, nhwK(x, 330, 560)), f: 330000, o: 1.45 - 0.35 * nhwK(d, 0.4, 1.3) + 0.05 * Math.sin(T * 21), g: 1, r: 2.7, a: 0, h: 4 }; }
  const d = T - N.slam; return { x: 780, y: 306, f: 330000, o: 1.2 + 0.05 * Math.sin(T * 9) + (d > 0 ? 0.7 * Math.exp(-d * 4) : 0), g: 1, r: 2.7, a: 0, h: 4 };
}
function nhwGlade(q, T, S) {
  const N = NHT, P = NHF.bow, L = nhwMoonLight(T, S), g = nhwMoonAt(T), has = T < N.loose + 0.012, right = T >= N.loose, hush = T > N.taut && T < N.loose; q.drawImage(nhwSkyPic(), -8, -8);
  if (has) { if (g.c < 0.2) nhwHalo(q, 'nhwH1', T, g.x, g.y, g.R, g.R * 2.1, 1); else nhwHalo(q, 'nhwH1', T, g.x + 96, g.y, g.R * 0.55, g.R * 1.9, hush ? 0.4 : 0.62); } else nhwHalo(q, 'nhwH4', T, 668, 236, 30, 330, 1.1 * L.o); if (T > N.slam && T < N.over) { const m = nhwHerd(S, N.slam), d = T - N.slam; nhwHalo(q, 'nhwH7', T, m.x - 10, 214, 90, 246, 2.3 * Math.exp(-d * 1.1) * (1 - nhwK(T, N.over - 0.25, N.over))); }
  const far = right && T < N.chase ? 0.12 * (1 - Math.exp(-(T - N.loose) * 9)) * Math.exp(-(T - N.loose) * 1.2) : 0; q.save(); q.imageSmoothingEnabled = false; q.transform(1, 0, -far, 1, P.y * far, 0); q.drawImage(nhwFarPic(P), -8, -8); q.restore();
  nhwGroundDraw(q, T, S, P, L); P.tr.forEach((t, i) => { const n = nhwGust(T, t[0]) * (i === P.gt ? 0.4 : 1); nhwBoleLit(q, T, S, P, i, L, n); if (i === P.gt) nhwHoleDraw(q, T, n); }); nhwStones(q, T, L); nhwSplinters(q, T, true); nhwOwls(q, T, S, L);
  if (T < N.take + 0.5) nhwBigNail(q, T, S);
  if (has) { nhwMoon(q, 'nhwM1', T, g.x, g.y, g.R, g.c, { dark: g.dark, bend: g.bend, sq: g.sq, hz: T > N.pull[0] ? 30 : 60, hot: g.c > 0.3 ? 0.55 : 0 }); const k = nhwK(g.m, 0.8, 1); if (k > 0) q.drawImage(nhwNest(), g.x - 110, Math.round(g.y + g.R - 34 + 26 * (1 - k))); }
  const lv = T < N.heave[0] ? 1 : g.c > 0.2 || right ? 1 : g.m > 0.6 ? 3 : 2; q.drawImage(nhwPic('nhwSd' + lv, nhwSideMap, [0.05, 0.1, 0.2, 0.3][lv], [1.5, 2.8, 4.4, 6][lv]), -8, -8); if (T < N.fold + 0.5) nhwRayDraw(q, T);
  // the rope of light she hauls it down by: her crook at one end, the moon at the other
  if (T > N.rope && T < N.full) { const h = nhwLamp(S, T), a = [g.x - g.R * 0.6, g.y + g.R * 0.72], k = nhwK(T, N.rope, N.rope + 0.12), z = nhwK(T, N.full - 0.1, N.full); nhwCord(q, [lerp(h[0], a[0], k), lerp(h[1], a[1], k)], [lerp(h[0], a[0], z), lerp(h[1], a[1], z)], 0.95, T); }
  nhwBranch(q, T, lv); const th = T - N.heave[2] - 0.12; if (th > 0 && th < 2) { Duo.debris(q, g.x, 300, th, NHW_WOOD, { n: 24, spread: 210, h: 46, size: 6, seed: 9, stay: 0.2 }); nhwLitter(q, g.x, 296, th, 44, 200, 90, 17); }
}
// What's left of the great tree where it went through: torn open along the grain, wide in the middle and running out into long splits up and down it, the night showing on the other side, raw pale wood in long strips where the bark's come away with it, and one strand of it still standing across
const nhwHole = () => Duo.still('nhwHole', 110, 190, (put) => {
  const cx = 55, cy = 95, top = x => { const u = (x + 5) / (x < -5 ? 27 : 33); return u * u >= 1 ? 0 : 50 * (1 - Math.abs(u)) ** 0.72 * (0.72 + 0.56 * hash2(Math.floor((x + 90) / 4), 1, 171)) + 5 * Duo.nz(x * 0.35, 3); }, bot = x => { const u = (x - 3) / (x < 3 ? 31 : 25); return u * u >= 1 ? 0 : 46 * (1 - Math.abs(u)) ** 0.66 * (0.62 + 0.62 * hash2(Math.floor((x + 92) / 5), 2, 171)) + 5 * Duo.nz(x * 0.35, 6); };
  for (const [x, u, l, s, w0] of [[-17, -1, 34, 1, 1.8], [-4, -1, 44, 2, 3], [13, -1, 30, 3, 2], [-9, 1, 34, 4, 2], [5, 1, 46, 5, 3], [17, 1, 26, 6, 1.6]]) { const h = u < 0 ? top(x) : bot(x); for (let j = -6; j < l; j++) { const X = cx + x + 6 * (Duo.nz(j * 0.07, s * 3) - 0.5), w = w0 * (1 - Math.max(0, j) / l), Y = cy + u * (h + j); for (let q = -w; q <= w; q++) put(X + q, Y, nhwC(0)); put(X + w + 1, Y, nhwC(6)); } }
  for (let x = -34; x <= 34; x++) { const X = cx + x, a = top(x), b = bot(x), ra = a ? a + 3 + 20 * hash2(Math.floor((x + 90) / 3), 3, 171) ** 2 : Math.max(0, 15 - Math.abs(x + 4) * 0.45 + 7 * Duo.nz(x * 0.5, 9)) * (hash2(x >> 1, 4, 171) > 0.35 ? 1 : 0), rb = b ? b + 5 + 24 * hash2(Math.floor((x + 91) / 3), 5, 171) ** 2 : ra * 0.8; if (ra < 4) continue;
    for (let y = -Math.round(ra); y <= rb; y++) { const Y = cy + y, g = Duo.nz(x * 0.9 + 4, y * 0.05 + 2), wood = !a || !b || y < -a || y > b, st = Math.abs(x - 11 - 3 * Math.sin(y * 0.05)) < 1.6 + 2.6 * (Math.abs(y) / 40) ** 2; if (wood || st) { const e = !wood ? 0 : a && y < 0 ? -a - y : b && y > 0 ? y - b : 9; put(X, Y, wood && e < 1.2 && a ? nhwC(y < 0 ? 6 : 9) : Math.abs(g - 0.5) < 0.05 ? nhwC(2) : nhwTone((st && !wood ? 5.4 : y < 0 ? 6.3 : 7.6) + 3 * (g - 0.5) + (st && !wood ? 1.4 * Math.sign(x - 11) : 0), X, Y, 0.8)); continue; }
      const far = Math.abs(x + 10 + y * 0.03) < 3, edge = top(x - 3) < -y || bot(x - 3) < y || y + a < 4; put(X, Y, edge ? nhwC(0) : far ? nhwTone(1, X, Y, 0.6) : nhwTone(3.3 + 0.9 * (y + 40) / 80, X, Y, 0.8)); } }
});
function nhwHoleDraw(q, T, lean) { if (T < NHT.take + 0.06) return; const [x, , y] = NHF.bow.tr[NHF.bow.gt]; q.save(); q.imageSmoothingEnabled = false; q.transform(1, 0, -lean, 1, y * lean, 0); q.drawImage(nhwHole(), x - 55, NHB.y - 95); q.restore(); }
// the wood out of it: long splinters, most of them carried on the way it was going, turning over, and lying where they come down. lie: the ones that are down, or the ones still in the air
function nhwSplinters(q, T, lie) {
  const d = T - NHT.take - 0.02; if (d < 0) return; const [gx] = NHF.bow.tr[NHF.bow.gt]; for (let i = 0; i < 44; i++) {
    const h = j => hash2(i, j, 181), back = i % 5 < 2, len = 8 + 26 * h(1) ** 2, w = 1.1 + 1.9 * h(2), x0 = gx - (back ? 50 : 10) + 40 * h(3), y0 = NHB.y + 34 * (h(4) - 0.5), vx = back ? -30 - 190 * h(5) : 60 + 260 * h(5), vy = 60 + 210 * h(6), G = 560, fl = 268 + 44 * h(7), tl = (vy + Math.sqrt(vy * vy + 2 * G * (fl - y0))) / G; if (d >= tl !== lie) continue;
    const t = Math.min(d, tl), x = x0 + vx * (1 - Math.exp(-t * 1.1)) / 1.1, y = y0 - vy * t + G * t * t / 2, a = lie ? (h(8) - 0.5) * 0.5 : h(8) * 6 + t * (6 + 10 * h(9)) * (vx > 0 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), P = (k, m) => [x + c * k * len - s * m * w, y + s * k * len + c * m * w]; if (x < -20 || x > 660) continue;
    Duo.poly(q, [P(-0.54, 0), P(-0.3, -1.7), P(0.35, -1.3), P(0.56, 0), P(0.3, 1.8), P(-0.36, 1.4)], NHW_N[0]); Duo.poly(q, [P(-0.5, 0), P(-0.28, -1), P(0.34, -0.8), P(0.52, 0), P(0.28, 1), P(-0.34, 0.8)], NHW_N[i % 3 ? 5 : 3]); Duo.poly(q, [P(-0.44, -0.1), P(-0.26, -1), P(0.34, -0.8), P(0.5, -0.1)], NHW_N[i % 3 ? 8 : 6]);
  }
}
// the stones lying about in here: they keep their shadows, whoever else loses theirs
const NHW_RK = [[366, 316, 7], [398, 306, 4], [424, 322, 9], [566, 320, 8], [584, 312, 5], [310, 308, 6], [262, 318, 8], [548, 326, 4]];
function nhwStones(q, T, L) {
  for (const [i, [x, y, s]] of NHW_RK.entries()) { const dx = x - L.x, dz = (y - L.y) / NHW_FS, D = Math.hypot(dx, dz) || 1, ux = dx / D, uy = dz / D * NHW_FS, len = s * (3 + D / 90); if (L.o > 0.15) Duo.poly(q, [[x - uy * s, y - 1 - s * 0.4], [x + ux * len, y + uy * len - s * 0.2], [x + ux * len * 1.06, y + uy * len + s * 0.15], [x + uy * s, y + s * 0.45]], NHW_G[0]); const lit = L.o > 0.3; Duo.chunk(q, x, y - s * 0.5, s, i * 0.7, lit ? NHW_WOOD : NHW_N, i + 70); if (lit) Duo.rect(q, x + (ux < 0 ? s * 0.1 : -s * 0.7), y - s * 1.2, s * 0.6, 1, NHW_N[8]); }
}
// the big arrow, still standing in the tree with their shadows under it, till the other one takes it along
function nhwBigNail(q, T, S) { const n = S.mem.nails.find(n => n.still && !n.hid); if (n && T < n.t1) nhwNail(q, n, T, S); }

// ---------------------------------------------------------------- the owls: on a dead limb over the clearing, watching. When the string's drawn they don't so much as blink
const NHW_OWL = [[478, 0.95], [508, 1.12], [538, 1]];
// one of them at (x, y): sitting (turn: which way it looks, bl: its eyes shut), or on the wing (w: -1 .. 1, where its wings are)
function nhwOwl(q, x, y, s, o) {
  const P = (a, b) => [x + a * s, y + (b + (o.bob || 0)) * s]; if (o.w != null) { const w = o.w; for (const m of [-1, 1]) { Duo.poly(q, [P(m * 3, -3), P(m * 12, -8 - 9 * w), P(m * 25, -3 - 15 * w), P(m * 17, 3 - 5 * w), P(m * 4, 6)], NHW_N[m > 0 ? 5 : 1]); Duo.poly(q, [P(m * 3, -2), P(m * 12, -5 - 8 * w), P(m * 21, -2 - 12 * w), P(m * 14, 2 - 5 * w)], NHW_N[m > 0 ? 3 : 2]); } Duo.poly(q, [P(-5, -7), P(5, -7), P(6, 4), P(0, 11), P(-6, 4)], NHW_N[1]); return; }
  Duo.poly(q, [P(-7, 0), P(-9, -9), P(-7, -17), P(-7, -24), P(-3, -20), P(3, -20), P(7, -24), P(7, -17), P(9, -9), P(7, 0), P(0, 3)], NHW_N[1]); Duo.poly(q, [P(-7, -1), P(-8, -9), P(-6, -17), P(-6, -22), P(-3, -18), P(-3, -8), P(-5, 0)], NHW_N[5]); Duo.poly(q, [P(-3, -9), P(3, -9), P(4, -2), P(0, 1), P(-4, -2)], NHW_N[2]); for (let j = 0; j < 5; j++) Duo.rect(q, ...P(-2 + (j * 3) % 5, -8 + j * 1.8), 1, 1, NHW_N[4]); Duo.rect(q, ...P(-4, 1), 2, 3, NHW_N[4]); Duo.rect(q, ...P(3, 1), 2, 3, NHW_N[4]);
  for (const m of [-1, 1]) { const [ex, ey] = P(m * 3.4 + o.turn * 1.6, -14); if (o.bl) { Duo.rect(q, ex - 2, ey, 4, 1, NHW_N[4]); continue; } Duo.rect(q, ex - 2, ey - 2, 4, 4, '#b8801e'); Duo.rect(q, ex - 2, ey - 2, 3, 3, '#f2c14e'); Duo.rect(q, ex - 1 + (o.turn > 0 ? 1 : 0) - (o.turn < 0 ? 1 : 0), ey - 1, 2, 2, '#0a0a10'); }
}
const nhwDeadLimb = (q, x, y, I, flip) => { q.save(); q.translate(x, y); if (flip) q.scale(-1, 1); q.drawImage(nhwLimbPic(1, 0), 0, 0); if (I > 0.2) { q.globalAlpha *= Math.min(1, Math.ceil(I * 4) / 4); q.drawImage(nhwLimbPic(1, 1), 0, 0); } q.restore(); };
const nhwSit = (T, i) => { const t = Math.floor(T * 6) / 6; return { turn: [0, -1, 1, 0, -1][Math.floor(t * 0.8 + i * 1.7) % 5], bl: (T * 0.7 + i * 0.37) % 1.3 < 0.06, bob: Math.round(0.6 * Math.sin(T * 3 + i * 2)) }; };
function nhwOwls(q, T, S, L) {
  const N = NHT; if (T >= N.home) return; const d = T - N.loose - 0.1; nhwDeadLimb(q, 574, 74, Math.min(1, L.o), true);
  NHW_OWL.forEach(([x, s], i) => { if (d > i * 0.03) { const e = d - i * 0.03; if (e < 0.8) nhwOwl(q, x + 90 * e + 320 * e * e, 88 - 120 * e + 40 * e * e, s, { w: Math.sin(e * 30 + i) }); return; } nhwOwl(q, x, 102, s, T > N.taut ? { turn: -1 } : nhwSit(T, i)); });
}
// and at the very end, back again one after another
function nhwOwlsHome(q, T) {
  const d = T - NHT.after; nhwDeadLimb(q, 622, 106, 0.55, true); [[516, 0.95], [546, 1.12], [576, 1]].forEach(([x, s], i) => { const t = 0.35 + 0.3 * i, e = (d - t) / 0.45; if (e < 0) return; const land = x, y = 134; if (e < 1) { const k = 1 - (1 - e) ** 2; nhwOwl(q, lerp(land + 150, land, k), lerp(60, y - 8, k) + 26 * Math.sin(k * Math.PI), s, { w: e > 0.75 ? 0.9 * Math.sin(T * 34) : 0.25 + 0.2 * Math.sin(T * 12 + i) }); } else nhwOwl(q, land, y, s, nhwSit(T, i)); });
}

// ---------------------------------------------------------------- the bow goes with the arrow: its horns are swept back and it folds into the head of a spear
const nhwTip = T => { const d = T - NHT.loose; return d < 0 ? 480 : 480 + 54 * (1 - Math.exp(-d * 24)) + 4700 * Math.max(0, d - 0.07) ** 2; };
const nhwFold = T => { const k = nhwK(T, NHT.loose + 0.01, NHT.loose + 0.17); return k * k * (3 - 2 * k); };
// its two edges at v (-1 the upper horn .. 1 the lower), folded by u, its point at X. sc: the head's size
const nhwHeadEdge = (v, u, X, sc) => { const a = Math.abs(v), W = Math.sqrt(Math.max(0, 1 - v * v)), A = X - 140 * sc * Math.pow(a, 0.92), B = A - 60 * sc * Math.pow(1 - a, 0.6); return [lerp(340 + W * 120 - 36 * v * v, A, u), lerp(340 + 67 * W - 36 * v * v, B, u)]; };
function nhwHead(q, name, T, X, y, u, sc = 1) {
  const H = lerp(111, 47 * sc, u), M = nhwMoonMap(), N = NHW_MN, P = Duo.ramp(NHW_M), hi = nhwC(9), lo = nhwC(7), dk = nhwC(1), x0 = Math.min(300, X - 145 * sc), x1 = Math.max(465, X + 2); let ly = -1e9, xo = 0, xi = 0, v = 0;
  Duo.cel(q, name, T, 60, u < 1 ? x0 : X - 143 * sc, y - H - 1, u < 1 ? x1 - x0 : 146 * sc, H * 2 + 2, (x, Y) => {
    if (Y !== ly) { ly = Y; v = (Y + 0.5 - y) / H; if (v > -1 && v < 1) [xo, xi] = nhwHeadEdge(v, u, X, sc); } if (v <= -1 || v >= 1 || x < xi || x > xo) return 0; const up = v < 0; if (xo - x < 2) return up || u < 0.4 ? hi : lo; if (u > 0.3 && x - xi < 1.6) return dk;
    const mv = v * lerp(1, 0.62, u), W = Math.sqrt(1 - mv * mv), mu = W - (xo - x) / lerp(120, 78 * sc, u), j = clamp((mv + 1) * 0.5 * N | 0, 0, N - 1), i = clamp((mu + 1) * 0.5 * N | 0, 0, N - 1); let m = M[j * N + i]; if (m < 0) m = 0.6; const s = clamp((x - xi) / 20.6 + (m - 0.6) * 0.9, 0, 1), k0 = (m + 0.165) * (0.22 + 0.78 * s), f = (xo - x) / Math.max(1, xo - xi), a = up ? -v : v, k1 = (up ? 0.8 - 0.22 * f : 0.4 - 0.2 * f) + 0.5 * (m - 0.55) + (a < 0.05 ? 0.16 : 0); return Duo.tone(P, lerp(k0, k1, u), x, Y, 0.45);
  });
}
// the shaft: round, as thick as a tree, the moon's own ground on it, the bow's string wound round it
function nhwShaft(q, name, T, x0, x1, y, R, roll = 0) {
  const M = nhwMoonMap(), N = NHW_MN, P = Duo.ramp(NHW_M), hi = nhwC(9), dk = nhwC(1), md = nhwC(4); Duo.cel(q, name, T, 60, x0, y - R - 1, x1 - x0, R * 2 + 2, (x, Y) => {
    const v = (Y + 0.5 - y) / R, a = v < 0 ? -v : v; if (a > 1) return 0; if (R > 7 && a > 1 - 1.4 / R) return dk; const s = Duo.asin(v), d = x1 - x; let w = (d + s * R * 1.5) % 54; if (w < 0) w += 54; const i = ((d * 0.9 + 4000) | 0) % 150 + 45, j = clamp(120 + (s * 0.6 + roll) * 60 | 0, 0, N - 1); let m = M[j * N + i]; if (m < 0) m = 0.6;
    if (R > 8 && w < 7) return w < 1.4 || w > 5.6 ? md : P[v < -0.2 ? 6 : v < 0.4 ? 4 : 2]; if (v > -0.8 && v < -0.8 + 3 / R) return hi; return Duo.tone(P, 0.56 - 0.44 * v + 0.55 * (m - 0.55), x, Y, 0.45);
  });
}
// solid tongues of light torn off the end of it
function nhwTongues(q, T, x, y, R, len, n = 7) {
  for (let i = 0; i < n; i++) { const h = hash2(i, 3, 66), o = ((i + 0.5) / n - 0.5) * 2, L = len * (0.45 + 0.75 * h) * (0.86 + 0.2 * Math.sin(T * 23 + i * 2)), w = R * (0.34 + 0.3 * hash2(i, 4, 66)), A = [], B = [], C = [], m = 7; for (let j = 0; j <= m; j++) { const k = j / m, X = x + 6 - L * k, Y = y + o * R * (0.8 + 0.9 * k) + Math.sin(T * 26 - k * 6 + i * 1.7) * R * 0.42 * k, r = w * Math.pow(1 - k, 0.75); A.push([X, Y - r]); B.unshift([X, Y + r]); C.unshift([X, Y - r * 0.1]); } Duo.poly(q, [...A.map(p => [p[0], p[1] - 1]), ...B.map(p => [p[0], p[1] + 1])], NHW_N[2]); Duo.poly(q, [...A, ...B], NHW_N[i % 2 ? 4 : 5]); Duo.poly(q, [...A, ...C], NHW_N[i % 2 ? 6 : 7]); if (i % 3 === 0) Duo.poly(q, [...A.slice(0, 5), ...C.slice(3)].map((p, z) => z < 5 ? p : [p[0], p[1] - w * 0.55]), NHW_N[9]); }
}
// its feathers: two vanes of light, ribbed
function nhwVanes(q, x, y, S) { for (const s of [1, -1]) { const F = (a, m) => [x + a * S, y + s * m * S], up = s < 0; Duo.poly(q, [F(12, 3), F(-9, 20), F(27, 21), F(60, 3)], NHW_N[1]); Duo.poly(q, [F(14, 3), F(-6, 18.4), F(26, 19.4), F(55, 3)], NHW_N[up ? 7 : 4]); if (up) Duo.poly(q, [F(-6, 18.4), F(-2, 14), F(30, 15), F(26, 19.4)], NHW_N[9]); for (let i = 0; i < 6; i++) Duo.poly(q, [F(16 + i * 7, 3), F(17.6 + i * 7, 3), F(1 + i * 5.4, 18), F(-0.8 + i * 5.4, 18)], NHW_N[up ? 5 : 2]); } }
// all of it, its point at X
function nhwSpear(q, T, X, y, R, u, len, sc = 1, stub = 0, tail = 1e9) {          // (stub: what sticks out behind the feathers; tail: how long the light torn off it can be yet)
  const x0 = X - len, xh = lerp(nhwHeadEdge(0, u, X, sc)[1], X - 58 * sc, u); if (R > 6 && tail > 12) nhwTongues(q, T, x0 - stub + 20, y, R, Math.min(60 + R * 7, tail)); if (u < 0.75) for (const s of [-1, 1]) nhwCord(q, [nhwHeadEdge(s * 0.98, u, X, sc)[0], y + s * lerp(109, 46 * sc, u)], [x0 - stub + 4, y], 1, T); nhwShaft(q, 'nhwSf', T, x0 - stub, xh + 14, y, R, T * 0.7 % 1); nhwVanes(q, x0, y, lerp(1, R / 7.6, clamp((R - 4.5) / 6, 0, 1))); nhwHead(q, 'nhwHd', T, X, y, u, sc);
}

// ---------------------------------------------------------------- their shadows, off them: black, nailed to the shaft, streaming out behind
// st: whose. (x, y): where it's nailed. s: size, out: 0 .. 1 how far it has been pulled out straight
function nhwFlag(q, T, st, flip, x, y, s, seed, out = 1) {
  if (!st || !st.w) return; const k = (st.sc || 1) * s, W = st.w * k * lerp(0.7, 1.3, out), Hh = st.h * k, n = 26, dr = (c, ox, oy) => { q.save(); q.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const f = i / n, src = flip ? (1 - f - 1 / n) : f, d = 1 - f, sx = Math.floor(clamp(src, 0, 1) * st.w), sw = Math.max(1, Math.ceil(st.w / n)); if (sx >= st.w) continue; const wv = Math.sin(T * 24 - d * 5.5 + seed * 2) * 9 * d * out * s + 5 * d * d * out, sq = 1 - 0.28 * d * out; q.drawImage(c, sx, 0, Math.min(sw, st.w - sx), st.h, Math.round(x - W * d + ox), Math.round(y - Hh * 0.52 * sq + wv + oy), Math.ceil(W / n) + 1, Math.round(Hh * sq)); } q.restore(); };
  // (dragged back by its nail: what was its back end leads)
  dr(Duo.tinted(st, NHW_N[7]), -1, -1); dr(Duo.tinted(st, NHW_N[4]), 1, 1); dr(Duo.tinted(st, NHW_N[0]), 0, 0);
}
const nhwFoeSt = (S, k) => { const v = nhwV(S.foes[k]); return v && v.st && v.st.w && v.alpha !== 0 ? v : null; };
// the arrow that holds one of them there: Tess's own, green at the end
const nhwPin = (q, x, y, z = 1) => { const F = (a, m) => [x - a * z, y - (a * 0.35 + m) * z]; Duo.poly(q, [F(0, -1.6), F(0, 1.6), F(22, 1.6), F(22, -1.6)], NHW_N[8]); Duo.poly(q, [F(14, 0), F(22, -5), F(28, -4), F(24, 0)], NHW_LEAF[1]); Duo.poly(q, [F(14, 0), F(22, 5), F(28, 4), F(24, 0)], NHW_LEAF[3]); };
// going through the tree: the three of them torn off the bark and off the ground, long, still held at their feet; then the feet let go
function nhwPeel(q, T, S) {
  const N = NHT, d = T - N.take; if (d < 0 || T > N.chase) return; const X = nhwTip(T), J = S.J; J.each(k => { const v = nhwFoeSt(S, k); if (!v) return; const o = J.at(k, T), t = d - 0.035 * k, G = NHF.bow.tr[NHF.bow.gt], x = Math.max(G[0] - 14 + k * 10, X - 150 - 62 * k), y = 180 + 8 * nhwK(t, 0, 0.1); if (t < 0) return;
    const go = nhwK(t, 0.09, 0.2), fx = lerp(o.x + 8, x - 30, go * go), fy = lerp(o.y - 1, y + 8, go), w = 20 * (1 - go); if (go < 1) { const A = [], B = []; for (let i = 0; i <= 8; i++) { const e = i / 8, px = lerp(fx, x, e), py = lerp(fy, y, e * e * 0.6 + e * 0.4) + Math.sin(e * 9 + T * 50) * 3, r = lerp(w, 13, e) * (0.6 + 0.8 * Math.abs(e - 0.5)); A.push([px - r * 0.3, py - r]); B.unshift([px + r * 0.3, py + r]); } Duo.poly(q, [...A.map(p => [p[0] - 1, p[1] - 1.5]), ...B], NHW_N[7]); Duo.poly(q, [...A, ...B], NHW_N[0]); }
    if (x - 160 < 660) { nhwFlag(q, T, v.st, v.flip, x, y, 0.95, k, nhwK(t, 0, 0.12)); nhwPin(q, x - 6, y - 4); } });
}
// ---------------------------------------------------------------- beside it through the wood: the trees lean after it as it goes, the three shadows stream out behind
const NHW_V = 1350;          // how fast the wood goes by, px a second
function nhwChase(q, T, S) {
  const N = NHT, d = T - N.chase, X = 452 + 74 * smooth(nhwK(d, 0.1, 1.3)) + 5 * Math.sin(T * 9), y = 170 + 4 * Math.sin(T * 5.3), off = NHW_V * d, R = 21, gy = 256;
  const wrap = (x, p) => ((x % p) + p) % p, near = x => Math.max(0, 1 - Math.abs(x - X + 60) / 420);
  q.drawImage(nhwSkyPic(), -8, -8); nhwHalo(q, 'nhwH5', T, X - 40, y, 60, 270, 1.25);
  { const F = nhwFarPic(NHF.pin), o = Math.round(wrap(off * 0.22, NHW_W)); q.save(); q.imageSmoothingEnabled = false; q.transform(1, 0, -0.16, 1, 0.16 * 210, 0); for (const i of [0, 1, 2]) q.drawImage(F, -8 - 60 - o + i * NHW_W, 24); q.restore(); }
  // the ground under it: silver where the light falls
  Duo.cel(q, 'nhwCg', T, 60, -8, gy - 28, NHW_W, 330 - gy + 28, null, { paint: g => { const y0 = gy - 28, h = 330 - y0, B = Duo.buf(NHW_W, NHW_H), D = B.D; for (let j = 0; j < h; j++) { const k = (j + 6) / h, z = 0.35 + 1.15 * k, ox = off * z * 0.62, r = j * B.w; for (let i = 0; i < NHW_W; i++) { const x = i - 8, u = (x - 320) / z + ox / z, n = Duo.nz(u * 0.018 + 5, j * 0.23), m = Duo.nz(u * 0.075 + 30, j * 0.5 + 9), I = Math.max(0, 1 - ((x - X + 70) / 330) ** 2) * (1 - 0.35 * k); D[r + i] = nhwMoss(0.7 + 1.6 * n + (2.4 + 5.2 * n + 2.2 * (m - 0.5)) * I, x, j, 0.7); } } B.g.putImageData(B.im, 0, 0, 0, 0, NHW_W, h); g.drawImage(B.c, 0, 0, NHW_W, h, -8, y0, NHW_W, h); } });
  // the trees behind it, lit as it goes past them, bent over after it
  const tree = (x, yb, i, k, lean, a) => { const t = NHF.pin.tr[i]; q.save(); q.globalAlpha *= a; q.translate(Math.round(x - t[0]), yb - t[2]); nhwBoleDraw(q, NHF.pin, i, k, lean); q.restore(); };
  for (let i = 0; i < 9; i++) { const P = 1010, x = P - 190 - wrap(off * 0.55 + i * 112 + 30 * hash2(i, 1, 77), P), id = [1, 2, 0, 5, 3][i % 5], past = X - x, lean = 0.05 + 0.3 * smooth(nhwK(past, -70, 60)) - 0.13 * nhwK(past, 200, 520), I = near(x); if (x < -120 || x > 760) continue; tree(x, gy - 6 + (i % 3) * 7, id, 0, lean, 1); if (I > 0.05) tree(x, gy - 6 + (i % 3) * 7, id, past < 0 ? 1 : 2, lean, Math.min(1, Math.ceil(I * 6.5) / 5)); }
  // it, and what it's carrying
  nhwSpear(q, T, X, y, R, 1, 470, 1.5); let j = 0; S.J.each(k => { const v = nhwFoeSt(S, k); if (!v) return; const x = X - 132 - 92 * k, Y = y + 14 + [4, -5, 7][k % 3], big = S.J.of(k).tall > 100 ? 0.72 : 1; nhwFlag(q, T, v.st, v.flip, x, Y, 1.12 * big, k + 3, 1); nhwPin(q, x - 7, Y - 12, 1.3); j++; });
  // needles, bark and leaves in the wash of it
  for (let i = 0; i < 54; i++) { const h = hash2(i, 1, 78), z = 0.5 + 1.1 * h, x = 700 - wrap(off * z * 0.9 + 800 * hash2(i, 2, 78), 800), Y = 60 + 230 * hash2(i, 3, 78) + 16 * Math.sin(T * 9 + i), a = T * 14 + i, s = (1.6 + 3 * hash2(i, 4, 78)) * z, c = Math.cos(a), e = Math.sin(a), I = near(x); Duo.poly(q, [[x - c * s * 1.5, Y - e * s], [x + e * s * 0.5, Y - c * s * 0.5], [x + c * s * 1.5, Y + e * s], [x - e * s * 0.5, Y + c * s * 0.5]], i % 4 ? NHW_N[I > 0.6 ? 7 : I > 0.3 ? 5 : 3] : NHW_G[I > 0.5 ? 7 : 5]); }
  // the near ones, black, between it and us
  for (let i = 0; i < 1; i++) { const P = 2050, x = P - 700 - wrap(off * 1.9 + 640, P), t = NHF.pin.tr[4]; if (x < -160 || x > 800) continue; q.save(); q.translate(Math.round(x - t[0]), 330 - t[2]); nhwBoleDraw(q, NHF.pin, 4, 0, 0.1); q.globalAlpha *= 0.34; nhwBoleDraw(q, NHF.pin, 4, x > X ? 1 : 2, 0.1); q.restore(); }
}

// ---------------------------------------------------------------- the same thing from behind and above, going away down the road it makes
// its shaft is three and a half of the wood's own measures thick; NHW_AH: how high over the ground it flies
const NHW_AH = 2.1;
function nhwAway(q, T, E, z, S) {
  const f = NHL.f, L = 34, R = 1.75, P = (d, X, Y) => [320 + f * X / (z + d), E.yh + f * (E.H - NHW_AH - Y) / (z + d)], px = f / z, w = 0.14 * Math.sin(T * 34);
  if (px < 1.6) { const p = P(0, 0, 0), s = Math.max(8, px * 3.4) + 1.6 * Math.sin(T * 40); Duo.poly(q, [[p[0] - s * 1.6, p[1]], [p[0], p[1] - s * 1.5], [p[0] + s * 1.6, p[1]], [p[0], p[1] + s]], NHW_N[6]); Duo.poly(q, [[p[0] - s, p[1]], [p[0], p[1] - s], [p[0] + s, p[1]], [p[0], p[1] + s * 0.5]], NHW_N[9]); return; }
  // the head, far end first
  const HD = (a, b) => P(L + a, b, 0); Duo.poly(q, [HD(-3, -6.2), HD(1, -R), HD(1, R), HD(-3, 6.2), HD(16, 0)], NHW_N[1]); Duo.poly(q, [HD(-2.2, -5.6), HD(1.4, -R), HD(1.4, 0), HD(15, 0)], NHW_N[9]); Duo.poly(q, [HD(-2.2, 5.6), HD(1.4, R), HD(1.4, 0), HD(15, 0)], NHW_N[6]);
  // the shaft: rows of planks of light round it
  const n = 9, ring = d => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI + Math.PI * i / n; return P(d, Math.cos(a) * R, -Math.sin(a) * R - 0.2); }), A = ring(0), B = ring(L + 1); for (let i = 0; i < n; i++) Duo.poly(q, [A[i], A[i + 1], B[i + 1], B[i]], NHW_N[[3, 5, 7, 9, 8, 7, 6, 4, 2][i]]);
  for (let j = 0; j < 7; j++) { const u = ((j / 7 + T * 1.1) % 1) * L, a = ring(u), b = ring(u + 1.6); for (let i = 1; i < n - 1; i++) Duo.poly(q, [a[i], a[i + 1], b[i + 1], b[i]], NHW_N[i < 5 ? 6 : 3]); }
  // the near end of it, cut across: the moon's face
  { const C = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU; return P(0, Math.cos(a) * R, Math.sin(a) * R); }), D = C.map(p => [lerp(P(0, 0, 0)[0], p[0], 0.72), lerp(P(0, 0, 0)[1], p[1], 0.72)]); Duo.poly(q, C, NHW_N[3]); Duo.poly(q, D, NHW_N[6]); Duo.poly(q, D.map(p => [p[0] - px * 0.2, p[1] - px * 0.3]).slice(8, 18), NHW_N[8]); }
  const fin = (a, c, e) => { const x = Math.cos(a), y = Math.sin(a), Q = (d, r) => P(d, x * r, y * r); Duo.poly(q, [Q(0, R * 0.9), Q(-1.4, 5.4), Q(4, 5.4), Q(9, R * 0.9)], NHW_N[1]); Duo.poly(q, [Q(0.3, R), Q(-0.9, 5), Q(3.8, 5), Q(8, R)], NHW_N[c]); Duo.poly(q, [Q(-0.9, 5), Q(3.8, 5), Q(4, 4.2), Q(-0.6, 4.2)], NHW_N[e]); for (let i = 0; i < 4; i++) Duo.poly(q, [Q(1.4 + i * 1.6, R), Q(1.8 + i * 1.6, R), Q(0.3 + i * 1, 4.8), Q(-0.1 + i * 1, 4.8)], NHW_N[Math.max(1, c - 2)]); }; fin(3.9 + w, 3, 5); fin(5.52 + w, 3, 4); fin(2.44 + w, 7, 9); fin(0.7 + w, 6, 8);
  // the three of them, black, flapping along behind on their nails
  if (S) S.J.each(k => { const v = nhwFoeSt(S, k), side = [-1, 1, 0.1][k % 3], zz = 3 + 7 * k, sc = f / (z + zz) * 7.2 / 80; if (!v || sc < 0.03) return; const p = P(zz, side * (R + 1.4), -0.6 - 0.5 * k), o = 0.7 * Math.sin(T * 26 + k * 2), st = v.st, c = (st.sc || 1) * Math.min(3, sc) * (80 / Math.max(60, S.J.of(k).tall)), W = st.w * c, H = st.h * c, dr = (col, ox, oy) => { q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(p[0] + ox), Math.round(p[1] + oy)); q.scale(side < 0 ? 1 : -1, 1); q.transform(1, 0.22 + 0.16 * o, -0.25 * o, 1, 0, 0); q.drawImage(Duo.tinted(st, col), 0, 0, st.w, st.h, -W * 0.96, -H * 0.3, W * (0.95 + 0.1 * o), H); q.restore(); }; dr(NHW_N[6], -1, -1); dr(NHW_N[0], 0, 0); });
}

// ---------------------------------------------------------------- the lake at the end of the world, and the water standing up
const nhwLake = lit => Duo.still('nhwLk' + lit, NHW_W, 34, (put, D, W, H) => {
  for (let x = 0; x < W; x++) { const h = 4 + 5 * Duo.fbm(x * 0.013 + 3, 4) + 2 * hash2(x, 3, 4); for (let y = Math.round(10 - h); y < 11; y++) put(x, y, nhwTone(lit ? 1.2 : 0.8, x, y, 0.6)); for (let y = 11; y < H; y++) { const k = (y - 11) / 23, g = Duo.nz(x * 0.045 / (0.3 + k), y * 1.9 + 9), m = Math.max(0, 1 - Math.abs(x - 328) / (26 + 90 * k)); let v = (lit ? 2.4 : 1.7) + 1.1 * (1 - k) + (g > 0.62 ? 1.4 : 0) + m * (lit ? 5 : 1.6) * (g > 0.42 ? 1 : 0.35); put(x, y, nhwTone(v, x, y, 0.5)); } }
});
// Water thrown up from one place, as it really goes: every bit of it keeps the way it was thrown, and falls. So a pixel is looked up by the throw that would have brought it there
// (u: which way over, vy: how hard), and the jets, the streaks and the holes in it are drawn just once, there: they stretch, lean out, come to bits and come down by themselves.
const NHW_JET = {};
function nhwJets(o) {
  const k = o.sd + '_' + o.n; if (NHW_JET[k]) return NHW_JET[k]; const M = 1024, L = new Float32Array(M + 1), wd = o.wide, sd = o.sd; for (let i = 0; i <= M; i++) { const u = i / M * 2 - 1, a = Math.abs(u) / wd; if (a < 1) L[i] = Math.pow(1 - a ** 2.4, 0.55) * (o.lo + 0.34 * Duo.nz(u * 5 + sd * 7, 4) + 0.15 * (Duo.nz(u * 19 + sd * 3, 9) - 0.4)); }
  for (let j = 0; j < o.n; j++) { const c = ((j + 0.1 + 0.8 * hash2(j, sd, 2)) / o.n * 2 - 1) * wd * 0.92, w = (o.pt ? 0.1 : 0.017) + 0.09 * hash2(j, sd, 3) ** 1.6, H = (0.55 + 0.46 * hash2(j, sd, 1)) * Math.pow(1 - Math.min(1, Math.abs(c) / wd) ** 2.6, 0.5); for (let i = Math.max(0, Math.ceil((c - w + 1) / 2 * M)); i <= Math.min(M, (c + w + 1) / 2 * M); i++) { const e = (i / M * 2 - 1 - c) / w, v = H * (o.pt ? 1 - Math.abs(e) ** 1.3 : Math.pow(Math.max(0, 1 - e * e), 0.42)); if (v > L[i]) L[i] = v; } }
  return (NHW_JET[k] = L);
}
// (cx, yb): where it goes up; d: since when. o: sd which one, n jets, wide how far over they lean, lo how high it is between them, V how hard, g how fast it falls, lit how bright, thin when it starts to tear
function nhwPlume(q, name, d, cx, yb, o) {
  const { V, g } = o, top = d < V / g ? V * d - g * d * d / 2 : V * V / g / 2 - g * (d - V / g) ** 2 / 2; if (d <= 0 || top < 3) return; const J = nhwJets(o), W = Math.min(340, 14 + V * d * 1.15 * o.wide), P = NHW_P, H = Math.min(yb + 8, top * 1.03 + 3); let Y = -1e9, k0 = 0, vk = 0, z = 0, gone = 0, zz = 0;
  Duo.cel(q, name, d, 24, cx - W, yb - H, W * 2, H + 3, (x, y, D) => {
    if (y !== Y) { Y = y; z = yb - y; const a = Math.max(0.02, D - 0.42 * D * (1 - clamp(z / (top + 1), 0, 1)) ** 1.3), vy = (z + g * a * a / 2) / a; k0 = vy > 1 ? 1 / (a * vy) : 0; vk = vy / V; gone = clamp((D - o.thin) * 0.95, 0, 0.8) * (0.5 + 0.55 * clamp(z / 120, 0, 1)); zz = 3.6 * Math.exp(-z / 70); }
    if (!k0) return 0; const r = (x + 0.5 - cx + 2.6 * Math.sin(y * 0.07 + x * 0.025)) * k0, ra = r < 0 ? -r : r, u = r / (0.55 + ra), i = (u + 1) * 512 | 0, m = J[i]; if (vk > m) return 0;
    const st = Duo.nz(u * 30 + 400 + o.sd * 9, vk * 3.1 + 20), fi = Duo.nz(u * 84 + 700 + o.sd * 5, vk * 9 + 3), e = (m - vk) * V * D, c = st * 0.6 + fi * 0.4, h = gone * (e < 14 ? 0.98 : 0.86); if (c < h) return 0;
    const l = J[i > 5 ? i - 6 : 0], R = J[i < 1018 ? i + 6 : 1024]; if (e < 2.4) return P[u < 0.3 ? 9 : 7]; if (l < vk) return P[9]; if (R < vk) return P[3]; if (h > 0 && c < h + 0.05) return P[7];
    return nhwTone(clamp(o.lit + zz + 4.6 * (st - 0.46) + 1.8 * (fi - 0.5) + (e < 8 ? 1.6 : 0) - 1.4 * u + 12 * clamp(R - l, -0.09, 0.09), 1.2, 9.2), x, y, 0.5);
  }, { ph: o.ph || 0 });
}
// drops off the ends of it, long with speed
function nhwSpray(q, d, cx, yb, o) {
  if (d <= 0.05) return; for (let i = 0; i < o.nd; i++) { const u = (hash2(i, o.sd, 72) - 0.5) * 2, vy = o.V * (0.5 + 0.62 * hash2(i, o.sd, 71)) * Math.sqrt(1 - Math.abs(u) ** 2.6 * 0.8), vx = u * o.V * 0.66 * o.wide, t = d - 0.05 * hash2(i, o.sd, 73), x = cx + vx * t, z = vy * t - o.g * t * t / 2; if (z < 2 || z > yb + 8) continue; const Vy = o.g * t - vy, l = Math.hypot(vx, Vy) || 1, s = 1 + 3 * hash2(i, o.sd, 74) ** 2.2, L = s * (1 + l * 0.006), c = vx / l, n = Vy / l, y = yb - z; if (s < 1.5) { Duo.rect(q, x, y, 1, l > 260 ? 2 : 1, NHW_N[i % 3 ? 7 : 9]); continue; } Duo.poly(q, [[x - c * L * 1.8, y - n * L * 1.8], [x - n * s * 0.8, y + c * s * 0.8], [x + c * s, y + n * s], [x + n * s * 0.8, y - c * s * 0.8]], NHW_N[i % 4 ? 8 : 6]); }
}
// the boiling at the foot of it, and the mist that rolls out from there along the end of the world
function nhwBoil(q, d, cx, yb) {
  if (d <= 0) return; const W = Math.min(338, 24 + 330 * (1 - Math.exp(-d * 2.6))), A = 20 * (1 - Math.exp(-d * 9)) * (1 - 0.75 * nhwK(d, 0.9, 2.2)); Duo.cel(q, 'nhwBo', d, 20, cx - W, yb - A * 3 - 2, W * 2, A * 3 + 9, (x, y, D) => { const u = (x - cx) / W, a = u < 0 ? -u : u; if (a >= 1) return 0; const n = Duo.fbm(x * 0.034 + 60 - Math.sign(u) * D * 1.1, D * 1.7 + 8), h = A * (0.35 + 2.6 * Math.max(0, n - 0.3)) * Math.pow(1 - a * a, 0.6) * (0.55 + 0.75 * a), z = yb - y; if (z > h) return z < h * 1.5 + 2 && bayer(x, y) < 0.36 * (1 - (z - h) / (h * 0.5 + 3)) ? NHW_P[4] : 0; if (z < -3 - 3 * n) return 0; const e = h - z; return e < 1.7 ? NHW_P[9] : nhwTone(8.6 - e * 0.24 + 4 * (Duo.nz(x * 0.12 + 90, y * 0.2 + D * 3) - 0.5), x, y, 0.8); });
}
const NHW_UP = [{ sd: 3, n: 13, wide: 0.8, lo: 0.5, V: 850, g: 1180, lit: 2.7, thin: 0.6, nd: 130 }, { sd: 8, n: 9, wide: 0.9, lo: 0.42, V: 560, g: 1010, lit: 4.4, thin: 0.42, ph: 0.5, nd: 60 }];
// the front of it going out over the wood: a bank of spray and torn needles, as high as the trees and half again
const nhwBank = i => Duo.still('nhwBk' + i, 760, 60, (put) => { for (let x = 0; x < 760; x++) { const h = 24 + 46 * (Duo.fbm(x * 0.03 + 11 + i * 30, 5 + i * 3) - 0.4); for (let y = 0; y < 60; y++) { const z = 59 - y, e = h - z; if (e < 0) { if (Duo.nz(x * 0.2 + i * 9 + 40, y * 0.2) > 0.72 && e > -12) put(x, y, NHW_P[7]); continue; } const n = Duo.nz(x * 0.09 + i * 7 + 20, y * 0.11 + 3); if (n < 0.34 - e * 0.012 || bayer(x, y) > 0.3 + e * 0.05) continue; put(x, y, nhwTone(e < 2 ? 9 : 8.4 - e * 0.11 + 3 * (n - 0.5), x, y, 0.8)); } } });
// the moon coming up out of it, whole again, the water running off it; then home
const nhwMoonUp = (T, E) => { const N = NHT, d = T - N.burst, r = smooth(nhwK(d, 0.5, 1.6)), k = nhwK(T, N.over + 1.05, N.over + 1.95), e = k * k * (3 - 2 * k); return { x: lerp(320, 338, e), y: T < N.over ? lerp(E.yh + 74, E.yh - 62, r) : lerp(E.yh - 96, 72, e), R: lerp(T < N.over ? 66 : 104, 19, e), wet: 1 - nhwK(d, 1.1, 2.3) }; };
function nhwRun(q, T, m) {          // off its underside, in ropes
  if (m.wet <= 0.02) return; for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13 * 2 - 1, W = Math.sqrt(1 - u * u) * m.R, x = m.x + u * m.R * 0.96, y0 = m.y + W - 3, L = (22 + 52 * hash2(i, 1, 85)) * m.wet * (0.8 + 0.3 * Math.sin(T * 9 + i)), w = (1.5 + 3.4 * hash2(i, 2, 85)) * Math.min(1, m.wet * 2.2); if (w < 1) continue; Duo.poly(q, [[x - w - 1, y0 - 4], [x + w + 1, y0 - 4], [x + 1, y0 + L + 2], [x - 1, y0 + L + 2]], NHW_N[3]); Duo.poly(q, [[x - w, y0 - 4], [x + w, y0 - 4], [x + 0.4, y0 + L], [x - 0.6, y0 + L]], NHW_N[6]); Duo.poly(q, [[x - w, y0 - 4], [x, y0 - 4], [x - 0.6, y0 + L]], NHW_N[9]); for (let j = 0; j < 2; j++) { const f = (T * 1.7 + hash2(i, 3 + j, 85)) % 1; Duo.rect(q, x - 1, y0 + L + 40 * f * f, 2, 4, NHW_N[7]); } }
}
// their shadows let go of it and come home: back up the road at us, flat on the ground, faster and faster
function nhwComing(q, T, S, E) {
  const N = NHT; if (T < N.back || T >= N.home) return; const f = NHL.f, L = []; S.J.each(k => { const v = nhwFoeSt(S, k), u = nhwK(T, N.back + 0.05 * k, N.home - 0.06 + 0.03 * k); if (v && u > 0) L.push([k, v, 620 * Math.pow(5.2 / 620, u ** 1.1)]); }); L.sort((a, b) => b[2] - a[2]);
  for (const [k, v, z] of L) { const px = f / z, x = 320 + [-2.6, 2.4, 0][k % 3] * px * (S.J.n > 1 ? 1 : 0), y = E.yh + E.H * px, c = Math.max(7, px * 7.5) / S.J.of(k).tall * (v.st.sc || 1), W = v.st.w * c * 1.15, H = v.st.h * c * 1.5, sw = 0.24 * Math.sin(T * 23 + k * 2); if (y - H > 340) continue; const g = c * 2.2, o = 1 + Math.min(3, px * 0.05); for (const [col, dx, dy] of [[NHW_N[8], -o, -g - o], [NHW_N[6], o, -g - o], [NHW_N[0], 0, -g], [NHW_N[0], 0, g], [NHW_N[0], -g, 0], [NHW_N[0], g, 0]]) { q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x + dx), Math.round(y + dy)); q.transform(1, 0, sw, 1, 0, 0); q.drawImage(Duo.tinted(v.st, col), 0, 0, v.st.w, v.st.h, -W / 2, -H, W, H); q.restore(); } }
if (T > N.home - 0.034) Duo.rect(q, -9, -9, 660, 380, NHW_N[0]);
}

// ---------------------------------------------------------------- the shadows land
// where they stand, all together: the middle of them, half how wide they are, how tall
const nhwHerd = (S, T) => { let a = 1e9, b = -1e9, y = 0, h = 0; S.J.each(k => { const o = S.J.at(k, T), t = S.J.of(k).tall, w = Math.min(60, 20 + t * 0.34); a = Math.min(a, o.x - w); b = Math.max(b, o.x + w); y = Math.max(y, o.y); h = Math.max(h, t); }); return { x: (a + b) / 2, w: (b - a) / 2, y, h: Math.min(h, 120) }; };
// It comes in from the right as fast as the arrow went, and doesn't stop at them: each one's own shadow, up through it and out of the far side, dragged long and torn at the front. Then it drops flat and goes back in under them
function nhwThrough(q, T, S, back) {
  const d = T - NHT.slam; if (d < 0 || d > 0.8) return; S.J.each(k => {
    const J = S.J.of(k), o = S.J.at(k, NHT.slam), now = S.J.at(k, T), h = Math.min(120, J.tall), e = d - 0.012 * k; if (e < 0) return; const out = 1 - Math.exp(-e * 15), flat = smooth(nhwK(e, 0.14, 0.46)), in_ = smooth(nhwK(e, 0.34, 0.66)), z = 1 - nhwK(e, 0.16, 0.6), v = nhwFoeSt(S, k);
    if (back && v) { const st = v.st, sc = st.sc || 1, W = st.w * sc, H = st.h * sc, n = 30, str = 1 + (0.9 + 0.35 * hash2(k, 1, 138)) * out * (1 - in_), x1 = lerp(o.x, now.x, in_) + W / 2, dr = (c, ox, oy) => { q.save(); q.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const f = i / n, g = 1 - f, t = hash2(i, k, 136), src = v.flip ? 1 - f - 1 / n : f, sx = Math.floor(clamp(src, 0, 1) * st.w), sw = Math.min(Math.ceil(st.w / n), st.w - sx), sq = lerp(1, 0.13, flat) * (1 - nhwK(e, 0.56, 0.78)) * (1 + 0.5 * out * g * (Duo.nz(i * 0.45 + k * 5, 7) - 0.35)), w = W * str / n, x = x1 - W * str * g; if (sw < 1) continue; q.drawImage(c, sx, 0, sw, st.h, Math.round(x + ox), Math.round(o.y + (st.oy + 0) * sq + 9 * out * g * Math.sin(i * 0.9 + k + T * 20) * (1 - flat) + oy), Math.ceil(w) + 1, Math.round(H * sq)); } q.restore(); }; if (flat < 0.6) dr(Duo.tinted(st, NHW_N[5]), 0, -2); dr(Duo.tinted(st, NHW_N[0]), 0, 0); }
    if (z > 0) for (let i = 0; i < (back ? 4 : 2); i++) { const a = hash2(i, k + 3, back ? 131 : 132), b = hash2(i, k + 3, 133), c = hash2(i, k + 3, 134), up = back ? 0.2 + 0.7 * (i + a) / 4 : 0, an = Math.PI + (back ? 0.1 + 0.8 * up : -0.03), far = (60 + 90 * b) * out, y = (back ? o.y - h * 0.7 * up : o.y + 4 + i * 4) + Math.sin(an) * far * 0.6 + 190 * e * e * up; if (y < o.y + 14) nhwRag(q, o.x - 10 + Math.cos(an) * far, y, an + e * (b - 0.5) * 2, (46 + 40 * c) * (0.4 + 0.6 * z), (back ? 19 + 13 * a : 13 + 6 * a) * z, (c - 0.5) * 1.3, 4, 0, i * 7 + k * 31 + (back ? 3 : 4)); }
  });
}
// and then it won't lie down: it runs out from under them over the ground and up the trees behind, until there's nothing else
function nhwFlood(q, T, S) {
  const N = NHT, k = nhwK(T, N.over - 0.3, N.over); if (k <= 0) return; const m = nhwHerd(S, N.over - 0.3), R = 30 + 560 * k ** 2.1; Duo.cel(q, 'nhwFl', T, 24, m.x - R * 1.3 - m.w, -8, R * 2.6 + m.w * 2, 348, (x, y, t) => {
    const dx = Math.max(0, Math.abs(x - m.x) - m.w), dy = y < m.y ? (m.y - y) * 0.85 : (y - m.y) * 3, D = Math.hypot(dx, dy); if (D > R * 1.35) return 0; const a = Math.atan2(dy, x - m.x), n = Duo.nz(a * 3.4 + 40, D * 0.012 - t * 1.4 + 60) * 0.62 + Duo.nz(a * 11 + 80, D * 0.03 - t * 2 + 90) * 0.38, r = R * (0.42 + 1.05 * n), e = r - D; return e < 0 ? 0 : e < 2 ? NHW_P[8] : e < 4 ? NHW_P[3] : NHW_P[e < 16 && n > 0.55 ? 1 : 0];
  });
}
// a shadow running in along the ground to the one it belongs to (feet first, long with speed), and up over them
const NHW_FLAT = { tr: [[9999, 1, 0]], gt: 0 };
const nhwHome1 = k => NHT.slam - 0.035 + 0.012 * k;          // when k's gets to its feet
function nhwRunIn(q, T, S) {
  const N = NHT; if (T < N.home || T > N.slam + 0.02) return; S.J.each(k => { const v = nhwFoeSt(S, k); if (!v) return; const t = nhwHome1(k), u = nhwK(T, t - 0.36, t), o = S.J.at(k, T); if (u <= 0 || T > t + 0.06) return; const cl = nhwK(T, t, t + 0.06), x = lerp(780, o.x + 6, u ** 1.15), y = lerp(o.y - 14 + 10 * k, o.y - 1, u), C = nhwLay([x, y], S.J.of(k).tall * (1 - cl), { x: x - 200, y: y + 5, f: 1, o: 1, g: 1, r: 2.7 - 0.6 * u }, NHW_FLAT, null, 0, k, T); const H = Math.max(22, v.st.w * (v.st.sc || 1) * 0.3), Y = Math.round(y), X = Math.round(x) - 5;          // (the front of it is torn to points, the middle first: somebody broad at the feet would have a square end)
    for (const [c, ox, oy] of [[NHW_N[8], -1, -1], [NHW_N[0], 0, 0]]) { q.save(); q.translate(ox, oy); q.beginPath(); for (let i = -90; i <= 90; i++) { const a = i * 0.13 + 0.9 * Duo.nz(i * 0.09, k * 7 + 3) + k * 0.4 + 40, f = a - Math.floor(a), h = hash2(Math.floor(a), k, 163); q.rect(X + Math.round(56 * Math.min(2.2, Math.abs(i) / H) ** 1.3 + (14 + 40 * h) * Math.abs(2 * f - 1) ** 0.8), Y + i, 1100, 1); } q.clip(); nhwLayDraw(q, C, v.st, v.flip, false, c); q.restore(); } });
}
// Seen from over the wood: at the other end of the road the three of them stand up out of the trees, black, as tall as the moon. They're only shadows. It comes up behind them and they don't last.
function nhwGiants(S) {          // [which picture of them, how wide, how tall, their feet, how tall they get, how far they rear, when]
  const M = S.mem; if (M.giants) return M.giants; const L = [], n = S.J.n, at = n === 1 ? [[326, 206, 0]] : n === 2 ? [[196, 150, 0.07], [392, 206, 0]] : [[330, 226, 0], [128, 138, 0.07], [530, 152, 0.12], [40, 110, 0.16]]; let i = 0; S.J.each(k => { const v = nhwFoeSt(S, k), p = at[i++]; if (!v || !p) return; const st = v.st, c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); const I = g.getImageData(0, 0, st.w, st.h).data, A = new Uint8Array(st.w * st.h); let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (I[(y * st.w + x) * 4 + 3] > 90) { A[y * st.w + x] = 1; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 <= x0) return; const w = x1 - x0 + 1, h = y1 - y0 + 1, low = w > h * 1.05, f = v.flip ? -1 : 1; L.push({ A, W: st.w, H: st.h, w, h, x0, x1, y1, f, x: p[0], tall: p[1] * (low ? 0.8 : 0.84), rear: low ? 0.5 : 0.1, t: p[2], sd: k * 17 }); });
  return (M.giants = L.sort((a, b) => a.tall - b.tall));
}
function nhwBlack(q, T, E, S) {
  const N = NHT, d = T - N.over, yb = E.yh + E.H * 0.72 + 14, G = nhwGiants(S), m = nhwMoonUp(T, E), brk = nhwK(d, 0.8, 1.7), Q = G.map(o => { const u = nhwK(d, o.t, o.t + 0.3), r = u < 1 ? 1.1 * (1 - (1 - u) ** 3) : 1 + 0.1 * Math.exp(-(d - o.t - 0.3) * 9), a = o.rear * smooth(nhwK(d, o.t + 0.04, o.t + 0.42)) * (1 + 0.12 * Math.sin(d * 7 + o.sd)), c = o.tall / o.h; return { o, c, r, cs: Math.cos(a), sn: Math.sin(a) * o.f, px: o.x + o.f * o.w * c * (o.rear > 0.3 ? 0.32 : 0.1), pu: o.rear > 0.3 ? (o.f > 0 ? o.x1 - o.w * 0.18 : o.x0 + o.w * 0.18) : (o.x0 + o.x1) / 2 + o.f * o.w * 0.1 }; });
  const inside = (x, y, fall) => { for (let i = Q.length - 1; i >= 0; i--) { const p = Q[i], dx = x - p.px, dy = (y - fall - yb) / p.r, lx = dx * p.cs + dy * p.sn, ly = -dx * p.sn + dy * p.cs, U = (p.pu + lx / p.c) | 0, V = (p.o.y1 + 1 + ly / p.c) | 0; if (U >= 0 && V >= 0 && U < p.o.W && V < p.o.H && p.o.A[V * p.o.W + U]) return i + 1; } return 0; };
  for (const p of Q) { const o = p.o, X = [], Y = []; for (const [u, v] of [[o.x0, o.y1 - o.h], [o.x1, o.y1 - o.h], [o.x0, o.y1 + 1], [o.x1, o.y1 + 1]]) { const a = (u - p.pu) * p.c, b = (v - o.y1 - 1) * p.c; X.push(p.px + a * p.cs - b * p.sn); Y.push(yb + (a * p.sn + b * p.cs) * p.r); } const e = 9 + 16 * Math.max(0, 0.26 - d) * 4; p.b = [Math.min(...X) - e, Math.min(...Y) - e, Math.max(...X) + e]; }          // (nothing outside these to look for)
  const bx0 = Math.min(...Q.map(p => p.b[0])), by0 = Math.min(...Q.map(p => p.b[1])), bx1 = Math.max(...Q.map(p => p.b[2])), sm = Q.length ? clamp((Math.max(...G.map(o => o.h)) - 40) / 50, 0.12, 1) : 1; if (!Q.length) return;          // (sm: the edge of a small one, drawn this big, has to stay clean or nobody would know who it is)
  Duo.cel(q, 'nhwGi', T, 24, Math.floor(bx0 / 24) * 24, Math.floor(by0 / 24) * 24, Math.ceil((bx1 - bx0) / 24 + 1) * 24, yb - Math.floor(by0 / 24) * 24, (x, y, t) => {
    let hit = false; for (const p of Q) if (x > p.b[0] && x < p.b[2] && y > p.b[1]) { hit = true; break; } if (!hit) return 0; const z = yb - y, fl = (3 + 5 * clamp(z / 200, 0, 1)) * sm + 60 * Math.max(0, 0.26 - d), n1 = Duo.nz(x * 0.045 + 50, y * 0.045 + t * 1.5 + 9) - 0.5, n2 = Duo.nz(x * 0.045 + 90, y * 0.03 + t * 2.4 + 40) - 0.5; let fall = 0, c = 1; if (brk > 0) { const g = Duo.nz(x * 0.055 + 30, 3) * 0.7 + Duo.nz(x * 0.2 + 70, y * 0.012 + 8) * 0.3; fall = 330 * brk * brk * (0.25 + 1.5 * g); c = Math.abs(Duo.nz(x * 0.03 + 20, (y - fall) * 0.03 + 5) - 0.5) * 4 + 0.8 * Duo.nz(x * 0.12 + 11, (y - fall) * 0.05 + 7) - 1.75 * brk ** 0.8; if (c < 0) return 0; }
    const X = x + n1 * fl, Y = y + n2 * fl * 1.6, id = inside(X, Y, fall); if (!id) return 0; const mx = m.x - x, my = m.y - y, l = Math.hypot(mx, my) || 1, a = inside(X + mx / l * 2.4, Y + my / l * 2.4, fall); if (!a) return NHW_P[l < m.R * 1.9 ? 9 : 7]; if (brk > 0 && c < 0.09) return NHW_P[8]; if (a !== id && a > id) return NHW_P[5]; if (!inside(X, Y - 2.2, fall)) return NHW_P[7]; return NHW_P[Duo.nz(X * 0.035 + 8, Y * 0.02 + t * 0.6) > 0.64 && sm > 0.5 ? 1 : 0];
  });
  if (d < 1.5) for (let i = 0; i < 34; i++) { const h = hash2(i, 1, 96), a = (hash2(i, 2, 96) - 0.5) * 2, t = d - 0.12 * h, x = 320 + a * 90 + a * 190 * t, y = E.yh + 10 - 30 * h - (270 + 230 * h) * t * (0.5 + 0.5 * h) + 300 * t * t, s = (2 + 7 * hash2(i, 3, 96) ** 2) * (1 - 0.35 * t); if (t < 0 || y > E.yh + 20 || s < 1) continue; Duo.chunk(q, x, y, s, t * 7 + i, [NHW_N[0], NHW_N[0], NHW_N[1], NHW_N[4], NHW_N[8]], i + 9); }
}

// the black of it on them as it goes through: all over them, and down off them into the ground
const nhwOver1 = (T, k) => T >= NHT.slam && T < NHT.slam + 0.34 ? 1 - nhwK(T, NHT.slam + 0.07 + 0.02 * k, NHT.slam + 0.3 + 0.02 * k) : 0;
// what goes up when something that heavy comes down: needles and earth out to both sides of it, low, and settling
function nhwDust(q, x, y, d, tall, k) {
  if (d < 0 || d > 0.6) return; const z = 1 - nhwK(d, 0.1, 0.6), e = 1 - Math.exp(-d * 7), w = 20 + tall * 0.35; for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, k, 141), X = x + s * (w * 0.6 + (18 + 46 * h) * e), Y = y + 5 - (5 + 26 * hash2(i, k, 142)) * Math.sin(Math.min(1, d * 2.4 + 0.12) * Math.PI) - 2 * h, r = (1.6 + 3.6 * hash2(i, k, 143)) * z; if (r < 0.8) continue; if (i % 3) Duo.chunk(q, X, Y, r, d * 8 + i, NHW_WOOD, i + 3); else Duo.rect(q, X, Y, 4, 1, NHW_G[7]); }
}
// the ground where they stand, broken by it
function nhwCracks(q, x, y, s, d, seed) {
  if (d < 0) return; const k = 1 - Math.exp(-d * 22), hot = d < 0.12 ? 8 : d < 0.4 ? 5 : 3; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5 * hash2(i, seed, 93), L = s * (0.8 + 0.8 * hash2(i, seed, 94)) * k, A = [], B = []; let X = x, Y = y, b = a; for (let j = 0; j <= 6; j++) { const r = (1 - j / 6.4) * s * 0.07; A.push([X, Y - r]); B.unshift([X, Y + r]); b = a + (hash2(i * 7 + j, seed, 95) - 0.5) * 1.5; X += Math.cos(b) * L / 6; Y += Math.sin(b) * L / 6 * 0.4; } Duo.poly(q, [...A.map(p => [p[0], p[1] - 1.5]), ...B.map(p => [p[0], p[1] + 1.5])], NHW_N[0]); Duo.poly(q, [...A, ...B], NHW_N[hot]); }
}
// ---------------------------------------------------------------- the light on the fighters: everyone is drawn into the night, with the moon's edge on them
const nhwV = u => View.vis.find(v => v && v.u === u);          // (the row of them is sorted while it's drawn: found by who it is)
const nhwUnit = (S, who) => who === 'actor' ? S.a.actor : who === 'partner' ? S.a.partner : S.foes[who];
function nhwEdge(st, side, col) {
  const L = st._nw || (st._nw = {}), k = side + col; let e = L[k]; if (!e) e = L[k] = { c: document.createElement('canvas'), k: -1 }; if (e.k !== st.drawn) { e.k = st.drawn; if (e.c.width < st.w || e.c.height < st.h) { e.c.width = st.w; e.c.height = st.h; } const g = e.c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, e.c.width, e.c.height); g.drawImage(st.c, st.w * (side ? 3 : 2), 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, e.c.width, e.c.height); }
  return { c: e.c, w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc };
}
// how the light falls on one of them at T: [the night over them, how much of it, the edge on their left, on their right]
function nhwDressOf(T, S, who, o) {
  const foe = typeof who === 'number', N = NHT; if (T < N.wood) { const k = nhwK(T, N.out, N.dark); return ['#070c1a', 0.8, k < 0.6 ? 8 : 5, k < 0.6 ? 9 : 6]; } if (T >= N.over) return ['#0d172c', foe ? 0.42 : 0.2, foe ? 8 : 5, foe ? 4 : 8];
  if (T >= N.loose + 0.03) { const L = nhwMoonLight(T, S); return foe ? ['#0a1328', T < N.take ? 0.5 : 0.24, 5, L.o > 0.6 ? 9 : 7] : ['#0a1328', 0.26, 5, 9]; }
  if (T >= N.climb) { const g = nhwMoonAt(T), hush = T > N.taut && T < N.loose, b = g.m > 0.6 ? 9 : g.m > 0.3 ? 8 : 6; return foe ? ['#0a1328', hush ? 0.62 : 0.42, b, 5] : ['#0a1328', hush ? 0.4 : 0.26, 5, b]; }
  // (in the wood: by where the lantern is)
  const L = nhwLight(T, S), I = nhwBright(L, o.x, o.y), right = L.x > o.x, back = L.y < o.y - 14, far = Math.abs(L.x - o.x) < 34; if (!foe && who === 'partner') return ['#0a1328', L.o > 0.2 ? 0.12 : 0.5, 7, 9]; if (!foe && T > N.drop && T < N.perch) return ['#0a1328', 0.04, 9, 9]; if (I < 0.06) return ['#070c1a', foe ? 0.66 : 0.6, 5, 6];          // (down among them in the light: she's the one to look at)
  const a = back ? 0.6 - 0.2 * I : 0.34 - 0.24 * Math.min(1, I), hi = I > 0.6 ? 8 : I > 0.2 ? 7 : 6, lo = far ? hi : back ? 5 : 3, hot = foe && (S.mem.nails.some(n => !n.still && n.k === who && T >= n.t0 && T < n.t0 + 0.07) || T >= N.crack + 0.04 && T < N.crack + 0.1 || T >= N.mid - 0.1 && T < N.mid - 0.04); if (hot) return ['#03050c', 0.86, 9, 9]; return ['#0a1328', a, right && !far ? lo : hi, right || far ? hi : lo];
}
function nhwDress(q, T, S, who) {
  const u = nhwUnit(S, who); if (!u || PairScene.hides(u)) return; const v = nhwV(u), o = typeof who === 'number' ? S.J.at(who, T) : Duo.at(S, who, T); if (!v || !v.st || !v.st.w || !o || v.alpha === 0) return; const D = nhwDressOf(T, S, who, o); const al = v.alpha == null ? 1 : v.alpha; Duo.shape(q, v, D[0], { alpha: D[1] * al });
  const cl = typeof who === 'number' ? nhwOver1(T, who) : 0; if (cl > 0) { const h = Math.round((S.J.of(who).tall + 30) * cl), Y = Math.round(v.y + (v.lift || 0)); q.save(); q.beginPath(); for (let i = 0; i < 80; i++) { const x = Math.round(v.x) - 120 + i * 3, y = Y - h - Math.round(26 * (Duo.nz(i * 0.21, who * 5 + 2) - 0.5) + 5 * (hash2(i, who, 135) - 0.5)); q.rect(x, y, 3, 40 + Y - y); } q.clip(); Duo.shape(q, v, NHW_N[0], { alpha: 0.92 }); q.restore(); }
  const at = { flip: v.flip, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv, alpha: al }, y = v.y + (v.lift || 0); Duo.blit(q, nhwEdge(v.st, v.flip ? 1 : 0, NHW_N[D[2]]), v.x, y, at); Duo.blit(q, nhwEdge(v.st, v.flip ? 0 : 1, NHW_N[D[3]]), v.x, y, at);
}
// what follows them when they are quick: their own shape in the blue of the night, three times
function nhwGhosts(q, T, S, near) {          // (near: the ones that have to show in front of everybody)
  if (Duo.calm()) return; const G = S.mem.gh || (S.mem.gh = {}); for (const [t0, t1, who, gap, nr] of NHW_GS) { if (!!nr !== (near === true) || T < t0 || T > t1 + 0.1) continue; const u = nhwUnit(S, who), v = nhwV(u), now = Duo.at(S, who, T); if (!v) continue; for (let k = 3; k > 0; k--) { const t = Math.floor((T - k * gap) * 60) / 60; if (t < t0 || t > t1) continue; const o = Duo.at(S, who, t); if (Math.hypot(o.x - now.x, o.up - now.up) < 8) continue; const e = G[who + k] || (G[who + k] = { st: {}, t: -1 }); if (e.t !== t) { e.t = t; e.p = Duo.pose(S, who, t, v.art); v.art.draw(Object.assign({}, e.p), e.st, { tint: { color: '#1f385c', a: 0.5 } }); } Duo.blit(q, e.st, o.x, o.y - o.up, { col: NHW_N[(nr ? [0, 5, 4, 4] : [0, 4, 3, 3])[k]], flip: !!o.flip, roll: (e.p.roll || 0) * D2R, piv: e.p.piv, alpha: [0, 0.75, 0.55, 0.35][k] }); } }
}
const NHW_GS = [[NHT.walk, NHT.walk + 0.3, 'actor', 0.045], [NHT.walk + 0.34, NHT.mid - 0.2, 'actor', 0.045], [NHT.drop, NHT.drop + 0.34, 'actor', 0.045, 1], [NHT.a6 - 0.24, NHT.a6 + 0.36, 'actor', 0.045, 1], [NHT.low + 0.04, NHT.perch, 'actor', 0.045, 1], [NHT.rip1 - 0.02, NHT.rip1 + 0.46, 'partner', 0.05], [NHT.climb, NHT.climb + 0.3, 'actor', 0.04]];
// where her lantern is, and the moonlight in it: a hard bright stone of it, four sides, that jumps when it's lifted
function nhwLamp(S, T) { const v = nhwV(S.a.partner), o = Duo.at(S, 'partner', T), p = Duo.pose(S, 'partner', T, v.art), c = v.art.crystal(p), f = o.flip ? -1 : 1; let x = c.x, y = c.y; if (p.roll) { const r = p.roll * D2R, pv = p.piv || 20, X = x, Y = y + pv; x = X * Math.cos(r) - Y * Math.sin(r); y = X * Math.sin(r) + Y * Math.cos(r) - pv; } return [o.x + f * x, o.y - o.up + y]; }
function nhwLantern(q, T, S) {
  const [x, y] = nhwLamp(S, T); let k = 0; if (T > NHT.out + 0.2 && T < NHT.wood) k = smooth(nhwK(T, NHT.out + 0.2, NHT.dark)) * (1 - 0.45 * nhwK(T, NHT.dark, NHT.dark + 0.4)); if (T >= NHT.wood && T < NHT.climb) { const L = nhwLight(T, S); k = L.o * (0.62 + 0.14 * hash2(Math.floor(T * 12), 2, 5)); for (const t of [NHT.crack, NHT.mid, NHT.low]) k += 0.9 * (T > t ? Math.exp(-(T - t) * 5) : 0); } if (k <= 0.05) return;
  const f = Math.floor(T * 15), r = (5 + 9 * k) * (0.88 + 0.24 * hash2(f, 1, 5)), P = (a, b) => [[x - r * a, y], [x - 1.6 * b, y - 1.6 * b], [x, y - r * a * 1.25], [x + 1.6 * b, y - 1.6 * b], [x + r * a, y], [x + 1.6 * b, y + 1.6 * b], [x, y + r * a * 1.25], [x - 1.6 * b, y + 1.6 * b]]; Duo.poly(q, P(1, 1.7), NHW_N[5]); Duo.poly(q, P(0.72, 1.3), NHW_N[7]); Duo.poly(q, P(0.42, 1), NHW_N[9]);
}
// the light coming off the moon into it as the shadow goes over
function nhwTake(q, T, S) {
  if (T < NHT.out || T > NHT.dark + 0.1) return; const [lx, ly] = nhwLamp(S, T); for (let i = 0; i < 34; i++) { const h = hash2(i, 1, 25), t0 = NHT.out + 0.42 * (i / 34), k = (T - t0) / 0.26; if (k < 0 || k > 1) continue; const u = -0.8 + 1.7 * (i / 34), a = (hash2(i, 2, 25) - 0.5) * 1.7, x0 = 205 + 63 * u * Math.cos(a), y0 = 143 + 63 * Math.sin(a) * 0.95, e = k * k, x = lerp(x0, lx, e) + 14 * Math.sin(k * Math.PI) * (h - 0.5), y = lerp(y0, ly, e) - 16 * Math.sin(k * Math.PI) * h, b = Math.atan2(ly - y, lx - x), L = 4 + 9 * (1 - Math.abs(k - 0.5) * 1.4), w = 1.4 + 2 * (1 - k), c = Math.cos(b), s = Math.sin(b); Duo.poly(q, [[x + c * L, y + s * L], [x - s * w, y + c * w], [x - c * L * 0.7, y - s * L * 0.7], [x + s * w, y - c * w]], NHW_N[i % 3 ? 8 : 6]); }
}
// ---------------------------------------------------------------- the wood when it's over: the road's end, with the moon back over it
function nhwHomeMap() {
  if (NHW_MAP.home) return NHW_MAP.home; const V = new Float32Array(NHW_W * NHW_H), F = 232, vx = 338;
  for (let y = 0; y < NHW_H; y++) for (let x = 0; x < NHW_W; x++) {
    const d = Math.abs(x - vx); let v; if (y < F) { const m = Duo.fbm(x * 0.016 + 9, y * 0.026 + 3); v = 0.16 + 0.16 * (y / F) + 0.16 * (m - 0.5) + 0.12 * Math.max(0, 1 - d / 120); }
    else { const k = (y - F) / (NHW_H - F), n = Duo.fbm(x * (0.055 - 0.02 * k), y * 0.18), hw = 8 + 150 * k, e = d / hw + (Duo.nz(x * 0.08, y * 0.3) - 0.5) * 0.5; v = 0.22 + 0.3 * n + (e < 1 ? 0.3 * (1 - e * e) : 0) + (hash2(x >> 1, y, 6) > 0.985 ? 0.25 : 0); }
    V[y * NHW_W + x] = v;
  }
  return (NHW_MAP.home = V);
}
// and what stands in it, away from the road: the small trunks, ferns, boughs (cut out, so the light can be behind them)
function nhwHomeWood() {
  if (NHW_MAP.homeW) return NHW_MAP.homeW; const V = new Float32Array(NHW_W * NHW_H).fill(-1), F = 232, vx = 338;
  for (let r = 0; r < 4; r++) { const k = (r + 0.6) / 7, y1 = F + 8 + 60 * k * k, gap = 22 + 150 * k * k; for (const s of [-1, 1]) for (let i = 0; i < 5 - (r >> 1); i++) { const w = 4 + 30 * k * k * (0.7 + 0.6 * hash2(i, r, 21 + s)), x = vx + s * (gap + (i + 0.3 + 0.7 * hash2(i, r, 23 + s)) * (24 + 80 * k)); if (x > -30 && x < NHW_W + 30) nhwTrunk(V, x, w, 0, Math.round(y1 + 6 * hash2(i, r, 25 + s)), 0.16 - 0.14 * k, 0.4 + 0.45 * k, r * 20 + i * 2 + (s > 0 ? 1 : 0) + 300, { side: -s, lean: s * 0.02 }); } }
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, x = vx + s * (90 + 230 * hash2(i, 1, 27)); nhwFern(V, x, F + 26 + 40 * hash2(i, 2, 27), 12 + 13 * hash2(i, 3, 27), 0.08, 0.6, i + 90); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = vx + s * (60 + 270 * hash2(i, 1, 28)); nhwBough(V, x, -6 + 70 * hash2(i, 2, 28) * Math.min(1, Math.abs(x - vx) / 220), 34 + 36 * hash2(i, 3, 28), s, 0.03, 0.42, i + 300); }
  return (NHW_MAP.homeW = V);
}
// how far one of its big trees is still blown over: they come upright one after another, the far ones first, and rock
const nhwLeanHome = (i, T) => { const [x] = NHF.home.tr[i], t = NHT.after + 0.02 + 0.085 * i, d = T - t, s = x < 340 ? -1 : 1; return s * (d < 0 ? 0.42 : 0.42 * Math.exp(-d * 5.4) * Math.cos(d * 9.5)); };
function nhwHome(q, T, S) {
  const P = NHF.home, L = { x: 340, y: 172, o: 0.8 }; q.drawImage(nhwPic('nhwHome', nhwHomeMap, 0.4, 6.3), -8, -8); nhwGlow(q, T, P, L, 30, 250); q.drawImage(nhwPic('nhwHomeW', nhwHomeWood, 0.2, 4.6), -8, -8); nhwMoon(q, 'nhwM3', T, 340, 142, 17, -1, { hz: 6 });
  // everything's shadow, thrown towards us by the moon: the trees', swinging as they do, and everybody's own, back where it belongs
  const lx = 340, ly = 196, way = (x, y) => { const dx = x - lx, dy = y - ly, D = Math.hypot(dx, dy * 2) || 1; return [dx / D, Math.max(0.16, dy / D * 1.1)]; };
  P.tr.forEach(([x, w, y], i) => { const [a, b] = way(x, y), n = nhwLeanHome(i, T), r = w * 0.62, k = 190; Duo.poly(q, [[x - r, y], [x + r, y], [x + r * 1.5 + (a + n) * k, y + b * k], [x - r * 1.5 + (a + n) * k, y + b * k]], NHW_N[1]); });
  for (const w of ['actor', 'partner', 0, 1, 2, 3]) { const u = nhwUnit(S, w), v = u && nhwV(u); if (!v || !v.st || !v.st.w || v.alpha === 0) continue; const o = typeof w === 'number' ? S.J.at(w, T) : Duo.at(S, w, T), [a, b] = way(o.x, o.y), up = o.up || 0, st = v.st, sc = st.sc || 1; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= 0.82 * (v.alpha == null ? 1 : v.alpha); q.translate(Math.round(o.x + a * 1.5 * up), Math.round(o.y + b * 1.5 * up) - 1); q.transform(v.flip ? -1 : 1, 0, -a * 1.5, -b * 1.5, 0, 0); q.drawImage(Duo.tinted(st, NHW_N[0]), 0, 0, st.w, st.h, st.ox, st.oy, st.w * sc, st.h * sc); q.restore(); }
  P.tr.forEach(([x], i) => { const n = nhwLeanHome(i, T); nhwBoleDraw(q, P, i, 0, n); q.save(); q.globalAlpha *= 0.8; nhwBoleDraw(q, P, i, x < 340 ? 2 : 1, n); q.restore(); }); nhwOwlsHome(q, T);
}
// fireflies, up out of the ground along where the road was, the near ones first
function nhwFlies(q, T, front) {
  const d = T - NHT.after - 0.15; if (d < 0) return; for (let i = 0; i < 64; i++) { const z = Math.pow(hash2(i, 1, 97), 0.8), k = 1 - z, e = d - z * 1.0; if (e < 0 || (k > 0.6) !== front) continue; const y = 238 + 88 * k * k - (8 + 62 * hash2(i, 2, 97)) * (0.3 + 0.8 * k) * (1 - Math.exp(-e * 1.4)) + 3 * Math.sin(T * 1.7 + i), x = 334 + (hash2(i, 3, 97) - 0.5) * (30 + 330 * k * k) + 5 * Math.sin(T * 1.1 + i * 2), b = Math.sin(T * 2.6 + i * 2.4) + 1.6 * Math.exp(-e * 3); if (b < -0.45) continue; const s = k > 0.72 ? 3 : k > 0.35 ? 2 : 1, on = b > 0.15; if (on && s > 1) { Duo.rect(q, x - 1, y, s + 2, s, '#4c6a30'); Duo.rect(q, x, y - 1, s, s + 2, '#4c6a30'); } Duo.rect(q, x, y, s, s, on ? '#d8e486' : '#7d9c4c'); if (on && s > 1) Duo.rect(q, x, y, s - 1, s - 1, '#f4f6c0'); }
}
const NHW_PREP = [...NHW_RI.map(R => () => nhwRing(R)), () => [0, 1, 2].forEach(nhwBank), () => NHW_UP.forEach(nhwJets), () => { for (let i = 0; i < 4; i++) for (let l = 0; l < 3; l++) nhwScrap(i, l); }, nhwHole, nhwGround, nhwGroundPic, () => nhwMistPic(NHF.pin), () => nhwFarPic(NHF.pin), () => nhwMistPic(NHF.bow), () => nhwFarPic(NHF.bow), nhwNest, nhwOpenSky, () => nhwLake(0), () => nhwLake(1), nhwNear, nhwWallPic, nhwStonePic, () => { for (const i of [0, 1]) for (const g of [0, 1]) nhwLimbPic(i, g); }, ...['pin', 'bow', 'home'].flatMap(P => NHF[P].tr.flatMap((t, i) => [0, 1, 2].map(k => () => nhwBole(NHF[P], i, k)))), nhwSkyPic, () => nhwPic('nhwHi2', nhwHighMap, 0.2, 4.4), () => nhwPic('nhwHi1', nhwHighMap, 0.1, 2.8), () => nhwPic('nhwHi0', nhwHighMap, 0.05, 1.5), ...[1, 2, 3].map(l => () => nhwPic('nhwSd' + l, nhwSideMap, [0.05, 0.1, 0.2, 0.3][l], [1.5, 2.8, 4.4, 6][l])), nhwMoonMap, () => [0, 1, 2, 3].forEach(nhwBranchPic), () => nhwPic('nhwHome', nhwHomeMap, 0.4, 6.3), () => nhwPic('nhwHomeW', nhwHomeWood, 0.2, 4.6), nhwWood,
  ...[0, 1, 2].map(L => () => { for (const R of nhwWood()) if (!R.T.length) nhwRow(R.s, R.r, [0, 1, 3][L]); }), ...Array.from({ length: 16 }, (_, s) => () => { for (let k = 0; k < 3; k++) for (const l of [0, 2, 3, 5]) for (const t of s > 10 ? [0, 2] : [0, 1, 2]) nhwPine(s, k, l, t); })];

// ---------------------------------------------------------------- an enemy turning round, and going down at the end
// how far round one of them is at T: 0 standing side on .. 1 facing us, half way. Then it's the other way about, and back to 0
const nhwTurnAt = (S, i, T) => { for (const t of S.mem.turns || []) if (t[0] === i && T >= t[1] && T < t[2]) return (T - t[1]) / (t[2] - t[1]); return -1; };
// Those that can be turned (their pose has a yaw) come round through the front of them, head first. The rest are drawn narrower and narrower, and then wider again: its picture st, pressed together about its feet
function nhwThin(st, k) {
  const w = st.w, h = st.h, f = clamp(-st.ox / (st.sc || 1), 0, w), c = nhwThin.c || (nhwThin.c = document.createElement('canvas')); if (!w || !h) return; if (c.width < w * 4 || c.height < h) { c.width = Math.max(c.width, w * 4); c.height = Math.max(c.height, h); } const g = c.getContext('2d'), q = st.c.getContext('2d'); g.clearRect(0, 0, w * 4, h); g.drawImage(st.c, 0, 0, w * 4, h, 0, 0, w * 4, h); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = false; q.clearRect(0, 0, w * 4, h); for (let i = 0; i < 4; i++) q.drawImage(c, i * w, 0, w, h, i * w + Math.round(f * (1 - k)), 0, Math.max(1, Math.round(w * k)), h); q.restore();
}
const nhwThins = A => { if (A._nhwThin) return; const d = A.draw; A._nhwThin = true; A.draw = function (p, st) { const r = d.apply(this, arguments); if (p && p.nhwSq < 1) nhwThin(st, p.nhwSq); return r; }; };
// How it goes down: its own way of falling as far as the ground (js/core.js, FALL); or, when that takes too long, straight to where it ends up; or its own pose for lying there. nhwDrop: the pose d seconds after its legs go, or null (it's tipped over whole: anyone on two legs with no pose that's really down). low: a beast close to the ground, or somebody too big to tip over
const NHW_DOWN = /lie|lay|ly\d|down|sit|sat$|flop|kne|kn[a-d]?$|^k[a-d]$|heap|crash|floor|flat$|face|sunk|fl[3-9]$/i;
function nhwFalls(v, low) {
  const A = v.art, P = A.poses || {}; let F = v._nhwF; if (!F || F.A !== A) {
    F = v._nhwF = { A, end: 0, K: null }; const own = !A.photo && typeof FALL !== 'undefined' && FALL[v.u.kind], L = own && own.keys || [], K = []; for (const k of L) { if (k[0] > 1.36 || !P[k[1] || A.rest] || /gone|off|float|away|up$/i.test(k[1] || '')) break; K.push(k); } const last = K[K.length - 1], end = L.find(k => NHW_DOWN.test(k[1] || '') && P[k[1]]), to = (n, a) => { F.K = [{ t: 0.05, pose: a && P[a] ? a : 'hurt' in P ? 'hurt' : A.rest, in: 0.05 }, { t: 0.42, pose: n, in: 0.34, ease: 'in' }]; F.end = 0.42; };
    if (last && last[0] >= 0.5 && last[1] !== 'hurt' && (low || K.includes(end))) { F.K = K.map(k => ({ t: k[0], pose: k[1] || A.rest, in: k[2] || 0, ease: k[3] })); F.end = last[0]; F.at = own.at; } else if (end) to(end[1], L[0][1]); else { const n = ['fallen', 'down', 'lie', 'kneel', low ? 'daze' : 'fallen'].find(n => P[n]); if (n) to(n); }
  }
  return F.K ? F : null;
}
function nhwDrop(v, d) {
  const F = nhwFalls(v), A = v.art, P = A.poses; if (!F) return null; const s = clamp(d, 0, F.end), p = Object.assign({}, poseAt(F.K, P, A.rest, s)); if (F.at) try { F.at(Object.create(v), s, p); } catch (e) { F.at = null; } return p;
}
(function () {
  if (typeof View === 'undefined' || typeof PairScene === 'undefined') return; const po = View.poseOf; View.poseOf = function (v, t) {
    const r = po.apply(this, arguments), S = Duo.live(); if (!S || !S.mem || !S.mem.turns || !r || !r.p) return r; if (v.wsPx > 0) { r.dy = (r.dy || 0) - v.wsPx; v.wsPx = 0; v.clipY = null; }          // (whoever was stuck in wet sand isn't here: they'd be cut off at the row they had on the beach)
    const i = S.foes.indexOf(v.u); if (i < 0 || v.fallT !== null && t >= v.fallT) return r; const T = t - S.t0, u = nhwTurnAt(S, i, T), N = NHT; let p = r.p;
    if (T >= N.slam + 0.05) { const d = T - N.slam - 0.05 - 0.05 * i, f = d > 0 && nhwFalls(v, S.J.of(i).w < 0.7 || !S.J.of(i).lie), D = f && nhwDrop(v, d * Math.max(1.24, f.end / 0.76)); if (D) { const roll = p.roll, piv = p.piv; p = d < 0.12 ? poseMix(p, D, smooth(d / 0.12)) : D; if (roll) { p.roll = roll; p.piv = piv; } if ('adv' in p) p.adv = 0; r.p = p; r.smear = null; } }
    if (v._nhwSq && u < 0) { v._nhwSq = false; v.key = null; } if (u < 0) return r; const e = smooth(1 - Math.abs(2 * u - 1)); p = r.p = Object.assign({}, p); if ('crouch' in p) p.crouch += 3 * e;
    if ('yaw' in p && p.yaw > -40 && p.yaw < 80) { if ('hyaw' in p) p.hyaw += (u < 0.5 ? 34 : -34) * Math.sin(Math.PI * u); p.yaw = lerp(p.yaw, 90, e); } else { nhwThins(v.art); p.nhwSq = 1 - 0.5 * e; v._nhwSq = true; v.key = null; }
    return r;
  };
})();

// ---------------------------------------------------------------- the move
(function () {
  if (typeof MOVES === 'undefined' || !MOVES.nightHunt || typeof PairScene === 'undefined') return;
  const P0 = MOVES.nightHunt.pair, N = NHT, hit = (at, o) => Object.assign({ at, input: 'auto', keys: [] }, o), her = (at, o) => hit(at, Object.assign({ partner: true }, o)), PIN = NHF.pin, BOW = NHF.bow;
  if (typeof ARCH_POSES !== 'undefined') {
    const P = ARCH_POSES, A = o => castPose(Object.assign({ wa: 70, wk: 0, pull: 0, glow: 0, lEx: 3, lEy: -17, lHx: 3, lHy: -13 }, o)), aim = (o, bx, by, an, pull, e = {}) => { o[0][o[1]] = castPose(Object.assign({ lHx: bx, lHy: by, lEx: bx - 4, lEy: by - 2, wa: an, pull, wk: 1, rEx: -8, rEy: by + 1, rHx: -3, rHy: by, glow: pull }, e)); };
    P.nhwLand = A({ ff: 9, fb: -8, drop: 9, lean: 4, tip: 8, rEx: -8, rEy: -20, rHx: -14, rHy: -25, wa: 40 });          // down out of the dark, low
    P.nhwOut = A({ ff: 8, fb: -6, drop: 2, lean: 3, tip: -4, rEx: 6, rEy: -24, rHx: 13, rHy: -24 });          // her hand held out for the light
    P.nhwGot = A({ ff: 10, fb: -9, drop: 5, lean: -3, tip: 0, rEx: 1, rEy: -25, rHx: 10, rHy: -30, lEx: 7, lEy: -24, lHx: 16, lHy: -30, wa: 84 });          // a cord of it in her fist
    P.nhwGot2 = A({ ff: 11, fb: -9, drop: 6, lean: -5, tip: -4, rEx: 1, rEy: -26, rHx: 11, rHy: -31, lEx: 8, lEy: -25, lHx: 17, lHy: -31, wa: 84 });
    P.nhwLean = A({ ff: 14, fb: -7, drop: 7, lean: -9, tip: -8, rEx: 3, rEy: -28, rHx: 13, rHy: -32, lEx: 10, lEy: -28, lHx: 20, lHy: -32, wa: 84 });          // all of her weight on it
    P.nhwLean2 = A({ ff: 16, fb: -6, drop: 9, lean: -13, tip: -14, rEx: 4, rEy: -30, rHx: 15, rHy: -34, lEx: 11, lEy: -30, lHx: 22, lHy: -34, wa: 84 });
    P.nhwLet = A({ ff: 12, fb: -10, drop: 5, lean: -9, tip: -14, rEx: -11, rEy: -26, rHx: -17, rHy: -30, lEx: 5, lEy: -22, lHx: 11, lHy: -25, wa: 10 });          // and gone
    P.nhwFlip = A({ ff: 5, ffy: 14, fb: 1, fby: 9, drop: 3, lean: 4, tip: 12, rEx: 2, rEy: -18, rHx: 6, rHy: -12, lEx: 4, lEy: -17, lHx: 6, lHy: -11, wa: 60 });
    // crouched on the bough and shooting down past her own feet: drawn, full, let go
    aim([P, 'nhwDnD'], 11, -17, 52, 0.5, { ff: 9, fb: -7, drop: 7, lean: 6, tip: 16 }); aim([P, 'nhwDn'], 10, -16, 58, 1, { ff: 10, fb: -8, drop: 9, lean: 8, tip: 20 });
    P.nhwDnL = A({ ff: 10, fb: -8, drop: 7, lean: 6, tip: 18, lEx: 7, lEy: -18, lHx: 12, lHy: -15, wa: 60, rEx: -9, rEy: -21, rHx: -13, rHy: -26 });
    // hanging by her knees
    aim([P, 'nhwHgD'], 10, -21, 34, 0.6, { ff: 6, ffy: 3, fb: 3, fby: 2, drop: 2, lean: 1, tip: 4 }); aim([P, 'nhwHg'], 10, -21, 40, 1, { ff: 6, ffy: 3, fb: 3, fby: 2, drop: 2, lean: 0, tip: 8 });
    P.nhwHgL = A({ ff: 6, ffy: 3, fb: 3, fby: 2, drop: 1, lean: 2, tip: 4, lEx: 6, lEy: -23, lHx: 11, lHy: -21, wa: 40, rEx: -8, rEy: -22, rHx: -13, rHy: -27 });
    // the long draw: down on one knee, the bow far out in front, all of her back in it
    aim([P, 'nhwBgD'], 14, -20, 10, 0.5, { ff: 13, fb: -8, drop: 6, lean: 1, tip: 2 }); aim([P, 'nhwBg'], 15, -21, 11, 1, { ff: 15, fb: -9, drop: 9, lean: -4, tip: 0 });
    P.nhwBgL = A({ ff: 14, fb: -12, drop: 8, lean: -8, tip: -8, lEx: 7, lEy: -23, lHx: 14, lHy: -21, wa: 8, rEx: -11, rEy: -23, rHx: -18, rHy: -27 });
    // up the trunk on two steps
    P.nhwRunA = A({ ff: 10, ffy: 6, fb: -7, fby: 1, drop: 1, lean: 5, tip: 4, rEx: -8, rEy: -19, rHx: -12, rHy: -14, lEx: 7, lEy: -20, lHx: 12, lHy: -22, wa: 40 }); P.nhwRunB = A({ ff: -7, ffy: 1, fb: 9, fby: 7, drop: 1, lean: 5, tip: 4, rEx: 5, rEy: -20, rHx: 10, rHy: -20, lEx: -4, lEy: -19, lHx: -9, lHy: -16, wa: 100 });
  }
  if (typeof HEAL_POSES !== 'undefined') {
    const P = HEAL_POSES; P.nhwHook = castPose(healHold(12, -26, -20, { ff: 12, fb: -7, drop: 5, lean: -5, tip: -4, lEx: 1, lEy: -23, lHx: 6, lHy: -23, glow: 1, pull: 0.3 })); P.nhwHook2 = castPose(healHold(17, -30, -20, { ff: 15, fb: -5, drop: 9, lean: -14, tip: -12, lEx: 4, lEy: -26, lHx: 11, lHy: -27, glow: 1, pull: -0.4 }));
    P.nhwLow = castPose(healHold(9, -11, -20, { ff: 12, fb: -9, drop: 9, lean: 5, tip: 6, lEx: 2, lEy: -15, lHx: 2, lHy: -12, glow: 1, pull: 1 }));          // the light down by the ground
    P.nhwDip = castPose(healHold(8, -15, -40, { ff: 7, fb: -7, drop: 9, lean: 4, tip: 14, lEx: -3, lEy: -17, lHx: -8, lHy: -13, glow: 1, pull: -0.5 }));          // down on her knees to go
    P.nhwLeap = castPose(healHold(11, -23, -30, { ff: 9, ffy: 10, fb: -7, fby: 5, drop: 1, lean: 5, tip: 2, lEx: -6, lEy: -23, lHx: -12, lHy: -21, glow: 1, pull: -1, hem: -2 }));          // up, a knee tucked, the other leg left behind
    P.nhwReach = castPose(healHold(8, -25, -58, { ff: 5, ffy: 2, fb: -3, fby: 6, drop: -1, lean: 2, tip: 10, lEx: -5, lEy: -26, lHx: -11, lHy: -31, glow: 1, pull: 0.9, hem: 2 }));          // coming down, feet first, her sleeve up behind her
    P.nhwKnees = castPose(healHold(10, -14, -44, { ff: 9, fb: -8, drop: 10, lean: 5, tip: 12, lEx: 4, lEy: -17, lHx: 10, lHy: -12, glow: 1, pull: 0.8 }));          // and taking it in her legs
    P.nhwWard = castPose(healHold(11, -22, -42, { ff: 7, fb: -8, drop: 4, lean: -2, tip: -2, lEx: -3, lEy: -20, lHx: -7, lHy: -22, glow: 1, pull: 0.3 })); P.nhwWard2 = castPose(healHold(11, -21, -40, { ff: 3, ffy: 2, fb: -4, drop: 4, lean: -3, tip: 0, lEx: -3, lEy: -20, lHx: -7, lHy: -21, glow: 1, pull: -0.3 }));          // stepping back from them with it held out
    P.nhwShut = castPose(healHold(6, -16, -62, { ff: 5, fb: -5, drop: 4, lean: 2, tip: 10, lEx: 8, lEy: -20, lHx: 11, lHy: -27, glow: 0, pull: 0 }));          // her sleeve over the lantern
    P.nhwCarry = castPose(healHold(10, -17, -30, { ff: 9, fb: -8, drop: 3, lean: 6, tip: 4, lEx: 3, lEy: -18, lHx: 5, lHy: -15, glow: 1, pull: 0.5 }));          // going, the lantern out ahead of her
  }
  // where the two of them are on the branch at T (it gives under them)
  const onBranch = (from, to, fx, y, flip) => { const L = []; for (let t = from; t < to; t += 0.05) { const x = fx(t); L.push([+t.toFixed(3), x, y, 'lin', -nhwOn(x, t), flip ? flip(t) : false]); } return L; };
  // the same on one of the wood's boughs: standing on it (y: which row of the wood she's drawn in)
  const onLimb = (i, from, to, fx, y, flip, off = 0) => { const L = []; for (let t = from; t < to; t += 0.04) { const x = fx(t); L.push([+t.toFixed(3), x, y, 'lin', y - (NHW_LB[i].y + NHW_LB[i].top + nhwLimbOn(i, x, t)) - off, flip]); } return L; };
  const limbY = (i, x, T) => NHW_LB[i].y + NHW_LB[i].top + nhwLimbOn(i, x, T);

  const setup = (S, A, J) => {
    const m = S.mem, n = J.n; m.nails = []; m.shades = 1; m.turns = [];
    // ---- Celestia: behind the trees with the light, round to the front with it, and down with it by the ground
    const partner = [
      [0, 122, 206, 'cut', 0, false], [N.here - 0.3, 122, 206, 'cut', 0, false], [N.here, 182, 206, 'arc16', 0, false], ...onBranch(N.here + 0.05, N.wood - 0.05, () => 182, 206),
      [N.wood, 500, 207, 'cut', 0, true], [N.crack - 0.1, 482, 207, 'out', 0, true], [N.walk, 476, 207, 'lin', 0, true], [N.mid - 0.24, 372, 206, 'io', 0, true], [N.mid, NHW_ST[0], 206, 'arc18', NHW_ST[2], true], [N.rip1 - 0.04, NHW_ST[0], 206, 'lin', NHW_ST[2], true], [N.rip1 + 0.1, 288, 246, 'lin', NHW_ST[2] + 61, true], [N.rip1 + 0.42, 192, 246, 'arc22', 0, true], [N.rip1 + 0.62, 180, 247, 'out', 0, true], [N.rip1 + 0.68, 179, 247, 'lin', 0, false], [N.a6 + 0.1, 168, 247, 'io', 0, false], [N.a7 - 0.1, 146, 249, 'io', 0, false], [N.a7 + 0.04, 142, 250, 'in', 0, true], [N.low - 0.03, 97, 268, 'io', 0, true], [N.low, 97, 268, 'lin', 0, false], [N.exit + 0.05, 99, 268, 'lin', 0, false], [N.exit + 0.3, 116, 268, 'rise', 300, false],
      [N.climb + 0.03, 92, 206, 'cut', -190, false], [N.climb + 0.24, 136, 206, 'rise', 58, false], [N.climb + 0.43, 160, 206, 'fall', 0, false], ...onBranch(N.climb + 0.46, N.grab - 0.14, () => 160, 206), ...onBranch(N.grab, N.loose, t => nhwHand(t) - 33, 206), ...onBranch(N.loose + 0.02, N.chase, t => NHB.end - 33 - 26 * (1 - Math.exp(-(t - N.loose) * 8)), 206), [N.home, 96, 206, 'cut', -nhwOn(96, N.home), false], [N.over, 96, 206, 'lin', -nhwOn(96, N.over), false],
      [N.after, 176, 296, 'cut', 0, false], [N.after + 0.75, 212, 292, 'io', 0, false], [N.after + 0.8, 212, 292, 'lin', 0, true],
    ];
    S.path = S.path || {}; const lit = T => { const o = Duo.walk(partner, T); return [o.x + 13 * nhwSide(partner, T), o.y]; };
    // ---- the enemies: on their feet all through. Where each one is, by hand; how far a big one goes is less
    const big = k => { const w = J.of(k).w; return w < 0.4 ? 0.45 : w < 0.7 ? 0.75 : 1; }, role = k => n === 1 ? 0 : k;
    const HOME = n === 1 ? [[340, 262]] : [[306, 262], [412, 232], [384, 298]], LAST = n === 1 ? [[350, 266]] : n === 2 ? [[360, 276], [284, 256]] : [[352, 282], [272, 256], [424, 266]], AT = n === 1 ? [[410, 270]] : n === 2 ? [[408, 284], [346, 260]] : [[398, 290], [338, 260], [452, 273]], BO = n === 1 ? [[492, 304]] : n === 2 ? [[470, 306], [526, 300]] : [[488, 311], [452, 299], [534, 302]];
    const heave = (T, t0, amp, per = 0.56) => { const d = T - t0; if (d < 0.18) return 0; const u = (d - 0.18) / per % 1; return amp * (u < 0.62 ? psEase.out(u / 0.62) : 1 - ((u - 0.62) / 0.38) ** 2 * 1.25) * Math.min(1, (d - 0.18) * 3); };          // pulling against it: leaning into it, then dragged back
    const jolt = (T, t, a) => { const d = T - t; return d < 0 ? 0 : a * (1 - Math.exp(-d * 55)) * Math.exp(-d * 3.8); }, JM = N.mid - 0.1;          // (pulled off its place all at once, and slowly back)
    const kick = (T, t, amp, f = 34, z = 9) => T < t ? 0 : amp * Math.exp(-(T - t) * z) * Math.cos((T - t) * f);
    const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    // round the arrow, on the far side of it from the light, as the light goes
    const round = (nl, T, d) => { const L = lit(T), dx = L[0] - nl.x, dz = (L[1] - nl.y) / NHW_FS, D = Math.hypot(dx, dz) || 1; return [nl.x + dx / D * d, nl.y + dz / D * NHW_FS * d]; };
    const far = (nl, p) => Math.hypot(p[0] - nl.x, (p[1] - nl.y) / NHW_FS);
    m.where = []; const nail = (id, k, h, t0, t1, a, o = {}) => { k = J.i(k); const t = t0, [x, y] = m.where[k](t, true), L = nhwLight(t, S); L.o = 1; if (o.lit) { L.x = o.lit[0]; L.y = o.lit[1]; } const C = nhwLay([x, y - 1], J.of(k).tall, L, PIN, null, 0, k, t), p = C.at(h * J.of(k).tall), nl = Object.assign({ id, k, h, t0, t1, a, x: p[0], y: p[1], tree: h * J.of(k).tall > C.hT }, o); m.nails.push(nl); return nl; };
    S.path = { actor: null, partner };
    let n0 = null, n1 = null; const q0 = HOME[0], q1 = HOME[1 % n], z0 = big(0), z1 = big(1);
    // the first: rooted by a foot, dragged round, loose, swings at her and is stopped
    m.where[0] = (T, still) => {
      const b = q0, st = (T > N.crack + 0.03 ? -15 * (1 - Math.exp(-(T - N.crack - 0.03) * 20)) + kick(T, N.crack + 0.04, 5) : 0) + kick(T, N.a1, 5) + kick(T, N.a2, 6), t1 = still ? 0 : heave(T, N.a1 + 0.1, 8 * z0, 0.5); let p = [b[0] + (st + t1) * z0, b[1]]; if (T < N.walk) return p; const a = m.where[0](N.walk - 1e-4, true);
      const r0 = far(n0, a), orb = t => mix(a, round(n0, t, r0 * lerp(1, 0.72, nhwK(t, N.walk, N.mid))), z0 * smooth(nhwK(t, N.walk, N.walk + 0.3))); if (T < N.rip1) { p = orb(T); p[0] += jolt(T, JM, -19 * z0); if (!still) p[0] += heave(T, N.mid + 0.1, 8 * z0, 0.4); return p; }
      const c = orb(N.rip1), L = LAST[0], ch = mix(c, [b[0] + 44, b[1] + 16], z0); if (T < N.a6) { const e = nhwK(T, N.drop + 0.24, N.a6 - 0.05); p = mix([c[0] + 12 * z0 * (1 - Math.exp(-(T - N.rip1) * 14)), c[1]], ch, e * e); return p; } p = [ch[0] + kick(T, N.a6, 9 * z0) - 4, ch[1]]; if (!still) p[0] -= heave(T, N.a6, 6 * z0, 0.4); if (T < N.low) return p;
      const u = smooth(nhwK(T, N.low, N.low + 0.5)); p = mix(p, L, u); if (!still && T < N.big) p[0] -= heave(T, N.low + 0.5, 5 * z0, 0.36) * u; if (T < N.big) return p; return nhwYank(T, L, AT[0], z0, 0);
    };
    n0 = nail(0, 0, 0.27, N.a1, N.pop, -2.0, { to: -1 }); n0 = nail(1, 0, 0.74, N.a2, N.rip1, -1.85, { to: -1 });
    if (n > 1) {
      // the second: goes for the tree she's in, and stops in the middle of its swing; dragged round; loose, and stopped again
      m.where[1] = (T, still) => {
        const b = q1, go = [b[0] - 78 * z1, b[1] + 12], st = T > N.crack + 0.05 ? -17 * (1 - Math.exp(-(T - N.crack - 0.05) * 20)) + kick(T, N.crack + 0.06, 5) : 0; let p = mix([b[0] + st * z1, b[1]], go, nhwK(T, N.chg, N.a3) ** 2); if (T < N.a3) return p; p = [go[0] - 13 * z1 * Math.exp(-(T - N.a3) * 7) * Math.cos((T - N.a3) * 26) + 13 * z1 + kick(T, N.a4, 6), go[1]]; if (!still) p[0] -= heave(T, N.a3 + 0.1, 7 * z1, 0.46); if (T < N.walk) return p; const a = m.where[1](N.walk - 1e-4, true);
        const r0 = far(n1, a), orb = t => mix(a, round(n1, t, r0 * lerp(1, 0.6, nhwK(t, N.walk, N.mid))), z1 * smooth(nhwK(t, N.walk, N.walk + 0.3))); if (T < N.rip2) { p = orb(T); p[0] += jolt(T, JM + 0.03, -17 * z1); if (!still) p[0] += heave(T, N.mid + 0.16, 8 * z1, 0.38); return p; }
        const c = orb(N.rip2), L = LAST[1], ch = [300, 254]; if (T < N.a7) { const e = nhwK(T, N.a7 - 0.42, N.a7 - 0.04); p = mix([c[0] + 12 * z1 * (1 - Math.exp(-(T - N.rip2) * 14)), c[1]], ch, e * e * z1); return p; } p = [lerp(c[0], ch[0], z1) + kick(T, N.a7, 9 * z1) + 4, ch[1]]; if (T < N.low + 0.05) return p;
        const u = smooth(nhwK(T, N.low + 0.05, N.low + 0.5)); p = mix(p, L, u); if (!still && T < N.big) p[0] -= heave(T, N.low + 0.55, 5 * z1, 0.34) * u; if (T < N.big) return p; return nhwYank(T, L, AT[1], z1, 1);
      };
      nail(2, 1, 0.86, N.a3, N.pop + 0.1, -1.5, { to: -1 }); n1 = nail(3, 1, 0.62, N.a4, N.rip2, -1.7, { to: 1 });
    } else { nail(2, 0, 0.5, N.a3, N.rip1, -1.6, { to: 1 }); nail(3, 0, 0.92, N.a4, N.rip1, -1.7, { to: 1 }); }
    if (n > 2) {
      // the third: runs, and its shadow gets to the great tree before it does
      const b = HOME[2], z2 = big(2); m.where[2] = (T, still) => {
        const st = T > N.crack + 0.07 ? -16 * (1 - Math.exp(-(T - N.crack - 0.07) * 20)) + kick(T, N.crack + 0.08, 5) : 0, R = [442, 251]; let p = [b[0] + (st + 6 * Math.sin(T * 2.2)) * z2, b[1]]; if (T < N.a5) { const e = nhwK(T, N.a5 - 0.66, N.a5); const o = mix(p, R, e * e * (3 - 2 * e)); o[0] += jolt(T, JM + 0.02, -15 * z2) * (1 - e * e); return o; } p = [R[0] - 14 * (1 - Math.exp(-(T - N.a5) * 18)) + kick(T, N.a5, 9), R[1]]; if (!still) p[0] -= heave(T, N.a5 + 0.12, 9 * z2, 0.5); const L = LAST[2], u = smooth(nhwK(T, N.low, N.low + 0.5)); p = mix(p, L, u); if (T < N.big) return p; return nhwYank(T, L, AT[2], z2, 2);
      };
      nail(4, 2, 0.8, N.a5, N.big, -2.55, { to: -1 });
    } else nail(4, 0, 0.45, N.a5, N.rip1, -2.2, { to: -1 });
    nail(5, 0, 0.5, N.a6, N.low + 0.3, -1.62, { to: 1 }); if (n > 1) nail(6, 1, 0.55, N.a7, N.low + 0.3, -2.6, { to: 1 });
    m.wall = [432, 128]; J.each(k => m.nails.push({ id: 7 + k, k, h: 0.6, t0: N.big, t1: N.climb, a: -2.94, x: m.wall[0], y: m.wall[1] + 8, tree: true, big: true, hid: k > 0 })); { const G = BOW.tr[BOW.gt]; J.each(k => m.nails.push({ id: 20 + k, k, h: 0.62, t0: N.climb, t1: N.take, a: -2.94, x: G[0] - 14, y: 180, tree: true, big: true, still: true, hid: k > 0 })); }
    J.each(k => { const f = m.where[k]; J.carry(k, N.wood, T => { if (T >= N.climb) { const p = BO[k], z = big(k), d = T - N.take - 0.035 * k, e = T - N.slam; let x = p[0], h = 0, up = 0, roll = 0;          // pulling at it, rocked back each time the moon drops, and shrinking from what's pointed over them; torn half out of their tracks when it goes; then nothing holds them
        const rock = (t, a) => { const g = T - t - 0.05 * k; if (g > 0 && g < 1.4) { const r = a * (1 - Math.exp(-g * 34)) * Math.exp(-g * 3.4); x += r * z; roll += r * 0.62; } };
        if (T < N.take) { const g = smooth(nhwK(T, N.fold, N.grab)); x += -heave(T, N.climb + 0.1 * k, 12 * z, 0.6) * (1 - g) + 9 * z * g; N.heave.forEach((t, i) => rock(t + 0.06, [6, 8, 19][i])); N.pull.forEach(t => rock(t + 0.03, 9)); if (T > N.taut) x += Math.round(Math.sin(T * 64 + k * 2)); }
        else if (T < N.chase) { x += 9 * z + 17 * z * Math.exp(-Math.max(0, d) * 5) * (d > 0 ? 1 - Math.exp(-d * 60) : 0) - 14 * z * smooth(nhwK(d, 0.55, 1.1)); h = d > 0 ? 0.8 * (1 - nhwK(d, 0.12, 0.5)) : 0; up = d > 0 && d < 0.26 ? 13 * z * Math.sin(d / 0.26 * Math.PI) : 0; roll = d > 0 ? 12 * Math.exp(-d * 7) : 0; }
        else if (T >= N.home) { const c = (d, L, H) => d > 0 && d < L ? 4 * H * d / L * (1 - d / L) : 0, l = J.of(k), own = nhwFalls(l.v, l.w < 0.7 || !l.lie), f = own || l.w < 0.7 ? 0 : smooth(nhwK(e, 0.03, 0.42)); h = e > 0 ? 1 : 0; x += -5 * z - (e > 0 ? 34 * z * (1 - Math.exp(-e * 5.5)) : 0); up = c(e, 0.3, 17 * z) + c(e - 0.44, 0.16, 5 * z) - f * Math.max(0, l.piv - 11); roll = f ? l.lie * f : e > 0 ? -15 * Math.exp(-e * 6) * (1 - Math.exp(-e * 60)) : 0; }          // (feet taken away to the left, one hop of it, down; and there they lie)
        return { x, y: p[1], up, roll, air: false, hurt: h }; } const [x, y] = f(T); return { x, y, up: 0, air: false, hurt: nhwOuch(T, k, S) }; }); });
    // what they do about it: their own attacks, stopped in the middle
    const F = DuoFoe, turn = (i, T, d, away) => { if (i >= n) return; m.turns.push([J.i(i), T, T + d]); F.face(S, i, T + d / 2, away); };          // (round it goes, in d seconds)
    F.face(S, 0, N.wood, false); turn(0, N.crack + 0.2, 0.34, true); turn(0, N.low + 0.02, 0.3, false);
    J.each(k => F.act(S, k, N.crack + 0.04 + 0.02 * k, 'hurt', { k: 1, blend: 0.03 }).act(S, k, N.crack + 0.34 + 0.03 * k, 'free', { blend: 0.2 }).act(S, k, N.mid - 0.1 + 0.015 * k, 'hurt', { k: 1, blend: 0.03 }).act(S, k, N.mid + (k === 2 ? 0.04 : 0.2), k === 2 ? 'free' : 'wind', { t: 0.3, blend: 0.14 }));          // (the light on them: knocked back by it, on their feet)
    F.act(S, 0, N.a1, 'hurt', { k: 0.9, blend: 0.03 }).act(S, 0, N.a1 + 0.26, 'wind', { t: 0.4 }).act(S, 0, N.a2, 'hurt', { k: 1, blend: 0.03 }).act(S, 0, N.a2 + 0.24, 'wind', { t: 0.5 }).act(S, 0, N.rip1, 'hurt', { k: 0.7 }).act(S, 0, N.a6 + 0.04, 'strike', { lead: 0.46 }).act(S, 0, N.a6 + 0.005, 'hold').act(S, 0, N.low + 0.1, 'wind', { t: 0.3 });
    if (n > 1) { F.face(S, 1, N.wood, false); F.act(S, 1, N.a3 + 0.05, 'strike', { lead: 0.44 }).act(S, 1, N.a3 + 0.005, 'hold').act(S, 1, N.a4, 'hurt', { k: 0.8, blend: 0.03 }).act(S, 1, N.a4 + 0.22, 'wind', { t: 0.4 }).act(S, 1, N.rip2, 'hurt', { k: 0.7 }).act(S, 1, N.a7 + 0.05, 'strike', { lead: 0.44 }).act(S, 1, N.a7 + 0.005, 'hold').act(S, 1, N.low + 0.16, 'wind', { t: 0.3 }); }
    else F.act(S, 0, N.a3 + 0.05, 'strike', { lead: 0.4 }).act(S, 0, N.a3 + 0.005, 'hold').act(S, 0, N.a4 + 0.02, 'wind', { t: 0.4 });
    if (n > 2) { F.face(S, 2, N.wood, false); turn(2, N.crack + 0.3, 0.36, true); turn(2, N.a5 + 0.3, 0.34, false); } if (n > 2) F.act(S, 2, N.a5, 'hurt', { k: 1, blend: 0.03 }).act(S, 2, N.a5 + 0.34, 'wind', { t: 0.14 }).act(S, 2, N.a5 + 0.5, 'hurt', { k: 1, blend: 0.16 }).act(S, 2, N.a5 + 0.98, 'wind', { t: 0.14 }).act(S, 2, N.a5 + 1.14, 'hurt', { k: 1, blend: 0.16 }).act(S, 2, N.a5 + 1.7, 'wind', { t: 0.14 }).act(S, 2, N.a5 + 1.86, 'hurt', { k: 0.9, blend: 0.16 }).act(S, 2, N.low, 'wind', { t: 0.2 });
    // the light on the ground: up they rear, and the shadows with them; down, and up again; and that's where the arrow has them
    J.each(k => { const a = 0.07 * k; F.act(S, k, N.low + 0.3 + a, 'hurt', { k: 1, blend: 0.2 }).act(S, k, N.aim + 0.16 + a, 'wind', { t: 0.22 }).act(S, k, N.aim + 0.38 + a, 'hurt', { k: 1, blend: 0.16 }).act(S, k, N.big, 'wind', { t: 0.07 }).act(S, k, N.big + 0.3 + a, 'hurt', { k: 0.9, blend: 0.14 }).act(S, k, N.big + 0.6 + a, 'wind', { t: 0.3 }); });
    // the moon and after: held and pulling; pulled half round when their shadows go; looking for them; and when they come back
    J.each(k => { const a = 0.05 * k; F.act(S, k, N.climb + 0.02, 'wind', { t: 0.4 }); N.heave.forEach((t, i) => F.act(S, k, t + 0.06 + a, 'hurt', { k: [0.7, 0.8, 1][i], blend: 0.07 }).act(S, k, t + [0.32, 0.36, 0.62][i] + a, i < 2 ? 'wind' : 'free', { t: 0.22, blend: 0.2 }));
      F.act(S, k, N.whip[1] + 0.1 + 2 * a, 'wind', { t: 0.3, blend: 0.2 }).act(S, k, N.whip[4] + a, 'free', { blend: 0.24 }).act(S, k, N.fold + 0.05 + 2 * a, 'wind', { t: 0.3, blend: 0.2 }).act(S, k, N.grab - 0.12 + a, 'hurt', { k: 0.6, blend: 0.26 }); N.pull.forEach((t, i) => F.act(S, k, t + 0.03 + a, 'hurt', { k: 1, blend: 0.06 }).act(S, k, t + 0.26 + a, 'wind', { t: 0.2, blend: 0.16 })); F.act(S, k, N.taut + 0.05 + a, 'hurt', { k: 0.75, blend: 0.3 });
      F.act(S, k, N.take + a, 'hurt', { k: 1, blend: 0.03 }).act(S, k, N.take + 0.36 + a, 'free'); F.face(S, k, N.climb, false); turn(k, N.take + 0.52 + 2.6 * a, 0.42, true); F.act(S, k, N.home, 'wind', { t: 0.4 }).act(S, k, N.slam, 'hurt', { k: 1, blend: 0.02 }); });          // (they look after what's been taken off them, and that's the way it comes back)
    // ---- Tess: over their heads, from bough to bough, down among them and up again
    const hx = 404, hy = limbY(1, hx, N.mid), LY = 244, HY = 213, dn = [N.drop + 0.34, 366, 307], up = N.low + 0.02;
    const actor = [
      [0, 226, 204, 'cut', 150, true], [N.land - 0.36, 226, 204, 'cut', 150, true], ...onBranch(N.land, N.off - 0.5, () => 226, 204, () => true).map((k, i) => i ? k : [k[0], k[1], k[2], 'fall', k[4], k[5]]), ...onBranch(N.off - 0.5, N.off, () => 226, 204), [N.off, 230, 204, 'lin', 0, false], [N.wood - 0.02, 268, 204, 'fall', -190, false],
      [N.wood, 140, LY, 'cut', 250, false], [N.crack - 0.12, 158, LY, 'fall', LY - limbY(0, 158, N.wood), false], ...onLimb(0, N.crack - 0.08, N.walk, t => 158 - 6 * nhwK(t, N.a1 - 0.3, N.a1) + 3 * (kick(t, N.a1 - 0.12, 1, 0, 10) + kick(t, N.a2 - 0.12, 1, 0, 10)), LY, false),
      ...onLimb(0, N.walk + 0.02, N.walk + 0.3, t => lerp(152, 262, nhwK(t, N.walk, N.walk + 0.3) ** 1.3), LY, false), [N.walk + 0.32, 270, HY, 'lin', HY - limbY(0, 262, N.walk + 0.3), false], [N.mid - 0.22, hx, HY, 'arc34', HY - hy - 47, false],
      ...onLimb(1, N.mid - 0.2, N.drop, t => hx + 5 * Math.sin((t - N.mid) * 7) * Math.exp(-(t - N.mid + 0.2) * 1.6), HY, false, 47), [N.drop + 0.02, hx, HY, 'lin', HY - hy - 47, false], [dn[0], dn[1], dn[2], 'fall', 0, true], [N.a6 - 0.26, dn[1], dn[2], 'lin', 0, true], [N.a6 + 0.24, 216, 306, 'arc116', 0, false], [N.a6 + 0.4, 200, 306, 'out', 0, false], [N.a7 + 0.06, 196, 306, 'lin', 0, false],
      [up, 168, 266, 'in', 0, true], [up + 0.12, 142, 248, 'out', 58, true], [N.perch, 170, LY, 'arc16', LY - limbY(0, 170, N.perch - 0.05), false], ...onLimb(0, N.perch + 0.02, N.big - 0.06, t => 170 - 14 * smooth(nhwK(t, N.aim, N.aim + 0.5)), LY, false), ...onLimb(0, N.big - 0.05, N.exit, t => 156 - 12 * (1 - Math.exp(-(t - N.big + 0.05) * 14)), LY, false), [N.exit + 0.02, 144, LY, 'lin', LY - limbY(0, 144, N.exit), false], [N.climb - 0.02, 180, LY, 'rise', 330, false],
      [N.climb, 148, 204, 'cut', -190, false], [N.climb + 0.2, 196, 204, 'rise', 44, false], [N.climb + 0.4, 205, 204, 'fall', 0, false], ...onBranch(N.climb + 0.45, N.loose, t => nhwHand(t) - 5, 204), ...onBranch(N.loose + 0.02, N.chase, t => NHB.end - 5 - 27 * (1 - Math.exp(-(t - N.loose) * 8)), 204), [N.home, 136, 204, 'cut', -nhwOn(136, N.home), false], [N.over, 136, 204, 'lin', -nhwOn(136, N.over), false],
      [N.after, 252, 296, 'cut', 60, true], [N.after + 0.22, 240, 294, 'fall', 0, true], [N.after + 0.7, 238, 294, 'lin', 0, false],
    ];
    return { actor, partner };
  };
  // thrown back towards the tree by the shadow that's nailed to it, feet ploughing; then pulling against it
  const nhwYank = (T, a, b, z, k) => { const d = T - N.big - 0.012 * k, e = d < 0 ? 0 : 1 - Math.exp(-d * 15), g = d > 0.42 ? (d - 0.42) : 0, u = g / 0.46 % 1; return [lerp(a[0], lerp(a[0], b[0], z), e) - (g ? 9 * z * (u < 0.6 ? psEase.out(u / 0.6) : 1 - ((u - 0.6) / 0.4) ** 2) : 0) + (d > 0 ? 7 * z * Math.exp(-d * 8) * Math.sin(d * 40) : 0), lerp(a[1], b[1], e)]; };
  // how much a hit has hold of enemy k at T: only just after its own shadow's been hit
  const nhwOuch = (T, k, S) => { let h = 0; for (const n of S.mem.nails) if (!n.still && n.k === k && T >= n.t0 && T < n.t0 + 0.4) h = Math.max(h, 1 - (T - n.t0) / 0.4); for (const t of [N.crack + 0.04, N.mid - 0.1]) if (T >= t && T < t + 0.4) h = Math.max(h, 1 - (T - t) / 0.4); return h * 0.7; };
  // her arrows on their way: [when it's in, where, how long it took, where it came from]
  const shots = S => S.mem.shots || (S.mem.shots = S.mem.nails.filter(n => !n.hid && !n.gone && !n.still).map(n => { const len = n.big ? 0.1 : 0.07, t = n.t0 - len, o = Duo.at(S, 'actor', t), f = o.flip ? -1 : 1, top = t > N.mid - 0.2 && t < N.drop, x0 = o.x + f * 12, y0 = o.y - o.up - (top ? 26 : 20); n.a = Math.atan2(y0 - n.y, x0 - n.x); if (Math.abs(n.a + Math.PI / 2) > 1.25 && !n.big) n.a = n.a > -Math.PI / 2 ? -0.34 : -2.8; return { t: n.t0, len, x: n.x, y: n.y, x0, y0, big: n.big }; }));
  const inkBow = (q, k, S, ac, fg, bg) => {          // the shot itself: the bow let go, the arrow through all of them
    const cx = 340, cy = 180, P = [], Q = []; for (let i = 0; i <= 28; i++) { const a = (-90 + 180 * i / 28) * D2R; P.push([cx + 10 + Math.cos(a) * 128, cy + Math.sin(a) * 128]); Q.unshift([cx + 10 + Math.cos(a) * 128 * 0.52, cy + Math.sin(a) * 128]); } Duo.poly(q, [...P, ...Q], ac);
    for (let i = 0; i < 9; i++) { const y = cy + (i - 4) * 9 + 6 * (hash2(i, k, 3) - 0.5); Duo.brush(q, 660, y, 180 + 90 * hash2(i, k, 4), cy + (i - 4) * 3, 5 + 5 * hash2(i, k, 5), fg, i + k * 9); } const b = 178 + 16 * k; Duo.poly(q, [[b, cy - 2], [470, cy - 15], [660, cy - 20], [660, cy + 20], [470, cy + 15], [b, cy + 2]], ac); Duo.poly(q, [[b + 24, cy - 1], [470, cy - 8], [660, cy - 10], [660, cy + 10], [470, cy + 8], [b + 24, cy + 1]], fg); Duo.poly(q, [[cx, cy - 122], [cx + 26, cy], [cx, cy + 122], [cx + 20, cy]], fg);
  };
  // the lake at the end as ink: the wood along its shore from one side to the other, the road down the middle of it, and the water going up over the treetops where it's gone in
  const nhwInkFir = (g, x, y, h, w, seed, c, side) => { const L = [], R = [], n = Math.max(4, Math.min(9, Math.round(h / 9))); L.push([x, y - h]); for (let i = 1; i <= n; i++) { const k = i / n, r = w * (0.16 + 0.84 * k) * (0.82 + 0.36 * hash2(i, seed, 191)), yy = y - h * (1 - k * 0.94); if (side <= 0) L.push([x - r, yy + h * 0.035], [x - r * 0.42, yy - h * 0.012]); if (side >= 0) R.unshift([x + r * 0.42, yy - h * 0.012], [x + r, yy + h * 0.035]); } Duo.poly(g, [...L, [x, y], ...R], c); };
  const nhwInkWood = (S, k, fg, bg, ac) => {
    const L = S.mem.inkW || (S.mem.inkW = []); if (L[k]) return L[k]; const E = nhwEye(N.burst), y0 = Math.round(E.yh) + 6, c = L[k] = document.createElement('canvas'); c.width = NHW_W; c.height = NHW_H; const g = c.getContext('2d'); g.translate(8, 8); const road = y => 3 + (y - y0) * 0.36;
    Duo.poly(g, [[-9, y0 - 2], [150, y0 + 1], [320, y0 - 1], [500, y0 + 2], [650, y0 - 1], [650, 370], [-9, 370]], fg); for (let r = 0; r < 7; r++) { const p = r / 6, y = y0 + 3 + 236 * p ** 1.9, h = 13 + 150 * p ** 1.35, w = h * 0.24, gap = w * 1.5; for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const x = 320 + s * (road(y) + w * 0.9 + i * gap + gap * 0.5 * hash2(i, r + s, 192)); if (x < -40 || x > 680) break; const H = h * (0.72 + 0.5 * hash2(i, r + s, 193)), sd = i * 7 + r + (s > 0 ? 50 : 0); nhwInkFir(g, x - s * Math.max(0.6, h * 0.03), y, H * 1.02 + 1.5, w * 1.2 + 2.4, sd, bg, 0); nhwInkFir(g, x, y, H, w, sd, fg, 0); } }
    Duo.poly(g, [[319, y0], [321, y0], [320 + road(360), 360], [320 - road(360), 360]], bg); return c;
  };
  const inkEnd = (q, k, S, ac, fg, bg) => {
    const E = nhwEye(N.burst), y = Math.round(E.yh) + 8, z = [0.72, 1, 1.12][k], jet = (u, H, w, o, col, sd) => { const A = [], B = [], n = 9; for (let j = 0; j <= n; j++) { const t = j / n, X = 320 + u * (34 + 170 * t ** 1.5) * z, Y = y - H * Math.sin((t * (1.02 + 0.22 * Math.abs(u))) * 1.5708), r = (w * (1 - t) ** 0.7 * (0.8 + 0.45 * hash2(j, sd, 194)) + 1.5) + o; A.push([X - r, Y - o]); B.unshift([X + r, Y - o]); } Duo.poly(q, [...A, ...B], col); };
    Duo.rect(q, -9, -9, 660, y + 12, ac); const J = [[-1, 74, 16], [1, 80, 16], [-0.72, 106, 20], [0.74, 100, 20], [-0.42, 134, 24], [0.45, 128, 24], [-0.14, 150, 27], [0.16, 142, 26]]; J.forEach(([u, H, w], i) => jet(u, H * z, w, 3, fg, i)); J.forEach(([u, H, w], i) => jet(u, H * z, w, 0, bg, i)); J.forEach(([u, H, w], i) => jet(u + 0.05, H * z * 0.8, w * 0.3, 0, ac, i));
    for (let i = 0; i < 46; i++) { const a = hash2(i, k, 195) * 2 - 1, X = 320 + a * 250 * z, Y = y - (150 - 90 * a * a) * z * (0.7 + 0.6 * hash2(i, k, 196)), r = 1 + 4 * hash2(i, k, 197) ** 2; Duo.poly(q, [[X - a * r * 2, Y + r * 2.4], [X - r, Y], [X, Y - r * 1.3], [X + r, Y]], fg); if (r > 2.4) Duo.poly(q, [[X - a * r, Y + r], [X - r * 0.5, Y], [X, Y - r * 0.7], [X + r * 0.5, Y]], bg); }
    q.drawImage(nhwInkWood(S, k, fg, bg, ac), -8, -8);
  };
  // the shadows landing: everything white, and the black of it straight through them from the right
  const inkLand = (q, k, S, ac, fg, bg) => {
    Duo.poly(q, [[-9, 292], [120, 280], [330, 286], [520, 278], [660, 288], [660, 370], [-9, 370]], ac); const m = nhwHerd(S, N.slam + 0.02), x0 = m.x + m.w; for (let j = 0; j < 17; j++) { const h = hash2(j, k, 64), y = m.y - m.h * 1.05 * (j + h) / 17, u = (j + h) / 17; Duo.brush(q, 668, m.y - 4 - m.h * 0.7 * u, x0 - (150 + 190 * hash2(j, k, 65)) * [0.7, 1.05, 1.3][k], y - 74 * u * [0.3, 0.8, 1.2][k], 7 + 9 * hash2(j, k, 66), j % 5 === 2 ? ac : fg, j + k * 40); }
  };
  // the wood where they're pinned: what's behind everyone, and the trunks among them
  const pinBack = (q, T, S) => { const L = nhwLight(T, S); q.drawImage(nhwMistPic(PIN), -8, -8); nhwGlow(q, T, PIN, L); q.drawImage(nhwFarPic(PIN), -8, -8); nhwHuge(q, T, S); nhwGroundDraw(q, T, S, PIN, L); };
  const inPin = T => T >= N.wood && T < N.climb;
  const pinTrunks = PIN.tr.map((t, i) => ({ y: () => t[2], draw: (q, T, S) => { if (inPin(T)) nhwBoleLit(q, T, S, PIN, i, nhwLight(T, S)); } })).concat([0, 1].map(i => ({ y: () => [243, 212.5][i], draw: (q, T, S) => { if (inPin(T)) nhwLimb(q, T, S, i, nhwLight(T, S)); } })), { y: () => 205.5, draw: (q, T) => { if (inPin(T)) q.drawImage(nhwStonePic(), NHW_ST[0] - 42, NHW_ST[1] - 36); } });
  const pinFront = (q, T, S) => {
    const L = nhwLight(T, S), J = S.J, m = S.mem; nhwEyes(q, T, S); nhwMotes(q, T, S, PIN, L);
    J.each(k => { nhwSkid(q, T, S, k, N.crack + 0.02, N.crack + 0.2); nhwSkid(q, T, S, k, N.mid - 0.1, N.mid + 0.02); if (k === 0) { nhwSkid(q, T, S, 0, N.walk + 0.1, N.mid + 0.1); nhwSkid(q, T, S, 0, N.low, N.low + 0.5); } if (k === 1) { nhwSkid(q, T, S, 1, N.a3 - 0.1, N.a3 + 0.2); nhwSkid(q, T, S, 1, N.walk + 0.1, N.mid + 0.1); nhwSkid(q, T, S, 1, N.low, N.low + 0.5); } if (k === 2) nhwSkid(q, T, S, 2, N.a5 - 0.2, N.a5 + 0.2); nhwSkid(q, T, S, k, N.big, N.big + 0.24); });
    shots(S); for (const n of m.nails) { if (n.hid || n.gone || n.still) continue; nhwSkin(q, n, T, S); nhwNail(q, n, T, S); nhwLoose(q, n, T); const d = T - n.t0; if (d >= 0 && d < 0.6) { nhwTear(q, n.x, n.y, n.a + Math.PI, n.big ? 46 : 31, d, n.id * 7 + 3, n.tree ? 1 : 0.5); const b = J.body(n.k, n.t0), o = J.at(n.k, T); if (!n.big && d < 0.45) nhwTear(q, o.x, b[1], Math.atan2(n.y - b[1], n.x - b[0]), 26, d, n.id * 11 + 5, 1, 6, 12); } if (!n.big && n.t1 !== N.big) nhwRip(q, n, T, S); }
    if (T >= N.big && T < N.big + 0.6) J.each(k => { const b = J.body(k, N.big + 0.1); nhwTear(q, b[0], b[1], Math.PI, 26, T - N.big - 0.012 * k, k + 60, 1, 6, 16); });
    for (const s of shots(S)) { const k = (T - s.t) / s.len + 1; if (k > 0 && k < 1) { const x = lerp(s.x0, s.x, k), y = lerp(s.y0, s.y, k), a = Math.atan2(s.y - s.y0, s.x - s.x0); nhwShot(q, x, y, a, Math.min(s.big ? 200 : 110, Math.hypot(x - s.x0, y - s.y0)), s.big ? 3.2 : 1.35); } }
    if (T > N.big) { const [x, y] = m.wall, d = T - N.big; Duo.debris(q, x + 10, 212, d, NHW_WOOD, { n: 18, spread: 150, h: 84, size: 5.4, seed: 5, dir: 0.6, stay: 0.2 }); nhwLitter(q, x, 206, d, 30, 100, 110, 7); }
    nhwNearDraw(q);
  };
  Duo.move('nightHunt', {
    noCut: true, dashAt: null,
    lead: [[0.14, 'ready', 0.12], [1.3, 'idle', 0.01]], tail: [[0.3, 'nhB2B', 0.2], [0.9, 'idle', 0.3]], end: 0.9,
    blows: [
      her(N.crack + 0.04, { hop: 0, all: true, wt: 3, str: 0.2, mag: 0.35, el: 'light' }), hit(N.a1, { hop: 0, wt: 4, str: 0.25, mag: 0.2 }), hit(N.a2, { hop: 0, wt: 4, str: 0.25, mag: 0.2 }), hit(N.a3, { hop: 1, wt: 6, str: 0.35, mag: 0.2 }), hit(N.a4, { hop: 1, wt: 4, str: 0.2, mag: 0.2 }), her(N.mid - 0.1, { hop: 0, all: true, wt: 6, str: 0.35, mag: 0.4, el: 'light' }), hit(N.a5, { hop: 2, wt: 6, str: 0.35, mag: 0.3 }), hit(N.a6, { hop: 0, wt: 6, str: 0.4, mag: 0.35 }), hit(N.a7, { hop: 1, wt: 6, str: 0.4, mag: 0.35 }), hit(N.big, { hop: 0, all: true, wt: 10, str: 0.9, mag: 0.75 }),
      her(N.loose + 0.02, { hop: 0, all: true, wt: 4, str: 0.3, mag: 0.3, el: 'light', quiet: true }), hit(N.take + 0.01, { hop: 0, all: true, wt: 16, str: 0.9, mag: 0.95, el: 'light' }),
      her(N.burst + 0.01, { hop: 0, all: true, wt: 5, str: 0.4, mag: 0.8, el: 'light', inflict: { id: 'blind', n: 1 }, quiet: true }), hit(N.slam + 0.01, { hop: 0, all: true, wt: 16, str: 0.95, mag: 0.9, el: 'light' }), hit(N.slam + 0.04, { hop: 0, all: true, wt: 18, str: 1.9, mag: 1.9, el: 'light', reap: 1, quiet: true }),
    ],
    pair: Object.assign({}, P0, {
      finish: N.finish, path: null, frames: [], cutins: [], lens: null, overlay: null, dim: null, foeUp: null, land: null, fx: null, draw: null, act: null,
      lines: [[N.say1, 'archer', 'Give me your light.', 0.8], [N.say2, 'healer', 'All of it?', 0.7], [N.say3, 'archer', 'All of it.', 0.75], [N.say4, 'healer', 'Together.', 0.6]],
      title: [N.title, [['NIGHT', 'archer'], ['HUNT', 'healer']], 1.0], keys: [[0, 'idle', 0.01]],
      slow: [[N.a3, 0.16, 0.4], [N.mid - 0.02, 0.24, 0.7], [N.a6 - 0.04, 0.14, 0.4], [N.big, 0.16, 0.5], [N.loose + 0.07, 0.4, 0.42], [N.slam + 0.07, 0.3, 0.55]],
      shots: [
        [1.1, () => [204, 162], 1.62, 0, 0.05], [N.say1 - 0.15, () => [204, 168], 2.0, 0.5, 0.05], [N.lift - 0.1, () => [204, 160], 1.85, 0.35, 0.03], [N.off - 0.04, () => [216, 172], 1.85, 0.2, 0.05],
        [N.wood, A => [A.J.at(0, N.wood).x + 40, 214], 1.62, 0, 0.04], [N.crack - 0.02, () => [340, 196], 1.12, 0.34, 0.02], [N.a1 - 0.36, A => [A.S.mem.nails[0].x - 30, 192], 1.62, 0.3, 0.05], [N.a1 - 0.05, A => [(A.S.mem.nails[0].x + A.J.at(0, N.a1).x) / 2, 234], 1.9, 0.1, -0.04], [N.a2 - 0.03, A => [(A.S.mem.nails[1].x + A.J.at(0, N.a2).x) / 2, 233], 1.86, 0.12, 0.04], [N.a2 + 0.2, () => [300, 200], 1.34, 0.3], [N.a3 - 0.08, A => [(A.S.mem.nails[2].x + A.J.at(1, N.a3).x) / 2, 232], 1.84, 0.12, 0.05], [N.a4 - 0.06, A => [(A.S.mem.nails[3].x + A.J.at(1, N.a4).x) / 2 + 6, 233], 1.95, 0.12, -0.04],
        [N.walk - 0.02, () => [346, 202], 1.22, 0.36], [N.mid - 0.04, () => [330, 214], 1.42, 0.3, 0.05], [N.a5 - 0.12, A => { const n = A.S.mem.nails.find(n => n.id === 4); return !n || n.tree ? [446, 190] : [(n.x + A.J.at(n.k, N.a5).x) / 2 + 30, 212]; }, 1.75, 0.16, 0.05], [N.rip1 - 0.12, () => [292, 193], 1.26, 0.24, -0.03], [N.drop + 0.1, () => [300, 210], 1.34, 0.26], [N.a6 - 0.1, () => [308, 214], 1.42, 0.2, 0.04], [N.a7 - 0.3, () => [282, 222], 1.48, 0.24, -0.03],
        [N.low, () => [322, 180], 1.06, 0.4], [N.aim, () => [326, 172], 1.06, 0.5, 0.06], [N.big - 0.05, () => [404, 168], 1.36, 0.1, -0.02], [N.big + 0.4, () => [350, 176], 1.08, 0.5, 0.02],
        [N.climb, () => [214, 180], 1.36, 0, 0.03], [N.heave[0] - 0.12, () => [268, 172], 1.18, 0.3], [N.heave[1] - 0.1, () => [312, 180], 1.0, 0.34], [N.whip[0], () => [312, 180], 1.03, 0.4], [N.grab - 0.08, () => [246, 180], 1.66, 0.3, 0.02], [N.pull[2] - 0.05, () => [312, 180], 1.06, 0.26], [N.taut - 0.02, () => [270, 178], 1.4, 0.4, 0.04],
        [N.loose - 0.03, () => [330, 180], 1.04, 0.05], [N.take - 0.02, () => [430, 188], 1.24, 0.22], [N.bare - 0.12, () => [486, 246], 1.62, 0.34, 0.05],
        [N.chase, () => [230, 176], 1.42, 0, 0], [N.chase + 0.35, () => [430, 172], 1.36, 0.75, 0], [N.chase + 1.05, () => [330, 178], 1.02, 0.5, 0],
        [N.lane, () => [320, 180], 1.14, 0, -0.06], [N.crane, () => [320, 180], 1.0, 0.5], [N.crane + 0.7, () => [320, 196], 1.22, 0.7, 0.04], [N.burst, () => [320, 180], 1.0, 0.04, 0.02], [N.back, () => [320, 180], 1.0, 0.3, 0.1], [N.home, () => [500, 244], 1.5, 0, 0.05], [N.slam + 0.12, () => [470, 214], 1.22, 0.4, -0.03],
        [N.over, () => [320, 200], 1.16, 0, -0.07], [N.over + 0.04, () => [320, 176], 1.06, 0.34, -0.03], [N.over + 1.05, () => [320, 180], 1.0, 0.8, 0], [N.after, () => [330, 214], 1.3, 0, 0.03], [N.after + 0.9, () => [320, 190], 1.12, 1.1, 0],
      ],
      kit: {
        setup, prep: NHW_PREP,
        poses: {
          actor: [[0, 'hop', 0.01], [N.land - 0.08, 'hop', 0.1], [N.land, 'nhwLand', 0.05, 'in'], [N.land + 0.3, 'ready', 0.2], [N.say1, 'nhShow', 0.2], [N.say2 + 0.2, 'idle', 0.25], [N.lift + 0.1, 'nock', 0.25], [N.off - 0.16, 'mvCrouch', 0.14], [N.off, 'nhwFlip', 0.08],
            [N.crack - 0.16, 'hop', 0.1], [N.crack - 0.1, 'nhwLand', 0.05, 'in'], [N.crack + 0.3, 'mvCrouch', 0.2], [N.a1 - 0.5, 'nhwDnD', 0.2], [N.a1 - 0.2, 'nhwDn', 0.2, 'out'], [N.a1 - 0.08, 'nhwDnL', 0.03, 'in'], [N.a2 - 0.17, 'nhwDn', 0.12], [N.a2 - 0.08, 'nhwDnL', 0.03, 'in'], [N.a2 + 0.2, 'nhwDnD', 0.2], [N.a3 - 0.2, 'nhwDn', 0.2, 'out'], [N.a3 - 0.08, 'nhwDnL', 0.03, 'in'], [N.a4 - 0.19, 'nhwDn', 0.12], [N.a4 - 0.08, 'nhwDnL', 0.03, 'in'],
            [N.walk, 'nhwRunA', 0.06], [N.walk + 0.1, 'nhwRunB', 0.08], [N.walk + 0.2, 'nhwRunA', 0.08], [N.walk + 0.3, 'hdSpring', 0.06], [N.walk + 0.42, 'nhwFlip', 0.1], [N.mid - 0.2, 'nhwHgD', 0.08], [N.a5 - 0.26, 'nhwHg', 0.2, 'out'], [N.a5 - 0.08, 'nhwHgL', 0.03, 'in'], [N.a5 + 0.3, 'nhwHgD', 0.2], [N.drop, 'nhwFlip', 0.08], [N.drop + 0.34, 'nhwLand', 0.05, 'in'],
            [N.a6 - 0.3, 'mvCrouch', 0.08], [N.a6 - 0.22, 'nhwFlip', 0.06], [N.a6 - 0.13, 'nhwDn', 0.08], [N.a6 - 0.07, 'nhwDnL', 0.02, 'in'], [N.a6 + 0.08, 'nhwFlip', 0.1], [N.a6 + 0.24, 'fsSlide', 0.05], [N.a7 - 0.24, 'nhwBgD', 0.12], [N.a7 - 0.11, 'nhwBg', 0.1, 'out'], [N.a7 - 0.07, 'nhwBgL', 0.02, 'in'], [N.a7 + 0.1, 'nhwRunA', 0.08], [N.low - 0.02, 'nhwRunB', 0.08], [N.low + 0.08, 'nhwRunA', 0.05], [N.low + 0.18, 'nhwFlip', 0.06], [N.perch, 'nhwLand', 0.05, 'in'],
            [N.aim, 'nhwBgD', 0.18], [N.aim + 0.34, 'nhwBg', 0.4, 'io'], [N.big - 0.1, 'nhwBgL', 0.03, 'in'], [N.big + 0.4, 'nhwLand', 0.3], [N.exit - 0.1, 'mvCrouch', 0.1], [N.exit + 0.02, 'hdSpring', 0.06],
            [N.climb + 0.36, 'nhwLand', 0.06], [N.climb + 0.6, 'ready', 0.2], [N.heave[1], 'nhwLand', 0.2], [N.whip[0] - 0.3, 'nhwOut', 0.2], ...N.whip.flatMap((t, i) => [[t, i % 2 ? 'nhwGot2' : 'nhwGot', 0.04, 'in']]), [N.fold, 'nhwGot', 0.2], ...N.pull.flatMap((t, i) => [[t - 0.08, 'nhwGot2', 0.12], [t + 0.1, i < 2 ? 'nhwLean' : 'nhwLean2', 0.12, 'in']]), [N.loose, 'nhwLet', 0.04, 'in'], [N.loose + 0.8, 'nhwLand', 0.4], [N.home, 'ready', 0.01], [N.slam + 0.1, 'mvCrouch', 0.12],
            [N.after, 'hop', 0.01], [N.after + 0.22, 'nhwLand', 0.05, 'in'], [N.after + 0.62, 'nhB2B', 0.35]],
          partner: [[0, 'ready', 0.01], [N.here - 0.24, 'hop', 0.08], [N.here, 'ready', 0.08], [N.say2, 'swB', 0.25], [N.lift - 0.12, 'raiseUp', 0.2], [N.lift + 0.1, 'dkU', 0.24, 'out'], [N.dark + 0.1, 'swA', 0.25],
            [N.wood, 'nhwShut', 0.01], [N.crack - 0.02, 'nhwLow', 0.09, 'in'], [N.a2 + 0.3, 'nhwCarry', 0.4], [N.walk - 0.1, 'nhwShut', 0.12], [N.walk + 0.02, 'nhwCarry', 0.1], [N.mid - 0.1, 'raiseUp', 0.2], [N.mid + 0.06, 'dkU', 0.14, 'out'], [N.rip1 - 0.05, 'nhwDip', 0.16], [N.rip1 + 0.06, 'nhwLeap', 0.09, 'out'], [N.rip1 + 0.24, 'nhwLeap', 0.01], [N.rip1 + 0.36, 'nhwReach', 0.12], [N.rip1 + 0.46, 'nhwKnees', 0.05, 'in'], [N.rip1 + 0.6, 'nhwKnees', 0.01], [N.rip1 + 0.76, 'nhwWard', 0.14], [N.a6 + 0.02, 'nhwWard2', 0.12], [N.a6 + 0.16, 'nhwWard', 0.12], [N.a6 + 0.3, 'nhwWard2', 0.12], [N.a7 - 0.14, 'nhwWard', 0.12], [N.a7 + 0.02, 'nhwCarry', 0.1], [N.low - 0.1, 'cmCoil', 0.1], [N.low, 'nhwLow', 0.1, 'in'], [N.big + 0.3, 'nhwLow', 0.2], [N.exit, 'hop', 0.1],
            [N.climb, 'nhwLeap', 0.01], [N.climb + 0.2, 'nhwLeap', 0.01], [N.climb + 0.34, 'nhwReach', 0.13], [N.climb + 0.46, 'nhwKnees', 0.04, 'in'], [N.climb + 0.54, 'nhwKnees', 0.01], ...N.heave.flatMap(t => [[t - 0.14, 'dkU', 0.14, 'out'], [t + 0.02, 'dkG', 0.07, 'in']]), [N.full, 'swA', 0.2], [N.whip[0], 'cmSpinA', 0.1], [N.whip[1], 'cmSpinB', 0.12], [N.whip[3], 'cmSpinA', 0.14], [N.whip[5], 'raiseUp', 0.2], [N.fold + 0.2, 'raise', 0.2], [N.grab, 'nhwHook', 0.1, 'in'], ...N.pull.flatMap((t, i) => [[t - 0.08, 'nhwHook', 0.12], [t + 0.1, 'nhwHook2', 0.12, 'in']]), [N.loose, 'cmFollow', 0.05, 'in'], [N.loose + 0.8, 'raise', 0.4], [N.home, 'raise', 0.01], [N.slam + 0.05, 'braced', 0.1],
            [N.after, 'nhwCarry', 0.01], [N.after + 0.72, 'settle', 0.35]],
        },
        turns: { actor: [[N.off, N.wood, 0, 170, 24, 'in'], [N.walk + 0.32, N.mid - 0.22, 0, -180, 24, 'io'], [N.mid - 0.22, N.drop, -180, -180, 24], [N.drop, N.drop + 0.34, -180, -360, 24, 'in'], [N.a6 - 0.24, N.a6 + 0.24, 0, -360, 24], [N.low + 0.1, N.perch, 0, 360, 24], [N.climb, N.climb + 0.36, -360, 0, 24, 'out']], partner: [[N.rip1 - 0.02, N.rip1 + 0.12, 0, 16, 24, 'out'], [N.rip1 + 0.12, N.rip1 + 0.34, 16, -10, 24, 'io'], [N.rip1 + 0.34, N.rip1 + 0.44, -10, 0, 24, 'in'], [N.climb, N.climb + 0.14, 20, 14, 24], [N.climb + 0.14, N.climb + 0.34, 14, -10, 24, 'io'], [N.climb + 0.34, N.climb + 0.44, -10, 0, 24, 'in']] },
        most: 3, sets: [[0, 99]], sharp: [[0, 99]],
        hides: (w, T) => { if (T < N.wood) return typeof w === 'number'; return T >= N.chase && T < N.home || T >= N.over && T < N.after; },
        lit: () => ({ shade: 0, rimL: 0, rimR: 0, sh: 0 }),          // (the light on them is nhwDress's; sh: no other shadow under them but ours)
        stops: [[N.crack + 0.06, 0.04], [N.mid - 0.09, 0.06], [N.a1, 0.04], [N.a2, 0.04], [N.a3, 0.09], [N.a4, 0.04], [N.a5, 0.08], [N.a6, 0.08], [N.a7, 0.08], [N.big, 0.12], [N.loose, 0.05], [N.take + 0.03, 0.1]],
        ink: [[N.loose + 0.04, { tones: ['#cfe6f0', '#050914', '#6f9fbc'], at: () => [560, 180], n: -1, art: inkBow }], [N.burst + 0.02, { tones: ['#cfe6f0', '#050914', '#8fb9cc'], at: () => [320, 130], n: -1, art: inkEnd }], [N.slam + 0.005, { tones: ['#dff0ea', '#03050c', '#7aa3b8'], at: () => [500, 280], n: -1, art: inkLand }]],
        shakes: [[N.land, 3, 0.2], [N.crack, 5, 0.3, -1], [N.mid - 0.1, 5, 0.26, -1], [N.a1, 3, 0.16], [N.a2, 3, 0.16], [N.a3, 6, 0.24, 1], [N.a4, 3, 0.16], [N.a5, 5, 0.22, -1], [N.rip1, 4, 0.24, -1], [N.rip2, 4, 0.24, 1], [N.a6, 6, 0.24], [N.a7, 6, 0.24, -1], [N.low + 0.3, 3, 0.5], [N.big, 10, 0.4, 1], ...N.heave.map(t => [t + 0.02, 6, 0.36]), ...N.whip.map(t => [t, 2, 0.12, -1]), ...N.pull.map(t => [t, 3, 0.2, -1]), [N.loose + STEP * 6, 6, 0.3, 1], [N.take + 0.02, 12, 0.5, 1], [N.chase, 3, 1.5], [N.lane, 4, 0.9], [N.burst + STEP * 5, 12, 0.7], [N.wave + 0.5, 6, 0.4], [N.home - 0.3, 5, 0.3], [N.slam + STEP * 4, 14, 0.6], [N.over, 9, 0.6], [N.over + 0.3, 5, 0.3], [N.over + 0.85, 4, 0.5], [N.after + 0.22, 3, 0.2]],
        punch: [[N.crack, 0.05, 0.3], [N.a3, 0.1, 0.24], [N.a5, 0.08, 0.22], [N.a6, 0.1, 0.24], [N.a7, 0.08, 0.22], [N.big, 0.12, 0.3], [N.whip[5], 0.04, 0.2], [N.loose + STEP * 6, 0.14, 0.3], [N.take + 0.02, 0.1, 0.3], [N.burst + STEP * 5, 0.12, 0.4], [N.slam + STEP * 4, 0.16, 0.4]],
        snd: [[1.25, 'gWind'], [N.land, 'rvLand'], [N.here, 'step'], [N.lift, 'bell'], [N.out, 'nnHush'], [N.title, 'gWhoosh'], [N.off, 'windA'],
          [N.crack, 'bellHit'], [N.crack + 0.02, 'gWhoosh'], [N.a1 - 0.08, 'twang'], [N.a1, 'pcPin'], [N.a1 + 0.02, 'nckRip'], [N.a2 - 0.08, 'twang'], [N.a2, 'pcPin'], [N.chg, 'hoof'], [N.a3 - 0.08, 'twang'], [N.a3, 'pcPin'], [N.a3 + 0.01, 'thud'], [N.a4 - 0.08, 'twang'], [N.a4, 'pcPin'], [N.a1 + 0.5, 'lwkCreak'], [N.walk, 'windB'], [N.walk + 0.1, 'gWhoosh'], [N.pop, 'nckRip'], [N.mid - 0.1, 'bell'], [N.mid, 'gRumble'], [N.a5 - 0.08, 'twang'], [N.a5, 'pcPin'], [N.a5 + 0.01, 'thud'], [N.rip1 - 0.3, 'sdwCreak'], [N.rip1, 'nckRip'], [N.rip2, 'nckRip'], [N.drop, 'windC'], [N.drop + 0.02, 'nckRip'], [N.drop + 0.42, 'thud'], [N.drop + 0.34, 'rvLand'], [N.a6 - 0.24, 'windA'], [N.a6 - 0.07, 'twang'], [N.a6, 'pcPin'], [N.a6 + 0.02, 'gPound'], [N.a7 - 0.08, 'twang'], [N.a7, 'pcPin'], [N.a7 + 0.02, 'thud'], [N.low, 'bell'], [N.low + 0.1, 'sdwQuake'], [N.perch, 'rvLand'], [N.aim, 'overdraw'], [N.big - 0.1, 'twang'], [N.big, 'gPound'], [N.big + 0.02, 'hnTree'], [N.big + 0.5, 'lwkCreak'], [N.exit, 'windB'],
          [N.climb + 0.4, 'rvLand'], [N.rope, 'csLock'], ...N.heave.flatMap((t, i) => [[t, 'gRumble'], [t + 0.02, 'overdraw']]), ...N.whip.map((t, i) => [t, i % 2 ? 'ting' : 'csLock']), [N.fold + 0.3, 'rvGlint'], [N.shade, 'nnHush'], ...N.pull.map(t => [t, 'overdraw']), [N.loose, 'nnLoose'], [N.loose + 0.03, 'ultBoom'], [N.take, 'hnTree'], [N.take + 0.01, 'nckRip'], [N.take + 0.05, 'dvrTear'], [N.take + 0.12, 'gWhoosh'], [N.bare, 'gWind'], [N.chase, 'gWhoosh'], [N.chase + 0.05, 'gRumble'], [N.chase + 0.35, 'windA'], [N.chase + 0.7, 'windB'], [N.chase + 1.05, 'windC'], [N.chase + 1.2, 'gWind'], [N.lane, 'gWhoosh'], [N.lane + 0.3, 'gRumble'], [N.lane + 0.9, 'gWind'], [N.burst + 0.01, 'ultBoom'], [N.burst + 0.05, 'lgnSeaOut'], [N.burst + 0.3, 'hrWaveS'], [N.burst + 0.5, 'saiMoonUp'], [N.wave + 0.5, 'gWhoosh'], [N.back, 'bzSwell'], [N.back + 0.3, 'gWhoosh'], [N.home - 0.1, 'gRumble'], ...[0, 1, 2].map(k => [N.slam - 0.2 + 0.06 * k, 'thud']), [N.slam, 'ultBoom'], [N.slam + 0.03, 'gblCrack'], [N.slam + 0.1, 'bell'], [N.over, 'ultBoom'], [N.over + 0.05, 'sdwQuake'], [N.over + 0.12, 'gRumble'], [N.over + 0.85, 'dvrTear'], [N.over + 0.9, 'bell'], [N.over + 1, 'saiMoonUp'], ...[0, 1, 2, 3, 4].map(i => [N.shut + i * 0.2, ['windA', 'windB', 'windC'][i % 3]]), [N.shut + 0.1, 'lwkCreak'], [N.after + 0.22, 'thud'], [N.after + 0.6, 'hpLull']],
        back(q, T, S) {
          if (T < N.wood) return nhwHigh(q, T, S); if (T < N.climb) return pinBack(q, T, S); if (T < N.chase || T >= N.home && T < N.over) return nhwGlade(q, T, S); if (T < N.lane) return nhwChase(q, T, S); if (T < N.after) return nhwLane(q, T, S); nhwHome(q, T, S);
        },
        floor(q, T, S) { if (T >= N.after) { nhwFlies(q, T, false); } },
        mid: [
          { y: () => 198, draw: nhwGhosts }, { y: () => 304, draw: (q, T, S) => nhwGhosts(q, T, S, true) }, ...['actor', 'partner', 0, 1, 2, 3].map(w => ({ y: (T, S) => { if (typeof w === 'number' ? w >= S.foes.length : !nhwUnit(S, w)) return 1e6; return Math.round((typeof w === 'number' ? S.J.at(w, T) : Duo.at(S, w, T)).y) + 0.02; }, draw: (q, T, S) => { nhwDress(q, T, S, w); if (w === 'partner' && inPin(T)) nhwLantern(q, T, S); } })), ...pinTrunks,
          { y: () => 199, draw(q, T, S) {          // the arrow on the string, and the string; let go, the bow folds up with it
            if (T < N.fold + 0.28 || T >= N.chase) return; const hy = NHB.y; if (T < N.loose + 0.012) { const h = nhwHand(T), made = nhwK(T, N.fold + 0.4, N.fold + 0.62); nhwGreat(q, T, h, 474 + 6 * psEase.outb(made), hy, made); if (T > N.fold + 0.5) { for (const s of [-1, 1]) nhwCord(q, nhwHorn(T, s), [h + 3, hy + s], 1, T); Duo.poly(q, [[h - 2, hy - 6], [h + 5, hy - 7], [h + 7, hy], [h + 5, hy + 7], [h - 2, hy + 6]], NHW_N[2]); Duo.poly(q, [[h - 1, hy - 5], [h + 4, hy - 6], [h + 5, hy], [h + 4, hy + 6], [h - 1, hy + 5]], NHW_N[7]); Duo.rect(q, h - 1, hy - 5, 5, 2, NHW_N[9]); } return; }
            const X = nhwTip(T), u = nhwFold(T), len = 480 - NHB.end - NHW_NK, end = X - len - NHW_NK; if (end < 700) nhwSpear(q, T, X, hy, lerp(4.5, 15, u), u, len, 1, NHW_NK, (end - NHB.end) * 0.85);
          } },
          // the shadows coming home stand up round them: the far half behind each
          { y: () => 290, draw(q, T, S) { if (T < N.home || T >= N.over) return; const d = T - N.slam; if (d < 0) return nhwRunIn(q, T, S); nhwFlood(q, T, S); S.J.each(k => { const o = S.J.at(k, T), s = Math.min(62, S.J.of(k).tall * 0.62); nhwCracks(q, S.J.at(k, N.slam).x, o.y - 3, s, d, k + 7); Duo.debris(q, S.J.at(k, N.slam).x - 34, o.y - 2, d, NHW_WOOD, { n: 9, spread: 230, h: 104, size: 6, seed: 31 + k, dir: -1.2, stay: 0.4 }); }); nhwThrough(q, T, S, true); } },
        ],
        front(q, T, S) {
          const J = S.J; if (T < N.wood) { nhwTake(q, T, S); nhwLantern(q, T, S); } if (inPin(T)) pinFront(q, T, S);
          if (T >= N.climb && T < N.chase) {
            nhwDrift(q, T); N.whip.forEach((t, i) => { if (T >= t && T < t + 0.3) nhwHit(q, nhwHand(T), NHB.y, Math.PI + (i - 2.5) * 0.25, 17 + i * 2, T - t, i + 90, 0.8); }); if (T > N.fold + 0.4 && T < N.fold + 0.8) nhwHit(q, 480, NHB.y, 0, 30, T - N.fold - 0.42, 99, 0.6);
          }
          if (T >= N.take && T < N.chase) { const d = T - N.take; nhwPeel(q, T, S); nhwSplinters(q, T, false); nhwLitter(q, 420, 250, d - 0.03, 40, 260, 80, 27); }
          if (T >= N.slam && T < N.over) { const d = T - N.slam; nhwThrough(q, T, S, false); J.each(k => { const o = J.at(k, T); nhwDust(q, o.x, o.y, d - 0.3 - 0.02 * k, J.of(k).tall, k); }); nhwLitter(q, 440, 292, d, 34, 240, 110, 37); }
          if (T >= N.lane && T < N.home) nhwGale(q, T);
          if (T >= N.after) { nhwFlies(q, T, true); }
        },
        tick(S, T, V) { for (const w of ['actor', 'partner', 0, 1, 2, 3]) { const u = nhwUnit(S, w), v = u && V.of(u), o = v && (typeof w === 'number' ? S.J.at(w, T) : Duo.at(S, w, T)); if (o) v.y = Math.round(o.y); }          // (their rows are put in order before they've moved: told now, or the night is put over them too soon)
          for (const u of S.foes) { const v = V.of(u); if (v) { v.hurtT = null; v.flashT = -9; } }          // (nobody goes red or white in this light: nhwDressOf has what a hit does to them)
          for (let i = V.lights.length - 1; i >= 0; i--) if (V.lights[i].life !== 0.05) V.lights.splice(i, 1); },
      },
    }),
  });
})();
