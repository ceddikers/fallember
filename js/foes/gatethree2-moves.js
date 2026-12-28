'use strict';
// THE THREE AT THE GATE (area 6 act 2's boss, docs/plan/83-area-6-again.md section 8; 2026-12-26), from half on. Data and engine only: this runs in Node (tools/check.js). The doors are drawn in gatethree2.js, and
// everything round them in gatethree2-fx.js. The rule and the first half are in gatethree-moves.js.
//
// What counts is what the three of them have between them (ygtSum). Each of these comes on nobody's turn, between two others (ygtDue):
//   at half   ygtShut    THE GATE SHUTS   two stone doors come up out of the sand and close behind everybody, as far as they've ever been closed. No blows
//             ygtThree   Three Hands      straight after it, and now and then from there on: six cuts, a different one of them each time, and the sword doesn't come down in between
//   at 15%    ygtToday   IT ISN'T TODAY   the sword stands in the sand. Two of them put their backs to the doors (beaten or not: they get up for this), and the one who's left comes up the middle with it while they shut
//
// NELL. If you've beaten her she's there at the end, a hand on each door, and the last hit doesn't come. The user, 2026-12-26: "Keep her". To take her out, make this false: nothing else has to change
// (what she looks like and what she says is at the end of gatethree2-fx.js)
const YGT_NELL = true, ygtNell = F => YGT_NELL && (F.def && F.def.ygtNell != null ? !!F.def.ygtNell : typeof felled === 'function' && !!felled('nell'));

// ---------------------------------------------------------------- the doors. l and r: where their edges are on the stage, y: the line they stand on. yc: how much nearer they've come by the last shove, y1: when they meet
const YGT_GT = { l: 150, r: 440, y: 226, yc: 242, y1: 300 }, YGT_SIT = { yew: [598, 252], rowan: [522, 243], thorn: [462, 244] };          // (and where whoever's beaten sits)
const YGT_SD = { up: 0.6, top: 2.1, in: 2.3, shut: 3.05, toss: 3.35, end: 5.3 };          // (the scene at half: they start up, they're all the way up, they start in, they stop, the sword goes round)
// the last move: how far shut they are at s, 0 as they stand, 1 a shoulder's width. J.sh: the shoves that get them there, [when, how long, how far]
function ygtShutK(J, s) { let k = 0; for (const [t, d, to] of J.sh) { if (s <= t) break; const z = clamp((s - t) / d, 0, 1); k = lerp(k, to, to === 1 ? Math.pow(z, 2.3) : to === 0 ? smooth(z) : 1 - Math.pow(1 - z, 2.2)); } return k; }
const ygtEdge = (J, s) => { const k = ygtShutK(J, s), n = J.near; return { l: lerp(YGT_GT.l, J.cx - J.hw, k), r: lerp(YGT_GT.r, J.cx + J.hw, k), y: k <= n ? lerp(YGT_GT.y, YGT_GT.yc, k / n) : lerp(YGT_GT.yc, YGT_GT.y1, smooth((k - n) / (1 - n))), k }; };

// ---------------------------------------------------------------- somebody's part in a move, put together a bit at a time. go: from where they are to there, a step at a time (o.over: over the top, o.bow: round)
function ygtBody(q, x = q.x, gy = 0) {
  const b = { u: q, P: [[0, x, gy]], K: [], fl: [[0, 1]], tail: [], o: {}, x, gy };
  b.go = (t0, t1, X, g, o = {}) => { if (o.over || o.bow) b.P.push([t0, b.x, b.gy], [t1, X, g, o.e || 'lin', 0, o.over || 0, o.bow || 0]); else ygtSteps(b.P, t0, t1, b.x, b.gy, X, g, o.st || 48); b.x = X; b.gy = g; return b; };
  b.to = (t, X, g, e, h) => { b.P.push([t, X, g, e || null, h || 0]); b.x = X; b.gy = g; return b; }; b.k = (...L) => { b.K.push(...L); return b; }; return b;
}
// caught, and straight into the cut. c: when it's in hand, T: the blow. side: 1 from their own side, -1 from behind
function ygtCatchCut(b, c, T, g, side, dy = -4) {
  const X = g.x + side * YGT_BACK[ygtN(b.u)], gy = g.y + dy - b.u.y; b.to(c - 0.03, X + side * 11, gy).to(T - 0.09, X + side * 15, gy, 'out').to(T, X, gy, 'in'); b.k([c - 0.13, 'cA', 0.12], [c, 'fA', 0.05, 'out'], [T - 0.085, 'fA', 0], [T, 'fC', 0.085, 'in']); return X;
}
// (lead up to the last blow, tail after it)
const ygtSplit = (b, Z) => { const K = b.K.slice().sort((p, q) => p[0] - q[0]); b.K = K.filter(k => k[0] <= Z + 1e-6); b.tail = K.filter(k => k[0] > Z + 1e-6).map(k => [k[0] - Z].concat(k.slice(1))); return b; };

