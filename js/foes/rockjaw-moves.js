'use strict';
// Rockjaw (area 1 act 1): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A lizard-mole with a stone-plated head and a soft, furred back. It burrows: it goes under the floor and comes up
// under someone, and the player watches the floor crack and guards in time.
//   rjButt    Head Butt   scuttles in and drives its stone head into him: one, a pause, then two fast. 3 hits.
//   rjGrit    Grit Spray  plants itself and scoops the floor at him with its spade claws, three quick throws, a
//                         pause, two more; the last gets grit in his eyes (Blind). 5 light hits.
//   rjBurrow  Burrow      its set piece: it digs in at home and is gone, a ridge of earth runs across the floor to
//                         him and stops; the floor cracks under him (the warning) and it bursts up beside him,
//                         stone head first, jaws snapping.
//                         1 heavy blow with the whole body. It drops back down its hole and comes up at home.
//   rjLunge   Lunge Bite  (more moves, Rockjaw) its quick one: it gathers low and darts across the floor like a
//                         monitor lizard, jaws opening as it comes, and bites (lands at 0.84 s); then it twists its
//                         whole body and wrenches its head aside. 2 hits: the bite, a short beat, the wrench.
// Every blow is guarded (input 'guard'). The landings are what the player learns; the keys round them are the body.
Object.assign(MOVES, {
  rjButt: {
    name: 'Head Butt', who: 'rockjaw', lagOff: ['head', 'neck', 'jaw'], reach: 52, delay: 1,
    lead: [[0.2, 'scut1', 0.2], [0.42, 'scut2', 0.22, 'lin'], [0.58, 'arrive', 0.16, 'out']],
    blows: [
      { at: 1.08, input: 'guard', wt: 5, str: 0.55, wind: -0.34, sfx: 'rjGrowl', body: true,
        keys: [[-0.3, 'btBack', 0.16, 'out'], [-0.12, 'btBack2', 0.18], [-0.04, 'btGo', 0.08, 'in'], [0, 'butt', 0.04, 'lin'], [0.18, 'buttF', 0.18, 'out']] },
      { at: 1.7, input: 'guard', wt: 4, str: 0.45, body: true,
        keys: [[-0.26, 'btBack', 0.2, 'out'], [-0.06, 'btBack2', 0.12], [0, 'butt2', 0.06, 'in'], [0.14, 'btSnap', 0.1, 'out']] },
      { at: 1.94, input: 'guard', wt: 7, str: 0.7, body: true, sfx: 'rjGrowl', wind: -0.1,
        keys: [[0, 'butt3', 0.08, 'in'], [0.2, 'butt3F', 0.2, 'out']] },
    ],
    tail: [[0.4, 'back1', 0.2], [0.66, 'trnA', 0.26, 'in'], [0.9, 'turn', 0.24, 'out'], [1.22, 'homeRun', 0.32, 'lin'], [1.46, 'hmA', 0.24, 'in'], [1.7, 'homeT', 0.24, 'out']], end: 1.72,
  },
  rjGrit: {
    name: 'Grit Spray', who: 'rockjaw', reach: 54, delay: 1.1,
    lead: [[0.2, 'scut1', 0.2], [0.42, 'scut2', 0.22, 'lin'], [0.58, 'arrive', 0.16, 'out'], [0.82, 'grPlant', 0.24]],
    blows: [
      { at: 1.06, input: 'guard', wt: 2, str: 0.2, wind: -0.24, sfx: 'rjHuff', body: true,
        keys: [[-0.12, 'grCockN', 0.12], [0, 'grFlingN', 0.06, 'in'], [0.12, 'grCockF', 0.12, 'out']] },
      { at: 1.28, input: 'guard', wt: 2, str: 0.2, body: true,
        keys: [[0, 'grFlingF', 0.06, 'in'], [0.12, 'grCockN', 0.12, 'out']] },
      { at: 1.5, input: 'guard', wt: 2, str: 0.2, body: true,
        keys: [[0, 'grFlingN', 0.06, 'in'], [0.2, 'grSettle', 0.2, 'out']] },
      { at: 2.14, input: 'guard', wt: 2, str: 0.22, wind: -0.3, sfx: 'rjHuff', body: true,
        keys: [[-0.3, 'grDeep', 0.18], [-0.08, 'grCockF', 0.16, 'out'], [0, 'grFlingF', 0.06, 'in'], [0.12, 'grCockN', 0.12, 'out']] },
      { at: 2.36, input: 'guard', wt: 3, str: 0.26, body: true, inflict: { id: 'blind', n: 2 },
        keys: [[0, 'grBoth', 0.06, 'in'], [0.22, 'grEnd', 0.22, 'out']] },
    ],
    tail: [[0.4, 'back1', 0.18], [0.66, 'trnA', 0.26, 'in'], [0.9, 'turn', 0.24, 'out'], [1.22, 'homeRun', 0.32, 'lin'], [1.46, 'hmA', 0.24, 'in'], [1.7, 'homeT', 0.24, 'out']], end: 1.72,
  },
  rjBurrow: {
    name: 'Burrow', who: 'rockjaw', lagOff: ['head', 'neck', 'jaw'], reach: 44, delay: 1.3,
    // it noses down and digs in where it stands, the claws churning, and sinks out of sight; then the ridge of
    // earth runs to him (adv) and stops; it waits under the floor while the cracks spread
    lead: [[0.24, 'dg0', 0.24], [0.42, 'dgA', 0.18, 'in'], [0.58, 'dgB', 0.16], [0.74, 'dgC', 0.16], [0.9, 'dgD', 0.16], [1.06, 'dgGone', 0.16, 'in'],
      [1.5, 'tun1', 0.44, 'lin'], [1.9, 'tun2', 0.4, 'out'], [2.3, 'lurk', 0.4]],
    blows: [
      { at: 2.76, input: 'guard', wt: 12, str: 1.35, wind: -0.46, sfx: 'rjRumble', body: true,
        keys: [[-0.3, 'lurk2', 0.16, 'out'], [-0.12, 'bur0', 0.18, 'in'], [-0.04, 'burOpen', 0.08, 'out'], [0, 'burst', 0.04, 'in'], [0.2, 'burstF', 0.2, 'out']] },
    ],
    // it hangs on a beat, worrying him, then drops back down its hole, runs home under the floor and comes up
    tail: [[0.42, 'hang', 0.22, 'out'], [0.62, 'drop', 0.2, 'in'], [0.8, 'drop2', 0.18, 'out'],
      [1.36, 'tunHome', 0.56, 'lin'], [1.58, 'riseA', 0.22, 'out'], [1.9, 'riseB', 0.32, 'out'], [2.12, 'home', 0.22]], end: 2.14,
  },
  // (more moves, Rockjaw) Lunge Bite: no scuttle, one low dart from home; the body gathers back first (the head
  // drawn in, the shape that strikes), the jaws open as it arrives, the bite, then the wrench thrown by the tail
  rjLunge: {
    name: 'Lunge Bite', who: 'rockjaw', lagOff: ['head', 'neck', 'jaw'], reach: 60, delay: 0.8,
    lead: [[0.14, 'lnCoil', 0.14, 'out'], [0.42, 'lnDash', 0.28, 'in'], [0.62, 'lnReach', 0.2, 'lin']],
    blows: [
      { at: 0.84, input: 'guard', wt: 5, str: 0.5, wind: -0.7, sfx: 'rjHiss', body: true,
        keys: [[-0.08, 'lnOpen', 0.14, 'out'], [0, 'lnBite', 0.08, 'in'], [0.14, 'lnHold', 0.14, 'out']] },
      { at: 1.18, input: 'guard', wt: 6, str: 0.5, body: true,
        keys: [[-0.08, 'lnTwist', 0.1, 'out'], [0, 'lnWrench', 0.08, 'in'], [0.2, 'lnWrenchF', 0.2, 'out']] },
    ],
    tail: [[0.42, 'back1', 0.22], [0.66, 'trnA', 0.24, 'in'], [0.9, 'turn', 0.24, 'out'], [1.22, 'homeRun', 0.32, 'lin'], [1.46, 'hmA', 0.24, 'in'], [1.7, 'homeT', 0.24, 'out']], end: 1.72,
  },
  // (plan 19 section 2) Hammerhead: it scuttles in and plants its spade hands, rears its front off the floor and
  // draws its neck far back, the stone head tipped up over its shoulders (the hammer raised, creeping higher, gravel
  // sliding off the plate, the seams glowing); then the whole front comes down behind the head and the plate is
  // swung down on him like a hammer and on into the floor, which splits away from it. It works its head free. 1 heavy hit.
  rjHammer: {
    name: 'Hammerhead', who: 'rockjaw', lagOff: ['head', 'neck', 'jaw'], reach: 58, delay: 1.1,
    lead: [[0.2, 'scut1', 0.2], [0.42, 'scut2', 0.22, 'lin'], [0.58, 'arrive', 0.16, 'out']],
    blows: [
      { at: 1.56, input: 'guard', wt: 10, str: 1.2, wind: -0.62, sfx: 'rjGrowl', body: true,
        keys: [[-0.82, 'hhSet', 0.16, 'out'], [-0.56, 'hhRear', 0.26, 'out'], [-0.24, 'hhTop', 0.32], [-0.07, 'hhSwing', 0.17, 'in'], [0, 'hhSmash', 0.07, 'in'], [0.26, 'hhSmashF', 0.26, 'out']] },
    ],
    tail: [[0.52, 'hhPry', 0.26, 'out'], [0.7, 'hhFree', 0.18, 'out'], [0.96, 'trnA', 0.26, 'in'], [1.2, 'turn', 0.24, 'out'], [1.52, 'homeRun', 0.32, 'lin'], [1.76, 'hmA', 0.24, 'in'], [2.0, 'homeT', 0.24, 'out']], end: 2.02,
  },
});

// The kit. Its head is one plate (Plate 26 while whole): the mage's Sunder breaks it and it stays broken, and
// then the hero's cuts bite. Burrow never twice running; otherwise a seeded mix.
function rjAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  const id = aiMix(F, u, ['rjHammer', 'rjButt', 'rjLunge', 'rjGrit', 'rjBurrow']);
  return done(id === 'rjBurrow' && m.prev === 'rjBurrow' ? 'rjButt' : id);
}
KITS.rockjaw = { name: 'Rockjaw', art: 'rockjaw', hp: 1050, stats: { str: 30, def: 14, res: 9, spd: 16 }, stagger: 26,
  weak: ['water'], resist: ['earth'], plates: { n: 1, each: 26 }, moves: ['rjButt', 'rjGrit', 'rjBurrow', 'rjLunge', 'rjHammer'], ai: rjAi };
FIGHTS.rockjaw = { name: 'A Rockjaw', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rockjaw', x: 452, y: FIGHT_Y }] };
