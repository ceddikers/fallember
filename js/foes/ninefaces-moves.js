'use strict';
// NINE FACES (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with nfa.
//
// Thin, all in black, nine white masks: one on, eight at the belt and down the back. There's nobody under them.
//
// ITS RULE: EACH MASK IS A DIFFERENT FIGHTER (u.nfaM: which of the nine are still whole. u.nfaK: the one it has on, -1 none).
//  - it takes a mask, and it's that fighter: another way of standing, another weapon out of the sleeves, another rhythm;
//  - block the last hit of it clean and that mask cracks, and it can't be that one again. So does the one it's wearing when you break it;
//  - six ways to fight, shared out over nine faces. With none left it only has its hands.
//
//   nfaBull     The Bull      paws the sand, runs, and it goes up                                       1 heavy
//   nfaCrane    The Crane     from one leg. Once from the ground, and then a long wait, and from above  2
//   nfaMantis   The Mantis    two sickles. High, low and over the top, in any order                     3, wild
//   nfaButcher  The Butcher   drags it through the sand to you                                          2 heavy
//   nfaChild    The Child     skips from one of you to the next                                         5 light, wild
//   nfaOld      The Old Man   walks up to you on a stick. It takes as long as it takes                  1 very heavy
//   nfaBare     No Face       (with nothing left to put on)                                             1
//   nfaFin      NINE          (once, under 30%) it takes the mask off, and all the rest come out        one for each it has left (7 at most), and one on everyone
const NFA_LOW = 0.3, NFA_MAX = 7, NFA_BODY = ['Bull', 'Crane', 'Mantis', 'Butcher', 'Child', 'Old'], NFA_OF = [2, 0, 4, 1, 4, 5, 3, 0, 2], nfaIs = u => !!u && u.kind === 'ninefaces', nfaLeft = u => (u.nfaM ? u.nfaM.filter(Boolean).length : 9);
const NFA_BT = {
  nfaBull: [1, 2, 3], nfaCrane: [[0.4, 1.12], [0.66, 0.74], [0.24, 1.6]], nfaMantis: [[0.3, 0.86, 0.6], [0.62, 0.56, 1.12], [0.16, 1.16, 0.56]], nfaButcher: [[0.3, 0.3], [0.62, 0], [0.12, 0.72]],
  nfaChild: [[0.12, 0.46, 0.46, 0.74, 0.42], [0.34, 0.66, 0.42, 0.42, 0.7], [0, 0.44, 0.76, 0.44, 0.46]], nfaOld: [1.1, 1.9, 2.8], nfaBare: [0.2, 0.6], nfaFin: [0, 0.5, 1.0],
};
const NFA_ROW = { spread: 'row', mix: true, wild: true, carryAll: true }, NFA_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], NFA_ON = 0.36, NFA_UP = 0.92;
const nfaB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def)), nfaSf = (a, o) => Object.assign({ fl: [[0, 1]], home: { at: 0.5, dur: 0.5, hop: 9, back: true } }, o);
const nfaMix = (L, r) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
function nfaInit(u) { if (!u.nfaM) { u.nfaM = [1, 1, 1, 1, 1, 1, 1, 1, 1]; u.nfaK = 0; } return u; }
const nfaHas = (u, b) => { nfaInit(u); return NFA_OF.some((q, k) => q === b && u.nfaM[k]); };
// it takes a mask from its belt, and puts it on. Then it's somebody else: first the legs, then the back, then the arms
function nfaWear(F, a, K, b, st) {
  const u = nfaInit(a.actor), L = NFA_OF.map((q, k) => k).filter(k => NFA_OF[k] === b && u.nfaM[k]), M = L.filter(k => k !== u.nfaK), k = (M.length ? M : L)[Math.floor(F.rng() * (M.length ? M : L).length)], k0 = u.nfaK;
  se5Due(F, a.t0 + NFA_ON, () => { if (!u.down && F.act === a) { u.nfaK = k; fightEmit(F, 'nfaOn', { unit: u, k }); } }); K.push([0.17, 'xA', 0.16], [0.35, 'xB', 0.15], [0.42, 'xB', 0], [0.5, 'xC', 0.07, 'in'], [0.62, st + '_1', 0.06, 'in'], [0.68, st + '_1', 0], [0.75, st + '_2', 0.06, 'in'], [0.81, st + '_2', 0], [0.88, st, 0.06, 'in'], [NFA_UP, st, 0]); return { k, k0, sw: NFA_ON };
}
// the mask it has on is gone for good
function nfaCrack(F, u, k) { if (!nfaIs(u) || k == null || k < 0 || !u.nfaM || !u.nfaM[k]) return; u.nfaM[k] = 0; if (u.nfaK === k) u.nfaK = -1; const a = F.act; if (a && a.actor === u && a.sf && a.sf.fin) for (const b of a.blows) if (b.def.nfaAll && !b.grade) b.def.str = +(1.42 * (0.45 + 0.55 * nfaLeft(u) / a.sf.all.length)).toFixed(3); fightEmit(F, 'nfaCrack', { unit: u, k, left: nfaLeft(u) }); }
// what comes after the last hit is hung on the last hit
function nfaAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }

