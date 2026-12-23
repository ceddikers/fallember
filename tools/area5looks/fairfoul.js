'use strict';
// FAIR AND FOUL, first look (area 5 act 1's secret boss, docs/plan/77-area-5-enemies.md section 6.1): the two people out of a weather house, married for longer than
// they can work out, who have never once seen each other. The brush is kit.js and cloth.js. Names start with ffw (both), frr (Fair), fll (Foul).
//   Fair   all sun: coral and cream stripes, sunburnt, white on his nose, a boater, and a rolled deckchair in the grey of her cape
//   Foul   all storm outside and a clear blue sky inside: the lining of her cape, and of the umbrella she fences with. Socks in the coral of his blazer
//
// Pose words (pixels from the floor under them, x+ toward the party; degrees, 0 at the party, -90 up):
//   hx hy hips     cx cy cl  the middle of the chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted     tip  the head's nod
//   rx ry lx ly  the near and far hand     er el  which way the elbows bend     wind  how far the cloth is blown back
//   Fair: hat 1 on his head, 2 in his far hand   dk 1 the deckchair under his arm, 2 on his back   ga  which way the magnifying glass is held, 0: he hasn't got it out
//   Foul: ua  which way the umbrella points (from its handle to its tip)     dive  1: it is shut and she is coming down on it

const FFW = {
  coral: a5R(['#480c20', '#8c1a34', '#d43c4c', '#ff6e64', '#ffa88c', '#ffe4d0']), coralF: a5R(['#30081a', '#641428', '#a02c40', '#cc5054', '#ec8470']), cream: a5R(['#5c4038', '#a88470', '#e0c4a0', '#fff0d4', '#ffffff']), creamF: a5R(['#443040', '#7c6068', '#b0948c', '#dcc4ac', '#f4e4cc']),
  pink: a5R(['#702030', '#b04048', '#e86c62', '#ff9a80', '#ffc8a8', '#fff0dc']), gold: a5R(['#6c3808', '#b86c14', '#f0b02c', '#ffe070', '#fffcd4']), straw: a5R(['#5c3c10', '#a87424', '#e0b048', '#f8dc80', '#fffcd8']), lemon: a5R(['#7c5408', '#d09c10', '#ffd83c', '#fff48c', '#ffffff']),
  navy: a5R(['#060a18', '#101a34', '#1c2c54', '#2c4478', '#5078ac']), slate: a5R(['#141a30', '#303c5c', '#586c90', '#8ca0c0', '#d0dcec']), wood: a5R(['#2c140a', '#643418', '#a4642c', '#dc9c54', '#ffd898']), leather: a5R(['#1c0a0a', '#4c2018', '#84402c', '#c0744c']), brass: a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']), glass: a5R(['#48b0c8', '#8ce0ec', '#ccfaff', '#ffffff', '#ffffff']),
  cape: a5R(['#0a0c18', '#1a1e30', '#30364c', '#4e586e', '#7a8aa0', '#b4c8d8', '#ecfaff']), capeF: a5R(['#080a14', '#121624', '#222738', '#363e52', '#566478', '#8094a8']), dress: a5R(['#08080f', '#14141f', '#242636', '#3a3f54', '#5c6880']), rubber: a5R(['#030408', '#0a0c16', '#161a2a', '#283048', '#5c7498', '#e0f4ff']),
  cloud: a5R(['#0e0e1c', '#22253e', '#3e4668', '#66729a', '#9caccc', '#e0ecfa']), bolt: a5R(['#a08c30', '#f0e078', '#fffcd0', '#ffffff']), pale: a5R(['#75648a', '#a08eac', '#bcacc0', '#e8dce4', '#ffffff']), black: a5R(['#04040a', '#0e0e1a', '#1c1e30', '#30364c', '#54607c', '#98acc8']), steel: a5R(['#0c1220', '#263650', '#4c6888', '#84a8c4', '#cce4f0', '#ffffff']),
};
const FRR_POSES = {
  idle: { hx: -2, hy: -43, cx: -2, cy: -62, cl: -8, ff: 14, ffu: 0, fb: -9, fbu: 0, tip: -6, rx: 15, ry: -47, lx: 23, ly: -96, er: 1, el: 1, hat: 2, dk: 1, ga: 0, wind: 0.4, tm: 0 },
  glorious: { hx: 0, hy: -39, cx: -5, cy: -58, cl: -15, ff: 27, ffu: 0, fb: -23, fbu: 0, tip: -12, rx: 19, ry: -86, lx: 27, ly: -50, er: 1, el: 1, hat: 1, dk: 2, ga: -58, wind: 1.2, tm: 2 },
};
const FLL_POSES = {
  idle: { hx: -1, hy: -38, cx: -1, cy: -60, cl: -3, ff: 9, ffu: 0, fb: -8, fbu: 0, tip: 0, rx: 15, ry: -55, lx: 8, ly: -46, er: 1, el: 1, ua: -124, dive: 0, wind: 0.4, tm: 0 },
  up: { hx: -14, hy: -52, cx: -6, cy: -72, cl: 20, ff: 6, ffu: 0, fb: -14, fbu: 0, tip: 12, rx: 9, ry: -58, lx: 10, ly: -50, er: 1, el: 1, ua: 82, dive: 1, wind: 1, tm: 2 },
};
const FRR_FACE = a5Pal({ g: '#8c4c0c', G: '#e09c24', Y: '#ffdc68', W: '#fffcd4', a: '#8c2c3c', s: '#c8504c', S: '#ff8c78', T: '#ffbc9c', q: '#f05c5c', k: '#3c1018', N: '#ffffff', n: '#d8e8f4' });
const FRR_ROWS = [
  '....gGGYYYYGg......',
  '..gGYYWWYYYYGGGg...',
  '.gGYWWYGgGYYYYYGg..',
  '.gGYYGgasSgGGYYYGg.',
  '.gGYGaaSSSSSSgGYGg.',
  '.gGGaasSkkSSSkkSg..',
  '.gGgaaskSSkSkSSkS..',
  '..gaaasSSSSNNSSSS..',
  '..gaassqqSSNNnqqs..',
  '...aassqqqSNnSqqs..',
  '...aaassSSSSSSSTs..',
  '....aaassSSSSSTs...',
  '.....aaasSSSSTs....',
  '......aaasssss.....'];
const FLL_FACE = a5Pal({ h: '#22253e', H: '#4a5478', J: '#8494b8', a: '#54486c', s: '#a08cb0', S: '#e0d0de', T: '#ffffff', k: '#0c0a18', i: '#a894ff', b: '#a48cac' });
const FLL_ROWS = [
  '...hHHhhHHhhH..',
  '..hHHaSSShHHhh.',
  '.hHJhaSSSSShHh.',
  '.hHHaShhhSSShhh',
  '.hHhaSSSSSSSSSS',
  '.hHaaSkkkSSkkkS',
  '.hhasSSikSSSikT',
  '..haassSSSSTSST',
  '..haasbSSSSTTSs',
  '...aassSSSSTTs.',
  '....assSSSSSSs.',
  '....aassSSSSs..',
  '.....aassSss...'];

