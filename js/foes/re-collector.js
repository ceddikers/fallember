'use strict';
// AREAS 1 TO 3, AGAIN: collector (docs/plan/90-areas-1-to-3-again.md). Loaded last.
// THE COLLECTOR. How he moves, where he goes, his ribbons and every timing stay as they were approved. New: what each of his nine
// weapons leaves behind. The ground here is a crust of warm ash with embers asleep under it. Every weapon opens it in its own way, and
// what's been opened glows along its edge for about a second and goes back to sleep:
//   halberd   lifts a slab of it          hammer  dents it, its rim pushed up on one side     shield  shoves it up into a ridge
//   hooks     two slits, leaning          fork    turns it over, straw and clods              staff   one small exact dent, dust out behind
//   axe       splits it, and the split runs on    whip   hairlines                            wood    parts nothing but the dust
// No white moons, no blue flower, no brass stars, no sun: the ribbon of whatever he's holding is the only bright thing in the air.
// the ground's five tones, the light ones held back (on the red hills they burn out)
const reCoG = () => { const T = RE_G(), k = T.join(); if (reCoG.k !== k) { reCoG.k = k; reCoG.v = [T[0], T[1], T[2], clbMixHex(T[2], T[3], 0.5), clbMixHex(T[3], T[4] || T[3], 0.4)]; } return reCoG.v; };
const RECO_E = ['#240b08', '#571a0d', '#9c370e', '#dc6c18', '#f8a63c'];          // (the embers, asleep to awake)
// how awake they are, s seconds after they were laid open: 0..1
const reCoHeat = (s, L = 1.1) => clamp(1.15 - s / L, 0, 1) * clamp(s / 0.03, 0, 1);
const reCoEmb = (h, z) => { const k = h * 1.15 - z; return k <= 0.02 ? null : RECO_E[k > 0.93 ? 4 : Math.min(3, Math.floor(k * 4.5))]; };

const RECO_STEEL = ['#dce4ec', '#b6c3d2', '#8696aa', '#5c6a7e', '#3c4757', '#2a323e'], RECO_IRON = ['#aebaca', '#8090a4', '#5a6678', '#404a5a', '#2c3440', '#20262f'];          // (the path of an edge, with no white in it)

