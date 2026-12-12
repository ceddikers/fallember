'use strict';
// (plan 27 step 8) The nest's boss, round 3: the Hunter herself, grown old, drawn to the user's picture
// (docs/look/foes/nest-ref.webp, 2026-12-10). Not loaded by the game: tools/nestlook.html stands her in four key poses
// (idle crouched, wind-up rearing, strike with contact, airborne downstroke) on the nest's stage beside the hero, with
// the picture beside them.
//
// What the picture has, and how it is built here:
//  - a raptor's head, a big hooked grey beak, one gold eye; thin red-orange scar cracks over the face and down the neck
//  - two long horns swept back off the skull; a crest and mane of violet feathers down the back of the neck
//  - a long S neck; a pale grey plated belly from the throat to the chest
//  - dark slate scales, heavy round haunches, violet feather tufts down the spine and at the elbows
//  - four legs, crouched and planted; the front ones strong arms with big pale hooked talons
//  - huge dark feathered wings on a long arm, a clawed thumb at the wrist; layered long primaries, torn tips, violet tips
//    glowing, lightning crawling along the edges
//  - a long thick tail ending in a violet feather fin
// Bodies are not tubes: each part is a silhouette (masses, swept shapes whose radius swells and narrows like muscle)
// rounded by its own distance from its edge, so any outline shades as a rounded form. Then scales, plates and feathers
// are drawn over it as strokes. Sprite-library GUIDE 2, 6, 7: short ramps, outlines in colour, dark lines where parts
// overlap, one light from the upper left, the storm's violet as rim light, light soft and everything else crisp.

// ---------------------------------------------------------------- the pixel buffer
function NkBuf(W, H, ox, oy) {
  Object.assign(this, { W, H, ox, oy, part: 0, glows: [] });
  this.m = new Int16Array(W * H).fill(-1); this.t = new Float32Array(W * H); this.p = new Int16Array(W * H).fill(-1);
}
NkBuf.prototype.set = function (x, y, mat, tone) {
  x = Math.round(x) + this.ox; y = Math.round(y) + this.oy;
  if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
  const i = y * this.W + x; this.m[i] = mat; this.t[i] = tone; this.p[i] = this.part;
};
NkBuf.prototype.next = function () { this.part++; };

let NK_S = 0.72;          // her size: coordinates, radii, feathers and claws all scale by it
const NK_MAT = [];
const nkMat = (ramp, o = {}) => (NK_MAT.push(Object.assign({ ramp: ramp.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))) }, o)), NK_MAT.length - 1);
const NK = {
  scale: nkMat(['#0c0b13', '#171521', '#231f31', '#302b44', '#423c5c', '#5a5278', '#7a7298']),          // slate, toward violet
  feather: nkMat(['#0a0910', '#14121c', '#1f1c2b', '#2c283c', '#3c3752', '#534d6e', '#746d92']),
  belly: nkMat(['#15131d', '#262332', '#3a3647', '#524d60', '#6e697c', '#8c879a', '#aaa5b6']),          // the pale plates
  beak: nkMat(['#15141a', '#2c2a33', '#47444f', '#68646f', '#8e8a94', '#b4b0b8']),
  horn: nkMat(['#0e0c12', '#201d27', '#36323e', '#544f5c', '#7a7482']),
  talon: nkMat(['#2a2622', '#544e46', '#8a8478', '#bcb6a8', '#e4e0d4']),
  violet: nkMat(['#140a2a', '#28124e', '#401c80', '#5e2cb4', '#8048e4', '#a678ff']),          // her feathers' colour
  dust: nkMat(['#1a1a22', '#2c2c38', '#46465a', '#6a6a80']),
  storm: nkMat(['#3a2a8a', '#6a4ad8', '#a084ff', '#d8ccff', '#ffffff'], { emit: true }),
  gold: nkMat(['#6a4008', '#c88a14', '#ffc83a', '#fff0b0'], { emit: true }),
  scar: nkMat(['#5a1a10', '#a83a1a', '#e8642a', '#ffa860'], { emit: true }),
};
const NK_L = (() => { const v = [-0.5, -0.7, 0.5], l = Math.hypot(...v); return v.map(q => q / l); })();
const nkLit = (nx, ny, nz) => Math.max(0, nx * NK_L[0] + ny * NK_L[1] + nz * NK_L[2]);

// ---------------------------------------------------------------- curves
// Catmull-Rom through the points, sampled about every px: [{x, y, s (0..1 along), tx, ty}]
function nkCurve(pts) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 1.5));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  out.push({ x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] });
  let L = 0; out.forEach((q, i) => { if (i) L += Math.hypot(q.x - out[i - 1].x, q.y - out[i - 1].y); q.l = L; });
  out.forEach((q, i) => { const a = out[Math.max(0, i - 2)], b = out[Math.min(out.length - 1, i + 2)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; q.s = q.l / (L || 1); q.tx = (b.x - a.x) / d; q.ty = (b.y - a.y) / d; });
  return out;
}
// a radius along a curve from a list of radii at even steps, eased between them (muscle swells, not cones)
const nkRad = (R, s) => { const f = s * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), u = f - i, e = u * u * (3 - 2 * u); return R[i] + (R[i + 1] - R[i]) * e; };

