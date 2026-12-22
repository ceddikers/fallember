'use strict';
// FALLING EMBERS (plan 52, area 3 act 1's rule; plan 54 section 1). Data and engine only (tools/check.js loads it in Node); drawn in
// js/foes/emberfall.js. Every name starts with emf.
//
// The torn sky drips. Live embers drift down between the party and the foes and lie there glowing.
//  - One comes down as the fight starts and one more every round (a round: as many turns as there are fighters standing).
//  - On their turn a fighter can catch one, once, without using the turn up: it hops up at them and one press catches it.
//    Clean: EMF_CLEAN Focus. In time: EMF_GOOD. Missed: it burns their fingers and drops back where it was.
//  - The foes want them too: the Cinder Picker throws what she picks up, the Glowmaw eats them. They go for the nearest.
//  - So every turn has a question: is it worth the press, and who is next on the turn strip?
// Only in fights with someone who wants them (KITS[kind].wantsEmbers) or with def.embers.

const EMF_MAX = 3, EMF_PER = 1, EMF_CLEAN = 2, EMF_GOOD = 1, EMF_FALL = 1.15;
const EMF_SLOTS = [[334, 12], [372, -12], [300, -10], [388, 14], [318, 22], [352, 2]];          // where they can lie: x, and y from the line

Object.assign(MOVES, {
  // the catch: the same small throw as an item, the other way round. It's over in under a second and takes no turn
  emberCatch: {
    name: 'Catch an Ember', who: 'hero', ranged: true, ally: true, noCut: true, delay: 0, self: true, embers: true,
    hint: 'An ember hops up at you: press as it reaches your hand. Clean gives 2 Focus, in time gives 1. It doesn\'t use up your turn, but you can only do it once a turn',
    lead: [[0.2, 'tossW', 0.2]],
    blows: [{ at: 0.78, input: 'act', wt: 0, beat: true, keys: [[-0.14, 'tossW', 0.1], [0, 'toss', 0.14, 'in'], [0.14, 'tossF', 0.14, 'out']] }],
    tail: [[0.42, 'idle', 0.24]], end: 0.44,
  },
});

const emfLive = F => (F && F.emf && F.emf.on ? F.emf.L : []);
// (one a foe is already on its way to is left to it, and one still high up is out of everybody's reach. soon: seconds until it's wanted)
const emfFree = (F, soon = 0.8) => emfLive(F).filter(e => !e.by && e.land <= F.t + soon);
const emfNear = (F, x) => emfFree(F).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x) || a.id - b.id)[0] || null;
const emfCan = (F, u) => !!(u && u.side === 'hero' && !u.down && F.phase === 'menu' && F.turn === u && u.emfTurn !== F.stats.turns && emfFree(F, 0.1).length);

// one comes down. from: where it flies in from (a cough, a spilled pan); without it, out of the sky
function emfDrop(F, from, why) {
  const E = F.emf; if (!E || !E.on || E.L.length >= EMF_MAX) return null;
  const taken = new Set(E.L.map(e => e.slot)), S = EMF_SLOTS.map((_, i) => i).filter(i => !taken.has(i) && !E.L.some(e => Math.abs(EMF_SLOTS[i][0] - e.x) < 26 && Math.abs(EMF_SLOTS[i][1] - e.y + FIGHT_Y) < 14));
  if (!S.length) return null;
  const slot = S[Math.floor(E.rng() * S.length)], e = { id: ++E.n, slot, x: EMF_SLOTS[slot][0], y: FIGHT_Y + EMF_SLOTS[slot][1], t0: F.t, land: F.t + (from ? 0.55 : EMF_FALL), from: from || null, by: null };
  E.L.push(e); fightEmit(F, 'emfDrop', { e, why: why || 'sky' }); return e;
}
// it's gone: caught, scooped or eaten
function emfTake(F, e, how, unit) {
  const E = F.emf; if (!E || !e) return false; const i = E.L.indexOf(e); if (i < 0) return false;
  E.L.splice(i, 1); fightEmit(F, 'emfTake', { e, how, unit }); return true;
}
// the catch, from the menu (and from the bots)
function emfCatch(F, id) {
  const u = F.turn; if (!emfCan(F, u)) return false;
  const e = (id != null && emfFree(F).find(q => q.id === id)) || emfNear(F, u.x); if (!e) return false;
  u.emfTurn = F.stats.turns; e.by = u.id; F.inputs.push([F.t, 'ember', e.id]);
  fightStart(F, u, 'emberCatch', u);
  const a = F.act; a.emf = e; a.free = true; a.hasted = true;
  return true;
}