// ---------------------------------------------------------------- what's left in the ground
// the crust broken open along a way      { P: [[x, y], ...], w: half as wide as it opens, g: how long it takes to run, up: how high its plates stand, side: 1 the far side, -1 the near one, 0 both, heat: how long it glows, life, floor: true }
FX_KINDS.reCoCrack = (q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 400, gone = bxFade(u, 0.7), HL = e.heat == null ? 1.1 : e.heat, up0 = e.up == null ? 6 : e.up, side = e.side == null ? 1 : e.side;
  if (!e.S) { const S = e.S = [], P = e.P; let s = 0; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let g = 0; g < L; g++) S.push([x0 + (x1 - x0) * g / L, y0 + (y1 - y0) * g / L, s++, (x1 - x0) / L, (y1 - y0) / L]); } e.N = s;
    e.pl = []; let k = 0, i = 0; while (k < s) { const n = 5 + Math.floor((9 + up0 * 0.6) * hash2(i, 1, sd)); e.pl.push([k, Math.min(s - 1, k + n), hash2(i, 2, sd), hash2(i, 3, sd), hash2(i, 4, sd)]); k += n; i++; } }
  const S = e.S, N = e.N, go = clamp(dt / (e.g || 0.08), 0, 1), to = Math.floor(N * go), w0 = e.w == null ? 3 : e.w, taper = f => Math.min(1, (e.fat ? 1 : f / 0.12) + 0.15, (1 - f) / 0.3 + 0.12);
  const jag = i => (A2FX.vn(i * 0.13, 3, sd) - 0.5) * 2;
  // its bed
  for (let k = 0; k < to; k++) {
    const [x, y, s, ux, uy] = S[k], f = s / N, W = w0 * taper(f) * (0.65 + 0.7 * hash2(s >> 2, 6, sd)), jy = jag(s) * (e.jag == null ? 2.4 : e.jag), born = f * (e.g || 0.08), h = HL ? reCoHeat(dt - born, HL * (0.8 + 0.4 * hash2(s >> 3, 7, sd))) : 0, X = Math.round(x - uy * jy), Y = y + ux * jy * 0.6;
    if (hash2(X, 5, sd) < gone) continue; const hy = Math.max(0.5, W * (0.5 + 0.5 * Math.abs(uy))), a = Math.round(Y - hy), b = Math.max(a, Math.round(Y + hy - 1));
    for (let yy = a; yy <= b; yy++) { const z = Math.abs(yy - Y) / (hy + 0.6), c = reCoEmb(h, 0.15 + 0.5 * z + 0.35 * hash2(X >> 1, yy, sd)); fxPx(q, X, yy, c || (yy === a ? T[0] : '#0d0605')); if (W > 2 && Math.abs(uy) > 0.35) fxPx(q, X + 1, yy, c || '#0d0605'); }
    if (w0 >= 1.6) { if (hash2(s >> 1, 8, sd) > (e.rim == null ? 0.45 : 1 - e.rim)) fxPx(q, X, b + 1, T[3]); if (hash2(s >> 1, 9, sd) > 0.6) fxPx(q, X, b + 2, T[1]); }
  }
  // the plates along it, pushed up: a lit top edge, a side in the shade, and embers where they broke off
  if (up0 > 0.5) for (const sg of side === 0 ? [1, -1] : [side]) for (const [k0, k1, z1, z2, z3] of e.pl) {
    if (k1 > to || k1 - k0 < 4 || z3 < (e.gap == null ? 0.18 : e.gap)) continue; const A = S[k0], B = S[Math.min(N - 1, k1 - 1)], f = (k0 + k1) / 2 / N, s = dt - f * (e.g || 0.08), rise = easeOut(clamp(s / 0.09, 0, 1)) * (1 - 0.3 * smooth(clamp((s - 0.12) / 0.25, 0, 1))), H = Math.min(up0 * (0.4 + 0.7 * z1), (k1 - k0) * 0.8 + 1.5) * taper(f) * rise, off = w0 * taper(f) * 0.6 + 1; if (H < 1.2 || hash2(k0, 5, sd) < gone) continue;
    const oy = sg > 0 ? -off : off + 1, lean = (z2 - 0.5) * 5 + (e.lean || 0), y0 = A[1] + oy, y1 = B[1] + oy, x0 = Math.min(A[0], B[0]), x1 = Math.max(A[0], B[0]) - 1, hi = z2 > 0.5, pk = hi ? 0.72 + 0.2 * z3 : 0.12 + 0.2 * z3, Q = [[x0 - 1, y0], [x0 + (hi ? 0 : lean * 0.5), y0 - H * (hi ? 0.18 : 0.75)], [lerp(x0, x1, hi ? 0.45 : 0.12) + lean * 0.6, y0 - H * (hi ? 0.72 : 1)], [lerp(x0, x1, hi ? 0.88 : 0.5) + lean * 0.6, y0 - H * (hi ? 1 : 0.8)], [x1 + (hi ? lean * 0.5 : 0), y1 - H * (hi ? 0.7 : 0.2)], [x1 + 1, y1]]; void pk;
    if (H < 6) rePoly(q, Q, T[z1 > 0.5 ? 2 : 1]); else enPoly(q, Q, (X, Y) => { const v = A2FX.vn(X * 0.3 + k0, Y * 0.14 + X * 0.1, sd + 3); return v > 0.64 ? T[2] : v < 0.38 || hash2(X, Y, sd + 5) > 0.93 ? T[0] : T[1]; }); const h = HL ? reCoHeat(s, HL) : 0; for (let x = Math.round(x0); x <= x1; x++) { const g = (x - x0) / Math.max(1, x1 - x0), yb = Math.round(lerp(y0, y1, g)); const c = reCoEmb(h, 0.3 + 0.4 * hash2(x, 3, sd)); fxPx(q, x, yb, c || T[0]); if (h > 0.4 && H > 4) { const c2 = reCoEmb(h, 0.62 + 0.4 * hash2(x, 4, sd)); if (c2) fxPx(q, x, yb - 1, c2); } }
    for (let g = 0; g <= 1; g += 0.5 / Math.max(1, x1 - x0)) { const j = g < 0.5 ? 1 : 2, m = g < 0.5 ? g * 2 : g * 2 - 1; fxPx(q, Math.round(lerp(Q[j][0], Q[j + 1][0], m)), Math.round(lerp(Q[j][1], Q[j + 1][1], m)), T[4 - (m > 0.8 ? 1 : 0)]); } for (let m = 0; m <= 1; m += 0.12) fxPx(q, Math.round(lerp(Q[4][0], Q[3][0], m)), Math.round(lerp(Q[4][1], Q[3][1], m)), T[0]);
  }
};
// a hollow where something round and heavy went in, and what it pushed out standing round one side of it      { x, y, R, sq, dir: the side its rim went up on, up, n, heat, life, floor: true }
FX_KINDS.reCoDent = (q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 440, R = e.R * (0.55 + 0.45 * easeOut(clamp(dt / 0.06, 0, 1))), sq = e.sq || 0.38, gone = bxFade(u, 0.7), D = e.dir || 1, HL = e.heat == null ? 1.1 : e.heat, h = HL ? reCoHeat(dt, HL) : 0, X = Math.ceil(R * 1.2), Y = Math.ceil(R * sq * 1.25);
  for (let j = -Y; j <= Y; j++) for (let i = -X; i <= X; i++) {
    const an = Math.atan2(j / sq, i), d = Math.hypot(i, j / sq) / (R * (0.9 + 0.09 * Math.sin(an * 5 + sd) + 0.08 * Math.sin(an * 9 + sd * 2) + 0.05 * hash2(Math.floor(an * 6), 2, sd))); if (d > 1) continue; const x = Math.round(e.x + i), y = Math.round(e.y + j), n = A2FX.vn(x * 0.21, y * 0.42, sd); if (hash2(x, y, sd) < gone) continue;
    // its far wall catches the light, its near one is lost in the dark, and the embers show in the cracks at the bottom
    const v = Math.abs(A2FX.vn(x * 0.13, y * 0.3, sd + 5) - 0.5), c = v < 0.05 + 0.05 * h ? reCoEmb(h, 0.12 + 0.6 * d + v * 3) : null, l = -(j / sq) / R * 1.4 + 0.5 * (n - 0.5) + (1 - d) * -0.9 + 0.35; fxPx(q, x, y, c || (d > 0.93 && j > 0 ? T[3] : l > 0.7 ? T[2] : l > 0 ? T[1] : l > -0.6 ? T[0] : '#0d0605'));
  }
  const n = e.n || 7, up = (e.up == null ? 11 : e.up), rise = easeOut(clamp(dt / 0.08, 0, 1)) * (1 - 0.32 * smooth(clamp((dt - 0.1) / 0.3, 0, 1)));
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, sd + 9), a = (D > 0 ? 0 : Math.PI) + ((i + 0.5) / n - 0.5) * 2.7 * (D > 0 ? 1 : -1) + (z(1) - 0.5) * 0.2, ca = Math.cos(a), sa = Math.sin(a), x = e.x + ca * R * 1.02, y = e.y + sa * R * sq * 1.02, H = up * (0.5 + 0.7 * z(2)) * rise * (1 - 0.35 * Math.abs(sa)), w = R * (0.2 + 0.16 * z(3)), ln = ca * (3 + 5 * z(4)); if (z(8) < gone || H < 1) continue;
    const tx = -sa * w, ty = ca * w * sq * 0.9, Q = [[x - Math.abs(tx) - w * 0.4, y + 1], [x - Math.abs(tx) * 0.7 - w * 0.3 + ln, y - H * (0.75 + 0.2 * z(5))], [x + ln * 1.1, y - H], [x + Math.abs(tx) * 0.8 + w * 0.3 + ln, y - H * (0.6 + 0.3 * z(6))], [x + Math.abs(tx) + w * 0.4, y + 1]]; void ty;
    rePoly(q, Q, T[z(7) > 0.45 ? 2 : 1]); for (let g = 0; g <= 1; g += 0.04) { const j = g < 0.5 ? 1 : 2, m = g < 0.5 ? g * 2 : g * 2 - 1; fxPx(q, Math.round(lerp(Q[j][0], Q[j + 1][0], m)), Math.round(lerp(Q[j][1], Q[j + 1][1], m)), T[g > 0.8 ? 3 : 4]); fxPx(q, Math.round(lerp(Q[4][0], Q[3][0], g)), Math.round(lerp(Q[4][1], Q[3][1], g)), T[0]); }
    for (let X = Math.round(Q[0][0]); X <= Q[4][0]; X++) { const c = reCoEmb(h, 0.25 + 0.45 * hash2(X, i, sd)); fxPx(q, X, Math.round(y + 1), c || T[0]); if (c && hash2(X, i + 9, sd) > 0.45) fxPx(q, X, Math.round(y), reCoEmb(h * 0.8, 0.3) || T[1]); }
  }
};
// ---------------------------------------------------------------- what stands up behind the one who's hit
// a slab of the crust turned up like a lid, its underside all embers; it hangs, goes over and lies there      { x, y: its hinge, L: how long, W: how wide, sl: how the hinge leans, split: when it's cut in two, lie: how far it goes over, heat, life }
FX_KINDS.reCoFlap = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 470, L = e.L, W = e.W, gone = bxFade(u, 0.74), D = e.dir || 1, HL = e.heat || 1.2, h = reCoHeat(dt, HL), up = easeOut(clamp(dt / 0.1, 0, 1)), over = clamp((dt - (e.hang || 0.17)) / 0.3, 0, 1) ** 1.8, th = lerp(lerp(6, e.top || 96, up), e.lie || 172, over) * D2R, S = Math.sin(th), C = Math.cos(th), sp = e.split != null && dt > e.split ? easeOut(clamp((dt - e.split) / 0.18, 0, 1)) : 0, hop = over >= 1 ? 2.5 * Math.max(0, Math.sin(clamp((dt - (e.hang || 0.17) - 0.3) / 0.12, 0, 1) * Math.PI)) : 0;
  const Wi = i => W * Math.min(1, (i + L / 2) / (L * (e.tp || 0.34)) + 0.06, (L / 2 - i) / (L * (e.tp ? e.tp * 0.8 : 0.2)) + 0.1) * (0.8 + 0.3 * A2FX.vn(i * 0.11, 1, sd) + 0.08 * hash2(i >> 2, 2, sd)), sh = e.sh == null ? 0.5 : e.sh, hy = i => e.y + (e.sl || 0) * i + 1.6 * (A2FX.vn(i * 0.16, 7, sd) - 0.5);
  // the place it came out of
  for (let i = -Math.floor(L / 2); i <= L / 2; i++) { const x = Math.round(e.x + D * i), w = Wi(i) * 0.4, y0 = hy(i); for (let r = 0; r <= w; r++) { const y = Math.round(y0 + r); if (hash2(x, y, sd) < gone) continue; const c = reCoEmb(h, 0.2 + 0.5 * A2FX.vn(x * 0.2, y * 0.5, sd) + 0.3 * r / w); fxPx(q, x, y, r > w - 1 ? T[hash2(x >> 1, 3, sd) > 0.45 ? 2 : 1] : c || (r < 1.5 ? '#0d0605' : T[0])); } }
  // the slab itself, from the hinge outward: along its length first, so the edge stays ragged
  for (let i = -Math.floor(L / 2); i <= L / 2; i++) {
    const half = i < 0 ? -1 : 1; if (sp && Math.abs(i) < 5 * sp) continue; const w = Wi(i), bx = e.x + D * i + half * D * 7 * sp, y0 = hy(i) - hop, n = Math.max(1, Math.ceil(w * Math.max(Math.abs(S), 0.42)));
    for (let k = 0; k <= n; k++) { const r = k / n * w, z = r * S, y = Math.round(y0 - z + r * C * 0.42), g = r / w, x = Math.round(bx + D * r * sh * Math.abs(S)); if (hash2(x, y, sd) < gone) continue; const v = A2FX.vn(i * 0.19, r * 0.24, sd + 3), cr = Math.abs(v - 0.5), c = cr < 0.09 + 0.05 * (1 - g) ? reCoEmb(h, 0.05 + 0.55 * g + cr * 3) : g < 0.14 ? reCoEmb(h, 0.3 + v * 0.4) : null; fxPx(q, x, y, r > w - 1.3 ? T[3] : r > w - 3.4 ? T[2] : c || (v > 0.56 ? T[1] : T[0])); }
    if (Math.abs(i) > L / 2 - 1.2 || sp && Math.abs(i) < 5 * sp + 1.4) for (let k = 0; k <= n; k++) { const r = k / n * w; fxPx(q, Math.round(bx + D * r * sh * Math.abs(S)), Math.round(y0 - r * S + r * C * 0.42), T[2]); }
  }
  // crumbs off its edge
  for (let i = 0; i < (e.n == null ? 12 : e.n); i++) { const z = j => hash2(i, j, sd + 7), s = dt - 0.03 - 0.1 * z(1); if (s < 0 || z(9) < gone) continue; const i0 = (z(2) - 0.5) * L, v = 60 + 90 * z(3), zz = v * s - 260 * s * s + W * 0.4; if (zz < 0) continue; const x = e.x + D * i0 + D * (z(4) - 0.35) * 70 * s, y = hy(i0) - zz, r = 1.2 + 2 * z(5); enRock(q, x, y, r, s * 9 + i, T, 0, sd + i); if (r > 1.8) { const c = reCoEmb(h, 0.3); if (c) { fxPx(q, Math.round(x), Math.round(y + r * 0.6), c); fxPx(q, Math.round(x) + 1, Math.round(y + r * 0.6), c); } } }
});
// dust knocked out of somebody's clothes, on the side away from the blow      { x, y, dir, n, r, far, dy, T }
FX_KINDS.reCoBeat = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 500, n = Math.round((e.n || 12) * 1.7), D = e.dir || 1; for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, sd), s = dt - 0.02 * h(1), L = (e.life || 0.6) * (0.55 + 0.45 * h(2)), k = s / L; if (s < 0 || k >= 1) continue; const g = 1 - Math.exp(-s * 9), x = e.x + D * (3 + (e.far || 30) * (0.25 + 0.75 * h(3)) * g), y = e.y + (h(4) - 0.5) * (e.h || 20) * (0.6 + 0.8 * g) + (e.dy || 0) * g + 7 * s * s * 10 * 0.4, r = (e.r || 4) * (0.35 + 0.65 * h(5) * h(5) + 0.1) * (0.5 + 0.9 * g), m = Math.ceil(r); for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const d = Math.hypot(a, b) / (r * (0.85 + 0.2 * hash2(a >> 1, b >> 1, sd + i))); if (d > 1) continue; const X = Math.round(x + a), Y = Math.round(y + b); if (hash2(X, Y, sd) < k * 1.25 - 0.25 || d > 0.75 && hash2(X, Y, sd + 1) < 0.35) continue; fxPx(q, X, Y, T[b < -r * 0.3 && h(6) > 0.55 ? 3 : b < r * 0.2 ? 2 : 1]); }
  }
});
// the crust shoved up in front of something broad: broken pieces of it riding up over each other behind whoever stands there      { x, y: where it's highest, dir, w: how far back it runs, H, n, heat, life }
FX_KINDS.reCoRidge = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 530, D = e.dir || 1, n = e.n || 14, gone = bxFade(u, 0.7), h = reCoHeat(dt, e.heat || 1.1), sl = smooth(clamp((dt - 0.18) / 0.35, 0, 1));
  // the loose stuff under them
  for (let i = -Math.round(e.w * 0.9); i <= e.w * 0.45; i++) { const f = i < 0 ? 1 + i / (e.w * 0.9) : 1 - i / (e.w * 0.45), H = e.H * 0.5 * Math.pow(Math.max(0, f), 0.8) * (0.75 + 0.5 * A2FX.vn(i * 0.2, 3, sd)) * easeOut(clamp((dt - 0.02 * (1 - f)) / 0.1, 0, 1)) * (1 - 0.2 * sl), x = Math.round(e.x + D * i); for (let k = -2; k < H; k++) { const y = Math.round(e.y - k); if (hash2(x, y, sd) < gone) continue; const z = hash2(x >> 1, y, sd + 2), c = k < 1 ? reCoEmb(h, 0.35 + z * 0.4) : null; fxPx(q, x, y, c || (k > H - 1.4 ? T[2] : T[z > 0.55 && k > H * 0.4 ? 1 : 0])); } }
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, sd), g = i / (n - 1), f = 1 - Math.abs(g - 0.7) / 0.7, k = easeOut(clamp((dt - 0.05 * (1 - g)) / 0.12, 0, 1)); if (k <= 0 || z(8) < gone) continue; const x = e.x + D * lerp(-e.w, e.w * 0.42, g) * (0.55 + 0.45 * k) + 4 * (z(1) - 0.5), base = e.y - e.H * 0.42 * Math.max(0, f) * k * z(2) + 3 * (z(3) - 0.3), R = (e.H * 0.26 + 3) * (0.55 + 0.7 * z(4)), an = -D * (18 + 58 * g + 20 * (z(5) - 0.5)) * (1 - 0.15 * sl) * D2R, th = 0.36 + 0.16 * z(6);
    // one broken piece: long, thin, its corners off, standing on its low end
    const c = Math.cos(an), s = Math.sin(an) * k, P = [[-0.2, 0.5], [0.05, -0.55], [0.9, -0.62], [1.75, -0.3], [1.95, 0.2], [1.5, 0.55], [0.6, 0.6]].map(([a, b], j) => { const A = a * R * (0.9 + 0.25 * hash2(i, j, sd + 4)), B = b * R * th * 1.7; return [x + D * (A * c * D * D) * 1 * D * D - B * s * 0.6, base + A * s * (D > 0 ? 1 : 1) * (Math.sign(s) > 0 ? -1 : 1) + B * Math.abs(c)]; });
    enPoly(q, P, (X, Y) => { const v = A2FX.vn(X * 0.3 + i * 7, Y * 0.12 + X * 0.1, sd + i), w = hash2(X, Y, sd + 5); return v > 0.66 ? T[2] : v < 0.4 || w > 0.93 ? T[0] : T[1]; }); const line = (A, B, col, hot) => { const m = Math.max(2, Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]))); for (let j = 0; j <= m; j++) { const X = Math.round(lerp(A[0], B[0], j / m)), Y = Math.round(lerp(A[1], B[1], j / m)); fxPx(q, X, Y, hot && reCoEmb(h, 0.2 + 0.5 * hash2(X, Y, sd)) || col); } };
    line(P[1], P[2], T[3]); line(P[2], P[3], z(7) > 0.5 ? T[3] : T[2]); line(P[3], P[4], T[1]); line(P[4], P[5], T[0], 1); line(P[5], P[6], T[0], 1); line(P[6], P[0], T[0], 1);
  }
});
// a lump of the road that came out with the weapon and goes past      { x0, y0, x1, y1, h: how high, r, D: how long, heat, life }
FX_KINDS.reCoLump = (q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 560, k = Math.min(1, dt / e.D), h = reCoHeat(dt, e.heat || 1.2), gone = bxFade(u, 0.78), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - 4 * e.h * k * (1 - k), an = k * (e.turn || 7) * (e.x1 < e.x0 ? -1 : 1); if (gone > 0.98) return;
  if (k < 1) for (let i = 1; i < 9; i++) { const g = k - i * 0.035; if (g < 0) break; const X = lerp(e.x0, e.x1, g), Y = lerp(e.y0, e.y1, g) - 4 * e.h * g * (1 - g), z = hash2(i + Math.floor(dt * 30), 2, sd); q.fillStyle = T[z > 0.5 ? 2 : 1]; q.fillRect(Math.round(X + (z - 0.5) * e.r), Math.round(Y + i * 0.6), z > 0.6 ? 2 : 1, z > 0.6 ? 2 : 1); }
  const P = []; for (let i = 0; i < 9; i++) { const a = an + i / 9 * TAU, d = e.r * (0.72 + 0.4 * hash2(i, 1, sd)); P.push([x + Math.cos(a) * d * 1.15, y - e.r * 0.5 + Math.sin(a) * d]); } const cx = x, cy = y - e.r * 0.5; void cy;
  enPoly(q, P, (X, Y) => { if (hash2(X, Y, sd) < gone) return null; const l = (X - cx) * 0.4 * (e.x1 < e.x0 ? 1 : -1) - (Y - cy), ca = Math.cos(an), sa = Math.sin(an), v = (X - cx) * ca + (Y - cy) * sa, c = v > e.r * 0.25 && v < e.r * 0.95 ? reCoEmb(h, 0.1 + 0.8 * hash2(X >> 1, Y, sd)) : null; return c || (l > e.r * 0.45 ? T[3] : l > -e.r * 0.25 ? T[2] : l > -e.r * 0.75 ? T[1] : T[0]); });
};

