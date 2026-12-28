'use strict';
// THE LEGION (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with lgn.
//
// Four soldiers of wet sand with real spears, and one health bar. Each picture of each of them is painted once (lgnPic) and kept, so four of them cost no more than one.
const LGN = {
  s: a5R(['#180f2c', '#32223e', '#543c50', '#7c5862', '#a67c74', '#d2a488', '#f6d0a4']), f: a5R(['#120b26', '#241838', '#3c2a48', '#583e56', '#7a5a68']), dk: a5R(['#06040f', '#0a0716', '#100b20']), wd: a5R(['#1c0c10', '#40201c', '#6c3c28', '#a8683c', '#e0a868']),
  st: a5R(['#2c3054', '#545c88', '#8c94b8', '#d0d4e4', '#ffffff']), rd: a5R(['#2c0610', '#5c0c1c', '#98182a', '#d8403c', '#ff8c6c']), ir: a5R(['#140e1c', '#2c2234', '#50404c', '#8c6c60', '#d0a080']), bn: a5R(['#5c4450', '#a08478', '#e0c4a0', '#fff0d0']),
};
const LGN_D = ['#1a1230', '#33244a', '#54405e', '#80606c', '#b48878', '#e8bc94', '#fce0b4', '#fff6dc'];
// how they stand. sx, sy: the near hand and where it's got the spear, sp: which way that points (degrees, 90 down), sb, sa: how much of it's behind and in front of the hand. two: the far hand's on it as well, gd further along. ns: no spear. sd: his shield's up
const LGN_B = { hx: 0, hy: -54, cx: 2, cy: -78, cl: 4, ff: 19, ffu: 0, fb: -19, fbu: 0, tip: 5, sx: 14, sy: -60, sp: -86, sb: 58, sa: 68, two: 0, gd: 28, lx: 22, ly: -48, er: 1, el: 1, ns: 0, sd: 0, shx: 32, shy: -42, sha: -3 }, LGN_PO = { st: Object.assign({}, LGN_B) };
{
  const W = (n, o, b) => (LGN_PO[n] = Object.assign({}, LGN_PO[b || 'st'], o));
  W('sB', { hx: -2, cx: -1, cy: -77.4, cl: 1, tip: 12, sp: -83 }); W('bt', { sy: -72, hy: -54.6, cy: -79, cl: 1, tip: 0, sb: 58 }); W('bD', { hy: -51, cy: -74, cl: 9, tip: 10, sy: -57, sb: 57 });
  // spears down. gd low, gh over the shoulder of the one in front
  W('gd', { hx: -2, hy: -50, cx: 3, cy: -73, cl: 13, ff: 27, fb: -26, tip: 8, sx: -1, sy: -57, sp: -5, two: 1, gd: 29, sb: 42, sa: 70 }); W('gh', { hx: -2, hy: -52, cx: 1, cy: -76, cl: 6, ff: 24, fb: -23, tip: 7, sx: -12, sy: -86, sp: 5, two: 1, gd: 29, sb: 44, sa: 68 });
  W('rn', { hx: 3, hy: -48, cx: 14, cy: -69, cl: 26, tip: 10, sx: 3, sy: -52, sp: -3, two: 1, gd: 28, sb: 44, sa: 68 });
  // 1, straight in
  W('aW', { hx: -9, hy: -45, cx: -13, cy: -68, cl: -6, ff: 25, fb: -31, tip: 4, sx: -30, sy: -58, sp: 3, two: 1, gd: 33, sb: 36, sa: 76 }); W('aS', { hx: 14, hy: -38, cx: 27, cy: -58, cl: 36, ff: 47, fb: -40, tip: 0, sx: 21, sy: -51, sp: 13, two: 1, gd: 26, sb: 50, sa: 62 }); W('aP', { hx: 10, hy: -40, cx: 21, cy: -61, cl: 30, sx: 14, sy: -52, sp: 11, tip: 4 }, 'aS');
  // 2, over his back and down on you
  W('bW', { hx: 0, hy: -36, cx: 12, cy: -56, cl: 34, ff: 20, fb: -20, tip: 2, sx: -4, sy: -48, sp: -14, two: 1, gd: 28 }); W('bJ', { hx: -2, hy: -58, cx: -3, cy: -82, cl: -8, ff: 14, ffu: 22, fb: -20, fbu: 16, tip: 18, sx: -20, sy: -116, sp: 22, two: 1, gd: 28, sb: 40, sa: 66 }); W('bS', { hx: 4, hy: -36, cx: 17, cy: -55, cl: 40, ff: 34, fb: -28, tip: 14, sx: 21, sy: -66, sp: 40, two: 1, gd: 24, sb: 58, sa: 44 });
  // 3, up out of the wet
  W('cW', { hx: -8, hy: -40, cx: -9, cy: -62, cl: 6, ff: 26, fb: -30, tip: 12, sx: -22, sy: -44, sp: 118, two: 1, gd: 22, sb: 40, sa: 40 }); W('cS', { hx: 9, hy: -42, cx: 15, cy: -65, cl: 14, ff: 38, fb: -34, tip: -4, sx: 19, sy: -48, sp: 13, two: 1, gd: 26, sb: 50, sa: 58 }); W('cF', { hx: 10, hy: -47, cx: 11, cy: -72, cl: -10, tip: -22, sx: 25, sy: -82, sp: -48, two: 1, gd: 22 }, 'cS');
  // 4, round over his head and down
  W('dW', { hx: -6, hy: -51, cx: -12, cy: -74, cl: -18, ff: 24, fb: -24, tip: -10, sx: -20, sy: -112, sp: -158, two: 1, gd: 20, sb: 38, sa: 72 }); W('dS', { hx: 9, hy: -42, cx: 21, cy: -62, cl: 32, ff: 38, fb: -32, tip: 8, sx: 26, sy: -54, sp: 15, two: 1, gd: 22, sb: 48, sa: 56 }); W('dF', { hx: 8, hy: -36, cx: 23, cy: -54, cl: 44, tip: 18, sx: 28, sy: -40, sp: 28 }, 'dS');
  // thrown
  W('tA', { hx: -6, hy: -51, cx: -10, cy: -74, cl: -14, ff: 27, ffu: 5, fb: -24, tip: -6, sx: -36, sy: -98, sp: -7, lx: 31, ly: -90, sb: 50, sa: 52 }); W('tR', { hx: 12, hy: -45, cx: 24, cy: -65, cl: 34, ff: 40, fb: -34, fbu: 3, tip: 8, sx: 56, sy: -68, sp: 6, ns: 1, lx: -4, ly: -52 }); W('tF', { hx: 16, hy: -42, cx: 31, cy: -57, cl: 52, ff: 38, fb: -32, fbu: 14, tip: 16, sx: 43, sy: -32, ns: 1, lx: -8, ly: -62 });
  W('em', { ns: 1, sx: 6, sy: -46, lx: 23, ly: -46, tip: 9 }); W('gB', { hx: -5, hy: -44, cx: 7, cy: -63, cl: 32, ff: 22, fb: -22, tip: 14, sx: 25, sy: -42, ns: 1, lx: 30, ly: -62 }); W('gU', { hx: -9, hy: -48, cx: -13, cy: -71, cl: -16, ff: 22, fb: -24, tip: -4, sx: 12, sy: -58, sp: -78, two: 1, gd: 20 });
  // shut
  W('wU', { hx: 1, hy: -40, cx: 12, cy: -58, cl: 38, ff: 24, fb: -26, tip: 18, sd: 0.4, shx: 34, shy: -14, sha: 8, sx: -2, sy: -58, sp: -72 }); W('wL', { hx: -3, hy: -45, cx: 3, cy: -67, cl: 14, ff: 24, fb: -26, tip: 6, sd: 1, shx: 28, shy: -42, sha: -2, sx: -14, sy: -76, sp: 5, sb: 46, sa: 60 }); W('wP', { cx: -1, cy: -66, cl: 6, sx: -34, sy: -76, sp: 6 }, 'wL'); W('wS', { hx: 6, hy: -42, cx: 15, cy: -62, cl: 26, ff: 34, fb: -34, shx: 38, shy: -40, sha: 7, sx: 22, sy: -70, sp: 30, sb: 58, sa: 46 }, 'wL'); W('wT', { sx: 24, sa: 70, sb: 34 }, 'wS');
  // up out of the sand, by his spear; and running without one
  W('cl', { hx: -6, hy: -53, cx: -7, cy: -76, cl: 12, ff: 14, fb: -20, sx: 14, sy: -78, lx: 15, ly: -102, tip: 14, ns: 1, er: 1, el: -1 }); W('rE', { ns: 1, sx: -6, sy: -44, lx: 32, ly: -56, two: 0 }, 'rn'); W('rS', { sx: 14, sy: -58, sp: -80, two: 0, lx: 27, ly: -50, sb: 50 }, 'rn');
  // hit, and done in
  W('hu', { hx: -6, hy: -50, cx: -16, cy: -70, cl: -30, tip: -26, ff: 24, fb: -26, sx: 4, sy: -76, sp: -58, lx: 14, ly: -62 }); W('dz', { hx: 1, hy: -33, cx: 12, cy: -52, cl: 40, ff: 20, fb: -28, tip: 34, sx: 23, sy: -48, sp: -88, sb: 46, sa: 70, two: 1, gd: 14 });
}
const LGN_RIG = { sw: 12, sy: -9, ua: 19, fa: 18.5, th: 27.5, ca: 27.5, hw: 5, nk: -14, hd: -8 };
const lgnHands = p => { p.rx = p.sx; p.ry = p.sy; if (p.two > 0.5) { const a = p.sp * D2R; p.lx = p.sx + Math.cos(a) * p.gd; p.ly = p.sy + Math.sin(a) * p.gd; } return p; };
const lgnSm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
// rows of small plates, pressed into the sand
const lgnPlate = (ox, oy, w, h, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => { const X = (x - ox) * c + (y - oy) * s, Y = (y - oy) * c - (x - ox) * s, v0 = Y / h + 0.14 * Math.cos(X / w * 6.283), v = v0 - Math.floor(v0), u = X / w, z = u - Math.floor(u), worn = flbNoise(x / 9, y / 9, 441) > 0.6 ? 0.35 : 1; return (v < 0.2 ? 0.12 : v > 0.82 ? -0.2 : z < 0.24 ? -0.07 : 0.02) * worn; }; };
// the iron doesn't wear away the way he does
const lgnIron = fn => { const Z = lgnWorn.z || (lgnWorn.z = new Uint8Array(256)), a = PR.cur; fn(); for (let i = a + 1; i <= PR.cur; i++) Z[i] = 1; };
// a spear. u(along, across), a: behind the hand, b: in front of it. The blade's 24 more
function lgnSpear(u, a, b, dg) {
  a5Mass([['c', u(-a), u(b), 1.3, 1.3]], LGN.wd, { dir: dg * D2R, len: 10, grain: 0.3 });
  for (let i = 0; i < 4; i++) { const q = u(b - 12 - 2 * i); a5Ribbon([u(b - 1, 0), u(b - 6 - 2 * i, -3 - i), { x: q.x - 4, y: q.y + 4 + 3 * i }], 1.1, LGN.rd, { twist: 3, ph: i }); }
  a5Mass([['p', [u(b - 1, -1.6), u(b + 6, -3.4), u(b + 13, -2.2), u(b + 24, 0), u(b + 13, 2.2), u(b + 6, 3.4), u(b - 1, 1.6)], 2, 0.9]], LGN.st, { dir: dg * D2R, grain: 0.06 }); a5Ln([u(b), u(b + 21)], LGN.st.t[4]);
}
// the star of four spear points that's on their shields. r: how big. f(along, across): the shield's own way of counting
function lgnStar(f, r, R) { for (let i = 0; i < 4; i++) { const a = (45 + 90 * i) * D2R, c = Math.cos(a), s = Math.sin(a), g = (x, y) => f(x * c - y * s, x * s + y * c); a5Mass([['p', [g(r * 0.1, 0), g(r * 0.4, -r * 0.17), g(r, 0), g(r * 0.4, r * 0.17)], 1, 0.6]], R, { dir: 0, grain: 0.06, amb: 0.1 }); } }
function lgnShield(p) {
  const a = p.sha * D2R, c = Math.cos(a), s = Math.sin(a), f = (x, y) => ({ x: p.shx + (x * c - y * s), y: p.shy + (x * s + y * c) }), P = (w, h, b) => a5Sp([a5ePt(f(-w, -h), 1), a5ePt(f(-w * 0.2, -h - b)), a5ePt(f(w, -h + b * 0.8), 1), a5ePt(f(w + 1.6, 0)), a5ePt(f(w, h - b * 0.6), 1), a5ePt(f(-w * 0.1, h + b * 0.9)), a5ePt(f(-w, h), 1), a5ePt(f(-w + 2, 0))], 5);
  a5Mass([['p', P(18, 37, 4), 5, 0.8]], LGN.ir, { dir: 1.5, len: 9, grain: 0.2, amb: 0.14 }); a5Mass([['p', P(14, 32.6, 3.4), 6, 0.7]], LGN.rd, { dir: 1.5, len: 12, grain: 0.16, amb: 0, folds: [{ p: [f(1, -30), f(2.4, 0), f(1, 30)], w: 3, d: -0.16 }] });
  a5Mass([['p', a5Sp([a5ePt(f(-14, 13)), a5ePt(f(-6, 18)), a5ePt(f(2, 15)), a5ePt(f(9, 22)), a5ePt(f(15, 19)), a5ePt(f(16, 34), 1), a5ePt(f(0, 38)), a5ePt(f(-16, 35), 1)], 5), 4, 0.7]], LGN.s, { dir: 0.4, len: 6, grain: 0.4, amb: 0.06 }); lgnStar((x, y) => f(x * 0.74 + 0.6, y - 7), 23, LGN.bn);
}
// one of them. who: 0 a spike on his helmet, 1 iron horns, 2 half of it gone, 3 a tall one. The armor's only pressed into the sand, and there's nobody inside
function lgnMan(p, who) {
  const R = LGN, G = a5eRig(lgnHands(p), LGN_RIG), { C, h, hd } = G, tn = p.tip * D2R, cs = Math.cos(tn), sn = Math.sin(tn), Q = (x, y) => ({ x: hd.x + x * cs - y * sn * 0.7, y: hd.y + y * cs + x * sn }), P = L => a5Sp(L.map(q => (Array.isArray(q) ? q : a5ePt(q))), 5), u = castAt({ x: p.sx, y: p.sy }, p.sp), sp = p.ns < 0.5;
  a5eSleeve(G.sL, G.eL, G.hL, 6.4, R.f, { k: 0.9, m: { grain: 0.3 } }); a5Mass([['c', clbMix(G.eL, G.hL, 0.9), G.hL, 3.8, 3.4]], R.f, { grain: 0.2 });
  for (const [s, k, a, T, far] of [[5, G.kF, G.aF, R.f, 1], [-5, G.kB, G.aB, R.s, 0]]) { a5eTrouser(h(s, 0), k, a, 9.4, T, { k: 0.96, r2: 0.62, m: { grain: 0.34 } }); a5Mass([['c', clbMix(k, a, 0.14), clbMix(k, a, 0.94), 6.6, 5]], T, { dir: 1.4, len: 6, grain: 0.3, amb: 0.14, tone: lgnPlate(k.x, k.y, 4, 8, 0.2) }); a5Mass([['c', clbOff(a, -3, 1), clbOff(a, 7, 2.4), 4, 2.8]], T, { grain: 0.3, amb: 0.1 }); }
  // the skirts of the armor, then the chest
  a5Mass([['p', P([h(2, -6), h(12, -5), [G.kF.x + 5, G.kF.y - 7, 1], [G.kF.x - 9, G.kF.y - 2, 1], h(0, 8)]), 5, 0.8]], R.f, { dir: 1.4, len: 8, grain: 0.3, amb: 0.1, tone: lgnPlate(p.hx, p.hy, 3.6, 6.4, 0.2) }); a5Mass([['p', P([h(-12, -7), h(7, -6), h(9, 9), h(5, 21), h(-8, 23), h(-19, 17)]), 6, 0.8]], R.s, { dir: 1.6, len: 8, grain: 0.3, amb: 0.1, tone: lgnPlate(p.hx, p.hy - 6, 3.6, 6.4, -0.1) });
  a5Mass([['p', P([C(-3, -14), C(-13, -12), C(-15, 0), h(-12, -9), h(-11, 0), h(11, -1), C(13, 9), C(15, -3), C(12, -12), C(4, -14)]), 11, 0.95]], R.s, { dir: 1.5, len: 8, grain: 0.26, amb: 0.08, tone: lgnPlate(p.cx, p.cy, 3.6, 6.6, p.cl * D2R) }); a5Mass([['p', [h(-13, -8), h(12, -10), h(13, -3), h(-12, 0)], 3, 0.8]], R.f, { dir: 0, len: 8, grain: 0.4, amb: 0.14 });
  // a helmet with nobody in it
  const H = (x, y) => Math.atan2(y - hd.y + 17, x - hd.x), hb = { dir: H, len: 8, grain: 0.28, amb: 0.12 };
  a5Mass([['c', C(1, -12), Q(-2, 8), 5, 4.4]], R.dk, { grain: 0.2 }); if (who !== 2) a5Mass([['p', a5Sp([a5ePt(Q(-10, -5)), a5ePt(Q(-19, 8), 1), a5ePt(Q(-15, 13), 1), a5ePt(Q(-6, 11), 1), a5ePt(Q(-3, 0))], 5), 5, 0.8]], R.f, { dir: 2, len: 6, grain: 0.3, amb: 0.1, tone: lgnPlate(hd.x, hd.y, 3.6, 4.8, 0.9) });
  a5Mass([['c', Q(1.4, 0.4), Q(2.4, 4), 7.8, 6.4]], R.dk, { grain: 0.1 });
  if (who === 2) { a5Mass([['p', a5Sp([a5ePt(Q(-10, 2), 1), a5ePt(Q(-11.4, -5)), a5ePt(Q(-9, -9), 1), a5ePt(Q(-4.6, -7.4), 1), a5ePt(Q(-3, -12.6), 1), a5ePt(Q(1.6, -16.6)), a5ePt(Q(8, -13.6)), a5ePt(Q(11.4, -6)), a5ePt(Q(12.4, -2.6), 1), a5ePt(Q(2, -4.4))], 5), 6, 0.9]], R.s, hb); a5Mass([['c', Q(-14, 9), Q(-10, 3), 2.6, 3.4]], R.f, { grain: 0.4 }); }
  else if (who === 3) a5Mass([['p', a5Sp([a5ePt(Q(-11, 1), 1), a5ePt(Q(-12, -9)), a5ePt(Q(-8, -19)), a5ePt(Q(-1.6, -27), 1), a5ePt(Q(6, -19)), a5ePt(Q(11, -8)), a5ePt(Q(12.4, -2.6), 1), a5ePt(Q(2, -4.4))], 6), 8, 0.95]], R.s, Object.assign({ folds: [{ p: [Q(-1.6, -27), Q(3, -14), Q(4.6, -4)], w: 2, d: 0.34 }, { p: [Q(-3, -24), Q(-7, -12), Q(-7, 0)], w: 2, d: 0.34 }] }, hb));
  else a5Mass([['p', a5Sp([a5ePt(Q(-11, 1), 1), a5ePt(Q(-11.6, -8)), a5ePt(Q(-7, -15)), a5ePt(Q(1, -17.4)), a5ePt(Q(8, -13.6)), a5ePt(Q(11.4, -6)), a5ePt(Q(12.4, -2.6), 1), a5ePt(Q(2, -4.4))], 6), 8, 0.95]], R.s, Object.assign({ folds: [{ p: [Q(0, -17), Q(4, -10), Q(4.6, -4)], w: 2, d: 0.3 }, { p: [Q(-6, -14), Q(-6, -8), Q(-7, 0)], w: 2, d: 0.3 }] }, hb));
  a5Mass([['c', Q(who === 2 ? -4 : -11, who === 2 ? -2.4 : -0.6), Q(2, -3.6), 1.9, 1.9], ['c', Q(2, -3.6), Q(13, -1.8), 1.9, 1.5]], R.s, { grain: 0.1, amb: 0.3 }); a5Mass([['p', [Q(-7, 0), Q(-1.6, 1.4), Q(-1.4, 9), Q(-5, 12), Q(-8, 7)], 2.4, 0.8]], R.s, { grain: 0.24, amb: 0.1 });
  if (who === 0) lgnIron(() => a5Mass([['c', Q(0.6, -17), Q(-0.4, -24), 1.6, 0.9]], R.ir, { grain: 0.1, amb: 0.2 }));
  if (who === 1) lgnIron(() => { for (const [m, T, am] of [[0.62, R.ir, 0], [1, R.ir, 0.2]]) a5Mass([...a5Lock([[Q(9 * m + 1, -8).x, Q(9 * m + 1, -8).y], [Q(15 * m + 1, -15).x, Q(15 * m + 1, -15).y], [Q(15 * m, -24).x, Q(15 * m, -24).y], [Q(9 * m - 1, -31).x, Q(9 * m - 1, -31).y]], 2.4, 0.5)], T, { dir: -1.4, len: 6, grain: 0.16, amb: am }); });
  // near arm, with its square of plate. The spear's in front of him, under his hand
  if (sp) lgnIron(() => lgnSpear(u, p.sb, p.sa, p.sp)); if (p.sd > 0.05) lgnIron(() => lgnShield(p)); a5eSleeve(G.sR, G.eR, G.hR, 7, R.s, { k: 0.9, m: { grain: 0.32, amb: 0.14 } }); a5Mass([['c', clbMix(G.eR, G.hR, 0.88), G.hR, 4, 3.8]], R.s, { grain: 0.2, amb: 0.2 });
  { const f = clbFrame(clbMix(G.sR, G.eR, 0.24), Math.atan2(G.eR.y - G.sR.y, G.eR.x - G.sR.x) / D2R - 90); a5Mass([['p', a5Sp([a5ePt(f(-7, -10)), a5ePt(f(4, -11)), a5ePt(f(9, 2), 1), a5ePt(f(7, 11), 1), a5ePt(f(-8, 11), 1), a5ePt(f(-10, 0))], 5), 6, 0.9]], R.s, { dir: 1.4, len: 7, grain: 0.26, amb: 0.14, tone: lgnPlate(f(0, 0).x, f(0, 0).y, 3.6, 5.6, 0) }); }
}
const lgnBox = p => { const u = castAt({ x: p.sx, y: p.sy }, p.sp), X = [-46, 50, p.sx], Y = [p.cy - 58, p.sy - 14]; if (p.ns < 0.5) for (const q of [u(-p.sb), u(p.sa + 26)]) { X.push(q.x - 14, q.x + 6); Y.push(q.y - 8, q.y + 20); } if (p.sd > 0.05) X.push(p.shx + 26); return [Math.floor(Math.min(...X, p.fb - 14)), Math.floor(Math.min(...Y)), Math.ceil(Math.max(...X, p.ff + 16)), 12]; };
// it's only sand: bits of the edge are gone, bits of the middle too, and what light there is comes through. Not the iron
function lgnWorn(who) {
  const { SW, col, id, w, h } = PR, sd = 400 + who * 7, n = SW * h, S = lgnWorn.s && lgnWorn.s.length >= n ? lgnWorn.s : (lgnWorn.s = new Uint8Array(n)), Z = lgnWorn.z, E = PK('#fcd8ac'), E2 = PK('#c89080'), K = PK('#1a1230');
  for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) S[i] = !col[i] ? 0 : Z && Z[id[i]] ? 2 : 1; const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && S[y * SW + x] > 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * SW + x; if (S[i] !== 1) continue; const X = x + PR.ox, Y = y + PR.oy; let e = 7; for (let r = 1; r < 7; r += 2) if (!on(x + r, y) || !on(x - r, y) || !on(x, y - r) || !on(x, y + r)) { e = r; break; } const m = flbNoise(X / 7 + 40, Y / 7 + 40, sd) * 0.72 + flbNoise(X / 3 + 40, Y / 3 + 40, sd + 1) * 0.28; if (m > 0.6 + 0.045 * e) { col[i] = 0; id[i] = 0; S[i] = 3; } }
  for (let y = 1; y < h - 1; y++) for (let x = 2; x < w - 1; x++) { const i = y * SW + x; if (S[i] !== 1) continue; if (S[i - 1] === 3 && S[i - 2] === 3) col[i] = hash2(x, y, sd + 2) > 0.3 ? E : E2; else if (S[i + 1] === 3 || S[i + SW] === 3) col[i] = K; }
}
// one picture of one of them, on a canvas of its own. k: 0-1 how many worn places
function lgnMake(who, p0) {
  const p = Object.assign({}, p0), st = {}; if (lgnWorn.z) lgnWorn.z.fill(0); prBegin(...lgnBox(p)); lgnMan(p, who); lgnWorn(who); a6Light(2, { dim: 0.12, wash: 0.3, sun: '#ffdca8' }); sprKeep(st, true, null, '#ffe8c8');
  const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const g = c.getContext('2d'); g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalAlpha = 0.16; g.drawImage(st.c, st.w, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.14; g.drawImage(st.c, st.w * 2, 0, st.w, st.h, 0, 0, st.w, st.h); const G = a5eRig(p, LGN_RIG); return { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy, pt: [G.eR, G.h(-15, 14), G.hd, G.eL] };
}

// ---------------------------------------------------------------- the pictures of them that are kept
// a pose has a name, or it's part of the way from one to the next: A>B:3/8:in. And there can be legs on the end of it, |w52
const LGN_KEEP = { m: new Map(), F: null, n: 0, t: -1, q: [] };
const lgnEase = (k, how) => (how === 'in' ? k * k * k : how === 'out' ? 1 - Math.pow(1 - k, 3) : how === 'lin' ? k : k * k * (3 - 2 * k));
function lgnNum(key) {
  if (LGN_PO[key]) return LGN_PO[key]; const c = lgnNum.c || (lgnNum.c = new Map()); let P = c.get(key); if (P) return P; const i = key.lastIndexOf('>'), j = key.indexOf(':', i), A = lgnNum(key.slice(0, i).replace(/^\(|\)$/g, '')), B = LGN_PO[key.slice(i + 1, j)], [n, how] = key.slice(j + 1).split(':'), [a, b] = n.split('/'), k = lgnEase(+a / +b, how); P = {};
  for (const q in LGN_B) P[q] = q === 'ns' || q === 'two' ? (k > 0.5 ? B[q] : A[q]) : A[q] + (B[q] - A[q]) * k; if (A.two !== B.two) { const f = X => (X.two > 0.5 ? [X.sx + Math.cos(X.sp * D2R) * X.gd, X.sy + Math.sin(X.sp * D2R) * X.gd] : [X.lx, X.ly]), a1 = f(A), b1 = f(B); P.two = 0; P.lx = lerp(a1[0], b1[0], k); P.ly = lerp(a1[1], b1[1], k); } if (c.size > 900) c.clear(); c.set(key, P); return P;
}
// w: where he is in his stride (0-7), am: how much of one it is (1-3)
function lgnLegs(P, w, am, back) { const o = Object.assign({}, P), A = [0, 10, 17, 30][am], U = [0, 7, 11, 21][am], f = w / 8, F = z => { const q = (z % 1 + 1) % 1; return [A * Math.cos(q * TAU), Math.max(0, -Math.sin(q * TAU)) * U]; }, a = F(f), b = F(f + 0.5), lo = am / 3; o.ff = lerp(P.ff, P.hx + 4 + a[0], am > 1 ? 1 : 0.8); o.ffu = a[1]; o.fb = lerp(P.fb, P.hx - 2 + b[0], am > 1 ? 1 : 0.8); o.fbu = b[1]; const bob = Math.abs(Math.sin(f * TAU)) * (1.2 + 3 * lo); for (const k of ['hy', 'cy', 'sy', 'ly', 'shy']) o[k] = P[k] - bob; return o; }
function lgnPic(who, key, F, t, must) {
  const K = LGN_KEEP; if (K.F !== F) { K.F = F; K.m.clear(); K.q.length = 0; } if (K.t !== t) { K.t = t; K.n = 0; } const id = who + key; let f = K.m.get(id); if (f) { f.t = t; return f; } if (K.n >= (must ? 4 : 2)) return null; K.n++;
  const no = key.endsWith('!'), [a, w] = (no ? key.slice(0, -1) : key).split('|w'), P = no ? Object.assign({}, lgnNum(a), { ns: 1 }) : lgnNum(a); f = lgnMake(who, w ? lgnLegs(P, +w[0], +w[1]) : P); f.t = t; f.key = key; K.m.set(id, f); if (K.m.size > 340) { const L = [...K.m.entries()].sort((x, y) => x[1].t - y[1].t); for (let i = 0; i < 70; i++) K.m.delete(L[i][0]); } return f;
}
// ones that'll be wanted, painted when there's nothing else to do
const lgnSoon = L => { for (const q of L) LGN_KEEP.q.push(q); };
function lgnIdle(F, t) { const K = LGN_KEEP; if (K.F !== F || (K.t === t && K.n > 0)) return; for (let i = 0; i < 6 && K.q.length; i++) { const [w, k] = K.q.shift(); if (!K.m.has(w + k)) { lgnPic(w, k, F, t); return; } } }
// where he is in a list of poses [reached, pose, how long it takes, how], at s
function lgnKey(K, s) { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= s) i++; const a = K[i][1], n = K[i + 1]; if (s < K[0][0]) return K[0][1]; if (!n || !n[2] || n[1] === a) return a; const k = (s - n[0] + n[2]) / n[2]; if (k <= 0) return a; const N = Math.max(2, Math.round(n[2] * 30)), j = Math.round(k * N); return j <= 0 ? a : j >= N ? n[1] : `${a.includes('>') ? '(' + a + ')' : a}>${n[1]}:${j}/${N}:${n[3] || ''}`; }
// the same, not rounded off, for where the point of his spear is
function lgnTrue(K, s) { let i = 0; while (i < K.length - 1 && K[i + 1][0] <= s) i++; const A = lgnNum(K[i][1]), n = K[i + 1]; if (!n || !n[2]) return A; const k = clamp((s - n[0] + n[2]) / n[2], 0, 1); if (k <= 0) return A; const B = lgnNum(n[1]), e = lgnEase(k, n[3]), P = {}; for (const q of ['sx', 'sy', 'sp', 'sa', 'sb', 'hx', 'hy']) P[q] = A[q] + (B[q] - A[q]) * e; return P; }
// where he's got to on a path [when, x, y, how, height, hop], at s
function lgnAt(P, s) {
  let i = 0; while (i < P.length - 1 && P[i + 1][0] <= s) i++; const a = P[i], b = P[i + 1]; if (!b || s <= a[0]) return { x: a[1], y: a[2], z: a[4] || 0 }; const k = clamp((s - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1), h = b[3], e = h === 'in' ? k * k * k : h === 'out' ? 1 - Math.pow(1 - k, 3) : h === 'lin' ? k : h === 'run' ? (k < 0.16 ? k * k / 0.32 : k > 0.86 ? 0.93 - (1 - k) * (1 - k) / 0.28 * 1 + 0.07 : 0.08 + (k - 0.16) * 0.85 / 0.7) : h === 'step' ? smooth(clamp(k / 0.62, 0, 1)) : smooth(k);
  const w = h === 'run' || h === 'walk' || h === 'step', z0 = a[4] || 0, z1 = b[4] || 0, ez = h === 'in' ? k * k : h === 'out' ? 1 - (1 - k) * (1 - k) : k; return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), z: lerp(z0, z1, ez) + (b[5] || 0) * 4 * k * (1 - k), w };
}
if (typeof a6Art === 'function') {
  const U = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, tip: 0, wk: 0, wg: 0, hid: 0, roll: 0, piv: 40, up: 0, hu: 0, dz: 0, ht: 0 };
  a6Art('legion', 2, { idle: Object.assign({}, U), guard: Object.assign({}, U, { up: 1 }), hurt: Object.assign({}, U, { hu: 1 }), daze: Object.assign({}, U, { dz: 1 }) }, () => {}, { hitY: 52, hitX: -4, hz: 60, stride: 60, lit: null, smooth: { hold: {} }, wants: () => false,
    state(v, p, t, a) { v.shK = 0; if (typeof lgnEach === 'function') lgnEach(v, p, View.F, t, a); },
    // none of the engine's own: the four of them stand among everybody else, each in his own place (lgnEach)
    art: { draw(p, st, d = {}) { const v = st.a5V; if (v) v.lgnTn = d.tint || null; else if (!st.c && typeof lgnMake === 'function') { const k = lgnMake(0, LGN_PO.st); st.c = k.c; st.w = k.w; st.h = k.h; st.ox = k.ox; st.oy = k.oy; st.drawn = 1; return st; } if (!st.c) { st.c = document.createElement('canvas'); st.c.width = st.c.height = 1; } st.w = st.h = 0; st.ox = st.oy = 0; st.drawn = 1; return st; }, tall: 108, wide: 96, front: 34, mass: 1.4, camTall: 150, face: { x: 6, y: -96 }, hurt: () => ({ hu: 1 }) } });
}