// stripes along a sleeve: how far a point is to one side of the arm
const frrAlong = (s, e, h, r, w) => (x, y) => { let b = 1e9, v = 0; for (const [a, c] of [[s, e], [e, h]]) { const ex = c.x - a.x, ey = c.y - a.y, L2 = ex * ex + ey * ey || 1, k = clamp(((x - a.x) * ex + (y - a.y) * ey) / L2, 0, 1), dx = x - a.x - ex * k, dy = y - a.y - ey * k, d = dx * dx + dy * dy; if (d < b) { b = d; v = (dx * -ey + dy * ex) / Math.sqrt(L2); } } return ((Math.floor((v + r) / w + 40) & 1) ? FFW.cream : null); };
function frrRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }, L = (hx, f, u) => a5Ik([p.hx + hx, p.hy], [f, -4 - u], 20.4, 20, -1); [G.kF, G.aF] = L(2.6, p.ff, p.ffu); [G.kB, G.aB] = L(-2.6, p.fb, p.fbu); G.sR = C(-12, -9); G.sL = C(11, -9.5); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 18.6, 18.4, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 17, 17, p.el); G.n = C(1.4, -14); G.hd = { x: G.n.x + 2.4 + p.tip * 0.1, y: G.n.y - 7 }; return G; }
function frrBoater(c, a) {
  const f = clbFrame(c, a), R = FFW.straw, pt = (x, y, k) => { const q = f(x, y); return [q.x, q.y, k]; };
  a5Mass([['p', a5Sp([pt(-18, 0.2), pt(-10, -2.4), pt(0, -3), pt(10, -2.4), pt(18, 0.2), pt(10, 2), pt(0, 2.6), pt(-10, 2)], 5), 2.4, 0.5]], R, { dir: a * D2R, len: 5, wid: 1.1, grain: 0.3, amb: 0.22 }); a5Ln([f(-15.4, 1), f(-8, 2.4), f(0, 2.8), f(8, 2.4), f(15.4, 1)], R.t[1]);
  a5Mass([['p', a5Sp([pt(-9.8, -1, 1), pt(-9.6, -9.6, 1), pt(0, -10.4), pt(9.6, -9.6, 1), pt(9.8, -1, 1), pt(0, 0.6)], 5), 3, 0.6]], R, { dir: a * D2R, len: 3, wid: 1.2, grain: 0.2, amb: 0.3 }); a5Ln([f(-8.6, -9), f(0, -10), f(8.6, -9)], R.t[4]);
  a5Recol(R, (x, y) => { const q = f(0, 0), d = -(Math.sin(a * D2R) * -(x - q.x) + Math.cos(a * D2R) * (y - q.y)); return d < 5.4 && d > 0.6 ? FFW.navy : null; }); a5Ln([f(-9.4, -5.4), f(0, -4.2), f(9.4, -5.4)], R.t[4]);
}
// the deckchair, rolled: canvas in rings of her grey, its poles sticking out of both ends
function frrChair(a, b) {
  a = a5P(a); b = a5P(b); const L = Math.hypot(b.x - a.x, b.y - a.y), g = Math.atan2(b.y - a.y, b.x - a.x) / D2R, u = castAt(a, g), W = FFW.wood; for (const [s, o, l] of [[-3, -8, 7], [0.5, -5, 10], [3.6, -9, 5]]) a5Mass([['c', u(o, s), u(L + l, s), 1.5, 1.5]], W, { dir: g * D2R, len: 8, wid: 1, grain: 0.24, amb: 0.2 });
  a5Mass([['c', u(5, 0), u(L - 5, 0), 6.6, 6.6], ['c', u(1.4, 0), u(L - 1.4, 0), 5.4, 5.4]], FFW.cream, { dir: (g + 90) * D2R, len: 7, wid: 1.6, grain: 0.14, amb: 0.14, folds: [{ p: [u(2, 2.8), u(L * 0.5, 3.4), u(L - 2, 2.6)], w: 2.4, d: 0.24, end: 0, sp: false }] }); a5Recol(FFW.cream, (x, y) => { const k = (x - a.x) * Math.cos(g * D2R) + (y - a.y) * Math.sin(g * D2R), m = ((k % 11) + 11) % 11; return m < 8 || (m > 9 && m < 10) ? FFW.slate : null; });
  a5Ln([u(L - 3.4, -4), u(L - 1, -1), u(L - 2.4, 3), u(L - 4, 0.6)], FFW.slate.t[0]); for (const k of [L * 0.2, L * 0.8]) { a5Mass([['c', u(k, -6.4), u(k, 6.4), 1.5, 1.5]], FFW.leather, { grain: 0, amb: 0.24 }); prDot(u(k, -2), FFW.brass.t[4]); prDot(u(k, -1), FFW.brass.t[3]); }
}
const frrSleeve = (s, e, h, r, far) => { const A = far ? FFW.coralF : FFW.coral, B = far ? FFW.creamF : FFW.cream, w = clbMix(e, h, 0.78), S = frrAlong(s, e, h, r, 2.7); a5Mass([['c', s, e, r, r * 0.9], ['c', e, w, r * 0.9, r * 0.74]], A, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 9, grain: 0.1, amb: far ? 0.1 : 0.16, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.84), -r, 0), clbOff(e, r * 0.7, 1)], w: 2.8, d: 0.26, sp: false }, { p: [clbOff(clbMix(e, h, 0.34), -r, -1), clbOff(clbMix(e, h, 0.44), r * 0.5, 1)], w: 2.4, d: 0.2, sp: false }] }); a5Recol(A, (x, y) => (S(x, y) ? B : null)); const u = castAt(clbMix(e, h, 0.8), Math.atan2(h.y - e.y, h.x - e.x) / D2R), v = r * 0.76; a5Mass([['c', u(0, -v), u(0, v), 1.6, 1.6]], far ? FFW.creamF : FFW.cream, { grain: 0, amb: 0.3 }); };
const frrShoe = (a, far, up) => { const f = clbFrame({ x: a.x, y: a.y }, up), B = far ? FFW.creamF : FFW.cream, T = FFW.leather; a5Mass([['c', f(-2.4, 1), f(1, 0.8), 2.7, 2.8], ['c', f(1, 1), f(8, 1.9), 2.6, 2.0]], B, { grain: 0, amb: 0.2 }); a5Recol(B, (x, y) => { const k = (x - a.x) * Math.cos(up * D2R) + (y - a.y) * Math.sin(up * D2R); return k > 5.6 || k < -1.4 ? T : null; }); a5Mass([['c', f(-4, 3.8), f(9, 3.9), 0.8, 0.8]], FFW.leather, { grain: 0, soft: 0, amb: 0 }); };
function frrPaint(p) {
  const G = frrRig(p), R = FFW, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [q.x, q.y, c]; prBegin(p.ga ? -70 : -58, p.ga ? -186 : -128, p.ga ? 130 : 60, 24); if (p.ga) frrSun(p, G);
  if (p.dk === 2) frrChair(C(-30, -34), C(14, 24));
  // the far arm, his legs: cream flannels turned up over bare pink ankles
  if (p.ga) { a5Hand(G.hL, 46, R.pink, 0.96, [[0, 9], [34, 4], [50, 3.6], [64, 3.2], [-50, 4.6]]); } else a5Palm(G.hL, 158, R.pink, 0.92, 1); frrSleeve(G.sL, G.eL, G.hL, 4.8, true); if (p.hat === 2) { frrBoater({ x: G.hL.x + 7, y: G.hL.y - 7 }, -24); a5Grip({ x: G.hL.x - 1, y: G.hL.y - 2.6 }, -24, R.pink, 0.86, -1, 0); }
  for (const [hx, k, a, far] of [[2.6, G.kF, G.aF, 1], [-2.6, G.kB, G.aB, 0]]) { const M = far ? R.creamF : R.cream, t = castAt(a, Math.atan2(a.y - k.y, a.x - k.x) / D2R), H = h(hx, -1); a5Mass([['c', t(-5), t(0.6), 2.3, 2.1]], R.pink, { grain: 0, amb: far ? 0.1 : 0.2 }); frrShoe(a, far, 0); a5Mass([['c', H, k, 6.6, 5.2], ['c', k, t(-6), 5.2, 4.6]], M, { dir: Math.atan2(a.y - G.H.y, a.x - G.H.x), len: 13, wid: 2, grain: 0.12, amb: far ? 0.1 : 0.16, folds: [{ p: [clbOff(H, 1, 5), clbOff(clbMix(H, k, 0.8), 1.6, 0), clbOff(clbMix(k, a, 0.6), 1.4, 0)], w: 3, d: 0.26 }, { p: [clbOff(k, -4, 1), clbOff(k, 2, -0.6)], w: 2.6, d: 0.22, sp: false }] }); a5Mass([['c', t(-5.6, -4), t(-5.6, 4), 1.9, 1.9]], M, { grain: 0, amb: far ? 0.16 : 0.26 }); }
  // the lining of the blazer behind him, his shirt, a lemon necktie blown over
  a5Mass([['p', a5Sp([h(-6, -8), pt(h(-15 - 9 * W, 9 - 3 * W), 1), h(-2, 9), pt(h(11, 8), 1), h(9, -8)], 6), 5, 0.6]], R.slate, { dir: 1.6, amb: 0.02, grain: 0.16 });
  a5Mass([['p', a5Sp([C(-4, -14), C(8, -13.4), C(13, -4), C(9.6, 9), h(8, -1), h(-3, 1)], 6), 8, 0.8]], R.cream, { dir: 1.5, len: 8, grain: 0.1, amb: 0.2, folds: [{ p: [C(8, -8), C(8.4, 2), h(5, -3)], w: 2, d: 0.2, end: 0.2 }] });
  { const k = C(6, -11), T = [k, C(8.6, -5), C(9.4 - 3 * W, 3), C(8 - 8 * W, 10 - 3 * W)]; a5Mass(a5Lock(T, 3.4, 1.6), R.lemon, { dir: 0.8, len: 3, grain: 0.2, amb: 0.2 }); a5Mass([['c', clbOff(k, -0.6, 0), clbOff(k, 1, 0.6), 2.3, 2]], R.lemon, { grain: 0, amb: 0.3 }); }
  // the far front of the blazer, then the near: stripes that run in to his waist
  const S = (n, o) => { const a = C(-17, -12), b = C(17, -12), c = h(-15 - 6 * W, 10), d = h(13, 9), F = a5Uv(a, b, c, d); return (x, y) => { const [u] = F(x, y); return Math.floor(u * n + o) & 1 ? null : R.cream; }; }, far = S(11, 0.2);
  a5Mass([['p', a5Sp([pt(C(9, -13.6), 1), C(15.6, -9), C(16, 0), C(12.4, 9), h(11, 2), pt(h(12, 9), 1), pt(h(6.6, 7), 1), C(10.4, 6), C(13, -2)], 6), 4, 0.8]], R.coralF, { dir: 1.5, len: 9, grain: 0.1, amb: 0.2 }); a5Recol(R.coralF, (x, y) => (far(x, y) ? R.creamF : null));
  a5Mass([['p', a5Sp([C(-3, -14.6), C(-13, -11.6), C(-17, -4), C(-13, 9), h(-9.4, -4), h(-11 - 3 * W, 3), pt(h(-15 - 8 * W, 10 - 3 * W), 1), h(-7 - 3 * W, 11), pt(h(2.6, 9), 1), h(2, 0), C(5, 6), C(7, -1), pt(C(5, -12.6), 1)], 7), 9, 0.86]], R.coral, { dir: 1.55, len: 12, wid: 2, grain: 0.1, amb: 0.13, gain: 0.62, at: G.H, seed: 4, folds: [{ p: [C(-13, 5), C(-5, 8.4), C(3, 7)], w: 3.6, d: 0.24 }, { p: [h(-6, 0), h(-9 - 3 * W, 9)], w: 3.4, d: 0.28, end: 0.2 }] }); a5Recol(R.coral, far);
  a5Ln([C(5, -12), C(7, -1), C(5, 6), h(2, 0), h(2.6, 8)], R.coral.t[0]); for (const y of [2.4, 7]) { prPart(); prEll(C(4, y), 1.3, 1.3, R.brass); } a5Mass([['p', a5Sp([pt(C(-9, -6.4), 1), pt(C(-2.4, -5.6), 1), C(-3, -0.4), C(-8.6, -1)], 4), 2, 0.6]], R.cream, { grain: 0, amb: 0.2 }); prDot(C(-6, -3.4), R.lemon.t[2]); prDot(C(-5, -3.4), R.coral.t[2]);
  // his collar, his face, his hat
  const N = G.n; a5Mass([['c', clbOff(N, 0, 2), clbOff(N, 1.4, -4), 4.4, 4.2]], R.pink, { grain: 0, amb: 0 }); a5Mass([['p', a5Sp([pt(clbOff(N, -5.6, -0.4), 1), clbOff(N, -1, 0.8), pt(clbOff(N, 5, 3.4), 1), clbOff(N, 0.6, 5), clbOff(N, -5, 3)], 4), 2, 0.7]], R.cream, { grain: 0, amb: 0.3 });
  a5Map(FRR_ROWS, FRR_FACE, G.hd.x, G.hd.y, 10, 8, p.tip); if (p.hat === 1) frrBoater({ x: G.hd.x - 2.4, y: G.hd.y - 8 }, p.tip - 8);
  // the chair under his arm, and the arm; or the glass
  if (p.dk === 1) frrChair([-35, -44], [35, -54]); if (p.ga) { a5Palm(G.hR, p.ga, R.pink, 0.96, 1); frrGlass(p, G); a5Grip(G.hR, p.ga, R.pink, 0.96, 1, 1); } frrSleeve(G.sR, G.eR, G.hR, 5.4, false); if (!p.ga) { a5Palm(G.hR, -8, R.pink, 0.98, -1); a5Grip(clbOff(G.hR, 0, -1.6), -8, R.pink, 1, -1, 1); }
  return G;
}
const frrAim = (p, G) => { const u = castAt(G.hR, p.ga), c = u(27), f = { x: 96, y: -1 }, L = Math.hypot(f.x - c.x, f.y - c.y), d = { x: (f.x - c.x) / L, y: (f.y - c.y) / L }; return { u, c, f, L, d, n: { x: d.y, y: -d.x } }; };
// a magnifying glass as big as his head, tipped at the spot
function frrGlass(p, G) {
  const { u, c, d, n } = frrAim(p, G), R = FFW, at = (a, r, k) => ({ x: c.x + n.x * Math.cos(a) * r + d.x * Math.sin(a) * r * k, y: c.y + n.y * Math.cos(a) * r + d.y * Math.sin(a) * r * k }), K = 0.72, ring = (r0, r1, M, o) => { const P = []; for (let i = 0; i <= 40; i++) P.push(at(i / 40 * TAU, r0, K)); for (let i = 40; i >= 0; i--) P.push(at(i / 40 * TAU, r1, K)); a5Mass([['p', P, (r0 - r1) / 2, 0.95]], M, o); };
  a5Mass([['c', u(-7), u(6), 2.6, 2.2]], R.wood, { dir: p.ga * D2R, len: 5, wid: 1, grain: 0.2, amb: 0.2 }); a5Mass([['c', u(7), u(15), 1.7, 1.9]], R.brass, { grain: 0, amb: 0.2 }); a5Mass([['c', u(-8), u(-8), 2.6, 2.6]], R.brass, { grain: 0, amb: 0.2 });
  const P = []; for (let i = 0; i < 40; i++) P.push(at(i / 40 * TAU, 13.4, K)); a5Mass([['p', P, 7, 0.6]], R.glass, { grain: 0, amb: -0.12, gain: 0.7, tone: (x, y) => { const v = (x - c.x) * n.x + (y - c.y) * n.y; return Math.abs(v + 4) < 1.4 || Math.abs(v + 8) < 0.8 ? 0.5 : 0; } }); ring(15.6, 12.4, R.brass, { grain: 0.1, dir: 1, amb: 0.2 });
}
// Glorious: the whole sun, through one glass, on to one spot
function frrSun(p, G) {
  const { c, f, L, d, n } = frrAim(p, G), T = ['#ffffff', '#fffbd0', '#ffe25c', '#ffb02c', '#ff7038', '#a82c2c'].map(PK), at = (k, v) => ({ x: c.x + d.x * k + n.x * v, y: c.y + d.y * k + n.y * v }), kv = (x, y) => [(x - c.x) * d.x + (y - c.y) * d.y, (x - c.x) * n.x + (y - c.y) * n.y];
  a5Fill([at(-90, -13), at(-90, 13), at(0, 13), at(0, -13)], (x, y) => { const [k, v] = kv(x, y), ln = hash2(Math.floor((v + 40) / 1.6), 2, 6), on = -k / 90; if (hash2(Math.floor((v + 40) / 1.6), Math.floor((k + 200 + 26 * ln) / 24), 4) < 0.1 + on * 0.8) return 0; return T[ln > 0.62 ? 1 : ln > 0.3 ? 2 : 3]; });
  a5Fill([at(0, -13), at(0, 13), at(L, 1.4), at(L, -1.4)], (x, y) => { const [k, v] = kv(x, y), w = 13 * (1 - k / L) + 1.4, e = Math.abs(v) / w, st = hash2(Math.floor((v / w + 1) * 9), 3, 5); if (e > 0.82) return T[k > L * 0.55 ? 3 : 4]; if (k < L * 0.5 && st > 0.45 + k / L * 1.1) return T[3]; return T[e > 0.6 ? 2 : e > 0.32 ? 1 : 0]; });
  // the spot, the burnt line it has come along, and the smoke
  for (let i = 0; i < 44; i++) { const u = i / 44, x = f.x - 4 - 44 * u, r = hash2(i, 1, 7), hh = (1 - u) * (5 + 13 * r) * (0.6 + 0.4 * Math.sin(i * 1.3)); for (let k = 0; k < hh; k++) a5Sm(x - k * 0.35 + Math.sin(k * 0.6 + i) * 1.1, f.y + 1 - k, T[clamp(Math.floor(1 + k / hh * 4 + u * 1.4), 1, 5)]); a5Sm(x, f.y + 2, PK('#2c1018'), true); a5Sm(x, f.y + 3, PK('#5c1c20'), true); }
  for (let y = -3; y <= 3; y += 0.5) for (let x = -13; x <= 13; x += 0.5) { const e = Math.hypot(x / 13, y / 3); if (e < 1) a5Sm(f.x + x, f.y + 1 + y, T[e < 0.55 ? 0 : e < 0.8 ? 1 : 2], true); }
  for (const [a, l, w] of [[0, 24, 1.6], [180, 24, 1.6], [-90, 26, 2], [-45, 13, 1.4], [-135, 13, 1.4], [-20, 15, 1], [-160, 15, 1]]) { const q = castAt(f, a); for (let k = 0; k < l; k += 0.7) for (let s = -w * (1 - k / l); s <= w * (1 - k / l); s += 0.5) { const z = q(k, s); a5Sm(z.x, z.y, T[k < l * 0.55 ? 0 : k < l * 0.8 ? 1 : 2], true); } }
  for (let j = 0; j < 3; j++) { const P = [], x0 = f.x - 24 - j * 13; for (let k = 0; k <= 46 - j * 8; k++) P.push([x0 - 5 * Math.sin(k * 0.16 + j * 2) * (k / 26) - k * 0.2, f.y - 6 - k]); P.forEach(([x, y], k) => { const w = 1 + 2.2 * Math.sin(Math.PI * k / P.length); for (let s = -w; s <= w; s++) if (hash2(k >> 1, Math.round(s + 9), j) > k / P.length * 0.9 - 0.25) a5Sm(x + s, y, PK(s < -0.4 ? '#3c4464' : k < 12 ? '#a8785c' : '#6c7894')); }); }
}
A5.fair = { name: 'Fair', move: 'Glorious', poses: FRR_POSES, hit: 'glorious', draw(p, st) { frrPaint(p); a5Light(); sprKeep(st, true, null); return st; } };

