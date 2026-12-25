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

// the round floor (lift: only the part that rides up the tower)
function lrGround(c, m, lift = false) {
  for (let y = 206; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) lrGroundPx(c, m, lift, x, y);
}
function lrGroundPx(c, m, lift, x, y) {
  const { BR, STN, STN2, GRN, DRK } = m, { put } = c; if (lift && lrFloor(x, y)[0] > 1.045) return; {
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
    FL.px(x, y, R, [0, 1, 0.3], { flat: true, noMark: true, bias: -1.35 + b - 0.75 * smooth((r - 0.3) / 0.6) + 0.9 * Math.exp(-(Math.pow((Math.abs(x - 320) - 208) / 70, 2) + Math.pow((y - 226) / 16, 2))) + (flbNoise(x / 17, y / 6, 5421) - 0.5) * 0.9 }); if (flbNoise(x / 46, y / 11, 5423) > 0.6) fieldShade(c, x, y, 0.12, [190, 226, 214]);
  }
}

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
  lrGround(c, { BR, STN, STN2, GRN, DRK });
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
  F.lights = LRM.lamps.map(([x, y]) => ({ x, y, r: 150, col: [255, 196, 124], a: 0.5 })).concat([{ x: 320, y: 100, r: 190, col: [176, 236, 208], a: 0.42 }, { x: 320, y: 256, r: 270, ry: 0.34, col: [214, 236, 220], a: 0.2 }]);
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

