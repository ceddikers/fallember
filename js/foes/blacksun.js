'use strict';
// THE BLACK SUN (area 2's last boss; plan 25 section 3.3). Look A of the cooler set, the user's pick, 2026-12-12: a great serpent
// reared over the party, near-black, edges like blades, fire only where he is cracked open; behind his head a ring of fire
// with the swords of everyone he has killed for its rays. Moves: blacksun-moves.js; effects: blacksun-fx.js. Pose viewer: tools/blacksun.html
// Drawn in the party's own pixels, facing +x, shown mirrored.

// ---------------------------------------------------------------- paint (each shape filled pixel by pixel)
const dgP = L => L.map(PK), DG_FIRE = dgP(['#2a0806', '#6a1606', '#b8340a', '#ee6a14', '#ffa63a', '#ffdc7c', '#fff8dc']);
const DG_STEEL = dgP(['#15161d', '#2c2f3a', '#50566a', '#8a92a6', '#cdd4e0']), DG_BONE = dgP(['#3a2a22', '#6e5440', '#a88a68', '#dcc49a', '#fbf0d0']);
let DG_FLOOR = 1;          // (nothing of it goes through the floor; lower down the picture while he is round someone standing nearer: blkFloor)
const blkFloor = w => { DG_FLOOR = w && w.w && w.w.coil && w.w.gy > 0 ? w.w.gy + 8 : 1; };
const dgFire = h => DG_FIRE[clamp(Math.round(h * 6), 0, 6)];
const dgTone = (R, t) => R[clamp(Math.round(t), 0, R.length - 1)];
const dgPt = (x, y) => ({ x, y }), dgOn = (o, a, x, y) => { const c = Math.cos(a), s = Math.sin(a); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
const dgMixP = (A, B, k) => A.map((a, i) => a.map((v, j) => lerp(v, B[i][j], k)));
// how lit a surface turned (nx, ny) is, 0..1
const dgLit = (nx, ny) => { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return clamp((nx * PLX + ny * PLY + nz * PLZ + 0.25) / 1.25, 0, 1); };
// one part, pixel by pixel: inside(x, y) gives a packed colour or 0. A dark line is left where it crosses another part
let DG_C = new Uint32Array(4096);          // (the part being filled, kept from one to the next)
function dgFill(x0, y0, x1, y1, at, sep = PK('#080507'), J = null) {
  const [a, b, c, d] = prBox(x0 - 2, y0 - 2, x1 + 2, y1 + 2), w = c - a + 1, h = d - b + 1; if (w < 1 || h < 1) return; if (DG_C.length < w * h) DG_C = new Uint32Array(w * h * 2);
  const C = DG_C, SW = PR.SW, col = PR.col, id = PR.id, X0 = a + PR.ox, Y0 = b + PR.oy; prPart(); const cur = PR.cur;
  for (let y = 0, k = 0; y < h; y++) if (y + Y0 > DG_FLOOR) for (let x = 0; x < w; x++) C[k++] = 0; else for (let x = 0; x < w; x++) C[k++] = at(x + X0 + 0.5, y + Y0 + 0.5) || 0;
  for (let y = 0, k = 0; y < h; y++) for (let x = 0, i = (y + b) * SW + a; x < w; x++, k++, i++) {
    if (C[k]) { col[i] = C[k]; id[i] = cur; } else if (sep && col[i] && id[i] !== cur && ((x && C[k - 1]) || (x < w - 1 && C[k + 1]) || (y && C[k - w]) || (y < h - 1 && C[k + w])) && !(J && Math.hypot(x + X0 - J.x, y + Y0 - J.y) < J.r + 1)) col[i] = sep;
  }
}
// a smooth run of points through P ([x, y, r]), with the distance along it
function dgSpline(P, step = 1.5) {
  const O = []; let s = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n, q = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t);
      const p = { x: q(0), y: q(1), r: Math.max(0.6, q(2)) }, l = O[O.length - 1]; if (l) s += Math.hypot(p.x - l.x, p.y - l.y); p.s = s; O.push(p);
    }
  }
  return O;
}
// a round body along D (from dgSpline): paint(s along, v across -1..1, r, lit, x, y). v > 0 is the belly's side
function dgTube(D, paint) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of D) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r); }
  const X0 = Math.floor(x0) - 3, Y0 = Math.floor(y0) - 3, W = Math.ceil(x1) + 4 - X0, H = Math.ceil(y1) + 4 - Y0, N = W * H; if (!dgTube.d || dgTube.d.length < N) { dgTube.d = new Float32Array(N); dgTube.i = new Int16Array(N); dgTube.t = new Float32Array(N); }
  const Z = dgTube.d, I = dgTube.i, K = dgTube.t; Z.fill(1.0001, 0, N); I.fill(-1, 0, N);
  for (let i = 0; i < D.length - 1; i++) {
    const a = D[i], b = D[i + 1], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6, R = Math.max(a.r, b.r) + 1, xa = Math.max(0, Math.floor(Math.min(a.x, b.x) - R) - X0), xb = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x) + R) - X0), ya = Math.max(0, Math.floor(Math.min(a.y, b.y) - R) - Y0), yb = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y) + R) - Y0);
    const m = R - 0.8, ax = X0 + 0.5 - a.x, dr = b.r - a.r;
    for (let y = ya; y <= yb; y++) {          // (only along the stretch of the row it can reach)
      const Y = y + Y0 + 0.5 - a.y, Yd = Y * dy; let s0 = 0, s1 = 1; if (dy > 0.001 || dy < -0.001) { const p = (Y - m) / dy, q = (Y + m) / dy; s0 = Math.max(0, Math.min(p, q)); s1 = Math.min(1, Math.max(p, q)); if (s0 > s1) continue; }
      const e0 = dx * s0, e1 = dx * s1, xc = Math.max(xa, Math.floor(Math.min(e0, e1) - m - ax)), xd = Math.min(xb, Math.ceil(Math.max(e0, e1) + m - ax));
      for (let x = xc, k = y * W + xc; x <= xd; x++, k++) { const X = x + X0 + 0.5 - a.x; let t = (X * dx + Yd) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a.r + dr * t, ex = X - dx * t, ey = Y - dy * t, d = Math.sqrt(ex * ex + ey * ey) / r; if (d < Z[k]) { Z[k] = d; I[k] = i; K[k] = t; } }
    }
  }
  let li = -1, a = null, dx = 0, dy = 0, L = 1, dr = 0, ds = 0;
  dgFill(x0, y0, x1, y1, (x, y) => {
    const k = (Math.floor(y) - Y0) * W + Math.floor(x) - X0, i = k < 0 || k >= N ? -1 : I[k]; if (i < 0) return 0;
    if (i !== li) { li = i; a = D[i]; const b = D[i + 1]; dx = b.x - a.x; dy = b.y - a.y; L = Math.hypot(dx, dy) || 1; dr = b.r - a.r; ds = b.s - a.s; }
    const t = K[k], r = a.r + dr * t, ex = x - a.x - dx * t, ey = y - a.y - dy * t; return paint(a.s + ds * t, (ex * -dy + ey * dx) / L / r, r, dgLit(ex / r, ey / r), x, y);
  });
}
function dgEll(c, rx, ry, rot, paint) {
  const R = Math.max(rx, ry), co = Math.cos(rot), si = Math.sin(rot);
  dgFill(c.x - R, c.y - R, c.x + R, c.y + R, (x, y) => { const dx = x - c.x, dy = y - c.y, u = (dx * co + dy * si) / rx, v = (-dx * si + dy * co) / ry; return u * u + v * v <= 1 ? paint(u, v, dgLit(u * co - v * si, u * si + v * co), x, y) : 0; });
}
function dgPoly(pts, paint, round = 0.75) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cx = 0, cy = 0; for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); cx += p.x / pts.length; cy += p.y / pts.length; }
  // (where a row crosses the outline is worked out once for the row; how deep a dot is in, only if anybody asks)
  const n = pts.length, X = new Float64Array(n), deep = paint.length !== 2 && paint.length !== 3, hx = (x1 - x0) / 2 || 1, hy = (y1 - y0) / 2 || 1; let ry = NaN, nc = 0;
  dgFill(x0, y0, x1, y1, (x, y) => {
    if (y !== ry) { ry = y; nc = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > y) !== (b.y > y)) X[nc++] = (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x; } }
    let on = false; for (let k = 0; k < nc; k++) if (x < X[k]) on = !on; if (!on) return 0;
    let md = 1e18; if (deep) for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j], ex = b.x - a.x, ey = b.y - a.y; let t = ((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = x - a.x - ex * t, qy = y - a.y - ey * t, d = qx * qx + qy * qy; if (d < md) md = d; }
    return paint(x, y, dgLit(clamp((x - cx) / hx, -1, 1) * round, clamp((y - cy) / hy, -1, 1) * round), Math.sqrt(md));
  });
}
// a shape of straight lines softened into a curve through its corners
const dgRound = (pts, n = 5) => { const O = []; pts.forEach((b, i) => { const a = pts[(i + pts.length - 1) % pts.length], c = pts[(i + 1) % pts.length], d = pts[(i + 2) % pts.length]; for (let j = 0; j < n; j++) { const t = j / n, q = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); O.push({ x: q('x'), y: q('y') }); } }); return O; };