// THE BULL. Its head goes down. It paws the sand: once, twice or three times. Then it runs, and what it has behind it comes up from under you
function nfaBullPlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 0, 'bA'), n = jgBeat(F, a, NFA_BT.nfaBull), g = sfkOne(a), gy = sfkGy(a, g), D = 78, paw = [], go = NFA_UP + 0.1 + n * 0.42, T = go + 0.5, P = [[0, u.x, 0], [NFA_UP, u.x + 4, 0]];
  for (let i = 0; i < n; i++) { const s = NFA_UP + 0.1 + i * 0.42; paw.push(s + 0.18); K.push([s + 0.13, 'bP', 0.12], [s + 0.26, 'bQ', 0.1, 'in'], [s + 0.4, 'bA', 0.12]); } K.push([go, 'bA', 0], [go + 0.1, 'bB', 0.1], [T - 0.13, 'bB', 0], [T, 'bC', 0.1, 'in'], [T + 0.1, 'bD', 0.1, 'out'], [T + 0.46, 'bD', 0], [T + 0.9, 'bE', 0.3], [T + 1.3, 'idle', 0.3]);
  P.push([go, u.x + 12, 0], [T - 0.03, g.x + D + 8, gy, 'in'], [T + 0.12, g.x + D - 6, gy, 'out'], [T + 0.5, g.x + D - 8, gy]);
  sfkSet(F, a, K, [nfaB(a, T, g, { str: 1.9, wt: 17, nfa: 'bull', nfaL: M.k })], nfaSf(a, Object.assign(M, { m: 'bull', P, g, go, paw, T: [T], run: [go, T], home: { at: 0.62, dur: 0.56, hop: 16, back: true } })));
}
// THE CRANE. Up on one leg with it over its head. Two steps, as high as its chin. Once from the ground. Then it's on one leg again, with its arms out, and it stays there
function nfaCranePlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 1, 'cA'), [w, q] = jgBeat(F, a, NFA_BT.nfaCrane), g = sfkOne(a), gy = sfkGy(a, g), s1 = NFA_UP + 0.42, s2 = s1 + 0.42, L1 = s2 + 0.26 + w, bk = L1 + 0.42, up = bk + q, L2 = up + 0.5, P = [[0, u.x, 0], [NFA_UP, u.x, 0]], X = g.x + 128;
  K.push([s1 - 0.14, 'cS', 0.22], [s1, 'cT', 0.12, 'in'], [s2 - 0.14, 'cA', 0.24], [s2, 'cT', 0.12, 'in'], [s2 + 0.2, 'cA', 0.18], [L1 - 0.16, 'cB', Math.max(0.14, w - 0.02)], [L1 - 0.09, 'cB', 0], [L1, 'cC', 0.08, 'in'], [L1 + 0.16, 'cC', 0], [bk, 'cA', 0.22], [bk + 0.3, 'cW', 0.26], [up - 0.1, 'cW', 0], [up + 0.06, 'cV', 0.14], [up + 0.22, 'cU', 0.15, 'out'], [L2 - 0.1, 'cU', 0], [L2, 'cE', 0.09, 'in'], [L2 + 0.13, 'cF', 0.12, 'out'], [L2 + 0.6, 'cF', 0], [L2 + 1.1, 'idle', 0.4]);
  P.push([s1 - 0.2, u.x, 0], [s1, lerp(u.x, X, 0.5), gy * 0.5, 'out'], [s2 - 0.22, lerp(u.x, X, 0.5), gy * 0.5], [s2, X, gy, 'out'], [L1 - 0.12, X + 7, gy], [L1, X - 14, gy, 'in'], [L1 + 0.18, X - 14, gy], [bk, X - 4, gy], [up + 0.04, X + 4, gy], [L2 - 0.12, g.x + 74, gy, 'out', 74], [L2, g.x + 62, gy, 'in', 24], [L2 + 0.13, g.x + 52, gy, 'in', 0]);
  sfkSet(F, a, K, [nfaB(a, L1, g, { str: 0.86, wt: 9, nfa: 'crane', nfaC: 0 }), nfaB(a, L2, g, { str: 1.2, wt: 13, nfa: 'crane', nfaC: 1, nfaL: M.k })], nfaSf(a, Object.assign(M, { m: 'crane', P, g, s1, s2, bk, up, T: [L1, L2], home: { at: 0.62, dur: 0.56, hop: 20, back: true } })));
}
// THE MANTIS. Low, both arms folded up in front of it, and it rocks. One's a flick, one's at your feet, one's both of them from over its head
function nfaMantisPlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 2, 'mA'), W = jgWho(F, a, 3), G = jgBeat(F, a, NFA_BT.nfaMantis), H = nfaMix([0, 1, 2], F.rng), D = [70, 78, 70], T = [NFA_UP + 0.62 + G[0]], P = [[0, u.x, 0], [NFA_UP, u.x, 0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]);
  let s = NFA_UP; T.forEach((t, i) => { const h = H[i], g = W[i], gy = sfkGy(a, g), x = g.x + D[h], go = t - 0.3, k = Math.max(0, go - s - 0.12); for (let j = 0, m = Math.floor(k / 0.26); j < m; j++) K.push([s + (j + 1) * k / m, j & 1 ? 'mA' : 'mR', k / m - 0.02]); K.push([go + 0.14, 'm' + 'BCD'[h] + '0', 0.13], [t - 0.07, 'm' + 'BCD'[h] + '0', 0], [t, 'm' + 'BCD'[h], 0.065, 'in'], [t + 0.12, 'm' + 'BCD'[h], 0], [t + 0.26, 'mA', 0.12]); const L = P[P.length - 1]; P.push([Math.max(L[0] + 0.02, go), L[1], L[2]], [t - 0.05, x + 6, gy, 'out', 0, 8], [t, x, gy, 'in'], [t + 0.12, x + 2, gy]); s = t + 0.26; });
  K.push([T[2] + 0.6, 'mR', 0.2], [T[2] + 1.0, 'idle', 0.34]); sfkSet(F, a, K, T.map((t, i) => nfaB(a, t, W[i], Object.assign({ str: [0.62, 0.66, 0.8][i], wt: 8, nfa: 'mantis', nfaH: H[i] }, i === 2 ? { nfaL: M.k } : null))), nfaSf(a, Object.assign(M, { m: 'mantis', P, W, H, T, home: { at: 0.5, dur: 0.5, hop: 14, back: true } })));
}
// THE BUTCHER. It walks to you with the thing behind it, and it leaves a line. Up, and down. It has to pull it out of the ground. Then the other way, flat
function nfaButcherPlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 3, 'uA'), [w, q] = jgBeat(F, a, NFA_BT.nfaButcher), g = sfkOne(a), gy = sfkGy(a, g), X = g.x + 86, there = NFA_UP + 0.95, L1 = there + 0.44 + w, out = L1 + 0.5, L2 = out + 0.5 + q, P = [[0, u.x, 0], [NFA_UP, u.x, 0], [there, X + 8, gy, 'step'], [L1 - 0.12, X + 12, gy], [L1, X, gy, 'in'], [out - 0.08, X, gy], [out, X + 12, gy, 'out'], [L2 - 0.12, X + 14, gy], [L2, X - 6, gy, 'in'], [L2 + 0.4, X - 8, gy]];
  K.push([there, 'uA', 0], [there + 0.3, 'uB', 0.28], [L1 - 0.12, 'uB', 0], [L1, 'uC', 0.1, 'in'], [L1 + 0.12, 'uD', 0.1], [L1 + 0.3, 'uX', 0.14], [L1 + 0.42, 'uD', 0.1], [out, 'uO', 0.09, 'in'], [out + 0.28, 'uE', 0.26], [L2 - 0.12, 'uE', 0], [L2, 'uF', 0.1, 'in'], [L2 + 0.13, 'uG', 0.12, 'out'], [L2 + 0.56, 'uG', 0], [L2 + 1.1, 'idle', 0.44]);
  sfkSet(F, a, K, [nfaB(a, L1, g, { str: 1.0, wt: 14, nfa: 'butcher', nfaU: 0 }), nfaB(a, L2, g, { str: 1.14, wt: 15, nfa: 'butcher', nfaU: 1, nfaL: M.k })], nfaSf(a, Object.assign(M, { m: 'butcher', P, g, there, out, T: [L1, L2], drag: [NFA_UP, there], home: { at: 0.62, dur: 0.6, hop: 12, back: true } })));
}
// THE CHILD. It skips. Each time it comes down, it comes down beside somebody
function nfaChildPlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 4, 'kA'), W = jgWho(F, a, 5), G = jgBeat(F, a, NFA_BT.nfaChild), T = [NFA_UP + 0.66 + G[0]], P = [[0, u.x, 0], [NFA_UP, u.x, 0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + G[i]);
  let s = NFA_UP; T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g), x = g.x + 72, L = P[P.length - 1], n = Math.max(1, Math.round((t - s) / 0.34)), k = (t - s) / n; for (let j = 0; j < n; j++) { const e = (j + 1) / n, z = s + (j + 1) * k, lst = j === n - 1; P.push([z, lerp(L[1], x, Math.pow(e, 0.8)) + (lst ? 0 : 6), lerp(L[2], gy, e), 'lin', 0, 17]); K.push([z - k * 0.42, (i + j) & 1 ? 'kB' : 'kA', k * 0.4]); if (lst) K.push([z - 0.07, 'kS' + (i & 1) + '0', Math.min(0.14, k * 0.3)], [z, 'kS' + (i & 1), 0.06, 'in'], [z + 0.07, 'kS' + (i & 1), 0]); } P.push([t + 0.07, x, gy]); s = t + 0.07; });
  K.push([T[4] + 0.3, 'kS0', 0], [T[4] + 0.56, 'kA', 0.2], [T[4] + 1.0, 'idle', 0.36]); sfkSet(F, a, K, T.map((t, i) => nfaB(a, t, W[i], Object.assign({ str: [0.36, 0.36, 0.38, 0.4, 0.5][i], wt: 6, nfa: 'child', nfaN: i }, i === 4 ? { nfaL: M.k } : null))), nfaSf(a, Object.assign(M, { m: 'child', P, W, T, home: { at: 0.36, dur: 0.62, hop: 26, back: true } })));
}
// THE OLD MAN. He comes the whole way on his stick. He stops in front of you. Then he isn't old
function nfaOldPlan(F, a) {
  const u = a.actor, K = [], M = nfaWear(F, a, K, 5, 'oA'), w = jgBeat(F, a, NFA_BT.nfaOld), g = sfkOne(a), gy = sfkGy(a, g), X = g.x + 118, n = Math.round(w / 0.42) + 2, there = NFA_UP + 0.5 + w, T = there + 0.62, P = [[0, u.x, 0], [NFA_UP, u.x, 0]], tap = [];
  for (let i = 0; i < n; i++) { const s = NFA_UP + (there - NFA_UP) * i / n, e = NFA_UP + (there - NFA_UP) * (i + 1) / n; tap.push(s + (e - s) * 0.3); P.push([s + (e - s) * 0.34, lerp(u.x, X, i / n), gy * i / n], [e, lerp(u.x, X, (i + 1) / n), gy * (i + 1) / n, 'out']); K.push([s + (e - s) * 0.32, 'oT', (e - s) * 0.28], [e, 'oA', (e - s) * 0.6]); }
  K.push([there + 0.3, 'oB', 0.26], [T - 0.08, 'oB', 0], [T, 'oC', 0.07, 'in'], [T + 0.12, 'oD', 0.1, 'out'], [T + 0.62, 'oD', 0], [T + 0.94, 'oE', 0.28], [T + 1.14, 'oE', 0], [T + 1.5, 'idle', 0.3]); P.push([there + 0.3, X + 8, gy], [T - 0.07, X + 10, gy], [T, g.x + 88, gy, 'in'], [T + 0.14, g.x + 74, gy, 'out'], [T + 0.7, g.x + 74, gy]);
  sfkSet(F, a, K, [nfaB(a, T, g, { str: 2.25, wt: 18, nfa: 'old', nfaL: M.k })], nfaSf(a, Object.assign(M, { m: 'old', P, g, there, tap, T: [T], home: { at: 1.0, dur: 0.5, hop: 14, back: true } })));
}
// NO FACE. Nothing left to be. It feels for you with its hands
function nfaBarePlan(F, a) {
  const u = nfaInit(a.actor), w = jgBeat(F, a, NFA_BT.nfaBare), g = sfkOne(a), gy = sfkGy(a, g), there = 1.0, T = there + 0.3 + w, K = [[0.3, 'nA', 0.28], [there, 'nA', 0], [T - 0.12, 'nB', 0.2 + w * 0.6], [T, 'nC', 0.1, 'in'], [T + 0.4, 'nC', 0], [T + 0.9, 'idle', 0.44]], P = [[0, u.x, 0], [0.24, u.x, 0], [there, g.x + 62, gy, 'step'], [T - 0.1, g.x + 66, gy], [T, g.x + 52, gy, 'in']];
  sfkSet(F, a, K, [nfaB(a, T, g, { str: 0.8, wt: 8, nfa: 'bare' })], nfaSf(a, { m: 'bare', k: -1, k0: -1, sw: 0, P, g, T: [T] }));
}
// NINE. Everything here is a time in seconds from the start of it:
//   off  the mask's off, and there's nothing there. up: the rest go up round it. arms: it opens out. go: it comes. T: one for each mask, L how long before it that one lights up. TF: all of them. fall: they drop. day: it's one body again
const NFA_LD = [0.66, 0.56, 0.44, 0.86, 0.36, 1.3];
function nfaFinPlan(F, a) {
  const u = nfaInit(a.actor), K = [], P = [[0, u.x, 0]], w = jgBeat(F, a, NFA_BT.nfaFin), k0 = u.nfaK, all = u.nfaM.map((q, k) => (q ? k : -1)).filter(k => k >= 0), N = nfaMix(all, F.rng).slice(0, NFA_MAX), W = jgWho(F, a, N.length), R = sfkRow(F), off = 0.78, up = 1.0, arms = 2.0, go = arms + 0.16 * all.length + 0.36, T = [], L = [], D = [];
  for (const h of R.H) if (!W.includes(h) && W.length >= R.H.length) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  N.forEach((k, i) => { const b = NFA_OF[k], l = NFA_LD[b]; L.push(l); D.push(NFA_RCH[k]); T.push((i ? T[i - 1] + 0.16 : go + 0.55) + l + (i ? 0 : 0.1)); }); const last = T[T.length - 1], TF = last + 1.5 + w, fall = TF + 0.9, day = fall + 1.5;
  P.push([go, u.x - 4, 0]); T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g), x = g.x + D[i]; const p = P[P.length - 1]; P.push([Math.max(p[0] + 0.01, i ? t - L[i] + 0.02 : go), p[1], p[2]], [t - 0.12, x + 8, gy, i ? 'step' : 'step'], [t, x, gy, 'in'], [t + 0.1, x - 2, gy]); }); const cx = R.cx + 116, cy = R.cy - u.y + 2, p = P[P.length - 1]; P.push([last + 0.3, p[1], p[2]], [last + 0.9, cx + 14, cy, 'step'], [TF - 0.16, cx + 22, cy, 'lin'], [TF, cx, cy, 'in'], [fall, cx, cy]);
  K.push([0.3, 'xB', 0.28], [0.44, 'xB', 0], [off, 'nU', 0.3], [arms, 'nU', 0], [arms + 0.2, 'nW', 0.18, 'out'], [fall + 0.3, 'nW', 0], [fall + 0.62, 'zA', 0.3, 'in'], [fall + 0.86, 'zA', 0], [day - 0.2, 'nZ', 0.24], [day + 0.5, 'nZ', 0], [day + 0.8, 'xB', 0.24], [day + 0.92, 'xB', 0], [day + 1.0, 'xC', 0.07, 'in'], [day + 1.5, 'idle', 0.4]);
  const n = N.length, D1 = (i, k) => ({ str: +(2.0 / Math.max(4, n)).toFixed(3), wt: 10, big: true, ranged: true, nfa: 'nine', nfaJ: i, nfaL: k });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], D1(i, N[i]))).concat(rfeAll(F, a, TF, { str: 1.42, wt: 18, nfaAll: true, nfa: 'nine' })), { m: 'nine', fin: true, k: -1, k0, sw: 0.46, P, fl: [[0, 1]], N, all, W, T, L, D, off, up, arms, go, last, TF, fall, day, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: 3.0, dur: 0.8, steps: 2, back: true } });
  se5Due(F, a.t0 + 0.46, () => { if (!u.down && F.act === a) { u.nfaK = -1; fightEmit(F, 'nfaOff', { unit: u, k: k0 }); } }); se5Due(F, a.t0 + day + 0.92, () => { const L = u.nfaM.map((q, k) => (q ? k : -1)).filter(k => k >= 0); if (!u.down && F.act === a && L.length) { u.nfaK = L[Math.floor(F.rng() * L.length)]; fightEmit(F, 'nfaOn', { unit: u, k: u.nfaK }); } });
}
// how far from you it has to stand for each of its arms (which mask has which: ninefaces-fx.js)
const NFA_RCH = [90, 86, 80, 122, 76, 98, 92, 80, 64];
const nfaMv = (name, plan, o) => Object.assign({ name, who: 'ninefaces', ranged: true, delay: 1, camTall: 176, carryAll: true, prep: (F, a) => { plan(F, a); nfaAfter(a); }, lead: [], blows: NFA_B1, tail: [], end: 1.3 }, o);
Object.assign(MOVES, {
  nfaBull: nfaMv('The Bull', nfaBullPlan), nfaCrane: nfaMv('The Crane', nfaCranePlan), nfaMantis: nfaMv('The Mantis', nfaMantisPlan, NFA_ROW), nfaButcher: nfaMv('The Butcher', nfaButcherPlan), nfaChild: nfaMv('The Child', nfaChildPlan, NFA_ROW), nfaOld: nfaMv('The Old Man', nfaOldPlan, { end: 1.6 }), nfaBare: nfaMv('No Face', nfaBarePlan, { end: 1.1 }),
  nfaFin: nfaMv('NINE', nfaFinPlan, Object.assign({ delay: 1.3, end: 4.1 }, NFA_ROW)),
});
KITS.ninefaces = { name: 'Nine Faces', art: 'ninefaces', elite: true, hp: 3300, stats: { str: 82, mag: 34, def: 17, res: 19, spd: 37, eva: 0 }, stagger: 60, weak: ['light'], resist: ['wind'], immune: ['sleep'], pickY: 66, moves: NFA_BODY.map(b => 'nfa' + b).concat(['nfaBare', 'nfaFin']),
  ai: (F, u) => { const m = u.mem; nfaInit(u); if (!nfaLeft(u)) return sfkSay(u, 'nfaBare'); if (u.hp / u.hpMax <= NFA_LOW && !m.nfaFin) { m.nfaFin = true; return sfkSay(u, 'nfaFin'); } if (!m.n && nfaHas(u, 0)) return sfkSay(u, 'nfaBull'); return sfkPick(F, u, NFA_BODY.map((b, i) => ['nfa' + b, nfaHas(u, i) ? 1 : 0])); } };

