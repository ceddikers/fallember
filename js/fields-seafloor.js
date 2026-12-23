'use strict';
// THE DRY SEA FLOOR (plan 72, step 7; 2026-12-23): where the Climber is met, and fought. A sea with no water in it: black wet sand in ripples,
// hulls lying on their sides, lantern posts in a line going out to nothing, and all the light coming up out of a crack in the ground.
// (Plan 71's act 1 of area 4 will want the whole of it. Until then this is the piece of it that can be walked into from the Last Climb.)
//   the wreck      a boat on its side, with a number painted on it (seaNumber: how many times the Climber has been up. js/roomfortwo.js counts)
//   SeaCamp        what the Climber has put up beside it: a tent, a pot over a fire. It comes down in four seconds (js/scene-room.js)
const SEA_HOR = 178, SEA_CRACK = [[-20, 236], [58, 229], [112, 236], [176, 227], [240, 233], [306, 226], [352, 231], [404, 223]];
const seaCrackY = x => { const L = SEA_CRACK; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const a = L[i - 1], b = L[i], k = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], k) + (hash2(Math.floor(x / 3), 1, 3101) - 0.5) * 3; } return 223; };
const seaCrackW = x => (x > 404 ? 0 : 1 + 1.8 * flbNoise(x / 17, 3, 3103) + 0.7 * Math.exp(-Math.pow((x - 180) / 90, 2))) * clamp((404 - x) / 40, 0, 1);
// the boat: its rail, and the line of its keel, which is under the sand
const seaRail = x => 88 + 34 * Math.pow(clamp((x - 366) / 150, 0, 1), 0.62) - 12 * Math.pow(clamp((x - 516) / 130, 0, 1), 1.6), seaKeel = x => 262 - 176 * Math.pow(1 - clamp((x - 366) / 118, 0, 1), 2.5);
const seaSand = x => 214 + 5 * Math.sin(x * 0.037 + 1) + (flbNoise(x / 9, 5, 3105) - 0.5) * 5;
// how many they've done: painted on the hull, with the last three under it, crossed out
const SEA_DIG = ['0111010001100111010111001100010111000', '0010001100001000010000100001000111000', '0111010001000010001000100010001111100', '1111000001000010111000001000011111000', '0001000110010101001011111000100001000', '1111110000111100000100001100010111000', '0011001000100001111010001100010111000', '1111100001000100010001000010000100000', '0111010001100010111010001100010111000', '0111010001100010111100001000100110000'];
let SEA_N = 412;
function seaNumber(q, n) {
  const put = (s, X, Y, z, a, sd) => { for (const [i, ch] of [...String(s)].entries()) { const D = SEA_DIG[+ch]; for (let j = 0; j < 7; j++) for (let k = 0; k < 5; k++) if (D[j * 5 + k] === '1') for (let v = 0; v < z; v++) for (let u = 0; u < z; u++) {
    const x = X + i * 6 * z + k * z + u, y = Y + j * z + v + Math.round((X + i * 6 * z + k * z - 480) * 0.03), w = hash2(x, y, sd), pl = Math.floor(((y - seaRail(x)) / (seaKeel(x) - seaRail(x))) * 15) !== Math.floor(((y - 1 - seaRail(x)) / (seaKeel(x) - seaRail(x))) * 15); if (w > (z > 2 ? 0.94 : 0.86) || pl && w > 0.3) continue;
    q.globalAlpha = a * (0.86 + 0.14 * hash2(x >> 1, y >> 1, sd + 1)); q.fillStyle = w < 0.3 ? '#fbf4d6' : w < 0.7 ? '#e6dcb8' : '#cfc49e'; q.fillRect(x, y, 1, 1); } } };
  put(n, 456, 128, 4, 0.95, 3111); for (let i = 1; i < 4; i++) { const x = 442 + (i - 1) * 45, y = 164 + (i % 2) * 2; put(n - i, x, y, 2, 0.78 - 0.13 * i, 3113 + i); q.globalAlpha = 0.95 - 0.12 * i; q.fillStyle = '#a03c34'; for (let k = 0; k < 36; k++) q.fillRect(x - 2 + k, y + 9 - Math.round(k * 0.12) + (hash2(k, i, 3119) > 0.8 ? 1 : 0), 1, 2); } q.globalAlpha = 1;
}
FIELDS.seafloor = {
  name: 'The Dry Sea Floor', sun: { x: 190, y: 214 }, sunCol: [255, 232, 176], amb: [0.7, 0.76, 0.74], lanterns: [],
  lit: {
    key: { dir: [-0.35, -0.42, 0.7], col: [255, 226, 160], k: 0.5 }, sky: [104, 142, 134], ground: [236, 196, 124], amb: 0.8, tint: 0.6,
    haze: [126, 164, 142], shadowCol: [12, 16, 34], shadowA: 0.5, shadowFrom: [190, 226],
    points: [
      { x: 30, y: 226, fy: 232, r: 130, col: [255, 214, 130], k: 0.8, z: 14, pool: false }, { x: 180, y: 222, fy: 229, r: 190, col: [255, 222, 146], k: 1.15, z: 18, pool: false }, { x: 320, y: 222, fy: 229, r: 140, col: [255, 214, 134], k: 0.9, z: 14, pool: false },
      { x: 392, y: 222, fy: 226, r: 90, col: [255, 206, 120], k: 0.8, z: 12, pool: false }, { x: 508, y: 246, fy: 258, r: 96, col: [255, 168, 84], k: 0.8, z: 12, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.seafloor; flMats(); FL.begin(c, F.lit);
    const N = (n, b, o = {}) => matGet('sea' + n, b, { light: '#ffe6b0', shadow: '#0c1430', ...o });
    const HULL = N('Hull', '#5c4a40'), HULL2 = N('Hull2', '#6a5648'), HULL3 = N('Hull3', '#4c3e3a'), BAND = N('Band', '#3e6a68'), CREAM = N('Cream', '#b4a88c'), IRON = N('Iron', '#4a3c3c'), RUST = N('Rust', '#8a4c2c', { shadow: '#220c1c' }), WEED = N('Weed', '#2e5c48', { light: '#c8f0a0' }), SAND = N('Sand', '#5c5450', { light: '#ffe8bc', glow: 0.4, shadow: '#141a30' }), SAND2 = N('Sand2', '#6e6458', { light: '#fff0c8', glow: 0.4, shadow: '#18203a' }), STONE = N('Stone', '#4c5462'), SAIL = N('Sail', '#8c9080', { light: '#fff0c8' });

    // ---- the sky: pale green low down, darker over it, long thin cloud lit from underneath
    const P = ['#1e3c44', '#264a4e', '#305a58', '#3e6c62', '#50806c', '#669478', '#7ea886', '#94b892', '#a8c49c'].map(PK);
    for (let y = -c.M; y < SEA_HOR + 8; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = clamp(y / SEA_HOR, 0, 1), cl = flbNoise(x / 92 + y / 40, y / 9, 3121), cu = flbNoise(x / 92 + (y + 3) / 40, (y + 3) / 9, 3121), th = clamp((cl - 0.52) * 5, 0, 1), v = 0.4 + 6.4 * Math.pow(k, 1.25) + 0.9 * Math.exp(-Math.pow((x - 190) / 150, 2)) * k - th * 1.1 + (th > 0.05 && cu < cl - 0.012 ? 1.9 : 0) + (bayer(x, y) - 0.5) * 0.9;
      put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]);
    }
    // a hill, a long way off. It's a very even hill
    for (let x = 36; x < 252; x++) { const u = (x - 144) / 106, h = 30 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.12 * Math.sin(u * 5)); for (let y = SEA_HOR - h; y < SEA_HOR + 4; y++) FL.px(x, y, STONE, [u * 0.6, 0.5 - (y - SEA_HOR + h) / 40, 0.7], { depth: 0.93, bias: (flbNoise(x / 12, y / 5, 3123) - 0.5) * 0.7 - 0.3 }); }
    // hulls lying about, the far ones only their shapes
    const far = (x0, w, h, y0, d, lean) => { for (let i = 0; i < w; i++) { const u = i / w, top = y0 - h * (0.55 + 0.45 * Math.pow(Math.abs(u - 0.45) * 2, 2)) - i * lean, bot = y0 + 3 - h * 0.35 * Math.pow(Math.abs(u - 0.5) * 2, 6); for (let y = top; y < bot; y++) { const v = (y - top) / (bot - top), jn = Math.floor(v * 7) !== Math.floor((y - 1 - top) / (bot - top) * 7); FL.px(x0 + i, y, HULL, [(u - 0.5) * 1.2, 0.4 - v * 1.3, 0.7], { depth: d, bias: jn ? -1 : (hash2(i >> 3, Math.floor(v * 7), 3125) - 0.5) * 0.8 }); } } };
    const mast = (x, y, h, lean, d) => { for (let j = 0; j < h; j++) { FL.px(x + j * lean, y - j, HULL3, [0.4, 0, 0.8], { depth: d, bias: -0.4 }); if (j === Math.round(h * 0.7)) for (let i = -9; i <= 9; i++) FL.px(x + j * lean + i, y - j + i * lean * 0.9, HULL3, [0, 0.6, 0.6], { depth: d, bias: -0.4 }); } };
    mast(286, 172, 44, 0.42, 0.72); far(252, 74, 17, 184, 0.72, 0.03); mast(24, 176, 34, -0.3, 0.8); far(-10, 56, 14, 184, 0.8, -0.04); far(204, 30, 8, 181, 0.88, 0); far(334, 40, 11, 183, 0.82, 0.05);

    // ---- the sand: rippled, wet, each ripple holding a strip of the light. The ripples open out toward us
    const y0 = SEA_HOR + 2, y1 = AH + c.M, rip = (x, y) => { const k = (y - y0) / (y1 - y0), s = 0.4 + 2.3 * k, u = (x - 250) / s, v = Math.log(1 + k * 9) * 17; return Math.sin(v * 2.3 + Math.sin(u * 0.045 + v * 0.21) * 2.2 + flbNoise(u / 46, v / 3, 3127) * 5.5); };
    for (let y = y0; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = (y - y0) / (y1 - y0), r = rip(x, y), dn = rip(x, y + 1 + 2 * k) - r, d = Math.hypot((x - 190) / 2.2, y - 229), wet = flbNoise(x / 60, y / 14, 3129), lit = clamp(1 - Math.abs(y - seaCrackY(clamp(x, -20, 400))) / 95, 0, 1) * clamp((470 - x) / 90, 0.1, 1);
      FL.px(x, y, wet > 0.55 ? SAND2 : SAND, [0, 1, 0.35 + dn * 0.5], { flat: true, noMark: true, depth: clamp(0.82 - k * 3.4, 0, 0.82), bias: -1.35 + r * 0.55 + (r > 0.66 ? 1.25 * lit + 0.5 : 0) - (r < -0.78 ? 0.7 : 0) + (wet - 0.5) * 1.1 + (flbNoise(x / 7, y / 3, 3132) - 0.5) * 0.7 + (hash2(x, y, 3131) > 0.985 ? 1 : 0) - clamp((y - 322) / 60, 0, 0.7), ao: 0 }); void d;
    }
    // pools the tide left: each a piece of the sky, with a bright edge on the side the crack is
    for (const [px, py, rx, ry] of [[74, 262, 44, 6], [214, 251, 26, 3.4], [146, 322, 62, 9], [398, 334, 74, 9], [590, 318, 52, 8], [330, 243, 17, 2.4], [18, 300, 26, 5]]) for (let y = Math.floor(py - ry - 1); y <= py + ry + 1; y++) for (let x = Math.floor(px - rx - 2); x <= px + rx + 2; x++) {
      const a = Math.atan2((y - py) / ry, (x - px) / rx), e = 1 + 0.13 * Math.sin(a * 3 + px) + 0.08 * Math.sin(a * 7 + py), r = Math.hypot((x - px) / rx, (y - py) / ry) / e; if (r > 1.1) continue; if (r > 1) { fieldShade(c, x, y, 0.35, [10, 14, 26]); continue; }
      const v = (y - py + ry) / (2 * ry), s = clamp(0.9 - v * 0.85 + 0.1 * Math.sin(x * 0.16 + y * 2.1), 0, 1), i = clamp(Math.round(6.2 * s - 0.5 + (bayer(x, y) - 0.5) * 1.1), 0, 6), up = r > 0.9 && y < py - ry * 0.35; put(x, y, up ? PK(x < 420 && hash2(x >> 1, y, 3133) > 0.25 ? '#e8cc8c' : '#6c9480') : P[i]); if (!up && hash2(x >> 2, y, 3135) > 0.94) put(x, y, P[Math.min(8, i + 2)]);
    }
    // the crack: white in the middle, gold at its edges, small ones running off it
    for (let x = -c.M; x < 406; x++) { const y = seaCrackY(x), w = seaCrackW(x); for (let j = -Math.ceil(w) - 3; j <= Math.ceil(w) + 3; j++) { const d = Math.abs(j) - w, Y = Math.round(y + j); if (d <= -0.8) put(x, Y, PK('#ffe8ac')); else if (d <= 0) put(x, Y, PK('#e8b45c')); else if (d < 1.2) put(x, Y, PK(j < 0 ? '#7c5630' : '#b8843c')); else fieldShade(c, x, Y, 0.35 * (1 - (d - 1) / 3), [255, 206, 120]); } }
    for (let i = 0; i < 15; i++) { let x = 6 + i * 26 + hash2(i, 1, 3137) * 14, y = seaCrackY(x), dy = (i % 2 ? 1 : -0.6), dx = hash2(i, 2, 3137) - 0.5; const n = 9 + hash2(i, 3, 3137) * 24; for (let k = 0; k < n; k++) { x += dx * 1.6 + (hash2(i, k, 3139) - 0.5) * 1.7; y += dy * 0.62; if (y < SEA_HOR + 8) break; put(x, y, PK(k < n * 0.4 ? '#ffeaa8' : k < n * 0.75 ? '#e0a850' : '#94683c')); if (k < n * 0.3) put(x + 1, y, PK('#c8903c')); } }

    // ---- lantern posts, a line of them going out across the sand to nowhere
    for (const [x, y, h] of [[404, 187, 13], [374, 190, 17], [336, 194, 22], [288, 200, 29]]) { const d = clamp((206 - y) / 24, 0, 0.8); for (let j = 0; j < h; j++) { FL.px(x, y - j, IRON, [0.5, 0, 0.8], { depth: d, bias: -0.4 }); if (h > 20) FL.px(x + 1, y - j, IRON, [-0.5, 0, 0.8], { depth: d, bias: 0.2 }); } for (let i = -2; i <= 2; i++) FL.px(x + i, y - h, IRON, [0, 0.6, 0.6], { depth: d }); for (let j = 0; j < Math.max(2, h / 7); j++) for (let i = 0; i <= (h > 20 ? 2 : 1); i++) put(x - 1 + i, y - h + 1 + j, PK(j ? '#d8f0a8' : '#f8ffd8')); }

    // ---- an anchor, half under, and its chain going to the boat
    { const link = (x, y, i) => { for (let q = 0; q < 10; q++) { const a = q / 10 * TAU; FL.px(x + Math.cos(a) * (i % 2 ? 1.2 : 2.8), y + Math.sin(a) * 1.7, IRON, [Math.cos(a) * 0.5, -Math.sin(a), 0.6], { bias: 0.3 }); } }, A = [[346, 212], [362, 219], [380, 215], [396, 204], [406, 190]]; for (let i = 0; i < 22; i++) { const k = i / 21 * 4, j = Math.min(3, Math.floor(k)), f = k - j; link(lerp(A[j][0], A[j + 1][0], f), lerp(A[j][1], A[j + 1][1], f), i); }
      const bar = (x0, y0, x1, y1, w, R) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= L; i += 0.5) for (let j = -w; j <= w; j += 0.5) { const nx = -(y1 - y0) / L, ny = (x1 - x0) / L; FL.px(lerp(x0, x1, i / L) + nx * j, lerp(y0, y1, i / L) + ny * j, R, [nx * j / w, -ny * j / w, 0.6], { bias: (hash2(Math.floor(i / 2), 1, 3141) - 0.5) * 0.7 }); } };
      fieldPool(c, 330, 217, 34, 4, [10, 12, 26], 0.6); bar(344, 212, 322, 178, 2, RUST); bar(312, 192, 336, 178, 1.4, IRON); for (let a = -0.2; a < 2.5; a += 0.03) for (let w = -2.2; w <= 2.2; w += 0.6) { const X = 336 + Math.cos(a) * -(21 + w) + 3, Y = 193 + Math.sin(a) * (21 + w); if (Y < 215) FL.px(X, Y, RUST, [-Math.cos(a) * w * 0.3, -Math.sin(a) * 0.5, 0.7], { bias: (hash2(Math.floor(a * 9), 2, 3141) - 0.5) }); } for (let i = 0; i < 8; i++) for (let j = 0; j < 8 - i; j++) FL.px(311 + i, 190 + j + i * 0.4, IRON, [-0.4, 0.3, 0.7], { bias: 0.4 }); }

    // ---- the boat. Down on one side with the sand up to her, the bow toward us
    const lean = 0.42, HOLE = [[597, 132, 15, 11], [421, 176, 9, 8]];
    { let mx = 512, my = 100; for (let j = -26; j < 96; j++) { const w = 3.4 - j * 0.02; for (let i = -w; i <= w; i += 0.5) FL.px(mx + j * lean + i, my - j, HULL2, [i / w, -0.1, 0.7], { bias: (hash2(j >> 3, 1, 3143) - 0.5) * 0.6 }); }          // (her mast, still in her; a yard hanging off it by one end, and what's left of the sail)
      for (let i = -40; i <= 34; i++) for (let j = 0; j < 3; j++) FL.px(538 + i, 36 + i * 0.52 + j, HULL2, [0, j ? -0.5 : 0.7, 0.6], { bias: 0.1 }); for (let i = -36; i <= 30; i++) { const h = 15 + 24 * flbNoise(i / 9, 1, 3145) * (1 - Math.abs(i + 4) / 42) + (hash2(i, 4, 3145) - 0.5) * 5; for (let j = 0; j < h; j++) { if (flbNoise(i / 6, j / 7, 3147) > 0.66 && j > 5) continue; const f = Math.sin(i * 0.5 + j * 0.06); FL.px(538 + i, 39 + i * 0.52 + j, SAIL, [f * 0.6, -0.2, 0.7], { bias: f * 0.7 - 0.7 + (j > h - 2 ? -1 : 0) }); } }
      for (const [x1, y1] of [[384, 98], [640, 100], [604, 110]]) for (let k = 0; k <= 1; k += 0.004) put(lerp(548, x1, k), lerp(14, y1, k) + Math.sin(Math.PI * k) * 5, PK('#23323a')); }
    for (let x = 364; x < AW + c.M; x++) { const t = seaRail(x), b = seaKeel(x), s = Math.min(b, seaSand(x)); for (let y = Math.floor(t); y < s; y++) {
      const v = (y - t) / (b - t), pl = v * 15, i = Math.floor(pl), jn = i !== Math.floor((y - 1 - t) / (b - t) * 15), bow = clamp((x - 366) / 60, 0, 1), id = hash2(i, Math.floor((x + i * 37) / 52), 3149), end = (x + i * 37) % 52 < 1, hole = HOLE.some(([hx, hy, hw, hh]) => { const e = 1 + 0.35 * (hash2(i, 7, 3151 + hx) - 0.5); return Math.abs(x - hx) / (hw * e) + Math.pow(Math.abs(y - hy) / hh, 2) < 1; });
      const n = [-0.75 * (1 - bow) + 0.05, 0.35 - 1.1 * v, 0.75]; if (hole) { const rb = (x % 11) < 3; FL.px(x, y, rb ? HULL2 : HULL3, [rb ? 0.4 : 0, -0.2, 0.7], { bias: rb ? -0.8 : -3.4, ao: rb ? 0.2 : 0.8 }); continue; }
      const strake = i < 1, band = i >= 2 && i < 4, line = i === 4 && (x < 440 || x > 562), worn = flbNoise(x / 13, y / 5, 3153) + (hash2(x >> 1, y, 3155) - 0.5) * 0.25, R = strake ? HULL2 : band && worn < 0.62 ? BAND : line && worn < 0.52 ? CREAM : id < 0.4 ? HULL : id < 0.75 ? HULL2 : HULL3;
      FL.px(x, y, R, n, { bias: (jn ? -1.6 : 0) + (end ? -1.3 : 0) + (id - 0.5) * 0.8 + (flbNoise(x / 20, i, 3157) - 0.5) * 0.9 - 0.25 + (strake && y - t < 2 ? 1 : 0), ao: clamp((y - s + 12) / 16, 0, 0.55) + (y - t > 2 && y - t < 6 && strake ? 0.2 : 0) });
      if (end === false && (x + i * 37) % 52 < 4 && Math.abs(pl - i - 0.5) < 0.12 && (x + i * 37) % 52 > 2) FL.px(x, y, RUST, n, { bias: 0.4 });
    } }
    for (const [x, y0b, l] of [[444, 118, 20], [548, 118, 30], [628, 116, 24], [404, 118, 34]]) for (let j = 0; j < l; j++) { fieldShade(c, x, y0b + j, 0.5 * (1 - j / l), [150, 72, 36]); fieldShade(c, x + 1, y0b + j + 2, 0.32 * (1 - j / l), [150, 72, 36]); }          // (rust, run down from each iron)
    for (let i = 0; i < 26; i++) { const x = 380 + i * 10.4 + hash2(i, 1, 3159) * 7, y = seaRail(x) + (i % 3 ? 2 : 42 + hash2(i, 2, 3159) * 60), l = 7 + hash2(i, 3, 3159) * 17; if (x > 446 && x < 560 && i % 3 === 0) continue; for (let j = 0; j < l; j++) { const o = Math.sin(j * 0.45 + i) * 1.1; FL.px(x + o, y + j, WEED, [0.3, -0.2, 0.8], { bias: (i % 2 ? 0.4 : -0.4) - j / l }); if (j < l * 0.6) FL.px(x + o + 1, y + j, WEED, [-0.3, 0, 0.8], { bias: -0.7 }); } }
    for (let x = 384; x < AW + c.M; x += 17) { const y = seaRail(x); if (hash2(x, 1, 3161) > 0.72) continue; for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) FL.px(x + i + j * 0.3, y - j, HULL2, [i ? 0.5 : -0.5, 0, 0.8], { bias: 0.1 }); }          // (what's left of the rail)
    // the sand banked up against her, and her shadow gone up the other way: only a dark line where she meets it
    for (let x = 372; x < AW + c.M; x++) { const s = seaSand(x); if (seaKeel(x) < s) continue; for (let j = 0; j < 8; j++) { const b = Math.sin(x * 0.21 + j) * 0.4; FL.px(x, s + j, SAND2, [0, 0.6, 0.6], { flat: false, noMark: true, bias: -0.9 + b - j * 0.14 }); } fieldShade(c, x, Math.round(s), 0.55, [8, 10, 24]); }
    // starfish, shells and stones
    for (let i = 0; i < 40; i++) { const x = hash2(i, 1, 3163) * AW, y = 240 + hash2(i, 2, 3163) * 112; if (i % 4 === 0) flRock(x, y, 2 + hash2(i, 3, 3163) * 4, 1.6 + hash2(i, 4, 3163) * 2.2, STONE, { seed: i, moss: WEED }); else if (i % 4 === 1) { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, -1], [2, 1], [-2, 1], [0, -2]]) FL.px(x + a, y + b, i % 8 === 1 ? N('Star', '#b85a4c') : CREAM, [0, 0.8, 0.5], { bias: 0.2 }); } else FL.px(x, y, CREAM, [0, 0.9, 0.5], { bias: 0.8 }); }
    flRim([190, 226], [255, 224, 150], 0.3, { y0: 90, y1: 216, w: 1 });
    flToStage(F); F.lanterns = []; F.lights = [{ x: 180, y: 230, r: 210, ry: 0.42, col: [255, 222, 150], a: 0.36 }, { x: 330, y: 229, r: 150, ry: 0.42, col: [255, 214, 136], a: 0.24 }, { x: 30, y: 232, r: 130, ry: 0.42, col: [255, 214, 136], a: 0.22 }, { x: 440, y: 200, r: 150, col: [255, 220, 160], a: 0.12 }]; F.feet = [];
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};

