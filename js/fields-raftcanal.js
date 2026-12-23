'use strict';
// AREA 5, ACT 2'S BOSS: BETWEEN THE FLAGSHIPS (docs/plan/76-area-5.md, section 6; a first painting, 2026-12-24). Not in the game yet: only the test pages load it.
// The one idea: two warships have been pointing every gun they've got at each other for nine years, close enough to pass the salt, and you're standing in between.
// Red is hers, on the left, and blue is his, on the right. Everything runs to one point far down the canal, where the rest of the Raft is getting on with its evening.
//   FIELDS.raftcanal
const RC5 = { vx: 320, vy: 150, wl: 104, top: 214, end: 72, lamps: [[212, 92], [428, 92], [64, 40], [576, 40]], sky: ['#070a1c', '#0b1028', '#121a38', '#1e2648', '#342f52', '#523a54', '#744a50', '#96604c'], port: 0.00118 };
// a point of a ship's side, from a point of the screen: how far along it is (even steps of the ship), how high up it is (0 the water .. 1 the rail)
const rcSide = (x, y) => { const d = Math.abs(x - RC5.vx), k = d / 336; return { d, k, z: 1 / Math.max(1, d), h: (RC5.wl - (y - RC5.vy) / k) / (RC5.wl + RC5.top) }; };
const rcY = (x, h) => RC5.vy + (RC5.wl - h * (RC5.wl + RC5.top)) * Math.abs(x - RC5.vx) / 336;
const rcX = (side, z) => RC5.vx + side / z;
// where the gun ports are: along the ship and up it
const rcPorts = () => { const L = []; for (const s of [-1, 1]) for (const [r, h] of [[0, 0.4], [1, 0.66]]) for (let i = 0; i < 9; i++) { const z = 0.0031 + (i + 0.5 * r) * RC5.port; if (1 / z < RC5.end + 6) continue; const x = rcX(s, z), k = Math.abs(x - RC5.vx) / 336; L.push({ s, x, y: rcY(x, h), k, i, r }); } return L.sort((a, b) => a.k - b.k); };

