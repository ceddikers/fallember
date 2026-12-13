'use strict';
// THE SAINT'S EFFECTS (moves: saint-moves.js; body: saint.js; how she comes, how she falls, and every sound: saint2-fx.js).
//
// One light, the moon's: ivory, then gold, going out through brown. Hers alone: the blade itself, loose (saiLoose); the rim it leaves behind
// it when it turns fast (saiRimPx); a cut in its own shape, full when it lands and waning to a hairline as it goes (saiCut).

const SAX = ['#ffffff', '#fffbea', '#ffe4b4', '#e0a860', '#a8683c', '#5c3430', '#2a1a2c'], SAI_LT = [255, 226, 180];
const saiHex = i => SAX[clamp(Math.round(i), 0, 6)], saiPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// (2026-12-13, "not glitchy on the models") a splinter is not drawn while it is over the one who was hit: e.x e.y is the middle of them
const saiOver = (e, x, y) => e.clr !== 0 && Math.abs(x - e.x + 3) < 17 && Math.abs(y - e.y) < 27;
const saiDT = (e, dt) => View.dispTime(e.a, e.t0 + dt), saiWA = (s, a) => (s > 0 ? a : 180 - a);          // the clock she is drawn on; an angle of hers, on the stage
const saiU = (T, a, b) => clamp((T - a) / (b - a), 0, 1), saiS = (T, a, b) => smooth(saiU(T, a, b));
// the blade on its own. M: { x, y, r, open, mt, mq, sx, sy } on the stage
function saiLoose(q, M, al = 1) {
  if (!M || M.r < 1 || al <= 0) return; const S = saiLoose.S || (saiLoose.S = []), n = saiLoose.n = ((saiLoose.n || 0) + 1) % 24, st = S[n] = S[n] || {}, c = { x: Math.round(M.x), y: Math.round(M.y) }, r = M.r + 3;
  castRamps(SAK); prBegin(-r, -r, r, r); saiMoonPix({ x: M.x - c.x, y: M.y - c.y }, M, typeof saiDark === 'function' && saiDark() ? SAK.R.moonD : SAK.R.moon); sprKeep(st, true, null, '#ffe4b4'); sprDraw(q, st, c.x, c.y, { alpha: al });
}
// only its outer edge, in one colour, some of it missing (k: how much is there)
function saiRimPx(q, M, c, k = 1, w = 1) { const g = saiGap(M.mt, M.mq), n = Math.ceil(M.r * 5), A = M.open + g, L = 360 - 2 * g; for (let i = 0; i <= n; i++) { if (k < 1 && hash2(i, Math.round(M.x), 7) > k) continue; const p = saiRim(M, M, A + L * i / n, 1); saiPx(q, p.x, p.y, c, w, w); } }
const saiMixM = (A, B, k) => { const M = {}; for (const c of ['x', 'y', 'r', 'mt', 'mq']) M[c] = lerp(A[c], B[c], k); let d = B.open - A.open; d -= Math.round(d / 360) * 360; M.open = A.open + d * k; M.sx = M.sy = 1; return M; };
// behind her, where she stands by
const saiRest = a => { const u = a.actor, s = View.dirOf(u); return { x: u.x + s * 2, y: u.y - 45, r: SAI_R, open: saiWA(s, -24), mt: 0.26, mq: 0.96, sx: 1, sy: 1 }; };
// a loose blade on a path: e.at(T) where it is (or null), e.n how many rims follow it, e.clip() the line it is under water below
const saiBladeDraw = (q, e, u, dt) => {
  const T = saiDT(e, dt); if (T >= e.T1) return; const M = e.at(T), al = e.al ? e.al(T) : 1; if (!M || al <= 0) return; const y = e.clip ? e.clip() : null; q.save(); if (y != null) { q.beginPath(); q.rect(-100, -200, 900, 200 + y); q.clip(); }
  for (let i = e.n || 0; i >= 1; i--) { const O = e.at(T - i * 0.016); if (!O || Math.hypot(O.x - M.x, O.y - M.y) + Math.abs(O.open - M.open) * 0.5 < 1.6 * i) continue; saiRimPx(q, O, saiHex(1.4 + i * 4 / e.n), (1 - 0.6 * i / e.n) * al); } saiLoose(q, M, al); q.restore();
  if (y != null && e.mirror) { q.save(); q.beginPath(); q.rect(-100, y + 1, 900, 200); q.clip(); saiLoose(q, Object.assign({}, M, { y: 2 * y - M.y, open: -M.open }), 0.26); q.restore(); }
};
FX_KINDS.saiBlade = saiBladeDraw; FX_KINDS.saiBladeB = saiBladeDraw; FX_FLOOR.add('saiBladeB');
// a cut in the shape of it: e.x e.y its middle, R its size, open which way it opens, w how thick it gets (of R). Opens in an instant, wanes to a
// hairline, and the hairline breaks. And ivory splinters, thrown along an
FX_KINDS.saiCut = (q, e, u, dt) => {
  const R = e.R * (0.82 + 0.18 * easeOut(clamp(dt / 0.06, 0, 1))) * (1 + 0.1 * u), w = (e.w || 0.3) * (dt < 0.05 ? 0.5 + 10 * dt : Math.pow(1 - clamp((u - 0.1) / 0.75, 0, 1), 1.7)) + 0.015, a = e.open * D2R, kx = Math.cos(a) * R * w, ky = Math.sin(a) * R * w, Q = R * (1 - w * 0.12), y1 = e.ground || 350, X0 = Math.floor(e.x - R), X1 = Math.ceil(e.x + R) + 1;
  for (let y = Math.max(-20, Math.floor(e.y - R)); y <= Math.min(y1, e.y + R); y++) { let run = 0, c0 = -1; for (let x = X0; x <= X1; x++) {
    const X = x - e.x, Y = y - e.y, d = Math.hypot(X, Y); let c = -1; if (x < X1 && d <= R) { const z = Math.hypot(X - kx, Y - ky) - Q; if (z > 0) { const m = (R - d) / Math.max(1, R - d + z); c = R - d < 1.6 ? 0 : clamp(Math.round(m * 4.2 + u * 3), 0, 5); if (u > 0.5 && hash2(Math.floor(Math.atan2(Y, X) * 14), e.seed, 2) < (u - 0.5) * 2.2) c = -1; } }
    if (c !== c0) { if (c0 >= 0) { q.fillStyle = SAX[c0]; q.fillRect(run, y, x - run, 1); } run = x; c0 = c; }
  } }
  const n = e.n == null ? 20 : e.n, A = e.an == null ? a + Math.PI : e.an; for (let i = 0; i < n; i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.5 + 0.5 * z(1)); if (dt > l) continue; const k = dt / l, v = 60 + 200 * z(2), b = A + (z(3) - 0.5) * 1.7, g = (1 - Math.exp(-dt * 5)) / 5, x = e.x + (z(5) - 0.5) * 16 + Math.cos(b) * v * g, y = e.y + (z(4) - 0.5) * 22 + Math.sin(b) * v * g + 120 * dt * dt, m = Math.max(1, Math.round((1 - k) * 4 * z(6))), r = z(7) * 6 + dt * 14 * (z(8) - 0.5); if (saiOver(e, x, y)) continue; for (let j = 0; j < m; j++) saiPx(q, x - Math.cos(r) * j, y - Math.sin(r) * j, saiHex(k * 3.4 + j * 0.6), z(6) > 0.6 && !j ? 2 : 1); }
};
FX_FLOOR.add('saiCut');          // (behind whoever it hits, so they are seen taking it)
// a four-armed glint
function saiStar(q, x, y, r, c = 0) { if (r < 0.7) return; x = Math.round(x); y = Math.round(y); for (let k = 0; k <= r; k++) { const f = k / r, w = Math.max(0, Math.round((1 - f) * (1 - f) * r * 0.14)); for (let j = -w; j <= w; j++) { const C = saiHex(c + f * 2.8 + (w ? Math.abs(j) / w : 0)); for (const s of [-1, 1]) { saiPx(q, x + j, y + s * k, C); saiPx(q, x + s * k * 0.6, y + j, C); } } } }
FX_KINDS.saiGlint = (q, e, u) => saiStar(q, e.x, e.y, e.r * Math.sin(Math.min(1, u * 1.15) * Math.PI));
FX_KINDS.saiGlintB = FX_KINDS.saiGlint; FX_FLOOR.add('saiGlintB');
FX_KINDS.saiMotes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.4 + 0.6 * z(1)); if (dt > l) continue; const k = dt / l, s = 1 - Math.exp(-dt * 2.2), x = e.x + (z(2) - 0.5) * e.w + (z(3) - 0.5) * (e.sp || 50) * s + 3 * Math.sin(dt * 3 + i), y = e.y + (z(5) - 0.5) * (e.h || 20) - (e.up || 0) * z(4) * s; if (e.hit && saiOver({ x: e.hit.x, y: e.hit.y }, x, y)) continue; saiPx(q, x, y, saiHex(0.8 + k * 4.6), z(6) < 0.22 && k < 0.5 ? 2 : 1); } };
// the field going dark. e.k how dark, in and out (times)
FX_KINDS.saiDim = (q, e, u, dt) => { const T = e.t0 + dt, k = e.k * saiS(T, e.t0, e.t0 + (e.in || 0.5)) * (1 - saiS(T, e.out, e.out + (e.off || 0.5))); q.globalAlpha = k; q.fillStyle = '#04050f'; q.fillRect(-90, -70, 820, 500); q.globalAlpha = 1; }; FX_FLOOR.add('saiDim');

