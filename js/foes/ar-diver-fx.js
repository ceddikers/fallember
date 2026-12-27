'use strict';
// THE DIVER, ALL THE WAY DOWN: the hose and the mast, the way he swings on it, and the rest of his first half (docs/plan/88-arena-salt-glass-last.md 4.1). Moves: ar-diver-moves.js. Him: ar-diver.js. The place: js/fields-arena-trench.js. Loads after those; the second half and the trip up are in ar-diver-up.js.
//
// The hose comes down along the mast, goes through a ring, lies round the mast in turns you can count, and goes from there to his back. How much of it is round the mast is worked out from where he is (awdTour's W), so it winds as he goes.
const AWD_TAU2 = Math.PI * 2, AWD_HR = ['#0d100b', '#25261b', '#454232', '#6e6749', '#9b906b', '#c5ba8f', '#e6dcb5', '#fbf6dd'].map(PK), AWD_HD = ['#0a0f0c', '#1a211a', '#2f372b', '#4b523f', '#6b7058', '#8c8f73', '#aaab8c', '#c6c5a4'].map(PK), AWD_INKH = PK('#050a08'), AWD_IR = ['#050807', '#101816', '#22302c', '#3a4e47', '#5d776c', '#8ba696', '#c0d6c0', '#f2ffee'].map(PK);
// ================================================================ a picture of its own to paint hoses into, pixel by pixel
function awdLay(W, H, ox, oy) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); return { c, g, im, W, H, ox, oy, P: new Uint32Array(im.data.buffer), b: [1e9, 1e9, -1, -1], was: null }; }
function awdWipe(L) { const [a, b, c, d] = L.b; if (c > a) for (let y = b; y < d; y++) L.P.fill(0, y * L.W + a, y * L.W + c); L.was = c > a ? L.b : null; L.b = [1e9, 1e9, -1, -1]; return L; }
function awdShow(L, q, dx = 0, dy = 0) { const b = L.b, w = L.was, on = b[2] > b[0]; if (!on && !w) return; const x0 = Math.min(on ? b[0] : 1e9, w ? w[0] : 1e9), y0 = Math.min(on ? b[1] : 1e9, w ? w[1] : 1e9), x1 = Math.max(on ? b[2] : -1, w ? w[2] : -1), y1 = Math.max(on ? b[3] : -1, w ? w[3] : -1); L.g.putImageData(L.im, 0, 0, x0, y0, x1 - x0, y1 - y0); if (on) q.drawImage(L.c, b[0], b[1], b[2] - b[0], b[3] - b[1], b[0] + L.ox + dx, b[1] + L.oy + dy, b[2] - b[0], b[3] - b[1]); }
// (what's in it already, again)
function awdAgainL(L, q, dx = 0, dy = 0) { const b = L.b; if (b[2] > b[0]) q.drawImage(L.c, b[0], b[1], b[2] - b[0], b[3] - b[1], b[0] + L.ox + dx, b[1] + L.oy + dy, b[2] - b[0], b[3] - b[1]); }
const awdHNum = h => [(h.W || 0) * 60, (h.ph0 ?? 0) * 14, h.y0 || 0, (h.step ?? AWT.step) * 2, h.x || 0, h.xt ?? -99, h.free ? 99 : 0, h.off ? 99 : 0, h.T ? h.T[5] % 1009 : 0];
// a piece of hose along Q: [x, y, half as thick, how light]. A ring of wire under the canvas every few px, so you can see which way it runs. T: its ramp
function awdPipe(L, Q, T = AWD_HR, run0 = 0) {
  const { W, H, P, ox, oy, b } = L; for (let pass = 0; pass < 2; pass++) { let run = run0; for (let i = 1; i < Q.length; i++) {
    const A = Q[i - 1], B = Q[i], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); if (l < 1e-3) continue; const nx = -dy / l, ny = dx / l, fl = nx * -0.45 + ny * -0.88, n = Math.max(1, Math.ceil(l * 1.8));
    for (let k = 0; k < n; k++) { const f = k / n, x = A[0] + dx * f - ox, y = A[1] + dy * f - oy, w0 = A[2] + (B[2] - A[2]) * f, w = pass ? w0 : w0 + 1, v = A[3] + (B[3] - A[3]) * f, p = Math.max(2.7, w0 * 0.98), r = ((run + l * f) % p) / p, rb = r < 0.33 ? -1.9 : r < 0.62 ? 0.7 : 0; for (let j = -w; j <= w; j += 0.55) { const X = Math.round(x + nx * j), Y = Math.round(y + ny * j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const c = Y * W + X; if (!pass) { if (P[c] === 0 || L.ink) P[c] = AWD_INKH; if (X < b[0]) b[0] = X; if (X >= b[2]) b[2] = X + 1; if (Y < b[1]) b[1] = Y; if (Y >= b[3]) b[3] = Y + 1; continue; } const e = j / w0, li = fl * e + 0.52 * Math.sqrt(Math.max(0, 1 - e * e)), V = v + 3.5 * li + rb + AR_BY[(Y & 7) * 8 + (X & 7)] * 0.7; P[c] = T[V <= 0 ? 0 : V >= 7 ? 7 : V | 0]; } } run += l; } }
}
const awdBez = (A, B, C, D, n, w0, w1, v0, v1) => { const L = []; for (let i = 0; i <= n; i++) { const u = i / n, m = 1 - u, a = m * m * m, b = 3 * m * m * u, c = 3 * m * u * u, d = u * u * u; L.push([a * A[0] + b * B[0] + c * C[0] + d * D[0], a * A[1] + b * B[1] + c * C[1] + d * D[1], lerp(w0, w1, u), lerp(v0, v1, u)]); } return L; };
// ================================================================ the way he goes. K: [t, x, y, z, th], one curve through all of them
function awdWay(K, o = {}) {
  K = K.filter((k, i) => !i || k[0] - K[i - 1][0] > 1e-3); const n = K.length, C = 4, m = K.map((k, i) => Array.from({ length: C }, (_, c) => { if (!i || i === n - 1) return 0; const a = K[i - 1], b = K[i + 1], h0 = k[0] - a[0], h1 = b[0] - k[0], s0 = (k[c + 1] - a[c + 1]) / h0, s1 = (b[c + 1] - k[c + 1]) / h1; return (h1 * s0 + h0 * s1) / (h0 + h1); })), R = { K, end: K[n - 1][0] };
  // (for a moment he sticks where he's hit something)
  const hits = o.hits || [], warp = s => { for (const T of hits) { const d = s - T; if (d > 0 && d < 0.26) return d < 0.06 ? T + d * 0.12 : T + 0.0072 + (d - 0.06) * 1.264; } return s; }; let was = null;
  R.at = s0 => { if (was && was.s === s0) return was; const s = warp(s0); let i = 0; while (i < n - 2 && s >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], h = B[0] - A[0], u = clamp((s - A[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u, p = [], d = []; for (let c = 0; c < C; c++) { const a = A[c + 1], b = B[c + 1], m0 = m[i][c] * h, m1 = m[i + 1][c] * h; p.push((2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b + (u3 - u2) * m1); d.push(s <= K[0][0] || s >= K[n - 1][0] ? 0 : ((6 * u2 - 6 * u) * a + (3 * u2 - 4 * u + 1) * m0 + (6 * u - 6 * u2) * b + (3 * u2 - 2 * u) * m1) / h); } return (was = { s: s0, x: p[0], y: p[1], z: p[2], th: p[3], vx: d[0], vy: d[1], vz: d[2] }); };
  // how far round the mast he's been, in turns (+ the way he goes at first)
  const N = 260, ph = []; let q = null; for (let i = 0; i <= N; i++) { const p = R.at(lerp(K[0][0], R.end, i / N)), a = Math.atan2((p.y - AWT.mast[1]) / 0.36, p.x - AWT.mast[0]); q = q == null ? a : q + Math.atan2(Math.sin(a - q), Math.cos(a - q)); ph.push(q); } R.ph0 = ph[0]; R.turn = s => { const z = clamp((s - K[0][0]) / (R.end - K[0][0]), 0, 1) * N, i = Math.min(N - 1, z | 0); return (ph[0] - lerp(ph[i], ph[i + 1], z - i)) / AWD_TAU2; }; return R;
}
// SWUNG. Out behind the mast first, small and dark, and then he comes round. D 1: right round behind you and into your back, claw first. D -1: back the way he went and round the front, boots first. From behind the mast to you always takes the same time
const AWD_NEAR = { x: 372, y: 290 };
function awdTour(M, late = 0) {
  if (M.tr && M.trL === late) return M.tr; const H = AWD_AT, th0 = AWD_REST.th, K = [[0, H.x, H.y, 0, th0]], S = M.S, n = S.length, hits = []; let th = th0;
  S.forEach((s, i) => {
    const g = M.who[i], T = s.T, k = [1, 0.87, 0.74][s.n], t0 = i ? S[i - 1].T : 0.2, last = i === n - 1, X = r => AWT.mast[0] + r * k; if (g) hits.push(T); if (!i) K.push([0.2, H.x + 5, H.y - 2, 4, th]);
    if (s.D > 0) {
      const a = T - 0.66, u = f => lerp(i ? t0 + 0.3 : t0, a, f); if (i) K.push([u(0.38), X(116), 270, 10, th - 1.7], [u(0.74), X(84), 214, 14, th - 2.7]), th = th0 - AWD_TAU2 * i; else K.push([u(0.42), X(116), 266, 11, th0], [u(0.78), X(80), 213, 15, th0 + 0.15]);
      if (g) { const yl = clamp(g.y - 52, 202, 274); K.push([a, 414, 193, 15, th + 0.6], [T - 0.43, 264, 197, 17, th + 0.3], [T - 0.2, 118, yl, 14, th - 0.75], [T, g.x - 76, g.y - 5, 8, th - 1.45], [T + 0.13, g.x + 44, g.y - 1.4, 8, th - 1.85]); } else K.push([a, 414, 193, 15, th + 0.6], [T - 0.42, 346, 204, 17, th + 0.3], [T - 0.19, 334, 246, 14, th - 0.9], [T, 372, 290, 8, th - 1.6]);
      if (last) { K.push([T + 0.34, 424, 311, 8, th - 1.6]); if (M.bonk) { const b = T + late + AWD_BONK; if (late > 0.1) K.push([T + 0.5, 490, 292, 5, th - 0.4], [b - 0.22, 500, 290, 3, th]); else K.push([T + 0.48, 488, 292, 8, th - 0.4]); K.push([b, 471, 266, 17, th + 0.1], [b + 0.08, 472, 266.4, 16, th + 0.1], [b + 0.32, 494, 281, 0, th], [b + 0.7, H.x, H.y, 0, th]); } else K.push([T + 0.56, 502, 297, 5, th - 0.5], [T + 0.8, H.x, H.y, 0, th]); } else K.push([T + 0.32, 420, 314, 10, th - 2.2]);
    } else {
      const a = T - 0.82, u = f => lerp(t0, a, f), yf = clamp(g ? g.y + 34 : 320, 292, 334); if (!i) K.push([u(0.45), X(116), 262, 11, th0 - 0.1], [u(0.8), X(76), 212, 15, th0]); K.push([a, 420, 193, 15, th - 0.3], [T - 0.55, 540, 222, 14, th - 0.75], [T - 0.36, 560, 282, 11, th - 0.4], [T - 0.18, 450, yf, 9, th + 0.6]);
      const G = g || AWD_NEAR; K.push([T, G.x + 37, G.y - 1.6, 8, th + 0.9], [T + 0.12, G.x - 58, G.y - 13, 11, th + 1.2]); th += AWD_TAU2;
      if (last && M.bonk) { const b = T + late + AWD_BONK; K.push([T + 0.27, 150, 222, 16, th - 3.6], [T + 0.42, 330, 203, 16, th - 1.9]); if (late > 0.1) K.push([T + 0.62, 520, 220, 14, th - 0.6], [b - 0.2, 508, 284, 4, th]); else K.push([T + 0.53, 486, 222, 18, th - 0.7]); K.push([b, 471, 266, 17, th + 0.1], [b + 0.08, 472, 266.4, 16, th + 0.1], [b + 0.32, 494, 281, 0, th], [b + 0.7, H.x, H.y, 0, th]); }
      else if (last) K.push([T + 0.3, 128, 224, 16, th - 3.7], [T + 0.52, 276, 198, 16, th - 2.6], [T + 0.74, 432, 194, 15, th - 1.8], [T + 0.96, 540, 232, 12, th - 0.9], [T + 1.22, H.x, H.y, 0, th]); else K.push([T + 0.3, 128, 224, 16, th - 3.7], [lerp(T + 0.3, S[i + 1].T - 0.82, 0.5), 276, 198, 16, th - 2]);
    }
  });
  const R = awdWay(K, { hits }), b = M.bonk ? S[n - 1].T + late + AWD_BONK : 1e9, W0 = S[0].W; R.bonk = b; R.W = s => { const w = W0 + R.turn(s); return s > b ? lerp(w, M.W - S[0].D, smooth(clamp((s - b) / 0.26, 0, 1))) : w; }; M.trL = late; return (M.tr = R);
}
const awdNorm = th => th - AWD_TAU2 * Math.round((th - AWD_REST.th) / AWD_TAU2);
// how he hangs on the end of it. All of him leans over, his head toward the mast, further the faster he goes
const AWD_P = {
  hang: { hh: 44, le: 0.22, np: -0.26, ny: 0, tw: 0, si: 0, rf: 26, rh: 2, rs: 38, re: 8, ra: -14, cr: 0.95, lf: 22, lh: -8, ls: 42, qe: -6, qa: 16, cl: 0.85, af: 6, as: 13, au: 3, bf: -10, bs: -13, bu: 9 },
  yank: { hh: 38, le: 0.86, np: -0.4, tw: 0.1, rf: 44, rh: -6, rs: 34, re: 0, ra: -10, cr: 1, lf: 42, lh: -12, ls: 38, qe: -6, qa: 10, cl: 1, af: 14, as: 16, au: 6, bf: 20, bs: -16, bu: 10 },
  land: { hh: 34, le: 0.72, np: -0.1, tw: 0.1, si: 0, rf: 30, rh: -20, rs: 40, re: -50, ra: 0, cr: 0.6, lf: 24, lh: -26, ls: 44, qe: -56, qa: 0, cl: 0.4, af: -12, as: 21, au: 0, bf: 15, bs: -21, bu: 0 },
};
const awdOwn = o => { const r = {}; for (const c in o) r[c] = AWD_REST[c]; return r; }, AWD_BACK = awdOwn(AWD_P.hang);
function awdRide(R, from, to) {
  const m = s => clamp(Math.min((s - from) / 0.16, (to - s) / 0.12), 0, 1), lean = s => { const p = R.at(s), dx = AWT.mast[0] - p.x, dz = (AWT.mast[1] - p.y) / 0.36, l = Math.hypot(dx, dz) || 1, a = 1.02 * clamp(Math.hypot(p.vx, p.vy / 0.5) / 640, 0.12, 1) * m(s); return [dx / l * a, dz / l * a]; };
  return { x: s => R.at(s).x, y: s => R.at(s).y, z: s => Math.max(0, R.at(s).z), sc: s => awdSc(R.at(s).y), th: s => awdNorm(R.at(s).th), tx: s => lean(s)[0], tz: s => lean(s)[1], air: m, dim: s => 0.34 * clamp((250 - R.at(s).y) / 62, 0, 1) };
}
// a claw (n 'r' or 'l') that gets to a point in the world: x, h off the floor, on the floor line y
const awdTo = (n, R, T, g, h) => { const p = R.at(T), k = awdSc(p.y), o = {}; o['w' + n] = 1; o['x' + n] = (g.x - p.x) / k; o['h' + n] = (h - p.z) / k; o['z' + n] = (g.y - p.y) / 0.36 / k; return o; };
AWD_KEYS.swing = AWD_KEYS.first = (M, a, v, late) => {
  const R = awdTour(M, late), n = M.S.length, L = M.S[n - 1], K = [[-1, awdRide(R, 0.12, R.end - 0.06), 0], [0.2, AWD_P.yank, 0.16, 'out'], [0.62, AWD_P.hang, 0.34]]; void v;
  M.S.forEach((s, i) => {
    const g = M.who[i], T = s.T, nx = i < n - 1; if (!g) { K.push([T - 0.1, { rf: -8, rh: 18, rs: 42, re: 30, ra: -50, tw: -0.4 }, 0.24, 'out'], [T + 0.06, { rf: 48, rh: -8, rs: 14, re: -20, ra: 24, tw: 0.5, cr: 0.3 }, 0.14, 'in'], [T + 0.42, AWD_P.hang, 0.3]); return; }
    if (s.D > 0) K.push([T - 0.12, { rf: -14, rh: 26, rs: 40, re: 52, ra: -60, cr: 1, tw: -0.55, le: 0.1, wr: 0 }, 0.3, 'out'], [T, Object.assign({ tw: 0.5, le: 0.5, cr: 0.34, re: -14, ra: 30 }, awdTo('r', R, T, { x: g.x - 3, y: g.y - 3 }, 24)), 0.1, 'in'], [T + 0.12, {}, 0.02], [T + 0.24, { wr: 0, rf: 44, rh: -18, rs: 4, re: -50, ra: 46, tw: 0.6 }, 0.12], [T + 0.6, Object.assign({ wr: 0 }, nx ? AWD_P.hang : AWD_P.land), 0.3]);
    else K.push([T - 0.1, { af: 16, au: 24, bf: 12, bu: 27, le: 0.7, hh: 34, np: -0.5 }, 0.26, 'out'], [T, { af: 33, au: 12, bf: 29, bu: 17, le: -0.16, hh: 46, np: 0.2, rf: -4, lf: -6, rh: 10, lh: 8 }, 0.09, 'in'], [T + 0.12, {}, 0.02], [T + 0.42, AWD_P.hang, 0.26]);
  });
  if (M.bonk) { const b = R.bonk; K.push([b - 0.05, Object.assign({}, AWD_P.hang, { wr: 0 }), 0.2], [b, { le: -0.24, np: 0.5, hh: 40, si: 0.3, rf: 4, rh: 22, rs: 48, lf: 0, lh: 20, ls: 50, re: 40, qe: 44, cr: 1, cl: 1 }, 0.06, 'in'], [b + 0.34, Object.assign({}, AWD_P.land, { le: 0.96, np: 0.3 }), 0.24, 'in'], [b + 0.8, AWD_OPEN, 0.4]); }
  else K.push([R.end + 0.02, AWD_P.land, 0.16, 'in2'], [R.end + 0.5, Object.assign({}, AWD_BACK, { hh: AWD_REST.hh }), 0.4]); void L; return K;
};
// DROPPED. Hauled up out of the picture, a shadow that grows under one of you, and all of that iron, feet first. The fall itself always takes the same time
const AWD_FALL = 0.46, AWD_TOP = 350, awdHop = (A, B, k, h) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z || 0, B.z || 0, k) + h * 4 * k * (1 - k) });
function awdDropAt(M) {
  if (M.dp) return M.dp; const g = M.who[0], T = M.T[0], H = AWD_AT, C = { x: g.x + 10, y: g.y - 2.4 }, b = T + 0.66;
  return (M.dp = { C, b, T, at: s => (s < 0.34 ? { x: H.x, y: H.y, z: 0 } : s < T - AWD_FALL ? { x: lerp(H.x, C.x, smooth(clamp((s - 0.4) / 0.8, 0, 1))), y: lerp(H.y, C.y, smooth(clamp((s - 0.4) / 0.8, 0, 1))), z: AWD_TOP * Math.pow(clamp((s - 0.34) / 0.62, 0, 1), 1.7) } : s < T ? { x: C.x, y: C.y, z: 20 + (AWD_TOP - 20) * (1 - Math.pow((s - T + AWD_FALL) / AWD_FALL, 1.8)) } : s < b ? { x: C.x, y: C.y, z: 20 * (1 - clamp((s - T) / 0.07, 0, 1)) } : awdHop(C, H, smooth(clamp((s - b) / 0.74, 0, 1)), 62)) });
}
AWD_KEYS.drop = M => {
  const D = awdDropAt(M), { T, b } = D, g = M.who[0], k = awdSc(D.C.y), W = (n, dx, h) => ({ ['w' + n]: 1, ['x' + n]: (g.x + dx - D.C.x) / k, ['h' + n]: h / k, ['z' + n]: 7 / k });
  return [[-1, { x: s => D.at(s).x, y: s => D.at(s).y, z: s => D.at(s).z, sc: s => awdSc(D.at(s).y), air: s => (s < 0.34 ? 0 : s < T ? clamp((s - 0.34) * 9, 0, 1) : s < T + 0.05 ? 0.5 : s < b ? 0 : clamp(Math.min((s - b) * 9, (b + 0.74 - s) * 9), 0, 1)) }, 0],
    [0.3, { hh: 36, le: 0.2, np: -0.6, rf: 16, rh: -16, rs: 40, lf: 14, lh: -18, ls: 44 }, 0.2, 'out'], [0.52, { hh: 50, le: -0.12, np: 0.3, th: 1.9, rf: 6, rh: 34, rs: 36, re: 74, ra: -20, cr: 1, lf: 6, lh: 32, ls: 38, qe: 78, qa: 20, cl: 1, af: 5, as: 11, au: -2, bf: 1, bs: -11, bu: 3 }, 0.16, 'out'],
    [T - AWD_FALL, { hh: 44, le: 0.12, np: 0.2, th: 1.95, rf: 4, rh: 24, rs: 42, re: 62, ra: -30, lf: 4, lh: 26, ls: 44, qe: 66, qa: 30, af: 12, as: 12, au: 6, bf: 9, bs: -12, bu: 10 }, 0.2],
    [T, Object.assign({ hh: 40, le: 0.46, np: 0.16, th: 1.98, re: -58, ra: 10, qe: -58, qa: -10, cr: 0.6, cl: 0.6, au: 0, bu: 0, af: 6, bf: 6, as: 19, bs: -19 }, W('r', -26, 12), W('l', 44, 10)), 0.13, 'in'], [T + 0.09, { hh: 23, le: 0.9, np: 0.34 }, 0.09, 'out'], [T + 0.42, { hh: 33, le: 0.74, np: -0.05 }, 0.24], [b, Object.assign({}, AWD_P.yank, { wr: 0, wl: 0, th: 2.0 }), 0.18, 'in'], [b + 0.3, Object.assign({}, AWD_P.hang, { th: 2.2 }), 0.24], [b + 0.76, Object.assign({}, AWD_P.land, { th: null }), 0.12, 'in2'], [b + 1.16, AWD_BACK, 0.34]];
};
// DRAGGED. On his back along the floor, his head always toward the mast: out through one of you boots first, and when the hose goes tight, back through the next one
function awdDragAt(M) {
  if (M.dg) return M.dg; const H = AWD_AT, T = M.T, W = M.who, th = 3.14, P = (i, s, o = 0) => [T[i], W[i].x + s * 26, W[i].y - 1.8 + o, 0, th], n = T.length, K = [[0, H.x, H.y, 0, th], [0.5, H.x - 18, H.y, 0, th], [T[0] - 0.42, H.x - 44, lerp(H.y, W[0].y, 0.3), 0, th]];
  W.forEach((g, i) => { const out = i % 2 === 0, nx = W[i + 1]; K.push(P(i, out ? 1 : -1)); if (nx) K.push([lerp(T[i], T[i + 1], 0.52), out ? Math.min(g.x, nx.x) - 112 : Math.max(g.x, nx.x) + 118, lerp(g.y, nx.y, 0.5) - 1, 0, th]); }); const l = W[n - 1], out = n % 2 === 1; if (out) K.push([T[n - 1] + 0.26, l.x - 118, l.y - 6, 0, th], [T[n - 1] + 0.62, lerp(l.x, H.x, 0.4), 306, 0, th], [T[n - 1] + 0.96, H.x, H.y, 0, th]); else K.push([T[n - 1] + 0.5, H.x, H.y, 0, th]);
  return (M.dg = awdWay(K, { hits: T }));
}
AWD_KEYS.drag = M => {
  const R = awdDragAt(M), T = M.T, e = R.end, lie = s => smooth(clamp((s - 0.34) / 0.3, 0, 1)) * (1 - smooth(clamp((s - e + 0.06) / 0.34, 0, 1))), sp = s => { const p = R.at(s); return clamp(p.vx / 700, -1, 1); }, K = [[-1, { x: s => R.at(s).x, y: s => R.at(s).y, sc: s => awdSc(R.at(s).y), z: s => 13 * lie(s), tx: s => (1.38 - 0.1 * sp(s)) * lie(s), tz: s => clamp(-R.at(s).vy / 900, -0.3, 0.3) * lie(s), air: lie, th: s => lerp(AWD_REST.th, Math.PI + 0.12, smooth(clamp((s - 0.2) / 0.3, 0, 1)) * (1 - smooth(clamp((s - e + 0.06) / 0.34, 0, 1)))) }, 0],
    [0.3, { hh: 36, le: 0.7, np: -0.3, rf: 30, rh: -10, lf: 30, lh: -14, cr: 1, cl: 1 }, 0.2, 'out'], [0.66, { hh: 46, le: -0.04, np: 0.36, tw: 0, si: 0, rf: 20, rh: 26, rs: 36, re: 66, ra: -20, cr: 1, lf: 12, lh: 22, ls: 42, qe: 60, qa: 40, cl: 1, af: 12, as: 13, au: 6, bf: 4, bs: -13, bu: 10 }, 0.26]];
  T.forEach((t, i) => { const g = M.who[i]; if (i % 2 === 0) K.push([t - 0.1, { af: 4, au: 22, bf: 0, bu: 25, le: 0.2, wl: 0 }, 0.2, 'out'], [t, { af: 24, au: 2, bf: 20, bu: 6, le: -0.14 }, 0.09, 'in'], [t + 0.2, { af: 12, au: 6, bf: 4, bu: 10 }, 0.14]); else K.push([t - 0.1, { lf: -10, lh: 30, ls: 46, qe: 100, qa: 60, cl: 1, wl: 0, tw: -0.2 }, 0.22, 'out'], [t, Object.assign({ cl: 0.3, qe: 0, qa: 40, tw: 0.3 }, awdTo('l', R, t, { x: g.x + 2, y: g.y + 4 }, 22)), 0.1, 'in'], [t + 0.24, { wl: 0, lf: 12, lh: 22, ls: 42, qe: 60, qa: 40, cl: 1, tw: 0 }, 0.16]); });
  K.push([e + 0.1, Object.assign({}, AWD_P.land, { wl: 0 }), 0.3], [e + 0.6, AWD_BACK, 0.4]); return K;
};
// LAMPS. Three beams out of three windows. Two of them close on one of you like scissors, from the back of the floor and from the front of it. Where they are at s: [{ x, y, w: how bright }], the third one already waiting for the next of you
const AWD_PAIR = [[0, 1], [1, 2], [2, 0]], AWD_SHUT = 0.34;
function awdLampAt(M, s) {
  const T = M.T, W = M.who, n = T.length, L = []; for (let b = 0; b < 3; b++) {
    const side = b === 1 ? 1 : b ? -1 : -1, K = [[0, 330, 262 + 26 * (b - 1), 0], [0.55, 320, 262 + 34 * (b - 1), 1]]; T.forEach((t, i) => { const p = AWD_PAIR[i % 3].indexOf(b), g = W[i], sg = p === 0 ? -1 : 1, nxt = i + 1 < n && AWD_PAIR[(i + 1) % 3].indexOf(b) >= 0; if (p < 0) { const h = W[Math.min(n - 1, i + 1)], q = AWD_PAIR[(i + 1) % 3].indexOf(b) === 0 ? -1 : 1; if (nxt) K.push([t, h.x - 6, h.y + q * 62, 0.6]); else K.push([t, 330, 262 + 30 * (b - 1), 0.5]); return; } K.push([t - AWD_SHUT, g.x - 8, g.y + sg * 58, 1], [t, g.x + 2, g.y + 1, 1.5, 'in'], [t + 0.1, g.x + 2, g.y + 1 - sg * 3, 1.4]); if (i === n - 1) K.push([t + 0.42, g.x + 20, g.y - sg * 50, 0.7], [t + 0.8, 360, 262 + 26 * (b - 1), 0]); }); if (AWD_PAIR[(n - 1) % 3].indexOf(b) < 0) K.push([T[n - 1] + 0.6, 360, 262, 0]); void side;
    let i = 0; while (i < K.length - 2 && s >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], u = clamp((s - A[0]) / (B[0] - A[0]), 0, 1), k = B[4] === 'in' ? Math.pow(u, 1.7) : smooth(u); L.push({ x: lerp(A[1], B[1], k), y: lerp(A[2], B[2], k), w: lerp(A[3], B[3], k) });
  } return L;
}
AWD_KEYS.lamps = M => { const T = M.T, e = T[T.length - 1], ny = s => { const L = awdLampAt(M, s); return clamp((262 - (L[0].y + L[1].y + L[2].y) / 3) / 150, -0.3, 0.3); }; return [[0.42, { th: 2.78, hh: 34, le: 0.66, np: -0.44, tw: 0, ny, rf: 25, rh: -25, rs: 44, re: -62, ra: -24, cr: 0.7, lf: 20, lh: -29, ls: 46, qe: -64, qa: 20, cl: 0.7, af: -15, as: 25, bf: 17, bs: -25, li: 1.35 }, 0.36, 'out']].concat(T.flatMap(t => [[t - 0.12, { hh: 32, np: -0.5, li: 1.3 }, 0.2], [t, { hh: 35, np: -0.38, li: 1.8 }, 0.07, 'in'], [t + 0.16, { hh: 34, np: -0.44, li: 1.3 }, 0.14]]), [[e + 0.85, Object.assign({ th: null, li: 1, ny: null }, AWD_BACK), 0.44]]); };
// PRESSURE. He's beside you in one long step, and a claw shuts round you. And again, tighter. And again
function awdPressAt(M) {
  if (M.ps) return M.ps; const g = M.who[0], T = M.T, H = AWD_AT, C = { x: g.x + 80, y: g.y - 2.6 }, on = T[0] - 0.3, b = T[2] + 0.62; return (M.ps = { C, on, b, at: s => (s < 0.2 ? { x: H.x, y: H.y, z: 0 } : s < on ? awdHop(H, C, smooth((s - 0.2) / (on - 0.2)), 26) : s < b ? { x: C.x, y: C.y, z: 0 } : awdHop(C, H, smooth(clamp((s - b) / 0.62, 0, 1)), 34)) });
}
AWD_KEYS.press = M => {
  const R = awdPressAt(M), { on, b, C } = R, T = M.T, g = M.who[0], k = awdSc(C.y), hold = (c, dx, o) => Object.assign({ wr: 1, xr: (g.x + 5 + dx - C.x) / k, hr: 24 / k, zr: 3 / k, cr: c, re: -4, ra: 0 }, o);
  return [[-1, { x: s => R.at(s).x, y: s => R.at(s).y, z: s => R.at(s).z, sc: s => awdSc(R.at(s).y), air: s => (s > 0.24 && s < on ? clamp(Math.min((s - 0.2) * 9, (on - s) * 9), 0, 1) : s > b && s < b + 0.62 ? clamp(Math.min((s - b) * 9, (b + 0.62 - s) * 9), 0, 1) : 0), th: s => lerp(AWD_REST.th, 3.0, smooth(clamp(s / 0.4, 0, 1)) * (1 - smooth(clamp((s - b - 0.2) / 0.5, 0, 1)))) }, 0],
    [0.2, AWD_P.land, 0.18, 'out'], [0.36, Object.assign({}, AWD_P.hang, { tw: -0.2 }), 0.16], [on, Object.assign({}, AWD_P.land, { hh: 36, rf: 0, rh: 18, rs: 40, re: 16, ra: -20, cr: 1, tw: -0.45 }), 0.16, 'in2'], [T[0] - 0.12, { rf: -12, rh: 20, rs: 38, re: 10, ra: -8, cr: 1.05, tw: -0.6, le: 0.24, hh: 40 }, 0.2, 'out'],
    [T[0], hold(0.62, 0, { tw: 0.36, le: 0.66, hh: 35 }), 0.1, 'in'], [T[1] - 0.14, hold(0.76, -9, { hh: 38, le: 0.56, si: 0.05 }), 0.22, 'out'], [T[1], hold(0.5, -13, { hh: 34, le: 0.7, si: -0.04 }), 0.08, 'in'], [T[2] - 0.16, hold(0.7, -8, { hh: 40, le: 0.5, si: 0.1, np: -0.3 }), 0.3, 'out'], [T[2], hold(0.36, -13, { hh: 31, le: 0.82, si: -0.08, np: 0.06 }), 0.08, 'in'], [T[2] + 0.34, hold(0.36, -13, {}), 0.1], [T[2] + 0.52, { wr: 0, rf: 34, rh: 6, rs: 32, cr: 1, le: 0.4, hh: 42, tw: 0 }, 0.18], [b, AWD_P.yank, 0.12, 'in'], [b + 0.3, AWD_P.hang, 0.2], [b + 0.66, AWD_P.land, 0.12, 'in2'], [b + 1.0, Object.assign({ si: null }, AWD_BACK), 0.32]];
};
// ---------------------------------------------------------------- the beams. Hard bands with dark between them, and rungs that run along them; where two of them lie over each other it's white
const AWD_BM = ['#0c2b22', '#1d5a48', '#4fa586', '#a6ecca', '#f2fff6'].map(PK), AWD_PL = ['#163c30', '#2c6b56', '#5fb090', '#b9f0d2'];
function awdBeam(L, x0, y0, g, w, t, sd) {
  const { W, H, P, ox, oy, b } = L, dx = g.x - x0, dy = g.y - 3 - y0, l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l, w0 = 3.2, w1 = 19; let ax = Math.floor(Math.min(x0, g.x - w1 - 12) - ox), bx = Math.ceil(Math.max(x0, g.x + w1 + 12) - ox), ay = Math.floor(Math.min(y0, g.y - w1) - oy) - 2, by = Math.ceil(Math.max(y0, g.y + w1) - oy) + 2; ax = Math.max(0, ax); ay = Math.max(0, ay); bx = Math.min(W, bx); by = Math.min(H, by);
  const C4 = [[x0 - ty * w0, y0 + tx * w0], [g.x - ty * w1, g.y - 3 + tx * w1], [g.x + ty * w1, g.y - 3 - tx * w1], [x0 + ty * w0, y0 - tx * w0]];
  for (let y = ay; y < by; y++) { let l0 = 1e9, l1 = -1e9; const yy = y + oy + 0.5, es = (yy - g.y) / 10.5; for (let i = 0; i < 4; i++) { const p = C4[i], r = C4[(i + 1) & 3]; if ((p[1] <= yy + 1) !== (r[1] <= yy + 1) || (p[1] <= yy - 1) !== (r[1] <= yy - 1) || Math.abs(p[1] - yy) < 1.5) { for (const Y of [yy - 1, yy, yy + 1]) { const m = clamp((Y - p[1]) / ((r[1] - p[1]) || 1e-6), 0, 1), X = p[0] + (r[0] - p[0]) * m; if (X < l0) l0 = X; if (X > l1) l1 = X; } } } if (es * es < 1) { const m = 28 * Math.sqrt(1 - es * es) + 1; if (g.x - m < l0) l0 = g.x - m; if (g.x + m > l1) l1 = g.x + m; } if (l1 < l0) continue; const xa = Math.max(ax, Math.floor(l0 - ox) - 1), xb = Math.min(bx, Math.ceil(l1 - ox) + 2); for (let x = xa; x < xb; x++) {
    const X = x + ox + 0.5 - x0, Y = y + oy + 0.5 - y0, u = (X * tx + Y * ty) / l; let e = 9; if (u > 0.01 && u < 1) e = Math.abs(-X * ty + Y * tx) / (w0 + (w1 - w0) * u); const sx = (x + ox + 0.5 - g.x) / 28, sy = (y + oy + 0.5 - g.y) / 10.5, sp = sx * sx + sy * sy, by8 = AR_BY[((y + oy) & 7) * 8 + ((x + ox) & 7)]; let v = -1;
    if (sp < 1) v = sp < 0.3 ? 3 : sp < 0.42 ? 1 : sp < 0.78 ? 2 : sp < 0.9 ? (by8 < 0.5 ? 1 : -1) : 3; else if (e < 1) { const r = ((u * l * 0.09 - t * 3.2 + sd) % 1 + 1) % 1, on = r < 0.16; if (e < 0.2) v = on ? 2 : u < 0.4 - 0.2 * e ? 4 : 3; else if (e < 0.34) v = by8 < 0.4 ? 0 : -1; else if (e < 0.66) v = by8 < (on ? 0.3 : 0.7) ? 2 : -1; else if (e < 0.78) v = -1; else v = e > 0.93 ? (by8 < 0.8 ? 2 : -1) : by8 < 0.42 ? 1 : -1; } if (v < 0) continue; if (w < 1 && by8 > w) continue;
    const c = y * W + x, was = P[c]; if (was !== 0) { const j = AWD_BM.indexOf(was); if (v > 0 && j > 0) v = Math.min(4, Math.max(v, j) + 1); else v = Math.max(v, j); } P[c] = AWD_BM[v];
  } } if (ax < b[0]) b[0] = ax; if (ay < b[1]) b[1] = ay; if (bx > b[2]) b[2] = bx; if (by > b[3]) b[3] = by;
}
// (from which window: the one on his right, the middle one, the one on his left. A window that's turned away still shines past the edge of his helmet)
let AWD_LB2 = null; function awdBeams(q, S, G, t) { awdPaint(null, S); AWD_LB2 = AWD_LB2 || awdLay(700, 390, -30, -20); awdWipe(AWD_LB2); const w = S.R.win, P = S.P; if (w) G.forEach((g, i) => { if (g.w <= 0.03) return; const c = lmnXY(w[[2, 0, 1][i]].c, P.y); awdBeam(AWD_LB2, c.x - 2, c.y, g, g.w, t, i * 0.37); }); awdShow(AWD_LB2, q); }
// the light of his three lamps on the floor under him, while he's still out of the picture: wide and dim, and then small and bright
let AWD_PB = null; const AWD_PLK = AWD_PL.map(PK); function awdPool(q, p, t) {
  const L = awdWipe(AWD_PB || (AWD_PB = awdLay(164, 64, 0, 0))), R = lerp(74, 30, Math.pow(p.k, 1.5)), a = 0.25 + 0.75 * p.k, H = Math.ceil(R * 0.36), W = Math.ceil(R), hot = p.k > 0.72; void t; L.ox = Math.round(p.x) - 82; L.oy = Math.round(p.y) - 32; for (let j = -H; j <= H; j++) for (let i = -W; i <= W; i++) { const d = Math.sqrt((i / R) ** 2 + (j / (R * 0.36)) ** 2); if (d > 1) continue; const b = AR_BY[((j + 32 + L.oy) & 7) * 8 + ((i + 82 + L.ox) & 7)], c = d > 0.93 ? 2 : d > 0.86 ? -1 : d > 0.5 ? (b < 0.62 * a ? 1 : 0) : d > 0.45 ? -1 : b < 0.5 * a ? 2 : 1; if (c < 0 || b > 0.35 + 0.65 * a) continue; L.P[(j + 32) * 164 + i + 82] = AWD_PLK[Math.min(3, c + (hot && d < 0.45 ? 1 : 0))]; } L.b = [82 - W, 32 - H, 83 + W, 33 + H]; awdShow(L, q);
}
AWD_MORE.push((S, v, t) => {
  const M = S.M, s = S.s; S.pool = null; S.beams = null; if (!M) { S.tail = null; return; } S.beams = M.id === 'lamps' ? awdLampAt(M, s) : null;
  if (M.id === 'drop') { const D = awdDropAt(M); if (S.P.z > 300) S.hide = true; if (s > D.T - 1.2 && s < D.T) S.pool = { x: D.C.x - 8, y: D.C.y + 3, k: clamp((s - D.T + 1.2) / 1.2, 0, 1) }; }
  if (M.id === 'drag' && s > 0.5) { const L = S.tr, k = S.P.sc; (S.tail = S.tail || []).length = 0; for (const f of [7, -8]) { const q = [[S.P.x - 30 * k, 9 * k, f * k]]; for (const [x, , tt, , y] of L) { const d = t - tt; if (d < 0.03 || d > 0.34) continue; q.push([x - 26 * k + (f > 0 ? 6 : 0), 1.6 * k, (y - S.P.y) / 0.36 + f * (1 + d * 2) * k]); } if (q.length > 2) S.tail.push(q); } } else S.tail = null;
});
// ================================================================ what's round the mast, and the hose from there to him
let AWD_LB = null, AWD_LF = null, AWD_LS = null, AWD_LS2 = null;
// how it is now: one hose { W, ph0, y0: where its first turn lies, x: where it comes down the mast, to: the point on him (screen), dir, sc, sag, T }
function awdHoses(v, S) {
  if (S.hoses) return S.hoses; if (S.three || S.id === 'nobody' || S.id === 'fall') return (S.hoses = awdHoses3(v, S)); const u = v.u, M = S.M, P = S.P, R = S.R, B = lmnXY(R.hose, P.y), d = R.hoseD, D = [d[0], -d[1] * LMN_KY + d[2] * LMN_KZ], T = M && M.S ? awdTour(M, S.late) : null, W = T ? T.W(S.s) : u.awW || 0, sp = T ? clamp(Math.hypot(T.at(S.s).vx, T.at(S.s).vy * 2) / 260, 0, 1) : P.z > 30 ? 1 : 0;
  v.awW0 = W; return (S.hoses = [{ W, y0: AWT.coil, x: AWT.mast[0] + 3, to: [B.x, B.y], dir: D, sc: P.sc, y: P.y, sag: S.id === 'come' ? awdSlack(S.s) : 30 * (1 - sp) * (1 - 0.85 * arOpenK(v, S.t)), dim: P.dim }]);
}
const AWD_PH0 = Math.atan2((AWT.mast[1] - AWD_AT.y) / -0.36, AWD_AT.x - AWT.mast[0]);
// its turns: where the middle of it is, a of the way along. Behind the mast where sin is under 0
const awdTurnAt = (h, a) => { const th = (h.ph0 ?? AWD_PH0) - AWD_TAU2 * h.W * a, r = AWT.r + 2.6; return { x: AWT.mast[0] + r * Math.cos(th), y: h.y0 + Math.abs(h.W) * (h.step ?? AWT.step) * a + 0.36 * r * Math.sin(th), f: Math.sin(th) }; };
// (part 1: what comes down the mast to it, part 2: the turns)
function awdCoil(LB, LF, h, t, part) {
  const n = Math.max(1, Math.ceil(Math.abs(h.W) * 26)), Q = []; for (let i = 0; i <= n; i++) Q.push(awdTurnAt(h, i / n)); let run = [], f = null; const TT = h.T || AWD_HR, put = () => { if (run.length > 1) awdPipe(f ? LF : LB, run, f ? TT : AWD_HD, 0); };
  // (down the mast to the first turn)
  if (part === 1) { const a = Q[0], top = []; for (let i = 0; i <= 18; i++) { const y = lerp(-14, a.y, i / 18), k = smooth(clamp((y - AWT.ring - 2) / (a.y - AWT.ring - 2 || 1), 0, 1)); top.push([lerp(h.x + 1.6 * Math.sin(y / 34 + t * 0.7) * clamp((AWT.ring - 14 - y) / 60, 0, 1), a.x, k), y, 3.1, 2.2 + 1.6 * Math.exp(-Math.pow((y - 143) / 60, 2))]); } awdPipe(LF, top, TT, 0); return; }
  for (const q of Q) { const g = q.f >= -0.08; if (g !== f) { const l = run[run.length - 1]; put(); run = l ? [l] : []; f = g; } run.push([q.x, q.y, 3.6, 3.1 + 0.9 * (q.x < AWT.mast[0] ? 1 : -0.6) - (g ? 0 : 1.4)]); } put(); return Q[Q.length - 1];
}
// and from there to him
function awdLine(L, h, t) {
  const e = awdTurnAt(h, 1), A = [e.x, e.y], B = h.to, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), k = 3.4, w1 = k * h.sc, s = h.sag * clamp(l / 90, 0.3, 1.2), wob = h.sag ? 0 : 0.8 * Math.sin(t * 60), C1 = [A[0] + dx * 0.34 + wob, A[1] + dy * 0.34 + s], C2 = [B[0] + h.dir[0] * (10 + 0.16 * l) * h.sc, B[1] + h.dir[1] * (10 + 0.16 * l) * h.sc + s * 0.7]; awdPipe(L, awdBez(A, C1, C2, B, Math.max(8, Math.ceil(l / 9)), 3.4, w1, 3.2, 3.2 - 3.4 * (h.dim || 0)), h.T || AWD_HR, 0);
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.artrench = {
  // something enormous goes over, a long way up, once in a while. It pays no attention
  back(q, t) { const P = FIELDS.artrench.parts; if (!P) return; const T = 34, n = Math.floor(t / T), s = (t % T) / 17; if (s < 1 && P.giant) { const x = n & 1 ? lerp(-480, 660, s) : lerp(660, -480, s), y = 8 + 40 * hash2(n, 1, 911) + 6 * Math.sin(t * 0.5); q.save(); q.beginPath(); q.rect(-20, -20, AW + 40, 190); q.clip(); q.globalAlpha = 0.34; if (n & 1) { q.translate(Math.round(x) + P.giant.width, 0); q.scale(-1, 1); q.drawImage(P.giant, 0, Math.round(y)); } else q.drawImage(P.giant, Math.round(x), Math.round(y)); q.restore(); } },
  // specks in the water, only where there's light
  front(q, t) { for (let i = 0; i < 74; i++) { const H = k => hash2(i, k, 913), z = 0.4 + 0.9 * H(1), x = ((H(2) * 760 + t * (3 + 5 * H(3)) * z + 14 * Math.sin(t * 0.3 + i)) % 700) - 30, y = ((H(4) * 420 + t * (2.4 + 3 * H(5)) * z) % 400) - 20, l = Math.exp(-Math.pow(Math.hypot((x - AWT.lamp[0]) / 1.5, y - AWT.lamp[1]) / 105, 2)) + 0.5 * (y > 220 ? awtLight(x, y) : 0); if (l < 0.12) continue; q.fillStyle = l > 0.62 ? '#aadcbf' : l > 0.3 ? '#4a9076' : '#225747'; q.fillRect(Math.round(x), Math.round(y), z > 1.05 ? 2 : 1, 1); } },
  glow(g, t) { void g; void t; },
};
// silt that comes off him while he moves: clouds along the way he's come, bigger and thinner the older they are
// (up in the air there isn't any)
const awdDry = () => { const S = typeof awdUpNow === 'function' ? awdUpNow() : null, J = S ? awdTopAt(S.s) : null; return J != null && J > 60; };
// it's never in front of any of you: whoever's been hit has to be seen
const awdSiltY = y => { const F = View.F; if (F) for (const u of F.units) if (u.side === 'hero') { const h = View.of(u).y - 1; if (h < y) y = h; } return y; };
function awdSilt(q, S, t) { const P = FIELDS.artrench.parts, L = S.pf; if (!P || !L || awdDry()) return; for (const p of L) { const u = (t - p.t) / p.life; if (u < 0 || u >= 1) continue; const g = Math.min(3, (u * 4) | 0), l = p.l, s = Math.min(2, Math.max(0, Math.round(p.s + (u > 0.4 ? 0.6 : 0)))), c = P['s' + s + g + l]; if (c) q.drawImage(c, Math.round(p.x + p.vx * (t - p.t) - c.width / 2), Math.round(p.y - 5 * (t - p.t) - c.height / 2 + (S.cam || 0) - (p.c || 0))); } }
function awdDust(S, x, y, t) {
  const L = S.pf || (S.pf = []), P = S.P; while (L.length && t - L[0].t > L[0].life) L.shift(); if (S.dt <= 0) return; const dx = x - (S.px ?? x), dy = y - (S.py ?? y), d = Math.hypot(dx, dy); S.sp = lerp(S.sp || 0, d / S.dt, 0.4); S.pd = (S.pd || 0) + d; S.px = x; S.py = y; S.pn = S.pn || 0; if (d > 90) { S.pd = 0; return; }
  while (S.pd > 21 * P.sc && L.length < 40) { S.pd -= 21 * P.sc; const i = S.pn++, H = k => hash2(i, k, 917), b = P.y > AWT.back + 6 ? awtLight(P.x, P.y) : 0.1; L.push({ c: S.cam || 0, x: x - dx * H(1) + (H(2) - 0.5) * 34 * P.sc, y: y + (H(3) - 0.35) * 62 * P.sc, vx: dx / S.dt * 0.05, t: t, life: 0.55 + 0.4 * H(4), s: P.sc > 0.95 ? 1 : 0.4, l: b > 0.55 ? 2 : b > 0.2 ? 1 : 0 }); }
}
AWD_MORE.push((S, v, t) => { const P = S.P; awdDust(S, P.x, P.y - (P.z + 52 * P.sc) * LMN_KY, t); });
// the water he cuts through, along his edges, when he's quick
const AWD_CUT = ['#0f2f27', '#1f5445', '#3f8a70', '#86c9ab', '#d2f4e0'];
function awdWash(q, S, t) { const T = S.tr; if (T.length < 4 || (S.sp || 0) < 260 || awdDry()) return; const n = clamp((S.sp - 260) / 260, 0, 1); for (const [o, w, l] of [[-50, 3.4, 0.2], [-24, 1.6, 0.13], [8, 2.2, 0.17], [38, 3, 0.2]]) { const L = []; for (const [x, y, tt, k] of T) { const u = (t - tt) / l; if (u > 1) break; if (u < 0.12) continue; if (L.length && Math.abs(L[L.length - 1][0] - x) > 44) break; L.push([x, y + o * k * (1 + 0.25 * u), w * k * n * Math.pow(1 - u, 0.7)]); } if (L.length > 2) bxStroke(q, L.reverse(), AWD_CUT, 0, 31 + o, 1); } }
// ================================================================ hooking it in
if (typeof AR_BARE !== 'undefined') AR_BARE.add('artrench');
if (typeof a6Need === 'function') a6Need('arDiver', ['artrench']);
// the mast rocks when he hits it, and the lamp on it swings: k how hard, t0 when
const awdRock = (v, t) => { const k = v.awRk; if (!k) return 0; const d = t - k.t; return d < 0 || d > 2.4 ? 0 : k.a * Math.exp(-d * 3.4) * Math.sin(d * 24); };
const awdSway = (v, t) => { const k = v.awRk, d = k ? t - k.t : 9; return 0.7 * Math.sin(t * 0.8) + (d >= 0 && d < 4 ? 1.5 * k.a * Math.exp(-d * 1.1) * Math.sin(d * 6.2) : 0); };
if (typeof View !== 'undefined') {
  const rs1 = View.reset; View.reset = function () {
    const r = rs1.apply(this, arguments), u = this.F && awdHim(this.F); if (!u) return r; const v = this.of(u); v.awRk = null; AWD_LB = AWD_LB || awdLay(60, 262, 416, -14); AWD_LF = AWD_LF || awdLay(60, 262, 416, -14); AWD_LS = AWD_LS || awdLay(700, 390, -30, -20); AWD_LS2 = AWD_LS2 || awdLay(700, 390, -30, -20); const on = () => Stage.field === 'artrench';
    awdProp(v, '!awdMast', () => AWT.mast[1], (q, t) => { if (!on()) return; const P = FIELDS.artrench.parts, S = awdNow(v, t); const C = Math.round(S.cam || 0); if (!P || S.noMast || C > 430) return; if (C) { q.save(); q.translate(0, C); } const x = Math.round(awdRock(v, t)); const H = S.rope ? [] : awdHoses(v, S), kp = awdSame(AWD_LF, H.flatMap(awdHNum).concat(Math.floor(t * 8)), t) && AWD_LF.F === S; if (!kp) { AWD_LF.F = S; awdWipe(AWD_LB); awdWipe(AWD_LF); AWD_LF.ink = AWD_LB.ink = H.length > 1; for (let p = 1; p < 3; p++) for (const h of H) if (!h.free && !(p === 1 && h.xt != null)) awdCoil(AWD_LB, AWD_LF, h, t, p); } (kp ? awdAgainL : awdShow)(AWD_LB, q, x); q.drawImage(P.mast, AWT.mast[0] - 180 + x, AWT.mast[1] - 278); q.drawImage(P.lamp, AWT.lamp[0] - 13 + x + Math.round(awdSway(v, t)), AWT.lamp[1] - 20); (kp ? awdAgainL : awdShow)(AWD_LF, q, x); if (C) q.restore(); });
    // (what's on it is in front of the mast or behind it, and so is its hose)
    for (const f of [0, 1]) awdProp(v, '!awdHose' + f, () => AWT.mast[1] + (f ? 1.2 : -1.2), (q, t) => { if (!on()) return; const S = awdNow(v, t), L = f ? AWD_LS2 : AWD_LS; if (S.noMast || S.rope) return; const H = awdHoses(v, S), N = [f]; for (const h of H) { N.push(...awdHNum(h)); if (h.to) N.push(h.to[0], h.to[1], h.dir[0] * 16, h.dir[1] * 16, h.sc * 50); N.push(h.sag || t * 100, h.y > AWT.mast[1] ? 50 : 0, (h.dim || 0) * 8); if (f) for (const D of [h.xt != null && h.drop, h.tip]) if (D) for (const e of D) N.push(e[0], e[1]); } if (awdSame(L, N, t) && L.F === S) { awdAgainL(L, q); return; } L.F = S; awdWipe(L); L.ink = H.length > 1; for (const h of H) { if (f && h.xt != null) awdPipe(L, h.drop, h.T || AWD_HR, 0); if (f && h.tip) awdPipe(L, h.tip, AWD_IR, 1.4); if (!h.off && !h.free && (h.y > AWT.mast[1] ? 1 : 0) === f) awdLine(L, h, t); } awdShow(L, q); });
    awdProp(v, '!awdSilt', () => awdSiltY(awdNow(v, View.F.t).P.y - 1.4), (q, t) => { if (!on()) return; const S = awdNow(v, t); awdSilt(q, S, t); if (!S.hide) awdWash(q, S, t); });
    awdProp(v, '!awdPool', () => 215, (q, t) => { if (!on()) return; const S = awdNow(v, t); if (S.pool) awdPool(q, S.pool, t); });
    // (the beams lie on the floor behind you, but in front of the mast)
    const bm = (n, y, x0, x1) => awdProp(v, n, () => y, (q, t) => { if (!on()) return; const S = awdNow(v, t); if (!S.beams || S.hide) return; q.save(); q.beginPath(); q.rect(x0, -60, x1 - x0, AH + 120); q.clip(); awdBeams(q, S, S.beams, t); q.restore(); }); bm('!awdBeam', 216, -40, 437); bm('!awdBeam2', 262.8, 437, AW + 40);
    // (Pressure: the lower jaw in front of whoever's in the claw)
    awdProp(v, '!awdJaw', () => { const S = awdNow(v, View.F.t), M = S.M; return M && M.id === 'press' ? M.who[0].y + 1.2 : 0; }, (q, t) => { const S = awdNow(v, t), M = S.M; if (!M || M.id !== 'press' || S.P.wr < 0.5 || S.hide) return; const g = M.who[0]; awdPaint(v, S); const B = AWD_B, [x0, y0, x1, y1] = B.b; q.save(); q.beginPath(); q.rect(g.x - 30, g.y - 15, 44, 24); q.clip(); q.drawImage(B.c, x0, y0, x1 - x0, y1 - y0, B.ox + x0, B.oy + y0, x1 - x0, y1 - y0); q.restore(); }); return r;
  };
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (!this.F) return r; if (e.type === 'awBonk') { const v = this.of(e.unit); if (v) v.awRk = { t: e.t ?? this.F.t, a: 4.4 }; } return r; };
}
