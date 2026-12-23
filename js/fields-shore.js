'use strict';
// THE DRY SEA (2026-12-24, area 4 act 1; docs/plan/75-area-4-enemies.md). A sea with the plug pulled out. The wound is a crack in the floor that comes
// down the middle of the picture out of the distance, and it is the only light there is: everything is lit from underneath and from the middle.
// (js/fields-seafloor.js is the Climber's own corner of it.)
//   FIELDS.shore      the open floor: a great hull on its side at the left, another worn down to its ribs at the right with the light coming through
//                     them, lantern posts going away in a line, and on the horizon a hill that is very even
//   FIELDS.shoreboss  the same floor a mile on, toward the town: the ships stand in a row like houses and the fog is coming (the Pilot's)
const DSH_HOR = 176, DSH_VX = 316;
// the crack: where it is at y, and how wide. It winds, wider toward us
const dshK = y => clamp((y - DSH_HOR) / (AH + 16 - DSH_HOR), 0, 1.06);
const dshX = y => { const k = dshK(y); return DSH_VX + 30 * k + 26 * Math.sin(k * 5.2 + 0.4) * Math.pow(k, 0.7) + (hash2(Math.floor(y / 3), 2, 4101) - 0.5) * 9 * k + (flbNoise(y / 12, 3, 4101) - 0.5) * 26 * k; };
const dshW = y => { const k = dshK(y); return k <= 0 ? 0 : 0.5 + 7.5 * Math.pow(k, 1.15) * (0.55 + 0.9 * flbNoise(y / 11, 7, 4103)); };
const dshLit = { key: { dir: [0, -0.5, 0.7], col: [255, 228, 164], k: 0.34 }, sky: [96, 136, 132], ground: [246, 204, 128], amb: 0.76, tint: 0.62, haze: [132, 168, 142], shadowCol: [10, 14, 34], shadowA: 0.55, shadowFrom: [322, 200] };
const dshPts = [{ x: 320, y: 196, fy: 206, r: 150, col: [255, 222, 146], k: 0.9, z: 20, pool: false, stage: false }, { x: 336, y: 236, fy: 238, r: 190, col: [255, 224, 150], k: 1.1, z: 20, pool: false }, { x: 352, y: 292, fy: 292, r: 210, col: [255, 220, 146], k: 1.05, z: 24, pool: false }, { x: 330, y: 344, fy: 344, r: 190, col: [255, 214, 136], k: 0.9, z: 24, pool: false }];
const DSH_SKY = ['#13272f', '#19323a', '#214046', '#2c5053', '#3a6360', '#4d796d', '#66907a', '#85a986', '#a9c090', '#d0d49a', '#f2e4a8'];

