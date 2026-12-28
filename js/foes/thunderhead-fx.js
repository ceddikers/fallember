'use strict';
// THE THUNDERHEAD (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects and sounds. Names of its own start with tdh.
//
// Everything here is one cloud. A shape's a list of lumps, [x, y, z, r, rolled, which, lighter, gone], and tdhCloud (thunderhead.js) paints them. It goes from one shape to the next lump by lump, so it's always the same cloud.
// ================================================================ THE MOUNTAIN
// [x, y from their feet, z, r]. How high it is says how much there has to be of it before it's there
const TDH_MT = [
  [30, -8, 0, 11], [43, -15, 0, 14], [58, -28, -1, 18], [76, -46, -4, 24], [62, -6, -2, 14], [82, -16, -4, 20], [104, -30, -10, 28], [92, -66, -22, 36], [58, -76, -26, 33], [128, -58, -34, 42], [80, -104, -22, 44], [34, -112, -20, 36], [122, -112, -38, 50], [72, -152, -18, 48], [16, -150, -14, 40], [118, -168, -36, 54], [-14, -166, -10, 36], [44, -196, -20, 48],
  [96, -218, -28, 56], [-2, -206, -16, 40], [140, -232, -40, 56], [58, -256, -24, 56], [8, -262, -22, 46], [112, -284, -34, 60], [-28, -240, -20, 34], [66, -318, -30, 60], [16, -322, -28, 50],
];
const tdhNd = y => clamp((-y - 44) / 58, 0, 3.4);
// kk: how much there is of it (0 to 4; more, and it's right up out of the picture). ln: how far it leans over to the left. up: how much it's puffed up
function tdhMount(X, Y, kk, t, o = {}) {
  const L = [], q = clamp(kk, 0, 4.6), sy = 0.56 + 0.11 * q, sr = 0.5 + 0.125 * q, wn = tdhCalm() ? 0 : 1, ln = o.ln || 0, up = o.up || 0; Y -= o.lift || 0; X -= o.side || 0;
  for (let i = 0; i < TDH_MT.length; i++) {
    const [dx, dy, z, r] = TDH_MT[i], j = hash2(i, 1, 41), p = smooth(clamp((q - tdhNd(dy) * 0.98) / 0.95 + 0.25 * (j - 0.5) * Math.sin(Math.PI * (q % 1)), 0, 1)); if (p <= 0.02) continue;
    const h = -dy * sy, a = t * (0.05 + 0.05 * j) * (i & 1 ? 1 : -1) * wn, wx = wn * 1.6 * Math.sin(t * (0.3 + 0.2 * j) + i * 2.1), wy = wn * 1.2 * Math.sin(t * (0.26 + 0.2 * j) + i * 1.3), k = h / 260;
    if (o.adv) { const w = clamp((dx + 28) / 172, 0, 1), A = o.adv, ph = clamp(A * 1.25 - 0.25 * w, 0, 1.6), sw = 1 + (o.hit || 0) * 0.12 * (1 - w); L.push([X + dx * (0.72 + 0.07 * q) + wx - ph * (o.D * (1 - 0.56 * w) + 52 * k * k), Y - h + wy + ph * 60 * Math.max(0, k - 0.55) + (o.dy || 0) * ph * (1 - w), z + 6 * (1 - w), r * sr * (0.35 + 0.65 * p) * (1 + 0.34 * Math.min(1, ph)) * sw, i * 1.7 + a - ph * 1.2, i % 5, 0.05 - 0.28 * Math.min(1, ph) * clamp((60 - h) / 60, 0, 1), clamp((p < 0.35 ? (0.35 - p) * 1.6 : 0) + (o.e || 0) * (0.7 + 0.6 * j), 0, 1)]); if (q < 3.5 && ph > 0.05) { const M = L[L.length - 1], f = Math.min(1, ph * 1.6) * clamp(3.5 - q, 0, 1); for (const [b, c, d] of [[0.95, 0.3, 0.74], [-0.7, 0.5, 0.66], [0.2, -0.62, 0.6]]) L.push([M[0] + M[3] * b, M[1] + M[3] * c, M[2] - 5, M[3] * d * f, M[4] + b * 3, (i + 2) % 5, M[6] - 0.1, M[7]]); } continue; }
    L.push([X + dx * (0.72 + 0.07 * q) + wx - ln * k * k * 200 - ln * k * 34, Y - h * (1 + 0.04 * up) + wy + (1 - p) * r * 0.5 + ln * k * k * 40, z, r * sr * (0.35 + 0.65 * p) * (1 + 0.02 * wn * Math.sin(t * 0.5 + i * 2) + 0.07 * up), i * 1.7 + a, i % 5, 0.1, p < 0.35 ? (0.35 - p) * 1.6 : 0]);
  }
  return L;
}
// ================================================================ A HAND MADE OF IT
const tdhNr = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, tdhCr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// [along the hand, across it (the thumb's side is under 0), out of the back of it, r]
const TDH_PM = [[-36, -26, 2, 35], [-36, 22, 2, 36], [-6, -34, 3, 33], [-6, 0, 5, 39], [-6, 33, 1, 33], [16, -20, 4, 30], [16, 16, 4, 30], [-60, -2, 0, 36]], TDH_FB = [[24, -51, 16], [31, -17, 17], [29, 17, 16.6], [19, 49, 14.4]], TDH_FL = [[35, 28, 20], [40, 31, 22], [37, 29, 21], [29, 22, 17]];
// o: x y z the middle of it, s how big, F which way it points and U which way the back of it faces (y is down, z is at you), c how far each finger's folded (0 to 1, or one number), th the thumb, sp how far apart they are, g how much of it's there (it comes out from: [x, y, z]), li lighter, e gone
function tdhHand(L, o) {
  const F = tdhNr(o.F), d = o.U[0] * F[0] + o.U[1] * F[1] + o.U[2] * F[2], U = tdhNr([o.U[0] - F[0] * d, o.U[1] - F[1] * d, o.U[2] - F[2] * d]), S = tdhCr(U, F), s = o.s, g = o.g == null ? 1 : o.g, C = typeof o.c === 'number' ? [o.c, o.c, o.c, o.c] : o.c, th = o.th == null ? C[0] : o.th, sp = o.sp || 0, li = o.li || 0, er = o.e || 0, W = o.from; let n = o.n0 || 0;
  const at = (f, a, u) => [o.x + (F[0] * f + S[0] * a + U[0] * u) * s, o.y + (F[1] * f + S[1] * a + U[1] * u) * s, (o.z || 0) + (F[2] * f + S[2] * a + U[2] * u) * s];
  const add = (f, a, u, r, v, ord, l = 0) => { const i = n++, p = g >= 1 ? 1 : smooth(clamp((g * 1.4 - ord) / 0.4, 0, 1)); if (p <= 0.01) return; let q = at(f, a, u); if (p < 1 && W) q = [lerp(W[0], q[0], p), lerp(W[1], q[1], p), lerp(W[2] || 0, q[2], p)]; const e = er > 0 ? clamp(er * 1.7 - 0.7 * hash2(i, 4, 77), 0, 1) : 0; L.push([q[0], q[1], q[2], r * s * (0.3 + 0.7 * p), i * 0.93, v, li + l, e]); };
  TDH_PM.forEach(([f, a, u, r], i) => add(f, a * (1 + 0.1 * sp), u, r, i % 5, 0.05 + 0.03 * i));
  for (let j = 0; j < 4; j++) {
    const [bf, ba, r] = TDH_FB[j], c = clamp(C[j], -0.15, 1), y = (j - 1.5) * 7 * sp * D2R, cy = Math.cos(y), sy = Math.sin(y); let f = bf, a = ba * (1 + 0.12 * sp), u = 3, an = 0; add(f - 4, a, u + 4, r * 1.04, 5 + j % 3, 0.36);
    for (let m = 0; m < 3; m++) { an += [(84 * c + 5) * D2R, (102 * c + 7) * D2R, (58 * c + 8) * D2R][m]; const l = TDH_FL[j][m], df = Math.cos(an) * l, du = -Math.sin(an) * l, rr = r * [1.02, 0.95, 0.86][m]; for (const k of [0.25, 0.5, 0.75, 1]) add(f + df * k * cy, a + df * k * sy, u + du * k, rr * (1.03 - 0.12 * Math.abs(k - 0.4)), 5 + (j + m) % 3, 0.46 + 0.14 * m + 0.06 * k, m ? -0.1 : 0.12); f += df * cy; a += df * sy; u += du; }
  }
  const T = (A, B) => A.map((q, i) => lerp(q, B[i], th)), t0 = T([-26, -44, -8], [-20, -50, -20]), t1 = T([2, -72, -12], [22, -52, -44]), t2 = T([28, -90, -12], [44, -14, -52]); for (const [a, b, r0, r1] of [[t0, t1, 21, 18], [t1, t2, 18, 14.6]]) for (const k of [0, 0.25, 0.5, 0.75, 1]) { if (a === t1 && !k) continue; add(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(r0, r1, k), 5 + (k > 0.5 ? 1 : 0), 0.4 + 0.2 * k); }
  o.wr = at(-78, -2, 0); return o;
}
// from a to b, by way of m: n lumps, from r0 to r1. g: how far along it's got
function tdhLimb(L, a, m, b, r0, r1, n, g = 1, o = {}) {
  const D = Math.hypot(m[0] - a[0], m[1] - a[1]) * 0.5 + Math.hypot(b[0] - m[0], b[1] - m[1]) * 0.5 + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.5, N = Math.min(30, Math.max(n, Math.round(D / ((r0 + r1) * 0.27))));
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), p = g >= 1 ? 1 : smooth(clamp((g * 1.5 - k) / 0.5, 0, 1)); if (p <= 0.01) continue; const u = k * (g >= 1 ? 1 : 0.4 + 0.6 * p), q = [0, 1, 2].map(j => (1 - u) * (1 - u) * a[j] + 2 * u * (1 - u) * m[j] + u * u * b[j]), h = hash2(i, 3, o.sd || 51), h2 = hash2(i, 5, 51), r = lerp(r0, r1, k) * (0.35 + 0.65 * p), e = o.e ? clamp(o.e * 1.7 - 0.7 * h, 0, 1) : 0;
    L.push([q[0] + (h - 0.5) * r * 0.5, q[1] + (h2 - 0.5) * r * 0.62, q[2] - 4 - 6 * h2, r * (0.72 + 0.42 * hash2(i, 7, 51)), i * 2.3, i % 5, o.li || 0, e]);
  }
}
// ================================================================ ALL THE TIME
const TDC = { F: null, kk: 4, t: null, ln: 0, lend: 0, up: 0, rn: 0, off: false, wl: null, st: 0 };
const tdhNew = (F, u) => { if (F && TDC.F !== F) { Object.assign(TDC, { F, kk: tdhK4(u), t: null, ln: 0, lend: 0, up: 0, rn: 0, off: false, wl: null, st: 0 }); tdhNeed(); } };
function tdhEach(v, p, F, t, a) {
  if (!F || typeof sfkProp !== 'function') return; tdhNew(F, v.u); if (TDT.q.length) for (let i = 0; i < 2 && TDT.q.length; i++) TDT.q.shift()();
  sfkProp(v, '!tdhM', t => (TDC.wl ? TDC.wl.y : F.arrive && t < F.arrive[v.u.id] + TDH_CM.out ? v.u.y + 6 : v.y - 0.4), (q, T) => tdhMt(q, v, T));
}
// how much the one that's going has taken out of it, how far over it's leaning
const tdhLend = (S, s, k) => (S.m === 'fist' ? Math.min(k, 1) * tdhS(S.up, S.form, s) : S.m === 'step' ? Math.min(k, 1) * tdhS(0.1, S.at, s) : S.m === 'wall' ? Math.min(k, 1) * tdhS(S.T[2] + 0.1, S.T[2] + 1.1, s) : S.m === 'rain' ? Math.min(k, 2) * tdhS(0.3 * S.tm, S.over, s) : S.m === 'sky' ? k - lerp(lerp(lerp(k, 4.6, tdhS(S.in0 + 0.5, S.in1 + 0.2, s)), 3.4, tdhS(S.come + 0.6, S.T[4], s)), 0, tdhS(S.T[4] - 0.1, S.T[4] + 0.3, s)) : 0);
function tdhMt(q, v, t) {
  const F = View.F, u = v.u, C = TDC, dt = C.t == null ? 0 : clamp(t - C.t, 0, 0.1), a = F.act && F.act.actor === u && F.act.sf ? F.act : null, S = a && a.sf, z = a ? t - a.t0 : 0; C.t = t; C.lend = S && !u.broken ? tdhLend(S, z, tdhK4(u)) : 0; const w = S && S.m === 'wall' && !a.done ? S.T[0] : 0; C.ln = w && !tdhCalm() ? -0.34 * tdhS(0.05, w * 0.36, z) * (1 - tdhS(w * 0.4, w * 0.66, z)) : C.ln * Math.exp(-dt * 4); if (C.off) return;
  const ar = F.arrive && F.arrive[u.id] != null ? t - F.arrive[u.id] : 99, fa = u.down && v.fallT != null ? t - v.fallT : -1; if (ar < TDH_CM.up1 + 0.2) { C.kk = 4 * tdhS(TDH_CM.up0, TDH_CM.up1, ar); C.rn = 0; } if (fa >= 0 && C.fa == null) C.fa = C.kk; else if (fa < 0) C.fa = null;
  const want = ar < TDH_CM.up1 + 0.2 ? C.kk : fa >= 0 ? (fa < 0.3 ? C.fa : 0.92) : Math.max(0, tdhK4(u) - C.lend), sp = fa >= 0 ? (C.fa < 1 ? 3 : 2.4) : u.broken ? 7 : want > C.kk ? 2.2 : 2.6, k0 = C.kk; C.kk += (want - C.kk) * (1 - Math.exp(-dt * sp)); if (Math.abs(want - C.kk) < 0.004) C.kk = want; const less = dt > 0 && !(S && S.m !== 'rain' && !a.done) ? clamp((k0 - C.kk) / dt, 0, 3) : 0; C.rn += (less - C.rn) * (1 - Math.exp(-dt * 5));
  const nt = S && S.m === 'sky' ? tdhDark(S, z) : 0, wl = C.wl && t < C.wl.t1 ? C.wl : (C.wl = null); if (wl && wl.under) wl.under(q, t); if (C.kk > 0.03) tdhCloud(q, () => tdhMount(v.u.x, v.u.y, C.kk, t, wl ? Object.assign({ ln: C.ln }, wl.at(t)) : { ln: C.ln, up: C.up, lift: fa > 0 ? tdhFaUp(fa) : 0, side: fa > 0 ? tdhFaUp(fa) * 0.66 : 0 }), t, { key: 'm', v0: 2.4 - 0.5 * nt, T: nt > 0 ? tdhMix(TDH_T, TDH_ST, nt) : null, hz: wl ? 40 : S && S.m === 'sky' && z > S.shut && z < S.T[4] ? 16 : C.rn > 0.05 || a ? 30 : 11 });
  if (C.rn > 0.06) { const H = 40 + 62 * C.kk; tdhFall(q, t, { x0: u.x + 6, x1: u.x + 60 + 26 * C.kk, y0: x => u.y - H * (0.35 + 0.4 * hash2(Math.round(x), 3, 8)), y1: () => u.y + 4, n: 60 * clamp(C.rn, 0, 1.2), seed: 5 }); }
}
// ================================================================ RAIN
const TDH_W = ['#5c7cc0', '#94b4e8', '#d4e4fc', '#ffffff'];
// streaks of it, from y0(x) down to y1(x), between x0 and x1. n how many, sl how far it leans to the left for each one down, v how fast, len, a how strong
function tdhFall(q, t, o) {
  const n = Math.round(o.n), sl = o.sl ?? 0.24, V = o.v || 480, sd = o.seed || 1, a0 = o.a ?? 1, ga = q.globalAlpha;
  for (let i = 0; i < n; i++) {
    const h = k => hash2(i, k, sd + 700), l = (o.len || 9) + (o.len2 || 24) * h(3), x = lerp(o.x0, o.x1, h(1)), y0 = o.y0(x), y1 = o.y1(x) + 5 * h(4), D = y1 - y0 + l; if (D < 6) continue; const c = V * (0.8 + 0.4 * h(5)), lap = Math.floor((t * c) / D + h(2)), yy = y0 - l + (((t * c) / D + h(2)) % 1) * D, X = x + (hash2(i, lap, sd) - 0.5) * 18, ya = Math.max(y0, yy), yb = Math.min(y1, yy + l); if (yb <= ya) continue;
    q.globalAlpha = ga * a0 * (0.4 + 0.5 * h(6)); q.fillStyle = TDH_W[h(7) > 0.72 ? 3 : h(7) > 0.4 ? 2 : h(7) > 0.18 ? 1 : 0]; const st = Math.max(1, Math.round(1 / Math.max(0.05, Math.abs(sl)))); for (let y = Math.round(ya); y < yb; y += st) q.fillRect(Math.round(X - (y - y0) * sl), y, 1, Math.min(st, Math.ceil(yb - y)));
    if (yy + l > y1 && o.sp !== false) { q.fillStyle = '#e8f2ff'; const xx = Math.round(X - (y1 - y0) * sl), b = Math.round(y1), r = 1 + Math.round(3 * h(8)); q.fillRect(xx - r, b - r, 1, 1); q.fillRect(xx + r, b - r, 1, 1); q.fillRect(xx, b, 1, 1); }
  }
  q.globalAlpha = ga;
}
// one lot of it, all at once, and it leans the way the rain does: x y1 where it lands, y0 what lets go of it, w how wide, s since it was let go
const TDH_DROP = 0.15, TDH_SL = 0.24, TDH_WP = ['#2a4690', '#4a6cb8', '#7f9fdc', '#bcd3f4', '#f2f8ff'];
function tdhPour(q, x, y0, y1, w, s, seed) {
  const f = clamp(s / TDH_DROP, 0, 1), V = 1350, ga = q.globalAlpha, H = y1 - y0, m = Math.round(w * 1.25);
  for (let i = 0; i < m; i++) {
    const h = k => hash2(i, k, seed + 40), d = (i / (m - 1) - 0.5) * 2, ed = 1 - d * d, X0 = x + (i - m / 2) * 0.8 * (0.86 + 0.2 * f), yh = Math.min(y1 + 10 * h(6) * (1 - ed), y0 + H * Math.pow(f, 1.3) * 1.06 - (f < 1 ? 34 * h(2) * (1.25 - ed) : 0)), te = TDH_DROP + 0.02 + 0.17 * h(3) * (0.4 + 0.6 * ed), yt = s > te ? y0 + (s - te) * V * 0.72 : y0 - 10 * h(1); if (yh - yt < 2) continue;
    const L = 13 + 24 * h(4), of = s * V * (0.82 + 0.3 * h(5)) + 300 * h(7);
    for (let c = Math.floor((yt - of) / L); c * L + of < yh; c++) { const v = hash2(i, c & 1023, seed + 3) + 0.2 * ed; if (v < 0.24) continue; const a = Math.max(yt, c * L + of), b = Math.min(yh, c * L + of + L - 2); if (b <= a) continue; q.globalAlpha = ga * (0.5 + 0.42 * ed); q.fillStyle = TDH_WP[v > 1.1 ? 3 : v > 0.84 ? 2 : v > 0.5 ? 1 : 0]; for (let y = Math.round(a); y < b; y += 4) q.fillRect(Math.round(X0 + (y1 - y) * TDH_SL), y, 1, Math.min(4, Math.ceil(b - y))); if (v > 0.98) { q.globalAlpha = ga; q.fillStyle = TDH_WP[4]; q.fillRect(Math.round(X0 + (y1 - b) * TDH_SL), Math.round(b) - 4, 1, 4); } }
  }
  q.globalAlpha = ga;
}
// what it does when it lands: up and out, and down again
function tdhCrown(q, x, y, s, R, seed, n = 30, o = {}) { const ga = q.globalAlpha, up = o.up || 1; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, seed + 90), l = 0.3 + 0.34 * h(1); if (s > l) continue; const a = (-90 + (i / (n - 1) - 0.5) * (o.fan || 168)) * D2R, v = R * (2.6 + 2.6 * h(2)), vx = Math.cos(a) * v, vy = Math.sin(a) * v * (0.7 + 0.4 * h(3)) * up, G = R * 15, X = x + (h(7) - 0.5) * R * 0.7 + vx * s, Y = y + vy * s + G * s * s / 2, VY = vy + G * s, D = Math.hypot(vx, VY) || 1, m = (4 + 10 * h(4)) * (1 - s / l * 0.7) * Math.max(0.7, R / 26); for (let j = 0; j < m; j++) { q.fillStyle = TDH_WP[j < 2 ? (h(5) > 0.55 ? 4 : 3) : j < m * 0.6 ? 2 : 1]; const z = j < m * 0.45 && h(6) > 0.5 ? 2 : 1; q.fillRect(Math.round(X - vx / D * j), Math.round(Y - VY / D * j), z, z); } } q.globalAlpha = ga; }
// ================================================================ WHAT IT DOES WHEN IT LANDS
// it goes out along the grass both ways, one long roll each, the front of it the biggest, and it thins out from where it landed. x gy where, R how far, z how big, H: the lumps as they were when it landed (they're squashed flat, and that's where it comes from)
function tdhSurge(t0, x, gy, o = {}) {
  const R = o.R || 120, z = o.z || 1, life = o.life || 1.35, n = o.n || 11, sd = o.seed || 1, key = o.key || '', H = o.H || [], W = o.side ? [o.side] : [-1, 1];
  const roll = (s, near) => {
    const L = [], D = R * (1 - Math.exp(-s * 4.4)) + 10; for (const l of H) { const h = hash2(l[4] * 9 | 0, 3, 7), g = clamp(s / 0.13, 0, 1), e = clamp((s - 0.02 - 0.07 * h - 0.0011 * Math.abs(l[0] - x)) / 0.15, 0, 1); if (e >= 1 || (l[2] > 10) !== near) continue; L.push([x + (l[0] - x) * (1 + 0.9 * g), lerp(l[1], gy - l[3] * 0.34 + (l[1] - gy) * 0.2, g), l[2], l[3] * (1 + 0.18 * g), l[4], l[5], (l[6] || 0) + 0.2, e]); }
    for (const d of W) for (let i = 0; i < n; i++) { const h = k => hash2(i, k, sd * 7 + (d > 0 ? 11 : 23)), f = (i + 0.7 + 0.5 * h(1)) / n; if ((h(2) > 0.5) !== near) continue; const e = clamp((s - 0.1 - 0.6 * f * (life / 1.35)) / 0.46, 0, 1); if (e >= 1) continue; const top = i > n - 5 && i % 2 ? 1 : 0, r = (11 + 17 * Math.pow(f, 1.3)) * z * (0.8 + 0.4 * h(3)) * smooth(clamp(s / 0.14, 0, 1)) * (1 + 0.12 * s) * (near ? 0.74 : 1); L.push([x + d * (6 + D * f * (0.94 + 0.12 * h(4))), gy + (near ? 6 : -4) - r * 0.42 - top * r * (0.9 + 0.3 * Math.sin(s * 5 + i)) - 8 * s * f, (near ? 12 : -4) + 4 * h(5), r, d * (s * 5.4 / (0.7 + f) + i), i % 5, 0.15 + 0.2 * f, e]); }
    return L;
  };
  for (const f of [false, true]) sfkStand(t0, life, o.y ? o.y + (f ? 1 : 0) : f ? gy + 5 : gy - 3, (q, s, t) => tdhCloud(q, () => roll(s, f), t, { key: 'u' + (f ? 1 : 0) + key, v0: o.v0 ?? 2.05, T: o.T, hz: 45 }));
}
// what held it up: it sags, and it's only rain
function tdhSag(t0, L, y, o = {}) { const life = o.life || 0.95; sfkStand(t0, life, y, (q, s, t) => { tdhCloud(q, () => L.map((l, i) => { const h = hash2(i, 6, 83); return [l[0] + 3 * Math.sin(s * 6 + i), l[1] + 26 * s * s + 10 * s * h, l[2], l[3] * (1 - 0.3 * s), l[4] + s * 0.8 * (i & 1 ? 1 : -1), l[5], (l[6] || 0) - 0.2, clamp((s - 0.04 - 0.24 * h) / 0.6, 0, 1)]; }), t, { key: 'sg' + (o.key || ''), T: o.T, v0: o.v0 ?? 2.2, hz: 40 }); }); }
// the dark of it on the grass, before it's got there
function tdhShade(q, x, y, w, k) { if (k <= 0) return; const ga = q.globalAlpha; q.fillStyle = '#071230'; for (const [m, a] of [[1, 0.24], [0.66, 0.26]]) { q.globalAlpha = ga * a * k; const W = w * m, H = w * 0.24 * m; for (let j = -Math.floor(H); j <= H; j++) { const e = Math.round(W * Math.sqrt(1 - (j / (H + 0.5)) ** 2)); q.fillRect(Math.round(x - e), Math.round(y + j), e * 2, 1); } } q.globalAlpha = ga; }
const TDH_G = ['#0c1c34', '#1c4054', '#3c7064', '#84a068', '#fcec9c'];
const TDH_SZ = [0.5, 0.52, 0.68, 0.85, 1], tdhV3 = (A, B, k) => A.map((q, i) => lerp(q, B[i], k));
// two ways it's held: up over you, so that you can see its fingers, and on the way down
const TDH_UPF = [-0.5, -0.2, 0.8], TDH_UPU = [-0.2, -0.9, -0.35], TDH_DNF = [-0.34, 0.42, 0.84], TDH_DNU = [-0.3, -0.88, 0.28];
// where the fist is s seconds in, and everything about it. Gives the lumps
function tdhFistAt(S, u, s) {
  const z = TDH_SZ[S.k], g = S.g, T = S.T[0], A = [g.x + 26 + 44 * z, g.y - 62 - 104 * z], B = [A[0] + 40 * z, A[1] - 26 * z], H = [g.x + 10 * z, g.y - 42 - 40 * z], src = [u.x + 18 + 6 * S.k, u.y - [40, 46, 104, 158, 196][S.k], -20], L = [], gr = clamp((s - S.up) / (S.form - S.up), 0, 1), bk = tdhS(S.shut - 0.1, S.go, s), dn = clamp((s - S.go) / (T - S.go), 0, 1), d3 = dn * dn * (0.4 + 0.6 * dn), sh = tdhCalm() ? 0 : bk * (1 - dn) * 1.5 * Math.sin(s * 61), be = tdhCalm() ? 0 : 3 * Math.sin(s * 2.1);
  const x = lerp(lerp(A[0], B[0], bk), H[0], d3) + sh, y = lerp(lerp(A[1], B[1], bk) + be * (1 - dn), H[1], d3), sd = (S.shut - S.form) / 5, c = [0, 1, 2, 3].map(j => tdhS(S.form - 0.1 + sd * (3 - j) * 0.9, S.form - 0.1 + sd * (3 - j) * 0.9 + sd * 2, s));
  const o = tdhHand(L, { x, y, z: 10, s: 1.06 * z * (1 + 0.05 * bk), F: tdhV3(tdhV3(TDH_UPF, [-0.4, -0.42, 0.8], bk), TDH_DNF, d3), U: tdhV3(tdhV3(TDH_UPU, [-0.28, -0.84, -0.48], bk), TDH_DNU, d3), c, th: tdhS(S.shut - sd * 1.6, S.shut + 0.06, s), sp: 1 - tdhS(S.form, S.shut, s), g: gr, from: src });
  if (S) S.nh = L.length; tdhLimb(L, src, [lerp(src[0], x, 0.42) + 10, Math.min(src[1], o.wr[1]) - 84 * z, -16], o.wr, 46 * z + 6, 26 * z, 10, gr); return L;
}
// ================================================================ WHAT GOES WITH EACH ONE
function tdhPlay(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), S = a.sf, { T0, play, at, shake, light, av } = X; if (!S || !S.m || !av) return; const u = a.actor, Bl = a.blows, z = TDH_SZ[S.k ?? 4], sun = (x, y, r, T, k = 0.3) => light(x, y, r, T, k, 0.3, [255, 236, 190]), grass = (x, y, T, n, sp, seed) => { for (const d of [-1, 1]) a6Toss(x + 8 * d, y + 2, T, n, TDH_G, { sp, a: d < 0 ? -150 : -30, fan: 50, w: 26, y: y + 4, floor: y + 6, len: 5, seed: seed + d }); };
  if (S.m === 'fist') {
    const g = S.g, T = S.T[0], L = [S.up, S.form, S.shut]; at('b', T0 + 0.02, T1 => play('tdhBreath', T1, { L: S.form * 0.9 })); at('r', T0 + S.up, T1 => {
      play('tdhBoil', T1, { L: S.form - S.up + 0.3, g: z }); sfkStand(T1, T - S.up + 0.1, g.y + 0.5, (q, s, t1) => { if (S.bst) return; tdhCloud(q, () => tdhFistAt(S, u, Math.min(T, s + S.up)), t1, { key: 'f', v0: 2.25, l: [0.56, -0.72, 0.36], ao: 1, un: [g.y - 118 * z, 70, 0.9], hz: s + S.up > S.go ? 0 : 34 }); });
      sfkStand(T1, T - S.up + 0.05, -5e4, (q, s) => { const q1 = s + S.up; tdhShade(q, g.x + 24 * (1 - tdhS(S.go, T, q1)), g.y + 2, (40 + 26 * tdhS(S.go, T, q1)) * z + 6, tdhS(S.form * 0.6, S.shut, q1)); }); sfkStand(T1, T - S.up + 0.5, g.y + 0.4, (q, s, t1) => { const q1 = s + S.up, k = tdhS(S.form * 0.7, S.shut, q1) * (1 - tdhS(T, T + 0.5, q1)); if (k > 0) tdhFall(q, t1, { x0: g.x - 20 * z, x1: g.x + 110 * z, y0: () => g.y - 58 - 62 * z, y1: () => g.y + 3, n: 100 * z * k, seed: 11 }); });
    }); L.slice(1).forEach((q, i) => { if (!i) for (let j = 0; j < 4; j++) at('k' + j, T0 + S.form + (S.shut - S.form) * (j + 0.8) / 5, T1 => play('tdhFold', T1, { k: 1 - 0.07 * j, g: z })); }); at('t', T0 + S.shut, T1 => play('tdhRoll', T1, { L: 0.6 + (S.go - S.shut), g: 0.7 * z })); at('g', T0 + S.go, T1 => play('tdhFallS', T1, { L: T - S.go, g: z }));
    X.hit(0, (b, x, y, no, v) => { play('tdhLand', b.L, { g: (no ? 0.5 : 1) * (0.6 + 0.4 * z) }); shake(b.L, no ? 4 : 5 + 7 * z, 0.4); { S.bst = true; const L = tdhFistAt(S, u, S.T[0]); tdhSurge(b.L, g.x, g.y + 3, { R: 60 + 100 * z, z: 0.5 + 0.6 * z, H: L.slice(0, S.nh) }); tdhSag(b.L, L.slice(S.nh), g.y - 3.4); } grass(g.x, g.y, b.L, Math.round(12 + 14 * z), 150 + 90 * z, 13); sun(g.x, g.y - 30, 120 * z + 40, b.L, 0.24); sfkStand(b.L, 1.3, 4.4e5, (q, s, t1) => tdhFall(q, t1, { x0: g.x - 70 * z, x1: g.x + 96 * z, y0: x1 => g.y - (150 - 60 * hash2(Math.round(x1), 1, 5)) * z * (1 - 0.7 * clamp(s / 1.2, 0, 1)), y1: () => g.y + 5, n: 90 * z * (1 - clamp(s / 1.25, 0, 1)), seed: 17 })); void v; }); return;
  }
  if (S.m === 'step') {
    const g = S.g, [T1, T2] = S.T, X0 = S.X - 15, gyA = g.y + 4; at('b', T0 + 0.02, T => play('tdhBreath', T, { L: 0.5 }));
    // the stairs, and what's under them. n: whether there's anything between them and the grass
    at('s', T0 + 0.02, Ts => {
      const st = S.S, stair = s => { const L = [], gone = s > T2 ? (s - T2) : -1; st.forEach(([t0, x, gy, h], i) => { const p = smooth(clamp((s - t0 + 0.3 * S.tm + 0.06) / 0.34, 0, 1)); if (p <= 0) return; const w = s - t0, dip = w > 0 ? 5 * Math.exp(-6 * w) * Math.cos(15 * w) : 0, y = u.y + gy - h + dip, e = gone < 0 ? 0 : clamp((gone - 0.1 * (4 - i)) / 0.7, 0, 1); if (e >= 1) return; for (const [dx, r, zz] of [[-29, 11.5, 3], [-16, 15, 7], [-2, 16.5, 9], [12, 15.5, 7], [25, 13, 3]]) { const rr = r * (0.4 + 0.6 * p) * (0.84 + 0.18 * z); L.push([x + dx, y + rr * 0.86 + (1 - p) * 30, zz, rr, i * 3 + dx * 0.1, (i + (dx & 3)) % 5, 0.3, e]); }
        const hh = h - 24, n = [0, 0, 1, 2, 3][S.k]; for (let j = 0; j < 4 && j * 27 < hh; j++) for (let m = 0; m < (j ? n : Math.min(n, 2)); m++) { const H = k => hash2(i * 5 + j, m + k * 3, 3), q = smooth(clamp(p * 1.7 - 0.13 * j - 0.1 * m, 0, 1)), r = (20 + 4.5 * j + 5 * H(1)) * q, X = x + 4 + (m - (n - 1) / 2) * 24 + 8 * (H(2) - 0.5), Y = Math.min(u.y + gy - r * 0.5, y + 34 + j * 27 + 8 * H(3)); if (r > 2) L.push([X, Y, -6 - 3 * j + 4 * H(4), r, i + j * 2 + m, (i + j + m) % 5, -0.15, e]); } }); return L; };
      sfkStand(Ts, T2 + 1.0, () => Math.min(av.y, g.y) - 0.5, (q, s, t1) => tdhCloud(q, () => stair(s + 0.02), t1, { key: 'st', v0: 2.5, hz: 40 }));
      // the one that's you, and the small one that takes them home
      sfkStand(Ts, T2 + 1.75, () => (av.y > g.y ? Math.max(g.y + 0.2, av.y - 0.3) : av.y - 0.3), (q, s0, t1) => { const s = s0 + 0.02; if (s < S.at - 0.1) return; const p = tdhS(S.at - 0.1, S.at + 0.2, s), y = av.y + (av.lift || 0), fx = av.x - 7, sq = s > T1 - 0.05 && s < T1 + 0.2 ? Math.sin(Math.PI * clamp((s - T1 + 0.05) / 0.25, 0, 1)) : s > T2 - 0.05 && s < T2 + 0.3 ? Math.sin(Math.PI * clamp((s - T2 + 0.05) / 0.35, 0, 1)) : 0, end = 1 - tdhS(T2 + 1.1, T2 + 1.7, s), W = s > T2 ? 0.8 : 1; tdhCloud(q, [[-25, 9.6, 11], [-12, 11.6, 13.6], [2, 12, 14], [16, 11, 13], [28, 9, 10.6], [-4, 21, 12], [12, 20, 11]].map(([dx, dy, r], i) => [fx + dx * W * (1 + 0.5 * sq), y + dy * (1 - 0.45 * sq), i, r * p * end * (1 - 0.2 * sq), i * 2 + s * 0.6, i % 5, 0.4, 0]), t1, { key: 'sl', v0: 2.6 }); });
    }); S.S.forEach(([q, x], i) => at('p' + i, T0 + q, T => { play('tdhPad', T, { k: 1 + 0.08 * i }); void x; }));
    [T1, T2].forEach((Tq, i) => at('d' + i, T0 + Tq - 0.2, T => play('tdhFallS', T, { L: 0.2, g: 0.5 + 0.2 * i })));
    for (const i of [0, 1]) X.hit(i, (b, x, y, no) => { play('tdhLand', b.L, { g: (no ? 0.4 : 0.62 + 0.24 * i), k: 1.35 - 0.2 * i }); shake(b.L, no ? 2.4 : 4 + 4 * i, 0.26); const yy = u.y + S.gy - TDH_HD, n = 9 + 5 * i, L = []; for (let j = 0; j < n; j++) L.push([X0 + (j / (n - 1) - 0.5) * 46, yy + 10 + 6 * hash2(j, 2, 5), j % 2 ? 6 : -6, 11 + 5 * hash2(j, 1, 9), j, j % 5, 0.3, 0]); tdhSurge(b.L, X0, gyA - (i ? 0 : 20), { R: 46 + 44 * i + 16 * z, z: 0.52 + 0.2 * i + 0.16 * z, H: L, life: 0.95 + 0.2 * i, key: 's' + i, seed: 3 + i * 5, n: 7 + 3 * i }); grass(g.x, g.y, b.L, 7 + 7 * i, 130 + 40 * i, 23 + i * 3); }); return;
  }
  if (S.m === 'wall') {
    // it's the mountain itself. It goes back, with them, and then it comes over and lies on you, and they lean on it
    const R0 = S.R0, [T1, T2, T3] = S.T, y0 = Math.min(...R0.H.map(h => h.y)), D = u.x - 6 - (R0.cx - 16), pr = T => s => (s < T - 0.24 ? 0 : s < T - 0.09 ? -smooth((s - T + 0.24) / 0.15) : s < T + 0.02 ? lerp(-1, 1, smooth((s - T + 0.09) / 0.11)) : 1), p2 = pr(T2), p3 = pr(T3);
    const adv = s => { const e = clamp((s - T1 * 0.42) / (T1 * 0.58), 0, 1), out = tdhS(T3 + 0.34, T3 + 1.15, s); return (e * e * (0.55 + 0.45 * e) + 0.07 * p2(s) + 0.09 * p3(s)) * (1 - out); }, hit = s => Math.max(0, ...S.T.map(T => (s >= T ? Math.exp(-(s - T) * 5.5) : 0)));
    at('b', T0 + 0.02, T => { play('tdhBreath', T, { L: T1 * 0.4 }); TDC.wl = { y: y0 - 1.2, t1: T0 + T3 + 1.2, at: t1 => { const s = t1 - T0; return { adv: adv(s), D, hit: hit(s), dy: 58 + 16 * hit(s) }; }, under: (q, t1) => { const k = Math.min(1, adv(t1 - T0)); if (k > 0.05) tdhShade(q, u.x + 60 - D * 0.86 * k, R0.cy + 16, 100 + 90 * k, k); } }; }); at('r', T0 + T1 * 0.36, T => play('tdhBoil', T, { L: T1 * 0.66, g: 1.1 * z }));
    at('w', T0 + T1 * 0.3, Ts => {
      // it's round your knees as well
      const ft = s => { const L = [], k = tdhS(T1 - 0.12, T1 + 0.05, s), e = clamp((s - T3 - 0.3) / 0.7, 0, 1); if (k <= 0 || e >= 1) return L; R0.H.forEach((g, m) => { for (let i = 0; i < 6; i++) { const h = j => hash2(i + m * 9, j, 97), r = (7 + 8 * h(1)) * k * (0.7 + 0.35 * z) * (1 + 0.3 * hit(s)); L.push([g.x + 30 - i * 11 - 26 * (p2(s) + p3(s) > 0 ? 0.3 : 0) + 6 * h(2), g.y + 8 - r * 0.3 + 5 * h(3), i & 1 ? 4 : -2, r, i * 2 + m - s * 2, (i + m) % 5, 0.15, clamp(e * 1.6 - 0.6 * h(4), 0, 1)]); } }); return L; };
      sfkStand(Ts, T3 + 1.1 - T1 * 0.3, 4.4e5, (q, s0, t1) => tdhCloud(q, () => ft(s0 + T1 * 0.3), t1, { key: 'w1', v0: 2.2, hz: 36 })); sfkStand(Ts, T3 + 1.3 - T1 * 0.3, 4.3e5, (q, s0, t1) => { const s = s0 + T1 * 0.3; tdhFall(q, t1, { x0: R0.x0 - 40, x1: R0.x1 + 90, y0: () => R0.cy - 60 - 90 * z, y1: x => R0.cy + 56 * Math.sin(x * 1.7), n: 60 * z * tdhS(T1 - 0.1, T1 + 0.2, s) * (1 - tdhS(T3 + 0.5, T3 + 1.2, s)), seed: 41, a: 0.6 }); });
    });
    [T1, T2, T3].forEach((Tq, i) => { at('p' + i, T0 + Tq - 0.2, T => play('tdhPush', T, { g: (0.8 + 0.2 * i) * (0.6 + 0.4 * z) })); at('h' + i, T0 + Tq, T => { play('tdhLand', T, { g: (0.6 + 0.2 * i) * (0.6 + 0.4 * z), k: 1.1 }); shake(T, (3.4 + 2.2 * i) * (0.6 + 0.4 * z), 0.3); for (const h of R0.H) a6Toss(h.x + 8, h.y + 2, T, 7 + 3 * i, TDH_G, { sp: 190, a: -158, fan: 40, w: 20, y: h.y + 4, floor: h.y + 6, len: 6, seed: 31 + i }); if (i === 2) tdhSurge(T + 0.06, R0.x0 - 26, R0.cy + 12, { R: 70 + 60 * z, z: 0.4 + 0.5 * z, side: -1, n: 9, key: 'w', seed: 5 }); }); }); return;
  }
  if (S.m === 'sky') { X.hit(0, () => { shake(Bl[0].L, 5, 0.4); play('tdhLand', Bl[0].L, { g: 0.8, k: 1.3 }); }); const E = Bl.map((b, i) => [b, i]).filter(([b]) => b.def.tdhEnd); Bl.forEach((b, i) => { const n = b.def.tdhI; X.hit(i, (bb, x, y, no, v) => { if (!v) return; if (!n) { a6Toss(v.u.x + 10, v.u.y + 2, bb.L, 12, TDH_G, { sp: 260, a: -166, fan: 44, w: 24, y: v.u.y + 4, floor: v.u.y + 8, len: 8, seed: 41 + i }); return; } if (n > 3) return; play('tdhSplash', bb.L, { g: no ? 0.5 : 1.1 }); shake(bb.L, no ? 1.2 : 3.4, 0.18); sfkStand(bb.L, 0.62, v.u.y + 3, (q, s) => tdhLash(q, v.u.x - 6, v.u.y - (no ? 46 : 24), s, 25, 51 + i, no ? 14 : 38)); }); }); if (E.length && E.every(([b]) => b.grade === 'clean') && !S.cl) { S.cl = true; S.op = S.T[4] + 0.1; S.sn = S.T[4] + 0.8; } return tdhWeather(V, a, t, due, dir, X); }
  if (S.m === 'rain') {
    const R0 = S.R0, Z = S.T[4], ye = R0.cy - 288, Y0 = 62 + ye * 0.4, dk = s => {          // what's over you: it comes out along the sky from the top of the mountain, and there's less and less of it
      const L = [], src = [u.x + 20, u.y - [40, 60, 110, 170, 210][S.k], -10], n = Math.round(9 + 4 * S.k), x0 = R0.x0 - 56 - 10 * S.k, x1 = u.x - 10, left = 1 - 0.3 * tdhS(S.T[0], Z, s) - 0.7 * tdhS(Z + 0.05, Z + 0.95, s), wn = tdhCalm() ? 0 : 1; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 71), f = i / (n - 1), p = smooth(clamp((s - 0.3 * S.tm - 0.55 * (1 - f) * S.over * 0.55) / (S.over * 0.55), 0, 1)); if (p <= 0) continue; const X = lerp(x0, x1, f), Y = Y0 - 6 + 16 * h(2) - 14 * (i & 1); L.push([lerp(src[0], X, p) + wn * 5 * Math.sin(s * 0.8 + i), lerp(src[1], Y, p), i & 1 ? 4 : -6, (27 + 5 * S.k + 9 * h(1)) * (0.35 + 0.65 * p) * (0.55 + 0.45 * left), i * 1.9 + wn * s * 0.25 * (i & 1 ? 1 : -1), i % 5, -0.2, clamp((1 - left) * 1.35 - 0.35 * h(3), 0, 1)]); }
      Bl.forEach((b, i) => { const v = X.tv(b), T = S.T[i], k = s < T - 0.1 ? smooth(clamp((s - T + 0.52) / 0.36, 0, 1)) : 1 - smooth(clamp((s - T + 0.1) / 0.24, 0, 1)); if (k <= 0 || !v) return; const x = v.u.x + 2 + TDH_SL * (v.u.y - 36 - Y0 - 34), y = Y0 + 16; for (const [dx, dy, r] of [[-15, 2, 19], [14, 0, 20], [0, 15, 20], [1, 28, 14]]) L.push([x + dx, y + dy * k, 14, r * (0.5 + 0.5 * k), dx + i, (i + (dx & 3)) % 5, -0.7, 0]); }); return L;
    };
    at('b', T0 + 0.02, T => play('tdhBreath', T, { L: S.over * 0.7 })); at('r', T0 + 0.3 * S.tm, Ts => { play('tdhBoil', Ts, { L: S.over, g: 0.8 }); const o = 0.3 * S.tm; sfkStand(Ts, Z + 1.0 - o, -4e4, (q, s0, t1) => tdhCloud(q, () => dk(s0 + o), t1, { key: 'd', v0: 2.0, hz: 34, un: [Y0 - 14, 46, 2.6] })); sfkStand(Ts, Z + 0.9 - o, -4.5e4, (q, s0) => { const s = s0 + o; q.globalAlpha = 0.3 * tdhS(S.over * 0.4, S.over, s) * (1 - tdhS(Z + 0.1, Z + 0.9, s)); q.fillStyle = '#0a1844'; q.fillRect(-8, -8, 656, 376); q.globalAlpha = 1; }); });
    at('l', T0 + S.over - 0.24, Ts => { const o = S.over - 0.24; play('tdhRainS', Ts, { L: Z - o + 0.7 }); sfkStand(Ts, Z + 0.7 - o, 4.4e5, (q, s0, t1) => { const s = s0 + o; tdhFall(q, t1, { x0: R0.x0 - 60, x1: R0.x1 + 130, y0: () => Y0 + 8, y1: x => R0.cy + 62 * Math.sin(x * 1.7), n: 96 * tdhS(0, 0.3, s0) * (1 - tdhS(Z + 0.1, Z + 0.7, s)), seed: 21, a: 0.75 }); }); });
    Bl.forEach((b, i) => { const w = i === 4 ? 34 : 25; X.pre(i, TDH_DROP, 'q', (bb, T, v) => { if (!v) return; play('tdhPourS', T, { k: 1 + 0.06 * (i % 3) - (i === 4 ? 0.2 : 0), g: i === 4 ? 1.1 : 0.85 }); const vv = v; sfkStand(T, 0.62, () => vv.u.y + 0.5, (q, s) => tdhPour(q, vv.u.x + 1, Y0 + 36, vv.u.y - (rfeOut(b) ? 6 : 34), w, s, 7 + i * 9)); }); X.hit(i, (bb, x, y, no, v) => { play('tdhSplash', bb.L, { g: no ? 0.5 : i === 4 ? 1.2 : 0.9 }); shake(bb.L, no ? 1.2 : i === 4 ? 5 : 2.6, 0.16); void x; void y; if (v) sfkStand(bb.L, 0.66, v.u.y + 3, (q, s) => { if (!no) tdhCrown(q, v.u.x, v.u.y - 35, s, w * 0.72, 51 + i, i === 4 ? 40 : 26, { fan: 196, up: 0.72 }); tdhCrown(q, v.u.x, v.u.y + 1, s - 0.03, w * 0.8, 71 + i, i === 4 ? 34 : 22, { fan: 172, up: 0.8 }); }); }); }); return;
  }
}
// ================================================================ WEATHER
// how dark it's gone. op: it lets go of you. sn: it's only mist
const tdhDark = (S, s) => tdhS(S.in0 + 0.5, S.in1, s) * (1 - tdhS(S.op ?? S.open, (S.sn ?? S.sun) + 0.4, s));
// the sky, coming over: rows of it, small out at the edge of the sea and as big as houses by the time they're over you
function tdhSkyL(S, s) {
  const L = [], q = tdhK(S.in0, S.in1, s), er = tdhS(S.op ?? S.open, (S.sn ?? S.sun) + 0.2, s); if (q <= 0 || er >= 1) return L; const P = Math.pow(q, 1.3) * 0.99 + (tdhCalm() ? 0 : 0.022 * Math.max(0, s - S.in1)) + 0.002;
  for (let j = 0; j < 15; j++) for (let m = 0; m < 64; m++) {
    const h0 = hash2(m, j, 129), u = j / 15 + P + 0.13 * (h0 - 0.5) + 0.05 * Math.sin(m * 0.42 + j), lap = Math.floor(u); if (lap < 1) continue; const f = u - lap, d = 6 * Math.pow(0.075, f), tz = m ? Math.log2(m & -m) : 6, p = clamp(tz - Math.log2(64 / (11.5 * d)) + 1, 0, 1); if (p < 0.03) continue;
    const h = k => hash2(m + lap * 64, j, 130 + k), r = 60 / d * (0.72 + 0.86 * h(3) * h(9) + 0.3 * h(10)) * smooth(p) * Math.min(1, 0.35 + f * 7), x = 320 + (m + 0.9 * h(1) - 32) * 14.6 * (0.7 + 0.62 * f), tw = flbNoise(x / 74, lap * 3.1 + j * 0.3, 171), y = 168 - 112 / d + (h(2) - 0.5) * 46 / d - 54 / d * (tw - 0.42), g = Math.exp(-Math.hypot((x - 566) / 170, (y - 172) / 88)); if (y + r < -8 || x + r < -8 || x - r > 648) continue; L.push([x, y, -d * 12, r * (0.72 + 0.62 * tw), h(4) * 6 + s * 0.12 * (h(6) - 0.5), Math.floor(h(5) * 5), 3.6 * g - 0.7 + 0.5 * (h(7) - 0.5), er > 0 ? clamp(er * 1.7 - 0.7 * h(8), 0, 1) : 0]);
  }
  return L;
}
// and over the hill behind you, and down it
function tdhSpillL(S, s) { const L = [], A = tdhS(S.in0 + 1.0, S.in1 - 0.7, s) * (1 - tdhS(S.shut + 0.1, S.shut + 1.0, s)); if (A <= 0) return L; for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) { const c = j / 4 + (s - S.in0) * 0.44 + 0.16 * Math.sin(i * 0.55 + j * 2) , lap = Math.floor(c), f = c - lap, h = k => hash2(i + lap * 26, k, 143 + j), x = -24 + 27 * (i + 0.7 * h(1)) - 46 * f, y = duneHill(x) - 10 + 84 * Math.pow(f, 1.6), r = (15 + 17 * f) * (0.75 + 0.5 * h(3)) * (0.75 + 0.25 * A); L.push([x, y - r * 0.42, 20 * f, r, i - f * 3.4, (i + j) % 5, 2.4 * Math.exp(-Math.abs(x - 566) / 120) - 0.1, clamp(Math.max((f - 0.46) / 0.46, 1 - f * 7) + 0.2 * (h(4) - 0.5) + 1.1 * (1 - A), 0, 1)]); } return L; }
// what's left of the light: everything goes down to blue but for round where the sun's coming up
let tdhDkC = null; const tdhDk = () => { if (tdhDkC) return tdhDkC; const c = tdhDkC = document.createElement('canvas'), W = c.width = 328, H = c.height = 188, g = c.getContext('2d'), I = g.createImageData(W, H), X = new Uint32Array(I.data.buffer), T = tdhPal(['#1c2a66', '#2a3a7c', '#3f5092', '#6872a4', '#a898ac', '#dcc0a4', '#fce4b0', '#fff8e0']); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const k = 8.6 * Math.exp(-Math.hypot((x * 2 - 8 - 570) / 170, (y * 2 - 8 - 182) / 66) * 1.05), c2 = T[clamp(Math.floor(k + bayer(x, y)), 0, 7)]; X[i] = 0xff000000 | c2[2] << 16 | c2[1] << 8 | c2[0]; } g.putImageData(I, 0, 0); return c; };
// the hand it's made. By shut it's a fist; from come it's on its way
const tdhM3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function tdhBigL(S, u, s) {
  const L = [], R0 = S.R0, T5 = S.T[4], k = tdhK(S.come, T5, s), e1 = smooth(clamp(k / 0.82, 0, 1)), e2 = Math.pow(clamp((k - 0.76) / 0.24, 0, 1), 2.4), g = tdhK(S.in1 - 0.5, S.shut - 0.45, s), wn = tdhCalm() ? 0 : 1, C = [0, 1, 2, 3].map(j => 0.1 + 0.9 * tdhS(S.shut - 0.62 + 0.1 * (3 - j), S.shut - 0.26 + 0.1 * (3 - j), s)), D = [R0.cx + 6, R0.cy - 24]; if (g <= 0) return L;
  const x = lerp(lerp(350, R0.cx + 40, e1), D[0], e2) + wn * 3 * Math.sin(s * 0.7), y = lerp(lerp(76, 112, e1), D[1], e2) + wn * 2 * Math.sin(s * 0.9 + 1), z = lerp(lerp(1.62, 2.55, e1), 4.3, e2);
  const o = tdhHand(L, { x, y, z: 0, s: z, F: tdhM3([-0.5, -0.2, 0.8], [-0.34, 0.42, 0.84], e2), U: tdhM3([-0.2, -0.9, -0.35], [-0.3, -0.88, 0.28], e2), c: C, th: tdhS(S.shut - 0.24, S.shut + 0.06, s), sp: 1 - C[0], g, from: [u.x - 20, 0, -40] }); S.nB = L.length; if (wn) for (let i = 0; i < L.length; i++) L[i][4] += 0.05 * s * (i & 1 ? 1 : -1);
  tdhLimb(L, [u.x + 120, -10, -90], [lerp(u.x + 50, x, 0.35), lerp(-20, -70, e1) + 60 * e2, -50], o.wr, 62 + 18 * z, 27 * z, 11, clamp(g * 1.6, 0, 1)); return L;
}
// and then it's open, and you're in it
function tdhPalmL(S, s, near) {
  const L = [], R0 = S.R0, op = S.open, y1 = Math.max(...R0.H.map(h => h.y)), e = tdhS(S.sun - 0.3, S.sun + 0.8, s), M = [], fo = 1 - tdhS(op - 0.25, op + 0.6, s), up = tdhS(op, S.sun, s); const o = tdhHand(M, { x: R0.cx + 16, y: R0.cy + 18 - 5 * up, z: 0, s: 1.86, F: [-0.64, -0.56, -0.52], U: [-0.2, 0.82, -0.54], c: [0.3, 0.27, 0.3, 0.36].map((c, i) => c + (0.66 - 0.06 * i) * fo + 0.03 * Math.sin(s * 1.3 + i)), th: 0.5 * fo, sp: 1.5, e, li: 0.1 });
  tdhLimb(M, [R0.cx + 330, R0.cy + 190, 40], [R0.cx + 230, R0.cy + 130, 20], o.wr, 84, 62, 6, 1, { e: Math.min(1, e * 1.2) }); for (const l of M) if ((l[1] - l[3] * 0.84 > y1 - 9) === near) L.push(l); return L;
}
// rain with the wind behind it: long, and nearly flat
const TDH_SS = 0.34;
function tdhDrive(q, t, n, seed, a0 = 1) { const ga = q.globalAlpha; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, seed + 860), l = 16 + 40 * h(3), D = 700 + l, v = (900 + 520 * h(5)), c = t * v / D + h(2), lap = Math.floor(c), X = 660 - (c - lap) * D, Y = -70 + 500 * hash2(i, lap, seed + 861) + (660 - X) * TDH_SS - 110; q.globalAlpha = ga * a0 * (0.35 + 0.55 * h(6)); q.fillStyle = TDH_W[h(7) > 0.8 ? 3 : h(7) > 0.5 ? 2 : h(7) > 0.2 ? 1 : 0]; for (let j = 0; j < l; j += 3) q.fillRect(Math.round(X + j), Math.round(Y - j * TDH_SS), 3, 1); } q.globalAlpha = ga; }
// a sheet of it, and it's yours. x y where it breaks, s since it left, w how deep it is
const TDH_SD = 0.2;
function tdhSheet(q, x, y, w, s, seed) {
  const f = clamp(s / TDH_SD, 0, 1), V = 1700, ga = q.globalAlpha, LEN = 330, m = Math.round(w * 1.15);
  for (let i = 0; i < m; i++) {
    const h = k => hash2(i, k, seed + 44), d = (h(9) + h(10) - 1), ed = 1 - d * d, Y0 = y + (h(9) + h(10) - 1) * w * 0.74, x1 = Math.max(x - 12 * h(6), x + LEN * (1 - Math.pow(f, 1.2) * 1.05) + (f < 1 ? 70 * h(2) * (1.3 - ed) : 0)), te = TDH_SD + 0.02 + 0.14 * h(3) * (0.4 + 0.6 * ed), x2 = s > te ? x + LEN * 1.1 - (s - te) * V * 0.9 : x + LEN * (0.8 + 0.3 * h(1)); if (x2 - x1 < 3) continue;
    const L = 22 + 44 * h(4), of = -s * V * (0.8 + 0.35 * h(5)) + 400 * h(7); for (let c = Math.floor((x1 - of) / L); c * L + of < x2; c++) { const v = hash2(i, c & 1023, seed + 5) + 0.2 * ed; if (v < 0.26) continue; const a = Math.max(x1, c * L + of), b = Math.min(x2, c * L + of + L - 3); if (b <= a) continue; q.globalAlpha = ga * (0.46 + 0.44 * ed) * clamp((x + LEN * 1.1 - a) / 90, 0, 1); q.fillStyle = TDH_WP[v > 1.08 ? 3 : v > 0.82 ? 2 : v > 0.5 ? 1 : 0]; for (let X = Math.round(a); X < b; X += 3) q.fillRect(X, Math.round(Y0 - (X - x) * TDH_SS), Math.min(3, Math.ceil(b - X)), 1); if (v > 0.96) { q.globalAlpha = ga; q.fillStyle = TDH_WP[4]; q.fillRect(Math.round(a), Math.round(Y0 - (a - x) * TDH_SS), 5, 1); } }
  }
  q.globalAlpha = ga;
}
// what it throws off the other side of you
function tdhLash(q, x, y, s, R, seed, n = 34) { const ga = q.globalAlpha; for (let i = 0; i < n; i++) { const h = k => hash2(i, k, seed + 91), l = 0.26 + 0.34 * h(1); if (s < 0 || s > l) continue; const a = (180 + (h(2) - 0.5) * 128) * D2R, v = R * (3.4 + 4.2 * h(3)), vx = Math.cos(a) * v, vy = Math.sin(a) * v * 0.8 - R * 1.2, G = R * 15, X = x + (h(4) - 0.5) * R * 0.5 + vx * s, Y = y + (h(5) - 0.5) * R * 1.1 + vy * s + G * s * s / 2, VY = vy + G * s, D = Math.hypot(vx, VY) || 1, m = (5 + 12 * h(6)) * (1 - s / l * 0.7); for (let j = 0; j < m; j++) { q.fillStyle = TDH_WP[j < 2 ? 4 : j < m * 0.5 ? 3 : 2]; const z = j < m * 0.4 && h(7) > 0.5 ? 2 : 1; q.fillRect(Math.round(X - vx / D * j), Math.round(Y - VY / D * j), z, z); } } q.globalAlpha = ga; }
// the first of the wind, and what it's brought: a low roll of cloud, all the way across the hill
function tdhRollL(S, s, y0, y1) { const L = [], cx = S.R0.cx, X = cx + (S.T[0] - s) * 860; if (X < -150) return L; for (let i = 0; i < 12; i++) for (let m = 0; m < 4; m++) { const h = k => hash2(i * 4 + m, k, 151), y = 222 + 13 * i; if (y < y0 || y >= y1) continue; const r = (33 - 5 * m) * (0.82 + 0.4 * h(1)) * (0.78 + 0.024 * i), x = X + 13 * Math.sin(i * 0.9) + m * 26 + 9 * h(2) + (y - 288) * -0.2; L.push([x, y - r * 0.62 - 6 * Math.abs(Math.sin(s * 9 + i + m)) * (m > 0), m ? -4 * m : 6, r, -x / r * 0.9, (i + m) % 5, 0.25 - 0.2 * m, clamp(0.13 * m + 0.16 * h(3) * m + clamp((cx - 150 - X) / 200, 0, 1), 0, 1)]); } return L; }
// everything stops. TDC.st: how still it is
if (typeof DUNE !== 'undefined' && !DUNE.tdh) { DUNE.tdh = true; const w0 = DUNE.wave; DUNE.wave = function (x, y, t) { const w = w0.apply(this, arguments); return TDC.st > 0 && typeof View !== 'undefined' && TDC.F === View.F ? w * (1 - TDC.st) - 0.25 * TDC.st : w; }; }
const tdhGust = (t0, L, k, c0, c1, W) => { if (typeof DUNE === 'undefined' || !DUNE.gust || tdhCalm()) return; DUNE.gust = DUNE.gust.filter(e => t0 - e.t0 < 8 && t0 >= e.t0 - 3); DUNE.gust.push({ t0, L, k, c0, c1, W }); };
function tdhWeather(V, a, t, due, dir, X) {
  const S = a.sf, { T0, play, at, shake, light } = X, u = a.actor, R0 = S.R0, Bl = a.blows, [T1, T2, T3, T4, T5] = S.T, calm = tdhCalm(), s0 = t - T0, y1 = Math.max(...R0.H.map(h => h.y)); S.op = S.op ?? S.open; S.sn = S.sn ?? S.sun; TDC.st = tdhS(0.05, 0.5, s0) * (1 - tdhS(S.in0 + 0.2, S.in0 + 1.0, s0));
  // THE SKY
  at('s0', T0 + S.in0, Ts => {
    play('tdhGale', Ts, { L: S.come - S.in0 + 1.2 }); play('tdhRoll', Ts + 0.5, { L: 2.6, g: 1.2 }); play('tdhBoil', Ts + 1.4, { L: 2.0, g: 1.2 });
    a6Pic(Ts, S.sun + 1.2 - S.in0, 'back', (C, s1, t1) => {
      const s = t1 - T0, g = C.g, nt = tdhDark(S, s), q = tdhK(S.in0, S.in1, s); if (nt > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.94 * nt; g.drawImage(tdhDk(), -8, -8, 656, 376); g.restore(); }
      a6In(C, [[-9, -9], [649, -9], ...Array.from({ length: 34 }, (_, i) => [649 - i * 20, duneHill(649 - i * 20) + 1])], h => tdhCloud(h, () => tdhSkyL(S, s), t1, { key: 'sk', T: TDH_ST, v0: 2.5, l: [0.6, 0.42, 0.42], ao: 0.9, rim: 0, hz: q < 1 || s > S.op ? 24 : 12, b: [-8, -8, 648, 212] }));
      if (s > S.in0 + 1.1 && s < S.shut + 1.1) tdhCloud(g, () => tdhSpillL(S, s), t1, { key: 'sv', T: tdhMix(TDH_T, TDH_ST, 0.95 * nt), v0: 1.75, l: [0.7, -0.4, 0.34], rim: 1.2, hz: 30, b: [-8, 150, 648, 368] });
    });
    tdhGust(Ts + 0.3, S.T[0] - S.in0 - 0.4, 0.8, 380, 300, 900);
  });
  // THE HAND: theirs, and then it
  at('hb', T0 + S.in1 - 0.5, Ts => {
    play('tdhBoil', Ts, { L: 1.5, g: 1.4 }); const o = S.in1 - 0.5, big = (s, t1, q) => tdhCloud(q, () => tdhBigL(S, u, s), t1, { key: 'B', T: tdhMix(TDH_ST, TDH_T, 0.42 + 0.28 * tdhS(S.come - 0.4, S.come + 1.6, s)), v0: 2.62, l: [0.84, -0.44, 0.3], ao: 1, rim: 2.6, hz: s > S.come + 1.8 ? 60 : s > S.shut && s < S.come ? 20 : 36, un: null });
    sfkStand(T0 + S.come, T5 - S.come + 0.1, -5e4, (q, s1) => { const k = clamp(s1 / (T5 - S.come), 0, 1); tdhShade(q, lerp(R0.cx + 90, R0.cx + 4, k), R0.cy + 8, lerp(60, 250, k * k), 0.5 * smooth(clamp(k * 2.4, 0, 1)) + 0.9 * k * k); });          // (its shadow goes in ahead of it: what's added first is drawn first)
    sfkStand(Ts, T5 - 0.13 - o, -3.9e4, (q, s, t1) => big(s + o, t1, q)); sfkStand(T0 + T5 - 0.13, 0.13 + 0.05, 4.6e5, (q, s, t1) => { if (t1 < T0 + T5 + 0.012) big(Math.min(T5, s + T5 - 0.13), t1, q); });
  });
  for (let j = 0; j < 4; j++) at('k' + j, T0 + S.shut - 0.5 + 0.1 * j, T => play('tdhFold', T, { k: 0.8 - 0.06 * j, g: 1.2 }));
  at('kk', T0 + S.shut, T => { play('tdhLand', T, { g: 0.55, k: 1.2 }); shake(T, 3, 0.3); });
  // WIND
  at('w', T0 + T1 - 0.62, Ts => {
    const o = T1 - 0.62; play('tdhGustS', Ts, { L: 0.62 }); tdhGust(Ts, 0.95, 2.6, 760, -160, 96); tdhGust(T0 + T1 + 0.1, S.come - T1 + 0.4, 1.0, 320, 320, 1200);
    const ys = [-1e9, ...R0.H.map(h => h.y).sort((p, r) => p - r), 1e9]; ys.slice(1).forEach((yy, i) => sfkStand(Ts, 1.2, yy > 1e8 ? 4.4e5 : yy - 0.6, (q, s, t1) => tdhCloud(q, () => tdhRollL(S, s + o, ys[i], yy), t1, { key: 'rl' + i, T: tdhMix(TDH_ST, TDH_T, 0.4), v0: 2.3, hz: 60, ao: 0.8 })));
  });
  // RAIN, along with it
  at('dr', T0 + T1 + 0.05, Ts => { const o = T1 + 0.05, Z = S.come + 0.5; play('tdhRainS', Ts, { L: Z - o + 0.4 }); sfkStand(Ts, Z + 0.5 - o, 4.35e5, (q, s1, t1) => { const s = s1 + o; tdhDrive(q, t1, Math.round((calm ? 40 : 120) * tdhS(0, 0.4, s1) * (1 - tdhS(Z - 0.3, Z + 0.5, s))), 3, 0.8); }); });
  Bl.forEach((b, i) => { const n = b.def.tdhI; if (!(n >= 1 && n <= 3)) return; X.pre(i, TDH_SD, 'q', (bb, T, v) => { if (!v) return; play('tdhSheetS', T, { k: 1 + 0.07 * (n - 2) }); const vv = v; sfkStand(T, 0.56, () => vv.u.y + 0.5, (q, s) => tdhSheet(q, vv.u.x + 5, vv.u.y - (rfeOut(b) ? 46 : 24), 62, s, 7 + i * 9)); }); });
  // IT'S COMING
  at('c', T0 + S.come, Ts => { play('tdhComing', Ts, { L: T5 - S.come }); play('tdhRoll', Ts + 0.7, { L: 2.2, g: 1.3 }); const o = S.come;
    sfkStand(Ts, T5 - o, 4.3e5, (q, s1, t1) => { const s = s1 + o; tdhFall(q, t1, { x0: R0.x0 - 90, x1: R0.x1 + 190, y0: x => 150 + 26 * Math.sin(x * 0.03), y1: x => R0.cy + 60 * Math.sin(x * 1.7), n: 110 * tdhS(S.come + 0.5, S.come + 1.2, s), seed: 33, a: 0.8, sl: 0.3 }); });
    tdhGust(T0 + T5 - 0.7, 0.75, 1.5, R0.cx + 120, R0.cx, 300);
  });
  at('cf', T0 + T5 - 0.3, T => play('tdhFallS', T, { L: 0.3, g: 1.3 }));
  ['u0X', 'u1X', 'sgX', 'pf', 'pn'].forEach((k, i) => at('al' + i, T0 + S.come + 0.1 + 0.2 * i, () => tdhRoom(k)));
  // THERE
  at('T5', T0 + T5 + 0.001, T => {
    const L = tdhBigL(S, u, T5); play('tdhBig', T); shake(T, 13, 0.8); tdhSurge(T, R0.cx, R0.cy + 26, { R: 430, z: 2.1, n: 15, life: 1.5, H: L.slice(0, S.nB), key: 'X', seed: 9, y: 4.5e5, T: tdhMix(TDH_ST, TDH_T, 0.5), v0: 1.85 }); tdhSag(T, L.slice(S.nB), -3.9e4, { life: 0.9, key: 'X', T: tdhMix(TDH_ST, TDH_T, 0.3), v0: 2.5 });
    a6Toss(R0.cx, R0.cy + 24, T, 60, TDH_G, { sp: 330, fan: 176, w: 220, h: 60, y: 4.5e5, floor: y1 + 30, len: 8, life: 1.3, seed: 61 }); tdhGust(T, 0.7, 2, R0.cx, R0.cx, 420);
    // white, and you can't see a thing
    a6Pic(T, 1.5, 'all', (C, s) => a6Tone(C, '#8ca4dc', 0.2 * Math.min(1, s / 0.05) * (1 - tdhS(0.2, S.op - T5 + 0.9, s)), 'screen'));
  });
  // you're in its hand
  at('op', T0 + T5 + 0.2, Ts => { if (S.cl) return; play('tdhMist', Ts + 0.1, { L: S.sun - T5 + 0.6 }); const o = T5 + 0.2, P = n => (q, s1, t1) => { const s = s1 + o; q.globalAlpha = 1; tdhCloud(q, () => tdhPalmL(S, s, n), t1, { key: n ? 'pn' : 'pf', T: tdhMix(TDH_ST, TDH_T, 0.25 + 0.75 * tdhS(S.open, S.sun, s)), v0: 2.3, l: [0.72, -0.56, 0.36], ao: 1, rim: 1.6, hz: 24 }); }; sfkStand(Ts, S.sun + 0.8 - o, -3.8e4, P(false)); sfkStand(Ts, S.sun + 0.8 - o, 4.2e5, P(true)); });
  at('sn', T0 + S.sn - 0.5, T => play('tdhSunS', T));
}
// ================================================================ ONE SHAPE FOR EACH OF THEM
// it opens round you, and there's nothing in the middle of it. e.R how big, e.w: flat out to one side
FX_KINDS.tdhPuff = (q, e, u) => { const n = e.w ? 8 : 10, s = e.seed || 3, k = 1 - Math.pow(1 - u, 3), L = []; for (let i = 0; i < n; i++) { const h = j => hash2(i, j, s + 300), a = e.w ? (-98 + 196 * (i + 0.5 * h(1)) / n) * D2R : (i + 0.5 * h(1)) / n * TAU, d = e.R * (e.w ? 0.98 - 0.3 * k : 0.42 + 0.72 * k) * (0.86 + 0.28 * h(2)), wx = e.w ? 10 - e.R * 0.5 * k : 0; L.push([e.x + Math.cos(a) * d + wx, e.y + Math.sin(a) * d * (e.w ? 0.94 : 0.72), Math.sin(a) * 8, e.R * (e.w ? 0.4 : 0.3) * (0.8 + 0.5 * h(3)) * (1 - 0.34 * u), a * 2 + k, i % 5, 0.2, clamp((u - 0.16 - 0.24 * h(4)) / 0.66, 0, 1)]); } tdhCloud(q, L, u + (e.seed || 0), { key: 'e' + (s % 7), v0: 2.35 }); };
FX_KINDS.tdhNone = () => {};
FX_KINDS.tdhWet = (q, e, u) => { tdhCrown(q, e.x, e.y - 8, u * 0.62, e.R, e.seed || 5, 34); };
// ================================================================ IT COMES BACK
// from over the sea, and over the hill behind you, and round the end of it. s0 when it starts, on one clock with t
const TDH_CP = [[[-60, 172], [190, 196], [40, -128], 30, 15], [[-70, 252], [230, 214], [26, -26], 22, 12], [[720, 196], [640, 300], [70, -60], 26, 9], [[120, 160], [330, 150], [20, -170], 20, 11]];
function tdhCome(t0, u, L = 1.9, y = -4e4, big = 1) {
  sfkStand(t0, L + 0.7, y, (q, s, t) => tdhCloud(q, () => {
    const M = []; TDH_CP.forEach(([A, B, D, r, n], j) => { const N = n * 3, hd = tdhS(0.04 * j, L * 0.86 + 0.05 * j, s) * 1.62, E = [u.x + D[0], u.y + D[1]]; for (let i = 0; i < N; i++) { const h = k => hash2(i, k, 81 + j), f = hd - i / N * 0.62; if (f <= 0 || f >= 1) continue; const e = Math.pow(f, 1.15), X = (1 - e) * (1 - e) * A[0] + 2 * e * (1 - e) * B[0] + e * e * E[0], Y = (1 - e) * (1 - e) * A[1] + 2 * e * (1 - e) * B[1] + e * e * E[1], w = Math.sin(Math.PI * Math.pow((i + 0.5) / N, 0.7)); M.push([X + 8 * (h(1) - 0.5), Y + 20 * (h(2) - 0.5) * w + 7 * Math.sin(i * 0.5 - s * 3 + j), 9 * h(3), r * big * (0.34 + 0.82 * w) * (0.74 + 0.5 * h(4)), i * 1.7 + s * 1.6, (i + j) % 5, 0.2, clamp(Math.max((f - 0.9) / 0.1, 1 - f * 14, (0.12 - w) * 6) + 0.2 * (h(5) - 0.5), 0, 1)]); } }); return M;
  }, t, { key: 'g', v0: 2.35, hz: 34 }));
}
// ================================================================ COMING AND GOING
// up0 up1: it's piling up. out: they're clear of it. in: they're there
const TDH_CM = { len: 4.7, up0: 0.35, up1: 2.5, wk: 2.0, out: 3.0, in: 3.9 }, TDH_FA = { len: 5.6, lk: 1.0, kn: 2.7, si: 3.4, go: 3.3 };
ARRIVE.thunderhead = { len: TDH_CM.len, there: true, shot: [[0, [1, 320, 180]], [1.7, [1, 320, 180]], [3.5, [1.24, 384, 186]], [TDH_CM.len - 0.4, [1.24, 384, 186]], [TDH_CM.len + 0.25, null]], keys: [[0, 'wA', 0], [TDH_CM.wk, 'wA', 0], ...Array.from({ length: 5 }, (_, i) => [TDH_CM.wk + 0.38 * (i + 1), i & 1 ? 'wA' : 'wB', 0.38, 'io']), [TDH_CM.in + 0.26, 'up', 0.34], [TDH_CM.in + 0.4, 'up', 0], [TDH_CM.len, 'idle', 0.38]],
  at: (v, s) => ({ dx: Math.round(86 * (1 - clamp((s - TDH_CM.wk) / (TDH_CM.in - TDH_CM.wk), 0, 1))), dy: 0, alpha: s < TDH_CM.wk - 0.1 ? 0 : 1 }), cues: [
    [0.01, (V, v, t) => { Sfx.play('tdhBoil', 0.1, { L: 2.2, g: 1.1 }); Sfx.play('tdhRoll', 0.7, { L: 2.0, g: 0.9 }); tdhCome(t + 0.05, v.u, 1.9); }], ...[0, 1, 2, 3, 4].map(i => [TDH_CM.wk + 0.38 * (i + 0.9), () => Sfx.play('tdhStepS', 0, { k: i & 1 ? 1.06 : 0.96 })]),
    [TDH_CM.in + 0.1, () => Sfx.play('tdhBreath', 0, { L: 0.6 })]] };
