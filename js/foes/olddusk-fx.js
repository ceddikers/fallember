'use strict';
// THE OLD DUSKWING (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What you see and hear of it. Names of its own start with odw.
//
// When it's hanging in front of you it's the body in olddusk.js. When it's flying it's the same body, laid straight onto the picture at whatever size it is by then (odwShow). And when you can't see it, it's
// only the shape of it, flat on the grass (odwShade): that's the body too, wings, holes and all, with the sun shining past it.
const odwS = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1)), odwCalm = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
const ODW_RAY = ['#3c1030', '#b84c34', '#f8ac5c', '#ffe8a0', '#ffffff'], ODW_BRK = ['#1c0c2c', '#2c1238', '#4c1c40', '#8c3038', '#d86c38'], ODW_FTH = ['#241c34', '#625a78', '#a49cb4', '#e6dedc', '#fff6d8'], ODW_GRS = ['#123438', '#2c7048', '#74ac4c', '#dce47c', '#ffffd8'], ODW_SOD = ['#241c18', '#54442c', '#8c7a3c', '#ccbc68', '#fff0b0'];

// ================================================================ ONTO THE PICTURE
const ODW_PD = {}, odwPad = n => { let R = ODW_PD[n]; if (!R) { const w = AW + 16, h = AH + 16, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), img = g.createImageData(w, h); R = ODW_PD[n] = { w, h, sw: w, c, g, img, col: new Uint32Array(img.data.buffer), id: new Uint8Array(w * h) }; } return R; };
// o: x y where the middle of it is, S how big, mx which way it's turned, rot, a how much of it there is, li how much light
function odwDraw(q, G, o) {
  const S = o.S; if (!(S > 0.014) || (o.a != null && o.a <= 0)) return; const R = odwPad('a'), r = 215 * S, X = o.x + 8, Y = o.y + 8; if (X + r < 0 || Y + r < 0 || X - r > R.w || Y - r > R.h) return; R.col.fill(0); R.id.fill(0);
  odwInto(R, G, { x: X, y: Y, S, mx: o.mx, rot: o.rot, big: S > 0.9 && !!ODW_TX.hi && !ODW_TX.q.length, sun: { x: ODW_SUN.x + 8, y: ODW_SUN.y + 8 }, li: o.li, gl: o.gl, rim: S < 0.13 ? 0.2 : o.rim, b: [X - r | 0, Y - r | 0, X + r | 0, Y + r | 0] });
  R.g.putImageData(R.img, 0, 0); const a0 = q.globalAlpha; if (o.a != null) q.globalAlpha = a0 * o.a; q.imageSmoothingEnabled = false; q.drawImage(R.c, -8, -8); q.globalAlpha = a0;
}
// its shadow. x y: where the middle of it falls. k: how long it is, sk: how far it leans, ph: which way it's turned. key: it's the same one as last time, only moved
function odwShade(q, G, o) {
  const R = odwPad(o.pad || 'b'), k = o.k == null ? 0.42 : o.k, sk = o.sk == null ? 0.3 : o.sk, a = o.a == null ? 1 : o.a; if (a <= 0.02 || !(o.S > 0.03)) return;
  if (!o.key || R.key !== o.key) {
    R.key = o.key; R.kx = o.x; R.ky = o.y; R.col.fill(0); R.id.fill(0); const mx = (o.mx || 1) * G.sx, c = Math.cos((o.ph || 0) * D2R), s = Math.sin((o.ph || 0) * D2R), S = o.S, X = o.x + 8, Y = o.y + 8;
    odwInto(R, G, { flat: true, S, at: (x, y) => { x *= mx; const px = x + sk * y, py = -y; return { x: X + S * (px * c - py * s), y: Y + S * k * (px * s + py * c) }; } });
    // nothing gets through the body of it. A bit does through the skin, and it's red. And through the holes it all does
    const B = PK('#131a4e') & 0xffffff, W = PK('#7c3a54') & 0xffffff, r = 230 * S, x0 = Math.max(0, X - r | 0), x1 = Math.min(R.w - 1, X + r | 0), y0 = Math.max(0, Y - r * 0.8 | 0), y1 = Math.min(R.h - 1, Y + r * 0.8 | 0); R.lit = []; for (let x = x0; x <= x1; x++) { const top = o.air ? -9 : duneHill(x - 8) + 8; for (let y = y0; y <= y1; y++) { const i = y * R.w + x, d = R.id[i]; if (!d) continue; if (y < top) { R.col[i] = 0; continue; } if (d === 9) { R.lit.push(x - 8, y - 8); continue; } const n = hash2((x + y * 0.55) / 2 | 0, y / 5 | 0, 9); R.col[i] = (d === 3 ? B : W) | clamp((255 - (d === 3 ? 40 : 120) * n) * a | 0, 0, 255) << 24; } }
    R.g.putImageData(R.img, 0, 0);
  }
  const dx = Math.round(o.x - R.kx), dy = Math.round(o.y - R.ky), ga = o.ga == null ? 1 : o.ga; q.save(); q.imageSmoothingEnabled = false; q.globalCompositeOperation = 'multiply'; q.globalAlpha = ga; q.drawImage(R.c, dx - 8, dy - 8); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 0.17 * ga; q.drawImage(R.c, dx - 8, dy - 8); q.restore();
  const L = R.lit; if (L.length) a6Dots(q, dot => { const A = 0.72 * a * ga * 255; for (let i = 0; i < L.length; i += 2) { const x = L[i], y = L[i + 1], h = hash2(x >> 1, y, 13); dot(x + dx, y + dy, ((h > 0.5 ? 0x9cf4ee : 0x54c8b0) | (A * (0.6 + 0.4 * h) | 0) << 24) >>> 0); } });
}
// where it stands: its own shadow under it on the grass, with the holes in it, and not a round one
function odwStand(v, p, t) {
  v.shK = 0; sfkProp(v, 'odwShade', () => -5.95e4, q => { const G = v.odwG; if (!G || v.alpha <= 0) return; const up = v.odwH - (v.lift || 0); odwShade(q, G, { pad: 'h', key: G, x: v.odwX - 0.3 * up, y: v.y + 0.42 * up, S: ODW_S, mx: v.odwF ? 1 : -1 }); });
  // the fine sheets, one at a time, while there's nothing much going on
  if (ODW_TX.hi && ODW_TX.q.length && t - (v.odwQ || -9) > 0.07) { v.odwQ = t; ODW_TX.q.shift()(); }
}
// ================================================================ THE GRASS UNDER IT
const ODWG = { F: null, L: [] }, odwG = e => { const F = View.F; if (ODWG.F !== F) { ODWG.F = F; ODWG.L = []; } ODWG.L = ODWG.L.filter(z => z.T1 + 5 > F.t); ODWG.L.push(e); };
// the blades themselves: where the wind of it's just been they're lying flat, all one way, and they shine. P(i, h) → [x, y, which way, when]
const ODW_LIE = ['#1c5050', '#4c8c54', '#b4cc68', '#fffce0'].map(PK);
function odwFlat(T, T1, n, st, P) {
  const L = []; for (let i = 0; i < n; i++) { const h = m => hash2(i, m, (T * 7 | 0) + 41), [x, y, a, t0] = P(i, h); if (y < duneHill(x) + 4 || y > AH + 6 || x < -12 || x > AW + 12) continue; L.push([x, y, Math.cos(a), Math.sin(a) * 0.46, t0, (6 + 9 * h(7)) * clamp(0.5 + (y - 210) / 130, 0.5, 1.3), h(8), st * (0.7 + 0.6 * h(9))]); }
  if (L.length) sfkStand(T, T1 - T + st * 1.3 + 0.7, -5.92e4, (q, s, t) => a6Dots(q, dot => { for (const [x, y, c, d, t0, l, k, w] of L) { const u = t - t0; if (u < 0 || u > w + 0.6) continue; const f = u < 0.06 ? u / 0.06 : 1 - smooth(clamp((u - w) / 0.6, 0, 1)), m = Math.round(l * (0.35 + 0.65 * f)), up = (1 - f) * 1.1; if (f < 0.12) continue; for (let j = 0; j < m; j++) { const e = j / m, z = clamp((e < 0.3 ? 0 : e < 0.62 ? 1 : 2) + (k > 0.72 && e > 0.3 ? 1 : 0) - (f < 0.5 ? 1 : 0), 0, 3); dot(Math.round(x + c * j * f), Math.round(y + d * j * f - up * j), ODW_LIE[z]); } } }));
}
// it goes down along a line, w wide, from T to T1, and stays down for a bit
function odwLane(T, T1, x0, y0, x1, y1, w, A, st = 0.3) {
  odwG({ T, T1, x0, y0, dx: x1 - x0, dy: (y1 - y0) * 2.2, w, A, st }); const D = Math.hypot(x1 - x0, y1 - y0) || 1, an = Math.atan2(y1 - y0, x1 - x0), nx = -(y1 - y0) / D, ny = (x1 - x0) / D;
  odwFlat(T, T1, Math.min(620, D * w * 0.05 * Math.min(1.2, A / 2) + 12 | 0), st, (i, h) => { const k = h(1), o = (h(2) + h(3) - 1) * w; return [lerp(x0, x1, k) + nx * o, lerp(y0, y1, k) + ny * o * 0.5, an + (h(4) - 0.5) * 0.7, T + (T1 - T) * k + 0.03 * Math.abs(o) / w]; });
}
// or round a place, outward
function odwRing(T, x, y, sp, A, st = 0.2) { odwG({ T, T1: T, x0: x, y0: y, sp, A, st }); if (A < 1) return; const R = 70 + 46 * A; odwFlat(T, T + R / sp, Math.min(620, 90 * A | 0), st + 0.1 * A, (i, h) => { const a = h(1) * TAU, r = R * Math.sqrt(h(2)); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.42, a + (h(4) - 0.5) * 0.5, T + r / sp]; }); }
if (typeof DUNE !== 'undefined' && !DUNE.odw) { DUNE.odw = true; const w0 = DUNE.wave; DUNE.wave = function (x, y, t) {
  let w = w0.apply(this, arguments); if (ODWG.L.length && typeof View !== 'undefined' && ODWG.F === View.F) for (const e of ODWG.L) {
    if (t < e.T) continue; const px = x - e.x0, py = (y - e.y0) * 2.2; let u, z = 1; if (e.sp) u = t - e.T - Math.sqrt(px * px + py * py) / e.sp; else { const L = e.dx * e.dx + e.dy * e.dy || 1, k = clamp((px * e.dx + py * e.dy) / L, 0, 1), ox = px - e.dx * k, oy = py - e.dy * k, d = (ox * ox + oy * oy) / (e.w * e.w); if (d >= 1) continue; z = 1 - d * d; u = t - e.T - (e.T1 - e.T) * k; }
    if (u <= 0) continue; w += e.A * z * (u < 0.07 ? u / 0.07 : Math.exp(-Math.max(0, u - 0.07 - e.st) * 3)); } return w; }; }

