'use strict';
// THE LODGER, first look (area 5 act 3's secret boss, docs/plan/77-area-5-enemies.md section 6.3): the best chess player in the world, nine years into a weekend. Long and
// languid, a silk dressing gown in the green and ivory of a board, nothing on her feet, copper hair pinned up with two pawns, and a set she has carved out of
// driftwood as tall as people. The brush is kit.js and cloth.js. Every name starts with ldg.
//
// Pose words (pixels from the floor under her, x+ toward the party; degrees, 0 at the party, -90 up):
//   hx hy hips     cx cy cl  the middle of her chest, and its lean     ff ffu ft fb fbu bt  the near and the far foot: where, how far lifted, how far the toes point down
//   rx ry lx ly  the near and far hand     er el  which way the elbows bend     tip  the head's nod     knight  1: she's leaning on one     tour  1: she's the queen, and moving like a knight

const LDG = {
  green: a5R(['#02120e', '#052a20', '#0a4c38', '#127854', '#24a870', '#70e0a0', '#dcffe0']), greenF: a5R(['#020c0c', '#041e1a', '#08382c', '#0e5640', '#1a7a58', '#4cac80']), ivory: a5R(['#3c4038', '#747a64', '#b0b294', '#e0dcbc', '#fff8e0', '#ffffff']), ivoryF: a5R(['#2c3230', '#565e50', '#868c74', '#b4b494', '#dcd8b8']),
  hair: a5R(['#2c0a08', '#641a0e', '#a43818', '#dc6428', '#ff9c4c', '#ffdc98']), skin: a5R(['#5c2c2c', '#a06052', '#dc9c80', '#fcc8a4', '#ffe6cc', '#fffaf0']), wood: a5R(['#1c1618', '#3c3232', '#665850', '#948678', '#beb29e', '#e6dcc6', '#fffaec']),
  black: a5R(['#0a1a18', '#1c4034', '#34745a', '#64b48c', '#d0fce0']), sash: a5R(['#1c0c04', '#5c3408', '#a87014', '#e8b83c', '#fff0a0']),
};
const LDG_POSES = {
  idle: { hx: 1, hy: -46, cx: -5, cy: -69, cl: -13, ff: 18, ffu: 0, ft: 0, fb: 8, fbu: 0, bt: 0, rx: -50, ry: -81, lx: 24, ly: -84, er: 1, el: 1, tip: -4, knight: 1, tour: 0, tm: 0 },
  tour: { hx: 9, hy: -43, cx: 1, cy: -64, cl: -17, ff: 36, ffu: 1, ft: 0, fb: -17, fbu: 9, bt: 58, rx: -27, ry: -92, lx: 36, ly: -77, er: 1, el: 1, tip: 2, knight: 0, tour: 1, tm: 2 },
};
const LDG_FACE = a5Pal({ h: '#641a0e', H: '#a43818', J: '#dc6428', N: '#ff9c4c', a: '#8c4438', s: '#d08c74', S: '#fcc8a4', T: '#fff0dc', k: '#2c0c10', i: '#28b070', w: '#fffaf0', b: '#f0a08c', m: '#5c2420' });
const LDG_LIDS = { 6: '.hJHasSbbbSSbbb', 7: '.hJhasSkikSSkik' };          // (nine years of being bored)
const LDG_ROWS = [
  '..hHJJHHJJHh...',
  '.hHJNNJJNNJHh..',
  '.HJNNJHHsSJNHh.',
  '.HJNJHsSSSSJHSs',
  '.HJJHaSShhSSShS',
  '.HJHasShSSSSSSS',
  '.hJHasSkkkSSkkk',
  '.hJhasSSiiSSSiS',
  '.hHhaasmSSSSTSS',
  '..hHaasbSSSSTTS',
  '..hJHaassSSSSs.',
  '...hJ.aassSSs..',
  '....h..aasss...'];

