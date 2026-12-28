'use strict';
// THE SMUGGLER (area 6 act 1's other secret boss; docs/plan/81 section 7.1; 2026-12-28): the two big ones. Data and engine only: this runs in Node. The rules and everything else are in smuggler-moves.js.
//
//   smgMoon    NO MOON       (half) the lantern goes up into the rigging, and the dark comes down out of it over everything there is. There's you, and there's eleven hundred lamps along the far line       5, wild
//   smgCount   COUNT AGAIN   (15%, once, and she can't fall before it) she closes her hand and the lamps go out, the far ones first. Every one of them goes into her coat. Six cuts, each lit by its own spark, and she's
//                            still standing in all six places. Then nothing. Then steps, not hurrying. The last one goes right across everything there is, and it was only cloth                      6, wild, then 1 on everybody
Object.assign(SMG_R, { x: 58 });
Object.assign(SMG_BT, {
  smgMoon: [[4.6, 0.72, 0.5, 0.96, 0.9], [4.9, 0.5, 0.84, 0.6, 1.3], [4.4, 0.9, 0.5, 0.56, 1.5]],
  // the six, and when she's there
  smgCount: [[6.7, 0.6, 0.94, 0.5, 1.06, 0.46, 3.5], [6.9, 0.46, 0.62, 1.1, 0.5, 0.9, 3.9], [6.5, 0.9, 0.5, 0.56, 1.1, 0.62, 3.6]],
});
// th: it leaves her hand. hk: it's caught in the rigging. pr: the dark's all the way down
function smgMoonPlan(F, a) {
  const S = smgBegin(F, a, 'moon'), W = foeWild(F.living('hero'), 5, F.rng), b = jgBeat(F, a, SMG_BT.smgMoon), K = ['b', 'c', 't', 'h', 'c'], D = [1, -1, 1, -1, 1], th = 0.98, hk = 1.52, pr = 2.7; S.moon = true;
  S.po(0.14, 'idle').po(0.52, 'th0', 0.34, 'out').po(th - 0.12, 'th0').po(th, 'th1', 0.12, 'in').po(th + 0.3, 'th1').po(hk + 0.2, 'lu', 0.24).po(2.5, 'lu').po(2.8, 'low', 0.2); S.see = [[0, 1], [2.9, 1], [3.2, 0]]; S.stay(2.9); let T = 0;
  W.forEach((g, i) => { const w = T ? T + 0.2 : 3.0; T = i ? T + b[i] : b[0]; const e = T - SMG_LAST * (i ? Math.min(1, (b[i] - 0.2) / 0.5) : 1), n = i ? Math.max(1, Math.round((e - w) / 0.26)) : 4; if (e > w + 0.05) S.tread(w, [[g.x + D[i] * (SMG_R[K[i]] + 24), sfkGy(a, g, 3)]], n, (e - w) / n); S.cut(T, g, K[i], D[i], { sw: 0.08, big: i === 4 }); });
  const z = S.back(T, 1.0); Object.assign(S.X, { th, hk, pr }); smgSet(F, a, S, W.map((g, i) => smgB(a, S.Hs[i].T, g, { str: [0.5, 0.5, 0.54, 0.6, 0.95][i], wt: i === 4 ? 19 : 12, back: D[i] < 0, smK: 'moon', smL: i }))); smgAfter(a, z + 0.2);
}
// c0: her hand's out. c1: it shuts, and the first of them's gone. c2: so's the last but one. c3: and that one. st: what's left of the six goes. Z: right across. up: she's on her feet
function smgCountPlan(F, a) {
  const S = smgBegin(F, a, 'count'), u = a.actor, B = jgBeat(F, a, SMG_BT.smgCount), W = foeWild(F.living('hero'), 6, F.rng), K = ['c', 'b', 'h', 't', 'c', 'b'], D = [1, -1, 1, -1, -1, 1], c0 = 0.7, c1 = 1.3, c2 = 4.5, c3 = 5.3; S.moon = true; S.see = [[0, 1], [c3 - 0.1, 1], [c3 + 0.02, 0]];
  S.po(0.14, 'idle').po(c0, 'cn0', 0.4).po(c1 - 0.1, 'cn0').po(c1, 'cn1', 0.1, 'in').po(c3, 'cn1').po(c3 + 0.4, 'low', 0.3).stay(c3 + 0.3); let T = 0;
  W.forEach((g, i) => { const w = T ? T + 0.18 : c3 + 0.4; T = i ? T + B[i] : B[0]; const e = T - 0.16; S.stay(Math.max(w, S.P[S.P.length - 1][0])).go(e, g.x + D[i] * (SMG_R[K[i]] + 14), sfkGy(a, g, 3), 'io'); S.po(w + 0.06, 'wk', 0.06); S.cut(T, g, K[i], D[i], { sw: 0.07, spark: true }); });
  // she isn't anywhere. And then she's walking
  const R = sfkRow(F), st = T + 0.8, Z = T + B[6], X = Math.min(440, R.x1 + 74), n = 5, dt = 0.44, w = Z - SMG_LAST - n * dt; S.po(T + 0.5, 'low', 0.1).stay(T + 0.5).go(w - 0.1, 566, 16, 'io').face(w - 0.2, 1); S.x = 566; S.gy = 16; S.tread(w, [[X, 14]], n, dt); S.po(Z - 0.3, 'x0', 0.16, 'out').po(Z - 0.1, 'x0').po(Z, 'x1', 0.1, 'in').po(Z + 0.05, 'x1').po(Z + 0.2, 'x2', 0.14, 'out').po(Z + 1.5, 'x2').stay(Z - 0.1).go(Z, X - 34, 14, 'in').go(Z + 0.2, X - 42, 14, 'out').stay(Z + 1.5);
  S.Hs.push({ T: Z, g: null, X: X - 34, side: 1, k: 'x' }); S.see.push([Z - 0.14, 0], [Z, 1]); const kn = Z + 2.0, up = Z + 4.3; S.po(kn, 'kn', 0.4, 'in').po(up - 0.4, 'kn').po(up, 'low', 0.34).stay(up).po(up + 0.1, 'hop0', 0.1).po(up + 0.2, 'hb', 0.08).po(up + 0.5, 'hb').po(up + 0.62, 'low', 0.1).po(up + 1.05, 'idle', 0.36).go(up + 0.56, u.x, 0, 'lin', 0, 34);
  Object.assign(S.X, { c0, c1, c2, c3, st, Z, kn, up, fin: true, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } });
  smgSet(F, a, S, [...W.map((g, i) => smgB(a, S.Hs[i].T, g, { str: [0.4, 0.4, 0.42, 0.44, 0.46, 0.5][i], wt: 11, back: D[i] < 0, smK: 'count', smL: i })), ...rfeAll(F, a, Z, { str: 1.5, wt: 26, smK: 'last', smL: 0 })]); smgAfter(a, up + 1.15);
}
Object.assign(MOVES, {
  smgMoon: smgM('NO MOON', smgMoonPlan, Object.assign({ ult: true, noCounter: true, delay: 1.4 }, SMG_ROW)),
  smgCount: smgM('COUNT AGAIN', smgCountPlan, Object.assign({ ult: true, noCounter: true, delay: 1.6 }, SMG_ROW)),
});
