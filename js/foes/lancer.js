'use strict';
// THE SCALED LANCER (area 2 act 3's fourth elite, plan 25 section 2.9): his body, poses and idle. Moves: lancer-moves.js; effects and
// sounds: lancer-fx.js.
//
// The best of the ash people who serve the dragon. Armour of the scales it has shed, over a burnt coat; a helm made from a young one's
// skull, the horns swept back, and under it the clay mask they all wear; a long lance with a hollow head; three vials of its breath on
// the belt. Light on his feet, never flat on them. Dark body, one accent: the vials, and, once he is lit, his eyes and his mane.
//
// Pose channels over cast.js's: pa the lance's angle from the near hand (0 at the enemy, 90 down; goes the short way round), sl how far up
// from the butt that hand is, two the far hand on the lance too (gr pixels along it), kn down on one knee, cl the coat and mane blown back,
// lf lifted (falling), jy the whole body off the floor (the view's), hv a vial in the far hand, sp a short spear there. Set by the fight:
// vi how many vials are full, li how far he is lit.

const LC_ARM = 15, LC_L = 92, LCK = { hip: 38, sh: 24, headUp: 40, thigh: 20, shin: 19 };
const LNC = {
  sc: ceP(['#0a0505', '#1a0b0a', '#2e1311', '#481d18', '#6c2f22', '#9c5034', '#dc9a66']), scF: ceP(['#080404', '#120807', '#1f0e0d', '#301513', '#45201b', '#623326', '#8a5538']),
  coat: ceP(['#070708', '#100f12', '#1b191e', '#29252b', '#3d373d', '#5c5254', '#877870']), clay: ceP(['#2a1a14', '#573828', '#8a6248', '#b99574', '#e0c6a4', '#f4e4c8']), horn: ceP(['#0c0807', '#231813', '#43302a', '#6c5446', '#a3886e', '#dcc8a4']),
  steel: ceP(['#0b0a0c', '#1c191d', '#36303a', '#5b535b', '#918786', '#cdc4b6', '#f6efdc']), wood: ceP(['#0c0706', '#1e110d', '#382119', '#573628', '#80563e']), hair: ceP(['#0d0505', '#210b09', '#40140e', '#6a2416', '#9c4020', '#c96c34']),
  fire: ceP(['#4a1006', '#9a2608', '#dc5210', '#ff9028', '#ffd266', '#fff8dc']), glass: ceP(['#0a0c0e', '#1a1e22', '#303638', '#59605e', '#98a09a']),
};
const lcMix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }), lcOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });

// shed scales, sewn on in rows, each lapping the one under it. o the point they hang from, ang its turn (rad), k { far, li, w }
function lcScale(o, ang, k = {}) {
  const c = Math.cos(-ang), s = Math.sin(-ang), A = k.far ? LNC.scF : LNC.sc, W = k.w || 5, H = W * 0.8;
  return (x, y, l, d) => {
    const u = (x - o.x) * c - (y - o.y) * s + 400, v = (x - o.x) * s + (y - o.y) * c + 400; let row = Math.floor(v / H), hit = null; for (const r of [row, row - 1]) { const cu = ((u + (r & 1) * W / 2) % W) - W / 2, cv = v - r * H, e = Math.hypot(cu / (W * 0.56), (cv - H * 0.3) / (H * 1.15)); if (cv >= -H * 0.1 && e < 1) { hit = [e, cv / H, cu / W, r]; if (r === row - 1 || cv > 0) break; } }
    const b = Math.pow(l, 1.4) * 4.8; if (d != null && d < 1.1) return l > 0.5 ? ceTone(A, 5) : A[0]; if (!hit) return k.li > 0.2 && hash2(row, Math.floor((u + (row & 1) * W / 2) / W), 3) < k.li * 0.45 ? LNC.fire[k.li > 0.7 ? 2 : 1] : A[0];
    const [e, t, cu] = hit; return ceTone(A, b + (e > 0.78 ? -1.5 : t < 0.35 ? 0.7 : 0) + (cu < -0.1 && e < 0.7 ? 0.6 : 0));
  };
}
const lcTubeP = (o, a, k) => { const f = lcScale(o, a, k); return (s, v, r, l, x, y) => f(x, y, l, (1 - Math.abs(v)) * r + 0.35); };
const lcCoat = (o, k = {}) => (x, y, l, d) => (d != null && d < 1 ? LNC.coat[l > 0.6 ? 4 : 0] : ceTone(LNC.coat, (k.far ? 0.8 : 1.5) + l * 2.4 + Math.sin((x - o.x) * 0.75 + (y - o.y) * 0.16) * 0.8 + (bzNoise(x / 3, y / 3, 5) - 0.5) * 1.2));
const lcLine = (a, b, C) => prLine(a, b, C, false);

