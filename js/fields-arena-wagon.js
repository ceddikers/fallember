'use strict';
// THE ARENA, FIRE, ROUND 1: YOUR WAGON, GOING FLAT OUT THROUGH BURNING GRASS (docs/plan/87, 2.1). The wagon stays where it is on the screen and the country goes past it, so most of this place is parts, painted here by the worker and put together live by js/foes/ar-outrider-fx.js.
//   FIELDS.arwagon      dusk, with the fire still a little way off the road
//   FIELDS.arwagonfire  the second half: it's burning right up to the wheels on both sides
//   GALW: where everything is, in stage px. The country's drawn in rows: the row y goes past at (y - hz) / (lane - hz) of how fast it goes under her horse
const GALW = { hz: 190, lane: 312, near: 341, bed0: 275, bed1: 302, x0: 184, x1: 394, top: 194, W: 1024, P: 1400, gw: 2700, wh: [[347, 317, 25], [124, 319, 22]], fw: [[330, 303, 21], [140, 304, 18]], rail: 262, FW: 512, FN: 8 };
const galK = y => (y - GALW.hz) / (GALW.lane - GALW.hz), galRowW = y => Math.max(8, Math.round(GALW.P * galK(y)));
{
  const SKY = arRamp(['#150c26', '#1e1136', '#2c1846', '#402056', '#5c2a60', '#7e3462', '#a4415a', '#cc5548', '#ec7638', '#fc9c3c', '#ffc458', '#ffe48c']), SMOKE = arRamp(['#140a18', '#1f1020', '#2e172a', '#432034', '#5e2c3a', '#80393a', '#a84a34', '#d2682e', '#f2923a', '#ffc05c']);
  const FIRE = arRamp(['#1c0808', '#3a0c08', '#6a160a', '#a02a0c', '#d24a10', '#f47418', '#ff9e28', '#ffc848', '#ffec90', '#fffbe0']), LAND = arRamp(['#0c060c', '#160b13', '#22111a', '#321a20', '#452526', '#5c342c', '#784636', '#985c40', '#bc7a4c', '#e0a25c']), CHAR = arRamp(['#070407', '#0e080c', '#170d11', '#231417', '#33201f', '#482e28', '#644232', '#8a5c3c']);
  const ROAD = arRamp(['#1a0f14', '#28181b', '#3a2422', '#4e322a', '#644233', '#7c543c', '#966a48', '#b28458', '#d0a26c']), WOOD = arRamp(['#0c0709', '#170e10', '#261716', '#38221b', '#4e3122', '#6a442c', '#8a5e3a', '#b0804c', '#d8a866', '#f4d08c']), IRON = arRamp(['#0b090d', '#17141a', '#28242b', '#3e3840', '#5a525a', '#7e7478', '#ac9e98', '#e0cfb8']), CLOTH = arRamp(['#1a1015', '#2c1b1e', '#442b28', '#624031', '#84593c', '#a8774c', '#c89862', '#e2b980', '#f6dca8']);
  const W = GALW.W, hz = GALW.hz;
  // noise that comes round again after w px
  const wn = (f, x, w) => { const u = ((x % w) + w) % w, k = clamp((u - w * 0.82) / (w * 0.18), 0, 1); return k > 0 ? lerp(f(u), f(u - w), smooth(k)) : f(u); };
  const put2 = (c, x, y, col, a = 1) => { if (a >= 1 || bayer(Math.round(x), Math.round(y)) < a) c.put(x, y, col); };
  // ---------------------------------------------------------------- the sky, and the smoke in it
  function sky(late) {
    const c = arPaint(AW + 16, hz + 20, 8, 8); for (let y = -8; y < hz + 12; y++) for (let x = -8; x < AW + 8; x++) {
      const k = clamp((y + 8) / (hz + 8), 0, 1), g = Math.exp(-Math.pow((x - 150) / 210, 2)) * Math.pow(k, 2.2), q = arN2(x / 120 + 4, y / 13, 901), st = clamp((q - 0.58) * 6, 0, 1) * (0.3 + 0.7 * k); let v = 0.4 + 6.2 * Math.pow(k, 1.9) + 2.6 * g + 1.5 * st * (k > 0.5 ? 1 : 0.5); if (late) v = 1 + 7.4 * Math.pow(k, 1.5) + 1.4 * g + 1.2 * st; c.put(x, y, arPick(SKY, v, x, y)); }
    if (!late) for (let i = 0; i < 70; i++) { const x = AW * hash2(i, 1, 903), y = 92 * Math.pow(hash2(i, 2, 903), 1.4); c.put(x, y, PK(hash2(i, 3, 903) > 0.75 ? '#f6dcd0' : '#9a6a86')); }
    return c.done();
  }
  // smoke going up off the fires and lying over everything: long banks, lit from underneath
  function smoke(late) {
    const H = 176, c = arPaint(W, H, 0, 0), R = SMOKE, base = hz + 2; const f = (x, y) => arN2(x / 74, y / 26, 911) * 0.62 + 0.38 * arN2(x / 26, y / 12, 912);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const Y = y + (base - H), k = y / H, n = wn(u => f(u - y * 0.9 + 900, y), x, W), up = wn(u => f(u - (y - 6) * 0.9 + 905, y - 6), x, W), col = wn(u => arN(u / 118, 3, 913), x, W), d = n + 0.34 * (col - 0.5) + (late ? 0.1 : 0) + 0.18 * Math.exp(-Math.pow((k - (late ? 0.2 : 0.12)) / 0.2, 2)) - 0.1 * Math.abs(k - 0.5) - 0.6 * smooth(clamp((26 - y) / 26, 0, 1)) - 0.56; if (d < 0) continue;
      const lit = clamp((n - up) * 9 + 0.3, -1, 1.4), v = 1.4 + 2.1 * k + 2.6 * lit * (0.35 + k) + (k > 0.8 ? 2.4 * (k - 0.8) / 0.2 : 0) + (late ? 0.8 : 0); put2(c, x, y, arPick(R, clamp(v, 0, R.length - 1), x, Y), clamp(d * 15, 0, 1)); }
    return c.done();
  }
  // the edge of the land a long way off, black against the glow
  function ridge(late) { const c = arPaint(W, 34, 0, 26); for (let x = 0; x < W; x++) { const h = 3 + 9 * wn(u => arN2(u / 88, 2, 921), x, W) + 3 * wn(u => arN(u / 17, 5, 922), x, W), gl = wn(u => arN(u / 46, 8, 923), x, W); for (let j = 0; j < h + 8; j++) { const y = 7 - j; if (y < -h) break; const top = y + h; c.put(x, y, top < 1.2 && gl > 0.45 ? FIRE[late ? 7 : 6] : top < 2.4 && gl > 0.52 ? FIRE[4] : arPick(LAND, 0.8 + (gl > 0.5 ? 1.6 * clamp(1 - top / 6, 0, 1) : 0) + (late ? 0.6 : 0), x, y)); } } return c.done(); }
  // ---------------------------------------------------------------- fire along the grass: one body from end to end of it, licking up into nothing. n pictures that go round and round
  function flames(w, h, n, seed, o = {}) {
    const L = [], sx = o.sx || h * 0.24, sy = o.sy || h * 0.5, lean = o.lean ?? 0.55, hot = o.hot ?? 8; for (let i = 0; i < n; i++) {
      const c = arPaint(w, h, 0, 0), p = i / n; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        // (two copies half a turn apart, one fading in as the other goes, so the last picture runs into the first)
        const u = 1 - (y + 0.5) / h, g = X0 => { const f = T => { const Y = y + T * h * 1.5; return 0.6 * arN(X0 / sx, Y / sy, seed) + 0.4 * arN(X0 / (sx * 0.44) + 9, (Y + T * h * 0.5) / (sy * 0.5), seed + 1); }; return lerp(f(p + 1), f(p), p); }; const m = wn(q => g(q + u * h * lean), x, w), tall = wn(q => arN(q / (h * 1.5), 4, seed + 2), x, w);
        const top = (o.low ?? 0.36) + (o.up ?? 0.62) * tall, heat = (m - 0.5) * 1.5 + (top - u) * 1.35 + 0.1 - 0.5 * smooth(clamp(1 - u / (0.05 + 0.1 * arN(x / 9, 6, seed + 4)), 0, 1)); if (heat <= 0.02) continue; const v = clamp(heat * 8.4 + 1 - 1.4 * smooth(clamp((u - top) / 0.14 + 0.5, 0, 1)) - u * 1.3 - 2.2 * Math.max(0, 1 - u / 0.1), 0.4, hot); put2(c, x, y, arPick(FIRE, v, x, y), clamp(heat * 7, 0, 1)); }
      L.push(c.done()); } return L;
  }
  // a bush of it: three tongues out of one foot, leaning with the wind, each rising and falling in its own time. What comes off it is still part of it
  function clump(w, h, n, seed, hot) {
    const L = [], lean = 0.5, TG = [[0.24, 0.56, 0.15, 0], [0.4, 0.84, 0.19, 0.37], [0.56, 0.64, 0.14, 0.71]]; for (let i = 0; i < n; i++) {
      const c = arPaint(w, h, 0, 0), p = i / n; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = h - 1.5 - y, u = d / h, X0 = x - d * lean * 0.62, f = T => 0.62 * arN(X0 / (w * 0.11), (y + T * h * 1.3) / (h * 0.3), seed) + 0.38 * arN(X0 / (w * 0.055) + 9, (y + T * h * 1.3) / (h * 0.15), seed + 1), m = lerp(f(p + 1), f(p), p) - 0.5; let b = 0;
        for (const [tx, th, tw, tp] of TG) { const H = h * (th + 0.1 * Math.sin(TAU * (p + tp))), z = d / H; if (z > 1) continue; const r = w * tw * (z < 0.16 ? 0.66 + 0.34 * Math.sin(Math.PI / 2 * clamp(z / 0.16, 0, 1)) : Math.pow(1 - (z - 0.16) / 0.84, 0.8)), q = 1 - Math.abs(X0 - w * tx - w * 0.035 * Math.sin(TAU * (p - z * 0.8 + tp)) * z) / Math.max(0.8, r); if (q > 0) { const e = q * (1 - 0.42 * z); b = Math.max(b, e) + 0.3 * Math.min(b, e); } }
        if (b <= 0) continue; const heat = b + m * (0.5 + 1.1 * u) - 0.05 - 0.3 * u; if (heat <= 0.03) continue; put2(c, x, y, arPick(FIRE, clamp(1.2 + heat * 6.6 - u * 2.2 - 1.1 * Math.max(0, 1 - u / 0.07), 0.5, hot), x, y), clamp(heat * 6, 0, 1)); }
      L.push(c.done()); } return L;
  }
  // ---------------------------------------------------------------- the ground, a row at a time (galGround puts it down): each row has its own scale, and all of them come round again after GALW.P of the lane's pixels. sm: smeared along the way it goes, for when it goes fast
  function ground(late, sm) {
    const H = AH + 8 - hz, P = GALW.P, R0 = GALW.gw, c = arPaint(R0, H, 0, 0), T = [LAND, ROAD, FIRE]; for (let j = 0; j < H; j++) {
      const y = hz + j, k = galK(y), n = galRowW(y), Z = 330 / Math.max(k, 0.02), det = smooth(clamp((k - 0.2) / 0.5, 0, 1)), mid = smooth(clamp((k - 0.05) / 0.25, 0, 1)), V = new Float32Array(n), M = new Uint8Array(n), N = (d, dz, s) => X => wn(q => arN(q / d, Z / dz, s), X, P), big = N(190, 260, 931), mm = N(52, 90, 932), gr = N(9, 60, 934), wb = N(230, 90, 939), wb2 = N(26, 20, 940), st = N(7, 5, 933), str = N(120, 7, 935);
      for (let i = 0; i < n; i++) {
        const X = i / n * P, a = big(X), b = mm(X), w = 3.4 * (wb(X) - 0.5) + 2.2 * (wb2(X) - 0.5), e0 = 295 + w, e1 = 354 + w; let v, m = 0;
        if (y > e0 && y < e1) { m = 1; const r = Math.min(Math.abs(y - 325 - w * 0.6), Math.abs(y - 343 - w * 0.6)), q = st(X); v = 4 + 1.5 * (a - 0.5) + 1.5 * (b - 0.5) + 2 * (str(X) - 0.5) + (r < 1.7 ? -1.8 : r < 3.4 ? 0.9 : 0) - (y - e0 < 2 ? 2 : 0) - (e1 - y < 2 ? 1.6 : 0) + (q > 0.86 ? 2 : q < 0.1 ? -1.6 : 0); }
        else { const burnt = a + 0.16 * (b - 0.5), e = Math.abs(burnt - 0.52); v = burnt > 0.52 ? 1.1 + 1.5 * b * mid : 3.2 + 2.2 * (b - 0.5) * mid + 2.6 * (gr(X) - 0.5) * det; v += 1.8 * Math.exp(-Math.pow((y - hz) / 22, 2)); if (e < 0.012 && k > 0.34 && y < e0 - 3) { m = 2; v = (late ? 5 : 4) + 2.2 * (b - 0.4) - 2 * (1 - smooth(clamp((k - 0.34) / 0.2, 0, 1))); } else if (burnt > 0.52 && e < 0.06 && k > 0.2) v += 1.5 * (1 - e / 0.06); if (y > e1) v = 1 + 1.6 * b; }
        V[i] = v; M[i] = m; }
      if (sm) { const r = Math.max(2, Math.round(26 * k)); let s = 0; const O = V.slice(); for (let i = -r; i <= r; i++) s += O[(i + n * 4) % n]; for (let x = 0; x < n; x++) { const q = s / (2 * r + 1); V[x] = q + 0.5 * (q - 3) * (M[x] === 1 ? 0.5 : 0.3) + 0.14 * (O[x] - q); s += O[(x + r + 1) % n] - O[(x - r + n * 4) % n]; } }
      for (let i = 0; i < R0; i++) { const x = i % n; c.put(i, j, arPick(T[M[x]], V[x], i, j)); } }
    return c.done();
  }
  // ---------------------------------------------------------------- what goes past, standing up out of the grass: trees with nothing left on them, a stone, what's left of a fence. (0, 0) is where it stands
  function tree(seed, h) {
    const c = arPaint(Math.round(h * 1.2), h + 12, Math.round(h * 0.6), h + 6), limb = (x, y, a, l, w, d) => { const n = Math.ceil(l); for (let i = 0; i <= n; i++) { const u = i / n, r = Math.max(0.5, w * (1 - 0.45 * u)); for (let k = -Math.ceil(r); k <= r; k++) { if (Math.abs(k) > r) continue; c.put(x + k, y, arPick(CHAR, 1.3 + (k > r * 0.35 ? 3.4 : 0) - (k < -r * 0.4 ? 0.8 : 0) + 1.2 * (hash2(Math.round(x + k), Math.round(y / 3), seed) - 0.5), x + k, y)); } x += Math.cos(a); y += Math.sin(a); a += (hash2(i, d, seed + 3) - 0.5) * 0.24; } if (d < 4) { const m = d < 2 ? 3 : 2; for (let i = 0; i < m; i++) limb(x, y, a + (i - (m - 1) / 2) * (0.62 + 0.4 * hash2(i, d + 5, seed)) + 0.2 * (hash2(i, d, seed + 7) - 0.5), l * (0.52 + 0.2 * hash2(i, d, seed)), w * 0.6, d + 1); } };
    limb(0, 0, -Math.PI / 2 + 0.12 * (hash2(1, 1, seed) - 0.5), h * 0.36, h * 0.045 + 1, 0); for (let i = -5; i <= 5; i++) limb(i * 0.4, 0, (i < 0 ? Math.PI - 0.35 : 0.35), h * 0.05 + 2 * hash2(i + 9, 2, seed), 1.4, 9); return c.done();
  }
  function stone(seed, w, h) { const c = arPaint(w * 2 + 8, h + 10, w + 4, h + 6); for (let y = -h; y <= 1; y++) { const u = -y / h, r = w * (0.95 - 0.35 * u) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - 0.6) / 0.4, 2.4))) + 1.4 * (arN(y / 4, 2, seed) - 0.5); for (let x = -Math.round(r); x <= r; x++) { const f = arN2(x / 6 + 0.4, y / 9, seed + 1) - arN2(x / 6 - 0.4, y / 9 + 0.3, seed + 1); c.put(x + u * 3, y, arPick(CHAR, 2 + 9 * f + (x > r * 0.5 ? 2.4 : 0) + (u > 0.93 ? 1.5 : 0), x, y)); } } return c.done(); }
  function fence(seed) { const c = arPaint(96, 34, 6, 28), post = (x, h, l) => { for (let j = 0; j < h; j++) for (let k = 0; k < 3; k++) c.put(x + k + l * j, -j, arPick(CHAR, (k === 2 ? 4.6 : 1.6) + (j > h - 3 ? 1.5 : 0), x + k, j)); }; for (const [x0, y0, x1, y1] of [[0, -15, 38, -13], [2, -8, 30, -5], [40, -14, 60, -3]]) for (let i = 0; i <= x1 - x0; i++) { const y = lerp(y0, y1, i / (x1 - x0)); for (let k = 0; k < 2; k++) c.put(x0 + i, y + k, arPick(CHAR, k ? 1.4 : 4, i, k)); } post(2, 21, 0.02); post(38, 19, -0.06); post(76, 12, 0.18); void seed; return c.done(); }
  // grass right in front of us, black, with the fire behind it
  function tuft(seed, w, h) { const c = arPaint(w + 20, h + 8, 4, h + 4); for (let i = 0; i < w * 1.7; i++) { const x = w * hash2(i, 1, seed), e = Math.sin(Math.PI * clamp(x / w, 0, 1)), l = h * (0.3 + 0.7 * hash2(i, 2, seed)) * Math.pow(e, 0.6), ln = 0.3 + 0.35 * hash2(i, 3, seed); for (let j = 0; j < l; j++) { const u = j / l; c.put(x + ln * j * (0.4 + u), 3 - j, u > 0.8 && hash2(i, 4, seed) > 0.5 ? FIRE[u > 0.92 ? 6 : 4] : CHAR[u > 0.5 ? 2 : 1]); } } return c.done(); }
  // ---------------------------------------------------------------- the wagon
  const plank = (c, x0, x1, y0, y1, v, seed, o = {}) => { for (let y = Math.round(y0); y < y1; y++) for (let x = Math.round(x0); x < x1; x++) { const u = (y - y0) / Math.max(1, y1 - y0), g = arN(x / 26 + seed * 3, y / 1.3, 950 + seed) - 0.5, r = arN(x / 7, y / 2.4, 951 + seed) - 0.5; let q = v + 1.7 * g + 0.8 * r + (u < 0.16 ? 1.5 : u > 0.84 ? -1.7 : 0); if (o.up) q += o.up(x, y); put2(c, x, y, arPick(o.R || WOOD, q, x, y)); } };
  const strut = (c, x0, y0, x1, y1, w, v, R = WOOD) => { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = 0; i <= L * 1.4; i++) { const u = i / (L * 1.4), x = lerp(x0, x1, u), y = lerp(y0, y1, u); for (let k = -w; k <= w; k += 0.6) { const e = k / w; c.put(x + nx * k, y + ny * k, arPick(R, v + (nx * k > 0 || (Math.abs(nx) < 0.2 && ny * k < 0) ? 1.5 : -1) * Math.abs(e) + 1.1 * (arN(i / 9, k + 5, 957) - 0.5), x + nx * k, y + ny * k)); } } };
  const bolt = (c, x, y) => { c.put(x, y, IRON[5]); c.put(x + 1, y, IRON[6]); c.put(x, y + 1, IRON[2]); c.put(x + 1, y + 1, IRON[3]); };
  // the far side of it, and the floor: everything that's behind whoever's standing on it
  function bed() {
    const c = arPaint(AW + 16, 200, 8, -170), G = GALW, w0 = G.x0 - 92; const warm = (x, y) => (y > 272 ? 0 : 0);
    // underneath: the beam from one axle to the other, and the shadow in there
    for (let y = 306; y < 326; y++) for (let x = w0 + 14; x < G.x1 - 8; x++) if (y < 316 || bayer(x, y) < 0.9 - (y - 316) * 0.09) c.put(x, y, arPick(WOOD, 0.3 + 0.6 * (y < 310), x, y));
    plank(c, w0 + 20, G.x1 - 30, 313, 318, 2, 6); for (const x of [G.wh[0][0], G.wh[1][0]]) { plank(c, x - 9, x + 9, 306, 316, 2.6, 7); }
    // the floor: long boards from one end to the other, wider the nearer they are
    const Y = [G.bed0, 279, 283.5, 288.5, 294.5, G.bed1]; for (let i = 0; i < 5; i++) { plank(c, G.x0 - 6, G.x1, Y[i], Y[i + 1], 4.1 + 0.34 * i, 10 + i, { up: x => (hash2(Math.floor((x + i * 37) / 71), i, 958) - 0.5) * 1.1 + (Math.abs((x + i * 37) % 71) < 1 ? -2.6 : 0) + 0.9 * Math.exp(-Math.pow((x - 300) / 90, 2)) }); for (let x = G.x0; x < G.x1; x += 52) if (hash2(x, i, 959) > 0.2) c.put(x + 3, (Y[i] + Y[i + 1]) / 2, IRON[6]); }
    // the far rail: two boards with a gap between them
    plank(c, G.x0 - 4, G.x1 - 2, G.rail, G.rail + 5, 4.4, 20); plank(c, G.x0 - 4, G.x1 - 2, G.rail + 7, G.bed0 + 1, 3.3, 21); for (let x = G.x0 - 4; x < G.x1 - 2; x++) c.put(x, G.rail - 1, hash2(Math.floor(x / 5), 1, 960) > 0.4 ? WOOD[8] : WOOD[6]);
    // the hoops the cover goes over: only the far halves are left, bending in over your heads and sawn off there
    for (const x of [388, 340, 288, 236, 184]) { strut(c, x, G.bed0, x, G.top + 6, 1.9, 4.6); strut(c, x, G.top + 7, x - 1, G.top - 3, 1.9, 5.4); for (const y of [G.rail + 2, G.rail + 10]) { for (let k = -3; k <= 3; k++) { c.put(x + k, y, IRON[k > 0 ? 5 : 3]); c.put(x + k, y + 1, IRON[2]); } } }
    // the end of it: the tailboard's down, on two chains
    for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) c.put(G.x1 + i - 1, G.bed1 - 3 + j + i * 0.4, arPick(WOOD, 3.4 - i * 0.4 + (j === 0 ? 2 : 0), i, j)); for (let j = G.bed0; j < G.bed1 + 1; j++) { c.put(G.x1 - 1, j, WOOD[7]); c.put(G.x1, j, WOOD[3]); }
    // the near side: one low board with iron straps on it
    plank(c, w0 + 6, G.x1 + 1, G.bed1, G.bed1 + 11, 3.9, 30); for (let x = w0 + 6; x < G.x1 + 1; x++) { c.put(x, G.bed1, hash2(Math.floor(x / 7), 2, 961) > 0.3 ? WOOD[7] : WOOD[6]); c.put(x, G.bed1 + 11, WOOD[0]); } for (const x of [w0 + 12, 188, 240, 292, 380]) { for (let j = -1; j < 12; j++) for (let k = 0; k < 4; k++) c.put(x + k, G.bed1 + j, arPick(IRON, k === 3 ? 5 : k ? 3 : 2, x + k, j)); bolt(c, x + 1, G.bed1 + 2); bolt(c, x + 1, G.bed1 + 8); }
    // what you've got with you: a barrel on the side of it, and sacks and a box by the cover
    void warm; return c.done();
  }
  // the front of it still has its cover on: patched canvas over four hoops, (0, 0) at the back edge of it, down at the board
  function cover() {
    const w = 104, H = 118, c = arPaint(w + 14, H + 20, w + 4, H + 10); for (let x = -w; x <= 3; x++) { const u = (x + w) / w, hp = Math.cos(((x + 2) / 25.5) * TAU / 1) * 0.5 + 0.5, sag = 2.6 * (1 - hp), end = u < 0.1 ? 26 * Math.pow(1 - u / 0.1, 2) : 0, y0 = -H + sag + end * 0.6, y1 = 1 - 2 * Math.abs(Math.sin((x + 2) / 25.5 * Math.PI)) * 1.2 + (u < 0.05 ? -end * 0.3 : 0);
      for (let y = Math.round(y0); y <= y1; y++) { const q = clamp((y - y0) / (y1 - y0), 0, 1), an = q * 1.75 - 0.25, ny = -Math.cos(an), nz = Math.sin(an), wr = arN2(x / 9 + 0.35 * y / 9, y / 26, 971) - arN2(x / 9 + 0.35 * y / 9 - 0.24, y / 26, 971), rib = Math.pow(hp, 6);
        let v = 0.5 + 1.7 * Math.max(0, -ny) * (1 - 0.6 * smooth(clamp((q - 0.12) / 0.36, 0, 1))) + 0.9 * nz + 7 * wr + 1.3 * rib - (1 - hp) * 0.8 + 1.5 * Math.pow(q, 1.6) * (0.4 + 0.6 * u) + 0.7 * (arN(x / 2, y / 2, 972) - 0.5); if (q < 0.03) v += 2; if (u < 0.08) v -= 2 * (1 - u / 0.08); if (q > 0.97) v -= 1.6; const pt = x > -58 && x < -36 && y > -70 && y < -48 + 0.2 * (x + 58); if (pt) v += x < -56 || x > -39 || y < -68 || y > -51 + 0.2 * (x + 58) ? (((x + y) & 3) < 2 ? 2 : -1.6) : -1.1; c.put(x, y, arPick(CLOTH, v, x, y)); } }
    // the back edge of it, pulled in with a rope, and dark inside
    for (let y = -H + 6; y <= 0; y++) { const q = (y + H) / H, b = 3 * Math.sin(q * 14); for (let k = 0; k < 5; k++) c.put(2 + k + b * 0.3, y, k < 2 ? arPick(CLOTH, 5.6 - 2 * q, k, y) : k < 3 ? CLOTH[1] : WOOD[0]); } for (let i = 0; i < 5; i++) { const x = -w + 14 + i * 21; for (let j = 0; j < 9; j++) { c.put(x + 0.3 * j, -4 + j, CLOTH[7]); c.put(x + 1 + 0.3 * j, -4 + j, CLOTH[4]); } } return c.done();
  }
  // rolled up under the hoops: the side of it that comes down (js/foes/ar-outrider-fx.js), and that side let down. The cloth is thin, so what's burning behind it shows through
  function roll() { const c = arPaint(226, 22, 10, 11); for (let x = 180; x <= 394; x++) { const p = [184, 236, 288, 340, 388], i = p.findIndex(q => q >= x), a = p[Math.max(0, i - 1)], b = p[Math.max(1, i)], u = clamp((x - a) / (b - a || 1), 0, 1), sg = 3.4 * Math.sin(Math.PI * u), r = 3.6 + 0.7 * Math.sin(x * 0.4) + (Math.min(Math.abs(x - a), Math.abs(b - x)) < 3 ? -1 : 0); for (let k = -Math.round(r); k <= r; k++) { const e = k / r; c.put(x - 180, sg + k, arPick(CLOTH, 3.4 - 2.4 * e + 1.8 * (arN(x / 5 + k * 0.7, k / 3, 975) - 0.5) + (e < -0.7 ? 1.4 : 0), x, k)); } if (Math.min(Math.abs(x - a), Math.abs(b - x)) < 2) for (let k = -4; k <= 5; k++) c.put(x - 180, sg + k, arPick(WOOD, 6 - k * 0.4, x, k)); } return c.done(); }
  function side() {
    const c = arPaint(214, 84, 3, 2), P = [4, 56, 108, 160, 208]; for (let x = 0; x < 209; x++) { const i = Math.max(1, P.findIndex(q => q >= x)), a = P[i - 1], b = P[i], u = clamp((x - a) / (b - a), 0, 1), hem = 74 + 2 * Math.sin(u * Math.PI) + 1.6 * Math.sin(x * 0.23), wr = y => arN2(x / 11 + 0.1 * y / 9, y / 40, 981) - arN2(x / 11 - 0.22 + 0.1 * y / 9, y / 40, 981); for (let y = 0; y < hem; y++) { const q = y / hem; let v = 4.2 + 1.3 * Math.sin(Math.PI * u) + 5.5 * wr(y) + 1.1 * (q - 0.3) + 0.6 * (arN(x / 1.6, y / 1.6, 982) - 0.5); if (u < 0.06 || u > 0.94) v -= 1.8; if (y > hem - 3) v -= 1.7; if (y < 3) v -= 1.2; if (x > 118 && x < 138 && y > 40 && y < 58) v += (x < 120 || x > 135 || y < 42 || y > 55) ? (((x + y) & 3) < 2 ? 1.4 : -1.8) : -0.7; c.put(x, y, arPick(CLOTH, v, x, y)); } } return c.done();
  }
  function dust(w, h, n, seed) { const L = []; for (let i = 0; i < n; i++) { const c = arPaint(w, h, 0, 0), p = (i + 0.6) / n, W0 = w * (0.3 + 0.68 * p), R = ROAD; for (let y = 0; y < h; y++) for (let x = 0; x < W0; x++) { const e = Math.pow(Math.sin(Math.PI * clamp((x + 1) / W0, 0, 1)), 0.55) * (0.55 + 0.45 * x / W0), m = arN2(x / 13 - p * 1.4, y / 9 + p * 2, seed) , H = h * (0.24 + 0.72 * p) * e * (0.6 + 0.75 * m), u = (h - y) / H; if (u > 1) continue; const d = (1 - Math.pow(u, 2.2)) * 0.9 + (m - 0.5) * 1.3 - 1.25 * p * p - 0.06; if (d <= 0) continue; const m2 = arN2(x / 13 - p * 1.4 - 0.16, y / 9 + p * 2 - 0.4, seed); put2(c, x, y, arPick(R, 3.2 + 9 * (m - m2) + 2.4 * u + (u > 0.8 ? 0.8 : 0), x, y), clamp(d * 1.9, 0, 0.94)); } L.push(c.done()); } return L; }
  // the fire that comes over the road: one body, as high as the picture, torn at both sides of it. You go through it
  function blaze(w, h, n, seed) { const L = []; for (let i = 0; i < n; i++) { const c = arPaint(w, h, 0, 0), p = i / n; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = T => 0.62 * arN2((x + y * 0.4) / 62, (y + T * 190) / 118, seed) + 0.38 * arN2((x + y * 0.4) / 23 + 5, (y + T * 95) / 46, seed + 1), m = lerp(f(p + 1), f(p), p), e = Math.min(x, w - 1 - x) / 92, g = clamp(e * 1.5 - 0.55 + (m - 0.5) * 2.4, -1, 1); if (g < 0) continue; const v = 1.2 + 9.4 * Math.pow(clamp(m * 1.25 - 0.12, 0, 1), 1.25) + 1.5 * (y / h - 0.6) - 2.6 * smooth(clamp(1 - g / 0.3, 0, 1)); if (m < 0.3 && g < 0.8) continue; put2(c, x, y, arPick(FIRE, clamp(v, 1, 6.5), x, y), clamp(g * 7, 0, 1)); } L.push(c.done()); } return L; }
  // a wheel, turned by a (radians). fast: too quick to see the spokes
  function wheel(r, a, fast, dk = 0) {
    const s = r * 2 + 8, c = arPaint(s, s, r + 4, r + 4); for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y), an = Math.atan2(y, x), lt = (-x * 0.3 - y * 0.95) / Math.max(1, d); if (d > r + 0.4) continue; if (d > r - 1.7) { c.put(x, y, arPick(IRON, 3 + 2.4 * lt - dk, x, y)); continue; } if (d > r - 5) { const j = Math.abs(((an - a) / TAU * 5 % 1 + 1) % 1 - 0.5) < 0.03 && !fast; c.put(x, y, arPick(WOOD, (j ? 1 : 4.6) + 1.8 * (d < r - 3.6 ? -lt : lt) - dk, x, y)); continue; }
      if (d < r * 0.24) { c.put(x, y, d < r * 0.09 ? IRON[5] : d > r * 0.2 ? arPick(IRON, 3.4 + 2 * lt - dk, x, y) : arPick(WOOD, 4.4 + 2.4 * lt - dk, x, y)); continue; }
      if (fast) { if (bayer(x, y) < 0.44 - 0.16 * (d / r) + 0.13 * Math.sin(an * 3 + a * 3)) c.put(x, y, arPick(WOOD, 3.2 + 1.4 * lt + 1.1 * Math.sin(an * 2 + a * 2) - dk, x, y)); continue; }
      const q = ((an - a) / TAU * 10 % 1 + 1) % 1, w = Math.abs(q - 0.5) / 10 * TAU * d, sp = 1.25 + 0.5 * d / r; if (w < sp) c.put(x, y, arPick(WOOD, 4.8 + (((q - 0.5) * (Math.cos(an) > 0 ? -1 : 1)) > 0 ? 1.2 : -1.2) - dk, x, y)); } return c.done();
  }
  // a lantern on a hook: it swings with the beat. (0, 0) is the hook
  function lamp() { const c = arPaint(16, 26, 8, 2); for (let j = 0; j < 7; j++) c.put(0, j, IRON[4]); for (let y = 7; y < 21; y++) for (let x = -4; x <= 4; x++) { const e = y < 9 || y > 18 ? 1 : Math.abs(x) === 4 || (Math.abs(x) === 1 && false) ? 1 : 0; if (y === 7 && Math.abs(x) > 2) continue; c.put(x, y, e ? arPick(IRON, 3 + (x > 1 ? 1.5 : 0) + (y < 9 ? 1 : 0), x, y) : PK(Math.hypot(x, (y - 14) * 0.8) < 2 ? '#fff2c0' : Math.hypot(x, (y - 14) * 0.8) < 3.2 ? '#ffc050' : '#c8661c')); } return c.done(); }
  const box = o => { const c = arPaint(o.w + 6, o.h + 8, 2, o.h + 4); plank(c, 0, o.w, -o.h, -o.h * 0.5, 4.8, o.s); plank(c, 0, o.w, -o.h * 0.5, 0, 4, o.s + 1); for (let y = -o.h; y < 0; y++) for (const x of [0, 1, o.w - 2, o.w - 1]) c.put(x, y, arPick(WOOD, x < 2 ? 3 : 6.4, x, y)); for (let x = 0; x < o.w; x++) c.put(x, -o.h, WOOD[8]); return c.done(); };
  const sack = (s, w, h) => { const c = arPaint(w * 2 + 8, h + 10, w + 4, h + 6); for (let y = -h; y <= 0; y++) { const u = -y / h, r = w * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.36) / 0.66, 2))); for (let x = -Math.round(r); x <= r; x++) { const e = x / Math.max(1, r); c.put(x, y, arPick(CLOTH, 3 - 1.4 * Math.abs(e) + 1.2 * u + (e > 0.4 ? 1 : 0) + 3.4 * (arN(x / 5, y / 7, s) - arN(x / 5 - 0.3, y / 7, s)), x, y)); } } for (let j = 0; j < 4; j++) for (let k = -2; k <= 2; k++) c.put(k + 0.4 * j * Math.sign(k), -h - j + 1, CLOTH[j ? 5 : 1]); return c.done(); };
  const parts = late => {
    const P = { sky: sky(late), smoke: smoke(late), ridge: ridge(late), g0: ground(late, false), g1: ground(late, true) }; if (late) return P;
    flames(GALW.FW, 26, GALW.FN, 941, { low: 0.3, hot: 7 }).forEach((c, i) => { P['fa' + i] = c; }); flames(GALW.FW, 72, GALW.FN, 944, { low: 0.2, up: 0.8, hot: 7.2 }).forEach((c, i) => { P['fb' + i] = c; }); clump(84, 76, GALW.FN, 947, 7.4).forEach((c, i) => { P['fc' + i] = c; }); clump(48, 40, GALW.FN, 951, 7).forEach((c, i) => { P['fd' + i] = c; });
    P.t0 = tree(961, 92); P.t1 = tree(968, 70); P.t2 = tree(975, 112); P.t3 = tree(978, 44); P.t4 = tree(983, 27); P.st = stone(982, 11, 30); P.st1 = stone(985, 16, 22); P.fen = fence(988); P.tu0 = tuft(991, 92, 30); P.tu1 = tuft(993, 130, 24); P.tu2 = tuft(995, 60, 38);
    dust(96, 34, 8, 961).forEach((c, i) => { P['du' + i] = c; }); P.bed = bed(); blaze(600, AH + 8, 4, 981).forEach((c, i) => { P['fw' + i] = c; }); P.cover = cover(); P.roll = roll(); P.side = side(); P.lamp = lamp(); P.box = box({ w: 22, h: 17, s: 41 }); P.sack = sack(996, 9, 14); for (let i = 0; i < 6; i++) { P['w' + i] = wheel(25, i / 6 * TAU / 10, false); P['v' + i] = wheel(22, i / 6 * TAU / 10, false); } for (let i = 0; i < 4; i++) { P['wf' + i] = wheel(25, i / 4 * TAU / 3, true); P['vf' + i] = wheel(22, i / 4 * TAU / 3, true); } P.u0 = wheel(21, 0.1, false, 2.2); P.uf = wheel(21, 0, true, 2.2); return P;
  };
  // (what's behind the menus before anything's put together live)
  const still = (ST, P) => { const f = fieldCanvas(), bg = f.done(), q = bg.getContext('2d'); q.drawImage(P.sky, 0, 0); q.drawImage(P.smoke, 0, hz + 2 - 176 + 8); q.drawImage(P.ridge, 0, hz - 26 + 8); for (let y = hz; y < AH + 8; y++) q.drawImage(P.g0, galRowW(y) * 0.4 | 0, y - hz, AW + 16, 1, 0, y + 8, AW + 16, 1); ST.bg = bg; ST.front = fieldCanvas().done(); };
  FIELDS.arwagon = { name: 'The Burning Flats', sun: { x: 150, y: 188 }, sunCol: [255, 150, 74], amb: [0.92, 0.84, 0.9], lights: [{ x: 320, y: 226, r: 330, col: [255, 140, 62], a: 0.34 }], paint(ST) { const P = parts(false); still(ST, P); this.parts = P; } };
  FIELDS.arwagonfire = { name: 'The Burning Flats', sun: { x: 320, y: 188 }, sunCol: [255, 130, 50], amb: [0.84, 0.66, 0.68], lights: [{ x: 320, y: 230, r: 380, col: [255, 120, 40], a: 0.5 }], paint(ST) { const P = parts(true); still(ST, P); this.parts = P; } };
}
// ---------------------------------------------------------------- put together live (js/foes/ar-outrider-fx.js says how far it's gone and how fast)
// S: { D how far the country's gone, in px of her lane · sm 0 to 1, how smeared it is · t · late 0 or 1 }. A thing at X on the row y is at 320 + (X + D) * galK(y)
const galMod = (a, n) => ((a % n) + n) % n, GAL_ROW = [];
{ // [part, the row it stands on, where, how long before it comes round again]
  const put = (p, y, n, L, seed) => { for (let i = 0; i < n; i++) GAL_ROW.push([Array.isArray(p) ? p[Math.floor(hash2(i, 5, seed) * p.length)] : p, y + Math.round(3 * hash2(i, 6, seed)), (i + 0.15 + 0.7 * hash2(i, 7, seed)) / n * L, L]); };
  put('t4', 204, 6, 7600, 11); put('t3', 216, 5, 5200, 12); put('fd', 221, 4, 5200, 13); put(['st1', 'fen'], 238, 3, 4100, 14); put('fc', 247, 2, 3900, 15); put('t1', 244, 3, 3900, 16); put(['t0', 't2'], 262, 3, 4300, 17); put(['st', 'st1'], 278, 2, 4700, 18); GAL_ROW.sort((a, b) => a[1] - b[1]);
}
const GAL_FOOT = { t0: [55, 98], t1: [42, 76], t2: [67, 118], t3: [26, 50], t4: [16, 33], st: [15, 36], st1: [20, 28], fen: [6, 28], fc: [30, 73], fd: [17, 38], tu0: [4, 34], tu1: [4, 28], tu2: [4, 42] };
// (S.up, S.cs: on the way over the gap we look from higher up. The horizon's gone up by so many px, and everything on the ground is so many times as far below it)
const galY = (S, y) => Math.round(GALW.hz - (S.up || 0) + (y - GALW.hz) * (S.cs || 1));
function galGround(q, P, D, sm, S = {}) { const hz = GALW.hz, Y0 = galY(S, hz), cs = S.cs || 1; for (const [G, a] of [[P.g0, sm < 0.99 ? 1 : 0], [P.g1, sm > 0.01 ? sm : 0]]) { if (!a) continue; q.globalAlpha = a; for (let Y = Y0; Y < AH + 8; Y++) { const y = Math.min(AH + 7, hz + Math.floor((Y - Y0) / cs)), n = galRowW(y); q.drawImage(G, Math.floor(galMod(-D * n / GALW.P - 328, n)), y - hz, AW + 16, 1, -8, Y, AW + 16, 1); } } q.globalAlpha = 1; }
const galStrip = (q, img, y, x) => { const w = img.width; for (let X = Math.floor(galMod(x + 8, w)) - w - 8; X < AW + 8; X += w) q.drawImage(img, X, Math.round(y)); };
// S.out: seconds since all of it came down on the other side (null: it hasn't). That blows out what's burning, here first and then further and further off, and after a while it catches again from the sides. How much of a fire there is at x, at the distance k
const galLit = (S, x, k) => { const s = S.out; if (s == null) return 1; const d = Math.abs(x - 262) / 1500 + 0.045 * (1 / Math.max(0.06, k) - 1); return Math.max(1 - smooth(clamp((s - d) / 0.16, 0, 1)), smooth(clamp((s - 1.5 - 0.55 * (1 - Math.min(1, Math.abs(x - 300) / 330)) - 0.25 * (1 - Math.min(1, k))) / 0.9, 0, 1))); };
// a strip of fire, and a bush of it, as high as that says
function galFires(q, img, y, x, S, k) { if (S.out == null) return galStrip(q, img, y, x); const w = img.width, h = img.height, x1 = Math.floor(galMod(x + 8, w)) - 8, Y = Math.round(y) + h; for (let X = -8; X < AW + 8; X += 8) { const hh = Math.round(h * galLit(S, X + 4, k)); if (hh < 2) continue; const sx = Math.floor(galMod(X - x1, w)); q.drawImage(img, sx, 0, 8, hh, X, Y - hh, 8, hh); } }
function galBush(q, img, x, y, w, h, l) { if (l < 0.05) return; if (l >= 1) return void q.drawImage(img, x, y, w, h); const s = Math.max(1, Math.round(img.height * l)), d = Math.round(h * l); q.drawImage(img, 0, 0, img.width, s, x, y + h - d, w, d); }
function galSky(q, P, S) { const up = Math.round(S.up || 0); q.drawImage(P.sky, -8, -8 - up); galStrip(q, P.smoke, GALW.hz + 2 - 176 - up, S.t * 4 + S.D * 0.006); if (S.cv > 0) galSun(q, S); galStrip(q, P.ridge, GALW.hz - 26 - up, S.D * 0.016); }
// the sun at the far end of the canyon: it comes up over the edge of the land as we do
function galSun(q, S) { const G = FIELDS.arwagonfire.parts, k = S.cv || 0; if (!G || !G.gsun || k <= 0) return; const r = GORGE.SUN + 4, y = galY(S, GALW.hz) + Math.round(6 + 100 * (1 - k)), h = G.gha.width >> 1; q.globalAlpha = Math.min(1, k * 1.2); q.drawImage(G.gha, GAL_VX - h, y - h); q.globalAlpha = 1; q.drawImage(G.gsun, GAL_VX - r, y - r); }
function galCountry(q, P, S) {
  const A = FIELDS.arwagon.parts, f = n => Math.floor(S.t * 11 + n * 3) % GALW.FN, late = S.late || 0; galSky(q, P, S); galGround(q, P, S.D, S.sm, S);
  galFires(q, A['fa' + f(0)], galY(S, 202) - 26, 90 + S.D * galK(202), S, galK(202)); if (late) galFires(q, A['fb' + f(1)], galY(S, 226) - 72, 300 + S.D * galK(226), S, galK(226));
  for (const [p, y, X, L] of GAL_ROW) { const k = galK(y), X1 = galMod(X + S.D + L / 2, L) - L / 2, x = 320 + X1 * k, o = GAL_FOOT[p]; if (x < -140 || x > AW + 140 || galInGap(S, X1, k)) continue; if (p === 'fc' || p === 'fd') { const c = A[p + f(X | 0)]; galBush(q, c, Math.round(x) - o[0], galY(S, y) - o[1], c.width, c.height, galLit(S, x, k)); } else q.drawImage(A[p], Math.round(x) - o[0], galY(S, y) - o[1]); }
}
const GAL_TUFT = [['tu0', 0], ['tu1', 330], ['tu2', 610], ['tu1', 980], ['tu0', 1260], ['tu2', 1700]];
// where the ground's missing: from S.gap[0] to S.gap[1] (px in her lane). It runs straight away from us to where the sun is, at GAL_VX. What's in it is painted in js/fields-arena-gorge.js
const GAL_VX = 426, galInGap = (S, X1, k, m = 40) => { if (!S.gap) return false; const z = X1 - (GAL_VX - 320) / k; return z > S.gap[0] - m && z < S.gap[1] + m; };
// how far its edge stands back at the distance k. sd 0: the side we come from, 1: the other one
const galEdge0 = (sd, k) => { const K = GORGE.K, r = GORGE.r[sd]; let i = 0; while (i < K.length - 1 && K[i + 1] < k) i++; const j = Math.min(K.length - 1, i + 1), u = j === i ? 0 : clamp((k - K[i]) / (K[j] - K[i]), 0, 1); return (sd ? -1 : 1) * lerp(r[i], r[j], u); };
function galCanyon(q, S) {
  const [b, a] = S.gap, A = FIELDS.arwagon.parts, G = FIELDS.arwagonfire.parts, hz = galY(S, GALW.hz), H = 122 * (S.cs || 1), B = AH + 8, VX = GAL_VX, K = GORGE.K, n = K.length, f = Math.floor(S.t * 10) % 4, cv = S.cv || 0; if (!G || !G.gfl) return;
  const line = (X, sd) => { const L = []; for (let i = 0; i < n; i++) L.push([VX + (X + galEdge0(sd, K[i])) * K[i], hz + H * K[i]]); const k = (B + 40 - hz) / H; if (k > K[n - 1]) L.push([VX + X * k, B + 40]); return L; };
  q.save(); q.beginPath(); q.moveTo(VX, hz + 1); for (const [x, y] of line(b, 1)) q.lineTo(x, y); for (const [x, y] of line(a, 0).reverse()) q.lineTo(x, y); q.closePath(); q.clip();
  // the bottom of it with the river, the sun over that, and then its sides, the furthest first
  q.drawImage(G.gfl, -8, hz); const mid = (a + b) / 2; for (let y = hz + 3; y < B; y++) {
    const k = (y - hz) / (H + GORGE.Z), d = Math.log(1 / k), x = VX + (mid + 210 * Math.sin(d * 3.1 + 0.4)) * k, w = (120 + 46 * Math.sin(d * 4.3)) * k, u = clamp((y - hz) / 190, 0, 1), c = u < 0.1 ? 0 : u < 0.24 ? 1 : u < 0.45 ? 2 : u < 0.7 ? 3 : 4, row = (x0, w0, col) => { q.fillStyle = col; q.fillRect(Math.round(x0), y, Math.max(1, Math.round(w0)), 1); };
    row(x - w - 1, 2 * w + 2, '#2a1640'); row(x - w, 2 * w, ['#ffe6a4', '#ffc060', '#ee8a48', '#b4585a', '#7c3e66'][c]); for (let j = 0; j < 3; j++) { const g = arN2(d * 26 + S.t * (0.7 + 0.2 * j), 2 + j * 5, 993), e = arN2(d * 26 + S.t * 0.6, 40 + j * 7, 994); if (g > 0.52) row(x - w + 2 * w * e * 0.8, w * (g - 0.42) * 2.2, ['#fff4cc', '#ffe6a4', '#ffc468', '#f29a54', '#d87c58'][c]); } }
  { const h = G.gha.width >> 1; q.globalAlpha = 0.7 * cv; q.drawImage(G.gha, VX - h, hz - h); q.globalAlpha = 1; }
  for (let i = 0; i < n; i++) {
    const k = K[i], y = Math.round(hz + H * k), xr = Math.round(VX + (a + GORGE.r[0][i]) * k), xl = Math.round(VX + (b - GORGE.r[1][i]) * k), R = G['gw0_' + i], L = G['gw1_' + i], oR = G.gwx[0][i], oL = G.gwx[1][i];
    if (xr - oR < AW + 8 && xr + R.width > -8) q.drawImage(R, xr - oR, y); if (xl + oL > -8 && xl + oL - L.width < AW + 8) { q.save(); q.translate(xl + oL, y); q.scale(-1, 1); q.drawImage(L, 0, 0); q.restore(); }
    GORGE.tower.forEach(([tk, X, , z0], m) => { if (!(tk >= k && (i === n - 1 || tk < K[i + 1]))) return; const T = G['gt' + m]; q.drawImage(T, Math.round(VX + (mid + X) * tk) - G.gtw[m], Math.round(hz + (H + z0) * tk)); if (m) { const F = G['gff2' + ((f + 1) & 3)]; q.drawImage(F, Math.round(VX + (mid + X - 60) * tk) - 10, Math.round(hz + (H + z0) * tk) - 3); } });
    for (const [j, sd, c, x0] of GORGE.fall) if (j === i) { const F = G['gff' + c + ((f + j) & 3)], m = c === 0 ? 1 : c === 1 ? 1 : 1, w = F.width * m, X = sd ? xl - x0 * k - w * 0.62 : xr + x0 * k - w * 0.38; q.drawImage(F, Math.round(X), y - 3); }
    if (i === 3) { q.globalAlpha = 0.9; q.drawImage(G.ghb, VX - 152, hz - 152 + 26); q.globalAlpha = 1; } else if (i === 6) { q.globalAlpha = 0.55; q.drawImage(G.ghb, VX - 152, hz - 152 + 34); q.globalAlpha = 1; }
  }
  q.restore();
  // the two edges of it: the ground lit up along them, and grass burning there
  for (const [X, sd, dr] of [[a, 0, 1], [b, 1, -1]]) {
    for (let y = hz + 1; y < B; y++) { const k = (y - hz) / H, x = VX + (X + galEdge0(sd, k)) * k, j = Math.round(5 * k * (arN(y / 5, 2 + sd, 991) - 0.5)), X0 = Math.round(x + j); if (X0 < -90 || X0 > AW + 90) continue; const w1 = Math.max(1, Math.round((40 + 18 * arN(y / 3, 4, 992)) * k)), w2 = Math.max(1, Math.round((15 + 10 * arN(y / 2, 5, 992)) * k)), w3 = Math.max(1, Math.round(4 * k)); q.fillStyle = '#6a3226'; q.fillRect(dr > 0 ? X0 : X0 - w1, y, w1, 1); q.fillStyle = '#a4542c'; q.fillRect(dr > 0 ? X0 : X0 - w2, y, w2, 1); q.fillStyle = (y + f) % 5 ? '#ff9c34' : '#ffe08c'; q.fillRect(dr > 0 ? X0 : X0 - w3, y, w3, 1); }
    for (const [k, m0] of [[0.03, 0.1], [0.05, 0.14], [0.08, 0.19], [0.13, 0.25], [0.2, 0.33], [0.3, 0.42], [0.44, 0.55], [0.62, 0.72], [0.86, 0.95], [1.16, 1.25]]) { const x = VX + (X + galEdge0(sd, k)) * k, y = Math.round(hz + H * k), c = A[(m0 > 0.5 ? 'fc' : 'fd') + (Math.floor(S.t * 11 + y + sd * 3) % GALW.FN)], m = m0 > 0.5 ? m0 : m0 * 1.9, h = Math.round(c.height * m), w = Math.round(c.width * m); if (x > -120 && x < AW + 120) galBush(q, c, Math.round(x + dr * 6 * k - w * (dr > 0 ? 0.2 : 0.6)), y - h + 2, w, h, galLit(S, x, k)); }
  }
}
// right in front of us: the tops of the grass on our side of the road
function galNear(q, S) { const A = FIELDS.arwagon.parts, y = galY(S, 371), k = galK(371), inG = X => galInGap(S, X, k); if (S.late && !inG(0) && !inG(-200) && !inG(200)) galFires(q, A['fa' + Math.floor(S.t * 11 + 2) % GALW.FN], y - 26 + 6, S.D * k, S, 1); for (const [p, X] of GAL_TUFT) { const X1 = galMod(X + S.D + 1050, 2100) - 1050, x = 320 + X1 * k, o = GAL_FOOT[p]; if (x > -150 && x < AW + 20 && !inG(X1)) q.drawImage(A[p], Math.round(x) - o[0], y - o[1]); } }
// the wagon. W: { a how far round the wheels are · fast · by how far down it's been knocked · lamp how far the lantern swings (radians) · down 0 to 1: the side of it let down · tilt [back end down, px] }
function galWagon(q, W) {
  const A = FIELDS.arwagon.parts, G = GALW, by = Math.round(W.by || 0), wh = (p, [x, y, r], j) => q.drawImage(p, x - r - 4, y - r - 4 + j), n = Math.floor(galMod(W.a, TAU / 10) / (TAU / 10) * 6) % 6, m = Math.floor(galMod(W.a, TAU / 3) / (TAU / 3) * 4) % 4, j = W.jog || 0;
  if (!(W.air > 0.4)) { q.fillStyle = 'rgba(8,3,8,0.5)'; q.beginPath(); q.ellipse(236, 338, 158, 8, 0, 0, TAU); q.fill(); } for (const w of G.fw) wh(W.fast ? A.uf : A.u0, w, by + j); q.drawImage(A.bed, -8, 170 + by); if (!W.bare) q.drawImage(A.roll, 170, G.top - 11 + by);
  q.drawImage(A.cover, G.x0 - 108, G.bed0 - 119 + by); wh(A[(W.fast ? 'wf' : 'w') + (W.fast ? m : n)], G.wh[0], j); wh(A[(W.fast ? 'vf' : 'v') + (W.fast ? m : n)], G.wh[1], -j);
}
function galLamp(q, a, by) { const A = FIELDS.arwagon.parts; q.save(); q.translate(344, 214 + Math.round(by)); q.rotate(a); q.drawImage(A.lamp, -8, -2); q.restore(); }