{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), on = !!def.embers || F.units.some(u => KITS[u.kind].wantsEmbers);
    F.emf = { on, L: [], n: 0, left: 0, rng: makeRng((Math.imul((F.seed || 1) + 77, 2654435761)) >>> 0), caught: 0 };
    return F;
  };
  // a round: as many turns as there are fighters standing
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const r = nt0(F), E = F.emf;
    if (E && E.on && !F.over && --E.left < 0) { E.left = Math.max(1, Math.round(F.units.filter(u => !u.down && !u.passive).length / EMF_PER)) - 1; emfDrop(F); }
    return r;
  };
  // the press. It is a beat: judged, and nothing lands
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    if (a.id === 'emberCatch' && a.emf) {
      const e = a.emf, u = a.actor, g = b.grade, n = g === 'clean' ? EMF_CLEAN : g === 'good' ? EMF_GOOD : 0; a.emf = null; e.by = null;
      if (n) { const f0 = u.focus; fightGain(u, n); F.emf.caught++; emfTake(F, e, 'caught', u); fightEmit(F, 'emfCaught', { unit: u, n: u.focus - f0, grade: g }); }
      else { e.t0 = F.t; e.land = F.t + 0.45; e.from = { x: u.x + 14, y: u.y - 30 }; fightEmit(F, 'emfMiss', { unit: u, e }); }
    }
    return r;
  };
  // and it's still their turn: straight back to the menu
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, r = fe0(F);
    if (a && a.id === 'emberCatch' && F.phase === 'gap' && !a.actor.down) { F.phase = 'menu'; F.turn = a.actor; }
    return r;
  };
  // a foe going for one (m.takes: the second of the move it gets there). The move knows which from the start: a.emf
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const m = MOVES[moveId], e = m && m.takes ? emfNear(F, actor.x) : null;
    const r = fs0(F, actor, moveId, target);
    if (e && F.act && F.act.actor === actor) { F.act.emf = e; F.act.emfAt = F.act.emfGo = F.act.t0 + m.takes; e.by = actor.id; }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    for (const e of emfLive(F)) if (e.by && !(a && a.emf === e && !a.actor.down)) e.by = null;          // (whoever was after it was stopped)
    if (a && a.emfAt && F.t >= a.emfAt) { const e = a.emf; a.emfAt = null; if (!a.actor.down && e && emfTake(F, e, 'foe', a.actor) && KITS[a.actor.kind].gotEmber) KITS[a.actor.kind].gotEmber(F, a.actor, a); }
    return fu0(F);
  };
}

// ---------------------------------------------------------------- auto-battle and the test bots: an ember in reach is worth the press
{
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, u = F.turn;
    if (F.phase === 'menu' && u && u.side === 'hero' && u.focus < FOCUS_MAX && emfCan(F, u) && !F.script) {
      if (B.emfAt == null) B.emfAt = F.t + 0.3;
      if (F.t < B.emfAt) return;
      B.emfAt = null; if (emfCatch(F)) return;
    } else B.emfAt = null;
    return bs0(B);
  };
}
if (typeof autoChoose === 'function') {
  const ac0 = autoChoose;
  autoChoose = function (F) { const u = F.turn; if (u && u.focus < FOCUS_MAX && emfCan(F, u) && emfCatch(F)) return { cmd: 'ember' }; return ac0(F); };
}

if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'embers', name: 'Falling Embers', icon: 'burn', short: 'Catch one on your turn for Focus, before an enemy gets it.', full: 'Embers fall between you and the enemies, one at the start and one more each round. On your turn, catch one with a press: a clean press gives 2 Focus, a press in time gives 1. It doesn\'t use up your turn, and you can do it once a turn. Some enemies pick them up or eat them, so an ember you leave can come back at you.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
