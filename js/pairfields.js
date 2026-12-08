'use strict';
// PAIR AREAS (v0.68.0, docs/plan/26-pair-scenes.md). Each pair move takes the two of them and the enemies they strike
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
    const gapIn = (x, y) => Math.hypot((x - SF.wound[0]) / 1.5, y - SF.wound[1] - 4) < 30 + 6 * Math.sin(x * 0.3);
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