// ================================================================ THE GATE SHUTS
function ygtShutPlan(F, a) {
  F.ygtHalf = true; const u = a.actor; if (u.broken) ygtRise(F, u); const q = YGT_SD, S = F.ygt, was = S.st === 'down' ? { x: S.x, y: S.y } : null, z = was ? 0 : F.ygtFly && F.ygtFly.tc > F.t ? F.ygtFly.tc - F.t : 0, L = [u]; for (let m = ygtNext(F, u); m && !L.includes(m); m = ygtNext(F, m)) L.push(m); if (L.length > 2 && YGT_ALL.indexOf(L[1].kind) < 0) L.length = 1;
  const B = ygtUp(F).filter(v => v === u || ygtAble(v)).map(v => ygtBody(v)), of = v => B.find(b => b.u === v), me = of(u), sw = []; if (was) ygtGive(F, u, 'set');
  // whoever's got it stands it in the sand and waits. The other two look at the ground
  if (was) { const X = was.x + 32, gy = was.y - u.y, t1 = 0.3 + Math.abs(X - u.x) / 260; me.go(0.2, t1, X, gy).k([0.2, 'idle', 0.1], [0.34, 'wk', 0.14], [t1, 'wk', 0], [t1 + 0.24, 'oA', 0.24], [q.shut + 0.05, 'oA', 0], [q.shut + 0.2, 'oB', 0.13, 'in']); sw.push([0, 'd', was.x, was.y, 96], [t1 + 0.22, 'h', u]); me.go(q.shut + 1.2, q.end - 0.3, u.x, 0); }
  else { sw.push([0, 'h', u]); me.k([z + 0.2, 'idS', 0.1], [z + 0.46, 'oB', 0.24], [z + 0.6, 'oA', 0.12, 'in'], [q.shut + 0.05, 'oA', 0], [q.shut + 0.2, 'oB', 0.13, 'in']); }
  for (const b of B) if (b !== me) b.k([0.4, 'idle', 0.2], [0.85, 'inA', 0.42], [q.shut - 0.02, 'inA', 0], [q.shut + 0.08, 'guard', 0.09, 'out'], [q.shut + 0.2, 'guard', 0]);
  // and then it goes round, and nobody looks at it
  const G = L.length > 2 ? [[L[0], L[1]], [L[1], L[2]]] : L.length > 1 ? [[L[0], L[1]], [L[1], L[0]]] : []; let tr = q.toss, last = u; for (const [f, g] of G) { const tc = tr + 0.4, x = of(f), y = of(g); x.k([tr - 0.09, 'pA2', 0.12, 'out'], [tr, 'pB', 0.06, 'in'], [tr + 0.14, 'pB', 0], [tr + 0.4, 'guard', 0.24]); y.k([tc - 0.16, 'cA', 0.16], [tc, 'cB', 0.06, 'out'], [tc + 0.12, 'cB', 0]); sw.push([tr, 'f', { to: tc, P: [[tr, null], [lerp(tr, tc, 0.5), (f.x + g.x) / 2, Math.min(f.y, g.y) - 158, 1e5], [tc, null]], u: g, n: -2 }], [tc, 'h', g]); last = g; tr = tc + 0.28; }
  for (const b of B) b.k([q.end - 0.3, b.u === last ? 'idS' : 'guard', 0.24], [q.end - 0.02, b.u === last ? 'idS' : 'idle', 0.26]);
  ygtSet(F, a, me, [], { end: q.end, sw, kd: { m: 'shut' }, ygTo: last }, B.filter(b => b !== me));
}

