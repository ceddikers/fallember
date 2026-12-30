'use strict';
// AREAS 1 TO 3, AGAIN: the Shell Beast (docs/plan/90-areas-1-to-3-again.md). Loaded last; its rules are in js/shellbeast-moves.js and js/foes/sb2-moves.js, its body and poses in js/shellbeast.js and js/foes/sb2-fx.js: they were good and stay.
// ---------------------------------------------------------------- the body: the same one, wet, with light on it
if (typeof SB !== 'undefined') {
  SB.pal.shell[0] = ['#05070d', '#0d111b', '#192031', '#2a3549', '#43546b', '#7189a1', '#b9ced8'];
  SB.pal.skin[0] = ['#040a0a', '#0b1716', '#142825', '#213e38', '#33594e', '#538070', '#8fbfa4'];
  SB.pal.horn[0] = ['#0a0808', '#191411', '#2f261d', '#4d3f2f', '#77654b', '#a9946c', '#e6d3a0'];
}
// ---------------------------------------------------------------- sea water: heavy, dark glass green, light only where it's thin, foam like broken lace
const RESB_W = ['#030d14', '#08222d', '#0f3a47', '#1b5865', '#3b8691', '#92c6c9', '#e8f6f1'], reSbH = (a, b, s) => hash2(a, b, s);
if (typeof SBW !== 'undefined') SBW.splice(0, 7, '#030d14', '#08222d', '#0f3a47', '#1f6069', '#47929a', '#9ccccb', '#ebf7f1');          // (and the tide itself: it was mint)
if (typeof SB2_SEA !== 'undefined') SB2_SEA.splice(0, 4, '#0f3a47', '#1b5865', '#62a5ab', '#e8f6f1'); if (typeof SB_DEEP !== 'undefined') SB_DEEP.splice(0, 7, '#020807', '#061d19', '#0a2c26', '#13463c', '#2b7d69', '#6fb69c', '#cdeedd');
// (smooth noise: streaks in the sheet, and the holes it goes to pieces by)
const reSbN = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v); };
// Water thrown up: a sheet that's torn out of the ground, runs out into fingers, hangs, opens into lace and falls.   { x, fy, w: half its foot, h: how high, dir, lean: how far the top is carried on, open: how far the two ends go apart, sweep: seconds it takes from one end to the other, high: which end is higher (-1 to 1, 1 the far one), up: how high above the floor it starts }
FX_KINDS.reSbSplash = EnPaint.wrap((q, e, u, dt) => {
  const W = RESB_W, d = e.dir || 1, sd = e.seed || 1, up = e.up || 0, wide = e.w + (Math.abs(e.lean || 0) * 0.16 + (e.open || 0) * 0.8), n = Math.max(12, Math.round(wide * 1.7)), hi = e.high || 0;
  if (!e.F) { e.F = []; let x = 0; while (x < n) { const L = Math.max(4, Math.round((5 + 7 * hash2(e.F.length, 1, sd)) * (e.w > 24 ? 1.3 : 1))); e.F.push({ a: x, b: x + L, h: 0.84 + 0.24 * hash2(e.F.length, 2, sd), l: hash2(e.F.length, 3, sd), t: 0.9 + 0.2 * hash2(e.F.length, 4, sd) }); x += L; }
    e.J = []; for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, F = e.F.find(k => i < k.b) || e.F[e.F.length - 1], c = (i - F.a) / (F.b - F.a) * 2 - 1, body = Math.max(0.16, (1 - 0.7 * Math.pow(Math.abs(f), 2.4)) * (1 + hi * 0.5 * f) * (hi && f * Math.sign(hi) > 0.82 ? 1 - (f * Math.sign(hi) - 0.82) * 3 : 1)); e.J.push({ f, F, c, H: Math.max(5, e.h * body * F.h * (1 - 0.2 * c * c)), s0: e.sweep ? e.sweep * (f + 1) / 2 : 0.02 * Math.abs(f), vx: (e.lean || 0) * (0.86 + 0.3 * F.l) + (e.open || 0) * f + c * 3 }); } }
  const Tr = 0.17 + e.h * 0.0008, off = bxFade(u, 0.86);
  for (let i = 0; i <= n; i++) {
    const J = e.J[i], s = dt - J.s0; if (s <= 0) continue; const T = Tr * J.F.t, g = 2 * J.H / (T * T), V = g * T, drop = s < T ? 0.5 * g * s * s : 0.5 * g * T * T + V * (s - T) - V * (s - T) + 0.27 * g * (s - T) ** 2, rise = s < T ? V * s : V * T, kx = (1 - Math.exp(-5 * s)) / 0.92, m = Math.max(3, Math.ceil(Math.hypot(J.H, J.vx * kx * 1.5) * 0.95)), thin = clamp((s - 0.13) * 1.75, 0, 1.1);
    let was = false; for (let k = m; k >= 0; k--) { const v = k / m, z = rise * v - drop - up * Math.min(1, Math.max(0, s - 0.1) * 3) * (1 - v) + up; if (z < 0) break; const x = Math.round(e.x + d * (J.f * e.w + J.vx * kx * v * v + 3 * v * Math.sin(v * 6 + i * 0.16 + sd) * Math.min(1, s * 5))), y = Math.round(e.fy + 2 * Math.sin(J.f * 2 + sd) - z);
      const hole = reSbN(i * 0.17 + 40, v * 6.5 + sd, sd + 5) * 0.7 + reSbN(i * 0.45, v * 13, sd + 6) * 0.3, lim = thin * (0.32 + 0.62 * v) + off; if (hole < lim) { was = false; continue; }
      let c; if (!was && k > 2) c = hole > lim + 0.42 ? 5 : 6; else if (hole < lim + 0.055 && thin > 0.05) c = 5; else { const st = reSbN(i * 0.13 + 2, v * J.H * 0.075 - s * 5, sd + 7) * 0.62 + reSbN(i * 0.33, v * J.H * 0.16 - s * 8, sd + 8) * 0.38 + 0.3 * (v - 0.45) - 0.1 * J.c; c = st > 0.8 ? 4 : st > 0.6 ? 3 : st > 0.36 ? 2 : 1; if (v < 0.1 && z < 5) c = hash2(i, k, sd) > 0.5 ? 5 : 3; }
      q.fillStyle = W[c]; q.fillRect(x, y, 2, 2); was = true; } }
  // the fingers let go of what's at their ends
  for (let i = 0; i < e.F.length * 2; i++) { const F = e.F[i >> 1], J = e.J[Math.min(n, Math.round((F.a + F.b) / 2) + (i % 2 ? 1 : -1))], h = w => hash2(i, w, sd + 11), s = dt - J.s0 - Tr * (0.5 + 0.4 * h(1)); if (s < 0 || h(2) < 0.2) continue; const kx = (1 - Math.exp(-5 * (dt - J.s0))) / 0.92, x = e.x + d * (J.f * e.w + J.vx * kx * (1.05 + 0.5 * h(4)) + (h(5) - 0.5) * 30 * s), z = J.H * (0.86 + 0.2 * h(3)) + up * 0.4 + J.H * (0.9 + 1.3 * h(6)) * s - 420 * s * s, y = e.fy - z, r = h(8) > 0.7 ? 3 : 2; if (z < 0) { if (z > -10) { q.fillStyle = W[5]; q.fillRect(Math.round(x) - 1, Math.round(e.fy + 2 * h(7)), 3, 1); } continue; } const vy = J.H * 1.3 - 840 * s; q.fillStyle = W[r > 2 ? 3 : 4]; q.fillRect(Math.round(x), Math.round(y), 2, r + (Math.abs(vy) > 110 ? 2 : 0)); q.fillStyle = W[6]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
});
// a lump of it on its way: wobbling, seen through, dragging a tail     { at: time -> [x, y], r, grow: it's still filling }
FX_KINDS.reSbLump = (q, e, u, dt, t) => {
  const W = RESB_W, a = e.at(t), b = e.at(t - 0.03), R = e.r * (e.grow ? smooth(clamp(dt / e.grow, 0, 1)) : 1), V = Math.hypot(a[0] - b[0], a[1] - b[1]), an = V > 0.3 ? Math.atan2(a[1] - b[1], a[0] - b[0]) : 0, st = 1 + Math.min(0.4, V * 0.035), ca = Math.cos(an), sa = Math.sin(an), T = t * 11 + (e.seed || 0) * 2; if (R < 1) return;
  if (V > 0.6) for (let pass = 0; pass < 2; pass++) for (let i = 22; i > 0; i--) { const s = i * 0.012, p = e.at(t - s), r = Math.max(0.5, R * 0.62 * Math.pow(1 - i / 24, 1.2) * (0.75 + 0.5 * reSbN(i * 0.5, t * 9, 3))), y = p[1] + 170 * s * s + 1.6 * Math.sin(i * 0.8 + T); if (t - s < e.t0 || (i > 13 && reSbH(i, Math.floor(t * 20), 5) < 0.4)) continue; q.fillStyle = W[pass ? 2 : 1]; if (pass) reSbCap(q, [p[0], y - 0.6], [p[0], y - 0.6], r * 0.7, r * 0.7); else reSbCap(q, [p[0], y], [p[0], y], r, r); if (pass && i % 3 === 0) { q.fillStyle = W[5]; q.fillRect(Math.round(p[0] - r * 0.6), Math.round(y - r), 2, 1); } }
  const B = Math.ceil(R * 1.6); for (let y = -B; y <= B; y++) for (let x = -B; x <= B; x++) { const xx = (x * ca + y * sa) / st, yy = (-x * sa + y * ca) * Math.sqrt(st), g = Math.atan2(yy, xx), r = R * (1 + 0.09 * Math.sin(g * 3 + T) + 0.06 * Math.sin(g * 5 - T * 1.3)), l = Math.hypot(xx, yy) / r; if (l > 1) continue; const li = (-x * 0.5 - y * 0.86) / R; let c = l > 0.86 ? (li > 0.45 ? 6 : li > 0.05 ? 4 : 1) : l > 0.72 && li > 0.5 ? 5 : li < -0.42 && l > 0.45 && l < 0.8 ? 4 : li < -0.2 && l < 0.86 ? 3 : 2; if (l < 0.72 && Math.sin(xx * 0.7 + T) + Math.sin(yy * 0.9 - T * 0.7) > 1.45) c = 1; q.fillStyle = W[c]; q.fillRect(Math.round(a[0] + x), Math.round(a[1] + y), 1, 1); }
};
// a hill of sea coming across the court: a long back, a dark hollow face, a thin lip that breaks. Drawn on the floor row by row, so it has a height and stays under everybody     { front: time -> x, h, y0, y1 }
FX_FLOOR.add('reSbSwell');
FX_KINDS.reSbSwell = (q, e, u, dt, t) => {
  const W = RESB_W, X = e.front(t), k = smooth(clamp(dt / 0.35, 0, 1)) * (1 - smooth(clamp((t - e.endT) / 0.4, 0, 1))), y0 = SB2_TOP + 5, y1 = AH + 14, tk = Math.floor(t * 15); if (k <= 0.02) return;
  void tk; for (let y = y0; y < y1; y += 2) { const g = (y - y0) / (y1 - y0), s = 0.62 + 0.62 * g, H = e.h * s * k * (0.84 + 0.26 * Math.sin(y * 0.045 + t * 2.2) + 0.08 * Math.sin(y * 0.17 - t * 5)), x0 = X + (y - 285) * 0.3 + 8 * Math.sin(y * 0.045 - t * 1.6) + 3 * Math.sin(y * 0.13 + t * 3), L = 100 * s, br = reSbN(y * 0.05, t * 2.4, 27); for (let r = -10; r < L; r += 2) { const f = r / s; let h = f < 0 ? H * 0.1 * (1 + f / 10) : f < 9 ? H * (0.1 + 0.9 * Math.pow(f / 9, 0.55)) : H * Math.pow(Math.max(0, 1 - (f - 9) / 92), 1.5); if (h < 1) continue; const x = Math.round(x0 + r), N = reSbN(f * 0.075 - t * 1.6 + 60, y * 0.035 + 7, 21) * 0.62 + reSbN(f * 0.24 - t * 2.6 + 60, y * 0.09, 22) * 0.38; let c; if (f < 2) c = N > 0.55 ? 5 : 2; else if (f < 6.5) c = f < 5 ? 0 : 1; else if (f < 10 + 9 * br) c = N > 0.6 ? 6 : N > 0.38 ? 5 : 4; else { const v = 0.62 - (f - 10) / 150 + (N - 0.5) * 1.1; c = Math.abs(N - 0.56) < 0.022 && f < 70 ? 5 : v > 0.72 ? 4 : v > 0.5 ? 3 : v > 0.22 ? 2 : 1; } q.fillStyle = W[c]; q.fillRect(x, Math.round(y - h), 2, Math.round(Math.max(4, y + 2 >= y1 ? h + 3 : 4 + (f < 11 ? h : H * 0.08)))); } }
};
// the sea standing up behind the court: over the arches, the lamps still burning in it, and something swims across     { x0.. everything by time: up when it rises, swim [from, to], down }
FX_FLOOR.add('reSbSea');
const reSbCap = (q, a, b, r0, r1) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), r = lerp(r0, r1, f); for (let j = -Math.floor(r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); q.fillRect(Math.round(x - w), Math.round(y + j), Math.max(1, Math.round(w * 2)), 1); } } };
FX_KINDS.reSbSea = (q, e, u, dt, t) => {
  const W = RESB_W, Y0 = SB2_TOP, k = smooth(clamp((t - e.up) / 1.3, 0, 1)) * (1 - easeIn(clamp((t - e.down) / 0.75, 0, 1))), H = 128 * k, tk = Math.floor(t * 12); if (H < 1) return;
  const topAt = x => H * (0.93 + 0.05 * Math.sin(x * 0.017 + t * 0.9) + 0.03 * Math.sin(x * 0.05 - t * 2.1)) + (e.S || []).reduce((m, s) => { const f = (t - (s.L - 0.62)) / 0.34; return m + (f > 0 && f < 1.6 ? 20 * Math.sin(Math.PI * Math.min(1, f / 1.6)) * Math.exp(-(((x - s.x) / 34) ** 2)) : 0); }, 0);
  for (let x = -20; x < AW + 20; x += 2) { const h = topAt(x), top = Y0 - h, n = Math.ceil(h / 2), sun = Math.exp(-(((x - 320) / 150) ** 2)); let c0 = -1, y0 = 0; const put = (c, y) => { if (c === c0) return; if (c0 >= 0) { q.fillStyle = W[c0]; q.fillRect(x, Math.round(y0), 2, Math.round(y) - Math.round(y0)); } c0 = c; y0 = y; };
    for (let i = 0; i <= n; i++) { const y = top + i * 2, f = i * 2 / Math.max(60, h), w = reSbN(x * 0.012 + t * 0.22, y * 0.055 - t * 0.35, 5) * 0.7 + reSbN(x * 0.05 - t * 0.3, y * 0.17, 6) * 0.3, L = 3.5 - f * 3.4 + 0.55 * sun + (w - 0.5) * 2.1 + (((x >> 1) + i & 1) ? 0.16 : -0.16); put(L > 3.3 ? 4 : L > 2.35 ? 3 : L > 1.25 ? 2 : L > 0.3 ? 1 : 0, y); } put(-2, Y0 + 2);
    const z = reSbH(x >> 1, tk >> 1, 8), l = z > 0.7 ? 3 : 2; q.fillStyle = W[z > 0.5 ? 6 : 5]; q.fillRect(x, Math.round(top) - (z > 0.85 ? 2 : 0), 2, l); const N = reSbN(x * 0.09 + t * 0.5, 3, 4); if (N > 0.5) { q.fillStyle = W[5]; q.fillRect(x, Math.round(top) + 3 + Math.round(z * 14 * N), 2, 1); } }
  // the lamps under it
  for (const [lx, ly] of [[92, 84], [538, 84]]) { if (Y0 - ly > H - 8) continue; const g = 0.7 + 0.3 * Math.sin(t * 3 + lx); for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) { const r = Math.hypot(x, y) / 15; if (r > 1 || ((x + y) & 1 && r > 0.45) || reSbH(x, y, 3) < r * 0.9) continue; q.fillStyle = r < 0.2 ? W[6] : r < 0.42 * g ? W[5] : W[4]; q.fillRect(lx + x + Math.round(1.5 * Math.sin(t * 2 + y * 0.4)), ly + y, 1, 1); } }
  // and it: the whole beast against the light, bigger than it ever was on land
  const s = (t - e.swim[0]) / (e.swim[1] - e.swim[0]); if (s > 0 && s < 1) { const x = lerp(AW + 110, 20, s) , y = Y0 - 60 - 10 * Math.sin(s * Math.PI) + 3 * Math.sin(t * 4), P = t * 5.2, A = (dx, dy) => [x + dx * 1.5, y + dy * 1.5]; q.fillStyle = '#04110f'; const clip = H > 60; if (clip) {
    let p = A(44, 4), r = 9; for (let i = 1; i <= 7; i++) { const n = A(44 + i * 9.5, 4 + 7 * Math.sin(P * 0.8 - i * 0.62) * (i / 5)); reSbCap(q, p, n, r, r * 0.84); p = n; r *= 0.84; } reSbCap(q, p, [p[0] + 7, p[1] - 2], 9, 10);
    reSbCap(q, A(-30, 0), A(36, 2), 21, 17); reSbCap(q, A(-14, -5), A(18, -5), 27, 25); reSbCap(q, A(-34, 0), A(-52, 5), 15, 12); reSbCap(q, A(-52, 4), A(-66, 7), 11, 6); reSbCap(q, A(-66, 5), A(-72, 10), 4, 2);
    for (let i = 0; i < 4; i++) { const B = A(-24 + i * 15, -19 + Math.abs(i - 1.4) * 2), tip = [B[0] + 17, B[1] - 23 + 3 * i]; rePoly(q, [[B[0] - 7, B[1] + 5], tip, [B[0] + 9, B[1] + 5]], '#04110f'); }
    for (const [lx, o] of [[-24, 0], [24, 2.4]]) for (const f of [0, 1]) { const w = Math.sin(P + o + f * Math.PI), K = A(lx + 6 * w, 21), T = A(lx + 15 * w + 7, 32 - 5 * Math.abs(w)); reSbCap(q, A(lx, 12), K, 9, 7); reSbCap(q, K, T, 7, 9); }
    q.fillStyle = W[5]; const E = A(-56, 3); q.fillRect(Math.round(E[0]), Math.round(E[1]), 3, 2); q.fillStyle = W[6]; q.fillRect(Math.round(E[0]) + 1, Math.round(E[1]), 1, 1); } }
};
// a shoulder of it coming over the wall and down across the court onto one of them: a tongue of sea, its front torn to foam
FX_FLOOR.add('reSbOver');
FX_KINDS.reSbOver = (q, e, u, dt, t) => {
  const W = RESB_W, k = easeIn(clamp((t - e.t0) / (e.L - e.t0), 0, 1)), A = [e.x + 84, SB2_TOP - 40], B = [e.x + 6, e.y + 2], n = 78, back = clamp((t - e.L - 0.04) / 0.45, 0, 1), sd = Math.round(e.x);
  for (let i = Math.round(n * back); i <= n * k; i++) { const f = i / n, w = (13 + 15 * f) * (0.86 + 0.24 * reSbN(i * 0.09 - t * 2, 1, sd)), x0 = lerp(A[0], B[0], Math.pow(f, 1.3)), y0 = lerp(A[1], B[1], f) - 14 * Math.sin(Math.PI * f) * (1 - 0.4 * f), lead = n * k - i;
    for (let g = -Math.round(w); g <= w; g += 2) { const F = g / w, bulge = (5 + 5 * f) * Math.sqrt(Math.max(0, 1 - F * F)), front = 5 * reSbN(g * 0.22 + 30, t * 9, sd + 1) + 7 * F * F, l = lead - front; if (l < 0) continue; const X = Math.round(x0 + g), Y = Math.round(y0 - bulge), N = reSbN(g * 0.11 + 9, i * 0.07 - t * 4, sd + 2) * 0.65 + reSbN(g * 0.3, i * 0.2 - t * 8, sd + 3) * 0.35; if (back > 0 && N < back * 0.9) continue;
      let c = N > 0.7 ? 4 : N > 0.55 ? 3 : N > 0.34 ? 2 : 1; if (l < 4) c = l < 2.4 ? (reSbH(g >> 1, i, sd) > 0.4 ? 6 : 5) : 5; else if (l < 11) c = l < 8 ? 0 : 1; else if (Math.abs(F) > 0.84) c = reSbH(g, i + Math.floor(t * 20), sd) > 0.5 ? 5 : 3; q.fillStyle = W[c]; q.fillRect(X, Y, 2, 3); } }
  if (k > 0.05 && k < 1) { const f = k, x0 = lerp(A[0], B[0], Math.pow(f, 1.3)), y0 = lerp(A[1], B[1], f) - 14 * Math.sin(Math.PI * f) * (1 - 0.4 * f); for (let i = 0; i < 12; i++) { const h = j => reSbH(i, Math.floor(t * 24) + j * 5, sd); q.fillStyle = W[h(1) > 0.5 ? 6 : 5]; q.fillRect(Math.round(x0 + (h(2) - 0.5) * (30 + 26 * f) - 4 * h(3)), Math.round(y0 - 2 - 15 * h(4) * h(4) + 5 * h(5)), h(3) > 0.7 ? 2 : 1, 2); } }
};
// four spines cutting toward one of them through a flat calm sea     { x0, x1, y, L: when they're there }
FX_FLOOR.add('reSbSpines');
FX_KINDS.reSbSpines = (q, e, u, dt, t) => {
  const W = RESB_W, k = clamp(dt / e.life, 0, 1), x = lerp(e.x0, e.x1, k * k * (1.6 - 0.6 * k)), up = smooth(clamp(dt / 0.25, 0, 1)) * (1 - smooth(clamp((k - 0.9) / 0.1, 0, 1)));
  for (const s of [-1, 1]) for (let i = 0; i < 120; i++) { const z = reSbH(i >> 1, Math.floor(t * 12) + s, 6); if (z < 0.25 + i / 170) continue; const X = Math.round(x - 14 + i), Y = Math.round(e.y + s * (2 + i * 0.17) + 1.3 * Math.sin(i * 0.2 - t * 9)); if (X > AW + 20) break; q.fillStyle = W[z > 0.8 && i < 60 ? 6 : 5]; q.fillRect(X, Y, 1, 1); q.fillStyle = W[2]; q.fillRect(X, Y + 1, 1, 1); }
  for (let i = 0; i < 4; i++) { const h = [15, 20, 18, 11][i] * up * (0.94 + 0.06 * Math.sin(t * 7 + i)), X = x + i * 17, Y = e.y; if (h < 2) continue; rePoly(q, [[X - 5, Y], [X + 9, Y - h], [X + 7, Y]], '#141c28'); rePoly(q, [[X - 5, Y], [X + 9, Y - h], [X + 1, Y]], '#3c5064'); q.fillStyle = '#b9ced8'; for (let j = 0; j < h; j += 1) q.fillRect(Math.round(X - 5 + 14 * j / h), Math.round(Y - j), 1, 1); q.fillStyle = W[6]; q.fillRect(Math.round(X - 8), Math.round(Y), 18, 1); q.fillStyle = W[3]; q.fillRect(Math.round(X - 5), Math.round(Y) + 1, 13, 1); }
};
// ---------------------------------------------------------------- the court's paving: big flat slabs
// they go down on its side and up on the far side     { N: how many, R: how long each, lift, dir, split }
FX_KINDS.reSbSlabs = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), d = e.dir || 1, gone = bxFade(u, 0.86), sd = e.seed || 3;
  for (let j = e.N - 1; j >= 0; j--) { const s = dt - 0.034 * j; if (s <= 0) continue; const h = z => reSbH(j, z, sd), pop = bxPop(s, 0.09), sink = 1 - 0.72 * smooth(clamp((s - 0.2) / 0.3, 0, 1)), L = e.lift * (e.N > 1 ? [1, 0.62, 1.22, 0.5][j % 4] : 1) * (0.9 + 0.2 * h(1)) * pop * sink, w = e.R * (e.N > 1 ? [1.05, 0.8, 1.16, 0.7][j % 4] : 1), cx = e.x + d * (j * e.R * 0.98 - e.R * 0.55), y = e.fy + [0, 4, -2, 5][j % 4], D = 10 + 5 * h(2), sk = 5 + 4 * h(3);
    if (h(9) < gone) continue; const pieces = e.split ? [[0, 0.48, 1], [0.52, 1, 0.55]] : [[0, 1, 1]]; for (const [a, b, m] of pieces) { const tilt = (x, r) => y + 3 * (1 - x) - L * m * (e.split ? (a ? 1 - x : x) * 1.25 : x) - r, X = x => cx + d * (x - 0.5) * w, A = [X(a), tilt(a, 0)], B = [X(b), tilt(b, 0)], A2 = [A[0] + sk, A[1] - D], B2 = [B[0] + sk, B[1] - D];
      { const nn = Math.max(1, Math.round(Math.abs(B[0] - A[0]))); for (let i = 0; i <= nn; i++) { const f = i / nn, xx = Math.round(lerp(A[0], B[0], f)), top = Math.round(lerp(A[1], B[1], f)), bot = Math.round(y + 4 - 2.2 * reSbN(i * 0.3, j, 7)); if (bot <= top) continue; q.fillStyle = '#0d0b15'; q.fillRect(xx, top, 1, bot - top); const rb = Math.round((bot - top) * (0.18 + 0.34 * reSbN(i * 0.22, j + 5, 8))); q.fillStyle = T[0]; q.fillRect(xx, bot - rb, 1, rb); if (reSbH(i, j, 9) > 0.55) { q.fillStyle = T[2]; q.fillRect(xx, bot - rb, 1, 1); } } } rePoly(q, [A, B, B2, A2], T[2]); const mx = p => [lerp(A[0], B[0], p), lerp(A[1], B[1], p)]; rePoly(q, [mx(0.08), mx(0.6), [mx(0.6)[0] + sk * 0.5, mx(0.6)[1] - D * 0.5], [mx(0.08)[0] + sk * 0.5, mx(0.08)[1] - D * 0.5]], T[3]); if (d > 0 ? L > 2 : false) rePoly(q, [B, B2, [B2[0], B2[1] + 6], [B[0], B[1] + 6]], T[0]);
      rePoly(q, [A, B, [B[0], B[1] + 6], [A[0], A[1] + 6]], T[1]); const n = Math.max(1, Math.round(Math.abs(B[0] - A[0]))); for (let i = 0; i <= n; i++) { q.fillStyle = T[4]; q.fillRect(Math.round(lerp(A[0], B[0], i / n)), Math.round(lerp(A[1], B[1], i / n)), 1, 1); if (i % 3 !== 1) { q.fillStyle = T[3]; q.fillRect(Math.round(lerp(A2[0], B2[0], i / n)), Math.round(lerp(A2[1], B2[1], i / n)), 1, 1); } } } }
});
// ...and lie crooked afterward, with water standing in the joints
FX_FLOOR.add('reSbField');
FX_KINDS.reSbField = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), W = RESB_W, d = e.dir || 1, gone = bxFade(u, 0.75), k = smooth(clamp(dt / 0.5, 0, 1)); if (gone > 0.96) return; for (let j = 0; j < e.N; j++) { const h = z => reSbH(j, z, e.seed || 3), w = e.R, cx = e.x + d * (j * w * 1.04 - w * 0.55), y = e.y + 2 + 5 * (j % 2) - 2, l = e.lift * 0.22 * (0.7 + 0.6 * h(1)); if (h(9) < gone) continue; const A = [cx - d * w / 2, y + 2], B = [cx + d * w / 2, y - l], n = Math.round(w); for (let i = -1; i <= n + 1; i++) { const f = i / n, x = Math.round(lerp(A[0], B[0], f)), yy = Math.round(lerp(A[1], B[1], f)); q.fillStyle = '#0c0b14'; q.fillRect(x, yy, 1, 2 + Math.round(l * f)); q.fillStyle = T[4]; q.fillRect(x, yy - 1, 1, 1); if (k > f * 0.8 && reSbH(i, j, 5) > 0.2) { q.fillStyle = W[reSbH(i, j, 6) > 0.8 ? 5 : 2]; q.fillRect(x, yy + 2 + Math.round(l * f), 1, 2); } } for (let i = 0; i < 12; i++) { q.fillStyle = '#0c0b14'; q.fillRect(Math.round(B[0] + i * 0.55), Math.round(B[1] - i), 2, 1); } } };
// a hole the sea fills up again; drops of it still falling in     { R, h: bitten out square }
FX_FLOOR.add('reSbHole');
FX_KINDS.reSbHole = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), W = RESB_W, Rx = e.R, Ry = e.R * 0.36, gone = bxFade(u, 0.72), full = smooth(clamp((dt - 0.25) / 0.8, 0, 1)), sd = e.seed || 5; for (let y = -Math.ceil(Ry * 1.3); y <= Ry * 1.3; y++) for (let x = -Math.ceil(Rx * 1.3); x <= Rx * 1.3; x++) { const an = Math.atan2(y / Ry, x / Rx), r = Math.hypot(x / Rx, y / Ry), ed = 0.86 + 0.24 * reSbH(Math.floor((an + 3.2) * 2.4), 1, sd), px = Math.round(e.x + x), py = Math.round(e.y + y), n = reSbH(px, py, sd); if (n < gone || r > ed + 0.1) continue; let c; if (r > ed) { const z = reSbH(Math.floor((an + 3.2) * 9), 2, sd); if (z < 0.3) continue; c = y > 0 ? (z > 0.72 ? T[4] : T[3]) : T[1]; } else if (r > ed - 0.16 && y < 0) c = '#0b0a12'; else if (r < ed * (0.35 + 0.65 * full)) { const w = Math.sin(r * 9 - dt * 7 + an); c = w > 0.86 && r > 0.3 ? W[5] : w > 0.3 ? W[2] : W[1]; } else c = '#0b0a12'; q.fillStyle = c; q.fillRect(px, py, 1, 1); } };
// the wet wiped off the stones in one long curve, or scraped into them     { R, a0, a1, w, deep }
FX_FLOOR.add('reSbArc');
FX_KINDS.reSbArc = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), W = RESB_W, n = Math.round(e.R * Math.abs(e.a1 - e.a0) * 1.4), go = clamp(dt / (e.run || 0.12), 0, 1), gone = bxFade(u, 0.6), sd = e.seed || 2; for (let i = 0; i < n * go; i++) { const f = i / n, an = lerp(e.a0, e.a1, f), w = (e.w || 5) * Math.sin(Math.PI * Math.min(1, f * 1.04)) ** 0.6; for (let k = 0; k <= w; k++) { const r = e.R - k, x = Math.round(e.x + e.dir * Math.cos(an) * r), y = Math.round(e.y + Math.sin(an) * r * 0.36), z = reSbH(i >> 2, k, sd); if (z < gone) continue; q.fillStyle = e.deep ? (k < 1 ? (z > 0.35 ? T[4] : T[2]) : k > w - 1 ? T[1] : z > 0.7 ? T[1] : T[0]) : k < 1 ? W[5] : z > 0.6 ? T[1] : T[2]; q.fillRect(x, y, 1, 1); } if (reSbH(i, 5, sd) > 0.72) { const x = Math.round(e.x + e.dir * Math.cos(an) * (e.R + 2 + 5 * go)), y = Math.round(e.y + Math.sin(an) * (e.R + 2 + 5 * go) * 0.36); if (reSbH(i, 6, sd) > gone) { q.fillStyle = W[reSbH(i, 7, sd) > 0.5 ? 6 : 5]; q.fillRect(x, y, 2, 1); } } } };
// water that has landed: it runs off along the joints of the paving, in fingers, back to the sea     { R, dir }
FX_FLOOR.add('reSbRun');
FX_KINDS.reSbRun = (q, e, u, dt) => { const W = RESB_W, n = e.n || 7, gone = bxFade(u, 0.55), sd = e.seed || 4, gr = 1 - Math.exp(-dt * 6), Rx = 9 + e.R * 0.26 * gr, Ry = Rx * 0.3;
  for (let y = -Math.ceil(Ry); y <= Ry; y++) for (let x = -Math.ceil(Rx); x <= Rx; x++) { const r = Math.hypot(x / Rx, y / Ry) + 0.34 * (reSbN(x * 0.16 + 20, y * 0.4 + 20, sd) - 0.5); if (r > 1 || reSbN(x * 0.3 + 50, y * 0.6 + 50, sd + 2) < gone * 1.1) continue; q.fillStyle = W[r > 0.9 ? (y > 0 ? 4 : 1) : Math.sin(x * 0.4 + dt * 5 + y) > 0.93 ? 4 : 2]; q.fillRect(Math.round(e.x + x), Math.round(e.y + 3 + y), 1, 1); }
  for (let i = 0; i < n; i++) { const h = j => reSbH(i, j, sd), L = e.R * (0.5 + 1.0 * h(1)) * (1 - Math.exp(-dt * (1.6 + 1.6 * h(2)))), y0 = e.y + 3 + (h(6) - 0.5) * Ry * 1.8, bend = L * (0.35 + 0.4 * h(3)), sg = h(4) > 0.5 ? 1 : -1; for (let k = 0; k < L; k++) { if (reSbN(k * 0.12, i * 3, sd + 1) < gone * 1.1) continue; const x = Math.round(e.x + e.dir * (Rx * 0.6 + k)), y = Math.round(y0 + (k > bend ? sg * Math.min(5, (k - bend) * 0.5) : 0)), f = k / L; q.fillStyle = W[2]; q.fillRect(x, y, 1, f < 0.45 ? 2 : 1); if (k > L - 3 || reSbH(k >> 1, i, sd) > 0.72) { q.fillStyle = W[k > L - 3 ? 5 : 4]; q.fillRect(x, y, 1, 1); } } } };
