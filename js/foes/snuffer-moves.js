'use strict';
// THE SNUFFER (area 3 act 3, plan 54 section 5): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/snuffer.js. Every name
// of his own starts with snf.
//
// A tall Abbey robe with two embers for eyes, and a brass candle snuffer as tall as a child for a hat.
//
// HIS RULE: HE CAPS THE FALLEN.
//  - when one of the party is down he goes and sets his hat over their ember. It can't be carried back while the hat is on it;
//  - without his hat he's only got his hands;
//  - a clean hit on him and he snatches it back. Beating him works too.
//
//   snfCap    Cap           He walks to the fallen one, bows, and sets the cap down over them. The clang of it goes through one of you (1.5).
//   snfReach  Long Reach    An arm much longer than it should be comes out of his sleeve (1.3).
//   snfTrim   Trim the Wick  Finger and thumb: one pinch (1.0), and another (1.36). It puts out Haste and a blessing.
//   snfSmoke  Cold Smoke    With the cap: he swings it three times, and each time cold smoke goes over somebody (1.4, 1.95, 2.55).
//   snfLid    Lid           With the cap: up over his head, and down over yours (1.35), then he twists it (1.85).

Object.assign(MOVES, {
  snfCap: {
    name: 'Cap', who: 'snuffer', reach: 30, delay: 1, caps: true,
    lead: [[0.5, 'snWalk', 0.46], [0.94, 'snLift', 0.4], [1.28, 'snLiftB', 0.3]],
    blows: [{ at: 1.5, input: 'guard', wt: 7, mag: 0.95, big: true, keys: [[0, 'snSet', 0.2, 'in'], [0.16, 'snSetF', 0.14, 'out']] }],
    tail: [[0.5, 'snSetF', 0], [0.86, 'snBare', 0.32], [1.4, 'snHome', 0.5, 'lin'], [1.7, 'lateIdle', 0.3]], end: 1.72,
  },
  snfReach: {
    name: 'Long Reach', who: 'snuffer', reach: 88, delay: 1,
    lead: [[0.4, 'snFold', 0.38], [0.94, 'snFoldB', 0.5]],
    blows: [{ at: 1.3, input: 'guard', wt: 8, str: 1.15, keys: [[0, 'snReach', 0.24, 'in'], [0.16, 'snReachF', 0.14, 'out']] }],
    tail: [[0.34, 'snReachF', 0], [0.72, 'snFoldB', 0.36], [1.3, 'snHome', 0.54, 'lin'], [1.6, 'lateIdle', 0.3]], end: 1.62,
  },
  snfTrim: {
    name: 'Trim the Wick', who: 'snuffer', reach: 36, delay: 0.95,
    lead: [[0.4, 'snWalk', 0.36], [0.76, 'snPinchA', 0.34]],
    blows: [{ at: 1.0, input: 'guard', wt: 4, str: 0.55, trims: true, keys: [[0, 'snPinch', 0.18, 'in'], [0.12, 'snPinchF', 0.1, 'out']] }, { at: 1.36, input: 'guard', wt: 5, str: 0.65, trims: true, keys: [[-0.12, 'snPinchB', 0.14], [0, 'snPinch2', 0.12, 'in'], [0.12, 'snPinch2F', 0.12, 'out']] }],
    tail: [[0.36, 'snPinch2F', 0], [0.94, 'snHome', 0.52, 'lin'], [1.26, 'idle', 0.32]], end: 1.28,
  },
  snfSmoke: {
    name: 'Cold Smoke', who: 'snuffer', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1,
    lead: [[0.42, 'snDoff', 0.4], [1.0, 'snSwingA', 0.5]],
    blows: [1.4, 1.95, 2.55].map((at, i) => ({ at, input: 'guard', wt: 5, mag: 0.85, inflict: { id: 'weak', n: 2 }, keys: (i ? [[-0.32, 'snSwingA', 0.2]] : []).concat([[-0.06, 'snSwing', 0.2, 'in'], [0.1, 'snSwingF', 0.14, 'out']]) })),
    tail: [[0.46, 'snDoff', 0.36], [0.9, 'idle', 0.4]], end: 0.95,
  },
  snfLid: {
    name: 'Lid', who: 'snuffer', reach: 34, delay: 1.1,
    lead: [[0.44, 'snWalk', 0.4], [0.86, 'snOver', 0.38], [1.14, 'snOverB', 0.26]],
    blows: [{ at: 1.35, input: 'guard', wt: 8, str: 0.95, big: true, keys: [[0, 'snLid', 0.16, 'in'], [0.14, 'snLidF', 0.12, 'out']] }, { at: 1.85, input: 'guard', wt: 5, str: 0.55, keys: [[-0.2, 'snTwistA', 0.2], [0, 'snTwist', 0.16, 'in'], [0.14, 'snTwist', 0]] }],
    tail: [[0.36, 'snOver', 0.24], [1.0, 'snHome', 0.54, 'lin'], [1.32, 'idle', 0.32]], end: 1.34,
  },
});
const snfIs = u => !!u && u.kind === 'snuffer', snfBare = u => !!(u && u.flnHolds), snfPick = F => flnLive(F).find(h => !h.flnCap);
KITS.snuffer = { name: 'The Snuffer', art: 'snuffer', hp: 1380, stats: { str: 60, mag: 104, def: 15, res: 22, spd: 28 }, stagger: 39, weak: ['light', 'fire'], resist: ['dark', 'frost'],
  wound: true, moves: ['snfCap', 'snfReach', 'snfTrim', 'snfSmoke', 'snfLid'],
  ai: (F, u) => { const m = u.mem; if (!snfBare(u) && snfPick(F)) return (m.last = 'snfCap'); const L = (snfBare(u) ? ['snfReach', 'snfTrim'] : ['snfReach', 'snfTrim', 'snfLid'].concat(F.living('hero').length > 1 ? ['snfSmoke'] : [])).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]); } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.snuffer = { name: 'The Snuffer', field: 'woundin', heroes: H(), enemies: [{ kind: 'snuffer', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.snufferAct = withParty(FIGHTS.snuffer, two, []); FIGHTS.snufferDown = Object.assign({}, FIGHTS.snufferAct, { flnDown: ['duelist'] }); }
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (snfIs(actor)) { if (moveId === 'snfCap' && !snfPick(F)) moveId = 'snfTrim'; if (snfBare(actor) && (moveId === 'snfSmoke' || moveId === 'snfLid' || moveId === 'snfCap')) moveId = 'snfReach'; }
    const h = moveId === 'snfCap' && snfIs(actor) ? snfPick(F) : null, r = fs0(F, actor, moveId, target); if (h && F.act && F.act.actor === actor) F.act.snfAt = h; return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.snfSeen, r = fr0(F, a, b); b.snfSeen = !!b.grade; if (seen || !b.grade) return r; const u = a.actor;
    if (a.id === 'snfCap' && a.snfAt && a.snfAt.down && !u.down) { a.snfAt.flnCap = u; u.flnHolds = a.snfAt; fightEmit(F, 'flnCap', { unit: a.snfAt, by: u }); }
    if (b.def.trims && b.grade !== 'clean' && b.grade !== 'good') { const h = b.tgt || a.target; if (h.haste || h.bless) { h.haste = 0; h.bless = 0; fightEmit(F, 'snfOut', { unit: h }); } }
    if (u.side === 'hero' && b.grade === 'clean' && !a.move.ally && !b.def.beat) for (const q of F.units) if (snfIs(q) && q.flnHolds && (a.move.all || (b.tgt || a.target) === q)) flnUncap(F, q.flnHolds, 'hit');
    return r;
  };
}
function snfAuto(F, u, id, m, t) { return snfIs(t) && !m.ally && t.flnHolds ? 40 : 0; }
