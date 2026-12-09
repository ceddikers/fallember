'use strict';
// THE ASHWALKER (area 2 act 1, plan 25 section 1; stand-in name): its moves, kit and test fights (data only). Drawn
// in js/foes/ashwalker.js. The glaive is a match: dragged along the ground it lights, and every move is a different
// way to use a burning pole.
//
//   awMatch    Strike the Match  Walks in with the glaive trailed behind, its edge scraping the ground; winds round;
//                              the blade catches (the flare) and comes up through them. From then the blade is lit.
//   awMill     Windmill        The glaive wheeled twice in front of it in both hands, the second turn faster; a step
//                              in; one cut falls out of the wheel at the shoulder, the pole goes on round, and the
//                              second comes in low. Two full turns, then the step: that is the count.
//   awVault    Ditch Leap      The herder's way over a ditch. Two steps in; it plants the blade in the ground at their
//                              feet (the tell: the thunk), swings up on the pole and drives both boots into their chest,
//                              knocking them back a step. It lands, twists the blade free and rips it up through them,
//                              earth thrown up with it. Lit: the ground where the blade was erupts in fire.
//   awCurtain  Ash Curtain     Halfway there it drives the blade into the ground and kicks a sheet of ash up. Its shape
//                              is lost behind it. The shape shows dark in the ash 0.35 before it comes through, turning,
//                              with a backhand cut.
//   awHook     Herder's Hook   The blade turned over, hook first (the tell). The hook goes past the ankle and pulls
//                              their feet from under them; the pole goes up and over and the blade comes down.

