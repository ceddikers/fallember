'use strict';
// AREA 5, ACT 1'S BOSS, SECOND HALF: THE WHALE'S BACK (docs/plan/76-area-5.md, section 6, and plan 77, section 2; a first painting, 2026-12-24). Not in the game yet.
// The one idea: it isn't an island. The boat's been lifted clean out of the sea and is sitting crooked on somebody's back, and a long way off the tail goes up past the stars.
// Light: the boat's lamp again, the only warm thing, low at the left; everything else is wet, dark and silver along its edges. It breathes: the sea goes down, and comes up again.
//   FIELDS.whaleback   needs js/fields-opensea.js (its sky, stars and water colours)
const WB5 = {
  hz: 146, lamp: [150, 74], crest: x => 206 - 12 - 46 * Math.exp(-Math.pow((x - 372) / 150, 2)) - 13 * Math.exp(-Math.pow((x - 560) / 90, 2)) - 2 * Math.sin(x * 0.05),
  // the harpoons still in it: where, how long, how far over, how old (0 new .. 1 rust), the ribbon's colour
  poles: [[258, 196, 58, -0.5, 0.2, 0], [300, 186, 40, 0.24, 0.9, 1], [338, 172, 66, -0.2, 0.5, 2], [392, 168, 52, 0.42, 0.7, 0], [430, 172, 74, -0.34, 0.1, 3], [478, 186, 44, 0.2, 1, 1], [516, 190, 60, -0.62, 0.6, 2], [604, 196, 50, 0.3, 0.8, 0]],
  rib: [['#e84a50', '#8c1f34'], ['#f0c45c', '#a06a24'], ['#e8ecf6', '#8a94b4'], ['#5cc0c8', '#246a7c']],
};
const wb5Breath = t => { const T = ((t % 8) + 8) % 8; return T < 4 ? 0.5 - 0.5 * Math.cos(Math.PI * T / 4) : 0.5 + 0.5 * Math.cos(Math.PI * (T - 4) / 4); };          // four seconds up, four down

