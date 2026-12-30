'use strict';
// (v0.56.0) The two highest fields rebuilt on the light engine (js/fieldlight.js, as js/fields-lit.js does the
// Drowned Court): the Ashfall Steppe and the Torn Sky. The user: "give EVERYTHING that layer of care for the
// backgrounds ... please give everything its own light and redesign them so every set piece has care put into it"
// and "they all feel very flat". Each field declares where its light comes from first, then paints what it falls on.

// ---------------------------------------------------------------- shared shapes for these two fields

// smooth value noise (0..1) on whole-number cells
function flbNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  // (2026-12-30: hash2 (js/core.js) of the four corners, written out: they only differ in what is added at the start)
  const h0 = (Math.imul(xi | 0, 374761393) + Math.imul(yi | 0, 668265263) + Math.imul(s | 0, 1013904223)) | 0;
  let q = h0; q = Math.imul(q ^ (q >>> 13), 1274126177); const a = ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  q = (h0 + 374761393) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); const b = ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  q = (h0 + 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); const c = ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  q = (h0 + 1043026656) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); const d = ((q ^ (q >>> 16)) >>> 0) / 4294967296;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

// A limb, a spoke, a beam, a rib: a lit cylinder from (x0, y0) to (x1, y1) (screen), r0 .. r1 thick. Each pixel's
// normal turns round the cylinder, so it has a lit side and a shaded one. o: R2 (a second ramp at the far end, as
// char at the tips), emberAt(t, u) (true where the wood glows from inside: emissive), depth, ao, seed
function flbLimb(x0, y0, x1, y1, r0, r1, R, o = {}) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, px = -uy, py = ux;
  const steps = Math.ceil(len * 2), s = o.seed || 1, out = o.embers;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, cx = x0 + dx * t, cy = y0 + dy * t, r = r0 + (r1 - r0) * t;
    const span = Math.max(0, r - 0.5);
    for (let k = -span; k <= span + 0.01; k += 0.5) {
      const X = Math.round(cx + px * k), Y = Math.round(cy + py * k), u = span > 0 ? k / (span + 0.5) : 0;
      // the bark's grain: ridges along the limb bend the normal
      const grain = (hash2(Math.round(k * 2 + s), Math.floor(t * len / 3), 1101 + s) - 0.5) * 0.35;
      let n = [px * (u + grain), -py * (u + grain), Math.sqrt(Math.max(0.05, 1 - u * u))]; const l = Math.hypot(...n); n = n.map(q => q / l);
      if (o.emberAt && o.emberAt(t, u, X, Y)) { FL.put(X, Y, PK(Math.abs(u) < 0.3 ? '#ffb850' : '#e8642a')); if (out) out.push([X, Y]); continue; }
      FL.px(X, Y, o.R2 && t > (o.r2From ?? 0.7) ? o.R2 : R, n, { depth: o.depth, ao: (o.ao || 0) * (1 - t) + (Math.abs(u) > 0.8 ? 0.2 : 0), bias: o.bias });
    }
  }
}

// The floor is laid over whatever hung below its back edge (roots, chains): those are no longer solid things,
// so the rim light must not find them under the floor
function flbFloorUnmark() { const c = FL.c; FL.om.fill(0, (FLOOR_TOP + c.M) * c.W); }

// A soft glow laid round a list of pixels (embers in a crack, a window): each lights the pixels near it
function flbGlowAround(pts, rx, ry, rgb, a) {
  const c = FL.c, G = new Map();
  for (const [x, y] of pts) for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    const d = Math.hypot(i / rx, j / ry); if (d >= 1) continue;
    const key = (y + j + 64) * 4096 + (x + i + 64), v = Math.pow(1 - d, 2);
    if (!(G.get(key) >= v)) G.set(key, v);
  }
  for (const [key, v] of G) { const Y = Math.floor(key / 4096), X = key - Y * 4096; fieldShade(c, X - 64, Y - 64, v * a, rgb); }
}

