'use strict';
// THE DRAGON, DRAWN FOR THIS GAME (2026-12-12; the user: "draw the dragon in your own style ... it feels a bit out of place
// after someone as fun as the ink boss we made"). Three looks to pick from, each in the party's own pixels, each a
// character first. All of them: a dark body and one accent, the ember fire it has eaten for a hundred years, showing from
// inside; and the cold swords of the people who came before the party.
//  A · THE OLD GLUTTON: sits like a fat cat on its haunches, its belly a stove. Cold swords stand in its back like pins,
//      and it picks its teeth with one.
//  B · THE SWORD KING: stands up straight, wings worn as a cloak, a crown of swords, one claw on a greatsword for a cane.
//  C · THE LONG ONE: no wings. One long body swimming in loops through the air, a mane of fire, playing with a stolen ember.
// Drawn facing +x (the party), shown mirrored. Viewer: tools/dragonlook.html?kinds=dgA,dgAs

// ---------------------------------------------------------------- paint
const dgP = L => L.map(PK), DG_FIRE = dgP(['#2a0806', '#6a1606', '#b8340a', '#ee6a14', '#ffa63a', '#ffdc7c', '#fff8dc']);
const DG_STEEL = dgP(['#15161d', '#2c2f3a', '#50566a', '#8a92a6', '#cdd4e0']), DG_BONE = dgP(['#3a2a22', '#6e5440', '#a88a68', '#dcc49a', '#fbf0d0']);
const DG_FLOOR = 1;          // (nothing of it goes through the floor)
const dgFire = h => DG_FIRE[clamp(Math.round(h * 6), 0, 6)];
const dgTone = (R, t) => R[clamp(Math.round(t), 0, R.length - 1)];
const dgPt = (x, y) => ({ x, y }), dgOn = (o, a, x, y) => { const c = Math.cos(a), s = Math.sin(a); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
const dgMixP = (A, B, k) => A.map((a, i) => a.map((v, j) => lerp(v, B[i][j], k)));
// how lit a surface turned (nx, ny) is, 0..1
const dgLit = (nx, ny) => { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return clamp((nx * PLX + ny * PLY + nz * PLZ + 0.25) / 1.25, 0, 1); };
// one part, pixel by pixel: inside(x, y) gives a packed colour or 0. A dark line is left where it crosses another part
function dgFill(x0, y0, x1, y1, at, sep = PK('#080507'), J = null) {
  const [a, b, c, d] = prBox(x0 - 2, y0 - 2, x1 + 2, y1 + 2), w = c - a + 1, h = d - b + 1; if (w < 1 || h < 1) return;
  const C = new Uint32Array(w * h); prPart();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) C[y * w + x] = y + b + PR.oy > DG_FLOOR ? 0 : at(x + a + PR.ox + 0.5, y + b + PR.oy + 0.5) || 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, i = (y + b) * PR.SW + x + a;
    if (C[k]) { PR.col[i] = C[k]; PR.id[i] = PR.cur; } else if (sep && !(J && Math.hypot(x + a + PR.ox - J.x, y + b + PR.oy - J.y) < J.r + 1) && PR.col[i] && PR.id[i] !== PR.cur && ((x && C[k - 1]) || (x < w - 1 && C[k + 1]) || (y && C[k - w]) || (y < h - 1 && C[k + w]))) PR.col[i] = sep;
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
function dgTube(D, paint, i0 = 0, i1 = D.length - 1, join = false) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = i0; i <= i1; i++) { const p = D[i]; x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r); }
  dgFill(x0, y0, x1, y1, (x, y) => {
    let best = 1.0001, o = null;
    for (let i = i0; i < i1; i++) {
      const a = D[i], b = D[i + 1], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6; if (join && i === i0 && (x - a.x) * dx + (y - a.y) * dy < 0 && Math.hypot(x - a.x, y - a.y) < a.r) return 0; const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / L2, 0, 1), r = a.r + (b.r - a.r) * t, ex = x - a.x - dx * t, ey = y - a.y - dy * t, d = Math.hypot(ex, ey) / r;
      if (d < best) { const L = Math.sqrt(L2); best = d; o = [lerp(a.s, b.s, t), (ex * -dy + ey * dx) / L / r, r, ex / r, ey / r]; }
    }
    return o ? paint(o[0], o[1], o[2], dgLit(o[3], o[4]), x, y) : 0;
  }, undefined, join ? D[i0] : null);
}
function dgEll(c, rx, ry, rot, paint) {
  const R = Math.max(rx, ry), co = Math.cos(rot), si = Math.sin(rot);
  dgFill(c.x - R, c.y - R, c.x + R, c.y + R, (x, y) => { const dx = x - c.x, dy = y - c.y, u = (dx * co + dy * si) / rx, v = (-dx * si + dy * co) / ry; return u * u + v * v <= 1 ? paint(u, v, dgLit(u * co - v * si, u * si + v * co), x, y) : 0; });
}
function dgPoly(pts, paint, round = 0.75) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, cx = 0, cy = 0; for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); cx += p.x / pts.length; cy += p.y / pts.length; }
  dgFill(x0, y0, x1, y1, (x, y) => {
    let on = false, md = 1e9; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) on = !on; }
    if (!on) return 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j], ex = b.x - a.x, ey = b.y - a.y, t = clamp(((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1), 0, 1); md = Math.min(md, Math.hypot(x - a.x - ex * t, y - a.y - ey * t)); }
    const hx = (x1 - x0) / 2 || 1, hy = (y1 - y0) / 2 || 1; return paint(x, y, dgLit(clamp((x - cx) / hx, -1, 1) * round, clamp((y - cy) / hy, -1, 1) * round), md);
  });
}
// a shape of straight lines softened into a curve through its corners
const dgRound = (pts, n = 5) => { const O = []; pts.forEach((b, i) => { const a = pts[(i + pts.length - 1) % pts.length], c = pts[(i + 1) % pts.length], d = pts[(i + 2) % pts.length]; for (let j = 0; j < n; j++) { const t = j / n, q = m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); O.push({ x: q('x'), y: q('y') }); } }); return O; };

