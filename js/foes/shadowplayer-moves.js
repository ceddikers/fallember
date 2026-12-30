'use strict';
// THE SHADOW PLAYER (elite, area 5 act 3, plan 77 item 23): her moves, her rule, her mind (data and engine only). Drawn in shadowplayer.js, effects in shadowplayer-fx.js. Names start with shp.
//
// She stands between the light and the wall and makes animals with her hands. It's the wall that bites.
//
// HER RULE: WATCH HER HANDS. Every animal is a hand shape first, and the shadow does it a moment later:
//  - two fingers up is a stag, a flat hand with the thumb up is a dog, crossed wrists are a bird, a bent finger is a snake (and the other hand is a heron, so you'll forget the snake). (2026-12-25: they were a rabbit, a snail and a duck, and the ids still are);
//  - in the light her animals are twice the size, and every one of them gets somebody extra;
//  - take the light away from her turn before it comes and the next animal is tiny. Half the damage, and it squeaks;
//  - from half health she does one with each hand.
//
//   shpRabbit  Stag         two jumps, and one very long one
//   shpDog     Dog          down off the wall, a bite on the way there, and a bite on the way back
//   shpBird    Bird         round and round, and then down. You can't tell how many times round
//   shpSnail   Snake        it's coming, along the floor. Mind the heron
//   shpGloves  Gloves       she can box as well. So can her shadow, a bit behind her
//   shpBoth    Both Hands   two animals at once (from half health)
//   shpWolf    THE WOLF     once, at 30%
const shpIs = u => !!u && u.kind === 'shadowplayer', SHP_LOW = 0.3, SHP_HALF = 0.5;
const SHP_BT = { shpRabbit: [[0.42, 0.98], [0.66, 0.56], [0.38, 1.3]], shpDog: [[0, 0.72], [0.34, 1.06], [0.12, 1.3]], shpBird: [0, 0.52, 1.02], shpSnail: [[0, 0.62, 0], [0.3, 0.86, 0.4], [0.1, 0.46, 0.7]], shpGloves: [[0.34, 0.94], [0.5, 0.74], [0.32, 1.26]], shpBoth: [0, 1, 2], shpWolf: [[0, 0.3, 0.12, 0], [0.26, 0, 0.34, 0.3], [0.1, 0.36, 0, 0.16]] };
// how big they come out: twice in the light, half when somebody's just taken it away from her
const shpSize = (F, u) => (bmLit(F, u) ? 2 : u.mem.shpTiny ? 0.5 : 1);
// one animal. k: which; T: when it hits; W: whom; n: when her hand starts; b: when it's on the wall; h: which hand (0 the near one, 1 the other); v: how it goes about it
function shpAnimal(S, a, k, n, T, W, D, o) { const i = S.an.length, c = Object.assign({ k, i, n, b: n + 0.24, T, W, z: S.z, h: 0, v: 0 }, o); S.an.push(c); const m = S.z < 1 ? 0.5 : 1; return T.map((t, j) => { const d = D[Math.min(j, D.length - 1)]; return sfkB(a, t, W[j], { wt: d[1] || 7, str: d[0] * m, big: d[0] > 0.7, ranged: true, shA: i, shJ: j, shK: k, shZ: S.z }); }); }
// and it goes for everybody else as well (in the light: the last one of these is too big to miss anyone)
const shpWide = (F, a, L) => { const b = L[L.length - 1], o = F.living('hero').filter(h => h !== b.tgt); if (!o.length) return L; b.def.crash = true; const M = L.concat(o.map(h => { const q = sfkB(a, b.L - a.t0, h, Object.assign({}, b.def, { shX: true })); return q; })); return M.slice(0, L.length - 1).concat(M.slice(L.length - 1).sort((p, q) => !!fxHelpless(p.tgt) - !!fxHelpless(q.tgt))); };
function shpStart(F, a) { const u = a.actor, z = shpSize(F, u); u.mem.shpTiny = false; return { P: [[0, u.x, 0]], fl: [[0, 1]], an: [], z, big: z > 1, tiny: z < 1, home: { at: 99, dur: 1 } }; }
function shpEnd(F, a, S, K, L) { const q = L.slice().sort((x, y) => x.L - y.L); sfkSet(F, a, K.sort((x, y) => x[0] - y[0]), q, S); stvStay(a); }
// ---------------------------------------------------------------- one at a time
function shpRabbitPlan(F, a) {
  const S = shpStart(F, a), g = sfkOne(a), G = jgBeat(F, a, SHP_BT.shpRabbit), t = 1.5, T = [t, t + G[0], t + G[0] + G[1]], K = [[0.24, 'rbA', 0.2], [0.44, 'rbB', 0.14], [0.62, 'rbC', 0.12], [0.8, 'rbB', 0.14], [0.98, 'rbC', 0.12], [1.14, 'rbB', 0.14], [t - 0.12, 'rbC', 0.12], [t, 'rbD', 0.07, 'in'], [t + 0.16, 'rbC', 0.12], [T[1], 'rbD', 0.07, 'in'], [T[1] + 0.2, 'rbB', 0.12], [T[1] + 0.42, 'rbC', 0.14], [T[2] - 0.14, 'rbC', 0], [T[2], 'rbD', 0.08, 'in'], [T[2] + 0.36, 'rbD', 0]];
  let L = shpAnimal(S, a, 'rabbit', 0.2, T, [g, g, g], [[0.55, 5], [0.55, 5], [1.15, 10]]); if (S.big) L = shpWide(F, a, L); shpEnd(F, a, S, K, L);
}
function shpDogPlan(F, a) {
  const S = shpStart(F, a), G = jgBeat(F, a, SHP_BT.shpDog), n = S.big ? 3 : 2, W = jgWho(F, a, n), t = 1.55 + G[0], T = [t, t + G[1]], K = [[0.24, 'dgA', 0.2], [0.5, 'dgB', 0.14], [0.66, 'dgA', 0.12], [0.84, 'dgB', 0.12]]; if (n > 2) T.push(T[1] + (G[1] > 1 ? 0.72 : 0.98)); for (let s = 1.0; s < t - 0.3; s += 0.32) K.push([s + 0.16, 'dgA', 0.12], [s + 0.32, 'dgB', 0.12]);
  T.forEach((x, i) => { K.push([x - 0.12, 'dgB', 0.12], [x, 'dgC', 0.06, 'in'], [x + 0.1, 'dgS', 0.05], [x + 0.26, 'dgS', 0]); if (T[i + 1] - x > 0.6) K.push([x + 0.44, 'dgB', 0.14]); });
  shpEnd(F, a, S, K, shpAnimal(S, a, 'dog', 0.2, T, W, [[0.86, 8]], { v: G[0] }));
}
function shpBirdPlan(F, a) {
  const S = shpStart(F, a), x = jgBeat(F, a, SHP_BT.shpBird), g = sfkOne(a), t = 1.5 + x, T = [t], W = [g], K = [[0.24, 'bdA', 0.2]]; for (let s = 0.36, i = 0; s < t - 0.42; s += 0.17) K.push([s + 0.1, i++ % 2 ? 'bdA' : 'bdB', 0.13]); K.push([t - 0.3, 'bdC', 0.12, 'out'], [t - 0.12, 'bdC', 0], [t, 'bdD', 0.09, 'in'], [t + 0.24, 'bdD', 0]);
  if (S.big) { const o = F.living('hero').filter(h => h !== g); T.push(t + 0.74); W.push(o.length ? o[Math.floor(F.rng() * o.length)] : g); K.push([t + 0.42, 'bdA', 0.14], [t + 0.6, 'bdC', 0.12], [T[1], 'bdD', 0.09, 'in'], [T[1] + 0.24, 'bdD', 0]); }
  shpEnd(F, a, S, K, shpAnimal(S, a, 'bird', 0.2, T, W, [[1.45, 11], [0.95, 8]], { v: x }));
}
// the snake starts first. The heron's only there so you'll stop watching it
function shpSnailPlan(F, a) {
  const S = shpStart(F, a), G = jgBeat(F, a, SHP_BT.shpSnail), g = sfkOne(a), o = F.living('hero').filter(h => h !== g), q = o.length ? foeWild(o, 2, F.rng) : [g, g], t = 1.3 + G[0], T = [t, t + G[1]], TS = Math.max(T[1] + 0.62, 2.85 + G[2]), K = [[0.24, 'snA', 0.2]];
  for (let s = 0.4, i = 0; s < t - 0.24; s += 0.3) K.push([s + 0.14, i++ % 2 ? 'snA' : 'snB', 0.12]); T.forEach(x => K.push([x - 0.12, 'snB', 0.12], [x, 'snP', 0.06, 'in'], [x + 0.18, 'snP', 0])); for (let s = T[1] + 0.3, i = 0; s < TS - 0.62; s += 0.24) K.push([s + 0.14, i++ % 2 ? 'snB' : 'snA', 0.14]); K.push([TS - 0.4, 'snU', 0.16, 'out'], [TS - 0.12, 'snU', 0], [TS, 'snD', 0.08, 'in'], [TS + 0.36, 'snD', 0]);
  const D = shpAnimal(S, a, 'duck', 0.36, T, q, [[0.42, 4]], { h: 1 }); let L = shpAnimal(S, a, 'snail', 0.2, [TS], [g], [[1.75, 14]]); if (S.big) L = shpWide(F, a, L); shpEnd(F, a, S, K, D.concat(L));
}
// up close. She hits, and then her shadow does, from the other side; and one from both of them
function shpGlovesPlan(F, a) {
  const u = a.actor, S = shpStart(F, a), G = jgBeat(F, a, SHP_BT.shpGloves), g = sfkOne(a), gy = sfkGy(a, g, 1), t = 1.5, T = [t, t + G[0], t + G[0] + G[1]], x = g.x + 50, K = [[0.2, 'bxP', 0.18], [0.36, 'bxG', 0.12], [0.5, 'bxP', 0.12], [0.7, 'wlk', 0.14], [1.2, 'wlk', 0], [1.3, 'bxG', 0.1], [t - 0.12, 'bxA', 0.1], [t, 'bxJ', 0.05, 'in'], [t + 0.12, 'bxJ2', 0.08], [t + 0.3, 'bxG', 0.12], [T[1], 'bxP', 0.1]];
  for (let s = T[1] + 0.12, i = 0; s < T[2] - 0.44; s += 0.18) K.push([s + 0.14, i++ % 2 ? 'bxP' : 'bxG', 0.14]); K.push([T[2] - 0.2, 'bxC', 0.16], [T[2] - 0.07, 'bxC', 0], [T[2], 'bxU', 0.06, 'in'], [T[2] + 0.3, 'bxU2', 0.12], [T[2] + 0.5, 'bxU2', 0], [T[2] + 0.66, 'bxE', 0.16], [T[2] + 0.9, 'bxE', 0]);
  Object.assign(S, { box: { T, g, x }, P: [[0, u.x, 0], [0.62, u.x, 0], [1.22, x + 20, gy, 'walk'], [t - 0.1, x + 13, gy], [t, x, gy, 'in'], [t + 0.3, x + 8, gy, 'out'], [T[2] - 0.1, x + 9, gy], [T[2], x - 8, gy, 'in'], [T[2] + 0.4, x + 6, gy, 'out']], home: { at: 0.96, dur: 0.76, steps: 5 } });
  const L = shpAnimal(S, a, 'boxer', 0.3, T, [g, g, g], [[0.5, 5], [0.5, 5], [1.2, 11]]); L[1].def.ranged = true; S.K = K; const q = S.home; shpEnd(F, a, S, K, L); a.sf.home = q;
}
// ---------------------------------------------------------------- one with each hand
function shpBothPlan(F, a) {
  const S = shpStart(F, a), v = jgBeat(F, a, SHP_BT.shpBoth), H = F.living('hero'), W = foeWild(H, 5, F.rng), K = [[0.24, 'bhB', 0.18], [0.42, 'bhA', 0.14], [0.62, 'bhB', 0.14], [0.8, 'bhA', 0.14], [1.0, 'bhB', 0.14], [1.2, 'bhA', 0.14]], t = 1.6; let L;
  if (v === 0) { L = shpAnimal(S, a, 'rabbit', 0.2, [t, t + 0.44, t + 1.94], [W[0], W[0], W[0]], [[0.46, 4], [0.46, 4], [0.9, 9]], { h: 1 }).concat(shpAnimal(S, a, 'bird', 0.32, [t + 1.16], [W[1]], [[1.0, 9]], { v: 0.9 })); }
  else if (v === 1) { L = shpAnimal(S, a, 'dog', 0.2, [t, t + 1.4], [W[0], W[2]], [[0.75, 7]], { v: 0.1 }).concat(shpAnimal(S, a, 'bird', 0.32, S.big ? [t + 0.72, t + 2.06] : [t + 0.72], [W[1], W[3]], [[1.0, 9]], { h: 1, v: 0.5 })); }
  else L = shpAnimal(S, a, 'dog', 0.2, [t, t + 1.16], [W[0], W[2]], [[0.75, 7]], { v: 0.1 }).concat(shpAnimal(S, a, 'rabbit', 0.32, [t + 0.56, t + 1.98], [W[1], W[1]], [[0.5, 5], [0.9, 9]], { h: 1, v: 1 }));
  for (const b of L.slice().sort((p, q) => p.L - q.L)) { const x = b.L - a.t0, far = S.an[b.def.shA].h; K.push([x - 0.12, far ? 'bhC' : 'bhA', 0.12], [x, far ? 'bhD' : 'bhC', 0.07, 'in'], [x + 0.14, far ? 'bhD' : 'bhC', 0]); } shpEnd(F, a, S, K, L);
}
// THE WOLF. She takes her gloves off for it. A: both arms together; H: it howls; C: it's off the wall and up the stairs, and it runs: down them, over the weight, off the wall and onto the floor (F0).
// T: it goes round you and bites as it comes by; D: the light's gone, and all you can see is its eyes, getting bigger; N: it's behind you; T4: a paw; O: she opens her arms, and it's as big as the room; T5: she claps
// E: the candle comes back up, and all of it comes off the walls and goes back into her hands
function shpWolfPlan(F, a) {
  const u = a.actor, S = shpStart(F, a), G = jgBeat(F, a, SHP_BT.shpWolf), R = sfkRow(F), A = 0.94, H = 1.36, C = 2.1, F0 = C + 2.2, T = [F0 + 0.42 + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + 0.84 + (i < 3 ? G[i] : G[0] * 0.8)); const W = foeWild(F.living('hero'), 5, F.rng), D = T[3] + 0.56, N = D + 0.86, T4 = N + 0.88, O = T4 + 0.5, T5 = O + 0.86 + G[3], E = T5 + 0.74, x = u.x;
  const K = [[0.14, 'glA', 0.14], [0.32, 'glB', 0.1, 'out'], [0.46, 'glC', 0.12], [0.72, 'glD', 0.1, 'out'], [A, 'wfA', 0.16], [A + 0.2, 'wfO', 0.16], [H - 0.06, 'wfS', 0.08, 'in'], [H + 0.16, 'wfH', 0.2, 'out'], [C - 0.1, 'wfH', 0], [C + 0.06, 'wfS', 0.14], [C + 0.3, 'rnU', 0.2, 'out'], [C + 0.62, 'rnU', 0], [C + 0.8, 'rnC', 0.16], [C + 1.2, 'rnA', 0.34, 'out'], [C + 1.5, 'rnB', 0.24], [C + 1.8, 'rnA', 0.24], [C + 1.98, 'rnC', 0.14], [F0 - 0.04, 'wfS', 0.12, 'in'], [F0 + 0.1, 'rnA', 0.1]];
  // one way she pushes it, the other way she pulls it: her hands go round and it goes round
  T.forEach((q, i) => { K.push([q - 0.2, i % 2 ? 'bkL' : 'wfT', 0.16], [q, i % 2 ? 'wfS' : 'bkB', 0.07, 'in'], [q + 0.12, i % 2 ? 'wfS' : 'bkB', 0]); if ((T[i + 1] || D) - q > 0.5) K.push([q + 0.36, i % 2 ? 'rnA' : 'rnB', 0.2]); });
  K.push([D - 0.06, 'rnC', 0.14], [D + 0.06, 'wfD', 0.12], [N - 0.04, 'wfD', 0], [N + 0.22, 'wfO', 0.18], [T4 - 0.3, 'wfT', 0.2], [T4 - 0.1, 'wfT', 0], [T4, 'wfS', 0.07, 'in'], [T4 + 0.16, 'wfS', 0], [O, 'rnC', 0.2], [O + 0.36, 'mwO', 0.3, 'out'], [T5 - 0.2, 'mwW', T5 - O - 0.6, 'lin'], [T5 - 0.08, 'mwX', 0.1], [T5, 'mwS', 0.06, 'in'], [T5 + 0.14, 'mwS', 0]);
  const P = [[0, x, 0], [0.3, x, 0], [0.5, x - 6, 1], [A, x - 6, 1], [H, x - 10, 2], [C, x - 10, 2], [C + 0.3, x + 8, 0, 'out'], [C + 0.72, x + 8, 0], [C + 1.3, x - 20, 3, 'out'], [C + 1.98, x - 16, 3]]; T.forEach((q, i) => P.push([q - 0.14, x + (i % 2 ? 2 : -14), i % 2 ? 0 : 3], [q, x + (i % 2 ? -20 : 6), i % 2 ? 3 : 0, 'snap']));
  P.push([D, x - 8, 1], [T4 - 0.1, x - 2, 0], [T4, x - 16, 2, 'snap'], [O, x - 12, 2], [O + 0.4, x + 4, 0, 'out'], [T5 - 0.08, x + 8, 0], [T5, x - 20, 3, 'snap'], [E + 0.06, x - 20, 3], [E + 0.5, x + 6, 0, 'out'], [E + 1.2, x + 2, 0], [E + 1.6, x, 0]);
  const L = T.map((q, i) => sfkB(a, q, W[i], { wt: 7, str: 0.55, big: true, ranged: true, shW: i })); L.push(sfkB(a, T4, W[4], { wt: 10, str: 0.9, big: true, ranged: true, shP: true })); for (const h of F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q))) L.push(sfkB(a, T5, h, { wt: 15, str: 1.35, big: true, crash: true, ranged: true, shM: true }));
  const dir = i => (i % 2 ? -1 : 1);
  // it has hold of you for a moment as it goes by. And they turn round to see
  Object.assign(S, { low: true, A, H, C, F0, T, W, D, N, T4, O, T5, E, R, P, past: true, carry: (h, s, w, act) => {
    for (let i = 0; i < 4; i++) { const b = act.blows[i], k = clamp((s - T[i]) / 0.09, 0, 1) * (1 - smooth(clamp((s - T[i] - 0.12) / 0.26, 0, 1))); if (b && b.tgt === h && !h.down && k > 0 && b.grade && b.grade !== 'clean' && !(b.key === 'dodge' && b.grade !== 'miss')) return { dx: dir(i) * 17 * k + 2 * k * Math.sin(s * 70), up: 3 * k, dy: 0, roll: dir(i) * 13 * k }; }
    return s > N + 0.16 + 0.05 * (h.id || 0) % 0.2 && !(w > 0.9) ? { dx: 0, up: 0, dy: 0, fl: 1 } : null; } }); shpEnd(F, a, S, K, L);
}
const SHP_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], shpBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, SHP_B1[0], { at: 1 + i * 0.4 })), shpMv = (name, prep, n, more) => Object.assign({ name, who: 'shadowplayer', ranged: true, delay: 1, prep, lead: [], blows: shpBare(n), tail: [[0.16, 'rbB', 0.14], [0.42, 'idle', 0.24]], end: 0.8, camTall: 128, mix: true, spread: 'row' }, more || {});
Object.assign(MOVES, {
  shpRabbit: shpMv('Stag', shpRabbitPlan, 3), shpDog: shpMv('Dog', shpDogPlan, 2, { tail: [[0.2, 'dgS', 0], [0.5, 'idle', 0.24]] }), shpBird: shpMv('Bird', shpBirdPlan, 1, { tail: [[0.2, 'bdD', 0], [0.5, 'idle', 0.24]] }), shpSnail: shpMv('Snake', shpSnailPlan, 3, { delay: 1.1, tail: [[0.3, 'snD', 0], [0.6, 'idle', 0.24]], end: 0.95 }),
  shpGloves: shpMv('Two of Her', shpGlovesPlan, 3, { tail: [[0.66, 'bxE', 0.16], [0.92, 'bxE', 0], [1.5, 'idle', 0.24]], end: 1.7 }), shpBoth: shpMv('Both Hands', shpBothPlan, 4, { delay: 1.2, wild: true, tail: [[0.24, 'bhD', 0], [0.56, 'idle', 0.24]], end: 0.95 }),
  shpWolf: shpMv('THE WOLF', shpWolfPlan, 8, { noCounter: true, delay: 1.5, wild: true, tail: [[0.34, 'mwS', 0], [0.6, 'mwH', 0.2], [0.76, 'mwH', 0], [0.94, 'mwR', 0.14, 'out'], [1.4, 'mwQ', 0.3], [1.76, 'mwR', 0.2], [1.92, 'mwC', 0.1, 'in'], [2.3, 'mwC', 0], [2.52, 'mwP', 0.16], [2.86, 'mwP', 0], [3.0, 'mwC', 0.1], [3.3, 'bow', 0.24], [3.86, 'bow', 0], [4.2, 'idle', 0.26]], end: 4.3, camTall: 210 }),
});
KITS.shadowplayer = { name: 'The Shadow Player', art: 'shadowplayer', elite: true, hp: 3000, stats: { str: 80, mag: 48, def: 20, res: 32, spd: 29, eva: 0 }, stagger: 60, weak: ['light'], resist: ['dark'], pickY: 54, hvNo: true,
  moves: ['shpRabbit', 'shpDog', 'shpBird', 'shpSnail', 'shpGloves', 'shpBoth', 'shpWolf'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * SHP_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'shpWolf'); } if (!u.mem.n) return sfkSay(u, ['shpRabbit', 'shpDog', 'shpBird'][Math.floor(F.rng() * 3)]); const half = u.hp <= u.hpMax * SHP_HALF; if (half && !u.mem.both) { u.mem.both = true; return sfkSay(u, 'shpBoth'); }
    return sfkPick(F, u, [['shpRabbit', 1], ['shpDog', 1.1], ['shpBird', 1], ['shpSnail', sfkAgo(u, 'shpSnail') > 2 ? 0.9 : 0], ['shpGloves', bmLit(F, u) ? 0.3 : 0.9], ['shpBoth', half ? 2 : 0]]);
  } };
