'use strict';
// THE KEEPER, first look (area 5 act 3's boss, docs/plan/77-area-5-enemies.md section 5.3): sixty-five, tall, stooped from doorways, with the legs of a mountain goat. A
// white uniform jacket with one button wrong, a blue cap, round spectacles that catch the light and hide his eyes, elastic bands on his sleeves, slippers so as
// not to scratch the brass, his keys, a yellow duster. He fights with the winding crank: an iron handle taller than he is with a brass socket on one end.
// The brush is tools/area5looks/kit.js. Every name starts with kpr.
//
// Pose words (pixels from the floor under him, x+ toward the party; angles in degrees, 0 at the party, -90 up):
//   hx hy  his hips     cx cy cl  the middle of his chest, and its lean     ff ffu fb fbu  the feet and how far each is lifted (fbt: up on its toes)
//   nx ny tip  his head off his collar, and its nod     rx ry lx ly  the near and the far hand     er el  which way the elbows bend
//   wa wk  the crank: which way its brass end points, and how far along it the near hand is (0: where he leans on it)     cs  which side the handle sticks out
//   dst  the duster in his far hand     wind  how far the cloth is blown back     swing  1: the blow's own shapes

const KPR = {
  white: a5R(['#1e2844', '#3e4e74', '#7284aa', '#a8b8d2', '#dce4f0', '#fffdf4']), whiteF: a5R(['#161e36', '#2c3a5c', '#4c5e84', '#7686a8', '#a4b2cc']), navy: a5R(['#060814', '#0e1428', '#1a2444', '#2c3c68', '#4c649c', '#90acdc']), navyF: a5R(['#04060e', '#0a0e1e', '#121a32', '#1e2a4c', '#30406c']),
  cap: a5R(['#0a1230', '#162658', '#264488', '#3c6cc0', '#74a4ec', '#d4e8ff']), skin: a5R(['#4c2824', '#8c5444', '#c48468', '#e8b490', '#ffdcb8']), hair: a5R(['#3c4460', '#7480a0', '#b4c0d8', '#ecf0f8', '#ffffff']),
  iron: a5R(['#080a12', '#181c2c', '#30384e', '#54607c', '#94a4c0', '#e8f0fc']), brass: a5R(['#341a04', '#74440c', '#b8801c', '#f0bc3c', '#ffeca4', '#ffffff']), wood: a5R(['#200c08', '#4c2010', '#803c1c', '#b86c34', '#ecac64']),
  slip: a5R(['#2c0610', '#641420', '#a82834', '#e0504c', '#ffa07c']), fleece: a5R(['#5c5048', '#a4907c', '#dccab0', '#fff4e0']), dust: a5R(['#5c3808', '#a8700c', '#e8ac24', '#ffdc64', '#fff8c0']), band: a5R(['#0c0a12', '#241c28', '#48303c', '#80505c']),
};
const KPR_POSES = {
  idle: { hx: -6, hy: -52, cx: 1, cy: -70, cl: 19, ff: 11, ffu: 0, fb: -11, fbu: 0, fbt: 0, nx: 4, ny: -7, tip: 4, rx: 35, ry: -69, lx: 35, ly: -50, er: 1, el: 1, wa: 87, wk: -11, cs: -1, dst: 1, wind: 0.4, swing: 0, tm: 0 },
  crank: { hx: 9, hy: -45, cx: 15, cy: -64, cl: 6, ff: 33, ffu: 0, fb: -17, fbu: 0, fbt: 7, nx: 1, ny: -9.5, tip: -10, rx: 42, ry: -76, lx: 50.6, ly: -87.8, er: 1, el: 1, wa: -54, wk: -34, cs: 1, dst: 0, wind: 1.4, swing: 1, tm: 2 },
};
const KPR_FACE = a5Pal({ h: '#3c4460', H: '#7480a0', J: '#b4c0d8', N: '#ffffff', a: '#5c3028', s: '#a86850', S: '#dca080', T: '#ffd4ac', b: '#cc7c64', q: '#f0a88c' });
const KPR_ROWS = [
  '..HJJhasSSSSSSSs....',
  '.HJNJhasSSSSSSSSs...',
  '.HJNJhaSJNNNJSJNNN..',
  '.HJJNhaSSJJJSSSJJS..',
  '.hJNJhasSSSSSSSSSS..',
  '.hHJNJaaSSSSSSSTSSs.',
  '.hHJNJasSSSSSSSTTSSs',
  '..hJNNJasSSSSSSTTTSS',
  '..hHJNJasbqSSSbbTTTs',
  '...hJNJasSSJNNJbbbs.',
  '...hHJJasJNNNNNNNNJ.',
  '....hhasJNNNNNNNNNNJ',
  '.....aasJNNJJhJJNNNJ',
  '.....aasJJhssSSshJJh',
  '......aasSSSSSSSs...',
  '.......aassSSSSs....',
  '.........aasss......'];

