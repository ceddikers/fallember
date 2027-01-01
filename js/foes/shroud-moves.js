'use strict';
// THE SHROUDED MAN (plan 48): his moves, kit, rule, mind and test fights (data and engine only: tools/check.js loads this file in Node).
// Drawn in js/foes/shroud.js; effects and sounds in shroud-fx.js (on foot) and shroud2-fx.js (the change and after).
//
// HIS RULE, THE SWORD SHUTS. His sword stands open in five pieces (u.shrOpen). He has no place of his own in the turn order: everything the
// party does shuts some of it (an attack, an item or a Brace one piece, anything that costs Focus two, an ultimate or a pair move three).
// When the last one shuts he moves at once, and goes for whoever shut it (u.mem.go). Shut more than were open and one flies off at them
// first (shrAnswer). Then it falls open again. With the wing one piece stays shut. Staggering him opens all of it.
//
//   shrWalk    Passes By           over a pool of night to one of them and past, not looking. The cut is there when the last piece shuts (3.2)
//   shrReach   Long Reach          the sword opened across the stage through them, and back the same way (1.05, 1.98)
//   shrHand    Close the Hand      the five pieces in a ring round them, one for each finger he folds (1.5, 1.92, 2.34, 2.76, and the last
//                                  when he feels like it)
//   shrWhich   Which One           three of him, round one of you. They come through one at a time, and when the real one does (his eye shines) whoever is left comes too (one blow)
//   shrStar    Star in the Hand    a star pulled down into the steel hand, dragged along the ground, put through them (2.0)
//   shrDark    Between the Stars   night over everything; he is the stars that go out. Three cuts, any order (2.1, 3.0, 3.9)
//   shrAnswer  The Answer          (only as an answer) one piece leaves the sword (0.85)
//   shrWing    "Enough."           (once, at 60%) the sword breaks, and four of its pieces are the bones of a wing. No blow
//   shrNight   Night Falls         up, one beat, and its feathers hang all over the sky, points down. He lowers his hand (3 blows, any order)
//   shrTwice   Twice               the night sky stands up behind him in his shape. He cuts, and a moment later it does (light, heavy, light, heavy)
//   shrLow     Low Pass            a hand off the ground, through one of them and out of the stage, and back through the next
//   shrLast    The Last Star       (once, at 20%) "Look up." A piece falls on each of them; five cuts as he takes them back; then one, by both of him, and the sky breaks

