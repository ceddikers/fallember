'use strict';
// (v0.56.0) The Lantern Abbey and Hollowdeep Mine rebuilt on the light engine (js/fieldlight.js), after the user:
// "give EVERYTHING that layer of care for the backgrounds, the buildings look careless" and "they all feel very flat".
// Light first: where it comes from, then what it falls on. Every set piece is a lit shape (each pixel has a normal),
// every light in the scene is declared once in F.lit and used both to paint the field and to light the fight.
// Loaded after js/fields2.js, js/fields-lit.js and js/fields-anim.js: the assignments here replace the old flat
// paintings, their finishing details and their moving layers.

if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.abbey = null; FIELD_DETAIL.mine = null; }
// The moving layers (FLA_ANIM, at the end) go into FIELD_ANIM whichever loads first: now if js/fields-anim.js is
// already in, and again when a field is painted (always after every script is in)
function flaInstall() { if (typeof FIELD_ANIM !== 'undefined' && typeof FLA_ANIM !== 'undefined') Object.assign(FIELD_ANIM, FLA_ANIM); }

// ---------------------------------------------------------------- helpers these two fields share
const flaN = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const flaMix = (a, b, k) => packRGB(...mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)).map(Math.round));
// smooth value noise (0..1)
function flaNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
// a pointed (gothic) arch: signed distance from its outline (negative inside). wx centre, yS where the curve springs,
// hw half width, R the radius of each arc (2*hw is an equilateral arch, more is a sharper lancet)
function flaArchD(x, y, wx, yS, hw, R, yB = 1e9) {
  const side = Math.abs(x - wx) - hw;
  let d = y >= yS ? side : Math.max(Math.hypot(x - (wx - hw + R), y - yS), Math.hypot(x - (wx + hw - R), y - yS)) - R;
  return Math.max(d, y - yB);
}
// the outward direction of that outline (screen y down), by finite difference
function flaArchG(x, y, wx, yS, hw, R) {
  const gx = flaArchD(x + 0.5, y, wx, yS, hw, R) - flaArchD(x - 0.5, y, wx, yS, hw, R), gy = flaArchD(x, y + 0.5, wx, yS, hw, R) - flaArchD(x, y - 0.5, wx, yS, hw, R);
  const l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l];
}

// A wall of separate lit stones (flMasonry, with the key light's shadow: o.shadowAt(x, y) 0..1, and the broken top
// edge's stones turning their top faces up to the sky: o.top(x))
function flaMasonry(x0, y0, w, h, R, o = {}) {
  const H = o.course || 8, W = o.len || 14, s = o.seed || 1;
  for (let y = y0; y < y0 + h; y++) {
    const row = Math.floor((y - y0) / H), ry = (y - y0) % H, off = (row % 2) * (W >> 1) + Math.floor(hash2(row, s, 731) * 4);
    for (let x = x0; x < x0 + w; x++) {
      if (o.skip && o.skip(x, y)) continue;
      const sh = o.shadowAt ? o.shadowAt(x, y) : 0, ao = o.aoAt ? o.aoAt(x, y) : 0;
      const col = Math.floor((x - x0 + off) / W), rx = (x - x0 + off) % W, sw = W - (hash2(col, row, 733 + s) < 0.25 ? 3 : 0);
      const atTop = o.top && y - o.top(x) < 2;
      if (!atTop && (ry === H - 1 || rx === 0 || rx >= sw)) { FL.px(x, y, o.mortarR || R, [0, 0, 1], { depth: o.depth, bias: -2.2, ao: 0.6 + ao, shadow: sh }); continue; }
      const bt = atTop ? 1.4 : ry < 2 ? 0.7 : ry > H - 3 ? -0.6 : 0, bl = rx < 2 ? -0.6 : rx > sw - 3 ? 0.6 : 0;
      const pit = hash2(x, y, 735 + s) < 0.05 ? 0.25 : 0;
      const n = flaN([bl + (hash2(col, row, 737) - 0.5) * 0.3, bt + (hash2(row, col, 739) - 0.5) * 0.2, 1]);
      let RR = R;
      if (o.alt && hash2(col, row, 745 + s) < 0.3) RR = o.alt;
      if (o.moss && (hash2(x >> 1, y >> 1, 741 + s) < o.moss * (ry < 3 ? 1.6 : 0.4))) RR = MAT.moss;
      FL.px(x, y, RR, n, { depth: o.depth, ao: pit + ao, shadow: sh, bias: (hash2(col, row, 743 + s) - 0.5) * 1.2 });
    }
  }
}

// The floor in perspective (flFloor), where each stone can also say how much of the key light it is out of
// (s.shadow), so the moon can fall on the floor as a shaft
function flaFloor(stone, o = {}) {
  const c = FL.c, vp = o.vp ?? 320, far = o.far ?? 0.55, near = o.near ?? 1.5, y0 = FLOOR_TOP, y1 = AH + c.M;
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / (y1 - y0), sc = far + (near - far) * t;
    const v = (Math.log(far + (near - far) * t) - Math.log(far)) / (near - far) * (y1 - y0);
    for (let x = -c.M; x < AW + c.M; x++) {
      const u = (x - vp) / sc, s = stone(u, v, x, y, sc); if (!s) continue;
      FL.px(x, y, s.R, s.n || [0, 1, 0.3], { flat: true, noMark: true, wet: o.wet ?? 0, ao: s.ao || 0, bias: s.bias, depth: s.depth, shadow: s.shadow || 0 });
    }
  }
}
// where a point of the floor plane (u, v) lands on the screen, for flaFloor's defaults
function flaFloorXY(u, v, o = {}) {
  const far = o.far ?? 0.55, near = o.near ?? 1.5, H = AH + Stage.M - FLOOR_TOP, s = far * Math.exp(v * (near - far) / H);
  return [(o.vp ?? 320) + u * s, FLOOR_TOP + (s - far) / (near - far) * H, s];
}

// A beam of wood from (x0, y0) to (x1, y1), w thick: its upper face catches the light above, its underside in shade,
// the grain running along it, its ends cut (o.broken: a splintered end at x1)
function flaBeam(x0, y0, x1, y1, w, R, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L, nx = -dy, ny = dx;          // (nx, ny): across, screen
  const up = ny < 0 ? 1 : -1;          // which side of the beam faces up the screen
  for (let t = 0; t <= L; t += 0.5) for (let k = -w / 2; k <= w / 2; k += 0.5) {
    if (o.broken && t > L - 6 && hash2(Math.round(k * 2), 7, 771) * 6 < t - (L - 6)) continue;
    const x = x0 + dx * t + nx * k, y = y0 + dy * t + ny * k, a = (k * up) / (w / 2);          // a: -1 underside .. 1 top
    const n = flaN([nx * up * a * 0.9, -ny * up * a * 0.9 + 0.05, 1 - Math.abs(a) * 0.4]);
    const grain = Math.sin(t * 0.35 + Math.round(k * 2) * 1.7 + hash2(Math.round(k * 2), o.seed || 1, 773) * 6);
    FL.px(x, y, R, n, { depth: o.depth, bias: grain * 0.6 + (Math.abs(a) > 0.85 ? -1 : 0), ao: a < -0.6 ? 0.3 : 0, shadow: o.shadow || 0 });
  }
}

// a catenary string hung from (x0, y0) to (x1, y1), sagging by sag at the middle
const flaSagY = (x0, y0, x1, y1, sag, x) => { const u = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * u + sag * 4 * u * (1 - u); };

// A cut block lying on the floor, seen a little from above: a lit top, a front face, and its left side (toward the
// moon) turned out; sh: how far it is out of the key light (0..1)
function flaBlock(x0, y0, w, h, R, sh = 0, o = {}) {
  const th = Math.max(2, Math.round(h * 0.45)), sw = w > 6 ? 2 : 1, tilt = o.tilt || 0;
  for (let x = x0; x < x0 + w; x++) {
    const dy = Math.round((x - x0) * tilt);
    for (let y = y0 - th; y < y0 + h; y++) {
      const top = y < y0, side = x - x0 < sw && !top, lip = y === y0 - 1 || y === y0;
      // broken corners: the top back corners chipped away
      if (y < y0 - th + 2 && (x - x0 < 2 || x0 + w - x <= 2) && hash2(x, y, 2051 + x0) < 0.7) continue;
      const n = top ? [0, 0.9, 0.45] : side ? [-0.9, 0.1, 0.45] : [x0 + w - x <= 1 ? 0.4 : 0, 0, 1];
      const b = top ? (lip ? 1.8 : 1.0) : side ? 0.6 : -0.6;
      FL.px(x, y + dy, R, flaN(n), { shadow: sh, bias: b + (hash2(x >> 1, y, 2049) - 0.5) * 0.5, ao: !top && y0 + h - y < 2 ? 0.6 : 0 });
    }
  }
}

