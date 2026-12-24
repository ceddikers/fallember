'use strict';
// THE CLIMBER's ultimate, THE SHORT WAY UP, as it looks (docs/plan/72-the-far-secret-bosses.md, 2.6): where they are the whole way, the party running after
// them, the grass, the rain, the chain and the rocks, the camera, the sounds, and the ring on their panel. The rules: climber2-ult-moves.js. The places: climber2-ult-place.js.

// ---------------------------------------------------------------- poses. (R: turned to the right, the way the road goes)
{
  const P = {}, A = (n, o) => { P[n] = o; }, W = (n, o) => Object.assign({}, P[n] || CL_POSES[n], o), AR = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h });
  A('cuTie', Object.assign({ ff: 7, fb: -7, drop: 5, lean: 6, tip: 12, face: 2, pa: 5 }, AR(10, -20, 9, -13, 7, -20, 8, -12))); A('cuAsk', Object.assign({ ff: 7, fb: -6, drop: 2, lean: 7, tip: -4, face: 0 }, AR(8, -29, 3, -36, 5, -20, 8, -24))); A('cuAsk2', W('cuAsk', { drop: 4, tip: 6, face: 2 }));
  A('cuCr', Object.assign({ ff: 8, fb: -8, drop: 12, lean: 6, tip: 4, face: 4 }, AR(-5, -18, -11, -13, -6, -19, -13, -15))); A('cuJp', Object.assign({ ff: 7, ffy: 15, fb: -4, fby: 13, drop: 0, lean: 3, tip: 8, face: 4 }, AR(9, -34, 12, -44, -7, -33, -10, -43)));
  A('cuSt', Object.assign({ ff: 15, fb: -14, drop: 12, lean: 5, tip: 10, face: 4, pa: 9 }, AR(11, -19, 18, -13, -10, -20, -17, -14))); A('cuFl', Object.assign({ ff: 11, ffy: 5, fb: -10, fby: 9, drop: -1, lean: 0, tip: -10, face: 2 }, AR(9, -34, 16, -42, -9, -33, -16, -41)));
  for (const n of ['cuCr', 'cuJp', 'cuSt', 'cuFl']) A(n + 'R', W(n, { fl: 0 })); A('cuLdR', W('stLd', { fl: 0, lean: 6 }));
  // blown off course: everything going round. And the back of the pack, first
  A('cuGu', Object.assign({ fl: 0, roll: -18, ff: 14, ffy: 12, fb: -12, fby: 14, lean: -4, tip: -16, face: 3 }, AR(8, -37, 15, -45, -9, -36, -17, -43))); A('cuBk', Object.assign({ fl: 0, roll: -78, piv: 20, ff: 9, ffy: 14, fb: 4, fby: 12, lean: 1, tip: 14, face: 1, pa: 4 }, AR(9, -31, 16, -35, 7, -30, 14, -37)));
  // off the end of the chain: both boots together, arms up
  A('cuBo', Object.assign({ ff: 9, ffy: -1, fb: 5, fby: 0, drop: -2, lean: -7, tip: 10, face: 4 }, AR(-4, -36, -9, -46, 6, -36, 5, -47)));
  // both hands on the pick: right back over the head; and down, with all of it behind it
  A('cuOA', Object.assign({ ff: 10, ffy: 12, fb: -8, fby: 14, drop: 0, lean: -9, tip: -8, face: 4, ax: 1, wa: 206, pa: -12 }, AR(1, -38, -5, -47, 4, -38, -2, -48))); A('cuOB', Object.assign({ ff: 17, fb: -14, fby: 2, drop: 11, lean: 15, tip: 12, face: 4, ax: 1, wa: 36, pa: 26 }, AR(13, -20, 21, -13, 12, -19, 19, -16)));
  // the last of it: their back to you, a look over the shoulder, low with the pick behind them, all the way across, and through
  A('cuBt', Object.assign({ fl: 0, ff: 6, fb: -6, drop: 1, lean: 2, tip: 8, face: 4, ax: 1, wa: 96 }, AR(8, -19, 9, -11, -6, -20, -8, -13))); A('cuLk', W('cuBt', { hf: 1, tip: 0, drop: 2 })); A('cuRd', Object.assign({ ff: 14, fb: -14, drop: 13, lean: 13, tip: 0, face: 4, ax: 1, wa: 198, pa: -10 }, AR(-8, -17, -16, -13, 10, -16, 15, -8)));
  A('cuRn', Object.assign({ run: 1, ff: 9, fb: -9, drop: 6, lean: 19, tip: -4, face: 4, ax: 1, wa: 190, pa: -8 }, AR(-8, -21, -17, -18, -5, -22, -13, -23))); A('cuCt', Object.assign({ ff: 24, fb: -22, fby: 3, drop: 13, lean: 17, tip: 4, face: 4, ax: 1, wa: -4, pa: 22 }, AR(17, -20, 27, -19, -5, -20, -14, -23))); A('cuCt2', W('cuCt', Object.assign({ wa: -150, lean: 12, drop: 12, pa: 12 }, AR(4, -30, -4, -37, -7, -19, -15, -20))));
  A('cuHi', Object.assign({ fl: 0, ff: 9, fb: -8, drop: 6, lean: -3, tip: 0, face: 4, ax: 1, wa: 92 }, AR(8, -18, 11, -10, -8, -21, -14, -16)));
  for (const n in P) CL_POSES[n] = Object.assign({}, CAST_BASE, CL_BASE, P[n]);
}
// what they do, from the first buckle to the last cut
function cuLead(C) {
  const { T, f, g, off } = C, S = CU.stamp, run = off ? 'rnB' : 'rnH', K = [], k = (t, n, d, e) => K.push(e ? [t, n, d, e] : [t, n, d]), up = (F, R = '', land = 'stLd', G) => { k(F - 0.2, 'cuCr' + R, 0.12); k(F - 0.09, 'cuJp' + R, 0.08, 'out'); k(F, 'cuSt' + R, 0.07, 'in'); k(F + 0.07, 'cuSt' + R, 0); k(F + 0.2, 'cuFl' + R, 0.12, 'out'); if (land) { k(G - 0.04, 'cuFl' + R, 0); k(G + 0.03, land, 0.07, 'in'); } };
  if (off) { k(0.2, 'ofD', 0.2); k(0.46, 'free2', 0.16); } else { k(0.16, 'cuTie', 0.16); k(0.3, 'cuAsk', 0.1, 'out'); k(0.46, 'cuTie', 0.12); } k(0.62, 'cuAsk', 0.14, 'out'); k(0.92, 'cuAsk2', 0.16); k(1.18, 'cuAsk', 0.16); k(1.24, 'cuAsk', 0); k(1.4, 'cuCr', 0.14); k(1.5, 'cuJp', 0.09, 'out'); k(S, 'cuSt', 0.09, 'in'); k(f[0] - 0.05, 'cuSt', 0); k(f[0] + 0.12, 'cuFlR', 0.16, 'out'); k(g[0] - 0.05, 'cuFlR', 0); k(g[0] + 0.04, 'cuLdR', 0.07, 'in'); k(g[0] + 0.2, run, 0.12);
  k(T[0] - 0.44, run, 0); k(T[0] - CU.rock - 0.07, 'fhA', 0.12); k(T[0] - CU.rock, 'fhB', 0.06, 'in'); k(T[0], 'fhB', 0); k(T[0] + 0.12, run, 0.11); up(f[1], '', off ? 'free2' : 'stLd', g[1]); k(g[1] + 0.12, run, 0.09); k(T[1] - 0.46, run, 0);
  k(T[1] - 0.34, 'fsA', 0.12, 'out'); k(T[1] - 0.09, 'fsA', 0); k(T[1], 'fsB', 0.08, 'in'); k(T[1] + 0.13, 'fsB', 0); up(f[2], 'R', 'cuLdR', g[2]); k(g[2] + 0.13, run, 0.09); k(T[2] - 0.74, run, 0);
  k(T[2] - 0.63, 'cuCrR', 0.1); k(T[2] - 0.5, 'cuJpR', 0.11, 'out'); k(T[2] - 0.36, 'cuJpR', 0); k(T[2] - 0.25, 'cuGu', 0.1, 'out'); k(T[2] - 0.18, 'cuGu', 0); k(T[2] - 0.05, 'cuBk', 0.12); k(T[2] + 0.07, 'cuBk', 0); k(f[3] - 0.13, 'cuFlR', 0.12, 'out'); k(f[3] - 0.07, 'cuJp', 0.04); k(f[3], 'cuSt', 0.06, 'in'); k(f[3] + 0.07, 'cuSt', 0); k(f[3] + 0.2, 'cuFl', 0.12, 'out'); k(g[3] - 0.04, 'cuFl', 0); k(g[3] + 0.03, 'cuLdR', 0.07, 'in'); k(g[3] + 0.13, run, 0.09);
  const l = T[3] - 0.38; k(l - CU.chain, run, 0); k(l - CU.chain + 0.09, 'ovU', 0.09); k(l - 0.05, 'ovU', 0); k(l + 0.07, 'cuJpR', 0.1, 'out'); k(T[3] - 0.18, 'cuBo', 0.12); k(T[3], 'cuBo', 0); k(T[3] + 0.06, 'cmF', 0.05, 'out'); k(T[3] + 0.22, 'cuFl', 0.12); k(f[4] - 0.07, 'cuJp', 0.06); k(f[4], 'cuSt', 0.06, 'in'); k(f[4] + 0.07, 'cuSt', 0); k(f[4] + 0.22, 'cuFl', 0.14, 'out');
  k(T[4] - 0.52, 'cuFl', 0); k(T[4] - 0.3, 'cuOA', 0.2); k(T[4] - 0.1, 'cuOA', 0); k(T[4], 'cuOB', 0.09, 'in'); k(T[4] + 0.15, 'cuOB', 0); k(T[4] + 0.27, 'cuJp', 0.1, 'out'); k(T[4] + 0.38, 'cuCr', 0.08); k(f[5] - 0.07, 'cuJp', 0.06, 'out'); k(f[5], 'cuSt', 0.06, 'in'); k(f[5] + 0.07, 'cuSt', 0); k(f[5] + 0.22, 'cuFlR', 0.14, 'out'); k(g[5] - 0.04, 'cuFlR', 0); k(g[5] + 0.03, 'cuLdR', 0.07, 'in');
  k(g[5] + 0.2, 'cuBt', 0.14); k(g[5] + 0.36, 'cuLk', 0.1); k(T[5] - CU.dash - 0.22, 'cuLk', 0); k(T[5] - CU.dash - 0.06, 'cuRd', 0.14, 'out'); k(T[5] - CU.dash, 'cuRd', 0); k(T[5] - CU.dash + 0.07, 'cuRn', 0.07); k(T[5] - 0.09, 'cuRn', 0); k(T[5], 'cuCt', 0.08, 'in'); return K;
}
// and after it. how: through (it hit), stop (you blocked it CLEAN), over (you blocked all of them)
const cuTail = (how, off) => (how === 'over' ? [[0.05, 'trip2', 0.05, 'out'], [0.26, 'cuFl', 0.12], [0.62, 'cuFl', 0], [0.74, 'down', 0.1, 'in'], [1.3, 'down', 0]] : how === 'stop' ? [[0.12, 'cuCt', 0], [0.26, 'cuJp', 0.12, 'out'], [0.44, 'cuCr', 0.1, 'in'], [0.62, 'cuCr', 0], [0.8, off ? 'free' : 'idle', 0.16]] : [[0.1, 'cuCt2', 0.09, 'out'], [0.22, 'cuCt2', 0], [0.36, 'skd', 0.12], [0.56, 'skd', 0], [0.76, off ? 'rnB' : 'rnH', 0.14], [1.38, off ? 'rnB' : 'rnH', 0], [1.52, off ? 'free' : 'idle', 0.14]]);
{ const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (cuIs(a) && b.def.cu === 5) { a.cuHow = a.cuFell ? 'over' : b.grade === 'clean' && b.key === 'act' ? 'stop' : 'thru'; a.move.tail = cuTail(a.cuHow, a.cu.off); } return r; }; Object.assign(MOVES.clUlt, { holdPc: true, end: 1.75 }); }