// ---------------------------------------------------------------- a rounded part
// shapes: { e: [cx, cy, rx, ry, rot] } ellipses, { w: { pts, r } } sweeps (pts through which a radius list runs),
// { p: [[x, y], ...] } polygons. The union is rounded by distance from its edge (round: how far in it is fully round),
// lit, then o.tex(x, y, info) adds strokes: info { d, s, side, nx, ny } (s and side on sweeps); it returns a tone
// change, or { t, mat } to change the material.
function nkPart(B, shapes, o) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const sweeps = shapes.filter(q => q.w).map(q => ({ C: nkCurve(q.w.pts), r: q.w.r.map(v => v * NK_S), id: q.w.id || 0 }));
  for (const q of shapes) {
    if (q.e) { const R = Math.max(q.e[2], q.e[3]) * NK_S; x0 = Math.min(x0, q.e[0] - R); x1 = Math.max(x1, q.e[0] + R); y0 = Math.min(y0, q.e[1] - R); y1 = Math.max(y1, q.e[1] + R); }
    if (q.p) for (const [x, y] of q.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  for (const S of sweeps) for (const c of S.C) { const r = nkRad(S.r, c.s); x0 = Math.min(x0, c.x - r); x1 = Math.max(x1, c.x + r); y0 = Math.min(y0, c.y - r); y1 = Math.max(y1, c.y + r); }
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; x1 = Math.ceil(x1) + 2; y1 = Math.ceil(y1) + 2;
  const W = x1 - x0 + 1, H = y1 - y0 + 1, N = W * H, inM = new Uint8Array(N), q = new Float32Array(N).fill(9), sv = new Float32Array(N), sd = new Float32Array(N), sid = new Int8Array(N).fill(-1);
  for (const sh of shapes) {
    if (sh.e) { const [cx, cy, rx0, ry0, rot = 0] = sh.e, rx = rx0 * NK_S, ry = ry0 * NK_S, c = Math.cos(rot), s = Math.sin(rot);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry; if (u * u + v * v <= 1) inM[(y - y0) * W + x - x0] = 1; } }
    if (sh.p) { const P = sh.p;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } if (inside) inM[(y - y0) * W + x - x0] = 1; } }
  }
  for (const S of sweeps) for (const c of S.C) {
    const r = nkRad(S.r, c.s), R = Math.ceil(r);
    for (let y = Math.floor(c.y - R); y <= c.y + R; y++) for (let x = Math.floor(c.x - R); x <= c.x + R; x++) {
      const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy) / r; if (d > 1) continue;
      const i = (y - y0) * W + x - x0; inM[i] = 1;
      if (d < q[i]) { q[i] = d; sv[i] = c.s; sd[i] = (dx * -c.ty + dy * c.tx) / r; sid[i] = S.id; }
    }
  }
  // distance from the edge (two-pass chamfer)
  const D = new Float32Array(N);
  for (let i = 0; i < N; i++) D[i] = inM[i] ? 1e4 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!D[i]) continue; let v = D[i];
    if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) { v = Math.min(v, D[i - W] + 1); if (x > 0) v = Math.min(v, D[i - W - 1] + 1.41); if (x < W - 1) v = Math.min(v, D[i - W + 1] + 1.41); } D[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!D[i]) continue; let v = D[i];
    if (x < W - 1) v = Math.min(v, D[i + 1] + 1); if (y < H - 1) { v = Math.min(v, D[i + W] + 1); if (x < W - 1) v = Math.min(v, D[i + W + 1] + 1.41); if (x > 0) v = Math.min(v, D[i + W - 1] + 1.41); } D[i] = v; }
  const R = Math.max(1.5, (o.round || 10) * NK_S), Hh = new Float32Array(N);
  for (let i = 0; i < N; i++) if (inM[i]) { const k = Math.min(1, D[i] / R); Hh[i] = Math.sqrt(1 - (1 - k) * (1 - k)) * R; }
  B.next();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!inM[i]) continue;
    const gx = (Hh[i + 1] - Hh[i - 1]) / 2, gy = (Hh[i + W] - Hh[i - W]) / 2, l = Math.hypot(gx, gy, 1), nx = -gx / l, ny = -gy / l, nz = 1 / l;
    let t = 0.17 + 0.76 * nkLit(nx, ny, nz) + (o.base || 0), mat = o.mat;
    if (o.under) t *= 0.6 + 0.4 * Math.max(0, -ny + 0.3);
    if (o.tex) { const r = o.tex(x + x0, y + y0, { d: D[i], s: sv[i], side: sd[i], id: sid[i], nx, ny }); if (typeof r === 'number') t += r; else if (r) { t = r.t ?? t + (r.dt || 0); mat = r.mat ?? mat; } }
    B.set(x + x0, y + y0, mat, t * (o.dark || 1));
  }
}