// overlapping scales: a (along) and b (across) in px; gives a change of tone: a dark edge, a lit lip
function dgScale(a, b, L, W, seed = 1) {
  const row = Math.floor(a / L), k = a / L - row, q = b / W + (row & 1) * 0.5, c = Math.floor(q), m = Math.abs(q - c - 0.5) * 2, e = 0.5 * m * m;
  const u = k - e; return (u < 0 ? -1.5 : u < 1.3 / L ? -1.7 : u < 2.6 / L ? 0.9 : 0) + (hash2(row, c, seed) - 0.5) * 0.45;
}
// one of the cold swords: from its hilt end at h along angle a (radians), len long; w its blade's half width. stuck: no point
function dgSword(h, a, len, w = 1.6, o = {}) {
  const at = (x, y) => dgOn(h, a, x, y), g = o.grip || 7, S = o.hot ? DG_FIRE.slice(2) : DG_STEEL, wrap = o.wrap || dgP(['#1e0f12', '#4a2024', '#7a3a34']);
  dgPoly([at(g, -w), at(len - w * 2.4, -w), at(len, 0), at(len - w * 2.4, w), at(g, w)], (x, y) => { const u = -(x - h.x) * Math.sin(a) + (y - h.y) * Math.cos(a), z = (x - h.x) * Math.cos(a) + (y - h.y) * Math.sin(a), n = hash2(Math.floor(z / 3), 3, o.seed || 1); return Math.abs(u) < 0.6 && w > 1.8 ? S[1] : u < 0 ? S[n < 0.25 ? 3 : 4] : S[n < 0.3 ? 1 : 2]; });
  prPart(); prCap(at(0, 0), at(g, 0), 0.9, 0.9, { d: wrap[0], m: wrap[1], l: wrap[2], h: wrap[2], sep: wrap[0] });
  prPart(); prCap(at(g, -w - (o.gd || 2.4)), at(g, w + (o.gd || 2.4)), 0.9, 0.9, { d: DG_BONE[0], m: DG_BONE[1], l: DG_BONE[2], h: DG_BONE[3], sep: DG_BONE[0] }); prDot(at(-0.6, 0), DG_BONE[3]);
}
// a horn or claw: a tube that tapers to a point, ringed
function dgHorn(P, R, ring = 3) { const D = dgSpline(P, 1), T = D[D.length - 1].s; dgTube(D, (s, v, r, l) => dgTone(R, l * (R.length - 1) + (s % ring < 1 && s < T * 0.75 ? -1.4 : 0) + (s > T * 0.8 ? 0.6 : 0))); }

