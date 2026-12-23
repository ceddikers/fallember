'use strict';
// THE CHAIN GANG (area 3 act 2, plan 54 section 4): their moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/chaingang.js. Every
// name of its own starts with cgn.
//
// Two men off the same road crew, one very long and one very short, with the same chain on their ankles. One turn, one health bar, two pairs of hands.
//
// THEIR RULE: THERE ARE TWO OF THEM, UNTIL THERE AREN'T.
//  - together they hit high and low in the same move, so every block has its own place;
//  - at half health the Short one goes down. The Long one won't take the chain off, so he drags him: he's slower to come round, and he hits a good deal harder.
//
//   together:
//     cgnPick   Pick and Sledge  The Short one's pick at your shins (1.0), the Long one's sledge at your head (1.42), then both at once (2.05).
//     cgnHeave  Heave            The Long one throws the Short one at you, boots first (1.5), and pulls him back by the chain.
//     cgnTrip   Trip Line        The Short one runs out past you all with the chain and they tug it, and every tug jumps up under somebody's feet (1.5, 1.95, 2.4, 3.05).
//   after:
//     cgnShift  Double Shift     He does both jobs: the sledge one way (1.15), the pick back the other (1.7).
//     cgnOwn    On His Own       The sledge goes up, and stays up, and comes down (2.1). It's their hardest single blow.
//     cgnDrag   Chain Swing      He slings the chain at you with his friend on the end of it, and drags him round for another go (1.5, 2.3, 3.1).

