'use strict';
// THE OUTRIDER AND HER HORSE, AGAIN (docs/plan/90): her body, her gaits and her moves stay as they are. New: every color one step apart from the
// next so the riding can be seen, road dust in long low sheets instead of round puffs, clods with a wet underside, a wall of dust round the ring
// that turns the way she rides, and the whole horizon coming back with her in the Long Ride. No horseshoes, stars or crescents.
const REOU = {
  d: ['#2a1a1b', '#432c2a', '#60433b', '#7e594b', '#99705d', '#b38b75'],          // road dust, dark to light
  g: ['#2b1916', '#4a2f24', '#6e4830', '#93643e', '#b48050', '#d0a06c'],          // the same with the low sun behind it
  wet: ['#120b0c', '#22161a', '#3a262a', '#62444a'], top: ['#3e2a24', '#6a4838', '#94694c', '#b88c66'],          // a clod: its underside, its crust
  steel: ['#f2f8fc', '#c2d4e2', '#7c94aa'], sky: ['#16324e', '#2a6496', '#58a0d2', '#a4d8f4'], wood: ['#3a2618', '#7a5a3c', '#b8946a'],
};
// ---------------------------------------------------------------- the paint: one page as big as the stage, filled in memory and laid down in one go
const REOU_B = { W: 720, H: 400, ox: -40, oy: -24, c: null };
const reOuHex = (() => { const M = new Map(); return s => { let v = M.get(s); if (v === undefined) M.set(s, v = (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0); return v; }; })();
function reOuPage() { const B = REOU_B; if (!B.c) { B.c = document.createElement('canvas'); B.c.width = B.W; B.c.height = B.H; B.g = B.c.getContext('2d', { willReadFrequently: true }); B.img = B.g.createImageData(B.W, B.H); B.px = new Uint32Array(B.img.data.buffer); B.z = new Float32Array(B.W * B.H); } return B; }
// sheets of dust: lobes twice as long as they are high, the nearest on top, lit from above      L: [x, y, rx, ry, its own, how far it has turned, how much of it is gone]
function reOuSheet(q, L, T, o = {}) {
  if (!L.length) return; const B = reOuPage(), { W, H, ox, oy, px, z } = B, C = T.map(reOuHex), fy = o.fy == null ? 1e9 : o.fy, D = o.dir || 1, ns = o.ns || 7; let X0 = W, X1 = -1, Y0 = H, Y1 = -1;
  for (const [lx, ly, rx, ry, sd, an, eat = 0] of L) {
    if (rx < 0.8 || eat >= 1) continue; const x0 = Math.max(0, Math.floor(lx - rx - ox)), x1 = Math.min(W - 1, Math.ceil(lx + rx - ox)), y0 = Math.max(0, Math.floor(ly - ry - oy)), y1 = Math.min(H - 1, Math.ceil(ly + ry - oy), Math.round(fy - oy)); if (x1 < x0 || y1 < y0) continue; const ca = 0.32 * Math.cos(an), sa = 0.32 * Math.sin(an), bias = (sd % 3) * 1.3 + (o.near ? ly * 0.4 : 0);
    for (let j = y0; j <= y1; j++) { const ny = (j + oy - ly) / ry; for (let i = x0; i <= x1; i++) { const nx = (i + ox - lx) / rx, d2 = nx * nx + ny * ny; if (d2 >= 1) continue; const a = Math.atan2(ny, nx), R = 0.89 + 0.07 * Math.sin(a * 5 + an * 2 + sd) + 0.04 * Math.sin(a * 11 - an * 3); if (d2 >= R * R) continue; const zz = Math.sqrt(R * R - d2), Z = zz * ry + bias + 1, k = j * W + i; if (Z <= z[k]) continue; const X = i + ox, Y = j + oy;
      if (zz < 0.34 && hash2(X, Y, 3) < 0.45) continue; if (eat > 0 && A2FX.vn(X * 0.055 + 90, Y * 0.21 + 90, ns) < eat * 1.3 - zz * 0.34 * (1 - eat)) continue;
      const l = 2.6 - ny * 1.5 - nx * 0.4 * D + 0.42 * Math.cos(a * 5 + an * 2 + sd) * Math.min(1, d2 * 1.6) + 0.22 * Math.sin(Math.hypot(nx + ca, ny + sa) * 6 - an * 1.2 + a) + (((X + Y) & 1) - 0.5) * 0.46; z[k] = Z; px[k] = C[l > 4.1 ? 5 : l > 3.2 ? 4 : l > 2.3 ? 3 : l > 1.4 ? 2 : l > 0.5 ? 1 : 0]; if (i < X0) X0 = i; if (i > X1) X1 = i; if (j < Y0) Y0 = j; if (j > Y1) Y1 = j; } }
  }
  if (X1 < X0) return; const w = X1 - X0 + 1, h = Y1 - Y0 + 1, sm = q.imageSmoothingEnabled; B.g.putImageData(B.img, 0, 0, X0, Y0, w, h); q.imageSmoothingEnabled = false; q.drawImage(B.c, X0, Y0, w, h, X0 + ox, Y0 + oy, w, h); q.imageSmoothingEnabled = sm;
  for (let j = Y0; j <= Y1; j++) { px.fill(0, j * W + X0, j * W + X1 + 1); z.fill(0, j * W + X0, j * W + X1 + 1); }
}
const reOuGone = (u, from) => clamp((u - from) / (1 - from), 0, 1);
// ---------------------------------------------------------------- strips of standing dust, made once and pulled past: the far line, the ring's wall, the wall that comes with her
// A big puff carries small ones on its back and round its shoulders; the light comes from the big one's roundness first and the small one's second, and toward the foot everything sinks into one tone. Repeats after W
const REOU_S = {}, REOU_SK = { far: [512, 30, 10], ring: [512, 74, 21], wall: [768, 136, 40], low: [512, 56, 16] };          // width, height, a big puff
// the big one: turrets of dust, each a heap of billows, each billow a handful of puffs. All three round the light, the biggest first
function reOuTurrets(p, z, W, H, T, S = 1) {
  const L = []; for (let r = 0; r < 4; r++) { const n = Math.round([9, 11, 13, 16][r] * W / 768 / S); for (let i = 0; i < n; i++) { const h = j => hash2(i + r * 40, j, 71), R = S * [38, 34, 28, 22][r] * (0.62 + 0.76 * h(1)); L.push([(i + 0.5 + (h(2) - 0.5) * 0.9) * W / n, Math.max(R * 1.02 + 2, S * ([40, 66, 94, 118][r] + (h(3) - 0.5) * 26)), R, S * (r * 15 + h(4) * 14), i + r * 40]); } }
  for (const [X, Y, R, Z, id] of L) for (let b = 0; b < 17; b++) {
    const g = j => hash2(id * 23 + b, j, 72), an = -Math.PI * (1.3 * g(1) - 0.15), d = b < 2 ? 0.2 * R : R * (0.25 + 0.6 * Math.sqrt(g(2))), br = R * (b < 2 ? 0.7 : 0.24 + 0.2 * g(3)), bx = X + Math.cos(an) * d * 1.1, by = Y + Math.sin(an) * d * 0.95 + (b < 2 ? R * 0.2 : 0);
    for (let c = -1; c < 9; c++) { const e = j => hash2(id * 23 + b, c * 9 + j, 73), a2 = -Math.PI * (1.25 * (c + 0.5 + (e(3) - 0.5) * 0.7) / 9 - 0.12), dd = c < 0 ? 0 : br * (0.45 + 0.35 * e(1)), rr = c < 0 ? br * 0.86 : br * (0.3 + 0.22 * e(2)), cx = bx + Math.cos(a2) * dd, cy = by + Math.sin(a2) * dd;
      for (let y = Math.max(0, Math.ceil(cy - rr)); y <= Math.min(H - 1, cy + rr); y++) for (let x = Math.ceil(cx - rr); x <= cx + rr; x++) { const nx = (x - cx) / rr, ny = (y - cy) / rr, d2 = nx * nx + ny * ny; if (d2 >= 1) continue; const u = (x - X) / (R * 1.2), v = (y - Y) / (R * 1.2), s2 = (x - bx) / (br * 1.2), t2 = (y - by) / (br * 1.2), zz = Z + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * R * 0.9 + Math.sqrt(Math.max(0, 1 - s2 * s2 - t2 * t2)) * br * 0.7 + Math.sqrt(1 - d2) * rr * 0.6, q = y * W + ((x % W) + W) % W; if (zz <= z[q]) continue; z[q] = zz;
        const f = y / H, l = lerp(3.0 - v * 1.5 - u * 0.5 - t2 * 1.05 - s2 * 0.3 - (c < 0 ? 0 : ny * 0.55), 1.2, clamp((f - 0.42) * 1.4, 0, 0.86)) - 0.55 * f + (((x + y) & 1) - 0.5) * 0.44; p[q] = T[l > 4.5 ? 5 : l > 3.55 ? 4 : l > 2.6 ? 3 : l > 1.6 ? 2 : l > 0.6 ? 1 : 0]; } } }
}
function reOuStrip(k, m) {
  const S = REOU_S[k] || (REOU_S[k] = { c: [] }), [W, H, P] = REOU_SK[k]; if (S.c[m]) return S.c[m]; const T = (k === 'wall' ? ['#21140f', '#37211a', '#4e3125', '#694632', '#855d41', '#a17752'] : k === 'low' ? ['#1d120f', '#301e18', '#432b21', '#573a2b', '#6e4c37', '#866044'] : k === 'far' ? ['#2a1a28', '#40283a', '#583846', '#714b52', '#8a605f', '#a57a6e'] : REOU.d).map(reOuHex);
  if (!S.p) {
    const p = S.p = new Uint32Array(W * H), z = new Float32Array(W * H).fill(-1e3), sd = k.length * 13, rows = Math.max(1, Math.round((H - P * 0.8) / (P * 0.8)));
    if (k === 'wall' || k === 'low') reOuTurrets(p, z, W, H, T, k === 'low' ? 0.42 : 1); else for (let r = 0; r <= rows; r++) { const n = Math.round(W / (P * (r ? 1.15 : 1.35))); for (let i = 0; i < n; i++) { const h = j => hash2(i + r * 50, j, sd), R = P * (0.72 + 0.5 * h(1)) * (r ? 1 : 0.86), X = (i + 0.5 + (h(2) - 0.5) * 0.7) * W / n, Y = Math.max(R * 0.93 + 1, P * 0.95 + r * P * 0.8 + (h(3) - 0.5) * P * (r ? 0.5 : 0.7));
      const kids = 15; for (let c = -1; c < kids; c++) { const g = j => hash2(i * 17 + c, r * 9 + j, sd + 3), an = -Math.PI * (1.16 * (c + 0.5) / kids * 1.15 - 0.18), d = c < 0 ? 0 : R * (0.34 + 0.4 * g(1)), rr = c < 0 ? R * 0.8 : R * (0.26 + 0.2 * g(2)), cx = X + Math.cos(an) * d * 1.08, cy = Y + Math.sin(an) * d * 0.94;
        for (let y = Math.max(0, Math.floor(cy - rr)); y <= Math.min(H - 1, cy + rr); y++) for (let x = Math.floor(cx - rr); x <= cx + rr; x++) { const nx = (x - cx) / rr, ny = (y - cy) / rr, d2 = nx * nx + ny * ny; if (d2 >= 1) continue; const bx = (x - X) / (R * 1.25), by = (y - Y) / (R * 1.25), b2 = Math.min(1, bx * bx + by * by), zz = Math.sqrt(1 - d2) * rr * 0.6 + Math.sqrt(1 - b2) * R + r * P * 0.62 + h(4) * P * 0.4, q = y * W + ((x % W) + W) % W; if (zz <= z[q]) continue; z[q] = zz;
          const f = y / H, l = lerp(3.05 - by * 1.75 - bx * 0.5 - (c < 0 ? 0 : ny * 0.85 + nx * 0.25), 1.35, clamp((f - 0.34) * 1.35, 0, 0.88)) - 0.5 * f + (((x + y) & 1) - 0.5) * 0.5; p[q] = T[l > 4.35 ? 5 : l > 3.45 ? 4 : l > 2.55 ? 3 : l > 1.6 ? 2 : l > 0.65 ? 1 : 0]; } } } }
    for (let y = Math.round(H * 0.6); y < H; y++) for (let x = 0; x < W; x++) if (!p[y * W + x]) p[y * W + x] = T[(x + y) & 1 ? 1 : 2];
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H), o = new Uint32Array(I.data.buffer); o.set(S.p); if (m) for (let j = 0; j < H; j++) for (let x = 0; x < W; x++) { const N = X => A2FX.vn(X * 0.045 + 90, j * 0.2 + 60, 8) * 0.8 + 0.2 * A2FX.vn(X * 0.16 + 200, j * 0.5 + 60, 9), w = x / W; if (lerp(N(x), N(x - W), w) < [0, 0.42, 0.58][m]) o[j * W + x] = 0; }
  g.putImageData(I, 0, 0); return (S.c[m] = c);
}
// (made while she rides in, one a third of a second, so nothing stops later)
const REOU_WARM = []; for (const k of ['ring', 'far', 'low', 'wall']) for (const m of [0, 1, 2]) REOU_WARM.push([k, m]);
function reOuWarm(v, t) { if (v.reOuW == null) v.reOuW = t; const n = Math.floor((t - v.reOuW) / 0.33), w = REOU_WARM.find(([k, m]) => !(REOU_S[k] && REOU_S[k].c[m])); if (w && n !== v.reOuN) { v.reOuN = n; reOuStrip(w[0], w[1]); } }
const reOuStage = o => (o < 0.3 ? 0 : o < 0.66 ? 1 : 2);
// a strip across the stage, its top at y1 - h, cut off at y1 (a little up and down, like the foot of a cloud)
function reOuAcross(q, k, m, off, y1, h, x0 = -20, x1 = 660) {
  if (h < 1) return; const c = reOuStrip(k, m), W = c.width, H = Math.min(c.height, h); q.imageSmoothingEnabled = false; const s = 8; let sx = ((Math.round(x0 + off) % W) + W) % W; sx -= sx % s; const lag = ((Math.round(x0 + off) % W) + W) % W - sx;
  for (let x = x0 - lag; x < x1; x += s, sx = (sx + s) % W) { const e = Math.round(2.2 * Math.sin(sx * 0.061) + 1.8 * Math.sin(sx * 0.157 + 1)), hh = Math.round(H + (h >= c.height ? 0 : e)); if (hh > 0) q.drawImage(c, sx, 0, s, Math.min(hh, c.height), x, Math.round(y1 - H), s, Math.min(hh, c.height)); }
}

// ---------------------------------------------------------------- what the ground does
// a clod knocked out of the road: a crust on top, dark and wet underneath, turning over as it goes. It stays where it lands      { x, y, dx: how far, up: how high, r, tf: how long in the air, fy, print: half a hoof in it, seed }
FX_KINDS.reOuClod = EnPaint.wrap((q, e, u, dt) => {
  const f = clamp(dt / e.tf, 0, 1), h = j => hash2(e.seed, j, 31), land = f >= 1, x = e.x + e.dx * (f + (land ? 0.1 * (1 - Math.exp(-(dt - e.tf) * 9)) : 0)), y = lerp(e.y, e.fy, f) - 4 * e.up * f * (1 - f), a = (h(1) - 0.5) * 2 + (land ? e.tf : dt) * (7 + 6 * h(2)) * Math.sign(e.dx || 1), r = e.r, c = Math.cos(a), s = Math.sin(a), n = Math.ceil(r * 1.35), o = clamp((u - 0.8) / 0.2, 0, 1);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const X = i * c + j * s, Y = j * c - i * s, A = Math.atan2(Y * 1.25, X), d = Math.hypot(X, Y * 1.25), E = r * (0.84 + 0.15 * Math.sin(A * 2 + e.seed) + 0.12 * Math.sin(A * 3 + e.seed * 2) + 0.06 * Math.sin(A * 7)); if (d > E || hash2(i, j, 7) < o) continue; const k = d / E, g = hash2(Math.floor(X * 0.8 + 40), Math.floor(Y * 0.8 + 40), e.seed), crust = Y < -E * 0.16 + (g - 0.5) * 2;
    let t = crust ? REOU.top[clamp(Math.round(1.6 - (j / n) * 1.5 + (g - 0.5) * 1.5), 0, 3)] : REOU.wet[k > 0.84 ? 0 : g > 0.86 ? 3 : clamp(Math.round(1.1 - (j / n) * 1.1 + (g - 0.5)), 0, 2)]; if (crust && k > 0.86) t = REOU.top[j < 0 ? 3 : 1];
    if (e.print && crust) { const m = Math.hypot(X, (Y + E * 0.62) * 1.9); if (m > E * 0.34 && m < E * 0.56) t = REOU.wet[0]; } fxPx(q, Math.round(x + i), Math.round(y + j), t); }
  if (!land) for (let i = 0; i < 7; i++) { const z = dt - 0.025 * (i + 1); if (z < 0) continue; const F = z / e.tf, X = e.x + e.dx * F + (hash2(i, 5, e.seed) - 0.5) * r, Y = lerp(e.y, e.fy, F) - 4 * e.up * F * (1 - F) + 60 * (0.025 * i) ** 1.4; fxPx(q, Math.round(X), Math.round(Y), REOU.wet[i % 2 + 1]); if (i < 3) fxPx(q, Math.round(X) + 1, Math.round(Y), REOU.top[1]); }
});
const reOuClods = (T, x, y, N, o = {}) => N.forEach(([dx, up, r, tf = 0.42, dy = 0], i) => Fx.kind('reOuClod', Object.assign({ x, y: y - (o.h || 3), dx, up, r, tf, fy: y + 1 + dy, t0: T, life: 1.9 + 0.2 * i, seed: (Math.round(T * 53) + i * 7) % 89 }, o.at)));
// where a hoof was: a dark half moon pressed in, its near edge lit
FX_FLOOR.add('reOuPrint'); FX_KINDS.reOuPrint = (q, e, u) => { const G = RE_G(); if (hash2(Math.round(e.x), 3, 5) < clamp((u - 0.7) / 0.3, 0, 1)) return; const X = Math.round(e.x), Y = Math.round(e.y), d = e.d || 1; q.fillStyle = G[0]; q.fillRect(X - 3, Y - 1, 6, 1); q.fillRect(X - 3 + (d > 0 ? 0 : 3), Y, 3, 1); q.fillRect(X - 3, Y, 1, 1); q.fillRect(X + 2, Y, 1, 1); q.fillStyle = G[3]; q.fillRect(X - 3, Y + 1, 6, 1); q.fillStyle = REOU.wet[1]; q.fillRect(X - d * 6, Y, 2, 1); q.fillStyle = G[2]; q.fillRect(X - d * 6, Y - 1, 2, 1); };
// the lance has gone through here: one straight gap, and the dust stands open on both sides of it before it falls shut      { x, y, d, L, back, an: how steep, H: how wide it opens, hold, core }
FX_KINDS.reOuGap = EnPaint.wrap((q, e, u, dt) => {
  const an = (e.an || 0) * D2R, c = Math.cos(an) * e.d, s = Math.sin(an), k = clamp((dt + 0.02) / 0.075, 0, 1), L = e.L * k, op = 1 - Math.exp(-(dt + 0.01) / 0.05), hold = e.hold || 0.16, shut = smooth(clamp((dt - hold) / 0.3, 0, 1)), eat = clamp((dt - hold * 0.7) / 0.42, 0, 1), n = Math.ceil(e.L / 8), st = Math.abs(s), A = [], ln = e.back == null ? 26 : e.back;
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, z = f * e.L; if (z > L) break; const w = Math.sin(Math.PI * Math.min(1, 0.12 + f * 0.86)), o = (1.5 + e.H * w) * op * (1 - 0.6 * shut); for (const m of [-1, 1]) { const h = j => hash2(i, j + m, e.seed || 3), rx = lerp(12, 6, st) * (0.7 + 0.6 * h(1)) * (0.5 + 0.6 * w), ry = lerp(4.2, 5.5, st) * (0.75 + 0.5 * h(2)) * (0.45 + 0.7 * w), g = o + ry * 0.92; A.push([e.x + c * (z - ln) - s * m * g * e.d + e.d * 14 * dt, e.y + s * (z - ln) + Math.cos(an) * m * g + (m > 0 ? 1 : -0.4) * 12 * shut * h(3), rx, ry, i * 2 + (m > 0 ? 1 : 0), m * (i + dt * 6), eat]); } }
  reOuFlat(q, A, e.T || REOU.d); if (dt < 0.13 && e.core !== 0) { const a0 = clamp((dt - 0.05) / 0.08, 0, 1); for (let z = L * a0 * 0.8; z < L; z++) { const X = Math.round(e.x + c * (z - ln)), Y = Math.round(e.y + s * (z - ln)); fxPx(q, X, Y, REOU.steel[z > L * 0.55 ? 0 : 1]); if (st > 0.6) fxPx(q, X + 1, Y, REOU.steel[2]); else fxPx(q, X, Y + 1, REOU.steel[2]); } }
});
// (a few lobes inside somebody else's page: slower, for small things)
function reOuFlat(q, L, T) { const Z = new Map(); for (const [lx, ly, rx, ry, sd, an, eat = 0] of L) { if (eat >= 1) continue; for (let y = Math.floor(ly - ry); y <= ly + ry; y++) for (let x = Math.floor(lx - rx); x <= lx + rx; x++) { const nx = (x - lx) / rx, ny = (y - ly) / ry, d2 = nx * nx + ny * ny; if (d2 >= 1) continue; const a = Math.atan2(ny, nx), R = 0.89 + 0.07 * Math.sin(a * 5 + an * 2 + sd) + 0.04 * Math.sin(a * 11 - an * 3); if (d2 >= R * R) continue; const zz = Math.sqrt(R * R - d2), k = (y + 500) * 2000 + x + 500, z = zz * ry + (sd % 3) * 0.8 + 1; if (z <= (Z.get(k) || 0)) continue; if (zz < 0.34 && hash2(x, y, 3) < 0.45) continue; if (eat > 0 && A2FX.vn(x * 0.07 + 90, y * 0.24 + 90, 7) < eat * 1.3 - zz * 0.34 * (1 - eat)) continue; Z.set(k, z); const l = 2.6 - ny * 1.5 - nx * 0.4 + 0.42 * Math.cos(a * 5 + an * 2 + sd) * Math.min(1, d2 * 1.6) + 0.22 * Math.sin(Math.hypot(nx, ny) * 6 - an * 1.2 + a) + (((x + y) & 1) - 0.5) * 0.46; fxPx(q, x, y, T[l > 4.1 ? 5 : l > 3.2 ? 4 : l > 2.3 ? 3 : l > 1.4 ? 2 : l > 0.5 ? 1 : 0]); } } }
// both heels: two hard jets of dust, straight away from the hooves, that roll into one      { x, y, d, L, W, seed }
FX_KINDS.reOuDent = EnPaint.wrap((q, e, u, dt) => { const g = 1 - Math.exp(-(dt + 0.014) / 0.05), eat = reOuGone(u, 0.3), A = []; for (const m of [0, 1]) for (let i = 0; i < 8; i++) { const h = j => hash2(i, j + m * 9, e.seed || 5), z = (i + 0.5) / 8, X = e.L * z * g * (1 + 0.2 * u), r = (e.W || 1) * (3 + 7 * z) * (0.8 + 0.35 * h(1)) * (0.6 + 0.4 * g); A.push([e.x + e.d * X, e.y + (m ? 1 : -1) * (e.W || 1) * (8 - 3 * z) + (m ? -1 : 0) * 3 * z + (h(2) - 0.5) * 3 + (m ? 4 : 0) * z, r * 1.25, r * 0.8, i * 2 + m, e.d * (i + dt * (5 + 3 * h(3))), clamp(eat * 1.2 + (0.5 - z) * eat, 0, 1)]); } reOuFlat(q, A, REOU.d); });
// what she drags out of the wall with her: a tongue of dust along the very way she has ridden, torn to nothing from its old end      { a, T0, T1, dy, r, off }
FX_KINDS.reOuTongue = (q, e, u, dt, t) => { const T = View.dispTime ? View.dispTime(e.a, t) : t, A = [], n = e.n || 16; for (let i = 0; i < n; i++) { const z = lerp(e.T0, e.T1, i / (n - 1)); if (z > T) break; const W = ouWay(e.a, z), age = T - z, h = j => hash2(i, j, e.seed || 4), k = 1 - Math.exp(-age / 0.12), eat = clamp((age - 0.16 - 0.2 * h(1)) / 0.5, 0, 1); if (eat >= 1) continue; for (const m of [0, 1]) { const r = (e.r || 13) * (0.45 + 0.65 * k) * (0.8 + 0.4 * h(2 + m)); A.push([W.x + (W.c > 0 ? -1 : 1) * (e.off || 10) + (h(4 + m) - 0.5) * 8, W.y - (e.dy || 8) - m * r * 0.75 - 5 * k * h(5), r * 1.35, r * 0.62, i * 2 + m, -Math.sign(W.c) * (i + age * 5), eat]); } } reOuSheet(q, A, e.T || REOU.d, { fy: 352 }); };
// dust that falls out of something jerked tight      { x, y, w, h: how far down, seed }
FX_KINDS.reOuShed = EnPaint.wrap((q, e, u, dt) => { const A = []; for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed || 2), s = dt - 0.03 * h(1); if (s < 0) continue; const y = Math.min(e.h, 30 * s + 170 * s * s), r = (3 + 3 * h(2)) * (1 + 0.8 * u); A.push([e.x + (h(3) - 0.5) * e.w, e.y + y + (h(4) - 0.5) * 5, r * 1.3, r * 0.8, i, i + dt * 4, reOuGone(u, 0.25)]); } reOuFlat(q, A, REOU.d); });
// the shadow of something standing over them
FX_FLOOR.add('reOuShade'); FX_KINDS.reOuShade = (q, e, u, dt, t) => { const k = smooth(clamp(dt / e.in, 0, 1)) * (1 - smooth(clamp((t - e.off) / 0.12, 0, 1))), R = e.R * (0.55 + 0.45 * k), r = R * 0.3; q.fillStyle = '#160d12'; for (let y = -Math.ceil(r); y <= r; y++) { const w = R * Math.sqrt(Math.max(0, 1 - (y / r) ** 2)); for (let x = -Math.ceil(w); x <= w; x++) { const d = Math.hypot(x / R, y / r); if (((x + y) & 1) && d > 0.5 || hash2(x, y, 6) > k * (1.35 - d * 0.7)) continue; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); } } };
// a heap at the end of a furrow
FX_FLOOR.add('reOuHeap'); FX_KINDS.reOuHeap = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.14, 0, 1)), o = clamp((u - 0.75) / 0.25, 0, 1), W = e.W, H = e.H * g; for (let i = -W; i <= W; i++) { const z = i / W * e.d, h = H * Math.pow(Math.max(0, 1 - z * z), 0.7) * (0.7 + 0.5 * A2FX.vn(i * 0.22 + 30, 4, 6)) * (z > 0 ? 1 : 0.8); for (let j = 0; j <= h; j++) { const g2 = hash2((i + 50) >> 1, j >> 1, 5); if (hash2(i, j, 8) < o) continue; fxPx(q, Math.round(e.x + i), Math.round(e.y - j), h - j < 1.3 ? REOU.top[3] : h - j < 3 ? REOU.top[2] : g2 > 0.8 ? REOU.top[1] : REOU.wet[g2 > 0.4 ? 2 : 1]); } fxPx(q, Math.round(e.x + i), Math.round(e.y + 1), REOU.wet[0]); } };
// slivers of the shaft, long and spinning
FX_KINDS.reOuSliver = EnPaint.wrap((q, e, u, dt) => { for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, 5), x = e.x + e.d * (30 + 120 * h(1)) * dt * (1.3 - 0.5 * u), y = Math.min(e.fy, e.y + ((h(2) - 0.5) * 60 - 70 - 60 * h(3)) * dt + 230 * dt * dt), a = y >= e.fy ? h(4) * 0.4 : h(4) * 6 + dt * 16 * (h(5) - 0.5), l = 3 + 7 * h(6) * h(6), c = Math.cos(a), s = Math.sin(a); for (let j = -l; j <= l; j++) { const X = Math.round(x + c * j), Y = Math.round(y + s * j); fxPx(q, X, Y, REOU.wood[j > l * 0.4 ? 2 : 1]); if (l > 5) fxPx(q, X, Y + 1, REOU.wood[0]); } } });