Object.assign(MOVES, {
  // ---- Strike the Match (52 off): the blade catches at 1.14 (AW_FLARE, js/foes/ashwalker.js), the blow at 1.5
  awMatch: {
    name: 'Strike the Match', who: 'ashwalker', reach: 52, delay: 1.2, lights: true,
    lead: [[0.3, 'smDown', 0.3, 'out'], [0.66, 'smDrag1', 0.36, 'lin'], [1.0, 'smDrag2', 0.34, 'lin'], [1.14, 'smCoil', 0.14, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 7, str: 0.8, wind: -0.3, body: true, match: true,
        keys: [[-0.07, 'smUnder', 0.08, 'in'], [0, 'smHit', 0.07, 'lin'], [0.14, 'smHitF', 0.14, 'out']] },
    ],
    tail: [[0.55, 'smHold', 0.4], [0.9, 'shoulder', 0.35], [1.5, 'back1', 0.6], [2.0, 'idle', 0.5, 'out']], end: 2.02,
  },
  // ---- Windmill (50 off): two turns (0.4 s, then 0.3 s), the step, the cuts at 1.7 and 2.1
  awMill: {
    name: 'Windmill', who: 'ashwalker', reach: 50, delay: 1.2,
    lead: [[0.4, 'wmLift', 0.4], [0.6, 'wmUp', 0.2, 'out'],
      [0.7, 'wmS1', 0.1, 'lin'], [0.8, 'wmS2', 0.1, 'lin'], [0.9, 'wmS3', 0.1, 'lin'], [1.0, 'wmS4', 0.1, 'lin'],
      [1.075, 'wmS1', 0.075, 'lin'], [1.15, 'wmS2', 0.075, 'lin'], [1.225, 'wmS3', 0.075, 'lin'], [1.3, 'wmS4', 0.075, 'lin'],
      [1.44, 'wmStep', 0.14, 'out']],
    blows: [
      { at: 1.7, input: 'guard', wt: 5, str: 0.5, wind: -0.26, body: true, mill: 1, litBurn: 1,
        keys: [[0, 'wmCut1', 0.1, 'in'], [0.1, 'wmCut1F', 0.1, 'out']] },
      { at: 2.1, input: 'guard', wt: 6, str: 0.5, body: true, mill: 2, litBurn: 1,
        keys: [[-0.26, 'wmBack', 0.14, 'lin'], [-0.12, 'wmTop', 0.14, 'lin'], [0, 'wmCut2', 0.12, 'lin'], [0.14, 'wmCut2F', 0.14, 'out']] },
    ],
    tail: [[0.55, 'wmRest', 0.36], [0.9, 'shoulder', 0.35], [1.5, 'back1', 0.6], [2.0, 'idle', 0.5, 'out']], end: 2.02,
  },
  // ---- Ditch Leap (46 off): the plant at 0.95, the kick at 1.5, the rip at 2.1
  awVault: {
    name: 'Ditch Leap', who: 'ashwalker', reach: 46, delay: 1.2,
    lead: [[0.4, 'walk1', 0.4], [0.72, 'walk2', 0.32, 'lin'], [0.95, 'dvPlant', 0.2, 'in'], [1.2, 'dvRise', 0.25, 'out']],
    blows: [
      { at: 1.5, input: 'guard', wt: 5, str: 0.5, wind: -0.3, body: true, vault: 1,
        keys: [[-0.12, 'dvTuck', 0.12, 'lin'], [0, 'dvKick', 0.07, 'in'], [0.12, 'dvKickF', 0.1, 'out'], [0.3, 'dvLand', 0.18, 'in']] },
      { at: 2.1, input: 'guard', wt: 8, str: 0.75, wind: -0.3, body: true, vault: 2, litBurn: 1, big: true,
        keys: [[-0.2, 'dvTug', 0.2, 'out'], [-0.05, 'dvTwist', 0.05, 'lin'], [0, 'dvRip', 0.07, 'in'], [0.14, 'dvRipF', 0.14, 'out']] },
    ],
    tail: [[0.6, 'wmRest', 0.4], [0.95, 'shoulder', 0.35], [1.5, 'back1', 0.55], [2.0, 'idle', 0.5, 'out']], end: 2.02,
  },
  // ---- Ash Curtain (50 off): the kick at 1.06, the dark shape from 1.65, the cut at 2.0
  awCurtain: {
    name: 'Ash Curtain', who: 'ashwalker', reach: 50, delay: 1.2,
    lead: [[0.5, 'acWalk', 0.5], [0.8, 'acStab', 0.3, 'out'], [1.06, 'acKick', 0.12, 'in'], [1.24, 'acKickF', 0.18, 'out'], [1.45, 'acPull', 0.2]],
    blows: [
      { at: 2.0, input: 'guard', wt: 8, str: 0.9, wind: -0.3, body: true, curtain: true, inflict: { id: 'blind', n: 2 },
        keys: [[-0.35, 'acShade', 0.2, 'out'], [-0.1, 'acBurst', 0.12, 'in'], [0, 'acCut', 0.1, 'lin'], [0.16, 'acCutF', 0.16, 'out']] },
    ],
    tail: [[0.6, 'wmRest', 0.4], [0.95, 'shoulder', 0.35], [1.5, 'back1', 0.55], [2.0, 'idle', 0.5, 'out']], end: 2.02,
  },
  // ---- Herder's Hook (46 off): the hook at 1.3, the cut at 2.05
  awHook: {
    name: "Herder's Hook", who: 'ashwalker', reach: 46, delay: 1.2,
    lead: [[0.4, 'walk1', 0.4], [0.75, 'walk2', 0.35, 'lin'], [0.95, 'hkSet', 0.2, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 4, str: 0.4, wind: -0.3, body: true, hook: 1,
        keys: [[-0.08, 'hkReach', 0.1, 'in'], [0, 'hkPull', 0.08, 'in'], [0.2, 'hkPullF', 0.2, 'out']] },
      { at: 2.05, input: 'guard', wt: 9, str: 0.9, tight: 0.8, wind: -0.3, body: true, hook: 2, litBurn: 1, big: true,
        keys: [[-0.44, 'hkLift', 0.22, 'out'], [-0.22, 'hkHigh', 0.2, 'out'], [0, 'hkChop', 0.1, 'in'], [0.2, 'hkChopF', 0.2, 'out']] },
    ],
    tail: [[0.6, 'wmRest', 0.4], [0.95, 'shoulder', 0.35], [1.5, 'back1', 0.55], [2.0, 'idle', 0.5, 'out']], end: 2.02,
  },
});

