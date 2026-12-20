'use strict';
// THE ASH MOTHER (area 2 act 1's elite, plan 25 section 2.4), look C "Three Tails" (the user's pick, 2026-12-12,
// docs/look/foes/ashmother-looks.png): her moves, kit, rule, mind and test fights (data and engine only: tools/check.js
// loads this file in Node). Drawn in js/foes/ashmother.js, effects and sounds in ashmother-fx.js.
//
// The small jackals' mother, the size of a horse. There is never just one of her.
//
// HER RULE, THREE OF HER. She sheds two of her three tails, and each one stands up and is her. Then they trade places.
//    The real one: lit eyes, a shadow, the near ear torn. A copy: dark eyes, no shadow, both ears whole. Always.
//    Any hit on a copy bursts it, whatever the hit was worth. The ash goes back to her, and the tail grows again: what she has
//    left behind her says how many of her are out.
//    A copy's own blow is real but small, and a perfect block bursts the copy that threw it.
//    With no copies left she splits again, and goes on almost at once.
//
//   amSplit  Split         shaken from nose to tail; two tails come off and stand up; three of her trot to three new places
//   amFangs  Three Fangs   every one of her runs at the same fighter, one after another (1.30, 1.70, 2.10), in any order.
//                          Alone she comes through twice (1.30, 2.10)
//   amHowl   Pyre Howl     head straight up: a jackal's head of fire comes up out of the ground round each of them (1.70, 2.30, 2.90)
//   amEyes   Ember Eyes    two beams from her eyes, across one of them and back (1.40, 1.80). Only the real one can do it
//   amBury   Ash Burial    her back turned, all four legs going: a wave of ash breaks over one of them (1.60). Taken in full, they are
//                          slowed, and can't be swapped out till their turn comes
//   amRing   Circle Hunt   every one of her running a ring round the party; one darts in at each of them (1.50, 1.95, 2.40)
//   amTri    Fire Triangle three burning lines past one of them (1.60, 2.00, 2.40), one drawn by each of her; on her bark it all goes up (3.20)
//   amSwap   Smoke Swap    into one cloud from every side, and out of it to new places. Her next turn comes sooner
//   amCoals  Coal Rain     all of them digging: a coal for each of the party, and then another (1.40 1.85 2.30, 3.00 3.45 3.90)
//   amFive   Five of Her   from half health: four copies, two off her tails and two out of her mane, which stays alight. Their eyes glow a little now
//   amDark   Lights Out    her ultimate, once, at 35% or below (ashmother-dark.js): every fire on the field breathed in; eyes in the
//                          dark, biting; and then the two big ones. A bite blocked perfectly keeps that fighter lit: less off them at the end
//   amPack   The Whole Pack  (first turn at 60% or below, then every fifth) a pack of ash runs a ring round them and comes in by threes,
//                          three for each; and last, slowed, her

const AM_COPIES = 2, AM_MOST = 4;          // out of Split; out of Five of Her
const AM_SLOTS = [[-34, 5], [46, -30], [72, 24]];          // the three places, from where she first stands
const AM_SLOTS5 = [[-70, -8], [-42, 38], [18, -44], [54, 14], [102, -20]];          // and the five
const AM_BORN = 0.95;                                        // when the tails stand up, into Split
const AM_OWN = 0.8, AM_HER2 = 0.62, AM_CP = 0.25;            // Three Fangs: her bite with copies out, alone (twice), and a copy's
const amIs = u => !!u && u.kind === 'ashmother', amCp = u => !!u && u.kind === 'amcopy';
const amOf = F => F.units.find(amIs) || null;
const amAllCopies = F => F.units.filter(amCp), amUp = F => amAllCopies(F).filter(c => !c.down);