// ================================================================ ON THE WING. L: [seconds, x, y, how big, pose, what's different about it]. It goes smoothly through all of them
const odwKeys = L => L.map(([t, x, y, S, n, o]) => [t, Object.assign({ r: 0 }, ODW_POSES[n], { flx: 0, lag: 0 }, o, { x, y, lS: Math.log(S) })]);
function odwAtK(K, s) {
  const n = K.length; if (s <= K[0][0]) return Object.assign({}, K[0][1]); if (s >= K[n - 1][0]) return Object.assign({}, K[n - 1][1]); let i = 1; while (s > K[i][0]) i++; const A = K[i - 1], B = K[i], P = K[i - 2], N = K[i + 1], h = B[0] - A[0], k = (s - A[0]) / h, k2 = k * k, k3 = k2 * k, e = smooth(k), o = {};
  for (const c in A[1]) { const a = A[1][c], b = B[1][c]; if (c === 'x' || c === 'y' || c === 'lS' || c === 'r') { const m0 = P ? (b - P[1][c]) / (B[0] - P[0]) : (b - a) / h, m1 = N ? (N[1][c] - a) / (N[0] - A[0]) : (b - a) / h; o[c] = a * (2 * k3 - 3 * k2 + 1) + h * m0 * (k3 - 2 * k2 + k) + b * (3 * k2 - 2 * k3) + h * m1 * (k3 - k2); } else o[c] = a === b ? a : a + (b - a) * e; } return o;
}
const odwWingP = (K, s, o = {}) => { const p = odwAtK(K, s), w = (p.wa - odwAtK(K, s - 0.03).wa) / 0.03 * (1 - Math.min(1, p.fa)); p.ph = (o.ph || 0) + s * (o.beat || 1.6); p.flx = clamp(w / 420, 0, 0.8); p.lag = clamp(-w / 420, 0, 1.2); p.tm = s * 12; p.S = Math.exp(p.lS); return p; };
function odwShow(q, K, s, o = {}) { const p = odwWingP(K, s, o), G = odwRig(p); p.y -= 9 * G.bob * p.S / 0.6; odwDraw(q, G, { x: p.x, y: p.y, S: p.S, rot: p.r, mx: o.mx || 1, li: o.li, gl: p.gl, a: o.a }); return p; }
// where the middle of it has to be for its claws to be in g, when it's this big. m: 1 it's come from the right, -1 from the left
const odwGrip = (g, S, m = 1) => [g.x + m * 60 * S, g.y - 24 - 24 * S];
// into the sun
function odwAway(T, x0, y0) {
  const K = odwKeys([[0, x0, y0, 0.6, 'heave'], [0.1, x0 + 10, y0 - 30, 0.5, 'edge', { sx: 0.12, fa: 0.4 }], [0.2, x0 + 22, y0 - 44, 0.36, 'away', { sx: -1 }], [0.4, lerp(x0, ODW_SUN.x, 0.8), lerp(y0, ODW_SUN.y, 0.5) - 26, 0.12, 'away', { sx: -1 }], [0.62, ODW_SUN.x, ODW_SUN.y - 2, 0.03, 'away', { sx: -1 }]]);
  sfkStand(T, 0.62, -5.2e4, (q, s) => odwShow(q, K, s, { beat: 2.6, ph: 0.62 })); odwGlint(T + 0.6, 1);
}
// the sun shuts behind it
function odwGlint(T, k = 1) { sfkStand(T, 0.34, -5.1e4, (q, s) => { const u = s / 0.34, p = bxPop(s, 0.04), l = 62 * k * p * (1 - u * 0.4); for (const [dx, dy, m] of [[1, 0, 1], [-1, 0, 1], [0, -1, 0.7], [0, 1, 0.3]]) for (let j = 0; j < l * m; j++) { const w = Math.round((3.4 * k) * (1 - j / (l * m)) * (1 - u)); if (w < 0) continue; q.fillStyle = j < l * 0.4 ? '#ffffff' : '#fff0b0'; q.fillRect(Math.round(ODW_SUN.x + dx * j - (dx ? 0 : w / 2)), Math.round(ODW_SUN.y + dy * j - (dy ? 0 : w / 2)), dx ? 1 : Math.max(1, w), dy ? 1 : Math.max(1, w)); } }); }
// out of it again, claws first, into g, and over the top of everybody. end(): it's been stopped
function odwCome(T, g, end, o = {}) {
  const S = 0.62, [mx, my] = odwGrip(g, S), D = 0.34, K = odwKeys([[0, ODW_SUN.x, ODW_SUN.y, 0.05, 'glide', { wa: 26 }], [0.16, lerp(ODW_SUN.x, mx, 0.42), lerp(ODW_SUN.y, my, 0.1) - 18, 0.18, 'glide', { ln: 4, l1: 0.6, l2: 0.4 }], [D, mx, my, S, 'claw', { tl: 14 }], [D + 0.07, mx - 46, my - 30, 0.84, 'claw', { wa: 6, l1: 1.7, l2: 1.4, tl: 0 }], [D + 0.34, -240, -190, 2.7, 'over']]);
  sfkStand(T - D, D + 0.34, 5e5, (q, s, t) => { if (t >= T && end && end()) return; odwShow(q, K, s, { li: 1.15 }); });
}
// its shadow, on its own, from the top of the hill down to g. how: 0 straight, 1 the long way round, 2 once round first. T0: it's at the top. w: how long till it's there
function odwRunK(how, g, w) {
  const E = [[w, g.x + 6, g.y + 2, 0.8], [w + 0.1, g.x - 120, g.y + 62, 1.25], [w + 0.22, g.x - 360, g.y + 210, 2]], A = [0, 552, 213, 0.17];
  const L = how === 1 ? [A, [w * 0.34, 596, 256, 0.36], [w * 0.64, 520, 326, 0.56], [w * 0.86, lerp(g.x, 470, 0.5), lerp(g.y, 322, 0.5), 0.68]] : how === 2 ? [A, [w * 0.2, 596, 250, 0.32], [w * 0.4, 552, 324, 0.52], [w * 0.57, 440, 322, 0.58], [w * 0.72, 412, 256, 0.46], [w * 0.86, 470, 238, 0.42], [w * 0.94, lerp(g.x, 470, 0.6), lerp(g.y, 240, 0.55), 0.56]] : [A, [w * 0.5, lerp(556, g.x, 0.24), lerp(213, g.y, 0.36), 0.36], [w * 0.82, lerp(556, g.x, 0.58), lerp(213, g.y, 0.66), 0.56]]; return odwKeys(L.concat(E).map(q => [...q, 'glide']));
}
function odwRun(T0, how, g, w, end) {
  const K = odwRunK(how, g, w); let ph = null; sfkStand(T0, w + 0.22, -5.85e4, (q, s, t) => {
    if (t >= T0 + w && end && end()) return; const p = odwAtK(K, s), n = odwAtK(K, s + 0.05), dx = n.x - p.x, dy = (n.y - p.y) * 2.4, h = Math.atan2(dy, dx) / D2R; let d = ((h - 112) % 360 + 540) % 360 - 180; d = clamp(d, -100, 100) * 0.8; ph = ph == null ? d : ph + clamp(d - ph, -9, 9); p.fa = 0.7; p.ph = s * 1.9; p.tm = s * 12; p.hd = 20;
    odwShade(q, odwRig(p), { x: p.x, y: p.y, S: Math.exp(p.lS), ph, sk: 0, k: 0.4, a: 0.55 + 0.45 * odwS(0, 0.3, s) });
  });
  // and the grass goes down under it
  for (let i = 0, n = 9; i < n; i++) { const a = odwAtK(K, w * i / n), b = odwAtK(K, w * (i + 1) / n); odwLane(T0 + w * i / n, T0 + w * (i + 1) / n, a.x, a.y, b.x, b.y, 24 + 74 * Math.exp(a.lS), 1.3 + 1.1 * i / n, 0.16); } odwLane(T0 + w, T0 + w + 0.2, g.x, g.y, g.x - 300, g.y + 120, 90, 2.4, 0.3);
}

// ================================================================ WHAT IT USED TO DO
// one of its feathers: long and dark, and the shaft of it burns, as they always did. They've gone gray, and there are pieces out of them. a: where the point goes, hot: it's about to go
const ODW_PLM = ['#180e28', '#3a2a58', '#8c4a5c', '#ffa860', '#fff0c8'], ODW_VAN = ['#0c0816', '#241a38', '#453760', '#7c6c9c', '#d8cce8'], ODW_EMB = ['#8c2c1c', '#e8582c', '#ff9c48', '#ffe0a0', '#ffffff'];
function odwQuill(q, x, y, a, L, sd = 3, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, W = o.w || 9.6, hot = o.hot || 0, at = (d, n, col) => { q.fillStyle = col; q.fillRect(Math.round(x + c * d + nx * n), Math.round(y + s * d + ny * n), 1, 1); }, sun = (ODW_SUN.x - x) * nx + (ODW_SUN.y - y) * ny > 0 ? 1 : -1, B = z => 5 * z * z * (o.bend == null ? 1 : o.bend);
  for (let j = 0; j <= L; j += 0.7) { const z = j / L, d = L * 0.42 - j, w = z < 0.13 ? 0 : W * Math.pow(Math.sin(Math.PI * clamp(0.06 + 0.88 * (z - 0.13) / 0.87, 0, 1)), 0.55); if (w < 0.6) continue; for (const m of [-1, 1]) { const g = j / 5 + (m > 0 ? 7 : 0) | 0, out = hash2(g, m + 2, sd) < (m > 0 ? 0.2 : 0.1) ? 0.22 : 1, tear = out * (0.82 + 0.34 * hash2(j / 2 | 0, m, sd)) * (m > 0 ? 1 : 0.7); for (let n = 1; n <= w * tear; n++) { const e = n / (w * tear + 0.01), gr = hash2((j + n * 1.7) / 2 | 0, m, sd + 1), old = z > 0.55 && gr < (z - 0.45) * 0.9; at(d - n * 1.15, m * n + B(z), m === sun && e > 0.74 ? (gr > 0.4 ? '#ffcf7c' : '#ff9c50') : ODW_VAN[old ? 4 : clamp(Math.floor(1 + 2.1 * gr + (e > 0.8 ? 0.6 : 0) - (e < 0.2 ? 1 : 0)), 0, 3)]); } } }
  for (let j = 0; j <= L; j += 0.7) { const z = j / L, d = L * 0.42 - j, l = clamp(Math.floor(3.4 - 3.2 * z + 2.4 * hot), 0, 4); at(d, B(z), ODW_EMB[l]); if (z < 0.5 + 0.3 * hot) at(d, B(z) + 1, ODW_EMB[Math.max(0, l - 1)]); }
}
const ODW_HANG = [[424, 72], [392, 104], [378, 142], [384, 182], [410, 216]];
function odwUsedDraw(X, S) {
  const { T0, av, u } = X, Bl = u && S, dx = u.x - 494; void Bl; sfkStand(T0 + S.set[0] - 0.02, S.T[4] - S.set[0] + 0.1, 4.6e5, (q, s0, t) => {
    const s = t - T0; for (let i = 0; i < 5; i++) {
      const a = s - S.set[i], z = s - S.go[i]; if (a < 0 || s >= S.T[i]) continue; const w = X.a.blows[i], g = (w && w.tgt) || S.W[i], hx = ODW_HANG[i][0] + dx, hy = ODW_HANG[i][1], tx = g.x + 4, ty = g.y - 24, an = Math.atan2(ty - hy, tx - hx), fx = (S.from && S.from[i] || [av.odwX - 46, u.y - 150])[0], fy = (S.from && S.from[i] || [0, u.y - 150])[1]; let x, y, r;
      if (z < 0) { const k = clamp(a / 0.3, 0, 1), e = 1 - Math.pow(1 - k, 3), wb = Math.exp(-a * 5) * Math.sin(a * 24) * 0.3, d = odwS(-0.24, -0.04, z) * 17; x = lerp(fx, hx, e) + 1.5 * Math.sin(t * 2.1 + i) - Math.cos(an) * d + (d > 9 && !odwCalm() ? Math.sin(t * 90) * 0.8 : 0); y = lerp(fy, hy, e) - 22 * Math.sin(Math.PI * k) + 2 * Math.sin(t * 1.7 + i * 1.3) - Math.sin(an) * d; r = an + (1 - e) * 5.2 + wb; }
      else { const k = clamp(z / ODW_FLY, 0, 1), e = Math.pow(k, 1.25); x = lerp(hx - Math.cos(an) * 17, tx, e); y = lerp(hy - Math.sin(an) * 17, ty, e); r = an; }
      odwQuill(q, x, y, r, 62, 3 + i * 5, { bend: z < 0 ? 1 : 0.2, hot: z < 0 ? odwS(-0.3, -0.05, z) : 1 }); } });
  // where they are on the grass
  sfkStand(T0 + S.set[0], S.T[4] - S.set[0], -5.8e4, (q, s0, t) => { const s = t - T0; q.fillStyle = 'rgba(10,14,44,.5)'; for (let i = 0; i < 5; i++) { const a = s - S.set[i], z = s - S.go[i]; if (a < 0.1 || z > ODW_FLY) continue; const w = X.a.blows[i], g = (w && w.tgt) || S.W[i], k = clamp(z / ODW_FLY, 0, 1), x = lerp(ODW_HANG[i][0] + dx - 40, g.x, k), y = lerp(g.y + 26, g.y + 2, k); for (let j = -26; j <= 26; j++) { const h = 2.6 * Math.sqrt(1 - j * j / 700) * (hash2(j >> 1, i, 5) < 0.2 ? 0.4 : 1); q.fillRect(Math.round(x + j), Math.round(y + j * 0.12 - h), 1, Math.max(1, Math.round(h * 2))); } } });
}

