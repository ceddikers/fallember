'use strict';
// THE ARENA'S FIGHTS: THE DRAWING THEY SHARE (docs/plan/86-arena.md, 2026-12-26). Rules: ar-kit-moves.js. Painting done ahead of time: js/fields-arena-kit.js.
//
//   arBuf(W, H)              a picture made pixel by pixel, new every frame, for something big that moves. { begin(x, y), P, Z, end(q), show(q, dx, dy) } (x, y): where its top left corner is on the stage. show: the last one again
//   arTube(B, S, R, o)       a round, tapering thing through the points S [{ x, y, r, z }], lit: tusks, trunks, tentacles, the legs of a spider. R from arRamp (dark to light)
//       o.skin a skin from arSkin · o.cold a second ramp for the side the light doesn't get to (o.sky how light, o.dusk from where) · o.flash 0..1 · o.amb o.gain · o.key where the light is
//       o.cut [u0, u1] only this much of it (0 to 1 along) · o.end: true the last end is cut off flat (o.endV how light the cut is), o.end0: true the first one just stops · o.shade(u, x, y, z) steps lighter or darker
//   arSkin(L, V, f)          what's on a tube: f(u px along, a px round it, v 0..1 round it) gives steps lighter or darker. Worked out once, V of them round, and it goes with the tube wherever that bends
//   arTurn(q, img, x, y, o)  a painted layer on something round that turns (o.a radians, + turns its face to our right), leans (o.lean) or sits lower (o.dy). o.R how big round, o.ox o.oy the middle of it in the picture
//   arSculpt(key, …)         a skull, a mask, a foot: carved once from f(x, y) · arCarved(B, M, x, y, o) draws it turned any way, with the light staying put · arOnCarved where a point on it has got to
//   arStrand(B, P, w, R, v, z)  one long lock of hair, live
//   arSpine(P, n)            a smooth curve of n points through the points P [{ x, y, r, z }]
//   arProj(p, cx, cy, f)     a point { x, y, z } (z toward us) as it's seen from in front of the stage: nearer is bigger. k is how much
//   arPose(v, t, rest, K, o) a body that's only a set of numbers. rest(t, v): the numbers when nothing's going on. K: [[time, { any of them }, how long it takes to get there, ease], ...] on the attack's own clock (arS).
//                            A number stays where a key put it till the next key that has it; null: back to what rest says. Going in and out of an attack is smoothed (o.in, o.out seconds)
//   arBar                    where its big move comes, on its health bar (the half mark is there already)
//
// OPEN and OUT OF REACH (ar-kit-moves.js) get their word, their sound, their icons and the glint here.
const AR_LT = (() => { const v = [-0.7, -0.56, 0.45], l = Math.hypot(...v); return v.map(q => q / l); })();
const AR_BY = new Float32Array(64); for (let i = 0; i < 64; i++) AR_BY[i] = bayer(i & 7, i >> 3) * 0.98;
function arBuf(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), P = new Uint32Array(im.data.buffer), Z = new Float32Array(W * H);
  const B = { c, im, W, H, P, Z, ox: 0, oy: 0, x0: 0, y0: 0, x1: 0, y1: 0, old: null };
  B.begin = (x, y) => { for (let j = B.y0; j < B.y1; j++) P.fill(0, j * W + B.x0, j * W + B.x1); B.old = B.x1 > B.x0 ? [B.x0, B.y0, B.x1, B.y1] : null; B.x0 = W; B.y0 = H; B.x1 = B.y1 = 0; B.ox = Math.round(x); B.oy = Math.round(y); return B; };
  // the box about to be painted in, on the stage; back comes the part of it that's in the picture
  B.box = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0) - B.ox); y0 = Math.max(0, Math.floor(y0) - B.oy); x1 = Math.min(W, Math.ceil(x1) - B.ox); y1 = Math.min(H, Math.ceil(y1) - B.oy); if (x1 <= x0 || y1 <= y0) return null; if (x0 < B.x0) B.x0 = x0; if (y0 < B.y0) B.y0 = y0; if (x1 > B.x1) B.x1 = x1; if (y1 > B.y1) B.y1 = y1; return [x0, y0, x1, y1]; };
  B.put = (x, y, col) => { x = Math.round(x) - B.ox; y = Math.round(y) - B.oy; if (x < 0 || y < 0 || x >= W || y >= H) return; if (x < B.x0) B.x0 = x; if (y < B.y0) B.y0 = y; if (x >= B.x1) B.x1 = x + 1; if (y >= B.y1) B.y1 = y + 1; P[y * W + x] = col; Z[y * W + x] = 1e8; };
  // the same, but behind whatever's nearer (z)
  B.dot = (x, y, col, z) => { x = Math.round(x) - B.ox; y = Math.round(y) - B.oy; if (x < 0 || y < 0 || x >= W || y >= H) return; const j = y * W + x; if (P[j] && Z[j] > z) return; if (x < B.x0) B.x0 = x; if (y < B.y0) B.y0 = y; if (x >= B.x1) B.x1 = x + 1; if (y >= B.y1) B.y1 = y + 1; P[j] = col; Z[j] = z; };
  B.show = (q, dx = 0, dy = 0) => { if (B.x1 > B.x0) { const w = B.x1 - B.x0, h = B.y1 - B.y0; q.drawImage(c, B.x0, B.y0, w, h, B.ox + B.x0 + Math.round(dx), B.oy + B.y0 + Math.round(dy), w, h); } };
  B.end = q => { const o = B.old, x0 = o ? Math.min(o[0], B.x0) : B.x0, y0 = o ? Math.min(o[1], B.y0) : B.y0, x1 = o ? Math.max(o[2], B.x1) : B.x1, y1 = o ? Math.max(o[3], B.y1) : B.y1; if (x1 > x0) g.putImageData(im, 0, 0, x0, y0, x1 - x0, y1 - y0); if (q) B.show(q); };
  return B;
}
const AR_SKINS = new Map();
function arSkin(key, L, V, f) { const old = AR_SKINS.get(key); if (old) return old; const S = { L, V, d: new Float32Array(L * V) }; for (let u = 0; u < L; u++) for (let v = 0; v < V; v++) S.d[u * V + v] = f(u, v / V * 100, v / V); AR_SKINS.set(key, S); return S; }
const AR_ASIN = new Float32Array(257); for (let i = 0; i <= 256; i++) AR_ASIN[i] = Math.asin(clamp(i / 128 - 1, -1, 1)) / Math.PI + 0.5;
// a smooth way through a few points, by distance: n points, everything on them (x y r z) goes along
function arSpine(P, n) {
  const out = [], m = P.length - 1; for (let i = 0; i <= n; i++) { const s = i / n * m, k = Math.min(m - 1, Math.floor(s)), u = s - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(m, k + 2)], o = {}; for (const f of ['x', 'y', 'r', 'z']) { const A = a[f] || 0, B = b[f] || 0, C = c[f] || 0, D = d[f] || 0; o[f] = 0.5 * (2 * B + (C - A) * u + (2 * A - 5 * B + 4 * C - D) * u * u + (3 * B - A - 3 * C + D) * u * u * u); } o.r = Math.max(0.6, o.r); out.push(o); } return out;
}
const arProj = (p, cx, cy, f) => { const k = f / Math.max(24, f - (p.z || 0)); return { x: cx + (p.x - cx) * k, y: cy + (p.y - cy) * k, r: (p.r || 0) * k, z: p.z || 0, k }; };
// drawn as fine lines straight across it, one after another along it, so its skin bends with it and there are no joints to see
const AR_NZ = []; for (let h = 1; h <= 96; h++) { const T = new Float64Array(2 * h + 1); for (let j = -h; j <= h; j++) T[j + h] = Math.sqrt(1 - (j / h) * (j / h)); AR_NZ[h] = T; }
function arTube(B, S, R, o = {}) {
  const N = R.length - 1, K = o.key || AR_LT, K0 = K[0], K1 = K[1], K2 = K[2], amb = o.amb ?? 0.05, gain = o.gain ?? 0.92, sk = o.skin, skd = sk ? sk.d : null, skV = sk ? sk.V : 0, skL = sk ? sk.L : 0, C = o.cold, CN = C ? C.length - 1 : 0, sky = o.sky ?? 4, dusk = C ? o.dusk ?? 0.16 : -1, base = (o.v || 0) + (o.flash || 0) * 6, n = S.length - 1, P = B.P, Z = B.Z, W = B.W, H = B.H, OX = B.ox, OY = B.oy, D = [0], X = [], shade = o.shade;
  for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-6; X.push([dx / l, dy / l]); if (i) D.push(D[i - 1] + Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y)); }
  const T = D[n] || 1, u0 = o.cut ? o.cut[0] : 0, u1 = o.cut ? o.cut[1] : 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of S) { x0 = Math.min(x0, s.x - s.r); x1 = Math.max(x1, s.x + s.r); y0 = Math.min(y0, s.y - s.r); y1 = Math.max(y1, s.y + s.r); } if (!B.box(x0 - 1, y0 - 1, x1 + 2, y1 + 2)) return;
  const dot = (x, y, z, nx, ny, nz, e, s, v0) => {
    x = Math.floor(x) - OX; y = Math.floor(y) - OY; if (x < 0 || y < 0 || x >= W || y >= H) return; const j = y * W + x; if (P[j] && Z[j] >= z) return;
    const l = amb + gain * Math.max(0, nx * K0 + ny * K1 + nz * K2), by = AR_BY[((y + OY) & 7) * 8 + ((x + OX) & 7)]; let v = v0 + (e ? (l > 0.4 ? 0.9 : -1.2) : 0), q; if (shade) v += shade(s, nx, ny, nz);
    if (l < dusk) { q = v * 0.6 + sky * clamp(0.5 * nx - 0.5 * ny + 0.45 * nz, 0, 1) + by; P[j] = C[q <= 0 ? 0 : q >= CN ? CN : q | 0]; } else { q = v + l * N + by; P[j] = R[q <= 0 ? 0 : q >= N ? N : q | 0]; } Z[j] = z;
  };
  for (let i = 0; i < n; i++) {
    if (D[i + 1] / T < u0 || D[i] / T > u1) continue; const A = S[i], E = S[i + 1], a = X[i], b = X[i + 1], ax = A.x, ay = A.y, ar = A.r, az = A.z || 0, ex = E.x - ax, ey = E.y - ay, er = E.r - ar, ez = (E.z || 0) - az, m = Math.max(A.r, E.r), far = Math.max(Math.hypot(ex - (b[1] - a[1]) * m, ey + (b[0] - a[0]) * m), Math.hypot(ex + (b[1] - a[1]) * m, ey - (b[0] - a[0]) * m)), c = Math.max(1, Math.ceil(far * 1.45));
    if (Math.min(ax, E.x) - m > OX + W || Math.max(ax, E.x) + m < OX || Math.min(ay, E.y) - m > OY + H || Math.max(ay, E.y) + m < OY) continue;
    for (let k = 0; k < c; k++) {
      const f = k / c, s = (D[i] + (D[i + 1] - D[i]) * f) / T; if (s < u0 || s > u1) continue; let tx = a[0] + (b[0] - a[0]) * f, ty = a[1] + (b[1] - a[1]) * f; const tl = Math.sqrt(tx * tx + ty * ty) || 1e-6; tx /= tl; ty /= tl; const cx = ax + ex * f, cy = ay + ey * f, r = ar + er * f, cz = az + ez * f, ui = sk ? Math.min(skL - 1, (s * skL) | 0) * skV : 0, h = Math.max(1, Math.ceil(r * 1.42)), nzT = h <= 96 ? AR_NZ[h] : null, edge = 1 - 1.3 / r, tr = ty * r, xr = tx * r, gk = tx * K1 - ty * K0, sx = -0.5 * ty - 0.5 * tx;
      for (let j = -h; j <= h; j++) {
        const e = j / h, X1 = Math.floor(cx - tr * e) - OX; if (X1 < 0 || X1 >= W) continue; const Y1 = Math.floor(cy + xr * e) - OY; if (Y1 < 0 || Y1 >= H) continue; const nz = nzT ? nzT[j + h] : Math.sqrt(1 - e * e), z = cz + r * nz, p = Y1 * W + X1; if (P[p] !== 0 && Z[p] >= z) continue;
        const l0 = e * gk + nz * K2, l = l0 > 0 ? amb + gain * l0 : amb; let v = base; if (sk) { let w = (AR_ASIN[((e + 1) * 128) | 0] * skV) | 0; if (w >= skV) w = skV - 1; v += skd[ui + w]; } if (e > edge || -e > edge) v += l > 0.4 ? 0.9 : -1.2; if (shade) v += shade(s, -ty * e, tx * e, nz); const by = AR_BY[((Y1 + OY) & 7) * 8 + ((X1 + OX) & 7)];
        if (l < dusk) { const g = sx * e + 0.45 * nz, q = v * 0.6 + sky * (g <= 0 ? 0 : g >= 1 ? 1 : g) + by; P[p] = C[q <= 0 ? 0 : q >= CN ? CN : q | 0]; } else { const q = v + l * N + by; P[p] = R[q <= 0 ? 0 : q >= N ? N : q | 0]; } Z[p] = z;
      }
    }
  }
  const cap = (q, u, on, w) => { if (!on && q.r < 1.6) return; const r = q.r, h = Math.ceil(r); for (let y = -h; y <= h; y++) for (let x = -h; x <= h; x++) { const d = Math.sqrt(x * x + y * y) / r; if (d >= 1) continue; const al = (x * w[0] + y * w[1]) / r; if (al < -0.05) continue; if (on) { if (Math.hypot(x - w[0] * al * r, y - w[1] * al * r) / r > 1 || al > (on === true ? 0.34 : on)) continue; dot(q.x + x, q.y + y, (q.z || 0) + r * Math.sqrt(1 - d * d), w[0] * 0.6, w[1] * 0.6, 0.6, d > 0.86, u, base + (o.endV || 0) + 1.2 * (arN((x + 40) / 3, (y + 40) / 2, 9) - 0.5)); } else dot(q.x + x, q.y + y, (q.z || 0) + r * Math.sqrt(1 - d * d), x / r, y / r, Math.sqrt(1 - d * d), d > 0.9, u, base); } };
  if (u1 >= 1) cap(S[n], 1, o.end, X[n]); if (u0 <= 0 && !o.end0) cap(S[0], 0, false, [-X[0][0], -X[0][1]]);
}
// ---------------------------------------------------------------- something carved (a skull, a mask, a foot): worked out once, then turned any way you like with the light staying where it is
// f(x, y) -> null (nothing there) or [how far out it is, which ramp (0, 1, 2 ...), steps lighter or darker]. x and y in stage px from the point it turns round, which is (ox, oy) into a picture w by h
const AR_CARVED = new Map();
function arSculpt(key, w, h, ox, oy, f) {
  const old = AR_CARVED.get(key); if (old) return old; const S = 2, W = w * S, H = h * S, n = W * H, z = new Float32Array(n).fill(-1e9), m = new Uint8Array(n), v = new Float32Array(n), N = new Float32Array(n * 3), e = new Uint8Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const r = f((i + 0.5) / S - ox, (j + 0.5) / S - oy); if (!r) continue; const k = j * W + i; z[k] = r[0]; m[k] = (r[1] || 0) + 1; v[k] = r[2] || 0; }
  const at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? -1e9 : z[j * W + i]); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; if (!m[k]) continue; const c = z[k], g = (a, b) => (a < -1e8 ? (b < -1e8 ? 0 : (b - c) * S) : b < -1e8 ? (c - a) * S : (b - a) * S / 2), gx = clamp(g(at(i - 1, j), at(i + 1, j)), -4, 4), gy = clamp(g(at(i, j - 1), at(i, j + 1)), -4, 4), l = Math.hypot(gx, gy, 1); N[k * 3] = -gx / l; N[k * 3 + 1] = -gy / l; N[k * 3 + 2] = 1 / l; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) if (at(i + a, j + b) < -1e8) e[k] = 1; }
  const M = { W, H, S, ox, oy, w, h, z, m, v, N, e }; AR_CARVED.set(key, M); return M;
}
// B from arBuf. o.R [a ramp for each number f gave] · o.a turned by (radians) · o.yaw looking to our right (+) · o.k how big · o.key o.amb o.gain o.v o.flash as arTube has them · o.z how near
function arCarved(B, M, x, y, o = {}) {
  const a = o.a || 0, k = o.k || 1, c = Math.cos(a), s = Math.sin(a), yw = o.yaw || 0, cw = Math.cos(yw), sw = Math.sin(yw), K = o.key || AR_LT, amb = o.amb ?? 0.06, gain = o.gain ?? 0.95, V0 = (o.v || 0) + (o.flash || 0) * 6, z0 = o.z || 0, X = K[0] * c + K[1] * s, ly = -K[0] * s + K[1] * c, lx = X * cw - K[2] * sw, lz = X * sw + K[2] * cw;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pad = Math.abs(sw) * 26; for (const u of [-M.ox - pad, M.w - M.ox + pad]) for (const w of [-M.oy, M.h - M.oy]) { const p = x + (u * c - w * s) * k, q = y + (u * s + w * c) * k; x0 = Math.min(x0, p); x1 = Math.max(x1, p); y0 = Math.min(y0, q); y1 = Math.max(y1, q); }
  const b = B.box(x0, y0, x1 + 1, y1 + 1); if (!b) return; const { W, H, S, z, m, v, N, e } = M, P = B.P, Z = B.Z; for (let j = b[1]; j < b[3]; j++) for (let i = b[0]; i < b[2]; i++) {
    const dx = i + B.ox + 0.5 - x, dy = j + B.oy + 0.5 - y, u = (dx * c + dy * s) / k, w = (dy * c - dx * s) / k, J = Math.floor((w + M.oy) * S); if (J < 0 || J >= H) continue; let U = u, q = -1; if (yw) { let zz = 12; for (let n = 0; n < 4; n++) { U = (u - zz * sw) / cw; const I = Math.floor((U + M.ox) * S); if (I < 0 || I >= W || !m[J * W + I]) { zz *= 0.4; q = -1; } else { zz = z[J * W + I]; q = J * W + I; } } } else { const I = Math.floor((U + M.ox) * S); if (I >= 0 && I < W) q = J * W + I; }
    if (q < 0 || !m[q]) continue; const n = j * B.W + i, zz = z0 + z[q] * k; if (P[n] && Z[n] >= zz) continue; const R = o.R[m[q] - 1] || o.R[0], T = R.length - 1, l = amb + gain * Math.max(0, N[q * 3] * lx + N[q * 3 + 1] * ly + N[q * 3 + 2] * lz), r = V0 + v[q] + l * T + (e[q] ? (l > 0.4 ? 0.8 : -1.1) : 0) + AR_BY[((j + B.oy) & 7) * 8 + ((i + B.ox) & 7)]; P[n] = R[r <= 0 ? 0 : r >= T ? T : r | 0]; Z[n] = zz;
  }
}
// where a point on it (x, y, and how far out z) has got to on the stage: the same x, y and o as arCarved had
const arOnCarved = (x, y, o, px, py, pz = 0) => { const a = o.a || 0, k = o.k || 1, w = o.yaw || 0, u = px * Math.cos(w) + pz * Math.sin(w); return { x: x + (u * Math.cos(a) - py * Math.sin(a)) * k, y: y + (u * Math.sin(a) + py * Math.cos(a)) * k, z: (o.z || 0) + (pz * Math.cos(w) - px * Math.sin(w)) * k }; };
// one long lock of hair through the points P [[x, y] ...], root to tip, w half as wide as it is at the root. R dark to light, v how light, z how near (or a function of how far along)
function arStrand(B, P, w, R, v, z = 1e8, tip = 1.5) {
  const n = P.length - 1, N = R.length - 1; let D = 0; const L = []; for (let i = 1; i <= n; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); D += l; } if (D < 2) return; let run = 0; for (let i = 1; i <= n; i++) {
    const [ax, ay] = P[i - 1], [bx, by] = P[i], l = L[i - 1]; if (l < 0.01) continue; const nx = -(by - ay) / l, ny = (bx - ax) / l, m = Math.ceil(l * 1.25); for (let s = 0; s < m; s++) { const u = (run + l * s / m) / D, h = w * (1 - Math.pow(u, tip)) + 0.35, x = ax + (bx - ax) * s / m, y = ay + (by - ay) * s / m, zz = typeof z === 'function' ? z(u) : z, H = Math.ceil(h - 0.5); for (let j = -H; j <= H; j++) { const e = H ? j / H : 0, lt = nx * e < 0 || (Math.abs(nx) < 0.3 && ny * e < 0) ? 1 : -1, q = v + (H ? lt * Math.abs(e) * 1.1 : 0.4) - (u < 0.12 ? 1.4 * (1 - u / 0.12) : 0); B.dot(x + nx * j, y + ny * j, R[q <= 0 ? 0 : q >= N ? N : Math.round(q)], zz); } } run += l; }
}
function arTurn(q, img, x, y, o = {}) {
  const W = img.width, H = img.height, ox = o.ox ?? W / 2, oy = o.oy ?? H / 2, a = o.a || 0, ln = o.lean || 0, R = o.R || W / 2, y0 = Math.round(y - oy + (o.dy || 0)); x = Math.round(x); if (Math.abs(a) < 0.004 && Math.abs(ln) < 0.002) { q.drawImage(img, x - Math.round(ox), y0); return; }
  // every column on the screen asks which column of the picture is there now. Neighbors that moved together go down as one piece
  let run = null; const put = () => { if (run) q.drawImage(img, run.s, 0, run.n, H, x + run.d, y0 + run.dy, run.n, H); };
  for (let d = -Math.ceil(ox); d < W - ox; d++) { const u = d / R; let s; if (Math.abs(u) < 0.995) { const ph = Math.asin(u) - a; if (Math.abs(ph) > 1.5) { put(); run = null; continue; } s = R * Math.sin(ph); } else s = d - Math.sign(d) * R * (1 - Math.cos(a)); s = Math.round(s + ox); const dy = Math.round(d * ln); if (s < 0 || s >= W) { put(); run = null; continue; } if (run && s === run.s + run.n && dy === run.dy) run.n++; else { put(); run = { s, d, n: 1, dy }; } } put();
}
// ---------------------------------------------------------------- bodies that are only numbers
// eases: in (speeds up), out (slows down), lin, snap (most of the way at once, then the rest), over (goes past and comes back), and a soft start and stop without one
const AR_EASE = { in: k => k * k * k, in2: k => k * k, out: k => 1 - Math.pow(1 - k, 3), lin: k => k, snap: k => 1 - Math.pow(1 - k, 6), over: k => { const q = k - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; } };
function arAt(K, c, s, rest) { let v = rest; for (const [T, P, d = 0.2, e] of K) { if (!(c in P)) continue; let to = P[c]; if (typeof to === 'function') to = to(s); if (to == null) to = rest; if (s >= T) { v = to; continue; } if (s > T - d) v += (to - v) * (AR_EASE[e] || smooth)((s - T + d) / d); break; } return v; }
// seconds into its attack: held while a hit is, and going on past the last one
const arS = (v, a, t) => { const C = jgClock(v, a, t), L = a.lastL - a.t0; return C.w >= 0 ? L + C.w : a.done && a.tailLate ? Math.min(C.s, L) : C.s; };          // (it holds still for as long as a counter holds it)
// for a body that goes somewhere by itself in state(): its numbers go along with it (the game hangs them over the place it has in the row). Call it last in state()
function arTag(v, t, up = 64) { const x = v.x, y = v.y + Math.min(0, v.lift || 0) - up, g = v.arTg; if (!g || t < g.t || t - g.t > 0.5) v.arTg = { x, y, t }; else { const k = 1 - Math.exp(-(t - g.t) * 16); g.x += (x - g.x) * k; g.y += (y - g.y) * k; g.t = t; } v.tag = { x: v.arTg.x, y: v.arTg.y, t }; }
function arPose(v, t, rest, K, o = {}) {
  const S = v.arS || (v.arS = {}), F = typeof View !== 'undefined' ? View.F : null; if (S.t === t && S.now) return S.now; const a = F && F.act && F.act.actor === v.u ? F.act : null, R = rest(t, v), src = K && a ? a : K || o.key || 'rest';
  if (S.src !== src) { S.from = S.now ? Object.assign({}, S.now) : null; S.t0 = t; S.d = K ? o.in ?? 0.22 : o.out ?? 0.5; S.src = src; } const k = S.from ? smooth(clamp((t - S.t0) / S.d, 0, 1)) : 1, s = a ? arS(v, a, t) : o.s || 0, P = {};
  for (const c in R) { let q = K ? arAt(K, c, s, R[c]) : R[c]; if (k < 1 && S.from[c] != null) q = lerp(S.from[c], q, k); P[c] = q; } P.s = s; S.t = t; S.now = P; return P;
}
// a bending arm (a trunk, a tentacle, a neck) from (x0, y0) to (x1, y1), L long: n points along it, all the same distance apart. bend: which side it bows out to (+ left of the way it goes), curl: how much its end rolls over
function arReach(x0, y0, x1, y1, L, n = 5, bend = 1, curl = 0) {
  const dx = x1 - x0, dy = y1 - y0, D = Math.hypot(dx, dy) || 1, ux = -dy / D, uy = dx / D, at = (h, k) => { const m = 1 - k, cx = (x0 + x1) / 2 - ux * h * 2, cy = (y0 + y1) / 2 - uy * h * 2; return [m * m * x0 + 2 * m * k * cx + k * k * x1, m * m * y0 + 2 * m * k * cy + k * k * y1]; }, len = h => { let s = 0, p = at(h, 0); for (let i = 1; i <= 16; i++) { const q = at(h, i / 16); s += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return s; };
  let lo = 0, hi = L; if (len(0) < L) for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (len(m) < L) lo = m; else hi = m; } const h = lo * bend, T = len(h), out = []; let s = 0, p = at(h, 0), j = 1; for (let i = 1; i <= 64 && j <= n; i++) { const q = at(h, i / 64); s += Math.hypot(q[0] - p[0], q[1] - p[1]); while (j <= n && s >= T * j / n - 0.01) { out.push(q.slice()); j++; } p = q; } while (out.length < n) out.push([x1, y1]);
  if (curl) for (let i = 1; i < n; i++) { const a = curl * i * i / (n * n), q = out[i - 1], r = out[i], X = r[0] - q[0], Y = r[1] - q[1], c = Math.cos(a), z = Math.sin(a), mx = X * c - Y * z - X, my = X * z + Y * c - Y; for (let m = i; m < n; m++) { out[m][0] += mx; out[m][1] += my; } } return out;
}
// ---------------------------------------------------------------- its portrait, for a boss too big for one of its own (packed by tools/arena-face.py). Drawn at half its size
function arFace(kind, png) {
  if (typeof Portraits === 'undefined') return; const c = document.createElement('canvas'); c.width = 140; c.height = 144; const img = new Image(); img.onload = () => { c.getContext('2d').drawImage(img, 0, 0); if (typeof View !== 'undefined') View.stripAt = null; }; img.src = 'data:image/png;base64,' + png; Portraits.cache[kind] = { c, w: 140, h: 144, ox: 0, oy: 0 };
}
// These portraits are 140 px wide and the turn order shows them at 20. Taking every third or fourth pixel turned them into noise, so
// they're averaged down first, once for each size, with a little more contrast to make up for it
function arSmallFace(st, f, s, c) {
  const sx = clamp(Math.round(f.x - st.ox - c / 2), 0, Math.max(0, st.w - c)), sy = clamp(Math.round(f.y - st.oy - c / 2), 0, Math.max(0, st.h - c)), D = st.c.getContext('2d').getImageData(sx, sy, c, c).data, o = document.createElement('canvas'); o.width = o.height = s; const g = o.getContext('2d'), im = g.createImageData(s, s), k = c / s, A = new Float32Array(s * s * 4); let any = 0, mean = 0;
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const x0 = i * k, x1 = x0 + k, y0 = j * k, y1 = y0 + k; let r = 0, gr = 0, b = 0, a = 0, w = 0; for (let y = Math.floor(y0); y < Math.min(c, Math.ceil(y1)); y++) for (let x = Math.floor(x0); x < Math.min(c, Math.ceil(x1)); x++) { const q = (Math.min(x1, x + 1) - Math.max(x0, x)) * (Math.min(y1, y + 1) - Math.max(y0, y)), n = (y * c + x) * 4, l = D[n] * 0.3 + D[n + 1] * 0.59 + D[n + 2] * 0.11, z = q * D[n + 3] / 255 * (1 + (l > 205 ? 1.6 : 0)); r += D[n] * z; gr += D[n + 1] * z; b += D[n + 2] * z; a += z; w += q; }
    const n = (j * s + i) * 4; if (a > 0.3 * w) { A[n] = r / a; A[n + 1] = gr / a; A[n + 2] = b / a; A[n + 3] = 1; any++; mean += (A[n] + A[n + 1] + A[n + 2]) / 3; } }
  if (any < s * s * 0.2) return null; mean /= any; for (let n = 0; n < A.length; n += 4) { if (!A[n + 3]) continue; for (let m = 0; m < 3; m++) im.data[n + m] = clamp(mean + (A[n + m] - mean) * 1.22, 0, 255); im.data[n + 3] = 255; } g.putImageData(im, 0, 0); return o;
}
if (typeof Portraits !== 'undefined') {
  const d0 = Portraits.draw, S = new WeakMap(); Portraits.draw = function (u, x, y, s) {
    const K = u && u.side !== 'hero' && typeof AR_KIT !== 'undefined' && AR_KIT[u.kind] && KITS[u.kind], f = K && ART[K.art] && ART[K.art].face, c = f && f.size ? Math.round(f.size * s / 26) : 0; if (!(c > s * 1.25)) return d0.apply(this, arguments);
    const st = this.of(u); if (!st.c || !(st.w >= c && st.h >= c)) return d0.apply(this, arguments); let M = S.get(st.c); if (!M) S.set(st.c, M = {}); const k = [s, c, f.x, f.y].join(); if (!M[k]) M[k] = arSmallFace(st, f, s, c); if (!M[k]) return d0.apply(this, arguments); UI.g.drawImage(M[k], x, y);
  };
}
// ---------------------------------------------------------------- on the boss's bar, and over its head
const arBar = (bx, by, BW, u, v, t, K) => { if (K.big && !u.arBig) uiBox(bx + Math.round(BW * K.bigAt), by - 1, 1, 7, '#0a0607'); };
if (typeof clbIcons === 'function') clbIcons(A => {
  const P = { k: '#0a0607', a: '#8a5a14', b: '#d89a2c', c: '#ffd870', w: '#fffbe0', g: '#5a6478', h: '#8c98b0', i: '#c8d4e4' };
  A.arOpen = { pal: P, rows: ['..c....', '.cb.w..', 'cb..wb.', 'c..wwb.', 'cb..wb.', '.cb.b..', '..c....'] }; A.arHigh = { pal: P, rows: ['...i...', '..ihi..', '.ih.hi.', '...h...', '...h...', '.......', 'ggggggg'] }; A.arFirm = { pal: { a: '#eef2fa', b: '#aab4c8', c: '#6a7488', d: '#343a4c', e: '#ffc062' }, rows: ['..aab..', '.a...b.', '.aeeeb.', 'aabbbcc', 'abbbbcd', 'bbbbccd', 'cccdddd'] };          // (a weight with a ring on top)
});
if (typeof View !== 'undefined' && typeof SOUNDS !== 'undefined') {
  Object.assign(SOUNDS, {
    // something heavy comes loose, and there it is: a low knock, and two clear notes over it
    arOpen(S, t) { S.thump(t, { f0: 120, f1: 40, dur: 0.34, gain: 0.3 }); S.burst(t, { dur: 0.09, f: 900, q: 0.8, gain: 0.16 }); S.pluck(t + 0.03, { f: sfxNote(392, 0), gain: 0.09, dur: 0.5 }); S.pluck(t + 0.11, { f: sfxNote(392, 7), gain: 0.1, dur: 0.8 }); },
    arShut(S, t) { S.thump(t, { f0: 90, f1: 50, dur: 0.16, gain: 0.14 }); S.burst(t, { dur: 0.05, f: 500, q: 1, gain: 0.08 }); },
  });
  const on0 = View.on; View.on = function (e) {
    if (e.type === 'arOpen') { const v = this.of(e.unit); if (v) { v.arOpT = e.t; this.num(e.unit, null, 0, 'OPEN', 'haste', e.t + 0.12); Sfx.play('arOpen', 0.06); } return; }
    if (e.type === 'arShut') { const v = this.of(e.unit); if (v) v.arShT = e.t; Sfx.play('arShut'); return; }
    if (e.type === 'arHalf') { const v = this.of(e.unit); if (v) v.arHfT = e.t; return; } return on0.apply(this, arguments);
  };
}
// how open it is, for whoever draws it: 0 shut, up to 1 as it opens (0.25 s), and back
const arOpenK = (v, t) => (v.u.arOpen ? clamp((t - (v.arOpT ?? -9)) / 0.25, 0, 1) : v.arShT != null ? 1 - clamp((t - v.arShT) / 0.3, 0, 1) : 0);
// a hard gold glint that runs over something open now and then, so it's still plain a few seconds later. x, y: the middle of what's open, w how wide
function arGlint(q, x, y, w, t, seed = 0) { const p = (t + seed * 0.37) % 1.3; if (p > 0.34) return; const k = p / 0.34, X = Math.round(x + (k - 0.5) * w), h = Math.round(9 * Math.sin(Math.PI * k)); q.fillStyle = '#fff6c8'; for (let j = -h; j <= h; j++) q.fillRect(X - Math.round(j * 0.4), Math.round(y + j), 1 + (Math.abs(j) < h * 0.5 ? 1 : 0), 1); q.fillStyle = '#ffce50'; for (let j = -h; j <= h; j += 2) q.fillRect(X - Math.round(j * 0.4) - 2, Math.round(y + j), 1, 1); }
// ---------------------------------------------------------------- things that hold on to what they hit
// a limb from the moment it lands: it stays where it is (at) until the press is judged, and then a block knocks it back (back), or it goes on through (on). b: the blow
function arLands(b, at, on, back, d = 0.1) { const G = {}, o = {}; for (const c in at) o[c] = s => { if (b.grade && G.s == null) { G.s = s; G.ok = b.key !== 'dodge' && b.grade !== 'miss'; } if (G.s == null) return at[c]; return lerp(at[c], (G.ok ? back : on)[c] ?? at[c], AR_EASE.out(clamp((s - G.s) / d, 0, 1))); }; return o; }
// what lifts whoever's standing on it: AR_RIDE.push((v, t) => px up)
const AR_RIDE = [];
// side by side and all hit at the same moment: the number of whoever's in the middle goes a line higher, or they run into each other
if (typeof View !== 'undefined' && View.num) {
  const n0 = View.num; View.num = function (u, x, y, text, kind, t) {
    const e = n0.apply(this, arguments), a = this.F && this.F.act; if (!e || e.beside || !u || u.side !== 'hero' || !a || !arIs(a.actor) || !a.blows) return e; const at = a.blows.filter(b => b.L != null && Math.abs(b.L - t) < 0.3 && b.def && b.def.crash).map(b => b.tgt || b.target), n = new Set(at.length ? at : a.blows.filter(b => Math.abs((b.L ?? -9) - t) < 0.05)).size; if (n < 2) return e;
    const xs = this.vis.filter(v => v.u.side === 'hero' && Math.abs(v.x - this.of(u).x) < 130).map(v => Math.round(v.x)).sort((p, q) => p - q), i = xs.indexOf(Math.round(this.of(u).x)); if (i % 2 === 1 && Math.min(xs[i] - xs[i - 1], (xs[i + 1] ?? 9999) - xs[i]) < 76) e.lift += e.h + 1; return e; };
}
// places with nothing loose on the floor (glass, ice): no bits hop up under a blow and no dust comes off anybody's feet. AR_BARE.add('arclock')
const AR_BARE = new Set();
if (typeof Stir !== 'undefined') { const k0 = Stir.kick; Stir.kick = function () { return AR_BARE.has(Stage.field) ? undefined : k0.apply(this, arguments); }; }
if (typeof Fx !== 'undefined' && Fx.dust) { const d0 = Fx.dust; Fx.dust = function () { return AR_BARE.has(Stage.field) ? {} : d0.apply(this, arguments); }; }
if (typeof View !== 'undefined') {
  const hook = () => { const h0 = View.posHook; if (h0 && h0.ar) return; const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r || !v.u || v.u.side !== 'hero' || !AR_RIDE.length) return r; let up = 0; for (const f of AR_RIDE) up += f(v, t) || 0; return up ? { x: v.x - (v.p ? this.hipsAlong(v, v.p, {}) : 0), y: v.y, up: Math.round(up) } : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.ar = true; View.posHook = h; };
  hook(); if (typeof addEventListener === 'function') addEventListener('load', hook);
}
