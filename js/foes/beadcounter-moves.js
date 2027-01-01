'use strict';
// THE BEAD COUNTER (area 3 act 1, plan 54 section 5): her moves, kit, her rule, her mind and test fights (data and engine only). Drawn in
// js/foes/beadcounter.js, effects in beadcounter-fx.js. Every name of hers starts with bdc.
//
// A pilgrim in white who never gets off her knees. Her string of beads turns round her on its own.
//
// HER RULE: SHE COUNTS YOUR MISTAKES.
//  - every press of yours that isn't clean (in anybody's turn, blocks too) lights one bead, up to ten;
//  - a move of yours with every press clean puts three out. Dazing her puts them all out;
//  - Reckoning Up hits as hard as there are beads lit, and uses them all up.
//
//   bdcCount  Count           Two beads plucked off the string and let go like a slingshot (1.1, 1.85).
//   bdcKneel  Kneel           She goes down with her forehead on the boards and both palms slap them, four times, each for any of you; a hoop of beads
//                             runs out along the floor each time (1.25, 1.8, 2.35, 3.0).
//   bdcTell   Tell the Beads  The string goes out straight to one of you, and lights run down it: slow, quicker, quickest (1.3, 2.0, 2.5).
//   bdcReckon Reckoning Up    She gets up, for once. The string stands up in front of her, every lit bead pours into the middle, and she
//                             pushes it at one of you (2.5).

const BDC_MAX = 10, BDC_READY = 6;
Object.assign(MOVES, {
  bdcCount: {
    name: 'Count', who: 'beadcounter', ranged: true, delay: 1,
    lead: [[0.3, 'ctPick', 0.3], [0.78, 'ctDraw', 0.34], [0.85, 'ctDraw', 0]],
    blows: [
      { at: 1.1, input: 'guard', wt: 4, mag: 0.62, keys: [[-0.17, 'ctLoose', 0.08, 'in'], [0, 'ctLooseF', 0.16, 'out']] },
      { at: 1.85, input: 'guard', wt: 5, mag: 0.72, keys: [[-0.46, 'ctPick', 0.22], [-0.24, 'ctDraw', 0.2], [-0.17, 'ctLoose', 0.07, 'in'], [0, 'ctLooseF', 0.16, 'out']] }],
    tail: [[0.5, 'idle', 0.46]], end: 0.6,
  },
  bdcKneel: {
    name: 'Kneel', who: 'beadcounter', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.34, 'knUp', 0.34], [0.72, 'knHigh', 0.32]],
    blows: [1.25, 1.8, 2.35, 3.0].map((at, i) => ({ at, input: 'guard', wt: 6, mag: i === 3 ? 0.7 : 0.57, keys: [...(i ? [[-0.39, i === 3 ? 'knHigh' : 'knLift', i === 3 ? 0.24 : 0.14, 'out']] : []), [-0.3, 'knSlap', i ? 0.09 : 0.2, 'in'], [-0.14, 'knSlapF', 0.14, 'out']] })),
    tail: [[0.4, 'knLow', 0.26], [0.95, 'idle', 0.5]], end: 1.0,
  },
  bdcTell: {
    name: 'Tell the Beads', who: 'beadcounter', ranged: true, delay: 1.1,
    lead: [[0.3, 'tlGather', 0.3], [0.54, 'tlCast', 0.18, 'in'], [0.7, 'tlHold', 0.16, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 4, mag: 0.55, keys: [[-0.5, 'tlPush', 0.1, 'in'], [-0.28, 'tlHold', 0.2]] },
      { at: 2.0, input: 'guard', wt: 4, mag: 0.6, keys: [[-0.38, 'tlPush', 0.1, 'in'], [-0.18, 'tlHold', 0.18]] },
      { at: 2.5, input: 'guard', wt: 7, mag: 0.85, big: true, keys: [[-0.3, 'tlWind', 0.14, 'out'], [-0.2, 'tlPushB', 0.1, 'in'], [0, 'tlPushBF', 0.18, 'out']] }],
    tail: [[0.4, 'tlGather', 0.32], [0.85, 'idle', 0.42]], end: 0.9,
  },
  bdcReckon: {
    name: 'Reckoning Up', who: 'beadcounter', ranged: true, delay: 1.4,
    lead: [[0.4, 'rkBow', 0.38], [1.0, 'rkRise', 0.5, 'out'], [1.5, 'rkHold', 0.46], [2.14, 'rkDraw', 0.4]],
    blows: [{ at: 2.5, input: 'guard', wt: 12, mag: 0.5, big: true, keys: [[-0.22, 'rkPush', 0.14, 'in'], [0, 'rkPushF', 0.2, 'out']] }],
    tail: [[0.6, 'rkPushF', 0], [1.2, 'idle', 0.56]], end: 1.3,
  },
});

const bdcIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].counts;
KITS.beadcounter = { name: 'The Bead Counter', art: 'beadcounter', hp: 1450, stats: { str: 40, mag: 190, def: 16, res: 30, spd: 26 }, stagger: 42, weak: ['fire'], resist: ['water'],
  counts: true, moves: ['bdcCount', 'bdcKneel', 'bdcTell', 'bdcReckon'],
  ai: (F, u) => {
    const m = u.mem, n = u.beads || 0; m.since = (m.since || 0) + 1;
    if (m.last !== 'bdcReckon' && (n >= BDC_READY || (n >= 3 && m.since >= 4))) { m.since = 0; return (m.last = 'bdcReckon'); }
    const L = ['bdcCount', 'bdcTell'].concat(F.living('hero').length > 1 ? ['bdcKneel'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.beadcounter = { name: 'The Bead Counter', field: 'laststair', heroes: H(), enemies: [{ kind: 'beadcounter', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') for (const k of ['beadcounter']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], two, []);
}
function bdcAdd(F, u, n, why) { const o = u.beads || 0; u.beads = clamp(o + n, 0, BDC_MAX); if (u.beads !== o) fightEmit(F, 'bdcBead', { unit: u, n: u.beads, d: u.beads - o, why }); }
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !bdcIs(actor) || moveId !== 'bdcReckon') return r;
    a.bdcN = actor.beads || 0; for (const b of a.blows) b.def = Object.assign({}, b.def, { mag: b.def.mag + 0.13 * a.bdcN }); return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const had = b.bdcSeen, r = fr0(F, a, b); b.bdcSeen = !!b.grade; if (had || !b.grade || b.def.input === 'auto' || b.input === 'auto') return r;
    if (a.bdcN != null) { a.actor.beads = 0; fightEmit(F, 'bdcSpent', { unit: a.actor, n: a.bdcN }); return r; }
    if (b.grade !== 'clean') for (const u of F.living('enemy')) if (bdcIs(u) && !u.broken) bdcAdd(F, u, 1, 'miss'); return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act; if (a && a.actor.side === 'hero' && !a.move.ally) { const P = fightPresses(a); if (P.length && P.every(q => q.grade === 'clean')) for (const u of F.living('enemy')) if (bdcIs(u) && u.beads > 0) bdcAdd(F, u, -3, 'clean'); }
    return fe0(F);
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) { const r = fu0(F); for (const u of F.units) if (u.beads > 0 && u.broken && bdcIs(u)) bdcAdd(F, u, -BDC_MAX, 'daze'); return r; };
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'bdcBeads', name: 'Counted Beads', icon: 'bdcBeads', short: 'Each press that is not clean lights a bead. Reckoning Up hits harder for every lit bead. An all-clean attack puts 3 out.', full: 'The Bead Counter lights a bead for every press by the party that is not clean, blocks included, up to 10. At 6 or more her next move is Reckoning Up, one hit that is stronger for each lit bead. An attack with every press clean puts 3 out, and filling her stagger bar puts all of them out.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
function bdcStatuses(F, u, add) { if (u.beads > 0 && !u.down && bdcIs(u)) add('bdcBeads', u.beads); }
function bdcAuto(F, u, id, m, t) { return t && bdcIs(t) && t.beads >= 4 ? 4 + 2 * t.beads : 0; }
