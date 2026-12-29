'use strict';
// Shellback (area 1 act 1): its moves, its kit and a test fight (data only: tools/check.js loads this file). docs/plan/done/16-monsters.md
//
// A young Shell Beast. It teaches its parent's rule early: three of its shell bands are plates (hits glance
// off until the mage's spells crack them), and when two are broken it grows them back.
//   shSnap   Snap         scuttles in, draws its head back under its front band, and bites once. 1 hit, quick.
//   shClaw   Claw Flurry  rears up and rakes with its front claws: two, a pause, then three fast. 5 light hits.
//   shRoll   Shell Roll   it tucks into a ball, rocks back, and rolls into him across the floor; bounces off and
//                         rolls home. 1 heavy blow with the whole body (its set piece).
//   shSlam   Shell Slam   (more moves, Shellback) its slow one: it scuttles in and heaves itself up on its hind
//                         legs, slowly, the bands clattering and the seams lighting as it climbs, head drawn in;
//                         one last heave, and it drops its whole shelled front on him. 1 heavy blow at 2.4 s.
//   shShell  Shell Up     at home: it grips the floor, a shudder runs down its bands and the broken ones grow
//                         back (plateUp). No blow.
// Every blow is guarded (input 'guard'). The landings are what the player learns; the keys round them are the body.
Object.assign(MOVES, {
  shSnap: {
    name: 'Snap', who: 'shellback', lagOff: ['head', 'neck', 'jaw'], reach: 46, delay: 0.8,
    // (more moves, Shellback) re-timed quicker: a shorter scuttle, the bite lands at 0.9 s (was 1.02)
    lead: [[0.16, 'scut1', 0.16], [0.34, 'scut2', 0.18, 'lin'], [0.46, 'arrive', 0.12, 'out']],
    blows: [
      { at: 1.25, input: 'guard', wt: 6, str: 0.8, wind: -0.32, sfx: 'shHiss', body: true,
        keys: [[-0.3, 'snCoil', 0.14, 'out'], [-0.14, 'snCoil2', 0.16], [-0.05, 'snGo', 0.09, 'in'], [0, 'snap', 0.05, 'lin'], [0.16, 'snapF', 0.16, 'out']] },
    ],
    tail: [[0.34, 'back1', 0.18], [0.6, 'trnA', 0.26, 'in'], [0.84, 'turn', 0.24, 'out'], [1.14, 'homeRun', 0.3, 'lin'], [1.38, 'hmA', 0.24, 'in'], [1.62, 'homeT', 0.24, 'out']], end: 1.64,
  },
  shClaw: {
    name: 'Claw Flurry', who: 'shellback', reach: 30, delay: 1.1,
    lead: [[0.2, 'scut1', 0.2], [0.42, 'scut2', 0.22, 'lin'], [0.56, 'arrive', 0.14, 'out']],
    blows: [
      { at: 1.4, input: 'guard', wt: 3, str: 0.3, wind: -0.3, sfx: 'shHiss',
        keys: [[-0.44, 'rkRise', 0.2], [-0.2, 'rkUpN', 0.16, 'out'], [0, 'rkN', 0.07, 'in'], [0.1, 'rkNF', 0.1, 'out']] },
      { at: 1.68, input: 'guard', wt: 3, str: 0.3,
        keys: [[-0.07, 'rkUpF', 0.05], [0, 'rkF', 0.07, 'in'], [0.12, 'rkFF', 0.1, 'out']] },
      { at: 2.5, input: 'guard', wt: 3, str: 0.3, wind: -0.4, sfx: 'shHiss',
        keys: [[-0.42, 'rkHigh', 0.24, 'out'], [-0.12, 'rkCock', 0.2], [0, 'rkN', 0.06, 'in'], [0.1, 'rkNF', 0.08, 'out']] },
      { at: 2.78, input: 'guard', wt: 3, str: 0.3,
        keys: [[-0.07, 'rkUpF', 0.05], [0, 'rkF', 0.07, 'in'], [0.1, 'rkFF', 0.08, 'out']] },
      { at: 3.06, input: 'guard', wt: 4, str: 0.4,
        keys: [[-0.07, 'rkUpN', 0.05], [0, 'rkN2', 0.07, 'in'], [0.16, 'rkEnd', 0.16, 'out']] },
    ],
    tail: [[0.4, 'rkDown', 0.24], [0.66, 'trnA', 0.26, 'in'], [0.9, 'turn', 0.24, 'out'], [1.2, 'homeRun', 0.3, 'lin'], [1.44, 'hmA', 0.24, 'in'], [1.68, 'homeT', 0.24, 'out']], end: 1.7,
  },
  shRoll: {
    name: 'Shell Roll', who: 'shellback', reach: 16, delay: 1.2,
    lead: [[0.26, 'tuck0', 0.26], [0.6, 'tuck', 0.34, 'out']],
    blows: [
      { at: 1.85, input: 'guard', wt: 12, str: 1.3, wind: -0.6, sfx: 'shHiss', body: true,
        keys: [[-0.66, 'rlRock', 0.22, 'out'], [-0.46, 'rlRock2', 0.2], [-0.42, 'rlGo', 0.04, 'in'], [-0.02, 'rolling', 0.4, 'in'], [0, 'ram', 0.02, 'lin'], [0.22, 'ramF', 0.22, 'out']] },
    ],
    tail: [[0.5, 'rlLand', 0.28, 'in'], [1.1, 'rlHome', 0.6, 'lin'], [1.3, 'rlStop', 0.2, 'out'], [1.62, 'rlOpen', 0.32], [1.95, 'home', 0.33, 'out']], end: 1.97,
  },
  // (more moves, Shellback) Shell Slam: a long climb onto its hind legs (the build), then the drop
  shSlam: {
    name: 'Shell Slam', who: 'shellback', reach: 44, delay: 1.3,
    lead: [[0.2, 'scut1', 0.2], [0.42, 'scut2', 0.22, 'lin'], [0.56, 'arrive', 0.14, 'out'],
      [0.92, 'slRise0', 0.34], [1.36, 'slRise', 0.44, 'out'], [1.74, 'slTop', 0.38]],
    blows: [
      { at: 2.4, input: 'guard', wt: 13, str: 1.4, wind: -0.6, sfx: 'shHiss', body: true,
        keys: [[-0.22, 'slHitch', 0.44, 'out'], [0, 'slam', 0.2, 'in'], [0.24, 'slamF', 0.24, 'out']] },
    ],
    tail: [[0.56, 'slUp', 0.3], [0.8, 'trnA', 0.24, 'in'], [1.04, 'turn', 0.24, 'out'], [1.34, 'homeRun', 0.3, 'lin'], [1.58, 'hmA', 0.24, 'in'], [1.82, 'homeT', 0.24, 'out']], end: 1.84,
  },
  // (plan 19 section 2) Shell Spin: it scuttles in, rears and throws itself over onto its back, rocks, then kicks itself
  // round on the dome of its shell, faster and faster, and skitters into him like a top, the rim of its bands a
  // buzz-saw at shin height striking sparks off the floor: two quick saw bites, a hop, and a hard one that throws it
  // off him; it runs down, wobbles, and hops back onto its feet. 3 hits (the third heavy).
  shSpin: {
    name: 'Shell Spin', who: 'shellback', reach: 40, delay: 1.1,
    lead: [[0.18, 'scut1', 0.18], [0.38, 'ssRun', 0.2, 'lin'], [0.52, 'ssBrake', 0.14, 'out'], [0.62, 'ssTipA', 0.1, 'out'], [0.72, 'ssTip', 0.1], [0.82, 'ssOver', 0.1, 'in'],
      [0.98, 'ssRock', 0.18, 'out'], [1.22, 'ssWind1', 0.24, 'in'], [1.46, 'ssWind2', 0.24, 'lin']],
    blows: [
      { at: 1.9, input: 'guard', wt: 3, str: 0.35, wind: -0.44, sfx: 'shHiss', body: true,
        keys: [[-0.26, 'ssSkit', 0.18, 'lin'], [-0.1, 'ssSkit2', 0.16, 'lin'], [0, 'ssBite', 0.1, 'lin'], [0.12, 'ssGrind', 0.12, 'lin']] },
      { at: 2.16, input: 'guard', wt: 3, str: 0.35, body: true,
        keys: [[0, 'ssBite2', 0.1, 'lin'], [0.1, 'ssGrind2', 0.1, 'lin']] },
      { at: 2.48, input: 'guard', wt: 8, str: 0.8, wind: -0.16, body: true,
        keys: [[-0.06, 'ssKick', 0.1, 'out'], [0, 'ssBite3', 0.06, 'in'], [0.22, 'ssOff', 0.22, 'out']] },
    ],
    tail: [[0.52, 'ssSlow', 0.3, 'out'], [0.8, 'ssWob', 0.28, 'out'], [1.0, 'ssHop', 0.2, 'out'], [1.16, 'ssUp', 0.16, 'in'],
      [1.4, 'ssTrnA', 0.24, 'in'], [1.62, 'ssTurn', 0.22, 'out'], [1.92, 'ssHomeRun', 0.3, 'lin'], [2.16, 'ssHmA', 0.24, 'in'], [2.4, 'ssHomeT', 0.24, 'out']], end: 2.42,
  },
  shShell: {
    name: 'Shell Up', who: 'shellback', ranged: true, plateUp: true, delay: 0.7,
    lead: [[0.3, 'suIn', 0.3], [0.7, 'suGrip', 0.4, 'out'], [1.3, 'suRip', 0.6, 'lin'], [1.5, 'suLock', 0.2, 'in'], [2.0, 'suRise', 0.5, 'out'], [2.45, 'suHome', 0.45]],
    blows: [], tail: [], end: 2.5,
  },
});

// The kit. plates: three of its bands, 20 Plate each (Sunder breaks them, Shell Up grows them back): whole,
// his cuts lose 60 from their physical half, so the mage's spells matter, but he can still wear it down.
// Shell Up when two are broken, never twice running; otherwise its attacks in a seeded mix.
function shAi(F, u) {
  const m = u.mem, done = id => { m.prev = id; return id; };
  if (u.platesMax - u.plates >= 2 && m.prev !== 'shShell') return done('shShell');
  return done(aiMix(F, u, ['shSpin', 'shSnap', 'shClaw', 'shSlam', 'shSpin', 'shRoll']));
}
KITS.shellback = { name: 'Shellback', art: 'shellback', hp: 900, stats: { str: 28, def: 16, res: 8, spd: 17 }, stagger: 26,
  weak: ['storm'], resist: ['water'], plates: { n: 3, each: 20 }, moves: ['shSnap', 'shClaw', 'shRoll', 'shSlam', 'shShell', 'shSpin'], ai: shAi };
FIGHTS.shellback = { name: 'A Shellback', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'shellback', x: 452, y: FIGHT_Y }] };
