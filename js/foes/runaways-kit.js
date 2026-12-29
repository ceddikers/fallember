'use strict';
// THE RUNAWAYS' GROUND (2026-12-29, plan 103): what's thrown up, dented and left behind by small animals on whatever floor they're on, in its own colors.
// The same pieces as the start of js/foes/re-kit.js (areas 1 to 3 again), under names of their own, so these five don't change when the fights there do.
//   rwSpray earth thrown up    rwFurrow a furrow being cut    rwBreak the ground cracked    rwPrints feet coming down    rwPebbles small stones    rwRag a scrap of ink or smoke, torn and thinning out
//   rwDo(V, a, t, due, dir)   clbDo, and with it: spray, furrow, brk, dust, and once(key, T, fn)
const RW_G = () => enFloorTones();
const rwLob = (s, H, X, Tr) => { const f = 2 * H / (Tr * Tr * 2.6), d = s - Tr, z = s < Tr ? H * (1 - (1 - s / Tr) ** 2) : H - 0.5 * f * d * d; return [X * (1 - Math.exp(-s * 5.2)), z]; };
FX_KINDS.rwSpray = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RW_G()), n = e.n || 40, w = e.w || 14, H0 = e.h || 44, D = e.dir || 1, sd = (e.seed || 1) + 300, G = e.grass, gone = bxFade(u, 0.72);
  const bt = clamp(dt / 0.3, 0, 1), bk = Math.sin(Math.PI * Math.pow(bt, 0.55)), bh = Math.min(17, H0 * 0.46) * bk, bw = w * (1.02 + 0.3 * bt), bx = D * (e.lean || 0) * 0.32 * bt;
  if (dt < 0.3) for (let x = -Math.round(bw); x <= bw; x++) { const f = x / bw, top = bh * Math.sqrt(Math.max(0, 1 - f * f)) * (0.3 + 1.15 * A2FX.vn(x * 0.17 + 40, dt * 5, sd) * (0.7 + 0.3 * hash2(x + 90, 22, sd))), foot = Math.round(3 * Math.sqrt(Math.max(0, 1 - f * f)) + 2 * hash2((x + 90) >> 1, 23, sd) - 1.5); for (let j = 0; j < top + foot; j++) { const X = Math.round(e.x + bx * (0.4 + j / Math.max(6, bh)) + x), Y = Math.round(e.y + foot - j), z = hash2(X >> 1, Y >> 1, sd); if (bt > 0.4 && hash2(X, Y, sd + 1) < (bt - 0.4) * 1.7) continue; fxPx(q, X, Y, T[top + foot - j < 1.6 ? 2 : j < 1 ? 0 : z > 0.72 ? 2 : z > 0.3 ? 1 : 0]); } }
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, sd), near = h(9) > 0.45; if (near !== !!pass) continue;
    const s0 = (h(1) * 2 - 1), sx = s0 * w, H = H0 * (0.3 + 0.7 * h(2)) * (1 - 0.45 * s0 * s0), X = D * (e.lean || 0) * (0.2 + h(3)) + sx * 0.75, Tr = 0.12 + 0.11 * h(4), y0 = (h(5) - 0.4) * 7, s1 = Math.max(0, dt - 0.03 * h(6)); if (s1 <= 0) continue;
    const loose = Math.max(0, s1 - Tr * (0.55 + 0.5 * h(7))) * (1.15 + 0.5 * h(8)), a0 = Math.min(s1, Math.max(loose, s1 - 0.026 - 0.03 * h(17))), m = 5, wide = (near ? 2.6 : 2) * (0.6 + 0.8 * h(10)) * Math.max(0.35, 1 - s1 * 1.25), P = [];
    for (let j = 0; j <= m; j++) { const s = a0 + (s1 - a0) * j / m, [px, pz] = rwLob(s, H, X, Tr); P.push([e.x + sx + px, e.y + y0 - pz, pz]); }
    if (P[m][2] < -1) continue;          // (it's back on the ground)
    for (let j = 1; j <= m; j++) { const [xa, ya, za] = P[j - 1], [xb, yb, zb] = P[j]; if (zb < 0 && za < 0) continue; const L = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya))); for (let g = 0; g < L; g++) { const k = (j - 1 + g / L) / m, x = Math.round(xa + (xb - xa) * g / L), y = Math.round(ya + (yb - ya) * g / L), r = wide * (0.45 + 0.55 * k) * (0.7 + 0.6 * hash2(j * 9 + g, i, sd)); if (y > e.y + y0 || hash2(x, y, sd) < gone) continue;
      const R = Math.max(1, Math.round(r)); for (let b = 0; b < R; b++) { const c = near ? (b === 0 ? (k > 0.62 ? 3 : 2) : 1) : b === 0 ? 1 : 0; fxPx(q, x + b - (R >> 1), y, T[c]); } } }
    const [hx, hy, hz] = P[m]; if (h(11) > 0.42 && hz > 0) { const r = 1.3 + 2.4 * h(12) * (near ? 1 : 0.7); if (hash2(i, 77, sd) >= gone) enRock(q, hx, hy, r, s1 * (6 + 8 * h(13)) + i, near ? T : [T[0], T[0], T[1], T[2]], 0, sd + i); }
    if (G && h(14) > 0.6 && hz > 0) for (let b = 0; b < 3; b++) { const a = -1.6 + (b - 1) * 0.5 + s1 * (h(15) - 0.5) * 14; for (let l = 1; l < 4 + 2 * h(16); l++) fxPx(q, Math.round(hx + Math.cos(a) * l), Math.round(hy + Math.sin(a) * l), G[l > 3 ? 2 : b % 2]); }
  }
});
FX_KINDS.rwFurrow = (q, e, u, dt, t) => {
  const T = e.T || (e.T = RW_G()), P = e.P, sd = (e.seed || 1) + 40, gone = bxFade(u, 0.6);
  for (let i = 1; i < P.length; i++) {
    const [t0, x0, y0, w0] = P[i - 1], [t1, x1, y1, w1] = P[i]; if (t < t0) break; const k = clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1), L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let g = 0; g <= L * k; g++) { const f = g / L, x = Math.round(x0 + (x1 - x0) * f), y = y0 + (y1 - y0) * f, w = (w0 + (w1 - w0) * f) * (0.75 + 0.5 * hash2(x >> 1, i, sd)), W = Math.max(1, Math.round(w)); if (hash2(x, 3, sd) < gone) continue; const Y = Math.round(y - W / 2);
      q.fillStyle = T[1]; q.fillRect(x, Y, 1, W); if (W > 1) { q.fillStyle = T[0]; q.fillRect(x, Y, 1, W >> 1); } q.fillStyle = hash2(x, 5, sd) > 0.35 ? T[3] : T[2]; q.fillRect(x, Y + W, 1, 1); if (hash2(x >> 1, 6, sd) > 0.55) { q.fillStyle = T[2]; q.fillRect(x, Y - 1, 1, 1); }
      const c = hash2(x, 7, sd); if (c > 0.86) { const s = c > 0.95 ? 3 : 2, yy = Y + W + 1 + Math.floor(hash2(x, 8, sd) * 3), up = c * 977 % 1 > 0.6; const yc = up ? Y - 3 : yy; q.fillStyle = T[3]; q.fillRect(x, yc, s, 1); q.fillStyle = T[2]; q.fillRect(x, yc + 1, s, 1); q.fillStyle = T[0]; q.fillRect(x + 1, yc + 2, s, 1); } }
  }
};
FX_KINDS.rwBreak = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RW_G()), R = e.R || 40, ry = e.ry || 0.36, sd = (e.seed || 1) + 80, m = e.n || 15, open = clamp(dt / 0.09, 0, 1), gone = bxFade(u, 0.62);
  const S = e.S || (e.S = Array.from({ length: m }, (_, i) => { const a = i * 2.39996 + 0.5 * hash2(i, 1, sd), d = Math.sqrt((i + 0.5) / m) * 1.02; return [Math.cos(a) * d, Math.sin(a) * d, hash2(i, 2, sd), hash2(i, 3, sd) - 0.5]; })), X = Math.ceil(R * 1.15), Y = Math.ceil(R * ry * 1.2);
  for (let j = -Y; j <= Y; j++) for (let i = -X; i <= X; i++) {
    const nx = i / R, ny = j / (R * ry), an = Math.atan2(ny, nx), d = Math.hypot(nx, ny) / (0.86 + 0.2 * hash2(Math.floor((an + 3.2) * 3.2), 5, sd)); if (d > open) continue; let b = 9, c = 9, id = 0; for (let k = 0; k < m; k++) { const g = (nx - S[k][0]) ** 2 + (ny - S[k][1]) ** 2; if (g < b) { c = b; b = g; id = k; } else if (g < c) c = g; }
    if (S[id][2] < gone * 1.05) continue; const gap = Math.sqrt(c) - Math.sqrt(b), P = S[id], wide = 0.045 + 0.075 * (1 - d); if (gap < wide) { fxPx(q, Math.round(e.x + i), Math.round(e.y + j), T[0]); continue; }
    // each plate has sunk toward the middle and tipped a little: its near edge catches the light
    const tilt = (ny - P[1]) * 1.6 + (nx - P[0]) * P[3] * 2.4 - (1 - d) * 0.35, l = d > 0.93 && ny > -0.2 ? 3 : tilt > 0.24 ? 3 : tilt > -0.12 ? 2 : 1; if (gap < wide + 0.05 && ny > P[1] && d > 0.3) { fxPx(q, Math.round(e.x + i), Math.round(e.y + j), T[3]); continue; } if (l === 2 && hash2(e.x + i | 0, e.y + j | 0, sd) > 0.82) continue; fxPx(q, Math.round(e.x + i), Math.round(e.y + j), T[l]);
  }
});
FX_KINDS.rwPrints = (q, e, u, dt, t) => { const T = e.T || (e.T = RW_G()), gone = bxFade(u, 0.6); e.P.forEach(([t0, x, y, s = 3], i) => { if (t < t0 || hash2(i, 4, e.seed || 1) < gone) return; const X = Math.round(x), Y = Math.round(y), W = Math.round(s); q.fillStyle = T[0]; q.fillRect(X - W, Y, W * 2 - 1, 1); q.fillRect(X - W + 1, Y - 1, W * 2 - 3, 1); q.fillStyle = T[1]; q.fillRect(X, Y, 1, 1); q.fillStyle = T[3]; q.fillRect(X - W + 1, Y + 1, W * 2 - 2, 1); }); };
FX_KINDS.rwPebbles = (q, e, u, dt, t) => {
  const T = e.T || (e.T = RW_G()), sd = (e.seed || 1) + 160; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), x0 = e.x + (h(1) - 0.5) * e.w, y0 = Math.round(e.y + (h(2) - 0.5) * e.h); let z = 0, dx = 0; e.B.forEach((b, k) => { const s = t - b - 0.02 * h(3); if (s < 0) return; const A = (e.amp || 7) * (0.35 + 0.65 * (k + 1) / e.B.length) * (0.4 + 0.6 * hash2(i, k, sd)), D = 0.1 + A * 0.012; if (s < D) z = Math.max(z, 4 * A * (s / D) * (1 - s / D)); dx += (hash2(i, k, sd + 1) - 0.5) * 3 * Math.min(1, s / D); });
    if (hash2(i, 8, sd) < bxFade(u, 0.7)) continue; const X = Math.round(x0 + dx), Y = Math.round(y0 - z), s = h(4) > 0.6 ? 2 : 1; q.fillStyle = T[0]; q.fillRect(X, y0 + 1, s + 1, 1); q.fillStyle = T[3]; q.fillRect(X, Y - s + 1, s + 1, 1); q.fillStyle = T[2]; q.fillRect(X, Y - s + 2, s + 1, s);
  }
};
FX_KINDS.rwRag = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RW_G()), g = easeOut(u), r = e.r * (0.75 + 0.8 * g), X = e.x + (e.dx || 0) * g, Y = e.y + (e.dy == null ? -16 : e.dy) * g, rx = r * 1.3, ry = r * (e.sq || 0.8), sd = (e.seed || 1) + 131, N = T.length - 1; if (dt < 0) return;
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d >= 1) continue; const n = A2FX.vn(x * 0.17 - (e.dx || 0) * g * 0.05, y * 0.23 + dt * 6, sd), n2 = A2FX.vn(x * 0.42, y * 0.5 + dt * 8, sd + 3), a = (1 - d * d) * (0.3 + 1.15 * n) * (0.7 + 0.6 * n2); if (a < 0.26 + 0.66 * u * u + 0.12 * u) continue; fxPx(q, Math.round(X + x), Math.round(Y + y), T[clamp(Math.round(N * (0.42 - y / ry * 0.42 + (n - 0.5) * 0.8 + (n2 - 0.5) * 0.35)), 0, N)]); }
});
function rwDo(V, a, t, due, dir) {
  const K = clbDo(V, a, t, (k, T) => due('re~' + k, T), dir), once = (key, T, fn) => { if (T != null && t >= T && due('re' + key, T)) fn(T); };
  return Object.assign(K, {
    once, dir,
    spray: (key, T, x, y, o = {}) => once(key, T, () => Fx.kind('rwSpray', Object.assign({ x, y, dir, t0: T, life: 0.85, seed: (Math.round(T * 61) % 97) + key.length }, o))),
    furrow: (key, T, P, o = {}) => once(key, T, () => Fx.kind('rwFurrow', Object.assign({ P, t0: T, life: 4.2, floor: true, seed: (Math.round(T * 61) % 97) }, o))),
    brk: (key, T, x, y, R, o = {}) => once(key, T, () => Fx.kind('rwBreak', Object.assign({ x, y, R, t0: T, life: 3.4, floor: true, seed: (Math.round(T * 61) % 97) }, o))),
    dust: (key, T, x, y, R, o = {}) => once(key, T, () => Fx.kind('gaSkirt', Object.assign({ x, y, R, t0: T, life: 0.75, T: RW_G(), seed: (Math.round(T * 61) % 97), dir: 0 }, o))),
  });
}