// ================================================================ WINGS. No light at all, but what gets through the holes
const odwOpenAt = (S, s) => { let k = odwS(0.5, S.op, s); S.hit.forEach((h, i) => { const n = S.hit[i + 1]; if (s > h - 0.1) k = 1 - odwS(h - 0.1, h + 0.05, s); if (n && s > h + 0.16) k = odwS(h + 0.16, Math.min(h + 0.44, n - 0.18), s); }); return k; };
// where the holes in it let the sun down onto the hill
function odwSpots(v, up, S = ODW_S) { const G = v.odwG; if (!G) return []; const L = []; for (const w of [G.WL, G.WR]) for (const h of w.W.holes) { const p = h[0], q = odwPane(w.F[p], p < 3 ? w.F[p + 1] : w.side, p === 3 ? w.arm : null, h[1], h[2]), m = (v.odwF ? 1 : -1) * G.sx, H = up - S * q.y; L.push({ x: v.odwX + S * q.x * m, y: v.y - H, gx: v.odwX + S * q.x * m - 0.62 * H, gy: v.y - 14 + 0.4 * H + 22 * hash2(h[0], h[3] * 7 | 0, 3), r: h[3] * S }); } return L; }
function odwDusk(C, k, L, o = {}) { if (k <= 0.02) return; a6Night(C, k * (o.k || 0.6), L.map(e => ({ x: e.gx, y: e.gy, r: 9 + e.r * 5.4, ry: 0.42, k: 1.2 })), { col: o.col || '#101238' }); const g = C.g; g.save(); g.globalCompositeOperation = 'screen'; for (const e of L) { const n = e.gy - e.y; for (let j = 0; j < n; j += 2) { const z = j / n, w = Math.max(1, Math.round(e.r * (0.8 + 1.5 * z))); g.globalAlpha = k * (0.1 + 0.16 * z) * (0.8 + 0.4 * hash2(j >> 3, e.gx | 0, 5)); g.fillStyle = '#ffe49c'; g.fillRect(Math.round(lerp(e.x, e.gx, z) - w), Math.round(e.y + j), 2 * w, 2); } } g.restore(); }
// what one stroke of them sends down the hill: all the grass it's torn up on the way, as high as you are, and it's lying flat behind it
const ODW_STW = ['#1c3c44', '#40684c', '#8a9c68', '#d8d2a0', '#fffcec'].map(PK), ODW_ERT = ['#180f1c', '#48301f', '#8a6432', '#e0b05c', '#fff2c0'].map(PK);
// loose blades of it. P(i, h) → [x, y, which way, how long, how light 0 to 1] or nothing
function odwStraw(q, n, sd, P) { a6Dots(q, dot => { for (let i = 0; i < n; i++) { const h = m => hash2(i, m, sd), r = P(i, h); if (!r) continue; const [x, y, a, l, k] = r, c = Math.cos(a), s = Math.sin(a), b = (h(21) - 0.5) * 0.5, t = clamp(k * 3.4, 0, 3); for (let j = 0; j < l; j++) { const z = j / l, e = b * j * z; dot(Math.round(x + c * j - s * e), Math.round(y + s * j + c * e), ODW_STW[Math.min(4, Math.floor(t + (z > 0.6 ? 1 : 0)))]); } } }); }
// the wind itself, a dot at a time: a lot of fine strands, each its own color, and they all go the way it goes. fn(x, y) → how much of it there is there (0 to 1), how far along it that is, and which strand
// (a whole screen of it is 300,000 pixels, so what's the same from one picture to the next comes out of tables. fn(x, y, r) fills in r and says whether there's anything there)
let ODW_N1 = null, ODW_N2 = null, ODW_N3 = null; const ODW_HS = new Map(), ODW_AR = new Float64Array(4);
function odwTab() { if (ODW_N1) return; ODW_N1 = new Float32Array(64 * 512); ODW_N2 = new Float32Array(256 * 256); ODW_N3 = new Float32Array(257); for (let j = 0; j < 64; j++) for (let i = 0; i < 512; i++) ODW_N1[j * 512 + i] = 0.62 * flbNoise(i / 8, j * 1.7 + 40, 77); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) ODW_N2[j * 256 + i] = 0.38 * flbNoise(i / 8, j / 8, 78); for (let i = 0; i <= 256; i++) ODW_N3[i] = Math.pow(1 - Math.pow(i / 256, 2.4), 0.8); }
function odwHs(sd) { let H = ODW_HS.get(sd); if (H) return H; if (ODW_HS.size > 60) ODW_HS.clear(); H = [new Float32Array(1024), new Float32Array(1024)]; for (let j = 0; j < 1024; j++) { H[0][j] = hash2(j, 3, sd); H[1][j] = hash2(j, 8, sd); } ODW_HS.set(sd, H); return H; }
function odwAir(q, x0, y0, x1, y1, sd, fn, ert = 0) {
  odwTab(); const [H, E] = odwHs(sd), r = ODW_AR, N1 = ODW_N1, N2 = ODW_N2; x0 = Math.max(-8, Math.round(x0)); y0 = Math.max(-8, Math.round(y0)); x1 = Math.min(AW + 8, x1); y1 = Math.min(AH + 8, y1); a6Dots(q, dot => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    r[3] = 0; if (!fn(x, y, r) || r[0] <= 0.04) continue; const j = r[2] & 1023, h = H[j], m = (N1[((j + sd) & 63) * 512 + (((r[1] * (0.7 + 0.6 * h) + 19 * h) * 8) & 511)] + N2[((r[2] * 1.28) & 255) * 256 + ((r[1] * 4.8) & 255)] - 0.24) * 2; if ((m > 1 ? 1 : m) + (bayer(x, y) - 0.5) * 0.1 < 1.04 - r[0]) continue;
    const c = (h * h * 3.1 + 1.5 * clamp(m, 0, 1) + r[3]) | 0; dot(x, y, (ert && E[j] < ert ? ODW_ERT : ODW_STW)[c < 0 ? 0 : c > 4 ? 4 : c]); } });
}
// the same, where the way it goes stays put and only the strands run: worked out once. fn(X, Y, r, m) fills in r and m (two more numbers to keep), from the middle of it
const ODW_GEO = new Map();
function odwGeo(key, x0, y0, x1, y1, fn) {
  let G = ODW_GEO.get(key); if (G) return G; if (ODW_GEO.size > 8) ODW_GEO.clear(); odwTab(); x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, n = w * h; G = { x0, y0, w, h, D: new Float32Array(n), A: new Float32Array(n), J: new Float32Array(n), L: new Float32Array(n) };
  const r = [0, 0, 0, 0]; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { r[0] = r[3] = 0; if (!fn(x + x0, y + y0, r)) continue; G.D[i] = r[0]; G.A[i] = r[1]; G.J[i] = r[2]; G.L[i] = r[3]; } ODW_GEO.set(key, G); return G;
}
// fn(i, x, r): this picture's r, from what's kept
function odwRunAir(q, G, x, y, sd, fn, ert = 0) {
  const [H, E] = odwHs(sd), r = ODW_AR, N1 = ODW_N1, N2 = ODW_N2, { w, h, D } = G, X0 = Math.round(x) + G.x0, Y0 = Math.round(y) + G.y0, a0 = Math.max(0, -8 - X0), a1 = Math.min(w, AW + 8 - X0), b0 = Math.max(0, -8 - Y0), b1 = Math.min(h, AH + 8 - Y0);
  a6Dots(q, dot => { for (let b = b0; b < b1; b++) for (let a = a0, i = b * w + a0; a < a1; a++, i++) { if (D[i] <= 0.04 || !fn(i, a + G.x0, r) || r[0] <= 0.04) continue; const j = r[2] & 1023, h1 = H[j], m = (N1[((j + sd) & 63) * 512 + (((r[1] * (0.7 + 0.6 * h1) + 19 * h1) * 8) & 511)] + N2[((r[2] * 1.28) & 255) * 256 + ((r[1] * 4.8) & 255)] - 0.24) * 2; if ((m > 1 ? 1 : m) + (bayer(a + X0, b + Y0) - 0.5) * 0.1 < 1.04 - r[0]) continue; const c = (h1 * h1 * 3.1 + 1.5 * (m < 0 ? 0 : m > 1 ? 1 : m) + r[3]) | 0; dot(a + X0, b + Y0, (ert && E[j] < ert ? ODW_ERT : ODW_STW)[c < 0 ? 0 : c > 4 ? 4 : c]); } });
}
function odwGustFly(q, k, x0, y0, x1, y1, sd) {
  const e = Math.pow(k, 0.86), x = lerp(x0, x1, e), y = lerp(y0, y1, e) + 12, Z = 0.85 + 0.4 * e, H = 104 * Z, W = 170 * Z, fl = k * 9;
  // like a wave: it leans over at the top, and there's more of it at the front
  odwAir(q, x - 52 * Z, y - H, x + W, y + 15, sd, (X, Y, r) => { const z = (y - Y) / H, zz = Math.max(0, z), f = x - 50 * Z * zz * zz + 10 * zz, u = (X - f) / W; if (u < 0 || u > 1) return false; const d = Math.min(1, u * 14 + 0.25) * Math.pow(1 - u, 0.8) * (1 - Math.pow(zz, 2.6) * 0.9) * (z < 0 ? 1 + z * 7 : 1); r[0] = 1.12 * d; r[1] = u * 5 + zz * 2.6 + fl; r[2] = 200 + (z - 0.26 * u + 0.9 * z * u + 0.5 * Math.pow(Math.max(0, 0.22 - u), 2) * 6) * H / 2.4; r[3] = 0.9 * Math.max(0, 1 - u * 5) - 0.15; return true; });
  odwStraw(q, 230, sd + 5, (i, h) => { const v = h(1), g = Math.pow(h(2), 1.5), z = Math.pow(h(3), 1.2) * (1 - 0.4 * g) * 1.15; return [x + 4 + W * 0.95 * g - 48 * Z * z * z, y + 12 * (2 * v - 1) - H * z, Math.PI + 0.7 * z + (h(4) - 0.5) * 1.5 + (h(5) > 0.7 ? 7 * k : 0), (5 + 11 * h(6)) * Z, 0.15 + 0.85 * h(7) * (1 - 0.5 * g)]; });
}