// ---------------------------------------------------------------- what of the old effects goes, and what stands in for it
const RECO_MV = {};          // (what each move leaves: RECO_MV[id](K, X), every frame)
const reCoSkirt = (x, y, R, t0, dir = 0, life = 0.7) => Fx.kind('gaSkirt', { x, y, R, T: reCoG(), dir, t0, life, seed: Math.floor(x * 3 + t0 * 7) & 63 });
const reCoOwn = (a, k, e) => {
  if (k === 'cqMoon' || k === 'chBloom' || k === 'cqBar') return { t0: e.t0 };
  if (k === 'cqRing') { if (e.tall) return { t0: e.t0 }; return reCoSkirt(e.x, e.y + 1, Math.max(12, e.r * 0.62), e.t0); }
  if (k === 'pgCrack') return Fx.kind('reCoCrack', { x: e.x, y: e.y, P: [[e.x, e.y], [e.x + e.dir * e.len * 0.5, e.y + (e.dy || 0) * 0.2], [e.x + e.dir * e.len, e.y + (e.dy || 0)]], w: (e.w || 4) * 0.62, up: 3 + (e.w || 4), g: 0.07, t0: e.t0, life: 3, seed: e.seed, floor: true });
  if (k === 'pgTrail' && e.tones && !e.reCo) { const c = e.tones[0], w = c === CQ_WH[0] || c === CQ_TONE[7][0] || c === '#ffffff', st = c === CQ_STEEL[0]; if (st || w || a.id === 'cqNine') return Fx.kind('pgTrail', Object.assign({}, e, { reCo: 1, tones: st ? RECO_STEEL : w ? RECO_IRON : cqSix({ tones: [e.tones[2] || c, e.tones[e.tones.length - 1], clbMixHex(e.tones[e.tones.length - 1], '#1a0b08', 0.5)] }).tones, tail: (e.tail || 0.15) * (w ? 0.5 : 0.7) })); }
  if ((k === 'cqSilk' || k === 'cqSilkB') && (e.R === CQ_R.white || e.R === CQ_R.violet)) return Fx.kind(k, Object.assign({}, e, { R: e.R === CQ_R.white ? ['#4c5464', '#767e90', '#a0a8b8', '#c8ced8'] : ['#3c3044', '#5c4a68', '#84708e', '#aa98b4'], w: e.w * 0.8 }));
  if (k === 'cqSplit') { for (const s of [1, -1]) Fx.kind('reCoCrack', { x: e.x, y: e.y, P: [[e.x, e.y], [e.x + s * e.len * 0.55, e.y - 3 * s], [e.x + s * e.len, e.y + 2]], w: e.w * 0.6, up: 15, fat: 1, g: 0.2, heat: 1.5, t0: e.t0, life: e.life + 1.4, seed: e.seed + s, floor: true }); return { t0: e.t0 }; }
  return undefined;
};
{ const A = ART.collector, act0 = A.actFx; A.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v || !/^cq/.test(a.id)) return act0.apply(this, arguments); const still = {};
  void still; reOld(act0, this, arguments, V, (k, e) => { const o = RECO_MV[a.id] && RECO_MV[a.id].own, r = o ? o(k, e, a) : undefined; return r !== undefined ? r : reCoOwn(a, k, e); }, { sparks: true, lamp: 0.2, dust: o => reCoSkirt(o.x + (o.dir || 0) * 3, o.y, 6 + 1.5 * (o.n || 4), o.t0, (o.dir || 0) * 0.7, 0.6) });
  if (a.cqPick && t < a.cqPick.t0 + CQ_PICK - 0.05) return; const f = RECO_MV[a.id]; if (!f) return; const K = reDo(V, a, t, due, dir), B = a.blows || [], N = B.filter(b => !b.def.yank);
  f(K, { a, t, V, dir, v, u: a.actor, B: N, L: N.map(b => b.L), ply: (n, T, q) => { try { Sfx.play(n, Math.max(0, T - t), q); } catch (er) { /* no sound */ } },
    // as blow j lands on somebody: fn(them, when, dodged)
    on: (j, fn) => { const b = N[j]; if (b) K.hit(b.i, (h, x, y, out, w) => fn(w, b.L, out, b)); }, each: fn => N.forEach(b => K.hit(b.i, (h, x, y, out, w) => fn(w, b.L, out, b, N.indexOf(b)))),
    // things on the floor, things standing behind them
    fl: (k, T, o) => Fx.kind(k, Object.assign({ t0: T, life: 3.2, floor: true, dir, seed: K.sd(Math.round(T * 11)) }, o)), up: (k, T, w, o) => Fx.kind(k, Object.assign({ x: w.x, y: w.y, dir, t0: T, life: 0.6, hitBehind: w.u, seed: K.sd(Math.round(T * 13)) }, o)) });
}; }
for (const id in MOVES) if (/^cq/.test(id)) FOE_SHAPES[id] = () => {};
const reCoBeatOn = (X, w, T, o = {}) => X.up('reCoBeat', T, w, Object.assign({ x: w.x + X.dir * 4, y: w.y + (w.lift || 0) - 24, life: 0.55 }, o));
// two short lines where their heels went back
const reCoHeels = (X, w, T, L = 20) => { for (const s of [-1, 2]) X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x - X.dir * 3 + s * 2, w.y + s], [w.x + X.dir * L + s * 2, w.y + s]], w: 0.9, up: 0, jag: 0.4, g: 0.12, heat: 0, life: 2, seed: s + 4 }); };

// ---------------------------------------------------------------- the halberd (red)
RECO_MV.cqReap = (K, X) => {
  X.on(0, (w, T) => { const M = X.L[1]; X.up('reCoFlap', T, w, { x: w.x + X.dir * 9, y: w.y - 3, L: 64, W: 34, sl: 0.05, hang: M ? M - T - 0.02 : 0.2, split: M ? M - T : null, life: 2.7 }); });
  X.on(1, (w, T) => { reCoSkirt(w.x + X.dir * 10, w.y + 1, 22, T); });
};
RECO_MV.cqGate = (K, X) => X.each((w, T, out, b) => {
  if (b.def.cq === 'butt') { X.up('reCoFlap', T, w, { x: w.x + X.dir * 6, y: w.y - 2, L: 84, W: 22, sl: -0.03, hang: 0.1, life: 2.2 }); return; }
  if (!out) { reCoBeatOn(X, w, T, { n: 16, r: 4.4, far: 38, h: 30 }); reCoHeels(X, w, T); }
});
RECO_MV.cqPost = (K, X) => {
  const P = cqPostOf(X.a); X.each((w, T, out, b, j) => { if (j < 2) { if (!out) { for (const s of [-1, 1]) reCoBeatOn(X, w, T, { y: w.y - 30 + s * 5, n: 9, r: 4 + j, far: 50 + 10 * j, h: 5, dy: s * 6, seed: 5 + s + j * 3 }); reCoHeels(X, w, T, 16 + 6 * j); } } });
  if (!P) return; const M = X.L[2]; K.once('hole', M ? M - 0.1 : 1e9, T => { X.fl('reCoDent', T, { x: P.x, y: P.y, R: 12, sq: 0.42, dir: X.dir, up: 9, n: 5, life: 4 }); const w = reCoV(X, 2); if (w) Fx.kind('reCoLump', { x0: P.x, y0: P.y, x1: w.x + X.dir * 74, y1: w.y + 5, h: 34, r: 7.5, D: 0.42, t0: T, life: 2.4, seed: 7 }); });
};
const reCoV = (X, j) => { const b = X.B[j], u = b && (b.tgt || X.a.target); return u ? X.V.of(u) : null; };
RECO_MV.cqWheel = (K, X) => X.each((w, T, out, b, j) => { const end = j === X.B.length - 1; if (!end) X.up('reCoFlap', T, w, { x: w.x + X.dir * 10, y: w.y - 3, L: 46 + 6 * j, W: 24 + 4 * j, sl: 0.04, hang: 0.12, life: 2.4 }); });

// ---------------------------------------------------------------- the meteor hammer (blue)
{ // the weight in the ground, its rim pushed up on the far side
  const own = (k, e, a) => (k === 'pgCrack' ? (e.len < 30 ? Fx.kind('reCoDent', { x: e.x + e.dir * 6, y: e.y, R: 12, sq: 0.4, dir: e.dir, up: 10, n: 5, t0: e.t0, life: 3, seed: e.seed, floor: true }) : Fx.kind('reCoDent', { x: e.x + 6, y: e.y, R: 25, sq: 0.38, dir: e.dir, up: 17, n: 8, t0: e.t0, life: 4.5, heat: 1.5, seed: e.seed, floor: true })) : undefined);
  RECO_MV.cqLong = (K, X) => X.on(0, (w, T, out) => { if (!out) { reCoBeatOn(X, w, T, { n: 22, r: 5, far: 56, h: 26 }); reCoHeels(X, w, T, 26); } });
  RECO_MV.cqWrap = (K, X) => { X.on(0, (w, T, out) => { if (!out) reCoBeatOn(X, w, T, { n: 14, r: 4, far: 26, h: 26 }); }); X.on(1, (w, T, out) => { if (!out) { reCoBeatOn(X, w, T, { n: 14, r: 4, far: 40, h: 22 }); reCoBeatOn(X, w, T, { n: 10, r: 3.4, far: 34, h: 22, dir: -X.dir, x: w.x - X.dir * 4, seed: 9 }); } }); };
  RECO_MV.cqSkip = (K, X) => X.each((w, T, out, b, j) => { X.up('reSpray', T - 0.02, w, { x: w.x - X.dir * 14, y: w.y + 2, w: 7, h: 50 + 8 * j, lean: 24, n: 22, T: reCoG(), life: 0.8 }); });
  RECO_MV.cqKnots = (K, X) => { const E = X.B[X.B.length - 1]; X.each((w, T, out, b) => { if (b.def.part && !out) reCoBeatOn(X, w, T, { n: 12, r: 4, far: 40, h: 22 }); });
    if (E && !E.def.part && K.live(E.i)) K.once('tear', E.L, T => { const P = chParty(X.a); Fx.kind('rePebbles', { x: P.x, y: P.y + 6, w: P.w + 90, h: 60, n: 70, amp: 34, B: [T], t0: T, life: 1.2, seed: 4 }); for (const h of X.V.F.units) if (h.side === 'hero' && !h.off && !h.down) { X.fl('reCoCrack', T, { x: h.x, y: h.y, P: [[h.x - 24, h.y + 1], [h.x, h.y + 3], [h.x + 24, h.y]], w: 1.6, up: 9, g: 0.05 }); } }); };
  for (const id of ['cqLong', 'cqSkip', 'cqWrap', 'cqKnots']) RECO_MV[id].own = own;
  // the knot torn open: its loops and its rags, without the white rays round them
  const tear = FX_KINDS.chTear; FX_KINDS.chTear = (q, e, u, dt, t) => { if (dt >= 0.2) return tear(q, e, u, dt, t); let c = ''; tear({ set fillStyle(v) { c = q.fillStyle = v; }, get fillStyle() { return c; }, fillRect(x, y, w, h) { if (c !== CQ_STEEL[0]) q.fillRect(x, y, w, h); } }, e, u, dt, t); };
}

