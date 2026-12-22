'use strict';
// (v0.56.0) The fields rebuilt on the light engine (js/fieldlight.js): every set piece a lit shape, every light
// in the scene declared once and used both to paint the field and to light the fight. These replace the flat
// paintings in js/fields.js and js/fields2.js, field by field.

// ---- shared materials (each a hue-shifted ramp)
function flMats() {
  matGet('moss', '#5a7a44', { light: '#f0f0b0' }); matGet('ivy', '#3e6a3a', { light: '#e0f0a0' });
  matGet('bark', '#4a3428'); matGet('wood', '#6a4a32'); matGet('iron', '#3a3a4a', { cold: true });
  matGet('gold', '#c8963a', { light: '#fff4c0', glow: 0.5 }); matGet('maple', '#c8343a', { light: '#ffd080', glow: 0.5, shadow: '#3a1030' });
  matGet('mapleD', '#8a2232', { shadow: '#2a0a20' }); matGet('snow', '#c8d4ec', { cold: true, glow: 0.5, shadow: '#3a4070' });
  matGet('pearl', '#b8b0dc', { light: '#fff8ff', glow: 0.55, shadow: '#3a3060' });
}

// ================================================================ The Drowned Court
// One idea: an old stone court at the foot of the sea cliffs, half taken by the tide, at the hour the sun goes into
// the sea. (After the user's pictures of the stranger at the court: violet dusk, pink cloud, blue mountains in mist,
// an aqueduct far out, great pearly shells, lavender columns banded in gold, stairs the water runs down, a paper
// lantern, red maple.)
// Light: the sun sits on the horizon straight behind the court, so everything is rimmed in pink-gold on its edges
// and every shadow falls toward you, fanning out from it; the sky fills the tops violet; the iron lantern on the
// left and the stranger's paper lantern on the right each warm their own patch of stone; the wound tints the clouds.
FIELDS.tidecourt = {
  name: 'The Drowned Court', sun: { x: 300, y: 150 }, sunCol: [255, 170, 190], amb: [0.6, 0.56, 0.74],
  lit: {
    key: { dir: [0.05, 0.22, -0.55], col: [255, 176, 160], k: 1.0 },
    sky: [112, 104, 176], ground: [96, 84, 130], amb: 0.95, tint: 0.5,
    haze: [150, 128, 186], shadowCol: [40, 26, 64], shadowA: 0.55, shadowFrom: [300, 150],
    glint: { x: 300, y: 150, w: 16, s: 0.45, k: 0.9 },
    points: [
      { x: 128, y: 122, r: 96, col: [255, 186, 110], k: 1.1, z: 10, flame: true },
      { x: 512, y: 128, r: 120, col: [255, 176, 96], k: 0.8, z: 12, flame: true },
      { x: 300, y: 152, r: 230, col: [255, 150, 170], k: 0.45, z: -60, pool: false, stage: false },
      { x: 268, y: 58, r: 120, col: [255, 90, 90], k: 0.25, z: -40, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.tidecourt;
    flMats(); FL.begin(c, F.lit);
    const STONE = matGet('courtStone', '#8e88ae', { light: '#ffe8e0' }), STONE2 = matGet('courtStone2', '#7e7aa2', { light: '#ffe8e0' });
    const FAR = matGet('courtFar', '#6a6496'), WATER = matGet('courtWater', '#4a5090', { cold: true });

    // ---- the sky: violet above, rose and gold where the sun is going down, stars coming out high up
    flSky(c, [[0, '#13142c'], [0.3, '#211f46'], [0.55, '#383466'], [0.75, '#6a5288'], [0.9, '#b8708c'], [1, '#f0a898']], -c.M, 152,
      { x: 300, y: 150, rx: 200, ry: 70, a: 0.7, core: 0.25, c1: '#f8b8a0', c2: '#ffe0b8' });
    for (let i = 0; i < 110; i++) { const x = Math.floor(hash2(i, 1, 1001) * AW), y = Math.floor(hash2(i, 2, 1001) * 76); if (hash2(x, y, 1003) < 0.5 - y / 160) put(x, y, PK(hash2(i, 3, 1001) < 0.2 ? '#ffffff' : '#9a98d0')); }
    fieldWound(c, 268, 58, 0.8, '#5a3458');
    // clouds, lit from below and behind by the sun under them: rose undersides, violet tops
    const CLOUD = matGet('courtCloud', '#6a5a92', { light: '#ffd0b8', glow: 0.6, shadow: '#20183c' });
    FL.with({ key: { dir: [0, -0.7, -0.3], col: [255, 160, 150], k: 1.2 }, sky: [70, 60, 120] }, () => {
      flClouds([[80, 36, 170, 12, 1], [430, 22, 220, 14, 2], [610, 64, 140, 10, 3], [230, 92, 230, 9, 4], [520, 108, 160, 7, 5], [40, 116, 110, 6, 6]], CLOUD, { depth: 0.3 });
    });
    // ---- the far mountains: blue, shaded by slope, their tops rimmed by the sunset; mist in their feet
    flMountains(x => 120 - 18 * (0.55 * Math.sin(x * 0.021 + 2.2) + 0.3 * Math.sin(x * 0.057 + 6.6) + 0.15 * Math.sin(x * 0.13 + 11)) - 10 * Math.pow(Math.max(0, Math.sin(x * 0.03 + 1)), 3),
      152, FAR, { depth: 0.75, rim: 0.7, rimCol: '#e8a0b0', seed: 2 });
    fieldMist(c, 128, 152, '#9a8cc0', 0.5);
    flMountains(x => 140 - 8 * (0.6 * Math.sin(x * 0.03 + 5) + 0.4 * Math.sin(x * 0.081 + 1)), 152, FAR, { depth: 0.55, rim: 0.4, rimCol: '#c890b0', seed: 5 });
    fieldMist(c, 136, 152, '#a494c8', 0.55);
    // ---- the old aqueduct far out on the water: real arches of stone, hazy, one span fallen
    const AQ = matGet('courtAq', '#7a74a4');
    flMasonry(150, 124, 290, 28, AQ, { course: 4, len: 7, depth: 0.5, seed: 3,
      skip: (x, y) => { const p = (x - 150) % 32; return (x > 300 && x < 340 && y < 146) || (p > 5 && flArchHole(150 + Math.floor((x - 150) / 32) * 32 + 19, 136, 12, 200)(x, y)); } });
    // ---- the water: calm, holding the sky and everything standing in it
    for (let y = 150; y < 192; y++) for (let x = -c.M; x < AW + c.M; x++) FL.px(x, y, WATER, [0, 1, 0.2], { flat: true, wet: 1, noMark: true, depth: 0.3 * (1 - (y - 150) / 42) });
    // the great shells standing in the shallows: pearly fans, each rib a ridge that catches the sun on its edge
    const shell = (cx, base, r, s) => {
      for (let y = Math.floor(base - r); y <= base; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = x - cx, dy = base - y, d = Math.hypot(dx, dy * 1.08); if (d > r) continue;
        const an = Math.atan2(dy, dx), rib = Math.sin(an * 9 + s), lip = d > r - 2;
        if (lip && hash2(Math.round(an * 9), s, 1011) < 0.3) continue;
        const rad = d / r;
        let n = [Math.cos(an) * 0.55 * rad + rib * 0.7 * -Math.sin(an), Math.sin(an) * 0.55 * rad + rib * 0.7 * Math.cos(an), 0.6]; const l = Math.hypot(...n); n = n.map(q => q / l);
        FL.px(x, y, rad > 0.56 && rad < 0.6 && hash2(Math.round(an * 20), s, 1013) < 0.5 ? MAT.gold : MAT.pearl, n, { depth: 0.15, ao: lip ? 0 : (rib < -0.7 ? 0.35 : 0) + (dy < 3 ? 0.4 : 0) });
      }
    };
    shell(236, 187, 34, 1); shell(326, 190, 22, 2); shell(104, 191, 16, 3); shell(420, 189, 27, 4);
    // the columns: lavender stone, round, banded in gold, hung with ivy; the far ones hazy
    flColumn(214, 134, 172, 4, STONE2, { depth: 0.45, broken: 5, seed: 1, cap: false });
    flColumn(392, 140, 168, 3, STONE2, { depth: 0.5, broken: 4, seed: 2, cap: false });
    flColumn(160, 128, 191, 8, STONE, { flutes: 4, bands: [8, 40], bandR: MAT.gold, depth: 0.12, broken: 8, seed: 3, ivy: 0.5 });
    flColumn(464, 106, 189, 7, STONE, { flutes: 4, bands: [10, 46], bandR: MAT.gold, depth: 0.14, broken: 6, seed: 4, ivy: 0.4 });
    flColumn(46, -12, 192, 11, STONE, { flutes: 5, bands: [60, 64, 120, 124], bandW: 2, bandR: MAT.gold, seed: 5, cap: false, ivy: 0.35 });
    // ---- the stairs on the right: treads and risers lit as real steps, a wall at their side, the water
    // sheeting down each riser and foaming off each lip; a broken arch at the top
    const SX = 478, SW = 20, SH = 11, N = 8;
    flMasonry(556, -c.M, AW + c.M - 556, 112, STONE2, { course: 9, len: 14, seed: 7, moss: 0.25, skip: flArchHole(612, 62, 20, 200) });
    flArchRing(612, 62, 20, STONE, { thick: 6, n: 9 });
    flIvy(556, 0, 84, 56, MAT.ivy, 7, 0);
    // the steps, top first so each lower one sits in front: a lit tread, a riser in its own shade under the lip
    for (let i = N - 1; i >= 0; i--) {
      const x = SX + i * SW, y = 198 - (i + 1) * SH;
      for (let yy = y; yy < 198 - i * SH; yy++) for (let xx = x; xx < AW + c.M; xx++) {
        const f = yy - y, n = f < 3 ? [0, 0.95, 0.3] : f === 3 ? [0, 0.4, 1] : [0, -0.1, 1];
        FL.px(xx, yy, f < 3 ? STONE : STONE2, n, { ao: f > 3 ? Math.max(0, 0.55 - (f - 4) * 0.12) : 0, bias: xx - x < 2 ? -1 : (hash2(xx >> 3, i, 1027) - 0.5) * 0.8 });
      }
      for (let xx = x; xx < AW + c.M; xx++) if (hash2(xx >> 2, i, 1029) < 0.3) FL.px(xx, y, MAT.moss, [0, 1, 0.3]);          // moss on the back of each tread
    }
    // the stairs' side wall, its stones facing the court
    flMasonry(SX - 8, 198 - N * SH, 8, N * SH, STONE2, { course: SH, len: 8, seed: 8, skip: (x, y) => y < 198 - Math.floor((x - SX + 8) / SW + 1) * SH });
    // the stream coming down the middle of the stairs: over each lip it falls as a short sheet, then runs along
    // the tread to the next (fieldFall paints each fall as a body of water)
    for (let i = N - 1; i >= 0; i--) {
      const x = 560 + Math.round(Math.sin(i * 1.3) * 4) - Math.max(0, 3 - i) * 0, y = 198 - (i + 1) * SH;
      fieldFall(c, { x, top: y, bot: y + SH + (i === 0 ? 0 : 0), w0: 6, w1: 7, seed: 10 + i });
      for (let yy = y; yy < y + SH; yy++) for (let xx = x - 8; xx < x + 8; xx++) FL.mark(xx, yy);
    }
    // ---- the court's back edge: big cut blocks, some sunk, the tide foaming in over them
    for (let x = -c.M, k = 0; x < SX - 8; x += 22, k++) { const sunk = hash2(k, 0, 1031) < 0.3; flBox(x, sunk ? 194 : 190, 21, sunk ? 4 : 8, STONE, { topH: 2 }); }
    for (let x = -c.M; x < SX - 10; x++) { const y = 188 + Math.round(Math.sin(x * 0.07) * 1.5); if (hash2(x >> 1, 1, 39) < 0.8) put(x, y, PK('#eef0ff')); if (hash2(x, 2, 39) < 0.5) put(x, y + 1, PK('#a8b4e0')); }
    // the water holds the sky, the mountains, the aqueduct, the shells and the columns, broken by ripples
    flReflect(150, 151, 188, { a: 0.75, ripple: 1.5, tint: [60, 70, 140], fade: 60, x1: SX - 8 });
    // ---- the lanterns: the court's iron one, its glass lit; the stranger's paper lantern on a wooden post
    flColumn(124, 112, 192, 1, MAT.iron, { cap: false });
    for (let i = 0; i < 6; i++) FL.px(125 + i, 112, MAT.iron, [0, 1, 0.5]);
    const lamp = (lx, ly, paper) => {
      for (let y = 0; y < (paper ? 15 : 10); y++) for (let x = -6; x <= 6; x++) {
        const e = Math.hypot(x / (paper ? 6.2 : 3.6), (y - (paper ? 7 : 5)) / (paper ? 7.6 : 5.5)); if (e > 1) continue;
        const rib = paper ? y % 4 === 1 : Math.abs(x) === 2;
        FL.put(lx + x, ly + y, PK(e > 0.85 ? (paper ? '#c8803a' : '#2a2430') : rib ? (paper ? '#e0a050' : '#3a3040') : e < 0.45 ? '#fff4d0' : '#f8c878'));
      }
      if (paper) for (let j = 0; j < 6; j++) FL.put(lx, ly + 15 + j, PK(j < 2 ? '#3a2a24' : '#c84040'));
    };
    lamp(128, 116, false);
    flColumn(501, 116, 196, 1, MAT.wood, { cap: false });
    for (let i = 0; i < 14; i++) FL.px(500 + i, 116, MAT.wood, [0, 1, 0.5]);
    lamp(512, 120, true);
    // ---- red maple over the court: branches from the top left, the crown in lit clumps
    { let bx = -c.M, by = 4; for (let i = 0; i < 160; i++) { bx += 1; by += hash2(i >> 3, 1, 1041) < 0.5 ? 0.15 : 0.3; for (let j = 0; j < 2; j++) FL.px(bx, by + j, MAT.bark, [0, j ? -0.5 : 0.6, 0.8]); } }
    const clumps = []; for (let k = 0; k < 18; k++) { const u = k / 17; clumps.push([-6 + u * 172 + (hash2(k, 1, 1043) - 0.5) * 14, 6 + u * 30 + hash2(k, 2, 1043) * 16, 13 - u * 6]); }
    flCrown(clumps, MAT.maple, {});
    // the sunset rims every edge that faces it
    flRim([300, 150], [255, 196, 170], 0.7, { y0: 0, y1: 199, w: 1 });
    // ---- the floor: wet lavender flagstones in perspective, worn pale in the middle, moss in the joints
    flFloor(flFlags({ w: 40, h: 17, R: [STONE, STONE2, matGet('courtStone3', '#948eb2', { light: '#ffe8e0' }), matGet('courtStone4', '#867c9c', { light: '#ffe0d0' })], joint: matGet('courtJoint', '#3a3458'), moss: 1, worn: 0.5, seed: 2 }), { far: 0.6, near: 1.7, wet: 1 });
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#2e2a4a'));
    // the wet stone holds a faint image of everything along the court's edge; the tide pools hold it clearly
    flReflect(FLOOR_TOP, FLOOR_TOP + 1, FLOOR_TOP + 70, { a: 0.28, ripple: 0.6, tint: [90, 80, 140], fade: 70 });
    const POOLS = [[70, 236, 34, 7], [586, 252, 40, 8], [120, 344, 60, 12], [520, 350, 70, 13], [330, 214, 22, 4]];
    for (const [px, py, rx, ry] of POOLS) {
      const inPool = (x, y) => Math.hypot((x - px) / rx, (y - py) / ry) + (hash2(x >> 2, y >> 1, 93) - 0.5) * 0.12 < 1;
      flReflect(FLOOR_TOP, py - ry, py + ry + 1, { a: 0.85, ripple: 1, tint: [60, 60, 120], fade: 400, squash: 0.9, mask: inPool, x0: px - rx, x1: px + rx + 1 });
      for (let x = px - rx; x <= px + rx; x++) for (let y = py - ry; y <= py + ry; y++) if (inPool(x, y) && !inPool(x, y - 1)) put(x, y, PK('#d8d4f4'));
    }
    // red leaves on the stones and in the pools, at the edges
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, 1, 751) * AW), y = 206 + Math.floor(hash2(i, 2, 751) * 150); if (Math.abs(x - 320) < 210 && Math.abs(y - FIGHT_Y) < 46) continue; flCrown([[x, y, 1.6]], MAT.maple); }
    // ---- shadows: the lantern posts, the column, the stairs and the court's own edge, all fanned from the sun
    flShadow(122, 126, 196, 70, 0.9); flShadow(500, 503, 199, 80, 0.9); flShadow(SX, AW + 8, 199, 40, 0.7);
    flShadow(36, 58, 199, 90, 0.8); flShadow(150, 170, 199, 40, 0.5); flShadow(456, 472, 199, 50, 0.5);
    flShadowsApply();
    flPools();
    flKnee(FLOOR_TOP, AH + c.M, 118, 0.3);          // (2026-12-22) the wet shine held down: the fight's bloom burnt it to a white patch that hid every hit
    flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'tidecourt');
    S.bg = c.done(); S.front = fieldFront(c, 'court');
  },
};

