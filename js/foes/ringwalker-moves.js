'use strict';
// THE RING WALKER (area 3 act 3, plan 54 section 5): its moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/ringwalker.js. Every
// name of its own starts with rgw.
//
// Legs like a pair of compasses, half a cape, and one line of light where a face would be. It walks the ring cut in the floor, and the ring goes
// behind you too.
//
// ITS RULE: FRONT OR BACK.
//  - on the near side of the ring it fights whoever is on the stage, like anyone else;
//  - on the far side it reaches past you, for whoever is resting on the bench. The one it reaches past can block for them;
//  - Cross the Ring and Walk Round take it to the other side. The mark on it says which side it's on.
//
//   rgwRound   Walk Round     It walks about on its two points: three steps, each on somebody (1.4, 1.86, 2.32). Then one foot goes right round (3.0).
//   rgwCross   Cross the Ring  Two steps, and each one comes down point first (1.1, 1.6).
//   rgwReach   Reach Behind   Far side only: a long arm past your shoulder (1.35), and the other (1.85), for someone on the bench.
//   rgwStand   Stand Between  One foot down hard in front of you (1.3). Nobody can be swapped until its next turn.

const RGW_FRONT = 0.4;          // (what the one in front takes of a Reach Behind they don't block)
Object.assign(MOVES, {
  rgwRound: {
    name: 'Walk Round', who: 'ringwalker', reach: 34, spread: 'row', mix: true, wild: true, walks: true, delay: 1.1, turnsRing: true,
    lead: [[0.4, 'rwStep', 0.36], [0.84, 'rwTuck', 0.4], [1.14, 'rwTuckB', 0.28]],
    blows: [1.4, 1.86, 2.32].map((at, i) => ({ at, input: 'guard', wt: 5, str: 0.5, keys: [[-0.2, i % 2 ? 'rwHighB' : 'rwHigh', 0.14], [0, i % 2 ? 'rwStabB' : 'rwStab', 0.16, 'in'], [0.11, i % 2 ? 'rwStabBF' : 'rwStabF', 0.1, 'out']] }))
      .concat([{ at: 3.0, input: 'guard', wt: 8, str: 0.85, big: true, reach: 46, keys: [[-0.3, 'rwTuckB', 0.26], [-0.06, 'rwRound', 0.2, 'in'], [0, 'rwRoundB', 0.06, 'lin'], [0.1, 'rwRoundC', 0.1, 'lin']] }]),
    tail: [[0.24, 'rwRoundF', 0.2, 'out'], [0.9, 'rwHome', 0.6, 'lin'], [1.2, 'idle', 0.3]], end: 1.22,
  },
  rgwCross: {
    name: 'Cross the Ring', who: 'ringwalker', reach: 34, delay: 1, turnsRing: true,
    lead: [[0.4, 'rwStep', 0.36], [0.82, 'rwHigh', 0.38]],
    blows: [{ at: 1.1, input: 'guard', wt: 6, str: 0.75, keys: [[0, 'rwStab', 0.18, 'in'], [0.14, 'rwStabF', 0.12, 'out']] }, { at: 1.6, input: 'guard', wt: 7, str: 0.85, keys: [[-0.18, 'rwHighB', 0.22], [0, 'rwStabB', 0.16, 'in'], [0.14, 'rwStabBF', 0.14, 'out']] }],
    tail: [[0.34, 'rwStabBF', 0], [0.96, 'rwHome', 0.56, 'lin'], [1.26, 'idle', 0.3]], end: 1.28,
  },
  rgwReach: {
    name: 'Reach Behind', who: 'ringwalker', reach: 30, delay: 1, bench: true,
    lead: [[0.42, 'rwStep', 0.38], [0.94, 'rwLoom', 0.48]],
    blows: [{ at: 1.35, input: 'guard', wt: 6, str: 0.9, keys: [[0, 'rwReach', 0.22, 'in'], [0.16, 'rwReachF', 0.14, 'out']] }, { at: 1.85, input: 'guard', wt: 6, str: 0.9, keys: [[-0.2, 'rwLoomB', 0.22], [0, 'rwReachB', 0.18, 'in'], [0.16, 'rwReachBF', 0.14, 'out']] }],
    tail: [[0.36, 'rwReachBF', 0], [1.0, 'rwHome', 0.58, 'lin'], [1.3, 'idle', 0.3]], end: 1.32,
  },
  rgwStand: {
    name: 'Stand Between', who: 'ringwalker', reach: 30, delay: 1, stands: true,
    lead: [[0.4, 'rwStep', 0.36], [0.96, 'rwHeel', 0.52]],
    blows: [{ at: 1.3, input: 'guard', wt: 9, str: 1.1, big: true, keys: [[0, 'rwStamp', 0.16, 'in'], [0.14, 'rwStamp', 0]] }],
    tail: [[0.4, 'rwBar', 0.26], [0.8, 'rwBar', 0], [1.36, 'rwHome', 0.52, 'lin'], [1.66, 'idle', 0.3]], end: 1.68,
  },
});
const rgwIs = u => !!u && u.kind === 'ringwalker', rgwFar = u => !!(u && u.rgwBack), rgwBench = F => (F.bench || []).filter(h => !h.down && h.hp > 0);
KITS.ringwalker = { name: 'The Ring Walker', art: 'ringwalker', hp: 1400, stats: { str: 59, mag: 50, def: 16, res: 17, spd: 31 }, stagger: 40, weak: ['lightning', 'storm'], resist: ['wind'],
  wound: true, moves: ['rgwRound', 'rgwCross', 'rgwReach', 'rgwStand'],
  ai: (F, u) => { const m = u.mem, row = F.living('hero').length > 1, B = rgwBench(F).length, L = (rgwFar(u) && B ? ['rgwReach', 'rgwReach', 'rgwCross', 'rgwRound'] : ['rgwCross', 'rgwStand', 'rgwRound']).filter(k => k !== m.last && (row || k !== 'rgwRound') && (B || k !== 'rgwStand')); return (m.last = L[Math.floor(F.rng() * L.length)] || 'rgwCross'); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.ringwalker = { name: 'The Ring Walker', field: 'woundin', heroes: H(), enemies: [{ kind: 'ringwalker', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.ringwalkerAct = withParty(FIGHTS.ringwalker, two, [{ kind: 'archer' }, { kind: 'healer' }]); FIGHTS.ringwalkerFar = Object.assign({}, FIGHTS.ringwalkerAct, { rgwBack: true }); }
}
{
  const mf0 = makeFight;
  makeFight = function (def) { const F = mf0.apply(this, arguments), W = F.units.filter(rgwIs); if (W.length) { for (const u of W) u.rgwBack = !!def.rgwBack; const c0 = F.canSwap; F.canSwap = () => c0() && !F.units.some(u => rgwIs(u) && !u.down && !u.broken && u.rgwBar); } return F; };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (rgwIs(actor)) { if (moveId === 'rgwReach' && !rgwBench(F).length) moveId = 'rgwCross'; if (actor.rgwBar) { actor.rgwBar = false; fightEmit(F, 'rgwBar', { unit: actor, on: false }); } }
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.id === 'rgwReach') { const B = rgwBench(F); a.rgwAt = B[Math.floor(F.rng() * B.length)]; fightEmit(F, 'rgwAim', { unit: actor, at: a.rgwAt }); } return r;
  };
  // what it reaches past: the one in front is only caught by the arm, the one behind by the hand
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, m === MOVES.rgwReach && rgwIs(from) && !d.rgwFull ? mul * RGW_FRONT : mul, K); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.rgwSeen, r = fr0(F, a, b); b.rgwSeen = !!b.grade; if (seen || !b.grade) return r; const u = a.actor; if (!rgwIs(u)) return r;
    if (a.rgwAt && b.grade !== 'clean' && !a.rgwAt.down) { const h = a.rgwAt, k = b.grade === 'good' ? 0.5 : 1, dmg = Math.max(0, Math.min(h.hp - 1, Math.round(fightDamage(u, h, Object.assign({ rgwFull: true }, b.def), a.move, k, F.K)))); h.hp -= dmg; F.stats.taken += dmg; fightEmit(F, 'rgwHit', { unit: h, dmg, by: u }); }
    if (a.move.stands && !u.down && rgwBench(F).length) { u.rgwBar = true; fightEmit(F, 'rgwBar', { unit: u, on: true }); }
    return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = fe0(F); if (a && rgwIs(a.actor) && a.move.turnsRing && !a.actor.down) { a.actor.rgwBack = !a.actor.rgwBack; fightEmit(F, 'rgwTurn', { unit: a.actor, back: a.actor.rgwBack }); } return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'rgwNear', name: 'Near Side', icon: 'rgwNear', short: 'It can only hit whoever is on the stage.', full: 'The Ring Walker is on the near side of the ring, so it fights whoever is on the stage. Walk Round and Cross the Ring take it to the far side.' },
  { id: 'rgwFar', name: 'Far Side', icon: 'rgwFar', short: 'It can hit the bench. Block to stop it.', full: 'The Ring Walker is on the far side of the ring, behind the party. Its Reach Behind attacks a fighter on the bench, and only a block by the fighter in front stops it. A clean block stops all of it.' },
  { id: 'rgwBar', name: 'In the Way', icon: 'rgwBar', short: 'Nobody can be swapped until its next turn.', full: 'The Ring Walker is standing between the party and the bench. Nobody can be swapped in or out until its next turn, or until its stagger bar is filled.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function rgwStatuses(F, u, add) { if (!rgwIs(u) || u.down) return; add(rgwFar(u) ? 'rgwFar' : 'rgwNear'); if (u.rgwBar) add('rgwBar'); }
function rgwAuto(F, u, id, m, t) { return rgwIs(t) && !m.ally && rgwFar(t) ? 10 : 0; }
