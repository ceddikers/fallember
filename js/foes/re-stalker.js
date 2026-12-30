'use strict';
// AREAS 1 TO 3, AGAIN: the Mire Stalker (2026-12-29, docs/plan/90-areas-1-to-3-again.md). A heron that wins by not moving. Drawn again from the bones up: the pale neck with its rows of dashes, a slate back,
// black flight feathers, long legs that can be seen, and wings with an arm, a hand and long primaries. What's its own in Mistpine: the flat film of water on the flagstones, and the skin of ice on it, thin as paper.
// Still, that water is a mirror. The one moment is its Spear Lunge: the whole floor goes still under both of them, a drop falls off its beak, and the mirror is cut in two along one line.
const REMS = {
  S: 1.15, piv: { x: -2, y: -47 }, link: 4.5,
  back: ['#0a0f17', '#15202f', '#22334a', '#35506c', '#517391', '#7fa3bd', '#bcd6e4'].map(PK),
  vane: ['#04060a', '#090d15', '#111925', '#1d2939', '#33485f', '#6485a0'].map(PK),
  cov: ['#131b28', '#23324a', '#3a4f69', '#587492', '#86a6bf', '#c3dbe8'].map(PK),
  neck: ['#1a2330', '#36465a', '#61758b', '#92a9bc', '#c4d6e2', '#eaf3f7'].map(PK),
  leg: ['#0a0e15', '#253243', '#4d647d', '#8aa7bd', '#cde1ec'].map(PK),
  beak: ['#141c27', '#2d3b4d', '#5a7088', '#93adc1', '#d2e5ee', '#f4fbff'].map(PK),
  ink: PK('#070a11'), eye: PK('#c8f6ff'), eyeHi: PK('#ffffff'), sep: PK('#05080d'),
  mist: ['#7d8fa8', '#93a5bb', '#a9bacc', '#c1cfdc', '#dbe6ec'].map(c => hexRGB(c)),
};
// the neck's nine links, each an angle (0 toward the fighters, 90 up): a loose S, folded into a Z, thrown out straight, held tall, bent down to the water
const REMS_NK = { rest: [78, 92, 108, 114, 102, 78, 54, 34, 18], coil: [128, 158, 172, 150, 88, 34, 10, 2, -4], out: [2, 0, 0, 0, 0, 0, 0, 0, 0], tall: [82, 92, 98, 98, 94, 86, 74, 58, 38], dip: [58, 40, 18, -4, -24, -42, -56, -64, -70] };

// ---------------------------------------------------------------- the skeleton. Build units from its feet: x toward the fighters, y down; drawn facing left
function reMsRig(p) {
  const S = REMS.S, pv = REMS.piv, tl = -(p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl), yw = (p.yaw || 0) * D2R, cy = Math.cos(yw), sy = Math.sin(yw), X0 = (p.bx || 0) + pv.x;
  // a point (x, y) at depth d (above 0: nearer) to the picture
  const T = (x, y, d = 0) => { const f = (x - X0) * cy - d * sy + X0, z = (x - X0) * sy + d * cy, Y = y + z * 0.3; return { x: -(f * ct - Y * sn) * S, y: (f * sn + Y * ct) * S }; };
  let g = p.gait || 0; if (p.gz) g = lerp(g, Math.round(g / 2) * 2, clamp(p.gz, 0, 1)); const run = p.run || 0, bob = run * (0.5 - 0.5 * Math.cos(g * TAU));
  const rot = (p.lean || 0) * D2R, c = Math.cos(rot), s = Math.sin(rot), sink = (p.crouch || 0) - (p.air || 0) + run * Math.abs(Math.sin(g * Math.PI)) * 0.8;
  const B = (x, y) => { const dx = x - pv.x, dy = y - pv.y; return { x: (p.bx || 0) + pv.x + dx * c - dy * s, y: pv.y + dx * s + dy * c + sink }; };
  // the neck
  const nk = clamp((p.neck || 0) + bob * 0.22 - run * 0.1, -1.25, 1.1), tall = clamp(p.tall || 0, 0, 1), dip = clamp(p.dip || 0, 0, 1), N = [B(8.5, -56 + bob * 0.8)], K = REMS_NK;
  for (let i = 0; i < 9; i++) {
    let a = nk < 0 ? lerp(K.rest[i], K.coil[i], -nk) : lerp(K.rest[i], K.out[i] - (p.neckA || 0), nk); a = lerp(lerp(a, K.tall[i], tall), K.dip[i], dip); a = (a - (p.lean || 0) * (1 - i / 9 * 0.75) * (1 - Math.max(0, nk))) * D2R;
    const L = REMS.link * (1 + 0.1 * Math.max(0, nk)); N.push({ x: N[i].x + Math.cos(a) * L, y: N[i].y - Math.sin(a) * L });
  }
  const last = Math.atan2(-(N[9].y - N[8].y), N[9].x - N[8].x) / D2R, ha = (lerp(last, 0, (1 - Math.max(0, nk)) * 0.6 * (1 - dip)) - (p.head || 0)) * D2R, hc = Math.cos(ha), hs = Math.sin(ha), hy = Math.cos((p.hyaw || 0) * D2R), hd = Math.sin((p.hyaw || 0) * D2R);
  const H = (x, y, d = 0) => { const X = x * hy - d * hd, z = x * hd + d * hy; return T(N[9].x + X * hc + y * hs, N[9].y - X * hs + y * hc, z); };
  // the feet: where walking has them, or where a pose puts them (qa, za: how much), x forward, y up off the floor, t how far the toes point down
  const st = 6.5 * (1 + (p.stp || 0)), foot = (o, x0, d) => { const ph = (((g + o) % 2) + 2) % 2, k = ph < 1; const lift = k ? Math.sin(Math.PI * ph) * (7 + 9 * (p.stp || 0)) * (0.35 + 0.65 * Math.max(run, p.stp ? 1 : 0)) : 0; return { x: k ? x0 - st + 2 * st * smooth(ph) : x0 + st - 2 * st * (ph - 1), y: lift, t: k ? Math.min(1, lift / 5) * (ph < 0.6 ? 74 : 74 * (1 - (ph - 0.6) / 0.4) + 34 * (ph - 0.6) / 0.4) : 0, d }; };
  const mix = (f, a, x, y, t) => { a = clamp(a || 0, 0, 1); return { x: lerp(f.x, x || 0, a), y: lerp(f.y, y || 0, a), t: lerp(f.t, t || 0, a), d: f.d }; };
  const fN = mix(foot(0, 3, 3.4), p.qa, p.qx, p.qy, p.qt), fF = mix(foot(1, -3, -3.4), p.za, p.zx, p.zy, p.zt), kN = B(0, -42), kF = B(-2, -43);
  const ik = (k, f) => { let dx = f.x - k.x, dy = -f.y - k.y; const d = Math.hypot(dx, dy) || 1, L1 = 21, L2 = 25, dd = clamp(d, 6, L1 + L2 - 0.3), a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); dx /= d; dy /= d; return { x: k.x + dx * a - dy * h, y: Math.min(-2.2, k.y + dy * a + dx * h), fx: k.x + dx * dd, fy: k.y + dy * dd }; };
  return { S, T, B, H, N, ha, hc, hs, kN, kF, jN: ik(kN, fN), jF: ik(kF, fF), fN, fF, rot, sink };
}

// ---------------------------------------------------------------- the brushes
const REMT = { n: 0 };
// a tube through P [{ x, y, r }], every pixel colored by fn(u: how far along, a: across, -1 the back to 1 the front, ny: how far the surface looks down, x, y, d: how near the edge)
function reMsTube(P, fn, sep = REMS.sep) {
  const SW = PR.SW, n = PR.col.length; if (REMT.n !== n) { REMT.n = n; REMT.d = new Float32Array(n); REMT.a = new Float32Array(n); REMT.u = new Float32Array(n); REMT.y = new Float32Array(n); REMT.r = new Float32Array(n); }
  const { d: D, a: A, u: U, y: Y, r: R } = REMT; let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9; for (const q of P) { mx = Math.min(mx, q.x - q.r); my = Math.min(my, q.y - q.r); Mx = Math.max(Mx, q.x + q.r); My = Math.max(My, q.y + q.r); }
  const [x0, y0, x1, y1] = prBox(mx - 2, my - 2, Mx + 2, My + 2); for (let y = y0; y <= y1; y++) D.fill(9, y * SW + x0, y * SW + x1 + 1); let s0 = 0;
  for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1e-6, L = Math.sqrt(L2), rm = Math.max(a.r, b.r) + 1.6, [i0, j0, i1, j1] = prBox(Math.min(a.x, b.x) - rm, Math.min(a.y, b.y) - rm, Math.max(a.x, b.x) + rm, Math.max(a.y, b.y) + rm);
    for (let y = j0; y <= j1; y++) for (let x = i0; x <= i1; x++) { const px = x + 0.5 + PR.ox - a.x, py = y + 0.5 + PR.oy - a.y; let t = (px * dx + py * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, r = a.r + (b.r - a.r) * t, d = Math.sqrt(ex * ex + ey * ey) / r, i = y * SW + x; if (d < D[i]) { D[i] = d; A[i] = (ex * dy - ey * dx) / L / r; U[i] = s0 + t * L; Y[i] = ey / r; R[i] = r; } }
    s0 += L; }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * SW + x, d = D[i]; if (d > 8) continue; if (d <= 1) { PR.col[i] = fn(U[i], A[i], Y[i], x + PR.ox, y + PR.oy, d); PR.id[i] = PR.cur; } else if ((d - 1) * R[i] <= 1 && PR.id[i] && PR.id[i] !== PR.cur) PR.col[i] = sep; }
}
// one feather: from R along U (its whole length), V half its width toward the edge that trails. T: tones, o: { b: brighter or darker, tip: a color for its end, sharp: how pointed }
function reMsFeather(R, U, V, T, o = {}) {
  let det = U.x * V.y - U.y * V.x; const Lu = Math.hypot(U.x, U.y) || 1e-3; if (Lu < 1.5) return; if (Math.abs(det) / Lu < 0.85) { const s = det < 0 ? -1 : 1; V = { x: -U.y / Lu * 0.85 * s, y: U.x / Lu * 0.85 * s }; det = U.x * V.y - U.y * V.x; }
  const E = { x: R.x + U.x, y: R.y + U.y }, wx = Math.abs(V.x), wy = Math.abs(V.y), [x0, y0, x1, y1] = prBox(Math.min(R.x, E.x) - wx - 1, Math.min(R.y, E.y) - wy - 1, Math.max(R.x, E.x) + wx + 1, Math.max(R.y, E.y) + wy + 1), SW = PR.SW, N = T.length - 1, b = o.b || 0, sh = o.sharp || 0.72, hw = Math.abs(det) / Lu;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5 + PR.ox - R.x, py = y + 0.5 + PR.oy - R.y, k = (px * V.y - py * V.x) / det, w = (U.x * py - U.y * px) / det; if (k < 0 || k > 1) continue; const wd = k > sh ? Math.sqrt(Math.max(0, 1 - ((k - sh) / (1 - sh)) ** 2)) : 1; if (Math.abs(w) > wd) continue;
    const z = w / wd; let l = z * hw < -hw + 1.05 ? N - 1 : z < 0.05 ? 3 : z < 0.3 && hw > 1.6 ? 1 : z > 0.62 ? 0 : 2; l += b + (k > 0.8 ? -0.4 : k < 0.3 ? 0.3 : 0); const i = y * SW + x; PR.col[i] = o.tip && k > 0.9 ? o.tip : T[clamp(Math.round(l), 0, N)]; PR.id[i] = PR.cur;
  }
}
// a long thin plume, two pixels wide, then one: from p, first along (dx, dy), and hanging more and more
function reMsPlume(p, dx, dy, L, hang, T, o = {}) {
  let x = p.x, y = p.y, l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const n = Math.ceil(L); for (let i = 0; i < n; i++) { const k = i / n; dy += hang * 0.05; dx += (o.push || 0) * 0.05; l = Math.hypot(dx, dy) || 1; x += dx / l; y += dy / l; const c = k > 0.86 ? T[3] : k > 0.5 ? T[2] : k > 0.12 ? T[1] : T[0]; prDot({ x, y }, c); if (k < 0.62) prDot(Math.abs(dx) > Math.abs(dy) ? { x, y: y + 1 } : { x: x + 1, y }, T[0]); }
}