// ---------------------------------------------------------------- the road, as it is at any moment
function cuX(a, s) {          // (how far along it: they slow down as everything stops weighing anything)
  const C = a.cu, V = C.off ? CU.V2 : CU.V, r = 0.3, q = clamp((s - C.g[0]) / r, 0, 1), L = C.T[4] - C.f[4] - CU.slam, m = Math.min(s, C.f[4]) - C.g[0], u = clamp(s - C.f[4], 0, L); return m <= 0 ? 0 : m < r ? V * r * (q * q * q - q * q * q * q / 2) : V * (m - r / 2) + V * (u - u * u / (2 * L));
}
const cuV = (a, s) => (cuX(a, s + 0.01) - cuX(a, s - 0.01)) / 0.02, CU_K = 0.13, cuKick = k => { k = clamp(k, 0, 1); return (k < CU_K ? k * k / (2 * CU_K) : k - CU_K / 2) / (1 - CU_K / 2); }, cuE = k => 1 - Math.pow(1 - cuKick(k), 2.1);
function cuW(a, s) {
  const C = a.cu, { T, f, g } = C, D = CU.D, FL = 46; if (!C.xm) C.xm = [0, 1, 2, 3].map(i => cuX(a, (g[i] + f[i + 1]) / 2)).concat(cuX(a, T[4])); let Y = 5 * D, fall = false, hole = 0;
  if (s < f[0]) { fall = true; hole = 1 - Math.pow(1 - clamp((s - CU.stamp) / 0.2, 0, 1), 2); } else if (s < g[0]) { fall = true; hole = 1; Y = 5 * D * (1 - Math.pow((s - f[0]) / CU.fall, 1.7)); }
  else { Y = 0; for (let i = 1; i < 6; i++) if (s >= f[i]) { if (i !== 4) Y = (i - 1) * D + D * cuE((s - f[i]) / (g[i] - f[i])); else { const d = T[4] - CU.slam; Y = 3 * D + (D + FL) * cuE((s - f[4]) / Math.min(0.62, (d - f[4]) * 0.7)); if (s > d) Y = 4 * D + FL * (1 - Math.pow(clamp((s - d) / CU.slam, 0, 1), 1.7)); } } }
  return { Y, X: cuX(a, s), xm: C.xm, fall, hole, s, a };
}
// everybody dropping through it, and catching up: how far below where they stand
const cuDrop = (a, s) => { const C = a.cu, k = clamp((s - C.f[0]) / CU.fall, 0, 1); return s < CU.stamp || k >= 1 ? 0 : s < C.f[0] ? -7 * Math.sin(Math.PI * Math.min(1, (s - CU.stamp) / 0.3)) : k < 0.3 ? 62 * Math.pow(k / 0.3, 1.5) : k < 0.8 ? lerp(62, -34, smooth((k - 0.3) / 0.5)) : -34 * (1 - Math.pow((k - 0.8) / 0.2, 1.8)); };
CluRoad.at = t => {
  const F = View.F, v = F && F.clOn ? clVis() : null; if (!v) return null; const a = F.act, L = v.cuL; if (cuIs(a) && a.actor === v.u && !(a.done && a.bi < 6)) { const C = jgClock(v, a, t); if (C.s >= CU.stamp && C.s < a.cu.g[5]) { v.cuL = { W: cuW(a, C.s), t }; return v.cuL.W; } if (C.s >= a.cu.g[5] || C.s < CU.stamp) { v.cuL = null; return null; } }
  if (L && t >= L.t) { const k = (t - L.t) / 0.7; if (k < 1 && !F.over || k < 1 && F.over === 'lost') return Object.assign({}, L.W, { Y: lerp(L.W.Y, 5 * CU.D, smooth(k)), fall: false, hole: 0, end: k }); } v.cuL = null; return null;          // (it ended early: the ground they started on comes back up under them)
};
const cuNow = () => { const v = clVis(), W = CluRoad.now; return W && v ? W : null; };

// ---------------------------------------------------------------- where they are: from one place to the next, [when, x, up off the ground, how much nearer you, how, how high on the way]
function cuPath(v, a) {
  const C = a.cu, { T, f, g } = C, TG = C.W.map((h, i) => (i < 5 && a.blows[i] && a.blows[i].tgt) || h), who = TG.map(h => h.id).join(); if (C.path && C.pathW === who) return C.path; C.pathW = who; const X = v.u.x, Y = v.u.y, G = TG.map(h => ({ x: h.x, y: h.y - Y + 2 })), A = C.A || TG[2], K = [[0, X, 0, 0]], k = (...q) => K.push(q), S = CU.stamp, stamp = (F, x, gy) => { k(F - 0.2, x - 4, 0, gy, 1); k(F - 0.08, x - 1, 17, gy, 'o'); k(F, x, 0, gy, 'i'); };
  k(1.4, X, 0, 0); k(1.51, X, 26, 0, 'o'); k(S, X, 0, 0, 'i'); k(f[0], X, 0, 0); k(g[0], 122, 0, 14, 's', 84); k(g[0] + 0.1, 124, 0, 14); k(T[0] - 0.42, 440, 0, 12, 's'); k(T[0], 462, 0, 10, 1); stamp(f[1], 478, 6);
  k(g[1], 528, 0, G[1].y, 1, 84); k(T[1] - 0.4, 536, 0, G[1].y, 1); k(T[1], G[1].x + 30, 0, G[1].y, 1.25); k(T[1] + 0.13, G[1].x - 46, 0, G[1].y, 'o'); k(f[2] - 0.12, G[1].x - 118, 0, G[1].y * 0.4, 's'); k(f[2] - 0.06, 98, 13, 6, 'o'); k(f[2], 98, 0, 6, 'i');
  const J = T[2] - 0.6, gx = G[2].x; k(g[2], 104, 0, 8, 1, 74); k(J, 112, 0, 8, 1); k(T[2] - 0.3, A.x + 14, 116, A.y - Y + 2, 'o'); k(T[2] - 0.17, Math.max(A.x, gx) + 66, 100, (A.y + TG[2].y) / 2 - Y, 's'); k(T[2], gx + 5, 27, G[2].y, 'i'); k(T[2] + 0.07, gx + 6, 25, G[2].y); k(f[3], gx + 116, 0, 4, 1, 30);
  const l = T[3] - 0.38, c = l - CU.chain, B = -44; k(g[3], 404, 0, B, 1, 66); k(c, 424, 0, B, 1); k(l, 436, 88, B, 1); k(T[3] - 0.17, G[3].x + 74, 132, G[3].y - 10, 'o'); k(T[3], G[3].x + 11, 25, G[3].y, 'i'); k(T[3] + 0.07, G[3].x + 12, 23, G[3].y); k(f[4], G[3].x + 110, 0, 6, 1, 34);
  k(f[4] + 0.5, 404, 92, G[4].y * 0.5, 'o'); k(T[4] - 0.46, 396, 98, G[4].y * 0.6, 's'); k(T[4] - CU.slam + 0.04, G[4].x + 48, 92, G[4].y, 's'); k(T[4], G[4].x + 32, 0, G[4].y, 'i'); k(T[4] + 0.17, G[4].x + 33, 0, G[4].y); k(T[4] + 0.36, 392, 0, 4, 1, 30); k(f[5] - 0.07, 396, 15, 2, 'o'); k(f[5], 398, 0, 2, 'i');
  k(g[5], 588, 0, 0, 1, 60); k(T[5] - CU.dash, 594, 0, 0, 'o'); k(T[5] - CU.dash * 0.5, 372, 0, G[5].y * 0.5, 1.25); k(T[5] - 0.2, 350, 0, G[5].y * 0.7, 's'); k(T[5], G[5].x + 35, 0, G[5].y, 1.6); return (C.path = K);
}
function cuGo(K, s) {
  let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; const p = K[i], q = K[i + 1]; if (!q) return { x: p[1], up: p[2], gy: p[3] }; const z = clamp((s - p[0]) / (q[0] - p[0]), 0, 1), e = q[4], o = e === 'o' ? 1 - (1 - z) * (1 - z) : e === 'i' ? z * z : e === 's' ? smooth(z) : e > 1 ? Math.pow(z, e) : z, h = q[5] || 0;
  // (in the air they go up slowing and come down quickening, and across at the same speed all the way)
  const air = e === 'o' && q[2] > p[2] || e === 'i' && q[2] < p[2]; return { x: lerp(p[1], q[1], air && e === 'i' ? z * 0.35 + o * 0.65 : o), up: lerp(p[2], q[2], o) + 4 * h * z * (1 - z), gy: lerp(p[3], q[3], air ? smooth(z) : o) };
}
{
  const w0 = clWhere2; clWhere2 = function (v, a, s, w) {
    if (!cuIs(a)) return w0(v, a, s, w); const C = a.cu, K = cuPath(v, a), X = v.u.x, G = C.W[5], gy = G.y - v.u.y + 2;
    if (a.done && a.bi < 6 && w >= 0) { const q = cuGo(K, a.lastL - a.t0), k = smooth(clamp(w / 0.6, 0, 1)); return { x: lerp(q.x, X, k), up: q.up * (1 - Math.pow(clamp(w / 0.4, 0, 1), 2)), gy: q.gy * (1 - k) }; }
    if (w >= 0 && s >= C.T[5]) {
      const x0 = G.x + 35; if (a.cuHow === 'over') { const k = clamp((w - 0.06) / 0.64, 0, 1), b = clamp((w - 0.7) / 0.26, 0, 1); return { x: lerp(x0, X - 12, 1 - Math.pow(1 - k, 1.3)) + 12 * b, up: 58 * 4 * k * (1 - k) + 7 * 4 * b * (1 - b), gy: gy * (1 - k), fl: 1 }; }
      if (a.cuHow === 'stop') { const k = clamp((w - 0.12) / 0.3, 0, 1), m = smooth(clamp((w - 0.56) / 0.3, 0, 1)); return { x: lerp(lerp(x0, X - 60, 1 - Math.pow(1 - k, 1.4)), X, m), up: 30 * 4 * k * (1 - k) + 8 * 4 * m * (1 - m), gy: gy * (1 - k), fl: 1 }; }
      const e = G.x - 100, k = w < 0.12 ? lerp(x0, G.x - 66, w / 0.12) : lerp(G.x - 66, e, clOutE(w, 0.12, 0.34)), m = smooth(clamp((w - 0.68) / 0.74, 0, 1)); return { x: lerp(k, X, m), up: 0, gy: gy * (1 - m) + 15 * Math.sin(Math.PI * m), fl: w > 0.68 && w < 1.44 ? 0 : 1 };
    }
    const q = cuGo(K, s); q.up -= cuDrop(a, s); return q;
  };
}