// ---------------------------------------------------------------- MOONWHEEL: where she is, and how far round
const SAW = { r: 47, gap: 25, tip: 12 }, SAI_PIV = 46;          // (the wheel's size, half its gap, and how far below level the point is as it lands)
function saiWheelAt(a, T) {
  const u = a.actor, w = a.target, d = View.dirOf(u), L1 = a.blows[0].L, L2 = a.blows[1] ? a.blows[1].L : L1 + 1.15, t0 = a.t0 + 0.86, Dx = (w.x - u.x) * d, n = SAW.r * Math.cos(SAW.tip * D2R), A = Dx - n, B = Dx + n, far = Math.min(Dx + 150, d < 0 ? u.x - 14 : 626 - u.x); let f;
  const tl = a.done ? a.lastL + (a.tailLate || 0) : 1e9, one = a.done && a.bi < 2, TH = (one ? tl : Math.max(L2, Math.min(tl, L2 + 0.6))) + 1.04;          // (when she is home: before the tail has her step out of it. one: it stopped at the first blow)
  const v = 1.75 * (A + 30) / ((L1 - t0) * 0.64), S = far - A, out = s => A + S * (1 - Math.exp(-s * v / S)), vel = s => v * Math.exp(-s * v / S), back = (T0, f0, v0, v1 = 0, T1 = TH, f1 = 0) => { const D = T1 - T0, k = saiU(T, T0, T1), K = k * k; return f0 * (2 * K * k - 3 * K + 1) + D * v0 * (K * k - 2 * K + k) + f1 * (3 * K - 2 * K * k) + D * v1 * (K * k - K); };
  if (T < t0) f = 0; else if (T < L1) { const k = saiU(T, t0, L1), b = 0.36; f = k < b ? -30 * Math.sin(k / b * Math.PI / 2) : lerp(-30, A, Math.pow((k - b) / (1 - b), 1.75)); }          // (back a little first; then at them)
  else if (one && T > tl + 0.16) f = back(tl + 0.16, out(tl + 0.16 - L1), vel(tl + 0.16 - L1));
  else { const t1 = L2 - 0.42, f1 = out(t1 - L1), v2 = 2.1 * (f1 - B) / 0.42; if (T <= t1) f = out(T - L1); else if (T < L2) f = lerp(f1, B, Math.pow(saiU(T, t1, L2), 2.1)); else f = back(L2, B, -v2); }          // (through them and on, slower and slower; and back the same way, faster)
  const L = one ? L1 : L2, z = saiS(T, t0, t0 + 0.5) * (1 - saiS(T, L + 0.1, TH - 0.1)); return { x: u.x + d * f, y: lerp(u.y, w.y + 1, z), f, roll: f / SAW.r / D2R, A, TH, home: T >= TH };
}
// what of her is not in a pose: the wheel turning
function saiState(v, p, t, a) {
  if (!a || a.id !== 'saiWheel') return; const T = View.dispTime(a, t), W = saiWheelAt(a, T); if (T > a.t0 + 0.86 && !W.home) { p.roll = W.roll; p.piv = SAI_PIV; }
  const k = saiS(T, a.t0 + 0.3, a.t0 + 0.94) * (1 - saiS(T, W.TH, W.TH + 0.6)); let m = SAW.tip + SAW.gap - W.A / SAW.r / D2R - p.mo; m -= Math.round(m / 360) * 360; p.mo += m * k;          // (turned in its place so that its point is what arrives)
}
// what it leaves: its rims behind it, the line its leading point draws in the air, and the line it scores along the floor
FX_KINDS.saiWake = (q, e, u, dt) => {
  const T = saiDT(e, dt), v = View.of(e.a.actor); if (!v || !v.p) return; const s = v.flip ? -1 : 1, at = z => { const W = saiWheelAt(e.a, z), o = saiWheelAt(e.a, z - 0.01); return { x: W.x, y: W.y - SAI_PIV, r: SAW.r, mt: 0.12, mq: 0.893, sx: 1, sy: 1, open: saiWA(s, v.p.mo + W.roll), roll: W.roll, v: (W.f - o.f) / 0.01, fy: W.y }; }, on = z => z > e.t0 + 0.1 && z < e.T1;
  if (T < e.T1 + 0.1) {
    for (let i = 7; i >= 1; i--) { const z = T - i * 0.017; if (!on(z)) continue; const M = at(z); if (Math.abs(M.v) > 120) saiRimPx(q, M, saiHex(2.2 + i * 0.55), clamp(Math.abs(M.v) / 420, 0, 1) * (0.75 - i * 0.07)); }
    const N = 34; let o = null; for (let i = 0; i < N; i++) { const z = T - i * 0.006; if (!on(z)) break; const M = at(z), p = saiRim(M, M, saiWA(s, v.p.mo + M.roll + (M.v >= 0 ? -SAW.gap : SAW.gap)), 1); if (o && Math.abs(M.v) > 100 && Math.hypot(o.x - p.x, o.y - p.y) < 30) { const n = Math.ceil(Math.hypot(o.x - p.x, o.y - p.y)), w = i < 8 ? 3 : i < 18 ? 2 : 1; for (let j = 0; j < n; j++) saiPx(q, lerp(o.x, p.x, j / n) - (w >> 1), lerp(o.y, p.y, j / n) - (w >> 1), saiHex(i / N * 5), w, w); } o = p; }
  }
  const C = e.S || (e.S = []), M = at(Math.min(T, e.T1)); if (T < e.T1) { const l = C[C.length - 1]; if (!l || Math.abs(l.x - M.x) > 1.5) C.push({ x: M.x, y: M.fy + 1, t: T }); } for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], n = Math.max(1, Math.abs(Math.round(b.x - a.x))), k = (T - b.t) / 0.8; if (k > 1) continue; for (let j = 0; j < n; j++) { const x = Math.round(lerp(a.x, b.x, j / n)); if (hash2(x, 2, 6) < k) continue; saiPx(q, x, lerp(a.y, b.y, j / n), saiHex(0.8 + k * 4.6)); } }
};

