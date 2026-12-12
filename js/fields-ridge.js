'use strict';
// (plan 27 section 2, step 6; 2026-12-10) THE STORM RIDGE: area 2's act 2. Built on the light engine (js/fieldlight.js),
// as the duelling ground is (js/fields-ring.js).
// One idea: a ridge under a storm that turns. A wall of thundercloud fills the sky, wound round one eye, and the
// wound shows through the eye. Bare rock ribs stand up out of wet black rock; iron rods the Rod Bearers left behind
// stand on the ribs and the far ridge, rags tied to them snapping in the wind. Where bolts have hit, the rock has
// melted to glass.
// Light: cold blue-white from the cloud, flat, wet floor shining; the eye's dull red over everything a little. In the
// moving layer: rain in slanted sheets (the wind blows left to right), flashes inside the cloud, and now and then a
// bolt that comes down on a far rod.
const RIDGE_EYE = [352, 62];
// the rods (x, base, height); the far ones can be struck
// the far ridge's crest (the far rods stand on it, against the cloud)
const RIDGE_CREST = x => 170 - 34 * Math.pow(1 - Math.abs(Math.sin(x * 0.019 + 1.1)), 3) - 10 * Math.sin(x * 0.011 + 0.5) - 3 * Math.abs(Math.sin(x * 0.09)) - 1.5 * Math.sin(x * 0.31);
const RIDGE_RODS = [[92, 0, 40, 1], [214, 0, 30, 1], [446, 0, 34, 1], [584, 0, 44, 1], [118, 252, 72, 0], [528, 246, 66, 0]]
  .map(r => (r[1] ? r : [r[0], Math.round(RIDGE_CREST(r[0])) + 3, r[2], r[3]]));
