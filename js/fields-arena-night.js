'use strict';
// THE ARENA, THE LAST, ROUND 2: THE BARE RIDGE AT NIGHT, AND THE NIGHT THAT STANDS BEHIND IT (docs/plan/88-arena-salt-glass-last.md 6.2). Loads after fields-arena-kit.js and fields-arena-quarry.js (its solid stones), and after fields-arena-ash.js. The painting worker loads it too.
//   FIELDS.arnight      the ridge, under heavy cloud. The giant's a hole in the cloud in the shape of him, and what's in the hole is painted here
//     .parts            night { w, h, a, b, c }: the clear sky inside the giant, 656 x 376 from -8, -8, as bare colors: a the way it is, b darker (what's further back), c brighter (what's nearer)
//                       hills: the hills in front of its knees · slab: the piece of the ridge that comes out · hole: the ridge without it · crag [..]: rocks to go past · puff [..]: heaps of cloud
//   FIELDS.arnightup    that piece of it, over the clouds
//   FIELDS.arnightfall  falling, with the clouds going up past you
//   RGN                 where things are, in stage px: hz the horizon · top(x) where the ridge begins · edge(x) the back edge of the piece, foot(x) its front edge
const RGN = { hz: 196, x0: 46, x1: 598, mid: 330,
  top: x => 203 + 13 * Math.pow(Math.abs((x - 330) / 330), 2.2) + 3.4 * (arN(x / 23, 1, 9201) - 0.5) + 1.6 * (arN(x / 6, 2, 9202) - 0.5),
  edge: x => { const k = clamp(Math.min(x - RGN.x0, RGN.x1 - x) / 90, 0, 1), s = 1 - Math.pow(1 - k, 2.4); return lerp(268, RGN.top(x) + 6, s) + 5 * (arN(x / 9, 3, 9203) - 0.5); },
  foot: x => { const k = clamp(Math.min(x - RGN.x0, RGN.x1 - x) / 120, 0, 1), s = 1 - Math.pow(1 - k, 2); return lerp(282, 346, s) + 7 * (arN(x / 13, 4, 9204) - 0.5) + 3 * (arN(x / 4, 5, 9205) - 0.5); } };
{
  const CLOUD = arRamp(['#12131f', '#191b2b', '#222539', '#2d3049', '#3a3e5a', '#4a4e6c', '#5e6280', '#777b97', '#9698ae', '#bcbccb']);
  const CLOUDR = arRamp(['#171325', '#231a35', '#332447', '#472f59', '#5f3f6c', '#7a527e', '#986a90', '#b888a4', '#d2a8ba', '#ecd0d2']);
  const HILL = [['#2b2f48', '#373c58', '#6a7092'], ['#1f2236', '#292d45', '#555b7e'], ['#141624', '#1c1f31', '#454b6c']].map(arRamp);
  const ROCK = arRamp(['#080911', '#0e101b', '#161926', '#202435', '#2c3247', '#3b425c', '#4e5674', '#666f90', '#858fae', '#aeb8d0', '#dce4f2']);
  const FACE = arRamp(['#07080f', '#0d0f18', '#151824', '#1f2333', '#2c3145', '#3d435b', '#535a76', '#717a98']), COLD = arRamp(['#06070d', '#0b0d16', '#121521', '#1a1e2d', '#252a3c', '#343a50']);
  const NIGHT = arRamp(['#020208', '#04050f', '#070a1a', '#0a1028', '#0f183a', '#152350', '#1d3068', '#2a4284', '#3d59a2', '#5877c0', '#7c9ad8', '#a8c0ee', '#d6e4fc', '#ffffff']);
  const DAWN = arRamp(['#0a1028', '#17163c', '#2c1d52', '#4a2768', '#74347a', '#a44a82', '#d06c88', '#f09a92', '#ffc8a4', '#ffe9c8', '#fffaec']);
  const LAND = [['#4a2c5e', '#6a3a6c'], ['#22193c', '#342450'], ['#0a0a18', '#131028']].map(arRamp), EDGE = ['#ffd2b0', '#e8808e', '#a24a78'].map(PK);
  const ROSE = arRamp(['#0a1028', '#171a44', '#2c2460', '#4c327c', '#764494', '#a660a8', '#d488ba', '#f4bcd0']);
  // ---------------------------------------------------------------- what's inside the giant: a real night, the way it's never seen from here. The star road goes up through its arm and its chest, there's a rose cloud by it, and the first light's behind the hills at its knees
  function night(hz, land) {
    const w = AW + 16, h = AH + 16, a = new Uint32Array(w * h), b = new Uint32Array(w * h), c = new Uint32Array(w * h), Q = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i - 8, y = j - 8, n = j * w + i, e = (x - 330) / 40, yc = 150 + 0.17 * (x - 330) - 0.62 * 40 * Math.log(1 + Math.exp(e)), sl = 0.17 - 0.62 / (1 + Math.exp(-e)), u = x - 330, s0 = (y - yc) / Math.sqrt(1 + sl * sl), wob = 16 * (arN(u / 90, 1, 9211) - 0.5) + 7 * (arN(u / 31, 2, 9212) - 0.5), s = s0 - wob, W = 34 + 13 * arN(u / 120, 3, 9213);
      const big = arN2(u / 44 + 3, s / 26 + 3, 9214), mid = arN2(u / 17 + 9, s / 11 + 9, 9215), fine = arN2(u / 6.5, s / 5, 9216), band = Math.exp(-(s * s) / (W * W)), core = Math.exp(-(s * s) / (W * W * 0.16));
      // the dark lanes in the middle of it, long and torn
      const lane = clamp(1 - Math.abs(s - 5 - 22 * (arN(u / 52, 5, 9217) - 0.5)) / (5.5 + 9 * arN(u / 36, 6, 9218)), 0, 1) * clamp((arN2(u / 30 + 1, s / 9, 9219) - 0.3) * 3.2, 0, 1);
      let d = band * (0.55 + 1.5 * big) * (0.7 + 0.75 * mid) + 1.35 * core * (0.5 + big) * (0.75 + 0.5 * fine); d *= 1 - 0.86 * lane; d = 1.02 * (1 - Math.exp(-d * 0.92));
      const v = 1.5 + 1.1 * (y / 200) + 7.9 * d + 0.7 * (mid - 0.5) + 0.5 * (fine - 0.5); Q[n] = d;
      const up = hz - y, low = up > 0 ? Math.exp(-up / 19) : Math.exp(up / 60), dawn = 8.5 * low * (0.8 + 0.4 * arN(x / 70, y / 9, 9221)) - 0.4, nx = (x - 356) / 74, ny = (y - 158) / 34, m1 = (x - 470) / 56, m2 = (y - 66) / 34, nb = Math.max(clamp(Math.exp(-(nx * nx + ny * ny)) * 1.7 * arN2(x / 21, y / 14, 9222), 0, 1), 0.8 * clamp(Math.exp(-(m1 * m1 + m2 * m2)) * 1.7 * arN2(x / 17, y / 13, 9223), 0, 1));
      const pick = k => { const z = v + k; if (dawn > 1.2 + 0.5 * bayer(x + 3, y + 1) && dawn > z * 0.62) return arPick(DAWN, dawn + 0.35 * k + 0.4 * d, x, y); if (nb > 0.2 + 0.5 * bayer(x + 1, y + 2)) return arPick(ROSE, clamp(z * 0.5 + 1.5 * nb, 0, 7), x, y); return arPick(NIGHT, z, x, y); };
      a[n] = pick(0); b[n] = pick(-1.9); c[n] = pick(1.35);
    }
    // the stars: thousands of them in the road, and fewer the further from it. A star's never darker than what's behind it
    const S = [PK('#5877c0'), PK('#a8c0ee'), PK('#e6eeff'), PK('#ffffff'), PK('#ffe0c4'), PK('#ffc0cc')], put = (x, y, q, all) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h) return; a[y * w + x] = q; c[y * w + x] = q; if (all) b[y * w + x] = q; };
    for (let i = 0; i < 5200; i++) { const H = k => hash2(i, k, 9231), x = H(1) * w, y = H(2) * h, d = Q[(y | 0) * w + (x | 0)] || 0; if (H(3) > 0.13 + 0.9 * d * d) continue; const z = H(4); put(x, y, z > 0.965 ? S[H(5) > 0.5 ? 4 : 5] : z > 0.9 ? S[3] : z > 0.62 ? S[2] : z > 0.3 || d > 0.55 ? S[1] : S[0], z > 0.5); }
    for (let i = 0; i < 150; i++) { const H = k => hash2(i, k, 9232), x = H(1) * w, y = H(2) * h, q = H(3) > 0.7 ? S[4] : S[3]; put(x, y, q, 1); if (H(4) > 0.45) { const e = H(3) > 0.7 ? PK('#b87a78') : PK('#4a66ae'); put(x + 1, y, e, 1); put(x - 1, y, e, 1); put(x, y + 1, e, 1); put(x, y - 1, e, 1); } }
    // the same hills, against that sky: dark, one behind the other, with the first light along their tops
    if (land) for (let k = 0; k < 3; k++) for (let x = -8; x < AW + 8; x++) { const Y = line(k, x); for (let y = Math.round(Y); y < AH + 8; y++) { const n = (y + 8) * w + x + 8, e = y - Y < 1 && hash2(x >> 1, k, 9262) > 0.1, p = e ? EDGE[k] : arPick(LAND[k], 0.9 * clamp((y - Y) / 22, 0, 1) + 0.5 * (arN(x / 8, y / 4, 9264) - 0.3), x, y); a[n] = b[n] = c[n] = p; } }
    return { w, h, a, b, c };
  }
  // ---------------------------------------------------------------- the cloud outside it. It runs away to the horizon, and nothing's getting through
  function sky(S, o = {}) {
    const x0 = -S.M, x1 = AW + S.M, hz = RGN.hz + 8; for (let y = -S.M; y < 216; y++) for (let x = x0; x < x1; x++) {
      const h = Math.max(0, hz - y), k = 1 / (h + 52), U = (x - 380) * k * 5, D = 900 * k, n = arN2(U * 0.42 + 3, D * 0.36, 9240), m = arN2(U * 1.3 + 1.4 * n, D * 0.8 + n * 1.5, 9241), up = arN2(U * 1.3 + 1.4 * n, D * 0.8 + n * 1.5 + 0.4, 9241), f = arN2(U * 3.6 + m * 2, D * 2.1, 9242), rel = clamp((m - up) * 3.4 + 0.44, 0, 1), side = Math.abs((x - 330) / 330);
      const v = 1.5 + 2.7 * n + 2.7 * rel * (0.45 + 0.75 * n) + 0.8 * (f - 0.5) + 1.7 * Math.exp(-h / 34) - 1.1 * clamp((70 - y) / 80, 0, 1) - 0.9 * Math.pow(side, 2.4) + (o.v || 0), gl = 0.95 * Math.exp(-Math.pow((x - 420) / 170, 2) - Math.pow((y - 142) / 62, 2)) * (0.45 + 0.9 * m); S.put(x, y, arPick(gl > 0.16 + 0.55 * bayer(x + 2, y + 1) ? CLOUDR : CLOUD, v + 1.6 * gl, x, y));          // (light comes out of the giant, onto the cloud round it)
    }
  }
  const line = (k, x) => [159 + 15 * (arN(x / 88 + 4, 1, 9251) - 0.5) + 8 * (arN(x / 27, 2, 9252) - 0.5) + 2.6 * (arN(x / 7, 3, 9253) - 0.5), 176 + 21 * (arN(x / 104 + 9, 4, 9254) - 0.5) + 8 * (arN(x / 33, 5, 9255) - 0.5) + 2.4 * (arN(x / 6, 6, 9256) - 0.5), 192 + 17 * (arN(x / 71 + 2, 7, 9257) - 0.5) + 6 * (arN(x / 21, 8, 9258) - 0.5) + 2.4 * (arN(x / 5, 9, 9259) - 0.5)][k];
  // three rows of hills, each with a thin light along its top (so they can be seen in front of the giant as well as in front of the cloud)
  function hills(P) { for (let k = 0; k < 3; k++) for (let x = -8; x < AW + 8; x++) { const Y = line(k, x), sl = line(k, x + 2) - line(k, x - 2); for (let y = Math.round(Y); y < 222; y++) { const d = y - Y, g = arN(x / 9 + d * 0.5 * (hash2(Math.floor(x / 21), k, 9260) - 0.5), y / 5, 9261 + k); P.put(x, y, d < 1 && hash2(x >> 1, k, 9262) > 0.16 ? HILL[k][2] : arPick(HILL[k], (d < 5 ? 0.75 - 0.12 * d : 0.1) + 0.5 * (g - 0.35) + (sl > 0.6 ? 0.3 : 0), x, y)); } } }
  // ---------------------------------------------------------------- the ground: bare rock in long flat steps, scoured by the wind, with what's left of the grass lying in the cracks
  function ground(x, y, T) {
    const d = Math.max(9, y - 178), gx = (x - 330) / d * 60, gz = 6000 / d, sc = 60 / d, q = gz + gx * 0.22 + 5 * (arN(gx / 17, gz / 20, 9270) - 0.5), st = 8.5, id = Math.floor(q / st), fr = q / st - id, h = hash2(id, 1, 9271);
    const px = Math.floor((gx + id * 13.7 + 3 * (arN(gx / 6, gz / 5, 9272) - 0.5)) / (15 + 9 * h)), fx = (gx + id * 13.7 + 3 * (arN(gx / 6, gz / 5, 9272) - 0.5)) / (15 + 9 * h) - px, tone = hash2(px, id, 9273) - 0.5, n1 = arN2(gx / 9, gz / 7, 9274), n2 = arN(x / 2.6, y / 1.5, 9275) - 0.5, wx = Math.min(fx, 1 - fx) * (15 + 9 * h), scr = arN(gx / 14 + gz * 0.02, gz / 1.1, 9276);
    let v = 3.1 + 1.5 * tone + 1.7 * (n1 - 0.5) + 0.9 * n2 + (scr > 0.72 ? 0.8 : scr < 0.24 ? -0.7 : 0);
    if (fr < 0.075) v = 0.8 + n2; else if (fr < 0.2) v += 2 * (1 - (fr - 0.075) / 0.125); if (wx < 0.35 * Math.max(1, sc)) v -= 1.7; else if (wx < 0.9) v += 0.5;
    v += 2.3 * Math.exp(-(y - T) / 9) + 0.8 * Math.exp(-Math.hypot((x - 400) / 170, (y - 232) / 46)) - 1.5 * Math.pow(Math.abs((x - 330) / 330), 2.6) - (y > 318 ? (y - 318) * 0.03 : 0); return arPick(ROCK, v, x, y);
  }
  // blades of dry grass in a crack, bent over by the wind
  const tuft = (put, x, y, k, sd) => { const n = 5 + Math.floor(6 * hash2(sd, 1, 9280)); for (let i = 0; i < n; i++) { const H = j => hash2(i + sd * 13, j, 9281), L = (4 + 7 * H(1)) * k, b = 0.5 + 0.8 * H(2), X = x + (H(3) - 0.5) * 9 * k; for (let s = 0; s < L; s++) { const u = s / L; put(Math.round(X - b * L * 0.75 * u * u), Math.round(y - s * (1 - 0.35 * u)), ROCK[clamp(Math.round(2.4 + 4.4 * u + 1.6 * (H(4) - 0.5)), 1, 8)]); } } };
  const stones = (S, L, near, low) => { for (const [mir, sd, w, h, dp, x, y, rx, ry, rz, foot] of L) {
    const c = arPaint(AW + 16, AH + 16, 8, 8), X0 = mir ? AW - 1 - x : x, to = X => (mir ? AW - 1 - X : X), cut = X => foot + 2 * Math.sin(X / 6.1 + sd) + 1.4 * Math.sin(X / 2.7) - 1; gmAPut(gmATo(c), gmABlock(sd, w, h, dp, { cut: 0.17, tilt: 0.16, saw: 0 }), X0, y, 0, gmASee(gmATurn(rx, mir ? -ry : ry, mir ? -rz : rz)), { R: near ? NEAR : FACE, C: near ? NEAR : COLD, line: true });
    const r = Math.ceil(Math.hypot(w, h, dp)) + 6; if (!near) for (let j = 0; j < 16; j++) for (let i = -r * 0.5; i <= r * 0.5; i++) { const X = Math.round(to(X0 + i * (1 - j / 40) - j * 0.8)), Y = Math.round(foot - 1 + j); if (Math.abs(i) < w * 0.62 && bayer(X, Y) < 0.75 - j / 20) S.put(X, Y, ROCK[1]); }
    for (let Y = -8; Y < AH + 8; Y++) for (let X = Math.max(-8, Math.round(X0) - r); X < Math.min(AW + 8, X0 + r); X++) { if (Y > cut(X)) break; const p = c.get(X, Y); if (p >>> 24 && low && to(X) >= -8 && to(X) < AW + 8) low[to(X) + 8] = Math.min(low[to(X) + 8], Y); if (p >>> 24) S.put(to(X), Y, !near && !(c.get(X, Y - 1) >>> 24) && hash2(X, Y, 9283) > 0.2 ? ROCK[8] : p); }
  } };
  const NEAR = arRamp(['#04050a', '#07080e', '#0a0c14', '#0f111b', '#161925', '#20242f', '#303545', '#474e64']);
  // rocks to go past on the way up: big ones, in one piece, seen from the side and a little from below
  const crag = (sd, w, h, dp, rx, ry, rz, lit) => { const r = Math.ceil(Math.hypot(w, h, dp)) + 4, c = arPaint(r * 2, r * 2, r, r); gmAPut(gmATo(c), gmABlock(sd, w, h, dp, { cut: 0.24, tilt: 0.2, saw: 0 }), 0, 0, 0, gmASee(gmATurn(rx, ry, rz)), { R: lit ? ROCK : FACE, C: COLD, line: true }); const C = c.done(); return { c: C, ox: r, oy: r }; };
  const PUFF = arRamp(['#1a1c2c', '#262a3e', '#343952', '#454b68', '#5a6182', '#747c9e', '#959cba', '#babfd4', '#dde0ea', '#f6f6fa']);
  // one heap of cloud: a lot of round ones, lit from over them. k: 0 dark (in it), 1 pale (on top of it)
  const puff = (sd, w, h, k) => { const W = w + 40, H = h + 40, c = arPaint(W, H, W >> 1, H >> 1), B = []; for (let i = 0; i < 34; i++) { const g = j => hash2(i, j, 9290 + sd), a = g(1) * TAU, r = Math.pow(g(2), 0.6), R = (0.16 + 0.2 * g(3)) * h * (1.2 - 0.5 * r); B.push([Math.cos(a) * r * w * 0.42, Math.sin(a) * r * h * 0.34, 20 * g(4), R * 1.25, R, R]); } const f = arForm(B); for (let y = -H >> 1; y < H >> 1; y++) for (let x = -W >> 1; x < W >> 1; x++) { const n = f(x + 5 * (arN(x / 9, y / 9, sd) - 0.5), y + 5 * (arN(x / 9 + 40, y / 9, sd) - 0.5)); if (!n) continue; if (n.nz < 0.34 && n.nz < 0.34 * bayer(x, y)) continue; c.put(x, y, arPick(PUFF, 1.2 + 3.4 * k + 3.9 * clamp(-n.ny * 0.8 - n.nx * 0.35 + 0.25, 0, 1) + 1.1 * (arN2(x / 13, y / 9, sd + 1) - 0.5), x, y)); } const C = c.done(); return { c: C, ox: W >> 1, oy: H >> 1, w, h }; };
  const inSlab = (x, y) => x > RGN.x0 && x < RGN.x1 && y >= RGN.edge(x) && y < RGN.foot(x);
  // the piece of ridge that comes out: its top is the ground you were standing on, and under its front edge there's what it was torn out of
  let SLAB = null; const slab = () => { if (SLAB) return SLAB; const P = SLAB = arPaint(AW + 16, AH + 60, 8, 8), low = x => { const k = clamp(Math.min(x - RGN.x0, RGN.x1 - x) / 200, 0, 1); return RGN.foot(x) + 6 + 58 * Math.pow(k, 0.7) + 16 * (arN(x / 26, 6, 9206) - 0.5) + 14 * Math.max(0, arN(x / 11, 7, 9207) - 0.45); };
    for (let x = RGN.x0; x < RGN.x1; x++) { const E = RGN.edge(x), F = RGN.foot(x), B = low(x), T = RGN.top(x); for (let y = Math.floor(E); y < Math.min(AH + 50, B); y++) { if (y < F) { P.put(x, y, y - E < 1.2 ? ROCK[9] : y - E < 2.6 ? ROCK[7] : ground(x, y, T)); continue; } const u = (y - F) / Math.max(1, B - F), W = 13, s = x + 0.3 * (y - F) * (hash2(Math.floor(x / W), 1, 9208) - 0.5) + 3 * (arN(x / 5, y / 7, 9209) - 0.5), c = Math.floor(s / W), f = s / W - c, v = 5.4 - 3.6 * u + 1.6 * (hash2(c, 1, 9210) - 0.5) + (f < 0.1 ? -1.8 : f < 0.24 ? 1.1 : 0) + 1.1 * (arN(x / 2.6, y / 3.6, 9217) - 0.5); P.put(x, y, y - F < 1.3 ? ROCK[8] : arPick(ROCK, v, x, y)); } }
    return P;
  };
  const TUFTS = [[92, 246, 1], [124, 226, 0.7], [178, 219, 0.6], [356, 214, 0.6], [534, 222, 0.7], [566, 252, 1], [150, 338, 1.4], [392, 340, 1.4], [506, 332, 1.3], [300, 222, 0.6], [598, 300, 1.2], [38, 306, 1.3]];
  const LOOSE = [[112, 262, 5, 3], [90, 275, 3, 4], [546, 270, 5, 5], [572, 282, 3, 6], [470, 220, 2.4, 7], [262, 217, 2, 8], [166, 312, 3.4, 9], [352, 330, 4, 10], [520, 342, 5, 11], [136, 232, 2.4, 12]];
  FIELDS.arnight = { name: 'The Bare Ridge', sun: { x: 400, y: 150 }, sunCol: [226, 206, 240], amb: [1, 1, 1], lights: [], paint(ST) {
    const S = fieldCanvas(), Z = fieldCanvas(), M = S.M, H = arPaint(AW + 16, 240, 8, 8), O = arPaint(AW + 16, AH + 16, 8, 8); sky(S); hills(H); hills(S);
    for (let x = -M; x < AW + M; x++) { const T = RGN.top(x); for (let y = Math.floor(T); y < AH + M; y++) { const p = y - T < 1.1 ? ROCK[hash2(x >> 1, 1, 9284) > 0.25 ? 9 : 7] : ground(x, y, T); S.put(x, y, p); if (x >= -8 && x < AW + 8 && y < AH + 8) O.put(x, y, inSlab(x, y) ? (y < RGN.edge(x) + 5 ? ROCK[3] : arPick(ROCK, 2.2 - (y - RGN.edge(x)) / 14 + arN(x / 7, y / 5, 9285), x, y)) : p); } }
    const low = new Float32Array(AW + 16); for (let x = -8; x < AW + 8; x++) low[x + 8] = Math.floor(RGN.top(x));
    const L = [[1, 32, 13, 30, 11, 66, 196, -4, 6, -17, 214], [1, 31, 19, 47, 14, 22, 204, 6, 30, 11, 240], [0, 34, 12, 27, 10, 574, 196, -4, 22, -16, 212], [0, 33, 18, 44, 13, 616, 200, 6, -28, 13, 236]]; stones(S, L, false, low); stones(O, L);
    for (const [x, y, k] of TUFTS) tuft(S.put, x, y, k, x); for (const [x, y, r, sd] of LOOSE) arStone({ put: S.put }, x, y, r, ROCK, { seed: sd, v: 3.6 }); stones(Z, [[1, 41, 42, 24, 20, 6, 366, 12, 24, 14, 420], [0, 42, 46, 24, 22, 636, 367, 8, -26, -12, 420]], true);
    ST.bg = S.done(); ST.front = Z.done();
    const A = fieldCanvas(); sky(A); for (let y = 184; y < AH + M; y++) for (let x = -M; x < AW + M; x++) if (bayer(x, y) < (y - 184) / 26) A.put(x, y, arPick(CLOUD, lerp(4.4, 0.7, clamp((y - 184) / 90, 0, 1)) + 1.6 * (arN2(x / 90, y / 11, 9330) - 0.5), x, y));
    this.parts = { night: night(158, true), low: low, air: A.done(), hills: H.done(), slab: slab().done(), hole: O.done(), crag: [crag(51, 44, 60, 30, 10, 24, 14, 1), crag(52, 58, 40, 34, -8, -30, 24, 0), crag(53, 34, 74, 26, 6, 16, -20, 1), crag(54, 24, 32, 20, 14, 40, 30, 0), crag(55, 30, 22, 18, -10, 20, 50, 0)], puff: [puff(1, 250, 120, 0.25), puff(2, 200, 110, 0.5), puff(3, 280, 130, 0), puff(4, 160, 84, 0.8), puff(5, 430, 200, -0.1), puff(6, 400, 190, 0.3)] };
  } };
  // ---------------------------------------------------------------- over the clouds. There isn't one star up here: they're all in him
  const HIGH = arRamp(['#070915', '#0b0e1e', '#10142a', '#171c38', '#202748', '#2c345a', '#3b446e', '#4e5782', '#666e96', '#8288aa', '#a2a6c0']), SEA = arRamp(['#1c2036', '#282d48', '#363c5a', '#464d6e', '#5a6184', '#72799a', '#8e94b0', '#acb0c6', '#cccfdc', '#ececf0']), HIGHR = arRamp(['#0c0a1a', '#130f26', '#1e1634', '#2c1e46', '#3e2858', '#54356a', '#6e457c', '#8c5a8e', '#aa749e', '#c892ae', '#e2b4c2']);
  FIELDS.arnightup = { name: 'The Ridge, Over the Clouds', sun: { x: 400, y: 150 }, sunCol: [226, 206, 240], amb: [1, 1, 1], lights: [], paint(ST) {
    const S = fieldCanvas(), M = S.M, C = arPaint(AW + 16, AH + 16, 8, 8), P = slab(), low = new Float32Array(AW + 16).fill(400); for (let y = -M; y < AH + M; y++) for (let x = -M; x < AW + M; x++) { const h = Math.max(0, 190 - y), n = arN2(x / 130, y / 9, 9310), gl = 0.9 * Math.exp(-Math.pow((x - 420) / 190, 2) - Math.pow((y - 150) / 66, 2)); S.put(x, y, arPick(gl > 0.16 + 0.55 * bayer(x + 2, y + 1) ? HIGHR : HIGH, 0.7 + 7 * Math.exp(-h / 62) + 1.1 * (n - 0.5) + 1.4 * gl - 0.8 * Math.pow(Math.abs((x - 330) / 330), 2.4), x, y)); }
    arCumulus(C, 196, AH + 6, SEA, { big: 40, rows: 7, sun: 420, seed: 61, v: -1.3 });
    for (let x = -8; x < AW + 8; x++) for (let y = 160; y < AH + 8; y++) { const p = C.get(x, y); if (!(p >>> 24)) continue; if (low[x + 8] > y) low[x + 8] = y; S.put(x, y, p); }
    const air = S.done(), clear = low.slice();
    // the piece of ridge you're on, and the shade it throws on the cloud under it
    for (let x = RGN.x0 - 40; x < RGN.x1 + 40; x++) for (let y = 230; y < AH + 8; y++) { const k = Math.min(x - RGN.x0 + 40, RGN.x1 + 40 - x) / 90, u = (y - 300) / 40; if (bayer(x, y) < 0.7 * clamp(k, 0, 1) * clamp(u, 0, 1)) S.put(x, y, SEA[2]); }
    for (let x = -8; x < AW + 8; x++) for (let y = 180; y < AH + 8; y++) { const p = P.get(x, y); if (p >>> 24) S.put(x, y, p); }
    ST.bg = S.done(); this.parts = { night: night(188, false), low, air, clear };
  } };
  // ---------------------------------------------------------------- and falling: nothing but the air going past
  const AIR = arRamp(['#05060e', '#090b17', '#0e1222', '#151a30', '#1e2540', '#293252', '#374166', '#48547c']);
  FIELDS.arnightfall = { name: 'Falling', sun: { x: 400, y: 330 }, sunCol: [206, 206, 240], amb: [1, 1, 1], lights: [], paint(ST) {
    const S = fieldCanvas(), M = S.M; for (let x = -M; x < AW + M; x++) { const a = arN(x / 3.2, 1, 9320), b = arN(x / 27, 2, 9321); for (let y = -M; y < AH + M; y++) S.put(x, y, arPick(AIR, 0.4 + 3.6 * (y / AH) + 1.5 * (arN(x / 2.6, y / 120 + b * 3, 9322) - 0.5) + 1.6 * (b - 0.5) + 0.8 * (a - 0.5) - 1.2 * Math.pow(Math.abs((x - 330) / 330), 2), x, y)); }
    ST.bg = S.done(); this.parts = {};
  } };
  if (typeof AR_BARE !== 'undefined') for (const n of ['arnight', 'arnightup', 'arnightfall']) AR_BARE.add(n);
}
