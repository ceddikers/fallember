'use strict';
// THE STORM DRUMMER's places (docs/plan/87-arena-stone-fire-sky.md 3.4): on top of a storm at the end of the day, with five drums as big as houses standing in it. Painted ahead by the worker, so what the live drums are made of is here as well.
//   ardrums      where it starts        ardrumsturn  after the storm has turned round        ardrumsend  the cloud's been blown off what you stand on, and that's a drum too
// DRUM_AT the five places [x, y of the cloud it stands on, how big round], nearest first (the same as DRM_AT in js/foes/ar-drummer-moves.js) · drumPic(r, o) one drum, any way round
const DRUM_AT = [[560, 306, 56], [400, 231, 36], [328, 196, 25], [282, 176, 17], [246, 162, 12]], DRUM_HZ = 152, DRUM_GAP = [292, 138];          // (the gap at the edge of the storm, where the light comes from)
const DRUM_R = {
  hide: ['#1e1216', '#3a2622', '#5e4234', '#87674a', '#b08e66', '#d2b48a', '#ecd8b2', '#fbf0d6'], lit: ['#6e3a0c', '#a86214', '#e0941e', '#ffc23c', '#ffe07c', '#fff4c4', '#ffffff', '#ffffff'],
  lac: ['#0a060c', '#170a12', '#2a0f1a', '#451624', '#66202e', '#8e303a', '#bc4c4c', '#f08a78'], red: ['#20060c', '#460c14', '#74141c', '#a62a26', '#d64a34', '#f47c52', '#ffc08a'], gold: ['#2c1808', '#5a360c', '#905c14', '#cc8c24', '#f6bc40', '#ffe28a', '#fffbe0'],
  cold: ['#100e18', '#1c192a', '#302a42', '#4c4462', '#746a8a', '#a89cb4'],
  mark: ['#12060a', '#240a10', '#3c0f16', '#5a1820', '#7c2628', '#a63c30'], line: '#08050a',
};
for (const k in DRUM_R) DRUM_R[k] = Array.isArray(DRUM_R[k]) ? DRUM_R[k].map(PK) : PK(DRUM_R[k]);
const DRUM_BY = new Float32Array(64); for (let i = 0; i < 64; i++) DRUM_BY[i] = bayer(i & 7, i >> 3) * 0.98;
// three commas chasing each other. (u, v) on the face, 1 at its rim, v up. How deep inside the mark that is (0: not in it)
function drumMark(u, v) {
  const q = Math.sqrt(u * u + v * v); if (q > 0.74 || q < 0.1) return 0; let a = Math.atan2(v, u), best = 0; for (let i = 0; i < 3; i++) {
    let b = (a - i * 2.0944) % 6.28319; if (b < 0) b += 6.28319; const hx = q * Math.cos(b) - 0.33, hy = q * Math.sin(b), h = 0.2 - Math.sqrt(hx * hx + hy * hy); if (h > best) best = h; const f = b / 2.35; if (f < 1) { const w = 0.2 * Math.pow(1 - f, 0.7), d = w - Math.abs(q - (0.33 + 0.3 * f)); if (d > best) best = d; } } return best;
}
let DRUM_T = null; const DRUM_N = 224;          // what's where on the face (DRUM_N by DRUM_N) and on the barrel (256 round by 64 along): worked out once, since a struck drum's drawn again in every picture
function drumTables() { if (DRUM_T) return DRUM_T; const N = DRUM_N, n = new Float32Array(N * N), g = new Float32Array(N * N), k = new Float32Array(N * N), m = new Float32Array(N * N), b = new Float32Array(256 * 64); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1, w = (j + 0.5) / N * 2 - 1, p = j * N + i; n[p] = arN2(u * 3.1 + 5, w * 3.1 + 5, 311) - 0.5; g[p] = hash2(Math.round(Math.atan2(w, u) * 38), Math.round(Math.hypot(u, w) * 5), 312) - 0.5; k[p] = arN2(u * 5 + 2, w * 5 + 9, 313) - 0.5; m[p] = drumMark(u, w); } for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) b[j * 256 + i] = arN(Math.min(i, 256 - i) / 256 * 38, j / 6.4, 315) - 0.5; return DRUM_T = { n, g, k, m, b }; }
// a drum lying on its side with its face to us, drawn pixel by pixel. r how big round its face is.
//   o.yaw o.el which way the face looks: right of us, up · o.spin how far it's rolled · o.lit 0..1 struck, all light · o.rip seconds since it was struck (the skin still moves) · o.dim darker, far off · o.gold how strong the light from the gap behind is
// back comes a picture with its middle in the middle. (old: draw into that one again)
function drumPic(r, o = {}, old) {
  const R0 = Math.ceil(r * 1.36) + 3, S = 2 * R0 + 1, c = old && old.width === S ? old : document.createElement('canvas'); if (c.width !== S) { c.width = S; c.height = S; c.D = null; } const g = c.getContext('2d'), D = c.D || (c.D = { im: g.createImageData(S, S) }), P = D.P || (D.P = new Uint32Array(D.im.data.buffer)); P.fill(0);
  const yaw = o.yaw || 0, el = o.el || 0, sp = o.spin || 0, lit = o.lit || 0, rip = o.rip ?? 9, dim = o.dim || 0, gk = o.gold ?? 1, big = r > 20, tiny = r < 15, C = DRUM_R, ce = Math.cos(el), Ax = Math.sin(yaw) * ce, Ay = -Math.sin(el), Az = Math.cos(yaw) * ce;
  let Vx = -(-Ay) * Ax, Vy = -1 - (-Ay) * Ay, Vz = -(-Ay) * Az; { const l = Math.hypot(Vx, Vy, Vz) || 1; Vx /= l; Vy /= l; Vz /= l; } const Ux = Ay * Vz - Az * Vy, Uy = Az * Vx - Ax * Vz, Uz = Ax * Vy - Ay * Vx;
  const hl = 0.74 * r, Rm = 1.17 * r, H2 = hl * hl / (1 - (r / Rm) * (r / Rm)), rh = Rm * Rm / H2, e = 1 - rh, qa = 1 - e * Az * Az, cs = Math.cos(sp), sn = Math.sin(sp), K = [-0.5, -0.62, 0.6], TB = drumTables(), N1 = big ? Math.round(r * 0.5) : 9, N2 = Math.round(clamp(r * 0.62, 12, 34)), sr = Math.max(1.15, r * 0.036), rw = rip < 1.4 ? 1.9 * Math.exp(-rip * 3.2) : 0;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const px = i - R0, py = j - R0, a = px * Ax + py * Ay, qb = -e * a * Az, qc = px * px + py * py - e * a * a - Rm * Rm, ds = qb * qb - qa * qc; if (ds < 0) continue; const sq = Math.sqrt(ds), t1 = (sq - qb) / qa, t0 = (-sq - qb) / qa, ts = (hl - a) / Az, tb = (-hl - a) / Az, t = t1 < ts ? t1 : ts; if (t < t0 || t < tb) continue;
    const by = DRUM_BY[(j & 7) * 8 + (i & 7)], n = j * S + i; let T, v;
    if (t === ts) {          // the face
      const u0 = (px * Ux + py * Uy + t * Uz) / r, v0 = (px * Vx + py * Vy + t * Vz) / r, q = Math.sqrt(u0 * u0 + v0 * v0), u = u0 * cs + v0 * sn, w = v0 * cs - u0 * sn; T = C.hide; v = 4.5 + 0.9 * (v0 - u0 * 0.6) - dim; const ti = Math.min(DRUM_N - 1, (w * 0.5 + 0.5) * DRUM_N | 0) * DRUM_N + Math.min(DRUM_N - 1, (u * 0.5 + 0.5) * DRUM_N | 0), nn = TB.n[ti]; v += (big ? 1.3 : 0.7) * nn; if (big) v += 0.4 * TB.g[ti]; v -= q > 0.72 ? (q - 0.72) * 4.2 : 0; if (q < 0.17) v += 0.5;
      if (rw > 0.05) v += rw * Math.sin((q - rip * 1.5) * 17) * (q > 0.94 ? 0 : 1); const m = TB.m[ti]; if (lit > 0.02) { T = C.lit; v = 1.4 + 5.2 * lit - (q > 0.5 ? (q - 0.5) * 3.4 : 0) + 0.7 * nn + (rw > 0.05 ? rw * Math.sin((q - rip * 1.5) * 17) : 0); }
      if (m > 0) { if (lit > 0.02) { T = C.lit; v = 0.2 + 1.7 * lit - (m < 0.03 ? 0.3 : 0); if (lit < 0.35) { T = C.mark; v = 3.4; } } else { T = C.mark; v = 2.45 + 0.7 * (v0 - u0 * 0.6) + 0.7 * TB.k[ti] + (m < 1.1 / r ? 0.9 : 0) - dim * 0.4; } } else if (q > 0.795 && q < 0.85) { T = lit > 0.02 ? C.lit : C.mark; v = lit > 0.02 ? 1.6 * lit : 2.6; }
      if (q > 0.965) { T = C.gold; v = 2.2 + 2.4 * (v0 * 0.7 - u0 * 0.6) + 3 * lit - dim; } else if (q > 0.93) v -= 1.5;
    } else {          // the barrel
      const s = a + Az * t; let nx = px - s * Ax * e, ny = py - s * Ay * e, nz = t - s * Az * e; const l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l; const z = s / hl, ph = Math.atan2(px * Vx + py * Vy + t * Vz, px * Ux + py * Uy + t * Uz) - sp, k = Math.max(0, nx * K[0] + ny * K[1] + nz * K[2]), sh = Math.max(0, nx * -0.3 + ny * -0.62 + nz * 0.73), hot = Math.pow(sh, 22), f1 = ph / 6.28319 * N1, p1 = f1 - Math.floor(f1); T = C.lac; v = 1.1 + 4.1 * k + 2.6 * hot;
      if (big) v += (p1 < 0.09 ? -1.3 : p1 < 0.18 ? 0.55 : 0) + 0.7 * TB.b[((z * 0.5 + 0.5) * 63 | 0) * 256 + ((Math.floor(f1) * 37) & 255)];
      if (z > 0.68) { T = C.hide; v = 0.7 + 4.4 * k + 1.2 * hot + 0.7 * TB.b[((z * 0.5 + 0.5) * 63 | 0) * 256 + ((ph / 6.28319 * 256) & 255)]; if (z < 0.72) v -= 1.7; }
      for (const y of tiny ? [] : big ? [0.8, 0.93] : [0.86]) { const d = (z - y) * hl; if (d > sr || d < -sr) continue; const f = ph / 6.28319 * N2 + (y === 0.8 ? 0.5 : 0), x = (f - Math.floor(f) - 0.5) * 6.28319 * r / N2, q = x * x + d * d; if (q < sr * sr) { T = C.gold; v = 1.7 + 3.4 * k + (x < 0 && d < 0.4 ? 1.7 : -0.4); } else if (q < (sr + 1.1) * (sr + 1.1) && x > 0) v -= 1.4; }
      if (z > 0.4 && z < 0.5) { T = C.gold; v = 0.6 + 4.4 * k + 2.6 * hot; } else if (z > 0.37 && z < 0.53 && !tiny) v -= 1.5;
      if (z > -0.24 && z < 0.2) { const w = (z + 0.02) / 0.22, st = ph * r / (r * 0.17) + w * 1.7, f = st - Math.floor(st); T = C.red; v = 0.7 + 3.9 * k * (1 - 0.35 * w * w) + (f < 0.24 ? -1.7 : f < 0.62 ? 0.7 : 0) - 1.2 * w * w; }
      { const ed = 1 - nz, W = Math.max(0, 0.86 * nx - 0.42 * ny) * (ed - 0.3) * 4.6; if (W > 2.25 && k < 0.42) { T = C.cold; v = 1.6 + (W - 2.25) * 3.6 + (z > -0.24 && z < 0.2 ? -0.7 : 0) + (big && p1 < 0.09 ? -1.6 : 0); } else if (W > 1.1 && k < 0.42) v = Math.min(v, 1.7); const G = gk * Math.max(0, ed - 0.52) * Math.max(0, -0.72 * nx - 0.5 * ny + 0.2) * 6.5; if (G > 1.5) { T = C.gold; v = 0.8 + G; } } v -= dim * 0.8; if (lit > 0.02 && z > 0.3) { const G = lit * (z - 0.3) * 6; if (G > 1) { T = C.gold; v = Math.max(v, 0.6 + G); } }
    }
    v += 0.24 + by * 0.52; P[n] = T[v <= 0 ? 0 : v >= T.length - 1 ? T.length - 1 : v | 0];
  }
  const ink = C.line, add = []; for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) { const n = j * S + i; if (!P[n] && (P[n - 1] || P[n + 1] || P[n - S] || P[n + S])) add.push(n); } for (const n of add) P[n] = ink; g.putImageData(D.im, 0, 0); c.mid = R0; return c;
}
// ================================================================ the storm
// Cloud here is round pieces on round pieces, and every one of them has a crisp edge on top and sinks into the one behind it further down (that's what makes it cloud and not a heap of stones). It's worked out once as how far out it stands and which way it faces, and then lit as often as it's needed: once as it always is, and once more for every drum, from inside, with the lightning in it.
const DRUM_VIO = arRamp(['#0a0911', '#12111c', '#1b1929', '#262338', '#322e48', '#403b5a', '#524b6c', '#686080', '#847a96', '#a396ac', '#c5b8c4', '#e8dcda']), DRUM_GLD = arRamp(['#251720', '#43261e', '#6c3c1c', '#9c5a1a', '#cc821f', '#f0ae34', '#ffd35e', '#ffeda6', '#ffffff']);
function drumRelief(w, h, x0, y0) { const n = w * h, f = () => new Float32Array(n); return { w, h, x0, y0, z: f().fill(-1e9), bx: f(), by: f(), bz: f(), nx: f(), ny: f(), nz: f(), g: new Uint8Array(n) }; }
// one piece. pn which way the big shape it sits on faces there (null: it IS the big shape). up -1: it hangs down
function drumLobe(Q, cx, cy, cz, rx, ry, g, pn, up = 1) {
  const { w, h, z, nx, ny, nz, bx, by, bz } = Q; cx -= Q.x0; cy -= Q.y0; for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(h - 1, cy + ry); y++) for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(w - 1, cx + rx); x++) {
    const u = (x - cx) / rx, v = (y - cy) / ry * up, d = 1 - u * u - v * v; if (d <= 0) continue; const s = Math.sqrt(d), Z = cz + ry * (0.8 * s - (v > 0 ? 0.6 * v : 0)), n = y * w + x, old = z[n]; if (Z <= old) continue; const k = pn ? clamp(0.86 - v * 1.05, 0, 1) : 1, on = old > -1e8; let a = pn ? pn[0] : u, b = pn ? pn[1] : v * up, c = pn ? pn[2] : s; if (pn && on && old > cz - ry * 1.4) { a = nx[n]; b = ny[n]; c = nz[n]; } nx[n] = a + (u - a) * k; ny[n] = b + (v * up - b) * k; nz[n] = c + (s - c) * k; z[n] = Z; if (!pn) { bx[n] = u; by[n] = v * up; bz[n] = s; } else if (!on || old <= cz - ry * 1.4) { bx[n] = pn[0]; by[n] = pn[1]; bz[n] = pn[2]; } Q.g[n] = g;
  }
}
// a big round piece and everything that's boiling out of it. n how many sizes smaller it goes
function drumBoil(Q, cx, cy, cz, rx, ry, g, sd, n, o = {}) {
  const up = o.up || 1, L = []; drumLobe(Q, cx, cy, cz, rx, ry, g, o.pn || null, up); if (n <= 0 || ry < 3) return; const m = o.pn ? 6 : Math.round(9 + rx / ry * 3); for (let i = 0; i < m; i++) {
    if (o.calm && i >= m * 0.68 && (i & 1 || !o.pn)) continue; const H = j => hash2(i, j, sd), rim = i < m * 0.68, a = rim ? -Math.PI * (-0.06 + 1.12 * (i + 0.5 + 0.8 * (H(1) - 0.5)) / (m * 0.68)) : -Math.PI * H(1) * 1.2, k = rim ? 0.7 + 0.24 * H(2) : 0.1 + 0.46 * H(2), r = ry * (rim ? 0.24 + 0.24 * H(3) * H(4) * 1.6 : 0.34 + 0.2 * H(3)); L.push([Math.cos(a) * k, Math.sin(a) * k, r, i]);
  }
  L.sort((p, q) => p[1] - q[1]); for (const [u, v, r, i] of L) { const s = Math.sqrt(Math.max(0, 1 - u * u - v * v)), own = [u, v * up, s], pn = o.pn ? own.map((q, j) => q * 0.5 + o.pn[j] * 0.5) : own; drumBoil(Q, cx + u * rx, cy + v * ry * up, cz + ry * 0.72 * s + r * 0.12 + v * ry * 0.1, r * (1.05 + 0.4 * hash2(i, 7, sd)), r, g, sd * 3 + i * 17 + 5, n - 1, { pn, up, calm: o.calm }); }
}
// one tower: P [[x, y, how big round, how near, how much wider than high], ...] from its top down
const drumTower = (Q, P, g, sd, o = {}) => P.forEach(([x, y, r, z = 0, wd = 1.12], i) => drumBoil(Q, x, y, z, r * wd, r, g, sd + i * 41, o.n ?? 2, { up: o.up, calm: o.calm }));
// as it always is: dull violet light from the upper left, gold from the gap at the edge of the world, and a bit of gold inside. o.core [[x, y, z, how far it goes, how strong]] · o.v
function drumLight(Q, c, o = {}) {
  const { w, h, z, nx, ny, nz, x0, y0 } = Q, G = o.gap || DRUM_GAP, VN = DRUM_VIO.length - 1, GN = DRUM_GLD.length - 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i; if (z[n] < -1e8) continue; const X = i + x0, Y = j + y0, fr = Q.g[n], dk = o.far ? o.far[fr] || 0 : 0; let oc = 0; for (const [a, b, q] of [[-2, 0, 0.7], [2, 0, 0.7], [0, -3, 1], [-5, -3, 0.8], [5, -3, 0.8], [0, -8, 1], [0, 3, 0.4]]) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= w || J >= h) continue; const d = z[J * w + I] - z[n]; if (d > 1.5) oc += q * Math.min(1, d / 12); }
    const l = Math.max(0, (nx[n] * -0.44 + ny[n] * -0.72 + nz[n] * 0.4) * 0.56 + (Q.bx[n] * -0.5 + Q.by[n] * -0.7 + Q.bz[n] * 0.36) * 0.5); let v = (o.base ?? 1.3) + (o.gain ?? 7) * Math.pow(l, 1.25) - 0.7 * oc + (o.v || 0) + dk;
    const dx = o.back ? 0 : G[0] - X, dy = o.back ? -1 : G[1] - Y, D = o.back ? 1 : Math.hypot(dx, dy) || 1, f = Math.max(0, (nx[n] * dx + ny[n] * dy) / D), fm = Math.max(0, (Q.bx[n] * dx + Q.by[n] * dy) / D), e = 1 - Q.bz[n]; let g = (o.gold ?? 1) * (9.5 * Math.pow(fm * (fr === 3 ? 0.92 : 0.62 + 0.38 * f), 1.7) * (0.1 + 0.9 * e) * (o.back ? o.back * Math.exp(-Math.abs(G[0] - X - (o.lean || 0)) / (o.wide || 150)) * 1.25 : Math.exp(-D / (o.reach || 170)) * 1.9) - 0.4 * oc) * (fr === 3 ? 0.5 * e : 1); for (const [cx, cy, cz, r, a] of o.core || []) { const ax = cx - X, ay = cy - Y, az = cz - z[n], q = Math.sqrt(ax * ax + ay * ay + az * az * 0.5) || 1; g = Math.max(g, a * 7 * Math.exp(-q / r) * (0.62 + 0.4 * Math.max(0, (nx[n] * ax + ny[n] * ay) / q))); }
    if (o.soft) v = o.soft[0] + (v - o.soft[0]) * o.soft[1]; const by = bayer(X & 7, Y & 7) * 0.62 + 0.19; if (g > 1.7 && g > v * 0.62) c.put(X, Y, DRUM_GLD[clamp(Math.floor(g + by), 0, GN)]); else c.put(X, Y, DRUM_VIO[clamp(Math.floor(v + by), 0, VN)]);
  }
}
// with the lightning in it: only what's lit goes into c. at [x, y, z] where it is, r how far it goes, a how strong. B what it looks like without it: only what gets brighter is put in. The cracks between the round pieces glow the most, and their edges on the side it's on
const DRUM_FR = arRamp(['#574a68', '#7c5c70', '#b07a58', '#e29c38', '#ffc646', '#ffe68e', '#fffadc', '#ffffff']), drumLum = c => (c & 255) * 0.3 + (c >> 8 & 255) * 0.59 + (c >> 16 & 255) * 0.11, drumMix = (a, b, k) => { const f = s => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * k); return (0xff000000 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; };
function drumFlash(Q, c, at, r, a, B) {
  const { w, h, z, nx, ny, nz, x0, y0 } = Q, GN = DRUM_FR.length - 1, W2 = 2.3 * r; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i, X = i + x0, Y = j + y0, ax = at[0] - X, ay = at[1] - Y; if (z[n] < -1e8 || Math.abs(ax) > W2 || Math.abs(ay) > W2) continue; let rec = 0; for (const [p, q, m] of [[-3, 0, 1], [3, 0, 1], [0, -4, 1.3], [0, 4, 0.7], [-8, -3, 0.8], [8, -3, 0.8]]) { const I = i + p, J = j + q; if (I < 0 || J < 0 || I >= w || J >= h) continue; const d = z[J * w + I] - z[n]; if (d > 0.6) rec += m * Math.min(1, d / 9); }
    const q = Math.sqrt(ax * ax + ay * ay * 1.15), k = Math.max(0, (nx[n] * ax + ny[n] * ay) / (q || 1)), ed = 1 - Math.max(0, nz[n]), g = a * 8.4 * Math.exp(-Math.pow(q / r, 1.5)) * (0.34 + 0.5 * k * (0.4 + ed) + 0.36 * Math.min(1.6, rec) + 0.16 * ed) - 0.35; if (g < 0.25) continue; const gi = Math.floor(g + bayer(X & 7, Y & 7) * 0.7 + 0.1), o = B ? B.get(X, Y) : 0; if (gi < 2 && o) { c.put(X, Y, drumMix(o, DRUM_FR[3], gi < 1 ? (g < 0.5 ? 0.12 : 0.2) : 0.34)); continue; } const col = DRUM_FR[clamp(gi, 0, GN)]; if (o && drumLum(col) <= drumLum(o)) continue; c.put(X, Y, col);
  }
}
// the sky behind it all: a lid of dark cloud, and under it the gap where the day's last light still comes through
function drumSky(c, o = {}) {
  const [gx, gy] = o.gap || DRUM_GAP, hz = DRUM_HZ, sd = o.seed || 700; for (let y = -8; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) {
    const dx = (x - gx) / 190, dy = (y - gy) / (y < gy ? 44 : 30), q = Math.exp(-(dx * dx + dy * dy)), st = arN(x / 90 + y / 40, y / 5.5, sd), t = arN(x / 38, y / 3.4, sd + 1), g = 7.6 * q - 1.6 * smooth(clamp((st - 0.5) * 5, 0, 1)) - 0.9 * smooth(clamp((t - 0.58) * 7, 0, 1)); const by = bayer(x & 7, y & 7) * 0.8 + 0.1;
    if (g > 1.6) c.put(x, y, DRUM_GLD[clamp(Math.floor(g + by), 0, 7)]); else c.put(x, y, DRUM_VIO[clamp(Math.floor(2.2 + 2.6 * q + 1.5 * (arN2(x / 70, y / 26, sd + 2) - 0.5) + by), 0, 6)]);
  }
}
// a row of cloud, as wide as the stage and the same at both ends, so it can go round. y0 how far over its foot it starts
const DRUM_W = AW + 16;
function drumRow(h, L, seed, o = {}) {
  const hd = o.head || 0, Q = drumRelief(DRUM_W, h, 0, -hd); L.forEach(([y, r, st = 1.5, wd = 1.9], m) => { const n = Math.round(DRUM_W / (r * st)), P = []; for (let i = 0; i < n; i++) { const H = j => hash2(i, j, seed + m * 13), q = r * (0.55 + 0.75 * H(2)); P.push([(i + 0.5 + 0.8 * (H(1) - 0.5)) * DRUM_W / n, y + r - q * 0.8 + r * 0.4 * H(3), q, y * 1.4 + 6 * H(4), wd * (0.8 + 0.5 * H(5))]); } P.sort((a, b) => a[1] - b[1]); for (const d of [-DRUM_W, 0, DRUM_W]) drumTower(Q, P.map(p => [p[0] + d, ...p.slice(1)]).filter(p => p[0] > -p[2] * 3 && p[0] < DRUM_W + p[2] * 3), 0, seed + m * 31, { n: o.n ?? 2, calm: o.calm }); });
  const c = arPaint(DRUM_W, h, 0, hd); if (o.fill) { const [y, v0, v1] = o.fill; for (let Y = y; Y < h - hd; Y++) for (let x = 0; x < DRUM_W; x++) c.put(x, Y, DRUM_VIO[clamp(Math.floor(lerp(v0, v1, (Y - y) / (h - hd - y)) + bayer(x & 7, Y & 7) * 0.5 + 0.25), 0, 11)]); } drumLight(Q, c, Object.assign({ back: 1 }, o)); if (o.out) { o.out.Q = Q; o.out.c = c; } return c.done();
}
// his hoop. It's opened out, and goes all the way round where you're standing: from the near drum to the edge of the world and back on the other side. DRUM_HOOP [x, y, how thick], cut where the drums are, so cloud and drums can come in between
const DRUM_HOOP = [[720, 352, 11], [640, 294, 9.4], [560, 249, 7.6], [480, 215, 5.6], [400, 192.5, 4.4], [360, 180, 3.3], [328, 170.5, 2.6], [302, 164, 2.1], [282, 158.7, 1.8], [262, 153.4, 1.5], [246, 149.8, 1.3], [206, 147, 1.2], [160, 148, 1.3], [96, 153, 1.7], [30, 161, 2.4], [-30, 172, 3.2]];
// its pieces, nearest first: [from x, to x, and the picture's corner and size]. Each is drawn after the cloud in front of the drum behind it. DRUM_HP how many steps till its rope is where it was
const DRUM_HB = [[626, 650, 620, 276, 30, 50], [442, 520, 438, 194, 86, 50], [357, 402, 354, 172, 52, 28], [301, 330, 299, 158, 34, 18], [260, 284, 258, 148, 28, 16], [-10, 247, -10, 142, 260, 34]], DRUM_HP = 4;
function drumHoop(c, x0, x1, ph = 0) {
  const P = DRUM_HOOP, R = DRUM_R.gold, W = DRUM_R.red; let run = ph; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)], L = Math.hypot(d[0] - b[0], d[1] - b[1]), n = Math.ceil(L * 2.2); let ox = 0, oy = 0; for (let j = 0; j <= n; j++) {
    const u = j / n, f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u), x = f(0), y = f(1), th = lerp(b[2], d[2], u); if (j) run += Math.hypot(x - ox, y - oy) / th; ox = x; oy = y; if (x < x0 || x > x1) continue; const q = run % 9, rope = q < 2.6, h = Math.max(0.6, th / 2); for (let m = -Math.ceil(h * 1.2); m <= Math.ceil(h * 1.2); m++) { const w = m / h; if (Math.abs(w) > (rope ? 1.2 : 1)) continue; const v = rope ? 2.6 - 2 * w + (((run * 3.2 + w * 1.2) % 1 + 1) % 1 < 0.3 ? -1.6 : 0) : 3.5 - 2.4 * w + (Math.abs(w + 0.45) < 0.24 ? 1.6 : 0) - (w > 0.6 ? 1 : 0); c.put(Math.round(x), Math.round(y + m), arPick(rope ? W : R, v, Math.round(x), Math.round(y + m))); }
  } }
}
// where a drum is on its way round: 0 to 4 the five places, -1 off to the right past you, 5 and 6 out to the left on the horizon. -> [x, y, how big round]
const DRUM_WAY = [[770, 392, 92], ...DRUM_AT, [130, 150, 10.5], [-40, 175, 14]];
function drumAt(p) { const P = DRUM_WAY, q = clamp(p + 1, 0, P.length - 1.0001), i = q | 0, u = q - i, a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; return [0, 1, 2].map(k => u < 1e-6 ? b[k] : 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u)); }
// how the face is turned, how dark it is and how much gold there is on it, there
const drumLook = p => { const q = clamp(p, 0, 4), i = Math.min(3, q | 0), u = q - i, f = A => lerp(A[i], A[i + 1], u); return { yaw: f([-0.5, -0.4, -0.3, -0.22, -0.16]), el: 0.12, dim: f([0, 0.1, 0.25, 0.4, 0.5]), gold: f([0.5, 0.8, 1, 1.1, 1.1]) }; };
// the pictures of a drum: at rest, just hit (lit from inside, the skin going up and down), and still ringing. [lit, seconds since the hit]
const DRUM_HITS = [[1, 0.02], [0.95, 0.07], [0.8, 0.13], [0.6, 0.2], [0.4, 0.28], [0.24, 0.38]], DRUM_RING = [[0.16, 0.2], [0.13, 0.31], [0.16, 0.42]];
// ---------------------------------------------------------------- the lightning inside the cloud. For each sky and each drum: [x, y, z, how far it goes, how strong], in the tower over it. The picture of it goes 2.3 times that far each way
const DRUM_FL = [[[566, 96, 26, 58, 1.1], [500, 118, 26, 38, 1.05], [376, 112, -46, 26, 1.1], [286, 18, -60, 40, 0.9], [176, 134, -30, 24, 1]], [[560, 84, 26, 58, 1.1], [452, 116, 0, 36, 1.05], [352, 116, -46, 24, 1.1], [250, 20, -60, 40, 0.9], [150, 120, 10, 34, 1]]];
const drumFBox = ([x, y, , r]) => { const x0 = Math.max(-8, Math.round(x - r * 2.3)), y0 = Math.max(-8, Math.round(y - r * 2.3)); return [x0, y0, Math.min(AW + 8, Math.round(x + r * 2.3)) - x0, Math.min(190, Math.round(y + r * 2.3)) - y0]; };
// the rows of cloud: name, y, how much of it's over that, how far it goes from side to side by itself, how far it moves when the storm turns. DRUM_BY_ROW: the one in front of each drum
const DRUM_ROWS = [['r6', 146, 8, 1.5, 90], ['r5', 158, 12, 2, 120], ['r4', 171, 16, 3, 170], ['r3', 191, 24, 4, 240], ['r2', 222, 34, 5, 330], ['floor', 244, 40, 0, 0]], DRUM_OF = [5, 4, 3, 2, 1];
const drumGBox = k => { const [x, y, r] = DRUM_AT[k], w = Math.round(r * (k ? 2.6 : 3)); return [x - w - (k ? 0 : 40), Math.round(y - r * (k ? 2 : 1.7)), 2 * w + (k ? 0 : 20), Math.round(r * (k ? 3.6 : 3.3))]; };
// a crest of cloud with the thunder running along under it: DRUM_CR how wide they come. A burst where it gets to you
const DRUM_CR = [14, 22, 34, 52, 78, 112];
// a ragged foot: it goes over into the cloud it's on. d how deep that goes
const drumFrayed = (c, W, h, d, sd) => { for (let x = 0; x < W; x++) { const e = d * (0.35 + 0.9 * arN(x / 9, 3, sd) + 0.35 * hash2(x >> 1, 7, sd)); for (let y = Math.max(0, Math.floor(h - d * 2)); y < h; y++) { const g = (h - y) / Math.max(1, e), i = y * W + x; if (g < 1.6 && bayer(x & 7, y & 7) > (g - 0.35) / 1.1) c.P[i] = 0; else if (c.P[i]) { const f = clamp((h - y) / (d * 1.9), 0, 1), p = c.P[i], hot = (p & 255) > (p >> 16 & 255) + 14, q = DRUM_GLD[clamp(Math.round(f * 6.5 + DRUM_BY[(y & 7) << 3 | x & 7] - 0.9), 0, 8)]; c.P[i] = !hot && drumLum(p) < 190 ? drumMix(p, DRUM_FOOT, 0.85 * (1 - f)) : drumLum(p) > drumLum(q) ? q : p; } } } }, DRUM_FOOT = PK('#262040');          // (its light goes from gold down to brown there: a white foot full of holes leaves a row of white dots)
// s 0..1: how far it's gone down into the cloud again, hot: with the lightning under it
function drumCrest(w, seed, hot, s = 0) {
  const H0 = Math.round(w * 0.62), h = Math.max(5, Math.round(H0 * (1 - 0.8 * s))), W = Math.round(w * 1.3), Q = drumRelief(W, h, 0, 0), c = arPaint(W, h, 0, 0), L = []; for (let i = 0; i < 7; i++) { const H = j => hash2(i, j, seed), u = (i + 0.5) / 7 * 2 - 1, r = w * (0.17 + 0.06 * H(1)) * (1.15 - 0.55 * u * u); L.push([W / 2 + u * w * 0.46, H0 - 1 - r * 0.35 - w * 0.2 * (1 - u * u) - w * 0.05 * H(2), r, 6 * H(3) + 8 * (1 - Math.abs(u)), 1.15]); }
  L.sort((a, b) => a[1] - b[1]); drumTower(Q, L, 0, seed, { n: w > 40 ? 2 : 1 }); drumLight(Q, c, { gold: 0, v: hot ? 0.3 : -0.1 - 1.7 * s }); if (hot) { drumFlash(Q, c, [W * 0.5, H0 * 1.02], w * 0.24, 1.5, c); for (const e of [-1, 1]) drumFlash(Q, c, [W * (0.5 + 0.27 * e), H0 * 0.96], w * 0.12, 1.25, c); } drumFrayed(c, W, h, Math.min(9, h * 0.3), seed); return c.done();
}
// the cloud that's thrown up where it gets to somebody. st 0 just out, 1 as big as it gets, 2 torn apart
const DRUM_BW = 150, DRUM_BH = 128;
function drumBurst(st0, seed) {
  const st = Math.min(1, st0), Q = drumRelief(DRUM_BW, DRUM_BH, 0, 0), c = arPaint(DRUM_BW, DRUM_BH, 0, 0), cx = DRUM_BW / 2, cy = DRUM_BH - 16, L = [], far = [34, 62][st] * (st0 > 1 ? 1.14 : 1), big = [15, 13][st] * (st0 > 1 ? 1.1 : 1), n = [11, 15][st]; for (let i = 0; i < n; i++) { const H = j => hash2(i, j, seed), a = -Math.PI * (0.04 + 0.92 * (i + 0.5 + 0.7 * (H(1) - 0.5)) / n), up = 0.62 + 0.5 * Math.sin(-a), R = far * up * (0.75 + 0.4 * H(2)), m = 4; for (let j = 0; j < m; j++) { const f = (j + 0.6) / m; L.push([cx + Math.cos(a) * R * f * 0.95, cy + Math.sin(a) * R * f, big * (1.1 - 0.62 * f) * (0.75 + 0.5 * H(10 + j)), 14 * (1 - f) + 6 * H(20 + j), 1.08]); } }
  if (st < 2) L.push([cx, cy - 4, big * 1.6, 12, 1.5]); L.sort((a, b) => a[1] - b[1]); drumTower(Q, L, 0, seed, { n: 1 }); drumLight(Q, c, { gold: 0, v: [1.2, 0.9, 0.4][st0] }); drumFlash(Q, c, [cx, cy - [2, 8, 14][st0]], [23, 27, 24][st0], [2.1, 1.45, 0.8][st0], c);
  // (torn: the middle goes first, and what's left hangs in rags)
  if (st0 > 1) for (let y = 0; y < DRUM_BH; y++) for (let x = 0; x < DRUM_BW; x++) { const q = Math.hypot(x - cx, (y - cy) * 1.1) / 74, h = arN2(x / 15 + 3, y / 10, seed + 5) + 0.42 * (q - 0.55) - 0.1 * (bayer(x & 7, y & 7) - 0.5); if (h < 0.5) c.P[y * DRUM_BW + x] = 0; }
  drumFrayed(c, DRUM_BW, DRUM_BH, 13, seed); return c.done();
}
// THE BIGGEST ONE: what's been under the cloud you're standing on all along. The head of it, from where you see everything else (a real circle lying flat: DRUM_BIG its middle and how big, in the same world the ground's in). lit: struck
const DRUM_BIG = { yh: 146, h: 100, f: 400, z: 229, r: 215, y0: 232 }, DRUM_HID = arRamp(['#17101c', '#2a1b26', '#422c30', '#5e423a', '#7c5a46', '#9c7654', '#c09a6a', '#e4c890']), DRUM_HMK = arRamp(['#16070f', '#2c0b17', '#471320', '#641d29', '#842d34']);
const drumFlat = (x, y) => { const d = Math.max(1, y - DRUM_BIG.yh), X = (x - 320) * DRUM_BIG.h / d, Z = DRUM_BIG.f * DRUM_BIG.h / d; return [X / DRUM_BIG.r, (Z - DRUM_BIG.z) / DRUM_BIG.r]; };
function drumSkin(lit) {
  const y0 = DRUM_BIG.y0, H = AH + 8 - y0, c = arPaint(DRUM_W, H, 8, -y0), LG = arRamp(DRUM_R.litx || ['#6a2c10', '#b05c14', '#e8961e', '#ffc648', '#ffe68e', '#fffadc', '#ffffff']); for (let y = y0; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) {
    const [u, v] = drumFlat(x, y), q = Math.hypot(u, v), rag = 0.05 * (arN2(x / 17, y / 7, 1411) - 0.45); if (q + rag > 1.012) continue; const X = u * DRUM_BIG.r, Z = v * DRUM_BIG.r, by = bayer(x & 7, y & 7) * 0.62 + 0.19, a = Math.atan2(v, u), n = arN2(X / 26 + 9, Z / 26 + 9, 1421) - 0.5, far = clamp((302 - y) / 66, 0, 1), side = clamp((Math.abs(x - 320) - 150) / 190, 0, 1);
    let T = DRUM_HID, w = 2.5 + 2.3 * far * far - 0.9 * side + 1.7 * n + 0.8 * (hash2(Math.round(a * 60), Math.round(q * 30), 1431) - 0.5) + 0.35 * Math.sin(q * 60); if (q > 0.72) w -= (q - 0.72) * 3; const m = drumMark(u * 1.02, -v * 1.02);
    if (m > 0) { T = DRUM_HMK; w = 1.7 + 1.5 * far + 1.4 * n + (m < 0.016 ? 1 : 0) - 0.4 * side; } else if (q > 0.795 && q < 0.85) { T = DRUM_HMK; w = 1.5 + 1.5 * far + n; }
    if (lit > 0) { const d = Math.hypot(X - 8, Z - 40) / DRUM_BIG.r, g = lit * (7.4 - 5.6 * d) + n; if (m > 0 || (q > 0.795 && q < 0.85)) { T = LG; w = g * 0.36 - 0.3; } else { T = LG; w = g; } if (w < 0.1) { T = DRUM_HID; w = Math.max(w, 0) + 4; } }
    // the nails round the edge, and the rope that's behind them
    { const k = 74, f = (a / 6.28319 + 1) * k, i = Math.round(f), an = i / k * 6.28319, dx = (Math.cos(an) * 0.925 - u) * DRUM_BIG.r, dz = (Math.sin(an) * 0.925 - v) * DRUM_BIG.r, e = Math.hypot(dx, dz); if (e < 4.6) { T = DRUM_GLD; w = 1.4 + 2 * far + (dx > 0 ? 1.4 : -0.3) + (dz < 0 ? 0.9 : 0) - side + 3 * lit; } else if (e < 6.6 && dx < 0) w -= 1.6; }
    if (q > 0.965) { const st = a * 60 + (q - 0.965) * 30, f = st - Math.floor(st); T = DRUM_R.red; w = 1 + 2 * far - side + (f < 0.25 ? -1.3 : f < 0.6 ? 0.9 : 0) + 2 * lit; } else if (q > 0.945) w -= 1.5; if (q + rag > 0.975) w -= 1.6;
    c.put(x, y, T[clamp(Math.floor(w + by), 0, T.length - 1)]);
  } return c.done();
}
// the cloud blown off it, k 0..1: from where he came down (x, y) outward. What's left at the edge is torn
function drumBare(q, k, lit, x = 326, y = 296) {
  const P = FIELDS.ardrums.parts; if (!P.skin || k <= 0) return; const L = lit < 0.12 ? '' : lit < 0.5 ? 1 : lit < 0.82 ? 2 : 3, put = () => q.drawImage(P['skin' + L], -8, DRUM_BIG.y0); if (k >= 1) { put(); return; }
  q.save(); q.beginPath(); const n = 72, R = 24 + 460 * Math.pow(k, 0.8); for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, j = R * (0.86 + 0.2 * hash2(i % n, 1, 1441) + 0.1 * hash2((i % n) >> 2, 2, 1441)), X = Math.round(x + Math.cos(a) * j), Y = Math.round(y + Math.sin(a) * j * 0.34); if (i) q.lineTo(X, Y); else q.moveTo(X, Y); } q.clip(); put(); q.restore();
}
// over the top of the storm, where the sun still gets to. Its foot lies over the lid
const DRUM_HI = 480;
function drumHigh() {
  const h = DRUM_HI, c = arPaint(DRUM_W, h, 0, 0), R = arRamp(['#12102c', '#1b1840', '#2a2258', '#432e70', '#693f7c', '#97547c', '#c66e72', '#ea9468', '#fdc078', '#ffe2a2', '#fff6d6']), y1 = h - 104; for (let y = 0; y < h; y++) for (let x = 0; x < DRUM_W; x++) {
    const k = clamp(y / y1, 0, 1), d = Math.hypot((x - 330) / 330, (y - y1) / 150), st = arN2(x / 90 + 4, y / 5.5, 1511) - 0.5, thin = Math.max(0, st - 0.06) * 7 * smooth(clamp((k - 0.28) / 0.4, 0, 1)); let v = 8.3 * Math.pow(k, 1.35) + 2.1 * Math.max(0, 1 - d) + thin; const by = bayer(x & 7, y & 7) * 0.86 + 0.07; if (k < 0.42 && hash2(x, y, 1521) > 0.9972 + 0.002 * k) v = hash2(x, y, 1522) > 0.7 ? 9.6 : 6.4; c.put(x, y, R[clamp(Math.floor(v + by), 0, 10)]);
  }
  const cv = c.done(), g = cv.getContext('2d'); [[y1 - 6, 40, [[6, 7, 1.2, 2.6], [14, 9, 1.2, 2.6]], 1531, { head: 12, fill: [14, 5.4, 4.6], back: 2, v: 2.2, n: 1, wide: 260, gap: [330, 0] }], [y1 + 14, 60, [[8, 13, 1.3, 2.4], [24, 17, 1.3, 2.4]], 1541, { head: 20, fill: [24, 4.6, 3.6], back: 1.8, v: 1.3, n: 1, wide: 240, gap: [330, 0] }], [y1 + 44, 110, [[10, 25, 1.4, 2.1], [40, 32, 1.4, 2.1]], 1551, { head: 34, fill: [40, 3.4, 0], back: 1.5, v: 0.3, wide: 220, gap: [330, 0] }]].forEach(([y, H, L, sd, o]) => g.drawImage(drumRow(H, L, sd, o), 0, y - o.head));
  // (and down into the dark)
  const F0 = 58, im = g.getImageData(0, h - F0, DRUM_W, F0), d = im.data, bags = Array.from({ length: 34 }, (_, i) => { const q = j => hash2(i, j, 1561); return [i * 20 + 14 * (q(1) - 0.5), F0 - 26 + 8 * q(2), 11 + 9 * q(3)]; }), DK = ['#07060d', '#100e1a', '#1a1728', '#262238'].map(hexRGB); for (let y = 0; y < F0; y++) for (let x = 0; x < DRUM_W; x++) {
    const i = (y * DRUM_W + x) * 4; let v = -1; for (const [bx, by, br] of bags) { const X = (x - bx) / br, Y = (y - by) / br, e = X * X + Y * Y; if (e < 1) v = Math.max(v, 1.7 - 1.9 * Y - 0.7 * e); } const inn = y < F0 - 32 || v > -1; if (!inn) { d[i + 3] = 0; continue; } const by8 = bayer(x & 7, y & 7); if (by8 < (y - 4) / 24) { const c = DK[clamp(Math.floor((v > -1 ? v : 1.4) + by8 * 0.8), 0, 3)]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
  } g.putImageData(im, 0, h - F0); return cv;
}
// the lid: cloud hanging down in round bags from over the top of the picture
const drumLid = (Q, seed, y = -16) => { const P = []; for (let i = 0; i < 22; i++) { const H = j => hash2(i, j, seed); P.push([-14 + i * 31 + 16 * (H(1) - 0.5), y + 10 * H(3), 17 + 20 * H(2), -90 + 6 * H(4), 1.25]); } drumTower(Q, P, 3, seed, { up: -1, n: 1 }); };
{
  const GOLD = [255, 206, 122];
  // the first sky: a tower to the left, one behind the near drum, and small ones a long way off. [far or near, how big its bumps are, seed, what it's made of]
  const SKY1 = [
    [2, 8, 811, [[372, 90, 15], [356, 106, 16, 4], [392, 108, 16, 4], [374, 126, 21, 8], [344, 136, 15, 10], [408, 138, 18, 10], [440, 146, 14, 9]]], [2, 6, 821, [[196, 130, 10], [184, 142, 12, 4], [212, 146, 9, 5], [166, 148, 12, 4]]],
    [1, 19, 831, [[52, 20, 40], [100, 46, 32, 10], [16, 66, 46, 6], [78, 92, 46, 18], [134, 104, 25, 14], [2, 124, 50, 20], [52, 148, 46, 28], [116, 148, 34, 26], [160, 156, 19, 24]]], [1, 19, 841, [[604, 12, 46], [548, 40, 36, 8], [636, 74, 50, 12], [570, 92, 46, 18], [508, 104, 28, 14], [476, 136, 23, 18], [618, 146, 56, 28], [544, 152, 44, 30], [494, 162, 25, 28]]],
  ];
  const sky = (T, o) => { const c = arPaint(AW + 16, AH + 16, 8, 8), Q = drumRelief(AW + 16, 200, -8, -8); drumSky(c, o); drumLid(Q, o.seed + 60); for (const [g, b, sd, P] of T) { void b; drumTower(Q, P.map(p => [p[0], p[1], p[2], (p[3] || 0) + (g === 2 ? -60 : 0)]), g, sd); } drumLight(Q, c, Object.assign({ far: { 2: 0.8, 3: -1 } }, o)); return { c, Q }; };
  // the second one: the tall tower's on the left of the gap now, a flat one lies along the right
  const SKY2 = [
    [2, 8, 851, [[352, 96, 14], [338, 112, 15, 4], [368, 114, 14, 5], [352, 132, 20, 8], [322, 142, 13, 10], [384, 142, 16, 10]]], [2, 6, 861, [[232, 128, 9], [220, 140, 11, 4], [246, 144, 9, 5], [204, 148, 10, 4]]],
    [1, 19, 871, [[150, 14, 34], [118, 44, 38, 8], [176, 52, 28, 12], [84, 82, 46, 14], [146, 90, 40, 18], [30, 118, 50, 20], [98, 132, 44, 26], [164, 140, 30, 26], [10, 154, 46, 30], [200, 158, 16, 22]]], [1, 19, 881, [[640, 40, 44], [592, 74, 40, 10], [540, 96, 34, 14], [628, 112, 48, 20], [492, 112, 26, 16], [452, 126, 22, 18], [566, 140, 48, 28], [500, 150, 36, 28], [446, 158, 22, 26]]],
  ];
  FIELDS.ardrums = {
    name: 'The Top of the Storm', sun: { x: DRUM_GAP[0], y: DRUM_GAP[1] }, sunCol: GOLD, amb: [1, 1, 1], lights: [{ x: 300, y: 236, r: 330, col: [255, 196, 120], a: 0.22 }],
    paint(S) {
      const P = this.parts = {}, row = (n, h, L, sd, o) => { o.out = {}; P[n] = drumRow(h, L, sd, o); return o.out; }, lit = (n, Q, at, b, B) => { const c = arPaint(b[2], b[3], -b[0], -b[1]); drumFlash(Q, c, at, at[3], at[4], B); P[n] = c.done(); };
      [[SKY1, { seed: 701, core: [[86, 92, 10, 26, 0.8], [566, 92, 6, 30, 0.9], [374, 118, -50, 13, 0.7]] }], [SKY2, { seed: 731, core: [[120, 70, 10, 28, 0.8], [560, 100, 6, 28, 0.8], [352, 122, -50, 13, 0.7]] }]].forEach(([T, o], i) => { const s = sky(T, o); P['sky' + i] = s.c.done(); DRUM_FL[i].forEach((f, k) => lit('f' + i + k, s.Q, f, drumFBox(f), s.c)); });
      const RQ = [row('r6', 30, [[5, 3.6, 1.2, 2.8], [10, 5, 1.2, 2.8]], 891, { head: 8, fill: [10, 4.4, 3.4], back: 1.5, v: 1.2, n: 1, wide: 74 }), row('r5', 40, [[4, 6, 1.2, 2.6], [12, 8, 1.3, 2.6]], 901, { head: 12, fill: [12, 4, 3], back: 1.3, v: 0.8, n: 1, wide: 90 }), row('r4', 56, [[5, 10, 1.3, 2.4], [18, 13, 1.3, 2.4]], 911, { head: 16, fill: [18, 3.6, 3], back: 1.1, v: 0.45, n: 1, wide: 110 }), row('r3', 84, [[6, 16, 1.4, 2.2], [26, 20, 1.4, 2.1]], 921, { head: 24, fill: [28, 3.2, 2.6], back: 0.9, v: 0.1, wide: 120 }), row('r2', 110, [[7, 24, 1.5, 2], [36, 31, 1.5, 2]], 931, { head: 34, fill: [40, 2.8, 2.2], back: 0.6, v: -0.2, wide: 120 }),
        row('floor', 196, [[4, 18, 1.5, 2.4], [20, 23, 1.6, 2.8], [42, 29, 1.7, 3.2], [72, 37, 1.7, 3.4], [110, 48, 1.8, 3.4]], 941, { head: 40, fill: [24, 2, 1.4], gold: 0, v: -0.55, soft: [2.2, 0.6], calm: 1 })];
      // (the light on the cloud in front of each drum, where the rows are at first and where they are once the storm has turned)
      for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) { const R = DRUM_ROWS[DRUM_OF[k]], [x, y, w, h] = drumGBox(k), off = i ? R[4] : 0, X = ((DRUM_AT[k][0] + 8 - off) % DRUM_W + DRUM_W) % DRUM_W, x0 = X - (DRUM_AT[k][0] - x), c = arPaint(w, h, -x0, -(y - R[1])), r = DRUM_AT[k][2]; drumFlash(RQ[DRUM_OF[k]].Q, c, [X - (k ? 0 : 30), DRUM_AT[k][1] - R[1] - r * 0.25], r * (k ? 1.15 : 0.95), 1.15, RQ[DRUM_OF[k]].c); P['g' + i + k] = c.done(); }
      { const Q = drumRelief(200, 90, 0, 0), c = arPaint(200, 90, 0, 0); drumTower(Q, [[40, 44, 14, 0, 1.6], [150, 40, 18, 0, 1.6], [70, 50, 18, 10, 1.7], [120, 52, 21, 12, 1.7], [176, 54, 18, 14, 1.6], [96, 62, 14, 20, 2.2], [36, 60, 9, 16, 2.4], [150, 64, 15, 22, 2.2]], 0, 961, { n: 2 }); drumLight(Q, c, { back: 1, gold: 0, v: -0.3, soft: [2.6, 0.72] }); const cut = (y, x) => Math.min(1, (66 - y) / 16, x / 22); for (let y = 0; y < 90; y++) for (let x = 0; x < 200; x++) if (cut(y, x) < 1 && bayer(x & 7, y & 7) > cut(y, x)) c.P[y * 200 + x] = 0; P.foot = c.done(); const g = arPaint(200, 90, 0, 0); drumFlash(Q, g, [84, 26], 62, 1.2, c); for (let y = 0; y < 90; y++) for (let x = 0; x < 200; x++) if (cut(y, x) < 1 && bayer(x & 7, y & 7) > cut(y, x)) g.P[y * 200 + x] = 0; P.footg = g.done(); }
      DRUM_HB.forEach(([a, b, x, y, w, h], i) => { for (let j = 0; j < DRUM_HP; j++) { const c = arPaint(w, h, -x, -y); drumHoop(c, a, b, j * 9 / DRUM_HP); P['h' + i + j] = c.done(); } });
      DRUM_AT.forEach((p, i) => { const o = drumLook(i); P['d' + i] = drumPic(p[2], o); DRUM_HITS.forEach(([l, q], j) => { P['d' + i + 'h' + j] = drumPic(p[2], Object.assign({ lit: l, rip: q }, o)); }); DRUM_RING.forEach(([l, q], j) => { P['d' + i + 'r' + j] = drumPic(p[2], Object.assign({ lit: l, rip: q }, o)); }); });
      DRUM_CR.forEach((w, i) => { for (let j = 0; j < 2; j++) { P['c' + i + j] = drumCrest(w, 971 + i * 7 + j, true); for (let s = 0; s < 4; s++) P['v' + i + j + s] = drumCrest(w, 971 + i * 7 + j, false, s / 3.4); } });
      P.high = drumHigh(); P.skin = drumSkin(0); for (let i = 1; i < 4; i++) P['skin' + i] = drumSkin([0, 0.36, 0.68, 1][i]);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P['b' + i + j] = drumBurst(i, 1301 + 13 * j + i);
      // (a tower as dark as they come, for where one sky ends and the other one starts)
      { const Q = drumRelief(300, 200, 0, -8), c = arPaint(300, 200, 0, 8), T = []; for (let i = 0; i < 15; i++) { const H = j => hash2(i, j, 991), y = -6 + i * 13; T.push([150 + (H(1) - 0.5) * 70, y, 44 + 20 * H(2) + i * 1.6, i * 2, 1.2]); } drumTower(Q, T, 1, 991); drumLight(Q, c, { v: -0.5, gold: 0 }); P.join = c.done(); }
      S.bg = P.sky0; S.front = arPaint(AW + 16, AH + 16, 8, 8).done();
    },
  };
}
// ================================================================ all of it together. S: { off: how far the sky's gone (0 the first, 1 the second), rows: how far the rows have (0..1), hoop: how far the hoop's turned, D: the drums [{ p, spin, pic: which picture ('' at rest, 'h0'.., 'r0'..) or null (it's rolling), fl: how strong the lightning in the cloud over it is 0..1 }], sway: t }
const DRUM_OFF = AW + 16 + 120;          // (how far the sky goes: its own width and a bit of dark tower)
const drumLiveC = [];
function drumScene(q, S, more = {}) {
  const P = FIELDS.ardrums.parts; if (!P || !P.sky0) return; const t = S.sway || 0, at = more.at || (() => {}), X = Math.round(DRUM_OFF * S.off), half = S.off > 0.5 ? 1 : 0;
  if (S.off <= 0) q.drawImage(P.sky0, -8, -8); else if (S.off >= 1) q.drawImage(P.sky1, -8, -8); else { if (X < AW + 16) q.drawImage(P.sky0, -8 + X, -8); if (X > 120) q.drawImage(P.sky1, -8 + X - DRUM_OFF, -8); const jx = X - 60 - 150 - 8; q.drawImage(P.join, jx, -8); q.fillStyle = '#1b1929'; q.fillRect(jx + 40, 150, 220, 60); }
  const still = S.off <= 0 || S.off >= 1; if (still) for (const d of S.D) if (d.fl > 0) { const k = Math.round(d.p), b = drumFBox(DRUM_FL[half][k]); q.globalAlpha = d.fl; q.drawImage(P['f' + half + k], b[0], b[1]); q.globalAlpha = 1; } at('sky', q);
  const hoop = i => { const b = DRUM_HB[i], j = ((Math.floor(S.hoop * DRUM_HP) % DRUM_HP) + DRUM_HP) % DRUM_HP; q.drawImage(P['h' + i + j], b[2], b[3]); }, T = [153, 164, 179, 200, 236, 1e9], D = S.D.map((d, i) => { const [x, y, r] = drumAt(d.p); return { d, i, x, y, r }; }).sort((a, b) => a.y - b.y);
  const drums = i => { for (const o of D) if (o.y < T[i] && (i === 0 || o.y >= T[i - 1])) { const { d, x, y, r } = o, k = Math.round(d.p); if (d.hide) continue; let c; if (d.pic != null && Math.abs(d.p - k) < 1e-3 && k >= 0 && k < 5) c = P['d' + k + d.pic]; else c = drumLiveC[o.i] = drumPic(Math.round(r), Object.assign({ spin: d.spin || 0 }, drumLook(d.p)), drumLiveC[o.i]); const m = (c.width - 1) / 2; q.drawImage(c, Math.round(x) - m, Math.round(y - r * 1.02) - m); at('drum', q, o); } };
  DRUM_ROWS.forEach(([n, y, hd, sw, far], i) => {
    if (i) drums(i - 1); const o = ((Math.round(sw * Math.sin(t * 0.32 + i * 1.3) + far * S.rows) % DRUM_W) + DRUM_W) % DRUM_W; if (n === 'floor' && S.floor) { S.floor(q); } else { if (o > 0) q.drawImage(P[n], -8 + o - DRUM_W, y - hd); q.drawImage(P[n], -8 + o, y - hd); if (still) for (const d of S.D) if (d.fl > 0 && DRUM_OF[Math.round(d.p)] === i) { const k = Math.round(d.p), b = drumGBox(k); q.globalAlpha = d.fl; q.drawImage(P['g' + half + k], b[0] + Math.round(sw * Math.sin(t * 0.32 + i * 1.3)), b[1]); q.globalAlpha = 1; } }
    if (n === 'floor' && S.bare > 0) drumBare(q, S.bare, S.skinL || 0, S.bx, S.by); if (!S.noHoop) hoop(5 - i); at(n, q);
  });
  drums(5); if (!S.noFoot) { q.drawImage(P.foot, 466, 262); const d = S.D.find(d => Math.round(d.p) === 0 && d.fl > 0); if (d && still) { q.globalAlpha = d.fl; q.drawImage(P.footg, 466, 262); q.globalAlpha = 1; } } at('foot', q);
}
