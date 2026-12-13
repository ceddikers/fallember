'use strict';
// THE SHROUDED MAN (plan 48): his moves, kit, rule, mind and test fights (data and engine only: tools/check.js loads this file in Node).
// Drawn in js/foes/shroud.js; effects and sounds in shroud-fx.js (on foot) and shroud2-fx.js (the change and after).
//
// HIS RULE, ONE EYE. He can only watch one of them. As his turn ends his eye settles on one fighter (u.mem.watch). Whoever he watches
// does half damage to him and is answered at once (shrAnswer); everyone else is on his blind side and does 25% more. Swapped out, he has
// lost them: until his next turn he watches nobody. After the change the eye goes to whoever struck him last.
//
//   shrWalk    Walks Past          up to one of them and past, not looking. The cut is there when the last piece shuts (3.2)
//   shrReach   Long Reach          the sword opened across the stage through them, and back the same way (1.05, 1.98)
//   shrHand    Close the Hand      the five pieces in a ring round them, one for each finger he folds (1.5, 1.92, 2.34, 2.76, and the last
//                                  when he feels like it)
//   shrWhich   Which One           three of him, one after another, any order. Two are only night; the real one's eye shines (one blow)
//   shrStar    Star in the Hand    a star pulled down into the steel hand, dragged along the ground, put through them (2.0)
//   shrDark    Between the Stars   night over everything; he is the stars that go out. Three cuts, any order (2.1, 3.0, 3.9)
//   shrAnswer  The Answer          (only as an answer) one piece leaves the sword (0.85)

