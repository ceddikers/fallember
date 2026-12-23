'use strict';
// THE HARBOUR TOWN (2026-12-24, area 4 act 2; docs/plan/75-area-4-enemies.md). Everything is ready and nobody came. Blue night streets, warm windows, tables
// laid in the road. There is no water in the harbour: the boats sit down on the mud under the quay, and the wound runs along the bottom of it, so the harbour
// itself is the lamp. The fronts of the houses are lit from below, like faces round a fire.
//   FIELDS.harbourtown  the front: the house's door and awning at the left, the harbour behind, the bathhouse at the right
//   FIELDS.diningroom   the Host's dining room: long tables, white cloths, every chair empty, the harbour in the tall windows
//   FIELDS.ballroom     the same house, the next room: a floor like water, five great lamps, and a hundred chairs along the walls
const TWN_N = (n, b, q = {}) => matGet('twn' + n, b, { light: '#ffe0a8', shadow: '#0c0e34', ...q });
const TWN_SKY = ['#0d1030', '#12163c', '#181e4a', '#1f2858', '#283566', '#354574', '#475880', '#61708c', '#858c94', '#b0aa92'];
const TWN_STR = [[176, 92, 474, 78, 34, 17], [176, 60, 474, 58, 22, 0], [-20, 128, 176, 92, 16, 9], [474, 78, 664, 112, 18, 10]];
const twnOn = ([x0, y0, x1, y1, d], k) => [lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(Math.PI * k) * d];
const twnLamps = () => { const L = []; for (const s of TWN_STR) for (let i = 1; i < s[5]; i++) L.push(twnOn(s, i / s[5])); return L; };
const TWN_DRAIN = [[122, 262], [352, 244], [560, 300], [270, 334]];

