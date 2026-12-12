'use strict';
// THE DRAGON, THE COOLER SET (2026-12-12; the user, of the first three in dragon-concept.js: "can we go for a cooler vibe").
// What went: fat, whiskers, rows of teeth, round eyes, brown. What is in: near-black with rare hard highlights, edges like
// blades, a slit of an eye, fire only where he is cracked open, and one image each that nobody else in the game has.
//  A · THE BLACK SUN: a great serpent reared over the party, the swords of everyone he's killed hanging behind him as rays.
//  B · THE ASH KNIGHT: a dragon that stands like a man, his burnt wings a cape, a black greatsword with a molten edge.
//  C · THE NIGHT FURNACE: low and long like a panther, scythe wings, the fire showing through the gaps in him.
// Uses the paint tools in dragon-concept.js. Facing +x, shown mirrored.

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
  for (let i = 0; i < 9; i++) { const q = at(4 - i * 1.6, -4.6 - i * 0.7 - Math.sin(t * 6 - i * 0.8) * 0.5 * i * 0.3); prDot(q, DG_FIRE[clamp(5 - Math.floor(i / 2), 1, 5)]); if (i < 4) prDot(dgPt(q.x, q.y + 1), DG_FIRE[clamp(3 - Math.floor(i / 2), 1, 5)]); }
  dgPoly([at(4, -5.6), at(14, -1.6), at(11, -0.8), at(5, -2)], (x, y, l, d) => d > 0.8 ? DG_FIRE[6] : DG_FIRE[5]);
  // cheek blades, and the near horns: long, and swept right back
  dhSpike(at(-6, 8), at(-21, 15), 2.4 * z); dhSpike(at(-9, 3), at(-27, 6), 2.7 * z);
  horn([[-9, -5, 2.9], [-26, -10, 2.2], [-45, -11, 0.6]]); horn([[-4, -10, 4.6], [-20, -19, 4], [-42, -21, 2.9], [-66, -33, 0.7]]);
}
// a wing: shoulder S, wrist W, finger ends F. The skin is black; its torn hem is still burning
function dhWing(S, W, F, o = {}) {
  const t = o.t || 0, hem = [], R = o.far ? DH.far : DH.hide, pts = [S, W]; F.forEach((f, i) => { pts.push(f); hem.push(f); const g = F[i + 1]; if (g) { const m = dgPt(lerp((f.x + g.x) / 2, W.x, o.cut || 0.2), lerp((f.y + g.y) / 2, W.y, o.cut || 0.2)); pts.push(m); hem.push(m); } });
  dgPoly(pts, (x, y) => {
    let m = 1e9, sd = 0; for (const f of F) { const dx = f.x - W.x, dy = f.y - W.y, L = Math.hypot(dx, dy) || 1, k = ((x - W.x) * dx + (y - W.y) * dy) / (L * L), e = ((x - W.x) * dy - (y - W.y) * dx) / L; if (k > 0 && k < 1.1 && Math.abs(e) < m) { m = Math.abs(e); sd = e; } }
    let h = 1e9; for (let i = 1; i < hem.length; i++) { const a = hem[i - 1], b = hem[i], ex = b.x - a.x, ey = b.y - a.y, k = clamp(((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey || 1), 0, 1); h = Math.min(h, Math.hypot(x - a.x - ex * k, y - a.y - ey * k)); }
    const n = bzNoise(x / 5, y / 5 + t * 1.6, 7) * 9; if (h < n * 0.42 - 0.6) return 0;          // (eaten away)
    if (h < n * 0.42 + 0.7) return DG_FIRE[5]; if (h < n * 0.55 + 1.6) return DG_FIRE[3]; if (h < n * 0.7 + 3) return DG_FIRE[1];
    return dgTone(DH.mem, (sd > 0 ? 2.6 : 1) - clamp(m / 11, 0, 1) * (sd > 0 ? 1.5 : -0.3) + (o.lit || 0) * clamp(1 - h / 46, 0, 1));
  });
  const C = { d: R[1], m: R[3], l: R[5], h: R[6], sep: R[0] }; for (const f of F) { prPart(); prCap(W, f, 1.5, 0.6, C); } prPart(); prCap(S, W, o.arm || 4, (o.arm || 4) * 0.6, C); dhSpike(W, dgPt(W.x + (o.tx == null ? 5 : o.tx), W.y - 9), 1.8);
}
// a greatsword as long as he is: black, its edge molten. h the grip's end, a its angle
function dhGreat(h, a, len, w, t, hot = 1) {
  const at = (x, y) => dgOn(h, a, x, y), g = 17;
  dgPoly([at(g, -w), at(len * 0.82, -w * 1.1), at(len, w * 0.5), at(len * 0.9, w), at(g + 12, w), at(g + 8, w * 1.5), at(g, w * 0.8)], (x, y) => { const u = (x - h.x) * Math.cos(a) + (y - h.y) * Math.sin(a), v = -(x - h.x) * Math.sin(a) + (y - h.y) * Math.cos(a); if (v > w * 0.42) return dgFire(hot * (v > w * 0.72 ? 1.02 : 0.68) - 0.14 * bzNoise(u / 6 - t * 2, 3, 4)); if (v > w * 0.22) return dgFire(hot * 0.3); return v < -w * 0.72 ? DH_COLD[4] : Math.abs(v + w * 0.15) < 0.7 && u < len * 0.75 ? DH_COLD[0] : DH_COLD[v < -w * 0.1 ? 2 : 1]; });
  prPart(); prCap(at(0, 0), at(g, 0), 1.4, 1.4, { d: DH_WRAP[0], m: DH_WRAP[1], l: DH_WRAP[2], h: DH_WRAP[2], sep: DH_WRAP[0] }); dhSpike(at(g, 0), at(g + 4, -w - 8), 2.2); dhSpike(at(g, 0), at(g + 4, w + 8), 2.2); dgEll(at(0, 0), 2.2, 2.2, 0, () => DG_FIRE[3]);
}

// ---------------------------------------------------------------- A · the Black Sun
const DHA_I = [[-112, -34, 1.2], [-98, -16, 3.5], [-74, -8, 6.5], [-46, -10, 9.5], [-20, -16, 12.5], [4, -30, 14.5], [14, -54, 15], [4, -80, 13.5], [-14, -100, 11.5], [-18, -120, 10], [-4, -134, 9], [10, -136, 8.5]];
const DHA_A = [[-118, -54, 1.2], [-108, -32, 3.5], [-84, -16, 6.5], [-54, -14, 9.5], [-26, -22, 12.5], [-8, -42, 14.5], [-10, -68, 15], [-12, -92, 13.5], [2, -110, 11.5], [24, -110, 10], [38, -98, 9], [50, -88, 8.5]];
function dhADraw(p) {
  const t = p.beat || 0, act = p.act || 0, P = dgMixP(DHA_I, DHA_A, act).map(([x, y, r], i) => [x + Math.sin(t * 1.3 - i * 0.5) * 2 * (1 - i / 30), y + Math.cos(t * 1.3 - i * 0.5) * (i < 4 ? 1.2 : 1.8), r]), D = dgSpline(P, 2), n = D.length - 1;
  // the sun: a thin ring of fire behind him, and seven swords for its rays
  const c = act ? dgPt(-20, -104) : dgPt(-14, -112), rr = 38 + Math.sin(t * 1.3) * 1.2, sp = t * 0.12;
  dgFill(c.x - 48, c.y - 48, c.x + 48, c.y + 48, (x, y) => { const d = Math.hypot(x - c.x, y - c.y), a = Math.atan2(y - c.y, x - c.x), w = 1.3 + 2.6 * Math.pow(bzNoise(Math.cos(a) * 2.6 + 20, Math.sin(a) * 2.6 + 20 + t * 1.4, 3), 2) * (1 + act), e = Math.abs(d - rr); return e < w * 0.5 ? DG_FIRE[6] : e < w ? DG_FIRE[4] : e < w + 1 ? DG_FIRE[2] : 0; }, 0); prNoRim();
  for (let i = 2; i < 9; i++) {          // (none in front of his mouth)
    const a = -Math.PI / 2 + (i - 4) * 0.5 + Math.sin(sp + i) * 0.02 - 0.5, len = [34, 42, 37, 46, 54, 46, 38, 43, 33][i], q = dgPt(c.x + Math.cos(a) * (rr + 4), c.y + Math.sin(a) * (rr + 4));
    dgSword(q, a, len, i === 4 ? 3 : 2.3, { seed: i + 2, grip: 8, gd: 3.4, wrap: DH_WRAP });
  }
  const heat = (s) => 0.62 + act * 0.35 + 0.22 * Math.sin(s / 17 - t * 3.2);
  dhSpines(D, 0.08, 0.9, 17, 15, 3); dhTube(D, { heat });
  // the arms: long, thin and bladed
  const arm = (S, E, F, far, a0, a1) => { dhTube([[S.x, S.y, 7], [E.x, E.y, 4.6], [F.x, F.y, 3]], { bare: true, far, L: 7, W: 6 }); dhSpike(dgPt(E.x - 1, E.y), dgPt(E.x - 13, E.y + 5), 2.4); dgEll(F, 3.6, 3.2, 0, (u, v, l) => dhTone(DH.hide, l, 0.6)); dhClaws(F, a0, a1, 4, 10, 1.6); };
  const Q = D[Math.round(n * 0.6)], S = dgPt(Q.x + 4, Q.y - 2); if (act) arm(dgPt(S.x + 2, S.y - 2), dgPt(S.x + 24, S.y + 14), dgPt(S.x + 46, S.y + 4), false, -0.5, 0.9); else arm(S, dgPt(S.x + 10, S.y + 21), dgPt(S.x + 27, S.y + 24), false, 0.1, 1.3);
  const H = D[n], ha = act ? 0.3 : 0.36 + Math.sin(t * 1.3) * 0.02;
  if (act) dgBreath(dgOn(H, 0.46, 18, 8), 0.48, 84, 6, 18, t, 3);
  dhHead(dgPt(H.x + 4, H.y), ha, 0.96, act ? 30 : 0, t, { heat: 0.85 });
}

// ---------------------------------------------------------------- B · the Ash Knight
function dhBDraw(p) {
  const t = p.beat || 0, act = p.act || 0, br = Math.sin(t * 1.4) * 0.8, w = i => Math.sin(t * 2 - i * 0.7) * 3, heat = s => 0.7 + 0.25 * Math.sin(t * 2.8 - s / 12) + act * 0.2;
  const B = (x, y) => dgPt(x + act * clamp(-y / 60, 0, 1.4) * 14, y - br * clamp(-y / 60, 0, 1) + act * 12);
  const leg = (h, k, f, far) => { dhTube([[h.x, h.y, 9.5], [k.x, k.y, 6.6], [f.x - 9, f.y - 17, 3.2], [f.x - 1, f.y - 4, 3]], { bare: true, far, L: 8, W: 7 }); dhSpike(dgPt(k.x + 3, k.y + 3), dgPt(k.x + 9, k.y - 10), 2.6, far ? DH.horn.slice(0, 4).concat(DH.horn[3]) : DH.horn); dgEll(dgPt(f.x + 2, f.y - 2.6), 5.4, 2.8, 0, (u, v, l) => dhTone(DH.hide, l, 0.4)); dhClaws(dgPt(f.x + 5, f.y - 3), -0.1, 0.3, 3, 9, 1.8); };
  // the cape: both wings, streaming out behind him
  const S1 = B(-4, -82), W1 = B(-14, -98);
  dhWing(B(2, -84), B(-2, -102), act ? [dgPt(-96, -118 + w(1)), dgPt(-108, -84 + w(2)), dgPt(-92, -50 + w(3))] : [dgPt(-78, -66 + w(1)), dgPt(-80, -38 + w(2)), dgPt(-62, -14 + w(3))], { t, far: true, tx: 4 });
  // the tail
  dhTube(act ? [[-96, -22 + w(0), 1], [-78, -12, 3], [-52, -14, 5], [-28, -26, 7], [-8, -36, 9]] : [[-88, -12 + w(0), 1], [-70, -5, 3], [-46, -6, 5], [-24, -18, 7], [-8, -40, 9]], { bare: true, L: 7, W: 6 });
  leg(B(3, -42), act ? dgPt(34, -32) : dgPt(17, -27), act ? dgPt(38, 0) : dgPt(15, 0), true);
  // the far arm
  { const a = B(10, -78), e = act ? B(30, -66) : B(20, -58), f = act ? B(46, -70) : B(30, -44); dhTube([[a.x, a.y, 6], [e.x, e.y, 4.2], [f.x, f.y, 3]], { bare: true, far: true }); dhClaws(f, act ? -0.8 : 0.9, act ? 0.6 : 1.9, 4, 9, 1.5); }
  dhWing(S1, W1, act ? [dgPt(-74, -140 + w(1)), dgPt(-100, -106 + w(2)), dgPt(-98, -70 + w(3)), dgPt(-76, -40 + w(4)), dgPt(-42, -30 + w(5))] : [dgPt(-72, -44 + w(1)), dgPt(-66, -20 + w(2)), dgPt(-50, -4 + w(3)), dgPt(-30, -2 + w(4) * 0.5), dgPt(-14, -16)], { t, lit: 1.2, tx: 3 });
  // the body: a narrow waist, a deep chest, cracked open over the fire
  const C = [[-4, -36, 9], [-1, -50, 8.5], [4, -66, 14], [5, -80, 15], [2, -92, 10]].map(([x, y, r]) => { const q = B(x, y); return [q.x, q.y, r]; });
  dhTube(C, { heat: s => heat(s), vb: 0.28, Lp: 8 });
  leg(B(-6, -42), act ? dgPt(4, -26) : dgPt(6, -25), act ? dgPt(-24, 0) : dgPt(-5, 0), false);
  for (const [x, y, dx, dy] of [[8, -42, 10, 12], [0, -40, 8, 18], [-8, -40, 2, 20]]) { const a = B(x, y), b = B(x + dx * 0.4, y + dy); dgPoly([dgPt(a.x - 6, a.y - 3), dgPt(a.x + 5, a.y - 3), dgPt(b.x + 3, b.y - 3), b, dgPt(b.x - 5, b.y - 5)], (X, Y, l, d) => d < 1.1 ? DH.hide[5] : dhTone(DH.hide, l, 0.2)); }          // (scale tassets over his hips)
  // the neck and head
  const N = B(4, -90), H = act ? dgPt(N.x + 24, N.y - 8) : dgPt(N.x + 17, N.y - 33), nk = dgSpline([[N.x - 1, N.y + 6, 10], [N.x + (act ? 6 : -1), N.y - 12, 7.5], [H.x - 6, H.y + 2, 6.5], [H.x, H.y, 6]]);
  dhSpines(nk, 0.1, 0.8, 4, 12, 2.6); dhTube(nk, { heat, vb: 0.3, Lp: 6 });
  dhHead(dgPt(H.x + 2, H.y), act ? 0.1 : 0.16 + Math.sin(t * 1.4) * 0.02, 0.7, act ? 26 : 0, t);
  // the sword: resting on his shoulder, or coming round through everything
  const sh = B(2, -80), hd = act ? B(40, -50) : B(27, -48), el = act ? B(20, -58) : B(10, -58);
  if (act) rbArc(dgPt(B(8, -54).x, B(8, -54).y), 74, 112, -128, 8, (r, k, x, y) => { const n = bzNoise(k * 16, r * 5, 5); if (k < 0.2 + 0.4 * (1 - r) * n + 0.25 * n || r < 0.5 - 0.4 * k) return 0; const h = r * 0.75 + k * 0.45 - n * 0.35; return DG_FIRE[h > 0.88 ? 6 : h > 0.7 ? 5 : h > 0.52 ? 4 : h > 0.36 ? 3 : h > 0.2 ? 2 : 1]; });
  if (act) dhGreat(dgOn(hd, 0.1, -9, 0), 0.1, 104, 6, t); else dhGreat(dgOn(hd, 0.47, -9, 0), 0.47, 108, 6, t, 0.85);
  dhTube([[sh.x, sh.y, 8], [el.x, el.y, 5.4], [hd.x, hd.y, 3.8]], { bare: true }); dhSpike(dgPt(el.x - 2, el.y + 1), dgPt(el.x - 15, el.y + 7), 2.8); dgEll(hd, 4.6, 4.2, 0, (u, v, l) => dhTone(DH.hide, l, 0.8)); dhClaws(dgPt(hd.x + 1, hd.y - 1), 1, 2, 3, 6, 1.3);
  // a great spiked shoulder on the sword side
  for (const [x, y, dx, dy, ww] of [[-7, -84, -19, -15, 5], [1, -89, -8, -20, 5], [8, -86, 7, -15, 4]]) dhSpike(B(x, y), B(x + dx, y + dy), ww); dgEll(B(1, -81), 9, 7.5, 0.25, (u, v, l) => v > 0.6 ? DH.hide[5] : dhTone(DH.hide, l, 0.5));
}

// ---------------------------------------------------------------- C · the Night Furnace
function dhCDraw(p) {
  const t = p.beat || 0, act = p.act || 0, br = Math.sin(t * 1.6) * 0.9, w = i => Math.sin(t * 1.6 - i * 0.6) * 2.4, heat = s => 0.72 + 0.24 * Math.sin(t * 3 - s / 14) + act * 0.2, dx = act * 22, dy = act * 4;
  const B = (x, y) => dgPt(x + dx * clamp((x + 60) / 90, 0, 1), y - br * clamp(-y / 50, 0, 1) + dy);
  const hind = (h, k, a, f, far) => { dhTube([[h.x, h.y, 13], [k.x, k.y, 8.5], [a.x, a.y, 4], [f.x, f.y - 4, 3.6]], { bare: true, far }); dgEll(dgPt(f.x + 3, f.y - 3), 6.6, 3.2, 0, (u, v, l) => dhTone(far ? DH.far : DH.hide, l, 0.4)); dhClaws(dgPt(f.x + 7, f.y - 3), -0.1, 0.3, 3, 10, 2); };
  const fore = (s, e, f, far) => { dhTube([[s.x, s.y, 11], [e.x, e.y, 6.6], [f.x - 2, f.y - 8, 4.2], [f.x, f.y - 4, 4]], { bare: true, far }); dhSpike(dgPt(e.x - 3, e.y - 1), dgPt(e.x - 17, e.y - 9), 3, far ? DH.horn.slice(0, 4).concat(DH.horn[3]) : DH.horn); dgEll(dgPt(f.x + 3, f.y - 3), 7, 3.6, 0, (u, v, l) => dhTone(far ? DH.far : DH.hide, l, 0.4)); dhClaws(dgPt(f.x + 7, f.y - 3), -0.15, 0.35, 4, 11, 2); };
  // the far wing, up like a scythe
  const FW = act ? [[18, -156], [-28, -164], [-62, -134], [-74, -98]] : [[34, -140], [-4, -150], [-38, -128], [-56, -96]];
  dhWing(B(8, -62), act ? B(34, -112) : B(38, -100), FW.map(([x, y], i) => { const q = B(x, y + w(i)); return q; }), { t, far: true, cut: 0.28, tx: 10 });
  hind(B(-36, -34), dgPt(-20, -20), dgPt(-40, -14), dgPt(-32, 0), true); fore(B(24, -44), act ? B(40, -26) : dgPt(30, -22), act ? dgPt(74, -26) : dgPt(46, 0), true);
  // the tail, held off the ground, its end a blade
  const T = [[-128, -46 + w(2) * 2, 1], [-112, -34 + w(1) * 1.6, 3], [-90, -26 + w(0), 5.5], [-66, -28, 8.5], [-44, -36, 12]], D = dgSpline(T); dhSpike(dgPt(T[0][0] + 5, T[0][1] + 3), dgPt(T[0][0] - 18, T[0][1] - 20), 5, DH.horn, 5); dhSpike(dgPt(T[0][0] + 6, T[0][1] + 5), dgPt(T[0][0] - 13, T[0][1] + 8), 3); dhSpines(D, 0.15, 0.85, 7, 12, 2.6); dhTube(D, { bare: true });
  // the body, and the ribs he burns behind: black bars with nothing but fire between them
  const C = [[-48, -36, 14], [-26, -42, 13], [0, -46, 17], [22, -50, 18], [38, -52, 13]].map(([x, y, r]) => { const q = B(x, y); return [q.x, q.y + (y > -40 ? 0 : 0), r]; }), K = dgSpline(C), TL = K[K.length - 1].s;
  dhSpines(K, 0.02, 0.86, 10, 18, 3.6);
  dgTube(K, (s, v, r, l, x, y) => {
    const f = s / TL, rib = f > 0.26 && f < 0.82 && v > -0.3 && v < 0.8;
    if (rib) { const q = (s + 9 * v * v - 3 * v) / 8.4, g = (q - Math.floor(q)) * 8.4; if (g < 4.3) { const h = heat(s) * (1.14 - 0.5 * Math.abs(v - 0.3)) + 0.2 * (bzNoise(x / 4, y / 5 + t * 3, 6) - 0.5); return g < 0.8 || g > 3.6 ? dgFire(h * 0.5) : dgFire(h); } return g < 5.5 ? DH.hide[5] : DH.hide[2]; }
    return dhHide({ bare: true })(s, v, r, l, x, y);
  });
  hind(B(-46, -36), dgPt(-30, -19), dgPt(-56, -15), dgPt(-48, 0), false);
  // the neck thrust forward, low; the head level with them
  const H = act ? B(66, -54) : dgPt(64, -42 - br), nk = dgSpline([[B(30, -54).x, B(30, -54).y, 15], [lerp(B(30, 0).x, H.x, 0.45), H.y - 13, 11.5], [H.x - 8, H.y - 3, 9], [H.x, H.y, 8]]);
  dhSpines(nk, 0.08, 0.72, 5, 17, 3.4); dhTube(nk, { heat, vb: 0.36, Lp: 7 });
  if (act) dgBreath(dgOn(H, 0.22, 24, 9), 0.2, 60, 7, 17, t, 4);
  dhHead(dgPt(H.x + 4, H.y), act ? 0.04 : 0.1 + Math.sin(t * 1.6) * 0.02, 1, act ? 32 : 0, t);
  fore(B(18, -46), act ? B(30, -22) : dgPt(16, -22), act ? dgPt(58, 0) : dgPt(32, 0), false);
  // the near wing: one long black scythe
  const NW = act ? [[-34, -172], [-86, -150], [-104, -108], [-96, -70], [-66, -54]] : [[-30, -160], [-76, -140], [-96, -104], [-92, -70], [-64, -54]];
  dhWing(B(6, -58), act ? B(8, -122) : B(10, -112), NW.map(([x, y], i) => B(x, y + w(i))), { t, lit: 1.1, cut: 0.26, arm: 5.4, tx: 12 });
  dgEll(B(13, -50), 12.5, 10.5, 0.4, (u, v, l) => dhTone(DH.hide, l, 0.3 + (v > 0.72 ? 2.6 : 0)));
}

for (const [k, name, draw, tall, box] of [['dhA', 'The Black Sun', dhADraw, 170, [-150, -215, 170, 12]], ['dhB', 'The Ash Knight', dhBDraw, 130, [-150, -200, 190, 12]], ['dhC', 'The Night Furnace', dhCDraw, 150, [-155, -215, 200, 12]]]) {
  const P = { idle: { act: 0 }, act: { act: 1 } }; for (const n in P) P[n] = Object.assign({}, CAST_BASE, { act: 0, beat: 0, tick: 0, fl: 1, face: 0 }, P[n]);
  ART[k] = { rest: 'idle', mirror: true, poses: P, mass: 3, stride: 30, hitY: 50, hitX: 14, front: 30, wide: 90, tall, face: { x: 10, y: -90 }, shoulder: () => ({ x: 8, y: -70 }), hurt: () => ({}), idle(p, t) { p.beat = t; p.tick = t * 4; },
    draw(p, st, q = {}) { prBegin(...box); draw(p); sprKeep(st, true, q.tint, '#ffc890'); } };
  ART[k + 's'] = Object.assign({}, ART[k], { rest: 'act' });
  for (const s of ['', 's']) KITS[k + s] = { name, art: k + s, hp: 5000, stats: { str: 60, mag: 60, def: 16, res: 16, spd: 30, eva: 10 }, stagger: 40, moves: [] };
}