// ================================================================ THREE HANDS
// T: the six of them. With all three: him from in front, her from behind, Thorn from over the top, her again, and he throws it through somebody, and Thorn's on the other side of them. With two they take turns,
// one each side, and it's the same at the end: thrown by one of them, finished by the other. The fifth's in the air: block it clean and there's no sixth
const YGT_BT3 = [[0.7, 1.15, 1.9, 2.3, 3.2, 3.5], [0.7, 1.4, 1.9, 2.25, 3.1, 3.45], [0.7, 1.15, 1.75, 2.3, 3.0, 3.5]];
function ygtThreePlan(F, a) {
  const on = ygtUp(F).filter(v => v === a.actor || ygtAble(v)), [Y, R, O] = ['yew', 'rowan', 'thorn'].map(n => on.find(v => ygtN(v) === n) || null), three = !!(Y && R && O), p = Y || R, q = O || R, S = F.ygt, had = S.st === 'held' && on.includes(S.who) ? S.who : null, zz = S.who !== p ? ygtGive(F, p, 'call') : F.ygtFly && F.ygtFly.tc > F.t ? F.ygtFly.tc - F.t : 0, z = Math.max(0, zz), T = jgBeat(F, a, YGT_BT3).map(b => b + 0.66 + z), W0 = ygtWho(F, a, 4), [A, B, C, D] = W0, sw = [[0, 'h', p]], L = [];
  const Bs = on.map(v => ygtBody(v)), of = v => Bs.find(b => b.u === v), b1 = of(p), b2 = of(q), b3 = three ? of(R) : null, by = v => (v === a.actor ? {} : { ygBy: ygtN(v) }), cut = (T0, v, g, str, o) => sfkB(a, T0, g, Object.assign({}, YGT_S, { ranged: true, str: ygtStr(str) }, by(v), o)), fly = (tr, tc, v, cp, P, n) => sw.push([tr, 'f', { to: tc, P, u: v, n, cp }], [tc, 'h', v]), arc = (tr, tc, x0, x1, y) => [[tr, null], [lerp(tr, tc, 0.5), (x0 + x1) / 2, y, 1e5], [tc, null]];
  // (it's called for: whoever had it lets it go)
  if (z > 0.05) { b1.k([Math.max(0.04, z - 0.16), 'cA', 0.18], [z, 'cB', 0.07, 'out'], [z + 0.08, 'cB', 0]); if (had && had !== p) { const tr = Math.max(0.06, F.ygtFly ? F.ygtFly.tr - F.t : 0.2), w = F.ygtFly && F.ygtFly.prev ? F.ygtFly.prev.tc - F.t : 0; if (w > 0.1) of(had).k([w - 0.04, 'cA', Math.min(0.16, w - 0.05)], [w + 0.02, 'cB', 0.06, 'out']); of(had).k([tr - 0.02, 'pA2', 0.14], [tr + 0.03, 'pB', 0.05, 'in'], [tr + 0.18, 'pB', 0], [tr + 0.36, 'idle', 0.18]); } } else b1.k([0.01, 'idS', 0]);
  // 1. from in front
  const n1 = ygtN(p), X1 = A.x + YGT_FAR[n1], g1 = A.y + 2 - p.y; b1.go(z + 0.12, T[0] - 0.4, X1 + 6, g1, { st: 50 }).to(T[0] - 0.1, X1 + 13, g1, 'out').to(T[0], X1, g1, 'in').k([z + 0.26, 'wkS', 0.16], [T[0] - 0.44, 'wkS', 0]);
  if (n1 === 'yew') { b1.k([T[0] - 0.3, 'yB', 0.16], [T[0] - 0.1, 'yB2', 0.18, 'out'], [T[0], 'yC', 0.1, 'in'], [T[0] + 0.07, 'yD', 0.07, 'out']); b1.o.sa = [[T[0] - 0.1, 176], [T[0], 371, 'in'], [T[0] + 0.06, 374, 'out'], [T[0] + 0.1, 374]]; } else { b1.k([T[0] - 0.36, 'rA', 0.1], [T[0] - 0.3, 'rB', 0.08, 'out'], [T[0], 'rC', 0.28, 'lin']); b1.o.th = [[T[0] - 0.36, 146], [T[0] - 0.3, 140], [T[0], 722, 'spin'], [T[0] + 0.08, 760, 'out']]; b1.o.tn = [[T[0] - 0.3, 0], [T[0], 360, 'spin']]; }
  L.push(cut(T[0], p, A, 0.44)); const let1 = T[0] + 0.1; b1.k([let1, n1 === 'yew' ? 'yD' : 'rC', 0], [let1 + 0.13, 'pC', 0.12]);
  // 2. from behind. (three: that's her. two: whoever isn't in front)
  const b = three ? b3 : b2, v = b.u, X2 = B.x - YGT_BACK[ygtN(v)] - 11, g2 = B.y - 4 - v.y, c2 = T[1] - 0.15, a2 = c2 - 0.12, s2 = Math.max(z + 0.1, a2 - 1.1); b.go(s2, a2, X2, g2, { bow: -58 }).k([s2, v === had ? 'idle' : 'idle', 0.1], [s2 + 0.14, 'wk', 0.14], [a2 - 0.02, 'wk', 0]); b.fl.push([lerp(s2, a2, 0.72), 0]);
  fly(let1, c2, v, 'fA', arc(let1, c2, A.x, B.x - 60, Math.min(A.y, B.y) - 92), 1); ygtCatchCut(b, c2, T[1], B, -1); L.push(cut(T[1], v, B, 0.44, { back: true, sfS: 1 })); const let2 = T[1] + 0.1; b.k([let2, 'fC', 0], [let2 + 0.14, 'pC', 0.13]);
  // 3. three: Thorn, off the ground, and down. two: the one in front again
  if (three) {
    const g = C, gy = g.y + 2 - O.y, J0 = T[2] - 0.56, X = g.x + 82, c3 = T[2] - 0.2; b2.go(Math.max(z + 0.4, J0 - 0.7), J0, X + 44, gy, { st: 44 }).to(J0 + 0.06, X + 45, gy).to(c3, X + 13, gy, 'out', 78).to(T[2] - 0.1, X + 8, gy, null, 80).to(T[2], X, gy, 'in', 12).to(T[2] + 0.06, X - 2, gy, 'out', 0); b2.k([Math.max(z + 0.4, J0 - 0.7), 'idle', 0.1], [Math.max(z + 0.52, J0 - 0.58), 'wk', 0.12], [J0 - 0.02, 'wk', 0], [J0 + 0.05, 'wL', 0.07], [J0 + 0.2, 'cA', 0.12, 'out'], [c3 - 0.04, 'cA', 0], [c3, 'tE', 0.05, 'out'], [T[2] - 0.08, 'tE', 0], [T[2], 'tF', 0.08, 'in']); b2.o.sa = [[c3, -148], [T[2] - 0.08, -148], [T[2], 13, 'in'], [T[2] + 0.1, 14]];
    fly(let2, c3, O, 'tE', arc(let2, c3, B.x, X, B.y - 132), -2); L.push(cut(T[2], O, g, 0.46)); b2.k([T[2] + 0.1, 'tF', 0], [T[2] + 0.24, 'pC', 0.13]);
  } else { const c3 = T[2] - 0.17; b1.go(let1 + 0.2, c3 - 0.1, C.x + YGT_BACK[n1] + 11, C.y - 4 - p.y); b1.k([let1 + 0.3, 'wk', 0.14], [c3 - 0.16, 'wk', 0]); fly(let2, c3, p, 'fA', arc(let2, c3, B.x, C.x + 60, B.y - 118), -1); ygtCatchCut(b1, c3, T[2], C, 1); L.push(cut(T[2], p, C, 0.46)); b1.k([T[2] + 0.1, 'fC', 0], [T[2] + 0.22, 'pC', 0.12]); }
  // 4. from behind again, on the same one
  const let3 = T[2] + 0.1, c4 = T[3] - 0.13, X4 = C.x - YGT_BACK[ygtN(v)] - 11; b.go(let2 + 0.2, c4 - 0.08, X4, C.y - 4 - v.y, { st: 40 }).k([let2 + 0.3, 'wk', 0.12], [c4 - 0.15, 'wk', 0]); fly(let3, c4, v, 'fA', [[let3, null], [lerp(let3, c4, 0.5), C.x - 6, C.y - 50, C.y + 1], [c4, null]], three ? 0 : 1); ygtCatchCut(b, c4, T[3], C, -1); L.push(cut(T[3], v, C, 0.46, { back: true, sfS: 1 })); const let4 = T[3] + 0.1; b.k([let4, 'fC', 0], [let4 + 0.14, 'pC', 0.13]);
  // 5. all the way back over the top to the one in front, and straight through somebody
  const c5 = T[4] - 0.44, tX = Math.min(p.x - 30, D.x + 190), tg = lerp(p.y, D.y, 0.5) - p.y, dist = Math.abs(tX - 40 - D.x), tr = T[4] - clamp(dist / 820, 0.13, 0.22); fly(let4, c5, p, 'pA', arc(let4, c5, C.x, tX, C.y - 150), 2); b1.go((three ? let1 : T[2] + 0.1) + 0.3, c5 - 0.12, tX + 6, tg).to(tr - 0.1, tX + 14, tg, 'out').to(tr, tX, tg, 'in').to(T[5], tX - 2, tg).k([(three ? let1 : T[2] + 0.1) + 0.42, 'wk', 0.16], [c5 - 0.2, 'wk', 0], [c5 - 0.04, 'cA', 0.14], [c5, 'pA', 0.04, 'out'], [tr - 0.07, 'pA2', 0.18, 'out'], [tr, 'pB', 0.07, 'in'], [tr + 0.14, 'pB', 0], [tr + 0.38, 'pC', 0.24]);
  L.push(sfkB(a, T[4], D, Object.assign({ wt: 9, big: true, ygAir: 1, ygS: 1, ranged: true, str: ygtStr(0.42) })));
  // 6. and there's somebody there. Right through them, and out the other side
  const c6 = T[4] + 0.1, X6 = D.x - YGT_BACK[ygtN(q)], g6 = D.y + 5 - q.y, m0 = three ? T[2] + 0.34 : let4 + 0.2, m1 = T[4] - 0.24; if (three) { b2.go(m0, m1, X6 - 6, g6, { over: 88 }); b2.k([m0 + 0.08, 'fl', 0.12], [m1 - 0.1, 'fl', 0], [m1 + 0.02, 'cB', 0.08, 'out'], [m1 + 0.14, 'cA', 0.12]); b2.fl.push([lerp(m0, m1, 0.6), 0]); b2.o.rl = [m0 + 0.02, m1 - 0.04, 1]; } else b2.go(m0, m1, X6 - 6, g6, { st: 40 }).k([m0 + 0.1, 'wk', 0.12], [m1 - 0.02, 'wk', 0]);
  sw.push([tr, 'f', { to: c6, P: [[tr, null], [T[4], D.x, D.y - 25, D.y + 1], [c6, null]], u: q, n: -1.5, cp: 'fA' }], [c6, 'h', q]); b2.to(c6, X6 - 6, g6).to(T[5] - 0.09, X6 - 17, g6, 'out').to(T[5], X6, g6, 'in').to(T[5] + 0.24, D.x + 66, g6 + 4, 'out').to(T[5] + 0.62, D.x + 76, g6 + 4, 'out'); b2.k([c6 - 0.08, 'cA', 0.1], [c6, 'fA', 0.05, 'out'], [T[5] - 0.085, 'fA', 0], [T[5], 'fC', 0.085, 'in'], [T[5] + 0.5, 'fC', 0]);
  L.push(cut(T[5], q, D, 0.8, { wt: 15, back: true, sfS: 1, ygLast: 1 }));
  // home. She's on her way over the top of everybody already
  const Z = T[5]; if (three) { const h0 = let4 + 0.26, h1 = h0 + 0.66; b.go(h0, h1, v.x, 0, { over: 80 }).k([h0 + 0.08, 'fl', 0.12], [h1 - 0.1, 'fl', 0], [h1 + 0.04, 'pC', 0.08, 'out'], [Math.max(h1, Z) + 0.3, 'idle', 0.24]); b.fl.push([h0 + 0.04, 1]); b.o.rl = [h0 + 0.02, h1 - 0.02, 1]; }
  const hp = ygtHome(p, b1.P, Z, tX - 2, tg, { at: 0.4 }), hq = ygtHome(q, b2.P, Z, D.x + 76, g6 + 4, { at: 0.74 }), end = Math.max(hp, hq) + 0.26; b1.k([Z + 0.3, 'pC', 0], [Z + 0.54, 'wk', 0.2], [Z + hp, 'wk', 0], [Z + hp + 0.2, 'idle', 0.2]); b2.k([Z + 0.72, 'wkS', 0.2], [Z + hq, 'wkS', 0], [Z + hq + 0.2, 'idS', 0.2]); b2.fl.push([Z + 0.66, 1]); for (const e of Bs) ygtSplit(e, Z);
  const me = of(a.actor); ygtSet(F, a, me, L, { end, sw, kd: { m: 'three', T, W: [A, B, C, C, D, D], p, q, r: three ? R : null, tr, c6 }, ygTo: q }, Bs.filter(e => e !== me));
}