Object.assign(MOVES, {
  amSplit: {
    name: 'Split', who: 'ashmother', ranged: true, delay: 0.3, blows: [], amSplit: true,
    lead: [[0.34, 'spLow', 0.34], [0.86, 'spShake', 0.1], [1.0, 'spFlare', 0.12, 'out'], [1.3, 'spFlareF', 0.24], [1.5, 'trot', 0.2], [2.1, 'trot', 0.1], [2.45, 'idle', 0.32, 'out']],
    tail: [], end: 2.5,
  },
  amFangs: {
    name: 'Three Fangs', who: 'ashmother', reach: 4, delay: 1.1, plan: (F, a) => amFangPlan(F, a),
    lead: [[0.45, 'coil', 0.4]],
    blows: [1.3, 1.7, 2.1].map((at, i) => ({ at, input: 'guard', wt: 5, str: AM_OWN, fang: i + 1, body: true, keys: [[0, 'bite', 0.1]] })),
    tail: [[1.3, 'idle', 0.4]], end: 1.35,
  },
  amHowl: {
    name: 'Pyre Howl', who: 'ashmother', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, el: 'fire', plan: (F, a) => amRowPlan(F, a),
    lead: [[0.5, 'hwLow', 0.45], [0.95, 'hwDraw', 0.4], [1.28, 'howl', 0.26, 'in']],
    blows: [1.7, 2.3, 2.9].map((at, i) => ({ at, input: 'guard', wt: 5, str: 0.45, el: 'fire', pyre: i + 1, inflict: { id: 'burn', n: 1 },
      keys: (i ? [[-0.3, 'howlD', 0.2]] : []).concat([[-0.02, 'howlH', 0.16, 'in'], [0.2, 'howl', 0.2, 'out']]) })),
    tail: [[0.4, 'howl', 0.1], [0.75, 'hwOff', 0.3], [1.25, 'idle', 0.45, 'out']], end: 1.3,
  },
  amEyes: {
    name: 'Ember Eyes', who: 'ashmother', ranged: true, delay: 1.0, el: 'fire',
    lead: [[0.45, 'stLow', 0.42], [0.95, 'stFix', 0.4], [1.2, 'stBurn', 0.14, 'in']],
    blows: [
      { at: 1.4, input: 'guard', wt: 4, str: 0.4, el: 'fire', beam: 1, inflict: { id: 'burn', n: 1 }, keys: [[0, 'stBurn', 0.1], [0.2, 'stBurnB', 0.18]] },
      { at: 1.8, input: 'guard', wt: 4, str: 0.4, el: 'fire', beam: 2, inflict: { id: 'burn', n: 1 }, keys: [[0, 'stBurn', 0.2], [0.16, 'stBurnB', 0.14]] },
    ],
    tail: [[0.4, 'stOff', 0.2, 'out'], [0.75, 'stOff', 0.1], [1.2, 'idle', 0.42, 'out']], end: 1.25,
  },
  amBury: {
    name: 'Ash Burial', who: 'ashmother', ranged: true, delay: 0.9,
    lead: [[0.4, 'dgTurn', 0.36], [0.56, 'dgA', 0.14], [0.68, 'dgB', 0.11], [0.8, 'dgA', 0.11], [0.92, 'dgB', 0.11], [1.04, 'dgA', 0.11], [1.2, 'dgKick', 0.13, 'in']],
    blows: [{ at: 1.6, input: 'guard', wt: 5, str: 0.4, slow: 2, bury: true, keys: [[-0.12, 'dgKickF', 0.2, 'out']] }],
    tail: [[0.3, 'dgLook', 0.28], [0.65, 'dgLook', 0.1], [1.15, 'idle', 0.42, 'out']], end: 1.2,
  },
  amRing: {
    name: 'Circle Hunt', who: 'ashmother', ranged: true, spread: 'row', mix: true, delay: 1.2, plan: (F, a) => amRingPlan(F, a),
    lead: [[0.3, 'coil', 0.28]],
    blows: [1.5, 1.95, 2.4].map(at => ({ at, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'run', 0.1]] })),
    tail: [[1.45, 'idle', 0.4]], end: 1.9,
  },
  amTri: {
    name: 'Fire Triangle', who: 'ashmother', ranged: true, delay: 1.3, el: 'fire', plan: (F, a) => amTriPlan(F, a),
    lead: [[0.3, 'coil', 0.28]],
    blows: [1.6, 2, 2.4].map((at, i) => ({ at, input: 'guard', wt: 3, str: 0.25, el: 'fire', line: i + 1, keys: [[0, 'drag', 0.1]] })).concat([{ at: 3.2, input: 'guard', wt: 7, str: 0.8, el: 'fire', tri: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'bark', 0.1]] }]),
    tail: [[1.6, 'idle', 0.4]], end: 1.9,
  },
  amSwap: {
    name: 'Smoke Swap', who: 'ashmother', ranged: true, delay: 0.5, haste: 1, blows: [], amSwap: true,
    lead: [[0.28, 'coil', 0.26], [0.4, 'run', 0.12], [1.3, 'run', 0.1], [1.75, 'trot', 0.2], [2.2, 'idle', 0.36, 'out']],
    tail: [], end: 2.25,
  },
  amCoals: {
    name: 'Coal Rain', who: 'ashmother', ranged: true, spread: 'row', mix: true, delay: 1.3, el: 'fire', plan: (F, a) => amCoalPlan(F, a),
    lead: [[0.4, 'dgTurn', 0.36]],
    blows: [1.4, 1.85, 2.3, 3, 3.45, 3.9].map(at => ({ at, input: 'guard', wt: 3, str: 0.3, el: 'fire', keys: [[0, 'dgA', 0.1]] })),
    tail: [[0.5, 'dgLook', 0.28], [1.15, 'idle', 0.42, 'out']], end: 1.2,
  },
  amFive: {
    name: 'Five of Her', who: 'ashmother', ranged: true, delay: 0.3, blows: [], amSplit: true, five: true,
    lead: [[0.34, 'spLow', 0.34], [0.86, 'spShake', 0.1], [1.0, 'spFlare', 0.12, 'out'], [1.3, 'spFlareF', 0.24], [1.5, 'trot', 0.2], [2.1, 'trot', 0.1], [2.45, 'idle', 0.32, 'out']],
    tail: [], end: 2.5,
  },
  amDark: {
    name: 'Lights Out', who: 'ashmother', ranged: true, spread: 'row', mix: true, delay: 2, ownClock: true, signature: true, ult: true, plan: (F, a) => amDarkPlan(F, a),
    lead: [[0.5, 'hwLow', 0.42], [0.95, 'inA', 0.4], [1.62, 'inA', 0.1], [1.75, 'inB', 0.1, 'in'], [2.1, 'inB', 0.1]],
    blows: Array.from({ length: 9 }, (_, i) => ({ at: 2.75 + i * 0.5, input: 'guard', wt: i < 6 ? 4 : 12, str: i < 6 ? 0.3 : 0.95, wide: i >= 6, big: i >= 6, keys: [[0, 'dkSit', 0.1]] })),
    tail: [[1.1, 'dkSit', 0.1], [1.35, 'dkLick', 0.14], [1.5, 'dkSit', 0.12], [1.63, 'dkLick', 0.12], [1.8, 'dkSit', 0.14], [2.4, 'idle', 0.45, 'out']], end: 2.45,
  },
  amPack: {
    name: 'The Whole Pack', who: 'ashmother', ranged: true, spread: 'row', mix: true, delay: 1.6, plan: (F, a) => amPackPlan(F, a),
    lead: [[0.45, 'hwLow', 0.4], [0.8, 'hwDraw', 0.32], [1.05, 'howlH', 0.22, 'in']],
    blows: Array.from({ length: 10 }, (_, i) => ({ at: 2.2 + i * 0.4, input: 'guard', wt: i === 9 ? 8 : 3, str: i === 9 ? 1.4 : 0.2, keys: [[0, 'run', 0.1]] })),
    tail: [[1.9, 'idle', 0.4]], end: 2,
  },
});