const shrIs = u => !!u && u.kind === 'shroud', shrB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o), SHR_SEEN = 0.5, SHR_BLIND = 1.25;
const shrHome = t => [[t, 'shHop0', 0.24], [t + 0.34, 'shHopU', 0.34, 'out'], [t + 0.62, 'shHopL', 0.28, 'in'], [t + 1, 'idle', 0.38]];
const SHR_CLK = [-0.6, -0.46, -0.32, -0.18, 0];          // the five pieces shutting
Object.assign(MOVES, {
  shrWalk: {
    name: 'Walks Past', who: 'shroud', reach: 46, delay: 1.2,
    lead: [[0.2, 'shW0', 0.2], [1.72, 'shPs0', 1.5, 'lin'], [2.02, 'shPsA', 0.3, 'lin'], [2.16, 'shPsB', 0.14, 'lin'], [2.34, 'shPsC', 0.18, 'lin'], [2.5, 'shPs1k', 0.16, 'out']],
    blows: [shrB(3.2, SHR_CLK.map((d, i) => [d, 'shPs' + (i + 2) + 'k', 0.05, 'in']), { wt: 12, str: 1.25, big: true, past: true })],
    tail: [[0.6, 'shPs6k', 0], [0.84, 'shPsJ', 0.22], [1.14, 'shPsU', 0.3, 'out'], [1.36, 'shPsV', 0.22, 'lin'], [1.62, 'shHopL', 0.26, 'in'], [2, 'idle', 0.38]], end: 1.75,
  },
  shrReach: {
    name: 'Long Reach', who: 'shroud', ranged: true, delay: 1,
    lead: [[0.42, 'shRcW', 0.4], [0.74, 'shRcW', 0], [0.86, 'shRc', 0.12, 'in'], [0.88, 'shRcO', 0.02]],
    blows: [shrB(1.05, [[0.2, 'shRcO', 0]], { wt: 6, str: 0.6, reach: 0 }), shrB(1.98, [[-0.36, 'shRcO', 0], [-0.22, 'shRcP', 0.14, 'out']], { wt: 8, str: 0.75, reach: 1 })],
    tail: [[0.3, 'shRcP', 0], [0.32, 'shRcE', 0.02], [0.6, 'shRcE', 0], [1.05, 'idle', 0.45]], end: 0.95,
  },
  shrHand: {
    name: 'Close the Hand', who: 'shroud', ranged: true, delay: 1.3, plan: (F, a) => shrHandPlan(F, a),
    lead: [[0.4, 'shHdW', 0.38], [0.62, 'shHdW', 0], [0.64, 'shHdO', 0.02], [1.3, 'shHdO', 0]],
    blows: [0, 1, 2, 3, 4].map(i => shrB(1.5 + i * 0.42, [[-0.14, i ? 'shHd' + i : 'shHdO', 0], [0, 'shHd' + (i + 1), i === 4 ? 0.1 : 0.13, 'in']], { wt: i === 4 ? 9 : 3, str: i === 4 ? 0.75 : 0.3, big: i === 4, finger: i })),
    tail: [[0.42, 'shHd5', 0], [0.66, 'shHdB', 0.22], [0.92, 'shHdB', 0], [0.94, 'shHdG', 0.02], [1.4, 'idle', 0.46]], end: 1.3,
  },
  shrWhich: {
    name: 'Which One', who: 'shroud', reach: 40, delay: 1.2, plan: (F, a) => shrWhichPlan(F, a),
    lead: [], blows: [shrB(3, [], { wt: 11, str: 1.15, big: true, body: true, which: true })], tail: [[0.22, 'shWcF', 0.2, 'out'], ...shrHome(0.62)], end: 1.6,
  },
  shrStar: {
    name: 'Star in the Hand', who: 'shroud', reach: 40, delay: 1.5,
    lead: [[0.45, 'shStU', 0.44], [0.98, 'shStU', 0], [1.1, 'shStC', 0.12, 'out'], [1.46, 'shStL', 0.34], [1.62, 'shStL', 0], [1.96, 'shStR', 0.34, 'in']],
    blows: [shrB(2.06, [[0, 'shSt', 0.1, 'lin'], [0.1, 'shStH', 0.1, 'out']], { wt: 15, str: 0.7, mag: 0.8, big: true, body: true, star: true })],
    tail: [[0.6, 'shStH', 0], ...shrHome(0.95)], end: 1.95,
  },
  shrDark: {
    name: 'Between the Stars', who: 'shroud', reach: 44, spread: 'row', mix: true, walks: true, delay: 1.5, signature: true, plan: (F, a) => shrTrim(F, a),
    lead: [[0.4, 'shDkC', 0.4], [0.6, 'shDkC', 0], [0.86, 'shDkO', 0.22, 'out'], [1.3, 'shDkO', 0]],
    blows: [0, 1, 2].map(i => shrB(2.2 + i * 0.95, [[-0.42, 'shDkA', i ? 0.34 : 0.5], [-0.16, 'shDkB', 0.26], [-0.08, 'shDkE', 0.08], [0, 'shDk', 0.07, 'in'], [0.16, 'shDkF', 0.14, 'out']], { wt: 7, str: 0.8, body: true, dark: i })),
    tail: [[0.7, 'shDkH', 0.5], [1.1, 'shDkO', 0.38], [1.5, 'shDkR', 0.36], [1.95, 'idle', 0.42]], end: 1.8,
  },
  shrAnswer: {
    name: 'The Answer', who: 'shroud', ranged: true, delay: 0.5, aimAt: (F, u) => F.units.find(h => h.id === u.mem.answer && h.side === 'hero' && !h.down),
    lead: [[0.2, 'shAnL', 0.16], [0.46, 'shAnW', 0.22], [0.62, 'shAn', 0.1, 'in'], [0.64, 'shAnO', 0.02]],
    blows: [shrB(0.85, [[0, 'shAnO', 0]], { wt: 5, str: 0.6, answer: true })], tail: [[0.42, 'shAnO', 0], [0.44, 'shAn', 0.02], [0.9, 'idle', 0.44]], end: 0.85,
  },
});
function shrTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
// the last finger: four are down, and he waits
function shrHandPlan(F, a) { const b = a.blows[4]; b.L += 0.2 + 0.5 * F.rng(); }
// which of the three is him: 0 comes first, 2 last. a.shrW: { real, slot: [when each one's cut lands] }
const SHR_WT = [2.15, 2.85, 3.55];
function shrWhichKeys(L, t0) { return [[t0 + 0.35, 'shWcS', 0.34], [t0 + 0.55, 'shWcS', 0], [t0 + 0.8, 'shWcO', 0.24, 'out'], [t0 + 1, 'shWcO', 0], [Math.max(t0 + 1.55, L - 1.2), 'shWcA', 0.55], [L - 0.5, 'shWcH', 0.3], [L - 0.26, 'shWcL', 0.2], [L - 0.06, 'shWcR', 0.17, 'in'], [L, 'shWc', 0.06, 'lin']].sort((p, q) => p[0] - q[0]); }
function shrWhichPlan(F, a) { const real = Math.floor(F.rng() * 3), b = a.blows[0]; a.shrW = { real, slot: SHR_WT.map(s => a.t0 + s) }; b.L = a.shrW.slot[real]; a.callKeys = shrWhichKeys(b.L, a.t0); }