const tdhFaUp = fa => 92 * tdhS(TDH_FA.lk - 0.2, TDH_FA.go - 0.5, fa);          // what's left of it goes up over their head
// and it's on its way
function tdhDrift(t0, u, k0) { sfkStand(t0, 2.6, u.y - 0.5, (q, s, t) => tdhCloud(q, () => tdhMount(u.x, u.y, k0, t, { lift: tdhFaUp(TDH_FA.go), side: tdhFaUp(TDH_FA.go) * 0.66 }).map((l, i) => { const h = k => hash2(i, k, 167), g = tdhS(0, 2.2, s); return [l[0] + (16 + 60 * h(1)) * g * s, l[1] - (24 + 44 * h(2)) * g * s, l[2], l[3] * (1 - 0.22 * g), l[4] + s * 0.4 * (h(3) - 0.5), l[5], (l[6] || 0) + 0.3 * g, clamp((s - 0.5 - 0.9 * h(4)) / 1.1, 0, 1)]; }), t, { key: 'm', v0: 2.5, hz: 30 })); }
FALL.thunderhead = { len: TDH_FA.len, lie: 0, shot: [[0.35, null], [1.5, [1.3, 396, 178]], [TDH_FA.len, [1.24, 384, 176]]], at: () => ({ dx: 0, dy: 0 }), keys: [[0, 'hurt', 0.05, 'out'], [0.4, 'hurt', 0], [0.7, 'daze', 0.3], [TDH_FA.lk - 0.1, 'daze', 0], [TDH_FA.lk + 0.45, 'lk', 0.5, 'io'], [TDH_FA.kn - 0.3, 'lk', 0], [TDH_FA.kn + 0.14, 'kn', 0.44, 'io'], [TDH_FA.si - 0.24, 'kn', 0], [TDH_FA.si + 0.2, 'si', 0.42, 'io'], [TDH_FA.si + 0.5, 'si', 0], [TDH_FA.si + 1.0, 'sU', 0.5, 'io'], [TDH_FA.len, 'sU', 0]], cues: [
  [0, (V, v) => { Sfx.play('tdhRoll', 0.2, { L: 1.8, g: 0.8 }); Sfx.play('tdhRainS', 0.3, { L: 1.9 }); void v; }], [TDH_FA.kn + 0.1, () => Sfx.play('tdhStepS', 0, { k: 0.8 })], [TDH_FA.si + 0.14, () => Sfx.play('tdhStepS', 0, { k: 0.7 })],
  [TDH_FA.go, (V, v, t) => { tdhDrift(t, v.u, TDC.kk || 0.9); TDC.off = true; Sfx.play('tdhMist', 0.1, { L: 1.8 }); Sfx.play('tdhSunS', 0.5); }]] };