// ================================================================ The Ashfall Steppe
// One idea: high on the mountain, where embers fall from the wound like slow snow, and the land is burnt black.
// Light: two lights, one from above and one from below. The wound hangs huge overhead, a little right and behind:
// it lights every top red and rims every edge. The ground's cooling cracks glow orange from beneath: they light the
// undersides and feet of everything warm. A fire still smoulders inside the burnt watchtower, its windows lit from
// within. Shadows fall toward you, away from the wound.
const STEPPE_CRACKS = [          // [x, y, length, direction, seed, width] of the glowing cracks (screen)
  [-8, 322, 150, -0.08, 1, 2], [40, 240, 70, 0.25, 2, 1], [498, 334, 150, 3.05, 3, 2], [560, 236, 90, 3.3, 4, 1],
  [150, 352, 110, 0.05, 5, 2], [380, 354, 110, -0.04, 6, 2], [250, 214, 60, 0.02, 7, 1], [600, 280, 50, 2.6, 8, 1],
];
FIELDS.steppe = {
  name: 'The Ashfall Steppe', sun: { x: 380, y: 62 }, sunCol: [255, 100, 60], amb: [0.68, 0.5, 0.48], lanterns: [],
  lit: {
    key: { dir: [0, 0.85, 0.2], col: [255, 110, 64], k: 1.5 },
    sky: [36, 12, 24], ground: [100, 42, 22], amb: 0.85, tint: 0.5,
    haze: [96, 30, 30], shadowCol: [18, 6, 12], shadowA: 0.62, shadowFrom: [380, 30],
    points: [
      { x: 500, y: 192, r: 74, col: [255, 140, 56], k: 1.5, z: 6, poolDy: 14 },          // the fire in the tower
      { x: 60, y: 322, fy: 322, r: 120, col: [255, 120, 44], k: 0.75, z: 8, poolDy: 0 },
      { x: 80, y: 244, fy: 244, r: 70, col: [255, 120, 44], k: 0.7, z: 8, poolDy: 0 },
      { x: 560, y: 336, fy: 336, r: 120, col: [255, 120, 44], k: 0.75, z: 8, poolDy: 0 },
      { x: 600, y: 240, fy: 240, r: 80, col: [255, 120, 44], k: 0.7, z: 8, poolDy: 0 },
      { x: 220, y: 354, fy: 354, r: 90, col: [255, 120, 44], k: 0.6, z: 8, poolDy: 0 },
      { x: 440, y: 354, fy: 354, r: 90, col: [255, 120, 44], k: 0.6, z: 8, poolDy: 0 },
      { x: 380, y: 62, fy: 130, r: 560, col: [255, 110, 70], k: 1.5, z: -10, pool: false, stage: false },          // the wound's own glow
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.steppe;
    flMats(); FL.begin(c, F.lit);
    const CHAR = matGet('stChar', '#4e3836', { shadow: '#1a0a16', light: '#ffb890', sat: 0.6 });
    const CHAR2 = matGet('stChar2', '#36262a', { shadow: '#140814', light: '#ff9a70', sat: 0.6 });
    const ROCK = matGet('stRock', '#5a4644', { shadow: '#1e0e1c', light: '#ffc8a0' });
    const PEAK = matGet('stPeak', '#2a1820', { shadow: '#0c040a', light: '#ff8a68', sat: 0.7 });
    const TOWER = matGet('stTower', '#5a4a4a', { shadow: '#1e0e1a', light: '#ffd0b0' });
    const TOWER2 = matGet('stTower2', '#4a3c3e', { shadow: '#1a0c18', light: '#ffc0a0' });
    const ASH = matGet('stAsh', '#363032', { shadow: '#1e1220', light: '#ffd8c0' });
    const ASH2 = matGet('stAsh2', '#5a5250', { shadow: '#2a1a26', light: '#ffe0cc' });
    const CINDER = matGet('stCinder', '#221a1c', { shadow: '#120812', light: '#ff9a70' });
    const BONE = matGet('stBone', '#d0c0a8', { shadow: '#4a2632', light: '#fff4e4', glow: 0.45 });
    const SMOKE = matGet('stSmoke', '#3a2024', { shadow: '#120610', light: '#ffb070', glow: 0.5 });

    // ---- the sky: red-black, deepening to a smouldering red at the horizon; the wound's glow round it
    {
      const ST = ['#d0582a', '#a8401e', '#86301c', '#6a2219', '#521816', '#3e1014', '#2e0c12', '#220a10', '#18070c', '#10050a', '#0a0308'];
      for (let y = -c.M; y < 198; y++) for (let x = -c.M; x < AW + c.M; x++) {
        // the wound's light falls off from it, and the horizon smoulders where the burning land lights the smoke
        const d = Math.pow(Math.hypot((x - 380) / 1.25, y - 62) / 300, 0.8), hz = Math.max(0, (y - 120) / 78);
        const v = Math.min(d, 1.05 - hz * 0.75) * (ST.length - 1) + (bayer(x, y) - 0.5) * 0.9;
        put(x, y, PK(ST[clamp(Math.round(v), 0, ST.length - 1)]));
      }
    }
    fieldWound(c, 380, 62, 2.4, '#a03a30');
    // smoke high up, lit red on top by the wound and orange beneath by the burning land
    FL.with({ key: { dir: [0.1, 0.6, -0.5], col: [255, 90, 60], k: 0.8 }, sky: [40, 14, 20], ground: [200, 80, 30] }, () => {
      const keep = FL.om.slice();
      flClouds([[90, 34, 200, 14, 1], [610, 30, 160, 13, 2], [170, 100, 220, 12, 3], [580, 112, 200, 11, 4]], SMOKE, { depth: 0.35, under: 0.6 });
      FL.om.set(keep);
    });
    // ---- the far peaks: black, jagged, faces shaded by slope, the wound catching their crests
    const crestFar = x => 150 - 34 * Math.pow(1 - Math.abs(Math.sin(x * 0.028 + 1.3)), 2.2) - 14 * (0.5 + 0.5 * Math.sin(x * 0.011 + 4)) - 4 * Math.sin(x * 0.13);
    flMountains(crestFar, 198, PEAK, { depth: 0.25, seed: 3 });
    fieldMist(c, 168, 194, '#5a1a18', 0.3);
    // smoke drifting between the ranges, thick and low, lit from under by the ground's glow
    FL.with({ key: { dir: [0, -0.7, 0.5], col: [255, 120, 50], k: 0.9 }, sky: [50, 16, 22] }, () => {
      const keep = FL.om.slice();
      flClouds([[130, 160, 240, 11, 5], [470, 164, 220, 10, 6], [320, 178, 180, 8, 7]], SMOKE, { depth: 0.25, under: 1 });
      FL.om.set(keep);
    });
    const crestNear = x => 180 - 20 * Math.pow(1 - Math.abs(Math.sin(x * 0.045 + 0.4)), 2) - 6 * Math.sin(x * 0.017 + 2) - 2 * Math.sin(x * 0.21);
    flMountains(crestNear, 199, PEAK, { depth: 0, seed: 7, footAo: true });

    // ---- the watchtower: a round stone tower burnt hollow, its top broken, a fire still smouldering inside.
    // Round, so the wound lights its right shoulder and the cracks its foot; its windows and door glow from within.
    const TX = 500, TR = 26, TTOP = 52, TBASE = 199, emb = [];
    const frontTop = x => TTOP + 22 + Math.round(10 * Math.sin(x * 0.4) + (hash2(x >> 1, 1, 1201) - 0.5) * 10 + Math.max(0, x - TX) * 0.9);
    const backTop = x => TTOP + Math.round((hash2(x >> 1, 2, 1201) - 0.5) * 6 + Math.max(0, TX - x - 8) * 0.7);
    const opening = (x, y) => {
      const ax = x - TX;
      if (Math.abs(ax) < 7 && y > TBASE - 26 && (y > TBASE - 20 || Math.hypot(ax, (y - (TBASE - 20)) * 1.1) < 7)) return 'door';
      if (Math.abs(ax + 8) < 3 && y > 112 && y < 128 && (y > 115 || Math.hypot(ax + 8, y - 115) < 3)) return 'win';
      if (Math.abs(ax - 9) < 3 && y > 146 && y < 160 && (y > 149 || Math.hypot(ax - 9, y - 149) < 3)) return 'win';
      return null;
    };
    for (let y = TTOP - 4; y < TBASE; y++) {
      const flare = y > TBASE - 10 ? (y - (TBASE - 10)) * 0.35 : 0, w = TR + flare;
      for (let x = Math.floor(TX - w); x <= TX + w; x++) {
        const u = (x - TX) / (w + 0.5); if (Math.abs(u) > 1) continue;
        const ft = frontTop(x), bt = backTop(x);
        if (y < bt) continue;
        const op = opening(x, y);
        // the inside: lit from the fire at the bottom, glowing hotter the lower it is (one body of heat, not specks)
        if (y < ft || op) {
          if (y < ft && !op) {          // the inner face of the back wall, over the broken front: concave, lit from below
            const k = clamp((y - bt) / 30, 0, 1);
            let n = [-u * 0.8, -0.3, 0.6]; const l = Math.hypot(...n); n = n.map(q => q / l);
            FL.px(x, y, TOWER2, n, { ao: 0.35 * (1 - k) + (hash2(x, y >> 2, 1203) < 0.2 ? 0.3 : 0) });
            if (bayer(x, y) < k * 0.5) fieldShade(c, x, y, 0.5 * k, [255, 110, 40]);
            continue;
          }
          const heat = op === 'door' ? clamp((y - (TBASE - 26)) / 26, 0, 1) : y < 130 ? 0.2 : 0.45;
          const e = Math.abs(u) * 3;
          const v = heat * 0.9 + 0.1 - (bayer(x, y) - 0.5) * 0.25 - Math.min(0.3, e * 0.05);
          FL.put(x, y, PK(v > 0.85 ? '#ffd890' : v > 0.66 ? '#ffa848' : v > 0.46 ? '#e8642a' : v > 0.28 ? '#a83018' : '#5a1410'));
          emb.push([x, y]);
          continue;
        }
        // masonry wrapped round the cylinder: blocks foreshortened toward the sides
        const ang = Math.asin(clamp(u, -1, 1)) * TR, course = 7, row = Math.floor((y - TTOP) / course), ry = (y - TTOP) % course;
        const off = (row % 2) * 6 + hash2(row, 3, 1205) * 3, bl = 12, col = Math.floor((ang + off + 60) / bl), rx = (ang + off + 60) - col * bl;
        const mortar = ry === course - 1 || rx < 1.1 * Math.sqrt(1 - u * u) + 0.2;
        const bt2 = ry < 2 ? 0.5 : ry > course - 3 ? -0.45 : 0, bx2 = rx < 2.5 ? -0.35 : rx > bl - 2.5 ? 0.35 : 0;
        let n = [u + bx2 * 0.6 + (hash2(col, row, 1207) - 0.5) * 0.25, bt2 + (hash2(row, col, 1209) - 0.5) * 0.2, Math.sqrt(Math.max(0.05, 1 - u * u))]; const l = Math.hypot(...n); n = n.map(q => q / l);
        // soot: black streaks rising from each opening, and the stones charred more toward the top
        let soot = 0; for (const [ox, oy, h] of [[TX, TBASE - 26, 30], [TX - 8, 112, 22], [TX + 9, 146, 26]]) if (y < oy && y > oy - h) soot = Math.max(soot, (1 - (oy - y) / h) * Math.max(0, 1 - Math.abs(x - ox) / (5 + (oy - y) * 0.25)));
        const sootTop = clamp((ft - y + 30) / 40, 0, 1) * 0.35;
        FL.px(x, y, mortar ? CHAR2 : hash2(col, row, 1211) < 0.2 ? TOWER2 : TOWER, mortar ? [n[0] * 0.5, 0, 1] : n,
          { ao: (mortar ? 0.55 : 0) + soot * 0.8 + sootTop + (Math.abs(u) > 0.9 ? 0.2 : 0), bias: mortar ? -1.5 : (hash2(col, row, 1213) - 0.5) * 0.5 });
      }
    }
    // the reveals: the inside edges of the windows and door catch the fire's light
    for (let y = TTOP; y < TBASE; y++) for (let x = TX - TR; x <= TX + TR; x++) {
      if (opening(x, y) || !opening(x + 1, y) && !opening(x - 1, y) && !opening(x, y + 1)) continue;
      if (y >= frontTop(x)) put(x, y, PK(opening(x, y + 1) ? '#7a2a1a' : '#c8582a'));
    }
    // the fire in the doorway: one body of heat, a wide hot core low down, thinning up into wisps
    for (let y = TBASE - 24; y < TBASE; y++) for (let x = TX - 6; x <= TX + 6; x++) {
      const v = (TBASE - y) / 24, half = 5.5 * (1 - Math.pow(v, 1.5)) + Math.sin(y * 0.9 + x * 0.3) * 0.8;
      const ax = x - TX + Math.sin(y * 0.35) * v * 2.2; if (Math.abs(ax) > half) continue;
      const k = 1 - Math.abs(ax) / Math.max(0.5, half) * 0.7 - v * 0.75;
      if (v > 0.55 && bayer(x, y) > (1 - v) * 1.6) continue;          // wispy where it thins
      FL.put(x, y, PK(k > 0.72 ? '#fff4d0' : k > 0.52 ? '#ffd27a' : k > 0.32 ? '#ffa040' : k > 0.12 ? '#e8642a' : '#a83018'));
    }
    flbGlowAround(emb.filter((p, i) => i % 3 === 0), 5, 4, [255, 120, 50], 0.35);
    // charred beams: the floor that fell, poking out of the broken top and through a window
    flbLimb(TX - 30, TTOP + 30, TX + 4, TTOP + 22, 1.6, 1.4, CHAR, { seed: 3, embers: emb, emberAt: (t, u, X, Y) => t > 0.5 && t < 0.62 && Math.abs(u) < 0.6 });
    flbLimb(TX + 6, TTOP + 6, TX + 28, TTOP - 8, 1.5, 1.1, CHAR, { seed: 4 });
    flbLimb(TX - 18, 120, TX - 4, 124, 1.2, 1.2, CHAR, { seed: 5 });
    // ---- charred trees: bare limbs, each a lit cylinder; the wood split, embers glowing in its cracks
    const tree = (x, base, h, seed, lean, r0) => {
      const R = (x0, y0, ang, len, r, depth) => {
        const x1 = x0 + Math.sin(ang) * len, y1 = y0 - Math.cos(ang) * len;
        flbLimb(x0, y0, x1, y1, r, Math.max(0.5, r * 0.62), CHAR, { seed: seed + depth * 7, R2: CHAR2, embers: emb,
          emberAt: depth === 0 ? (t, u, X, Y) => t > 0.08 && t < 0.7 && Math.abs(u + 0.15) < 0.2 && hash2(Math.floor(t * len / 14), seed, 1221) < 0.5 : null });
        if (depth >= 3 || len < 6) return;
        const nb = depth === 0 ? 4 : 2;
        for (let b = 0; b < nb; b++) {
          const f = depth === 0 ? 0.42 + b * 0.15 : 0.55 + b * 0.3, side = (b + seed + depth) % 2 ? 1 : -1;
          if (hash2(b, seed + depth, 1225) < 0.15) continue;          // a limb burnt off
          const bx = x0 + (x1 - x0) * f, by = y0 + (y1 - y0) * f;
          R(bx, by, ang + side * (0.55 + hash2(b, seed, 1227) * 0.5), len * (depth === 0 ? 0.48 - b * 0.06 : 0.55), r * (depth === 0 ? 0.5 : 0.62), depth + 1);
        }
        // the top snapped short
        if (depth === 0) R(x1, y1, ang - 0.3, len * 0.18, r * 0.6, 3);
      };
      R(x, base, lean, h, r0, 0);
      // roots splayed into the ash
      for (const d of [-1, 1]) flbLimb(x, base - 4, x + d * r0 * 2.2, base + 1, r0 * 0.6, 0.8, CHAR, { seed: seed + d });
    };
    tree(50, 206, 112, 1, -0.05, 5); tree(126, 200, 66, 2, 0.12, 3.4); tree(614, 208, 118, 3, 0.04, 5.2); tree(570, 200, 52, 4, -0.16, 3);
    flbGlowAround(emb, 3, 3, [255, 120, 50], 0.3);

    // ---- the floor: black ash and cinder in perspective, paler grey ash where the fight is; drifts and lumps
    flFloor((u, v, x, y, sc) => {
      const mid = 1 - clamp(Math.hypot((x - 320) / 300, (y - FIGHT_Y) / 84), 0, 1), rough = 1 - mid * 0.75;
      // long drifts of ash lying across the ground (stretched sideways), and finer ripples on them
      const H = (a, b) => flbNoise(a / 26, b / 6, 1301) + 0.35 * flbNoise(a / 7, b / 2.5, 1303);
      const h = H(u, v), gx = (H(u + 1, v) - h) * 7 * rough, gz = (H(u, v + 1) - h) * 5 * rough;
      const cinder = flbNoise(u / 3, v / 2, 1307) > 0.78 - (1 - mid) * 0.1 && mid < 0.3;
      const R = cinder ? CINDER : (mid * 1.6 + (bayer(x, y) - 0.5) * 0.5 > 0.55 ? ASH2 : ASH);
      let n = [-gx, 1, 0.3 - gz]; const l = Math.hypot(...n);
      return { R, n: n.map(q => q / l), ao: cinder ? 0.35 : 0, bias: (h - 0.6) * 0.8 + mid * 0.6 - 1.3, depth: Math.max(0, 0.45 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.55, near: 1.6 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#140808'));

    flKnee(FLOOR_TOP, AH + c.M, 112, 0.35);          // (2026-12-23) the open ground held down: this red floor bloomed over everyone on it, and Sophie burnt out pink
    // ---- the glowing cracks: the far wall of each crack lit, a hot core, a dark near lip, and the ash round it
    // warmed in a soft falloff (the heat lighting its own ground)
    const crack = [], hot = [];
    const walk = (x, y, len, dir, s, w) => {
      let px = x, py = y;
      for (let i = 0; i < len; i++) {
        const a = dir + (flbNoise(i / 6, s, 1311) - 0.5) * 1.8;
        px += Math.cos(a) * 1.3; py += Math.sin(a) * 0.45 * (0.6 + (py - FLOOR_TOP) / 160);
        const ww = Math.max(1, Math.round(w * (1 - i / len * 0.6)));
        for (let k = 0; k < ww; k++) crack.push([Math.round(px), Math.round(py) + k, k, ww, i / len]);
        if (hash2(i, s, 1313) < 0.03 && len > 30) walk(px, py, len >> 2, a + (hash2(i, s, 1315) < 0.5 ? 0.9 : -0.9), s * 7 + i, Math.max(1, w - 1));
      }
    };
    for (const [x, y, len, dir, s, w] of STEPPE_CRACKS) walk(x, y, len, dir, s, w);
    flbGlowAround(crack.map(p => [p[0], p[1]]), 14, 5, [255, 96, 36], 0.5);
    flbGlowAround(crack.filter((p, i) => i % 2 === 0).map(p => [p[0], p[1]]), 4, 2, [255, 160, 70], 0.32);
    for (const [x, y, k, ww] of crack) { put(x, y - 1, PK('#8a2416')); hot.push([x, y]); }
    for (const [x, y, k, ww, t] of crack) put(x, y, PK(ww > 1 && k === 0 ? '#ffd27a' : hash2(x, y, 1317) < 0.6 - t * 0.4 ? '#ffa040' : '#e8642a'));
    for (const [x, y, k, ww] of crack) if (k === ww - 1) put(x, y + 1, PK('#140808'));

    // ---- shadows: the tower and the trees throw theirs toward you, away from the wound
    flShadow(TX - TR, TX + TR, 199, 46, 0.9); flShadow(46, 58, 204, 60, 0.7); flShadow(120, 128, 199, 40, 0.6); flShadow(606, 618, 206, 60, 0.7); flShadow(570, 578, 199, 30, 0.6);
    flShadowsApply();
    flPools();

    // ---- on the floor: charred stones, the bones of something huge half sunk in the ash, a burnt cart wheel
    const contact = (x, y, rx, ry, a = 0.6) => fieldPool(c, x, y, rx, ry, [14, 6, 10], a);
    const stone = (x, y, rx, ry, s) => { contact(x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4)); flRock(x, y, rx, ry, ROCK, { seed: s, lumps: 0.7, flatBase: true, ao: 1.2 }); };
    stone(22, 212, 16, 9, 1); stone(608, 222, 14, 8, 2); stone(632, 236, 9, 6, 3); stone(96, 268, 6, 4, 4); stone(540, 302, 7, 4, 5);
    stone(14, 342, 22, 12, 6); stone(626, 352, 20, 12, 7); stone(168, 206, 5, 3, 8); stone(452, 206, 6, 3, 9);
    // the bones: a great ribcage rising out of the ash at the left, the spine along the ground, the ribs arching
    // over toward you, one tusk of the skull curling up at its front end
    {
      const SX = 4, SY = 266;
      contact(46, SY + 3, 54, 6, 0.6);
      for (let i = 0; i < 30; i++) { const x = SX + i * 2.6, y = SY + Math.sin(i * 0.16) * 2; flRock(x, y, 2.6, 2.2, BONE, { seed: 40 + i, lumps: 0.3, ao: 0.4 }); }
      // each rib an arch: up out of the ash, over, and down again toward the front, the far ones smaller
      for (let r = 5; r >= 0; r--) {
        const Rr = 20 - r * 1.6, cx = SX + 14 + r * 11, by = SY + 1, end = r === 2 ? 1.2 : 0.25;
        let px = cx - Rr, py = by;
        for (let s = 1; s <= 14; s++) {
          const a = Math.PI - (Math.PI - end) * s / 14, nx = cx + Math.cos(a) * Rr, ny = by - Math.sin(a) * Rr * 1.25;
          flbLimb(px, py, nx, ny, 2.4 - s / 14 * 1.1, 2.4 - (s + 1) / 14 * 1.1, BONE, { seed: 50 + r * 10 + s, R2: CHAR, r2From: 0.85, ao: 0.6, depth: r * 0.04, bias: 1.2 });
          px = nx; py = ny;
        }
      }
      // the tusk, from the skull buried at the front of the spine
      { let px = 86, py = SY + 2; for (let s = 1; s <= 12; s++) { const t = s / 12, nx = 86 + t * 18 - t * t * 4, ny = SY + 2 - t * 26 + t * t * 6; flbLimb(px, py, nx, ny, 3.4 - t * 2.6, 3.4 - (t + 0.08) * 2.6, BONE, { seed: 90 + s, ao: 0.5, bias: 1.2 }); px = nx; py = ny; } }
      flRock(84, SY + 3, 9, 5, CHAR2, { seed: 99, lumps: 0.6, flatBase: true });
      // ash drifted against the bones' feet
      for (let x = SX - 4; x <= 96; x++) { const h = Math.round(2 + 2 * flbNoise(x / 6, 1, 1331)); for (let j = 0; j < h; j++) FL.px(x, SY + 3 - j, ASH, [0, 0.9, 0.4], { bias: 0.4 - j * 0.3 }); }
    }
    // the cart wheel: leaning, half sunk, charred; its rim a lit ring, the spokes lit cylinders, one spoke still glowing
    {
      const WX = 592, WY = 296, RX = 19, RY = 21, cut = 304;
      contact(WX, cut + 2, 22, 4, 0.6);
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2 + 0.2, ex = WX + Math.cos(a) * (RX - 2), ey = WY + Math.sin(a) * (RY - 2);
        if (ey > cut) continue;
        flbLimb(WX, WY, ex, ey, 1.8, 1.3, MAT.wood, { seed: 70 + k, embers: emb, emberAt: k === 2 ? (t, u) => t > 0.35 && t < 0.8 && Math.abs(u) < 0.5 : null });
      }
      for (let y = WY - RY - 2; y <= cut; y++) for (let x = WX - RX - 2; x <= WX + RX + 2; x++) {
        const a = Math.atan2((y - WY) / RY, (x - WX) / RX), d = Math.hypot((x - WX) / RX, (y - WY) / RY);
        const rr = (d - 0.76) / 0.26; if (rr < 0 || rr > 1) continue;
        if (Math.abs(Math.sin(a * 2 + 1)) < 0.08 && hash2(x, y, 1321) < 0.6) continue;          // burnt through
        const out = (rr - 0.5) * 1.6;
        let n = [Math.cos(a) * out, -Math.sin(a) * out, Math.sqrt(Math.max(0.1, 1 - out * out))]; const l = Math.hypot(...n); n = n.map(q => q / l);
        FL.px(x, y, rr > 0.78 ? MAT.iron : hash2(Math.round(a * 6), 1, 1323) < 0.5 ? CHAR : MAT.wood, n, { ao: y > cut - 3 ? 0.5 : 0, bias: 0.4 });
      }
      flRock(WX, WY, 4, 4, MAT.wood, { seed: 77, lumps: 0.2 }); flRock(WX, WY, 1.5, 1.5, MAT.iron, { seed: 78, lumps: 0 });
      for (let x = WX - 22; x <= WX + 22; x++) { const h = Math.round(3 * Math.max(0, 1 - Math.abs(x - WX) / 22)); for (let j = 0; j < h; j++) FL.px(x, cut + 1 - j, ASH, [0, 0.9, 0.4], { bias: 0.5 }); }
    }
    flbGlowAround(emb.slice(-30), 4, 3, [255, 120, 50], 0.3);

    // the wound rims every edge facing it, from the peaks to the ribs
    flRim([380, 62], [255, 120, 80], 0.55, { y0: -c.M, y1: FLOOR_TOP, w: 1 });
    flRim([380, 62], [255, 130, 90], 0.3, { y0: FLOOR_TOP, y1: AH + c.M, w: 1 });
    // the heat lying low over the ground at the horizon: one soft haze, never specks
    for (let y = 168; y < 214; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = Math.sin(Math.PI * (y - 168) / 46) * 0.16 * (0.6 + 0.4 * Math.sin(x * 0.021 + y * 0.07));
      fieldShade(c, x, y, k, [200, 70, 30]);
    }
    flToStage(F);
    F.lights.push({ x: 320, y: 120, r: 220, col: [255, 90, 60], a: 0.18 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'steppe');
    S.bg = c.done(); S.front = fieldFront(c, 'ash');
  },
};

// ================================================================ The Torn Sky
// One idea: the end of the climb: broken islands of the mountain floating at the edge of the wound.
// Light: the wound fills the sky behind everything, white-gold and blinding, so all that stands against it is
// dark-ish with a hard bright rim, and every shadow falls toward you. The sky's light from above is pale gold-violet,
// the void below bounces violet up under the islands and the platform, and cool light rises from the open sky past
// the broken edges, so the picture is not all one colour.
function flbIsland(cx, top, w, depth, o = {}) {
  const s = o.seed || 1, R = o.R, G = o.grass || MAT.moss, pts = [];
  for (let x = Math.floor(cx - w); x <= cx + w; x++) {
    const u = (x - cx) / w;
    // the top: a thin rough lip (we see it from below); the underside: a jagged point, broken in strata
    const t0 = top + Math.round((flbNoise(x / 5, s, 1401) - 0.5) * 3 + u * u * 3);
    const bot = top + Math.round(depth * Math.pow(Math.max(0, 1 - u * u), 0.7) * (0.75 + 0.35 * flbNoise(x / 4, s, 1403)) + (hash2(x >> 1, s, 1405) < 0.2 ? 3 : 0));
    for (let y = t0; y <= bot; y++) {
      const v = (y - t0) / Math.max(1, bot - t0);
      // facets: each band of strata leans its own way, so the rock reads as broken planes
      const band = Math.floor((y - top + flbNoise(x / 9, s, 1407) * 6) / 5), lean = (hash2(band, Math.floor(x / 7), 1409 + s) - 0.5) * 0.9;
      let n = [u * 0.9 + lean, v < 0.12 ? 0.6 : -0.25 - v * 0.6, 0.55 + (band % 2) * 0.15]; const l = Math.hypot(...n); n = n.map(q => q / l);
      const RR = y - t0 < 2 ? G : R;
      FL.px(x, y, RR, n, { depth: o.depth, ao: (band % 2 ? 0.15 : 0) + (v > 0.85 ? 0.2 : 0), bias: (hash2(band, x >> 2, 1411) - 0.5) * 0.8 });
    }
    // grass on the lip, tufts standing up against the light
    if (hash2(x, s, 1413) < 0.55) { const h = 1 + Math.floor(hash2(x, s, 1415) * 3); for (let j = 1; j <= h; j++) FL.px(x + (j > 1 && hash2(x, j, 1417) < 0.3 ? 1 : 0), t0 - j, G, [0, 0.5, 0.8], { depth: o.depth, bias: 0.5 }); }
    // roots hanging from the underside into nothing
    if (o.roots && hash2(x, s, 1419) < o.roots && Math.abs(u) < 0.8) {
      const L = 4 + Math.floor(hash2(x, s, 1421) * depth * 0.6);
      for (let j = 0; j < L; j++) FL.px(x + Math.round(Math.sin(j * 0.3 + x) * 1.2 * j / L), bot + j, MAT.bark, [0, -0.3, 0.9], { depth: o.depth, bias: -0.5 });
    }
    if (Math.abs(u) < 0.6 && hash2(x, s, 1423) < 0.06) pts.push([x, bot]);
  }
  return pts;
}
// A chain hanging from (x, y0) down to y1, swinging a little: oval links, alternately face-on and edge-on, iron lit
// on top and rimmed by the light behind
function flbChain(x, y0, y1, sway = 0, depth = 0) {
  for (let y = y0, i = 0; y < y1; y += 4, i++) {
    const cx = x + Math.sin((y - y0) / (y1 - y0) * Math.PI) * sway;
    if (i % 2) { for (let j = 0; j < 5; j++) FL.px(cx, y + j, MAT.iron, [0.3, j < 2 ? 0.6 : -0.3, 0.8], { depth }); }
    else for (let a = 0; a < 12; a++) { const an = a / 12 * Math.PI * 2, px = cx + Math.cos(an) * 1.6, py = y + 2 + Math.sin(an) * 2.6; FL.px(px, py, MAT.iron, [Math.cos(an), -Math.sin(an), 0.6], { depth }); }
  }
}
// A torn cloud: a puff stretched along the way it is being pulled, a lit volume
function flbPuff(cx, cy, ra, rb, ang, R, o = {}) {
  const ca = Math.cos(ang), sa = Math.sin(ang), M = Math.max(ra, rb);
  for (let y = Math.floor(cy - M); y <= cy + M; y++) for (let x = Math.floor(cx - M); x <= cx + M; x++) {
    const dx = x - cx, dy = y - cy, a = (dx * ca + dy * sa) / ra, b = (-dx * sa + dy * ca) / rb, d = a * a + b * b; if (d > 1) continue;
    if (d > 0.6 && bayer(x, y) < (d - 0.6) / 0.4) continue;
    const sx = a * ca - b * sa, sy = a * sa + b * ca;
    let n = [sx, -sy, Math.sqrt(Math.max(0.05, 1 - d))]; const l = Math.hypot(...n); n = n.map(q => q / l);
    FL.px(x, y, R, n, { depth: o.depth, tint: 1.1, noMark: o.noMark, bias: o.bias });
  }
}

const TORN_C = [320, 96];          // the heart of the wound
FIELDS.tornsky = {
  name: 'The Torn Sky', sun: { x: 320, y: 96 }, sunCol: [255, 236, 200], amb: [0.66, 0.62, 0.72],
  lit: {
    key: { dir: [0, 0.3, -0.95], col: [255, 230, 180], k: 1.0 },
    sky: [140, 120, 170], ground: [92, 72, 140], amb: 0.85, tint: 0.5,
    haze: [236, 206, 196], shadowCol: [44, 30, 74], shadowA: 0.5, shadowFrom: [320, 96],
    points: [
      { x: 320, y: 96, fy: 150, r: 520, col: [255, 226, 176], k: 1.0, z: -40, pool: false, stage: false },
      { x: 40, y: 330, fy: 330, r: 120, col: [150, 170, 255], k: 0.8, z: 10, poolDy: 0 },
      { x: 604, y: 320, fy: 320, r: 120, col: [150, 170, 255], k: 0.8, z: 10, poolDy: 0 },
      { x: 92, y: 150, r: 70, col: [140, 160, 255], k: 0.7, z: 10, pool: false },
      { x: 560, y: 120, r: 60, col: [160, 150, 255], k: 0.6, z: 10, pool: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.tornsky, [WX, WY] = TORN_C; let st0 = null;
    flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('tsRock', '#5a4a6a', { shadow: '#1e1636', light: '#ffe8c8' });
    const ROCK2 = matGet('tsRock2', '#4a3e5c', { shadow: '#1a1230', light: '#ffe0c0' });
    const GRASS = matGet('tsGrass', '#6a8a5a', { light: '#fff0b0', shadow: '#24203a' });
    const STONE = matGet('tsStone', '#948aa4', { light: '#fff0dc', shadow: '#2e2448' });
    const STONE2 = matGet('tsStone2', '#867c98', { light: '#ffe8d4', shadow: '#2a2244' });
    const STONE3 = matGet('tsStone3', '#9c90a6', { light: '#fff4e4', shadow: '#30264a' });
    const CLOUD = matGet('tsCloud', '#7a5a8e', { light: '#fff4dc', glow: 0.6, shadow: '#2a1e4a' });
    const CLOUDLO = matGet('tsCloudLo', '#5a4a86', { light: '#e8d8ff', glow: 0.5, shadow: '#1e1840', cold: true });

    // ---- the sky: the wound fills it, white at its heart, through gold and rose to violet at the corners
    const ST = ['#ffffff', '#fff6e2', '#ffe6b8', '#fcd096', '#f4b080', '#e48e78', '#c8707c', '#a45a80', '#7e467a', '#5c3670', '#422a62', '#2e2050', '#221840'];
    const skyAt = (x, y) => Math.pow(Math.hypot((x - WX) / 1.45, (y - WY) * 1.05) / 360, 0.78) * (ST.length - 1);
    for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      // god rays: shafts of light out of the wound, brighter wedges in the gradient
      const an = Math.atan2(y - WY, (x - WX) / 1.45), ray = Math.pow(Math.max(0, Math.sin(an * 7 + 0.6) * Math.sin(an * 3 + 2.1)), 3) * 1.3;
      const v = skyAt(x, y) - ray + (bayer(x, y) - 0.5) * 0.9;
      put(x, y, PK(ST[clamp(Math.round(v), 0, ST.length - 1)]));
    }
    // ---- the torn clouds, pulled in toward the wound in long spiral arms: each puff stretched along its pull,
    // lit on the side that faces the light and dark violet on the far side
    {
      const keep = FL.om.slice();
      for (let arm = 0; arm < 3; arm++) {
        const a0 = arm * Math.PI * 2 / 3 + 0.4;
        for (let i = 0; i < 150; i++) {
          const th = a0 + i * 0.022, r = 400 * Math.exp(-i * 0.0135) + (flbNoise(i / 5, arm, 1507) - 0.5) * 30;
          if (r < 80) break;
          if (flbNoise(i / 6, arm, 1503) < 0.32) continue;          // torn gaps
          const x = WX + Math.cos(th) * r * 1.45, y = WY + Math.sin(th) * r * 0.62;
          if (y > 186) continue;
          const tang = Math.atan2(Math.cos(th) * 0.62, -Math.sin(th) * 1.45), rb = 2.5 + r * 0.03 * (0.7 + 0.6 * flbNoise(i / 3, arm, 1509)), ra = rb * (2 + hash2(i, arm, 1505));
          // each puff lit from the wound's side, dark violet on its far side
          const lx = WX - x, ly = -(WY - y), ll = Math.hypot(lx, ly) || 1;
          FL.with({ key: { dir: [lx / ll, -ly / ll, 0.25], col: [255, 230, 190], k: 1.3 }, sky: [80, 56, 120], ground: [60, 40, 100], haze: [255, 238, 214], pts: [] }, () =>
            flbPuff(x, y, ra, rb, tang, CLOUD, { depth: clamp(1 - (r - 80) / 200, 0, 0.8) }));
        }
      }
      FL.om.set(keep);
    }
    fieldWound(c, WX, WY, 3.2, '#ffe6b8');
    // a heart of white over the tear, the brightest thing in the picture
    // (v0.89.1, plan 43, sheet C15: lying across, as the tear now does)
    for (let y = -30; y <= 30; y++) for (let x = -60; x <= 60; x++) { const d = Math.hypot(x / 60, y / 30), yy = WY + y - Math.round(x * 0.07); if (d < 1 && bayer(WX + x, yy) < (1 - d) * 1.3) put(WX + x, yy, PK(d < 0.4 ? '#ffffff' : '#fff6e2')); }

    // ---- the islands: far ones small and pale in the light, near ones big and dark against it
    flbIsland(214, 50, 16, 20, { R: ROCK, grass: GRASS, seed: 3, depth: 0.6, roots: 0.15 });
    flbIsland(436, 156, 14, 14, { R: ROCK, grass: GRASS, seed: 4, depth: 0.55 });
    const leftHang = flbIsland(84, 112, 58, 64, { R: ROCK2, grass: GRASS, seed: 1, depth: 0.05, roots: 0.25 });
    flbIsland(574, 64, 42, 50, { R: ROCK2, grass: GRASS, seed: 2, depth: 0.12, roots: 0.25 });
    // a fallen wall still standing on the left island, two broken columns on the right one
    flMasonry(52, 96, 30, 14, STONE2, { course: 5, len: 9, seed: 5, depth: 0.05, skip: (x, y) => y < 96 + Math.max(0, (x - 52) * 0.6 - 4 + hash2(x >> 1, 0, 1511) * 4) });
    flColumn(560, 30, 64, 4, STONE, { broken: 6, seed: 6, depth: 0.12, cap: false });
    flColumn(590, 44, 64, 3, STONE, { broken: 4, seed: 7, depth: 0.12, cap: false });
    // chains: two hanging from the left island into nothing, two from far above on the right
    flbChain(64, 166, 240, 2); flbChain(106, 170, 250, -3); flbChain(438, -10, 70, 3, 0.2); flbChain(616, 100, 176, -2, 0.1);

    // ---- the ruined stair: a flight rising away from you, up into the light; broken, its last steps floating
    {
      // each step sits on the back of the one below: a riser facing you (in its own shade), then a tread lit from
      // above, both shrinking as the flight climbs away; two steps fallen out, the last few floating loose
      const N = 13; let yb = 199;
      const steps = [];
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1), rh = Math.round(10 - 5 * k), td = Math.max(2, Math.round(5 - 3 * k)), cx = Math.round(566 - 96 * k), hw = Math.round(32 - 18 * k);
        const gap = i >= 10 ? 5 + (i - 10) * 3 : 0;
        steps.push({ i, k, rh, td, cx, hw, bot: yb - gap, missing: i === 8 || i === 9 });
        yb = yb - gap - rh - td;
      }
      for (const st of steps.slice().reverse()) {
        const { i, k, rh, td, cx, hw, bot } = st, top = bot - rh - td;
        if (st.missing) continue;
        for (let yy = top; yy < top + td; yy++) for (let xx = cx - hw; xx <= cx + hw; xx++)
          FL.px(xx, yy, STONE3, [xx - cx === hw ? 0.3 : 0, 0.95, 0.2], { bias: (hash2(xx >> 3, i, 1523) - 0.5) * 0.6 + 0.8 - (yy - top) * 0.3, depth: k * 0.35 });
        for (let yy = top + td; yy < bot; yy++) for (let xx = cx - hw; xx <= cx + hw; xx++) {
          const e = xx - cx === -hw ? -0.6 : xx - cx === hw ? 0.6 : 0, f = (yy - top - td) / rh;
          FL.px(xx, yy, STONE2, [e, yy === top + td ? 0.4 : -0.1, 1], { ao: yy === top + td ? 0.55 : 0.15 + f * 0.25, bias: (hash2(xx >> 2, i * 3 + (yy > top + td + rh / 2 ? 1 : 0), 1525) - 0.5) * 0.6, depth: k * 0.35 });
        }
        // a loose step's broken underside, rough rock hanging under it
        if (i >= 10 || steps[i - 1] && steps[i - 1].missing) for (let xx = cx - hw; xx <= cx + hw; xx++) {
          const d = Math.round((4 + hash2(i, 1, 1521) * 4) * (1 - Math.pow((xx - cx) / (hw + 1), 2)) + hash2(xx, i, 1527) * 2);
          for (let j = 0; j < d; j++) FL.px(xx, bot + j, ROCK2, [(xx - cx) / hw * 0.6, -0.7, 0.5], { depth: k * 0.35, ao: 0.2 + j / d * 0.3 });
        }
      }
      st0 = steps;
    }
    // broken pillars along the platform's far edge
    flColumn(168, 112, 199, 7, STONE, { flutes: 4, bands: [6], bandR: MAT.gold, broken: 10, seed: 11 });
    flColumn(236, 150, 199, 5, STONE, { flutes: 3, broken: 7, seed: 12, depth: 0.1 });
    flColumn(408, 140, 199, 5, STONE, { flutes: 3, broken: 9, seed: 13, depth: 0.1 });

    // ---- the platform: old paving in perspective, worn pale in the middle, grass in the joints at the edges
    flFloor(flFlags({ w: 36, h: 15, R: [STONE, STONE2, STONE3], joint: matGet('tsJoint', '#3a3054'), moss: 1, worn: 0.6, seed: 4 }), { far: 0.6, near: 1.7 });
    flbFloorUnmark();
    // an inlaid ring of gold-veined stone round the middle of the platform, old and half worn away
    for (let y = FLOOR_TOP + 2; y < AH; y++) for (let x = 40; x < 600; x++) {
      const d = Math.hypot((x - 320) / 250, (y - 284) / 62); if (Math.abs(d - 1) > 0.012) continue;
      if (flbNoise(x / 10, y / 4, 1531) < 0.35) continue;
      fieldShade(c, x, y, 0.45, [230, 196, 130]);
    }
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#fff0d0'));
    // the broken front edge, and the corners broken off: open sky below, the platform's thickness showing
    const edge = x => {
      let e = 342 + Math.round(Math.sin(x * 0.05) * 4 + (flbNoise(x / 7, 1, 1541) - 0.5) * 10);
      if (x < 70) e = Math.min(e, 250 + Math.round((x + 16) / 86 * 90 + (hash2(x >> 2, 2, 1543) - 0.5) * 10));
      if (x > 566) e = Math.min(e, 240 + Math.round((AW + 16 - x) / 90 * 100 + (hash2(x >> 2, 3, 1543) - 0.5) * 10));
      return e;
    };
    const sky2 = [];
    for (let x = -c.M; x < AW + c.M; x++) {
      const e = edge(x), th = 10 + Math.round(flbNoise(x / 6, 4, 1545) * 8);
      for (let y = e; y < AH + c.M; y++) {
        if (y < e + th) {          // the slab's broken face: lit violet from below, dark under its lip
          const v = (y - e) / th, band = Math.floor((y - e + flbNoise(x / 5, 5, 1547) * 4) / 4);
          let n = [(hash2(band, x >> 3, 1549) - 0.5) * 0.8, v < 0.2 ? 0.8 : -0.4 - v * 0.4, 0.7]; const l = Math.hypot(...n); n = n.map(q => q / l);
          FL.px(x, y, v < 0.2 ? STONE2 : ROCK2, n, { ao: v < 0.35 && v >= 0.2 ? 0.4 : 0 });
          if (v > 0.85 && hash2(x, y, 1551) < 0.5) continue;
        } else {
          const vv = skyAt(x, y) + (bayer(x, y) - 0.5) * 0.9;          // the sky below, the void
          put(x, y, PK(ST[clamp(Math.round(vv), 0, ST.length - 1)])); sky2.push(x);
        }
      }
    }
    // clouds far below in the void, lit from above by the wound
    FL.with({ key: { dir: [0, 0.8, -0.4], col: [255, 220, 190], k: 0.9 }, sky: [150, 130, 200], ground: [50, 40, 90] }, () => {
      for (const [x, y, w, h, sd] of [[-6, 300, 60, 8, 1], [30, 340, 90, 9, 2], [640, 300, 70, 8, 3], [600, 350, 90, 9, 4], [300, 368, 260, 8, 5]]) {
        for (let i = 0; i < 6; i++) { const px = x + (i - 2.5) * w / 6, py = y + (hash2(i, sd, 1553) - 0.5) * h; for (let yy = Math.floor(py - h); yy <= py + h * 0.5; yy++) for (let xx = Math.floor(px - h * 1.6); xx <= px + h * 1.6; xx++) {
          if (yy < edge(xx) + 12) continue;
          const a = (xx - px) / (h * 1.6), b = (yy - py) / h, d = a * a + b * b; if (d > 1 || (d > 0.7 && bayer(xx, yy) < (d - 0.7) / 0.3)) continue;
          let n = [a, -b, Math.sqrt(Math.max(0.05, 1 - d))]; const l = Math.hypot(...n); FL.px(xx, yy, CLOUDLO, n.map(q => q / l), { tint: 1.1, noMark: true });
        } }
      }
    });
    // grass and small pale flowers in the cracks along the broken edge and the corners
    for (let x = -c.M; x < AW + c.M; x++) {
      const e = edge(x); if (hash2(x, 1, 1561) < 0.5) continue;
      const h = 1 + Math.floor(hash2(x, 2, 1561) * 4);
      for (let j = 1; j <= h; j++) FL.px(x + (j > 2 && hash2(x, j, 1563) < 0.4 ? 1 : 0), e - j + 1, GRASS, [0, 0.6, 0.7], { bias: j === h ? 0.6 : -0.2 });
      if (hash2(x, 3, 1561) < 0.12) { put(x, e - h, PK('#fff4f4')); put(x + 1, e - h, PK('#e8d8f0')); put(x, e - h - 1, PK('#ffffff')); }
    }
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(hash2(i, 1, 1565) * (AW + 20)) - 10, y = FLOOR_TOP + 6 + Math.floor(hash2(i, 2, 1565) * 150);
      if ((x > 90 && x < 550 && y > 230 && y < 336) || y > edge(x) - 3) continue;
      const h = 1 + Math.floor(hash2(i, 3, 1565) * 3);
      for (let j = 0; j < h; j++) FL.px(x + (j === 2 ? 1 : 0), y - j, GRASS, [0, 0.6, 0.7], { bias: j === h - 1 ? 0.6 : 0 });
      if (hash2(i, 4, 1565) < 0.3) { put(x, y - h, PK('#fff4f4')); put(x - 1, y - h + 1, PK('#e0d0f4')); }
    }

    // ---- shadows toward you, from the pillars and the stair
    flShadow(161, 175, 199, 70, 0.8); flShadow(231, 241, 199, 40, 0.6); flShadow(403, 413, 199, 50, 0.6); flShadow(534, 598, 199, 40, 0.7);
    // ---- a broken pillar stub on each side of the platform, standing on it
    const stub = (x, base, h, r, s) => { fieldPool(c, x + 3, base + 2, r * 2.4, 4, [30, 20, 56], 0.6); flShadow(x - r, x + r, base, h * 0.8, 0.8); flColumn(x, base - h, base, r, STONE, { flutes: 4, broken: 8, seed: s, cap: false }); };
    flShadowsApply();
    flPools();
    stub(44, 240, 46, 9, 21); stub(604, 230, 34, 8, 22);
    // a step of the stair fallen on the platform, on the right
    fieldPool(c, 579, 270, 18, 3, [30, 20, 56], 0.55); flBox(566, 262, 24, 7, STONE2, { topR: STONE3, topH: 3 });

    // the light behind rims everything standing against it, hard and bright
    flRim([WX, WY], [255, 246, 222], 0.9, { y0: -c.M, y1: FLOOR_TOP, w: 2 });
    // where the sky shows (for the moving clouds, which pass behind what stands in front of the light)
    F.skyMask = new Uint8Array(AW * FLOOR_TOP); for (let y = 0; y < FLOOR_TOP; y++) for (let x = 0; x < AW; x++) F.skyMask[y * AW + x] = FL.om[(y + c.M) * c.W + x + c.M] ? 0 : 1;
    flRim([WX, WY], [255, 240, 214], 0.45, { y0: FLOOR_TOP, y1: AH + c.M, w: 1 });
    flToStage(F);
    // (no lanterns at the wound: the fight's lantern glow and the bloom on top of this sky burn the middle white)
    F.lanterns = [];
    F.lights.push({ x: WX, y: WY + 6, r: 300, col: [255, 230, 180], a: 0.3 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'tornsky');
    S.bg = c.done(); S.front = fieldFront(c, 'void');
  },
};

if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.steppe = null; FIELD_DETAIL.tornsky = null; }

// ---------------------------------------------------------------- the moving layers
// A sheet of soft haze, painted once: dithered clouds of one colour, thick in places and gone in others, tiling
// both ways so it can drift in any direction (falling embers as one drifting heat haze; dust in the light)
function flbHaze(key, w, h, col, dens, seed, scale = 40) {
  const C = flbHaze.cache || (flbHaze.cache = {});
  if (C[key]) return C[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h), P = new Uint32Array(img.data.buffer), v = PK(col);
  const nx = Math.round(w / scale), ny = Math.round(h / scale);
  const tile = (x, y, s) => { const X = x / w * nx, Y = y / h * ny, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, H = (a, b) => hash2(((a % nx) + nx) % nx, ((b % ny) + ny) % ny, s); const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); const a = H(xi, yi), b = H(xi + 1, yi), cc = H(xi, yi + 1), d = H(xi + 1, yi + 1); return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = Math.max(0, tile(x, y, seed) * 0.7 + tile(x * 2 % w, y * 2 % h, seed + 1) * 0.3 - 0.45) * dens * 3;
    if (bayer(x, y) < k) P[y * w + x] = v;
  }
  g.putImageData(img, 0, 0);
  return (C[key] = c);
}
function flbDrift(q, sheet, dx, dy, alpha, y0 = 0, y1 = AH) {
  const w = sheet.width, h = sheet.height, ox = ((Math.round(dx) % w) + w) % w, oy = ((Math.round(dy) % h) + h) % h;
  q.save(); q.globalAlpha = alpha; q.beginPath(); q.rect(-16, y0, AW + 32, y1 - y0); q.clip();
  for (let x = -ox - w; x < AW + 16; x += w) for (let y = -oy - h + y0; y < y1; y += h) q.drawImage(sheet, x, y);
  q.restore();
}

// A soft sheet of light (noise in its alpha), small, drawn scaled up and smoothed: a haze of heat or dust drifting
function flbSoft(key, w, h, rgb, seed) {
  const C = flbSoft.cache || (flbSoft.cache = {});
  if (C[key]) return C[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  const T = (x, y, n, s) => { const X = x / w * n, Y = y / h * n, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, H = (a, b) => hash2(a % n, b % n, s), sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = H(xi, yi), b = H(xi + 1, yi), cc = H(xi, yi + 1), d = H(xi + 1, yi + 1); return a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = clamp((T(x, y, 4, seed) * 0.65 + T(x, y, 8, seed + 1) * 0.35 - 0.42) * 2.6, 0, 1), i = (y * w + x) * 4;
    img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = Math.round(k * 255);
  }
  g.putImageData(img, 0, 0);
  return (C[key] = c);
}
function flbSoftDrift(g, sheet, scale, dx, dy, alpha) {
  const w = sheet.width * scale, h = sheet.height * scale, ox = ((dx % w) + w) % w, oy = ((dy % h) + h) % h;
  g.save(); g.globalAlpha = alpha; g.imageSmoothingEnabled = true;
  for (let x = -ox - w; x < AW + w; x += w) for (let y = -oy - h; y < AH + h; y += h) g.drawImage(sheet, x, y, w, h);
  g.restore();
}

const FLB_ANIM = {};
FLB_ANIM.steppe = {
  // the air over the burnt ground shimmering, re-drawn in thin slices each shifted a little side to side
  under(g, t) {
    if (!Stage.bg) return;
    for (let y = 160; y < 214; y += 2) {
      const dx = Math.sin(t * 3.1 + y * 0.45) * 0.7 * Math.sin(Math.PI * (y - 160) / 54);
      g.drawImage(Stage.bg, 0, y + Stage.M, Stage.bg.width, 2, -Stage.M + dx, y, Stage.bg.width, 2);
    }
  },
  // smoke drifting between the ranges, dark above and lit orange beneath; the tower's smoke rising and leaning away
  back(q, t) {
    faSlide(q, faBand('stSmokeA', 900, 14, '#2a1216', 0.5, 7), 150, 4, t, 0.8);
    faSlide(q, faBand('stSmokeB', 900, 6, '#7a2a18', 0.45, 7), 160, 4, t, 0.6);
    faSlide(q, faBand('stSmokeC', 760, 12, '#2a1216', 0.42, 8), 170, -6, t, 0.7);
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.07 + i / 5) % 1), x = 498 - u * 56 - Math.sin(t * 0.6 + i) * 3, y = 58 - u * 50, r = 3 + u * 7;
      for (let yy = -r; yy <= r * 0.6; yy++) for (let xx = -r * 1.4; xx <= r * 1.4; xx++) {
        const d = Math.hypot(xx / (r * 1.4), yy / r); if (d > 1 || bayer(Math.round(x + xx), Math.round(y + yy)) > (1 - d) * (1 - u) * 1.4) continue;
        faPx(q, x + xx, y + yy, yy > r * 0.2 ? '#6a2416' : '#2a1418');
      }
    }
    // (v0.89.1, plan 43, sheet C13) streams of ash smoke drifting low across the burnt land
    faWisp(q, t, 100, 178, 110, 4, 6, ['#8a6a62', '#4a3236', '#24181c']); faWisp(q, t, 470, 168, 80, 5, 4, ['#8a6a62', '#4a3236', '#24181c']);
    // (the thick of the ash is behind the fighters, so it never hides them; only a little comes down in front)
    faAsh(q, t, { seed: 1665, n: 130, big: 42, near: 0.6, dark: 0.35, wind: 9, fall: 13, sway: 8, y0: -10, y1: AH, embers: 18, bigE: 9, rise: 14, life: 5 });
  },
  // (v0.89.1, plan 43, sheet C13) grey ash coming down like slow snow, tumbling, and a few embers falling with it
  // from the wound, cooling to ash on the way (the soft heat haze below stays)
  front(q, t) {
    faAsh(q, t, { seed: 1661, n: 32, near: 0.35, dark: 0.45, wind: 7, fall: 9, sway: 6, y0: -10, y1: AH, embers: 5, rise: 12, life: 5 });
  },
  // the embers falling from the wound like slow snow: one soft drifting haze of heat, never specks
  glow(g, t) {
    const pulse = (s, f = 0.8) => 0.6 + 0.4 * Math.sin(t * f + s * 1.9);
    for (const [i, p] of [[60, 322], [80, 244], [560, 336], [600, 240], [220, 354], [440, 354]].entries()) faBlob(g, p[0], p[1], 40, [255, 110, 40], 0.14 * pulse(i));
    faBlob(g, 500, 188, 16, [255, 170, 80], 0.32 * faFlick(t, 3)); faBlob(g, 500, 182, 40, [255, 110, 50], 0.14 * pulse(9, 1.3));
    faBlob(g, 492, 120, 10, [255, 120, 50], 0.12 * pulse(4, 1.1)); faBlob(g, 509, 153, 10, [255, 120, 50], 0.14 * pulse(5, 1.1));
    faBlob(g, 380, 62, 110, [255, 90, 60], 0.07 + 0.02 * Math.sin(t * 0.9));          // (v0.89.1, plan 43: less, so the tear's rim reads; WoundLive breathes the rest)
    faBlob(g, 380, 62, 40, [255, 190, 140], 0.07 + 0.03 * Math.sin(t * 1.7));
    // big soft warmth drifting down from the wound: the ember fall's heat
    flbSoftDrift(g, flbSoft('stEmbers', 40, 30, [255, 120, 50], 31), 16, t * 5, -t * 8, 0.13);
    flbSoftDrift(g, flbSoft('stEmbers2', 32, 24, [255, 170, 90], 33), 22, -t * 3, -t * 12, 0.08);
  },
};

