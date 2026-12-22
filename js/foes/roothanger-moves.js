'use strict';
// THE ROOT HANGER (area 3 act 2, plan 54 section 4): its moves, kit, mind and test fights (data and engine only). Drawn in js/foes/roothanger.js. Every
// name of its own starts with rtg.
//
// A knot of roots hanging out of the bottom of a hill that has been pulled off the ground. There's a lit bulb on the end of every one.
//
// ITS RULE: IT HANGS OUT OF REACH.
//  - a sword from the floor does half to it. Arrows, spells, and anyone the pull has lifted do all of theirs;
//  - and it comes down by itself now and then: after Let Fall it lies on the floor until its next turn, and everybody can get at it.
//
//   rtgWhip   Root Whip    One root goes out and back over you (1.1, 1.6).
//   rtgDrip   Drip         The bulbs swell and let go, one over each of you (1.25, 1.7, 2.15). What lands burns the skin: Poison.
//   rtgReach  Reach Down   Two roots take you by the shoulders (1.15). Block that perfectly and it lets go; otherwise you go up with it and come
//                          down on your back (2.0).
//   rtgFall   Let Fall     It lets go of the hill, and all of it comes down on you (1.65).

Object.assign(MOVES, {
  rtgWhip: {
    name: 'Root Whip', who: 'roothanger', ranged: true, delay: 1,
    lead: [[0.4, 'rtDraw', 0.38], [0.84, 'rtDrawB', 0.4]],
    blows: [{ at: 1.1, input: 'guard', wt: 5, str: 0.6, keys: [[-0.03, 'rtLash', 0.22, 'in'], [0, 'rtLash', 0], [0.14, 'rtLashF', 0.14, 'out']] }, { at: 1.6, input: 'guard', wt: 6, str: 0.75, keys: [[-0.22, 'rtDrawC', 0.2], [-0.03, 'rtLashB', 0.18, 'in'], [0, 'rtLashB', 0], [0.14, 'rtLashBF', 0.14, 'out']] }],
    tail: [[0.5, 'rtDraw', 0.34], [0.95, 'idle', 0.42]], end: 1.0,
  },
  rtgDrip: {
    name: 'Drip', who: 'roothanger', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.5, 'rtSwell', 0.48], [0.84, 'rtShake', 0.3]],
    blows: [1.25, 1.7, 2.15].map((at, i) => ({ at, input: 'guard', wt: 4, mag: 0.8, inflict: { id: 'poison', n: 2 }, keys: [[-0.38, i % 2 ? 'rtSwell' : 'rtShake', 0.1], [-0.24, i % 2 ? 'rtShake' : 'rtSwell', 0.14]] })),
    tail: [[0.3, 'rtSwell', 0.2], [0.8, 'idle', 0.46]], end: 0.85,
  },
  rtgReach: {
    name: 'Reach Down', who: 'roothanger', ranged: true, delay: 1.1,
    lead: [[0.4, 'rtDrop', 0.38], [0.86, 'rtOpen', 0.4]],
    blows: [{ at: 1.15, input: 'guard', wt: 3, str: 0.35, keys: [[-0.03, 'rtTake', 0.24, 'in'], [0, 'rtTake', 0], [0.14, 'rtTake', 0]] }, { at: 2.0, input: 'guard', wt: 9, str: 1.1, big: true, keys: [[-0.5, 'rtLift', 0.32, 'out'], [-0.2, 'rtLift', 0], [-0.03, 'rtSlam', 0.16, 'in'], [0, 'rtSlam', 0], [0.14, 'rtSlam', 0]] }],
    tail: [[0.5, 'rtDrop', 0.34], [1.0, 'idle', 0.46]], end: 1.05,
  },
  rtgFall: {
    name: 'Let Fall', who: 'roothanger', reach: 8, delay: 1.1,
    lead: [[0.4, 'rtSwell', 0.38], [0.8, 'rtOverA', 0.4, 'lin'], [1.36, 'rtOver', 0.4]],
    blows: [{ at: 1.65, input: 'guard', wt: 10, str: 1.35, big: true, keys: [[-0.2, 'rtOver', 0], [0, 'rtLand', 0.2, 'in'], [0.16, 'rtLandF', 0.16, 'out']] }],
    tail: [[0.6, 'rtLandF', 0], [1.2, 'rtCrawl', 0.56, 'lin'], [1.6, 'rtLie', 0.36]], end: 1.62, stance: 'rtLie',
  },
});
const rtgIs = u => !!u && u.kind === 'roothanger';
KITS.roothanger = { name: 'The Root Hanger', art: 'roothanger', hp: 1350, stats: { str: 60, mag: 110, def: 14, res: 16, spd: 27 }, stagger: 40, weak: ['fire'], resist: ['earth', 'water'],
  pulls: true, aloft: 0.5, aloftStag: true, moves: ['rtgWhip', 'rtgDrip', 'rtgReach', 'rtgFall'],
  ai: (F, u) => {
    const m = u.mem; m.n = (m.n || 0) + 1; if (u.stance === 'rtLie') { u.stance = null; u.grounded = 0; } if (m.n - (m.fell || 0) >= 3 && F.rng() < 0.7) { m.fell = m.n; return (m.last = 'rtgFall'); }
    const L = ['rtgWhip', 'rtgReach'].concat(F.living('hero').length > 1 ? ['rtgDrip', 'rtgDrip'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.roothanger = { name: 'The Root Hanger', field: 'tornedge', heroes: H(), enemies: [{ kind: 'roothanger', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') FIGHTS.roothangerAct = withParty(FIGHTS.roothanger, two, []);
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const gone = rtgIs(a.actor) && a.id === 'rtgReach' && b.i === 0 && b.grade === 'clean' && !b.rtgSeen; if (gone) { a.blows.length = 1; a.move = Object.assign({}, a.move, { tail: [[0.3, 'rtOpen', 0.2, 'out'], [0.8, 'idle', 0.44]], end: 0.85 }); } const seen = b.rtgSeen, r = fr0(F, a, b); b.rtgSeen = !!b.grade; if (seen || !b.grade || !rtgIs(a.actor)) return r;
    
    if (a.id === 'rtgFall' && !a.actor.down) { a.actor.grounded = 2; fightEmit(F, 'rtgDown', { unit: a.actor }); }
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'rtgDown', name: 'Fallen', icon: 'rtgDown', short: 'On the ground until its next turn. Swords do full damage.', full: 'The Root Hanger let go of its hill and is lying on the ground. Until its next turn swords do all of their damage to it. Then it climbs back up out of reach.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function rtgStatuses(F, u, add) { if (rtgIs(u) && !u.down && u.grounded > 0) add('rtgDown'); }
function rtgAuto(F, u, id, m, t) { return rtgIs(t) && t.grounded > 0 && !m.ally ? 45 : 0; }
