'use strict';
// AREAS 1 TO 3, AGAIN: the Stranger, first fight (area 1, act 3; docs/plan/90-areas-1-to-3-again.md). Loaded last. He's drawn as he was: he's good. A kind old man who's sure
// he's helping. He never strikes in anger, he gathers, guides, puts away. What was wrong: eight of his thirteen moves ended in the whole picture turned negative with a white star
// in it, and glass spheres and rings on the floor round whoever was hit. The negative belongs to What the Light Keeps, and only to that.
// What his light is made of now: lantern light that's always cut by something, the tracery of a window, a page, a person; then incense and wax. The Vigil stays the best thing he
// does; everything else is measured against how calm it is. Left as they were: the Vigil, What the Light Keeps, All Souls.
const RESU_I = ['#17121f', '#2c2436', '#4f4252', '#7f6d6e', '#b59f86'], RESU_W = ['#241407', '#5e3c1c', '#9c713c', '#cfa868', '#efd7a2', '#fff6dc'], RESU_P = ['#2f1c0c', '#6b4a22', '#a47d42', '#cfb074', '#efdcac'];
const reSuH = (i, j, s) => hash2(i, j, s), reSuN = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v); };
const reSuDot = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const reSuK = (t, a, b) => smooth(clamp((t - a) / Math.max(1e-4, b - a), 0, 1));

// ---------------------------------------------------------------- incense
// a broad streak of it: it comes with the lantern from one side, folds round behind them and curls back over; open toward us, embers in its lower edge     { x, fy, s: which way the lantern was going, k: how heavy, life }
FX_KINDS.reSuStreak = EnPaint.wrap((q, e, u, dt) => {
  const s = e.s, k = e.k || 1, sd = (e.seed || 1) + 11, T = RESU_I, gone = clamp((u - 0.3) / 0.7, 0, 1), P = [[-88, -7, 4], [-50, -13, 13], [-14, -22, 20], [19, -38, 22], [38, -59, 17], [29, -80, 11], [6, -86, 5]], pts = []; let L = 0;
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 8; j++) { const f = j / 8, h = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f * f * f), x = e.x + s * h(0) * k + s * 7 * u, y = e.fy + h(1) * k - 9 * u * u, w = h(2) * k * (1 + 0.45 * u); if (pts.length) L += Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]); pts.push([x, y, w, L]); } }
  const A = clamp((dt - 0.16) / 0.5, 0, 1) * 0.55, B = clamp((dt + 0.035) / 0.15, 0, 1); let i = 1;
  for (let l = L * A; l < L * B; l += 0.75) { while (i < pts.length - 1 && pts[i][3] < l) i++; const a = pts[i - 1], b = pts[i], f = clamp((l - a[3]) / Math.max(0.01, b[3] - a[3]), 0, 1), dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, cx = lerp(a[0], b[0], f), cy = lerp(a[1], b[1], f), g = l / L, w = lerp(a[2], b[2], f) * Math.min(1, (g - A) * 9 + 0.15) * Math.min(1, (B - g) * 11 + 0.2), up = ny < 0 ? 1 : -1;
    for (let v = -w; v <= w; v += 0.75) { const V = v / Math.max(0.5, w) * up, st = reSuN(l * 0.045 - dt * 2.2, V * 2.6 + 3 + 0.8 * Math.sin(l * 0.05), sd), fine = reSuN(l * 0.16 - dt * 5, V * 7 + 9, sd + 1), edge = 1 - Math.abs(V); if (edge * 1.7 + st * 0.75 - gone * 1.9 < 0.42 + 0.35 * fine) continue; const lit = 0.5 + 0.62 * V + (st - 0.5) * 1.5 + (fine - 0.5) * 0.7; fxPx(q, Math.round(cx + nx * v), Math.round(cy + ny * v), T[lit > 1.06 ? 4 : lit > 0.62 ? 3 : lit > 0.12 ? 2 : 1]); } }
  for (let j = 0; j < 16 * k; j++) { const h = z => reSuH(j, z, sd + 3), g = 0.12 + 0.62 * h(1); if (g > B || h(5) < u * 1.2 - 0.1) continue; const p = pts[Math.min(pts.length - 1, Math.floor(g * pts.length))], z = dt * (7 + 12 * h(2)), x = p[0] + s * (3 + 10 * h(3)) * dt, y = p[1] + p[2] * (0.55 + 0.4 * h(4)) + z; if ((Math.floor(dt * 13) + j) % 5 === 0) continue; reSuDot(q, x, y, h(6) > 0.6 ? '#ffd28a' : '#e8863a', h(6) > 0.75 ? 2 : 1, 1); }
});
// what of it stays, low over the floor, moving slowly     { x, fy, w, h, life }
FX_KINDS.reSuHaze = (q, e, u, dt) => { const k = Math.min(1, dt / 0.7) * (1 - clamp((u - 0.55) / 0.45, 0, 1)), sd = (e.seed || 1) + 21; if (k <= 0.02) return; for (let j = 0; j < e.h; j++) { const y = Math.round(e.fy - j), v = 1 - Math.abs(j / e.h * 2 - 1); let x0 = null; for (let i = -e.w; i <= e.w; i++) { const d = 1 - Math.abs(i) / e.w, n = reSuN((i + dt * 9) * 0.05, j * 0.36, sd) * 0.7 + reSuN((i - dt * 5) * 0.13, j * 0.8, sd + 1) * 0.3, on = n * k * (0.45 + 0.55 * v) * Math.min(1, d * 2.2) > 0.34 && ((i + j) & 1 || n > 0.66); if (on && x0 == null) x0 = i; if ((!on || i === e.w) && x0 != null) { q.fillStyle = RESU_I[n > 0.62 && j > e.h * 0.5 ? 3 : 2]; q.fillRect(Math.round(e.x + x0), y, Math.max(1, i - x0), 1); x0 = null; } } } };
// it stands up behind them like a slow wave and goes over: his song, seen in the smoke     { x, fy, h, dir, C: the color of the window that shows in its crest, life }
FX_KINDS.reSuWave = (q, e, u, dt, t) => {
  if (!e.A) { const d = e.dir, H = e.h, sd = e.seed || 1, r = (i, j) => reSuH(i, j, sd + 31), L = [], M = []; for (let i = 0; i < 9; i++) { const f = i / 8; L.push([-d * (H * 0.62) * (1 - f) + d * H * 0.05 * f, -H * 0.86 * Math.pow(f, 0.8), H * (0.3 - 0.13 * f) * (0.9 + 0.25 * r(i, 1)), 0.05 * f, d * 16 * f, -4 * f]); } for (let i = 0; i < 4; i++) L.push([-d * H * (0.25 + 0.2 * i), -H * 0.12, H * (0.2 + 0.04 * r(i, 2)), 0.02 * i, d * 10, 0]);
    for (let i = 0; i < 7; i++) { const a = -1.75 + i * 0.42, R = H * 0.24; M.push([d * (H * 0.16 + Math.cos(a) * R * 1.05), -H * 0.86 + Math.sin(a) * R * 0.95 + R * 0.3, H * (0.125 - 0.011 * i), 0.07 + 0.022 * i, d * 24, 5 + 3 * i]); }
    const base = { x: e.x, y: e.y, fy: e.fy, t0: e.t0, life: e.life, grow: 0.11, thin: 0.3 }; e.A = Object.assign({ L, T: RESU_I, lit: -0.2 * d, seed: sd }, base); e.B = Object.assign({ L: M, T: [RESU_I[1], RESU_I[2], e.C[2], e.C[1], e.C[0]], lit: 0.5 * d, seed: sd + 5 }, base, { thin: 0.24 }); }
  FX_KINDS.reBillow(q, e.A, u, dt, t); FX_KINDS.reBillow(q, e.B, u, dt, t);
};