// ================================================================ The Lantern Abbey
// One idea: a ruined abbey's great hall at night, its roof gone, hundreds of small lanterns still hung.
// Light: the moon, high to the upper left beyond the missing roof, cool blue-white; the night sky fills everything
// from above deep blue-violet; the lanterns warm the ground, which bounces it back. Every string of little lanterns
// glows, two great iron lanterns hang off the inner pillars, candles burn in four niches, and three tall windows
// of coloured glass (rose, gold, blue) each throw their colour on the stones round them and onto the floor before them.
const ABBEY = {
  windows: [[150, 'rose'], [320, 'gold'], [490, 'blue']],
  win: { yS: 104, hw: 19, R: 40, yB: 176 },
  pillars: [[62, -10, 0], [236, -10, 0], [404, 50, 10], [572, 118, 12]],          // x, top, broken (jag height)
  niches: [200, 271, 369, 440],
  great: [[255, 104], [385, 104]],
  strings: [
    [-12, 64, 62, 56, 14], [62, 56, 236, 50, 34], [236, 50, 404, 58, 38], [404, 58, 548, 78, 26], [548, 78, 660, 72, 14],
    [62, 96, 236, 92, 22], [236, 92, 404, 96, 28], [404, 100, 572, 124, 18],
    [236, 22, 548, 34, 56],
  ],
};
FIELDS.abbey = {
  name: 'The Lantern Abbey', sun: { x: 60, y: -20 }, sunCol: [150, 170, 230], amb: [0.46, 0.45, 0.62],
  lit: {
    key: { dir: [-0.55, 0.6, 0.58], col: [160, 180, 240], k: 1.2 },
    sky: [34, 32, 78], ground: [96, 60, 44], amb: 0.8, tint: 0.55,
    haze: [44, 42, 86], shadowCol: [24, 16, 46], shadowA: 0.6, shadowVec: [0.5, 0.5],
    points: [
      // the great lanterns
      { x: 255, y: 112, r: 112, col: [255, 178, 96], k: 1.15, z: 12, flame: true, poolDy: 96 },
      { x: 385, y: 112, r: 112, col: [255, 178, 96], k: 1.15, z: 12, flame: true, poolDy: 96 },
      // the windows: each lights its own stones and lays its colour on the floor in front of it
      { x: 150, y: 132, r: 92, col: [255, 96, 132], k: 0.85, z: 18, pool: false },
      { x: 320, y: 132, r: 92, col: [255, 206, 112], k: 0.8, z: 18, pool: false },
      { x: 490, y: 132, r: 92, col: [96, 140, 255], k: 0.95, z: 18, pool: false },
      // and their colour laid on the floor in front of them (points under the floor: only the floor sees them)
      { x: 168, y: -400, fy: 238, r: 120, col: [255, 90, 130], k: 1.0, z: 30, pool: false, stage: false },
      { x: 334, y: -400, fy: 242, r: 120, col: [255, 200, 100], k: 0.9, z: 30, pool: false, stage: false },
      { x: 508, y: -400, fy: 238, r: 120, col: [90, 136, 255], k: 1.1, z: 30, pool: false, stage: false },
      // the strings of little lanterns: a few points standing in for their hundreds
      { x: 150, y: 66, r: 52, col: [255, 184, 104], k: 0.9, z: 8, pool: false, stage: false },
      { x: 320, y: 70, r: 52, col: [255, 184, 104], k: 0.9, z: 8, pool: false, stage: false },
      { x: 476, y: 74, r: 50, col: [255, 184, 104], k: 0.85, z: 8, pool: false, stage: false },
      { x: 150, y: 100, r: 50, col: [255, 184, 104], k: 0.9, z: 8, pool: false, stage: false },
      { x: 320, y: 102, r: 50, col: [255, 184, 104], k: 0.85, z: 8, pool: false, stage: false },
      { x: 488, y: 116, r: 50, col: [255, 184, 104], k: 0.9, z: 8, pool: false, stage: false },
      { x: 392, y: 42, r: 60, col: [255, 184, 104], k: 0.45, z: 8, pool: false, stage: false },
      { x: 20, y: 66, r: 50, col: [255, 184, 104], k: 0.45, z: 8, pool: false, stage: false },
      { x: 610, y: 80, r: 50, col: [255, 184, 104], k: 0.45, z: 8, pool: false, stage: false },
      // the candles in their niches
      ...[200, 271, 369, 440].map(x => ({ x, y: 156, r: 40, col: [255, 166, 84], k: 1.7, z: 6, pool: false, stage: false })),
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.abbey, A = ABBEY;
    flMats(); FL.begin(c, F.lit); F.candles = []; flaInstall();
    const WALL = matGet('abWall', '#6a6488', { cold: true, shadow: '#221a3c' }), WALL2 = matGet('abWall2', '#5e5878', { cold: true, shadow: '#1e1636' });
    const MORTAR = matGet('abMortar', '#2c2640'), PIL = matGet('abPillar', '#8a84a4', { cold: true, glow: 0.4 });
    const TRIM = matGet('abTrim', '#8e88a6', { cold: true, glow: 0.45 }), WOOD = matGet('abWood', '#5e4232', { shadow: '#24142a' });
    const BRONZE = matGet('abBronze', '#a07a3a', { light: '#fff0c0', glow: 0.55, shadow: '#2a1630' }), PATINA = matGet('abPatina', '#5e8a7a', { cold: true });
    const WAX = matGet('abWax', '#e4d6bc', { light: '#fffaf0', glow: 0.5 }), IRON = MAT.iron, GOLD = MAT.gold;
    const W = A.win;

    // ---- the night through the missing roof: deep blue-violet, the moon's haze at the top left, stars, the wound
    flSky(c, [[0, '#0a0a1e'], [0.35, '#141432'], [0.7, '#1e1c44'], [1, '#2a2652']], -c.M, 130,
      { x: 96, y: 10, rx: 170, ry: 90, a: 0.55, core: 0.3, c1: '#2c2e60', c2: '#3e4482' });
    for (let i = 0; i < 140; i++) { const x = Math.floor(hash2(i, 1, 2001) * AW), y = Math.floor(hash2(i, 2, 2001) * 90) - 6; if (Math.hypot(x - 116, y - 14) < 40) continue; put(x, y, PK(hash2(i, 3, 2001) < 0.15 ? '#ffffff' : hash2(i, 4, 2001) < 0.5 ? '#8a8cc8' : '#5a5c98')); }
    // the moon: a pale disc, lit full, its seas faintly blue, a halo round it
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
      const d = Math.hypot(x, y), mx = 116 + x, my = 14 + y;
      if (d > 10) { if (d < 16 && bayer(mx, my) < (16 - d) / 6 * 0.5) put(mx, my, PK('#5a5e9c')); continue; }
      const sea = flaNoise((x + 20) / 4, (y + 20) / 4, 2003) > 0.62, rim = d > 9;
      put(mx, my, PK(rim ? '#c8d0f0' : sea ? '#c0c8ec' : x + y < -4 ? '#ffffff' : '#eef0ff'));
    }
    fieldWound(c, 470, 30, 0.9, '#4a2c58');

    // ---- the roof's broken beams: one rafter still hangs off the left pillar; a fallen tie-beam leans from the
    // bell tower down to the broken right pillar. Lit on top by the moon.
    flaBeam(236, 16, 340, -14, 8, WOOD, { seed: 1 });
    flaBeam(552, 22, 398, 56, 8, WOOD, { seed: 2, broken: true });
    flaBeam(62, 32, -12, 4, 7, WOOD, { seed: 3 });

    // ---- the back wall: separate stones, cool in the moonlight; its top broken off where the roof fell. The
    // pillars stand a little in front of it, so the moon throws their shadows across it to the right.
    const wallTop = x => {
      const b = Math.floor((x + 400) / 9);
      return Math.round(46 + 10 * Math.sin(x * 0.021 + 1.3) + 7 * Math.sin(x * 0.053) + Math.floor(hash2(b, 0, 2011) * 3) * 4 - Math.max(0, 70 - x) * 0.35);
    };
    const inWin = (x, y) => A.windows.some(([wx]) => flaArchD(x, y, wx, W.yS, W.hw + 7, W.R + 7, W.yB + 2) < 0);
    // the moon clears the hall's fallen left wall only high up: below a slanting line the back wall is in shade
    const wallSh = (x, y) => clamp((y - (66 + x * 0.16 + 10 * Math.sin(x * 0.03))) / 18, 0, 1);
    const pilSh = (x, y) => {
      let s = wallSh(x, y);
      for (const [px, top] of A.pillars) { const o = x - (px + 16 + (y - 60) * 0.06); if (y > top + 18 && o > -8 && o < 8) s = Math.max(s, o < -6 || o > 6 ? 0.45 : 0.85); }
      return s;
    };
    const towerX = 548;
    flaMasonry(-c.M, 0, towerX + c.M, 198, WALL, { course: 9, len: 16, seed: 3, mortarR: MORTAR, alt: WALL2, top: wallTop,
      skip: (x, y) => y < wallTop(x) || inWin(x, y), shadowAt: pilSh, aoAt: (x, y) => Math.max(0, (y - 182) / 16) * 0.5 });
    // ivy hanging from the broken top here and there
    flIvy(-6, wallTop(10) + 2, 30, 46, MAT.ivy, 3, 0); flIvy(296, wallTop(300) + 2, 22, 30, MAT.ivy, 4, 0); flIvy(424, wallTop(430) + 2, 30, 40, MAT.ivy, 5, 0);

    // ---- the bell tower on the right: taller, its left face catching the moon full, a pointed opening at the top
    // with the bell hanging in it, the sky showing through behind
    const tTop = x => Math.round(-2 + (hash2(Math.floor(x / 7), 1, 2013) * 3 | 0) * 4 + Math.max(0, x - 620) * 0.3);
    const belfry = (x, y, g = 0) => flaArchD(x, y, 604, 40, 17 + g, 36 + g, 82 + g) < 0;
    const TOWER = matGet('abTower', '#76708e', { cold: true, shadow: '#221a3c', glow: 0.4 });
    const slit = (x, y) => Math.abs(x - 600) < 2 && y > 112 && y < 146;
    const towSh = (x, y) => clamp((y - 128 - (x - 548) * 0.2) / 24, 0, 0.9);
    flaMasonry(towerX, -c.M, AW + c.M - towerX, 198 + c.M, TOWER, { course: 9, len: 13, seed: 7, mortarR: MORTAR, alt: WALL, top: tTop,
      skip: (x, y) => y < tTop(x) || belfry(x, y) || slit(x, y), shadowAt: towSh, aoAt: (x, y) => Math.max(0, (y - 182) / 16) * 0.5 });
    // the corner stones, long and short by turns, standing proud of the face
    for (let r = 0; r < 23; r++) {
      const y0 = -c.M + r * 9, L = r % 2 ? 12 : 7;
      for (let y = Math.max(y0, tTop(towerX) + 1); y < Math.min(y0 + 8, 198); y++) for (let x = towerX; x < towerX + L; x++) {
        const bl = x - towerX < 1 ? -0.7 : x - towerX > L - 2 ? 0.6 : 0, bt = y - y0 < 1 ? 0.7 : y - y0 > 6 ? -0.6 : 0;
        FL.px(x, y, TRIM, flaN([bl, bt, 1]), { shadow: towSh(x, y), bias: 0.5 + (hash2(r, 3, 2047) - 0.5) * 0.8 });
      }
      for (let y = Math.max(y0, tTop(towerX) + 1); y < Math.min(y0 + 9, 198); y++) FL.px(towerX + L, y, MORTAR, [0, 0, 1], { ao: 0.8, bias: -2 });
    }
    // its side toward the moon, and the arrow slit's deep reveal
    for (let y = -c.M; y < 198; y++) for (let x = towerX - 8; x < towerX; x++) {
      if (y < tTop(x) + 2) continue;
      const row = Math.floor((y + 8) / 9), j = (y + 8) % 9;
      FL.px(x, y, j === 8 ? MORTAR : TOWER, flaN([-1, j < 2 ? 0.5 : j > 6 ? -0.3 : 0, 0.45]), { bias: 0.7 + (hash2(row, x >> 2, 2015) - 0.5) * 0.8 + (x === towerX - 8 ? 0.8 : 0), ao: x === towerX - 1 ? 0.3 : 0, shadow: clamp((y - 150) / 40, 0, 0.6) });
    }
    for (let y = 110; y < 149; y++) for (let x = 595; x <= 605; x++) {
      const d = Math.abs(x - 600); if (d > 4) continue;
      if (slit(x, y)) { put(x, y, PK(y < 120 ? '#12102a' : '#0e0c20')); continue; }
      if (y < 112 || y >= 146) { FL.px(x, y, TRIM, [0, y < 112 ? -0.6 : 0.8, 0.7], { shadow: towSh(x, y) }); continue; }
      FL.px(x, y, TRIM, flaN([x < 600 ? 0.8 : -0.8, 0, 0.6]), { shadow: towSh(x, y), ao: 0.2 });
    }
    flBox(towerX - 9, 93, AW + Stage.M - towerX + 9, 3, TRIM, { topH: 2 });

    // the belfry's moulded arch, the beam across it, the bell
    for (let y = 0; y < 86; y++) for (let x = 580; x < 630; x++) {
      const d = flaArchD(x, y, 604, 40, 17, 36, 82); if (d < 0 || d > 4) continue;
      const [gx, gy] = flaArchG(x, y, 604, 40, 17, 36), a = d / 4 - 0.5;
      FL.px(x, y, TRIM, flaN([gx * a * 1.6, -gy * a * 1.6, 1]), { ao: d < 1 ? 0.35 : 0 });
    }
    for (let x = 586; x < 623; x++) for (let j = 0; j < 4; j++) FL.px(x, 18 + j, WOOD, flaN([0, j === 0 ? 1 : j === 3 ? -0.6 : 0, 1]), { bias: Math.sin(x * 0.4) * 0.5 });
    for (let j = 0; j < 4; j++) FL.px(604, 22 + j, IRON, [0, 0, 1], { bias: j % 2 ? -1 : 0 });
    { const top = 26, H = 30;
      for (let j = 0; j < H; j++) {
        const t = j / H, r = t < 0.16 ? 3 + 3 * Math.sqrt(t / 0.16) : 6 + 7 * Math.pow((t - 0.16) / 0.84, 1.9) + (t > 0.88 ? (t - 0.88) * 18 : 0);
        const slope = t < 0.16 ? 0.2 : 0.55 + (t > 0.88 ? 0.9 : 0);
        for (let x = Math.ceil(-r); x <= r; x++) {
          const u = clamp(x / (r + 0.5), -0.99, 0.99);
          const n = flaN([u, t < 0.08 ? 1 : slope * Math.sqrt(1 - u * u) * 0.8, Math.sqrt(Math.max(0, 1 - u * u))]);
          const pat = flaNoise((x + 20) / 1.6, j / 7, 2017) > 0.7 && j > 6 && u > -0.3 ? PATINA : BRONZE;
          FL.px(604 + x, top + j, j === H - 7 || j === H - 9 ? BRONZE : pat, n, { bias: (j === H - 8 ? 1 : 0) - u * 0.7, ao: Math.abs(u) > 0.9 ? 0.3 : 0 });
        }
      }
      for (let x = -15; x <= 15; x++) { const e = Math.abs(x) / 15; if (e < 1) FL.px(604 + x, top + H, IRON, [0, -1, 0.2], { ao: 0.8, bias: -2 }); }
      for (let x = -2; x <= 2; x++) FL.px(604 + x, top + H + 2, BRONZE, flaN([x / 2.5, -0.3, 0.8]), {});
    }
    // the tower's sill under the belfry
    flBox(584, 85, 42, 3, TRIM, { topH: 2 });

    // ---- the three windows: a moulded stone surround, a deep splayed reveal, two lancets of coloured glass with
    // medallions and a little rose in the head; some panes gone to the night
    const PAL = {
      rose: { main: ['#e85a78', '#f4a0b0'], sub: ['#8a2a52', '#b83c58', '#6a3a8a', '#d0884a'] },
      gold: { main: ['#f4c450', '#fff0b0'], sub: ['#c8862e', '#a85a2a', '#6a8a4a', '#d8a850'] },
      blue: { main: ['#5a8af0', '#a8d0ff'], sub: ['#2a3a9a', '#3a5ab8', '#5a3a9a', '#2a7a8a'] },
    };
    const shade3 = hex => [flaMix(hex, '#22142e', 0.5), PK(hex), flaMix(hex, '#fff6e0', 0.45)];
    for (const [wx, pal] of A.windows) {
      const P = PAL[pal], MAIN = P.main.map(shade3), SUB = P.sub.map(shade3), LEAD = PK('#2a2034'), NIGHT = PK('#141634');
      for (let y = 40; y < W.yB + 3; y++) for (let x = wx - W.hw - 8; x <= wx + W.hw + 8; x++) {
        const d = flaArchD(x, y, wx, W.yS, W.hw, W.R, W.yB);
        if (d >= 0 && d < 7) {          // the surround: a rounded roll, then a flat band
          const [gx, gy] = flaArchG(x, y, wx, W.yS, W.hw, W.R), a = d < 4 ? (d / 4 - 0.5) * 1.8 : 0.3;
          FL.px(x, y, TRIM, flaN([gx * a, -gy * a, 1]), { ao: d < 1 ? 0.4 : 0, shadow: pilSh(x, y) * 0.8 });
          continue;
        }
        if (d >= 0) continue;
        if (d > -3) {          // the splayed reveal, turned in toward the glass: the moon lights its right side
          const [gx, gy] = flaArchG(x, y, wx, W.yS, W.hw, W.R);
          FL.px(x, y, WALL2, flaN([-gx * 0.9, gy * 0.9, 0.5]), { ao: 0.3 + (d > -1 ? 0 : 0.2) });
          continue;
        }
        // the glass
        const ix = x - wx, iy = y - W.yS, mull = Math.abs(ix) < 1.5 && y > W.yS - 4;
        const rose = Math.hypot(ix, y - (W.yS - 12)), inRose = rose < 8;
        if (mull || (rose >= 8 && rose < 9.6 && y < W.yS + 2)) { FL.px(x, y, TRIM, flaN([ix > 0 ? 0.6 : -0.6, 0, 1]), { ao: 0.1 }); continue; }
        const lv = clamp(0.25 + (y - 60) / (W.yB - 60) * 0.6 + (flaNoise(x / 5, y / 7, wx) - 0.5) * 0.5, 0, 1);
        const pick = set => set[clamp(Math.floor(lv * 2.6 + bayer(x, y) * 0.8), 0, 2)];
        if (inRose) {
          const an = Math.atan2(y - (W.yS - 12), ix), petal = Math.abs(Math.sin(an * 3)) * 8;
          if (rose < 2.2) { FL.put(x, y, PK('#fff4d8')); continue; }
          if (Math.abs(rose - 5.2) < 0.5 || (rose > 2.2 && Math.abs(Math.sin(an * 3)) < 0.12)) { FL.put(x, y, LEAD); continue; }
          FL.put(x, y, pick(rose < petal * 0.75 ? MAIN[0] : SUB[1]));
          continue;
        }
        // the lancets: saddle bars every 12, diamond quarries, a medallion in each panel
        const lx = ix < 0 ? ix + W.hw / 2 + 0.5 : ix - W.hw / 2 - 0.5, panel = Math.floor((y - W.yS) / 18), py = (y - W.yS) - panel * 18 - 9;
        if ((y - W.yS) % 18 === 0 && y > W.yS) { FL.px(x, y, IRON, [0, 1, 0.4], { bias: -1 }); continue; }
        const med = Math.hypot(lx, py * 0.9), qf = Math.min(Math.hypot(lx - 2, py), Math.hypot(lx + 2, py), Math.hypot(lx, py - 2.2), Math.hypot(lx, py + 2.2));
        if (med < 6.5 && y > W.yS) {
          if (Math.abs(med - 6) < 0.6 || Math.abs(qf - 2.3) < 0.5) { FL.put(x, y, LEAD); continue; }
          FL.put(x, y, pick(med < 1.2 ? MAIN[1] : qf < 2.3 ? MAIN[0] : SUB[(panel + (ix < 0 ? 1 : 0)) % SUB.length]));
          continue;
        }
        const qa = Math.floor((ix + y * 0.6 + 200) / 6), qb = Math.floor((ix - y * 0.6 + 200) / 6);
        if ((ix + y * 0.6 + 200) % 6 < 0.9 || (ix - y * 0.6 + 200) % 6 < 0.9) { FL.put(x, y, LEAD); continue; }
        const pid = qa * 31 + qb * 17 + wx;
        if (hash2(qa, qb, wx + 2019) < 0.1 && y < W.yS + 40) { FL.put(x, y, bayer(x, y) < 0.06 ? PK('#8a8cc8') : NIGHT); continue; }
        FL.put(x, y, pick(SUB[Math.floor(hash2(pid, 1, 2021) * SUB.length)]));
      }
      // the sill: a lit ledge with a drip of shadow under it
      flBox(wx - W.hw - 9, W.yB + 3, W.hw * 2 + 19, 3, TRIM, { topH: 2 });
      for (let x = wx - W.hw - 8; x < wx + W.hw + 10; x++) for (let j = 0; j < 4; j++) fieldShade(c, x, W.yB + 6 + j, 0.35 * (1 - j / 4), [20, 14, 34]);
    }

    // ---- the candle niches: small pointed recesses, their backs warm with candlelight, two or three candles each
    const NICHE = matGet('abNiche', '#5e5064', { light: '#ffe2b0', shadow: '#1e1230' });
    for (const nx of A.niches) {
      for (let y = 132; y < 164; y++) for (let x = nx - 10; x <= nx + 10; x++) {
        const d = flaArchD(x, y, nx, 146, 7, 14, 162);
        if (d >= 0 && d < 2.5) { const [gx, gy] = flaArchG(x, y, nx, 146, 7, 14); FL.px(x, y, TRIM, flaN([gx * 0.7, -gy * 0.7, 1]), {}); continue; }
        if (d >= 0) continue;
        // the recess: its back facing out, its sides turned in, deeper toward the top
        const side = d > -2.5, [gx, gy] = flaArchG(x, y, nx, 146, 7, 14);
        FL.px(x, y, NICHE, side ? flaN([-gx, gy, 0.4]) : [0, 0, 1], { ao: 0.1 + (y < 148 ? (148 - y) / 16 : 0) * 0.6, shadow: 1, bias: -0.6 });
      }
      flBox(nx - 9, 163, 19, 2, TRIM, { topH: 2 });
      const cs = [[-3, 7], [1, 5], [4, 4]].filter((q, i) => i < 2 + (nx % 3 === 0 ? 1 : 0) || nx === 271);
      for (const [ox, h] of cs) {
        for (let j = 0; j < h; j++) for (let i = 0; i < 2; i++) FL.px(nx + ox + i, 162 - j, WAX, flaN([i ? 0.5 : -0.5, 0, 1]), { shadow: 1 });
        FL.px(nx + ox, 162 - h, WAX, [0, 1, 0.3], { shadow: 1, bias: 1 });          // the pool of melted wax on top
        if (hash2(nx, ox, 2023) < 0.6) FL.px(nx + ox + 2, 160 - Math.floor(h / 2), WAX, [0.6, 0, 1], { shadow: 1 });          // a drip
        put(nx + ox, 161 - h, PK('#3a2a2a'));
        FIELDS.abbey.candles.push([nx + ox, 160 - h]);
      }
    }

    // ---- the pillars, before the wall: round and fluted, their left sides in the moon; capitals and bases as
    // real blocks; two broken off, their pieces lying at their feet
    for (const [px, top, br] of A.pillars) {
      flColumn(px, top, 188, 8, PIL, { flutes: 5, broken: br || 0, seed: px, cap: false, course: 22 });
      if (!br) { flBox(px - 12, 26, 24, 5, TRIM, { topH: 2 }); flBox(px - 10, 31, 20, 3, PIL, { topH: 0 }); }
      flBox(px - 13, 189, 26, 9, TRIM, { topH: 3 });
    }
    // ivy on the right pillar's broken top, the bracket arms the great lanterns hang from, their chains
    flIvy(564, 120, 16, 34, MAT.ivy, 9, 0);
    for (const [lx, ly] of A.great) {
      const px = lx < 320 ? 236 : 404, dir = Math.sign(lx - px);
      for (let x = px + dir * 8; x !== lx + dir; x += dir) { FL.px(x, 86, IRON, [0, 1, 0.5]); FL.px(x, 87, IRON, [0, -0.5, 1], { bias: -1 }); }
      for (let i = 0; i < 6; i++) FL.px(px + dir * (9 + i), 88 + i, IRON, [0, 0, 1], { bias: -0.5 });          // the bracket's strut
      for (let y = 88; y < ly; y++) FL.px(lx, y, IRON, [y % 2 ? 0.6 : -0.6, 0, 1], { bias: y % 2 ? 0 : -1 });
    }

    // ---- the great lanterns: an iron hood and base, three bars, warm glass
    FIELDS.abbey.great = A.great;
    for (const [lx, ly] of A.great) {
      for (let j = 0; j < 4; j++) for (let i = -1 - j; i <= 1 + j; i++) FL.px(lx + i, ly + j, IRON, flaN([i / 4, 0.8, 0.6]), { bias: j === 3 ? -0.5 : 0.3 });
      for (let j = 4; j < 15; j++) for (let i = -4; i <= 4; i++) {
        if (Math.abs(i) === 4 || i === 0 && j > 5 && j < 13) { FL.px(lx + i, ly + j, IRON, [i / 5, 0, 1], { bias: -0.5 }); continue; }
        const e = Math.hypot(i / 4, (j - 9.5) / 6);
        FL.put(lx + i, ly + j, PK(e < 0.35 ? '#fff6d8' : e < 0.65 ? '#ffd890' : '#f0a24a'));
      }
      for (let j = 15; j < 18; j++) for (let i = -(5 - (j - 15) * 2); i <= 5 - (j - 15) * 2; i++) FL.px(lx + i, ly + j, IRON, flaN([i / 5, -0.6, 0.8]), { bias: -0.5 });
    }

    // ---- the strings of little lanterns, swagging between pillars, across the windows and over the open roof
    FIELDS.abbey.lamps = [];
    const BULB = [['#f0a24a', '#ffd890', '#f0a24a'], ['#e88a5a', '#ffc8a0', '#e88a5a'], ['#f0b850', '#fff0b0', '#f0b850']];
    A.strings.forEach(([x0, y0, x1, y1, sag], si) => {
      const far = si === 8;
      for (let x = Math.ceil(x0); x <= x1; x++) {
        const y = Math.round(flaSagY(x0, y0, x1, y1, sag, x));
        FL.px(x, y, WOOD, [0, 1, 0.6], { bias: -1.5 });
        if ((x - x0) % (far ? 8 : 10) !== 5) continue;
        const bc = BULB[Math.floor(hash2(x, si, 2025) * 3)];
        put(x, y + 1, PK('#3a2a30'));
        if (far) { put(x, y + 2, PK(bc[1])); put(x, y + 3, PK(bc[0])); FIELDS.abbey.lamps.push({ x, y: y + 2, s: 1 }); continue; }
        for (let j = 2; j < 7; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, PK(j === 2 || j === 6 ? (i ? '#4a2a28' : '#6a3a28') : bc[i + 1]));
        FIELDS.abbey.lamps.push({ x, y: y + 4, s: 0 });
      }
    });

    // ---- the floor: worn tiles in perspective, a checker of two stones crossed by chains of red diamonds, worn
    // pale where feet went down the middle; the moon falls in a broad shaft across it
    const TA = matGet('abTileA', '#8a8298', { light: '#f0ecff', shadow: '#2a2040' }), TB = matGet('abTileB', '#7a7090', { light: '#f0ecff', shadow: '#241a3a' });
    const TR = matGet('abTileR', '#8a4e56', { light: '#ffd8c8', shadow: '#2a1028' }), TJ = matGet('abJoint', '#3a3046', { shadow: '#140c20' });
    const TP = matGet('abPit', '#3e3448');
    const moonLit = (x, y) => {
      const cx = 300 + (y - FLOOR_TOP) * 0.55, e = Math.abs(x - cx) / 230 + Math.max(0, (y - 330) / 40);
      return clamp(1.15 - e, 0, 1);
    };
    const T = 21, rugAt = (u, v) => u > -236 && u < -96 && v > 128 && v + (u + 96) * 0.25 > 128 + hash2(Math.floor(u), 3, 2029) * 3;
    flaFloor((u, v, x, y, sc) => {
      const mid = 1 - clamp(Math.hypot((x - 320) / 250, (y - FIGHT_Y) / 70), 0, 1), sh = 1 - moonLit(x, y) + (bayer(x, y) - 0.5) * 0.15;
      if (rugAt(u, v)) return null;
      const i = Math.floor(u / T), j = Math.floor(v / T), ru = u - i * T, rv = v - j * T, jw = 0.9 / sc;
      if (ru < jw || rv < jw) return { R: TJ, n: [0, 1, 0.25], bias: -1.5, ao: 0.4, shadow: sh };
      const id = i * 7 + j * 13;
      const im = ((i % 8) + 8) % 8, jm = ((j % 8) + 8) % 8, diamond = Math.abs(im - 4) + Math.abs(jm - 4) === 4;
      let R = (i + j) & 1 && mid < 0.6 ? TB : TA;
      if (diamond && mid < 0.25) R = TR;
      if (hash2(i, j, 2031) < 0.035 && mid < 0.3) return { R: TP, n: [0, 1, 0.3], ao: 0.6, shadow: sh, bias: -1 };          // a tile gone
      const e0 = rv < jw + 1.4 / sc ? 0.55 : T - rv < 1.6 / sc ? -0.5 : 0, e1 = ru < jw + 1.4 / sc ? -0.45 : T - ru < 1.4 / sc ? 0.4 : 0;
      const n = flaN([e1 + (hash2(id, 1, 2033) - 0.5) * 0.18, 1, 0.3 + e0 + (hash2(id, 2, 2033) - 0.5) * 0.18]);
      const pit = hash2(Math.floor(u * 1.5), Math.floor(v * 1.5), 2035) < 0.035 ? 0.3 : 0;
      return { R, n, ao: pit, shadow: sh, bias: (hash2(id, 3, 2037) - 0.5) * (0.9 - mid * 0.5) + mid * 0.5 };
    });
    // the torn rug at the front left: crimson with a gold border, rucked in folds, its back corner torn away
    { const RUG = matGet('abRug', '#a8323e', { light: '#ffd0b0', shadow: '#3a0e2a', glow: 0.45 }), RUGD = matGet('abRugD', '#5a1a34', { shadow: '#1a0620' });
      flaFloor((u, v, x, y, sc) => {
        if (!rugAt(u, v)) return null;
        const bu = Math.min(u + 236, -96 - u), bv = v - 128, fold = Math.sin(u * 0.13 + v * 0.04) * 0.75 + Math.max(0, Math.sin(u * 0.05 - 1)) * 0.4;
        const border = bu < 7 || (bv < 7), stripe = bu > 2.5 && bu < 4 || bv > 2.5 && bv < 4;
        const med = Math.abs(u + 166) + Math.abs(v - 168) * 1.3 < 24;
        const R = border ? (stripe ? RUGD : GOLD) : med ? (Math.abs(u + 166) + Math.abs(v - 168) * 1.3 < 12 ? GOLD : RUGD) : (Math.floor(u / 6) + Math.floor(v / 6)) % 5 === 0 ? RUGD : RUG;
        return { R, n: flaN([fold, 1, 0.3 + fold * 0.3]), bias: (hash2(Math.floor(u / 2), Math.floor(v), 2039) - 0.5) * 0.6, shadow: 0.5 - moonLit(x, y) * 0.5 };
      });
    }
    // cracks and broken tiles at the edges
    for (const [x, y, len, dir, s] of [[40, 246, 60, 0.15, 21], [596, 262, 70, 3.0, 22], [200, 344, 50, -0.1, 23], [470, 216, 40, 0.3, 24]]) fieldCrack(c, x, y, len, dir, s, false, '#a49cb8', '#241c30');

    // ---- rubble along the edges: cut blocks fallen from the wall and the pillars, each a lit top and a face in
    // shade, a contact shadow, and chips round them
    const RUB = [[2, 212, 20, 9, 0], [24, 226, 11, 6, 1], [62, 206, 12, 6, 0], [-6, 246, 16, 8, 1], [22, 282, 18, 9, 0], [4, 306, 11, 6, 1],
      [592, 214, 18, 9, 0], [612, 232, 22, 10, 1], [558, 205, 12, 6, 1], [414, 205, 13, 6, 0], [598, 258, 12, 6, 1], [612, 284, 18, 9, 0],
      [170, 204, 8, 4, 1], [514, 206, 9, 5, 0]];
    RUB.sort((p, q) => p[1] - q[1]);
    for (const [x, y, w, h] of RUB) { fieldPool(c, x + w * 0.5, y + h, w * 0.9, 2.5, [18, 12, 30], 0.75); flShadow(x, x + w, y + h - 1, w * 0.9, 0.6); }
    // ---- shadows: the pillars, the wall's foot and the chandelier, thrown down-right by the moon
    for (const [px, top] of A.pillars) flShadow(px - 8, px + 8, 197, Math.min(110, 198 - top) * 0.8, 0.8);
    flShadowsApply();

    // ---- the fallen chandelier at the front right: a brass hoop come down on the tiles, its stem still standing
    // bent out of the middle, its arms bowed, candle stubs in their cups and two candles rolled away; its chain run
    // out across the floor toward the wall
    const CH = [586, 302], CR = 32, CRY = 8;
    fieldPool(c, CH[0] + 4, CH[1] + 2, CR + 6, CRY + 3, [18, 12, 30], 0.75);
    const hoop = back => { for (let a = 0; a < 720; a++) {
      const an = a / 720 * Math.PI * 2, sn = Math.sin(an); if (back !== sn < 0) continue;
      const x = CH[0] + Math.cos(an) * CR, y = CH[1] + sn * CRY;
      for (let k = 0; k < 3; k++) FL.px(x, y - k, GOLD, flaN(k === 2 ? [Math.cos(an) * 0.3, 1, 0.3] : [Math.cos(an) * 0.8, k === 1 ? 0.2 : -0.3, sn > 0 ? 0.9 : -0.2]), { ao: back ? 0.35 : 0, bias: k === 0 ? -0.6 : 0 });
    } };
    const cupAt = an => [CH[0] + Math.cos(an) * CR, CH[1] + Math.sin(an) * CRY];
    const cup = (an, h) => {
      const [ex, ey] = cupAt(an);
      for (let i = -2; i <= 2; i++) FL.px(ex + i, ey - 3, GOLD, flaN([i * 0.4, 0.8, 0.6]), { bias: 0.4 });
      for (let i = -1; i <= 1; i++) FL.px(ex + i, ey - 2, GOLD, flaN([i * 0.6, -0.2, 0.8]));
      for (let j = 0; j < h; j++) { FL.px(ex - 1, ey - 4 - j, WAX, [-0.7, 0, 0.7]); FL.px(ex, ey - 4 - j, WAX, [0.1, 0, 1]); }
      FL.px(ex - 1, ey - 4 - h, WAX, [0, 1, 0.4], { bias: 1 }); put(ex, ey - 5 - h, PK('#3a2a2a'));
    };
    const ANG = [0.3, 1.1, 1.9, 2.7, 3.5, 4.3, 5.1, 5.9];
    hoop(true);
    for (const an of ANG) if (Math.sin(an) < 0) cup(an, 2 + Math.floor(hash2(an * 10, 1, 2041) * 4));
    // the stem: a turned baluster, leaning, round and lit from the left
    const PROF = [1, 1, 2, 3, 3, 2, 1, 1, 2, 2, 4, 5, 4, 2, 1, 1, 3, 2];
    PROF.forEach((r, j) => { const yy = CH[1] - 2 - j, xc = CH[0] + Math.round(j * 0.35); for (let i = -r; i <= r; i++) { const u = i / (r + 0.5); FL.px(xc + i, yy, GOLD, flaN([u, (PROF[j + 1] || 0) > r ? -0.4 : (PROF[j - 1] || 0) > r ? 0.4 : 0, Math.sqrt(1 - u * u)]), { bias: -0.2 }); } });
    // the arms, bowed out from the stem to the hoop
    for (const an of ANG) {
      const [ex, ey] = cupAt(an), sx = CH[0] + 4, sy = CH[1] - 13;
      if (Math.sin(an) < -0.3) continue;
      for (let t = 0; t <= 1; t += 0.03) { const x = sx + (ex - sx) * t, y = sy + (ey - 3 - sy) * t - Math.sin(t * Math.PI) * 5; FL.px(x, y, GOLD, [0, 1, 0.5], { bias: -0.3 }); FL.px(x, y + 1, GOLD, [0, -0.5, 1], { bias: -1.2 }); }
    }
    hoop(false);
    for (const an of ANG) if (Math.sin(an) >= 0) cup(an, 2 + Math.floor(hash2(an * 10, 1, 2041) * 4));
    // candles rolled away across the tiles
    for (const [x, y, L] of [[548, 318, 6], [618, 322, 5]]) { fieldPool(c, x + L / 2, y + 2, L, 2, [18, 12, 30], 0.6); for (let i = 0; i < L; i++) { FL.px(x + i, y, WAX, [0, 1, 0.5], { bias: 0.4 }); FL.px(x + i, y + 1, WAX, [0, -0.3, 1], { bias: -0.6 }); } }
    // the chain, its links lying flat and edge-on by turns
    for (let k = 0; k < 22; k++) {
      const x = CH[0] + 4 - 8 - k * 2.2, y = CH[1] - 20 + k * 0.1 + Math.sin(k * 0.6) * 2 + (k > 6 ? (k - 6) * 0.7 : 0) * -0.6;
      if (k % 2) { FL.px(x, y, IRON, [0, 1, 0.5], { bias: 0.6 }); FL.px(x + 1, y, IRON, [0, 1, 0.5], { bias: 0.2 }); }
      else { FL.px(x, y - 1, IRON, [0, 1, 0.5], { bias: 0.5 }); FL.px(x, y + 1, IRON, [0, -0.5, 1], { bias: -0.8 }); FL.px(x + 1, y - 1, IRON, [0.4, 0.6, 0.6]); FL.px(x + 1, y + 1, IRON, [0, -0.5, 1], { bias: -0.8 }); }
    }

    // the rubble itself, on top of its shadows
    for (const [x, y, w, h, alt] of RUB) {
      const sh = 0.4 * (1 - moonLit(x + w / 2, y + h));
      flaBlock(x, y, w, h, alt ? PIL : WALL, sh, { tilt: alt ? 0.08 : -0.05 });
      for (let k = 0; k < 3; k++) { const cx = x - 3 + hash2(x, k, 2043) * (w + 6), cy = y + h + hash2(y, k, 2045) * 4; flRock(cx, cy, 1.6, 1.1, WALL, { seed: k + x, lumps: 0.3 }); }
    }

    flPools();
    // the moon's rim on everything facing up-left
    flRim([-0.62, -0.66], [200, 214, 255], 0.45, { dir: true, y0: -c.M, y1: 199 });
    flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'abbey');
    S.bg = c.done(); S.front = fieldFront(c, 'abbey');
  },
};