// ---------------------------------------------------------------- a wing: shoulder, elbow, wrist, a hand of eight long primaries. o: how far open, how high, how far forward, how far its hanging edge is turned down, how far the hand is bent
function reMsWing(J, o, sd, far) {
  const k = smooth(clamp(o.wo, 0, 1)), e = o.wu * D2R, w = o.ws * D2R, tw = o.wt * D2R, ce = Math.cos(e), se = Math.sin(e), cw = Math.cos(w), sw = Math.sin(w), cT = Math.cos(tw), sT = Math.sin(tw), sh = [5, 55, 4.6 * sd];
  const A = [sw, se * cw, ce * cw * sd], F = [cw, -se * sw, -ce * sw * sd], Nn = [0, -ce, se * sd], C = F.map((f, i) => -f * cT + Nn[i] * sT);
  const WS = 1.36, op = (s, c) => sh.map((v, i) => v + (A[i] * s + C[i] * c) * WS), mx3 = (a, b) => a.map((v, i) => v + (b[i] - v) * k), P = v => { const q = J.B(v[0], -v[1]); return J.T(q.x, q.y, v[2]); };
  const T = REMS, dk = far ? -1 : 0, wb = o.wb || 0, EO = op(9.5, 4), WO = op(21, -2.5), EF = [-8, 49.5, 6 * sd], WF = [6.5, 49, 6.6 * sd], El = mx3(EF, EO), Wr = mx3(WF, WO);
  const under = !far && k > 0.5 && se > 0.35;
  const feather = (rf, df, ro, th, Lf, Lo, wd, Tn, op1) => {          // folded: from rf along df; open: from ro at th degrees from the span
    const a = th * D2R, ca = Math.cos(a), sa = Math.sin(a), dO = A.map((v, i) => v * ca + C[i] * sa), vO = A.map((v, i) => -v * sa + C[i] * ca), r = mx3(rf, ro); let d = mx3(df, dO), v = mx3([0, -1, 0], vO), l = Math.hypot(...d) || 1, L = lerp(Lf, Lo, k); const R = P(r), E = P(r.map((q, i) => q + d[i] / l * L)); l = Math.hypot(...v) || 1; const Q = P(r.map((q, i) => q + v[i] / l * wd)); reMsFeather(R, { x: E.x - R.x, y: E.y - R.y }, { x: Q.x - R.x, y: Q.y - R.y }, Tn, op1);
  };
  prPart(); if (far) prNoRim();
  // the hand: the longest feather is the third; spread, their ends stand apart
  for (let i = 7; i >= 0; i--) { const z = i / 7; feather([4 - i * 1.3, 49.4 - i * 0.25, 6.6 * sd], [-1, -0.2 - z * 0.05, -0.05 * sd], WO.map((v, j) => v + (EO[j] - v) * z * 0.12), lerp(3 + wb, 80 + wb * 0.3, Math.pow(z, 0.92)), 30 - i * 1.6, (33 - Math.abs(i - 2) * 1.7 - (i > 4 ? 1.5 : 0)) * 1.3, lerp(2.15, 2.9, k), T.vane, { b: dk + (i & 1 ? 0 : 0.25), sharp: 0.62, tip: far || i > 3 || k < 0.5 ? 0 : T.vane[5] }); }
  // the arm's own feathers
  for (let i = 0; i < 8; i++) { const z = i / 7, ro = z < 0.6 ? WO.map((v, j) => lerp(v, EO[j], z / 0.6)) : EO.map((v, j) => lerp(v, sh[j], (z - 0.6) / 0.4 * 0.8)); feather([3 - z * 9, 50.4 + z * 1.4, 6.4 * sd], [-1, -0.34 - z * 0.1, 0], ro, lerp(80 + wb * 0.3, 98, z), 17 + z * 2, 28 - z * 3, lerp(2.5, 3.2, k), z > 0.55 ? T.back : T.vane, { b: dk + (z > 0.55 ? 0 : 0.5), sharp: 0.8 }); }
  const p0 = P(sh), p1 = P(El), p2 = P(Wr), p3 = P(mx3(WF, op(21 + 5 * Math.cos(wb * 0.7 * D2R), -2.5 + 5 * Math.sin(wb * 0.7 * D2R)))), S = T.S, Tc = T.cov;
  const arm = () => { if (k > 0.25) reMsTube([{ ...p0, r: 2.7 * S }, { ...p1, r: 1.9 * S }, { ...p2, r: 1.45 * S }, { ...p3, r: 0.9 * S }], (u, a, ny) => Tc[clamp(Math.round((ny < -0.35 ? 5 : ny < 0.15 ? 4 : ny < 0.6 ? 3 : 1) + dk), 0, 5)]); };
  // coverts in two rows, pale, over the roots of both; the arm along the leading edge lies between them
  prPart(); if (far) prNoRim();
  for (let row = 0; row < 2; row++) { if (row) arm(); for (let i = 0; i < 8; i++) { const z = i / 7, ro = z < 0.34 ? WO.map((v, j) => v + A[j] * (0.34 - z) * 18 * Math.cos(wb * D2R) + C[j] * (0.34 - z) * 18 * Math.sin(wb * D2R)) : z < 0.72 ? WO.map((v, j) => lerp(v, EO[j], (z - 0.34) / 0.38)) : EO.map((v, j) => lerp(v, sh[j], (z - 0.72) / 0.28 * 0.8)); if (row) for (let j = 0; j < 3; j++) ro[j] -= C[j] * 1.6; feather([6.6 - z * 12, 50.8 + z * 1.6 - row * -1.2, 6.9 * sd], [-1, -0.5, 0], ro, lerp(46 + wb * 0.6, 96, z), (row ? 6 : 10), (row ? 9 : 16), lerp(2.4, 3.1, k), T.cov, { b: dk + (row ? 1 : 0) + (under ? 0.4 : 0), sharp: 0.7 }); } }
}

