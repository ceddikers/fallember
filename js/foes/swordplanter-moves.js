'use strict';
// THE SWORD PLANTER (area 3 act 3, plan 54 section 5): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/swordplanter.js.
// Every name of his own starts with spl.
//
// A gardener in a wide straw hat with a basket of old swords on his back. He plants them, waters them with embers, and waits.
//
// HIS RULE: A SWORD FOR EVERYONE.
//  - every sword standing in the floor adds a blow to each move his friends make: it jumps out of the ground at the end and cuts (three at most);
//  - his own Pull One Up hits 20% harder for each one standing;
//  - a move of yours that hits every foe knocks them all over.
//
//   splPlant    Plant          He tips the can over the floor by your feet, and a sword comes up (1.45). It stays.
//   splAnother  Another        Two out of the basket, one thrown at each of two of you (1.2, 1.65). One of them stays standing.
//   splLean     Lean On It     The can round the side of your head (1.0), and then all his weight behind the basket (1.55).
//   splPull     Pull One Up    He pulls one up and it comes up swinging (1.5).

const SPL_MAX = 3, SPL_MORE = 0.2, SPL_CUT = 0.26, SPL_GAP = 0.46;
Object.assign(MOVES, {
  splPlant: {
    name: 'Plant', who: 'swordplanter', ranged: true, delay: 0.95, plants: 1,
    lead: [[0.44, 'spTipA', 0.42], [0.9, 'spPour', 0.4]],
    blows: [{ at: 1.45, input: 'guard', wt: 6, str: 0.85, keys: [[-0.3, 'spPourB', 0.2], [0, 'spLook', 0.2, 'out']] }],
    tail: [[0.4, 'spLook', 0], [0.86, 'idle', 0.44]], end: 0.9,
  },
  splAnother: {
    name: 'Another', who: 'swordplanter', ranged: true, spread: 'random', delay: 1, plants: 1,
    lead: [[0.4, 'spBack', 0.38], [0.8, 'spBackB', 0.34]],
    blows: [{ at: 1.2, input: 'guard', wt: 5, str: 0.7, keys: [[-0.22, 'spToss', 0.16, 'in'], [-0.06, 'spTossF', 0.14, 'out']] }, { at: 1.65, input: 'guard', wt: 5, str: 0.7, keys: [[-0.36, 'spBackB', 0.1], [-0.22, 'spToss', 0.14, 'in'], [-0.06, 'spTossF', 0.14, 'out']] }],
    tail: [[0.3, 'spTossF', 0], [0.8, 'idle', 0.46]], end: 0.84,
  },
  splLean: {
    name: 'Lean On It', who: 'swordplanter', reach: 32, delay: 1,
    lead: [[0.4, 'spWalk', 0.36], [0.76, 'spCanA', 0.34]],
    blows: [{ at: 1.0, input: 'guard', wt: 5, str: 0.65, keys: [[0, 'spCan', 0.18, 'in'], [0.13, 'spCanF', 0.12, 'out']] }, { at: 1.55, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.24, 'spTurn', 0.18], [0, 'spBump', 0.18, 'in'], [0.14, 'spBumpF', 0.14, 'out']] }],
    tail: [[0.4, 'spBumpF', 0], [1.0, 'spHome', 0.56, 'lin'], [1.32, 'idle', 0.32]], end: 1.34,
  },
  splPull: {
    name: 'Pull One Up', who: 'swordplanter', reach: 46, delay: 1.1, pulls1: true,
    lead: [[0.42, 'spWalk', 0.38], [0.82, 'spGrip', 0.36], [1.2, 'spHeave', 0.36]],
    blows: [{ at: 1.5, input: 'guard', wt: 10, str: 1.2, big: true, keys: [[0, 'spRip', 0.2, 'in'], [0.16, 'spRipF', 0.16, 'out']] }],
    tail: [[0.4, 'spRipF', 0], [1.04, 'spHome', 0.6, 'lin'], [1.36, 'idle', 0.32]], end: 1.38,
  },
});
const splIs = u => !!u && u.kind === 'swordplanter', splN = F => (F && F.spl) || 0;
KITS.swordplanter = { name: 'The Sword Planter', art: 'swordplanter', hp: 1380, stats: { str: 59, mag: 50, def: 18, res: 16, spd: 28 }, stagger: 40, weak: ['fire'], resist: ['frost', 'water'],
  wound: true, moves: ['splPlant', 'splAnother', 'splLean', 'splPull'],
  ai: (F, u) => { const m = u.mem, n = splN(F), L = (n < SPL_MAX ? ['splPlant', 'splPlant'].concat(F.living('hero').length > 1 ? ['splAnother'] : []) : []).concat(n ? ['splPull'] : [], ['splLean']).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.swordplanter = { name: 'The Sword Planter', field: 'woundin', heroes: H(), enemies: [{ kind: 'swordplanter', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.swordplanterAct = withParty(FIGHTS.swordplanter, two, []); FIGHTS.swordplanterTwo = Object.assign({}, FIGHTS.swordplanterAct, { enemies: [{ kind: 'cantor', x: 494, y: FIGHT_Y - 26 }, { kind: 'swordplanter', x: 440, y: FIGHT_Y + 12 }], splStart: 2 }); FIGHTS.swordplanterFull = Object.assign({}, FIGHTS.swordplanterAct, { splStart: 2 }); }
}
function splSet(F, n, how, unit) { const was = splN(F); F.spl = clamp(n, 0, SPL_MAX); if (F.spl !== was) fightEmit(F, 'splSet', { n: F.spl, was, how, unit }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); F.spl = def.splStart || 0; return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (splIs(actor) && moveId === 'splPull' && !splN(F)) moveId = 'splLean'; const n = splN(F), r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor) return r;
    if (splIs(actor)) { a.splHad = n; if (a.move.pulls1) splSet(F, n - 1, 'pulled', actor); return r; }
    // his friends: each sword standing comes out of the ground after the move's own last blow
    if (n && actor.side === 'enemy' && a.blows.length && a.blows.every(b => b.input === 'guard')) {
      const L0 = a.blows[a.blows.length - 1].L, H = F.living('hero'); for (let i = 0; i < n; i++) { const L = L0 + SPL_GAP * (i + 1); a.blows.push(Object.assign({}, a.blows[0], { def: { at: L - a.t0, input: 'guard', wt: 3, str: SPL_CUT, spl: i, keys: [] }, i: a.blows.length, input: 'guard', L, open: L - SPL_GAP + 0.02, tgt: H[Math.floor(F.rng() * H.length)], grade: null })); }
      a.splFrom = a.blows.length - n; fightEmit(F, 'splUp', { act: a, n });
    }
    return r;
  };
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, m === MOVES.splPull && splIs(from) ? mul * (1 + SPL_MORE * (from.splWas || 0)) : mul, K); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (splIs(a.actor)) a.actor.splWas = a.splHad || 0; const seen = b.splSeen, r = fr0(F, a, b); b.splSeen = !!b.grade; if (seen || !b.grade) return r;
    if (splIs(a.actor) && a.move.plants && b.i === a.blows.length - 1 && !a.actor.down) splSet(F, splN(F) + 1, 'planted', a.actor);
    if (a.actor.side === 'hero' && a.move.all && b.grade !== 'miss' && !b.def.beat && splN(F)) splSet(F, 0, 'over', a.actor);
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'splHas', name: 'Planted Swords', icon: 'splHas', short: 'Each one adds a hit to his friends\' moves. A move that hits every enemy knocks them over.', full: 'The Sword Planter has swords standing in the floor, three at most. Each one adds one more small hit at the end of every move his friends make, and makes his own Pull One Up hit 20% harder. Any move of yours that hits every enemy knocks them all over.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function splStatuses(F, u, add) { if (splIs(u) && !u.down && splN(F)) add('splHas', splN(F)); }
function splAuto(F, u, id, m, t) { const n = splN(F); return n && m.all ? 14 * n : splIs(t) && !m.ally && F.living('enemy').length > 1 ? 10 : 0; }
