'use strict';
// AREA 5, ACT 3: THE LAMP ROOM (docs/plan/76-area-5.md, sections 2 and 6; a first painting, 2026-12-24). Not in the game yet: only the test pages load it.
// The one idea: the lens. It's taller than the screen, it turns, and there's nothing in it. Somebody has polished it every day for nine years.
// Light: two brass lamps on the wall, warm and low; the lens holds what light there is, green and white, and passes it over the floor as it goes round.
//   FIELDS.lamproom   the round floor at the top of the lighthouse, windows all the way round, the sea and its small lights outside
const LRM = {
  X: 320, cy: 104, R: 74, N: 60, hz: 126, glass: ['#071a20', '#0c2a2e', '#14423f', '#205f56', '#36877a', '#62b49a', '#a4e0c4', '#e4fff0'], brass: ['#3a2418', '#6a4422', '#a87434', '#dcae5a', '#fff0b8'],
  sky: ['#04061a', '#070b24', '#0c1430', '#13203f', '#1d304f', '#2a4460'], lamps: [[104, 118], [536, 118]],
};
// how wide the lens is at a height: a belly of round panes, and prisms closing in above and below it like a beehive
const lrW = y => { const d = y - LRM.cy; return d < -46 ? LRM.R * Math.pow(clamp(1 - Math.pow((-46 - d) / 74, 1.7), 0, 1), 0.5) * 0.97 : d > 46 ? LRM.R * (1 - 0.24 * Math.pow((d - 46) / 34, 1.5)) * 0.97 : LRM.R; };
// the lens turned by k (0..1: one pane's width), painted once for each of its steps
function lrLens(k) {
  const W = LRM.R * 2 + 10, H = 206, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), P = new Uint32Array(im.data.buffer), G = LRM.glass.map(PK), B = LRM.brass.map(PK), Q = Math.PI / 3, th = k * Q;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - W / 2 + 0.5, w = lrW(y); if (w < 2 || Math.abs(X) > w) continue; const f = Math.asin(X / w), a = ((f - th) % Q + Q * 1.5) % Q - Q / 2, d = y - LRM.cy, rib = Math.abs(Math.abs(a) - Q / 2) * w * Math.cos(f), edge = Math.abs(X) / w, dz = bayer(x, y) - 0.5; let v, brass = false;
    if (y > 184) continue;
    if (Math.abs(Math.abs(d) - 46) < 2.4) { brass = true; v = 2.2 - (Math.abs(d) - 46) * Math.sign(d) * -0.5 + 1.4 * Math.exp(-Math.pow((X + w * 0.4) / 12, 2)); }
    else if (rib < 1.7) { brass = true; v = 1.6 + 1.6 * Math.cos(f) - edge; }
    else if (Math.abs(d) < 46) {          // the round panes: rings inside rings, each a slope of its own, a clear eye in the middle
      const r = Math.hypot(a * w * 1.02, d), n = r < 11 ? 0 : 1 + Math.floor((r - 11) / 5.4), t = r < 11 ? r / 11 : ((r - 11) % 5.4) / 5.4, up = -d / (r + 1), sd = -Math.sin(a) * w / (r + 1), face = Math.pow(Math.max(0, Math.cos(f - 0.0) * Math.cos(a * 1.0)), 3);
      v = n === 0 ? 3.2 + 2.6 * Math.exp(-Math.pow((a * w + 4) / 4, 2) - Math.pow((d + 4) / 4, 2)) + 1.4 * face : 1.1 + t * 2.4 + 0.9 * up + 0.5 * sd + 1.5 * face * (0.5 + 0.5 * Math.cos(n * 2.1 + f * 3)) - (t < 0.18 ? 1.3 : 0); if (t > 0.84 && n) v += 1.7 * (0.35 + 0.65 * Math.max(0, up)) * Math.cos(f); }
    else { const p = Math.abs(d) - 46, n = Math.floor(p / 6.6), t = (p % 6.6) / 6.6; v = 0.8 + 2.6 * (1 - t) + 0.9 * Math.sin(f * 5 + n * 1.3) + (t < 0.2 ? 1.7 * Math.cos(f) : 0) - (t > 0.86 ? 1.6 : 0) + 1.2 * Math.exp(-Math.pow((f + 0.5) / 0.16, 2)); }
    v += -1.9 * Math.pow(edge, 4) + (edge > 0.965 ? 2.4 : 0) + dz * 0.8; P[y * W + x] = brass ? B[clamp(Math.round(v), 0, 4)] : G[clamp(Math.round(v), 0, 7)];
  }
  g.putImageData(im, 0, 0); return cv;
}
const lrFloor = (x, y) => { const Z = 1 / (y - 60), wx = (x - 320) * Z / 1.66, wz = (Z - 0.00504) * 920 / 1.66; return [Math.hypot(wx, wz), Math.atan2(wz, wx), wx, wz]; };