// overlapping scales: a (along) and b (across) in px; gives a change of tone: a dark edge, a lit lip
function dgScale(a, b, L, W, seed = 1) {
  const row = Math.floor(a / L), k = a / L - row, q = b / W + (row & 1) * 0.5, c = Math.floor(q), m = Math.abs(q - c - 0.5) * 2, e = 0.5 * m * m;
  const u = k - e; return (u < 0 ? -1.5 : u < 1.3 / L ? -1.7 : u < 2.6 / L ? 0.9 : 0) + (hash2(row, c, seed) - 0.5) * 0.45;
}
// the hide over a tube: scales on the back, broad plates on the belly with the fire showing between them
function dgHide(K, o = {}) {
  const { hide, plate } = K, L = o.L || 6, W = o.W || 6, vb = o.vb == null ? 0.36 : o.vb, Lp = o.Lp || 7, heat = o.heat || (() => 0);
  return (s, v, r, l, x, y) => {
    if (v > vb && !o.bare) {
      const k = s / Lp - 0.5 * v * v * (o.bow == null ? 1 : o.bow), f = (k - Math.floor(k)) * Lp, h = heat(s, v);
      if (v < vb + 1.5 / r) return hide[0];
      if (f < 1.2) return h > 0.05 ? dgFire(h * (1.05 - 0.25 * v)) : plate[0];
      return h > 0.3 && (f < 2.4 || f > Lp - 1.1) ? dgFire(h * 0.62) : dgTone(plate, l * (plate.length - 1.3) + (f < 2.6 ? 0.9 : f > Lp - 1.5 ? -0.8 : 0) + h * 0.8);
    }
    const cr = o.crack ? o.crack(s, v) : 0; if (cr > 0) return dgFire(cr);
    return dgTone(hide, l * (hide.length - 1.4) + 0.2 + dgScale(s, Math.asin(clamp(v, -1, 1)) * r, L, W, o.seed || 1));
  };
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
// claws on a foot: n of them from c, fanned from a0 to a1, each len long
function dgClaws(c, a0, a1, n, len, w = 1.5) { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5), m = dgOn(c, a, len * 0.55, -0.8); dgHorn([[c.x, c.y, w], [m.x, m.y, w * 0.8], [c.x + Math.cos(a + 0.25) * len, c.y + Math.sin(a + 0.25) * len, 0.5]], DG_BONE, 99); } }
// flames as locks of hair: each from its root, bending to the wind, wide low down and ending in a point
function dgFlame(roots, o) {
  const L = [];
  roots.forEach((q, i) => {
    const h = (j) => hash2(i, j, o.seed || 1), len = q.len * (0.8 + 0.4 * h(1) + 0.15 * Math.sin(o.t * 7 + i * 1.9)), a = q.a, b = a + (q.bend || 0), P = []; let x = q.x, y = q.y;
    for (let k = 0; k <= 5; k++) { const f = k / 5, an = lerp(a, b, f) + Math.sin(o.t * 8 - f * 4 + i * 1.3) * 0.28 * f; P.push([x, y, Math.max(0.5, q.w * Math.pow(1 - f, 0.8) * (f < 0.2 ? 0.8 : 1))]); x += Math.cos(an) * len / 5; y += Math.sin(an) * len / 5; }
    L.push(dgSpline(P, 2));
  });
  // (together one body: the hottest lock wins at each pixel, so the inside stays bright and only the rim is red)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const D of L) for (const p of D) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r); }
  dgFill(x0, y0, x1, y1, (x, y) => { let b = 0; for (const D of L) { const T = D[D.length - 1].s; for (const p of D) { const d = Math.hypot(x - p.x, y - p.y) / p.r; if (d < 1) b = Math.max(b, (1 - d * d * 0.75) * (1.12 - 0.72 * p.s / T)); } } return b > 0 ? DG_FIRE[b > 0.96 ? 6 : b > 0.78 ? 5 : b > 0.56 ? 4 : b > 0.36 ? 3 : b > 0.2 ? 2 : 1] : 0; }, 0);
  prNoRim();
}

// a breath: one body of fire out of q along angle a, len long, opening from w0 to w1, torn at its far end
function dgBreath(q, a, len, w0, w1, t, seed = 1) {
  const c = Math.cos(a), si = Math.sin(a), R = w1 + 14;
  dgFill(Math.min(q.x, q.x + c * len) - R, Math.min(q.y, q.y + si * len) - R, Math.max(q.x, q.x + c * len) + R, Math.max(q.y, q.y + si * len) + R, (x, y) => {
    const u = (x - q.x) * c + (y - q.y) * si, k = u / len; if (k < 0 || k > 1.15) return 0;
    const v = -(x - q.x) * si + (y - q.y) * c + k * k * 10 + Math.sin(u / 9 - t * 12) * 2 * k, w = lerp(w0, w1, Math.pow(k, 0.7)), n = bzNoise(u / 13 - t * 7, v / 4.5 + 20, seed), m = bzNoise(u / 6 - t * 10, v / 2.4 + 50, seed + 4);
    const h = 1.2 - Math.pow(Math.abs(v) / w, 2) * 0.85 - Math.pow(k, 2.2) * 0.75 + (n - 0.5) * (0.35 + k * 0.7) + (m - 0.5) * 0.3 * k; return h > 0.22 ? DG_FIRE[h > 1.02 ? 6 : h > 0.84 ? 5 : h > 0.64 ? 4 : h > 0.46 ? 3 : h > 0.32 ? 2 : 1] : 0;
  }, 0); prNoRim();
}

