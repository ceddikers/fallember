'use strict';
// The rival (plan 18, rival): his moves, his kit, his duel rules and the test fight (data and engine logic only:
// tools/check.js loads this in Node). Drawn in js/foes/rival.js. It replaces act2.js's stand-in (the hero's body
// washed gold, with the hero's cuts as his), which act2.js no longer builds.
//
// docs/plan/12-story.md §6 and docs/plan/done/18-finish-area-1.md §2: the first duel is the hero alone, at act 2. A loud,
// proud swordsman who names his moves out loud, keeps score and is never cruel. A broad ember blade with white-gold
// fire. He fights like a showman: fast flashy strings, a heavy charged leap, a leaping pair, a feint, and after every
// string a pose that leaves him wide open.
//
// The duel's rules (engine hooks tagged "plan 18, rival"):
//  - On guard: he parries every cut of the hero's that is out of time (a miss or a wrong key): no damage, and the
//    string ends there as a miss always ends it. Not while he is broken.
//  - Sloppy strings get punished: when the hero's attack on him has a missed press and no clean one (or two misses),
//    he answers at once with a quick cut of his own (My Turn!), which the hero guards. His own turn still comes when it
//    would have.
//  - The opening: after each of his strings he strikes a pose (u.stance), and stays in it until the hero hits him or
//    his next move. A cut in time on him while he poses hits harder (RV_OPEN_MUL) and fills his stagger more.
//
// Every blow is guarded (input 'guard'). His moves, by their rhythm:
//   rvFlash   Sunflash!         a burst in: a falling cut and a rising backhand. 2 hits, quick (0.78, 1.30).
//   rvStar    Three-Star Cut!   a falling cut, a backhand, a full spin into a flat cut, and a two-handed cut from
//                               overhead. 4 hits (0.78, 1.24, 2.16, 2.84): two quick, a wait through the spin, the last
//                               heavy.
//   rvSun     Sunfall!          at home he lifts the blade and lets the fire climb it, long enough to read; then a leap
//                               the width of the field and down through him. 1 heavy hit (2.86).
//   rvLeap    Skylark!          from home, one jump all the way over: a cut down as he lands, and a rising cut that
//                               throws him up off the floor. 2 hits (1.06, 1.68).
//   rvFeint   Half Moon!        Sunflash's opening, the same to the frame: but the first cut is a fake (his shoulders
//                               jolt where Sunflash would land, the blade stays up), then a wide crescent from low, and
//                               a backhand. 2 hits (1.08, 1.64). A press on the fake is an early miss.
//   rvCounter My Turn!          the answer to a sloppy string: a skip in and one flat cut. 1 hit (0.62).
//   rvWave    Crescent Fang!    (sword energy, v0.57.2) from home: a falling cut throws a crescent of his fire across the
//                               field, a rising backhand a second; then both hands on the blade overhead as the fire
//                               climbs it, and one great crescent down at the hero, slower and heavier. 3 hits (1.30,
//                               2.06, 3.56), each blocked as it arrives.
//   rvLine    Sunbreak!         (sword energy, v0.57.2) the blade lifted, the fire climbing it, then driven into the
//                               floor: a line of fire runs along the ground to the hero and erupts under them; he wrenches
//                               the blade up out of the floor and the pillar bursts again. 2 hits (2.30, 2.90).
//   rvKiss    Heartstopper!     (close up, v0.57.3) a flash step right up to the hero, a wink, a flick off their brow
//                               (a spark), then the blade driven in from right there and the light let go through them,
//                               twice. 3 hits (1.20, 1.86, 2.24).
//   rvWheel   Golden Wheel!     (set piece) at half health, the first time and every fifth turn after: "Okay. Now I'm
//                               trying." The fire takes the whole blade; in, two cuts, a full spin, a backhand, a
//                               rising cut that launches him, and down from the top of it. 6 hits.

// ---------------------------------------------------------------- how he gets there
// a burst across the field: a dip onto the front foot, then one long skim in (adv 1 at 0.40)
const RV_IN = [[0.14, 'ready', 0.14], [0.40, 'dash', 0.24, 'out']];
// back home after a string, and into his pose (the opening): settle, the skip home, the pose
const rvTail = pose => [[0.26, 'settle', 0.16], [0.62, 'home', 0.3, 'out'], [0.98, pose, 0.3]];
// the falling cut that opens most of his strings (from the blade up behind his head) and the rising backhand off it
const RV_FALL = (at, o = {}) => Object.assign({ at, input: 'guard', wt: 5, str: 0.6, wind: -0.2, sfx: 'rvSwish',
  keys: [[-0.26, 'fcG', 0.12], [0, 'fc', 0.045, 'in'], [0.12, 'fcF', 0.08, 'out']], slash: { a0: 110, a1: -40, r: 44, w: 8 } }, o);