// ---------------------------------------------------------------- light
// a crack in the tiles, and light standing up out of it like a sheet of paper, leaning     { x0, x1: from where to where, fy, h, lean, life }
FX_FLOOR.add('reSuCrack');
const reSuJag = (e, f, sd) => (reSuN(f * 11, 1, sd) - 0.5) * 9 * Math.min(1, f * 5) + (reSuN(f * 34, 2, sd) - 0.5) * 3;
FX_KINDS.reSuCrack = (q, e, u, dt) => { const L = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0), run = clamp(dt / 0.12, 0, 1), sd = (e.seed || 1) + 41, hot = 1 - clamp((dt - 0.35) / 0.9, 0, 1), gone = bxFade(u, 0.7), T = e.T || (e.T = RE_G()); for (let i = 0; i < L * run; i++) { const f = i / L, x = Math.round(e.x0 + d * i), y = Math.round(e.fy + reSuJag(e, f, sd)), w = Math.max(1, Math.round(3.4 * (1 - f) + 0.6 + reSuN(i * 0.3, 7, sd))); if (reSuH(i, 3, sd) < gone) continue; q.fillStyle = T[0]; q.fillRect(x, y - (w >> 1), 1, w + 1); if (hot > reSuH(i, 5, sd) * 0.9) { q.fillStyle = hot > 0.6 ? '#f2cf86' : '#b98038'; q.fillRect(x, y, 1, Math.max(1, w - 2)); } q.fillStyle = T[3]; q.fillRect(x, y + (w >> 1) + 1, 1, 1); if (reSuH(i, 6, sd) > 0.955) { const l = 4 + 8 * reSuH(i, 7, sd), s = reSuH(i, 8, sd) > 0.5 ? 1 : -1; for (let j = 1; j < l; j++) { q.fillStyle = T[0]; q.fillRect(x + Math.round(d * j * 0.8), y + s * Math.round(j * 0.5) + (s > 0 ? w >> 1 : 0), 1, 1); } } } };
// (light, not fire: straight up in thin upright lines, thinning out evenly toward the top, folded like a curtain; it only burns bright in the crack itself)
const RESU_B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
FX_KINDS.reSuSheet = EnPaint.wrap((q, e, u, dt) => {
  const L = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0), sd = (e.seed || 1) + 41, gone = clamp((u - 0.3) / 0.7, 0, 1), G = ['#ffe8ac', '#d3a456', '#a57a3e', '#735636', '#4a3a30'];
  for (let i = 0; i < L; i++) { const f = i / L, s = dt - 0.13 * f; if (s <= 0) continue; const x = e.x0 + d * i, y0 = e.fy + reSuJag(e, f, sd), env = Math.min(1, f * 9) * (1 - 0.45 * f) * Math.min(1, (1 - f) * 7), line = reSuH(i, 14, sd), H = e.h * env * (0.82 + 0.3 * reSuN(i * 0.05, 11, sd)) * (0.8 + 0.3 * line) * bxPop(s, 0.07), n = Math.round(H), fold = 0.5 + 0.5 * Math.sin(i * 0.17 + 2.2 * reSuN(i * 0.05, 3, sd) + dt * 1.3), thin = line > 0.72 ? 0.5 : 1;
    for (let j = 0; j < n; j++) { const g = j / Math.max(1, n), X = Math.round(x + d * (e.lean || 14) * g), Y = Math.round(y0 - j), den = (1.12 - g) * (0.62 + 0.5 * fold) * thin * (1 - gone * (0.7 + 0.6 * g)); if (j > 1 && den < (RESU_B4[(Y & 3) * 4 + (X & 3)] + 0.5) / 16) continue; if (j < 2 && gone > line) continue; const c = g * 1.25 + (0.55 - fold) * 0.9 + gone * 0.5; fxPx(q, X, Y, G[j < 2 ? 0 : c < 0.16 ? 1 : c < 0.6 ? 2 : c < 1.02 ? 3 : 4]); } }
});
// the window, thrown down on the floor: it comes sliding from the foot of the wall, blurred, and stands sharp when it's on them. Stone bars and all     { wx, x, fy, C: the harm's three colors, L, dir, life }
const RESU_GOLD = ['#ffe6a4', '#d9a240', '#7a5018'];
const reSuAt = (e, t) => { const k = smooth(clamp((t - e.t0) / (e.L - 0.03 - e.t0), 0, 1)); return { k, x: lerp(e.wx + 14, e.x, k), y: lerp(206, e.fy, k) }; };
FX_FLOOR.add('reSuRose');
FX_KINDS.reSuRose = (q, e, u, dt, t) => {
  const A = reSuAt(e, t), W = 45, H = 40, sh = e.dir * -26, sd = 53, bl = Math.pow(1 - A.k, 1.3), after = t - e.L, g = clamp((after - 0.35) / (e.t0 + e.life - e.L - 0.35), 0, 1), on = reSuK(t, e.t0, e.t0 + 0.25), hit = after > 0 ? Math.exp(-after * 5) : 0;
  for (let j = 0; j < H; j++) { const b = j / H; let run = null, col = null; const y = Math.round(A.y + (b - 0.5) * H), x0 = A.x + (b - 0.42) * sh; for (let i = -W; i <= W + 1; i++) { const a0 = i / W; let c = null; if (i <= W) { const n = bl > 0.02 ? (reSuN((i + 90) * 0.12, j * 0.2, sd) - 0.5) * bl * 0.9 : 0, a = a0 + n, B = b + n * 0.6, dd = Math.max(Math.abs(a0), Math.abs(b - 0.5) * 2);
        // the arch: straight sides, pointed at the end toward us
        const lim = B < 0.52 ? 0.96 : 0.96 * Math.sqrt(Math.max(0, 1 - ((B - 0.52) / 0.5) ** 1.7)), in_ = Math.abs(a) < lim; if (in_ && dd < 1.02 - g * 1.1 + 0.18 * (reSuH(i, j, sd) - 0.5)) { const ra = a / 0.36, rb = (B - 0.66) / 0.2, rr = Math.hypot(ra, rb), an = Math.atan2(rb, ra), bar = 0.05; let stone = lim - Math.abs(a) < 0.055 || (B < 0.5 && Math.abs(Math.abs(a) - 0.33) < bar) || (B < 0.5 && Math.abs(B - 0.24) < 0.03) || (B >= 0.44 && B < 0.5) || (rr > 0.88 && rr < 1.12) || (rr <= 0.88 && rr > 0.26 && Math.abs(((an / TAU * 6 + 6) % 1) - 0.5) < 0.09 / rr); if (bl > 0.45) stone = stone && reSuH(i, j, 3) > bl; const pane = rr <= 0.88 ? 40 + (rr < 0.26 ? 9 : Math.floor((an / TAU * 6 + 6.5) % 6)) : Math.floor((a + 1) / 0.66) + 3 * Math.floor(B / 0.24), gold = rr < 0.26 || (rr <= 0.88 ? pane % 2 : reSuH(pane, 5, sd) > 0.62), Q = gold ? RESU_GOLD : e.C, li = 0.55 * reSuH(pane, 6, sd) + 0.35 * (1 - dd) + hit * 0.7; if (!stone && ((i + j) & 1 ? on * (1 - bl * 0.45) > 0.55 : on * (1 - bl * 0.75) > 0.3)) c = Q[li > 0.86 ? 0 : li > 0.3 ? 1 : 2]; } }
      if (c !== col) { if (col) { q.fillStyle = col; q.fillRect(Math.round(x0 + run), y, i - run, 1); } run = i; col = c; } } }
};
// ... and the light on its way there: three beams, one for each light of the window
FX_KINDS.reSuBeams = (q, e, u, dt, t) => {
  const A = reSuAt(e, t), after = t - e.L, k = reSuK(t, e.t0, e.t0 + 0.3) * (1 - clamp((after - 0.12) / 0.5, 0, 1)), sharp = Math.pow(A.k, 2.5), hit = after >= 0 && after < 0.14; if (k <= 0.03) return; const y0 = 122, y1 = A.y - 6;
  for (let m = -1; m <= 1; m++) for (let y = y0; y < y1; y++) { const s = (y - y0) / (y1 - y0), cx = lerp(e.wx + m * 11, A.x + m * 29 + e.dir * 8, s), w = lerp(4.2, 11.5, s) * (0.86 + 0.14 * sharp), X0 = Math.round(cx - w), X1 = Math.round(cx + w), Q = m ? e.C : RESU_GOLD, th = k * (0.18 + 0.3 * s + 0.16 * sharp + (hit ? 0.22 : 0)); for (let x = X0; x <= X1; x++) { const ed = Math.min(x - X0, X1 - x), n = reSuN(x * 0.2 - y * 0.03, y * 0.03 + t * 0.4, 61 + m), f = th * (0.7 + 0.6 * n) * (ed < 2 ? 0.55 + 0.6 * sharp : 1), B4 = ((x & 1) * 2 + (y & 1) * 3) % 4 / 4 + 0.12; if (f < B4) continue; q.fillStyle = Q[ed === 0 && sharp > 0.7 ? 1 : f > 0.62 ? 1 : 2]; q.fillRect(x, y, 1, 1); } }
};
// a page of light, written on: it swings round behind them from one side, closes, and burns away from its edge     { x, fy, s: which side it's bound on, L, life }
FX_KINDS.reSuPage = EnPaint.wrap((q, e, u, dt, t) => {
  const s = e.s, W = 54, H = 62, sd = (e.seed || 1) + 71, k = clamp((t - e.t0) / (e.L - e.t0), 0, 1), th = Math.PI * (1.02 - (k * k) * 1.0), bow = Math.sin(th) * 9 + (t > e.L ? 3 * Math.exp(-(t - e.L) * 14) * Math.sin((t - e.L) * 40) : 0), g = clamp((t - e.L - 0.1) / (e.t0 + e.life - e.L - 0.1), 0, 1), hx = e.x + s * 27, X1 = -s * Math.cos(th) * W, n = Math.max(2, Math.ceil(Math.abs(X1))), T = RESU_P; let last = null;
  for (let i = 0; i <= n; i++) { const f = i / n, x = Math.round(hx + X1 * f), far = Math.sin(th) * f, top = e.fy - 7 - H * (1 - 0.13 * far) - bow * Math.sin(Math.PI * f) * 0.8, bot = e.fy - 5 - 4 * far - bow * Math.sin(Math.PI * f) * 0.5, h = bot - top; if (x === last) continue; last = x; const sheen = 0.52 + 0.34 * Math.sin(Math.PI * (f * 0.9 + 0.08)) - 0.36 * Math.sin(th) + (f > 0.93 ? 0.3 : 0) - (f < 0.07 ? 0.34 : 0);
    for (let j = 0; j < h; j++) { const v = j / h, bn = (1 - f) * 0.62 + v * 0.5 + (reSuN(f * 9, v * 11, sd) - 0.5) * 0.46, d = bn - g * 1.45 + 0.12; if (g > 0 && d < 0) continue; let c = sheen + (reSuN(f * 24, v * 30, sd + 2) - 0.5) * 0.22; const line = Math.floor(v * 11), lv = v * 11 - line, word = reSuN(f * 15 + line * 7.3, line, sd + 4) > 0.36, ink = line > 0 && line < 10 && lv > 0.36 && lv < 0.72 && f > (line < 4 ? 0.36 : 0.13) && f < (line % 3 === 2 ? 0.66 : 0.88) && word, cap = f > 0.13 && f < 0.3 && v > 0.1 && v < 0.35, frame = cap && (f < 0.155 || f > 0.275 || v < 0.13 || v > 0.32 || Math.abs((f - 0.215) * 9 + (v - 0.225) * 3) < 0.22 || Math.abs((f - 0.215) * 9 - (v - 0.225) * 3) < 0.22); fxPx(q, x, Math.round(top + j), g > 0 && d < 0.05 ? '#fff0b8' : g > 0 && d < 0.11 ? '#e27a28' : g > 0 && d < 0.17 ? '#1f0f08' : ink ? T[0] : cap ? (frame ? '#7a2a1c' : '#c9923c') : T[c > 1.0 ? 4 : c > 0.66 ? 3 : c > 0.34 ? 2 : 1]); } }
  if (g > 0) for (let i = 0; i < 9; i++) { const h = j => reSuH(i, j, sd + 7), z = dt - 0.5 * h(1) - (e.L - e.t0) - 0.1; if (z < 0 || z > 0.6) continue; reSuDot(q, e.x + (h(2) - 0.5) * 50 + Math.sin(z * 9 + i) * 4, e.fy - 14 - 40 * h(3) - 46 * z, z < 0.18 ? '#ffb65a' : '#3a2a22', 2, 1); }
});
// every candle in the hall leans toward one of them     { B: [[when, x]...], life }
FX_FLOOR.add('reSuLean');
FX_KINDS.reSuLean = (q, e, u, dt, t) => { const C = Stage.field === 'abbey' && FIELDS.abbey.candles; if (!C) return; C.forEach(([x, y], i) => { let k = 0, sx = 0; e.B.forEach(([T, X]) => { const v = reSuK(t, T - 0.42 + 0.05 * reSuH(i, 1, 5), T - 0.04) * (1 - reSuK(t, T + 0.06, T + 0.3 + 0.3 * reSuH(i, 2, 5))); if (v > k) { k = v; sx = Math.sign(X - x) || 1; } }); if (k < 0.08) return; const n = Math.round(2 + 6 * k); for (let j = 0; j < n; j++) { const f = j / n; reSuDot(q, x + sx * Math.round(j * (0.35 + 0.65 * k)), y - 1 - Math.round((n - j * 0.2) * 0.4 * f * (1 - k * 0.6)), f < 0.35 ? '#fff4d0' : f < 0.75 ? '#ffc868' : '#d87a2c', 1, f < 0.4 ? 2 : 1); } }); };
// a line burnt into the air behind them: tight at first, then it sags, drips and goes out from its ends     { x, y, ang, len, fy, life }
FX_KINDS.reSuSear = EnPaint.wrap((q, e, u, dt) => {
  const ca = Math.cos(e.ang), sa = Math.sin(e.ang), sd = (e.seed || 1) + 81, S = 34 * Math.pow(clamp((dt - 0.1) / Math.max(0.2, e.life - 0.1), 0, 1), 1.25), run = clamp((dt + 0.02) / 0.05, 0, 1), G = ['#fff7da', '#ffd882', '#e79c3a', '#9c5a1e', '#4a2610'], n = Math.ceil(e.len * 1.5), at = f => { const w = (reSuN(f * 7, 2, sd) - 0.5) * 6, l = (f - 0.5) * e.len; return [e.x + ca * l - sa * w * 0.6, e.y + sa * l + ca * w * 0.6 + S * Math.pow(4 * f * (1 - f), 0.8) * (0.75 + 0.5 * reSuN(f * 5, 4, sd))]; };
  for (let i = 0; i <= n * run; i++) { const f = i / n, m = 1 - Math.abs(f - 0.5) * 2, heat = 1.18 - u * 1.25 - (1 - m) * 0.42 * (0.3 + u) + (reSuN(f * 12, dt * 4, sd) - 0.5) * 0.22; if (heat < 0.06) continue; const [x, y] = at(f), w = (0.8 + 3 * Math.pow(m, 0.6)) * (0.7 + 0.6 * reSuN(f * 16, 6, sd)) * (0.55 + 0.45 * Math.min(1, heat)); for (let v = -w; v <= w; v += 0.8) { const h = heat - Math.abs(v) / (w + 0.6) * 0.5 - (v > 0 ? 0.08 : 0); fxPx(q, Math.round(x - sa * v * 0.5), Math.round(y + v), G[h > 0.86 ? 0 : h > 0.62 ? 1 : h > 0.38 ? 2 : h > 0.16 ? 3 : 4]); } }
  for (let i = 0; i < 9; i++) { const h = j => reSuH(i, j, sd + 9), f = 0.12 + 0.76 * (i + h(1) * 0.8) / 9, t0 = 0.13 + 0.34 * h(2), s = dt - t0; if (s < 0) continue; const [x, y] = at(f), hang = 0.1 + 0.08 * h(3); if (s < hang) { reSuDot(q, x, y + 2, G[1], 2, Math.round(2 + 7 * s / hang)); continue; } const z = s - hang, Y = y + 8 + 40 * z + 330 * z * z; if (Y < e.fy + 3 * h(4)) { reSuDot(q, x, Y - 5, G[2], 1, 4); reSuDot(q, x, Y - 1, G[z < 0.16 ? 0 : 1], 2, 3); } else if (u < 0.92) { const c = clamp(1 - (s - hang) * 1.3, 0, 1); reSuDot(q, x - 2, e.fy + 3 * h(4), G[c > 0.5 ? 1 : c > 0.2 ? 3 : 4], 5, 1); reSuDot(q, x - 1, e.fy + 3 * h(4) - 1, G[c > 0.5 ? 0 : c > 0.2 ? 2 : 4], 3, 1); } }
});

