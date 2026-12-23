'use strict';
// THE UPPER GATE (plan 74, section 6; 2026-12-23): where Lord Haru is met, and fought. A flat piece of the last stair, high over the cloud: gravel he
// rakes every morning, a big wooden gate, shut and barred, and no wall on either side of it. The wound is right behind the gate; you can see it
// round both ends. Footprints go up to the doors, stop, and go round. His tree and his bench are his own (js/foes/haru3-fx.js, haru.js).
// The light: the wound behind the gate (its edges, the line between the doors), two paper lanterns under the eaves, the cloud's pale blue from below.
// FIELDS.gatebloom is the same place once his tree has flowered ("Bloom."): the lanterns blown out, the sky gone clear and cold with a moon in it, and the
// light coming down pink out of the branches. hrTree (js/foes/haru3-fx.js) fades from one to the other: ugNight.
// The gravel is kept dark in the middle tones: a fight adds light on top, and a white floor burns out.
const UG = { x: 306, base: 212, L: 236, R: 376, top: 104, eave: 88, wy: 122, lan: [[218, 96], [394, 96]], note: [350, 140] };
const ugV = y => { const far = 0.6, near = 1.6, y1 = AH + 16; return (Math.log(far + (near - far) * (y - FLOOR_TOP) / (y1 - FLOOR_TOP)) - Math.log(far)) / (near - far) * (y1 - FLOOR_TOP); }, ugS = y => 0.6 + (y - FLOOR_TOP) / (AH + 16 - FLOOR_TOP);
// what the raking goes round: x, y on the screen, how far out the rings go (floor units)
const UG_RINGS = [[548, 278, 58], [62, 268, 50], [128, 226, 30], [482, 224, 26]].map(([x, y, r]) => ({ x, v: ugV(y), r }));
FIELDS.uppergate = {
  name: 'The Upper Gate', sun: { x: UG.x, y: UG.wy }, sunCol: [255, 168, 150], amb: [0.6, 0.62, 0.76], lanterns: [],
  lit: {
    key: { dir: [0, 0.6, 0.2], col: [255, 170, 156], k: 0.42 }, sky: [104, 118, 176], ground: [120, 122, 164], amb: 0.95, tint: 0.5,
    haze: [104, 112, 160], shadowCol: [16, 16, 46], shadowA: 0.55, shadowFrom: [UG.x, 120],
    points: [
      { x: UG.x, y: UG.wy, fy: 196, r: 300, col: [255, 122, 112], k: 0.55, z: -20, pool: false, stage: false },
      ...UG.lan.map(([x, y]) => ({ x, y: y + 14, fy: 220, r: 118, col: [255, 188, 104], k: 1, z: 16, pool: false, stage: false })),
    ],
  },
  paint(S) { ugPaint(S, FIELDS.uppergate, false); },
};
const UG_MOON = [118, 84, 37];
// the sky after "Bloom.": clear, deep blue going to green-blue at the cloud, a big moon low behind the stair, a few long thin clouds across it
function ugSky(c) {
  const P = ['#070d28', '#0a1434', '#0e1e44', '#142a56', '#1c3a6a', '#28507e', '#3a6a92', '#5688a4'].map(PK), [mx, my, mr] = UG_MOON, W = ['#182e5c', '#264878', '#3e6898', '#6a94ba', '#a4c4dc'].map(PK), M = ['#cdd2d0', '#b9c2cc', '#a2b0c4', '#8a9cb8', '#7288aa'].map(PK);
  for (let y = -c.M; y < 216; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const d = Math.hypot(x - mx, y - my), b = bayer(x, y) - 0.5; let v = 0.3 + 4.6 * Math.pow(clamp((y + 16) / 216, 0, 1), 1.5) + 2.4 * Math.pow(clamp(1 - d / 170, 0, 1), 1.8), col = P[clamp(Math.round(v + b * 0.9), 0, 7)];
    if (d < mr) { const u = (x - mx) / mr, w = (y - my) / mr, sea = flbNoise(u * 2.6 + 9, w * 2.6, 2951), z = 0.4 + 1.5 * clamp(d / mr, 0, 1) ** 4 + (sea > 0.56 ? 1.4 : sea > 0.5 ? 0.7 : 0) + b * 0.7; col = M[clamp(Math.round(z), 0, 4)]; }
    const th = flbNoise(x / 120 + y / 60, y / 8, 2953) - 0.6 - 0.1 * clamp((60 - y) / 80, -1, 1) - (d < mr + 8 ? (y > my + 10 && y < my + 22 ? -0.05 : 1) : 0); if (th > 0) { const near = clamp(1 - d / 190, 0, 1), i = clamp(Math.round(0.4 + near * 3 + (th < 0.03 ? 1 : 0) + b * 0.8), 0, 4); if (th > 0.02 || b > 0) col = W[i]; }
    c.put(x, y, col);
  }
  for (let i = 0; i < 260; i++) { const x = hash2(i, 1, 2955) * AW, y = hash2(i, 2, 2955) * 140, z = hash2(i, 3, 2955); if (Math.hypot(x - mx, y - my) < mr + 26) continue; c.put(x, y, PK(z < 0.12 ? '#ffffff' : z < 0.45 ? '#a8c4f0' : '#4e6ca8')); if (z < 0.05) for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.put(x + a, y + e, PK('#6a8cc8')); }
}
function ugPaint(S, F, night) {
    const c = fieldCanvas(); flMats(); FL.begin(c, F.lit);
    const N = (n, b, o = {}) => matGet('ug' + n, b, { light: '#ffe4d0', shadow: '#161638', ...o });
    const ST = N('Stone', '#585e7c'), ST2 = N('Stone2', '#686e8c'), ST3 = N('Stone3', '#4a5070'), RED = N('Red', '#8a3a36', { light: '#ffc49a', shadow: '#240c20' }), RED2 = N('Red2', '#743032', { light: '#ffb48c', shadow: '#1e0a1c' }), DOOR = N('Door', '#54403e', { shadow: '#180e1e' }), DOOR2 = N('Door2', '#48363a', { shadow: '#150c1c' }), TILE = N('Tile', '#3e4a6a', { light: '#d8e0ff', shadow: '#10122c' }), IRON = N('Iron', '#343a50', { cold: true, shadow: '#0c0e22' }), PAPER = N('Paper', '#b8b09c', { light: '#fff4dc' }), GR = N('Gravel', '#8c92a4', { light: '#f4f0ec', shadow: '#20264a', glow: 0.2 }), GR2 = N('Gravel2', '#848a9e', { light: '#ece8e8', shadow: '#1e2446', glow: 0.2 }), WOOD = N('Wood', '#6e5444');

    // ---- the sky, the wound across it behind the gate, the cloud a long way down
    if (night) ugSky(c); else tpSky(c, { L: [UG.x, UG.wy], y1: 214, seed: 2911, th: 0.54, len: 130, thick: 22, fan: 260,
      near: (x, y) => clamp(1 - Math.hypot((x - UG.x) / 1.5, (y - UG.wy) * 1.15) / 190, 0, 1) * 0.8 + clamp((y - 110) / 110, 0, 1) * 0.22,
      sky: ['#121a3a', '#162044', '#1b2950', '#22325a', '#34446e', '#565a84', '#8a6c8e', '#c08290'], cloud: ['#182246', '#1f2c54', '#28365e', '#3c4a74', '#5a608c', '#8a7698', '#c48e98', '#f0b49c', '#ffdcb8'] });
    if (!night) for (let i = 0; i < 130; i++) { const x = hash2(i, 1, 2913) * AW, y = hash2(i, 2, 2913) * 90, p = FL.get(x, y); if (p && p[0] + p[1] < 74) c.put(x, y, PK(hash2(i, 3, 2913) < 0.25 ? '#f0f4ff' : '#7c8cc4')); }
    for (let y = 20; y < 214; y++) for (let x = 60; x < 560; x++) { const d = Math.hypot((x - UG.x) / 235, (y - UG.wy) / 78); if (d < 1) fieldShade(c, x, y, (night ? 0.3 : 0.5) * Math.pow(1 - d, 1.6), night ? [150, 60, 110] : [214, 84, 92]); }
    tpTear(c, 118, 134, 496, 108, 4.2, 9);          // (drawn here, not by fieldWound: that one's drips would fall in front of the gate)
    tpSea(c, 160, 350, 8, night ? ['#c4d8f4', '#94b2e0', '#6a8cc4', '#4a6ca6', '#345288', '#243e6e', '#182c56', '#0f1e42'] : ['#c8b4c8', '#a498ba', '#8084ac', '#64709c', '#4c5a88', '#3a4874', '#2b3760', '#1e294e'], 2915, night ? UG_MOON[0] : UG.x);
    // the stair going on up, from behind the gate
    tpLit([UG.x, UG.wy], 90, 110, 0.9, () => {
      tpFlight(206, 200, -1, 17, 9, 6, { R: ST3, R2: ST2, depth: 0.42, seed: 5, course: 6, len: 12, rail: 4, postH: 12, postW: 1, gone: i => i === 11 || i === 12, base: x => 214 - (206 - x) * 0.52 + flbNoise(x / 7, 1, 2917) * 22 });
      tpFlight(26, 88, 1, 13, 7, 3, { R: ST3, R2: ST2, depth: 0.68, seed: 6, course: 4, len: 8, rail: 4, postH: 7, postW: 1, gone: i => i === 8, base: x => 100 - (x - 26) * 0.3 + flbNoise(x / 6, 2, 2917) * 12 });
    });

    // ---- the gravel. Straight lines across, rings round the tree and the stones
    const G = 12, sq = 2.6;
    flFloor((u, v, x, y, sc) => {
      let ph = v * sq / G, dx = 0, dy = 1, edge = 0;
      for (const q of UG_RINGS) { const a = (x - q.x) / sc, b = (v - q.v) * sq, d = Math.hypot(a, b); if (d < q.r) { ph = d / G; dx = a / (d || 1); dy = b / (d || 1); edge = d > q.r - 2.5 ? 1 : 0; break; } }
      const w = Math.sin(ph * TAU), s2 = Math.cos(ph * TAU), gr = hash2(x, y, 2919), l = [dx * s2 * 0.45, 1, 0.35 - dy * s2 * 0.4], m = Math.hypot(...l), fade = clamp((sc - 0.5) * 1.6, 0.35, 1);
      return { R: flbNoise(x / 9, y / 4, 2921) < 0.5 ? GR : GR2, n: l.map(z => z / m), bias: -0.7 + (w > 0.45 ? 0.75 : w < -0.5 ? -1 : 0) * fade + (gr > 0.965 ? 0.8 : gr < 0.03 ? -0.7 : 0) - edge * 0.9, ao: 0 };
    }, { far: 0.6, near: 1.6 });
    // stepping stones, straight up to the doors
    for (const [x, y, w] of [[318, 352, 25], [322, 326, 22], [314, 303, 20], [319, 283, 17], [312, 265, 15], [313, 250, 13], [307, 237, 12]]) { const h = w * 0.34; fieldPool(c, x, y + 2, w * 1.25, h * 1.4, [16, 16, 44], 0.5); for (let j = -Math.ceil(h); j <= h; j++) for (let i = -w; i <= w; i++) { const e = 1 + 0.1 * Math.sin(Math.atan2(j / h, i / w) * 3 + x), r = Math.hypot(i / w, j / h) / e; if (r > 1) continue; FL.px(x + i, y + j, ST2, [i / w * 0.3, 0.9, 0.35], { flat: true, noMark: true, bias: -0.55 + (r > 0.84 ? (j < 0 ? 0.8 : -0.9) : 0) + (flbNoise((x + i) / 6, (y + j) / 3, 2923) - 0.5) }); } }
    // the footprints: up to the doors, a bit of standing about, and round the end
    { const P = [[318, 236], [300, 229], [290, 233], [268, 236], [244, 236], [222, 231], [206, 222], [198, 211], [196, 202]], at = k => { const z = k * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), f = z - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; }, print = (x, y, a, w) => { const s = ugS(y); for (let j = -3; j <= 3; j++) for (let i = -6; i <= 6; i++) { const u = i * Math.cos(a) + j * 2.2 * Math.sin(a), q = -i * Math.sin(a) + j * 2.2 * Math.cos(a); if (Math.hypot(u / (4.2 * s + 0.8), q / (2.1 * s + 0.5)) < 1) fieldShade(c, Math.round(x + i), Math.round(y + j), w, [22, 22, 54]); } };
      for (let L = 0; L < 3; L++) for (let i = 0; i < 24; i++) { const k = (i + L * 0.3) / 24, [x, y] = at(k), [X, Y] = at(Math.min(1, k + 0.03)), a = Math.atan2((Y - y) * 2.2, X - x), side = (i % 2 ? 1 : -1) * 2.6 + (L - 1) * 3.6 * Math.sin(k * 5 + L); print(x - Math.sin(a) * side, y + Math.cos(a) * side * 0.45, a, 0.62 - L * 0.1); } }
    flbFloorUnmark();
    // the edge of the landing: a low kerb, worn through where they all go round
    for (let x = -c.M; x < AW + c.M; x++) { const worn = Math.abs(x - 197) < 13 + 4 * hash2(x >> 2, 1, 2925); for (let j = 0; j < 7; j++) { if (worn && j < 4) continue; const jn = (x + 400) % 34 < 1; FL.px(x, FLOOR_TOP - 3 + j, j < 3 ? ST2 : ST, j < 3 ? [0, 1, 0.3] : [0, 0.1, 1], { bias: (j < 3 ? 0.5 : -0.9) - (jn ? 1.6 : 0) + (hash2((x + 400) / 34 | 0, 2, 2925) - 0.5) * 0.7, ao: j > 5 ? 0.5 : 0 }); } }
    // shadows come toward us from the gate, with the light between the doors down the middle
    flShadow(UG.L - 10, UG.L + 9, UG.base, 90, 0.8); flShadow(UG.R - 9, UG.R + 10, UG.base, 90, 0.8); flShadow(UG.L + 6, UG.x - 2, UG.base, 62, 0.7); flShadow(UG.x + 2, UG.R - 6, UG.base, 62, 0.7); flShadowsApply();
    for (let y = UG.base; y < 300; y++) { const k = 1 - (y - UG.base) / 88, w = 1 + (y - UG.base) * 0.05; for (let x = -w; x <= w; x++) fieldShade(c, Math.round(UG.x + x), y, (night ? 0.22 : 0.5) * k, [255, 140, 118]); }
    if (!night) for (const [x] of UG.lan) fieldPool(c, x, 222, 62, 13, [255, 190, 116], 0.26);

    // ---- the gate
    tpLit([UG.x, UG.wy], UG.x, 230, 0.25, () => {
      const { L, R, base: B, top: T, x: X } = UG; fieldPool(c, X, B + 2, 96, 5, [12, 12, 36], 0.6);
      flBox(L - 14, B - 4, R - L + 28, 6, ST, { topR: ST2, topH: 3 });
      // the doors: planks, three iron straps each, studs, and a bar across both
      for (let y = T; y < B - 6; y++) for (let x = L + 6; x < R - 6; x++) {
        const d = x < X ? X - 1 - x : x - X, pl = d % 9, id = hash2(Math.floor(d / 9), x < X ? 1 : 2, 2927), strap = [T + 12, T + 52, T + 90].some(q => y >= q && y < q + 6) && d < 58, stud = strap && d % 9 > 2 && d % 9 < 6 && [T + 14, T + 54, T + 92].some(q => y >= q && y < q + 3);
        if (x === X - 1 || x === X) { c.put(x, y, PK(x === X ? '#ffb48c' : '#f0664e')); FL.mark(x, y); continue; }
        if (strap) FL.px(x, y, IRON, stud ? [0, 0.6, 0.8] : [0, 0, 1], { bias: stud ? 1.6 : -0.4 }); else FL.px(x, y, id < 0.5 ? DOOR : DOOR2, [pl < 1 ? -0.4 : 0, 0, 1], { bias: (id - 0.5) * 0.9 - (pl < 1 ? 1.4 : 0) + (flbNoise(x / 2.2, y / 15, 2929) - 0.5) * 1.5, ao: clamp(1 - (y - T) / 13, 0, 0.6) });
      }
      for (const s of [-1, 1]) { const cx = X + s * 10, cy = T + 47; for (let a = 0; a < TAU; a += 0.12) FL.px(cx + Math.cos(a) * 4.4, cy + 3 + Math.sin(a) * 5, MAT.gold, [Math.cos(a) * 0.5, -Math.sin(a) * 0.6, 0.6], { bias: -0.6 }); FL.px(cx, cy - 2, MAT.gold, [0, 0.8, 0.5], {}); }
      flBox(X - 44, T + 66, 88, 7, WOOD, { topR: WOOD, topH: 2 }); for (const s of [-34, 28]) flBox(X + s, T + 63, 6, 13, IRON, { topH: 1 });
      for (let x = X - 44; x < X + 44; x++) fieldShade(c, x, T + 73, 0.5, [10, 8, 24]);
      // posts, each with a stone shoe
      for (const p of [L, R]) { for (let y = UG.eave - 4; y < B - 4; y++) for (let i = -8; i <= 8; i++) { const n = i / 9, wear = flbNoise(i / 3 + p, y / 13, 2931) > 0.68 - 0.2 * clamp((y - 170) / 40, 0, 1), ck = hash2(i, 3, 2931 + p) > 0.8; FL.px(p + i, y, wear ? DOOR : i > 0 === p < X ? RED : RED2, [n, 0, Math.sqrt(1 - n * n)], { bias: (flbNoise((p + i) / 2, y / 20, 2933) - 0.5) - (ck ? 0.6 : 0), ao: clamp(1 - (y - UG.eave) / 14, 0, 0.6) }); } flBox(p - 11, B - 10, 23, 9, ST, { topR: ST2, topH: 2 }); for (const y of [T + 6, T + 84]) for (let j = 0; j < 4; j++) for (let i = -8; i <= 8; i++) FL.px(p + i, y + j, IRON, [i / 9, 0, 0.8], { bias: j ? 0 : 0.8 }); }
      // the beams over them, their ends sticking out
      flBox(L - 26, T - 6, R - L + 52, 9, RED, { topR: RED, topH: 2 }); flBox(L - 18, UG.eave - 2, R - L + 36, 7, RED2, { topR: RED, topH: 2 }); for (const p of [L - 26, R + 22]) flBox(p, T - 6, 4, 9, MAT.gold, { topH: 1 });
      for (let i = 0; i < 6; i++) { const x = L + 10 + i * 23; flBox(x, UG.eave + 5, 6, 6, RED2, { topH: 1 }); }
      // the roof: two courses of tile, the corners turned up
      flRoof(L - 40, UG.eave - 3, R - L + 80, 28, TILE, { lift: 11, finial: false });
      for (let x = L - 40; x < R + 40; x += 8) { const u = (x - L + 40) / (R - L + 80), y = UG.eave - 3 - Math.pow(Math.abs(u - 0.5) * 2, 4) * 11; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) FL.px(x + i, y + j, TILE, [i - 1, 1 - j, 1].map(q => q * 0.57), { bias: 0.9 }); for (let k = 0; k < 24; k++) { const X2 = lerp(x, X, k / 28 * 0.25); if (k % 3) fieldShade(c, Math.round(X2), Math.round(y - k - 2), 0.35, [10, 12, 34]); } }
      flBox(L - 20, UG.eave - 34, R - L + 40, 4, TILE, { topH: 2 }); for (const s of [-1, 1]) { const x = X + s * (R - L + 40) / 2; for (let k = 0; k < 11; k++) for (let i = 0; i < 4 - k * 0.25; i++) FL.px(x + s * (k * 0.5 + i) - (s > 0 ? 3 : 0), UG.eave - 32 - k + i * 0.4, TILE, [s * 0.4, 0.7, 0.5], { bias: 0.6 }); }
      // its name, on a board nobody has painted lately
      flBox(X - 17, UG.eave + 2, 34, 13, DOOR, { topR: MAT.gold, topH: 1 }); for (let i = 0; i < 34; i++) FL.px(X - 17 + i, UG.eave + 14, MAT.gold, [0, 0, 1], { bias: -1 }); for (const [a, b, w, h] of [[-12, 4, 9, 1], [-8, 4, 1, 8], [-12, 8, 9, 1], [-11, 11, 7, 1], [4, 4, 1, 8], [4, 4, 9, 1], [12, 4, 1, 8], [7, 7, 3, 3]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (hash2(a + i, b + j, 2935) < 0.88) FL.px(X + a + i, UG.eave + b + j, MAT.gold, [0, 0.3, 1], { bias: 0.4 });
    });
    // his letterbox. She writes a good deal
    { const x = 436, y = 222; fieldPool(c, x, y, 12, 3, [12, 12, 36], 0.6); flBox(x - 2, y - 22, 4, 22, WOOD, { topH: 1 }); flBox(x - 9, y - 36, 18, 14, RED2, { topR: RED, topH: 3 }); for (let i = 0; i < 12; i++) FL.put(x - 6 + i, y - 32, PK('#140c1c')); for (const [i, h, s] of [[-6, 9, 1], [-2, 12, 0], [2, 8, -1], [4, 10, 1]]) for (let j = 0; j < h; j++) for (let k = 0; k < 4; k++) FL.px(x + i + k + s * j * 0.2, y - 33 - j, PAPER, [0, 0.3, 0.9], { bias: k ? 0.2 : -0.9 }); for (const [a, b] of [[9, 1], [-14, 2], [14, 3]]) for (let j = 0; j < 3; j++) for (let k = 0; k < 7; k++) FL.px(x + a + k - j, y + b + j, PAPER, [0, 0.9, 0.4], { bias: j ? 0 : 0.5 }); }

    // ---- the stones he rakes round, and the rake
    for (const [x, y, w, h, s] of [[62, 262, 27, 18, 3], [84, 270, 12, 7, 5], [128, 222, 15, 10, 8], [482, 220, 13, 9, 11]]) { fieldPool(c, x + 1, y + h * 0.5, w * 1.15, 4, [12, 12, 36], 0.6); flRock(x, y, w, h, ST, { seed: s, moss: N('Moss', '#4a6256', { shadow: '#12203a' }), flatBase: true }); }
    { const x0 = 408, y0 = 222, x1 = 386, y1 = 146; for (let k = 0; k <= 1; k += 0.008) for (let i = 0; i < 2; i++) FL.px(lerp(x0, x1, k) + i, lerp(y0, y1, k), WOOD, [i ? 0.5 : -0.5, 0.2, 0.8], { bias: 0.4 }); for (let i = -9; i <= 9; i++) { FL.px(x1 + i, y1 - 1 + i * 0.45, WOOD, [0, 0.8, 0.5], { bias: 0.6 }); FL.px(x1 + i, y1 + i * 0.45, WOOD, [0, 0, 1], {}); if ((i + 9) % 3 === 0) for (let j = 1; j < 6; j++) FL.px(x1 + i - j * 0.45 + 2, y1 - 2 + i * 0.45 - j, WOOD, [0.3, 0, 0.9], { bias: -0.2 }); } }

    if (night) { for (const [x, y] of UG.lan) for (let j = 0; j < 22; j++) { if (j < 6) { c.put(x, y + j, PK('#101428')); continue; } const k = (j - 6) / 15, w = Math.round(3 + 4.5 * Math.sin(Math.PI * clamp(k, 0.06, 0.94))); for (let i = -w; i <= w; i++) c.put(x + i, y + j, PK(j < 8 || j > 19 ? '#141830' : j % 3 === 0 ? '#3a3a5c' : i < -w * 0.4 ? '#8a90b4' : i < w * 0.5 ? '#626890' : '#464a70')); }          // (the lanterns, out)
      for (let j = 0; j < 17; j++) for (let i = 0; i < 13; i++) c.put(UG.note[0] + i, UG.note[1] + j, PK(j > 2 && j < 14 && j % 3 === 0 && i > 1 && i < 11 ? '#343a62' : '#9aa4cc'));
      flRim([UG_MOON[0], UG_MOON[1]], [150, 190, 255], 0.34, { y0: -c.M, y1: FLOOR_TOP, w: 1 }); flRim([460, 20], [255, 120, 170], 0.4, { y0: 40, y1: FLOOR_TOP + 40, w: 1 });
    } else flRim([UG.x, UG.wy], [255, 158, 142], 0.42, { y0: -c.M, y1: FLOOR_TOP, w: 1 }); flKnee(FLOOR_TOP, AH + c.M, night ? 112 : 138, night ? 0.35 : 0.45); if (night) flKnee(150, FLOOR_TOP, 150, 0.5);
    flToStage(F); F.lights = night ? [{ x: 210, y: 262, r: 190, ry: 0.5, col: [255, 120, 170], a: 0.3 }, { x: 420, y: 262, r: 220, ry: 0.5, col: [255, 120, 170], a: 0.24 }, { x: 560, y: 190, r: 220, col: [255, 130, 176], a: 0.26 }, { x: 330, y: 110, r: 260, ry: 0.6, col: [255, 150, 190], a: 0.3 }] : [{ x: UG.x, y: UG.wy, r: 230, col: [255, 140, 128], a: 0.16 }, ...UG.lan.map(([x, y]) => ({ x, y: y + 14, r: 120, col: [255, 190, 116], a: 0.26 }))]; F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, night ? 'gatebloom' : 'uppergate');
    S.bg = c.done(); S.front = fieldCanvas().done();
}
FIELDS.gatebloom = {
  name: 'The Upper Gate', sun: { x: UG_MOON[0], y: UG_MOON[1] }, sunCol: [170, 200, 255], amb: [0.62, 0.66, 0.84], lanterns: [],
  lit: {
    key: { dir: [-0.5, 0.75, 0.35], col: [150, 190, 255], k: 0.5 }, sky: [92, 122, 190], ground: [84, 104, 160], amb: 0.86, tint: 0.62,
    haze: [70, 96, 156], shadowCol: [6, 12, 44], shadowA: 0.5, shadowFrom: [-60, 60],
    points: [[210, 96, 210, 0.5], [350, 100, 220, 0.55], [500, 118, 230, 0.7], [600, 110, 180, 0.5]].map(([x, y, r, k]) => ({ x, y, fy: 268, r, col: [255, 92, 150], k, z: 26, pool: false, stage: false })),
  },
  paint(S) { ugPaint(S, FIELDS.gatebloom, true); },
};
// how far it has gone over to that, and what goes with it: the picture, the lights on the fighters, the lanterns' glow
function ugNightPic() {
  if (Stage.cache.gatebloom) return Stage.cache.gatebloom.bg;
  const k = {}; for (const n of ['field', 'bg', 'front', 'lanterns', 'sun']) k[n] = Stage[n]; const L = { amb: Light.amb, sunCol: Light.sunCol, extra: Light.extra };
  Stage.use('gatebloom'); Object.assign(Stage, k); Object.assign(Light, L); return Stage.cache.gatebloom.bg;
}
function ugNight(q, k, t) {
  if (Stage.field !== 'uppergate') return false; UG.night = k; const A = FIELDS.uppergate, B = FIELDS.gatebloom, br = 0.92 + 0.08 * Math.sin(t * 1.3);
  Light.amb = A.amb.map((v, i) => lerp(v, B.amb[i], k)); Light.extra = (A.lights || []).map(l => Object.assign({}, l, { a: l.a * (1 - k) })).concat(k > 0.02 ? (B.lights || []).map(l => Object.assign({}, l, { a: l.a * k * br })) : []);
  if (k > 0) { q.globalAlpha = k; q.drawImage(ugNightPic(), -Stage.M, -Stage.M); q.globalAlpha = 1; } return true;
}
// what has come down off the tree, in drifts: along the raking, round the stones, up against the gate and the kerb. Its own picture, so it can go when he takes it all back
const ugDrift = (() => { let C = null; return () => { if (C) return C; C = document.createElement('canvas'); C.width = AW; C.height = AH; const g = C.getContext('2d'), K = ['#421236', '#6a2048', '#90325c', '#b84e78', '#dc7e9c'];
  for (let y = FLOOR_TOP + 4; y < AH; y += 2) { const sc = ugS(y); for (let x = (y >> 1) % 2; x < AW; x += 3) {
    const foot = Math.exp(-Math.pow((x - 540) / 120, 2) - Math.pow((y - 284) / 26, 2)), gate = Math.exp(-Math.pow((y - 217) / 6, 2)) * (x > 214 && x < 398 ? 1 : 0.35), n = flbNoise(x / 46, y / 9, 2941) * 0.62 + flbNoise(x / 13, y / 4, 2943) * 0.38, d = n + 0.34 * foot + 0.2 * gate - (Math.hypot((x - 300) / 150, (y - 292) / 34) < 1 ? 0.1 : 0) - 0.63; if (d < 0) continue;
    const h = hash2(x, y, 2945); if (h > 0.22 + d * 5) continue; const e = hash2(x, y, 2947), up = d - (flbNoise(x / 46, (y - 3) / 9, 2941) * 0.62 + 0.38 * flbNoise(x / 13, (y - 3) / 4, 2943) + 0.34 * foot + 0.2 * gate - 0.63), v = clamp(Math.round(1.4 + up * 16 + (e - 0.5) * 2.4), 0, 4), w = Math.round(1.4 + sc * (e > 0.5 ? 1.6 : 0.8));
    g.globalAlpha = 0.9; g.fillStyle = K[Math.max(0, v - 2)]; g.fillRect(x, y + 1, w, 1); g.fillStyle = K[v]; g.fillRect(x, y, w, sc > 1.1 && e > 0.6 ? 2 : 1);
  } } return C; }; })();