// ================================================================ LOW SUN
// the sun gets big, and it's nearly down
function odwLow(C, S, s, t) {
  const k = odwS(1.0, S.low + 0.3, s) * (1 - odwS(S.hm + 0.4, S.hm + 1.7, s)); if (k <= 0.01) return; const g = C.g, X = ODW_SUN.x, Y = ODW_SUN.y + 5 * k, R = lerp(13, 66, k); a6Tone(C, '#ffa458', 0.46 * k, 'multiply');
  g.save(); g.beginPath(); g.moveTo(-10, -10); g.lineTo(AW + 10, -10); for (let x = AW + 10; x >= -10; x -= 4) g.lineTo(x, Math.min(DUNE.hz, duneHill(x) + 1)); g.closePath(); g.clip();
  // long flat bands of light lying on the sky, and it, with a few thin clouds across the bottom of it
  for (let j = 0; j < 26; j++) { const h = m => hash2(j, m, 811), y = Math.round(Y - 96 + 100 * (j + h(1)) / 26), w = (90 + 260 * h(2)) * k, x = X + (h(3) - 0.5) * 240 + 5 * Math.sin(t * 0.3 + j); g.globalAlpha = k * (0.16 + 0.3 * h(4)); g.fillStyle = j % 3 ? '#ffd070' : '#ff9c50'; g.fillRect(Math.round(x - w / 2), y, Math.round(w), j % 4 ? 1 : 2); } g.globalAlpha = 1;
  a6Dots(g, dot => { for (let y = -Math.ceil(R) - 3; y <= R; y++) for (let x = -Math.ceil(R) - 3; x <= R + 3; x++) { const d = Math.sqrt(x * x + y * y) / R + (bayer(x + 80, y + 80) - 0.5) * 0.09; if (d > 1) continue; const b = y > R * 0.12 && Math.sin((y + 3) * 0.9 + 0.6 * Math.sin(x * 0.05)) > 0.82 && hash2(y, 3, 7) > 0.3; dot(X + x, Y + y, PK(b ? '#ffb860' : d < 0.72 ? '#ffffff' : d < 0.88 ? '#fff6c8' : '#ffe08c')); } }); g.restore();
  // and what the hill gets of it: the top of every bit of grass that's near it
  g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 230; i++) { const h = m => hash2(i, m, 823), x = X + (h(1) - 0.5) * 560, y = duneHill(x) + 3 + 110 * h(2) * h(2), l = 2 + 7 * h(3); g.globalAlpha = k * (0.7 - 0.5 * h(2)) * (0.6 + 0.4 * Math.sin(t * 3 + i)); g.fillStyle = i % 3 ? '#ffb850' : '#fff0a8'; g.fillRect(Math.round(x), Math.round(y), Math.round(l), 1); } g.restore();
}
// it's over all of you: the shape of it on the grass and on you, and the holes in it. p: where it is just now
function odwOver(q, p, G, k, mx = 1, low = 1) {
  const up = Math.max(20, 236 + 14 * p.S - p.y), X = p.x - 0.3 * up, Y = 236 + 14 * p.S + 0.42 * up; odwShade(q, G, { x: X, y: Y, S: p.S, mx, a: 0.94, ga: (low ? 1 : 0.43) * k, pad: 'c', key: 'ov' + X.toFixed(3) + ' ' + Y.toFixed(3) + ' ' + p.S.toFixed(4) }); if (low) return; q.save(); q.globalCompositeOperation = 'screen';
  for (const w of [G.WL, G.WR]) for (const h of w.W.holes) { const n = h[0], e = odwPane(w.F[n], n < 3 ? w.F[n + 1] : w.side, n === 3 ? w.arm : null, h[1], h[2]), m = mx * G.sx, x0 = p.x + p.S * e.x * m, y0 = p.y + p.S * e.y, x1 = X + p.S * (e.x * m + 0.3 * e.y), y1 = Y - p.S * 0.42 * e.y, r = h[3] * p.S * 0.62; if (y1 < y0 + 8 || r < 1) continue; for (let y = Math.round(y0); y < y1; y += 2) { const z = (y - y0) / (y1 - y0), W = Math.max(1, Math.round(r * (0.7 + 0.5 * z))); q.globalAlpha = k * (0.08 + 0.2 * z) * (0.8 + 0.4 * hash2(y >> 3, n, 5)); q.fillStyle = '#ffdc90'; q.fillRect(Math.round(lerp(x0, x1, z)) - W, y, 2 * W, 2); } for (let j = -r * 0.5; j <= r * 0.5; j++) { const W = Math.sqrt(1 - Math.pow(j / (r * 0.5 + 0.01), 2)) * r * 1.5; q.globalAlpha = 0.42 * k; q.fillStyle = '#e8d070'; q.fillRect(Math.round(x1 - W), Math.round(y1 + j), Math.round(2 * W), 1); } } q.restore();
}
function odwSunK(S) {
  const [T1, T2, T3] = S.T, [A, B, C] = S.W, D = T1 - S.sp, [ax, ay] = odwGrip(A, 1.5), [bx, by] = odwGrip(B, 0.95, -1), cx = C.x + 4 - 101 * 1.15, cy = C.y - 24 - 111 * 1.15, D3 = T3 - T2 - 0.48, u = S.top - S.up, d = S.dr - S.up, Z = S.T[4] - S.up;
  return {
    // in, out of the sun. As wide as the picture. And its claws
    in: odwKeys([[0, 566, 172, 0.03, 'glide', { wa: 10 }], [D - 2.55, 563, 166, 0.09, 'glide', { wa: 20 }], [D - 2.0, 552, 158, 0.24, 'swing', { wa: -40, l1: -0.5, l2: -0.6 }], [D - 1.5, 522, 162, 0.6, 'wide', { wa: 30, no: 0.4, l1: 0, l2: -0.2 }], [D - 1.05, 478, 176, 1.16, 'swing', { wa: -26, l1: 0.3, l2: 0.1 }], [D - 0.52, 452, 186, 1.56, 'wide', { wa: 14, jw: 0.6 }], [D - 0.2, 446, 180, 1.66, 'claw', { wa: 40, l1: 1.1, l2: 0.9, tl: 4 }], [D, ax, ay, 1.5, 'claw', { tl: 6 }], [D + 0.09, ax - 60, ay - 50, 2.1, 'claw', { wa: 0, l1: 1.6, l2: 1.4 }], [D + 0.42, -330, -330, 4.6, 'over']]),
    // from behind you, and it goes round in front of the sun
    back: odwKeys([[0, -270, 60, 1.35, 'glide', { wa: 14 }], [0.34, lerp(-270, bx, 0.52), lerp(60, by, 0.42), 1.12, 'glide', { wa: -6 }], [0.62, bx, by, 0.95, 'claw', { tl: 10 }], [0.74, bx + 96, by - 22, 0.92, 'over'], [1.1, 640, 96, 0.74, 'glide', { wa: 20 }]]),
    turn: odwKeys([[0, 690, 70, 0.6, 'glide', { sx: -1, r: 14 }], [0.3, 668, 92, 0.42, 'edge', { sx: -0.1, r: 6 }], [0.55, 600, 104, 0.36, 'glide', { r: -10, wa: 24 }], [Math.max(0.68, D3 - 0.42), 528, 98, 0.5, 'tailA', { wa: 20 }], [D3 - 0.13, lerp(528, cx, 0.62), lerp(98, cy, 0.62), 0.95, 'tailA'], [D3, cx, cy, 1.15, 'tailB'], [D3 + 0.36, cx - 420, cy - 110, 1.9, 'tailB', { tl: -20 }]]),
    // up the light, till it's a speck. It lets go
    up: odwKeys([[0, -240, 150, 1.0, 'glide', { sx: -1, r: -10, wa: 20 }], [u * 0.34, 60, 96, 0.52, 'away', { sx: -1, r: -26 }], [u * 0.68, 268, 46, 0.2, 'away', { sx: -1, r: -30 }], [u, 380, 20, 0.055, 'away', { sx: -1, r: -20 }], [d, 386, 14, 0.036, 'glide', { sx: -0.2 }]]),
    down: odwKeys([[0, 386, 14, 0.036, 'fold', { r: -72 }], [0.3, 390, 30, 0.075, 'fold', { r: -76 }], [0.54, 404, 118, 0.27, 'fold', { r: -74 }], [0.66, 418, 214, 0.52, 'fold', { r: -40, ws: 0.6 }], [0.72, ODW_AT.x + 26, FIGHT_Y + ODW_AT.gy - 40, 0.6, 'land']]), Z };
}
function odwSunPlay(V, a, X, S) {
  const { T0, play, at, shake, light, av } = X, u = a.actor, K = odwSunK(S), [T1, T2, T3, T4, T5] = S.T.map(q => T0 + q), sp = T0 + S.sp, Lx = ODW_AT.x + 14, Ly = u.y + ODW_AT.gy;
  at('low', T0 + 0.9, T => { a6Pic(T, S.hm + 1.8 - 0.9, 'back', (C, s, tt) => odwLow(C, S, tt - T0, tt)); play('odwLowS', T, { L: S.sp - 0.4 }); }); at('hs', T0 + S.low - 0.4, T => odwLane(T, T + 0.9, 0, 300, 560, 220, 210, 1.1, 0.5));
  // there's something in it
  at('sp', sp, T => {
    play('odwFar', T, { L: T1 - T - 0.6 }); const n = T1 - T; sfkStand(T, n - 0.24, -5.0e4, (q, s) => { odwShow(q, K.in, s, { li: 1.12 }); }); sfkStand(T1 - 0.24, 0.66, 5e5, (q, s) => { odwShow(q, K.in, n - 0.24 + s, { li: 1.12 }); });
    for (const [y, a] of [[-5.86e4, 1], [4.2e5, 0]]) sfkStand(T1 - 1.9, 2.1, y, (q, s, t) => { const z = t - T, p = odwWingP(K.in, z), k = odwS(-1.9, -1.0, t - T1) * (1 - odwS(0.02, 0.18, t - T1)); if (k > 0.02) odwOver(q, p, odwRig(p), k, 1, a); });
  });
  for (const [k, z, g] of [['f1', 1.9, 0.5], ['f2', 1.0, 1.1]]) at(k, T1 - z, T => { play('odwFlap', T, { g, k: 0.7 }); odwRing(T, 470, 250, 700, 1.4 * g, 0.2); }); at('cr', T1 - 0.62, T => { play('odwCry', T, { g: 1.2, k: 0.86 }); shake(T, 2.4, 0.5); });
  X.pre(0, 0.2, 'st', (b, T) => { play('odwStoop', T, { g: 1.3 }); odwLane(T, T + 0.42, 480, 270, 60, 330, 170, 3, 0.3); }); at('ov', T1 + 0.05, T => play('odwBelly', T)); at('bl', T1 + 0.02, T => { if (odwCalm()) return; sfkStand(T, 0.4, 5.01e5, (q, s) => { const k = odwS(0, 0.08, s) * (1 - odwS(0.16, 0.4, s)); q.fillStyle = `rgba(10,6,22,${(0.62 * k).toFixed(3)})`; q.fillRect(-8, -8, AW + 16, AH + 16); }); });
  // from behind you
  at('b0', T2 - 1.0, T => { odwLane(T, T2, -80, 350, S.W[1].x, S.W[1].y, 80, 2, 0.2); const g = S.W[1]; const L = odwKeys([[0, -210, 352, 0.7, 'glide'], [0.6, lerp(-210, g.x, 0.5), lerp(352, g.y, 0.6), 0.8, 'glide'], [1.0, g.x - 4, g.y + 3, 0.86, 'glide'], [1.3, g.x + 360, g.y - 30, 0.9, 'glide']]); sfkStand(T, 1.3, -5.85e4, (q, s) => { const p = odwAtK(L, s); p.fa = 0.5; p.ph = s * 1.8; odwShade(q, odwRig(p), { x: p.x, y: p.y, S: p.S || Math.exp(p.lS), mx: -1, sk: 0, k: 0.4, ph: -20 }); }); play('odwRunS', T, { L: 1 }); });
  X.pre(1, 0.62, 'bk', (b, T) => { play('odwStoop', T + 0.14, { g: 1.1 }); sfkStand(T, 1.1, 4.95e5, (q, s) => { odwShow(q, K.back, s, { mx: -1, li: 1.1 }); }); });
  // round, across the sun, and it's its tail this time
  at('tn', T2 + 0.48, T => { sfkStand(T, S.T[2] - S.T[1] - 0.48 + 0.4, t => (t < T3 - 0.5 ? -5.05e4 : 4.96e5), (q, s) => { odwShow(q, K.turn, s, { li: 1.12, ph: 0.3 }); }); }); at('fl', T2 + 1.0, T => play('odwFlap', T, { g: 0.7 }));
  X.pre(2, 0.4, 'tl', (b, T) => { play('odwTailS', T); const g = b.tgt || S.W[2], t0 = T2 + 0.48; if (!odwCalm()) a5Streak(T + 0.16, T3 + 0.12, t => { const p = odwWingP(K.turn, t - t0), G = odwRig(p), e = G.T[5]; return { x: p.x + p.S * e.x * G.sx, y: p.y + p.S * e.y }; }, { T: ODW_PLM, w: 5, len: 0.13, y: 4.97e5, seed: 37 }); odwLane(T, T3 + 0.2, 520, 250, g.x - 160, g.y + 20, 90, 2.2, 0.2); });
  // up the light
  at('up', T0 + S.up, T => { play('odwUpS', T, { L: S.top - S.up }); sfkStand(T, S.dr - S.up, -5.05e4, (q, s) => { odwShow(q, K.up, s, { beat: 2.2 }); }); for (const z of [0.1, 0.55, 0.95]) play('odwFlap', T + z, { g: 0.7 - 0.5 * z }); }); at('hu', T0 + S.top - 0.1, T => play('odwHush', T, { L: S.dr - S.top + 0.4 }));
  at('dr', T0 + S.dr, T => {
    play('odwFallS', T, { L: 0.72 }); sfkStand(T, 0.69, 4.95e5, (q, s) => { odwShow(q, K.down, s); });
    // a dark place on the grass, and it's getting sharper
    sfkStand(T - 0.2, 0.92, -5.85e4, (q, s) => { const k = clamp(s / 0.92, 0, 1), r = lerp(86, 40, k), n = k * k; a6Dots(q, dot => { for (let y = -30; y <= 30; y++) for (let x = -90; x <= 90; x++) { const d = Math.sqrt(x * x + y * y * 8.4) / r; if (d < 1 && (1 - d) * (0.5 + 1.6 * n) + 0.25 * n > bayer(x + 90, y + 40) * 0.8) dot(Lx + x, Ly + y, (0xb0 << 24 | 0x30 << 16 | 0x10 << 8 | 0x0a) >>> 0); } }); });
  });
  // the wind of it
  at('wd', T4 - 0.16, T => { play('odwWindS', T); odwRing(T, Lx, Ly, 1500, 3.6, 0.5); sfkStand(T, 0.5, 4.6e5, (q, s) => { const k = clamp(s / 0.26, 0, 1), f = odwS(0.2, 0.5, s); odwPush(q, Lx, Ly, 40 + 330 * Math.pow(k, 0.8), f, 91); }); for (let i = 0; i < 8; i++) a6Toss(Lx - 40 - 40 * i, Ly - 20 + 9 * (i % 3), T + 0.03 * i, 12, ODW_GRS, { sp: 330, a: 196, fan: 40, w: 60, h: 40, g: 120, len: 7, life: 0.6, seed: 300 + i }); }); at('ws', T4, T => shake(T, 6, 0.3));
  at('ln', T5, T => {
    play('odwLandS', T); shake(T, 16, 0.75); light(Lx, Ly - 30, 260, T, 0.5, 0.4, [255, 220, 150]); odwRing(T, Lx, Ly, 1100, 4, 0.5); odwSodUp(Lx, Ly, T, 1.5, 131);
    for (let i = 0; i < 12; i++) { const m = i % 2 ? 1 : -1; a6Toss(Lx + m * (30 + 12 * i), Ly + 4 * Math.sin(i), T + 0.012 * i, 13, i % 3 ? ODW_SOD : ODW_GRS, { sp: 330, a: m < 0 ? 214 : -34, fan: 60, w: 40, h: 8, g: 560, len: 6, life: 1.0, floor: Ly + 40, seed: 320 + i }); }
  });
  for (const fr of [0, 1]) at('pg' + fr, T4 - 0.7 + 0.12 * fr, () => odwThrowG(300, 192, 131 + fr * 9, fr));          // (the biggest picture of ground there is, got ready while it's a speck)
  at('br', T0 + S.lk - 0.3, T => play('odwBreath', T)); at('b2', T0 + S.lk + 0.9, T => play('odwBreath', T, { g: 0.8 })); at('gf', T0 + S.hm + 0.54, T => { play('odwFlap', T, { g: 1.3 }); odwRing(T, Lx, Ly, 900, 2.6, 0.2); odwSodUp(Lx, Ly, T, 0.5, 161); shake(T, 4, 0.24); }); at('gg', T0 + S.hm + 1.02, T => { play('odwFlap', T); odwRing(T, u.x, u.y, 800, 1.6, 0.1); });
}
// the front of a ring of wind, along the ground: it's taking the grass with it
function odwPush(q, x, y, R, f, sd) { odwStraw(q, 460, sd, (i, h) => { if (h(9) < f) return null; const a = h(1) * TAU, g = Math.pow(h(2), 1.7), r = R * (1 - 0.34 * g), z = (6 + 26 * h(3)) * (1 - g) * clamp(R / 120, 0.4, 1), c = Math.cos(a), n = Math.sin(a) * 0.38; return [x + c * r, y + n * r - z, Math.atan2(n, c) + (h(4) - 0.5) * 0.8, 6 + 11 * h(6), 0.25 + 0.75 * h(7) * (1 - 0.6 * g)]; }); }
// the ground, thrown up on both sides of it. o: how far it's got to (0 to 1), f how much of it's come down again. front: only what's nearer to you than it is
const odwThrowG = (R, H, sd, front) => odwGeo('t' + R + ' ' + H + ' ' + sd + (front ? 'f' : 'b'), -R, -(front ? H * 0.34 : H), R, front ? 26 : 4, (X, Y, r) => { const h1 = front ? H * 0.34 : H, dx = X / R, z = ((front ? 16 : 0) - Y) / h1, m = dx < 0 ? 0 : 400, ax = Math.abs(dx), zz = Math.max(0, z); if (z < 0 && !front) return false; const a = Math.atan2(z * (z < 0 ? 0.5 : 1), ax + 0.02), up = Math.max(0, a / 1.5708); r[0] = 1.08 * (front ? 1 - 0.7 * up : 0.35 + 0.9 * Math.sin(Math.PI * clamp(up * 1.15 + 0.12, 0, 1)) * (up > 0.72 ? 1 - (up - 0.72) * 2.6 : 1)) * (z < 0 ? 1 + z * 1.6 : 1); r[1] = Math.sqrt(ax * ax + zz * zz); r[2] = 200 + m + a * R / 2.6; r[3] = 0.74 + 0.3 * flbNoise(a * 7 + m, 3, sd + 4); return true; });
function odwThrow(q, x, y, R, H, o, f, sd, front) {
  const G = odwThrowG(R, H, sd, front), { D, A, J, L } = G, io = 1 / o, lo = 0.16 + 0.5 * f, kf = 1 - f * 0.95, tw = 0.16 * R / 2.6; odwRunAir(q, G, x, y, sd, (i, X, Q) => { const r = A[i] * io, e = L[i]; if (r > e || r < lo) return false; const k = r / e, k4 = k * k * k * k, c = r - lo > 0.22 ? 1 : (r - lo) / 0.22; Q[0] = D[i] * kf * (1 - k4 * k) * c * c * (3 - 2 * c); Q[1] = r * 3.4 - o * 2.6; Q[2] = J[i] + tw * r * r; Q[3] = 1.5 * k4 - 0.35; return true; }, 0.62);
}
function odwSodUp(x, y, T, k, sd = 131) { for (const fr of [0, 1]) sfkStand(T, 0.85, y + (fr ? 24 : -3), (q, s) => { const o = Math.pow(clamp(s / 0.2, 0.12, 1), 0.6) * (1 + 0.18 * s), f = smooth(clamp((s - 0.16) / 0.66, 0, 1)); odwThrow(q, x, y, 200 * k, 128 * k, o, f, sd + fr * 9, fr); }); }