// ---------------------------------------------------------------- wax
// a body of it out of lumps [x, y, r], run together
function reSuGoo(q, B, R, dim) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of B) { x0 = Math.min(x0, b[0] - b[2] * 1.5); x1 = Math.max(x1, b[0] + b[2] * 1.5); y0 = Math.min(y0, b[1] - b[2] * 1.5); y1 = Math.max(y1, b[1] + b[2] * 1.5); } for (let y = Math.floor(y0); y <= y1; y++) { const N = B.filter(b => Math.abs(y - b[1]) < b[2] * 1.6); if (!N.length) continue; for (let x = Math.floor(x0); x <= x1; x++) { let F = 0, gx = 0, gy = 0; for (const b of N) { const X = (x - b[0]) / b[2], Y = (y - b[1]) / b[2], d = X * X + Y * Y; if (d > 2.5) continue; const z = 1 - d / 2.5, w = z * z; F += w; gx += X * w; gy += Y * w; } if (F < 0.36) continue; const l = -(gx * 0.55 + gy) / F - (dim || 0), c = F < 0.45 ? 0 : l > 0.7 ? 4 : l > 0.18 ? 3 : l > -0.34 ? 2 : 1; reSuDot(q, x, y, R[c]); } } }
// the lantern tips over, and what's in it comes out: one heavy slanting fall of it behind them, that sets at the foot with a flame on top     { x, fy, s: which side the lantern's on, L, life, seed }
const reSuTip = (e, t) => { const down = clamp((t - e.t0) / (e.L - 0.3 - e.t0), 0, 1), up = reSuK(t, e.L + 0.55, e.L + 1.7), y = lerp(lerp(-20, e.fy - 84, 1 - Math.pow(1 - down, 2.2)), -30, up * up), sw = Math.sin((t - e.t0) * 3.1 + e.seed) * 3 * (1 - down * 0.7); return { x: e.x + e.s * 21 + sw, y, tilt: e.s * (reSuK(t, e.L - 0.3, e.L - 0.08) * 1.5 - reSuK(t, e.L + 0.4, e.L + 0.7) * 1.5) }; };
FX_KINDS.reSuWax = EnPaint.wrap((q, e, u, dt, t) => {
  const s = t - e.L, m = reSuTip(e, e.L), mx = m.x - e.s * 7, my = m.y + 3, fx = e.x - e.s * 5, fy = e.fy - 3, sd = (e.seed || 1) + 91, head = clamp((s + 0.13) / 0.13, 0, 1), tail = clamp((s - 0.3) / 0.22, 0, 1), set = clamp((s - 0.5) / 1.1, 0, 1), sink = bxFade(u, 0.86), B = []; if (sink >= 1) return;
  const P = f => [lerp(mx, fx, Math.pow(f, 0.72)), lerp(my, fy, f * f * 0.72 + f * 0.28)]; if (head > 0 && tail < 1) for (let i = 0; i <= 15; i++) { const f = i / 15; if (f > head * head || f < tail * tail) continue; const p = P(f); B.push([p[0] + (reSuN(i * 0.7 - t * 9, 1, sd) - 0.5) * 3, p[1], (5.2 + 2.6 * f + 1.8 * reSuN(i * 0.8 - t * 11, 3, sd)) * (1 - 0.55 * tail)]); }
  if (s > 0) { const g = 1 - Math.exp(-s * 9), W = 25, n = 9; for (let i = 0; i < n; i++) { const h = j => reSuH(i, j, sd), f = i / (n - 1) * 2 - 1, up = (1 - f * f) * 15 * g * (0.75 + 0.4 * h(1)); B.push([fx + f * W * g + (h(2) - 0.5) * 3, e.fy - 2 - up * 0.45, 4.4 + up * 0.42]); if (up > 6) B.push([fx + f * W * 0.55 * g, e.fy - up * 0.95, 4.2]); } for (let i = 0; i < 6; i++) { const h = j => reSuH(i, j, sd + 5), a = (h(1) - 0.5) * 110, z = Math.min(s, 0.5), x = fx + a * z, y = e.fy - (70 + 60 * h(2)) * z + 330 * z * z; B.push([x, Math.min(e.fy + 2, y), 1.6 + 1.2 * h(3)]); } }
  if (B.length) reSuGoo(q, B.map(b => [b[0], b[1] + 14 * sink, b[2] * (1 - 0.4 * sink)]), RESU_W, 0.3 * set);
  if (s > 0.35 && sink < 0.2) { const y = e.fy - 19; faFlame(q, Math.round(fx), y, t, e.seed); if (s < 0.8) reSuDot(q, fx, y - 4, '#ffe2a0', 1, 2); }
});
// that lantern on its cord
FX_KINDS.reSuLamp = (q, e, u, dt, t) => { const m = reSuTip(e, t), a = m.tilt, c = Math.cos(a), s = Math.sin(a), x = Math.round(m.x), y = Math.round(m.y); q.fillStyle = '#4a4552'; for (let j = y - 12; j > -20; j--) q.fillRect(x + Math.round(Math.sin(j * 0.05 + t * 2) * (y - j) * 0.02), j, 1, 1); const V = (i, j) => [x + c * i - s * j, y - 2 + s * i + c * j], T = VG_PAPER; for (let j = -10; j <= 10; j += 0.8) { const w = Math.abs(j) > 8.4 ? 4 : 7.4 * Math.sqrt(1 - (j / 11.5) ** 2); for (let i = -w; i <= w; i += 0.8) { const [X, Y] = V(i, j); reSuDot(q, X, Y, Math.abs(j) > 8.4 ? '#3a2818' : Math.abs(i) > w - 1 ? T[3] : Math.abs(j % 4) < 0.7 ? T[2] : Math.abs(i) < w * 0.42 ? T[0] : T[1]); } } };