// The abbey's moving layers: every little lantern flickering on its own, the candles in their niches and the two
// great lanterns burning, dust turning slowly in the moonlight and in the windows' coloured light, moths round the
// great lanterns, the windows and the wound breathing
const FLA_ANIM = {};
FLA_ANIM.abbey = {
  back(q, t) {
    const F = FIELDS.abbey;
    for (const [i, L] of (F.lamps || []).entries()) {
      const f = Math.sin(t * (5 + (i % 7) * 0.6) + i * 1.3) * Math.sin(t * 3.1 + i * 0.7);
      if (L.s) { if (f > 0.35) faPx(q, L.x, L.y, '#fff8d8'); else if (f < -0.5) faPx(q, L.x, L.y, '#e89a48'); continue; }
      faPx(q, L.x, L.y - 1, f > 0.3 ? '#fff8d8' : '#ffe4a0'); faPx(q, L.x, L.y, f > -0.3 ? '#ffe4a0' : '#f0a24a');
    }
    for (const [i, [x, y]] of (F.candles || []).entries()) faFlame(q, x, y - 1, t, i * 2.3);
    for (const [i, [lx, ly]] of (F.great || []).entries()) { faFlame(q, lx, ly + 10, t, 7 + i); faFlame(q, lx + 2, ly + 11, t, 9 + i * 3); }
    // dust drifting down the moonlight, slow, catching the light only now and then
    for (let i = 0; i < 26; i++) {
      const u = (hash2(i, 1, 2101) + t * 0.012) % 1, x = 160 + hash2(i, 2, 2101) * 300 + u * 70 + Math.sin(t * 0.5 + i) * 3, y = 40 + u * 220;
      if (Math.sin(t * 0.9 + i * 2.7) > 0.2) faPx(q, x, y, y > 198 ? '#c8d0f0' : '#a8b0e0');
    }
    // and in the windows' coloured light
    for (const [w, [wx, col]] of [[0, [150, '#ffb0c0']], [1, [320, '#fff0b0']], [2, [490, '#b0c8ff']]]) for (let i = 0; i < 8; i++) {
      const u = (hash2(wx, i, 2103) + t * 0.02) % 1, x = wx + (hash2(i, wx, 2105) - 0.5) * 36 + u * 18 + Math.sin(t * 0.7 + i + w) * 3, y = 150 + u * 90;
      if (Math.sin(t * 1.3 + i * 2 + w) > 0.3) faPx(q, x, y, col);
    }
    for (const [i, [lx, ly]] of (F.great || []).entries()) for (let m = 0; m < 2; m++) {
      const a = t * (2.3 + m * 0.9) + i * 2 + m * 3, x = lx + Math.cos(a) * (8 + m * 3), y = ly + 9 + Math.sin(a * 1.4) * 6;
      faPx(q, x, y, '#d8ccb8'); if (Math.sin(t * 28 + m + i) > 0) faPx(q, x + 1, y, '#9a8c7a');
    }
  },
  glow(g, t) {
    const F = FIELDS.abbey;
    for (const [i, L] of (F.lamps || []).entries()) if (i % 2 === 0) faBlob(g, L.x, L.y, L.s ? 4 : 7, [255, 186, 104], (L.s ? 0.1 : 0.15) * faFlick(t, i));
    for (const [i, [x, y]] of (F.candles || []).entries()) faBlob(g, x, y, 9, [255, 180, 96], 0.22 * faFlick(t, i * 2.3));
    for (const [i, [lx, ly]] of (F.great || []).entries()) { faBlob(g, lx, ly + 9, 30, [255, 170, 80], 0.26 * faFlick(t, 7 + i)); faBlob(g, lx, ly + 9, 10, [255, 220, 150], 0.35 * faFlick(t, 7 + i)); }
    for (const [wx, col, s] of [[150, [255, 100, 140], 0], [320, [255, 206, 110], 1], [490, [100, 140, 255], 2]]) {
      faBlob(g, wx, 140, 44, col, 0.12 + 0.03 * Math.sin(t * 0.5 + s * 2));
      // the coloured light falling out of the window and down onto the floor before it
      const a = 0.07 + 0.02 * Math.sin(t * 0.4 + s * 2), c = col.join(',');
      const gr = g.createLinearGradient(wx, 120, wx + 20, 250); gr.addColorStop(0, `rgba(${c},${a.toFixed(3)})`); gr.addColorStop(0.7, `rgba(${c},${(a * 0.6).toFixed(3)})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(wx - 18, 110); g.lineTo(wx + 18, 110); g.lineTo(wx + 70, 258); g.lineTo(wx - 34, 258); g.closePath(); g.fill();
    }
    // the moonlight coming down through the open roof, and the moon itself
    const ma = 0.05 + 0.01 * Math.sin(t * 0.3);
    const mg = g.createLinearGradient(120, 0, 330, 300); mg.addColorStop(0, `rgba(170,190,255,${ma.toFixed(3)})`); mg.addColorStop(1, 'rgba(170,190,255,0)');
    g.globalAlpha = 1; g.fillStyle = mg; g.beginPath(); g.moveTo(130, 20); g.lineTo(330, 20); g.lineTo(560, 330); g.lineTo(200, 330); g.closePath(); g.fill();
    faBlob(g, 116, 14, 34, [190, 205, 255], 0.22);
    faBlob(g, 470, 30, 30, [255, 100, 90], 0.12 + 0.05 * Math.sin(t * 1.1));
  },
};

// ================================================================ Hollowdeep Mine
// One idea: a cavern in an old mine, lit by glowing crystal veins and one hanging lamp.
// Light: no sky and no wound. Almost no light from anywhere but the lights in the scene: the near-black blue of
// the cave, the teal of the crystal clusters (two big ones low on either side, small ones high in the walls and on
// the floor at the corners), and the one warm oil lamp hung over the mine's mouth. Each lights only what is near it,
// so the rock is modelled teal on one side and warm on the other, and everything else falls away to the dark.

// A crystal: a six-sided prism with a pointed tip, leaning, seen from the front: three faces each with its own
// normal, a bright edge where two faces meet, and a glowing core that is its own light
function flaCrystal(x, base, h, w, lean, R, o = {}) {
  const tipH = Math.max(3, Math.round(w * 1.6));
  for (let j = 0; j < h; j++) {
    const yy = base - j, cx = x + lean * j, inTip = j > h - tipH, ww = inTip ? w * (h - j) / tipH : w;
    for (let i = Math.floor(-ww); i <= Math.ceil(ww); i++) {
      if (Math.abs(i) > ww + 0.3) continue;
      const f = i / Math.max(0.6, ww), face = f < -0.34 ? 0 : f > 0.34 ? 2 : 1;
      let n = face === 0 ? [-0.85, 0.05, 0.52] : face === 2 ? [0.85, 0.05, 0.52] : [0, 0.05, 1];
      if (inTip) n = [n[0] * 0.8, 0.7, n[2] * 0.7];
      const edge = (Math.abs(f + 0.34) < 0.17 || Math.abs(f - 0.34) < 0.17) && ww > 1.5;
      const core = Math.abs(i) <= 0 && j > 2 && j < h - tipH * 0.6;
      const X = Math.round(cx + i);
      if (core && hash2(X, yy >> 1, 2201) < 0.75) { FL.put(X, yy, PK(j < h * 0.6 ? '#c8fff4' : '#8af0e4')); continue; }
      const fb = face === 1 ? 0.3 : (face === 2) === ((o.lit ?? 1) > 0) ? 1.3 : -1.1;
      FL.px(X, yy, R, flaN(n), { bias: (o.bias ?? 1.0) + fb + (edge ? 1.0 : 0) + (inTip && face !== 0 ? 0.6 : 0) + (j < 2 ? -1.5 : 0), depth: o.depth });
    }
  }
}
// a cluster of crystals fanning out from one root, longest in the middle
function flaCluster(x, base, n, size, R, seed, o = {}) {
  const list = [];
  for (let k = 0; k < n; k++) {
    const u = n > 1 ? k / (n - 1) - 0.5 : 0, h = size * (1 - Math.abs(u) * 0.9) * (0.7 + 0.5 * hash2(k, seed, 2203));
    list.push([x + u * size * 0.7 + (hash2(k, seed, 2205) - 0.5) * 4, base + Math.abs(u) * 3, Math.round(h), Math.max(1.5, size * 0.09 * (0.8 + 0.5 * hash2(seed, k, 2207))), u * 0.9 + (hash2(k, seed, 2209) - 0.5) * 0.2]);
  }
  list.sort((p, q) => p[2] - q[2]);
  for (const [cx, b, h, w, l] of list) flaCrystal(cx, b, h, w, l, R, o);
  // the root: broken rock glittering with small points of crystal
  for (let i = -size * 0.45; i <= size * 0.45; i++) if (hash2(Math.round(i), seed, 2211) < 0.35) FL.put(x + i, base + 1 + Math.floor(hash2(seed, Math.round(i), 2213) * 2), PK('#6ae0d4'));
}

// a squared timber: a front face with grain and knots, bevelled edges, lit by whatever is near
function flaTimber(x0, y0, w, h, R, o = {}) {
  const vert = h > w, s = o.seed || 1;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const a = vert ? (x - x0) / (w - 1) * 2 - 1 : (y - y0) / (h - 1) * 2 - 1, along = vert ? y : x, across = vert ? x - x0 : y - y0;
    const n = vert ? flaN([a * 0.75, 0, 1]) : flaN([0, -a * 0.8, 1]);
    const grain = Math.sin(along * 0.18 + across * 1.9 + hash2(across, s, 2215) * 5) * 0.5 + (hash2(across, Math.floor(along / 7), 2217 + s) - 0.5) * 0.6;
    const knot = Math.hypot((vert ? across - w / 2 : along % 37 - 18) * 0.8, (vert ? along % 41 - 20 : across - h / 2)) < 1.6 && hash2(Math.floor(along / 40), s, 2219) < 0.6;
    FL.px(x, y, R, n, { bias: grain * 0.7 + (knot ? -1.6 : 0) + (Math.abs(a) > 0.8 ? -0.5 : 0), ao: o.aoAt ? o.aoAt(x, y) : 0, depth: o.depth });
  }
}

FIELDS.mine = {
  name: 'Hollowdeep Mine', sun: { x: 320, y: 84 }, sunCol: [255, 180, 100], amb: [0.3, 0.38, 0.46],
  lit: {
    key: { dir: [0.1, 0.9, 0.3], col: [60, 80, 120], k: 0.3 },
    sky: [30, 36, 62], ground: [12, 12, 20], amb: 1.0, tint: 0.62,
    haze: [5, 6, 12], shadowCol: [4, 6, 12], shadowA: 0.7, shadowFrom: [320, 84],
    points: [
      // the oil lamp over the mine's mouth (its floor pool reaching the fighters)
      { x: 320, y: 84, fy: 214, r: 180, col: [255, 178, 100], k: 1.6, z: 16, flame: true, pool: false },
      // (a point high above: only the floor sees it) the lamp's pool on the floor where the fighters stand
      { x: 320, y: -400, fy: 268, r: 280, col: [255, 184, 110], k: 1.55, z: 20, pool: false, stage: false },
      // the two great clusters low on either side
      { x: 70, y: 166, fy: 218, r: 190, col: [90, 230, 220], k: 2.2, z: 18, pool: false },
      { x: 574, y: 160, fy: 218, r: 190, col: [90, 230, 220], k: 2.2, z: 18, pool: false },
      // small clusters high in the walls
      { x: 168, y: 56, r: 96, col: [90, 230, 220], k: 1.5, z: 10, pool: false, stage: false },
      { x: 466, y: 44, r: 96, col: [90, 230, 220], k: 1.5, z: 10, pool: false, stage: false },
      { x: 612, y: 92, r: 60, col: [90, 230, 220], k: 0.9, z: 10, pool: false, stage: false },
      // and on the floor at the front corners
      { x: 24, y: 254, fy: 262, r: 100, col: [90, 230, 220], k: 1.3, z: 14, pool: false },
      { x: 614, y: 262, fy: 270, r: 100, col: [90, 230, 220], k: 1.3, z: 14, pool: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.mine;
    flMats(); FL.begin(c, F.lit); flaInstall();
    const ROCK = matGet('mnRock', '#4e4a5e', { shadow: '#120c20', light: '#f0f4e8', sat: 0.55 }), ROCK2 = matGet('mnRock2', '#5a5048', { shadow: '#140c1a', light: '#fff0d8' });
    const CRYS = matGet('mnCrystal', '#2aa8a0', { cold: true, shadow: '#0a3040', glow: 0.6 }), WOOD = matGet('mnWood', '#9a6c46', { shadow: '#2a1428', light: '#ffe8c8' });
    const WOODD = matGet('mnWoodD', '#74523a', { shadow: '#1e0e20' }), IRON = matGet('mnIron', '#6a6a7c', { cold: true, glow: 0.55, shadow: '#14142a' });
    const GRAV = matGet('mnGravel', '#5a5462', { shadow: '#120c1e', light: '#f4f0e0' }), GRAV2 = matGet('mnGravel2', '#4a4656', { shadow: '#0e0a1a' });
    const ROPE = matGet('mnRope', '#b0946a', { shadow: '#2a1a1a' });

    // ---- the cave: one lumpy rock surface all round, its sides turned toward the middle and its roof turned down,
    // banded with the old strata; each pixel's normal from the lumps, so every light models it
    const hgt = (x, y) => flaNoise(x / 46, y / 34, 2221) * 1.0 + flaNoise(x / 15, y / 11, 2223) * 0.5 + flaNoise(x / 6, y / 4.5, 2225) * 0.16
      + 0.12 * Math.sin(y * 0.22 + flaNoise(x / 30, y / 30, 2227) * 4);
    const mouth = (x, y) => y > 104 && Math.abs(x - 320) < 58 && !(y < 132 && Math.hypot((x - 320) / 58, (y - 132) / 28) > 1);
    for (let y = -c.M; y < 199; y++) for (let x = -c.M; x < AW + c.M; x++) {
      if (mouth(x, y)) continue;
      const hx = (hgt(x + 1, y) - hgt(x - 1, y)) * 13, hy = (hgt(x, y + 1) - hgt(x, y - 1)) * 13;
      const side = clamp((x - 320) / 320, -1, 1), roof = clamp((90 - y) / 100, 0, 1);
      const n = flaN([-hx - side * Math.abs(side) * 0.7, hy - roof * 0.8, 1]);
      const strat = Math.sin(y * 0.22 + flaNoise(x / 30, y / 30, 2227) * 4) > 0.93 && flaNoise(x / 20, y / 6, 2283) > 0.45;
      const crev = hgt(x, y) < 0.42 ? (0.42 - hgt(x, y)) * 3 : 0;
      FL.px(x, y, strat ? ROCK2 : ROCK, n, { noMark: true, ao: clamp(crev, 0, 0.9) + roof * 0.3, depth: Math.max(0, 0.5 - Math.abs(x - 320) / 300) * (y > 60 ? 0.6 : 0.3) });
    }
    // veins of crystal through the rock, running from the clusters, and flecks of ore
    const vein = (x0, y0, dir, len, seed) => { let x = x0, y = y0; for (let i = 0; i < len; i++) { const a = dir + (flaNoise(i / 9, seed, 2229) - 0.5) * 2.2; x += Math.cos(a); y += Math.sin(a) * 0.8; if (hash2(i, seed, 2237) < 0.25) continue; FL.put(x, y, PK(hash2(i, seed, 2231) < 0.12 ? '#a8fff0' : hash2(i, seed, 2239) < 0.5 ? '#2a8a84' : '#1e6466')); } };
    vein(96, 150, -0.5, 34, 1); vein(46, 156, -2.6, 28, 2); vein(548, 146, -2.7, 34, 4); vein(600, 140, -0.4, 26, 5); vein(180, 60, 0.1, 22, 6); vein(454, 48, 3.0, 24, 7);
    for (let i = 0; i < 90; i++) { const x = Math.floor(hash2(i, 1, 2235) * AW), y = Math.floor(hash2(i, 2, 2235) * 190); if (mouth(x, y) || hgt(x, y) < 0.55) continue; FL.put(x, y, PK(hash2(i, 3, 2235) < 0.5 ? '#c8a050' : '#8a7a5a')); }

    // ---- the mine's mouth: the tunnel going back into the dark, its timber sets getting smaller, the rails running
    // in to a point
    const VP = [320, 146];
    for (let y = 104; y < 199; y++) for (let x = 262; x < 379; x++) {
      if (!mouth(x, y)) continue;
      const d = Math.hypot((x - VP[0]) / 58, (y - VP[1]) / 52);
      put(x, y, PK(bayer(x, y) < d * 0.9 - 0.2 ? (d > 0.75 ? '#1a1620' : '#100e16') : '#060509'));
    }
    // the sets inside, far to near: each a lit frame, darker as it goes back
    for (const s of [0.28, 0.42, 0.6, 0.8]) {
      const w = 112 * s, h = 92 * s, x0 = Math.round(VP[0] - w / 2), yB = Math.round(VP[1] + (198 - VP[1]) * s), yT = yB - Math.round(h), tw = Math.max(2, Math.round(7 * s));
      const dp = 1 - s;
      flaTimber(x0, yT, tw, yB - yT, WOODD, { depth: dp, seed: 3 }); flaTimber(x0 + Math.round(w) - tw, yT, tw, yB - yT, WOODD, { depth: dp, seed: 4 });
      flaTimber(x0 - 1, yT - tw, Math.round(w) + 2, tw, WOODD, { depth: dp, seed: 5 });
    }
    // the rails and sleepers running in
    for (let y = VP[1] + 6; y < 199; y++) {
      const s = (y - VP[1]) / (198 - VP[1]), half = 22 * s;
      if (Math.floor(Math.log(s) * 9) % 2 === 0) for (let x = Math.round(VP[0] - half - 5 * s); x <= VP[0] + half + 5 * s; x++) FL.px(x, y, WOODD, [0, 1, 0.3], { depth: 1 - s, bias: -0.5 });
      for (const sd of [-1, 1]) { FL.px(Math.round(VP[0] + sd * half), y, IRON, [0, 1, 0.4], { depth: 1 - s, bias: 1 }); }
    }
    // the great frame round the mouth: two posts, a lintel, knee braces, wedges
    flaTimber(250, 98, 10, 100, WOOD, { seed: 11 }); flaTimber(380, 98, 10, 100, WOOD, { seed: 12 });
    flaTimber(242, 90, 156, 10, WOOD, { seed: 13 });
    flaBeam(262, 120, 280, 102, 5, WOOD, { seed: 14 }); flaBeam(378, 120, 360, 102, 5, WOOD, { seed: 15 });
    for (const x of [250, 380]) for (let i = 0; i < 3; i++) FL.px(x + 3 + i, 100, WOODD, [0, 1, 0.4], { bias: 1 });
    for (const x of [255, 385]) for (let j = 0; j < 2; j++) FL.px(x, 108 + j * 50, IRON, [0, 0.5, 1], { bias: 1.4 });          // spikes
    // the hook the lamp hangs from (the lamp and its chain swing in the moving layer)
    for (let j = 0; j < 4; j++) FL.px(320, -8 + j, IRON, [0, 0, 1], {});

    // ---- props along the walls: posts with cap beams, braced
    for (const [x0, cap] of [[124, 76], [486, 78]]) {
      // lagging: boards wedged behind the set, holding the rock back
      for (let k = 0; k < 7; k++) flaTimber(x0 + 6, cap + 8 + k * 7, 36, 6, WOODD, { seed: x0 + 20 + k, aoAt: (x, y) => (y - cap - 8) / 60 * 0.5 });
      flaTimber(x0, cap + 6, 8, 198 - cap - 6, WOOD, { seed: x0 }); flaTimber(x0 + 40, cap + 6, 8, 198 - cap - 6, WOOD, { seed: x0 + 1 });
      flaTimber(x0 - 6, cap, 60, 8, WOOD, { seed: x0 + 2 });
      for (let k = 0; k < 3; k++) flaTimber(x0 + 2 + k * 16, cap - 5, 9, 5, WOODD, { seed: x0 + 9 + k });          // wedges driven into the rock
      for (const sx of [x0 + 2, x0 + 42]) FL.px(sx, cap + 3, IRON, [0, 0.5, 1], { bias: 1.4 });
    }
    // ---- the winch on the left: an A-frame, a drum wound with rope, the crank
    { const wx = 206, wy = 156;
      flaTimber(wx - 21, wy - 14, 5, 198 - wy + 14, WOOD, { seed: 21 }); flaTimber(wx + 17, wy - 14, 5, 198 - wy + 14, WOOD, { seed: 22 });
      flaTimber(wx - 25, 192, 52, 6, WOODD, { seed: 23 });
      flaBeam(wx - 19, 190, wx - 5, 170, 3, WOODD, { seed: 24 }); flaBeam(wx + 19, 190, wx + 5, 170, 3, WOODD, { seed: 25 });
      for (let y = wy - 9; y <= wy + 9; y++) for (let x = wx - 16; x <= wx + 16; x++) {
        const v = (y - wy) / 9.5, n = flaN([0, -v, Math.sqrt(Math.max(0.05, 1 - v * v))]);
        const rope = Math.abs(x - wx) < 13, cord = (x + Math.round(v * 3)) % 3 === 0;
        FL.px(x, y, rope ? ROPE : WOOD, n, { bias: rope ? (cord ? -0.9 : 0.4) : -0.3, ao: Math.abs(v) > 0.85 ? 0.3 : 0 });
      }
      for (const sd of [-1, 1]) for (let y = wy - 11; y <= wy + 11; y++) for (let k = 0; k < 2; k++) { const v = (y - wy) / 11.5; FL.px(wx + sd * (14 + k), y, IRON, flaN([sd * 0.3, -v, Math.sqrt(Math.max(0.05, 1 - v * v))]), { bias: 0.3 }); }
      for (let i = 0; i < 10; i++) FL.px(wx + 22 + i, wy - Math.round(i * 0.6), IRON, [0, 1, 0.5], { bias: 0.5 });
      for (let j = 0; j < 6; j++) { FL.px(wx + 32, wy - 9 + j, WOOD, [0.6, 0, 1], { bias: 1 }); FL.px(wx + 33, wy - 9 + j, WOOD, [0.9, 0, 0.5], { bias: 0.3 }); }
      // the rope runs from the drum up to a pulley on the cap beam, and hangs down
      for (let t = 0; t < 1; t += 0.01) FL.px(wx - 11 + t * (153 - wx + 11), wy - 9 + t * (88 - wy + 9), ROPE, [0, 0, 1], { bias: 0 });
      for (let a = 0; a < 20; a++) { const an = a / 20 * Math.PI * 2; FL.px(150 + Math.cos(an) * 3, 88 + Math.sin(an) * 3, IRON, [Math.cos(an), -Math.sin(an), 0.6], { bias: 0.4 }); }
      for (let y = 90; y < 168; y++) FL.px(147 + Math.round(Math.sin(y * 0.05) * 1), y, ROPE, [0.3, 0, 1], { bias: y % 3 === 0 ? -0.6 : 0.3 });
      for (let j = 0; j < 4; j++) FL.px(147 + (j % 2 ? 1 : -1), 168 + j, ROPE, [0, 0, 1], { bias: -0.5 });          // the frayed end
    }
    // ---- the broken cart on the right: planked body on its iron frame, tipped down where a wheel broke off, ore
    // spilled; the lost wheel lies flat beside it
    { const bx = 458, by = 170, bw = 44, bh = 20, tilt = 0.1;
      for (let x = bx; x < bx + bw; x++) {
        const dy = Math.round((x - bx) * tilt);
        for (let y = by; y < by + bh; y++) {
          const ry = y - by, plank = ry % 6 === 5, band = (x - bx) % 15 < 2 || ry < 2 || ry > bh - 3;
          const n = flaN([x - bx < 2 ? -0.7 : bx + bw - x < 2 ? 0.7 : 0, ry < 1 ? 0.8 : 0, 1]);
          FL.px(x, y + dy, band ? IRON : WOOD, n, { bias: band ? 0.4 : plank ? -1.2 : (hash2(x >> 2, ry, 2241) - 0.5) * 0.8, ao: ry > bh - 4 ? 0.3 : 0 });
        }
        // the ore heaped above the rim
        const heap = Math.round(5 * Math.sin(Math.PI * (x - bx) / bw) + hash2(x, 1, 2243) * 2);
        for (let j = 1; j <= heap; j++) { const yy = by + dy - j; const gl = hash2(x, j, 2245); FL.px(x, yy, ROCK, flaN([(hash2(x >> 1, j, 2247) - 0.5), 0.8, 0.5]), { bias: j === heap ? 0.8 : 0 }); if (gl < 0.07) FL.put(x, yy, PK('#6ae0d4')); else if (gl < 0.12) FL.put(x, yy, PK('#e8c060')); }
      }
      const wheel = (cx, cy, rx, ry) => { for (let a = 0; a < 80; a++) { const an = a / 80 * Math.PI * 2; for (let k = 0; k < 2; k++) FL.px(cx + Math.cos(an) * (rx - k), cy + Math.sin(an) * (ry - k * ry / rx), IRON, flaN([Math.cos(an) * 0.6, -Math.sin(an) * 0.6, 0.7]), { bias: 0.3 }); } for (let a = 0; a < 6; a++) { const an = a / 6 * Math.PI; for (let r = -rx; r <= rx; r++) FL.px(cx + Math.cos(an) * r, cy + Math.sin(an) * r * ry / rx, IRON, [0, 0.4, 1], { bias: -0.3 }); } };
      wheel(bx + 9, by + bh + 2, 6, 6);
      wheel(bx + bw + 12, 196, 8, 2.5);          // the lost wheel, lying flat
      for (let x = bx + 4; x < bx + bw - 2; x++) FL.px(x, by + bh + Math.round((x - bx) * tilt) + 1, IRON, [0, -0.6, 1], { bias: -1 });
    }
    // ---- boulders heaped at the foot of the walls, where the crystals grow out of them
    for (const [x, y, rx, ry, sd] of [[24, 184, 30, 18, 1], [112, 190, 18, 10, 2], [-4, 160, 20, 26, 3], [612, 180, 34, 22, 4], [540, 190, 16, 9, 5], [648, 150, 22, 30, 6], [232, 194, 12, 6, 7], [404, 194, 10, 5, 8]]) flRock(x, y, rx, ry, ROCK, { seed: sd * 7, lumps: 0.7, ao: 1 });
    // ---- the crystal clusters on the walls: two big ones low on either side, three small ones high up
    flaCluster(70, 196, 7, 64, CRYS, 1, { lit: 1 }); flaCluster(108, 190, 4, 30, CRYS, 2, { lit: 1 }); flaCluster(34, 192, 4, 34, CRYS, 3, { lit: 1 });
    flaCluster(572, 194, 7, 58, CRYS, 4, { lit: -1 }); flaCluster(612, 190, 4, 36, CRYS, 5, { lit: -1 }); flaCluster(540, 196, 3, 24, CRYS, 6, { lit: -1 });
    flaCluster(168, 62, 4, 22, CRYS, 7, { bias: 0.6, lit: 1 }); flaCluster(466, 50, 5, 24, CRYS, 8, { bias: 0.6, lit: -1 }); flaCluster(614, 100, 3, 16, CRYS, 9, { bias: 0.6, lit: -1 });
    // the crystals' light catching every edge near them, and the lamp's on the timbers' edges
    flRim([70, 160], [140, 255, 236], 0.6, { fade: 130, y1: 199 }); flRim([574, 156], [140, 255, 236], 0.6, { fade: 130, y1: 199 });
    flRim([320, 84], [255, 200, 130], 0.5, { fade: 120, y1: 199 });

    // ---- the floor: rough slabs of rock in perspective, gravel in the cracks between them; quieter in the middle
    // packed dirt and grit rolling gently, with flat slabs of rock bedded in it (more toward the edges, few where the
    // fighters stand), and loose stones
    const cellPt = (i, j) => [i + 0.2 + 0.6 * hash2(i, j, 2251), j + 0.2 + 0.6 * hash2(i, j, 2253)];
    const RAIL0 = 6, RAIL1 = 19;
    flFloor((u, v, x, y, sc) => {
      const mid = 1 - clamp(Math.hypot((x - 320) / 240, (y - FIGHT_Y) / 64), 0, 1);
      const U = u / 40, V = v / 15, iu = Math.floor(U), iv = Math.floor(V);
      let d1 = 1e9, d2 = 1e9, id = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const [px, py] = cellPt(iu + a, iv + b), d = Math.hypot((U - px) * 40, (V - py) * 15); if (d < d1) { d2 = d1; d1 = d; id = (iu + a) * 31 + (iv + b) * 17; } else if (d < d2) d2 = d; }
      const edge = (d2 - d1) / 2 + (flaNoise(u / 3, v / 2, 2273) - 0.5) * 1.6, jw = 1.1 / sc;
      const slab = hash2(id, 9, 2275) < 0.75 - mid * 0.55 && edge > jw;
      // the dirt's gentle rolls (normals from a soft height), its grit
      const h = (q, r) => flaNoise(q / 22, r / 9, 2277) + flaNoise(q / 7, r / 3, 2279) * 0.3;
      const nd = flaN([-(h(u + 1, v) - h(u - 1, v)) * 2.2, 1, 0.3 + (h(u, v + 1) - h(u, v - 1)) * 2.2]);
      const peb = hash2(Math.floor(u * 1.3), Math.floor(v * 1.8), 2255);
      if (!slab) {
        if (edge < jw * (1.5 - mid) && hash2(id, 9, 2275) < 0.75 - mid * 0.55) return { R: GRAV2, n: [0, 1, 0.25], bias: -1.6 + mid * 1.2, ao: 0.4 * (1 - mid) };          // the crack round a slab
        const grit = peb < 0.035 * (1 - mid * 0.6) ? 1 : peb > 0.975 ? -1 : 0;
        return { R: GRAV2, n: nd, bias: grit * 1.2 + mid * 0.5 + (flaNoise(u / 9, v / 4, 2281) - 0.5) * 0.8 };
      }
      const tilt = 0.4 - mid * 0.25, bev = edge < jw * 3 ? 0.35 : 0;
      const n = flaN([(hash2(id, 2, 2261) - 0.5) * tilt, 1, 0.3 + (hash2(id, 3, 2261) - 0.5) * tilt + bev]);
      return { R: GRAV, n, bias: (hash2(id, 4, 2263) - 0.5) * 0.6 + mid * 0.4 + (peb > 0.97 ? -1 : 0), ao: 0 };
    }, { far: 0.55, near: 1.5 });
    // the rails crossing behind the fighters: sleepers, then the two rails, lit along their tops
    flFloor((u, v, x, y, sc) => {
      if (v < RAIL0 - 3 || v > RAIL1 + 3) return null;
      const rail = Math.abs(v - RAIL0) < 0.9 || Math.abs(v - RAIL1) < 0.9, sl = ((u % 16) + 16) % 16 < 6;
      if (rail) return { R: IRON, n: v % 1 < 0.5 || Math.abs(v - RAIL0) < 0.5 || Math.abs(v - RAIL1) < 0.5 ? [0, 1, 0.3] : [0, 0, 1], bias: 1.1 };
      if (sl) return { R: WOODD, n: [0, 1, rv(v)], bias: (hash2(Math.floor(u / 16), 1, 2265) - 0.5) * 1 + (Math.abs(v - (RAIL0 + RAIL1) / 2) > 7.5 ? -0.8 : 0) };
      return null;
      function rv(v) { return v < RAIL0 - 2 ? 0.8 : 0.3; }
    }, { far: 0.55, near: 1.5 });
    // the rails' shadows on the sleepers under them
    // ---- puddles in hollows of the floor, holding the crystals' light
    const PUD = [[84, 228, 36, 6], [560, 230, 38, 6], [190, 342, 34, 7], [470, 348, 40, 8]];
    for (const [px, py, rx, ry] of PUD) {
      const inP = (x, y) => Math.hypot((x - px) / rx, (y - py) / ry) + (flaNoise(x / 5, y / 3, px) - 0.5) * 0.3 < 1;
      flReflect(FLOOR_TOP, py - ry - 2, py + ry + 3, { a: 0.9, ripple: 0.6, tint: [20, 40, 60], fade: 400, squash: 1, mask: inP, x0: px - rx - 4, x1: px + rx + 5 });
      for (let x = px - rx - 4; x <= px + rx + 4; x++) for (let y = py - ry - 3; y <= py + ry + 3; y++) {
        if (inP(x, y) && !inP(x, y - 1)) put(x, y, PK('#1a1a26'));
        else if (inP(x, y) && !inP(x, y + 1)) put(x, y, PK('#6a7a88'));
      }
    }
    // ---- on the floor: the corner crystals, ore lumps, a dropped pickaxe, a lantern hook, loose stones
    const ORE = [[128, 232, 4, 2.5], [138, 236, 2.5, 1.8], [512, 246, 5, 3], [36, 296, 6, 4], [600, 314, 5, 3], [52, 252, 3, 2], [70, 330, 4, 3], [580, 344, 6, 4], [8, 236, 5, 3], [618, 236, 4, 2.5], [276, 222, 3, 2], [388, 224, 3.5, 2.2]];
    for (const [x, y, rx, ry] of ORE) { fieldPool(c, x + 1, y + ry, rx * 1.4, ry * 0.7, [4, 6, 12], 0.7); flShadow(x - rx, x + rx, y + ry, rx * 2.5, 0.7); }
    // ---- shadows from the props, fanned away from the lamp
    flShadow(124, 132, 197, 60, 0.8); flShadow(164, 172, 197, 60, 0.8); flShadow(486, 494, 197, 60, 0.8); flShadow(526, 534, 197, 60, 0.8); flShadow(250, 260, 197, 40, 0.6); flShadow(380, 390, 197, 40, 0.6);
    flShadow(184, 230, 197, 30, 0.6); flShadow(458, 502, 197, 34, 0.8);
    flShadowsApply();
    for (const [x, y, rx, ry] of ORE) {
      flRock(x, y, rx, ry, ROCK2, { seed: x * 3 + y, lumps: 0.7 });
      for (let k = 0; k < 3; k++) if (hash2(x, k, 2267) < 0.7) FL.put(x + Math.round((hash2(k, x, 2269) - 0.5) * rx * 1.2), y + Math.round((hash2(y, k, 2269) - 0.5) * ry), PK(hash2(x, y + k, 2271) < 0.5 ? '#e8c060' : '#8af0e0'));
    }
    // the pickaxe, dropped on the floor: an ash handle, its iron head curved, one point dug into the dirt
    { const x0 = 222, y0 = 228;
      fieldPool(c, x0 + 14, y0 + 3, 18, 3, [4, 6, 12], 0.7);
      for (let i = 0; i < 30; i++) { const x = x0 + i, y = y0 - Math.round(i * 0.22); FL.px(x, y, WOOD, [0, 1, 0.5], { bias: 1 }); FL.px(x, y + 1, WOOD, [0, -0.3, 1], { bias: -0.4 }); }
      for (let k = -8; k <= 8; k++) { const x = x0 + 30 + Math.round(k * 0.35), y = y0 - 7 + k - Math.round(Math.abs(k) * 0.0) ; const w = Math.abs(k) < 2 ? 3 : 2; for (let q = 0; q < w; q++) FL.px(x + q, y + Math.round(Math.abs(k) * 0.25), IRON, flaN([q ? 0.7 : -0.3, 0.6, 0.7]), { bias: q === 0 ? 1.2 : -0.2 }); }
    }
    flaCluster(22, 262, 5, 30, CRYS, 10, { lit: 1 }); flaCluster(616, 272, 5, 32, CRYS, 11, { lit: -1 });
    flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mine');
    S.bg = c.done(); S.front = fieldFront(c, 'rock');
  },
};

// The mine's moving layers: the lamp swinging on its chain (its light with it), the crystals breathing, water
// dripping from the roof into the puddles, dust in the lamp's light, a glint now and then running up a crystal
FLA_ANIM.mine = {
  lamp(t) { const a = Math.sin(t * 1.15) * 0.12 + Math.sin(t * 0.43) * 0.04, L = 92; return { x: 320 + Math.sin(a) * L, y: -8 + Math.cos(a) * L, a }; },
  tick(t) {
    const p = this.lamp(t);
    if (Stage.lanterns && Stage.lanterns[0]) { Stage.lanterns[0].x = p.x; Stage.lanterns[0].y = p.y - 6; }
    if (Light.extra) Light.extra.forEach((l, i) => { if (l.a0 === undefined) l.a0 = l.a; l.a = l.a0 * (0.82 + 0.18 * Math.sin(t * 0.9 + i * 1.7)); });
  },
  back(q, t) {
    const p = this.lamp(t);
    for (let i = 0; i < 92; i++) if (i % 3) faPx(q, 320 + Math.sin(p.a) * i, -8 + Math.cos(p.a) * i, i % 3 === 1 ? '#5a5260' : '#2a2632');
    const LAMP = ['...h...', '..iii..', '.iiiii.', '.igGgi.', 'igGWGgi', 'igGWGgi', 'igGGGgi', '.igGgi.', '.iiiii.', '..iii..'];
    const C = { h: '#3a3442', i: '#2a2232', g: '#c97c34', G: '#f0b860', W: faFlick(t, 9) > 0.95 ? '#fff8e0' : '#ffe0a0' };
    LAMP.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) faPx(q, p.x - 3 + i, p.y - 5 + j, C[ch]); }));
    faPx(q, p.x - 3, p.y - 1, '#e8a868');          // the iron's edge lit by its own flame
    // drips from the roof into the puddles
    for (const [i, [sx, fall]] of [[84, 228], [560, 230], [190, 342], [470, 348], [262, 200]].entries()) {
      const cyc = 2.4 + i * 0.37, ph = (t + i * 0.9) % cyc;
      if (ph < 1) { const y = -4 + ph * ph * (fall + 4); faPx(q, sx, y, '#a8f0f0'); faPx(q, sx, y - 1, '#4a8a96'); }
      else if (ph < 1.45) { const r = (ph - 1) / 0.45 * 7; for (let a = 0; a < 14; a++) faPx(q, sx + Math.cos(a / 14 * Math.PI * 2) * r, fall + Math.sin(a / 14 * Math.PI * 2) * r * 0.25, ph < 1.2 ? '#a8e8e8' : '#4a8a96'); }
    }
    // dust turning in the lamp's light
    for (let i = 0; i < 20; i++) {
      const u = (hash2(i, 1, 2281) + t * 0.01) % 1, x = p.x + (hash2(i, 2, 2281) - 0.5) * 100 + Math.sin(t * 0.5 + i) * 6, y = p.y + 8 + u * 100;
      if (Math.sin(t * 1.2 + i * 2.1) > 0.15) faPx(q, x, y, '#d8c8a0');
    }
    // glints running up the big crystals
    for (const [i, [x, b, h, l]] of [[70, 196, 60, 0], [572, 194, 54, 0], [108, 190, 26, 0.3], [612, 190, 30, 0.4]].entries()) {
      const ph = (t * 0.5 + i * 0.37) % 2.2; if (ph > 1) continue;
      const j = Math.round(ph * h * 0.85); faPx(q, x + l * j, b - j, '#ffffff'); faPx(q, x + l * j, b - j + 1, '#c8fff4');
    }
  },
  glow(g, t) {
    const p = this.lamp(t);
    faBlob(g, p.x, p.y, 40, [255, 170, 90], 0.22 * faFlick(t, 9)); faBlob(g, p.x, p.y, 12, [255, 220, 150], 0.4 * faFlick(t, 9));
    for (const [x, y, r, s] of [[70, 160, 46, 0], [574, 156, 44, 1], [168, 52, 20, 2], [466, 40, 22, 3], [612, 92, 16, 4], [24, 250, 28, 5], [614, 258, 28, 6], [108, 176, 20, 7], [34, 176, 20, 8]]) faBlob(g, x, y, r, [90, 230, 220], 0.13 + 0.06 * Math.sin(t * 0.9 + s * 1.7));
  },
};

flaInstall();