// ================================================================ WHERE IT HITS
// three claws, right through. e.m: 1 from the right, -1 from the left
const odwTip = (z, p) => (p >= 1 ? 1 : Math.pow(clamp((p - z) / 0.3, 0.03, 1), 0.7));          // how thick a stroke is near the end that's still on its way
FX_KINDS.odwRake = (q, e, u, dt) => {
  const p = clamp(dt / 0.05, 0.25, 1), f = bxFade(u, 0.26), R = e.R, m = e.m || 1, x = e.x - m * 14 * u, y = e.y + 6 * u, sd = e.seed || 3;
  for (const [j, o, L, w] of [[2, 0.62, 0.74, 0.8], [0, -0.62, 0.86, 0.86], [1, 0, 1.08, 1.2]]) { const P = [], n = 18; for (let i = 0; i <= n * p; i++) { const z = i / n, k = (z * 2 - 1) * L, b = 1 - k * k; P.push([x - m * (k * R * 0.94 - o * R * 0.5) + m * b * R * 0.34, y + k * R * 0.78 + o * R * 0.56 + b * R * 0.3 - 4, (2 + 21 * Math.pow(Math.sin(Math.PI * clamp(0.02 + 0.94 * Math.pow(z, 1.25), 0, 1)), 0.85)) * (1 - 0.4 * u) * w * odwTip(z, p) * R / 58]); } if (P.length < 2) continue; hrBlade(q, P.map(([a, b, d]) => [a + m * 3, b - 3, d * 1.18]), ODW_BRK, clamp(f + 0.12, 0, 1), sd + j * 5 + 40, { side: m }); hrBlade(q, P, ODW_RAY, clamp(f * 1.05, 0, 1), sd + j * 5, { side: m, bits: 6 }); }
};
// its tail, low, right across you, and it takes the ground with it
FX_KINDS.odwLash = (q, e, u, dt) => {
  const p = clamp(dt / 0.06, 0.25, 1), f = bxFade(u, 0.26), R = e.R, x = e.x + 6 - 22 * u, y = e.y + 10, sd = e.seed || 3; for (const [o, T, w, g] of [[5, ODW_BRK, 1.3, 0.1], [0, ODW_RAY, 1, 0]]) { const P = [], n = 26; for (let i = 0; i <= n * p; i++) { const z = i / n, a = (-52 + 226 * z) * D2R; P.push([x + Math.cos(a) * R * (1.75 - 0.25 * z) + o, y - 14 + Math.sin(a) * R * 0.66 - 26 * z * z - o * 0.6, (2 + 34 * Math.pow(Math.sin(Math.PI * clamp(0.02 + 0.94 * Math.pow(z, 1.3), 0, 1)), 0.8)) * w * odwTip(z, p) * (1 - 0.35 * u) * R / 62]); } if (P.length > 1) hrBlade(q, P, T, clamp(f + g, 0, 1), sd + o, { side: 1, bits: o ? 0 : 9 }); }
  { const o = Math.pow(clamp(dt / 0.16, 0.12, 1), 0.6); odwThrow(q, x - 20, y + 8, R * 1.9, R * 1.25, o, smooth(clamp((u - 0.2) / 0.75, 0, 1)), sd + 3, false); }
  odwStraw(q, 170, sd + 8, (i, h) => { if (h(9) < f * 1.1) return null; const v = clamp(dt * (1.5 + 2.4 * h(1)), 0, 1), z = h(2), a0 = (-20 + 190 * z) * D2R, x0 = x + Math.cos(a0) * R * 1.5, y0 = y + 4 + Math.sin(a0) * R * 0.44, g = 1 - Math.pow(1 - v, 2); return [x0 - 90 * g * h(3), y0 - 74 * g * h(4) + 40 * v * v, Math.PI + 0.9 * h(5) + 6 * v * (h(6) - 0.5), 5 + 9 * h(7), 0.2 + 0.8 * h(8)]; });
};
// a feather, straight in and out behind you: for a moment there's the whole shape of it, as big as you are, and then it's in shreds
FX_KINDS.odwPlume = (q, e, u, dt) => {
  const p = clamp(dt / 0.05, 0.2, 1), f = bxFade(u, 0.22), R = e.R, a = e.a == null ? 2.5 : e.a, sd = e.seed || 3, c = Math.cos(a), s = Math.sin(a), x = e.x + c * 16 * u, y = e.y + s * 16 * u;
  for (const m of [-1, 1]) { const P = [], n = 18; for (let i = 0; i <= n * p; i++) { const z = i / n, d = R * (-1.5 + 2.7 * z), b = 9 * Math.pow(z * 2 - 1, 2); P.push([x + c * d - s * (b - 5), y + s * d + c * (b - 5), (1.5 + (m > 0 ? 26 : 17) * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.93 * z, 0, 1)), 0.7)) * R / 46 * (1 + 0.5 * u)]); } if (P.length > 1) hrBlade(q, P, ODW_PLM, clamp(f * 1.05, 0, 1), sd + m * 7, { side: m, bits: 5 }); }
  const P = []; for (let i = 0; i <= 10 * p; i++) { const z = i / 10, d = R * (-1.6 + 2.9 * z), b = 9 * Math.pow(z * 2 - 1, 2) - 5; P.push([x + c * d - s * b, y + s * d + c * b, 0.6 + 3.4 * Math.sin(Math.PI * clamp(0.05 + 0.9 * z, 0, 1)) * (1 - u)]); } if (P.length > 1) hrStroke(q, P, ODW_EMB, clamp(f * 1.1, 0, 1), sd + 40);
};
// the wind of it, and you're in the way: all of that goes round you, and past
FX_KINDS.odwGust = (q, e, u, dt) => {
  const p = bxPop(dt, 0.06), ert = e.ert || 0, f = smooth(clamp((u - 0.15) / 0.8, 0, 1)), R = e.R, k = R / 54, x = e.x - 4, y = (e.fy != null ? e.fy : e.y + 20) - 21, sd = e.seed || 3, rx = 21 * k, ry = 30 * k;
  const G = odwGeo('g' + R, -190 * k, -78 * k, 74 * k, 56 * k, (X, Y, r) => { const a = X / rx, b = Y / ry, r2 = a * a + b * b; if (r2 < 1.06) return false; const ps = b * (1 - 1 / r2), o = Math.abs(ps), W = 1.35 - 0.05 * Math.min(0, a); if (o >= W) return false; const z = ODW_N3[(o / W * 256) | 0], hd = a > 3 ? 0 : a > 0.9 ? 1 - (a - 0.9) / 2.1 : 1, th = 0.42 + 0.58 * Math.min(1, (r2 - 1.06) * 2.4); r[0] = z * hd * th * (a < 0 ? 0.62 + 0.38 * Math.min(1, o * 2.2) : 1); r[1] = a * (1 + 1 / r2) * 0.5; r[2] = 200 + ps * ry / 2.3; r[3] = 0.4 * z * hd - 0.2; return true; }), { D, A, J, L } = G, run = dt * 10 + 30, TL = new Float32Array(G.w); for (let i = 0; i < G.w; i++) { const a = (i + G.x0) / rx; TL[i] = (1 - f) * (a < 0 ? Math.pow(clamp(1 + a / (8.4 * p), 0, 1), 0.7) : 1); }
  odwRunAir(q, G, x, y, sd, (i, X, r) => { r[0] = D[i] * TL[X - G.x0]; r[1] = A[i] + run; r[2] = J[i]; r[3] = L[i]; return true; }, ert);
  odwStraw(q, Math.round(190 * k), sd + 6, (i, h) => { if (h(9) < f * 1.2) return null; const s0 = h(1) < 0.5 ? -1 : 1, ps = s0 * (0.12 + 1.5 * h(8)), v = (h(2) * 1.5 + dt * (2.4 + 1.8 * h(3))) % 1.5, a = 3 - 9.6 * v; let b = ps + s0 * 0.7; for (let n = 0; n < 5; n++) b = clamp(ps / (1 - 1 / Math.max(1.12, a * a + b * b)), -2.8, 2.8); return [x + a * rx, y + b * ry, Math.PI + (h(4) - 0.5) * 0.7 + (Math.abs(a) < 2 ? s0 * (a > 0 ? -0.8 : 0.5) : 0), 6 + 12 * h(6), 0.2 + 0.8 * h(7)]; });
};