// one of the small ones: a pawn. a: which way its head points
function ldgPawn(c, a, s, R) { const u = castAt(c, a); a5Mass([['c', u(-0.4 * s, -2.7 * s), u(-0.4 * s, 2.7 * s), 1.1 * s, 1.1 * s], ['c', u(0.6 * s), u(4.8 * s), 2.0 * s, 0.8 * s], ['c', u(5 * s, -2 * s), u(5 * s, 2 * s), 0.7 * s, 0.7 * s], ['c', u(7.7 * s), u(7.7 * s), 2.5 * s, 2.5 * s]], R, { grain: 0, amb: 0.2, soft: 0, k: 4 }); }
// chequers that follow cloth: f(x, y) gives [across, down] in squares
const ldgCheck = (A, B, f) => a5Recol(A, (x, y) => { const [u, v] = f(x, y); return (Math.floor(u) + Math.floor(v)) & 1 ? B : null; });
const ldgFrame = (o, ang, w, h, x0 = 0, y0 = 0) => { const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R); return (x, y) => { const X = x - o.x, Y = y - o.y; return [(X * c + Y * s) / w + 40 + x0, (Y * c - X * s) / h + 40 + y0]; }; };

// the knight she's leaning on: driftwood, bleached, with the sea's own grain in it. Facing away
function ldgKnight(cx) {
  const R = LDG.wood, q = (x, y, c) => [cx + x, y, c]; const flow = (x, y) => { const v = clamp((-y - 10) / 70, 0, 1); return -1.4 - 0.9 * Math.sin(v * 3 + (x - cx) * 0.06); };
  a5Mass([['p', a5Sp([q(-17, -3, 1), q(-19, -7), q(-15, -11), q(-13, -15), q(13, -15), q(15, -11), q(19, -7), q(17, -3, 1), q(17, 1.6), q(0, 3.4), q(-17, 1.6)], 5), 7, 0.85]], R, { dir: 0, len: 12, wid: 1.4, grain: 0.2, amb: 0.18, folds: [{ p: [q(-18, -4.6), q(0, -2.6), q(18, -4.6)], w: 2.4, d: 0.36, end: 0 }, { p: [q(-15, -11.4), q(0, -9.4), q(15, -11.4)], w: 2.4, d: 0.34, end: 0 }] });
  a5Mass([['p', a5Sp([q(-13, -13), q(-17, -24), q(-16, -35), q(-11, -45), q(-13, -50), q(-20, -47), q(-28, -46, 0), q(-32, -51), q(-30, -58), q(-22, -67), q(-15, -76), q(-13, -80), q(-10, -91, 1), q(-5, -83), q(1, -80), q(9, -73), q(14, -60), q(16, -42), q(13, -24), q(12, -13)], 7), 11, 0.86]], R, { dir: flow, len: 17, wid: 1.8, grain: 0.22, amb: 0.2, gain: 0.62, at: [cx, -40], seed: 9, folds: [
    { p: [q(-12, -50), q(-6, -56), q(-6, -64), q(-11, -70)], w: 4, d: 0.36, end: 0.2 }, { p: [q(-29, -51), q(-25, -52.6)], w: 2, d: 0.4, sp: false, end: 0 }, { p: [q(-25, -60), q(-18, -60), q(-13, -55)], w: 3, d: 0.22 },
    { p: [q(-4, -80), q(2, -70), q(5, -54), q(4, -36), q(0, -20)], w: 3.6, d: 0.38, end: 0.1 }, { p: [q(-13, -40), q(-9, -28), q(-8, -14)], w: 3, d: 0.24, end: 0.2 }] });
  for (const [x, y, l] of [[8, -72, 7], [11, -65, 8], [13, -57, 9], [14, -49, 9], [14, -41, 9], [13, -33, 8]]) a5Ln([q(x, y), q(x - l * 0.55, y + 1.4), q(x - l, y + 5)], R.t[1]);          // (its mane, cut in with a knife)
  { const e = { x: cx - 18, y: -65 }; for (let j = -3; j <= 3; j++) for (let i = -5; i <= 5; i++) if ((i / 4.4) ** 2 + ((j - i * 0.2) / 2.2) ** 2 < 1) a5Dot(e.x + i, e.y + j, R.t[(i / 2.4) ** 2 + (j / 2) ** 2 < 1 ? 0 : 2]); a5Dot(e.x + 1, e.y - 1, R.t[6]); a5Ln([[e.x - 6, e.y - 1.6], [e.x, e.y - 4], [e.x + 6, e.y - 1]], R.t[0]); a5Dot(cx - 29, -53.6, R.t[0]); a5Dot(cx - 28, -53.6, R.t[0]); }
  for (const [x, y, r] of [[-2, -28, 1.8], [6, -20, 1.3]]) for (let a = 0; a < 20; a++) { a5Dot(cx + x + Math.cos(a / 20 * TAU) * r * 1.8, y + Math.sin(a / 20 * TAU) * r * 2.4, R.t[1]); a5Dot(cx + x, y, R.t[0]); a5Dot(cx + x, y + 1, R.t[0]); }
}
function ldgRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }; [G.kF, G.aF] = a5Ik([p.hx + 1, p.hy], [p.ff, -4 - p.ffu], 23.4, 23.4, -1); [G.kB, G.aB] = a5Ik([p.hx - 1, p.hy], [p.fb, -4 - p.fbu], 23, 23, -1); G.sR = C(-8, -7.6); G.sL = C(7, -8.6); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 17.6, 17.4, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 17, 17, p.el); G.n = C(0.6, -12.4); G.hd = { x: G.n.x + 2.6, y: G.n.y - 9.4 }; return G; }
const ldgLeg = (h, k, a, tilt, far) => { const R = LDG.skin; a5Mass([['c', h, k, 5.8, 3.5], ['c', k, clbMix(k, a, 0.36), 3.4, 3.6], ['c', clbMix(k, a, 0.36), a, 3.6, 1.9]], R, { grain: 0.03, amb: far ? 0.04 : 0.22, gain: far ? 0.5 : 0.6, folds: [{ p: [clbOff(k, -3, 1), clbOff(k, 1.4, 1.6)], w: 2, d: 0.14, sp: false }] }); a5Foot(a, R, 1, tilt); };
// a wide silk sleeve: the arm in it, and what hangs from it. D: the points it hangs through
function ldgSleeve(s, e, h, D, far) {
  const A = far ? LDG.greenF : LDG.green, B = far ? LDG.ivoryF : LDG.ivory, w = clbMix(e, h, 0.8), g = Math.atan2(w.y - s.y, w.x - s.x) / D2R;
  a5Mass([['p', a5Sp([clbOff(s, -3, -4), clbOff(e, 0, -4.4), clbOff(w, 0, -3.8), ...D, clbOff(s, 0, 7)], 6), 6, 0.8]], A, { dir: 1.5, len: 9, wid: 1.8, grain: 0.1, amb: far ? 0.12 : 0.16, at: s, folds: [{ p: [clbMix(e, w, 0.7), clbMix(a5P(D[0]), a5P(D[1]), 0.4)], w: 3.6, d: 0.3, end: 0.2 }, { p: [e, clbMix(a5P(D[1]), a5P(D[Math.min(2, D.length - 1)]), 0.5)], w: 3.4, d: 0.28, end: 0.2 }] });
  ldgCheck(A, B, ldgFrame(s, g, 6, 6, 0.2, 0.5)); a5Ln([clbOff(w, -0.6, -3.4), ...D.slice(0, 1).map(a5P)], LDG.sash.t[3], false);
}
function ldgPaint(p) {
  const G = ldgRig(p), R = LDG, C = G.C, pt = (x, y, c) => [x, y, c]; if (p.tour) prBegin(-116, -150, 84, 28); else prBegin(-96, -124, 56, 24); if (p.tour) ldgL(p, G); if (p.knight) ldgKnight(-47);
  const H = G.hd, hh = (x, y) => ({ x: H.x + x, y: H.y + y });
  // her hair, behind: up in a great loose knot with a pawn each way, or down at last
  if (p.tour) { for (const [i, L] of [[[-4, -6], [-18, -14], [-38, -16], [-62, -28]], [[-5, -4], [-22, -10], [-42, -6], [-70, -18]], [[-6, 0], [-20, 0], [-38, 6], [-60, 2]], [[-5, 4], [-16, 10], [-32, 16], [-50, 14]], [[-3, -7], [-14, -18], [-30, -26], [-50, -40]], [[-6, 2], [-24, 6], [-46, 0], [-66, -8]], [[-5, -2], [-26, -16], [-46, -14], [-58, -24]]].entries()) a5Mass(a5Lock(L.map(([x, y]) => hh(x, y)), 4.4 - 0.2 * i, 0.6, 6), R.hair, { dir: Math.PI, len: 16, wid: 1.4, grain: 0.24, amb: 0.02 + 0.07 * (i % 3), seed: i + 2, soft: 0 }); a5Mass([['c', hh(-4, -3), hh(-3, 3), 7.6, 6.4]], R.hair, { dir: 2.4, len: 8, wid: 1.2, grain: 0.3, amb: 0.04 }); }
  else { a5Mass(a5Lock([hh(-6, 0), hh(-10, 9), hh(-7, 18), hh(-11, 28)], 3, 0.5), R.hair, { dir: 1.5, len: 8, wid: 1.1, grain: 0.3, amb: 0.08 }); a5Mass([['c', hh(-6, -10), hh(-3, -13), 8.4, 7.4], ['c', hh(-11, -6), hh(-8, -5), 5.4, 6]], R.hair, { dir: (x, y) => Math.atan2(y - H.y + 10, x - H.x + 5) + 1.5, len: 15, wid: 1.6, grain: 0.22, amb: 0.12, folds: [{ p: [hh(-13, -10), hh(-6, -15), hh(3, -13)], w: 2.6, d: 0.3 }, { p: [hh(-12, -4), hh(-5, -8), hh(2, -9)], w: 2.6, d: 0.3 }] }); ldgPawn(hh(-13.4, -13.4), -160, 1.5, R.black); ldgPawn(hh(-7, -18.6), -108, 1.5, R.ivory); a5Mass(a5Lock([hh(-3, -18), hh(-10, -16), hh(-12, -9), hh(-8, -4)], 2.4, 0.8), R.hair, { dir: 2, len: 8, wid: 1, grain: 0.3, amb: 0.2 }); }
  // the far sleeve and what she has in that hand
  if (p.tour) { a5Hand(G.hL, 22, R.skin, 0.9, [[0, 9.4], [24, 4], [42, 3.8], [60, 3.4], [-54, 4.4]]); ldgSleeve(G.sL, G.eL, G.hL, [pt(24, -62), pt(8, -50, 1), pt(10, -60)], true); } else { a5Palm(G.hL, -100, R.skin, 0.8, 1); ldgSleeve(G.sL, G.eL, G.hL, [pt(26, -74), pt(28, -52, 1), pt(18, -48), pt(9, -58)], true); ldgPawn({ x: G.hL.x + 2.6, y: G.hL.y - 4 }, -88, 1.3, R.ivory); a5Mass([['c', G.hL, clbOff(G.hL, 3.4, -4), 1.7, 1.1]], R.skin, { grain: 0, amb: 0.3 }); a5Mass([['c', clbOff(G.hL, -1.6, -1), clbOff(G.hL, 0.4, -5.6), 1.4, 1]], R.skin, { grain: 0, amb: 0.36 }); a5Mass([['c', clbOff(G.hL, 1.6, 0.6), clbOff(G.hL, 6.4, -1.6), 1.2, 0.8]], R.skin, { grain: 0, amb: 0.3 }); }
  if (p.tour) ldgFan(p, G); else {
    // the gown behind her, the far leg, and the near one out of it
    a5Mass([['p', a5Sp([pt(-6, -50), pt(-10, -20), pt(-12, 2, 1), pt(10, 3), pt(31, 3, 1), pt(24, -9), pt(15, -28), pt(10, -50)], 7), 8, 0.6]], R.greenF, { dir: 1.4, len: 14, grain: 0.14, amb: 0.02 }); ldgLeg([3, -46], G.kB, G.aB, 0, true); ldgLeg([2, -46], G.kF, G.aF, 0, false);
    // the gown: over the hip, down, and out along the floor
    const U = a5Uv([-13, -56], [8, -58], [-54, 5], [12, 5]); a5Mass([['p', a5Sp([C(-6, 8), pt(-13, -46), pt(-14, -26), pt(-22, -8), pt(-46, 0), pt(-58, 5, 1), pt(-34, 7.6), pt(-10, 6), pt(9, 6.4, 1), pt(3, -10), pt(7, -30), pt(10, -48), C(8, 8)], 8), 11, 0.8]], R.green, { dir: (x, y) => 1.75 + clamp((y + 30) / 30, 0, 1) * 0.9 * (x < -10 ? 1 : 0.2), len: 15, wid: 2, grain: 0.1, amb: 0.14, gain: 0.6, at: [0, -50], seed: 4, folds: [{ p: [pt(2, -50), pt(-4, -28), pt(-14, -8), pt(-32, 2)], w: 5, d: 0.32, end: 0.1 }, { p: [pt(-7, -46), pt(-10, -26), pt(-20, -7), pt(-44, 3)], w: 4, d: 0.26, end: 0.2 }, { p: [pt(6, -46), pt(1, -24), pt(-2, 3)], w: 4.4, d: 0.3, end: 0.1 }] });
    ldgCheck(R.green, R.ivory, (x, y) => { const [u, v] = U(x, y); return [u * 5 + 0.12 * Math.sin(v * 11) + 20, Math.pow(clamp(v, 0, 2), 0.86) * 8.4 + 0.2 * Math.sin(u * 7) + 20]; }); a5Ln([C(8, 8), pt(10, -46), pt(7, -30), pt(3.4, -10), pt(8.4, 5.4)], R.sash.t[3]);
  }
  // her shoulders, bare; the gown coming off one of them; the sash
  a5Mass([['c', C(-7, -8), C(6, -8.6), 4.4, 4], ['c', C(0, -8), C(0.4, 0), 7, 6.4], ['c', C(0.2, -7), G.n, 3, 2.8]], R.skin, { grain: 0.03, amb: 0.2, folds: [{ p: [C(-4, -10.4), C(2, -8), C(7, -10)], w: 1.8, d: 0.2, sp: false }] });
  a5Mass([['p', a5Sp([C(5, -8), C(9.6, -6), C(9, 3), C(7.6, 10), C(-2, 11), C(-0.4, 4), pt(C(3.4, -3).x, C(3.4, -3).y)], 6), 5, 0.8]], R.greenF, { dir: 1.4, len: 8, grain: 0.1, amb: 0.2 }); ldgCheck(R.greenF, R.ivoryF, ldgFrame(C(0, 0), p.cl + 30, 4.4, 4.4)); a5Ln([C(5, -8), C(2.6, -2), C(-1, 5)], R.sash.t[3]);
  a5Mass([['p', a5Sp([C(-12, -5.6), C(-5, -4), C(1, 1), C(6, 7), C(7.6, 11), C(-7.6, 11), C(-9, 4)], 6), 6, 0.86]], R.green, { dir: 1.2, len: 9, grain: 0.1, amb: 0.16, folds: [{ p: [C(-9, 0), C(-2, 5), C(5, 9)], w: 3, d: 0.3 }, { p: [C(-8, 5), C(-2, 9)], w: 2.6, d: 0.24 }] }); ldgCheck(R.green, R.ivory, ldgFrame(C(0, 0), p.cl - 34, 5, 5, 0.3, 0.2)); a5Ln([C(-12, -5.4), C(-5, -3.6), C(1, 1.4), C(6, 7.4)], R.sash.t[4]);
  { const a = C(-8, 9.6), b = C(8, 9), W = p.tour; a5Mass([['c', a, b, 2.3, 2.3]], R.sash, { dir: 0.1, len: 7, wid: 1, grain: 0.24, amb: 0.14 }); for (const L of W ? [[C(-6, 10), C(-18, 6), C(-30, 12), C(-44, 6)], [C(-6, 10), C(-16, 13), C(-28, 20), C(-38, 18)]] : [[C(4, 10), C(7, 18), C(9, 28), C(11, 38)], [C(5, 10), C(10, 17), C(15, 24), C(18, 31)]]) a5Ribbon(L, 2, R.sash, { twist: 3, norim: false }); a5Mass([['c', C(W ? -6 : 4, 9), C(W ? -5 : 5.6, 10), 2.6, 2.4]], R.sash, { grain: 0, amb: 0.3 }); }
  a5Map(p.tour ? LDG_ROWS : LDG_ROWS.map((q, i) => LDG_LIDS[i] || q), LDG_FACE, H.x, H.y, 9, 7, p.tip); if (!p.tour) a5Mass(a5Lock([hh(-3, -5), hh(-6, 2), hh(-4, 9), hh(-6, 15)], 1.7, 0.5), R.hair, { dir: 1.5, len: 6, wid: 1, grain: 0.3, amb: 0.24 }); else a5Mass(a5Lock([hh(0, -7), hh(-7, -6), hh(-13, 1), hh(-22, 2)], 3, 0.5), R.hair, { dir: 2.8, len: 8, wid: 1, grain: 0.3, amb: 0.22 });
  // the near arm: over the horse's neck, or up behind her with a pin in it
  if (p.tour) { ldgPawn(clbOff(G.hR, -3, -4), -122, 1.35, R.ivory); ldgPawn(clbOff(G.hR, 1, -5), -86, 1.35, R.black); a5Hand(G.hR, -104, R.skin, 0.86); ldgSleeve(G.sR, G.eR, G.hR, [pt(-36, -80), pt(-52, -66, 1), pt(-34, -60), pt(-18, -60)], false); } else { a5Hand(G.hR, 118, R.skin, 0.9, [[-20, 6], [-6, 7.4], [8, 7], [24, 5.4], [-60, 4.6]]); ldgSleeve(G.sR, G.eR, G.hR, [pt(-45, -72), pt(-44, -44, 1), pt(-29, -46), pt(-16, -57)], false); }
  return G;
}
// the gown when she moves: every square of it in the air
function ldgFan(p, G) {
  const R = LDG, w = { x: p.hx - 5, y: p.hy - 9 }, pt = (x, y, c) => [x, y, c], O = { x: w.x + 9, y: w.y - 3 }; 
  a5Mass([['p', a5Sp([pt(w.x + 8, w.y), pt(-14, -40), pt(-34, -18), pt(-52, -4, 1), pt(-30, -6), pt(-6, -14, 1), pt(6, -26), pt(18, -36), pt(16, -48)], 7), 8, 0.6]], R.greenF, { dir: 2.4, len: 14, grain: 0.14, amb: 0.02 }); ldgLeg([p.hx - 1, p.hy], G.kB, G.aB, p.bt, true); ldgLeg([p.hx + 1, p.hy], G.kF, G.aF, 0, false);
  a5Mass([['p', a5Sp([pt(w.x - 1, w.y - 4), pt(-24, -68), pt(-52, -84), pt(-86, -106, 1), pt(-78, -84), pt(-98, -74, 1), pt(-80, -58), pt(-94, -40, 1), pt(-68, -36), pt(-72, -14, 1), pt(-42, -22), pt(-22, -24), pt(2, -30), pt(14, -40), pt(15, -50)], 8), 15, 0.8]], R.green, { dir: (x, y) => Math.atan2(y - O.y, x - O.x), len: 16, wid: 2, grain: 0.1, amb: 0.16, gain: 0.6, at: O, seed: 3, folds: [[-72, -90], [-82, -70], [-76, -47], [-58, -28], [-30, -27]].map(([x, y], i) => ({ p: [O, [lerp(O.x, x, 0.5), lerp(O.y, y, 0.5) - 5 + i * 1.5], [x, y]], w: 5, d: i % 2 ? 0.24 : 0.34, end: 0.05 })) });
  ldgCheck(R.green, R.ivory, (x, y) => { const dx = x - O.x, dy = y - O.y, r = Math.hypot(dx, dy), a = Math.atan2(-dy, -dx) / D2R; return [(a + 5 * Math.sin(r * 0.08)) / 11.5 + 40, Math.pow(r, 0.9) / 7.4 + 0.24 * Math.sin(a * 0.12) + 20]; });
  a5Ln([pt(15, -48), pt(13, -40), pt(2, -31), pt(-20, -25), pt(-42, -23)], R.sash.t[3]);
}
// a knight's move: two along, one across. The way she came, in squares, and the square she is on
function ldgL(p, G) {
  const T = ['#ffffff', '#f4ffdc', '#a8ffb8', '#38d88c', '#0c8c60', '#06483c'].map(PK), y0 = -138, f = { x: G.aF.x + 3, y: 0 }, w = 9;
  const N = 30, len = f.x + 100 - y0; for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) { const u = (i + 0.5) / N, d = u * len, over = f.x + 100, q = d < over ? { x: -100 + d, y: y0 + (c - 0.5) * 9 } : { x: f.x - (c - 0.5) * 9, y: y0 + d - over }, lit = (i + c) & 1, h = hash2(i, c, 4), late = Math.max(0, 1 - u * 2.6); if (h < late * 0.8 - 0.1) continue; const S = 4.9 * (1 - 0.6 * late), g = late * (h - 0.5) * 2.4, ox = late * 14 * (hash2(i, c, 5) - 0.7), oy = late * 22 * (hash2(i, c, 6) - 0.5), X = q.x + ox, Y = q.y + oy, cs = Math.cos(g), sn = Math.sin(g), P = [[-S, -S], [S, -S], [S, S], [-S, S]].map(([a, b]) => [X + a * cs - b * sn, Y + a * sn + b * cs]); a5Fill(P, (x, y) => { const a = (x - X) * cs + (y - Y) * sn, b = (y - Y) * cs - (x - X) * sn, e = Math.max(Math.abs(a), Math.abs(b)); return lit ? T[e > S - 1.3 ? (u > 0.5 ? 1 : 2) : a + b < 0 || u > 0.85 ? 0 : 1] : T[e > S - 1.3 ? 4 : u > 0.8 ? 2 : u > 0.45 ? 3 : 4]; }); }
  a5Fill([[f.x, y0 - 9], [f.x + 9, y0 - 9], [f.x + 9, y0], [f.x, y0]], (x, y) => T[x > f.x + 7.7 || y < y0 - 7.7 ? 1 : 0]);
  const tile = (c, r, k) => { const x = f.x + c * 26 + r * 9, y = r * 9; a5Fill([[x - 17.5, y - 4.5], [x + 8.5, y - 4.5], [x + 17.5, y + 4.5], [x - 8.5, y + 4.5]], (X, Y) => { const e = Math.min(Math.abs(Y - y + 4.5), Math.abs(Y - y - 4.5)) < 1 || Math.min(Math.abs(X - (x - 13 + (Y - y))), Math.abs(X - (x + 13 + (Y - y)))) < 1.4; return e ? T[k > 1 ? 0 : k ? 2 : 4] : k > 1 ? T[hash2(Math.floor(X / 3), Math.floor(Y), 2) > 0.3 ? 1 : 2] : k ? T[4] : hash2(Math.floor(X / 5), Math.floor(Y), 5) > 0.6 ? T[5] : 0; }, k > 1); };
  tile(-3, -1, 1); tile(-2, -1, 1); tile(-1, -1, 1); tile(0, -1, 1); for (const [c, r] of [[-3, 0], [-1, 0], [1, 0], [-2, 1], [0, 1], [1, -1]]) tile(c, r, 0); tile(0, 0, 2);
  for (const [a, l, q] of [[-8, 30, 2.4], [-28, 24, 2], [-172, 26, 2.2], [-150, 20, 1.8], [-50, 14, 1.6], [12, 22, 2], [168, 22, 2]]) { const z = castAt({ x: f.x, y: 0 }, a); for (let k = 14; k < 14 + l; k += 0.6) for (let s = -q * (1 - (k - 14) / l); s <= q * (1 - (k - 14) / l); s += 0.5) { const m = z(k, s); a5Sm(m.x, m.y, T[k < 14 + l * 0.5 ? 0 : 2]); } }
}
A5.lodger = { name: 'The Lodger', move: "Knight's Tour", poses: LDG_POSES, hit: 'tour', draw(p, st) { ldgPaint(p); a5Light(); sprKeep(st, true, null); return st; } };
