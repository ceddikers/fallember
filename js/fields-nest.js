'use strict';
// (plan 27 step 8) THE NEST: area 2's act 2 boss ground, inside the Hunter's storm. Built on the light engine
// (js/fieldlight.js), as the Storm Ridge is (js/fields-ridge.js).
// One idea: the eye of her storm, seen from the inside. Cloud walls all round, turning; above, a lid of cloud with
// the wound behind it. A flat crag at the top of the mountain, scattered with her feathers and old bones; at the back
// right her nest, woven out of whole dead trees, with the swords and shields of everyone who came up here stuck in it.
// Light: dark, cold, lit from inside the cloud wall by lightning. In the moving layer: the lid turning (it thins and
// lets the wound through once she is down), the walls closing in during Eye Wall, flashes in the wall, rain.
const NEST_EYE = [300, 40];          // where the wound is, behind the lid
const NEST_AT = [566, 212];          // the nest's middle
FIELDS.nest = {
  name: 'The Hunter\'s Nest', sun: { x: NEST_EYE[0], y: NEST_EYE[1] }, sunCol: [180, 190, 240], amb: [0.5, 0.54, 0.7], lanterns: [],
  lit: {
    key: { dir: [0.1, 0.9, -0.4], col: [160, 170, 230], k: 0.75 },
    sky: [60, 66, 110], ground: [28, 30, 44], amb: 0.95, tint: 0.4,
    haze: [40, 44, 72], shadowCol: [6, 6, 16], shadowA: 0.45, shadowFrom: NEST_EYE,
    points: [
      { x: 60, y: 140, r: 260, col: [150, 140, 255], k: 0.35, z: -40, pool: false, stage: false },          // lightning in the left wall
      { x: 620, y: 120, r: 240, col: [150, 140, 255], k: 0.25, z: -40, pool: false, stage: false },          // and the right
      { x: NEST_AT[0], y: NEST_AT[1] - 30, r: 60, col: [255, 140, 60], k: 0.18, z: 10, pool: false, stage: false },          // the embers under the eggs, a hint
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.nest;
    flMats(); FL.begin(c, F.lit);
    const CRAG = matGet('nsCrag', '#24242e', { shadow: '#07070c', light: '#c8ccf0' });
    const CRAG2 = matGet('nsCrag2', '#30303c', { shadow: '#0a0a10', light: '#d8dcff' });
    const WOOD = matGet('nsWood', '#6a5440', { shadow: '#0e0a08', light: '#d8c8b0' });
    const WOOD2 = matGet('nsWood2', '#84705a', { shadow: '#120e0a', light: '#e8dcc8' });
    const IRON = matGet('nsIron', '#4a4c54', { shadow: '#0a0a10', light: '#f0f4ff' });
    const RUST = matGet('nsRust', '#5a3424', { shadow: '#140a06', light: '#e0a880' });
    const BONE = matGet('nsBone', '#a8a090', { shadow: '#2a2620', light: '#fffaf0' });

    // ---- the sky: inside the storm. The walls rise dark at both sides and bend in overhead; the lid in the middle
    // hides the wound (its glow shows a little through the thin places). Lit violet from inside, low in the walls.
    const CLOUD = ['#04050a', '#07080f', '#0b0c16', '#10121e', '#161a2a', '#1e2338', '#282e48', '#363d5e', '#4a5278', '#666e98'];
    const [ex, ey] = NEST_EYE;
    for (let y = -c.M; y < 200; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const n1 = flbNoise(x / 46, y / 20, 1601), n2 = flbNoise(x / 10, y / 6, 1603), n3 = flbNoise(x / 22, y / 9, 1605);
      // the wall: the swirl around the stage, banded in turning streaks that slant up toward the middle
      const side = Math.abs(x - AW / 2) / (AW / 2), band = Math.sin((y + side * 90) * 0.09 + n1 * 3 + (x < AW / 2 ? 0 : 1.7));
      let v = 0.16 + 0.36 * side + 0.22 * Math.max(0, band) + (n2 - 0.5) * 0.14 + (n3 - 0.5) * 0.16;
      // lightning low in the walls lights the cloud from inside
      const litL = Math.max(0, 1 - Math.hypot((x - 60) / 120, (y - 140) / 60)), litR = Math.max(0, 1 - Math.hypot((x - 610) / 110, (y - 120) / 60));
      v += 0.7 * (litL + litR * 0.8) * (0.5 + n2 * 0.7);
      // the lid, thin over the wound
      const dl = Math.hypot((x - ex) / 90, (y - ey) / 34);
      v -= 0.12 * Math.max(0, 1 - dl);
      const i = clamp(Math.floor(v * (CLOUD.length - 1) + bayer(x, y) * 0.9), 0, CLOUD.length - 1);
      put(x, y, PK(CLOUD[i]));
      if (litL + litR > 0.2 && n2 > 0.7) fieldShade(c, x, y, (litL + litR) * 0.3, [150, 140, 255]);
      if (dl < 1.3) fieldShade(c, x, y, (1.3 - dl) * 0.12, [150, 50, 70]);          // the wound's red through the lid
    }
    fieldWound(c, ex, ey, 0.24, '#5a2030');

    // ---- the crag's far edge: the mountain's top breaks off into the cloud; a few spires stand out of it
    const crest = x => 192 - 8 * Math.pow(Math.abs(Math.sin(x * 0.02 + 0.6)), 3) - 2 * Math.sin(x * 0.13) - 14 * Math.max(0, 1 - Math.abs(x - 120) / 20) - 22 * Math.max(0, 1 - Math.abs(x - 210) / 14);
    flMountains(crest, 199, CRAG, { depth: 0.2, seed: 31, rim: 0.1, rimCol: '#8a84d8' });
    fieldMist(c, 176, 200, '#20223a', 0.4);

    // ---- the floor: a flat crag, broken into slabs; worn smooth where she lands
    flFloor((u, v, x, y, sc) => {
      const h = flbNoise(u / 30, v / 8, 1611) + 0.35 * flbNoise(u / 8, v / 3, 1613);
      const pl = flbNoise(u / 18, v / 6, 1615), crack = Math.abs(pl - 0.5) < 0.022;
      const worn = Math.max(0, 1 - Math.hypot((x - 400) / 160, (y - 290) / 50));
      const gx = (flbNoise((u + 1) / 30, v / 8, 1611) - flbNoise(u / 30, v / 8, 1611)) * 2;
      let n = [-gx * (1 - worn), 1, 0.3]; const l = Math.hypot(...n);
      const R = h + (bayer(x, y) - 0.5) * 0.3 > 0.72 ? CRAG2 : CRAG;
      return { R, n: n.map(q => q / l), ao: crack ? 0.7 : 0, bias: (h - 0.6) * 0.4 - 1.1 + worn * 0.25, depth: Math.max(0, 0.45 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.5, near: 1.5, wet: 0.45 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#05050a'));

    // ---- her nest: whole dead trees laid round and round, roots and all, swords and shields stuck through it
    const [nx, ny] = NEST_AT;
    flShadow(nx - 84, nx + 84, ny + 16, 40, 0.85);
    // the mound's body under the trunks, dark packed wood and earth
    for (let y = -24; y <= 14; y++) for (let x = -70; x <= 70; x++) { if (Math.hypot(x / 70, (y - 14) / 38) > 1) continue; put(nx + x, ny + y, PK(hash2(x >> 1, y, 1619) < 0.3 ? '#1a140e' : '#0e0a08')); }
    for (let k = 0; k < 40; k++) {
      // laid round and round, each ring higher and a little narrower: a mound, the bowl on top
      const ring = k / 40, a0 = hash2(k, 1, 1621) * TAU, r = (74 - ring * 16) + hash2(k, 2, 1621) * 10, len = 50 + hash2(k, 3, 1621) * 40, rise = ring * 34;
      const x0 = nx + Math.cos(a0) * r, y0 = ny + 12 + Math.sin(a0) * r * 0.26 - rise;
      const a1 = a0 + (k % 2 ? 1 : -1) * len / r, x1 = nx + Math.cos(a1) * r * 0.95, y1 = ny + 12 + Math.sin(a1) * r * 0.24 - rise - 2;
      if (Math.sin(a0) < -0.2 && Math.sin(a1) < -0.2 && ring < 0.6) continue;          // (the back ones hidden behind the rim)
      flbLimb(x0, y0, x1, y1, 3.2 - hash2(k, 4, 1621), 1.4, k % 3 ? WOOD : WOOD2, { seed: k + 3, ao: 0.4 });
      // a snapped branch sticking up out of it
      if (hash2(k, 5, 1621) < 0.4) { const sx = lerp(x0, x1, 0.5), sy = lerp(y0, y1, 0.5); flbLimb(sx, sy, sx + (hash2(k, 6, 1621) - 0.5) * 20, sy - 10 - hash2(k, 7, 1621) * 14, 1.2, 0.5, WOOD2, { seed: k + 40 }); }
    }
    // the roots of two whole trees, standing out of the rim like hands
    for (const [rx, ry, d] of [[nx - 62, ny - 18, -1], [nx + 60, ny - 20, 1]]) for (let j = 0; j < 6; j++) {
      const an = -Math.PI / 2 + d * (0.2 + j * 0.22), L = 14 + hash2(j, rx, 1623) * 10;
      flbLimb(rx, ry, rx + Math.cos(an) * L, ry + Math.sin(an) * L, 1.6, 0.4, WOOD, { seed: j + rx });
    }
    // blades: old swords stuck in at angles, rusted, one still bright
    for (const [bx, by, an, L, bright] of [[nx - 40, ny - 22, -1.2, 22, 0], [nx - 12, ny - 30, -1.75, 26, 1], [nx + 24, ny - 26, -2.0, 20, 0], [nx + 52, ny - 14, -1.4, 18, 0], [nx - 60, ny - 6, -2.2, 16, 0], [nx + 6, ny + 2, -1.55, 14, 0]]) {
      const c2 = Math.cos(an), s2 = Math.sin(an);
      for (let i = 0; i < L + 6; i++) { const x = bx + c2 * i, y = by + s2 * i; const rs = !bright && hash2(i, bx, 1626) < 0.35; FL.px(x, y, rs ? RUST : IRON, [-s2, c2, 0.6]); FL.px(x + 1, y, rs ? RUST : IRON, [s2, -c2, 0.6]); }
      const gx = bx - c2 * 2, gy = by - s2 * 2;          // the crossguard, under the wood line
      for (let i = -3; i <= 3; i++) FL.px(gx - s2 * i, gy + c2 * i, RUST, [0, -1, 0.5]);
      if (bright) put(Math.round(bx + c2 * (L - 1)), Math.round(by + s2 * (L - 1)), PK('#ffffff'));
    }
    // shields, woven in on their sides: round ones, dented, one with its paint still on
    for (const [sx, sy, r, paint] of [[nx - 34, ny - 4, 8, '#6a2a2a'], [nx + 40, ny - 8, 9, null], [nx + 4, ny - 12, 7, '#2a4a6a'], [nx - 60, ny + 6, 6, null]]) {
      for (let y = -r; y <= r; y++) for (let x = -r * 0.55; x <= r * 0.55; x++) {
        const d = Math.hypot(x / (r * 0.55), y / r); if (d > 1) continue;
        if (d > 0.8) FL.px(sx + x, sy + y, IRON, [x / r, -0.2, 0.8]);
        else if (paint && hash2(Math.round(x), Math.round(y), 1625) < 0.7) put(Math.round(sx + x), Math.round(sy + y), PK(paint));
        else FL.px(sx + x, sy + y, RUST, [x / r * 0.6, y / r * 0.3, 0.8]);
      }
      put(sx, sy, PK('#a8a8b8'));
    }
    // inside: dark, the eggs' tops just over the rim, and the ember light coming up between them
    const embers = [];
    for (let x = -34; x <= 34; x++) for (let y = -5; y <= 0; y++) {
      if (Math.hypot(x / 34, y / 5) > 1) continue;
      const X = nx + x, Y = ny - 30 + y;
      if (hash2(X, Y, 1627) < 0.12) { put(X, Y, PK(hash2(X, Y, 1629) < 0.5 ? '#ffb050' : '#c85a18')); embers.push([X, Y]); }
      else put(X, Y, PK('#140c08'));
    }
    for (const [ex0, r] of [[-16, 6], [-2, 7], [12, 6], [24, 5]]) for (let y = -r; y <= 0; y++) for (let x = -r * 0.8; x <= r * 0.8; x++) {
      if (Math.hypot(x / (r * 0.8), y / r) > 1) continue;
      const X = Math.round(nx + ex0 + x), Y = Math.round(ny - 31 + y);
      put(X, Y, PK(hash2(X, Y, 1631) < 0.15 ? '#1a1612' : x < 0 ? '#3a3430' : '#5a524a'));
    }
    flbGlowAround(embers, 3, 2, [255, 150, 70], 0.2);

    // ---- feathers and bones on the crag: long dark pinions lying where they fell, ribs, a skull
    const feather = (x, y, an, L, s) => {
      const c2 = Math.cos(an), s2 = Math.sin(an) * 0.4;
      for (let i = 0; i < L; i++) {
        const X = x + c2 * i, Y = y + s2 * i; put(Math.round(X), Math.round(Y), PK('#8a8aa0'));          // the quill
        const w = Math.round(Math.sin(Math.PI * i / L) * 3);
        for (let j = 1; j <= w; j++) { put(Math.round(X - j * 0.3), Math.round(Y - j), PK(j === w ? '#2a2c40' : '#14141e')); put(Math.round(X + j * 0.3), Math.round(Y + j * 0.6), PK('#0c0c14')); }
      }
    };
    feather(120, 250, 0.3, 22, 1); feather(300, 222, -0.2, 16, 2); feather(452, 338, 0.6, 26, 3); feather(60, 340, -0.5, 20, 4); feather(612, 290, 2.8, 18, 5); feather(380, 236, 3.4, 12, 6);
    const bone = (x0, y0, x1, y1, s) => { flbLimb(x0, y0, x1, y1, 1.4, 1.2, BONE, { seed: s }); flRock(x0, y0, 2, 1.6, BONE, { seed: s, lumps: 0.2 }); flRock(x1, y1, 2, 1.6, BONE, { seed: s + 1, lumps: 0.2 }); };
    bone(210, 300, 232, 296, 51); bone(540, 262, 560, 270, 52); bone(150, 228, 162, 224, 53);
    for (let i = 0; i < 5; i++) flbLimb(330 + i * 5, 328, 326 + i * 6, 318 - Math.sin(i / 4 * Math.PI) * 3, 0.9, 0.6, BONE, { seed: 60 + i });          // a rib cage, half sunk
    flRock(586, 340, 6, 5, BONE, { seed: 71, lumps: 0.3, flatBase: true }); put(584, 339, PK('#0a0a0a')); put(588, 339, PK('#0a0a0a'));          // a skull

    // stones; the cloud light rims the tops, the lightning the walls' sides
    const stone = (x, y, rx, ry, s) => { fieldPool(c, x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4), [6, 6, 16], 0.55); flRock(x, y, rx, ry, CRAG2, { seed: s, lumps: 0.7, flatBase: true, ao: 1.2 }); };
    stone(90, 232, 6, 3, 81); stone(260, 226, 4, 2, 82); stone(20, 300, 10, 6, 83); stone(640, 352, 9, 5, 84);
    flShadowsApply();
    flPools();
    flRim([0, -1], [150, 150, 220], 0.45, { dir: true, y0: 150, y1: AH + c.M, w: 1 });
    flRim([60, 140], [170, 150, 255], 0.25, { y0: 150, y1: FLOOR_TOP + 60, w: 1, fade: 360 });
    flToStage(F);
    F.lights.push({ x: 330, y: 120, r: 300, col: [150, 150, 230], a: 0.08 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'nest');
    if (typeof FRONT_DARK !== 'undefined' && !FRONT_DARK.nest) FRONT_DARK.nest = ['#06060c', '#0a0a12', '#262840'];
    S.bg = c.done(); S.front = fieldFront(c, 'nest');
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.nest = null;

// ---------------------------------------------------------------- the storm moving
// how thick the lid is: 1 while she flies, thinning to nothing after she falls (or after The Storm Comes Down)
function nestLid(t) {
  const F = typeof App !== 'undefined' && App.F, N = F && F.nest;
  const down = N && N.u && N.u.down && N.stage === 2;
  if (!nestLid.k) nestLid.k = { v: 1, t: t };
  const K = nestLid.k, dt = clamp(t - K.t, 0, 0.2); K.t = t;
  K.v = down ? Math.max(0, K.v - dt * 0.25) : Math.min(1, K.v + dt * 0.5);
  return K.v;
}
// a flash in the wall: about every 3.4 s, on one side or the other
function nestFlash(t) {
  const P = 3.4, n = Math.floor(t / P), dt = t - n * P - hash2(n, 1, 1641) * 2;
  if (dt < 0 || dt > 0.5) return null;
  const k = dt < 0.06 ? 1 : dt < 0.12 ? 0.3 : dt < 0.18 ? 0.8 : Math.max(0, 0.8 * (1 - (dt - 0.18) / 0.32));
  const left = hash2(n, 2, 1643) < 0.5;
  return { k, x: left ? 30 + hash2(n, 3, 1645) * 120 : AW - 30 - hash2(n, 3, 1645) * 120, y: 60 + hash2(n, 4, 1647) * 100 };
}
// the rain's own clock, which stands still while nsRainHeld(t) says so (js/foes/nest.js)
function nestRainT(t) {
  const K = nestRainT.k || (nestRainT.k = { t, off: 0 }), dt = clamp(t - K.t, 0, 0.2); K.t = t;
  if (typeof nsRainHeld === 'function' && nsRainHeld(t)) K.off += dt;
  return t - K.off;
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.nest = {
  back(q, t) {
    const F = typeof App !== 'undefined' && App.F, N = F && F.nest, lid = nestLid(t);
    // the lid turning over the wound: three bands sliding opposite ways
    faSlide(q, faBand('nestLid1', 900, 34, '#0a0b14', 0.75, 2), 18, 7, t, lid);
    faSlide(q, faBand('nestLid2', 860, 30, '#12141f', 0.6, 4), 34, -9, t, lid * 0.9);
    faSlide(q, faBand('nestLid3', 820, 24, '#1a1d2c', 0.5, 6), 6, 5, t, lid * 0.8);
    // the walls turning: wisps low on both sides
    faSlide(q, faBand('nestWisp1', 900, 26, '#161a2a', 0.5, 3), 112, -14, t, 0.6);
    faSlide(q, faBand('nestWisp2', 840, 20, '#0c0e18', 0.5, 7), 150, 18, t, 0.7);
    // Eye Wall: the wall pulled in close round them, darker at the edges
    if (N && N.eye > 0) {
      q.save(); q.globalAlpha = 0.6;
      for (let x = 0; x < 90; x += 2) { const k = 1 - x / 90; q.fillStyle = k > 0.6 ? '#05060c' : '#0e1120'; const h = 200 * k + Math.sin(t * 2 + x * 0.1) * 6; q.fillRect(x, 0, 2, h + 120); q.fillRect(AW - x - 2, 0, 2, h + 120); }
      q.restore();
    }
  },
  // rain, slanting the way her storm turns (right to left)
  front(q, t) {
    const F = typeof App !== 'undefined' && App.F, N = F && F.nest, clear = N && N.u && N.u.down && N.stage === 2;
    const n = clear ? 30 : 100;
    t = nestRainT(t);          // (2026-12-11, Last Flight: her scream stops the rain dead in the air till she dives)
    for (let i = 0; i < n; i++) {
      const sp = 320 + hash2(i, 1, 1651) * 120, life = (AH + 40) / sp, ph = (t + hash2(i, 2, 1651) * life) % life;
      const y = -20 + ph * sp, x = hash2(i, 3, 1651) * (AW + 120) + 40 - ph * sp * 0.35;
      const near = hash2(i, 4, 1651) > 0.7;
      q.fillStyle = near ? 'rgba(180,184,240,0.5)' : 'rgba(130,134,190,0.32)';
      const L = near ? 6 : 4;
      for (let k = 0; k < L; k++) q.fillRect(Math.round(x + k * 0.35), Math.round(y - k), 1, 1);
    }
  },
  glow(g, t) {
    const lid = nestLid.k ? nestLid.k.v : 1;
    faBlob(g, NEST_EYE[0], NEST_EYE[1], 60, [230, 90, 120], 0.05 + 0.25 * (1 - lid) + 0.03 * Math.sin(t * 0.9));          // the wound, once the lid thins
    faBlob(g, NEST_AT[0], NEST_AT[1] - 30, 30, [255, 140, 60], 0.08 + 0.03 * Math.sin(t * 1.3));          // the embers in the nest
    const f = nestFlash(t); if (!f) return;
    faBlob(g, f.x, f.y, 160, [170, 150, 255], 0.5 * f.k);
    faBlob(g, AW / 2, AH / 2, 520, [140, 130, 230], 0.12 * f.k);
  },
};