const shrIs = u => !!u && u.kind === 'shroud', shrB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
const shrHome = t => [[t, 'shHop0', 0.2], [t + 0.2, 'shHopU', 0.2, 'lin'], [t + 0.36, 'shHopL', 0.16, 'out'], [t + 0.48, 'shHopL', 0], [t + 0.86, 'idle', 0.38]];
// one cut, landing at b.at: gathered by then, over the top, in them, through them, spent (pre: the poses, shroud.js CUTS). g how long it is gathered
const shrCutK = (pre, o = {}) => { const g = o.g == null ? 0.2 : o.g, m = o.in || 0.26, b = o.b || ''; return [[-0.15 - g, pre + 'G' + b, m], [-0.15, pre + 'G' + b, 0], [-0.065, pre + 'T' + b, 0.085, 'in'], [0, pre + 'K' + b, 0.065, 'lin'], [0.085, pre + 'F' + b, 0.085, 'out'], [0.2, pre + 'F' + b, 0], [0.42, pre + 'E' + b, 0.22]]; };
const SHR_WING_SONG = 4.6;          // (into "Enough.": his second song starts as the wing opens. Nothing plays before that: js/music.js)
const SHR_CLK = [-0.6, -0.46, -0.32, -0.18, 0];          // the five pieces shutting
Object.assign(MOVES, {
  shrWalk: {
    name: 'Passes By', who: 'shroud', reach: 62, delay: 1.2,
    lead: [[0.3, 'shGlC', 0.28, 'out'], [0.44, 'shGlC', 0], [0.76, 'shGlS', 0.3, 'out'], [1, 'shGl', 0.24], [1.52, 'shGlN', 0.5, 'lin'], [1.72, 'shPsG', 0.2, 'out'], [1.92, 'shPsG', 0], [1.99, 'shPsT', 0.07, 'in'], [2.03, 'shPsK', 0.04, 'lin'], [2.12, 'shPsF', 0.09, 'out'], [2.3, 'shPsF', 0], [2.36, 'shPsE', 0.06], [2.58, 'shPs1k', 0.2]],
    blows: [shrB(3.2, SHR_CLK.map((d, i) => [d, 'shPs' + (i + 2) + 'k', i === 4 ? 0.07 : 0.05, 'in']), { wt: 12, str: 1.0, big: true, past: true })],
    tail: [[0.5, 'shPs6k', 0], [0.64, 'shPsJ', 0.14], [0.86, 'shPsU', 0.22, 'out'], [1.02, 'shPsV', 0.16, 'lin'], [1.2, 'shHopL', 0.18, 'in'], [1.6, 'idle', 0.4]], end: 1.35,
  },
  shrReach: {
    name: 'Long Reach', who: 'shroud', ranged: true, delay: 1,
    lead: [[0.4, 'shRcW', 0.38, 'out'], [0.72, 'shRcW', 0], [0.8, 'shRcT', 0.08, 'in'], [0.87, 'shRc', 0.07, 'lin'], [0.88, 'shRcO', 0.01]],
    blows: [shrB(1.05, [[0.2, 'shRcO', 0]], { wt: 7, str: 0.6, reach: 0 }), shrB(1.98, [[-0.4, 'shRcO', 0], [-0.1, 'shRcS', 0.28], [0.07, 'shRcP', 0.15, 'in']], { wt: 10, str: 0.75, reach: 1 })],
    tail: [[0.24, 'shRcP', 0], [0.26, 'shRcE', 0.02], [0.6, 'shRcE', 0], [1.05, 'idle', 0.45]], end: 0.95,
  },
  shrHand: {
    name: 'Close the Hand', who: 'shroud', ranged: true, delay: 1.3, plan: (F, a) => shrHandPlan(F, a),
    lead: [[0.4, 'shHdW', 0.38], [0.62, 'shHdW', 0], [0.64, 'shHdO', 0.02], [1.3, 'shHdO', 0]],
    blows: [0, 1, 2, 3, 4].map(i => shrB(1.5 + i * 0.42, [[-0.14, i ? 'shHd' + i : 'shHdO', 0], [0, 'shHd' + (i + 1), i === 4 ? 0.1 : 0.13, 'in']], { wt: i === 4 ? 9 : 3, str: i === 4 ? 0.75 : 0.3, big: i === 4, finger: i })),
    tail: [[0.42, 'shHd5', 0], [0.66, 'shHdB', 0.22], [0.92, 'shHdB', 0], [0.94, 'shHdG', 0.02], [1.4, 'idle', 0.46]], end: 1.3,
  },
  shrWhich: {
    name: 'Which One', who: 'shroud', reach: 62, delay: 1.2, plan: (F, a) => shrWhichPlan(F, a),
    lead: [], blows: [shrB(3, [], { wt: 11, str: 0.95, big: true, body: true, which: true })], tail: [], end: 1.5,
  },
  shrStar: {
    name: 'Star in the Hand', who: 'shroud', reach: 33, delay: 1.5,
    lead: [[0.45, 'shStU', 0.44], [0.98, 'shStU', 0], [1.1, 'shStC', 0.12, 'out'], [1.46, 'shStL', 0.34], [1.62, 'shStL', 0], [1.96, 'shStR', 0.34, 'in']],
    blows: [shrB(2.06, [[0, 'shSt', 0.1, 'lin'], [0.08, 'shSt', 0], [0.15, 'shStP', 0.07, 'in']], { wt: 15, str: 0.7, mag: 0.8, big: true, body: true, star: true, gust: true })],
    tail: [[0.15, 'shStP', 0], [0.4, 'shStH', 0.25], [0.7, 'shStH', 0], [1, 'shStD', 0.3], ...shrHome(1.2)], end: 1.85,
  },
  shrDark: {
    name: 'Between the Stars', who: 'shroud', reach: 62, spread: 'row', mix: true, walks: true, delay: 1.5, signature: true, plan: (F, a) => shrTrim(F, a),
    lead: [[0.4, 'shDkC', 0.4], [0.6, 'shDkC', 0], [0.86, 'shDkO', 0.22, 'out'], [1.3, 'shDkO', 0]],
    blows: [0, 1, 2].map(i => shrB(2.2 + i * 0.95, [[-0.46, 'shDkA', i ? 0.2 : 0.46], [-0.2, 'shDk' + 'DUD'[i] + 'G', 0.24], [-0.11, 'shDk' + 'DUD'[i] + 'X', 0.09], ...shrCutK('shDk' + 'DUD'[i]).slice(2, 6)], { wt: 7, str: 0.8, body: true, dark: i })),
    tail: [[0.7, 'shDkH', 0.5], [1.1, 'shDkO', 0.38], [1.5, 'shDkR', 0.36], [1.95, 'idle', 0.42]], end: 1.8,
  },
  shrAnswer: {
    name: 'The Answer', who: 'shroud', ranged: true, delay: 0.5, aimAt: (F, u) => F.units.find(h => h.id === u.mem.answer && h.side === 'hero' && !h.down),
    lead: [[0.2, 'shAnL', 0.16], [0.46, 'shAnW', 0.22], [0.62, 'shAn', 0.1, 'in'], [0.64, 'shAnO', 0.02]],
    blows: [shrB(0.85, [[0, 'shAnO', 0]], { wt: 5, str: 0.6, answer: true })], tail: [[0.42, 'shAnO', 0], [0.44, 'shAn', 0.02], [0.9, 'idle', 0.44]], end: 0.85,
  },
  // ---------------------------------------------------------------- the change, and after it
  shrWing: {
    name: '"Enough."', who: 'shroud', ranged: true, delay: 0.6, shrTurn: true,
    lead: [[0.5, 'chUp', 0.46], [0.9, 'chUp', 0], [0.92, 'chOff', 0.02], [1.3, 'chOff', 0], [1.9, 'chStd', 0.5], [2.75, 'chStd', 0], [2.83, 'chIn1', 0.08, 'out'], [3.03, 'chStd2', 0.18], [3.11, 'chIn2', 0.08, 'out'], [3.31, 'chStd2', 0.18], [3.39, 'chIn1', 0.08, 'out'], [3.59, 'chStd2', 0.18], [3.67, 'chIn2', 0.08, 'out'], [4.1, 'chLow', 0.42], [4.6, 'chLow', 0], [4.86, 'chOp', 0.24, 'in'], [5.1, 'chOpF', 0.24, 'out'], [6.2, 'chHold', 0.6], [6.7, 'chHold', 0], [7.3, 'chIdle', 0.6]],
    blows: [], tail: [], end: 7.3,
  },
  shrNight: {
    name: 'Night Falls', who: 'shroud', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, plan: (F, a) => shrTrim(F, a),
    lead: [[0.34, 'ngC', 0.32], [0.46, 'ngC', 0], [0.78, 'ngU', 0.3, 'out'], [1.16, 'ngB', 0.36], [1.34, 'ngB2', 0.16, 'in'], [1.75, 'ngP', 0.4], [2.2, 'ngP', 0]],
    blows: [0, 1, 2].map(i => shrB(2.55 + i * 0.72, [[-0.3, 'ngP', i ? 0.28 : 0], [-0.14, 'ngF', 0.14, 'in'], [0.1, 'ngF', 0]], { wt: 8, str: 0.45, mag: 0.4, fall: i })),
    tail: [[0.5, 'ngR', 0.36], [0.95, 'ngD', 0.4, 'in'], [1.4, 'idle', 0.44]], end: 1.4,
  },
  shrTwice: {
    name: 'Twice', who: 'shroud', reach: 62, walks: true, delay: 1.5, signature: true, plan: (F, a) => shrTwicePlan(F, a),
    lead: [[0.4, 'twS', 0.38], [1, 'twS', 0], [1.25, 'twO', 0.22, 'out'], [1.6, 'twO', 0]],
    blows: [
      shrB(2.3, [[-0.46, 'twG', 0.24], ...shrCutK('twD', { g: 0.06, in: 0.24 })], { wt: 4, str: 0.4, body: true }), shrB(3.1, [[0, 'twDE', 0]], { wt: 14, str: 0.95, big: true, giant: true }),
      shrB(4.1, [[-0.46, 'twG', 0.4], ...shrCutK('twU', { g: 0.06, in: 0.24 })], { wt: 4, str: 0.4, body: true }), shrB(4.9, [[0, 'twUE', 0]], { wt: 14, str: 0.95, big: true, giant: true })],
    tail: [[0.5, 'twUE', 0], ...shrHome(0.8)], end: 1.5,
  },
  shrLow: {
    name: 'Low Pass', who: 'shroud', reach: 0, spread: 'row', mix: true, walks: true, delay: 1.3, pass: true, plan: (F, a) => shrLowPlan(F, a),
    lead: [[0.5, 'loC', 0.48], [0.78, 'loC', 0], [0.96, 'loA', 0.16, 'in']],
    blows: [0, 1, 2].map(i => shrB(1.4 + i * 1.05, [...(i ? [[-0.4, 'loA' + (i % 2 ? 'b' : ''), 0.16]] : []), [-0.09, 'loA' + (i % 2 ? 'b' : ''), 0], [0.03, 'loB' + (i % 2 ? 'b' : ''), 0.1, 'in'], [0.24, 'loE' + (i % 2 ? 'b' : ''), 0.2, 'out']], { wt: 9, str: 0.85, body: true, pass: i })),
    tail: [[0.6, 'loT', 0.3], [1.2, 'loH', 0.5], [1.62, 'ngD', 0.36, 'in'], [2, 'idle', 0.38]], end: 2,
  },
  shrLast: {
    name: 'The Last Star', who: 'shroud', ranged: true, spread: 'row', mix: true, delay: 2, ult: true, signature: true, walks: true, plan: (F, a) => shrLastPlan(F, a),
    lead: [], blows: [...[0, 1, 2].map(i => shrB(3 + 0.65 * i, [], { wt: 8, str: 0.24, mag: 0.3, star: true })), ...[0, 1, 2, 3, 4].map(i => shrB(5.5 + 0.66 * i, [], { wt: 6, str: 0.17, body: true, five: i + 1 })), ...[0, 1, 2].flatMap(g => [0, 1, 2].map(i => shrB(10 + g + 0.001 * i, [], { wt: 11, str: 0.1, mag: 0.04, big: true, crash: i + 1, grp: g + 1 }))), ...[0, 1, 2].map(i => shrB(14 + 0.001 * i, [], { wt: 18, str: 0.6, mag: 0.25, big: true, crash: i + 1, grp: 4 }))],
    tail: [], end: 2.7,
  },
});
// Low Pass: in from the side he went out at, so the way home depends on how many there were
function shrLowPlan(F, a) { shrTrim(F, a); if (a.blows.length % 2 === 0) a.move = Object.assign({}, a.move, { tail: [[0.6, 'loE', 0.3], ...a.move.tail.slice(1)] }); }
function shrTwicePlan(F, a) { const hs = F.living('hero'), o = hs.filter(h => h !== a.target), z = o.length ? o[Math.floor(F.aimRng() * o.length)] : a.target; a.blows.forEach((b, i) => { b.tgt = i < 2 ? a.target : z; }); a.multi = false; }
// The Last Star (his road and all that is seen of it: shroud-last.js). When each of the five cuts lands after the first, who it is for, and his keys
const SHR_L5 = [0, 0.66, 1.32, 1.98, 2.78], SHR_CLQ = [-0.4, -0.31, -0.22, -0.13, 0], SHR_LG = [1.35, 2.05, 2.75];          // (SHR_CLQ: the sword shutting after the last cut, quicker than in Passes By)
function shrLastPlan(F, a) {
  const t0 = a.t0, R = [...new Set(a.blows.map(b => b.tgt).filter(Boolean))].slice(0, F.living('hero').length), n = R.length, S = a.blows.slice(0, n), P = a.blows.slice(3, 8), W = [0, 1, 2].map(g => a.blows.slice(8 + 3 * g, 8 + 3 * g + n)), E = a.blows.slice(17, 17 + n), o = R.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  S.forEach((b, i) => { b.tgt = R[i]; b.L = t0 + 3 + 0.65 * i; }); const f = t0 + 3.5 + 0.65 * n;
  P.forEach((b, j) => { let k = j < n ? o[j] : Math.floor(F.rng() * n); if (n > 1 && j >= n && R[k] === P[j - 1].tgt) k = (k + 1) % n; b.tgt = R[k]; b.L = f + SHR_L5[j]; if (n < 3) b.def = Object.assign({}, b.def, { str: b.def.str * n / 3 }); });          // (five cuts whoever is left: lighter ones for fewer of them)
  const L = P.map(b => b.L), up = L[4] + 0.52, G = SHR_LG.map(d => up + d), dive = G[2] + 1.95, land = dive + 0.2, N = land + 0.61; W.forEach((w, g) => w.forEach((b, i) => { b.tgt = R[i]; b.L = G[g] + 0.001 * i; })); E.forEach((b, i) => { b.tgt = R[i]; b.L = N + 0.001 * i; });
  a.blows = [...S, ...P, ...W.flat(), ...E]; a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt; a.shrN = n; a.shrE = N;
  a.shrS = { n, B: P, L, pc: [0, 1, 2, 3, 4].map(j => (j < n ? o[j] : j)), up, rise: up + 0.3, G, ab: G[2] + 0.85, dive, land, N };          // (G: the giant's three; ab: it goes into the sword)
  a.callKeys = shrLastKeys(a);
}
function shrLastKeys(a) {
  const t = a.t0, { L, up, G, dive, land, N } = a.shrS, K = [[t + 0.5, 'lsC', 0.48], [t + 0.9, 'lsU', 0.38, 'out'], [t + 1.5, 'lsU', 0], [t + 1.9, 'lsN', 0.4], [L[0] - 0.4, 'lsN', 0]];
  L.forEach((l, j) => {
    const p = 'lq' + j; if (j === 4) K.push([l - 0.3, 'lq3E', 0.2], [l - 0.14, p + 'G', 0.16]); else K.push([l - 0.38, p + 'G', 0.02], [l - 0.1, p + 'G', 0]);
    K.push([l - 0.05, p + 'T', 0.05, 'in'], [l, p + 'K', 0.05, 'lin'], [l + 0.08, p + 'F', 0.08, 'out']); if (j < 4) K.push([l + 0.22, p + 'F', 0]);
  });
  K.push([L[4] + 0.2, 'lqS', 0.12], [L[4] + 0.34, 'lqS', 0], [up, 'lqC', 0.16, 'out'], [up + 0.16, 'lqC', 0], [up + 0.2, 'lqC5', 0.04], [up + 0.5, 'lqC5', 0]);
  G.forEach((g, j) => K.push([g - 0.28, 'lg' + j + 'G', j ? 0.22 : 0.4], [g - 0.14, 'lg' + j + 'G', 0], [g - 0.06, 'lg' + j + 'T', 0.08, 'in'], [g, 'lg' + j + 'K', 0.06, 'lin'], [g + 0.085, 'lg' + j + 'F', 0.085, 'out'], [g + 0.2, 'lg' + j + 'F', 0]));
  K.push([G[2] + 0.5, 'lgV', 0.3], [G[2] + 0.82, 'lgS', 0.22], [dive - 0.42, 'lgS', 0], [dive - 0.08, 'lgSh', 0.34], [dive, 'lgSh', 0], [dive + 0.09, 'lqD', 0.09, 'in'], [land, 'lqL', 0.11, 'lin'], [land + 0.12, 'lqL', 0]);
  K.push([N - 0.45, 'lqk0', 0.05], ...SHR_CLQ.map((d, i) => [N + d, 'lqk' + (i + 1), i === 4 ? 0.07 : 0.05, 'in']), [N + 1.2, 'lqk5', 0], [N + 1.42, 'lqJ', 0.2], [N + 1.7, 'lqW', 0.24, 'out'], [N + 2.2, 'lqW2', 0.4], [N + 2.6, 'idle', 0.4]); return K;
}
// one press for a cut that lands on all of them (b.def.grp: which cut)
function shrGroup(F, a, b) {
  const nb = a.blows[a.bi]; if (a.done || !nb || !nb.def.crash) return;
  if (b.def.grp !== nb.def.grp) { const G = a.blows.slice(a.bi).filter(q => q.def.grp === nb.def.grp), L = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)); if (!L.length) return; a.blows.splice(a.bi, G.length, ...G.slice(0, L.length)); for (let i = 0; i < Math.min(G.length, L.length); i++) a.blows[a.bi + i].tgt = L[i]; a.blows.forEach((q, i) => { q.i = i; }); }
  else if (!nb.grade) { const no = fxHelpless(nb.tgt); nb.pressT = no ? null : b.pressT; nb.d = b.d; nb.key = no ? null : b.key; nb.grade = no ? 'miss' : b.grade; }
  a.target = nb.tgt;
}
function shrTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
// the last finger: four are down, and he waits
function shrHandPlan(F, a) { for (const b of a.blows) if (!b.tgt) b.tgt = a.target; const b = a.blows[4]; b.L += 0.2 + 0.5 * F.rng(); }
// Which One. a.shrW: { real: which of the three is him (0 comes first, 2 last), slot: when each would come, hit: when each does (whoever is left when
// he goes, goes with him), st: where each stands round them (0 before them, 1 and 2 behind), way: how each one cuts }
const SHR_WT = [2.4, 3, 3.6], SHR_WA = [0.12, 2.8, -2.05], SHR_WR = [106, 32];
function shrWhichKeys(L, t0, way, me) {
  const p = 'shW' + way; return [[t0 + 0.35, 'shWcS', 0.34], [t0 + 0.55, 'shWcS', 0], [t0 + 0.72, 'shWcO', 0.16, 'out'], [t0 + 0.95, 'shWcR', 0.2], [t0 + 1.4, 'shWcR', 0], [t0 + 1.66, 'shWcI', 0.26], [t0 + 1.92, p + 'W', 0.26], ...(me ? [[L - 0.46, p + 'W', 0], [L - 0.38, p + 'G', 0.08]] : []), [L - 0.15, p + (me ? 'G' : 'W'), 0], [L - 0.065, p + 'T', 0.085, 'in'], [L, p + 'K', 0.065, 'lin'],
    [L + 0.085, p + 'F', 0.085, 'out'], [L + 0.3, p + 'F', 0], [L + 0.52, p + 'E', 0.22], [L + 0.66, 'shWcJ', 0.14], [L + 0.88, 'shWcU', 0.22, 'out'], [L + 1.04, 'shWcV', 0.16, 'lin'], [L + 1.2, 'shHopL', 0.16, 'in'], [L + 1.6, 'idle', 0.4]];
}
function shrWhichPlan(F, a) {
  const real = Math.floor(F.rng() * 3), k = Math.floor(F.rng() * 6), b = a.blows[0]; if (!b.tgt) b.tgt = a.target; const slot = SHR_WT.map(s => a.t0 + s), hit = slot.map((L, i) => Math.min(L, slot[real])), st = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]][k], way = st.map(s => (s === 0 ? 'c' : 'u'));
  a.shrW = { real, slot, hit, st, way }; b.L = slot[real]; a.callKeys = shrWhichKeys(b.L, a.t0, way[real], true);
}
// figure i of the three at T (the clock he is drawn on): { x, y the ground under it, flip facing left }. Out of him, round them, held; straight
// through them; and (the real one) back over them to his place
function shrWhichAt(a, i, T) {
  const W = a.shrW, w = a.target, h = a.actor, s = T - a.t0, L = W.hit[i], sd = h.x > w.x ? 1 : -1, D = L - 0.15;
  const ring = q => { const u = clamp((q - a.t0 - 0.74) / 0.95, 0, 1), th = SHR_WA[W.st[i]] - 3.4 * Math.pow(1 - u, 2.2) + 0.1 * Math.max(0, q - a.t0 - 1.69), o = smooth(clamp((q - a.t0 - 0.72) / 0.42, 0, 1)); return { x: lerp(h.x, w.x + sd * Math.cos(th) * SHR_WR[0], o), y: lerp(h.y, w.y + Math.sin(th) * SHR_WR[1], o) }; };
  if (T <= D) { const P = ring(T); P.flip = s < 0.9 ? sd > 0 : P.x > w.x; return P; }
  const Q = ring(D), dx = Q.x - w.x, dy = Q.y - w.y, l = Math.hypot(dx, dy) || 1, n = Math.min(0.9, 36 / l), m = lerp(1, n, 0.4), z = -84 / l, k = T - L, f = k < -0.065 ? lerp(1, m, (k + 0.15) / 0.085) : k < 0 ? lerp(m, n, (k + 0.065) / 0.065) : k < 0.1 ? lerp(n, z, k / 0.1) : z * (1 + 0.26 * easeOut(clamp((k - 0.1) / 0.4, 0, 1))), P = { x: w.x + dx * f, y: w.y + dy * f, flip: Q.x > w.x };
  if (k > 0.66) { const g = smooth(clamp((k - 0.68) / 0.5, 0, 1)); P.x = lerp(P.x, h.x, g); P.y = lerp(P.y, h.y, g); P.flip = sd > 0; } return P;
}

