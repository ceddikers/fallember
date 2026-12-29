'use strict';
// PAIR AREAS (v0.68.0, docs/plan/done/26-pair-scenes.md). Each pair move takes the two of them and the enemies they strike
// to a place of their own (js/pairscene.js). An area is a field like any other (FIELDS, FIELD_ANIM): painted once,
// with moving parts drawn every frame.

// ================================================================ The Stormfield (hero + mage: Firestorm)
// One idea: where his fire meets her storm. A plain of black basalt columns under a storm that fills the sky; ember
// light in the cracks between the columns (his fire, underground), rain lying in the low columns and showing the
// violet sky (her storm, fallen). Two rock spires frame it like a stage. The land burns along the far horizon, and the
// wound shows through a gap in the clouds.
// Light: two lights. The storm lights everything violet from above, brightest where lightning sits in the clouds.
// The fire lights everything orange from below and from the horizon: the clouds' bellies, the spires' feet, the
// fighters' undersides.
const SF = {
  horizon: 196,
  sky: [[0, '#0a0514'], [0.22, '#150a28'], [0.45, '#24103e'], [0.66, '#3e1850'], [0.8, '#6a2450'], [0.9, '#a83a3c'], [0.96, '#d85a32'], [1, '#f0803e']],
  cloud: ['#07040e', '#0f0820', '#1a0e30', '#2a1442', '#3e1c50', '#5c2856', '#86385a', '#b85048', '#e2744a'],
  basalt: ['#08060c', '#100c16', '#18121f', '#221a2a', '#2e2236', '#3c2c44', '#4c3a56'],
  pockets: [[150, 38, 80], [384, 70, 70], [560, 26, 90]],          // where lightning sits in the clouds: x, y, reach
  wound: [492, 52],
};
// the sky's colour at y (0 at the top of the stage, SF.horizon at the land)
function sfSkyAt(y) {
  const t = clamp(y / SF.horizon, 0, 1), S = SF.sky;
  for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mixRGB(hexRGB(S[i - 1][1]), hexRGB(S[i][1]), (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]));
  return hexRGB(S[S.length - 1][1]);
}
// the underside of the storm deck: rolling, lumpy, lowest in the middle
const sfDeck = x => 88 + 12 * Math.sin(x * 0.019 + 0.6) + 8 * Math.sin(x * 0.053 + 2.1) + 7 * (flbNoise(x * 0.04, 0, 5) - 0.5) * 2 + 10 * Math.exp(-Math.pow((x - 330) / 140, 2));
// the far land: a low broken ridge
const sfRidge = x => 176 - 9 * Math.pow(Math.abs(Math.sin(x * 0.013 + 0.9)), 1.5) - 5 * Math.sin(x * 0.047 + 1.3) - 2 * Math.sin(x * 0.19) - 6 * Math.exp(-Math.pow((x - 250) / 40, 2));
// a spire: a jagged needle of basalt, its half-width at y
function sfSpire(cx, top, base, w0) {
  return y => {
    if (y < top || y > base) return 0;
    const u = (y - top) / (base - top), w = w0 * (0.15 + 0.85 * Math.pow(u, 0.7)) + (hash2(Math.floor(y / 5), cx, 1401) - 0.5) * 2.2 + (u > 0.85 ? (u - 0.85) * w0 * 2.6 : 0);
    return Math.max(0, w);
  };
}