// ---------------------------------------------------------------- the tower shield and the spear (gold)
// dirt thrown up behind what slides, in the ground's own colors
{ FX_KINDS.cqSpray = (q, e, u, dt) => { const T = e.t0 + dt, C = e.C || (e.C = reCoG()); for (let k = 0; k < 90; k++) { const n = Math.floor(T * 130) - k, T1 = n / 130; if (T1 < e.t0 || T1 > e.T1) continue; const s = T - T1, z = j => hash2(n, j, e.seed), life = 0.22 + 0.45 * z(5); if (s > life) continue; const p = e.at(T1), g = p.k == null ? 1 : p.k, x = p.x + p.d * (18 + 120 * z(1)) * g * s + (z(6) - 0.5) * 16 * g, up = (30 + 130 * z(2)) * g, y = Math.min(p.y + 6 * g * (z(3) - 0.4) + 3, p.y - up * s + 330 * g * s * s + 4), r = (1.2 + 2.8 * z(4)) * g * (1 - s / life * 0.7); for (let m = -r; m <= r; m++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) * 1.2); q.fillStyle = C[m < -r * 0.3 ? (s < 0.1 ? 3 : 2) : m < r * 0.4 ? 1 : 0]; q.fillRect(Math.round(x - w), Math.round(y + m), 2 * w + 1, 1); } } }; }
// the low sun caught in the face of the shield: one broad beam goes over the slope, and the dust in it lights up      { x, y: the shield, dir, L, t0, life }
FX_KINDS.reCoBeam = (q, e, u, dt) => {
  const D = e.dir, k = smooth(clamp(dt / (e.life * 0.8), 0, 1)), a0 = lerp(-34, 15, k) * D2R, on = clamp(dt / 0.08, 0, 1) * (1 - smooth(clamp((u - 0.72) / 0.28, 0, 1))), L = e.L, half = 8.5 * D2R; if (on <= 0.02) return;
  q.save(); q.globalCompositeOperation = 'lighter'; for (const [m, al] of [[1, 0.12], [0.66, 0.14], [0.3, 0.15]]) { q.globalAlpha = Math.round(al * on * 40) / 40; rePoly(q, [[e.x, e.y - 3], [e.x + D * Math.cos(a0 - half * m) * L, e.y + Math.sin(a0 - half * m) * L], [e.x + D * Math.cos(a0 + half * m) * L, e.y + Math.sin(a0 + half * m) * L], [e.x, e.y + 3]], '#ffb458'); } q.restore();
  for (let i = 0; i < 90; i++) { const h = j => hash2(i, j, 77), d = 20 + (L - 20) * h(1), a = (h(2) - 0.5) * 2 * half * 0.95 + a0, x = e.x + D * Math.cos(a) * d + 6 * Math.sin(dt * 2 + i), y = e.y + Math.sin(a) * d - 8 * dt * h(3); if (hash2(i, Math.floor(dt * 9), 6) > on * 0.8) continue; fxPx(q, Math.round(x), Math.round(y), h(4) > 0.6 ? '#ffd890' : '#d88a3c'); if (h(5) > 0.7) fxPx(q, Math.round(x) + 1, Math.round(y), '#a85c24'); }
  // on the shield itself
  for (let y = -3; y <= 3; y++) { const w = Math.round(5 * Math.sqrt(1 - y * y / 12) * on); fxPx(q, Math.round(e.x - w), Math.round(e.y + y), '#ffe8b0'); q.fillStyle = Math.abs(y) < 2 ? '#fff6dc' : '#ffd070'; q.fillRect(Math.round(e.x - w), Math.round(e.y + y), w * 2, 1); }
};
{ const own = (k, e, a) => (k === 'cqSun' || k === 'cqLift' || k === 'cqSunUp' ? { t0: e.t0 } : undefined);
  const ridge = (X, w, T, H, W, o) => X.up('reCoRidge', T, w, Object.assign({ x: w.x + X.dir * 24, y: w.y + 1, w: W, H, n: 14, life: 2 }, o));
  // the wall: pushed, and the road piles up against them
  RECO_MV.cqWall = (K, X) => X.each((w, T, out, b, j) => { if (j === 1) { ridge(X, w, T, 30, 44); if (!out) { reCoHeels(X, w, T, 18); reCoBeatOn(X, w, T, { n: 10, r: 4, far: 30, h: 18, y: w.y - 32 }); } } else if (!out) reCoBeatOn(X, w, T, { n: 7, r: 3, far: 44, h: 5 }); });
  // the plate: its rim cuts one groove, wherever it rolls
  RECO_MV.cqPlate = (K, X) => { const P = spnPlan(X.a); K.once('groove', P.t0, () => { const L = []; for (let i = 0; i <= 60; i++) { const q = spnAt(X.a, lerp(P.t0, P.t1 - 0.02, i / 60)); L.push([q.x, q.gy + 1]); } X.fl('reCoCrack', P.t0, { x: L[0][0], y: L[0][1], P: L, w: 1.7, up: 5.5, gap: 0.4, jag: 0.5, fat: 1, g: P.t1 - P.t0, heat: 0.9, life: P.t1 - P.t0 + 2.6 }); });
    X.each((w, T, out, b, j) => { const up = P.E && b === P.E; if (!out) reCoBeatOn(X, w, T, up ? { n: 16, r: 4.6, far: 22, h: 18, dy: -34 } : { n: 13, r: 4, far: 36, h: 20, y: w.y - 18 }); if (up) X.fl('reCoDent', P.t1, { x: P.z.x, y: P.z.y, R: 13, up: 8, n: 5, dir: X.dir }); }); };
  // the roof: its rim goes up under them, and a slab of the road with it; and they come down with all of it
  RECO_MV.cqRoof = (K, X) => { X.on(0, (w, T) => { X.up('reCoFlap', T, w, { x: w.u.x + X.dir * 4, y: w.u.y - 1, L: 66, W: 38, tp: 0.12, sh: 0.3, hang: 0.34, life: 2.6, n: 20 }); }); X.on(1, (w, T, out) => { if (!out) reCoBeatOn(X, w, T, { n: 14, r: 4.4, far: 40, h: 20 }); });
    const M = X.B[1]; if (M && K.live(M.i)) K.once('land', M.L + 0.5, T => { const w = reCoV(X, 1); if (w) { X.fl('reCoDent', T, { x: w.u.x, y: w.u.y + 1, R: 20, up: 9, n: 6, dir: X.dir }); } }); };
  // downhill: a bow wave of the slope against each of them; then the sun, caught in the shield where it lies
  RECO_MV.cqHill = (K, X) => { const R = shRun(X.a); X.each((w, T, out, b, j) => { if (b === R.S) { for (const s of [1, -1]) X.fl('reCoCrack', T, { x: w.x, y: w.y + 2, P: [[w.x - X.dir * 4, w.y + 2], [w.x + s * 60, w.y + 2 - 3 * s], [w.x + s * 118, w.y + 3]], w: 4.5, up: 9, fat: 1, g: 0.12, heat: 1.4, life: 4, seed: 11 + s }); if (!out) reCoBeatOn(X, w, T, { n: 16, r: 5, far: 40, h: 26 }); return; } ridge(X, w, T, b === R.G ? 38 : 24 + 3 * j, b === R.G ? 58 : 44, b === R.G ? { n: 18 } : {}); });
    if (R.G && R.S && K.live(R.S.i)) K.once('sun', R.S.L + 0.04, T => { X.fl('reCoBeam', T, { x: R.Z.x - R.d * 30, y: R.Z.y - 6, L: 420, life: 1.5, dir: R.d }); }); };
  for (const id of ['cqWall', 'cqPlate', 'cqRoof', 'cqHill']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- the hooks (green)
// an old effect of his with its white taken out: reCoNoWhite(which, the color in its place)
const reCoNoWhite = (kind, col) => { const f = FX_KINDS[kind]; FX_KINDS[kind] = (q, e, u, dt, t) => { let c = ''; f({ set fillStyle(v) { c = v; q.fillStyle = v === '#ffffff' ? col : v; }, get fillStyle() { return c; }, set globalAlpha(v) { q.globalAlpha = v; }, get globalAlpha() { return q.globalAlpha; }, fillRect(x, y, w, h) { q.fillRect(x, y, w, h); } }, e, u, dt, t); }; };
reCoNoWhite('cqLine', '#58b86c'); reCoNoWhite('cqWings', '#5cc474'); reCoNoWhite('cqWheelA', '#a9b7c8');
// the top layer of the crust threshed off: thin flakes that fly up turning over and come down slowly      { x, y, w, h: how high, n, dir, life }
FX_KINDS.reCoChaff = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 600, D = e.dir || 1; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), s = dt - 0.05 * h(1), Tr = 0.13 + 0.1 * h(2), H = e.h * (0.35 + 0.65 * h(3)); if (s <= 0) continue; const z = s < Tr ? H * (1 - (1 - s / Tr) ** 2) : H - 34 * (0.7 + 0.6 * h(4)) * (s - Tr) - 46 * (s - Tr) ** 2; if (z < -2) continue; const X = D * (6 + 34 * h(5)) * (1 - Math.exp(-s * 4)) + 5 * Math.sin(s * (5 + 4 * h(6)) + i), x = e.x + (h(7) * 2 - 1) * e.w * (0.7 + 0.5 * s) + X, y = e.y + 5 * (h(8) - 0.4) - z, tw = Math.sin(s * (9 + 9 * h(9)) + i * 2), L = 2 + 3.5 * h(10), W = Math.max(1, Math.round(Math.abs(tw) * 2.4)), an = i + s * 3; if (hash2(i, 5, sd) < bxFade(u, 0.7)) continue;
    for (let k = -L; k <= L; k++) for (let m = 0; m < W; m++) { if (Math.abs(k) > L - 1 && m) continue; const c = reCoEmb(reCoHeat(s, 0.7), 0.45 + 0.6 * h(11)); fxPx(q, Math.round(x + Math.cos(an) * k), Math.round(y + Math.sin(an) * k * 0.6 + m), tw > 0 ? T[m ? 2 : 3] : c || T[1]); }
  }
});
{ const own = (k, e, a) => { if (k === 'cqPair') return { t0: e.t0 }; if (k === 'cqChips') return Fx.kind('reSpray', { x: e.x, y: e.gy == null ? e.y : e.gy, w: 5, h: 26, n: 12, dir: 0.01, t0: e.t0, life: 0.7, seed: e.seed || 3 }); return undefined; };
  // one side of the shears, in the ground: s 1 beyond them, -1 before them
  const slit = (X, w, T, s, o = {}) => X.fl('reCoCrack', T, Object.assign({ x: w.x, y: w.y, P: [[w.x + s * X.dir * 30, w.y + 8], [w.x + s * X.dir * 20, w.y + 1], [w.x + s * X.dir * 11, w.y - 9]], w: 2.2, up: 6, side: 1, jag: 0.6, g: 0.05, life: 2.8, fat: 1 }, o));
  // what a blade through somebody does: the dust off them, thin, along the cut
  const thin = (X, w, T, o) => reCoBeatOn(X, w, T, Object.assign({ n: 9, r: 3, far: 34, h: 8 }, o));
  RECO_MV.cqCast = (K, X) => { X.on(0, (w, T, out) => { if (!out) thin(X, w, T, { far: 20, h: 14 }); }); X.on(1, (w, T, out) => { if (!out) thin(X, w, T, { far: 44, n: 14, h: 14 }); slit(X, w, T, 1); Fx.kind('reCoLump', { x0: w.x + X.dir * 16, y0: w.y - 3, x1: w.x - X.dir * 34, y1: w.y + 7, h: 30, r: 6, D: 0.46, t0: T, life: 2.2, seed: 21 }); }); };
  RECO_MV.cqShear = (K, X) => X.each((w, T, out, b, j) => { if (j < 2) { slit(X, w, T, j ? -1 : 1); if (!out) thin(X, w, T, { dy: j ? -26 : 16, y: w.y - (j ? 32 : 18) }); return; } X.up('reCoFlap', T, w, { x: w.x + X.dir * 2, y: w.y - 6, L: 58, W: 30, tp: 0.4, sh: 0.1, hang: 0.16, life: 2.5, n: 18 }); if (!out) thin(X, w, T, { n: 16, r: 4, h: 20, far: 46 }); });
  RECO_MV.cqThresh = (K, X) => X.each((w, T, out, b, j) => { X.up('reCoChaff', T, w, { x: w.x + X.dir * 6, y: w.y, w: 24, h: 66 - 14 * j, n: 54, life: 1.5 }); X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x - X.dir * 26, w.y + 3], [w.x + X.dir * 26, w.y + 5]], w: 1.4, up: 0, heat: 0.7, life: 2 }); });
  RECO_MV.cqSling = (K, X) => { const R = okRun(X.a); X.each((w, T, out, b, j) => { if (b === R.Z || b.def.cq === 'both') { for (const s of [1, -1]) slit(X, w, T, s, { P: [[w.x + s * 74, w.y + 17], [w.x + s * 46, w.y + 5], [w.x + s * 18, w.y - 9]], w: 4, up: 10, life: 4, heat: 1.5 }); X.up('reCoFlap', T, w, { x: w.x + X.dir * 3, y: w.y - 6, L: 78, W: 40, tp: 0.36, sh: 0.05, hang: 0.2, life: 2.8, n: 24 }); return; }
      const p0 = cqSpl(R.K, T - 0.1), p1 = cqSpl(R.K, T + 0.1), D = Math.sign(p1.x - p0.x) || X.dir; X.fl('reCoCrack', T - 0.03, { x: w.x, y: w.y, P: [[w.x - D * 30, w.y + 3], [w.x + D * 4, w.y + 2], [w.x + D * 52, w.y + 4]], w: 1.8, up: 5, g: 0.06, life: 3, heat: 1 }); if (!out) thin(X, w, T, { dir: D, x: w.x + D * 4, n: 12, far: 46, h: 12 }); }); };
  for (const id of ['cqCast', 'cqShear', 'cqThresh', 'cqSling']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- the war fork (orange)
// clods with corners, in the colors of the ground they came out of
cqClod = function (q, x, y, r) { const T = reCoG(), R = Math.round(r); if (R < 1) { chPut(q, x, y, T[2]); return; } const k = Math.round(x * 0.05) + R; for (let m = -R; m <= R; m++) { const a = R * (1.15 - 0.55 * Math.abs(m + R * 0.25) / R) + (hash2(m, k, 3) - 0.5) * R * 0.5, b = R * (1.05 - 0.5 * Math.abs(m - R * 0.2) / R) + (hash2(m, k, 4) - 0.5) * R * 0.5; q.fillStyle = T[m < -R * 0.45 ? 3 : m < R * 0.15 ? 2 : m < R * 0.6 ? 1 : 0]; q.fillRect(Math.round(x - a), Math.round(y + m), Math.max(1, Math.round(a + b)), 1); } };
CQ_HAY[0] = '#ecc468'; CQ_HAY[1] = '#cf9238'; CQ_HAY[2] = '#9a6224'; CQ_HAY[3] = '#5e3a18';
// the swing of Hay Day: all the straw that was on the fork comes off it along the way the fork goes, one thick sheet, and then it floats down      { x, y: his shoulder, dir, r, gy, life }
FX_KINDS.reCoStrawSheet = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 640, D = e.dir || 1, n = 420; for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, sd), f = Math.sqrt(h(1)), t0 = 0.15 * f, s = dt - t0; if (s <= 0 || u > 0.72 + 0.28 * h(9)) continue; const a = lerp(-2.3, 0.35, f) + (h(2) - 0.5) * 0.3, R = e.r * (0.62 + 0.42 * h(3)), o = (1 - Math.exp(-s * 5)) * (30 + 74 * h(4)) * (0.35 + 0.65 * f), x = e.x + D * (Math.cos(a) * R + Math.cos(a + 0.7) * o + 26 * f * (1 - Math.exp(-s * 5))) + 4 * Math.sin(s * 3 + i), y0 = e.y + Math.sin(a) * R * 0.6 + Math.sin(a + 0.7) * o * 0.45, y = Math.min(e.gy + 7 * (h(5) - 0.4), y0 + 12 * s + 22 * s * s * (0.5 + h(6))), dn = y >= e.gy - 3;
    const tw = dn ? h(7) * 3 : a + 1.4 + (h(7) - 0.5) * 0.7 + s * (2 + 5 * h(8)) * (h(6) > 0.5 ? 1 : -1) * Math.min(1, s * 2), L = 3 + 4.5 * h(8), c = Math.cos(tw) * D, m = Math.sin(tw) * (dn ? 0.25 : 0.7), k0 = h(6) > 0.72 ? 0 : h(6) > 0.35 ? 1 : 2; for (let k = -L; k <= L; k++) fxPx(q, Math.round(x + c * k), Math.round(y + m * k), CQ_HAY[Math.min(3, k0 + (k > L * 0.4 ? 1 : 0))]); if (s < 0.3 && h(4) > 0.45) for (let k = -L; k <= L; k++) fxPx(q, Math.round(x + c * k), Math.round(y + m * k + 1), CQ_HAY[3]);
  }
});
// earth turned over behind them: one long sod, its damp dark side up      { x, y, dir, L, H, life }
FX_KINDS.reCoSod = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = (e.seed || 1) + 660, D = e.dir || 1, L = e.L, gone = bxFade(u, 0.72), k = easeOut(clamp(dt / 0.12, 0, 1)), lie = smooth(clamp((dt - 0.16) / 0.3, 0, 1)); if (k <= 0) return; const lean = lerp(-0.15, 0.95, lie) * D;
  for (let i = -L / 2; i <= L / 2; i++) {
    const f = i / L + 0.5, g = clamp(dt / 0.09 - 0.7 * f, 0, 1); if (g <= 0) continue; const H = e.H * Math.min(1, f / 0.16 + 0.15, (1 - f) / 0.3 + 0.1) * (0.78 + 0.3 * A2FX.vn(i * 0.13, 1, sd) + 0.14 * hash2(Math.floor(i / 3), 2, sd)) * g * (1 - 0.35 * lie), n = Math.ceil(H), by = e.y + 3 * Math.sin(f * 3);
    for (let m = 0; m < n; m++) { const v = m / H, x = Math.round(e.x + D * i + lean * m * 1.15), y = Math.round(by - m * (1 - 0.35 * lie)); if (hash2(x, y, sd) < gone) continue; const z = A2FX.vn(i * 0.35 + m * 0.2, m * 0.5, sd + 3), root = hash2(i, 7, sd) > 0.86 && m > H * 0.25; fxPx(q, x, y, m > H - 1.4 ? T[3] : m > H - 3.2 ? T[1] : root ? '#a8743c' : z > 0.62 ? T[1] : z < 0.3 ? '#0f0706' : T[0]); }
  }
});
{ const straw = (X, w, T, o) => X.up('cqStraw', T, w, Object.assign({ x: w.x + X.dir * 6, y: w.y - 24, dx: X.dir, dy: -0.35, gy: w.y + 2, n: 26, r: 58, wide: 1.3, life: 1.6 }, o));
  const holes = (X, w, T, o) => { for (let i = -1; i <= 1; i++) X.fl('reCoCrack', T, Object.assign({ x: w.x, y: w.y, P: [[w.x + i * 6 - X.dir * 3, w.y - 1 + Math.abs(i)], [w.x + i * 6 + X.dir * 4, w.y + 3 + Math.abs(i)]], w: 1.4, up: 3, heat: 0.7, life: 2.2, seed: 50 + i }, o)); };
  const own = (k, e, a) => { if (k === 'cqLift' || k === 'cqKnock' || k === 'cqFlung' || k === 'cqHarvest' || k === 'cqGroove') return { t0: e.t0 }; return undefined; };
  RECO_MV.cqPitch = (K, X) => { X.on(0, (w, T, out) => { holes(X, w, T); if (!out) straw(X, w, T); }); X.on(1, (w, T, out, b) => { const z = X.a.cqCatch || w.u; if (cqGood(b)) return; X.up('reCoSod', T, w, { x: z.x + X.dir * 12, y: z.y + 1, L: 46, H: 20, life: 2, dir: X.dir }); Fx.kind('reCoBeat', { x: z.x - X.dir * 4, y: z.y - 24, dir: X.dir, n: 14, r: 4, far: 36, h: 14, t0: T, life: 0.8 }); }); };
  RECO_MV.cqFurrow = (K, X) => { const T0 = X.a.t0 + 0.42, T1 = X.L[X.L.length - 1], at = T => { const p = cqWhere(X.a, T).at(54); return [p.x, cqPathAt(X.a, T).y + 1]; }; if (T1 > T0) K.once('furrow', T0, () => { const P = []; for (let i = 0; i <= 50; i++) P.push(at(lerp(T0, T1 - 0.04, i / 50))); X.fl('reCoCrack', T0, { x: P[0][0], y: P[0][1], P, w: 3.4, up: 11, side: -1, jag: 0.5, g: T1 - T0, heat: 1, fat: 1, life: T1 - T0 + 3 }); });
    X.each((w, T, out, b, j) => { X.up('reCoSod', T, w, { x: w.x + X.dir * 15, y: w.y + 1, L: 50 + 4 * j, H: 26 + 4 * j, life: 2.6 }); if (!out) reCoBeatOn(X, w, T, { n: 12, r: 4, far: 30, h: 18 }); }); };
  RECO_MV.cqPin = (K, X) => { X.on(0, (w, T, out) => { holes(X, w, T, { w: 2, up: 5, life: 4 }); X.fl('reCoDent', T, { x: w.x, y: w.y + 1, R: 12, up: 5, n: 4, dir: X.dir, life: 3 }); if (!out) straw(X, w, T, { n: 12, r: 34 }); }); X.on(1, (w, T, out) => { if (!out) reCoBeatOn(X, w, T, { n: 18, r: 3.6, far: 26, h: 30, y: w.u.y - 16 }); Fx.kind('rePebbles', { B: [T], x: w.u.x, y: w.u.y + 2, w: 54, h: 12, n: 26, amp: 13, T: reCoG(), t0: T, life: 0.8 }); }); X.on(2, (w, T) => X.up('reCoFlap', T, w, { x: w.u.x - X.dir * 2, y: w.u.y - 1, L: 50, W: 34, tp: 0.25, sh: 0.2, life: 2.2, n: 22 })); };
  RECO_MV.cqHay = (K, X) => { const Y = fkHay(X.a); X.each((w, T, out, b) => { const k = b.def.cq; if (k === 'up') { holes(X, w, T); X.fl('reCoDent', T, { x: w.x, y: w.y + 1, R: 11, up: 6, n: 4, dir: X.dir, life: 2.4 }); if (!out) straw(X, w, T, { n: 20, dx: 0, dy: -1 }); } }); const bat = Y.bat; if (!bat || !K.live(bat.i)) return; const W = bat.L;
    K.once('sheet', W - 0.05, T => { Fx.kind('reCoStrawSheet', { x: Math.round(Y.P.x + X.dir * 26), y: Math.round(Y.P.y - 44), dir: X.dir, r: 62, gy: Y.P.y + 6, t0: T, life: 2.6 }); X.fl('reCoCrack', T, { x: Y.P.x, y: Y.P.y, P: [[Y.P.x - X.dir * 34, Y.P.y + 5], [Y.P.x + X.dir * 10, Y.P.y + 6], [Y.P.x + X.dir * 40, Y.P.y + 2]], w: 2.4, up: 7, life: 3 }); });
    K.once('down', W + 0.62, T => { for (const q of X.a.blows.filter(q => q.def.cq === 'bat')) { const u = q.tgt || w0(q); if (u) X.fl('reCoDent', T, { x: u.x + X.dir * 30, y: u.y + 1, R: 15, up: 9, n: 5, dir: X.dir, seed: u.id }); } }); };
  const w0 = q => null; for (const id of ['cqPitch', 'cqFurrow', 'cqPin', 'cqHay']) RECO_MV[id].own = own;
  // the shaft hums when his head meets theirs
  const m = CQ_MV.cqPin, b0 = m.body; m.body = function (a, T, p) { const r = b0 ? b0.apply(this, arguments) : undefined, B = cqReal(a)[1], s = B ? T - B.L : -1; if (s > 0 && s < 0.5 && p) p.wa += 2.6 * Math.sin(s * 70) * Math.exp(-s * 9); return r; }; }