// ================================================================ IT ISN'T TODAY
// set: whoever's got it lets it go, stick: it stands in the sand. go: the doors give. pull: it's out again. B: the five that come up the middle. shut: how long after the last of them the doors meet, hold: how long they stay there
const YGT_TD = { set: 0.42, stick: 1.12, go: 4.0, pull: 5.24, B: [[5.8, 6.3, 7.35, 7.8, 8.9], [5.8, 6.7, 7.5, 7.95, 8.95], [5.8, 6.3, 7.1, 7.55, 8.75]], shut: 1.7, hold: 1.55, open: 1.35 }, YGT_PX = { yew: 45, rowan: 35, thorn: 32 };          // (PX: how far from a door's edge somebody's middle is with their back to it)
// (somebody on their knees gets up for this one)
function ygtRise(F, v) { v.broken = v.skip = false; v.stag = 0; fightEmit(F, 'recover', { unit: v }); }
function ygtTodayPlan(F, a) {
  const u = a.actor, q = YGT_TD, S = F.ygt, R = sfkRow(F), nell = ygtNell(F), B = jgBeat(F, a, q.B), g = sfkOne(a), w = foeWild([g].concat(R.H.filter(h => h !== g)), 4, F.rng), W = [w[0], w[1], w[2], w[2], w[3]], T6 = B[4] + q.shut, all = F.units.filter(ygtIs), n = ygtN(u), had = S.st === 'held' ? S.who : null;
  const rt = all.find(v => v !== u && ygtN(v) === 'yew') || all.find(v => v !== u && ygtN(v) === 'rowan'), lf = all.find(v => v !== u && v !== rt), row = F.units.filter(h => h.side === 'hero' && !h.off).map(h => h.x), x0 = Math.min(...row), x1 = Math.max(...row), cx = (x0 + x1) / 2, near = 0.72, SX = had ? clamp(x1 + 78, 316, 372) : S.x, SY = had ? FIGHT_Y + 4 : S.y;
  const J = { m: 'today', T: B, W, shut: T6, nell, cx, hw: Math.max(27, (x1 - x0) / 2 + 6), near, SX, SY, rt, lf, u, had, sh: [[q.go, 0.55, 0.1], [4.85, 0.5, 0.19], [5.6, 0.5, 0.28], [6.6, 0.5, 0.38], [7.95, 0.5, 0.49], [8.5, 0.45, 0.58], [9.3, 0.5, 0.67], [9.85, 0.34, near], [T6 - 0.4, 0.4, 1], [T6 + (nell ? 2.5 : q.hold), nell ? 1.0 : q.open, 0]] }, e = s => ygtEdge(J, s), sw = [], ends = [];
  ygtGive(F, u, 'set'); for (const v of all) if (v.broken && !v.down) ygtRise(F, v); const Bs = all.map(v => (v.down ? ygtBody(v, YGT_SIT[ygtN(v)][0], YGT_SIT[ygtN(v)][1] - v.y) : ygtBody(v))), of = v => Bs.find(b => b.u === v), me = of(u); for (const b of Bs) if (b.u.down) b.k([0, 'sit', 0], [0.5, 'sit', 0], [0.86, 'd1', 0.32], [1.16, 'idle', 0.26]);
  // up, over, and down in the sand between them and you. If it's there already, it stays there
  if (had) { sw.push([0, 'h', had], [q.set, 'f', { to: q.stick, P: [[q.set, null], [lerp(q.set, q.stick, 0.46), (SX + had.x) / 2, SY - 216, SY], [q.stick, SX, SY - 36, SY]], n: 3, a: 96, stuck: [SX, SY] }], [q.stick, 'd', SX, SY, 96]); if (!had.down) of(had).k([q.set - 0.28, 'idS', 0.1], [q.set - 0.07, 'pA2', 0.2, 'out'], [q.set, 'pB', 0.07, 'in'], [q.set + 0.16, 'pB', 0], [q.set + 0.42, 'idle', 0.24]); } else sw.push([0, 'd', SX, SY, 96]);
  // ---- the two at the doors. They walk over, turn round, and put their backs to them
  [[rt, 1], [lf, -1]].forEach(([v, sd]) => {
    if (!v) return; const b = of(v), px = YGT_PX[ygtN(v)], X = s => { const E = e(s); return sd > 0 ? E.r + px : E.l - px; }, G = s => e(s).y + 12 - v.y, t0 = (v.down ? 1.12 : v === had ? 0.84 : 0.6) + (sd > 0 ? 0.1 : 0), t1 = Math.min(2.7, t0 + Math.hypot(b.x - X(0), b.gy - G(0)) / (ygtN(v) === 'yew' ? 130 : 250)), last = nell ? T6 + 3.0 : T6 + q.hold + 0.16; b.go(t0, t1, X(0), G(0), { st: ygtN(v) === 'yew' ? 42 : 48 });
    b.k([t0, 'idle', 0.1], [t0 + 0.16, 'wk', 0.16], [t1 - 0.02, 'wk', 0], [t1 + 0.3, 'gT', 0.3], [t1 + 0.36, 'gT', 0], [t1 + 0.7, 'gA', 0.3], [q.go - 0.62, 'gA', 0], [q.go - 0.3, 'gB', 0.3], [q.go - 0.1, 'gA', 0.2]); b.fl.push([t0 + 0.02, X(0) < b.P[0][1] ? 1 : 0], [t1 + 0.08, sd > 0 ? 0 : 1]);
    for (let s = q.go - 0.02; s < last; s += s > T6 - 0.45 && s < T6 + 0.05 ? 0.03 : 0.08) b.P.push([s, X(s), G(s), 'lin']); b.P.push([last, X(last), G(last), 'lin']); b.x = X(last); b.gy = G(last);
    // each shove: the legs go out straight, and then they come in again under them
    J.sh.forEach(([t, d, k]) => { if (k === 0) return; if (k === 1) b.k([t - 0.1, 'gA', 0.12], [t + 0.1, 'gB', 0.18, 'out'], [T6, 'gB', 0], [T6 + 0.12, 'gT', 0.1, 'out'], [T6 + 0.5, 'gB', 0.3], [last - 0.1, 'gB', 0]); else b.k([t, 'gA', 0], [t + 0.2, 'gB', 0.18, 'out'], [t + d, 'gB', 0], [t + d + 0.22, 'gA', 0.2]); });
    // and then they stand up, and it goes back on its own
    if (nell) b.k([last + 0.14, 'jolt', 0.12, 'out'], [last + 0.5, 'jolt', 0]); const s0 = last + (nell ? 0.5 : 0.2), HX = v.down ? YGT_SIT[ygtN(v)][0] : v.x, HG = v.down ? YGT_SIT[ygtN(v)][1] - v.y : 0, s1 = s0 + clamp(Math.abs(HX - b.x) / (ygtN(v) === 'yew' ? 210 : 330), 0.5, 1.3), fr = HX < b.x ? 1 : 0; b.go(s0, s1, HX, HG); b.k([s0 + 0.18, 'wk', 0.2], [s1, 'wk', 0]); b.fl.push([s0 + 0.04, fr], [s1 + 0.04, 1]); if (v.down) b.k([s1 + 0.3, 'd1', 0.3], [s1 + 0.6, 'sit', 0.3]); else b.k([s1 + 0.24, 'idle', 0.24]); ends.push(s1 + (v.down ? 0.64 : 0.3));
  });
  // ---- and the one who comes up the middle. Out of the sand with it
  const A = SX + 30, ag = SY - u.y, m0 = u.down ? 1.3 : 4.3, far = YGT_FAR[n], y = h => h.y + 2 - u.y, x = i => W[i].x, T = B; me.k([3.9, 'inA', 0.5], [m0, 'inA', 0], [m0 + 0.16, 'wk', 0.16], [q.pull - 0.2, 'wk', 0], [q.pull - 0.03, 'oA', 0.16], [q.pull, 'oA', 0], [q.pull + 0.12, 'oB', 0.1, 'in']); me.go(m0, q.pull - 0.18, A, ag).to(q.pull + 0.08, A, ag); sw.push([q.pull, 'h', u]);
  let Z = 0, hx, hg; if (n === 'thorn') {
    // low, up through them, and down on the next one. Off one door and through, off the other and over, and then up between the two of them and down on somebody, point first
    const RW = s => e(s).r - 32, LW = s => e(s).l + 32, D3 = T[2] - 0.2, C3 = T[2] + 0.17, H3 = 58, sx = x(4) + 10, sg = y(W[4]);
    me.k([q.pull + 0.3, 'tS', 0.12, 'in'], [T[0] - 0.09, 'tS', 0], [T[0], 'tC', 0.09, 'in'], [T[0] + 0.09, 'tD', 0.09, 'out'], [T[0] + 0.2, 'tE', 0.12], [T[1] - 0.08, 'tE', 0], [T[1], 'tF', 0.08, 'in'], [T[1] + 0.16, 'tF', 0], [T[1] + 0.34, 'fl', 0.14], [D3 - 0.22, 'fl', 0], [D3 - 0.12, 'wL', 0.1], [D3, 'wL', 0], [T[2], 'wC', 0.1, 'in'], [T[2] + 0.04, 'wC', 0], [C3, 'wL', 0.1], [C3 + 0.07, 'wL', 0], [T[3] - 0.08, 'tE', 0.1], [T[3], 'tD', 0.08, 'in'], [T[3] + 0.06, 'tD', 0], [T[3] + 0.2, 'wL', 0.12], [T[3] + 0.28, 'wL', 0], [T[3] + 0.44, 'fl', 0.12], [T[4] - 0.34, 'fl', 0], [T[4] - 0.26, 'wD', 0.02], [T[4], 'wD', 0], [T[4] + 0.06, 'wP', 0.06, 'out']);
    me.to(T[0] - 0.24, A - 6, ag, 'out').to(T[0], x(0) + far, y(W[0]), 'in').to(T[0] + 0.1, x(0) + far - 8, y(W[0]), 'out').to(T[1] - 0.17, x(1) + 74, y(W[1]), null, 44).to(T[1], x(1) + 80, y(W[1]), 'in').to(T[1] + 0.2, x(1) + 80, y(W[1]));
    me.to(D3 - 0.12, RW(D3), y(W[2]) - 3, 'lin', H3).to(D3, RW(D3), y(W[2]) - 3, null, H3 - 4).to(T[2], x(2) + 47, y(W[2]), 'in', 12).to(C3, LW(C3), y(W[2]) - 2, 'out', 30).to(C3 + 0.07, LW(C3), y(W[2]) - 2, null, 28).to(T[3], x(3) - 4, y(W[3]), 'lin', 88).to(T[3] + 0.16, RW(T[3] + 0.2), y(W[3]) - 3, 'out', 108).to(T[3] + 0.28, RW(T[3] + 0.3), y(W[3]) - 3, null, 104).to(T[3] + 0.62, sx + 4, sg, 'lin', 340).to(T[4] - 0.24, sx, sg, null, 380).to(T[4], sx, sg, 'in', 76).to(T[4] + 0.07, sx, sg, 'out', 70);
    me.fl.push([C3 - 0.03, 0], [T[4] - 0.3, 1]); me.o.sa = [[T[0] - 0.1, 176], [T[0], 5, 'lin'], [T[0] + 0.09, -72, 'out'], [T[0] + 0.2, -148], [T[1] - 0.08, -148], [T[1], 13, 'in'], [T[1] + 0.16, 14], [T[1] + 0.34, 200], [D3 - 0.12, 190], [D3, 188], [T[2], 362, 'in'], [T[2] + 0.04, 362], [C3 - 0.031, 203], [C3 - 0.03, 187], [C3, 196], [T[3] - 0.1, 188], [T[3], 262, 'in'], [T[3] + 0.09, 294, 'out']];
    me.o.ro = [[T[1] + 0.26, 0], [D3 - 0.12, 90, 'out'], [D3, 90], [T[2], 6, 'in'], [T[2] + 0.04, 6], [C3, 90, 'out'], [C3 + 0.07, 90], [T[3], 180, 'lin'], [T[3] + 0.16, 270, 'out'], [T[3] + 0.28, 270], [T[3] + 0.6, 360, 'lin'], [T[3] + 0.62, 0]]; hx = sx; hg = sg; Z = T[4];
  } else if (n === 'rowan') {
    // a full turn, back across the next one, off the door at a third and back again, and then off the top of it and down
    const X3 = x(2) + YGT_BACK.rowan, D3 = T[2] - 0.26, sx = x(4) + 10, sg = y(W[4]), RW = s => e(s).r - 18;
    me.k([q.pull + 0.24, 'rB', 0.1, 'out'], [T[0] - 0.3, 'rB', 0], [T[0], 'rC', 0.28, 'lin'], [T[0] + 0.16, 'rD', 0.14, 'out'], [T[1] - 0.22, 'rD', 0], [T[1], 'rE', 0.2, 'in'], [T[1] + 0.14, 'rE', 0], [T[1] + 0.36, 'fl', 0.14], [D3 - 0.16, 'fl', 0], [D3 - 0.04, 'fA', 0.1], [T[2] - 0.085, 'fA', 0], [T[2], 'fC', 0.085, 'in'], [T[2] + 0.06, 'rD', 0.06], [T[3] - 0.18, 'rD', 0], [T[3], 'rE', 0.16, 'in'], [T[3] + 0.12, 'rE', 0], [T[3] + 0.3, 'jF', 0.14], [T[3] + 0.38, 'jF', 0], [T[3] + 0.5, 'jU', 0.1, 'out'], [T[4] - 0.3, 'jU', 0], [T[4] - 0.26, 'jD', 0.02], [T[4], 'jD', 0], [T[4] + 0.06, 'jL', 0.06, 'out']);
    me.to(T[0] - 0.3, x(0) + far + 34, y(W[0]), 'out').to(T[0], x(0) + far, y(W[0]), 'in').to(T[0] + 0.12, x(0) + far - 4, y(W[0]), 'out').to(T[1], x(1) + far, y(W[1]), 'in').to(T[1] + 0.16, x(1) + far, y(W[1])).to(D3 - 0.08, Math.max(X3 + 8, RW(D3)), y(W[2]), 'lin', 30).to(D3, Math.max(X3 + 8, RW(D3)), y(W[2]), null, 28).to(T[2], X3, y(W[2]), 'in').to(T[3], x(3) + far, y(W[3]), 'in').to(T[3] + 0.14, x(3) + far, y(W[3])).to(T[3] + 0.32, RW(T[3] + 0.3), y(W[3]), 'lin', 34).to(T[3] + 0.4, RW(T[3] + 0.4), y(W[3]), null, 32).to(T[3] + 0.72, sx + 4, sg, 'lin', 350).to(T[4] - 0.24, sx, sg, null, 390).to(T[4], sx, sg, 'in', 76).to(T[4] + 0.07, sx, sg, 'out', 70);
    me.o.th = [[T[0] - 0.32, 146], [T[0] - 0.28, 140], [T[0], 722, 'spin'], [T[0] + 0.16, 800, 'out'], [T[1] - 0.22, 800], [T[1], 355, 'spin'], [T[1] + 0.14, 350], [T[2] + 0.05, 800], [T[3] - 0.18, 800], [T[3], 355, 'spin'], [T[3] + 0.12, 350]]; me.o.tn = [[T[0] - 0.28, 0], [T[0], 360, 'spin']]; hx = sx; hg = sg; Z = T[4];
  } else {
    // both hands. Down, and up under the next one. Down, and up on the same one. And then all of it, down the middle
    const hit = (i, up) => { const X = x(i) + far - (up ? 6 : 0); return X; };
    me.k([q.pull + 0.3, 'yB', 0.16], [T[0] - 0.1, 'yB2', 0.14, 'out'], [T[0], 'yC', 0.1, 'in'], [T[0] + 0.07, 'yD', 0.07, 'out'], [T[1] - 0.2, 'yD', 0], [T[1] - 0.1, 'yE', 0.1, 'out'], [T[1], 'yG', 0.1, 'in'], [T[1] + 0.09, 'yF', 0.09, 'out'], [T[1] + 0.3, 'yF', 0], [T[1] + 0.6, 'yB', 0.3], [T[2] - 0.1, 'yB2', 0.2, 'out'], [T[2], 'yC', 0.1, 'in'], [T[2] + 0.05, 'yD', 0.05, 'out'], [T[3] - 0.11, 'yE', 0.1, 'out'], [T[3], 'yG', 0.11, 'in'], [T[3] + 0.09, 'yF', 0.09, 'out'], [T[3] + 0.26, 'yF', 0], [T[3] + 0.62, 'yB', 0.34], [T[4] - 0.3, 'yB', 0], [T[4] - 0.1, 'yB2', 0.2, 'out'], [T[4], 'yC', 0.1, 'in'], [T[4] + 0.07, 'yD', 0.07, 'out'], [T[4] + 0.5, 'yD', 0]);
    me.to(T[0] - 0.1, hit(0) + 13, y(W[0]), 'out').to(T[0], hit(0), y(W[0]), 'in').to(T[1] - 0.12, hit(1) + 8, y(W[1])).to(T[1], hit(1, 1), y(W[1]), 'in').to(T[1] + 0.3, hit(1, 1), y(W[1])).to(T[2] - 0.1, hit(2) + 13, y(W[2])).to(T[2], hit(2), y(W[2]), 'in').to(T[3] - 0.1, hit(3) + 4, y(W[3])).to(T[3], hit(3, 1), y(W[3]), 'in').to(T[3] + 0.3, hit(3, 1), y(W[3])).to(T[4] - 0.1, hit(4) + 15, y(W[4])).to(T[4], hit(4), y(W[4]), 'in').to(T[4] + 0.5, hit(4), y(W[4]));
    me.o.sa = []; [0, 2, 4].forEach(i => me.o.sa.push([T[i] - 0.1, 176], [T[i], 371, 'in'], [T[i] + 0.06, 374, 'out'])); [1, 3].forEach(i => me.o.sa.push([T[i] - 0.11, i === 1 ? 410 : 400], [T[i], 381, 'in'], [T[i] + 0.09, 298, 'out'], [T[i] + 0.2, 288, 'out'], [T[i] + 0.36, 288], [T[i] + 0.62, 176])); me.o.sa.sort((p, r) => p[0] - r[0]); hx = hit(4); hg = y(W[4]); Z = T[4];
  }
  // out of there before they meet: over the top of whoever's at that door
  const o0 = Z + (n === 'yew' ? 0.55 : 0.34), OX = J.cx + 218, og = 318 - u.y, back = nell ? T6 + 4.0 : T6 + 1.7; let hEnd;
  if (n === 'yew') { me.go(o0, T6 - 0.42, OX - 40, og, { st: 56 }).k([o0 + 0.2, 'wkS', 0.2], [T6 - 0.44, 'wkS', 0], [T6 - 0.2, 'oA', 0.24]); } else { const o1 = o0 + 0.74; me.P.push([o0, hx, hg, null, 70]); me.P.push([o1, OX, og, 'lin', 0, 118]); me.x = OX; me.gy = og; me.k([o0, n === 'thorn' ? 'wP' : 'jL', 0], [o0 + 0.14, n === 'thorn' ? 'fl' : 'jO', 0.14], [o1 - 0.12, n === 'thorn' ? 'fl' : 'jO', 0], [o1, 'cB', 0.1, 'out'], [o1 + 0.12, 'cB', 0], [o1 + 0.36, 'idS', 0.24]); me.o.rl = [[o0 + 0.02, o1 - 0.03, -1]]; me.fl.push([o1 + 0.05, 1]); }
  me.k([back, n === 'yew' ? 'oA' : 'idS', 0]); { const d = Math.hypot(u.x - me.x, me.gy), s1 = back + clamp(d / 200, 0.4, 1.2); me.go(back, s1, u.x, 0); me.k([back + 0.18, 'wkS', 0.18], [s1, 'wkS', 0], [s1 + 0.24, 'idS', 0.24]); hEnd = s1 + 0.3; }
  const Zl = nell ? T[4] : T6; for (const b of Bs) ygtSplit(b, Zl); const kb = (h, s, A) => { for (let i = A.blows.length - 1; i >= 0; i--) { const b = A.blows[i], k = (s - (b.L - A.t0)) / 0.4; if (b.tgt !== h || b.def.ygDoor || !b.grade || rfeOut(b) || k <= 0 || k > 1) continue; const c = b.grade === 'clean' ? 0.2 : 1; return { dx: 9 * c * Math.sin(Math.PI * k) * (b.def.sfS ? 1 : -1), up: 6 * c * Math.sin(Math.PI * Math.min(1, k * 1.6)) }; } return null; };
  const L = T.map((t, i) => sfkB(a, t, W[i], Object.assign({}, YGT_S, { ranged: true, ygU: i + 1, back: n === 'thorn' && i === 3, sfS: n === 'thorn' && i === 3 ? 1 : 0, ygDn: i === 4 && n !== 'yew' ? 1 : 0, wt: i === 4 ? 13 : 9, str: ygtStr(i === 4 ? 0.56 : 0.46) }))).concat(nell ? [] : rfeAll(F, a, T6, { wt: 18, ygDoor: 1, str: 1.5 }));
  ygtSet(F, a, me, L, { end: Math.max(hEnd, ...ends) - Zl + 0.05, sw, kd: J, ygPass: true, carry: (h, s, z, A) => { const E = e(s), X = clamp(h.x, E.l + 13, E.r - 13) - h.x, k = kb(h, s, A), p = s > T6 && !nell ? clamp((s - T6) / 0.3, 0, 1) : 1; return X || k || p < 1 ? { dx: X + (k ? k.dx : 0), up: (k ? k.up : 0) + 7 * Math.sin(Math.PI * p), roll: 0, piv: 20 } : null; } }, Bs.filter(b => b !== me)); stvStay(a);
}