// ---------------------------------------------------------------- in the dark
// the lantern clicks open beside them, and for as long as it's open they throw a shadow right across the floor     { u, s: which way it falls, life }
FX_FLOOR.add('reSuThrown');
FX_KINDS.reSuThrown = (q, e, u, dt, t) => { const v = View.of(e.u); if (!v || !v.st) return; const k = clamp(dt / 0.05, 0, 1) * (1 - clamp((u - 0.62) / 0.38, 0, 1)), R = 98 * (0.7 + 0.3 * k), cx = v.x + e.s * 24, cy = v.y + 2; for (let j = -30; j <= 34; j++) { const w = Math.sqrt(Math.max(0, 1 - (j / 34) ** 2)) * R; for (let i = -Math.round(w); i <= w; i++) { const d = Math.hypot(i / R, j / 34), l = (1 - d) * k * (0.62 + 0.4 * (-e.s * i / R)), B4 = ((i & 1) * 2 + (j & 1) * 3) % 4 / 4 + 0.1; if (l < B4 * 0.8) continue; q.fillStyle = l > 0.62 ? '#b9894a' : l > 0.34 ? '#83592c' : '#4f351d'; q.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1); } } sprShadow(q, v.st, v.x, v.y, e.s * (1.9 + 0.5 * dt), 0.36 * (e.up ? -1 : 1), Math.min(1, k * 1.05)); };
// ... and one edge of them catches it
FX_KINDS.reSuRim = (q, e, u, dt) => { const v = View.of(e.u); if (!v || !v.st || !v.st.w) return; const st = v.st, sc = st.sc || 1, L = v.flip ? e.s > 0 : e.s < 0; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(v.x), Math.round(v.y + (v.lift || 0))); if (v.flip) q.scale(-1, 1); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.85 * (1 - u); q.drawImage(st.c, st.w * (L ? 2 : 3), 0, st.w, st.h, st.ox, st.oy, st.w * sc, st.h * sc); q.restore(); };
// the staff as it comes: the last few places it was, edge on     { P: [[butt x, y, top x, y]...] newest first }
FX_KINDS.reSuEdge = (q, e) => { const C = ['#fff0c4', '#e0ac5a', '#8a6030', '#4a3420']; e.P.slice(0, 7).reverse().forEach((p, i, A) => { const z = A.length - 1 - i, n = Math.ceil(Math.hypot(p[2] - p[0], p[3] - p[1])); q.fillStyle = C[Math.min(3, z)]; for (let j = Math.round(n * 0.12 * z); j <= n; j++) if (z < 2 || (j + i) % z !== 1) q.fillRect(Math.round(lerp(p[0], p[2], j / n)), Math.round(lerp(p[1], p[3], j / n)), 1, z ? 1 : 2); }); };