// ---------------------------------------------------------------- who does what
const amMix = (F, L) => { const o = L.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// one for each of them standing
function amRowPlan(F, a) {
  a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length)));
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt || a.target;
}
// Three Fangs: each of her that's standing, in any order. Alone she goes through, turns, and comes back through
function amFangPlan(F, a) {
  const L = amMix(F, [a.actor].concat(amUp(F))), solo = L.length < 2;
  a.blows = a.blows.slice(0, solo ? 2 : L.length);
  a.blows.forEach((b, i) => {
    const w = solo ? a.actor : L[i], own = amIs(w); b.i = i; b.body = w.id; b.tgt = a.target;
    b.def = Object.assign({}, b.def, own ? { str: solo ? AM_HER2 : AM_OWN, wt: 6, own: true } : { str: AM_CP, wt: 2, copy: true });
    if (solo && i) { b.L = a.t0 + 2.1; b.open = a.blows[0].L + 0.02; }
  });
}
// Circle Hunt: one dart for each of them. Hers is one of the beats; any there aren't bodies for are hers as well
function amRingPlan(F, a) {
  amRowPlan(F, a); const W = amMix(F, [a.actor].concat(amUp(F))).slice(0, a.blows.length); if (!W.includes(a.actor)) W[Math.floor(F.rng() * W.length)] = a.actor;
  if (W.length === 2 && a.blows.length === 3) { if (amCp(W[0])) W.reverse(); W[2] = W[0]; }          // (hers are the first and the last)
  a.blows.forEach((b, i) => { b.L = a.t0 + 2.4 + i * 0.45; });
  a.blows.forEach((b, i) => { const w = W[i] || a.actor, own = amIs(w); b.body = w.id; b.def = Object.assign({}, b.def, own ? { str: 0.5, wt: 5, own: true } : { str: AM_CP, wt: 2, copy: true }); });
}
// Fire Triangle: a line each, in any order; with fewer of her the last one out goes on and draws the next
function amTriPlan(F, a) {
  const W = amMix(F, [a.actor].concat(amUp(F))).slice(0, 3); if (!W.includes(a.actor)) W[Math.floor(F.rng() * W.length)] = a.actor;
  const who = i => W[Math.min(i, W.length - 1)]; let L = a.t0 + 1.6;
  a.blows.forEach((b, i) => { b.i = i; b.tgt = a.target; if (i) L += b.def.tri ? 0.85 : who(i) === who(i - 1) ? 0.66 : 0.4; b.L = L; if (b.def.tri) return; const w = who(i), own = amIs(w); b.body = w.id; b.def = Object.assign({}, b.def, own ? { str: 0.5, wt: 5, own: true } : { str: AM_CP }); });
}
// Coal Rain: one each, then one each again; the diggers take turns
function amCoalPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), again = amMix(F, row), W = amMix(F, [a.actor].concat(amUp(F))), L = [1.4, 1.85, 2.3, 3, 3.45, 3.9], keep = [];
  for (const w of [0, 1]) for (let i = 0; i < n; i++) { const b = a.blows[w * 3 + i]; b.L = a.t0 + L[w * 3 + i] - (w ? (3 - n) * 0.45 : 0); b.tgt = (w ? again : row)[i]; b.i = keep.length; b.body = W[b.i % W.length].id; keep.push(b); }
  a.blows = keep; a.target = keep[0].tgt;
}
// The Whole Pack: three for each of them, one fighter after another; then hers, at any of them
function amPackPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), B = [], last = a.blows[9];
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const b = a.blows[i * 3 + j]; b.i = B.length; b.tgt = row[i]; b.L = a.t0 + 2.2 + i * 1.7 + j * 0.4; B.push(b); }
  last.i = B.length; last.tgt = row[Math.floor(F.rng() * n)]; last.L = B[B.length - 1].L + 1.5; last.def = Object.assign({}, last.def, { own: true }); B.push(last);
  a.blows = B; a.target = row[0];
}