function dshPaint(S, o) {
  const F = o.F, c = fieldCanvas(), { put } = c; flMats(); FL.begin(c, F.lit);
  const N = (n, b, q = {}) => matGet('dsh' + n, b, { light: '#ffe8b4', shadow: '#0a1230', ...q });
  const HULL = N('Hull', '#54403a'), HULL2 = N('Hull2', '#665044'), HULL3 = N('Hull3', '#40323a'), PAINT = N('Paint', '#8c3a34'), PAINT2 = N('Paint2', '#34586c'), CREAM = N('Cream', '#b8ac90'), IRON = N('Iron', '#443a40'), RUST = N('Rust', '#8c4c2c'), WEED = N('Weed', '#2c5846', { light: '#c8f0a0' }), SAND = N('Sand', '#544c4a', { light: '#ffeabc', glow: 0.4, shadow: '#121a34' }), SAND2 = N('Sand2', '#6a6058', { light: '#fff2c8', glow: 0.4, shadow: '#161e38' }), HILL = N('Hill', '#3c5a58'), STONE = N('Stone', '#4a5258'), SAIL = N('Sail', '#8c8474'), KELP = N('Kelp', '#1e4840', { light: '#a8e090' });
  const P = DSH_SKY.map(PK), H = DSH_HOR;

  // ---- the sky: dark overhead, bright where the floor is, with long flat cloud whose bellies are lit
  for (let y = -c.M; y < H + 6; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const k = clamp(y / H, 0, 1), sl = (x - DSH_VX) / 420, n = (X, Y) => 0.6 * flbNoise(X / 104 + Y / 34, Y / 8.5, o.seed) + 0.4 * flbNoise(X / 41, Y / 4.6, o.seed + 1), cl = n(x, y), under = n(x, y + 3), th = clamp((cl - 0.5) * 6, 0, 1), belly = th > 0.05 && under < cl - 0.018;
    const beam = Math.max(0, Math.cos((x - DSH_VX) * 0.09 + Math.sin(y * 0.03))) * Math.exp(-Math.pow((x - DSH_VX) / (70 + (H - y) * 0.5), 2)) * clamp((y - 20) / 120, 0, 1);
    const v = 0.3 + 6.9 * Math.pow(k, 1.4) * (1 - 0.35 * sl * sl) + 2.6 * Math.exp(-Math.pow((x - DSH_VX) / 120, 2)) * Math.pow(k, 2.4) + beam * 0.7 - th * 1.3 + (belly ? 2.3 * k + 0.5 : 0) + (bayer(x, y) - 0.5) * 0.9;
    put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]);
  }
  // the hill on the horizon. It has shoulders
  for (let x = o.hill[0] - 110; x < o.hill[0] + 118; x++) { const u = (x - o.hill[0]) / 112, h = o.hill[1] * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), 0.62) + 5 * Math.exp(-Math.pow((u + 0.34) / 0.12, 2)) + 3 * Math.exp(-Math.pow((u - 0.42) / 0.14, 2)); for (let y = H - h; y < H + 3; y++) { const q = (y - H + h) / Math.max(1, h), rib = Math.sin(q * 11 + u * 3) * (1 - Math.abs(u)); FL.px(x, y, HILL, [u * 0.7, 0.4 - q * 0.6, 0.7], { depth: 0.86 - 0.1 * q, bias: -0.7 + rib * 0.35 + q * 0.8 + (flbNoise(x / 9, y / 4, 4107) - 0.5) * 0.5 }); } }

  // ---- ships a long way off, on their sides, and their masts
  const far = (x0, w, h, y0, d, lean, m) => { const X = x0 + w * 0.45, L = lean * 3; for (let j = 0; j < h * 2.4; j++) { FL.px(X + j * L, y0 - h * 0.6 - j, HULL3, [0.3, 0, 0.8], { depth: d, bias: -0.2 }); if (m && (j === Math.round(h * 1.1) || j === Math.round(h * 1.8))) for (let i = -h * 0.6; i <= h * 0.6; i++) { FL.px(X + j * L + i, y0 - h * 0.6 - j + i * L, HULL3, [0, 0.6, 0.6], { depth: d, bias: -0.2 }); if (i > -h * 0.4 && i < h * 0.3) for (let q = 1; q < 3 + 3 * flbNoise(i / 4, j, 4109); q++) FL.px(X + j * L + i, y0 - h * 0.6 - j + i * L + q, SAIL, [0, 0, 1], { depth: d, bias: -1 }); } }
    for (let i = 0; i < w; i++) { const u = i / w, top = y0 - h * (0.5 + 0.5 * Math.pow(Math.abs(u - 0.42) * 1.9, 2)) - i * lean, bot = y0 + 2 - h * 0.4 * Math.pow(Math.abs(u - 0.5) * 2, 7); for (let y = top; y < bot; y++) { const v = (y - top) / (bot - top), jn = Math.floor(v * 7) !== Math.floor((y - 1 - top) / (bot - top) * 7), near = x0 + i < DSH_VX ? 1 : -1; FL.px(x0 + i, y, v < 0.16 ? PAINT2 : HULL, [near * 0.35, 0.3 - v, 0.8], { depth: d, bias: (jn ? -0.7 : 0) + v * 1.2 + (hash2(i >> 2, Math.floor(v * 7), 4111) - 0.5) * 0.4 }); } } };
  for (const f of o.far) far(...f);
  // the lantern posts, away to nothing
  for (let i = o.posts - 1; i >= 0; i--) { const k = 1 / (1 + i * 0.62), x = lerp(DSH_VX - 10, o.postX, k), y = lerp(H + 1, H + 34, k * k), h = 4 + 42 * k * k, d = clamp(0.92 - k, 0, 0.85); for (let j = 0; j < h; j++) for (let w = 0; w < (k > 0.6 ? 2 : 1); w++) FL.px(x + w + Math.sin(j * 0.1 + i) * 0.4, y - j, IRON, [w ? 0.5 : -0.5, 0, 0.8], { depth: d, bias: 0.1 }); const r = Math.max(1, Math.round(3 * k)); for (let i2 = -r - 1; i2 <= r + 1; i2++) FL.px(x + i2, y - h, IRON, [0, 0.8, 0.5], { depth: d, bias: 0.4 }); for (let j = 1; j <= r * 1.6; j++) for (let i2 = -r + 1; i2 <= r - 1 + (k > 0.6 ? 1 : 0); i2++) put(x + i2, y - h + j, PK(j < r ? '#fff2c0' : '#f0b860')); }

  // ---- the floor. Ripples that open toward us, each one holding a strip of the light, brighter toward the crack
  const y0 = H + 1, y1 = AH + c.M, rip = (x, y) => { const k = (y - y0) / (y1 - y0), s = 0.35 + 2.4 * k, u = (x - DSH_VX) / s, v = Math.log(1 + k * 10) * 18; return Math.sin(v * 2.2 + Math.sin(u * 0.05 + v * 0.17) * 2.4 + flbNoise(u / 40, v / 3, 4113) * 5.6 + u * 0.012); };
  for (let y = y0; y < y1; y++) { const X = dshX(y), W = dshW(y), k = (y - y0) / (y1 - y0); for (let x = -c.M; x < AW + c.M; x++) {
    const r = rip(x, y), dn = rip(x, y + 1 + 2 * k) - r, d = Math.abs(x - X) - W, near = Math.exp(-Math.max(0, d) / (26 + 130 * k)), wet = flbNoise(x / 70, y / 15, 4115), toward = clamp((X - x) / 60, -1, 1);
    FL.px(x, y, wet > 0.52 ? SAND2 : SAND, [toward * 0.35, 1, 0.35 + dn * 0.5], { flat: true, noMark: true, depth: clamp(0.86 - k * 4.2, 0, 0.84), bias: -1.5 + r * 0.5 + (r > 0.6 ? 0.5 + 1.7 * near : 0) - (r < -0.76 ? 0.75 : 0) + near * 0.9 + (wet - 0.5) * 1.2 + (flbNoise(x / 7, y / 3, 4117) - 0.5) * 0.7 + (hash2(x, y, 4119) > 0.988 ? 1.1 : 0) - clamp((y - 326) / 60, 0, 0.6), ao: 0 });
  } }
  // what the tide left: pools with the sky in them, and a bright lip on the side the crack is
  for (const [px, py, rx, ry] of o.pools) for (let y = Math.floor(py - ry - 1); y <= py + ry + 1; y++) for (let x = Math.floor(px - rx - 2); x <= px + rx + 2; x++) {
    const a = Math.atan2((y - py) / ry, (x - px) / rx), e = 1 + 0.13 * Math.sin(a * 3 + px) + 0.07 * Math.sin(a * 7 + py), r = Math.hypot((x - px) / rx, (y - py) / ry) / e; if (r > 1.12) continue; if (r > 1) { fieldShade(c, x, y, 0.4, [8, 12, 26]); continue; }
    const v = (y - py + ry) / (2 * ry), side = px < dshX(py) ? x > px : x < px, s = clamp(0.88 - v * 0.9 + 0.1 * Math.sin(x * 0.16 + y * 2.1), 0, 1), i = clamp(Math.round(8.4 * s - 0.4 + (bayer(x, y) - 0.5) * 1.1), 0, 9); put(x, y, r > 0.88 && side ? PK(hash2(x >> 1, y, 4121) > 0.22 ? '#f2d490' : '#8fae84') : P[i]); if (r < 0.86 && hash2(x >> 2, y, 4123) > 0.95) put(x, y, P[Math.min(10, i + 2)]);
  }
  // ---- the crack itself: broken lips, a white middle you can't see into, thin ones running off it
  for (let y = y0; y < y1; y++) { const X = dshX(y), W = dshW(y), k = dshK(y); for (let i = -Math.ceil(W) - 8; i <= Math.ceil(W) + 8; i++) { const d = Math.abs(i) - W, x = Math.round(X + i); if (d <= -1 - 2.4 * k) put(x, y, PK('#ecd8a0')); else if (d <= -0.4) put(x, y, PK('#ffe6a4')); else if (d <= 0.4) put(x, y, PK('#eebc64')); else if (d <= 1.4 + 1.2 * k) FL.px(x, y, SAND, [i > 0 ? -0.7 : 0.7, 0.5, 0.5], { flat: false, noMark: true, bias: 1.6 }); else if (d < 3 + 4 * k) fieldShade(c, x, y, 0.3 * (1 - (d - 1.4) / 6), [255, 210, 126]); } }
  for (let i = 0; i < 26; i++) { let y = y0 + 6 + Math.pow(i / 26, 1.5) * (y1 - y0 - 10), x = dshX(y), s = i % 2 ? 1 : -1, k = dshK(y), n = (10 + 60 * hash2(i, 3, 4125)) * (0.3 + k), dy = (hash2(i, 4, 4125) - 0.4) * 0.7; x += s * dshW(y); for (let j = 0; j < n; j++) { x += s * (0.8 + 0.4 * hash2(i, j, 4127)); y += dy * 0.5 + (hash2(i, j, 4129) - 0.5) * 0.9; if (y < y0 + 2) break; const u = j / n; put(x, y, PK(u < 0.35 ? '#fff0b8' : u < 0.7 ? '#e6b05c' : '#96703c')); if (u < 0.3 && k > 0.3) put(x, y + 1, PK('#f4cc7c')); fieldShade(c, Math.round(x), Math.round(y) + 1, 0.2 * (1 - u), [255, 206, 120]); } }

  o.near({ c, put, N, P, HULL, HULL2, HULL3, PAINT, PAINT2, CREAM, IRON, RUST, WEED, KELP, SAND, SAND2, STONE, SAIL });
  // shells, stones, bones of the sea
  for (let i = 0; i < 54; i++) { const x = hash2(i, 1, 4131) * AW, y = 206 + Math.pow(hash2(i, 2, 4131), 0.8) * 146; if (Math.abs(x - dshX(y)) < 18 + dshW(y)) continue; if (i % 4 === 0) flRock(x, y, 1.6 + hash2(i, 3, 4131) * 4, 1.4 + hash2(i, 4, 4131) * 2, STONE, { seed: i, moss: WEED }); else if (i % 4 === 1) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, -1], [2, 1], [-2, 1], [0, -2]]) FL.px(x + a, y + b, i % 8 === 1 ? N('Star', '#c0604c') : CREAM, [0, 0.8, 0.5], { bias: 0.3 }); else { FL.px(x, y, CREAM, [0, 0.9, 0.5], { bias: 0.9 }); if (i % 3 === 0) FL.px(x + 1, y, CREAM, [0, 0.9, 0.5], { bias: 0.2 }); } }
  flRim([DSH_VX + 4, 214], [255, 226, 154], 0.34, { y0: 60, y1: 262, w: 1 });
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = [{ x: 326, y: 208, r: 150, ry: 0.5, col: [255, 224, 152], a: 0.3 }, { x: 342, y: 262, r: 190, ry: 0.5, col: [255, 222, 148], a: 0.32 }, { x: 350, y: 326, r: 200, ry: 0.5, col: [255, 214, 136], a: 0.28 }, { x: 320, y: 150, r: 190, col: [255, 226, 166], a: 0.1 }];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
// a hull standing on its keel's edge, bow toward the middle. at: [x of the bow, top there, how long, how high], s: which way it runs off (-1 left, 1 right)
function dshHull(K, x0, top0, len, hi, s, o = {}) {
  const { c, HULL, HULL2, HULL3, PAINT, PAINT2, CREAM, RUST, WEED, IRON } = K, rail = i => top0 + hi * 0.14 * Math.pow(clamp(i / len, 0, 1), 0.7) - 10 * Math.pow(1 - clamp(i / 60, 0, 1), 2), keel = i => top0 + hi * (1 - 0.93 * Math.pow(1 - clamp(i / (len * 0.62), 0, 1), 2.6)), sand = i => top0 + hi * 0.9 + 4 * Math.sin(i * 0.05) + (flbNoise(i / 8, 4, 4141) - 0.5) * 5, band = o.band === 1 ? PAINT2 : PAINT;
  // its shadow doesn't lie on the sand: it goes up. All there is under it is a dark hollow
  for (let i = 0; i < len; i++) { const x = x0 + s * i, t = rail(i), b = keel(i), sd = Math.min(b, sand(i)); for (let y = Math.floor(t); y < sd; y++) {
    const v = (y - t) / (b - t), pl = v * (o.planks || 15), n = Math.floor(pl), jn = n !== Math.floor((y - 1 - t) / (b - t) * (o.planks || 15)), bow = clamp(i / 70, 0, 1), id = hash2(n, Math.floor((i + n * 37) / 46), 4143), end = (i + n * 37) % 46 < 1;
    const hole = (o.holes || []).some(([hx, hv, hw, hh]) => { const e = 1 + 0.4 * (hash2(n, 7, 4145 + hx) - 0.5); return Math.abs(i - hx) / (hw * e) + Math.pow(Math.abs(y - (t + (b - t) * hv)) / hh, 2) < 1; }), nn = [s * (0.8 * bow - 0.95), 0.25 - 1.15 * v, 0.7];
    if (hole) { const rb = i % 12 < 3, gl = clamp((y - t) / (sd - t) * 1.6 - 0.5, 0, 1); if (rb) FL.px(x, y, HULL2, [0.4 * s, -0.3, 0.7], { bias: -0.2 + gl }); else c.put(x, y, PK(gl > 0.75 && bayer(x, y) < gl ? '#f0c070' : gl > 0.4 && bayer(x, y) < gl ? '#a4703c' : '#1c1420')); continue; }
    const strake = n < 1, bd = n >= 2 && n < 5, worn = flbNoise(i / 13, y / 5, 4147) + (hash2(i >> 1, y, 4149) - 0.5) * 0.25, R = strake ? HULL2 : bd && worn < 0.6 ? band : n === 5 && worn < 0.5 ? CREAM : id < 0.4 ? HULL : id < 0.75 ? HULL2 : HULL3;
    FL.px(x, y, R, nn, { bias: (jn ? -1.5 : 0) + (end ? -1.2 : 0) + (id - 0.5) * 0.8 + (flbNoise(i / 20, n, 4151) - 0.5) * 0.9 - 0.3 + v * 0.7 + (strake && y - t < 2 ? 0.9 : 0), ao: (y - t > 2 && y - t < 6 && strake ? 0.2 : 0) });
  } }
  for (let q = 0; q < (o.rust || 5); q++) { const i = 24 + hash2(q, 1, 4153) * (len - 40), y = rail(i) + 8 + hash2(q, 2, 4153) * hi * 0.3, l = 14 + hash2(q, 3, 4153) * 26; for (let j = 0; j < l; j++) { fieldShade(c, Math.round(x0 + s * i), Math.round(y + j), 0.5 * (1 - j / l), [160, 76, 38]); fieldShade(c, Math.round(x0 + s * i) + 1, Math.round(y + j) + 2, 0.3 * (1 - j / l), [160, 76, 38]); } }
  for (let q = 0; q < (o.weed || 22); q++) { const i = 8 + q * (len - 16) / (o.weed || 22) + hash2(q, 1, 4155) * 8, y = rail(i) + (q % 3 ? 2 : hi * (0.3 + 0.4 * hash2(q, 2, 4155))), l = 6 + hash2(q, 3, 4155) * 18; if (y > sand(i) - 6 || y > keel(i) - 6) continue; for (let j = 0; j < l; j++) { const w = Math.sin(j * 0.45 + q) * 1.2; FL.px(x0 + s * i + w, y + j, WEED, [0.3, -0.2, 0.8], { bias: (q % 2 ? 0.4 : -0.4) - j / l }); if (j < l * 0.6) FL.px(x0 + s * i + w + 1, y + j, WEED, [-0.3, 0, 0.8], { bias: -0.7 }); } }
  // the rail's posts, and an eye of iron at the bow with its chain hanging
  for (let i = 16; i < len; i += 15) { if (hash2(i, 1, 4157) > 0.74) continue; const y = rail(i); for (let j = 0; j < 9; j++) for (let w = 0; w < 2; w++) FL.px(x0 + s * i + w + j * 0.2 * s, y - j, HULL2, [w ? 0.5 : -0.5, 0, 0.8], { bias: 0.1 }); }
  if (o.chain) { const [i, dx, dy] = o.chain, X = x0 + s * i, Y = rail(i) + 14; for (let a = 0; a < TAU; a += 0.2) FL.px(X + Math.cos(a) * 3, Y + Math.sin(a) * 3, IRON, [Math.cos(a) * 0.5, -Math.sin(a) * 0.6, 0.6], { bias: 0.5 }); for (let q = 0; q < 34; q++) { const u = q / 33, x = X + dx * u, y = Y + dy * u + 16 * Math.sin(Math.PI * u); for (let a = 0; a < TAU; a += 0.6) FL.px(x + Math.cos(a) * (q % 2 ? 1 : 2.6), y + Math.sin(a) * 1.6, IRON, [Math.cos(a) * 0.5, -Math.sin(a), 0.6], { bias: 0.5 }); } }
  // sand banked against it
  for (let i = 6; i < len; i++) { const sd = sand(i); if (keel(i) < sd) continue; const x = x0 + s * i; for (let j = -1; j < 9; j++) FL.px(x, sd + j, K.SAND2, [0, 0.6, 0.6], { noMark: true, bias: -0.7 + Math.sin(i * 0.21 + j) * 0.4 - j * 0.13 }); fieldShade(c, x, Math.round(sd) - 2, 0.6, [8, 10, 24]); }
}
// one worn down to its ribs: they stand up out of the sand in pairs, and the light comes up between them
function dshRibs(K, x0, base, n, step, hi, s) {
  const { c, HULL, HULL2, HULL3, WEED } = K;
  for (let i = 0; i < 22; i++) { const x = x0 + s * i * step * n / 22; fieldShade(c, Math.round(x), base + 2, 0.4, [255, 214, 136]); }
  for (const back of [1, 0]) for (let i = 0; i < n; i++) {
    const h = hi * (0.62 + 0.38 * Math.sin((i + 1) / (n + 1) * Math.PI)) * (hash2(i, back, 4161) > 0.8 ? 0.55 : 1), X = x0 + s * i * step + (back ? 9 * s : 0), Y = base - (back ? 7 : 0), R = back ? HULL3 : i % 3 ? HULL : HULL2, r0 = back ? 2.6 : 3.8;
    for (let j = 0; j < h; j += 0.7) { const u = j / h, x = X + s * (26 * Math.pow(u, 2.1) - 9 * Math.sin(u * Math.PI)) * (back ? -0.7 : 1) * 0.8, y = Y - j * (1 - 0.12 * u), r = r0 * (1 - 0.55 * u) + 0.6; for (let k = -r; k <= r; k += 0.8) FL.px(x + k, y, R, [k / r * 0.9, 0.1, 0.6], { depth: back ? 0.22 : 0, bias: (hash2(i, j >> 3, 4163) - 0.5) * 0.7 + (1 - u) * 1.1 - 0.5 }); if (!back && i % 2 === 0 && u > 0.3 && u < 0.34) for (let k = 0; k < 14; k++) FL.px(x + Math.sin(k * 0.5) * 1.2, y + k, WEED, [0.2, -0.2, 0.8], { bias: 0.2 - k / 16 }); }
  }
  for (let i = -4; i < n * step + 10; i++) { const x = x0 + s * i, w = 3 + Math.sin(i * 0.2); for (let j = -w; j < 5; j++) FL.px(x, base + 2 + j, j < 0 ? HULL2 : K.SAND2, [0, j < 0 ? 0.7 : 0.5, 0.6], { noMark: j >= 0, bias: j < 0 ? 0.3 : -0.5 - j * 0.15 }); }
}