// ---------------------------------------------------------------- set pieces shared by the rebuilt fields

// A temple roof seen from the front: rows of curved tiles (each row a ridge that catches the light on its top),
// eaves that sweep up at the ends, a dark underside, a ridge beam with a gold finial. x0..x0+w at the eave line y,
// h tall. R: tiles; o.depth
function flRoof(x0, y, w, h, R, o = {}) {
  const lift = o.lift ?? 4;
  for (let j = 0; j < h; j++) {
    const v = j / h, inset = Math.round((1 - v) * h * 0.7);          // the roof narrows toward the ridge
    for (let x = x0 + inset - 3; x < x0 + w - inset + 3; x++) {
      const u = (x - x0) / w, endLift = Math.pow(Math.abs(u - 0.5) * 2, 4) * lift, yy = Math.round(y - j - endLift * (1 - v * 0.6));
      const row = j % 3, n = row === 0 ? [0, 0.95, 0.35] : row === 1 ? [0, 0.6, 0.8] : [0, 0.1, 1];
      FL.px(x, yy, R, n, { depth: o.depth, ao: row === 2 ? 0.3 : 0, bias: (hash2(x >> 1, j, 1101) - 0.5) * 0.5 });
    }
  }
  // the underside of the eaves, in its own shade, and the eave's lit lip
  for (let x = x0 - 3; x < x0 + w + 3; x++) {
    const u = (x - x0) / w, yy = Math.round(y - Math.pow(Math.abs(u - 0.5) * 2, 4) * lift);
    FL.px(x, yy, R, [0, 1, 0.2], { depth: o.depth, bias: 1.5 });
    for (let k = 1; k < 3; k++) FL.px(x, yy + k, R, [0, -1, 0.3], { depth: o.depth, ao: 0.6 });
  }
  const top = y - h;
  for (let x = x0 + Math.round(h * 0.7) - 4; x < x0 + w - Math.round(h * 0.7) + 4; x++) { FL.px(x, top, R, [0, 1, 0.5], { depth: o.depth, bias: 1 }); FL.px(x, top + 1, R, [0, 0, 1], { depth: o.depth, ao: 0.3 }); }
  if (o.finial !== false) for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) if (j < 3 || i === 0) FL.px(x0 + (w >> 1) + i, top - 1 - j, MAT.gold, [i * 0.7, 0.6, 0.7], { depth: o.depth });
}

// A temple hall: stone plinth, red lacquered posts, lit paper windows (emissive, their light registered by the
// field), a tiled roof. Returns nothing; the field lists the windows' light itself.
function flHall(x0, y, w, wallH, o = {}) {
  const STONE = o.stone, WOOD = matGet('lacquer', '#8a2e2a', { light: '#ffd0a0', shadow: '#2a0c18' });
  flBox(x0 - 2, y, w + 4, 3, STONE, { topH: 1, depth: o.depth });
  for (let yy = y - wallH; yy < y; yy++) for (let x = x0; x < x0 + w; x++) {
    const p = (x - x0) % 7, post = p < 2;
    if (post) { FL.px(x, yy, WOOD, [p === 0 ? -0.5 : 0.4, 0, 1], { depth: o.depth }); continue; }
    const pane = yy > y - wallH + 2 && yy < y - 2;
    if (pane) FL.px(x, yy, WOOD, [0, 0, 1], { depth: o.depth, emit: (p === 4 || (yy - y) % 3 === 0) ? '#c87838' : hash2(x, yy, 1111) < 0.15 ? '#fff0c0' : '#f8c870' });
    else FL.px(x, yy, WOOD, [0, yy < y - wallH + 2 ? -0.6 : 0, 1], { depth: o.depth, ao: 0.4 });
  }
  flRoof(x0 - 5, y - wallH, w + 10, o.roofH || 8, o.roof, { depth: o.depth, lift: o.lift ?? 4 });
}

// Cobbles for flFloor: rounded stones of uneven size packed in rows, each domed (lit on top and on the light's
// side), dark earth between, grass in the gaps away from the fight. o: R (ramps), gap, grass, size, seed
function flCobbles(o) {
  const GW = o.w || 20, GH = o.h || 11, s = o.seed || 1, Rs = o.R;
  const pt = (gx, gy) => [gx * GW + (gy % 2 ? GW / 2 : 0) + (hash2(gx, gy, 1121 + s) - 0.5) * GW * 0.6, gy * GH + (hash2(gy, gx, 1123 + s) - 0.5) * GH * 0.5];
  return (u, v, x, y, sc) => {
    const gy0 = Math.round(v / GH), gx0 = Math.round(u / GW);
    let d1 = 1e9, d2 = 1e9, best = null;
    for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) {
      const [px, py] = pt(gx, gy), d = Math.hypot(u - px, (v - py) * 1.6);
      if (d < d1) { d2 = d1; d1 = d; best = [gx, gy, px, py]; } else if (d < d2) d2 = d;
    }
    const mid = 1 - clamp(Math.hypot((x - 320) / 280, (y - FIGHT_Y) / 80), 0, 1), gap = (d2 - d1) * sc;
    if (gap < 1.6) {
      if (o.grass && mid < 0.45 && hash2(x, y, 1125) < (0.5 - mid) * o.grass) return { R: MAT.moss, n: [0, 1, 0.5], bias: 1 };
      return { R: o.gapR || Rs[0], n: [0, 1, 0.2], bias: -2.4 + Math.min(1, mid * 1.3) * 2.1, ao: 0.5 * (1 - mid) };
    }
    const [gx, gy, px, py] = best, R = Rs[Math.floor(hash2(gx, gy, 1127 + s) * Rs.length)];
    const du = (u - px) / (GW * 0.55), dv = (v - py) / (GH * 0.55), dome = Math.min(1, gap / 5);
    const q = 1 - Math.min(1, mid * 1.3) * 0.92, n = [du * 0.7 * q, 1 - Math.min(0.9, (du * du + dv * dv) * 0.5 * q), 0.25 - dv * 0.9 * q]; const l = Math.hypot(...n);
    return { R, n: n.map(q => q / l), ao: gap < 3 ? 0.35 * q : 0, bias: ((hash2(gx, gy, 1129) - 0.5) * 1.2 + (dome - 1) * 0.5) * q - 0.6 };
  };
}

