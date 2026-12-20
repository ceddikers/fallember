'use strict';
// THE COLD BLADES (area 3 act 2, plan 54 section 4): their moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/coldblades.js.
// Every name of its own starts with cbl.
//
// Old swords that have been up here so long they've learned to stand together in the shape of a heron.
//
// THEIR RULE: THEY GUARD WHOEVER IS BESIDE THEM.
//  - after each of its turns light runs down one of the blades, and that foe is covered (itself, if it's alone). A sword hangs in front of whoever it is;
//  - the next move you use on the covered foe has its blows knocked aside, except the perfect ones. Those get through whole;
//  - and one move uses it up. So spend something small on it first, or play it perfectly.
//
//   cblFall     Fall In     Over you with both wings, one (1.0) and the other (1.36), and then the beak (1.95).
//   cblPoint    Point Down  Three swords leave the wing, climb, turn over and come straight down, one over each of you (1.25, 1.65, 2.05).
//   cblScatter  Scatter     The heron comes apart. Three flights of swords go through you (1.15, 1.42, 1.69) and it stands up again out of them.
//   cblBoth     Both Sides  A long leg swung up at you (1.15), and its guard goes over two of them at once, if there are two.

const CBL_PARRY = 0.35;
Object.assign(MOVES, {
  cblFall: {
    name: 'Fall In', who: 'coldblades', reach: 36, delay: 1.1,
    lead: [[0.36, 'cbCrouch', 0.34], [0.62, 'cbUp', 0.24, 'out'], [0.84, 'cbUp', 0.1]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'cbBeat', 0.16, 'in'], [0.12, 'cbBeatF', 0.12, 'out']] }, { at: 1.36, input: 'guard', wt: 4, str: 0.5, keys: [[-0.1, 'cbUpB', 0.12], [0, 'cbBeatB', 0.1, 'in'], [0.12, 'cbBeatBF', 0.12, 'out']] },
      { at: 1.95, input: 'guard', wt: 8, str: 0.85, big: true, keys: [[-0.16, 'cbDraw', 0.28, 'out'], [-0.1, 'cbDraw', 0], [0, 'cbStab', 0.1, 'in'], [0.14, 'cbStab', 0]] }],
    tail: [[0.5, 'cbHop', 0.3], [0.94, 'cbHome', 0.42, 'lin'], [1.3, 'idle', 0.34, 'out']], end: 1.32,
  },
  cblPoint: {
    name: 'Point Down', who: 'coldblades', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.4, 'cbOpen', 0.38], [0.74, 'cbSend', 0.24, 'out']],
    blows: [1.25, 1.65, 2.05].map((at, i) => ({ at, input: 'guard', wt: 6, str: 0.8, keys: [[-0.14, 'cbSend', 0.12], [0, 'cbNod', 0.14, 'in']] })),
    tail: [[0.4, 'cbSend', 0.3], [0.95, 'idle', 0.46]], end: 1.0,
  },
  cblScatter: {
    name: 'Scatter', who: 'coldblades', ranged: true, delay: 1.1,
    lead: [[0.4, 'cbOpen', 0.36], [0.64, 'cbBurst', 0.18, 'in']],
    blows: [1.15, 1.42, 1.69].map(at => ({ at, input: 'guard', wt: 4, str: 0.55, keys: [[0, 'cbBurst', 0]] })),
    tail: [[0.6, 'cbBurst', 0], [0.86, 'cbOpen', 0.2, 'out'], [1.3, 'idle', 0.4]], end: 1.34,
  },
  cblBoth: {
    name: 'Both Sides', who: 'coldblades', reach: 40, delay: 1, armTwo: true,
    lead: [[0.4, 'cbHopA', 0.38], [0.8, 'cbLift', 0.36]],
    blows: [{ at: 1.15, input: 'guard', wt: 6, str: 0.8, keys: [[-0.12, 'cbLift', 0], [0, 'cbKick', 0.14, 'in'], [0.14, 'cbKickF', 0.14, 'out']] }],
    tail: [[0.5, 'cbHop', 0.34], [0.94, 'cbHome', 0.4, 'lin'], [1.3, 'idle', 0.34]], end: 1.32,
  },
});
const cblIs = u => !!u && u.kind === 'coldblades';
KITS.coldblades = { name: 'The Cold Blades', art: 'coldblades', hp: 1300, stats: { str: 60, mag: 40, def: 22, res: 12, spd: 31 }, stagger: 40, weak: ['fire'], resist: ['water', 'physical'],
  pulls: true, moves: ['cblFall', 'cblPoint', 'cblScatter', 'cblBoth'],
  ai: (F, u) => { const m = u.mem, pals = F.living('enemy').filter(e => e !== u && !e.passive).length, L = ['cblFall', 'cblScatter'].concat(F.living('hero').length > 1 ? ['cblPoint'] : [], pals ? ['cblBoth'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]); } };