// ================================================================ THE CAMERA. It's a big animal, and there's its shadow to be seen: mostly the whole picture
ART.olddusk.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || !S.m || odwCalm()) return null; const s = t - a.t0, to = (z, x, y, k) => (k <= 0 ? null : { z: lerp(c.z, z, k), x: lerp(c.x, x, k), y: lerp(c.y, y, k) }); if (S.stop) return null; const on = odwS(0.05, 0.75, s), off = a.done ? odwS(0.9, 1.7, t - a.lastL) : 0;
  if (S.m === 'sun') { const lk = odwS(S.lk - 0.6, S.lk + 0.5, s) * (1 - odwS(S.hm + 0.1, S.hm + 0.9, s)), h = V.F.units.find(q => q.side === 'hero' && !q.down) || S.W[0]; return to(lerp(1, 1.62, lk), lerp(320, (h.x + ODW_AT.x - 40) / 2, lk), lerp(180, 262, lk), on * (1 - odwS(S.hm + 0.9, S.hm + 1.6, s))); }
  if (S.m === 'used' || S.m === 'wings') return to(1.06, 330, 176, on * (1 - off)); const g = S.W[0], T = S.T[0], k = odwS(T - 0.8, T, s) * (1 - odwS(T + 0.1, T + 0.6, s)); return to(1.02 + 0.2 * k, lerp(320, g.x + 110, 0.62 * k), lerp(180, g.y - 60, 0.7 * k), on * (1 - off));
};
// ================================================================ WHAT GOES WITH IT
function odwPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, { T0, play, at, shake, light, av } = X; if (!S || !S.m || !av) return; X.a = a; const u = a.actor, Bl = a.blows, stop = () => !!S.stop, gold = (x, y, r, T, k = 0.4) => light(x, y, r, T, k, 0.3, [255, 206, 120]), ripped = (x, y, T, m, n = 14) => a6Toss(x, y + 14, T, n, ODW_GRS, { sp: 240, a: m > 0 ? 204 : -24, fan: 70, w: 20, y: y + 40, floor: y + 30, len: 6, seed: 13 + n });
  const flap = (k, T, o) => at(k, T, z => { play('odwFlap', z, o); odwRing(z, u.x, u.y, 700, 1.5 * ((o && o.g) || 1), 0.1); a6Toss(u.x - 6, u.y + 8, z, Math.round(9 * ((o && o.g) || 1)), ODW_GRS, { sp: 120, a: -90, fan: 170, w: 90, y: u.y + 10, floor: u.y + 14, len: 4, life: 0.7, seed: 5 + (k.charCodeAt(1) || 0) }); });
  if (S.m === 'used') {
    S.from = S.from || []; if (due('fe', T0 + S.set[0] - 0.04)) odwUsedDraw(X, S); const f = i => (typeof VL_PENTA !== 'undefined' ? 880 * Math.pow(2, (VL_PENTA[S.note[i]] || 0) / 12) : 880);
    S.set.forEach((q, i) => at('s' + i, T0 + q, T => { S.from[i] = [av.odwX - 60 + 30 * (i % 2), av.y + (av.lift || 0) - av.odwH - 30]; play('odwFlap', T, { g: 0.62, k: 1.15 }); play('odwTear', T); Sfx.play('vlDing', Math.max(0, T - t) + 0.05, f(i)); odwRing(T, u.x, u.y, 700, 0.9, 0.05); shake(T, 1.4, 0.12); }));
    S.go.forEach((q, i) => { if (!X.live(i)) return; at('g' + i, T0 + q - 0.1, T => { play('odwFlap', T, { g: 0.7, k: 1.25 }); play('odwShoot', T + 0.1); }); at('t' + i, T0 + q, T => { const w = Bl[i], g = (w && w.tgt) || S.W[i], hx = ODW_HANG[i][0] + u.x - 494, hy = ODW_HANG[i][1]; if (!odwCalm()) a5Streak(T, T + ODW_FLY, z => { const e = Math.pow(clamp((z - T) / ODW_FLY, 0, 1), 1.25); return { x: lerp(hx, g.x + 16, e), y: lerp(hy, g.y - 28, e) }; }, { T: ODW_PLM, w: 3.4, len: 0.12, y: 4.5e5, seed: 51 + i }); }); });
    Bl.forEach((b, i) => X.hit(i, (e, x, y, no, v) => { Sfx.play('vlDing', 0, f(i) / 2); play(no ? 'odwMiss' : 'odwStick', b.L, { g: i === 4 ? 1.3 : 1 }); shake(b.L, no ? 1.6 : i === 4 ? 6 : 3.4, 0.2); if (!no) gold(x, y, 50, b.L, 0.24); odwRing(b.L, v.u.x, v.u.y, 420, 0.8, 0.02); })); return;
  }
  if (S.m === 'wings') {
    at('ga', T0 + 0.3, T => play('odwFlap', T, { g: 0.5 })); at('op', T0 + 0.5, T => { play('odwOpenS', T); const F = View.F; a6Pic(T, S.T[2] - 0.5 + 0.6, 'back', (C, s, z) => { const k = a.done && z > a.lastL ? 0 : odwOpenAt(S, z - T0), v = V.of(u); if (v && View.F === F) odwDusk(C, k, odwSpots(v, v.odwH - (v.lift || 0))); }); });
    S.hit.forEach((h, i) => { if (!X.live(i)) return; at('w' + i, T0 + h - 0.16, T => play('odwStroke', T, { g: 1 + 0.16 * i })); X.pre(i, ODW_LANE, 'g', (b, T) => { const g = b.tgt || S.W[i], y0 = lerp(290, g.y, 0.4); shake(T, 3.4, 0.2); light(ODW_SUN.x, ODW_SUN.y, 220, T - 0.05, 0.34, 0.26, [255, 236, 170]); odwLane(T - 0.04, b.L, 520, 262, g.x, g.y, 62, 3.2, 0.34); odwLane(b.L, b.L + 0.2, g.x, g.y, g.x - 330, g.y + 26, 62, 2.4, 0.2); sfkStand(T, ODW_LANE + 0.02, 4.7e5, (q, s) => odwGustFly(q, clamp(s / ODW_LANE, 0, 1), 474, y0 - 14, g.x + 14, g.y, 61 + i * 9)); for (let j = 0; j < 5; j++) a6Toss(lerp(480, g.x, j / 5), lerp(280, g.y, j / 5), T + 0.05 * j, 7, ODW_GRS, { sp: 260, a: 186, fan: 44, w: 40, h: 16, g: 160, len: 6, life: 0.6, seed: 210 + i * 7 + j }); }); });
    Bl.forEach((b, i) => X.hit(i, (e, x, y, no, v) => { play(no ? 'odwMiss' : 'odwGustS', b.L, { g: 1 + 0.12 * i }); shake(b.L, no ? 2 : 6 + i, 0.26); if (!no) ripped(x, y, b.L, 1, 16); })); return;
  }
  // it goes into the sun
  at('g0', T0 + 0.28, T => play('odwFlap', T, { g: 0.5, k: 1.1 })); at('lv', T0 + ODW_GO, T => { play('odwFlap', T, { g: 1.3 }); play('odwGone', T); odwAway(T, av.odwX, av.y + (av.lift || 0) - av.odwH); odwRing(T, u.x, u.y, 900, 2.2, 0.15); shake(T, 3.4, 0.2); a6Toss(u.x, u.y + 8, T, 20, ODW_GRS, { sp: 170, a: -90, fan: 170, w: 90, y: u.y + 10, floor: u.y + 14, len: 5, seed: 7 }); });
  const claws = (i, m) => X.hit(i, (b, x, y, no, v) => { play(no ? 'odwMiss' : 'odwRip', b.L); if (!stop() || i < Bl.length - 1) play('odwBelly', b.L + 0.03, { g: 0.8 }); shake(b.L, no ? 3 : 9, 0.32); if (no) return; gold(x, y, 100, b.L, 0.5); ripped(x, y, b.L, m, 18); });
  if (S.m === 'sun') { claws(0, 1); claws(1, -1); X.hit(2, (b, x, y, no) => { play(no ? 'odwMiss' : 'odwLashS', b.L); shake(b.L, no ? 3 : 10, 0.3); if (!no) { gold(x, y, 110, b.L, 0.5); ripped(x, y, b.L, 1, 20); } }); odwSunPlay(V, a, X, S); return; }
  const w0 = S.T[0] - ODW_IN + 0.06; at('rn', T0 + ODW_IN - 0.06, T => { odwRun(T, S.how, S.W[0], w0, stop); play('odwRunS', T, { L: w0 }); }); X.pre(0, 0.34, 'c', (b, T) => { play('odwStoop', T); odwCome(b.L, b.tgt || S.W[0], S.m === 'over' ? stop : null); }); claws(0, 1);
  if (S.m === 'back') { const T2 = T0 + S.T[1]; at('cy', T0 + S.T[0] + 0.3, T => play('odwCry', T, { g: 0.5, k: 1.1 })); X.pre(1, 0.6, 'b', (b, T) => { const g = b.tgt || S.W[1]; play('odwStoop', T + 0.16, { g: 1.1 }); odwLane(T, T2, -120, g.y + 40, g.x, g.y, 70, 2.2, 0.2); odwLane(T2, T2 + 0.4, g.x, g.y, 500, 280, 70, 1.8, 0.2); }); claws(1, -1); if (!stop()) { flap('h1', T2 + 0.66); flap('h2', T2 + 1.1, { g: 0.7 }); } }
  else if (!stop()) { const T1 = T0 + S.T[0]; flap('h1', T1 + 1.1, { g: 1.1 }); } if (stop()) { const T1 = T0 + S.T[S.T.length - 1]; flap('h3', T1 + 0.94, { g: 1.1 }); }
}
ART.olddusk.actFx = odwPlay;