FLB_ANIM.tornsky = {
  // the torn clouds drifting in toward the wound along their arms, dust motes rising in the light, the void's
  // clouds drifting below the platform
  back(q, t) {
    const [WX, WY] = TORN_C;
    const M = FIELDS.tornsky.skyMask, sky = (x, y) => { x = Math.round(x); y = Math.round(y); return !M || (x >= 0 && x < AW && y >= 0 && y < FLOOR_TOP && M[y * AW + x]); };
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 8; i++) {
      // a wisp of torn cloud running in along its arm, thinning as it nears the light
      const ph = (t * 0.02 + i / 8 + arm * 0.13) % 1, r = 340 * (1 - ph) + 80 * ph, th = arm * Math.PI * 2 / 3 + 1.1 + i * 0.4 + ph * 1.4;
      const x = WX + Math.cos(th) * r * 1.45, y = WY + Math.sin(th) * r * 0.62; if (y > 190 || y < -10) continue;
      const tang = Math.atan2(Math.cos(th) * 0.62, -Math.sin(th) * 1.45), ra = 4 + r * 0.04, rb = 1.5 + r * 0.008, fade = Math.sin(Math.PI * ph);
      const lit = r < 170, ca = Math.cos(tang), sa = Math.sin(tang);
      for (let yy = -ra; yy <= ra; yy++) for (let xx = -ra; xx <= ra; xx++) {
        const a = (xx * ca + yy * sa) / ra, b = (-xx * sa + yy * ca) / rb, d = a * a + b * b; if (d > 1) continue;
        const X = Math.round(x + xx), Y = Math.round(y + yy); if (!sky(X, Y) || bayer(X, Y) > (1 - d) * fade * 1.2) continue;
        faPx(q, X, Y, b < -0.2 ? (lit ? '#fff0d8' : '#e8c0b8') : (lit ? '#e8b8a8' : '#8a6a94'));
      }
    }
    // motes of dust and grass seed drifting up past the platform's edge toward the light
    for (let i = 0; i < 18; i++) {
      const u = (t * 0.03 + hash2(i, 1, 1601)) % 1, x0 = 30 + hash2(i, 2, 1601) * 580, y = 350 - u * 260, x = lerp(x0, WX, u * u * 0.5) + Math.sin(t * 0.8 + i) * 3;
      if (x > 90 && x < 550 && y > 236 && y < 334) continue;
      faPx(q, x, y, u > 0.6 ? '#fff6e0' : '#e8d0c0');
    }
  },
  glow(g, t) {
    const [WX, WY] = TORN_C;
    faBlob(g, WX, WY, 150, [255, 230, 180], 0.08 + 0.03 * Math.sin(t * 1.1));
    faBlob(g, WX, WY, 50, [255, 250, 230], 0.14 + 0.05 * Math.sin(t * 2.3));
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = t * 0.04 + i * Math.PI * 2 / 7 + 0.3, al = 0.03 + 0.018 * Math.sin(t * 0.7 + i * 1.3);
      g.fillStyle = 'rgba(255,236,200,' + al.toFixed(3) + ')'; g.globalAlpha = 1;
      g.beginPath(); g.moveTo(WX, WY); g.lineTo(WX + Math.cos(a - 0.06) * 700, WY + Math.sin(a - 0.06) * 420); g.lineTo(WX + Math.cos(a + 0.06) * 700, WY + Math.sin(a + 0.06) * 420); g.closePath(); g.fill();
    }
    g.restore();
    flbSoftDrift(g, flbSoft('tsDust', 40, 30, [255, 236, 210], 41), 18, t * 4, t * 2, 0.06);
    for (const [x, y, s] of [[40, 320, 0], [604, 310, 1]]) faBlob(g, x, y, 60, [150, 170, 255], 0.1 + 0.04 * Math.sin(t * 0.9 + s * 2));
  },
};
// (this file must load after js/fields-anim.js, which declares FIELD_ANIM)
if (typeof FIELD_ANIM !== 'undefined') Object.assign(FIELD_ANIM, FLB_ANIM);