// ---------------------------------------------------------------- A · the Old Glutton
const DGA = {
  hide: dgP(['#0c080c', '#180f15', '#27171d', '#3a2226', '#533030', '#7c4a3c', '#b87c58']), far: dgP(['#0a0709', '#140d11', '#201318', '#30201f', '#44291f', '#5a382c']),
  plate: dgP(['#2a1410', '#5a3020', '#8c5232', '#bc7c4a', '#e4ae70', '#f8d8a0']), mem: dgP(['#180a0c', '#2c1012', '#4a1a16', '#74281a', '#a03c1c']),
  horn: dgP(['#1a1210', '#3a2a24', '#64503e', '#98805e', '#d0b88a']),
};
function dgADraw(p) {
  const t = p.beat || 0, K = DGA, act = p.act || 0, br = Math.sin(t * 1.5) * 0.8, heat = 0.62 + 0.14 * Math.sin(t * 1.5 + 0.6) + act * 0.3;
  const lx = act * 15, ly = act * 7, B = (x, y) => dgPt(x + lx * clamp(-y / 80, 0, 1.2), y + ly * clamp(-y / 80, 0, 1.2) - br * clamp(-y / 60, 0, 1));
  const tube = (P, o) => dgTube(dgSpline(P), dgHide(o.K || K, o)), far = { hide: K.far, plate: K.plate };
  // the tail: out behind, round on the floor, its tip up and tapping like a cat's
  const tp = Math.max(0, Math.sin(t * 2.4)) * 5;
  tube([[-86, -18 - tp, 1.2], [-91, -9 - tp * 0.5, 2.6], [-80, -4, 4.6], [-62, -5, 7], [-40, -9, 10.5], [-20, -16, 14]], { bare: true, L: 6, W: 6 });
  dgPoly(dgRound([dgPt(-86, -16 - tp), dgPt(-92, -24 - tp), dgPt(-88, -33 - tp), dgPt(-81, -25 - tp)], 4), (x, y, l, d) => d < 1 ? K.horn[1] : dgTone(K.horn, l * 4 + 0.4));
  // the far wing, far too small for it
  const wing = (S, far2, up) => {
    const E = dgPt(S.x - 9, S.y - 19 - up), T = [dgPt(E.x - 24, E.y - 5 - up), dgPt(E.x - 26, E.y + 9), dgPt(E.x - 17, E.y + 19)], R = far2 ? K.far : K.hide;
    dgPoly([S, E, T[0], dgPt(E.x - 18, E.y + 4), T[1], dgPt(E.x - 13, E.y + 12), T[2], dgPt(S.x - 8, S.y - 1)], (x, y) => dgTone(K.mem, (far2 ? 0.4 : 1.2) + 2.2 * clamp((x - T[1].x) / 40, 0, 1) + (hash2(Math.floor(x / 3), Math.floor(y / 4), 4) < 0.18 ? -1 : 0)));
    for (const q of T) { prPart(); prCap(E, q, 1.3, 0.6, { d: R[1], m: R[2], l: R[4], h: R[5], sep: R[0] }); }
    prPart(); prCap(S, E, 2.6, 1.7, { d: R[1], m: R[2], l: R[4], h: R[5], sep: R[0] }); dgClaws(E, -1.9, -1.9, 1, 6, 1.4);
  };
  wing(B(-8, -76), true, 4 + act * 8);
  // the swords in its back, under the near wing and behind the body's edge
  [[-9, -86, -1.95, 27, 1.8], [-22, -74, -2.2, 34, 2.4], [-31, -60, -2.5, 25, 1.6], [-37, -45, -2.75, 31, 2], [-40, -29, -3.05, 22, 1.5]].forEach(([x, y, a, len, w], i) => { const q = B(x, y), T = dgOn(q, a, len, 0); dgSword(T, a + Math.PI + Math.sin(t * 1.5 + i) * 0.02, len + 6, w, { seed: i + 2, grip: 6 + (i & 1) }); });
  // the far arm and foot
  tube([[B(14, -66).x, B(14, -66).y, 7], [B(34, -56).x, B(34, -56).y, 5.5], [B(40, -44).x + act * 8, B(40, -44).y + act * 6, 4.5]], { bare: true, K: far, L: 5, W: 5 });
  dgClaws(dgPt(B(41, -42).x + act * 8, B(41, -42).y + act * 6), 0.5, 1.7, 3, 6);
  tube([[14, -12, 11], [34, -9, 8], [44, -7, 6]], { bare: true, K: far, L: 5, W: 5 }); dgClaws(dgPt(46, -7), -0.7, 0.5, 3, 8, 1.8);
  // the neck: short, thick, two chins
  const N = B(6, -76), H = dgPt(B(22, -97).x + act * 14, B(22, -97).y + act * 16);
  dgTube(dgSpline([[N.x - 6, N.y + 16, 22], [N.x + 3, N.y - 4, 18], [lerp(N.x, H.x, 0.7), lerp(N.y, H.y, 0.75), 14], [H.x - 2, H.y, 13]]), dgHide(K, { L: 6, W: 6.5, vb: 0.28, Lp: 6.5, heat: () => heat * (0.5 + act * 0.5) }));
  // the body: one great pear, its front a stove
  const C = B(3, -41), rx = 41 + br * 0.6 - act * 2, ry = 42 + br * 0.5;
  dgEll(C, rx, ry, 0.16, (u, v, l, x, y) => {
    const e = -0.1 + 0.1 * v + 0.1 * v * v;                             // (where the belly starts)
    if (u > e) {
      const q = (v * ry + 60) / 9.5 + 1.5 * (u - 0.35) * (u - 0.35) * (v < 0.1 ? 1 : -1) * Math.min(1, Math.abs(v - 0.1) * 2.2), f = (q - Math.floor(q)) * 9.5, mid = 1 - clamp(Math.hypot((u - 0.48) / 0.6, (v - 0.12) / 0.85), 0, 1), h = heat * (0.25 + 1.0 * mid);
      if (u < e + 0.055) return K.hide[0];
      if (f < 1.7) return dgFire(h * 1.15);
      if (f < 2.9 || f > 8.6) return h > 0.42 ? dgFire(h * 0.72) : dgTone(K.plate, l * 3 + 1);
      return h > 0.8 && f < 5 ? dgFire(h * 0.66) : dgTone(K.plate, l * 4.2 + (f < 4.4 ? 0.9 : f > 7.4 ? -0.9 : 0) + mid * 0.6);
    }
    return dgTone(K.hide, l * 5.4 + 0.1 + dgScale(v * ry + 50, u * rx, 7.5, 8, 3));
  });
  // the near haunch and foot: it sits with its soles out
  dgEll(dgPt(2, -14), 23, 13.5, 0.1, (u, v, l) => dgTone(K.hide, l * 5.4 + 0.2 + dgScale(u * 24 + 40, v * 16, 7, 7, 5)));
  tube([[18, -9, 10], [36, -7, 8], [44, -8, 7]], { bare: true, L: 6, W: 6 });
  dgEll(dgPt(47, -9), 6.5, 8.5, -0.2, (u, v, l) => u * u + v * v < 0.5 ? dgTone(K.plate, l * 3 + 0.4) : dgTone(K.hide, l * 5 + 0.6)); for (let i = 0; i < 3; i++) dgClaws(dgPt(49 + i * 1.4, -15 + i * 6), -0.75 + i * 0.35, -0.75 + i * 0.35, 1, 8, 1.9);
  wing(B(-12, -74), false, act * 12);
  if (act) dgBreath(dgOn(H, 0.4, 14, 10), 0.42, 74, 6, 17, t, 3);
  dgAHead(H, (act ? 0.12 : -0.06) + Math.sin(t * 1.5) * 0.02, act ? 34 : 3, p, K, t);
  // the near arm, with the sword it picks its teeth with
  const M = dgOn(H, -0.06, 27, 7), sh = B(-4, -70), hand = act ? B(20, -36) : dgPt(M.x + 14, M.y + 20), el = act ? B(-4, -50) : dgPt(sh.x + 15, sh.y + 17);
  if (!act) dgSword(dgPt(hand.x + 9, hand.y + 13), Math.atan2(M.y - hand.y, M.x - hand.x) - 0.02 + Math.sin(t * 5) * 0.03, 42, 1.8, { grip: 8, gd: 3 });
  dgTube(dgSpline([[sh.x, sh.y, 9], [el.x, el.y, 6.2], [hand.x, hand.y, 4.4]]), dgHide(K, { bare: true, L: 5.5, W: 6 }));
  dgEll(hand, 5.4, 4.8, 0, (u, v, l) => dgTone(K.hide, l * 5 + 1)); if (act) dgClaws(hand, -0.3, 1.2, 3, 7); else { dgClaws(dgPt(hand.x + 2, hand.y - 2), -2.4, -2.4, 1, 6, 1.3); dgClaws(dgPt(hand.x + 3, hand.y + 1), -2.9, -2.9, 1, 6, 1.3); }
}
function dgAHead(H, a, jaw, p, K, t) {
  const at = (x, y) => dgOn(H, a, x, y), J0 = at(-2, 7), ja = a + jaw * D2R, jt = (x, y) => dgOn(J0, ja, x + 2, y - 7), R = L => dgRound(L, 5), open = jaw > 10, hide = (s = 7, sd = 7) => (x, y, l, d) => dgTone(K.hide, l * 5.6 + 0.5 + (d < 1.2 ? -0.8 : 0) + 0.6 * dgScale(x - y * 0.3 + 200, y + 200, s, s, sd));
  // far horn, the mouth's inside, the lower jaw with its jowl
  dgHorn([[at(-9, -9).x, at(-9, -9).y, 4], [at(-22, -17).x, at(-22, -17).y, 3], [at(-27, -28).x, at(-27, -28).y, 1.8], [at(-22, -37).x, at(-22, -37).y, 0.7]], K.horn.slice(0, 4));
  if (open) dgPoly([at(-4, 2), at(30, 1), jt(30, 8), jt(4, 12)], (x, y) => { const k = Math.hypot(x - at(2, 6).x, y - at(2, 6).y); return k < 11 ? DG_FIRE[6] : k < 17 ? DG_FIRE[5] : k < 22 ? DG_FIRE[4] : DG_FIRE[2]; });
  dgPoly(R([jt(-9, 4), jt(6, 8), jt(22, 8), jt(31, 6), jt(34, 10), jt(28, 15), jt(14, 19), jt(0, 20), jt(-10, 15)]), (x, y, l, d) => { const u = (x - H.x) * Math.cos(ja) + (y - H.y) * Math.sin(ja), v = -(x - H.x) * Math.sin(ja) + (y - H.y) * Math.cos(ja); return v > 13 ? dgTone(K.plate, l * 3.4 + 0.4 + (((u % 5) + 5) % 5 < 1 ? -1.2 : 0)) : dgTone(K.hide, l * 5 + 0.8 + (d < 1.2 ? -0.8 : 0)); });
  for (const x of open ? [10, 17, 24, 30] : [30]) { const q = jt(x, 8); dgHorn([[q.x, q.y, 1.7], [jt(x + 0.6, 2).x, jt(x + 0.6, 2).y, 0.6]], DG_BONE, 99); }
  // the skull: a broad heavy muzzle, a fat cheek, the brow hanging over the eye
  dgPoly(R([at(-13, 6), at(-15, -4), at(-9, -13), at(2, -15), at(11, -11), at(19, -7), at(28, -9), at(36, -6), at(38, 1), at(35, 7), at(24, 8), at(12, 6), at(2, 11), at(-7, 12)]), hide(6, 8));
  // the long smug mouth, its corner turned up into the cheek
  if (!open) { const L = [at(36, 6), at(29, 8), at(20, 8.5), at(10, 7), at(4, 4), at(1, 0)]; for (let i = 1; i < L.length; i++) { prLine(L[i - 1], L[i], K.hide[0]); } prDot(at(0, -1), K.hide[0]); for (const x of [31, 25, 18, 12]) dgHorn([[at(x, 7).x, at(x, 7).y, 1.5], [at(x + 0.3, 12).x, at(x + 0.3, 12).y, 0.5]], DG_BONE, 99); }
  else for (const x of [33, 27, 20, 13]) dgHorn([[at(x, 6).x, at(x, 6).y, 1.8], [at(x + 0.5, 13).x, at(x + 0.5, 13).y, 0.5]], DG_BONE, 99);
  prPart(); dgEll(at(33, -4), 2.2, 1.6, a, () => K.hide[0]); prDot(at(33, -3.6), DG_FIRE[3]);
  // the eye: half shut, it has seen this before
  dgEll(at(9, -5), 5, 3.6, a, (u, v) => v < (open ? -0.7 : -0.1) ? K.hide[2] : Math.abs(u - 0.15) < 0.17 ? K.hide[0] : v < 0.35 ? DG_FIRE[6] : DG_FIRE[5]);
  dgPoly(R([at(0, -9), at(8, -12), at(17, -8), at(17, open ? -8 : -6), at(9, open ? -9 : -6.4), at(1, -6)], 4), (x, y, l) => dgTone(K.hide, l * 4 + 2.4));
  // whiskers, like a catfish's
  for (const [s, w] of [[1, 0], [0.75, 1.4]]) { const q = at(33, 2), D = dgSpline([[q.x, q.y, 1.3], [at(44, 4 * s).x, at(44, 4 * s).y + Math.sin(t * 2 + w), 1.1], [at(48, 16).x, at(48, 16).y + 4 * s + Math.sin(t * 2 + w - 0.8) * 1.5, 0.9], [at(43 - 5 * w, 29).x, at(43 - 5 * w, 29).y + Math.sin(t * 2 + w - 1.6) * 2, 0.5]], 2); dgTube(D, (s2, v, r, l) => dgTone(K.horn, 2 + l * 2)); }
  dgHorn([[at(-7, -11).x, at(-7, -11).y, 5], [at(-19, -20).x, at(-19, -20).y, 4], [at(-25, -31).x, at(-25, -31).y, 2.6], [at(-19, -42).x, at(-19, -42).y, 0.8]], K.horn, 3.4);
  for (const [x, y, l] of [[-13, 0, 9], [-12, 6, 10], [-8, 11, 8]]) { const q = at(x, y); dgHorn([[q.x, q.y, 2.2], [at(x - l, y + 2).x, at(x - l, y + 2).y, 0.6]], K.horn, 99); }
}

