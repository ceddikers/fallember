'use strict';
// THE SMUGGLER (area 6 act 1's other secret boss; docs/plan/81 section 7.1; 2026-12-28). Her rules, her ordinary moves and her mind. Data and engine only: this runs in Node. The two big ones are in smuggler2-moves.js,
// her body in smuggler.js, the dark in smuggler-fx.js. Names of its own start with smg.
//
// Everybody else on this sea goes one way. She takes people back. She's got room for two, and somebody has to stay instead.
//
// HER LANTERN SHINES DARK. Whatever it shines on is black water with nothing on it, and you can't see her in there. You can see where she steps.
//   Rg    the rings: [when, where, which sort]. The last one before a cut always comes SMG_LAST before it (0.42 s), and it's always the same distance off. So it can be played with the sound off, or with your eyes shut
//   Dk    the dark: { k: 'one' (over somebody) or 'all', T0 it opens, T1 it starts to close, g who }
//   Hs    the cuts: { T, g who, X where she stands, side: 1 she's on their right, k: which cut }
// THE RULE: A LIGHT ON HER. F.smg.lit: block the last hit of a move clean and she's caught in it. A third more, until her next turn.
//
//   smgOne     Shutter          the dark comes out over one of you, and she hops across into it. It's cut open                       1 heavy, three waits
//   smgTwo     Muffled Oars     over everybody, and rings from two sides. One line's an oar. Its rings cross, hers don't              2, wild
//   smgSail    Under the Sail   her sail comes down over somebody, and the point comes in from outside. The last one opens it         3 on one
//   smgDrop    False Bottom     she drops through her own deck and comes up through yours                                             1 heavy. From half 2
//   smgBeam    The Beam         a ship's lamp swings over the dark, and she's in it. She cuts just after it's gone by                 3, wild
//   smgAny     Any Side         (from half) from everywhere                                                                           4, wild
//   smgTake    Two Aboard       (from half) a hand out of the dark. Whoever it gets loses their turn. Hit her and they're free        1
//   smgOver    Overboard        nobody hit her                                                                                        1 very heavy, on whoever she's got
//   smgMoon    NO MOON (half), smgCount COUNT AGAIN (15%): smuggler2-moves.js
const SMG_LAST = 0.42, SMG_HALF = 0.5, SMG_END = 0.15, SMG_LIT = 4 / 3, SMG_FREE = 0.012, SMG_IN = 334, smgIs = u => !!u && u.kind === 'smuggler', smgHer = F => F && F.units.find(smgIs), smgMoonOn = F => !!(F && F.smg && F.smg.moon);
// how far from somebody she stands so that it's the blade they get
const SMG_R = { c: 50, b: 46, t: 64, h: 50, u: 34, g: 34 };
const SMG_BT = {
  // how many steps, and how far apart
  smgOne: [[2, 0.4], [3, 0.42], [5, 0.44]],
  smgTwo: [[0.74, 0.86], [0.4, 1.3], [1.06, 0.98]], smgSail: [[0.46, 0.8, 0.62], [0.7, 0.62, 1.05], [0.52, 1.1, 0.6]], smgDrop: [[0.9, 1.1], [1.5, 1.45], [1.16, 1.2]],
  smgBeam: [[1.3, 1.0, 0.72], [1.5, 0.76, 1.2], [1.2, 1.28, 0.86]], smgAny: [[1.5, 0.66, 0.92, 0.7], [1.2, 0.95, 0.62, 1.2], [1.7, 0.62, 0.66, 1.0]], smgTake: [0, 0.5, 1.0], smgOver: [0, 0.6, 1.2],
};