// ---------------------------------------------------------------- the body for a pose
function lcRig(p) {
  const q = Object.assign({}, p, { rHy: p.rHy - 9 * (1 - 0.3 * clamp(p.kn, 0, 1)), lHy: p.lHy - 9 }), kn = clamp(p.kn, 0, 1), G = castRig(LCK, q); G.p = q;
  if (kn > 0) { const mix = (L, H, K, F) => { for (const [k, v] of [['H', H], ['K', K], ['F', F]]) L[k] = lcMix(L[k], v, kn); }; mix(G.back, { x: -3, y: G.hipY + 1 }, { x: -5, y: -4 }, { x: -23, y: -2 }); mix(G.front, { x: 3, y: G.hipY + 1 }, { x: 20, y: G.hipY + 1 }, { x: 18, y: -2 }); }
  G.sR.x -= 3; G.sL.x += 3; const rch = (S, H, m = 2 * LC_ARM - 0.6) => { const d = Math.hypot(H.x - S.x, H.y - S.y); if (d > m) { H.x = S.x + (H.x - S.x) * m / d; H.y = S.y + (H.y - S.y) * m / d; } }; rch(G.sR, G.hand);
  let a = q.pa * D2R, ux = Math.cos(a), uy = Math.sin(a); const len = LC_L - p.sl, fl = (p.jy || 0) + 1 - G.hand.y; if (uy * len > fl) { if (Math.abs(ux) > 0.12) { uy = Math.max(0, fl / len); ux = Math.sign(ux) * Math.sqrt(1 - uy * uy); } }
  G.u = { x: ux, y: uy }; G.an = Math.atan2(uy, ux) / D2R; G.at = castAt(G.hand, G.an); G.tip = G.at(len); G.butt = G.at(-p.sl);
  const two = smooth(clamp(p.two, 0, 1)); if (two > 0) { G.handL = lcMix(G.handL, G.at(p.gr), two); } rch(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, LC_ARM, LC_ARM); G.elL = bwElbow(G.sL, G.handL, LC_ARM, LC_ARM);
  G.neck = { x: G.lean * 1.08 + 2, y: G.sR.y - 4 }; G.ha = q.tip * D2R; G.eye = ceOn(G.neck, G.ha, 9, -8.4); G.mouth = ceOn(G.neck, G.ha, 10, -2); return G;
}
// ---------------------------------------------------------------- parts
function lcTail(pts, w0, paint) { ceTube(ceSpline(pts.map((p, i) => [p.x, p.y, w0 * (1 - i / (pts.length - 0.4))])), paint); }
function lcMane(G, p) {          // bound once at the back of the helm, then loose; on fire when he is lit
  const b = ceOn(G.neck, G.ha, -8, -13), t = p.T, cl = p.cl, lf = p.lf, li = clamp(p.li, 0, 1); for (const [k, w, dy] of [[1, 6, 0], [0.82, 4.6, 5], [0.6, 3.4, 8]]) {
    const pts = []; for (let i = 0; i <= 5; i++) { const f = i / 5, sw = Math.sin(t * 3.2 - f * 3.4 + k * 2) * 3.4 * f; pts.push({ x: b.x - (9 + cl * 1.2) * f * 2.1 * k - 4 * f + sw * lf, y: b.y + dy * f + (28 - cl * 1.6) * f * f * k * (1 - lf * 1.9) - 22 * lf * f + sw * (1 - lf) - 3 * Math.sin(f * 3) }); }
    lcTail(pts, w, (s, v, r, l, x, y) => { const n = bzNoise(s / 5 - t * (li > 0.2 ? 9 : 2), v * 2.2, 6 + dy); if (s > 9 && Math.abs(v) > 0.62 && n < 0.3) return 0; const on = li * 1.4 - (1 - s / 34) * 0.5; return on > 0.35 ? ceTone(LNC.fire, 1.2 + 3.4 * on * (1 - Math.abs(v) * 0.7) + (n - 0.5) * 2.4 - s / 30) : ceTone(LNC.hair, l * 3.8 + (n - 0.5) * 2.2); });
  }
  prPart(); const c = ceOn(G.neck, G.ha, -10, -12); prEll(c, 2.6, 2.4, { d: LNC.horn[1], m: LNC.horn[3], l: LNC.horn[4], h: LNC.horn[5] }, 0.8);
}
function lcLeg(L, p, far) {
  const k = { far, w: 4.4, li: p.li }, ft = L.F, K = L.K, a = Math.atan2(ft.y - K.y, ft.x - K.x) - Math.PI / 2, o = (x, y) => ceOn(K, a, x, y), fa = clamp(a * 0.9 + (ft.y < -8 ? 0.5 : 0), -0.9, 0.9), f = (x, y) => ceOn(ft, fa, x, y);
  ceTube(ceSpline([[L.H.x, L.H.y, 6], [lerp(L.H.x, K.x, 0.5), lerp(L.H.y, K.y, 0.5), 5.6], [K.x, K.y, 4.2]]), (s, v, r, l) => ceTone(LNC.coat, (far ? 0.6 : 1.2) + l * 2.4 + (Math.sin(s * 1.1 + v * 2) > 0.6 ? -0.8 : 0)));          // (wrapped cloth to the knee)
  for (const [x, dx] of [[7, 5], [3, 6]]) cePoly([f(x - 2, -1.6), f(x + dx - 1, 0), f(x + dx, 2), f(x - 2, 2)], (x2, y2, l) => ceTone(LNC.horn, (far ? 1 : 2) + l * 2.2)); cePoly([f(-5, 2), f(-5.4, -4), f(-1, -5.4), f(4, -3.4), f(7, 0), f(7, 2)], lcScale(ft, fa, k));
  ceTube(ceSpline([[o(0, 1).x, o(0, 1).y, 4.4], [lcMix(K, ft, 0.4).x - Math.cos(a) * 1.6, lcMix(K, ft, 0.4).y, 5], [ft.x - 0.4, ft.y - 3, 3.1]]), lcTubeP(K, a, k));
  cePoly([o(-2.6, -3), o(2, -8.4), o(4.2, -4), o(4.8, 0), o(2.6, 4), o(-1.6, 4), o(-3.4, 0)], (x, y, l, d) => ceTone(LNC.horn, (far ? 0.4 : 1) + l * 3.4 - (d < 1 ? 1 : 0)));
}
function lcArm(s, e, h, p, far) {
  const k = { far, w: 4, li: p.li }, a = Math.atan2(h.y - e.y, h.x - e.x), b = Math.atan2(e.y - s.y, e.x - s.x), f = (x, y) => ceOn(h, a, x, y), m = lcMix(e, h, 0.4);
  ceTube(ceSpline([[s.x, s.y, 4.4], [e.x, e.y, 3.6]]), (q, v, r, l) => ceTone(LNC.coat, (far ? 0.6 : 1.3) + l * 2.6)); ceTube(ceSpline([[e.x, e.y, 3.5], [m.x, m.y, 4.5], [h.x, h.y, 3]]), lcTubeP(e, a, k)); const o = (x, y) => ceOn(e, (a + b) / 2, x, y); cePoly([o(-7, -4.6), o(1, -4.6), o(3.6, 0), o(1, 3.6), o(-3, 3)], (x, y, l) => ceTone(LNC.horn, (far ? 0.4 : 1) + l * 3));          // (a spur at the elbow)
  cePoly([f(-3, -3.4), f(1.4, -3.8), f(4, -1.6), f(4, 2.2), f(0, 3.6), f(-3, 3)], (x, y, l) => ceTone(LNC.coat, (far ? 1 : 2) + l * 3)); prPart(); for (const y of [-1.4, 0.8]) lcLine(f(1, y), f(3.6, y), LNC.coat[0]);
}
function lcPauldron(s, p, far, up) {          // three big scales and the spines that grew on them
  const a = up * 0.5, o = (x, y) => ceOn(s, a, x, y), A = far ? LNC.scF : LNC.sc; for (const [x, y, L] of [[-7, -5, 11], [-1, -8, 13], [5, -7, 9]]) cePoly([o(x - 2, y + 4), o(x - 4 - L * 0.28, y - L * 0.84), o(x + 2.4, y + 3)], (X, Y, l) => ceTone(LNC.horn, (far ? 0.4 : 1.2) + l * 3));
  for (const [y, w, h] of [[6.4, 6.4, 7], [2, 8.2, 8], [-3.4, 8, 8.4]]) cePoly([o(-w, y - h * 0.5), o(-w * 0.5, y - h * 0.85), o(w * 0.5, y - h * 0.85), o(w, y - h * 0.4), o(w * 0.95, y + h * 0.25), o(w * 0.5, y + h * 0.2), o(0, y + h * 0.95), o(-w * 0.55, y + h * 0.2), o(-w * 1.2, y + h * 0.5)], (X, Y, l, d) => ceTone(A, (d < 1.1 ? (l > 0.45 ? 5 : 0.4) : 0.6 + Math.pow(l, 1.4) * 4.2 + (bzNoise(X / 2, Y / 5, 4) - 0.5) * 1.2)));
}
function lcVial(c, an, full, far) {          // a glass thumb of it, corked
  const o = (x, y) => ceOn(c, an, x, y), P = LNC.fire; cePoly([o(-2.2, -3), o(2.2, -3), o(2.8, 2), o(1.4, 4.6), o(-1.4, 4.6), o(-2.8, 2)], (x, y, l, d) => (full ? ceTone(P, d < 0.9 ? 2 : 4.4 - (x - c.x > 0.8 ? 0.8 : 0)) : ceTone(LNC.glass, 0.6 + l * 2))); prPart(); for (const y of [-4, -5]) lcLine(o(-1, y), o(1, y), LNC.wood[y === -5 ? 4 : 3]); prNoRim(); prDot(o(-1, -1), full ? P[5] : LNC.glass[4]);
}
function lcBody(G, p) {
  const y = G.hipY, u = G.lean, sh = G.sR.y, cl = p.cl, lf = p.lf, t = p.T, W = { x: u * 0.35, y }, k = { w: 5, li: p.li };
  // the far tail of the coat, the near one over it: split to the belt, ragged where it burnt
  for (const [x, n, f] of [[4, 0, true], [-3, 1, false]]) { const E = { x: W.x + x - 9 - cl * 1.7 - 6 * lf, y: lerp(Math.min(-5, y + 25), y - 12, lf) - Math.abs(cl) * 0.5 }, sw = Math.sin(t * 2.6 + n * 1.7) * (1.4 + Math.abs(cl) * 0.2), N = [lcOff(W, x - 8, -5), lcOff(W, x + 5, -5), { x: lerp(W.x + x + 6, E.x + 7, 0.5), y: lerp(y, E.y, 0.5) }, { x: E.x + 8 + sw, y: E.y - 2 }, { x: E.x + 5 + sw, y: E.y + 2 }, { x: E.x + 2 + sw, y: E.y - 4 }, { x: E.x - 1 + sw, y: E.y + 3 }, { x: E.x - 4 + sw, y: E.y - 5 }, { x: E.x - 6 + sw, y: E.y - 1 }, { x: lerp(W.x + x - 9, E.x - 6, 0.5), y: lerp(y, E.y, 0.45) }]; cePoly(N, lcCoat(W, { far: f })); prPart(); prNoRim(); if (p.li > 0.2) for (const i of [3, 4, 5, 6, 7]) if (hash2(i, Math.floor(t * 9), n) < 0.7) prDot(N[i], LNC.fire[2 + (i & 1)]); }
  // hip plates
  for (const [x, w] of [[6, 4.6], [-6.4, 5.4]]) cePoly([lcOff(W, x - w, -3), lcOff(W, x + w * 0.8, -3), lcOff(W, x + w, 7), lcOff(W, x - 0.6, 14), lcOff(W, x - w, 9)], lcScale(lcOff(W, x, 0), x * 0.02, k));
  const T = [{ x: u - 12, y: sh - 1 }, { x: u - 5, y: sh - 4.6 }, { x: u + 6, y: sh - 4.6 }, { x: u + 11.5, y: sh }, { x: u * 0.85 + 13.4, y: sh + 8 }, { x: u * 0.6 + 8.4, y: y - 8 }, { x: u * 0.4 + 7.6, y: y - 2 }, { x: u * 0.4 - 8.4, y: y - 2 }, { x: u * 0.6 - 8.6, y: y - 9 }, { x: u * 0.85 - 12, y: sh + 9 }]; cePoly(T, lcScale({ x: u * 0.8, y: sh + 8 }, 0.06, k));
  // a strap across it, and the belt they hang from
  prPart(); for (const d of [0, 1, 2]) lcLine({ x: u - 9 + d, y: sh - 2 }, { x: u * 0.5 + 6 + d, y: y - 5 }, LNC.wood[1 + (d === 1 ? 2 : 0)]); ceTube([{ x: W.x - 9, y: y - 4, r: 1.9, s: 0 }, { x: W.x + 9, y: y - 4.6, r: 1.9, s: 18 }], (s, v, r, l) => ceTone(LNC.wood, l * 4.4)); prPart(); prEll(lcOff(W, 1, -4.4), 2.4, 2.2, { d: LNC.horn[1], m: LNC.horn[3], l: LNC.horn[4], h: LNC.horn[5] }, 0.8);
  const held = p.hv > 0.5 ? 1 : 0; for (let i = 0; i < 3; i++) { const on = i < p.vi - (p.hvNew ? 0 : 0); if (held && i === Math.round(p.hvI || 0)) continue; lcVial(lcOff(W, 6.4 - i * 6, 2.4 + (i === 1 ? 0.8 : 0)), 0.12 * Math.sin(t * 2.4 + i) - cl * 0.03, on); }
}
function lcHelm(G, p) {
  const H = G.neck, a = G.ha, at = (x, y) => ceOn(H, a, x, y), li = clamp(p.li, 0, 1), eye = Math.max(p.eye, li * 1.6), bone = (g, b = 0) => (x, y, l, d) => ceTone(LNC.horn, b + (d != null && d < 1 ? (l > 0.5 ? 4.6 : 0.5) : g + Math.pow(l, 1.3) * 3.2 + (bzNoise(x / 3, y / 2, 6) - 0.5) * 1.2)), horn = (P, f) => ceTube(ceSpline(P.map(([x, y, r]) => { const q = at(x, y); return [q.x, q.y, r]; })), (s, v, r, l) => ceTone(LNC.horn, l * 4.6 - f - (s % 5 < 1.3 ? 1.2 : 0)));
  horn([[1, -18, 3], [-9, -25, 2.8], [-21, -27, 2], [-33, -22, 0.7]], 1.3); ceTube(ceSpline([[at(-2, 4).x, at(-2, 4).y, 4.2], [at(-1, -3).x, at(-1, -3).y, 4]]), (s, v, r, l) => ceTone(LNC.coat, 0.6 + l * 2.4));
  // the clay mask under it: a long plain face, one crack, the eyes cut narrow
  cePoly([at(1, -13), at(9.6, -12.6), at(11.4, -7), at(10.6, -1), at(7.4, 4.4), at(3.4, 4), at(0, -2)], (x, y, l, d) => ceTone(LNC.clay, 0.6 + Math.pow(l, 1.2) * 3.6 - (d < 1 ? 0.8 : 0) + (bzNoise(x / 2, y / 3, 9) - 0.5) * 0.8)); prPart(); lcLine(at(5, -10), at(4, 3), LNC.clay[1]); lcLine(at(8, -1), at(10, -0.6), LNC.clay[0]); lcLine(at(6.4, -3.4), at(4.6, 2), LNC.sc[3]);
  // the skull over the top, down to the brow and the cheek, its own teeth along the edge
  cePoly([at(-9, -2), at(-11.6, -10), at(-8, -18), at(0, -21), at(8, -19), at(15, -14.4), at(19.4, -10.6), at(18, -8), at(11, -9.4), at(6, -10.6), at(2, -8.6), at(0, -3), at(-4, 1.6)], bone(0.6)); prPart(); for (const [x, y, h] of [[17, -8.6, 3.4], [14, -9, 2.4], [11, -9.4, 2.8]]) { lcLine(at(x, y), at(x - 0.4, y + h), LNC.clay[4]); } cePoly([at(3, -15.8), at(8.6, -15), at(8, -12.6), at(4, -12.8)], () => LNC.horn[0]); prPart(); prNoRim(); if (li > 0.1) prDot(at(6, -14), LNC.fire[3]);          // (the empty socket)
  prPart(); lcLine(at(-7, -15), at(4, -19), LNC.horn[5]); horn([[-3, -17, 3.6], [-14, -23, 3.2], [-27, -22, 2.4], [-40, -13, 0.8]], 0); horn([[-7, -9, 2.4], [-16, -11, 1.8], [-25, -6, 0.6]], 0.4);
  prPart(); prNoRim(); for (let i = 0; i < 4; i++) prDot(at(6.4 + i, -8.6 + i * 0.2), eye > 0.2 ? LNC.fire[eye > 1.2 ? 5 : i === 1 || i === 2 ? 4 : 3] : LNC.clay[0]); if (eye > 0.2) for (let i = 1; i < 4; i++) prDot(at(6.4 + i, -7.6), LNC.fire[eye > 1.2 ? 4 : 2]); else prDot(at(7.4, -7.6), LNC.clay[0]);
}
function lcLance(G, p) {          // black wood bound in cord, a bone collar, and the head: long, leaf-shaped, hollow down the middle
  const at = G.at, sl = p.sl, L = LC_L - sl, hd = 27, n = L - hd, li = clamp(Math.max(p.li * 0.6, p.hot), 0, 1.2), t = p.T; ceTube([{ ...at(-sl), r: 1.5, s: 0 }, { ...at(n), r: 1.6, s: n + sl }], (s, v, r, l) => ceTone(LNC.wood, 0.4 + l * 3.6 + (s > 24 && s < 42 && Math.floor(s) % 3 === 0 ? -1.4 : 0))); cePoly([at(-sl - 6, 0), at(-sl, -2.2), at(-sl + 2, 0), at(-sl, 2.2)], (x, y, l) => ceTone(LNC.steel, 1 + l * 4));
  for (const s of [-1, 1]) cePoly([at(n - 1, s * 1.4), at(n + 3, s * 8), at(n - 5, s * 10.6), at(n + 1, s * 6), at(n - 5, s * 2)], (x, y, l) => ceTone(LNC.horn, 1 + l * 3.6));          // (the crossbar: two fangs, turned back)
  const half = u => (u < 0.2 ? lerp(2.4, 5, u / 0.2) : lerp(5, 0.2, Math.pow((u - 0.2) / 0.8, 1.15))), A = [], B = []; for (let i = 0; i <= 14; i++) { const u = i / 14; A.push(at(n + u * hd, -half(u))); B.push(at(n + u * hd, half(u))); } cePoly([...A, ...B.reverse()], (x, y, l, d) => { const dx = x - G.hand.x, dy = y - G.hand.y, s = (dx * G.u.x + dy * G.u.y - n) / hd, v = -dx * G.u.y + dy * G.u.x; if (Math.abs(v) < 1.3 && s > 0.14 && s < 0.82) return li > 0.1 ? ceTone(LNC.fire, 1.4 + li * 3 + (bzNoise(s * 8 - t * 7, v, 4) - 0.5) * 2) : LNC.steel[0]; return ceTone(LNC.steel, d < 1 ? (v < 0 ? 6 : 3.4) : v < 0 ? 4 : 2.2); });
  prPart(); for (const s of [-1, 0, 1]) lcLine(at(n - 1 + s, -2), at(n - 1 + s, 2), LNC.horn[3 + s]);
}

