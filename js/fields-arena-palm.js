'use strict';
// THE GIANT'S PLACES (docs/plan/88-arena-salt-glass-last.md 4.4, Salt, round 4; 2026-12-26). Everything here is painted ahead (in the field's worker, js/fields-*.js only). What moves: js/foes/ar-giant*.js.
//
//   FIELDS.arpalm     in the palm of its hand, high over a bright sea, its head and shoulders behind the edge of it
//   FIELDS.arpalmup   on its shoulder, the side of its head next to you like a cliff
//   FIELDS.arpalmsea  a rock in the middle of the sea (the run-up)
//
// HOW IT'S MADE. The giant is one carved shape (giaHeadD, giaBodyD: how far away the nearest stone is, from any point), looked at from wherever a picture needs it. giaCarve goes along a line into the picture
// for every pixel till it meets the stone, and keeps how deep that was, which way it faces, how closed in it is and whether the sun gets there. giaSkin turns that into worn slabs, moss and light, in a few flat steps.
const GIA_ST = arRamp(['#0b0f1a', '#161d2c', '#242e40', '#364356', '#4d5b6c', '#6c7a84', '#959e9c', '#c9c6b2', '#f2ead0']);
const GIA_MO = arRamp(['#07100f', '#0d1b19', '#142a25', '#1f3d31', '#30553c', '#4b7048', '#749054', '#a9b46e', '#e0dca6']);
const giaPick = (R, v, x, y) => R[clamp(Math.floor(v + 0.5 + 0.55 * (bayer(x, y) - 0.5)), 0, R.length - 1)], giaMix = (a, b, k) => (0xff000000 | (Math.round((a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k) << 16) | (Math.round((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k) << 8) | Math.round((a & 255) + ((b & 255) - (a & 255)) * k)) >>> 0;
const GIA_IR = arRamp(['#0b0d16', '#141926', '#202839', '#303b4d', '#455264', '#5f6e7c', '#8694a0', '#b9c3c2', '#f4f2e0']), GIA_RU = arRamp(['#0d0b0e', '#19141a', '#292024', '#3e2f30', '#57423e', '#74594c', '#987a62', '#c2a886', '#f0e2c0']);
const GIA_BR = arRamp(['#0c0c0d', '#181715', '#28261f', '#3d392c', '#56503c', '#746c50', '#9a906c', '#c8be94', '#f4eec8']), GIA_RD = arRamp(['#0d080d', '#1a0f18', '#2c1822', '#42242e', '#5b353b', '#784e4e', '#9b7168', '#c6a08e', '#f0d8c0']), GIA_BL = arRamp(['#070b16', '#0f1728', '#18243a', '#25364f', '#374c66', '#50677e', '#728a9c', '#a2b6be', '#e0eae4']);
const GIA_INKC = PK('#060810');
// ---------------------------------------------------------------- shapes, as distances
const giaSmin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? (a < b ? a : b) - h * h * 0.25 / k : a < b ? a : b; }, giaSmax = (a, b, k) => -giaSmin(-a, -b, k);
const giaEll = (x, y, z, a, b, c) => { x /= a; y /= b; z /= c; const k0 = Math.sqrt(x * x + y * y + z * z); if (k0 < 1e-5) return -Math.min(a, b, c); const p = x / a, q = y / b, r = z / c; return k0 * (k0 - 1) / Math.sqrt(p * p + q * q + r * r); };
const giaCap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az; let k = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); k = k < 0 ? 0 : k > 1 ? 1 : k; const qx = px - dx * k, qy = py - dy * k, qz = pz - dz * k; return Math.sqrt(qx * qx + qy * qy + qz * qz) - r0 - (r1 - r0) * k; };
const giaBox = (x, y, z, a, b, c, r) => { x = Math.abs(x) - a + r; y = Math.abs(y) - b + r; z = Math.abs(z) - c + r; const m = Math.max(x, y, z); x = x > 0 ? x : 0; y = y > 0 ? y : 0; z = z > 0 ? z : 0; return Math.sqrt(x * x + y * y + z * z) + (m < 0 ? m : 0) - r; };
const giaH3 = (a, b, c, s) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647 ^ 1274126177) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; };
let GIA_PT = 0;          // what the last distance was to: 0 stone, 1 moss that hangs (hair, beard), 2 iron plates, 3 the dark of an eye
// THE HEAD. 1 is half as wide as it is. y up, z to whoever it's looking at. Somebody built a wall round the top of it once, and what's left of that is its crown
const giaTurnY = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, x * s + z * c]; };
function giaCrownD(x, y, z) {
  const cx = x, cz = z + 0.16, r = Math.sqrt(cx * cx + cz * cz * 0.86), an = Math.atan2(cx, cz), n = 15, i = Math.round(an / 6.2832 * n), h = hash2(i + 40, 1, 61), up = h < 0.2 ? -0.12 : 0.1 + 0.34 * hash2(i + 40, 2, 61), da = (an - i / n * 6.2832) * r, ln = (hash2(i + 40, 3, 61) - 0.5) * 0.24;
  const wall = giaBox(r - 0.8, y - 1.0, 0, 0.085, 0.16, 9, 0.03), mer = giaBox(r - 0.8 + ln * (y - 1.1) * 0.6, y - 1.1 - up * 0.5, da + ln * (y - 1.1), 0.08, Math.max(0.05, 0.1 + up * 0.5), 0.13, 0.03); return wall < mer ? wall : mer;
}
function giaHeadD(x, y, z) {
  const a = Math.abs(x), far = Math.sqrt(x * x + y * y + z * z); if (far > 3.4) { GIA_PT = 0; return far - 2.6; }
  let d = giaEll(x, y - 0.4, z + 0.16, 0.93, 0.86, 1.0);
  d = giaSmin(d, giaBox(x, y + 0.2, z - 0.2, 0.68, 0.62, 0.5, 0.18), 0.2); d = giaSmin(d, giaBox(x, y + 0.84, z - 0.2, 0.54, 0.3, 0.54, 0.14), 0.2);
  d = giaSmin(d, giaCap(a, y, z, 0.32, -0.28, 0.68, 0.9, -0.08, 0.16, 0.19, 0.19), 0.08);                                // cheekbones
  const eye = giaEll(a - 0.4, y - 0.02 - 0.12 * (a - 0.4), z - 0.8, 0.27, 0.115, 0.42); d = giaSmax(d, -eye, 0.03); const P = eye < 0.05 ? 3 : 0;
  d = giaSmin(d, giaCap(a, y, z, 0.05, 0.19, 1.0, 0.86, 0.44, 0.42, 0.17, 0.22), 0.04); d = giaSmin(d, giaBox(x, y - 0.44, z - 0.52, 0.76, 0.17, 0.36, 0.08), 0.1);          // the brow: one heavy ledge over both eyes, lower in the middle
  d = giaSmin(d, giaBox(x - 0.02 - 0.05 * y, y + 0.08, z - 0.9 + 0.28 * y, 0.115, 0.26, 0.16, 0.05), 0.05); d = giaSmin(d, giaBox(x - 0.04, y + 0.36, z - 1.02, 0.17, 0.1, 0.15, 0.06), 0.05);          // a nose that got broken once
  d = giaSmin(d, giaEll(a - 1.0, y - 0.0, z + 0.06, 0.13, 0.3, 0.2), 0.05);                                             // ears
  if (y > 0.55) { const c = giaCrownD(x, y, z); if (c < d) d = c; }
  GIA_PT = P; return d;
}
// AND THE REST OF IT, in the same units. o: where its elbows and hands are (arms: [[elbow], [wrist]] for its right, our left, and its left), and its legs for the run-up
function giaBodyD(x, y, z) {
  const a = Math.abs(x); let P = 0, d = giaCap(x, y, z, 0, -0.7, -0.35, 0, -1.7, -0.6, 0.66, 0.8); d = giaSmin(d, giaCap(a, y, z, 0.2, -0.72, -0.55, 2.0, -0.86, -0.6, 0.5, 0.56), 0.25);
  d = giaSmin(d, giaEll(a - 1.0, y + 2.3, z - 0.1, 1.15, 0.9, 0.8), 0.3); d = giaSmin(d, giaEll(x, y + 2.9, z + 0.5, 2.1, 1.9, 1.15), 0.3);
  // its shoulders: old iron, plates one over the other round the ball of it, leaning outward, under what has grown on them
  const sx = a - 2.3, sy = y + 1.05, sz = z + 0.42, l = Math.sqrt(sx * sx + sy * sy + sz * sz); if (l < 2.4) { const v = Math.acos(clamp((sx * 0.6 + sy * 0.79 + sz * 0.12) / (l || 1), -1, 1)) / 0.4, f = v - Math.floor(v), e = giaEll(sx, sy, sz, 1.12 + 0.09 * f * f, 0.98 + 0.09 * f * f, 1.05 + 0.09 * f * f); if (e < d && v < 5) { d = e; P = 2; } }
  d = Math.min(d, giaCap(a, y, z, 2.6, -1.3, -0.35, 3.0, -3.3, 0.1, 0.7, 0.6)); GIA_PT = d < 0.5 && P ? 2 : P; return d;
}
// ALL of it, as it stands in the sea or runs at you. GIA_PO: where its elbows, wrists, knees and feet are, its right (our left) first
const GIA_STAND = { a: [[-3.5, -3.3, -0.3, -3.7, -5.7, 0.5], [3.5, -3.3, -0.3, 3.7, -5.7, 0.5]], g: null };
const GIA_RUNS = { a: [[-3.7, -2.4, 0.9, -2.2, -2.3, 2.8], [3.9, -2.4, -1.7, 4.3, -4.2, -1.3]], g: [1.15, -5.1, 2.0, 1.0, -8.2, 1.5] };
let GIA_PO = GIA_STAND;
function giaAllD(x, y, z) {
  const a = Math.abs(x); let P = 0, d = 9; if (y > -1.9) { d = giaHeadD(x, y, z); P = GIA_PT; const hb = giaCap(Math.abs(x) * 0.7, y, z, 0, -0.75, 0.62, 0, -1.9 + 0.5 * a, 0.75, 0.42, 0.12); if (hb < d) { d = hb; P = 1; } }
  let b = giaSmin(giaCap(a, y, z, 0.2, -0.72, -0.55, 2.0, -0.86, -0.6, 0.5, 0.56), giaEll(a - 0.95, y + 2.2, z - 0.05, 1.2, 1.0, 0.95), 0.35); b = giaSmin(b, giaEll(x, y + 3.6, z + 0.2, 1.75, 2.1, 1.05), 0.4); b = giaSmin(b, giaEll(x, y + 5.3, z + 0.2, 1.7, 0.9, 1.0), 0.3); if (b < d) { d = b; P = 0; }
  const bl = giaBox(x, y + 5.0, z + 0.15, 1.95 + 0.08 * Math.cos(z), 0.34, 1.2, 0.2); if (bl < d) { d = bl; P = 4; }
  const sx = a - 2.3, sy = y + 1.05, sz = z + 0.42, l = Math.sqrt(sx * sx + sy * sy + sz * sz); if (l < 2.4) { const v = Math.acos(clamp((sx * 0.6 + sy * 0.79 + sz * 0.12) / (l || 1), -1, 1)) / 0.4, f = v - Math.floor(v), e = giaEll(sx, sy, sz, 1.12 + 0.09 * f * f, 0.98 + 0.09 * f * f, 1.05 + 0.09 * f * f); if (e < d && v < 5) { d = e; P = 2; } } else d = Math.min(d, l - 1.3);
  const A = GIA_PO.a[x < 0 ? 0 : 1], s = x < 0 ? -1 : 1; { const u = giaCap(x, y, z, 2.55 * s, -1.3, -0.4, A[0], A[1], A[2], 0.72, 0.62); if (u < d) { d = u; P = 0; } const w = giaCap(x, y, z, A[0], A[1], A[2], A[3], A[4], A[5], 0.68, 0.8); if (w < d) { d = w; P = 4; } const h = giaBox(x - A[3], y - A[4] + 0.75, z - A[5] - 0.12, 0.84, 0.72, 0.8, 0.3); if (h < d) { d = h; P = 4; } const k = giaBox((x - A[3]) - clamp(Math.round((x - A[3]) / 0.42), -1.5, 1.5) * 0.42, y - A[4] + 0.72, z - A[5] - 0.94, 0.17, 0.3, 0.14, 0.1); if (k < d) { d = k; P = 4; } }
  const g = GIA_PO.g; if (g) { const u = giaCap(x, y, z, 0.95, -5.2, -0.1, g[0], g[1], g[2], 1.0, 0.8); if (u < d) { d = u; P = 0; } const k = giaEll(x - g[0], y - g[1], z - g[2] - 0.2, 0.86, 0.9, 0.7); if (k < d) { d = k; P = 4; } const w = giaCap(x, y, z, g[0], g[1], g[2], g[3], g[4], g[5], 0.74, 0.7); if (w < d) { d = w; P = 0; } }
  GIA_PT = P; return d;
}
const giaNeckD = (x, y, z) => { const h = giaHeadD(x, y, z), P = GIA_PT, n = giaCap(x, y, z, 0, -0.5, -0.4, 0.1, -3, -0.7, 0.74, 1.1); GIA_PT = h < n ? P : 0; return h < n ? h : n; };
// ---------------------------------------------------------------- looking at it
// f: the shape. (cx, cy) where its middle is in a picture w by h, k px to one of its units, yaw, pitch and roll how it's turned, z0..z1 how deep to look. Back come, per pixel: Z how near (px), N which way it faces, O how open, L how much sun, M what it is, X Y T where on the shape
function giaCarve(f, w, h, o) {
  const n = w * h, G = { w, h, k: o.k, Z: new Float32Array(n).fill(-1e6), N: new Float32Array(n * 3), O: new Float32Array(n), L: new Float32Array(n), M: new Uint8Array(n), Q: new Float32Array(n * 3) }, cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0);
  // the picture's right, up and near, as directions on the shape
  const R = [cr * cy + sr * sp * sy, -sr * cp, -cr * sy + sr * sp * cy], U = [sr * cy - cr * sp * sy, cr * cp, -sr * sy - cr * sp * cy], F = [cp * sy, sp, cp * cy], K = o.key || GIA_KEY, z0 = o.z0 ?? -3, z1 = o.z1 ?? 3, sh = o.shade !== false, kx = R[0] * K[0] + U[0] * K[1] + F[0] * K[2], ky = R[1] * K[0] + U[1] * K[1] + F[1] * K[2], kz = R[2] * K[0] + U[2] * K[1] + F[2] * K[2], e = o.e || 0.8 / o.k, inv = 1 / o.k, B = o.block || 5, un = o.u || 1;
  const run = (px, py, z, stop, cone) => { const u = (px - o.cx) * inv, v = (o.cy - py) * inv, ox = R[0] * u + U[0] * v, oy = R[1] * u + U[1] * v, oz = R[2] * u + U[2] * v; for (let i = 0; i < 90; i++) { const d = f(ox + F[0] * z, oy + F[1] * z, oz + F[2] * z) - cone; if (d < stop) return z; z -= d * 0.86 + stop * 0.5; if (z < z0) return -1e6; } return z; };
  for (let by = 0; by < h; by += B) for (let bx = 0; bx < w; bx += B) {
    if (o.skip && o.skip(bx, by)) continue; const zb = run(bx + B / 2, by + B / 2, z1, 0.4 * inv, B * 0.74 * inv + 0.01); if (zb < z0) continue;
    for (let y = by; y < Math.min(h, by + B); y++) for (let x = bx; x < Math.min(w, bx + B); x++) {
      const z = run(x + 0.5, y + 0.5, zb, 0.35 * inv, 0); if (z < z0) continue; const i = y * w + x, u = (x + 0.5 - o.cx) * inv, v = (o.cy - y - 0.5) * inv, X = R[0] * u + U[0] * v + F[0] * z, Y = R[1] * u + U[1] * v + F[1] * z, T = R[2] * u + U[2] * v + F[2] * z, d0 = f(X, Y, T); G.M[i] = GIA_PT;
      let a = f(X + e, Y, T) - d0, b = f(X, Y + e, T) - d0, c = f(X, Y, T + e) - d0; const l = Math.sqrt(a * a + b * b + c * c) || 1; a /= l; b /= l; c /= l; G.Z[i] = z * o.k; G.N[i * 3] = a * R[0] + b * R[1] + c * R[2]; G.N[i * 3 + 1] = a * U[0] + b * U[1] + c * U[2]; G.N[i * 3 + 2] = a * F[0] + b * F[1] + c * F[2]; G.Q[i * 3] = X; G.Q[i * 3 + 1] = Y; G.Q[i * 3 + 2] = T;
      let oc = 0; for (const [r0, m] of GIA_AO) { const r = r0 * un, D = f(X + a * r, Y + b * r, T + c * r); oc += m * Math.max(0, r - D) / r; } G.O[i] = Math.max(0, 1 - oc);
      let s = 1; if (sh && a * kx + b * ky + c * kz > 0) { let t = 0.05 * un; for (let j = 0; j < 14; j++) { const D = f(X + a * 0.02 * un + kx * t, Y + b * 0.02 * un + ky * t, T + c * 0.02 * un + kz * t); if (D < 0.006 * un) { s = 0; break; } s = Math.min(s, 9 * D / t); t += Math.max(0.06 * un, D); if (t > 2 * un) break; } } G.L[i] = s;
    }
  }
  return G;
}
const GIA_KEY = (() => { const v = [-0.62, 0.7, 0.36], l = Math.hypot(...v); return v.map(q => q / l); })(), GIA_AO = [[0.05, 0.3], [0.14, 0.4], [0.36, 0.5]];
// where a point of the stone is in its slab: [how far from the seam, which slab, which way out from its middle]
const GIA_VO = [0, 0, 0, 0, 0];
function giaSlab(x, y, z, s) {
  const i0 = Math.floor(x - 0.5), j0 = Math.floor(y - 0.5), k0 = Math.floor(z - 0.5); let d1 = 9, d2 = 9, id = 0, ux = 0, uy = 0, uz = 0; for (let i = i0; i < i0 + 2; i++) for (let j = j0; j < j0 + 2; j++) for (let k = k0; k < k0 + 2; k++) { const cx = i + 0.5 + 0.9 * (giaH3(i, j, k, s) - 0.5), cy = j + 0.5 + 0.9 * (giaH3(i, j, k, s + 1) - 0.5), cz = k + 0.5 + 0.9 * (giaH3(i, j, k, s + 2) - 0.5), a = x - cx, b = y - cy, c = z - cz, d = Math.sqrt(a * a + b * b + c * c); if (d < d1) { d2 = d1; d1 = d; id = giaH3(i, j, k, s + 3); ux = a; uy = b; uz = c; } else if (d < d2) d2 = d; }
  GIA_VO[0] = d2 - d1; GIA_VO[1] = id; GIA_VO[2] = ux / (d1 || 1); GIA_VO[3] = uy / (d1 || 1); GIA_VO[4] = uz / (d1 || 1);
}
// paints what giaCarve found. o: cs how big a slab is, sun how strong, amb, moss how much of it grows (0..1), haze [color, 0..1], dz how deep a step makes a dark line
function giaSkin(c, G, x0, y0, o = {}) {
  const { w, h, Z, N, O, L, M, Q, k } = G, K = o.key || GIA_KEY, cs = 1 / (o.cs || 0.36), hz = o.haze, dz = o.dz || 0.16 * k, hi = GIA_ST.length - 1, sd = o.seed || 41;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, z = Z[i]; if (z < -1e5) continue; const up = y ? Z[i - w] : -1e6, dn = y < h - 1 ? Z[i + w] : -1e6, lf = x ? Z[i - 1] : -1e6, rt = x < w - 1 ? Z[i + 1] : -1e6, X = Q[i * 3], Y = Q[i * 3 + 1], T = Q[i * 3 + 2]; let nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2]; const m = M[i], px = x + x0, py = y + y0;
    if (up - z > dz || dn - z > dz || lf - z > dz || rt - z > dz) { c.put(px, py, GIA_INKC); continue; }
    const edge = (up < z - dz * 1.6 && y ? 1 : 0) + (lf < z - dz * 1.6 && x ? 0.7 : 0); let R = GIA_ST, v = 0;
    if (m === 2) { const sx = Math.abs(X) - 2.3, sy = Y + 1.05, sz = T + 0.42, l = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1, vv = Math.acos(clamp((sx * 0.6 + sy * 0.79 + sz * 0.12) / l, -1, 1)) / 0.4, f = vv - Math.floor(vv), an = Math.atan2(sx * 0.79 - sy * 0.6, sz) * (1.4 + 1.1 * Math.floor(vv)) + Math.floor(vv) * 0.37, fa = an - Math.floor(an), id = giaH3(Math.floor(an), Math.floor(vv), X > 0 ? 1 : 0, sd); R = id < 0.2 ? GIA_RU : id < 0.32 ? GIA_BR : GIA_IR;
      const s = Math.max(0, nx * K[0] + ny * K[1] + nz * K[2]) * L[i], riv = f > 0.7 && f < 0.88 && Math.abs(fa - 0.5) > 0.3 && Math.abs(fa - 0.5) < 0.4; v = 0.7 + 5.6 * Math.pow(s, 0.95) - 2.2 * (1 - O[i]) + (f > 0.88 ? 1.4 : f < 0.1 ? -1.6 : 0) + (fa < 0.05 ? -2.2 : fa < 0.1 ? 0.9 : 0) + (riv ? 1.8 : 0) + 1.1 * (arN(px / 2.4, py / 5, sd + 3) - 0.5) + edge; const g = arN2(X * 2.6 + T, Y * 2.6 - T, sd + 8) + 0.55 * ny - 0.98 + (o.moss ?? 0.5) * 0.3; if (g > 0) { R = GIA_MO; v = 1.2 + 4.8 * s - 1.4 * (1 - O[i]) + 2 * (arN(px / 2.1, py / 3.4, sd + 9) - 0.5) + (g < 0.05 ? -0.8 : 0) + edge; } }
    else if (m === 1) { R = GIA_MO; const s = Math.max(0, nx * K[0] + ny * K[1] + nz * K[2]) * L[i]; v = 0.7 + 5.2 * Math.pow(s, 0.85) + 1.2 * Math.max(0, ny) - 1.8 * (1 - O[i]) + 1.3 * (arN(px / 3.2, py / 7, sd) - 0.5) + edge * 1.2; }
    else {
      giaSlab(X * cs, Y * cs * 1.15, T * cs, sd); const e = GIA_VO[0], id = GIA_VO[1], bv = Math.max(0, 1 - e / 0.3) * 0.55, tx = (id - 0.5) * 0.5, ty = (giaH3(Math.floor(id * 9999), 1, 2, sd) - 0.5) * 0.5; const seam = e < 0.055 * Math.max(1, 26 / (k / cs)) && arN(X * cs * 0.7 + 3, Y * cs * 0.7 + T, sd + 4) > 0.36;
      const ax = nx + GIA_VO[2] * bv + tx, ay = ny + GIA_VO[3] * bv + ty, l = Math.sqrt(ax * ax + ay * ay + nz * nz) || 1, s = Math.max(0, (ax * K[0] + ay * K[1] + nz * K[2]) / l) * L[i]; v = 0.9 + 5.3 * Math.pow(s, 0.9) * (o.sun ?? 1) + 1.1 * Math.max(0, ny) - 2.1 * (1 - O[i]) + (id - 0.5) * 0.9 + 0.9 * (arN(px / 2.3, py / 2.3, sd + 6) - 0.5) - (seam ? 2.6 : 0) + edge * 1.5;
      if (m === 4) { R = id < 0.18 ? GIA_RU : id < 0.26 ? GIA_BR : GIA_IR; v += 0.5 * (s > 0.6 ? 1 : 0); }
      const mo = o.moss ?? 0.5; if (mo > 0 && m === 0) { const g = arN2(X * 3.1 + T * 2, Y * 3.1 - T, sd + 8) + 0.5 * ny + (seam ? 0.12 : 0) - 0.86 + mo * 0.36; if (g > 0) { R = GIA_MO; v = 1.1 + 4.6 * s + 1.2 * Math.max(0, ny) - 1.4 * (1 - O[i]) + 2 * (arN(px / 2.1, py / 3.4, sd + 9) - 0.5) + (g < 0.05 ? -0.8 : 0) + edge; } }
      if (m === 3) v = Math.min(v, 1.2) - 0.7;
    }
    let col = giaPick(R, clamp(v, 0, hi + 0.4), px, py); if (hz) col = giaMix(col, hz[0], hz[1]); c.put(px, py, col);
  }
  if (o.ink !== false) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (Z[i] > -1e5) continue; if ((y && Z[i - w] > -1e5) || (y < h - 1 && Z[i + w] > -1e5) || (x && Z[i - 1] > -1e5) || (x < w - 1 && Z[i + 1] > -1e5)) c.put(x + x0, y + y0, GIA_INKC); }
}
// where a point of the shape is in the picture giaCarve was asked for
function giaSpot(o, X, Y, T) { const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), x = X * cy - T * sy, z = X * sy + T * cy, y = Y * cp - z * sp, t = Y * sp + z * cp, cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0); return [o.cx + (x * cr + y * sr) * o.k, o.cy - (y * cr - x * sr) * o.k, t * o.k]; }
// one string of moss, hanging from (x, y). w how thick at the top, v how light (a step of the ramp), to: how far the wind takes its end
function giaString(c, x, y, len, w, v, sd, to = 0) {
  const a = 1.2 + 1.6 * hash2(sd, 1, 91), f = 0.05 + 0.05 * hash2(sd, 2, 91), ph = hash2(sd, 3, 91) * 6, kn = 5 + Math.floor(hash2(sd, 4, 91) * 7); for (let j = 0; j < len; j++) {
    const k = j / len, W = w * (1 - 0.75 * k * k) * (0.86 + 0.2 * Math.sin(j * 0.7 + ph)), X = x + a * Math.sin(j * f + ph) - a * Math.sin(ph) + to * k * k, L = Math.round(X - W / 2), n = Math.max(1, Math.round(W)); for (let i = 0; i < n; i++) { const e = n > 1 ? i / (n - 1) : 0.4, q = v + (e < 0.34 ? 1.4 : e < 0.7 ? 0.2 : -1.4) - 1.1 * k + (j % kn === 0 ? -1 : j % kn === 1 ? 0.8 : 0) - (j < 4 ? (4 - j) * 0.4 : 0); c.put(L + i, y + j, giaPick(GIA_MO, clamp(q, 0, 8.4), L + i, Math.round(y + j))); } if (n > 2 && j < len - 3) c.put(L + n, y + j, GIA_MO[0]);
  }
}
// a thick lock of it, w wide at the top: strands side by side, each its own length, the ones on the left in the sun
function giaTress(c, x, y, len, w, v, sd, to = 0) {
  const n = Math.max(2, Math.round(w / 2.6)), a = 2 + 2.4 * hash2(sd, 1, 93), f = 0.035 + 0.03 * hash2(sd, 2, 93), ph = hash2(sd, 3, 93) * 6; for (let s = 0; s < n; s++) {
    const u = (s + 0.5) / n, L = len * (0.62 + 0.38 * Math.sin(Math.PI * (0.18 + 0.64 * u))) * (0.8 + 0.3 * hash2(sd, s, 94)), q0 = v + 1.5 - 3 * u + 0.9 * (hash2(sd, s, 95) - 0.5), kn = 6 + Math.floor(6 * hash2(sd, s, 96)), sw = w / n; for (let j = 0; j < L; j++) {
      const k = j / len, W = sw * (1.15 - 0.5 * (j / L) * (j / L)), X = x + (u - 0.5) * w * (1 - 0.62 * k) + a * Math.sin(j * f + ph) - a * Math.sin(ph) + to * k * k, l = Math.round(X - W / 2), m = Math.max(1, Math.round(W)); for (let i = 0; i < m; i++) c.put(l + i, y + j, giaPick(GIA_MO, clamp(q0 + (i === 0 ? 0.7 : i === m - 1 && m > 1 ? -1.3 : 0) - 0.9 * k + ((j + s * 3) % kn === 0 ? -0.9 : (j + s * 3) % kn === 1 ? 0.7 : 0) - (j < 5 ? (5 - j) * 0.3 : 0), 0, 8.4), l + i, Math.round(y + j))); if (s === n - 1) c.put(l + m, y + j, GIA_MO[0]);
    }
  }
}
// a small tree, h px, blown over to the right a little
function giaTree(c, x, y, h, sd, v = 0) {
  const H = i => hash2(sd, i, 99), top = x + h * 0.22; for (let j = 0; j < h * 0.62; j++) { const k = j / (h * 0.62), X = Math.round(lerp(x, top, k * k)); c.put(X, y - j, GIA_ST[1]); if (h > 9 && j < h * 0.3) c.put(X + 1, y - j, GIA_ST[3]); }
  const n = 5 + Math.round(h / 4), B = []; for (let i = 0; i < n; i++) B.push([top + (H(i * 3) - 0.42) * h * 0.95, y - h * (0.5 + 0.5 * H(i * 3 + 1) * (1 - 0.5 * Math.abs(H(i * 3) - 0.5))), h * (0.13 + 0.13 * H(i * 3 + 2))]); B.sort((p, q) => p[1] - q[1]); B.reverse();
  for (const [bx, by, r] of B) for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = (i * i + j * j * 1.4) / (r * r + 0.3); if (d > 1) continue; c.put(bx + i, by + j, giaPick(GIA_MO, clamp(2.6 + v - (i + j * 1.5) / r * 1.9 + (d > 0.7 && i + j > 0 ? -1.4 : 0), 0, 8), Math.round(bx + i), Math.round(by + j))); }
}
// what hangs from its head: behind (lay 0: the back of its hair, past its ears) and in front (1: off its temples, under the nose, the beard)
function giaHair(c, G, o, lay) {
  const S = [], H = (i, j) => hash2(i, j, 97), k = o.k / 84, at = (f, X, Y, T, len, w, dv, sd, z = 0) => { if (o.yaw && ((Y > -0.3 && X > -0.95 && X < 0.86 && T > 0) || (lay && X * Math.sin(o.yaw) + T * Math.cos(o.yaw) < -0.36))) return; const p = giaSpot(o, X, Y, T), i = clamp(Math.round(p[1]), 0, G.h - 1) * G.w + clamp(Math.round(p[0]), 0, G.w - 1), l = G.Z[i] > -1e5 ? Math.max(0, G.N[i * 3] * GIA_KEY[0] + G.N[i * 3 + 1] * GIA_KEY[1] + G.N[i * 3 + 2] * GIA_KEY[2]) * G.L[i] : 0.2; S.push([z, () => f(c, p[0], p[1], len * k, w * Math.max(0.6, k), clamp(1.5 + 4 * l + dv, 0.3, 6.8), sd, 5 * k)]); };
  if (!lay) for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, u = H(i, 1); at(giaTress, s * (0.78 + 0.34 * u), 0.7 - 0.7 * H(i, 2), -0.3, 70 + 80 * H(i, 3), 7 + 6 * H(i, 4), s < 0 ? 0.4 : -0.8, i, i); }
  else {
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, u = H(i, 11), q = H(i, 12); at(i % 4 < 2 ? giaTress : giaString, s * (0.72 + 0.28 * u), 0.94 - 0.5 * u - 0.12 * q, 0.3 - 0.44 * u, 40 + 66 * H(i, 13), i % 4 < 2 ? 5 + 5 * H(i, 14) : 2.5, 0, 200 + i, 100 + i); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { const u = clamp((i + 0.2 + 0.6 * H(i, 31 + r)) / 15 * 2 - 1, -1, 1), a = Math.abs(u); at(giaTress, u * (0.74 - 0.07 * r), -0.52 - 0.15 * (3 - r) * (1 - 0.6 * a) + 0.32 * a * a, 0.82 - 0.4 * a * a, 96 + 34 * H(i, 35 + r) - 52 * a - 13 * r, 7 + 5 * H(i, 39 + r), -1.4 + 0.6 * r + 0.9 * (0.3 - u), 400 + r * 50 + i, r * 20 + (r % 2 ? i : 15 - i)); }          // the beard, four rows deep
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, u = i / 11; at(giaTress, s * (0.05 + 0.46 * u), -0.5 + 0.02 * u, 1.02 - 0.22 * u, 40 + 24 * u, 7, s < 0 ? 1.5 : 0.3, 700 + i, 300 - i); }          // under its nose
    for (let i = 0; i < 22; i++) { const u = H(i, 61) * 2 - 1; at(giaString, u * 0.66, -0.7 + 0.3 * u * u, 0.8 - 0.3 * u * u, 90 + 50 * H(i, 62) - 40 * Math.abs(u), 2.4, 1.2 - 0.6 * u, 800 + i, 80 + i * 10); }
  }
  S.sort((p, q) => p[0] - q[0]); for (const e of S) e[1]();
}
// ---------------------------------------------------------------- the palm
// Seen from over the finger ends, the wrist away from us: X to our right, Z toward us, Y up, all in px of the picture. A point of it is at (320 + X, GIA_PY + Z * sin - Y * cos of GIA_PA)
const GIA_PY = 268, GIA_PA = 0.48, GIA_FX = [-207, -92, 22, 133];
function giaPalmD(x, y, z) {
  const ax = Math.abs(x + 4) / 256, az = Math.abs(z + 4) / 134; let n = Math.pow(ax * ax * ax + az * az * az, 1 / 3), lip = clamp((n - 0.66) / 0.26, 0, 1), top = lip * lip * (z < 0 ? 15 : 2) * (1 - 0.5 * clamp((x - 20) / 100, 0, 1));
  let d = (n - 1) * 130; const dy = Math.abs(y + 34 - top * 0.5) - 34 - top * 0.5; d = giaSmax(d, dy, 22) * 0.8;
  d = giaSmin(d, giaEll(x - 192, y + 14, z - 26, 92, 44, 104), 12); d = giaSmin(d, giaEll(x + 222, y + 20, z + 10, 60, 36, 116), 12);          // the ball of its thumb, the outside edge
  if (z > 20) for (let i = 0; i < 4; i++) { const fx = GIA_FX[i], q = giaEll(x - fx, y + 12, z - 84, 56, 19, 50); d = giaSmin(d, q, 7); const k = giaCap(x, y, z, fx, -44, 104, fx * 1.03, -66, 260, 50, 46); if (k < d + 20) d = giaSmin(d, k, 6); }          // where the fingers start
  GIA_PT = 2; return d;
}
// the plates it's made of, at X, Z: a real glove has them in rows, bent round whatever has to move. GIA_PL: how it leans along x and z, how much lighter, which ramp
const GIA_PL = [0, 0, 0, null], GIA_PSET = [GIA_IR, GIA_IR, GIA_IR, GIA_IR, GIA_RU, GIA_IR, GIA_IR, GIA_BL, GIA_IR, GIA_RU, GIA_IR, GIA_IR, GIA_BR, GIA_IR];
const GIA_SHIELDS = [[-128, -58, 27, 0], [-20, -84, 22, 1], [66, -56, 30, 2], [6, -16, 25, 3], [-70, 8, 21, 4], [96, 22, 20, 5], [-176, 34, 24, 6]];
function giaPlate(X, Z, sd) {
  // which part of the hand it is, and how far from the fold round that part
  const e1 = Math.hypot((X - 192) / 104, (Z - 26) / 112), wr = -86 + 12 * Math.cos(X / 90) - Z, li = -152 + 0.0011 * (Z + 6) * (Z + 6) - X, fi = Z - (46 + 9 * Math.cos((X + 30) / 58) + (X > 80 ? 16 : 0)); let gap, pvx, pvz, rw = 21, reg, aw = 34;
  if (e1 < 1) { gap = (1 - e1) * 100; pvx = 176; pvz = 34; reg = 1; aw = 58; } else if (fi > 0) { let i = 0; for (let q = 1; q < 4; q++) if (Math.abs(X - GIA_FX[q]) < Math.abs(X - GIA_FX[i])) i = q; gap = Math.min(fi, (e1 - 1) * 100); if (Z > 96) gap = Math.min(gap, 58 - Math.abs(X - GIA_FX[i])); pvx = GIA_FX[i]; pvz = 250; reg = 2 + i; rw = 19; aw = 260; } else if (li > 0) { gap = Math.min(li, -fi, (e1 - 1) * 100); pvx = -420; pvz = -10; reg = 6; aw = 74; } else if (wr > 0) { gap = Math.min(wr, (e1 - 1) * 100); pvx = 20; pvz = -640; reg = 7; rw = 17; aw = 92; } else { gap = Math.min(-fi, -li, -wr, (e1 - 1) * 100); reg = 0; }
  GIA_PL[0] = GIA_PL[1] = 0; if (gap < 2.4) { GIA_PL[2] = -4.2; GIA_PL[3] = GIA_IR; return; } const lip = gap < 6 ? (6 - gap) / 3.6 : 0;
  for (const [cx, cz, R, em] of GIA_SHIELDS) {          // shields, hammered flat
    const u = X - cx, w = Z - cz, r = Math.sqrt(u * u + w * w); if (r > R + 2.2) continue; if (r > R) { GIA_PL[2] = -3.4; GIA_PL[3] = GIA_IR; return; }
    const T = [GIA_RD, GIA_BR, GIA_BL, GIA_IR, GIA_BL, GIA_RD, GIA_RU][em], rim = r > R - 4.4, bo = r < 6, ro = em * 0.9 + 0.3, c = Math.cos(ro), q = Math.sin(ro), U = u * c - w * q, V = u * q + w * c, on = em % 3 === 0 ? Math.abs(U) < 2.8 || Math.abs(V) < 2.8 : em % 3 === 1 ? Math.abs(Math.abs(U) - V * 0.7 - 5) < 2.6 : (U > 0) === (V > 0), k = (rim ? 0.55 * (r > R - 2.2 ? 1 : -1) : bo ? 0.9 : 0.24) / (r || 1); GIA_PL[0] = k * u; GIA_PL[1] = k * w; const worn = arN2(X / 7, Z / 7, sd + 6);
    GIA_PL[3] = rim || bo ? GIA_IR : on ? (T === GIA_IR ? GIA_RU : GIA_IR) : worn > 0.55 ? GIA_IR : T; GIA_PL[2] = (rim ? 0.9 : 0) + (bo ? 1.1 : 0) - (r > R - 6.4 && !rim ? 1.7 : 0) + (r > 6 && r < 7.6 ? -1.8 : 0) + 1.8 * (worn - 0.5) - (rim || bo ? 0 : 0.5); return;
  }
  let f, fa, id, rx, rz; if (reg) { const dx = X - pvx, dz = Z - pvz, r = Math.sqrt(dx * dx + dz * dz), b = Math.floor(r / rw), an = Math.atan2(dx, -dz) * r / aw + hash2(b, reg, sd) * 7, j = Math.floor(an); f = r / rw - b; fa = an - j; id = hash2(j + 300, b * 9 + reg, sd + 13); rx = dx / r; rz = dz / r; if (reg === 6) { f = 1 - f; rx = -rx; rz = -rz; } if (aw > 200) fa = 0.5; }
  else {          // the hollow of it: big plates, no two alike
    const W = 46, U = X / W + 9, V = Z / W * 1.25 + 9, a0 = Math.floor(U), b0 = Math.floor(V); let d1 = 9, d2 = 9, ux = 0, uz = 0; id = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = a0 + i, b = b0 + j, u = U - a - 0.5 - 0.7 * (hash2(a, b, sd + 11) - 0.5), w = V - b - 0.5 - 0.6 * (hash2(a, b, sd + 12) - 0.5), d = Math.max(Math.abs(u) + Math.abs(w) * 0.24, Math.abs(w) * 1.05 + Math.abs(u) * 0.2); if (d < d1) { d2 = d1; d1 = d; id = hash2(a, b, sd + 13); ux = u; uz = w; } else if (d < d2) d2 = d; }
    const e = (d2 - d1) * W * 0.62, bv = e < 4 ? 0.5 : 0, q = Math.hypot(ux, uz) || 1, rv = e > 4.4 && e < 7 && Math.abs((Math.atan2(uz, ux) * 2.6 + id * 9) % 1) < 0.17; GIA_PL[0] = (id - 0.5) * 0.4 + bv * ux / q; GIA_PL[1] = (hash2(Math.floor(id * 999), 3, sd) - 0.5) * 0.4 + bv * uz / q; GIA_PL[2] = (e < 1.3 ? -3.6 : e < 2.6 ? 0.8 : 0) + (rv ? 1.8 : 0) + 1.5 * (arN2(X / 5, Z / 13, sd + 14) - 0.5) + (id - 0.5) * 0.9 - lip * 1.3; GIA_PL[3] = GIA_PSET[Math.floor(id * 13.99)]; return;
  }
  // each plate lies over the next: a lit lip, and its shade on the one under it. Rivets along it, and here and there one's gone or bent
  const lp = f < 0.1, sh = f > 0.88, sm = Math.min(fa, 1 - fa) * aw, bent = hash2(Math.floor(id * 9999), 5, sd); GIA_PL[0] = (id - 0.5) * 0.34 + (lp ? -rx * 0.8 : rx * 0.16) + (sm < 3 ? (fa < 0.5 ? -0.4 : 0.4) : 0); GIA_PL[1] = (bent - 0.5) * 0.34 + (lp ? -rz * 0.8 : rz * 0.16);
  GIA_PL[2] = (lp ? 1.5 : 0) - (sh ? 2.3 : f > 0.76 ? 0.8 : 0) - (sm < 1.1 ? 2.8 : 0) + (f > 0.2 && f < 0.34 && (Math.abs(sm - 5) < 1.3 || (sm > 13 && sm < 15.6)) ? 1.9 : 0) + (f > 0.34 && f < 0.42 && (Math.abs(sm - 5) < 1.3 || (sm > 13 && sm < 15.6)) ? -1.2 : 0) + 1.5 * (arN2(X / 5, Z / 13, sd + 14) - 0.5) + (id - 0.5) * 1.1 - lip * 1.3 - (bent > 0.93 ? 2.2 : 0); GIA_PL[3] = GIA_PSET[Math.floor(id * 13.99)];
}
// how wet the palm is there (0 dry): there's still sea in the low places
const GIA_POOLS = [[-140, -20, 46, 17], [-92, -34, 34, 13], [44, 8, 52, 18], [98, -22, 34, 14], [30, -64, 26, 9], [-40, 52, 40, 9]];
const giaWet = (X, Z) => { let m = 9; for (const [x, z, a, b] of GIA_POOLS) m = Math.min(m, Math.hypot((X - x) / a, (Z - z) / b)); return m > 1.5 ? 0 : clamp((1 - m + 0.9 * (arN2(X / 21, Z / 15, 57) - 0.5)) * 6, 0, 1); };
function giaPalm(c) {
  const y0 = 188, w = AW + 16, h = AH + 8 - y0, G = giaCarve(giaPalmD, w, h, { cx: 328, cy: GIA_PY - y0, k: 1, u: 60, pitch: GIA_PA, z0: -340, z1: 340, e: 1.2, block: 4, skip: (x, y) => x < 44 || x > 624 }), { Z, N, O, Q, L } = G, K = GIA_KEY, dz = 13, WA = arRamp(['#1c3a58', '#2a5274', '#417396', '#6a9ab8', '#a0c4d4', '#dceeea']);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, z = Z[i], px = x - 8, py = y + y0; if (z < -1e5) { if ((y && Z[i - w] > -1e5) || (y < h - 1 && Z[i + w] > -1e5) || (x && Z[i - 1] > -1e5) || (x < w - 1 && Z[i + 1] > -1e5)) c.put(px, py, GIA_INKC); continue; }
    const X = Q[i * 3], Y = Q[i * 3 + 1], T = Q[i * 3 + 2], up = y ? Z[i - w] : -1e6, dn = y < h - 1 ? Z[i + w] : -1e6, lf = x ? Z[i - 1] : -1e6, rt = x < w - 1 ? Z[i + 1] : -1e6; if (up - z > dz || lf - z > dz || rt - z > dz || dn - z > dz * 1.5) { c.put(px, py, GIA_INKC); continue; }
    let nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], v, R, wet = 0; const n = Math.pow(Math.pow(Math.abs(X + 4) / 256, 3) + Math.pow(Math.abs(T + 4) / 134, 3), 1 / 3);
    { giaPlate(X, T - Y * 0.6, 57); nx += GIA_PL[0]; nz += GIA_PL[1] * 0.88; ny += -GIA_PL[1] * 0.47; v = GIA_PL[2]; R = GIA_PL[3]; wet = Y > -6 && Y < 9 ? giaWet(X, T) : 0; }
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, s = Math.max(0, (nx * K[0] + ny * K[1] + nz * K[2]) / l) * (0.35 + 0.65 * L[i]); v += 0.2 + 0.75 * Math.exp(-Math.pow((px - 250) / 150, 2)) * clamp((py - 212) / 40, 0, 1) + 4.1 * Math.pow(s, 1.15) + 0.9 * Math.pow(s, 9) - 2.4 * (1 - O[i]) + (up < -1e5 || lf < -1e5 ? 1.6 : 0); if (Y < -8) v -= clamp((-8 - Y) / 24, 0, 1.6);
    if (wet > 0) { const f = wet * 1.4 - bayer(px, py) * 0.3; if (f > 0.3) { const sk = 2.7 - 1.5 * clamp((py - 205) / 130, 0, 1) + 1.8 * (arN(px / 24, py / 3, 58) - 0.5) + (f < 0.55 ? 1 : 0); c.put(px, py, giaPick(WA, clamp(sk, 0, 5), px, py)); continue; } v -= 1.1; }
    c.put(px, py, giaPick(R, clamp(v, 0, 8.4), px, py));
  }
  return G;
}
const GIA_SKY = arRamp(['#2c6cb4', '#3f82c4', '#5a9ad2', '#7cb4de', '#a2cde8', '#c6e2ee', '#e2f0ee']), GIA_CL = arRamp(['#6f97c0', '#8eb2d2', '#b0cce0', '#cfe0ea', '#e6eff0', '#f6f8ee']), GIA_SEA = arRamp(['#12406c', '#1a5484', '#26709c', '#3a8cb0', '#5caac0', '#94ccd0', '#d8f0e4']);
// a clear windy day: sky, high thin cloud blown out in streaks, heaps of it on the horizon at hy, and the sea
function giaDay(c, hy, o = {}) {
  const x0 = -(c.ox || 8), x1 = x0 + c.w, y0 = -(c.oy || 8), y1 = y0 + c.h; for (let y = y0; y < hy + 2; y++) for (let x = x0; x < x1; x++) { const k = clamp((y + 60) / (hy + 60), 0, 1), st = arN2(x / 150 + y / 46, y / 13, 81), t = clamp((st - 0.6) * 7, 0, 1) * (0.5 + 0.5 * arN(x / 34 + y / 20, y / 3.4, 82)), sn = Math.exp(-Math.hypot(x - (o.sun ?? 70), (y - 10) * 1.2) / 120); c.put(x, y, arPick(GIA_SKY, clamp(0.2 + 4.9 * Math.pow(k, 1.3) + 1.8 * t * (1 - 0.4 * k) + 1.6 * sn, 0, 6), x, y)); }
  for (let y = hy; y < y1; y++) for (let x = x0; x < x1; x++) { const k = clamp((y - hy) / 150, 0, 1), w = arN(x / (5 + 60 * k), y / (0.9 + 6 * k), 83), gl = Math.exp(-Math.pow((x - (o.glint ?? 60)) / (40 + 260 * k), 2)), f = arN(x / (3 + 22 * k), y / (0.7 + 3 * k), 84); c.put(x, y, arPick(GIA_SEA, clamp(3.2 - 2.4 * k + 2.4 * (w - 0.5) + (f > 0.7 ? 1.4 : 0) + gl * (f > 0.55 ? 3 : 0.7), 0, 6), x, y)); }
  c.M = -x0; arCumulus(c, hy - 8, hy - 2, GIA_CL, { seed: 85, rows: 2, big: 20, w: x1 + x0, sun: 40, reach: 300, v: 0.5, end: hy });
}
// what's nearly white in it, less so: over the sea everything burns out otherwise
function giaTone(c, hi, lo) { const PX = c.P; for (let i = 0; i < PX.length; i++) { const p = PX[i], r = p & 255, g = p >> 8 & 255, b = p >> 16 & 255; if (!(p >>> 24)) continue; const k = r > 170 ? hi : lo; PX[i] = (0xff000000 | (Math.round(b * Math.min(1, k + 0.05)) << 16) | (Math.round(g * (k + 0.015)) << 8) | Math.round(r * k)) >>> 0; } }
// ---------------------------------------------------------------- its shoulder
// The same way of looking as the palm. Five great plates one over the other, each lying on the next one out, and a wood that has grown over them
const GIA_LAME = (X, Z) => { const dx = X - 470, dz = (Z + 30) * 0.8; return Math.sqrt(dx * dx + dz * dz) + 9 * Math.sin(Math.atan2(dz, -dx) * 5); };
function giaShoulderD(x, y, z) {
  const r = GIA_LAME(x, z) / 128, f = r - Math.floor(r), n = Math.pow(Math.pow(Math.abs(x - 90) / 372, 3) + Math.pow(Math.abs(z - 20) / 176, 3), 1 / 3); let top = -30 * Math.pow(clamp((x + 60) / -240, 0, 1.4), 2) + 9 - 9 * f + (f < 0.06 ? -9 * (1 - f / 0.06) * 0 : 0) + 34 * Math.pow(clamp((x - 170) / 190, 0, 1.3), 2);
  let d = (n - 1) * 190; d = giaSmax(d, (y - top) * 0.7, 20) * 0.75; GIA_PT = 2; return d;
}
function giaShoulder(c, o = {}) {
  const y0 = 176, w = AW + 16, h = AH + 8 - y0, G = giaCarve(giaShoulderD, w, h, { cx: 328, cy: GIA_PY - y0, k: 1, u: 60, pitch: GIA_PA, z0: -360, z1: 360, e: 1.2, block: 4 }), { Z, N, O, Q, L } = G, K = GIA_KEY, tufts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, z = Z[i], px = x - 8, py = y + y0; if (z < -1e5) { if ((y < h - 1 && Z[i + w] > -1e5) || (x && Z[i - 1] > -1e5) || (x < w - 1 && Z[i + 1] > -1e5)) c.put(px, py, GIA_INKC); continue; }
    const X = Q[i * 3], Y = Q[i * 3 + 1], T = Q[i * 3 + 2], up = y ? Z[i - w] : -1e6, lf = x ? Z[i - 1] : -1e6, r = GIA_LAME(X, T) / 128, li = Math.floor(r), f = r - li, an = Math.atan2(T + 30, 470 - X) * (3.4 + li * 2.6) + li * 0.37, j = Math.floor(an), fa = an - j, id = hash2(j + 90, li, 71), aw = 128 * r / (3.4 + li * 2.6), sm = Math.min(fa, 1 - fa) * aw; let nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    // the iron: a rolled lip where it ends, studs behind it, its shade on the next
    let R = id < 0.24 ? GIA_RU : id < 0.34 ? GIA_BR : id < 0.42 ? GIA_RD : GIA_IR, v = (f > 0.955 ? 2.2 : f > 0.94 ? -1.6 : 0) - (f < 0.075 ? 3.2 * (1 - f / 0.09) : 0) - (sm < 1.4 ? 3 : sm < 3 ? -0.8 : 0) + (f > 0.86 && f < 0.905 && (fa * aw + 4) % 15 < 5 ? 1.9 : f > 0.9 && f < 0.92 && (fa * aw + 4) % 15 < 5.5 ? -1.3 : 0) + 1.7 * (arN2(X / 9, T / 6, 72) - 0.5) + (id - 0.5) * 0.8; nx += (id - 0.5) * 0.3;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, s = Math.max(0, (nx * K[0] + ny * K[1] + nz * K[2]) / l) * (0.4 + 0.6 * L[i]); v += 0.3 + 4.3 * Math.pow(s, 1.1) - 1.6 * (1 - O[i]);
    // what has grown on it: more toward the neck and at the back, less where you walk
    const walk = Math.exp(-Math.pow((px - 330) / 150, 2) - Math.pow((py - 292) / 44, 2)), g = arN2(X / 62 + 3, T / 40, 73) * 0.9 + 0.5 * arN2(X / 17, T / 11, 74) + (f < 0.1 ? 0.14 : 0) - (f > 0.93 ? 0.12 : 0) - 0.52 - 0.2 * walk + 0.16 * clamp((X - 60) / 200, -1, 1); if (g > 0) { const n = arN2(X / 5, T / 3, 75), hh = arN2(X / 24, T / 15, 76); R = GIA_MO; v = 0.7 + 3.7 * s + 2.2 * (hh - 0.5) + 2 * (n - 0.5) + (g < 0.03 ? -1.7 : g < 0.06 ? 0.9 : 0) - 1.2 * (1 - O[i]); if (hash2(px, py, 77) < 0.03 && g > 0.07) tufts.push([px, py, v]); }
    if (up < -1e5 || lf < -1e5) v += 1.4; if (px < 90) v -= (90 - px) / 60; c.put(px, py, giaPick(R, clamp(v, 0, 8.4), px, py));
  }
  // grass, blown one way
  tufts.sort((a, b) => a[1] - b[1]); for (const [x, y, v] of tufts) { const n = 2 + Math.floor(3 * hash2(x, y, 78)); for (let q = 0; q < n; q++) { const hh = 3 + 5 * hash2(x + q, y, 79), dx = (q - n / 2) * 1.3; for (let j = 0; j < hh; j++) { const k = j / hh; c.put(x + dx + 3 * k * k, y - j, giaPick(GIA_MO, clamp(v - 0.6 + 2.6 * k - (q === n - 1 ? 1 : 0), 0, 7.6), Math.round(x + dx), Math.round(y - j))); } } }
  return G;
}
// a wreck off the bottom: planks sprung, ribs showing, two broken masts with what's left of the sails, weed all over it. 190 long
const GIA_WD = arRamp(['#0c0a0e', '#1a1518', '#2c2224', '#43322e', '#5e483a', '#7e6248', '#a4865e', '#cbb283', '#f0e2bc']), GIA_SL = arRamp(['#2a3038', '#4a545a', '#74807e', '#a2aa9c', '#cdceb6', '#efe9cc']);
function giaWreck() {
  const W = 210, H = 150, c = arPaint(W, H), by = 92, top = x => by - 4 - 13 * Math.pow(Math.abs(x - 104) / 96, 2.4) - (x > 168 ? (x - 168) * 0.42 : 0), bot = x => by + 38 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - 98) / 96, 2.8)), 0.6);
  const sail = (x, y, w, h, sd) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w, e = j / h, tr = arN2(i / 9, j / 7, sd) + e * 0.42 + (u > 0.86 ? 0.2 : 0); if (tr > 0.86) continue; const bl = Math.sin(u * 3.1) * 7 * e; c.put(x + i + bl * 0.4, y + j + Math.sin(u * 5) * 2, giaPick(GIA_SL, clamp(3.7 - 2.1 * u - 0.9 * Math.abs(Math.sin(i * 0.33 + e * 2)) + 1.2 * (arN(i / 3, j / 9, sd + 1) - 0.5) - (tr > 0.8 ? 1.4 : 0), 0, 5), x + i, y + j)); } };
  const mast = (x0, y0, x1, y1, w) => { const n = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= n; i++) { const k = i / n, ww = w * (1 - 0.35 * k); for (let j = -Math.ceil(ww); j <= ww; j++) c.put(lerp(x0, x1, k) + j, lerp(y0, y1, k), giaPick(GIA_WD, clamp(4.6 - j / ww * 2.6 + (i % 9 === 0 ? -1.4 : 0), 0, 8), Math.round(x0 + j), i)); } };
  sail(38, 26, 46, 40, 121); sail(96, 14, 54, 50, 124); mast(66, 90, 58, 14, 2.6); mast(118, 90, 124, 2, 3); mast(34, 24, 88, 27, 1.5); mast(92, 12, 156, 17, 1.6); mast(184, 66, 208, 46, 1.6);
  for (let x = 2; x < 200; x++) for (let y = Math.floor(top(x)); y < bot(x); y++) { const t = top(x), b = bot(x), e = (y - t) / (b - t || 1), pl = (y - by + 12 * Math.pow(Math.abs(x - 98) / 96, 2)) / 5.4, f = pl - Math.floor(pl), id = hash2(Math.floor(pl), Math.floor((x + 31 * hash2(Math.floor(pl), 3, 126)) / 37), 127), hole = arN2(x / 17, y / 12, 128) > 0.7 && e > 0.2; if (hole) { const rib = (x + 4) % 15 < 3.4; c.put(x, y, giaPick(GIA_WD, rib ? 3.6 : 0.4, x, y)); continue; } let v = 5.7 - 4.4 * Math.pow(e, 0.8) + (id - 0.5) * 1.5 - (f < 0.2 ? 2.1 : f < 0.42 ? 0.9 : 0) + 1.3 * (arN(x / 7, y / 1.6, 129) - 0.5) - (Math.abs(x - 100) > 80 ? 0.7 : 0); if (y - t < 3) v = 6.4 - (x % 11 < 1 ? 3 : 0); let R = GIA_WD; const g = arN2(x / 13, y / 9, 130) - 0.64 + 0.18 * e; if (g > 0) { R = GIA_MO; v = v * 0.62 + 0.6; } c.put(x, y, giaPick(R, clamp(v, 0, 8), x, y)); }
  for (let i = 0; i < 20; i++) { const x = 12 + 178 * hash2(i, 1, 131); giaString(c, x, top(x) + 4 + 20 * hash2(i, 2, 131), 16 + 30 * hash2(i, 3, 131), 2.4, 3.2 - x / 80, 900 + i, 6); }
  // an ink line round it
  const P = c.P, o = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!P[i] && (P[i - 1] || P[i + 1] || P[i - W] || P[i + W])) o.push(i); } for (const i of o) P[i] = GIA_INKC; return c.done();
}
// ---------------------------------------------------------------- thrown water: one torn body of it, standing up out of the floor, as a row of GIA_WN pictures. w half as wide as its foot, hh how high
const GIA_WA = arRamp(['#071c30', '#0d3048', '#16485e', '#276878', '#469092', '#8cc4ba', '#d6eedc', '#fcfff4']), GIA_WN = 10;
// a lump of it in the air, its head to the right and the tail torn: three pictures under each other
const GIA_SLW = 112, GIA_SLH = 50;
function giaSlug(sd) {
  const c = arPaint(GIA_SLW, GIA_SLH * 3); for (let n = 0; n < 3; n++) for (let y = 0; y < GIA_SLH; y++) for (let x = 0; x < GIA_SLW; x++) {
    const a = x / (GIA_SLW - 6), b = y - GIA_SLH / 2 + 3 * Math.sin(x / 13 + n * 2) * (1 - a), hd = a > 0.8 ? Math.sqrt(Math.max(0, 1 - Math.pow((a - 0.8) / 0.2, 2))) : 1, hw = 21 * Math.pow(Math.max(0.02, a), 0.75) * hd * (0.82 + 0.4 * arN(x / 11 - n * 2.4, y > GIA_SLH / 2 ? 3 : 8, sd)), d = hw - Math.abs(b); if (d < 0) continue;
    const st = arN(x / 13 - n * 2.6, y / 2.7, sd + 1); if (st < 0.86 - a * 1.35) continue; let v = 2.4 - 1.9 * b / 21 + 2.8 * (st - 0.5); if (d < 1.5 || (a > 0.8 && d < 3)) v = 7; else if (d < 3.4) v = 6; else if (d < 5.5) v = Math.max(v, 4.6); if (st > 0.72) v = Math.max(v, 5.2); c.put(x, y + n * GIA_SLH, giaPick(GIA_WA, clamp(v, 0, 7), x, y));
  } return c.done();
}
const giaBlank = () => { const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; c.getContext('2d'); return c; };
FIELDS.arpalm = { name: 'The Palm', sun: { x: 90, y: 30 }, sunCol: [255, 244, 214], amb: [1, 1, 1], lanterns: [], paint(ST) {
  // (the world is bigger than the picture: when the palm tips, everything outside it turns)
  const hy = 168, sky = arPaint(780, 480, 70, 60); giaDay(sky, hy); arCumulus(sky, 232, 400, GIA_CL, { seed: 86, rows: 6, big: 34, w: 640, sun: 40, reach: 260, v: 0.4, end: 420 });
  const HX = 322, HY = 106, k = 72, bo = { cx: HX + 70, cy: HY - 40, k, pitch: 0.12, z0: -3, z1: 2.6, skip: (x, y) => (y < 100 && x > HX + 20 && x < HX + 120) || (y > 178 && x > 200 && x < 610) }, B = arPaint(780, 210), bg = giaCarve(giaBodyD, 780, 210, bo); giaSkin(B, bg, 0, 0, { moss: 0.5, cs: 0.5, haze: [PK('#8fb4d0'), 0.12] });
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, u = hash2(i, 1, 87) * (i % 2 ? 1 : 0.62), p = giaSpot(bo, s * (1.7 + 1.7 * u), 0, -0.6); let y = 0; const x = clamp(Math.round(p[0]), 0, 779); while (y < 209 && bg.Z[y * 780 + x] < -1e5) y++; if (y < 200) giaTree(B, x, y + 2, 9 + 12 * hash2(i, 2, 87), 60 + i, s < 0 ? 0.6 : -0.6); }
  const h = arPaint(210, 260), o = { cx: 105, cy: 122, k, pitch: 0.2, z0: -1.4, z1: 1.7 }, G = giaCarve(giaHeadD, 210, 260, o); giaHair(h, G, o, 0); giaSkin(h, G, 0, 0, { moss: 0.36 }); for (const [X, T, hh] of [[-0.5, 0.2, 12], [0.16, 0.36, 9], [0.62, 0.05, 11], [-0.16, 0.0, 14]]) { const p = giaSpot(o, X, 1.1, T); giaTree(h, p[0], p[1], hh, Math.round(hh * 7)); } giaHair(h, G, o, 1);
  const pm = arPaint(AW + 16, AH + 16, 8, 8); giaPalm(pm);
  const pf = (w, h, sd, n) => { const c = arPaint(w, h); arPuff(c, w / 2, h - 6, w * 0.82, h * 0.72, GIA_CL, { seed: sd, n, v: 0.5 }); return c.done(); };
  const DK = arRamp(['#0a0d18', '#131a2a', '#1f2a3e', '#303f58', '#4a5c78', '#7288a0', '#aebfca']), dk = (w, h, sd) => { const c = arPaint(w, h); arPuff(c, w / 2, h - 5, w * 0.84, h * 0.8, DK, { seed: sd, n: 15, v: 0.4 }); arPuff(c, w / 2, h * 0.66, w * 0.6, h * 0.5, DK, { seed: sd + 9, n: 9, v: 0.2 }); return c.done(); };
  const P = FIELDS.arpalm.parts = { sky: sky.done(), body: B.done(), head: h.done(), palm: pm.done(), at: [HX, HY], c0: pf(150, 56, 101, 16), c1: pf(210, 76, 102, 22), c2: pf(110, 42, 103, 12), k0: dk(120, 66, 104), k1: dk(96, 54, 105), ship: giaWreck(), slug: giaSlug(141), w0: giaBloom(30, 151), w0b: giaBloom(32, 161), w1: giaBloom(50, 171), w1b: giaBloom(52, 181), w2: giaBloom(82, 191), w2b: giaBloom(82, 201), w3: giaBloom(136, 211) };
  const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; const g = c.getContext('2d'); g.drawImage(P.sky, -62, -52); g.drawImage(P.body, -62, 48); g.drawImage(P.head, HX - 105 + 8, HY - 122 + 8); g.drawImage(P.palm, 0, 0); ST.bg = c; ST.front = giaBlank();
} };
FIELDS.arpalmup = { name: 'Its Shoulder', sun: { x: 90, y: 30 }, sunCol: [255, 244, 214], amb: [1, 1, 1], lanterns: [], paint(ST) {
  const sky = arPaint(AW + 16, AH + 16, 8, 8); giaDay(sky, 132, { glint: 120 }); arCumulus(sky, 178, 372, GIA_CL, { seed: 96, rows: 5, big: 30, w: 640, sun: 40, reach: 260, v: -0.9, end: 380 }); giaTone(sky, 0.76, 0.9);
  const fl = arPaint(AW + 16, AH + 16, 8, 8); giaShoulder(fl); for (let i = 0; i < 22; i++) { const x = 60 + 380 * hash2(i, 1, 98), far = i < 15; giaTree(fl, far ? x : 20 + 60 * hash2(i, 3, 98), far ? 214 + 7 * hash2(i, 2, 98) - (x > 330 ? (x - 330) * 0.12 : 0) + (x < 130 ? (130 - x) * 0.2 : 0) : 268 + 50 * hash2(i, 4, 98), 15 + 20 * hash2(i, 5, 98), 300 + i, 0.3 - x / 500); }
  const hw = 270, hh = 376, o = { cx: 206, cy: 162, k: 148, yaw: 0.92, pitch: 0.06, z0: -2.4, z1: 1.8 }, h = arPaint(hw, hh), G = giaCarve(giaNeckD, hw, hh, o); giaHair(h, G, o, 0); giaSkin(h, G, 0, 0, { moss: 0.42, cs: 0.27, dz: 16 }); giaHair(h, G, o, 1);
  const P = FIELDS.arpalmup.parts = { sky: sky.done(), floor: fl.done(), head: h.done(), at: [386, -8], g0: giaFing(1), g1: giaFing(5) }, c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; const g = c.getContext('2d'); g.drawImage(P.sky, 0, 0); g.drawImage(P.floor, 0, 0); g.drawImage(P.head, 386 + 8, 0); ST.bg = c; ST.front = giaBlank();
} };
// ---------------------------------------------------------------- out at sea
const GIA_HZ = 146, GIA_KS = { back: [31, 21, 13.5, 8.5, 5.2], run: [5.2, 8, 12.5, 19, 28, 40] }, GIA_WET = 5.35;          // (how big it is, step by step, and how far up it the sea comes)
function giaRockD(x, y, z) { const an = Math.atan2(z - 42, x + 36), wb = 1 + 0.07 * Math.sin(an * 3 + 1) + 0.05 * Math.sin(an * 7) + 0.03 * Math.sin(an * 13 + 2), n = Math.hypot((x + 36) / 196, (z - 42) / 128) / wb, st = n > 0.86 ? -9 : 0, top = 3 * Math.sin(x / 31) * Math.sin(z / 23 + 1) + st + 5 * (arN2(x / 40, z / 30, 111) - 0.5); let d = (n - 1) * 120; d = giaSmax(d, (y - top) * 0.72, 7) * 0.7; GIA_PT = 0; return d; }
function giaRock(c) {
  const y0 = 196, w = AW + 16, h = AH + 8 - y0, G = giaCarve(giaRockD, w, h, { cx: 328, cy: GIA_PY - y0, k: 1, u: 60, pitch: GIA_PA, z0: -300, z1: 300, e: 1.2, block: 4, skip: (x, y) => x > 520 || x < 70 }), { Z, N, O, Q, L } = G, K = GIA_KEY, FO = arRamp(['#3a7c9c', '#6cacc0', '#a8d6d8', '#dcf0ec', '#fbfcf2']);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, px = x - 8, py = y + y0, X = Q[i * 3], Y = Q[i * 3 + 1], T = Q[i * 3 + 2]; if (Z[i] < -1e5) continue; const wl = -30 + 3 * Math.sin(px / 9) + 5 * (arN(px / 11, 3, 112) - 0.5); if (Y < wl) { if (Y > wl - 7) c.put(px, py, arPick(FO, clamp(3.6 - (wl - Y) * 0.55 + 2 * (arN(px / 3, py / 2, 113) - 0.5), 0, 4), px, py)); else if (Y > wl - 16) c.put(px, py, arPick(FO, clamp(1.5 - (wl - Y - 7) * 0.2 + 2.4 * (arN(px / 6, py / 2, 114) - 0.5), 0, 4), px, py)); continue; }
    giaSlab(X / 40, Y / 22, T / 34, 115); const e = GIA_VO[0], id = GIA_VO[1], bv = Math.max(0, 1 - e / 0.3) * 0.5, ax = N[i * 3] + GIA_VO[2] * bv + (id - 0.5) * 0.35, ay = N[i * 3 + 1] + GIA_VO[3] * bv, nz = N[i * 3 + 2] + GIA_VO[4] * bv * 0.6, l = Math.sqrt(ax * ax + ay * ay + nz * nz) || 1, s = Math.max(0, (ax * K[0] + ay * K[1] + nz * K[2]) / l) * (0.4 + 0.6 * L[i]), wet = clamp((Y - wl) / 14, 0, 1), up = y ? Z[i - w] : -1e6; let R = GIA_ST, v = 0.6 + 4.4 * Math.pow(s, 1.05) - 1.8 * (1 - O[i]) + (id - 0.5) * 1.1 - (e < 0.06 ? 2.7 : e < 0.12 ? -0.5 : 0) + 1.2 * (arN(px / 2.4, py / 2, 116) - 0.5) + (up < -1e5 ? 1.5 : 0) - 1.6 * (1 - wet);
    const g = arN2(X / 30, T / 22, 117) - 0.6 + 0.3 * (1 - wet); if (g > 0) { R = GIA_MO; v = v * 0.7 + 0.3 + 1.6 * (arN(px / 2, py / 3, 118) - 0.5); } else if (hash2(px >> 1, py >> 1, 119) < 0.05 * (1.4 - wet)) v += 2;
    c.put(px, py, giaPick(R, clamp(v, 0, 8.4), px, py));
  }
}
// ---------------------------------------------------------------- the waves of the run-up
// a body of water made of round pieces (bit: from one point to the next, how thick, how light), painted in one go
function giaPool(W, H) {
  const D = new Float32Array(W * H), A = new Float32Array(W * H); return { W, H, D, A, bit(ax, ay, ra, va, bx, by, rb, vb) { const m = Math.max(ra, rb), x0 = Math.max(0, Math.floor(Math.min(ax, bx) - m)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + m)), y0 = Math.max(0, Math.floor(Math.min(ay, by) - m)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + m)), ux = bx - ax, uy = by - ay, ll = ux * ux + uy * uy || 1; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let k = ((x - ax) * ux + (y - ay) * uy) / ll; k = k < 0 ? 0 : k > 1 ? 1 : k; const dx = x - ax - ux * k, dy = y - ay - uy * k, r = ra + (rb - ra) * k, d = r - Math.sqrt(dx * dx + dy * dy), i = y * W + x; if (d > 0 && d > D[i]) { D[i] = d; A[i] = va + (vb - va) * k - (dx * 0.78 + dy * 0.62) / r; } } },
    // a fin of it: from (x, y) up, L long, bending over by B degrees to the side sd, r thick at its foot
    fin(x, y, L, B, sd, r, v = 0) { const m = 16; let a = Math.PI / 2 - sd * 0.12, px = x, py = y, pr = r; for (let i = 1; i <= m; i++) { const e = i / m, dl = L / m; a += sd * -B * D2R / m * 1.7 * Math.pow(e, 0.7); const nx = px + Math.cos(a) * dl * -1 * (sd < 0 ? -1 : -1), ny = py - Math.sin(a) * dl, nr = r * Math.pow(1 - e, 0.62) + 0.7; this.bit(px, py, pr, v + 0.9 * (e - 1 / m), nx, ny, nr, v + 0.9 * e); px = nx; py = ny; pr = nr; } return [px, py]; },
    paint(c, X0, Y0, fl, sd, o = {}) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d <= 0) continue; const a = A[y * W + x], st = arN2(x / 4.2 + a * 0.6, y / 15, sd), lc = Math.abs(arN2(x / 13, y / 17, sd + 3) - 0.5), up = clamp((fl - y) / fl, 0, 1); let v = 1.3 + 1.5 * a + 1.4 * up + 2.4 * (st - 0.5) - (fl - y < 14 ? 0.8 * (1 - (fl - y) / 14) : 0); if (d < 1.5) v = a > 0.35 ? 7 : a > -0.2 ? 5.4 : 2.2; else if (d < 3.4) v = a > 0.55 ? 6.4 : Math.max(v, a > 0.1 ? 4.6 : 0); else if (d < 5.5 && a > 0.7) v = 5; if (lc < (0.015 + 0.014 * up) * (o.lace ?? 1) && d > 4 && up > 0.12) v = Math.max(v, 5 + up); if (!o.dry) { const e = 1 - Math.pow((x - W / 2) / (W / 2), 2), n = arN(x / 6, 3, sd + 5); if (fl - y < (1 + 8 * n) * e) v = 3.4 + 4 * arN(x / 4, y / 2.2, sd + 6); if (fl - y < 9 && arN(x / 7, y / 3, sd + 8) > 0.2 + 1.1 * e) continue; } c.put(X0 + x, Y0 + y, giaPick(GIA_WA, clamp(v, 0.3, 7), x, y)); } } };
}
// six waves, and you can count them: every one has a finger more than the one before, and the last is shut. Two pictures each, coming up and bending over
const GIA_SGW = 200, GIA_SGH = 136, GIA_SGK = 57;          // (as big as it is at Ash's place)
function giaSurge(n) {
  const c = arPaint(GIA_SGW * 2, GIA_SGH), fl = GIA_SGH - 6, mid = GIA_SGW / 2; for (let f = 0; f < 2; f++) {
    const P = giaPool(GIA_SGW, GIA_SGH), sd = 300 + n * 7; for (let i = -13; i <= 13; i++) { const u = i / 14, h = (24 + 8 * f + (n > 5 ? 12 : 0)) * Math.pow(Math.cos(u * 1.55), 0.6) * (0.86 + 0.28 * hash2(i, n, sd)); P.bit(mid + u * 76, fl - h, 7, 0.35, mid + u * 80, fl + 4, 12, -0.7); }
    if (n < 6) for (let i = 0; i < n; i++) { const p = n < 2 ? 0 : i / (n - 1) * 2 - 1, sp = [0, 27, 42, 53, 62][n - 1], h = [124, 112, 104, 98, 94][n - 1] * (0.88 + 0.24 * hash2(i, 1, sd)) * (1 - 0.14 * p * p) * (f ? 1.04 : 0.86), r = [27, 20, 16.5, 14, 12.4][n - 1]; const [tx, ty] = P.fin(mid + p * sp + 14, fl - 12, h, f ? 128 : 66, -1, r, -0.15); if (f) for (let j = 0; j < 4; j++) P.bit(tx - 4 - 8 * hash2(i, j, sd + 1), ty + 3 + 13 * hash2(i, j, sd + 2), 1.7, 1, tx - 5 - 8 * hash2(i, j, sd + 1), ty + 6 + 13 * hash2(i, j, sd + 2), 1, 0.6); }
    else { for (let i = 0; i < 4; i++) { const x = mid + (i - 1.5) * 31, t = fl - 78 - 9 * Math.sin((i + 0.6) / 4 * Math.PI) - 7 * f; P.bit(x + 6, fl - 8, 19, -0.5, x, t + 14, 18, 0); P.bit(x, t + 14, 18, 0.1, x - 9, t + 20 + 10 * f, 16.5, 0.35); P.bit(x - 9, t + 20 + 10 * f, 16.5, 0.35, x - 11, fl - 30, 14, -0.2); } P.bit(mid - 66, fl - 38, 14, 0.3, mid + 12, fl - 26, 12, 0.5); }
    P.paint(c, f * GIA_SGW, 0, fl, sd + f);
  } return c.done();
}
// the wall of water: what it's made of (it goes round at GIA_WLH), and the claws along its top
const GIA_WLH = 256, GIA_CRH = 170;
function giaWall() {
  const W = AW + 16, c = arPaint(W, GIA_WLH), bl = (f, y) => { const k = y / GIA_WLH; return f(y) * (1 - k) + f(y - GIA_WLH) * k; }; for (let x = 0; x < W; x++) for (let y = 0; y < GIA_WLH; y++) { const wx = x + 9 * Math.sin(y / GIA_WLH * TAU + x / 90), st = bl(q => arN(wx / 6.5, q / 60, 331), y), s2 = bl(q => arN(wx / 2.4, q / 26, 332), y), lc = bl(q => Math.abs(arN2(wx / 26, q / 46, 333) - 0.5), y); let v = 2.1 + 2.5 * (st - 0.5) + 1.3 * (s2 - 0.5); if (lc < 0.017) v = Math.max(v, 4.6); else if (lc < 0.034) v = Math.max(v, 3.3); c.put(x, y, giaPick(GIA_WA, clamp(v, 0, 6), x, y)); } return c.done();
}
function giaCrest() {
  const W = AW + 16, H = GIA_CRH, P = giaPool(W, H), c = arPaint(W, H), top = x => 86 + 20 * Math.pow(Math.abs(x - 300) / 330, 2) + 6 * Math.sin(x / 37); for (let x = -8; x < W + 10; x += 9) P.bit(x, top(x) + 10, 13, 0.2, x, H + 6, 14, -0.1);
  for (let i = 0; i < 24; i++) { const g = i < 13, x = g ? 4 + i * 53 + 18 * (hash2(i, 1, 341) - 0.5) : 30 + (i - 13) * 58, sd = x < 300 ? 1 : -1, big = g ? 0.8 + 0.6 * hash2(i, 2, 341) : 0.45 + 0.2 * hash2(i, 2, 341); P.fin(x, top(x) + 16, 118 * big, 118 + 46 * hash2(i, 3, 341), sd, 15 * big, -0.1); for (let j = 0; j < 3; j++) { const a = x + sd * (50 + 30 * hash2(i, j, 344)) * big, b = top(x) - (30 + 34 * hash2(i, j, 345)) * big; P.bit(a, b, 2, 0.9, a + sd * 4, b + 3, 1.2, 0.7); } }
  P.paint(c, 0, 0, H + 40, 342, { dry: true, lace: 0.28 }); const PX = c.P; for (let y = H - 54; y < H; y++) for (let x = 0; x < W; x++) if (arN2(x / 5, y / 15, 343) < 0.1 + 0.85 * (y - H + 54) / 54) PX[y * W + x] = 0; return c.done();
}
// the sea, open: one line from the rock to where it started running. Wet sand at the bottom, the water standing up on both sides
const GIA_CHX = 330, GIA_CHW = 340, GIA_CHH = 222, GIA_CTT = 2.3, GIA_CTB = 1.02;
function giaOpenSea() {
  // (its bed lies deeper than the sea, so from up here you see the two sides of the cut: GIA_CTT is where the water starts, GIA_CTB where the bed does, each per row under the horizon)
  const h = GIA_CHH, c = arPaint(GIA_CHW * 2, h), SA = arRamp(['#0e151b', '#182229', '#27302f', '#3a3e36', '#565140', '#7a6d50', '#a6946a']); for (let y = 1; y < h; y++) for (let i = -GIA_CHW; i < GIA_CHW; i++) {
    const a = Math.abs(i), sd = i < 0 ? 1 : -1, d = a / GIA_CTT, wob = 1 + 0.05 * (arN2(d / 5, sd, 351) - 0.5), wt = 1.5 + y * GIA_CTT * wob, wb = 0.8 + y * GIA_CTB * (1 + 0.1 * (arN2(d / 3, sd + 4, 355) - 0.5)); if (a > wt + 3 + y * 0.05) continue; let col;
    if (a < wb) { const e = a / wb, k = Math.min(1, y / 110), r = arN2(i / (1.5 + y * 0.2), y / (0.7 + y * 0.05), 352), st = arN(i / (1 + y * 0.09), y / (0.6 + y * 0.035), 356), pu = arN2(i / (3 + y * 0.42), y / (1.2 + y * 0.09), 357); let v = 2.9 - 1.9 * e * e + 2.6 * (r - 0.5) + (st > 0.74 ? 1.3 : 0) + 0.5 * k; if (pu > 0.63) { col = giaPick(GIA_WA, clamp(2.4 + 9 * (pu - 0.63) + (st > 0.6 ? 1.6 : 0), 0, 6), i + 400, y); } else col = giaPick(SA, clamp(v, 0, 6), i + 400, y); if (e > 0.93) col = GIA_WA[st > 0.4 ? 6 : 5]; }
    else if (a <= wt) { const t0 = 1 - (a - wb) / Math.max(1, wt - wb), dd = a / (GIA_CTB + (GIA_CTT - GIA_CTB) * (1 - t0)), st = arN2(dd / 3.4, t0 * 2.6 + dd / 60, 353), s2 = arN(dd / 1.2, t0 * 5, 358), lc = Math.abs(arN2(dd / 9, t0 * 2.4, 359) - 0.5); let v = 0.7 + 2.6 * (1 - t0) + 2.4 * (st - 0.5) + 1.2 * (s2 - 0.5) + (i > 0 ? 0.7 : -0.2); if (lc < 0.02) v = Math.max(v, 4.2); if (t0 < 0.05 + 0.07 * s2) v = 6 + s2; if (t0 > 0.9) v = 4.6 + 2.4 * s2; col = giaPick(GIA_WA, clamp(v, 0, 7), i + 400, y); }
    else col = GIA_WA[arN(i / 2.5, y / 2, 354) > 0.45 ? 7 : 5]; c.put(i + GIA_CHW, y, col);
  } return c.done();
}
// the beach it puts you down on
function giaBeach(c) {
  const SA = arRamp(['#3a4448', '#5e6258', '#84806a', '#a89a78', '#c6b68e', '#e0d0a6', '#f4e8c4']), FO = arRamp(['#3a7c9c', '#6cacc0', '#a8d6d8', '#dcf0ec', '#fbfcf2']); for (let x = -8; x < AW + 8; x++) { const e = 208 + 7 * Math.sin(x / 63) + 4 * Math.sin(x / 23 + 1) + 5 * (arN(x / 12, 2, 361) - 0.5); for (let y = 196; y < AH + 8; y++) { const d = y - e; if (d < -7) continue; if (d < 3) { const f = 3.4 - Math.abs(d + 1) * 0.5 + 2.4 * (arN(x / 5, y / 1.6, 362) - 0.5); if (d < -2 && f < 2.2) continue; c.put(x, y, arPick(FO, clamp(f, 0, 4), x, y)); continue; } const wet = clamp(1 - (d - 3) / 34, 0, 1), rp = arN2(x / 40 + 0.02 * y, y / 5.5, 363), gr = hash2(x, y, 364); let v = 4.4 - 2.5 * wet + 2.2 * (rp - 0.5) + 0.7 * (arN(x / 3, y / 1.8, 365) - 0.5) - clamp((y - 300) / 60, 0, 1) * 1.1; if (gr > 0.992) v += 1.4; else if (gr < 0.006) v -= 2; if (wet > 0.35 && arN(x / 20, y / 2.2, 366) > 0.7) v += 1.3; c.put(x, y, arPick(SA, clamp(v, 0, 6), x, y)); } }
  for (let i = 0; i < 14; i++) { const x = hash2(i, 1, 367) * 640, y = 232 + 120 * hash2(i, 2, 367); if (x > 180 && x < 300 && y < 340) continue; arStone(c, x, y, 2 + 5 * hash2(i, 3, 367), GIA_ST, { seed: 370 + i, v: 3 }); }
}
// ---------------------------------------------------------------- its hand, shut round you: one finger from close by, plates and three swords. Five of them next to each other hide everything
const GIA_FGW = 176, GIA_FGH = 520;
function giaFing(sd) {
  const c = arPaint(GIA_FGW, GIA_FGH), RS = [GIA_IR, GIA_IR, GIA_RU, GIA_IR, GIA_IR, GIA_BR, GIA_IR, GIA_RD, GIA_IR, GIA_BL], GR = arRamp(['#04201c', '#0f5c4c', '#3cae86', '#b4f0c8']), mx = GIA_FGW / 2, end = GIA_FGH - 118, w = 47;
  for (const [ox, l, hw] of [[-34, 84, 17], [33, 92, 17], [0, 116, 21]]) for (let y = -26; y < l; y++) { const e = Math.max(0, y) / l, h = hw * (e < 0.55 ? 1 : 1 - Math.pow((e - 0.55) / 0.45, 1.3)), cx = mx + ox - 5 * e * e * Math.sign(ox); for (let x = -Math.ceil(h); x <= h; x++) { const u = x / (h + 0.01), rim = h - Math.abs(x) < 1.6; let v = Math.abs(u) < 0.09 ? 2 : u < 0 ? 5.6 + 1.4 * (arN(y / 9, 1, sd + 40) - 0.5) - u * 0.8 : 3.2 - u; if (rim) v = x < 0 ? 8 : 1; if (y < 4) v -= 3; c.put(cx + x, end + y, arPick(GIA_IR, clamp(v, 0, 8), Math.round(cx + x), y)); } }
  for (let y = 0; y < end + 14; y++) { const tp = y > end - 90 ? 1 - 0.3 * Math.pow((y - end + 90) / 104, 2.2) : 1, r = (mx - 2) * tp; for (let x = 0; x < GIA_FGW; x++) {
    const u = (x + 0.5 - mx) / r; if (u < -1 || u > 1) continue; const nz = Math.sqrt(1 - u * u), a = Math.asin(u), bow = 13 * (1 - nz) + 4 * Math.sin(a * 2 + sd), yy = y - bow + 800, b = Math.floor(yy / w), f = yy - b * w, R = RS[Math.floor(hash2(b, sd, 51) * RS.length)], lt = clamp(-u * 0.66 + nz * 0.52 + 0.06, 0, 1), sm = Math.abs(((a * 2.1 + hash2(b, sd, 52) * 3) % 1.5 + 1.5) % 1.5 - 0.75) * 40; let v = 0.6 + 5.6 * Math.pow(lt, 1.1) + (hash2(b, sd, 53) - 0.5) * 1.1 + 1.5 * (arN(x / 2.3, y / 9, sd + 54) - 0.5) - (nz < 0.3 ? 1.5 : 0);
    if (f < 2.4) v += 2.6 * (0.35 + lt); else if (f > w - 4.5) v -= 4; else if (f > w - 10) v -= 1.2; if (sm < 1) v -= 3; else if (sm < 2.4) v += 0.9; const rv = ((a * 5.2 + hash2(b, sd, 55)) % 1 + 1) % 1; if (Math.abs(f - 11) < 3 && rv < 0.24) v += Math.abs(f - 11) < 1.4 ? 2.4 : f > 11 ? -1.8 : 1.2; const dn = arN2(x / 13, y / 13, sd + 56); if (dn > 0.74) v -= 1.8; else if (dn > 0.69) v += 1.1; if (y > end + 6) v += 1.4;
    if (f > w - 3 && arN(x / 15, b, sd + 57) > 0.55) { c.put(x, y, arPick(GR, clamp(1 + 2 * arN(x / 3, y, 58), 0, 3), x, y)); continue; } if (r - Math.abs(x + 0.5 - mx) < 2) { c.put(x, y, GIA_INKC); continue; } c.put(x, y, arPick(R, clamp(v, 0, 8), x, y));
  } }
  return c.done();
}
// light a long way inside the wall of water
function giaGlow() { const W = 300, H = 240, c = arPaint(W, H), GR = arRamp(['#04201c', '#083a32', '#0f5c4c', '#1f8468', '#3cae86', '#74d4a4', '#b4f0c8', '#f0fff0']); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - 150) / 146, dy = (y - 120) / 116, a = Math.atan2(dy, dx), d = Math.sqrt(dx * dx + dy * dy) * (1 + 0.3 * (arN(a * 2.2 + 9, 1, 381) - 0.5)) , l1 = Math.abs(arN2(x / 21, y / 17, 382) - 0.5), l2 = Math.abs(arN2(x / 12, y / 10, 383) - 0.5); if (d > 1) continue; let v = 5.6 * Math.pow(1 - d, 1.15) + 1.1 * (arN2(x / 24, y / 30, 384) - 0.5); if (l1 < 0.022) v += 1.9 * (1 - d) + 0.7; else if (l2 < 0.02) v += 1.1 * (1 - d) + 0.3; if (v < 0.5 + 0.7 * bayer(x, y)) continue; c.put(x, y, giaPick(GR, clamp(v, 0, 7), x, y)); } return c.done(); }
// a foot coming down in the sea: a crown of it, thrown up and out. GIA_BLN pictures in a row, hh how high
const GIA_BLN = GIA_WN;
function giaBloom(hh, sd) {
  // (made of drops, each on its own way up and down again. Where they're close together it's water, and where they aren't it's spray)
  const W = Math.ceil(hh * 2.6), H = Math.ceil(hh * 1.2) + 8, c = arPaint(W * GIA_BLN, H), mid = W / 2, fl = H - 5, sc = Math.sqrt(hh / 84), N = Math.round(620 * Math.pow(hh / 84, 0.8)), J = hh > 60 ? 12 : 9, D = new Float32Array(W * H), V = 2.5 * hh / 0.46, G = V * 0.8 / 0.46, P = [];
  for (let i = 0; i < N; i++) { const h = k => hash2(i, k, sd), sheet = i % 10 < 3, j = Math.floor(h(1) * J), ja = clamp((j + 0.5) / J * 2 - 1 + 0.9 * (hash2(j, 40, sd) - 0.5) / J * 2, -1, 1), js = (0.5 + 0.5 * hash2(j, 41, sd)) * (1 - 0.3 * ja * ja), a = sheet ? (h(2) * 2 - 1) * 1.05 : ja * 0.98 + (h(2) + h(3) + h(4) - 1.5) * 0.115, f = Math.pow(h(5), 0.6), sp = (sheet ? 0.2 + 0.42 * f : js * (0.3 + 0.7 * f)); P.push([Math.sin(a) * sp * V * 0.62, Math.cos(a) * sp * V, 0.1 * h(6), sc * (0.95 + 1.5 * (1 - f) + 0.9 * h(7)), (h(8) - 0.5) * hh * 0.5]); }
  for (let n = 0; n < GIA_BLN; n++) {
    D.fill(0); const u = (n + 0.75) / GIA_BLN; for (const [vx, vy, d, r0, x0] of P) { const t = u - d; if (t <= 0) continue; const X = mid + x0 * 0.8 + vx * t, Y = fl - vy * t + G * t * t / 2, r = Math.max(0.75, r0 * (1.1 - 0.5 * u)), wy = -vy + G * t, sp = Math.sqrt(vx * vx + wy * wy) || 1, ln = Math.min(hh * 0.2, sp * 0.045) * (0.5 + r0 / 4), X1 = X - vx / sp * ln, Y1 = Y - wy / sp * ln, ll = (X1 - X) * (X1 - X) + (Y1 - Y) * (Y1 - Y) + 0.01; if (Math.min(Y, Y1) > fl + 1) continue; for (let y = Math.max(0, Math.floor(Math.min(Y, Y1) - r)); y <= Math.min(fl, Math.ceil(Math.max(Y, Y1) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(X, X1) - r)); x <= Math.min(W - 1, Math.ceil(Math.max(X, X1) + r)); x++) { let k = ((x - X) * (X1 - X) + (y - Y) * (Y1 - Y)) / ll; k = k < 0 ? 0 : k > 1 ? 1 : k; const dx = x - X - (X1 - X) * k, dy = y - Y - (Y1 - Y) * k, rr = r * (1 - 0.6 * k), q = 1 - (dx * dx + dy * dy) / (rr * rr); if (q > 0) D[y * W + x] += q; } }
    for (let y = 0; y <= fl; y++) for (let x = 0; x < W; x++) { const d = D[y * W + x]; if (d < 0.3) continue; const b = y > 3 && x > 2 ? D[(y - 3) * W + x - 2] : 0, e = y < H - 3 && x < W - 2 ? D[(y + 3) * W + x + 2] : d, l = clamp((e - b) / (1.1 + 0.4 * d), -1, 1), k = (fl - y) / hh, v = d < 0.9 && b < 0.3 ? 6.3 : 3.7 + 2.1 * l + 1.9 * k - 0.14 * Math.min(8, d) + 0.9 * (arN((x - mid) / 3, y / 9, sd + 3) - 0.5); c.put(n * W + x, y, giaPick(GIA_WA, clamp(v, 1.2, 7), x, y)); }
    // white water round its foot
    const fw = hh * (0.62 + 0.45 * u); for (let x = 0; x < W; x++) { const q = (x - mid) / fw; if (q <= -1 || q >= 1) continue; const g0 = (u - 0.45) * 2; if (g0 > 0 && arN(x / (4 * sc), 3, sd + 9) < g0) continue; const h0 = (hh * 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.15)) + 2) * (1 - q * q) * (0.35 + 1.1 * arN2(x / (5 * sc), n * 0.6, sd + 4)); for (let j = 0; j < h0 + 2; j++) { const e = j / (h0 + 0.01), g = arN(x / 3.4, j / 2.6 + n, sd + 5); if (e > 0.6 && g < 0.3) continue; c.put(n * W + x, fl + 2 - j, giaPick(GIA_WA, clamp(3.6 + 2.6 * e + 2.6 * (g - 0.5), 2, 7), x, j)); } }
  } return c.done();
}
// foam where something stands in the sea: round heads of it, four pictures under each other
const GIA_FMH = 30;
function giaFoamRow() { const W = AW + 16, c = arPaint(W, GIA_FMH * 4); for (let f = 0; f < 4; f++) { const P = giaPool(W, GIA_FMH); for (let i = 0; i < 118; i++) { const x = hash2(i, 1, 351) * (W + 10) - 5, r = 2.4 + 6.4 * Math.pow(hash2(i, 2, 351), 2) * (0.7 + 0.45 * Math.sin(f * 1.57 + i)), y = GIA_FMH - 5 - (r > 6 ? 3 : 11 * hash2(i, 3, 351)) * (0.8 + 0.3 * Math.sin(f * 1.57 + i * 2)); P.bit(x, y, r, 0.5, x + 3 * Math.sin(f * 1.57 + i), y + 2, r * 0.9, 0.2); } for (let x = -4; x < W + 6; x += 5) P.bit(x, GIA_FMH - 4, 3.6 + 2 * hash2(x, f, 352), 0, x + 4, GIA_FMH - 2, 4, -0.3); for (let y = 0; y < GIA_FMH; y++) for (let x = 0; x < W; x++) { const d = P.D[y * W + x], a = P.A[y * W + x]; if (d <= 0) continue; c.put(x, y + f * GIA_FMH, giaPick(GIA_WA, clamp(5.2 + 1.7 * a + (d < 1.2 && a > 0 ? 1.4 : 0) - (y > GIA_FMH - 6 ? 1.2 : 0), 2.4, 7), x, y)); } } return c.done(); }
// the hole a fist makes in it: a crown of torn water round nothing. Three pictures: it tears, it stands, it falls apart
const GIA_BUW = 560, GIA_BUH = 380;
function giaBurst(f) {
  const P = giaPool(GIA_BUW, GIA_BUH), c = arPaint(GIA_BUW, GIA_BUH), X = GIA_BUW / 2, Y = 196, rx = [100, 122, 134][f], ry = [80, 98, 108][f], sd = 390 + f, n = 34; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, k = 1 + 0.1 * (hash2(i >> 1, 1, 391) - 0.5), r = [13, 13, 7][f] * (0.7 + 0.6 * hash2(i, 2, 391)); P.bit(X + Math.cos(a) * rx * k, Y + Math.sin(a) * ry * k, r, 0, X + Math.cos(a + 0.12) * rx * k, Y + Math.sin(a + 0.12) * ry * k, r, 0.1); }
  for (let i = 0; i < n; i++) { const a = (i + 0.7 * (hash2(i, 4, 391) - 0.5)) / n * TAU, big = i % 3 === 0 ? 1.05 + 0.3 * hash2(i, 5, 391) : 0.35 + 0.45 * hash2(i, 5, 391), L = [58, 112, 134][f] * big, r0 = [15, 15, 9][f] * (0.45 + 0.6 * big), tw = (hash2(i, 6, 391) - 0.5) * 1.1; let px = X + Math.cos(a) * rx, py = Y + Math.sin(a) * ry, pr = r0, an = Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry); for (let j = 1; j <= 11; j++) { const e = j / 11; an += tw / 11 + 0.035 * (f + 0.4) * Math.cos(an); const nx = px + Math.cos(an) * L / 11, ny = py + Math.sin(an) * L / 11, nr = r0 * Math.pow(1 - e, 0.6) + 0.7; P.bit(px, py, pr, 0.1 + 0.8 * (e - 0.09), nx, ny, nr, 0.1 + 0.8 * e); px = nx; py = ny; pr = nr; } for (let j = 0; j < 3 + f; j++) { const d = 8 + 40 * hash2(i, j, 393), b = an + (hash2(i, j, 394) - 0.5) * 0.7, q = 1.4 + 2.6 * hash2(i, j, 395); P.bit(px + Math.cos(b) * d, py + Math.sin(b) * d, q, 0.9, px + Math.cos(b) * (d + 5), py + Math.sin(b) * (d + 5), q * 0.6, 0.7); } }
  P.paint(c, 0, 0, GIA_BUH + 80, sd, { dry: true, lace: 0.8 }); if (f > 1) { const PX = c.P; for (let y = 0; y < GIA_BUH; y++) for (let x = 0; x < GIA_BUW; x++) { const d = Math.hypot((x - X) / rx, (y - Y) / ry); if (arN2(x / 8, y / 8, 396) < 0.36 + 0.16 * clamp(d - 1, 0, 1.4)) PX[y * GIA_BUW + x] = 0; } } return c.done();
}
// where each of its pictures goes into the water: [from, to, from, to ..] along the line of the sea
const giaSpans = (P, w, y) => { const L = []; let on = false; for (let x = 0; x < w; x++) { const p = P[y * w + x] >>> 24 > 0; if (p !== on) { L.push(x); on = p; } } if (on) L.push(w); return L; };
FIELDS.arpalmsea = { name: 'Out at Sea', sun: { x: 90, y: 30 }, sunCol: [255, 244, 214], amb: [1, 1, 1], lanterns: [], paint(ST) {
  const sky = arPaint(AW + 16, AH + 16, 8, 8); giaDay(sky, GIA_HZ, { glint: 420 }); giaTone(sky, 0.72, 0.84); const rk = arPaint(AW + 16, AH + 16, 8, 8); giaRock(rk);
  const drip = [], one = (k, back, run, drip, sp) => { const w = Math.ceil(k * 10.4), h = Math.ceil(k * (1.75 + GIA_WET + 0.4)), o = { cx: w / 2, cy: k * 1.75, k, yaw: back ? Math.PI : 0, pitch: run ? 0.22 : 0.04, z0: -5, z1: 5, block: k > 16 ? 5 : 3, shade: k > 7 }, c = arPaint(w, h); GIA_PO = run ? GIA_RUNS : GIA_STAND; const G = giaCarve(giaAllD, w, h, o); giaSkin(c, G, 0, 0, { moss: 0.45, cs: k > 24 ? 0.4 : k > 11 ? 0.55 : 0.8, dz: Math.max(2.2, 0.16 * k), key: back ? [-0.55, 0.66, 0.5] : undefined, haze: [PK('#a6cade'), clamp(0.24 - k * 0.013, 0, 0.18)] }); if (k > 10) giaHair(c, G, o, back ? 0 : 1); if (drip) for (let x = 6; x < w - 6; x += 3) { let on = false; for (let y = 2; y < h - 4; y++) { const p = c.P[y * w + x] >>> 24 > 0; if (p && !on) drip.push(x, y, 0); if (!p && on) drip.push(x, y, 1); on = p; } } if (sp) for (const g of giaSpans(c.P, w, Math.min(h - 1, Math.floor(k * (1.75 + GIA_WET))))) sp.push(g); return c.done(); };
  const P = FIELDS.arpalmsea.parts = { sky: sky.done(), rock: rk.done() }; GIA_KS.back.forEach((k, i) => { P['b' + i] = one(k, true, false, null, P['bs' + i] = []); }); GIA_KS.run.forEach((k, i) => { P['r' + i] = one(k, false, true, null, P['rs' + i] = []); }); P.up = one(GIA_KS.back[0], false, false, drip, P.us = []); GIA_PO = GIA_STAND; for (let i = 0; i < 6; i++) P['v' + i] = giaSurge(i + 1); P.wall = giaWall(); P.crest = giaCrest(); P.chan = giaOpenSea(); { const b = arPaint(AW + 16, AH + 16, 8, 8); giaBeach(b); P.beach = b.done(); } P.drip = drip; P.o0 = giaBloom(44, 501); P.o1 = giaBloom(84, 511); P.o2 = giaBloom(150, 521); P.foam = giaFoamRow(); P.glow = giaGlow(); for (let i = 0; i < 3; i++) P['h' + i] = giaBurst(i);
  const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; const g = c.getContext('2d'); g.drawImage(P.sky, 0, 0); g.drawImage(P.rock, 0, 0); ST.bg = c; ST.front = giaBlank();
} };
if (typeof FIELD_DETAIL !== 'undefined') FIELD_DETAIL.arpalm = FIELD_DETAIL.arpalmup = FIELD_DETAIL.arpalmsea = null;
