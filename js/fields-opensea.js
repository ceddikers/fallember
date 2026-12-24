'use strict';
// AREA 5, ACT 1: THE OPEN SEA (docs/plan/76-area-5.md, section 2; a first painting, 2026-12-24). Not in the game yet: only tools/field.html loads it.
// The one idea: the boat is the only lit thing in the picture. One orange lamp on the mast; everything past the rail is dark blue and very big.
// Light: the lamp at the middle warms the boards, the mast and the near side of the rail, and falls off outward; the stars give a thin silver edge to the
// tops of things. The sea is dark glass, so every star is in it twice.
//   FIELDS.opensea   the deck of their own boat, a calm night, long swells going past like hills

const OSEA = { hz: 118, lamp: [372, 66], mast: 398, sky: ['#03040c', '#050818', '#080d24', '#0c1430', '#121e40', '#1a2c54', '#264068', '#38587e'], sea: ['#02040c', '#040916', '#07101f', '#0b182c', '#10223c', '#18324f', '#254a68', '#3d6c86', '#6f9fae'] };
const osRail = x => 196 - 15 * Math.pow(Math.abs(x - 300) / 340, 2.2) - (x > 300 ? 9 * Math.pow((x - 300) / 340, 2) : 0);          // (the top of the bulwark: lowest amidships, up toward the bow at the right)
const osRow = v => { const k = clamp((v - 206) / 168, 0, 1.1); return Math.log(0.5 + 1.35 * k) * 12.4; };
// how high the water stands at x, for each of the three far swells, and when they've moved on by t
const OS_SW = [{ y: 124, h: 9, w: 230, s: 7 }, { y: 141, h: 13, w: 320, s: 13 }, { y: 163, h: 17, w: 430, s: 21 }];
const osCrest = (i, x, t) => { const S = OS_SW[i], u = (x + t * S.s) / S.w * TAU; return S.y - S.h * (0.5 + 0.5 * Math.sin(u + i * 2.1)) - S.h * 0.3 * Math.sin(u * 2 + i) - 1.2 * Math.sin(u * 7 + i * 3); };
const osStars = () => { if (OSEA.st) return OSEA.st; const L = []; for (let i = 0; i < 1150; i++) { const x = hash2(i, 1, 5101) * (AW + 80) - 40, y = hash2(i, 2, 5101) * (OSEA.hz + 44) - 44, m = Math.exp(-Math.pow((y - (96 - x * 0.2)) / 24, 2)), k = hash2(i, 3, 5101); if (k > 0.3 + 0.68 * m) continue; L.push([Math.round(x), Math.round(y), hash2(i, 4, 5101) < 0.06 ? 2 : hash2(i, 4, 5101) < 0.3 ? 1 : 0, hash2(i, 5, 5101)]); } return (OSEA.st = L); };