KITS.coldblades.resist = ['water'];
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.coldblades = { name: 'The Cold Blades', field: 'tornedge', heroes: H(), enemies: [{ kind: 'coldblades', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.coldbladesAct = withParty(FIGHTS.coldblades, two, []); FIGHTS.coldbladesTwo = Object.assign({}, FIGHTS.coldbladesAct, { enemies: [{ kind: 'titheman', x: 440, y: FIGHT_Y + 12 }, { kind: 'coldblades', x: 494, y: FIGHT_Y - 26 }] }); }
}
// light down a blade: whoever is beside it is covered (two of them, after Both Sides)
function cblArm(F, u, two) {
  for (const q of F.units) if (q.cblBy === u) { q.cblG = 0; q.cblBy = null; } if (u.down || u.broken) return;
  const pals = F.living('enemy').filter(e => e !== u && !e.passive && !e.off && !(e.cblG > 0)), n = pals.length ? pals[Math.floor(F.rng() * pals.length)] : u, L = two && n !== u ? [n, u] : [n];
  for (const q of L) { q.cblG = 1; q.cblBy = u; fightEmit(F, 'cblOn', { unit: u, to: q }); }
}
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (cblIs(u)) cblArm(F, u); return F; };
  let B = null; const fr0 = fightResolve; fightResolve = function (F, a, b) { const o = B; B = { F, a, b }; try { return fr0(F, a, b); } finally { B = o; } };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (B && from && from.side === 'hero' && to && to.cblG > 0 && !to.broken) { B.F.cblUsed = to; if (B.b.grade !== 'clean') { if (!B.b.cblP) { B.b.cblP = true; fightEmit(B.F, 'cblParry', { unit: to }); } return fd0(from, to, d, m, mul * CBL_PARRY, K); } }
    return fd0.apply(this, arguments);
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const was = F.turn, q = F.cblUsed; F.cblUsed = null; if (q && q.cblG > 0) { q.cblG = 0; q.cblBy = null; fightEmit(F, 'cblOff', { unit: q }); }
    if (was && cblIs(was) && !was.down) { cblArm(F, was, was.cblTwo); was.cblTwo = false; } for (const u of F.units) if (u.cblG > 0 && (!u.cblBy || u.cblBy.down || u.cblBy.broken || u.down)) { u.cblG = 0; u.cblBy = null; fightEmit(F, 'cblOff', { unit: u }); }
    return nt0(F);
  };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) { if (MOVES[moveId] && MOVES[moveId].armTwo) actor.cblTwo = true; return fs0(F, actor, moveId, target); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'cblG', name: 'Covered', icon: 'cblG', short: 'The next move used on it is knocked aside, except for perfect hits.', full: 'A sword of the Cold Blades hangs in front of this foe. The next move you use on it does about a third of its damage, except for the hits you time perfectly. Those get through whole. One move uses it up, until the Cold Blades\' next turn.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function cblStatuses(F, u, add) { if (u.cblG > 0 && !u.down) add('cblG'); }
function cblAuto(F, u, id, m, t) { if (!t || m.ally) return 0; return t.cblG > 0 ? (m.ult ? -90 : (m.cost || 0) >= 3 ? -40 : 8) : cblIs(t) ? 12 : 0; }
