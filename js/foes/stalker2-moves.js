'use strict';
// THE MIRE STALKER: STILL WATER (plan 30, docs/plan/30-enemy-audit.md 5.2, "Mire Stalker: still water"). Its rule, its
// counter move, its mind and the engine hooks (data and engine only: tools/check.js loads this file in Node). How it
// looks is js/foes/stalker2-fx.js.
//
// The act's other two foes go into the mist to hide. This one goes into it to wait. In its mist (stance msMist; its
// Evasion stays as before) it stands on one leg, beak level, perfectly still: a heron over still water.
//  - A blow from up close that lands on it while it stands still is answered at once: before its own turn comes, it
//    snaps out of the stillness into a Spear Lunge at whoever struck it (guarded as usual). Its own turn keeps its place.
//  - A spell or an arrow doesn't wake it (moves that are ranged, casts, or more magic than might).
//  - The question: hit it now and eat the lunge, or wait for it to come out (its next turn) and hit it after.

Object.assign(MOVES, {
  // The counter: no long coil this time. It was already poised. The foot comes down and the crest flares as the
  // wings lift; one beat hops it forward out of the mist; it lands sunk on its heels in the coil, and the whole bird
  // goes in behind the beak. Same lunge, same blow, same way home.
  swLunge: {
    name: 'Spear Lunge', who: 'stalker', reach: 82, delay: 1.4, fromStance: true, swCounter: true,
    lead: [[0.1, 'swWake', 0.1, 'out'], [0.36, 'swHop', 0.22, 'in']],
    blows: [
      { at: 1.1, input: 'guard', wt: 12, str: 1.35, wind: -0.76, sfx: 'msCoil', body: true, lunge: true,
        keys: [[-0.44, 'swLand', 0.3, 'out'], [-0.3, 'lgCoil3', 0.14], [-0.07, 'lgLeap', 0.23, 'in'], [0, 'lgStrike', 0.07, 'lin'], [0.18, 'lgStrikeF', 0.18, 'out']] },
    ],
    tail: [[0.46, 'lgYank', 0.24], [0.68, 'bkGather', 0.22], [0.9, 'bkLeap', 0.22, 'in'], [1.16, 'bkGlide', 0.26, 'lin'], [1.42, 'bkLand', 0.26, 'out'], [1.66, 'home', 0.22]], end: 1.68,
  },
});
// (Hide in Mist ends standing up on one leg, not sunk: the last key eases longer)
{
  const L = MOVES.msHide.lead, n = L.length;
  MOVES.msHide.lead = L.slice(0, n - 1).concat([[L[n - 1][0] + 0.2, 'msMist', 0.5]]);
  MOVES.msHide.end = L[n - 1][0] + 0.2;
}

// ---------------------------------------------------------------- the rule
const swStill = u => !!(u && u.kind === 'stalker' && u.stance === 'msMist' && !u.down && !u.broken);
// a blow from up close: not a ranged move (arrows, songs, her spells), not a cast, more might than magic, not a pair scene
const swClose = (m, d) => !m.ranged && m.kind !== 'cast' && !m.pair && !fxSpell(m) && !d.arrow && (d.str || 0) > (d.mag || 0);
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const foe = a.actor.side === 'hero' ? a.target : null, still = swStill(foe);
    const r = fr0(F, a, b);
    // it lands (in time, not dodged, some damage through) while it stands still: it will answer the one who struck it
    if (still && !F.script && b.dmg > 0 && !foe.down && !foe.broken && swClose(a.move, b.def) && !foe.mem.swBy) {
      foe.mem.swBy = a.actor; foe.mem.swT = F.t;
      fightEmit(F, 'swWake', { unit: foe, by: a.actor });
    }
    return r;
  };
}
{
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    fe0(F);
    if (!a || F.over) return;
    // the party's move is over: the counter comes now, before anyone else's turn; its own turn keeps its place
    if (a.actor.side === 'hero') for (const u of F.units) {
      const m = u.mem;
      if (u.kind !== 'stalker' || !m || !m.swBy) continue;
      if (u.down || u.broken || fxHelpless(u)) { m.swBy = null; continue; }
      if (m.swNext == null) m.swNext = u.next;
      u.next = F.now;
    }
    // its counter is over: its own turn comes when it would have
    if (a.move.swCounter && a.actor.mem.swNext != null) { a.actor.next = Math.max(a.actor.mem.swNext, F.now + 0.01); a.actor.mem.swNext = null; }
  };
}
{
  const ai0 = KITS.stalker.ai;
  KITS.stalker.ai = function (F, u) { return u.mem.swBy ? 'swLunge' : ai0(F, u); };
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    // the counter goes at whoever struck it (if they still stand on the stage)
    if (actor.kind === 'stalker' && moveId === 'swLunge') {
      const by = actor.mem.swBy; actor.mem.swBy = null;
      if (by && !by.down && F.units.includes(by) && !by.off) target = by;
    }
    return fs0(F, actor, moveId, target);
  };
}
KITS.stalker.stillWater = true;
// test fight: one Stalker already standing still in its mist, the hero to strike first (film with &first=hero)
FIGHTS.swStill = Object.assign({}, FIGHTS.stalker, { name: 'Still Water', swStill: true });
FIGHTS.swStill2 = { name: 'Still Water', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }, { kind: 'mage', x: 186, y: FIGHT_Y - 30 }], enemies: [{ kind: 'stalker', x: 452, y: FIGHT_Y }], swStill: true };
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def.swStill) for (const u of F.units) if (u.kind === 'stalker') u.stance = 'msMist';
    return F;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks swAuto)
// Don't hit it up close while it stands still: a blow from up close costs about a lunge (guarded or not, it is a turn
// of its given away). Spells and arrows are worth the same as ever.
function swAuto(F, u, id, m, t) {
  if (!swStill(t) || m.ally || !(m.blows || []).some(b => swClose(m, b))) return 0;
  const hit = fightDamage(t, u, MOVES.swLunge.blows[0], MOVES.swLunge, 1, F.K);
  return -(hit * 0.8 + 80);
}

// ---------------------------------------------------------------- its status icon (main.js unitStatuses asks swStatuses)
function swStatuses(F, u, add) { if (swStill(u)) add('stillWater'); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'stillWater', name: 'Still Water', icon: 'stillWater', short: 'It stands still in its mist. Hit it up close and it lunges back at once. Spells and arrows are safe.',
    full: 'A Mire Stalker in its mist stands on one leg and does not move. A blow from up close that lands on it is answered at once with its Spear Lunge, before its own turn. Spells and arrows do not wake it. Or wait: it comes out of the mist on its next turn.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}
function swIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.stillWater) return;
  STATUS_ART.stillWater = { pal: { a: '#f2fdff', b: '#8fd0ee', c: '#3a6a88', d: '#14263a' }, rows: ['...a...', '..aba..', '..aba..', '...b...', '.......', 'cbbabbc', '.dcccd.'] };
}
swIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', swIcons);