// ---------------------------------------------------------------- CRADLE: the blade under one of them, and where that puts them
const saiCT = a => { const B = a.blows, t0 = a.t0, n = B.length, cut = a.done && a.bi < n, E = B[n - 1].L; return { t0, in0: t0 + 0.52, at: t0 + 0.98, up: t0 + 1.24, R: B.slice(0, 3).map(b => b.L), E, rel: cut ? (a.lastL || t0) + 0.06 : E + 0.1, cut }; };
const SAI_ROCK = [20, -30, 42];
function saiRock(C, T) { const K = [C.up - 0.08, ...C.R]; if (T <= K[0]) return 0; for (let i = 1; i < K.length; i++) if (T < K[i]) return lerp(i > 1 ? SAI_ROCK[i - 2] : 0, SAI_ROCK[i - 1], smooth(saiU(T, K[i - 1], K[i]))); return SAI_ROCK[2] * (1 - saiS(T, C.R[2], C.R[2] + 0.42)); }
const saiHigh = (C, T) => 30 * easeOut(saiU(T, C.at, C.up + 0.1)) + 12 * saiS(T, C.R[2] + 0.1, C.R[2] + 0.6);
function saiCradleAt(a, T) {
  const C = saiCT(a), w = a.target, r = 37, H = saiRest(a), lie = { x: w.x, y: w.y + 5 - r, r, open: 270, mt: 0.26, mq: 0.96 };
  if (T < C.at) { const k = saiS(T, C.in0, C.at), M = saiMixM(H, lie, Math.pow(k, 1.15)); M.y = lerp(H.y, lie.y, easeOut(saiU(T, C.in0, C.in0 + 0.3))); return M; }
  const th = saiRock(C, T), M = { x: w.x + th * 0.34, y: w.y + 5 - r - saiHigh(C, T), r, open: 270 + th * 1.15, mt: 0.26, mq: 0.96, sx: 1, sy: 1 };
  const c = saiU(T, C.E - 0.34, C.E); if (c > 0) { const k = c * c * c; M.mt = lerp(0.26, 0.07, k); M.mq = lerp(0.96, 0.93, k); M.r = lerp(r, 31, k) - 7 * saiU(T, C.E, C.E + 0.06); const R = saiRide(a, Math.min(T, C.E)); if (R) M.y = lerp(M.y, R.y - 24, smooth(c)); M.x = lerp(M.x, w.x, c); } return M;
}
// where the one in it stands: the lowest point of the inside, and a little past it (they slide)
function saiRide(a, T) {
  const C = saiCT(a), w = a.target, r = 37; if (T < C.at - 0.02) return null; const P = Z => { const th = saiRock(C, Z), o = (270 + th * 1.15) * D2R, cx = w.x + th * 0.34 + Math.cos(o) * r * 0.26, cy = w.y + 5 - r - saiHigh(C, Z) + Math.sin(o) * r * 0.26, ps = th * 1.35 * D2R; return { x: cx + Math.sin(ps) * r * 0.93, y: cy + Math.cos(ps) * r * 0.93 }; };
  if (T < C.rel) return P(T); const p = P(C.rel), k = saiU(T, C.rel, C.rel + 0.3), b = saiU(T, C.rel + 0.3, C.rel + 0.5); if (k >= 1 && b >= 1) return null; return { x: lerp(p.x, w.x, k), y: k < 1 ? lerp(p.y, w.y, k * k) : w.y - 6 * Math.sin(b * Math.PI) };
}
let saiHeroAt = function (v, t) { const F = View.F, a = F && F.act; if (!a || a.id !== 'saiCradle' || a.target !== v.u) return null; const P = saiRide(a, View.dispTime(a, t)); return P ? { x: Math.round(P.x), y: v.u.y, up: Math.round(v.u.y - P.y), flip: null } : null; };
// the two points meet: the ring bites down to nothing, then goes out wide as a thread
FX_KINDS.saiShut = (q, e, u) => {
  const R = 26 + (e.R - 26) * easeOut(u), n = Math.ceil(R * 7), w = (1 - u) * 5; for (let i = 0; i < n; i++) { const a = i / n * TAU; if (hash2(i >> 1, 3, e.seed) < u * 1.15 - 0.1) continue; for (let j = 0; j <= w; j++) saiPx(q, e.x + Math.cos(a) * (R - j), e.y + Math.sin(a) * (R - j), saiHex(j / (w + 0.1) * 3 + u * 3.4)); }
  for (const s of [-1, 1]) { const l = 62 * (1 - u) * (1 - u); for (let i = 0; i < l; i++) { const h = Math.round((1 - i / l) * 3 * (1 - u)); saiPx(q, e.x - h, e.y + s * i, saiHex(i / l * 3 + u * 2), 2 * h + 1); } }
};

