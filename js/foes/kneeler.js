'use strict';
// THE KNEELING ONE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with knl.
// The approved drawing is tools/area6looks/kneeler.js; this is that one with its numbers turned into pose numbers. There are two of them to paint: her (knlPaint), and the one in the water (knlMirPaint).
// They're never doing the same thing. While she's on her knees that one's standing with its sword out. When she stands up, it's the one kneeling. So one look at the water says whether she'll answer.
const KNL = {
  rb: a5R(['#14161f', '#2c303e', '#4c5262', '#767e8e', '#a8b0bc', '#dce2e8']), rbF: a5R(['#0e1018', '#1e212c', '#343a48', '#525a6a', '#7c8494']), in: a5R(['#20232e', '#4c5160', '#8c929e', '#c8ccd2', '#f4f6f8']), hair: a5R(['#1a1c26', '#383c4a', '#60667a', '#949cae', '#d0d8e4']), skin: a5R(['#3c3e4c', '#767a88', '#b0b4be', '#dcdee2', '#ffffff']),
  sc: a5R(['#05060c', '#10121c', '#22263a', '#444a62', '#8c94ac']), red: a5R(['#3c0410', '#80101c', '#c8242c', '#f45c50', '#ffa890']), gd: a5R(['#24262e', '#5c606c', '#a0a4b0', '#e8ecf4', '#ffffff']), bl: a5R(['#a0b0cc', '#e4eefc', '#ffffff', '#ffffff']),
  face: a5Pal({ a: '#3c4050', s: '#8c909c', S: '#c4c8d0', T: '#eef0f4', b: '#5c6272', k: '#1c1e28', i: '#e4f0ff', w: '#ffffff', q: '#b4b0b8' }),
};
const KNL_RIG = { sw: 9.6, sy: -11, ua: 19, fa: 18.4, th: 25, ca: 24, hw: 3, nk: -15, hd: -9 };
// kn: 1 on her knees, 0 standing. sa: how the sword lies (it goes back from her far hand). out: how much of an inch of it is showing. ha: how the near hand's turned (-9: round the hilt). eye: 1 open. sw cu: her hair and hem, swung
const KNL_B = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, kn: 1, hx: -8, hy: -16, cx: -5, cy: -43, cl: 3, ff: 10, ffu: 0, fb: -10, fbu: 0, tip: 10, rx: 17, ry: -24, lx: 13, ly: -31, er: 1, el: 1, ha: 40, sa: -9, out: 0, eye: 0, sw: 0, cu: 0, ht: 0, shk: 0 }, KNL_POSES = { idle: Object.assign({}, KNL_B) };
{
  const W = (n, o, b) => (KNL_POSES[n] = Object.assign({}, b ? KNL_POSES[b] : KNL_B, o)), H = { rx: 23, ry: -36, ha: -9 };
  W('guard', Object.assign({ cx: -8, cl: -4, tip: 4, out: 0.5 }, H, { rx: 21, ry: -37 })); W('hurt', { hx: -9, cx: -14, cy: -41, cl: -16, tip: -22, rx: 12, ry: -34, lx: 6, ly: -34, sa: -20 }); W('daze', { hx: -9, hy: -15, cx: 0, cy: -39, cl: 24, tip: 34, rx: 26, ry: -9, ha: 80, lx: 16, ly: -20, sa: 14 });
  // a breath. That's all she does with her turn
  W('kA', { cy: -41.5, cl: 7, tip: 18, ry: -23 });
  // the hand's on the hilt, the thumb goes, and it clicks shut
  W('aA', Object.assign({ cx: -6, cl: 1, tip: 14 }, H)); W('aB', { cx: -7, cl: -1, tip: 4, out: 1, lx: 11 }, 'aA'); W('aC', { cx: -5, cl: 4, tip: 12, out: 0, rx: 22, lx: 13 }, 'aA'); W('aD', { cx: -5, cl: 2, tip: 10, out: 1, lx: 11.6 }, 'aA');
  // up: she leans over her knees, and they straighten
  W('rA', { kn: 0.72, hx: -6, hy: -25, cx: 3, cy: -50, cl: 18, tip: 18, ff: 14, fb: -12, rx: 24, ry: -30, ha: 60, lx: 17, ly: -38 }); W('rB', { kn: 0.24, hx: -3, hy: -41, cx: 5, cy: -67, cl: 13, tip: 12, ff: 12, fb: -12, rx: 19, ry: -40, ha: 70, lx: 17, ly: -50 });
  W('sA', { kn: 0, hx: -2, hy: -50, cx: 0, cy: -77.5, cl: 2, tip: 9, rx: 11, ry: -45, ha: 84, lx: 13.5, ly: -58 });
  // she goes down a little into it, the hand's on the hilt, and her eyes open
  W('sB', { hx: -6, hy: -45, cx: 2, cy: -71, cl: 10, tip: 7, ff: 23, fb: -19, rx: 27, ry: -61, ha: -9, lx: 16, ly: -57 }, 'sA'); W('sC', { cx: 1, cl: 8, tip: 2, out: 1, lx: 14.4, eye: 1 }, 'sB'); W('sD', { hx: -5, hy: -46, cx: 0, cy: -72.5, cl: 5, tip: 0, eye: 1, out: 1, lx: 14, rx: 26.4, ry: -61.6 }, 'sB');
  W('kD', Object.assign({ cx: -4, cl: 5, tip: 12, out: 0.55, lx: 12 }, H)); W('kE', Object.assign({ cx: -5, cl: 3, tip: 13, out: 0 }, H, { rx: 22 }));
  // walking: all of it that shows is the hem
  W('wA', { ff: 19, fb: -13, cl: 4, hy: -49, cy: -76.5 }, 'sA'); W('wB', { ff: 10, fb: -23, cl: 3, hy: -51, cy: -78.5 }, 'sA');
  // going: her head comes down, and she goes with it
  W('fA', { cy: -42, cl: 8, tip: 22, rx: 20, ry: -22 }); W('fB', { hx: -10, hy: -14, cx: 5, cy: -33, cl: 48, tip: 40, rx: 34, ry: -6, ha: 20, lx: 25, ly: -8, sa: 4 });
  for (const n in KNL_POSES) { const p = KNL_POSES[n]; for (const c of ['wk', 'wg', 'hid', 'roll']) if (p[c] == null) p[c] = 0; if (p.piv == null) p.piv = 30; }
}
// two outlines with as many corners as each other: k of the way from B to A. A corner is a point, or [x, y, 1] for a sharp one
const knlMix = (A, B, k) => A.map((a, i) => { const p = a5P(a), q = a5P(B[i]), x = lerp(q.x, p.x, k), y = lerp(q.y, p.y, k); return [x, y, p.c || q.c ? 1 : 0]; });
function knlPaint(p) {
  prBegin(-86, -112, 56, 8); const G = a5eRig(p, KNL_RIG), R = KNL, { C, h, hd } = G, k = clamp(p.kn, 0, 1), sw = clamp(p.sw || 0, -14, 14), cu = clamp(p.cu || 0, -12, 12), T = p.ht || 0, H = (x, y, u = 0) => ({ x: hd.x + x - sw * u + 1.4 * u * Math.sin(T * 0.9 - u * 3), y: Math.min(1, hd.y + y - cu * u * 0.6) }), wv = 1.2 * Math.sin(T * 0.7);
  // hair: straight down her back, and while she's kneeling the ends of it lie on the water
  a5Mass([['p', a5Sp(knlMix([H(-3, -9), H(-10, -4), H(-14, 14, 0.1), H(-20, 38, 0.3), H(-30, 60, 0.6), [H(-56, 68).x - sw * 0.6 + wv, -1, 1], [H(-30, 68).x - sw * 0.4, 0, 1], H(-14, 60, 0.4), H(-6, 34, 0.2), H(-2, 10)], [H(-3, -9), H(-10, -4), H(-13, 12, 0.12), H(-15, 34, 0.4), H(-17, 56, 0.75), H(-20, 79, 1.1), H(-12, 77, 1), H(-10, 56, 0.7), H(-6, 32, 0.34), H(-2, 10)], k), 6), 6, 0.7]], R.hair, { dir: 1.75, len: 16, wid: 1.05, grain: 0.42, amb: 0.1, folds: [{ p: [H(-6, 0), H(-12, 30, 0.3), H(-26 + 11 * (1 - k), 62, 0.7)], w: 3, d: 0.3 }] });
  // the sword, along her far side
  const sg = { x: G.hL.x + 1, y: G.hL.y - 3 }, sb = castAt(sg, 180 + p.sa); a5Mass([['p', [sb(0, -2.4), sb(66, -2), sb(70, 0), sb(66, 2), sb(0, 2.4)], 2.4, 0.8]], R.sc, { grain: 0.1, amb: 0.14, dir: 3 }); prPart(); prNoRim(); for (const [a, b] of [[8, -2.4], [11, 2.4], [14, -2.4], [17, 2.4]]) prLine(sb(a, b), sb(a + 2, -b), R.red.t[2]);
  a5eSleeve(G.sL, G.eL, G.hL, 5, R.rbF, { k: 0.8 });
  // what she's wearing: folded under her and out across the water, or straight down into it
  const z = -sw * 0.4; a5Mass([['p', a5Sp(knlMix([h(-9, -4), h(-17, 2), h(-28, 8), [-50 + wv, -2, 1], [-44, 1, 1], [32, 1, 1], [36, -2, 1], h(38, 8), h(26, -1), h(10, -7)], [h(-9, -4), h(-13, 12), h(-16 + z * 0.5, 30), [p.fb - 15 + z + wv, -2, 1], [p.fb - 10 + z, 1, 1], [p.ff + 9 + z * 0.4, 1, 1], [p.ff + 13 + z * 0.4, -2, 1], h(15 + (p.ff - 10) * 0.6, 28), h(11 + (p.ff - 10) * 0.25, 10), h(9, -5)], k), 6), 9, 0.85]], R.rb, { dir: lerp(1.5, 0.25, k), len: 13, wid: 1.9, grain: 0.16, amb: 0.12, folds: [{ p: knlMix([h(-6, 0), h(8, 2), h(34, 10)], [h(3, -2), h(7, 18), [p.ff + 3 + z * 0.4, -2]], k), w: 4, d: 0.34 }, { p: knlMix([h(-8, 4), h(6, 9), h(26, 14)], [h(-1, 0), h(0, 22), [(p.ff + p.fb) / 2 + 1, -2]], k), w: 3.4, d: 0.28 }, { p: knlMix([h(-12, 3), h(-22, 9), h(-38, 14)], [h(-6, 0), h(-10, 22), [p.fb - 6 + z, -2]], k), w: 3.4, d: 0.3 }, { p: knlMix([h(-9, 7), h(-11, 11), h(-14, 14)], [h(4, 12), h(9, 26), [p.ff - 4, -2]], k), w: 3, d: 0.24 }] });
  a5Mass([['p', a5Sp([C(-2, -15), C(-10, -11), C(-10, 0), C(-8, 12), h(-10, 0), h(8, -1), C(8, 11), C(10, 0), C(8.4, -11), C(3, -15)], 6), 9, 0.9]], R.rb, { dir: 1.3, len: 12, wid: 1.9, grain: 0.14, amb: 0.12, folds: [{ p: [C(4, -14), C(0, -2), C(-5, 14)], w: 3.4, d: 0.38 }, { p: [C(8, -6), C(3, 4), C(-1, 14)], w: 2.6, d: 0.24 }] }); a5Mass([['p', [C(4.4, -15), C(8, -10), C(3, 1), C(0.4, -4)], 2, 0.7]], R.in, { grain: 0.08, amb: 0.24 });
  a5Mass([['c', h(-9, -4), h(8.4, -5), 3.6, 3.6]], R.rbF, { grain: 0.16, amb: 0.06, dir: 0 }); prLine(h(-9, -4), h(9, -5), R.red.t[2], true); prLine(h(-9, -3), h(9, -4), R.red.t[1], true);
  // the hilt, and what there is of the blade
  { const o = 5.4 * clamp(p.out, 0, 1), u = castAt(sg, p.sa); if (o > 0.6) { prPart(); prNoRim(); for (let i = 0; i < o; i++) for (let w = -1; w <= 1; w++) prDot(u(i, w), PK('#ffffff')); } a5Palm(G.hL, 82, R.skin, 0.9); a5Grip(G.hL, 82, R.skin, 0.9); prPart(); prCap(u(o + 0.4, -3), u(o + 0.4, 3), 1.2, 1.2, R.gd); a5Mass([['c', u(o + 1.6), u(o + 18.6), 2, 1.8]], R.sc, { grain: 0, amb: 0.14 }); for (let i = 2.6; i < 18.6; i += 3) prLine(u(o + i, -2), u(o + i + 1.6, 2), R.gd.t[1], true); prPart(); prCap(u(o + 19.2, -1.4), u(o + 19.2, 1.4), 1.2, 1.2, R.gd); }
  const tn = Math.round(p.tip / 6) * 6; a5Mass([['c', G.n, clbOff(hd, -0.4, 4), 3, 2.8]], R.skin, { grain: 0, amb: 0 }); a5Mass([['c', H(-3.4, -2.4), H(0, -4.4), 7.4, 7]], R.hair, { dir: 1.8, len: 9, wid: 1.05, grain: 0.3, amb: 0.14 }); a5eFace(hd, R.face, p.eye > 0.5 ? 'open' : 'shut', tn);
  const nd = clamp(p.tip - 10, -20, 34) * 0.1; a5Mass([...a5Lock([H(1, -9.6), H(6, -9.6), H(9 + nd * 0.3, -4), H(8 + nd * 0.6, 5, 0.06), H(9 + nd, 15, 0.14)], 2.6, 0.5), ...a5Lock([H(-1, -9.6), H(-6, -5), H(-7.4, 4), H(-5, 18, 0.12), H(-9, 34, 0.3)], 3.4, 0.6)], R.hair, { dir: 1.5, len: 12, wid: 1.05, grain: 0.36, amb: 0.2 });
  // the near arm: a long sleeve, hanging
  const w = G.hR, zz = -sw * 0.3; a5Mass([['p', a5Sp([clbOff(G.sR, -4, -3), clbOff(G.sR, 5, -2), clbMix(G.eR, w, 0.7), clbOff(w, -4, 6), [w.x - 6 + zz, Math.min(-1, w.y + 22), 1], [w.x - 16 + zz, Math.min(-2, w.y + 21), 1], clbOff(G.eR, -7, 5)], 6), 6, 0.85]], R.rb, { dir: 1.2, len: 12, wid: 1.8, grain: 0.16, amb: 0.18, folds: [{ p: [clbOff(G.sR, 2, 2), G.eR, clbOff(w, -10 + zz, 18)], w: 3, d: 0.34 }, { p: [clbMix(G.eR, w, 0.5), clbOff(w, -7 + zz, 16)], w: 2.4, d: 0.24 }] }); a5Palm(w, p.ha, R.skin, 0.95); a5Grip(w, p.ha, R.skin, 0.95);
}

