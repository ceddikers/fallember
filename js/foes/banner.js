'use strict';
// THE BANNER (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with bnr.
// The approved drawing is tools/area6looks/banner.js; this is that one with its numbers turned into pose numbers. The flag, the boat and the pole when it's stood in the water are in banner-fx.js.
const BNR = {
  ar: a5R(['#0e1424', '#2c3650', '#5c6882', '#98a4b6', '#d4dce4', '#ffffff']), arF: a5R(['#0a0e1a', '#1c243a', '#3a455e', '#64708a', '#98a4b4']), sc: a5R(['#05060c', '#0e101c', '#1c2032', '#32384e', '#5c6484']), bk: a5R(['#04050b', '#0c0e1a', '#1a1e30', '#303850', '#5c688c']),
  pl: a5R(['#1c0410', '#54081c', '#98142c', '#d8344c', '#ff8c94']), gd: a5R(['#3c2410', '#8c5c20', '#d8a040', '#ffe494', '#fffce8']), po: a5R(['#04050b', '#10121e', '#242a40', '#54608c', '#b0bce0']), st: a5R(['#2c3650', '#7c88a0', '#ccd4e0', '#ffffff', '#ffffff']),
};
// the pole, from its butt to its point, counted from the middle of it. The flag's tied on between BNR_FL and BNR_FH
const BNR_P0 = -52, BNR_P1 = 78, BNR_PT = 100, BNR_FL = 40, BNR_FH = 75;
// pa: which way the pole points (0 out in front of her, -90 up). pg: how far along it her near hand is. lh: how far on from there the far one is (0: it's somewhere of its own, lx ly). po: 1 she's holding it
const BNR_B = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, sw: 0, cu: 0, ht: 0, hx: -2, hy: -47, cx: -6, cy: -69, cl: -7, ff: 13, ffu: 0, fb: -15, fbu: 0, tip: 4, rx: 25, ry: -86, lx: 21, ly: -62, er: 1, el: 1, pa: -84, pg: -10, lh: 0, po: 0, wn: 1, shk: 0, bl: 0 }, BNR_POSES = { idle: Object.assign({}, BNR_B) };
{
  const W = (n, o, b) => (BNR_POSES[n] = Object.assign({}, b ? BNR_POSES[b] : BNR_B, o));
  W('guard', { cx: -9, cy: -69, cl: -13, tip: -4, rx: 24, ry: -96, lx: 26, ly: -76 }); W('hurt', { hx: -6, hy: -45, cx: -18, cy: -65, cl: -28, tip: -24, ff: 18, fb: -22, rx: 8, ry: -92, lx: 6, ly: -46 });
  W('daze', { hx: -8, hy: -27, cx: 5, cy: -44, cl: 32, tip: 36, ff: 14, fb: -34, fbu: 1, rx: 22, ry: -14, lx: 14, ly: -26, wn: 0.3 });
  // along behind it to the pole, and out with it
  W('sA', { hx: 2, hy: -41, cx: -9, cy: -61, cl: -20, tip: 0, ff: 24, fb: -18, rx: -30, ry: -78, lx: 12, ly: -58 }); W('sB', { hx: -4, hy: -43, cx: -10, cy: -64, cl: -14, tip: 2, ff: 20, fb: -20, rx: -18, ry: -74, lx: -14, ly: -92, pa: -86, pg: -10, lh: 18, po: 1 });
  // through it: right over and down, then she leans on it, then she's in the lunge
  W('tA', { hx: -4, hy: -46, cx: -10, cy: -67, cl: -14, ff: 22, fb: -24, rx: -6, ry: -98, pa: -112, pg: -16, lh: 20, po: 1 }); W('tB', { hx: -8, hy: -38, cx: -13, cy: -58, cl: -14, tip: 8, ff: 26, fb: -32, rx: -13, ry: -57, pa: 8, pg: -26, lh: 30, po: 1 }); W('tC', { hx: -1, hy: -36, cx: 0, cy: -55, cl: 14, tip: 12, ff: 32, fb: -34, rx: -1, ry: -55, pa: 10, pg: -26, lh: 30, po: 1 });
  W('tD', { hx: 13, hy: -33, cx: 23, cy: -50, cl: 38, tip: 10, ff: 48, fb: -44, fbu: 7, rx: 36, ry: -51, pa: 12, pg: -34, lh: 17, po: 1 }); W('tE', { hx: 14, hy: -30, cx: 26, cy: -46, cl: 44, tip: 14, ry: -47, rx: 40, pa: 11 }, 'tD'); W('hop', { hx: -4, hy: -48, cx: -8, cy: -69, cl: -8, tip: 8, ff: 14, ffu: 16, fb: -12, fbu: 22, rx: 8, ry: -68, pa: -66, lh: 20, po: 1 });
  // the flag goes across again: round, and into the water
  W('uA', { hx: -5, hy: -46, cx: -12, cy: -67, cl: -18, ff: 20, fb: -20, tip: -4, rx: -14, ry: -92, pa: -120, pg: -14, lh: 18, po: 1 });
  // wrap: back over her shoulder, out, and set against it. Then all her weight the other way
  W('wA', { hx: -5, hy: -44, cx: -15, cy: -65, cl: -24, tip: 0, ff: 26, fb: -26, rx: -10, ry: -90, pa: -134, pg: -14, lh: 17, po: 1 }); W('wB', { hx: 5, hy: -42, cx: 11, cy: -63, cl: 24, tip: 6, ff: 38, fb: -30, fbu: 3, rx: 27, ry: -66, pa: -10, pg: -20, lh: 20, po: 1 }); W('wC', { hx: -7, hy: -41, cx: -13, cy: -61, cl: -22, tip: 2, ff: 31, fb: -30, rx: 8, ry: -66, pa: -24, pg: -14, lh: 20, po: 1 });
  W('wD', { hx: -14, hy: -36, cx: -29, cy: -51, cl: -46, tip: -6, ff: 27, fb: -36, rx: -8, ry: -56, pa: -20, pg: -14, lh: 20, po: 1 }); W('wE', { hx: -8, hy: -40, cx: -25, cy: -57, cl: -40, tip: -12, ff: 30, fb: -34, rx: -24, ry: -82, pa: -142, pg: -14, lh: 17, po: 1 });
  // colors: rolled up along it. Over the top, back across, from under, and the last with everything
  W('cR', { hx: -4, hy: -44, cx: -8, cy: -66, cl: -10, ff: 22, fb: -22, rx: 4, ry: -76, pa: -58, pg: -14, lh: 20, po: 1 }); W('c1a', { hx: -4, hy: -45, cx: -12, cy: -66, cl: -20, tip: -6, ff: 24, fb: -24, rx: -10, ry: -98, pa: -140, pg: -14, lh: 17, po: 1 }); W('c1b', { hx: 5, hy: -40, cx: 13, cy: -61, cl: 28, tip: 8, ff: 36, fb: -30, fbu: 3, rx: 29, ry: -62, pa: 4, pg: -20, lh: 20, po: 1 });
  W('c2a', { hx: -5, hy: -40, cx: -10, cy: -60, cl: -10, tip: 10, ff: 24, fb: -30, rx: -20, ry: -52, pa: 168, pg: -14, lh: -20, po: 1 }); W('c2b', { hx: 1, hy: -43, cx: 3, cy: -65, cl: 8, tip: 0, ff: 32, fb: -26, rx: 27, ry: -82, pa: -30, pg: -18, lh: 19, po: 1 }); W('c3a', { hx: -5, hy: -45, cx: -13, cy: -66, cl: -22, tip: 4, ff: 25, fb: -25, rx: -20, ry: -88, pa: -168, pg: -14, lh: -18, po: 1 }); W('c3b', { hx: 4, hy: -34, cx: 13, cy: -53, cl: 32, tip: 10, ff: 40, fb: -34, fbu: 3, rx: 31, ry: -42, pa: 14, pg: -18, lh: 19, po: 1 });
  W('c4a', { hx: 2, hy: -50, cx: -13, cy: -69, cl: -32, tip: -14, ff: 27, fb: -20, fbu: 2, rx: -20, ry: -100, pa: -172, pg: -20, lh: 15, po: 1 }); W('c4b', { hx: 10, hy: -34, cx: 23, cy: -51, cl: 46, tip: 14, ff: 46, fb: -42, fbu: 6, rx: 40, ry: -42, pa: 10, pg: -30, lh: 18, po: 1 });
  // plant: down on it, up with it, down with it
  W('pA', { hx: -6, hy: -34, cx: 0, cy: -54, cl: 14, tip: 6, ff: 20, fb: -28, rx: 18, ry: -54, pa: -84, pg: -34, lh: 22, po: 1 }); W('pB', { hx: -4, hy: -48, cx: -1, cy: -71, cl: 2, tip: -22, ff: 2, ffu: 6, fb: -18, fbu: 14, rx: 10, ry: -103, pa: -82, pg: -30, lh: 4, po: 1 }); W('pC', { hx: -10, hy: -50, cx: -7, cy: -72, cl: 10, tip: 34, ff: 6, ffu: 24, fb: -24, fbu: 32, rx: 14, ry: -72, pa: 88, pg: 24, lh: 18, po: 1 });
  W('pD', { hx: -12, hy: -27, cx: -2, cy: -46, cl: 28, tip: 30, ff: 14, fb: -36, rx: 18, ry: -52, pa: 82, pg: 42, lh: 17, po: 1 }); W('pE', { hx: -6, hy: -42, cx: -6, cy: -64, cl: -4, tip: 8, ff: 18, fb: -26, rx: 12, ry: -72, pa: 70, pg: 22, lh: 18, po: 1 });
  // no wind
  W('nA', { hx: -3, hy: -46, cx: -6, cy: -68, cl: -8, ff: 18, fb: -20, tip: -4, rx: 10, ry: -78, pa: -72, pg: -20, lh: 20, po: 1 }); W('nB', { hx: -1, hy: -48.5, cx: -4, cy: -71, cl: -8, tip: -22, ff: 17, fb: -19, rx: 9, ry: -103, pa: -80, pg: -30, lh: 9, po: 1 }); W('nC', { hx: -4, hy: -44, cx: -9, cy: -66, cl: -14, tip: -18, ry: -92, rx: 4, pa: -104 }, 'nB');
  W('nD', { hx: -2, hy: -48, cx: -6, cy: -70, cl: -10, tip: -40, ff: 14, fb: -16, rx: 17, ry: -60, pa: -84, pg: -8, lh: 0, lx: 12, ly: -42, po: 1, wn: 0 }); W('nH', { hid: 1 }, 'nD'); W('nE', { hx: -6, hy: -42, cx: -17, cy: -62, cl: -30, tip: 6, ff: 30, fb: -30, rx: -26, ry: -84, pa: -160, pg: -20, lh: 16, po: 1 }); W('nI', { hx: -9, hy: -36, cx: -19, cy: -55, cl: -34, tip: 10, ff: 36, fb: -33, rx: -15, ry: -84, pa: -119, pg: -34, hid: 1 }, 'nE'); W('nF', { hx: 4, hy: -38, cx: 13, cy: -59, cl: 28, tip: 6, ff: 40, fb: -36, fbu: 2, rx: 32, ry: -56, pa: 20, pg: -26, lh: 19, po: 1 });
  W('nG', { hx: -2, hy: -47.5, cx: -5, cy: -70, cl: -6, tip: -8, ff: 14, fb: -16, rx: 17, ry: -62, pa: -86, pg: -8, lh: 0, lx: -6, ly: -44, po: 1 });
  // coming in with it over her shoulder, rolled up; and going
  W('aA', { hx: -2, hy: -47.5, cx: -4, cy: -70, cl: -4, tip: 2, ff: 14, fb: -16, rx: 9, ry: -78, pa: -152, pg: -34, lh: 0, lx: 8, ly: -46, po: 1 }); W('dA', { hx: -5, hy: -42, cx: -9, cy: -63, cl: -12, tip: 22, ff: 16, fb: -26, rx: 10, ry: -58, lx: 8, ly: -54, po: 0, wn: 0.4 }); W('dB', { hx: -9, hy: -25, cx: -3, cy: -44, cl: 14, tip: 42, ff: 13, fb: -34, rx: 14, ry: -22, lx: 10, ly: -20, po: 0, wn: 0 });
  for (const n in BNR_POSES) { const p = BNR_POSES[n]; for (const c of ['wk', 'wg', 'hid', 'roll']) if (p[c] == null) p[c] = 0; if (p.piv == null) p.piv = 46; }
}
const BNR_RIG = { sw: 8.6, sy: -10, ua: 18.4, fa: 18, th: 25, ca: 25, hw: 3, nk: -14, hd: -8 };
const bnrDir = p => { const a = p.pa * D2R; return { x: Math.cos(a), y: Math.sin(a) }; };
// where some place along the pole is, on the body, and where her far hand has to be for it
const bnrOn = (p, s) => { const d = bnrDir(p); return { x: p.rx + d.x * (s - p.pg), y: p.ry + d.y * (s - p.pg) }; };
const bnrHands = p => { if (p.po > 0.5 && Math.abs(p.lh) > 2) { const d = bnrDir(p); return Object.assign({}, p, { lx: p.rx + d.x * p.lh, ly: p.ry + d.y * p.lh }); } return p; };
function bnrPaint(p0, st) {
  const p = bnrHands(p0), G = a5eRig(p, BNR_RIG), R = BNR, { C, h, hd } = G, T = p.ht || 0, sw = clamp(p.sw || 0, -14, 14), cu = clamp(p.cu || 0, -12, 12), wn = clamp(p.wn == null ? 1 : p.wn, 0, 1), tn = clamp(p.tip || 0, -40, 44) * 0.6, HF = clbFrame(hd, tn), H = (x, y) => HF(x, y);
  const held = p.po > 0.5, d = bnrDir(p), nr = { x: G.hR.x - d.x * p.pg, y: G.hR.y - d.y * p.pg }, pole = (s, o = 0) => ({ x: nr.x + d.x * s - d.y * o, y: nr.y + d.y * s + d.x * o }), xs = [-80, 66], ys = [-132, 10];
  if (held) for (const s of [BNR_P0 - 3, BNR_PT + 3]) { const q = pole(s); xs[0] = Math.min(xs[0], q.x - 4); xs[1] = Math.max(xs[1], q.x + 4); ys[0] = Math.min(ys[0], q.y - 4); ys[1] = Math.max(ys[1], q.y + 4); } prBegin(Math.max(-190, xs[0]), Math.max(-230, ys[0]), Math.min(190, xs[1]), Math.min(60, ys[1]));
  const plate = (a, b, r0, r1, Q = R.ar, amb = 0.14) => a5Mass([['c', a, b, r0, r1]], Q, { grain: 0, soft: 0, amb }), wv = (u, k = 1) => k * u * Math.sin(T * 5.2 - u * 4), fl = (x, y, u, c) => { const q = H(x, y), D = 1 - wn; return [q.x - sw * u * 0.9 + D * u * 16, q.y + wv(u, 4 * wn) - cu * u * 0.7 + D * u * 30, c]; };
  // the plume, blown straight back. With no wind it hangs
  a5Mass([['p', a5Sp([H(-3, -14), fl(-12, -19, 0.2), fl(-28, -17, 0.6), fl(-50, -9, 1, 1), fl(-31, -8, 0.7), fl(-43, 1, 0.9, 1), fl(-20, -5, 0.4), H(-7, -8)], 6), 4, 0.7]], R.pl, { dir: 0.1, len: 12, wid: 1.05, grain: 0.42, amb: 0.14 });
  // a black half-cape
  const hem = p.hy + 14, cp = (x, y, u, c) => [p.hx + x - sw * u + (1 - wn) * u * 22, Math.min(1, p.hy + y + wv(u, 3.4 * wn) - cu * u + (1 - wn) * u * 13), c]; a5Mass([['p', a5Sp([C(-4, -12), C(-13, -8), cp(-22, -10, 0.3), cp(-36, -2, 0.6), cp(-57, 14, 1, 1), cp(-46, 21, 0.9, 1), cp(-47, 30, 1, 1), cp(-26, 14, 0.5), h(-14, 8), C(-7, 6)], 6), 6, 0.7]], R.bk, { dir: 2.3, len: 13, wid: 1.6, grain: 0.24, amb: 0.08, folds: [{ p: [C(-8, -6), h(-20, 0), cp(-47, 20, 0.95)], w: 3.4, d: 0.34 }] });
  // the far arm and leg
  plate(G.sL, clbMix(G.sL, G.eL, 0.9), 3.4, 2.8, R.arF, 0.06); plate(clbMix(G.eL, G.hL, 0.1), G.hL, 3.2, 2.4, R.arF, 0.08);
  const leg = (s, k, a, far, up) => { const Q = far ? R.arF : R.ar, H0 = h(s, 0); prPart(); prCap(H0, k, 3.6, 3, R.bk); prPart(); prCap(k, a, 3, 2.2, R.bk); plate(clbMix(H0, k, 0.16), clbMix(H0, k, 0.8), 4.8, 3.9, Q, far ? 0.04 : 0.12); plate(clbMix(k, a, 0.16), clbMix(k, a, 0.94), 3.7, 2.6, Q, far ? 0.06 : 0.16); plate(k, clbOff(k, 1.4, -0.6), 3.2, 2.4, Q, far ? 0.1 : 0.24); const f = clbFrame(a, up > 2 ? 34 : s > 0 ? -6 : 14); a5Mass([['p', a5Sp([f(-3.4, -3), f(1.4, -3.4), f(6, 0.4), [f(12, 3.8).x, f(12, 3.8).y, 1], f(2, 4.2), f(-4, 4)], 4), 3, 0.8]], Q, { grain: 0, soft: 0, amb: far ? 0.06 : 0.16 }); };
  leg(3, G.kF, G.aF, true, p.ffu); leg(-3, G.kB, G.aB, false, p.fbu);
  // the body: narrow at the waist, plates over black
  prPart(); prCap(h(0, -2), C(0, -4), 5, 6, R.bk); a5Mass([['p', a5Sp([C(-1, -13.4), C(-8.8, -9), C(-8.4, -1), C(-4.4, 6), C(4, 6), C(9.4, -1), C(9, -9), C(4, -13)], 6), 7, 0.95]], R.ar, { grain: 0, amb: 0.12, folds: [{ p: [C(3, -13), C(4.4, -3), C(1, 6)], w: 2.4, d: 0.36 }, { p: [C(-8, 0), C(0, 1.6), C(9, 0)], w: 1.8, d: 0.26 }] });
  // what she wears over it: black, split up the front, gold along the hem
  const k = (x, y, u, c) => [p.hx + x * (1 + 0.1 * (1 - wn)) - sw * 0.5 * u + wv(u, 1.6 * wn), Math.min(1, p.hy + y - cu * 0.5 * u), c]; a5Mass([['p', a5Sp([h(8, -7), h(10, 4), k(17, 24, 1, 1), k(9, 27, 1, 1), h(3, 10), h(0, 14), k(-9, 31, 1, 1), k(-24, 27, 1, 1), k(-30, 20, 1, 1), h(-17, 6), h(-9, -7)], 6), 5, 0.8]], R.sc, { dir: 1.8, len: 12, wid: 1.7, grain: 0.2, amb: 0.1, folds: [{ p: [h(-4, -4), h(-9, 12), k(-20, 27, 1)], w: 3, d: 0.36 }, { p: [h(2, -4), h(1, 8), k(-6, 26, 1)], w: 2.6, d: 0.3 }, { p: [h(6, -4), h(9, 10), k(13, 24, 1)], w: 2.4, d: 0.28 }] }); a5Ln([k(17, 23, 1), k(9, 26, 1)], R.gd.t[3], false); a5Ln([k(-9, 30, 1), k(-24, 26, 1), k(-30, 19, 1)], R.gd.t[2], false);
  prPart(); prCap(h(-8, -6), h(8, -6), 1.7, 1.7, R.bk); prPart(); prCap(h(3, -6), h(5, -6), 1.8, 1.8, R.gd);
  // the pole, with a point on the end of it
  if (held) { a5Palm(G.hL, p.pa, R.bk, 0.9); prPart(); prNoRim(); prCap(pole(BNR_P0), pole(BNR_P1), 1.7, 1.5, R.po); prPart(); prNoRim(); prPoly([pole(BNR_P1 - 1, -1.6), pole(BNR_P1 + 7, -3.6), pole(BNR_PT, 0), pole(BNR_P1 + 7, 3.6), pole(BNR_P1 - 1, 1.6)], R.st, 0.4); prLine(pole(BNR_P1), pole(BNR_PT - 1), R.st.t[4], true); for (const s of [BNR_P0, -24, 30, BNR_P1 - 2]) { prPart(); prNoRim(); prCap(pole(s, -1.6), pole(s, 1.6), 1.6, 1.6, R.gd); } a5Grip(G.hL, p.pa, R.bk, 0.9); } else a5Hand(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R, R.arF, 0.86);
  // the helmet: up to a point behind, out to a point in front, and one slit with something bright in it
  a5Mass([['p', a5Sp([H(-7, 4), H(5, 7), C(7, -9), C(-9, -9)], 5), 4, 0.9]], R.arF, { grain: 0.5, len: 2, wid: 1.4, soft: 0, amb: 0.1 }); a5Mass([['p', a5Sp([[...Object.values(H(-4.6, -15)), 1], H(-9.4, -6), H(-9.6, 3), H(-6, 8.6), H(1, 9), H(5.4, 2), H(5, -6), H(0, -11.4)], 6), 7, 1]], R.ar, { grain: 0, amb: 0.12, folds: [{ p: [H(-4, -14), H(-2.4, -6), H(-3, 7)], w: 2.2, d: 0.2 }] }); a5Mass([['p', a5Sp([H(0, -7), H(6.6, -5), [...Object.values(H(16.6, 3.6)), 1], H(8, 7.6), H(0, 9)], 6), 5, 1]], R.ar, { grain: 0, amb: 0.18, folds: [{ p: [H(1, 0), H(8, 1), H(16, 3.4)], w: 2.2, d: 0.3 }] });
  prPart(); prNoRim(); prPoly([H(0.6, -4.8), H(9.4, -2.4), H(9.4, -0.8), H(0.6, -2.8)], a5R(['#020306', '#04050c', '#0a0c16']), 0); prLine(H(4, -3.4), H(7.4, -2.6), PK('#ffdc84')); for (const [x, y] of [[5, 3.4], [7.4, 4], [9.8, 4.4], [6, 5.8], [8.4, 6]]) a5Dot(H(x, y).x, H(x, y).y, R.bk.t[0]); a5Ln([H(-9, -4), H(-2, -5.6), H(1, -7)], R.gd.t[2]);
  plate(clbOff(G.sL, 1, 0), clbOff(G.sL, 3, 2), 4, 3.4, R.arF, 0.14);
  // the near arm
  prPart(); prCap(G.sR, G.eR, 2.8, 2.6, R.bk); plate(clbMix(G.sR, G.eR, 0.3), clbMix(G.sR, G.eR, 0.92), 3.5, 3); plate(clbMix(G.eR, G.hR, 0.08), clbMix(G.eR, G.hR, 0.92), 3.5, 2.6, R.ar, 0.18); plate(clbOff(G.sR, 0, 2), clbOff(G.sR, 2, 6), 3.6, 3, R.ar, 0.14); a5Mass([['p', a5Sp([clbOff(G.sR, -6, 1), clbOff(G.sR, -3, -5), clbOff(G.sR, 3, -4.4), clbOff(G.sR, 5, 1), [G.sR.x - 1, G.sR.y + 4.6, 1]], 5), 4, 1]], R.ar, { grain: 0, soft: 0, amb: 0.2 });
  if (held) { a5Palm(G.hR, p.pa, R.bk, 0.95); a5Grip(G.hR, p.pa, R.bk, 0.95); } else a5Hand(G.hR, Math.atan2(G.hR.y - G.eR.y, G.hR.x - G.eR.x) / D2R, R.ar, 0.92);
  if (typeof bnrMask === 'function' && st) bnrMask(st, p.bl > 0.5);
}
a6Art('banner', 1, BNR_POSES, bnrPaint, { piv: 46, hitY: 60, hitX: 0, hz: 20, lit: { dim: 0.1, wash: 0.12 }, smooth: { hold: { tip: 0.6, cl: 0.4 } },
  live(p, q, k) {
    // behind the cloth she feels along it, a hand at a time; and there's the boat under her, going up and down
    const s = Math.sin(q * 1.1), c = Math.sin(q * 1.9), z = q % 5.2, up = rfeIn(z, 2.6, 3.6, 0.5) * k; p.hy += 0.8 * s * k; p.cy += (0.9 * s + 0.5 * c) * k; p.cx += 1.4 * Math.sin(q * 0.7) * k; p.cl += 1.6 * Math.sin(q * 0.7) * k; p.rx += (2 * c - 7 * up) * k; p.ry += (3 * Math.sin(q * 0.9) - 9 * up) * k; p.lx += 3 * up * k; p.ly += (2 * Math.sin(q * 1.3 + 1) + 6 * up) * k; p.tip += (4 * Math.sin(q * 0.6) - 8 * up) * k;
  },
  state(v, p, t, a) {
    bnrGoes(v, t, a); const F = View.F, u = v.u, S = v.bnrSw && v.bnrSw.F === F ? v.bnrSw : (v.bnrSw = { F, t, x: v.x, y: v.y + (v.lift || 0), a: 0, b: 0, va: 0, vb: 0, cx: p.cx, wn: 1 }), dt = clamp(t - S.t, 0, 0.06), D = p.fl > 0.5 ? -1 : 1;
    if (dt > 0) { const y = v.y + (v.lift || 0), vx = clamp((v.x - S.x) / dt * D + (p.cx - S.cx) / dt * 0.8, -420, 420), vy = clamp((y - S.y) / dt, -420, 420), A = 1.4 * Math.sin(t * 1.7) + vx * 0.05, B = vy * 0.05; S.va += ((A - S.a) * 60 - S.va * 9) * dt; S.vb += ((B - S.b) * 60 - S.vb * 9) * dt; S.a += S.va * dt; S.b += S.vb * dt; S.x = v.x; S.y = y; S.cx = p.cx; } S.t = t; p.sw = clamp(S.a, -14, 14); p.cu = clamp(S.b, -12, 12); p.ht = Math.round(t * 20) / 20;
    const nw = typeof bnrStillK === 'function' ? bnrStillK(F, t) : 0; if (nw > 0) { p.wn = Math.min(p.wn, 1 - nw); p.ht = Math.round((v.bnrHT == null ? (v.bnrHT = t) : v.bnrHT) * 20) / 20; } else v.bnrHT = null;
    if (p.shk > 0.3) p.rx += Math.sin(t * 84) * 0.8 * p.shk; const H = v.bnrHd || (v.bnrHd = {}); for (const n of ['po', 'er', 'el']) { const r = Math.round(p[n] || 0) || (n === 'po' ? 0 : 1); if (H[n] == null || Math.abs((p[n] || 0) - r) < 0.02) H[n] = r; p[n] = H[n]; }
    // (what's between two poses goes the short way round, and not with her far hand halfway to nowhere)
    if (p.po > 0.5 && Math.abs(p.lh) > 2) { const q = bnrHands(p); p.lx = q.lx; p.ly = q.ly; }
    v.bnrP = p; if (typeof bnrEach === 'function') bnrEach(v, F, t, a, p);
  },
  art: { tall: 118, wide: 44, front: 28, mass: 0.9, camTall: 176, face: { x: -2, y: -94 }, hurt: (q, p) => { const H = BNR_POSES.hurt, o = { lean: p.lean - 5 }; for (const k of ['hx', 'cx', 'cy', 'cl', 'tip', 'rx', 'ry', 'lx', 'ly']) if (k in p) o[k] = p[k] + (H[k] - p[k]) * 1.2; return o; } } });
// where she is when it's not her turn: behind it, on her way from one place to the next. (The engine has her stood wherever somebody's going for her: that's where it lands, if she isn't there.)
function bnrGoes(v, t, a) {
  const u = v.u, to = u.bnrAt == null ? u.x : bnrX(u, u.bnrAt); v.bnrGo = 0; if (a) { v.bnrBX = v.x; v.bnrTo = to; v.bnrS = null; return; } if (v.bnrBX == null || (u.down && v.bnrTo !== to)) { if (v.bnrBX == null) v.bnrBX = to; v.bnrTo = to; }
  if (v.bnrTo !== to) { v.bnrS = { t0: t, from: v.bnrBX, to, D: 0.5 + Math.abs(to - v.bnrBX) / 420 }; v.bnrTo = to; } const S = v.bnrS; if (S) { const k = clamp((t - S.t0) / S.D, 0, 1); v.bnrBX = lerp(S.from, S.to, smooth(k)); v.bnrGo = k < 1 ? Math.sign(S.to - S.from) * Math.sin(Math.PI * k) : 0; if (k >= 1) v.bnrS = null; }
  if (!(bnrHid(u) && u.bnrPick != null)) v.x += v.bnrBX - u.x;
}