// ---------------------------------------------------------------- poses
const LC_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 13, fb: -12, lean: 1, tip: 2, drop: 6, rHx: -3, rHy: -42, lHx: 14, lHy: -44, pa: 8, sl: 34, two: 1, gr: 19, kn: 0, cl: 0, lf: 0, jy: 0, hv: 0, hvI: 2, sp: 0, vi: 3, li: 0, hot: 0, eye: 0.7, T: 0 });
const LC_POSES = (function () {
  const A = o => Object.assign({}, LC_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)), P = { idle: A({}) }; P.home = P.idle; P.guard = P.idle;
  // skips: in, and back
  P.lcCr = A({ drop: 12, lean: 4, tip: 6, ff: 12, fb: -12, pa: 14, cl: -2 }); P.lcSk = A({ adv: 0.55, jy: 22, drop: 1, lean: 8, tip: 4, ff: 17, fb: -19, ffy: 7, fby: 5, pa: 4, cl: 8, lf: 0.15 }); P.lcSkL = S({ drop: 11, lean: 5, tip: 6, ff: 15, fb: -12, pa: 12, cl: 3 });
  P.lcHop = A({ adv: 0.74, jy: 30, drop: 0, lean: -5, tip: 4, ff: 14, fb: -9, ffy: 9, fby: 4, pa: 10, cl: -7, lf: 0.1 }); P.lcHopL = A({ adv: 0.46, drop: 11, lean: 2, tip: 4, ff: 14, fb: -13, pa: 12, cl: 1, lf: 0.15 }); P.lcHop2 = A({ adv: 0.2, jy: 26, drop: 0, lean: -5, tip: 2, ff: 13, fb: -10, ffy: 8, fby: 4, pa: 8, cl: -7, lf: 0.1 }); P.lcHopE = A({ drop: 11, lean: 3, tip: 5, ff: 14, fb: -13, pa: 12, cl: 1, lf: 0.1 });
  // Jump: coiled, gone, and down behind the point
  P.lcJpW = A({ drop: 17, lean: 8, tip: 12, ff: 13, fb: -14, rHx: -2, rHy: -36, pa: 344, cl: -4 }); P.lcUp = A({ adv: 0.5, jy: 440, drop: -2, lean: 3, tip: -22, ff: 2, fb: -7, ffy: 1, fby: 4, rHx: 4, rHy: -66, pa: 282, two: 0, lHx: -11, lHy: -36, cl: 0, lf: -0.5 });
  const dv = { lean: 12, tip: 24, drop: 0, ff: -8, fb: -20, ffy: 22, fby: 30, rHx: 6, rHy: -56, sl: 40, gr: -16, pa: 64, cl: 2, lf: 1 }; P.lcDv = S(Object.assign({}, dv, { jy: 440, adv: 0.5 })); P.lcJp = S(Object.assign({}, dv, { jy: 20, lf: 1 })); P.lcJpH = S(Object.assign({}, dv, { jy: 17, lean: 15, tip: 28, lf: 0.3, fb: -22, fby: 22, ffy: 14, pa: 60 })); P.lcOff = A({ adv: 0.72, jy: 56, drop: 2, lean: -8, tip: -6, ff: 10, fb: -6, ffy: 14, fby: 8, rHx: 2, rHy: -48, pa: 20, cl: -6, lf: 0.2 });
  // Lance Wheel (the turning is lcTurn's)
  const wh = { drop: 5, lean: 2, tip: 4, ff: 14, fb: -12, rHx: 13, rHy: -55, sl: 46, two: 0, lHx: -15, lHy: -48, pa: 46, cl: 4 }; P.lcWhW = S(Object.assign({}, wh, { lean: -3, rHx: 4, rHy: -58, drop: 4 })); P.lcWh = S(wh); P.lcWhB = S(Object.assign({}, wh, { lean: 6, ff: 8, fb: -16, rHx: 15, lHx: -12, drop: 7 })); P.lcWhE = S({ drop: 9, lean: 6, tip: 4, ff: 17, fb: -14, pa: 8, cl: -2 });
  // the vial: off the belt, up under the mask; then the lance for a pipe
  P.lcVi = A({ hv: 1, two: 0, lean: 2, tip: 12, drop: 5, rHx: -10, rHy: -38, pa: 336, lHx: 12, lHy: -32 }); P.lcDk = A({ hv: 1, two: 0, lean: -4, tip: -24, drop: 2, ff: 12, fb: -11, rHx: -11, rHy: -38, pa: 324, lHx: 12, lHy: -64, cl: -1 }); P.lcDkH = A({ hv: 1, two: 0, lean: -5, tip: -28, drop: 1, ff: 12, fb: -11, rHx: -11, rHy: -38, pa: 318, lHx: 11, lHy: -65, cl: 2 });
  const bl = { two: 1, sl: 6, gr: 18, rHx: 14, rHy: -57, pa: 4, tip: 4, ff: 16, fb: -13 }; P.lcBlW = A(Object.assign({}, bl, { lean: -7, tip: -4, drop: 5, rHx: 10, rHy: -58, pa: 0, cl: -3, hot: 0.4 })); P.lcBl = A(Object.assign({}, bl, { lean: 5, drop: 8, cl: 6, hot: 1.2 })); P.lcBl2 = A(Object.assign({}, bl, { lean: 7, drop: 9, rHx: 13, cl: 8, hot: 1.2 })); P.lcBlE = A({ lean: -1, tip: 6, drop: 6, pa: 26, cl: -2, hot: 0.5 });
  // Fire Line: low, round, and the point along the ground
  P.lcLnW = A({ drop: 13, lean: -7, tip: 4, ff: 16, fb: -15, rHx: -10, rHy: -44, sl: 24, gr: 18, pa: 136, cl: -5, hot: 0.8 }); P.lcLn = A({ drop: 17, lean: 12, tip: 12, ff: 20, fb: -18, rHx: 9, rHy: -38, sl: 20, gr: 18, pa: 30, cl: 9, hot: 1.2 }); P.lcLnH = A({ drop: 16, lean: 11, tip: 8, ff: 20, fb: -18, rHx: 8, rHy: -38, sl: 20, gr: 18, pa: 30, cl: 2, hot: 0.9 });
  // Skewer Toss: under their guard, up, over, and down behind him
  P.lcTsW = S({ drop: 14, lean: -6, tip: 8, ff: 16, fb: -14, rHx: -12, rHy: -36, sl: 30, gr: 18, pa: 14, cl: -4 }); P.lcTs = S({ drop: 13, lean: 12, tip: 6, ff: 21, fb: -15, rHx: 8, rHy: -42, sl: 30, gr: 18, pa: 4, cl: 9 }); P.lcTsL = S({ drop: 9, lean: 6, tip: -6, ff: 20, fb: -14, rHx: 8, rHy: -50, sl: 30, gr: 16, pa: 334, cl: 4 }); P.lcTsU = S({ drop: 2, lean: -2, tip: -20, ff: 15, fb: -13, rHx: 2, rHy: -70, sl: 30, gr: 12, pa: 262, cl: 2 }); P.lcTsD = S({ drop: 9, lean: -11, tip: -12, ff: 10, fb: -18, rHx: -13, rHy: -58, sl: 30, gr: 12, pa: 196, cl: -8 }); P.lcTsE = S({ drop: 6, lean: 0, tip: 2, rHx: -3, rHy: -62, sl: 34, gr: 14, pa: 300, cl: 2 });
  // Pin: the short spear off his back, thrown
  const pn = { two: 0, rHx: -8, rHy: -38, pa: 28 }; P.lcPnR = A(Object.assign({}, pn, { lean: 3, tip: 4, drop: 7, lHx: -9, lHy: -62, sp: 1 })); P.lcPnW = A(Object.assign({}, pn, { lean: -9, tip: -6, drop: 4, ff: 17, fb: -12, ffy: 3, lHx: -16, lHy: -64, sp: 1, cl: -4 })); P.lcPn = A(Object.assign({}, pn, { lean: 13, tip: 8, drop: 10, ff: 20, fb: -17, lHx: 29, lHy: -54, cl: 9 })); P.lcPnF = A(Object.assign({}, pn, { lean: 10, tip: 8, drop: 9, ff: 19, fb: -16, lHx: 20, lHy: -38, cl: 1 }));
  // Refill: back to the pot, down on one knee with his back to them
  P.lcFlH = A({ adv: -0.06, jy: 18, drop: 2, lean: -6, tip: 2, ff: 12, fb: -10, ffy: 7, fby: 3, cl: -6 }); P.lcFlW = A({ drop: 12, lean: 0, tip: 6 }); P.lcKn = A({ kn: 1, drop: 15, lean: -3, tip: 16, two: 0, rHx: 14, rHy: -52, sl: 44, pa: 274, lHx: -27, lHy: -44, eye: 0.2 });
  // Sky of Lances
  P.lcSkyD = S(Object.assign({}, dv, { adv: 0.4, jy: 300, hot: 1.2, eye: 2 })); P.lcSkyH = S(Object.assign({}, dv, { jy: 18, hot: 1.2, eye: 2 })); P.lcSkyL = S({ jy: 0, drop: 19, lean: 12, tip: 24, ff: 20, fb: -17, rHx: 12, rHy: -50, sl: 46, gr: -18, pa: 74, cl: 3, hot: 0.6, eye: 1.4 }); P.lcSkyE = S({ drop: 8, lean: 2, tip: 4, ff: 15, fb: -13, rHx: 2, rHy: -52, pa: 30, cl: -2 });
  // falling
  P.lcFlJ = A({ lean: -12, tip: -22, drop: 4, ff: 12, fb: -14, two: 0, rHx: 8, rHy: -52, pa: 330, lHx: -16, lHy: -46, cl: -8 }); P.lcFlS = A({ kn: 0.6, lean: -2, tip: 4, drop: 12, two: 0, rHx: 13, rHy: -52, sl: 46, pa: 86, lHx: -14, lHy: -34, cl: -5 }); P.lcFlK = A({ kn: 1, lean: 5, tip: 14, drop: 15, rHx: 15, rHy: -54, sl: 52, gr: -15, pa: 89, cl: 0 }); P.lcFlE = A({ kn: 1, lean: 11, tip: 40, drop: 18, rHx: 16, rHy: -53, sl: 52, gr: -15, pa: 89, eye: 0 });
  return P;
})();
// the lance going round, on top of the pose: whole turns, so it is where the pose says again when it stops
function lcTurn(a, T) {
  if (!a || a.id !== 'lcWheel' || !a.blows.length) return 0; const s = a.t0 + 0.78, B = a.blows, L0 = B[0].L, L1 = B[B.length - 1].L; if (T <= s) return 0; if (T < L0) return 360 * Math.pow((T - s) / (L0 - s), 1.5); const st = B.length > 1 ? B[1].L - L0 : 0.45; if (T < L1) return 360 * (1 + (T - L0) / st); const k = clamp((T - L1) / 0.6, 0, 1); return 360 * (1 - (1 - k) * (1 - k));
}