// ---------------------------------------------------------------- B · the Sword King
const DGB = {
  hide: dgP(['#0b080d', '#17101a', '#271a28', '#3c2836', '#583c48', '#7e5a5e', '#b08a80']), far: dgP(['#08060a', '#100b13', '#1b121d', '#291b27', '#3a2632', '#4e343e']),
  plate: dgP(['#1e0e12', '#3e1e1e', '#66342a', '#94543c', '#c08258', '#ecc08c']), mem: dgP(['#0d080e', '#180d16', '#26131c', '#381a20', '#522420']), red: dgP(['#1c0608', '#420c0a', '#7a1a0c', '#b83410', '#e86820']),
  horn: dgP(['#16121a', '#302a36', '#564e58', '#8a8084', '#c8bcb4']),
};
function dgBDraw(p) {
  const t = p.beat || 0, K = DGB, act = p.act || 0, br = Math.sin(t * 1.4) * 0.7, heat = 0.6 + 0.12 * Math.sin(t * 1.4 + 0.5) + act * 0.35, far = { hide: K.far, plate: K.plate };
  const tube = (P, o) => dgTube(dgSpline(P), dgHide(o.K || K, o)), lx = act * 8, B = (x, y) => dgPt(x + lx * clamp(-y / 90, 0, 1.3), y - br * clamp(-y / 70, 0, 1) + act * 3);
  const leg = (h, k, f, R, r) => { dgTube(dgSpline([[h.x, h.y, 11 * r], [k.x, k.y, 7 * r], [f.x - 8, f.y - 15, 3.4 * r], [f.x, f.y - 4, 3.4 * r]]), dgHide({ hide: R, plate: K.plate }, { bare: true, L: 5.5, W: 5.5 })); dgEll(dgPt(f.x + 2, f.y - 3), 6, 3.4, 0, (u, v, l) => dgTone(R, l * 5)); dgClaws(dgPt(f.x + 5, f.y - 3), 0, 0.4, 3, 7, 1.6); };
  // a wing: shoulder S, wrist W, the ends of its fingers F, and how it hangs between them. in: the lit inside shows
  const wing = (S, W, F, inn, R) => {
    const pts = [S, W]; F.forEach((f, i) => { pts.push(f); const g = F[i + 1]; if (g) pts.push(dgPt((f.x + g.x) / 2 + (W.x - (f.x + g.x) / 2) * 0.13, (f.y + g.y) / 2 + (W.y - (f.y + g.y) / 2) * 0.13)); });
    dgPoly(pts, (x, y, l, d) => {
      let m = 1e9, side = 0; for (const f of F) { const dx = f.x - W.x, dy = f.y - W.y, L = Math.hypot(dx, dy), k = clamp(((x - W.x) * dx + (y - W.y) * dy) / (L * L), 0, 1), e = ((x - W.x) * dy - (y - W.y) * dx) / L; if (Math.abs(e) < m && k > 0) { m = Math.abs(e); side = e; } }
      const tear = d < 2.4 && hash2(Math.floor(x / 2), Math.floor(y / 3), 8) < 0.45 && y > W.y + 20; if (tear) return 0;
      if (inn) { const r = Math.hypot(x - S.x, y - S.y); return dgTone(K.red, 4.6 - r / 24 * (1 - act * 0.25) + (side > 0 && m < 5 ? -1 : 0) + (hash2(Math.floor(x / 4), Math.floor(y / 5), 2) < 0.14 ? -0.8 : 0)); }
      return dgTone(K.mem, (side > 0 ? 2.8 : 1.2) - clamp(m / 9, 0, 1) * (side > 0 ? 1.6 : -0.4) + (d < 1.2 ? 1 : 0));
    });
    const C = { d: R[1], m: R[3], l: R[4], h: R[6] || R[5], sep: R[0] }; for (const f of F) { prPart(); prCap(W, f, 1.6, 0.7, C); } prPart(); prCap(S, W, 4, 2.4, C); dgClaws(W, -1.3, -1.3, 1, 9, 2);
  };
  // the far wing
  if (act) wing(B(8, -90), B(34, -134), [dgPt(84, -150), dgPt(86, -118), dgPt(76, -90), dgPt(56, -70)], true, K.far);
  // the tail, the end of it a blade
  const sw = Math.sin(t * 1.1) * 3; { const T = [[-74, -14 + sw, 1.6], [-58, -6, 3.4], [-38, -8, 6], [-20, -20, 9], [-6, -40, 11]]; dgSword(dgPt(-72, -14 + sw), Math.PI + 0.45, 26, 2.2, { grip: 1, gd: 1.6 }); tube(T, { bare: true, L: 5.5, W: 5.5 }); }
  leg(B(2, -42), dgPt(17, -30), dgPt(13, 0), K.far, 0.92);
  // the far arm: behind its back, as a gentleman's is
  if (act) { tube([[B(8, -82).x, B(8, -82).y, 6], [B(24, -70).x, B(24, -70).y, 4.6], [B(38, -78).x, B(38, -78).y, 3.6]], { bare: true, K: far, L: 5, W: 5 }); dgClaws(B(39, -79), -1.2, 0.4, 4, 8, 1.3); }
  // the body: lean, upright, its ribs open on the fire
  const chest = [[-6, -36, 12], [0, -52, 11], [7, -70, 16], [6, -86, 14], [-1, -98, 10]].map(([x, y, r]) => { const q = B(x, y); return [q.x, q.y, r]; });
  dgTube(dgSpline(chest), (s, v, r, l, x, y) => {
    if (v > 0.12) { const f = (s + 5 * v * v) % 8, h = heat * (1 - Math.abs(s - 40) / 60); if (v < 0.12 + 1.4 / r) return K.hide[0]; return f < 3.6 ? dgFire(h * (1.25 - 0.5 * Math.abs(v - 0.5)) + 0.08 * Math.sin(x * 0.9 + y * 0.6 - t * 9)) : dgTone(K.plate, l * 4.4 + (f < 4.8 ? 1.2 : f > 7 ? -1 : 0)); }
    return dgTone(K.hide, l * 5.4 + 0.2 + dgScale(s, Math.asin(clamp(v, -1, 1)) * r, 6, 6, 2));
  });
  leg(B(-7, -42), dgPt(8, -28), dgPt(-2, 0), K.hide, 1.05);
  // the neck, held like a swan's; the head looks down its nose
  const NB = B(-2, -94), H = act ? dgPt(NB.x + 26, NB.y - 24) : dgPt(NB.x + 22, NB.y - 34);
  // the crown: the swords of everyone who tried, set behind its horns
  const ca = act ? 0.02 : 0.16, hat = (x, y) => dgOn(H, ca, x, y);
  [[-9, -8, -2.75, 25, 1.6], [-6, -10, -2.35, 32, 2], [-2, -11, -1.98, 37, 2.3], [3, -11, -1.62, 31, 2], [7, -10, -1.28, 24, 1.6]].forEach(([x, y, a, len, w], i) => { const q = hat(x, y), T = dgOn(q, a + ca, len, 0); dgSword(T, a + ca + Math.PI, len + 3, w, { seed: i + 11, grip: 7, gd: 2.2 }); });
  dgTube(dgSpline([[NB.x + 4, NB.y + 10, 12], [NB.x - 2, NB.y - 6, 9.5], [NB.x - 1, NB.y - 20, 8], [H.x - 12, H.y + 4, 7.4], [H.x - 4, H.y, 7]]), dgHide(K, { L: 5.5, W: 5.5, vb: 0.25, Lp: 6, heat: s => heat * (0.4 + act * 0.55) }));
  dgBHead(H, ca, act ? 30 : 0, K, t);
  // the near wing: worn as a cloak, or thrown wide
  if (act) wing(B(-6, -90), B(-34, -138), [dgPt(-92, -146), dgPt(-98, -108), dgPt(-88, -74), dgPt(-64, -48), dgPt(-34, -46)], true, K.hide);
  else { const w = Math.sin(t * 1.4) * 1.2; wing(B(2, -86), B(-16, -108), [dgPt(-62 + w, -16), dgPt(-54 + w * 1.6, -3), dgPt(-38 + w, -1), dgPt(-21, -3), dgPt(-8, -12)], false, K.hide);
    for (const [x, y] of [[6, -90], [-1, -97]]) dgClaws(B(x, y), -0.9, -0.9, 1, 6, 1.8); }
  // the near arm and the cane
  const sh = B(6, -80), hd = act ? dgPt(50, -66) : dgPt(34, -55), el = act ? B(22, -62) : B(17, -60);
  dgSword(act ? dgOn(hd, 0.04, -8, 0) : dgPt(34, -63), act ? 0.04 : Math.PI / 2, act ? 74 : 63, 3.1, { grip: act ? 13 : 11, gd: 5, seed: 4 });
  dgTube(dgSpline([[sh.x, sh.y, 7.5], [el.x, el.y, 5.4], [hd.x, hd.y, 3.8]]), dgHide(K, { bare: true, L: 5, W: 5 })); dgEll(hd, 4.6, 4, 0, (u, v, l) => dgTone(K.hide, l * 5 + 1)); dgClaws(dgPt(hd.x + 2, hd.y - 2), act ? 1.2 : 0.7, act ? 2.2 : 1.7, 3, 6, 1.3);
}
function dgBHead(H, a, jaw, K, t) {
  const at = (x, y) => dgOn(H, a, x, y), ja = a + jaw * D2R, J0 = at(-2, 4), jt = (x, y) => dgOn(J0, ja, x + 2, y - 4), open = jaw > 8;
  if (open) dgPoly([at(-3, 2), at(28, 1), jt(27, 5), jt(2, 8)], (x, y) => { const k = Math.hypot(x - at(0, 4).x, y - at(0, 4).y); return k < 9 ? DG_FIRE[6] : k < 15 ? DG_FIRE[5] : DG_FIRE[3]; });
  dgPoly(dgRound([jt(-7, 3), jt(8, 5), jt(20, 5), jt(27, 4), jt(26, 8), jt(14, 10), jt(0, 11)]), (x, y, l, d) => dgTone(K.hide, l * 4.6 + 0.7 + (d < 1 ? -0.6 : 0)));
  for (const [x, l] of [[22, 13], [15, 7]]) { const q = jt(x, 8); dgHorn([[q.x, q.y, 1.7], [jt(x - 2, 8 + l * 0.6).x, jt(x - 2, 8 + l * 0.6).y, 1.4], [jt(x - 5, 8 + l).x, jt(x - 5, 8 + l).y, 0.5]], K.horn, 99); }          // (a beard of spines)
  if (open) for (const x of [12, 18, 24]) { const q = jt(x, 5); dgHorn([[q.x, q.y, 1.3], [jt(x, 0).x, jt(x, 0).y, 0.5]], DG_BONE, 99); }
  dgPoly(dgRound([at(-12, 4), at(-13, -4), at(-5, -11), at(5, -10), at(13, -6), at(23, -5), at(30, -3), at(34, 2), at(29, 5), at(16, 4), at(4, 6), at(-5, 9)]), (x, y, l, d) => dgTone(K.hide, l * 5.6 + 0.5 + (d < 1.1 ? -0.7 : 0) + 0.5 * dgScale(x + 200, y + 200, 5, 5, 3)));
  if (!open) { const L = [at(31, 4), at(22, 5), at(12, 4.4), at(4, 5.5), at(0, 4)]; for (let i = 1; i < L.length; i++) prLine(L[i - 1], L[i], K.hide[0]); }
  for (const x of open ? [28, 22, 16, 10] : [28, 22]) dgHorn([[at(x, 4).x, at(x, 4).y, 1.4], [at(x, 9).x, at(x, 9).y, 0.5]], DG_BONE, 99);
  prDot(at(29, 0), K.hide[0]); prDot(at(28, 0), K.hide[0]);
  dgEll(at(7, -3.4), 4, 2, a + 0.12, (u) => Math.abs(u - 0.2) < 0.2 ? K.hide[0] : DG_FIRE[6]);
  dgPoly([at(-2, -8), at(8, -8.5), at(15, -3.5), at(8, -5), at(0, -5)], (x, y, l) => dgTone(K.hide, l * 3 + 2.6), 0.4);
  for (const [y0, x1, y1, w] of [[-5, -32, -15, 3.2], [1, -28, -3, 2.6], [6, -20, 8, 2]]) { const q = at(-10, y0); dgHorn([[q.x, q.y, w], [at(lerp(-10, x1, 0.55), y1 * 0.75 + y0 * 0.4).x, at(lerp(-10, x1, 0.55), y1 * 0.75 + y0 * 0.4).y, w * 0.75], [at(x1, y1 - 4).x, at(x1, y1 - 4).y, 0.6]], K.horn, 3); }
}