function reMsDraw(p, st, o = {}) {
  const J = reMsRig(p), { S, T, B, H, N } = J, C = REMS, at = (q, d = 0, r = 1) => { const z = T(q.x, q.y, d); z.r = r * S; return z; }, V = (x, y) => ({ x, y }), px = p.px || 0, py = p.py || 0, near = { wo: p.wo, wu: p.wu, ws: p.ws, wt: p.wt, wb: p.wb }, farw = { wo: p.vo, wu: p.vu, ws: p.vs, wt: p.vt, wb: p.vb };
  // how big a sheet it needs
  { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const L = [at(N[9]), at(N[5]), at(V(J.jN.fx, J.jN.fy)), at(V(J.jF.fx, J.jF.fy)), at(B(-30, -38)), at(B(8, -56)), H(26, 0), at(V(J.jN.x, J.jN.y)), at(V(J.jF.x, J.jF.y))], w = Math.max(p.wo || 0, p.vo || 0); for (const q of L) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } const m = 28 + 0 * w, c = at(B(5, -55)), R = 62 * S * Math.min(1, w * 1.6) + 6; x0 = Math.min(x0 - m, c.x - R); x1 = Math.max(x1 + m, c.x + R); y0 = Math.min(y0 - m, c.y - R); y1 = Math.max(y1 + 14, w > 0.1 ? Math.min(c.y + R, y1 + 40) : y1 + 14); prBegin(x0, y0, x1, y1); }
  const leg = (K, j, f, d, far) => {
    const dk = far ? -1 : 0, F = V(j.fx, j.fy), G = (x, y, r) => at(V(x, y), d, r), Lg = C.leg, lt = (a, ny) => Lg[clamp((a < -0.3 ? 4 : a < 0.35 ? 2 : 1) + dk, 0, 4)];
    prPart(); if (far) prNoRim();
    // the toes: three long ones and one behind; lifted they hang shut, for a kick they're spread
    const flat = clamp(1 - f.y / 3, 0, 1) * clamp(1 - Math.abs(f.t) / 40, 0, 1), sp = clamp(p.sp || 0, 0, 1), toe = (an, L, dd, back) => {
      const a0 = (back ? 180 - f.t * 0.7 - sp * 44 : f.t + an * (0.25 + 0.75 * sp)) * D2R, a1 = (back ? 180 - f.t * 1.15 - sp * 78 : f.t + an * (0.25 + 0.75 * sp) + (1 - flat) * (sp > 0.5 ? 26 : 30)) * D2R, m = V(F.x + Math.cos(a0) * L * 0.55, F.y + Math.sin(a0) * L * 0.55), e = V(m.x + Math.cos(a1) * L * 0.45, m.y + Math.sin(a1) * L * 0.45); if (flat > 0.5) { m.y = Math.min(m.y, 0); e.y = Math.min(e.y, 0); }
      const q0 = at(F, d, 1), q1 = at(m, d + dd * 0.6, 0.95), q2 = at(e, d + dd, 0.55), LL = Math.hypot(q1.x - q0.x, q1.y - q0.y) + Math.hypot(q2.x - q1.x, q2.y - q1.y); reMsTube([q0, q1, q2], (u, a, ny) => u > LL * 0.72 ? Lg[clamp((ny < 0.1 ? 4 : 2) + dk, 0, 4)] : Lg[clamp((ny < -0.2 ? 3 : 1) + dk, 0, 4)]);
    }; toe(0, 5, 0, true); toe(-27, 8.5, -4.5); toe(27, 8.5, 4.5); toe(0, 10.5, 0);
    // the long bare bone, the heel, and up into the feathers
    prPart(); if (far) prNoRim(); reMsTube([G(j.x, j.y, 1.35), G(lerp(j.x, F.x, 0.5), lerp(j.y, F.y, 0.5), 1.15), G(F.x, F.y, 1.3)], (u, a, ny) => lt(a, ny)); const kx = lerp(K.x, j.x, 0.5), ky = lerp(K.y, j.y, 0.5); reMsTube([G(kx, ky, 1.6), G(j.x, j.y, 1.35)], (u, a, ny) => lt(a, ny)); reMsTube([G(j.x - 0.2, j.y - 0.6, 1.9), G(j.x + 0.1, j.y + 0.8, 1.8)], (u, a, ny) => Lg[clamp((ny < -0.2 && a < 0.4 ? 4 : a < 0.3 ? 2 : 1) + dk, 0, 4)]);
    prPart(); if (far) prNoRim(); const Tb = C.back; reMsTube([G(K.x, K.y, 5.4), G(lerp(K.x, j.x, 0.34), lerp(K.y, j.y, 0.34), 3.7), G(lerp(K.x, j.x, 0.64), lerp(K.y, j.y, 0.64), 1.7)], (u, a, ny) => { const rg = ((u + a * 2.5) % 5) / 5; return Tb[clamp(Math.round((a < -0.45 ? 4 : a < 0.1 ? 3 : a < 0.6 ? 2 : 1) + (rg > 0.75 ? 1 : rg < 0.2 ? -1 : 0) + dk), 0, 6)]; });
  };
  const wing = (w, sd, far) => reMsWing(J, w, sd, far);
  if (p.vo > 0.06) wing(farw, -1, true);
  leg(J.kF, J.jF, J.fF, -3.4, true);
  // the tail, and the long loose feathers off its back
  prPart(); for (let i = 0; i < 4; i++) { const r = at(B(-15, -42.5 + i * 0.8)), e = at(B(-31 + i * 1.6, -38.5 + i * 2.4)), n = Math.hypot(e.x - r.x, e.y - r.y) || 1; reMsFeather(r, V(e.x - r.x + px * 0.3, e.y - r.y + py * 0.3), V(-(e.y - r.y) / n * 2.2 * -1, (e.x - r.x) / n * 2.2), C.vane, { b: 0.4 }); }
  // the body: deep in the chest, thin to the tail
  const br = 1 + 0.035 * (p.breath || 0), up = p.puff || 0; prPart();
  reMsTube([at(B(-21, -41.5), 0, 2.6), at(B(-15, -44), 0, 6), at(B(-8, -46.2), 0, 8.6 * br), at(B(0, -49), 0, 9.6 * br), at(B(6, -53), 0, 8.4 * br), at(B(9, -56.5), 0, 6.6)], (u, a, ny) => {
    const row = Math.floor((a + 1) * 4.4), f = (u / 6.2 + (row & 1) * 0.5) % 1, l = (a < -0.72 ? 5 : a < -0.36 ? 4 : a < 0.12 ? 3 : a < 0.5 ? 2 : a < 0.82 ? 1 : 0) + (a < 0.6 ? (f > 0.74 ? 0.9 : f < 0.16 ? -1 : 0) : 0); if (u > 40 * S - 8 && a > 0.05 - (u - 40 * S + 8) * 0.03) return C.neck[clamp(Math.round((a > 0.8 ? 1 : a > 0.45 ? 3 : 4) - (f < 0.2 ? 1 : 0)), 0, 5)]; return C.back[clamp(Math.round(l), 0, 6)]; });
  leg(J.kN, J.jN, J.fN, 3.4, false);
  // the neck: pale in front with two rows of dashes, a slate back
  const NP = N.map((q, i) => at(q, 0, i === 0 ? lerp(6.7, 5.4, clamp(p.neck, 0, 1)) : lerp(lerp(6.1, 4.3, clamp(p.neck, 0, 1)), 2.15, Math.pow(i / 9, lerp(0.62, 0.8, clamp(p.neck, 0, 1)))))); let LN = 0; for (let i = 1; i < 10; i++) LN += Math.hypot(NP[i].x - NP[i - 1].x, NP[i].y - NP[i - 1].y);
  // the plumes that hang from its chest, behind the neck's front edge and over the body
  const chest = (i, d) => { const b = at(B(10.5 - i * 2.1, -53 + i * 1.3), d), L = [15, 21, 13, 18, 11][i] * S; return [b, V([-1, 2.6, 2.2, 6, 6.4][i] + px * 0.8, L + py * 0.5)]; };
  prPart(); prNoRim(); for (let i = 4; i >= 0; i--) { const [b, U] = chest(i, 2), n = Math.hypot(U.x, U.y); reMsFeather(b, U, V(U.y / n * 1.7, -U.x / n * 1.7), C.neck, { b: [0, -1, 0, -2, -1][i], sharp: 0.3 }); }
  prPart(); reMsTube(NP, (u, a, ny, x, y) => { const k = u / LN; if (p.neck > 0.4 && k < 0.16 && a < 0.62 - k * 5.5) { const g = (u / 5 + (a > -0.2 ? 0.5 : 0)) % 1; return C.back[clamp((a < -0.6 ? 5 : a < -0.2 ? 4 : 3) - (g < 0.22 ? 1 : 0), 0, 6)]; } const f = a > 0.62 ? 4 : a > -0.12 ? 5 : a > -0.42 ? 3 : 0; let l = f; if (k > 0.1 && k < 0.93) { if (a > 0.02 && a < 0.36 && u % 8 < 4.6) return C.ink; if (k < 0.75 && a > 0.5 && a < 0.86 && (u + 4) % 8 < 4.2) return C.ink; } if (a <= -0.42) { const f2 = (u / 5 + (a < -0.7 ? 0.5 : 0)) % 1; return C.back[clamp((ny < -0.75 ? 6 : ny < -0.4 ? 4 : a < -0.78 ? 1 : 3) - (f2 < 0.2 ? 1 : 0), 0, 6)]; } if (ny > 0.6) l -= 2; else if (ny > 0.2 && a > 0.6) l -= 1; return C.neck[clamp(l, 0, 5)]; }, p.neck > 0.4 ? C.back[2] : REMS.sep);
  // the long plumes over the tail
  prPart(); prNoRim(); for (let i = 0; i < 4; i++) { const b = at(B(-1 - i * 3.2, -56.5 + i * 2.2), 3); reMsPlume(b, 1 + px * 0.02, 0.32 + i * 0.07 + py * 0.03, (27 - i * 2) * S, 0.18 + py * 0.02, [C.back[2], C.back[4], C.back[5], C.back[6]], { push: px * 0.03 }); }
  // the crest: three black plumes with pale ends
  const cr = clamp(p.crest || 0, 0, 1.2), cq = (x, y) => H(x, y, 0), c0 = cq(-2.6, -1.6), c1 = cq(-8, -1.6), bx = c1.x - c0.x, by = c1.y - c0.y; prPart(); prNoRim(); const Tc = [C.ink, C.back[1], C.back[3], C.back[6]];
  for (let i = 0; i < 3; i++) { const a = (i * 12 - 6 - cr * (30 - i * 9)) * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = bx * ca - by * sa, dy = bx * sa + by * ca; reMsPlume(V(c0.x, c0.y + i * 0.8), dx + px * 0.16, dy + py * 0.12, (25 - i * 5) * S, 0.62 * (1 - cr * 0.42) + py * 0.03, Tc, { push: px * 0.04 }); }
  // the head: white crown and cheek, one black stripe through the eye
  const hR = (x, y, r) => { const q = H(x, y); q.r = r * S; return q; }; prPart();
  reMsTube([hR(3.4, 0.4, 2.5), hR(9, 0.7, 1.95), hR(17, 1.1, 1.15), hR(25, 1.4, 0.5)], (u, a, ny) => { const k = u / (22 * S); if (k > 0.84) return C.beak[a < 0.2 ? 5 : 3]; return C.beak[a < -0.5 ? 5 : a < 0.05 ? 4 : a < 0.42 ? 2 : 1]; }); prPart(); const beakId = PR.cur - 1;
  reMsTube([hR(-3.6, -0.5, 2.6), hR(0.4, -0.5, 3.3), hR(3.8, 0.2, 2.5)], (u, a, ny) => (a < -0.55 ? C.neck[5] : a < 0.02 && u < 6.2 * S ? C.ink : a < 0.6 ? C.neck[5] : C.neck[3]));
  prPart(); const eyeId = PR.cur, ey = H(1.5, -0.7, 2.6); { const X = Math.round(ey.x), Y = Math.round(ey.y); for (const [i, j, c] of [[-1, -1, C.ink], [0, -1, C.ink], [1, -1, C.ink], [2, 0, C.ink], [-1, 1, C.ink], [0, 1, C.ink], [-1, 0, C.eye], [0, 0, C.eyeHi], [1, 0, C.eye]]) prDot({ x: X + i + 0.5, y: Y + j + 0.5 }, c); }
  if (p.wo > 0.02 || p.vo <= 0.06 || true) wing(near, 1, false);
  // in the mist it goes pale and flat, all but its eye and the edge of its beak
  const g = clamp(p.ghost || 0, 0, 1); if (g > 0.02) { const M = C.mist, k = g * 0.86; for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x, c = PR.col[i]; if (!c || PR.id[i] === eyeId) continue; const r = c & 255, gg = c >> 8 & 255, b = c >> 16 & 255, l = (r * 0.3 + gg * 0.5 + b * 0.2) / 255; if (PR.id[i] === beakId && l > 0.8) continue; const m = M[Math.min(4, Math.floor(l * 5.2))]; PR.col[i] = packRGB(Math.round(r + (m[0] - r) * k), Math.round(gg + (m[1] - gg) * k), Math.round(b + (m[2] - b) * k)); } }
  sprKeep(st, g < 0.5, o.tint, '#d8f0ff'); st.glow = []; return st;
}
{
  const E = { adv: 0, bx: 0, crouch: 0, lean: 0, tilt: 0, neck: 0, neckA: 0, tall: 0, dip: 0, head: 0, crest: 0, air: 0, yaw: 10, hyaw: 0, stp: 0, sp: 0, qa: 0, qx: 3, qy: 0, qt: 0, za: 0, zx: -3, zy: 0, zt: 0, wo: 0, wu: 0, ws: 0, wt: 20, wb: 0, ghost: 0, puff: 0, px: 0, py: 0, gz: 0 };
  // both wings do the same unless a pose says so
  const W = o => { for (const [n, f] of [['wo', 'vo'], ['wu', 'vu'], ['ws', 'vs'], ['wt', 'vt'], ['wb', 'vb']]) if (o[f] === undefined) o[f] = o[n] === undefined ? E[n] : o[n]; return o; }, L = {
    idle: {}, home: {}, down: { crouch: 36, lean: 10, neck: 0.6, neckA: 24, head: 6, wo: 0.2 },
    // in the mist: on one leg, the head down between its shoulders
    msMist: { qa: 1, qx: 5, qy: 27, qt: 82, neck: -1.12, head: 2, lean: -9, crouch: 1, ghost: 1, yaw: 6 },
    // ---- over to them: down with the wings up, off on one beat, gliding with its feet in front of it
    rmGather: { crouch: 14, lean: 12, neck: -0.7, wo: 0.8, wu: 58, ws: -8, wt: 12, crest: 0.4, qa: 1, za: 1 },
    rmLeap: { adv: 0.34, air: 15, lean: -4, neck: -0.5, wo: 1, wu: -34, ws: -6, wt: 24, crest: 0.6, qa: 1, qx: -14, qy: 4, qt: 60, za: 1, zx: -20, zy: 2, zt: 66 },
    rmGlide: { adv: 0.78, air: 14, lean: -16, neck: -0.5, wo: 1, wu: 34, ws: -4, wt: 10, crest: 0.7, qa: 1, qx: 12, qy: 14, qt: 26, za: 1, zx: 4, zy: 12, zt: 34, yaw: 12 },
    rmLand: { adv: 1, crouch: 13, lean: -4, bx: -3, neck: -0.7, wo: 0.9, wu: 48, ws: -18, wt: 8, crest: 0.8, qa: 1, qx: 9, za: 1, zx: -5 },
    // Talon Kicks: the body goes back, the leg comes through in front. A V with a neck in it
    rmK1a: { adv: 1, crouch: 5, lean: -26, bx: -9, neck: -0.5, tall: 0.5, head: 8, wo: 0.75, wu: 36, ws: -34, wt: 6, crest: 0.9, qa: 1, qx: 9, qy: 25, qt: 40, za: 1, zx: -5, sp: 0.4 },
    rmK1b: { adv: 1, crouch: 9, lean: -34, bx: -12, neck: -0.7, tall: 0.4, head: 12, wo: 0.85, wu: 50, ws: -38, wt: 6, crest: 1, qa: 1, qx: 6, qy: 33, qt: 12, za: 1, zx: -5, sp: 0.8 },
    rmK1: { adv: 1, crouch: 2, lean: -44, bx: -6, neck: -0.2, tall: 0.75, head: 30, wo: 0.9, wu: 24, ws: -30, wt: 10, crest: 1, qa: 1, qx: 40, qy: 14, qt: -34, za: 1, zx: -4, sp: 1 },
    rmK1c: { adv: 1, crouch: 5, lean: -28, bx: -3, neck: -0.3, tall: 0.6, head: 26, wo: 0.8, wu: 12, ws: -26, wt: 14, crest: 0.9, qa: 1, qx: 36, qy: 6, qt: 8, za: 1, zx: -4, sp: 1 },
    rmK2b: { adv: 1, air: 7, lean: -34, bx: -4, neck: -0.6, tall: 0.5, head: 18, wo: 0.95, wu: 46, ws: -30, wt: 8, crest: 1, qa: 1, qx: 16, qy: 6, qt: 50, za: 1, zx: 10, zy: 36, zt: 10, sp: 0.8 },
    rmK2: { adv: 1, air: 7, lean: -46, bx: -1, neck: -0.2, tall: 0.75, head: 32, wo: 1, wu: 16, ws: -28, wt: 14, crest: 1, qa: 1, qx: 10, qy: 4, qt: 66, za: 1, zx: 43, zy: 15, zt: -34, sp: 1 },
    rmK2c: { adv: 1, air: 2, lean: -24, bx: 0, neck: -0.3, tall: 0.6, head: 24, wo: 0.9, wu: -12, ws: -20, wt: 20, crest: 0.9, qa: 1, qx: 2, qy: 0, za: 1, zx: 36, zy: 12, zt: 10, sp: 1 },
    rmK3a: { adv: 1, crouch: 19, lean: 14, bx: -2, neck: -0.9, head: 0, wo: 1, wu: 70, ws: -12, wt: 6, crest: 0.8, qa: 1, qx: 8, za: 1, zx: -4 },
    rmK3b: { adv: 0.97, air: 25, lean: -12, bx: -4, neck: -0.6, head: 14, wo: 1, wu: -40, ws: -8, wt: 26, crest: 1, qa: 1, qx: 2, qy: 26, qt: 74, za: 1, zx: -4, zy: 22, zt: 78, sp: 0.2 },
    rmK3c: { adv: 0.98, air: 31, lean: -34, bx: -8, neck: -0.7, tall: 0.4, head: 34, wo: 1, wu: 60, ws: -26, wt: 6, crest: 1, qa: 1, qx: 12, qy: 58, qt: 20, za: 1, zx: 8, zy: 54, zt: 24, sp: 0.7 },
    rmK3: { adv: 1, air: 12, lean: -52, bx: -4, neck: -0.2, tall: 0.7, head: 44, wo: 1, wu: 44, ws: -36, wt: 8, crest: 1, qa: 1, qx: 41, qy: 7, qt: -26, za: 1, zx: 39, zy: 18, zt: -34, sp: 1 },
    rmK3d: { adv: 1, crouch: 9, lean: -10, bx: 6, neck: -0.7, head: 12, wo: 1, wu: 20, ws: -20, wt: 14, crest: 0.9, qa: 1, qx: 30, qy: 0, za: 1, zx: 24, zy: 0, sp: 1 },
    // ---- back out of reach: one beat, a glide, and down with the toes last
    rmBack1: { adv: 1, crouch: 15, lean: -6, bx: -5, neck: -0.6, wo: 0.95, wu: 62, ws: -4, wt: 10, crest: 0.6, qa: 1, qx: 8, za: 1, zx: -4 },
    rmBack2: { adv: 0.6, air: 16, lean: -12, neck: -0.4, wo: 1, wu: -36, ws: 14, wt: 30, crest: 0.5, qa: 1, qx: 12, qy: 6, qt: 60, za: 1, zx: 4, zy: 5, zt: 66 },
    rmBack3: { adv: 0.18, air: 11, lean: -8, neck: -0.3, wo: 1, wu: 30, ws: 4, wt: 12, crest: 0.4, qa: 1, qx: 6, qy: 9, qt: 74, za: 1, zx: -4, zy: 7, zt: 78 },
    rmBack4: { crouch: 9, lean: 4, neck: -0.4, wo: 0.8, wu: 44, ws: -8, wt: 10, crest: 0.3, qa: 1, za: 1 },
    // ---- Frost Gust: turned to them, both wings hung out like a black M; they shake; then both come forward and down and it's pushed back a step by them
    rmG1: { yaw: 34, crouch: 6, lean: 4, neck: -0.6, wo: 0.55, wu: 22, ws: 4, wt: 60, wb: 30, crest: 0.4, qa: 1, za: 1 },
    rmG2: { yaw: 52, crouch: 1, lean: -8, bx: -2, neck: -0.35, tall: 0.4, head: 10, wo: 1, wu: 36, ws: -6, wt: 78, wb: 40, crest: 0.9, qa: 1, za: 1 },
    rmG3: { yaw: 54, crouch: 0, lean: -13, bx: -5, neck: -0.4, tall: 0.5, head: 14, wo: 1, wu: 46, ws: -14, wt: 80, wb: 38, crest: 1, qa: 1, za: 1 },
    rmG4: { yaw: 24, crouch: 9, lean: 16, bx: 4, neck: -0.7, head: 0, wo: 1, wu: 8, ws: 48, wt: 66, wb: 12, crest: 0.8, qa: 1, za: 1 },
    rmG5: { yaw: 14, crouch: 11, lean: 18, bx: -4, neck: -0.75, head: -4, wo: 1, wu: -8, ws: 66, wt: 50, wb: 4, crest: 0.6, qa: 1, qx: -2, za: 1, zx: -9 },
    rmG6: { yaw: 56, crouch: -1, lean: -18, bx: -16, neck: -0.45, tall: 0.6, head: 18, wo: 1, wu: 58, ws: -18, wt: 80, wb: 34, crest: 1, qa: 1, qx: -5, za: 1, zx: -16 },
    rmG7: { yaw: 22, crouch: 13, lean: 24, bx: -4, neck: -0.8, head: -4, wo: 1, wu: 6, ws: 54, wt: 64, wb: 8, crest: 0.8, qa: 1, qx: -4, za: 1, zx: -16 },
    rmG8: { yaw: 12, crouch: 15, lean: 24, bx: -16, neck: -0.85, head: -8, wo: 1, wu: -10, ws: 70, wt: 46, wb: 0, crest: 0.5, qa: 1, qx: -11, za: 1, zx: -21 },
    rmG9: { yaw: 14, crouch: 8, lean: 8, bx: -10, neck: -0.5, wo: 0.42, wu: 22, ws: -14, wt: 24, crest: 0.3, qa: 1, qx: -5, za: 1, zx: -15 },
    // ---- Wing Buffet: beside them with one wing up like a lifted cloak and the other low, the head held high out of the way
    rmB1: { adv: 0.5, air: 13, lean: 2, neck: -0.2, tall: 0.5, wo: 1, wu: -30, ws: -4, wt: 24, crest: 0.6, qa: 1, qx: -10, qy: 5, qt: 60, za: 1, zx: -16, zy: 4, zt: 66 },
    rmB2: { adv: 0.96, crouch: 8, lean: -2, bx: -4, tall: 1, neck: 0, head: 22, wo: 1, wu: 62, ws: -4, wt: 14, wb: 10, vo: 1, vu: 4, vs: 50, vt: 60, vb: 20, crest: 1, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB3: { adv: 1, crouch: 5, lean: -10, bx: -7, tall: 1, head: 30, wo: 1, wu: 82, ws: -10, wt: 10, wb: 4, vo: 1, vu: -8, vs: 46, vt: 60, vb: 16, crest: 1, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB4: { adv: 1, crouch: 13, lean: 15, bx: 3, tall: 0.9, head: 34, wo: 1, wu: -14, ws: 58, wt: 48, wb: 52, vo: 1, vu: 44, vs: 10, vt: 20, vb: 10, crest: 0.9, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB5: { adv: 1, crouch: 13, lean: 12, bx: 4, tall: 0.95, head: 30, wo: 1, wu: -30, ws: 70, wt: 44, wb: 66, vo: 1, vu: 66, vs: -6, vt: 12, vb: 4, crest: 0.9, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB6: { adv: 1, crouch: 8, lean: -4, bx: 0, tall: 1, head: 28, wo: 1, wu: -34, ws: -6, wt: 26, wb: 10, vo: 1, vu: 80, vs: 4, vt: 10, vb: 0, crest: 1, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB7: { adv: 1, crouch: 17, lean: 20, bx: 6, tall: 0.85, head: 38, wo: 0.9, wu: 24, ws: -26, wt: 16, wb: 6, vo: 1, vu: -12, vs: 60, vt: 48, vb: 52, crest: 0.9, qa: 1, qx: 9, za: 1, zx: -8 },
    rmB8: { adv: 1, crouch: 17, lean: 15, bx: 6, tall: 0.9, head: 32, wo: 0.9, wu: 40, ws: -20, wt: 14, wb: 4, vo: 1, vu: -26, vs: 70, vt: 44, vb: 64, crest: 0.8, qa: 1, qx: 9, za: 1, zx: -8 },
    // ---- Hide in Mist: it stands up tall and listens, draws one leg up, lets its head down between its shoulders
    rmH1: { tall: 1, head: 6, lean: -5, crouch: -1, crest: 0.3, yaw: 8 },
    rmH2: { tall: 0.8, head: 4, lean: -7, qa: 1, qx: 4, qy: 9, qt: 76, za: 0, crest: 0.1, ghost: 0.25, yaw: 7 },
    rmH3: { tall: 0.1, neck: -0.6, head: 3, lean: -9, qa: 1, qx: 6, qy: 26, qt: 84, ghost: 0.65, yaw: 6 },
    // ---- the Spear Lunge: slowly down until its heels are under its chest and its neck is a Z; then one straight line
    rmL1: { adv: 0.08, crouch: 7, lean: 6, neck: -0.5, head: 2, qa: 1, qx: 8, za: 1, zx: -5, crest: 0.2, ghost: 0.35 },
    rmL2: { adv: 0.16, crouch: 17, lean: 10, bx: -1, neck: -0.95, head: 2, qa: 1, qx: 8, za: 1, zx: -7, crest: 0.05 },
    rmL3: { adv: 0.18, crouch: 23, lean: 15, bx: -2, neck: -1.12, head: 3, qa: 1, qx: 8, za: 1, zx: -8 },
    rmL4: { adv: 0.17, crouch: 26, lean: 17, bx: -6, neck: -1.25, head: 5, qa: 1, qx: 7, za: 1, zx: -9 },
    rmL5: { adv: 0.16, crouch: 28, lean: 18, bx: -11, neck: -1.25, head: 6, qa: 1, qx: 6, za: 1, zx: -10, crest: 0 },
    rmLunge: { adv: 1, crouch: 21, lean: 32, bx: 0, neck: 1.05, neckA: 5, head: 0, px: 20, py: -14, wo: 0.16, wu: -20, ws: -50, crest: 0, qa: 1, qx: -44, qy: 17, qt: 168, za: 1, zx: -46, zy: 10, zt: 160, yaw: 4 },
    rmLunge2: { adv: 1.03, crouch: 23, lean: 33, bx: 1, neck: 1.05, neckA: 6, head: 0, px: 10, py: -6, wo: 0.3, wu: -10, ws: -46, qa: 1, qx: 14, qy: 0, qt: 0, za: 1, zx: -44, zy: 1, zt: 60, yaw: 4, crest: 0.1 },
    rmLunge3: { adv: 1.02, crouch: 23, lean: 30, bx: 3, neck: 0.98, neckA: 5, head: 0, wo: 0.35, wu: 0, ws: -40, qa: 1, qx: 14, za: 1, zx: -36, zy: 0, zt: 0, yaw: 4, crest: 0.3 },
    rmYank: { adv: 1, crouch: 16, lean: 6, bx: -4, neck: -0.7, head: -2, wo: 0.5, wu: 20, ws: -20, wt: 14, qa: 1, qx: 12, za: 1, zx: -20, crest: 0.8 },
    // out of the mist: struck up close, everything stands up at once, and then it's already down
    rmWake: { crouch: 10, lean: -14, bx: -6, neck: -1, head: 0, wo: 0.7, wu: 48, ws: -24, wt: 10, crest: 1.2, qa: 1, qx: 8, qy: 6, qt: 30, za: 0, yaw: 6 },
    rmWake2: { adv: 0.05, crouch: 26, lean: 17, bx: -9, neck: -1.25, head: 5, wo: 0.2, wu: 10, ws: -30, crest: 0.6, qa: 1, qx: 13, za: 1, zx: -8, yaw: 5 },
    // ---- life
    rmWalk: { neck: -0.12, stp: 0.75, yaw: 8 }, rmStop: { tall: 0.75, stp: 0.75, head: 4, yaw: 8 }, rmFreeze: { tall: 0.55, neck: -0.1, head: 6, yaw: 10 },
    rmF1: { crouch: 10, lean: -8, neck: -0.4, tall: 0.7, head: -8, wo: 0.7, wu: 26, ws: -20, wt: 20, vo: 0.4, crest: 1, qa: 1, qx: -12, qy: 0, za: 1, zx: -3 },
    rmF2: { crouch: 27, lean: 3, neck: 0, tall: 0.9, head: -4, wo: 0.8, wu: -6, ws: -24, wt: 30, vo: 0.3, crest: 0.6, qa: 1, qx: -17, za: 1, zx: 8 },
    rmF3: { crouch: 38, lean: 8, neck: 0, tall: 0.7, head: 10, wo: 0.6, wu: -16, ws: -28, wt: 30, vo: 0.2, crest: 0.2, qa: 1, qx: -15, za: 1, zx: 14 },
    rmF4: { crouch: 40, lean: 12, neck: 0.9, neckA: 19, head: 4, wo: 0.5, wu: -20, ws: -30, wt: 30, vo: 0.2, qa: 1, qx: -15, za: 1, zx: 14 },
    rmHurt: { lean: -20, neck: -0.8, head: -12, wo: 0.7, wu: 34, ws: -20, wt: 16, vo: 0.2, crest: 1, crouch: 5 },
  };
  for (const k in L) L[k] = Object.assign({}, W(L[k])); const P = ART.stalker.poses;
  // the poses of before that something may still ask for: the same wings on both sides, and nothing missing
  for (const k in P) { const q = P[k]; if (L[k]) continue; for (const c in E) if (q[c] === undefined) q[c] = E[c]; W(q); }
  const all = {}; for (const c in P.idle) if (typeof P.idle[c] === 'number' && E[c] === undefined) all[c] = 0; for (const k in L) P[k] = Object.assign({}, all, E, L[k]);
}
ART.stalker.draw = reMsDraw; if (ART.stalker.poses._sm) ART.stalker.poses._sm.lag = { crest: 0.07 };

// ---------------------------------------------------------------- what it leaves behind: water lying flat, and ice as thin as paper
const REMS_W = ['#0b1522', '#182a3d', '#2c475e', '#547b94', '#a3c6d6', '#eff9fc'], reMsV = (x, y, s) => A2FX.vn(x, y, s);
// the floor wet there: a long low puddle that has the sky in it     { x, y, w: half as long, h: half as deep, t0, life, floor: true }
FX_KINDS.reMsFilm = (q, e, u, dt) => {
  const M = reMsWorld(), G = RE_G(), k = easeOut(clamp(dt / 0.18, 0, 1)), go = 1 - smooth(bxFade(u, 0.55)), sd = e.seed || 1, H = e.h || 6; for (let j = -H; j <= H; j++) {
    const f = Math.sqrt(Math.max(0, 1 - (j / (H + 0.5)) ** 2)), w = e.w * k * go * f * (0.66 + 0.62 * reMsV((j + 40) * 0.45, sd * 3, sd)), sx = e.w * 0.3 * (hash2(j >> 1, 5, sd) - 0.5), y = Math.round(e.y + j), x0 = Math.max(0, Math.round(e.x + sx - w)), W = Math.min(AW - x0, Math.round(w * 2)), sy = clamp(y - 206 + 26, 0, 150); if (W < 3) continue;
    if (M) { q.drawImage(M.c, x0, sy, W, 1, x0, y, W, 1); const a0 = q.globalAlpha; q.globalAlpha = a0 * 0.5; q.fillStyle = REMS_W[1]; q.fillRect(x0, y, W, 1); q.globalAlpha = a0; } else { q.fillStyle = REMS_W[2]; q.fillRect(x0, y, W, 1); } if (j < 1 - H) { q.fillStyle = G[0]; q.fillRect(x0, y, W, 1); } q.fillStyle = REMS_W[j < 0 ? 2 : 4]; q.fillRect(x0, y, 1, 1); q.fillRect(x0 + W - 1, y, 1, 1); if (j === H - 1) { q.fillStyle = REMS_W[4]; q.fillRect(Math.round(x0 + W * 0.2), y, Math.round(W * 0.35), 1); }
  }
};
// plates of it lying about, slid out from where they broke. One white edge each     { x, y, w, h, n, dir, r, t0, life, floor: true }
FX_KINDS.reMsFloes = (q, e, u, dt) => {
  const sd = (e.seed || 1) + 60, gone = bxFade(u, 0.6), k = 1 - Math.exp(-dt * 7); if (!e.P) e.P = Array.from({ length: e.n || 9 }, (_, i) => { const h = j => hash2(i, j, sd), a = h(1) * TAU, d = Math.sqrt(h(2)), r = (e.r || 9) * (0.5 + 0.9 * h(3)), m = 5 + Math.floor(h(4) * 2), a0 = h(5) * TAU; return { x: Math.cos(a) * d * e.w + (e.dir || 0) * e.w * 0.5 * h(6), y: Math.sin(a) * d * e.h, g: h(7), o: 0.25 + 0.3 * h(8), c: h(9), V: Array.from({ length: m }, (_, z) => { const b = a0 + z / m * TAU, R = r * (0.7 + 0.5 * hash2(i * 9 + z, 3, sd)); return [Math.cos(b) * R, Math.sin(b) * R * 0.36]; }) }; }).sort((a, b) => a.y - b.y);
  for (const p of e.P) { if (p.g < gone * 1.04) continue; const X = e.x + p.x * (p.o + (1 - p.o) * k), Y = e.y + p.y * (p.o + (1 - p.o) * k), S = 1 - 0.35 * clamp((gone - p.g + 0.3) / 0.3, 0, 1), V = p.V.map(([a, b]) => [X + a * S, Y + b * S]); rePoly(q, V.map(([a, b]) => [a + 1, b + 2]), REMS_W[0]); rePoly(q, V, REMS_W[p.c > 0.6 ? 3 : 2]); const M = V.length; let far = 0; for (let i = 0; i < M; i++) if (V[i][1] + V[(i + 1) % M][1] < V[far][1] + V[(far + 1) % M][1]) far = i; const A = V[far], B = V[(far + 1) % M]; reMsLine(q, A, B, REMS_W[5]); reMsLine(q, B, V[(far + 2) % M], REMS_W[4]); }
};
const reMsLine = (q, a, b, c) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); q.fillStyle = c; for (let i = 0; i <= n; i++) q.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), 1, 1); };
// something came down in it: the water is pushed out flat to both sides, two low swells that run away from each other     { x, y, w, h, dir: which side gets more }
FX_KINDS.reMsSplat = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 20, T = REMS_W, c = 0.12 + 0.8 * easeOut(clamp(dt / 0.36, 0, 1)), H = e.h * (1 - Math.pow(u, 1.5)); for (let x = -Math.ceil(e.w); x <= e.w; x++) { const s = x < 0 ? -1 : 1, z = Math.abs(x) / e.w, m = 1 + 0.35 * s * (e.dir || 0), g = (z - c) / (z > c ? 0.13 : 0.3), h = H * m * Math.exp(-g * g) * (0.65 + 0.7 * reMsV(x * 0.2 + 60, dt * 5, sd)); if (h < 1) continue; const n = Math.round(h), X = Math.round(e.x + x), Y = Math.round(e.y); for (let j = 0; j < n; j++) fxPx(q, X, Y - j, T[n - j === 1 ? 5 : n - j === 2 ? 4 : j < n * 0.45 ? 1 : (n - j < 5 && s * (e.x > 0 ? 1 : 1) < 0 ? 3 : 2)]); fxPx(q, X, Y + 1, T[0]); }
});
// a few drops, no two alike     { x, y, dir, n, h, w, lean }
FX_KINDS.reMsBits = (q, e, u, dt) => { const sd = (e.seed || 1) + 90; for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, sd), s = dt - 0.05 * h(1); if (s < 0) continue; const vy = (e.h || 30) * 5.2 * (0.4 + 0.6 * h(2)), z = (e.up || 0) * h(8) + vy * s - 420 * s * s; if (z < 0) continue; const x = Math.round(e.x + (h(3) * 2 - 1) * (e.w || 6) + ((e.dir || 0) * (e.lean || 40) * (0.3 + h(4)) + (h(5) - 0.5) * 50) * s * 2.2), y = Math.round(e.y - z), r = h(6) > 0.7 ? 2 : 1, st = vy - 840 * s; q.fillStyle = REMS_W[2]; q.fillRect(x, y, r + 1, r + (Math.abs(st) > 90 ? 2 : 1)); q.fillStyle = REMS_W[h(7) > 0.5 ? 5 : 4]; q.fillRect(x, y, r, 1); } };
// one drop that falls     { x, y: from, y1: to, t0, life }
FX_KINDS.reMsDrop = (q, e, u, dt) => { const T = Math.sqrt(Math.max(1, e.y1 - e.y) / 300), x = Math.round(e.x); if (dt < T) { const y = Math.round(e.y + 300 * dt * dt); q.fillStyle = REMS_W[4]; q.fillRect(x, y - 1, 1, 1); q.fillStyle = REMS_W[5]; q.fillRect(x, y, 2, 2); q.fillStyle = REMS_W[2]; q.fillRect(x, y + 2, 2, 1); return; } const s = dt - T; if (s > 0.42) return; const w = 3 + 15 * easeOut(s / 0.42), y = Math.round(e.y1); q.fillStyle = REMS_W[s < 0.22 ? 5 : 4]; q.fillRect(Math.round(x - w), y, Math.round(w * 0.5), 1); q.fillRect(Math.round(x + w * 0.45), y, Math.round(w * 0.6), 1); if (s < 0.12) q.fillRect(x, Math.round(y - 4 * Math.sin(Math.PI * s / 0.12)) - 1, 1, 2); };