// ================================================================ Mistpine Hollow
// One idea: the old mountain road at the hour the sun drops between the peaks, mist filling the valleys below.
// (After the user's pictures of the rival and the duelist on the road.)
// Light: the sun low between two peaks on the right, gold, behind everything: rims every edge, throws long shadows
// toward you and to the left; the violet sky fills the tops; the warm stone bounces from below; the stone
// lantern lights the boulders and road round it; the temple's windows glow across the valley.
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.mistpine = null;
FIELDS.mistpine = {
  name: 'Mistpine Hollow', sun: { x: 470, y: 96 }, sunCol: [255, 190, 150], amb: [0.62, 0.56, 0.72],
  lit: {
    key: { dir: [0.35, 0.25, -0.6], col: [255, 196, 140], k: 1.05 },
    sky: [122, 100, 170], ground: [120, 96, 110], amb: 0.95, tint: 0.5,
    haze: [196, 160, 200], shadowCol: [44, 26, 60], shadowA: 0.55, shadowFrom: [470, 96],
    glint: null,
    points: [
      { x: 588, y: 162, r: 100, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 375, y: 104, r: 50, col: [255, 180, 100], k: 0.7, z: 8, pool: false, stage: false },
      { x: 470, y: 96, r: 260, col: [255, 180, 140], k: 0.4, z: -70, pool: false, stage: false },
      { x: 190, y: 44, r: 110, col: [255, 90, 100], k: 0.2, z: -40, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.mistpine;
    flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('mpRock', '#7a6e94', { light: '#ffe0c0' }), ROCKD = matGet('mpRockD', '#5e5480'), FAR = matGet('mpFar', '#6a5a90', { light: '#ffd0c0' });
    const PINE = matGet('mpPine', '#3a4a5a', { light: '#d0e0a0', shadow: '#1a1430' }), PINEF = matGet('mpPineF', '#5a5a86');
    const COB = [matGet('mpCob1', '#8a8098', { light: '#ffe4c4' }), matGet('mpCob2', '#7c7290', { light: '#ffe4c4' }), matGet('mpCob3', '#968aa4', { light: '#ffe4c4' })];
    const TILE = matGet('mpTile', '#3e3a5a', { light: '#c8b0d0' }), CLOUD = matGet('mpCloud', '#7a5c94', { light: '#ffd8a8', glow: 0.6, shadow: '#2a1a44' });

    // ---- sky: violet to rose to gold at the peaks, the sun's glow round it
    flSky(c, [[0, '#22244c'], [0.25, '#3a386c'], [0.5, '#76588e'], [0.72, '#c47896'], [0.88, '#f0a08c'], [1, '#f8d098']], -c.M, 132,
      { x: 470, y: 96, rx: 150, ry: 70, a: 0.65, core: 0.2, c1: '#ffc898', c2: '#fff0c8' });
    FL.with({ key: { dir: [0.4, -0.6, -0.3], col: [255, 190, 150], k: 1.2 }, sky: [80, 60, 120] }, () => {
      const list = []; for (let i = 0; i < 26; i++) list.push([hash2(i, 1, 1201) * (AW + 40) - 20, 8 + hash2(i, 2, 1201) * 66, 20 + hash2(i, 3, 1201) * 40, 3 + hash2(i, 4, 1201) * 3, i]);
      flClouds(list, CLOUD, { depth: 0.2 });
    });
    fieldWound(c, 190, 44, 0.9, '#6a3a5a');
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (Math.hypot(x, y) < 7.5) put(470 + x, 96 + y, PK(Math.hypot(x, y) < 5 ? '#fff6dc' : '#ffe0a8'));
    // ---- peaks: far and hazy, then nearer; each shaded by slope with the sun on its right faces
    flMountains(x => 110 - 26 * Math.pow(Math.abs(Math.sin(x * 0.012 + 0.6)), 1.4) - 10 * Math.sin(x * 0.041 + 2) - 4 * Math.sin(x * 0.13), 150, FAR, { depth: 0.7, rim: 0.8, rimCol: '#ffc8a8', seed: 3 });
    fieldMist(c, 100, 140, '#c8a8c8', 0.45);
    flMountains(x => 128 - 16 * Math.pow(Math.abs(Math.sin(x * 0.017 + 2.2)), 1.2) - 6 * Math.sin(x * 0.06 + 1), 160, FAR, { depth: 0.5, rim: 0.5, rimCol: '#f0b0a0', seed: 6 });
    fieldMist(c, 118, 156, '#c0aad0', 0.55);
    // ---- the temple on its cliff across the valley: rock with ledges, three halls, the falls under them
    for (let i = 0; i < 10; i++) flRock(384 + (hash2(i, 1, 1203) - 0.5) * 16, 102 + i * 8, 22 + i * 1.2, 9, ROCK, { depth: 0.35, lumps: 0.9, seed: i + 1, ao: 0.4 });
    for (let i = 0; i < 40; i++) { const x = 362 + hash2(i, 1, 1209) * 46, y = 104 + Math.floor(hash2(i, 2, 1209) * 9) * 8; flCrown([[x, y, 1.5]], MAT.moss, { depth: 0.35 }); }
    flHall(366, 98, 26, 8, { stone: ROCK, roof: TILE, depth: 0.3, roofH: 7 });
    flHall(392, 120, 18, 6, { stone: ROCK, roof: TILE, depth: 0.3, roofH: 6 });
    flHall(352, 140, 16, 6, { stone: ROCK, roof: TILE, depth: 0.35, roofH: 5 });
    fieldFall(c, { x: 409, top: 122, bot: 174, w0: 4, w1: 7, seed: 5, lean: 1 });
    fieldFall(c, { x: 362, top: 146, bot: 174, w0: 3, w1: 4, seed: 6 });
    fieldMist(c, 150, 186, '#c8bcd8', 0.6);
    // ---- pine slopes on both sides: far pines hazy, then the slope, then near pines rimmed by the sun
    for (let i = 0; i < 46; i++) { const x = Math.floor(hash2(i, 1, 821) * AW), side = x < 300 ? 1 - x / 300 : x > 470 ? (x - 470) / 170 : 0; if (side <= 0.05) continue; flPine(x, Math.round(176 - side * 40 + hash2(i, 2, 821) * 8), Math.round(14 + hash2(i, 3, 821) * 10), PINEF, { depth: 0.45, wide: 0.28 }); }
    for (let y = 146; y < 199; y++) for (let x = -c.M; x < AW + c.M; x++) if (bayer(x, y) < Math.min(1, 0.2 + (y - 146) / 22)) put(x, y, PK(y < 166 ? '#c8bcd8' : y < 182 ? '#bcb0d4' : '#aea2c8'));
    for (let x = -c.M; x < AW + c.M; x++) { const side = x < 300 ? 1 - x / 300 : x > 470 ? (x - 470) / 170 : 0; if (side < 0.08) continue; const top = Math.round(196 - side * 56 + Math.sin(x * 0.05) * 2); for (let y = top; y < 199; y++) FL.px(x, y, ROCKD, [Math.sign(300 - x) * -0.3, 0.6, 0.6], { depth: 0.25, ao: (y - top) / 40, bias: hash2(x >> 2, y >> 2, 1205) < 0.2 ? 1 : 0 }); }
    for (let i = 0; i < 28; i++) { const x = Math.floor(hash2(i, 1, 823) * AW), side = x < 260 ? 1 - x / 260 : x > 500 ? (x - 500) / 140 : 0; if (side <= 0.1) continue; flPine(x, Math.round(198 - side * 26 + hash2(i, 2, 823) * 6), Math.round(26 + side * 30 + hash2(i, 3, 823) * 14), PINE, { wide: 0.3 }); }
    // ---- the rope fence along the road's back: posts lit on their sun side, rope sagging, each post's shadow
    for (let k = 0; k < 9; k++) {
      const x = 300 + k * 26, top = Math.round(172 + k * 0.8);
      for (let y = top; y < 200; y++) for (let i = 0; i < 4; i++) FL.px(x + i, y, MAT.wood, [i < 2 ? -0.6 : 0.6, y < top + 2 ? 0.8 : 0, 0.8], { ao: y > 196 ? 0.4 : 0 });
      if (k < 8) for (const ry of [178, 188]) for (let i = 4; i < 26; i++) { const u = (i - 4) / 22, yy = Math.round(ry + k * 0.8 + Math.sin(Math.PI * u) * 3); FL.px(x + i, yy, MAT.wood, [0, 0.8, 0.6], { bias: 1 }); FL.px(x + i, yy + 1, MAT.wood, [0, -0.6, 0.6]); }
      flShadow(x, x + 3, 199, 30, 0.7);
    }
    // ---- the stone lantern: tiers of cut stone, its window lit, moss on its cap
    { const lx = 588, L = matGet('mpLantern', '#8a84a0', { light: '#fff0d8' });
      flBox(lx - 9, 190, 18, 8, L, { topH: 2 }); flBox(lx - 3, 178, 6, 12, L, { topH: 0 }); flBox(lx - 10, 172, 20, 4, L, { topH: 2 });
      flBox(lx - 7, 158, 14, 14, L, { topH: 0 });
      for (let y = 160; y < 168; y++) for (let x = -4; x <= 4; x++) FL.px(lx + x, y, L, [0, 0, 1], { emit: Math.abs(x) < 2 && y > 161 ? '#fff4c8' : x === 0 || y === 164 ? '#6a4028' : '#f8c060' });
      for (let j = 0; j < 7; j++) for (let x = -12 + j; x <= 12 - j; x++) FL.px(lx + x, 157 - j, j < 2 && hash2(x, j, 1207) < 0.6 ? MAT.moss : L, [x / 14, 0.8, 0.5]);
      for (let j = 0; j < 3; j++) FL.px(lx, 149 - j, L, [0, 0.6, 0.8]);
      flShadow(lx - 9, lx + 9, 199, 46, 0.85);
    }
    // ---- mossy boulders at the road's edges, each lit by the sun's rim and the lantern
    for (const [bx, by, w, h, s] of [[30, 202, 30, 22, 1], [82, 202, 15, 11, 2], [540, 203, 22, 15, 3], [622, 206, 26, 26, 4]]) { flRock(bx, by - h * 0.5, w, h * 0.6, ROCK, { moss: MAT.moss, lumps: 0.7, seed: s }); flShadow(bx - w * 0.8, bx + w * 0.8, 203, h * 1.2, 0.8); }
    // ---- red maple: branches in from the top right, the crown in lit clumps; a red shrub at the left foot
    { let bx = AW + c.M, by = 4; for (let i = 0; i < 160; i++) { bx -= 1; by += hash2(i >> 3, 2, 833) < 0.5 ? 0.12 : 0.3; for (let j = 0; j < 2; j++) FL.px(bx, by + j, MAT.bark, [0, j ? -0.5 : 0.6, 0.8]); } }
    const cl = []; for (let k = 0; k < 18; k++) { const u = k / 17; cl.push([AW + 4 - u * 170, 6 + u * 30 + hash2(k, 2, 835) * 16, 13 - u * 6]); }
    flCrown(cl, MAT.maple); flCrown([[124, 194, 10], [112, 198, 7], [138, 198, 7]], MAT.maple);
    flShadow(104, 144, 201, 18, 0.6);
    flRim([470, 96], [255, 214, 160], 0.75, { y0: 0, y1: 206 });
    // ---- the road: cobbles in perspective, warm light lying along the stones toward the sun
    flFloor(flCobbles({ R: COB, gapR: matGet('mpGap', '#3e3448'), grass: 1.6, w: 26, h: 14 }), { far: 0.6, near: 1.6 });
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#2a2438'));
    for (let i = 0; i < 30; i++) { const x = Math.floor(hash2(i, 1, 859) * AW), y = 206 + Math.floor(hash2(i, 2, 859) * 150); if (Math.abs(x - 320) < 200 && Math.abs(y - FIGHT_Y) < 50) continue; flCrown([[x, y, 1.6]], MAT.maple); }
    flShadowsApply(); flPools(); flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mistpine');
    S.bg = c.done(); S.front = fieldFront(c, 'road');
  },
};

// ================================================================ The Frozen Mere
// One idea: a lake frozen hard under a full moon, ringed by snowy pines and old ruins, a lake that holds the sky.
// (After the user's pictures of the bearer's sword and the duelist on the ice: blue night, full moon high on the
// right, ruined arches on the left, a cliff on the right whose water froze in terraces, pines in blue fog, a paper
// lantern standing on the ice, plates of ice meeting in pale cracks, everything mirrored.)
// Light: the moon behind and to the right, cold and white: every edge toward it rimmed, the tops of things lit, the
// faces toward you in blue sky-light; shadows run toward you from it across the ice; the lantern makes one warm
// patch on the ice and its glow stands upside down in it; the ice mirrors all of it.
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.mere = null;
FIELDS.mere = {
  name: 'The Frozen Mere', sun: { x: 504, y: 36 }, sunCol: [190, 210, 255], amb: [0.5, 0.56, 0.74],
  lit: {
    key: { dir: [0.3, 0.6, -0.35], col: [200, 216, 255], k: 1.1 },
    sky: [70, 90, 160], ground: [60, 70, 120], amb: 1.0, tint: 0.45,
    haze: [90, 110, 170], shadowCol: [14, 18, 50], shadowA: 0.6, shadowFrom: [504, 36],
    glint: { x: 504, y: 198, w: 10, s: 0.3, k: 0.7 },
    points: [
      { x: 452, y: 176, r: 110, col: [255, 180, 100], k: 0.8, z: 10, flame: true, fy: 204 },
      { x: 504, y: 36, r: 240, col: [200, 220, 255], k: 0.35, z: -60, pool: false, stage: false },
      { x: 206, y: 46, r: 100, col: [255, 90, 110], k: 0.2, z: -40, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.mere;
    flMats(); FL.begin(c, F.lit);
    const STONE = matGet('mrStone', '#6a7098', { cold: true, shadow: '#141a3a' }), ROCK = matGet('mrRock', '#3e4670', { cold: true, shadow: '#0c1030' });
    const FAR = matGet('mrFar', '#2c3864', { cold: true, shadow: '#0a0e2c' }), SNOW = matGet('mrSnow', '#b4c4e4', { cold: true, glow: 0.6, shadow: '#28306a' });
    const PINE = matGet('mrPine', '#24304e', { cold: true, shadow: '#0a0e24' }), PINEF = matGet('mrPineF', '#34446e', { cold: true });
    const ICE = [matGet('mrIce1', '#3e5486', { cold: true, glow: 0.5, shadow: '#101a40' }), matGet('mrIce2', '#46608e', { cold: true, glow: 0.5, shadow: '#101a40' }), matGet('mrIce3', '#3a4e80', { cold: true, glow: 0.5, shadow: '#101a40' })];
    const CLOUD = matGet('mrCloud', '#2e3a6a', { cold: true, glow: 0.4, shadow: '#0a0e2a' }), REED = matGet('mrReed', '#6a5a46');

    // ---- sky: deep night to a blue band at the peaks, stars, the moon and its halo, the wound
    flSky(c, [[0, '#060818'], [0.35, '#0e1636'], [0.7, '#1e2c5a'], [1, '#3a4c80']], -c.M, 170,
      { x: 504, y: 36, rx: 70, ry: 50, a: 0.16, core: 0.25, c1: '#2e3e72', c2: '#5a6ca0' });
    for (let i = 0; i < 110; i++) { const x = Math.floor(hash2(i, 1, 1301) * AW), y = Math.floor(hash2(i, 2, 1301) * 130) - 4; if (Math.hypot(x - 504, y - 36) < 30) continue; put(x, y, PK(hash2(i, 3, 1301) < 0.15 ? '#ffffff' : hash2(i, 3, 1301) < 0.5 ? '#a8b8e0' : '#6a7aaa')); if (hash2(i, 4, 1301) < 0.06) { put(x - 1, y, PK('#6a7aaa')); put(x + 1, y, PK('#6a7aaa')); put(x, y - 1, PK('#6a7aaa')); put(x, y + 1, PK('#6a7aaa')); } }
    fieldWound(c, 206, 46, 0.85, '#5a2a48');
    // the moon: a lit sphere, its seas darker, brightest toward its upper right
    for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) {
      const d = Math.hypot(x, y) / 13; if (d > 1) continue;
      const sea = hash2((x + 20) >> 2, (y + 20) >> 2, 1303) < 0.35 || Math.hypot(x + 4, y - 3) < 4, lit = 0.6 + 0.4 * ((x - y) / 26 + 0.5);
      const v = clamp(lit - (sea ? 0.18 : 0) + (bayer(504 + x, 36 + y) - 0.5) * 0.15 - (d > 0.9 ? 0.1 : 0), 0, 1);
      put(504 + x, 36 + y, PK(v > 0.85 ? '#ffffff' : v > 0.7 ? '#eef2fc' : v > 0.55 ? '#d4dcf0' : '#b0bcdc'));
    }
    // clouds: thin dark bands, lit from above and on their moon side
    FL.with({ key: { dir: [0.3, 0.8, -0.2], col: [210, 224, 255], k: 1.1 }, sky: [30, 40, 80] }, () => {
      const list = []; for (let i = 0; i < 20; i++) list.push([hash2(i, 1, 1305) * (AW + 60) - 30, 20 + hash2(i, 2, 1305) * 70, 30 + hash2(i, 3, 1305) * 60, 2.5 + hash2(i, 4, 1305) * 2.5, i]);
      flClouds(list.filter(l => Math.hypot(l[0] - 504, l[1] - 36) > 34), CLOUD, { depth: 0.1 });
    });
    // ---- the mountains: one great snowy peak in the middle, nearer ridges, each face lit by the moon or not
    flMountains(x => 156 - 70 * Math.pow(Math.max(0, 1 - Math.abs(x - 300) / 150), 1.6) - 22 * Math.pow(Math.max(0, 1 - Math.abs(x - 420) / 70), 1.4) - 10 * Math.pow(Math.abs(Math.sin(x * 0.03 + 1.2)), 1.3) - 3 * Math.sin(x * 0.11 + 1), 176, FAR, { depth: 0.4, snow: SNOW, snowLine: 7, rim: 0.7, rimCol: '#e0e8ff', seed: 2 });
    fieldMist(c, 140, 176, '#3a4c84', 0.45);
    flMountains(x => 168 - 12 * Math.pow(Math.abs(Math.sin(x * 0.024 + 0.4)), 1.2) - 4 * Math.sin(x * 0.07 + 2), 188, FAR, { depth: 0.25, snow: SNOW, snowLine: 3, rim: 0.4, rimCol: '#c8d4f4', seed: 5 });
    fieldMist(c, 160, 190, '#4a5c94', 0.45);
    // ---- the pine forest round the far shore: far rows in fog, then a near row with snow on its tiers
    for (let i = 0; i < 110; i++) { const x = Math.floor(hash2(i, 1, 1307) * (AW + 20)) - 10; if (x > 540) continue; flPine(x, Math.round(190 + hash2(i, 2, 1307) * 6), Math.round(16 + hash2(i, 3, 1307) * 18), PINEF, { depth: 0.3, snow: SNOW, wide: 0.3 }); }
    fieldMist(c, 178, 198, '#4a5c94', 0.35);
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash2(i, 1, 1309) * 540); if (x > 140 && x < 430 && hash2(i, 4, 1309) < 0.75) continue; flPine(x, 198, Math.round(30 + hash2(i, 3, 1309) * 30), PINE, { snow: SNOW, wide: 0.3, depth: 0.12 }); }
    // ---- the cliff on the right: rock in three terraces, snow deep on each ledge, the water frozen as it fell
    const cliffX = y => Math.round(528 + Math.sin(y * 0.07) * 4 + (y < 66 ? (66 - y) * 0.4 : 0) - (y > 110 ? 8 : 0) - (y > 156 ? 10 : 0));
    for (let y = 40; y < 199; y++) for (let x = cliffX(y); x < AW + c.M; x++) {
      const e = x - cliffX(y), strata = Math.sin(y * 0.55 + x * 0.12 + Math.sin(x * 0.05) * 2), blk = hash2(x >> 3, y >> 2, 1311);
      let n = [e < 3 ? -0.8 : (blk - 0.5) * 0.6, strata > 0.6 ? 0.6 : strata < -0.7 ? -0.5 : 0, 0.8]; const l = Math.hypot(...n); n = n.map(q => q / l);
      FL.px(x, y, ROCK, n, { ao: strata < -0.7 ? 0.4 : 0, bias: (blk - 0.5) * 0.8 });
    }
    for (const ly of [66, 110, 156]) for (let x = cliffX(ly) - 7; x < AW + c.M; x++) {
      const d = 3 + Math.round(1.5 * Math.sin(x * 0.2 + ly) + hash2(x >> 1, ly, 1313) * 2);
      for (let j = -d; j < 1; j++) FL.px(x, ly + j, SNOW, [0, j === -d ? 1 : 0.5, j === -d ? 0.3 : 0.8], { bias: j === -d ? 0.6 : 0 });
      for (let j = 1; j < 3; j++) FL.px(x, ly + j, ROCK, [0, -1, 0.3], { ao: 0.7 });
      if (hash2(x, ly, 1315) < 0.35) for (let j = 0; j < 2 + Math.floor(hash2(x, ly, 1317) * 6); j++) FL.px(x, ly + 1 + j, SNOW, [0.3, 0, 1], { bias: 1 - j * 0.3 });
    }
    fieldFall(c, { x: 590, top: 66, bot: 110, w0: 9, w1: 13, frozen: true, seed: 1, lean: -2 });
    fieldFall(c, { x: 582, top: 110, bot: 156, w0: 13, w1: 19, frozen: true, seed: 2, lean: -3 });
    fieldFall(c, { x: 572, top: 156, bot: 198, w0: 18, w1: 28, frozen: true, seed: 3, lean: -2 });
    fieldFall(c, { x: 624, top: 112, bot: 156, w0: 4, w1: 6, frozen: true, seed: 4 });
    for (let y = 66; y < 199; y++) for (let x = 548; x < AW + c.M; x++) FL.mark(x, y);
    // the ruin on the cliff's top: a broken arch of frosted stone, snow on its tops
    { const hole = flArchHole(596, 34, 14, 70), broke = (x, y) => x < 566 && y < 22 + (x - 552) * 0.9;
      flMasonry(552, 6, AW + c.M - 552, 60, STONE, { course: 7, len: 11, seed: 3, skip: (x, y) => hole(x, y) || broke(x, y), aoAt: (x, y) => y > 56 ? 0.3 : 0 });
      flArchRing(596, 34, 14, STONE, { thick: 5, n: 7 });
      for (let x = 550; x < AW + c.M; x++) { const top = x < 566 ? Math.ceil(22 + (x - 552) * 0.9) : x > 579 && x < 613 ? 14 : 6; const d = 2 + Math.round(hash2(x >> 1, 3, 1319) * 2); for (let j = 0; j < d; j++) FL.px(x, top - d + j + 1, SNOW, [0, 1 - j * 0.3, 0.4], { bias: 0.5 }); }
      for (let x = 584; x < 608; x += 2) if (hash2(x, 1, 1321) < 0.7) { const ay = 34 - Math.sqrt(Math.max(0, 196 - (x - 596) ** 2)) + 1; for (let j = 0; j < 2 + Math.floor(hash2(x, 2, 1321) * 6); j++) FL.px(x, ay + j, SNOW, [0.3, 0, 1], { bias: 1.2 - j * 0.3 }); } }
    // ---- the old arches on the left, frost-blue stone, snow lying on every top, icicles in the curves
    for (const [ax, w, top, r, s] of [[-10, 84, 36, 20, 1], [92, 52, 104, 14, 2]]) {
      const cx = ax + w / 2, spring = top + r + 14, hole = flArchHole(cx, spring, r, 199);
      flMasonry(ax, top, w, 199 - top, STONE, { course: 8, len: 12, seed: s + 5, skip: hole, aoAt: (x, y) => (y > 190 ? 0.4 : 0) + (Math.abs(x - cx) < r + 3 && y > spring - r ? 0.2 : 0) });
      flArchRing(cx, spring, r, STONE, { thick: 6, n: 9 });
      for (let x = ax - 2; x < ax + w + 2; x++) { const d = 3 + Math.round(hash2(x >> 1, s, 1323) * 3); for (let j = 0; j < d; j++) FL.px(x, top - d + j + 1, SNOW, [0, 1 - j * 0.25, 0.4], { bias: 0.4 }); if (hash2(x, s, 1325) < 0.3) for (let j = 0; j < 2 + Math.floor(hash2(x, s, 1327) * 7); j++) FL.px(x, top + 1 + j, SNOW, [0.3, 0, 1], { bias: 1 - j * 0.25 }); }
      for (let x = Math.round(cx - r + 3); x < cx + r - 3; x += 2) if (hash2(x, s, 1329) < 0.6) { const ay = spring - Math.sqrt(Math.max(0, r * r - (x - cx) ** 2)) / 1.05 + 1; for (let j = 0; j < 2 + Math.floor(hash2(x, s, 1331) * 7); j++) FL.px(x, ay + j, SNOW, [0.3, 0, 1], { bias: 1.2 - j * 0.3 }); }
      // frost patches on the stone, catching the moon
      for (let i = 0; i < w * 2; i++) { const x = ax + Math.floor(hash2(i, s, 1333) * w), y = top + Math.floor(hash2(i, s, 1335) * (199 - top)); if (!hole(x, y)) FL.px(x, y, SNOW, [0.3, 0.6, 0.7], { bias: -0.5 }); }
      flShadow(ax, ax + w, 199, 90, 0.75);
    }
    // ---- the near shore: a low snow bank with stones in it, along the back of the ice
    for (let x = -c.M; x < AW + c.M; x++) { if (x > 548) continue; const h = Math.max(0, Math.round(3 + 2 * Math.sin(x * 0.07) + 2 * Math.sin(x * 0.19 + 1))); for (let j = 0; j < h; j++) FL.px(x, 198 - j, SNOW, [0, 0.4 + j / h * 0.6, 0.7], { ao: j === 0 ? 0.3 : 0 }); }
    for (const [x, y, rx, ry, s] of [[176, 196, 12, 6, 1], [214, 198, 7, 4, 2], [396, 197, 10, 5, 3], [520, 198, 14, 7, 4], [306, 198, 6, 3, 5]]) { flRock(x, y, rx, ry, ROCK, { snow: SNOW, lumps: 0.7, seed: s, flatBase: true }); flShadow(x - rx, x + rx, 199, ry * 3, 0.6); }
    // dead reeds standing out of the snow, lit along one side
    for (let i = 0; i < 30; i++) { const left = i < 16, x = left ? 150 + Math.floor(hash2(i, 1, 1337) * 60) : 470 + Math.floor(hash2(i, 1, 1337) * 50), h = 10 + Math.floor(hash2(i, 3, 1337) * 14), lean = (hash2(i, 4, 1337) - 0.5) * 0.3; for (let j = 0; j < h; j++) FL.px(x + Math.round(lean * j), 199 - j, REED, [0.6, 0.3, 0.7], { bias: j > h - 3 ? 1 : 0 }); }
    // ---- the paper lantern on its post, standing on the ice
    { const lx = 452;
      for (let y = 150; y < 200; y++) for (let i = 0; i < 2; i++) FL.px(lx + 10 + i, y, MAT.wood, [i ? 0.6 : -0.6, 0, 0.8], { ao: y > 196 ? 0.4 : 0 });
      for (let x = lx - 1; x < lx + 13; x++) for (let j = 0; j < 2; j++) FL.px(x, 150 + j, MAT.wood, [0, j ? -0.5 : 0.8, 0.6]);
      for (let y = 152; y < 164; y++) FL.px(lx, y, MAT.iron, [0, 0, 1]);
      for (let y = 164; y < 188; y++) { const v = (y - 164) / 24, w = Math.round(9 * Math.sin(Math.PI * (0.12 + v * 0.76))); for (let x = -w; x <= w; x++) { const u = x / (w + 0.5), rib = (y - 164) % 4 === 0, core = Math.hypot(u, (v - 0.55) * 1.6) < 0.45; FL.px(lx + x, y, MAT.wood, [0, 0, 1], { emit: rib ? '#c86a30' : core ? (hash2(x, y, 1339) < 0.3 ? '#fff4d0' : '#ffe0a0') : Math.abs(u) > 0.8 ? '#d07838' : '#f8b860' }); } }
      for (let x = -4; x <= 4; x++) { FL.px(lx + x, 163, MAT.wood, [0, 0.6, 0.8]); FL.px(lx + x, 188, MAT.wood, [0, -0.6, 0.8]); }
      for (let y = 189; y < 196; y++) FL.px(lx + ((y & 1) ? 0 : 1) - 0.5, y, MAT.maple, [0, 0, 1], { emit: y > 193 ? '#a82a30' : '#d8404a' });
      flShadow(lx - 1, lx + 12, 199, 30, 0.7);
    }
    flRim([504, 36], [226, 236, 255], 0.7, { y0: -c.M, y1: 199 });
    // ---- the ice: plates of black-blue ice, each a touch tilted so it takes the moon on its own, the moon's path
    // across it toward you; then everything above mirrored into it; then the pale cracks where the plates meet
    const PW = 70, PH = 26, ppt = (gx, gy) => [gx * PW + (gy % 2 ? PW / 2 : 0) + (hash2(gx, gy, 1341) - 0.5) * PW * 0.7, gy * PH + (hash2(gy, gx, 1343) - 0.5) * PH * 0.6];
    const plate = (u, v) => { const gy0 = Math.round(v / PH), gx0 = Math.round(u / PW); let d1 = 1e9, d2 = 1e9, b = null; for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) { const [px, py] = ppt(gx, gy), d = Math.hypot(u - px, (v - py) * 2.2); if (d < d1) { d2 = d1; d1 = d; b = [gx, gy]; } else if (d < d2) d2 = d; } return [b, d2 - d1]; };
    flFloor((u, v, x, y) => {
      const [[gx, gy]] = plate(u, v), mid = 1 - clamp(Math.hypot((x - 320) / 280, (y - FIGHT_Y) / 80), 0, 1);
      const R = ICE[Math.floor(hash2(gx, gy, 1345) * ICE.length)], tx = (hash2(gx, gy, 1347) - 0.5) * 0.25, tz = (hash2(gy, gx, 1349) - 0.5) * 0.25;
      const n = [tx, 1, 0.25 + tz], l = Math.hypot(...n);
      return { R, n: n.map(q => q / l), bias: -1.6 + (hash2(gx, gy, 1351) - 0.5) * 0.6 * (1 - mid * 0.6) };
    }, { far: 0.6, near: 1.6, wet: 1 });
    flReflect(198, 199, AH + c.M, { a: 0.75, tint: [40, 60, 120], fade: 220, ripple: 0.4 });
    flFloor((u, v, x, y, sc) => {
      const [, gap] = plate(u, v); if (gap * sc > 1.1) return null;
      const mid = 1 - clamp(Math.hypot((x - 320) / 260, (y - FIGHT_Y) / 70), 0, 1);
      if (hash2(x, y, 1353) > 0.6 - mid * 0.4) return null;
      return { R: SNOW, n: [0, 1, 0.4], bias: mid > 0.5 ? -2.2 : -1.2 };
    }, { far: 0.6, near: 1.6 });
    for (const [x, y, len, dir, s] of [[40, 232, 110, 0.1, 1], [480, 218, 80, 0.3, 2], [190, 334, 140, -0.1, 3], [566, 304, 60, 2.8, 4]]) fieldCrack(c, x, y, len, dir, s, false, '#b8ccec', '#14203e');
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#8a9cc8'));
    // the lantern's glow standing in the ice under it
    for (let y = 200; y < 250; y++) { const w = 3 + (y - 200) * 0.08, k = 1 - (y - 200) / 50; for (let x = -w; x <= w; x++) if (bayer(452 + x, y) < k * 0.5 * (1 - Math.abs(x) / (w + 1)) && hash2(x, y, 1355) < 0.8) put(452 + x, y, PK(k > 0.6 ? '#ffd890' : '#d88850')); }
    // ---- snow drifted into the front corners, lit on its tops
    for (let x = -c.M; x < AW + c.M; x++) {
      const side = Math.max(0, 1 - Math.min(x + 8, AW + 8 - x) / 120), h = Math.round(side * side * 56 + Math.sin(x * 0.05) * 4 * side); if (h <= 0) continue;
      const base = AH + c.M - 1 - Math.round(side * 34), slope = Math.sign(320 - x) * side;
      for (let j = 0; j < h; j++) FL.px(x, base - j, SNOW, [slope * 0.5, 0.3 + (j / h) * 0.7, 0.7], { ao: j < 4 ? 0.3 : 0, noMark: true });
    }
    flShadowsApply(); flPools(); flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'mere');
    S.bg = c.done(); S.front = fieldFront(c, 'snow');
  },
};