// Lights Out: two bites each in the dark, in any order (one fighter alone takes four), then the jaws, forced shut a third for each
function amDarkPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), N = n === 1 ? 4 : n * 2, B = [], E = amMix(F, row), G = amMix(F, row), O = n === 1 ? Array(4).fill(row[0]) : E.concat(G[0] === E[n - 1] ? G.slice(1).concat(G[0]) : G);
  for (let i = 0; i < N; i++) { const b = a.blows[i]; b.tgt = O[i]; b.L = a.t0 + 2.75 + i * 0.5; B.push(b); }
  const w = B[N - 1].L + 2.85, R = amMix(F, row); for (let i = 0; i < n; i++) { const b = a.blows[6 + i]; b.tgt = R[i]; b.L = w + i * 0.5; B.push(b); }
  B.forEach((b, i) => { b.i = i; }); a.blows = B; a.target = B[0].tgt; a.amLit = [];
}

// ---------------------------------------------------------------- her mind
// The Whole Pack on her first turn at 60% or below and every fifth after it. Split whenever she is alone (Five of Her from half
// health, at once the first time). Otherwise one of the rest, never the same twice running, the two that trick only now and then.
function amAi(F, u) {
  const m = u.mem, hp = u.hp / u.hpMax, n = amUp(F).length; m.n = (m.n || 0) + 1;
  const go = id => { m.prev = id; return id; };
  if (hp <= 0.5 && !F.amFive) { F.amFive = true; return go('amFive'); }
  if (!n && m.prev !== 'amSplit' && m.prev !== 'amFive') return go(F.amFive ? 'amFive' : 'amSplit');
  if (hp <= 0.35 && !m.dark) { m.dark = true; return go('amDark'); }
  if (hp <= 0.6 && (m.pack == null || m.n - m.pack >= 5)) { m.pack = m.n; return go('amPack'); }
  const ids = ['amFangs', 'amHowl', 'amEyes', 'amRing', 'amTri', 'amCoals'].filter(q => q !== m.last && !(q === 'amRing' && !n));
  if (m.trick == null || m.n - m.trick >= 3) { ids.push('amBury'); if (n) ids.push('amSwap'); }
  const id = ids[Math.floor(F.rng() * ids.length)]; if (id === 'amBury' || id === 'amSwap') m.trick = m.n;
  m.last = id; return go(id);
}
KITS.ashmother = { name: 'The Ash Mother', art: 'ashmother', elite: true, hp: 5800, stats: { str: 80, mag: 50, def: 14, res: 18, spd: 28, eva: 25 }, stagger: 40, weak: ['water'], resist: ['fire'],
  moves: ['amSplit', 'amFangs', 'amHowl', 'amEyes', 'amBury', 'amRing', 'amTri', 'amSwap', 'amCoals', 'amFive', 'amPack', 'amDark'], ai: amAi };