// ---------------------------------------------------------------- Talon Kicks: a pane of ice stands up behind them, clawed through three times, and slides apart along the cuts
function reMsPaneArt(R, last, seed) {          // each pixel: which strip it is, what color. Worked out once
  const W = Math.round(R * (last ? 1.5 : 0.95)), H = Math.round(R * (last ? 1.55 : 1.3)), O = [[-0.44, 0], [-0.52, 0.5], [-0.4, 0.86], [-0.12, 0.93], [0.1, 1], [0.36, 0.8], [0.52, 0.62], [0.47, 0.2], [0.4, 0]], n = last ? 5 : 4, id = new Int8Array(W * H).fill(-1), c = new Uint8Array(W * H), sd = seed + 11, an = last ? 0.12 : seed & 1 ? 0.62 : -0.62, gap = last ? 1.7 : 1.3;
  const inn = (x, y) => { let r = false; for (let i = 0, j = O.length - 1; i < O.length; j = i++) if ((O[i][1] > y) !== (O[j][1] > y) && x < (O[j][0] - O[i][0]) * (y - O[i][1]) / (O[j][1] - O[i][1]) + O[i][0]) r = !r; return r; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / W - 0.5, y = 1 - (j + 0.5) / H; if (!inn(x, y)) continue; const o = j * W + i, X = i - W / 2, Y = j - H * 0.5, a = X * Math.cos(an) + Y * Math.sin(an) + 1.6 * Math.sin((X * -Math.sin(an) + Y * Math.cos(an)) * 0.12), z = (a / W + 0.5) * n, s = clamp(Math.floor(z), 0, n - 1), f = (z - s) / n * W; const cut = s > 0 && f < gap; id[o] = s;
    const top = !inn(x, y + 2.2 / H), top2 = !inn(x, y + 4 / H), side = !inn(x + 1.8 / W, y), sh = (X * 0.8 + Y * 0.55 + 200) / (R * 0.62), g = sh - Math.floor(sh); c[o] = cut ? (f < gap * 0.5 ? 5 : 0) : top ? 5 : top2 ? 4 : side ? 4 : (f > W / n - 1.4 && s < n - 1) ? 0 : g < 0.2 ? 3 : g < 0.34 ? 2 : g > 0.9 ? 2 : y < 0.12 ? 0 : 1; if (c[o] === 1 && hash2(i >> 1, j >> 1, sd) > 0.94) c[o] = 2; }
  return { W, H, id, c, n, an };
}
FX_KINDS.reMsPane = EnPaint.wrap((q, e, u, dt) => {
  const last = e.i > 1, A = e.A || (e.A = reMsPaneArt(e.R, last, e.i)), D = e.dir, { W, H, id, c, n } = A, up = 0.35 + 0.65 * easeOut(clamp(dt / 0.05, 0, 1)), tip = last ? smooth(clamp((dt - 0.16) / 0.42, 0, 1)) : 0, bx = e.x + D * (last ? 14 : 9), T = REMS_W;
  for (let s = 0; s < n; s++) { const h = j => hash2(s, j, e.seed || 1), t = Math.max(0, dt - 0.1 - 0.05 * h(1)), v = last ? 0 : t * t * (150 + 170 * h(2)), a = (last ? 0.05 : 0.9) * t * (h(3) - 0.35) * D, ca = Math.cos(a), sa = Math.sin(a), px = ((s + 0.5) / n - 0.5) * W, sp = (s - (n - 1) / 2) * (1.2 + Math.min(1, dt * 6) * (last ? 5 : 3)), hh = H * up * Math.cos(tip * 1.45), X0 = bx + px + sp + D * Math.sin(-A.an) * v * -0.4;
    const x0 = Math.floor(X0 - W * 0.36 - 6), x1 = Math.ceil(X0 + W * 0.36 + 6), y0 = Math.floor(e.fy - hh - 4), y1 = Math.round(e.fy); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const Y0 = y - e.fy - v, z = -Y0 / Math.max(0.05, up * Math.cos(tip * 1.45)), lx0 = x - X0 - D * z / H * (7 + tip * H * 0.75), lx = lx0 * ca + (z - H / 2) * sa, lz = (z - H / 2) * ca - lx0 * sa + H / 2, i = Math.floor(lx + px + W / 2), j = Math.floor(H - lz); if (i < 0 || j < 0 || i >= W || j >= H || id[j * W + i] !== s) continue; if (u > 0.62 && hash2(x >> 1, y >> 1, 5) < (u - 0.62) / 0.38) continue; fxPx(q, x, y, T[c[j * W + i]]); } }
});
// where the toes went through the floor     { x, y, dir, L, n, t0, life, floor: true }
FX_KINDS.reMsRakes = (q, e, u, dt) => { const G = RE_G(), k = clamp(dt / 0.06, 0, 1), gone = bxFade(u, 0.6), n = e.n || 3; for (let i = 0; i < n; i++) { const L = e.L * (0.7 + 0.5 * hash2(i, 2, e.seed || 1)), y0 = e.y + (i - (n - 1) / 2) * 4.4, x0 = e.x - e.dir * (4 + 5 * hash2(i, 3, e.seed || 1)); for (let j = 0; j < L * k; j++) { const z = j / L, w = z > 0.12 && z < 0.7 ? 2 : 1, x = Math.round(x0 + e.dir * j), y = Math.round(y0 + z * (i - (n - 1) / 2) * 3.4); if (hash2(j >> 1, i, 8) < gone) continue; q.fillStyle = G[0]; q.fillRect(x, y, 1, w); q.fillStyle = REMS_W[z < 0.8 ? 4 : 3]; q.fillRect(x, y + w, 1, 1); } } };

