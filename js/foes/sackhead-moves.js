'use strict';
// THE SACKHEAD (area 1 act 1, plan 19): his moves, kit and test fights (data only: tools/check.js loads this file).
// Drawn in js/foes/sackhead.js.
//
// The user's friend: the basic enemies all "attack with face or scratch/punch"; a very specific look fixes that ("Big
// bat man swings with big bat"). The user picked this look (2026-12-07) and asked for "that cool level of attacks for
// humanoids but dont outright copy" the rival, so that "even basic enemies [are] fun to fight".
//
// A tall, thin quarry hand with a burlap sack over his head, two holes cut in it. He pushes a millstone like a
// wheel on a hook-pole, and everything he does is that wheel: he bowls it, rides it, whirls it and spins it like a top.
// He never speaks, and he treats the wheel like a dog he's fond of. The act's rule is plates: the wheel's two iron
// hoops take the edge off the hero's cuts until the mage's Sunder cracks them, and he hammers new ones on.
//
// His moves (each its own rhythm; every blow guarded, aimed about 20 px up the target):
//   sqRoll   Yo-Yo Roll   He stops a long way off, unhooks the wheel and bowls it at one of them on a rope. It hits,
//                         bounces up over them and lands behind; he plants his feet and yanks, and it rolls back into
//                         them from behind before coming home. 2 hits: the second is timed off the yank.
//   sqRide   Wheel Ride   He hops up onto the wheel and rides it at them like a circus act, balancing with the pole.
//                         At the last moment he springs off: the wheel rams them, then he comes down heel first.
//                         2 hits close together: the wheel, then the heel.
//   sqFling  Millstone Fling  He walks in and whirls the wheel over his head on the pole, a slow loop, then a faster
//                         one, and brings it down on them; the floor cracks. 1 heavy hit: count the loops.
//   sqGrind  Grindstone   He stands the wheel up against them and spins it like a coin, whipping its rim with the
//                         pole to keep it going: each time its face comes round it bites. Then he kicks it into them
//                         and the grit gets in their eyes. 4 light hits in an even beat, then 1 that Blinds.
//   sqBrace  Re-hoop      At home: he stands the wheel up and hammers two new iron hoops onto it (plateUp). No blow.