// ---------------------------------------------------------------- as each frame is drawn: rolling as they fall, upside down in the air with a hand up, and feet that go as fast as the ground does
const cuSpan = (s, t0, t1, i, o) => smooth(clamp((s - t0) / i, 0, 1)) * (1 - smooth(clamp((s - t1 + o) / o, 0, 1)));
{
  const s0 = clState2; clState2 = function (v, p, t, a, C) {
    s0(v, p, t, a, C); const F = View.F, u = v.u, d = clamp(t - (v.cuT == null ? t : v.cuT), 0, 0.1); v.cuT = t; cuProps(F, v);
    v.cuDn = clamp((v.cuDn || 0) + (u.clTrip && !a && !u.down ? 1 : -1) * d * 8, 0, 1); if (v.cuDn > 0 && !a) { clTo(p, CL_POSES.down, smooth(v.cuDn)); p.face = t % 2.6 < 1.9 ? 3 : 2; p.ffy += 1.5 * Math.max(0, Math.sin(t * 5)); }
    // full: it's coming, and they can't keep still
    if (!a && u.clU >= CU_MAX && !u.down && !u.broken && !u.clTea && !u.clStuck && !u.clFelled && !u.clTrip) { const h = Math.abs(Math.sin(t * 7)); p.air += 3.5 * h; p.drop += 2 * (1 - h); p.ffy += Math.sin(t * 7) > 0 ? 5 * h : 0; p.fby += Math.sin(t * 7) > 0 ? 0 : 5 * h; if (p.face === 0) p.face = 4; }
    if (!cuIs(a)) { if (v.cuSh) { v.shK = null; v.cuSh = false; } return; } const s = C.s, K = a.cu, { T, f, g } = K, W = cuW(a, s), D = v.clD || (v.clD = { x: v.x, y: v.y, d: 0 }), up = v.clAt ? v.clAt.up : 0;
    if (s < T[5] && C.w < 0 || a.cuHow === 'over') { v.shK = clamp(1 - Math.abs(up) / 110, 0.25, 1) * (s > CU.stamp && s < g[0] ? 0 : 1); v.cuSh = true; } else v.shK = null;
    if (s > f[0] && s < g[0]) { const k = (s - f[0]) / CU.fall; p.fl = 0; p.roll = Math.round((720 * smooth(clamp((k - 0.06) / 0.9, 0, 1))) / 15) * 15 % 360; p.piv = 24; }
    // nothing weighs anything: over they go, and up goes a hand
    { const t0 = f[4] + 0.16, k = smooth(clamp((s - t0) / 0.42, 0, 1)), b = smooth(clamp((s - T[4] + 0.44) / 0.28, 0, 1)); if (s > t0 && s < T[4]) { p.piv = 26; p.roll = Math.round((180 * k + 180 * b) / 6) * 6 % 360; const h = k * (1 - smooth(clamp((s - T[4] + 0.52) / 0.12, 0, 1))); if (h > 0.02) { p.rEx = lerp(p.rEx, 11, h); p.rEy = lerp(p.rEy, -29, h); p.rHx = lerp(p.rHx, 17 + 4 * Math.sin(s * 19), h); p.rHy = lerp(p.rHy, -38, h); if (h > 0.5) p.face = 2; p.ffy += 3 * Math.sin(s * 5) * h; p.fby -= 3 * Math.sin(s * 5) * h; } } }
    if (s > T[2] - 0.34 && s < T[2] - 0.1) { p.rHx += 5 * Math.sin(s * 44); p.rHy += 4 * Math.cos(s * 44); p.lHx += 5 * Math.cos(s * 44); p.lHy += 4 * Math.sin(s * 44); }
    if (s > g[5] + 0.3 && s < T[5] - CU.dash && p.fl > 0.5) { p.lean += Math.round(Math.sin(s * 80)) * 0.7; p.rHx -= 1; }
    if (a.cuHow === 'over' && C.w > 0.1 && C.w < 0.72) { p.piv = 22; p.roll = Math.round(-360 * smooth((C.w - 0.1) / 0.6) / 15) * 15; }
    if (p.run > 0.02 && s > g[0] && s < f[4]) { const w = 0.5 * (W.X + v.x), was = v.cuD == null ? w : v.cuD; v.cuD = w; D.d = Math.max(was, w) - 1; D.x = v.x - 1; D.y = v.y; v.clFn = v.clFn == null ? null : Math.floor(D.d / 40) === v.clFn ? v.clFn : v.clFn; } else if (p.run > 0.02 && s > T[5] - CU.dash && s < T[5]) { D.d = 330 * (s - T[5] + CU.dash) + 4000; D.x = v.x - 1; D.y = v.y; } else v.cuD = null;
  };
}
// the dust their boots kick up is left behind with the ground it came from
FX_KINDS.cuDust = function (q, e, u, dt) {
  const W = cuNow(), a = e.a; if (e.X0 == null) { e.X0 = cuX(a, e.t0 - a.t0); e.Y0 = cuW(a, e.t0 - a.t0).Y; } const X = W ? W.X : e.X1 || e.X0, Y = W ? W.Y : 5 * CU.D; e.X1 = X; const ox = (e.X0 - X) * CluRoad.sp(clamp(e.y, FLOOR_TOP, AH)), oy = Y - e.Y0;
  // (small round clouds, lit from above, rolling out along the ground and going to bits)
  for (let i = 0; i < e.n; i++) {
    const h = k => jgH(i, Math.round(e.x) + k, 5), k = clamp(dt / e.life * (0.75 + 0.5 * h(1)), 0, 1); if (k >= 1) continue; const go = 1 - (1 - k) * (1 - k), x = Math.round(e.x + ox + (h(2) - 0.5) * 26 - e.dir * (5 + 22 * h(3)) * go), y = Math.round(e.y + oy - 1 - (2 + 7 * h(4)) * go), r = (1.4 + 3 * h(6)) * (0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.2)));
    for (let b = -Math.ceil(r); b <= Math.ceil(r); b++) for (let c = -Math.ceil(r * 1.25); c <= Math.ceil(r * 1.25); c++) { const d = Math.hypot(c / 1.25, b) / r; if (d > 1 || bayer(x + c, y + b) < k * 1.5 - 0.45 + 0.25 * d) continue; q.fillStyle = e.cols[b < -r * 0.25 && d > 0.35 ? 0 : b > r * 0.4 ? 2 : 1]; q.fillRect(x + c, y + b, 1, 1); }
  }
};
const CU_DUST = [['#a08078', '#7c5c60', '#5c4450'], ['#b05c38', '#80402c', '#50241c'], ['#7c90a8', '#4c5c70', '#303c50'], ['#c8bce0', '#9484b8', '#685a8c'], ['#a0b070', '#6c7c50', '#544c50'], ['#b8b0b0', '#88808c', '#5c5464']];
const cuDust = (a, s, x, y, n = 6, dir = 1) => { const W = cuW(a, s), i = clamp(Math.round(W.Y / CU.D), 0, 5); return Fx.kind('cuDust', { a, x, y, n, dir, cols: CU_DUST[i], t0: a.t0 + s, life: 0.5 }); };
{ const d0 = Fx.dust; Fx.dust = function (o) { const W = cuNow(), F = View.F; if (!W || W.end != null || !F.act || !cuIs(F.act) || o.t0 == null && !F.t) return d0.apply(this, arguments); const v = clVis(), s = o.t0 == null ? W.s : Math.max(W.s, W.s + (o.t0 - View.F.t)); return v && s < F.act.cu.g[5] ? cuDust(F.act, s, o.x, o.y, Math.min(7, o.n || 4), o.dir || 1) : d0.apply(this, arguments); }; }

// ---------------------------------------------------------------- the party: down with them, and then after them, on their own feet
function cuParty(v, R, t) {
  const F = View.F, W = cuNow(), a = F.act, p = R.p; if (!W || W.end != null || !cuIs(a) || !p) return; const s = W.s, { T, f, g } = a.cu, i0 = v.u.y * 1.7, wob = jgH(Math.round(v.u.y), 3, 8);
  let run = 0, air = 0, lift = 0, squash = 0, fallK = 0; for (let i = 0; i < 4; i++) run = Math.max(run, cuSpan(s, g[i] + 0.05, f[i + 1] - 0.02, 0.12, 0.08)); if (s < g[0]) { lift = -cuDrop(a, s); air = clamp((s - CU.stamp) / 0.1, 0, 1) * (1 - clamp((s - g[0] + 0.05) / 0.05, 0, 1)); fallK = air; }
  for (const i of [1, 2, 3, 5]) if (s >= f[i] && s < g[i]) { const k = (s - f[i]) / (g[i] - f[i]), q = Math.pow(cuKick(k), 0.86); lift = (46 + 12 * wob) * 4 * q * (1 - q); air = Math.sin(Math.PI * Math.min(1, k * 1.05)); }
  if (s >= f[4] && s < T[4]) { const d = T[4] - CU.slam, k = clamp((s - f[4]) / 0.5, 0, 1), h = 40 + 22 * wob + 5 * Math.sin(s * 3 + i0); lift = h * (1 - Math.pow(1 - cuKick(k), 2)); air = k; if (s > d) { lift *= 1 - Math.pow((s - d) / CU.slam, 1.8); air = 1; } }
  for (let i = 0; i < 5; i++) { const G = i === 4 ? T[4] : g[i], z = s - G; if (z >= 0 && z < 0.16) squash = Math.max(squash, 1 - z / 0.16); const y = f[i + 1] - s; if (y > 0 && y < 0.07) squash = Math.max(squash, 0.5 * (1 - y / 0.07)); }
  v.cuShK = clamp(1 - Math.abs(lift) / 80, 0.2, 1) * (fallK > 0 ? 0 : 1); v.cuShT = t; if (v.u.down) lift += 17 * smooth(clamp((s - CU.stamp) / 0.3, 0, 1)) * (1 - smooth(clamp((s - g[5]) / 0.4, 0, 1))) + 1.5 * Math.sin(s * 3.3 + i0) * clamp((s - CU.stamp) / 0.3, 0, 1) * (1 - clamp((s - g[5]) / 0.4, 0, 1)); R.dy = (R.dy || 0) - Math.round(lift); if (v.u.down) return;
  const ph = W.X / 23 + i0, S = Math.sin(ph), c = Math.cos(ph), ped = s * 15 + i0, S2 = Math.sin(ped), C2 = Math.cos(ped); R.dx = (R.dx || 0) + Math.round(run * 3 * Math.sin(s * 2.1 + i0));
  if ('ff' in p) {
    if (run > 0) { p.ff = lerp(p.ff, 2 + 9 * S, run); p.fb = lerp(p.fb, -1 - 9 * S, run); p.ffy = lerp(p.ffy || 0, Math.max(0, 5 * c), run); p.fby = lerp(p.fby || 0, Math.max(0, -5 * c), run); p.drop += run * (0.6 + 1.5 * Math.abs(c)); p.lean += run * 4; p.rHx -= run * 3 * S; p.lHx += run * 3 * S; }
    if (air > 0) { p.ff = lerp(p.ff, 5 + 5 * S2, air); p.fb = lerp(p.fb, -4 - 5 * S2, air); p.ffy = lerp(p.ffy || 0, 5 + 5 * C2, air); p.fby = lerp(p.fby || 0, 5 - 5 * C2, air); p.lean -= 3 * air; p.lHy -= 9 * air; p.lHx -= 3 * air; } p.drop += 5 * squash;
  } else if ('sLf' in p) {
    const m = (p.sLf + p.sRf) / 2; if (run > 0) { p.sLf = lerp(p.sLf, m + 11 * S, run); p.sRf = lerp(p.sRf, m - 11 * S, run); p.sLu = lerp(p.sLu || 0, Math.max(0, 6 * c), run); p.sRu = lerp(p.sRu || 0, Math.max(0, -6 * c), run); p.sth -= run * (0.5 + 1.2 * Math.abs(S)); p.leanF = (p.leanF || 0) + 0.5 * run; p.hLf -= run * 4 * S; p.hRf += run * 4 * S; }
    if (air > 0) { p.sLf = lerp(p.sLf, m + 5 + 6 * S2, air); p.sRf = lerp(p.sRf, m - 5 - 6 * S2, air); p.sLu = lerp(p.sLu || 0, 6 + 5 * C2, air); p.sRu = lerp(p.sRu || 0, 6 - 5 * C2, air); p.leanF = (p.leanF || 0) - 0.3 * air; } p.crouch = (p.crouch || 0) + 4 * squash;
  } else { p.air = (p.air || 0) + run * 3.4 * Math.abs(S); p.drop = (p.drop || 0) + run * 1.2 * (1 - Math.abs(S)) + 4 * squash; p.lean = (p.lean || 0) + run * 4 - 2 * air; p.tip = (p.tip || 0) + run * 4 - 5 * air; }
}
{ const po0 = View.poseOf; View.poseOf = function (v, t) { const R = po0.apply(this, arguments), F = this.F; if (F && F.clOn && R && v.u.side === 'hero') cuParty(v, R, t); return R; }; }
// (their shadow goes when the ground does, and so does the red mark: no floor under them, nothing to put it on)
{ const g0 = View.tagOf; View.tagOf = function (v, t) { const r = g0.apply(this, arguments); if (v.u.side === 'hero') { if (v.cuShT === t) { v.shK = v.cuShK; v.cuSh = true; } else if (v.cuSh) { v.shK = null; v.cuSh = false; } } return r; }; }
{ const af0 = View.drawAimFloor; View.drawAimFloor = function () { const W = cuNow(); if (W && this.F.act && cuIs(this.F.act) && W.end == null && ![0, 1, 2, 3, 4, 5].some(i => Math.abs(CluRoad.oyOf(i, W)) < 4)) return; return af0.apply(this, arguments); }; }
if (typeof ART !== 'undefined' && ART.clpack) { const s0 = ART.clpack.state; ART.clpack.state = function (v, p, t) { s0.apply(this, arguments); const W = cuNow(); if (W && v.alpha > 0) { const oy = CluRoad.oyOf(5, W); if (Math.abs(oy) > AH) { v.alpha = 0; v.shK = 0; } else { v.y += oy; v.ord = { t, y: v.y }; } } }; }          // (it stays where it was put)