// ---------------------------------------------------------------- the old round puffs, everywhere she uses them: the same calls, one low roll of dust each
FX_KINDS.ouDust = function (q, e, u, dt) { const r = e.r, n = Math.max(2, Math.min(7, Math.round(r * 0.6) + 1)), k = easeOut(u), A = [], eat = reOuGone(u, 0.32); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, e.seed || 1), z = (i + 0.5) / n, R = r * (0.6 + 0.5 * h(1)) * (0.45 + 0.75 * k); A.push([e.x + e.d * (r * 0.2 + z * r * 3.1) * (0.35 + 0.85 * k), e.y - R * 0.42 - (0.2 + h(2)) * r * 0.55 * k, R * 1.35, R * 0.62, i, e.d * (i + dt * 5), eat]); } reOuFlat(q, A, REOU.d); };
FX_KINDS.ouClods = EnPaint.wrap(function (q, e, u, dt) {
  if (!e.pr) { e.pr = true; if (e.n === 4) Fx.kind('reOuPrint', { x: e.x, y: e.y, d: -e.d, t0: e.t0, life: 5 }); }          // (n 4: a hind foot of hers, at a run)
  for (let i = 0; i < e.n; i++) { const h = hash2(i, e.seed, 4), g = hash2(i, e.seed, 5), r = i < 2 ? 2 : i < 5 ? 1 : 0, x = Math.round(e.x + e.d * (24 + 66 * h) * dt), y = Math.round(Math.min(e.y, e.y - 2 - (70 + 60 * g) * dt + 210 * dt * dt)); fxPx(q, x, y, REOU.top[1]); if (!r) continue; q.fillStyle = REOU.wet[1]; q.fillRect(x - r, y - r + 1, r * 2 + 1, r * 2 - 1); q.fillStyle = REOU.top[i % 2 ? 2 : 1]; q.fillRect(x - r + 1, y - r, r * 2 - 1, 1); q.fillRect(x - r, y - r + 1, r + 1, 1); q.fillStyle = REOU.wet[0]; q.fillRect(x - r + 1, y + r, r * 2 - 1, 1); }
});
FX_FLOOR.add('ouCrack'); FX_KINDS.ouCrack = (q, e, u, dt, t) => { e.R = e.r * 0.85; FX_KINDS.reBreak(q, e, u, dt, t); };
FX_KINDS.ouShoe = FX_KINDS.ouThrough = FX_KINDS.ouHeels2 = FX_KINDS.ouHoops = FX_KINDS.ouBow = FX_KINDS.ouNote = FX_KINDS.ouCutFx = () => {};
FX_KINDS.ouStopFx = (q, e, u, dt, t) => { if (e.life < 0.45) return FX_KINDS.reOuShed(q, Object.assign(e, { w: 22, h: 24, seed: 3 }), u, dt, t); e.fy = e.y + 27; FX_KINDS.reOuSliver(q, e, u, dt, t); };
// a very long way off: not a star, her pennant. A few blue pixels that flap
FX_KINDS.ouGlint = (q, e, u, dt) => { const f = Math.floor(dt * 14), n = u < 0.15 || u > 0.85 ? 2 : 4; for (let i = 0; i < n; i++) fxPx(q, Math.round(e.x + i), Math.round(e.y - 1 + Math.sin(i * 1.2 - f * 1.5) * 0.9), REOU.sky[i ? 2 : 3]); };