Object.assign(MOVES, {
  ygtShut: { name: 'THE GATE SHUTS', who: 'gateyew', ranged: true, bare: true, delay: 0.7, prep: ygtShutPlan, lead: [], blows: [], tail: [], end: YGT_SD.end, camTall: 200 },
  ygtThree: ygtMv('yew', 'Three Hands', ygtThreePlan, 6, Object.assign({}, YGT_ROW, { delay: 1.15, camTall: 220 })),
  ygtToday: ygtMv('thorn', "IT ISN'T TODAY", ygtTodayPlan, 5, Object.assign({}, YGT_ROW, { ult: true, noCounter: true, carryAll: true, delay: 1.6, camTall: 230 })),
});

// ---------------------------------------------------------------- when. Between two turns, and it's nobody's
// (they'd sooner all be on their feet for the two big ones, so they give whoever's been broken a while to get up: YGT.wait more of the health)
function ygtDue(F) {
  const U = ygtUp(F), A = U.filter(ygtAble), L = A.length ? A : U, k = ygtSum(F), by = (...n) => n.map(x => L.find(u => ygtN(u) === x)).find(Boolean); if (!U.length || !F.living('hero').length) return null; const S = F.ygt, has = S.st === 'held' && L.includes(S.who) ? S.who : by('yew', 'rowan', 'thorn'), late = A.length < U.length ? YGT.wait : 0;
  if (!F.ygtHalf) { if (k > YGT.half - late) return null; F.ygtHalf = true; F.ygtChain = true; return [has, 'ygtShut']; }
  if (!F.ygtLast && k <= YGT.low - late * 0.7) { F.ygtLast = true; F.ygtChain = false; return [by('thorn', 'rowan', 'yew'), 'ygtToday']; }
  if (F.ygtChain) { F.ygtChain = false; if (A.length > 1 && S.st === 'held') return [by('yew', 'rowan'), 'ygtThree']; } return null;
}
// (and the last of them can't be beaten before they've shut it on you: down to one point of health, it comes there and then)
{ const fh0 = fightHurt; fightHurt = function (F, u) { if (F.ygtOn && ygtIs(u)) u.minHp = F.ygtLast || ygtUp(F).length > 1 ? 0 : 1; return fh0.apply(this, arguments); }; }
{ const nt0 = fightNextTurn; fightNextTurn = function (F) { if (F.ygtOn && !F.over && !F.script) { ygtTidy(F); const d = ygtDue(F); if (d) { const H = F.living('hero'); fightStart(F, d[0], d[1], H[Math.floor(F.rng() * H.length)]); if (F.act) { F.act.free = true; F.act.hasted = true; } return; } } return nt0.apply(this, arguments); }; }