// ---------------------------------------------------------------- Frost Gust: the film of water comes off the stones in one piece, like a cloth somebody pulls, its front thrown up and folding back over itself
FX_KINDS.reMsCloth = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir, sd = (e.seed || 1) + 7, T = REMS_W, run = clamp(dt / e.run, 0, 1.6), k = run < 1 ? Math.pow(run, 0.86) : 1 + (1 - Math.exp(-(run - 1) * 1.7)) * 0.42, F = e.x + (e.to - e.x) * k, Y0 = e.y + (e.yto - e.y) * Math.min(1, k), big = easeOut(clamp(dt / (e.run * 0.7), 0, 1)) * (1 - 0.75 * smooth(clamp((dt - e.run - 0.1) / 0.42, 0, 1))), H = e.h * big, L = e.len * (0.45 + 0.55 * big), torn = clamp((dt - e.run - 0.04) / 0.46, 0, 1);
  // how it lies, from its tail to its front edge: along (behind the front is minus), up
  const S = [[-1, 0], [-0.78, 0.03], [-0.55, 0.05], [-0.34, 0.15], [-0.17, 0.34], [-0.05, 0.6], [0.02, 0.86], [-0.03, 1.04], [-0.15, 1.1], [-0.28, 1], [-0.37, 0.8], [-0.4, 0.58]], N = S.length, C = 9, P = (i, c) => { const [a, z] = S[i], f = i / (N - 1), w = Math.sin(c * 6.3 + i * 0.55 - dt * 15 + sd) * (1.2 + 3.4 * f) * big, edge = i > 8 ? (reMsV(c * 5 + 9, i, sd) - 0.5) * 0.3 * (i - 8) : 0; return [F - D * (-(a + edge * 0.4) * L * 0.62 + c * e.len * 0.34 - w * 0.5), Y0 + 9 - c * 21 - Math.max(0, z - edge * 0.3) * H - (z > 0.1 ? w * 0.7 : 0)]; };
  for (let i = 1; i < N; i++) for (let c = C - 1; c >= 0; c--) {
    const h = hash2(i, c, sd); if (h < torn * 1.1) continue; if ((i === 5 || i === 6) && (c === 2 || c === 6) || (i === 8 && c === 4) || (i === 4 && c === 5 && e.h > 40)) continue;          // (torn through in places)
    if (i === N - 1 && hash2(c, 8, sd) > 0.6) continue; const f0 = c / C, f1 = (c + 1) / C, fold = Math.sin(f0 * 6.3 * 1.5 + i * 0.4 + sd), A = P(i - 1, f0), B = P(i - 1, f1), G = P(i, f1), E = P(i, f0); let l = i < 3 ? 2 : i < 5 ? 2.4 : i < 7 ? 1.7 : i === 7 ? 3.4 : i === 8 ? 3.6 : i === 9 ? 1 : 0.6; l += fold * 0.8;
    rePoly(q, [A, B, G, E], T[clamp(Math.round(l), 0, 4)]); if (i === 7 || i === 8 && c % 3) reMsLine(q, E, G, T[5]); if (i === N - 1 || i === N - 2 && hash2(c, 8, sd) > 0.6) { reMsLine(q, E, G, T[5]); reMsLine(q, [E[0], E[1] - 1], [G[0], G[1] - 1], T[4]); } if (c === 0) reMsLine(q, A, E, T[i > 6 ? 4 : 5]);
  }
});
// what it takes along: red leaves     { x, y, to, h, n, dir, t0, life }
FX_KINDS.reMsLeaves = (q, e, u, dt) => { const sd = (e.seed || 1) + 33, T = ['#4a1018', '#a02c20', '#e0683a']; for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, sd), s = dt - 0.14 * h(1); if (s < 0) continue; const V = (170 + 260 * h(2)), k = (1 - Math.exp(-s * 2.4)) / 2.4, x = e.x + (h(3) - 0.5) * 70 + e.dir * V * k * 1.6, z = (6 + e.h * h(4)) * Math.min(1, s * 5) * Math.exp(-s * 0.9) + 5 * Math.sin(s * 9 + i) - s * s * 9, y = e.y + (h(5) - 0.5) * 26 - Math.max(0, z), r = Math.sin(s * (8 + 6 * h(6)) * (z > 0.5 ? 1 : 0) + i * 2); if (h(7) < bxFade(u, 0.7)) continue; const X = Math.round(x), Y = Math.round(y), w = 1 + Math.round(Math.abs(r) * 2); q.fillStyle = T[0]; q.fillRect(X, Y + 1, w, 1); q.fillStyle = T[r > 0 ? 2 : 1]; q.fillRect(X, Y, w, 1); if (Math.abs(r) < 0.5) q.fillRect(X, Y - 1, 1, 1); } };

// ---------------------------------------------------------------- Wing Buffet: the skin of ice is shoved together behind them, one sheet up over the next, like cards pushed into a heap
FX_KINDS.reMsRaft = EnPaint.wrap((q, e, u, dt) => {
  const D = e.i ? -e.dir : e.dir, n = e.i ? 6 : 5, R = e.R * (e.i ? 1.16 : 1), T = REMS_W, sd = (e.seed || 1) + 3, down = smooth(clamp((u - 0.52) / 0.48, 0, 1));
  for (let p = n - 1; p >= 0; p--) {
    const h = j => hash2(p, j, sd), s = dt - p * 0.015; if (s <= 0) continue; const k = 1 - Math.exp(-s * 24), kick = 0.12 * Math.exp(-s * 10) * Math.sin(s * 30), z = p / (n - 1), w = R * (0.5 + 0.12 * h(1)), hh = R * (0.3 + 0.62 * Math.pow(z, 0.8) + 0.1 * h(2)) * (k + kick) * (1 - 0.8 * down), lean = (0.52 - 0.24 * z + 0.16 * h(3)) * (1 + 0.5 * down), bx = e.x + D * (-R * 0.58 + z * R * 0.95 - (1 - k) * 12), by = e.fy + 6 - z * 9, sk = (h(4) - 0.5) * 5;
    // one sheet: broad, a corner gone, leaning on the next. Its top edge and the side it was pushed from are white
    const P = (a, b) => [bx + D * ((a - 0.5) * w + b * hh * lean), by - b * hh - (a - 0.5) * sk], A = P(0, 0), B = P(0.03, 0.8 + 0.12 * h(5)), C = P(0.24, 1), E = P(1, 0.93 - 0.16 * h(6)), G = P(0.96, 0), t = z > 0.6 ? 2 : 1;
    rePoly(q, [[A[0] - D * 2, A[1] + 1], [B[0] - D * 2, B[1] + 1], B, A], T[4]); rePoly(q, [A, B, C, E, G], T[t]); rePoly(q, [P(0.3, 0), P(0.62, 0.96), P(0.86, 0.94), P(0.56, 0)], T[Math.min(4, t + 1)]); rePoly(q, [P(0.04, 0), P(0.05, 0.3), P(0.97, 0.18), P(0.96, 0)], T[Math.max(0, t - 1)]); reMsLine(q, B, C, T[5]); reMsLine(q, C, E, T[5]); reMsLine(q, [C[0], C[1] + 1], [E[0], E[1] + 1], T[4]); reMsLine(q, E, G, T[0]); reMsLine(q, [E[0] - D, E[1] + 1], [G[0] - D, G[1]], T[3]);
  }
});

// ---------------------------------------------------------------- the mirror. The field above the floor, upside down, worked out once; and everybody standing in it
const REMS_M = { bg: null, c: null, s: null, g: null };
function reMsWorld() {
  const M = REMS_M, B = Stage.bg; if (!B) return null; if (M.bg === B && M.c) return M; const m = Stage.M, W = AW, H = AH - 206 + 8, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }; const c = mk(), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  // the sky and what's in front of it, a little squeezed; the stones show through more the nearer they are
  for (let y = 0; y < H; y++) { const sy = clamp(Math.round(205 - y * 1.32), 0, 205), z = y / H; g.globalAlpha = 1; g.drawImage(B, m, sy + m, W, 1, 0, y, W, 1); g.globalAlpha = 0.3 + 0.3 * z; g.fillStyle = '#0d1a2b'; g.fillRect(0, y, W, 1); g.globalAlpha = 0.12 + 0.22 * z * z; g.drawImage(B, m, 206 + y + m > B.height - 1 ? B.height - 1 : 206 + y + m, W, 1, 0, y, W, 1); } g.globalAlpha = 1;
  M.bg = B; M.c = c; M.s = M.s || mk(); M.g = M.s.getContext('2d'); M.g.imageSmoothingEnabled = false; return M;
}
// somebody in it, from their feet down
function reMsIn(g, st, x, y, lift, flip, a) { if (!st || !st.w || !st.c) return; g.save(); g.translate(Math.round(x), Math.round(y - 206)); g.scale(flip ? -1 : 1, -0.9); g.globalAlpha = a; g.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy + Math.round(lift || 0), st.w, st.h); g.restore(); }
function reMsAll(M, t, skip) { const g = M.g; g.globalAlpha = 1; g.drawImage(M.c, 0, 0); for (const v of View.vis) if (v && v !== skip && v.st && v.st.w && (v.alpha == null ? 1 : v.alpha) > 0.05 && !(v.p && v.p.roll)) reMsIn(g, v.st, v.x, v.y + 1, v.lift, v.flip, 0.62 * (v.alpha == null ? 1 : v.alpha)); g.globalAlpha = 1; }
// the Lunge's: the whole floor. It spreads from under it, lies still, and at L it's cut along (y) from x to x1; both halves slide, shake, and run off     { x, y, x0, x1, dir, L, t0, life, floor: true }
FX_KINDS.reMsMirror = (q, e, u, dt, t) => {
  const M = reMsWorld(); if (!M) return; const s = t - e.L, k = smooth(clamp(dt / 1.15, 0, 1)), out = smooth(clamp((s - 0.75) / 0.85, 0, 1)); if (out >= 1) return; reMsAll(M, t); const H = M.s.height, cut = s >= 0, y1 = Math.round(e.y - 206), a0 = q.globalAlpha, sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false; q.globalAlpha = a0 * (1 - out) * Math.min(1, dt / 0.12);
  const A = cut ? 7 * Math.exp(-s * 2.6) : 0, slide = cut ? easeOut(clamp(s / 0.22, 0, 1)) : 0, D = e.dir;
  if (!cut && k >= 1) q.drawImage(M.s, 0, 206);
  else for (let y = 0; y < H; y += 2) {
    // how far it has got: long flat tongues, no circle
    let x0 = 0, x1 = AW; if (k < 1) { const d = (y + 206 - e.y) / 150, n = reMsV((y >> 2) * 0.7, 3, 5), w = (AW * 1.25) * Math.max(0, k * 1.15 - Math.abs(d) * 0.62) * (0.6 + 0.8 * n); x0 = Math.max(0, Math.round(e.x - w)); x1 = Math.min(AW, Math.round(e.x + w)); if (x1 - x0 < 3) continue; }
    const lo = y >= y1, r = cut ? A * Math.sin(y * 0.42 - s * 26) * clamp(1 - Math.abs(y - y1) / 120, 0.15, 1) : 0, dx = Math.round((lo ? 9 : -5) * slide * D + r), dy = lo ? Math.round(3 * slide) : 0; q.drawImage(M.s, x0, y, x1 - x0, 2, x0 + dx, 206 + y + dy, x1 - x0, 2); if (k < 1 && y % 4 === 0) { q.fillStyle = REMS_W[4]; q.fillRect(x0, 206 + y, 3, 1); q.fillRect(x1 - 3, 206 + y, 3, 1); }
  }
  if (cut) { const g0 = clamp(s / 0.05, 0, 1), sh = 1 - smooth(clamp((s - 0.35) / 0.6, 0, 1)), xa = Math.min(e.x0, e.x1), xb = Math.max(e.x0, e.x1), n = xb - xa; for (let i = 0; i < n; i++) { const z = D < 0 ? 1 - i / n : i / n; if (z > g0) continue; const w = 3.4 * Math.sin(Math.PI * Math.pow(z, 0.8)) * sh * (0.7 + 0.5 * reMsV(i * 0.09, 2, 9)), x = xa + i, Y = Math.round(e.y + 1.6 * Math.sin(i * 0.031)), W = Math.round(w); if (W < 1) continue; q.fillStyle = REMS_W[5]; q.fillRect(x, Y - W, 1, 1); q.fillStyle = REMS_W[0]; q.fillRect(x, Y - W + 1, 1, W * 2 - 1); q.fillStyle = REMS_W[4]; q.fillRect(x, Y + W, 1, 1); } }
  q.globalAlpha = a0; q.imageSmoothingEnabled = sm;
};
// the pool it stands in while it hides (and the one that takes it when it's beaten). Keeps what it shows a moment longer than the bird stays      { v, k(t): how big, 0 to 1, snap: { st, x, y, t }, life, floor: true }
FX_KINDS.reMsPool = (q, e, u, dt, t) => {
  const M = reMsWorld(), v = e.v; if (!M) return; const k = e.k(t); if (k <= 0.01) return; const S = e.snap, s = S ? t - S.t : -1, X = e.x, Y = e.y + 16, rx = e.rx || 92, ry = e.ry || 33, g = M.g; g.globalAlpha = 1; const bx = Math.max(0, Math.floor(X - rx - 8)), by = Math.max(0, Math.floor(Y - ry - 206)), bw = Math.min(AW - bx, rx * 2 + 16), bh = Math.min(M.s.height - by, ry * 2 + 2); g.drawImage(M.c, bx, by, bw, bh, bx, by, bw, bh);
  if (S && s < 0.5) reMsIn(g, S.st, S.x, S.y, S.lift, S.flip, 0.72 * (1 - clamp((s - 0.24) / 0.26, 0, 1))); else if (!S && v.st) reMsIn(g, v.st, v.x, v.y + 1 - (e.sink || 0) * 2, v.lift, v.flip, 0.72 * (v.alpha == null ? 1 : v.alpha));
  const A = S && s > 0.12 ? 8 * Math.exp(-(s - 0.12) * 3.4) : 0, sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false; for (let y = -ry; y <= ry; y++) { const f = Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)), n = reMsV((y + 60 >> 1) * 0.55, 7, 3), w = Math.round(rx * f * k * (0.66 + 0.55 * n)), Yy = Math.round(Y + y), sy = Yy - 206; if (w < 3 || sy < 0 || sy >= M.s.height) continue; const ox = Math.round((reMsV((y + 90 >> 1) * 0.4, 1, 6) - 0.5) * 22), x0 = Math.max(0, Math.round(X + ox - w)), W = Math.min(AW - x0, w * 2), dx = Math.round(A * Math.sin(y * 0.8 - s * 30)); if (W < 2) continue; q.drawImage(M.s, x0, sy, W, 1, x0 + dx, Yy, W, 1); { const a0 = q.globalAlpha; q.globalAlpha = a0 * 0.3; q.fillStyle = REMS_W[1]; q.fillRect(x0 + dx, Yy, W, 1); q.globalAlpha = a0; } if ((y & 1) === 0) { q.fillStyle = REMS_W[y < 0 ? 3 : 4]; q.fillRect(x0 + dx, Yy, 2, 1); q.fillRect(x0 + W - 2 + dx, Yy, 2, 1); } }
  q.imageSmoothingEnabled = sm;
};
// ---------------------------------------------------------------- the Lunge's blow: the water cut open along one line. Behind them a long low wall of it leans away, highest just past them; in front a lip no higher than their ankles
FX_KINDS.reMsWall = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir, T = REMS_W, sd = (e.seed || 1) + 5, n = Math.round(e.L), go = clamp(dt / 0.06, 0, 1), fall = smooth(clamp((dt - 0.14) / 0.5, 0, 1)), low = e.low;
  for (let i = 0; i < n; i++) { const z = i / n; if (z > go) break; const pr = low ? Math.pow(Math.sin(Math.PI * Math.pow(z, 1.3)), 0.8) : z < 0.86 ? Math.pow(z / 0.86, 2.1) : 1 - 0.3 * (z - 0.86) / 0.14, rip = 0.9 + 0.2 * reMsV(i * 0.07, dt * 3, sd) + (z > 0.7 ? 0.5 * (reMsV(i * 0.16, dt * 5, sd + 2) - 0.5) : 0), late = clamp((z * 0.9 + 0.5) - fall * 1.5, 0, 1), h = e.H * pr * rip * Math.min(1, late * 1.6); if (h < 1) continue; const N = Math.round(h), x = Math.round(e.x + D * i), y = Math.round(e.y + 1.6 * Math.sin((e.x + D * i) * 0.031));
    // bent over forward toward its top, so the light catches the edge and the hollow under it is dark
    for (let j = 0; j <= N; j++) { const f = j / N, lean = Math.round(D * (low ? 1 : 0.95) * f * f * h * (0.42 + 0.7 * fall)), up = N - j; let l = up < 1.5 ? 5 : up < 3 ? 4 : f > 0.72 ? 3 : f > 0.5 ? 2 : f > 0.16 ? 1 : 0; if (!low && f < 0.72 && f > 0.2) { const g = reMsV(i * 0.045 + f * 1.2, f * 2.6 + i * 0.01, sd + 9); if (g > 0.62) l++; } if (low) l = up < 1 ? 5 : up < 3 ? 3 : 1; if (z > 0.86 && hash2(i >> 2, j >> 2, sd) < (z - 0.86) * 5) continue; if (fall > 0.2 && hash2(x >> 1, j >> 1, sd) < (fall - 0.2) * 1.1) continue; fxPx(q, x + lean, y - j, T[l]); if (D * lean > 1 && up > 1) fxPx(q, x + lean - D, y - j, T[l]); } }
});

