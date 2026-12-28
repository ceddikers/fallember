'use strict';
// TERMINUS, ON THE LAST TRAIN (Iron, round 1): his body, what he does in every attack, how he comes and how he falls (the design: tools/arenalooks/terminus.js). Rules: ar-terminus-moves.js. Trains, rails and the clock: ar-terminus-fx.js, the engine, the half and the big move: ar-terminus-up.js (he's put on the stage at the end of that one). Loads after ar-people.js and before those two. Names start with tml.
// Numbers besides the usual ones: ra which way the rail points (0 forward, -90 up, -150 over his shoulder), rf 1 it's in front of him, bl how hard the wind's in his coat and hair, lp how bright the lamp in his face is
const TML_R = typeof a5R === 'function' ? {
  coat: a5R(['#04050c', '#0a0d1a', '#151b2e', '#263250', '#465a80', '#90acd0']), coatF: a5R(['#030409', '#070913', '#0e1220', '#182036', '#2c3a58']), line: a5R(['#04103c', '#0a2c80', '#1458c0', '#38a0f0', '#b0ecff']), hair: a5R(['#28344c', '#5c7090', '#9cb4c8', '#d4e8f0', '#f8ffff', '#ffffff']),
  skin: a5R(['#1c2434', '#48546c', '#8494a4', '#bccccc', '#e8f4f0', '#ffffff']), iron: a5R(['#05070e', '#101624', '#22304a', '#44587a', '#84a0bc', '#e0f2ff']), brass: a5R(['#2c1804', '#704408', '#c08018', '#f8c840', '#fff4b0']), rail: a5R(['#080a12', '#1a2030', '#38455c', '#687c94', '#b0c8d8', '#ffffff']), cloth: a5R(['#1c0c0c', '#481818', '#8c2c24', '#cc5438', '#f8a470']),
} : null;
const tmlMix = (A, B, k) => A.map((p, i) => ({ x: lerp(p.x, B[i].x, k), y: lerp(p.y, B[i].y, k) })), tmlDir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
function tmlRailPaint(c, a) {
  const R = TML_R, u = castAt(c, a), Lr = 92, PT = a5ePt, strip = (y0, y1, A, amb) => a5Mass([['p', [PT(u(-14, y0), 1), PT(u(Lr - 6 + 5 * hash2(y0 * 3 | 0, 1, 3), y0), 1), PT(u(Lr - 2, (y0 + y1) / 2), 1), PT(u(Lr - 9 + 6 * hash2(y1 * 3 | 0, 2, 3), y1), 1), PT(u(-14, y1), 1)], 2.4, 0.8]], A, { dir: a * D2R, len: 16, wid: 1.2, grain: 0.14, amb });
  strip(-2.6, 2.6, R.iron, 0.02); strip(-6.4, -2.4, R.rail, 0.14); strip(2.4, 5.4, R.rail, -0.06); for (const [x, n] of [[14, 3], [50, 3]]) { a5Mass([['p', [PT(u(x, -2.4), 1), PT(u(x + 14, -2.4), 1), PT(u(x + 14, 2.4), 1), PT(u(x, 2.4), 1)], 1, 0.6]], R.rail, { grain: 0.1, amb: 0.02 }); for (let i = 0; i < n; i++) { prPart(); prNoRim(); prEll(u(x + 3 + i * 4, 0), 1.2, 1.2, a5R(['#080a12', '#b0c8d8', '#ffffff'])); } }
  a5Mass([['c', u(-13), u(7), 4.4, 4.4]], R.cloth, { dir: a * D2R + 1.5, len: 5, wid: 1.2, grain: 0.1, amb: 0.06, folds: [-9, -5, -1, 3].map(x => ({ p: [u(x, -5), u(x + 3, 5)], w: 1.6, d: 0.5, sp: false })) }); return u(Lr);
}
function tmlPaint(p) {
  const R = TML_R, PT = a5ePt, b = clamp(p.bl || 0, 0, 1), f = (i, a) => a * (0.35 + 0.65 * b) * Math.sin((p.wv || 0) / 6 * TAU + i * 1.3), G = a5eRig(p, { sw: 8.6, sy: -9, ua: 16.4, fa: 16, th: 23, ca: 23, hw: 3.6, nk: -13.6, hd: -8 }), { C, h, hd } = G, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), a = p.ra; let tip = null; const low = Math.min(0, -(p.hy + 46));
  // the coat: straight down when it's still (low: he's crouching, so it lies on the floor), straight back and burning blue along the ends when it isn't
  const tail = (B, H, w, A, amb, i) => { const n = B.length - 1, P = tmlMix(H.map(q => h(q[0] + low * 0.5, Math.min(q[1], -p.hy - 3))), B.map(q => h(q[0], q[1])), b).map((q, j) => ({ x: q.x, y: q.y + f(i - j, 4.4 * j / n) })); a5Mass(a5Lock(P, w, 1.8), A, { dir: 2.9 - 1.3 * (1 - b), len: 17, wid: 1.2, grain: 0.2, amb, folds: [{ p: P, w: 3, d: 0.42 }, { p: P.map(q => clbOff(a5P(q), 0, w * 0.5)), w: 2, d: 0.3 }] }); };
  tail([[-2, -4], [-24, -8], [-48, -2], [-80, -12]], [[-3, -4], [-10, 10], [-13, 24], [-19, 37]], 7, R.line, -0.06, 0); tail([[-2, -8], [-24, -17], [-50, -16], [-86, -32]], [[-4, -8], [-12, 8], [-17, 22], [-24, 34]], 8, R.coatF, 0.12, 1); tail([[-2, 0], [-22, 2], [-44, 12], [-74, 10]], [[-2, 0], [-8, 14], [-11, 27], [-14, 40]], 8, R.coat, 0.04, 2); tail([[0, 4], [-16, 14], [-34, 24], [-60, 26]], [[0, 4], [-4, 16], [-5, 28], [-8, 39]], 7, R.line, -0.06, 3); tail([[0, 2], [-16, 9], [-36, 17], [-64, 17]], [[0, 2], [-3, 15], [-3, 27], [-4, 38]], 7.4, R.coatF, 0.14, 4);
  if (!(p.rf > 0.5)) tip = tmlRailPaint(G.hR, a);
  // the far arm
  { const { sL, eL, hL } = G; a5eSleeve(sL, eL, hL, 5.4, R.coatF, { k: 0.84, r2: 1.2, cuff: R.brass, m: { amb: 0.14 } }); if (p.fg > 0.5) a5Grip(hL, a, R.skin, 1.2, 1); else a5Hand(hL, tmlDir(eL, hL), R.skin, 1.24, [[-2, 9], [34, 5], [52, 4.6], [68, 4], [-44, 5]]); }
  for (const [s, k, q, far] of [[-3.4, G.kB, G.aB, 1], [3.4, G.kF, G.aF, 0]]) { const up = far ? p.fbu : p.ffu, t = up > 3 ? 24 : far && Math.abs(p.fb - p.hx) > 17 ? 14 : 0; a5eTrouser(h(s, 0), k, q, 6.4, far ? R.coatF : R.coat, { k: 0.3, m: { amb: far ? 0.06 : 0.12 } }); a5Mass([['c', clbMix(k, q, 0.16), q, 5, 3.8]], R.iron, { dir: 1.5, len: 9, grain: 0.12, amb: far ? 0 : 0.06, folds: [0.34, 0.6].map(u => ({ p: [clbOff(clbMix(k, q, u), -6, 1), clbOff(clbMix(k, q, u), 6, -1)], w: 1.6, d: 0.5, sp: false })) }); a5eBoot(q, R.iron, { s: 1.24, h: 4, t, sole: R.coat, m: { amb: far ? 0.02 : 0.12 } }); }
  // the coat's front, buttoned to one side, a chain across it
  a5Mass([['p', a5Sp([PT(C(-3, -14)), PT(C(-10.6, -11)), PT(C(-10, 0)), PT(h(-8.6, -4)), PT(h(-13, 9)), PT(h(-4, 13)), PT(h(3, 8)), PT(h(12, 12)), PT(h(9, -3)), PT(C(9, 1)), PT(C(10.4, -9)), PT(C(4, -14))], 6), 8, 0.95]], R.coat, { dir: 1.5, len: 13, grain: 0.16, amb: 0.06, folds: [{ p: [C(5, -13), C(4, 2), h(3, 6)], w: 2, d: 0.44 }, { p: [C(-7, -6), C(-6, 4), h(-8, 6)], w: 2.4, d: 0.32 }] }); for (let i = 0; i < 4; i++) { prPart(); prNoRim(); prEll(C(7.4 - i * 0.3, -9 + i * 5), 1.2, 1.2, R.brass); } a5Mass([['c', h(-8.6, -3.4), h(9, -4), 1.9, 1.9]], R.iron, { grain: 0.1, amb: 0.16 });
  { const A = C(-8, -7), B = C(7, 3); for (let i = 0; i <= 9; i++) { const k = i / 9, q = clbOff(clbMix(A, B, k), 0, 4 * k * (1 - k) * 3); prPart(); prNoRim(); prEll(q, i & 1 ? 1.3 : 0.9, i & 1 ? 0.9 : 1.3, R.rail); } }
  // the collar, and the head: white hair, half the face shut behind iron, and the lamp in it
  a5Mass([['c', C(0.6, -12), Q(-1, 5), 3.4, 3.4]], R.skin, { grain: 0, amb: -0.12 }); const lock = (B, H, w, amb, i) => { const n = B.length - 1; a5Mass(a5Lock(tmlMix(H, B, b).map((q, j) => Q(q.x, q.y + f(i - j, 3.6 * j / n))), w, 0.5), R.hair, { dir: 3 - 1.3 * (1 - b), len: 13, wid: 1.05, grain: 0.3, amb }); }, V = L => L.map(q => ({ x: q[0], y: q[1] }));
  lock(V([[-4, -6], [-16, -12], [-30, -9], [-46, -18]]), V([[-4, -6], [-12, -2], [-16, 9], [-22, 22]]), 4, 0.04, 0); lock(V([[-4, -3], [-16, -5], [-30, 0], [-48, -6]]), V([[-4, -3], [-10, 4], [-12, 15], [-17, 29]]), 4.4, 0.04, 2); lock(V([[-4, 0], [-14, 3], [-27, 9], [-42, 8]]), V([[-4, 0], [-7, 7], [-8, 17], [-10, 27]]), 3.6, 0.04, 4);
  a5Mass([['p', a5Sp([PT(C(-9, -11)), PT(Q(-14, 1)), PT(Q(-13, -4), 1), PT(Q(-6, 3)), PT(Q(1, 8)), PT(Q(8, 7)), PT(Q(9.4, 4), 1), PT(C(9, -11))], 5), 4, 0.9]], R.coat, { dir: 1.3, len: 8, grain: 0.14, amb: 0.14 });
  a5Mass([['c', Q(-3.4, -3), Q(-0.4, -4.4), 6.8, 6.6]], R.hair, { dir: 2.8, len: 9, wid: 1.05, grain: 0.3, amb: -0.06 });
  a5eFace(hd, a5Pal({ a: '#48546c', s: '#94a4b0', S: '#ccdcdc', T: '#f0faf8', b: '#8ca0b4', k: '#080a14', i: '#a0e0ff', w: '#ffffff', q: '#b0c0c4' }), p.op > 0.5 ? 'shut' : 'hard', p.tip || 0);
  a5Mass([['p', a5Sp([PT(Q(-4.6, -6), 1), PT(Q(1.2, -7.6)), PT(Q(4.6, -5)), PT(Q(4.4, 1)), PT(Q(2.4, 6), 1), PT(Q(-2.6, 5)), PT(Q(-5, 0))], 4), 3, 0.9]], R.iron, { grain: 0.06, amb: 0.12 }); prPart(); prNoRim(); if (p.op > 0.5) prEll(Q(0.4, -0.8), 3.2, 3.2, a5R(['#1c1408', '#44300c', '#7c5814'])); else { prEll(Q(0.4, -0.8), 3.5, 3.5, R.brass); prEll(Q(0.4, -0.8), 2.4, 2.4, a5R(['#ffe070', '#fffbd0', '#ffffff'])); }
  lock(V([[5, -10], [-2, -13], [-14, -13], [-24, -20]]), V([[5, -10], [-3, -12], [-12, -8], [-15, 3]]), 2.8, 0.14, 1); lock(V([[6.4, -9], [1, -10], [-8, -9.6], [-20, -14]]), V([[6.4, -9], [0, -10], [-7, -6], [-10, 6]]), 2.4, 0.14, 3);
  if (p.rf > 0.5) tip = tmlRailPaint(G.hR, a);
  // the near arm, with the rail in it
  { const { sR, eR, hR } = G; a5eSleeve(sR, eR, hR, 6, R.coat, { k: 0.84, r2: 1.2, cuff: R.brass, m: { amb: 0.1 } }); a5Grip(hR, a, R.iron, 1.4, 1); }
  return { L: G.hL, R: G.hR, EL: G.eL, ER: G.eR, D: Q(0.4, -0.8), T: tip, F: { x: p.ff, y: 0 } };
}
// ================================================================ how he stands
const TML_ST = { hx: -1, hy: -43, cx: -2, cy: -66, cl: -4, ff: 13, fb: -13, ffu: 0, fbu: 0, rx: 9, ry: -60, lx: 15, ly: -40, er: 1, el: -1, tip: 3, ra: -150, rf: 0, bl: 0.12, fg: 0, op: 0 };
const TML_RIDE = { hx: 0, hy: -33, cx: 8, cy: -54, cl: 20, ff: 25, fb: -22, ffu: 0, fbu: 0, rx: -15, ry: -47, lx: 40, ly: -53, er: -1, el: -1, tip: 4, ra: -157, rf: 0, bl: 1, fg: 0, op: 0 };
// the cut: over the shoulder and right down the side of the car. UP: pulled back, CUT: where it lands, PAST: after it's gone through
const TML_UP = { hx: -6, hy: -34, cx: -12, cy: -57, cl: -14, ff: 20, fb: -22, rx: -14, ry: -78, lx: 4, ly: -74, er: -1, el: -1, tip: -4, ra: -138, rf: 0, bl: 0.9, fg: 0 }, TML_CUT = { hx: 6, hy: -27, cx: 20, cy: -44, cl: 46, ff: 26, fb: -22, rx: 34, ry: -26, lx: 38, ly: -34, er: 1, el: 1, tip: 14, ra: 66, rf: 1, bl: 1, fg: 1 }, TML_PAST = { hx: 5, hy: -26, cx: 18, cy: -42, cl: 50, rx: 20, ry: -14, lx: 26, ly: -20, ra: 112, tip: 18 };
// the same standing on the floor, swung level with whoever's there
const TML_CUTF = Object.assign({}, TML_CUT, { hx: 8, hy: -34, cx: 22, cy: -52, cl: 40, ff: 30, fb: -24, rx: 40, ry: -40, lx: 42, ly: -46, ra: 26 }), TML_LEAP = { hx: 2, hy: -52, cx: 6, cy: -74, cl: 18, ff: 16, ffu: 26, fb: -14, fbu: 14, rx: -16, ry: -66, lx: 26, ly: -72, er: -1, el: -1, ra: -165, rf: 0, bl: 0.8, tip: 6, fg: 0 };
// (the far hand up, then down: that's the train's signal)
const TML_SIG = { hx: -2, hy: -43, cx: -5, cy: -66, cl: -10, rx: 9, ry: -60, lx: 16, ly: -94, el: -1, ra: -150, rf: 0, bl: 0.4, tip: -6 }, TML_DROP = { hx: 3, hy: -40, cx: 5, cy: -62, cl: 10, lx: 36, ly: -50, el: -1, ra: -150, bl: 0.9, tip: 6 };
const tmlK = (P, x) => Object.assign({}, P, x);
// ---------------------------------------------------------------- where he is while he's riding: TML_WAY[id](M, s, S) -> { x, y: the floor under him, z, mi } or nothing (then it's his keys that say). On the floor or on the engine, home's where he stands
const TML_HOME = [[452, 288], [551, 214], [452, 288]], tmlHome = p => TML_HOME[p] || TML_HOME[0], tmlArc = (s, t0, d, A, B, h) => { const k = clamp((s - t0) / d, 0, 1), e = lerp(k, smooth(k), 0.4); return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), z: h * 4 * k * (1 - k) }; };
const TML_CAR = { w: 132, y: 268, roof: 66 }, tmlLast = (M, i, s) => tmlCarX(M, i, M.N[i] - 1, s);
// where he stands: at the back end of the last car's roof, over the lamp
const tmlOn = (M, i, s) => ({ x: tmlLast(M, i, s) + 58, y: TML_CAR.y - TML_CAR.roof });
function tmlRide(M, s, S, L) {              // L: which trains he's on, in order [[i, when he gets on], ...]
  const h = tmlHome(M.p), H = { x: h[0], y: h[1] }, V = i => TML_CAR.w / (M.C || TML_C), end = S.tl ? S.tl.L : M.T[M.T.length - 1], eng = M.p === 1, i0 = L[0][0];
  // off to the right, over the edge of the floor and out of sight, or (from the engine) down onto the roof as it goes by under him
  const on0 = eng ? (() => { let t = M.T[i0] - 0.24; const c = tmlOn(M, i0, 0).x; return Math.min(t, M.T[i0] - (H.x - 30 - (tmlOn(M, i0, M.T[i0]).x)) / V(i0)); })() : 0; void on0;
  if (!eng && s < 0.62) return s < 0.3 ? H : Object.assign(tmlArc(s, 0.3, 0.32, H, { x: 706, y: 252 }, 30), { mi: 1 }); if (!eng && s < M.T[i0] - 1.02) return { x: 706, y: 240 }; if (eng && s < on0 - 0.3) return H; if (eng && s < on0) return tmlArc(s, on0 - 0.3, 0.3, H, tmlOn(M, i0, on0), 26);
  for (let k = 0; k < L.length; k++) { const i = L[k][0], T = M.T[i], n = L[k + 1]; if (s <= T + 0.07) return tmlOn(M, i, s); if (n) { const t1 = M.T[n[0]] - 0.22, t0 = T + 0.07, d = Math.min(0.42, t1 - t0); if (s < t0 + d) return tmlArc(s, t0, d, tmlOn(M, i, t0), tmlOn(M, n[0], t0 + d), 34); if (s < M.T[n[0]]) return tmlOn(M, n[0], s); } }
  const z = L[L.length - 1][0], T = Math.max(M.T[z], 0), t0 = T + 0.07; void end; return s < t0 + 0.38 ? tmlArc(s, t0, 0.38, tmlOn(M, z, t0), H, 50) : H;
}
const TML_WAY = {
  pass: (M, s, S) => tmlRide(M, s, S, [[0]]), fast: (M, s, S) => tmlRide(M, s, S, [[0]]), every: (M, s, S) => tmlRide(M, s, S, [[0], [1], [2]]), two: (M, s, S) => tmlRide(M, s, S, [[M.up ? 0 : 1]]),
};
// what he does up there: ready, pulled back, down, and off again
const tmlCutK = (T, o = {}) => [[T - 0.42, tmlK(TML_RIDE, { bl: 1 }), 0.2], [T - 0.13, tmlK(TML_UP, o.up), 0.2, 'out'], [T, tmlK(TML_CUT, o.cut), 0.085, 'in'], [T + 0.1, tmlK(TML_PAST), 0.09, 'out']], tmlOff = [[0.18, tmlK(TML_ST, { hy: -36, cy: -57, cl: 12, cx: 4, bl: 0.2 }), 0.18], [0.34, TML_LEAP, 0.14, 'out'], [0.6, TML_RIDE, 0.2]];
const tmlBack = (T, p) => [[T + 0.2, TML_LEAP, 0.1], [T + 0.49, tmlK(p === 1 ? TML_RIDE : TML_ST, { hy: p === 1 ? -26 : -32, cy: p === 1 ? -47 : -52, cl: 16, bl: 0.7 }), 0.12], [T + 0.76, p === 1 ? TML_RIDE : TML_ST, 0.24]];
const TML_ENDS = i => (M, T) => tmlBack(T.L, M.p);
const TML_DO = {
  pass: M => (M.p === 1 ? [] : tmlOff).concat(tmlCutK(M.T[0])), fast: M => (M.p === 1 ? [] : tmlOff).concat(tmlCutK(M.T[0])), two: M => (M.p === 1 ? [] : tmlOff).concat(tmlCutK(M.T[M.up ? 0 : 1]), M.up ? tmlBack(M.T[0], M.p) : []),
  every: M => (M.p === 1 ? [] : tmlOff).concat(tmlCutK(M.T[0]), [[M.T[0] + 0.28, TML_LEAP, 0.14]], tmlCutK(M.T[1]).slice(1), [[M.T[1] + 0.28, TML_LEAP, 0.14]], tmlCutK(M.T[2]).slice(1)),
  // he runs the sleepers. x: where each one puts him, over whoever it is, and round behind them
  walk: M => { const g = M.g, n = M.N[0], T = M.T[0], C = M.C, X = tmlSteps(M), K = [[0.3, tmlK(TML_ST, { hy: -35, cy: -56, cl: 14, bl: 0.4 }), 0.24]], hop = (t, x, d = 0.26, z = 13) => { K.push([t - d * 0.45, { z }, d * 0.5, 'out'], [t, { x, z: 0 }, d, 'inout'], [t - 0.1, tmlK(TML_LEAP, { hy: -45, cy: -66, ffu: 12, fbu: 8, bl: 0.9, lx: 20, ly: -52 }), 0.12]); };
    for (let i = 0; i < n - 1; i++) { hop(M.F[0] + i * C, X[i]); K.push([M.F[0] + i * C + 0.05, tmlK(TML_RIDE, { lx: 26, ly: -44, ff: i & 1 ? -14 : 22, fb: i & 1 ? 20 : -20 }), 0.06]); } K.push([T - 0.16, { x: X[n - 2] ?? 452, z: 0 }, 0.1], [T - 0.13, tmlK(TML_UP, { hy: -38, cy: -61 }), 0.12, 'out'], [T, tmlK(TML_CUTF, { x: X[n - 1], z: 0 }), 0.09, 'in'], [T + 0.09, tmlK(TML_CUTF, { ra: 48, ry: -28, rx: 36 }), 0.08]);
    // over the top of them, turned about, and one more from the other side
    const t2 = T + C, T2 = M.T[1]; K.push([t2 - 0.12, { z: 62 }, 0.12, 'out'], [t2 - 0.12, tmlK(TML_LEAP, { bl: 0.8 }), 0.12], [t2, { x: g.x - 78, z: 0, mi: 1 }, 0.2, 'inout'], [t2 + 0.03, tmlK(TML_RIDE, { bl: 0.7 }), 0.1], [T2 - 0.13, tmlK(TML_UP, { hy: -38, cy: -61 }), 0.14, 'out'], [T2, tmlK(TML_CUTF, { x: g.x - 50 }), 0.085, 'in'], [T2 + 0.09, tmlK(TML_CUTF, { ra: 48, ry: -28, rx: 36 }), 0.08]); return K; },
  // the signal, and then he puts the rail down in front of the last car
  off: M => { const T = M.T[0], z = tmlJump(M), R = M.p === 1 ? TML_RIDE : TML_ST; return [[0.4, TML_SIG, 0.26, 'out'], [0.62, TML_DROP, 0.12, 'in'], [z - 0.3, R, 0.24], [z - 0.12, tmlK(TML_UP, { hy: -40, cy: -63 }), 0.18, 'out'], [z, tmlK(TML_CUTF, { ra: 44, ry: -30 }), 0.08, 'in'], [z + 0.12, tmlK(TML_CUTF, { ra: 52, ry: -24, hy: -30, cy: -46 }), 0.1], [T + 0.1, tmlK(TML_CUTF, { ra: 52, ry: -24, hy: -30, cy: -46 }), 0.1]]; },
  // on the engine: his hand goes round, and the whole train goes round after it
  round: M => { const K = [[0.4, TML_SIG, 0.26, 'out'], [0.7, tmlK(TML_RIDE, { lx: 34, ly: -70 }), 0.2]]; M.T.forEach((T, i) => K.push([T - 0.3, tmlK(TML_SIG, { hx: 0, hy: -36, cx: 0, cy: -58, ff: 24, fb: -20, lx: i & 1 ? 24 : 6, ly: -90, bl: 1 }), 0.24, 'out'], [T, tmlK(TML_RIDE, { lx: 38, ly: -40, cl: 28, cx: 11 }), 0.1, 'in'])); return K; },
  // he puts the rail through the coupling as it goes by
  loose: M => { const T = M.T[0], z = T - TML_CUTAT; return [[0.4, TML_SIG, 0.26, 'out'], [0.62, TML_DROP, 0.12, 'in'], [z - 0.34, TML_RIDE, 0.26], [z - 0.13, TML_UP, 0.18, 'out'], [z, TML_CUT, 0.08, 'in'], [z + 0.12, TML_PAST, 0.1, 'out'], [z + 0.5, TML_RIDE, 0.3]]; },
};
const TML_END = { pass: TML_ENDS(), fast: TML_ENDS(), every: TML_ENDS(), two: (M, T) => (M.up ? [[T.L + 0.4, M.p === 1 ? TML_RIDE : TML_ST, 0.3]] : tmlBack(T.L, M.p)), walk: (M, T) => [[T.L + 0.12, tmlK(TML_CUTF, { ra: 50 }), 0.1], [T.L + 0.3, tmlK(TML_LEAP, { z: 58 }), 0.16, 'out'], [T.L + 0.5, { x: 452, z: 0, mi: 1 }, 0.36, 'inout'], [T.L + 0.52, tmlK(TML_ST, { hy: -34, cy: -55, cl: 14 }), 0.14], [T.L + 0.6, { mi: 0 }, 0.02], [T.L + 0.8, TML_ST, 0.24]], _: (M, T) => [[T.L + 0.45, {}, 0.1], [T.L + 0.85, M.p === 1 ? TML_RIDE : TML_ST, 0.34]] };
const tmlSteps = M => { const n = M.N[0], a = 452, b = M.g.x + 50, L = []; for (let i = 0; i < n; i++) L.push(lerp(a, b, (i + 1) / n)); return L; };