FIELDS.shore = {
  name: 'The Dry Sea', sun: { x: 320, y: 200 }, sunCol: [255, 232, 176], amb: [0.68, 0.74, 0.74], lanterns: [], lit: { ...dshLit, points: dshPts },
  paint(S) {
    dshPaint(S, { F: FIELDS.shore, seed: 4171, hill: [402, 34], posts: 7, postX: 214,
      far: [[262, 26, 6, 178, 0.88, 0.02, 0], [372, 34, 8, 180, 0.84, -0.03, 1], [430, 58, 14, 184, 0.7, 0.03, 1], [176, 48, 12, 183, 0.74, -0.03, 1]],
      pools: [[252, 262, 38, 5], [430, 246, 46, 5], [146, 318, 70, 10], [476, 336, 78, 10], [246, 226, 24, 2.6], [392, 214, 26, 2.2], [598, 284, 44, 7]],
      near(K) {
        dshRibs(K, 470, 212, 9, 22, 112, 1);
        dshHull(K, 168, 62, 190, 158, -1, { holes: [[96, 0.62, 21, 17], [44, 0.42, 9, 8]], band: 0, chain: [20, 52, 92], weed: 20 });
        // the anchor at the end of that chain, half under
        const { c, IRON, RUST } = K, bar = (x0, y0, x1, y1, w, R) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= L; i += 0.5) for (let j = -w; j <= w; j += 0.5) { const nx = -(y1 - y0) / L, ny = (x1 - x0) / L; FL.px(lerp(x0, x1, i / L) + nx * j, lerp(y0, y1, i / L) + ny * j, R, [nx * j / w, -ny * j / w, 0.6], { bias: (hash2(Math.floor(i / 2), 1, 4165) - 0.5) * 0.7 }); } };
        fieldPool(c, 208, 220, 26, 4, [8, 12, 26], 0.6); bar(204, 218, 194, 176, 2.2, RUST); bar(182, 184, 208, 178, 1.6, IRON); for (let a = -0.4; a < 2.2; a += 0.03) for (let w = -2.4; w <= 2.4; w += 0.6) { const X = 204 - Math.cos(a) * (20 + w), Y = 199 + Math.sin(a) * (20 + w); if (Y < 219) FL.px(X, Y, RUST, [-Math.cos(a) * w * 0.3, -Math.sin(a) * 0.5, 0.7], { bias: hash2(Math.floor(a * 9), 2, 4165) - 0.5 }); }
      } });
  },
};
FIELDS.shoreboss = {
  name: 'The Safe Path', sun: { x: 320, y: 200 }, sunCol: [255, 232, 176], amb: [0.66, 0.72, 0.76], lanterns: [], lit: { ...dshLit, sky: [88, 122, 136], haze: [150, 178, 162], points: dshPts },
  paint(S) {
    dshPaint(S, { F: FIELDS.shoreboss, seed: 4187, hill: [226, 48], posts: 9, postX: 392,
      far: [[300, 30, 7, 178, 0.88, 0.02, 1], [360, 40, 10, 180, 0.82, -0.02, 1], [408, 52, 15, 183, 0.72, 0.02, 1], [214, 40, 11, 181, 0.8, 0.03, 1]],
      pools: [[270, 246, 40, 4], [424, 262, 52, 6], [120, 306, 64, 9], [520, 330, 80, 10], [232, 334, 50, 7], [382, 222, 26, 2.4]],
      near(K) {
        // the town, a long way off: a line of lit windows where the floor ends
        const W = K.N('Wall', '#3c4a68'); for (let i = 0; i < 23; i++) { const x = Math.round(448 + i * 8.6), h = Math.round(7 + 10 * hash2(i, 1, 4191)), w = 8, gb = 4 + Math.round(3 * hash2(i, 2, 4191)), tw = i === 14; for (let j = 0; j < h + gb + (tw ? 12 : 0); j++) { const hw = tw && j > 8 ? Math.max(0.6, 3 - Math.max(0, j - h - 6) * 0.5) : j < h ? w / 2 : (w / 2) * (1 - (j - h) / gb); for (let k = Math.ceil(-hw); k < hw; k++) FL.px(x + k, DSH_HOR + 4 - j, W, [k / 5, j >= h ? 0.7 : 0, 0.8], { depth: 0.7, bias: j >= h ? 0.2 : -0.5 }); } for (let g = 0; g < 2; g++) for (let j = 3; j < h - 1; j += 4) if (hash2(i * 3 + g, j, 4193) < 0.6) { K.put(x - 2 + g * 3, DSH_HOR + 4 - j, PK(hash2(i, j, 4195) < 0.5 ? '#ffdc90' : '#f4a858')); K.put(x - 2 + g * 3, DSH_HOR + 3 - j, PK('#ffe8b0')); } }
        dshHull(K, 150, 84, 172, 132, -1, { holes: [[70, 0.55, 14, 12]], band: 1, chain: null, weed: 18 });
        dshHull(K, 536, 74, 120, 142, 1, { holes: [[52, 0.5, 13, 16]], band: 0, chain: null, weed: 14, rust: 4 });
        // rags of flag on a line between the two of them
        for (let x = 150; x <= 536; x++) { const k = (x - 150) / 386, y = lerp(78, 68, k) + 26 * Math.sin(k * Math.PI); K.put(x, y, PK('#22363c')); if (x % 31 < 9) { const C = [K.PAINT, K.CREAM, K.PAINT2][Math.floor(x / 31) % 3], l = 9 - (x % 31) * 0.5 + flbNoise(x / 3, 1, 4197) * 4; for (let j = 1; j < l; j++) FL.px(x, y + j, C, [Math.sin(x * 0.7) * 0.5, -0.3, 0.7], { depth: 0.12, bias: 0.3 }); } }
      } });
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.shore = FIELD_DETAIL.shoreboss = null;
if (typeof FIELD_ANIM !== 'undefined') {
  const dshAnim = fog => ({
    back(q, t) {
      // light running up the crack toward us, and sand lifting out of it, very slowly
      for (let i = 0; i < 16; i++) { const u = ((t * (0.13 + 0.05 * (i % 3)) + i * 0.137) % 1), y = DSH_HOR + 4 + Math.pow(u, 1.6) * (AH - DSH_HOR), n = 3 + Math.round(12 * u); q.globalAlpha = 0.8 * Math.sin(Math.PI * u); q.fillStyle = '#ffffff'; for (let j = 0; j < n; j++) { const Y = Math.round(y + j), W = dshW(Y); q.fillRect(Math.round(dshX(Y) - W * 0.4), Y, Math.max(1, Math.round(W * 0.8)), 1); } } q.globalAlpha = 1;
      for (let i = 0; i < 70; i++) { const T = 4 + hash2(i, 1, 4201) * 5, u = ((t + hash2(i, 2, 4201) * T) % T) / T, y0 = DSH_HOR + 10 + Math.pow(hash2(i, 3, 4201), 0.8) * (AH - DSH_HOR), k = dshK(y0), x = dshX(y0) + (hash2(i, 4, 4201) - 0.5) * (10 + 34 * k) + 6 * Math.sin(t * 0.8 + i) * k, y = y0 - u * (30 + 120 * k) * (0.5 + hash2(i, 5, 4201)); q.globalAlpha = 0.9 * Math.sin(Math.PI * Math.min(1, u * 1.1)); faPx(q, x, y, i % 3 ? '#ffe6a4' : '#fffbe4'); if (k > 0.6 && i % 4 === 0) faPx(q, x, y + 1, '#e8b45c'); } q.globalAlpha = 1;
      // far lanterns: one after another each goes out for a moment
      for (let i = 0; i < 6; i++) if (((t * 0.8 - i * 0.3) % 6 + 6) % 6 < 0.2) { const k = 1 / (1 + i * 0.62), x = lerp(DSH_VX - 10, fog ? 392 : 214, k), y = lerp(DSH_HOR + 1, DSH_HOR + 34, k * k), h = 4 + 42 * k * k, r = Math.max(1, Math.round(3 * k)); q.fillStyle = '#5c7c70'; q.fillRect(Math.round(x - r + 1), Math.round(y - h + 1), r * 2, Math.ceil(r * 1.6)); }
      // water still finding its way down: thin runs, going to the crack from both sides
      for (let i = 0; i < 9; i++) { const Y = 214 + i * 15 + (i % 2) * 5, s = i % 2 ? 1 : -1, u = (t * 0.22 + i * 0.31) % 1, X0 = dshX(Y), L = 40 + 60 * hash2(i, 1, 4203); for (let j = 0; j < 12; j++) { const x = X0 + s * (dshW(Y) + 3 + L * (1 - u) + j); if (u > 0.96 || L * (1 - u) + j > L) continue; q.globalAlpha = 0.6 * (1 - j / 12); faPx(q, x, Y + Math.round(Math.sin((L * (1 - u) + j) * 0.13 + i) * 2), '#dff2dc'); } } q.globalAlpha = 1;
    },
    front(q, t) { faAsh(q, t, { seed: 4205, n: 6, near: 0.3, wind: 2, fall: -4, y0: 60, y1: AH, embers: 0 }); },
    glow(g, t) { for (let i = 0; i < 7; i++) { const y = 196 + i * 26, f = 0.85 + 0.15 * Math.sin(t * 0.9 + i * 1.3); faBlob(g, dshX(y), y, 22 + i * 7, [255, 214, 130], 0.085 * f); } },
  });
  FIELD_ANIM.shore = dshAnim(false); FIELD_ANIM.shoreboss = dshAnim(true);
}