FX_FLOOR.add('saiShut');

// ---------------------------------------------------------------- YOUR SHADOW
const SAI_FOOT = 27;          // (how far in front of her the foot comes down)
const saiShT = a => ({ go: a.t0 + 0.36, up: a.t0 + 1.16, sh: a.t0 + 1.02, lie: a.t0 + 1.74, L: a.blows[0].L });
function saiShadeAt(a, T) { const C = saiShT(a), w = a.target, d = View.dirOf(a.actor), H = saiRest(a), Z = { x: clamp(w.x + d * 92, 44, 596), y: 74, r: 27, open: saiWA(d, -152), mt: 0.2, mq: 0.97 }, k = saiS(T, C.go, C.up), M = saiMixM(H, Z, k); M.y = lerp(H.y, Z.y, easeOut(k)) - 34 * Math.sin(k * Math.PI) + 1.5 * Math.sin((T - C.up) * 1.6) * saiU(T, C.up, C.up + 0.5); return M; }
FX_KINDS.saiShadow = (q, e, u, dt) => {          // theirs, along the floor, as far as her foot; and torn when she treads on it
  const v = View.of(e.a.target), T = saiDT(e, dt), C = saiShT(e.a); if (!v || !v.st || !v.st.w) return; const g = saiS(T, C.sh, C.lie), h = Math.max(24, -v.st.oy - 4), X = e.E.x - v.x, Y = e.E.y - v.y, Kx = X / h * g, Ky = Y / h * g, st = v.st, f = v.flip ? -1 : 1, tr = saiU(T, C.L, C.L + 0.5), al = 0.9 * saiU(T, C.sh, C.sh + 0.2) * (1 - saiS(T, C.L + 0.5, C.L + 1)); if (al <= 0) return;
  // (the light it is cut out of: pale on the floor, from them to her, thinning out to nothing at its edge)
  const cx = v.x + X * 0.46, cy = v.y + Y * 0.46, W = Math.abs(X) * 0.5 + 66, la = saiS(T, C.sh - 0.1, C.sh + 0.7) * Math.min(1, al * 1.4); q.save(); q.globalAlpha = la * 0.075; q.fillStyle = '#e8dcff'; for (let b = 0; b < 4; b++) for (let y = -42; y <= 42; y++) { if (cy + y < SAI_TOP) continue; const k = 1 - b * 0.2, z = 1 - (y / (42 * k)) ** 2; if (z <= 0) continue; const w = W * k * Math.sqrt(z), Y0 = Math.round(cy + y), x0 = Math.round(cx - w), x1 = Math.round(cx + w); q.fillRect(x0 + 9, Y0, Math.max(0, x1 - x0 - 18), 1); for (let j = 0; j < 22; j++) { if (hash2(j, y, b) > j / 22) continue; q.fillRect(x0 - 12 + j, Y0, 1, 1); q.fillRect(x1 + 12 - j, Y0, 1, 1); } } q.restore(); if (g < 0.03) return;
  for (const s of tr > 0 ? [-1, 1] : [0]) { q.save(); if (s) { const y = k => lerp(v.y, e.E.y, k) + 5 * Math.sin(k * 23); q.beginPath(); q.moveTo(v.x, y(0)); for (let k = 0; k <= 1.001; k += 0.05) q.lineTo(v.x + X * k * 1.06, y(k)); q.lineTo(v.x + X * 1.06, e.E.y + s * 70); q.lineTo(v.x, v.y + s * 70); q.closePath(); q.clip(); } q.imageSmoothingEnabled = false; q.globalAlpha = al; q.transform(0, 0.62 * f, -Kx, -Ky, v.x, v.y + s * 9 * easeOut(tr) + 1); q.drawImage(st.c, st.w, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); }
}; FX_FLOOR.add('saiShadow');
// the crack from her foot to theirs
FX_KINDS.saiRun = (q, e, u, dt) => {
  const k = saiU(dt, 0, e.run), die = clamp((dt - e.run) / (e.life - e.run), 0, 1), X = e.B.x - e.A.x, Y = e.B.y - e.A.y, n = Math.abs(Math.round(X));
  for (let i = 0; i < n * k; i++) { const f = i / n, x = e.A.x + X * f, y = e.A.y + Y * f + (bzNoise(i / 9, 2, e.seed) - 0.5) * 15 * Math.sin(Math.PI * Math.min(1, f * 1.06)); if (hash2(i, 4, e.seed) < die * 1.1) continue; const h = Math.max(0, Math.round((1 - Math.abs(f - k) * 3) * 4 * (1 - die))); saiPx(q, x, y + 1, '#0a0510', 1, 2); for (let j = 0; j <= h; j++) saiPx(q, x, y - j, saiHex(j / (h + 1) * 2 + die * 4)); if (i % 23 === 5) for (let j = 0; j < 12 * (1 - die); j++) saiPx(q, x + j * Math.sign(X) * 0.7, y + (hash2(i, 5, e.seed) < 0.5 ? -1 : 1) * j * 0.6, saiHex(2 + j * 0.25 + die * 3)); }
}; FX_FLOOR.add('saiRun');
// the blade comes up out of the floor and through them, point first
function saiFangAt(e, T) { const k = easeOut(saiU(T, e.L - 0.06, e.L + 0.07)), w = saiS(T, e.L + 0.3, e.L + 0.8); return { x: e.x - e.d * 4, y: lerp(e.y + 64, e.y - 30, k) - 5 * saiU(T, e.L, e.L + 0.7), r: 56, open: saiWA(e.d, lerp(250, 160, k) - 12 * saiU(T, e.L, e.L + 0.6)), mt: lerp(0.26, 0.03, w), mq: lerp(0.96, 0.998, w), sx: 1, sy: 1 }; }