// the sea turning round it: lines of foam that wind in tighter and tighter, the bare stones in the middle     { follow, ramp, off: when it leaves }
FX_FLOOR.add('reSbWhirl');
FX_KINDS.reSbWhirl = (q, e, u, dt, t) => { const W = RESB_W, k = smooth(clamp(dt / e.ramp, 0, 1)), out = clamp((t - e.off) / 1.6, 0, 1), sp = e.ph = (e.ph || 0) + clamp(t - (e.lt ?? t), 0, 0.1) * (1.2 + 7 * k) * (1 - out); e.lt = t; for (let a = 0; a < 5; a++) for (let i = 0; i < 96; i++) { const f = i / 96, r = (24 + 62 * f) * (0.72 + 0.34 * k), an = a * TAU / 5 + f * 3.3 + sp, z = reSbH(i >> 2, a, 7); if (z < 0.12 + 0.3 * f + out || f > 0.2 + 0.9 * k) continue; const x = Math.round(e.x + Math.cos(an) * r), y = Math.round(e.y + 2 + Math.sin(an) * r * 0.34); q.fillStyle = W[z > 0.8 ? 6 : z > 0.5 ? 5 : 4]; q.fillRect(x, y, z > 0.6 ? 2 : 1, 1); q.fillStyle = W[1]; q.fillRect(x, y + 1, 2, 1 + (i % 2)); } };
// it runs off its back like off a hull     { follow, w, h }
FX_KINDS.reSbPour = (q, e, u, dt, t) => { const W = RESB_W, gone = 1 - smooth(clamp(u * 1.35 - 0.2, 0, 1)), v = e.follow, X = v ? v.x : e.x, Y = v ? v.y : e.y; for (let i = 0; i < 26; i++) { const h = j => reSbH(i, j, 12); if (h(1) > gone) continue; const x = X + (h(2) - 0.5) * e.w, y0 = Y - e.h * (0.35 + 0.6 * h(3)) * (1 - 0.4 * Math.abs(h(2) - 0.5)), P = 0.5 + 0.3 * h(4), s = ((t * 1.6 + h(5)) % P), y = y0 + 20 * s + 230 * s * s, L = Math.round(4 + 26 * s); if (y > Y + 2) continue; for (let k = 0; k < L; k++) { const yy = y - k; if (yy < y0) break; q.fillStyle = W[k < 2 ? 6 : k < L * 0.4 ? 5 : 3]; q.fillRect(Math.round(x), Math.round(yy), k < L * 0.3 && h(6) > 0.5 ? 2 : 1, 1); } } };
// the whole sheet of it sliding away to the right, faster and faster, weed and small stones in it
FX_FLOOR.add('reSbDrain');
FX_KINDS.reSbDrain = (q, e, u, dt, t) => { const W = RESB_W, k = clamp(dt / e.life, 0, 1), A = Math.sin(Math.PI * Math.min(1, k * 1.12)) ** 0.5, sp = 50 + 360 * k * k; e.s = (e.s || 0) + clamp(t - (e.lt ?? t), 0, 0.1) * sp; e.lt = t;
  for (let y = SB2_TOP + 5; y < AH; y++) { const g = (y - SB2_TOP) / (AH - SB2_TOP), z = 0.6 + 0.7 * g, v = 60 * Math.log(z + 0.2) * 2.4; let r0 = null, c0 = -1; const put = (c, x) => { if (c === c0) return; if (c0 >= 0) { q.fillStyle = W[c0]; q.fillRect(r0, y, x - r0, 1); } c0 = c; r0 = x; }; for (let x = (y & 1); x <= AW; x += 2) { const X = (x - 320) / z - e.s + 900, N = reSbN(X * 0.011 + 0.5 * reSbN(X * 0.03, v * 0.1, 43), v * 0.12 + 9, 44), M = reSbN(X * 0.05, v * 0.42, 45), th = 1.06 - 0.62 * A, d = N - th + 0.12 * (M - 0.5); put(d < 0 ? -1 : d < 0.016 ? 4 : d < 0.05 ? 2 : M > 0.7 ? 3 : ((x >> 1) + y) % 2 || M > 0.52 ? 1 : -1, x); } put(-1, AW); }
  for (let i = 0; i < 26; i++) { const h = j => reSbH(i, j, 46), y = Math.round(SB2_TOP + 12 + (AH - SB2_TOP - 16) * h(1)), x = Math.round(((h(3) * 760 + e.s * (0.6 + 0.5 * h(4))) % 760) - 60), weed = h(7) > 0.5; if (h(5) > A) continue; q.fillStyle = weed ? '#16301f' : '#1c1826'; q.fillRect(x, y + (weed ? Math.round(1.5 * Math.sin(t * 7 + i)) : 0), weed ? 11 : 4, 2); q.fillStyle = weed ? '#44703f' : '#7a7090'; q.fillRect(x + 1, y + (weed ? Math.round(1.5 * Math.sin(t * 7 + i)) : 0), weed ? 6 : 2, 1); } };
