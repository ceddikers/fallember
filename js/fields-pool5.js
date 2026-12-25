'use strict';
// OTTO'S PLACE (area 5 act 3, docs/plan/82 section 3.4, 2026-12-25). A flat black pool among wet black rocks at the foot of the lighthouse. The storm goes all the way round it, and not a
// drop of it lands: this is the eye. The one idea: the water is a mirror with nothing wrong with it.
//   FIELDS.pool5    the right way up: a hole in the clouds with the moon behind it, the sea standing up behind the rocks, and all of it over again in the water
//   FIELDS.pool5b   turned over (his second half): the sky is underneath, moon and all, and the storm sea hangs overhead
// PL5.wl: where the far edge of the water is. PL5.eye: the hole in the clouds
const PL5 = { wl: 208, hz: 168, eye: [418, 74], tower: 76 };
const PL5_SKY = ['#04060f', '#070b17', '#0c1322', '#131d30', '#1d2b41', '#2b3d55', '#41566c', '#647b8b', '#94a7a9', '#ccd3c4', '#f2f0dc'];
const PL5_SEA = ['#03050c', '#060b16', '#0a1422', '#102031', '#1a3142', '#2a4757', '#486a78', '#84a4ac', '#c4d8d8', '#eef6f0'];
// the clouds go round the hole like water round a drain
function pl5Sky(x, y) {
  const [ex, ey] = PL5.eye, dx = x - ex, dy = (y - ey) * 1.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), tw = a + 5.2 * Math.exp(-r / 230) + r * 0.0035, cx = Math.cos(tw), cy = Math.sin(tw), R = Math.log(r + 14) * 34;
  const n = 0.5 * flbNoise(cx * 3.4 + 9, cy * 3.4 + R / 15, 8201) + 0.32 * flbNoise(cx * 7 + 4, cy * 7 + R / 6, 8203) + 0.18 * flbNoise(x / 13, y / 5, 8205), edge = Math.exp(-Math.pow((r - 46) / 34, 2)), hole = Math.exp(-Math.pow(r / 34, 4)), far = Math.exp(-r / 190), hz = Math.exp(-Math.pow((y - PL5.hz) / 26, 2)) * Math.exp(-Math.pow((x - ex) / 210, 2));
  return hole > 0.5 ? 9.2 + (n - 0.5) * 1.4 - 2.2 * Math.pow(r / 40, 2) : 0.5 + (n - 0.4) * (5 + 9 * far) + 3.6 * edge * (0.5 + n) + 2.4 * far + 3.2 * hz;
}
const pl5TowerW = y => 44 + 0.1 * (y + 40) + 13 * Math.pow(clamp((y - 110) / 78, 0, 1), 2.2);
// how high the sea stands behind the rocks, one line of it behind another (n: 0 the furthest)
const pl5Wave = (x, n) => { const s = [0.013, 0.019, 0.027][n], side = Math.pow(Math.abs(x - 430) / 430, 1.5); return [164, 176, 190][n] - (10 + 14 * n) * Math.pow(0.5 + 0.5 * Math.sin(x * s + n * 2.1 + 0.7 * Math.sin(x * 0.007 + n)), 2.4) * (0.35 + 1.5 * side) - 26 * side * (1 - n * 0.2) - 6 * flbNoise(x / 14, n, 8207); };
function pl5Far(c, put, T, S, o = {}) {
  const M = c.M, WL = PL5.wl, xs = f => { for (let x = -M; x < AW + M; x++) f(x); }, B = (x, y) => bayer(((x % 8) + 8) % 8, ((y % 8) + 8) % 8) - 0.5;
  for (let y = -M; y < WL; y++) xs(x => put(x, y, T[clamp(Math.round(pl5Sky(x, y) + B(x, y) * 0.9), 0, T.length - 1)]));
  // the sea, standing up
  for (let n = 0; n < 3; n++) xs(x => {
    const top = pl5Wave(x, n), lit = Math.exp(-Math.pow((x - 420) / 170, 2)), up = pl5Wave(x + 3, n) - top, br = flbNoise(x / 11, n * 3 + 1, 8211), torn = flbNoise(x / 2.6, n, 8212), th = Math.max(0, br - 0.42) * (9 + 7 * n) * (0.5 + 0.9 * torn), near = 0.8 * lit + 0.15;
    // the wind's taking the top off it
    for (let j = 1; j < 12 * Math.max(0, br - 0.5) * 2; j++) if (hash2(x + j * 3, j + n * 40, 8213) > 0.62 + j * 0.03) put(x, Math.floor(top) - j, S[clamp(Math.round(3.4 + 3 * near + B(x, j)), 0, 8)]);
    for (let y = Math.floor(top); y < WL; y++) {
      const d = y - top, st = flbNoise(x / 20 + d * 0.05 + n * 9, (d + x * 0.12) / 4.2, 8209 + n), lace = d < 34 && flbNoise(x / 2.4 + d * 0.22, d / 9 + n * 5, 8215 + n) - d * 0.006 > 0.72 - 0.16 * Math.max(0, br - 0.4) ? 1 : 0;
      let l = 0.7 + n * 0.3 + 1.5 * st + (1.4 + 1.6 * lit) * Math.exp(-d / 7) * (up < 0 ? 1.2 : 0.7) + 1.1 * lit * Math.exp(-d / 34) - Math.min(1.6, d * 0.03) + (st > 0.76 ? 0.8 : 0); if (lace) l += 0.9 + 2.2 * near * Math.exp(-d / 18); if (d < th) l = 3.6 + 4.6 * near + 1.4 * (torn - 0.5) - d * 0.22; put(x, y, S[clamp(Math.round(l + B(x, y) * 0.9), 0, 9)]);
    } });
}
function pl5Rocks(put, xs, WL, o = {}) {
  // the ring of rock that keeps it out: taller at the sides, and lower where the light comes in
  const RK = ['#04050b', '#090c15', '#101521', '#1a2131', '#283246', '#40506a', '#7490a8', '#c0d6de'].map(PK);
  for (const [n, y1, hi, sd] of [[0, WL - 1, 30, 8221], [1, WL + 3, 17, 8223]]) xs(x => {
    const side = Math.pow(clamp(Math.abs(x - 410) / 330, 0, 1.2), 1.4), sp = 10 + 5 * n, c = (x + 900) / sp + 0.7 * Math.sin(x * 0.07 + n), i = Math.floor(c), f = c - i, top = k => (2 + hi * side * (0.3 + 1.1 * hash2(k, n, sd)) + 8 * hash2(k, 2, sd)) * [1.4, 0.62, 1, 0.5][((k % 4) + 4) % 4], a = top(i), b = top(i + 1), h = lerp(a, b, f), lit = (x < 418 ? a > b : a < b) ? 1 : 0;
    for (let j = 0; j < h; j++) { const u = j / h, k = f + (1 - u) * 0.9 * (hash2(i, 5, sd) - 0.5), in2 = k > 0.56 ? 1 : 0, l = 0.9 + 1.7 * lit * (0.5 + 0.5 * u) + (in2 !== lit ? -0.5 : 0.5) + 1.5 * (flbNoise(x / 3, j / 2.4, sd) - 0.45) + (j > h - 1.3 ? (0.3 + 1.5 * lit) * (0.4 + 1.4 * Math.exp(-Math.pow((x - 418) / 170, 2))) * (hash2(x >> 1, i, sd + 3) > 0.3 ? 1 : 0) : 0) + (Math.abs(k - 0.56) < 0.04 ? 0.4 : 0) - (1 - u) * 0.8 + 1.1 * Math.exp(-Math.pow((x - 418) / 130, 2)); put(x, Math.round(y1 - j), RK[clamp(Math.round(l), 0, 7)]); } });
}
function pl5Tower(put, M) {
  const W = ['#0a0c16', '#151a28', '#242c3e', '#3a4558', '#586678', '#8494a0', '#b8c4c4', '#e4e8dc'].map(PK), TX = PL5.tower;
  for (let y = -M; y < PL5.wl - 6; y++) { const w = pl5TowerW(y); for (let x = Math.floor(TX - w); x <= TX + w; x++) { const u = (x - TX) / w, lon = Math.asin(clamp(u, -1, 1)), row = Math.floor((y + 60) / 13), jy = (y + 60) % 13, col = lon / 0.36 + (row & 1) * 0.5, jx = col - Math.floor(col), id = hash2(Math.floor(col), row, 8231), st = flbNoise(x / 6, y / 50, 8233), l = 1.1 + 4.6 * Math.pow(clamp(u * 0.72 + 0.34, 0, 1), 1.5) + (jy < 1 || jx < 0.05 / Math.max(0.3, Math.cos(lon)) ? -1.2 : jy < 2 ? 0.5 : 0) + (id - 0.5) * 0.9 - (st > 0.6 ? (st - 0.6) * 5 : 0) - (y > 176 ? (y - 176) * 0.06 : 0); put(x, y, W[clamp(Math.round(l + (bayer(((x % 8) + 8) % 8, ((y % 8) + 8) % 8) - 0.5) * 0.7), 0, 7)]); } }
  // one window, with nobody's light in it
  for (let j = -13; j <= 13; j++) for (let i = -7; i <= 7; i++) { const top = -7 - Math.sqrt(Math.max(0, 30 - i * i)) * 0.8; if (j < top - 1) continue; const inn = Math.abs(i) < 5 && j > top + 1 && j < 11; put(TX + 20 + i, 70 + j, inn ? (i === 0 || j === 0 ? W[2] : W[0]) : W[j > 10 ? 6 : 4]); }
}
// what's in the water: the far picture over again, darker the nearer it is to you, with long quiet lines across it
function pl5Glass(c, o = {}) {
  const M = c.M, W = c.W, P = c.P, WL = PL5.wl, C = o.deep || [5, 8, 18];
  for (let y = WL; y < AH + M; y++) { const d = (y - WL) / (AH - WL), sy = 2 * WL - 1 - y; for (let x = -M; x < AW + M; x++) { const ln = flbNoise(x / (30 + 90 * d), y / 1.3, 8241), sx = clamp(x + Math.round((ln - 0.5) * (1 + 5 * d)), -M, AW + M - 1), v = P[(Math.max(-M, sy) + M) * W + sx + M], k = (o.k0 ?? 0.84) - (o.k1 ?? 0.46) * Math.pow(d, 0.8) + (ln > 0.8 ? 0.16 : ln < 0.16 ? -0.14 : 0), R0 = v & 255, G0 = (v >> 8) & 255, B0 = (v >> 16) & 255, lum = (R0 + 2 * G0 + B0) / 4, by = Math.exp(-Math.pow((x - 418) / (60 + 90 * d), 2)), sq = lum > 70 ? lerp((70 + (lum - 70) * 0.34) / lum, 1, by) : 1, r = R0 * sq, g = G0 * sq, b = B0 * sq; P[(y + M) * W + x + M] = packRGB(clamp(Math.round(C[0] + (r - C[0]) * k), 0, 255), clamp(Math.round(C[1] + (g - C[1]) * k), 0, 255), clamp(Math.round(C[2] + (b - C[2]) * k * 1.04), 0, 255)); } }
  for (let x = -M; x < AW + M; x++) if (hash2(x >> 2, 1, 8243) < 0.72) c.put(x, WL, PK(Math.abs(x - 418) < 150 ? '#8ca4ac' : '#34485a'));
}
function pl5Paint(S) {
  const F = FIELDS.pool5, c = fieldCanvas(), { put } = c, M = c.M, xs = f => { for (let x = -M; x < AW + M; x++) f(x); }; flMats(); FL.begin(c, F.lit);
  pl5Far(c, put, PL5_SKY.map(PK), PL5_SEA.map(PK)); pl5Tower(put, M); pl5Rocks(put, xs, PL5.wl); pl5Glass(c);
  // the light comes in over the rocks and lies along the water, right under where he stands
  for (let y = PL5.wl; y < 356; y++) for (let x = 250; x < 590; x++) { const d = (y - PL5.wl) / 150, w = Math.exp(-Math.pow((x - 424 + 20 * d) / (34 + 70 * d), 2)) * (1 - 0.7 * d), n = flbNoise(x / (12 + 40 * d), y / 1.1, 8245); if (n > 0.5) fieldShade(c, x, y, clamp(0.55 * w * (n - 0.3) * 1.6, 0, 0.5), [196, 212, 208]); }
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = [{ x: PL5.eye[0], y: PL5.eye[1], r: 170, col: [206, 220, 214], a: 0.26 }, { x: 430, y: 262, r: 230, ry: 0.4, col: [170, 196, 214], a: 0.3 }, { x: 230, y: 268, r: 220, ry: 0.4, col: [150, 180, 214], a: 0.24 }];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
const PL5B_SKY = ['#070c22', '#0c1634', '#142449', '#1f375f', '#2f5077', '#466f90', '#6793a6', '#92b8b8', '#bfd8c8', '#e6ecd0', '#fffbe0'];
function pl5bPaint(S) {
  const F = FIELDS.pool5b, c = fieldCanvas(), { put, W, P } = c, M = c.M, WL = PL5.wl, xs = f => { for (let x = -M; x < AW + M; x++) f(x); }; flMats(); FL.begin(c, F.lit);
  // the sky first, the way he usually has it, then all of it the other way up under the floor
  pl5Far(c, put, PL5B_SKY.map(PK), PL5_SEA.map(PK), {}); pl5Tower(put, M);
  const up = P.slice(); for (let y = WL; y < AH + M; y++) { const sy = Math.max(-M, 2 * WL - 1 - y); for (let x = -M; x < AW + M; x++) { const v = up[(sy + M) * W + x + M], sky = y > WL + 46 || true; P[(y + M) * W + x + M] = v; void sky; } }
  // from the edge to a little way out it's paler: that's the edge of the world, seen from outside
  for (let y = WL; y < AH + M; y++) xs(x => { const d = (y - WL) / 40, k = 0.4 * Math.exp(-d * d * 5) * Math.exp(-Math.pow((x - 418) / 170, 2)); if (k > 0.03) fieldShade(c, x, y, k, [210, 224, 206]); const g = flbNoise(x / (40 + (y - WL)), y / 1.2, 8247); if (g > 0.77) fieldShade(c, x, y, 0.3 * (g - 0.5), [230, 244, 236]); const e = clamp((Math.hypot((x - 330) / 400, (y - 268) / 130) - 0.75) * 0.9, 0, 0.5); if (e > 0.03) fieldShade(c, x, y, e, [6, 10, 26]); });
  // stars, a long way down
  for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 8251) * 660 - 10, y = WL + 40 + 130 * hash2(i, 2, 8251), v = P[(Math.round(y) + M) * W + Math.round(x) + M]; if (((v >> 8) & 255) > 74) continue; put(Math.round(x), Math.round(y), PK(hash2(i, 3, 8251) > 0.7 ? '#ffffff' : '#8cb0cc')); }
  // THE SEA, OVERHEAD. It hangs down in waves, white along the bottom of each, and it's lit from underneath
  const S2 = ['#020408', '#050b12', '#08151e', '#0d222c', '#15343d', '#235055', '#3c7674', '#74aea2', '#bce0cc', '#f0fff0'].map(PK), B = (x, y) => bayer(((x % 8) + 8) % 8, ((y % 8) + 8) % 8) - 0.5;
  for (let y = -M; y < WL; y++) xs(x => put(x, y, PL5B_SKY.map(PK)[clamp(Math.round(2 + 5.4 * Math.exp(-Math.pow((y - WL) / 22, 2)) * Math.exp(-Math.pow((x - 418) / 210, 2)) + 1.2 * Math.exp(-Math.pow((y - WL) / 40, 2)) + 2.6 * (flbNoise(x / 60, y / 7, 8253) - 0.5) + B(x, y)), 0, 10)]));
  for (let n = 0; n < 4; n++) xs(x => { const s = [0.021, 0.015, 0.011, 0.007][n], amp = [11, 20, 32, 46][n], q = 0.5 + 0.5 * Math.sin(x * s * (n === 3 ? 1.4 : 1) + [1.1, 3.9, 0.4, 5.6][n] + 0.8 * Math.sin(x * s * 0.6)), bot = [172, 156, 132, 92][n] + amp * (Math.pow(q, 2.6) - 0.4) + 5 * flbNoise(x / 11, n, 8255), nx = [172, 156, 132, 92][n] + amp * (Math.pow(0.5 + 0.5 * Math.sin((x + 3) * s * (n === 3 ? 1.4 : 1) + [1.1, 3.9, 0.4, 5.6][n] + 0.8 * Math.sin((x + 3) * s * 0.6)), 2.6) - 0.4), sl = nx - bot; for (let y = -M; y < bot; y++) { const d = bot - y, u = flbNoise(x / (18 + 8 * n) + d * 0.04, (d - x * 0.1 * Math.sign(sl || 1)) / (3.6 + n), 8257 + n), fb = flbNoise(x / 13, n * 3, 8259), foam = d < Math.max(0, fb - 0.4) * (12 + 8 * n) * (0.4 + q) * (0.4 + flbNoise(x / 2.4, n, 8260)), lit = Math.exp(-Math.pow((x - 418) / (180 + 30 * n), 2)), lace = d < 44 && flbNoise(x / 2.6 - d * 0.2, d / 10, 8262 + n) - d * 0.005 > 0.74 ? 1 : 0; put(x, y, S2[clamp(Math.round((foam ? 4.4 + 4 * lit - d * 0.12 : 0.9 + 2.1 * u + (1.6 + 2.4 * lit) * Math.exp(-d / (9 + 5 * n)) - d * 0.012 + (u > 0.77 ? 0.9 : 0) - n * 0.2 + lace * (1 + 1.8 * lit)) + B(x, y) * 0.8), 0, 9)]); } });
  xs(x => { for (const y of [WL - 1, WL]) if (hash2(x >> 2, y, 8261) < 0.8) put(x, y, PK(Math.abs(x - 418) < 90 ? '#f4fae4' : Math.abs(x - 418) < 190 ? '#7ca4ac' : '#34525e')); });
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = [{ x: PL5.eye[0], y: 2 * WL - PL5.eye[1], r: 210, col: [226, 238, 210], a: 0.3 }, { x: 330, y: 262, r: 300, ry: 0.42, col: [180, 214, 220], a: 0.34 }];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
{
  const lit = { key: { dir: [0.5, 0.7, 0.55], col: [190, 212, 226], k: 0.5 }, sky: [104, 128, 172], ground: [50, 60, 84], amb: 0.7, tint: 0.5, haze: [40, 54, 76], shadowCol: [4, 6, 16], shadowA: 0.2, points: [] };
  FIELDS.pool5 = { name: 'The Still Pool', sun: { x: 418, y: 74 }, sunCol: [170, 190, 206], amb: [0.66, 0.74, 0.88], lanterns: [], paint: pl5Paint, lit };
  FIELDS.pool5b = { name: 'The Still Pool', sun: { x: 418, y: 340 }, sunCol: [196, 214, 206], amb: [0.74, 0.84, 0.92], lanterns: [], paint: pl5bPaint, lit };
}
if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.pool5 = null; FIELD_DETAIL.pool5b = null; }
// lightning, far off, and never over the pool: every nine seconds, up at once and down slowly, and a second one after it
const pl5Bolt = (t, off = 0) => { const T = (((t + off) % 9) + 9) % 9 - 6; return T < 0 || T > 1.4 ? 0 : T < 0.06 ? T / 0.06 : T < 0.42 ? Math.max(0.1, 1 - (T - 0.06) / 0.26) : T < 0.5 ? 0.1 + (T - 0.42) / 0.08 * 0.55 : 0.65 * (1 - (T - 0.5) / 0.9); };
// one bolt: x at the top, down to y1, the same shape for as long as it lasts
function pl5Fork(q, x, y0, y1, seed, a) { let X = x; q.globalAlpha = a; for (let y = y0; y < y1; y++) { X += (hash2(Math.floor(y / 5), 1, seed) - 0.5) * 2.6; q.fillStyle = '#dcecff'; q.fillRect(Math.round(X), y, y < y0 + (y1 - y0) * 0.6 ? 2 : 1, 1); if (Math.floor(y / 17) % 2 && y % 17 < 12) { q.fillStyle = '#8cacd8'; q.fillRect(Math.round(X + (y % 17) * (hash2(Math.floor(y / 17), 2, seed) - 0.5) * 3), y, 1, 1); } } q.globalAlpha = 1; }
if (typeof FIELD_ANIM !== 'undefined') {
  FIELD_ANIM.pool5 = {
    back(q, t) {
      const WL = PL5.wl, n = Math.floor((t + 3) / 9), b = pl5Bolt(t + 3), bx = 170 + 400 * hash2(n, 1, 8263), X = Math.abs(bx - 418) < 70 ? bx + 120 : bx; if (b > 0.25) { pl5Fork(q, X, -10, 158, n + 5, Math.min(1, b)); q.save(); q.translate(0, 2 * WL); q.scale(1, -1); pl5Fork(q, X, 56, 158, n + 5, 0.35 * b); q.restore(); }
      // the sea behind the rocks throws itself up now and then, and it all goes back the way it came
      for (let i = 0; i < 5; i++) { const per = 4.2 + 1.7 * hash2(i, 1, 8265), z = ((t + i * 1.9) % per) / 1.5; if (z > 1) continue; const k = Math.floor((t + i * 1.9) / per), x0 = [150, 236, 336, 546, 616][i] + 26 * (hash2(k, i, 8267) - 0.5), up = Math.sin(Math.PI * Math.pow(z, 0.6)); for (let j = 0; j < 46; j++) { const a = hash2(j, k, 8269 + i), h = (16 + 62 * hash2(j, k + 9, 8269 + i)) * up * (1 - Math.abs(a - 0.5)), x = x0 + (a - 0.5) * (46 + 26 * z), y = 196 - h; q.globalAlpha = 0.85 * (1 - z); q.fillStyle = j % 3 ? '#8cacb4' : '#dcecec'; q.fillRect(Math.round(x), Math.round(y), j % 4 ? 1 : 2, 2); } } q.globalAlpha = 1;
      // rain, out there only: it stops at the rocks
      for (let i = 0; i < 90; i++) { const v = 330 + 160 * hash2(i, 1, 8271), x = ((hash2(i, 2, 8271) * 760 - t * v * 0.5) % 760 + 760) % 760 - 60, y = ((hash2(i, 3, 8271) * 250 + t * v) % 250) - 40; if (y > 196 || Math.hypot(x - 418, (y - 74) * 1.5) < 96) continue; q.globalAlpha = 0.26; q.fillStyle = '#9cb8cc'; for (let j = 0; j < 5; j++) q.fillRect(Math.round(x + j * 0.6), Math.round(y - j * 2), 1, 2); } q.globalAlpha = 1;
      // and the water: lines of light that hardly move
      for (let i = 0; i < 26; i++) { const y = WL + 4 + 140 * Math.pow(hash2(i, 1, 8273), 1.3), d = (y - WL) / 150, w = 6 + 34 * d * hash2(i, 2, 8273), x = 418 + (hash2(i, 3, 8273) - 0.5) * (120 + 520 * d) + 6 * Math.sin(t * 0.3 + i), a = 0.5 + 0.5 * Math.sin(t * (0.5 + hash2(i, 4, 8273)) + i * 2); q.globalAlpha = 0.34 * a * (1 - 0.5 * d); q.fillStyle = '#b8d0d4'; q.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w), 1); } q.globalAlpha = 1;
    },
    glow(g, t) { const b = pl5Bolt(t + 3), n = Math.floor((t + 3) / 9), bx = 170 + 400 * hash2(n, 1, 8263), X = Math.abs(bx - 418) < 70 ? bx + 120 : bx; faBlob(g, PL5.eye[0], PL5.eye[1], 60, [220, 230, 214], 0.2 + 0.03 * Math.sin(t * 0.7)); if (b > 0.01) { faBlob(g, X, 70, 260, [130, 160, 220], 0.36 * b); faBlob(g, X, 2 * PL5.wl - 90, 200, [110, 140, 200], 0.16 * b); } },
  };
  FIELD_ANIM.pool5b = {
    back(q, t) {
      const WL = PL5.wl, n = Math.floor((t + 1) / 9), b = pl5Bolt(t + 1);
      // spray coming off the bottom of the waves, falling up
      for (let i = 0; i < 70; i++) { const per = 1.6 + 1.4 * hash2(i, 1, 8281), z = ((t + 7 * hash2(i, 2, 8281)) % per) / per, x = hash2(i, 3, 8281 + Math.floor((t + 7 * hash2(i, 2, 8281)) / per)) * 660 - 10, y0 = 176 - 60 * hash2(i, 4, 8281), y = y0 - 46 * z * z; q.globalAlpha = 0.6 * Math.sin(Math.PI * z); q.fillStyle = i % 3 ? '#8cc0b4' : '#e4fff0'; q.fillRect(Math.round(x + 5 * Math.sin(z * 3 + i)), Math.round(y), 1, i % 4 ? 1 : 2); } q.globalAlpha = 1;
      // lightning in the sea
      if (b > 0.1) for (let i = 0; i < 3; i++) { const X = 90 + 460 * hash2(n, i, 8283); pl5Fork(q, X, -10 + i * 14, 88 + 40 * hash2(n, i + 4, 8283), n * 3 + i, 0.8 * b); }
      // cloud going by, under your feet
      for (let i = 0; i < 16; i++) { const y = WL + 26 + 118 * hash2(i, 1, 8285), d = (y - WL) / 150, w = 26 + 70 * d * hash2(i, 2, 8285), x = ((hash2(i, 3, 8285) * 780 + t * (4 + 14 * d)) % 780) - 70; q.globalAlpha = 0.2; q.fillStyle = '#c8dcd4'; for (let j = 0; j < 3; j++) q.fillRect(Math.round(x - w * (0.5 - 0.12 * j)), Math.round(y + j), Math.round(w * (1 - 0.24 * j)), 1); } q.globalAlpha = 1;
    },
    glow(g, t) { const b = pl5Bolt(t + 1), n = Math.floor((t + 1) / 9); const A = typeof View !== 'undefined' && View.F && View.F.act, sh = A && A.id === 'ottBoth' && A.sf && A.sf.k0 != null ? clamp(Math.max(1 - (t - A.t0 - A.sf.k0) / 1.2, (t - A.t0 - (A.sf.open || 99)) / 0.6), 0, 1) : 1;          // (his last move shuts the sea over it)
      if (sh > 0.01) faBlob(g, PL5.eye[0], 2 * PL5.wl - PL5.eye[1], 70, [240, 246, 214], sh * (0.22 + 0.03 * Math.sin(t * 0.6))); if (b * sh > 0.01) faBlob(g, 90 + 460 * hash2(n, 0, 8283), 40, 280, [120, 190, 190], 0.4 * b); },
  };
}