// ---------------------------------------------------------------- how it sounds
Object.assign(SOUNDS, {
  // the censer going past: a chain and a soft heavy thud, then the smoke
  reSuCensS(S, t, o = 1) { S.thump(t, { f0: 150, f1: 58, dur: 0.2, gain: 0.26 * o }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1500, f1: 260, q: 0.6, gain: 0.12 * o, attack: 0.01 }); S.ring(t, { f: 1244, dur: 0.7, gain: 0.03 * o, parts: [1, 2.4, 3.9], vary: 0.004 }); S.debris(t + 0.05, 5, 0.3, 2400, 5200, 0.02 * o); },
  // a foot of oak through a floor tile, and the tone that comes up out of the crack
  reSuTileS(S, t, o = 1) { S.burst(t, { dur: 0.04, f: 2100, f1: 900, q: 1.6, gain: 0.3 * o }); S.thump(t, { f0: 130, f1: 42, dur: 0.3, gain: 0.38 * o }); S.scrape(t + 0.01, { dur: 0.14, f0: 1900, f1: 700, q: 2.2, gain: 0.09 * o, flutter: 34, peak: 0.1 }); S.debris(t + 0.04, 8, 0.4, 1100, 3600, 0.045 * o); for (const [f, g] of [[294, 0.05], [440, 0.035], [587, 0.025]]) S.tone(t + 0.03, 1.1, { type: 'sine', f0: f, f1: f, gain: g * o, attack: 0.06, air: 0.5 }); },
  // a window's light laid down on somebody
  reSuPaneS(S, t, o = 1) { for (const [f, d] of [[523, 0], [784, 0.03], [1175, 0.06]]) S.ring(t + d, { f, dur: 1.4, gain: 0.05 * o, parts: [1, 2.01, 3.02], vary: 0.003, attack: 0.004 }); S.thump(t, { f0: 160, f1: 70, dur: 0.18, gain: 0.2 * o }); S.noise(t, 0.3, { filter: 'highpass', f0: 5200, f1: 3400, q: 0.6, gain: 0.04 * o, attack: 0.004 }); },
  // a big page turned and shut
  reSuPageS(S, t, o = 1) { S.noise(t - 0.2 < 0 ? t : t - 0.2, 0.22, { filter: 'bandpass', f0: 900, f1: 3200, q: 0.8, gain: 0.08 * o, attack: 0.16 }); S.burst(t, { dur: 0.06, f: 900, f1: 320, q: 0.9, gain: 0.24 * o }); S.thump(t, { f0: 190, f1: 90, dur: 0.1, gain: 0.16 * o }); S.noise(t + 0.12, 0.42, { filter: 'highpass', f0: 3800, f1: 5200, q: 0.5, gain: 0.018 * o, attack: 0.1 }); },
  // hot wax coming down in one go
  reSuWaxS(S, t, o = 1) { S.burst(t, { dur: 0.12, f: 700, f1: 200, type: 'lowpass', gain: 0.3 * o }); S.thump(t, { f0: 125, f1: 52, dur: 0.2, gain: 0.26 * o }); S.noise(t + 0.02, 0.5, { filter: 'bandpass', f0: 5200, f1: 2600, q: 0.8, gain: 0.04 * o, attack: 0.02 }); for (let i = 0; i < 4; i++) S.tone(t + 0.12 + i * 0.09, 0.06, { type: 'sine', f0: 300 - 24 * i, f1: 430 - 30 * i, gain: 0.02 * o, attack: 0.01 }); },
  // the staff, in the dark
  reSuOakS(S, t, o = 1) { S.burst(t, { dur: 0.035, f: 1500, f1: 600, q: 2, gain: 0.26 * o }); S.thump(t, { f0: 180, f1: 62, dur: 0.16, gain: 0.3 * o }); S.tone(t, 0.14, { type: 'triangle', f0: 260, f1: 210, gain: 0.05 * o, attack: 0.002 }); },
  // a whip of fire: it lands, and goes on burning in the air
  reSuSearS(S, t, o = 1) { S.burst(t, { dur: 0.014, f: 5200, type: 'highpass', gain: 0.2 * o }); S.noise(t, 0.34, { filter: 'bandpass', f0: 2600, f1: 700, q: 0.9, gain: 0.16 * o, attack: 0.002 }); S.thump(t, { f0: 150, f1: 64, dur: 0.14, gain: 0.18 * o }); for (let i = 0; i < 5; i++) S.burst(t + 0.24 + i * 0.07, { dur: 0.03, f: 2400 - 200 * i, type: 'bandpass', gain: 0.03 * o }); },
  // the smoke going over them on his note
  reSuWaveS(S, t, o = 1) { S.noise(t, 0.8, { filter: 'lowpass', f0: 900, f1: 220, q: 0.6, gain: 0.13 * o, attack: 0.03 }); S.thump(t, { f0: 96, f1: 48, dur: 0.3, gain: 0.2 * o }); S.tone(t, 0.9, { type: 'sine', f0: 262, f1: 247, gain: 0.05 * o, attack: 0.05, air: 0.6 }); S.tone(t, 0.9, { type: 'sine', f0: 392, f1: 370, gain: 0.035 * o, attack: 0.08, air: 0.6 }); },
  // hand over hand
  reSuPullS(S, t, o = 1) { S.scrape(t, { dur: 0.22, f0: 420, f1: 760, q: 3, gain: 0.03 * o, flutter: 16, peak: 0.6 }); S.tone(t, 0.3, { type: 'sine', f0: 330, f1: 392, gain: 0.03 * o, attack: 0.08 }); },
});
reQuietSnd('vgCenser', 'vgVault', 'vgWindow', 'vgVerse', 'vgProcess', 'vgDark', 'vgWick', 'vgHymn');
for (const id of ['vgCenser', 'vgVault', 'vgWindow', 'vgVerse', 'vgKeep', 'vgProcess', 'vgDark', 'vgWick', 'vgHymn', 'vgKind', 'vgVigil']) if (FOE_SHAPES[id]) FOE_SHAPES[id] = () => {};