// ---------------------------------------------------------------- what's in the places
const CU_GRASS = ['#46190f', '#5a2315', '#7a381f', '#a65a2c', '#dc9c50'];
function cuGrass(q, a, W, y, seed, back) {          // (one row of it, across the whole stage, in tufts. It leans with the wind, and it opens round whatever is going through it)
  const oy = CluRoad.oyOf(1, W); if (Math.abs(oy) > AH || W.fall) return; const X = (W.X - W.xm[1]) * CluRoad.sp(y), v = clVis(), s = W.s, T = a.cu.T[1], k0 = smooth(clamp((s - T + 0.4) / 0.12, 0, 1)) * (1 - smooth(clamp((s - T - 0.12) / 0.2, 0, 1))), vx = v ? v.x : 0, near = v ? Math.abs(v.y - y) < 26 : false, st = back ? 3.6 : 2.7, n0 = Math.floor((X - 12) / st), n1 = Math.ceil((X + AW + 12) / st);
  for (let i = n0; i <= n1; i++) {
    const h = k => jgH(i, seed, k), t = 0.5 + 0.5 * Math.sin(i * 0.37 + seed * 2.3) * Math.sin(i * 0.11 + seed), x = i * st - X + 2.4 * (h(1) - 0.5), tall = ((back ? 8 : 15) + (back ? 6 : 11) * h(2)) * (0.62 + 0.6 * t), yy = y + oy + Math.round(2 * h(4)); let H = tall, ln = -4 - 5 * (0.5 + 0.5 * Math.sin((i * st - X) * 0.021 - s * 4.2 + y * 0.05)) - 3 * h(3);
    if (k0 > 0 && near) { const d = x - vx - 4, m = k0 * clamp(1 - Math.abs(d) / 50, 0, 1); ln += (d < 0 ? -1 : 1) * 24 * m; H *= 1 - 0.45 * m; }
    const gust = 0.5 + 0.5 * Math.sin(x * 0.021 - s * 4.2 + y * 0.05), lit = h(5) * 0.45 + gust * 0.55; for (let l = 0; l < H; l += 3) { const k = l / H; q.fillStyle = CU_GRASS[k < 0.34 ? 0 : k < 0.62 ? 1 : k < 0.86 ? 1 + (lit > 0.5 ? 1 : 0) : 2 + (lit > 0.46 ? 1 : 0) + (lit > 0.8 ? 1 : 0)]; q.fillRect(Math.round(x + ln * k * k), Math.round(yy - l - 3), k < 0.5 ? 2 : 1, 4); }
    if (h(6) < 0.05 && !back) { q.fillStyle = CU_GRASS[4]; q.fillRect(Math.round(x + ln), Math.round(yy - H - 3), 2, 4); }
  }
}
function cuRock(q, x, y, r, ang, C, seed = 1) { const c = Math.cos(ang), s = Math.sin(ang); for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const A = Math.atan2(j, i) - ang, R = r * (0.86 + 0.16 * Math.sin(A * 3 + seed) + 0.1 * Math.sin(A * 5 + seed * 2)), d = Math.hypot(i, j); if (d > R) continue; const u = (i * c + j * s) / r, w = (j * c - i * s) / r, e = d > R - 1.3, l = -0.55 * i / r - 0.75 * j / r + 0.35 * Math.sign(u * 0.8 + w * 0.4); q.fillStyle = C[e ? 0 : clamp(Math.round(2 + 1.7 * l), 1, 4)]; q.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } }
// the chain rail, broken off and hanging in the air by nothing: they go up it as it goes by
function cuChain(q, a, W, v) {
  const oy = CluRoad.oyOf(3, W); if (Math.abs(oy) > AH) return; const s = W.s, T = a.cu.T[3], l = T - 0.38, c = l - CU.chain, y = v.u.y - 44, dX = cuX(a, l) - cuX(a, c), n = 27, back = cuX(a, s) - cuX(a, c), at = k => { const x0 = 424 + (dX + 12) * k; return { x: x0 - back, y: y + 1 - 88 * k + 13 * 4 * k * (1 - k) * (s > c && s < l ? 0.55 + 0.45 * Math.abs(k - (s - c) / CU.chain) : 1) }; };
  if (at(1).x < -30 || at(0).x > AW + 40) { if (at(0).x > AW + 40 || at(1).x < -30) return; } const C = ['#120e22', '#362c50', '#64567c', '#9888ac', '#d0c4dc'];
  const post = (x, h, w) => { for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) { const t = j < 4 || j > h - 3 ? 1 : 0, e = Math.abs(i) > w - 1.5 + t; if (e && !t) continue; q.fillStyle = C[Math.abs(i) === w ? 0 : clamp(Math.round(2.2 - i / w * 1.3 + (jgH(i, j >> 2, 3) - 0.5)), 0, 4)]; q.fillRect(Math.round(x + i), Math.round(y + oy - j), 1, 1); } };
  const A = at(0), B = at(1); post(A.x - 6, 22, 5); for (let j = 0; j < 104 - 6; j++) { const w = 6 + (j < 7 ? 3 : 0) + (j > 88 ? 2 : 0) - (j > 92 ? Math.round(5 * jgH(j, 1, 2)) : 0); for (let i = -w; i <= w; i++) { q.fillStyle = C[Math.abs(i) >= w - 0.5 ? 0 : clamp(Math.round(2.3 - i / w * 1.4 + (jgH(i >> 1, j >> 3, 4) - 0.5) * 0.9 - (j % 17 < 1 ? 1.4 : 0)), 0, 4)]; q.fillRect(Math.round(B.x + 7 + i), Math.round(y + oy - j), 1, 1); } }
  // (link by link: one flat, one on its edge)
  for (let i = 0; i < n; i++) {
    const p = at((i - 0.1) / n), z = at((i + 1.1) / n), L = Math.hypot(z.x - p.x, z.y - p.y), r = i % 2, o = r ? 1.4 : 3, run = fn => { for (let j = 0; j <= L; j += 0.5) { const k = j / L; fn(Math.round(lerp(p.x, z.x, k)), lerp(p.y, z.y, k) + oy, o * Math.pow(Math.sin(Math.PI * clamp(k, 0.03, 0.97)), 0.45)); } }, dot = (x, y, h, c) => { q.fillStyle = c; q.fillRect(x, Math.round(y), 1, h); };
    run((x, y, w) => dot(x, y - w - 1, Math.round(w * 2) + 4, C[0])); run((x, y, w) => { dot(x, y - w, 1, C[4]); dot(x, y - w + 1, 1, C[r ? 3 : 2]); dot(x, y + w, 2, C[2]); });
  }
}
function cuRain(q, W) {
  const oy = CluRoad.oyOf(2, W), k = clamp(1 - Math.abs(oy) / 300, 0, 1), s = W.s; if (k <= 0) return; const a = View.F.act, G = a.cu.T[2], gust = cuSpan(s, G - 0.36, G + 0.1, 0.06, 0.2), n = 120; for (let i = 0; i < n; i++) { const h = j => jgH(i, 7, j), sp = 620 + 260 * h(1), L = 9 + 12 * h(2) + 10 * gust, dx = -0.5 + 1.9 * gust, y = ((h(3) * 460 + s * sp + (W.Y - 2 * CU.D)) % 460) - 50, x = (((h(4) * 760 - s * 240 + gust * 210 * (s - G + 0.36) * 3) % 760) + 760) % 760 - 60; q.globalAlpha = k * (0.3 + 0.4 * h(5)); q.fillStyle = h(5) > 0.75 ? '#c8e4f4' : '#6c90ac'; for (let j = 0; j < L; j += 2) q.fillRect(Math.round(x + dx * j), Math.round(y + j), 1, 2); if (h(6) < 0.3 && y > 180) { q.fillRect(Math.round(x + dx * L) - 2, Math.round(y + L), 1, 1); q.fillRect(Math.round(x + dx * L) + 2, Math.round(y + L), 1, 1); } }
  // the wind, when it comes: long strokes that curl over at the end
  if (gust > 0.02) for (let i = 0; i < 7; i++) { const h = j => jgH(i, 3, j), z = (s - G + 0.4) * (2.6 + h(1)) - 0.12 * i, x0 = -80 + z * 480, y0 = 60 + 34 * i + 16 * h(2), L = 120 + 60 * h(3); q.fillStyle = i % 2 ? '#a4c8dc' : '#e8f8ff'; for (let j = 0; j < L; j += 2) { const k2 = j / L, e = clamp((k2 - 0.72) / 0.28, 0, 1), an = e * 4.4; q.globalAlpha = gust * 0.75 * Math.sin(Math.PI * Math.min(1, k2 * 1.1 + 0.05)); q.fillRect(Math.round(x0 + Math.min(j, L * 0.72) + 13 * Math.sin(an) * (e > 0 ? 1 : 0)), Math.round(y0 + 5 * Math.sin(j * 0.03 + i) - 13 * (1 - Math.cos(an)) * (e > 0 ? 1 : 0)), 2, k2 > 0.3 && k2 < 0.7 ? 2 : 1); } } q.globalAlpha = 1;
}
// what comes loose when nothing weighs anything, and all falls down again at once
function cuFloat(q, a, W, near) {
  const oy = CluRoad.oyOf(4, W); if (Math.abs(oy) > AH) return; const s = W.s, { T, f } = a.cu, d = T[4] - CU.slam, t0 = f[4] + 0.18, X = (W.X - W.xm[4]), C = [['#140a1e', '#4a3450', '#80566c', '#b88c88', '#e8c8b0'], ['#141c10', '#34482c', '#5c7c3c', '#9cc060', '#e0f09c']];
  for (let i = near ? 0 : 1; i < 26; i += 2) { const h = k => jgH(i, 11, k), y = near ? 338 + 16 * h(2) : 214 + 30 * h(2), x = 30 + 580 * h(1) - X * CluRoad.sp(y), k = clamp((s - t0 - 0.3 * h(3)) / 0.8, 0, 1), up = (30 + 90 * h(4)) * (1 - (1 - k) * (1 - k)), dn = clamp((s - d) / (CU.slam + 0.05), 0, 1), z = up * (1 - dn * dn), r = (near ? 4 : 3) + Math.round(4 * h(5)), b = clamp((s - T[4] - 0.03) / 0.2, 0, 1); if (s > T[4] + 0.5) continue; if (z < 0.5 && k <= 0) continue; const Y = y + oy - z - 7 * 4 * b * (1 - b); if (h(6) < 0.35) for (let j = 0; j < 9; j++) { q.fillStyle = C[1][1 + (j >> 1) % 4]; q.fillRect(Math.round(x + 3 * Math.sin(j * 0.5 + s * 5)), Math.round(Y - j), 2, 1); } else cuRock(q, x, Y - r, r, s * (1 + 2 * h(7)) * (h(8) < 0.5 ? 1 : -1) * (dn > 0 ? 0.2 : 1), C[h(6) < 0.6 ? 1 : 0], i); }
}
// the ground they were standing on, going down with them
function cuBits(q, a, W, near) {
  const s = W.s, t0 = CU.stamp; if (!W.fall) return; const C = ['#1c1420', '#4a3c44', '#7c6c6c', '#b0a090', '#e0d0b0'], k0 = (s - a.cu.f[0]) / CU.fall; for (let i = near ? 0 : 1; i < 30; i += 2) { const h = k => jgH(i, 17, k), an = h(1) * 6.28, r = 0.3 + 0.7 * Math.sqrt(h(2)), x = CluRoad.HO.x + CluRoad.HO.rx * 0.95 * r * Math.cos(an), y = CluRoad.HO.y + CluRoad.HO.ry * 0.9 * r * Math.sin(an); if (near !== (y > 292 ? 1 : 0)) continue; const z = s - t0 - 0.12 * h(3), R = 4 + Math.round(6 * h(4)); if (z < 0) continue; const up = 20 * h(5) * Math.sin(Math.min(Math.PI, z * 9)), dy = k0 > 0 ? cuDrop(a, s) + (60 + 170 * h(6)) * (h(7) - 0.62) * Math.min(1, k0 * 2) * 1.6 : 90 * z * z * 4 * h(6); if (k0 > 0.9) continue; cuRock(q, x + (h(8) - 0.5) * 40 * z, y - up + dy, R, z * (4 + 5 * h(9)) * (h(5) < 0.5 ? 1 : -1), C, i); }
  // going past them: how fast it is
  if (k0 > 0.08 && !near) for (let i = 0; i < 12; i++) { const h = k => jgH(i, 23, k), x = 20 + 600 * h(1), L = 26 + 60 * h(2), y = (h(3) * 520 - (W.Y * (0.8 + 0.5 * h(4)) * -1)) % 520, Y = ((y % 520) + 520) % 520 - 90; q.globalAlpha = 0.4 * clamp(k0 * 3, 0, 1); q.fillStyle = i % 3 ? '#e8d8e8' : '#a4e87c'; for (let j = 0; j < L; j += 3) if (h(5 + (j >> 3)) > 0.18) q.fillRect(Math.round(x), Math.round(Y + j), 1, 3); } q.globalAlpha = 1;
}
const CU_STONE = ['#120c18', '#4a3240', '#7c5c64', '#b0908c', '#e8ccb8'];
function cuStone(q, a, W, v) {          // (a loose one on the first road: it comes to their heel, and then it comes to you)
  const s = W.s, K = a.cu.T[0], t0 = K - CU.rock, gy = v.u.y + 11, h = a.blows[0].tgt || a.cu.W[0]; if (s < a.cu.g[0] || s > K + 0.02 || W.fall) return; if (s < t0) { const x = 447 + (cuX(a, t0) - cuX(a, s)) * CluRoad.sp(gy); if (x < AW + 14) cuRock(q, x, gy - 6, 7, 0.7 - (cuX(a, t0) - cuX(a, s)) * 0.002, CU_STONE, 2); return; }
  const k = clamp((s - t0) / CU.rock, 0, 1), e = Math.pow(k, 0.92), x = lerp(447, h.x + 12, e), y = lerp(gy - 8, h.y - 27, e) - 4 * 26 * k * (1 - k); for (let i = 1; i < 6; i++) { const z = clamp(k - i * 0.05, 0, 1), f = Math.pow(z, 0.92); if (z > 0) { q.globalAlpha = 0.5 - i * 0.08; q.fillStyle = i < 3 ? '#e8ccb8' : '#8c6c70'; const w = 7 - i; q.fillRect(Math.round(lerp(447, h.x + 12, f) - w / 2), Math.round(lerp(gy - 8, h.y - 27, f) - 4 * 26 * z * (1 - z) - w / 2), w, w); } } q.globalAlpha = 1; cuRock(q, x, y, 7, -k * 9, CU_STONE, 2);
}
function cuRaft(q, x, y, k, t, seed) {          // (a flat piece of the ground, broken off all round, with the green fire under it)
  if (k <= 0.02) return; const C = CluRoad.home().R, n = 27; x = Math.round(x); y = Math.round(y);
  for (let i = -n; i <= n; i++) {
    const u = i / n, e = Math.sqrt(1 - u * u), up = Math.round(6 * e - hash2(i >> 2, seed, 1)), dn = Math.round(5 * e), h = Math.round(k * e * (7 + 8 * hash2(i >> 2, seed, 2) + 3 * hash2(i, seed, 3))), side = hash2(i >> 2, seed, 5);
    const f = k > 0.9 ? Math.round(e * (2 + 6 * hash2(i, Math.floor(t * 12), seed)) * (0.6 + 0.4 * Math.sin(i * 0.5 + t * 9))) : 0; if (f > 0) { q.fillStyle = '#34903a'; q.fillRect(x + i, y + dn + h, 1, f + 1); q.fillStyle = '#8cec4c'; q.fillRect(x + i, y + dn + h, 1, Math.max(1, f >> 1)); }
    q.fillStyle = C[side < 0.35 ? 0 : side < 0.8 ? 1 : 2]; q.fillRect(x + i, y + dn, 1, h); q.fillStyle = C[3]; q.fillRect(x + i, y - up, 1, up + dn); q.fillStyle = C[4]; q.fillRect(x + i, y + dn - 1, 1, 1); if (hash2(i, seed, 6) < 0.2) { q.fillStyle = C[2]; q.fillRect(x + i, y - Math.round((up + dn) * hash2(i, seed, 7)) + dn, 1, 1); }
  }
}
function cuProps(F, v) {
  if (F.cuPropped) return; F.cuPropped = true; const P = View.props = View.props || [], add = (y, draw) => P.push({ F, t0: -1, t1: 1e7, y: typeof y === 'function' ? y : () => y, draw: (q, t) => { const W = cuNow(), a = F.act; if (W && cuIs(a) && W.a === a) draw(q, a, W, t); } });
  add(200, (q, a, W) => { cuBits(q, a, W, 0); cuFloat(q, a, W, 0); }); add(293.5, (q, a, W) => cuBits(q, a, W, 1)); add(5e5, (q, a, W) => cuFloat(q, a, W, 1)); add(243.2, (q, a, W) => cuChain(q, a, W, v)); add(1e6 - 1, (q, a, W) => cuRain(q, W)); add(() => { const a = F.act, h = cuIs(a) && a.blows[0].tgt; return h ? h.y + 2 : 300; }, (q, a, W) => cuStone(q, a, W, v));
  [[228, 1], [246, 0], [258, 0], [281, 0], [299, 0], [318, 0], [340, 0], [366, 0]].forEach(([y, b], i) => add(y === 366 ? 9e5 : y, (q, a, W) => cuGrass(q, a, W, y, i + 1, b)));
  // anybody who's down comes too, on the bit of road they were lying on
  for (let i = 0; i < 5; i++) { const h = () => View.vis.filter(x => x && x.u.side === 'hero' && x.u.down && !x.runner)[i]; add(() => { const x = h(); return x ? x.y - 1 : 1; }, (q, a, W, t) => { const x = h(); if (x) cuRaft(q, x.x - 1, x.y + (x.lift || 0) + 1, clamp((W.s - CU.stamp) / 0.12, 0, 1) * (1 - smooth(clamp((W.s - a.cu.g[5]) / 0.4, 0, 1))), t, i + 2); }); }
}

