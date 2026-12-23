'use strict';
// THE WORKROOM (2026-12-24, area 4 act 3; docs/plan/72-the-far-secret-bosses.md section 4.6): the Tailor's. No walls. Rails of cloth going off into the
// dark, and every cloth is a place: a night, deep water, grass with the wind in it, three different sunsets, snow. They are hung up, so they move a little, and
// what is in them goes on moving: the stars turn over, the grass goes down and comes up. Chalk on the boards where something very large was cut out. A tape
// measure along the edge of the floor. One lamp over the table, and a thread that comes down from a long way up.
//   FIELDS.workroom   the fight, and the scene before it (js/loosethread.js)
const WKR_BASE = 206, WKR_LAMP = [548, 92];
// the front rail: [which place, left, wide, tall]; the rails behind it, smaller and darker each time
const WKR_RAIL = [['night', -14, 84, 150], ['sea', 84, 78, 146], ['grass', 176, 82, 148], ['dusk1', 272, 52, 142], ['dusk2', 330, 50, 144], ['dusk3', 386, 54, 141]];
const WKR_FAR = [
  { y: 74, k: 0.62, dim: 0.5, x: 6, L: ['snow', 'dusk2', 'night', 'grass', 'sea', 'dusk1', 'storm', 'snow', 'night', 'dusk3', 'grass'] },
  { y: 96, k: 0.4, dim: 0.76, x: -10, L: ['sea', 'storm', 'dusk3', 'snow', 'night', 'grass', 'dusk1', 'sea', 'dusk2', 'night', 'storm', 'snow', 'grass', 'sea', 'dusk1', 'night', 'dusk2'] },
];
const WKR_P = {
  night: ['#07071c', '#0e0e30', '#191a4c', '#2b2868', '#473c8a', '#7458a8', '#b084bc', '#e8bcc8'], sea: ['#031420', '#052836', '#0a424e', '#14606a', '#2a8486', '#58ac9e', '#a0d8b8', '#e8fbe0'],
  sky: ['#4a86b4', '#6ca6c8', '#94c4d8', '#bcdce0', '#e0eee4', '#fbfaea'], leaf: ['#12301f', '#1c4a2c', '#2e6a34', '#4e8c3c', '#7cae48', '#b2cc60', '#e6ea98'],
  dusk1: ['#2a1030', '#5a1c44', '#962c4c', '#cc4a48', '#f07a48', '#fcae5a', '#ffdc88', '#fff6cc'], dusk2: ['#1c1640', '#3a2468', '#643484', '#984a94', '#cc6c9c', '#ee9ca4', '#fccab4', '#fff0dc'], dusk3: ['#10242c', '#1e4448', '#3c685c', '#6c8c60', '#a8ac5c', '#dcc85c', '#f8e47c', '#fffac0'],
  snow: ['#2a3450', '#465474', '#6c7c9a', '#98a8c0', '#c0cede', '#e2ebf2', '#ffffff'], storm: ['#0c1018', '#181f2c', '#283244', '#3e4a60', '#5c6a80', '#8894a6', '#c4ced8'],
};
const wkrIn = (L, v, x, y) => L[clamp(Math.floor(v + (bayer(x, y) - 0.5) * 1.1 + 0.5), 0, L.length - 1)];
// what is in a cloth at a point of it (x along, y down, w by h): a colour, or how far along its own ramp it is
function wkrPlace(id, x, y, w, h) {
  const u = x / w, v = Math.min(1, y / h), P = WKR_P;
  if (id === 'night') { const m = Math.hypot(x - w * 0.66, y - h * 0.24), c = Math.hypot(x - w * 0.6, y - h * 0.215); if (m < 9 && c > 7.6) return ['', c > 9.4 ? '#fffbe8' : '#e8d8b0']; const s = hash2(x, y, 4811), b = Math.exp(-Math.pow((u - 0.2 - v * 0.8) / 0.16, 2)); if (s > 0.988 - 0.02 * b && v < 0.8) return ['', s > 0.996 ? '#ffffff' : '#b8b8f0']; const hill = 0.86 + 0.05 * Math.sin(u * 7 + 1) + 0.02 * Math.sin(u * 23); if (v > hill) return [P.night, 0.4]; return [P.night, 0.9 + 4.6 * Math.pow(v / 0.86, 2.4) + 1.6 * b * (flbNoise(x / 6, y / 6, 4813) - 0.2) + 1.2 * Math.max(0, 1 - m / 22)]; }
  if (id === 'sea') { const sh = Math.max(0, Math.sin((x + y * 0.42) / 9.5 + 1.3)) * (1 - v) * (0.5 + 0.5 * flbNoise((x + y * 0.42) / 17, 2, 4817)), weed = v > 0.74 && Math.sin(x * 0.9 + Math.sin(y * 0.16) * 2) > 0.72 - (v - 0.74) * 1.4 && flbNoise(x / 7, 3, 4819) > 0.42; return weed ? [P.sea, 0.5 + 1.4 * (1 - v)] : [P.sea, 5.4 * Math.pow(1 - v, 1.5) + 0.9 + 2.3 * sh + (flbNoise(x / 12, y / 5, 4821) - 0.5)]; }
  if (id === 'grass') { const hz = 0.46 + 0.05 * Math.sin(u * 5 + 0.6); if (v < hz) { const c = flbNoise(x / 17, y / 7, 4823), t = 1.2 + 3 * (v / hz) + (c > 0.56 ? 3 * (c - 0.5) * 3 : 0); return [P.sky, t]; } const far = (v - hz) / (1 - hz), bl = hash2(x, Math.floor((y + hash2(x, 1, 4825) * 9) / (3 + 7 * far)), 4827), wv = Math.sin(x / 11 - far * 6 + Math.sin(y / 13) * 1.4); return [P.leaf, 4.6 - 2.6 * far + 1.4 * wv * (0.5 + 0.5 * far) + (bl - 0.5) * 2.2]; }
  if (id.startsWith('dusk')) { const R = P[id], n = +id[4], sx = w * [0, 0.5, 0.3, 0.66][n], sy = h * [0, 0.52, 0.6, 0.44][n], hz = [0, 0.62, 0.7, 0.58][n], d = Math.hypot(x - sx, y - sy); if (v < hz) { const r = [0, 8, 6, 11][n]; if (d < r) return ['', R[7]]; const bar = flbNoise(x / 26, y / (3.4 + 3 * (1 - v)), 4829 + n) > 0.56 + 0.1 * n - 0.1; return [R, 0.7 + 5.2 * Math.pow(v / hz, 1.5) + 2.2 * Math.exp(-d / 17) - (bar ? 1.7 : 0)]; }
    if (n === 2) { const top = hz + 0.05 + 0.06 * Math.abs(Math.sin(x * 0.12 + 1)) * flbNoise(x / 9, 1, 4831); return [R, v > top ? 0.2 : 4.6]; }
    const k = (v - hz) / (1 - hz), gl = Math.abs(x - sx) < 4 + 12 * k && Math.sin(y * 1.7 + x * 0.24) > 0.1; return [R, gl ? 6.4 - 1.6 * k : 3.4 - 2.6 * k + (Math.sin(y * 1.3 + x * 0.12) > 0.55 ? 0.8 : 0)]; }
  if (id === 'snow') { const hz = 0.62 + 0.05 * Math.sin(u * 4), tree = v < hz + 0.02 && v > hz - 0.24 * (0.5 + hash2(Math.floor(x / 7), 1, 4833)) && Math.abs((x % 7) - 3.5) < (v - hz + 0.26) * 13; return tree ? [P.snow, 0.6 + (hash2(x, y, 4835) > 0.72 ? 3 : 0)] : v < hz ? [P.snow, 1 + 2.4 * v / hz + (hash2(x, y, 4837) > 0.965 ? 3 : 0)] : [P.snow, 4.6 + 1.2 * Math.sin(x / 13 + v * 9) + (flbNoise(x / 9, y / 4, 4839) - 0.5) * 1.6]; }
  const cl = flbNoise(x / 19 + y / 40, y / 9, 4841), bolt = Math.abs(x - w * 0.5 - 7 * Math.sin(y * 0.21) - 4 * Math.sin(y * 0.6)) < 0.8 && v > 0.3 && v < 0.78; return bolt ? ['', '#f4f8ff'] : [P.storm, 0.8 + 4 * cl * (1 - 0.4 * v) + (Math.sin(x * 1.1 + y * 0.5) > 0.93 ? 1.3 : 0)];
}
// a cloth on its own canvas: the place, and the folds it hangs in
const WKR_C = {};
function wkrCloth(id, w, h, dim = 0) {
  const key = [id, w, h, dim].join(); if (WKR_C[key]) return WKR_C[key]; const c = document.createElement('canvas'); c.width = w; c.height = h + 6; const q = c.getContext('2d'), I = q.createImageData(w, h + 6), sd = hash2(w, h, id.length * 7 + id.charCodeAt(0)), f1 = 2.4 + 2 * sd, bg = [14, 11, 26];
  for (let x = 0; x < w; x++) {
    const u = x / w, hem = h + 2.6 * Math.sin(u * TAU * f1 + sd * 6) - 1;
    for (let y = 0; y < Math.min(hem, h + 5); y++) {
      const v = y / h, ph = u * TAU * f1 + sd * 6 + 0.5 * Math.sin(v * 3 + sd * 9), fo = Math.sin(ph) * 0.62 + 0.38 * Math.sin(ph * 2.3 + 1), nx = Math.cos(ph) * (0.35 + 0.65 * v), r = wkrPlace(id, x, y, w, h); let col = r[0] ? wkrIn(r[0], r[1] + fo * 1.05 * (0.5 + 0.5 * v) + nx * 0.5, x, y) : r[1];
      let n = parseInt(col.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255, m = 1 + 0.12 * fo; if (x < 1 || x > w - 2 || y > hem - 2) m *= 0.45; else if (y > hem - 4) m *= 1.16; if (y < 3) m *= 0.6; if (fo < -0.72) m *= 0.8;
      const o = (y * w + x) * 4; I.data[o] = lerp(clamp(R * m, 0, 255), bg[0], dim); I.data[o + 1] = lerp(clamp(G * m, 0, 255), bg[1], dim); I.data[o + 2] = lerp(clamp(B * m, 0, 255), bg[2], dim); I.data[o + 3] = 255;
    }
  }
  q.putImageData(I, 0, 0); return (WKR_C[key] = c);
}
// hung up, and moving: a slow wave along it, more at the hem than at the rail. In strips two wide
function wkrHang(q, id, x, y, w, h, t, sd, dim = 0) {
  const c = wkrCloth(id, w, h, dim); for (let i = 0; i < w; i += 2) { const s = 1.6 * Math.sin(t * 0.7 + i * 0.075 + sd * 5) + 0.9 * Math.sin(t * 1.13 + i * 0.16 + sd * 3), n = Math.round(h * 0.45); q.drawImage(c, i, 0, 2, n, x + i, y, 2, n); q.drawImage(c, i, n, 2, h + 6 - n, x + i, y + n + Math.round(s * 0.5) - 1, 2, h + 6 - n); }
}

// one small shelf with one small roll on it, and a label
const WKR_ABC = { T: '111010010010010', U: '101101101101111', E: '111100110100111', S: '111100111001111', D: '110101101101110', A: '010101111101101', Y: '101101010010010' };
function wkrShelf(q) {
  const X = 458, Y = 124, R = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); }; R(X - 1, Y - 1, 40, 5, '#120a1c'); R(X, Y, 38, 1, '#c89468'); R(X, Y + 1, 38, 2, '#7c5846'); R(X + 3, Y + 4, 1, 5, '#c8a860'); R(X + 34, Y + 4, 1, 5, '#c8a860');
  R(X + 7, Y - 9, 22, 9, '#120a1c'); for (let j = 0; j < 7; j++) R(X + 8, Y - 8 + j, 20, 1, ['#e0e4d8', '#c0c8bc', '#a8b2a6', '#98a498', '#8c988e', '#76827a', '#5c665f'][j]); for (const i of [2, 7, 12, 17]) R(X + 8 + i, Y - 8, 1, 7, '#7e8a80'); R(X + 28, Y - 8, 2, 7, '#c8a87c'); R(X + 28, Y - 6, 1, 3, '#4a3428');
  R(X + 2, Y + 7, 33, 9, '#5a4428'); R(X + 3, Y + 8, 31, 7, '#f4e8c8'); [...'TUESDAY'].forEach((c, n) => { q.fillStyle = '#3a2434'; for (let k = 0; k < 15; k++) if (WKR_ABC[c][k] === '1') q.fillRect(X + 5 + n * 4 + k % 3, Y + 9 + Math.floor(k / 3), 1, 1); });
}