// ---------------------------------------------------------------- his body, where it changes
{
  const P = KS_POSES, add = (n, hx, hy, sa, o = {}) => { P[n] = Object.assign({ vgHide: 0, vgGrip: 0 }, ks(hx, hy, sa, o)); };
  // Verse: he says it from memory. Head down, one hand beating the time, the robe going with it a little
  add('reSuBow', 9, -41, -88, { tip: 15, lean: 3, drop: 1, lHx: 5, lHy: -45, lg: 0.5 });
  add('reSuUpL', 9, -42, -87, { tip: 12, lean: 0, lHx: 12, lHy: -63, lEx: 5, lEy: -52, open: 1, lg: 0.55, sl: 84 });
  add('reSuUpR', 9, -42, -89, { tip: 13, lean: -2, lHx: 7, lHy: -64, lEx: 2, lEy: -53, open: 1, lg: 0.55, sl: 96 });
  add('reSuOnL', 10, -40, -86, { tip: 18, lean: 5, drop: 1.5, lHx: 19, lHy: -45, lEx: 8, lEy: -44, open: 1, lg: 1, sl: 100 });
  add('reSuOnR', 9, -40, -90, { tip: 17, lean: 3, drop: 1, lHx: 15, lHy: -41, lEx: 6, lEy: -42, open: 1, lg: 1, sl: 78 });
  add('reSuOffL', 10, -40, -86, { tip: 19, lean: 5, drop: 2, lHx: 20, lHy: -41, lEx: 9, lEy: -42, open: 1, lg: 0.8, sl: 104 });
  add('reSuOffR', 9, -40, -90, { tip: 18, lean: 3, drop: 1.5, lHx: 15, lHy: -37, lEx: 6, lEy: -40, open: 1, lg: 0.8, sl: 74 });
  // Window Light: he stays where he is, lifts one open hand to the window and turns it over, as if there were a shutter
  add('reSuHand', 15, -54, -98, { vgGrip: -0.5, lean: -2, tip: -14, lHx: 9, lHy: -66, lEx: 3, lEy: -55, open: 1, lg: 0.8, sl: 82 });
  add('reSuTurn1', 15, -54, -100, { vgGrip: -0.5, lean: -3, tip: -16, lHx: 4, lHy: -72, lEx: 1, lEy: -58, open: 1, lg: 0.9, sl: 76, drop: -1 });
  add('reSuTurn2', 15, -54, -98, { vgGrip: -0.5, lean: -4, tip: -12, lHx: -1, lHy: -70, lEx: -2, lEy: -58, open: 1, lg: 1, sl: 74, drop: -1 });
  add('reSuOpen', 15, -52, -94, { vgGrip: -0.5, lean: 3, tip: 3, lHx: 22, lHy: -50, lEx: 9, lEy: -48, open: 1, lg: 1, sl: 98, drop: 1 });
  add('reSuOpenF', 14, -51, -93, { vgGrip: -0.5, lean: 4, tip: 5, lHx: 22, lHy: -44, lEx: 10, lEy: -45, open: 1, lg: 0.9, sl: 102, drop: 1.5 });
  // Keeping: he winds it in, hand over hand, and the lantern goes down under what's in it
  const pull = (n, hy, sa, o) => add(n, 17, hy, sa, Object.assign({ vgGrip: -0.4, lg: 1, ff: 8, fb: -7 }, o));
  pull('reSuPullA', -53, -54, { lean: 5, tip: 6, lHx: 20, lHy: -52, lEx: 9, lEy: -50, open: 1 }); pull('reSuPullB', -51, -48, { lean: -3, tip: 0, lHx: 1, lHy: -49, lEx: -4, lEy: -46, drop: 1 });
  pull('reSuPullC', -49, -43, { lean: 6, tip: 8, lHx: 21, lHy: -49, lEx: 9, lEy: -48, open: 1, drop: 1 }); pull('reSuPullD', -46, -35, { lean: -4, tip: 2, lHx: 0, lHy: -46, lEx: -5, lEy: -44, drop: 2 });
  pull('reSuPullE', -45, -31, { lean: 7, tip: 10, lHx: 21, lHy: -45, lEx: 10, lEy: -45, open: 1, drop: 2.5, ff: 10 }); pull('reSuPullF', -41, -24, { lean: 3, tip: 8, lHx: 14, lHy: -43, lEx: 5, lEy: -42, drop: 3, ff: 10 });
  // The Last Hymn: he breathes in, all of him
  add('reSuIn1', 9, -40, -88, { tip: 6, lean: 1, drop: 2, lHx: 4, lHy: -40, lg: 0.45 });
  add('reSuIn2', 10, -49, -88, { tip: -14, lean: -5, drop: -3, lHx: 3, lHy: -53, lEx: -3, lEy: -49, lg: 0.9 });
  const M = MOVES, beat = (i, step) => { const n = i % 2 ? 'R' : 'L'; return [[-0.13, 'reSuUp' + n, step], [0, 'reSuOn' + n, 0.13, 'in'], [0.17, 'reSuOff' + n, 0.17, 'out']]; };
  if (M.vgVerse) reKeys('vgVerse', { lead: [[0.5, 'reSuBow', 0.5], [0.95, 'reSuBow', 0.2]], blows: M.vgVerse.blows.map((b, i) => beat(i, i ? 0.32 : 0.62)), tail: [[0.55, 'reSuBow', 0.4], [1.15, 'home', 0.6, 'out']] });
  if (M.vgWindow) reKeys('vgWindow', { lead: [[0.4, 'wlTurn', 0.4], [0.95, 'reSuHand', 0.55, 'out'], [1.5, 'reSuTurn1', 0.55]], blows: [[[-0.2, 'reSuTurn2', 0.85], [0, 'reSuOpen', 0.2, 'in'], [0.35, 'reSuOpenF', 0.35, 'out']]] });
  if (M.vgKeep) reKeys('vgKeep', { lead: [[0.5, 'kpRaise', 0.5], [1.15, 'kpHold', 0.65, 'out'], [1.4, 'reSuPullA', 0.25]], blows: [[[-1.55, 'reSuPullB', 0.35], [-1.25, 'reSuPullC', 0.3], [-0.85, 'reSuPullD', 0.4], [-0.52, 'reSuPullE', 0.33], [-0.12, 'reSuPullF', 0.4, 'in'], [0, 'kpTake', 0.12, 'in'], [0.4, 'kpTakeF', 0.4, 'out']]] });
  if (M.vgHymn) M.vgHymn.lead = [[0.35, 'reSuIn1', 0.35], [1.05, 'reSuIn2', 0.7, 'out'], [1.4, 'hySing', 0.35, 'in']];
}
KSB.headB[13] = '...234agSgSSkSSSg...';          // (no mouth)

