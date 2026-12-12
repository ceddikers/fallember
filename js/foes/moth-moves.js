'use strict';
// Lantern Moth (area 1 act 3): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A big moth hanging high over the field (js/foes/moth.js draws it), its swollen tail a lantern. Act 3's trick is "out
// of reach and harms": it hangs over the sword (aloft: blows that aren't arrows do half their physical damage until
// it is broken and drops into reach: engine.js fightAloft, plan 16), arrows bring it down, and its wing dust puts
// people to sleep (the healer's songs wake them; any blow that lands does too).
// It flies the Duskwing's way (js/wyvern.js): hov is its height, its wings beat by the clock and by the distance flown,
// and its strikes come down out of the air at a reach in front of him.
// Its moves (each with its own rhythm):
//   Wing Buffet   it comes down over him and beats its wings down on him: two fast, a climb, two fast, then it rears
//                 high and comes down with the whole body and the lantern swung under it (five blows, the last heavy).
//   Sleep Dust    from where it hangs: it climbs, and three great slow beats pour dust down over the party. Light
//                 blows; taken in full, each puts that one to sleep. (Spread: each beat's dust falls on one of them.)
//   Lantern Drop  the set piece. It climbs high over him, hangs there while the lantern swells to a blaze, tips over,
//                 folds and falls, and throws its wings open at the last moment to swing the lantern down onto him.
//                 One heavy blow. Burns.
//   Dart          (more moves, 2026-12-06: its quick move) it folds its wings back and darts straight in at him, the
//                 whole body clipping him, then throws itself back with one hard backhand beat of the wings down on him.
//                 Two quick blows, the first landing at 0.72 s.
//   Lamp Swing    (plan 19, its basic attack) it unrolls its proboscis into a long feeler with a glowing bead at the end
//                 and swings it like a flail: back, up, over and down on him (a light clip), on round as it climbs, a
//                 hang at the top, and its whole body thrown down into the second swing. Two blows, the second heavy.