// ---------------------------------------------------------------- C · the Long One
const DGC = {
  hide: dgP(['#07080c', '#0e1016', '#181a22', '#262730', '#3a3638', '#6a5338', '#c8984a']), far: dgP(['#06070a', '#0c0e13', '#15171e', '#21222a', '#302e2e', '#4a3e2e', '#6e5630']),
  plate: dgP(['#280e08', '#5a2410', '#94441a', '#cc742e', '#f0aa58', '#ffdc9c']), horn: dgP(['#241608', '#54380f', '#8e6420', '#ca9a3c', '#f6d884']),
};
// its whole length, tail to neck, floating: [x, y, r]
const DGC_IDLE = [[-98, -70, 1.5], [-92, -52, 3.5], [-76, -38, 5.5], [-54, -34, 7.5], [-32, -42, 9], [-22, -62, 10], [-34, -82, 10.5], [-56, -84, 10.5], [-66, -64, 10.5], [-52, -38, 11], [-24, -20, 11.5], [8, -20, 11.5], [28, -38, 11], [30, -62, 10], [18, -82, 9], [20, -101, 8.5], [34, -110, 8]];
const DGC_ACT = [[-108, -96, 1.5], [-108, -76, 3.5], [-96, -60, 5.5], [-78, -56, 7.5], [-60, -66, 9], [-50, -86, 10], [-62, -106, 10.5], [-84, -104, 10.5], [-90, -80, 10.5], [-74, -48, 11], [-46, -28, 11.5], [-16, -30, 11.5], [4, -50, 11], [2, -76, 10], [10, -96, 9], [28, -98, 8.5], [42, -88, 8]];
function dgCDraw(p) {
  const t = p.beat || 0, K = DGC, act = p.act || 0, P = dgMixP(DGC_IDLE, DGC_ACT, act).map(([x, y, r], i) => [x + Math.cos(t * 1.7 - i * 0.6) * 1.6, y + Math.sin(t * 1.7 - i * 0.6) * 3, r]), D = dgSpline(P, 2), n = D.length - 1, T = D[n].s, heat = 0.62 + 0.3 * act;
  const at = f => { const i = clamp(Math.round(f * n), 1, n - 1), q = D[i], a = D[i - 1], b = D[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: q.x, y: q.y, r: q.r, tx: (b.x - a.x) / L, ty: (b.y - a.y) / L, i }; };
  // the fire along its back, the length of it, and the brush of it at the end of the tail
  const ridge = (f0, f1, n2, len, w) => { const R = []; for (let i = 0; i < n2; i++) { const f = lerp(f0, f1, i / Math.max(1, n2 - 1)), q = at(f), u = at(f - 0.03), z = at(f + 0.03), nx = q.ty, ny = -q.tx, turn = clamp((z.tx - u.tx) * nx + (z.ty - u.ty) * ny, -1, 1), sq = 1 - clamp(turn * 1.1, 0, 0.5);          // (shorter on the inside of a bend, where they'd bunch up)
      R.push({ x: q.x + nx * (q.r - 2), y: q.y + ny * (q.r - 2), a: Math.atan2(ny - q.ty * 1.1, nx - q.tx * 1.1), bend: 0.2, len: len * (0.7 + 0.5 * hash2(i, 2, 5)) * sq, w: w * sq }); } return R; };
  const q0 = at(0.004); dgFlame([0, 1, 2, 3, 4].map(i => ({ x: q0.x, y: q0.y + 2, a: Math.atan2(-q0.ty, -q0.tx) + (i - 2) * 0.34, bend: (i - 2) * -0.2, len: 24 - Math.abs(i - 2) * 5, w: 4.4 })), { t, seed: 3 });
  const hide = (o = {}) => dgHide({ hide: o.far ? K.far : K.hide, plate: K.plate }, { L: 7, W: 6.5, vb: 0.34, Lp: 7, bow: 1.4, seed: 4, heat: s => heat * (0.72 + 0.3 * Math.sin(s / 15 - t * 5)) });
  const leg = (f, reach, far, claw) => { const q = at(f), nx = -q.ty, ny = q.tx, S = dgPt(q.x + nx * q.r * 0.3, q.y + ny * q.r * 0.3), F = dgPt(S.x + reach[0], S.y + reach[1]), E = dgPt((S.x + F.x) / 2 + reach[2], (S.y + F.y) / 2 + reach[3]), R = far ? K.far : K.hide; dgTube(dgSpline([[S.x, S.y, 5.5], [E.x, E.y, 4], [F.x, F.y, 2.8]]), dgHide({ hide: R, plate: K.plate }, { bare: true, L: 5, W: 5 })); dgEll(F, 3.6, 3, 0, (u, v, l) => dgTone(R, l * 5 + 0.6)); dgClaws(F, claw[0], claw[1], 4, 7.5, 1.3); return F; };
  // back to front: the tail's end and the far side of the loop, then the near side, then the neck
  dgFlame(ridge(0.05, 0.4, 14, 11, 3), { t, seed: 6 }); dgTube(D, hide({ far: true }), 0, at(0.46).i);
  leg(0.5, [-12, 20, -6, 2], true, [1.2, 2.6]);
  dgFlame(ridge(0.46, 0.66, 10, 12, 3.4), { t, seed: 7 }); dgTube(D, hide(), at(0.44).i, at(0.7).i, true);
  leg(0.6, [-14, 18, -8, 0], false, [1.0, 2.5]);
  leg(0.83, act ? [34, 22, 0, 10] : [36, -2, 4, 8], true, act ? [-0.4, 1.4] : [-1.3, 0.3]);
  dgFlame(ridge(0.69, 0.95, 13, act ? 17 : 14, 4), { t, seed: 8 }); dgTube(D, hide(), at(0.7).i, n, true);
  const H = D[n], ha = act ? 0.2 : 0.02 + Math.sin(t * 1.7) * 0.04, at2 = (x, y) => dgOn(H, ha, x, y);
  // the mane: the same fire, from cheek to crown
  dgFlame([[-4, 10, 2.5, 18], [-9, 5, 2.85, 25], [-11, -1, 3.2, 32], [-9, -7, 3.6, 35], [-5, -11, 4.0, 32], [1, -13, 4.35, 24], [-8, 2, 3.0, 22], [-5, -6, 3.8, 26]].map(([x, y, a, len]) => ({ x: at2(x, y).x, y: at2(x, y).y, a: a + ha, bend: 0.25, len: len * (1 + act * 0.35), w: 6 })), { t, seed: 9 });
  dgCHead(H, ha, act ? 38 : 7, K, t);
  // the stolen ember, and the near claw it's turning it over in
  const F = leg(act ? 0.79 : 0.81, act ? [58, 16, -6, 14] : [32, 8, 2, 10], false, act ? [-1.4, 0.2] : [-1.5, 0.1]);
  if (!act) dgOrb(dgPt(F.x + 7, F.y - 10 + Math.sin(t * 3) * 2), 6.5, t); else { const o = dgPt(F.x + 7, F.y - 10); dgBreath(o, 0.1, 66, 8, 19, t, 5); dgOrb(o, 8, t); }
}
function dgOrb(c, r, t) {
  dgFlame([0, 1, 2].map(i => ({ x: c.x + (i - 1) * 2.4, y: c.y - 1, a: -Math.PI / 2 + (i - 1) * 0.25, bend: 0, len: 17 - Math.abs(i - 1) * 4, w: 4.6 })), { t, seed: 12 });
  dgEll(c, r, r, 0, (u, v) => { const d = Math.hypot(u + 0.15, v + 0.1); return DG_FIRE[d < 0.45 ? 6 : d < 0.72 ? 5 : d < 0.92 ? 4 : 3]; });
}
function dgCHead(H, a, jaw, K, t) {
  const at = (x, y) => dgOn(H, a, x, y), ja = a + jaw * D2R, J0 = at(-2, 6), jt = (x, y) => dgOn(J0, ja, x + 2, y - 6), open = jaw > 20;
  dgPoly([at(-3, 2), at(26, 2), jt(26, 8), jt(2, 12)], (x, y) => { const k = Math.hypot(x - at(0, 7).x, y - at(0, 7).y); return k < (open ? 12 : 5) ? DG_FIRE[6] : k < (open ? 18 : 9) ? DG_FIRE[5] : k < (open ? 23 : 13) ? DG_FIRE[3] : DG_FIRE[1]; });
  dgPoly(dgRound([jt(-7, 5), jt(6, 10), jt(18, 9), jt(25, 6), jt(29, 9), jt(24, 14), jt(10, 17), jt(-4, 14)]), (x, y, l, d) => dgTone(K.hide, l * 4.6 + 0.8 + (d < 1.1 ? -0.6 : 0)));
  for (const x of [8, 14, 20, 25]) { const q = jt(x, 9); dgHorn([[q.x, q.y, 1.6], [jt(x + 0.5, 3.5).x, jt(x + 0.5, 3.5).y, 0.5]], DG_BONE, 99); }
  { const q = jt(22, 13); dgFlame([0, 1, 2].map(i => ({ x: q.x - i * 4, y: q.y, a: 1.9 + a + i * 0.12, bend: 0.5, len: 15 - i * 2, w: 3.2 })), { t, seed: 14 }); }          // (a beard, burning)
  // the skull: a wide grinning face, a big round nose
  dgPoly(dgRound([at(-11, 8), at(-13, -3), at(-7, -13), at(5, -14), at(13, -8), at(20, -7), at(27, -11), at(34, -8), at(35, 0), at(30, 5), at(20, 6), at(9, 4), at(2, 8), at(-5, 13)]), (x, y, l, d) => dgTone(K.hide, l * 5.7 + 0.5 + (d < 1.1 ? -0.6 : 0) + 0.5 * dgScale(x + 200, y + 200, 5.5, 5.5, 4)));
  for (const x of [31, 26, 20, 14, 9]) dgHorn([[at(x, 4).x, at(x, 4).y, 1.7], [at(x + 0.4, x === 26 ? 12 : 9.5).x, at(x + 0.4, x === 26 ? 12 : 9.5).y, 0.5]], DG_BONE, 99);
  prPart(); dgEll(at(31, -6), 2.4, 1.8, a, () => K.hide[0]); prDot(at(31, -5.6), DG_FIRE[4]);
  // the eye: sly, up to something
  dgEll(at(8, -4.6), 6, 4.4, a + 0.14, (u, v) => u * u + v * v > 0.74 || v < -0.3 - u * 0.25 ? K.hide[0] : Math.abs(u - 0.16) < 0.15 ? K.hide[0] : v < 0.12 ? DG_FIRE[5] : DG_FIRE[6]);
  dgPoly([at(0, -11), at(9, -11), at(17, -5), at(9, -7.4), at(1, -7)], (x, y, l) => dgTone(K.hide, l * 3 + 2.8), 0.4);
  dgFlame([0, 1, 2].map(i => ({ x: at(5 + i * 4, -11).x, y: at(5 + i * 4, -11).y, a: -2.3 + a + i * 0.1, bend: -0.5, len: 13 - i * 2, w: 2.8 })), { t, seed: 15 });          // (a burning eyebrow)
  for (const w of [0, 1]) { const q = at(32, w * 2), m = at(46, -8 + w * 10), e = at(38 - w * 4, -24 + w * 44), k = Math.sin(t * 2.2 + w * 2) * 2.5; dgTube(dgSpline([[q.x, q.y, 1.4], [m.x, m.y + k * 0.5, 1.2], [lerp(m.x, e.x, 0.5) + 4, lerp(m.y, e.y, 0.5) + k, 1], [e.x, e.y - k, 0.5]], 2), (s, v, r, l) => dgTone(K.horn, 2.4 + l * 2)); }
  // antlers
  for (const f of [1, 0]) { const R = f ? K.horn.slice(0, 4) : K.horn, o = f * 6; const q = (x, y) => { const r = at(x + o, y - f); return [r.x, r.y]; }; dgHorn([[...q(-2, -12), 2.8], [...q(-10, -24), 2.2], [...q(-20, -32), 1.5], [...q(-30, -33), 0.6]], R, 4); dgHorn([[...q(-11, -25), 1.6], [...q(-10, -33), 1.2], [...q(-14, -41), 0.5]], R, 99); }
}