// ---------------------------------------------------------------- the camp. Its pieces are pictures of their own, painted the first time they're wanted
const SEA_POT = [508, 246], SEA_FIRE = [508, 259];
const SeaCamp = {
  off: false, P: null, at: [600, 236],
  // what is standing. The seats are junk off the wreck: when the camp goes into the pack they stay behind
  has: { tent: 1, pot: 1, fire: 1, lid: 0, seats: 1 }, reset(o) { this.has = Object.assign({ tent: 1, pot: 1, fire: 1, lid: 0, seats: 1 }, o || {}); },
  // each piece: a canvas the size of the field, and the box of it that has anything in it
  pics() {
    if (this.P) return this.P; const L0 = FL.L, c0 = FL.c, s0 = FL.sh, o0 = FL.om, out = {}, N = (n, b, o = {}) => matGet('sc' + n, b, { light: '#ffe6b0', shadow: '#0c1430', ...o }), go = (id, box, fn) => { const c = fieldCanvas(); FL.begin(c, FIELDS.seafloor.lit); fn(c); out[id] = { c: c.done(), box, M: c.M }; }; flMats();
    const CV = N('Canvas', '#a8743c', { shadow: '#2c1030' }), CV2 = N('Canvas2', '#8a5a34', { shadow: '#260e2c' }), PA = N('Patch', '#4c7a6c'), PB = N('PatchB', '#a84844', { shadow: '#2c0c28' }), WD = N('Wood', '#6a4a32'), PT = N('Pot', '#3c4252', { cold: true }), BR = N('BedR', '#a83c44', { shadow: '#2c0c28' }), BL = N('BedB', '#3c5c90'), PW = N('Pillow', '#c8bc9c');
    // the tent: room for two, and two beds in it
    go('tent', [544, 146, 110, 98], c => {
      const ax = 600, ay = 156, by = 238, hw = 48; fieldPool(c, ax, by + 1, 52, 5, [10, 12, 26], 0.6);
      for (let y = ay; y < by; y++) { const k = (y - ay) / (by - ay), w = hw * k + 2, sag = 3 * Math.sin(Math.PI * k); for (let x = Math.ceil(ax - w); x <= ax + w; x++) {
        const u = (x - ax) / w, door = y > ay + 18 && Math.abs(x - ax) < (y - ay - 18) * 0.44 + 1, fold = Math.sin(u * 9 + k * 2), pat = (Math.abs(x - 571) < 7 && Math.abs(y - 215) < 6) ? PA : (Math.abs(x - 626) < 6 && Math.abs(y - 206) < 7) ? PB : null;
        if (door) { const d = Math.hypot((x - ax) / 22, (y - 212) / 26), i = clamp(Math.floor(d * 4 + bayer(x, y) * 0.9), 0, 4); if (y > by - 9 && Math.abs(x - ax) > 2) { const L = x < ax, bx = L ? ax - x : x - ax; FL.px(x, y, bx > 20 ? PW : L ? BR : BL, [0, y < by - 7 ? 0.9 : 0.1, 0.7], { bias: (y < by - 7 ? 1.4 : 0.4) + Math.sin(bx * 0.7) * 0.3 }); } else c.put(x, y, PK(['#ffe2a0', '#f0b45c', '#c8803c', '#8a4c30', '#4c2828'][i])); continue; }
        const flap = Math.abs(Math.abs(x - ax) - ((y - ay - 18) * 0.44 + 3)) < 2.4 && y > ay + 18; void sag;
        FL.px(x, y, flap ? CV2 : pat || (u < 0 ? CV : CV2), [u * 0.7 + fold * 0.14, 0.2 - k * 0.5, 0.7], { bias: fold * 0.5 + (pat && (Math.abs(Math.abs(x - (pat === PA ? 571 : 626)) - 6) < 1) ? -0.8 : 0) + (flap ? 0.7 : 0) - (k > 0.95 ? 0.9 : 0) + (hash2(x >> 1, y >> 1, 3171) - 0.5) * 0.3 });
      } }
      for (let j = 0; j < 16; j++) for (const s of [-1, 1]) FL.px(ax - s * j * 0.4 + s, ay - 3 - j * 0.6 + 4, WD, [0, 0.3, 0.8], { bias: 0.2 }); for (let j = 0; j < 7; j++) for (const s of [-1, 1]) FL.px(ax + s * (1 + j * 0.5), ay - j, WD, [s * 0.4, 0.2, 0.8], {});
      for (const [x1, y1] of [[549, 240], [650, 241]]) { for (let k = 0; k <= 1; k += 0.01) c.put(lerp(ax, x1, k), lerp(ay + 8, y1, k), PK('#d8c89c')); for (let j = 0; j < 4; j++) FL.px(x1, y1 - 2 + j, WD, [0, 0, 1], {}); }
      for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) c.put(ax + i, ay + 24 + j, PK(j < 1 ? '#3a2a2c' : Math.abs(i) > 1 ? '#c88838' : '#fff4c8'));          // (a lamp hung in the way in)
    });
    // the pot over its fire: three sticks, a chain, a black pot with a dent in it, and a ring of stones
    go('pot', [488, 214, 42, 52], c => {
      const [x, y] = SEA_POT; for (const [fx, fy] of [[494, 260], [523, 261], [511, 255]]) for (let k = 0; k <= 1; k += 0.01) for (let i = 0; i < 2; i++) FL.px(lerp(x, fx, k) + i, lerp(217, fy, k), WD, [i ? 0.6 : -0.6, 0, 0.7], { bias: i ? -0.4 : 0.3 });
      for (let j = 220; j < y - 8; j += 2) c.put(x, j, PK('#9aa0b0')); for (let j = -7; j <= 7; j++) for (let i = -9; i <= 9; i++) { const r = Math.hypot(i / 9, j / 7.4); if (r > 1 || j < -5) continue; FL.px(x + i, y + j, PT, [i / 9, -j / 8, 0.6], { bias: (Math.hypot(i + 4, j - 1) < 2.2 ? -1.1 : 0) + 0.1 }); } for (let i = -9; i <= 9; i++) { FL.px(x + i, y - 6, PT, [0, 0.9, 0.5], { bias: 1.3 }); FL.px(x + i, y - 5, PT, [0, -0.4, 0.8], { bias: -0.8 }); } for (let i = -7; i <= 7; i++) c.put(x + i, y - 7, PK(i % 5 === 0 ? '#ffd890' : '#d89048'));
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; flRock(SEA_FIRE[0] + Math.cos(a) * 12, SEA_FIRE[1] + 3 + Math.sin(a) * 3.4, 3, 2.2, N('St', '#5a5c6c'), { seed: i + 2 }); }
    });
    // the lid, when it's on
    go('lid', [496, 234, 24, 8], c => { const [x, y] = SEA_POT; for (let i = -9; i <= 9; i++) for (let j = -9; j < -5; j++) if (j > -7 || Math.abs(i) < 8 - (j < -8 ? 2 : 0)) FL.px(x + i, y + j, PT, [i / 10, 0.8, 0.5], { bias: 0.8 }); for (let i = -1; i <= 1; i++) FL.px(x + i, y - 10, WD, [0, 0.8, 0.6], { bias: 0.6 }); });
    // five things to sit on (js/scene-room.js, RM_AT.seat): a log the sea wore smooth, a crate, a bucket with weed on it, a keg
    go('seats', [366, 238, 122, 30], c => {
      const DW = N('Drift', '#8c8078'), CR = N('Crate', '#7c5a3c'), BK = N('Bucket', '#56687a', { cold: true }), KG = N('Keg', '#70482e'), WE = N('Wd', '#4c7a44');
      fieldPool(c, 439, 254, 30, 3, [10, 12, 26], 0.5); for (let x = 412; x <= 467; x++) { const wob = Math.sin(x * 0.13) * 0.8, y0 = 246 + wob, y1 = 253 + wob * 0.4; for (let y = Math.round(y0); y <= y1; y++) { const k = (y - y0) / (y1 - y0), knot = Math.hypot((x - 438) / 2.4, (y - 250) / 1.5); FL.px(x, y, DW, [0.1, 0.9 - k * 1.7, 0.6], { bias: (hash2(x >> 3, y, 3221) - 0.5) * 0.7 - (knot < 1 ? 1.2 : 0) }); } }
      for (let j = -3; j <= 4; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i / 2.3, j / 4) <= 1) FL.px(412 + i, 250 + j, N('End', '#c0ac94'), [-0.7, 0.2, 0.6], { bias: Math.hypot(i / 2.3, j / 4) < 0.5 ? -0.7 : 0.5 }); for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) FL.px(458 + j * 0.8 + i, 246 - j, DW, [i ? 0.6 : -0.4, 0.3, 0.6], {});
      const box = (x, y, w, h, m) => { fieldPool(c, x, y + 1, w / 2 + 3, 2, [10, 12, 26], 0.5); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = i < 2 || i >= w - 2 || (j % 5 === 0 && j), top = j < 2; FL.px(x - w / 2 + i, y - h + j, m, top ? [0, 0.95, 0.4] : [i < w / 2 ? -0.3 : 0.3, 0, 0.8], { bias: top ? 0.9 : e ? -0.6 : (hash2(i >> 2, j >> 2, 3227) - 0.5) * 0.5 }); } };
      box(402, 256, 21, 11, CR);
      fieldPool(c, 381, 261, 12, 2, [10, 12, 26], 0.5); for (let j = 0; j < 12; j++) { const w = 6.5 + j * 0.28; for (let i = Math.ceil(-w); i <= w; i++) FL.px(381 + i, 249 + j, BK, j < 1 ? [0, 0.95, 0.4] : [i / w, 0, 0.7], { bias: j < 1 ? 0.9 : j === 9 || j === 3 ? -0.6 : 0 }); } for (let i = 0; i < 5; i++) for (let j = 0; j < 4 + (i * 3) % 5; j++) FL.px(376 + i * 2 + Math.sin(j + i) * 0.8, 249 + j, WE, [0, 0.4, 0.8], { bias: 0.3 });
      fieldPool(c, 474, 262, 12, 2, [10, 12, 26], 0.5); for (let j = 0; j < 12; j++) { const w = 7 + 2.2 * Math.sin(Math.PI * j / 11); for (let i = Math.ceil(-w); i <= w; i++) FL.px(474 + i, 250 + j, KG, j < 1 ? [0, 0.95, 0.4] : [i / w, 0, 0.7], { bias: j < 1 ? 0.9 : j === 3 || j === 9 ? -1 : (Math.abs(i) % 4 === 3 ? -0.4 : 0.1) }); }
    });
    FL.L = L0; FL.c = c0; FL.sh = s0; FL.om = o0; return (this.P = out);
  },
  show(q, id) { const p = this.pics()[id]; q.drawImage(p.c, -p.M, -p.M); },
  // the same piece on its way into the pack: smaller, turning, from where it stood to (x, y). k 0..1
  fly(q, id, k, x, y) {
    const p = this.pics()[id], [bx, by, bw, bh] = p.box, s = lerp(1, 0.14, k * k), sq = k < 0.12 ? 1 - 0.3 * Math.sin(k / 0.12 * Math.PI) : 1, cx = lerp(bx + bw / 2, x, k), cy = lerp(by + bh / 2, y, k) - 74 * 4 * k * (1 - k) * 0.7; if (k >= 1) return;
    q.save(); q.translate(Math.round(cx), Math.round(cy)); q.rotate(Math.round(k * 9) * 0.35 * (id === 'tent' ? 1 : -1)); q.imageSmoothingEnabled = false; q.drawImage(p.c, bx + p.M, by + p.M, bw, bh, Math.round(-bw / 2 * s), Math.round(-bh / 2 * s * sq), Math.max(2, Math.round(bw * s)), Math.max(2, Math.round(bh * s * sq))); q.restore();
  },
  fire(q, t, lid) {
    const [x, y] = SEA_FIRE; for (let i = 0; i < 26; i++) { const T = 0.5 + hash2(i, 1, 3181) * 0.4, u = ((t + hash2(i, 2, 3181) * T) % T) / T, X = x + (hash2(i, 3, 3181) - 0.5) * 15 * (1 - u * 0.7), Y = y + 1 - u * (9 - Math.abs(hash2(i, 3, 3181) - 0.5) * 9); q.fillStyle = u < 0.28 ? '#fff2b0' : u < 0.55 ? '#ffc04c' : u < 0.8 ? '#f07a28' : '#b03c20'; q.fillRect(Math.round(X), Math.round(Y), u < 0.6 ? 2 : 1, 2); }
    if (!lid) for (let i = 0; i < 7; i++) { const u = (t * 0.42 + i / 7) % 1, X = SEA_POT[0] + Math.sin(t * 1.1 + i * 2.3) * 3 + 5 * u * Math.sin(i * 1.7), Y = SEA_POT[1] - 9 - u * 34; q.globalAlpha = 0.34 * Math.sin(Math.PI * u); q.fillStyle = '#eef6e0'; const r = 1.5 + 3 * u; q.fillRect(Math.round(X - r), Math.round(Y - r / 2), Math.round(r * 2), Math.round(r)); q.fillRect(Math.round(X - r / 2), Math.round(Y - r), Math.round(r), Math.round(r * 2)); } q.globalAlpha = 1;
  },
  draw(q, t) { const H = this.has; if (H.seats) this.show(q, 'seats'); if (H.tent) this.show(q, 'tent'); if (H.fire) this.fire(q, t, H.lid || !H.pot); if (H.pot) this.show(q, 'pot'); if (H.pot && H.lid) this.show(q, 'lid'); if (H.fire) this.fire2(q, t); },
  fire2(q, t) { const [x, y] = SEA_FIRE; for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i / 9) % 1, X = x - 8 + ((i * 7) % 17), Y = y + 2 - u * 6; q.fillStyle = u < 0.4 ? '#ffe08c' : '#f08a30'; q.fillRect(Math.round(X), Math.round(Y), 1, 2); } },
  glow(g, t) { const f = faFlick(t, 508), H = this.has; if (H.fire) { faBlob(g, SEA_FIRE[0], SEA_FIRE[1] - 4, 24, [255, 170, 84], 0.34 * f); faBlob(g, SEA_FIRE[0], SEA_FIRE[1] - 8, 66, [255, 150, 70], 0.1 * f); } if (H.tent) faBlob(g, 600, 186, 34, [255, 200, 120], 0.13 + 0.03 * Math.sin(t * 2)); },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.seafloor = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.seafloor = {
  back(q, t) {
    // light running along the crack; grains of the sand going up over it, slowly, as if they were going home
    for (let i = 0; i < 9; i++) { const x = ((t * (16 + 5 * (i % 3)) + i * 61) % 424) - 14, w = 5 + (i % 4) * 2; for (let k = 0; k < w; k++) { const X = Math.round(x + k), y = Math.round(seaCrackY(X)); q.globalAlpha = 0.8 * Math.sin(Math.PI * k / w); q.fillStyle = '#ffffff'; if (X < 398) q.fillRect(X, y, 1, 1); } } q.globalAlpha = 1;
    for (let i = 0; i < 44; i++) { const T = 5 + hash2(i, 1, 3191) * 5, u = ((t + hash2(i, 2, 3191) * T) % T) / T, x0 = hash2(i, 3, 3191) * 400, x = x0 + 5 * Math.sin(t * 0.7 + i), y = seaCrackY(x0) - 4 - u * (50 + 70 * hash2(i, 4, 3191)); q.globalAlpha = 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.15)); faPx(q, x, y, i % 3 ? '#ffe6a4' : '#fffbe4'); } q.globalAlpha = 1;
    // the far lanterns, each going out for a moment, one after another along the line
    for (const [i, [x, y, h]] of [[404, 187, 13], [374, 190, 17], [336, 194, 22], [288, 200, 29]].entries()) if (((t * 0.8 - i * 0.35) % 5 + 5) % 5 < 0.24) { q.fillStyle = '#6c8c78'; q.fillRect(x - 1, y - h + 1, h > 20 ? 3 : 2, Math.max(2, Math.ceil(h / 7))); }
    seaNumber(q, SEA_N); if (!SeaCamp.off) SeaCamp.draw(q, t);
  },
  front(q, t) { faAsh(q, t, { seed: 3195, n: 5, near: 0.3, wind: 2, fall: -4, y0: 60, y1: AH, embers: 0 }); },
  glow(g, t) { for (let i = 0; i < 6; i++) { const x = 20 + i * 66, f = 0.85 + 0.15 * Math.sin(t * 0.9 + i * 1.3); faBlob(g, x, seaCrackY(x), 40, [255, 214, 130], 0.07 * f); } if (!SeaCamp.off) SeaCamp.glow(g, t); },
};