// ---------------------------------------------------------------- STILL WATER
const saiWT = a => { const E = a.blows[a.blows.length - 1].L; return { on: a.t0 + 0.82, sink: a.t0 + 0.94, gone: a.t0 + 1.4, fin: a.t0 + 1.5, out: E + 0.95, E }; }, SAI_TOP = 216;
// the floor is water: near black, the sky in it, and everyone standing on it upside down
function saiPond() { if (saiPond.c) return saiPond.c; const c = saiPond.c = document.createElement('canvas'); c.width = 800; c.height = 150; const q = c.getContext('2d'), P = ['#05060f', '#080b1c', '#0d1230', '#141c46', '#1d2a5e']; for (let y = 0; y < 150; y++) for (let x = 0; x < 800; x++) { const n = bzNoise(x / 60, y / 5, 3) * 0.6 + bzNoise(x / 22, y / 2.4, 5) * 0.4, v = 2.9 - 2.3 * y / 150 + (n - 0.5) * 3 + ((x + y) % 2 ? 0.25 : -0.25); q.fillStyle = P[clamp(Math.floor(v), 0, 4)]; q.fillRect(x, y, 1, 1); } return c; }
FX_KINDS.saiPool = (q, e, u, dt, t) => {
  const T = e.t0 + dt, C = e.C, g = easeOut(saiU(T, C.on, C.on + 0.75)), o = saiS(T, C.out, C.out + 0.6), R = 700 * g * (1 - o), x0 = e.x, y0 = e.y, rim = a => R * (0.96 + 0.06 * bzNoise(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + t, 4)); if (R < 3) return; q.save(); q.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = rim(a); q.lineTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r * 0.36); } q.clip(); q.beginPath(); q.rect(-90, SAI_TOP, 820, 200); q.clip(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.93; q.drawImage(saiPond(), -80, SAI_TOP); q.globalAlpha = 1;
  for (let i = 0; i < 80; i++) { const k = (t * (0.16 + 0.2 * hash2(i, 1, 9)) + hash2(i, 2, 9)) % 1, y = SAI_TOP + 3 + 140 * Math.pow(hash2(i, 3, 9), 1.5), l = (3 + (y - SAI_TOP) * 0.13) * Math.sin(k * Math.PI), x = -60 + 760 * hash2(i, 4, 9) + 8 * Math.sin(t * 0.5 + i); if (l > 1) saiPx(q, x - l / 2, y, i % 7 === 0 ? SAX[3] : i % 3 ? '#26346e' : '#3c4c8c', Math.round(l), 1); }
  // (each of them, upside down and broken by the ripples)
  for (const v of View.vis) { if (!v || !v.st || !v.st.w || v.u.off || v.alpha === 0) continue; const st = v.st, f = v.flip ? -1 : 1, n = Math.min(st.h, 78), b = v.y - (v.lift || 0); for (let j = 0; j < n; j++) { const sy = st.h - 1 - j, yy = Math.round(b + st.oy + st.h + j * 0.8); if (yy > 358) break; const w = Math.round(Math.sin(t * 3 + j * 0.5) * (0.4 + j * 0.03)); q.globalAlpha = 0.36 * (1 - j / n); if (f > 0) q.drawImage(st.c, 0, sy, st.w, 1, v.x + st.ox + w, yy, st.w, 1); else { q.save(); q.translate(v.x + w, 0); q.scale(-1, 1); q.drawImage(st.c, 0, sy, st.w, 1, st.ox, yy, st.w, 1); q.restore(); } } } q.globalAlpha = 1; q.restore();
  if (g < 1 || o > 0) for (let i = 0; i < 260; i++) { const a = i / 260 * TAU, r = rim(a), y = y0 + Math.sin(a) * r * 0.36; if (y > SAI_TOP) saiPx(q, x0 + Math.cos(a) * r, y, saiHex(1 + 3 * hash2(i, 2, 3)), 2, 1); }
}; FX_FLOOR.add('saiPool');
FX_KINDS.saiRipple = (q, e, u, dt) => { for (let m = 0; m < (e.m || 2); m++) { const k = clamp((dt - m * 0.12) / (e.life - m * 0.12), 0, 1); if (k <= 0) continue; const R = e.R * easeOut(k), n = Math.ceil(R * 4); for (let i = 0; i < n; i++) { const a = i / n * TAU; if (hash2(i >> 1, m, 5) < k * 1.1 - 0.1) continue; const y = e.y + Math.sin(a) * R * 0.28; if (y > SAI_TOP) saiPx(q, e.x + Math.cos(a) * R, y, saiHex(1.4 + m + k * 3.4)); } } }; FX_FLOOR.add('saiRipple');
FX_KINDS.saiSplash = (q, e, u, dt) => {          // a crown of it, thrown up and falling back
  for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), a = z(1) * TAU, v = (70 + 120 * z(2)) * (e.k || 1), x = e.x + Math.cos(a) * (6 + (18 + 46 * z(3)) * dt) + (e.d || 0) * 60 * z(4) * dt, y = e.y + Math.sin(a) * 4 - v * dt + 210 * dt * dt; if (y > e.y + 5) continue; const l = clamp(Math.round((v - 420 * dt) * 0.05), 1, 6); for (let j = 0; j < l; j++) saiPx(q, x, y + j, j < 1 ? SAX[0] : j < 3 ? '#b8c8f4' : '#5a6eb8'); }
  const h = 26 * (e.k || 1) * Math.sin(Math.min(1, u * 2.6) * Math.PI); if (h > 1) for (let i = -9; i <= 9; i++) { const H = h * (1 - Math.abs(i) / 10) * (0.5 + 0.7 * hash2(i, Math.floor(dt * 24), e.seed)); for (let j = 0; j < H; j++) if ((i + j) % 2 || j > H - 3) saiPx(q, e.x + i, e.y - j, j > H - 3 ? SAX[0] : '#8ea4e6'); }
};
// its way round: past leap i it goes under, comes up as a fin, and round to the side of the next one. d: which way it leaps
function saiWay(a) {
  if (a.saiW && a.saiW.n === a.blows.length) return a.saiW; const C = saiWT(a), P = a.blows.map((b, i) => ({ b, d: (i + Math.floor(a.t0 * 7)) % 2 ? 1 : -1 })), D = View.dirOf(a.actor), W = { n: P.length };
  const R = W.leap = i => { const u = P[i].b.tgt || a.target, L = P[i].b.L, d = P[i].d; return { in: L - 0.2, out: L + 0.28, u, d, A: { x: u.x - d * 46, y: u.y + 2 }, B: { x: u.x + d * 52, y: u.y + 2 } }; };
  W.fin = T => {          // where the fin is (null: it is not up)
    for (let i = 0; i < P.length; i++) { const r = R(i), s = i ? R(i - 1) : null, t0 = s ? s.out + 0.04 : C.fin; if (T < t0 || T > r.in) continue; const A = s ? s.B : { x: a.actor.x + D * 30, y: a.actor.y + 6 }, k = saiU(T, t0, r.in), v = s ? s.d : D, m = (p0, p1, p2, p3) => { const q = 1 - k; return q * q * q * p0 + 3 * q * q * k * p1 + 3 * q * k * k * p2 + k * k * k * p3; }, sd = (i + (s ? 0 : 1)) % 2 ? 1 : -1;
      return { x: m(A.x, A.x + v * 70, r.A.x - r.d * 70, r.A.x), y: clamp(m(A.y, A.y + sd * 26, r.A.y + sd * 30, r.A.y), SAI_TOP + 16, 346), up: Math.min(1, k * 6, (1 - k) * 7) }; } return null; };
  return (a.saiW = W);
}
FX_KINDS.saiFin = (q, e, u, dt, t) => {
  const T = saiDT(e, dt), W = saiWay(e.a), p = W.fin(T); for (let i = 30; i >= 1; i--) { const s = i * 0.014, A = W.fin(T - s), B = W.fin(T - s - 0.014); if (!A || !B) continue; const dx = A.x - B.x, dy = A.y - B.y, l = Math.hypot(dx, dy) || 1, o = 2 + s * 30, al = i / 30; for (const z of [-1, 1]) for (let j = 0; j < l; j++) { if (hash2(i, j, z + 4) < al * 0.8) continue; saiPx(q, lerp(B.x, A.x, j / l) - dy / l * o * z, lerp(B.y, A.y, j / l) + dx / l * o * z * 0.45 + 1, al < 0.3 ? SAX[1] : al < 0.6 ? '#8ea4e6' : '#3c4c8c'); } }
  if (!p) return; const z = W.fin(T + 0.02) || p, o = W.fin(T - 0.02) || p, d = z.x >= o.x ? 1 : -1, r = 25, tip = -90 - 22 * d, M = { x: p.x - Math.cos(tip * D2R) * r, y: p.y + r - 17 * p.up, r, open: tip - 74 * d, mt: 0.26, mq: 0.96, sx: 1, sy: 1 }; q.save(); q.beginPath(); q.rect(-100, -200, 900, 200 + p.y + 1); q.clip(); saiLoose(q, M); q.restore(); for (let i = -5; i <= 5; i++) if (hash2(i, Math.floor(t * 20), 4) < 0.7) saiPx(q, p.x + i + d * 4, p.y + (Math.abs(i) < 3 ? 1 : 0), i % 2 ? SAX[1] : '#b8c8f4');
}; FX_FLOOR.add('saiFin');
// leap i: up out of it on one side, over and through them, and in again on the other
function saiLeapAt(a, i, T) { const r = saiWay(a).leap(i); if (T < r.in || T > r.out) return null; const k = saiU(T, r.in, r.out); return { x: lerp(r.A.x, r.B.x, k), y: r.u.y + 26 - 58 * Math.sin(Math.PI * (0.04 + 0.92 * k)), r: 31, open: 90 + r.d * (k - 0.5) * 190, mt: 0.26, mq: 0.96, sx: 1, sy: 1 }; }