// smooth value noise (0..1) for ground and rock: hash corners, eased between
function flNoise(x, y, s = 1) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, e = t => t * t * (3 - 2 * t);
  const a = hash2(xi, yi, 1401 + s), b = hash2(xi + 1, yi, 1401 + s), c = hash2(xi, yi + 1, 1401 + s), d = hash2(xi + 1, yi + 1, 1401 + s);
  return (a + (b - a) * e(fx)) * (1 - e(fy)) + (c + (d - c) * e(fx)) * e(fy);
}

// An iron lantern hung from a post's arm: a little roofed cage with lit glass. (x, y): the flame
function flIronLantern(x, y, o = {}) {
  for (let j = -9; j <= 6; j++) for (let i = -5; i <= 5; i++) {
    const roof = j < -5 && Math.abs(i) <= (j + 9) * 1.4, cap = j >= 5 && Math.abs(i) <= 3, cage = j >= -5 && j < 5 && Math.abs(i) <= 4;
    if (!roof && !cap && !cage) continue;
    if (roof || cap) { FL.px(x + i, y + j, MAT.iron, [i * 0.15, roof ? 0.7 : -0.6, 0.6], { depth: o.depth }); continue; }
    const bar = Math.abs(i) === 4 || i === 0 || j === -5 || j === 4;
    FL.px(x + i, y + j, MAT.iron, [Math.sign(i) * 0.5, 0, 1], { depth: o.depth, emit: bar ? null : Math.hypot(i, j * 0.8) < 2.2 ? '#fff4c8' : '#f8b858' });
  }
  for (let j = -12; j < -9; j++) FL.px(x, y + j, MAT.iron, [0, 0, 1], { depth: o.depth });
}
// a wooden post with an arm reaching out to hang that lantern from. side: +1 arm to the right
function flLanternPost(px, top, base, lx, ly, o = {}) {
  for (let y = top; y < base; y++) for (let i = 0; i < 4; i++) FL.px(px + i, y, MAT.wood, [i < 2 ? -0.6 : 0.6, y === top ? 0.8 : 0, 0.8], { ao: base - y < 3 ? 0.4 : 0, bias: hash2(px, y >> 2, 1411) < 0.2 ? -0.6 : 0 });
  const a0 = Math.min(px, lx), a1 = Math.max(px + 4, lx + 1);
  for (let x = a0; x < a1; x++) for (let j = 0; j < 3; j++) FL.px(x, ly - 15 + j, MAT.wood, [0, j === 0 ? 0.8 : j === 2 ? -0.6 : 0, 0.7]);
  flIronLantern(lx, ly, o);
}