// ================================================================ HOW IT GOES, WHEN YOU'RE THE ONE WHO DOES IT
// it's knocked out from behind them, all of it at once
function tdhBlow(t0, u, k0) {
  const M = tdhMount(u.x, u.y, k0, t0), cx = u.x + 6, cy = u.y - 46, wn = tdhCalm() ? 0.4 : 1; sfkStand(t0, 1.7, u.y - 0.5, (q, s, t) => tdhCloud(q, () => M.map((l, i) => { const h = k => hash2(i, k, 191), dx = l[0] - cx, dy = l[1] - cy, d = Math.hypot(dx, dy) || 1, g = (1 - Math.exp(-s * 2.3)) * wn; return [l[0] + (dx / d * (56 + 60 * h(1)) + 44) * g, l[1] + (dy / d * 64 - 30) * g + 34 * s * s * h(2), l[2], l[3] * (1 + 0.14 * g), l[4] + s * 2.6 * (h(3) - 0.3) * wn, l[5], (l[6] || 0) + 0.2, clamp((s - 0.1 - 0.0016 * d - 0.34 * h(4)) / 0.95, 0, 1)]; }), t, { key: 'mb', v0: 2.4, hz: 40 }));
  sfkStand(t0 + 0.1, 1.3, u.y + 0.6, (q, s, t) => tdhFall(q, t, { x0: u.x + 10, x1: u.x + 76 + 26 * k0, y0: x => u.y - (40 + 50 * k0) * (0.3 + 0.5 * hash2(Math.round(x), 3, 8)), y1: () => u.y + 4, n: 26 * k0 * (1 - clamp(s / 1.3, 0, 1)), seed: 7 }));
}
if (typeof fightEmit === 'function' && typeof View !== 'undefined') {
  const ev0 = fightEmit; fightEmit = function (F, type, o) {
    const r = ev0.apply(this, arguments); if (!o || View.F !== F || (type !== 'tdhLess' && type !== 'tdhOut')) return r; const u = o.unit, v = View.of(u), t = F.t, y = v ? v.u.y - 124 : 0; if (!v) return r;
    if (type === 'tdhLess') { if (o.how === 'break') { const k = Math.max(TDC.kk, 0.6); TDC.kk = 0; tdhBlow(t, u, k); Sfx.play('tdhLand', 0, { g: 0.7, k: 1.3 }); Sfx.play('tdhMist', 0.1, { L: 1.2 }); } else if (o.more && o.now) View.num(u, v.x + 26, y, 'EXTRA RAIN', 'haste', t + 0.1); }
    else { if (o.how === 'use') View.num(u, v.x + 10, y, 'RAINED OUT', 'haste', t + 0.35); Sfx.play('tdhSunS', 0.4); }
    return r;
  };
}
// ================================================================ THE CAMERA
// their hand, close. Back, because of what's coming. The two hands shut. And then it's you, and it, all the way
function tdhSkyCam(V, a, t, c) {
  const S = a.sf, u = a.actor, s = t - a.t0, R0 = S.R0, [T1, , , , T5] = S.T, K = [[0, null], [0.95, [1.95, u.x - 6, u.y - 58]], [S.in0 + 0.25, [2.02, u.x - 8, u.y - 59]], [S.in0 + 1.3, [1, 320, 180]], [S.in1 - 0.3, [1, 320, 180]], [S.shut - 0.35, [1.09, 340, 166]], [S.shut + 0.2, [1.11, 344, 163]], [T1 - 0.55, [1, 320, 180]], [S.come + 0.2, [1, 320, 180]], [T5 - 0.4, [1.15, 322, 200]], [T5 - 0.06, [1.03, 320, 184]]].concat(S.cl ? [[T5 + 0.3, null]] : [[S.open - 0.1, [1, 320, 180]], [S.sun - 0.2, [1.2, 268, 210]], [S.sun + 0.7, [1.2, 268, 210]], [S.bk + 0.3, null]]);
  let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; const A = K[i], B = K[Math.min(K.length - 1, i + 1)], k = B === A ? 1 : smooth(clamp((s - A[0]) / (B[0] - A[0]), 0, 1)), f = q => q || [c.z, c.x, c.y], p = f(A[1]), q = f(B[1]); if (!A[1] && !B[1]) return null; const z = lerp(p[0], q[0], k); return { z, x: lerp(p[1], q[1], k), y: lerp(p[2], q[2], k) };
}
ART.thunderhead.cineCam = function (V, a, t, c) {
  const S = a.sf; if (!S || !S.m || tdhCalm()) return null; const u = a.actor, s = t - a.t0; if (S.m === 'sky') return typeof tdhSkyCam === 'function' ? tdhSkyCam(V, a, t, c) : null;
  const k = tdhS(0.05, 0.85, s) * (a.done ? 1 - tdhS(0.7, 1.5, t - a.lastL) : 1); if (k <= 0) return null; const g = S.g || S.R0 && { x: S.R0.cx, y: S.R0.cy + 44 } || u, zz = S.m === 'gather' ? 1.02 : S.m === 'wall' || S.m === 'rain' ? 1.03 : S.m === 'step' ? 1.1 : [1.4, 1.4, 1.24, 1.13, 1.05][S.k], W = AW / zz / 2, x = clamp((g.x + u.x) / 2 + 6, W, AW - W), y = clamp(S.m === 'step' ? Math.min(u.y + S.gy - 222 + 180 / zz, 360 - 180 / zz) : Math.max(g.y, u.y) + 42 - 180 / zz, 180 / zz, AH - 180 / zz + 12); return { z: lerp(c.z, zz, k), x: lerp(c.x, x, k), y: lerp(c.y, y, k) };
};
ART.thunderhead.actFx = function (V, a, t, due, dir) { tdhNew(V.F, a.actor); if (a.sf && a.sf.m === 'gather') { const X = clbDo(V, a, t, due, dir); X.at('b', X.T0 + 0.15, T => { X.play('tdhBreath', T, { L: 1.0, g: 1.4 }); X.play('tdhBoil', T + 0.3, { L: 1.9, g: 0.8 }); tdhCome(T, a.actor); }); return; } return tdhPlay(V, a, t, due, dir); };
// ================================================================ SOUNDS
Object.assign(SOUNDS, {
  // a breath in, through the nose. Nothing else about them makes any noise
  tdhBreath(S, t, o = {}) { const L = clamp(o.L || 0.8, 0.3, 2), g = o.g || 1; S.noise(t, L, { filter: 'bandpass', f0: 900, f1: 2100, q: 1.1, gain: 0.17 * g, attack: L * 0.7 }); },
  // a lot of air turning over
  tdhBoil(S, t, o = {}) { const L = o.L || 1.2, g = o.g || 1; S.noise(t, L, { filter: 'lowpass', f0: 130, f1: 420, q: 0.8, gain: 0.72 * g, attack: L * 0.6 }); S.noise(t + 0.1, L, { filter: 'bandpass', f0: 380, f1: 760, q: 0.6, gain: 0.16 * g, attack: L * 0.7 }); for (let i = 0; i < 5; i++) S.thump(t + 0.1 + i * L * 0.17, { f0: 70 + 8 * (i % 3), f1: 36, dur: 0.3, gain: 0.24 * g }); },
  tdhFold(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 104 * k, f1: 44 * k, dur: 0.2, gain: 0.62 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900 * k, f1: 240, q: 0.8, gain: 0.34 * g, attack: 0.04 }); },
  // a long way off, and it goes on
  tdhRoll(S, t, o = {}) { const L = o.L || 1.4, g = o.g || 1; S.noise(t, L, { filter: 'lowpass', f0: 90, f1: 170, q: 1.2, gain: 1.1 * g, attack: L * 0.4 }); [0, 0.13, 0.3, 0.46, 0.7].forEach((d, i) => S.thump(t + d * L, { f0: 58 - 3 * i, f1: 27, dur: 0.42, gain: 0.5 * g * (1 - 0.1 * i) })); },
  tdhFallS(S, t, o = {}) { const L = o.L || 0.26, g = o.g || 1; S.noise(t, L + 0.03, { filter: 'lowpass', f0: 180, f1: 1700, q: 0.7, gain: 0.95 * g, attack: L * 0.9 }); S.tone(t, L, { type: 'sine', f0: 96, f1: 44, gain: 0.3 * g, attack: L * 0.6 }); },
  // soft, and as heavy as a hill. And then it's only air
  tdhLand(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 118 * k, f1: 23 * k, dur: 0.6, gain: 1.35 * g }); S.thump(t + 0.05, { f0: 74 * k, f1: 26, dur: 0.5, gain: 0.8 * g }); S.noise(t, 0.16, { filter: 'lowpass', f0: 2600, f1: 380, q: 0.6, gain: 0.72 * g, attack: 0.002 }); S.noise(t + 0.03, 1.1, { filter: 'lowpass', f0: 1500, f1: 150, q: 0.6, gain: 0.5 * g, attack: 0.03 }); S.noise(t + 0.08, 0.9, { filter: 'bandpass', f0: 4200, f1: 2400, q: 0.5, gain: 0.07 * g, attack: 0.08 }); },
  tdhPad(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 130 * k, f1: 60 * k, dur: 0.14, gain: 0.34 }); S.noise(t, 0.22, { filter: 'bandpass', f0: 700 * k, f1: 380 * k, q: 0.8, gain: 0.24, attack: 0.03 }); S.tone(t + 0.01, 0.5, { type: 'sine', f0: 330 * k, f1: 330 * k, gain: 0.05, attack: 0.03 }); },
  tdhPush(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.26, { filter: 'lowpass', f0: 150, f1: 1100, q: 0.8, gain: 0.8 * g, attack: 0.19 }); },
  tdhRainS(S, t, o = {}) { const L = o.L || 2; S.noise(t, L, { filter: 'highpass', f0: 2600, f1: 3000, q: 0.4, gain: 0.09, attack: 0.3 }); S.noise(t, L, { filter: 'bandpass', f0: 1200, f1: 1300, q: 0.4, gain: 0.08, attack: 0.3 }); S.debris(t + 0.1, Math.round(26 * L), L, 2400, 6200, 0.035); },
  // all the air there is, on its way here. It goes on for as long as the rain does
  tdhGale(S, t, o = {}) { const L = o.L || 5, g = o.g || 1; S.noise(t, L, { filter: 'bandpass', f0: 240, f1: 560, q: 0.7, gain: 0.42 * g, attack: L * 0.5 }); S.noise(t + 0.4, L - 0.4, { filter: 'lowpass', f0: 110, f1: 260, q: 0.9, gain: 0.7 * g, attack: L * 0.5 }); S.noise(t + 0.8, L - 0.8, { filter: 'bandpass', f0: 900, f1: 1500, q: 2.2, gain: 0.07 * g, attack: L * 0.6 }); },
  tdhGustS(S, t, o = {}) { const L = o.L || 0.6, g = o.g || 1; S.noise(t, L + 0.5, { filter: 'bandpass', f0: 260, f1: 1500, q: 0.8, gain: 0.85 * g, attack: L * 0.95 }); S.noise(t, L + 0.4, { filter: 'lowpass', f0: 120, f1: 420, q: 0.8, gain: 0.9 * g, attack: L * 0.95 }); S.noise(t + L, 0.7, { filter: 'highpass', f0: 2600, f1: 1800, q: 0.5, gain: 0.12 * g, attack: 0.03 }); },
  tdhSheetS(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.24, { filter: 'bandpass', f0: 900 * k, f1: 3200 * k, q: 0.8, gain: 0.55 * g, attack: 0.18 }); },
  // slow, the way weather's slow
  tdhComing(S, t, o = {}) { const L = o.L || 3, g = o.g || 1; S.noise(t, L, { filter: 'lowpass', f0: 70, f1: 300, q: 1, gain: 1.15 * g, attack: L * 0.92 }); S.tone(t, L, { type: 'sine', f0: 41, f1: 58, gain: 0.36 * g, attack: L * 0.85 }); S.tone(t + L * 0.3, L * 0.7, { type: 'triangle', f0: 82, f1: 116, gain: 0.1 * g, attack: L * 0.6 }); [0.1, 0.34, 0.55, 0.72, 0.86].forEach((d, i) => S.thump(t + d * L, { f0: 56 + 4 * i, f1: 26, dur: 0.5, gain: (0.4 + 0.12 * i) * g })); },
  tdhBig(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 104, f1: 18, dur: 1.1, gain: 1.7 * g }); S.thump(t + 0.06, { f0: 66, f1: 22, dur: 0.9, gain: 1.1 * g }); S.thump(t + 0.24, { f0: 52, f1: 24, dur: 0.7, gain: 0.6 * g }); S.noise(t, 0.22, { filter: 'lowpass', f0: 3400, f1: 420, q: 0.6, gain: 0.95 * g, attack: 0.002 }); S.noise(t + 0.04, 2.2, { filter: 'lowpass', f0: 1700, f1: 120, q: 0.6, gain: 0.75 * g, attack: 0.04 }); S.noise(t + 0.12, 1.7, { filter: 'bandpass', f0: 5200, f1: 2000, q: 0.5, gain: 0.1 * g, attack: 0.1 }); S.debris(t + 0.2, 40, 1.4, 900, 4200, 0.05 * g); },
  tdhMist(S, t, o = {}) { const L = o.L || 1.6; S.noise(t, L, { filter: 'highpass', f0: 3600, f1: 5200, q: 0.4, gain: 0.055, attack: L * 0.35 }); S.noise(t, L, { filter: 'bandpass', f0: 700, f1: 420, q: 0.7, gain: 0.08, attack: L * 0.3 }); },
  // the sun's out
  tdhSunS(S, t) { [392, 587.3, 784, 1174.7].forEach((f, i) => S.tone(t + 0.09 * i, 1.9 - 0.2 * i, { type: 'sine', f0: f, f1: f, gain: 0.075 - 0.01 * i, attack: 0.25 })); },
  tdhStepS(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 96 * k, f1: 52 * k, dur: 0.09, gain: 0.3 }); S.noise(t, 0.12, { filter: 'bandpass', f0: 2600 * k, f1: 1500 * k, q: 0.8, gain: 0.1, attack: 0.01 }); S.debris(t + 0.01, 5, 0.1, 1800, 5200, 0.03); },
  tdhPourS(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.16, { filter: 'bandpass', f0: 700 * k, f1: 2300 * k, q: 0.7, gain: 0.5 * g, attack: 0.11 }); },
  tdhSplash(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 128, f1: 46, dur: 0.18, gain: 0.7 * g }); S.noise(t, 0.34, { filter: 'bandpass', f0: 2600, f1: 900, q: 0.5, gain: 0.55 * g, attack: 0.003 }); S.noise(t + 0.02, 0.5, { filter: 'highpass', f0: 3200, f1: 2400, q: 0.4, gain: 0.16 * g, attack: 0.02 }); S.debris(t + 0.04, 18, 0.4, 1600, 5200, 0.05 * g); },
});