// what goes by close to you. The tall one in each place is across the middle just after they come down in it, and gone well before the hit
CluRoad.near = (g, W, draw) => { const a = W.a, C = a.cu; if (Settings.motion === 'reduced') return; if (!C.nr) C.nr = [0, 1, 2, 3].map(i => cuX(a, C.g[i] + [0.42, 0.1, 0.06, 0.12][i])).concat(0); draw(g, W, W.X, C.nr); };

// ---------------------------------------------------------------- THE LAST OF THE RUN: every place they've been comes up behind them, one after another, each a slanted piece of road with
// them still running along it. They keep up, they close in, and at the very end they all run into the one in front, and it's one cut
const CU_L = { n: 5, in: 0.3, step: 0.13, first: 0.06, join: 0.26, off: 0.42 }, CU_LCOL = ['#ffd890', '#ff9a48', '#88b8e0', '#c8a8ff', '#a4e87c'], CU_LROW = [15, -26, 30, -12, 4];          // (their colours; how much nearer you or further off each of them runs)
function cuLastRun(t) {          // { a, v, s, w, go (since they set off), k (0 to 1: how far closed again) } while there's anything of it to see
  const F = View.F, v = F && F.clOn ? clVis() : null, a = F && F.act; if (!v || !cuIs(a) || a.actor !== v.u || a.done && a.bi < 6) return null; const T = a.cu.T[5], C = jgClock(v, a, t), go = C.s - (T - CU.dash); if (go < 0) return null; const w = a.done ? t - a.lastL : -1, k = w < 0 ? 0 : clamp((w - 0.05) / CU_L.off, 0, 1); return k >= 1 ? null : { a, v, s: C.s, w, go, k, T };
}
function cuEdges(q) {          // where each piece starts, on the row the fighters stand on: [the newest, right behind them, ... the first road, out to the edge of the picture]
  const x = q.v.x + 34 + (q.w >= 0 ? (AW + 130 - q.v.x) * Math.pow(q.k, 1.4) : 0), W = Math.max(8, (AW + 22 - x) / CU_L.n), out = []; for (let i = 0; i < CU_L.n; i++) { const z = clamp((q.go - CU_L.first - i * CU_L.step) / CU_L.in, 0, 1), e = 1 - Math.pow(1 - z, 2.4); out.push(z <= 0 ? AW + 140 : lerp(AW + 140, x + i * W, e)); } out.push(AW + 200); return out;
}
{
  const d0 = Stage.draw; Stage.draw = function (g) {
    const r = d0.apply(this, arguments), q = CluRoad.now ? null : cuLastRun(CluRoad.t); if (!q) return r; const E = cuEdges(q), L = CluRoad.LEAN; for (let i = CU_L.n - 1; i >= 0; i--) { const k = 4 - i, a = E[i], b = Math.min(E[i + 1] + 2, AW + 140); if (a > AW + 100 || b - a < 1) continue; CluRoad.strip(g, k, 300 - q.go * (560 + 40 * i) * (Settings.motion === 'reduced' ? 0.25 : 1) + i * 30, a, b); }
    // the edge of each: a dark line and a bright one, the way it leans
    Lens.chunky(c => { for (let i = CU_L.n - 1; i >= 0; i--) { const a = E[i]; if (a > AW + 100) continue; for (let y = -4; y < AH + 6; y += 2) { const x = Math.round(a + (y - 290) * L); c.fillStyle = '#0c0814'; c.fillRect(x - 4, y, 4, 2); c.fillStyle = CU_LCOL[4 - i]; c.fillRect(x - 1, y, 2, 2); if (i === 0 || (y >> 1) % 9 < 5) { c.fillStyle = '#ffffff'; c.fillRect(x - 1, y, 1, 2); } } } }); return r;
  };
}
// them, running, as they were: one stride in eight drawings, made once while they're looking over their shoulder
function cuStride(v, a, t) {
  const S = v.cuSt8 && v.cuSt8.a === a ? v.cuSt8 : (v.cuSt8 = { a, L: [], base: null }); if (S.L.length >= 8 || !v.p) return S; if (!S.base) { S.base = Object.assign({}, v.p); for (const c in CL_POSES.cuRn) S.base[c] = CL_POSES.cuRn[c]; S.base.roll = 0; S.base.pn = v.p.pn; }
  const i = S.L.length, ph = i / 8, f = u => { const q = ((u % 1) + 1) % 1; return q < 0.32 ? { x: lerp(12, -13, q / 0.32), up: 0 } : { x: lerp(-13, 12, smooth((q - 0.32) / 0.68)), up: 9 * Math.sin(Math.PI * Math.pow((q - 0.32) / 0.68, 0.8)) }; }, A = f(ph), B = f(ph + 0.5), h = (ph * 2) % 1, air = h > 0.64 ? Math.sin(Math.PI * (h - 0.64) / 0.36) : 0, p = Object.assign({}, S.base, { ff: A.x, fb: B.x, ffy: A.up + 4 * air, fby: B.up + 4 * air }); p.drop = (p.drop || 0) + 1.5 - 5 * air; p.pa = (p.pa || 0) + 4 * Math.sin(ph * TAU); const st = {}; v.art.draw(p, st, {});
  // (and in the colour of each place, as if it were a long time ago)
  S.L.push(CU_LCOL.map(col => { const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; const q = c.getContext('2d'); q.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.34; q.fillStyle = col; q.fillRect(0, 0, st.w, st.h); return Object.assign({}, st, { c }); })); return S;
}
function cuGhosts(q, t) {          // where each of them is just now, the furthest off first
  const E = cuEdges(q), out = []; for (let i = CU_L.n - 1; i >= 0; i--) { const z = clamp((q.go - CU_L.first - i * CU_L.step) / CU_L.in, 0, 1); if (z <= 0 || q.w > 0.04) continue; const j = clamp((q.s - (q.T - CU_L.join) - (CU_L.n - 1 - i) * 0.012) / (CU_L.join - 0.05), 0, 1), e = j * j, wide = Math.min(E[i + 1], AW + 150) - E[i], x0 = E[i] + Math.min(38, wide * 0.55) + 5 * Math.sin(q.go * 5 + i * 2) + CU_LROW[i] * CluRoad.LEAN; out.push({ i, x: lerp(x0, q.v.x + 4 + i * 3, e), y: lerp(q.v.y + CU_LROW[i], q.v.y, e), f: Math.floor((q.go * 3.9 + i * 0.37) * 8) % 8, a: 0.95 - 0.35 * e }); } return out;
}
{
  const add0 = cuProps; cuProps = function (F, v) {
    const had = F.cuPropped; add0(F, v); if (had) return; const far = 1e7, row = i => t => { const q = cuLastRun(t); return q ? cuGhosts(q, t).reduce((y, g) => (g.i === i ? g.y - 0.5 : y), -99) : -99; };
    for (let i = 0; i < CU_L.n; i++) View.props.push({ F, t0: -1, t1: far, y: row(i), draw: (c, t) => {
      const q = cuLastRun(t); if (!q) return; const S = cuStride(v, q.a, t), g = cuGhosts(q, t).find(o => o.i === i); if (!g || !S.L.length) return; const k = 4 - i, st = S.L[g.f % S.L.length][k]; c.save(); c.globalAlpha = 0.4; c.fillStyle = '#05040a'; for (let x = -15; x <= 15; x++) { const h = Math.round(3 * Math.sqrt(1 - x * x / 230)); c.fillRect(Math.round(g.x + x), Math.round(g.y - h), 1, h * 2); }
      // (behind them, the colour of the place they're in, pulled out into lines)
      for (let j = 0; j < 7; j++) { const y = g.y - 8 - j * 8 + 3 * Math.sin(j * 2.1 + i), L = 16 + 22 * jgH(i, j, 9) + 8 * Math.sin(t * 30 + j * 2); c.globalAlpha = 0.75 * g.a; c.fillStyle = CU_LCOL[k]; c.fillRect(Math.round(g.x + 12), Math.round(y), Math.round(L), 1); } c.restore();
      sprDraw(c, st, g.x, g.y, { flip: true, alpha: g.a, shade: 0, rimL: 0, rimR: 0 });
    } });
    // (made ahead, one drawing a frame, while nothing else is going on)
    View.props.push({ F, t0: -1, t1: far, y: () => -98, draw: (c, t) => { const a = F.act; if (cuIs(a) && !a.done && jgClock(v, a, t).s > a.cu.g[5] + 0.42) cuStride(v, a, t); } });
  };
}