// ---------------------------------------------------------------- strokes over the forms
// scales: staggered rows of small overlapping plates along dir, each lit at its top and dark at its bottom edge
function nkScales(x, y, ang, sw, sh, amt, seed) {
  const c = Math.cos(ang), s = Math.sin(ang), u = x * c + y * s, v = -x * s + y * c, row = Math.floor(v / sh);
  const u2 = u / sw + (row & 1) * 0.5 + hash2(row, 3, seed) * 0.2, col = Math.floor(u2), fu = u2 - col, fv = v / sh - row;
  const edge = 0.92 - 3.2 * (fu - 0.5) * (fu - 0.5);          // each scale's rounded lower edge, a U
  if (Math.abs(fv - edge) < 0.17) return -amt * 0.95;          // its dark rim
  if (fv > edge) return amt * (0.35 - (fv - edge) * 0.6);          // the top of the scale below, showing between
  return amt * (0.45 - fv * 0.8) + (hash2(col, row, seed + 1) - 0.5) * amt * 0.35;
}
// plates across a sweep (the belly): bands along s, each with a lit top and a dark seam
const nkPlates = (s, n, amt) => { const f = s * n - Math.floor(s * n); return f > 0.84 ? -amt : amt * (0.3 - f * 0.4); };
// a jagged crack (scar or lightning) from a point, walking in a direction
function nkCrack(B, x, y, ang, len, mat, tone, seed, branch = true) {
  B.next(); if (branch) len *= NK_S;
  for (let i = 0; i < len; i++) {
    ang += (hash2(i, seed, 501) - 0.5) * 0.9;
    x += Math.cos(ang); y += Math.sin(ang);
    B.set(x, y, mat, tone * (1 - i / len * 0.4));
    if (branch && hash2(i, seed, 503) < 0.08 && i > 2) nkCrack(B, x, y, ang + (hash2(i, seed, 505) < 0.5 ? -0.9 : 0.9), len * 0.35, mat, tone * 0.8, seed * 7 + i, false);
  }
}
// one feather: a pointed leaf, light on its leading edge, a pale shaft, barbs, a dark trailing edge; torn: its end
// ragged; tip: a material for its last part (glowing violet)
function nkFeather(B, bx, by, tx, ty, w, mat, o = {}) {
  B.next(); w = Math.max(1.4, w * NK_S);
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, lead = o.lead || 1;
  for (let y = Math.floor(Math.min(by, ty) - w - 1); y <= Math.max(by, ty) + w + 1; y++) for (let x = Math.floor(Math.min(bx, tx) - w - 1); x <= Math.max(bx, tx) + w + 1; x++) {
    const qx = x - bx, qy = y - by, s = (qx * ux + qy * uy) / L; if (s < 0 || s > 1) continue;
    const side = -qx * uy + qy * ux, hw = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.18 + s * 0.85)), 0.55) * (1 - s * 0.25);
    if (Math.abs(side) > hw + 0.2) continue;
    if (o.torn && s > 0.72 && hash2(Math.round(side * 2), Math.floor(s * L / 2), o.torn) < (s - 0.72) * 2.6) continue;          // ragged end
    const a = Math.abs(side) / (hw + 0.01);
    let t = 0.44 + (side * lead > 0 ? 0.1 : -0.04) + s * 0.08;
    if (a < 0.18) t = 0.66;          // the shaft
    else if (((s * L - a * hw * 1.2) % 5 + 5) % 5 < 0.8) t -= 0.08;          // barbs, a chevron toward the tip
    t += o.shade || 0;
    if (a > 0.84) t = side * lead > 0 ? t + 0.1 : 0.16;          // edges: lit lead, dark trail
    if (o.tip != null && s > (o.tipFrom || 0.82)) { B.set(x, y, o.tip, (o.tipK ?? 0.6) * (0.5 + (s - 0.82) * 2.5) + (a < 0.3 ? 0.2 : 0)); continue; }
    B.set(x, y, mat, t * (o.dark || 1));
  }
}
// a hooked talon: thick at the base, curling down to a point
function nkTalon(B, x, y, dir, len, dark = 1, w = 2.6) {
  len *= NK_S; w = Math.max(1.2, w * NK_S);
  const [dx, dy] = dir, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = -uy * Math.sign(ux || 1), py = ux * Math.sign(ux || 1);
  const pts = [[x, y], [x + ux * len * 0.45, y + uy * len * 0.45], [x + ux * len * 0.85 + px * -len * 0.2, y + uy * len * 0.85 + py * -len * 0.2 + len * 0.15], [x + ux * len * 0.9, y + uy * len * 0.9 + len * 0.5]];
  nkPart(B, [{ w: { pts, r: [w, w * 0.8, w * 0.45, 0.5].map(v => v / NK_S) } }], { mat: NK.talon, round: 2, dark, base: 0.12 });
}