// ---------------------------------------------------------------- his mind
function shrAi(F, u) {
  const m = u.mem, go = id => { m.last2 = m.last; m.last = id; return id; };
  if (m.answer != null) { if (F.living('hero').some(h => h.id === m.answer)) return 'shrAnswer'; m.answer = null; }
  m.n = (m.n || 0) + 1; if (m.n === 1) return go('shrReach'); if (m.n === 2) return go('shrWalk');
  const ids = ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrDark'].filter(q => q !== m.last && q !== m.last2); return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.shroud = { name: 'The Shrouded Man', art: 'shroud', bossy: true, hp: 14000, stats: { str: 62, mag: 50, def: 20, res: 20, spd: 38, eva: 0 }, stagger: 60, weak: [], resist: [],
  moves: ['shrWalk', 'shrReach', 'shrHand', 'shrWhich', 'shrStar', 'shrDark', 'shrAnswer'], ai: shrAi };
FIGHTS.shroud = { name: 'The Shrouded Man', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'shroud', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.shroudAct = withParty(FIGHTS.shroud, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the eye, in the engine (wrapped, not edited)
// who he can see; nobody, when the one he was watching has gone
const shrSees = (F, u) => (u.mem && u.mem.watch != null && F.units.find(h => h.side === 'hero' && h.id === u.mem.watch && h.kind === u.mem.watchK && !h.down)) || null;
function shrLook(F, u, h, how) { const was = shrSees(F, u); u.mem.watch = h ? h.id : null; u.mem.watchK = h ? h.kind : null; if (h !== was) fightEmit(F, 'shrLook', { unit: u, at: h, how }); }
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    const F = fightDamage.F, r = fd0.apply(this, arguments); if (!shrIs(to) || !F || !from || from.side !== 'hero' || !(r > 0) || !F.act || F.act.actor.side !== 'hero') return r;          // (a counter is his own blow turned back: the eye has nothing to do with it)
    const s = shrSees(F, to); return Math.max(1, Math.round(r * (s && s.id === from.id ? SHR_SEEN : SHR_BLIND)));
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const k = fightDamage.F; fightDamage.F = F; try { return fr0(F, a, b); } finally { fightDamage.F = k; } };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F); if (!u || F.over) return r;
    if (shrIs(u) && !u.down) {
      if (a.id === 'shrAnswer') { u.mem.answer = null; if (u.mem.ansNext != null) u.next = Math.max(u.mem.ansNext, F.now + 0.01); u.mem.ansNext = null; return r; }
      if (u.broken) { shrLook(F, u, null); return r; }
      const hs = F.living('hero'), was = shrSees(F, u), L = hs.length > 1 ? hs.filter(h => h !== was) : hs; if (!u.shrWing || !was) shrLook(F, u, L[Math.floor(F.aimRng() * L.length)] || null, 'turn');
    } else if (u.side === 'hero' && !a.move.ally && a.blows.some(b => !b.def.beat && !b.def.item && (b.def.str || b.def.mag))) {
      for (const s of F.living('enemy')) { if (!shrIs(s) || s.broken) continue; if (a.target !== s && !a.move.all && !a.blows.some(b => b.def.all)) continue;
        const seen = shrSees(F, s); if (seen === u && s.mem.answer == null && !u.down) { s.mem.answer = u.id; s.mem.ansNext = s.next; s.next = F.now; } else if (s.shrWing && seen !== u) shrLook(F, s, u, 'hit'); }
    }
    return r;
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const L = F.living('enemy').filter(s => shrIs(s) && shrSees(F, s) === out), ok = sw0(F, out, inn); if (ok) for (const s of L) { s.mem.watch = null; s.mem.answer = null; fightEmit(F, 'shrLook', { unit: s, at: null, how: 'lost' }); } return ok; };
}