function rcPaint(S) {
  const F = FIELDS.raftcanal, c = fieldCanvas(), { put } = c, base = 206; flMats(); FL.begin(c, F.lit);
  const N = (n, b, q = {}) => matGet('rc5' + n, b, q), P = RC5.sky.map(PK), xs = f => { for (let x = -c.M; x < AW + c.M; x++) f(x); };
  const RED = N('Red', '#a8342e', { light: '#ffcf9a' }), RED2 = N('Red2', '#7c2428', { light: '#ffb890' }), BLU = N('Blue', '#2f5a96', { light: '#d8ecff' }), BLU2 = N('Blue2', '#24406e', { light: '#c8e0ff' }), OCH = N('Ochre', '#c89040', { light: '#fff0b8' }), CRM = N('Cream', '#cfc6b0', { light: '#fffaf0' }), WD = N('Wood', '#7c5438'), WD2 = N('Wood2', '#664430'), WD3 = N('Wood3', '#946846'), BLK = N('Black', '#262634', { cold: true }), IRON = N('Iron', '#4a4e5c', { cold: true }), GOLD = N('Gold', '#d0a040', { light: '#fff4c0', glow: 0.5 }), ROPE = N('Rope', '#ab8e60', { light: '#fff0cc' });
  // ---- the night, warm low down, and the rest of the Raft at the far end
  for (let y = -c.M; y < base + 6; y++) xs(x => { const k = clamp((y + c.M) / 170, 0, 1), n = 0.6 * flbNoise(x / 70 + y / 40, y / 13, 5603) + 0.4 * flbNoise(x / 24, y / 7, 5605); put(x, y, P[clamp(Math.round(-0.3 + 7.2 * Math.pow(k, 1.8) + (n - 0.5) * 2.4 * k + (bayer(x, y) - 0.5) * 0.95), 0, 7)]); });
  for (let i = 0; i < 240; i++) { const x = hash2(i, 1, 5607) * (AW + 60) - 30, y = hash2(i, 2, 5607) * 106 - 16, k = hash2(i, 3, 5607); if (k > 1.1 - y / 110) continue; put(x, y, PK(k < 0.14 ? '#f4f8ff' : k < 0.5 ? '#8ea2ca' : '#56688e')); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const h = q => hash2(i, q, 5611 + r * 7), X = 244 + (i + h(1)) / 9 * 152, Y = 148 + r * 7, R = [RED, OCH, BLU, CRM][Math.floor(h(2) * 4)], mh = 18 + 24 * h(3) + r * 5, w = 6 + 5 * h(4) + r * 2, dp = 0.6 - r * 0.17; for (let j = 0; j < mh; j++) { FL.px(X, Y - j, WD, [0, 0, 1], { depth: dp }); const ww = (1 - j / mh) * w; if (h(5) < 0.75) for (let q = 1; q < ww; q++) FL.px(X + (h(6) < 0.5 ? -q : q), Y - j - 3, R, [0.3 * Math.sin(q), 0.3, 0.7], { depth: dp, bias: hash2(q >> 2, j >> 2, i) < 0.2 ? -0.8 : 0 }); } for (let q = -w; q <= w; q++) for (let j = 0; j < 5 + r; j++) FL.px(X + q, Y + j, WD2, [q / w * 0.5, j < 1 ? 0.8 : 0, 0.7], { depth: dp }); for (let q = 0; q < 3; q++) if (h(10 + q) < 0.8) put(X + (h(20 + q) - 0.5) * w * 1.4, Y + 1 - h(30 + q) * 6, PK(h(40 + q) < 0.4 ? '#fff0b4' : '#ffb45c')); }
  // ---- the water of the canal
  const water = (x, y) => { const n = flbNoise(x / 18, y / 1.5, 5613), d = clamp((y - 166) / 190, 0, 1), s = clamp((Math.abs(x - 320) - 70 - d * 160) / 160, 0, 1); put(x, y, PK(n > 0.78 ? (x < 320 ? '#6a3038' : '#34508a') : n > 0.6 ? (x < 320 ? '#3a1c30' : '#1c2c5a') : n > 0.34 ? '#10142c' : '#080a1c')); if (n > 0.84 && hash2(x >> 1, y, 5615) < 0.35) put(x, y, PK('#ffb868')); };
  for (let y = 168; y < AH + c.M; y++) xs(x => water(x, y));

  // ================ the two ships
  for (const s of [-1, 1]) {
    const A = s < 0 ? RED : BLU, B = s < 0 ? RED2 : BLU2, T = s < 0 ? OCH : CRM;
    for (let y = -c.M; y < 262; y++) for (let x = s < 0 ? -c.M : RC5.vx + RC5.end; x < (s < 0 ? RC5.vx - RC5.end : AW + c.M); x++) {
      const q = rcSide(x, y); if (q.h < 0 || q.h > 1) continue; const px = 1 / (q.k * (RC5.wl + RC5.top)), row = q.h * 30, rf = row - Math.floor(row), jn = rf < 30 * px * 0.9, bt = Math.floor(q.z / 0.0007 + Math.floor(row) * 0.5), id = hash2(bt, Math.floor(row), 5617 + s), dep = clamp((1 - q.k) * 0.3 - 0.05, 0, 0.3);
      let R = id < 0.5 ? A : B, b = (jn ? -1.3 : 0) + (id - 0.5) * 0.9, n = [-s * 0.55, 0, 0.7]; const at = (a, w) => Math.abs(q.h - a) < w;
      if (q.h < 0.1) { R = BLK; b -= 0.4 + (0.1 - q.h) * 6; if (flbNoise(q.z * 9000, y / 6, 5619) > 0.58) { R = N('Weed', '#38544a'); } } else if (at(0.4, 0.072) || at(0.66, 0.072)) { R = T; } if (at(0.4, 0.006) && 0) b += 1;
      for (const e of [0.318, 0.482, 0.578, 0.742, 0.9]) { if (q.h > e && q.h < e + 0.014) { R = e === 0.9 ? GOLD : WD3; n = [-s * 0.3, 0.9, 0.5]; b = 0.7; } else if (q.h <= e && q.h > e - 0.018) b -= 1.2; }
      if (q.h > 0.985) { R = WD3; n = [0, 1, 0.4]; b = 1.2; } else if (q.h > 0.915) { const ps = (q.z / 0.00034) % 1; if (ps > 0.46) continue; R = T; b = ps < 0.14 ? 0.8 : -0.2; }
      FL.px(x, y, R, n, { depth: dep, bias: b + 0.1 });
    }
    // the far end of it: the corner of the stern, all gold
    { const x0 = RC5.vx + s * RC5.end; for (let y = Math.floor(rcY(x0, 1)) - 2; y < rcY(x0, 0); y++) for (let i = 0; i < 5; i++) FL.px(x0 + s * (i - 3), y, (y % 9) < 2 ? GOLD : i < 2 ? B : A, [-s * (0.8 - i * 0.3), 0.2, 0.6], { bias: i < 2 ? -1 : 0.4, depth: 0.2 }); }
    // its masts and what is tied to them, going up out of the picture
    for (const [z, w] of [[0.0042, 5], [0.0074, 3.2]]) { const x = rcX(s, z) + s * 12, y1 = rcY(rcX(s, z), 1); for (let y = -c.M; y < y1 + 2; y++) for (let i = -w; i <= w; i++) FL.px(x + i, y, WD3, [i / w * 0.95, 0, 0.5], { bias: (y % 17 < 2 ? -0.9 : 0) + (flbNoise(i, y / 20, 5621) - 0.5), depth: 0.1 }); for (const e of [-1, 0, 1, 2]) { const X1 = rcX(s, z + e * 0.0005) , Y1 = rcY(X1, 0.98), L = 160; for (let i = 0; i < L; i++) { const k = i / L; FL.px(lerp(X1, x, k), lerp(Y1, -40, k), ROPE, [0, 0, 1], { bias: (i % 5 < 2 ? -1.4 : -0.6) }); } } }
    // his flag and hers, hanging off the back
    { const fx = RC5.vx + s * (RC5.end + 4), fy = rcY(RC5.vx + s * RC5.end, 1) - 34; for (let j = 0; j < 40; j++) FL.px(fx, fy + j - 4, WD3, [0, 0, 1], {}); for (let i = 0; i < 26; i++) for (let j = 0; j < 17; j++) { const v = j + 1.6 * Math.sin(i * 0.45); const R = Math.hypot(i - 12, j - 8) < 4.4 ? T : A; FL.px(fx - s * (i + 1), fy + v, R, [Math.sin(i * 0.45) * 0.5, 0.2, 0.7], { bias: j < 1 ? 0.6 : 0 }); } }
  }
  // ---- every gun they've got (the lids, the holes and the iron; they run out in play)
  for (const g of rcPorts()) { const w = Math.max(2, 15 * g.k), h = Math.max(2, 21 * g.k), T = g.s < 0 ? RED : BLU; for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) put(g.x + i, g.y + j, PK(Math.abs(i) > w - 1 || Math.abs(j) > h - 1 ? '#2c1c20' : '#0a0810')); for (let j = 0; j < h * 0.85; j++) for (let i = -w; i <= w; i++) FL.px(g.x + i + g.s * -1 * j * 0.3, g.y - h - 1 - j, T, [0, -0.2, 0.8], { bias: j < 1 ? -1 : j > h * 0.85 - 1.5 ? 1 : -0.3 }); }
  // ---- the pontoon: boards on barrels, tied to both of them
  const edge = y => 206 - (y - base) * 0.98, sc = y => 0.62 + 1.1 * clamp((y - base) / 154, 0, 1.1), rowOf = v => Math.log(0.5 + 1.35 * clamp((v - 206) / 168, 0, 1.1)) * 11.6;
  for (let y = base; y < AH + c.M; y++) { const v = rowOf(y), rw = Math.floor(v), ln = Math.floor(rowOf(y - 1)) !== rw, s = sc(y), e0 = 104 - (y - base) * 0.92 + 3 * (hash2(rw, 1, 5623) - 0.5) * s, e1 = 536 + (y - base) * 0.92 + 3 * (hash2(rw, 2, 5623) - 0.5) * s; xs(x => {
    if (x < e0 || x > e1) { const g = Math.min(Math.abs(x - e0), Math.abs(x - e1)); if (g < 15 * s && g > 0) { const u = ((y * 1.0 + (x < 320 ? 0 : 9)) / (22 * s)) % 1, r = Math.sin(u * Math.PI); if (g < 13 * s * r) FL.px(x, y, g < 2 ? BLK : (Math.floor(g / 3 / s) % 2 ? WD2 : WD), [x < 320 ? -0.7 : 0.7, 0.4 - g / 20, 0.5], { bias: -0.9 + (u < 0.12 || u > 0.88 ? -1 : 0) }); } return; }
    if (ln) { put(x, y, PK('#17111c')); return; } const X = (x - 320) / s + 900 + hash2(rw, 4, 5625) * 130, W = 118, col = Math.floor(X / W), fx = X - col * W, id = hash2(col, rw, 5627), seam = fx < 1.2 / s, peg = (Math.abs(fx - 6) < 1 / s || Math.abs(fx - W + 6) < 1 / s) && Math.abs(v - rw - 0.5) < 0.13, gr = flbNoise(X / 30, rw * 7 + (v - rw) * 3, 5629), wet = flbNoise(x / 70, y / 15, 5631), near = Math.min(x - e0, e1 - x);
    FL.px(x, y, id < 0.42 ? WD : id < 0.74 ? WD2 : WD3, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.65 + (seam ? -1.7 : 0) + (peg ? 1.5 : 0) + (id - 0.5) * 1.1 + (gr - 0.5) * 1.5 + (near < 4 * s ? 1.1 : 0) }); if (wet > 0.6) fieldShade(c, x, y, clamp((wet - 0.6) * 1.5, 0, 0.3), x < 320 ? [168, 96, 92] : [96, 128, 188]); }); }
  // a painted line down the middle, very worn, that neither of them has ever crossed
  for (let y = base + 3; y < AH + c.M; y++) { const s = sc(y); for (let i = -4 * s; i <= 4 * s; i++) { const n = flbNoise(i * 0.7, y / 3.4, 5633); if (n > 0.5) fieldShade(c, 320 + i, y, 0.62 * (n - 0.2), [226, 216, 190]); } }
  // ropes from the posts to the ships
  for (const [X, Y, x1, y1] of [[122, 214, 92, 176], [518, 214, 548, 176], [74, 262, 10, 208], [566, 262, 630, 208]]) { for (let k = 0; k <= 1; k += 0.006) { const x = lerp(X, x1, k), y = lerp(Y - 8, y1, k) + 11 * 4 * k * (1 - k); for (let j = 0; j < 2; j++) FL.px(x, y + j, ROPE, [0, 0.6 - j, 0.6], { bias: Math.floor(k * 60) % 3 === 0 ? -1 : 0.2 }); } const s = sc(Y); fieldPool(c, X, Y + 3 * s, 11 * s, 3 * s, [8, 6, 18], 0.6); for (let j = -13 * s; j < 3 * s; j++) for (let i = -4 * s; i <= 4 * s; i++) FL.px(X + i, Y + j, IRON, [i / 5 / s, j < -11 * s ? 1 : 0, 0.6], { bias: j < -11 * s ? 0.8 : 0 }); }
  // the salt: a small table between the two ships, laid for two, that has never once been used
  { const T = [320, 208]; fieldPool(c, T[0], 219, 26, 4, [8, 6, 18], 0.6); for (let i = -19; i <= 19; i++) for (let j = 0; j < 5; j++) FL.px(T[0] + i, T[1] - 14 + j, CRM, [0, j < 2 ? 1 : 0, 0.6], { bias: j < 2 ? 0.7 : Math.sin(i * 0.9) * 0.6 }); for (const X of [-14, 14]) for (let y = 199; y < 218; y++) for (let i = 0; i < 2; i++) FL.px(T[0] + X + i, y, WD, [i ? 0.5 : -0.5, 0, 0.7], {}); for (const [X, C] of [[-12, RED], [12, BLU]]) for (let i = -4; i <= 4; i++) for (let j = 0; j < 2; j++) FL.px(T[0] + X + i, T[1] - 16 + j, C, [0, 0.9, 0.5], {}); for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) put(T[0] - 1 + i, T[1] - 20 + j, PK(j < 2 ? '#c8a050' : i < 1 ? '#ffffff' : '#c8ccdc')); }
  fieldFinish(c, 'raftcanal'); for (let y = -c.M; y < AH + c.M; y++) xs(x => { const d = Math.hypot((x - 320) / 430, (y - 220) / 260), a = clamp((d - 0.7) * 0.9, 0, 0.5); if (a > 0.03) fieldShade(c, x, y, a, [7, 6, 18]); });
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = RC5.lamps.map(([x, y], i) => ({ x, y, r: i < 2 ? 120 : 170, col: [255, 188, 112], a: 0.42 })).concat([{ x: 320, y: 254, r: 320, ry: 0.42, col: [255, 208, 150], a: 0.38 }]);
  S.bg = c.done(); S.front = fieldCanvas().done();
}
FIELDS.raftcanal = {
  name: 'Between the Flagships', sun: { x: 320, y: 150 }, sunCol: [170, 120, 90], amb: [0.58, 0.55, 0.7], lanterns: [], paint: rcPaint,
  lit: { key: { dir: [0, 0.8, 0.6], col: [255, 200, 140], k: 0.42 }, sky: [108, 112, 156], ground: [100, 76, 84], amb: 0.7, tint: 0.55, haze: [70, 54, 78], shadowCol: [10, 8, 24], shadowA: 0.45, shadowFrom: [320, 90],
    points: RC5.lamps.map(([x, y], i) => ({ x, y, fy: i < 2 ? 214 : 236, r: i < 2 ? 110 : 190, col: [255, 184, 104], k: i < 2 ? 0.8 : 0.95, z: 26 })) },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.raftcanal = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.raftcanal = {
  back(q, t) {
    // the guns: all of one side, then all of the other, out and back in, as they have every evening
    for (const g of rcPorts()) { const T = ((t + (g.s < 0 ? 0 : 6) - g.i * 0.09) % 12 + 12) % 12, u = Math.max(0.24, Math.min(smooth(clamp(T / 0.5, 0, 1)), 1 - smooth(clamp((T - 5.4) / 0.9, 0, 1)))), L = 21 * g.k * u, r = Math.max(1, 6.4 * g.k), dir = -g.s; for (let i = 0; i < L; i++) { const m = i > L - 3 * g.k - 1, rr = Math.round(m ? r + 1 : r * (1 - 0.1 * i / L)), x = Math.round(g.x + dir * i), y = Math.round(g.y + i * 0.1); q.fillStyle = '#16161f'; q.fillRect(x, y - rr, 1, rr * 2 + 1); q.fillStyle = m ? '#6a6e80' : '#3c3e4e'; q.fillRect(x, y - rr, 1, Math.max(1, Math.round(rr * 0.7))); q.fillStyle = m ? '#c8ccd8' : '#7a7e92'; q.fillRect(x, y - rr + 1, 1, 1); } }
    // the crews, leaning over to look at you
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = 0.0034 + i * 0.00112 + 0.0003 * hash2(i, s + 2, 5641), x = rcX(s, z), k = Math.abs(x - RC5.vx) / 336; if (Math.abs(x - RC5.vx) < RC5.end + 8) continue; const T = (t * 0.32 + hash2(i, s + 5, 5643)) % 1, up = Math.min(smooth(clamp(T / 0.08, 0, 1)), 1 - smooth(clamp((T - 0.66) / 0.08, 0, 1))), w = Math.max(2, Math.round(7 * k)), h = Math.round(12 * k * up), y = Math.round(rcY(x, 0.99)); if (h < 1) continue; const X = Math.round(x), C = s < 0 ? ['#7c2428', '#c04a3c'] : ['#24406e', '#4a78b8'], sk = ['#c88a64', '#8a5a40', '#e0b08c'][i % 3];
      q.fillStyle = sk; q.fillRect(X - w + 1, y - Math.round(h * 0.6), w * 2 - 2, Math.round(h * 0.6)); q.fillStyle = C[0]; q.fillRect(X - w, y - h, w * 2, Math.max(1, Math.round(h * 0.45))); q.fillStyle = C[1]; q.fillRect(X - w, y - h, w * 2, 1); if (h > 5) { q.fillStyle = '#1a1016'; q.fillRect(X - 2, y - Math.round(h * 0.35), 1, 1); q.fillRect(X + 1, y - Math.round(h * 0.35), 1, 1); } }
    // signal flags strung from one to the other: they've been insulting each other in code
    { const a = [156, 4], b = [484, 4], n = 15, C = ['#c04a3c', '#e8dcc0', '#3a68a8', '#d8a040']; q.fillStyle = '#4a3c40'; for (let i = 0; i <= 328; i++) { const k = i / 328; q.fillRect(a[0] + i, Math.round(a[1] + 30 * 4 * k * (1 - k)), 1, 1); } for (let i = 1; i < n; i++) { const k = i / n, x = a[0] + 328 * k, y = a[1] + 30 * 4 * k * (1 - k), c1 = C[(i * 3) % 4], c2 = C[(i * 3 + 1 + (i % 2)) % 4]; for (let j = 0; j < 11; j++) { const o = Math.round(1.6 * (j / 11) * Math.sin(t * 2.4 + i * 1.7 - j * 0.3)); q.fillStyle = i % 3 === 0 ? (j < 5 ? c1 : c2) : c1; q.fillRect(Math.round(x - 5 + o), Math.round(y + 1 + j), 11, 1); if (i % 3 === 1) { q.fillStyle = c2; q.fillRect(Math.round(x - 1 + o), Math.round(y + 1 + j), 3, 1); } if (i % 3 === 2 && j > 2 && j < 8) { q.fillStyle = c2; q.fillRect(Math.round(x - 3 + o), Math.round(y + 1 + j), 6, 1); } } } }
    // lamps on the water, broken up
    for (let i = 0; i < 50; i++) { const s = i % 2 ? 1 : -1, y = 216 + 140 * hash2(i, 2, 5645), x = 320 + s * (222 + (y - 206) * 0.92 + 8 + 90 * hash2(i, 1, 5645)), n = Math.sin(t * (1.2 + hash2(i, 3, 5645)) + i); if (n < 0.1) continue; q.globalAlpha = 0.75 * n; q.fillStyle = i % 5 < 2 ? '#ffc67c' : s < 0 ? '#b0504a' : '#5a86c8'; q.fillRect(Math.round(x + Math.sin(t + i)), Math.round(y), 2 + (i % 5), 1); } q.globalAlpha = 1;
    for (const [i, [x, y]] of RC5.lamps.entries()) { const k = i < 2 ? 0.8 : 1.5, sw = Math.round(1.5 * k * Math.sin(t * 1.1 + i)), box = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x + sw + a * k), Math.round(y + b * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); }; for (let j = 0; j < 9 * k; j++) faPx(q, x + sw * j / 9 / k, y - 15 * k + j, '#6a5a50'); box(-4, -7, 8, 2, '#8a6430'); box(-3, -5, 7, 9, '#ffb050'); box(-2, -4, 5, 7, '#ffd890'); box(-1, -2, 2, 4, '#fffbe4'); box(-4, 4, 8, 2, '#6a4a28'); }
  },
  glow(g, t) { for (const [i, [x, y]] of RC5.lamps.entries()) { const f = faFlick(t, i * 7), k = i < 2 ? 1 : 1.7; faBlob(g, x, y, 17 * k, [255, 206, 130], 0.36 * f); faBlob(g, x, y, 60 * k, [255, 176, 96], 0.12 * f); } },
};
