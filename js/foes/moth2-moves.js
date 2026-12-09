'use strict';
// THE LANTERN MOTH: THE LURE (plan 30, docs/plan/30-enemy-audit.md 5.2, "Lantern Moth (polish): the lure"). Its rule, its
// mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it looks is
// js/foes/moth2-fx.js.
//
// The lantern pulls. Moths to a flame, turned round: when its lantern swells in Lantern Drop's build, every fighter
// who is asleep sleepwalks one step toward it (a fighter awake is not moved). The Drop falls on a sleepwalker (the one
// nearest it): a sleeper can't guard, so they take it in full, and it burns. After the move they shuffle back to their
// place. Wake them first (Clearwater, or the healer's mends that clear harms).
// It ties its two harms together (the sleep dust and the drop) into one picture.
// (Its arrival swells the lantern too, the way it comes on in js/foes/moth.js; no one is asleep when a fight begins,
// so that swell draws no one.)

const lrOn = u => !!(u && u.kind === 'moth' && !u.down);
const lrSleepers = F => F.living('hero').filter(h => fxHas(h, 'sleep') && !h.off);
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    let walkers = null;
    if (lrOn(actor) && moveId === 'lmDrop' && !F.script) {
      walkers = lrSleepers(F);
      if (walkers.length) {
        // the one nearest the moth (furthest forward) is the one it falls on
        target = walkers.reduce((b, h) => (Math.abs(h.x - actor.x) < Math.abs(b.x - actor.x) ? h : b));
        for (const h of walkers) h.lrWalk = actor.id;
      }
    }
    const r = fs0(F, actor, moveId, target);
    if (walkers && walkers.length) { F.act.lrWalkers = walkers; fightEmit(F, 'lrLure', { unit: actor, walkers, target }); }
    return r;
  };
}
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && a.lrWalkers) {
      for (const h of a.lrWalkers) h.lrWalk = null;
      fightEmit(F, 'lrLureEnd', { unit: a.actor, walkers: a.lrWalkers });
    }
    return fe0(F);
  };
}
KITS.moth.lure = true;
// its mind: with someone asleep it goes for the lure half the time (it already leans on the drop then)
{
  const ai0 = KITS.moth.ai;
  KITS.moth.ai = (F, u) => (lrSleepers(F).length && F.rng() < 0.5 ? 'lmDrop' : ai0(F, u));
}
// test fight: the hero and the mage against one moth, the mage asleep (film with &wait=all&emove=lmDrop)
FIGHTS.lrLure = { name: 'The Lure', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'moth', x: 452, y: FIGHT_Y }], lrSleep: 'mage' };
FIGHTS.lrLure2 = Object.assign({}, FIGHTS.lrLure, { lrSleep: 'hero,mage' });
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.lrSleep) { const by = F.units.find(u => u.kind === 'moth'); for (const k of def.lrSleep.split(',')) { const h = F.units.find(u => u.kind === k); if (h) fightAfflict(F, h, 'sleep', { n: 3, by }); } }
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks lrAuto, lrAutoItem)
// Wake a sleeper before the drop: while a moth that can act stands, clearing sleep off someone is worth far more
// (the drop would fall on them in full and burn them).
function lrRisk(F) { return F.living('enemy').some(e => lrOn(e) && !fxHelpless(e)); }
function lrAuto(F, u, id, m, t) {
  if (!m.ally || !lrRisk(F)) return 0;
  let v = 0;
  for (const b of m.blows || []) {
    if (!b.cleanse && !b.cleanseOne) continue;
    for (const h of b.healParty || m.party ? F.living('hero') : [t]) if (fxHas(h, 'sleep')) v += 260;
  }
  return v;
}
function lrAutoItem(F, t, id) {
  return typeof POUCH !== 'undefined' && POUCH[id] && POUCH[id].cleanse && fxHas(t, 'sleep') && lrRisk(F) ? 260 : 0;
}