Object.assign(MOVES, {
  // ---- Yo-Yo Roll. reach: he bowls from 120 px off, so the roll is always the same length
  sqRoll: {
    name: 'Yo-Yo Roll', who: 'sackhead', reach: 120, delay: 1.2,
    lead: [[0.3, 'walk1', 0.3], [0.62, 'walk2', 0.32, 'lin'], [0.86, 'rSet', 0.24, 'out']],
    blows: [
      { at: 1.96, input: 'guard', wt: 7, str: 0.62, wind: -0.5, sfx: 'sqBowl', body: true, roll: 1,
        keys: [[-0.82, 'rUnhook', 0.26], [-0.5, 'rCrouch', 0.28], [-0.36, 'rBowl', 0.14, 'in'], [-0.2, 'rBowlF', 0.16, 'lin'], [0, 'rHit', 0.2, 'lin'], [0.14, 'rHitF', 0.14, 'out']] },
      { at: 3.02, input: 'guard', wt: 7, str: 0.62, wind: -0.3, sfx: 'sqYank', body: true, roll: 2,
        keys: [[-0.56, 'rOver', 0.3, 'out'], [-0.4, 'rBehind', 0.16, 'in'], [-0.18, 'rYankA', 0.2, 'out'], [0, 'rYank', 0.18, 'in'], [0.14, 'rYankF', 0.14, 'out']] },
    ],
    tail: [[0.3, 'rYankR', 0.16, 'lin'], [0.46, 'rCatch', 0.16, 'lin'], [0.56, 'rCatchF', 0.1, 'out'], [0.74, 'rHook', 0.18], [1.24, 'back1', 0.5], [1.7, 'idle', 0.46, 'out']], end: 1.72,
  },
  // ---- Wheel Ride
  sqRide: {
    name: 'Wheel Ride', who: 'sackhead', reach: 30, delay: 1.3,
    lead: [[0.24, 'rdCrouch', 0.24], [0.5, 'rdHop', 0.26, 'out'], [0.72, 'rdOn', 0.22, 'in']],
    blows: [
      { at: 1.72, input: 'guard', wt: 6, str: 0.5, wind: -0.4, sfx: 'sqRam', body: true, ride: 1,
        keys: [[-0.68, 'rdRide1', 0.28], [-0.36, 'rdRide2', 0.32, 'lin'], [-0.14, 'rdLeap', 0.22, 'lin'], [0, 'rdRam', 0.14, 'lin'], [0.1, 'rdTuck', 0.1, 'out']] },
      { at: 2.2, input: 'guard', wt: 8, str: 0.74, wind: -0.2, sfx: 'sqHeel', body: true, ride: 2,
        keys: [[-0.12, 'rdTop', 0.2, 'out'], [0, 'rdDrop', 0.12, 'in'], [0.22, 'rdDropF', 0.22, 'out']] },
    ],
    tail: [[0.6, 'rdGrab', 0.38], [0.86, 'rdHook', 0.26, 'out'], [1.44, 'back1', 0.58], [1.9, 'idle', 0.46, 'out']], end: 1.92,
  },
  // ---- Millstone Fling: two loops over his head (the second faster), then down on them
  sqFling: {
    name: 'Millstone Fling', who: 'sackhead', reach: 40, delay: 1.4,
    lead: [[0.3, 'walk1', 0.3], [0.62, 'walk2', 0.32, 'lin'], [0.86, 'fSet', 0.24, 'out']],
    blows: [
      { at: 2.96, input: 'guard', wt: 13, str: 1.3, wind: -0.6, sfx: 'sqSlam', body: true, fling: true,
        keys: [[-1.8, 'fLift', 0.3, 'out'], [-1.5, 'fL1', 0.18, 'in'], [-1.32, 'fL2', 0.18, 'lin'], [-1.14, 'fL3', 0.18, 'lin'], [-0.96, 'fL4', 0.18, 'lin'],
          [-0.8, 'fL1', 0.16, 'lin'], [-0.68, 'fL2', 0.12, 'lin'], [-0.56, 'fL3', 0.12, 'lin'], [-0.44, 'fL4', 0.12, 'lin'],
          [-0.3, 'fTop', 0.14, 'lin'], [-0.12, 'fHang', 0.18, 'out'], [0, 'fSlam', 0.12, 'in'], [0.11, 'fSlamB', 0.11, 'out'], [0.3, 'fSlamF', 0.19]] },
    ],
    tail: [[0.6, 'fHaul', 0.3], [1.2, 'back1', 0.6], [1.66, 'idle', 0.46, 'out']], end: 1.68,
  },
  // ---- Grindstone: the wheel stood on its edge against them and spun like a coin (its spin: sackhead.js state)
  sqGrind: {
    name: 'Grindstone', who: 'sackhead', reach: 44, delay: 1.1,
    lead: [[0.3, 'walk1', 0.3], [0.62, 'walk2', 0.32, 'lin'], [0.86, 'gSet', 0.24, 'out'], [1.14, 'gFlick', 0.2, 'in']],
    blows: [
      { at: 1.5, input: 'guard', wt: 2, str: 0.24, wind: -0.2, sfx: 'sqGrind', body: true, grind: 1,
        keys: [[-0.22, 'gWindA', 0.08], [0, 'gWhipA', 0.08, 'in'], [0.1, 'gWhipAF', 0.1, 'out']] },
      { at: 1.96, input: 'guard', wt: 2, str: 0.24, wind: -0.2, sfx: 'sqGrind', body: true, grind: 2,
        keys: [[-0.22, 'gWindB', 0.08], [0, 'gWhipB', 0.08, 'in'], [0.1, 'gWhipBF', 0.1, 'out']] },
      { at: 2.42, input: 'guard', wt: 2, str: 0.24, wind: -0.2, sfx: 'sqGrind', body: true, grind: 3,
        keys: [[-0.22, 'gWindA', 0.08], [0, 'gWhipA', 0.08, 'in'], [0.1, 'gWhipAF', 0.1, 'out']] },
      { at: 2.88, input: 'guard', wt: 2, str: 0.24, wind: -0.2, sfx: 'sqGrind', body: true, grind: 4,
        keys: [[-0.22, 'gWindB', 0.08], [0, 'gWhipB', 0.08, 'in'], [0.1, 'gWhipBF', 0.1, 'out']] },
      { at: 3.8, input: 'guard', wt: 6, str: 0.5, wind: -0.5, sfx: 'sqKick', body: true, grind: 5, inflict: { id: 'blind', n: 2 },
        keys: [[-0.54, 'gStop', 0.2, 'out'], [-0.24, 'gKickA', 0.3], [0, 'gKick', 0.1, 'in'], [0.2, 'gKickF', 0.2, 'out']] },
    ],
    tail: [[0.5, 'gFetch', 0.3], [0.74, 'rHook', 0.24, 'out'], [1.34, 'back1', 0.6], [1.8, 'idle', 0.46, 'out']], end: 1.82,
  },
  // ---- Re-hoop: at home, two hoops hammered on with the pole's butt
  sqBrace: {
    name: 'Re-hoop', who: 'sackhead', ranged: true, plateUp: true, delay: 0.8,
    lead: [[0.3, 'bStand', 0.3], [0.62, 'bHoop', 0.32], [0.9, 'bLift', 0.28, 'out'], [1.02, 'bHit', 0.12, 'in'], [1.12, 'bHitB', 0.1, 'out'], [1.3, 'bLift', 0.18, 'out'], [1.42, 'bHit2', 0.12, 'in'], [1.53, 'bHitB', 0.11, 'out'],
      [1.8, 'bLook', 0.27], [2.0, 'bLook2', 0.2], [2.2, 'rHook', 0.2, 'out'], [2.5, 'idle', 0.3]],
    blows: [], tail: [], end: 2.52,
  },
});