// ================================================================ writing a plan
// po: a pose, by then, and how long it takes. go: she's there by then (gy: how far down from where she stands). face: 1 at you, 0 away. see: how much of her you can see in the dark (0 to 1)
function smgBegin(F, a, m) {
  const u = a.actor, moon = smgMoonOn(F), S = { m, moon, x: u.x, gy: 0, P: [[0, u.x, 0, 'lin', 0]], K: [[0.01, 'idle', 0]], fl: [[0, 1]], Rg: [], Dk: [], Hs: [], see: [[0, 1]], X: {} }; F.smg.lit = false;
  S.po = (t, n, d = 0, e) => { S.K.push(e ? [t, n, d, e] : [t, n, d]); return S; }; S.go = (t, x, gy, e = 'io', up = 0, hop = 0) => { S.P.push([t, x, gy, e, up, hop, 0]); S.x = x; S.gy = gy; return S; }; S.stay = t => { S.P.push([t, S.x, S.gy, 'lin', 0]); return S; }; S.face = (t, d) => { S.fl.push([t, d]); return S; };
  S.ring = (T, x, gy, k = 0, o) => { S.Rg.push(Object.assign({ T, x, y: u.y + gy, k, i: S.Hs.length }, o)); return S; };
  // the lantern, open. g: who it's on, or nobody: everybody
  S.open = (t, g) => { if (moon) { S.po(t - 0.1, 'idle').po(t + 0.14, 'low', 0.2); S.see.push([t, 1], [t + 0.3, 0]); S.stay(t + 0.1); return S; } S.Dk.push({ k: g ? 'one' : 'all', T0: t, T1: 99, g }); S.po(t - 0.34, 'idle').po(t - 0.12, 'op0', 0.2, 'out').po(t, 'op', 0.1, 'in').po(t + 0.1, 'op').stay(t + 0.12); return S; };
  // over onto your side, low, and she's in it. gy: where she comes down
  S.hop = (t, gy) => { if (moon) { S.stay(t); return S; } S.po(t, 'hop0', 0.12, 'out').po(t + 0.1, 'hop0').po(t + 0.18, 'hop', 0.08).po(t + 0.4, 'hop').po(t + 0.5, 'low', 0.1).stay(t + 0.12).go(t + 0.46, SMG_IN, gy, 'lin', 0, 34).ring(t + 0.46, SMG_IN, gy, 3); return S; };
  // step by step: pts [[x, gy]...], n steps from t, dt apart. The last one's down at the end of it
  S.tread = (t, pts, n, dt) => { const L = [[S.x, S.gy], ...pts], D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], (L[i][1] - L[i - 1][1]) * 1.5)); const all = D[D.length - 1] || 1; S.stay(t); for (let i = 1; i <= n; i++) { const d = all * i / n; let j = 1; while (j < L.length - 1 && D[j] < d) j++; const k = clamp((d - D[j - 1]) / Math.max(1, D[j] - D[j - 1]), 0, 1), x = lerp(L[j - 1][0], L[j][0], k), y = lerp(L[j - 1][1], L[j][1], k), T = t + dt * i; S.go(T, x, y, 'step'); S.ring(T, x, y, i === n ? 2 : 0); } S.po(t + 0.06, 'wk', 0.1).po(t + dt * n, 'wk'); return t + dt * n; };
  // the cut. T: it lands. side 1: from their right. k: c down across, b back up, t the point, h straight across
  S.cut = (T, g, k, side = 1, o = {}) => { const gy = o.gy != null ? o.gy : sfkGy(a, g, 3), X = g.x + side * SMG_R[k], sw = o.sw || 0.09; S.face(T - 0.3, side > 0 ? 1 : 0); S.po(Math.max(S.K[S.K.length - 1][0] + 0.02, T - 0.3), k + '0', 0.16, 'out').po(T - sw, k + '0').po(T, k + '1', sw, 'in').po(T + 0.03, k + '1').po(T + 0.16, k + '2', 0.12, 'out'); S.go(T - sw, X + 12 * side, gy, 'io').go(T, X, gy, 'in').go(T + 0.1, X - 4 * side, gy, 'out'); S.Hs.push(Object.assign({ T, g, X, side, k }, o)); return S; };
  // back over the side to her own boat, backwards, and the lantern's shut
  S.back = (T, w = 0.5) => { const t = T + w; if (moon) { S.face(t + 0.5, 1).po(t, 'low', 0.2).stay(t).go(t + 0.6, u.x, 0, 'io').po(t + 0.56, 'low').po(t + 0.9, 'idle', 0.34); S.see.push([t + 0.5, 0], [t + 0.95, 1]); return t + 1; } const D = S.Dk[S.Dk.length - 1]; S.po(t, 'low', 0.2).stay(t).go(t + 0.24, SMG_IN + 8, clamp(S.gy, -14, 20), 'io').face(t + 0.16, 1).po(t + 0.24, 'hop0', 0.1).po(t + 0.32, 'hb', 0.08).po(t + 0.54, 'hb').stay(t + 0.26).go(t + 0.6, u.x, 0, 'lin', 0, 30).po(t + 0.7, 'op', 0.14).po(t + 0.84, 'op').po(t + 0.96, 'op0', 0.1, 'in').po(t + 1.3, 'idle', 0.32); if (D) D.T1 = t + 0.72; return t + 1.35; };
  return S;
}
const smgB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 13, big: true, ranged: true }, def));
function smgSet(F, a, S, blows, o) { const T = blows.map(b => b.L - a.t0); S.fl.sort((p, q) => p[0] - q[0]); S.P.sort((p, q) => p[0] - q[0]); sfkSet(F, a, S.K, blows, Object.assign({ m: S.m, moon: S.moon, P: S.P, fl: S.fl, past: true, T, W: blows.map(b => b.tgt), Rg: S.Rg, Dk: S.Dk, Hs: S.Hs, see: S.see, home: { at: 99, dur: 0.1 } }, S.X, o)); }
function smgAfter(a, end) { const Q = a.blows.length ? Math.max(...a.blows.map(b => b.L)) - a.t0 : 0, L = a.move.lead || [], A = L.filter(k => k[0] > Q + 0.005).map(k => [k[0] - Q, ...k.slice(1)]); a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= Q + 0.005), tail: A.length ? A : [[0.3, 'idle', 0]], end: end - Q }); }
// how she gets to somebody: straight, or round behind them, or round in front
function smgWay(a, g, k, side, by0) { const gy = sfkGy(a, g, 3), X = g.x + side * SMG_R[k]; if (side > 0) return [[X + 24, gy]]; const by = by0 || g.y > 300 ? -28 : g.y < 262 ? 30 : a.actor.y % 2 ? 30 : -28; return [[g.x + 40, gy + by], [g.x - 40, gy + by], [X - 24, gy]]; }