FIELDS.workroom = {
  name: 'The Workroom', sun: { x: WKR_LAMP[0], y: WKR_LAMP[1] }, sunCol: [255, 226, 172], amb: [0.7, 0.68, 0.84], lanterns: [],
  lit: { key: { dir: [0.4, 0.7, 0.6], col: [255, 222, 164], k: 0.62 }, sky: [96, 92, 158], ground: [120, 84, 96], amb: 0.62, tint: 0.4, haze: [30, 24, 52], shadowCol: [12, 8, 26], shadowA: 0.5, shadowFrom: [WKR_LAMP[0], 120], points: [{ x: WKR_LAMP[0], y: WKR_LAMP[1], fy: 224, r: 210, col: [255, 218, 150], k: 1.1 }] },
  paint(S) {
    const F = FIELDS.workroom, c = fieldCanvas(), { put } = c; flMats(); FL.begin(c, F.lit); const N = (n, b, q = {}) => matGet('wkr' + n, b, { light: '#ffe8c0', shadow: '#140c26', ...q }), WD = N('Wood', '#6a4a44'), WD2 = N('Wood2', '#5a3e42'), WD3 = N('Wood3', '#7c5846'), IRON = N('Iron', '#565a72', { cold: true }), BR = N('Brass', '#b08a44'), LIN = N('Linen', '#d8c8b0'), RED = N('Red', '#a83440'), TAPE = ['#5a3c10', '#c89428', '#f4cc50', '#fff2b0'].map(PK);
    const D = ['#07050f', '#0a0816', '#0f0b1f', '#150f2a', '#1c1436', '#261a42'].map(PK), base = WKR_BASE;
    // ---- the dark there where a wall would be
    for (let y = -c.M; y < base + 6; y++) for (let x = -c.M; x < AW + c.M; x++) { const v = 0.6 + 3 * Math.pow(clamp(y / base, 0, 1), 2) + 1.5 * Math.exp(-Math.pow((x - 520) / 150, 2) - Math.pow((y - 110) / 90, 2)) + (flbNoise(x / 70, y / 40, 4851) - 0.5) * 1.4 + (bayer(x, y) - 0.5) * 1.2; put(x, y, D[clamp(Math.round(v), 0, 5)]); }
    // ---- the rails: thin pipes, one behind another, going off to a point nobody has got to
    for (const [y, col, hi] of [[93, '#241c38', '#38304e'], [71, '#3a3450', '#5c5674']]) for (let x = -c.M; x < AW + c.M; x++) { put(x, y, PK(hi)); put(x, y + 1, PK(col)); }
    for (let x = -c.M; x < 452; x++) for (let j = 0; j < 4; j++) FL.px(x, 48 + j, IRON, [0, j < 1 ? 0.9 : j > 2 ? -0.8 : 0.2, 0.7], { bias: j < 1 ? 1 : 0 }); for (const px of [-4, 74, 170, 264, 448]) for (let y = 40; y < base + 4; y++) for (let w = 0; w < 4; w++) FL.px(px + w, y, IRON, [(w - 1.5) * 0.5, 0, 0.7], { bias: y < 44 ? 0.8 : 0 });
    for (const px of [-4, 74, 170, 264, 448]) { for (let i = -8; i < 12; i++) for (let j = 0; j < 3; j++) FL.px(px + i, base + 3 + j, IRON, [0, j < 1 ? 0.9 : -0.3, 0.7], { bias: j < 1 ? 0.7 : -0.4 }); fieldPool(c, px + 2, base + 7, 14, 3, [10, 6, 22], 0.6); }
    // ---- the floor: long old boards, waxed, dust in the joins
    const row = v => { const k = clamp((v - base) / 168, 0, 1.1); return Math.log(0.5 + 1.35 * k) * 11; };
    for (let y = base; y < AH + c.M; y++) { const v = row(y), r = Math.floor(v), line = Math.floor(row(y - 1)) !== r, sc = 0.55 + 1.2 * clamp((y - base) / 154, 0, 1.1); for (let x = -c.M; x < AW + c.M; x++) {
      const X = (x - 320) / sc + 900 + hash2(r, 1, 4853) * 140, W = 150, col = Math.floor(X / W), fx = X - col * W, id = hash2(col, r, 4855), gr = flbNoise(X / 24, v * 7, 4857), wx = flbNoise(x / 36, y / 8, 4859); if (line) { put(x, y, D[1]); continue; }
      FL.px(x, y, id < 0.4 ? WD : id < 0.72 ? WD2 : WD3, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.9 + (fx < 1.1 / sc ? -1.5 : 0) + (id - 0.5) * 0.8 + (gr - 0.5) * 1.5 + (wx > 0.6 ? 0.5 : 0) });
    } }
    // the colours of the front cloths, lying in the wax
    for (const [id, x0, w] of WKR_RAIL) { const G = { night: [84, 70, 160], sea: [60, 150, 150], grass: [140, 180, 90], dusk1: [250, 130, 80], dusk2: [220, 120, 170], dusk3: [236, 214, 100] }[id]; for (let y = base + 5; y < base + 66; y++) { const k = (y - base - 5) / 61; for (let x = x0 - 6 * k; x < x0 + w + 6 * k; x++) { const e = Math.min(1, Math.min(x - x0 + 6 * k, x0 + w + 6 * k - x) / 9); fieldShade(c, Math.round(x), y, 0.3 * (1 - k) * (1 - k) * e * (0.6 + 0.6 * flbNoise(x / 9, y / 3, 4861)), G); } } }
    // ---- the tape measure, tacked along the edge of the floor, all the way to wherever it goes
    for (let x = -c.M; x < AW + c.M; x++) for (let j = 0; j < 5; j++) { const inch = ((x % 12) + 12) % 12, tick = j < (inch === 0 ? 4 : inch === 6 ? 3 : inch % 3 === 0 ? 2 : 0); put(x, base - 1 + j, j === 4 ? TAPE[0] : tick ? TAPE[0] : j === 0 ? TAPE[3] : (bayer(x, j) > 0.75 ? TAPE[1] : TAPE[2])); }
    // ---- chalk: somebody has cut something out of here, and it was about the size of a house
    const chalk = (P, dash) => { let d = 0; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.hypot(x1 - x0, y1 - y0); for (let k = 0; k < L; k += 0.5) { d += 0.5; if (dash && d % 11 > 6.5) continue; const x = Math.round(lerp(x0, x1, k / L)), y = Math.round(lerp(y0, y1, k / L)); if (hash2(x, y, 4863) > 0.2) fieldShade(c, x, y, 0.62, [236, 226, 236]); if (hash2(x, y, 4865) > 0.7) fieldShade(c, x, y + 1, 0.3, [236, 226, 236]); } } };
    const arc = (cx, cy, rx, ry, a0, a1) => Array.from({ length: 41 }, (_, i) => { const a = lerp(a0, a1, i / 40); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    chalk(arc(318, 308, 168, 34, Math.PI * 1.04, Math.PI * 1.9), false); chalk(arc(318, 308, 178, 39, Math.PI * 1.04, Math.PI * 1.9), true); chalk([[154, 300], [120, 352], [300, 366]], false); chalk([[478, 296], [520, 344], [604, 350]], false); chalk(arc(560, 300, 44, 12, 0, TAU), true); chalk([[60, 258], [150, 250], [156, 262], [66, 272], [60, 258]], false); for (const [x, y] of [[238, 278], [402, 281], [318, 274]]) chalk([[x - 4, y - 2], [x + 4, y + 2]], false), chalk([[x + 4, y - 2], [x - 4, y + 2]], false);
    // ---- the table: long, scarred, a cloth half cut on it, a pin cushion, a notebook, and the rolls under it
    { const X = 474, W = 150, Y = 170; fieldPool(c, X + W / 2, base + 14, 92, 9, [10, 6, 22], 0.62); for (const lx of [X + 5, X + W - 14]) for (let y = Y + 8; y < base + 12; y++) for (let w = 0; w < 9; w++) FL.px(lx + w, y, WD2, [(w - 4) / 6, 0, 0.7], { bias: (y - Y) % 13 < 2 ? 0.8 : 0 });
      for (const [rx, ry, r, m] of [[X + 26, 201, 8, 'dusk2'], [X + 45, 203, 7, 'sea'], [X + 62, 200, 9, 'snow'], [X + 84, 203, 7, 'dusk1'], [X + 102, 201, 8, 'grass'], [X + 120, 204, 6, 'night']]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r) continue; const L = WKR_P[m === 'grass' ? 'leaf' : m], sp = (d * 1.4 + Math.atan2(j, i) / TAU * 2.8) % 2.8 < 1; put(rx + i, ry + j, PK(d < 1.6 ? '#1c1016' : d > r - 1 ? L[0] : L[clamp(Math.round((sp ? 1.6 : 3.6) + (i + j < 0 ? 1.4 : 0)), 0, L.length - 1)])); }
      for (let x = X; x < X + W; x++) { for (let j = 0; j < 9; j++) FL.px(x, Y + j, WD3, [0, 1, 0.4], { flat: true, noMark: true, bias: 0.4 + (flbNoise(x / 20, j, 4867) - 0.5) * 1.6 - (hash2(x >> 2, j, 4869) > 0.93 ? 1.4 : 0) }); for (let j = 9; j < 14; j++) FL.px(x, Y + j, WD3, [0, j < 10 ? 0.7 : -0.2, 0.8], { bias: -0.6 }); }
      for (let i = 0; i < 78; i++) { const x = X + 40 + i, top = Y - 1 + 1.2 * Math.sin(i * 0.2), cut = i > 46 && i < 50; for (let j = 0; j < 7 + (i > 58 ? (i - 58) * 1.5 : 0); j++) { if (cut && j < 7) continue; const r = wkrPlace('dusk1', i, 26 + j * 6, 78, 70); put(x, Math.round(top + j), PK(r[0] ? wkrIn(r[0], r[1] + Math.sin(i * 0.4) * 0.6, x, j) : r[1])); } }
      for (let j = 0; j < 9; j++) for (let i = -8; i <= 8; i++) { const e = Math.hypot(i / 8, (j - 6) / 6.5); if (e < 1) FL.px(X + 24 + i, Y - 8 + j, RED, [i / 9, 0.7 - j / 9, 0.6], {}); } for (let i = 0; i < 9; i++) { const x = X + 17 + Math.round(hash2(i, 1, 4871) * 14), h = 3 + hash2(i, 2, 4871) * 4; for (let j = 0; j < h; j++) put(x, Y - 7 - j, PK('#a8b0c8')); put(x, Math.round(Y - 8 - h), PK(['#ffffff', '#ff6a70', '#ffd860'][i % 3])); }
      for (let i = 0; i < 22; i++) for (let j = 0; j < 5; j++) FL.px(X + 120 + i, Y - 1 + j - (i < 11 ? 0 : 0), LIN, [i < 11 ? -0.3 : 0.3, 1, 0.4], { flat: true, bias: i === 11 ? -1.6 : (j === 1 || j === 3) && i % 11 > 1 && i % 11 < 9 ? -1.5 : 0.8 });
    }
    // the lamp: a tin shade on a cord from nowhere
    { const [lx, ly] = WKR_LAMP; for (let y = -c.M; y < ly - 14; y++) put(lx, y, PK(y % 5 ? '#3a3048' : '#6a5a6c')); for (let j = 0; j < 14; j++) for (let i = -(5 + j * 1.3); i <= 5 + j * 1.3; i++) FL.px(Math.round(lx + i), ly - 14 + j, N('Shade', '#4c6a5c'), [i / (6 + j * 1.3), 0.5, 0.6], { bias: j > 12 ? 1.4 : 0.2 }); for (let j = 0; j < 4; j++) for (let i = -4 + j; i <= 4 - j; i++) put(lx + i, ly + j, PK(j < 2 ? '#fffbe0' : '#ffe098')); }
    // a dressmaker's dummy, very tall, with one shoulder done; a small shelf, and one small roll on it with a label
    { const X = 612, Y = 120; for (let y = 176; y < base + 12; y++) for (let w = 0; w < 3; w++) FL.px(X - 1 + w, y, WD, [(w - 1) * 0.6, 0, 0.7], {}); for (let i = -11; i <= 11; i++) for (let j = 0; j < 3; j++) FL.px(X + i, base + 10 + j, WD, [0, j < 1 ? 0.9 : -0.2, 0.7], {}); for (let y = 0; y < 62; y++) { const k = y / 62, w = y < 8 ? 5 : 15 - 6.5 * Math.sin(clamp((k - 0.12) / 0.62, 0, 1) * Math.PI) * (k < 0.75 ? 1 : 0.4) + (k > 0.72 ? 4 * (k - 0.72) * 3 : 0); for (let i = -w; i <= w; i++) FL.px(Math.round(X + i), Y + y, LIN, [i / (w + 1), 0.1, 0.7], { bias: -0.5 + (Math.abs(i) < 0.6 ? -1.2 : 0) + (Math.abs(y - 30) < 1 ? -1.2 : 0) }); if (y > 5 && y < 40) for (let i = 1; i <= w + 1; i++) { const r = wkrPlace('night', i * 3, y * 2, 60, 100); put(Math.round(X + i), Y + y, PK(r[0] ? wkrIn(r[0], r[1] + 0.6, X + i, y) : r[1])); } } for (let j = 0; j < 5; j++) for (let i = -2; i <= 2; i++) FL.px(X + i, Y - 5 + j, BR, [i / 3, 0.4, 0.6], {}); }
    flToStage(F); F.lanterns = []; F.feet = [];
    F.lights = [{ x: WKR_LAMP[0] - 10, y: 224, r: 190, ry: 0.42, col: [255, 214, 150], a: 0.24 }, { x: 330, y: 224, r: 130, ry: 0.4, col: [255, 160, 130], a: 0.1 }, { x: 60, y: 224, r: 130, ry: 0.4, col: [110, 110, 220], a: 0.1 }];
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.workroom = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.workroom = {
  back(q, t) {
    for (const R of WKR_FAR.slice().reverse()) { let x = R.x - 30; R.L.forEach((id, i) => { const w = Math.round((62 + 26 * hash2(i, R.y, 4873)) * R.k), h = Math.round((168 + 12 * hash2(i, R.y, 4875)) * R.k); if (x > 446 - 40 * R.k && R.k > 0.5) { x += w + 6; return; } wkrHang(q, id, x, R.y, w, h, t, hash2(i, R.y, 4877), R.dim); x += w + 5 + Math.round(6 * hash2(i, 3, 4879)); }); }
    wkrShelf(q);
    WKR_RAIL.forEach(([id, x, w, h], i) => {
      wkrHang(q, id, x, 52, w, h, t, i * 0.37); for (let k = 6; k < w - 3; k += 12) { q.fillStyle = '#c8a860'; q.fillRect(x + k, 47, 3, 1); q.fillRect(x + k - 1, 48, 1, 4); q.fillRect(x + k + 3, 48, 1, 4); q.fillStyle = '#6a4c24'; q.fillRect(x + k, 52, 3, 1); }
      // and what's in them doesn't stop because it has been hung up
      if (id === 'night') for (let s = 0; s < 12; s++) { const a = 0.5 + 0.5 * Math.sin(t * (1.4 + 2 * hash2(s, 1, 4881)) + s * 2); q.globalAlpha = a; const X = x + 4 + hash2(s, 2, 4881) * (w - 8), Y = 60 + hash2(s, 3, 4881) * 84; faPx(q, X, Y, '#ffffff'); if (a > 0.9) { faPx(q, X - 1, Y, '#9c98e8'); faPx(q, X + 1, Y, '#9c98e8'); faPx(q, X, Y - 1, '#9c98e8'); faPx(q, X, Y + 1, '#9c98e8'); } }
      if (id === 'sea') { for (let s = 0; s < 7; s++) { const u = (t * 0.07 + hash2(s, 1, 4883)) % 1; q.globalAlpha = 0.7 * Math.sin(Math.PI * u); faPx(q, x + 6 + hash2(s, 2, 4883) * (w - 12) + 2 * Math.sin(t * 2 + s), 190 - 120 * u, '#d8fbe8'); } const f = (t * 0.05) % 1.4, fx = x + 6 + (w - 22) * f, fy = 120 + 5 * Math.sin(t * 1.2); if (f < 1) { q.globalAlpha = 0.8 * Math.sin(Math.PI * f); q.fillStyle = '#031420'; q.fillRect(Math.round(fx), Math.round(fy), 9, 3); q.fillRect(Math.round(fx) + 2, Math.round(fy) - 1, 5, 5); q.fillRect(Math.round(fx) - 3, Math.round(fy) - 1 + Math.floor(t * 5) % 2, 3, 3); } }
      if (id === 'grass') for (let s = 0; s < 46; s++) { const g = Math.sin(t * 1.6 - s * 0.3); if (g < 0.2) continue; q.globalAlpha = 0.6 * (g - 0.2); const X = x + 3 + (s / 46) * (w - 6), Y = 134 + 58 * hash2(s, 2, 4885); q.fillStyle = '#eef0a4'; q.fillRect(Math.round(X + 2 * g), Math.round(Y), 1, 3); }
      if (id.startsWith('dusk')) for (let s = 0; s < 5; s++) { const g = 0.5 + 0.5 * Math.sin(t * 2.2 + s * 1.9 + i); q.globalAlpha = 0.6 * g; if (id !== 'dusk2') { q.fillStyle = WKR_P[id][7]; q.fillRect(Math.round(x + w * (id === 'dusk1' ? 0.5 : 0.66) - 5 + 10 * hash2(s, 1, 4887)), 146 + s * 9, 4, 1); } }
      q.globalAlpha = 1;
    });
    // a thread, down out of the dark to the table; a needle on the end of it
    const X = 526, n = 118; for (let i = -40; i < n; i++) { const k = i / n, x = X - 8 * Math.sin(k * 2.2) + 1.4 * Math.sin(t * 1.1 + k * 5); q.fillStyle = (i + Math.floor(t * 9)) % 17 === 0 ? '#ffb4ac' : i % 2 ? '#c01c30' : '#ff4458'; q.fillRect(Math.round(x), i + 40, 1, 1); }
    // dust in the lamp light
    for (let i = 0; i < 30; i++) { const T = 7 + 6 * hash2(i, 1, 4889), u = ((t + hash2(i, 2, 4889) * T) % T) / T, x = WKR_LAMP[0] - 74 + 148 * hash2(i, 3, 4889) + 7 * Math.sin(t * 0.5 + i), y = 104 + 92 * u; q.globalAlpha = 0.6 * Math.sin(Math.PI * u) * clamp(1.2 - Math.abs(x - WKR_LAMP[0]) / (18 + (y - 92) * 0.8), 0, 1); faPx(q, x, y, i % 3 ? '#ffe2a8' : '#fff8e0'); } q.globalAlpha = 1;
  },
  front(q, t) { void q; void t; },
  glow(g, t) { const [x, y] = WKR_LAMP, f = 0.94 + 0.06 * faFlick(t * 0.4, 3); faBlob(g, x, y + 3, 26, [255, 230, 170], 0.42 * f); faBlob(g, x, y + 30, 92, [255, 214, 150], 0.13 * f); for (const [X, C] of [[298, [255, 130, 80]], [355, [230, 120, 170]], [413, [240, 220, 110]]]) faBlob(g, X, 128, 44, C, 0.09); faBlob(g, 125, 86, 40, [90, 200, 190], 0.07); },
};