function wb5Paint(S) {
  const F = FIELDS.whaleback, c = fieldCanvas(), { put } = c, base = 206, HZ = WB5.hz; flMats(); FL.begin(c, F.lit);
  const N = (n, b, q = {}) => matGet('wb5' + n, b, q), P = OSEA.sky.map(PK), Q = OSEA.sea.map(PK), xs = f => { for (let x = -c.M; x < AW + c.M; x++) f(x); };
  // ---- the sky and the sea, from higher up than before: a lot of water, all of it going away from you
  for (let y = -c.M; y < base + 8; y++) xs(x => {
    if (y < HZ) { const k = clamp((y + c.M) / (HZ + c.M), 0, 1), b = y - (30 + x * 0.17), n = 0.6 * flbNoise(x / 44 + y / 30, y / 22, 5503) + 0.4 * flbNoise(x / 17, y / 9, 5505), mw = Math.exp(-b * b / 900) * clamp((n - 0.2) * 2.1, 0, 1); put(x, y, P[clamp(Math.round(0.5 + 4.4 * Math.pow(k, 2.6) + 4 * mw + (bayer(x, y) - 0.5) * 0.95), 0, 7)]); return; }
    const d = (y - HZ) / (base - HZ), n = flbNoise(x / (24 + 60 * d), y / (1.5 + 4 * d), 5507); put(x, y, Q[clamp(Math.round(5 - 3.6 * Math.pow(d, 0.6) + (n - 0.5) * 3 + (bayer(x, y) - 0.5) * 0.8), 0, 8)]);
  });
  for (let i = 0; i < 1100; i++) { const x = hash2(i, 1, 5509) * (AW + 80) - 40, y = hash2(i, 2, 5509) * (HZ + 30) - 40, m = Math.exp(-Math.pow((y - (30 + x * 0.17)) / 26, 2)), k = hash2(i, 3, 5509), h = hash2(i, 4, 5509); if (y >= HZ - 1 || k > 0.32 + 0.66 * m) continue; put(x, y, PK(h < 0.3 ? '#f4f8ff' : h < 0.65 ? '#9db4d8' : '#6c86b4')); if (h < 0.03) for (const [i2, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i2, y + j, PK('#a8c0e4')); }
  xs(x => put(x, HZ, PK('#5688a8')));
  for (let i = 0; i < 150; i++) { const x = hash2(i, 1, 5511) * (AW + 60) - 30, d = Math.pow(hash2(i, 2, 5511), 0.8), y = HZ + 3 + d * 56, l = 1 + d * 5 * hash2(i, 3, 5511); for (let j = 0; j < l; j++) put(x + j, y, PK(hash2(i, 4, 5511) < 0.2 ? '#dce9f8' : '#5c80a8')); }
  { const cv = document.createElement('canvas'); cv.width = c.W; cv.height = 214 + c.M; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height); new Uint32Array(im.data.buffer).set(c.P.subarray(0, cv.width * cv.height)); g.putImageData(im, 0, 0); F.far = cv; }
  const before = c.P.slice();

  // ================ the whale
  const SK = N('Skin', '#46526e', { cold: true, light: '#dceaff', shadow: '#0e1230' }), SK2 = N('Skin2', '#3a4460', { cold: true, light: '#cfe0ff', shadow: '#0c1028' }), BLY = N('Belly', '#8c98b0', { cold: true }), BAR = N('Barnacle', '#a8a494', { light: '#fff6e0' }), WD = N('Wood', '#8a5c3e'), WD2 = N('Wood2', '#6c4630'), WD3 = N('Wood3', '#9c6c48'), RUST = N('Rust', '#8a4a34'), STEEL = N('Steel', '#8a98ae', { cold: true, glow: 0.5 }), BLUE = N('Blue', '#2f5f86', { cold: true }), CREAM = N('Cream', '#cfc0a0'), ROPE = N('Rope', '#b09468', { light: '#fff4d8' }), WEED = N('Weed', '#3c5c4c');
  // ---- the tail, a long way back, standing up out of the sea against the stars
  { const T0 = [548, 66], rot = -0.12, cr = Math.cos(rot), sr = Math.sin(rot); for (let y = -30; y < 170; y++) for (let x = 400; x < AW + c.M; x++) {
    const dx = x - T0[0], dy = y - T0[1], X = dx * cr + dy * sr, Y = -dx * sr + dy * cr, u = X / 104, a = Math.abs(u), top = -8 - 13 * Math.sin(Math.PI * Math.min(1, a * 0.9)) + 15 * Math.exp(-Math.pow(u / 0.085, 2)) + 34 * Math.pow(a, 3) + 1.6 * Math.sin(X * 0.4) * a, bot = 34 * Math.pow(Math.max(0, 1 - a), 1.25) + 26 * Math.pow(a, 3), sw = 9 + 21 * Math.pow(clamp((Y - 20) / 100, 0, 1), 1.5), stem = Y > 14 && Math.abs(X - 0.05 * Y) < sw, fl = a < 1 && Y >= top && Y <= bot; if (!stem && !fl) continue;
    const e = fl ? Y - top : 9, g2 = Math.sin(X * 0.55 + Y * 0.1) * 0.25, n = stem && Y > bot ? [(X - 0.05 * Y) / sw * 0.9, 0.15, 0.6] : [u * 0.3 + g2, 0.9 - e * 0.08, 0.6]; FL.px(x, y, SK2, n, { depth: 0.12, bias: 0.5 + (e < 1.6 ? 2.4 : 0) + (flbNoise(X / 7, Y / 16, 5513) - 0.5) * 1.1 + (fl && Y > bot - 1.6 && !stem ? -1.4 : 0) - 0.3 + (stem ? 1.3 * Math.exp(-Math.pow((X - 0.05 * Y + sw * 0.86) / 2, 2)) : 0) });
  } for (let i = -44; i < 52; i++) { const x = 556 + i, k = 1 - Math.abs(i) / 50, h = 9 * k * (0.6 + 0.6 * hash2(i >> 1, 1, 5515)); for (let j = 0; j < h; j++) if (hash2(x, j, 5517) < 0.8 - j / h * 0.5) put(x, 168 - j, PK(j < h * 0.4 ? '#a8c8dc' : '#6c94b0')); } }
  // ---- the back itself: from its edge against the sea, over the hump, and all the way down to you
  for (let y = 120; y < AH + c.M; y++) xs(x => {
    const top = WB5.crest(x); if (y < top) return; const sl = (WB5.crest(x + 3) - WB5.crest(x - 3)) / 6, d = y - top, fl = clamp((y - base) / 154, 0, 1), sc = 0.7 + 1.0 * fl, far = clamp(1 - (y - top) / Math.max(6, base + 6 - top), 0, 1), side = Math.pow(Math.abs(x - 330) / 370, 2.6);
    const X = (x - 330) / sc, gv = 14 + Math.log(0.5 + 1.35 * fl) * 9 - (y < base ? (base - y) * 0.13 : 0), wob = 0.42 * Math.sin(X * 0.012 + 1) + 0.16 * Math.sin(X * 0.037) - 1.1 * Math.exp(-Math.pow((x - 372) / 170, 2)) * (1 - fl), v = gv + wob, gr = v - Math.floor(v), groove = gr < (y < base ? 0.16 : 0.1), lip = gr >= 0.1 && gr < 0.24 && y >= base, big = flbNoise(X / 46, v * 0.6, 5519), sp = flbNoise(X / (y < base ? 15 : 9), v * 1.8, 5521), wet = flbNoise(x / 58, y / 10, 5523);
    FL.px(x, y, big > 0.52 ? SK : SK2, y < base ? [-sl * 0.8, 0.45 + 0.4 * far, 0.7] : [(x - 330) / 370 * 0.55, 1 - side * 0.6, 0.35], { flat: y >= base, noMark: true, bias: -0.7 + (d < 1.6 ? 2.8 : d < 3 ? 1.2 : 0) + (groove ? -1.5 : lip ? 0.8 : 0) + (sp - 0.5) * 1.3 - side * 1.1 });
    if (wet > 0.58) fieldShade(c, x, y, clamp((wet - 0.58) * 1.7, 0, 0.36), [138, 172, 206]); { const wm = clamp(1 - Math.hypot((x - 170) / 190, (y - 226) / 62), 0, 1); if (wm > 0) fieldShade(c, x, y, 0.5 * wm * (0.55 + 0.7 * wet), [255, 178, 104]); }
  });
  // old scars: long pale lines, some of them crossed
  for (const [x0, y0, x1, y1, w] of [[176, 246, 262, 232, 2], [196, 236, 214, 258, 1], [446, 300, 560, 268, 2.4], [470, 280, 496, 312, 1.4], [512, 262, 532, 296, 1.4], [70, 318, 158, 336, 2], [352, 182, 410, 176, 1], [286, 330, 330, 348, 1.6]]) { const L = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i < L; i++) { const k = i / L, ww = w * Math.sin(Math.PI * clamp(k * 0.96 + 0.02, 0, 1)), x = lerp(x0, x1, k), y = lerp(y0, y1, k) + 4 * Math.sin(k * Math.PI); for (let j = -ww; j <= ww; j++) fieldShade(c, x, y + j, j < 0 ? 0.62 : 0.4, j < 0 ? [176, 192, 214] : [122, 138, 166]); fieldShade(c, x, y + ww + 1, 0.5, [18, 22, 48]); } }
  // barnacles, in families
  for (const [X, Y, n, r] of [[222, 208, 13, 15], [310, 216, 9, 12], [462, 202, 16, 20], [586, 226, 14, 17], [596, 330, 16, 22], [40, 268, 12, 16], [372, 163, 8, 12], [120, 344, 11, 18]]) for (let i = 0; i < n; i++) { const a = hash2(i, X, 5525) * TAU, q = Math.sqrt(hash2(i, Y, 5525)) * r, x = X + Math.cos(a) * q, y = Y + Math.sin(a) * q * 0.45, R = (1.4 + 2 * hash2(i, X + Y, 5527)) * (0.75 + 0.5 * clamp((Y - 200) / 150, 0, 1)); for (let j = -R * 1.2; j <= R * 0.6; j++) { const w = R * (0.62 + 0.38 * (j + R * 1.2) / (R * 1.8)); for (let k = -w; k <= w; k++) FL.px(x + k, y + j, BAR, [k / w * 0.8, 0.5 - j / R * 0.3, 0.6], { bias: Math.round(k) % 2 ? -0.5 : 0.3 }); } for (let k = -R * 0.45; k <= R * 0.45; k++) put(x + k, y - R * 1.2, PK('#1c1e30')); fieldShade(c, x + 1, y + R * 0.8, 0.5, [10, 12, 30]); }
  for (const [x, l] of [[246, 13], [290, 9], [448, 12], [500, 15], [622, 11]]) for (let q = 0; q < 3; q++) for (let j = 0; j < l - q * 2; j++) FL.px(x + q * 3 + Math.sin(j * 0.6 + q) * 1.4, WB5.crest(x) + 3 + j, WEED, [0.2, 0.4, 0.6], { bias: 0.4 - j / l });
  // ---- the boat, sitting crooked, with its lamp still lit
  const rt = 0.13, br = Math.cos(rt), bs = Math.sin(rt), B0 = [92, 196], at = (X, Y) => [B0[0] + X * br - Y * bs, B0[1] + X * bs + Y * br];
  fieldPool(c, 96, 214, 150, 11, [4, 6, 20], 0.85);
  for (let X = -150; X < 122; X += 0.7) for (let Y = -46; Y < 20; Y += 0.7) { const u = X / 112, top = -34 - (u > 0 ? 13 * Math.pow(u, 2.2) : 0), k = (Y - top) / (16 - top), lim = 1.06 - 0.42 * k * k; if (Y < top || u > lim || k > 1) continue; const d = Y - top, pl = Math.floor(d / 6), jn = d > 5 && Math.floor((d - 0.8) / 6) !== pl, [x, y] = at(X, Y), id = hash2(Math.floor((X + pl * 17) / 24), pl, 5529); FL.px(x, y, d < 4 ? WD3 : d < 7 ? CREAM : k > 0.8 ? WD2 : BLUE, [u * 0.45 + 0.1, d < 1.4 ? 1 : 0.3 - k * 0.9, 0.7], { bias: (jn ? -1.4 : 0) + (d < 1.4 ? 1 : 0) + (id - 0.5) * 1 - k * 0.7 }); }
  const pole = (a, b, w, R) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; for (let i = 0; i <= L * 1.4; i++) for (let j = -w; j <= w; j += 0.7) FL.px(lerp(a[0], b[0], i / L / 1.4) + nx * j, lerp(a[1], b[1], i / L / 1.4) + ny * j, R, [nx * j / w, 0.2, 0.7], { bias: (flbNoise(j, i / 18, 5531) - 0.5) }); };
  { const m0 = at(24, -34), m1 = at(24, -260); pole(m0, m1, 4.2, WD3); const b0 = at(18, -92), b1 = at(-150, -100); for (let k = 0; k <= 1; k += 0.002) { const x = lerp(b0[0], b1[0], k), y = lerp(b0[1], b1[1], k), f = 7 + 2 * Math.sin(k * 30); for (let j = -f * 1.4; j < 1; j++) FL.px(x, y + j - 2, N('Sail', '#c4b496', { light: '#fff6dc' }), [0.3 * Math.cos(k * 59), 0.9 + j * 0.1, 0.5], { bias: Math.sin(k * 150 + j) > 0.55 ? -0.9 : 0 }); } pole(b0, b1, 2.4, WD3); for (const X of [-40, 78]) { const f = at(X, -36); pole(f, m1, 0.5, ROPE); } for (const y of [-70, -120]) { const a = at(24, y); for (let i = -6; i <= 6; i++) for (let j = 0; j < 4; j++) FL.px(a[0] + i, a[1] + j, ROPE, [i / 7, 0.6 - j * 0.3, 0.6], { bias: (i + j * 3) % 4 === 0 ? -0.9 : 0.1 }); } const h = at(30, -128), h2 = [WB5.lamp[0], WB5.lamp[1] - 14]; pole(h, h2, 0.8, STEEL); for (let i = 0; i < 9; i++) { const a = at(-110 + i * 26, -38), b = at(-110 + i * 26, -47); pole(a, b, 1, WD3); } pole(at(-112, -47), at(100, -50), 1.2, WD3); }
  // ---- the harpoons (nine years of them)
  for (const [x, y, l, a, old] of WB5.poles) { const ux = Math.sin(a), uy = -Math.cos(a), Y = Math.max(y, WB5.crest(x) + 4), R = old > 0.75 ? RUST : old > 0.3 ? STEEL : STEEL, len = l * (Y > 190 ? 1 : 0.86); for (let i = -2; i < len; i += 0.6) for (let j = -1.1; j <= 1.1; j += 0.6) FL.px(x + ux * i - uy * j, Y + uy * i + ux * j, i < 13 ? R : i > len - 3 ? STEEL : old > 0.6 ? WD2 : WD3, [j * 0.7, 0.2, 0.7], { bias: (i < 13 ? 0.7 - old * 0.8 : -old * 0.6) + (j < 0 ? 0.5 : -0.4) }); for (let k = -4; k <= 4; k++) fieldShade(c, x + k, Y + 1 + (Math.abs(k) < 3 ? 1 : 0), 0.7, [10, 12, 30]); for (let q = 0; q < 3; q++) put(x + ux * (13 + q) + 1, Y + uy * (13 + q), PK('#d8c49a')); }
  { const cv = document.createElement('canvas'); cv.width = c.W; cv.height = 214 + c.M; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height), Z = new Uint32Array(im.data.buffer); for (let y = -c.M; y < 214; y++) xs(x => { const i = (y + c.M) * c.W + x + c.M, d = Math.hypot((x - 300) / 420, (y - 220) / 260), a = clamp((d - 0.66) * 0.95, 0, 0.58); if (c.P[i] !== before[i]) { if (a > 0.03) fieldShade(c, x, y, a, [4, 6, 16]); Z[i] = c.P[i]; } else if (a > 0.03) Z[i] = ((Math.floor(clamp(a, 0, 1) * 8 + bayer(x, y)) / 8 * 255) << 24 | 16 << 16 | 6 << 8 | 4) >>> 0; }); g.putImageData(im, 0, 0); F.near = cv; }
  for (let y = 214; y < AH + c.M; y++) xs(x => { const d = Math.hypot((x - 300) / 420, (y - 220) / 260), a = clamp((d - 0.66) * 0.95, 0, 0.58); if (a > 0.03) fieldShade(c, x, y, a, [4, 6, 16]); });
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = [{ x: WB5.lamp[0], y: WB5.lamp[1], r: 190, col: [255, 186, 110], a: 0.55 }, { x: 250, y: 246, r: 260, ry: 0.42, col: [255, 200, 140], a: 0.32 }, { x: 440, y: 246, r: 260, ry: 0.42, col: [180, 208, 255], a: 0.3 }];
  S.bg = c.done(); S.front = fieldCanvas().done();
}
FIELDS.whaleback = {
  name: "The Whale's Back", sun: { x: 420, y: 90 }, sunCol: [110, 130, 170], amb: [0.52, 0.6, 0.8], lanterns: [], paint: wb5Paint,
  lit: { key: { dir: [0.35, 0.8, 0.5], col: [176, 204, 255], k: 0.42 }, sky: [104, 134, 188], ground: [54, 62, 100], amb: 0.66, tint: 0.55, haze: [30, 48, 84], shadowCol: [6, 8, 24], shadowA: 0.45, shadowFrom: [150, 70],
    points: [{ x: 150, y: 74, fy: 236, r: 270, col: [255, 178, 98], k: 1.2, z: 26 }] },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.whaleback = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.whaleback = {
  back(q, t) {
    const F = FIELDS.whaleback; if (!F.far) return; const br = wb5Breath(t), up = Math.round(5 * br);
    q.save(); q.beginPath(); q.rect(-40, -Stage.M, AW + 80, 214 + Stage.M); q.clip(); q.drawImage(F.far, -Stage.M, -Stage.M + up);
    for (let i = 0; i < 60; i++) { const d = hash2(i, 2, 5541), y = WB5.hz + 4 + d * 54 + up, n = Math.sin(t * (0.8 + hash2(i, 3, 5541)) + i * 2.3); if (n < 0.2) continue; q.globalAlpha = 0.7 * n; q.fillStyle = i % 5 ? '#4a6e98' : '#b8d0ec'; q.fillRect(Math.round(hash2(i, 1, 5541) * AW + 6 * Math.sin(t * 0.4 + i)), Math.round(y), Math.round(2 + 7 * d), 1); } q.globalAlpha = 1; q.restore();
    q.drawImage(F.near, -Stage.M, -Stage.M);
    // water still running off: down from the tail, and down the grooves
    for (let i = 0; i < 26; i++) { const u = ((t * (0.5 + 0.3 * hash2(i, 1, 5543)) + hash2(i, 2, 5543)) % 1), a = hash2(i, 3, 5543) * 2 - 1, x = 548 + a * 96, y0 = 62 + 26 * Math.pow(Math.abs(a), 2) + 14 * (1 - Math.abs(a)) - a * 12, y = y0 + u * u * (160 - y0); q.globalAlpha = 0.75 * (1 - u); q.fillStyle = i % 3 ? '#8fb4d4' : '#e0f0ff'; q.fillRect(Math.round(x), Math.round(y), 1, 2 + Math.round(3 * u)); }
    for (let i = 0; i < 34; i++) { const u = ((t * 0.34 + hash2(i, 2, 5545)) % 1), x0 = 180 + hash2(i, 1, 5545) * 440, top = WB5.crest(x0), y = top + 2 + u * (206 - top + 4), x = x0 + (x0 - 372) * 0.1 * u; q.globalAlpha = 0.6 * Math.sin(Math.PI * u); q.fillStyle = i % 3 ? '#a8c4e0' : '#eef6ff'; q.fillRect(Math.round(x), Math.round(y), 1, 3); } q.globalAlpha = 1;
    // a ribbon on every harpoon
    for (const [x, y, l, a, old, k] of WB5.poles) { const Y = Math.max(y, WB5.crest(x) + 4), n = Math.round(19 - 7 * old), C = WB5.rib[k], bx = x + Math.sin(a) * 15, by = Y - Math.cos(a) * 15; q.fillStyle = C[1]; q.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 3, 4);
      for (const s of [1, 0]) for (let i = 0; i < n - s * 5; i++) { const w = i / n, yy = by + s * 3 + i * (0.12 + 0.34 * s) + (0.6 + 2.6 * w) * Math.sin(t * 3.4 - i * 0.34 + x + s * 1.4), turn = Math.cos(t * 3.4 - i * 0.34 + x + s * 1.4) > 0.2; q.fillStyle = turn ? C[0] : C[1]; q.fillRect(Math.round(bx + 1 + i), Math.round(yy), 1, i > n - s * 5 - 3 ? 1 : 2); } }
    // the lamp, hanging true
    const [lx, ly] = WB5.lamp, sw = Math.round(1.4 * Math.sin(t * 1.1)), box = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(lx + sw + x, ly + y, w, h); }; for (let j = 0; j < 7; j++) faPx(q, lx + sw * j / 7, ly - 14 + j, '#8a94a8'); box(-3, -9, 7, 2, '#2a2430'); box(-5, -7, 11, 2, '#5a4638'); box(-5, -7, 5, 1, '#c49440'); box(-4, -5, 9, 10, '#ffb050'); box(-3, -4, 7, 8, '#ffd890'); box(-1, -2, 3, 5, '#fffbe4'); box(-5, -5, 1, 10, '#4a3a34'); box(5, -5, 1, 10, '#2a2430'); box(-5, 5, 11, 2, '#6a5040');
  },
  glow(g, t) { const [x, y] = WB5.lamp, f = faFlick(t, 3); faBlob(g, x, y, 22, [255, 206, 130], 0.42 * f); faBlob(g, x, y, 96, [255, 176, 96], 0.14 * f); },
};