// ================================================================ the ordinary ones
function smgOnePlan(F, a) {
  const S = smgBegin(F, a, 'one'), g = sfkOne(a), [n0, dt] = jgBeat(F, a, SMG_BT.smgOne), side = n0 > 2 && F.rng() < 0.62 ? -1 : 1, k = side < 0 ? 'c' : F.rng() < 0.5 ? 'c' : 'h', O = 0.52, n = S.moon ? Math.max(4, n0 + 1) : side < 0 ? Math.max(4, n0) : n0;
  S.open(O, g).hop(O + 0.1, clamp(sfkGy(a, g, 3), -26, 24)); const t0 = S.moon ? O + 0.34 : O + 0.56, e = S.tread(t0, smgWay(a, g, k, side, 1), n, S.moon ? Math.min(dt, 0.4) : dt), T = e + SMG_LAST; S.cut(T, g, k, side); const z = S.back(T, 0.56);
  smgSet(F, a, S, [smgB(a, T, g, { str: 1.5, wt: 17, back: side < 0, smK: 'one', smL: 0 })]); smgAfter(a, z);
}
// the other line: an oar somebody's left trailing. It goes to whoever isn't getting it
function smgOar(S, F, t0, t1, g, from) { if (!g) return; const n = Math.max(3, Math.round((t1 - t0) / 0.3)); for (let i = 0; i <= n; i++) { const k = i / n; S.Rg.push({ T: lerp(t0, t1, k), x: lerp(from[0], g.x + (from[0] < g.x ? -44 : 44), k), y: lerp(from[1], g.y + 2, k), k: 1, i: -1 }); } S.X.Oa = (S.X.Oa || []).concat({ t0, t1, x0: from[0], y0: from[1], x1: g.x + (from[0] < g.x ? -44 : 44), y1: g.y + 2 }); }
function smgTwoPlan(F, a) {
  const S = smgBegin(F, a, 'two'), W = jgWho(F, a, 2), b = jgBeat(F, a, SMG_BT.smgTwo), O = 0.52, s0 = F.rng() < 0.5 ? 1 : -1, R = jgRow(F), o0 = R.find(h => h !== W[0]), o1 = R.find(h => h !== W[1]);
  S.open(O).hop(O + 0.1, 8); const t0 = S.moon ? O + 0.34 : O + 0.56, n0 = s0 < 0 || S.moon ? 4 : 2, T0 = t0 + n0 * 0.32 + (b[0] - 0.4) * 0.4 + SMG_LAST, e0 = S.tread(T0 - SMG_LAST - n0 * 0.32, smgWay(a, W[0], 'c', s0), n0, 0.32); void e0; S.cut(T0, W[0], 'c', s0); smgOar(S, F, t0 - 0.1, T0 - 0.2, o0, s0 > 0 ? [-10, 322] : [470, 330]);
  const s1 = -s0, T1 = T0 + 0.62 + b[1], m = Math.max(2, Math.round((T1 - T0 - 0.3 - SMG_LAST) / 0.3)), d1 = (T1 - SMG_LAST - T0 - 0.26) / m; S.po(T0 + 0.24, 'low', 0.1); S.tread(T0 + 0.26, [[(S.x + W[1].x) / 2, W[1].y > W[0].y ? 44 : -34], [W[1].x + s1 * (SMG_R.b + 24), sfkGy(a, W[1], 3)]], m, d1); S.cut(T1, W[1], 'b', s1); smgOar(S, F, T0 + 0.3, T1 - 0.2, o1, s1 > 0 ? [-10, 300] : [470, 316]);
  const z = S.back(T1, 0.56); smgSet(F, a, S, [smgB(a, T0, W[0], { str: 0.92, wt: 14, back: s0 < 0, smK: 'two', smL: 0 }), smgB(a, T1, W[1], { str: 0.98, wt: 15, back: s1 < 0, smK: 'two', smL: 1 })]); smgAfter(a, z);
}
// pl: she lets the rope go. dn: it's on them. op: it's in two
function smgSailPlan(F, a) {
  const S = smgBegin(F, a, 'sail'), g = sfkOne(a), b = jgBeat(F, a, SMG_BT.smgSail), gy = sfkGy(a, g, 3), pl = 0.5, dn = 0.98, u = a.actor; if (S.moon) S.see = [[0, 1]];
  S.po(0.12, 'idle').po(0.34, 'pl0', 0.2, 'out').po(pl - 0.08, 'pl0').po(pl, 'pl1', 0.1, 'in').po(pl + 0.18, 'pl1').po(pl + 0.3, 'hop0', 0.1).po(pl + 0.38, 'hop', 0.08).po(pl + 0.66, 'hop').po(pl + 0.78, 'low', 0.1).stay(pl + 0.3).go(pl + 0.72, g.x + 88, gy, 'lin', 0, 38);
  const T0 = pl + 0.86 + b[0], T1 = T0 + b[1], T2 = T1 + b[2]; S.cut(T0, g, 't', 1, { sail: 0 }); S.po(T0 + 0.22, 'wk', 0.08).go(T0 + 0.14, g.x + 58, gy).go(T0 + 0.22 + (b[1] - 0.44) * 0.5, g.x + 4, gy - 24, 'io').go(T1 - 0.2, g.x - 78, gy, 'io'); S.face(T0 + 0.24, 1); S.cut(T1, g, 't', -1, { sail: 1 }); S.po(T1 + 0.2, 'wk', 0.06).go(T1 + 0.12, g.x - 56, gy).go(T2 - 0.2, g.x + 66, gy + 8, 'io'); S.face(T1 + 0.16, 0); S.cut(T2, g, 'c', 1, { sail: 2, sw: 0.1 });
  const t = T2 + 0.66; S.po(t, 'hop0', 0.16).po(t + 0.1, 'hb', 0.08).po(t + 0.4, 'hb').po(t + 0.52, 'low', 0.1).po(t + 0.9, 'idle', 0.34).stay(t).go(t + 0.46, u.x, 0, 'lin', 0, 34); S.X = Object.assign(S.X, { pl, dn, sg: g });
  smgSet(F, a, S, [T0, T1, T2].map((q, i) => smgB(a, q, g, { str: [0.5, 0.5, 0.86][i], wt: [11, 11, 17][i], back: i === 1, smK: 'sail', smL: i }))); smgAfter(a, t + 0.95);
}
// Q: she's gone through her own deck. lids: [when it stops under somebody, when it goes up, who, where it's been]
function smgDropPlan(F, a) {
  const S = smgBegin(F, a, 'drop'), u = a.actor, n = S.moon ? 2 : 1, W = jgWho(F, a, n), b = jgBeat(F, a, SMG_BT.smgDrop), Q = 0.56, sk = [[0, 0], [Q, 0], [Q + 0.24, 150]], Ld = [], R = jgRow(F); if (S.moon) S.see = [[0, 1]];
  S.po(0.12, 'idle').po(0.36, 'st0', 0.2, 'out').po(Q - 0.1, 'st0').po(Q, 'st1', 0.1, 'in').po(Q + 0.06, 'st1').po(Q + 0.16, 'fallin', 0.08).stay(Q + 0.24); let t = Q + 0.3, x0 = u.x - 90, y0 = u.y, T = 0;
  for (let i = 0; i < n; i++) { const g = W[i]; T = t + b[i]; const X = g.x + SMG_R.u, gy = sfkGy(a, g, 3), via = R.filter(h => h !== g); Ld.push({ t0: t, T, g, pts: [[x0, y0], ...(via.length ? [[via[Math.floor(F.rng() * via.length)].x, via[0].y]] : []), [g.x, g.y]] });
    S.go(T - 0.2, X, gy, 'lin').po(T - 0.12, 'u0', 0).po(T - 0.06, 'u0').po(T, 'u1', 0.06, 'in').po(T + 0.12, 'u2', 0.1, 'out').po(T + 0.34, 'u2').po(T + 0.56, 'low', 0.16); sk.push([T - 0.13, 150], [T, 62], [T + 0.08, 0]); S.stay(T).go(T + 0.56, X + 18, gy, 'lin', 0, 74); S.Hs.push({ T, g, X, side: 1, k: 'u' });
    if (i < n - 1) { const q = T + 0.72; S.po(q, 'st1', 0.08, 'in').po(q + 0.08, 'fallin', 0.06).stay(q + 0.2); sk.push([q, 0], [q + 0.22, 150]); S.X.Hd = (S.X.Hd || []).concat([[q, X + 18, g.y + 3]]); t = q + 0.24; x0 = X + 18; y0 = g.y; } }
  const h = T + 0.76; S.po(h, 'hop0', 0.14).po(h + 0.1, 'hb', 0.08).po(h + 0.38, 'hb').po(h + 0.5, 'low', 0.1).po(h + 0.86, 'idle', 0.34).stay(h).go(h + 0.44, u.x, 0, 'lin', 0, 34); Object.assign(S.X, { Q, sk, Ld });
  smgSet(F, a, S, S.Hs.map((q, i) => smgB(a, q.T, q.g, { str: n > 1 ? [0.84, 1.0][i] : 1.55, wt: 18, up: true, smK: 'drop', smL: i }))); smgAfter(a, h + 0.92);
}
// Bm: [when it's right over them, which way it's going, who]
const SMG_BM = 0.34;
function smgBeamPlan(F, a) {
  const S = smgBegin(F, a, 'beam'), W = jgWho(F, a, 3), b = jgBeat(F, a, SMG_BT.smgBeam), O = 0.52, Bm = [], K = ['c', 'b', 'h']; S.open(O).hop(O + 0.1, 6); let T = O + 0.4, side = F.rng() < 0.5 ? 1 : -1;
  W.forEach((g, i) => { const w = T; T += b[i]; const gy = sfkGy(a, g, 3), k = K[i]; if (i) S.po(w + 0.24, 'wk', 0.1); else S.po(O + 0.62, 'wk', 0.1); S.stay(Math.max(w + (i ? 0.2 : 0.2), S.P[S.P.length - 1][0])); const at = T - SMG_BM, X = g.x + side * (SMG_R[k] + 34); S.go(at, X, gy + (i % 2 ? -8 : 8), 'io'); S.po(at, 'wk'); S.face(at - 0.24, side > 0 ? 1 : 0); S.cut(T, g, k, side); Bm.push([at, i % 2 ? 1 : -1, g]); side = i % 2 ? side : -side; });
  const z = S.back(T, 0.56); S.X.Bm = Bm; smgSet(F, a, S, W.map((g, i) => smgB(a, S.Hs[i].T, g, { str: [0.6, 0.62, 0.74][i], wt: 13, back: S.Hs[i].side < 0, smK: 'beam', smL: i }))); smgAfter(a, z);
}
// ---------------------------------------------------------------- from half on
function smgAnyPlan(F, a) {
  const S = smgBegin(F, a, 'any'), W = foeWild(F.living('hero'), 4, F.rng), b = jgBeat(F, a, SMG_BT.smgAny), K = ['h', 'b', 'c', 't'], D = [1, -1, 1, -1]; S.open(0.4); let T = 0.5;
  W.forEach((g, i) => { const w = T + (i ? 0.2 : 0.1); T += b[i]; const e = T - SMG_LAST * (i ? Math.min(1, (b[i] - 0.2) / 0.5) : 1), n = i ? Math.max(1, Math.round((e - w) / 0.26)) : 4; if (e > w + 0.05) S.tread(w, [[g.x + D[i] * (SMG_R[K[i]] + 24), sfkGy(a, g, 3)]], n, (e - w) / n); S.cut(T, g, K[i], D[i], { sw: 0.08 }); });
  const z = S.back(T, 0.6); smgSet(F, a, S, W.map((g, i) => smgB(a, S.Hs[i].T, g, { str: [0.5, 0.52, 0.56, 0.74][i], wt: 12, back: D[i] < 0, smK: 'any', smL: i }))); smgAfter(a, z);
}
// G: she's got them. in: they're in the boat
function smgTakePlan(F, a) {
  const S = smgBegin(F, a, 'take'), g = sfkOne(a), u = a.actor, dt = 0.4, w = 0.74 + jgBeat(F, a, SMG_BT.smgTake); S.open(0.4); const e = S.tread(w, [[g.x + 60, sfkGy(a, g, -2) - 24], [g.x - 30, sfkGy(a, g, -2) - 20], [g.x - 60, sfkGy(a, g, 3)]], 4, dt), T = e + SMG_LAST;
  S.face(T - 0.3, 0).po(T - 0.26, 'g0', 0.14, 'out').po(T - 0.1, 'g0').po(T, 'g1', 0.1, 'in').po(T + 0.24, 'g1').go(T - 0.1, g.x - 44, sfkGy(a, g, 3), 'io').go(T, g.x - SMG_R.g, sfkGy(a, g, 3), 'in'); S.Hs.push({ T, g, X: g.x - SMG_R.g, side: -1, k: 'g' }); S.stay(T + 0.3).go(T + 1.1, u.x, 0, 'io').po(T + 0.36, 'g2', 0.12).po(T + 1.1, 'g2').face(T + 1.14, 1).po(T + 1.5, 'idle', 0.34); S.see.push([T + 0.8, 0], [T + 1.2, 1]); S.X.G = T;
  smgSet(F, a, S, [smgB(a, T, g, { str: 0.62, wt: 12, back: true, smK: 'take', smL: 0 })]); smgAfter(a, T + 1.55);
}
function smgOverPlan(F, a) {
  const S = smgBegin(F, a, 'over'), g = F.living('hero').find(h => h.id === F.smg.own) || sfkOne(a), T = 1.35 + jgBeat(F, a, SMG_BT.smgOver); S.po(0.2, 'idle').po(0.6, 'g3', 0.3).po(T - 0.52, 'g3').po(T - 0.4, 'g4', 0.12, 'in').po(T + 0.3, 'g4').po(T + 0.75, 'idle', 0.4).stay(T + 1); S.Hs.push({ T, g, X: a.actor.x, side: 1, k: 'o' }); S.X.ov = T;
  smgSet(F, a, S, [smgB(a, T, g, { str: 1.9, wt: 20, smK: 'over', smL: 0 })]); smgAfter(a, T + 1.9);
}
// (whoever's hit now: she goes to them, and so do her steps)
function smgAim(a) {
  const S = a.sf; if (!S || !S.Hs || S.m === 'take' || S.m === 'over') return; for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i], h = S.Hs[i]; if (!b || !b.tgt || !h || !h.g || h.g === b.tgt) continue; const dx = b.tgt.x - h.g.x, dy = b.tgt.y - h.g.y, was = i ? S.Hs[i - 1].T + 0.12 : 0, nxt = S.Hs[i + 1] ? S.Hs[i + 1].T - 0.3 : h.T + 0.5, sl = t => (t <= was || t > nxt ? 0 : t < h.T - 0.1 ? smooth(clamp((t - was) / Math.max(0.05, h.T - 0.1 - was), 0, 1)) : 1); for (const p of S.P) { const k = sl(p[0]); p[1] += dx * k; p[2] += dy * k; } for (const r of S.Rg) if (r.i === i) { const k = sl(r.T); r.x += dx * k; r.y += dy * k; } for (const l of S.Ld || []) if (l.g === h.g && Math.abs(l.T - h.T) < 0.01) { l.g = b.tgt; const p = l.pts[l.pts.length - 1]; p[0] += dx; p[1] += dy; } for (const q of S.Bm || []) if (Math.abs(q[0] - h.T + SMG_BM) < 0.01) q[2] = b.tgt; h.g = b.tgt; h.X += dx; }
}

