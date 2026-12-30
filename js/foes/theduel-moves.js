'use strict';
// THE DUEL: one in white, one in black (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with tdu.
//
// They were fighting before you got here and they aren't going to stop. They've no interest in you. You're in the way: one of them stands on the left of you and the other on the right.
//
// THE RULE: IT'S MIDNIGHT ON THE WHITE ONE'S SIDE AND NOON ON THE BLACK ONE'S, and there's a line between (u.tdL). At midnight only the white one gets you, and they're quick. At noon only the black one does, slow and hard.
// Whoever's on the line gets both. What they hit from there hurts both of them, too (TDU_BOTH). After every move the line's through somebody else.
// Block the last hit of a move clean, and whoever made it is wide open: the other one was only waiting for that (TDU_CUT of their health, tduOpen).
//
//   tduWhite  White             three cuts, quick, and the last of them goes through you on the way to the other one    3
//   tduBlack  Black             up, a long time up there, and down on you. Then one along the ground                   2, slow
//   tduThru   Through You       (whoever's on the line) they run at each other. They change places                     2, one each
//   tduLock   Locked            (whoever's on the line) their blades meet over your head, and they lean on them        1, three waits
//   tduRound  Round and Round   they go round all of you, and the line goes round with them like the hand of a clock    4, wild
//   tduBoth   NOON AND MIDNIGHT (on the second or third turn) it's one ordinary evening for as long as they bow. Then   5, wild, and 1 on everybody
//
// THE PLAN OF A MOVE (a.sf): w and b, one for each of them: P [when, x, y, how, height, a hop on the way], K [when it's reached, pose, how long it takes, how], fl [when, which way they face], R [when, turned how far].
// Z the line: [when, x, y, a0, a1, how]. a0 and a1 are its two ends, in degrees round (x, y), and it's midnight from a0 on to a1. k: how much of the split there is [when, 0-1]. All on the stage, not from anybody's own place.
const TDU_LOW = 0.6, TDU_CUT = 0.04, TDU_STAG = 8, TDU_BOTH = 1.5, TDU_R = Math.PI / 180, tduIs = u => !!u && u.kind === 'theduel';
const TDU_BT = {
  // before the first, and between them
  tduWhite: [[0.1, 0.27, 0.34], [0.38, 0.25, 0.52], [0, 0.46, 0.27]],
  // how long he's up there, and how long before the low one
  tduBlack: [[0.3, 0.66], [0.56, 0.46], [0.9, 0.98]],
  // before the first of them, and how far behind the other one is
  tduThru: [[0.1, 0.36], [0.36, 0.66], [0, 0.98]],
  // how long they lean on it
  tduLock: [0.5, 0.95, 1.5],
  tduRound: [[0.1, 0.38, 0.42, 0.4], [0.34, 0.5, 0.36, 0.6], [0, 0.42, 0.64, 0.36]],
  // before the first, between them, and before it falls over
  tduBoth: [[0, 0.62, 0.54, 0.7, 0.52, 0.1], [0.3, 0.52, 0.78, 0.5, 0.72, 0.34], [0.12, 0.82, 0.5, 0.58, 0.9, 0.2]],
};
const tduB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
// ---------------------------------------------------------------- the line. L: it goes through (x, y), up to tx at the top of the picture, and s across for every one down
const tduX = (L, y) => (y < L.y ? lerp(L.x, L.tx, (L.y - y) / (L.y + 20)) : L.x + L.s * (y - L.y)), tduOff = (L, h) => h.x - tduX(L, h.y - 14);
const tduHalf = (u, h) => { const L = u.tdL; if (!L || !h) return 'on'; const d = tduOff(L, h); return Math.abs(d) < 13 ? 'on' : (d < 0) === (u.tdS < 0) ? 'w' : 'b'; };
// through somebody, and as far from everybody else as it'll go. dx: past them instead, by that much
function tduLine(H, h, dx = 0) { let R = null, bd = -1e9; const cx = H.reduce((s, q) => s + q.x, 0) / H.length; for (const s of [0, 0.16, -0.16, 0.34, -0.34]) for (const t of [78, 50, 112]) { const L = { x: h.x + dx, y: h.y - 14, s, tx: cx + t, dx }, d = Math.min(60, ...H.filter(q => q !== h).map(q => Math.abs(tduOff(L, q)))) - Math.abs(s) * 9 - Math.abs(t - 78) * 0.02; if (d > bd + 0.01) { bd = d; R = L; } } return R; }
function tduNext(F, u) { const H = sfkRow(F).H, L = u.tdL; if (H.length === 1) { const C = [0, -54, 54].filter(q => !L || Math.abs((L.dx || 0) - q) > 5); return tduLine(H, H[0], C[Math.floor(F.rng() * C.length)]); } const C = H.filter(h => !L || Math.abs(tduOff(L, h)) >= 13), h = C[Math.floor(F.rng() * C.length)] || H[0]; return tduLine(H, h); }
// its two ends as angles, with the white one on side S (-1 left, 1 right). near: whichever turn of the circle is closest to that
function tduArms(L, S, near) { const dn = Math.atan2(1, L.s) / TDU_R, up = Math.atan2(-20 - L.y, L.tx - L.x) / TDU_R + 360; let a0 = S < 0 ? dn : up, a1 = S < 0 ? up : dn + 360; if (near != null) { const k = Math.round((near - a0) / 360) * 360; a0 += k; a1 += k; } return [a0, a1]; }
// where somebody on that side stands: on the right is the enemy's own place, on the left's up the hill, behind you
const tduHome = (F, u, s) => (s > 0 ? { x: u.x, y: u.y } : { x: Math.max(84, sfkRow(F).x0 - 100), y: 240 });
// where that is on a path at s, and how high
const tduEz = (k, h) => (h === 'in' ? k * k * k : h === 'fall' ? k * k : h === 'out' ? 1 - Math.pow(1 - k, 3) : h === 'lin' ? k : k * k * (3 - 2 * k));
function tduAt(P, s) { let i = 0; while (i < P.length - 1 && P[i + 1][0] <= s) i++; const a = P[i], b = P[i + 1]; if (!b || s <= a[0]) return { x: a[1], y: a[2], z: a[4] || 0, i }; const k = clamp((s - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1), e = tduEz(k, b[3]); return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), z: lerp(a[4] || 0, b[4] || 0, e) + (b[5] || 0) * 4 * k * (1 - k), i }; }
// ---------------------------------------------------------------- one of them, being told what to do
function tduMan(x, y, d) {
  const M = { P: [[0, x, y]], K: [[0, 'id', 0]], fl: [[0, d]], R: [[0, 0]] };
  Object.defineProperties(M, {          // (not part of the plan, only of the writing of it)
    go: { value(t, X, Y, how, z, hop) { M.P.push([t, X, Y, how, z || 0, hop || 0]); return M; } }, stay: { value(t) { const l = M.P[M.P.length - 1]; if (t > l[0]) M.P.push([t, l[1], l[2], 'lin', l[4]]); return M; } }, po: { value(t, n, dur = 0, how) { M.K.push([t, n, dur, how]); return M; } }, face: { value(t, q) { M.fl.push([t, q]); return M; } }, roll: { value(t, q) { M.R.push([t, q]); return M; } },
    // legs, one and then the other
    run: { value(t0, t1) { const n = Math.max(1, Math.round((t1 - t0) / 0.105)); for (let i = 1; i <= n; i++) M.K.push([t0 + (t1 - t0) * i / n, 'r' + (i & 1 ? 'A' : 'B'), (t1 - t0) / n * 0.96]); return M; } }, last: { get() { return M.P[M.P.length - 1]; } },
  }); return M;
}
function tduBegin(F, a, m) { const u = a.actor, s = u.tdS || -1, hw = tduHome(F, u, s), hb = tduHome(F, u, -s), L = u.tdL || tduLine(sfkRow(F).H, sfkOne(a)), [a0, a1] = tduArms(L, s); return { m, s, w: tduMan(hw.x, hw.y, -s), b: tduMan(hb.x, hb.y, s), Z: [[0, L.x, L.y, a0, a1]], k: [[0, 1]], up: s < 0 ? 90 : 270, next: tduNext(F, u), side: s, clash: [] }; }
// back to where each of them stands now, a leap away from the other. The line goes to whoever's next
function tduPart(F, a, S, t, side, q = 0.05) {
  const u = a.actor; S.side = side; S.part = t; for (const [M, sd, w] of [[S.w, side, 0], [S.b, -side, q]]) { const H = tduHome(F, u, sd), l = M.last, d = Math.hypot(H.x - l[1], H.y - l[2]), D = 0.34 + d * 0.0007, t0 = t + w; M.stay(t0); M.face(t0, -sd); M.go(t0 + D, H.x, H.y, 'lin', 0, 20 + d * 0.17); M.po(t0 + 0.02, 'jA', 0.1).po(t0 + D - 0.06, 'jA').po(t0 + D + 0.02, 'ln', 0.08).po(t0 + D + 0.14, 'ln').po(t0 + D + 0.42, 'id', 0.28); S.end = Math.max(S.end || 0, t0 + D + 0.42); }
  const z = S.Z[S.Z.length - 1], [a0, a1] = tduArms(S.next, side, z[3]); if (z[0] < t) S.Z.push([t, z[1], z[2], z[3], z[4], 'lin']); S.Z.push([t + 0.5, S.next.x, S.next.y, a0, a1, 'io']); return S;
}
// give it to the engine. who: whose last hit it is. The engine's own body, which nobody sees, goes with that one
function tduSet(F, a, S, L, who, o = {}) {
  const u = a.actor, T = Math.max(...L.map(b => b.L)) - a.t0, p = tduAt(S[who].P, T), P = [[0, u.x, 0], [T - 0.36, u.x, 0], [T - 0.34, p.x, p.y - u.y, 'lin'], [T + 0.7, p.x, p.y - u.y], [T + 0.72, u.x, 0, 'lin']]; S.T = L.map(b => b.L - a.t0).filter((q, i, A) => A.indexOf(q) === i); S.who = who;
  sfkSet(F, a, [[0.1, 'idle', 0.1], [T, 'idle', 0]], L, Object.assign(S, { P, fl: [[0, 1]], past: true, home: { at: S.end - T, dur: 0.02 } })); for (const b of a.blows) b.sfkFor = null; if (!o.whole) S.alt = tduOpen(F, a, S, who, T); a.move = Object.assign({}, a.move, { end: S.end - T + 0.1 });
}
// THE LAST HIT BLOCKED CLEAN. Whoever made it is thrown back, wide open, you hit them, and here comes the other one
function tduOpen(F, a, S, who, T) {
  const u = a.actor, X = S[who], Y = S[who === 'w' ? 'b' : 'w'], keep = (L, t) => L.filter(q => q[0] <= t), R = { m: S.m, s: S.s, clash: S.clash.filter(c => c.t <= T), next: S.next, k: S.k, up: S.up }, p = tduAt(X.P, T), q = tduAt(Y.P, T), g = a.blows.length ? a.blows[a.blows.length - 1].tgt || a.target : a.target, d = p.x >= g.x ? 1 : -1, Tc = T + 0.68, mk = (M, r) => { const N = tduMan(r.x, r.y, 1); N.P = keep(M.P, T - 0.001).concat([[T, r.x, r.y, 'lin', r.z]]); N.K = keep(M.K, T + 0.001); N.fl = keep(M.fl, T); N.R = keep(M.R, T).map(z => z.slice()); { const z = N.R[N.R.length - 1]; N.R.push([T + 0.2, 360 * Math.round(z[1] / 360)]); } return N; };
  const x = mk(X, p), y = mk(Y, q), rx = g.x + d * Math.max(62, Math.abs(p.x - g.x)); x.face(T + 0.01, -d); x.go(T + 0.12, rx + d * 8, p.y, 'out', 0).stay(Tc); x.po(T + 0.07, 'rc', 0.07, 'out').po(T + 0.3, 'rc').po(T + 0.62, 'rd', 0.22);
  const e = q.x >= rx ? 1 : -1, y0 = p.y + 6; y.face(T + 0.02, -e); y.go(T + 0.16, q.x, q.y, 'io', 0).go(Tc, clamp(rx + d * 8 + e * 66, 40, 604), y0, 'in', 0, 6).go(Tc + 0.14, clamp(rx + d * 8 - e * 40, 40, 604), y0, 'lin').go(Tc + 0.38, clamp(rx + d * 8 - e * 84, 40, 604), y0, 'out'); y.po(T + 0.16, 'rd', 0.14); y.run(T + 0.2, Tc - 0.1); y.po(Tc - 0.09, 'cL', 0.06).po(Tc, 'fA', 0.08, 'in').po(Tc + 0.12, 'fB', 0.1).po(Tc + 0.26, 'zn', 0.12, 'out').po(Tc + 0.5, 'zn');
  x.po(Tc, 'rd').po(Tc + 0.05, 'hu', 0.05, 'out').po(Tc + 0.4, 'hu'); x.go(Tc + 0.2, rx + d * 8 + e * 16, p.y, 'out').stay(Tc + 0.5); R.w = who === 'w' ? x : y; R.b = who === 'w' ? y : x; R.Z = keep(S.Z, T); { const w = tduZ(S.Z, T); R.Z.push([T, w.x, w.y, w.a0, w.a1, 'lin'], [Tc, (rx + g.x) / 2, g.y - 24, w.a0, w.a1, 'io']); }
  tduPart(F, a, R, Tc + 0.56, S.side); const P = [[0, u.x, 0], [T - 0.36, u.x, 0], [T - 0.34, p.x, p.y - u.y, 'lin'], [T, rx, p.y - u.y, 'lin'], [T + 0.12, rx + d * 8, p.y - u.y, 'out'], [Tc + 0.3, rx + d * 8, p.y - u.y], [Tc + 0.32, u.x, 0, 'lin']];
  return { tail: [[0.3, 'idle', 0.1]], end: R.end - T + 0.1, sf: Object.assign(R, { P, home: { at: R.end - T, dur: 0.02 }, open: { t: T, who, at: Tc, x: rx + d * 8, y: p.y, e } }) };
}
// where the line is at s: everything between one row and the next
function tduZ(Z, s) { let i = 0; while (i < Z.length - 1 && Z[i + 1][0] <= s) i++; const A = Z[i], B = Z[i + 1]; if (!B || s <= A[0]) return { x: A[1], y: A[2], a0: A[3], a1: A[4] }; const k = tduEz(clamp((s - A[0]) / Math.max(0.001, B[0] - A[0]), 0, 1), B[5]); return { x: lerp(A[1], B[1], k), y: lerp(A[2], B[2], k), a0: lerp(A[3], B[3], k), a1: lerp(A[4], B[4], k) }; }

