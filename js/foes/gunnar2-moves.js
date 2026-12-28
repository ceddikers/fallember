'use strict';
// GUNNAR, FIVE O'CLOCK (area 6 act 1's secret boss; docs/plan/83 section 6; 2026-12-28): the two big ones. Data and engine only: this runs in Node. The rules and everything else are in gunnar-moves.js.
//
//   gnrYears   NINE YEARS      (half) the coat goes. Nine punches, and each one's a year: every day, whatever the sky was doing. For the seven in the middle there isn't any sea. It never came back in, not for years,
//                              and he hit the ground where it had been. Then it's the ninth, and it's there      9, wild, each harder than the last and longer coming
//   gnrSame    THE SAME WAVE   (15%, once, and he can't fall before it) the wave that took the boat gets up behind him, and the boat's on it. He turns his back on you. He takes his arm all the way back, and whatever's
//                              down there comes with it: a boat, an anchor, you. Then he hits it, and it goes past you both sides     3, wild, from behind, then 2 on everybody
const GNR_YS = [0.34, 0.34, 0.36, 0.4, 0.42, 0.46, 0.52, 0.62, 1.5], GNR_YK = ['ph', 'lh', 'u1', 'd1', 'ph', 'lh', 'u1', 'd1', 'ph'], GNR_YP = { ph: 'p1', lh: 'l0', u1: 'u0', d1: 'd0' };
Object.assign(GNR_BT, {
  // before the first, and from each to the next
  gnrYears: [[0, 0.5, 0.56, 0.6, 0.7, 0.76, 0.9, 1.02, 1.7], [0.4, 0.56, 0.5, 0.78, 0.56, 0.98, 0.74, 1.2, 1.5], [0.2, 0.62, 0.62, 0.52, 0.92, 0.66, 1.1, 0.84, 2.0]],
  // the three that come in behind his elbow, when he hits it, and the two halves of it
  gnrSame: [[6.0, 6.8, 7.5, 9.4, 10.5, 11.2], [6.1, 6.62, 7.62, 9.2, 10.4, 11.3], [5.9, 6.9, 7.42, 9.7, 10.7, 11.24]],
});
// coat: he's got hold of it. off: it's gone. T: each of them. The first one goes into the sea, and so does the last
function gnrYearsPlan(F, a) {
  const S = gnrBegin(F, a, 'years'), u = a.actor, b = jgBeat(F, a, GNR_BT.gnrYears), W = foeWild(F.living('hero'), 9, F.rng), R = GNR_R.A, off = 1.02, T = [2.45 + b[0]]; for (let i = 1; i < 9; i++) T.push(T[i - 1] + b[i]); const H = [];
  S.po(0.14, 'idle').po(0.5, 'c0', 0.3).po(off - 0.14, 'c0').po(off, 'c1', 0.13, 'in').po(off + 0.5, 'c1').po(off + 0.8, 'idle', 0.26).stay(off + 0.6);
  let s = off + 0.62; W.forEach((g, i) => { const k = GNR_YK[i], X = g.x + R[k], gy = sfkGy(a, g, 3), t = T[i], w = i ? s : Math.max(s, t - 0.86), go = w + Math.min(0.5, (t - w) * 0.55), sw = i === 8 ? 0.09 : 0.075; if (i) S.K = S.K.filter(q => q[0] <= w); S.po(w, i ? GNR_ON[GNR_YK[i - 1]] || GNR_YK[i - 1] : 'idle'); if (!i) { S.po(w + 0.1, 'wk', 0.1); } S.go(w, S.x, S.gy).go(go, X + 16, gy); S.po(go, i === 8 ? 'p3' : GNR_YP[k], Math.min(0.2, go - w - 0.02), 'out').po(t - sw, i === 8 ? 'p3' : GNR_YP[k]).po(t, k, sw, 'in'); if (GNR_ON[k]) S.po(t + 0.015, k).po(t + 0.1, GNR_ON[k], 0.08, 'out'); S.go(t - sw, X + 18, gy).go(t, X, gy, 'in').go(t + 0.07, X - 5, gy, 'out'); s = t + (i === 8 ? 0.9 : 0.1); H.push({ T: t, k, lv: i === 8 ? 3 : 1, X, g }); });
  const Z = T[8]; S.po(Z + 0.9, 'ph'); const e = S.home(Z + 1.5); S.K.push([Z + 1.2, 'br', 0.3], [Z + 1.48, 'br', 0]); S.K.sort((p, q) => p[0] - q[0]); const Rw = sfkRow(F); S.X = { H, coat: off, Z, fin: true, R0: { x0: Rw.x0, x1: Rw.x1, cx: Rw.cx, cy: Rw.cy } };
  gnrSet(F, a, S, T.map((t, i) => sfkB(a, t, W[i], { str: GNR_YS[i], wt: i === 8 ? 22 : 11, big: true, ranged: true, gnK: 'year', gnL: i }))); gnrAfter(a, e + 0.1); void u;
}
// up: he looks round, and it's there. tn: he's turned to it. pl: his feet are in. bk: his arm's going back. Q: he hits it
function gnrSamePlan(F, a) {
  const S = gnrBegin(F, a, 'same'), u = a.actor, B = jgBeat(F, a, GNR_BT.gnrSame), W = foeWild(F.living('hero'), 3, F.rng), D = B.slice(0, 3), Q = B[3], T1 = B[4], T2 = B[5], X = Math.min(516, u.x + 14), kn = T2 + 1.5, up = kn + 2.2;
  S.po(0.12, 'idle').po(0.6, 'lk', 0.4).po(1.3, 'lk').face(1.5, 0).po(1.62, 'wk', 0.2).walk(1.62, 2.3, X, -2).po(2.6, 'ls', 0.28).po(3.9, 'ls').po(4.5, 'pl', 0.5).po(5.0, 'pl').po(D[0], 's0', D[0] - 5.0, 'io').po(D[1], 's1', D[1] - D[0], 'io').po(D[2], 's2', D[2] - D[1], 'io').po(Q - 0.1, 's2').po(Q, 'sh', 0.1, 'in').po(Q + 0.12, 'sh').po(T2 + 0.7, 'sh').po(T2 + 1.1, 'ls', 0.36).po(kn, 'kn', 0.44).po(up - 0.5, 'kn').po(up, 'ls', 0.5);
  S.stay(D[0] - 0.4).go(D[2], X - 12, -2).stay(Q - 0.1).go(Q, X + 14, -2, 'in').stay(up); S.face(up + 0.04, 1).go(up + 0.4, u.x, 0).po(up + 0.6, 'idle', 0.5); const R = sfkRow(F); S.X = { D, Q, T1, T2, X, kn, up, fin: true, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } };
  gnrSet(F, a, S, [...D.map((t, i) => sfkB(a, t, W[i], { str: 0.56, wt: 12, big: true, ranged: true, back: true, gnK: 'drag', gnL: i })), ...rfeAll(F, a, T1, { str: 0.8, wt: 18, gnK: 'half', gnL: 0 }), ...rfeAll(F, a, T2, { str: 1.15, wt: 24, gnK: 'half', gnL: 1 })]); gnrAfter(a, up + 0.7);
}
Object.assign(MOVES, {
  gnrYears: gnrM('NINE YEARS', gnrYearsPlan, Object.assign({ ult: true, noCounter: true, delay: 1.4 }, GNR_ROW)),
  gnrSame: gnrM('THE SAME WAVE', gnrSamePlan, Object.assign({ ult: true, noCounter: true, delay: 1.6 }, GNR_ROW)),
});
