'use strict';
// THE ARENA, FIRE, ROUND 4: A WHITE BOWL IN THE DESERT AT NOON (docs/plan/87, 2.4). Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arnoon         the bowl by day. The sand stays under about 200 of 255 so white light still shows on it, and every shadow's blue
//     .parts.dark         the same picture to the pixel with the sky gone dark and the sand a deep blue gray (his second half): laid over the day from the edges in
//     .parts.glass        the sand once it's black glass, day and night, from y ANO.gy down (656 wide, from x -8)
//     .parts.glare        what's round the sun by day: bands of light, 300 by 300
//     .parts.fire         the ring of white fire round the sun once he's lying on it (8 pictures of 230 by 230 that follow on from each other)
// Everything here only draws. What moves it: js/foes/ar-blacksun-fx.js
const ANO = { hz: 176, gy: 176, sun: [352, 90], big: [352, 134], R: 45 };          // (sun: where it is by day · big: where he lies round it, R how big it is then)
{
  const dim = (L, k) => arRamp(L.map(h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')));          // (the glow over the picture burns out anything pale and wide: what looks white in the game is about 160 here)
  const SKY = dim(['#2f6f9f', '#4482ac', '#5c97b8', '#79adc2', '#98c0c8', '#b6cfca', '#cfd8c8', '#dfdcc4'], 0.8), NSKY = arRamp(['#04050c', '#060813', '#090d1c', '#0e1428', '#151e38', '#1f2c4c', '#2f4064', '#48597e']);
  const SAND = dim(['#4c6690', '#6680a8', '#8499b8', '#9eabbd', '#b2b6b8', '#c3c2bc', '#d0cdc2', '#dedacc', '#ece8d8'], 0.785), NSAND = arRamp(['#0a0f1e', '#121a2e', '#1b263e', '#26334f', '#334260', '#435372', '#586a88', '#7485a0', '#9caabc']);
  const FAR = dim(['#6f8fb8', '#86a2c2', '#9fb4c8', '#bcc6c8', '#d4d3c6', '#e4dfcc'], 0.72), NFAR = arRamp(['#0c1224', '#121a30', '#1a2440', '#243050', '#303e60', '#3e4d70']);
  const GL = arRamp(['#05060b', '#0a0c14', '#12151f', '#1c212e', '#2c3444', '#4a566a', '#8c9cb0', '#e8f2fa']);
  // the far rim of the bowl: long dunes, one in front of the other. [top x, top y, how it falls to the left, to the right, how far its crest swings as it comes down the front]
  const DUNE = [[[-40, 160, 0.12, 0.2, 30], [118, 148, 0.2, 0.17, -34], [268, 163, 0.1, 0.12, 26], [420, 158, 0.13, 0.15, 30], [560, 146, 0.16, 0.22, -30], [690, 160, 0.14, 0.1, 20]], [[40, 170, 0.13, 0.12, 40], [196, 168, 0.12, 0.16, -46], [356, 174, 0.09, 0.09, 36], [500, 169, 0.13, 0.15, 44], [650, 164, 0.15, 0.1, -40]]];
  const crest = (x, [px, py, a, b], k) => { const d = x - px, r = Math.abs(d), s = d < 0 ? a : b; return py + s * r * (1 - 0.0012 * r) - 5 * Math.exp(-r / 14) + 5 + 1.2 * Math.sin(x / 26 + k * 2.3) + 0.6 * (arN(x / 6, k, 61) - 0.5); };
  function paint(ST) {
    const S = fieldCanvas(), N = fieldCanvas(), Z = fieldCanvas(), M = 8, x0 = -M, x1 = AW + M, both = (x, y, R, Q, v, w = v) => { S.put(x, y, arPick(R, v, x, y)); N.put(x, y, arPick(Q, w, x, y)); };
    const [sx, sy] = ANO.sun, [bx, by] = ANO.big;
    // ---- the sky. By day it's lightest along the edge of the bowl and round the sun; in the dark there's only a rim of light along the ground
    for (let y = -M; y < 190; y++) for (let x = x0; x < x1; x++) {
      const k = clamp((y + 8) / 184, 0, 1), d = Math.hypot((x - sx) * 0.8, y - sy), n = arN2(x / 120, y / 22, 11) - 0.5, v = 0.2 + 5.2 * Math.pow(k, 1.5) + 3.4 * Math.exp(-d / 58) + 0.8 * n; const e = Math.hypot(x - bx, y - by), w = 0.4 + 3.6 * Math.pow(k, 5) * Math.exp(-Math.pow((x - bx) / 210, 2)) + 2.2 * Math.exp(-Math.max(0, e - 74) / 34) + 0.9 * n; both(x, y, SKY, NSKY, v, w);
    }
    for (let i = 0; i < 150; i++) { const H = k => hash2(i, k, 12), x = Math.round(AW * H(1)), y = Math.round(150 * Math.pow(H(2), 1.2)); if (Math.hypot(x - bx, y - by) < 110) continue; N.put(x, y, PK(H(3) > 0.85 ? '#b8c8e4' : H(3) > 0.5 ? '#54648a' : '#2c3858')); }
    // ---- the rim, three rows of it: the light side of each dune nearly white, the side turned away blue
    DUNE.forEach((L, r) => { const Q = L.map((d, k) => [d, k]).sort((p, q) => q[0][1] - p[0][1]); for (let x = x0; x < x1; x++) {          // (the lowest ones are the nearest)
      const T = Q.map(([d, k]) => crest(x, d, k + r * 9)); for (let y = 140; y < 210; y++) {
        let i = 0; while (i < Q.length && T[i] > y) i++; if (i >= Q.length) continue; const [d, m] = Q[i], q = y - T[i], h = y - d[1], cut = d[0] + d[4] * Math.sin(clamp(h / 34, 0, 1.2) * 2.6) * 0.9 + h * 0.5 * Math.sign(d[4]) + 2 * (arN(y / 5, m, 62) - 0.5), lee = x > cut;
        const w = arN2((x + q * (lee ? 2.4 : -1.4)) / 34, q / 6, 13 + r), v = lee ? 0.9 + 1.7 * clamp(q / 26, 0, 1) + 1.1 * (w - 0.5) + (x - cut < 1.5 ? -0.4 : 0) : 4.1 + 1.3 * (w - 0.5) - 0.02 * q + (q < 1.5 || cut - x < 2 ? 1 : 0);
        both(x, y, FAR, NFAR, v + r * 0.2, v * 0.6 + 0.3 + 1.7 * Math.exp(-Math.pow((x - bx) / 130, 2)) * (q < 2 ? 1 : 0.3)); } } });
    // ---- the bowl. Its walls come up toward the rim all round, the floor's flat where you fight. The wind has left ripples that go round it
    for (let y = 184; y < AH + M; y++) for (let x = x0; x < x1; x++) {
      const edge = 188 + 4 * Math.sin(x / 61 + 1) + 2.4 * (arN(x / 26, 5, 14) - 0.5); if (y < edge) continue; const d = Math.max(4, y - ANO.hz), px = 100 / (d + 34), gx = (x - 310) * (0.55 + 0.45 * px), gy = (y - 266) * (y < 266 ? 3.5 : 2.7), rr = Math.hypot(gx, gy), wall = smooth(clamp((rr - 190) / 130, 0, 1));
      const f = (a, b) => arN2(a / 74 + b / 60, b / 13, 15), u = (x - 320) / Math.pow(d, 0.5) * 9, w = 44 * Math.log(d), g = (f(u + 3, w) - f(u - 3, w)) * -1.3 + (f(u, w + 1.5) - f(u, w - 1.5)) * 1.5;          // (long low swells)
      const wob = 26 * arN2(gx / 70, gy / 70, 16) + 9 * arN2(gx / 22, gy / 22, 17), sp = clamp(4 + d * 0.052, 4, 15), ph = (rr + wob) / sp, tri = ph - Math.floor(ph), here = clamp((arN2(gx / 60 + 9, gy / 60, 18) - 0.38) * 4, 0, 1) * (0.35 + 0.65 * wall), rip = (tri < 0.2 ? -1.15 : tri < 0.36 ? -0.35 : tri > 0.84 ? 0.95 : 0) * here;
      const side = clamp(gx / (rr + 30), -1, 1), up = clamp(-gy / (rr + 30), -1, 1), sh = wall * (side < 0 ? -1.7 * side * -1 * 0.9 : 0.5 * side) + wall * up * 0.5, gr = 0.9 * (arN(x / 2.3, y / 1.3, 19) - 0.5) + (hash2(x, y, 20) > 0.988 ? -1.3 : 0);
      const v = 5.5 + 2.4 * g + rip - 0.9 * wall + sh + gr * 0.8 - (y > 336 ? (y - 336) * 0.05 : 0), pool = Math.exp(-Math.pow((x - bx) / 170, 2) - Math.pow((y - 250) / 62, 2)); both(x, y, SAND, NSAND, Math.min(v, 7.7), 1.2 + (v - 5) * 0.85 + 3.0 * pool - 0.4 * wall + (y - edge < 2 ? 0.6 : 0));
    }
    // ---- right in front, the edge of the bowl on our side: sand going down out of the corners
    for (let x = x0; x < x1; x++) { const e = Math.pow(Math.abs(x - 330) / 338, 3), t = AH + 9 - 34 * e - 3 * (arN(x / 32, 1, 21) - 0.5); for (let y = Math.round(t); y < AH + M; y++) { const q = y - t; Z.put(x, y, arPick(SAND, (q < 1.6 ? 5.4 : 2.7 + 0.05 * q) + 1.1 * (arN2((x + q * 3) / 16, q / 4, 22) - 0.5), x, y)); } }
    ST.bg = S.done(); ST.front = Z.done(); return { dark: N.done(), glass: [glass(0), glass(1)], glare: glare(), fire: Array.from({ length: 8 }, (_, i) => fire(i)) };
  }
  // the sand once it's glass: black, smooth, and it runs. What light there is lies on it in long flat streaks
  function glass(night) {
    const W = AW + 16, H = AH + 8 - ANO.gy, c = arPaint(W, H, 8, 0), X = night ? ANO.big[0] : ANO.sun[0], G = new Float32Array(W * H); for (let i = 0; i < 520; i++) {          // (each streak: as long as it's near, bright in the middle, gone at both ends)
      const h = k => hash2(i, k, 41), y = Math.round(H * Math.pow(h(1), 0.8)), d = 0.35 + y / 130, near = i < 170, x = near ? X + (h(2) - 0.5) * (30 + y * 0.9) * (0.4 + h(5)) : -8 + W * h(2), l = (6 + 52 * Math.pow(h(3), 2)) * d * (near ? 0.75 : 1), b = near ? 2.4 + 3.4 * h(4) : 1 + 2.4 * Math.pow(h(4), 3); for (let k = -Math.round(l); k <= l; k++) { const px = Math.round(x + k + 8); if (px >= 0 && px < W) { const j = y * W + px, v = b * Math.pow(1 - Math.abs(k / l), 0.7); if (v > G[j]) G[j] = v; } } }
    for (let j = 0; j < H; j++) for (let i = -8; i < AW + 8; i++) { const y = j + ANO.gy, k = arN2(i / 80 + y / 60, y / 12, 33), cr = Math.abs(arN2(i / 30, y / 11, 34) - 0.5); c.put(i, j, arPick(GL, 0.8 + G[j * W + i + 8] + 1.1 * (k - 0.45) + (cr < 0.006 ? 1.6 : 0) - (night ? 0.3 : 0), i, y)); } return c.done();
  }
  function glare() {          // (see-through, in steps)
    const R = 150, c = arPaint(R * 2, R * 2, R, R), C = [[255, 250, 230], [255, 238, 200], [250, 226, 178], [236, 214, 176]]; for (let y = -R; y < R; y++) for (let x = -R; x < R; x++) { const d = Math.hypot(x, y), k = d < 14 ? 0 : clamp(1 - (d - 14) / 132, 0, 1), a = 0.78 * Math.pow(k, 2.6), q = Math.floor(a * 22 + bayer(x & 3, y & 3)) / 22; if (q <= 0) continue; const p = C[clamp(Math.floor((d - 14) / 34), 0, 3)]; c.put(x, y, ((Math.round(q * 255) << 24) | (p[2] << 16) | (p[1] << 8) | p[0]) >>> 0); } return c.done();
  }
  // white fire off the edge of the sun, past the dragon that's lying on it: one ring, long tongues here and there, all of it leaning the same way. n of 8
  function fire(n) {
    const R = 115, r0 = 66, c = arPaint(R * 2, R * 2, R, R), Q = ['#3a2206', '#7c4c10', '#c4862a', '#f0c462', '#ffe8ac', '#fff8e0'].map(PK), T = n / 8, at = (U, f, s) => lerp(arN2(U * f + 40, 9 - T * 2.4, s), arN2(U * f + 40, 9 - (T - 1) * 2.4, s), T), wrap = (u, f, s) => { const q = ((u % 1) + 1) % 1, z = 0.1; return q > 1 - z ? lerp(at(q, f, s), at(q - 1, f, s), (q - 1 + z) / z) : at(q, f, s); };
    for (let y = -R; y < R; y++) for (let x = -R; x < R; x++) {
      const d = Math.hypot(x, y); if (d < r0 - 20 || d > R - 1) continue; const o = d - r0, u = (Math.atan2(y, x) + o * 0.011) / TAU, L = 11 + 40 * Math.pow(clamp((wrap(u, 21, 35) - 0.38) * 2.1, 0, 1), 1.9) + 15 * Math.pow(wrap(u, 52, 36), 2), k = o < 0 ? Math.max(0.14, 1 + o / 13) : 1 - o / Math.max(3, L); if (k <= 0) continue;          // (inside of it, where he lies, it's dark gold: with him gone it's a ring and no white patch)
      c.put(x, y, Q[clamp(Math.floor(Math.pow(k, 0.8) * (0.8 + 0.4 * wrap(u, 20, 37)) * 5.6 - 0.3 + bayer(x, y) * 0.7), 0, 5)]); } return c.done();
  }
  FIELDS.arnoon = { name: 'The White Bowl', sun: { x: ANO.sun[0], y: ANO.sun[1] }, sunCol: [255, 246, 226], amb: [1, 1, 1], lights: [], paint(ST) { this.parts = paint(ST); } };
}