// ---------------------------------------------------------------- the iron staff (white)
FX_KINDS.cqGleam = (q, e, u) => { const [A, B] = e.ends(), n = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)), k = u * 1.3 - 0.1; for (let i = 0; i <= n; i++) { const g = k - i / n; if (g < 0 || g > 0.24) continue; const x = Math.round(lerp(A.x, B.x, i / n)), y = Math.round(lerp(A.y, B.y, i / n)); fxPx(q, x, y - 1, g < 0.1 ? '#e4ecf8' : '#9fb0c6'); if (g < 0.14) fxPx(q, x, y, g < 0.06 ? '#e4ecf8' : '#9fb0c6'); } };
// the dust parted in one clean line, bare ground in it and a low lip on both sides      { x, x1, y, y1, h: half its width, comb: the ash in it combed flat, g: how long it takes, life }
FX_KINDS.reCoLane = (q, e, u, dt) => {
  const T = e.T || (e.T = reCoG()), sd = e.seed || 1, L = Math.abs(e.x1 - e.x), D = e.x1 < e.x ? -1 : 1, y1 = e.y1 == null ? e.y : e.y1, gone = bxFade(u, 0.7), H = e.h, f1 = easeOut(clamp(dt / (e.g || 0.2), 0, 1)), bed = e.bed || (e.bed = clbMixHex(T[0], T[1], 0.45)), low = e.low || (e.low = clbMixHex(T[0], T[1], 0.75));
  for (let i = 0; i < L * f1; i++) {
    const f = i / L, tp = Math.min(1, f * 9 + 0.2, (1 - f) * 3.2 + 0.08), w = H * tp * (0.9 + 0.2 * A2FX.vn(i * 0.06, 1, sd)), X = Math.round(e.x + D * i), Y = lerp(e.y, y1, f) + 0.7 * Math.sin(i * 0.03 + sd), a = Math.round(Y - w), b = Math.round(Y + w * 0.8), s = dt - f * (e.g || 0.2), out = 1 - Math.exp(-Math.max(0, s) * 9); if (hash2(X, 2, sd) < gone) continue;
    for (let y = a; y <= b; y++) fxPx(q, X, y, e.comb && (y - a) % 5 === 2 && hash2(i >> 4, y, sd) > 0.3 ? low : hash2(X, y, sd) > 0.93 ? T[2] : y === a ? T[0] : hash2(X >> 1, y, sd + 1) > 0.6 ? low : bed);
    // the dust that was in it, lying in low heaps on both sides
    for (const sg of [-1, 1]) { const v = A2FX.vn(i * 0.17, sg > 0 ? 7 : 3, sd), hh = Math.round(((v - 0.3) * 5.4 + (e.lip || 0)) * tp * (0.35 + 0.65 * out)), o = Math.round(2.5 * out); if (hh < 1) continue; const y0 = sg < 0 ? a - o + 1 : b + o + 1; for (let k = 0; k < hh; k++) fxPx(q, X, y0 - k + (sg > 0 ? 1 : 0), k === hh - 1 ? (hash2(X >> 1, 4, sd) > 0.4 ? T[3] : T[2]) : k > hh * 0.4 ? T[2] : T[1]); }
  }
};
FX_FLOOR.add('reCoLane');
{ const own = (k, e, a) => { if (k === 'cqChime' || k === 'cqDrive') return { t0: e.t0 }; return undefined; };
  const dint = (X, w, T, o) => X.fl('reCoDent', T, Object.assign({ x: w.x - X.dir * 2, y: w.y + 3, R: 8, up: 4, n: 3, dir: X.dir, life: 2 }, o));
  const run = (X, T) => Fx.kind('cqGleam', { ends: () => { const W = cqWhere(X.a, View.F.t); return [W.at(60), W.at(6)]; }, t0: T, life: 0.22 });
  RECO_MV.cqEnds = (K, X) => X.each((w, T, out, b, j) => { run(X, T); dint(X, w, T, { x: w.x + X.dir * [6, 12, 9][j], R: j === 2 ? 11 : 7 }); if (!out) reCoBeatOn(X, w, T, { n: 8 + 3 * j, r: 3, far: 38, h: 6, y: w.y - [26, 42, 34][j], dy: j === 1 ? -12 : 0 }); });
  RECO_MV.cqPole = (K, X) => { const P = postRun(X.a); K.once('foot', P.up, T => X.fl('reCoDent', T, { x: P.m.x, y: P.m.y + 1, R: 8, up: 5, n: 4, dir: X.dir, life: 3 })); X.each((w, T, out, b, j) => { if (!out) reCoBeatOn(X, w, T, { n: 12, r: 3.6, far: 34, h: 14, y: w.y - 40 }); const f = P.W[j]; if (f) Fx.kind('reSpray', { x: f.b.x, y: f.b.y, w: 5, h: 36, n: 18, lean: -X.dir * 12, dir: -X.dir, t0: T, life: 0.7, T: reCoG(), seed: 70 + j }); });  };
  RECO_MV.cqLeave = (K, X) => { X.on(0, (w, T, out) => { if (!out) reCoBeatOn(X, w, T, { n: 20, r: 4, far: 40, h: 26, y: w.y - 40 }); }); X.on(1, (w, T, out) => { run(X, T); X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x - X.dir * 34, w.y + 4], [w.x + X.dir * 38, w.y + 5]], w: 3, up: 6, jag: 0, g: 0.04, heat: 1.1, life: 2.6 }); if (!out) reCoBeatOn(X, w, T, { n: 12, r: 4, far: 34, h: 16 }); }); };
  RECO_MV.cqThree = (K, X) => { const V = threeRun(X.a); X.each((w, T, out, b, j) => { if (b.def.cq === 'drive') { if (!out) reCoBeatOn(X, w, T, { n: 22, r: 4.6, far: 66, h: 22, y: w.y - 32 }); return; } dint(X, w, T, { R: 6, x: w.x + (j % 2 ? 9 : -6), y: w.y + (j % 3) * 2 }); if (!out) reCoBeatOn(X, w, T, { n: 7, r: 3, far: 30, h: 5, y: w.y - (j % 2 ? 30 : 38), dy: j % 2 ? -14 : 8 }); });
    if (V.L && K.live(X.a.blows.indexOf(V.Z[0]))) K.once('drive', V.L, T => { const W = cqWhere(X.a, V.L), p = W.at(58), s = cqPathAt(X.a, V.L), y = V.m.y + 3; run(X, T); const x0 = s.x + X.dir * 16, x1 = V.m.x + X.dir * 170; X.fl('reCoLane', T, { x: x0, x1, y, h: 11, comb: 1, lip: 3, dir: X.dir, life: 3.4 }); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) reCoSkirt(lerp(x0, x1, (i + 0.6) / 6.4), y + sd * 12, 17 + 2 * i, T + 0.03 * i + (sd > 0 ? 0.01 : 0), X.dir * 0.8, 0.8); void p; }); };
  RECO_MV.cqAnswer = (K, X) => X.each((w, T, out) => { run(X, T); dint(X, w, T, { R: 10, x: w.x + X.dir * 10 }); if (!out) reCoBeatOn(X, w, T, { n: 14, r: 4, far: 40, h: 10 }); });
  for (const id of ['cqEnds', 'cqPole', 'cqLeave', 'cqThree', 'cqAnswer']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- the timber axe (steel)
reCoNoWhite('cqChips', '#c49878'); reCoNoWhite('cqCleave', '#8c7a9c');
{ const cleave = (e, a) => (a.id === 'cqTimber' ? { t0: e.t0 } : Fx.kind('cqCleave', Object.assign({}, e, { w: e.w * 0.34, h: e.h * 0.7, life: e.life * 0.5 }))), own = (k, e, a) => { if (k === 'cqLift' || k === 'cqFlung') return { t0: e.t0 }; if (k === 'pgCrack' && (a.id === 'cqTimber' || a.id === 'cqStone')) return { t0: e.t0 }; if (k === 'cqCleave' && !e.reCo) return cleave(Object.assign(e, { reCo: 1 }), a); return undefined; };
  const land = (X, w, T, o) => { X.fl('reCoDent', T, Object.assign({ x: w.x + X.dir * 10, y: w.y + 2, R: 17, up: 11, n: 6, dir: X.dir, life: 2.8 }, o)); };
  // the split: it runs on out of the picture and its sides sag
  RECO_MV.cqTimber = (K, X) => X.on(0, (w, T, out) => { X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x - X.dir * 34, w.y + 3], [w.x + X.dir * 20, w.y + 1], [w.x + X.dir * 90, w.y + 5], [w.x + X.dir * 330, w.y + 2]], w: 7, up: 16, side: 0, fat: 1, g: 0.2, heat: 1.6, life: 4 }); if (!out) for (const s of [-1, 1]) reCoBeatOn(X, w, T, { x: w.x + s * 4, dir: s, n: 11, r: 4, far: 28, h: 26, seed: s + 6 }); });
  RECO_MV.cqFirew = (K, X) => X.each((w, T, out, b, j) => { land(X, w, T, j ? { R: 20, up: 13 } : {}); if (!out) reCoBeatOn(X, w, T, { n: 16, r: 4.2, far: j ? 24 : 44, h: 22 }); });
  RECO_MV.cqShort = (K, X) => { X.each((w, T, out, b, j) => { if (j < 3) { if (!out) reCoBeatOn(X, w, T, { n: 8, r: 3.2, far: 20 + 4 * j, h: 5, y: w.y - 34 + 9 * j, dir: -X.dir, x: w.x + X.dir * 3 }); X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x + X.dir * (6 + 8 * j), w.y + 5], [w.x + X.dir * (13 + 8 * j), w.y - 3]], w: 1.8, up: 4 + j, life: 3 }); return; }
      Fx.kind('reCoLump', { x0: w.x + X.dir * 12, y0: w.y - 4, x1: w.x + X.dir * 92, y1: w.y + 8, h: 26, r: 9, D: 0.4, t0: T, life: 2.6, seed: 31 }); X.up('reCoFlap', T, w, { x: w.x + X.dir * 12, y: w.y - 2, L: 56, W: 32, tp: 0.3, sh: 0.6, hang: 0.12, life: 2.6, n: 20 }); if (!out) reCoBeatOn(X, w, T, { n: 16, r: 4.4, far: 50, h: 16 }); }); };
  // the standing stone: what it presses into the ash where it falls, and the long split when he opens it
  RECO_MV.cqStone = (K, X) => { const R = tsRun(X.a); X.each((w, T, out, b) => { if (R.S.includes(b)) { land(X, w, T, { R: 14, up: 9 }); if (!out) reCoBeatOn(X, w, T, { n: 13, r: 4, far: 40, h: 20 }); } });
    const p = R.P && R.P[0]; if (p && R.lp < 1e8 && K.live(p.i)) K.once('bed', R.lp, T => { const x0 = R.b.x + X.dir * 10, y = R.m.y + 8; for (const s of [-1, 1]) X.fl('reCoCrack', T, { x: x0, y, P: [[x0, y + s * 13], [x0 + X.dir * 130, y + s * 15 + 2], [x0 + X.dir * (TS.len + 14), y + s * 12]], w: 2.2, up: 15, side: s < 0 ? 1 : 1, fat: 1, g: 0.09, heat: 1.3, life: 9, seed: 40 + s }); });
    if (R.lz < 1e8 && R.z) { const b = X.B[X.B.length - 1]; if (K.live(b.i)) K.once('open', R.lz, T => X.fl('reCoCrack', T, { x: R.z.x, y: R.z.y, P: [[R.z.x - X.dir * 90, R.z.y + 5], [R.z.x, R.z.y + 2], [R.z.x + X.dir * 70, R.z.y + 7], [R.z.x + X.dir * 260, R.z.y + 3]], w: 8, up: 19, side: 0, fat: 1, g: 0.16, heat: 1.8, life: 6 })); } };
  for (const id of ['cqTimber', 'cqFirew', 'cqShort', 'cqStone']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- the chain whip (teal)
// the point of it, coming from behind and out in front: one short bright line      { x, y, dir: the way it goes, L, life }
FX_KINDS.reCoDart = (q, e, u) => { const k = easeOut(clamp(u / 0.5, 0, 1)), G = CQ_R.teal, D = e.dir, a = e.L * (k * 1.5 - 0.75), n = e.L * 0.8 * (1 - clamp((u - 0.4) / 0.6, 0, 1)); for (let i = 0; i < n; i++) { const f = i / n, w = f < 0.12 ? 0 : 1.2 * (1 - f), X = Math.round(e.x + D * (a - i)), Y = e.y + (e.sl || 0) * (a - i); for (let m = -w; m <= w; m++) fxPx(q, X, Math.round(Y + m), f < 0.3 ? G[3] : f < 0.65 ? G[2] : G[1]); } };
{ const own = (k, e, a) => (k === 'cqSnap' || k === 'cqUncoil' ? { t0: e.t0 } : undefined);
  const hair = (X, w, T, o) => X.fl('reCoCrack', T, Object.assign({ x: w.x, y: w.y, w: 1.1, up: 3, gap: 0.5, jag: 3, heat: 1.3, g: 0.16, fat: 1, life: 2.6 }, o));
  RECO_MV.cqCracks = (K, X) => X.each((w, T, out, b, j) => { const y = w.y + [2, 5, 0][j], L = [70, 84, 150][j]; hair(X, w, T, { P: [[w.x - X.dir * 8, y], [w.x + X.dir * L * 0.4, y + 4 - 5 * (j % 2)], [w.x + X.dir * L, y + 1]] }); if (j === 2) hair(X, w, T + 0.05, { P: [[w.x + X.dir * 46, y + 3], [w.x + X.dir * 80, y + 13], [w.x + X.dir * 120, y + 15]], seed: 44 }); if (!out) reCoBeatOn(X, w, T, { n: 8 + 4 * j, r: 3, far: 36 + 8 * j, h: 6, y: w.y - 28 }); });
  // the wave in the chain: grit torn up at their ankles, all along it
  RECO_MV.cqJump = (K, X) => X.each((w, T, out, b, j) => { X.up('reCoChaff', T, w, { x: w.x + X.dir * 10, y: w.y + 1, w: 40 + 6 * j, h: 24 + 7 * j, n: 52, life: 1 }); hair(X, w, T, { P: [[w.x - X.dir * 40, w.y + 3], [w.x + X.dir * 10, w.y + 1], [w.x + X.dir * 52, w.y + 4]] }); reCoSkirt(w.x + X.dir * 16, w.y + 2, 24, T, X.dir); });
  RECO_MV.cqWay = (K, X) => X.each((w, T, out, b, j) => { X.up('reCoDart', T - 0.03, w, { x: w.x, y: w.y - (j ? 30 : 36), dir: j ? X.dir : -X.dir, L: j ? 96 : 80, sl: j ? 0 : 0.45, life: 0.3, hitBehind: undefined }); if (!out) reCoBeatOn(X, w, T, { n: 13, r: 3.6, far: 42, h: 8, y: w.y - 30, dir: j ? X.dir : -X.dir, x: w.x - (j ? 0 : X.dir * 6) }); if (j) hair(X, w, T, { P: [[w.x, w.y + 3], [w.x + X.dir * 60, w.y + 6], [w.x + X.dir * 124, w.y + 2]] }); });
  // the coil: a groove where the chain ran round them; then it is pulled straight, and all the grit it lay in stands up along it
  RECO_MV.cqCoil = (K, X) => { const V = coilRun(X.a); X.each((w, T, out, b) => { if (b.def.cq === 'undone') { if (!out) reCoBeatOn(X, w, T, { n: 16, r: 4, far: 40, h: 22, dir: w.x > V.m.x ? 1 : -1 }); return; } if (!out) reCoBeatOn(X, w, T, { n: 9, r: 3.2, far: 26, h: 6, y: w.y - 24 }); });
    const g0 = V.P[0], live = g0 && K.live(g0.i); if (live) K.once('groove', V.w0, T => { const P = []; for (let i = 0; i <= 90; i++) { const f = i / 90, an = f * TAU * 2.6, rr = lerp(112, 40, f); P.push([V.m.x + Math.cos(an) * rr, V.m.y + 2 + Math.sin(an) * rr * 0.34]); } X.fl('reCoCrack', T, { x: V.m.x, y: V.m.y, P, w: 1.3, up: 3.6, gap: 0.55, jag: 1, rim: 0.2, heat: 1, fat: 1, g: V.e - V.w0, life: V.e - V.w0 + 4 }); });
    if (V.L && K.live(X.a.blows.indexOf(V.Z[0]))) K.once('pull', V.L, T => { const h = X.V.of(X.a.actor), x1 = V.m.x - X.dir * 118, x0 = V.m.x + X.dir * 60, y = V.m.y + 5; hair(X, h, T, { x: x0, y, P: [[x0, y], [lerp(x0, x1, 0.5), y + 1], [x1, y]], jag: 0.3, w: 2.2, up: 8, g: 0.08, heat: 1.6, life: 4 }); for (let i = 0; i < 9; i++) Fx.kind('reSpray', { x: lerp(x0, x1, (i + 0.5) / 9), y: y + 1, w: 12, h: 46 + 26 * Math.sin((i + 0.5) / 9 * Math.PI), n: 14, lean: -X.dir * 20, dir: -X.dir, t0: T + 0.012 * i, life: 0.85, T: reCoG(), seed: 80 + i }); for (let i = 0; i < 4; i++) reCoSkirt(lerp(x0, x1, (i + 0.5) / 4), y + 2, 26, T + 0.02 * i, -X.dir * 0.5, 0.8); }); };
  for (const id of ['cqCracks', 'cqJump', 'cqWay', 'cqCoil']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- the wooden sword (no color of its own)
{ const own = (k, e, a) => { if (k === 'cqPart') return a.id === 'cqLast' || a.id === 'cqFlight' ? { t0: e.t0 } : Fx.kind('reCoLane', { x: e.x - (e.dir || -1) * 6, x1: e.x + (e.dir || -1) * e.len * 0.95, y: e.y + 1, h: Math.max(2.4, e.h * 0.34), g: 0.16, t0: e.t0, life: e.life + 1.6, seed: e.seed, floor: true });
    if (k === 'cqKnocked') { const an = e.an * D2R; return Fx.kind('reCoBeat', { x: e.x, y: e.y, dir: e.dir || -1, n: Math.round(e.n * 0.9), r: 3.6, far: Math.max(10, e.r * 1.1 * Math.abs(Math.cos(an))), h: 14, dy: e.r * 0.8 * Math.sin(an), t0: e.t0, life: e.life + 0.15, seed: e.seed }); } if (k === 'cqFall') return { t0: e.t0 }; return undefined; };
  RECO_MV.cqFirst = (K, X) => {}; RECO_MV.cqSecond = (K, X) => { const b = X.B[2]; if (b) X.on(2, (w, T) => X.fl('reCoLane', T + 0.05, { x: w.x + X.dir * 60, x1: w.x + X.dir * 260, y: w.y + 3, h: 4, g: 0.24, life: 3.4 })); };
  // one long walk round them: one furrow behind him, all the way, and when he stands still it lights up from end to end
  RECO_MV.cqLast = (K, X) => { const k = lastK(X.a).K, T0 = k[0][0], n = X.B.length, T1 = X.L[n - 1]; if (!n) return; const line = (T, o) => { const w = cqWay(k), P = []; let l = null; for (const [T2, s] of w) if (T2 >= T0 + 0.2 && T2 <= T1 + 0.1 && (!l || Math.hypot(s.x - l[0], s.y - l[1]) > 5)) P.push(l = [s.x + X.dir * 14, s.y + 4]); const z = X.B[n - 1], u = z.tgt || X.a.target; if (T1 <= X.t + 0.6 || o.end) P.push([u.x + X.dir * 40, u.y + 3], [u.x + X.dir * 190, u.y + 2]); if (P.length > 1) X.fl('reCoCrack', T, Object.assign({ x: P[0][0], y: P[0][1], P, jag: 0.25, fat: 1, seed: 21 }, o)); };
    K.once('line', T0 + 0.2, T => line(T, { w: 2.6, up: 0, heat: 0, g: T1 - T0 - 0.1, life: T1 - T0 + 4 })); const E = X.B[n - 1]; if (n > 1 && K.live(E.i)) K.once('lit', E.L + 0.02, T => { line(T, { w: 2.8, up: 7, gap: 0.3, heat: 1.7, g: 0.45, life: 4, end: 1 }); }); };
  RECO_MV.cqFire = (K, X) => {}; RECO_MV.cqGlide = (K, X) => { X.on(1, (w, T) => {}); };
  RECO_MV.cqFlight = (K, X) => X.on(0, (w, T) => { X.fl('reCoDent', T, { x: w.x + X.dir * 2, y: w.y + 2, R: 15, sq: 0.5, up: 12, n: 8, heat: 2, dir: X.dir, life: 4 }); for (const [dx, dy] of [[58, 6], [-46, 8], [34, 17], [-30, -6]]) X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x + X.dir * 8 * Math.sign(dx), w.y + 3], [w.x + X.dir * dx, w.y + dy]], w: 1.8, up: 5, heat: 1.3, life: 3.4, seed: 90 + dx }); X.up('reCoChaff', T, w, { x: w.x, y: w.y, w: 14, h: 58, n: 46, life: 1.4, dir: 0.01 }); });
  for (const id of ['cqFirst', 'cqSecond', 'cqLast', 'cqFire', 'cqGlide', 'cqFlight']) RECO_MV[id].own = own; }