// ---------------------------------------------------------------- his mind
function shrAi(F, u) {
  const m = u.mem, go = id => { m.last2 = m.last; m.last = id; return id; };
  if (m.answer != null) { if (F.living('hero').some(h => h.id === m.answer)) return 'shrAnswer'; m.answer = null; }
  if (!u.shrWing && u.hp <= u.hpMax * 0.6) return 'shrWing';
  if (u.shrWing) {
    if (!m.lastStar && u.hp <= u.hpMax * 0.2) { m.lastStar = true; return go('shrLast'); } m.w = (m.w || 0) + 1; if (m.w === 1) return go('shrTwice'); if (m.w === 2) return go('shrLow'); if (m.w === 3) return go('shrNight');
    const ids = ['shrTwice', 'shrLow', 'shrNight', 'shrHand', 'shrStar', 'shrDark'].filter(q => q !== m.last && q !== m.last2); return go(ids[Math.floor(F.rng() * ids.length)]);
  }
  m.n = (m.n || 0) + 1; if (m.n === 1) return go('shrReach'); if (m.n === 2) return go('shrWalk');
  const ids = ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrDark'].filter(q => q !== m.last && q !== m.last2); return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.shroud = { name: 'The Shrouded Man', art: 'shroud', bossy: true, hp: 36000, stats: { str: 172, mag: 145, def: 20, res: 20, spd: 49, eva: 0 }, stagger: 70, weak: [], resist: [],
  moves: ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrDark', 'shrAnswer', 'shrWing', 'shrNight', 'shrTwice', 'shrLow', 'shrLast'], ai: shrAi };
FIGHTS.shroud = { name: 'The Shrouded Man', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'shroud', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.shroudAct = withParty(FIGHTS.shroud, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the sword shuts: in the engine (wrapped, not edited)
// how many pieces an action shuts, and how many stand open after he has moved
const shrPieces = m => (!m ? 0 : m.ult || m.pair ? 3 : (m.cost || 0) > 0 ? 2 : 1);
const shrFull = (F, u) => Math.max(2, [2, 2, 4, 5][Math.min(3, F.living('hero').length)] - (u.shrWing ? 1 : 0)) + (u.slow > 0 ? 1 : 0);
const shrGo = (F, u) => F.units.find(h => h.side === 'hero' && !h.down && h.id === u.mem.go && h.kind === u.mem.goK);
for (const id of ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrTwice']) MOVES[id].aimAt = shrGo;
function shrReset(F, u, how) { const was = u.shrOpen; u.shrOpen = shrFull(F, u); u.mem.due = false; u.mem.answer = null; if (was !== u.shrOpen) fightEmit(F, 'shrOpen', { unit: u, from: was || 0, n: u.shrOpen, how }); }
// when his turn will come if each of them only attacks from here on: right behind the one who shuts the last piece
function shrSlot(F, u) {
  const L = F.living('hero').map(h => ({ h, t: Math.max(h.next, F.now), q: h.haste || 0, s: h.slow || 0 })); if (!L.length) return F.now; let t = F.now;
  for (let i = 0; i < u.shrOpen; i++) { let b = L[0]; for (const x of L) if (x.t < b.t - 1e-9) b = x; t = b.t; let k = 1; if (b.q > 0) { k = TEMPO.haste; b.q--; } else if (b.s > 0) { k = TEMPO.slow; b.s--; } b.t += 100 / b.h.spd * k; } return t + 0.0004;
}
function shrSync(F) {
  for (const u of F.living('enemy')) { if (!shrIs(u)) continue;
    if (u.broken) { if (!u.mem.bk) { u.mem.bk = true; shrReset(F, u, 'break'); u.next = F.now + 100 / u.spd; } continue; } u.mem.bk = false;
    if (u.shrOpen == null) shrReset(F, u, 'start'); if (u.mem.due) u.next = F.now; else u.next = shrSlot(F, u); }
}
{
  const fn0 = fightNextTurn;
  fightNextTurn = function (F) { shrSync(F); const r = fn0(F), u = F.turn; if (shrIs(u) && !F.over && !F.act && !u.down) shrReset(F, u, 'lost'); return r; };          // (a turn he loses, asleep or frozen: the sword falls open)
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (shrIs(a.actor) && !a.done) shrGroup(F, a, b); return r; };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F); if (!u || F.over) return r;
    if (shrIs(u) && !u.down) {
      if (a.id === 'shrWing') u.shrWing = true; if (a.id === 'shrAnswer') u.mem.answer = null; else shrReset(F, u, 'turn');
    } else if (u.side === 'hero' && !a.free) {
      for (const s of F.living('enemy')) { if (!shrIs(s) || s.broken || s.mem.due) continue; if (s.shrOpen == null) shrReset(F, s, 'start');
        if (!s.shrWing && s.hp <= s.hpMax * 0.6) { const was = s.shrOpen; s.shrOpen = 0; s.mem.due = true; s.mem.answer = null; fightEmit(F, 'shrShut', { unit: s, by: null, from: was, n: 0 }); continue; }          // (enough)
        const was = s.shrOpen, pw = s.pushed || 0, back = pw > (s.mem.pw || 0) + 1e-9 ? 1 : 0; s.mem.pw = pw; const n = Math.max(0, shrPieces(a.move) - back); if (!n) continue;          // (a blow that pushes his turn back holds a piece open)
        s.shrOpen = Math.max(0, was - n); const shut = s.shrOpen <= 0; fightEmit(F, 'shrShut', { unit: s, by: u, from: was, n: s.shrOpen, over: n - was });
        if (shut) { s.mem.due = true; s.mem.go = u.down ? null : u.id; s.mem.goK = u.kind; s.mem.answer = n > was && !u.down ? u.id : null; } }
    }
    shrSync(F); return r;
  };
  // the turn strip: where he comes if the move being picked (or under way) shuts more than one piece, and how far apart his turns are after
  const mk0 = makeFight;
  makeFight = function () {
    const F = mk0.apply(this, arguments), f0 = F.forecast; if (!F.units.some(shrIs)) return F;
    F.forecast = function (n, delay, free, push, tempo) {
      const K = F.living('enemy').filter(u => shrIs(u) && u.shrOpen != null && !u.broken).map(u => [u, u.next, u.spd, u.shrOpen]), m = F.act && F.act.actor.side === 'hero' ? F.act.move : delay !== undefined && typeof Menu !== 'undefined' ? Menu.previewMove() : null, hs = F.living('hero').reduce((q, h) => q + h.spd, 0) || 1;
      const A = F.act && shrIs(F.act.actor) ? F.act : null, af = A && A.free, bk = u => (push && push.some(q => q[0] === u)) || (F.act && (u.pushed || 0) > (u.mem.pw || 0) + 1e-9) ? 1 : 0;
      for (const [u] of K) { if (A && A.actor === u) { A.free = true; if (A.id === 'shrAnswer') u.next = F.now; else { u.shrOpen = shrFull(F, u); u.next = shrSlot(F, u); } } else if (!u.mem.due && F.turn && F.turn.side === 'hero' && m) { u.shrOpen = Math.max(1, u.shrOpen - shrPieces(m) + bk(u) + 1); u.next = shrSlot(F, u); } u.spd = hs / shrFull(F, u); }
      try { return f0(n, delay, free, push && push.filter(q => !shrIs(q[0])), tempo); } finally { if (A) A.free = af; for (const [u, x, p, o] of K) { u.next = x; u.spd = p; u.shrOpen = o; } }
    }; return F;
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const ok = sw0.apply(this, arguments); if (ok) shrSync(F); return ok; };
}

// ---------------------------------------------------------------- his icon and words (main.js unitStatuses asks shrStatuses)
function shrStatuses(F, u, add) { if (shrIs(u) && !u.down && u.shrOpen != null) add('shrOpen', u.shrOpen); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'shrOpen', name: 'Open Sword', icon: 'shrOpen', short: 'Pieces of his sword still open. Attacks and items shut 1, skills 2, ultimates and pair moves 3. When none are open he attacks whoever shut the last one.',
    full: 'The Shrouded Man does not take turns like everyone else. His sword is open in five pieces, or fewer when he is at 60% HP or less or fewer than three fighters are standing. The party\'s actions shut them: an attack, an item or a Brace shuts 1, a skill that costs Focus shuts 2, an ultimate or a pair move shuts 3. When the last piece shuts, he moves right away and attacks whoever shut it. If an action shuts more than were open, a piece flies at that fighter first. Then the sword opens again. A move that pushes turns back shuts one piece fewer. Slowing him opens one more. Filling his stagger bar opens the whole sword.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks shrAuto): what each piece shut is worth, and
// who shuts the last one: not the one who is nearly down, and not with more pieces than are open
function shrAuto(F, u, id, m, t) {
  const s = F.living('enemy').find(shrIs); if (!s || s.broken || s.shrOpen == null) return 0; const n = shrPieces(m), B = autoBasic(F, u, s), over = n - s.shrOpen, hp = u.hp / u.hpMax; let v = -0.12 * B * Math.min(n, s.shrOpen);
  if (over >= 0) { v -= B * (hp < 0.35 ? 1.6 : hp < 0.6 ? 0.5 : 0.1); if (over > 0) v -= 0.45 * B; if (id === (KITS[u.kind].brace || 'brace')) v += B * (hp < 0.6 ? 0.9 : 0.3); } return v;
}