const DH = {
  hide: dgP(['#040407', '#07080c', '#0b0d13', '#12151d', '#1d2230', '#343c52', '#7683a4']), far: dgP(['#030305', '#050609', '#08090d', '#0c0e14', '#13161f', '#1d2230', '#2f384e']),
  horn: dgP(['#08080b', '#14151b', '#262931', '#454a56', '#7d8494', '#c8d0de']), mem: dgP(['#060508', '#0b090e', '#130e14', '#1e141a', '#321c1e']),
  claw: dgP(['#1a1c24', '#4a5060', '#98a2b4', '#e8eef8']),
};
const DH_COLD = dgP(['#0a0b11', '#1c202b', '#3c4456', '#78849c', '#d4deee']), DH_WRAP = dgP(['#08070a', '#16141a', '#2c2830']);
// near-black: the light only catches at the very edge of a form, so the shape reads and the rest stays dark
const dhTone = (R, l, add = 0) => dgTone(R, Math.pow(clamp(l, 0, 1), 2.1) * (R.length - 0.6) + 0.5 + add);
function dhHide(o = {}) {
  const R = o.far ? DH.far : DH.hide, L = o.L || 8, W = o.W || 7, vb = o.vb == null ? 0.42 : o.vb, Lp = o.Lp || 9, heat = o.heat || (() => 0);
  return (s, v, r, l, x, y) => {
    if (v > vb && !o.bare) {          // (the belly: black plates, fire in the seams and spilling a pixel onto their lips)
      const k = s / Lp - 0.7 * v * v, f = (k - Math.floor(k)) * Lp, h = heat(s, v);
      if (f < 1.5) return h > 0.1 ? dgFire(h * (1.1 - 0.3 * Math.abs(v - 0.65))) : R[0]; if (f < 2.6 && h > 0.5) return dgFire(h * 0.45);
      return dhTone(R, l * 0.9, f > Lp - 1.4 ? 1.6 : 0.4);
    }
    const sc = dgScale(s, Math.asin(clamp(v, -1, 1)) * r, L, W, o.seed || 1); return dhTone(R, l, l > 0.42 ? sc * 0.8 : sc > 0.5 ? 0.7 : 0);
  };
}
const dhTube = (P, o) => dgTube(Array.isArray(P[0]) ? dgSpline(P) : P, dhHide(o));
// a flat blade of horn or bone: root a (half width w) to point b, bent by k px; a hard light along its upper edge
function dhSpike(a, b, w, R = DH.horn, k = 0) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = ny > 0 ? -1 : 1, m = { x: (a.x + b.x) / 2 + nx * k, y: (a.y + b.y) / 2 + ny * k };
  const pt = (q, e) => dgPt(q.x + nx * e, q.y + ny * e);
  dgPoly(dgRound([pt(a, -w), pt(m, -w * 0.72), b, pt(m, w * 0.72), pt(a, w)], 4).filter((q, i) => true), (x, y) => { const u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (L * L), 0, 1), c = 4 * u * (1 - u) * k, e = ((x - a.x) * nx + (y - a.y) * ny - c) * up, ww = w * (u < 0.5 ? 1 - 0.56 * u : 1.44 * (1 - u)) + 0.4; return e > ww * 0.35 ? R[u > 0.3 ? R.length - 1 : R.length - 2] : e > -ww * 0.2 ? R[2] : R[1]; });
}
// blades down his back, leaning toward the tail. D a spline, i0..i1 in fractions of it
function dhSpines(D, f0, f1, n, len, w = 3, side = 1) {
  const N = D.length - 1; for (let i = 0; i < n; i++) { const f = lerp(f0, f1, n > 1 ? i / (n - 1) : 0), k = clamp(Math.round(f * N), 1, N - 1), q = D[k], a = D[k - 1], b = D[k + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / L, ty = (b.y - a.y) / L, nx = ty * side, ny = -tx * side, l = len * (0.75 + 0.25 * ((i * 7) % 3)) * Math.sin(Math.PI * clamp(0.18 + 0.7 * i / n, 0, 1));
    dhSpike(dgPt(q.x + nx * (q.r - 2), q.y + ny * (q.r - 2)), dgPt(q.x + nx * (q.r + l * 0.75) - tx * l, q.y + ny * (q.r + l * 0.75) - ty * l), w, DH.horn, 0); }
}
function dhClaws(c, a0, a1, n, len, w = 1.7) { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5), m = dgOn(c, a, len * 0.55, -len * 0.14); dgHorn([[c.x, c.y, w], [m.x, m.y, w * 0.8], [c.x + Math.cos(a + 0.35) * len, c.y + Math.sin(a + 0.35) * len, 0.5]], DH.claw, 99); } }
// HIS HEAD: a black wedge. z size; jaw degrees open; heat 0..1
function dhHead(H, a, z, jaw, t, o = {}) {
  const at = (x, y) => dgOn(H, a, x * z, y * z), ja = a + jaw * D2R, J0 = at(-3, 7), jt = (x, y) => dgOn(J0, ja, (x + 3) * z, (y - 7) * z), R = DH.hide, heat = o.heat == null ? 0.8 : o.heat, open = jaw > 8;
  const horn = (P, far) => dgHorn(P.map(([x, y, w]) => { const q = at(x, y); return [q.x, q.y, w * z]; }), far ? DH.horn.slice(0, 4) : DH.horn, 4.2);
  // the far horns, then the fire in his mouth, then the lower jaw
  horn([[-2, -10, 3.6], [-18, -21, 3.2], [-38, -25, 2.3], [-60, -37, 0.6]], true); horn([[-8, -3, 2.4], [-25, -9, 1.8], [-42, -12, 0.5]], true);
  if (open) dgPoly([at(-4, 3), at(30, 2.5), jt(29, 6), jt(0, 12)], (x, y) => { const k = Math.hypot(x - at(0, 6).x, y - at(0, 6).y) / z; return DG_FIRE[k < 13 ? 6 : k < 20 ? 5 : k < 25 ? 4 : 2]; });
  dgPoly([jt(-9, 5), jt(8, 7), jt(24, 5.4), jt(33, 4), jt(36, 5.6), jt(29, 9), jt(15, 12.4), jt(6, 16.5), jt(4, 13), jt(-8, 14)], (x, y, l, d) => { const v = -(x - H.x) * Math.sin(ja) + (y - H.y) * Math.cos(ja); return d < 1.1 && v < 9 * z ? R[5] : dhTone(R, l, d < 1.2 ? -0.6 : 0.5); });
  if (open) for (const [x, l] of [[31, 6], [24, 3.4], [18, 3]]) { const q = jt(x, 5), e = jt(x - 1, 5 - l); dhSpike(q, e, 1.3 * z, DH.claw); }
  // the skull, in planes: brow, muzzle, cheek
  const P = [at(-12, 8), at(-15, -1), at(-11, -9), at(0, -13), at(9, -11), at(16, -6.4), at(29, -5.4), at(37, -4), at(42, 2.6), at(36, 2), at(30, 4), at(18, 4.4), at(9, 6), at(2, 12), at(-4, 9)];
  dgPoly(P, (x, y, l, d) => {
    const u = ((x - H.x) * Math.cos(a) + (y - H.y) * Math.sin(a)) / z, v = (-(x - H.x) * Math.sin(a) + (y - H.y) * Math.cos(a)) / z, top = u < 9 ? -12.5 + Math.abs(u - 2) * 0.22 : u < 16 ? -11 + (u - 9) * 0.65 : -6.4 + (u - 16) * 0.1;
    if (v - top < 1.5) return R[u > 14 && u < 34 ? 6 : 5];                                  // (the hard light down his brow and nose)
    if (Math.abs(v - (1.4 + (14 - u) * 0.1)) < 0.6 && u > 14 && u < 33) return R[4];         // (the lip of the muzzle)
    if (u < 8 && Math.abs(v - (-1 + (8 - u) * 0.55)) < 0.62) return R[5];                     // (the edge of the cheek plate)
    return dgTone(R, v < -4 ? 3 - (v + 12) * 0.12 : u > 14 ? 2 : v > 4 ? 1 : 1.6);
  });
  if (!open) { for (let x = 33; x > 6; x -= 0.5) { const q = at(x, 4.6 + (x < 14 ? (14 - x) * 0.22 : 0)); prDot(q, dgFire(heat * (0.55 + 0.35 * Math.sin(x * 0.7 - t * 4)))); } }          // (a seam of fire between his teeth)
  for (const [x, l, w] of open ? [[36, 8, 1.5], [29, 4, 1.2], [23, 3.4, 1.1], [17, 3, 1]] : [[35, 6, 1.4], [28, 3.4, 1.1]]) dhSpike(at(x, 2.6), at(x - 1.4, 2.6 + l), w * z, DH.claw);
  prDot(at(37, -1.6), dgFire(heat * 0.7)); prDot(at(36, -1.4), R[0]);
  // the eye: a slit, white hot, its light trailing back off him
  const ey = o.eye == null ? 1 : o.eye; if (ey > 0.3) for (let i = 0; i < 9; i++) { const q = at(4 - i * 1.6, -4.6 - i * 0.7 - Math.sin(t * 6 - i * 0.8) * 0.5 * i * 0.3); prDot(q, DG_FIRE[clamp(5 - Math.floor(i / 2), 1, 5)]); if (i < 4) prDot(dgPt(q.x, q.y + 1), DG_FIRE[clamp(3 - Math.floor(i / 2), 1, 5)]); }
  if (ey > 0.3) dgPoly([at(4, -2 - 3.6 * ey), at(14, -1.6), at(11, -0.8), at(5, -2)], (x, y, l, d) => d > 0.8 ? DG_FIRE[6] : DG_FIRE[5]); else prLine(at(4, -3.4), at(13, -1.4), DH.hide[0]);
  // cheek blades, and the near horns: long, and swept right back
  dhSpike(at(-6, 8), at(-21, 15), 2.4 * z); dhSpike(at(-9, 3), at(-27, 6), 2.7 * z);
  horn([[-9, -5, 2.9], [-26, -10, 2.2], [-45, -11, 0.6]]); horn([[-4, -10, 4.6], [-20, -19, 4], [-42, -21, 2.9], [-66, -33, 0.7]]);
}

