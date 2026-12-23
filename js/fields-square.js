'use strict';
// THE SQUARE AT NIGHT (plan 72, step 7; 2026-12-23): where the Juggler is met, and fought. A harbour square with tall narrow houses,
// lamps on strings, a small stage with a curtain and a round carpet in front of it. All of it has come down through the wound and
// hangs there in the dark: the paving is broken off along the front, one house is cut open, and the embers are its stars.
// (Area 4's harbour town, plan 71, will want the same square whole. Until then this is the piece of it that fell.)
const SQ_RING = [452, 289, 124, 35], SQ_STG = [350, 552, 92, 207];          // (the carpet: middle, half its width, half its depth; the stage: left, right, top of the curtain, its boards)
// the houses: left edge, width, top of the gable, how tall the gable is
const SQ_H = [[-20, 74, 62, 40], [54, 62, 30, 44], [116, 70, 66, 36], [186, 52, 46, 34]];
const SQ_CUT = [566, 660, 58];          // (the house that is cut open: left wall, right, its broken top)
// lamps on strings: from, to, how far it hangs, how many
const SQ_STR = [[84, 36, 352, 94, 26, 15], [552, 94, 660, 66, 9, 7], [212, 52, 352, 96, 20, 8], [352, 95, 552, 95, 15, 12]];
const sqOn = ([x0, y0, x1, y1, d], k) => [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(Math.PI * k) * d];
const sqLamps = () => { const L = []; for (const s of SQ_STR) for (let i = 1; i < s[5]; i++) L.push(sqOn(s, i / s[5])); return L; };
// how far down the paving goes at x before it is broken off
const sqEdge = x => 344 + Math.sin(x * 0.031 + 2) * 4 + (flbNoise(x / 25, 1, 2801) - 0.5) * 16 + (flbNoise(x / 6, 2, 2801) - 0.5) * 6 - 16 * Math.pow(clamp((x - 520) / 130, 0, 1), 1.4) - 9 * Math.pow(clamp((70 - x) / 90, 0, 1), 1.5);
const sqStep = (h, y) => { const [, w, top, gh] = h, wall = top + gh; if (y >= wall) return w / 2; const n = Math.max(3, Math.round(gh / 8)), k = Math.floor((wall - 1 - y) / (gh / n)); return w / 2 - (k + 1) * (w / 2 - 6) / n; };          // (a stepped gable)
FIELDS.nightsquare = {
  name: 'The Square at Night', sun: { x: 300, y: 60 }, sunCol: [210, 206, 250], amb: [0.62, 0.58, 0.74], lanterns: [],
  lit: {
    key: { dir: [-0.35, 0.6, 0.45], col: [168, 164, 226], k: 0.42 }, sky: [92, 92, 156], ground: [84, 62, 92], amb: 0.86, tint: 0.62,
    haze: [54, 48, 96], shadowCol: [16, 10, 40], shadowA: 0.5, shadowFrom: [452, 120],
    points: [
      { x: 452, y: 150, fy: 262, r: 230, col: [255, 196, 124], k: 0.95, z: 26, pool: false, stage: false },
      { x: 392, y: 112, r: 84, col: [255, 188, 112], k: 0.8, z: 12, pool: false, stage: false }, { x: 512, y: 112, r: 84, col: [255, 188, 112], k: 0.8, z: 12, pool: false, stage: false },
      { x: 262, y: 146, fy: 222, r: 118, col: [255, 184, 104], k: 1.0, z: 12, pool: false }, { x: 30, y: 158, fy: 230, r: 104, col: [255, 180, 100], k: 0.85, z: 12, pool: false },
      { x: 150, y: 172, fy: 222, r: 78, col: [255, 178, 104], k: 0.8, z: 10, pool: false, stage: false }, { x: 612, y: 172, fy: 226, r: 92, col: [255, 184, 112], k: 0.95, z: 10, pool: false },
      { x: 612, y: 112, r: 60, col: [255, 176, 104], k: 0.8, z: 10, pool: false, stage: false }, { x: 84, y: 92, r: 54, col: [255, 178, 104], k: 0.5, z: 10, pool: false, stage: false },
    ],
  },
  paint(S) { sqPaint(S, FIELDS.nightsquare, null); },
};
// (2026-12-24) WH: the same square whole, in the harbour town it belongs to (js/fields-square2.js: its sky, and a house where this one is cut open)
function sqPaint(S, F, WH) {
    const c = fieldCanvas(), { put } = c, [CX, CY, RX, RY] = SQ_RING, [SX0, SX1, SY0, SY1] = SQ_STG; flMats(); FL.begin(c, F.lit);
    const N = (n, b, o = {}) => matGet('sq' + n, b, { light: '#ffdca8', shadow: '#140e34', ...o });
    const W = [N('Teal', '#3c6470'), N('Rose', '#8a5458'), N('Ochre', '#8c6c48'), N('Slate', '#56608c')], TRIM = N('Trim', '#a89c98'), ST = N('Stone', '#605c78'), ST2 = N('Stone2', '#6e6884'), ST3 = N('Stone3', '#524e6c'), JT = N('Joint', '#2a2648');
    const RED = N('Red', '#c03c54', { light: '#ffc0a0', shadow: '#2a0a30', glow: 0.4 }), GOLD = N('Gold', '#c8963a', { light: '#fff4c0', shadow: '#3a1838', glow: 0.5 }), WD = N('Wood', '#7a5238', { shadow: '#1c0e2c' }), CR = N('Cream', '#c0ac98', { shadow: '#2c1c40' }), NAVY = N('Navy', '#2c3468', { shadow: '#0c0a2a' });

    // ---- the dark they hang in: the same folds of light as the rest of the wound, a long way off, and the embers caught in them
    if (WH) WH.sky(c); else {
    const P = ['#6a5c88', '#564c7c', '#463e70', '#383262', '#2c2854', '#221f46', '#1a1838', '#12112c'].map(PK), LX = 296, LY = 128;
    const fold = (x, y) => { const d = (x - LX) / (1 + Math.max(0, y) * 0.0018), q = d / 27 + Math.sin(y * 0.011 + d * 0.013) * 0.9; return 0.65 * flbNoise(q + 50, y / 300, 2811) + 0.35 * flbNoise(q * 2.3 + 90, y / 160, 2813); };
    for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const r = Math.hypot((x - LX) / 1.7, (y - LY) * 1.1) / 190, g = fold(x + 2, y) - fold(x - 2, y), v = 1.3 + r * 4.6 + (-g * 15 * Math.sign(x - LX || 1) + (0.5 - fold(x, y)) * 3) * clamp(r * 1.3, 0, 1) + clamp((y - 200) / 60, 0, 1) * 1.6 + (bayer(x, y) - 0.5) * 0.8;
      put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]);
    }
    const emb = (x, y, b, s) => { put(x, y, PK(b < 0.4 ? '#ffe0a0' : '#f0a058')); if (s > 0) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, PK(s > 1 ? '#ffb858' : '#b85c50')); const R = s > 1 ? 6 : s ? 4 : 2; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j) / R; if (d < 1 && (i || j)) fieldShade(c, Math.round(x) + i, Math.round(y) + j, Math.pow(1 - d, 2) * 0.35, [255, 160, 90]); } };
    for (let i = 0; i < 5200; i++) { const x = -c.M + hash2(i, 1, 2815) * (AW + 32), y = -c.M + hash2(i, 2, 2815) * (AH + 32), cl = flbNoise(x / 38, y / 26, 2817); if (hash2(i, 3, 2815) > (cl > 0.56 ? 0.5 : 0.1)) continue; const b = hash2(i, 4, 2815); emb(x, y, b, b < 0.01 ? 2 : b < 0.07 ? 1 : 0); }
    }
    FL.om.fill(0);

    // ---- the harbour, between the houses and the stage: three masts, leaning, with their lines, and the quay's edge
    for (const [x, top, lean, th, d] of [[258, 44, 0.05, 2, 0.45], [292, 22, -0.045, 3, 0.35], [330, 58, 0.07, 2, 0.5]]) {
      const at = y => x + (206 - y) * lean; for (let y = top; y < 206; y++) for (let i = 0; i < th; i++) FL.px(at(y) + i, y, WD, [i ? 0.5 : -0.5, 0, 0.8], { depth: d, bias: -0.6 });
      const yard = top + 34; for (let i = -22; i <= 22; i++) for (let j = 0; j < 2; j++) FL.px(at(yard) + i, yard + i * lean * 1.4 + j, WD, [0, j ? -0.4 : 0.8, 0.5], { depth: d, bias: -0.5 });
      for (let i = -20; i <= 20; i += 1) { const h = 5 + 2 * Math.sin(i * 0.5 + x); for (let j = 0; j < h; j++) FL.px(at(yard) + i, yard + 2 + j + i * lean * 1.4, CR, [Math.sin(i * 0.9) * 0.6, 0.2, 0.7], { depth: d, bias: -1.2 }); }          // (the sail, rolled up along it)
      for (const s of [-1, 1]) for (let k = 0; k <= 1; k += 0.008) put(lerp(at(top + 4), at(206) + s * 34, k), lerp(top + 4, 206, k), PK('#221c44'));
    }
    flsBoxish(238, 199, 116, 9, ST, ST2);

    // ---- the houses: each its own colour, stepped gables, tall windows with somebody still up behind most of them
    const house = (h, R, o) => {
      const [x0, w, top, gh] = h, cx = x0 + w / 2, base = 207, wall = top + gh;
      for (let y = top; y < base; y++) { const hw = sqStep(h, y), up = sqStep(h, y - 1) < hw - 0.5 || y === top; for (let x = Math.ceil(cx - hw); x < cx + hw; x++) {
        const e = x - (cx - hw), f = cx + hw - 1 - x, cap = y < wall + 2 && (sqStep(h, y - 1) + 0.5 < Math.abs(x + 0.5 - cx) || sqStep(h, y - 2) + 0.5 < Math.abs(x + 0.5 - cx) || y <= top + 1), row = Math.floor((y - top) / 3), jn = (y - top) % 3 === 2 || (x + row * 3) % 7 === 0, nz = flsNoise(x * 0.14, y * 0.14, x0 + 90);
        if (cap) { FL.px(x, y, TRIM, [0, up ? 0.9 : 0, 0.6], { bias: 0.3, ao: 0 }); continue; }
        FL.px(x, y, R, [e < 2 ? -0.6 : f < 2 ? 0.6 : (nz - 0.5) * 0.4, 0.05, 1], { bias: (nz - 0.5) * 1.1 + (o.brick && jn ? -0.8 : 0) + (hash2(x >> 1, row, x0 + 91) - 0.5) * (o.brick ? 0.6 : 0.3) - 0.2, ao: clamp((y - base + 10) / 14, 0, 0.5) + (f < 3 ? 0.35 : 0) });
      } }
      for (const y of o.band || []) for (let x = x0; x < x0 + w; x++) for (let j = 0; j < 2; j++) FL.px(x, y + j, TRIM, [0, j ? -0.5 : 0.9, 0.5], { bias: j ? -0.8 : 0.2 });
      for (const [x, y, ww, hh, st, q] of o.win) flsWindow(x, y, ww, hh, st, { R: TRIM, panes: true, curtain: q === 1, ...(q === 2 ? { box: [RED, CR, GOLD], leaf: MAT.moss } : {}) });
      if (o.door) flsDoor(o.door[0], base, o.door[1], o.door[2], { state: 'shut', R: TRIM, wood: o.doorR || RED, fw: 2 });
      if (o.hoist) { for (let i = 0; i < 9; i++) FL.px(cx + i - 1, top + 13, WD, [0, 0.8, 0.5], {}); for (let i = 0; i < 12; i++) put(cx + 7, top + 14 + i, PK('#2a2040')); FL.px(cx + 7, top + 26, MAT.iron, [0, 0.8, 0.6], { bias: 1 }); FL.px(cx + 8, top + 27, MAT.iron, [0, 0.8, 0.6], {}); FL.px(cx + 7, top + 28, MAT.iron, [0, 0.8, 0.6], {}); }          // (the beam they lift things in by)
    };
    house(SQ_H[0], W[3], { win: [[6, 112, 9, 15, 'dark'], [26, 112, 9, 15, 'lit', 1], [6, 146, 9, 15, 'lit'], [12, 82, 8, 11, 'dark']], band: [138], door: [36, 13, 28], doorR: W[0] });
    house(SQ_H[1], W[1], { brick: true, win: [[65, 84, 9, 15, 'lit', 1], [80, 84, 9, 15, 'lit'], [96, 84, 9, 15, 'dark'], [65, 120, 9, 16, 'dark'], [80, 120, 9, 16, 'lit', 1], [96, 120, 9, 16, 'lit', 2], [81, 54, 8, 11, 'lit'], [64, 160, 12, 18, 'lit', 1]], band: [110, 150], door: [97, 13, 29], hoist: true });
    house(SQ_H[2], W[2], { win: [[124, 112, 9, 14, 'lit'], [141, 112, 9, 14, 'dark'], [160, 112, 9, 14, 'lit', 1], [146, 84, 9, 11, 'dark']], band: [136] });
    house(SQ_H[3], W[0], { brick: true, win: [[194, 92, 9, 15, 'dark'], [214, 92, 9, 15, 'lit', 1], [194, 128, 9, 16, 'lit', 2], [214, 128, 9, 16, 'dark'], [207, 64, 8, 10, 'lit']], band: [118], door: [212, 14, 29], doorR: W[1] });
    // the third is a place to eat: a wide lit front under a striped awning, and tables laid outside it
    for (let y = 164; y < 205; y++) for (let x = 122; x < 180; x++) { const bar = (x - 122) % 19 === 0 || y === 178 || y < 166; if (bar) FL.px(x, y, WD, [0, 0, 1], { emit: '#4a261c' }); else { const d = Math.hypot((x - 151) / 40, (y - 192) / 26), sh = y > 190 && (Math.abs(x - 136) < 4 || Math.abs(x - 164) < 4) && y > 190 + Math.abs((x % 14) - 7) * 0.4; put(x, y, PK(sh ? '#a8683a' : ['#fff0c8', '#f8d48c', '#efb45c', '#d2843c', '#a05a30'][clamp(Math.floor(d * 4 + bayer(x, y) * 0.8), 0, 4)])); } }
    for (let j = 0; j < 14; j++) for (let x = 118 - Math.round(j * 0.4); x < 184 + Math.round(j * 0.4); x++) { const s = Math.floor((x - 118) / 7) % 2 === 0, lip = j > 10 && Math.abs(((x - 118 + 70) % 7) - 3) > 3 - (13 - j) * 1.6; if (lip) continue; FL.px(x, 152 + j, s ? RED : CR, [0, 0.75, 0.6], { bias: (j > 10 ? -1 : 0.2) + (hash2(x, j, 2821) - 0.5) * 0.3 }); }
    const table = (x, y, w) => { fieldPool(c, x, y + 1, w * 0.9, 3, [16, 10, 40], 0.6); for (let j = 0; j < 9; j++) for (let i = -w / 2; i < w / 2; i++) { const fd = Math.sin(i * 0.9 + x); FL.px(x + i, y - 9 + j, CR, [fd * 0.5, j < 2 ? 0.9 : 0, 0.7], { bias: j < 2 ? 1 : fd * 0.5 - 0.6 - (j > 6 && fd < -0.3 ? 1 : 0) }); } for (const i of [-w / 4, w / 4]) for (let k = -2; k <= 2; k++) FL.px(x + i + k, y - 10, TRIM, [0, 1, 0.4], { bias: 1.4 - Math.abs(k) * 0.3 }); for (let j = 0; j < 4; j++) put(x, y - 11 - j, PK(j < 2 ? '#e8dcc8' : j < 3 ? '#ffd880' : '#ff9c40')); };
    // ---- a street lamp in the gap, one at each end
    const lamp = (x, y) => { fieldPool(c, x, y + 1, 9, 3, [16, 10, 40], 0.6); for (let j = 0; j < 62; j++) for (let i = -1; i <= 1; i++) FL.px(x + i, y - j, MAT.iron, [i * 0.7, 0, 0.7], { bias: -0.2 }); for (const [dy, r] of [[0, 4], [2, 3], [30, 2], [58, 3]]) for (let i = -r; i <= r; i++) FL.px(x + i, y - dy, MAT.iron, [i / r * 0.7, 0.6, 0.6], { bias: 0.6 }); flsLantern(x, y - 68, true, {}); };

    // ---- the house that is cut open: two rooms, one over the other, with the lamps still lit in them
    if (WH) WH.houses(house, W); else { const [x0, x1, top] = SQ_CUT, FLRS = [112, 157, 207], rub = x => top + (hash2(x >> 2, 1, 2831) * 14 + hash2(x >> 1, 2, 2831) * 5) + (x < x0 + 8 ? -6 : 0);
      for (let y = top - 8; y < 207; y++) for (let x = x0; x < x1 + c.M; x++) {
        if (y < rub(x)) continue; const wall = x < x0 + 7, fl = FLRS.find(q => y >= q - 5 && y < q && q < 207), room = y < 112 ? 0 : y < 157 ? 1 : 2;
        if (wall) { const row = Math.floor((y - top) / 4), jn = (y - top) % 4 === 3 || (x + row * 3) % 6 === 0; FL.px(x, y, W[1], [x < x0 + 2 ? -0.7 : 0.4, 0, 0.8], { bias: jn ? -1.4 : (hash2(x >> 1, row, 2833) - 0.5) * 0.8, ao: 0.1 }); continue; }
        if (fl) { const j = y - fl + 5; FL.px(x, y, j < 1 ? WD : j > 3 ? ST3 : WD, [0, j < 1 ? 0.9 : 0, 0.7], { bias: j < 1 ? 1.2 : (x % 9 < 2 ? -1.4 : -0.6) }); continue; }
        if (room === 0) { const jn = (y - top) % 4 === 3; FL.px(x, y, ST3, [0, 0, 1], { bias: jn ? -1.4 : -0.6 }); continue; }
        const PA = room === 1 ? W[0] : W[2], ceil = room === 1 ? 112 : 157, st = Math.floor((x - x0) / 5) % 2, dado = y > (room === 1 ? 140 : 188); FL.px(x, y, dado ? WD : PA, [0, 0, 1], { bias: (dado ? (x % 5 === 0 ? -1.2 : -0.4) : st ? 0.25 : -0.35) + (!st && !dado && (y - ceil) % 8 === 3 && (x - x0) % 10 === 7 ? 1.2 : 0), ao: clamp((ceil + 6 - y) / 10, 0, 0.5) + clamp((x0 + 14 - x) / 12, 0, 0.5) }); }
      // upstairs: a bed, made, a picture over it, a lamp on the table by it
      flBox(594, 141, 40, 11, WD, { topR: CR, topH: 5 }); for (let j = 0; j < 7; j++) for (let i = 0; i < 38; i++) FL.px(595 + i, 137 + j, i < 9 ? TRIM : RED, [Math.sin(i * 0.5) * 0.3, j < 3 ? 0.9 : 0.1, 0.7], { bias: j < 3 ? 0.6 : -0.6 }); flBox(591, 128, 3, 24, WD, { topH: 1 }); flBox(635, 134, 3, 18, WD, { topH: 1 });
      flBox(606, 119, 14, 10, GOLD, { topH: 1 }); for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) put(608 + i, 121 + j, PK(j < 4 ? '#3c4c80' : '#5a7890')); put(612, 124, PK('#f0e8d0')); put(612, 123, PK('#f0e8d0')); put(613, 124, PK('#f0e8d0'));
      flBox(578, 142, 11, 10, WD, { topH: 2 }); for (let j = 0; j < 6; j++) for (let i = -3 + (j > 3 ? 1 : 0); i <= 3 - (j > 3 ? 1 : 0); i++) put(583 + i, 139 - j, PK(j < 1 ? '#c8803c' : '#ffe0a0')); put(583, 140, PK('#5a3020')); put(583, 141, PK('#5a3020'));
      // downstairs: a table with supper on it, two chairs, plates on a shelf, a lamp hung over it
      flBox(598, 189, 32, 3, WD, { topR: CR, topH: 2 }); for (const q of [601, 626]) flBox(q, 192, 2, 14, WD, { topH: 0 }); for (const q of [590, 634]) { flBox(q, 194, 8, 2, WD, { topH: 1 }); for (const k of [0, 6]) flBox(q + k, 196, 2, 10, WD, { topH: 0 }); flBox(q === 590 ? q : q + 6, 182, 2, 13, WD, { topH: 1 }); }
      for (const q of [605, 622]) for (let k = -3; k <= 3; k++) FL.px(q + k, 188, TRIM, [0, 1, 0.4], { bias: 1.5 }); flBox(611, 183, 6, 6, MAT.iron, { topH: 1 });
      flBox(578, 173, 20, 2, WD, { topH: 1 }); for (let q = 0; q < 4; q++) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.4) FL.px(581 + q * 5 + i, 170 + j, q % 2 ? W[3] : TRIM, [i * 0.3, -j * 0.3, 0.8], { bias: 0.8 });
      for (let j = 0; j < 9; j++) put(614, 158 + j, PK('#2a1a24')); for (let j = 0; j < 4; j++) for (let i = -2 - j; i <= 2 + j; i++) put(614 + i, 167 + j, PK(j < 3 ? '#a04038' : '#ffe8b0'));
    }

    // ---- the stage: its boards, a painted cloth of a night at sea, the curtain tied back on both sides, the pelmet with its gold edge
    const bx0 = SX0 + 5, bx1 = SX1 - 5;
    for (let y = SY0 + 6; y < SY1; y++) for (let x = bx0; x < bx1; x++) {
      const u = (x - bx0) / (bx1 - bx0), fd = Math.sin(x * 0.11 + Math.sin(y * 0.02) * 1.2), sea = SY1 - 27 + Math.sin(x * 0.16) * 1.6, moon = Math.hypot(x - 478, y - 134) < 14 && Math.hypot(x - 484, y - 130) > 12.5;
      let R = NAVY, b = fd * 0.35 - 0.3; if (y > sea) { const k = Math.floor((y - sea) / 7), w = Math.sin(x * 0.22 + k * 2.1) * 2; R = k % 2 ? W[0] : W[3]; b = -0.3 + fd * 0.3 + (Math.abs((y - sea) % 7 - 1 - w * 0.4) < 0.9 ? 1.8 : 0); } if (moon) { R = CR; b = 1.4 + fd * 0.3; }
      FL.px(x, y, R, [fd * 0.3, 0, 1], { bias: b, ao: clamp((SY0 + 22 - y) / 22, 0, 0.5) + clamp((Math.abs(u - 0.5) - 0.34) * 3, 0, 0.5) });
    }
    for (const [sx, sy, r] of [[402, 134, 2], [428, 122, 1], [442, 152, 2], [416, 160, 1], [510, 156, 1], [500, 124, 1], [452, 128, 1], [392, 158, 1]]) for (let i = -r; i <= r; i++) { FL.px(sx + i, sy, CR, [0, 0, 1], { bias: 1.8 }); FL.px(sx, sy + i, CR, [0, 0, 1], { bias: 1.8 }); }          // (painted stars; a painted boat on the painted sea)
    for (let j = 0; j < 5; j++) for (let i = -9 + j * 1.6; i <= 9 - j * 1.6; i++) FL.px(420 + i, 180 + j, WD, [0, 0, 1], { bias: 0.6 }); for (let j = 0; j < 14; j++) { FL.px(420, 179 - j, WD, [0, 0, 1], { bias: 0.2 }); for (let i = 1; i < 9 - j * 0.6; i++) if (j > 1) FL.px(421 + i, 179 - j, CR, [0, 0, 1], { bias: 0.9 }); }
    for (const s of [-1, 1]) for (let y = SY0 + 4; y < SY1; y++) {          // (the curtain: gathered in to a gold cord two thirds down, spreading again under it)
      const tie = 163, k = y < tie ? (y - SY0) / (tie - SY0) : (y - tie) / (SY1 - tie), wd = y < tie ? lerp(44, 14, Math.pow(k, 1.5)) : lerp(14, 21, Math.pow(k, 0.7)), e = s < 0 ? bx0 - 3 : bx1 + 2;
      for (let i = 0; i < wd; i++) { const q = i / wd, fd = Math.sin(q * 15 + (y < tie ? k * 1.4 : 0.8)); if (Math.abs(y - tie) < 2) { FL.px(e - s * i, y, GOLD, [fd * 0.4, y < tie ? 0.8 : -0.2, 0.6], { bias: 0.8 }); continue; } FL.px(e - s * i, y, RED, [fd * 0.75 * -s, 0.1, 0.7], { bias: fd * 0.9 - 0.1, ao: clamp((SY0 + 20 - y) / 20, 0, 0.45) + (q > 0.93 ? 0.3 : 0) + clamp((6 - Math.abs(y - tie)) / 12, 0, 0.3) }); } }
    for (const x of [SX0, SX1 - 3]) { flsBeam(x, SY0 - 8, 4, SY1 - SY0 + 8, WD, {}); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < 3.6) FL.px(x + 1.5 + i, SY0 - 11 + j, GOLD, [i / 4, -j / 4, 0.7], { bias: 0.4 }); }
    for (let x = SX0 - 3; x < SX1 + 4; x++) { const q = ((x - SX0 + 3) % 23) / 23, dp = 15 + 8 * Math.sin(Math.PI * q), fd = Math.sin(q * Math.PI * 4 + 1); for (let j = 0; j < dp; j++) { const ed = j > dp - 3; FL.px(x, SY0 - 2 + j, ed || j < 2 ? GOLD : RED, [fd * 0.6, j < 2 ? 0.9 : 0.1, 0.7], { bias: ed ? 0.6 : fd * 0.7 + (j < 5 ? 0.3 : 0) }); } }
    // (in the middle of it, a painted board with a star)
    for (let j = -14; j <= 7; j++) for (let i = -23; i <= 23; i++) { const r = Math.hypot(i / 23, j < -4 ? (j + 4) / 11 : (j + 4) / 12); if (r > 1) continue; FL.px(452 + i, SY0 - 1 + j, r > 0.84 ? GOLD : NAVY, [r > 0.84 ? i / 26 : 0, r > 0.84 ? -j / 14 : 0, 0.8], { bias: r > 0.84 ? 0.7 : 1.1 }); } for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const a = Math.atan2(j, i) + Math.PI / 2, r = Math.hypot(i, j), z = Math.abs(((a / (Math.PI * 2) * 5) % 1 + 1) % 1 - 0.5) * 2; if (r < 2.6 + 3.6 * z * z) FL.px(452 + i, SY0 - 5 + j, GOLD, [i / 8, -j / 8, 0.8], { bias: 1.2 }); }
    // ---- the paving: small old setts, laid in fans of rows, worn paler where people walk; the round carpet on it
    flsPave(c, WH ? () => 9999 : sqEdge, [ST, ST2, ST3], JT);
    for (let x = SX0 - 6; x < SX1 + 8; x++) for (let j = 0; j < 7; j++) fieldShade(c, x, SY1 + 9 + j, 0.55 * (1 - j / 7), [16, 10, 40]);
    flBox(SX0 - 8, SY1 - 2, SX1 - SX0 + 16, 12, WD, { topR: WD, topH: 4 }); for (let x = SX0 - 8; x < SX1 + 8; x++) for (let j = 0; j < 8; j++) { const fd = Math.sin(x * 0.42); FL.px(x, SY1 + 2 + j, x % 34 < 2 ? GOLD : RED, [fd * 0.6, 0, 0.8], { bias: fd * 0.6 - 0.7 - (j > 6 ? 0.7 : 0) }); }
    for (let x = SX0 + 4; x < SX1; x += 22) for (let j = 0; j < 4; j++) for (let i = -3; i <= 3; i++) if (Math.abs(i) <= 3 - (j > 2 ? 1 : 0)) put(x + i, SY1 - 2 - j, PK(j < 1 ? '#8a5a2c' : Math.abs(i) < 2 ? '#fff0c0' : '#e8a048'));          // (a row of small lamps along its front)
    const R8 = N('Rug1', '#7c2e48', { light: '#ffb898', shadow: '#1c0a30' }), R9 = N('Rug2', '#9c7468', { light: '#ffe0b8', shadow: '#2a163c' }), R10 = N('Rug3', '#4c2442', { light: '#f0a090', shadow: '#140828' });
    for (let y = Math.floor(CY - RY); y <= CY + RY; y++) for (let x = Math.floor(CX - RX); x <= CX + RX; x++) {
      const fx = (x - CX) / RX, fy = (y - CY) / RY, r = Math.hypot(fx, fy); if (r > 1) continue; const a = Math.atan2(fy, fx), s = Math.floor((a / Math.PI + 1) * 12) % 2, wv = (hash2(x >> 1, y, 2841) - 0.5) * 0.5 + (flbNoise(x / 14, y / 6, 2843) - 0.5) * 1.1, z = Math.abs(((a / (Math.PI * 2) * 8) % 1 + 1) % 1 - 0.5) * 2;
      const R = r > 0.955 ? GOLD : r > 0.9 ? R10 : r > 0.52 ? (s ? R8 : R9) : r > 0.47 ? GOLD : r < 0.2 + 0.24 * z * z ? R9 : R10; FL.px(x, y, R, [0, 1, 0.3], { flat: true, noMark: true, bias: -1.5 + wv + (R === GOLD ? -0.7 : 0) });
    }
    for (let a = 0; a < 720; a++) { const q = a / 360 * Math.PI, x = CX + Math.cos(q) * (RX + 1), y = CY + Math.sin(q) * (RY + 1); if (Math.sin(q) > 0) { fieldShade(c, Math.round(x), Math.round(y), 0.5, [16, 10, 40]); fieldShade(c, Math.round(x), Math.round(y) + 1, 0.3, [16, 10, 40]); } }
    table(132, 220, 22); table(172, 224, 22); lamp(262, 214); lamp(30, 226);
    // where the paving broke off: the setts' own depth, earth and roots under them, going back into the dark
    if (!WH) for (let x = -c.M; x < AW + c.M; x++) { const e = Math.floor(sqEdge(x)), th = 9 + flbNoise(x / 9, 4, 2851) * 12 + flbNoise(x / 3, 5, 2851) * 5; for (let j = 0; j < th; j++) { const b = hash2(Math.floor((x + (j >> 2) * 5) / 6), j >> 2, 2853); FL.px(x, e + j + 1, j < 4 ? ST : j < 7 ? ST3 : WD, [(b - 0.5) * 1.1, j < 1 ? 0.8 : 0, 0.8], { ao: 0.1 + j / th * 0.7, bias: (b - 0.5) * 0.9 - 0.6 - (j > 6 ? 0.8 : 0) }); } }
    // ---- the lamps on their strings
    for (const s of SQ_STR) for (let k = 0; k <= 1; k += 0.0025) { const [x, y] = sqOn(s, k); put(x, y, PK('#1c1434')); }
    sqLamps().forEach(([x, y], i) => { const C = [['#fff4d0', '#ffd070', '#c87830'], ['#ffe0d0', '#ff9878', '#b84850'], ['#e8fff0', '#a0e0c0', '#4c9090']][i % 3]; put(x, y + 1, PK('#4a3428')); for (let j = 0; j < 4; j++) for (let q = -1; q <= 1; q++) put(x + q, y + 2 + j, PK(j === 3 ? C[2] : q ? C[1] : C[0])); });
    flRim([452, 150], [255, 206, 140], 0.3, { y0: 60, y1: 214, w: 1 });
    flToStage(F); F.lanterns = [{ x: 262, y: 146 }, { x: 30, y: 158 }]; F.lights = [{ x: 452, y: 262, r: 210, ry: 0.5, col: [255, 200, 130], a: 0.34 }, { x: 452, y: 150, r: 200, col: [255, 190, 120], a: 0.18 }, { x: 262, y: 220, r: 130, ry: 0.45, col: [255, 186, 110], a: 0.2 }, { x: 612, y: 176, r: 90, col: [255, 184, 112], a: 0.2 }, { x: 60, y: 200, r: 130, col: [255, 180, 104], a: 0.14 }]; F.feet = [];
    S.bg = c.done(); S.front = fieldCanvas().done();
}
// a low wall with a lit top
function flsBoxish(x, y, w, h, R, T) { flBox(x, y, w, h, R, { topR: T, topH: 3 }); for (let i = 0; i < w; i += 13) for (let j = 3; j < h; j++) FL.px(x + i, y + j, R, [0, 0, 1], { bias: -1.8, ao: 0.4 }); for (const i of [22, 86]) { flBox(x + i, y - 7, 7, 8, MAT.iron, { topH: 2 }); flBox(x + i - 1, y - 8, 9, 2, MAT.iron, { topH: 1 }); } }          // (two iron posts for tying up to)
// small setts, in rows that grow toward the camera, each one rounded; edge(x): where they stop
function flsPave(c, edge, RS, JT) {
  const y0 = FLOOR_TOP + 6, y1 = AH + c.M, far = 0.55, near = 1.55;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0), sc = far + (near - far) * t, V = q => { const k = (q - y0) / (y1 - y0); return (Math.log(far + (near - far) * k) - Math.log(far)) / (near - far) * (y1 - y0) / 5.4; }, v = V(y), row = Math.floor(v), fv = v - row, line = Math.floor(V(y - 1)) !== row, dim = clamp((sc - 0.55) / 0.5, 0, 1);
    for (let x = -c.M; x < AW + c.M; x++) {
      if (y > edge(x)) continue; const u = (x - 320) / sc, W = 9.5, X = (u + hash2(row, 1, 2861) * W) / W, col = Math.floor(X), fu = X - col, id = hash2(col, row, 2863), wear = flbNoise(x / 46, y / 15, 2865), path = Math.exp(-Math.pow((y - 286) / 30, 2));
      const jn = line || fu < 1 / (W * sc), R = jn ? JT : RS[Math.floor(id * 3)], ex = (fu - 0.55) * 1.1, ez = (fv - 0.55) * 1.2;
      FL.px(x, y, R, jn ? [0, 1, 0.2] : [ex * 0.8, 1, 0.3 + ez * 0.9], { flat: true, noMark: true, bias: jn ? lerp(-1.5, -2.6, dim) : -1.35 + (hash2(col, row, 2867) - 0.5) * 1.1 + (wear - 0.5) * 1.1 + path * 0.5 + (fv < 0.34 ? 0.5 : 0) - (y > edge(x) - 3 ? -0.8 : 0), ao: jn ? 0.5 * dim : 0 });
    }
  }
}
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.nightsquare = null;
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.nightsquare = {
  back(q, t) {
    // a few of the embers stir, as they do everywhere in here; only where there is sky
    for (let i = 0; i < 46; i++) { const x0 = hash2(i, 1, 2871) * AW, y0 = 4 + hash2(i, 2, 2871) * 84; if (x0 < 250 && y0 > 26 || x0 > 556 && y0 > 44 || x0 > 340 && x0 < 560 && y0 > 72) continue; const z = t / 9 + hash2(i, 3, 2871), ph = z - Math.floor(z), st = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0, x = x0 + Math.sin(t * 1.1 + i) * 3 * st, y = y0 - 5 * st; faPx(q, x, y, '#fff2c8'); if (st > 0.3 || i % 4 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) faPx(q, x + a, y + b, '#e88844'); }
    // the lamps on their strings: each breathes a little, in its own time
    sqLamps().forEach(([x, y], i) => { const f = Math.sin(t * (1.3 + hash2(i, 1, 2873)) + i * 2.1); if (f > 0.55) { faPx(q, x, y + 2, '#ffffff'); faPx(q, x, y + 3, '#ffffff'); } });
    // somebody going past behind a window now and then
    for (const [i, x, y, w, h] of [[0, 80, 84, 9, 15], [1, 124, 112, 9, 14], [2, 26, 112, 9, 15], [3, 80, 120, 9, 16]]) { const T = 17 + i * 5, u = ((t + i * 6.3) % T) / 2.6; if (u > 1) continue; const X = lerp(x - 4, x + w + 4, u); q.fillStyle = 'rgba(70,28,24,0.75)'; for (let j = 4; j < h; j++) { const r = j < 8 ? 2 : 3, a = Math.max(x, X - r), b = Math.min(x + w, X + r); if (b > a && j !== 6) q.fillRect(Math.round(a), y + j, Math.round(b - a), 1); } }
  },
  front(q, t) { faAsh(q, t, { seed: 2875, n: 6, near: 0.3, wind: 2, fall: 0, y0: 40, y1: AH, embers: 10, rise: -3, life: 7 }); },
  glow(g, t) {
    sqLamps().forEach(([x, y], i) => { if (i % 2) return; faBlob(g, x, y + 3, 13, [[255, 190, 100], [255, 130, 110], [140, 220, 190]][i % 3], 0.2 + 0.05 * Math.sin(t * 1.7 + i * 2.1)); });
    for (const [x, y] of [[262, 146], [30, 158]]) { const f = faFlick(t, x); faBlob(g, x, y, 26, [255, 190, 104], 0.36 * f); faBlob(g, x, y, 70, [255, 170, 90], 0.1 * f); }
    faBlob(g, 452, 204, 120, [255, 190, 110], 0.07 + 0.01 * Math.sin(t * 0.9)); faBlob(g, 151, 188, 40, [255, 190, 100], 0.12); faBlob(g, 614, 178, 34, [255, 190, 110], 0.12);
  },
};