// Strike the Match first, and again whenever the blade has been put out. Otherwise from the fight's dice, never the same
// move twice running.
function awAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (!awIsLit(u) && m.prev !== 'awMatch') return done('awMatch');
  const ids = ['awMill', 'awVault', 'awCurtain', 'awHook'].filter(id => id !== m.prev);
  return done(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.ashwalker = { name: 'Ashwalker', art: 'ashwalker', hp: 1500, stats: { str: 42, def: 16, res: 12, spd: 24 }, stagger: 28,
  weak: ['water'], moves: ['awMatch', 'awMill', 'awVault', 'awCurtain', 'awHook'], ai: awAi };
// (for filming the lit moves: one whose blade is already burning)
KITS.ashwalkerLit = Object.assign({}, KITS.ashwalker, { startLit: true });

FIGHTS.ashwalker = { name: 'An Ashwalker', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ashwalker', x: 440, y: FIGHT_Y }] };
FIGHTS.ashwalkerLit = { name: 'An Ashwalker, lit', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ashwalkerLit', x: 440, y: FIGHT_Y }] };
if (typeof withParty === 'function') {
  FIGHTS.ashwalkerAct = withParty(FIGHTS.ashwalker, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.ashwalkerLitAct = withParty(FIGHTS.ashwalkerLit, [{ kind: 'mage' }, { kind: 'duelist' }], []);
}

// ---- (plan 27 step 1) Lit or cold, in the engine. The blade starts cold. Strike the Match lights it when its blow
// lands. While lit, a blow marked litBurn lays that much Burn (taken in full, as any enemy effect). A water or frost
// blow of the party's that lands in time on it puts the blade out (u.litOut: when), and its mind lights it again.
const awIsLit = u => !!(u && (u.lit || (KITS[u.kind] && KITS[u.kind].startLit && u.lit !== false)));
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && KITS[actor.kind] && KITS[actor.kind].art === 'ashwalker' && awIsLit(actor))
      a.blows = a.blows.map(b => b.def && b.def.litBurn && !b.def.inflict ? Object.assign({}, b, { def: Object.assign({}, b.def, { inflict: { id: 'burn', n: b.def.litBurn } }) }) : b);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), U = a.actor;
    if (KITS[U.kind] && KITS[U.kind].art === 'ashwalker' && b.def && b.def.match && !U.down && !awIsLit(U)) { U.lit = true; fightEmit(F, 'awLit', { unit: U }); }
    if (U.side === 'hero' && (b.grade === 'clean' || b.grade === 'good')) {
      const el = (b.d && b.d.el) || (b.def && b.def.el) || a.move.el;
      if (el === 'water' || el === 'frost') for (const t of [a.target].concat(F.units.filter(q => q.side === 'enemy' && q !== a.target && (a.move.all || a.move.row)))) {
        if (t && !t.down && KITS[t.kind] && KITS[t.kind].art === 'ashwalker' && awIsLit(t)) { t.lit = false; t.litOut = F.t; fightEmit(F, 'awOut', { unit: t, el }); }
      }
    }
    return r;
  };
}
KITS.ashwalker.resist = ['fire'];
// (plan 27 step 1, tools/area2bal.js: at 1,500 HP and STR 42 the Ashwalker and a jackal were the act's easiest fight, 88% of
// the party's health left at 40% timing; at these, 69%, as the jackal pack. Tuned again in plan 27's balance step.)
KITS.ashwalker.hp = 2400; KITS.ashwalker.stats.str = 58;
