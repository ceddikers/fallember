'use strict';
// PAIR AREAS, round two (v0.70.0, docs/plan/done/26-pair-scenes.md): the Cloud Sea (hero + archer: Sunfall) and the
// Flower Field (hero + healer: Dawnbreak). Fields like any other (FIELDS, FIELD_ANIM): painted once, moving parts
// drawn every frame.

const pf2Px = (c, x, y, rgb, d = 5) => c.put(x, y, packRGB(...rgb.map(v => Math.round(clamp(v + (bayer(x, y) - 0.5) * d, 0, 255)))));
function pf2Grad(S, t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mixRGB(hexRGB(S[i - 1][1]), hexRGB(S[i][1]), (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]));
  return hexRGB(S[S.length - 1][1]);
}
function pf2Empty(c) { const cv = document.createElement('canvas'); cv.width = c.W; cv.height = c.H; return cv; }

// ================================================================ The Cloud Sea (hero + archer: Sunfall)
// Above the clouds at dawn, on a floating ledge of rock. One idea: the sky is hers (open, far, all the way down) and
// the fire is his (the sun coming up out of the cloud). The cloud sea rolls out to the sun, lit gold on its tops and
// violet in its folds; small islands of rock float far off, one spilling a thread of waterfall that turns to mist.
// The ledge they stand on is grass and stone, its underside hanging into the cloud with roots trailing off it.
// Light: the sun, low and gold, from the right; everything rimmed on that side; the cloud tops glowing.
const CSEA = {
  horizon: 184, sun: [486, 176, 22],
  sky: [[0, '#141a46'], [0.3, '#24306a'], [0.55, '#4a4a8a'], [0.72, '#8a5e98'], [0.84, '#d4787a'], [0.93, '#f8a868'], [1, '#ffe2a0']],
  lit: [255, 222, 176], shade: [92, 70, 132], deep: [44, 34, 82],
};
// the ledge: its top edge, its front edge (where its face drops into the cloud), and its left end
const csTop = x => 252 + 4 * Math.sin(x * 0.03 + 1) + 2 * (flbNoise(x * 0.08, 0, 1601) - 0.5) * 2;
const csFront = x => 326 + 3 * Math.sin(x * 0.05) + 3 * (flbNoise(x * 0.06, 1, 1602) - 0.5) * 2;
const CSEA_LEFT = 92;
// (2026-12-22) The brightest paint held down, hue kept, all but the sun itself: the fight adds light and bloom on top, and the whole sky and the
// one they were fighting went to plain white.
function csHold(c) {
  const [sx, sy, sr] = CSEA.sun;
  for (let y = -c.M; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const i = (y + c.M) * c.W + x + c.M, v = c.P[i], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, m = Math.max(r, g, b); if (m <= 122 || (y < CSEA.horizon && Math.hypot(x - sx, y - sy) < sr)) continue;
    const s = (122 + (m - 122) * 0.36) / m; c.P[i] = packRGB(Math.round(r * s), Math.round(g * s), Math.round(b * s));
  }
}
function csSky(x, y) {
  const [sx, sy, sr] = CSEA.sun, d = Math.hypot(x - sx, (y - sy) * 1.3);
  let c = pf2Grad(CSEA.sky, y / CSEA.horizon);
  if (d < sr * 6) c = mixRGB(c, [255, 236, 190], 0.55 * Math.pow(1 - d / (sr * 6), 2.2));
  // long thin clouds lying across the sky, lit gold underneath
  const band = flbNoise(x * 0.006, y * 0.09, 1603), rows = y > 60 && y < 150 && band > 0.62;
  if (rows) c = mixRGB(c, y % 3 === 0 ? [255, 190, 150] : [150, 100, 150], 0.35 + 0.3 * (band - 0.62) / 0.38);
  if (y < 90 && hash2(x, y, 1604) > 0.9975) c = [230, 230, 255];          // the last stars
  return c;
}
FIELDS.cloudsea = {
  name: 'The Cloud Sea', sun: { x: CSEA.sun[0], y: CSEA.sun[1] }, sunCol: [255, 214, 160], amb: [0.78, 0.7, 0.74], lanterns: [],
  lights: [
    { x: CSEA.sun[0], y: CSEA.sun[1], r: 340, col: [255, 200, 140], a: 0.16 },
    { x: 380, y: 290, r: 260, ry: 0.4, col: [255, 190, 150], a: 0.08 },
  ],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), H0 = CSEA.horizon, [sx, sy, sr] = CSEA.sun;
    for (let y = -c.M; y < H0 + 4; y++) for (let x = -c.M; x < AW + c.M; x++) pf2Px(c, x, y, csSky(x, y), 6);
    // the sun, half sunk in the cloud: a white disc, gold at its edge
    for (let y = sy - sr; y <= sy + sr; y++) for (let x = sx - sr; x <= sx + sr; x++) { const d = Math.hypot(x - sx, y - sy); if (d < sr) pf2Px(c, x, y, d > sr - 2 ? [255, 214, 140] : [255, 250, 230], 3); }
    // the cloud sea: rows of billows from the far edge to the bottom, each lumpier and bigger than the last; lit on the
    // top (gold toward the sun), violet down its folds
    for (let k = 0; k < 16; k++) {
      const base = H0 + 2 + Math.pow(k / 15, 1.5) * (AH + 20 - H0), size = 3 + k * 2.2, seed = 1610 + k;
      for (let x = -c.M; x < AW + c.M; x++) {
        const lump = size * (0.55 + 0.45 * Math.abs(Math.sin(x / (size * 1.6) + k * 1.7))) * (0.7 + 0.3 * flbNoise(x * 0.02, k, seed));
        const top = Math.round(base - lump), bot = Math.round(base + size * 1.4), sunK = Math.max(0, 1 - Math.abs(x - sx) / 300);
        for (let y = top; y < bot; y++) {
          const u = (y - top) / Math.max(1, bot - top);
          let col = u < 0.12 ? mixRGB(CSEA.lit, [255, 250, 230], sunK * 0.6) : u < 0.4 ? mixRGB(CSEA.lit, CSEA.shade, (u - 0.12) / 0.28) : mixRGB(CSEA.shade, CSEA.deep, (u - 0.4) / 0.6);
          col = mixRGB(col, [255, 200, 150], 0.25 * sunK * (1 - u));
          col = mixRGB(col, pf2Grad(CSEA.sky, 1), 0.35 * (1 - k / 15));          // haze far off
          pf2Px(c, x, y, col, 7);
        }
      }
      // the sun's road across the near clouds: a broken gold streak
      if (k > 2) for (let x = sx - 30 - k * 4; x < sx + 30 + k * 4; x++) if (hash2(x >> 1, k, 1640) < 0.3) pf2Px(c, x, Math.round(base - size * 0.9), [255, 240, 200], 2);
    }
    // islands of rock floating far off, one with a thread of water falling from it into mist
    for (const [ix, iy, w, h, fall] of [[132, 138, 34, 26, true], [586, 112, 22, 16, false], [40, 92, 14, 10, false]]) {
      for (let y = iy - 4; y < iy + h; y++) for (let x = ix - w; x <= ix + w; x++) {
        const u = (y - iy) / h, half = w * (y < iy ? 1 - (iy - y) * 0.08 : Math.pow(1 - u, 0.8)) * (0.85 + 0.15 * hash2(y, ix, 1641));
        if (Math.abs(x - ix) > half) continue;
        const lit = x > ix + half * 0.4 ? 1 : 0;
        pf2Px(c, x, y, y < iy - 1 ? [92, 128, 70] : y < iy + 1 ? [180, 170, 120] : lit ? [140, 104, 120] : [64, 50, 86], 6);
      }
      if (fall) for (let y = iy + 2; y < iy + 60; y++) { const x = ix + 8 + Math.round(Math.sin(y * 0.2) * 0.6); pf2Px(c, x, y, y > iy + 40 ? [210, 200, 230] : [236, 240, 255], 4); if (y > iy + 44 && hash2(y, 1, 1642) < 0.5) pf2Px(c, x + (hash2(y, 2, 1642) - 0.5) * 8, y, [230, 220, 240], 4); }
    }
    // the ledge: grass on top, a stone lip at its front, and the face of the rock hanging down into the cloud
    for (let x = CSEA_LEFT - 30; x < AW + c.M; x++) {
      const end = x < CSEA_LEFT + 30 ? Math.pow(clamp((x - CSEA_LEFT + 30) / 60, 0, 1), 0.6) : 1;
      if (end <= 0) continue;
      const top = csTop(x) + (1 - end) * 30, fr = csFront(x) - (1 - end) * 10;
      for (let y = Math.round(top); y < fr; y++) {
        const u = (y - top) / (fr - top), grain = flbNoise(x * 0.12, y * 0.2, 1650), clump = flbNoise(x * 0.04, y * 0.09, 1652), blade = hash2(x, y >> 1, 1653);
        // grass in clumps and strokes: dark roots, lit tips catching the sun; worn patches of earth and stone
        let col = clump > 0.62 ? mixRGB([40, 62, 44], [58, 84, 50], grain) : mixRGB([56, 80, 52], [88, 110, 60], grain);
        if (blade > 0.8 && grain > 0.5) col = mixRGB(col, [150, 160, 84], 0.6);
        if (blade < 0.12) col = mixRGB(col, [24, 36, 32], 0.6);
        if (flbNoise(x * 0.03, y * 0.06, 1654) > 0.74) col = mixRGB([96, 78, 70], [128, 108, 90], grain);
        col = mixRGB(col, [200, 168, 104], 0.22 * (1 - u) * Math.max(0, (x - 200) / 440));          // the sun on the grass
        col = mixRGB(col, [70, 60, 110], 0.18 * u);          // the near grass in the ledge's own shade
        if (y - top < 1.5) col = [196, 196, 120];
        pf2Px(c, x, y, col, 8);
      }
      // the rock face, hanging: deepest under the middle, broken strata, the lit edge toward the sun
      const hang = (AH + c.M - fr) * end;
      for (let y = Math.round(fr); y < fr + hang; y++) {
        const u = (y - fr) / Math.max(1, hang), str = Math.floor((y + Math.sin(x * 0.05) * 4) / 5) % 3;
        let col = str === 0 ? [82, 62, 92] : str === 1 ? [62, 46, 74] : [72, 54, 82];
        if (y - fr < 2) col = [150, 128, 120];
        col = mixRGB(col, CSEA.deep, u * 0.6);
        pf2Px(c, x, y, col, 6);
      }
      // grass tufts and pale stones on the top
      if (hash2(x, 3, 1651) < 0.18) { const y = Math.round(top + hash2(x, 4, 1651) * (fr - top - 4)); for (let j = 0; j < 3; j++) pf2Px(c, x, y - j, j === 2 ? [220, 210, 130] : [120, 150, 70], 4); }
      if (hash2(x, 5, 1651) < 0.02) { const y = Math.round(top + 6 + hash2(x, 6, 1651) * (fr - top - 10)); for (let j = -2; j <= 2; j++) { pf2Px(c, x + j, y, [150, 140, 150], 4); pf2Px(c, x + j, y - 1, j > 0 ? [220, 210, 200] : [180, 170, 180], 4); } }
      // roots trailing off the underside
      if (hash2(x, 7, 1651) < 0.04) { const L = 10 + hash2(x, 8, 1651) * 30; for (let j = 0; j < L; j++) pf2Px(c, x + Math.round(Math.sin(j * 0.3 + x) * 1.2), Math.round(fr + 2 + j), [52, 38, 40], 3); }
    }
    csHold(c); S.bg = c.done(); S.front = pf2Empty(c);
  },
};
FIELD_ANIM.cloudsea = {
  back(q, t) {
    faSlide(q, faBand('csWisp', 900, 6, '#ffd0a8', 0.3, 31), 120, 6, t, 0.5);
    faSlide(q, faBand('csWisp2', 800, 5, '#c890b0', 0.35, 33), 96, -4, t, 0.45);
    faSlide(q, faBand('csSea', 1000, 8, '#ffe4c4', 0.4, 35), CSEA.horizon + 4, 3, t, 0.6);
    // birds far off, a little V each, wings going
    for (let i = 0; i < 5; i++) {
      const x = ((t * (8 + i * 2) + i * 140) % (AW + 80)) - 40, y = 70 + i * 9 + Math.sin(t * 0.7 + i) * 4, f = Math.floor(t * 6 + i) % 2;
      q.fillStyle = '#3a2c4a'; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillRect(Math.round(x) - 1, Math.round(y) - f, 1, 1); q.fillRect(Math.round(x) + 1, Math.round(y) - f, 1, 1);
    }
    // the mist where the waterfall ends
    for (let i = 0; i < 10; i++) { const k = (t * 0.6 + hash2(i, 1, 1661)) % 1; q.fillStyle = k < 0.5 ? '#f0ecff' : '#c8c0dc'; q.fillRect(Math.round(140 + (hash2(i, 2, 1661) - 0.5) * 14 + k * 6), Math.round(184 + k * 8), 1, 1); }
  },
  front(q, t) {
    faSlide(q, faBand('csFront', 1100, 14, '#f6e8f0', 0.5, 37), 334, 14, t, 0.55);
    faSlide(q, faBand('csFront2', 1000, 10, '#c8a8c8', 0.45, 39), 346, -10, t, 0.5);
    // motes in the sun
    for (let i = 0; i < 20; i++) { const x = (hash2(i, 1, 1663) * AW + t * 6) % AW, y = 150 + hash2(i, 2, 1663) * 150 + Math.sin(t + i) * 4; if (Math.sin(t * 2 + i) > 0.3) { q.fillStyle = '#fff4d0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  },
  glow(g, t) {
    faBlob(g, CSEA.sun[0], CSEA.sun[1], 90, [255, 190, 120], 0.15 + 0.02 * Math.sin(t * 0.8));
    faBlob(g, CSEA.sun[0], CSEA.sun[1] + 20, 200, [255, 150, 100], 0.05);
  },
};

// ================================================================ The Flower Field (hero + healer: Dawnbreak)
// A field of white flowers at night, the hills behind it black, one old tree on the far rise. The sky starts as night
// and her song lightens it a step at a time (DB_SKY, set by the move): night, then grey, then rose, then the sun comes
// up right behind him. The sky and the sun are drawn every frame under the hills (FIELD_ANIM.flowerfield.under), so
// the sun comes up from behind them.
const FLF = {
  horizon: 204, sunX: 300,
  night: [[0, '#04050e'], [0.4, '#0a0d26'], [0.75, '#161a40'], [1, '#262a56']],
  // the dawn, in steps: each [stops], blended in as DB_SKY.k passes 1, 2, 3
  dawn: [
    [[0, '#141a38'], [0.6, '#2a3058'], [1, '#5a5e7a']],                                    // grey
    [[0, '#2a2a5a'], [0.5, '#6a5a8a'], [0.8, '#c47e8a'], [1, '#f0a888']],                  // rose
    [[0, '#3a4a8a'], [0.45, '#8a7aa8'], [0.75, '#f0a070'], [0.92, '#ffd090'], [1, '#fff4d0']],  // gold, the sun up
  ],
};
const DB_SKY = { k: 0, sun: 0, sil: 0, inside: 0 };          // how light (0 night .. 3 sunrise), how far up the sun is (0 .. 1), the silhouette shot (0 .. 1)
const ffHill = x => 186 - 10 * Math.sin(x * 0.012 + 0.4) - 5 * Math.sin(x * 0.037 + 1.9) - 3 * (flbNoise(x * 0.05, 0, 1701) - 0.5) * 2 + 12 * Math.exp(-Math.pow((x - FLF.sunX) / 46, 2));
const ffHill2 = x => 198 - 6 * Math.sin(x * 0.02 + 2.2) - 4 * Math.sin(x * 0.07 + 0.3) - 2 * (flbNoise(x * 0.09, 1, 1702) - 0.5) * 2 + 4 * Math.exp(-Math.pow((x - FLF.sunX) / 40, 2));
function ffTree(x, y) {
  // the old tree on the rise at the right: a bent trunk and a wide ragged crown
  const tx = 560, ty = ffHill(560) + 2;
  if (y > ty - 24 && y <= ty && Math.abs(x - (tx + (ty - y) * 0.15)) < 1.6 + (ty - y < 4 ? 1.5 : 0)) return true;
  const cx = tx + 4, cy = ty - 34, dx = (x - cx) / 26, dy = (y - cy) / 13;
  return dx * dx + dy * dy < 1 - 0.35 * flbNoise(x * 0.25, y * 0.25, 1703);
}
FIELDS.flowerfield = {
  name: 'The Flower Field', sun: { x: FLF.sunX, y: 120 }, sunCol: [200, 205, 255], amb: [0.5, 0.52, 0.72], lanterns: [],
  lights: [{ x: 320, y: 120, r: 340, col: [170, 180, 255], a: 0.08 }],
  pools: [], feet: [],
  paint(S) {
    const c = fieldCanvas(), H0 = FLF.horizon;
    // the night sky (the dawn is laid over it as it comes)
    for (let y = -c.M; y < H0 + 2; y++) for (let x = -c.M; x < AW + c.M; x++) {
      let col = pf2Grad(FLF.night, y / H0);
      if (y < 170 && hash2(x, y, 1705) > 0.9965) col = hash2(x, y, 1706) < 0.4 ? [240, 240, 255] : [140, 150, 210];
      pf2Px(c, x, y, col, 5);
    }
    // the field: dark grass, white flowers thick all the way to the front, bigger and brighter near
    for (let y = H0; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const depth = (y - H0) / (AH - H0), g = flbNoise(x * 0.05, y * 0.12, 1707);
      let col = mixRGB([12, 22, 22], [24, 42, 36], g);
      if (hash2(x, y >> 1, 1710) > 0.86) col = mixRGB(col, [40, 64, 52], 0.6);          // grass blades
      col = mixRGB(col, [40, 46, 80], 0.3 * (1 - depth));
      pf2Px(c, x, y, col, 6);
    }
    for (let i = 0; i < 4000; i++) {
      const depth = Math.pow(hash2(i, 1, 1708), 0.8), y = Math.round(H0 + 2 + depth * (AH + 6 - H0)), x = Math.round(hash2(i, 2, 1708) * (AW + 20) - 10), big = depth > 0.6 ? 2 : depth > 0.3 ? 1 : 0;
      // in drifts and patches, not evenly: most of the field's flowers are where the noise is high
      if (flbNoise(x * 0.025, y * 0.06, 1709) + hash2(i, 4, 1708) * 0.35 < 0.72) continue;
      const W = [176, 184, 208], D = [96, 106, 140];
      if (big === 0) { c.put(x, y, PK(hash2(i, 3, 1708) < 0.5 ? '#9aa0c0' : '#d8dcf0')); continue; }
      for (let j = 1; j < 2 + big * 2; j++) c.put(x, y + j, PK('#1e3a2e'));          // the stem
      c.put(x - 1, y, packRGB(...D)); c.put(x + 1, y, packRGB(...W)); c.put(x, y - 1, packRGB(...W)); c.put(x, y + 1, packRGB(...D));
      c.put(x, y, PK(big > 1 ? '#f0d878' : '#d8d0a0'));
      if (big > 1) { c.put(x - 2, y, packRGB(...D)); c.put(x + 2, y, packRGB(...W)); c.put(x, y - 2, packRGB(...W)); c.put(x + 1, y - 1, packRGB(...W)); }
    }
    S.bg = c.done(); S.front = ffFront(c);
  },
  // the hills and the tree, on their own, to go over the sky and the sun every frame (2026-12-13: made when first drawn,
  // as the field itself may be painted by js/fieldwork.js's worker)
  hills(c, H0 = FLF.horizon) {
    const hc = document.createElement('canvas'); hc.width = c.W; hc.height = c.H;
    const hg = hc.getContext('2d'), img = hg.createImageData(c.W, c.H), P = new Uint32Array(img.data.buffer);
    const hp = (x, y, hex) => { x += c.M; y += c.M; if (x >= 0 && y >= 0 && x < c.W && y < c.H) P[y * c.W + x] = PK(hex); };
    for (let x = -c.M; x < AW + c.M; x++) {
      const h1 = Math.round(ffHill(x)), h2 = Math.round(ffHill2(x));
      for (let y = h1; y < H0 + 2; y++) hp(x, y, y - h1 < 1 ? '#22264a' : '#0c0e20');
      for (let y = h2; y < H0 + 2; y++) hp(x, y, y - h2 < 1 ? '#1a2038' : '#080a16');
    }
    for (let y = 120; y < H0; y++) for (let x = 520; x < 600; x++) if (ffTree(x, y)) hp(x, y, '#06070e');
    hg.putImageData(img, 0, 0); FLF.hills = hc;
  },
};
function ffFront(c) {
  const W = c.W, H = c.H, f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer), M = c.M;
  const put = (x, y, col) => { x += M; y += M; if (x >= 0 && y >= 0 && x < W && y < H) Q[y * W + x] = PK(col); };
  // tall grass and big flowers at the near corners, dark against the field
  for (const [x0, x1] of [[-8, 70], [570, AW + 8]]) for (let i = 0; i < 70; i++) {
    const x = Math.round(lerp(x0, x1, hash2(i, 1, 1711))), h = 10 + hash2(i, 2, 1711) * 26, lean = (hash2(i, 3, 1711) - 0.5) * 0.5;
    for (let j = 0; j < h; j++) put(Math.round(x + lean * j), AH + 4 - j, j > h - 2 ? '#2a4a3a' : '#0a140e');
    if (i % 5 === 0) { const fx = Math.round(x + lean * h), fy = Math.round(AH + 4 - h); for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) put(fx + dx, fy + dy, '#c8ccec'); put(fx, fy, '#e8c860'); }
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(f, 0, 0); return cv;
}
FIELD_ANIM.flowerfield = {
  // the dawn, laid over the night sky in bands, then the sun, then the hills over both; the field warmed as it comes,
  // and darkened behind them for the silhouette shot
  under(g, t) {
    const k = DB_SKY.k, H0 = FLF.horizon;
    if (k > 0.01) for (let y = -8; y < H0 + 2; y += 2) {
      for (let s = 0; s < 3; s++) {
        const a = clamp(k - s, 0, 1); if (a <= 0) break;
        const c = pf2Grad(FLF.dawn[s], y / H0);
        g.globalAlpha = a; g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.fillRect(-8, y, AW + 16, 2);
      }
    }
    g.globalAlpha = 1;
    const su = DB_SKY.sun;
    if (su > 0) {
      const sy = lerp(H0 + 20, 150, easeOut(su)), sr = 44;
      // its glow round it, then the disc: white at the heart, gold at its edge
      g.globalCompositeOperation = 'lighter';
      for (let r = sr * 3; r > sr; r -= 6) { g.globalAlpha = 0.05 * su; g.fillStyle = '#ffb060'; g.beginPath(); g.arc(FLF.sunX, sy, r, 0, TAU); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.fillStyle = '#ffd080'; g.beginPath(); g.arc(FLF.sunX, sy, sr, 0, TAU); g.fill();
      g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(FLF.sunX, sy, sr - 3, 0, TAU); g.fill();
      // rays turning slowly behind everything
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 * su; g.fillStyle = '#ffe0a0';
      for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + t * 0.08; g.beginPath(); g.moveTo(FLF.sunX, sy); g.lineTo(FLF.sunX + Math.cos(an - 0.05) * 420, sy + Math.sin(an - 0.05) * 420); g.lineTo(FLF.sunX + Math.cos(an + 0.05) * 420, sy + Math.sin(an + 0.05) * 420); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    if (!FLF.hills) FIELDS.flowerfield.hills(fieldCanvas());
    if (FLF.hills) { g.imageSmoothingEnabled = false; g.drawImage(FLF.hills, -Stage.M, -Stage.M); }
    // the field: warmer as the light comes; dark as the sun stands behind them (they go to black shapes against it)
    if (k > 0.5) { g.globalAlpha = 0.12 * Math.min(1, (k - 0.5) / 2.5); g.fillStyle = '#ffb080'; g.fillRect(-8, H0, AW + 16, AH - H0 + 8); }
    if (DB_SKY.sil > 0) { g.globalAlpha = 0.72 * DB_SKY.sil; g.fillStyle = '#140808'; g.fillRect(-8, H0, AW + 16, AH - H0 + 8); g.globalAlpha = 0.5 * DB_SKY.sil; g.fillStyle = '#100608'; g.fillRect(-8, -8, AW + 16, H0 + 8); g.globalAlpha = 1;
      // the sun over the dark again, so it still burns (only its disc)
      const sy = lerp(H0 + 20, 150, easeOut(su)); g.globalAlpha = DB_SKY.sil; g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(FLF.sunX, sy, 41, 0, TAU); g.fill(); }
    g.globalAlpha = 1;
  },
  back(q, t) {
    const k = DB_SKY.k;
    // the stars, going out as it gets light
    for (let i = 0; i < 30; i++) {
      const x = hash2(i, 1, 1721) * AW, y = hash2(i, 2, 1721) * 160;
      if (Math.sin(t * (2 + hash2(i, 3, 1721) * 3) + i) > 0.6 + k * 0.3) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    // fireflies over the field at night, fewer as it gets light
    for (let i = 0; i < 14 - Math.round(k * 4); i++) {
      const x = (hash2(i, 1, 1723) * AW + Math.sin(t * 0.5 + i) * 20 + AW) % AW, y = 216 + hash2(i, 2, 1723) * 120 + Math.sin(t * 0.9 + i * 2) * 6;
      if (Math.sin(t * 1.7 + i * 3) > 0) { q.fillStyle = '#e8f8a0'; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
  },
  front(q, t) {
    // a few petals adrift
    for (let i = 0; i < 16; i++) {
      const sp = 10 + hash2(i, 1, 1725) * 12, x = ((t * sp + hash2(i, 2, 1725) * AW) % (AW + 20)) - 10, y = 200 + hash2(i, 3, 1725) * 150 + Math.sin(t * 1.3 + i) * 8, f = Math.floor(t * 5 + i) % 2;
      q.fillStyle = '#e8eaff'; q.fillRect(Math.round(x), Math.round(y), f ? 2 : 1, 1);
    }
  },
  glow(g, t) {
    if (DB_SKY.sun > 0) { const sy = lerp(FLF.horizon + 20, 150, easeOut(DB_SKY.sun)); faBlob(g, FLF.sunX, sy, 200, [255, 190, 120], 0.3 * DB_SKY.sun); }
  },
};
