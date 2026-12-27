'use strict';
// THE SHROUDED MAN, AND THE NIGHT (The Last, round 2; docs/plan/88-arena-salt-glass-last.md 6.2): moves, rule and mind (data and engine only). Body: ar-shroud.js, the giant and the first half: ar-shroud-fx.js, the second half: ar-shroud-up.js,
// THE FALL: ar-shroud-big.js, tells, shapes and sounds: ar-shroud-hooks.js, portrait: ar-shroud-face.js. The place: js/fields-arena-night.js. Names start with nig. His everyday self (js/foes/shroud*.js) isn't changed by any of this.
//
// THE RULE: THE SWORD SHUTS (the same as his). He has no turn of his own. What the party does shuts the open pieces of his sword (u.shrOpen): an attack one, a skill two, an ultimate or a pair move three (shrPieces).
//  - When the last one shuts he goes for whoever shut it (u.mem.go). With two or three of you standing, one of his moves runs straight into a second one, and only then does the sword fall open again.
//  - The very first time he only cuts the ridge in half right next to them (nigFirst).
//  - In the second half every piece that shuts goes into the giant's sword as well (u.nigBig of nigMax: 10, 7 or 4). When that's full, the giant cuts all of you (nigCut). If both are full he goes first, and the giant waits for one more of your turns.
//  - Get the giant's cut clean, all of you, and the night goes out of both swords: he's open (arOpen).
//  - A push does nothing to him, and a stagger opens two pieces again at most.
//
//   nigFirst   Next to You       the first time. It hits nobody
//   nigLate    Late Arrival      his arm stops, and the sword goes on without it NIG_LATE later. Twice
//   nigSteps   Five Steps        up the pieces like stairs, and they catch up with his hand on the way down
//   nigHands   Change Hands      it starts from one side and finishes from the other. Twice
//   nigLadle   The Ladle         the pieces join some stars together, and it tips
//   nigRally   Back and Forth    (second half) a star, knocked at one of you by him and by the giant in turn, for as long as you block it clean
//   nigCut     The Night Cuts    (second half) the giant's turn
//   nigUp      GOING UP          the half
//   nigFall    THE FALL          the big move
//   his old ones: shrWalk shrReach shrHand shrWhich shrStar shrDark, and shrNight shrLow with the wing (js/foes/shroud-moves.js)
//
// a.sf.st says what the pictures need to know: { id, T: when they hit, who, .. }, on the attack's own clock (arS) · u.nigP: 0 the ridge, 1 the piece of it over the clouds, 2 falling, 3 the crater
// NIG_RALLY = false takes Back and Forth out of the fight
const NIG_RALLY = true;
const NIG_X = 452, NIG_MAX = [4, 4, 7, 10], NIG_LATE = 0.42;
const NIG_BT = {
  nigLate: [[1.5, 2.4], [1.5, 2.75], [1.85, 2.75]], nigSteps: [2.5, 2.9], nigHands: [[1.3, 1.9], [1.3, 2.25], [1.65, 2.25]], nigLadle: [2.7, 3.1],
  nigRally: [[1.6, 2.55, 3.4, 4.15, 4.85], [1.6, 2.75, 3.6, 4.35, 5.05]], nigCut: [3.2, 3.6], nigUp: [[3.2, 3.9, 4.6], [3.2, 4.0, 4.6]],
  nigFall: [[5.2, 6.3, 7.3], [5.2, 6.1, 7.3], [5.2, 6.45, 7.35]],
};
// GOING UP. brk: the sword breaks, in: four of the pieces go into his back, open: the wing, dig: it's in the ridge up to his shoulder, tear: the ground comes out, cloud: into it, top: out of the top of it, end
const NIG_HALF = { brk: 0.5, in: [0.74, 0.9, 1.06, 1.22], open: 1.36, dig: 1.86, tear: 2.5, cloud: 5.0, top: 6.3, end: 8.3 };
// THE FALL. stall: the wing won't beat, tip: the ground tips, go: it's falling, out: the pieces come out of his back and onto the sword again, wind: he winds the night round all five, long: from here the night trails off the top, note: the ground's coming, last: you land, end: from there on
const NIG_ULT = { stall: 0.7, tip: 1.6, go: 2.5, out: [2.9, 3.12, 3.34, 3.56], wind: 3.8, long: 8.0, note: 9.5, last: 11.4, end: 5.2 };
const nigIs = u => !!u && u.kind === 'arShroud', nigOf = F => F && F.units.find(nigIs), nigMax = F => NIG_MAX[Math.min(3, F.living('hero').length)], nigOn = u => !!u.arHalf && !!u.shrWing && !u.nigDone;          // (nigOn: the giant's counting too)
// how hard, as a share of the weakest fighter's full health (measured with tools/arena-dmg.js). NIG_K turns it into a blow's str
const NIG_K = 1.51, NIG_PCT = { one: 0.88, few: 0.7, fewBig: 0.77, row: 0.56, rowBig: 0.61, all: 0.87, fall: 0.555, last: 0.89, sec: 0.9 };
function nigTune(a) {
  const n = new Set(a.blows.map(b => Math.round((b.L - a.t0) * 100))).size, P = NIG_PCT, k = NIG_K * (a.nigSec ? P.sec : 1);
  for (const b of a.blows) { const d = b.def = Object.assign({}, b.def); delete d.mag; d.str = k * (a.id === 'nigFall' ? (d.nigZ ? P.last : P.fall) : n === 1 ? (d.crash ? P.all : P.one) : n <= 3 ? (d.big ? P.fewBig : P.few) : d.big ? P.rowBig : P.row); }
}
// ---------------------------------------------------------------- the plans
const nigSet = (F, a, K, L, st, o) => { const u = a.actor; sfkSet(F, a, K, L.filter(Boolean), Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.nigP || 0 }, st) }, o)); };
const nigB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 10, str: 0.7, ranged: true, nigI: i }, o));
// one cut of his, landing at T: gathered, over the top, in them, through them, spent (ar-shroud.js has the five drawings of each)
const nigCutK = (T, n, o = {}) => { const g = o.g ?? 0.2, m = o.in ?? 0.24; return [[T - 0.15 - g, n + 'G', m], [T - 0.15, n + 'G', 0], [T - 0.065, n + 'T', 0.085, 'in'], [T, n + 'K', 0.065, 'lin'], [T + 0.085, n + 'F', 0.085, 'out'], [T + 0.2, n + 'F', 0], [T + 0.42, n + 'E', 0.22]]; };
// back to his place: one push off the front foot, skimming the ground
const nigHomeK = t => [[t, 'shHop0', 0.2], [t + 0.2, 'shHopU', 0.2, 'lin'], [t + 0.36, 'shHopL', 0.16, 'out'], [t + 0.48, 'shHopL', 0], [t + 0.86, 'idle', 0.38]], nigHomeP = (t, u, x, gy) => [[t, x, gy], [t + 0.36, u.x + 6, 0, 'lin', 0, 9], [t + 0.5, u.x, 0, 'out']];
function nigLatePlan(F, a) {
  const T = jgBeat(F, a, NIG_BT.nigLate), g = sfkOne(a), [A, B] = T.map(t => t - NIG_LATE), K = [[0.36, 'ltG', 0.34, 'out'], [A - 0.15, 'ltG', 0], [A - 0.065, 'ltT', 0.085, 'in'], [A, 'ltK', 0.065, 'lin'], [A + 0.09, 'ltF', 0.09, 'out'], [B - 0.38, 'ltF', 0], [B - 0.16, 'luG', 0.2], [B - 0.13, 'luG', 0], [B - 0.06, 'luT', 0.07, 'in'], [B, 'luK', 0.06, 'lin'], [B + 0.09, 'luF', 0.09, 'out'], [T[1] + 0.2, 'luF', 0], [T[1] + 0.4, 'ltC', 0.18], [T[1] + 0.62, 'ltC', 0], [T[1] + 1, 'idle', 0.38]];
  nigSet(F, a, K, T.map((t, i) => nigB(a, t, g, i, { wt: i ? 11 : 8, big: i > 0 })), { id: 'late', g, A: [A, B] });
}
// where the steps are: X, Z of each (Z up from the floor), and when he's on it
function nigStepsPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, NIG_BT.nigSteps), g = sfkOne(a), gy = sfkGy(a, g), lx = g.x + 62, on = [0, 1, 2, 3, 4].map(i => 0.74 + 0.19 * i), X = on.map((q, i) => lerp(u.x - 22, lx + 70, i / 4)), Z = on.map((q, i) => 24 + 23 * i), up = on[4] + 0.12, top = T > 2.7 ? 196 : 158, ap = lerp(up, T, 0.52), P = [[0.58, u.x, 0]], K = [[0.3, 'stW', 0.28, 'out'], [0.42, 'stW', 0], [0.52, 'stO', 0.09, 'in'], [0.62, 'stO', 0]];
  on.forEach((t, i) => { P.push([t, X[i], gy * i / 4, 'lin', Z[i], 5]); K.push([t, i & 1 ? 'stB' : 'stA', 0.15]); });
  P.push([up, X[4] - 4, gy, 'lin', Z[4] - 3], [ap, lerp(X[4], lx, 0.55), gy, 'lin', top], [T, lx, gy, 'in', 0], [T + 0.5, lx, gy]); K.push([up - 0.02, 'stC', 0.08], [up + 0.14, 'stU', 0.14, 'out'], [ap, 'stH', 0.2]);
  SHR_CLK.forEach((d, i) => K.push([T + d - (i === 4 ? 0.16 : 0), 'stI' + (i + 1), i ? 0.06 : 0.1])); K.push([T - 0.065, 'stT', 0.07, 'in'], [T, 'stK', 0.065, 'lin'], [T + 0.085, 'stF', 0.085, 'out'], [T + 0.42, 'stF', 0]);
  nigSet(F, a, K.concat(nigHomeK(T + 0.62)), [nigB(a, T, g, 0, { wt: 15, big: true })], { id: 'steps', g, on, X, Z, gy, up, ap, top }, { P: P.concat(nigHomeP(T + 0.62, u, lx, gy)) });
}
function nigHandsPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, NIG_BT.nigHands), g = sfkOne(a), gy = sfkGy(a, g), lx = g.x + 62, [A, B] = T, go = A - 0.78, K = [[go, 'shGlC', 0.24, 'out'], [go + 0.16, 'shGlS', 0.14, 'out'], [go + 0.34, 'shGlS', 0], [A - 0.24, 'haG', 0.18], [A - 0.18, 'haG', 0], [A - 0.12, 'haT', 0.06, 'in'], [A - 0.085, 'haM', 0.035, 'lin'], [A - 0.045, 'haX', 0.04], [A, 'haK', 0.045, 'lin'], [A + 0.085, 'haF', 0.085, 'out'], [B - 0.4, 'haF', 0], [B - 0.22, 'hbG', 0.18], [B - 0.18, 'hbG', 0], [B - 0.12, 'hbT', 0.06, 'in'], [B - 0.085, 'hbM', 0.035, 'lin'], [B - 0.045, 'hbX', 0.04], [B, 'hbK', 0.045, 'lin'], [B + 0.085, 'hbF', 0.085, 'out'], [B + 0.4, 'hbF', 0]];
  nigSet(F, a, K.concat(nigHomeK(B + 0.6)), T.map((t, i) => nigB(a, t, g, i, { wt: i ? 13 : 6, big: i > 0 })), { id: 'hands', g }, { P: [[go, u.x, 0], [A - 0.34, lx + 4, gy, 'walk', 6], [A - 0.2, lx, gy, 'out', 0], [B, lx, gy]].concat(nigHomeP(B + 0.6, u, lx, gy)) });
}
function nigLadlePlan(F, a) { const T = jgBeat(F, a, NIG_BT.nigLadle), g = sfkOne(a), tip = T - 0.86; nigSet(F, a, [[0.36, 'ldW', 0.34], [0.46, 'ldW', 0], [0.56, 'ldO', 0.1, 'in'], [tip - 0.1, 'ldO', 0], [tip + 0.3, 'ldT', 0.4], [T + 0.34, 'ldT', 0], [T + 0.62, 'ldC', 0.26], [T + 0.86, 'ldC', 0], [T + 1.2, 'idle', 0.34]], [nigB(a, T, g, 0, { wt: 13, big: true, inflict: { id: 'blind', n: 2 } })], { id: 'ladle', g, tip }); }
// one star. Every hit after the first only comes if the one before it was clean (the wrap round fightResolve below). H: when it's knocked, by him (0, 2, 4) or by the giant (1, 3)
function nigRallyPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, NIG_BT.nigRally), g = sfkOne(a), H = T.map((t, i) => t - (i ? Math.min(0.46, (t - T[i - 1]) * 0.52) : 0.46)), K = [[0.4, 'ryU', 0.38], [0.62, 'ryU', 0], [0.9, 'ryG', 0.26], [H[0] - 0.08, 'ryG', 0], [H[0], 'ryK', 0.08, 'in'], [H[0] + 0.09, 'ryF', 0.09, 'out'], [H[0] + 0.3, 'ryF', 0]];
  for (const i of [2, 4]) K.push([H[i] - 0.3, 'ryG', 0.2], [H[i] - 0.08, 'ryG', 0], [H[i], 'ryK', 0.08, 'in'], [H[i] + 0.09, 'ryF', 0.09, 'out'], [H[i] + 0.26, 'ryF', 0]); K.push([T[4] + 0.5, 'ryF', 0], [T[4] + 0.95, 'idle', 0.42]);
  nigSet(F, a, K, T.map((t, i) => nigB(a, t, g, i, { wt: 7 + i, big: i > 2, nigR: i })), { id: 'rally', g, H }, { P: [[0.3, u.x, 0], [0.7, u.x + 22, -8, null, 0]] });
}
function nigCutPlan(F, a) { const T = jgBeat(F, a, NIG_BT.nigCut); nigSet(F, a, [[0.5, 'cuU', 0.46], [T - 0.62, 'cuU', 0], [T - 0.4, 'cuV', 0.2], [T, 'cuD', 0.36, 'in'], [T + 0.6, 'cuD', 0], [T + 1.1, 'idle', 0.46]], rfeAll(F, a, T, { wt: 18, nigG: true }), { id: 'cut', go: T - 1.35 }); }
function nigUpPlan(F, a) {
  const T = jgBeat(F, a, NIG_BT.nigUp), J = NIG_HALF, W = F.living('hero').slice(), P = []; while (W.length) P.push(W.splice(Math.floor(F.rng() * W.length), 1)[0]);
  const K = [[0.4, 'chUp', 0.36], [J.brk, 'chUp', 0], [J.brk + 0.02, 'chOff', 0.02], [J.in[0] - 0.08, 'chStd', 0.18]]; J.in.forEach((t, i) => K.push([t, i & 1 ? 'chIn2' : 'chIn1', 0.07, 'out'], [t + 0.09, 'chStd2', 0.08]));
  K.push([J.open - 0.04, 'chLow', 0.1], [J.open + 0.12, 'upO', 0.14, 'out'], [J.dig - 0.2, 'upR', 0.2], [J.dig, 'upD', 0.14, 'in'], [J.dig + 0.2, 'upD', 0], [J.tear - 0.08, 'upP', 0.4], [J.tear + 0.1, 'upT', 0.14, 'out'], [J.cloud, 'upT', 0], [J.top - 0.3, 'upT', 0], [J.top + 0.3, 'upE', 0.5], [J.top + 1, 'upE', 0], [J.end - 0.3, 'chIdle', 0.5]);
  nigSet(F, a, K, P.map((h, i) => nigB(a, T[i], h, i, { wt: 12, big: true, el: 'earth' })), { id: 'up' }); a.move = Object.assign({}, a.move, { end: J.end - T[P.length - 1] });          // (it's as long as it is, however many of you there are to hit)
}
function nigFallPlan(F, a) {
  const T = jgBeat(F, a, NIG_BT.nigFall), W = jgWho(F, a, 3), J = NIG_ULT; if (W[0] === W[1] && W[1] === W[2]) { const o = F.living('hero').filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; }
  const K = [[0.4, 'faS', 0.34], [J.stall + 0.5, 'faL', 0.46], [J.tip, 'faS', 0.4], [J.go - 0.1, 'faL', 0.36], [J.go + 0.4, 'faH', 0.44], [J.out[0] - 0.08, 'faH', 0]]; J.out.forEach((t, i) => K.push([t + 0.02, 'faI' + (i + 2), 0.07, 'out'], [t + 0.16, 'faJ' + (i + 2), 0.12])); K.push([J.wind + 0.5, 'faW', 0.4], [T[0] - 0.44, 'faW', 0]);
  ['fd', 'fu', 'ff'].forEach((n, i) => K.push(...nigCutK(T[i], n, { g: 0.1, in: i ? 0.26 : 0.18 }).slice(0, 6))); K.push([J.long + 0.5, 'faR', 0.5], [J.note, 'faR', 0], [J.note + 0.9, 'faQ', 0.7], [J.last - 0.3, 'faQ', 0], [J.last - 0.07, 'fzT', 0.2, 'in'], [J.last, 'fzK', 0.07, 'lin'], [J.last + 0.1, 'fzF', 0.1, 'out'], [J.last + 2.6, 'fzF', 0], [J.last + 3.3, 'fzS', 0.6], [J.last + 4.2, 'fzS', 0], [J.last + 4.8, 'idle', 0.5]);
  nigSet(F, a, K, T.map((t, i) => nigB(a, t, W[i], i, { wt: 10, big: true })).concat(rfeAll(F, a, J.last, { wt: 22, nigZ: true })), { id: 'fall' });
}
const nigM = (name, plan, o) => Object.assign({ name, who: 'arShroud', ranged: true, delay: 1, camTall: 270, aimAt: (F, u) => shrGo(F, u), prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.7 }, o);
const nigBare = (name, end, id, K) => ({ name, who: 'arShroud', ranged: true, delay: 1, bare: true, noCounter: true, camTall: 270, aimAt: (F, u) => shrGo(F, u), prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K, home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], g: a.target, p: u.nigP || 0 } }; jgLead(a, K); }, lead: [], blows: [], tail: [], end });
// ---------------------------------------------------------------- both swords
const nigFull = (F, u) => Math.max(2, [2, 2, 4, 5][Math.min(3, F.living('hero').length)] - (nigOn(u) ? 1 : 0));
function nigReset(F, u, how) { const was = u.shrOpen; u.shrOpen = nigFull(F, u); u.mem.due = false; if (was !== u.shrOpen) fightEmit(F, 'shrOpen', { unit: u, from: was || 0, n: u.shrOpen, how }); }
function nigFill(F, u, n, by, how) { const was = u.nigBig || 0, max = nigMax(F); u.nigBig = clamp(n, 0, max); if (was !== u.nigBig) fightEmit(F, 'nigFill', { unit: u, from: was, n: u.nigBig, max, by, how }); }
function nigPlace(F, u, p, quick) { if ((u.nigP || 0) === p) return; u.nigP = p; fightEmit(F, 'nigPlace', { unit: u, p, quick: !!quick }); }
// when it's his turn, if each of you does one thing worth one piece from here on, and n of them are still open: right behind whoever shuts the last
function nigAhead(F, n) { const L = F.living('hero').map(h => ({ h, t: Math.max(h.next, F.now), q: h.haste || 0, s: h.slow || 0 })); if (!L.length) return F.now; let t = F.now; for (let i = 0; i < n; i++) { let b = L[0]; for (const x of L) if (x.t < b.t - 1e-9) b = x; t = b.t; let k = 1; if (b.q > 0) { k = TEMPO.haste; b.q--; } else if (b.s > 0) { k = TEMPO.slow; b.s--; } b.t += 100 / b.h.spd * k; } return t + 0.0004; }
// (more: how many pieces the choice being made shuts on top of the first)
const nigLeft = (F, u, more = 0) => { const own = Math.max(1, u.shrOpen - more); return nigOn(u) ? Math.min(own, u.mem.giant ? 1 : Math.max(1, nigMax(F) - (u.nigBig || 0) - Math.min(more, u.shrOpen - 1))) : own; };
function nigSync(F) {
  const u = nigOf(F); if (!u || u.down || F.over) return; const m = u.mem; if (u.shrOpen == null) nigReset(F, u, 'start');
  if (u.broken && u.skip) { u.skip = false; if (!m.due) { const was = u.shrOpen; u.shrOpen = Math.min(nigFull(F, u), was + 2); if (was !== u.shrOpen) fightEmit(F, 'shrOpen', { unit: u, from: was, n: u.shrOpen, how: 'break' }); } }
  if (nigOn(u) && !m.giant && (u.nigBig || 0) >= nigMax(F)) { m.giant = true; m.wait = !!m.due; }
  u.next = m.nigThen ? F.now - 1 : arDue(F, u) || m.due || (m.giant && !m.wait) ? F.now : nigAhead(F, nigLeft(F, u));
}
// h has done something: the pieces it shuts, in his sword and (from the half on) in the giant's
function nigShuts(F, u, h, a) {
  const m = u.mem; if (m.due || arDue(F, u)) return; const n = shrPieces(a.move), was = u.shrOpen, k = Math.min(n, was); if (m.giant) m.wait = false; u.shrOpen = was - k; fightEmit(F, 'shrShut', { unit: u, by: h, from: was, n: u.shrOpen, over: 0 });
  if (nigOn(u) && !m.giant) nigFill(F, u, (u.nigBig || 0) + k, h, 'shut'); if (u.shrOpen <= 0) { m.due = true; m.go = h.down ? null : h.id; m.goK = h.kind; if (m.giant) m.wait = true; }
}
// ---------------------------------------------------------------- the mind
const NIG_LONG = [['shrWalk', 1.5], ['shrHand', 1.6], ['shrWhich', 1.8], ['shrStar', 1.5], ['shrDark', 1.9], ['nigSteps', 2.6], ['nigLadle', 2.4]], NIG_SHORT = [['nigHands', 2.4], ['nigLate', 2.4], ['shrReach', 1.6]];
const NIG_LONG2 = [['nigRally', 2.8], ['shrLow', 2], ['shrNight', 2.2], ['nigSteps', 1.8], ['nigLadle', 1.8], ['shrHand', 0.8], ['shrDark', 0.9]];
function nigNext(F, u) {
  const m = u.mem, both = F.living('hero').length > 1, on = nigOn(u), pair = L => { const id = sfkPick(F, u, L); m.nigThen = both; return id; };
  if (m.nigThen) { m.nigThen = false; m.nigSec = true; return sfkPick(F, u, NIG_SHORT); } m.nigSec = false;
  if (on && m.giant && !m.due) return sfkSay(u, 'nigCut'); m.nigN = (m.nigN || 0) + 1; if (m.nigN === 1) return sfkSay(u, 'nigFirst');
  if (on) { m.nigU = (m.nigU || 0) + 1; if (m.nigU === 1) { m.nigThen = false; return sfkSay(u, NIG_RALLY ? 'nigRally' : 'shrNight'); } return pair(NIG_LONG2.filter(q => NIG_RALLY || q[0] !== 'nigRally')); }
  if (m.nigN === 2) { m.nigThen = both; return sfkSay(u, 'nigSteps'); } if (m.nigN === 3) { m.nigThen = both; return sfkSay(u, 'nigLadle'); } return pair(NIG_LONG);
}
{
  const load = () => {
    Object.assign(MOVES, {
      nigFirst: nigBare('Next to You', 2.5, 'first', [[0.3, 'ltG', 0.28, 'out'], [0.72, 'ltG', 0], [0.8, 'ltT', 0.08, 'in'], [0.86, 'ltK', 0.06, 'lin'], [0.95, 'ltF', 0.09, 'out'], [1.7, 'ltF', 0], [1.9, 'ltC', 0.2], [2.4, 'idle', 0.4]]),
      nigLate: nigM('Late Arrival', nigLatePlan, { end: 1.15 }), nigSteps: nigM('Five Steps', nigStepsPlan, { end: 1.6 }), nigHands: nigM('Change Hands', nigHandsPlan, { end: 1.6 }), nigLadle: nigM('The Ladle', nigLadlePlan, { end: 1.35 }),
      nigRally: nigM('Back and Forth', nigRallyPlan, { delay: 1.1, end: 1.3 }), nigCut: nigM('The Night Cuts', nigCutPlan, { aimAt: undefined, holdPc: true, end: 1.6 }),
      nigUp: nigM('GOING UP', nigUpPlan, Object.assign({}, RFE_ROW, { aimAt: undefined, noCounter: true, end: 3.7 })), nigFall: nigM('THE FALL', nigFallPlan, Object.assign({}, RFE_ROW, { aimAt: undefined, delay: 1.2, holdPc: true, end: NIG_ULT.end })),
    });
    const OLD = ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrDark'], WING = ['shrNight', 'shrLow'], NEW = ['nigLate', 'nigSteps', 'nigHands', 'nigLadle'], LATE = (NIG_RALLY ? ['nigRally'] : []).concat(WING, ['nigCut', 'nigFall']);
    arEnemy('arShroud', {
      name: 'The Shrouded Man, and the Night', hp: 128000, str: 150, spd: 40, def: 28, res: 28, stagger: 92, weak: [], resist: [], x: NIG_X, half: 'nigUp', big: 'nigFall', bigAt: 0.2, late: LATE,
      moves: ['nigFirst'].concat(OLD, NEW, ['nigUp'], LATE), drill: OLD.concat(NEW, LATE),
      say: 'He has no turn of his own. What you do shuts his sword: an attack one piece, a skill two, an ultimate or a pair move three. Whoever shuts the last piece is the one he goes for. In the second half every piece goes into the giant\'s sword too, and when that\'s full it cuts all of you. If all of you get that cut clean, he\'s open.',
      ai: nigNext, set: (F, u, id) => { u.mem.nigN = 3; if (id === 'nigCut') { u.nigBig = nigMax(F); u.mem.giant = true; } },
      setHalf: (F, u, quick) => { if (quick) { u.shrWing = true; u.nigBig = u.nigBig || 0; nigPlace(F, u, 1, true); nigReset(F, u, 'half'); } },
      start: (F, u, a) => {
        const m = u.mem; a.nigSec = !!m.nigSec; if (m.nigSec) { u.arLate = Math.max(0, (u.arLate || 0) - 1); u.arTurn--; } if (a.id === 'nigUp' || a.id === 'nigFall') { m.nigThen = m.nigSec = false; m.giant = m.wait = false; } nigTune(a); a.nigG = m.go;
      },
      hit: (F, u, a, b) => {
        // (the crater, whoever's still standing. If it's him who isn't, nothing's called at the end of the move, and he needn't stand there for all of it)
        if (b.def.nigZ && !a.sf.st.down) { a.sf.st.down = true; u.nigDone = true; nigPlace(F, u, 3); se5Due(F, F.t + 3, () => { if (F.act === a && u.down && a.endT != null) a.endT = Math.min(a.endT, F.t + 0.2); }); }
        // (nobody left before the ground is: then it doesn't come, and it's over)
        if (a.id === 'nigFall' && !b.def.nigZ && !F.living('hero').length) { a.sf.st.stop = b.L - a.t0; se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.6); }); }
      },
      end: (F, u, a, r) => {
        const m = u.mem; if (a.id === 'nigUp') { u.shrWing = true; u.nigBig = 0; m.giant = false; nigPlace(F, u, 1); return; } if (a.id === 'nigFall') { u.shrWing = false; u.nigDone = true; m.giant = false; nigPlace(F, u, a.sf.st.stop != null ? 2 : 3); if (r.n && r.all) arOpen(F, u, 'fall'); return; }
        // the giant has cut. All of you clean: the night goes out of both swords
        if (a.id === 'nigCut') { m.giant = m.wait = false; nigFill(F, u, 0, null, 'cut'); if (r.n && r.all && !u.down) { nigReset(F, u, 'night'); arOpen(F, u, 'night'); fightEmit(F, 'nigOut', { unit: u }); } }
      },
      stat: (F, u, add) => { if (u.shrOpen != null && !u.down) add('nigOpen', u.shrOpen); if (nigOn(u)) add('nigNight', Math.max(0, nigMax(F) - (u.nigBig || 0))); },
      auto: (F, u, id, m, t) => {
        if (!u || t.shrOpen == null) return 0; const n = shrPieces(m), f = u.hp / u.hpMax; let v = 0; if (n >= t.shrOpen) v -= f < 0.35 ? 13 : f < 0.6 ? 5 : 1; else v -= 0.6 * n;          // (who shuts the last one: not the one who's nearly down)
        if (m && m.ult && Math.max(0, t.hp - arFloor(F, t)) / t.hpMax < 0.05) v -= 30; return v;
      },
      kit: { pickY: 48, bossy: true },
    });
    KITS.arShroud.arCard = 'low'; arFights('arShroud', 'arnight');
    sfkGloss([
      { id: 'nigOpen', name: 'Open Sword', icon: 'shrOpen', short: 'Pieces of his sword still open. An attack or item shuts 1, a skill 2, an ultimate or pair move 3. Then he goes for whoever shut the last one.', full: 'How many pieces of his sword are still open. He has no turn of his own: an attack, an item or a Brace shuts 1, a skill that costs Focus 2, an ultimate or a pair move 3. When the last one shuts he goes for whoever shut it. Then it opens again. Staggering him opens 2 again at most.' },
      { id: 'nigNight', name: 'The Night\'s Sword', icon: 'nigNight', short: 'Pieces the giant\'s sword still needs. When it has them all, it cuts all of you.', full: 'How many more pieces the giant\'s sword needs. Every piece of his sword you shut goes into it too. When it\'s full it cuts all of you at once. If he\'s due as well, he goes first. If all of you get its cut clean, both swords come open and he takes 50% more damage until his next turn.' }]);
    // ---- in the engine (wrapped, not edited)
    const mf0 = makeFight; makeFight = function () {
      const F = mf0.apply(this, arguments), u = nigOf(F); if (!u) return F; u.nigP = 0; u.nigBig = 0; nigReset(F, u, 'start'); const tf = F.turnFloor; F.turnFloor = (q, nx) => { if (!nigIs(q) && tf) tf(q, nx); }; nigSync(F);
      // the turn strip: where he comes if the choice being made (or under way) shuts more than one piece, and how far apart his turns are after that
      const f0 = F.forecast; F.forecast = function (n, delay, free, push, tempo) {
        if (u.down || u.shrOpen == null) return f0.apply(this, arguments); const K = [u.next, u.spd, u.shrOpen], A = F.act && F.act.actor === u ? F.act : null, af = A && A.free, m = F.act && F.act.actor.side === 'hero' ? F.act.move : delay !== undefined && typeof Menu !== 'undefined' ? Menu.previewMove() : null, hs = F.living('hero').reduce((q, h) => q + h.spd, 0) || 1;
        if (A) { A.free = true; if (u.mem.nigThen) u.next = F.now; else { if (A.id !== 'nigCut') u.shrOpen = nigFull(F, u); u.next = nigAhead(F, A.id === 'nigCut' ? u.shrOpen : nigLeft(F, u)); } } else if (!u.mem.due && F.turn && F.turn.side === 'hero' && m && !arDue(F, u)) u.next = nigAhead(F, nigLeft(F, u, shrPieces(m) - 1));
        u.spd = hs / nigFull(F, u); try { return f0(n, delay, free, push && push.filter(q => q[0] !== u), tempo); } finally { if (A) A.free = af; [u.next, u.spd, u.shrOpen] = K; }
      }; return F;
    };
    const fn0 = fightNextTurn; fightNextTurn = function (F) { if (nigOf(F)) nigSync(F); return fn0.apply(this, arguments); };
    // Back and Forth: it ends with the first one that isn't clean (before the engine settles it: it counts what's left)
    const fr0 = fightResolve; fightResolve = function (F, a, b) { if (nigIs(a.actor) && a.id === 'nigRally' && b.grade && !arClean(b) && b.i < a.blows.length - 1 && !a.sf.st.cut) { a.sf.st.cut = b.L - a.t0; sfkCut(a, b, [[0.34, 'ryF', 0], [0.8, 'idle', 0.42]], 1.15); } const r = fr0.apply(this, arguments); if (nigIs(a.actor) && !a.done && /^shr/.test(a.id)) shrGroup(F, a, b); return r; };
    const fe0 = fightEndAction; fightEndAction = function (F) {
      const a = F.act, h = a && a.actor, r = fe0.apply(this, arguments), u = nigOf(F); if (!u || F.over || u.down) return r;
      if (h === u) { if (a.id !== 'nigCut' && !u.mem.nigThen) nigReset(F, u, a.id === 'nigUp' ? 'half' : a.id === 'nigFall' ? 'fall' : 'turn'); } else if (h && h.side === 'hero' && !a.free) nigShuts(F, u, h, a); nigSync(F); return r;
    };
    const sw0 = fightSwap; fightSwap = function (F) { const ok = sw0.apply(this, arguments); if (ok && nigOf(F)) nigSync(F); return ok; };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