// ================================================================ HOW IT COMES
// first it goes over you, from behind, and all you see is the grass going dark. Then it drops in front of the sun
const ODW_CM = { len: 3.5, in: 1.62 };
ARRIVE.olddusk = { len: ODW_CM.len, there: true, shot: [[0, [1, 320, 180]], [ODW_CM.len - 0.3, [1, 320, 180]], [ODW_CM.len + 0.4, null]], keys: [[0, 'gone', 0], [ODW_CM.in - 0.012, 'gone', 0], [ODW_CM.in, 'fall', 0], [2.0, 'fall', 0], [2.2, 'brake', 0.18, 'in'], [2.46, 'up', 0.24], [2.62, 'dn', 0.15, 'in'], [2.86, 'guard', 0.24], [3.16, 'guard', 0], [ODW_CM.len, 'idle', 0.34]],
  at: (v, s) => { const k = clamp((s - ODW_CM.in) / 0.62, 0, 1), e = 1 - Math.pow(1 - k, 2.2); return { dx: Math.round(46 * (1 - e)), dy: Math.round(s < ODW_CM.in ? 0 : -260 * (1 - e) + 6 * Math.sin(Math.PI * clamp((s - 2.24) / 0.5, 0, 1))), alpha: 1 }; }, cues: [
    [0.1, (V, v, t) => {
      Sfx.play('odwRunS', 0, { L: 1.2, g: 1.2 }); const L = odwKeys([[0, -300, 420, 2.3, 'glide'], [0.5, 150, 318, 1.5, 'glide'], [0.95, 400, 262, 0.8, 'glide'], [1.36, 556, 211, 0.12, 'glide']]); for (const [y, a] of [[-5.85e4, 1], [4.2e5, 0.55]]) sfkStand(t, 1.36, y, (q, s) => { const p = odwAtK(L, s); p.fa = 0.4; p.ph = s * 1.4; odwShade(q, odwRig(p), { x: p.x, y: p.y, S: Math.exp(p.lS), sk: 0, k: 0.42, ph: 168, a, pad: a < 1 ? 'c' : 'b' }); });
      odwLane(t, t + 1.2, -60, 350, 560, 214, 150, 2, 0.2); }], [0.62, () => Sfx.play('odwBelly', 0, { g: 1.1 })],
    [2.12, (V, v, t) => { Sfx.play('odwFlap', 0, { g: 1.5, k: 0.8 }); odwRing(t, v.u.x, v.u.y, 900, 3, 0.2); a6Toss(v.u.x, v.u.y + 8, t, 24, ODW_GRS, { sp: 190, a: -90, fan: 170, w: 100, y: v.u.y + 10, floor: v.u.y + 14, len: 5, seed: 7 }); if (!odwCalm()) { V.shakeT0 = t; V.shakeA = 5; } }], [2.56, (V, v, t) => { Sfx.play('odwFlap', 0, { g: 1.1 }); odwRing(t, v.u.x, v.u.y, 800, 1.8, 0.1); }], [2.74, () => Sfx.play('odwCry', 0, { g: 1.1 })]] };
// ================================================================ HOW IT GOES
// it isn't dead. It comes down hard, and it lies there and gets its breath. It has a look at him. Then it gets up, and it goes, over the top of the hill and into the sun
const ODW_FA = { len: 6.3, dn: 0.62, look: 2.1, up: 3.7, go: 4.5 };
FALL.olddusk = { len: ODW_FA.len, lie: 0, at: (v, s) => { const k = clamp(s / ODW_FA.dn, 0, 1), g = odwS(ODW_FA.up + 0.2, ODW_FA.go, s); return { dx: Math.round(-20 * k + 26 * g), dy: 0, alpha: s >= ODW_FA.go + 0.02 ? 0 : 1 }; },
  keys: [[0, 'hurt', 0.05, 'out'], [0.24, 'thrown', 0.16], [ODW_FA.dn, 'lie', 0.24, 'in'], [1.0, 'lie', 0], [1.3, 'daze', 0.3], [1.6, 'lie', 0.3], [ODW_FA.look, 'look', 0.44], [ODW_FA.up - 0.4, 'look', 0], [ODW_FA.up, 'stand', 0.36], [ODW_FA.go - 0.26, 'gather', 0.4], [ODW_FA.go, 'heave', 0.2, 'in'], [ODW_FA.go + 0.012, 'gone', 0], [ODW_FA.len, 'gone', 0]], cues: [
    [0.02, () => Sfx.play('odwCry', 0, { g: 0.9, k: 0.8 })], [ODW_FA.dn, (V, v, t) => { Sfx.play('odwLandS', 0, { g: 0.7 }); odwRing(t, v.x, v.u.y, 900, 3, 0.4); odwSodUp(v.x + 20, v.u.y + 4, t, 0.8); for (const m of [-1, 1]) a6Toss(v.x + 20 + 50 * m, v.u.y + 6, t, 18, m > 0 ? ODW_SOD : ODW_GRS, { sp: 210, a: m < 0 ? 210 : -30, fan: 70, w: 50, y: v.u.y + 12, floor: v.u.y + 16, len: 5, seed: 23 + m }); if (!odwCalm()) { V.shakeT0 = t; V.shakeA = 8; } }],
    [1.05, () => Sfx.play('odwBreath', 0)], [1.95, () => Sfx.play('odwBreath', 0, { g: 0.8 })], [2.95, () => Sfx.play('odwBreath', 0, { g: 0.6 })], [ODW_FA.go, (V, v, t) => { Sfx.play('odwFlap', 0, { g: 1.4 }); Sfx.play('odwGone', 0.05); odwRing(t, v.x, v.u.y, 900, 2.6, 0.2); a6Toss(v.x + 20, v.u.y + 8, t, 24, ODW_GRS, { sp: 190, a: -90, fan: 170, w: 100, y: v.u.y + 10, floor: v.u.y + 14, len: 5, seed: 9 });
      const x0 = v.odwX == null ? v.x + 26 : v.odwX, y0 = v.u.y - 100, K = odwKeys([[0, x0, y0, 0.6, 'heave'], [0.14, x0 + 12, y0 - 26, 0.54, 'edge', { sx: 0.12, fa: 0.5 }], [0.32, x0 + 26, y0 - 34, 0.44, 'away', { sx: -1 }], [0.9, lerp(x0, 566, 0.66), 168, 0.2, 'away', { sx: -1 }], [1.6, 566, 170, 0.035, 'away', { sx: -1 }]]); sfkStand(t, 1.6, -5.2e4, (q, s) => odwShow(q, K, s, { beat: 1.7, ph: 0.62 })); odwGlint(t + 1.56, 1); }], [ODW_FA.go + 0.7, () => Sfx.play('odwFlap', 0, { g: 0.5 })], [ODW_FA.go + 1.0, () => Sfx.play('odwCry', 0, { g: 0.4, k: 1.05 })]] };

