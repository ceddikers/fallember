'use strict';
// THE WALRUS (area 5 act 1, plan 77), drawn. His moves: walrus-moves.js. The look is tools/area5looks/commons.js's, on a spine that bends and a belly that lies on whatever is under it.
// A ton and a half of somebody who was asleep. Nothing about him starts quickly; once it has started nothing about him stops. The fat is always a beat behind the bones.

const WLR = { hide: a5R(['#2c1418', '#582c2a', '#8c5040', '#bc7c5c', '#e4ac84', '#ffdcb4']), hideF: a5R(['#200e14', '#442224', '#6c3e36', '#946050', '#b88468']), pad: a5R(['#5c3430', '#946050', '#c89478', '#f0c8a4', '#ffecd0']), ivory: a5R(['#8c7454', '#ccb48c', '#f4e4bc', '#fffcec', '#ffffff']), nose: a5R(['#180c10', '#3c2024', '#6c4440', '#a87c6c']), weed: a5R(['#0c2c1c', '#1c5830', '#3c9048', '#84cc6c']) }, WLR_K = PK('#0c0608'), WLR_W = PK('#fff4e0');
// hx hy: hips. mx my: the middle of his back (up: he's drawing himself together). cx cy: chest. na nl: the way the neck goes from there, and how far. ht: the head on the end of it (- tusks
// out in front). fx fy fa, gx gy ga: the near flipper's wrist and the way it points, and the far one's. bl: how full of air he is; lu: a lump on its way up, 0 the hips, 1 the throat.
// ey: 0 half asleep, 1 awake, 2 shut, 3 what was that. wh: whiskers blown out. tl: hind flippers. oy: all of him, down
const WLR_B = Object.assign({}, EDG_STAND, { hx: -46, hy: -9, mx: -18, my: -17, cx: 14, cy: -26, na: -47, nl: 23, ht: 0, fx: 12, fy: -3, fa: 6, gx: 34, gy: -7, ga: 18, bl: 0, lu: 0, ey: 0, wh: 0, tl: 0, oy: 0, ji: 0, jp: 0, x: 0, lean: 0, tip: 0, drop: 0, nt: 1 });
const WLR_POSES = {};
{
  const P = WLR_POSES, W = (n, o, m) => { P[n] = Object.assign({}, WLR_B, m && P[m], o); };
  W('idle', {}); W('up', { cx: 11, cy: -31, na: -60, ht: -8, ey: 1, fx: 13, gx: 31, gy: -5 }); W('guard', { cx: 7, cy: -34, na: -74, ht: 2, ey: 1, fx: 13, fy: -4, gx: 28, gy: -5, wh: 0.6, tl: -12 }); W('low', { cx: 16, cy: -22, na: -28, ht: 6 });
  W('hurt', { cx: 5, cy: -29, na: -92, ht: -26, ey: 2, fx: 17, fy: -11, fa: -30, gx: 32, gy: -16, ga: -30, wh: 1, tl: 20 }); W('daze', { cx: 18, cy: -19, na: 6, ht: -46, ey: 3, my: -13, fx: 26, fy: -2, fa: 0, gx: 40, gy: -3, ga: 4, tl: 14 });
  W('gal', { cx: 12, cy: -28, na: -48, ht: -4, ey: 1 });
  // up on his hips
  W('rea', { hx: -36, mx: -21, my: -20, cx: 0, cy: -44, na: -72, ht: -8, ey: 1, fx: 15, fy: -38, fa: 40, gx: 26, gy: -42, ga: 26, tl: -16 }); W('rea2', { hx: -42, mx: -20, my: -19, cx: 6, cy: -36, na: -66, ht: -6, fx: 14, fy: -20, fa: 50, gx: 27, gy: -22, ga: 40 }); W('lay', { cx: 16, cy: -19, na: -10, ht: 4, my: -13, ey: 2, fx: 22, fy: -2, fa: 0, gx: 40, gy: -3, ga: 6, wh: 1 });
  W('flA', { hx: -34, mx: -22, my: -22, cx: -5, cy: -48, na: -92, ht: -20, ey: 1, fx: 8, fy: -71, fa: -78, gx: 20, gy: -70, ga: -62, tl: -24 }); W('flA2', { cx: -8, cy: -50, na: -100, ht: -30, fx: 0, fy: -73, fa: -98, gx: 12, gy: -74, ga: -84 }, 'flA');
  W('flB', { cx: 20, cy: -29, na: -20, ht: 12, ey: 2, hx: -38, mx: -16, my: -20, fx: 45, fy: -21, fa: 30, gx: 53, gy: -23, ga: 26, tl: 24 }); W('flC', { cx: 22, cy: -18, na: -8, ht: 6, ey: 2, my: -12, fx: 44, fy: -1, fa: 0, gx: 55, gy: -2, ga: 0, bl: 0.18, wh: 1, tl: 34 }); W('flD', { cx: 19, cy: -27, na: -30, ht: -6, ey: 0, fx: 38, fy: -6, fa: 20, gx: 50, gy: -7, ga: 16, tl: -8 });
  // tusks: head right back, then the whole front of him down on them
  W('tkA', { hx: -38, mx: -21, my: -20, cx: -4, cy: -41, na: -102, ht: -42, ey: 1, fx: 16, fy: -24, fa: 50, gx: 30, gy: -36, ga: -10, tl: -14 }); W('tkB', { cx: 20, cy: -30, na: -38, ht: 8, ey: 2, fx: 26, fy: -8, fa: 30, gx: 38, gy: -5, ga: 14, tl: 20 }); W('tkB2', { cx: 22, cy: -24, na: -36, ht: 14, ey: 0, fx: 30, fy: -2, fa: 0, gx: 42, gy: -3 }, 'tkB');
  W('tkC', { cx: 0, cy: -45, na: -82, ht: -36, fx: 22, fy: -44, fa: -20, gx: 26, gy: -24, ga: 40, mx: -20, my: -23, tl: 12 }, 'tkA'); W('tkD', { cx: 24, cy: -28, na: -34, ht: 12, ey: 2, fx: 34, fy: -10, fa: 30, gx: 36, gy: -4, tl: 28 }, 'tkB'); W('tkD2', { cx: 25, cy: -20, na: -30, ht: 16, ey: 0, my: -13, fx: 40, fy: -2, fa: 0, bl: 0.12, wh: 1 }, 'tkD'); W('yawn', { cx: 9, cy: -33, na: -76, ht: -46, ey: 2, bl: 0.3, fx: 13, fy: -4, gx: 30, gy: -6 });
  // something on its way up
  W('blA', { cx: 8, cy: -31, na: -78, ht: -22, ey: 1, bl: 0.4, lu: 0.05 }); W('blB', { cx: 9, cy: -30, na: -66, ht: -6, ey: 3, bl: 0.85, lu: 0.2 }); W('blC', { cx: 8, cy: -31, na: -70, ht: -4, ey: 3, bl: 1, lu: 0.5 }); W('blD', { cx: 3, cy: -34, na: -88, ht: -28, ey: 2, bl: 0.8, lu: 0.86, fx: 14, fy: -6 }); W('blE', { cx: 19, cy: -26, na: -16, ht: -20, ey: 2, bl: 0, lu: 1, wh: 2, fx: 22, fy: -3, fa: 0, gx: 42, gy: -5, tl: 30 }); W('blF', { cx: 14, cy: -26, na: -36, ht: -14, ey: 0, wh: 1.4, fx: 18, gx: 38, gy: -5 });
  // the length of the deck, on his front
  W('bdA', { cx: 8, cy: -33, na: -70, ht: 4, ey: 1, fx: 14, fy: -5 }); W('bdB', { hx: -32, hy: -11, mx: -16, my: -29, cx: 6, cy: -25, na: -30, ht: 10, ey: 1, fx: 18, fy: -2, fa: 0, gx: 32, gy: -4, tl: -30 }); W('bdB2', { hx: -28, hy: -12, mx: -14, my: -33, cx: 3, cy: -25, na: -36 }, 'bdB'); W('bdC', { hx: -54, mx: -18, my: -15, cx: 24, cy: -19, na: -12, ht: -30, ey: 1, fx: 0, fy: -4, fa: 172, gx: 14, gy: -4, ga: 170, tl: 36 }); W('bdS', { hx: -52, cx: 23, cy: -18, na: -16, ht: -28, bl: 0.1 }, 'bdC');
  W('bdR', { hx: -42, mx: -15, my: -17, cx: 13, cy: -21, na: -10, ht: 14, ey: 2, fx: 4, fy: -3, fa: 172, gx: 16, gy: -3, ga: 170, bl: 0.24, wh: 1, tl: 14 }); W('bdX', { cx: 4, cy: -24, na: -66, ht: -10, ey: 3, fx: 14, fy: -8, fa: -20, gx: 30, gy: -10, ga: -20, wh: 1 }); W('bdY', { cx: 12, cy: -20, na: -42, ht: -14, ey: 3, fx: 28, fy: -2, fa: -8, gx: 44, gy: -3, ga: -10, my: -14, tl: -20 });
  // asleep. On his front, and then not
  W('slp', { cx: 16, cy: -19, na: 4, ht: -58, ey: 2, my: -15, fx: 20, fy: -2, fa: 0, gx: 38, gy: -3, ga: 6 }); W('bak', { cx: 12, cy: -20, na: -14, ht: -24, ey: 2, my: -18, bl: 0.16, fx: 2, fy: -7, fa: 150, gx: 20, gy: -14, ga: 60, tl: 10 });
  // over the rail
  W('clA', { hx: -14, hy: 34, mx: -10, my: 10, cx: 2, cy: -14, na: -78, ht: 4, ey: 0, fx: 15, fy: -22, fa: 30, gx: 28, gy: -23, ga: 26 }); W('clB', { hx: -26, hy: 16, mx: -14, my: -6, cx: 8, cy: -33, na: -40, ht: 6, ey: 2, fx: 14, fy: -22, fa: 60, gx: 29, gy: -23, ga: 50, bl: 0.2, tl: 20 }, 'clA'); W('clC', { hx: -48, hy: -30, mx: -14, my: -34, cx: 16, cy: -26, na: 6, ht: 2, ey: 3, fx: 36, fy: -18, fa: 20, gx: 46, gy: -22, ga: 10, tl: -30 });
}
const wlrElb = (S, W, l1, l2, s) => { const dx = W.x - S.x, dy = W.y - S.y, d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.1, l1 + l2 - 0.05), a = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return { x: S.x + Math.cos(a + s * k) * l1, y: S.y + Math.sin(a + s * k) * l1 }; };
function wlrRig(p) {
  // going along: chest up and over on his flippers, belly after it
  const g = p.wg || 0, ph = (p.wk || 0) * Math.PI * 2, s = Math.sin(ph), up = Math.max(0, s) * g, dn = Math.max(0, -s) * g, c = Math.cos(ph) * g, o = p.oy + p.drop, X = p.x;
  const H = { x: p.hx + X - 6 * c + 3 * dn, y: p.hy + o }, M = { x: p.mx + X, y: p.my + o - 8 * dn }, C = { x: p.cx + X + 4 * c + 3 * up, y: p.cy + o - 9 * up + p.lean * 0.3 }, na = p.na + p.lean + 12 * up - 10 * dn, D = castAt(C, na)(p.nl), ht = p.ht + p.tip - 8 * up + 8 * dn;
  const wr = (x, y, k) => ({ x: x + X + (k ? 5 : -3) * c + 7 * up, y: Math.min(y + o - (k ? 7 : 5) * up, -1 + (p.oy > 8 ? 60 : 0)) }), F = wr(p.fx, p.fy, 0), G = wr(p.gx, p.gy, 1); return { H, M, C, D, ht, F, G, na, sF: clbOff(C, -9, 5), sG: clbOff(C, 7, 5), hd: clbFrame(D, ht) };
}
const WLR_WU = [[0, 4], [0.1, 10], [0.24, 15.5], [0.42, 19], [0.62, 20.5], [0.78, 16.4], [0.9, 12.4], [1, 10.4]], wlrW = u => { let i = WLR_WU.findIndex(q => u < q[0]); if (i < 0) return 10.4; if (i === 0) return 4; const A = WLR_WU[i - 1], B = WLR_WU[i]; return lerp(A[1], B[1], (u - A[0]) / (B[0] - A[0])); };
function wlrDraw(p, st) {
  prBegin(-84, -112, 92, 64); const R = WLR, G = wlrRig(p), flo = p.oy > 8 || p.hy > 0 ? 99 : 3.4, h = G.hd, N = clbMix(G.C, G.D, 0.55), S = a5Sp([G.H, clbMix(clbMix(G.H, G.M, 0.5), clbOff(G.H, 6, -3), 0.3), G.M, G.C, N, G.D], 5, true), n = S.length - 1;
  const W = u => { const b = Math.exp(-(((u - 0.5) / 0.26) ** 2)), l = p.lu > 0 && p.lu < 1 ? Math.exp(-(((u - 0.2 - p.lu * 0.75) / 0.055) ** 2)) * 5.4 * Math.sin(Math.PI * clamp(p.lu, 0, 1)) : 0; return wlrW(u) * (1 + 0.2 * p.bl * b) + l + p.ji * Math.sin(u * 13 - p.jp) * (0.4 + b); };
  for (let i = 0; i <= n; i++) S[i].y = Math.min(S[i].y, flo - W(i / n));
  const sd = (u, v) => { const i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i, A = S[i], B = S[i + 1], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, w = W(u) * v; return [lerp(A.x, B.x, k) - (B.y - A.y) / L * w, Math.min(flo - 0.6, lerp(A.y, B.y, k) + (B.x - A.x) / L * w)]; };          // (v: -1 along his back, 1 along his belly)
  // hind flippers, like two old gloves
  { const T = { x: S[0].x + 1, y: Math.min(S[0].y + 1, flo - 3) }, A = 180 + p.tl * 0.6 + p.sw * 2; for (const [a, l] of [[-24, 15], [-4, 17], [14, 16]]) { const u = castAt(T, A + a), e = u(l); e.y = Math.min(e.y, flo - 1.6); a5Mass([['c', u(0), e, 3.4, 1.8]], R.hideF, { grain: 0.1, amb: 0.16, dir: a * D2R }); } }
  const arm = (Sh, Wr, a, far) => {
    const E = wlrElb(Sh, Wr, 12, far ? 12 : 11, far ? 1 : 1), u = castAt(Wr, a), e = u(12); e.y = Math.min(e.y, flo - 2.2); E.y = Math.min(E.y, flo - 4); const r = far ? R.hideF : R.hide;
    a5Mass(far ? [['c', Sh, E, 6, 4.6], ['c', E, Wr, 4.6, 3.6], ['c', Wr, e, 3.8, 2.7]] : [['c', Sh, E, 7, 5.4], ['c', E, Wr, 5, 4], ['c', Wr, e, 4.2, 2.9]], r, { dir: 0.5, len: 6, grain: 0.18, amb: far ? 0.1 : 0.2, folds: far ? [] : [{ p: [clbOff(E, -4, -4), clbOff(E, 1, 1), clbMix(E, Wr, 0.7)].map(q => [q.x, q.y]), w: 3, d: 0.24 }] });
    if (!far) { const q = castAt(Wr, Math.atan2(e.y - Wr.y, e.x - Wr.x) / D2R); for (let i = 0; i < 4; i++) a5Ln([q(1 + i * 1.2, -2.2 + i * 1.4), q(11.6 + (i & 1), -1.8 + i * 1.2)], r.t[1], false); }
  };
  arm(G.sG, G.G, p.ga, true);
  const fold = (u, v0, v1, w, d) => ({ p: [sd(u - 0.02, v0), sd(u + 0.015, lerp(v0, v1, 0.5)), sd(u - 0.03, v1)], w, d, end: 0.25 });
  a5Mass(S.slice(0, -1).map((q, i) => ['c', q, S[i + 1], W(i / n), W((i + 1) / n)]), R.hide, { dir: (x, y) => -0.35 + y * 0.012, len: 9, wid: 2.2, grain: 0.2, amb: 0.1, gain: 0.62, folds: [fold(0.74, -0.95, 0.6, 5, 0.32), fold(0.66, -0.85, 0.4, 5, 0.26), fold(0.84, -0.95, 0.5, 4, 0.3), fold(0.36, -0.8, 0.3, 4, 0.16), { p: [sd(0.1, 0.5), sd(0.3, 0.56), sd(0.48, 0.6), sd(0.62, 0.46)], w: 5, d: 0.2, end: 0.2 }] });
  for (let i = 0; i < 40; i++) { const q = sd(0.1 + 0.72 * hash2(i, 1, 4), -0.72 + 1.3 * hash2(i, 2, 4)); a5Dot(q[0], q[1], R.hide.t[1 + (i % 2) * 3]); a5Dot(q[0] + 1, q[1], R.hide.t[2]); }
  for (const [u, v] of [[0.4, -0.45], [0.5, -0.6], [0.27, -0.4]]) a5Ln([sd(u, v), sd(u + 0.07, v + 0.22)], R.hide.t[4], false);
  // seaweed he hasn't noticed
  for (const [u, k] of [[0.42, 1], [0.5, -1]]) { const q = sd(u, -0.98), z = p.sw * 1.6 * k; a5Ribbon([q, [q[0] + 4 - z * 0.4, q[1] + 4], [q[0] + 2 - z, q[1] + 11], [q[0] + 6 - z * 1.6, q[1] + 18 + (k > 0 ? 2 : 0)]], 1.6, R.weed, { twist: 2, norim: false }); }
  // the head: a skull with a moustache on it
  a5Mass([['c', h(-3, -2), h(2, 1), 11, 10.4]], R.hide, { grain: 0.16, dir: 0.4 + G.ht * D2R, amb: 0.14, folds: [{ p: [h(-10, -8), h(-7, 0), h(-9, 8)].map(q => [q.x, q.y]), w: 3, d: 0.3 }] });
  const tusk = (a, b, w0, w1, far) => a5Mass([['c', a, clbMix(a, b, 0.5), w0, (w0 + w1) / 2], ['c', clbMix(a, b, 0.5), b, (w0 + w1) / 2, w1]], R.ivory, { grain: 0.1, dir: 1.6 + G.ht * D2R, amb: far ? 0.1 : 0.24, soft: 0 });
  const puff = p.wh > 1 ? p.wh - 1 : 0; tusk(h(11, 10), h(9, 30), 2.4, 1.3, true); tusk(h(3, 12), h(0, 34), 2.7, 1.4);
  a5Mass([['c', h(12 + puff, 5), h(13 + puff * 2, 7), 5.6 + puff, 5.4 + puff]], R.pad, { grain: 0, amb: 0.14 }); a5Mass([['c', h(4, 7), h(5 + puff, 8.4), 7.2 + puff, 6.6 + puff]], R.pad, { grain: 0, amb: 0.2 }); for (let i = 0; i < 9; i++) { const q = h(1 + (i % 3) * 3.4, 6 + Math.floor(i / 3) * 2.4); a5Dot(q.x, q.y, R.pad.t[0]); }
  a5Mass([['c', h(10.6, 1), h(13.4, 1.6), 2.4, 2]], R.nose, { grain: 0, amb: 0.2 });
  { const sp = 1 + 0.2 * p.wh; for (let i = 0; i < 9; i++) { const a = G.ht + 24 + i * 17 - 10 * p.wh + p.sw * 1.4, u = castAt(h(3, 9), a); a5cLine(u(6), u((11 + (i % 3)) * sp), R.ivory.t[i & 1 ? 2 : 3]); } for (const a of [8, 26, 44, 62]) { const u = castAt(h(13, 7), a + G.ht - 14 * p.wh + p.sw); a5cLine(u(5), u(9 * sp), R.ivory.t[2]); } }
  { const L = (x, y, X, Y, c) => prLine(h(x, y), h(X, Y), c), e = p.ey, x = -2, y = -4; prPart(); prNoRim();
    if (e > 2.5) { prEll(h(1, -4), 3.2, 3.4, a5R(['#d8c0a0', '#fff4e0', '#ffffff'])); prPart(); prNoRim(); prEll(h(1.8, -3.8), 1.4, 1.5, a5R(['#0c0608', '#0c0608'])); prDot(h(1.6, -4.8), PK('#ffffff')); L(-3, -9.4, 5, -9, R.hide.t[5]); }
    else if (e > 1.5) { L(x - 1, y - 3, x + 6, y - 3, R.hide.t[4]); L(x - 1, y + 0.4, x + 1, y + 1.6, WLR_K); L(x + 1, y + 1.6, x + 4, y + 1.6, WLR_K); L(x + 4, y + 1.6, x + 6, y + 0.4, WLR_K); L(x + 1, y + 3.6, x + 5, y + 3.4, R.hide.t[1]); }
    else if (e > 0.5) { prEll(h(1, -4), 2.6, 2.5, a5R(['#0c0608', '#0c0608'])); prDot(h(1.8, -5), PK('#ffffff')); prDot(h(1, -5), PK('#ffffff')); L(x - 1, y - 3.4, x + 6, y - 2.6, R.hide.t[5]); L(x - 1, y - 2.2, x + 5, y - 2, WLR_K); L(x, y + 3.4, x + 5, y + 3.4, R.hide.t[1]); }
    else { L(x - 1, y - 3, x + 6, y - 3.4, R.hide.t[5]); L(x - 1, y - 1, x + 6, y - 1, R.hide.t[1]); L(x, y, x + 2, y + 1, WLR_K); L(x + 2, y + 1, x + 5, y + 1, WLR_K); L(x + 5, y + 1, x + 6, y, WLR_K); L(x, y + 1, x + 2, y + 2, WLR_K); L(x + 2, y + 2, x + 5, y + 2, WLR_K); L(x + 1, y + 4, x + 5, y + 4, R.hide.t[1]); } }
  arm(G.sF, G.F, p.fa, false);
}
a5Art('walrus', WLR_POSES, wlrDraw, { rim: '#ffdcb4', piv: 20, hitY: 28, stride: 40, smooth: { hold: { cy: 0.4 } },
  live(p, q, k, v, t, M) {
    // breathing, and going under: the head sinks, and sinks, and he's awake again and it wasn't him
    const c = (q + 2.2) % 8.4, br = Math.sin(q * 1.5); p.bl += 0.09 * (br + 1) * k; p.cy -= 0.9 * br * k; const dz = (c < 4.8 ? smooth(clamp((c - 1) / 3.8, 0, 1)) : c < 5 ? 1 - (c - 4.8) / 0.2 : 0) * k, jk = c > 4.8 && c < 5.8 ? Math.exp(-(c - 4.8) * 5) * k : 0;
    p.na += 44 * dz - 22 * jk; p.ht += -40 * dz + 10 * jk; p.cy += 4 * dz - 3 * jk; if (dz > 0.5) p.ey = 2; else if (jk > 0.06) p.ey = 3; p.tl += 5 * Math.sin(q * 0.9) * k; p.wh += (Math.sin(q * 1.5 + 1) > 0.8 ? 0.5 : 0) * k; if (v) v.wlrDz = dz;
  },
  state(v, p, t, a) {
    // the fat: a spring on how fast the front of him is going up or down
    const J = v.wlrJ || (v.wlrJ = { y: p.cy, l: v.lift || 0, x: v.x, vy: 0, a: 0, da: 0, ph: 0, t }), dt = clamp(t - J.t, 0, 0.05); if (dt > 0) { const vy = (p.cy - J.y + (v.lift || 0) - J.l) / dt, kick = vy - J.vy; J.vy = vy; J.da += clamp(kick * 0.07, -26, 26); const n = 4; for (let i = 0; i < n; i++) { J.da += (-420 * J.a - 9 * J.da) * dt / n; J.a = clamp(J.a + J.da * dt / n, -1.7, 1.7); } J.ph += 15 * dt; } J.y = p.cy; J.l = v.lift || 0; J.x = v.x; J.t = t; p.ji += J.a; p.jp = J.ph; v.shK = 1; v.stir = null;          // (js/stir.js: his own feet do that, walrus-fx.js)
    const u = v.u, F = View.F; if (!a && !u.down && F && F.lcnBy && F.lcnBy.id !== u.id && t < F.lcnBy.t1 && t > F.lcnBy.t0) { const s = t - F.lcnBy.t0, q = Math.exp(-s * 2.4); p.ey = 3; p.na -= 40 * q; p.ht -= 12 * q; p.cy -= 8 * q; p.wh = 1; p.fy -= 10 * q; p.gy -= 12 * q; }
    if (v.alpha > 0) { const G = wlrRig(p); v.wlrM = jgWorld(v, p, G.hd(15, 7)); v.wlrT = jgWorld(v, p, G.hd(0, 34)); v.wlrT2 = jgWorld(v, p, G.hd(9, 30)); v.wlrH = jgWorld(v, p, G.F); v.wlrFx = v.x + (p.fl > 0.5 ? -1 : 1) * 46; }
  },
  art: { tall: 56, wide: 110, front: 46, mass: 2.6, face: { x: 30, y: -42 }, hitX: 6, hurt: (h, p) => ({ na: p.na - 20, cx: p.cx - 5, cy: p.cy - 2, ht: p.ht - 10, ey: 2, wh: 1 }) } });