// the pull at somebody's legs: it piles up against them and drags a tongue off toward the beast
FX_FLOOR.add('reSbPull');
FX_KINDS.reSbPull = (q, e, u, dt, t) => { const W = RESB_W, d = e.dir, go = 1 - Math.exp(-dt * 7), gone = bxFade(u, 0.5); for (let i = 0; i < 84 * go; i++) for (let j = -10; j <= 10; j++) { const f = i / 84, w = 9.5 * Math.pow(1 - f, 0.7) * (0.8 + 0.3 * reSbN(i * 0.12 - t * 9, 2, 5)) + 0.6; if (Math.abs(j) > w) continue; const z = reSbH(i >> 2, j, 9); if (z < gone || z < f * 0.6) continue; const pile = i < 9 ? (9 - i) * 0.9 * Math.exp(-dt * 2.5) * (1 - Math.abs(j) / 8) * go : 0; q.fillStyle = W[Math.abs(j) > w - 1.4 ? (z > 0.4 ? 6 : 5) : i < 4 ? 5 : Math.sin(i * 0.5 - t * 20 + j) > 0.4 ? 3 : 2]; q.fillRect(Math.round(e.x + d * (i - 4)), Math.round(e.y + 1 + j * 0.55 - pile), 1, 1 + Math.round(pile)); } };
// what its throat pulls in: three cords of it, up off the floor and into its jaws, thicker with each gulp     { follow, gulps: [time...] }
FX_KINDS.reSbDraw = (q, e, u, dt, t) => {
  const W = RESB_W, v = e.follow, m = v && v.p ? sbMouth(v.p) : { x: -60, y: -60 }, X = v.x + m.x - 3, Y = v.y + (v.lift || 0) + m.y, end = 1 - smooth(clamp((u - 0.84) / 0.16, 0, 1)), on = smooth(clamp(dt / 0.4, 0, 1));
  for (let c = 0; c < 3; c++) { const x0 = X - 26 + c * 27 + (c === 1 ? 4 : 0), y0 = v.y + 5 + 4 * (c % 2), n = Math.ceil(Math.hypot(X - x0, Y - y0) * 1.1); for (let i = 0; i <= n * on; i++) { const f = i / n; if (1 - f > end) continue; const g = e.gulps.reduce((s, G) => { const h = (t - G) / 0.34 - f; return s + Math.exp(-(((h - 0.1) * 5) ** 2)); }, 0), sw = Math.sin(f * 5.5 - t * 8 + c * 2) * 4 * Math.sin(Math.PI * f), x = lerp(x0, X, f * f * 0.9 + f * 0.1) + sw, y = lerp(y0, Y, Math.pow(f, 0.8)), w = Math.max(1, Math.round((5 * (1 - f) ** 3 + 1.6 + 3 * g) * (0.8 + 0.4 * reSbH(i >> 2, c, 3)))); q.fillStyle = W[2]; q.fillRect(Math.round(x - w / 2), Math.round(y), w, 1); q.fillStyle = W[(i + Math.floor(t * 30)) % 7 < 2 || g > 0.6 ? 6 : 4]; q.fillRect(Math.round(x - w / 2), Math.round(y), 1, 1); if (w > 3) { q.fillStyle = W[1]; q.fillRect(Math.round(x + w / 2) - 1, Math.round(y), 1, 1); } } }
};
// the dish of water it's spinning in: the rim's pulled up all round, the far half behind it and the near half low in front     { x, y, ramp, off, half: -1 the far side, 1 the near }
FX_KINDS.reSbDish = (q, e, u, dt, t) => {
  const W = RESB_W, k = smooth(clamp(dt / e.ramp, 0, 1)), out = smooth(clamp((t - e.off) / 0.55, 0, 1)), sp = e.ph = (e.ph || 0) + clamp(t - (e.lt ?? t), 0, 0.1) * (2 + 11 * k), R = 58 + 9 * k; e.lt = t; if (out >= 1) return;
  for (let i = 0; i < 118; i++) { const an = Math.PI * i / 118 * e.half, c = Math.cos(an), s = Math.sin(an), H = (e.half < 0 ? 30 : 13) * k * (1 - out) * (0.66 + 0.2 * Math.sin(an * 3 + sp) + 0.16 * Math.sin(an * 7 - sp * 1.7)), lean = H * 0.5; if (H < 1.5) continue; for (let h = 0; h < H; h++) { const f = h / H, r = R + lean * f * f, x = Math.round(e.x + c * r), y = Math.round(e.y + 2 + s * r * 0.34 - h), z = reSbH(i >> 1, h >> 1, 17); if (z > 0.93 - 0.3 * f * out) continue; const w = Math.sin(f * 7 + an * 6 + sp * 1.3); q.fillStyle = W[f > 0.9 ? (z > 0.3 ? 6 : 5) : f > 0.74 ? (w > 0.5 ? 5 : 3) : w > 0.5 ? 3 : f < 0.3 ? 1 : 2]; q.fillRect(x, y, 2, 1); } }
};
// where it has slid: the wet pushed aside in two ragged streaks     { x0, x1, y, gap, run: how long it takes }
FX_FLOOR.add('reSbTracks');
FX_KINDS.reSbTracks = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), W = RESB_W, go = clamp(dt / (e.run || 0.2), 0, 1), gone = bxFade(u, 0.45), n = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0), sd = e.seed || 6; for (let j = 0; j < 9; j++) { const L = reSbN(j * 3.7, 1, sd), y0 = e.y + (j < 4 ? -1 : 1) * e.gap / 2 + (j % 4) * 1.6 - 2, a = n * 0.5 * reSbN(j * 5.1, 9, sd), b = n * (0.6 + 0.5 * L); for (let i = Math.round(a); i < Math.min(b, n) * go; i++) { const N = reSbN(i * 0.09, j * 2.3, sd + 1); if (N < 0.34 + gone * 0.8) continue; q.fillStyle = N > 0.74 ? W[4] : j % 3 === 0 ? W[2] : T[1]; q.fillRect(Math.round(e.x0 + d * i), Math.round(y0 + 1.5 * Math.sin(i * 0.05 + j)), 1, 1); } } };
// what the older code still asks for by name, in the same water
{ const as = (k, fn) => { FX_KINDS[k] = (q, e, u, dt, t) => { if (!e.reS) { e.reS = 1; fn(e); } FX_KINDS.reSbSplash(q, e, u, dt, t); }; };
  as('sb2Crown', e => { e.fy = e.y; e.w = 24 * e.r; e.h = 40 * e.r; e.lean = (e.dir || 0) * 46; e.open = 26; e.dir = 1; }); as('sbSplash', e => { e.fy = e.fy ?? e.y; e.w = e.r * 0.95; e.h = e.r * 1.25; e.open = 22; e.dir = 1; }); as('sbBurst', e => { e.fy = e.fy ?? e.y; e.w = e.r; e.h = e.r * 1.3; e.open = 26; e.dir = 1; });
  // (rings on the water, broken: a ripple from something heavy is never a whole circle)
  FX_KINDS.sb2Ripple = (q, e, u, dt) => { const W = RESB_W; for (let n = 0; n < Math.min(2, e.n || 1); n++) { const s = dt - n * 0.15; if (s <= 0) continue; const r = e.r0 + e.sp * 0.8 * (1 - Math.exp(-s * 2)), N = Math.ceil(r * 3.4); for (let i = 0; i < N; i++) { const an = i / N * TAU, z = reSbH(Math.floor(an * 5), n, e.seed || 3); if (z < 0.42 + 0.6 * u) continue; const x = Math.round(e.x + Math.cos(an) * r), y = Math.round(e.y + Math.sin(an) * r * 0.34); q.fillStyle = W[z > 0.86 ? 5 : 4]; q.fillRect(x, y, 1, 1); q.fillStyle = W[1]; q.fillRect(x, y + 1, 1, 1); } } };
  FX_KINDS.sb2Pour = (q, e, u, dt, t) => FX_KINDS.reSbPour(q, e, u, dt, t); }