function osPaint(S) {
  const F = FIELDS.opensea, c = fieldCanvas(), { put } = c, base = 206, HZ = OSEA.hz; flMats(); FL.begin(c, F.lit);
  const N = (n, b, q = {}) => matGet('sea5' + n, b, q), P = OSEA.sky.map(PK), Q = OSEA.sea.map(PK), xs = f => { for (let x = -c.M; x < AW + c.M; x++) f(x); };
  // ---- the night: nearly black overhead, a cold blue left along the edge of the sea; the long pale band of stars leaning across it
  for (let y = -c.M; y < HZ + 2; y++) xs(x => { const k = clamp((y + c.M) / (HZ + c.M), 0, 1), b = y - (96 - x * 0.2), n = 0.6 * flbNoise(x / 44 + y / 30, y / 22, 5103) + 0.4 * flbNoise(x / 17, y / 9, 5105), mw = Math.exp(-b * b / 700) * clamp((n - 0.22) * 2.1, 0, 1), rift = Math.exp(-Math.pow((b + 3 + 9 * (n - 0.5)) / 5, 2)); put(x, y, P[clamp(Math.round(0.5 + 4.6 * Math.pow(k, 2.4) + 4.2 * mw * (1 - 0.8 * rift) + (bayer(x, y) - 0.5) * 0.95), 0, 7)]); });
  for (const [x, y, b, k] of osStars()) { if (y >= HZ) continue; put(x, y, PK(b ? '#f4f8ff' : k < 0.5 ? '#9db4d8' : '#6c86b4')); if (b === 2) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, PK('#a8c0e4')); put(x + 2, y, PK('#46608c')); put(x - 2, y, PK('#46608c')); } }
  // the star the two of them pick (scene 4.1): low, by itself, and a little gold
  { const [x, y] = [508, 58]; for (let r = 1; r < 7; r++) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i * r, y + j * r, PK(r < 2 ? '#fff6d8' : r < 4 ? '#e4c890' : '#5c5a68')); put(x, y, PK('#ffffff')); for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + i, y + j, PK('#e4c890')); }
  // ---- the water: glass, with the sky in it upside down and pulled long
  for (let y = HZ; y < base + 8; y++) xs(x => { const d = (y - HZ) / (base - HZ), n = flbNoise(x / (30 + 60 * d), y / (2 + 5 * d), 5107); put(x, y, Q[clamp(Math.round(4.6 - 3.4 * Math.pow(d, 0.7) + (n - 0.5) * 2.2 + (bayer(x, y) - 0.5) * 0.8), 0, 8)]); });
  xs(x => { put(x, HZ, PK('#3f6a8a')); if (hash2(x >> 2, 4, 5109) < 0.6) put(x, HZ + 1, PK('#254a68')); });
  // how far they've come: a thin line of light under the water, a long way behind them
  for (let x = 14; x < 92; x++) { const k = Math.sin((x - 14) / 78 * Math.PI); for (let j = 1; j < 9; j++) fieldShade(c, x, HZ - j, 0.34 * k * (1 - j / 9), [255, 236, 180]); for (let j = 0; j < 5; j++) fieldShade(c, x, HZ - 1 + j, 0.9 * k * (1 - j / 5), [255, 240, 190]); }
  // the swells, one behind the other: a dark back, a lit lip, and the stars bent over them
  F.tiles = OS_SW.map((_, i) => osTile(i, Q));
  for (let i = 0; i < 230; i++) { const x = hash2(i, 1, 5117) * (AW + 60) - 30, y = HZ + 5 + Math.pow(hash2(i, 2, 5117), 0.8) * 80, l = 1 + 3 * hash2(i, 3, 5117) * (y - HZ) / 60, h = hash2(i, 4, 5117); for (let j = 0; j < l; j++) put(x + (j % 2 && h < 0.4 ? 1 : 0), y + j * 2, PK(h < 0.12 ? '#e8f2fc' : h < 0.5 ? '#7c9cc0' : '#46688e')); }
  // and the lamp's own light on the near water, in broken bars
  for (let y = 150; y < base; y++) { const k = (y - 150) / 56, w = 10 + 40 * k; for (let i = -w; i <= w; i++) { const n = flbNoise((OSEA.lamp[0] + i) / 9, y / 1.7, 5119); if (n > 0.62) fieldShade(c, OSEA.lamp[0] + i, y, 0.62 * k * (1 - Math.abs(i) / w), [255, 176, 92]); } }

  const before = c.P.slice();
  { const cv = document.createElement('canvas'); cv.width = c.W + 60; cv.height = 214 + c.M; const g = cv.getContext('2d'), im = g.createImageData(c.W, 214 + c.M); new Uint32Array(im.data.buffer).set(c.P.subarray(0, c.W * (214 + c.M))); const one = document.createElement('canvas'); one.width = c.W; one.height = cv.height; one.getContext('2d').putImageData(im, 0, 0); g.drawImage(one, 0, 0, 30, cv.height, 0, 0, 60, cv.height); g.drawImage(one, c.W - 30, 0, 30, cv.height, cv.width - 60, 0, 60, cv.height); g.drawImage(one, 30, 0); F.far = cv; }
  // ================ the boat
  const WD = N('Wood', '#8a5c3e'), WD2 = N('Wood2', '#74492f'), WD3 = N('Wood3', '#9c6c48'), RAIL = N('Rail', '#a87648', { light: '#fff0c8' }), BLUE = N('Blue', '#2f5f86', { cold: true }), CREAM = N('Cream', '#cfc0a0'), ROPE = N('Rope', '#b09468', { light: '#fff4d8' }), IRON = N('Iron', '#4c5464', { cold: true }), SAIL = N('Sail', '#c4b496', { light: '#fff6dc' }), BRASS = N('Brass', '#c49440', { light: '#fff4c0', glow: 0.5 }), RED = N('Red', '#a83c38'), NAVY = N('Navy', '#3c4a78');
  // the bulwark's inside: planks painted blue, a cream line, ribs, and a broad wooden rail worn pale where people lean
  xs(x => { const t = osRail(x), up = osRail(x + 2) - osRail(x - 2); for (let y = Math.floor(t); y < base + 4; y++) { const d = y - t, pl = Math.floor(d / 6), jn = d > 5 && pl !== Math.floor((d - 1) / 6), scr = hash2(Math.floor((x + pl * 31) / 9), pl, 5121); if (d < 5) FL.px(x, y, RAIL, [up * 0.2, d < 1 ? 1 : d < 2 ? 0.7 : d > 3 ? -0.8 : 0, 0.7], { bias: (d < 1 ? 1.1 : 0) + (flbNoise(x / 16, d, 5123) - 0.5) * 1.4 }); else FL.px(x, y, d > 8 && d < 11 ? CREAM : BLUE, [0, 0.05, 1], { bias: (jn ? -1.3 : 0) + (scr - 0.5) * 1.1 - (d < 7 ? 1.4 : 0) + (scr > 0.93 ? -0.9 : 0) }); } });
  for (let x = -20; x < AW + 30; x += 62) { const t = osRail(x); for (let y = t + 5; y < base + 4; y++) for (let w = -3; w <= 3; w++) FL.px(x + w, y, WD, [w / 4, 0, 0.7], { bias: w === 3 ? -1 : w === -3 ? 0.4 : 0 }); for (let w = 4; w < 8; w++) for (let y = t + 5; y < base + 4; y++) fieldShade(c, x + w * (x > OSEA.lamp[0] ? 1 : -1), y, 0.3 * (1 - (w - 4) / 4), [6, 8, 20]); }
  // ---- the deck: long boards along the boat, honey where the lamp falls, blue where it doesn't; pegs, a caulked line between each two
  for (let y = base; y < AH + c.M; y++) { const v = osRow(y), row = Math.floor(v), line = Math.floor(osRow(y - 1)) !== row, sc = 0.55 + 1.2 * clamp((y - base) / 154, 0, 1.1); xs(x => {
    const off = hash2(row, 1, 5125) * 150, X = (x - 320) / sc + 900 + off, W = 128, col = Math.floor(X / W), fx = X - col * W, id = hash2(col, row, 5127), seam = fx < 1.2 / sc, peg = (Math.abs(fx - 6) < 1 / sc || Math.abs(fx - W + 6) < 1 / sc) && Math.abs(v - row - 0.5) < 0.13, gr = flbNoise(X / 30, row * 7 + (v - row) * 3, 5129), wet = flbNoise(x / 74, y / 15, 5131), worn = Math.exp(-Math.pow((x - 330) / 190, 2) - Math.pow((y - 288) / 44, 2));
    if (line) { { const w = clamp(1 - Math.hypot((x - 340) / 260, (y - 262) / 90), 0, 1); put(x, y, fMix('#0d0b16', '#4a2c22', w * 1.2 + (bayer(x, y) - 0.5) * 0.2)); } return; }
    FL.px(x, y, id < 0.4 ? WD : id < 0.72 ? WD2 : WD3, [0, 1, 0.3 + ((v - row) - 0.5) * 0.4], { flat: true, noMark: true, bias: -0.7 + (seam ? -1.7 : 0) + (peg ? 1.5 : 0) + (id - 0.5) * 1.1 + (gr - 0.5) * 1.5 + 0.5 * worn - (wet > 0.6 ? 0.5 : 0) }); if (wet > 0.6) fieldShade(c, x, y, clamp((wet - 0.6) * 1.4, 0, 0.3), [92, 128, 170]);
  }); }
  // ---- the mast, its boom with the sail tied up along it, and the ropes to the sides
  const lineTo = (a, b, R, w = 1, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i <= L * 1.5; i++) { const k = i / L / 1.5, x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) + (o.sag || 0) * 4 * k * (1 - k); for (let j = 0; j < w; j++) FL.px(x + (o.v ? j : 0), y + (o.v ? 0 : j), R, [0.2, 0.5 - j * 0.6, 0.7], { bias: (Math.floor(i / 3) % 3 === 0 ? -0.8 : 0.1) + (o.bias || 0) }); } };
  const mx = OSEA.mast, X5 = [-1, 1];
  for (const s of X5) { const n = 4, top = [mx + s * 2, -44]; const feet = Array.from({ length: n }, (_, i) => { const x = mx + s * (54 + i * 17); return [x, osRail(x)]; }); for (const f of feet) lineTo(top, f, ROPE, 1, { v: true, bias: -0.9 }); for (let k = 0.26; k < 0.98; k += 0.075) { const a = feet[0], b = feet[n - 1]; lineTo([lerp(top[0], a[0], k), lerp(top[1], a[1], k)], [lerp(top[0], b[0], k), lerp(top[1], b[1], k)], ROPE, 1, { bias: -1.1, sag: 0.8 }); } for (const f of feet) { flBox(Math.round(f[0]) - 2, Math.round(f[1]) - 7, 5, 6, WD2, { topH: 1 }); } }
  for (let y = -c.M; y < base + 9; y++) { const w = 6.4 + 1.8 * clamp((y + 30) / 240, 0, 1); for (let i = -w; i <= w; i++) FL.px(mx + i, y, WD3, [i / w * 0.95, 0, Math.sqrt(1 - i * i / w / w * 0.9)], { bias: (flbNoise(i * 0.9, y / 26, 5133) - 0.5) * 1.3 + (Math.abs(i) > w - 1 ? -0.7 : 0) }); }
  for (const [y, h] of [[34, 5], [128, 6], [196, 7]]) for (let j = 0; j < h; j++) for (let i = -9; i <= 9; i++) FL.px(mx + i, y + j + Math.abs(i) * 0.06, y === 196 ? IRON : ROPE, [i / 10, 0.7 - j * 0.35, 0.6], { bias: (i + j * 3) % 4 === 0 && y !== 196 ? -0.9 : 0.1 });
  fieldPool(c, mx, base + 10, 26, 5, [8, 8, 18], 0.7);
  { const A = [mx - 6, 112], B = [96, 90]; for (let k = 0; k <= 1; k += 0.0016) { const x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k), f = 6.6 + 2.4 * Math.sin(k * 9.4 * Math.PI) * 0.5 + 2.4 * Math.sin(k * Math.PI), tie = Math.abs(((k * 9.4 + 0.25) % 1) - 0.5) > 0.44; if (k > 0.02 && k < 0.94) for (let j = -f * 1.5; j < 2; j++) { const v = (j + f * 1.5) / (f * 1.5 + 2); FL.px(x, y + j - 2 + (tie ? 1 : 0), tie ? ROPE : SAIL, [0.3 * Math.cos(k * 59), 0.95 - 1.7 * v, 0.5], { bias: (Math.sin(k * 210 + j * 0.9) > 0.55 ? -0.9 : 0) + (v < 0.12 ? 0.5 : 0) }); } for (let j = 0; j < 6; j++) FL.px(x, y + j + 1, WD3, [0, 0.9 - j * 0.36, 0.6], { bias: (flbNoise(k * 40, j, 5135) - 0.5) }); } for (const [k, d] of [[0.3, 20], [0.72, 26]]) { const x = lerp(A[0], B[0], k), y = lerp(A[1], B[1], k); for (let j = 0; j < d; j++) { put(x + Math.round(Math.sin(j * 0.5)), y + 6 + j, ROPE[4] ? PK('#8a7450') : PK('#8a7450')); } } lineTo([96, 90], [mx, -30], ROPE, 1, { bias: -0.6 }); }
  // ---- the lamp on its bracket (the light itself is added in play, so it can swing)
  lineTo([mx - 7, 50], [OSEA.lamp[0] - 2, 46], IRON, 2); lineTo([mx - 7, 60], [mx - 18, 48], IRON, 1);
  // ---- the wheel, at the back of the boat, on its post
  { const [X, Y] = [58, 176]; flBox(X - 7, Y + 8, 14, 34, WD, { topH: 2 }); flBox(X - 11, base + 6, 22, 6, WD2, { topH: 3 }); fieldPool(c, X, base + 14, 24, 5, [8, 8, 18], 0.6); for (let a = 0; a < TAU; a += TAU / 8) for (let r = 4; r < 30; r += 0.5) { const w = r > 23 ? 1.7 : 1.1; for (let j = -w; j <= w; j += 0.7) FL.px(X + Math.cos(a + 0.2) * r - Math.sin(a + 0.2) * j, Y + (Math.sin(a + 0.2) * r + Math.cos(a + 0.2) * j) * 0.98, r > 23 ? RAIL : WD3, [Math.sin(a) * j * 0.5, 0.4 - j * 0.3, 0.7], {}); } for (let a = 0; a < TAU; a += 0.014) for (let r = 17; r < 22.5; r += 0.6) FL.px(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.98, r > 21.4 || r < 17.8 ? BRASS : WD3, [Math.cos(a) * (r - 19.7) * 0.32, -Math.sin(a) * (r - 19.7) * 0.32, 0.75], { bias: 0.1 }); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (Math.hypot(i, j) < 5.4) FL.px(X + i, Y + j, BRASS, [i / 6, -j / 6, 0.6], {}); }
  // ---- what they've brought: a stove with a pot on it, two crates and a barrel, a coil, somebody's blanket over the rail
  { const [X, Y] = [492, 182]; flBox(X, Y, 30, 28, IRON, { topH: 4 }); for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) put(X + 8 + i, Y + 11 + j, PK(i === 0 || i === 13 || j === 0 || j === 8 ? '#20242e' : (i + j) % 3 === 0 ? '#ffd27a' : j > 4 ? '#ff8a34' : '#c8481c')); for (let y = 0; y < 8; y++) for (let i = -8; i <= 8; i++) { if (y > 6 && Math.abs(i) > 6) continue; FL.px(X + 13 + i, Y - 12 + y, NAVY, [i / 9, y < 1 ? 0.9 : 0, 0.6], {}); } for (let i = 0; i < 40; i++) FL.px(X + 25 + (i > 30 ? (i - 30) * 0.5 : 0), Y - 4 - i, IRON, [0.3, 0, 0.7], {}), FL.px(X + 26 + (i > 30 ? (i - 30) * 0.5 : 0), Y - 4 - i, IRON, [-0.3, 0, 0.7], { bias: -0.7 }); fieldPool(c, X + 14, base + 12, 34, 7, [8, 8, 18], 0.55); fieldPool(c, X + 14, base + 16, 30, 7, [255, 140, 60], 0.35); }
  const crate = (x, y, w, h) => { flBox(x, y, w, h, WD3, { topH: 4 }); for (let i = 0; i < w; i++) for (const j of [0, h - 4]) for (let q = 0; q < 3; q++) FL.px(x + i, y + j + q, WD, [0, 0.5 - q * 0.5, 0.7], { bias: q > 1 ? -0.9 : 0.4 }); for (let i = 0; i < w; i++) FL.px(x + i, y + 3 + i * (h - 8) / w, WD, [0.2, 0.4, 0.7], { bias: 0.6 }); fieldPool(c, x + w / 2, y + h + 2, w * 0.7, 4, [8, 8, 18], 0.6); };
  crate(556, 186, 30, 24); crate(578, 172, 24, 38); { const X = 154, Y = 176; for (let y = 0; y < 34; y++) { const w = 11 + 2.4 * Math.sin(y / 34 * Math.PI), hp = y < 3 || (y > 9 && y < 12) || (y > 22 && y < 25) || y > 31; for (let i = -w; i <= w; i++) FL.px(X + i, Y + y, hp ? IRON : WD2, [i / w * 0.95, 0, 0.5], { bias: hp ? 0.3 : (Math.floor((i + 20) / 4) % 2 ? 0.3 : -0.3) }); } for (let j = -3; j <= 2; j++) for (let i = -11; i <= 11; i++) if (Math.hypot(i / 11, j / 3) < 1) FL.px(X + i, Y - 1 + j, WD3, [0, 1, 0.3], { bias: 0.2 }); fieldPool(c, X, base + 7, 18, 4, [8, 8, 18], 0.6); }
  { const X = 214, Y = 214; fieldPool(c, X, Y + 3, 20, 5, [8, 8, 18], 0.6); for (let l = 0; l < 4; l++) for (let a = 0; a < TAU; a += 0.05) for (let w = 0; w < 3; w++) FL.px(X + Math.cos(a) * (14 - l), Y - l * 3 + Math.sin(a) * 14 * 0.32 + w, ROPE, [Math.cos(a) * 0.6, 0.8 - w * 0.7, 0.6], { bias: (Math.floor(a * 7 + l) % 3 === 0 ? -0.9 : 0.2) }); }
  for (let i = 0; i < 34; i++) { const x = 262 + i, t = osRail(x), h = 13 + 1.6 * Math.sin(i * 0.5); for (let j = -1; j < h; j++) { const st = Math.floor(j / 4) % 3; FL.px(x, t + j, j > h - 2 ? CREAM : st === 0 ? RED : st === 1 ? CREAM : NAVY, [0.4 * Math.sin(i * 0.55), j < 3 ? 0.9 : 0, 0.7], { bias: 0.2 + 0.5 * Math.sin(i * 0.55) }); } }
  // the boat by itself, to lay over the moving water; past it, the dark that closes in toward the edges, away from the lamp
  const boat = document.createElement('canvas'); boat.width = c.W; boat.height = 214 + c.M; const bg = boat.getContext('2d'), im = bg.createImageData(boat.width, boat.height), B = new Uint32Array(im.data.buffer);
  for (let y = -c.M; y < AH + c.M; y++) xs(x => {
    const d = Math.hypot((x - 340) / 420, (y - 220) / 260), a = clamp((d - 0.62) * 0.95, 0, 0.62), i = (y + c.M) * c.W + x + c.M, own = c.P[i] !== before[i];
    if (a > 0.03) fieldShade(c, x, y, a, [4, 6, 16]);
    if (y < 214) B[i] = own ? c.P[i] : a > 0.03 ? ((Math.floor(clamp(a, 0, 1) * 8 + bayer(x, y)) / 8 * 255) << 24 | 16 << 16 | 6 << 8 | 4) >>> 0 : 0;
  });
  bg.putImageData(im, 0, 0); F.boat = boat;
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = [{ x: OSEA.lamp[0], y: OSEA.lamp[1], r: 210, col: [255, 186, 110], a: 0.5 }, { x: 330, y: 250, r: 300, ry: 0.42, col: [255, 196, 128], a: 0.42 }, { x: 506, y: 214, r: 70, ry: 0.5, col: [255, 140, 70], a: 0.3 }];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
// one swell, painted once, as wide as its own wave: a dark back, a lit lip, the stars bent over it
function osTile(i, Q) {
  const S = OS_SW[i], W = S.w, top = Math.floor(S.y - S.h * 1.5 - 4), H = 216 - top, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), P = new Uint32Array(im.data.buffer);
  const nz = (x, y, s, w) => lerp(flbNoise(x / w, y, s), flbNoise((x - W) / w, y, s), clamp((x - W * 0.7) / (W * 0.3), 0, 1));          // (the end runs into the beginning)
  for (let x = 0; x < W; x++) {
    const y0 = osCrest(i, x, 0), sl = osCrest(i, x + 3, 0) - osCrest(i, x - 3, 0);
    for (let y = Math.floor(y0); y < 216; y++) { const d = y - y0, k = clamp(d / (12 + 12 * i), 0, 1), v = 5.6 - i * 0.5 - 4.4 * Math.pow(k, 0.55) - sl * 0.34 + (nz(x, d / (1.7 + i), 5111 + i, 14 + 12 * i) - 0.5) * (2.6 - 1.2 * k); P[(y - top) * W + x] = Q[clamp(Math.round(v + (bayer(x, y) - 0.5) * 0.7), 0, 8)]; }
    const Y = Math.floor(y0) - top; if (hash2(x >> 3, i, 5113) < 0.78) P[Y * W + x] = Q[sl < 0.4 ? 8 : 7]; if (sl < -0.6 && hash2(x >> 2, i, 5115) < 0.5) P[(Y + 1) * W + x] = Q[7];
  }
  for (let j = 0; j < 20 + i * 10; j++) { const x = Math.floor(hash2(j, i, 5117) * W), y = Math.floor(osCrest(i, x, 0)) - top + 3 + Math.floor(hash2(j, i, 5119) * (12 + 14 * i)), h = hash2(j, i, 5121); for (let q = 0; q < 2 + i; q++) { const l = Math.max(1, Math.round((1.5 + i * 1.4) * (1 - q * 0.28) * (0.6 + h))), Y = y + q * 2, o = Math.round(Math.sin(q * 2.1 + j) * (1 + i * 0.6)); if (Y < H) for (let z = 0; z < l; z++) P[Y * W + ((x + o + z - (l >> 1) + W) % W)] = PK(q === 0 && h < 0.3 ? '#dce9f8' : h < 0.55 ? '#6f92ba' : '#3d5e86'); } }
  g.putImageData(im, 0, 0); return { cv, top };
}
FIELDS.opensea = {
  name: 'The Open Sea', sun: { x: 340, y: 60 }, sunCol: [150, 120, 90], amb: [0.5, 0.56, 0.74], lanterns: [], paint: osPaint,
  lit: { key: { dir: [0.2, 0.7, 0.7], col: [255, 190, 120], k: 0.34 }, sky: [96, 122, 170], ground: [70, 72, 104], amb: 0.62, tint: 0.55, haze: [40, 62, 100], shadowCol: [6, 8, 22], shadowA: 0.5, shadowFrom: [372, 60],
    points: [{ x: 372, y: 66, fy: 246, r: 300, col: [255, 178, 98], k: 1.25, z: 26 }, { x: 507, y: 196, fy: 218, r: 70, col: [255, 130, 60], k: 0.6, z: 12 }] },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.opensea = null;
if (typeof FIELD_ANIM !== 'undefined') {
  // THE DECK LEANS (plan 76, section 4): how far, in radians, above 0 with the enemies' end down. The whole picture turns with the boat (Lens.fx.rot, js/lens.js) and the sea
  // and the sky turn back further, so the edge of the sea stays nearly level and it's the boat that leans. A try-out: only with &lean=1 on a test page, going flat, theirs, flat, ours
  OSEA.demo = typeof location !== 'undefined' && /[?&]lean=1/.test(location.search || '');
  OSEA.leanAt = t => { if (!OSEA.demo) return 0; const T = ((t % 12) + 12) % 12, e = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, u = e((T - 1) / 1.6) - e((T - 4) / 1.5) - e((T - 7) / 1.6) + e((T - 10) / 1.5); return 0.062 * u + 0.006 * Math.sin(t * 1.1); };
  const swing = t => 0.13 * Math.sin(t * 0.9) * (OSEA.demo || OSEA.lampTo ? 0.4 : 1) + 0.03 * Math.sin(t * 2.3) + (OSEA.lampTo ? OSEA.lampTo(t) : 4.2 * OSEA.leanAt(t + 0.5)), at = t => { const a = swing(t); return [OSEA.lamp[0] - 2 + Math.sin(a) * 20, 47 + Math.cos(a) * 20]; };
  FIELD_ANIM.opensea = {
    tick(t) { const L = FIELDS.opensea.lights; if (!L) return; const [x, y] = at(t); L[0].x = x; L[0].y = y; L[1].x = 330 + (x - 370) * 2.4; if (OSEA.demo && typeof Lens !== 'undefined') Lens.fx = { rot: -OSEA.leanAt(t) }; },
    back(q, t) {
      const F = FIELDS.opensea; if (!F.tiles) return;
      q.save(); q.beginPath(); q.rect(-40, -Stage.M, AW + 80, 214 + Stage.M); q.clip();
      const own = OSEA.view ? OSEA.view(q, t) : false;          // (a scene's own sea and sky behind the boat: js/area5-story.js)
      const ln = own ? 0 : OSEA.leanAt(t); if (ln) { q.translate(320, OSEA.hz + 30); q.rotate(-ln * 1.7); q.translate(-320, -OSEA.hz - 30); q.drawImage(F.far, -Stage.M - 30, -Stage.M); }
      if (!own) F.tiles.forEach((T, i) => { const W = OS_SW[i].w, off = Math.round((t * OS_SW[i].s) % W), up = Math.round(1.6 * (i + 1) * 0.6 * Math.sin(t * 0.7 + i)); for (let x = -40 - ((off + W - 40) % W); x < AW + 40; x += W) q.drawImage(T.cv, x, T.top + up); });
      if (OSEA.mid && !own) OSEA.mid(q, t);          // (whatever is out there: the big swell coming, js/foes/lean.js)
      // the lamp on the near water: warm bars that stretch and break
      for (let i = 0; i < 44; i++) { const y = 136 + i * 1.4, k = i / 44, n = Math.sin(i * 2.7 + t * 2.1) + Math.sin(i * 1.3 - t * 1.4); if (n < -0.3) continue; const w = 5 + 44 * k * (0.5 + 0.25 * n); q.globalAlpha = 0.24 + 0.5 * k; q.fillStyle = i % 3 ? '#d8843e' : '#ffcc80'; q.fillRect(Math.round(at(t)[0] - w / 2 + 6 * Math.sin(i * 1.9 + t)), Math.round(y), Math.round(w), 1); }
      q.globalAlpha = 1; q.restore();
      // stars that blink, never all at once
      if (!own) for (const [x, y, b, k] of osStars()) if (b && y < OSEA.hz - 2 && Math.sin(t * (1 + k * 2) + k * 60) > 0.86) faPx(q, x, y, '#5a76a4');
      q.drawImage(F.boat, -Stage.M, -Stage.M);
      // the lamp, on its hook
      const a = swing(t), [lx, ly] = at(t), hx = OSEA.lamp[0] - 2; for (let j = 0; j < 12; j++) faPx(q, hx + Math.sin(a) * j, 47 + j, '#8a94a8');
      const box = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(lx + x), Math.round(ly + y), w, h); };
      box(-3, -9, 7, 2, '#2a2430'); box(-5, -7, 11, 2, '#5a4638'); box(-5, -7, 5, 1, '#c49440'); box(-4, -5, 9, 10, '#ffb050'); box(-3, -4, 7, 8, '#ffd890'); box(-1, -2, 3, 5, '#fffbe4'); box(-5, -5, 1, 10, '#4a3a34'); box(5, -5, 1, 10, '#2a2430'); box(0, -5, 1, 2, '#4a3a34'); box(-5, 5, 11, 2, '#6a5040'); box(-3, 7, 7, 1, '#2a2430');
      for (let i = 0; i < 5; i++) { const T = 2.4, u = ((t + i * 0.48) % T) / T; q.globalAlpha = 0.5 * (1 - u); faPx(q, 505 + 3 * Math.sin(u * 5 + i), 168 - u * 26, '#c8d4e8'); } q.globalAlpha = 1;          // (what's in the pot is hot)
    },
    glow(g, t) { const [x, y] = at(t), f = faFlick(t, 3); faBlob(g, x, y, 22, [255, 206, 130], 0.42 * f); faBlob(g, x, y, 92, [255, 176, 96], 0.13 * f); faBlob(g, 507, 197, 20, [255, 130, 60], 0.24 * faFlick(t, 9)); },
  };
}