// the dust she leaves: one long low sheet, two deep, that comes on behind her and lies down
ART.outrider.drawBack = ART.outhorse.drawBack = function (q, v, t) {
  const L = v.ouCloud; if (!L || !L.length) return; const A = [];
  for (const e of L) { if (e.n & 1) continue; const life = 0.8 + 0.7 * e.r, u = (t - e.t) / life; if (u < 0 || u >= 1) continue; const h = hash2(e.n, 3, 17), g = hash2(e.n, 4, 17), k = easeOut(u), z = e.z || 1, eat = reOuGone(u, 0.4), r = (8 + 9 * e.r) * (0.5 + 0.55 * k) * (0.75 + 0.45 * h) * z, x = e.x + e.s * (4 + 12 * k) * z, y = e.y + (2 + (g - 0.5) * 4) * z;
    A.push([x, y - r * 0.5, r * 1.3, r * 0.74, e.n, -e.s * (e.n + u * 5), eat]); if (e.n % 4 === 0 && e.r > 0.5) A.push([x + e.s * 5, y - r * 0.5 - (7 + 13 * g) * k * e.r * z, r * 1.45, r * 0.72, e.n + 1, -e.s * (e.n * 2 + u * 4), clamp(eat * 1.25 + 0.05, 0, 1)]); }
  reOuSheet(q, A, REOU.d, { dir: L[L.length - 1].s });
};
// THE RING'S WALL: strips standing round her way one behind another, high behind the party and low in front of them, going the way she goes
ouWallDraw = function (q, W, t, front) {
  const a = W.a, C = a.ouC, s = t - a.t0, out = a.done ? smooth(clamp((t - a.lastL - 0.2) / 1.7, 0, 1)) : 0; if (out >= 1 || !C) return; const m = reOuStage(out * 0.95), c = reOuStrip('ring', m), SW = c.width; q.imageSmoothingEnabled = false;
  for (const l of front ? [0, 1] : [2, 1, 0]) { const RX = 122 + l * 8, RY = 61 + l * 5, top = front ? [24, 17][l] : [36, 50, 66][l];
    for (let x = -RX; x < RX; x += 2) { const th = Math.acos(clamp((x + 1) / RX, -1, 1)) / D2R, deg = front ? 360 - th : th, pass = (s - ouRingT(deg)) / 0.7; if (pass <= 0) continue; const y = C.y + (front ? 1 : -1) * RY * Math.sin(th * D2R), big = A2FX.vn(deg * 0.045 - s * 0.9 + 60, l * 3 + (front ? 9 : 2), 6), rise = (front ? 0.25 + 1.5 * big : 0.55 + 0.85 * big) * easeOut(Math.min(1, pass)) * (0.62 + 0.38 * Math.min(1, s / 2.2)) * (1 - out) * (1 + 0.1 * Math.sin(deg * 0.11 - s * 3 + l)), arc = deg * D2R * RX * 0.86 - s * (62 + l * 14) + l * 170, sx = ((Math.round(arc / 2) * 2 % SW) + SW) % SW, e = 2 * Math.sin(sx * 0.07) + 2 * Math.sin(sx * 0.16 + 1), h = Math.round(top * rise), yb = Math.round((front ? Math.min(352, y + 9) : ouLaneY(y) + 2) + e * Math.min(1, h / 12)); if (h < 1) continue;
      const H = Math.min(c.height, h); q.drawImage(c, sx, 0, 2, H, Math.round(C.x + x), yb - H, 2, H); } }
};