// ---------------------------------------------------------------- poses: what each gather looks like from across the court
const RESB_POSE = {
  // Shear: the head goes right round behind its own shoulder; then the whole front half scythes across, out toward us
  shearEye: sbP({ adv: 1, head: -8, crouch: 4, lean: 2, bx: -3, hyaw: -24, neck: -0.2, jaw: 0.4, hot: 0.2, tsw: -8 }),
  shearCoil: sbP({ adv: 1, yaw: -12, bx: -11, crouch: 8, lean: 1, rear: 1, head: -2, hyaw: -66, neck: -0.35, jaw: 0.5, hot: 0.4, tail: 0.3, tsw: -26, roll: 3 }),
  shearCoil2: sbP({ adv: 1, yaw: -22, bx: -17, crouch: 11, lean: 2, rear: 1, head: 2, hyaw: -96, neck: -0.5, jaw: 0.7, hot: 0.6, tail: 0.5, tsw: -42, roll: 5 }),
  shearGo: sbP({ adv: 1, yaw: -10, bx: 4, crouch: 6, lean: 1, rear: 2, head: 10, hyaw: -48, neck: 0.3, jaw: 0.9, hot: 0.6, tail: 0.3, tsw: -14, roll: 2 }),
  shearF: sbP({ adv: 1, yaw: 12, bx: 28, crouch: 7, lean: 9, head: 8, hyaw: 44, neck: 0.8, jaw: 0.3, hot: 0.3, tail: 0.25, tsw: 30, roll: -3 }),
  // Snapjaw: before the last one it shuts itself up. A closed dome, two eyes in the dark of it
  snBack3: sbP({ adv: 1, bx: -10, neck: -0.8, head: 4, jaw: 0.4, crouch: 9, lean: 4, hyaw: 6, hot: 0.4, tail: 0.1, tsw: 8 }),
  snBack3b: sbP({ adv: 1, bx: -19, neck: -1.25, head: -6, jaw: 0.02, crouch: 14, lean: 3, hyaw: 4, hot: 0.2, tail: 0, tsw: 24, tuck: 0.22 }),
  snGo3: sbP({ adv: 1, bx: 6, neck: 0.1, head: 16, jaw: 1.2, crouch: 5, lean: 2, hot: 0.9, tail: 0.4 }),
  // Brine shot: the throat fills like a sack
  bsGulp: Object.assign({}, SB_POSES.bsGulp, { sac: 0.3 }), bsGulp2: Object.assign({}, SB_POSES.bsGulp2, { sac: 0.6 }), bsHold: Object.assign({}, SB_POSES.bsHold, { sac: 0.85 }), bsHold2: Object.assign({}, SB_POSES.bsHold2, { sac: 1.05 }), bsSqueeze: Object.assign({}, SB_POSES.bsSqueeze, { sac: 1.15 }),
  // Deepwake: it slides backward into its own sea, and comes up out of it under somebody
  reSbSlide: sbP({ yaw: 6, bx: 10, rear: -4, crouch: 11, lean: 6, head: -2, neck: 0.3, jaw: 0.2, hot: 0.6, tail: 0.2, tsw: -14 }),
  reSbUnder: sbP({ yaw: 4, bx: 2, rear: 30, crouch: 2, head: 34, neck: 0.8, jaw: 0.3, hot: 0.8, claw: 0.2, hop: 1, tail: 0.2, adv: 1 }),
  reSbBreach: sbP({ yaw: 6, bx: -6, rear: 56, crouch: 0, head: 26, neck: 0.8, jaw: 1.35, hot: 1, claw: 1, hop: 0.6, tail: 0.4, tsw: 12, adv: 1 }),
};
Object.assign(SB_POSES, RESB_POSE);
// (earlier passes gave the keys copies of these poses under other names, 'shearCoil63': the keys go back to these)
for (const id of KITS.shellbeast.moves) { const m = MOVES[id]; if (m) for (const L of [m.lead, m.tail, ...(m.blows || []).map(b => b.keys)]) for (const k of L || []) { const n = String(k[1]).replace(/63(lo)?$/, ''); if (n !== k[1] && RESB_POSE[n]) k[1] = n; } }
{ const r = MOVES.sbDeep2.blows.find(b => b.sbRide); if (r) r.keys = [[-0.95, 'reSbUnder', 0.05, 'lin'], [-0.42, 'reSbUnder', 0.05, 'lin'], [-0.13, 'reSbBreach', 0.29, 'out'], [0, 'poHit', 0.13, 'in'], [0.32, 'poHitF', 0.32, 'out']]; }