// ---------------------------------------------------------------- her parts
// a wing: shoulder S, elbow E, wrist W (the thumb claw), hand tip T. ang: [the angle the inner feathers hang at, the
// angle at the tip]; len: [primaries, secondaries]; charge 0..1: the tips glow and lightning runs along the edges
function nkWing(B, S, E, W, T, o) {
  o.bend = o.bend || [1.9, 1.55, 0.45]; const dark = o.dark || 1, [Lp, Ls] = o.len, ch = o.charge || 0;
  const F = [];
  const row = (A, Bp, n, k0, k1, len, w, layer) => { for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, k = lerp(k0, k1, s); F.push({ x: lerp(A[0], Bp[0], s), y: lerp(A[1], Bp[1], s), k, len, w, layer, i, dir: Math.atan2(Bp[1] - A[1], Bp[0] - A[0]) }); } };
  // the long rows first: primaries off the hand, secondaries off the forearm, tertials near the body
  row(W, T, 15, 0.55, 1, Lp, 9, 0); row(E, W, 13, 0.2, 0.55, Ls, 8.5, 0); row(S, E, 5, 0, 0.2, Ls * 0.7, 8, 0);
  // the coverts over them: two shorter rows, overlapping like shingles
  row(E, T, 18, 0.2, 1, Ls * 0.62, 7.5, 1); row(S, T, 24, 0, 1, Ls * 0.32, 6, 2);
  const tips = [];
  for (const f of F.sort((p, q) => p.layer - q.layer || (q.k - p.k))) {
    const bend = f.k < 0.55 ? lerp(o.bend[0], o.bend[1], f.k / 0.55) : lerp(o.bend[1], o.bend[2], Math.pow((f.k - 0.55) / 0.45, 0.9)), ang = f.dir + (o.side || 1) * (bend - (f.layer ? 0.1 * f.layer : 0)) + (hash2(f.i, f.layer, 611) - 0.5) * 0.12, sp = f.layer ? 1 : f.k > 0.55 ? 1 + 0.3 * Math.sin(Math.PI * Math.min(1, (f.k - 0.55) / 0.55)) : 1;
    const len = f.len * NK_S * sp * (0.82 + 0.3 * hash2(f.i, f.layer, 613)) * (f.layer ? 1 : 0.7 + 0.3 * Math.min(1, f.k * 2.2)), down = f.layer ? f.layer * 2 : 0;
    const bx = f.x + Math.cos(ang) * down, by = f.y + Math.sin(ang) * down, tx = bx + Math.cos(ang) * len, ty = by + Math.sin(ang) * len;
    const glow = !f.layer && f.k > 0.3 && hash2(f.i, 7, 617) < 0.45 + ch * 0.5;
    nkFeather(B, bx, by, tx, ty, f.w, NK.feather, { dark: dark * (f.layer ? 1.06 : 0.95), lead: o.lead || -1, torn: !f.layer && hash2(f.i, 3, 619) < 0.45 ? 700 + f.i : 0, tip: glow ? NK.storm : null, tipFrom: 0.86, tipK: 0.35 + ch * 0.5, shade: (hash2(f.i, f.layer, 627) - 0.5) * 0.14 + (f.layer === 2 ? 0.06 : 0) });
    if (!f.layer && f.k > 0.25) tips.push([tx, ty]);
  }
  // the arm along the leading edge: thick at the shoulder, a bulge on the forearm, thin to the hand; scaled
  nkPart(B, [{ w: { pts: [S, E, W], r: [9, 6, 7, 4.5] } }, { w: { pts: [W, [lerp(W[0], T[0], 0.5), lerp(W[1], T[1], 0.5) - 3], T], r: [4.5, 3, 1.2] } }],
    { mat: NK.scale, round: 5, dark, tex: (x, y) => nkScales(x, y, Math.atan2(T[1] - S[1], T[0] - S[0]), 3, 2.4, 0.22, 621) });
  nkTalon(B, W[0], W[1] - 2, o.thumb || [-0.5, -1], 9, dark, 2.4);          // the thumb claw
  // lightning crawling along the trailing edge, tip to tip
  if (o.bolts) { tips.sort((p, q) => p[0] - q[0]); for (let i = 0; i < tips.length - 1; i += 1 + (i % 2)) if (hash2(i, 9, 623) < 0.4 + ch * 0.5) { const [ax, ay] = tips[i], [bx2, by2] = tips[i + 1]; nkCrack(B, ax, ay, Math.atan2(by2 - ay, bx2 - ax), Math.hypot(bx2 - ax, by2 - ay) * 1.1, NK.storm, 0.75 * dark + 0.2, 31 + i); B.glows.push({ x: ax, y: ay, col: [170, 130, 255], r: 10, a: 0.25 * dark }); } }
  for (const [x, y] of tips.filter((q, i) => i % 3 === 0)) B.glows.push({ x, y, col: [150, 110, 255], r: 8, a: (0.12 + ch * 0.2) * dark });
}
// a leg: [shoulder or hip, elbow or knee, wrist or hock, foot]; radii through it; talons at the foot along dir
function nkLeg(B, P, r, o = {}) {
  const dark = o.dark || 1, foot = P[3];
  nkPart(B, [{ w: { pts: P.slice(0, 3), r } }, { w: { pts: [P[2], P[3]], r: [r[r.length - 1], r[r.length - 1] * 0.8] } }],
    { mat: NK.scale, round: 6, dark, under: !o.front, base: o.front ? 0.06 : 0, tex: (x, y, q) => nkScales(x, y, Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) + Math.PI / 2, 5, 3.6, 0.24, 631) });
  if (o.tuft) for (let k = 0; k < 5; k++) { const [ex, ey] = P[1], a = o.tuft + (k - 2) * 0.18, L = (12 + hash2(k, 1, 633) * 8) * NK_S; nkFeather(B, ex, ey, ex + Math.cos(a) * L, ey + Math.sin(a) * L, 2.6, NK.violet, { dark, lead: -1 }); }
  const d = o.claw || [-1, 0.15], toes = o.toes || [[-0.25, 0], [0.1, 0], [0.45, 0]];
  for (const [rot, , back] of toes) { const c = Math.cos(rot), s = Math.sin(rot); nkTalon(B, foot[0] + rot * 8 * NK_S, foot[1] - 1, [d[0] * c - d[1] * s, d[0] * s + d[1] * c], o.talon || 11, dark, o.tw || 3); }
  nkTalon(B, foot[0] + 5 * NK_S, foot[1] - 3 * NK_S, [-d[0], 0.6], 6, dark * 0.9, 2);          // the back toe
}
// her head. u along the beak, v down; H the middle of the skull, a the angle the beak points at, j the beak open
function nkHead(B, H, a, j, o = {}) {
  const f = [Math.cos(a), Math.sin(a)], dv = [Math.sin(a), -Math.cos(a)], K = NK_S * 1.4, pt = (u, v) => [H[0] + (f[0] * u + dv[0] * v) * K, H[1] + (f[1] * u + dv[1] * v) * K];
  const jaw = (u, v) => { const ja = j * 0.65, hu = 8, hv = 3, du = u - hu, dd = v - hv; return pt(hu + du * Math.cos(ja) - dd * Math.sin(ja), hv + du * Math.sin(ja) + dd * Math.cos(ja)); };
  // the horns, swept back off the skull: the far one first, darker
  nkPart(B, [{ w: { pts: [pt(-2, -7), pt(-14, -13), pt(-28, -17), pt(-40, -24)], r: [4.2, 3.4, 2.2, 0.6] } }], { mat: NK.horn, round: 2, dark: 0.7, tex: (x, y, q) => (Math.floor(q.s * 14) % 2 ? 0.08 : -0.06) });
  // the crest: violet feathers raked back off the head and down the neck's back
  for (let k = 0; k < 14; k++) { const [bx, by] = pt(-2 - k * 1.5, -9 + k * 1.6), ang = a + Math.PI - 0.3 + k * 0.07, L = (18 + hash2(k, 1, 641) * 12 - k * 0.4) * K; nkFeather(B, bx, by, bx + Math.cos(ang) * L, by + Math.sin(ang) * L, 3, NK.violet, { lead: 1 }); }
  // the lower beak (behind), the mouth's dark inside when open
  nkPart(B, [{ p: [jaw(8, 3), jaw(26, 3), jaw(30, 5), jaw(24, 7), jaw(10, 8)] }], { mat: NK.beak, round: 2, base: -0.05 });
  if (j > 0.25) { const M = [pt(10, 2), pt(28, 3), jaw(26, 4), jaw(10, 5)]; nkPart(B, [{ p: M }], { mat: NK.scale, round: 1, base: -0.3 }); }
  // the head: a feathered skull, a heavy brow, the cheek
  nkPart(B, [{ e: [...pt(-1, 0), 16, 13.5, a] }, { p: [pt(-8, -8), pt(8, -10), pt(16, -7), pt(18, 4), pt(6, 8), pt(-6, 7)] }], { mat: NK.feather, round: 6,
    tex: (x, y) => nkScales(x, y, a + Math.PI, 4, 3, 0.28, 643) });
  // the upper beak: big, hooked
  nkPart(B, [{ p: [pt(12, -8), pt(22, -8), pt(30, -5), pt(35, -1), pt(37, 4), pt(35, 9), pt(33, 10), pt(32, 7), pt(30, 4), pt(22, 3), pt(13, 3)] }],
    { mat: NK.beak, round: 4, base: 0.05, tex: (x, y, q) => (q.d < 1.2 ? 0 : 0) });
  B.next(); for (let u = 14; u < 30; u++) B.set(...pt(u, 3), NK.beak, 0.05);          // the beak's line
  B.next(); B.set(...pt(22, -3), NK.beak, 0.1); B.set(...pt(23, -3), NK.beak, 0.1);          // the nostril
  // the near horn, over the crest
  nkPart(B, [{ w: { pts: [pt(1, -8), pt(-14, -16), pt(-32, -21), pt(-48, -30)], r: [5, 4, 2.6, 0.6] } }], { mat: NK.horn, round: 2, base: 0.05, tex: (x, y, q) => (Math.floor(q.s * 16) % 2 ? 0.1 : -0.05) });
  // the face: paler grey round the eye and down the cheek, under a heavy dark brow
  nkPart(B, [{ p: [pt(3, -6), pt(14, -6), pt(15, 3), pt(8, 7), pt(0, 6), pt(-3, 1)] }], { mat: NK.beak, round: 3, base: -0.12, tex: (x, y) => nkScales(x, y, a + Math.PI, 3, 2.4, 0.22, 645) });
  // the brow over the eye, the gold eye
  B.next(); for (let u = 4; u <= 15; u++) B.set(...pt(u, -6 - (u > 10 ? (u - 10) * 0.2 : 0)), NK.feather, 0.03);
  const [ex, ey] = pt(10, -3); B.next(); B.set(ex, ey, NK.gold, 0.85); B.set(ex + f[0], ey + f[1], NK.gold, 0.55); B.set(ex - f[0], ey - f[1], NK.feather, 0.02);
  B.glows.push({ x: ex, y: ey, col: [255, 200, 60], r: 3, a: 0.35 });
  // the scar cracks over the face
  nkCrack(B, ...pt(6, -7), a - 1.3, 11, NK.scar, 0.55, 11); nkCrack(B, ...pt(13, -1), a - 1.7, 8, NK.scar, 0.5, 13); nkCrack(B, ...pt(-4, -4), a - 1.9, 12, NK.scar, 0.45, 17);
}