// ---------------------------------------------------------------- Foul
function fllRig(p) { const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }; G.sR = C(-8, -8); G.sL = C(8, -9); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 15, 15, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 14.6, 14.6, p.el); G.n = C(1, -13); G.hd = { x: G.n.x + 2.4 + p.tip * 0.12, y: G.n.y - 8 }; return G; }
// the umbrella open, seen from inside: a clear day with a few clouds in it, in a black rim
function fllSky(c, r, a, k = 0.94) {
  const R = FFW, at = (g, q) => { const x = Math.cos(g * D2R) * q, y = Math.sin(g * D2R) * q * k, s = Math.sin(a * D2R), o = Math.cos(a * D2R); return { x: c.x + x * o - y * s, y: c.y + x * s + y * o }; }, edge = (q, dip) => { const P = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const v = j / 6, b = 1 - dip * Math.sin(Math.PI * v); P.push(at(i * 45 + v * 45, q * b)); } return P; };
  a5Mass([['p', edge(r + 2.4, 0.09), 4, 0.6]], R.black, { grain: 0.1, amb: 0.1 }); for (let i = 0; i < 8; i++) a5Mass([['c', at(i * 45, r + 1), at(i * 45, r + 4.6), 1.1, 0.8]], R.steel, { grain: 0, soft: 0, amb: 0.3 });
  a5Mass([['p', edge(r, 0.1), 10, 0.3]], A5SKY, { grain: 0.05, dir: 0, len: 12, amb: 0.3, gain: 0.3, tone: (x, y) => { const g = ((Math.atan2(y - c.y, x - c.x) / D2R - a) % 45 + 45) % 45, d = Math.hypot(x - c.x, y - c.y) / r; return (g < 22.5 ? 0.05 : -0.04) + (y - c.y) / r * 0.2 + (d < 0.3 ? -0.08 : 0); } }); a5Recol(A5SKY, a5Clouds([[c.x - 14, c.y - 13, 5.4], [c.x + 12, c.y - 19, 4.2], [c.x - 20, c.y + 9, 4.6], [c.x + 21, c.y - 1, 4], [c.x - 1, c.y - 27, 2.6]]));
  for (let i = 0; i < 8; i++) { a5Ln([at(i * 45, 4), at(i * 45, r - 0.6)], R.black.t[i % 2 ? 1 : 2], false); a5Ln([at(i * 45, 5), at(i * 45 + 1.5, r * 0.45)], R.steel.t[4], false); } prPart(); prEll(c, 3, 3, R.steel);
}
function fllHandle(u) { const R = FFW, P = a5Sp([u(-2), u(-10), u(-14, 2.6), u(-12.4, 7), u(-8, 7.4)], 5, true); a5Mass(P.slice(0, -1).map((q, i) => ['c', q, P[i + 1], 1.9, 1.9]), R.wood, { dir: 1, len: 4, wid: 1, grain: 0.18, amb: 0.2 }); a5Mass([['c', u(-1.6, -1.6), u(-1.6, 1.6), 1.3, 1.3]], R.steel, { grain: 0, amb: 0.3 }); }
// shut, and rolled tight: a long black lance with the sky showing in its folds
function fllLance(h, ang, L) {
  const u = castAt(h, ang), R = FFW, pt = (k, s, c) => { const q = u(k, s); return [q.x, q.y, c]; }; a5Mass([['c', u(0), u(16), 1.4, 1.4]], R.steel, { grain: 0, amb: 0.2 }); a5Mass([['c', u(L - 9), u(L), 1.7, 0.5]], R.steel, { grain: 0, soft: 0, amb: 0.3 });
  a5Mass([['p', a5Sp([pt(13, -3, 1), pt(16, -7.6, 1), pt(20, -6.4), pt(34, -4.6), pt(L - 9, -1.6), pt(L - 7, 0), pt(L - 9, 1.6), pt(34, 4.6), pt(20, 6.4), pt(15, 7.6, 1), pt(13.4, 3, 1), pt(16, 0)], 5), 4.6, 0.9]], R.black, { dir: ang * D2R, len: 12, wid: 1.2, grain: 0.16, amb: 0.24 }); a5Recol(R.black, (x, y) => { const k = (x - h.x) * Math.cos(ang * D2R) + (y - h.y) * Math.sin(ang * D2R), s = -(x - h.x) * Math.sin(ang * D2R) + (y - h.y) * Math.cos(ang * D2R), m = (((k * 0.34 + s * 1.05) % 7) + 7) % 7; return m < 3 ? A5SKY : null; }); a5Mass([['c', u(25, -5), u(27, 5), 1.2, 1.2]], R.cape, { grain: 0, amb: 0.3 }); prDot(u(26, -1), R.steel.t[5]);
}
// hair with weather in it. up: how far it is blown upward
function fllHair(hd, back, up, tm) {
  const R = FFW, H = (x, y) => ({ x: hd.x + x, y: hd.y + y }), L = back ? [[-5, -3, 200, 21, 5, 30], [-6, 1, 172, 19, 4.6, -26], [-6, 5, 150, 20, 4.4, 24], [-6, 8, 128, 17, 3.8, -30], [-4, -7, 226, 22, 5.2, 34], [-1, -9, 250, 21, 5, -28], [3, -9, 276, 20, 4.8, 30], [6, -7, 304, 17, 4.4, -34], [8, -4, 330, 13, 3.6, 34], [-5, -1, 186, 25, 3.4, -20], [0, -9, 262, 26, 3.2, 24], [-4, -6, 214, 27, 3.2, -26]] : [[-6, -5, 214, 12, 3.4, 40], [-2, -7, 252, 12, 3.6, -36], [3, -7, 290, 11, 3.4, 36], [6, -5, 330, 8, 2.8, 50], [-7, 0, 160, 12, 3, 40]];
  const go = ([x, y, a, l, w, c], i) => { const P = [H(x, y)], A = lerp(a, 262 + (a - 262) * 0.36, up); for (let j = 1; j <= 5; j++) { const v = j / 5, g = (A + c * Math.sin(v * 3.4 + tm) * (1 - 0.4 * up)) * D2R, q = P[P.length - 1]; P.push({ x: q.x + Math.cos(g) * l / 5 * (1 + up * 0.7), y: q.y + Math.sin(g) * l / 5 * (1 + up * 0.7) }); } a5Mass(a5Lock(P, w, 0.5, 4), R.cloud, { dir: A * D2R, len: 9, wid: 1.2, grain: 0.3, amb: back ? 0.02 + 0.07 * (i % 3) : 0.2, seed: i + 2, soft: 0 }); };
  if (back) a5Mass([['c', H(-3, -3), H(3, -5), 11, 9.6]], R.cloud, { dir: 0.6, len: 7, wid: 1.4, grain: 0.3, amb: 0 }); L.forEach(go);
  if (!back) { const z = up ? [[-5, -6], [-9, -15], [-4, -18], [-10, -30], [-5, -32], [-9, -42]] : [[-4, -6], [-12, -9], [-10, -14], [-20, -17], [-18, -22], [-28, -27]]; a5Mass(z.slice(0, -1).map((q, i) => ['c', H(...q), H(...z[i + 1]), 1.7 - i * 0.28, 1.5 - i * 0.28]), R.bolt, { grain: 0, soft: 0, amb: 0.3 }); }
}
// a boot too big for her. a: her ankle, g: how far it is turned (0 flat, + toe down)
function fllBoot(a, k, g, far) {
  const f = clbFrame({ x: a.x, y: a.y }, g), R = FFW.rubber, m = far ? 0.02 : 0.08, t = f(-0.4, -13); a5Mass([['c', clbMix(t, k, 0.32), t, 3.6, 3.6]], FFW.coral, { grain: 0, amb: far ? 0.04 : 0.14 }); { const d = Math.atan2(t.y - k.y, t.x - k.x); a5Recol(FFW.coral, (x, y) => (Math.floor(((x - t.x) * Math.cos(d) + (y - t.y) * Math.sin(d) + 40) / 1.9) & 1 ? FFW.cream : null)); }
  a5Mass([['c', f(-0.4, -11), f(-0.6, 0), 5.4, 4.6], ['c', f(-1, 0), f(8.4, 0.4), 4.4, 3.9]], R, { grain: 0.06, dir: 1.5, amb: m, gain: 0.7, folds: [{ p: [f(-5, -2.6), f(3, -3.4)], w: 2.4, d: 0.2, sp: false }] }); a5Ln([f(2.6, -10), f(2.6, -5)], R.t[5], false); a5Ln([f(6, -2.4), f(9.4, -1.6)], R.t[5], false); a5Mass([['c', f(-0.4, -12.6), f(-0.4, -12.6), 0.1, 0.1], ['c', f(-5.4, -12.4), f(4.6, -12.4), 1.6, 1.6]], R, { grain: 0, amb: m + 0.14 }); a5Mass([['c', f(-5, 4), f(11, 4), 1.1, 1.1]], FFW.cape, { grain: 0, soft: 0, amb: far ? 0.1 : 0.2 });
}
const fllSleeve = (s, e, h, far) => a5Mass([['c', s, e, 4.4, 4], ['c', e, clbMix(e, h, 0.84), 4, 3]], far ? FFW.dress : FFW.capeF, { dir: Math.atan2(h.y - s.y, h.x - s.x), len: 7, grain: 0.18, amb: far ? 0.16 : 0.22, folds: [{ p: [clbOff(e, -4, 1), clbOff(e, 3, 0)], w: 2.4, d: 0.24, sp: false }] });
function fllPaint(p) { return p.dive ? fllDive(p) : fllStand(p); }
function fllStand(p) {
  const G = fllRig(p), R = FFW, C = G.C, W = p.wind, pt = (x, y, c) => [x, y, c], u = castAt(G.hR, p.ua), hub = u(48); prBegin(-66, -150, 56, 24);
  fllSky(hub, 34, 10); fllHair(G.hd, true, 0, p.tm);
  // the inside of the cape, her dress, her boots
  a5Mass([['p', a5Sp([C(-8, -8), pt(-18, -30), pt(-20, -21, 1), pt(0, -20), pt(18, -22, 1), pt(16, -34), C(9, -8)], 6), 6, 0.5]], A5SKY, { dir: 1.5, len: 10, grain: 0.08, amb: 0.02, gain: 0.3 }); a5Recol(A5SKY, a5Clouds([[12, -24, 4], [3, -15, 3]]));
  fllBoot({ x: p.ff, y: -4.6 }, { x: 5, y: -30 }, 0, true); fllBoot({ x: p.fb, y: -4.6 }, { x: -5, y: -30 }, 0, false);
  a5Mass([['p', a5Sp([C(-4, -10), C(7, -10), C(8, 2), pt(8, -36), pt(10, -26, 1), pt(2, -24), pt(-8, -26, 1), pt(-6, -38)], 6), 6, 0.8]], R.dress, { dir: 1.5, len: 12, grain: 0.18, amb: 0.14, folds: [{ p: [C(4, 6), pt(5, -30), pt(7, -20)], w: 3, d: 0.3, end: 0.2 }, { p: [C(0, 8), pt(0, -28), pt(-1, -19)], w: 3, d: 0.26, end: 0.2 }] }); a5Mass([['c', C(-6, 5), C(7.6, 5), 1.7, 1.7]], R.rubber, { grain: 0, amb: 0.1 }); prDot(C(4, 5), R.steel.t[5]); prDot(C(5, 5), R.steel.t[3]);
  // the cape: the far side of it, then the near side with its edge turned back
  a5Mass([['p', a5Sp([C(6, -13), C(12, -9), pt(18, -42), pt(23 - 2 * W, -22, 1), pt(19, -20), pt(15, -23, 1), pt(13.6, -36), C(8, -6)], 6), 5, 0.8]], R.capeF, { dir: 1.5, len: 14, wid: 1.6, grain: 0.22, amb: 0.1, folds: [{ p: [C(9.4, -4), pt(16, -42), pt(19, -23)], w: 3, d: 0.3, end: 0.1 }] });
  a5Mass([['c', [0, -48], clbMix([0, -48].reduce((x, y) => ({ x, y })), G.hR, 0.8), 4.4, 3.2]], R.dress, { grain: 0.16, dir: -0.5, len: 5, amb: 0.26 });
  a5Mass([['p', a5Sp([C(-1, -14), C(-10, -11), C(-13, -2), pt(-18, -36), pt(-24 - 7 * W, -22 - W, 1), pt(-20 - 3 * W, -19), pt(-16, -22, 1), pt(-11, -18.6), pt(-6.4, -22, 1), pt(-3, -19), pt(1, -22, 1), pt(1.4, -34), C(4.6, 0), C(6, -10)], 7), 11, 0.86]], R.cape, { dir: (x, y) => 1.62 + (x + 6) * -0.012, len: 16, wid: 1.6, grain: 0.24, amb: 0.1, gain: 0.62, at: [0, -60], seed: 5, folds: [{ p: [C(-7, -7), pt(-13, -42), pt(-19, -18)], w: 4.4, d: 0.34, end: 0.1 }, { p: [C(-2, -4), pt(-6, -38), pt(-9.4, -16)], w: 4.2, d: 0.3, end: 0.1 }, { p: [C(2, -2), pt(-1, -36), pt(-3, -16)], w: 3.4, d: 0.24, end: 0.1 }] });
  for (let i = 0; i < 26; i++) { const x = -20 + 22 * hash2(i, 1, 3), y = -64 + 42 * hash2(i, 2, 3), l = 2 + 4 * hash2(i, 3, 3); for (let k = 0; k < l; k++) a5Dot(x - k * 0.22, y + k, R.cape.t[k === 0 ? 6 : 5]); }          // (the wet on it)
  a5Mass([['p', a5Sp([C(3.4, -9), C(6.4, -9), C(6, 3), pt(5.4, -38), pt(5, -20, 1), pt(0.6, -18.6), pt(1, -38), C(3.8, 2)], 6), 2.4, 0.6]], A5SKY, { dir: 1.5, len: 9, grain: 0.1, amb: 0.22 }); a5Recol(A5SKY, a5Clouds([[4, -54, 2.6], [2, -32, 2.8]], 0.9));
  // her hand on the handle, the shaft over her shoulder, her collar, her face
  { const q = u(46); a5Mass([['c', u(3), q, 1.4, 1.2]], R.steel, { grain: 0, amb: 0.2 }); } const N = G.n; a5Mass([['p', a5Sp([clbOff(N, -9, 6), [N.x - 11, N.y - 6, 1], clbOff(N, -4, -1), clbOff(N, 5, 0), [N.x + 11, N.y - 4, 1], clbOff(N, 9, 5), clbOff(N, 2, 8)], 6), 4, 0.8]], R.cape, { grain: 0.16, dir: 1.2, len: 5, amb: 0.2 }); a5Ln([clbOff(N, -10, -5), clbOff(N, -4, 0), clbOff(N, 2, 1.4), clbOff(N, 10, -3)], A5SKY.t[3]); prPart(); prEll(clbOff(N, 3, 6), 2, 2, R.steel);
  a5Map(FLL_ROWS, FLL_FACE, G.hd.x, G.hd.y, 8, 6, p.tip); fllHair(G.hd, false, 0, p.tm);
  a5Palm(G.hR, p.ua, R.pale, 0.86, 1); fllHandle(u); a5Grip(G.hR, p.ua, R.pale, 0.88, 1, 1);
  // the rain off the rim of it
  const T = ['#ffffff', '#b4e4ff', '#5c9ce0'].map(PK); for (let i = 0; i < 30; i++) { const x = hub.x - 40 + 80 * hash2(i, 1, 8), y0 = hub.y + 10 + 70 * hash2(i, 2, 8), l = 4 + 7 * hash2(i, 3, 8); if (Math.abs(x - hub.x) < 30 || y0 < hub.y) continue; for (let k = 0; k < l; k++) a5Sm(x - k * 0.12, y0 + k, T[k > l - 3 ? 0 : k > l * 0.4 ? 1 : 2]); } return G;
}
// Up, coming down: the umbrella shut, point first, and everything she has on blown up over her head
function fllDive(p) {
  const G = fllRig(p), R = FFW, C = G.C, pt = (x, y, c) => [x, y, c], tipAt = { x: 17, y: -1 }, u = castAt(G.hR, p.ua); prBegin(-96, -186, 104, 26); fllFall(tipAt);
  // the cape from the inside: a clear sky, torn at its edge, in a grey hem
  const cape = d => a5Sp([pt(-10, -84), pt(-26, -88), pt(-48 - d, -112), pt(-64 - d, -146 - d, 1), pt(-46, -134 - d), pt(-34, -160 - d, 1), pt(-20, -140 - d), pt(-4, -168 - d, 1), pt(8, -140 - d), pt(26, -154 - d, 1), pt(30 + d, -126), pt(48 + d, -128 - d, 1), pt(34 + d, -100), pt(14, -86)], 7); a5Mass([['p', cape(2.6), 9, 0.7]], R.cape, { dir: -1.4, len: 12, wid: 1.6, grain: 0.2, amb: 0.16 });
  a5Mass([['p', cape(0), 12, 0.5]], A5SKY, { dir: (x, y) => Math.atan2(y + 80, x), len: 18, wid: 2, grain: 0.12, amb: 0.12, gain: 0.44, at: [0, -80], folds: [[-52, -138], [-34, -152], [-18, -140], [-4, -160], [10, -140], [25, -146], [40, -122]].map(([x, y], i) => ({ p: [[-2 + x * 0.12, -88], [x * 0.6, lerp(-88, y, 0.55)], [x, y]], w: i % 2 ? 4.4 : 3.4, d: i % 2 ? 0.26 : 0.18, end: 0.3 })) }); a5Recol(A5SKY, a5Clouds([[-40, -124, 6], [-10, -146, 5.4], [18, -128, 6.4], [-22, -108, 4], [33, -116, 3.4]]));
  fllHair(G.hd, true, 1, p.tm);
  // far boot, far arm, her dress, near boot
  fllBoot({ x: 22, y: -38 }, { x: 19, y: -58 }, 26, true); a5Mass([['c', [-8, -54], [15, -62], 6, 4.6], ['c', [15, -62], [19, -52], 4.6, 4]], R.dress, { grain: 0.1, amb: 0.02 }); fllSleeve(G.sL, G.eL, G.hL, true);
  a5Mass([['p', a5Sp([C(-6, -12), C(6, -12), C(9, -2), C(7, 8), pt(-2, -56), pt(-14, -46), pt(-22, -52), pt(-18, -62), C(-9, 2)], 6), 7, 0.85]], R.dress, { dir: 1.1, len: 10, grain: 0.18, amb: 0.16, folds: [{ p: [C(-7, 6), C(0, 8), C(7, 5)], w: 3, d: 0.26 }] }); a5Mass([['c', C(-7.6, 7), C(7, 6.4), 1.8, 1.8]], R.rubber, { grain: 0, amb: 0.1 }); prDot(C(3, 6.6), R.steel.t[5]); prDot(C(4, 6.6), R.steel.t[3]);
  fllBoot({ x: -16, y: -30 }, { x: -8, y: -50 }, 30, false); a5Mass([['c', [-15, -54], [-6, -46], 6.4, 5], ['c', [-6, -46], [-10, -42], 5, 4]], R.dress, { grain: 0.1, amb: 0.2, folds: [{ p: [[-14, -50], [-6, -44]], w: 3, d: 0.2, sp: false }] });
  // the shoulders of the cape, its collar, her face looking where it is going
  const N = G.n; a5Mass([['p', a5Sp([C(-1, -15), C(-11, -12), C(-13, -5), C(-6, -4), C(2, -6), C(9, -5), C(12, -10), C(7, -14)], 6), 4, 0.85]], R.cape, { dir: 0.4, len: 6, grain: 0.2, amb: 0.2 }); a5Mass([['p', a5Sp([clbOff(N, -8, 4), [N.x - 10, N.y - 7, 1], clbOff(N, -3, -1), clbOff(N, 5, 1), [N.x + 11, N.y - 2, 1], clbOff(N, 7, 6), clbOff(N, 0, 7)], 6), 4, 0.8]], R.cape, { grain: 0.16, dir: 1.2, len: 5, amb: 0.22 }); a5Ln([clbOff(N, -9, -6), clbOff(N, -3, 0), clbOff(N, 3, 2), clbOff(N, 10, -1.4)], A5SKY.t[3]); prPart(); prEll(clbOff(N, 3, 6), 2, 2, R.steel);
  a5Map(FLL_ROWS, FLL_FACE, G.hd.x, G.hd.y, 8, 6, p.tip); fllHair(G.hd, false, 1, p.tm);
  // both hands on it
  a5Palm(u(9), p.ua, R.pale, 0.86, -1); a5Palm(G.hR, p.ua, R.pale, 0.9, -1); fllLance(G.hR, p.ua, Math.hypot(tipAt.x - G.hR.x, tipAt.y - G.hR.y)); fllHandle(u); a5Grip(u(9.4), p.ua, R.pale, 0.86, -1, 0); a5Grip(G.hR, p.ua, R.pale, 0.9, -1, 1); fllSleeve(G.sR, G.eR, G.hR, false); return G;
}
function fllFall(t) {
  const T = ['#ffffff', '#d4f0ff', '#8cc8ff', '#4c84e0', '#28429c', '#1a2460'].map(PK);
  for (const [s, x0, w] of [[-1, -78, 13], [1, 82, 11]]) { const P = a5Sp([[x0, -182], [x0 * 0.92, -128], [x0 * 0.66 + 4, -70], [t.x + (x0 - t.x) * 0.24, -24], [t.x, t.y]], 20, true), n = P.length - 1; for (let i = 0; i < n; i++) for (let f = 0; f < 1; f += 0.3) { const a = P[i], b = P[i + 1], u = (i + f) / n, L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = s * (b.y - a.y) / L, ny = -s * (b.x - a.x) / L, W = w * Math.pow(Math.sin(Math.PI * clamp(0.06 + u * 0.9, 0, 1)), 0.8), x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); for (let k = 0; k <= W; k += 0.6) { const z = k / Math.max(1, W), st = hash2(Math.floor(k * 0.8), 2, 5); if (z > 0.4 && u < 0.2 + 0.6 * st) continue; if (u < 0.45 && st > 0.3 + u * 1.7) continue; a5Sm(x - nx * k, y - ny * k, T[clamp(Math.floor(z * 3.4 + (1 - u) * 1.2 + (st - 0.5) * 0.7), 0, 5)]); } } }
  // where it goes in: a crown of water
  for (const [a, l, w] of [[-172, 44, 4], [-154, 38, 4.6], [-134, 30, 4.4], [-112, 20, 3.4], [-8, 44, 4], [-26, 38, 4.6], [-46, 30, 4.4], [-68, 20, 3.4]]) { const P = [], g = a * D2R, sd = Math.cos(g) > 0 ? 1 : -1; for (let k = 0; k <= l; k++) { const v = k / l; P.push([t.x + Math.cos(g) * (8 + k) , t.y + 1 + Math.sin(g) * (2 + k) + v * v * 9]); } P.forEach(([x, y], k) => { const v = k / l, W = w * (1 - v) * (0.7 + 0.6 * Math.sin(v * 3)); for (let q = -W; q <= W; q += 0.6) a5Sm(x - Math.sin(g) * q * sd, y + Math.cos(g) * q * sd, T[clamp(Math.floor((q / Math.max(0.5, W) + 1) * 1.6 + v), 0, 4)]); if (v > 0.9) a5Sm(x + sd * 3, y - 2, T[1]); }); }
  for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r = hash2(i, 1, 4); for (let k = 0; k < 2 + 2 * r; k++) a5Sm(t.x + Math.cos(a) * (50 - k * 1.4), t.y + 5 + Math.sin(a) * (8 - k * 0.5), T[Math.sin(a) > 0.1 ? k ? 1 : 0 : 3]); if (r > 0.5) a5Sm(t.x + Math.cos(a) * 34, t.y + 5 + Math.sin(a) * 5, T[2]); }
  for (const [a, l] of [[0, 17], [180, 17], [-90, 0], [-35, 9], [-145, 9]]) { const q = castAt(t, a); for (let k = 0; k < l; k += 0.7) for (let s = -2 * (1 - k / l); s <= 2 * (1 - k / l); s += 0.5) { const z = q(k, s); a5Sm(z.x, z.y, T[k < l * 0.6 ? 0 : 1]); } }
}
A5.foul = { name: 'Foul', move: 'Up', poses: FLL_POSES, hit: 'up', draw(p, st) { fllPaint(p); a5Light(); sprKeep(st, true, null); return st; } };