FIELDS.harbourtown = {
  name: 'The Harbour Town', sun: { x: 320, y: 200 }, sunCol: [255, 222, 170], amb: [0.6, 0.62, 0.82], lanterns: [],
  lit: {
    key: { dir: [0.05, -0.62, 0.6], col: [255, 208, 140], k: 0.62 }, sky: [70, 84, 150], ground: [226, 170, 110], amb: 0.78, tint: 0.62,
    haze: [96, 96, 128], shadowCol: [10, 10, 40], shadowA: 0.5, shadowFrom: [320, 150],
    points: [
      { x: 320, y: 206, fy: 214, r: 240, col: [255, 206, 130], k: 0.9, z: 26, pool: false, stage: false },
      { x: 100, y: 176, fy: 222, r: 150, col: [255, 190, 110], k: 1.0, z: 16, pool: false }, { x: 562, y: 180, fy: 224, r: 140, col: [255, 184, 108], k: 0.95, z: 16, pool: false },
      { x: 214, y: 142, fy: 224, r: 96, col: [255, 196, 120], k: 0.9, z: 12, pool: false }, { x: 452, y: 142, fy: 226, r: 96, col: [255, 196, 120], k: 0.9, z: 12, pool: false },
      ...TWN_DRAIN.map(([x, y]) => ({ x, y: y + 4, fy: y, r: 74, col: [255, 218, 146], k: 0.8, z: 6, pool: false, stage: false })),
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.harbourtown; flMats(); FL.begin(c, F.lit); const N = TWN_N, HZ = 176;
    const W = [N('Blue', '#4a6488'), N('Rose', '#966066'), N('Ochre', '#a07e54'), N('Sage', '#5c7c70'), N('Plum', '#6c5a84')], TRIM = N('Trim', '#c0b4a4'), ST = N('Stone', '#58587c'), ST2 = N('Stone2', '#666688'), ST3 = N('Stone3', '#4a4a6e'), JT = N('Joint', '#22224a');
    const RED = N('Red', '#c43c50', { light: '#ffc8a0', shadow: '#280a34' }), GOLD = N('Gold', '#cc9a40', { light: '#fff6c8', shadow: '#381a38', glow: 0.5 }), WD = N('Wood', '#80583c'), CR = N('Cream', '#d4c4ac', { shadow: '#2c2048' }), NAVY = N('Navy', '#2c3a70'), HULL = N('Hull', '#5c4640'), SLATE = N('Slate', '#3c4470'), LEAF = N('Leaf', '#3c6c54', { light: '#d0f0a0' });
    const P = TWN_SKY.map(PK);
    // ---- the night, warm low down where the harbour lights it; thin cloud lit on its bellies; a few stars
    for (let y = -c.M; y < 214; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = clamp(y / HZ, 0, 1), n = (X, Y) => 0.62 * flbNoise(X / 88 + Y / 30, Y / 9, 4301) + 0.38 * flbNoise(X / 34, Y / 5, 4303), cl = n(x, y), un = n(x, y + 3), th = clamp((cl - 0.54) * 6, 0, 1), v = 0.6 + 6.2 * Math.pow(k, 1.9) + 2 * Math.exp(-Math.pow((x - 320) / 170, 2)) * Math.pow(k, 3) + th * 0.5 + (th > 0.05 && un < cl - 0.016 ? 1.7 * k + 0.4 : 0) + (bayer(x, y) - 0.5) * 0.9;
      put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]); if (th <= 0 && y < 110 && hash2(x, y, 4305) > 0.9984) put(x, y, PK(hash2(x, y, 4307) < 0.5 ? '#c8d0f0' : '#8088c0'));
    }
    // the hill behind the roofs. It has moved
    const HL = N('Hill', '#34406c'); for (let x = 300; x < 470; x++) { const u = (x - 388) / 84, h = 62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.6) + 9 * Math.exp(-Math.pow((u + 0.4) / 0.15, 2)) + 5 * Math.exp(-Math.pow((u - 0.5) / 0.12, 2)); for (let y = HZ - 24 - h; y < HZ; y++) { const q = (y - HZ + 24 + h) / (h + 24); FL.px(x, y, HL, [u * 0.7, 0.3 - q * 0.8, 0.7], { depth: 0.55, bias: -0.8 + q * 0.7 + Math.sin(q * 9 + u * 3) * 0.3 }); } }

    // ---- the far side of the harbour: a row of small houses, their feet in the light
    for (let i = 0; i < 26; i++) {
      const x0 = 168 + i * 12.4, w = 11 + (i % 3), h = 22 + 22 * hash2(i, 1, 4311), gb = 7 + 4 * hash2(i, 2, 4311), R = W[Math.floor(hash2(i, 3, 4311) * 5)], base = HZ + 8, cx = x0 + w / 2; for (let j = 0; j < h + gb; j++) { const hw = j < h ? w / 2 : w / 2 * (1 - (j - h) / gb); for (let k = -hw; k < hw; k++) FL.px(cx + k, base - j, j >= h ? SLATE : R, [k / w, j >= h ? 0.5 : -0.2, 0.8], { depth: 0.42, bias: j >= h ? -0.2 : 0.6 - j / h * 1.6 }); }
      for (let a = 0; a < 2; a++) for (let j = 6; j < h - 3; j += 8) if (hash2(i * 2 + a, j, 4313) < 0.72) { const X = Math.round(cx - 3 + a * 4), Y = Math.round(base - j); for (let q = 0; q < 3; q++) for (let p = 0; p < 2; p++) put(X + p, Y - q, PK(q === 2 ? '#fff0c0' : '#f0b05c')); } }
    // the light coming up out of the harbour
    for (let y = HZ - 22; y < HZ + 34; y++) for (let x = 150; x < 500; x++) { const k = clamp((y - HZ + 22) / 40, 0, 1), e = 1 - Math.pow(Math.abs(x - 320) / 180, 4); if (e > 0 && bayer(x, y) < 0.62 * k * e) fieldShade(c, x, y, 0.5, [255, 214, 140]); }
    // ---- the boats, sitting down in the mud: only their upper halves come over the quay
    const boat = (x0, w, h, y0, s, R, m) => {
      for (const [mx, mh, th] of m) { for (let j = 0; j < mh; j++) for (let q = 0; q < th; q++) FL.px(x0 + w * mx + q + j * s * 0.05, y0 - h * 0.6 - j, WD, [q ? 0.6 : -0.5, -0.1, 0.8], { depth: 0.16, bias: 0.9 - j / mh * 1.6 }); for (const u of [0.45, 0.76]) { const Y = y0 - h * 0.6 - mh * u, L = 24 * (1.2 - u), X = x0 + w * mx + mh * u * s * 0.05; for (let i = -L; i <= L; i++) { for (let q = 0; q < 2; q++) FL.px(X + i, Y + q + i * s * 0.05, WD, [0, q ? -0.8 : 0.4, 0.6], { depth: 0.16, bias: q ? 0.9 : -0.4 }); const sg = 3 + 2.4 * Math.abs(Math.sin(i * 0.36)); if (Math.abs(i) < L - 3) for (let q = 2; q < sg + 2; q++) FL.px(X + i, Y + q + i * s * 0.05, CR, [Math.sin(i * 0.72) * 0.5, -0.6, 0.6], { depth: 0.16, bias: 0.4 + (q - 2) / sg * 0.8 }); } } for (const e of [-1, 1]) for (let k = 0; k <= 1; k += 0.006) put(lerp(x0 + w * mx + mh * 0.05 * s, x0 + w * (e < 0 ? 0.04 : 0.96), k), lerp(y0 - h * 0.6 - mh * 0.94, y0 - h * 0.7, k), PK('#1c1c3c')); }
      for (let i = 0; i < w; i++) { const u = i / w, top = y0 - h * (0.62 + 0.38 * Math.pow(Math.abs(u - 0.48) * 2, 2.4)) - (s > 0 ? u : 1 - u) * 6; for (let y = top; y < y0; y++) { const v = (y - top) / h, pl = Math.floor(v * 6), jn = pl !== Math.floor((y - 1 - top) / h * 6); FL.px(x0 + i, y, pl === 0 ? TRIM : pl < 3 ? R : HULL, [(u - 0.5) * 1.1, -0.5, 0.7], { depth: 0.08, bias: (jn ? -1.2 : 0) + v * 1.7 - 0.5 + (hash2(i >> 3, pl, 4315) - 0.5) * 0.5 }); } }
      for (let q = 0; q < 4; q++) { const px = Math.round(x0 + w * (0.24 + q * 0.17)), py = Math.round(y0 - h * 0.34); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i * i + j * j < 2.5) put(px + i, py + j, PK(i || j ? '#e0a050' : '#fff0c0')); }
    };
    boat(196, 92, 26, 208, 1, RED, [[0.36, 70, 3], [0.72, 52, 2]]); boat(330, 124, 32, 208, -1, NAVY, [[0.26, 60, 2], [0.56, 92, 3], [0.84, 54, 2]]);

    // ---- a front of a house. Cornice, bands, windows; the light climbs it from below and gives out before the roof
    const front = (x0, w, top, R, o) => {
      const base = 209; for (let y = top; y < base; y++) { const up = (y - top) / (base - top); for (let x = x0; x < x0 + w; x++) { const e = x - x0, f = x0 + w - 1 - x, cor = y < top + 6, bd = (o.band || []).some(b => y >= b && y < b + 3), jn = o.brick && ((y - top) % 4 === 3 || (x + Math.floor((y - top) / 4) * 4) % 8 === 0), pil = o.pil && (e % o.pil < 5);
        if (cor) { FL.px(x, y - (y < top + 2 ? 0 : 0), TRIM, [0, y < top + 1 ? 0.6 : y > top + 3 ? -0.9 : 0, 0.5], { bias: y > top + 3 ? 0.9 : 0.1 }); continue; } if (bd) { FL.px(x, y, TRIM, [0, y % 3 === 0 ? 0.4 : -0.8, 0.5], { bias: 0.5 }); continue; }
        FL.px(x, y, pil ? TRIM : R, [pil ? ((e % o.pil) - 2) * 0.3 : e < 2 ? -0.6 : f < 2 ? 0.6 : 0, -0.12, 1], { bias: -1.1 + up * 1.7 + (jn ? -0.8 : 0) + (flsNoise(x * 0.14, y * 0.14, x0 + 90) - 0.5) * 0.9, ao: clamp((top + 12 - y) / 14, 0, 0.35) + (y > base - 4 ? 0.2 : 0) }); } }
      for (const [x, y, ww, hh, st, q] of o.win) flsWindow(x, y, ww, hh, st, { R: TRIM, panes: true, curtain: q === 1, ...(q === 2 ? { box: [RED, CR, GOLD], leaf: LEAF } : {}) });
      for (const [bx, by, bw] of o.balc || []) { flBox(bx, by, bw, 3, TRIM, { topH: 1 }); for (let i = 0; i < bw; i += 3) for (let j = 1; j < 9; j++) FL.px(bx + i, by - j, MAT.iron, [0.3, -0.3, 0.7], { bias: 0.8 }); for (let i = 0; i < bw; i++) FL.px(bx + i, by - 9, GOLD, [0, 0.6, 0.6], { bias: 0.4 }); }
    };
    // the house at the left: the best one on the harbour front
    { const L = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) L.push([-8 + q * 31, 32 + r * 31, 13, 18, hash2(q, r, 4321) < 0.86 ? 'lit' : 'dark', (q + r) % 3 === 0 ? 1 : 0]); front(-24, 200, 14, W[2], { win: L.filter(q => q[1] < 140), band: [57, 88, 119, 152], pil: 31, balc: [[50, 112, 26], [112, 112, 26], [-12, 112, 26]] }); }
    // its ground floor: a wide glowing door between two windows, a striped awning, a carpet, and two small trees that have been clipped every morning
    for (let y = 160; y < 208; y++) for (let x = -20; x < 168; x++) { const dr = Math.abs(x - 96) < 21, wn = !dr && (x < 62 || x > 130) && y < 198; if (!dr && !wn) continue; const bar = dr ? Math.abs(x - 96) > 18 || x === 96 || x === 95 || y < 163 : (x + 40) % 17 < 2 || y < 162 || y > 195 || y === 174; if (bar) { FL.px(x, y, WD, [0, -0.3, 1], { bias: 0.8 }); continue; } const d = Math.hypot((x - (dr ? 96 : x < 62 ? 24 : 150)) / 40, (y - 200) / 34), hd = !dr && y > 184 && Math.abs((x + 200) % 26 - 13) < 5 && y > 184 + Math.abs((x + 200) % 26 - 13); put(x, y, PK(hd ? '#b06c3c' : ['#fff6d8', '#ffe4a8', '#f4c06c', '#d88e48', '#a45e34'][clamp(Math.floor(d * 4 + bayer(x, y) * 0.8), 0, 4)])); }
    for (let j = 0; j < 17; j++) for (let x = 50 - Math.round(j * 0.7); x < 142 + Math.round(j * 0.7); x++) { const q = Math.floor((x - 46) / 8), s = ((q % 2) + 2) % 2 === 0, lip = j > 12 && Math.abs((((x - 46) % 8) + 8) % 8 - 3.5) > 4 - (16 - j) * 1.3; if (lip) continue; FL.px(x, 146 + j, s ? RED : CR, [0, j > 12 ? -0.3 : 0.7, 0.6], { bias: (j > 12 ? 0.5 : 0) + (hash2(x, j, 4323) - 0.5) * 0.3 }); } for (let x = 49; x < 143; x++) FL.px(x, 145, GOLD, [0, 0.9, 0.5], { bias: 0.8 });
    for (const x of [66, 126]) { fieldPool(c, x, 212, 9, 3, [10, 10, 40], 0.6); flBox(x - 6, 200, 12, 11, N('Pot', '#a06048'), { topR: WD, topH: 3 }); flCrown([[x, 190, 8], [x - 4, 184, 6], [x + 4, 184, 6], [x, 178, 6]], LEAF); }
    for (let j = 0; j < 12; j++) { const w = 22 + j * 1.5; for (let i = -w; i <= w; i++) FL.px(96 + i, 208 + j, Math.abs(i) > w - 3 ? GOLD : RED, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.7 + (hash2(i, j, 4325) - 0.5) * 0.4 }); }
    // the bathhouse at the right, round windows with steam behind them; the narrow one next to it
    front(480, 92, 58, W[0], { win: [[492, 78, 11, 15, 'lit', 2], [519, 78, 11, 15, 'lit', 1], [546, 78, 11, 15, 'dark'], [492, 118, 11, 15, 'dark'], [519, 118, 11, 15, 'lit', 2], [546, 118, 11, 15, 'lit']], band: [104, 146], brick: true });
    for (const wx of [500, 552]) { const cy = 172; for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const r = Math.hypot(i, j); if (r > 14.4) continue; if (r > 11.4) { FL.px(wx + i, cy + j, TRIM, [i / 14, -j / 14, 0.6], { bias: 0.4 }); continue; } const bar = Math.abs(i) < 1 || Math.abs(j) < 1, st = flbNoise((wx + i) / 6, (cy + j) / 5, 4327); if (bar) FL.px(wx + i, cy + j, WD, [0, 0, 1], { bias: 0.4 }); else put(wx + i, cy + j, PK(st > 0.62 ? '#fff4e0' : st > 0.48 ? '#ffdca0' : st > 0.34 ? '#f0b06c' : '#c88058')); } }
    flsDoor(526, 209, 17, 34, { state: 'lit', R: TRIM, fw: 3 });
    front(572, 92, 30, W[1], { win: [[582, 48, 11, 16, 'lit', 1], [608, 48, 11, 16, 'dark'], [634, 48, 11, 16, 'lit'], [582, 84, 11, 16, 'lit'], [608, 84, 11, 16, 'lit', 2], [634, 84, 11, 16, 'lit', 1], [582, 122, 11, 16, 'dark'], [608, 122, 11, 16, 'lit', 1], [634, 122, 11, 16, 'lit', 2], [590, 164, 16, 24, 'lit', 1]], band: [76, 114, 152] }); flsDoor(628, 209, 15, 32, { state: 'shut', R: TRIM, wood: W[3], fw: 2 });
    // by every door, a brass plate with a name on it. You'd have to go up close
    for (const [x, y] of [[146, 178], [544, 186], [642, 184], [612, 184]]) { for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) FL.px(x + i, y + j, GOLD, [0, j < 1 ? 0.7 : 0, 0.8], { bias: j === 2 && i > 1 && i < 7 ? -1.4 : 0.9 }); }

    // ---- the quay: its wall with light standing behind it, iron posts, a coil of rope
    for (let x = 176; x < 480; x++) for (let y = 200; y < 210; y++) { const j = y - 200, jn = x % 21 === 0 || j === 5; FL.px(x, y, j < 3 ? ST2 : ST, [0, j < 3 ? 0.9 : -0.1, 0.6], { bias: (j < 1 ? 2.4 : j < 3 ? 0.5 : -1) + (jn && j > 2 ? -1 : 0) }); }
    for (const x of [236, 322, 404]) { flBox(x, 191, 8, 11, MAT.iron, { topH: 2 }); flBox(x - 2, 189, 12, 3, MAT.iron, { topH: 1 }); for (let a = 0; a < TAU; a += 0.2) for (const r of [6, 7]) FL.px(x + 4 + Math.cos(a) * r, 197 + Math.sin(a) * 2, CR, [Math.cos(a) * 0.4, -Math.sin(a), 0.6], { bias: 0.2 }); }
    // ---- the road: setts laid in rows, polished in the middle where nobody walks
    flsPave(c, () => 9999, [ST, ST2, ST3], JT);
    for (let x = -c.M; x < AW + c.M; x++) for (let j = 0; j < 6; j++) fieldShade(c, x, 210 + j, 0.4 * (1 - j / 6), [10, 10, 40]);
    // drains in the road, and the light coming up through them
    for (const [x, y] of TWN_DRAIN) { const s = 0.7 + (y - 210) / 190, rx = 17 * s, ry = 6 * s; for (let j = -Math.ceil(ry * 3); j <= ry * 3; j++) for (let i = -Math.ceil(rx * 2.6); i <= rx * 2.6; i++) { const r = Math.hypot(i / rx, j / ry); if (r > 1.16) { fieldShade(c, x + i, y + j, 0.34 * Math.max(0, 1 - (r - 1.1) / 1.5), [255, 208, 130]); continue; } if (r > 0.96) { FL.px(x + i, y + j, MAT.iron, [i / rx * 0.6, 0.8, 0.5], { bias: 0.8 }); continue; } const g = ((i + 60) % Math.round(5 * s)) < 2; if (g || Math.abs(j) < 1) FL.px(x + i, y + j, MAT.iron, [0, 0.8, 0.5], { bias: -0.6 }); else put(x + i, y + j, PK(r < 0.5 ? '#fffbe8' : r < 0.8 ? '#ffe6a8' : '#eebc6c')); } }
    // ---- tables in the road, laid for two and for four. A candle on each
    const table = (x, y, w, h) => { fieldPool(c, x, y + 1, w * 0.72, 4, [10, 10, 40], 0.6); for (const s of [-1, 1]) { const X = x + s * (w / 2 + 6); flBox(X - 4, y - h + 5, 8, 2, WD, { topH: 1 }); for (const q of [-4, 3]) for (let j = 0; j < h - 5; j++) FL.px(X + q, y - h + 7 + j, WD, [0.3 * s, 0, 0.8], { bias: 0.1 }); for (let j = 0; j < 12; j++) for (const q of [0, 1]) FL.px(X + (s > 0 ? 3 : -4) + q, y - h + 4 - j, WD, [q ? 0.5 : -0.5, 0.1, 0.7], { bias: 0.3 }); for (const j of [3, 7, 10]) FL.px(X + s * 2, y - h + 4 - j, WD, [0, 0.4, 0.7], { bias: 0.4 }); }
      for (let j = 0; j < h; j++) for (let i = -w / 2; i < w / 2; i++) { const fd = Math.sin(i * 0.8 + x); FL.px(x + i, y - h + j, CR, [fd * 0.5, j < 3 ? 0.9 : 0, 0.7], { bias: j < 3 ? 0.9 : fd * 0.6 - 0.5 - (j > h - 3 && fd < -0.3 ? 1 : 0) + j / h * 0.6 }); } for (const i of [-w * 0.28, w * 0.28]) { for (let k = -3; k <= 3; k++) FL.px(x + i + k, y - h - 0 + (Math.abs(k) > 2 ? 0 : 1), TRIM, [0, 1, 0.4], { bias: 1.7 }); put(x + i, y - h - 1, PK('#e8a868')); put(x + i + 1, y - h - 1, PK('#c86850')); } for (let j = 0; j < 7; j++) put(x, y - h - j, PK(j < 5 ? '#f0e8d8' : j < 6 ? '#ffd880' : '#ff9c40')); };
    table(262, 226, 28, 15); table(414, 222, 24, 14); table(598, 236, 30, 17);
    // ---- two street lamps
    const lamp = (x, y) => { fieldPool(c, x, y + 1, 10, 3, [10, 10, 40], 0.6); for (let j = 0; j < 70; j++) for (let i = -1; i <= 1; i++) FL.px(x + i, y - j, MAT.iron, [i * 0.7, -0.1, 0.7], { bias: 0.2 }); for (const [dy, r] of [[0, 5], [2, 4], [4, 3], [34, 2], [64, 4]]) for (let i = -r; i <= r; i++) FL.px(x + i, y - dy, MAT.iron, [i / r * 0.7, -0.2, 0.6], { bias: 0.9 }); flsLantern(x, y - 76, true, {}); };
    lamp(214, 218); lamp(452, 218);
    // ---- the strings of lamps from house to house
    for (const s of TWN_STR) for (let k = 0; k <= 1; k += 0.0018) { const [x, y] = twnOn(s, k); put(x, y, PK('#141434')); }
    for (let i = 0; i < 24; i++) { const s = TWN_STR[1], [x, y] = twnOn(s, (i + 0.5) / 24), C = [RED, CR, NAVY, GOLD][i % 4]; for (let j = 1; j < 9; j++) for (let q = 0; q < 9 - j; q++) FL.px(x - 4 + q + j / 2, y + j, C, [Math.sin(q) * 0.4, -0.5, 0.7], { depth: 0.1, bias: 0.3 }); }
    twnLamps().forEach(([x, y], i) => { const C = [['#fff8e0', '#ffd888', '#d88c40'], ['#ffe8dc', '#ff9c80', '#c04c58'], ['#e8f8ff', '#90c8f0', '#4470b0']][i % 3]; put(x, y + 1, PK('#4a3428')); for (let j = 0; j < 7; j++) { const w = j === 0 || j === 6 ? 2 : 3; for (let q = -w; q <= w; q++) put(x + q, y + 2 + j, PK(j === 3 ? C[1] : Math.abs(q) < 2 && j > 1 && j < 6 ? C[0] : Math.abs(q) === w || j % 2 ? C[2] : C[1])); } });
    flRim([320, 206], [255, 214, 140], 0.36, { y0: 20, y1: 214, w: 1 });
    flToStage(F); F.lanterns = [{ x: 214, y: 142 }, { x: 452, y: 142 }]; F.feet = [];
    F.lights = [{ x: 320, y: 196, r: 210, ry: 0.5, col: [255, 210, 136], a: 0.26 }, { x: 96, y: 212, r: 150, ry: 0.5, col: [255, 194, 116], a: 0.3 }, { x: 548, y: 214, r: 150, ry: 0.5, col: [255, 188, 112], a: 0.24 }, { x: 214, y: 226, r: 110, ry: 0.45, col: [255, 196, 120], a: 0.2 }, { x: 452, y: 226, r: 110, ry: 0.45, col: [255, 196, 120], a: 0.2 }, ...TWN_DRAIN.map(([x, y]) => ({ x, y, r: 66, ry: 0.6, col: [255, 218, 146], a: 0.24 }))];
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};