// ---------------------------------------------------------------- the sabre: what hangs on the blade while it moves, and nothing after
ouCrescent = function (q, v, t) {
  const L = v.ouCut; if (!L) return; const life = 0.085;
  for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i]; if (B.t - A.t > 0.07 || t - B.t > life || t < B.t - 0.02 || A.f !== B.f) continue; const n = Math.max(2, Math.ceil(Math.abs(B.wa - A.wa) / 1.2));
    for (let j = 0; j < n; j++) { const k = j / n, g = (t - lerp(A.t, B.t, k)) / life; if (g >= 1) continue; const an = lerp(A.wa, B.wa, k) * D2R, hx = lerp(A.x + A.f * A.hx, B.x + B.f * B.hx, k), hy = lerp(A.y + A.hy, B.y + B.hy, k), r0 = lerp(11, 27, Math.max(0, g)), c = Math.cos(an) * A.f, s = Math.sin(an); for (let r = r0; r <= 29; r++) { const e = (r - r0) / (29.01 - r0); fxPx(q, Math.round(hx + c * r), Math.round(hy + s * r), r > 27.6 ? REOU.steel[0] : e > 0.55 ? REOU.steel[1] : REOU.steel[2]); } } }
};
// her pennant, drawn out behind her in one blue stroke while she charges
{
  const do0 = ART.outrider.drawOver;
  ART.outrider.drawOver = function (q, v, t) {
    if (v.ouTr) for (const k in v.ouTr) if (k !== 'tip') v.ouTr[k].length = 0;          // (the old bands under hooves and butt)
    do0.call(this, q, v, t); const a = View.F && View.actOf(v, t), P = v.reOuPn || (v.reOuPn = []), last = P[P.length - 1]; if (last && t < last.t - 0.02) P.length = 0;
    if (a && v.ouO && !v.ouSolo && v.p && v.p.ln > 0.5 && (v.ouZ || 1) > 0.9 && !v.u.down) { const B = ouAt(v, v.ouO.lance(OU_LANCE - v.ouO.lg - 16)); if (!last || Math.abs(B.x - last.x) + Math.abs(B.y - last.y) > 3) P.push({ t, x: B.x, y: B.y }); } while (P.length && t - P[0].t > 0.24) P.shift(); if (P.length < 3) return;
    for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], k = 1 - (t - B.t) / 0.24, n = Math.ceil(Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y))); if (n > 60 || B.t - A.t > 0.08) continue; for (let j = 0; j < n; j++) { const f = j / n, x = Math.round(lerp(A.x, B.x, f)), kk = clamp(k - (1 - f) * 0.03, 0, 1), w = Math.max(1, Math.round(4.4 * kk)), y = Math.round(lerp(A.y, B.y, f) + 2.6 * (1 - kk) * Math.sin(x * 0.16 - t * 22)), fold = Math.sin(x * 0.16 - t * 22 + 1); if (kk < 0.34 && hash2(x >> 1, 2, 3) < 0.5) continue; q.fillStyle = REOU.sky[fold > 0.2 ? 2 : 1]; q.fillRect(x, y, 1, w); q.fillStyle = REOU.sky[kk > 0.5 ? 3 : 2]; q.fillRect(x, y, 1, 1); if (w > 2) { q.fillStyle = REOU.sky[0]; q.fillRect(x, y + w, 1, 1); } } }
  };
}