// ---------------------------------------------------------------- Nine Rack
CQ_TONE[7][1] = '#b4bfce'; CQ_TONE[7][2] = '#7c8898'; CQ_TONE[8][1] = '#b6a2c4';
for (const w in CQ_TONE) CQ_TONE[w][0] = { 1: '#ffb8a0', 2: '#b4d0ff', 3: '#ffe49a', 4: '#e4cc9c', 5: '#b8eebc', 6: '#ffcc94', 7: '#dbe3ee', 8: '#d0c0dc', 9: '#a4e8dc' }[w] || CQ_TONE[w][0];
// the cuts that hang in the air are cloth with a lit side, not light
{ const st0 = nnStroke, M = {}; nnStroke = function (q, P, w, C, o = {}) { const k = C.join(), D = M[k] || (M[k] = [clbMixHex(C[1], C[2], 0.35), clbMixHex(C[2], '#3a1a14', 0.12), clbMixHex(C[2], '#1a0b08', 0.5)]); return st0(q, P, w, D, o); }; }
// all of them at once: nine ribbons side by side in one stroke through the whole row, open at the end      { x, y, dir, L, C: [[bright, deep, dark]...], life }
FX_KINDS.reCoNine = (q, e, u, dt) => {
  const n = e.C.length, sd = e.seed || 1, D = e.dir, go = easeOut(clamp(dt / 0.2, 0, 1)), off = Math.pow(clamp((dt - 0.75) / (e.life - 0.75), 0, 1), 1.4); for (let i = 0; i < n; i++) {
    const [b, c, d] = e.C[i], o = i - (n - 1) / 2, len = e.L * (0.84 + 0.3 * hash2(i, 1, sd)), to = len * clamp(go * 1.1 - 0.04 * Math.abs(o), 0, 1); for (let k = Math.floor(len * off); k < to; k++) {
      const f = k / len, open = smooth(clamp(k / 70, 0, 1)), wv = 2.4 * Math.sin(k * 0.045 - dt * 7 + i * 0.8) * open * (0.4 + f), y = e.y - 26 * Math.pow(1 - clamp(k / 44, 0, 1), 2) + o * (1.2 + 5.6 * open) + wv, end = clamp((len - k) / 60, 0, 1), th = (1 + 1.5 * open) * (0.35 + 0.65 * end), tw = Math.sin(k * 0.06 - dt * 7 + i), X = Math.round(e.x + D * k); if (end < 0.5 && hash2(k >> 2, i, sd) > end * 2 + 0.15) continue;
      const a = Math.round(y - th), z = Math.round(y + th); for (let v = a; v <= z; v++) fxPx(q, X, v, v === z ? d : v === a && tw > -0.2 ? b : c); fxPx(q, X, z + 1, '#1a0b08');
    } }
};
FX_FLOOR.add('reCoNine');
{ const own = (k, e, a) => { if (/^(nnPin|nnFan|cqSun|cqPair|cqChime|cqSnap|cqKnock|cqLift|cqSplit|pgCrack)$/.test(k)) return { t0: e.t0 }; if (k === 'nnPillar' && !e.reCo) return e.w > 20 ? { t0: e.t0 } : Fx.kind('nnPillar', Object.assign({}, e, { reCo: 1, w: e.w * 0.36, n: 2, life: e.life * 0.8 })); if (k === 'cqCleave' && !e.reCo) return Fx.kind('cqCleave', Object.assign({}, e, { reCo: 1, w: e.w * 0.34, h: e.h * 0.7, life: e.life * 0.5 })); return undefined; };
  RECO_MV.cqNine = (K, X) => { const a = X.a, S = nnSet(a), T0 = a.t0, end = nnEnd(a), LE = T0 + nnE(a), stay = T => Math.max(2.4, Math.min(LE, end) - T + 2.6);
    X.each((w, T, out, b) => { const k = b.def.cq, D = X.dir, L = stay(T); if (k === 'nE') { if (!out) reCoBeatOn(X, w, T, { n: 16, r: 4.4, far: 52, h: 22 }); return; }
      if (k === 'n1') X.up('reCoFlap', T, w, { x: w.x + D * 8, y: w.y - 3, L: 62, W: 32, sl: 0.05, hang: 0.16, life: L, hold: 1 });
      if (k === 'n2') X.fl('reCoDent', T, { x: w.x + D * 12, y: w.y + 2, R: 19, up: 13, n: 7, dir: D, life: L });
      if (k === 'n3') X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x - D * 30, w.y + 4], [w.x + D * 26, w.y + 2], [w.x + D * 150, w.y + 5]], w: 5, up: 13, side: 0, fat: 1, g: 0.12, heat: 1.5, life: L });
      if (k === 'n6') { for (let i = -1; i <= 1; i++) X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x + i * 6 - D * 3, w.y - 1], [w.x + i * 6 + D * 4, w.y + 3]], w: 1.5, up: 3, heat: 0.8, life: L, seed: 50 + i }); X.up('cqStraw', T, w, { x: w.x, y: w.y - 24, dx: D * 0.4, dy: -1, gy: w.y + 2, n: 26, r: 62, wide: 1.6, life: 1.7 }); }
      if (k === 'n7') X.fl('reCoLane', T, { x: w.x - D * 26, x1: w.x + D * 64, y: w.y + 5, h: 3.4, g: 0.08, life: L });
      if (k === 'n5') for (const s of [-1, 1]) X.fl('reCoCrack', T, { x: w.x, y: w.y, P: [[w.x + s * 40, w.y + 11], [w.x + s * 24, w.y + 2], [w.x + s * 11, w.y - 8]], w: 2.4, up: 7, jag: 0.6, fat: 1, life: L, seed: 60 + s });
      if (k === 'n9') X.up('reCoChaff', T, w, { x: w.x, y: w.y + 1, w: 40, h: 54, n: 60, life: 1.5 }); if (!out) reCoBeatOn(X, w, T, { n: k === 'n2' || k === 'n9' ? 18 : 11, r: 4, far: 40, h: 18 }); });
    // where each of them comes down and stands
    for (const w of Object.keys(S.land)) { const Z = S.land[w]; if (Z.T < end && nnHas(a, w === 's' ? w : +w)) K.once('pin' + w, Z.T, T => { X.fl('reCoDent', T, { x: Z.x, y: Z.y + 1, R: Z.hit ? 15 : 11, up: Z.hit ? 10 : 7, n: 5, dir: Z.x > S.G.x ? 1 : -1, heat: 1.4, life: stay(T) }); }); }
    const E = X.B.find(b => b.def.cq === 'nE'); if (E && nnHas(a, 3) && K.live(E.i)) K.once('all', LE, T => { const g = S.G, L = NN_ALL.filter(w => nnHas(a, w)), D = X.dir; X.fl('reCoNine', T, { x: g.x + D * 4, y: g.y + 2, dir: D, L: 250, C: L.map(w => { const C = NN_T(w); return [C[1], C[2], clbMixHex(C[2], '#1a0b08', 0.55)]; }), life: 1.9, seed: 7 });
      X.fl('reCoDent', T, { x: g.x, y: g.y + 2, R: 34, sq: 0.36, up: 22, n: 11, dir: -D, heat: 2, life: 4.5 }); L.forEach((w, i) => { const y = g.y + 2 + (i - (L.length - 1) / 2) * 6.8; X.fl('reCoCrack', T, { x: g.x, y, P: [[g.x + D * 34, g.y + 2 + (y - g.y) * 0.6], [g.x + D * 90, y], [g.x + D * (190 + 60 * hash2(i, 3, 8)), y + 1]], w: 1, up: 2.6, gap: 0.62, jag: 0.8, rim: 0, g: 0.2, heat: 1.8, life: 2.6 + 0.9 * hash2(i, 4, 8), seed: 100 + i }); }); for (let i = 0; i < 5; i++) reCoSkirt(g.x + D * (20 + 46 * i), g.y + 22, 24, T + 0.035 * i, D, 0.8); }); };
  RECO_MV.cqNine.own = own; }