const SMG_1 = [{ at: 2, input: 'guard', wt: 13, str: 1.2, big: true, keys: [] }], SMG_ROW = { spread: 'row', mix: true, wild: true };
const smgM = (name, plan, o) => Object.assign({ name, who: 'smuggler', ranged: true, delay: 1, camTall: 130, carryAll: true, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: SMG_1, tail: [], end: 1.4 }, o);
Object.assign(MOVES, {
  smgOne: smgM('Shutter', smgOnePlan), smgTwo: smgM('Muffled Oars', smgTwoPlan, SMG_ROW), smgSail: smgM('Under the Sail', smgSailPlan), smgDrop: smgM('False Bottom', smgDropPlan, SMG_ROW), smgBeam: smgM('The Beam', smgBeamPlan, SMG_ROW),
  smgAny: smgM('Any Side', smgAnyPlan, SMG_ROW), smgTake: smgM('Two Aboard', smgTakePlan, { noCounter: true }), smgOver: smgM('Overboard', smgOverPlan, { noCounter: true }),
});

// ---------------------------------------------------------------- her mind
const smgPhaseMove = (F, u) => F.smg && !F.smg.moon && !F.smg.last && u.hp / u.hpMax <= SMG_HALF && MOVES.smgMoon ? 'smgMoon' : null;
function smgAi(F, u) {
  const S = F.smg, n = F.living('hero').length, k = u.hp / u.hpMax; if (!S) return sfkSay(u, 'smgOne'); if (S.own != null && MOVES.smgOver && F.living('hero').some(h => h.id === S.own)) return sfkSay(u, 'smgOver');
  const phase = smgPhaseMove(F, u);
  if (phase) return sfkSay(u, phase);
  if (!S.last && k <= SMG_END && MOVES.smgCount) return sfkSay(u, 'smgCount');
  if (!u.mem.n) return sfkSay(u, 'smgOne'); const M = S.moon;
  return sfkPick(F, u, [['smgOne', 1], ['smgTwo', n > 1 ? 1.1 : 0.7], ['smgSail', 0.95], ['smgDrop', 0.95], ['smgBeam', M ? 0.7 : 0.95], ['smgAny', M ? 1.25 : 0], ['smgTake', M && n > 1 && sfkAgo(u, 'smgTake') > 3 ? 1 : 0]]);
}
KITS.smuggler = { name: 'The Smuggler', art: 'smuggler', boss: true, hp: 46000, halfBar: 2, stats: { str: 108, mag: 60, def: 28, res: 32, spd: 37, eva: 0 }, stagger: 120, weak: ['light'], resist: ['earth'], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom', 'blind'], pickY: 62, hvNo: true, sfkNo: true, pulNo: true, trNo: true, trFav: 'turn', moves: ['smgOne', 'smgTwo', 'smgSail', 'smgDrop', 'smgBeam', 'smgAny', 'smgTake', 'smgOver', 'smgMoon', 'smgCount'], ai: smgAi,
  // Keep the damage bonus from a Clean block and the full time to rescue a captive.
  phaseMove: (F, u, natural) => (!natural && F.smg?.lit) || F.smg?.own != null ? null : smgPhaseMove(F, u) };