// ---------------------------------------------------------------- blocked clean, the last of it: that one cracks
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments); if (a && nfaIs(a.actor) && b && b.def && b.def.nfaL != null && b.grade === 'clean' && b.key !== 'dodge') nfaCrack(F, a.actor, b.def.nfaL); return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (nfaIs(u)) { nfaInit(u); if (u.broken && !u.nfaBrk && !u.down) { u.nfaBrk = true; nfaCrack(F, u, u.nfaK); } else if (!u.broken) u.nfaBrk = false; } return r; };
}
{ const load = () => {
  RFE_KINDS.add('ninefaces'); sfkFights('ninefaces', 'Nine Faces', { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['ninefaces' + e]) FIGHTS['ninefaces' + e] = Object.assign({}, FIGHTS['ninefaces' + e], { field: 'lastbeachlate' });
  SFK_STAT.push((F, u, add) => { if (nfaIs(u)) add('nfaMask', nfaLeft(u)); });
  sfkGloss([{ id: 'nfaMask', name: 'Masks', icon: 'nfaMask', short: 'Masks left. Blocking the last hit of a move CLEAN breaks its mask.', full: 'Each mask is another fighter, with a move of its own. Blocking the last hit of that move CLEAN breaks the mask for the rest of the fight. Filling its stagger bar breaks the mask it has on. Near the end it uses every mask it has left.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