// ---------------------------------------------------------------- the three, as art
for (const [k, name, draw, tall, box] of [['dgA', 'The Old Glutton', dgADraw, 122, [-130, -170, 150, 12]], ['dgB', 'The Sword King', dgBDraw, 150, [-130, -200, 140, 12]], ['dgC', 'The Long One', dgCDraw, 130, [-140, -190, 175, 12]]]) {
  const P = { idle: { act: 0, beat: 0 }, act: { act: 1, beat: 0 } }; for (const n in P) P[n] = Object.assign({}, CAST_BASE, { act: 0, beat: 0, tick: 0, fl: 1, face: 0 }, P[n]);
  ART[k] = { rest: 'idle', mirror: true, poses: P, mass: 3, stride: 30, hitY: 50, hitX: 14, front: 30, wide: 90, tall, face: { x: 10, y: -90 }, shoulder: () => ({ x: 8, y: -70 }), hurt: () => ({}), idle(p, t) { p.beat = t; p.tick = t * 4; },
    draw(p, st, q = {}) { prBegin(...box); draw(p); sprKeep(st, true, q.tint, '#ffd8a8'); } };
  ART[k + 's'] = Object.assign({}, ART[k], { rest: 'act' });
  for (const s of ['', 's']) KITS[k + s] = { name, art: k + s, hp: 5000, stats: { str: 60, mag: 60, def: 16, res: 16, spd: 30, eva: 10 }, stagger: 40, moves: [] };
}