// ---------------------------------------------------------------- the one in the water. ba: which way its sword points, hb: how far its hair and hem are blown back
const KNL_MB = { hx: -2, hy: -50, cx: 0, cy: -77, cl: 1, ff: 9, fb: -10, tip: 4, rx: 13, ry: -46, lx: -9, ly: -50, er: 1, el: -1, ba: 38, hb: 0, eye: 0 }, KNL_MP = { m0: KNL_MB };
{
  const W = (n, o, b) => (KNL_MP[n] = Object.assign({}, KNL_MP[b || 'm0'], o));
  W('m1', { hx: -9, hy: -42, cx: -9, cy: -68, cl: -4, ff: 24, fb: -26, tip: 2, rx: -24, ry: -50, lx: 16, ly: -60, ba: 158, hb: 0.12, eye: 1 }); W('m1x', { hx: -12, hy: -39, cx: -13, cy: -65, cl: -8, rx: -30, ry: -49, ba: 172, hb: 0 }, 'm1');
  W('m2', { hx: 2, hy: -34, cx: 13, cy: -56, cl: 26, ff: 38, fb: -34, tip: -14, rx: 48, ry: -54, lx: -14, ly: -66, ba: 7, hb: 1, eye: 1 }); W('m3', { cx: 14, cy: -57, cl: 22, rx: 40, ry: -78, ba: -42, hb: 0.8 }, 'm2'); W('m4', { hx: -2, hy: -40, cx: 4, cy: -66, cl: 8, ff: 30, fb: -26, tip: -6, rx: 26, ry: -48, lx: -10, ly: -56, ba: 34, hb: 0.4 }, 'm2');
  // over its head, and down
  W('n1', { hx: -4, hy: -40, cx: -3, cy: -67, cl: -8, ff: 32, fb: -28, tip: -6, rx: -4, ry: -98, lx: 12, ly: -74, ba: 208, hb: 0.5 }, 'm2'); W('n2', { cx: 15, cy: -54, cl: 32, rx: 46, ry: -44, ba: 26, hb: 1, tip: -4 }, 'm2'); W('n3', { cx: 13, cy: -53, cl: 34, rx: 34, ry: -28, ba: 58, hb: 0.8, tip: 6 }, 'n2');
}
const knlMAt = (a, b, k) => { const A = KNL_MP[a], B = KNL_MP[b], o = {}; for (const c in A) o[c] = lerp(A[c], B[c], k); o.er = k < 0.5 ? A.er : B.er; o.el = k < 0.5 ? A.el : B.el; return o; };
function knlMirPaint(p) {
  const G = a5eRig(p, KNL_RIG), R = KNL, { C, h, hd } = G, H = (x, y) => ({ x: hd.x + x, y: hd.y + y }), b = clamp(p.hb, 0, 1);
  for (const [a, x, c, w, i] of [[-6, -28, -10, 4, 0], [-2, -44, 0, 5, 1], [3, -36, 14, 4.4, 2], [7, -24, 24, 3, 3]]) a5Mass(a5Lock(knlMix([H(-5, a * 0.6), H(-16, a - 3), H(x, c - 4), H(x - 16, c + 5)], [H(-5 + i * 0.6, a * 0.6), H(-11 + i * 1.6, 14), H(-13 + i * 2, 34 + i * 3), H(-15 + i * 2.4, 52 + i * 4)], b), w, 0.5), R.hair, { dir: lerp(1.6, 0.2, b), len: 14, wid: 1.05, grain: 0.4, amb: 0.1 });
  a5eSleeve(G.sL, G.eL, G.hL, 5, R.rbF, { k: 0.8 }); a5Hand(G.hL, lerp(110, 200, b), R.skin, 0.9);
  a5Mass([['p', a5Sp(knlMix([h(-6, -8), h(-22, -8), h(-46, -14), [-72, -40, 1], [-62, -26, 1], h(-40, 4), [-50, -6, 1], h(-24, 14), h(-8, 14), h(6, 6)], [h(-7, -8), h(-11, 4), h(-14, 20), [p.fb - 14, -10, 1], [p.fb - 8, -5, 1], [p.fb + 1, -8, 0], [p.fb + 5, -4, 1], h(2, 34), h(6, 20), h(8, 4)], b), 6), 7, 0.8]], R.rb, { dir: lerp(1.5, 0.2, b), len: 13, wid: 1.9, grain: 0.18, amb: 0.1, folds: [{ p: knlMix([h(-6, -2), h(-30, -4), [-66, -34]], [h(-6, -2), h(-9, 18), [p.fb - 8, -8]], b), w: 4, d: 0.34 }, { p: knlMix([h(-6, 6), h(-26, 6), [-48, -10]], [h(-1, 4), h(-3, 22), [p.fb + 1, -8]], b), w: 3, d: 0.28 }] });
  for (const [s, k, a, far] of [[3, G.kF, G.aF, 1], [-3, G.kB, G.aB, 0]]) { a5eTrouser(h(s, 0), k, a, far ? 6.4 : 7, far ? R.rbF : R.rb, { k: 1, r2: 0.6 }); a5Foot(clbOff(a, 0, 0), R.skin, 0.95); }
  a5Mass([['p', a5Sp([C(-2, -15), C(-10, -11), C(-10, 0), C(-7, 12), h(-9, 2), h(8, 2), C(8, 10), C(10, 0), C(8.4, -11), C(3, -15)], 6), 9, 0.9]], R.rb, { dir: 1.3, len: 12, wid: 1.9, grain: 0.14, amb: 0.12, folds: [{ p: [C(4, -14), C(0, -2), C(-5, 14)], w: 3.4, d: 0.38 }] }); a5Mass([['c', h(-9, -4), h(8.4, -5), 3.4, 3.4]], R.rbF, { grain: 0.16, amb: 0.06, dir: 0 }); prLine(h(-9, -4), h(9, -5), R.red.t[2], true);
  a5Mass([['c', G.n, clbOff(hd, -0.4, 4), 3, 2.8]], R.skin, { grain: 0, amb: 0 }); a5Mass([['c', H(-3.4, -2.4), H(0, -4.4), 7.4, 7]], R.hair, { dir: lerp(1.7, 0.6, b), len: 9, wid: 1.05, grain: 0.3, amb: 0.14 }); a5eFace(hd, R.face, p.eye > 0.5 ? 'open' : 'shut', Math.round(p.tip / 6) * 6); a5Mass([...a5Lock(knlMix([H(2, -9.4), H(-4, -11), H(-14, -10), H(-26, -14)], [H(2, -9.4), H(-5, -8), H(-7.4, 4), H(-6, 22)], b), 2.8, 0.5)], R.hair, { dir: 0.1, len: 10, wid: 1.05, grain: 0.36, amb: 0.2 });
  a5eSleeve(G.sR, G.eR, G.hR, 5.4, R.rb, { k: 0.7, m: { amb: 0.18 } }); { const u = castAt(G.hR, p.ba); a5Mass([['c', u(-8), u(8), 1.9, 1.9]], R.sc, { grain: 0, amb: 0.14 }); prPart(); prCap(u(9, -3), u(9, 3), 1.2, 1.2, R.gd); prPart(); prNoRim(); prPoly([u(10, -1.6), u(70, -2.4), u(82, 0.6), u(70, 1.5), u(10, 1.6)], R.bl, 0.4); a5Palm(G.hR, p.ba, R.skin, 0.95); a5Grip(G.hR, p.ba, R.skin, 0.95); }
}
// its pictures: every step of everything it does, painted once each as the fight starts (knlWork, in kneeler-fx.js), upside down, a little bluer the deeper it is, and tinted the color of the water
const KNL_MS = { rest: [['m0', 'm0', 1]], up: [['m0', 'm1', 5]], pull: [['m1', 'm1x', 2]], cut: [['m1x', 'm2', 3]], foll: [['m2', 'm3', 3]], home: [['m3', 'm4', 3], ['m4', 'm0', 4]], over: [['m3', 'n1', 4]], chop: [['n1', 'n2', 3]], low: [['n2', 'n3', 2]], back: [['n3', 'm4', 3], ['m4', 'm0', 4]], sink: [['m1', 'm0', 5]] }, KNL_MIR = { F: {}, q: null, kn: null };
function knlShoot(paint, box, front) {
  prBegin(...box); paint(); a6Light(1, front ? { front: true, sun: '#ffffff', cool: '#6c80c0', dim: 0.16, wash: 0.2 } : { dim: 0.1, wash: 0.12, cool: '#a8b8f0' }); const st = {}; sprKeep(st, true, null, '#ffe8c0'); const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(0, st.h); q.scale(-1, -1); q.drawImage(st.c, 0, 0, st.w, st.h, -st.w, 0, st.w, st.h); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.34; q.fillStyle = '#0c1a3c'; q.fillRect(0, 0, st.w, st.h);
  return { c, w: st.w, h: st.h, ox: -(st.ox + st.w), oy: -(st.oy + st.h) };          // (looking left, as she is. ox, oy: from the point where her feet meet the water, down)
}
const knlFrame = (s, i) => KNL_MIR.F[s + i] || null, knlLen = s => KNL_MS[s].reduce((n, q) => n + q[2], 0);
function knlQueue() { const Q = []; for (const s of ['rest', 'up', 'pull', 'cut', 'foll', 'home', 'over', 'chop', 'low', 'back', 'sink']) { let n = 0; for (const [a, b, m] of KNL_MS[s]) for (let j = 1; j <= m; j++, n++) { const i = n, k = j / m; Q.push(() => { KNL_MIR.F[s + i] = knlShoot(() => knlMirPaint(knlMAt(a, b, k)), [-104, -124, 140, 8], true); }); } } Q.splice(1, 0, () => { KNL_MIR.kn = knlShoot(() => knlPaint(Object.assign({}, KNL_POSES.idle)), [-86, -112, 56, 8], false); }); return Q; }