// ---------------------------------------------------------------- the rules, wired in
// whoever she's got is out of the boat again. how: 'free' or 'over'
function smgLoose(F, how) { const S = F.smg, id = S.own; if (id == null) return; S.own = null; S.hurt = 0; const h = F.units.find(q => q.id === id); if (h && h.fx && h.fx.stun) { delete h.fx.stun; fightEmit(F, 'fxEnd', { unit: h, id: 'stun', how: 'over' }); } fightEmit(F, 'smgFree', { unit: h, how }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = smgHer(F); if (!u) return F; F.smg = Object.assign({ moon: false, last: false, lit: false, own: null, hurt: 0 }, def.smg); if (def.smgHp) u.hp = Math.max(1, Math.round(u.hpMax * def.smgHp)); if (def.smgOwn) { const h = F.units.find(q => q.side === 'hero' && q.kind === def.smgOwn) || F.living('hero')[0]; F.smg.own = h.id; } return F; };
  // she can't fall before she's counted
  const fh0 = fightHurt; fightHurt = function (F, u, d) { if (F.smg && smgIs(u)) { u.minHp = F.smg.last || !MOVES.smgCount ? 0 : 1; if (F.smg.own != null && d > 0) F.smg.hurt += d; } return fh0.apply(this, arguments); };
  const re0 = fightResolve; fightResolve = function (F, a, b) {
    const S = F.smg; if (!S || !b) return re0.apply(this, arguments); const hers = smgIs(a.actor), r = re0.apply(this, arguments), u = smgHer(F);
    if (hers && b.grade && !F.over) { const d = b.key === 'dodge' || b.evaded; if (b === a.blows[a.blows.length - 1] && b.grade === 'clean' && !d && a.id !== 'smgCount') { S.lit = true; fightEmit(F, 'smgLit', { unit: u }); }
      if (b.def.smK === 'take' && b.grade === 'miss' && !d && b.tgt && !b.tgt.down && F.living('hero').length > 1) { S.own = b.tgt.id; S.hurt = 0; if (!fightAfflict(F, b.tgt, 'stun', { n: 1, by: u })) S.own = null; else fightEmit(F, 'smgGot', { unit: b.tgt }); } }
    if (S.own != null && !hers && u && (S.hurt >= u.hpMax * SMG_FREE || u.broken || u.down)) smgLoose(F, 'free'); const h = S.own != null && F.units.find(q => q.id === S.own); if (h && h.down) smgLoose(F, 'over');
    return r;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, S = F.smg; if (S && a && smgIs(a.actor)) { if (a.id === 'smgMoon') S.moon = true; if (a.id === 'smgCount') { S.moon = false; S.last = true; } if (a.id === 'smgOver') smgLoose(F, 'over'); } return ea0.apply(this, arguments);
  };
}
(f => { if (typeof sfkFights === 'function') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); })(() => {
  RFE_KINDS.add('smuggler'); SFK_DMG.push((F, u) => (F.smg && smgIs(u) && F.smg.lit && !u.broken ? SMG_LIT : 1));
  SFK_STAT.push((F, u, add) => { const S = F.smg; if (!S || u.down) return; if (smgIs(u)) { if (S.lit) add('smgLit'); if (S.own != null) add('smgOwn'); } });
  // (auto-battle: when there's a light on her the big ones, and when she's got somebody hit her, whatever with)
  SFK_AUTO.push((F, u, id, m, t) => { if (!F.smg || !smgIs(t) || !m) return 0; return (F.smg.lit ? 1.6 * (m.cost || 0) + (m.ult ? 8 : 0) : 0) + (F.smg.own != null ? 14 : 0); });
  sfkGloss([
    { id: 'smgLit', name: 'In the Light', icon: 'smgLit', short: 'She takes 33% more until her next turn.', full: "Blocking the last hit of one of her moves CLEAN puts a light on her. She takes 33% more damage until her next turn." },
    { id: 'smgOwn', name: 'Two Aboard', icon: 'smgOwn', short: "A fighter is in her boat. Hit her to get them back.", full: "She has a fighter in her boat, and they lose their next turn. Hits on her for 1.2% of her max HP in all, before her next turn, free them. Otherwise she throws them over the side." },
  ]);
});

// ---------------------------------------------------------------- fights to look at her in
{
  const base = { name: 'The Smuggler', field: 'smgsea', act: 1, area: 6, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }] }, two = [{ kind: 'mage' }, { kind: 'duelist' }], put = (n, o) => { FIGHTS[n + 'One'] = Object.assign({}, base, { enemies: [{ kind: 'smuggler', x: 500, y: FIGHT_Y }] }, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + 'One'], two, []) : FIGHTS[n + 'One']; FIGHTS[n + 'Act'] = FIGHTS[n]; };
  put('smuggler', {}); put('smugglerHalf', { smgHp: 0.49 }); put('smugglerMoon', { smgHp: 0.45, smg: { moon: true } }); put('smugglerOwn', { smgHp: 0.45, smg: { moon: true }, smgOwn: 'mage' }); put('smugglerLow', { smgHp: 0.14, smg: { moon: true } }); put('smugglerOver', { smgHp: 0.12, smg: { last: true } });
}