// ---------------------------------------------------------------- the light was going to be hers, and then it wasn't
{
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const u = F.units.find(q => shpIs(q) && !q.down); if (!u || !bmOn(F) || F.over) return nt0.apply(this, arguments);
    const w = bmWho(F); if (F.shpW === u && w !== u && !u.mem.shpTiny) { u.mem.shpTiny = true; fightEmit(F, 'shpTaken', { unit: u }); } else if (w === u) u.mem.shpTiny = false;
    const r = nt0.apply(this, arguments); F.shpW = F.over ? null : bmLit(F, u) ? null : bmWho(F); return r;
  };
  sfkFights('shadowplayer', 'The Shadow Player', { low: 0.29, x: 474 }); for (const k of ['shadowplayer', 'shadowplayerAct', 'shadowplayerLow', 'shadowplayerOne']) if (FIGHTS[k]) FIGHTS[k].field = 'towerstair'; if (FIGHTS.shadowplayerAct) { FIGHTS.shadowplayerLit = Object.assign({}, FIGHTS.shadowplayerAct, { bmAt: 1 }); FIGHTS.shadowplayerHalf = Object.assign({}, FIGHTS.shadowplayerAct, { sfkLow: 0.45 }); }
  SFK_STAT.push((F, u, add) => { if (!shpIs(u)) return; if (u.mem.shpTiny) add('shpTiny'); if (u.hp <= u.hpMax * SHP_HALF) add('shpBoth'); });
  sfkGloss([
    { id: 'shpTiny', name: 'Tiny Animals', icon: 'shpTiny', short: 'Her next animals are tiny and do half the damage.', full: 'The Shadow Player\'s animals are twice the size in the light. If her turn was going to be in the light, and the party moves the light or her before it comes, the next animals she makes are tiny and do half the damage.' },
    { id: 'shpBoth', name: 'Both Hands', icon: 'shpBoth', short: 'She can make two animals at once now.', full: 'From half HP the Shadow Player can make an animal with each hand. They take turns, and they do not attack the same fighter.' },
  ]);
}

// (2026-12-24) THE WOLF gathers. The lamps go down one at a time to her one candle, and she warms up: a bird, a rabbit. The rabbit's seen something behind it, and she hasn't
GATHER.shpWolf = { B: 2.5, dark: 0, rise: 0.8, tremble: 0.5, go: 0, cam: { z: 1.4, up: 92, in: 1.12, lean: 0 }, K: [[-2.3, 'bdA', 0.18], [-2.13, 'bdB', 0.12], [-1.98, 'bdA', 0.12], [-1.85, 'bdB', 0.1], [-1.73, 'bdC', 0.1, 'out'], [-1.6, 'bdC', 0], [-1.42, 'rbA', 0.16], [-1.24, 'rbB', 0.14], [-1.08, 'rbC', 0.12, 'out'], [-0.92, 'rbB', 0.12], [-0.76, 'rbC', 0.12, 'out'], [-0.66, 'rbD', 0.08, 'in'], [-0.5, 'rbD', 0], [-0.26, 'dgA', 0.2], [-0.08, 'dgB', 0.14], [0.02, 'dgB', 0]] };