// ================================================================ The Cliff Road
// One idea: a ledge road along the mountain at the last of the light, the valley full of mist below and peaks going
// on for ever. (Area 1's fights.)
// Light: the sun has just gone behind the far peaks on the right: a gold rim on every ridge and stone, long shadows
// running left toward you; the violet sky fills the tops; the two lanterns are lit and warm the road round them.
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.cliff = null;
FIELDS.cliff = {
  name: 'The Cliff Road', sun: { x: 486, y: 40 }, sunCol: [255, 150, 110], amb: [0.6, 0.53, 0.64],
  lit: {
    key: { dir: [0.55, 0.3, -0.45], col: [255, 170, 120], k: 1.05 },
    sky: [120, 92, 150], ground: [110, 80, 90], amb: 0.95, tint: 0.5,
    haze: [190, 130, 150], shadowCol: [40, 22, 50], shadowA: 0.55, shadowFrom: [540, 150],
    points: [
      { x: 104, y: 122, r: 110, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 552, y: 126, r: 110, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 540, y: 150, r: 240, col: [255, 160, 110], k: 0.45, z: -80, pool: false, stage: false },
      { x: 486, y: 40, r: 110, col: [255, 90, 100], k: 0.22, z: -40, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.cliff;
    flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('crRock', '#6e5a6e', { light: '#ffd8b0' }), ROCKD = matGet('crRockD', '#4e3e56');
    const FAR = matGet('crFar', '#7a5a86', { light: '#ffc8a8' }), NEAR = matGet('crNear', '#4a3a5a', { light: '#ffc0a0' });
    const EARTH = [matGet('crEarth1', '#8a6a5a', { light: '#ffe0b8' }), matGet('crEarth2', '#7a5e54', { light: '#ffe0b8' })], PEB = matGet('crPeb', '#8a7a84', { light: '#ffe4c8' });
    const GRASS = matGet('crGrass', '#5a6a40', { light: '#f0e0a0' }), CLOUD = matGet('crCloud', '#9a5a72', { light: '#ffc890', glow: 0.6, shadow: '#3a1a40' });
    const PINE = matGet('crPine', '#3a3448', { light: '#e8c0a0', shadow: '#140c20' });

    // ---- sky: violet to rose to gold at the peaks; the glow where the sun went down
    flSky(c, [[0, '#171632'], [0.32, '#2e2752'], [0.58, '#64406a'], [0.8, '#b0605e'], [0.93, '#e09468'], [1, '#f4c088']], -c.M, 170,
      { x: 540, y: 150, rx: 170, ry: 60, a: 0.6, core: 0.25, c1: '#f0a070', c2: '#ffe0a8' });
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash2(i, 1, 1421) * AW), y = Math.floor(hash2(i, 2, 1421) * 50); put(x, y, PK(hash2(i, 3, 1421) < 0.3 ? '#d8d0f0' : '#7a70a0')); }
    fieldWound(c, 486, 40, 1);
    FL.with({ key: { dir: [0.5, -0.7, -0.3], col: [255, 180, 130], k: 1.2 }, sky: [70, 50, 100] }, () => {
      const list = [[150, 54, 170, 10, 1], [320, 34, 110, 7, 2], [580, 84, 140, 9, 3], [250, 100, 180, 9, 4], [430, 120, 140, 7, 5], [60, 126, 100, 7, 6], [390, 70, 90, 6, 7], [630, 112, 80, 6, 8]];
      flClouds(list, CLOUD, { depth: 0.15 });
    });
    // ---- the endless peaks: three ranges, palest and furthest first, each rimmed where the sun went down
    flMountains(x => 140 - 30 * Math.pow(Math.abs(Math.sin(x * 0.011 + 0.3)), 1.3) - 10 * Math.sin(x * 0.043 + 1) - 3 * Math.sin(x * 0.15), 170, FAR, { depth: 0.75, rim: 0.35, rimCol: '#f8c098', seed: 7 });
    fieldMist(c, 130, 168, '#c8909c', 0.5);
    flMountains(x => 152 - 22 * Math.pow(Math.abs(Math.sin(x * 0.016 + 1.7)), 1.2) - 7 * Math.sin(x * 0.07 + 2), 178, FAR, { depth: 0.55, rim: 0.3, rimCol: '#f0b090', seed: 8 });
    fieldMist(c, 146, 176, '#b08098', 0.5);
    flMountains(x => 168 - 14 * Math.pow(Math.abs(Math.sin(x * 0.02 + 0.6)), 1.1) - 4 * Math.sin(x * 0.09 + 3), 192, NEAR, { depth: 0.3, rim: 0.25, rimCol: '#e8a088', seed: 9 });
    for (let i = 0; i < 40; i++) { const x = 150 + Math.floor(hash2(i, 1, 1423) * 500), b = Math.round(178 + hash2(i, 2, 1423) * 12 - Math.max(0, (x - 420) / 20)); flPine(x, b, Math.round(8 + hash2(i, 3, 1423) * 10), PINE, { depth: 0.35, wide: 0.28 }); }
    fieldMist(c, 170, 196, '#a87894', 0.4);
    // ---- the rock face on the left: big blocks of layered stone, each block a plane of its own, the warm light on
    // the faces turned toward it, dark in the cracks between, moss on the ledges, ivy hanging
    const faceX = y => 60 + 100 * Math.pow(Math.max(0, y) / 198, 1.6) + (flNoise(y * 0.06, 3, 4) - 0.5) * 26 + (flNoise(y * 0.3, 1, 4) - 0.5) * 6;
    // facets: a jittered grid of cells, each cell one plane of broken rock; strata lines run across them
    const CW = 26, CH = 15, cpt = (gx, gy) => [gx * CW + (hash2(gx, gy, 1425) - 0.5) * CW * 0.9, gy * CH + (hash2(gy, gx, 1427) - 0.5) * CH * 0.8];
    for (let y = -c.M; y < 199; y++) for (let x = -c.M; x < faceX(y); x++) {
      const gx0 = Math.round(x / CW), gy0 = Math.round(y / CH); let d1 = 1e9, d2 = 1e9, b = null;
      for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) { const [px, py] = cpt(gx, gy), d = Math.hypot(x - px, (y - py) * 1.4); if (d < d1) { d2 = d1; d1 = d; b = [gx, gy, px, py]; } else if (d < d2) d2 = d; }
      const [gx, gy, px, py] = b, e = faceX(y) - x, crack = d2 - d1 < 1.2 && (hash2(gx, gy, 1429) < 0.35 || Math.abs(y - py) > CH * 0.4);
      const tx = (hash2(gx, gy, 1431) - 0.3) * 1.3, ty = (hash2(gy, gx, 1433) - 0.35) * 1.1, top = y - py < -CH * 0.3 ? 0.5 : 0;
      let n = [e < 3 ? 0.9 : tx + (x - px) / CW * 0.4, ty + top, 0.65]; const l = Math.hypot(...n); n = n.map(q => q / l);
      const strata = Math.abs(Math.sin(y * 0.35 + x * 0.06 + flNoise(x * 0.05, y * 0.05, 6) * 3)) < 0.08;
      const moss = n[1] > 0.55 && hash2(x >> 1, y >> 1, 1435) < 0.6;
      FL.px(x, y, moss ? MAT.moss : crack ? ROCKD : ROCK, n, { ao: crack ? 0.8 : strata ? 0.35 : e > 40 ? 0.2 : 0, bias: crack ? -2 : (hash2(gx, gy, 1437) - 0.5) * 0.9 });
    }
    for (let k = 0; k < 7; k++) { const y0 = 20 + k * 24 + Math.floor(hash2(k, 1, 1437) * 10); flIvy(faceX(y0) - 14, y0, 12, 16 + Math.floor(hash2(k, 2, 1437) * 24), MAT.ivy, k + 1); }
    for (const [x, y, r] of [[faceX(60) - 2, 60, 5], [faceX(110) - 3, 110, 6], [faceX(160) - 4, 160, 5]]) flCrown([[x, y, r], [x - 5, y + 2, r * 0.7]], MAT.ivy);
    flShadow(-c.M, faceX(198), 199, 50, 0.7);
    // ---- the rope fence along the drop, each post's shadow running left
    for (let k = 0; k < 15; k++) {
      const x = 170 + k * 32, top = 180 + (k % 2);
      for (let y = top; y < 200; y++) for (let i = 0; i < 3; i++) FL.px(x + i, y, MAT.wood, [i === 0 ? -0.6 : 0.7, y === top ? 0.8 : 0, 0.8], { ao: y > 196 ? 0.4 : 0 });
      if (k < 14) for (const ry of [184, 192]) for (let i = 3; i < 32; i++) { const u = (i - 3) / 29, yy = Math.round(ry + Math.sin(Math.PI * u) * 2.5); FL.px(x + i, yy, MAT.wood, [0, 0.8, 0.6], { bias: 0.6 }); }
      flShadow(x, x + 2, 199, 22, 0.6);
    }
    // ---- the cairn by the road: stacked stones, the top one smallest
    { let y = 199; for (const [w, h, s] of [[13, 6, 1], [10, 5, 2], [8, 4, 3], [5, 3, 4]]) { flRock(612 + (s % 2 ? 1 : -1), y - h * 0.5, w, h * 0.6, ROCK, { lumps: 0.5, seed: s + 20, moss: s === 1 ? MAT.moss : null }); y -= h; } flShadow(598, 626, 199, 30, 0.7); }
    // ---- the lantern posts
    flLanternPost(90, 104, 200, 104, 122); flShadow(90, 94, 199, 70, 0.6);
    flLanternPost(562, 108, 200, 552, 126); flShadow(562, 566, 199, 70, 0.6);
    // grass along the road's back edge
    for (let x = -c.M; x < AW + c.M; x++) { const h = Math.floor(flNoise(x * 0.15, 1, 5) * 5); for (let j = 0; j < h; j++) FL.px(x, 198 - j, GRASS, [hash2(x, j, 1439) - 0.5, 0.6, 0.7], { bias: j === h - 1 ? 0.8 : 0 }); }
    flRim([540, 150], [255, 200, 150], 0.7, { y0: -c.M, y1: 200 });
    // ---- the road: packed earth in perspective, two old wheel ruts running away, pebbles, grass at its edges
    flFloor((u, v, x, y, sc) => {
      const mid = 1 - clamp(Math.hypot((x - 320) / 280, (y - FIGHT_Y) / 80), 0, 1);
      const n1 = flNoise(u * 0.06, v * 0.12, 1), n2 = flNoise(u * 0.25, v * 0.5, 2);
      // the ruts: two shallow troughs along the road (v runs toward you, u across)
      const ru = Math.min(Math.abs(u - 60 - Math.sin(v * 0.02) * 8), Math.abs(u + 70 - Math.sin(v * 0.02 + 1) * 8)), rut = ru < 9 ? 1 - ru / 9 : 0;
      // pebbles: a few small domed stones, fewer where people fight
      const gx = Math.floor(u / 9), gy = Math.floor(v / 5), cxp = gx * 9 + hash2(gx, gy, 1441) * 9, cyp = gy * 5 + hash2(gy, gx, 1443) * 5, pr = 1.2 + hash2(gx, gy, 1445) * 1.6;
      const pd = Math.hypot(u - cxp, (v - cyp) * 1.8) / pr;
      if (pd < 1 && hash2(gx, gy, 1447) < 0.22 - mid * 0.12) { const du = (u - cxp) / pr; return { R: PEB, n: [du * 0.8, 1 - pd * 0.5, 0.4 - (v - cyp) / pr * 0.6], bias: 0 }; }
      if (pd < 1.5 && hash2(gx, gy, 1447) < 0.22 - mid * 0.12) return { R: EARTH[1], n: [0, 1, 0.3], ao: 0.5, bias: -1 };
      if (mid < 0.3 && n2 > 0.72 && hash2(x, y, 1449) < (0.3 - mid) * 3) return { R: GRASS, n: [hash2(x, y, 1451) - 0.5, 0.8, 0.5], bias: 0.5 };
      const R = n1 > 0.55 ? EARTH[0] : EARTH[1];
      const n = [(n2 - 0.5) * 0.25 * (1 - mid * 0.5) + (ru < 9 ? Math.sign(u - 60) * rut * 0.15 : 0), 1, 0.3 - rut * 0.15];
      const l = Math.hypot(...n);
      return { R, n: n.map(q => q / l), bias: (n1 - 0.5) * 1.2 - rut * 0.6, ao: rut * 0.25 };
    }, { far: 0.6, near: 1.6 });
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#3a2a38'));
    flShadowsApply(); flPools(); flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'cliff');
    S.bg = c.done(); S.front = fieldFront(c, 'road');
  },
};