// ---------------------------------------------------------------- the two of them: values only
Object.assign(OU.ramps, {
  coat: ['#0a0d17', '#1b2335', '#33415a', '#61748f'], coatF: ['#070a12', '#121826', '#202a3e', '#37455f'], leg: ['#0c0d14', '#1c202c', '#323847', '#525c70'],
  horse: ['#140c0b', '#2f201c', '#50392f', '#8c6b52'], horseF: ['#0c0808', '#1b1311', '#2d211d', '#48372e'], mane: ['#07060a', '#14121a', '#292734', '#504e62'],
  feath: ['#514c50', '#7f797a', '#aea69f', '#d8cfc2'], feathF: ['#27262c', '#3e3c42', '#5a565a', '#767070'], leather: ['#1a100b', '#3a261a', '#64462f', '#946c48'],
  shank: ['#1d1412', '#43302a', '#705547', '#a28468'], shankF: ['#110c0b', '#251b18', '#3b2d27', '#54433a'],
});
delete OU.ch; delete OU.R;
ouLeg = function (L, rad, C, F, H, w, tn) {
  const P = L.P, R = OU.R, far = C === R.horseF, S = far ? R.shankF : R.shank; prPart(); prChain(P, rad.map(r => r * w), C); prEll(P[2], rad[2] * w + 0.5, rad[2] * w + 0.4, C);
  prPart(); prNoRim(); prChain(P.slice(2), rad.slice(2).map(r => r * w), S); prEll(P[3], rad[3] * w + 0.45, rad[3] * w + 0.35, S);
  const fr = ouRot(ouV(0, 0), -L.pa), hr = ouRot(ouV(0, 0), -(L.pa - 30)), at = (r, x, y) => { const v = r(ouV(x * lerp(0.75, 1, tn), y)); return ouV(P[4].x + v.x * w, P[4].y + v.y * w); };
  prPart(); prNoRim(); prPoly([at(fr, -2, -6.4), at(fr, 2, -6.4), at(fr, 3.5, -0.8), at(fr, 1.4, 0.8), at(fr, -1.6, 1), at(fr, -3.5, -0.4)], F, 0.4); prStrokes(F, Math.PI / 2 - L.pa * D2R, { len: 4, wid: 1, seed: 11 });
  prPart(); prPoly([at(hr, -2, -1.5), at(hr, 1.8, -1.5), at(hr, 2.8, 0.9), at(hr, -2.3, 0.9)], H, 0.3);
};
// hit: the horse takes it in the quarters, sinks and steps away with its head up, and she's down along its neck; then the head swings low and comes back
ouPose('reOuHit', { lean: 10, drop: 3, tip: 16, face: 1, rEx: -6, rEy: -35, rHx: 3, rHy: -34, wa: -58, lEx: 11, lEy: -38, lHx: 17, lHy: -40, rn: 0, nk: -27, hk: 24, er: 1, ey: 1, hr: -10, hy: 4, nhx: -10, fhx: -4, fhu: 5, fhc: 0.6, nfx: 6, nfu: 6, nfc: 0.8, wd: 0.5 });
ouPose('reOuHit2', { lean: 5, drop: 1, tip: 8, rEx: -6, rEy: -36, rHx: 3, rHy: -36, wa: -72, lEx: 8, lEy: -36, lHx: 13, lHy: -35, nk: 20, hk: 2, er: 0.7, hr: 4, hy: 1, nhx: 4, nhu: 3, nhc: 0.5, ffx: -3, wd: 0.2 });
reHurt('outrider', OU_POSES, 'reOuHit', 'reOuHit2', ['lean', 'drop', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'nk', 'hk', 'er', 'hr', 'hy', 'nhx', 'fhx', 'fhu', 'fhc', 'nfx', 'nfu', 'nfc', 'nhu', 'nhc', 'ffx', 'wd'], { hold: 0.16, out: 0.4, when: v => !v.ouSolo });
{ const st0 = ART.outrider.state; ART.outrider.state = function (v, p, t, a) { reOuWarm(v, t); const r = st0.apply(this, arguments), h = v.reHit, q = h ? t - h.t : 9; if (a && a.actor === v.u && a.id === 'ouRear' && a.blows[1] && a.bi > 0) v.x += Math.round(17 * castBump(t, a.blows[1].L - 0.2, a.blows[1].L + 0.55, 0.18, 0.35));          // (so its head comes down beside them, not over them)
    if (q >= 0 && q < 0.7 && !a && !v.ouSolo && !v.u.down) { const k = castBump(q, 0.1, 0.34, 0.09, 0.3) * h.k; v.x += Math.round(7 * k); v.y -= Math.round(2 * k); if (!h.reD) { h.reD = true; const X = v.x + 16, Y = v.y; Fx.kind('ouDust', { x: X, y: Y, d: 1, r: 6, n: 4, t0: t + 0.04, life: 0.6, seed: 14 }); Fx.kind('ouClods', { x: X, y: Y, d: 1, n: 5, t0: t + 0.04, life: 0.5, seed: 15 }); } } return r; }; }