// ---------------------------------------------------------------- the weather house: two doors, one beam, a dial, and the barrel it floats on. She's at the back end of the beam, he's at the front
const FFH = {
  wall: a5R(['#1c1420', '#3a2a34', '#5e4a4c', '#8c7468', '#b8a088', '#dccab0']), timber: a5R(['#10080c', '#28141a', '#462428', '#6c3c34', '#985e48', '#c89070']), roof: a5R(['#080c18', '#121c30', '#20304a', '#34506c', '#587c94', '#98bcc4']), moss: a5R(['#0c1c1c', '#183430', '#2c5444', '#4c7c58', '#84ac74']),
  dawn: a5R(['#a03c1c', '#e07830', '#ffc050', '#fff0a0', '#ffffff']), rain: a5R(['#0c1a3c', '#183468', '#2c5c9c', '#5494cc', '#a4d8f4']), barrel: a5R(['#180a08', '#3c1c10', '#683420', '#985434', '#c88454']), iron: a5R(['#080a14', '#1c2234', '#3c465c', '#6c7c94', '#b4c8d8']),
};
function ffwHouse() {
  const R = FFH, F = FFW, box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; prBegin(-124, -176, 124, 40);
  // the barrel in the water, and the post up out of it
  a5Mass([['p', a5Sp([[-42, 4, 1], [-46, 16], [-42, 30, 1], [0, 35], [42, 30, 1], [46, 16], [42, 4, 1], [0, 2]], 6), 12, 0.9]], R.barrel, { dir: 0, len: 26, wid: 4, grain: 0.3, amb: 0.2 }); for (const x of [-34, -15, 15, 34]) a5Mass([['p', a5Sp([[x - 2.4, 3], [x + 2.4, 3], [x + 3.4, 18], [x + 2.4, 34], [x - 2.4, 34], [x - 1.4, 18]], 4), 2, 0.6]], R.iron, { grain: 0.2, dir: 1.5, amb: 0.1 });
  // the walls
  a5Mass([['p', [[-44, 0], [-44, -74], [0, -118], [44, -74], [44, 0]], 6, 0.3]], R.wall, { dir: 1.5, len: 9, wid: 2.4, grain: 0.22, amb: 0.08, gain: 0.5 });
  for (const [a, b] of [[[-43, -2], [-43, -74]], [[43, -2], [43, -74]], [[-44, -73], [44, -73]], [[-3, -2], [-3, -73]], [[3, -2], [3, -73]]]) a5Mass([['c', a, b, 2.6, 2.6]], R.timber, { dir: Math.atan2(b[1] - a[1], b[0] - a[0]), len: 12, wid: 1.2, grain: 0.3, amb: 0.14 });
  // the two doorways: fine weather in one, wet in the other
  for (const [cx, M, fine] of [[23, R.dawn, 1], [-23, R.rain, 0]]) {
    const arch = (r, y) => { const P = [[cx - r, y]]; for (let i = 0; i <= 14; i++) { const g = Math.PI + i / 14 * Math.PI; P.push([cx + Math.cos(g) * r, -44 + Math.sin(g) * r * 1.1]); } P.push([cx + r, y]); return P; };
    a5Mass([['p', arch(16.4, 0), 3, 0.8]], R.timber, { dir: 1.5, len: 8, grain: 0.3, amb: 0.2 }); a5Mass([['p', arch(12.6, 0), 30, 0]], M, { grain: 0, soft: 0, amb: 0, gain: 0, tone: (x, y) => { const d = Math.hypot(x - cx, (y + 34) * 0.62) / 22; return fine ? 0.86 - d * 0.62 + (hash2(Math.floor(x / 2), Math.floor(y / 2), 3) - 0.5) * 0.1 : 0.5 - d * 0.36 + (y > -8 ? 0.1 : 0); } });
    if (fine) { for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; for (let k = 6.6; k < 9.4; k += 0.5) a5Dot(cx + Math.cos(g) * k, -36 + Math.sin(g) * k, F.lemon.t[4]); } } else for (let i = 0; i < 30; i++) { const x = cx - 12 + 24 * hash2(i, 1, 2), y = -56 + 52 * hash2(i, 2, 2); for (let k = 0; k < 5; k++) a5Dot(x - k * 0.3, y + k, M.t[k > 2 ? 4 : 3]); }
    a5Ln([[cx - 12, -1], [cx - 12, -44]], R.timber.t[0], false); prPart(); prEll({ x: cx, y: -61 }, 3, 3, fine ? F.coral : F.capeF);
  }
  // the dial over the doors: the sun at one end of it, a cloud at the other, and a needle that hasn't made its mind up
  { const c = { x: 0, y: -84 }, P = []; for (let i = 0; i <= 18; i++) { const g = Math.PI + i / 18 * Math.PI; P.push([c.x + Math.cos(g) * 20, c.y + Math.sin(g) * 18]); } a5Mass([['p', P.concat([[20, -81], [-20, -81]]), 3, 0.7]], F.brass, { grain: 0.1, dir: 1, amb: 0.14 }); const Q = []; for (let i = 0; i <= 18; i++) { const g = Math.PI + i / 18 * Math.PI; Q.push([c.x + Math.cos(g) * 17, c.y + Math.sin(g) * 15]); } a5Mass([['p', Q, 20, 0]], F.cream, { grain: 0.08, dir: 0.4, amb: 0.36, gain: 0.3 }); a5Recol(F.cream, (x) => (x > 6.5 ? F.coral : x < -6.5 ? F.slate : null)); for (let i = 1; i < 7; i++) { const g = Math.PI + i / 7 * Math.PI; a5Ln([[Math.cos(g) * 12.6, c.y + Math.sin(g) * 11], [Math.cos(g) * 15.6, c.y + Math.sin(g) * 14]], F.black.t[0], false); } prPart(); prCap({ x: 0, y: -85 }, { x: 2, y: -96 }, 1.4, 0.6, F.black); prPart(); prEll({ x: 0, y: -85 }, 2.2, 2.2, F.brass); prPart(); prEll({ x: 11, y: -88 }, 2, 2, F.lemon); prPart(); prEll({ x: -11, y: -88 }, 2.6, 1.6, F.cloud); }
  // the roof: shingles, moss on the wet side, a carved edge, a weathercock
  for (const s of [-1, 1]) {
    const P = [[0, -142], [s * 64, -70], [s * 58, -62], [0, -124]]; a5Mass([['p', P, 5, 0.6]], R.roof, { dir: Math.atan2(72, s * 64), len: 6, wid: 2.8, grain: 0.34, amb: s > 0 ? 0.2 : 0.1, seed: 5 + s }); a5Recol(R.roof, (x, y) => (s < 0 && hash2(Math.floor((x + y) / 6), Math.floor((x - y) / 5), 3) > 0.62 ? R.moss : null));
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = s * lerp(4, 58, u), y = lerp(-124, -64, u); a5Mass([['p', [[x - 3.6, y - 3 - s * 4], [x + 3.6, y - 3 + s * 4], [x + 3, y + 2.6], [x, y + 5], [x - 3, y + 2.6]], 2.4, 0.4]], i & 1 ? F.coralF : F.creamF, { grain: 0.12, dir: 1.5, len: 3, amb: 0.1, soft: 0 }); a5Dot(x, y + 1, R.timber.t[0]); }
  }
  a5Mass([['c', [0, -140], [0, -158], 1.2, 1]], R.iron, { grain: 0, amb: 0.2 }); a5Mass([['c', [-9, -150], [9, -150], 0.8, 0.8]], R.iron, { grain: 0, amb: 0.24 }); a5Mass([['p', a5Sp([[-10, -160, 1], [-7, -166], [-2, -163], [3, -165], [6, -171], [9, -170], [8, -167], [12, -166, 1], [8, -164], [6, -159], [0, -156], [-6, -157]], 4), 3, 0.7]], F.brass, { grain: 0.16, dir: 0.4, amb: 0.2 });
  // the beam they both stand on
  a5Mass([['p', [[-118, 0], [118, 0], [118, 6.4], [-118, 6.4]], 3, 0.7]], R.timber, { dir: 0, len: 26, wid: 1.5, grain: 0.34, amb: 0.22 }); for (const x of [-112, -60, 0, 60, 112]) { prPart(); prEll({ x, y: 3.2 }, 1.7, 1.7, R.iron); }
  a5Foam([[-52, 27], [-34, 25], [-10, 28], [12, 26], [34, 28], [54, 26]], A5FOAM, { r: 2.4, gap: 0.2 }); a5Dissolve(29, 38, 4);
}
A5.weatherhouse = { name: 'The weather house', poses: { idle: {} }, draw(p, st) { ffwHouse(); a5Light({ k: 0.8 }); sprKeep(st, true, null); return st; } };
