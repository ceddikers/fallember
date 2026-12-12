'use strict';
// (plan 27 section 2, step 9; 2026-12-10) THE EMBER HILLS: area 2's act 3. Built on the light engine (js/fieldlight.js),
// as the Storm Ridge (js/fields-ridge.js) and the duelling ground (js/fields-ring.js) are.
// One idea: the land under the wound, close now. The wound fills a third of the sky. The hills glow at their tops like
// banked coals. The ash people have set braziers on poles along the road, every one lit. Old eggshells as big as huts
// lie half sunk in the ash. In the low ground, a river of embers runs slowly.
// Light: red from above (the wound), orange from the braziers and the river, the ash warm; heat shimmer low down.
const HILLS_WOUND = [420, 58];
// the braziers on poles (x, base, height): two far, two near the stage's edges
const HILLS_BRAZIERS = [[176, 206, 30], [512, 204, 28], [44, 262, 58], [604, 268, 62]];
// the ember river: a band across the low ground, behind the stage (y at x)
const hillsRiver = x => 214 + 5 * Math.sin(x * 0.012 + 0.6) + 2 * Math.sin(x * 0.041);
FIELDS.hills = {
  name: 'The Ember Hills', sun: { x: HILLS_WOUND[0], y: HILLS_WOUND[1] }, sunCol: [255, 150, 120], amb: [0.78, 0.56, 0.5], lanterns: [],
  lit: {
    key: { dir: [0.25, 0.8, -0.45], col: [255, 150, 120], k: 0.95 },
    sky: [150, 70, 70], ground: [80, 52, 44], amb: 1.05, tint: 0.32,
    haze: [120, 60, 52], shadowCol: [24, 8, 10], shadowA: 0.45, shadowFrom: HILLS_WOUND,
    points: [
      { x: HILLS_WOUND[0], y: HILLS_WOUND[1], r: 260, col: [255, 120, 110], k: 0.5, z: -60, pool: false, stage: false },
      ...HILLS_BRAZIERS.map(([x, b, h]) => ({ x, y: b - h - 3, r: h > 40 ? 120 : 70, col: [255, 160, 70], k: h > 40 ? 0.7 : 0.45, z: 10, flame: h > 40, poolDy: h + 6 })),
      { x: 330, y: 214, r: 300, col: [255, 120, 50], k: 0.3, z: 0, pool: false, stage: true },          // the river's glow
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.hills;
    flMats(); FL.begin(c, F.lit);
    const HILL = matGet('ehHill', '#2a1614', { shadow: '#0c0406', light: '#ff9a70', sat: 0.7 });
    const HILL2 = matGet('ehHill2', '#3a1c16', { shadow: '#120606', light: '#ffae80', sat: 0.7 });
    const ASH = matGet('ehAsh', '#3a3230', { shadow: '#0e0808', light: '#ffc8a0', sat: 0.5 });
    const ASH2 = matGet('ehAsh2', '#4e4440', { shadow: '#140c0a', light: '#ffd8b0', sat: 0.5 });
    const SHELL = matGet('ehShell', '#cabba6', { shadow: '#3a2420', light: '#fff4e0' });
    const SHELL2 = matGet('ehShell2', '#a2927e', { shadow: '#2a1816', light: '#ffe8cc' });
    const IRON = matGet('ehIron', '#2a2224', { shadow: '#0a0606', light: '#ffc890' });

    // ---- the sky: low and red, the wound huge in it, thin smoke banks lit from below
    flSky(c, [[0, '#1a060a'], [0.3, '#2e0a10'], [0.55, '#4a1216'], [0.75, '#6a1e1c'], [0.9, '#8a3424'], [1, '#a84a2a']], -c.M, 200);
    for (let y = -c.M; y < 200; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const d = Math.hypot((x - HILLS_WOUND[0]) / 1.3, y - HILLS_WOUND[1]) / 200; if (d >= 1) continue;
      fieldShade(c, x, y, Math.pow(1 - d, 2) * 0.55, [255, 120, 100]);
    }
    fieldWound(c, HILLS_WOUND[0], HILLS_WOUND[1], 2.1, '#a83848');
    FL.with({ key: { dir: [0.2, -0.8, -0.3], col: [255, 150, 100], k: 0.9 }, sky: [80, 30, 40] }, () => {
      const keep = FL.om.slice();
      flClouds([[110, 66, 240, 16, 1], [580, 100, 190, 13, 2], [240, 126, 260, 12, 3]], matGet('ehCloud', '#3a1418', { shadow: '#14060a', light: '#ff8a60', glow: 0.5 }), { depth: 0.3, under: 1 });
      FL.om.set(keep);
    });

    // ---- the hills: rounded, in three ranks; each top glows like a banked coal (cracks of orange under grey ash)
    const glowTops = [];
    const rank = (crest, yEnd, R, o) => {
      flMountains(crest, yEnd, R, o);
      for (let x = -c.M; x < AW + c.M; x++) {
        const y0 = Math.round(crest(x)), top = 1 - clamp((crest(x) - o.peak) / 14, 0, 1);
        if (top <= 0) continue;
        for (let dy = 0; dy < 6 * top; dy++) if (hash2(x, dy, o.seed + 70) < top * 0.5 * (1 - dy / (6 * top))) {
          const v = hash2(x >> 1, dy, o.seed + 71); put(x, y0 + dy, PK(v < 0.3 ? '#ffd070' : v < 0.7 ? '#f47a1c' : '#b83208')); glowTops.push([x, y0 + dy]);
        }
      }
    };
    const c1 = x => 152 - 26 * Math.pow(Math.max(0, Math.sin(x * 0.014 + 0.4)), 1.5) - 6 * Math.sin(x * 0.037);
    rank(c1, 199, HILL, { depth: 0.35, seed: 31, peak: 132 });
    fieldMist(c, 160, 196, '#4a1a1a', 0.35);
    const c2 = x => 176 - 20 * Math.pow(Math.max(0, Math.sin(x * 0.019 + 2.1)), 1.4) - 4 * Math.sin(x * 0.05);
    rank(c2, 199, HILL2, { depth: 0.18, seed: 33, peak: 160 });
    const c3 = x => 190 - 9 * Math.pow(Math.max(0, Math.sin(x * 0.026 + 4.4)), 1.3) - 2 * Math.sin(x * 0.09);
    rank(c3, 199, HILL, { depth: 0.05, seed: 35, footAo: true, peak: 182 });
    flbGlowAround(glowTops.filter((_, i) => i % 3 === 0), 3, 2, [255, 130, 60], 0.18);

    // ---- the floor: warm ash, rippled by wind; the river of embers in the low ground behind the stage
    flFloor((u, v, x, y, sc) => {
      const H = (a, b) => flbNoise(a / 30, b / 6, 1601) + 0.35 * flbNoise(a / 8, b / 2.5, 1603);
      const h = H(u, v), rip = Math.sin(u * 0.35 + v * 0.8 + h * 4) * 0.18, gx = (H(u + 1, v) - h) * 4, gz = (H(u, v + 1) - h) * 3 + rip;
      let n = [-gx, 1, 0.3 - gz]; const l = Math.hypot(...n);
      const R = h + (bayer(x, y) - 0.5) * 0.3 > 0.72 ? ASH2 : ASH;
      return { R, n: n.map(q => q / l), bias: (h - 0.6) * 0.5 - 0.8, depth: Math.max(0, 0.45 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.55, near: 1.6 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#140808'));
    const river = [];
    for (let x = -c.M; x < AW + c.M; x++) {
      const yc = hillsRiver(x), w = 3.5 + 1.5 * Math.sin(x * 0.03 + 1);
      for (let y = Math.floor(yc - w - 2); y <= yc + w + 2; y++) {
        const d = Math.abs(y - yc) / w;
        if (d > 1.4) continue;
        if (d > 1) { if (bayer(x, y) < (1.4 - d) * 1.5) put(x, y, PK('#3a140c')); continue; }
        const v = flbNoise(x / 7, y / 2, 1605) + (1 - d) * 0.5;
        put(x, y, PK(v > 1.05 ? '#ffe0a0' : v > 0.85 ? '#ffb040' : v > 0.6 ? '#f47a1c' : v > 0.4 ? '#b83208' : '#5a1806'));
        if (v > 0.85) river.push([x, y]);
      }
    }
    flbGlowAround(river.filter((_, i) => i % 2 === 0), 4, 2, [255, 140, 60], 0.25);

    // ---- the eggshells: huge broken halves, sunk in the ash, the broken rim jagged, a dark inside
    const shell = (cx, base, r, s, depth, open = 1) => {
      const Ht = r * 2, cut = Ht * (0.74 + 0.1 * (1 - open)), tilt = 0.3 * open;          // tall, cut off low, the cut tilted
      const halfW = w => r * Math.sqrt(Math.max(0, 1 - Math.pow(w * 2 - 1, 2))) * (w > 0.5 ? 1 - (w - 0.5) * 0.25 : 1);
      // the body below the cut
      for (let y = Math.floor(base - Ht); y < base; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const w = (base - y) / Ht, hw = halfW(w), u = (x - cx) / Math.max(0.5, hw); if (Math.abs(u) > 1) continue;
        const cutY = cut + (x - cx) * tilt + Math.abs(Math.sin(x * 0.8 + s)) * 3 + (hash2(x >> 1, s, 1612) - 0.5) * 3;
        if (base - y > cutY) continue;
        let n = [u * 0.85, (w - 0.5) * 0.8, Math.sqrt(Math.max(0.05, 1 - u * u * 0.7))]; const l = Math.hypot(...n); n = n.map(q => q / l);
        FL.px(x, y, hash2(x >> 2, y >> 2, 1613 + s) < 0.2 ? SHELL2 : SHELL, n, { depth, ao: (base - y < 3 ? 0.5 : 0) });
      }
      // the opening seen from a little above: a dark hollow, the far inside wall lit, a thin pale lip all round
      const cw = halfW(cut / Ht) * 0.92, cy = base - cut, ry = Math.max(2, cw * 0.24);
      for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - cw - 1); x <= cx + cw + 1; x++) {
        const e = Math.hypot((x - cx) / cw, (y - cy + (x - cx) * tilt) / ry); if (e > 1.08) continue;
        const col = e > 0.86 ? (y < cy ? '#fff0dc' : '#d8c8b0') : y < cy - ry * 0.2 ? (bayer(x, y) < 0.5 ? '#4a2a22' : '#3a201a') : '#160a08';
        put(x, y, PK(col));
      }
      // a broken piece standing up off the back of the rim
      for (let j = 0; j < r * 0.5 * open; j++) for (let i = 0; i < 3 + (j < 2 ? 2 : 0); i++) put(Math.round(cx - cw * 0.5 + i + j * 0.3), Math.round(cy - ry - j), PK(i === 0 ? '#fff0dc' : '#b8a890'));
      for (let k = 0; k < 3; k++) { let x = cx + (hash2(k, s, 1615) - 0.5) * r, y = cy + ry + 2;
        for (let j = 0; j < r * 0.5; j++) { x += (hash2(j, k + s, 1619) - 0.5) * 2; y += 0.7; if (y < base - 1) put(Math.round(x), Math.round(y), PK('#5a4034')); } }
      flShadow(cx - r, cx + r, base, r * 0.8, 0.7);
    };
    shell(262, 216, 16, 1, 0.14); shell(446, 214, 13, 2, 0.16, 0.7);
    shell(96, 262, 30, 3, 0.04); shell(560, 258, 26, 4, 0.05, 0.8);

    // ---- the braziers: an iron pole, an iron basket at the top, a fire in it (the flame itself moves: FIELD_ANIM)
    for (const [bx, base, h] of HILLS_BRAZIERS) {
      const near = h > 40;
      for (let y = base - h; y < base; y++) { FL.px(bx, y, IRON, [-0.6, 0, 0.8]); FL.px(bx + 1, y, IRON, [0.6, 0, 0.8]); }
      const bw = near ? 6 : 4, by = base - h;
      for (let j = 0; j < (near ? 5 : 3); j++) for (let i = -bw + j; i <= bw - j; i++) FL.px(bx + i, by - j + (near ? 4 : 2), IRON, [i / bw, -0.3, 0.7], { ao: (i + j) % 2 ? 0.3 : 0 });
      for (let i = -bw; i <= bw; i++) put(bx + i, by - (near ? 1 : 0), PK(hash2(i, bx, 1621) < 0.5 ? '#ffb040' : '#f47a1c'));
      flShadow(bx - 1, bx + 2, base, h * 0.5, 0.6);
    }

    flShadowsApply();
    flPools();
    // a few charred stones; a Herder's broken pole leaning on the near left shell
    const stone = (x, y, rx, ry, s) => { fieldPool(c, x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4), [20, 6, 6], 0.5); flRock(x, y, rx, ry, HILL2, { seed: s, lumps: 0.7, flatBase: true, ao: 1.2 }); };
    stone(330, 226, 5, 3, 51); stone(150, 320, 8, 4, 52); stone(520, 336, 9, 5, 53);
    flbLimb(118, 252, 132, 214, 1.1, 0.9, MAT.wood, { seed: 57 });

    // the wound rims every edge facing it; warmth lying low over the ground
    flRim(HILLS_WOUND, [255, 150, 130], 0.5, { y0: 120, y1: AH + c.M, w: 1 });
    for (let y = 196; y < 236; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, Math.sin(Math.PI * (y - 196) / 40) * 0.12, [255, 130, 70]);
    flToStage(F);
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'hills');
    if (typeof FRONT_DARK !== 'undefined' && !FRONT_DARK.hills) FRONT_DARK.hills = ['#140606', '#1e0a08', '#4a2014'];
    S.bg = c.done(); S.front = fieldFront(c, 'hills');
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.hills = null;

// ---------------------------------------------------------------- the hills moving
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.hills = {
  back(q, t) {
    // the river moving: bright embers drifting along it, left to right, slowly
    for (let i = 0; i < 70; i++) {
      const sp = 6 + hash2(i, 1, 1631) * 6, x = ((hash2(i, 2, 1631) * (AW + 40) + t * sp) % (AW + 40)) - 20;
      const y = hillsRiver(x) + (hash2(i, 3, 1631) - 0.5) * 6, f = 0.5 + 0.5 * Math.sin(t * 3 + i);
      faPx(q, x, y, f > 0.7 ? '#ffe8b0' : '#ffb040');
    }
    // the brazier fires: a heat-field flame each, leaning a little, sparks going up
    for (const [bx, base, h] of HILLS_BRAZIERS) {
      const near = h > 40, by = base - h - 1, H = near ? 12 : 7, W = near ? 5 : 3;
      for (let j = 0; j < H; j++) {
        const k = j / H, w = W * (1 - k) * (0.8 + 0.2 * Math.sin(t * 9 + j + bx)), sway = Math.sin(t * 4 + bx - j * 0.4) * k * 2;
        for (let i = -Math.ceil(w); i <= w; i++) {
          if (Math.abs(i) > w) continue;
          const a = Math.abs(i) / Math.max(0.5, w), heat = (1 - k) * (1 - a * 0.7);
          if (k > 0.6 && hash2(i + Math.floor(t * 10), j, bx) < (k - 0.6) * 2) continue;          // wispy at the top
          faPx(q, bx + i + sway, by - j, heat > 0.75 ? '#fff2c0' : heat > 0.5 ? '#ffc850' : heat > 0.3 ? '#f47a1c' : '#b83208');
        }
      }
      // (v0.89.1, plan 43, sheet C13) embers going up off it, streaks that cool as they climb and end as ash
      for (let s = 0; s < (near ? 4 : 2); s++) {
        const ph = (t * 0.7 + hash2(s, bx, 1633)) % 1, x = bx + Math.sin(t * 2 + s) * 3 + ph * 4, y = by - H - ph * 30;
        if (ph < 0.8) faEmber(q, x, y, 4 + Math.cos(t * 2 + s) * 6, -30, 1 - ph, ph < 0.1 ? ph / 0.1 : 1); else faFlake(q, x, y, t, s + bx, false, FA_ASH.warm, (1 - ph) / 0.2);
      }
    }
    // (v0.89.1, plan 43, sheet C13) streams of ash smoke drifting along low over the far hills
    faWisp(q, t, 40, 160, 90, 1, 7); faWisp(q, t, 380, 176, 120, 2, 5); faWisp(q, t, 620, 150, 70, 3, 9);
    // (the thick of the ash is behind the fighters, so it never hides them; only a little drifts in front)
    faAsh(q, t, { seed: 1651, n: 110, big: 34, near: 0.6, dark: 0.25, wind: 17, fall: 6, sway: 8, y0: 90, y1: AH, embers: 26, bigE: 12, rise: -13, life: 4.5 });
  },
  // ash flakes and sparks drifting across, warm; heat shimmer low over the ground
  // (v0.89.1, plan 43, sheet C13) flakes that tumble as they drift, embers among them cooling to ash
  front(q, t) {
    faAsh(q, t, { seed: 1641, n: 26, near: 0.4, dark: 0.4, wind: 13, fall: 4, sway: 7, y0: 100, y1: AH, embers: 6, rise: -9, life: 4.5 });
  },
  glow(g, t) {
    faBlob(g, HILLS_WOUND[0], HILLS_WOUND[1], 120, [255, 120, 100], 0.07 + 0.02 * Math.sin(t * 0.7));          // (v0.89.1, plan 43: less, so the tear's rim reads; WoundLive breathes the rest)
    for (const [bx, base, h] of HILLS_BRAZIERS) faBlob(g, bx, base - h - 6, h > 40 ? 40 : 24, [255, 170, 80], (h > 40 ? 0.4 : 0.28) * faFlick(t, bx));
    faBlob(g, 330, 214, 260, [255, 130, 60], 0.07 + 0.02 * Math.sin(t * 0.9));
  },
};