const RV_BACK = (at, lead = -0.22, o = {}) => Object.assign({ at, input: 'guard', wt: 5, str: 0.6, wind: -0.18, sfx: 'rvSwish',
  keys: [[lead, 'rbG', 0.08], [0, 'rb', 0.045, 'in'], [0.12, 'rbF', 0.08, 'out']], slash: { a0: -150, a1: 70, r: 44, w: 8 } }, o);

Object.assign(MOVES, {
  // (v0.57.4, the user: "cooler moves than the simple slash ones") Lightning Cross: a flash step through the hero,
  // cutting as he passes; round, and back through the other way; then, his back to them, the blade flicked down at his
  // side, and the cross of light he left on them goes off. 3 hits (0.62, 1.26, 1.88): two quick passes, then the blast.
  rvFlash: {
    name: 'Lightning Cross', call: 'LIGHTNING CROSS!', who: 'rival', reach: 44, delay: 0.85, fromStance: true, stance: 'poseA', blinkHome: true,
    lead: [[0.12, 'ready', 0.12]],
    blows: [
      { at: 0.62, input: 'guard', wt: 5, str: 0.55, wind: -0.06, sfx: 'rvBlink', pass: 1, mark: 32,
        keys: [[-0.34, 'xsG', 0.16], [0, 'xs', 0.05, 'in'], [0.08, 'xsF', 0.06, 'out']] },
      { at: 1.26, input: 'guard', wt: 5, str: 0.55, wind: -0.06, sfx: 'rvBlink', pass: 2, mark: -32,
        keys: [[-0.32, 'xsG2', 0.1], [0, 'xs2', 0.05, 'in'], [0.08, 'xsF2', 0.06, 'out']] },
      { at: 1.88, input: 'guard', wt: 9, str: 0.8, mag: 0.3, detonate: true,
        keys: [[-0.28, 'xBack', 0.14], [0, 'xBackF', 0.04, 'in']] },
    ],
    tail: [[0.34, 'xBackF', 0.2], [0.6, 'home', 0.07, 'in'], [0.94, 'poseA', 0.3]], end: 0.98,
  },
  rvStar: {
    name: 'Three-Star Cut', call: 'THREE-STAR CUT!', who: 'rival', reach: 44, delay: 1.15, fromStance: true, stance: 'poseB',
    lead: RV_IN,
    blows: [
      RV_FALL(0.78, { str: 0.5, wt: 4 }),
      RV_BACK(1.24, -0.22, { str: 0.5, wt: 4 }),
      // the spin: turned right away (spA), round again with the blade pulled in (spB), sunk low with it swept back
      // (spC, held), and out of it in one flat cut
      { at: 2.16, input: 'guard', wt: 6, str: 0.6, wind: -0.24, sfx: 'rvSwish',
        keys: [[-0.62, 'spA', 0.14], [-0.46, 'spB', 0.12], [-0.30, 'spC', 0.1], [0, 'sp', 0.05, 'in'], [0.14, 'spF', 0.1, 'out']],
        slash: { a0: 170, a1: -10, r: 46, w: 8 } },
      // and the heavy one: both hands up over his head, a breath on his toes, then down
      { at: 2.84, input: 'guard', wt: 10, str: 1.0, wind: -0.28, sfx: 'rvHeavy',
        keys: [[-0.40, 'ohG', 0.12], [0, 'oh', 0.05, 'in'], [0.18, 'ohF', 0.1, 'out']], slash: { a0: 120, a1: -50, r: 46, w: 11 } },
    ],
    tail: rvTail('poseB'), end: 1.02,
  },
  rvSun: {
    name: 'Sunfall', call: 'SUNFALL!', who: 'rival', reach: 44, delay: 1.4, fromStance: true, stance: 'poseD',
    // at home: the blade lifted straight up, then both hands on it and sunk into his knees as the fire climbs it;
    // a crouch, and one leap the width of the field
    lead: [[0.3, 'sunUp', 0.3], [0.75, 'sunCh', 0.45], [1.35, 'sunCh2', 0.6], [1.62, 'sunCr', 0.24, 'out'], [1.94, 'sunJump', 0.32, 'out'], [2.2, 'sunHi', 0.26]],
    blows: [
      { at: 2.86, input: 'guard', wt: 16, str: 1.7, wind: -0.34, sfx: 'rvFall', burst: true,
        keys: [[-0.48, 'sfAp', 0.18], [-0.22, 'sfG', 0.14], [0, 'sf', 0.06, 'in'], [0.22, 'sfF', 0.12, 'out']], slash: { a0: 120, a1: -70, r: 48, w: 13 } },
    ],
    tail: [[0.42, 'sunRise', 0.3], [0.82, 'home', 0.36, 'out'], [1.18, 'poseD', 0.3]], end: 1.22,
  },
  rvLeap: {
    // (v0.57.4: each slash its own take) one jump all the way over, and a front flip at the top of it with the blade
    // held out, so it draws a wheel, landing out of it in the cut; then a moonsault: the rising cut carries him up and
    // over backward, and he lands a step back. 2 hits (1.06, 1.68).
    name: 'Skylark', call: 'SKYLARK!', who: 'rival', reach: 44, delay: 1.0, fromStance: true, stance: 'poseC',
    lead: [[0.16, 'lkCr', 0.16], [0.48, 'lkUp', 0.32, 'out'], [0.62, 'lkAir', 0.14]],
    blows: [
      { at: 1.06, input: 'guard', wt: 6, str: 0.75, wind: -0.3, sfx: 'rvSwish', wheel: true,
        keys: [[-0.34, 'flA', 0.1], [-0.22, 'flB', 0.1], [-0.12, 'flC', 0.08], [0, 'flCut', 0.06, 'in'], [0.14, 'flCutF', 0.1, 'out']] },
      { at: 1.68, input: 'guard', wt: 6, str: 0.75, wind: -0.2, sfx: 'rvSwish', moon: true,
        keys: [[-0.32, 'msG', 0.14], [-0.07, 'msS', 0.12, 'in'], [0, 'ms', 0.06, 'in'], [0.13, 'msF1', 0.13, 'lin'], [0.28, 'msF2', 0.15, 'lin'], [0.43, 'msF3', 0.15, 'lin']] },
    ],
    tail: [[0.62, 'msL', 0.19, 'out'], [0.86, 'settle', 0.22], [1.14, 'home', 0.28, 'out'], [1.48, 'poseC', 0.3]], end: 1.52,
  },
  rvFeint: {
    // (v0.57.4) Lightning Cross's opening to the frame: but where he would flash through he only jolts in a flash of
    // light (the fake), then springs in spinning, the blade swung level round him in a ring of light, and comes down
    // in a cut as he lands. 2 hits (1.36, 1.98). A press on the fake is an early miss.
    name: 'Half Moon', call: 'HALF MOON!', who: 'rival', reach: 44, delay: 0.95, fromStance: true, stance: 'poseD',
    lead: [[0.12, 'ready', 0.12]],
    blows: [
      { at: 1.36, input: 'guard', wt: 7, str: 0.8, wind: -0.3, sfx: 'rvSwish', feint: 0.62, ringCut: true,
        keys: [[-1.08, 'xsG', 0.16], [-0.74, 'xsJ', 0.06, 'in'], [-0.56, 'xsG', 0.1], [-0.38, 'pirUp', 0.16, 'out'], [-0.28, 'pirE1', 0.1, 'lin'], [-0.19, 'pirAw', 0.09, 'lin'], [-0.1, 'pirE2', 0.09, 'lin'], [0, 'pir', 0.1, 'in'], [0.14, 'pirF', 0.12, 'out']] },
      { at: 1.98, input: 'guard', wt: 7, str: 0.7, wind: -0.2, sfx: 'rvHeavy', plunge: true,          // (the blade point-down into the floor at their feet)
        keys: [[-0.32, 'stG', 0.12], [0, 'st', 0.05, 'in'], [0.14, 'stF', 0.1, 'out']] },
    ],
    tail: rvTail('poseD'), end: 1.02,
  },
  // (v0.57.4) My Turn, now Spark Snap: he doesn't even come over. Two fingers up, a snap and a wink, and a bolt out of
  // the sky onto the hero. 1 hit (0.56).
  rvCounter: {
    name: 'Spark Snap', call: 'MY TURN!', who: 'rival', ranged: true, delay: 0.5, fromStance: true,
    lead: [[0.14, 'snapG', 0.14]],
    blows: [
      { at: 0.56, input: 'guard', wt: 5, str: 0.6, mag: 0.3, skyBolt: true,
        keys: [[-0.1, 'snapG', 0.04], [0, 'snap', 0.03, 'in']] },
    ],
    tail: [[0.3, 'snap', 0.2], [0.66, 'idle', 0.3]], end: 0.7,
  },
  // (v0.57.2, the user: "I want him to use sword energy attacks") his fire thrown off the blade. A blow with wave: {fly}
  // is a crescent loosed fly seconds before it lands (rival.js draws it on its way); line: {fly} runs along the floor;
  // pillar: the fire erupts under the target as it lands. Every blow is blocked as the fire arrives.
  rvWave: {
    name: 'Crescent Fang', call: 'CRESCENT FANG!', who: 'rival', ranged: true, delay: 1.1, fromStance: true, stance: 'poseC',
    lead: [[0.3, 'ready', 0.3]],
    blows: [
      { at: 1.30, input: 'guard', wt: 5, str: 0.4, mag: 0.2, wind: -0.36, sfx: 'rvSwish', wave: { fly: 0.34, tilt: 14 },
        keys: [[-0.74, 'rgG', 0.26], [-0.34, 'rg', 0.05, 'in'], [-0.18, 'rgF', 0.14, 'out'], [0, 'rgF', 0.18]] },          // (v0.57.4: flicked off a reverse grip)
      { at: 2.06, input: 'guard', wt: 5, str: 0.4, mag: 0.2, wind: -0.36, sfx: 'rvSwish', wave: { fly: 0.34, tilt: -16 },
        keys: [[-0.48, 'nlGf', 0.12], [-0.34, 'nlf', 0.05, 'in'], [-0.2, 'nlFf', 0.14, 'out'], [0, 'nlFf', 0.2]] },          // (v0.57.4: thrown back over his shoulder without a look)
      { at: 3.56, input: 'guard', wt: 11, str: 0.85, mag: 0.4, wind: -0.52, sfx: 'rvHeavy', wave: { fly: 0.48, tilt: 0, big: true }, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-1.0, 'sunUp', 0.3], [-0.72, 'ohG', 0.22], [-0.5, 'oh', 0.06, 'in'], [-0.32, 'ohF', 0.18, 'out'], [0, 'ohF', 0.3]] },
    ],
    tail: [[0.4, 'settle', 0.3], [0.9, 'poseC', 0.4]], end: 0.94,
  },
  rvLine: {
    name: 'Sunbreak', call: 'SUNBREAK!', who: 'rival', ranged: true, delay: 1.3, fromStance: true, stance: 'poseA',
    lead: [[0.4, 'sunUp', 0.4], [0.9, 'sunCh', 0.5]],
    blows: [
      { at: 2.30, input: 'guard', wt: 10, str: 0.75, mag: 0.4, wind: -0.82, sfx: 'rvHeavy', line: { fly: 0.8 }, pillar: true,
        keys: [[-1.0, 'ohG', 0.2], [-0.8, 'sf', 0.06, 'in'], [-0.6, 'sfF', 0.2, 'out'], [0, 'sfF', 0.3]] },
      { at: 2.90, input: 'guard', wt: 6, str: 0.45, mag: 0.3, wind: -0.3, sfx: 'rvSwish', pillar: 2,
        keys: [[-0.3, 'rbG', 0.14], [0, 'rb', 0.06, 'in'], [0.16, 'rbF', 0.14, 'out']] },
    ],
    tail: [[0.44, 'settle', 0.3], [0.94, 'poseA', 0.4]], end: 0.98,
  },
  // (v0.57.3, the user: "close up") his close-up move: a flash step right up to the hero (a streak of light); leaning in
  // with a wink; a flick off their brow that snaps a spark; the blade drawn back along his arm and driven in from right
  // there, the light let go through them and out behind, and striking again. Then a flash step home and a hand through
  // his hair. 3 hits: a light one, a wait, then two close together (1.20, 1.86, 2.24).
  rvKiss: {
    name: 'Heartstopper', call: 'HEARTSTOPPER!', who: 'rival', reach: 30, delay: 1.0, fromStance: true, stance: 'poseA', blinkHome: true,
    lead: [[0.12, 'ready', 0.12], [0.36, 'blink', 0.07, 'in']],
    blows: [
      { at: 1.20, input: 'guard', wt: 3, str: 0.3, mag: 0.15, wind: -0.1, sfx: 'rvFlick', zap: true,
        keys: [[-0.62, 'hsLean', 0.2], [-0.16, 'flickG', 0.1], [0, 'flick', 0.04, 'in'], [0.12, 'flickF', 0.1, 'out']] },
      { at: 1.86, input: 'guard', wt: 9, str: 0.8, mag: 0.3, wind: -0.16, sfx: 'rvThrust', jolt: 1,
        keys: [[-0.36, 'thG', 0.12], [0, 'th', 0.04, 'in'], [0.14, 'thF', 0.1, 'out']] },
      { at: 2.24, input: 'guard', wt: 7, str: 0.55, mag: 0.45, jolt: 2, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[0, 'thF2', 0.05, 'in']] },
    ],
    tail: [[0.3, 'thF', 0.22], [0.5, 'home', 0.07, 'in'], [0.86, 'flip', 0.26], [1.16, 'flip2', 0.2], [1.5, 'poseA', 0.3]], end: 1.54,
  },
  // (v0.57.4, the user: "an ulti that he uses at 50% on his next turn after being lowered to there") Starfall Waltz,
  // his ultimate, once a duel: "Okay. Now I'm trying." The blade before his eyes, lit along its length; raised, and a
  // bolt out of the sky strikes it. Gone straight up. Then back in from every side, each a flash: in front, behind,
  // from above, behind, in front (5 hits, quicker as they go: 2.80, 3.30, 3.70, 4.02, 4.34). Then high over the hero,
  // the blade back in both hands as the sky's lightning gathers on it, and down through them in a column of it (5.60,
  // heavy; it stuns unless blocked perfectly). The camera and the dark are his (rival.js cineCam).
  rvUlt: {
    name: 'Starfall Waltz', call: 'STARFALL WALTZ!', say: 'OKAY. NOW I\'M TRYING.', who: 'rival', reach: 44, delay: 1.4, banner: true, fromStance: true, stance: 'poseB', blinkHome: true,
    lead: [[0.3, 'wlSet', 0.3], [0.9, 'wlRun', 0.5], [1.4, 'sunUp', 0.4], [1.9, 'sunCh2', 0.4], [2.16, 'sunCr', 0.2, 'out'], [2.3, 'ultUp', 0.06, 'in']],
    blows: [
      { at: 2.80, input: 'guard', wt: 5, str: 0.5, wind: -0.12, sfx: 'rvSwish', appear: 'front',
        keys: [[-0.3, 'rgG', 0.03, 'in'], [0, 'rg', 0.045, 'in'], [0.12, 'rgF', 0.08, 'out']] },
      { at: 3.30, input: 'guard', wt: 5, str: 0.5, wind: -0.12, sfx: 'rvSwish', appear: 'behind',
        keys: [[-0.14, 'nlGb', 0.03, 'in'], [0, 'nlb', 0.045, 'in'], [0.12, 'nlFb', 0.08, 'out']] },
      { at: 3.70, input: 'guard', wt: 5, str: 0.5, wind: -0.12, sfx: 'rvSwish', appear: 'above',
        wheel: true, keys: [[-0.2, 'flA2', 0.03, 'in'], [-0.12, 'flB', 0.04], [-0.06, 'flC', 0.04], [0, 'flCut', 0.05, 'in'], [0.12, 'flCutF', 0.08, 'out']] },
      { at: 4.02, input: 'guard', wt: 5, str: 0.5, wind: -0.1, sfx: 'rvSwish', appear: 'behind',
        slide: true, keys: [[-0.12, 'ksGb', 0.03, 'in'], [0, 'ksb', 0.05, 'in'], [0.1, 'ksFb', 0.06, 'out']] },
      { at: 4.34, input: 'guard', wt: 5, str: 0.5, wind: -0.1, sfx: 'rvSwish', appear: 'front',
        moon: true, keys: [[-0.12, 'msG', 0.03, 'in'], [-0.045, 'msS', 0.06, 'in'], [0, 'ms', 0.04, 'in'], [0.13, 'msF1', 0.13, 'out']] },
      { at: 5.60, input: 'guard', wt: 18, str: 1.7, mag: 0.6, wind: -0.1, sfx: 'rvFall', finale: true, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.8, 'ultHi', 0.26, 'out'], [-0.3, 'ultG', 0.2], [-0.06, 'sfG', 0.04, 'in'], [0, 'sf', 0.05, 'in'], [0.22, 'sfF', 0.12, 'out']] },
    ],
    tail: [[0.5, 'sunRise', 0.3], [0.86, 'flipN', 0.26], [1.16, 'flip2N', 0.2], [1.5, 'home', 0.07, 'in'], [1.86, 'poseB', 0.3]], end: 1.9,
  },
  rvWheel: {
    name: 'Golden Wheel', call: 'GOLDEN WHEEL!', who: 'rival', reach: 44, delay: 1.3, banner: true, fromStance: true, stance: 'poseB',
    // at home: the blade laid level before his eyes, the fire run along it with his free hand; raised; both hands on
    // it as it blazes; then in
    lead: [[0.3, 'wlSet', 0.3], [0.9, 'wlRun', 0.5], [1.4, 'sunUp', 0.4], [1.72, 'sunCh2', 0.3], [1.86, 'ready', 0.14], [2.1, 'dash', 0.24, 'out']],
    blows: [
      // (v0.57.4: each slash its own take) a reverse-grip punch-cut, a no-look cut back over his shoulder, the spin, a
      // knee slide, a moonsault, and down from the top of it
      RV_FALL(2.48, { keys: [[-0.26, 'rgG', 0.12], [0, 'rg', 0.045, 'in'], [0.10, 'rgF', 0.06, 'out']], str: 0.5, wt: 4, slash: undefined }),
      RV_BACK(2.90, -0.18, { keys: [[-0.18, 'nlGf', 0.08], [0, 'nlf', 0.045, 'in'], [0.10, 'nlFf', 0.06, 'out']], str: 0.5, wt: 4, slash: undefined }),
      { at: 3.56, input: 'guard', wt: 6, str: 0.6, wind: -0.22, sfx: 'rvSwish',
        keys: [[-0.40, 'spA', 0.1], [-0.28, 'spB', 0.1], [-0.18, 'spC', 0.08], [0, 'sp', 0.05, 'in'], [0.12, 'spF', 0.08, 'out']], slash: { a0: 170, a1: -10, r: 46, w: 8 } },
      RV_BACK(3.96, -0.18, { keys: [[-0.12, 'ksG', 0.12], [0, 'ks', 0.05, 'in'], [0.10, 'ksF', 0.06, 'out']], str: 0.5, wt: 4, slash: undefined, slide: true }),
      { at: 4.50, input: 'guard', wt: 6, str: 0.6, wind: -0.2, sfx: 'rvSwish',
        moon: true, keys: [[-0.28, 'msG', 0.08], [-0.07, 'msS', 0.12, 'in'], [0, 'ms', 0.06, 'in'], [0.13, 'msF1', 0.13, 'out']] },
      { at: 5.40, input: 'guard', wt: 16, str: 1.5, wind: -0.34, sfx: 'rvFall', burst: true,
        keys: [[-0.54, 'sfAp', 0.2], [-0.22, 'sfG', 0.14], [0, 'sf', 0.06, 'in'], [0.22, 'sfF', 0.12, 'out']], slash: { a0: 120, a1: -70, r: 48, w: 13 } },
    ],
    tail: [[0.42, 'sunRise', 0.3], [0.82, 'home', 0.36, 'out'], [1.18, 'poseB', 0.3]], end: 1.22,
  },
});