// ================================================================ THE LIFT: the same round floor, on its way up the tower (the Keeper's fight, js/foes/keeper-moves.js)
// The one idea: the room goes past. Four rooms stand one on top of another round an open shaft, and somebody has kept every one of them ready. TLF.E is how far up the floor is, in rooms:
// 0 the stores, 1 the kitchen, 2 the spare room, 3 the clock, 4 the lamp room (which is FIELDS.lamproom's own picture, so the one can be changed for the other when it gets there).
const TLF = { E: 0, v: 0, H: 270, base: 206 };
// painting a room: small solid things, in the room's own light
function tlBrush(c) {
  const Z = Math.sqrt, box = (x0, y0, x1, y1, M, o = {}) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const l = x === x0, r = x === x1 - 1, t = y === y0, b = y === y1 - 1; FL.px(x, y, M, [l ? -0.7 : r ? 0.7 : (o.nx || 0), t ? 1 : b ? -0.8 : 0.1, 0.65], { depth: o.depth || 0, bias: (o.bias || 0) + (t ? 0.8 : b ? -0.9 : l ? 0.3 : r ? -0.4 : 0) + (o.grain ? (flbNoise(x / (o.gx || 9), y / (o.gy || 2), o.seed || 5501) - 0.5) * o.grain : 0) }); } };
  const cyl = (x, y0, y1, w, M, o = {}) => { for (let y = y0; y < y1; y++) { const W = typeof w === 'function' ? w((y - y0) / (y1 - y0)) : w; for (let i = -Math.ceil(W); i <= W; i++) { const n = i / (W + 0.6), R = o.band && o.band(y - y0, y1 - y0) ? o.BM : M; FL.px(x + i, y, R, [n * 0.95, y === y0 ? 0.9 : 0.05, Z(Math.max(0.05, 1 - n * n))], { depth: o.depth || 0, bias: (o.bias || 0) + (y === y0 ? 0.7 : y === y1 - 1 ? -0.9 : 0) + (o.stave && Math.abs((n * 3.4 + 9) % 1) < 0.16 ? -0.9 : 0) + 0.9 * Math.exp(-Math.pow((n + 0.45) / 0.16, 2)) }); } } };
  const ell = (x, y, rx, ry, M, o = {}) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const u = i / (rx + 0.3), v = j / (ry + 0.3), d = u * u + v * v; if (d > 1) continue; const f = Z(1 - d); FL.px(x + i, y + j, M, [u * 0.95, -v * 0.95, f], { bias: (o.bias || 0) + (o.ring && Math.abs(Z(d) - o.ring) < 0.1 ? -1 : 0) + 1.6 * Math.exp(-(Math.pow(u + 0.4, 2) + Math.pow(v + 0.45, 2)) / 0.03) }); } };
  const line = (x0, y0, x1, y1, w, M, o = {}) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (let k = 0; k <= n; k++) for (let i = -w; i <= w; i++) { const u = k / n; FL.px(x0 + dx * u - dy / l * i, y0 + dy * u + dx / l * i, M, [-dy / l * i / (w + 0.5), -dx / l * -i / (w + 0.5) * -1, 0.7], { bias: (o.bias || 0) + (i <= -w ? 0.5 : i >= w ? -0.6 : 0) }); } };
  const shade = (x0, y0, x1, y1, a) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) fieldShade(c, x, y, a * (1 - (y - y0) / (y1 - y0)), [8, 8, 24]); };
  const lamp = (x, y, BR) => { box(x - 1, y - 16, x + 1, y - 8, BR); cyl(x, y - 9, y - 6, k => 2 + k * 4, BR); cyl(x, y + 7, y + 11, 5, BR); for (let j = -6; j < 7; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i / 4.4, j / 7); c.put(x + i, y + j, PK(d < 0.45 ? '#fffbe0' : d < 0.75 ? '#ffe08c' : i === -4 || i === 4 ? '#6a4422' : '#f0a848')); } };
  return { box, cyl, ell, line, shade, lamp };
}
const TL_LIT = (pts, o = {}) => Object.assign({ key: { dir: [-0.2, 0.7, 0.66], col: [190, 206, 236], k: 0.26 }, sky: [84, 92, 132], ground: [84, 78, 98], amb: 0.62, tint: 0.6, haze: [20, 24, 46], shadowCol: [10, 10, 28], shadowA: 0.4, points: pts }, o);
// each room: its light, its lamps (for the glow), the colour it lays on the floor, and how it's painted. Y goes down from 0 (the slab over it) to 270 (its floor)
const TL_ROOMS = [
  { id: 'stores', col: [255, 190, 112], lamps: [[250, 116], [498, 96]], lit: TL_LIT([{ x: 250, y: 116, r: 220, col: [255, 186, 106], k: 1.25, z: 26 }, { x: 498, y: 96, r: 210, col: [255, 186, 106], k: 1.1, z: 26 }], { amb: 0.66 }), paint: tlStores },
  { id: 'kitchen', col: [255, 206, 150], lamps: [[330, 74], [111, 232, 'fire']], lit: TL_LIT([{ x: 330, y: 74, r: 330, col: [255, 214, 150], k: 1.3, z: 40 }, { x: 111, y: 232, r: 130, col: [255, 120, 60], k: 1.1, z: 16 }]), paint: tlKitchen },
  { id: 'spare', col: [226, 214, 255], lamps: [[236, 190]], lit: TL_LIT([{ x: 236, y: 190, r: 240, col: [255, 214, 176], k: 1.25, z: 26 }, { x: 424, y: 116, r: 210, col: [150, 186, 255], k: 0.8, z: 30 }]), paint: tlSpare },
  { id: 'clock', col: [255, 220, 140], lamps: [[318, 52], [54, 150], [586, 150]], lit: TL_LIT([{ x: 318, y: 52, r: 300, col: [255, 214, 140], k: 1.1, z: 40 }, { x: 54, y: 150, r: 170, col: [255, 190, 110], k: 1, z: 22 }, { x: 586, y: 150, r: 170, col: [255, 190, 110], k: 1, z: 22 }], { amb: 0.64 }), paint: tlClock },
];
const tlMat = (n, b, q = {}) => matGet('tlf' + n, b, q), tlBrass = () => tlMat('Brass', '#b8863a', { light: '#fff2bc', glow: 0.5 });
// a wall in courses; f(x, y, column, row) gives the material and how much lighter it is
function tlWall(c, H, W, f, seed) { for (let y = 14; y < 270; y++) for (let x = -c.M; x < AW + c.M; x++) { const u = (x - 320) / 372, row = Math.floor(y / H), col = Math.floor((x + (row & 1) * W / 2) / W), jx = ((x + (row & 1) * W / 2) % W + W) % W, jy = y % H, [M, b, j = 0.9] = f(x, y, col, row); FL.px(x, y, M, [-u * 0.7, 0.05, 0.75], { bias: b + (jy < 1 || jx < 1 ? -j : jy < 2 || jx < 2 ? 0.35 * j : 0) + (hash2(col, row, seed) - 0.5) * 0.6 + (flbNoise(x / 17, y / 13, seed + 1) - 0.5) * 0.7 }); } }
function tlStores(c) {
  const N = tlMat, { box, cyl, ell, line, shade, lamp } = tlBrush(c), BR = tlBrass(), ST = N('Rock', '#6c7086', { light: '#fff0d4' }), ST2 = N('Rock2', '#5c6078', { light: '#fff0d4' }), WD = N('Plank', '#7a5236'), OAK = N('Oak', '#8c5e38', { light: '#ffeac0' }), IR = N('Iron', '#444a5e', { cold: true }), RED = N('Red', '#a03c34'), GRN = N('Green', '#3a7064'), TIN = N('Tin', '#8a94a8', { cold: true, glow: 0.5 }), RP = N('Rope', '#b89a64', { light: '#fff0c8' }), SK = N('Sack', '#a08c6c'), YEL = N('Yel', '#d0a43c');
  tlWall(c, 22, 44, (x, y, a, b) => [hash2(a, b, 5511) < 0.5 ? ST : ST2, -0.2], 5513);
  // two long shelves on the left, full; the lower one has a gap where the lamp oil goes
  for (const [Y, x0, x1] of [[112, 24, 222], [164, 24, 222], [128, 404, 470]]) { shade(x0, Y + 5, x1, Y + 18, 0.5); box(x0, Y, x1, Y + 5, WD, { grain: 1.2 }); for (let x = x0 + 12; x < x1; x += 60) { box(x, Y + 5, x + 3, Y + 15, IR); line(x + 3, Y + 6, x + 11, Y + 6, 0, IR); } }
  let x = 32; for (let i = 0; x < 212; i++) { const k = hash2(i, 1, 5515), h = 14 + Math.floor(k * 12), w = 5 + Math.floor(hash2(i, 2, 5515) * 3), M = [RED, TIN, GRN, YEL, TIN][Math.floor(hash2(i, 3, 5515) * 5)]; cyl(x, 112 - h, 112, w, M, { BM: TIN, band: (q, H) => q < 2 || q > H - 3 }); if (k > 0.4) for (let j = 0; j < 5; j++) for (let q = -w + 2; q < w - 1; q++) c.put(x + q, 104 - (h > 20 ? 4 : 0) + j, PK(j === 2 && q % 2 ? '#8a7a68' : '#e4d8bc')); x += w * 2 + 3; }
  x = 34; for (let i = 0; x < 214; i++) { if (i > 6 && i < 9) { x += 14; continue; } cyl(x, 144, 164, 6, BR, { BM: RED, band: q => q > 7 && q < 14, bias: -0.2 }); cyl(x, 140, 144, k => 1 + k * 4, BR); line(x + 5, 148, x + 10, 142, 0, BR); x += 17; }
  for (let i = 0; i < 4; i++) { cyl(412 + i * 16, 110, 128, k => 2.4 + 3 * Math.min(1, k * 2.4), N('Jar', '#7ab0b4', { cold: true, glow: 0.6 })); box(409 + i * 16, 107, 415 + i * 16, 110, OAK); }
  // barrels, sacks, a crate; ropes on pegs; an oar and two boathooks leaning
  for (const [X, Y, r, h] of [[52, 270, 22, 58], [98, 270, 22, 58], [74, 214, 20, 50]]) { shade(X - r - 5, Y - 6, X + r + 7, Y, 0.5); cyl(X, Y - h, Y, k => r * (0.84 + 0.2 * Math.sin(Math.PI * k)), OAK, { stave: true, BM: IR, band: (q, H) => (q > 6 && q < 10) || (q > H - 11 && q < H - 7) || Math.abs(q - H / 2) < 2 }); }
  for (const [X, Y, r] of [[152, 270, 24], [190, 270, 21], [168, 238, 20]]) { for (let j = 0; j < 40; j++) { const k = j / 40, w = r * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.62)), 0.7); for (let i = -w; i <= w; i++) FL.px(X + i, Y - 40 + j, SK, [i / w * 0.95, 0.3 - k, 0.6], { bias: (Math.sin(i * 0.8 + j * 0.3) > 0.8 ? -0.6 : 0) + (flbNoise(i / 3, j / 3, 5517) - 0.5) * 0.8 }); } box(X - 4, Y - 46, X + 5, Y - 39, SK, { bias: 0.4 }); line(X - 4, Y - 40, X + 4, Y - 40, 0, RP, { bias: 0.4 }); }
  for (const [X, Y, r] of [[532, 92, 21], [576, 104, 18], [554, 158, 24]]) { box(X - 1, Y - r - 8, X + 2, Y - r + 2, IR); for (let j = -r; j <= r * 1.25; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i / r, j / (r * (j > 0 ? 1.25 : 1))); if (d > 1 || d < 0.46) continue; const k = d * r / 3.1, f = k % 1; FL.px(X + i, Y + j, RP, [i / r * 0.5, -j / r * 0.5 + (0.5 - f), 0.7], { bias: (f < 0.2 ? -1.6 : 0) + ((Math.atan2(j, i) * r / 2.2 + 90) % 1 < 0.3 ? -0.6 : 0.2) }); } }
  line(600, 100, 624, 269, 2, OAK); for (let j = 0; j < 44; j++) box(594 - (j > 6 ? 5 : 3) + Math.round(j * 0.14), 78 + j, 604 + (j > 6 ? 2 : 0) + Math.round(j * 0.14), 79 + j, OAK, { bias: 0.4 }); line(440, 150, 428, 269, 1, WD); line(440, 150, 446, 142, 1, IR); line(446, 142, 452, 148, 1, IR);
  box(474, 224, 530, 270, WD, { grain: 1.4 }); for (const q of [474, 498, 526]) box(q, 224, q + 4, 270, OAK); box(474, 244, 530, 248, OAK); box(486, 206, 522, 224, OAK, { grain: 1.2 }); for (let i = 0; i < 9; i++) { ell(491 + i % 5 * 7, 204 - (i > 4 ? 4 : 0), 3.6, 3.4, RED, { bias: 0.4 }); }
  for (const [X, Y] of [[250, 116], [498, 96]]) lamp(X, Y, BR);
}
function tlKitchen(c) {
  const N = tlMat, { box, cyl, ell, line, shade, lamp } = tlBrush(c), BR = tlBrass(), WH = N('Wash', '#a8a298', { light: '#fff6dc' }), WH2 = N('Wash2', '#9c978f', { light: '#fff6dc' }), TL = N('Tile', '#3c7c74', { light: '#e4ffe8', glow: 0.5 }), TL2 = N('Tile2', '#34706c', { light: '#e4ffe8', glow: 0.5 }), WD = N('Pine', '#96683c', { light: '#ffeac0' }), IR = N('Black', '#30344a', { cold: true, glow: 0.4 }), CU = N('Copper', '#b45c30', { light: '#ffe0b0', glow: 0.55 }), CH = N('China', '#b8c4d4', { cold: true, glow: 0.6 }), BL = N('Blue', '#44689c'), RED = N('Gingham', '#b04440'), LIN = N('Linen', '#c8c0b4');
  tlWall(c, 13, 26, (x, y) => y < 158 ? [(x >> 5) % 2 ? WH : WH2, 0.1, 0.24] : y < 163 ? [WD, y < 160 ? 0.9 : -0.6, 0] : [(Math.floor(x / 13) + Math.floor(y / 13)) % 2 ? TL : TL2, 0, 1.1], 5521);
  // the range: black, warm, with a fire in it, a kettle on it and its pipe going up through the ceiling
  shade(60, 264, 168, 270, 0.4); box(64, 196, 160, 270, IR); box(58, 190, 166, 198, IR, { bias: 0.8 }); box(140, 14, 152, 190, IR, { bias: 0.2 }); for (const Y of [60, 122]) box(138, Y, 154, Y + 4, BR); box(72, 206, 90, 258, IR, { bias: 0.7 }); box(86, 226, 89, 236, BR); box(134, 206, 152, 258, IR, { bias: 0.7 }); box(135, 226, 138, 236, BR); box(64, 201, 160, 203, BR);
  for (let y = 212; y < 254; y++) for (let x = 96; x < 128; x++) { const bar = (x - 96) % 6 < 1 || y < 214 || y > 251 || x < 98 || x > 125, k = (y - 212) / 42, n = flbNoise(x / 4, y / 5, 5523), v = k * 1.2 + n * 0.8; if (bar) FL.px(x, y, IR, [0, 0.4, 0.6], { bias: 0.8 }); else c.put(x, y, PK(v > 1.5 ? '#fff0a8' : v > 1.24 ? '#ffc04c' : v > 0.98 ? '#f47c2c' : v > 0.72 ? '#b83a20' : v > 0.46 ? '#6a1c20' : '#2c1020')); }
  ell(94, 180, 13, 10, CU); box(84, 187, 105, 190, CU); line(105, 178, 114, 171, 1, CU); ell(94, 169, 3, 2, BR); for (let a = 0; a <= 16; a++) { const q = Math.PI + a / 16 * Math.PI; box(Math.round(94 + 11 * Math.cos(q)), Math.round(170 + 13 * Math.sin(q)), Math.round(94 + 11 * Math.cos(q)) + 2, Math.round(170 + 13 * Math.sin(q)) + 2, IR, { bias: 0.8 }); }
  // copper pans on a brass rail, biggest first; a shelf of plates, all blue and white
  box(186, 96, 306, 99, BR); [[198, 13], [226, 11], [251, 9.6], [273, 8], [292, 6.6]].forEach(([X, r]) => { line(X, 99, X, 118, 0, IR, { bias: 0.8 }); box(X - 1, 104, X + 2, 124, CU); ell(X, 124 + r, r, r, CU, { ring: 0.72 }); });
  shade(350, 133, 462, 146, 0.4); box(350, 128, 462, 133, WD, { grain: 1 }); for (let i = 0; i < 6; i++) { ell(362 + i * 18, 118, 8.4, 9, CH, { ring: 0.6 }); ell(362 + i * 18, 118, 2.4, 2.6, BL); } for (let i = 0; i < 5; i++) { cyl(362 + i * 20, 135, 143, k => 4.6 - k, CH, { BM: BL, band: q => q === 2 }); }
  // the window, and what it's like out
  for (let y = 58; y < 138; y++) for (let x = 494; x < 566; x++) { const e = x < 499 || x > 560 || y < 63 || y > 132, b = Math.abs(x - 530) < 2 || Math.abs(y - 98) < 2; if (e || b) { FL.px(x, y, WD, [x < 496 ? -0.7 : 0, y < 60 ? 1 : 0.2, 0.6], { bias: e ? 0.3 : 0.7 }); continue; } const n = flbNoise(x / 13, y / 7, 5525) + (y - 60) / 200; c.put(x, y, PK(n > 0.9 ? '#4a6a90' : n > 0.66 ? '#2c446c' : n > 0.42 ? '#1a2a4c' : '#101a36')); if ((x * 2 + y + Math.floor(hash2(x, 1, 5527) * 9)) % 17 === 0 && y % 7 < 4) c.put(x, y, PK('#8cb0d0')); }
  for (const s of [0, 1]) for (let y = 54; y < 116; y++) { const w = 15 - Math.max(0, (y - 84) * 0.22), X0 = s ? 568 - w : 492; for (let i = 0; i < w; i++) FL.px(X0 + i, y, ((Math.floor(i / 3) + Math.floor(y / 4)) & 1) ? RED : LIN, [Math.sin(i * 1.1) * 0.7, 0.1, 0.6], { bias: Math.sin(i * 1.1) * 0.5 - (y < 57 ? 0.8 : 0) }); } box(488, 50, 572, 54, BR); box(488, 137, 572, 143, WD, { bias: 0.4 }); cyl(516, 126, 137, k => 5 - k, CU); for (let i = 0; i < 16; i++) ell(516 + (hash2(i, 1, 5529) - 0.5) * 16, 120 - hash2(i, 2, 5529) * 13, 2.4, 2, N('Leaf', '#4c8a4c'), { bias: hash2(i, 3, 5529) });
  // the table: a cloth, a teapot, and two cups
  shade(396, 266, 520, 270, 0.4); for (const X of [408, 504]) box(X, 226, X + 5, 270, WD); for (let y = 217; y < 244; y++) for (let x = 398; x < 518; x++) { if (y > 226 + 9 * Math.abs(Math.sin((x - 398) / 120 * Math.PI * 3)) + 6) continue; FL.px(x, y, ((Math.floor(x / 5) + Math.floor(y / 5)) & 1) ? BL : LIN, [y < 221 ? 0 : Math.sin(x / 5) * 0.4, y < 221 ? 1 : 0, 0.6], { bias: (y < 221 ? 0.9 : -0.2) + (y > 221 ? Math.sin(x / 5) * 0.4 : 0) }); }
  ell(456, 209, 11, 8.6, CH); ell(456, 199, 3, 2, BL); line(466, 208, 475, 201, 1, CH); line(445, 204, 441, 209, 1, CH); line(441, 209, 446, 214, 1, CH); for (const X of [424, 492]) { cyl(X, 208, 217, k => 5.4 - 1.6 * k, CH, { BM: BL, band: q => q === 2 }); line(X + 5, 210, X + 8, 213, 0, CH); box(X - 8, 216, X + 9, 218, CH); }
  for (const [X, s] of [[380, 1], [534, -1]]) { shade(X - 12, 266, X + 16, 270, 0.4); box(X - (s > 0 ? 8 : -4), 190, X - (s > 0 ? 8 : -4) + 4, 270, WD); for (const Y of [194, 204, 214]) box(X - (s > 0 ? 7 : -3), Y, X - (s > 0 ? 7 : -3) + 3, Y + 4, WD); box(X - 8, 238, X + 10, 243, WD, { bias: 0.5 }); box(X + (s > 0 ? 6 : -8), 243, X + (s > 0 ? 9 : -5), 270, WD); }
  line(330, 14, 330, 60, 0, IR, { bias: 0.6 }); cyl(330, 56, 66, k => 3 + k * 15, CU); lamp(330, 74, BR);
}
function tlSpare(c) {
  const N = tlMat, { box, cyl, ell, line, shade, lamp } = tlBrush(c), BR = tlBrass(), P1 = N('Paper', '#7c8cb0', { light: '#fff4e4' }), P2 = N('Paper2', '#8a98b8', { light: '#fff4e4' }), WB = N('White', '#b0b0b8', { light: '#fffaf0' }), WD = N('Pine', '#96683c'), DK = N('Walnut', '#6a4030'), LIN = N('Sheet', '#c4c6d0', { light: '#ffffff' }), GL = N('Glass', '#6cb0b8', { cold: true, glow: 0.7 }), Q = ['#b85860', '#5c7cb4', '#d8b050', '#6c9c74', '#c88098', '#e0d4bc'].map((h, i) => N('Quilt' + i, h, { light: '#fff4dc' }));
  tlWall(c, 500, 16, (x, y, a) => y < 200 ? [a % 2 ? P1 : P2, 0, 0.2] : y < 205 ? [WB, y < 202 ? 0.9 : -0.7, 0] : [WB, -0.2, 0.8], 5531);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 40; i++) { const x = 8 + i * 16, y = 24 + j * 20 + (i % 2) * 10; if (y > 194) continue; for (const [a, b, h] of [[0, 0, '#ffe2a0'], [1, 0, '#e8a0b0'], [-1, 0, '#e8a0b0'], [0, -1, '#f4c0c8'], [0, 1, '#c87890'], [0, 2, '#6c9480'], [1, 3, '#6c9480']]) { const g = FL.get(x + a, y + b); if (!g) continue; const h0 = hexRGB(h), k = (g[0] + g[1] + g[2]) / 470; c.put(x + a, y + b, packRGB(...h0.map(v => Math.round(clamp(v * k, 0, 255))))); } }
  // the bed, made. The corner's turned down
  shade(52, 262, 214, 270, 0.5); box(48, 176, 54, 270, BR); box(212, 200, 217, 270, BR); for (let i = 0; i < 5; i++) box(48, 182 + i * 9, 51, 184 + i * 9, BR); ell(51, 174, 4, 4, BR); ell(214, 198, 3.6, 3.6, BR); box(54, 250, 212, 258, DK);
  for (let y = 218; y < 262; y++) for (let x = 54; x < 212; x++) { const top = 218 + 3 * Math.sin((x - 54) / 158 * Math.PI) * -1, hem = 256 + 3 * Math.sin(x / 7); if (y < top || y > hem) continue; const qx = Math.floor((x - 54) / 13), qy = Math.floor((y - 214) / 12), e = (x - 54) % 13 < 1 || (y - 214) % 12 < 1; FL.px(x, y, Q[Math.floor(hash2(qx, qy, 5533) * 6)], [0, y < top + 5 ? 1 : 0.1, 0.6], { bias: (e ? -0.9 : 0) + (y < top + 5 ? 0.6 : -0.1) + (((x + y) % 6 === 0) ? 0.35 : 0) }); }
  for (let y = 206; y < 222; y++) for (let x = 58; x < 96; x++) { const u = (x - 77) / 19, v = (y - 214) / 8, d = Math.pow(Math.abs(u), 3) + Math.pow(Math.abs(v), 3); if (d < 1) FL.px(x, y, LIN, [u * 0.6, -v * 0.9, 0.6], { bias: 0.3 - (Math.abs(u) < 0.2 && v > 0 ? 0.5 : 0) }); } for (let y = 217; y < 236; y++) for (let x = 90; x < 90 + 28 - (y - 217) * 1.4; x++) FL.px(x, y, LIN, [0.2, 0.7, 0.6], { bias: 0.2 }); for (let j = 0; j < 3; j++) box(176, 206 + j * 4, 204, 210 + j * 4, [Q[4], LIN, Q[1]][j], { bias: 0.4 });
  // a lamp on a small table, with a book; a chest of drawers with a jug of flowers; a chair with a dressing gown on it
  shade(222, 266, 256, 270, 0.4); box(222, 216, 254, 221, DK, { bias: 0.5 }); box(225, 221, 251, 270, DK); box(228, 226, 248, 242, DK, { bias: 0.6 }); ell(238, 234, 1.6, 1.6, BR); cyl(236, 206, 216, k => 2 + 4 * k, BR); for (let j = -14; j < 6; j++) { const w = 5 + (j + 14) * 0.45; for (let i = -w; i <= w; i++) { const v = 1 - Math.abs(i / w) * 0.7 - Math.abs(j + 2) / 30; c.put(236 + i, 196 + j, PK(j === -14 || j > 4 ? '#b86850' : v > 0.8 ? '#fff6d4' : v > 0.6 ? '#ffe0a4' : v > 0.4 ? '#f4b880' : '#d08868')); } } box(243, 212, 253, 216, Q[0]);
  shade(508, 264, 606, 270, 0.4); box(510, 192, 602, 268, WD, { grain: 0.8 }); box(506, 187, 606, 193, WD, { bias: 0.6 }); for (const Y of [198, 221, 244]) { box(515, Y, 597, Y + 19, WD, { bias: 0.5, grain: 0.7 }); ell(536, Y + 10, 2, 2, BR); ell(576, Y + 10, 2, 2, BR); } cyl(556, 166, 187, k => 5 + 3 * Math.sin(k * 3), GL); for (let i = 0; i < 26; i++) { const a = hash2(i, 1, 5535) * Math.PI, r = 8 + 18 * hash2(i, 2, 5535), X = 556 + Math.cos(a) * r, Y = 162 - Math.sin(a) * r; line(556, 168, X, Y, 0, N('Stem', '#4c8458')); ell(X, Y, 3, 2.8, Q[[0, 2, 4, 5][i % 4]], { bias: 0.6 }); } box(518, 176, 536, 187, DK); box(520, 178, 534, 185, LIN);
  // the window: the moon's on the wrong side of it, and there's a seat under it with a cushion
  for (let y = 66; y < 162; y++) for (let x = 382; x < 466; x++) { const dx = x - 424, top = 104, d = y < top ? Math.hypot(dx, y - top) : Math.abs(dx); if (d > 40) continue; const b = d > 35 || Math.abs(dx) < 2 || Math.abs(y - 112) < 2 || y > 157; if (b) { FL.px(x, y, WB, [dx / 50, y < 80 ? 0.7 : 0.1, 0.65], { bias: d > 38 ? -0.4 : 0.6 }); continue; } const n = flbNoise(x / 16, y / 6, 5537), m = Math.hypot(x - 437, y - 92); c.put(x, y, PK(m < 8 ? '#fffbe4' : m < 9.4 ? '#c8d8f4' : n > 0.66 ? '#5470a0' : n > 0.5 ? '#304a7c' : '#1a2a54')); if (y > 138) c.put(x, y, PK(Math.sin(x / 3 + y * 2) > 0.6 && Math.abs(x - 437) < 9 ? '#c8d8f4' : (x + y) % 5 ? '#14284c' : '#24406c')); }
  box(376, 158, 472, 164, WB, { bias: 0.5 }); shade(372, 164, 476, 176, 0.3); for (let i = 0; i < 3; i++) for (let j = 0; j < 20; j++) for (let q = 0; q < 26 - i * 2; q++) if (i === 0) FL.px(300 + q, 40 + j + 60, DK, [0, q < 2 || j < 2 ? 0.8 : 0, 0.6], { bias: 0.2 }); for (let y = 103; y < 117; y++) for (let x = 303; x < 323; x++) c.put(x, y, PK(y > 111 ? '#3c6c94' : Math.abs(x - 313) < (y - 103) * 0.6 && y > 104 ? '#f0ece0' : '#a8c8dc'));
}
// the back of the clock. The wheels are kept apart, because they go round
const TL_WHEELS = [[176, 128, 66, 36, 1, 6], [286, 196, 40, 22, -1.64, 5], [404, 108, 74, 40, 0.9, 6], [506, 190, 44, 24, -1.5, 5], [106, 226, 30, 16, -2.25, 4]];
function tlWheel(r, teeth, sp, n) {
  const N = 12, R = r + 6, D = R * 2 + 1, B = ['#24161c', '#43281e', '#744a26', '#a87434', '#d8a850', '#ffe49a'].map(PK), out = []; void n;
  for (let s = 0; s < N; s++) { const cv = document.createElement('canvas'); cv.width = cv.height = D; const g = cv.getContext('2d'), im = g.createImageData(D, D), P = new Uint32Array(im.data.buffer), th = s / N * TAU / sp; for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const X = x - R, Y = y - R, d = Math.hypot(X, Y), a = Math.atan2(Y, X), tt = ((a - th) / TAU * teeth % 1 + 1) % 1, tw = 0.5 - 0.16 * clamp((d - r) / 5, 0, 1); if (d > r + 5 || (d > r && Math.abs(tt - 0.5) > tw / 1.3)) continue; const sa = (((a - th) / TAU * sp) % 1 + 1) % 1 - 0.5, sw = Math.abs(sa) * TAU / sp * d, rim = d > r * 0.8, hub = d < r * 0.2, spk = sw < 3 + (r - d) * 0.03; if (!rim && !hub && !spk) continue;
    const lx = -0.55, ly = -0.8, nd = (X * lx + Y * ly) / (d || 1); let v = 2.2; if (d > r) v = 2.4 + nd * 1.4; else if (rim) { const q = (d - r * 0.8) / (r * 0.2); v = 2.6 + (q > 0.86 ? nd * 1.8 : q < 0.14 ? -nd * 1.8 : 0.3 * nd) - (Math.abs(q - 0.5) < 0.08 ? 0.9 : 0); } else if (hub) { v = d < 2.6 ? 0.4 : 3 + nd * 1.4 * (d / (r * 0.2)); } else v = 2 + (sa * Math.sign(Math.cos(a + 0.9)) > 0 ? 0.9 : -0.5); v += (bayer(x, y) - 0.5) * 0.7; P[y * D + x] = B[clamp(Math.round(v), 0, 5)]; } g.putImageData(im, 0, 0); out.push(cv); } return out;
}
function tlClock(c, F) {
  const N = tlMat, { box, cyl, ell, line, shade, lamp } = tlBrush(c), BR = tlBrass(), BD = N('Board', '#34505c', { light: '#ffeecc', shadow: '#0c1020' }), BD2 = N('Board2', '#2c4652', { light: '#ffeecc', shadow: '#0c1020' }), IR = N('Iron', '#444a5e', { cold: true }), OAK = N('Beam', '#5e4034', { light: '#ffe4b8' }), CR = N('Dial', '#b8ae98', { light: '#fffae0' });
  tlWall(c, 400, 18, (x, y, a) => [a % 2 ? BD : BD2, -0.4, 1], 5541); for (const [X, w] of [[-8, 26], [222, 16], [340, 16], [628, 22]]) { box(X, 14, X + w, 270, OAK, { grain: 1.3, gx: 2, gy: 17 }); shade(X + w, 14, X + w + 1, 270, 0.2); } for (const Y of [36, 236]) { shade(-8, Y + 14, 648, Y + 26, 0.45); box(-8, Y, 648, Y + 14, OAK, { grain: 1.3, gx: 17 }); for (let x = 8; x < 640; x += 58) ell(x, Y + 7, 2.6, 2.6, IR, { bias: 0.8 }); }
  // the dial, from behind: the light comes through it, and the numbers are the wrong way round
  for (let y = -52; y <= 52; y++) for (let x = -52; x <= 52; x++) { const d = Math.hypot(x, y), X = 566 + x, Y = 120 + y; if (d > 52) continue; const a = Math.atan2(y, x), h = ((a / TAU * 12) % 1 + 1.5) % 1 - 0.5, m = ((a / TAU * 60) % 1 + 1.5) % 1 - 0.5, tk = (d > 34 && d < 45 && Math.abs(h) * TAU / 12 * d < 1.7) || (d > 46 && d < 48 && Math.abs(m) < 0.2); FL.px(X, Y, d > 48 ? BR : tk ? IR : CR, [x / 60, -y / 60, 0.7], { bias: d > 48 ? 0.4 : tk ? -0.6 : 0.8 - d / 90 + (flbNoise(x / 9, y / 9, 5543) - 0.5) * 0.6 }); }
  for (const [a, l, w] of [[-2.2, 34, 1], [0.7, 22, 2]]) line(566, 120, 566 + Math.cos(a) * l, 120 + Math.sin(a) * l, w, IR, { bias: -0.4 }); ell(566, 120, 4, 4, BR);
  for (const [x, y, r] of TL_WHEELS) { fieldPool(c, x + 6, y + 9, r + 6, r + 6, [4, 6, 18], 0.5); box(x - 3, y - 3, x + 4, y + 4, IR); } line(320, 14, 320, 34, 0, IR); lamp(318, 52, BR); for (const X of [54, 586]) lamp(X, 150 + (X > 300 ? 50 : 0), BR);
  F.wheels = [].concat(...TL_WHEELS.map(([, , r, n, , sp]) => tlWheel(r, n, sp)));
}
function tlPaint(S) {
  const F = FIELDS.towerlift, M = Stage.M; flMats(); const crop = (cv, y0, h) => { const o = document.createElement('canvas'); o.width = cv.width; o.height = h; o.getContext('2d').drawImage(cv, 0, y0, cv.width, h, 0, 0, cv.width, h); return o; };
  F.strips = TL_ROOMS.map((R, i) => { const c = fieldCanvas(); FL.begin(c, R.lit); R.paint(c, F); const { box, ell, shade } = tlBrush(c), BR = tlBrass(), JO = tlMat('Joist', '#54382c', { light: '#ffe4b8' }), IR = tlMat('Iron', '#444a5e', { cold: true });
    // the slab over it, cut through: boards, joists, a brass lip; and the toothed rail the floor climbs by, down each side
    shade(-8, 14, 648, 34, 0.7); box(-8, 0, 648, 4, JO, { bias: 0.5, grain: 1, gx: 13 }); box(-8, 4, 648, 11, IR, { bias: -0.6 }); for (let x = -6; x < 648; x += 38) box(x, 3, x + 13, 12, JO, { bias: 0.3 }); box(-8, 11, 648, 14, BR, { bias: 0.2 });
    for (const X of [20, 608]) { shade(X + 12, 0, X + 13, 270, 0.1); for (let y = 0; y < 270; y++) { for (let q = 0; q < 12; q++) FL.px(X + q, y, IR, [(q - 6) / 8, 0, 0.7], { bias: q < 1 ? 0.8 : q > 10 ? -0.9 : 0 }); if (y % 10 < 5) for (let q = 2; q < 10; q++) FL.px(X + q, y, BR, [(q - 6) / 8, y % 10 < 1 ? 1 : 0, 0.7], { bias: y % 10 < 1 ? 0.9 : y % 10 > 3 ? -1 : 0 }); } }
    for (let y = 0; y < 270; y++) for (let x = -c.M; x < AW + c.M; x++) { const d = Math.abs(x - 320) / 420, a = clamp((d - 0.52) * 0.9, 0, 0.4); if (a > 0.03) fieldShade(c, x, y, a, [5, 6, 18]); } void ell; void i; return crop(c.done(), M, 270); });
  { const c = fieldCanvas(), N = (n, b, q = {}) => matGet('lrm' + n, b, q); FL.begin(c, F.lit); lrGround(c, { BR: N('Brass', '#b88436', { light: '#fff2bc', glow: 0.5 }), STN: N('Stone', '#8a8a98', { light: '#fff8e8' }), STN2: N('Stone2', '#76788a'), GRN: N('Green', '#2c5c58', { light: '#c8f4dc' }), DRK: N('Dark', '#3a3e54') }, true);
    for (let y = 206; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) { if (!FL.get(x, y) || lrFloor(x, y)[0] > 1.045) continue; const d = Math.hypot((x - 320) / 420, (y - 210) / 260), a = clamp((d - 0.68) * 0.9, 0, 0.5); if (a > 0.03) fieldShade(c, x, y, a, [5, 6, 18]); } F.floor = crop(c.done(), 206 + M, AH - 206 + M); }
  { const c = fieldCanvas(); for (let y = 200; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) if (bayer(x, y) < clamp((y - 204) / 40, 0, 1) * 0.9) c.put(x, y, PK('#05060f')); F.dark = crop(c.done(), 200 + M, AH - 200 + M); }
  flToStage(F); F.lanterns = []; F.feet = []; F.lights = [{ x: 320, y: 90, r: 330, col: [255, 214, 160], a: 0.4 }, { x: 320, y: 256, r: 330, ry: 0.4, col: [255, 236, 206], a: 0.36 }];
  const b = fieldCanvas(); b.fill(-M, -M, AW + 2 * M, AH + 2 * M, PK('#05060f')); S.bg = b.done(); S.front = fieldCanvas().done();
}
FIELDS.towerlift = {
  name: 'The Way Up', sun: { x: 320, y: 60 }, sunCol: [190, 170, 130], amb: [0.6, 0.6, 0.72], lanterns: [], paint: tlPaint,
  lit: { key: { dir: [0, 0.8, 0.6], col: [240, 222, 196], k: 0.4 }, sky: [120, 124, 156], ground: [100, 92, 104], amb: 0.7, tint: 0.5, haze: [30, 36, 60], shadowCol: [8, 10, 26], shadowA: 0.45, shadowFrom: [320, 60], points: [{ x: 320, y: 90, fy: 240, r: 330, col: [255, 214, 160], k: 0.6, z: 34 }] },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.towerlift = null;
// where a room's own height Y is on the screen just now
const tlY = (i, Y = 0) => TLF.base - TLF.H + Y + (TLF.E - i) * TLF.H;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.towerlift = {
  back(q, t) {
    const F = FIELDS.towerlift, M = Stage.M; if (!F.strips) return; for (let i = -1; i < 5; i++) { const y = Math.round(tlY(i)); if (y > 330 || y + 270 < -M) continue;
      if (i === 4) { const L = Stage.cache.lamproom; if (!L || !L.bg) continue; const d = y - tlTop4(); q.save(); q.beginPath(); q.rect(-M, -M, AW + 2 * M, d + TLF.base + M + 1); q.clip(); q.translate(0, d); q.drawImage(L.bg, -M, -M); FIELD_ANIM.lamproom.back(q, t); q.restore(); continue; }
      q.drawImage(F.strips[Math.max(0, i)], -M, y); if (i === 3 && F.wheels) TL_WHEELS.forEach(([x, Y, r, , s, sp], k) => { const n = 12, a = (TLF.E * 9 + t * 0.05) * s * sp / TAU, f = Math.floor(((a % 1 + 1) % 1) * n) % n, w = F.wheels[k * n + f]; q.drawImage(w, x - (w.width >> 1), y + Y - (w.height >> 1)); });
      if (i === 1) for (let k = 0; k < 7; k++) { const T = 1.8, u = ((t + k * T / 7) % T) / T; q.globalAlpha = 0.5 * Math.sin(Math.PI * u); faPx(q, 116 + 5 * Math.sin(u * 5 + k) + u * 7, y + 168 - 26 * u, '#f0f4f8'); q.globalAlpha = 1; } }
    q.drawImage(F.dark, -M, 200); q.drawImage(F.floor, -M, 206);
  },
  glow(g, t) {
    const E = TLF.E; for (let i = 0; i < 4; i++) { const R = TL_ROOMS[i], near = 1 - Math.min(1, Math.abs(E - i)); for (const [x, Y, k] of R.lamps) { const y = tlY(i, Y); if (y < -60 || y > 205) continue; const w = faFlick(t, x + Y), C = k === 'fire' ? [255, 120, 50] : [255, 196, 120]; faBlob(g, x, y, 20, [255, 214, 150], (k === 'fire' ? 0.2 : 0.34) * w); faBlob(g, x, y, 78, C, 0.12 * w); }
      if (near > 0.02) { g.save(); g.translate(320, 266); g.scale(1, 0.34); faBlob(g, 0, 0, 300, R.col, 0.13 * near); g.restore(); } }
  },
};
const tlTop4 = () => TLF.base - TLF.H;