const CGN_STR = 1.28, CGN_SLOW = 0.8;
Object.assign(MOVES, {
  cgnPick: {
    name: 'Pick and Sledge', who: 'chaingang', reach: 62, delay: 1.1,
    lead: [[0.36, 'cgStep', 0.34], [0.76, 'cgLowA', 0.34]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.5, keys: [[0, 'cgLow', 0.18, 'in'], [0.12, 'cgLowF', 0.12, 'out']] }, { at: 1.42, input: 'guard', wt: 5, str: 0.65, keys: [[-0.2, 'cgHighA', 0.2], [0, 'cgHigh', 0.18, 'in'], [0.14, 'cgHighF', 0.14, 'out']] },
      { at: 2.05, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[-0.24, 'cgBothA', 0.3], [-0.14, 'cgBothA', 0], [0, 'cgBoth', 0.14, 'in'], [0.14, 'cgBothF', 0.14, 'out']] }],
    tail: [[0.46, 'cgBothF', 0], [1.0, 'cgHome', 0.5, 'lin'], [1.34, 'idle', 0.32]], end: 1.36,
  },
  cgnHeave: {
    name: 'Heave', who: 'chaingang', reach: 150, delay: 1,
    lead: [[0.36, 'cgGrab', 0.34], [0.8, 'cgSwing', 0.4], [1.04, 'cgSwing', 0]],
    blows: [{ at: 1.5, input: 'guard', wt: 8, str: 1.15, big: true, keys: [[-0.3, 'cgThrow', 0.16, 'in'], [0, 'cgKick', 0.3, 'lin'], [0.16, 'cgKickF', 0.16, 'out']] }],
    tail: [[0.5, 'cgFetchA', 0.3], [0.9, 'cgFetch', 0.36, 'in'], [1.2, 'cgDust', 0.2], [1.6, 'idle', 0.4]], end: 1.5,
  },
  cgnTrip: {
    name: 'Trip Line', who: 'chaingang', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.34, 'cgNod', 0.32], [0.56, 'cgRunA', 0.2], [0.76, 'cgRunB', 0.2, 'lin'], [0.94, 'cgRunC', 0.18, 'lin'], [1.2, 'cgTight', 0.24]],
    blows: [1.5, 1.95, 2.4, 3.05].map((at, i) => ({ at, input: 'guard', wt: 5, str: i === 3 ? 0.66 : 0.5, keys: [[-0.12, i === 3 ? 'cgSlackB' : 'cgSlack', i === 3 ? 0.3 : 0.16], [0, 'cgTug', 0.12, 'in'], [0.14, 'cgTugF', 0.14, 'out']] })),
    tail: [[0.3, 'cgTight', 0.16], [0.6, 'cgBackA', 0.3, 'lin'], [0.9, 'cgBackB', 0.3, 'lin'], [1.3, 'idle', 0.4, 'out']], end: 1.34,
  },
  cgnDrag: {
    name: 'Chain Swing', who: 'chaingang', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.4, 'cgLTake', 0.38], [0.9, 'cgLHaul', 0.46], [1.2, 'cgLHaul', 0]],
    blows: [1.5, 2.3, 3.1].map((at, i) => ({ at, input: 'guard', wt: 6, str: 0.72, keys: (i ? [[-0.22, 'cgLHaul', 0.36]] : []).concat([[0, 'cgLRound', 0.2, 'in'], [0.2, 'cgLRoundB', 0.2, 'lin']]) })),
    tail: [[0.5, 'cgLTake', 0.3], [1.0, 'lateIdle', 0.46]], end: 1.06,
  },
  cgnShift: {
    name: 'Double Shift', who: 'chaingang', reach: 44, delay: 1.1,
    lead: [[0.4, 'cgLStep', 0.38], [0.86, 'cgLWind', 0.4]],
    blows: [{ at: 1.15, input: 'guard', wt: 6, str: 0.72, keys: [[0, 'cgLSide', 0.2, 'in'], [0.14, 'cgLSideF', 0.14, 'out']] }, { at: 1.7, input: 'guard', wt: 7, str: 0.82, keys: [[-0.24, 'cgLPickA', 0.26], [0, 'cgLPick', 0.2, 'in'], [0.14, 'cgLPickF', 0.14, 'out']] }],
    tail: [[0.5, 'cgLPickF', 0], [1.1, 'cgLHome', 0.56, 'lin'], [1.5, 'lateIdle', 0.38]], end: 1.5,
  },
  cgnOwn: {
    name: 'On His Own', who: 'chaingang', reach: 40, delay: 1.2,
    lead: [[0.4, 'cgLStep', 0.38], [1.0, 'cgLUp', 0.5], [1.7, 'cgLUpB', 0.6]],
    blows: [{ at: 2.1, input: 'guard', wt: 11, str: 1.4, big: true, keys: [[-0.2, 'cgLUpB', 0], [0, 'cgLOver', 0.2, 'in'], [0.14, 'cgLOverF', 0.14, 'out']] }],
    tail: [[0.8, 'cgLOverF', 0], [1.4, 'cgLHome', 0.56, 'lin'], [1.8, 'lateIdle', 0.38]], end: 1.8,
  },
});
const cgnIs = u => !!u && u.kind === 'chaingang';
KITS.chaingang = { name: 'The Chain Gang', art: 'chaingang', hp: 1650, stats: { str: 58, mag: 30, def: 20, res: 12, spd: 28 }, stagger: 44, weak: ['lightning', 'storm'], resist: [],
  pulls: true, moves: ['cgnPick', 'cgnHeave', 'cgnTrip', 'cgnDrag', 'cgnShift', 'cgnOwn'],
  ai: (F, u) => { const m = u.mem, row = F.living('hero').length > 1, L = (u.cgnHalf ? ['cgnShift', 'cgnOwn'].concat(row ? ['cgnDrag'] : []) : ['cgnPick', 'cgnHeave'].concat(row ? ['cgnTrip'] : [])).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.chaingang = { name: 'The Chain Gang', field: 'tornedge', heroes: H(), enemies: [{ kind: 'chaingang', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.chaingangAct = withParty(FIGHTS.chaingang, two, []); FIGHTS.chaingangOne = Object.assign({}, FIGHTS.chaingangAct, { cgnHalf: true }); }
}
// the Short one goes down
function cgnFall(F, u, quiet) { if (u.cgnHalf || u.down) return; u.cgnHalf = true; u.st = Object.assign({}, u.st, { str: Math.round(u.st.str * CGN_STR), spd: Math.round(u.st.spd * CGN_SLOW) }); fightEmit(F, 'cgnFall', { unit: u, quiet: !!quiet }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (def.cgnHalf) for (const u of F.units) if (cgnIs(u)) { u.hp = Math.round(u.hpMax * 0.5); cgnFall(F, u, true); } return F; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) { for (const u of F.units) if (cgnIs(u) && !u.cgnHalf && !u.down && u.hp <= u.hpMax * 0.5) cgnFall(F, u); return nt0(F); };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'cgnOne', name: 'One Left', icon: 'cgnOne', short: 'The Short one is down. The other is slower, and hits 28% harder.', full: 'The Chain Gang\'s Short one is out of the fight, and the Long one is dragging him by the chain. His turns come less often now, but he hits 28% harder.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function cgnStatuses(F, u, add) { if (cgnIs(u) && u.cgnHalf && !u.down) add('cgnOne'); }