// ---------------------------------------------------------------- the moves
ART.saint.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, tl = a.lastL + (a.tailLate || 0);
  const light = (x, y, r, t0, life, al = 0.5, col = SAI_LT) => V.lights.push({ x, y, r: r * 0.62, col, a: al * 0.42, t0, life }), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, hit = (b, up = 24) => { const v = V.of(b.tgt || a.target); return v ? { x: v.u.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const cut = (c, T, o) => Fx.kind('saiCut', Object.assign({ x: c.x, y: c.y, R: 44, w: 0.3, open: 0, t0: T, life: 0.5, seed: sd(T * 5) }, o)), dust = (x, y, T, n = 4) => { for (const d of [-1, 1]) Fx.dust({ x, y, dir: d, n, t0: T }); };
  const wax = T => { if (due('wx', T)) play('saiWax', T); if (due('wf', T + 0.62)) { const R = saiRest(a), p = saiRim(R, R, saiWA(dir, -24 - 74), 1); Fx.kind('saiGlint', { x: p.x, y: p.y, r: 13, t0: T + 0.62, life: 0.4 }); } };          // (the blade back behind her: a line, then the whole of it, then its point shines)

  if (id === 'saiWheel') {
    const G = T0 + 0.86, L2 = E.L, c = hit(B[0]); if (due('rs', T0 + 0.1)) play('saiTurn', T0 + 0.1); if (due('up', T0 + 0.8)) { play('saiStep', T0 + 0.74); play('saiRoll', G + 0.2, { dur: L2 + 1 - G }); } if (due('tr', G)) Fx.kind('saiWake', { a, t0: G, T1: L2 + 0.95, life: L2 + 2.2 - G });
    for (let i = 0; i < 60; i++) { const T = G + 0.3 + i * 0.05; if (T < L2 + 0.8 && due('sp' + i, T)) { const W = saiWheelAt(a, T), sp = (W.x - saiWheelAt(a, T - 0.03).x) / 0.03; if (Math.abs(sp) > 140) { Fx.sparks({ x: W.x - Math.sign(sp) * 6, y: W.y, dx: -Math.sign(sp), dy: -0.7, n: 4, speed: 60 + Math.abs(sp) * 0.16, t0: T, tones: SAX.slice(0, 5) }); if (i % 2) Fx.dust({ x: W.x, y: W.y, dir: -Math.sign(sp), n: 2, t0: T }); if (i % 3 === 0) light(W.x, W.y - 30, 90, T, 0.16, 0.3); } } }
    if (c) B.forEach((b, i) => { const L = b.L, w = i ? -1 : 1; if (due('wh' + i, L - 0.16)) play('saiWhoom', L - 0.16, { i }); if (live(i) && due('h' + i, L)) { cut({ x: c.x - dir * w * 26, y: c.y - 16 }, L, { R: 56, w: 0.27, open: saiWA(dir, w > 0 ? 150 : 30), an: Math.atan2(0.5, dir * w), n: 30, life: 0.55 }); light(c.x, c.y, 140, L, 0.28, 0.8); shake(L, 4.5 + i * 1.5, 0.26); play('saiCutS', L, { i, big: !!i }); } });
    if (a.done && due('ld', tl + 1.22)) { play('saiStep', tl + 1.22); play('saiBell', tl + 1.28, { i: 0 }); dust(u.x, u.y, tl + 1.22); }
  }
  if (id === 'saiCradle') {
    const C = saiCT(a), c = hit(B[0]); if (due('go', C.in0)) { Fx.kind('saiBlade', { a, at: T => (T < C.in0 ? null : saiCradleAt(a, T)), n: 5, t0: C.in0, T1: C.E + 0.07, al: T => { const Z = saiCT(a); return Z.cut ? 1 - saiU(T, Z.rel, Z.rel + 0.3) : 1; }, life: C.E + 0.9 - C.in0 }); play('saiSlide', C.in0); } if (due('sc', C.at)) { play('saiLift', C.at); if (c) dust(c.x, c.fy, C.at); }
    if (c) [0, 1, 2].forEach(i => { const L = C.R[i]; if (B[i] && live(i) && due('h' + i, L)) { const s = Math.sign(SAI_ROCK[i]), M = saiCradleAt(a, L), g = saiRim(M, M, M.open + s * 96, 0.9), P = saiRide(a, L); play('saiBell', L, { i: i + 1 }); cut({ x: lerp(P.x, g.x, 0.5), y: P.y - 22 }, L, { R: 22 + 4 * i, w: 0.34, open: s > 0 ? 180 : 0, n: 10 + 4 * i, life: 0.34, an: s > 0 ? 0 : Math.PI }); light(P.x, P.y - 20, 84, L, 0.24, 0.6); shake(L, 1.6 + i * 0.6); } });
    if (due('cl', C.E - 0.5)) play('saiClose', C.E - 0.5);
    if (c && live(3) && due('sh', C.E)) { const P = saiRide(a, C.E); Fx.kind('saiShut', { x: P.x, y: P.y - 24, R: 92, t0: C.E + 0.05, life: 0.5, seed: sd(3) }); Fx.kind('saiMotes', { hit: { x: P.x, y: P.y - 24 }, x: P.x, y: P.y - 24, w: 30, h: 30, n: 46, sp: 210, up: 40, t0: C.E + 0.06, life: 0.9, seed: sd(4) }); light(P.x, P.y - 24, 190, C.E, 0.36, 0.45); shake(C.E, 6.5, 0.34); play('saiShutS', C.E); }
    if (c && due('dr', C.rel + 0.3)) { play('saiStep', C.rel + 0.3); dust(c.x, c.fy, C.rel + 0.3, 5); } if (a.done) wax(tl + 1.22);
  }
  if (id === 'saiShade') {
    const C = saiShT(a), c = hit(B[0]), L = C.L, EP = { x: u.x + dir * SAI_FOOT, y: u.y + 1 }; if (due('go', C.go)) { Fx.kind('saiBladeB', { a, at: T => saiShadeAt(a, T), n: 5, t0: C.go, T1: 1e9, al: T => 1 - saiS(T, L + 0.5, L + 1), life: L + 1.3 - C.go }); play('saiTurn', C.go); }
    for (let i = 0; i < 24; i++) { const T = C.up - 0.1 + i * 0.16; if (T < L + 0.6 && due('lg' + i, T)) { const M = saiShadeAt(a, T); light(M.x, M.y, 150, T, 0.5, 0.5); if (c && i % 2) light(c.x + dir * 30, c.y, 80, T, 0.5, 0.16); } }
    if (due('sd', C.sh)) { Fx.kind('saiShadow', { a, E: EP, t0: C.sh, life: L + 1.4 - C.sh }); play('saiHush', C.sh, { dur: L - C.sh - 0.2 }); } if (due('ft', L - 0.04)) { play('saiTread', L - 0.04); dust(EP.x, EP.y, L - 0.04, 3); }
    if (c && live(0)) {
      if (due('rn', L - 0.07)) Fx.kind('saiRun', { A: EP, B: { x: c.x, y: c.fy }, run: 0.07, t0: L - 0.07, life: 0.95, seed: sd(2) });
      if (due('hh', L - 0.06)) { const e = { L, x: c.x, y: c.fy, d: dir }; for (const back of [0, 1]) Fx.kind(back ? 'saiBladeB' : 'saiBlade', { a, at: T => (T < L - 0.06 || (T >= L) !== !!back ? null : saiFangAt(e, T)), clip: () => c.fy + 2, n: back ? 0 : 7, t0: L - 0.06, T1: L + 0.8, life: 1.5 }); }
      if (due('h2', L)) { cut({ x: c.x + dir * 2, y: c.y - 8 }, L, { R: 70, w: 0.22, open: saiWA(dir, 160), an: -Math.PI / 2, n: 44, life: 0.7 }); Fx.kind('saiGlintB', { x: c.x, y: c.y - 6, r: 46, t0: L, life: 0.26 }); Fx.kind('saiMotes', { hit: c, x: c.x, y: c.fy, w: 60, h: 8, n: 60, sp: 130, up: 120, t0: L, life: 1.2, seed: sd(6) }); light(c.x, c.y, 220, L, 0.4, 0.45); shake(L, 8, 0.42); play('saiCutS', L, { big: true, up: true }); }
    } if (a.done) wax(tl + 1.14);
  }
  if (id === 'saiWater') {
    const C = saiWT(a), W = saiWay(a), H = saiRest(a), P = { x: u.x + dir * 34, y: u.y + 3 };
    if (due('on', C.on)) { Fx.kind('saiPool', { C, x: P.x, y: P.y, t0: C.on, life: C.out + 0.62 - C.on }); Fx.kind('saiRipple', { x: P.x, y: P.y, R: 170, m: 4, t0: C.on, life: 1.3 }); play('saiDrop', C.on); play('saiStill', C.on + 0.1, { dur: C.out - C.on }); light(P.x, P.y, 90, C.on, 0.4, 0.5); }
    // (it tips back and goes straight down into it)
    if (due('sk', C.sink - 0.1)) Fx.kind('saiBladeB', { a, at: T => { const k = saiU(T, C.sink, C.gone); return Object.assign({}, H, { y: H.y + 96 * k * k, open: H.open - 20 * k }); }, clip: () => u.y + 3, mirror: true, t0: C.sink - 0.1, T1: C.gone, life: C.gone - C.sink + 0.8 });
    if (due('sr', C.gone - 0.12)) { Fx.kind('saiRipple', { x: H.x, y: u.y + 3, R: 90, m: 3, t0: C.gone - 0.12, life: 1 }); play('saiDrop', C.gone - 0.12, { low: true }); } if (due('fn', C.fin - 0.02)) Fx.kind('saiFin', { a, t0: C.fin - 0.02, life: C.E + 1 - C.fin });
    B.forEach((b, i) => {
      const r = W.leap(i), L = b.L, c = hit(b); if (!live(i) || !c) return; if (due('lp' + i, r.in)) { Fx.kind('saiBlade', { a, at: T => saiLeapAt(a, i, T), clip: () => r.u.y + 3, n: 8, t0: r.in, T1: r.out, life: 1.3 }); Fx.kind('saiSplash', { x: r.A.x, y: r.A.y, d: r.d, n: 40, k: 1.1, t0: r.in, life: 0.8, seed: sd(i) }); Fx.kind('saiRipple', { x: r.A.x, y: r.A.y, R: 64, t0: r.in, life: 0.8 }); play('saiLeap', r.in, { i }); }
      if (due('h' + i, L)) { cut({ x: c.x - r.d * 6, y: c.y + 6 }, L, { R: 40, w: 0.36, open: 90, an: r.d > 0 ? -0.5 : Math.PI + 0.5, n: 22, life: 0.46, ground: c.fy + 2 }); light(c.x, c.y, 120, L, 0.26, 0.7); shake(L, 3 + i, 0.2); play('saiCutS', L, { i, big: i === B.length - 1 }); }
      if (due('dv' + i, r.out - 0.03)) { Fx.kind('saiSplash', { x: r.B.x, y: r.B.y, d: r.d * 0.5, n: 34, k: 0.8, t0: r.out - 0.03, life: 0.7, seed: sd(i + 5) }); Fx.kind('saiRipple', { x: r.B.x, y: r.B.y, R: 76, m: 3, t0: r.out - 0.03, life: 1 }); play('saiDrop', r.out - 0.03, { low: true }); }
    }); if (a.done) wax(tl + 0.92);
  }
};

// ---------------------------------------------------------------- the camera, the dark, and where bodies are
{
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), A = ART.saint;
  A.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; const s = t - a.t0, v = V.of(a.actor), w = V.of(a.target); if (!v || !w || !a.blows.length) return null; const L = a.blows[a.blows.length - 1].L - a.t0, f = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) });
    if (a.id === 'saiCradle') return f(win(s, 0.8, L + 0.2, 0.6, 0.6), w.u.x + 14, w.u.y - 56, 1.5 + 0.22 * smooth(clamp((s - L + 0.5) / 0.4, 0, 1)));
    if (a.id === 'saiShade') return f(win(s, 0.2, L + 0.7, 0.7, 0.6), (v.u.x + w.u.x) / 2, 186, 1.16);
    if (a.id === 'saiWater') return f(win(s, 0.6, L + 0.8, 0.6, 0.6), 320, 180, 1); if (a.id === 'saiWheel') return f(win(s, 0.5, L + 0.5, 0.5, 0.5), 320, 190, 1.06); return null;
  };
  A.cineDark = function (V, a, t) { const s = t - a.t0, L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0; return a.id === 'saiShade' ? 0.66 * win(s, 0.4, L + 0.3, 0.8, 0.6) : a.id === 'saiCradle' ? 0.4 * win(s, 0.6, L, 0.5, 0.3) : a.id === 'saiWater' ? 0.3 * win(s, 0.6, L + 0.6, 0.5, 0.5) : 0; };
  const lane = (v, t) => { const a = View.F && View.F.act; if (!a || a.id !== 'saiWheel' || a.actor !== v.u) return null; const W = saiWheelAt(a, View.dispTime(a, t)); return W.home ? null : { x: Math.round(W.x), y: Math.round(W.y), up: 0, flip: null }; };
  const hook = () => { if (View.posHook && View.posHook.sai) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || lane(v, t) || saiHeroAt(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.sai = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  // (what a blow's flash, numbers and dust go by: where they have been lifted to)
  const g0 = View.tagOf; View.tagOf = function (v, t) { const a = this.F && this.F.act; if (a && a.id === 'saiCradle' && a.target === v.u && v.p) { const T = this.dispTime(a, t), C = saiCT(a); if (T > C.at && T < C.rel + 0.3) { v.p.roll = -saiRock(C, T) * 0.62 * (1 - saiU(T, C.rel, C.rel + 0.3)) * this.dirOf(v.u); v.p.piv = 2; } } return g0.apply(this, arguments); };          // (and they tip with it)
  const c0 = View.contactAt; View.contactAt = function (a) { const c = c0.apply(this, arguments), u = a && a.target, v = u && a.id === 'saiCradle' ? this.of(u) : null, o = v && saiHeroAt(v, this.F.t); return o ? { x: c.x + o.x - u.x, y: c.y - o.up } : c; };
}