// ---------------------------------------------------------------- THE LONG RIDE: what comes back with her
const reOuLongEnd = a => { const X = a.blows[a.blows.length - 1].L; return a.done && a.bi < a.blows.length || a.ouThrown ? a.lastL + 0.2 : X + 0.55; };
function reOuHorizon(V, a) {
  const F = V.F, t0 = a.t0, X = () => a.blows[a.blows.length - 1].L, sink = t => smooth(clamp((t - reOuLongEnd(a)) / 2.2, 0, 1)), near = t => ouEaseIO(t, X() - 1.05, X() - 0.12); V.props = V.props || [];
  // the light goes brown under it
  V.props.push({ F, t0: t0 + 3, t1: t0 + 30, y: () => -900, draw(q, t) { const s = t - t0, k = (0.26 * ouEaseIO(s, 3.3, 6.2) + 0.12 * near(t)) * (1 - sink(t)); if (k < 0.03) return; const g0 = q.globalAlpha; q.globalAlpha = Math.round(k * 16) / 16; q.fillStyle = '#3c2210'; q.fillRect(-40, -40, AW + 80, AH + 80); q.globalAlpha = g0; } });
  V.props.push({ F, t0: t0 + 2.9, t1: t0 + 30, y: t => (t - t0 < 5.9 ? 190 : 206), draw(q, t) {
    const s = t - t0, o = sink(t), m = reOuStage(o), f = 1 - 0.75 * o, n = near(t), up = ouEaseIO(s, 3.0, 5.0), mid = ouEaseIO(s, 4.7, 6.5); if (o >= 1) return;
    q.save(); q.beginPath(); q.rect(-40, -60, 760, 420); q.clip();
    if (up > 0 && n < 1) reOuAcross(q, 'far', m, s * 16, 201, Math.round((2 + 15 * up) * f));
    if (n > 0) { reOuAcross(q, 'wall', m, s * 70 + 200, Math.round(206 + 26 * n), Math.round((40 + 88 * n) * f)); reOuAcross(q, 'wall', m, s * 118, Math.round(208 + 34 * n), Math.round((20 + 62 * n) * f)); }
    if (mid > 0) reOuAcross(q, 'low', m, s * (22 + 90 * n) + 210, Math.round(201 + 4 * mid + 38 * n), Math.round((3 + 30 * mid + 14 * n) * f)); if (mid > 0) reOuAcross(q, 'low', m, s * (34 + 90 * n), Math.round(203 + 5 * mid + 40 * n), Math.round((3 + 22 * mid + 18 * n) * f)); q.restore(); } });
  // and over everybody's feet as it goes by
  V.props.push({ F, t0: t0 + 6.4, t1: t0 + 30, y: () => 347, draw(q, t) { const x = t - X(), o = sink(t), k = ouEaseIO(x, -0.35, 0.05) * (1 - o); if (k <= 0.02 || a.ouThrown || a.done && a.bi < a.blows.length) return; reOuAcross(q, 'low', Math.max(1, reOuStage(o)), (t - t0) * 190, 354, Math.round(30 * k)); } });
}