// ---------------------------------------------------------------- the skeleton
// Pose channels (BLK_BASE), angles in degrees; a positive bend leans him toward the party:
//   adv        0..1 from his place to the one he strikes from
//   x, y       his whole body moved (y up is negative: in the air)
//   a, b, c    the bend of his chest, of the S above it, of his neck. Each carries everything past it
//   look, jaw  his head on top of that, and how far his mouth is open
//   tA, tC     his tail raised (+), its end curled
//   swim       0..1 a wave runs down the whole of him (walked: how far he has come, which drives it)
//   nS nE nC   the near arm: shoulder, elbow, claws spread (0..1); fS fE fC the far one
//   heat       the fire in his seams (1 as he stands); climb 0..1 with glow 0..1: a bright place that climbs to his mouth
//   eye        0..1 open
// the ring of swords (it hangs behind his head):
//   rx, ry     moved from its place; rr its size; rs turned; rh its fire
//   rf, ra     0..1 every sword turned to point along ra (degrees, 0 toward the party) instead of outward
//   rk         0..1 the ring brought round in front of his mouth, seen edge on, to breathe through
//   gone       how many of the seven swords are away
const BLK_BASE = { adv: 0, bk: 0, fl: 1, tilt: 0, x: 0, y: 0, a: 0, b: 0, c: 0, look: 0, jaw: 0, tA: 0, tC: 0, swim: 0, walked: 0, nS: 0, nE: 0, nC: 0, fS: 0, fE: 0, fC: 0,
  heat: 1, climb: 0, glow: 0, eye: 1, rx: 0, ry: 0, rr: 1, rs: 0, rh: 1, rf: 0, ra: 0, rk: 0, gone: 0, beat: 0, tick: 0, face: 0 };