FIELDS.stormfield = {
  name: 'The Stormfield', sun: { x: SF.wound[0], y: SF.wound[1] }, sunCol: [190, 120, 255], amb: [0.52, 0.42, 0.66], lanterns: [],
  lights: [
    { x: 320, y: 300, r: 300, ry: 0.35, col: [255, 110, 50], a: 0.12 },          // the cracks' glow on everything low
    { x: 384, y: 70, r: 260, col: [170, 120, 255], a: 0.14 },          // the lightning in the clouds
    { x: 320, y: 196, r: 340, ry: 0.25, col: [255, 120, 60], a: 0.1 },          // the burning horizon
  ],
  pools: [], feet: [[70, 206, 22, 4, 0.6], [590, 206, 24, 4, 0.6]],
  paint(S) {
    const c = fieldCanvas(), { put } = c, H0 = SF.horizon, CL = SF.cloud, BA = SF.basalt;
    const shade = (x, y, a, rgb) => fieldShade(c, x, y, a, rgb);

    // ---- the sky, in dithered bands, a little lighter toward the wound
    for (let y = -c.M; y < H0 + 2; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const near = Math.max(0, 1 - Math.hypot((x - SF.wound[0]) / 1.4, y - SF.wound[1]) / 170) * 0.12;
      const k = clamp(y / H0 - near + (bayer(x, y) - 0.5) * 0.045, 0, 1);
      put(x, y, packRGB(...sfSkyAt(k * H0).map(Math.round)));
    }
    fieldWound(c, SF.wound[0], SF.wound[1], 1.5, '#6a2a6a');

    // ---- the storm deck: one mass over the whole sky, its underside rolling into lumps. Each lump is a lit volume:
    // its belly catches the fire from the horizon, its flanks the lightning inside it; the top of the deck is near
    // black. The wound shows through a gap in it.
    const lumps = [];
    for (let i = 0, x = -30; x < AW + 40; i++) { const r = 14 + hash2(i, 1, 1411) * 14; lumps.push([x, sfDeck(x) - r * 0.35, r, i]); x += r * (1.2 + hash2(i, 2, 1411) * 0.5); }
    const gapIn = (x, y) => Math.hypot((x - SF.wound[0]) / 1.5, y - SF.wound[1] - 4) < 30 + 26 * (flbNoise(x * 0.055, y * 0.085, 11) - 0.5) + 13 * (flbNoise(x * 0.17, y * 0.25, 12) - 0.5) + 5 * (flbNoise(x * 0.5, y * 0.6, 13) - 0.5);
    for (let y = -c.M; y < 130; y++) for (let x = -c.M; x < AW + c.M; x++) {
      if (gapIn(x, y)) continue;
      const base = sfDeck(x);
      let inLump = null;
      for (const L of lumps) { const dx = x - L[0], dy = y - L[1]; if (dx * dx + dy * dy * 1.7 < L[2] * L[2]) { inLump = L; break; } }
      if (y > base && !inLump) continue;
      let light;
      if (inLump) {
        // the lump's surface normal, from its centre: lit from below-front (the fire) and a little from inside
        const nx = (x - inLump[0]) / inLump[2], ny = (y - inLump[1]) / inLump[2] * 1.3, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
        light = 0.18 + Math.max(0, ny * 0.8 + nz * 0.25) * 0.62 + (flbNoise(x * 0.12, y * 0.12, inLump[3]) - 0.5) * 0.12;
        if (ny < -0.2) light *= 0.6;
      } else {
        // inside the deck: dark, streaked along the wind, lighter toward its underside
        const depth = clamp((base - y) / 90, 0, 1);
        light = 0.24 - depth * 0.2 + (flbNoise(x * 0.025 + y * 0.01, y * 0.09, 7) - 0.5) * 0.14 + (flbNoise(x * 0.09, y * 0.2, 8) - 0.5) * 0.05;
      }
      const v = clamp(light + (bayer(x, y) - 0.5) * 0.06, 0, 0.999);
      put(x, y, PK(CL[Math.floor(v * (CL.length - 2))]));
    }
    // the lightning sitting in the clouds: violet light laid through the deck round each pocket
    for (const [px, py, R] of SF.pockets) for (let y = py - R; y < py + R * 0.8; y++) for (let x = px - R * 1.4; x < px + R * 1.4; x++) {
      if (y > 128 || gapIn(x, y) || (y > sfDeck(x) + 14)) continue;
      const d = Math.hypot((x - px) / 1.4, y - py) / R; if (d >= 1) continue;
      shade(x, y, 0.42 * Math.pow(1 - d, 1.8), [150, 100, 240]);
    }
    // the gap's rim, torn and lit by the wound
    for (let y = SF.wound[1] - 40; y < SF.wound[1] + 44; y++) for (let x = SF.wound[0] - 60; x < SF.wound[0] + 60; x++) {
      if (gapIn(x, y)) continue;
      if (gapIn(x - 1, y) || gapIn(x + 1, y) || gapIn(x, y - 1) || gapIn(x, y + 1)) put(x, y, PK(hash2(x, y, 1413) < 0.5 ? '#c85a6a' : '#8a3a62'));
      else if (gapIn(x - 2, y) || gapIn(x + 2, y) || gapIn(x, y + 2)) shade(x, y, 0.4, [200, 90, 110]);
    }

    // ---- scud: torn low cloud racing under the deck, dark, its belly orange from the burning land
    for (const [cx, cy, w, h, s] of [[90, 138, 150, 6, 1], [300, 128, 120, 5, 2], [520, 146, 190, 7, 3], [200, 158, 110, 4, 4], [610, 160, 90, 4, 5]]) {
      for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) {
        const u = (x - cx + w / 2) / w, th = h * Math.sin(Math.PI * u) * (0.6 + 0.4 * flbNoise(x * 0.08, s, 1415));
        for (let j = -Math.round(th); j <= Math.round(th * 0.5); j++) {
          if (Math.abs(j) > th * 0.7 && bayer(x, cy + j) < 0.5) continue;
          const belly = j > th * 0.05;
          put(x, cy + j, PK(belly ? (j > th * 0.3 ? '#a8443e' : '#5a2240') : (j < -th * 0.6 ? '#120a1c' : '#1e1028')));
        }
      }
    }

    // ---- the far land: a ridge in silhouette against the burning horizon, its crest catching the fire behind it;
    // small fires burning along its foot, each with a thread of smoke
    for (let x = -c.M; x < AW + c.M; x++) {
      const top = Math.round(sfRidge(x));
      for (let y = top; y <= H0 + 2; y++) {
        const dy = y - top;
        put(x, y, PK(dy === 0 ? '#f0a050' : dy === 1 ? '#a84630' : dy < 4 ? '#3a1622' : (bayer(x, y) < 0.15 ? '#1e0c18' : '#160a14')));
      }
    }
    fieldMist(c, 160, 192, '#6a2a3a', 0.22);
    for (let i = 0; i < 11; i++) {
      const fx = 20 + i * 58 + Math.round((hash2(i, 1, 1417) - 0.5) * 30), fy = Math.round(sfRidge(fx)) + 6 + Math.round(hash2(i, 2, 1417) * 10);
      if (fy > H0) continue;
      for (let k = 0; k < 3; k++) put(fx + k - 1, fy, PK(k === 1 ? '#fff0a0' : '#ff9a3a'));
      put(fx, fy - 1, PK('#ffc860'));
      for (let j = 2; j < 18; j++) if (hash2(i, j, 1419) < 0.7) shade(fx + Math.round(Math.sin(j * 0.4 + i) * 1.5 + j * 0.3), fy - j, 0.35 * (1 - j / 18), [60, 30, 50]);
      fieldPool(c, fx, fy, 14, 5, [255, 120, 50], 0.35);
    }

    // ---- the floor: the tops of basalt columns, six-sided, seen in depth. The gaps between them glow where the fire
    // runs underneath; a column's back rim catches the storm's light, its front rim falls into shade; the low ones
    // hold rain, showing the violet sky. Haze lightens the far columns into the burning horizon.
    const S3 = Math.sqrt(3), SZ = 0.32, INR = SZ * S3 / 2, GAP = 0.05;
    const cellOf = (X, Z) => {
      const q = (S3 / 3 * X - Z / 3) / SZ, r = (2 / 3 * Z) / SZ;
      let rx = Math.round(q), rz = Math.round(r), ry = Math.round(-q - r);
      const dx = Math.abs(rx - q), dz = Math.abs(rz - r), dy = Math.abs(ry - (-q - r));
      if (dx > dy && dx > dz) rx = -ry - rz; else if (dy <= dz) rz = -rx - ry;
      const cx = SZ * S3 * (rx + rz / 2), cz = SZ * 1.5 * rz;
      return { rx, rz, lx: X - cx, lz: Z - cz };
    };
    for (let y = H0 + 1; y < AH + c.M; y++) {
      const v = y - (H0 - 6), Z = 150 / v;
      for (let x = -c.M; x < AW + c.M; x++) {
        const X = (x - 320) / v * 1.05, C = cellOf(X, Z), { lx, lz } = C;
        const e = INR - Math.max(Math.abs(lx), Math.abs(0.5 * lx + 0.866 * lz), Math.abs(-0.5 * lx + 0.866 * lz));          // how far inside its edges
        const id = hash2(C.rx, C.rz, 1421), fog = clamp((Z - 2.2) / 14, 0, 0.85);
        const hot = hash2(C.rx + 7, C.rz - 3, 1423);          // how much fire runs under this column's edges
        const px = Math.max(0.6, v / 60);          // how many screen pixels a little world distance takes here
        let col;
        if (e < GAP) {
          // a gap: the fire showing through it, white-hot at its middle where it runs strongest
          const mid = e < GAP * 0.45, fireK = hot * (1 - fog);
          col = fireK > 0.8 ? (mid ? (fireK > 0.92 ? '#ffd890' : '#ff9a3a') : '#a83a1e') : fireK > 0.62 ? (mid ? '#b8441e' : '#4a140e') : fireK > 0.45 ? (mid ? '#5a1810' : '#1a0a0c') : '#08050a';
          put(x, y, PK(col));
          continue;
        }
        const wet = id < 0.17 && Z < 9;
        if (wet) {
          // rain held in a low column: the sky above it, flipped and broken by ripples
          const ry = clamp(H0 - (y - H0) * 1.4 - 30 + Math.sin(x * 0.7 + y * 1.3) * 2, 0, H0), sky = sfSkyAt(ry);
          const lip = e < GAP + 0.04 / px * 2;
          put(x, y, lip ? PK('#5a4a70') : packRGB(...mixRGB(sky, [20, 12, 30], 0.35 + fog * 0.3).map(Math.round)));
          continue;
        }
        // the column's top: its own tone, a slight tilt, the back rim lit violet, the front rim dark
        const tilt = (hash2(C.rx, C.rz, 1425) - 0.5) * 0.9, rim = (GAP + 0.06) - e;
        let k = 2.6 + id * 1.6 + tilt * (lz / INR) + (flbNoise(X * 8, Z * 8, 1427) - 0.5) * 0.7;
        if (rim > 0) k += lz < 0 ? 1.6 : -1.1;          // the back rim (toward the horizon) catches the storm
        k = clamp(k + (bayer(x, y) - 0.5) * 0.7, 0, BA.length - 1);
        let rgb = hexRGB(BA[Math.round(k)]);
        // fire light lapping up over the edge of a hot column
        if (hot > 0.8 && e < GAP + 0.06) rgb = mixRGB(rgb, [200, 80, 40], 0.28 * (1 - (e - GAP) / 0.06) * (1 - fog));
        // the haze toward the horizon
        rgb = mixRGB(rgb, [120, 46, 70], fog * 0.8);
        put(x, y, packRGB(...rgb.map(Math.round)));
      }
    }
    // the fire's glow lifting off the hottest gaps near the front
    for (let i = 0; i < 14; i++) {
      const gx = 20 + hash2(i, 1, 1429) * 600, gy = 230 + hash2(i, 2, 1429) * 130;
      fieldPool(c, gx, gy, 26, 7, [255, 110, 40], 0.1);
    }

    // ---- the spires: two needles of basalt, one each side, their inner faces lit violet by the storm and their feet
    // orange by the fire; the left one split by a lightning scar that still glows
    const spires = [[64, 34, 212, 22, 1], [592, 64, 212, 26, -1]];
    for (const [sx, top, base, w0, side] of spires) {
      const W = sfSpire(sx, top, base, w0);
      for (let y = top; y < base; y++) {
        const w = W(y), lean = (y - top) * 0.04 * side;
        for (let x = Math.floor(sx - w + lean); x <= sx + w + lean; x++) {
          const u = (x - sx - lean) / Math.max(1, w), facet = Math.floor((u + 1) * 2.5 + hash2(Math.floor(y / 9), sx, 1431) * 1.2);
          // facets: the columns that make up the spire, each a flat face
          const inner = side > 0 ? u : -u, kk = facet % 2 ? 1 : 0;
          let col = inner > 0.55 ? (kk ? '#4a3462' : '#3a2852') : inner > 0 ? (kk ? '#241a30' : '#1c1428') : (kk ? '#140e1c' : '#100a16');
          if (Math.abs(u) > 0.92) col = inner > 0 ? '#7a5aa0' : '#0a0610';
          if (y > base - 22) col = mixHexSf(col, '#a8442e', ((y - (base - 22)) / 22) * (inner > -0.3 ? 0.6 : 0.3));
          put(x, y, PK(col));
        }
      }
      // the scar: a jagged line down the left spire, glowing from inside
      if (side > 0) { let x = sx + 4; for (let y = top + 30; y < base - 10; y++) { x += hash2(y, 3, 1433) < 0.3 ? 1 : hash2(y, 3, 1433) > 0.75 ? -1 : 0; put(x, y, PK(y % 7 < 5 ? '#ff9a3a' : '#c84a22')); if (hash2(y, 4, 1433) < 0.4) put(x + 1, y, PK('#6a1e14')); } }
    }

    if (typeof fieldFinish === 'function') fieldFinish(c, 'stormfield');
    S.bg = c.done(); S.front = sfFront(c);
  },
};
function mixHexSf(a, b, k) { const r = mixRGB(hexRGB(a), hexRGB(b), clamp(k, 0, 1)); return '#' + r.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }

// the front: the tops of three tall columns rising at each bottom corner, close to the camera, black with a violet
// rim, so the plain is framed like a stage
function sfFront(c) {
  const W = c.W, H = c.H, f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer), M = c.M;
  const put = (x, y, col) => { x += M; y += M; if (x >= 0 && y >= 0 && x < W && y < H) Q[y * W + x] = PK(col); };
  for (const [cx, top, w] of [[-6, 318, 30], [34, 336, 26], [-20, 300, 18], [640, 314, 32], [602, 334, 26], [660, 296, 20]]) {
    for (let y = top - 6; y < AH + M; y++) for (let x = cx - w; x <= cx + w; x++) {
      const dx = (x - cx) / w, ty = top + Math.abs(dx) * 6;
      if (y < ty - 6 + Math.abs(dx) * 6 * 0 || Math.abs(dx) > 1) continue;
      const onTop = y < ty;
      put(x, y, onTop ? (y < ty - 4 ? '#6a4a8a' : '#2a1c38') : (Math.abs(dx) > 0.9 ? '#3a2850' : dx < -0.3 ? '#0c0812' : '#08050c'));
    }
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(f, 0, 0); return cv;
}

// the Stormfield's moving parts: lightning walking through the clouds, now and then a bolt to the far land, rain
// slanting down, embers rising off the cracks, scud racing under the deck
FIELD_ANIM.stormfield = {
  back(q, t) {
    faSlide(q, faBand('sfScud', 900, 16, '#1a0c24', 0.5, 4), 132, 14, t, 0.85);
    faSlide(q, faBand('sfScud2', 760, 12, '#2a1030', 0.4, 9), 150, -9, t, 0.7);
    // a flash inside the clouds, at one of the pockets, every few tenths of a second
    const f = Math.floor(t * 7), P = SF.pockets[f % 3];
    if (hash2(f, 1, 1441) < 0.35) {
      const x0 = P[0] + (hash2(f, 2, 1441) - 0.5) * P[2], y0 = P[1] + (hash2(f, 3, 1441) - 0.5) * 30;
      mfxBolt(q, x0, y0, x0 + (hash2(f, 4, 1441) - 0.5) * 60, y0 + 8 + hash2(f, 5, 1441) * 20, ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'], f, 1);
    }
    // a bolt down to the far land, about every two and a half seconds
    const b = Math.floor(t / 2.4), bt = t - b * 2.4;
    if (bt < 0.22 && Math.floor(bt * 30) % 3 !== 2) {
      const bx = 120 + hash2(b, 1, 1443) * 400;
      mfxBolt(q, bx + (hash2(b, 2, 1443) - 0.5) * 40, sfDeck(bx) - 4, bx, sfRidge(bx) + 2, ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'], b * 7, bt < 0.08 ? 2 : 1);
    }
  },
  front(q, t) {
    // rain: thin and slanted, pale violet
    q.fillStyle = '#8a7aae';
    for (let i = 0; i < 70; i++) {
      const sp = 260 + hash2(i, 1, 1445) * 80, y = ((t * sp + hash2(i, 2, 1445) * 400) % 400) - 20, x = ((hash2(i, 3, 1445) * (AW + 60) + y * 0.35) % (AW + 60)) - 30;
      if (i % 3 === 0) q.fillStyle = '#b8a8dc'; else if (i % 3 === 1) q.fillStyle = '#6a5a8e';
      for (let k = 0; k < 4; k++) q.fillRect(Math.round(x - k * 0.35), Math.round(y - k), 1, 1);
    }
    // embers lifting off the cracks, swaying, fading as they rise
    for (let i = 0; i < 34; i++) {
      const life = 3 + hash2(i, 1, 1447) * 2, u = ((t + hash2(i, 2, 1447) * life) % life) / life, x0 = 10 + hash2(i, 3, 1447) * 620, y0 = 214 + hash2(i, 4, 1447) * 140;
      const x = x0 + Math.sin(t * 1.3 + i) * 6 * u, y = y0 - u * 90;
      q.fillStyle = u < 0.3 ? '#ffd890' : u < 0.7 ? '#ff9a3a' : '#a83a22';
      q.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  glow(g, t) {
    for (const [px, py, R] of SF.pockets) faBlob(g, px, py, R * 0.8, [150, 100, 240], 0.07 + 0.05 * Math.max(0, Math.sin(t * 3.1 + px)));
    const f = Math.floor(t * 7), P = SF.pockets[f % 3];
    if (hash2(f, 1, 1441) < 0.35) faBlob(g, P[0], P[1], 70, [190, 150, 255], 0.16);
    const b = Math.floor(t / 2.4), bt = t - b * 2.4;
    if (bt < 0.22) { const bx = 120 + hash2(b, 1, 1443) * 400; faBlob(g, bx, sfRidge(bx), 90, [200, 160, 255], 0.22 * (1 - bt / 0.22)); }
    for (let i = 0; i < 6; i++) faBlob(g, 50 + i * 110, 182, 60, [255, 110, 50], 0.07 + 0.03 * Math.sin(t * 0.9 + i * 1.7));
    faBlob(g, SF.wound[0], SF.wound[1], 50, [255, 120, 140], 0.1 + 0.04 * Math.sin(t * 1.1));
    for (let i = 0; i < 8; i++) faBlob(g, 40 + i * 80, 250 + (i % 3) * 36, 30, [255, 110, 40], 0.06 + 0.04 * Math.sin(t * 1.6 + i * 2.3));
  },
};

// ================================================================ The Glass Lake (hero + duelist: Crossfire)
// One idea: his stage. A frozen lake at night, smooth as a ballroom floor, under a big pale moon: the fencer on ice
// (the user: "fencer on ice ... style itself"). An old duelling hall stands broken on the far shore, its marble columns
// and one lintel still up; pines behind it; the ice is a mirror for the sky, the moon and the ruin, cut by white
// cracks. The hero's fire will be the only warm thing in it, and the ice throws its light back.
// Light: the moon, cold and silver-violet from high up; the ice lit from below where the moon lies in it.
const GL = {
  horizon: 196, moon: [404, 74, 30],
  sky: [[0, '#04030c'], [0.3, '#0a0920'], [0.6, '#16143a'], [0.82, '#2a2656'], [0.94, '#4a4276'], [1, '#6a5e92']],
  marble: ['#121024', '#24223e', '#3e3c5e', '#646284', '#9a98ba', '#d4d2ec'],
  ice: ['#0c0c22', '#16163a', '#22224e', '#30306a', '#4a4a88'],
};
function glSkyAt(y) {
  const t = clamp(y / GL.horizon, 0, 1), S = GL.sky;
  for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mixRGB(hexRGB(S[i - 1][1]), hexRGB(S[i][1]), (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]));
  return hexRGB(S[S.length - 1][1]);
}
// the far hills and the pines on them: the top of the dark at x
const glHill = x => 170 - 10 * Math.sin(x * 0.011 + 1.2) - 6 * Math.sin(x * 0.031 + 0.4) - 4 * (flbNoise(x * 0.05, 0, 9) - 0.5) * 2;
const GL_PINES = (function () { const P = []; for (let i = 0, x = -40; x < AW + 40; i++) { const h = 14 + hash2(i, 1, 1501) * 26, w = 5 + hash2(i, 2, 1501) * 5; P.push([x, h, w]); x += 6 + hash2(i, 3, 1501) * 9; } return P; })();
function glPineTop(x) {
  let top = 999;
  for (const [px, h, w] of GL_PINES) { const d = Math.abs(x - px); if (d < w) { const base = glHill(px) + 6, y = base - h * (1 - d / w) - (Math.floor((base - h + (h * d / w)) / 4) % 2) * 0; top = Math.min(top, y + ((Math.floor(d * 1.3) + Math.floor(h)) % 3 === 0 ? 1 : 0)); } }
  return top;
}
// the ruined hall on the far shore: columns [x, half-width, top], a lintel over two of them, and the base line
const GL_COLS = [[452, 6, 110], [486, 6, 122], [520, 6, 106], [556, 6, 146], [588, 6, 132], [112, 5, 150], [140, 5, 138]];
const GL_LINTEL = [446, 526, 104, 112];          // x0, x1, y0, y1: the slab still lying across the first three
const GL_BASE = 194;
// what is above the ice at (x, y), as a colour: sky, moon, stars, hills, pines, the ruin
function glUpper(x, y, mirror) {
  const [mx, my, mr] = GL.moon, md = Math.hypot(x - mx, y - my);
  // the ruin first (it stands in front of everything behind)
  for (const [cx, w, top] of GL_COLS) {
    if (y >= top && y <= GL_BASE && Math.abs(x - cx) <= w) {
      const u = (x - cx) / w, flute = Math.floor((u + 1) * 2.5) % 2, brk = y < top + 3 && hash2(x, 7, 1503) < 0.5;
      if (brk) break;
      const lit = u > 0.35 ? 4 : u > -0.2 ? 3 - flute : u > -0.7 ? 2 : 1;
      return hexRGB(GL.marble[y > GL_BASE - 6 ? Math.max(1, lit - 1) : lit]);
    }
    if (y >= top - 5 && y < top && Math.abs(x - cx) <= w + 2) return hexRGB(GL.marble[x > cx ? 4 : 2]);          // the capital
  }
  if (x >= GL_LINTEL[0] && x <= GL_LINTEL[1] && y >= GL_LINTEL[2] && y <= GL_LINTEL[3] && !(x > GL_LINTEL[1] - 8 && y > GL_LINTEL[2] + 4 + (x - GL_LINTEL[1] + 8))) return hexRGB(GL.marble[y < GL_LINTEL[2] + 2 ? 5 : y > GL_LINTEL[3] - 2 ? 1 : 3]);
  if (y >= GL_BASE - 4 && y <= GL_BASE && x > 436 && x < 604) return hexRGB(GL.marble[y === GL_BASE - 4 ? 4 : 2]);          // the steps
  // the pines, then the hills
  const pt = glPineTop(x), ht = glHill(x);
  if (y >= pt) { const rim = y - pt < 2 && x % 3 !== 0; return hexRGB(rim ? '#2e2c52' : y > ht + 8 ? '#07060f' : '#0b0a18'); }
  if (y >= ht) return hexRGB(y - ht < 2 ? '#24224a' : '#100e22');
  // the moon: a pale disc, darker seas on it, a soft halo round it
  if (md < mr && !mirror) {
    const sea = flbNoise((x - mx) * 0.09, (y - my) * 0.09, 1505), rim = md > mr - 2;
    return hexRGB(rim ? '#c8c6e4' : sea > 0.62 ? '#c4c2dc' : sea > 0.5 ? '#dcdaf0' : '#f2f0fc');
  }
  let c = glSkyAt(y);
  if (md < mr * 3.2) c = mixRGB(c, [150, 140, 200], 0.38 * Math.pow(1 - (md - mr) / (mr * 2.2), 2));
  // stars, more toward the top, none near the moon
  if (!mirror && y < 150 && md > mr * 2 && hash2(x, y, 1507) > 0.9965 - (150 - y) / 150 * 0.002) c = hash2(x, y, 1508) < 0.3 ? [240, 236, 255] : [150, 146, 200];
  return c;
}
FIELDS.glasslake = {
  name: 'The Glass Lake', sun: { x: GL.moon[0], y: GL.moon[1] }, sunCol: [200, 205, 255], amb: [0.5, 0.52, 0.7], lanterns: [],
  lights: [
    { x: GL.moon[0], y: GL.moon[1], r: 300, col: [190, 190, 255], a: 0.12 },          // the moon on everything
    { x: GL.moon[0], y: 300, r: 220, ry: 0.4, col: [170, 170, 240], a: 0.1 },          // the moon lying in the ice
  ],
  pools: [], feet: [[520, 200, 90, 5, 0.4]],
  paint(S) {
    const c = fieldCanvas(), { put } = c, H0 = GL.horizon;
    // ---- above the ice
    for (let y = -c.M; y < H0 + 2; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const col = glUpper(x, y), d = (bayer(x, y) - 0.5) * 6;
      put(x, y, packRGB(...col.map(v => Math.round(clamp(v + d, 0, 255)))));
    }
    // ---- the ice: a dark mirror. Each point shows what is above it, flipped at the shore, dimmed and tinted, a little
    // wavy far off (the ice isn't perfect); the moon lies in it as a broken column of light; white cracks run across
    const crack = new Set();
    for (let k = 0; k < 9; k++) {
      let x = hash2(k, 1, 1511) * AW, y = 214 + hash2(k, 2, 1511) * 140, an = (hash2(k, 3, 1511) - 0.5) * 0.8 + (k % 2 ? Math.PI : 0);
      const n = 40 + Math.floor(hash2(k, 4, 1511) * 80);
      for (let s = 0; s < n; s++) {
        an += (hash2(k, s, 1512) - 0.5) * 0.6; x += Math.cos(an) * 2; y += Math.sin(an) * 0.6;
        crack.add(Math.round(x) + ',' + Math.round(y));
        if (hash2(k, s, 1513) < 0.05) { let bx = x, by = y, ba = an + (hash2(s, k, 1514) < 0.5 ? 1 : -1); for (let j = 0; j < 12; j++) { ba += (hash2(j, s, 1515) - 0.5) * 0.5; bx += Math.cos(ba) * 2; by += Math.sin(ba) * 0.6; crack.add(Math.round(bx) + ',' + Math.round(by)); } }
      }
    }
    for (let y = H0 + 2; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const depth = (y - H0) / (AH - H0), wob = Math.round(Math.sin(y * 0.9 + x * 0.02) * (1.6 * (1 - depth))), my = 2 * H0 - y + 4;
      const up = my > -c.M ? glUpper(x + wob, my, true) : glSkyAt(0);
      let col = mixRGB(up, hexRGB(GL.ice[Math.min(4, 1 + Math.floor(depth * 3))]), 0.42 + 0.22 * depth);
      // the moon's column in the ice: broken into dashes, wider near
      const dxm = Math.abs(x - GL.moon[0] - Math.sin(y * 0.4) * 2), w = 8 + 26 * depth;
      if (dxm < w && (Math.floor(y / (2 + 3 * depth)) % 3 !== 0)) col = mixRGB(col, [210, 210, 255], 0.5 * Math.pow(1 - dxm / w, 1.5) * (0.6 + 0.4 * hash2(Math.floor(y / 3), 1, 1516)));
      // a faint grain of long streaks across the ice
      if (hash2(Math.floor(x / 9), y, 1517) > 0.93) col = mixRGB(col, [120, 120, 190], 0.18);
      if (crack.has(x + ',' + y)) col = mixRGB(col, [220, 226, 255], 0.75);
      else if (crack.has(x + ',' + (y - 1))) col = mixRGB(col, [6, 6, 18], 0.4);
      const d = (bayer(x, y) - 0.5) * 5;
      put(x, y, packRGB(...col.map(v => Math.round(clamp(v + d, 0, 255)))));
    }
    // snow lying along the shore line and in drifts at the near corners
    for (let x = -c.M; x < AW + c.M; x++) {
      const h = 1 + Math.round(2 * flbNoise(x * 0.08, 0, 1519));
      for (let j = 0; j < h; j++) put(x, H0 + j, PK(j === 0 ? '#c4c6ec' : '#8a8cc0'));
    }
    for (const [cx, w] of [[-10, 90], [AW + 10, 90]]) for (let y = AH - 40; y < AH + c.M; y++) for (let x = cx - w; x <= cx + w; x++) {
      const top = AH - 40 + Math.pow(Math.abs(x - cx) / w, 1.6) * 40 + flbNoise(x * 0.1, 0, 1521) * 6;
      if (y >= top) put(x, y, PK(y - top < 2 ? '#e4e6ff' : (x + y) % 5 === 0 ? '#9a9cd0' : '#b8bae6'));
    }
    if (typeof fieldFinish === 'function') fieldFinish(c, 'glasslake');
    S.bg = c.done(); S.front = glFront(c);
  },
};
// the front: two broken marble columns at the near corners, dark against the ice with the moon on their edges
function glFront(c) {
  const W = c.W, H = c.H, f = new ImageData(W, H), Q = new Uint32Array(f.data.buffer), M = c.M;
  const put = (x, y, col) => { x += M; y += M; if (x >= 0 && y >= 0 && x < W && y < H) Q[y * W + x] = PK(col); };
  for (const [cx, top, w, dir] of [[18, 250, 22, 1], [626, 262, 24, -1]]) {
    for (let y = top; y < AH + M; y++) for (let x = cx - w; x <= cx + w; x++) {
      const u = (x - cx) / w, brk = top + Math.abs(Math.sin(x * 0.7)) * 8 + (u * dir > 0 ? 6 : 0);
      if (y < brk) continue;
      const flute = Math.floor((u + 1) * 3) % 2;
      put(x, y, u * dir > 0.75 ? '#6a6890' : y < brk + 2 ? '#8a88b0' : flute ? '#0e0c1c' : '#14122a');
    }
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(f, 0, 0); return cv;
}
// its moving parts: thin cloud drifting over the moon, the stars twinkling, snow coming down slow, glints on the ice
FIELD_ANIM.glasslake = {
  back(q, t) {
    faSlide(q, faBand('glWisp', 900, 6, '#3a3660', 0.35, 21), 66, 5, t, 0.6);
    faSlide(q, faBand('glWisp2', 800, 4, '#4a4678', 0.3, 23), 88, -3, t, 0.5);
    for (let i = 0; i < 24; i++) {
      const x = hash2(i, 1, 1531) * AW, y = hash2(i, 2, 1531) * 140;
      if (Math.sin(t * (2 + hash2(i, 3, 1531) * 3) + i) > 0.7) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.fillStyle = '#8a86c0'; q.fillRect(Math.round(x) - 1, Math.round(y), 1, 1); q.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
    }
  },
  front(q, t) {
    for (let i = 0; i < 60; i++) {
      const sp = 14 + hash2(i, 1, 1533) * 16, y = ((t * sp + hash2(i, 2, 1533) * 380) % 380) - 10, x = (hash2(i, 3, 1533) * AW + Math.sin(t * 0.8 + i) * 8 + 700) % AW;
      q.fillStyle = i % 4 === 0 ? '#ffffff' : '#c4c6ec'; q.fillRect(Math.round(x), Math.round(y), i % 7 === 0 ? 2 : 1, 1);
    }
    for (let i = 0; i < 14; i++) {
      const f = Math.floor(t * 3 + hash2(i, 1, 1535) * 9), x = hash2(i, f, 1536) * AW, y = 206 + hash2(i, f, 1537) * 150, k = (t * 3 + hash2(i, 1, 1535) * 9) % 1;
      if (k < 0.3) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), Math.round(y), 1, 1); if (k < 0.15) { q.fillStyle = '#b8bcff'; q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); } }
    }
  },
  glow(g, t) {
    faBlob(g, GL.moon[0], GL.moon[1], 90, [190, 190, 255], 0.14 + 0.02 * Math.sin(t * 0.7));
    faBlob(g, GL.moon[0], 290, 120, [170, 170, 240], 0.07);
  },
};
