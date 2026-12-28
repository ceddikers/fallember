'use strict';
// THE SMUGGLER (area 6 act 1's other secret boss; docs/plan/81 section 7.1; 2026-12-28): how she's drawn, from the picture that was picked. A long black coat with a violet lining, her hair tied back hard, her collar up past her jaw,
// pale eyes. In her left hand a lantern with nothing in it but black, and in her right a cutlass, low and behind her.
//   hx hy hips, cx cy cl chest and its lean, ff fb feet and ffu fbu how far off the ground, rx ry the hand with the cutlass, sa which way that points (0 ahead, 90 down, 180 back), lx ly the other hand, er el which way the elbows go, tip her head
//   ln: the lantern's in her hand (or it's hanging where she left it). op: it's open. lo: that hand's open. eye: 0 calm, 1 shut, 2 hard. bl: how much the coat's blowing out behind her. tr: it's torn open (after COUNT AGAIN)
const SMG_C = {
  ct: a5R(['#04040a', '#0a0a14', '#151424', '#242238', '#403c5c', '#746c94']), ctF: a5R(['#030308', '#07070f', '#0e0d1a', '#1a182a', '#2c2840']), lin: a5R(['#180828', '#3c1454', '#6c2c84', '#a858b0', '#e8a0dc']), hair: a5R(['#050508', '#0d0c14', '#1a1824', '#2e2a3c', '#565064']), skin: a5R(['#3c2430', '#805458', '#bc8c80', '#e8c4a8', '#fff0d8']),
  iron: a5R(['#05060a', '#12141e', '#262a3a', '#484e64', '#8c94ac', '#dce4f4']), st: a5R(['#20263c', '#58648c', '#a4b4d4', '#e8f0ff', '#ffffff']), hot: a5R(['#5c1408', '#b43c14', '#f08c34', '#ffdc88', '#ffffff']), glove: a5R(['#08060c', '#18121e', '#2e2434', '#4c4054', '#7c6c84']), blk: a5R(['#000000', '#000000', '#020104', '#050308']), vio: a5R(['#2c1050', '#6c38ac', '#b080f0', '#e4ccff', '#ffffff']), pal: null,
};
const SMG_PO = {};
{
  const Z0 = { hx: -2, hy: -50, cx: -6, cy: -74, cl: -8, ff: 17, ffu: 0, fb: -14, fbu: 0, tip: 4, rx: -27, ry: -42, sa: 162, lx: 36, ly: -84, er: -1, el: 1, ln: 1, op: 0, lo: 0, eye: 0, bl: 0.2, tr: 0, hot: 0, bn: 0, fl: 1, lean: 0, drop: 0, jy: 0, hid: 0, roll: 0, piv: 44, tm: 0, sw: 0 };
  const W = (n, o, from) => (SMG_PO[n] = Object.assign({}, from ? SMG_PO[from] : Z0, o));
  W('idle', {}); W('guard', { hx: -5, hy: -46, cx: -4, cy: -70, cl: 0, ff: 20, fb: -18, rx: 14, ry: -58, er: 1, sa: -74, lx: 24, ly: -66, bl: 0.3 });
  W('hurt', { hx: -8, hy: -46, cx: -14, cy: -68, cl: -20, ff: 16, fb: -22, tip: 18, rx: -36, ry: -62, sa: 196, lx: 14, ly: -76, eye: 1, bl: 0.5, ln: 0, lo: 1 }); W('daze', { hx: -4, hy: -30, cx: 8, cy: -51, cl: 34, ff: 22, fb: -24, tip: 26, rx: 28, ry: -58, sa: 80, er: 1, lx: 20, ly: -22, el: -1, eye: 1, bl: 0, ln: 0, lo: 1 });
  // ---- the lantern: in against her, and out
  W('op0', { cl: -2, cx: -5, lx: 15, ly: -66, el: -1, tip: 8 }); W('op', { hx: 0, hy: -47, cx: 1, cy: -71, cl: 6, ff: 24, fb: -22, lx: 40, ly: -84, el: 1, rx: -30, ry: -48, sa: 172, op: 1, bl: 0.9, eye: 2 });
  // ---- over the side, and low
  W('hop0', { hx: -4, hy: -36, cx: 4, cy: -59, cl: 16, ff: 20, fb: -18, lx: 36, ly: -80, rx: -28, ry: -38, sa: 170, ln: 0, lo: 1, bl: 0.2 }); W('hop', { hx: 2, hy: -52, cx: 15, cy: -71, cl: 38, ff: 32, ffu: 24, fb: -28, fbu: 12, rx: -26, ry: -58, sa: 188, lx: 34, ly: -70, ln: 0, bl: 1.15, eye: 2 }); W('hb', { hx: 0, hy: -50, cx: -5, cy: -75, cl: -10, ff: 22, ffu: 18, fb: -14, fbu: 22, rx: -24, ry: -54, sa: 150, lx: 28, ly: -62, ln: 0, bl: -0.5 });
  W('low', { hx: -2, hy: -32, cx: 9, cy: -52, cl: 30, ff: 24, fb: -24, tip: -8, rx: -22, ry: -32, sa: 172, lx: 28, ly: -26, ln: 0, lo: 1, bl: 0.3, eye: 2 }); W('wk', { hx: 3, hy: -43, cx: 10, cy: -65, cl: 20, ff: 21, fb: -20, tip: -4, rx: -22, ry: -40, sa: 170, lx: 22, ly: -48, el: -1, ln: 0, bl: 0.7, eye: 2 });
  // ---- down across
  W('c0', { hx: -5, hy: -48, cx: -8, cy: -72, cl: -10, ff: 22, fb: -22, rx: -18, ry: -110, er: 1, sa: 214, lx: 26, ly: -62, ln: 0, tip: 6, bl: 0.4, eye: 2 }); W('c1', { hx: 9, hy: -38, cx: 21, cy: -58, cl: 32, ff: 38, fb: -34, rx: 38, ry: -44, er: 1, sa: 18, lx: -8, ly: -50, el: -1, ln: 0, tip: -12, bl: 1.1, eye: 2 }); W('c2', { rx: 20, ry: -31, sa: 150, cl: 42, cx: 23, cy: -54, bl: 0.9 }, 'c1');
  // ---- back up
  W('b0', { hx: -2, hy: -36, cx: 8, cy: -57, cl: 28, ff: 24, fb: -24, rx: -14, ry: -26, er: -1, sa: 152, lx: 26, ly: -52, ln: 0, tip: -8, bl: 0.4, eye: 2 }); W('b1', { hx: 7, hy: -42, cx: 17, cy: -64, cl: 20, ff: 32, fb: -30, rx: 40, ry: -44, er: 1, sa: -8, lx: -8, ly: -54, el: -1, ln: 0, tip: -10, bl: 1, eye: 2 }); W('b2', { hy: -48, cx: 9, cy: -72, cl: 0, rx: 20, ry: -112, sa: -112, bl: 0.9 }, 'b1');
  // ---- the point
  W('t0', { hx: -9, hy: -42, cx: -10, cy: -65, cl: -4, ff: 26, fb: -28, rx: -24, ry: -66, er: 1, sa: 4, lx: 30, ly: -60, ln: 0, tip: 2, bl: 0.3, eye: 2 }); W('t1', { hx: 14, hy: -32, cx: 28, cy: -50, cl: 42, ff: 48, fb: -42, fbu: 2, rx: 57, ry: -42, er: 1, sa: 7, lx: -16, ly: -52, el: -1, ln: 0, tip: -16, bl: 1.2, eye: 2 }); W('t2', { hx: 4, hy: -40, cx: 14, cy: -60, cl: 26, rx: 30, ry: -48, sa: 5, ff: 36, bl: 0.8 }, 't1');
  // ---- straight across
  W('h0', { hx: -5, hy: -42, cx: -4, cy: -66, cl: 4, ff: 24, fb: -26, rx: -30, ry: -56, er: -1, sa: 186, lx: 24, ly: -60, ln: 0, tip: 0, bl: 0.4, eye: 2 }); W('h1', { hx: 8, hy: -38, cx: 18, cy: -60, cl: 26, ff: 36, fb: -34, rx: 42, ry: -42, er: 1, sa: 2, lx: -14, ly: -48, el: -1, ln: 0, tip: -10, bl: 1.1, eye: 2 }); W('h2', { rx: 26, ry: -76, sa: -64, cl: 14, cx: 14, cy: -64, bl: 0.9 }, 'h1');
  // ---- and that, right across everything
  W('x0', { hx: -12, hy: -38, cx: -14, cy: -62, cl: -12, ff: 30, fb: -36, rx: -44, ry: -64, er: -1, sa: 194, lx: 28, ly: -64, ln: 0, tip: 8, bl: 0.2, eye: 2, hot: 1 }); W('x1', { hx: 14, hy: -34, cx: 27, cy: -53, cl: 38, ff: 48, fb: -44, rx: 52, ry: -40, er: 1, sa: 4, lx: -20, ly: -48, el: -1, ln: 0, tip: -16, bl: 1.2, eye: 2, hot: 1 }); W('x2', { rx: 34, ry: -78, sa: -66, cl: 30, tr: 1 }, 'x1');
  // ---- up through the boards
  W('u0', { hx: 0, hy: -54, cx: 2, cy: -80, cl: -2, ff: 7, ffu: 2, fb: -8, fbu: 6, rx: 20, ry: -112, er: 1, sa: -72, lx: 4, ly: -58, el: -1, ln: 0, tip: -16, bl: -0.4, eye: 2 }); W('u1', { rx: 25, ry: -106, sa: -62 }, 'u0'); W('u2', { rx: 6, ry: -124, sa: -98, ff: 12, ffu: 16, fb: -10, fbu: 26, cl: -10, cx: 0, bl: -0.9 }, 'u0');
  // ---- a rope, cut
  W('pl0', { cl: -14, cx: -9, rx: -34, ry: -56, sa: 120, er: -1, tip: 10, bl: 0.2 }); W('pl1', { cl: -4, cx: -5, rx: -24, ry: -114, sa: 236, er: 1, tip: -6, bl: 0.7 });
  // ---- her heel on the lid, and she's gone
  W('st0', { hx: -4, hy: -51, cl: -6, ff: 10, ffu: 26, bl: 0.2, tip: 10 }); W('st1', { hx: 0, hy: -41, cx: 2, cy: -64, cl: 12, ff: 8, fb: -18, lx: 34, ly: -76, bl: 0.7, tip: 6 }); W('fallin', { hx: 0, hy: -54, cx: 0, cy: -80, cl: 0, ff: 5, fb: -5, rx: -14, ry: -112, er: 1, sa: 262, lx: 14, ly: -114, ln: 0, lo: 1, bl: -1.1, tip: 0 });
  // ---- somebody's collar
  W('g0', { hx: -3, hy: -40, cx: 2, cy: -62, cl: 14, ff: 22, fb: -22, lx: 8, ly: -58, el: -1, rx: -28, ry: -44, sa: 168, ln: 0, lo: 1, bl: 0.4, eye: 2 }); W('g1', { hx: 6, hy: -36, cx: 15, cy: -56, cl: 30, ff: 32, fb: -28, lx: 34, ly: -34, el: 1, lo: 0, bl: 0.9 }, 'g0'); W('g2', { hx: -8, hy: -40, cx: -12, cy: -62, cl: -12, ff: 14, fb: -30, lx: 22, ly: -46, el: 1, lo: 0, bl: -0.3, tip: 8 }, 'g0');
  W('g3', { hx: -2, hy: -47, cx: 0, cy: -71, cl: 4, ff: 22, fb: -20, lx: 42, ly: -70, el: 1, ln: 0, lo: 0, bl: 0.2 }); W('g4', { hx: 6, hy: -42, cx: 14, cy: -64, cl: 26, ff: 30, fb: -26, lx: 54, ly: -56, lo: 1, bl: 0.9 }, 'g3');
  // ---- it goes up. And she watches it
  W('th0', { hx: -4, hy: -38, cx: 0, cy: -60, cl: 16, ff: 22, fb: -22, lx: -14, ly: -38, el: -1, tip: -6, bl: 0.2 }); W('th1', { hx: 2, hy: -55, cx: 3, cy: -81, cl: -6, ff: 14, fb: -12, fbu: 6, lx: 20, ly: -130, el: 1, ln: 0, lo: 1, tip: -20, bl: 0.7 }); W('lu', { cl: -6, tip: -16, lx: 20, ly: -50, el: -1, ln: 0, lo: 1 });
  // ---- counting
  W('cn0', { cl: -2, cx: -4, lx: 44, ly: -84, ln: 0, lo: 1, tip: 2, bl: 0.4 }); W('cn1', { cl: 4, cx: -3, lx: 24, ly: -68, el: -1, ln: 0, lo: 0, tip: 10, bl: 0.6, eye: 1 });
  // ---- after
  W('kn', { hx: -6, hy: -28, cx: 2, cy: -52, cl: 18, ff: 16, fb: -30, tip: 20, rx: 26, ry: -62, er: 1, sa: 84, lx: 4, ly: -46, el: -1, ln: 0, bl: 0.1, eye: 1, tr: 1 }); W('up', { hy: -48, cl: 4, cx: -2, rx: 22, ry: -52, sa: 96, er: 1, lx: 10, ly: -48, ln: 0, el: -1, bl: 0.2, tr: 1 }); W('sit', { hx: -10, hy: -10, cx: -8, cy: -36, cl: 4, ff: 30, fb: 14, rx: -20, ry: -8, sa: 176, er: -1, lx: 20, ly: -26, ln: 0, lo: 1, tip: -4, bl: 0, eye: 0, tr: 1 });
}
// ================================================================ the brush
const smgWv = (p, k, a = 3) => a * k * (0.35 + Math.abs(p.bl)) * Math.sin(p.tm * 0.7 - k * 4.6), SMG_EYE = ['calm', 'shut', 'hard'];
// the cutlass, from her hand. a: which way. hot: it's red
function smgBlade(h, a, hot, amb = 0.6) { const u = castAt(h, a), R = SMG_C; prPart(); prNoRim(); prPoly(a5Sp([u(4, -1.8), u(26, -2.6), u(48, 0.6), [...Object.values(u(66, 7.4)), 1], u(48, 5), u(26, 2.4), u(4, 1.8)], 5), hot > 0.5 ? R.hot : R.st, amb); a5Mass([['c', u(-6), u(3), 1.9, 1.8]], R.glove, { grain: 0 }); prPart(); prCap(u(3.6, -4.4), u(3.6, 4.4), 1.2, 1.2, R.iron); }
// the lantern. o: the middle of it. op: how open (0 to 1). When it is, what's in it is coming out of it
function smgLamp(o, op) { const R = SMG_C; prPart(); prCap(clbOff(o, -3, -10), clbOff(o, 3, -10), 1.6, 1.6, R.iron); prPart(); prCap(clbOff(o, -5.6, -7.6), clbOff(o, 5.6, -7.6), 1.3, 1.3, R.iron); prPart(); prNoRim(); prPoly([clbOff(o, -5, -6.6), clbOff(o, 6, -6.6), clbOff(o, 6, 7), clbOff(o, -5, 7)], op > 0.4 ? R.blk : R.iron, 0); if (op <= 0.4) for (const y of [-4, 0, 4]) a5Ln([clbOff(o, -5, y), clbOff(o, 6, y)], R.iron.t[1], false); for (const x of [-6, 0, 6]) { prPart(); prCap(clbOff(o, x, -7), clbOff(o, x, 7), 0.7, 0.7, R.iron); } if (op > 0.4) for (const y of [-6, 6]) a5Ln([clbOff(o, -5, y), clbOff(o, 5, y)], R.vio.t[2], false); prPart(); prCap(clbOff(o, -6.4, 8), clbOff(o, 6.4, 8), 1.7, 1.7, R.iron); }
function smgPaint(p, st) {
  const R = SMG_C; prBegin(-116, -196, 128, 10); const G = a5eRig(p, { sw: 9, sy: -10.5, ua: 19, fa: 18.6, th: 25, ca: 24.6, hw: 3, nk: -15, hd: -9 }), { C, h, hd } = G, tl = clamp(p.tip, -30, 34) * D2R * 0.6, H = (x, y) => ({ x: hd.x + x * Math.cos(tl) - y * Math.sin(tl), y: hd.y + x * Math.sin(tl) + y * Math.cos(tl) }), b = clamp(p.bl, 0, 1.25), up = clamp(-p.bl, 0, 1.2), sw = -(p.sw || 0) * 1.1;
  // the cutlass is behind her unless it's out in front
  const beh = Math.cos(p.sa * D2R) < 0.2 && p.ry > p.cy - 12, arm = () => { a5eSleeve(G.sR, G.eR, G.hR, 5.2, R.ct, { k: 0.76, m: { amb: 0.14 }, cuff: R.ct, cw: 2.4 }); const an = p.sa - 90; a5Palm(G.hR, an, R.glove, 0.95); a5Grip(G.hR, an, R.glove, 0.95); }; if (beh) smgBlade(G.hR, p.sa, p.hot);
  // the coat behind her, to her heels: hanging (N), blown out behind her (B), or up round her (U)
  const mx = (n, bl, u) => { const N = a5P(n), B = a5P(bl), U = a5P(u), k = Math.min(1, b); let x = lerp(N.x, B.x, k), y = lerp(N.y, B.y, k); x = lerp(x, U.x, Math.min(1, up)); y = lerp(y, U.y, Math.min(1, up)); return { x, y }; }, fl = -3, q = (n, bl, u, k, c) => { const z = mx(n, bl, u); z.x += sw * k * 1.2; z.y = Math.min(fl + (k > 0.8 ? 0 : 2), z.y + smgWv(p, k)); return c ? [z.x, z.y, 1] : z; }, d = (x, y) => ({ x: p.hx + x, y: p.hy + y });
  const L1 = [h(-4, -8), q(d(-11, 6), d(-14, 2), d(-15, -2), 0.1), q(d(-17, 22), d(-27, 16), d(-24, -14), 0.4), q(d(-22, 36), d(-44, 24), d(-34, -24), 0.7), q(d(-28, 47), d(-66, 30), d(-46, -30), 1, 1), q(d(-20, 44), d(-54, 38), d(-40, -20), 0.95, 1), q(d(-18, 49), d(-50, 48), d(-38, -8), 1, 1), q(d(-8, 44), d(-28, 44), d(-24, 4), 0.7), q(d(-2, 38), d(-8, 38), d(-8, 14), 0.4), h(2, 10)];
  a5Mass([['p', a5Sp(L1, 6), 7, 0.7]], R.lin, { dir: 2.2, len: 13, wid: 1.6, grain: 0.24, amb: p.tr > 0.5 ? 0.2 : -0.06 });
  const L2 = [h(-2, -10), q(d(-12, -2), d(-14, -4), d(-14, -8), 0.1), q(d(-20, 16), d(-29, 9), d(-28, -24), 0.4), q(d(-26, 32), d(-48, 16), d(-42, -40), 0.7), q(d(-33, 45), d(-76, 20), d(-58, -54), 1, 1), q(d(-25, 41), d(-66, 29), d(-48, -38), 0.95, 1), q(d(-20, 37), d(-41, 32), d(-34, -24), 0.7), q(d(-24, 48), d(-38, 46), d(-32, -10), 1, 1), q(d(-12, 45), d(-24, 47), d(-22, 0), 0.8, 1), q(d(-6, 36), d(-12, 34), d(-12, 10), 0.5), h(-2, 14)], P2 = L2.map(a5P);
  a5Mass([['p', a5Sp(L2, 6), 7, 0.8]], R.ct, { dir: 2.2, len: 14, wid: 1.8, grain: 0.18, amb: 0.08, folds: [{ p: [h(-6, -4), clbMix(P2[2], P2[9], 0.4), clbMix(P2[3], P2[6], 0.4), clbMix(P2[4], P2[5], 0.6)], w: 4, d: 0.36 }, { p: [h(-6, 4), clbMix(P2[2], P2[9], 0.7), P2[6], clbMix(P2[7], P2[8], 0.5)], w: 3.4, d: 0.3 }] });
  a5eSleeve(G.sL, G.eL, G.hL, 5, R.ctF, { k: 0.76, cuff: R.ct, cw: 2.2 });
  for (const [s, k, a, far, u] of [[3, G.kF, G.aF, 1, p.ffu], [-3, G.kB, G.aB, 0, p.fbu]]) { a5eTrouser(h(s, 0), k, a, far ? 5.6 : 6.2, far ? R.ctF : R.ct, { k: 0.9, r2: 0.6 }); a5eBoot(a, R.glove, { s: 1, h: 19, t: clamp(Math.atan2(k.y - a.y, k.x - a.x) / D2R + 90, -40, 58) * (u > 2 ? 0.9 : 0.35), m: { amb: far ? 0.06 : 0.16 }, top: R.ct }); }
  // the front of it, down to her knees, belted. A skirt that goes with her front leg
  const fw = clamp((G.kF.x - p.hx) * 0.34, -4, 12), e = (x, y) => { const z = h(x, y); return { x: z.x - 12 * b * (y / 35) + fw * (y / 35) * (x > -6 ? 1 : 0.2) + sw * 0.4, y: Math.min(-4, z.y - 26 * up * (y / 35) + smgWv(p, 0.4, 2)) }; };
  a5Mass([['p', a5Sp([C(-2, -16), C(-9.6, -11), C(-9, 0), C(-6.4, 12), h(-9, 2), e(-12, 20), [e(-13, 35).x, e(-13, 35).y, 1], [e(-1, 31).x, e(-1, 31).y, 1], e(3, 14), h(8, 6), C(8, 10), C(9, 0), C(8, -11), C(3, -16)], 6), 8, 0.9]], R.ct, { dir: 1.4, len: 13, wid: 1.9, grain: 0.14, amb: 0.1, folds: [{ p: [C(6, -13), C(2, 0), h(1, 4), e(-3, 28)], w: 3, d: 0.36 }, { p: [C(-7, -8), C(-6, 8), e(-10, 22)], w: 3, d: 0.26 }] });
  // (it's come open, and you can see what color it is inside)
  if (p.tr > 0.5) { a5Mass([['p', a5Sp([[...Object.values(C(6.4, -10)), 1], C(-3, -2), C(-5, 9), [...Object.values(h(-5, -3)), 1], h(2, -4), C(3, 2)], 5), 3, 0.7]], R.lin, { dir: 1.8, len: 9, grain: 0.2, amb: 0.14 }); a5Ln([C(6.4, -10), C(-3, -2), C(-5, 9), h(-5, -3)], R.lin.t[4]); }
  prPart(); prCap(h(-8.4, -2), h(7.6, -3), 1.9, 1.9, R.glove); prPart(); prCap(h(4, -4), h(4, -1.4), 1.6, 1.6, R.iron); for (const k of [0, 6, 12]) a5Dot(C(4.6 - k * 0.2, -8 + k).x, C(4.6 - k * 0.2, -8 + k).y, R.iron.t[4]);
  // her head
  const hb = (x, y, k) => { const z = H(x + 8 * (1 - Math.min(1, b)) * k, y + 14 * (1 - b) * k - 20 * up * k); return { x: z.x + sw * k, y: z.y + smgWv(p, k, 2.4) }; };
  a5Mass(a5Lock([H(-6, -5), hb(-15, -5, 0.2), hb(-26, 0, 0.7), hb(-40, 0, 1.2)], 4, 0.6), R.hair, { dir: 0.2, len: 12, wid: 1.05, grain: 0.38, amb: 0.1 }); a5Mass(a5Lock([H(-6, -3), hb(-14, 0, 0.2), hb(-24, 7, 0.6), hb(-33, 10, 1)], 3, 0.5), R.hair, { dir: 0.4, len: 12, wid: 1.05, grain: 0.38, amb: 0.06 });
  a5Mass([['c', G.n, clbOff(hd, -0.4, 4), 3, 2.8]], R.skin, { grain: 0, amb: 0 }); a5Mass([['c', H(-3.4, -2.6), H(0, -4.6), 7, 6.6]], R.hair, { dir: 2.9, len: 9, wid: 1.05, grain: 0.3, amb: 0.12 }); a5eFace(hd, R.pal || (R.pal = a5Pal({ a: '#4c2c38', s: '#8c5c5c', S: '#c89884', T: '#f0ccac', b: '#0e0c14', k: '#08060c', i: '#c8d8f0', w: '#ffffff', q: '#a87068' })), SMG_EYE[Math.round(clamp(p.eye, 0, 2))], tl / D2R);
  a5Mass([...a5Lock([H(0, -9), H(5, -9.4), H(8.4, -6.4)], 1.9, 0.6), ...a5Lock([H(2, -9), H(-4, -9.6), H(-8, -4), H(-8, 3)], 3, 0.6)], R.hair, { dir: 2.9, len: 9, wid: 1.05, grain: 0.34, amb: 0.2 }); a5Mass(a5Lock([H(6, -8), H(9.6, -3), H(8.8, 3)], 1, 0.4), R.hair, { grain: 0.1, amb: 0.2 });
  a5Mass([['p', a5Sp([[...Object.values(H(9.8, 1.6)), 1], H(3, 6.4), H(-5, 5), [...Object.values(H(-11, -2.4)), 1], H(-10.6, 8), C(-10, -11), C(0, -8), C(8, -11), H(8.6, 8)], 5), 4, 0.9]], R.ct, { dir: 0.4, len: 9, grain: 0.14, amb: 0.2, folds: [{ p: [H(8, 5), H(0, 9), H(-10, 3)], w: 2, d: 0.34 }] });
  if (!beh) smgBlade(G.hR, p.sa, p.hot); arm();
  // what's in her other hand
  { const la = Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R; if (p.ln > 0.5) { const o = { x: G.hL.x + 1 + sw * 0.8, y: G.hL.y + 15 }; prLine(G.hL, clbOff(o, 0, -11), R.iron.t[4]); smgLamp(o, p.op); a5Palm(G.hL, 4, R.glove, 0.9); a5Grip(G.hL, 4, R.glove, 0.9); } else if (p.lo > 0.5) { const f = clbFrame(G.hL, la); for (const [y, w, n] of [[-2.4, -16, 5], [-0.8, -5, 6], [0.8, 5, 5.8], [2.3, 16, 4.6]]) { const c = Math.cos(w * D2R), s = Math.sin(w * D2R); a5Mass([['c', f(2, y), f(2 + n * c, y + n * s), 1.1, 0.9]], R.glove, { grain: 0, soft: 0, amb: 0.2 }); } a5Mass([['c', f(-1.4, 0), f(2, 0), 2.9, 3]], R.glove, { grain: 0, soft: 0, amb: 0.2 }); } else { a5Palm(G.hL, la - 90, R.glove, 0.9); a5Grip(G.hL, la - 90, R.glove, 0.9); } }
  const u = castAt(G.hR, p.sa), tp = u(66, 7), md = u(34, 0); st.smD = { rx: G.hR.x, ry: G.hR.y, tx: tp.x, ty: tp.y, mx: md.x, my: md.y, lx: G.hL.x, ly: G.hL.y, hx: hd.x, hy: hd.y, ex: H(5.6, -1.6).x, ey: H(5.6, -1.6).y, cx: C(3, 0).x, cy: C(3, 0).y };
}
const smgStill = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
a6Art('smuggler', 1, SMG_PO, smgPaint, {
  piv: 44, hitY: 52, hitX: 0, hz: 24, stride: 40, lit: { dim: 0.1, wash: 0.16, cool: '#8c74c8' }, smooth: { hold: { tip: 0.5, cl: 0.3 } },
  live(p, q, k) {
    // breathing. The lantern swings, and now and then she looks past you, along the lamps, and her lips don't move but she's counting
    const s = Math.sin(q * 1.3), L = 7.6, z = ((q % L) + L) % L, lk = smooth(clamp((z - 3.4) / 0.4, 0, 1)) * (1 - smooth(clamp((z - 5.8) / 0.5, 0, 1))); p.cy -= 0.8 * s * k; p.cl += (0.5 * s - 2 * lk) * k; p.ry -= 0.6 * s * k; p.ly -= 0.9 * Math.sin(q * 1.3 - 0.7) * k; p.tip -= (7 * lk + 2 * lk * Math.sin(q * 3.1)) * k; p.bl += (0.12 + 0.12 * Math.sin(q * 0.9)) * k;
  },
  state(v, p, t, a) {
    const F = View.F, S = F && F.smg; for (const k of ['ln', 'op', 'lo', 'hot', 'tr']) p[k] = p[k] > 0.5 ? 1 : 0; p.eye = Math.round(p.eye); rfeWalk(p, 20, 8, 2); if (S && S.last) p.tr = 1;
    if (typeof smgEach === 'function') smgEach(v, p, F, t, a); if (v.st && a && a.blows.some(b => Math.abs(b.L - t) < 0.2)) v.st.a5T = -9;
  },
  art: { tall: 104, wide: 46, front: 24, mass: 1.1, camTall: 126, face: { x: 3, y: -98, size: 34 }, shoulder: () => ({ x: 0, y: -74 }), hurt: (q, p) => { const Q = SMG_PO.hurt, o = {}; for (const n of ['hx', 'cx', 'cy', 'cl', 'rx', 'ry', 'sa', 'tip', 'fb', 'eye']) if (n in p) o[n] = p[n] + (Q[n] - p[n]) * 0.92; return o; } },
});
a6Late(() => { if (typeof Breath !== 'undefined') Breath.none.smuggler = 1; });