Object.assign(MOVES, {
  // ---- Wing Buffet. reach: its body hangs over him, its wings come down on him
  lmBuffet: {
    name: 'Wing Buffet', who: 'moth', reach: 14, delay: 1.1,
    lead: [[0.14, 'lmLift', 0.14], [0.5, 'lmCross', 0.36, 'in'], [0.72, 'lmBrake', 0.22, 'out']],
    blows: [
      { at: 1.2, input: 'guard', wt: 3, str: 0.32, wind: -0.3, sfx: 'lmFlap', body: true, buffet: 1,
        keys: [[-0.3, 'bfRise', 0.18], [-0.12, 'bfUp', 0.18], [0, 'bf1', 0.12, 'in'], [0.1, 'bf1F', 0.1, 'out']] },
      { at: 1.42, input: 'guard', wt: 3, str: 0.32, wind: -0.08, sfx: 'lmFlap', body: true, buffet: 2,
        keys: [[0, 'bf2', 0.06, 'in'], [0.12, 'bf2F', 0.12, 'out']] },
      { at: 2.1, input: 'guard', wt: 3, str: 0.32, wind: -0.36, sfx: 'lmFlap', body: true, buffet: 3,
        keys: [[-0.34, 'bfClimb', 0.16], [-0.14, 'bfUp3', 0.2], [0, 'bf3', 0.14, 'in'], [0.1, 'bf3F', 0.1, 'out']] },
      { at: 2.32, input: 'guard', wt: 3, str: 0.32, wind: -0.08, sfx: 'lmFlap', body: true, buffet: 4,
        keys: [[0, 'bf4', 0.06, 'in'], [0.12, 'bf4F', 0.12, 'out']] },
      { at: 3.1, input: 'guard', wt: 8, str: 0.85, wind: -0.6, sfx: 'lmHum', body: true, buffet: 5,
        keys: [[-0.46, 'bfHigh', 0.16], [-0.16, 'bfTop', 0.3], [0, 'bf5', 0.16, 'in'], [0.18, 'bf5F', 0.18, 'out']] },
    ],
    tail: [[0.4, 'lmOut', 0.22], [0.8, 'home', 0.4]], end: 0.82,
  },
  // ---- Sleep Dust. spread: each blow falls on one of the party; the dust leaves its wings 0.6 s before it lands
  lmDust: {
    name: 'Sleep Dust', who: 'moth', ranged: true, spread: true, delay: 1.2,
    lead: [[0.3, 'dsRise', 0.3], [0.7, 'dsUp', 0.4, 'out']],
    blows: [
      { at: 1.9, input: 'guard', wt: 2, str: 0.12, mag: 0.22, wind: -0.6, sfx: 'lmDust', body: true, dust: 1, inflict: { id: 'sleep', n: 2 },
        keys: [[-0.9, 'dsHold', 0.3], [-0.6, 'dsBeat', 0.3, 'in'], [-0.3, 'dsBeatF', 0.3, 'out'], [0, 'dsUp2', 0.3]] },
      { at: 2.8, input: 'guard', wt: 2, str: 0.12, mag: 0.22, wind: -0.56, sfx: 'lmDust', body: true, dust: 2, inflict: { id: 'sleep', n: 2 },
        keys: [[-0.56, 'dsBeat2', 0.18, 'in'], [-0.3, 'dsBeatF', 0.26, 'out'], [0, 'dsUp', 0.3]] },
      { at: 3.5, input: 'guard', wt: 2, str: 0.12, mag: 0.22, wind: -0.46, sfx: 'lmDust', body: true, dust: 3, inflict: { id: 'sleep', n: 2 },
        keys: [[-0.46, 'dsBeat3', 0.08, 'in'], [-0.24, 'dsBeatF', 0.22, 'out'], [0, 'dsUp', 0.24]] },
    ],
    tail: [[0.5, 'dsSettle', 0.3], [1.0, 'home', 0.5]], end: 1.02,
  },
  // ---- Dart (more moves, Lantern Moth). reach: it strikes with its body right in front of him
  lmDart: {
    name: 'Dart', who: 'moth', reach: 12, delay: 0.9,
    lead: [[0.1, 'lmLift', 0.1], [0.46, 'dtDive', 0.36, 'in']],
    blows: [
      { at: 0.72, input: 'guard', wt: 4, str: 0.4, wind: -0.26, sfx: 'lmDart', body: true, dart: 1,
        keys: [[0, 'dt1', 0.26, 'in'], [0.12, 'dt1F', 0.12, 'out']] },
      { at: 1.02, input: 'guard', wt: 4, str: 0.38, wind: -0.1, sfx: 'lmFlap', body: true, dart: 2,
        keys: [[0, 'dt2', 0.12, 'in'], [0.14, 'dt2F', 0.14, 'out']] },
    ],
    tail: [[0.36, 'lmOut', 0.22], [0.76, 'home', 0.4]], end: 0.78,
  },
  // ---- Lamp Swing (plan 19, its basic attack): reach: it hangs in front of him and the bead on its feeler reaches him
  lmSwing: {
    name: 'Lamp Swing', who: 'moth', reach: 30, delay: 1.0,
    lead: [[0.12, 'lmLift', 0.12], [0.48, 'lmCross', 0.36, 'in'], [0.72, 'lmBrake', 0.24, 'out'], [1.0, 'lsUncoil', 0.28]],
    blows: [
      { at: 1.6, input: 'guard', wt: 3, str: 0.34, wind: -0.3, sfx: 'lmWhirl', body: true, swing: 1,
        keys: [[-0.3, 'lsBack', 0.16, 'in'], [-0.14, 'lsOver', 0.16, 'lin'], [0, 'ls1', 0.14, 'in'], [0.16, 'ls1F', 0.16, 'out']] },
      { at: 2.5, input: 'guard', wt: 6, str: 0.52, wind: -0.4, sfx: 'lmWhirl', body: true, swing: 2,
        keys: [[-0.62, 'lsClimb', 0.12], [-0.4, 'lsTop', 0.22, 'out'], [-0.18, 'lsTopH', 0.22], [0, 'ls2', 0.18, 'in'], [0.24, 'ls2F', 0.24, 'out']] },
    ],
    tail: [[0.5, 'lsReel1', 0.26, 'out'], [0.78, 'lsReel', 0.28], [1.06, 'lmOut', 0.3], [1.34, 'home', 0.3]], end: 1.36,
  },
  // ---- Lantern Drop. reach: its body comes down just in front of him, the lantern swung under it onto him
  lmDrop: {
    name: 'Lantern Drop', who: 'moth', reach: 10, delay: 1.4,
    lead: [[0.16, 'lmLift', 0.16], [0.7, 'dpClimb', 0.54, 'out']],
    blows: [
      { at: 2.5, input: 'guard', wt: 11, str: 1.15, mag: 0.35, wind: -0.9, sfx: 'lmHum', body: true, drop: true, inflict: { id: 'burn', n: 2 },
        keys: [[-1.58, 'dpHang', 0.22], [-1.36, 'dpBeat', 0.22, 'in'], [-1.12, 'dpSink', 0.24], [-0.88, 'dpBeat2', 0.24, 'in'], [-0.54, 'dpGlow', 0.34, 'out'], [-0.32, 'dpFold', 0.22, 'in'], [-0.08, 'dpFall', 0.24, 'in'], [0, 'dpHit', 0.08, 'lin'], [0.12, 'dpHitB', 0.12, 'out'], [0.3, 'dpHitF', 0.18]] },
    ],
    tail: [[0.56, 'dpRise', 0.3], [1.0, 'lmOut', 0.44], [1.4, 'home', 0.4]], end: 1.42,
  },
});

// aloft: what share of a blow's physical damage reaches it while it hangs out of reach (engine.js fightAloft: plan 16)
KITS.moth = { name: 'Lantern Moth', art: 'moth', hp: 640, stats: { str: 30, def: 6, res: 16, mag: 26, spd: 26, eva: 10 }, stagger: 18, weak: ['storm'], resist: [],
  aloft: 0.5,
  moves: ['lmSwing', 'lmBuffet', 'lmDust', 'lmDrop', 'lmDart'],
  // it dusts a party that is all awake; otherwise it batters them or drops on them
  // (plan 19) Lamp Swing is its basic attack, the one it reaches for most
  ai: (F, u) => (F.living('hero').some(h => fxHas(h, 'sleep')) ? aiMix(F, u, ['lmSwing', 'lmBuffet', 'lmSwing', 'lmDrop', 'lmDart']) : aiMix(F, u, ['lmSwing', 'lmDust', 'lmBuffet', 'lmSwing', 'lmDrop', 'lmDart'])) };
FIGHTS.moth = { name: 'A Lantern Moth', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'moth', x: 452, y: FIGHT_Y }] };