// He opens with his signature roll. Re-hoop when both hoops are broken (never twice running); otherwise the other
// four in a seeded mix, never the same twice in a row.
function sqAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  m.n = (m.n || 0) + 1;
  if (u.platesMax && u.platesMax - u.plates >= 2 && m.prev !== 'sqBrace') return done('sqBrace');
  if (m.n === 1) return done('sqRoll');
  return done(aiMix(F, u, ['sqRoll', 'sqRide', 'sqFling', 'sqGrind'].filter(id => id !== m.prev)));
}
// plates: the wheel's two iron hoops, 18 Plate each (Sunder cracks them, Re-hoop puts them back)
KITS.sackhead = { name: 'Sackhead', art: 'sackhead', hp: 1300, stats: { str: 33, def: 14, res: 10, spd: 20 }, stagger: 32,
  weak: ['frost'], resist: ['earth'], plates: { n: 2, each: 18 }, moves: ['sqRoll', 'sqRide', 'sqFling', 'sqGrind', 'sqBrace'], ai: sqAi };

FIGHTS.sackhead = { name: 'The Sackhead', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sackhead', x: 452, y: FIGHT_Y }] };
// act 1's party: the hero and the mage (her Sunder cracks the hoops)
if (typeof withParty === 'function') FIGHTS.sackheadAct = withParty(FIGHTS.sackhead, [{ kind: 'mage' }], []);
if (typeof qxQuarryFights === 'function') qxQuarryFights();          // (js/foes/quarryox-moves.js)
