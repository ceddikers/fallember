'use strict';
// (plan 27 section 2) THE DUELLING GROUND: the rival's second duel (area 2, act 1's boss). Built on the light engine
// (js/fieldlight.js), as the steppe is (js/fields-lit-b.js).
// One idea: a ring of old standing stones on the steppe, swept flat for a fight. The same sky as the steppe, clear of
// smoke. The ash here is cool grey, not red, and the sky above is dark violet: the steppe's red made his gold lightning
// hard to see, so this place keeps gold for him and the low sun.
// Light: the late sun sits low behind him (right), so everything is rimmed in gold and every shadow falls toward you,
// fanning out from it. The cuts in the stones catch the gold. His cloak hangs on the stone behind him.
const RING_SUN = [462, 150];
FIELDS.duelring = {
  name: 'The Duelling Ground', sun: { x: RING_SUN[0], y: RING_SUN[1] }, sunCol: [255, 206, 130], amb: [0.6, 0.58, 0.72], lanterns: [],
  lit: {
    key: { dir: [0.35, 0.25, -0.55], col: [255, 204, 130], k: 1.05 },
    sky: [110, 98, 160], ground: [96, 86, 110], amb: 1.1, tint: 0.45,
    haze: [112, 96, 140], shadowCol: [22, 16, 40], shadowA: 0.58, shadowFrom: RING_SUN,
    points: [
      { x: RING_SUN[0], y: RING_SUN[1], r: 260, col: [255, 196, 120], k: 0.55, z: -60, pool: false, stage: false },
      { x: 110, y: 46, r: 120, col: [200, 80, 100], k: 0.2, z: -40, pool: false, stage: false },          // the wound, far off
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.duelring;
    flMats(); FL.begin(c, F.lit);
    const STONE = matGet('rgStone', '#6e6a7c', { shadow: '#14121e', light: '#ffe0a8' });
    const STONE2 = matGet('rgStone2', '#5c5868', { shadow: '#100e1a', light: '#ffd898' });
    const LICHEN = matGet('rgLichen', '#6e7a5a', { shadow: '#1a1a1e', light: '#f0e8b0' });
    const PEAK = matGet('rgPeak', '#2a2440', { shadow: '#0c0a18', light: '#ffc890', sat: 0.6 });
    const ASH = matGet('rgAsh', '#57525e', { shadow: '#16121e', light: '#ffe4c0' });
    const ASH2 = matGet('rgAsh2', '#6c6672', { shadow: '#1e1a28', light: '#fff0d8' });
    const CLOAK = matGet('rgCloak', '#7a2230', { shadow: '#1e0814', light: '#ffb080', sat: 0.8 });

    // ---- the sky: deep violet above, warm only in a low band round the sun
    flSky(c, [[0, '#120e22'], [0.35, '#1e1834'], [0.6, '#2e2446'], [0.78, '#4a3452'], [0.9, '#86505a'], [1, '#c07a56']], -c.M, 196);
    // the sun's warmth in the sky: one smooth glow round it, wider along the horizon
    for (let y = -c.M; y < 196; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const d = Math.hypot((x - RING_SUN[0]) / 1.8, y - RING_SUN[1]) / 150; if (d >= 1) continue;
      const k = Math.pow(1 - d, 2.2), w = Math.pow(1 - d, 6);
      fieldShade(c, x, y, k * 0.75, [240 + 15 * w, 170 + 66 * w, 110 + 80 * w].map(Math.round));
    }
    fieldWound(c, 92, 40, 0.6, '#6a3048');
    // the sun itself: a pale gold disc, its foot behind the far ridge
    for (let y = RING_SUN[1] - 14; y <= RING_SUN[1] + 14; y++) for (let x = RING_SUN[0] - 14; x <= RING_SUN[0] + 14; x++) {
      const d = Math.hypot(x - RING_SUN[0], y - RING_SUN[1]); if (d > 12.5) continue;
      put(x, y, PK(d < 9 ? '#fffaf0' : d < 11 ? '#fff0c8' : '#ffd890'));
    }
    // a few thin clouds, lit gold underneath by the low sun
    FL.with({ key: { dir: [0.3, -0.6, -0.4], col: [255, 190, 120], k: 0.9 }, sky: [60, 50, 100] }, () => {
      const keep = FL.om.slice();
      flClouds([[150, 92, 180, 6, 1], [560, 70, 150, 5, 2], [380, 128, 200, 5, 3]], matGet('rgCloud', '#3a3054', { shadow: '#120e20', light: '#ffc890', glow: 0.4 }), { depth: 0.3, under: 0.9 });
      FL.om.set(keep);
    });
    // ---- the far peaks, dark violet, their crests caught by the sun
    const dip = x => 34 * Math.exp(-Math.pow((x - RING_SUN[0]) / 80, 2));          // a saddle where the sun goes down
    const crestFar = x => 160 + dip(x) - 26 * Math.pow(1 - Math.abs(Math.sin(x * 0.024 + 0.7)), 2.2) - 10 * (0.5 + 0.5 * Math.sin(x * 0.012 + 2)) - 3 * Math.sin(x * 0.15);
    flMountains(crestFar, 198, PEAK, { depth: 0.3, seed: 11 });
    fieldMist(c, 172, 196, '#3a2a48', 0.3);
    const crestNear = x => 184 - 12 * Math.pow(1 - Math.abs(Math.sin(x * 0.04 + 2.2)), 2) - 4 * Math.sin(x * 0.019) - 1.5 * Math.sin(x * 0.23);
    flMountains(crestNear, 199, PEAK, { depth: 0.05, seed: 13, footAo: true });

    // ---- the floor: cool grey ash; inside the ring it is swept smooth and paler, and a circle is scraped round it
    const RX = 196, RY = 50, RC = [342, 284];
    flFloor((u, v, x, y, sc) => {
      const e = Math.hypot((x - RC[0]) / RX, (y - RC[1]) / RY), inside = e < 0.97;
      const H = (a, b) => flbNoise(a / 22, b / 6, 1401) + 0.35 * flbNoise(a / 6, b / 2.5, 1403);
      const rough = inside ? 0.06 : 0.18, h = H(u, v), gx = (H(u + 1, v) - h) * 7 * rough, gz = (H(u, v + 1) - h) * 5 * rough;
      // broom strokes: long faint lines across the swept ground
      const broom = inside ? (flbNoise(u / 40, v * 1.4, 1405) - 0.5) * 0.25 : 0;
      let n = [-gx, 1, 0.3 - gz + broom * 0.3]; const l = Math.hypot(...n);
      const R = inside ? (bayer(x, y) < 0.7 ? ASH2 : ASH) : (h + (bayer(x, y) - 0.5) * 0.3 > 0.75 ? ASH2 : ASH);
      return { R, n: n.map(q => q / l), bias: (h - 0.6) * 0.6 + (inside ? 0.3 : -0.4) - 1.1, depth: Math.max(0, 0.45 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.55, near: 1.6 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#0e0a16'));
    // the scraped circle: a groove, its far wall lit gold by the sun behind, a dark near lip
    for (let k = 0; k < 1400; k++) {
      const a = k / 1400 * TAU, x = Math.round(RC[0] + Math.cos(a) * RX), y = Math.round(RC[1] + Math.sin(a) * RY);
      if (y < FLOOR_TOP + 2) continue;
      if (hash2(Math.round(a * 40), 3, 1407) < 0.1) continue;          // scuffed through
      put(x, y, PK('#1a1424')); put(x, y - 1, PK(Math.sin(a) > 0 ? '#c8a070' : '#6a5a6a'));
    }

    // ---- the standing stones: rough slabs, the sun rimming their right edges; old sword cuts across their faces
    const marks = [];
    const slab = (cx, base, h, w, s, o = {}) => {
      const half = w / 2;
      for (let y = Math.floor(base - h - 4); y < base; y++) {
        const t = (base - y) / h, hw = half * (1 - 0.18 * t) + (hash2(y >> 2, s, 1411) - 0.5) * 1.6;
        for (let x = Math.floor(cx - hw - 1); x <= cx + hw + 1; x++) {
          const u = (x - cx) / hw; if (Math.abs(u) > 1) continue;
          // a slanted, broken top with rounded shoulders
          const top = base - h + u * h * 0.08 * (o.lean || 1) + Math.pow(Math.abs(u), 3) * 6 + (hash2(x >> 1, s, 1413) - 0.5) * 3;
          if (y < top) continue;
          const side = Math.abs(u) > 0.72 ? Math.sign(u) * (Math.abs(u) - 0.72) / 0.28 : 0;
          const fx = (hash2(Math.floor((x + s * 7) / 4), Math.floor(y / 5), 1415 + s) - 0.5) * 0.5, fy = (hash2(Math.floor(x / 4), Math.floor((y + s) / 5), 1417 + s) - 0.5) * 0.4;
          let n = [u * 0.35 + side * 0.8 + fx, (y - top < 3 ? 0.8 : 0) + fy, 0.8]; const l = Math.hypot(...n); n = n.map(q => q / l);
          const lichen = y > base - h * 0.4 && hash2(x >> 1, y >> 1, 1419 + s) < 0.12 * (1 - t);
          FL.px(x, y, lichen ? LICHEN : hash2(x >> 2, y >> 3, 1421 + s) < 0.25 ? STONE2 : STONE, n,
            { depth: o.depth || 0, ao: (base - y < 4 ? 0.5 : 0) + (Math.abs(u) > 0.92 ? 0.25 : 0) });
        }
      }
      // the cuts: two or three straight strokes, a dark groove with a pale lip; gold in the deepest part
      const nm = o.cuts ?? 3;
      for (let i = 0; i < nm; i++) {
        const ang = (hash2(i, s, 1423) < 0.5 ? -1 : 1) * (0.4 + hash2(i, s, 1425) * 0.6), len = Math.min(h * 0.5, 8 + hash2(s, i, 1427) * 10) * (o.cutK || 1);
        const mx = cx + (hash2(i, s, 1429) - 0.5) * w * 0.4, my = base - h * (0.35 + hash2(s, i, 1431) * 0.35);
        for (let k = -len / 2; k <= len / 2; k += 0.5) {
          const x = Math.round(mx + Math.cos(ang) * k), y = Math.round(my + Math.sin(ang) * k * 0.9);
          const deep = 1 - Math.abs(k) / (len / 2);
          put(x, y, PK(deep > 0.55 && hash2(x, y, 1433) < 0.7 ? '#e8b850' : '#1a1622')); put(x + 1, y - 1, PK('#9a94a8'));
          if (deep > 0.5) marks.push([x, y]);
        }
      }
      flShadow(cx - half, cx + half, base, h * 0.9, 0.85);
    };
    // the far side of the ring (small, between them a gap where the sun is), then the near sides, then the corners
    slab(74, 218, 70, 22, 1, { depth: 0.1, cutK: 0.8 }); slab(178, 208, 58, 18, 2, { depth: 0.14, cutK: 0.7, lean: -1 });
    slab(290, 204, 50, 16, 3, { depth: 0.18, cutK: 0.6 }); slab(378, 204, 52, 16, 4, { depth: 0.18, cutK: 0.6, lean: -1 });
    slab(560, 210, 64, 20, 5, { depth: 0.12, cutK: 0.8 });
    slab(24, 268, 104, 28, 6, { depth: 0.03 }); slab(620, 274, 110, 30, 7, { depth: 0.03, lean: -1 });
    slab(-6, 372, 120, 34, 8, { cuts: 2 }); slab(650, 378, 128, 34, 9, { cuts: 2, lean: -1 });
    // the gold in the cuts glows a little into the stone round it
    flbGlowAround(marks, 3, 2, [255, 200, 110], 0.28);

    // ---- his cloak, hung by its collar from the top of the stone behind him: crimson, gold-trimmed, falling in folds
    {
      const hx = 554, hy = 150, W = 18, L = 42;
      for (let y = hy; y < hy + L; y++) {
        const t = (y - hy) / L, sway = Math.sin(t * 2.2) * 2 * t, wl = 3 + t * W * 0.9, x0 = hx - wl * 0.7 + sway, x1 = hx + wl * 0.5 + sway;
        const hem = hy + L - 2 + Math.sin(t * 9) * 2;
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = (x - x0) / Math.max(1, x1 - x0), fold = Math.sin(u * Math.PI * 3.2 + t * 1.5);
          if (y > hem + Math.sin(x * 0.9) * 2) continue;
          let n = [fold * 0.7 + (u - 0.5) * 0.6, 0.1, 0.7]; const l = Math.hypot(...n); n = n.map(q => q / l);
          const trim = u < 0.08 || u > 0.92 || y > hem - 2 + Math.sin(x * 0.9) * 2;
          FL.px(x, y, trim ? MAT.gold : CLOAK, n, { ao: (fold < -0.6 ? 0.35 : 0) + (t < 0.08 ? 0.3 : 0) });
        }
      }
      flRock(hx - 1, hy + 1, 3, 2, MAT.gold, { seed: 81, lumps: 0.1 });          // the clasp
    }

    flShadowsApply();
    flPools();
    // a few loose stones and the broom, left against the stone on the left
    const stone = (x, y, rx, ry, s) => { fieldPool(c, x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4), [14, 10, 24], 0.55); flRock(x, y, rx, ry, STONE2, { seed: s, lumps: 0.7, flatBase: true, ao: 1.2 }); };
    stone(110, 230, 7, 4, 21); stone(520, 228, 6, 3, 22); stone(80, 330, 9, 5, 23); stone(590, 338, 8, 5, 24); stone(232, 210, 4, 2, 25);
    flbLimb(36, 262, 52, 214, 1.2, 1, MAT.wood, { seed: 31 });
    for (let k = 0; k < 9; k++) flbLimb(36, 262, 30 + k * 1.6, 270 + (k % 3), 0.6, 0.5, matGet('rgStraw', '#a08a58', { light: '#fff0c0' }), { seed: 40 + k });

    // the sun rims every edge facing it
    flRim(RING_SUN, [255, 214, 140], 0.7, { y0: -c.M, y1: FLOOR_TOP, w: 1 });
    flRim(RING_SUN, [255, 214, 140], 0.55, { y0: FLOOR_TOP, y1: AH + c.M, w: 1 });
    // the low light lying over the ground at the horizon
    for (let y = 174; y < 214; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = Math.sin(Math.PI * (y - 174) / 40) * 0.14 * Math.max(0, 1 - Math.abs(x - RING_SUN[0]) / 360);
      fieldShade(c, x, y, k, [255, 190, 120]);
    }
    flToStage(F);
    F.lights.push({ x: RING_SUN[0], y: RING_SUN[1] + 40, r: 240, col: [255, 200, 130], a: 0.16 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'duelring');
    S.bg = c.done(); S.front = fieldFront(c, 'ash');
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.duelring = null;

// the sun breathing a little; its warmth on the ground in front of him
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.duelring = {
  glow(g, t) {
    faBlob(g, RING_SUN[0], RING_SUN[1], 70, [255, 206, 130], 0.16 + 0.03 * Math.sin(t * 0.8));
    faBlob(g, RING_SUN[0], RING_SUN[1], 24, [255, 240, 200], 0.2 + 0.04 * Math.sin(t * 1.3));
    faBlob(g, 470, 262, 90, [255, 190, 110], 0.05 + 0.02 * Math.sin(t * 0.6));
  },
  // (v0.89.1, plan 43, sheet C13) cool grey ash lifted off the floor, drifting through slowly and tumbling
  front(q, t) {
    if (typeof faAsh === 'function') faAsh(q, t, { seed: 1671, n: 30, near: 0.3, wind: 6, fall: 2, sway: 8, y0: 60, y1: AH, pal: 'cool' });
  },
};