// ---------------------------------------------------------------- the mist: long flat bands of it with round ends, one lying over the other, sharp along the top
function reMsBand(q, x, y, L, h, a) {
  for (const [dx, dy, l, hh, aa] of [[L * 0.1, -h * 1.05, L * 0.34, h * 0.8, 0.6], [-L * 0.13, -h * 0.55, L * 0.6, h * 0.95, 0.8], [0, 0, L, h * 1.15, 1]]) { const n = Math.max(3, Math.round(hh)); for (let j = 0; j < n; j++) { const f = (j + 0.5) / n, w = l * (0.44 + 0.56 * Math.sin(Math.PI * Math.min(1, f * 0.86 + 0.08))) * (0.93 + 0.14 * hash2(j, Math.round(L), 5)), sh = (hash2(j, Math.round(L), 8) - 0.5) * L * 0.07; if (w < 4) continue; q.globalAlpha = a * aa * (j === 0 ? 0.6 : j === 1 ? 0.56 : 0.52 * (1 - f * 0.62)); q.fillStyle = j === 0 ? '#e6edf5' : f < 0.45 ? '#c3d0e2' : '#a3b4cf'; q.fillRect(Math.round(x + dx + sh - w / 2), Math.round(y + dy + j), Math.round(w), 1); q.globalAlpha *= 0.4; q.fillRect(Math.round(x + dx + sh - w / 2 - 9), Math.round(y + dy + j), 9, 1); q.fillRect(Math.round(x + dx + sh + w / 2), Math.round(y + dy + j), 9, 1); } }
}
const REMS_BB = [[34, -72, 104, 9], [-26, -50, 150, 13], [44, -30, 186, 14]], REMS_BF = [[18, -17, 150, 10], [-40, -4, 132, 9], [34, 8, 204, 12]];
function reMsHaze(q, v, t, L, o) { const k = v.reHz || 0; if (k <= 0.02) return; const a0 = q.globalAlpha, T = v.reTear, s = T ? t - T.t : -1; L.forEach(([x, y, l, h], i) => { const kk = smooth(clamp(k * 1.5 - 0.25 * ((i + o) % 3), 0, 1)); let X = v.reHx + x + (1 - kk) * 150 + 5 * Math.sin(t * 0.5 + i * 2 + o), A = kk, l2 = l * (0.5 + 0.5 * kk), w = 1; if (s >= 0) { w = Math.max(0, 1 - s / 0.5); A = w; const sp = easeOut(clamp(s / 0.4, 0, 1)); reMsBand(q, X - l2 * 0.25 - sp * 34, v.reHy + y - sp * 5, l2 * 0.5 * (0.4 + 0.6 * w), h * (0.5 + 0.5 * w), A); X += l2 * 0.25 + sp * 16; l2 *= 0.5 * (0.4 + 0.6 * w); y += sp * 2; h *= 0.5 + 0.5 * w; } reMsBand(q, X, v.reHy + y, l2, h, A); }); q.globalAlpha = a0; }

// ---------------------------------------------------------------- what it sounds like: water, one wing, dry ice
Object.assign(SOUNDS, {
  reMsStepS(S, t, k) { const g = k || 1; S.noise(t, 0.05, { filter: 'bandpass', f0: 900, f1: 500, q: 1.4, gain: 0.05 * g, attack: 0.004 }); S.drop(t + 0.03, 620, 0.03 * g); },
  reMsDripS(S, t, k) { S.drop(t, 880, 0.05 * (k || 1)); S.drop(t + 0.07, 1240, 0.022 * (k || 1)); },
  reMsCreakS(S, t) { S.scrape(t, { dur: 0.34, f0: 240, f1: 420, q: 9, gain: 0.05 }); S.noise(t + 0.04, 0.32, { filter: 'lowpass', f0: 300, f1: 900, q: 0.6, gain: 0.05, attack: 0.18 }); },
  reMsFlapS(S, t, k) { const g = k || 1; S.noise(t, 0.2, { filter: 'lowpass', f0: 760, f1: 170, q: 0.7, gain: 0.17 * g, attack: 0.03 }); S.thump(t + 0.02, { f0: 105, f1: 52, dur: 0.13, gain: 0.13 * g }); },
  reMsSplashS(S, t, k) { const g = k || 1; S.noise(t, 0.28, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.7, gain: 0.13 * g, attack: 0.008 }); S.thump(t, { f0: 120, f1: 48, dur: 0.12, gain: 0.16 * g }); S.drop(t + 0.16, 700, 0.025 * g); S.drop(t + 0.24, 980, 0.018 * g); },
  // the foot going through: three dry cracks close together, and the pane coming apart
  reMsRakeS(S, t, k) { const g = k ? 1 : 0.55; for (let i = 0; i < 3; i++) S.burst(t + i * 0.016, { dur: 0.018, f: 2300 - i * 360, q: 2.6, gain: 0.2 * g }); S.thump(t, { f0: 180, f1: 62, dur: 0.12, gain: 0.3 * g }); S.debris(t + 0.09, 6, 0.24, 1500, 3400, 0.05 * g); },
  reMsStampS(S, t, k) { const g = k ? 1 : 0.6; S.thump(t, { f0: 130, f1: 34, dur: 0.26, gain: 0.44 * g }); S.burst(t, { dur: 0.05, f: 900, q: 0.9, gain: 0.26 * g }); for (let i = 0; i < 4; i++) S.burst(t + 0.03 + i * 0.05, { dur: 0.02, f: 1900 - i * 240, q: 3, gain: 0.13 * g }); S.noise(t + 0.02, 0.4, { filter: 'bandpass', f0: 1200, f1: 320, q: 0.7, gain: 0.13 * g, attack: 0.01 }); S.debris(t + 0.3, 7, 0.3, 1100, 2600, 0.05 * g); },
  // both wings coming forward, and the water going with them
  reMsGustS(S, t, k) { const g = k === 2 ? 1.25 : 1; S.noise(t, 0.62, { filter: 'lowpass', f0: 320, f1: 1500, q: 0.6, gain: 0.2 * g, attack: 0.12 }); S.thump(t + 0.06, { f0: 88, f1: 36, dur: 0.3, gain: 0.32 * g }); S.noise(t + 0.1, 0.7, { filter: 'bandpass', f0: 760, f1: 2100, q: 0.6, gain: 0.12 * g, attack: 0.1 }); },
  reMsSheetS(S, t, k) { const g = k ? 1 : 0.5; S.thump(t, { f0: 150, f1: 44, dur: 0.2, gain: 0.3 * g }); S.noise(t, 0.36, { filter: 'bandpass', f0: 1900, f1: 520, q: 0.6, gain: 0.2 * g, attack: 0.006 }); S.debris(t + 0.2, 5, 0.4, 700, 1500, 0.03 * g); },
  // sheets of ice shoved over one another
  reMsShoveS(S, t, k) { const g = k ? 1 : 0.55; S.thump(t, { f0: 150, f1: 54, dur: 0.16, gain: 0.36 * g }); for (let i = 0; i < 6; i++) S.burst(t + i * 0.021, { dur: 0.022, f: 1150 + i * 190, q: 3.4, gain: (0.17 - i * 0.012) * g }); S.scrape(t + 0.03, { dur: 0.26, f0: 900, f1: 420, q: 4, gain: 0.07 * g }); S.debris(t + 0.34, 5, 0.3, 1600, 3000, 0.035 * g); },
  // one straight line: hardly anything, then all of it
  reMsSliceS(S, t, k) { const g = k ? 1 : 0.6; S.swish(t - 0.0, { dur: 0.09, f0: 900, fp: 5200, f1: 2600, q: 1.2, gain: 0.24 * g, peak: 0.7 }); S.burst(t + 0.035, { dur: 0.02, f: 3300, q: 1.6, gain: 0.34 * g }); S.thump(t + 0.035, { f0: 170, f1: 40, dur: 0.24, gain: 0.46 * g }); S.noise(t + 0.05, 0.75, { filter: 'bandpass', f0: 2400, f1: 420, q: 0.6, gain: 0.19 * g, attack: 0.01 }); S.debris(t + 0.5, 6, 0.5, 600, 1300, 0.03 * g); },
  reMsHushS(S, t) { S.noise(t, 1.3, { filter: 'lowpass', f0: 210, f1: 420, q: 0.5, gain: 0.09, attack: 0.6 }); },
  msCoil(S, t) { S.scrape(t, { dur: 0.7, f0: 190, f1: 300, q: 10, gain: 0.035 }); },
});
reQuietSnd('msKicks', 'msGust', 'msBuffet', 'msLunge', 'swLunge');