FIELDS.ridge = {
  name: 'The Storm Ridge', sun: { x: RIDGE_EYE[0], y: RIDGE_EYE[1] }, sunCol: [200, 214, 255], amb: [0.6, 0.66, 0.82], lanterns: [],
  lit: {
    key: { dir: [-0.15, 0.85, -0.4], col: [190, 210, 250], k: 0.95 },
    sky: [80, 100, 150], ground: [36, 40, 56], amb: 1.05, tint: 0.4,
    haze: [56, 66, 96], shadowCol: [8, 10, 22], shadowA: 0.42, shadowFrom: RIDGE_EYE,
    points: [
      { x: RIDGE_EYE[0], y: RIDGE_EYE[1], r: 150, col: [200, 90, 110], k: 0.3, z: -60, pool: false, stage: false },          // the wound in the eye
      { x: 330, y: 150, r: 320, col: [170, 196, 255], k: 0.3, z: -40, pool: false, stage: false },          // the cloud's underside
    ],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.ridge;
    flMats(); FL.begin(c, F.lit);
    const PEAK = matGet('rdPeak', '#1c2232', { shadow: '#06080e', light: '#b8ccf0', sat: 0.6 });
    const RIB = matGet('rdRib', '#2c303c', { shadow: '#08090e', light: '#d0e0ff' });
    const RIB2 = matGet('rdRib2', '#3a3e4a', { shadow: '#0c0d14', light: '#e0ecff' });
    const ROCK = matGet('rdRock', '#1e2028', { shadow: '#06070c', light: '#c0d4f8' });
    const ROCK2 = matGet('rdRock2', '#282b36', { shadow: '#08090e', light: '#d4e2ff' });
    const POOL = matGet('rdPool', '#1c2638', { shadow: '#080b14', light: '#9cb0d8' });
    const IRON = matGet('rdIron', '#3a3a40', { shadow: '#0a0a0e', light: '#e0e8ff' });
    const COPPER = matGet('rdCopper', '#8a5430', { shadow: '#20100a', light: '#ffd8a8' });

    // ---- the sky: one storm, wound round its eye. Arms spiral in; their lit edges face the eye (the wound lights
    // them from inside), their backs are dark. Lower down the cloud thins and sheets of rain hang from it.
    const CLOUD = ['#05070c', '#090c14', '#0e131e', '#141b2a', '#1c2638', '#26324a', '#33425e', '#46587a', '#62789c', '#8ea4c8'];
    const [ex, ey] = RIDGE_EYE, ER = 16;
    for (let y = -c.M; y < 200; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const dx = x - ex, dy = (y - ey) * 1.9, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const n1 = flbNoise(x / 40, y / 22, 1501), n2 = flbNoise(x / 9, y / 6, 1503), n3 = flbNoise(x / 18, y / 10, 1505);
      // three arms winding in to the eye; the band between them is the dark gap
      const sp = 3 * a - Math.log(Math.max(r, ER) / ER) * 2.4 + (n1 - 0.5) * 1.3;
      const arm = Math.pow(0.5 + 0.5 * Math.sin(sp), 1.6), lip = Math.max(0, Math.cos(sp)) * Math.max(0, Math.sin(sp) + 0.2);          // the arm's leading edge
      const near = Math.max(0, 1 - r / 260), fall = clamp((y - 120) / 80, 0, 1);
      let v = 0.08 + arm * (0.32 + 0.3 * near) + (n2 - 0.5) * 0.12 + (n3 - 0.5) * 0.14;
      v += lip * (0.18 + 0.4 * near);          // lit from the eye
      v += 0.5 * Math.max(0, 1 - Math.abs(r - ER - 6) / 10);          // the eye wall, brightest
      v -= fall * (0.18 + 0.2 * Math.max(0, Math.sin((x - y * 0.45) * 0.04 + n1 * 3)));          // rain sheets hang below
      if (r < ER) v = -1;
      if (v < 0) { put(x, y, PK(r < ER ? (r < ER - 6 ? '#140812' : '#24101e') : CLOUD[0])); continue; }
      const i = clamp(Math.floor(v * (CLOUD.length - 1) + bayer(x, y) * 0.9), 0, CLOUD.length - 1);
      put(x, y, PK(CLOUD[i]));
      // the wound's red on the cloud nearest the eye
      const red = Math.max(0, 1 - (r - ER) / 60) * 0.5;
      if (red > 0 && r >= ER) fieldShade(c, x, y, red * (0.4 + 0.6 * arm), [170, 66, 92]);
    }
    fieldWound(c, ex, ey, 0.42, '#8a3448');

    // ---- the far ridge: black wet rock, its crest caught by the cloud light
    const crestFar = RIDGE_CREST;
    flMountains(crestFar, 199, PEAK, { depth: 0.35, seed: 21, rim: 0.12, rimCol: '#6a80a8' });
    fieldMist(c, 168, 196, '#2a3248', 0.35);
    const crestNear = x => 186 - 10 * Math.pow(1 - Math.abs(Math.sin(x * 0.035 + 0.4)), 2) - 3 * Math.sin(x * 0.021) - 1.2 * Math.sin(x * 0.27);
    flMountains(crestNear, 199, PEAK, { depth: 0.08, seed: 23, footAo: true, rim: 0.08, rimCol: '#6a80a8' });

    // ---- the floor: wet black rock in broken plates; rain pools in the low places, shining with the cloud
    const glass = [[150, 236, 1.0], [470, 226, 0.8], [318, 330, 1.2], [560, 318, 0.9]];
    flFloor((u, v, x, y, sc) => {
      const H = (a, b) => flbNoise(a / 26, b / 7, 1511) + 0.4 * flbNoise(a / 7, b / 2.4, 1513);
      const h = H(u, v), gx = (H(u + 1, v) - h) * 2.2, gz = (H(u, v + 1) - h) * 1.6;
      // plates: a crack where a second noise crosses its middle
      const pl = flbNoise(u / 16, v / 5, 1515), crack = Math.abs(pl - 0.5) < 0.025;
      const pool = h < 0.26 && !crack;
      let n = pool ? [0, 1, 0.25] : [-gx, 1, 0.3 - gz]; const l = Math.hypot(...n);
      const R = pool ? POOL : (h + (bayer(x, y) - 0.5) * 0.3 > 0.7 ? ROCK2 : ROCK);
      return { R, n: n.map(q => q / l), ao: crack ? 0.7 : 0, bias: pool ? -0.2 : (h - 0.6) * 0.5 - 1.1, depth: Math.max(0, 0.45 - (y - FLOOR_TOP) / 60) };
    }, { far: 0.55, near: 1.6, wet: 0.6 });
    flbFloorUnmark();
    c.fill(-c.M, FLOOR_TOP, AW + c.M * 2, 1, PK('#06070c'));
    // fused glass where bolts have hit: a star of cracks, glassy green-blue in them
    const glints = [];
    for (const [gx0, gy0, k] of glass) {
      for (let a = 0; a < 9; a++) {
        const an = a / 9 * TAU + hash2(a, gx0, 1517) * 0.5, len = (10 + hash2(a, gy0, 1519) * 14) * k;
        for (let s = 0; s < len; s += 0.6) {
          const x = Math.round(gx0 + Math.cos(an) * s + Math.sin(s * 0.7 + a) * 1.2), y = Math.round(gy0 + Math.sin(an) * s * 0.35);
          const near = 1 - s / len;
          put(x, y, PK(near > 0.6 ? '#a8f0e4' : near > 0.25 ? '#4aa8a8' : '#1e4a54'));
          if (near > 0.5) glints.push([x, y]);
        }
      }
      for (let y = -3; y <= 3; y++) for (let x = -7; x <= 7; x++) if (Math.hypot(x / 7, y / 3) < 1) put(gx0 + x, gy0 + y, PK(hash2(x, y, 1521) < 0.4 ? '#c8fff4' : '#5ac0b8'));
    }
    flbGlowAround(glints, 3, 1, [120, 230, 220], 0.22);

    // ---- the rock ribs: slabs pushed up at a slant, layered, leaning with the wind; wet and black, edges lit
    const rib = (cx, base, h, w, lean, s, depth = 0) => {
      for (let y = Math.floor(base - h - 2); y < base; y++) {
        const t = (base - y) / h, off = lean * t * h;
        const hw = w / 2 * Math.pow(1 - t, 0.7) * (0.85 + 0.3 * flbNoise(y / 7, s, 1531)) + 0.6;
        for (let x = Math.floor(cx + off - hw - 1); x <= cx + off + hw + 1; x++) {
          const u = (x - cx - off) / hw; if (Math.abs(u) > 1) continue;
          const top = base - h + Math.abs(u) * 4 + Math.abs(Math.sin(x * 0.7 + s)) * 3; if (y < top) continue;
          const layer = Math.sin((y + x * lean * 0.8) * 0.16 + s + flbNoise(x / 6, y / 9, 1535 + s) * 1.5);          // strata, tilted with the slab
          let n = [u * 0.6 + (layer > 0.85 ? -0.3 : 0), (y - top < 3 ? 0.9 : 0) + (layer > 0.85 ? 0.6 : 0), 0.75]; const l = Math.hypot(...n); n = n.map(q => q / l);
          FL.px(x, y, layer < -0.2 ? RIB : RIB2, n, { depth, ao: (base - y < 4 ? 0.5 : 0) + (Math.abs(layer) < 0.08 ? 0.45 : 0) });
        }
      }
      flShadow(cx - w / 2, cx + w / 2, base, h * 0.7, 0.7);
    };
    rib(150, 212, 40, 30, 0.45, 1, 0.12); rib(250, 206, 22, 18, 0.5, 7, 0.16); rib(530, 210, 34, 26, 0.4, 2, 0.12);
    rib(58, 262, 96, 56, 0.38, 3, 0.03); rib(596, 270, 104, 60, 0.32, 4, 0.03);
    rib(4, 372, 150, 80, 0.26, 5); rib(652, 380, 156, 80, 0.22, 6);

    // ---- the rods: black iron, a copper cap, wire wound round the foot; the near ones taller
    for (const [rx, base, h] of RIDGE_RODS) {
      for (let y = base - h; y < base; y++) {
        FL.px(rx, y, IRON, [-0.6, 0, 0.8]); FL.px(rx + 1, y, IRON, [0.6, 0, 0.8]);
        if (h > 50) FL.px(rx + 2, y, IRON, [0.9, 0, 0.4]);
      }
      flRock(rx + 0.5, base - h - 1, h > 40 ? 2.5 : 1.6, h > 40 ? 2 : 1.4, COPPER, { seed: rx, lumps: 0.1 });
      for (let k = 0; k < 4; k++) { put(rx - 1, base - 3 - k * 2, PK('#b8743c')); put(rx + 2, base - 2 - k * 2, PK('#6a3a1c')); }
      flShadow(rx - 1, rx + 2, base, h * 0.6, 0.6);
    }

    flShadowsApply();
    flPools();
    // loose stones, and a broken rod lying on the near right
    const stone = (x, y, rx, ry, s) => { fieldPool(c, x + 2, y + ry * 0.6, rx * 1.3, Math.max(2, ry * 0.4), [6, 8, 16], 0.55); flRock(x, y, rx, ry, ROCK2, { seed: s, lumps: 0.7, flatBase: true, ao: 1.2 }); };
    stone(250, 224, 5, 3, 41); stone(420, 230, 6, 3, 42); stone(96, 322, 9, 5, 43); stone(546, 344, 8, 4, 44);
    flbLimb(520, 352, 582, 340, 1.1, 1, IRON, { seed: 47 });

    // the cloud light rims the tops of everything; the eye's red, faintly, on the edges facing it
    flRim([0, -1], [176, 200, 250], 0.4, { dir: true, y0: 200, y1: AH + c.M, w: 1 });
    flRim(RIDGE_EYE, [200, 110, 130], 0.22, { y0: 120, y1: FLOOR_TOP + 40, w: 1, fade: 420 });
    // cold haze lying along the ridge
    for (let y = 178; y < 222; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, Math.sin(Math.PI * (y - 178) / 44) * 0.12, [120, 140, 190]);
    flToStage(F);
    F.lights.push({ x: 330, y: 120, r: 300, col: [170, 196, 255], a: 0.12 });
    F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'ridge');
    if (typeof FRONT_DARK !== 'undefined' && !FRONT_DARK.ridge) FRONT_DARK.ridge = ['#07080e', '#0c0e16', '#2a3448'];
    S.bg = c.done(); S.front = fieldFront(c, 'ridge');
  },
};
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.ridge = null;

