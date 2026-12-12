'use strict';
// Storm Kite (area 2 act 2): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A ray that rides the storm wind over the Ashfall Steppe. It never lands: it rows itself through the air on the
// ripple of its wing-fins, and its one weapon besides its body is the lightning that crackles along their edges.
// Its moves (all different in shape, rhythm and number of hits):
//   Wind Glide      one fast blow: it banks away, dives, and sweeps through the target with its whole body, out the
//                   other side and round in a loop. Quick to come.
//   Tail Lash       three lashes of the whip tail: it spins and the barb sweeps through him, it spins back, a pause
//                   while it rises and coils the tail high over its back, then a heavy crack down.
//   Lightning Drop  the set piece. It climbs over the target, spreads its fins, cups them while the charge builds along
//                   every edge, and snaps them down: a branching bolt falls on the target (Stun if taken in full),
//                   then a second, smaller one.
//   Gale            from where it hangs it rears up, belly to the party, and beats its fins down at them: a gust each
//                   beat (one for each of the party, at least two), each thrown at one of them; taken in full it Slows.
// Its trick is the wind it rides: Evasion 25 (cuts slide off the air round it until the duelist's Marks pin it).
// Area 2 numbers: about 1.4 times the Duskwing's.

Object.assign(MOVES, {
  // ---- Wind Glide: it lifts and banks away, folds into a dive, sweeps through him and climbs out behind him in a
  // loop, rolls over and rides the wind home.
  ktGlide: {
    name: 'Wind Glide', who: 'kite', reach: 4, delay: 0.8,
    lead: [[0.16, 'gSet', 0.16], [0.4, 'gBank', 0.24]],
    blows: [
      { at: 0.8, input: 'guard', wt: 8, str: 1.05, wind: -0.3, sfx: 'ktWhoosh', body: true, glide: true,
        keys: [[-0.26, 'gDive', 0.14, 'in'], [-0.06, 'gSwoop', 0.12, 'lin'], [0, 'gHit', 0.06, 'lin'], [0.18, 'gThru', 0.18, 'out']] },
    ],
    tail: [[0.42, 'gLoop', 0.24], [0.64, 'gTurn', 0.22], [0.96, 'gBack', 0.32, 'lin'], [1.18, 'gWheel', 0.22, 'lin'], [1.44, 'home', 0.26, 'out']], end: 1.46,
  },
  // ---- Tail Lash: it rows over and brakes; then it spins on the air and the tail whips round after it, the barb
  // sweeping through him (1); it spins back, a backhand (2); then, its tail toward him, it rises, coils the tail high
  // over its back like a scorpion's, and cracks it down onto him (3).
  ktLash: {
    name: 'Tail Lash', who: 'kite', reach: 62, delay: 1.2,
    lead: [[0.14, 'lSet', 0.14], [0.44, 'lGlide', 0.3, 'in'], [0.66, 'lBrake', 0.22, 'out']],
    blows: [
      { at: 1.3, input: 'guard', wt: 4, str: 0.48, wind: -0.36, sfx: 'ktSnap', lash: 1,
        keys: [[-0.46, 'l1Cock', 0.18], [-0.12, 'l1Coil', 0.3], [0, 'l1', 0.12, 'in'], [0.13, 'l1F', 0.13, 'out']] },
      { at: 1.64, input: 'guard', wt: 4, str: 0.48, wind: -0.14, sfx: 'ktSnap', lash: 2,
        keys: [[-0.08, 'l2Cock', 0.1], [0, 'l2', 0.08, 'in'], [0.13, 'l2F', 0.13, 'out']] },
      { at: 2.6, input: 'guard', wt: 7, str: 0.82, wind: -0.6, sfx: 'ktCoil', lash: 3,
        keys: [[-0.62, 'l3Rise', 0.18], [-0.36, 'l3Cock', 0.26], [-0.15, 'l3Hold', 0.21], [-0.05, 'l3Whip', 0.1, 'in'], [0, 'l3', 0.05, 'lin'], [0.16, 'l3F', 0.16, 'out']] },
    ],
    tail: [[0.4, 'lOut', 0.24], [0.74, 'home', 0.34]], end: 0.76,
  },
  // ---- Lightning Drop: it climbs on deep ripples over him and hangs there; spreads its fins wide and flat; cups
  // them up while the charge runs along every edge and jumps between the tips; snaps them down, and the bolt falls.
  // A moment later a smaller one. bolt: when the bolt leaves its belly, from the landing (it reaches him at once).
  ktBolt: {
    name: 'Lightning Drop', who: 'kite', reach: 2, delay: 1.4,
    lead: [[0.16, 'bSet', 0.16], [0.62, 'bClimb', 0.46, 'out'], [1.0, 'bTop', 0.38]],
    blows: [
      { at: 2.3, input: 'guard', wt: 10, str: 1.3, wind: -1.25, sfx: 'ktCharge', body: true, bolt: 1, inflict: { id: 'stun', n: 1 },
        keys: [[-1.0, 'bSpread', 0.3], [-0.46, 'bArch', 0.54], [-0.12, 'bCup', 0.34], [-0.04, 'bSnap', 0.08, 'in'], [0, 'bDrop', 0.04, 'lin'], [0.16, 'bDropF', 0.16, 'out']] },
      { at: 2.86, input: 'guard', wt: 5, str: 0.62, wind: -0.3, sfx: 'ktCharge2', body: true, bolt: 2,
        keys: [[-0.2, 'bArch2', 0.2], [-0.07, 'bCup2', 0.13], [0, 'bDrop2', 0.07, 'lin'], [0.2, 'bDrop2F', 0.2, 'out']] },
    ],
    tail: [[0.46, 'bFall', 0.4], [0.9, 'home', 0.42]], end: 0.92,
  },
  // ---- Gale: from where it hangs, it rears up, belly to the party, its fins thrown up and back; a half beat heaves
  // it higher; then it beats them down, and a gust rolls across the floor at one of them; again, off the rebound; then
  // (with three in the party) it rears higher and beats once more, hardest. Each beat is finished a fifth of a second
  // before its blow lands: the gust it throws has the floor to cross. spread: each gust at one of the party, picked
  // at random (engine.js).
  ktGale: {
    name: 'Gale', who: 'kite', ranged: true, spread: true, delay: 1.2, noStatic: true,
    lead: [[0.2, 'gaRise', 0.2]],
    blows: [
      { at: 1.46, input: 'guard', wt: 5, str: 0.46, slow: 1, wind: -0.8, sfx: 'ktRear', body: true, gust: 1,
        keys: [[-0.98, 'gaRear', 0.28], [-0.74, 'gaDip', 0.24], [-0.44, 'gaHigh', 0.3], [-0.3, 'gaTop', 0.14], [-0.24, 'gaBeatA', 0.06, 'in'], [-0.19, 'gaBeat', 0.05, 'lin'], [0, 'gaBeatF', 0.19, 'out']] },
      { at: 2.06, input: 'guard', wt: 5, str: 0.46, slow: 1, wind: -0.36, sfx: 'ktFlap', body: true, gust: 2,
        keys: [[-0.3, 'gaUp', 0.14, 'out'], [-0.24, 'gaBeatA', 0.06, 'in'], [-0.19, 'gaBeat2', 0.05, 'lin'], [0, 'gaBeat2F', 0.19, 'out']] },
      { at: 3.0, input: 'guard', wt: 7, str: 0.6, slow: 1, wind: -0.76, sfx: 'ktRear', body: true, gust: 3,
        keys: [[-0.58, 'gaRear2', 0.2], [-0.32, 'gaHigh2', 0.26], [-0.25, 'gaBeatB', 0.07, 'in'], [-0.2, 'gaBeat3', 0.05, 'lin'], [0, 'gaBeat3F', 0.2, 'out']] },
    ],
    tail: [[0.42, 'gaSettle', 0.3], [0.8, 'home', 0.36]], end: 0.84,
  },
});

KITS.kite = {
  name: 'Storm Kite', art: 'kite', storm: true, hp: 820, stats: { str: 38, def: 8, res: 22, spd: 30, eva: 25 }, stagger: 22,
  weak: ['frost'], resist: ['storm', 'wind'],
  moves: ['ktGlide', 'ktLash', 'ktBolt', 'ktGale'], ai: (F, u) => aiMix(F, u, ['ktGlide', 'ktLash', 'ktGale', 'ktBolt']),
};

FIGHTS.kite = { name: 'A Storm Kite', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'kite', x: 452, y: FIGHT_Y - 4 }] };