// ---------------------------------------------------------------- the stamp: the ember comes up under everybody at once
FX_KINDS.cuUp = function (q, e, u, dt) {
  const g = clamp(dt / 0.09, 0, 1), o = clamp((dt - 0.12) / (e.life - 0.12), 0, 1), h = e.h * (1 - (1 - g) * (1 - g)) * (1 - 0.5 * o), n = e.n || 7, W = cuNow(), oy = W && e.Y0 != null ? W.Y - e.Y0 : 0; if (e.Y0 == null && W) e.Y0 = W.Y; const Y = e.y + clamp(oy, 0, 400) * 0.8; for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, H = h * (1 - 0.62 * k * k) * (0.75 + 0.4 * jgH(i, e.seed, 2)), x0 = e.x + k * e.w, w = e.w / n * 1.6 * (1 - o * 0.7); for (let j = 0; j < H; j += 2) { const z = j / H, r = w * Math.pow(1 - z, 0.8) * Math.min(1, 0.35 + z * 5), x = x0 + k * 7 * z * z + 2.4 * Math.sin(j * 0.22 + i * 2 - dt * 26) * z, yb = Y + 3 * (1 - k * k) - j; if (o > 0 && jgH(i, j >> 2, e.seed) < o * 1.15 - 0.4 * (1 - z)) continue; q.fillStyle = z < 0.5 ? '#5cbc48' : z < 0.8 ? '#34903a' : '#1c5c2c'; q.fillRect(Math.round(x - r), Math.round(yb), Math.max(1, Math.round(r * 2)), 2); if (r > 1.6 && z > 0.06 && z < 0.72) { q.fillStyle = z < 0.36 ? '#d0ff94' : '#8cec4c'; q.fillRect(Math.round(x - r * 0.45), Math.round(yb), Math.max(1, Math.round(r * 0.9)), 2); } } } q.globalAlpha = 1;
};
// the ground gives: from under their boots, right out to the edge of the hole
FX_KINDS.cuCrack = function (q, e, u, dt) { const g = clamp(dt / 0.16, 0, 1); for (let i = 0; i < 9; i++) { let x = e.x, y = e.y, an = i / 9 * 6.283 + 0.4 * jgH(i, 2, 2); const L = (46 + 70 * jgH(i, 4, 2)) * g * (Math.cos(an) < 0 ? 1.9 : 0.6); for (let j = 0; j < L; j += 2) { an += (jgH(i, j >> 2, 6) - 0.5) * 0.5; x += 2 * Math.cos(an); y += 0.72 * Math.sin(an); jgPx(q, x, y, j < L * 0.5 ? '#eaffd0' : '#8cec4c', 1 - u * u, j < L * 0.6 ? 2 : 1); } } q.globalAlpha = 1; };
// where the pick went in: one long split in the ground, with the weight of everything on it
FX_KINDS.cuSplit = function (q, e, u, dt) { const g = clamp(dt / 0.1, 0, 1), W = cuNow(), oy = W && W.a === e.a ? CluRoad.oyOf(4, W) : 9e9; if (oy > AH) return; for (const d of [-1, 1]) { let x = e.x, y = e.y; const L = (d < 0 ? 92 : 44) * g; for (let j = 0; j < L; j += 2) { x += d * 2; y += 1.7 * (jgH(j >> 1, d, 3) - 0.5); const w = Math.max(1, Math.round(5 * (1 - j / L))); q.fillStyle = '#e8c8b0'; q.fillRect(Math.round(x), Math.round(y + oy - w / 2 - 1), 2, 1); q.fillStyle = '#140a1e'; q.fillRect(Math.round(x), Math.round(y + oy - w / 2), 2, w); q.fillStyle = '#5c7c3c'; q.fillRect(Math.round(x), Math.round(y + oy + w / 2), 2, 1); if (j % 14 === 4) { const n = 5 + 9 * jgH(j, d, 5) * g; for (let k = 0; k < n; k++) q.fillRect(Math.round(x + d * k * 0.7), Math.round(y + oy + (jgH(j, d, 6) < 0.5 ? -1 : 1) * k * 0.5), 1, 1); } } } };
// the last one: a flat green line, all the way across the road, as long as the run was
FX_KINDS.cuLine = function (q, e, u, dt) { const g = clamp(dt / 0.12, 0, 1), o = clamp((dt - 0.14) / (e.life - 0.14), 0, 1), x0 = e.x0, x1 = lerp(e.x0, e.x1, g), n = Math.round(x0 - x1); for (let i = 0; i < n; i += 2) { const k = i / Math.max(1, e.x0 - e.x1), w = (1 + 4.6 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.1))) * (1 - o * 0.85), x = x0 - i, y = e.y + e.dy * k + 5 * Math.sin(k * 2.6); if (o > 0 && jgH(i >> 2, 3, 3) < o * 0.8) continue; for (let j = 0; j < 5; j++) { const Y = y + (j - 2) * (7 + 5 * o) * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.08)); if (jgH(i >> 3, j, 3) > o * 1.3) { q.fillStyle = CU_LCOL[j]; q.fillRect(Math.round(x), Math.round(Y), 2, 1); } } q.fillStyle = CL_G[3]; q.fillRect(Math.round(x), Math.round(y - w), 2, Math.max(1, Math.round(w * 2))); q.fillStyle = CL_G[1]; q.fillRect(Math.round(x), Math.round(y - w * 0.6), 2, Math.max(1, Math.round(w * 1.2))); q.fillStyle = CL_G[0]; q.fillRect(Math.round(x), Math.round(y - w * 0.25), 2, Math.max(1, Math.round(w * 0.5))); } };

