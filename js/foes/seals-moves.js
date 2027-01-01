'use strict';
// THE SEALS (area 4 act 3, plan 75): their moves, their rule, their mind (data and engine only). Drawn in seals.js, effects in seals-fx.js. Names start with sal.
//
// Five seals, asleep in a heap. It's their pier. They're one enemy: they've never done anything separately.
//
// THEIR RULE: LET THEM SLEEP. They start asleep, and asleep they only snore. Every hit wakes one of them (u.slAw, 0 to 5), and an attack has as many hits as there are seals awake.
// One nods off again after each attack. So: one big thing at a time.
//
//   salSnore  Snore    nobody's awake
//   salSlide  Slide    each one that's awake goes through somebody on its belly
//   salSlap   Slap     gets up to them, turns round, and it's the other end you want to watch
//   salPass   Pass It  a glass float goes round from nose to nose, and then one of them looks at you. One hit, harder the more of them are up
//   salPile   Pile On  all of them, on one of you. Then they go back to sleep
//
// Each seal that leaves the heap has a track: a.sf.sl[i] = [{ t, x, g, z, rot, hu, tu, d, e, w }...] (seconds, where, how high, nose up, head up, tail up, which way it faces, how it gets there,
// w: on its stomach, the way they do walk). SAL_SEAT: where each one lies. x is towards the party
const SAL_N = 5, salIs = u => !!u && u.kind === 'seals', SAL_ORD = [4, 2, 1, 3, 0], SAL_SC = [1.12, 1, 0.96, 0.92, 0.64];
const SAL_SEAT = [{ x: -24, z: 0, d: -1, g: -1 }, { x: 25, z: 0, d: 1, g: 0 }, { x: 2, z: 15, d: 1, g: 1 }, { x: -34, z: 16, d: 1, g: -0.5 }, { x: -6, z: 31, d: 1, g: 1.5 }];
const SAL_BT = { salSlide: [[0.1, 0.5, 0.42, 0.72, 0.46], [0.4, 0.44, 0.7, 0.44, 0.5], [0.2, 0.76, 0.42, 0.42, 0.6]], salSlap: [[0.1, 0.56, 0.44, 0.7, 0.44], [0.3, 0.44, 0.44, 0.76, 0.5], [0.1, 0.8, 0.46, 0.44, 0.6]], salPass: [2, 3, 4, 5], salPile: [[0.42, 0.42, 0.42, 1.0], [0.6, 0.42, 0.42, 0.72], [0.42, 0.42, 0.7, 0.86]] };
// (min: how many a move needs awake. One made to do it from outside wakes them first)
const salUp = (u, min) => { if ((u.slAw || 0) < (min || 0)) u.slAw = min; return SAL_ORD.slice(0, u.slAw || 0); }, salHome = (u, i) => ({ x: u.x - SAL_SEAT[i].x, g: SAL_SEAT[i].g, z: SAL_SEAT[i].z, d: -SAL_SEAT[i].d });
// back to the heap by te, round the outside if it left on the left
function salBack(u, K, i, t0, te, round) {
  const H = salHome(u, i); if (round) { K.push({ t: t0, x: -70, g: 0, z: 0, hu: 10, tu: 6, d: -1, e: 'lin' }, { t: t0 + 0.02, x: 712, g: H.g, z: 0, hu: 26, tu: 12, d: -1, e: 'lin', cut: true }); } K.push({ t: te - 0.24, x: H.x + 26, g: H.g, z: 0, hu: 24, tu: 14, rot: 0, d: -1, w: 1, e: 'lin' }, { t: te - 0.1, x: H.x + 10, g: H.g, z: H.z + 13, hu: 20, tu: 30, rot: 14, d: -1, e: 'out' }, { t: te, x: H.x, g: H.g, z: H.z, hu: 14, tu: 8, rot: 0, d: H.d, e: 'in' });
}
function salSlidePlan(F, a) {
  const u = a.actor, I = salUp(u, 1), n = I.length, bt = jgBeat(F, a, SAL_BT.salSlide), W = foeWild(F.living('hero'), n, F.rng), sl = {}, L = []; let T = 1.06 + bt[0]; const at = I.map((_, j) => (T += j ? bt[j] : 0)), end = T + 0.5;
  I.forEach((i, j) => { const h = W[j % W.length], H = salHome(u, i), s = at[j], g = sfkGy(a, h, 1), b = i === 0, x0 = u.x - 62; sl[i] = [Object.assign({ t: s - 0.86, hu: 40, tu: 18, rot: 0, e: 'out' }, H), Object.assign({}, H, { t: s - 0.62, hu: 66, tu: 52, rot: -6, d: -1, e: 'out' }), { t: s - 0.46, x: lerp(H.x, x0, 0.6), g: g * 0.4, z: H.z + 20, hu: 20, tu: 34, rot: 22, d: -1, e: 'out' }, { t: s - 0.34, x: x0, g: g * 0.7, z: 0, hu: 4, tu: 6, rot: -8, d: -1, e: 'in' }, { t: s, x: h.x + 25 * SAL_SC[i], g, z: 0, hu: 8, tu: 4, rot: 0, d: -1, e: 'lin' }, { t: s + 0.34, x: -70, g, z: 0, hu: 6, tu: 10, rot: 0, d: -1, e: 'lin' }]; salBack(u, sl[i], i, s + 0.36, end + 0.75 + j * 0.13, true); L.push(sfkB(a, s, h, { wt: b ? 10 : 7, str: (b ? 0.72 : 0.5) + (n === 1 ? 0.45 : 0), big: true, ranged: true, slS: i })); });
  sfkSet(F, a, [[0.2, 'idle', 0.1]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], sl }); a.slEnd = 0.5 + 0.75 + (n - 1) * 0.13 + 0.3;
}
function salSlapPlan(F, a) {
  const u = a.actor, I = salUp(u, 1), n = I.length, bt = jgBeat(F, a, SAL_BT.salSlap), W = foeWild(F.living('hero'), n, F.rng), sl = {}, L = []; let T = 1.5 + bt[0]; const at = I.map((_, j) => (T += j ? bt[j] : 0));
  I.forEach((i, j) => { const h = W[j % W.length], H = salHome(u, i), s = at[j], k = SAL_SC[i], g = sfkGy(a, h, 1), X = h.x + 37 * k + 4, b = i === 0; sl[i] = [Object.assign({ t: s - 1.36, hu: 44, tu: 16, rot: 0, e: 'out' }, H), { t: s - 1.18, x: H.x - 26, g: g * 0.2, z: 0, hu: 20, tu: 20, rot: -4, d: -1, e: 'in' }, { t: s - 0.52, x: X, g, z: 0, hu: 34, tu: 14, rot: 0, d: -1, w: 1, e: 'lin' }, { t: s - 0.4, x: X + 1, g, z: 9, hu: 40, tu: 40, rot: 10, d: 1, e: 'out' }, { t: s - 0.2, x: X + 2, g, z: 0, hu: -4, tu: 104, rot: -26, d: 1, e: 'out' }, { t: s - 0.07, x: X + 2, g, z: 0, hu: -8, tu: 114, rot: -30, d: 1, e: 'lin', shk: 1 }, { t: s, x: X, g, z: 0, hu: 46, tu: 6, rot: 13, d: 1, e: 'in' }, { t: s + 0.3, x: X, g, z: 0, hu: 60, tu: 12, rot: 6, d: 1, e: 'out' }]; salBack(u, sl[i], i, 0, Math.max(at[n - 1] + 1.0, s + 1.3) + j * 0.06, false); L.push(sfkB(a, s, h, { wt: b ? 10 : 7, str: (b ? 0.72 : 0.5) + (n === 1 ? 0.45 : 0), big: true, ranged: true, slT: i })); });
  for (const i of I) { const K = sl[i], z = K.length - 3; K[z].d = 1; K[z + 1].d = 1; K[z].x -= 52; } sfkSet(F, a, [[0.2, 'idle', 0.1]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], sl }); a.slEnd = 1.75;
}
// ball: [when, which seal has it]. The last one is whoever's nearest you
function salPassPlan(F, a) {
  const u = a.actor, I = salUp(u, 2), n = jgBeat(F, a, SAL_BT.salPass), g = sfkOne(a), B = [], end = I.includes(1) ? 1 : I.includes(2) ? 2 : I[0]; let t = 0.86, last = -1; for (let k = 0; k < n; k++) { const L = I.filter(i => i !== last && (k < n - 1 ? i !== end || I.length < 3 : true)), i = k === n - 1 ? end : L.length ? L[Math.floor(F.rng() * L.length)] : I[0]; if (i === last && I.length > 1) continue; B.push([t, i]); last = i; t += 0.44; }
  const T0 = B[B.length - 1][0] + 0.52, T = T0 + 0.24; sfkSet(F, a, [[0.2, 'idle', 0.1]], [sfkB(a, T, g, { wt: 11, str: 0.75 + 0.2 * I.length, big: true, ranged: true, slB: true })], { P: [[0, u.x, 0]], fl: [[0, 1]], ball: { B, T0, T, end } }); a.slEnd = 1.3;
}
const SAL_ON = [{ x: 15, z: 0, g: 2, d: -1 }, { x: -14, z: 0, g: 2, d: 1 }, { x: 5, z: 14, g: 3, d: -1 }, { x: -9, z: 25, g: 3.5, d: 1 }, { x: 0, z: 37, g: 4, d: -1 }];
function salPilePlan(F, a) {
  const u = a.actor, I = salUp(u, 5).slice().sort((p, q) => (p === 0) - (q === 0)), n = I.length, bt = jgBeat(F, a, SAL_BT.salPile), g = sfkOne(a), gy = sfkGy(a, g, 0), sl = {}, L = [], at = []; let T = 1.3; for (let j = 0; j < n; j++) { if (j) T += j === n - 1 ? bt[3] : bt[j - 1]; at.push(T); } const nap = T + 0.95;
  I.forEach((i, j) => { const s = at[j], H = salHome(u, i), Q = SAL_ON[Math.min(j, 4)], X = g.x + Q.x, big = j === n - 1, up = big ? 150 : 86; sl[i] = [Object.assign({ t: s - 1.0, hu: 40, tu: 18, rot: 0, e: 'out' }, H), Object.assign({}, H, { t: s - 0.7, z: H.z, hu: -6, tu: 6, rot: -10, d: -1, e: 'out' }), { t: s - 0.36, x: lerp(H.x, X, 0.52), g: gy * 0.6 + Q.g, z: up, hu: 34, tu: 40, rot: 20, d: -1, e: 'out' }, { t: s - 0.06, x: X, g: gy + Q.g, z: Q.z + 22, hu: 34, tu: 44, rot: 0, d: Q.d, e: 'in' }, { t: s, x: X, g: gy + Q.g, z: Q.z, hu: 6, tu: 4, rot: 0, d: Q.d, e: 'lin' }, { t: s + 0.1, x: X, g: gy + Q.g, z: Q.z + 5, hu: 26, tu: 24, rot: 0, d: Q.d, e: 'out' }, { t: s + 0.2, x: X, g: gy + Q.g, z: Q.z, hu: 12, tu: 8, rot: 0, d: Q.d, e: 'in' }, { t: T + 0.5, x: X, g: gy + Q.g, z: Q.z, hu: -4, tu: 2, rot: 0, d: Q.d, e: 'lin', zz: 1 }, { t: nap + (n - 1 - j) * 0.08, x: X, g: gy + Q.g, z: Q.z, hu: -4, tu: 2, rot: 0, d: Q.d, e: 'lin', zz: 1 }, { t: nap + 0.2 + (n - 1 - j) * 0.08, x: X + 24, g: gy + Q.g, z: 0, hu: 30, tu: 20, rot: -10, d: 1, e: 'in' }]; salBack(u, sl[i], i, 0, nap + 1.25 + (n - 1 - j) * 0.07, false); const K = sl[i], z = K.length - 3; K[z].d = 1; K[z + 1].d = 1; K[z].x -= 52; L.push(sfkB(a, s, g, { wt: big ? 14 : 7, str: big ? 1.0 : 0.38, big: true, ranged: true, slP: j, slL: big })); });
  sfkSet(F, a, [[0.2, 'idle', 0.1]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], sl, pile: { T, nap } }); a.slEnd = 0.95 + 1.25 + 0.5;
}
const salOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], SAL_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  salSnore: { name: 'Snore', who: 'seals', ranged: true, bare: true, delay: 0.5, blows: [], prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], K: [[0.2, 'idle', 0.1]], fl: [[0, 1]], snore: true }; jgLead(a, a.sf.K); }, lead: [], tail: [], end: 1.9 },
  salSlide: Object.assign({ name: 'Slide', who: 'seals', delay: 1.0, ranged: true, prep: salSlidePlan, lead: [], blows: salOne, tail: [[0.3, 'idle', 0.1]], end: 1.8 }, SAL_ROW),
  salSlap: Object.assign({ name: 'Slap', who: 'seals', delay: 1.0, ranged: true, prep: salSlapPlan, lead: [], blows: salOne, tail: [[0.3, 'idle', 0.1]], end: 1.8 }, SAL_ROW),
  salPass: { name: 'Pass It', who: 'seals', delay: 1.1, ranged: true, prep: salPassPlan, lead: [], blows: salOne, tail: [[0.3, 'idle', 0.1]], end: 1.3 },
  salPile: { name: 'Pile On', who: 'seals', delay: 1.1, ranged: true, prep: salPilePlan, lead: [], blows: salOne, tail: [[0.3, 'idle', 0.1]], end: 2.7 },
});
KITS.seals = { name: 'Seals', art: 'seals', hp: 1380, stats: { str: 60, mag: 36, def: 22, res: 20, spd: 28, eva: 0 }, stagger: 38, weak: ['storm'], resist: ['frost', 'water'], pickY: 34, wsNo: true, moves: ['salSnore', 'salSlide', 'salSlap', 'salPass', 'salPile'],
  ai: (F, u) => { const n = u.slAw || 0; if (!n) return sfkSay(u, 'salSnore'); if (n >= 5) return sfkSay(u, 'salPile'); return sfkPick(F, u, [['salSlide', 1], ['salSlap', 1], ['salPass', n >= 2 ? 0.8 : 0]]); } };
{
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) { const r = fh0.call(this, F, u, dmg, ...k), a = F.act; if (salIs(u) && dmg > 0 && !u.down && a && a.actor && a.actor.side === 'hero' && (u.slAw || 0) < SAL_N) { u.slAw = (u.slAw || 0) + 1; fightEmit(F, 'salWake', { unit: u, i: SAL_ORD[u.slAw - 1], n: u.slAw }); } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments), u = a.actor; if (salIs(u) && b.i >= a.blows.length - 1 && !a.slDone) { a.slDone = true; if (a.slEnd && isFinite(a.endT)) a.endT = Math.max(a.endT, b.L + a.slEnd); } return r; };
  // (they only lie down once they're back)
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor; if (salIs(u) && !u.down) { const was = u.slAw || 0; u.slAw = a.id === 'salPile' ? 0 : Math.max(0, was - 1); if (u.slAw < was) fightEmit(F, 'salNap', { unit: u, n: u.slAw }); } return ea0.apply(this, arguments); };
  sfkFights('seals', 'The Seals', { low: 0.5, x: 476 }); SFK_STAT.push((F, u, add) => { if (salIs(u)) add('salAwake', u.slAw || 0); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!salIs(t) || !(m.blows || []).length) return 0; const n = m.blows.length; return n > 1 ? -5 * Math.min(n, SAL_N - (t.slAw || 0)) : 3; });
  sfkGloss([{ id: 'salAwake', name: 'Awake', icon: 'salAwake', short: 'How many seals are awake. Every hit wakes one, and most of their attacks hit that many times.', full: "The seals start asleep, and while they are all asleep they only snore. Every hit wakes one. Their attacks have one hit for each seal awake. Pass It is a single hit that gets harder instead. One falls asleep again after each attack, and all of them after Pile On." }]);
}