// ================================================================ The Yard
// One idea: the town's old duelling court on a hill above the sea, at sunset; where every run starts.
// Light: the sun sits on the sea straight behind the court: everything rimmed gold, shadows fanning toward you;
// the blue sky fills the tops; the two lanterns on the gate pillars are lit and warm the stone round them.
FIELDS.yard = {
  name: 'The Yard', sun: { x: 334, y: 152 }, amb: [0.62, 0.57, 0.68],
  lit: {
    key: { dir: [0.02, 0.25, -0.6], col: [255, 200, 140], k: 1.0 },
    sky: [110, 110, 170], ground: [130, 100, 100], amb: 0.95, tint: 0.5,
    haze: [200, 150, 160], shadowCol: [36, 26, 60], shadowA: 0.55, shadowFrom: [334, 152],
    glint: { x: 334, y: 152, w: 14, s: 0.35, k: 0.35 },
    points: [
      { x: 119, y: 127, r: 110, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 521, y: 127, r: 110, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 334, y: 152, r: 250, col: [255, 180, 130], k: 0.45, z: -80, pool: false, stage: false },
      { x: 470, y: 44, r: 100, col: [255, 90, 100], k: 0.2, z: -40, pool: false, stage: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.yard;
    flMats(); FL.begin(c, F.lit);
    const STONE = matGet('ydStone', '#9a8890', { light: '#ffe8c8' }), STONED = matGet('ydStoneD', '#6a5a6a');
    const FLAG = [matGet('ydFlag1', '#8e7e8a', { light: '#ffe4c4' }), matGet('ydFlag2', '#83737f', { light: '#ffe4c4' }), matGet('ydFlag3', '#9a8a92', { light: '#ffe4c4' })];
    const HEAD = matGet('ydHead', '#5a4a6a', { light: '#ffc8a0' }), SEA = matGet('ydSea', '#3a4a82', { light: '#ffd8b0', glow: 0.6 });
    const CLOUD = matGet('ydCloud', '#9a7fa6', { light: '#ffc890', glow: 0.6, shadow: '#3a2a5a' }), STRAW = matGet('ydStraw', '#c8a050', { light: '#fff0b0' }), CLOTH = matGet('ydCloth', '#8a2a3a', { shadow: '#2a0a20' });

    // ---- sky: deep blue to peach at the sea, the sun on the water's edge
    flSky(c, [[0, '#1c2a56'], [0.3, '#2f4a86'], [0.55, '#6a65a2'], [0.74, '#c07f84'], [0.9, '#eaa878'], [1, '#f2c088']], -c.M, 156,
      { x: 334, y: 152, rx: 160, ry: 70, a: 0.55, core: 0.25, c1: '#f0b080', c2: '#ffe4b0' });
    for (let i = 0; i < 30; i++) { const x = Math.floor(hash2(i, 1, 1501) * AW), y = Math.floor(hash2(i, 2, 1501) * 40); put(x, y, PK(hash2(i, 3, 1501) < 0.3 ? '#e0e4ff' : '#8a94c8')); }
    fieldWound(c, 470, 44, 0.9);
    FL.with({ key: { dir: [0, -0.8, -0.3], col: [255, 190, 140], k: 1.25 }, sky: [70, 80, 140] }, () => {
      flClouds([[90, 46, 140, 9, 1], [300, 30, 100, 7, 2], [540, 60, 160, 10, 3], [210, 88, 120, 7, 4], [430, 106, 140, 8, 5], [40, 112, 80, 6, 6], [610, 96, 90, 6, 7]], CLOUD, { depth: 0.15 });
    });
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) { const d = Math.hypot(x, y); if (d < 12.5 && 152 + y < 154) put(334 + x, 152 + y, PK(d < 8 ? '#fff0c8' : '#f8d498')); }
    // ---- the sea: from the horizon toward the hill, darker as it comes; the sun's path laid on it, broken by swell
    for (let y = 154; y < 184; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const k = (y - 154) / 30, swell = Math.sin(x * 0.12 + y * 1.7) * 0.5 + Math.sin(x * 0.05 - y * 0.9) * 0.5;
      FL.px(x, y, SEA, [swell * 0.25, 1, 0.3 + swell * 0.2], { flat: true, wet: 1, noMark: true, bias: -0.6 - k * 0.8, depth: 0.25 * (1 - k) });
    }
    fill(-c.M, 153, AW + c.M * 2, 1, PK('#f0b890'));
    // headlands on both sides, hazy, rimmed by the sun
    flMountains(x => x < 200 ? 140 + Math.pow(x / 200, 2) * 30 + 4 * Math.sin(x * 0.08) : x > 470 ? 150 - Math.pow((x - 470) / 170, 1.2) * 22 + 3 * Math.sin(x * 0.1) : 999, 186, HEAD, { depth: 0.45, rim: 0.4, rimCol: '#ffc8a0', seed: 11 });
    // ---- the hill's edge: a balustrade of stone along the back of the court, its posts rimmed by the sun
    for (let x = -c.M; x < AW + c.M; x++) {
      for (let y = 176; y < 199; y++) {
        const rail = y < 180, base = y > 194, post = (x + 4) % 12 < 5;
        if (!rail && !base && !post) continue;
        const u = ((x + 4) % 12) / 5 - 0.5;
        FL.px(x, y, rail || base ? STONE : STONED, rail ? [0, y === 176 ? 0.9 : y === 179 ? -0.6 : 0.2, 0.8] : base ? [0, y === 195 ? 0.8 : 0, 1] : [u * 1.4, Math.sin((y - 180) * 0.45) * 0.5, 0.8], { ao: (base && y > 197 ? 0.4 : 0) + (post && !rail && !base ? 0.25 : 0), bias: -0.9 });
      }
    }
    // ---- the gate pillars: square stone, a cap, iron arms out to the lanterns
    for (const [px, lx] of [[96, 119], [528, 521]]) {
      flBox(px, 106, 16, 93, STONE, { topH: 0, aoAt: (x, y) => y > 194 ? 0.3 : 0 });
      flBox(px - 3, 100, 22, 6, STONE, { topH: 3 }); flBox(px - 1, 92, 18, 5, STONED, { topH: 2 });
      for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) <= 3 - j) FL.px(px + 8 + i, 89 - j, STONE, [i * 0.3, 0.8, 0.5]);
      for (let k = 0; k < 4; k++) for (let x = px - 3; x < px + 19; x++) if (hash2(x, k, 1503) < 0.3) FL.px(x, 107 + k * 22 + Math.floor(hash2(x, k, 1505) * 3), STONED, [0, -0.6, 0.8], { ao: 0.3 });
      const a0 = Math.min(px + 16, lx), a1 = Math.max(px, lx + 1);
      for (let x = lx < px ? lx : px + 16; x < (lx < px ? px : lx + 1); x++) { FL.px(x, 112, MAT.iron, [0, 0.8, 0.6]); FL.px(x, 113, MAT.iron, [0, -0.5, 0.6]); }
      flIronLantern(lx, 127);
      flShadow(px, px + 16, 199, 110, 0.75);
    }
    // ---- what stands round the court: a straw dummy on a post, a rack of practice swords, a barrel or two
    { const dx = 196;
      for (let y = 150; y < 199; y++) for (let i = 0; i < 3; i++) FL.px(dx + i, y, MAT.wood, [i === 0 ? -0.6 : 0.6, 0, 0.8]);
      for (let x = -16; x <= 18; x++) for (let j = 0; j < 3; j++) FL.px(dx + 1 + x, 160 + j, MAT.wood, [0, j === 0 ? 0.8 : j === 2 ? -0.6 : 0, 0.7]);
      flRock(dx + 1, 172, 9, 14, STRAW, { lumps: 0.9, seed: 31 }); flRock(dx + 1, 152, 6, 6, STRAW, { lumps: 0.8, seed: 32 });
      for (let x = -9; x <= 9; x++) { FL.px(dx + 1 + x, 168, MAT.bark, [0, 0, 1], { bias: -1 }); FL.px(dx + 1 + x, 178, MAT.bark, [0, 0, 1], { bias: -1 }); }
      for (let j = 0; j < 5; j++) for (let x = -5; x <= 5; x++) if (hash2(x, j, 1507) < 0.8) FL.px(dx + 1 + x, 157 + j, CLOTH, [x * 0.1, 0.3, 0.9]);
      flShadow(dx - 9, dx + 11, 199, 50, 0.7); }
    { const rx = 430;
      for (let y = 164; y < 199; y++) for (const px of [rx, rx + 40]) for (let i = 0; i < 3; i++) FL.px(px + i, y, MAT.wood, [i === 0 ? -0.6 : 0.6, 0, 0.8]);
      for (const ry of [168, 190]) for (let x = rx; x < rx + 43; x++) for (let j = 0; j < 2; j++) FL.px(x, ry + j, MAT.wood, [0, j ? -0.6 : 0.8, 0.7]);
      for (let k = 0; k < 6; k++) { const x = rx + 6 + k * 6, lean = (k % 2 ? 1 : -1) * 0.08; for (let j = 0; j < 30; j++) { const xx = x + Math.round(lean * j); FL.px(xx, 164 + j, j > 24 ? MAT.bark : MAT.wood, [-0.3, 0.2, 0.9], { bias: j > 24 ? -0.5 : 0.8 }); if (j === 22) for (let i = -2; i <= 2; i++) FL.px(xx + i, 164 + j, MAT.iron, [0, 0.6, 0.8]); } }
      flShadow(rx, rx + 43, 199, 40, 0.6); }
    for (const [bx, s] of [[590, 1], [608, 2]]) { for (let y = 178; y < 199; y++) { const v = (y - 178) / 21, w = 8 + Math.round(Math.sin(Math.PI * v) * 1.5); for (let x = -w; x <= w; x++) { const hoop = y === 181 || y === 195; FL.px(bx + x, y, hoop ? MAT.iron : MAT.wood, [x / (w + 1), 0, Math.sqrt(Math.max(0.1, 1 - (x / (w + 1)) ** 2))], { bias: (x + 40) % 4 === 0 ? -0.8 : 0 }); } } for (let x = -8; x <= 8; x++) FL.px(bx + x, 177, MAT.wood, [0, 1, 0.3]); flShadow(bx - 8, bx + 8, 199, 30, 0.6); }
    flRim([334, 152], [255, 214, 160], 0.75, { y0: -c.M, y1: 199 });
    // ---- the court: flagstones in perspective, worn pale where people fight, a ring of darker stone set in them
    const flags = flFlags({ w: 40, h: 16, R: FLAG, joint: STONED, moss: 1.2, worn: 0.8, seed: 3 });
    flFloor((u, v, x, y, sc) => {
      const e = Math.hypot((x - 320) / 236, (y - 290) / 46);
      if (Math.abs(e - 1) < 0.045 * (1 + (y - 240) / 200)) return { R: STONED, n: [0, 1, 0.3], bias: -0.6 + (Math.abs(e - 1) < 0.015 ? 1 : 0) };
      return flags(u, v, x, y, sc);
    }, { far: 0.6, near: 1.7, wet: 0.4 });
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#3a2c3c'));
    flShadowsApply(); flPools(); flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'yard');
    S.bg = c.done(); S.front = fieldFront(c, 'court');
  },
};