// ---------------------------------------------------------------- its sounds: tons of water, and stone
Object.assign(SOUNDS, {
  reSbSheetS(S, t, k = 1) { S.noise(t, 0.34 + 0.12 * k, { filter: 'lowpass', f0: 2600, f1: 420, q: 0.6, gain: 0.26 * k, attack: 0.012 }); S.thump(t, { f0: 104, f1: 40, dur: 0.22, gain: 0.26 * k }); S.noise(t + 0.16, 0.6, { filter: 'bandpass', f0: 1900, f1: 700, q: 0.5, gain: 0.08 * k, attack: 0.1 }); for (let i = 0; i < 4; i++) S.drop(t + 0.3 + i * 0.07, 640 + 210 * i, 0.03 * k); },
  reSbSquirtS(S, t, k = 1) { S.noise(t, 0.13, { filter: 'bandpass', f0: 3200, f1: 1200, q: 0.9, gain: 0.15 * k, attack: 0.004 }); S.drop(t + 0.09, 1100, 0.04 * k); S.drop(t + 0.15, 760, 0.03 * k); },
  reSbGrindS(S, t) { S.scrape(t, { dur: 0.5, f0: 260, f1: 150, q: 1.4, gain: 0.12, flutter: 13, peak: 0.6 }); S.tone(t, 0.5, { type: 'triangle', f0: 74, f1: 58, gain: 0.07, attack: 0.12 }); },
  reSbShutS(S, t) { for (let i = 0; i < 4; i++) { S.burst(t + i * 0.055, { dur: 0.03, f: 900 - 120 * i, q: 2.4, gain: 0.13 }); } S.thump(t + 0.24, { f0: 120, f1: 60, dur: 0.14, gain: 0.2 }); },
  reSbGulpS(S, t, k = 0) { S.tone(t, 0.24, { type: 'sine', f0: 210 - 26 * k, f1: 92, gain: 0.16, attack: 0.03 }); S.noise(t - 0.0, 0.26, { filter: 'bandpass', f0: 500, f1: 1500, q: 1.2, gain: 0.08, attack: 0.12 }); S.drop(t + 0.2, 420, 0.05); },
  reSbSlabS(S, t, k = 1) { S.thump(t, { f0: 96, f1: 30, dur: 0.4, gain: 0.36 * k }); S.burst(t, { dur: 0.03, f: 1500, q: 1.8, gain: 0.2 * k }); S.scrape(t + 0.02, { dur: 0.2, f0: 420, f1: 240, q: 1, gain: 0.13 * k, flutter: 44, peak: 0.3 }); S.thump(t + 0.26, { f0: 130, f1: 70, dur: 0.12, gain: 0.13 * k }); },
  reSbWhirlS(S, t) { S.noise(t, 3.0, { filter: 'bandpass', f0: 240, f1: 1300, q: 0.9, gain: 0.13, attack: 1.8 }); S.tone(t, 2.9, { type: 'triangle', f0: 44, f1: 96, gain: 0.07, attack: 1.4 }); },
  reSbDeepS(S, t) { S.tone(t, 3.2, { type: 'sine', f0: 36, f1: 50, gain: 0.24, attack: 1.2 }); S.noise(t, 3.4, { filter: 'lowpass', f0: 180, f1: 620, q: 0.6, gain: 0.2, attack: 2.0 }); S.tone(t + 1.6, 1.4, { type: 'sine', f0: 190, f1: 118, gain: 0.05, attack: 0.5 }); },
  reSbOverS(S, t) { S.noise(t, 0.62, { filter: 'bandpass', f0: 380, f1: 1500, q: 0.7, gain: 0.17, attack: 0.44 }); },
  reSbCalmS(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 62, f1: 56, gain: 0.12, attack: 0.3 }); for (let i = 0; i < 5; i++) S.drop(t + 0.1 + i * 0.16, 820 - 70 * i, 0.03); },
  reSbBreachS(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 500, f1: 3400, q: 0.6, gain: 0.3, attack: 0.16 }); S.thump(t, { f0: 60, f1: 110, dur: 0.3, gain: 0.3 }); },
});
reQuietSnd('sbShear', 'sbSnap', 'sbWheel', 'sbWheelR', 'sbBrine', 'sbSpin', 'sbTideFall', 'sbPounce', 'sbPound', 'sbCall', 'sbEbb', 'sbDeep2');
for (const id of ['sbShear', 'sbSnap', 'sbWheel', 'sbWheelR', 'sbBrine', 'sbSpin', 'sbTideFall', 'sbPounce', 'sbPound', 'sbCall', 'sbEbb', 'sbDeep2']) if (FOE_SHAPES[id]) FOE_SHAPES[id] = () => {};

