'use strict';
// (plan 27 section 2, step 11; 2026-12-13) THE HOLLOW: the Black Sun's ground, at the top of the Ember Hills. Built on the
// light engine (js/fieldlight.js), after the painting seen just before the fight (docs/look/cutscenes/hollow.webp).
// One idea: everyone who carried an ember this far is still here. A bowl of black rock, open to the sky, heaped with
// hundreds of cold swords; along its edge, baskets of lit embers that the ash people bring up for him.
// Light: the wound from above, right behind where he lies; the baskets from below, at both sides. The rock in the
// middle is burnt smooth and paler, so a black dragon reads against it.
// Moving: the basket fires, embers going up, ash. From his last stage the swords nearest him start to glow.
const HOLLOW_WOUND = [420, 58];
// the baskets: x, the ground they stand on, half their width (two near ones at the sides, the rest far along the edge)
const HOLLOW_BASKETS = [[44, 268, 12], [598, 274, 13], [142, 215, 6], [236, 208, 5], [330, 206, 4], [532, 209, 5], [486, 206, 4]];
const HOLLOW_HOT = [];          // the edges of the swords that glow in his last stage: x, y, when (0..1)
const hollowTop = ([x, b, r]) => ({ x, y: b - Math.round(r * 1.25) });
FIELDS.hollow = {
  keep: [HOLLOW_HOT],          // (2026-12-13) a list its painting fills (js/fieldwork.js brings it over)
  name: 'The Hollow', sun: { x: HOLLOW_WOUND[0], y: HOLLOW_WOUND[1] }, sunCol: [255, 150, 120], amb: [0.76, 0.56, 0.54], lanterns: [],
  lit: {
    key: { dir: [0.2, 0.85, -0.35], col: [255, 140, 120], k: 0.9 },
    sky: [138, 72, 84], ground: [84, 50, 44], amb: 1.05, tint: 0.34,
    haze: [104, 40, 42], shadowCol: [18, 6, 12], shadowA: 0.5, shadowFrom: HOLLOW_WOUND,
    points: [
      { x: HOLLOW_WOUND[0], y: HOLLOW_WOUND[1], r: 270, col: [255, 110, 100], k: 0.5, z: -60, pool: false, stage: false },
      ...HOLLOW_BASKETS.map(B => { const p = hollowTop(B), near = B[2] > 8; return { x: p.x, y: p.y - 3, r: near ? 125 : 62, col: [255, 150, 64], k: near ? 0.85 : 0.6, z: 12, flame: near, poolDy: B[1] - p.y + 6 }; }),
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.hollow; HOLLOW_HOT.length = 0;
    flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('hwRock', '#2c1e26', { shadow: '#0a0408', light: '#ff9a80', sat: 0.7 });
    const ROCK2 = matGet('hwRock2', '#3e2a30', { shadow: '#10060c', light: '#ffb090', sat: 0.65 });
    const FLR = matGet('hwFloor', '#40302f', { shadow: '#120809', light: '#ffc0a0', sat: 0.5 });
    const FLR2 = matGet('hwFloor2', '#5a4642', { shadow: '#1a0e0e', light: '#ffd8b8', sat: 0.5 });
    const STEEL = matGet('hwSteel', '#5c5666', { shadow: '#140e1a', light: '#ffe6d8', sat: 0.4 });
    const STEEL2 = matGet('hwSteel2', '#443c48', { shadow: '#100a14', light: '#f0c8b8', sat: 0.4 });
    const RUST = matGet('hwRust', '#5a3226', { shadow: '#180a08', light: '#f0a880', sat: 0.5 });
    const HILT = matGet('hwHilt', '#34242a', { shadow: '#0e0608', light: '#e0a080', sat: 0.5 });
    const REED = matGet('hwReed', '#8a6040', { shadow: '#1c0e0a', light: '#ffd09a' });

    // ---- the sky over the bowl, the wound in it, thin smoke under it
    flSky(c, [[0, '#16060e'], [0.3, '#2a0a14'], [0.55, '#46121a'], [0.78, '#681e1e'], [1, '#9a3e28']], -c.M, 190);
    for (let y = -c.M; y < 200; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const d = Math.hypot((x - HOLLOW_WOUND[0]) / 1.4, y - HOLLOW_WOUND[1]) / 190; if (d < 1) fieldShade(c, x, y, Math.pow(1 - d, 2) * 0.5, [255, 110, 96]);
    }
    fieldWound(c, HOLLOW_WOUND[0], HOLLOW_WOUND[1], 2.1, '#a83848');
    FL.with({ key: { dir: [0.2, -0.8, -0.3], col: [255, 140, 100], k: 0.9 }, sky: [70, 26, 40] }, () => {
      const keep = FL.om.slice();
      flClouds([[250, 104, 200, 11, 4], [560, 88, 170, 10, 6]], matGet('hwCloud', '#38121a', { shadow: '#14060a', light: '#ff8a60', glow: 0.5 }), { depth: 0.3, under: 1 });
      FL.om.set(keep);
    });

    // ---- the bowl: its far lip low in the middle, its walls climbing out of sight at both sides, broken into spires
    const jag = (x, s, w, h) => { const i = Math.floor(x / w), f = x / w - i, a = hash2(i, s, 1701), b = hash2(i + 1, s, 1701); return h * (Math.abs(f - 0.5) < 0.5 ? a + (b - a) * Math.pow(f, hash2(i, s, 1703) < 0.5 ? 0.35 : 2.6) : 0); };
    const far = x => 163 - 46 * Math.pow(Math.abs(x - 372) / 330, 1.7) - jag(x + 90, 1, 23, 15) - jag(x + 90, 2, 8, 5);
    // rock broken into leaning slabs: each slab one plane, its top edge catching the light, a crack down its side
    const crag = (crest, R, o) => {
      const s = o.seed, W = o.w, H = o.h;
      for (let x = -c.M; x < AW + c.M; x++) { const y0 = Math.round(crest(x)); for (let y = Math.max(-c.M, y0); y < 199; y++) {
        // columns first, leaning, of uneven width; each is broken at its own heights, so no line runs across the whole wall
        const X = (x + (y - 100) * o.lean(x) + (flbNoise(x / 26, y / 34, s + 5) - 0.5) * W * 0.9) / W, col = Math.floor(X), cut = 0.3 + hash2(col, 3, s) * 0.45, part = X - col < cut ? 0 : 1, fx = part ? (X - col - cut) / (1 - cut) : (X - col) / cut, id = col * 2 + part;
        const Y = (y + hash2(id, 4, s) * H * 3 + (fx - 0.5) * (hash2(id, 5, s) - 0.5) * H * 0.9) / (H * (0.7 + hash2(id, 6, s) * 0.8)), row = Math.floor(Y), fy = Y - row;
        const a = hash2(id, row, s + 1), b = hash2(id, row, s + 2), ledge = fy < 2.2 / H && b > 0.45; let n = [(a - 0.5) * 1.5 + (part ? 0.5 : -0.5), 0.1 + (b - 0.5) * 0.5, 0.7];
        if (ledge) n = [0, 1, 0.3]; const l = Math.hypot(...n), ao = ledge ? 0 : (fx < 0.12 ? 0.8 : 0) + (fy > 0.86 ? 0.5 : 0);
        FL.px(x, y, R, n.map(q => q / l), { depth: o.depth, ao: ao + clamp((y - 170) / 50, 0, 0.5), bias: o.bias + (a - 0.5) * 1.1 + (ledge ? 0.3 : 0) });
      } }
    };
    crag(far, ROCK2, { depth: 0.46, seed: 41, w: 17, h: 18, lean: x => (x - 372) * -0.0006, bias: 0.1 });
    fieldMist(c, 158, 198, '#6a2422', 0.4);
    const side = x => { const L = clamp((176 - x) / 176, 0, 1.4), R = clamp((x - 534) / 106, 0, 1.6); return 203 - 178 * Math.pow(L, 0.72) - 172 * Math.pow(R, 0.8) - (L + R > 0 ? jag(x + 90, 3, 17, 26) * Math.min(1, (L + R) * 3) + jag(x + 90, 4, 6, 6) : 0); };
    crag(side, ROCK2, { depth: 0.1, seed: 43, w: 34, h: 40, lean: x => (x < AW / 2 ? -0.5 : 0.5), bias: -0.2 });

    // ---- one sword, stuck in by its point: (x, y) where it goes in, an: which way it leans (0 straight up), L: its whole length
    const sword = (x, y, an, L, o = {}) => {
      const s = o.s || 0, dep = o.depth || 0, ux = Math.sin(an), uy = -Math.cos(an), px = -uy, py = ux, W = o.w || (L > 26 ? 3 : L > 13 ? 2 : 1), gl = L * 0.24, bl = L - gl;
      const R = hash2(s, 3, 1711) < 0.28 ? RUST : hash2(s, 4, 1711) < 0.5 ? STEEL2 : STEEL, flip = hash2(s, 5, 1711) < 0.5 ? 1 : -1, broke = o.broke ?? hash2(s, 6, 1711) < 0.12;
      for (let i = 0; i <= bl; i += 0.5) for (let k = 0; k < W; k++) {
        if (o.flat && W > 1 && i < L * 0.12 && Math.abs(k - (W - 1) / 2) > i / (L * 0.12) * (W / 2)) continue;          // (lying on the heap: its point shows)
        const q = (k - (W - 1) / 2), n = W === 1 ? [flip * 0.4, 0.3, 0.8] : k === 0 ? [flip * 0.9, 0.25, 0.4] : k === W - 1 ? [-flip * 0.9, 0.1, 0.4] : [0, 0.2, 1];
        const X = Math.round(x + ux * i + px * q), Y = Math.round(y + uy * i + py * q);
        FL.px(X, Y, R, n, { depth: dep, ao: !o.flat && i < L * 0.25 ? 0.9 * (1 - i / (L * 0.25)) : 0, bias: (o.bias || 0) + (W === 1 ? 0 : k === 0 ? 0.9 : k === W - 1 ? -1.1 : -0.2), tint: 0.8 });
        if (o.hot && k === 0 && i % 1 === 0 && i < bl * 0.7) HOLLOW_HOT.push([X, Y, i / bl, s]);
      }
      const gx = x + ux * bl, gy = y + uy * bl, gw = Math.max(1, Math.round(L * (broke ? 0.08 : 0.16)));
      for (let k = -gw; k <= gw; k += 0.5) { FL.px(gx + px * k, gy + py * k, hash2(s, 7, 1711) < 0.35 ? RUST : STEEL2, [0, 0.8, 0.5], { depth: dep }); if (W > 1) FL.px(gx + px * k - ux, gy + py * k - uy, W > 2 ? STEEL2 : HILT, [0, W > 2 ? 0.1 : -0.6, 0.5], { depth: dep }); if (W > 2) put(Math.round(gx + px * k - ux * 2), Math.round(gy + py * k - uy * 2), PK('#160b12')); }
      for (let i = 1; i < gl - 1; i += 0.5) for (let k = 0; k < Math.max(1, W - 1); k++) FL.px(gx + ux * i + px * (k - (W - 2) / 2), gy + uy * i + py * (k - (W - 2) / 2), HILT, [flip * 0.4, 0.2, 0.8], { depth: dep, ao: Math.floor(i) % 2 ? 0.4 : 0 });
      FL.px(gx + ux * (gl - 0.6), gy + uy * (gl - 0.6), STEEL, [0, 0.9, 0.5], { depth: dep }); if (W > 2) for (let k = -1; k <= 1; k++) for (let j = 0; j < 2; j++) FL.px(gx + ux * (gl - j) + px * k, gy + uy * (gl - j) + py * k, j ? STEEL2 : STEEL, [k * 0.5, 0.7, 0.5], { depth: dep });
    };
    // a heap of them: x0..x1 along the ground at y, h high in the middle; laid flat at the bottom, stuck in on top
    const heap = (x0, x1, y, h, L, n, seed, o = {}) => {
      const mid = o.mid ?? (x0 + x1) / 2, up = x => { const k = x < mid ? (x - x0) / (mid - x0) : (x1 - x) / (x1 - mid); return h * Math.pow(clamp(k, 0, 1), 0.75); };
      for (let x = x0; x <= x1; x++) for (let j = 0; j < up(x) * 0.86; j++) if (hash2(x, j, 1713) < 0.94) put(x, Math.round(y - j), PK(hash2(x >> 1, j >> 1, 1715) < 0.3 ? '#2a1a20' : hash2(x >> 2, j, 1717) < 0.4 ? '#1e1218' : '#140a10'));
      const A = [];
      for (let i = 0; i < n; i++) { const k = hash2(i, seed, 1719), x = lerp(x0 + 2, x1 - 2, k), top = up(x), v = Math.pow(hash2(i, seed, 1721), 0.8), stand = hash2(i, seed, 1723) < (o.stand ?? 0.42); A.push({ x, y: y - top * (stand ? 0.25 + 0.65 * v : v * 0.9), stand, i, v }); }
      A.sort((a, b) => a.stand - b.stand || (a.stand ? a.y - b.y : b.v - a.v));          // (the laid ones first, from the top down; then the standing ones from the back)
      for (const q of A) {
        const lean = q.stand ? (hash2(q.i, seed, 1725) - 0.5) * 1.15 + (q.x - mid) / (x1 - x0) * 0.5 : (hash2(q.i, seed, 1725) < 0.5 ? -1 : 1) * (1.2 + hash2(q.i, seed, 1727) * 0.55);
        const l = L * (0.72 + 0.5 * hash2(q.i, seed, 1729)), dx = q.stand ? 0 : -Math.sin(lean) * l * 0.5;
        const X0 = q.x + dx, Y0 = q.y + (q.stand ? 1 : 0), w = l > 32 ? 4 : l > 21 ? 3 : 2;
        // (the dark it stands against: a gap round each one, so the one in front reads)
        if (l > 12) for (let i = 0; i <= l * 0.78; i++) for (const k of [-w / 2 - 0.8, w / 2 + 0.8]) { const X = X0 + Math.sin(lean) * i + Math.cos(lean) * k, Y = Y0 - Math.cos(lean) * i + Math.sin(lean) * k; if (Y > y - up(clamp(X, x0, x1)) - 1) put(Math.round(X), Math.round(Y), PK('#160b12')); }
        sword(X0, Y0, lean, l, { s: q.i + seed * 100, depth: o.depth, hot: o.hot && q.stand, flat: !q.stand, bias: q.stand ? lerp(-0.55, 0.45, clamp((Y0 - (y - h)) / h, 0, 1)) : -0.7 });
      }
    };

    // ---- the floor: the rock burnt smooth in the middle, broken and dark toward the walls
    flFloor((u, v, x, y, sc) => {
      const h = flbNoise(u / 34, v / 9, 1731) + 0.3 * flbNoise(u / 9, v / 3, 1733), pl = flbNoise(u / 22, v / 6, 1735);
      const r = Math.hypot((x - 350) / 250, (y - 284) / 66), worn = clamp(1.25 - r, 0, 1), crack = Math.abs(pl - 0.5) < 0.02 * (1 - worn * 0.8);
      const an = Math.atan2((y - 284) * 3, x - 420), ray = Math.pow(Math.max(0, Math.sin(an * 7 + flbNoise(u / 12, v / 5, 1737) * 2.4)), 5) * clamp(r * 1.6 - 0.35, 0, 1) * clamp(1.5 - r, 0, 1);          // (scorch marks, out from where he breathes)
      const gx = (flbNoise((u + 1) / 34, v / 9, 1731) - flbNoise(u / 34, v / 9, 1731)) * 3 * (1 - worn * 0.6); let n = [-gx, 1, 0.3]; const l = Math.hypot(...n);
      return { R: h + (bayer(x, y) - 0.5) * 0.3 > 0.78 ? FLR2 : FLR, n: n.map(q => q / l), ao: crack ? 0.75 : 0, bias: (h - 0.6) * 0.5 - 1.05 + worn * 0.55 - ray * 1.1, depth: Math.max(0, 0.42 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.5, near: 1.5 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#12060a'));

    // ---- the swords: a low drift of them all along the far edge, higher banks at the walls, two great heaps near the sides
    for (let i = 0; i < 84; i++) { const x = -c.M + i * (AW + c.M * 2) / 84 + hash2(i, 1, 1741) * 5; sword(x, 197 + hash2(i, 2, 1741) * 4, (hash2(i, 3, 1741) - 0.5) * 1.3, 6 + hash2(i, 4, 1741) * 6, { s: i, depth: 0.42, w: 1, bias: -0.3 }); }
    heap(80, 238, 207, 13, 18, 34, 5, { depth: 0.24, mid: 128 });
    heap(250, 400, 204, 8, 14, 26, 6, { depth: 0.3, stand: 0.5 });
    heap(414, 520, 205, 9, 15, 22, 7, { depth: 0.28, mid: 500, hot: true });
    heap(506, 662, 211, 22, 25, 38, 8, { depth: 0.16, mid: 600, hot: true });
    heap(-30, 96, 224, 34, 32, 34, 9, { depth: 0.08, mid: 20, stand: 0.6 });
    flShadow(-20, 84, 256, 34, 0.8); flShadow(566, 660, 260, 34, 0.8);
    heap(-40, 84, 258, 30, 44, 34, 10, { mid: 0, stand: 0.62 });
    heap(560, 690, 262, 30, 44, 34, 11, { mid: 640, hot: true, stand: 0.62 });
    // a few that fell alone, out on the stone
    for (const [x, y, an, L, s] of [[166, 232, 0.28, 22, 901], [282, 222, -0.34, 17, 902], [524, 236, 0.2, 24, 903], [110, 336, 1.35, 34, 904], [486, 344, -1.3, 34, 905], [346, 218, 1.2, 15, 906]]) {
      fieldPool(c, x + 3, y + 1, L * 0.35, 2.5, [12, 4, 8], 0.6); sword(x, y, an, L, { s, hot: Math.abs(an) < 1 && x > 400, broke: false });
    }

    // ---- the baskets: woven reed, wider at the lip, embers heaped in them (the fire itself moves: FIELD_ANIM)
    for (const [bx, base, r] of HOLLOW_BASKETS) {
      const h = Math.round(r * 1.25);
      fieldPool(c, bx + 2, base, r * 1.4, Math.max(2, r * 0.3), [12, 4, 6], 0.7);
      for (let j = 0; j < h; j++) {
        const k = j / h, w = r * (0.7 + 0.3 * Math.pow(k, 0.7));
        for (let i = -Math.round(w); i <= Math.round(w); i++) {
          const u = i / (w + 0.5), band = Math.floor(j / 2), col = Math.floor((i + band * 2 + 60) / (r > 8 ? 3 : 2)) % 2;
          if (r > 8 && (Math.abs(i) >= Math.round(w) || j === 0)) { put(bx + i, base - j, PK('#1c0c08')); continue; }
          FL.px(bx + i, base - j, REED, [u * 0.9, col ? 0.5 : -0.2, Math.sqrt(1 - u * u * 0.8)], { bias: (col ? 0.9 : -1.5) - (j % 2 ? 0 : 0.5) - Math.abs(u) * 0.8, depth: r < 8 ? 0.1 : 0 });
        }
      }
      for (let i = -r; i <= r; i++) { const X = bx + i, u = i / r, y = base - h - Math.round(Math.sqrt(1 - u * u) * r * 0.22); for (let Y = y; Y <= base - h; Y++) { const v = hash2(X, Y, 1751); put(X, Y, PK(v < 0.2 ? '#ffe8b0' : v < 0.55 ? '#ffb040' : v < 0.85 ? '#f47a1c' : '#8a2a0c')); } FL.px(X, base - h + 1, REED, [u, 0.9, 0.5]); }
    }
    flShadowsApply();
    flPools();
    const stone = (x, y, rx, ry, s) => { fieldPool(c, x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4), [12, 4, 8], 0.55); flRock(x, y, rx, ry, ROCK2, { seed: s, lumps: 0.8, flatBase: true, ao: 1.2 }); };
    stone(200, 226, 6, 3, 61); stone(120, 280, 7, 4, 62); stone(548, 318, 9, 5, 63); stone(400, 348, 8, 4, 64); stone(30, 340, 14, 8, 65);

    flRim(HOLLOW_WOUND, [255, 150, 130], 0.5, { y0: -c.M, y1: AH + c.M, w: 1 });
    for (let y = 190; y < 232; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, Math.sin(Math.PI * (y - 190) / 42) * 0.1, [255, 110, 70]);
    flToStage(F);
    F.lights.push({ x: 380, y: 230, r: 260, col: [255, 130, 80], a: 0.08 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'hollow');
    S.bg = c.done(); S.front = hollowFront(c);
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.hollow = null;

// what stands nearest the eye: the rock's broken lip in both corners, and hilts stuck in it, dark against the light
function hollowFront(c) {
  const W = c.W, H = c.H, f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer), P = (x, y, h) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) Q[y * W + x] = PK(h); };
  const top = x => { const e = Math.min(x, W - 1 - x); return Math.max(0, 34 * Math.pow(clamp(1 - e / 170, 0, 1), 1.5) - 3 + 5 * flbNoise(x / 9, 1, 1761) * clamp(1 - e / 190, 0, 1) + c.M); };
  const hilt = (x, an, L) => {
    const y = H - top(x) + 3, ux = Math.sin(an), uy = -Math.cos(an), px = -uy, py = ux, lit = x < W / 2 ? 1 : -1;
    for (let i = 0; i < L * 0.6; i += 0.5) for (let k = -3; k <= 3; k += 0.5) P(x + ux * i + px * k, y + uy * i + py * k, k * lit > 2.4 ? '#7a3426' : Math.abs(k) < 0.4 ? '#20101a' : '#12080c');
    const gx = x + ux * L * 0.6, gy = y + uy * L * 0.6;
    for (let k = -8; k <= 8; k += 0.5) for (let j = 0; j < 2.5; j += 0.5) P(gx + px * k + ux * j, gy + py * k + uy * j, j > 1.5 ? '#7a3426' : '#160a0e');
    for (let i = 2; i < L * 0.4; i += 0.5) for (let k = -1; k <= 1; k += 0.5) P(gx + ux * i + px * k, gy + uy * i + py * k, k * lit > 0.5 ? '#4a1e1a' : Math.floor(i) % 3 ? '#12080c' : '#22120f');
    for (let k = -2; k <= 2; k++) for (let j = -2; j <= 2; j++) if (k * k + j * j < 5) P(gx + ux * L * 0.42 + k, gy + uy * L * 0.42 + j, j < -1 ? '#8a3c2a' : '#160a0e');
  };
  hilt(c.M + 34, 0.35, 46); hilt(c.M + 74, -0.2, 30); hilt(W - c.M - 44, -0.4, 48); hilt(W - c.M - 88, 0.22, 28); hilt(W - c.M - 12, 0.1, 40);
  for (let x = 0; x < W; x++) { const h = Math.round(top(x)); for (let j = 0; j < h; j++) P(x, H - 1 - j, j > h - 2 ? (hash2(x >> 1, 1, 1763) < 0.6 ? '#5a241e' : '#2a1016') : hash2(x >> 2, j >> 1, 1765) < 0.2 ? '#180a10' : '#0e060a'); }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(f, 0, 0); return cv;
}

// ---------------------------------------------------------------- the hollow moving
// how hot the swords are: up slowly once he reaches his last stage, and cold again once he is down
function hollowHeat(t) {
  const F = typeof App !== 'undefined' && App.F, u = F && F.units && F.units.find(q => q.kind === 'blackSun'), K = hollowHeat.k || (hollowHeat.k = { v: 0, t, F }), dt = clamp(t - K.t, 0, 0.2); K.t = t;
  if (K.F !== F) { K.F = F; K.v = 0; }
  const on = typeof HOLLOW_FORCE !== 'undefined' ? HOLLOW_FORCE : u && !u.down && ((u.mem && u.mem.st) || 1) >= 3 ? 1 : 0;
  return K.v = on > K.v ? Math.min(on, K.v + dt * 0.4) : Math.max(on, K.v - dt * 0.25);
}
// how high a basket's fire stands (1; down to embers while his ultimate holds it: js/foes/blacksun-sun.js draws it going up)
function hollowFire(i) {
  const F = typeof App !== 'undefined' && App.F, a = F && F.act; if (!a || a.id !== 'blkSun' || typeof blkSunL !== 'function' || !a.blows || !a.blows.length) return 1;
  const T = F.t, s = a.t0 + 2 + (i * 5 % HOLLOW_BASKETS.length) * 0.11, L = blkSunL(a);
  return isFinite(L) ? 1 - 0.82 * smooth((T - s) / 1.1) * (1 - smooth((T - L - 0.3) / 1.4)) : 1;
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.hollow = {
  back(q, t) {
    const hot = hollowHeat(t);
    if (hot > 0) for (const [x, y, k, s] of HOLLOW_HOT) { const v = hot * 1.5 - k * 0.9 - hash2(s, 8, 1771) * 0.5 + 0.12 * Math.sin(t * 2.2 + s); if (v > 0.1) faPx(q, x, y, v > 0.75 ? '#ffd080' : v > 0.45 ? '#f48a30' : '#a83818'); }
    // the basket fires: one body of fire each, wide and low, wispy at the top
    for (const [n, B] of HOLLOW_BASKETS.entries()) {
      const [bx, , r] = B, by = hollowTop(B).y, up = hollowFire(n), H = r * 1.7 * up;
      for (let j = 0; j < H; j++) {
        const k = j / H, w = r * 0.86 * Math.pow(1 - k, 0.6);
        for (let i = -Math.ceil(w); i <= w; i++) {
          const lift = flbNoise((bx + i) / (r * 0.45) + 7, j / (r * 0.5) - t * 3.2, 1773), a = Math.abs(i) / (w + 0.6), heat = (1 - k) * 0.75 + lift * 0.75 - a * 0.42 - k * 0.42;
          if (heat < 0.36) continue;
          faPx(q, bx + i + Math.sin(t * 3 + bx - j * 0.25) * k * r * 0.2, by - j, heat > 0.94 ? '#fff0c0' : heat > 0.74 ? '#ffc04a' : heat > 0.54 ? '#f47a1c' : '#b03408');
        }
      }
      if (up > 0.5) for (let s = 0; s < (r > 8 ? 5 : 2); s++) { const ph = (t * 0.55 + hash2(s, bx, 1775)) % 1, x = bx + (hash2(s, bx, 1777) - 0.5) * r + Math.sin(t * 1.7 + s) * 3, y = by - H * 0.6 - ph * r * 3.4; faEmber(q, x, y, 4, -26, 1 - ph, Math.min(1, ph * 8) * (1 - ph)); }
    }
    faAsh(q, t, { seed: 1781, n: 70, big: 18, near: 0.5, dark: 0.35, wind: 8, fall: 6, sway: 8, y0: 60, y1: AH, embers: 18 + Math.round(30 * hot), bigE: 8 + Math.round(12 * hot), rise: -15 - 12 * hot, life: 4.5 });
  },
  front(q, t) { faAsh(q, t, { seed: 1783, n: 16, near: 0.4, dark: 0.4, wind: 7, fall: 5, sway: 7, y0: 100, y1: AH, embers: 5, rise: -9, life: 4.5 }); },
  glow(g, t) {
    faBlob(g, HOLLOW_WOUND[0], HOLLOW_WOUND[1], 120, [255, 120, 100], 0.07 + 0.02 * Math.sin(t * 0.7));
    for (const [n, B] of HOLLOW_BASKETS.entries()) { const p = hollowTop(B), near = B[2] > 8; faBlob(g, p.x, p.y - B[2] * 0.5, B[2] * 3.4, [255, 160, 76], (near ? 0.42 : 0.3) * faFlick(t, B[0]) * (0.3 + 0.7 * hollowFire(n))); }
    const hot = hollowHeat(t); if (hot > 0) { faBlob(g, 600, 220, 90, [255, 110, 40], 0.22 * hot); faBlob(g, 470, 200, 70, [255, 110, 40], 0.16 * hot); }
  },
};