// ---------------------------------------------------------------- when he is hit himself: he turns a shoulder into it, gives one step, and it goes through him into the rack
{ const A = ART.collector, hf0 = A.hitFx, st0 = A.state; A.hitFx = function (v, t, dir, k) { if (hf0) hf0.apply(this, arguments); const o = v.reHit, m = clamp(k || 0, 0, 1); v.reHit = { t, k: 0.7 + 0.45 * m, d: o && t - o.t < 0.5 ? (o.d + 1) % 2 : 0 }; if (!(t - (v.reRat || -9) < 0.3)) { v.reRat = t; try { Sfx.play(m > 0.6 ? 'cqRattleBig' : 'cqRattle', 0.03); } catch (e) { /* no sound */ } } };
  A.state = function (v, p, t, a) { const h = v.reHit, q = h ? t - h.t : 9; if (h && q >= 0 && q < 1.5 && !v.u.down && !(a && a.actor === v.u)) {
    const k = easeOut(clamp(q / 0.07, 0, 1)) * (1 - smooth(clamp((q - 0.2) / 0.36, 0, 1))) * h.k, sg = h.d ? -1 : 1, r = 1.6 * h.k * Math.exp(-q * 3.6) * Math.min(1, q / 0.03);
    p.lean -= 4 * k; p.tip -= 7 * k * (h.d ? 0.5 : 1); p.sho = (p.sho || 0) + 3.4 * k; p.drop = (p.drop || 0) + 3 * k; p.fb -= 7 * k; p.fby = (p.fby || 0) + 3 * castBump(q, 0.01, 0.13, 0.05, 0.05) + 2.4 * castBump(q, 0.32, 0.46, 0.06, 0.06);
    p.rt = (p.rt || 0) + sg * 7 * r * Math.sin(q * 27 + 0.5); p.fix = (p.fix || 0) + sg * 10 * r * Math.sin(q * 34 + 1.4); if (k > 0.35) p.face = 1; }
    return st0 ? st0.apply(this, arguments) : undefined; }; }
// on his back they keep to the shade; the light is on the one in his hands
{ const K = { pal: {}, ramps: {} }; for (const k of ['steel', 'iron', 'bronze', 'stone', 'pale', 'shaft', 'wood']) if (CQ_R[k]) { const [d, m, l, h] = CQ_R[k]; K.ramps[k] = [d, clbMixHex(m, d, 0.12), clbMixHex(l, m, 0.3), clbMixHex(h, l, 0.55)]; }
  const rack0 = cqRack, C = new Map(); cqRack = function (c, R, ...z) { castRamps(K); let D = C.get(R); if (!D) C.set(R, D = Object.assign({}, R, K.R)); return rack0(c, D, ...z); }; }