// ---------------------------------------------------------------- the moves. No hit has been moved
reKeys('msKicks', { lead: [[0.2, 'rmGather', 0.2, 'out'], [0.4, 'rmLeap', 0.2, 'in'], [0.64, 'rmGlide', 0.24], [0.86, 'rmLand', 0.2, 'in']], blows: [
  [[-0.42, 'rmK1a', 0.22], [-0.1, 'rmK1b', 0.3, 'out'], [0, 'rmK1', 0.09, 'in'], [0.13, 'rmK1c', 0.13, 'out']], [[-0.1, 'rmK2b', 0.1], [0, 'rmK2', 0.09, 'in'], [0.14, 'rmK2c', 0.14, 'out']],
  [[-0.72, 'rmK3a', 0.22, 'out'], [-0.46, 'rmK3b', 0.18, 'in'], [-0.12, 'rmK3c', 0.3, 'out'], [0, 'rmK3', 0.11, 'in'], [0.14, 'rmK3d', 0.12, 'in']]],
tail: [[0.44, 'rmBack1', 0.26], [0.62, 'rmBack2', 0.16, 'in'], [0.86, 'rmBack3', 0.24], [1.08, 'rmBack4', 0.2, 'in'], [1.32, 'home', 0.24, 'out']] });
reKeys('msGust', { lead: [[0.3, 'rmG1', 0.3]], blows: [[[-0.76, 'rmG2', 0.36, 'out'], [-0.4, 'rmG3', 0.34], [-0.16, 'rmG3', 0.2], [0, 'rmG4', 0.15, 'in'], [0.13, 'rmG5', 0.13, 'out']], [[-0.32, 'rmG6', 0.3, 'out'], [-0.16, 'rmG6', 0.14], [0, 'rmG7', 0.15, 'in'], [0.14, 'rmG8', 0.14, 'out']]], tail: [[0.44, 'rmG9', 0.28], [0.72, 'home', 0.28]] });
reKeys('msBuffet', { lead: [[0.14, 'rmGather', 0.14, 'out'], [0.34, 'rmB1', 0.2, 'in'], [0.52, 'rmB2', 0.18, 'in']], blows: [[[-0.1, 'rmB3', 0.12, 'out'], [0, 'rmB4', 0.09, 'in'], [0.12, 'rmB5', 0.12, 'out']], [[-0.1, 'rmB6', 0.12], [0, 'rmB7', 0.09, 'in'], [0.16, 'rmB8', 0.15, 'out']]], tail: [[0.42, 'rmBack1', 0.24], [0.6, 'rmBack2', 0.16, 'in'], [0.84, 'rmBack3', 0.24], [1.06, 'rmBack4', 0.2, 'in'], [1.28, 'home', 0.22, 'out']] });
reKeys('msHide', { lead: [[0.32, 'rmH1', 0.32, 'out'], [0.6, 'rmH1', 0.26], [0.98, 'rmH2', 0.38], [1.36, 'rmH3', 0.38], [1.7, 'msMist', 0.34]] });
{ const tail = [[0.38, 'rmLunge3', 0.22], [0.62, 'rmYank', 0.22], [0.86, 'rmBack1', 0.22], [1.04, 'rmBack2', 0.16, 'in'], [1.28, 'rmBack3', 0.24], [1.48, 'rmBack4', 0.18, 'in'], [1.66, 'home', 0.18, 'out']], go = [[0, 'rmLunge', 0.075, 'in'], [0.14, 'rmLunge2', 0.12, 'out']];
  reKeys('msLunge', { lead: [[0.42, 'rmL1', 0.42]], blows: [[[-1.44, 'rmL2', 0.5], [-0.94, 'rmL3', 0.5], [-0.34, 'rmL4', 0.56], [-0.08, 'rmL5', 0.24, 'out'], ...go]], tail }); reKeys('swLunge', { lead: [[0.1, 'rmWake', 0.1, 'out'], [0.24, 'rmWake', 0.12], [0.46, 'rmWake2', 0.2, 'in']], blows: [[[-0.4, 'rmWake2', 0.2], [-0.08, 'rmL5', 0.3, 'out'], ...go]], tail }); }

// ---------------------------------------------------------------- the shape of each hit, behind whoever it lands on
Object.assign(FOE_SHAPES, {
  msKicks: (V, o) => { const last = o.last && o.n > 2; o.put('reMsPane', { R: last ? 50 : 84, y: 'floor', i: last ? 2 : o.i & 1, life: last ? 1.05 : 0.72 }); o.put('reMsBits', { R: 40, y: 'floor', n: 5, h: 26, w: 10, up: 16, lean: 46, life: 0.7 }); },
  msGust: (V, o) => { o.put('reMsBits', { R: 40, y: 'floor', n: o.last ? 11 : 7, h: 34, w: 18, up: 22, lean: 60, life: 0.8 }); },
  msBuffet: (V, o) => { o.put('reMsRaft', Object.assign({ R: o.i ? 47 : 66, y: 'floor', i: o.i, life: 0.95 }, o.i ? { hitBehind: o.a.actor } : {})); o.put('reMsBits', { R: 40, y: 'floor', n: 6, h: 30, w: 14, up: 14, lean: 40, life: 0.7 }); },
  msLunge: (V, o) => reMsCut(V, o), swLunge: (V, o) => reMsCut(V, o),
});
function reMsCut(V, o) { const D = o.dir, g = o.g === 'hit' ? 1 : 0.7, x = o.x - D * 104; Fx.kind('reMsWall', { hitBehind: o.u, x, y: o.fy + 1, dir: D, L: 104 + 78 * g, H: 50 * g, seed: o.seed, t0: o.t, life: 0.8 }); Fx.kind('reMsWall', { x: o.x - D * 62, y: o.fy + 7, dir: D, L: 118 * g, H: 9, low: true, seed: o.seed + 1, t0: o.t, life: 0.5 }); o.put('reMsBits', { R: 40, y: 'floor', n: 9, h: 40, w: 16, up: 26, lean: 80, life: 0.8 }); }