ART.lancer = {
  rest: 'idle', facing: 'left', poses: LC_POSES, mass: 2, stepSfx: 'lcStep', noSwing: true, hitY: 42, hitX: 10, front: 12, tall: 92, wide: 64, camTall: 170, face: { x: 9, y: -62 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), edge(p) { const G = lcRig(p); return [G.at(LC_L - p.sl - 27), G.tip]; },
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip - 14, drop: p.drop + 3, pa: p.pa - 8, cl: p.cl - 6 }),
  // On his toes, always: a small bounce that never quite stops. He counts the vials with a fingertip, and now and then lets the lance turn
  // over once round his hand. With none left he stands still; lit, he can't.
  idle(p, t, id, ctx) {
    if (p.kn > 0.5) { p.lean += 0.8 * Math.sin(t * 1.6); p.tip += 1.2 * Math.sin(t * 0.9); p.cl += 1.2 * Math.sin(t * 1.5); return; }          // (down by the pot)
    const lit = p.li0 > 0.5, dry = p.vi < 1, f = lit ? 2.5 : dry ? 0.7 : 1.7, b = Math.abs(Math.sin(t * Math.PI * f * 0.5 + id)); p.drop += 1.4 - 3.4 * b * (dry ? 0.3 : 1); p.ffy += 1.6 * Math.max(0, b - 0.5) * (dry ? 0 : 1); p.fby += 2.4 * Math.max(0, b - 0.4) * (dry ? 0 : 1); p.lean += 1.1 * Math.sin(t * 1.3 + id) + (dry ? 3 : 0); p.tip += 1.6 * Math.sin(t * 0.9) + (dry ? 7 : 0); p.cl += 1.8 * Math.sin(t * 1.5) + (lit ? 3 : 0); p.pa += 2.4 * Math.sin(t * 1.3 + 1);
    const K = this.lcI || (this.lcI = {}), k = K[id] || (K[id] = { t0: t, t }); if (Math.abs(t - k.t) > 0.2) k.t0 = t; k.t = t; const T = (t - k.t0) % 12,          // (counted from when he last came to rest, so nothing starts halfway through)
      c = castBump(T, 2.4, 5, 0.4, 0.5); if (c > 0 && !dry) { const i = Math.min(2, Math.floor((T - 2.8) / 0.62)), n = clamp(i, 0, 2), tap = Math.abs(Math.sin((T - 2.8) / 0.62 * Math.PI)); p.two *= 1 - c; p.lHx = lerp(p.lHx, 10 - n * 5, c); p.lHy = lerp(p.lHy, -33 + 3 * tap, c); p.tip += 12 * c; }
    const s = clamp((T - 8.4) / 1.5, 0, 1), h = castBump(T, 8, 10.3, 0.4, 0.4); if (h > 0 && !dry) { if (s < 1) p.pa += 360 * smooth(s); p.two *= 1 - h; p.rHx = lerp(p.rHx, 12, h); p.rHy = lerp(p.rHy, -62, h); p.sl = lerp(p.sl, 46, h); p.lHx = lerp(p.lHx, -13, h); }
    if (ctx && ctx.aimed) { p.lean += 2; p.drop += 2; p.pa += 4; }
  },
  state(v, p, t, a) {
    const u = v.u, me = a && a.actor === u; p.T = Math.floor(t * 14) / 14; p.vi = u.lcBr == null ? 3 : u.lcBr; if (v.lcLi == null) v.lcLi = u.lcLit ? 1 : 0; const dt = clamp(t - (v.lcT || t), 0, 0.1); v.lcT = t; v.lcLi = clamp(v.lcLi + (u.lcLit && !v.lcDead ? dt * 1.6 : v.lcDead ? -dt * 0.8 : 0), 0, 1); p.li = v.lcLi; p.li0 = v.lcLi;
    if (me) { p.pa += lcTurn(a, View.dispTime ? View.dispTime(a, t) : t); const had = a.lcHad; if (MOVES[a.id].breath && had != null) { const s = t - a.t0; p.hvI = Math.max(0, had - 1); if (a.id === 'lcSky') p.vi = Math.ceil(had * (1 - clamp((s - 0.6) / 0.7, 0, 1))); else p.vi = s < 0.4 ? had : had - 1; } if (a.id === 'lcFill') p.vi = Math.floor(clamp((t - a.t0 - 0.95) / 0.3, 0, 3)); if (a.id === 'lcSky' || a.id === 'lcBurn') { const on = a.id === 'lcSky' ? [0.7, a.lcZ ? a.lcZ - a.t0 + 1.2 : 9] : [0.5, 3]; p.li = Math.max(p.li, clamp((t - a.t0 - on[0]) / 0.4, 0, 1) * (1 - clamp((t - a.t0 - on[1]) / 0.6, 0, 1))); } }
    if (u.down && v.lcDead) { p.eye = 0; p.vi = t < v.lcDead + 0.5 ? 1 : 0; }
  },
  glowOf(v, t, out) { const p = v.p; if (!p || !p.T) return; const G = lcRig(p), s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha, put = (q, r, a, c) => out.push({ x: v.x + s * q.x, y: v.y + (v.lift || 0) + q.y, r, col: c || [255, 150, 60], a: a * al }); if (p.vi > 0) put({ x: G.lean * 0.35 + 1, y: G.hipY + 3 }, 12 + 5 * p.vi, 0.12 + 0.1 * p.vi); if (p.li > 0.1) { put(G.eye, 18, 0.4 * p.li); put({ x: G.lean - 12, y: G.neck.y }, 40, 0.3 * p.li); } if (p.hot > 0.1) put(G.at(LC_L - p.sl - 14), 26, 0.4 * Math.min(1, p.hot)); if (p.hv > 0.5) put(G.handL, 16, 0.4); },
  draw(p, st, o = {}) {
    const G = lcRig(p), back = G.u.x < -0.2 && p.kn < 0.5, farFront = p.two > 0.5 ? !back : p.hv > 0.5 || p.lHx > 16; prBegin(-150, -170, 150, 40);
    lcMane(G, p); if (back) lcLance(G, p); const far = () => { if (p.sp > 0.5) { const q = castAt(G.handL, 4 + G.lean * 0.4); ceTube([{ ...q(-16), r: 1.1, s: 0 }, { ...q(22), r: 1.1, s: 38 }], (s, v, r, l) => ceTone(LNC.wood, l * 4)); cePoly([q(21, -2.4), q(33, 0), q(21, 2.4)], (x, y, l) => ceTone(LNC.steel, 2 + l * 4)); } lcArm(G.sL, G.elL, G.handL, p, true); if (p.hv > 0.5) lcVial(ceOn(G.handL, 0, 2, -5), p.tip * -0.05, true); };
    if (p.sp < 0.5) { const q = castAt({ x: G.lean - 8, y: G.sR.y + 12 }, 236); ceTube([{ ...q(-20), r: 1.1, s: 0 }, { ...q(24), r: 1.1, s: 40 }], (s, v, r, l) => ceTone(LNC.wood, l * 3.4)); cePoly([q(23, -2.2), q(33, 0), q(23, 2.2)], (x, y, l) => ceTone(LNC.steel, 1 + l * 3.4)); }
    if (!farFront) far(); lcPauldron(lcOff(G.sL, 1, -1), p, true, 0.2); lcLeg(G.back, p, true); lcLeg(G.front, p, false); lcBody(G, p); lcHelm(G, p);
    if (farFront) far(); if (!back) lcLance(G, p); lcArm(G.sR, G.elR, G.hand, p, false); lcPauldron(lcOff(G.sR, -1, -1), p, false, clamp((G.elR.y - G.sR.y) / -14, -0.2, 1) * -0.6); sprKeep(st, true, o.tint, '#ffb070');
  },
};
smoothArt(ART.lancer, { lag: { cl: 0.12, lf: 0.1 }, hold: { lean: 0.5, drop: 0.5, tip: 1.2 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.lancer = { slant: 0.18, line: '#140605', drop: '#4a1408', fill: ['#fff8dc', '#ffd266', '#ff9028', '#dc5210', '#9a2608'] };