// ---------------------------------------------------------------- the poses
// Sprite space: x toward the party negative, y up negative, the ground at 0. x: where she stands on the stage.
const NEST_LOOK = {
  name: 'THE HUNTER, GROWN OLD (to the picture)',
  sub: 'Raptor head, hooked grey beak, gold eye, scar cracks; swept horns, violet crest; S neck, pale plated belly; slate scales; four legs, pale talons; huge torn wings with violet tips and lightning; violet tail fin.',
  poses: {
    idle: { x: 424, label: 'IDLE (crouched on the nest)',
      neck: [[-30, -112], [-58, -146], [-56, -178], [-38, -200], [-50, -220]], head: [-60, -226, 3.02, 0],
      chest: [-34, -100, 42, 46, 0.25], barrel: [20, -76, 56, 36, -0.22], haunch: [74, -62, 48, 48],
      legN: [[-40, -80], [-48, -44], [-70, -20], [-88, -2]], legF: [[-14, -82], [-16, -46], [-36, -18], [-52, -2]],
      hind: [[70, -62], [32, -30], [70, -12], [40, -2]], tailFront: 1,
      tail: [[110, -40], [150, -16], [136, -2], [80, 4], [20, 6]],
      wingN: [[16, -126], [10, -192], [54, -258], [196, -240]], lenN: [134, 104],
      wingF: [[0, -128], [-14, -190], [-6, -250], [36, -276]], lenF: [96, 74],
      spine: [[-14, -128], [34, -110], [92, -90], [132, -66]], charge: 0.15 },
    windup: { x: 432, label: 'WIND-UP (rearing, wings up)',
      neck: [[-8, -138], [-30, -172], [-22, -202], [-8, -224], [-24, -244]], head: [-32, -250, -2.55, 0.85], roar: 1,
      chest: [-12, -116, 40, 44, -0.25], barrel: [22, -82, 52, 32, -0.6], haunch: [68, -54, 40, 40],
      legN: [[-18, -108], [-46, -118], [-60, -140], [-78, -146]], legF: [[0, -112], [-24, -132], [-38, -152], [-52, -162]], claw: [-1, -0.6],
      hind: [[70, -62], [32, -30], [70, -12], [40, -2]],
      tail: [[106, -44], [146, -18], [132, -2], [76, 4], [20, 6]], tailFront: 1,
      wingN: [[14, -142], [8, -214], [40, -286], [104, -326]], lenN: [118, 96],
      wingF: [[30, -146], [16, -206], [0, -264], [14, -312]], lenF: [100, 80],
      spine: [[0, -142], [32, -116], [72, -88], [108, -66]], charge: 1 },
    strike: { x: 410, label: 'STRIKE (talons and beak land on him)',
      neck: [[-56, -78], [-90, -94], [-114, -88], [-132, -72], [-142, -58]], head: [-150, -54, 2.8, 1], roar: 1,
      chest: [-48, -62, 40, 40, 0.6], barrel: [-2, -62, 54, 32, 0.1], haunch: [62, -58, 40, 40],
      legN: [[-60, -54], [-98, -50], [-126, -26], [-144, -2]], legF: [[-28, -56], [-50, -34], [-56, -14], [-64, -2]],
      hind: [[64, -60], [84, -34], [110, -14], [100, -2]],
      tail: [[98, -66], [134, -90], [170, -102], [206, -98], [236, -82]],
      wingN: [[10, -100], [-10, -144], [30, -192], [134, -208]], angN: [1.7, 1.3], lenN: [114, 78],
      wingF: [[-10, -104], [-30, -146], [-6, -186], [52, -206]], angF: [1.6, 1.35], lenF: [76, 54],
      spine: [[-54, -92], [4, -98], [64, -94], [114, -86]], charge: 0.6, hit: [-150, -10] },
    air: { x: 426, label: 'AIRBORNE (downstroke)',
      neck: [[-40, -212], [-72, -230], [-88, -232], [-102, -228], [-116, -232]], head: [-124, -234, 3.05, 0.35],
      chest: [-36, -212, 36, 32, 0.6], barrel: [8, -216, 52, 28, 0.04], haunch: [62, -210, 34, 32],
      legN: [[-36, -204], [-62, -190], [-84, -178], [-104, -170]], legF: [[-20, -204], [-42, -192], [-64, -186], [-82, -180]],
      hind: [[62, -208], [46, -182], [76, -168], [56, -158]], hclaw: [-0.4, 1],
      tail: [[92, -212], [128, -206], [164, -196], [198, -194], [230, -202]],
      wingN: [[4, -232], [-12, -194], [-40, -152], [-116, -124]], angN: [0.95, 0.35], lenN: [116, 86],
      wingF: [[18, -238], [40, -286], [80, -314], [170, -322]], angF: [1.5, 1.0], lenF: [112, 84],
      spine: [[-24, -238], [26, -242], [76, -232], [116, -216]], charge: 0.4, air: 1, sideN: -1 },
  },
};