// ---------------------------------------------------------------- the duel's rules
// The poses he strikes after a string (his u.stance between turns): the opening.
const RV_POSES = ['poseA', 'poseB', 'poseC', 'poseD'];
const RV_OPEN_MUL = 1.35, RV_OPEN_STAG = 0.5;          // a cut in time on him while he poses: x1.35 damage, half its weight again in stagger
// (engine hook in fightResolve, plan 18, rival) a hero's blow landing on him: parried if out of time; more if he poses
function rivalGuard(F, a, b, dmg, inTime, phys) {
  const u = a.target;
  if (!inTime) {
    if (phys && !u.broken && !u.down && !b.def.beat) { b.parried = true; return 0; }
    return dmg;
  }
  if (u.stance && RV_POSES.includes(u.stance) && dmg > 0) {
    b.opened = true;
    if (u.stagMax && !u.broken) u.stag = Math.min(u.stagMax, u.stag + (b.def.wt || 0) * RV_OPEN_STAG * (b.grade === 'clean' ? 1 : STAG_GOOD) * F.mods.stagMul * STAG_TAKE);
    return Math.round(dmg * RV_OPEN_MUL);
  }
  return dmg;
}
// (engine hook in fightEndAction, plan 18, rival) after an action: the hero's sloppy string brings his counter now,
// a hit in time on his pose ends it; his counter given, his own turn comes back when it would have
function rivalAfter(F, a) {
  const u = a.actor;
  if (u.side === 'hero') {
    const r = a.target;
    if (!r || r.side !== 'enemy' || r.down || !KITS[r.kind].counterSloppy) return;
    const P = a.blows.filter(b => b.grade && !b.def.beat && !b.def.item && b.input !== 'auto');
    if (!P.length) return;
    if (P.some(b => b.opened)) r.stance = null;
    if (r.broken) return;
    const bad = P.filter(b => b.grade === 'miss' || b.grade === 'wrong').length, clean = P.some(b => b.grade === 'clean');
    if (bad >= 2 || (bad >= 1 && !clean)) { if (!r.mem.counter) { r.mem.counter = true; r.mem.counterNext = r.next; } r.next = F.now; }
  } else if (KITS[u.kind].counterSloppy && a.id === 'rvCounter' && u.mem.counterNext != null) {
    u.next = Math.max(u.mem.counterNext, F.now + 0.01);
    u.mem.counterNext = null;
  }
}