// ---------------------------------------------------------------- his moves
{
  const NO = new Set(['epFloorRingF', 'vgRingF', 'vgDomeF', 'epNoteRingF', 'vgFlowerF', 'vgShutF']);
  // his older effects without the rings, the spheres and the crosses
  const quiet = (fn, map) => function (...z) { const k = Fx.kind, r = Fx.ring, s = Fx.star; Fx.kind = function (n, o) { if (NO.has(n)) return o; if (map) o = map(n, o); return o ? k.call(Fx, n, o) : {}; }; Fx.ring = Fx.star = () => ({}); try { return fn.apply(this, z); } finally { Fx.kind = k; Fx.ring = r; Fx.star = s; } };
  for (const id of ['vgKind', 'vgVigil']) if (VG_FX[id]) VG_FX[id] = quiet(VG_FX[id]);
  for (const id in EPIC) if (EPIC[id].frames) EPIC[id].frames = null;
  const at = (V, a, t, due, dir) => { const K = reDo(V, a, t, due, dir), av = vgTv(V, a.actor); return Object.assign(K, { av, sn: (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o)), kd: (k, T, n, o) => K.once('k' + k, T, () => Fx.kind(n, Object.assign({ t0: T }, o))), lands: (i, snd, amp, fn, vol, o) => K.hit(i, (b, x, y, out, v) => { K.play(snd, b.L, out ? 0.5 : vol || 1); if (out) return; K.jolt('h' + i, b.L, amp, Object.assign({ dir, len: 0.2 }, o)); if (fn) fn(b, v.u.x, v.u.y, v, b.tgt || a.target); }), glow: (x, y, r, A, T, life, col) => V.lights.push({ x, y, r, col: col || KS_LIGHT, a: A, t0: T, life }) }); };

  // ---- Censer
  const cens = VG_AFTER.vgCenser;
  VG_AFTER.vgCenser = quiet(cens, (n, o) => (n === 'epCensRingF' || n === 'epChainBlurF' || n === 'epStreakF' ? null : o));
  VG_FX.vgCenser = function (V, a, t, due, dir) {
    const C = a.vgC; if (!C) return; const K = at(V, a, t, due, dir); K.sn('let', C.ws - 0.1, 'vgSwish'); K.sn('wh', C.ws + 0.4, 'epWhirl'); K.sn('reel', C.end - 0.05, 'vgLatch');
    // smoke comes off it all the way round
    if (t > C.ws + 0.35 && t < C.end - 0.15 && due('pf' + Math.floor(t * 13), Math.floor(t * 13) / 13)) { const L = vgCensAt(C, t); Fx.kind('rePuffs', { x: L.x, y: L.y, P: [[t, L.x, L.y + 4, 5 + 3 * (Math.floor(t * 13) % 3), 5]], L: 0.85, T: RESU_I, t0: t, life: 1, seed: Math.floor(t * 13) % 91, hitBehind: L.z < C.cy ? a.actor : undefined }); }
    a.blows.forEach((b, i) => K.lands(i, 'reSuCensS', 3 + 1.5 * i, (B, x, y, v, who) => { const p = vgCensAt(C, B.L - 0.03), n = vgCensAt(C, B.L + 0.01), s = Math.sign(n.x - p.x) || dir; Fx.kind('reSuStreak', { x, y: y - 40, fy: y, s, k: 0.84 + 0.13 * i, t0: B.L - 0.03, life: 0.95 + 0.12 * i, seed: 3 + i * 7, hitBehind: who }); Fx.kind('reSuHaze', { x: x + s * 14, y: y - 8, fy: y + 1, w: 62 + 10 * i, h: 13, t0: B.L + 0.15, life: 4.6, seed: 5 + i, hitBehind: who }); K.glow(x, y - 26, 56, 0.4, B.L, 0.25); }, 0.8 + 0.2 * i));
  };
  // ---- Vault
  VG_AFTER.vgVault = quiet(VG_AFTER.vgVault, (n, o) => (n === 'epHaloF' || n === 'vgArcF' ? null : n === 'epStreakF' ? Object.assign(o, { w: 2, col: ['#d8b474', '#8a6a3c'] }) : o));
  VG_FX.vgVault = function (V, a, t, due, dir) {
    const W = vgVaultPath(a); if (!W) return; const K = at(V, a, t, due, dir); K.sn('pl', W.tPlant, 'vgPlant'); K.sn('hang', W.tApex - 0.1, 'epHang');
    K.once('pd', W.tPlant, T => { reRfDust(W.plant.x, W.plant.y + 2, 0, 26, 11, T, 17, { T: RESU_I, life: 0.8 }); Fx.kind('reBreak', { x: W.plant.x, y: W.plant.y + 1, R: 10, n: 6, t0: T, life: 4, floor: true, seed: 3 }); });
    K.lands(0, 'reSuTileS', 7, (b, x, y, v, who) => { const x0 = x - dir * 28, x1 = x + dir * 112, o = { x: x + dir * 40, y: y - 30, x0, x1, fy: y - 1, t0: b.L, seed: 7 }; Fx.kind('reSuCrack', Object.assign({}, o, { y: y + 2, fy: y + 2, life: 6 })); Fx.kind('reSuSheet', Object.assign({}, o, { h: 72, lean: 20, life: 1, hitBehind: who })); Fx.kind('reBreak', { x: x0, y: y + 2, R: 17, n: 8, t0: b.L, life: 6, floor: true, seed: 11 }); Fx.kind('rePebbles', { x: x + dir * 30, y: y + 3, w: 120, h: 14, B: [b.L], n: 16, amp: 11, t0: b.L, life: 1.2, seed: 6 }); K.glow(x + dir * 20, y - 14, 80, 0.26, b.L, 0.4); }, 1, { down: true, len: 0.35 });
    K.once('ld', W.L + 0.1, T => reRfDust(W.tx + 42, a.target.y + 2, 0, 34, 13, T, 23, { T: RESU_I, life: 0.9 }));
  };
  // ---- Window Light
  VG_AFTER.vgWindow = null;
  VG_FX.vgWindow = function (V, a, t, due, dir) {
    const W = a.vgWin, b = a.blows[0]; if (!W || !b) return; const K = at(V, a, t, due, dir), tg = b.tgt || a.target, C = VG_HARM_COL[W.harm] || VG_HARM_COL.sleep, go = a.t0 + 1.0, S = Math.max(go + 0.35, b.L - 1.15), rgb = hexRGB(C[1]);
    K.once('th', go, T => { const L = ksLampAt(K.av); Fx.kind('vgThreadF', { x0: L.x, y0: L.y, x1: W.wx, y1: 150, t0: T, life: 0.9, wob: 0.6 }); K.glow(W.wx, 140, 60, 0.35, T + 0.3, 1.6, rgb); }); K.sn('hum', a.t0 + 1.1, 'epGlassHum');
    const o = { wx: W.wx, x: tg.x, fy: tg.y + 1, C, L: b.L, dir }; K.kd('ro', S, 'reSuRose', Object.assign({ y: tg.y, life: b.L - S + 2.6 }, o)); K.kd('be', S, 'reSuBeams', Object.assign({ y: tg.y - 40, life: b.L - S + 0.65, hitBehind: tg }, o));
    K.lands(0, 'reSuPaneS', 4, (B, x, y) => { K.glow(x, y - 24, 62, 0.55, B.L, 0.55, rgb); K.glow(x, y, 80, 0.3, B.L, 1.4, rgb); });
  };
  EPIC.vgWindow.cam = (V, a, t, c, o) => { const W = a.vgWin, b = a.blows[0]; if (!W || !b) return o; const tg = b.tgt || a.target; o = epTo(o, c, lerp(c.x, W.wx, 0.35), c.y - 30, c.z * 1.0, epWin(t, a.t0 + 0.8, 0.8, b.L - 0.8, 0.7)); o = epTo(o, c, lerp(c.x, tg.x, 0.45), c.y - 10, c.z * 1.1, epWin(t, b.L - 0.8, 0.7, b.L + 0.8, 0.8)); return epPunch(o, t, b.L, 0.05); };
  EPIC.vgWindow.dark = (V, a, t) => { const b = a.blows[0]; return b ? 0.42 * epWin(t, a.t0 + 0.6, 0.6, b.L + 0.7, 0.9) : 0; };
  // ---- Verse
  VG_AFTER.vgVerse = null;
  VG_FX.vgVerse = function (V, a, t, due, dir) {
    const K = at(V, a, t, due, dir), B = a.blows; K.sn('sing', a.t0 + 0.9, 'vgSing'); if (B.length) K.kd('lean', a.t0 + 0.6, 'reSuLean', { x: 320, y: 160, B: B.map(b => [b.L, (b.tgt || a.target).x]), life: B[B.length - 1].L - a.t0 + 0.4 });
    B.forEach((b, i) => { if (!K.live(i)) return; const v = K.tv(b); if (v) K.kd('pg' + i, b.L - 0.26, 'reSuPage', { x: v.u.x, y: v.u.y - 40, fy: v.u.y, s: i % 2 ? dir : -dir, L: b.L, life: 0.9, seed: 5 + i * 11, hitBehind: b.tgt || a.target }); K.lands(i, 'reSuPageS', 2, (b2, x, y) => K.glow(x, y - 26, 44, 0.32, b2.L, 0.35)); });
  };
  // ---- Keeping: the ember comes a bit further with every pull
  VG_AFTER.vgKeep = function (V, a, t, v, p) {
    const b = a.blows[0]; if (!b) return; const s0 = b.L - 1.95, tg = b.tgt || a.target; if (t < s0 || t > b.L + 0.6 || !tg) return; const L = ksLampAt(v), P = vgMid(V, tg), held = b.grade === 'clean'; let k = vgKey([[s0, 0], [b.L - 1.8, 0.02], [b.L - 1.55, 0.1, 'out'], [b.L - 1.2, 0.09], [b.L - 0.85, 0.19, 'out'], [b.L - 0.5, 0.18], [b.L - 0.12, 0.3, 'out']], t); if (t >= b.L) k = b.grade ? (held ? Math.max(0, 0.3 - (t - b.L) * 3) : clamp(0.3 + (t - b.L) * 2.4, 0, 1)) : 0.3; if (k <= 0 && t > b.L) return;
    Fx.kind('vgEmberF', { x0: P.x, y0: P.y, x1: L.x, y1: L.y, k, thread: t < b.L + (held ? 0.15 : 0.4), tight: t > b.L - 0.25, ta: 0.4 + 0.5 * clamp((t - s0) / 2, 0, 1), col: VG_EMBER[tg.kind], t0: t, life: 1 / 30 });
  };
  VG_FX.vgKeep = quiet(VG_FX.vgKeep, (n, o) => (n === 'vgHaloF' || n === 'epLampBreakF' ? null : o));
  { const f = VG_FX.vgKeep; VG_FX.vgKeep = function (V, a, t, due, dir) { f.call(this, V, a, t, due, dir); const b = a.blows[0]; if (!b) return; const K = at(V, a, t, due, dir); [-1.8, -1.2, -0.5].forEach((s, i) => K.sn('pu' + i, b.L + s, 'reSuPullS', 0.8 + 0.2 * i)); }; }
  // ---- Procession
  VG_AFTER.vgProcess = null;
  VG_FX.vgProcess = function (V, a, t, due, dir) {
    const K = at(V, a, t, due, dir), end = a.blows.length ? a.blows[a.blows.length - 1].L : t;
    a.blows.forEach((b, i) => { const v = K.tv(b); if (!v || !K.live(i)) return; const T = b.L - 1.35, o = { x: v.u.x, y: v.u.y - 44, fy: v.u.y + 1, s: i % 2 ? dir : -dir, L: b.L, seed: 4 + i * 5, hitBehind: b.tgt || a.target }; K.kd('lp' + i, T, 'reSuLamp', Object.assign({}, o, { t0: T, life: 3.1 })); K.once('gl' + i, T + 0.5, z => V.lights.push({ x: o.x + o.s * 20, y: o.fy - 84, r: 54, col: KS_LIGHT, a: 0.3, t0: z, life: 1.7, in: 0.4 })); K.once('wx' + i, b.L - 0.13, () => Fx.kind('reSuWax', Object.assign({}, o, { t0: T, life: end - T + 3.4 })));
      K.lands(i, 'reSuWaxS', 3 + i, (B, x, y) => K.glow(x, y - 16, 56, 0.4, B.L, 0.4), 1, { down: true }); });
  };
  // ---- Lights Out
  { const seen = VG_AFTER.vgDark; void seen; }
  { const old = vgDarkPath; vgDarkPath = function (a) { const W = old(a); if (!W) return W; const u = a.actor, B = a.blows, K = [W.K[0], W.K[1]]; const spot = (b, i) => (b.tgt || a.target).x + (i % 2 ? 60 : 54); B.forEach((b, i) => K.push([b.L - 0.42, spot(b, i)], [b.L + 0.3, spot(b, i)])); const e = B[B.length - 1].L; K.push([e + 1.2, spot(B[B.length - 1], B.length - 1)], [e + 2.3, u.x]); return { K, Ky: W.Ky }; }; }
  VG_AFTER.vgDark = function (V, a, t, v, p) {
    const s = vgDarkSeen(a, t); v.alpha = Math.min(v.alpha, Math.round(s * 4) / 4); for (const b of a.blows) { if (t > b.L - 0.75 && t < b.L - 0.38) { const G = ksRig(p), f = vgAt(v, { x: G.headX + 15, y: G.headY + 9 }); Fx.kind('vgEyesF', { x: f.x, y: f.y, t0: t, life: 1 / 30 }); }
      if (t > b.L - 0.1 && t < b.L + 0.09) { const G = ksRig(p), A = vgAt(v, G.butt), B = vgAt(v, G.top), H = v.reSuS || (v.reSuS = []); if (H.length && t - H[0].t > 0.2) H.length = 0; if (!H.length || H[0].t < t - 0.004) H.unshift({ t, p: [A.x, A.y, B.x, B.y] }); if (H.length > 8) H.length = 8; Fx.kind('reSuEdge', { x: v.x, y: v.y, P: H.filter(h => t - h.t < 0.09).map(h => h.p), t0: t, life: 1 / 30 }); } }
  };
  VG_FX.vgDark = function (V, a, t, due, dir) {
    const K = at(V, a, t, due, dir); K.once('shut', a.t0 + 0.8, T => { Sfx.play('vgShut', T - t); ksSay(V, a.actor, 'Can you find me in the dark?', T + 0.1, 1.6); });
    a.blows.forEach((b, i) => { const v = K.tv(b), op = b.L - 0.36, who = b.tgt || a.target, s = i % 2 ? -dir : dir; if (!v || !K.live(i)) return; K.sn('st' + i, b.L - 0.7, 'vgStep'); K.once('o' + i, op, T => { K.glow(v.u.x - s * 34, v.u.y - 50, 74, 0.5, T, 0.75); }); K.kd('sh' + i, op, 'reSuThrown', { x: v.u.x, y: v.u.y, u: who, s, up: i === 1, life: 0.78 });
      K.lands(i, 'reSuOakS', [4, 4, 6][Math.min(i, 2)], (B, x, y) => { Fx.kind('reSuRim', { x, y, u: who, s: -s, t0: B.L, life: 0.4 }); Fx.kind('rePebbles', { x, y: y + 3, w: 60, h: 8, B: [B.L], n: 8, amp: 8, t0: B.L, life: 0.8, seed: 4 + i }); }, 0.85 + 0.12 * i); });
  };
  EPIC.vgDark.frames = null;
  // ---- Wick
  VG_AFTER.vgWick = quiet(VG_AFTER.vgWick, (n, o) => { if (n === 'vgWhipF') o.crack = false; return o; });
  VG_FX.vgWick = function (V, a, t, due, dir) {
    const K = at(V, a, t, due, dir); K.sn('draw', a.t0 + 1.3, 'vgDrawFlame');
    a.blows.forEach((b, i) => K.lands(i, 'reSuSearS', 4 + i, (B, x, y, v, who) => { Fx.kind('reSuSear', { x: x + dir * 6, y: y - (i ? 34 : 25), ang: i ? -0.42 : 0.3, len: i ? 104 : 88, fy: y + 2, t0: B.L - 0.01, life: 1.15, seed: 6 + i * 9, hitBehind: who }); K.glow(x, y - 26, 60, 0.45, B.L, 0.3); }));
  };
  // ---- The Last Hymn
  { const f = VG_AFTER.vgHymn; if (f) VG_AFTER.vgHymn = quiet(f); }
  VG_FX.vgHymn = function (V, a, t, due, dir) {
    const K = at(V, a, t, due, dir), av = K.av, B = a.blows, e = B.length ? B[B.length - 1].L : a.t0 + 3; K.sn('in', a.t0 + 0.3, 'epHushIn'); K.sn('sing', a.t0 + 1.2, 'vgSing'); K.once('look', e + 2.9, T => ksSay(V, a.actor, 'Rest. I\'ll keep watch.', T, 1.6));
    if (!B.length) return; K.kd('rain', a.t0 + 1.0, 'vgSnowF', { n: 34, life: e - a.t0 + 2 }); K.kd('lean', a.t0 + 0.6, 'reSuLean', { x: 320, y: 160, B: B.map(b => [b.L, (b.tgt || a.target).x]), life: e - a.t0 + 0.4 });
    // it leaves him low over the floor and comes down the hall
    const far = Math.min(...B.map(b => (b.tgt || a.target).x)) - 30, near = av.x - 18; K.once('roll', a.t0 + 1.25, T => { const P = [], D = e - T; for (let i = 0; i < 26; i++) { const f = i / 25, h = j => reSuH(i, j, 77); P.push([T + D * Math.pow(f, 0.9), lerp(near, far, f) + 10 * h(1), a.actor.y - 4 + 16 * (h(2) - 0.5), 13 + 9 * h(3) + 6 * f, dir * (16 + 14 * h(4))]); } Fx.kind('rePuffs', { x: lerp(near, far, 0.5), y: a.actor.y, P, L: 1.25, T: RESU_I, t0: T, life: D + 1.6, seed: 41, lit: 0.2, hitBehind: a.actor }); });
    B.forEach((b, i) => K.lands(i, 'reSuWaveS', 2 + i, (b2, x, y, v, who) => { const C = [VG_HARM_COL.burn, ['#ffeab4', '#dca844', '#8a5a1e'], VG_HARM_COL.sleep][i % 3]; Fx.kind('reSuWave', { x: x + dir * 2, y: y - 36, fy: y + 1, h: [48, 58, 70][Math.min(i, 2)], dir, C, t0: b2.L - 0.05, life: 1.15, seed: 8 + i * 13, hitBehind: who }); K.glow(x, y - 30, 50, 0.3, b2.L, 0.4, hexRGB(C[1])); }, 0.8 + 0.15 * i));
  };
}
// the light coming out of his lantern when he arrives: the small lights in the air still wake one after another, but there's no gold ring on the floor and no circle across him
{ const old = FX_KINDS.vgKindleF; FX_KINDS.vgKindleF = function (q, e, u, dt, t) { const L = q.fillRect, px = vgPx; let on = false; void L; void px; void on; return reSuKindle(q, e, u, dt, t, old); }; }
function reSuKindle(q, e, u, dt) { for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, 992), sd = h(1) < 0.5 ? -1 : 1, d = 20 + h(2) * 300, x0 = e.x + sd * d * (h(1) < 0.5 ? 1 : 0.6), y0 = e.y - 8 - h(3) * 110, s = dt - d / 330 * 0.72, life = 1.6 + h(4) * 1.2; if (s < 0 || s > life) continue; const k = s / life, a = (s < 0.12 ? 1 : 0.85) * (1 - clamp((k - 0.7) / 0.3, 0, 1)), x = x0 + Math.sin(s * 1.6 + i) * 3, y = y0 - s * (8 + 10 * h(5)), sc = 0.5 + h(6) * h(6) * 0.9; if (s < 0.12) vgBloom(q, x, y, 6, 0.5); if (sc < 0.6) { vgPx(q, x, y, '#fff4cc', a); vgPx(q, x, y + 1, '#ffd98a', a * 0.75); } else vgLampPx(q, x, y, 1, sc, a); } }
if (typeof ARRIVE !== 'undefined' && ARRIVE.stranger) for (const c of ARRIVE.stranger.cues) { const f = c[1]; c[1] = function (...z) { const k = Fx.kind, r = Fx.ring; Fx.kind = function (n, o) { return n === 'vgShutF' || n === 'epFloorRingF' ? {} : k.call(Fx, n, o); }; Fx.ring = () => ({}); try { return f.apply(this, z); } finally { Fx.kind = k; Fx.ring = r; } }; }