a6Art('kneeler', 1, KNL_POSES, knlPaint, { piv: 30, hitY: 44, hitX: 0, hz: 24, lit: { dim: 0.1, wash: 0.12, cool: '#a8b8f0' }, smooth: { hold: { tip: 0.6, cl: 0.4 } },
  live(p, q, k) { const s = Math.sin(q * 0.8); p.cy -= 0.6 * s * k; p.cl += 0.5 * s * k; p.ry -= 0.4 * Math.sin(q * 0.8 - 0.5) * k; p.tip += 1.2 * Math.sin(q * 0.8 - 1) * k; },
  state(v, p, t, a) {
    const F = View.F, u = v.u, S = v.knlSw && v.knlSw.F === F ? v.knlSw : (v.knlSw = { F, t, x: v.x, a: 0, b: 0, va: 0, vb: 0, cx: p.cx, cy: p.cy, up: u.knlUp ? 1 : 0 }), dt = clamp(t - S.t, 0, 0.06), D = p.fl > 0.5 ? -1 : 1;
    // when it's nobody's turn of hers, she stands or she kneels
    S.up = clamp(S.up + (u.knlUp && !a && !u.broken && !u.down ? dt * 99 : -dt * 3.4), 0, 1); if (S.up > 0) { const k = smooth(S.up) * clamp(p.kn, 0, 1), Q = KNL_POSES.sA;          // (only as far as she isn't standing already: a hit while she's up is her kneeling one, moved up)
      for (const c of ['kn', 'hx', 'hy', 'cx', 'cy', 'cl', 'tip', 'ff', 'fb', 'rx', 'ry', 'lx', 'ly', 'ha', 'sa']) p[c] += (Q[c] - KNL_B[c]) * k; }
    if (dt > 0) { const vx = clamp((v.x - S.x) / dt * D + (p.cx - S.cx) / dt * 0.6, -300, 300), vy = clamp((p.cy - S.cy) / dt, -300, 300), A = vx * 0.05 + 0.8 * Math.sin(t * 0.7), B = vy * 0.05; S.va += ((A - S.a) * 46 - S.va * 8) * dt; S.vb += ((B - S.b) * 46 - S.vb * 8) * dt; S.a += S.va * dt; S.b += S.vb * dt; S.x = v.x; S.cx = p.cx; S.cy = p.cy; } S.t = t; p.sw = clamp(S.a, -14, 14); p.cu = clamp(S.b, -12, 12); p.ht = Math.round(t * 12) / 12;
    if (p.shk > 0.3) p.rx += Math.sin(t * 84) * 0.8 * p.shk; const H = v.knlHd || (v.knlHd = {}); for (const n of ['eye', 'er', 'el']) { const r = Math.round(p[n] || 0) || (n === 'eye' ? 0 : 1); if (H[n] == null || Math.abs((p[n] || 0) - r) < 0.02 || n === 'eye') H[n] = r; p[n] = H[n]; }
    v.shK = 0.25; if (u.down) v.clipY = v.u.y + 1; const G = a5eRig(p, KNL_RIG); v.knlGd = jgWorld(v, p, castAt({ x: G.hL.x + 1, y: G.hL.y - 3 }, p.sa)(3)); v.knlC = jgWorld(v, p, G.C(0, -4)); v.knlP = p; if (typeof knlEach === 'function') knlEach(v, F, t, a);
  },
  art: { tall: 72, wide: 64, front: 30, mass: 0.9, camTall: 140, face: { x: 0, y: -68 }, hurt: (q, p) => { const H = KNL_POSES.hurt, o = { lean: p.lean - 4 }; for (const k of ['cx', 'cl', 'tip', 'rx', 'lx', 'sa']) if (k in p) o[k] = p[k] + (H[k] - KNL_B[k]) * 1.2; return o; } } });
// how tall she is goes by whether she's standing: her name's over her head either way, and the plates know where she is
if (typeof ART !== 'undefined' && ART.kneeler) for (const [n, a, b] of [['tall', 74, 108], ['camTall', 140, 172], ['tagDown', 0, -34], ['hitY', 44, 62]]) Object.defineProperty(ART.kneeler, n, { configurable: true, enumerable: true, get() { const V = typeof View === 'undefined' ? null : View, v = V && V.F && V.vis && V.vis.find(q => q && q.u && q.u.kind === 'kneeler'), p = v && v.knlP; return p ? lerp(b, a, clamp(p.kn, 0, 1)) : a; } });