// ---------------------------------------------------------------- the storm moving
// A flash: one about every 5 s, at a time and place each cycle picks; a quick double flicker, then a fade. Some of
// them come down as a bolt onto one of the far rods.
function ridgeFlash(t) {
  const P = 5.3, n = Math.floor(t / P), dt = t - n * P - hash2(n, 1, 1541) * 3.2;
  if (dt < 0 || dt > 0.55) return null;
  const k = dt < 0.07 ? 1 : dt < 0.13 ? 0.25 : dt < 0.2 ? 0.85 : Math.max(0, 0.85 * (1 - (dt - 0.2) / 0.35));
  const far = RIDGE_RODS.filter(r => r[3]), rod = hash2(n, 2, 1543) < 0.55 ? far[Math.floor(hash2(n, 3, 1545) * far.length)] : null;
  return { k, n, dt, rod, x: rod ? rod[0] + 20 : 120 + hash2(n, 4, 1547) * 420, y: 40 + hash2(n, 5, 1549) * 70 };
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.ridge = {
  back(q, t) {
    // the cloud turning: its wisps near the top drift right, lower ones left
    faSlide(q, faBand('ridgeWisp1', 900, 26, '#1a2234', 0.5, 3), 6, 4, t, 0.7);
    faSlide(q, faBand('ridgeWisp2', 820, 20, '#0c1019', 0.5, 5), 122, -6, t, 0.75);
    // rags on the rods, snapping out to the right
    for (const [rx, base, h] of RIDGE_RODS) {
      const L = h > 40 ? 12 : 7, y0 = base - h + 3;
      for (let i = 0; i < L; i++) {
        const w = Math.sin(t * 9 + rx - i * 0.9) * (i / L) * 2.2 + Math.sin(t * 3.1 + rx) * 0.6;
        const col = i < 2 ? '#6a2a2a' : hash2(i, rx, 1551) < 0.3 ? '#a8a090' : '#8a3a34';
        faPx(q, rx + 2 + i, y0 + w + i * 0.18, col); if (h > 40) faPx(q, rx + 2 + i, y0 + 1 + w + i * 0.18, '#5a2222');
      }
    }
    // a bolt onto a rod: jagged, from the cloud to its cap, white-blue (the Rod Bearer's lightning)
    const f = ridgeFlash(t);
    if (f && f.rod && f.dt < 0.24 && f.k > 0.5) {
      const [rx, base, h] = f.rod, x1 = rx + 1, y1 = base - h - 1;
      let x = f.x, y = 70;
      const EL = typeof RB_EL !== 'undefined' ? RB_EL : ['#0c1830', '#24508a', '#5a96e0', '#c4e2ff', '#ffffff'];
      for (let s = 0; s < 40; s++) {
        const k = (s + 1) / 40, nx = f.x + (x1 - f.x) * k + (s < 39 ? (hash2(f.n, s, 1553) - 0.5) * 10 : 0), ny = 70 + (y1 - 70) * k;
        const steps = Math.ceil(Math.hypot(nx - x, ny - y));
        for (let j = 0; j <= steps; j++) { const px = x + (nx - x) * j / steps, py = y + (ny - y) * j / steps; faPx(q, px - 1, py, EL[2]); faPx(q, px + 1, py, EL[2]); faPx(q, px, py, EL[4]); }
        x = nx; y = ny;
      }
      for (let a = 0; a < 8; a++) faPx(q, x1 + Math.cos(a) * 3, y1 + Math.sin(a) * 2, EL[3]);
    }
  },
  // rain in slanted sheets, falling left to right, with splashes on the floor
  front(q, t) {
    for (let i = 0; i < 90; i++) {
      const sp = 300 + hash2(i, 1, 1561) * 120, life = (AH + 40) / sp, ph = (t + hash2(i, 2, 1561) * life) % life;
      const y = -20 + ph * sp, x = hash2(i, 3, 1561) * (AW + 120) - 80 + ph * sp * 0.4;
      const near = hash2(i, 4, 1561) > 0.7;
      q.fillStyle = near ? 'rgba(190,210,245,0.55)' : 'rgba(140,160,200,0.35)';
      const L = near ? 6 : 4;
      for (let k = 0; k < L; k++) q.fillRect(Math.round(x - k * 0.4), Math.round(y - k), 1, 1);
      // where it lands on the floor, a splash for a moment
      const fy = FLOOR_TOP + 20 + hash2(i, 5, 1561) * (AH - FLOOR_TOP - 30);
      if (Math.abs(y - fy) < 4) { q.fillStyle = 'rgba(200,220,255,0.5)'; q.fillRect(Math.round(x) - 1, Math.round(fy), 1, 1); q.fillRect(Math.round(x) + 1, Math.round(fy), 1, 1); q.fillRect(Math.round(x), Math.round(fy) - 1, 1, 1); }
    }
  },
  glow(g, t) {
    // the wound breathing in the eye
    faBlob(g, RIDGE_EYE[0], RIDGE_EYE[1], 40, [230, 100, 130], 0.14 + 0.04 * Math.sin(t * 0.9));
    // the fused glass, faint
    for (const [x, y] of [[150, 236], [470, 226], [318, 330], [560, 318]]) faBlob(g, x, y, 14, [120, 240, 220], 0.08 + 0.03 * Math.sin(t * 1.7 + x));
    const f = ridgeFlash(t); if (!f) return;
    faBlob(g, f.x, f.y, 150, [190, 210, 255], 0.45 * f.k);
    faBlob(g, AW / 2, AH / 2, 520, [170, 190, 240], 0.16 * f.k);          // the whole ridge lit for a blink
    if (f.rod) faBlob(g, f.rod[0], f.rod[1] - f.rod[2], 26, [220, 236, 255], 0.6 * f.k);
  },
};