// WHITE. Straight at the other one. You're standing there
function tduWhitePlan(F, a) {
  const S = tduBegin(F, a, 'white'), s = S.s, g = sfkOne(a), B = jgBeat(F, a, TDU_BT.tduWhite), W = S.w, K = S.b, go = 0.42 + B[0], T0 = go + 0.28, T1 = T0 + B[1], T2 = T1 + B[2], C = T2 + 0.42, y = g.y - 3, X = g.x + s * 78, mx = clamp(g.x - s * 128, 124, 500);
  W.po(0.28, 'rd', 0.24).po(go - 0.03, 'rd').stay(go).run(go, T0 - 0.12).go(T0 - 0.02, X, y, 'fall').go(T2 - 0.14, X + s * 10, y).go(T2, X - s * 13, y, 'in').go(T2 + 0.14, g.x - s * 34, y, 'lin').go(C, mx + s * 58, y + 4, 'out');
  W.po(T0 - 0.08, 'cL', 0.1).po(T0, 'cU', 0.075, 'in').po(T0 + 0.08, 'cV', 0.08, 'out').po(T1 - 0.075, 'cV').po(T1, 'cD', 0.075, 'in').po(T1 + 0.08, 'cE', 0.08, 'out').po(T2 - 0.09, 'cL', 0.12).po(T2, 'fA', 0.08, 'in').po(T2 + 0.13, 'fA').po(C - 0.1, 'cL', 0.14).po(C, 'cU', 0.09, 'in').po(C + 0.12, 'cU');
  K.po(0.34, 'gd', 0.26).po(T2 - 0.08, 'rd', 0.3).stay(T2 - 0.06).run(T2 - 0.04, C - 0.12).go(C, mx - s * 58, y + 8, 'fall').po(C, 'cD', 0.1, 'in').po(C + 0.12, 'cD');
  S.clash.push({ t: C, x: mx, y: y - 33, y0: y + 6 }); S.g = g; S.W = [g, g, g]; const u0 = S.up, z = S.Z[0]; S.Z.push([go, z[1], z[2], z[3], z[4], 'lin'], [T0, g.x - s * 48, g.y - 24, u0 + s * 9, u0 + 180 + s * 9, 'io'], [T1, g.x - s * 52, g.y - 24, u0 - s * 5, u0 + 180 - s * 5, 'out'], [T2, g.x - s * 58, g.y - 26, u0 + s * 12, u0 + 180 + s * 12, 'out'], [C, mx, y - 50, u0, u0 + 180, 'io'], [C + 0.16, mx, y - 50, u0, u0 + 180, 'lin']);
  tduPart(F, a, S, C + 0.18, s); tduSet(F, a, S, [tduB(a, T0, g, { str: 0.52, wt: 8, tdu: 'white', tdI: 0, tdW: 'w' }), tduB(a, T1, g, { str: 0.5, wt: 8, tdu: 'white', tdI: 1, tdW: 'w' }), tduB(a, T2, g, { str: 0.72, wt: 12, tdu: 'white', tdI: 2, tdW: 'w' })], 'w');
}
// BLACK. Up, and he stays up there. All of his weight comes down behind it, and the next one's along the ground
function tduBlackPlan(F, a) {
  const S = tduBegin(F, a, 'black'), s = S.s, q = -s, g = sfkOne(a), B = jgBeat(F, a, TDU_BT.tduBlack), W = S.w, K = S.b, tk = 0.46, ap = tk + 0.4, dv = ap + B[0], T0 = dv + 0.2, T1 = T0 + B[1], C = T1 + 0.52, y = g.y + 4, X = g.x + q * 62, h = K.last, z = S.Z[0], u0 = S.up;
  K.po(0.3, 'cr', 0.26).po(tk - 0.04, 'cr').stay(tk).go(ap, lerp(h[1], X, 0.6), lerp(h[2], y, 0.6), 'out', 98).go(dv, X + q * 44, y, 'io', 104).go(T0, X, y, 'in', 0).stay(T0 + 0.14).go(T1 - 0.1, X + q * 19, y).go(T1, X + q * 13, y, 'in').go(C, X, y, 'io'); K.po(tk + 0.1, 'jA', 0.12).po(ap, 'jB', 0.26).po(dv - 0.02, 'jD', B[0] * 0.9).po(T0 - 0.1, 'jD').po(T0, 'ld', 0.1, 'in').po(T0 + 0.2, 'ld').po(T1 - 0.11, 's0', Math.min(0.3, B[1] - 0.34)).po(T1, 's1', 0.09, 'in').po(T1 + 0.12, 's2', 0.1, 'out').po(C - 0.14, 's2').po(C, 'pU', 0.13, 'in').po(C + 0.14, 'pU');
  W.po(0.36, 'gd', 0.26).po(T1 - 0.02, 'rd', 0.3).stay(T1 + 0.06).run(T1 + 0.06, T1 + 0.2).go(T1 + 0.2, lerp(W.last[1], g.x, 0.34), lerp(W.last[2], g.y - 4, 0.6), 'fall').go(C, g.x + s * 22, g.y - 4, 'lin', 44, 26); W.po(T1 + 0.28, 'jA', 0.08).po(C - 0.12, 'jB', 0.12).po(C, 'jC', 0.1, 'in').po(C + 0.12, 'jC').stay(C + 0.12);
  S.clash.push({ t: C, x: g.x + q * 3, y: g.y - 98, y0: g.y + 6 }); S.g = g; S.W = [g, g]; S.up2 = ap; S.dv = dv; S.Z.push([tk, z[1], z[2], z[3], z[4], 'lin'], [dv, g.x + s * 34, g.y - 30, u0 + q * 16, u0 + 180 + q * 16, 'io'], [T0, g.x + s * 52, g.y - 22, u0 - q * 10, u0 + 180 - q * 10, 'in'], [T1, g.x + s * 56, g.y - 22, u0 + q * 6, u0 + 180 + q * 6, 'io'], [C, g.x + q * 3, g.y - 90, u0, u0 + 180, 'io'], [C + 0.14, g.x + q * 3, g.y - 90, u0, u0 + 180, 'lin']);
  tduPart(F, a, S, C + 0.16, s); tduSet(F, a, S, [tduB(a, T0, g, { str: 1.16, wt: 18, tdu: 'black', tdI: 0, tdW: 'b' }), tduB(a, T1, g, { str: 0.74, wt: 12, tdu: 'black', tdI: 1, tdW: 'b' })], 'b');
}
// THROUGH YOU. They run at each other, and pass
function tduThruPlan(F, a) {
  const S = tduBegin(F, a, 'thru'), s = S.s, g = sfkOne(a), B = jgBeat(F, a, TDU_BT.tduThru), one = F.tduFirst || (F.rng() < 0.5 ? 'w' : 'b'), two = one === 'w' ? 'b' : 'w', go = 0.4 + B[0], T = [go + 0.3, go + 0.3 + B[1]], z = S.Z[0], u0 = S.up, r = -s, end = T[1] + 0.86;
  [one, two].forEach((who, i) => {
    const M = S[who], sd = who === 'w' ? s : -s, t = T[i], y = g.y + (who === 'w' ? -9 : 7), g0 = t - 0.3; M.po(0.3, 'rd', 0.26).po(g0 - 0.02, 'rd').stay(g0).run(g0, t - 0.1).go(t, g.x + sd * 66, y, 'fall').go(t + 0.15, g.x - sd * 48, y, 'lin').go(t + 0.48, g.x - sd * 112, y, 'out');
    if (who === 'w') M.po(t - 0.07, 'cL', 0.06).po(t, 'fA', 0.07, 'in').po(t + 0.1, 'fB', 0.09).po(t + 0.24, 'zn', 0.12, 'out'); else M.po(t - 0.08, 'cL', 0.07).po(t, 'cU', 0.075, 'in').po(t + 0.1, 'cV', 0.1, 'out').po(t + 0.3, 'zn', 0.16); M.po(T[1] + 0.5, 'zn').po(T[1] + 0.68, 'fk', 0.12, 'out');
  });
  S.g = g; S.W = [g, g]; S.one = one; S.Z.push([go, z[1], z[2], z[3], z[4], 'lin'], [T[0] - 0.02, g.x, g.y - 24, u0, u0 + 180, 'io'], [T[0] + 0.28, g.x, g.y - 24, u0 + r * 84, u0 + 180 + r * 84, 'out'], [T[1] - 0.03, g.x, g.y - 24, u0 + r * 98, u0 + 180 + r * 98, 'lin'], [T[1] + 0.3, g.x, g.y - 24, u0 + r * 180, u0 + 180 + r * 180, 'out'], [end, g.x, g.y - 24, u0 + r * 184, u0 + 180 + r * 184, 'lin']);
  tduPart(F, a, S, end, -s); tduSet(F, a, S, T.map((t, i) => { const w = i ? two : one; return tduB(a, t, g, { str: w === 'w' ? 0.84 : 0.98, wt: w === 'w' ? 12 : 15, tdu: 'thru', tdI: i, tdW: w }); }), two);
}
// LOCKED. Neither of them's going to give. Then the blades slip
function tduLockPlan(F, a) {
  const S = tduBegin(F, a, 'lock'), s = S.s, g = sfkOne(a), w = jgBeat(F, a, TDU_BT.tduLock), jp = 0.44, Tm = 0.9, T = Tm + 0.32 + w, z = S.Z[0], u0 = S.up;
  for (const [M, sd, q, y] of [[S.w, s, 0, -4], [S.b, -s, 0.03, 5]]) M.po(0.32, 'cr', 0.28).po(jp - 0.02 + q, 'cr').stay(jp + q).go(Tm, g.x + sd * 61, g.y + y, 'lin', 0, 74).go(T - 0.09, g.x + sd * 56, g.y + y, 'lin').go(T, g.x + sd * 50, g.y + y, 'in').stay(T + 0.4).po(jp + q + 0.1, 'jA', 0.1).po(Tm - 0.12, 'jB', 0.16).po(Tm, 'lA', 0.1, 'in').po(Tm + 0.1, 'lA').po(T - 0.09, 'lB', T - Tm - 0.2, 'lin').po(T, 'lC', 0.08, 'in').po(T + 0.12, 'lD', 0.1, 'out').po(T + 0.36, 'lD');
  S.clash.push({ t: Tm, x: g.x, y: g.y - 92, y0: g.y + 8, big: 1 }); S.g = g; S.W = [g]; S.Tm = Tm; S.Z.push([jp, z[1], z[2], z[3], z[4], 'lin'], [Tm, g.x, g.y - 82, u0, u0 + 180, 'in'], [T - 0.08, g.x, g.y - 64, u0, u0 + 180, 'lin'], [T, g.x, g.y - 24, u0, u0 + 180, 'in'], [T + 0.4, g.x, g.y - 24, u0, u0 + 180, 'lin']);
  tduPart(F, a, S, T + 0.42, s); tduSet(F, a, S, [tduB(a, T, g, { str: 1.84, wt: 20, tdu: 'lock', tdI: 0, tdW: 'x' })], S.s > 0 ? 'w' : 'b');
}
// ROUND AND ROUND. One of them on each end of the line. It's as if somebody'd pushed a door
// smooth through every row (never past one): [when, how much]
function tduPch(R, t) { const n = R.length; if (t <= R[0][0]) return R[0][1]; if (t >= R[n - 1][0]) return R[n - 1][1]; let i = 0; while (i < n - 2 && R[i + 1][0] <= t) i++; const d = j => (R[j + 1][1] - R[j][1]) / (R[j + 1][0] - R[j][0]), m = j => { if (j <= 0 || j >= n - 1) return 0; const p = d(j - 1), q = d(j); return p * q <= 0 ? 0 : 2 * p * q / (p + q); }, h = R[i + 1][0] - R[i][0], k = (t - R[i][0]) / h, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * R[i][1] + (k3 - 2 * k2 + k) * h * m(i) + (3 * k2 - 2 * k3) * R[i + 1][1] + (k3 - k2) * h * m(i + 1); }
function tduRoundPlan(F, a) {
  const S = tduBegin(F, a, 'round'), s = S.s, R = sfkRow(F), H = R.H, B = jgBeat(F, a, TDU_BT.tduRound), cx = H.length > 1 ? R.cx : R.cx - 30, cy = R.cy - 22, r = F.tduTurn || (F.rng() < 0.5 ? 1 : -1), u0 = S.up, st = u0 - r * 90, aw = r > 0 ? st + 180 : st, ab = r > 0 ? st : st + 180, z = S.Z[0], E = [];
  // when either end of it goes over somebody
  for (const h of H) { const al = Math.atan2(h.y - 22 - cy, h.x - cx) / TDU_R; for (const [w, o] of [['w', aw], ['b', ab]]) { let f = (r * (al - o)) % 360; if (f < 0) f += 360; if (f < 26) f += 360; E.push({ f, h, w }, { f: f + 360, h, w }); } } E.sort((p, q) => p.f - q.f);
  // (two of you, one across from the other: both ends are over somebody at the same time. One of them gets it, and it isn't always the same one, or the same end)
  const V = []; for (const e of E) { const l = V[V.length - 1]; if (!l || e.f - l[0].f > 16) V.push([e]); else l.push(e); } const back = F.tduBack != null ? F.tduBack : [0, 0, 3, 2][Math.floor(F.rng() * 4)], I = back === 3 ? [0, 1, 2, 2] : back === 2 ? [0, 1, 1, 0] : [0, 1, 2, 3]; let hits = null;
  for (let n = 0; n < 24; n++) { hits = I.map(i => V[i][Math.floor(F.rng() * V[i].length)]); if (new Set(hits.map(e => e.h)).size >= Math.min(3, H.length) - (H.length > 2 && back === 2 ? 1 : 0) && new Set(hits.map(e => e.w)).size > 1) break; }
  const T = [1.02 + B[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + (back && i === back ? Math.max(0.66, B[i] + 0.2) : B[i])); const Q = [[0.24, u0], [0.72, st - r * 8]]; hits.forEach((e, i) => { Q.push([T[i], st + r * e.f]); if (back && i === back - 1) Q.push([(T[i] + T[i + 1]) / 2, st + r * (e.f + 30)]); });
  // then they go for each other, over the middle, whichever way the line gets upright again first
  const dir = back ? -r : r, l = Q[Q.length - 1][1]; const f = u0 + 180 * (dir > 0 ? Math.ceil((l + 16 - u0) / 180) : Math.floor((l - 16 - u0) / 180)), C = T[3] + 0.3 + Math.max(0.2, Math.abs(f - l) / 620), side = Math.round((f - u0) / 180) % 2 ? -s : s; Q.push([C, f]);
  const at = ang => { const q = ang * TDU_R, p = 1 / Math.hypot(Math.cos(q) / 88, Math.sin(q) / (Math.sin(q) < 0 ? 66 : 50)); return [cx + Math.cos(q) * p, Math.max(212, cy + 27 + Math.sin(q) * p)]; }, on = 0.76, off = T[3] + 0.12;
  for (const [M, o, sd] of [[S.w, aw - st, side], [S.b, ab - st, -side]]) {
    M.po(0.3, 'rd', 0.26).stay(0.4); let pv = at(Q[1][1] + o); M.run(0.4, on).go(on, pv[0], pv[1], 'io'); M.face(0.4, M.P[0][1] < pv[0] ? 1 : -1); const nx = at(tduPch(Q, on + 0.1) + o - r * 18); M.face(on, nx[0] >= pv[0] ? 1 : -1); let fd = nx[0] >= pv[0] ? 1 : -1, pa = tduPch(Q, on);
    for (let t = on + 0.05; t <= off + 0.001; t += 0.05) { const an = tduPch(Q, t), v = an - pa, sg = Math.abs(v) < 0.2 ? 0 : Math.sign(v), p = at(an + o - sg * 18 * smooth(clamp((t - on) / 0.2, 0, 1))); M.go(t, p[0], p[1], 'lin'); const dx = p[0] - pv[0]; if (Math.abs(dx) > 1.6 && Math.sign(dx) !== fd) { fd = Math.sign(dx); M.face(t, fd); } pv = p; pa = an; }
    M.stay(off); M.face(off + 0.04, -sd); M.go(C, cx + sd * 58, cy + 26 + (M === S.w ? -3 : 4), 'lin', 30, 40);
  }
  // each goes round at a run, and swings as they get to somebody
  for (const [M, w] of [[S.w, 'w'], [S.b, 'b']]) { let t = on; for (let i = 0; i < 4; i++) { if (hits[i].w !== w) continue; if (T[i] - 0.14 > t + 0.05) M.run(t, T[i] - 0.14); M.po(T[i] - 0.05, 'cL', 0.08).po(T[i], 'fA', 0.06, 'in').po(T[i] + 0.1, 'fB', 0.09); t = T[i] + 0.12; } if (off > t + 0.05) M.run(t, off); M.po(off + 0.1, 'jA', 0.08).po(C - 0.1, 'jB', 0.12).po(C, 'jC', 0.09, 'in').po(C + 0.14, 'jC'); M.stay(C + 0.14);
    // (looking at whoever it is, for as long as that takes)
    for (let i = 0; i < 4; i++) { if (hits[i].w !== w) continue; const t0 = T[i] - 0.06, t1 = T[i] + 0.12, h = hits[i].h; let b = M.fl[0][1]; for (const e of M.fl) if (e[0] <= t1) b = e[1]; M.fl = M.fl.filter(e => e[0] <= t0 || e[0] > t1); M.fl.push([t0, h.x >= tduAt(M.P, T[i]).x ? 1 : -1], [t1, b]); } M.fl.sort((p, q) => p[0] - q[0]); }
  S.clash.push({ t: C, x: cx, y: cy - 46, y0: cy + 34, big: 1 }); S.W = hits.map(e => e.h); S.rot = r; S.c = [cx, cy]; const N = [[0.24, z[1], z[2], z[3], z[4], 'lin']]; for (let t = 0.3; t < C; t += 0.04) { const k = smooth(clamp((t - 0.24) / 0.4, 0, 1)), e = smooth(clamp((t - off) / (C - off), 0, 1)), A = tduPch(Q, t); N.push([t, lerp(z[1], cx, k), lerp(lerp(z[2], cy, k), cy - 46, e), A + (z[3] - u0) * (1 - k), A + 180 + (z[4] - u0 - 180) * (1 - k), 'lin']); } S.Z.push(...N, [C, cx, cy - 46, f, f + 180, 'lin'], [C + 0.14, cx, cy - 46, f, f + 180, 'lin']);
  tduPart(F, a, S, C + 0.16, side); tduSet(F, a, S, T.map((t, i) => tduB(a, t, hits[i].h, { str: 0.6, wt: 9, tdu: 'round', tdI: i, tdW: hits[i].w })), hits[3].w);
}
// NOON AND MIDNIGHT. bw: they bow, and for as long as that lasts it's one evening. T: five times they meet, and every time they go over each other. TF: the line's been standing up all this time. It falls over
function tduBothPlan(F, a) {
  const S = tduBegin(F, a, 'both'), s = S.s, R = sfkRow(F), B = jgBeat(F, a, TDU_BT.tduBoth), W = jgWho(F, a, 5), go = 2.02 + B[0], T = [go + 0.44], z = S.Z[0], u0 = S.up, cx = R.cx, cy = R.cy - 20; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const TF = T[4] + 0.94 + B[5], yf = Math.min(350, Math.max(...R.H.map(h => h.y)) + 17), yb = Math.min(...R.H.map(h => h.y)) - 13, far = q => (q < 0 ? [88, 244] : [560, 290]), out = TF + 1.72;
  for (const [M, sd, me] of [[S.w, s, 0], [S.b, -s, 1]]) {
    const f = far(sd), g0 = W[0]; M.po(0.16, 'cr', 0.12).stay(0.18).go(0.6, f[0], f[1], 'lin', 0, 44).po(0.26, 'jA', 0.08).po(0.54, 'jA').po(0.62, 'ln', 0.08).po(0.92, 'lo', 0.26).po(1.0, 'lo').po(1.34, 'bw', 0.32).po(1.56, 'bw').po(1.84, 'lo', 0.26).po(go - 0.04, 'rd', 0.2).stay(go).run(go, T[0] - 0.1).go(T[0], g0.x + sd * 62, g0.y + (me ? 5 : -4), 'fall');
    W.forEach((g, i) => {
      const q = i & 1 ? -sd : sd, t = T[i], up = (i + me) & 1; M.po(t - 0.07, up ? 'cL' : 'cV', 0.08).po(t, up ? 'cU' : 'cD', 0.07, 'in'); if (i < 4) { const n = W[i + 1], hi = !((i + me) & 1), t1 = T[i + 1], d = t1 - t; M.stay(t + 0.12); M.go(t1 - 0.02, n.x - q * 62, n.y + (me ? 5 : -4), 'lin', 0, hi ? 88 : 8); M.face(t + 0.12 + (d - 0.14) * 0.62, q);
        if (hi) { M.po(t + 0.2, 'jA', 0.08).po(t1 - 0.16, 'jA'); M.roll(t + 0.14, 0).roll(t1 - 0.14, 360).roll(t1 - 0.139, 0); } else M.po(t + 0.2, 'sl', 0.08).po(t1 - 0.17, 'sl'); }
    });
    // to the front of you all, or behind. Then both at once, right across
    const y = me ? yb : yf, q = me ? -s : s; M.stay(T[4] + 0.16); M.go(TF - 0.42, cx + q * 138, y, 'io', 0, 16).stay(TF - 0.14).go(TF + 0.02, cx - q * 30, y, 'fall').go(TF + 0.3, cx - q * 108, y, 'out'); M.po(T[4] + 0.26, 'rA', 0.08).po(T[4] + 0.42, 'rB', 0.1).po(TF - 0.34, 'rd', 0.12).po(TF - 0.13, 'rd').po(TF - 0.03, 'fA', 0.09, 'in').po(TF + 0.08, 'fA').po(TF + 0.24, 'zn', 0.14, 'out').po(TF + 0.8, 'zn').po(TF + 1.12, 'lo', 0.3).po(TF + 1.3, 'lo').po(TF + 1.56, 'lb', 0.2).po(out, 'lb'); M.face(T[4] + 0.18, me ? s : -s); M.face(TF - 0.44, -q);
  }
  // the line: whole again at the first of them, half round between one and the next, and then over it goes
  const flat = s < 0 ? u0 - 90 + 720 : u0 + 90 + 720; S.Z.push([0.2, z[1], z[2], z[3], z[4], 'lin'], [0.95, cx, cy, u0, u0 + 180, 'io'], [T[0] - 0.02, W[0].x, W[0].y - 40, u0, u0 + 180, 'io']); W.forEach((g, i) => { S.clash.push({ t: T[i], x: g.x, y: g.y - 36, y0: g.y + 8, big: i === 0 || i === 4 ? 1 : 0, hit: 1 }); if (i) S.Z.push([T[i] - 0.05, g.x, g.y - 40, u0 + 180 * i, u0 + 180 + 180 * i, 'io']); S.Z.push([T[i] + 0.1, g.x, g.y - 40, u0 + 180 * i + (i & 1 ? -3 : 3), u0 + 180 + 180 * i + (i & 1 ? -3 : 3), 'lin']); });
  S.Z.push([T[4] + 0.24, cx, cy, u0 + 720, u0 + 900, 'io'], [TF, cx, cy + 4, flat, flat + 180, 'in'], [out, cx, cy + 4, flat, flat + 180, 'lin']); S.k = [[0, 1], [0.34, 1], [0.98, 0], [T[0] - 0.012, 0], [T[0] + 0.2, 1], [TF + 0.82, 1], [TF + 1.24, 0], [out + 0.3, 0], [out + 0.5, 1]];
  Object.assign(S, { fin: true, W, go, TF, cx, cy, yf, yb, out, bw: 1.34, bo: 1.84 }); tduPart(F, a, S, out, -s); { const L = S.next, A = tduArms(L, -s, flat); S.Z.splice(S.Z.length - 2, 2, [out + 0.28, cx, cy + 4, flat, flat + 180, 'lin'], [out + 0.3, L.x, L.y, A[0], A[1], 'lin']); }
  tduSet(F, a, S, T.map((t, i) => tduB(a, t, W[i], { str: 0.42, wt: 8, tdu: 'both', tdI: i, tdW: 'x' })).concat(rfeAll(F, a, TF, { str: 1.0, wt: 20, tdu: 'both', tdI: 5, tdW: 'x' })), s < 0 ? 'w' : 'b', { whole: true });
}
const tduM = (name, plan, o) => Object.assign({ name, who: 'theduel', ranged: true, delay: 1, camTall: 112, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.5, carryAll: true }, o), TDU_ROW = { spread: 'row', mix: true, wild: true };
// somebody that one of them can get at
const tduAim = w => (F, u) => { const L = F.living('hero').filter(h => { const q = tduHalf(u, h); return w === 'on' ? q === 'on' : q === w; }), M = L.length ? L : F.living('hero').filter(h => tduHalf(u, h) === 'on'); return M.length ? M[Math.floor(F.rng() * M.length)] : null; };
Object.assign(MOVES, {
  tduWhite: tduM('White', tduWhitePlan, { aimAt: tduAim('w') }), tduBlack: tduM('Black', tduBlackPlan, { aimAt: tduAim('b') }), tduThru: tduM('Through You', tduThruPlan, { aimAt: tduAim('on') }), tduLock: tduM('Locked', tduLockPlan, { aimAt: tduAim('on') }),
  tduRound: tduM('Round and Round', tduRoundPlan, TDU_ROW), tduBoth: tduM('NOON AND MIDNIGHT', tduBothPlan, Object.assign({ delay: 1.2, end: 2.6 }, TDU_ROW)),
});
KITS.theduel = { name: 'The Duel', art: 'theduel', hp: 1750, stats: { str: 74, mag: 28, def: 20, res: 18, spd: 41, eva: 4 }, stagger: 54, weak: ['frost'], resist: ['light'], pickY: 56, moves: ['tduWhite', 'tduBlack', 'tduThru', 'tduLock', 'tduRound', 'tduBoth'],
  ai: (F, u) => { const m = u.mem, H = F.living('hero'), n = H.length, c = { on: 0, w: 0, b: 0 }; for (const h of H) c[tduHalf(u, h)]++; if (!m.tdB && (u.hp <= u.hpMax * TDU_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.tdB = 1; return sfkSay(u, 'tduBoth'); }
    return sfkPick(F, u, [['tduWhite', c.w ? 1 : c.on ? 0.7 : 0], ['tduBlack', c.b ? 1 : c.on ? 0.7 : 0], ['tduThru', c.on ? 1.2 : 0], ['tduLock', c.on ? 1 : 0], ['tduRound', n > 1 ? 1.15 : 0], ['tduBoth', m.tdB && sfkAgo(u, 'tduBoth') > 4 ? 0.9 : 0]]); } };

// ---------------------------------------------------------------- the line's always somewhere, and it stays where they left it
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (tduIs(u)) { const H = F.units.filter(h => h.side === 'hero' && !h.off); u.tdS = -1; u.tdL = H.length ? tduLine(H, H[0]) : { x: 264, y: 275, s: 0, tx: 314, dx: 0 }; } return F; };
  const fe0 = fightEmit; fightEmit = function (F, type, o) { const r = fe0.apply(this, arguments); if (type === 'actEnd' && o && o.act && tduIs(o.act.actor) && o.act.sf && o.act.sf.next) { const u = o.act.actor, S = o.act.sf; u.tdL = S.next; u.tdS = S.side; } return r; };
  // blocked clean, before the engine's counted it: what comes after's different now
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    if (a && tduIs(a.actor) && a.sf && a.sf.alt && b && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge' && !b.evaded) {
      const Q = a.sf.alt, u = a.actor; a.sf.alt = null; sfkCut(a, b, Q.tail, Q.end, Q.sf); const O = Q.sf.open; fightEmit(F, 'tduOpen', { unit: u, act: a });
      se5Due(F, b.L + (O.at - O.t), () => { if (u.down || F.over) return; const n = Math.min(u.hp - 1, Math.max(1, Math.round(u.hpMax * TDU_CUT))); if (n <= 0) return; fightHurt(F, u, n); if (F.stats) F.stats.dealt += n; if (!u.broken && u.stagMax) u.stag = Math.min(u.stagMax * 0.98, (u.stag || 0) + TDU_STAG); fightEmit(F, 'tduCut', { unit: u, dmg: n, by: O.who === 'w' ? 'b' : 'w', act: a }); });
    }
    return fr0.apply(this, arguments);
  };
}
{ const load = () => {
  RFE_KINDS.add('theduel'); sfkFights('theduel', 'The Duel', { low: 0.5, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['theduel' + e]) FIGHTS['theduel' + e] = Object.assign({}, FIGHTS['theduel' + e], { field: 'dunes' });
  // from the line you get both of them
  SFK_DMG.push((F, u) => (tduIs(u) && F.act && F.act.actor && F.act.actor.side === 'hero' && !F.act.done && tduHalf(u, F.act.actor) === 'on' ? TDU_BOTH : 1)); SFK_AUTO.push((F, u, id, m, t) => (tduIs(t) && u && tduHalf(t, u) === 'on' ? 4 : 0));
  SFK_STAT.push((F, u, add) => { if (tduIs(u)) return add('tduTwo'); if (u.side !== 'hero' || u.down) return; const E = F.units.find(q => tduIs(q) && !q.down); if (E) add({ on: 'tduOn', w: 'tduNight', b: 'tduNoon' }[tduHalf(E, u)]); });
  sfkGloss([{ id: 'tduTwo', name: 'Two of Them', icon: 'tduTwo', short: 'At midnight the white one attacks, at noon the black one.', full: 'At midnight the white one attacks, fast. At noon it is the black one, slow and hard. Both attack a fighter on the line, but that fighter\'s hits hurt both of them. If the last hit of a move is blocked CLEAN, the other one cuts the attacker.' }, { id: 'tduNight', name: 'Midnight', icon: 'tduNight', short: 'Only the white one attacks here. They are fast.', full: 'It is midnight where this fighter stands. Only the white one attacks here, and they are fast.' }, { id: 'tduNoon', name: 'Noon', icon: 'tduNoon', short: 'Only the black one attacks here. Slow and hard.', full: 'It is noon where this fighter stands. Only the black one attacks here, slow and hard.' }, { id: 'tduOn', name: 'On the Line', icon: 'tduOn', short: 'Both attack here. This fighter\'s hits hurt both.', full: 'This fighter is standing on the line. Both of them attack here, but this fighter\'s hits do 50% more damage, because they hurt both of them.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