// ---------------------------------------------------------------- the sounds and effects, each at its moment
{
  const af0 = ART.climber.actFx; ART.climber.actFx = function (V, a, t, due) {
    if (!cuIs(a)) return af0.call(this, V, a, t, due); const v = V.of(a.actor); if (!v) return; const C = a.cu, { T, f, g } = C, T0 = a.t0, at = (k, s, fn) => { if (!(a.done && a.bi < 6) && due(k, T0 + s)) fn(T0 + s); }, play = (n, q, o) => Sfx.play(n, Math.max(0, q - t), o), shake = (q, amp, len) => { V.shake = { t0: q, amp, len }; }, H = V.vis.filter(x => x && x.u.side === 'hero' && !x.runner);
    at('b1', 0.14, q => play(C.off ? 'clAhh' : 'clBuckle', q)); if (!C.off) at('b2', 0.44, q => play('clBuckle', q));
    at('say', 0.6, q => { V.sayLines = (V.sayLines || []).filter(x => x.t0 + x.life > t - 1); V.sayLines.push({ u: a.actor, text: C.off ? 'Again! No bag this time.' : 'Want to see my best run?', t0: q, life: 1.3, color: '#d0ff94' }); });
    at('jp', 1.43, q => play('jgSwish', q)); at('st', CU.stamp, q => { play('jgStomp', q); play('cuOpen', q); shake(q, 5, 0.4); Fx.kind('cuCrack', { x: a.actor.x, y: a.actor.y + 2, t0: q, life: 0.3 }); }); at('fa', f[0], q => play('cuFall', q, { len: CU.fall }));
    at('ld', g[0], q => { play('clThump', q); play('jgStomp', q + 0.02); if (!C.off) play('clRattle', q + 0.02, { n: 10 }); shake(q, 5.5, 0.32); for (const x of H) for (const d of [1, -1]) cuDust(a, g[0] + 0.001, x.u.x, x.u.y, 6, d); });
    for (let i = 1; i < 6; i++) { at('up' + i, f[i], q => { play('cuUpS', q, { i }); play('jgStomp', q); shake(q, 3, 0.16); const W = cuGo(cuPath(v, a), f[i]); Fx.kind('cuUp', { x: W.x, y: v.u.y + W.gy + 2, w: 17, h: 34, seed: i, t0: q, life: 0.34 }); for (const [j, x] of H.entries()) Fx.kind('cuUp', { x: x.u.x + 2, y: x.u.y + 3, w: 15, h: 38, seed: i * 7 + j, t0: q + 0.01, life: 0.36 }); }); if (i !== 4) at('gd' + i, g[i], q => { play('clPuffS', q); play('jgPat', q + 0.02); shake(q, 1.8, 0.14); for (const x of H) cuDust(a, g[i] + 0.001, x.u.x, x.u.y, 5, 1); }); }
    at('kk', T[0] - CU.rock, q => { play('jgKickHit', q); play('jgSwish', q); });
    at('gr', g[1] + 0.05, q => play('cuGrassS', q, { len: T[1] - g[1] })); at('sl', T[1] - 0.38, q => { play('clSkid', q); play('cuGrassS', q, { len: 0.4, hi: 1 }); }); at('s1', T[1] - 0.09, q => { play('clSwing', q, { i: 1 }); const h = a.blows[1].tgt || C.W[1]; Fx.kind('clCut', { x: h.x + 14, y: h.y - 7, rx: 36, ry: 7, a0: 0.1, a1: 3.3, t0: q + 0.04, life: 0.24 }); });
    at('rn', g[2] - 0.2, q => play('cuRainS', q, { len: f[3] - g[2] + 0.2 })); at('j2', T[2] - 0.6, q => { play('jgSwish', q); cuDust(a, T[2] - 0.6, 112, v.u.y + 8, 6, -1); }); at('gu', T[2] - 0.38, q => { play('cuGust', q); play('clWhoa', q + 0.1); }); at('r2', T[2], q => { if (!C.off) play('clRattle', q, { n: 9 }); });
    { const l = T[3] - 0.38; for (let i = 0; i < 6; i++) at('ch' + i, l - CU.chain + 0.04 + i * 0.085, q => play('cuLink', q, { i })); at('j3', l, q => { play('jgSwish', q); play('cuLink', q, { i: 7 }); }); at('b3', T[3] - 0.19, q => { play('clFall', q); const G = C.W[3], K = cuPath(v, a); Fx.kind('clWay', { at: z => { const W = cuGo(K, z - T0); return { x: W.x - 6, y: v.u.y + W.gy - W.up - 4 }; }, end: T0 + T[3], len: 0.15, lines: [[-8, 1, 2, 0.1], [0, 0, 3, 0], [8, 1, 2, 0.1]], t0: q, life: 0.36 }); void G; }); }
    at('fl', f[4] + 0.05, q => play('cuFloatS', q, { len: T[4] - f[4] - 0.2 })); at('o4', T[4] - CU.slam, q => { play('cuDropS', q); play('clSwing', q + 0.05, { i: 0 }); }); at('w4', T[4], q => { play('clBoom', q); shake(q, 7, 0.4); const G = a.blows[4].tgt || C.W[4]; Fx.kind('cuSplit', { a, x: G.x + 6, y: G.y + 5, t0: q, life: 1.2 }); for (const x of H) for (const d of [1, -1]) cuDust(a, T[4] + 0.001, x.u.x, x.u.y, 6, d); });
    at('bk', g[5] + 0.3, q => { if (!C.off) play('clCreak', q); }); at('rd', T[5] - CU.dash - 0.18, q => play('clDragS', q, { len: 0.16 })); at('go', T[5] - CU.dash, q => { play('jgSwish', q); play('cuDash', q, { len: CU.dash }); for (let i = 0; i < 3; i++) Fx.dust({ x: 594 + 8 * i, y: v.u.y + 1, dir: 1, n: 7, t0: q + i * 0.02 }); }); for (let i = 0; i < 5; i++) { at('pg' + i, T[5] - CU.dash + CU_L.first + i * CU_L.step, q => { play('cuPage', q, { i }); shake(q + 0.08, 1.4, 0.1); }); } at('jn', T[5] - CU_L.join, q => play('cuJoin', q, { len: CU_L.join }));
    for (let i = 0; i < 12; i++) at('ds' + i, T[5] - CU.dash + 0.07 + i * 0.09, q => { const W = cuGo(cuPath(v, a), q - T0); Fx.dust({ x: W.x + 14, y: v.u.y + W.gy, dir: 1, n: 6, t0: q }); });
    if (a.done && a.bi > 5) { const L = a.lastL, G = C.W[5], how = a.cuHow; if (how === 'thru') { if (due('ln', L)) Fx.kind('cuLine', { x0: G.x + 74, x1: G.x - 104, y: G.y - 27, dy: 5, t0: L - 0.03, life: 0.46 }); if (due('sk', L + 0.14)) { play('clSkid', L + 0.14); for (let i = 0; i < 4; i++) Fx.dust({ x: G.x - 62 - 9 * i, y: G.y + 3, dir: -1, n: 7, t0: L + 0.14 + 0.05 * i }); } } else if (due('bo', L + 0.12)) play('jgSwish', L + 0.12);
      // (the party's answer comes first, and holds them where they are: so this goes by their own clock, not by the hit's)
      const own = jgClock(v, a, t).w; if (how === 'over' && own > 0.03 && !a.fired.has('ovA')) { a.fired.add('ovA'); play('clWhoa', t); }
      if (how === 'over' && own > 0.66 && !a.fired.has('ov')) { a.fired.add('ov'); const q = t + 0.04; play('clThump', q); play('clRattle', q + 0.02, { n: 12 }); shake(q, 4, 0.26); for (const d of [1, -1]) Fx.dust({ x: a.actor.x, y: a.actor.y + 2, dir: d, n: 10, t0: q }); V.sayLines = (V.sayLines || []).concat({ u: a.actor, text: 'That one was going so well.', t0: q + 0.45, life: 1.9, color: '#d0ff94' }); } }
  };
  // (close while they ask, and out before the ground goes: then everybody's in the picture for all of it. In, slowly, for the quiet before the last one)
  const cc0 = ART.climber.cineCam; ART.climber.cineCam = function (V, a, t, c) {
    if (!cuIs(a)) return cc0.call(this, V, a, t, c); const s = jgClock(V.of(a.actor), a, t).s, { T, g } = a.cu, calm = typeof Settings !== 'undefined' && Settings.motion === 'reduced', k = calm ? 0 : cuSpan(s, 0.1, 1.52, 0.45, 0.3), W = { x: AW / 2, y: AH / 2, z: 1 }, m = smooth(clamp(s / 0.35, 0, 1)), o = a.done ? smooth(clamp((t - a.lastL - 0.5) / 0.6, 0, 1)) : 0;
    let r = { x: lerp(c.x, W.x, m), y: lerp(c.y, W.y, m), z: lerp(c.z, W.z, m) }; if (k > 0) r = { x: lerp(r.x, 350, k), y: lerp(r.y, 193, k), z: lerp(r.z, 1.15, k) };
    if (!calm && s > a.cu.f[0]) {          // (it runs with them: a little in and a little to the side they're on, out as they're thrown up and down again after, a nudge with each hit)
      const { f } = a.cu, v = V.of(a.actor); let z = 1, x = 320, y = 180; const run = cuSpan(s, g[0] - 0.1, g[5], 0.5, 0.3); z += 0.065 * run; y += 7 * run; x += clamp((v.x - 320) * 0.05, -12, 12) * run; { const fall = cuSpan(s, f[0], g[0] + 0.12, 0.3, 0.2); z += 0.08 * fall; }
      for (let i = 1; i < 6; i++) { const e = i === 4 ? T[4] : g[i], up = cuSpan(s, f[i] - 0.05, e + 0.05, 0.16, 0.2); z -= 0.055 * up; y -= 5 * up; const d = s - e; if (d > 0 && d < 0.5) y += (i === 4 ? 9 : 5) * Math.exp(-d * 9) * Math.cos(d * 22); } for (let i = 0; i < 5; i++) { const d = s - T[i]; if (d > 0 && d < 0.4) z += 0.05 * Math.exp(-d * 10); }
      // the quiet before the last of it: slowly closer. Then right out, for all of them
      const go = T[5] - CU.dash, q = smooth(clamp((s - g[5] - 0.1) / Math.max(0.4, go - g[5] - 0.2), 0, 1)) * (1 - smooth(clamp((s - go - 0.02) / 0.5, 0, 1))); z += 0.17 * q; x += 42 * q; y += 6 * q; const h = smooth(clamp((s - T[5] + 0.2) / 0.2, 0, 1)); z += 0.05 * h; x -= 14 * h; y += 6 * h; x = clamp(x, 320 / z, AW - 320 / z); y = clamp(y, 180 / z, AH - 180 / z); r = { x, y, z };
    }
    return o > 0 ? { x: lerp(r.x, c.x, o), y: lerp(r.y, c.y, o), z: lerp(r.z, c.z, o) } : r;
  };
}
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F; if (!F || !F.clOn) return r; const v = clVis(); if (!v) return r; const t = e.t, u = v.u;
    if (e.type === 'land' && e.act && cuIs(e.act) && e.blow && e.blow.def.cu != null) {
      const b = e.blow, g = b.struckU || e.act.target, i = b.def.cu, dodged = b.key === 'dodge' && b.grade !== 'miss', w = this.of(g), c = jgCont(g); if (!dodged) { Sfx.play(['jgKickHit', 'jgCut', 'clThud', 'jgStomp', 'clThud', 'jgCut'][i], 0); if (i === 5) Sfx.play('clThud', 0.01); Fx.kind('clHurtBits', { x: c.x, y: i === 1 ? g.y - 10 : c.y, ang: i === 1 ? 0 : -Math.PI / 2, wide: i > 3 ? 3 : 2.4, big: i > 3, seed: i + 4, cols: i ? ['#ffffff', '#d0ff94', '#8cec4c'] : CU_STONE.slice(2).reverse(), t0: t, life: i > 3 ? 0.36 : 0.26 }); }
      if (i > 1) { this.shake = { t0: t, amp: [0, 0, 3.6, 3.6, 6, 7][i], len: 0.26 }; if (i > 3) this.punch = { t0: t, amp: 0.05, x: c.x, y: c.y }; } void w;
    }
    if (e.type === 'clRingFull') { v.cuFull = t; Sfx.play('ultFull', 0.1); this.num(u, null, 0, 'ULTIMATE READY', 'word', t + 0.2); }
    return r;
  };
}