// ---------------------------------------------------------------- his mind
// He opens showing off (Sunflash). Then a mix of his strings, never the same one twice running. At half health he gets
// serious: Golden Wheel, the move he was saving, and every fifth turn after; Sunfall and Half Moon come more often.
// A sloppy string from the hero is answered at once (My Turn!).
function rvAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; return id; };
  if (m.counter) { m.counter = false; return done('rvCounter'); }
  m.turns = (m.turns || 0) + 1;
  if (m.turns === 1) return done('rvFlash');
  // (v0.57.4) brought to half health: his ultimate, on his very next turn (once a duel)
  if (k <= 0.5 && !m.serious) { m.serious = true; m.wheel = 5; return done('rvUlt'); }
  if (m.serious && --m.wheel <= 0) { m.wheel = 5; return done('rvWheel'); }
  // (v0.57.3, the user: "a skillset of 5-6 in this first fight ... ranged, melee, close up, jumping") the first duel's
  // set: Sunflash (in and cut), Crescent Fang (thrown light), Skylark (the jump), Half Moon (the fake), Heartstopper
  // (right up close), and Sunbreak once he is serious. Three-Star Cut and Sunfall are kept for a later duel.
  const list = m.serious ? ['rvFlash', 'rvWave', 'rvLeap', 'rvFeint', 'rvKiss', 'rvLine', 'rvLine', 'rvKiss'] : ['rvFlash', 'rvWave', 'rvLeap', 'rvFeint', 'rvKiss', 'rvWave', 'rvLeap', 'rvKiss'];
  let id = list[Math.floor(F.rng() * list.length)];
  if (id === m.prev) id = list[(list.indexOf(id) + 1) % list.length];
  if (id === m.prev) id = list[(list.indexOf(id) + 2) % list.length];
  return done(id);
}

// Tuned with the hero alone at act 2's level (about level 4: tools/rival-balance in the notes, docs/look/foes/rival-notes.md)
KITS.rival = { name: 'The Rival', art: 'rival', bossy: true, immune: ['stun'],          // (v0.87.4) a boss in all but the opening; lightning: can't be stunned
  hp: 7600, stats: { str: 76, mag: 14, def: 22, res: 16, spd: 30, eva: 0 }, stagger: 40,          // (v0.57.3: 80% timing wins about 3 in 4)
  weak: [], resist: ['storm'], parry: true, counterSloppy: true,          // (v0.57.3: his power is lightning now)
  moves: ['rvFlash', 'rvWave', 'rvLeap', 'rvFeint', 'rvKiss', 'rvLine', 'rvCounter', 'rvUlt', 'rvWheel'], ai: rvAi };          // (rvStar, rvSun: a later duel)

FIGHTS.rival = { name: 'The Rival', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rival', x: 452, y: FIGHT_Y }] };