const blkPose = o => Object.assign({}, BLK_BASE, o);
// his spine as he stands: tail tip to skull [x, y, how thick]
const BLK_S = [[-112, -34, 1.2], [-98, -16, 3.5], [-74, -8, 6.5], [-46, -10, 9.5], [-20, -16, 12.5], [4, -30, 14.5], [14, -54, 15], [4, -80, 13.5], [-14, -100, 11.5], [-18, -120, 10], [-4, -134, 9], [10, -136, 8.5]], BLK_R = 4;
const BLK_SEG = BLK_S.slice(0, -1).map((p, i) => { const q = BLK_S[i + 1], [a, b] = i < BLK_R ? [q, p] : [p, q]; return { l: Math.hypot(b[0] - a[0], b[1] - a[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; });
const BLK_W = { 4: ['a', 0.6], 5: ['a', 0.4], 6: ['b', 0.35], 7: ['b', 0.35], 8: ['b', 0.3], 9: ['c', 0.5], 10: ['c', 0.5] };
// the seven swords: where each sits round the ring (degrees), how long, how wide
const BLK_SW = [[-63, 37, 2.3], [-34, 46, 2.5], [-5, 54, 3], [24, 46, 2.5], [52, 38, 2.3], [81, 43, 2.3], [109, 33, 2.1]].map(([a, l, w]) => ({ a: a - 130, l, w }));
const BLK_ORDER = [4, 1, 5, 0, 3, 6, 2];          // (the order they leave it: the great one at the top goes last)
function blkJoints(p) {
  const t = p.beat || 0, P = [], R = [BLK_S[BLK_R][0] + p.x, BLK_S[BLK_R][1] + p.y], sw = p.swim || 0, ph = (p.walked || 0) * 0.075 + t * 2.2 * sw;
  const wave = i => (Math.sin(t * 1.25 - i * 0.55) * 1.7 + sw * 15 * Math.sin(ph - i * 0.85)) * D2R; P[BLK_R] = [R[0], R[1] - sw * 2, BLK_S[BLK_R][2]];
  let cum = 0; for (let i = BLK_R; i < BLK_S.length - 1; i++) { const W = BLK_W[i], S = BLK_SEG[i]; cum += p[W[0]] * W[1] * D2R; const an = S.a + cum + wave(i); P[i + 1] = [P[i][0] + Math.cos(an) * S.l, P[i][1] + Math.sin(an) * S.l, BLK_S[i + 1][2]]; }
  let ct = 0; for (let i = BLK_R - 1; i >= 0; i--) { const k = BLK_R - 1 - i, S = BLK_SEG[i]; ct += (p.tA * [0.45, 0.3, 0.15, 0.1][k] + p.tC * [0, 0.2, 0.35, 0.45][k]) * D2R; const an = S.a + ct - wave(i) * (0.8 + 0.5 * k); P[i] = [P[i + 1][0] + Math.cos(an) * S.l, P[i + 1][1] + Math.sin(an) * S.l, BLK_S[i][2]]; }
  // (the floor: what would go under it lies along it instead)
  for (let i = 0; i < P.length; i++) P[i][1] = Math.min(P[i][1], 1.5 - P[i][2]);
  const W = p.way && p.way.k > 0 ? p.way : null, wk = W ? W.k : 0; let turn = 0;
  if (W) { for (let i = 0; i < P.length; i++) { P[i][0] = lerp(P[i][0], W.P[i][0], wk); P[i][1] = lerp(P[i][1], W.P[i][1], wk); } turn = Math.atan2(W.P[7][1] - W.P[5][1], W.P[7][0] - W.P[5][0]) + Math.PI / 2; turn = Math.atan2(Math.sin(turn), Math.cos(turn)) * wk; }
  const n = P.length - 1, H = dgPt(P[n][0] + (W ? Math.cos(W.ha) : 1) * 4, P[n][1] + (W ? Math.sin(W.ha) * 4 * wk : 0)); let ha = (20.5 + (p.a + p.b + p.c) * 0.3 + p.look + Math.sin(t * 1.25 - 5) * 1.1) * D2R; const jaw = Math.max(0, p.jaw);
  if (W) { const z = W.ha + (p.look + jaw * -0.25) * D2R, d = Math.atan2(Math.sin(z - ha), Math.cos(z - ha)); ha += d * wk; }
  const arm = (o, S, E, s, e) => { const k = (p.a * 0.8 + p.b * 0.15) * D2R * (1 - wk) + turn, a1 = S + s * D2R + k, a2 = E + (s + e) * D2R + k * 0.6, el = dgPt(o.x + Math.cos(a1) * 25, o.y + Math.sin(a1) * 25), hd = dgPt(el.x + Math.cos(a2) * 23, el.y + Math.sin(a2) * 23); if (hd.y > -3) hd.y = -3; if (el.y > -4) el.y = -4; if (W && W.floor != null) { hd.y = Math.min(hd.y, W.floor); el.y = Math.min(el.y, W.floor); } return { s: o, e: el, h: hd, a: Math.atan2(hd.y - el.y, hd.x - el.x) }; };
  const C = P[6], cn = { x: (P[5][0] + C[0]) / 2, y: (P[5][1] + C[1]) / 2 };
  const mouth = dgOn(H, ha + jaw * 0.45 * D2R, 31, 5), B = P[8], k = p.rk || 0, hx = (B[0] + P[BLK_R][0] + 6) / 2 + p.rx, hy = (B[1] - 12 + P[BLK_R][1] - 96) / 2 + p.ry, f = dgOn(mouth, ha + jaw * 0.45 * D2R, 26, 0);
  return { P, H, ha, jaw, mouth, md: ha + jaw * 0.45 * D2R, near: arm(dgPt(cn.x + 5, cn.y - 5), 1.1, 0.14, p.nS, p.nE), far: arm(dgPt(C[0] + 5, C[1] - 4), 0.75, -0.1, p.fS, p.fE), heart: dgPt(C[0], C[1]),
    ring: blkRingAt(p, W, { x: lerp(hx, f.x, k), y: lerp(hy, f.y, k) - Math.sin(Math.PI * k) * 16, r: 38 * p.rr * lerp(1, 0.62, k) + Math.sin(t * 1.25) * 1.1, k, a: ha }), way: W };
}
// the ring while he swims: round his neck, so he goes through it; or, closed into a circle, round the whole of him
function blkRingAt(p, W, R) {
  if (!W) return R; const k = W.k, q = W.P[9], r0 = W.P[8], r1 = W.P[10], a = Math.atan2(r1[1] - r0[1], r1[0] - r0[0]), sn = W.sun || 0;
  const N = { x: q[0], y: q[1], r: 27 * p.rr, k: 1, a, neck: k > 0.5 && sn < 0.5 }, d = Math.atan2(Math.sin(N.a - R.a), Math.cos(N.a - R.a));
  const o = { x: lerp(R.x, N.x, k), y: lerp(R.y, N.y, k), r: lerp(R.r, N.r, k), k: lerp(R.k, 1, k), a: R.a + d * k, neck: N.neck }; if (!sn) return o;
  return { x: lerp(o.x, W.cx, sn), y: lerp(o.y, W.cy, sn), r: lerp(o.r, W.sr || 67 * p.rr, sn), k: o.k * (1 - sn), a: o.a, neck: o.neck };
}
// sword i of the seven, as it hangs: its hilt end, its angle, how long
function blkSword(J, p, i) {
  const R = J.ring, S = BLK_SW[i], t = p.beat || 0, a0 = (lerp(S.a, -141 + i * 51.4, R.k) + p.rs) * D2R + Math.sin(t * 0.9 + i * 1.7) * 0.025 + Math.sin(t * 1.25 - 1) * 0.02, sq = lerp(1, 0.34, R.k), out = R.r + 4 + Math.sin(t * 1.6 + i * 2.1) * 1.2;
  const o = { x: Math.cos(a0) * out * sq, y: Math.sin(a0) * out }, w = dgOn(dgPt(R.x, R.y), R.a * R.k, o.x, o.y), n = Math.atan2(o.y, o.x) + R.a * R.k; let d = (p.ra || 0) * D2R - n; d = Math.atan2(Math.sin(d), Math.cos(d));
  const an = n + d * clamp(p.rf || 0, 0, 1), piv = dgOn(w, n, S.l * 0.42, 0), g = dgOn(piv, an, -S.l * 0.42, 0); return { x: lerp(w.x, g.x, clamp(p.rf * 1.2, 0, 1)), y: lerp(w.y, g.y, clamp(p.rf * 1.2, 0, 1)), a: an, l: S.l, w: S.w };
}
// a place on him as he stands on the stage: px from his feet, toward the party is +x
const blkAt = (p, pick) => { const q = pick(blkJoints(p)); return { x: q.x, y: q.y }; };

// ---------------------------------------------------------------- drawing him
function blkRing(J, p, half) {          // half: 0 all of it, 1 its far side, 2 its near side (when it stands before his mouth)
  const R = J.ring, t = p.beat || 0, sq = lerp(1, 0.34, R.k), rr = R.r, h = p.rh, co = Math.cos(-R.a * R.k), si = Math.sin(-R.a * R.k); if (rr < 3 || h <= 0.02) return;
  dgFill(R.x - rr - 9, R.y - rr - 9, R.x + rr + 9, R.y + rr + 9, (x, y) => {
    const X = x - R.x, Y = y - R.y, u = (X * co - Y * si) / sq, v = X * si + Y * co; if (half === 1 && u > 0 || half === 2 && u <= 0) return 0;
    const d = Math.hypot(u, v), e = Math.abs(d - rr); if (e > 9) return 0; const c = u / (d || 1), s = v / (d || 1), w = (1.2 + 2.7 * Math.pow(bzNoise(c * 2.6 + 20, s * 2.6 + 20 + t * 1.5, 3), 2)) * (0.55 + 0.45 * h) + (h > 1 ? (h - 1) * 3.2 : 0), k = e * lerp(1, sq, R.k * Math.abs(c));
    return k < w * 0.5 ? DG_FIRE[6] : k < w * 0.8 ? DG_FIRE[5] : k < w ? DG_FIRE[4] : k < w + 1 ? DG_FIRE[2] : 0;
  }, 0); prNoRim();
}
function blkSwords(J, p) {
  const away = Math.round(p.gone || 0), hot = p.rh > 1.15;
  for (let i = 0; i < 7; i++) { if (BLK_ORDER.indexOf(i) < away) continue; const q = blkSword(J, p, i); dgSword(q, q.a, q.l, q.w, { seed: i + 4, grip: 8, gd: 3.2 + (i === 2 ? 1.4 : 0), wrap: DH_WRAP }); if (hot) { const z = dgOn(q, q.a, 10, 0); prLine(z, dgOn(q, q.a, 10 + (q.l - 14) * clamp(p.rh - 1.15, 0, 1), 0), DG_FIRE[5]); } }
}
function blkArm(A, spread, far, up) {
  const R = far ? DH.far : DH.hide; dhTube([[A.s.x, A.s.y, 7.4], [lerp(A.s.x, A.e.x, 0.55), lerp(A.s.y, A.e.y, 0.55), 6.2], [A.e.x, A.e.y, 4.4], [lerp(A.e.x, A.h.x, 0.35), lerp(A.e.y, A.h.y, 0.35), 5], [A.h.x, A.h.y, 2.9]], { bare: true, far, L: 6, W: 5.5 });
  const b = dgOn(A.e, A.a, -2, 2); dhSpike(b, dgOn(A.e, A.a, -15, 6), 2.6, far ? DH.horn.slice(0, 4).concat(DH.horn[3]) : DH.horn);
  for (const k of [0.32, 0.62]) { const q = dgPt(lerp(A.e.x, A.h.x, k), lerp(A.e.y, A.h.y, k)), o = dgOn(q, A.a, 0, 3); dhSpike(o, dgOn(o, A.a, -7, 4), 1.5, far ? DH.horn.slice(0, 4).concat(DH.horn[3]) : DH.horn); }          // (blades down the back of the forearm)
  dgEll(A.h, 4, 3.4, A.a, (u, v, l) => dhTone(R, l, 0.7)); dhClaws(dgOn(A.h, A.a, 2, 0), A.a - 0.25 - spread * 0.75, A.a + 0.65 + spread * 0.45, 4, 10 + spread * 3, 1.7);
}
function blkDraw(p, st, q = {}) {
  const X = Math.round(p.x), Y = Math.min(0, Math.round(p.y)), J = blkJoints(p), t = p.beat || 0; blkFloor(J.way);
  if (J.way) { let x0 = -165, y0 = -238 + Y, x1 = 190, y1 = 14; if (J.way.k > 0.98) { x0 = y0 = 1e9; x1 = y1 = -1e9; for (const [x, y] of J.way.D) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const R = J.ring.r + 58; x0 = Math.min(x0 - 34, J.ring.x - R); x1 = Math.max(x1 + 34, J.ring.x + R); y0 = Math.min(y0 - 34, J.ring.y - R); y1 = Math.min(84, Math.max(y1 + 30, J.ring.y + R)); y0 = Math.max(y0, y1 - PR.SH + 2, -332);          /* (2026-12-23: 84, it was 40: the one in front stands lower than that, and his coils were cut off flat above them) */ x0 = Math.max(x0, -232); if (y1 <= y0) y1 = y0 + 2; if (x1 <= x0) x1 = x0 + 2; } prBegin(x0, y0, x1, y1); } else prBegin(-165 + X, -238 + Y, 190 + X, 14);
  const D = dgSpline(J.way && J.way.k > 0.98 ? J.way.D : J.P, 2), n = D.length - 1, T = D[n].s, inF = J.ring.k > 0.5;
  // his heart: the one place all the fire comes from, in the deep of his chest (where he can be hurt)
  let hs = 0, hd = 1e9; for (const q of D) { const d = Math.hypot(q.x - J.heart.x, q.y - J.heart.y); if (d < hd) { hd = d; hs = q.s; } }
  const bt = t * 1.15 % 1, beat = Math.max(Math.exp(-Math.pow((bt - 0.12) / 0.07, 2)), 0.7 * Math.exp(-Math.pow((bt - 0.34) / 0.08, 2))), cs = lerp(hs, T, clamp(p.climb, 0, 1));
  const heat = s => clamp(p.heat, 0, 2) * (0.46 + 0.1 * Math.sin(s / 17 - t * 3.2) + 0.34 * Math.exp(-Math.pow((s - hs) / 26, 2)) * (0.75 + 0.35 * beat)) + (p.glow || 0) * 0.85 * Math.exp(-Math.pow((s - cs) / 20, 2));
  if (J.way && J.way.sun > 0.02) blkDisc(J, t);
  if (!inF) { blkRing(J, p, 0); blkSwords(J, p); } else if (J.ring.neck) { blkRing(J, p, 1); blkSwords(J, p); }
  blkArm(J.far, p.fC, true);
  // the blade on the end of his tail, the blades down his back, the long ones at his shoulders
  { const a = D[0], b = D[Math.min(n, 7)], an = Math.atan2(a.y - b.y, a.x - b.x), o = dgOn(a, an, -3, 0); dhSpike(o, dgOn(a, an, 25, -5), 4.6, DH.horn, 4); dhSpike(dgOn(a, an, -5, 1), dgOn(a, an, 7, 9), 2.4); dhSpike(dgOn(a, an, -5, -1), dgOn(a, an, 5, -9), 2.2); }
  dhSpines(D, 0.07, 0.5, 11, 15, 3); dhSpines(D, 0.53, 0.72, 4, 24, 3.6); dhSpines(D, 0.75, 0.93, 5, 14, 2.8);
  dhTube(D, { heat, vb: 0.36, Lp: 8 });
  // (the heart itself: a cracked plate, white behind it)
  { let k = 0; for (let i = 0; i <= n; i++) if (Math.abs(D[i].s - hs) < Math.abs(D[k].s - hs)) k = i; const a = D[Math.max(0, k - 2)], b = D[Math.min(n, k + 2)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, o = dgPt(D[k].x + nx * D[k].r * 0.55, D[k].y + ny * D[k].r * 0.55), an = Math.atan2(b.y - a.y, b.x - a.x), h = clamp(p.heat, 0, 2) * (0.72 + 0.3 * beat) + p.glow * 0.2;
    dgEll(o, 8.5, 4.6, an, (u, v, l, x, y) => { const r = Math.hypot(u, v), c = Math.abs(u) * 0.75 + Math.abs(v) * 1.5; return r > 0.86 ? DH.hide[1] : c > 0.94 ? DH.hide[v < 0 ? 5 : 3] : dgFire(h * (1.3 - c * 0.75)); }); }          // (a slit, like a second eye)
  blkArm(J.near, p.nC, false);
  if (inF && J.ring.neck) blkRing(J, p, 2); else if (inF) { blkRing(J, p, 1); blkSwords(J, p); }
  dhHead(J.H, J.ha, 0.96, J.jaw, t, { heat: clamp(p.heat * 0.8 + p.glow * 0.6 * clamp(p.climb * 2 - 1, 0, 1), 0, 1.1), eye: p.eye });
  if (inF && !J.ring.neck) blkRing(J, p, 2);
  sprKeep(st, true, q.tint, '#ffc890'); blkFloor(null); return st;
}

// ---------------------------------------------------------------- his poses
const BLK_POSES = {
  idle: blkPose({}), home: blkPose({}),
  down: blkPose({ a: 34, b: 112, c: -18, look: -44, jaw: 10, nS: 30, nE: -20, fS: 10, tA: -4, heat: 0.22, eye: 0, rr: 0.55, rh: 0, rx: 40, ry: 70, gone: 7 }),
};
ART.blackSun = {
  rest: 'idle', hz: 60, mirror: true, poses: BLK_POSES, mass: 4, stride: 0, noSwing: true, hitY: 62, hitX: 10, front: 34, wide: 96, tall: 168, tagUp: 172, camTall: 205, face: { x: 27, y: -138, size: 44 },
  draw: blkDraw, shoulder: p => blkAt(p, J => J.near.s), edge: p => { const J = blkJoints(p); return [J.H, J.mouth]; },
  hurt: h => (h.down ? { y: 0, a: 14, b: 46, c: 24, look: 12, jaw: 20, tA: -8, nS: -20, fS: -30, rx: -14, ry: 10, rr: 0.9 }
    : { a: -16, b: -26, c: -20, look: -26, jaw: 26, tA: 12, tC: 14, nS: -34, nE: -26, nC: 1, fS: -30, fE: -20, fC: 1, rx: -10, ry: -5, rs: -14, rh: 1.3, heat: 1.2 }),
  // Standing by (a loop of 20 s): the wave of his breath runs from his tail to his head and the heart beats in his chest. Now and
  // then he sinks his head to look at them along his nose; the ring turns one notch, like a clock; every sword swings round
  // to point at them, and back, as if he had thought about it; the end of his tail taps the ground twice
  idle(p, t, id, c) {
    const q = t + id * 2.1, cyc = q % 20, B = (a, b, i = 0.5, o = 0.7) => castBump(cyc, a, b, i, o); p.beat = t; p.tick = t * 6;
    const low = B(3, 6.6, 1, 1.2), aim = B(9.6, 12.4, 0.7, 0.9), huff = B(15.2, 17, 0.5, 0.8), sway = Math.sin(q * 0.45);
    p.a += 2 * sway; p.b += 3 * Math.sin(q * 0.45 - 0.6) + 14 * low - 10 * huff; p.c += 3.4 * Math.sin(q * 0.45 - 1.2) + 18 * low + 6 * huff; p.look += 2 * Math.sin(q * 0.5 - 1.6) - 3 * low + 4 * aim;
    p.nS += 3 * Math.sin(q * 0.6); p.nE += 4 * Math.sin(q * 0.6 - 0.8); p.nC += 0.15 + 0.15 * Math.sin(q * 0.9) + 0.6 * aim; p.fS += 3 * Math.sin(q * 0.6 - 0.5); p.fC += 0.15;
    p.rf += 0.94 * aim; p.ra += 34 * aim; p.rh += 0.28 * aim; p.rs += 7 * Math.sin(q * 0.16); p.rx -= 2.2 * Math.sin(q * 0.45 - 1.7);
    p.glow += 0.6 * huff; p.climb += clamp((cyc - 15.1) / 1.5, 0, 1); p.jaw += 13 * B(16.3, 17, 0.15, 0.6); p.tC += 7 * Math.sin(q * 0.7) + 22 * (B(7.4, 7.55, 0.16, 0.14) + B(7.95, 8.1, 0.16, 0.14));
    if (c && c.aimed) { p.b += 10; p.c += 8; p.heat += 0.15; p.nC += 0.5; p.rh += 0.2; }
  },
};
smoothArt(ART.blackSun, { hold: { c: 1.5, ry: -1.5 }, damp: 0.55, lag: { c: 0.04, look: 0.05, tA: 0.1, tC: 0.14, nE: 0.03, fS: 0.03, fE: 0.06, rx: 0.1, ry: 0.1, rs: 0.1, nC: 0.02, fC: 0.04 } });