// ================================================================ WHAT IT SOUNDS LIKE: old leather, wind, and a voice that's gone
Object.assign(SOUNDS, {
  odwFlap(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.noise(t, 0.34 / k, { filter: 'lowpass', f0: 900 * k, f1: 130, q: 0.8, gain: 0.62 * g, attack: 0.05 }); S.thump(t + 0.05, { f0: 104 * k, f1: 36, dur: 0.24, gain: 0.7 * g }); S.burst(t + 0.045, { dur: 0.02, f: 1500 * k, q: 1.4, gain: 0.3 * g }); S.noise(t + 0.06, 0.12, { filter: 'bandpass', f0: 2300 * k, f1: 900, q: 1.1, gain: 0.16 * g, attack: 0.004 }); },
  odwGone(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 420, f1: 2600, q: 0.7, gain: 0.72, attack: 0.1 }); S.tone(t + 0.5, 0.5, { type: 'sine', f0: 2350, f1: 2340, gain: 0.06, attack: 0.02 }); },
  // it's coming down the grass
  odwRunS(S, t, o = {}) { const L = o.L || 1, g = o.g || 1; S.noise(t, L, { filter: 'lowpass', f0: 240, f1: 1500, q: 0.7, gain: 0.42 * g, attack: L * 0.86 }); S.noise(t, L, { filter: 'bandpass', f0: 2600, f1: 5200, q: 0.8, gain: 0.13 * g, attack: L * 0.9 }); S.tone(t, L, { type: 'sine', f0: 48, f1: 78, gain: 0.3 * g, attack: L * 0.8 }); },
  odwStoop(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.36, { filter: 'bandpass', f0: 700, f1: 3400, q: 0.9, gain: 0.5 * g, attack: 0.28 }); S.tone(t, 0.34, { type: 'sawtooth', f0: 90, f1: 210, gain: 0.09 * g, attack: 0.26 }); },
  odwRip(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 3; i++) S.noise(t + i * 0.022, 0.13, { filter: 'bandpass', f0: 3600 - 500 * i, f1: 900, q: 1.3, gain: 0.44 * g, attack: 0.002 }); S.thump(t, { f0: 170, f1: 38, dur: 0.26, gain: 0.95 * g }); S.burst(t, { dur: 0.016, f: 2600, q: 1.6, gain: 0.5 * g }); S.debris(t + 0.03, 14, 0.3, 900, 3600, 0.05 * g); },
  odwMiss(S, t) { S.swish(t, { dur: 0.24, f0: 300, fp: 1500, f1: 260, q: 0.8, gain: 0.34, peak: 0.3 }); },
  odwBelly(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.6, { filter: 'lowpass', f0: 1900, f1: 120, q: 0.8, gain: 0.6 * g, attack: 0.04 }); S.tone(t, 0.5, { type: 'triangle', f0: 120, f1: 44, gain: 0.3 * g, attack: 0.03 }); },
  // it was a scream once
  odwCry(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; for (const [d, a] of [[1, 0.2], [1.013, 0.16], [0.503, 0.18]]) { S.tone(t, 0.2, { type: 'sawtooth', f0: 480 * k * d, f1: 930 * k * d, gain: a * g, attack: 0.04 }); S.tone(t + 0.2, 0.62, { type: 'sawtooth', f0: 930 * k * d, f1: 360 * k * d, gain: a * g, attack: 0.01 }); } S.noise(t + 0.06, 0.8, { filter: 'bandpass', f0: 1900 * k, f1: 800 * k, q: 2.2, gain: 0.5 * g, attack: 0.08 }); for (let i = 0; i < 7; i++) S.burst(t + 0.42 + i * 0.055, { dur: 0.012, f: 900 * k - 60 * i, q: 2.4, gain: 0.26 * g * (1 - i / 9) }); },
  odwTear(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 1800, f1: 4200, q: 1.4, gain: 0.26, attack: 0.03 }); },
  odwShoot(S, t) { S.swish(t, { dur: 0.2, f0: 700, fp: 4200, f1: 1600, q: 1.2, gain: 0.36, peak: 0.5 }); },
  odwStick(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 210, f1: 60, dur: 0.14, gain: 0.7 * g }); S.noise(t, 0.12, { filter: 'bandpass', f0: 3000, f1: 1000, q: 1.2, gain: 0.42 * g, attack: 0.002 }); S.debris(t + 0.02, 8, 0.2, 2400, 5600, 0.04 * g); },
  // its wings open, and the light goes
  odwOpenS(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 300, f1: 900, q: 0.8, gain: 0.44, attack: 0.4 }); for (let i = 0; i < 6; i++) S.burst(t + 0.08 + i * 0.07, { dur: 0.014, f: 700 + 160 * (i % 3), q: 2, gain: 0.2 }); S.tone(t + 0.3, 1.1, { type: 'sine', f0: 52, f1: 46, gain: 0.34, attack: 0.3 }); },
  odwStroke(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.5, { filter: 'lowpass', f0: 1500, f1: 150, q: 0.8, gain: 0.85 * g, attack: 0.14 }); S.thump(t + 0.15, { f0: 120, f1: 30, dur: 0.36, gain: 0.95 * g }); S.noise(t + 0.16, 0.34, { filter: 'bandpass', f0: 900, f1: 3000, q: 0.7, gain: 0.32 * g, attack: 0.12 }); },
  odwGustS(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.5, { filter: 'bandpass', f0: 2400, f1: 420, q: 0.6, gain: 0.62 * g, attack: 0.006 }); S.thump(t, { f0: 140, f1: 40, dur: 0.24, gain: 0.8 * g }); S.debris(t + 0.03, 20, 0.4, 2200, 6000, 0.045 * g); },
  // there isn't a sound but the light
  odwLowS(S, t, o = {}) { const L = o.L || 1.6; for (const [f, a] of [[110, 0.2], [164.8, 0.12], [220.4, 0.09], [329.6, 0.05]]) S.tone(t, L + 1.4, { type: 'sine', f0: f, f1: f * 1.004, gain: a, attack: L * 0.7 }); },
  odwFar(S, t, o = {}) { const L = o.L || 2.4; S.noise(t, L, { filter: 'lowpass', f0: 120, f1: 1300, q: 0.7, gain: 0.5, attack: L * 0.94 }); S.tone(t, L, { type: 'sawtooth', f0: 41, f1: 62, gain: 0.12, attack: L * 0.9 }); },
  odwTailS(S, t) { S.noise(t, 0.42, { filter: 'bandpass', f0: 340, f1: 3800, q: 1.1, gain: 0.5, attack: 0.34 }); },
  odwLashS(S, t) { S.burst(t, { dur: 0.01, f: 4200, q: 0.9, gain: 0.9 }); S.noise(t, 0.16, { filter: 'highpass', f0: 2600, f1: 1400, q: 0.7, gain: 0.5, attack: 0.001 }); S.thump(t, { f0: 200, f1: 36, dur: 0.3, gain: 1 }); S.noise(t + 0.04, 0.4, { filter: 'lowpass', f0: 1600, f1: 160, q: 0.7, gain: 0.34, attack: 0.02 }); },
  odwUpS(S, t, o = {}) { const L = o.L || 1.3; S.noise(t, L, { filter: 'bandpass', f0: 700, f1: 4200, q: 0.8, gain: 0.55, attack: 0.1 }); S.tone(t, L, { type: 'sine', f0: 300, f1: 1500, gain: 0.05, attack: 0.2 }); },
  odwHush(S, t, o = {}) { const L = o.L || 1; S.noise(t, L, { filter: 'bandpass', f0: 5200, f1: 5000, q: 2.4, gain: 0.05, attack: 0.3 }); S.tone(t, L + 0.3, { type: 'sine', f0: 1760, f1: 1756, gain: 0.045, attack: 0.2 }); },
  odwFallS(S, t, o = {}) { const L = o.L || 0.7; S.tone(t, L, { type: 'sine', f0: 2600, f1: 300, gain: 0.16, attack: 0.05 }); S.noise(t, L, { filter: 'bandpass', f0: 3800, f1: 420, q: 0.9, gain: 0.7, attack: L * 0.9 }); S.tone(t, L, { type: 'sawtooth', f0: 210, f1: 52, gain: 0.16, attack: L * 0.8 }); },
  odwWindS(S, t) { S.noise(t, 0.7, { filter: 'lowpass', f0: 2600, f1: 200, q: 0.7, gain: 0.9, attack: 0.12 }); S.thump(t + 0.14, { f0: 100, f1: 34, dur: 0.34, gain: 0.8 }); S.debris(t + 0.12, 26, 0.5, 1800, 6000, 0.05); },
  odwLandS(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 130, f1: 22, dur: 0.7, gain: 1.25 * g }); S.thump(t + 0.03, { f0: 260, f1: 44, dur: 0.3, gain: 0.8 * g }); S.noise(t, 0.7, { filter: 'lowpass', f0: 2200, f1: 90, q: 0.8, gain: 0.9 * g, attack: 0.002 }); S.debris(t + 0.05, 40, 0.9, 500, 3600, 0.08 * g); S.tone(t, 1.3, { type: 'sine', f0: 44, f1: 28, gain: 0.5 * g, attack: 0.01 }); },
  odwBreath(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.62, { filter: 'bandpass', f0: 380, f1: 620, q: 1.1, gain: 0.5 * g, attack: 0.4 }); S.noise(t + 0.7, 0.8, { filter: 'bandpass', f0: 560, f1: 220, q: 0.9, gain: 0.66 * g, attack: 0.08 }); for (let i = 0; i < 6; i++) S.burst(t + 0.76 + i * 0.09, { dur: 0.012, f: 180 + 20 * (i % 2), q: 2, gain: 0.16 * g }); },
});