// ================================================================ The Wayside Shrine
// One idea: the stone shrine on the cliff road at sunset, where the mage was found; frost still lies where she fought.
// Light: a gold sun low on the right: the shrine's right faces and every edge toward it glow, its left side and the
// eaves' undersides fall into plum shade, shadows run long to the left; the two stone lanterns and the candle in
// the doorway warm the stone round them; the frost catches the sun.
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.shrine = null;
FIELDS.shrine = {
  name: 'The Wayside Shrine', sun: { x: 486, y: 150 }, sunCol: [255, 200, 120], amb: [0.66, 0.56, 0.56],
  lit: {
    key: { dir: [0.7, 0.25, -0.25], col: [255, 196, 120], k: 1.15 },
    sky: [130, 96, 140], ground: [130, 90, 90], amb: 0.9, tint: 0.5,
    haze: [220, 150, 140], shadowCol: [50, 24, 50], shadowA: 0.55, shadowFrom: [486, 150],
    points: [
      { x: 160, y: 158, r: 100, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 480, y: 158, r: 100, col: [255, 190, 110], k: 0.8, z: 12, flame: true },
      { x: 320, y: 162, r: 60, col: [255, 170, 90], k: 0.9, z: 10, stage: false },
      { x: 486, y: 150, r: 260, col: [255, 190, 120], k: 0.45, z: -80, pool: false, stage: false },
      { x: 250, y: 196, r: 70, col: [150, 190, 255], k: 0.3, z: 6, pool: false },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put, fill } = c, F = FIELDS.shrine;
    flMats(); FL.begin(c, F.lit);
    const STONE = matGet('shStone', '#9a8890', { light: '#ffe8c0' }), STONED = matGet('shStoneD', '#5e4e5e'), TILE = matGet('shTile', '#3e3248', { light: '#ffc890' });
    const PAV = [matGet('shPav1', '#a08e86', { light: '#ffe8c0' }), matGet('shPav2', '#958380', { light: '#ffe8c0' }), matGet('shPav3', '#a8968c', { light: '#ffe8c0' })];
    const RIDGE = matGet('shRidge', '#a8607a', { light: '#ffd0a0' }), RIDGEN = matGet('shRidgeN', '#5e3450', { light: '#ffb890' });
    const CLOUD = matGet('shCloud', '#c0706a', { light: '#ffe0a0', glow: 0.6, shadow: '#5a2a50' }), ROPE = matGet('shRope', '#c8a470', { light: '#fff0c0' }), FROST = matGet('shFrost', '#b8c8e4', { cold: true, glow: 0.6 });

    // ---- sky: gold at the horizon, rose, then violet; the sun low on the right with its haze
    flSky(c, [[0, '#1e1a3a'], [0.32, '#4a2f5a'], [0.58, '#a8505a'], [0.78, '#e88a50'], [0.92, '#f4b860'], [1, '#f8d488']], -c.M, 182,
      { x: 486, y: 150, rx: 150, ry: 70, a: 0.65, core: 0.25, c1: '#fcc880', c2: '#fff0c0' });
    fieldWound(c, 150, 60, 0.9);
    FL.with({ key: { dir: [0.6, -0.6, -0.3], col: [255, 210, 140], k: 1.2 }, sky: [90, 60, 110] }, () => {
      flClouds([[60, 92, 120, 8, 1], [300, 46, 130, 8, 2], [570, 96, 160, 10, 3], [240, 120, 180, 8, 4], [420, 132, 100, 6, 5], [130, 30, 90, 6, 6]], CLOUD, { depth: 0.15 });
    });
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x, y * 1.2); if (d < 11) put(486 + x, 150 + y, PK(d < 8 ? '#fff6dc' : '#ffe2a0')); }
    // ---- ridges behind, in the haze, rimmed gold
    flMountains(x => 166 - 20 * Math.pow(Math.abs(Math.sin(x * 0.014 + 2.1)), 1.2) - 6 * Math.sin(x * 0.06 + 1), 184, RIDGE, { depth: 0.6, rim: 0.4, rimCol: '#ffd8a0', seed: 13 });
    fieldMist(c, 156, 178, '#f0b088', 0.4);
    flMountains(x => 184 - 9 * Math.pow(Math.abs(Math.sin(x * 0.03 + 4.4)), 1.1) - 3 * Math.sin(x * 0.1), 199, RIDGEN, { depth: 0.2, rim: 0.3, rimCol: '#f8b888', seed: 14 });
    // ---- the shrine: a raised base, stone walls between four posts, a dark arched doorway, a wide curved roof
    const L = 230, R = 410;
    flBox(L - 10, 171, R - L + 20, 17, STONE, { topH: 3, aoAt: (x, y) => y > 184 ? 0.3 : 0 });
    flMasonry(L, 108, R - L, 60, STONE, { course: 8, len: 18, seed: 7, moss: 0.06, skip: (x, y) => x >= 302 && x < 340 && y >= 120 && !(y < 132 && Math.hypot(x - 320.5, (y - 132) * 1.2) > 18.5),
      aoAt: (x, y) => (y < 116 ? 0.5 : 0) + (x > R - 4 ? 0.3 : 0) });
    // the doorway: dark inside, the candle's warmth on its floor
    for (let y = 120; y < 168; y++) for (let x = 302; x < 340; x++) {
      if (y < 132 && Math.hypot(x - 320.5, (y - 132) * 1.2) > 18.5) continue;
      const g = Math.max(0, 1 - Math.hypot((x - 320) / 16, (y - 166) / 22));
      FL.put(x, y, bayer(x, y) < g * 0.8 ? PK(g > 0.6 ? '#6a3a28' : '#3a2026') : PK('#140e18'));
    }
    for (const [x, y] of [[320, 163], [320, 164]]) FL.put(x, y, PK(y === 163 ? '#ffd890' : '#8a4a28'));
    // the posts: round, red-brown wood, lit on the sun side
    for (const px of [L, 292, 340, R - 10]) for (let y = 108; y < 168; y++) for (let i = 0; i < 10; i++) {
      const u = (i - 4.5) / 5; FL.px(px + i, y, matGet('lacquer', '#8a2e2a', { light: '#ffd0a0', shadow: '#2a0c18' }), [u, y < 112 ? 0.7 : 0, Math.sqrt(Math.max(0.05, 1 - u * u))], { ao: y > 164 ? 0.4 : 0 });
    }
    // the roof: tile rows over a curved slope, the ridge catching the sun, eaves curling up, dark under them
    for (let x = L - 16; x < R + 16; x++) {
      const u = (x - 320) / 106, top = Math.round(82 + 20 * Math.pow(Math.abs(u), 1.5)), bot = Math.round(110 - 7 * Math.pow(Math.abs(u), 7));
      const slope = 30 * Math.pow(Math.abs(u), 0.5) * Math.sign(u) / 106;
      for (let y = top; y <= bot; y++) {
        const row = (y - top) % 4, ch = (x >> 2) % 2;
        let n = [slope * 3 + (ch ? 0.15 : -0.15), row === 0 ? 0.2 : 0.75, 0.6]; const l = Math.hypot(...n); n = n.map(q => q / l);
        if (bot - y < 2) { FL.px(x, y, TILE, [0, -1, 0.2], { ao: 0.7 }); continue; }
        FL.px(x, y, TILE, n, { ao: row === 0 ? 0.5 : 0, bias: y === top ? 1.6 : 0 });
      }
    }
    for (const fx of [270, 370]) for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) FL.px(fx + i, 80 - j, MAT.gold, [i ? 0.6 : -0.6, 0.4, 0.7]);
    // the worn steps up to the door
    for (let s = 0; s < 3; s++) flBox(288 - s * 7, 187 + s * 4, 64 + s * 14, 4, STONE, { topH: 2, aoAt: (x, y) => Math.abs(x - 320) < 20 ? -0.2 : 0 });
    // the offering box on the top step, and the incense burner beside the steps
    flBox(309, 178, 22, 8, MAT.wood, { topH: 2 }); for (let y = 178; y < 186; y++) for (let x = 309; x < 331; x += 4) FL.px(x, y, MAT.bark, [0, 0, 1], { bias: -1 });
    flBox(264, 186, 12, 8, MAT.iron, { topH: 2 }); for (let j = 0; j < 3; j++) for (let i = -4; i <= 4; i++) FL.px(270 + i, 183 - j, MAT.iron, [i * 0.2, 0.8, 0.5]);
    flShadow(L - 10, R + 10, 199, 90, 0.75);
    // ---- the stone lanterns: base, shaft, fire box with its window lit, a wide cap with its point
    for (const lx of [160, 480]) {
      const B = 198;
      flBox(lx - 11, B - 6, 22, 6, STONE, { topH: 2 }); flBox(lx - 4, B - 30, 8, 24, STONE, { topH: 0 }); flBox(lx - 9, B - 34, 18, 4, STONE, { topH: 2 });
      flBox(lx - 7, B - 46, 14, 12, STONE, { topH: 0 });
      for (let y = B - 43; y < B - 36; y++) for (let x = -4; x <= 4; x++) FL.px(lx + x, y, STONE, [0, 0, 1], { emit: Math.abs(x) < 2 && y > B - 42 ? '#fff4c8' : x === 0 ? '#8a5030' : '#f0a850' });
      for (let j = 0; j < 6; j++) for (let x = -13 + j * 1.5; x <= 13 - j * 1.5; x++) FL.px(lx + x, B - 47 - j, STONE, [x / 16, 0.8, 0.5], { bias: j === 0 ? -1 : 0 });
      for (let j = 0; j < 4; j++) FL.px(lx, B - 53 - j, STONE, [0.3, 0.6, 0.8]);
      flShadow(lx - 11, lx + 11, 199, 50, 0.75);
    }
    // ---- posts out to the sides and the prayer cords, hung with cloth strips (they flutter: js/fields-anim.js)
    for (const px of [62, 578]) { for (let y = 118; y < 199; y++) for (let i = 0; i < 4; i++) FL.px(px + i, y, MAT.wood, [i < 2 ? -0.6 : 0.6, y === 118 ? 0.8 : 0, 0.8], { ao: y > 195 ? 0.4 : 0 }); flShadow(px, px + 3, 199, 60, 0.6); }
    const STRIP = ['#ece4dc', '#c04450', '#e8b450', '#ece4dc', '#5a7ac0'];
    F.strips = [];
    const cord = (x0, y0, x1, y1, sag, thick) => {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag);
        FL.px(x, y, ROPE, [0, 0.8, 0.6], { bias: (x >> 1) % 3 === 0 ? 0.8 : 0 }); if (thick) FL.px(x, y + 1, ROPE, [0, -0.6, 0.6]);
        if ((x - x0) % 9 === 4) F.strips.push({ x, y: y + (thick ? 1 : 0), len: 5 + Math.floor(hash2(x, 1, 233) * 4), col: STRIP[Math.floor(x / 9) % STRIP.length] });
      }
    };
    cord(L, 114, R, 114, 6, true); cord(64, 119, L - 14, 108, 14, false); cord(R + 14, 108, 580, 119, 14, false);
    // grass at the foot of the walls and along the back
    for (let x = -c.M; x < AW + c.M; x++) { const h = Math.floor(flNoise(x * 0.2, 2, 7) * 4); for (let j = 0; j < h; j++) FL.px(x, 198 - j, MAT.moss, [hash2(x, j, 1601) - 0.5, 0.6, 0.7], { bias: j === h - 1 ? 0.8 : 0 }); }
    flRim([486, 150], [255, 220, 160], 0.75, { y0: -c.M, y1: 199 });
    // ---- the plaza: big swept squares in perspective, a carved ring round the middle, frost where she fought
    const flags = flFlags({ w: 44, h: 20, R: PAV, joint: STONED, moss: 0.8, worn: 0.6, seed: 5 });
    const FROSTS = [[276, 192, 26, 6], [160, 202, 30, 6], [214, 214, 40, 7], [96, 236, 30, 6]];
    flFloor((u, v, x, y, sc) => {
      for (const [fx, fy, rx, ry] of FROSTS) { const d = Math.hypot((x - fx) / rx, (y - fy) / ry) + (flNoise(x * 0.3, y * 0.5, 8) - 0.5) * 0.5; if (d < 1 && hash2(x, y, 1603) < 1.2 - d) return { R: FROST, n: [0, 1, 0.4], bias: (1 - d) * 1.2 - 0.6 }; }
      const e = Math.hypot((x - 320) / 232, (y - FIGHT_Y - 4) / 60);
      if (Math.abs(e - 1) < 0.03 * (1 + (y - 240) / 200)) return { R: STONED, n: [0, 1, 0.3], bias: -0.4 };
      return flags(u, v, x, y, sc);
    }, { far: 0.6, near: 1.7 });
    fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#4a3a44'));
    flShadowsApply(); flPools(); flToStage(F);
    if (typeof fieldFinish === 'function') fieldFinish(c, 'shrine');
    S.bg = c.done(); S.front = fieldFront(c, 'grass');
  },
};