// ---------------------------------------------------------------- indoors: the dining room, and the ballroom behind it (the same walls, o.ball)
const TWN_CHAND = { dining: [[130, 62, 1], [320, 50, 1.15], [510, 62, 1]], ball: [[70, 66, 0.9], [196, 48, 1.15], [320, 38, 1.5], [444, 48, 1.15], [570, 66, 0.9]] };
function twnRoom(S, F, ball) {
  const c = fieldCanvas(), { put } = c; flMats(); FL.begin(c, F.lit); const N = TWN_N, base = 207;
  const WALL = ball ? N('BWall', '#3a4a7c') : N('DWall', '#7c3c48'), WALL2 = ball ? N('BWall2', '#445890') : N('DWall2', '#8c4852'), PAN = N('Panel', ball ? '#b0a48c' : '#7a5038'), PAN2 = N('Panel2', ball ? '#988c80' : '#64402f'), GOLD = N('Gold', '#cc9a40', { light: '#fff6c8', shadow: '#381a38', glow: 0.5 }), CR = N('Cream', '#d4c4ac', { shadow: '#2c2048' }), WD = N('Wood', '#80583c'), RED = N('Red', '#b8384c', { light: '#ffc8a0', shadow: '#280a34' }), VEL = N('Velvet', ball ? '#5a2c5c' : '#a03048', { light: '#ffb8a0', shadow: '#1c0830' }), CEI = N('Ceil', ball ? '#5c648c' : '#6c5048');
  // the ceiling, coffered, going up out of the light
  for (let y = -c.M; y < 26; y++) for (let x = -c.M; x < AW + c.M; x++) { const g = (x + 640) % 64 < 5 || y > 20 || (y + 20) % 18 < 2; FL.px(x, y, g ? GOLD : CEI, [0, -0.9, 0.4], { bias: g ? -1.4 + (y + 16) / 40 : -1.6 + (y + 16) / 34 }); }
  // the wall: panels below, paper above, a gold rail between; tall windows with the harbour in them
  const WX = ball ? [48, 184, 320, 456, 592] : [74, 197, 320, 443, 566], ww = ball ? 30 : 26, wt = ball ? 52 : 60, wb = 172;
  for (let y = 26; y < base; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const k = WX.findIndex(q => Math.abs(x + 0.5 - q) < ww + 5), d = k < 0 ? 99 : Math.abs(x + 0.5 - WX[k]), head = wt + ww * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, d / ww), 2)))), inn = d < ww && y > head && y < wb, fr = d < ww + 4 && y > wt + (ww + 4) * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, d / (ww + 4)), 2)))) - 4 && y < wb + 4;
    if (inn) { const u = x - WX[k] + ww, bar = Math.abs(x + 0.5 - WX[k]) < 1.2 || (y - wt) % 26 < 2 || Math.abs(d - ww / 2) < 0.7; if (bar) { FL.px(x, y, PAN, [0, 0, 1], { bias: 0.6 }); continue; }
      const n = flbNoise((x + k * 60) / 40, y / 8, 4401), v = 1 + 6.4 * Math.pow(clamp((y - wt) / (wb - wt), 0, 1), 1.5) + (n > 0.56 ? 1 : 0) + (bayer(x, y) - 0.5), X = x + k * 53; put(x, y, PK(TWN_SKY[clamp(Math.round(v), 0, 9)])); const ro = wb - 14 - 12 * hash2(Math.floor(X / 9), 1, 4403) - Math.max(0, 5 - Math.abs(X % 9 - 4) * 1.4); if (y > ro) put(x, y, PK(hash2(Math.floor(X / 3), y >> 2, 4405) > 0.86 ? '#ffd080' : '#20285a')); const ms = [18, 41][k % 2]; if (Math.abs(u - ms) < 1 && y > wt + 22) put(x, y, PK('#1c1c40')); if (Math.abs(y - (wt + 50)) < 1 && Math.abs(u - ms) < 9) put(x, y, PK('#1c1c40')); continue; }
    if (fr) { FL.px(x, y, GOLD, [(x - WX[k]) / 34, -0.3, 0.7], { bias: -0.2 }); continue; }
    if (y < 34) { FL.px(x, y, y % 4 === 0 ? GOLD : CR, [0, y > 30 ? -0.8 : 0.2, 0.6], { bias: -0.6 }); continue; }
    if (y > 176) { const q = (x + 640) % 41, e = q < 3 || q > 37 || y < 180 || y > 202; FL.px(x, y, e ? PAN : PAN2, [q < 3 ? -0.4 : q > 37 ? 0.4 : 0, y < 178 ? 0.8 : 0, 0.8], { bias: (e ? 0.3 : -0.5) + ((q === 4 || y === 180) && !e ? -1 : 0), ao: y > 203 ? 0.3 : 0 }); continue; }
    if (y > 173) { FL.px(x, y, GOLD, [0, 0.6, 0.6], { bias: 0.3 }); continue; }
    const st = Math.floor((x + 640) / 9) % 2, dm = (x + 640) % 18 === 4 && (y % 16 === 6) || ((x + 640) % 18 === 3 || (x + 640) % 18 === 5) && y % 16 === 6 || (x + 640) % 18 === 4 && (y % 16 === 5 || y % 16 === 7); FL.px(x, y, dm ? GOLD : st ? WALL : WALL2, [0, 0, 1], { bias: (dm ? -0.5 : 0) - 0.4 + (y - 40) / 170 * 0.7, ao: clamp((44 - y) / 16, 0, 0.4) });
  }
  // curtains tied back at each window
  for (const q of WX) for (const s of [-1, 1]) for (let y = wt - 10; y < 196; y++) { const tie = 142, k = y < tie ? (y - wt + 10) / (tie - wt + 10) : (y - tie) / 54, wd = y < tie ? lerp(15, 6, Math.pow(k, 1.4)) : lerp(6, 10, Math.pow(k, 0.7)); for (let i = 0; i < wd; i++) { const fd = Math.sin(i / wd * 11 + k); FL.px(q + s * (ww + 5 - i + (y < tie ? 0 : 1)), y, Math.abs(y - tie) < 2 ? GOLD : VEL, [fd * 0.7 * s, -0.1, 0.7], { bias: Math.abs(y - tie) < 2 ? 0.8 : fd * 0.9 }); } }
  // between them: pictures of boats at sea, or in the ballroom tall mirrors that show an empty room
  for (let i = 0; i < WX.length - 1; i++) { const x = (WX[i] + WX[i + 1]) / 2, w = ball ? 15 : 17, t = ball ? 74 : 92, b = ball ? 166 : 124; for (let y = t - 4; y < b + 4; y++) for (let k = -w - 4; k <= w + 4; k++) { const e = Math.abs(k) > w || y < t || y >= b; if (e) { if (Math.abs(k) > w + 3 && (y < t - 2 || y > b + 1)) continue; FL.px(x + k, y, GOLD, [k / w * 0.6, y < t ? 0.6 : y >= b ? -0.6 : 0, 0.6], { bias: 0.3 + ((k + y) % 5 === 0 ? 0.8 : 0) }); continue; }
      if (ball) { const u = (k + y * 0.5 + 200) % 38; put(x + k, y, PK(u < 3 ? '#a8b8dc' : y > 146 ? '#6c5a68' : Math.hypot(k - 3, y - 104) < 3 ? '#fff0c0' : Math.hypot(k - 3, y - 104) < 7 && bayer(x + k, y) < 0.5 ? '#c8a468' : y < 98 ? '#38447c' : '#465488')); } else { const sea = t + 19 + Math.sin(k * 0.4) * 1; const bt = Math.abs(k + 2) < 7 - (y - sea + 4) && y > sea - 4 && y < sea + 1, sl = k > -3 && k < 4 && y > sea - 14 && y <= sea - 4 && k + 3 < (y - sea + 15) * 0.6; put(x + k, y, PK(sl ? '#f4e8d0' : bt ? '#7c4030' : y > sea ? (y + Math.floor(k / 5)) % 4 === 0 ? '#88b0c0' : '#3c6888' : y < t + 9 ? '#90a8c0' : '#e8d0a0')); } } }
  // ---- the floor
  if (ball) {          // parquet, waxed until it holds everything above it
    const y1 = AH + c.M, PQ = N('Parq', '#6c4c48', { light: '#ffdcb0', shadow: '#160e30' }), PQ2 = N('Parq2', '#5c4044', { light: '#f4cca4', shadow: '#120c2c' }); for (let y = base; y < y1; y++) for (let x = -c.M; x < AW + c.M; x++) { const k = (y - base) / (y1 - base), sc = 0.42 + 1.25 * k, u = (x - 320) / sc / 26, v = Math.log(0.42 + 1.25 * k) * 9.4, a = Math.floor(u + v), b = Math.floor(u - v), fa = u + v - a, fb = u - v - b, id = hash2(a, b, 4411), alt = (a + b) & 1, far = clamp(k * 3.2, 0.25, 1), slat = Math.floor((alt ? fa : fb) * 4), ed = Math.min(fa, fb) < 0.05 / sc, ln = Math.abs((alt ? fa : fb) * 4 - slat) < 0.12 / sc; FL.px(x, y, alt ? PQ : PQ2, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.9 + ((ed ? -1 : ln ? -0.5 : 0) + (hash2(a * 4 + slat, b, 4413) - 0.5) * 0.7 + (id - 0.5) * 0.4) * far }); if (y < base + 62 && WX.some(q => Math.abs(x - q) < ww * (1 + k * 0.4))) fieldShade(c, x, y, 0.36 * (1 - (y - base) / 62), [104, 124, 186]); }
    for (const [cx, , s] of TWN_CHAND.ball) for (let j = 0; j < 60; j++) { const w = 13 * s * (1 - j / 66) + 2 * Math.sin(j * 0.8), y = base + 14 + j * 1.5; for (let i = -w; i <= w; i++) fieldShade(c, Math.round(cx + i), Math.round(y), 0.3 * (1 - j / 60) * (1 - Math.abs(i) / (w + 1)), [255, 226, 156]); }
    const X = 320, Y = 288; for (let a = 0; a < 1440; a++) { const q = a / 720 * Math.PI, st = 0; void st; for (const [r, R] of [[1, GOLD], [0.965, WD], [0.93, GOLD], [0.3, GOLD]]) FL.px(X + Math.cos(q) * 214 * r, Y + Math.sin(q) * 50 * r, R, [0, 1, 0.3], { flat: true, noMark: true, bias: 0.2 }); }
    for (let i = 0; i < 16; i++) { const A = i / 16 * TAU, B = A + TAU / 32, L = i % 4 === 0 ? 0.88 : i % 2 === 0 ? 0.66 : 0.48, tip = [X + Math.cos(A) * 214 * L, Y + Math.sin(A) * 50 * L]; for (const s of [-1, 1]) { const q = [X + Math.cos(A + s * TAU / 32) * 64, Y + Math.sin(A + s * TAU / 32) * 15]; for (let u = 0; u <= 1; u += 0.006) { FL.px(lerp(q[0], tip[0], u), lerp(q[1], tip[1], u), GOLD, [0, 1, 0.3], { flat: true, noMark: true, bias: 0.1 }); if (s > 0) for (let w = 0; w < 1; w += 0.12) { const ix = lerp(X + Math.cos(A) * 60, tip[0], u), iy = lerp(Y + Math.sin(A) * 14, tip[1], u); FL.px(lerp(lerp(q[0], tip[0], u), ix, w), lerp(lerp(q[1], tip[1], u), iy, w), GOLD, [0, 1, 0.3], { flat: true, noMark: true, bias: -1.7 }); } } } void B; }          // (a compass star let into the middle of it: which way every boat went)
  } else {
    const RUG = [N('R1', '#4c2440', { light: '#e09a88', shadow: '#140826' }), N('R2', '#56293f', { light: '#e4a08a', shadow: '#160a28' }), N('R3', '#2c2446', { light: '#b88aa0', shadow: '#0c0824' })];
    for (let y = base; y < AH + c.M; y++) { const k = (y - base) / (AH - base), sc = 0.6 + 1.1 * k; for (let x = -c.M; x < AW + c.M; x++) { const u = (x - 320) / sc, v = Math.log(0.6 + 1.1 * k) * 118, bd = y < base + 9, a = Math.floor(u / 30 + (Math.floor(v / 13) % 2) * 0.5), fx = ((u / 30 + (Math.floor(v / 13) % 2) * 0.5) % 1 + 1) % 1 - 0.5, fy = ((v / 13) % 1 + 1) % 1 - 0.5, r = Math.abs(fx) * 2 + Math.abs(fy) * 2; void a; if (bd) { FL.px(x, y, (x + 640) % 17 === 0 ? PAN2 : PAN, [0, 1, 0.3], { flat: true, noMark: true, bias: -0.4 }); continue; } const R = y < base + 13 ? GOLD : r < 0.24 ? GOLD : r < 0.5 ? RUG[2] : r < 0.58 ? GOLD : RUG[(Math.floor(v / 13) & 1)]; FL.px(x, y, R, [0, 1, 0.3], { flat: true, noMark: true, bias: (R === GOLD ? -2.2 : -0.9) + (hash2(x >> 1, y, 4417) - 0.5) * 0.3 + (flbNoise(x / 30, y / 12, 4419) - 0.5) * 0.7 }); } }
  }
  // ---- what stands in it
  const chair = (x, y, s, R = RED) => { fieldPool(c, x, y + 1, 7, 2, [16, 8, 36], 0.5); for (const q of [-4, 3]) for (let j = 0; j < 9; j++) FL.px(x + q, y - j, WD, [0.3 * s, 0, 0.8], { bias: 0.1 }); for (let i = -5; i <= 5; i++) for (let j = 0; j < 3; j++) FL.px(x + i, y - 11 + j, R, [0, j ? 0 : 0.9, 0.6], { bias: j ? -0.5 : 0.7 }); for (let j = 0; j < 16; j++) for (let i = 0; i < 3; i++) FL.px(x + s * 4 + i - 1, y - 11 - j, i === 1 && j > 2 && j < 14 ? R : WD, [i - 1, 0.1, 0.7], { bias: 0.4 }); FL.px(x + s * 4, y - 28, GOLD, [0, 0.8, 0.6], { bias: 1 }); };
  if (ball) { for (let i = 0; i < 27; i++) { const x = 6 + i * 24.2; if (Math.abs(((x + 640) % 1000)) < 0) continue; chair(x, 213, i < 13 ? -1 : 1, VEL); } }
  else {
    const tb = (x0, w, y, h) => { fieldPool(c, x0 + w / 2, y + 2, w * 0.54, 5, [16, 8, 36], 0.6); for (let i = 14; i < w - 8; i += 30) chair(x0 + i, y - 13, i % 60 < 30 ? -1 : 1); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const fd = Math.sin(i * 0.42 + x0) + 0.5 * Math.sin(i * 0.17); FL.px(x0 + i, y - h + j, CR, [fd * 0.4, j < 5 ? 0.95 : 0, 0.7], { bias: j < 5 ? 1 - (j === 4 ? 0.5 : 0) : fd * 0.5 - 0.6 - (j > h - 3 && fd < -0.4 ? 1 : 0) }); }
      for (let i = 13; i < w - 8; i += 30) { const X = x0 + i, Y = y - h + 2; for (let k = -5; k <= 5; k++) { FL.px(X + k, Y, CR, [0, 1, 0.3], { bias: 2 }); if (Math.abs(k) < 4) FL.px(X + k, Y - 1, CR, [0, 1, 0.3], { bias: 1.6 }); } for (let k = -2; k <= 2; k++) for (let j = 0; j < 5 - Math.abs(k); j++) put(X + k, Y - 2 - j, PK(k < 0 ? '#ffffff' : '#d0c8e0')); for (let j = 0; j < 6; j++) put(X + 8, Y - j, PK(j > 2 ? '#c8dcf0' : '#8898c0')); put(X + 7, Y - 5, PK('#ffffff')); put(X + 9, Y - 4, PK('#a0b0d8')); }
      for (let i = 28; i < w - 10; i += 60) { const X = x0 + i, Y = y - h + 1; for (let j = 0; j < 12; j++) { put(X, Y - j, PK(j % 4 === 0 ? '#fff0b0' : '#d8a848')); } for (const q of [-5, 0, 5]) { for (let j = 0; j < 5; j++) put(X + q, Y - 11 - j, PK('#f4ecdc')); put(X + q, Y - 16, PK('#ffd880')); put(X + q, Y - 17, PK('#ff9c40')); } for (let k = -5; k <= 5; k++) put(X + k, Y - 10 + (Math.abs(k) === 5 ? -1 : 0), PK('#d8a848')); } };
    tb(16, 176, 226, 18); tb(448, 180, 226, 18); tb(236, 168, 219, 15);
  }
  // ---- the great lamps
  for (const [x, y, s] of ball ? TWN_CHAND.ball : TWN_CHAND.dining) { for (let j = -c.M; j < y - 10 * s; j += 3) { put(x, j, PK('#d8a848')); put(x, j + 1, PK('#7c5428')); } for (let r = 0; r < 2; r++) { const R = (r ? 13 : 24) * s, Y = y - (r ? 13 * s : 0), H = 5 * s * (r ? 0.6 : 1); for (let a = 0; a < 200; a++) { const q = a / 100 * Math.PI; for (let j = 0; j < 3; j++) FL.px(x + Math.cos(q) * R, Y + Math.sin(q) * H + j, GOLD, [Math.cos(q) * 0.6, j ? -0.5 : 0.5, 0.7], { bias: 0.6 }); } for (let a = 0; a < (r ? 6 : 11); a++) { const q = a / (r ? 6 : 11) * TAU + 0.2, X = x + Math.cos(q) * R, Z = Y + Math.sin(q) * H; for (let j = 0; j < 4; j++) put(X, Z - 1 - j, PK('#f8f0e0')); for (let j = 0; j < 4 + 3 * s; j++) if (j % 2 === 0) put(X, Z + 4 + j, PK(j % 4 ? '#b8d0f0' : '#ffffff')); } } for (let j = 0; j < 9 * s; j++) { const w = 4 * s * (1 - j / (9 * s)); for (let i = -w; i <= w; i++) put(x + i, y + 7 * s + j, PK((i + j) % 3 === 0 ? '#ffffff' : (i + j) % 3 === 1 ? '#c8dcf4' : '#8ca4d0')); } }
  flToStage(F); F.lanterns = []; F.feet = [];
  F.lights = (ball ? TWN_CHAND.ball : TWN_CHAND.dining).map(([x, y, s]) => ({ x, y: y + 190, r: 150 * s, ry: 0.5, col: ball ? [255, 232, 190] : [255, 206, 140], a: 0.17 })).concat([{ x: 320, y: 150, r: 260, col: ball ? [190, 200, 250] : [255, 190, 120], a: 0.12 }]);
  S.bg = c.done(); S.front = fieldCanvas().done();
}
FIELDS.diningroom = {
  name: 'The Dining Room', sun: { x: 320, y: 60 }, sunCol: [255, 220, 170], amb: [0.68, 0.6, 0.66], lanterns: [],
  lit: { key: { dir: [0, 0.75, 0.5], col: [255, 206, 140], k: 0.5 }, sky: [180, 128, 104], ground: [120, 76, 84], amb: 0.82, tint: 0.6, haze: [90, 60, 80], shadowCol: [20, 8, 36], shadowA: 0.5, shadowFrom: [320, 40], points: TWN_CHAND.dining.map(([x, y, s]) => ({ x, y, fy: 236, r: 190 * s, col: [255, 208, 134], k: 0.9, z: 24, pool: false })) },
  paint(S) { twnRoom(S, FIELDS.diningroom, false); },
};
FIELDS.ballroom = {
  name: 'The Ballroom', sun: { x: 320, y: 40 }, sunCol: [255, 236, 200], amb: [0.68, 0.68, 0.84], lanterns: [],
  lit: { key: { dir: [0, 0.75, 0.5], col: [255, 230, 184], k: 0.46 }, sky: [136, 144, 196], ground: [130, 104, 104], amb: 0.84, tint: 0.6, haze: [80, 88, 140], shadowCol: [14, 10, 40], shadowA: 0.5, shadowFrom: [320, 30], points: TWN_CHAND.ball.map(([x, y, s]) => ({ x, y, fy: 240, r: 170 * s, col: [255, 226, 168], k: 0.72, z: 24, pool: false })) },
  paint(S) { twnRoom(S, FIELDS.ballroom, true); },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.harbourtown = FIELD_DETAIL.diningroom = FIELD_DETAIL.ballroom = null;
if (typeof FIELD_ANIM !== 'undefined') {
  FIELD_ANIM.harbourtown = {
    back(q, t) {
      // dust going up out of the harbour, lit; the lamps on the strings breathe
      for (let i = 0; i < 60; i++) { const T = 5 + hash2(i, 1, 4501) * 5, u = ((t + hash2(i, 2, 4501) * T) % T) / T, x = 186 + hash2(i, 3, 4501) * 284 + 6 * Math.sin(t * 0.6 + i), y = 198 - u * (40 + 80 * hash2(i, 4, 4501)); q.globalAlpha = 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.1)); faPx(q, x, y, i % 3 ? '#ffdf9c' : '#fffbe4'); } q.globalAlpha = 1;
      for (const [k, [x, y]] of TWN_DRAIN.entries()) for (let i = 0; i < 9; i++) { const u = (t * 0.28 + i / 9 + k * 0.13) % 1; q.globalAlpha = 0.7 * Math.sin(Math.PI * u); faPx(q, x + (hash2(i, k, 4503) - 0.5) * 24 + 3 * Math.sin(t + i), y - u * 34, '#ffe6b0'); } q.globalAlpha = 1;
      twnLamps().forEach(([x, y], i) => { if (Math.sin(t * (1.3 + hash2(i, 1, 4505)) + i * 2.1) > 0.6) { faPx(q, x, y + 4, '#ffffff'); faPx(q, x, y + 5, '#ffffff'); } });
      // somebody goes past behind a window, carrying something
      for (const [i, x, y, w, h] of [[0, 54, 63, 13, 18], [1, 116, 94, 13, 18], [2, 519, 78, 11, 15], [3, 608, 84, 11, 16], [4, -8, 94, 13, 18]]) { const T = 13 + i * 4, u = ((t + i * 5.3) % T) / 2.4; if (u > 1) continue; const X = lerp(x - 4, x + w + 4, u); q.fillStyle = 'rgba(70,28,24,0.78)'; for (let j = 4; j < h; j++) { const r = j < 8 ? 2 : j < 11 ? 4 : 3, a = Math.max(x, X - r), b = Math.min(x + w, X + r); if (b > a && j !== 6) q.fillRect(Math.round(a), y + j, Math.round(b - a), 1); } }
      // steam off the bathhouse
      for (let i = 0; i < 16; i++) { const u = (t * 0.16 + i / 16) % 1, x = 536 + Math.sin(t * 0.7 + i * 1.9) * 5 + u * 16, y = 58 - u * 46, r = 2 + 6 * u; q.globalAlpha = 0.26 * Math.sin(Math.PI * u); q.fillStyle = '#d8dcf0'; q.fillRect(Math.round(x - r), Math.round(y - r / 2), Math.round(r * 2), Math.round(r)); q.fillRect(Math.round(x - r / 2), Math.round(y - r), Math.round(r), Math.round(r * 2)); } q.globalAlpha = 1;
    },
    front(q, t) { faAsh(q, t, { seed: 4507, n: 5, near: 0.3, wind: 2, fall: -3, y0: 40, y1: AH, embers: 8, rise: -3, life: 7 }); },
    glow(g, t) { twnLamps().forEach(([x, y], i) => { if (i % 2) return; faBlob(g, x, y + 5, 15, [[255, 200, 110], [255, 130, 110], [130, 180, 255]][i % 3], 0.18 + 0.05 * Math.sin(t * 1.7 + i * 2.1)); }); for (const [x, y] of [[214, 142], [452, 142]]) { const f = faFlick(t, x); faBlob(g, x, y, 26, [255, 196, 110], 0.34 * f); faBlob(g, x, y, 70, [255, 176, 96], 0.1 * f); } faBlob(g, 320, 196, 170, [255, 206, 130], 0.09 + 0.015 * Math.sin(t * 0.7)); faBlob(g, 96, 188, 60, [255, 200, 110], 0.13); for (const [x, y] of TWN_DRAIN) faBlob(g, x, y, 26, [255, 214, 140], 0.12 + 0.03 * Math.sin(t * 1.1 + x)); },
  };
  const room = ball => ({
    back(q, t) { const L = ball ? TWN_CHAND.ball : TWN_CHAND.dining; L.forEach(([x, y, s], k) => { for (let r = 0; r < 2; r++) { const n = r ? 6 : 11, R = (r ? 13 : 24) * s, Y = y - (r ? 13 * s : 0), H = 5 * s * (r ? 0.6 : 1); for (let a = 0; a < n; a++) { const u = a / n * TAU + 0.2, X = x + Math.cos(u) * R, Z = Y + Math.sin(u) * H - 5, f = Math.sin(t * 9 + a * 2.3 + k) > -0.2 ? 1 : 0; faPx(q, X, Z, '#fff8d8'); faPx(q, X, Z - 1, '#ffd070'); if (f) faPx(q, X, Z - 2, '#ff9a40'); } } const g = (t * 0.5 + k * 0.3) % 1; if (g < 0.2) { const X = x + 14 * s * Math.sin(k * 5), l = Math.round(3 * Math.sin(g / 0.2 * Math.PI)); q.fillStyle = '#ffffff'; q.fillRect(Math.round(X - l), Math.round(y + 9), l * 2 + 1, 1); q.fillRect(Math.round(X), Math.round(y + 9 - l), 1, l * 2 + 1); } }); },
    front(q, t) { faAsh(q, t, { seed: ball ? 4511 : 4513, n: 7, near: 0.2, wind: 1, fall: 2, y0: 30, y1: AH, embers: 0 }); },
    glow(g, t) { (ball ? TWN_CHAND.ball : TWN_CHAND.dining).forEach(([x, y, s], k) => { const f = 0.94 + 0.06 * Math.sin(t * 5 + k * 2); faBlob(g, x, y - 4, 44 * s, [255, 214, 140], 0.3 * f); faBlob(g, x, y, 110 * s, [255, 200, 130], 0.08 * f); }); },
  });
  FIELD_ANIM.diningroom = room(false); FIELD_ANIM.ballroom = room(true);
}