// ---------------------------------------------------------------- what goes with each move
{
  const OFF = new Set(['ouShoe', 'ouThrough', 'ouHeels2', 'ouHoops', 'ouBow', 'ouNote', 'ouCutFx', 'enChain', 'enShoe', 'enCut', 'enGust', 'enPierce']);
  const own = k => (OFF.has(k) ? null : undefined), G = () => RE_G(), wayDir = (a, b) => (ouWay(a, b.L).c > 0 ? 1 : -1);
  const spout = (T, x, y, h, w, lean, dir, v, seed) => Fx.kind('reSxSpout', { x, y, h, w, lean, dir, n: 8, big: 1.3, T: [G()[0], G()[0], G()[1], G()[2], G()[3]], t0: T, life: 0.75, seed, hitBehind: v.u });
  for (const art of ['outrider', 'outhorse']) reAct(art, /^o[uh][A-Z]/, { own, lamp: 0.2 }, (K, X) => {
    const { a, av, V, t, id, T0, B } = X; if (!B.length) return; const D = b => wayDir(a, b);
    if (id === 'ouPass' || id === 'ouLong') B.forEach((b, i) => { const k = b.def.ou; if (k !== 'lance' && k !== 'back' && k !== 'last') return; const big = k === 'last';
      K.hit(i, (h, x, y, out, v) => { const d = D(b); Fx.kind('reOuGap', { x, y: v.u.y - 24, d, L: big ? 210 : 150, back: big ? 40 : 30, an: big ? 5 : 3, H: big ? 11 : 7, hold: big ? 0.24 : 0.16, T: big ? REOU.g : REOU.d, t0: b.L, life: 0.8, seed: 4 + i, hitBehind: v.u }); if (out) return;
        reOuClods(b.L, v.u.x + d * 4, v.u.y, big ? [[d * 62, 34, 6, 0.5], [d * 34, 46, 4.5, 0.55, 3], [-d * 22, 24, 4, 0.4, 2], [d * 88, 20, 3.5, 0.42, -2]] : [[d * 48, 26, 4.5, 0.44], [d * 26, 36, 3.5, 0.48, 2]], { at: { hitBehind: v.u } }); });
      K.once('tg' + i, b.L - 0.28, () => { if (K.live(i)) Fx.kind('reOuTongue', { a, x: b.tgt ? b.tgt.x : a.target.x, y: a.target.y, T0: b.L - 0.24, T1: b.L + 0.3, dy: 10, off: 34, r: big ? 19 : 14, n: 20, t0: b.L - 0.28, life: 1.3, seed: 6 + i, T: big ? REOU.g : REOU.d, hitBehind: (b.tgt || a.target) }); }); });
    if (id === 'ouRear') { const v = V.of(a.target); if (!v) return;
      K.once('sh', B[0].L - 0.7, T => Fx.kind('reOuShade', { x: v.u.x + 6, y: v.u.y + 1, R: 40, in: 0.6, off: B[1].L, t0: T, life: 1.8 }));
      K.hit(0, (b, x, y, out) => { if (out) return; spout(b.L, x - 12, v.u.y + 1, 30, 7, 14, -1, v, 11); reOuClods(b.L, x - 12, v.u.y, [[-46, 40, 5.5, 0.52], [-26, 54, 4, 0.56, 3], [-64, 22, 3.5, 0.42, 1]], { at: { hitBehind: v.u } }); K.brk('b0', b.L, x - 12, v.u.y + 2, 20); });
      K.hit(1, (b, x, y, out) => { spout(b.L, x + 14, v.u.y + 2, out ? 26 : 40, 11, 16, 1, v, 12); reOuClods(b.L, x + 14, v.u.y + 1, [[58, 36, 7, 0.5], [34, 58, 5, 0.6, 4], [-52, 30, 5.5, 0.48, 2], [80, 18, 4, 0.42, -2]], { at: { hitBehind: v.u } }); K.brk('b1', b.L, x + 10, v.u.y + 3, 36); K.dust('d1', b.L, x + 8, v.u.y + 3, 44, { T: REOU.d.slice(0, 5) }); }); }
    if (id === 'ouRing') B.forEach((b, i) => { K.once('tg' + i, b.L - 0.4, () => { if (K.live(i)) Fx.kind('reOuTongue', { a, x: b.tgt ? b.tgt.x : a.target.x, y: 270, T0: b.L - 0.4, T1: b.L + 0.24, dy: 9, off: 26, r: 14, n: 20, t0: b.L - 0.4, life: 1.5, seed: 8 + i, hitBehind: (b.tgt || a.target) }); });
      K.hit(i, (h, x, y, out, v) => { if (out) return; const d = D(b); Fx.kind('reOuGap', { x, y: v.u.y - 22, d, L: 64, back: 12, an: -8, H: 6, hold: 0.12, t0: b.L, life: 0.6, seed: 9 + i, core: 0, hitBehind: v.u }); reOuClods(b.L, v.u.x + d * 4, v.u.y, [[d * 34, 22, 3.5, 0.4], [d * 20, 32, 3, 0.44, 2]], { at: { hitBehind: v.u } }); }); });
    if (id === 'ouHeels' || id === 'ohKick' || id === 'ouPass') B.forEach((b, i) => { const k = b.def.ou, one = id === 'ohKick'; if (k !== 'heels' && k !== 'kick') return;
      K.hit(i, (h, x, y, out, v) => { if (out) return; const big = k === 'heels', D1 = v.u.x > av.x ? 1 : -1; Fx.kind('reOuDent', { x: x - D1 * 4, y: v.u.y - 24, d: D1, L: big ? 62 : 44, W: big ? 1.15 : 0.85, t0: b.L, life: 0.6, seed: 5 + i, hitBehind: v.u }); reOuClods(b.L, x + D1 * 4, v.u.y - 16, one ? [[D1 * 66, 26, 6.5, 0.5, 2]] : [[D1 * 74, 18, big ? 8 : 5.5, 0.46, 2], [D1 * 48, 30, 4, 0.5, 4]], { at: { hitBehind: v.u, print: true } }); });
      K.once('sk' + i, b.L - 0.05, T => { if (!K.live(i)) return; const W = ouWay(a, T), f = W.c > 0 ? 1 : -1; for (const m of [0, 1]) Fx.kind('reFurrow', { P: reTrack(T, T + 0.12, W.x - f * (12 + m * 5), W.x - f * (12 + m * 5) + f * 22, W.y + m * 3 - 1, 2.6, 5), t0: T, life: 5, floor: true, seed: 30 + m + i }); }); });
    if (id === 'ohTrample') B.forEach((b, i) => { K.once('tg' + i, b.L - 0.2, () => { if (K.live(i)) Fx.kind('reOuTongue', { a, x: (b.tgt || a.target).x, y: 270, T0: b.L - 0.18, T1: b.L + 0.22, dy: 6, off: 20, r: 11, n: 14, t0: b.L - 0.2, life: 1.2, seed: 18 + i, hitBehind: (b.tgt || a.target) }); });
      K.hit(i, (h, x, y, out, v) => { if (out) return; const d = D(b); spout(b.L, x + d * 6, v.u.y + 1, 24, 6, 14, d, v, 20 + i); reOuClods(b.L, x + d * 4, v.u.y, [[d * 52, 30, 5, 0.46], [d * 28, 44, 4, 0.52, 3]], { at: { hitBehind: v.u } }); }); });
    if (id === 'ouDraw') { K.hit(0, (b, x, y, out, v) => { if (!out) Fx.kind('reOuGap', { x, y: v.u.y - 21, d: -1, L: 96, back: 34, an: -4, H: 4, hold: 0.2, t0: b.L, life: 0.75, seed: 21, hitBehind: v.u }); });
      K.hit(1, (b, x, y, out, v) => { if (out) return; Fx.kind('reOuGap', { x, y: v.u.y - 24, d: 1, L: 62, back: 34, an: 58, H: 4, hold: 0.14, t0: b.L, life: 0.6, seed: 22, hitBehind: v.u }); reOuClods(b.L, x + 14, v.u.y + 1, [[30, 20, 3.5, 0.4], [18, 30, 3, 0.44, 2]], { at: { hitBehind: v.u } }); K.brk('c1', b.L, x + 14, v.u.y + 2, 15); }); }
    if (id === 'ouVault') { K.hit(0, (b, x, y, out, v) => { if (out) return; Fx.kind('reOuDent', { x: x + 2, y: v.u.y - 26, d: -1, L: 46, W: 0.85, t0: b.L, life: 0.55, seed: 8, hitBehind: v.u }); reOuClods(b.L, x - 4, v.u.y - 8, [[-44, 22, 5, 0.44, 2]], { at: { hitBehind: v.u } }); });
      K.hit(1, (b, x, y, out, v) => { if (!out) Fx.kind('reOuGap', { x, y: v.u.y - 23, d: -1, L: 84, back: 30, an: 3, H: 4, hold: 0.12, t0: b.L, life: 0.6, seed: 12, hitBehind: v.u }); }); }
    if (id === 'ouRope' && !a.ouSlip && !a.ouTaut) { const v = V.of(a.target); if (!v) return; K.once('bw', B[0].L + 0.1, T => Fx.kind('reOuPlough', { a, v, x: v.u.x, y: v.u.y, t0: T, life: 6 }));
      if (B[1]) K.hit(1, (b, x, y, out) => { const o = ouTowAt(ouTow(a), b.L); spout(b.L, o.x + 6, o.y + 2, 28, 9, 12, 1, v, 31); reOuClods(b.L, o.x, o.y, [[36, 28, 5, 0.46], [-30, 34, 4, 0.5, 2], [58, 16, 3.5, 0.4, 1]]); });
      if (B[2]) K.hit(2, (b, x, y, out) => { const g = v.u; spout(b.L, g.x - 10, g.y + 2, 40, 11, 14, -1, v, 32); reOuClods(b.L, g.x, g.y, [[-54, 34, 7, 0.52], [44, 40, 5.5, 0.54, 3], [-30, 56, 4.5, 0.6, 2], [70, 20, 4, 0.42, 1]]); K.brk('r2', b.L, g.x, g.y + 2, 34); Fx.kind('reOuHeap', { x: g.x - 22, y: g.y + 4, W: 17, H: 9, d: -1, t0: b.L, life: 6 }); K.dust('r2', b.L, g.x, g.y + 3, 46, { T: REOU.d.slice(0, 5), hitBehind: g }); }); }
    if (id === 'ouLong') { K.once('hz', T0 + 0.1, () => reOuHorizon(V, a)); const E = B[0].L - T0;
      K.once('pb', T0 + 3.9, T => { const P = []; for (let s = 0, g = 0.42; s < E - 4.1; s += g, g = Math.max(0.13, g * 0.86)) P.push(T + s); Fx.kind('rePebbles', { B: P, x: 250, y: 292, w: 230, h: 46, n: 46, amp: 7, T: G(), t0: T, life: E - 3.6, seed: 5 }); });
      B.forEach((b, i) => { if (b.def.ou !== 'hop') return; K.hit(i, (h, x, y, out, v) => { spout(b.L, x - 12, v.u.y + 1, 24 + i * 3, 7, 12, -1, v, 40 + i); spout(b.L, x + 14, v.u.y + 2, 30 - i * 2, 7, 14, 1, v, 44 + i); reOuClods(b.L, x, v.u.y, [[-46, 30 + i * 6, 5, 0.48], [50, 44 - i * 5, 5.5, 0.52, 3], [28, 24, 3.5, 0.42, 1]], { at: { hitBehind: v.u } }); }); }); }
  });
}
// in front of whoever is pulled along: a low bow wave of dust, and the lip of the furrow it leaves
FX_KINDS.reOuPlough = (q, e, u, dt, t) => { const a = e.a, T = View.dispTime ? View.dispTime(a, t) : t, o = ouDragOf(e.v, t); if (!o || !o.down || a.done && a.bi < 3 && T > a.lastL) return; const p = ouDragOf(e.v, t - 0.03) || o, dx = o.x - p.x; if (Math.abs(dx) < 0.6) return; const d = dx > 0 ? 1 : -1, A = [], k = clamp(Math.abs(dx) / 8, 0.4, 1); for (let i = 0; i < 9; i++) { const z = i / 8, h = hash2(i, Math.floor(t * 12), 3), r = (11 - 6 * z) * (0.8 + 0.4 * h) * k; A.push([o.x + d * (24 - 34 * z) + (h - 0.5) * 4, o.y + 5 - r * 0.4 - (i % 2) * 3 * (1 - z), r * 1.3, r * 0.66, i, -d * t * 9 + i, 0.15 + 0.4 * z]); } reOuSheet(q, A, REOU.d, { fy: o.y + 8 }); };
FX_FLOOR.add('ouFurrow'); FX_KINDS.ouFurrow = function (q, e, u, dt, t) {
  const a = e.a, R = a._ouT; if (!R || a.ouSlip) return; const G = RE_G(), T = View.dispTime(a, t), B = a.blows, w1 = B[1] ? B[1].L : 1e9, f60 = z => Math.floor((z - R.L1) * 60), n = Math.min(R.D.length, f60(T), a.done ? f60(B[a.bi - 1].L) : 1e9, B[2] ? f60(B[2].L - OU_RP.sling) : 1e9);
  for (let i = 12; i < n; i++) { const tt = R.L1 + i / 60; if ((tt > w1 - 0.36 && tt < w1) || (tt > w1 + 1.36 && tt < w1 + 1.7) || T - tt > 6.5) continue; const A = R.D[i - 1], C = R.D[i], l = Math.max(1, Math.abs(C.x - A.x)), o = clamp((T - tt - 5) / 1.5, 0, 1);
    for (let k = 0; k < l; k++) { const x = Math.round(lerp(A.x, C.x, k / l)), y = Math.round(lerp(A.y, C.y, k / l)), h = hash2(x, 4, 8), n1 = A2FX.vn(x * 0.11 + 40, 3, 5), n2 = A2FX.vn(x * 0.34 + 40, 7, 6), w = 1 + Math.round(3 * n1), Y = y + Math.round(1.6 * n2); if (hash2(x, 9, 4) < o || n1 < 0.16) continue;
      for (let j = 0; j < w; j++) { q.fillStyle = j === 0 ? REOU.wet[0] : (x + j) & 1 || j < w - 1 ? REOU.wet[1] : REOU.wet[2]; q.fillRect(x, Y + 1 + j, 1, 1); } q.fillStyle = G[h > 0.35 ? 3 : 2]; q.fillRect(x, Y + w + 1, 1, 1); if (n2 > 0.55) { q.fillStyle = REOU.top[h > 0.5 ? 2 : 1]; q.fillRect(x, Y + w + 2, 1, 1); q.fillStyle = REOU.top[3]; q.fillRect(x, Y + w + 1, 1, 1); } if (h > 0.6) { q.fillStyle = G[2]; q.fillRect(x, Y, 1, 1); } if (h > 0.93) { q.fillStyle = REOU.top[2]; q.fillRect(x, Y + w + 3 + (x & 3), 2, 1); q.fillStyle = REOU.wet[0]; q.fillRect(x, Y + w + 4 + (x & 3), 2, 1); } } }
};
// closer when she goes up over the pole, and the camera waits with the party while she's gone
Object.assign(OU_WIDE, { ouVault: 0.42 });
{ const cc0 = ART.outrider.cineCam; ART.outrider.cineCam = function (V, a, t, c) { const C = cc0.call(this, V, a, t, c); if (a.id !== 'ouLong' || a.ouThrown || Settings.motion === 'reduced') return C; const s = t - a.t0, E = a.blows[0].L - a.t0, k = ouEaseIO(s, 2.3, 3.8) * (1 - ouEaseIO(s, E - 0.75, E - 0.2)); if (k <= 0) return C; const z = 1.16; return { x: lerp(C.x, AW / 2 - 38, k), y: lerp(C.y, AH / 2 + 4, k), z: lerp(C.z, z, k) }; }; }
for (const m of ['ouPass', 'ouRear', 'ouRing', 'ouHeels', 'ouRest', 'ouDraw', 'ouVault', 'ouWhistle', 'ouRope', 'ouLong', 'ohKick', 'ohTrample']) FOE_SHAPES[m] = () => {};