// ---------------------------------------------------------------- its moves
{
  const old = ART.shellbeast.actFx, MINE = new Set(['sbShear', 'sbSnap', 'sbWheel', 'sbWheelR', 'sbBrine', 'sbSpin', 'sbPlate', 'sbTideUp', 'sbTideFall', 'sbPounce', 'sbPound', 'sbCall', 'sbEbb', 'sbDeep2']);
  ART.shellbeast.actFx = function (V, a, t, due, dir) {
    if (!MINE.has(a.id)) return old.call(this, V, a, t, due, dir);
    const K = reDo(V, a, t, due, dir), av = K.av, u = a.actor, T0 = a.t0, B = a.blows, S = V.strikeAt(a), id = a.id, tg = a.target, tx = tg.x, ty = tg.y, L0 = B[0] ? B[0].L : 0, wet = (u.mem.tide == null ? 1 : u.mem.tide) > 0, who = b => b.tgt || tg, snd = (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o));
    const W = (k, T, o) => K.once('w' + k, T, () => Fx.kind('reSbSplash', Object.assign({ t0: T, life: 0.8, dir, seed: 3 + k.length + (Math.round(T * 53) % 89) }, o))), kind = (k, T, n, o) => K.once('k' + k, T, () => Fx.kind(n, Object.assign({ t0: T }, o))), jolt = (k, T, amp, o) => K.jolt('j' + k, T, amp, o);
    // as blow i lands on somebody: (b, x of them, y of the floor under them, v)
    const lands = (i, name, amp, fn, vol) => K.hit(i, (b, x, y, out, v) => { K.play(name, b.L, out ? 0.5 : vol || 1); if (out) return; jolt('h' + i, b.L, amp, { dir }); if (fn) fn(b, v.u.x, v.u.y, v); });
    const feet = (k, times) => times.forEach((s, i) => { if (s > 0) { snd('f' + k + i, s, 'step'); if (wet) W('f' + k + i, s, { x: av.x + (i % 2 ? 26 : -30), fy: av.y + 5, w: 9, h: 8, open: 10, n: 7, life: 0.5 }); } });
    if (id === 'sbShear') {
      const L = L0; feet('a', [T0 + 0.5, T0 + 0.85, T0 + 1.2]); snd('g', L - 0.72, 'reSbGrindS'); snd('g2', L - 0.4, 'reSbShutS');
      lands(0, 'reSbSheetS', 4, (b, x, y) => { K.play('sbSnap', b.L); W('a', b.L, { x: x + dir * 8, fy: y + 1, w: 44, h: 34, lean: 66, sweep: 0.13, high: 0.8, up: 16, hitBehind: who(b) }); });
      kind('arc', L - 0.03, 'reSbArc', { x: S.x + dir * 34, y: S.y + 2, dir, R: 84, a0: -1.25, a1: 1.3, w: 7, life: 3.4, seed: 5 });
    }
    if (id === 'sbSnap') {
      feet('a', [T0 + 0.5, T0 + 0.85, T0 + 1.2]); B.forEach((b, i) => { snd('n' + i, b.L - (i === 2 ? 0.44 : 0.3), i === 2 ? 'reSbShutS' : 'reSbGulpS', i); });
      B.forEach((_, i) => lands(i, 'sbSnap', i === 2 ? 5 : 2, (b, x, y, v) => { const hy = Math.round(((v.art && v.art.hitY) || 22)), big = i === 2; K.play('reSbSquirtS', b.L, big ? 1.4 : 1); for (const s of [-1, 1]) W('q' + i + s, b.L, { x: x + s * (big ? 9 : 6), fy: y + 1, w: big ? 15 : 9, h: big ? 30 : 15, dir: s, lean: big ? 40 : 26, open: big ? 24 : 15, up: hy - (big ? 14 : 6), high: 0.3, life: big ? 0.75 : 0.5, hitBehind: who(b) });
        if (big) { K.play('reSbSlabS', b.L, 0.8); Fx.kind('reSbHole', { x: x - dir * 4, y: y + 3, R: 25, t0: b.L, life: 5, seed: 8 }); Fx.kind('reSbSlabs', { x: x + dir * 6, fy: y, N: 2, R: 17, lift: 13, dir, t0: b.L, life: 1.1, seed: 4, hitBehind: who(b) }); } }));
    }
    if (id === 'sbWheel') {
      const L = L0; feet('a', [T0 + 0.3, T0 + 0.62]); snd('g', L - 0.8, 'reSbGrindS'); snd('w', L - 0.2, 'qxStep');
      lands(0, 'reSbSheetS', 7, (b, x, y) => { K.play('reSbSlabS', b.L, 0.9); W('a', b.L - 0.03, { x: x + dir * 2, fy: y + 1, w: 56, h: 60, lean: 38, sweep: 0.1, high: 1, hitBehind: who(b), life: 0.9 }); Fx.kind('reSbRun', { x, y: y + 2, R: 50, dir: -dir, t0: b.L + 0.2, life: 2.6, seed: 4 }); });
      kind('arc', L - 0.05, 'reSbArc', { x: S.x + dir * 6, y: S.y + 3, dir, R: Math.max(60, Math.abs(tx - S.x) - 2), a0: 1.45, a1: -1.1, w: 6, deep: true, life: 5, seed: 9 });
    }
    if (id === 'sbWheelR') {
      const L = L0; feet('a', [T0 + 0.3, T0 + 0.62]); for (const s of [1.7, 1.15, 0.62]) snd('cr' + s, L - s, 'reSbGrindS'); snd('w', L - 0.12, 'qxStep');
      lands(0, 'reSbSlabS', 7, (b, x, y) => { K.play('reSbSheetS', b.L, 1); Fx.kind('reSbHole', { x: x + dir * 8, y: y + 2, R: 34, t0: b.L, life: 5.5, seed: 11 }); W('c', b.L, { x: x + dir * 9, fy: y, w: 25, h: 82, lean: 18, open: 13, hitBehind: who(b), life: 0.95 }); W('d', b.L + 0.02, { x: x + dir * 4, fy: y + 8, w: 20, h: 13, open: 26, life: 0.5 }); });
    }
    if (id === 'sbBrine') {
      const L = L0, G = [L - 2.35, L - 1.85, L - 1.35], shot = L - 0.42, m = p => sbMouth(Object.assign({}, SB_BASE, p)); G.forEach((T, i) => snd('g' + i, T, 'reSbGulpS', i)); kind('dr', L - 2.6, 'reSbDraw', { follow: av, gulps: G, life: 1.85, hitBehind: u }); snd('b', L - 0.9, 'sbHeave');
      const at0 = (() => { const q = m(SB_POSES.bsThrow || {}); return [u.x + q.x - 10, u.y + q.y + 3]; })();
      K.once('shot', shot, T => { const v = K.tv(B[0]), hy = (v.art && v.art.hitY) || 22, x1 = v.u.x - dir * 6, y1 = v.u.y - hy, f = L - T; K.play('reSbSheetS', T, 0.7); jolt('sh', T, 2.5, { dir: -dir }); Fx.kind('reSbLump', { at: s => { const k = clamp((s - T) / f, 0, 1); return [lerp(at0[0], x1, k), lerp(at0[1], y1, k) - 15 * Math.sin(Math.PI * k)]; }, r: 13, t0: T, life: f + 0.07, seed: 3 }); W('sp', T, { x: at0[0], fy: u.y, w: 9, h: 15, lean: 40, up: u.y - at0[1], n: 9, life: 0.5 }); });
      lands(0, 'reSbSheetS', 4.5, (b, x, y) => { W('a', b.L, { x: x + dir * 10, fy: y + 1, w: 32, h: 54, dir, lean: 34, open: 14, high: -0.4, hitBehind: who(b), life: 0.9 }); W('b', b.L + 0.01, { x: x - dir * 12, fy: y + 2, w: 24, h: 32, dir: -dir, lean: 30, open: 8, high: -0.4, hitBehind: who(b), life: 0.8 }); Fx.kind('reSbRun', { x, y: y + 1, R: 66, dir: -dir, n: 8, t0: b.L + 0.12, life: 3.4, seed: 7 }); });
    }
    if (id === 'sbSpin') {
      const L = L0, on = T0 + 0.85; snd('t', T0 + 0.5, 'reSbShutS'); snd('w', on, 'reSbWhirlS'); kind('wh', on, 'reSbWhirl', { x: u.x, y: u.y + 1, ramp: 2.2, off: L + 0.2, life: L + 2.2 - on }); kind('d1', on, 'reSbDish', { x: u.x, y: u.y, ramp: 2.4, off: L - 0.2, half: -1, life: L + 0.4 - on, hitBehind: u }); kind('d2', on, 'reSbDish', { x: u.x, y: u.y, ramp: 2.4, off: L - 0.2, half: 1, life: L + 0.4 - on });
      kind('tr', L - 0.2, 'reSbTracks', { x0: u.x + dir * 40, x1: tx - dir * 40, y: ty + 3, gap: 9, run: 0.2, life: 3 }); if (t > L - 0.24 && t < L) K.once('spray' + Math.floor((t - L) * 14), t, T => W('t' + Math.floor(T * 14), T, { x: av.x - dir * 26, fy: av.y + 3, w: 16, h: 24, lean: -26, n: 9, life: 0.5 }));
      lands(0, 'reSbSheetS', 7, (b, x, y) => { K.play('sbShellHit', b.L); W('a', b.L - 0.02, { x: x + dir * 14, fy: y + 1, w: 48, h: 46, lean: 104, sweep: 0.08, high: 0.75, hitBehind: who(b), life: 0.95 }); Fx.kind('reSbRun', { x: x + dir * 20, y: y + 2, R: 40, dir, n: 5, t0: b.L + 0.2, life: 2.4, seed: 9 }); });
    }
    if (id === 'sbPlate') {
      snd('sh', T0 + 0.35, 'reSbShutS'); for (let i = 0; i < 3; i++) { const T = T0 + 0.8 + i * 0.27; snd('p' + i, T, 'sbPlates'); snd('k' + i, T + 0.05, 'reSbSlabS', 0.45); jolt('p' + i, T + 0.05, 1.4); kind('po' + i, T, 'reSbPour', { follow: av, w: 60 + 22 * i, h: 62, life: 0.75, seed: 4 + i, hitBehind: null }); } snd('s', T0 + 1.72, 'reSbSlabS'); snd('r', T0 + 2.0, 'sbRoar'); jolt('s', T0 + 1.72, 3); if (wet) for (const s of [-1, 1]) W('s' + s, T0 + 1.72, { x: av.x + s * 52, fy: av.y + 4, w: 20, h: 20, dir: s, lean: 24, life: 0.7 });
      [0.8, 1.72].forEach((s, i) => kind('jt' + i, T0 + s, 'sb2Joint', { x: av.x + 4, y: av.y - 4, h: 52, life: 0.9 }));
    }
    if (id === 'sbTideUp') {
      const T = T0 + 0.42; snd('h', T0 + 0.3, 'sbHeave'); snd('r', T0 + 0.9, 'sbRoar'); snd('g', T0 + 0.5, 'reSbGrindS'); jolt('r', T0 + 1.0, 2.2); for (const s of [-1, 1]) W('u' + s, T, { x: av.x + (s < 0 ? -44 : 46), fy: av.y + 3, w: 26, h: s < 0 ? 58 : 36, dir: s, lean: 26, high: -0.4, life: 1, hitBehind: u }); snd('u', T, 'reSbSheetS', 0.8); kind('po', T + 0.05, 'reSbPour', { follow: av, w: 104, h: 132, life: 1.95 });
    }
    if (id === 'sbTideFall') {
      const C = T0 + a.move.crash, cx = u.x + dir * 62, cy = u.y; snd('r', T0 + 0.6, 'sbRoar'); snd('g', C - 0.5, 'reSbGrindS');
      K.once('cr', C, T => { K.play('sbSlam', T); K.play('reSbSheetS', T, 1.2); K.play('reSbSlabS', T + 0.03); jolt('c', T, 9, { down: true, len: 0.45 }); if (Settings.motion !== 'reduced') V.punch = { t0: T, amp: 0.06, x: cx, y: cy - 24 }; Fx.kind('reSbHole', { x: cx, y: cy + 3, R: 54, t0: T, life: 7, seed: 21 }); for (const s of [-1, 1]) Fx.kind('reSbSlabs', { x: cx + s * 38, fy: cy + (s < 0 ? -2 : 4), N: 2, R: 27, lift: 15, dir: s, t0: T + 0.02, life: 2.4, seed: 12 + s, hitBehind: u });
        W('cl', T, { x: cx - 30, fy: cy + 3, w: 46, h: 98, dir: -1, lean: 40, open: 14, high: 0.4, hitBehind: u, life: 1 }); W('cr', T + 0.02, { x: cx + 48, fy: cy + 5, w: 40, h: 72, dir: 1, lean: 44, high: 0.5, hitBehind: u, life: 0.95 }); });
      B.forEach((b, i) => { const s0 = Math.max(C + 0.08, b.L + b.def.spout), v = K.tv(b); if (!v) return; const hy = (v.art && v.art.hitY) || 22, x0 = cx - 40 + 13 * i, y0 = cy - 52 - 10 * i, x1 = v.u.x - dir * 4, y1 = v.u.y - hy, up = [54, 78, 102][i]; kind('l' + i, s0, 'reSbLump', { at: q => { const k = clamp((q - s0) / (b.L - s0), 0, 1); return [lerp(x0, x1, k), lerp(y0, y1, k * k * 0.6 + k * 0.4) - up * Math.sin(Math.PI * k)]; }, r: 9 + 2 * i, grow: 0.12, life: b.L - s0 + 0.07, seed: i }); snd('d' + i, b.L - 0.34, 'reSbOverS');
        lands(i, 'reSbSheetS', 3 + 1.4 * i, (h, x, y) => { const l = [-44, 40, -18][i] * -dir, big = i === B.length - 1; W('h' + i, h.L, { x: x + Math.sign(l) * 5, fy: y + 1, w: 28 + 5 * i, h: 40 + 11 * i, dir: Math.sign(l), lean: Math.abs(l) * 0.8, open: big ? 30 : 14, high: big ? 0 : 0.4, hitBehind: who(h), life: 0.85 }); Fx.kind('reSbRun', { x, y: y + 2, R: 26 + 8 * i, dir: i % 2 ? dir : -dir, n: 5, t0: h.L + 0.12, life: 2.8, seed: 14 + i }); }); });
    }
    if (id === 'sbPounce') {
      const L = L0, L2 = B[1] && B[1].L; snd('s', T0 + 0.1, 'reSbGrindS'); snd('l', L - 0.3, 'reSbSheetS', 0.6); if (wet) W('slap', L - 0.3, { x: u.x + 8, fy: u.y + 4, w: 40, h: 40, dir: -dir, lean: 18, open: 18, life: 0.9 }); kind('tr', L, 'reSbTracks', { x0: tx - dir * 96, x1: tx - dir * 16, y: ty + 4, gap: 13, run: 0.02, life: 3 });
      lands(0, 'reSbSheetS', 6, (b, x, y) => { K.play('sbShellHit', b.L); W('a', b.L, { x: x + dir * 10, fy: y, w: 38, h: 46, lean: 74, open: 22, sweep: 0.06, high: 0.5, hitBehind: who(b), life: 0.8 }); W('b', b.L + 0.01, { x: x + dir * 2, fy: y + 9, w: 30, h: 11, lean: 62, n: 14, life: 0.5 }); });
      if (B[1]) { snd('h', L2 - 0.26, 'reSbShutS'); lands(1, 'sbSnap', 4, (b, x, y, v) => { const hy = (v.art && v.art.hitY) || 22; K.play('reSbSquirtS', b.L, 1.4); for (const s of [-1, 1]) W('q' + s, b.L, { x: x + s * 9, fy: y + 1, w: 15, h: s === dir ? 34 : 22, dir: s, lean: 38, open: 22, up: hy - 14, high: 0.3, hitBehind: who(b), life: 0.7 }); }); }
    }
    if (id === 'sbPound') {
      feet('a', [T0 + 0.5, T0 + 0.85, T0 + 1.2]); const N = [1, 2, 4], LF = [13, 17, 25], far = tx - dir * 12; B.forEach((b, i) => { if (i < 3) snd('g' + i, b.L - (i === 1 ? 0.3 : 0.55), i === 2 ? 'sbRoar' : 'sbHeave');
        lands(i, i < 3 ? 'reSbSlabS' : 'sbSnap', [4, 4.5, 8.5, 5][i], (h, x, y) => { K.play('sbPound', h.L); if (i < 3) { Fx.kind('reSbSlabs', { x: far + dir * (i ? 6 : 8), fy: y - 1, N: N[i], R: i === 2 ? 30 : 27, lift: LF[i], dir, t0: h.L, life: i === 2 ? 0.8 : 0.9, seed: 5 + i, hitBehind: who(h) }); if (wet && i === 2) W('w', h.L + 0.02, { x: x + dir * 10, fy: y + 7, w: 44, h: 13, lean: 40, n: 16, life: 0.6 }); }
          else { K.play('reSbSlabS', h.L, 0.9); Fx.kind('reSbSlabs', { x: far + dir * 14, fy: y - 1, N: 1, R: 46, lift: 25, dir, split: true, t0: h.L, life: 1.2, seed: 15, hitBehind: who(h) }); W('w3', h.L + 0.02, { x: x + dir * 14, fy: y + 1, w: 24, h: 86, lean: 26, open: 16, hitBehind: who(h), life: 0.95 }); W('w4', h.L + 0.05, { x: x - dir * 14, fy: y + 2, w: 16, h: 48, dir: -dir, lean: 22, open: 12, hitBehind: who(h), life: 0.85 }); } }); if (i < 3) K.once('pf' + i, b.L + 0.05, T => { if (i === 2 || !B[i + 1]) Fx.kind('reSbField', { x: far + dir * 6, y: ty - 1, N: 4, R: 30, lift: 25, dir, t0: T, life: 6, seed: 7 }); }); });
    }
    if (id === 'sbCall') {
      [[1.2, 24, 26], [1.91, 32, 42], [3.3, 44, 66]].forEach(([s, w, h], i) => { const T = T0 + s, x = u.x + dir * (72 + 3 * i); snd('b' + i, T, 'sbPound'); snd('c' + i, T, 'reSbSheetS', 0.55 + 0.25 * i); jolt('b' + i, T, 3 + 2 * i, { down: true }); W('b' + i, T, { x: x + dir * 6, fy: u.y + 3, w, h, lean: 30 + 10 * i, high: 0.4, life: 0.9, hitBehind: i < 2 ? null : u }); if (i === 2) W('b9', T + 0.02, { x: u.x + 30, fy: u.y + 6, w: 26, h: 26, dir: -dir, lean: 26, life: 0.7 }); });
      K.once('swell', T0 + 3.4, T => { const pts = [[T, u.x + dir * 66]].concat(B.map(b => [b.L, V.of(who(b)).x - dir * 10])), last = pts[pts.length - 1][0]; a.sb2Front = sb2Path(pts, 250); Fx.kind('reSbSwell', { front: a.sb2Front, h: 46, endT: last + 0.55, t0: T, life: last + 1 - T }); K.play('sbWave', T); });
      B.forEach((_, i) => lands(i, 'reSbSheetS', 4, (b, x, y) => { W('h' + i, b.L, { x: x + dir * 6, fy: y - 3, w: 26 + 3 * i, h: 40 + 7 * i, lean: 40, open: 12, sweep: 0.05, high: i % 2 ? 0.6 : -0.4, up: 6, hitBehind: who(b), life: 0.8 }); }, 0.9));
    }
    if (id === 'sbEbb') {
      snd('h', T0 + 0.6, 'sbHeave'); snd('r', T0 + 2.1, 'sbRoar'); jolt('r', T0 + 2.1, 3.4, { len: 0.7 }); kind('po', T0 + 0.6, 'reSbPour', { follow: av, w: 100, h: 126, life: 1.7 }); const E = B.length ? B[B.length - 1].L : T0 + 4.9; snd('dr', T0 + 2.4, 'sbDrain'); kind('dr', T0 + 2.4, 'reSbDrain', { life: E + 0.7 - T0 - 2.4 });
      B.forEach((b, i) => { kind('p' + i, b.L - 0.1, 'reSbPull', { x: who(b).x, y: who(b).y, dir: -dir, life: 1.15 }); lands(i, 'reSbSquirtS', 3, (h, x, y) => { K.play('reSbSheetS', h.L, 0.5); W('h' + i, h.L, { x: x - dir * 8, fy: y + 2, w: 19, h: 25, dir: -dir, lean: 60, high: 0.5, n: 12, hitBehind: who(h), life: 0.7 }); }, 1.4); });
      const D = E + 0.62 + Math.max(0, t - V.dispTime(a, t)); K.once('drop', D, T => { K.play('reSbSlabS', T); K.play('sbPound', T); jolt('d', T, 5, { down: true }); Fx.kind('reSbSlabs', { x: av.x - 26, fy: av.y + 4, N: 2, R: 22, lift: 9, dir, t0: T, life: 1.6, seed: 22 }); Fx.kind('sb2Stones', { x: av.x - 34, y: av.y + 3, n: 7, k: 0.5, t0: T, life: 1.1, seed: 345 }); });
    }
    if (id === 'sbDeep2') reSbDeepFx(V, a, t, K, { W, kind, snd, jolt, lands, who, dir });
  };
}
function reSbDeepFx(V, a, t, K, o) {
  const { W, kind, snd, jolt, lands, who, dir } = o, T0 = a.t0, u = a.actor, av = K.av, each = a.blows.map((b, i) => ({ b, i })).filter(r => r.b.def.sb2Each), ri = a.blows.findIndex(b => b.def.sbRide), ride = a.blows[ri], RL = ride ? ride.L : T0 + 7.2, seen = V.dispTime ? 0 : 0; void seen;
  snd('r', T0 + 0.7, 'sbRoar'); jolt('r', T0 + 0.9, 3, { len: 0.6 }); snd('d', T0 + 1.5, 'reSbDeepS'); snd('sl', T0 + 2.7, 'reSbSheetS', 0.8);
  // it lets itself go backward into the water behind it
  W('s1', T0 + 2.85, { x: u.x + 34, fy: u.y + 3, w: 38, h: 44, dir: -dir, lean: 34, high: -0.5, life: 1 }); W('s2', T0 + 3.2, { x: u.x + 6, fy: u.y + 5, w: 44, h: 26, dir, lean: 10, open: 24, life: 0.9 });
  kind('sea', T0 + 1.6, 'reSbSea', { up: T0 + 1.6, swim: [T0 + 3.45, T0 + 5.0], down: (each.length ? each[each.length - 1].b.L : T0 + 5.7) + 0.05, S: each.map(r => ({ L: r.b.L, x: who(r.b).x + 78 })), life: RL + 0.4 - T0 - 1.6 });
  if (!a.sb2Wall && each.length) { const pts = [[T0 + 3.2, AW + 110]].concat(each.map(r => [r.b.L, V.of(who(r.b)).x - 4])), l = pts[pts.length - 1]; pts.push([l[0] + 0.6, l[1] - 160]); a.sb2Wall = sb2Path(pts, 200); }
  each.forEach(({ b, i }) => { const g = who(b); snd('o' + i, b.L - 0.62, 'reSbOverS'); kind('ov' + i, b.L - 0.62, 'reSbOver', { x: g.x, y: g.y - 3, L: b.L, life: 1.2 }); lands(i, 'reSbSheetS', 5, (h, x, y) => { W('h' + i, h.L, { x: x - 2, fy: y + 1, w: 30, h: 44 + 6 * i, dir: i % 2 ? -1 : 1, lean: 34, open: 26, high: 0.4, hitBehind: g, life: 0.85 }); W('l' + i, h.L + 0.02, { x: x, fy: y + 9, w: 26, h: 8, open: 34, n: 12, life: 0.5 }); }); });
  if (!ride) return; const g = who(ride), X = g.x - dir * 4, S = V.strikeAt(a);
  snd('q', RL - 1.45, 'reSbCalmS'); kind('sp', RL - 1.3, 'reSbSpines', { x0: AW + 10, x1: X - dir * 74, y: g.y + 5, life: 0.92 });
  // the water lifts, and then it's all of it, straight up out of the flood
  snd('b', RL - 0.42, 'reSbBreachS'); jolt('b', RL - 0.36, 4, { len: 0.3 }); W('b1', RL - 0.4, { x: S.x + 2, fy: S.y + 3, w: 56, h: 66, open: 30, dir, lean: 6, hitBehind: u, life: 1.1 }); W('b2', RL - 0.36, { x: S.x, fy: S.y + 8, w: 60, h: 17, open: 22, n: 20, life: 0.7 }); kind('po', RL - 0.34, 'reSbPour', { follow: av, w: 112, h: 122, life: 1.7 });
  lands(ri, 'sbSlam', 11, (b, x, y) => { K.play('reSbSheetS', b.L, 1.3); if (Settings.motion !== 'reduced') V.punch = { t0: b.L, amp: 0.07, x, y: y - 24 }; Fx.kind('reSbHole', { x: x + dir * 4, y: y + 3, R: 44, t0: b.L, life: 6, seed: 31 }); W('z1', b.L, { x: x + dir * 22, fy: y + 1, w: 44, h: 82, lean: 66, sweep: 0.05, high: 0.35, hitBehind: g, life: 1 }); W('z2', b.L + 0.01, { x: x + dir * 4, fy: y + 9, w: 46, h: 14, open: 40, lean: 24, n: 18, life: 0.6 }); }, 1);
}
// ---------------------------------------------------------------- where it is while it's under
{
  const st0 = ART.shellbeast.state;
  ART.shellbeast.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a); const m = a && a.actor === v.u ? a : null; if (!m || m.id !== 'sbDeep2') return; const s = t - m.t0, r = m.blows.find(b => b.def.sbRide), L = r ? r.L - m.t0 : 7.2;
    if (s > 2.7 && s < L - 0.44) { const k = clamp((s - 2.7) / 0.75, 0, 1); v.x += Math.round(26 * k * k); v.lift = (v.lift || 0) + Math.round(96 * k * k); v.clipY = v.y + 3; v.shK = 1 - k; if (k >= 1) v.alpha = 0; }
    else if (r && s >= L - 0.44 && s < L) { const S = View.strikeAt(m), k = clamp((s - L + 0.4) / 0.27, 0, 1); v.x = S.x; v.y = S.y; v.lift = Math.round(118 * (1 - (1 - (1 - k) ** 2))); v.clipY = v.y + 4; v.shK = k; if (s < L - 0.4) v.alpha = 0; }
  };
}
// ---------------------------------------------------------------- the camera: all of it, or it isn't big
Object.assign(ART.shellbeast, { wide: 112 });
Object.defineProperty(ART.shellbeast, 'camTall', { configurable: true, enumerable: true, get() { const F = typeof View !== 'undefined' && View.F, u = F && F.units.find(w => w.kind === 'shellbeast'); return u && (u.stance || (F.act && F.act.actor === u && (F.act.id === 'sbTideUp' || F.act.id === 'sbEbb'))) ? 176 : 0; } });
{
  const cc = ART.shellbeast.cineCam, AWAY = { sbBrine: 0, sbPlate: 0, sbCall: 1, sbEbb: 2, sbTideUp: 2, sbTideFall: 2, sbDeep2: 3, sbSpin: 0 };
  ART.shellbeast.cineCam = function (V, a, t, c) {
    if (!(a.id in AWAY)) return cc ? cc.call(this, V, a, t, c) : null; const u = a.actor, hs = V.F.units.filter(w => w.side === 'hero' && !w.gone).map(w => w.x), lo = Math.min(...hs) - 34, hi = u.x + 118, k = AWAY[a.id], s = t - a.t0;
    if (k === 3) { const r = a.blows.find(b => b.def.sbRide), L = r ? r.L - a.t0 : 7.2; if (r && s > L - 1.35) { const g = r.tgt || a.target, S = V.strikeAt(a); return sfkFrame(V, a, t, c, Math.min(g.x, S.x) - 60, Math.max(g.x, S.x) + (s < L - 0.45 ? 210 : 120), { z: 1.5, up: s < L - 0.45 ? 44 : 60, y: g.y, ease: 3.4, stay: 0.9 }); } return sfkFrame(V, a, t, c, s < 1.5 ? lo : 0, s < 1.5 ? hi : AW, { z: 1.4, up: s < 1.5 ? 64 : 96, ease: 2.6, stay: 0.9 }); }
    return sfkFrame(V, a, t, c, lo, hi, { z: 1.5, up: k === 2 ? 78 : k === 1 ? 52 : 50, ease: 4, stay: k === 2 ? 1.2 : 0.6 });
  };
}
// ---------------------------------------------------------------- standing by
// its throat works: three slow gulps and a rumble you can see in the wet; now and then it heaves its plates up and shakes the sea off them
FX_KINDS.reSbShed = (q, e, u, dt) => { const W = RESB_W; for (let i = 0; i < 44; i++) { const h = j => reSbH(i, j, e.seed || 3), w = 0.34 * h(1), s = dt - w; if (s < 0) continue; const sg = Math.floor(w / 0.085) % 2 ? 1 : -1, x = e.x + (h(2) - 0.5) * 78 + sg * (50 + 90 * h(3)) * s, y = e.y - 34 - 26 * h(4) - (60 + 70 * h(5)) * s + 330 * s * s; if (y > e.y + 6) continue; q.fillStyle = W[h(6) > 0.7 ? 5 : h(6) > 0.3 ? 4 : 3]; q.fillRect(Math.round(x), Math.round(y), h(7) > 0.6 ? 2 : 1, h(7) > 0.3 ? 2 : 1); } };
{
  const A = ART.shellbeast, id0 = A.idle, st0 = A.state, RUM = 7.9, SHK = 13.1, at = (t, id) => Math.floor(t * 30) / 30 + id * 1.3 + 4;
  const calm = p => !(typeof sb2Lies === 'function' && sb2Lies(p)) && !(p.rear > 14);
  A.idle = function (p, t, id, ctx) {
    id0.call(this, p, t, id, ctx); if (!calm(p) || (ctx && ctx.stance && ctx.stance !== 'idle')) return; const q = at(t, id), r = q % RUM, s = q % SHK;
    if (r < 2.4) { const e = bump(r, 1.2, 1.2), g = Math.max(0, Math.sin(r * 7.9)); p.sac = Math.max(p.sac || 0, e * (0.25 + 0.5 * g)); p.head += 5 * e - 3 * e * g; p.jaw = Math.max(0.05, p.jaw * (1 - 0.7 * e)); }
    if (s < 1.35) { const up = smooth(clamp(s / 0.45, 0, 1)) * (1 - smooth(clamp((s - 0.95) / 0.4, 0, 1))), k = clamp((s - 0.45) / 0.08, 0, 1) * (1 - smooth(clamp((s - 0.8) / 0.3, 0, 1))), z = Math.sin((s - 0.45) * 37); p.flare = Math.max(p.flare || 0, 0.42 * up); p.crouch += 4 * up; p.head -= 6 * up; p.roll = (p.roll || 0) + 3.2 * k * z; p.hyaw += 9 * k * Math.sin((s - 0.5) * 37); p.tsw += 16 * k * z; }
  };
  A.state = function (v, p, t, a) {
    if (st0) st0.call(this, v, p, t, a); const u = v.u; if (a || !u || u.stance || u.dead || !calm(p)) return;
    const n = Math.floor((at(t, u.id) - 0.5) / SHK); if (v.reShed === undefined) { v.reShed = n; return; } if (n !== v.reShed) { v.reShed = n; if (View.F) Fx.kind('reSbShed', { x: v.x, y: v.y, life: 1.1, seed: n }); }
  };
}