// ---------------------------------------------------------------- the ring, on their panel: forty dots, as yours is, round a boot
{
  const b0 = KITS.climber.bar2; KITS.climber.bar2 = function (bx, by, BW, u, v, t) {
    b0.apply(this, arguments); if (u.down) return; const g = UI.g, x = bx - 15, y = by + 4, over = clUltOver(u), want = clamp((u.clU || 0) / CU_MAX, 0, 1); v.cuR = v.cuR == null ? want : want < v.cuR ? Math.max(want, v.cuR - 0.05) : Math.min(want, v.cuR + 0.012); const full = want >= 1 && v.cuR >= 0.999, hot = full && Math.floor(t * 6) % 2 === 0, rise = v.cuR < want - 0.004;
    g.fillStyle = 'rgba(10,6,7,0.85)'; for (let j = -12; j <= 12; j++) { const w = Math.round(Math.sqrt(150 - j * j)); g.fillRect(x - w, y + j, w * 2, 1); }
    for (let q = 0; q < 32; q++) { const f = q / 32, an = -Math.PI / 2 + f * Math.PI * 2, on = f < v.cuR && v.cuR > 0.001; g.fillStyle = on ? (hot || (rise && f > v.cuR - 0.08) ? '#ffffff' : full ? '#d0ff94' : '#8cec4c') : over ? '#1c1818' : '#2c3a28'; g.fillRect(Math.round(x - 1 + Math.cos(an) * 10), Math.round(y - 1 + Math.sin(an) * 10), 2, 2); }
    const B = ['..bb....', '..bb....', '..bb....', '..bbb...', '..bbbbb.', '..bbbbbb', '..ssssss']; for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) if (B[j][i] !== '.') { g.fillStyle = over ? '#3a3432' : B[j][i] === 's' ? '#6c4a32' : hot ? '#ffffff' : full ? '#d0ff94' : '#c08a4c'; g.fillRect(x - 5 + i, y - 4 + j, 1, 1); }
    Tips.add(x - 12, y - 12, 24, 24, over ? 'THE SHORT WAY UP: USED' : full ? 'THE SHORT WAY UP: READY' : 'THE SHORT WAY UP: ' + Math.floor(u.clU || 0) + '%', over ? (u.clOff ? 'They\'ve had both of their runs.' : 'They have one more run in them, once the pack is off.') : full ? 'Their next attack hits six times, on anyone. The last one goes to whoever blocks the most CLEAN.' : 'Fills when they\'re hurt, and when you don\'t block CLEAN or dodge. Breaking them empties part of it.', 'clTrip');
  };
}
// (what they say goes over the pack, not across it)
Object.defineProperty(ART.climber, 'sayTall', { configurable: true, get() { const v = clVis(); return v && v.u.clOff ? 60 : 94; } });
// the last stretch: only their boots
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = View.F, k = d0.call(this), a = F && F.act; if (App.screen === 'run' || !cuIs(a) || a.done) return k; const s = F.t - a.t0; return s > a.cu.g[5] + 0.1 ? 0 : k; }; }
// the places are painted while you choose, one at a time
{ const u0 = View.update; let last = 0, wait = 0.5; View.update = function (t) { const r = u0.apply(this, arguments), F = this.F; if (F && F.clOn && F.phase === 'menu' && !clUltOver(F.units.find(clIs) || {}) && t - last > wait) { last = t; wait = CluRoad.ready(false, true) || CluRoad.ready() || !CluRoad.warm() ? 0.5 : 0.12; } else if (F && !F.clOn && CluRoad.used !== F) { CluRoad.used = F; CluRoad.drop(); } if (t < last) last = t; return r; }; }

Object.assign(SOUNDS, {
  cuOpen(S, t) { for (let i = 0; i < 12; i++) S.burst(t + 0.02 + i * 0.024, { dur: 0.03, f: 300 + 260 * ((i * 5) % 4), q: 1.1, gain: 0.34 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.5, attack: 0.01 }); S.thump(t, { f0: 90, f1: 28, dur: 0.6, gain: 0.8 }); S.tone(t + 0.05, 0.4, { type: 'triangle', f0: 392, f1: 1175, gain: 0.07, attack: 0.03 }); },
  cuFall(S, t, o = {}) { const L = o.len || 1; S.noise(t, L, { filter: 'bandpass', f0: 500, f1: 2600, q: 0.8, gain: 0.42, attack: L * 0.5 }); S.tone(t, L, { type: 'sine', f0: 880, f1: 210, gain: 0.07, attack: 0.08 }); for (let i = 1; i < 5; i++) S.noise(t + L * Math.pow(i / 5, 1 / 1.7), 0.09, { filter: 'lowpass', f0: 1500, f1: 300, gain: 0.34, attack: 0.02 }); },
  cuUpS(S, t, o = {}) { const k = Math.pow(2, (o.i || 1) * 2 / 12); S.noise(t, 0.4, { filter: 'bandpass', f0: 420, f1: 2400, q: 1, gain: 0.34, attack: 0.04 }); S.tone(t, 0.36, { type: 'triangle', f0: 262 * k, f1: 784 * k, gain: 0.12, attack: 0.01 }); S.tone(t + 0.03, 0.34, { type: 'sine', f0: 523 * k, f1: 1568 * k, gain: 0.05, attack: 0.02 }); },
  cuGrassS(S, t, o = {}) { const L = o.len || 0.5, n = Math.round(L * 20); for (let i = 0; i < n; i++) S.noise(t + i / 20, 0.06, { filter: 'highpass', f0: 2400 + 900 * ((i * 3) % 4) + (o.hi ? 900 : 0), f1: 3600, gain: (o.hi ? 0.16 : 0.07) * (0.7 + 0.3 * (i % 2)), attack: 0.014 }); },
  cuRainS(S, t, o = {}) { S.noise(t, o.len || 1.4, { filter: 'highpass', f0: 3200, f1: 2900, gain: 0.09, attack: 0.2 }); S.thump(t + 0.14, { f0: 64, f1: 30, dur: 0.9, gain: 0.4 }); },
  cuGust(S, t) { S.noise(t, 0.55, { filter: 'bandpass', f0: 380, f1: 1500, q: 2.2, gain: 0.6, attack: 0.12 }); S.noise(t + 0.05, 0.4, { filter: 'bandpass', f0: 900, f1: 2800, q: 1.6, gain: 0.26, attack: 0.1 }); },
  cuLink(S, t, o = {}) { const k = 1 + 0.06 * (o.i || 0); for (const [f, g] of [[2093, 0.07], [3322, 0.05], [4710, 0.03]]) S.tone(t, 0.13, { type: 'triangle', f0: f * k, f1: f * k * 0.99, gain: g, attack: 0.001 }); S.burst(t, { dur: 0.014, f: 3600, q: 2, gain: 0.16 }); },
  cuFloatS(S, t, o = {}) { const L = o.len || 1; [523, 784, 1175].forEach((f, i) => S.tone(t + i * 0.09, L, { type: 'sine', f0: f, f1: f * 1.06, gain: 0.05, attack: 0.25 })); S.noise(t, L, { filter: 'highpass', f0: 4000, f1: 6000, gain: 0.02, attack: 0.3 }); },
  cuDropS(S, t) { S.tone(t, 0.18, { type: 'sine', f0: 900, f1: 110, gain: 0.24, attack: 0.004 }); S.noise(t, 0.17, { filter: 'bandpass', f0: 2600, f1: 500, q: 1, gain: 0.4, attack: 0.05 }); },
  // each place as it comes up behind them, a step higher every time; and all of them running into one
  cuPage(S, t, o = {}) { const k = Math.pow(2, [0, 3, 5, 7, 10][o.i || 0] / 12); S.noise(t, 0.24, { filter: 'bandpass', f0: 500, f1: 2600 * k, q: 1.1, gain: 0.3, attack: 0.05 }); S.tone(t + 0.05, 0.3, { type: 'triangle', f0: 392 * k, gain: 0.12, attack: 0.004 }); S.tone(t + 0.05, 0.22, { type: 'square', f0: 196 * k, gain: 0.03, attack: 0.004 }); S.burst(t + 0.05, { dur: 0.04, f: 900 * k, q: 1.4, gain: 0.22 }); },
  cuJoin(S, t, o = {}) { const L = o.len || 0.24; S.noise(t, L, { filter: 'bandpass', f0: 700, f1: 5200, q: 0.9, gain: 0.46, attack: L * 0.9 }); for (let i = 0; i < 5; i++) S.tone(t + i * L * 0.14, L * 0.6, { type: 'triangle', f0: 392 * Math.pow(2, [0, 3, 5, 7, 10][i] / 12), f1: 1100, gain: 0.07, attack: 0.02 }); },
  cuDash(S, t, o = {}) { const L = o.len || 0.42; for (let i = 0; i < 6; i++) S.burst(t + L * (i + 0.4) / 6.4, { dur: 0.03, f: 420 + 60 * (i % 2), q: 1, gain: 0.18 + 0.05 * i }); S.noise(t, L, { filter: 'bandpass', f0: 500, f1: 3000, q: 1.2, gain: 0.32, attack: L * 0.8 }); },
});
