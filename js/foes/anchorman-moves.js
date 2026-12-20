'use strict';
// THE ANCHOR MAN (area 3 act 2, plan 54 section 4): his moves, kit, rule, mind and test fights (data and engine only). Drawn in js/foes/anchorman.js.
// Every name of its own starts with anc.
//
// A thin man in a yellow hat who stands up on the arms of an anchor taller than he is. It's the only reason he's still on the ground.
//
// HIS RULE: WHAT HE HAS HOLD OF STAYS DOWN.
//  - the pull can't lift him. Nothing can;
//  - Drop Anchor, if you don't block it perfectly, puts his chain round you: you're Anchored for two of your turns, and the pull can't lift you either;
//  - and if one of you is up there already, he hauls them down, hard.
//
//   ancDrop    Drop Anchor   He goes up with it and rides it down on you (1.5).
//   ancHaul    Haul Down     Only for someone who's up: the chain goes round their foot (0.95), and he puts his back into it (1.75). Block the chain
//                            perfectly and it never bites: the move ends there.
//   ancSweep   Anchor Swing  He lets it out, slings it at one of you, and it comes back over his head and out again, three times (1.35, 2.1, 2.85).
//                            There's no telling who it comes down for next.
//   ancWeight  Dead Weight   Up on top of it, rocking. It tips at you and stops (1.15, nothing lands), and then it really goes over (1.85).

const ANC_PIN = 2;
Object.assign(MOVES, {
  ancDrop: {
    name: 'Drop Anchor', who: 'anchorman', reach: 36, delay: 1,
    lead: [[0.3, 'anSet', 0.28], [0.66, 'anVault', 0.36, 'out'], [1.12, 'anTop', 0.4]],
    blows: [{ at: 1.5, input: 'guard', wt: 8, str: 1.15, big: true, keys: [[-0.22, 'anOver', 0.18], [0, 'anDown', 0.2, 'in'], [0.14, 'anDownF', 0.14, 'out']] }],
    tail: [[0.5, 'anLean', 0.34], [1.06, 'anHome', 0.5, 'lin'], [1.4, 'idle', 0.34, 'out']], end: 1.42,
  },
  ancHaul: {
    name: 'Haul Down', who: 'anchorman', ranged: true, delay: 1,
    lead: [[0.3, 'anTake', 0.3], [0.62, 'anSwing', 0.3]],
    blows: [
      { at: 0.95, input: 'guard', wt: 3, str: 0.3, keys: [[-0.24, 'anSwing', 0.08], [0, 'anCast', 0.2, 'in'], [0.14, 'anCastF', 0.14, 'out']] },
      { at: 1.75, input: 'guard', wt: 9, str: 1.1, big: true, hauls: true, keys: [[-0.4, 'anGrip', 0.24], [-0.14, 'anGrip', 0], [0, 'anHaul', 0.14, 'in'], [0.14, 'anHaulF', 0.14, 'out']] }],
    tail: [[0.5, 'anHaulF', 0], [0.95, 'idle', 0.44]], end: 1.0,
  },
  ancSweep: {
    name: 'Anchor Swing', who: 'anchorman', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2,
    lead: [[0.32, 'anTake', 0.3], [0.72, 'anWind', 0.38], [1.06, 'anWindB', 0.34]],
    blows: [1.35, 2.1, 2.85].map((at, i) => ({ at, input: 'guard', wt: 6, str: 0.75, keys: (i ? [[-0.4, 'anRoundC', 0.18, 'lin'], [-0.2, 'anWindB', 0.2, 'lin']] : []).concat([[0, 'anRound', 0.2, 'in'], [0.15, 'anRoundB', 0.15, 'out']]) })),
    tail: [[0.3, 'anRoundC', 0.15, 'out'], [0.66, 'anGrip', 0.32], [1.1, 'idle', 0.42]], end: 1.14,
  },
  ancWeight: {
    name: 'Dead Weight', who: 'anchorman', reach: 46, delay: 1,
    lead: [[0.34, 'anSet', 0.3], [0.74, 'anUp', 0.4, 'out'], [1.14, 'anRock', 0.3], [1.3, 'anRock', 0], [1.56, 'anRockB', 0.26]],
    blows: [{ at: 1.85, input: 'guard', wt: 8, str: 1.1, big: true, bait: 0.75, keys: [[0, 'anFall', 0.26, 'in'], [0.14, 'anDownF', 0.14, 'out']] }],
    tail: [[0.5, 'anLean', 0.34], [1.06, 'anHome', 0.5, 'lin'], [1.4, 'idle', 0.34, 'out']], end: 1.42,
  },
});
const ancIs = u => !!u && u.kind === 'anchorman';
KITS.anchorman = { name: 'The Anchor Man', art: 'anchorman', hp: 1600, stats: { str: 60, mag: 40, def: 24, res: 14, spd: 25 }, stagger: 46, weak: ['lightning', 'storm'], resist: ['water'],
  pulls: true, pulNo: true, pushRes: 0.35, moves: ['ancDrop', 'ancHaul', 'ancSweep', 'ancWeight'],
  ai: (F, u) => {
    const m = u.mem, H = F.living('hero'), up = H.filter(pulUpNow); if (up.length && m.last !== 'ancHaul') { u.ancAt = up[0]; return (m.last = 'ancHaul'); }
    const n = F.pul && F.pul.next; if (n && n.side === 'hero' && !n.down && !(n.pulPin > 0) && m.last !== 'ancDrop') { u.ancAt = n; return (m.last = 'ancDrop'); }
    const L = ['ancDrop', 'ancWeight'].concat(H.length > 1 ? ['ancSweep'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.anchorman = { name: 'The Anchor Man', field: 'tornedge', heroes: H(), enemies: [{ kind: 'anchorman', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.anchormanAct = withParty(FIGHTS.anchorman, two, []); FIGHTS.anchormanUp = Object.assign({}, FIGHTS.anchormanAct, { pulUp: ['hero'] }); }
}
{
  // he goes for whoever is up, or is about to be
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (ancIs(actor) && actor.ancAt) { const t = actor.ancAt; actor.ancAt = null; if (!t.down && F.units.includes(t)) target = t; }
    if (moveId === 'ancHaul' && !pulUpNow(target)) { const up = F.living('hero').find(pulUpNow); if (up) target = up; else moveId = 'ancDrop'; }
    return fs0(F, actor, moveId, target);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const gone = ancIs(a.actor) && a.id === 'ancHaul' && b.i === 0 && b.grade === 'clean' && !b.ancSeen; if (gone) { a.blows.length = 1; a.move = Object.assign({}, a.move, { tail: [[0.3, 'anCastF', 0], [0.8, 'idle', 0.44]], end: 0.84 }); } const seen = b.ancSeen, r = fr0(F, a, b); b.ancSeen = !!b.grade; if (seen || !b.grade || !ancIs(a.actor)) return r; const h = b.tgt || a.target, clean = b.grade === 'clean'; if (!h) return r;
    if (a.id === 'ancDrop' && !clean && !h.down && pulOn(F)) { h.pulPin = ANC_PIN; fightEmit(F, 'ancPin', { unit: a.actor, hero: h }); }
    if (gone) fightEmit(F, 'ancMiss', { unit: a.actor, hero: h });
    if (b.def.hauls) pulLower(F, h, 'haul');
    return r;
  };
}
function ancAuto(F, u, id, m, t) { return 0; }