function lrPaint(S) {
  const F = FIELDS.lamproom, c = fieldCanvas(), { put } = c, base = 206, HZ = LRM.hz; flMats(); FL.begin(c, F.lit);
  const N = (n, b, q = {}) => matGet('lrm' + n, b, q), P = LRM.sky.map(PK), xs = f => { for (let x = -c.M; x < AW + c.M; x++) f(x); };
  const WHT = N('White', '#a8aab2', { light: '#fffaf0' }), PLS = N('Plaster', '#8e8f9c', { light: '#fff6e4' }), BR = N('Brass', '#b88436', { light: '#fff2bc', glow: 0.5 }), STN = N('Stone', '#8a8a98', { light: '#fff8e8' }), STN2 = N('Stone2', '#76788a'), GRN = N('Green', '#2c5c58', { light: '#c8f4dc' }), DRK = N('Dark', '#3a3e54'), WD = N('Wood', '#704a32'), RED = N('Red', '#8c3434'), IRON = N('Iron', '#444a5e', { cold: true }), GLS = N('Glass', '#3a7c70', { light: '#e4fff0', glow: 0.5 });
  // ---- outside: the night, the edge of the sea at the height of your eyes, and every boat there is, very small
  for (let y = -c.M; y < 172; y++) xs(x => { if (y < HZ) { const k = clamp((y + c.M) / (HZ + c.M), 0, 1), n = flbNoise(x / 50 + y / 30, y / 16, 5403); put(x, y, P[clamp(Math.round(4.6 * Math.pow(k, 1.6) + (n - 0.5) * 1.6 + (bayer(x, y) - 0.5) * 0.9), 0, 5)]); } else { const d = (y - HZ) / 46, n = flbNoise(x / (18 + 30 * d), y / (1.4 + 2.4 * d), 5405); put(x, y, P[clamp(Math.round(3.4 - 2.4 * d + (n - 0.5) * 2.4 + (bayer(x, y) - 0.5) * 0.7), 0, 5)]); } });
  for (let i = 0; i < 330; i++) { const x = hash2(i, 1, 5407) * (AW + 60) - 30, y = hash2(i, 2, 5407) * (HZ + 36) - 40, k = hash2(i, 3, 5407); put(x, y, PK(k < 0.12 ? '#f4f8ff' : k < 0.5 ? '#8ea6d0' : '#4e6690')); }
  xs(x => put(x, HZ, PK('#4a7090')));
  for (let i = 0; i < 260; i++) { const g = hash2(i, 1, 5409) < 0.62, x = g ? 188 + (hash2(i, 2, 5409) + hash2(i, 5, 5409) - 1) * 62 : hash2(i, 2, 5409) * (AW + 40) - 20, y = HZ + 2 + Math.pow(hash2(i, 3, 5409), 1.6) * (g ? 13 : 34), k = hash2(i, 4, 5409); put(x, y, PK(k < 0.24 ? '#fff0b4' : k < 0.7 ? '#ffb45c' : '#c87a44')); if (k < 0.3) put(x, y + 1, PK('#8a5a44')); }
  // ---- the windows all the way round: tall panes in white iron, closer together the further they turn away
  const X = f => 320 + 404 * Math.sin(f);
  for (let j = -8; j <= 8; j++) { const x0 = X(j * 0.149 + 0.0745), th = 3 + 2.4 * Math.cos(j * 0.149); for (let y = -c.M; y < 170; y++) for (let i = -th; i <= th; i++) FL.px(x0 + i, y, WHT, [i / th * 0.9, 0, 0.7], { bias: (Math.abs(i) > th - 1 ? -0.7 : 0.1) + (y % 21 === 4 && Math.abs(i) < 1 ? 1.4 : y % 21 === 5 && Math.abs(i) < 1 ? -1.2 : 0) }); }
  for (const [y0, h] of [[-8, 5], [70, 4], [150, 5]]) xs(x => { const u = (x - 320) / 404, cv = Math.round((y0 - HZ) * 0.05 * u * u * 4); for (let j = 0; j < h; j++) FL.px(x, y0 + cv + j, WHT, [0, j < 1 ? 1 : j > h - 2 ? -0.9 : 0.1, 0.7], { bias: j < 1 ? 0.7 : j > h - 2 ? -0.8 : 0 }); for (let j = 1; j < 5; j++) fieldShade(c, x, y0 + cv + h - 1 + j, 0.3 * (1 - j / 5), [6, 8, 24]); });
  // ---- the wall under them: white boards, a shelf, a brass rail
  xs(x => { for (let y = 158; y < base + 4; y++) { const f = Math.asin(clamp((x - 320) / 404, -1, 1)), pn = ((f / 0.0745) % 1 + 1) % 1, jn = pn < 0.07; FL.px(x, y, y < 163 ? WD : y > 200 ? DRK : PLS, [(x - 320) / 404 * -0.6, y < 159 ? 1 : 0, 0.75], { bias: (y < 163 ? (y < 160 ? 0.8 : -0.6) : jn ? -1.5 : pn < 0.14 ? 0.6 : 0) + (flbNoise(x / 13, y / 9, 5411) - 0.5) * 0.7 - (y > 163 && y < 168 ? 1.2 : 0) }); } for (let j = 0; j < 3; j++) FL.px(x, 181 + j, BR, [0, j < 1 ? 1 : 0.2 - j * 0.5, 0.6], { bias: j < 1 ? 1 : 0 }); fieldShade(c, x, 184, 0.5, [20, 18, 34]); fieldShade(c, x, 185, 0.3, [20, 18, 34]); });
  // eleven bottles on the shelf, and one space
  for (let i = 0; i < 12; i++) { if (i === 11) continue; const x = 156 + i * 9 + (i > 5 ? 200 : 0), h = 11 + (i % 3), y0 = 158; for (let j = 0; j < h; j++) { const w = j < 3 ? 1 : j < 5 ? 1.6 : 2.6; for (let q = -w; q <= w; q++) FL.px(x + q, y0 - h + j, j < 1 ? WD : GLS, [q / 3, 0.2, 0.6], { bias: (q < -w + 1 ? 1.2 : 0) + (i % 2 ? -0.4 : 0.2) }); if (j > 5 && j < h - 1) put(x + 1, y0 - h + j, PK('#e8dcc0')); } }
  // ---- the floor: what stays still (dark flags), a gap, and the great round one that rides up the tower
  for (let y = base; y < AH + c.M; y++) xs(x => {
    const [r, a, wx, wz] = lrFloor(x, y), px = 0.6 / (y - 60) * 1; if (r > 1.075) { const s = Math.floor(r * 7), q = Math.floor(a * 9 + s * 0.5), jn = (r * 7) % 1 < 0.06 || ((a * 9 + s * 0.5) % 1 + 1) % 1 < 0.05; FL.px(x, y, DRK, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.8 + (jn ? -1.2 : 0) + (hash2(q, s, 5413) - 0.5) * 0.9 }); return; }
    if (r > 1.045) { put(x, y, PK('#05060f')); return; }
    if (r > 1.0) { const tooth = ((a / TAU * 120) % 1 + 1) % 1 < 0.5; if (r > 1.022 && !tooth) { put(x, y, PK('#05060f')); return; } FL.px(x, y, BR, [0, 0.9, 0.5], { flat: true, noMark: true, bias: r > 1.022 ? -0.9 : 0.6 }); return; }
    let R = STN, b = 0; const line = v => Math.abs(r - v) < 0.0085;
    if (r < 0.075) { R = BR; b = -0.7 - (r > 0.055 ? 0.8 : 0); } else if (line(0.64) || line(0.885) || line(0.66)) { R = BR; b = 0.6; }
    else if (r > 0.66 && r < 0.885) { const q = Math.floor(a / TAU * 64), w = r > 0.772 ? 1 : 0, k = ((q + w) % 2 + 2) % 2; R = k ? GRN : STN; b = (hash2(q, w, 5415) - 0.5) * 0.8 + (k ? -0.5 : 0.2); if (Math.abs(((a / TAU * 64) % 1 + 1) % 1) < 0.04) b -= 0.9; }
    else if (r > 0.885) { R = GRN; b = -0.4; const m = ((a / TAU * 72) % 1 + 1) % 1; if (m < 0.09 && r < (Math.floor(a / TAU * 72 + 72.01) % 6 === 0 ? 0.985 : 0.94)) { R = BR; b = 0.7; } }
    else {          // the compass in the middle: eight long points, half of each in shadow
      let hit = 0; for (const [n, L, off, i0] of [[4, 0.6, 0, 0.13], [4, 0.42, Math.PI / 4, 0.13]]) { if (hit) continue; const st = TAU / n, la = ((a - off) % st + st * 1.5) % st - st / 2, bt = Math.PI / 4, nx = i0 * Math.cos(bt), ny = i0 * Math.sin(bt), X1 = r * Math.cos(la), Y1 = Math.abs(r * Math.sin(la)); if ((nx - L) * Y1 - ny * (X1 - L) >= 0 === false) continue; if (Math.abs(la) > bt) continue; hit = la > 0 ? 1 : 2; if (n === 4 && off) hit += 2; }
      const q = Math.floor(a / TAU * 16), w = Math.floor(r * 9); if (hit) { R = hit === 1 ? BR : hit === 2 ? DRK : hit === 3 ? STN : GRN; b = hit === 1 ? -1.5 : hit === 3 ? 0.7 : -0.1; } else { R = hash2(q, w, 5417) < 0.5 ? STN : STN2; b = (hash2(q, w, 5419) - 0.5) * 0.6 - ((r * 9) % 1 < 0.05 || ((a / TAU * 16) % 1 + 1) % 1 < 0.02 / Math.max(0.1, r) * 0.5 ? 1 : 0); } }
    FL.px(x, y, R, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.55 + b + (flbNoise(x / 17, y / 6, 5421) - 0.5) * 0.9 }); if (flbNoise(x / 46, y / 11, 5423) > 0.6) fieldShade(c, x, y, 0.12, [190, 226, 214]);
  });
  // ---- the lens's own bed: a brass drum with teeth, standing on iron legs in front of the wall
  fieldPool(c, 320, 214, 104, 10, [6, 8, 20], 0.75);
  const before = c.P.slice();
  for (const s of [-1, -0.36, 0.36, 1]) { const x = 320 + s * 58; for (let y = 196; y < 214; y++) for (let i = -4; i <= 4; i++) FL.px(x + i, y, IRON, [i / 4.4, 0, 0.6], { bias: y > 211 ? 0.8 : 0 }); }
  for (let y = 182; y < 199; y++) { const w = 84 - (y < 185 ? 3 : 0); for (let i = -w; i <= w; i++) { const n = i / w, tooth = y > 190 && Math.floor(Math.asin(n) * 26) % 2 === 0; FL.px(320 + i, y, y > 190 && tooth ? DRK : BR, [n * 0.95, y < 184 ? 0.9 : y > 196 ? -0.6 : 0, Math.sqrt(1 - n * n * 0.9)], { bias: (y === 185 || y === 190 ? -1.4 : 0) + (y < 184 ? 0.7 : 0) }); } }
  // ---- his things: a chair by the window with a small table, a chess board, a cup; a bucket and a cloth
  { const T = [470, 196]; for (let i = -17; i <= 17; i++) for (let j = 0; j < 5; j++) FL.px(T[0] + i, T[1] - 14 + j, WD, [0, j < 3 ? 1 : -0.2, 0.5], { bias: j < 3 ? 0.4 : -0.6 }); for (let y = 187; y < 211; y++) for (let i = -2; i <= 2; i++) FL.px(T[0] + i, y, WD, [i / 3, 0, 0.7], {}); for (let i = -9; i <= 9; i++) FL.px(T[0] + i, 210, WD, [0, 0.8, 0.6], {}); fieldPool(c, T[0], 212, 24, 4, [6, 8, 20], 0.6); for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) put(T[0] - 12 + i + j, T[1] - 14 - 1 + 2 - j, PK((i >> 1) + j & 1 ? '#d8ceb4' : '#4a3040')); for (const [q, h, col] of [[-9, 5, '#f0e8d0'], [-5, 4, '#f0e8d0'], [-1, 6, '#3a2430'], [3, 4, '#3a2430']]) { for (let j = 0; j < h; j++) put(T[0] + q, T[1] - 16 - j, PK(col)); put(T[0] + q - 1, T[1] - 16, PK(col)); put(T[0] + q + 1, T[1] - 16, PK(col)); } for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) put(T[0] + 9 + i, T[1] - 18 + j, PK(i < 1 ? '#fff6e4' : i > 3 ? '#6a7484' : '#b4bccc'));
    const C = [510, 190]; for (let y = 160; y < 196; y++) for (let i = -9; i <= 9; i++) if (Math.abs(i) > 6 || y < 165 || (y > 172 && y < 176) || y > 189) FL.px(C[0] + 4 + i, y, WD, [i / 10, y < 161 ? 1 : 0, 0.6], { bias: 0.2 }); for (let y = 189; y < 195; y++) for (let i = -12; i <= 11; i++) FL.px(C[0] + i, y, RED, [0, y < 191 ? 1 : -0.4, 0.6], { bias: y < 191 ? 0.6 : -0.3 }); for (const x of [-11, -3, 10]) for (let y = 195; y < 212; y++) for (let i = 0; i < 2; i++) FL.px(C[0] + x + i, y, WD, [i ? 0.5 : -0.5, 0, 0.7], {}); fieldPool(c, C[0], 213, 20, 4, [6, 8, 20], 0.6); }
  { const X0 = 152; for (let j = 0; j < 15; j++) { const w = 9 - j * 0.16; for (let i = -w; i <= w; i++) FL.px(X0 + i, 199 + j, IRON, [i / w * 0.9, 0, 0.5], { bias: (j === 3 || j === 11 ? 1 : 0.3) }); } for (let i = -8; i <= 8; i++) put(X0 + i, 199 + (Math.abs(i) > 5 ? 0 : 1), PK('#1a2030')); for (let j = 0; j < 9; j++) for (let i = 0; i < 9 - (j > 6 ? j - 6 : 0); i++) FL.px(X0 + 3 + i, 198 + j, WHT, [Math.sin(i * 0.9) * 0.6, j < 2 ? 0.9 : 0, 0.6], { bias: 0.5 }); fieldPool(c, X0, 216, 15, 3, [6, 8, 20], 0.6); }
  // ---- the wall lamps
  for (const [lx, ly] of LRM.lamps) { for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) FL.px(lx + i, ly + 40 + j, BR, [i / 5, 0.5, 0.6], {}); for (let y = ly + 9; y < ly + 41; y++) for (let i = -1; i <= 1; i++) FL.px(lx + i, y, BR, [i * 0.7, 0, 0.7], {}); for (let j = 0; j < 4; j++) for (let i = -5 + j; i <= 5 - j; i++) FL.px(lx + i, ly + 9 - (3 - j) + 1, BR, [i / 6, 0.6, 0.6], { bias: 0.4 }); for (let j = -9; j < 6; j++) { const w = j < -6 ? 2 : 3.6 + 1.2 * Math.sin((j + 9) / 15 * Math.PI); for (let i = -w; i <= w; i++) put(lx + i, ly + j, PK(Math.abs(i) > w - 1 ? '#c88a4c' : Math.hypot(i, (j + 1) / 2.2) < 1.6 ? '#fffbe4' : j < -4 ? '#e8a860' : '#ffd890')); } }
  { const cv = document.createElement('canvas'); cv.width = c.W; cv.height = 214 + c.M; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height), Q = new Uint32Array(im.data.buffer); for (let i = 0; i < Q.length; i++) if (c.P[i] !== before[i]) Q[i] = c.P[i]; g.putImageData(im, 0, 0); F.near = cv; }
  F.lens = Array.from({ length: LRM.N }, (_, i) => lrLens(i / LRM.N));
  for (let y = -c.M; y < AH + c.M; y++) xs(x => { const d = Math.hypot((x - 320) / 420, (y - 210) / 260), a = clamp((d - 0.68) * 0.9, 0, 0.5); if (a > 0.03) fieldShade(c, x, y, a, [5, 6, 18]); });
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = LRM.lamps.map(([x, y]) => ({ x, y, r: 150, col: [255, 196, 124], a: 0.5 })).concat([{ x: 320, y: 100, r: 190, col: [176, 236, 208], a: 0.42 }, { x: 320, y: 256, r: 330, ry: 0.4, col: [232, 236, 214], a: 0.36 }]);
  S.bg = c.done(); S.front = fieldCanvas().done();
}
FIELDS.lamproom = {
  name: 'The Lamp Room', sun: { x: 320, y: 90 }, sunCol: [120, 160, 150], amb: [0.55, 0.62, 0.74], lanterns: [], paint: lrPaint,
  lit: { key: { dir: [0, 0.8, 0.6], col: [200, 232, 220], k: 0.4 }, sky: [104, 124, 162], ground: [92, 92, 112], amb: 0.68, tint: 0.55, haze: [40, 60, 90], shadowCol: [8, 10, 26], shadowA: 0.45, shadowFrom: [320, 60],
    points: [{ x: 104, y: 118, fy: 214, r: 190, col: [255, 190, 116], k: 0.95, z: 20 }, { x: 536, y: 118, fy: 214, r: 190, col: [255, 190, 116], k: 0.95, z: 20 }, { x: 320, y: 110, fy: 236, r: 260, col: [186, 240, 214], k: 0.6, z: 30 }] },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.lamproom = null;
if (typeof FIELD_ANIM !== 'undefined') {
  const turn = t => ((t / 9) % 1 + 1) % 1;          // (one pane goes by every nine seconds)
  FIELD_ANIM.lamproom = {
    back(q, t) {
      const F = FIELDS.lamproom; if (!F.lens) return; const L = F.lens[Math.floor(turn(t) * LRM.N) % LRM.N];
      for (let i = 0; i < 40; i++) { const x = hash2(i, 1, 5431) * AW, y = LRM.hz + 3 + 22 * hash2(i, 2, 5431); if (Math.sin(t * (1 + hash2(i, 3, 5431)) + i * 3) > 0.7 && Math.abs(x - 320) > 80) faPx(q, x, y, '#ffe6ac'); }
      q.drawImage(L, 320 - (L.width >> 1), 0); q.drawImage(F.near, -Stage.M, -Stage.M);
      // dust going up through what light there is
      for (let i = 0; i < 26; i++) { const T = 6 + 4 * hash2(i, 1, 5433), u = ((t + hash2(i, 2, 5433) * T) % T) / T; q.globalAlpha = 0.6 * Math.sin(Math.PI * u); faPx(q, 230 + 180 * hash2(i, 3, 5433) + 6 * Math.sin(t * 0.5 + i), 200 - 150 * u, i % 3 ? '#a4e0c4' : '#fff0c8'); } q.globalAlpha = 1;
    },
    glow(g, t) {
      const k = turn(t), f = k < 0.5 ? k : k - 1, X = 320 + Math.sin(f * Math.PI / 3 * 1.0 * 1) * LRM.R * 1.0, on = Math.exp(-Math.pow(f / 0.2, 2));
      faBlob(g, X, LRM.cy, 34, [220, 255, 234], 0.14 + 0.3 * on); faBlob(g, 320, LRM.cy, 130, [150, 230, 200], 0.08 + 0.05 * on);
      // the light it lets go lies on the floor and goes round with it
      g.save(); g.translate(320, 262); g.scale(1, 0.34); for (let i = 1; i < 6; i++) faBlob(g, Math.sin(f * 2.6) * 62 * i, Math.cos(f * 2.6) * 40 * i - 60, 46 + i * 12, [200, 255, 226], 0.05 + 0.03 * on); g.restore();
      for (const [x, y] of LRM.lamps) { const w = faFlick(t, x); faBlob(g, x, y, 22, [255, 206, 136], 0.36 * w); faBlob(g, x, y, 74, [255, 184, 110], 0.1 * w); }
    },
  };
}