function kprRig(p) {
  const C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, H: { x: p.hx, y: p.hy } }, L = (hx, f, u) => a5Ik([p.hx + hx, p.hy], [f, -4 - u], 25, 25.4, -1); [G.kF, G.aF] = L(2, p.ff, p.ffu); [G.kB, G.aB] = L(-2, p.fb, p.fbu + p.fbt);
  G.sR = C(-6.5, -9); G.sL = C(8, -9); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], 18.5, 18, p.er); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], 17.5, 17, p.el); G.n = C(2, -14); G.hd = { x: G.n.x + p.nx, y: G.n.y + p.ny }; G.w = castAt(G.hR, p.wa); G.K = k => k - p.wk; return G;
}
// the crank. Its shaft from the bend at one end to the brass socket at the other; past the bend an arm, and on the arm a wooden grip that turns
function kprCrank(p, G) {
  const u = G.w, K = G.K, R = KPR, s = p.cs, g = p.wa * D2R, a = K(-45), b = K(46), z = 21 * s;
  a5Mass([['c', u(a - 1, z), u(a - 19, z), 2.7, 3.2]], R.wood, { dir: g, len: 7, wid: 1.2, grain: 0.24, amb: 0.2, seed: 3 }); a5Mass([['c', u(a - 20.5, z), u(a - 21, z), 2.5, 2.3]], R.brass, { grain: 0, amb: 0.2 }); a5Mass([['c', u(a - 1.4, z - 2.4), u(a - 1.4, z + 2.4), 1.4, 1.4]], R.brass, { grain: 0, amb: 0.2 });
  a5Mass([['c', u(a, 0), u(a, z), 3.4, 2.7]], R.iron, { dir: g + 1.57, len: 9, grain: 0.2, amb: 0.12, gain: 0.66, seed: 5 }); a5Mass([['c', u(a, 0), u(b, 0), 2.3, 2.5]], R.iron, { dir: g, len: 13, wid: 1.1, grain: 0.24, amb: 0.12, gain: 0.68, seed: 2, at: u(0) });
  a5Mass([['c', u(a, 0), u(a, 0), 4.7, 4.7]], R.iron, { grain: 0.1, amb: 0.14, gain: 0.66 }); prPart(); prEll(u(a, 0), 1.9, 1.9, R.brass); prPart(); prEll(u(a, z), 2, 2, R.brass);
  // rings turned on the shaft, and the socket: a square mouth in a heavy brass collar
  for (const k of [-32, 26, 30]) a5Mass([['c', u(K(k), -3), u(K(k), 3), 1.25, 1.25]], R.brass, { grain: 0, amb: 0.18 });
  a5Mass([['c', u(b - 1, 0), u(b + 4, 0), 3.4, 4.8], ['c', u(b + 4, 0), u(b + 10, 0), 5.2, 5.0]], R.brass, { dir: g + 1.4, len: 4, grain: 0.1, amb: 0.14, gain: 0.7 }); a5Mass([['c', u(b + 1.4, -4.4), u(b + 1.4, 4.4), 1.2, 1.2]], R.brass, { grain: 0, amb: 0.3 }); a5Mass([['c', u(b + 12.6, -4.6), u(b + 12.6, 4.6), 1.9, 1.9]], R.brass, { grain: 0, amb: 0.24 }); a5Ln([u(b + 13.8, -2.4), u(b + 13.8, 2.4)], R.brass.t[0], false); a5Ln([u(b + 5, 1.8), u(b + 11, 1.8)], R.brass.t[1], false);
}
const kprSleeve = (s, e, h, M, r, o = {}) => {
  a5Mass([['c', s, e, r, r * 0.92], ['c', e, clbMix(e, h, 0.76), r * 0.92, r * 0.72]], M, { dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.12, at: s, seed: o.seed || 3, amb: o.amb ?? 0.14, folds: [{ p: [clbOff(clbMix(s, e, 0.84), -r, 0), clbOff(e, r * 0.7, 1)], w: 2.8, d: 0.24, sp: false }, { p: [clbOff(clbMix(e, h, 0.34), -r, -1), clbOff(clbMix(e, h, 0.44), r * 0.5, 1)], w: 2.4, d: 0.2, sp: false }] });
  { const g = Math.atan2(e.y - s.y, e.x - s.x) / D2R, u = castAt(clbMix(s, e, 0.42), g); for (const [k, c] of [[-0.6, KPR.slip.t[1]], [0.3, KPR.slip.t[2]]]) a5Ln([u(k, -r * 0.9), u(k + 0.8, 0), u(k, r * 0.9)], c, false); }          // (the elastic band)
  const u = castAt(clbMix(e, h, 0.72), Math.atan2(h.y - e.y, h.x - e.x) / D2R), w = r * 0.78; a5Mass([['c', u(0, -w), u(0, w), 2.1, 2.1]], M, { grain: 0, amb: 0.26 }); a5Ln([u(2, -w), u(2, w)], KPR.cap.t[2], false); prDot(u(-0.4, 0), KPR.brass.t[4]);
};
const kprSlipper = (a, far, up, s = 1.16) => { const f = clbFrame({ x: a.x, y: a.y }, up * 6), R = KPR; a5Mass([['c', f(-2.6 * s, 2), f(0, 1.6), 2.5 * s, 2.6 * s], ['c', f(0, 1.6), f(8 * s, 2.2), 2.7 * s, 2.2 * s]], R.slip, { grain: 0.12, dir: 0.3, len: 4, amb: far ? 0.12 : 0.22 }); a5Mass([['c', f(-2.8 * s, -0.8), f(3 * s, -0.6), 1.4, 1.5]], R.fleece, { grain: 0.4, len: 2, wid: 1, amb: far ? 0.16 : 0.3 }); a5Mass([['c', f(-4 * s, 4), f(9 * s, 4), 0.8, 0.8]], R.fleece, { grain: 0, soft: 0, amb: 0.02 }); };
function kprCap(p, G) {
  const f = clbFrame({ x: G.hd.x, y: G.hd.y }, p.tip - 5), R = KPR;
  a5Mass([['p', a5Sp([f(-11, -8), f(-14.4, -12.4), f(-11, -17), f(-1, -19), f(8, -18.2), f(13.6, -14.4), f(11.6, -8.4)], 6), 6, 0.85]], R.cap, { dir: 0.3, len: 9, wid: 1.8, grain: 0.16, amb: 0.14, at: f(0, 0), folds: [{ p: [f(-12, -12), f(-2, -12.4), f(9, -12.6)], w: 3.4, d: 0.22, end: 0.2 }, { p: [f(-3, -18), f(-7, -13)], w: 3, d: 0.18 }] }); a5Ln([f(-13, -13.6), f(-9, -16.6), f(0, -18), f(8, -17.2)], R.cap.t[4]);
  a5Mass([['p', a5Sp([f(-11.6, -10), f(0, -10.8), f(12, -10), f(12, -5.6), f(0, -6.4), f(-11.4, -5.4)], 5), 3, 0.7]], R.navy, { grain: 0.06, amb: 0.1 }); a5Ln([f(-11, -6.4), f(0, -7.2), f(11.4, -6.4)], R.brass.t[3]);
  a5Mass([['p', a5Sp([f(3, -7), f(12, -7), f(20, -3.4), f(21, -1.4), f(12, -3), f(3, -4)], 5), 2, 0.6]], R.navy, { grain: 0, amb: 0.1, gain: 0.8 }); a5Ln([f(8, -5.8), f(14, -5), f(19, -2.6)], R.navy.t[5]);
  { const q = f(6.4, -10.6); a5Mass([['c', clbOff(q, 0, -1), clbOff(q, 0, 1.2), 2.6, 2.2]], R.brass, { grain: 0, amb: 0.24 }); prDot(clbOff(q, 0, -0.4), R.brass.t[5]); prDot(clbOff(q, 0, 1), R.brass.t[1]); prDot(clbOff(q, -1, 1), R.brass.t[1]); }
}
// two round lenses with the lamp in them
function kprSpecs(p, G) { const f = clbFrame({ x: G.hd.x, y: G.hd.y }, Math.round(p.tip / 6) * 6), B = KPR.brass.t, C = ['#7cc4e4', '#c8f0fc', '#ffffff', '#fff0bc'].map(PK), hot = p.swing; for (const [x, r] of [[0.6, 3.1], [7.4, 2.7]]) { const c = f(x, 0.2); prPart(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d > r + 0.75) continue; prDot({ x: c.x + i, y: c.y + j }, d > r - 0.25 ? B[i + j > 1 ? 1 : 0] : hot ? C[d < 1.3 ? 2 : 3] : i - j > 1.6 ? C[3] : i - j > -1.2 ? C[2] : i - j > -2.6 ? C[1] : C[0]); } } prPart(); const a = f(3.6, -0.4); prDot(a, B[1]); prLine(f(-3, -0.4), f(-8.4, -1.4), B[1]); }
function kprPaint(p) {
  const G = kprRig(p), R = KPR, C = G.C, W = p.wind, h = (x, y) => ({ x: G.H.x + x, y: G.H.y + y }), pt = (q, c) => [q.x, q.y, c]; prBegin(p.swing ? -84 : -56, p.swing ? -186 : -140, p.swing ? 136 : 80, 24); if (p.swing) kprSwing(p, G);
  // the back of the jacket, the far arm, his legs
  kprSleeve(G.sL, G.eL, G.hL, R.whiteF, 5, { amb: 0.12 });
  for (const [hx, k, a, far, up] of [[2, G.kF, G.aF, 1, 0], [-2, G.kB, G.aB, 0, p.fbt]]) { kprSlipper(a, far, up); a5Limb(h(hx, -1), k, a, 5.8, 4.3, 3.1, far ? R.navyF : R.navy, { amb: far ? 0.1 : 0.14, seed: far ? 2 : 6, len: 14, folds: [{ p: [h(hx + 2, 4), clbOff(clbMix(h(hx, 0), k, 0.7), 1.5, 0), clbOff(k, 2, 2)], w: 2.8, d: 0.22 }, { p: [clbOff(k, -4, 1), clbOff(k, 2, 0)], w: 2.6, d: 0.24, sp: false }, { p: [clbOff(k, 1, 4), clbOff(clbMix(k, a, 0.7), 0.6, 0), clbOff(a, 1, -2)], w: 2.4, d: 0.2 }] }); const u = castAt(a, Math.atan2(a.y - k.y, a.x - k.x) / D2R); a5Mass([['c', u(-3.4, -3.2), u(-3.4, 3.4), 1.6, 1.6]], far ? R.navyF : R.navy, { grain: 0, amb: 0.2 }); }
  // the jacket: white, buttoned one hole out, so that one side of it hangs lower
  const hemB = h(-11 - 5 * W, 18 - 3 * W), hemF = h(10.4, 9.5);
  a5Mass([['p', a5Sp([C(-1, -15), C(-9, -12), C(-13, -3), C(-11.6, 7), pt(h(-9.4, -3)), pt(h(-11.4 - 3 * W, 6 - W)), pt(hemB, 1), pt(h(0, 16.6)), pt(h(5.4, 15), 1), pt(h(5.8, 10), 1), pt(hemF, 1), pt(h(10, -2)), C(12, 8), C(14, -1), C(12, -9), C(7, -14)], 6), 9, 0.86]], R.white, {
    dir: (x, y) => (y > G.H.y - 3 ? 1.9 : 1.75), len: 12, wid: 2.0, grain: 0.12, amb: 0.2, gain: 0.6, at: G.H, seed: 4,
    folds: [{ p: [C(-12, 3), C(-4, 9), C(6, 8)], w: 4, d: 0.26 }, { p: [C(-10, 9), C(-2, 13), h(6, -4)], w: 3.4, d: 0.24 }, { p: [h(-6, 0), h(-8 - 2 * W, 6), h(-8 - 4 * W, 12)], w: 3.6, d: 0.3, end: 0.2 }, { p: [h(0, 0), h(-1 - W, 11)], w: 3, d: 0.24, end: 0.3 }, { p: [C(8.4, 1), C(1, -3), C(-5, -9)], w: 3, d: 0.26 }, { p: [C(8.6, 4), C(3, 2)], w: 2.4, d: 0.2 }] });
  // the front edge, its brass buttons, and the one that is in the wrong hole
  a5Ln([C(8, -13), C(9.4, -6), C(8.6, 2), C(7.4, 9), h(5.2, 0), h(5.2, 14)], R.white.t[1]); a5Ln([h(-10 - 4.4 * W, 16 - 2.8 * W), h(0, 15), h(4.8, 13.8)], R.cap.t[2]); a5Ln([h(6.2, 9), h(9.6, 8.2)], R.cap.t[2]);
  [[7, -10], [7.6, -4.6], [5.0, 1.2], [6.4, 6.6]].forEach(([x, y], i) => { const q = C(x, y); prPart(); prEll(q, 1.35, 1.35, R.brass); if (i === 2) { prLine(clbOff(q, 1.6, -0.4), clbOff(q, 4, -1.4), R.white.t[0]); } }); { const q = h(3.4, 4.4); prPart(); prEll(q, 1.35, 1.35, R.brass); a5Ln([C(10.4, 0), C(12, 0.4)], R.white.t[0], false); }
  // the belt, the keys on their ring, a watch chain across him
  { const b = [h(-10, -2.6), h(-1, -0.6), h(9.4, -2.6)]; for (let i = 0; i < 2; i++) a5Mass([['c', b[i], b[i + 1], 1.9, 1.9]], R.band, { grain: 0.1, amb: 0.16 }); const q = h(5.6, -1.8); prPart(); prEll(q, 2.3, 1.9, R.brass); prDot(q, R.band.t[0]);
    const k = h(-6.4 - W, 3); prPart(); for (let i = 0; i < 16; i++) { const g = i / 16 * TAU; prDot({ x: k.x + Math.cos(g) * 3.1, y: k.y + Math.sin(g) * 3.1 }, R.brass.t[Math.cos(g) > 0 ? 4 : 2]); } for (const [a, l, M] of [[74, 8, R.brass], [98, 10, R.iron], [124, 8, R.brass]]) { const u = castAt({ x: k.x, y: k.y + 2.4 }, a + 14 * W); prPart(); prCap(u(0), u(l), 0.85, 0.75, M); prPart(); prCap(u(l - 1, 0), u(l - 1, 2.2), 0.8, 0.8, M); } }
  // his collar, his face, the spectacles, the cap
  const N = G.n; a5Mass([['p', a5Sp([clbOff(N, -7, 5), clbOff(N, -8.4, -3), clbOff(N, -1, -4), clbOff(N, 8, -2), clbOff(N, 9, 4), clbOff(N, 2, 6)], 5), 3.6, 0.8]], R.white, { grain: 0.08, amb: 0.2, dir: 0.2 }); a5Ln([clbOff(N, -7.6, -2), clbOff(N, 0, -1.4), clbOff(N, 7, -0.4)], R.cap.t[2]);
  a5Map(KPR_ROWS, KPR_FACE, G.hd.x, G.hd.y, 9, 5, p.tip); kprSpecs(p, G); kprCap(p, G);
  // the crank, and his hands on it: one leaning, one polishing
  a5Palm(G.hR, p.wa, R.skin, 0.96, p.swing ? 1 : -1); a5Palm(G.hL, p.wa, R.skin, 0.92, p.swing ? 1 : -1); kprCrank(p, G);
  if (p.dst) { const q = G.hL, D = R.dust; a5Mass([['p', a5Sp([clbOff(q, -5, -4), clbOff(q, 1, -6), clbOff(q, 6, -3), clbOff(q, 6.4, 4), pt(clbOff(q, 9, 13), 1), clbOff(q, 3, 10), pt(clbOff(q, -1, 16), 1), clbOff(q, -4, 8), clbOff(q, -6, 2)], 5), 4, 0.8]], D, { dir: 1.5, len: 6, grain: 0.2, amb: 0.16, folds: [{ p: [clbOff(q, 4, 0), clbOff(q, 4, 9)], w: 3, d: 0.3 }, { p: [clbOff(q, -2, 0), clbOff(q, -1, 12)], w: 3, d: 0.26 }] }); a5Grip(clbOff(q, -0.6, -1), p.wa, R.skin, 0.9, -1, 0); } else a5Grip(G.hL, p.wa, R.skin, 0.92, 1, 1);
  a5Grip(G.hR, p.wa, R.skin, 0.98, p.swing ? 1 : -1, 1); kprSleeve(G.sR, G.eR, G.hR, R.white, 5.6, { seed: 8, amb: 0.36 }); return G;
}
// Crank: it has come up off the floor, under your chin. A hook of lamp-coloured light with the marks of a clock along it, one click each
function kprSwing(p, G) {
  const e = G.w(G.K(57)), T = ['#ffffff', '#fff4c4', '#ffcc54', '#e08820', '#7c3c10'], C = T.map(PK), P = a5Sp([[-46, -16], [-14, 1], [26, 6], [66, -8], [93, -44], [100, -88], [94, -126], [e.x, e.y - 1]], 26, true), n = P.length - 1;
  for (let i = 0; i <= n; i++) for (let f = 0; f < 1; f += 0.34) { const a = P[i], b = P[Math.min(n, i + 1)], c = P[Math.max(0, i - 1)], L = Math.hypot(b.x - c.x, b.y - c.y) || 1, nx = (b.y - c.y) / L, ny = -(b.x - c.x) / L, u = (i + f) / n, x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), w = 19 * Math.pow(Math.sin(Math.PI * clamp(Math.pow(u, 1.25) * 0.86 + 0.02, 0, 1)), 0.9); for (let k = 0; k <= w; k += 0.6) { const z = k / Math.max(1, w), st = hash2(Math.floor(k * 0.7), 1, 6); if (z > 0.45 && u < 0.2 + 0.6 * st) continue; if (u < 0.42 && st > 0.25 + u * 1.9) continue; a5Sm(x + nx * k, y + ny * k, C[clamp(Math.floor(z * 3.1 + (1 - u) * 1.1 + (st - 0.5) * 0.7), 0, 4)]); } }
  for (let i = 0; i < 13; i++) { const q = Math.round(n * (0.2 + 0.76 * i / 12)), a = P[q], b = P[Math.min(n, q + 2)], c = P[Math.max(0, q - 2)], L = Math.hypot(b.x - c.x, b.y - c.y) || 1, nx = -(b.y - c.y) / L, ny = (b.x - c.x) / L, big = i % 3 === 0; for (let k = 4; k < (big ? 14 : 9); k += 0.7) for (let s = big ? -1 : 0; s <= (big ? 1 : 0); s++) a5Sm(a.x + nx * k + ny * s * -1, a.y + ny * k + nx * s, C[k < 7 ? 1 : big ? 2 : 3]); }
}
A5.keeper = { name: 'The Keeper', line: 'Act 3. Sixty-five, stooped, in his slippers.', move: 'Crank', poses: KPR_POSES, hit: 'crank', draw(p, st) { kprPaint(p); a5Light(); sprKeep(st, true, null); return st; } };
