'use strict';
// THE CANTOR (area 3 act 3, plan 54 section 5): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/cantor.js. Every name of
// his own starts with ctr.
//
// An Abbey singer in a choir robe with gold beads in his braids and a hand bell. Nobody he sings for stays down.
//
// HIS RULE: HE CAN DO IT TOO.
//  - a foe that falls while he's standing leaves an ember, the same as one of yours does;
//  - on his next turn he rings it back: up they get with 45% of their health. Once each;
//  - so beat him first, or beat them both before his turn comes round.
//
//   ctrBack   Ring Back       The bell goes up and the fallen one comes back. It hits one of you on the way past (1.6).
//   ctrLow    Low Note        Both hands on the bell: one note through all of you (1.4, 1.58, 1.76).
//   ctrCarry  Carry           Two notes that find the same person (1.1, 1.55).
//   ctrStand  Stand Up Again  He comes over and swings it up at your chin (1.0), and down again (1.5).

const CTR_UP = 0.45;
Object.assign(MOVES, {
  ctrBack: {
    name: 'Ring Back', who: 'cantor', ranged: true, delay: 1, rings: true,
    lead: [[0.46, 'ctBow', 0.42], [1.0, 'ctBowB', 0.5], [1.3, 'ctRise', 0.28, 'out']],
    blows: [{ at: 1.6, input: 'guard', wt: 6, mag: 0.8, keys: [[-0.14, 'ctRingA', 0.16], [0, 'ctRing', 0.14, 'in'], [0.16, 'ctRingF', 0.16, 'out']] }],
    tail: [[0.5, 'ctRingF', 0], [1.0, 'idle', 0.48]], end: 1.05,
  },
  ctrLow: {
    name: 'Low Note', who: 'cantor', ranged: true, spread: 'sweep', delay: 1.1,
    lead: [[0.42, 'ctBoth', 0.4], [1.08, 'ctBothB', 0.6]],
    blows: [1.4, 1.58, 1.76].map((at, i) => ({ at, input: 'guard', wt: 5, mag: 0.85, slot: i, pass: 0, keys: i ? [] : [[-0.12, 'ctLow', 0.2, 'in'], [0.1, 'ctLowF', 0.18, 'out'], [0.36, 'ctLow', 0.2]] })),
    tail: [[0.4, 'ctLowF', 0.2], [0.9, 'idle', 0.46]], end: 0.95,
  },
  ctrCarry: {
    name: 'Carry', who: 'cantor', ranged: true, delay: 1,
    lead: [[0.36, 'ctSide', 0.34], [0.76, 'ctSideB', 0.36]],
    blows: [{ at: 1.1, input: 'guard', wt: 5, mag: 0.65, keys: [[-0.24, 'ctFlick', 0.1, 'in'], [-0.06, 'ctFlickF', 0.16, 'out']] }, { at: 1.55, input: 'guard', wt: 6, mag: 0.75, keys: [[-0.24, 'ctFlickB', 0.14, 'in'], [-0.06, 'ctFlickBF', 0.16, 'out']] }],
    tail: [[0.3, 'ctFlickBF', 0], [0.76, 'idle', 0.44]], end: 0.8,
  },
  ctrStand: {
    name: 'Stand Up Again', who: 'cantor', reach: 34, delay: 1,
    lead: [[0.4, 'ctWalk', 0.36], [0.78, 'ctLowHand', 0.34]],
    blows: [{ at: 1.0, input: 'guard', wt: 5, str: 0.7, keys: [[0, 'ctUp', 0.16, 'in'], [0.14, 'ctUpF', 0.14, 'out']] }, { at: 1.5, input: 'guard', wt: 7, str: 0.9, keys: [[-0.16, 'ctOver', 0.22], [0, 'ctDown', 0.15, 'in'], [0.14, 'ctDownF', 0.14, 'out']] }],
    tail: [[0.36, 'ctDownF', 0], [0.96, 'ctHome', 0.54, 'lin'], [1.28, 'idle', 0.32]], end: 1.3,
  },
});
const ctrIs = u => !!u && u.kind === 'cantor', ctrFallen = F => F.units.filter(q => q.side === 'enemy' && q.down && !q.ctrUsed && !q.yielded && !q.spent && !ctrIs(q)), ctrHere = F => F.units.some(u => ctrIs(u) && !u.down);
KITS.cantor = { name: 'The Cantor', art: 'cantor', hp: 1180, stats: { str: 58, mag: 100, def: 13, res: 20, spd: 30 }, stagger: 37, weak: ['storm'], resist: ['light'],
  wound: true, moves: ['ctrBack', 'ctrLow', 'ctrCarry', 'ctrStand'],
  ai: (F, u) => { const m = u.mem; if (ctrFallen(F).length) return (m.last = 'ctrBack'); const L = ['ctrCarry', 'ctrStand'].concat(F.living('hero').length > 1 ? ['ctrLow'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.cantor = { name: 'The Cantor', field: 'woundin', heroes: H(), enemies: [{ kind: 'cantor', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.cantorAct = withParty(FIGHTS.cantor, two, []); FIGHTS.cantorDown = Object.assign({}, FIGHTS.cantorAct, { enemies: [{ kind: 'snuffer', x: 440, y: FIGHT_Y + 12 }, { kind: 'cantor', x: 494, y: FIGHT_Y - 26 }], ctrDown: 'snuffer' }); }
}
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); if (def.ctrDown) for (const u of F.units) if (u.kind === def.ctrDown) { u.down = true; u.hp = 0; } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) { if (ctrIs(actor) && moveId === 'ctrBack' && !ctrFallen(F).length) moveId = 'ctrCarry'; return fs0(F, actor, moveId, target); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.ctrSeen, r = fr0(F, a, b); b.ctrSeen = !!b.grade; if (seen || !b.grade) return r;
    if (a.id === 'ctrBack' && !a.actor.down && b.i === 0) { const q = ctrFallen(F)[0]; if (q) { q.ctrUsed = true; q.down = false; q.hp = Math.round(q.hpMax * CTR_UP); q.stag = 0; q.broken = false; q.fx = {}; q.haste = q.slow = 0; q.next = F.now + 100 / q.spd; fightEmit(F, 'ctrRose', { unit: q, by: a.actor }); } }
    return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'ctrRing', name: 'Ring Back', icon: 'ctrRing', short: 'He brings the fallen enemy back on his next turn.', full: 'Any enemy that falls while the Cantor is standing leaves an ember. On his next turn he rings his bell and brings the fallen enemies back with 45% of their HP. He can do it once for each enemy. If he falls first, they stay down.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function ctrStatuses(F, u, add) { if (ctrIs(u) && !u.down && ctrFallen(F).length) add('ctrRing'); }
function ctrAuto(F, u, id, m, t) { if (!ctrIs(t) || m.ally) return 0; return F.living('enemy').length > 1 || ctrFallen(F).length ? 45 : 0; }