// a copy: anything bursts it, it never takes a turn, and nothing takes hold of it. Its name and gauges are hers: only her
// eyes, her shadow and her ear tell
KITS.amcopy = { name: 'The Ash Mother', art: 'amcopy', hp: 1, stats: { str: 0, mag: 0, def: 0, res: 0, spd: 10 }, stagger: 40, passive: true, noScale: true, weak: ['water'], resist: ['fire'],
  immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom'], moves: [], ai: () => null };

FIGHTS.ashmother = { name: 'The Ash Mother', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ashmother', x: 452, y: FIGHT_Y }] };
FIGHTS.ashmotherOut = Object.assign({}, FIGHTS.ashmother, { name: 'The Ash Mother, her copies out', amOut: true });
FIGHTS.ashmotherFive = Object.assign({}, FIGHTS.ashmother, { name: 'The Ash Mother, four copies out', amOut: true, amFive: true });
if (typeof withParty === 'function') for (const k of ['ashmother', 'ashmotherOut', 'ashmotherFive']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.ashmother = true;

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
function amMirror(F) {          // a copy's gauges are hers
  const M = amOf(F); if (!M) return;
  for (const c of amUp(F)) { c.hpMax = M.hpMax; c.hp = Math.max(1, M.hp); c.stagMax = M.stagMax; c.stag = M.stag; c.broken = false; }
}
function amDormant(c) { Object.assign(c, { down: true, hp: 0, fx: {}, stag: 0, broken: false, next: 1e9, marks: 0 }); }
// three of her to three places, in any order: where each was is kept for the trot over (ashmother-fx.js)
// n: how many copies take a place; keep: they were standing already (Smoke Swap), and those down stay where they are
function amPlaces(F, a, n, keep) {
  const M = amOf(F), B = F.amBase, all = [M].concat(keep ? amUp(F) : amAllCopies(F).slice(0, n)), S = amMix(F, all.length > 3 ? AM_SLOTS5 : AM_SLOTS);
  if (keep && all.length > 1) for (let k = 0; k < 9 && B.x + S[0][0] === M.x && B.y + S[0][1] === M.y; k++) S.push(S.shift());          // (hers is always a new place)
  if (a) a.amFrom = {};
  all.forEach((u, i) => { if (a) a.amFrom[u.id] = i && !keep ? null : { x: u.x, y: u.y }; u.x = B.x + S[i][0]; u.y = B.y + S[i][1]; });
}
function amBirth(F, a) {
  for (const c of amAllCopies(F).slice(0, a.move.five ? AM_MOST : AM_COPIES)) { Object.assign(c, { down: false, fx: {}, stag: 0, broken: false, next: 1e9, marks: 0, amT: F.t, amFell: null }); }
  amMirror(F); fightEmit(F, 'amBorn', { unit: amOf(F), act: a });
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    let d = def; const E = def.enemies || [];
    if (E.some(amIs) && !E.some(amCp)) { const en = []; for (const e of E) { en.push(e); if (amIs(e)) for (let i = 0; i < AM_MOST; i++) en.push({ kind: 'amcopy', x: e.x, y: e.y }); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0(d, o), M = amOf(F); if (!M) return F;
    F.amBase = { x: M.x, y: M.y }; amAllCopies(F).forEach((c, i) => { c.amTail = i; amDormant(c); });
    if (def.amFive) { F.amFive = true; F.amFiveT = -9; }
    if (def.amOut) { const n = def.amFive ? AM_MOST : AM_COPIES; amPlaces(F, null, n); for (const c of amAllCopies(F).slice(0, n)) { c.down = false; c.amT = -9; } amMirror(F); }
    return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.move.amSplit) { amPlaces(F, a, a.move.five ? AM_MOST : AM_COPIES); a.amBorn = a.t0 + AM_BORN; if (a.move.five) { F.amFive = true; if (F.amFiveT == null) F.amFiveT = a.t0 + AM_BORN; } }
    if (a && a.actor === actor && a.move.amSwap) { amPlaces(F, a, 0, true); actor.haste = Math.max(actor.haste || 0, 1); actor.slow = 0; a.hasted = true; }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const r = fu0(F), a = F.act;
    if (a && a.amBorn != null && F.t >= a.amBorn) { a.amBorn = null; if (!a.actor.down) amBirth(F, a); }
    if (F.phase === 'menu' && F.turn && F.turn.amBury) amDugOut(F, F.turn);          // (their turn has come: they dig themselves out)
    return r;
  };
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    const copy = amCp(u), was = u.down;
    if (copy && dmg > 0 && !was) dmg = u.hp;
    const r = fh0(F, u, dmg);
    if (copy && !was && u.down) { u.amFell = F.t; u.marks = 0; fightEmit(F, 'amBurst', { unit: u, by: amOf(F) }); }
    if (amIs(u)) { if (u.down && !was) for (const c of amUp(F)) { fh0(F, c, c.hp); c.amFell = F.t; fightEmit(F, 'amBurst', { unit: c, by: u, last: true }); } else amMirror(F); }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    // a copy's bite turned aside perfectly: the copy bursts on the blade
    if (b.body != null && b.def.copy && b.grade === 'clean' && b.key !== 'dodge') { const c = F.units.find(u => u.id === b.body); if (c && !c.down) fightHurt(F, c, c.hp); }
    // Lights Out: a spark struck in the dark
    if (a.id === 'amDark' && !b.def.wide && b.grade === 'clean') { const u = b.tgt; if (u && !a.amLit.includes(u.id)) { a.amLit.push(u.id); for (const w of a.blows) if (w.def.wide && w.tgt === u) w.def = Object.assign({}, w.def, { str: w.def.str * 0.65 }); } }
    // Ash Burial taken in full: in it to the waist
    if (b.def.bury && b.grade !== 'clean' && b.grade !== 'good' && !b.sidestep) { const u = b.tgt || a.target; if (u && !u.down && u.side === 'hero') { u.amBury = { t: F.t }; fightEmit(F, 'amBury', { unit: u }); } }
    if (amOf(F)) amMirror(F);
    return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { return out && out.amBury ? false : sw0(F, out, inn); };          // (nobody can pull them out)
}
function amDugOut(F, u) { u.amBury = null; fightEmit(F, 'amDugOut', { unit: u }); }
// a copy drops nothing
if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => !amCp(u)), ...rest); }; }

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks amAuto)
// Aim at the lit eyes. A move on every enemy bursts the copies on the way, which is worth something.
function amAuto(F, u, id, m, t) {
  if (!t || m.ally) return 0; const n = amUp(F).length; let v = 0;
  if (amCp(t) && !t.down) v -= 900;
  if (amIs(t) && !t.down && n && (m.all || m.spread)) v += 70 * n;
  return v;
}