function nkTailDraw(B, P, ch) {
  // the tail: thick, scaled, violet tufts down its top, the violet fin
  const tC = nkCurve(P.tail);
  nkPart(B, [{ w: { pts: P.tail, r: [25, 18, 12, 8, 5] } }], { mat: NK.scale, round: 9, under: true, tex: (x, y, q) => nkScales(x, y, Math.atan2(P.tail[4][1] - P.tail[0][1], P.tail[4][0] - P.tail[0][0]), 7, 5, 0.3, 653) });
  for (const k of [2, 2.6, 3.2, 6, 6.6, 10]) { const c = tC[Math.floor(k / 14 * (tC.length - 1))], r = nkRad([25, 18, 12, 8, 5], c.s) * NK_S, up = c.tx > 0 ? [c.ty, -c.tx] : [-c.ty, c.tx], bx = c.x + up[0] * r * 0.8, by = c.y + up[1] * r * 0.8, ang = Math.atan2(c.ty, c.tx) - 0.3 - (k % 1) * 0.3, L = (16 + (1 - c.s) * 10) * NK_S;
    nkFeather(B, bx, by, bx + Math.cos(ang) * L, by + Math.sin(ang) * L, 2.6, NK.violet, { lead: -1 }); }
  const e = tC[tC.length - 1], ta = Math.atan2(e.ty, e.tx);
  for (let k = 0; k < 8; k++) { const ang = ta + (k - 3.5) * 0.17, L = (26 + Math.sin(Math.PI * k / 7) * 14) * NK_S; nkFeather(B, e.x - Math.cos(ta) * 6, e.y - Math.sin(ta) * 6, e.x + Math.cos(ang) * L, e.y + Math.sin(ang) * L, 4, NK.violet, { lead: k < 4 ? -1 : 1, tip: NK.storm, tipFrom: 0.88, tipK: 0.3 + ch * 0.3 }); }
  B.glows.push({ x: e.x + Math.cos(ta) * 20, y: e.y + Math.sin(ta) * 20, col: [150, 100, 255], r: 18, a: 0.2 });
}
function nkDraw(B, P) {
  const far = 0.55, ch = P.charge, scaleTex = ang => (x, y) => nkScales(x, y, ang, 9, 6, 0.32, 651);
  // far wing, far front leg (behind the body)
  nkWing(B, ...P.wingF, { side: P.sideF || 1, len: P.lenF, charge: ch, dark: far, bolts: ch > 0.5 });
  nkLeg(B, P.legF, [21, 15, 11, 9], { front: 1, dark: 0.75, claw: P.claw, tuft: Math.atan2(P.legF[1][1] - P.legF[0][1], P.legF[1][0] - P.legF[0][0]) + Math.PI - 0.4 });
  if (!P.tailFront) nkTailDraw(B, P, ch);
  // the body: barrel and haunch, scaled, violet cracks of the storm in it
  nkPart(B, [{ e: P.barrel }, { e: P.haunch }], { mat: NK.scale, round: 18, under: true, tex: scaleTex(-0.15) });
  nkCrack(B, P.haunch[0] - 10, P.haunch[1] - 20, 1.2, 26, NK.storm, 0.45 + ch * 0.3, 41); nkCrack(B, P.barrel[0] + 10, P.barrel[1] - 18, 1.6, 20, NK.storm, 0.4 + ch * 0.3, 43);
  // the hind leg, folded under the haunch
  nkLeg(B, P.hind, [22, 15, 9, 7], { claw: P.hclaw, talon: 12 });
  if (P.tailFront) nkTailDraw(B, P, ch);
  // violet tufts down the spine
  const sC = nkCurve(P.spine);
  for (const [c0, n] of [[0.04, 6], [0.3, 5], [0.62, 4], [0.9, 3]]) for (let k = 0; k < n; k++) {
    const c = sC[Math.floor(Math.min(1, c0 + k * 0.02) * (sC.length - 1))], ang = Math.atan2(c.ty, c.tx) - 0.32 - k * 0.08 - hash2(k, c0 * 9, 655) * 0.15, L = (20 + hash2(k, 2, 655) * 12 - c0 * 8) * NK_S;
    nkFeather(B, c.x - k * 2, c.y - 1, c.x - k * 2 + Math.cos(ang) * L, c.y - 1 + Math.sin(ang) * L, 3.6, NK.violet, { lead: -1, tip: k === 0 && ch > 0.3 ? NK.storm : null, tipFrom: 0.86, tipK: 0.4 }); }
  // the near wing, from the shoulder over the back
  nkWing(B, ...P.wingN, { side: P.sideN || 1, len: P.lenN, charge: ch, bolts: ch > 0.3 });
  // the neck and chest: slate scales on the back, the pale plated belly down the front, scar cracks across it
  const nC = nkCurve(P.neck);
  nkPart(B, [{ w: { pts: P.neck, r: [36, 27, 20, 17, 16] } }, { e: P.chest }], { mat: NK.scale, round: 14,
    tex: (x, y, q) => {
      const c = nC[Math.round(q.s * (nC.length - 1))] || nC[0], front = c.tx * (y - c.y) - c.ty * (x - c.x) < 0 ? 1 : -1;          // which side faces the party
      const sideF = q.side * (c.ty < 0 ? -1 : 1);
      const r = nkRad([36, 27, 20, 17, 16], q.s) * NK_S, toward = q.id === 0 ? ((x - c.x) * -0.86 + (y - c.y) * 0.5) / r : ((x - P.chest[0]) * -0.86 + (y - P.chest[1]) * 0.5) / (P.chest[2] * NK_S);
      if (toward > -0.05) return { mat: NK.belly, dt: nkPlates(q.s, 12, 0.36) + (sideF < -0.7 ? -0.12 : 0) };
      return nkScales(x, y, Math.atan2(c.ty, c.tx), 6, 4.4, 0.3, 657);
    } });
  // violet mane down the back of the neck
  for (let k = 0; k < 14; k++) { const c = nC[Math.floor((0.12 + k / 14 * 0.86) * (nC.length - 1))], r = nkRad([36, 27, 20, 17, 16], c.s) * NK_S, nr = -c.ty > 0 ? [-c.ty, c.tx] : [c.ty, -c.tx];
    const bx = c.x + nr[0] * r * 0.6, by = c.y + nr[1] * r * 0.6, down = Math.atan2(-c.ty, -c.tx), out = Math.atan2(nr[1], nr[0]), ang = down + (((out - down + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 0.4, L = (18 + hash2(k, 3, 659) * 10 + c.s * 6) * NK_S;
    nkFeather(B, bx, by, bx + Math.cos(ang) * L, by + Math.sin(ang) * L, 3.6, NK.violet, { lead: 1 }); }
  for (let k = 0; k < 4; k++) { const c = nC[Math.floor((0.1 + k * 0.22) * (nC.length - 1))]; nkCrack(B, c.x - 6, c.y + 2, 1.9 + k * 0.2, 14, NK.scar, 0.4, 71 + k); }
  // the head
  nkHead(B, [P.head[0], P.head[1]], P.head[2], P.head[3], { roar: P.roar });
  // the near front leg, a violet tuft at its elbow
  nkLeg(B, P.legN, [24, 17, 13, 12, 9], { front: 1, claw: P.claw, tuft: Math.atan2(P.legN[1][1] - P.legN[0][1], P.legN[1][0] - P.legN[0][0]) + Math.PI - 0.4, talon: 13, tw: 3.4 });
  if (P.hit) nkImpact(B, P.hit);
}
function nkImpact(B, [x, y]) {
  for (let k = 0; k < 8; k++) { const a = Math.PI + (k - 3.5) * 0.3, L = 10 + hash2(k, 1, 91) * 12; nkCrack(B, x, y, a, L, NK.storm, 0.6, 91 + k, false); }
  for (let k = 0; k < 6; k++) nkPart(B, [{ e: [x - 18 + k * 7, y - 3 - hash2(k, 5, 95) * 5, 4 + hash2(k, 6, 95) * 3, 3, 0] }], { mat: NK.dust, round: 2 });
  B.glows.push({ x, y: y - 8, col: [170, 140, 255], r: 30, a: 0.5 });
}

// the finished sprite: lit edges, the storm's rim on the right, dark lines where parts overlap, coloured outlines
function nkFinish(B, rim) {
  const { W, H, m, t, p } = B, img = new ImageData(W, H), D = img.data, at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : m[y * W + x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, mi = m[i], o = i * 4;
    if (mi < 0) {
      let best = -1, lit = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = at(x + dx, y + dy); if (q >= 0 && !NK_MAT[q].emit) { best = q; if (dx === 1 || dy === 1) lit = true; } }
      if (best >= 0) { const c = NK_MAT[best].ramp[lit && NK_MAT[best].ramp.length > 4 ? 1 : 0]; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; }
      continue;
    }
    const M = NK_MAT[mi], R = M.ramp; let tone = t[i];
    if (!M.emit) {
      if (at(x - 1, y - 1) < 0 || at(x, y - 1) < 0) tone += 0.14;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X;
        if (m[j] >= 0 && p[j] > p[i] && !NK_MAT[m[j]].emit) { tone = Math.min(tone, 0.05); break; }
      }
    }
    const k = clamp(Math.floor(tone * R.length + (bayer(x, y) - 0.5) * 0.5), 0, R.length - 1);
    let c = R[k];
    if (!M.emit && rim && at(x + 1, y) < 0 && (at(x + 1, y - 1) < 0 || at(x + 2, y) < 0)) c = c.map((v, q) => Math.round(v + (rim[q] - v) * 0.4));
    D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255;
  }
  return img;
}
function nkSprite(pose) {
  const B = new NkBuf(520, 360, 250, 320), P0 = NEST_LOOK.poses[pose], k = NK_S, pt = q => [q[0] * k, q[1] * k], P = Object.assign({}, P0);
  for (const n of ['neck', 'legN', 'legF', 'hind', 'tail', 'wingN', 'wingF', 'spine']) P[n] = P0[n].map(pt);
  for (const n of ['barrel', 'haunch', 'chest']) P[n] = [P0[n][0] * k, P0[n][1] * k, ...P0[n].slice(2)];
  P.head = [P0.head[0] * k, P0.head[1] * k, P0.head[2], P0.head[3]]; if (P0.hit) P.hit = pt(P0.hit);
  nkDraw(B, P);
  return { img: nkFinish(B, [140, 110, 230]), B, P };
}