// a point of its body on the stage
function reMsAt(v, fn) { const p = v.p || ART.stalker.poses.idle, J = reMsRig(p), z = fn(J); return { x: v.x + (v.flip ? -z.x : z.x), y: v.y + (v.lift || 0) + z.y }; }
const reMsIDS = new Set(['msKicks', 'msGust', 'msBuffet', 'msHide', 'msLunge', 'swLunge']);
{
  const A = ART.stalker, act0 = A.actFx, still = () => Settings.motion === 'reduced';
  A.actFx = function (V, a, t, due, dir) {
    if (!reMsIDS.has(a.id) || (a.move && a.move.fp)) return act0.apply(this, arguments);
    const K = reDo(V, a, t, due, dir), v = K.av, u = a.actor, T0 = a.t0, B = a.blows, n = B.length, L = B.map(b => b.L), id = a.id, end = n ? L[n - 1] : T0; if (!v) return; const D = dir, foe = b => (b && b.tgt) || a.target;
    const snd = (key, T, name, o) => K.once('s' + key, T, () => { try { Sfx.play(name, Math.max(0, T - t), o); } catch (e) { /* no sound */ } }), sd = T => Math.round(T * 61) % 97;
    const splat = (key, T, x, y, w, h, d = 0) => K.once(key, T, () => { const X = x === 'v' ? v.x : x, Y = y === 'v' ? u.y + 1 : y; Fx.kind('reMsSplat', { x: X, y: Y + 2, w, h, dir: d, t0: T, life: 0.5, seed: sd(T) }); Fx.kind('reMsFilm', { x: X, y: Y + 2, w: w * 0.95, h: Math.max(3, Math.round(w * 0.12)), t0: T, life: 4.4, floor: true, seed: sd(T) + 3 }); });
    const back = T => { snd('bk', T, 'reMsFlapS', 0.8); splat('bk', T, 'v', 'v', 26, 5, D); snd('bl', T + 0.44, 'reMsSplashS', 0.45); splat('bl', T + 0.44, 'v', 'v', 24, 5); };
    if (id === 'msKicks') {
      snd('up', T0 + 0.24, 'reMsFlapS'); splat('up', T0 + 0.24, 'v', 'v', 30, 7, -D); snd('dn', T0 + 0.84, 'reMsSplashS', 0.8); splat('dn', T0 + 0.84, 'v', 'v', 46, 9, D);
      for (let i = 0; i < n; i++) K.hit(i, (b, x, y, o) => { const big = i === n - 1 && n > 2, g = foe(b); K.play(big ? 'reMsStampS' : 'reMsRakeS', b.L, !o); K.jolt('j' + i, b.L, big ? 4 : 1.8); Fx.kind('reMsRakes', { x: g.x - D * 8, y: g.y + 3, dir: D, L: big ? 40 : 26, n: big ? 5 : 3, t0: b.L, life: 5.5, floor: true, seed: i + 3 }); });
      if (n > 2) { const l3 = L[n - 1]; snd('k3', l3 - 0.48, 'reMsFlapS', 1.3); splat('k3', l3 - 0.5, 'v', 'v', 34, 7, -D); K.once('k3d', l3 + 0.12, () => { if (!K.live(n - 1)) return; const g = foe(B[n - 1]); Fx.kind('reMsSplat', { x: g.x + 6, y: g.y + 4, w: 78, h: 12, dir: D, t0: l3 + 0.12, life: 0.55, seed: 9 }); Fx.kind('reMsFilm', { x: g.x, y: g.y + 5, w: 64, h: 8, t0: l3 + 0.12, life: 5, floor: true, seed: 12 }); Fx.kind('reMsFloes', { x: g.x + D * 16, y: g.y + 3, w: 54, h: 14, n: 15, r: 11, dir: D, t0: l3 + 0.5, life: 4.6, floor: true, seed: 4 }); }); }
      back(end + 0.46);
    } else if (id === 'msGust') {
      snd('cr', T0 + 0.5, 'reMsCreakS'); for (let i = 0; i < n; i++) { const big = i === n - 1, b = B[i], T = b.L - 0.17; snd('g' + i, T - 0.02, 'reMsGustS', big ? 2 : 1);
        K.once('c' + i, T, () => { if (!K.live(i)) return; const g = foe(b), x = v.x + D * 40; Fx.kind('reMsCloth', { x, y: u.y + 2, to: g.x + D * 26, yto: g.y - 1, run: 0.18, h: big ? 66 : 36, len: big ? 118 : 86, dir: D, t0: T, life: 0.82, seed: 3 + i * 5, hitBehind: g }); Fx.kind('reMsLeaves', { x: v.x + D * 60, y: g.y, h: big ? 60 : 36, n: big ? 14 : 8, dir: D, t0: T, life: 2.2, seed: i + 2 }); if (FX_KINDS.reSgRopes) Fx.kind('reSgRopes', { x: 0, y: 0, amp: big ? 5 : 3, t0: T, life: 3.4, floor: true });
          for (let k = 0; k < 3; k++) Fx.kind('reMsFilm', { x: lerp(x, g.x, 0.12 + k * 0.4), y: lerp(u.y, g.y, 0.12 + k * 0.4) + 3 + (k & 1) * 5, w: 38 - k * 5, h: 4, t0: T + 0.05 * k, life: 4, floor: true, seed: k * 3 + i }); Fx.kind('reMsRakes', { x: v.x + 2, y: u.y + 2, dir: -D, L: big ? 18 : 9, n: 2, t0: T + 0.1, life: 4.5, floor: true, seed: i + 8 }); });
        K.hit(i, (h, x, y, o) => { K.play('reMsSheetS', h.L, !o); K.jolt('j' + i, h.L, big ? 2.6 : 1.4); const g = foe(h); Fx.kind('reMsFilm', { x: g.x + D * 10, y: g.y + 3, w: big ? 66 : 46, h: big ? 8 : 6, t0: h.L, life: 4.8, floor: true, seed: 5 + i }); }); }
    } else if (id === 'msBuffet') {
      snd('up', T0 + 0.16, 'reMsFlapS'); splat('up', T0 + 0.16, 'v', 'v', 26, 6, -D); snd('dn', T0 + 0.5, 'reMsSplashS', 0.7); splat('dn', T0 + 0.5, 'v', 'v', 40, 8, D);
      for (let i = 0; i < n; i++) { snd('f' + i, L[i] - 0.09, 'reMsFlapS', 1.2); K.hit(i, (b, x, y, o) => { const g = foe(b), s = i ? -D : D; K.play('reMsShoveS', b.L, !o); K.jolt('j' + i, b.L, i ? 2.8 : 2); Fx.kind('reMsFilm', { x: g.x + s * 8, y: g.y + 3, w: 44, h: 6, t0: b.L, life: 4.6, floor: true, seed: 6 + i }); Fx.kind('reMsFloes', { x: g.x + s * 14, y: g.y + 4, w: 34, h: 9, n: 7, r: 8, dir: s, t0: b.L + 0.4, life: 4.4, floor: true, seed: 14 + i }); }); }
      back(end + 0.44);
    } else if (id === 'msHide') {
      snd('h', T0 + 0.45, 'reMsHushS'); for (const [i, T] of [[0, T0 + 1.02], [1, T0 + 1.34]]) K.once('d' + i, T, () => { const p = reMsAt(v, J => J.T(J.jN.fx + 3, J.jN.fy + 6, 3)); Fx.kind('reMsDrop', { x: p.x, y: p.y, y1: u.y + 2, t0: T, life: 0.8 }); Sfx.play('reMsDripS', 0.2, i ? 0.7 : 1); });
    } else {
      const g = foe(B[0]), h = L[0], sw = id === 'swLunge';
      if (!sw) { K.once('m', h - 1.86, () => { Fx.kind('reMsMirror', { x: v.x, y: g.y + 2, x0: v.x - 30 * D * -1, x1: g.x + D * 150, dir: D, L: h, t0: h - 1.86, life: 3.6, floor: true }); if (typeof sfkHush === 'function' && !still()) sfkHush(View.F, h - 1.5, h + 0.02, 0.18); });
        for (const [i, T] of [[0, h - 1.02], [1, h - 0.52]]) K.once('dr' + i, T, () => { const p = reMsAt(v, J => J.H(25, 1.8)), y1 = u.y + 3; Fx.kind('reMsDrop', { x: p.x, y: p.y, y1, t0: T, life: 1 }); Sfx.play('reMsDripS', Math.sqrt(Math.max(1, y1 - p.y) / 300), i ? 1.3 : 0.9); }); snd('st', T0 + 0.36, 'reMsStepS', 0.7);
      } else { snd('wk', T0 + 0.03, 'reMsFlapS', 0.8); }
      // where it stood, the water still has it for a moment
      K.once('sn', h - 0.07, () => { const e = v.rePool; if (e && !e.snap && v.st && v.st.c) { const c = document.createElement('canvas'); c.width = v.st.w; c.height = v.st.h; c.getContext('2d').drawImage(v.st.c, 0, 0, v.st.w, v.st.h, 0, 0, v.st.w, v.st.h); e.snap = { st: { c, w: v.st.w, h: v.st.h, ox: v.st.ox, oy: v.st.oy }, x: v.x, y: v.y + 1, lift: v.lift, flip: v.flip, t: h - 0.07 }; } if (v.reHz > 0.05) v.reTear = { t: h - 0.07 }; });
      K.hit(0, (b, x, y, o) => { K.play('reMsSliceS', Math.max(t, b.L - 0.035), !o); K.jolt('j', b.L, 4.2, { len: 0.24 }); Fx.kind('reMsRakes', { x: g.x - D * 74, y: g.y + 3, dir: D, L: 170, n: 1, t0: b.L, life: 6, floor: true, seed: 5 }); for (const k of [-0.5, 0.35, 1.1]) Fx.kind('reMsFilm', { x: g.x + D * 60 * k, y: g.y + 4 + (k > 0 ? 4 : 0), w: 52, h: 6, t0: b.L + 0.1, life: 5.2, floor: true, seed: 9 + k * 4 }); Fx.kind('reMsFloes', { x: g.x + D * 30, y: g.y + 4, w: 64, h: 12, n: 9, r: 8, dir: D, t0: b.L + 0.2, life: 4.8, floor: true, seed: 21 }); });
      back(h + 0.88);
    }
  };

  // ---------------------------------------------------------------- how it lives
  A.state = function (v, p, t, a) {
    const me = a && a.actor === v.u, dt = clamp(t - (v.reT == null ? t : v.reT), 0, 0.1); v.reT = t; const L = me && a.blows[0] ? a.blows[Math.min(a.bi || 0, a.blows.length - 1)].L : 0;
    // the mist and the water under it
    let w = v.u.stance === 'msMist' && !v.u.down ? 1 : 0, f = 0; if (me && a.id === 'msHide') w = Math.max(w, smooth(clamp((t - a.t0 - 0.45) / 1.15, 0, 1))); if (me && a.id === 'swLunge') w = t < a.blows[0].L - 0.07 ? 1 : 0; if (me && a.id === 'msLunge' && v.reHz > 0) { w = 1 - smooth(clamp((t - a.t0) / 1.2, 0, 1)); } if (v.reArr && t - v.reArr.t < 0.08) w = v.reArr.k; else if (v.reArr) v.reArr = null;
    if (v.reHz == null) v.reHz = v.u.stance === 'msMist' ? 1 : 0; if (w > 0.01 && v.reHz <= 0.001) { v.reHx = v.x; v.reHy = v.y; v.reTear = null; } if (v.reHx == null) { v.reHx = v.x; v.reHy = v.y; } if (v.reTear) { if (t - v.reTear.t > 0.5) { v.reHz = 0; v.reTear = null; } else f = 1; } if (!f) v.reHz = clamp(v.reHz + clamp(w - v.reHz, -dt / 0.4, dt / 0.75), 0, 1);
    if (v.reHz > 0.02 && !v.rePool && !v.reArr) { const e = v.rePool = Fx.kind('reMsPool', { v, x: v.reHx, y: v.reHy, t0: t, life: 9999, floor: true, h: v.reHz, k: T => { if (e.snap) return 1 - smooth(clamp((T - e.snap.t - 0.45) / 0.7, 0, 1)); return smooth(clamp(v.reHz * 1.2, 0, 1)); } }); }
    if (v.rePool) { const e = v.rePool, s = e.snap ? t - e.snap.t : 0; if (!Fx.list.includes(e)) v.rePool = null; else if (e.snap ? s > 1.2 : v.reHz <= 0.02) { e.life = Math.max(0.01, t - e.t0); v.rePool = null; } }
    // its long feathers come after it
    const D = v.reD || (v.reD = { x: v.x, y: 0, px: 0, py: 0 }), X = v.x - (p.bx || 0) * REMS.S - (p.lean || 0) * 0.5, Y = (v.lift || 0) - (p.air || 0) * REMS.S + (p.crouch || 0) * REMS.S; if (dt > 0.001) { const r = Math.min(1, dt * 16); D.px += (clamp(-(X - D.x) / dt * 0.05, -17, 17) - D.px) * r; D.py += (clamp(-(Y - D.y) / dt * 0.05, -14, 12) - D.py) * r; } D.x = X; D.y = Y; p.px = (p.px || 0) + Math.round(D.px * 2) / 2; p.py = (p.py || 0) + Math.round(D.py * 2) / 2;
    if (me && a.id === 'msBuffet' && t > a.t0 + 0.3 && t < a.lastL + 0.9) { const g = (a.blows[Math.min(a.bi || 0, a.blows.length - 1)] || {}).tgt || a.target; if (g && v.y >= g.y - 1) v.ord = { t, y: g.y - 0.5 }; }
    if (!me || still()) return; const s = t - L;
    if (a.id === 'msGust' && !a.done && s > -0.4 && s < -0.15) { const q = 2.4 * Math.sin(t * 74); p.wb += q; p.vb -= q; }
    if ((a.id === 'msLunge' || a.id === 'swLunge') && s > 0.01 && s < 0.5) { const q = Math.sin(s * 80) * Math.exp(-s * 9); p.neckA += 3.4 * q; p.qy = Math.max(0, p.qy + 4 * q); }
  };
  A.drawBack = (q, v, t) => reMsHaze(q, v, t, REMS_BB, 0); A.drawOver = (q, v, t) => reMsHaze(q, v, t, REMS_BF, 1);
  // it stands. One leg goes up, slowly; its head turns, and stops; a plume lifts. Looked at by somebody who means it, it looks back down its beak
  A.idle = function (p, t, id, c) {
    if (c.stance === 'msMist') { p.breath = 0; return; } const q = Math.floor(t * 30) / 30 + id * 2.3, cyc = P => q % P; p.breath = 0.5 + 0.5 * Math.sin(q * 1.7); p.neck += 0.035 * Math.sin(q * 0.6); const n = Math.floor(q / 4.2), f = clamp((q - n * 4.2) / 1.2, 0, 1), h = i => (hash2(i, id, 71) - 0.42) * 74; p.hyaw = lerp(h(n - 1), h(n), smooth(f));
    const l = cyc(15.7) - 4; if (l > 0 && l < 8.6) { const u = smooth(clamp(l / 1.6, 0, 1)) * (1 - smooth(clamp((l - 7) / 1.6, 0, 1))), dn = l > 5; p.qa = Math.max(p.qa, clamp(u * 3, 0, 1)); p.qx = lerp(3, 5, u); p.qy = 26 * u; p.qt = u <= 0 ? 0 : dn ? lerp(20, 84, clamp(u * 1.6, 0, 1)) : lerp(40, 84, clamp(u * 2, 0, 1)); p.bx += 1.6 * u; p.lean -= 4 * u; p.neck -= 0.25 * u; }
    p.crest = Math.max(p.crest, bump(cyc(6.7), 2.2, 1.1) * 0.4); const s = bump(cyc(19.3), 14.4, 0.9); p.wo += 0.2 * s; p.vo += 0.2 * s; p.wu += 20 * s; if (c.aimed) { p.tall = 0.75; p.head = 17; p.lean -= 3; p.crest = 0.55; p.hyaw = 0; }
  };
  A.idleFx = function (v, t) { const q = Math.floor(t * 30) / 30 + v.u.id * 2.3, m = Math.floor(q / 15.7), l = q - m * 15.7 - 4; if (v.u.stance === 'msMist' || v.u.down) return; if (l > 1 && l < 1.4 && v.reDr !== m) { v.reDr = m; const p = reMsAt(v, J => J.T(J.jN.fx + 3, J.jN.fy + 6, 3)); Fx.kind('reMsDrop', { x: p.x, y: p.y, y1: v.y + 2, t0: t, life: 0.9 }); Sfx.play('reMsDripS', 0.2, 0.35); } };
  A.hurt = h => (h.down ? { lean: 20, neck: -0.3, dip: 0.35, crouch: 11, wo: 0.6, wu: 34, ws: -10, vo: 0.4, crest: 0.6 } : { lean: -17, neck: -0.75, head: -10, wo: 0.72, wu: 26, ws: -24, wt: 18, vo: 0.1, crest: 1, crouch: 5 });
  A.hitFx = function (v, t, dir, k, c) { for (let i = 0; i < (k > 0.6 ? 3 : 1); i++) Fx.feather({ x: c.x + dir * (2 + i * 5), y: c.y - 6 - i * 4, floorY: v.y + 2, t0: t + i * 0.04, tones: ['#9fbccd', '#3f5a75', '#0d141f'] }); Fx.kind('reMsBits', { x: c.x, y: c.y + 10, dir, n: 4, h: 18, w: 5, up: 8, lean: 50, t0: t, life: 0.6, seed: Math.round(t * 50) % 90 }); };
  A.glowOf = (v, t, out) => { const k = v.reHz || 0; if (k < 0.3 || v.u.down) return; const e = reMsAt(v, J => J.H(1.5, -0.7, 2.6)); out.push({ x: e.x, y: e.y, r: 11, col: [150, 226, 255], a: 0.2 * k }); };
  Object.assign(A, { stepSfx: 'reMsStepS', wide: 66, front: 20, camTall: 214, hz: 60, blurK: v => ((v.p && (v.p.wo > 0.4 || v.p.air > 6)) ? 0.25 : 0.45) }); try { Object.defineProperty(A, 'ghosts', { value: null, configurable: true, writable: true }); } catch (e) { /* it had none */ }
  // over the fighting only as close as shows all of it
  A.cineCam = function (V, a, t, c) {
    const F = (x0, x1, o) => sfkFrame(V, a, t, c, x0, x1, o), v = V.of(a.actor), n = a.done ? -1 : a.bi, b = a.blows[n < 0 ? a.blows.length - 1 : n], g = (b && b.tgt) || a.target, x = g ? g.x : v.x; if (!v || (a.move && a.move.fp)) return null; const lo = Math.min(x, v.x), hi = Math.max(x, v.x);
    if (a.id === 'msKicks') { const third = a.blows.length > 2 && t > a.blows[1].L + 0.3 && t < a.blows[2].L + 0.3; return F(lo - 60, hi + 70, { from: 0.45, z: 1.7, up: third ? 66 : 50, y: g.y, ease: 5, min: 1.1, stay: 0.4 }); }
    if (a.id === 'msGust') return F(lo - 70, hi + 66, { from: 0.2, z: 1.45, up: 52, y: 288, ease: 4, min: 1.05, stay: 0.4 });
    if (a.id === 'msBuffet') return F(lo - 60, hi + 66, { from: 0.25, z: 1.7, up: 56, y: g.y, ease: 6, min: 1.1, stay: 0.4 });
    if (a.id === 'msHide') return F(v.x - 120, v.x + 100, { from: 0.4, z: 1.55, up: 34, y: a.actor.y, ease: 3, min: 1.1, stay: 0.5 });
    if (a.id === 'msLunge' || a.id === 'swLunge') { const s = t - (b ? b.L : t); return s < -0.12 ? F(x - 46, v.x + 76, { from: a.id === 'swLunge' ? 0.1 : 0.7, z: 1.62, up: 26, y: (a.actor.y + g.y) / 2, ease: 3, min: 1.05 }) : F(x - 120, x + 128, { from: 0, z: 1.62, up: 24, y: g.y, ease: 9, min: 1.05, stay: 0.7 }); } return null;
  };
  A.cineDark = function (V, a, t) { const f = (k, i, i1, o, o1) => k * smooth(clamp((t - i) / i1, 0, 1)) * (1 - smooth(clamp((t - o) / o1, 0, 1))), h = a.blows[0]; if (a.move && a.move.fp) return 0; if (a.id === 'msHide') return f(0.16, a.t0 + 0.4, 0.8, a.t0 + 1.7, 0.6); if (a.id === 'msLunge') return f(0.3, h.L - 1.7, 1, h.L + 0.04, 0.5); if (a.id === 'swLunge') return f(0.22, a.t0, 0.3, h.L + 0.04, 0.5); return 0; };
  // struck up close while it stood still: no rings, no star. Everything about it stands up at once, the water under it jumps, and its eye is on whoever did it
  const on0 = View.on; View.on = function (e) {
    if (!e || e.type !== 'swWake') return on0.apply(this, arguments); const k = ['ring', 'star'], had = k.map(n => [n, Object.prototype.hasOwnProperty.call(Fx, n), Fx[n]]), n = this.lights.length; for (const m of k) Fx[m] = () => null; let r; try { r = on0.apply(this, arguments); } finally { for (const [m, own, f] of had) if (own) Fx[m] = f; else delete Fx[m]; } for (let i = n; i < this.lights.length; i++) this.lights[i].a = Math.min(this.lights[i].a, 0.2);
    const v = e.unit && this.of(e.unit); if (v) { Fx.kind('reMsSplat', { x: v.x, y: v.y + 3, w: 46, h: 8, t0: e.t + 0.04, life: 0.5, seed: 7 }); Fx.kind('reMsBits', { x: v.x, y: v.y + 1, dir: 0, n: 9, h: 40, w: 26, t0: e.t + 0.04, life: 0.8, seed: 12 }); Sfx.play('reMsCreakS', 0.04); } return r;
  };

  // ---------------------------------------------------------------- it was standing there already: a pale shape in the mist, further back. It walks out of it, toes last, and stops
  ARRIVE.stalker = { len: 2.7, keys: [[0, 'rmWalk', 0], [1.72, 'rmWalk', 0], [1.98, 'rmStop', 0.26, 'out'], [2.36, 'rmFreeze', 0.24], [2.7, 'idle', 0.32]],
    at(v, s, p) { const k = 1 - Math.pow(1 - LIFE.k(s, 0.1, 1.74), 1.35), far = 1 - k, W = 74; p.ghost = Math.max(p.ghost, 1 - smooth(LIFE.k(s, 0.25, 1.1))); p.run = LIFE.k(s, 0.05, 0.2) * (1 - LIFE.k(s, 1.66, 0.16)); p.gait = Math.round(-far * W / (15 * 1.75) * 24) / 24; p.stp *= 1 - LIFE.k(s, 1.75, 0.2); v.reArr = { t: View.F ? View.F.t : 0, k: 1 - smooth(LIFE.k(s, 0.3, 1.2)) }; if (s < 0.1) { v.reHz = 1; v.reHx = v.u.x + W; v.reHy = v.u.y - 26; } return { dx: Math.round(W * far), dy: Math.round(-26 * far), alpha: LIFE.k(s, 0, 0.35) }; },
    cues: [[0.02, () => Sfx.play('reMsHushS')], ...[0.55, 1.05, 1.62].map(s => [s, (V, v, t) => { Sfx.play('reMsStepS'); const x = v.x - 12; Fx.kind('reMsSplat', { x, y: v.y + 2, w: 13, h: 4, t0: t, life: 0.36, seed: 3 }); Fx.kind('reMsFilm', { x, y: v.y + 2, w: 15, h: 2, t0: t, life: 3, floor: true, seed: Math.round(s * 9) }); }]), [2.0, (V, v, t) => { const p = reMsAt(v, J => J.H(25, 1.8)); Fx.kind('reMsDrop', { x: p.x, y: p.y, y1: v.u.y + 2, t0: t + 0.2, life: 1 }); Sfx.play('reMsDripS', 0.7, 0.6); }]] };
  // beaten: one leg goes, it sits down in the water, its neck stays up the longest; then that goes too, and the water closes over it, flat
  FALL.stalker = { len: 2.5, lie: 0.1, keys: [[0, 'rmF1', 0], [0.2, 'rmF1', 0.2, 'out'], [0.52, 'rmF2', 0.3, 'in'], [0.76, 'rmF3', 0.22], [1.08, 'rmF3', 0.3], [1.42, 'rmF4', 0.32, 'in'], [2.5, 'rmF4', 0]],
    at(v, s) { const k = LIFE.k(s, 1.56, 0.8), d = Math.round(36 * k * k); if (d > 0) v.clipY = v.u.y + 6; if (v.reFall) v.reFall.sink = d; return { dy: d, alpha: 1 - LIFE.k(s, 2.2, 0.25) }; },
    cues: [[0.02, () => Sfx.play('msCroak')], [0.5, (V, v, t) => { Sfx.play('reMsSplashS'); Fx.kind('reMsSplat', { x: v.u.x + 8, y: v.u.y + 3, w: 48, h: 9, t0: t, life: 0.5, seed: 4 }); const x = v.u.x - 6, y = v.u.y, T = t; v.reFall = Fx.kind('reMsPool', { v, x, y, rx: 84, ry: 22, t0: t, life: 3.6, floor: true, k: q => smooth(clamp((q - T) / 0.9, 0, 1)) * (1 - smooth(clamp((q - T - 2.3) / 1.1, 0, 1))) }); }], [1.4, (V, v, t) => { Sfx.play('reMsSplashS', 0, 0.6); Fx.kind('reMsSplat', { x: v.u.x - 58, y: v.u.y + 3, w: 26, h: 6, t0: t, life: 0.45, seed: 6 }); }], [2.25, () => Sfx.play('reMsDripS', 0, 0.8)]] };
}