// ---------------------------------------------------------------- her icon and words (main.js unitStatuses asks amStatuses)
function amStatuses(F, u, add) { if (u.amBury && !u.down) add('amBury'); if (!u.down && (amIs(u) || amCp(u)) && amUp(F).length) add('amThree'); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'amThree', name: 'Copies', icon: 'amThree', short: 'Only one of them is real: the one with lit eyes, a shadow and a torn ear. Any hit bursts a copy.',
    full: 'The Ash Mother has made copies of herself out of ash. The real one has lit eyes, a shadow and a torn ear. From half health the copies\' eyes glow a little too. Hitting a copy bursts it and does no damage to her. A copy\'s own attack is weak, and blocking it perfectly bursts the copy. She has three tails, and each copy that is out uses one up.' };
  const b = { id: 'amBury', name: 'Buried', icon: 'amBury', short: 'Can\'t be swapped out until their next turn.',
    full: 'Buried in ash up to the waist. A buried fighter can\'t be swapped out until their next turn starts. Block Ash Burial in time and it won\'t happen.' };
  for (const x of [e, b]) { GLOSSARY.push(x); if (typeof GLOSS !== 'undefined') GLOSS[x.id] = x; }
}

// ---------------------------------------------------------------- her parts
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.ashPelt = { name: 'Ash Pelt', rar: 1, kind: 'part', from: 'ashmother' };
  ITEMS.tornEar = { name: 'Torn Ear', rar: 2, kind: 'part', from: 'ashmother' };
  ITEMS.litEye = { name: 'Lit Eye', rar: 3, kind: 'part', from: 'ashmother' };
  DROPS_OF.ashmother = ['ashPelt', 'tornEar', 'litEye'];
}