// ---------------------------------------------------------------- what moves: the lanterns on their cords, the notice on the door, the cloud, a bird on the roof
const UG_LAN = ['#7a3a24', '#d8843c', '#ffc468', '#fff0b8'];
function ugLantern(q, x, y, t, i) {
  const a = 0.09 * Math.sin(t * 1.1 + i * 2) + 0.03 * Math.sin(t * 2.7 + i), f = faFlick(t, x);
  for (let j = 0; j < 26; j++) { const X = Math.round(x + Math.sin(a) * j), Y = y + j; if (j < 6) { q.fillStyle = '#1c1826'; q.fillRect(X, Y, 1, 1); continue; } const k = (j - 6) / 15; if (k <= 1) { const w = Math.round(3 + 4.5 * Math.sin(Math.PI * clamp(k, 0.06, 0.94))), cap = j < 8 || j > 19; for (let i2 = -w; i2 <= w; i2++) { const e = Math.abs(i2) / w; q.fillStyle = cap ? '#2a1c24' : j % 3 === 0 ? UG_LAN[e > 0.7 ? 0 : 1] : UG_LAN[e > 0.85 ? 0 : e > 0.55 ? 1 : e > 0.25 || f < 0.86 ? 2 : 3]; q.fillRect(X + i2, Y, 1, 1); } } else { q.fillStyle = '#a03c38'; q.fillRect(X, Y, 1, 1); } }
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.uppergate = {
  back(q, t) {
    for (const [x0, w] of [[-20, 232], [402, 260]]) { q.save(); q.beginPath(); q.rect(x0, 130, w, FLOOR_TOP - 133); q.clip(); faSlide(q, faBand('ugMist1', 900, 20, '#9ca4cc', 0.4, 3), 158, 5, t, 0.8); faSlide(q, faBand('ugMist2', 760, 20, '#6c7cb0', 0.45, 5), 176, -8, t, 0.75); q.restore(); }          // (behind the gate, so only seen either side)
    UG.lan.forEach(([x, y], i) => ugLantern(q, x, y, t, i));
    // the notice: pinned at the top, the bottom of it lifting now and then
    const [nx, ny] = UG.note, g = Math.pow(Math.max(0, Math.sin(t * 0.7)), 3); for (let j = 0; j < 17; j++) { const k = j / 16, o = Math.round(k * k * g * (4 + 1.5 * Math.sin(t * 9 - k * 4))); for (let i = 0; i < 13; i++) { q.fillStyle = i + j === 0 || i === 12 ? '#8c8498' : j > 2 && j < 14 && j % 3 === 0 && i > 1 && i < (j === 12 ? 7 : 11) ? '#4c4460' : k * g > 0.55 ? '#b0a8b4' : '#d0c6be'; q.fillRect(nx + i + o, ny + j - (k * g > 0.7 ? 1 : 0), 1, 1); } } q.fillStyle = '#a03c38'; q.fillRect(nx + 6, ny, 1, 2);
    // a sparrow on the ridge: looks about, hops along
    const z = t % 11, hop = z < 7 ? 0 : Math.min(3, Math.floor((z - 7) / 0.5) + 1), f = z < 7 ? 0 : z > 8.5 ? 0 : (z - 7) % 0.5 / 0.5, dir = Math.floor(t / 11) % 2 ? -1 : 1, bx = Math.round(338 + dir * (8 * (hop - (f > 0 ? 1 - f : 0)) - 12)), by = Math.round(UG.eave - 37 - 4 * Math.sin(Math.PI * f)), look = (Math.floor(t * 1.3) % 5 < 2 ? -1 : 1) * dir; q.fillStyle = '#181626'; q.fillRect(bx - 2, by - 3, 5, 3); q.fillRect(bx - dir * 4, by - 3, 3, 1); q.fillRect(bx + dir * 2 - 1, by - 5, 3, 3); q.fillRect(bx + dir * 2 + look * 2, by - 4, 1, 1); q.fillStyle = '#c87c74'; q.fillRect(bx - 1, by - 4, 3, 1);
  },
  glow(g, t) {
    const day = 1 - (UG.night || 0); if (UG.night > 0.02) { faBlob(g, UG_MOON[0], UG_MOON[1], 96, [150, 190, 255], 0.09 * UG.night); } if (day < 0.02) return;
    for (const [x, y] of UG.lan) { const f = faFlick(t, x); faBlob(g, x, y + 14, 26, [255, 190, 110], 0.26 * f * day); faBlob(g, x, y + 14, 78, [255, 164, 88], 0.11 * f * day); }
    const b = (0.75 + 0.25 * Math.sin(t * 0.8)) * day; for (const s of [-1, 1]) faBlob(g, UG.x + s * 118, UG.wy - s * 8, 66, [255, 120, 104], 0.16 * b); for (let i = 0; i < 4; i++) faBlob(g, UG.x, 118 + i * 25, 15, [255, 120, 96], 0.16 * b);
  },
};
