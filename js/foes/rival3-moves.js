'use strict';
// The rival, duel 3 (plan 54 section 1): area 3 act 1's boss, on the last bridge of the stair. His twelve new moves,
// the bridge, the trap pose, blade locks, his ember turning on him, the three rounds and One Cut (data and engine logic
// only: tools/check.js loads this in Node). Drawn in js/foes/rival3-fx.js.
//
// He is the same kind ('rival') and duel 3 sits on top of duel 2 (js/foes/rival2-moves.js): a fight is duel 3 when its
// def is area 3's (def.area 3, set by Run.fight) or says rv3. Duel 2's memory, lies and calls are reused; its ember no
// longer takes turns.
//
// The rules (plan 54 section 1.2):
//  1. THE BRIDGE. R.g is where the fight stands, in lanterns (0 .. R.gMax, starting in the middle). A blow of his that
//     isn't blocked in time takes ground (a light blow a quarter lantern, a heavy one a whole one). Breaking his stagger,
//     winning a lock, breaking a trap or a full clean string of three or more gives one back. Under 0 the fight is lost.
//     At R.gMax he is cornered: every pose is a true opening and his stagger fills half again as fast.
//  2. THE TRAP. After a string he poses (u.stance). Every second pose is a trap (R.trap; the view puts his free hand on
//     the scabbard and his eyes on them). The first physical cut on a trap must be clean: clean breaks it (more damage
//     than an opening, a lantern, stagger); only good, and it is caught on the scabbard and he answers with Not Today.
//  3. BLADE LOCKS. A perfect block of a heavy blow (the last of a string) gives no counter: three more presses are put
//     on the end of his move (blow def lock: 0, 1, 2), each sooner than the last. Two clean of three wins it.
//  4. HIS EMBER, from the fall: it won't lie with him (the view dips his fire on a false call), it comes late in Twin
//     Suns, and once a fight it stops a blow that would take the hero under a fifth of his health (a free turn).
//
// Rounds: 1 on the bridge; at 55% (or cornered) Bring It Down, and round 2 in the storm (five lanterns); at 25%
// Heaven's Applause, stopped, and round 3 with two swords (no calls; every move costs him some health; after every
// second move his arm is wrenched wide: a true opening). His health stops at a twentieth, and there it is One Cut.

const RV3 = {
  hp: 14000, stats: { str: 60, mag: 40, def: 32, res: 26, spd: 36, eva: 0 }, stagger: 56,
  partyHp: 2, partyStr: 1.9,          // with the others beside the hero: twice the health, and he hits harder
  lanterns: 9, stormLanterns: 5,
  light: 0.4, heavy: 1,           // ground a blow takes when it isn't blocked in time
  trapOn: 1,                      // his first pose is a trap, then every other one (2026-12-19: locks end so many of his moves that the second pose often never came)
  trapMul: 1.7, trapStag: 0.34,   // a trap broken by a clean first cut
  lockAt: [1.1, 1.75, 2.2],       // the three presses of a lock, seconds after the heavy blow
  lockStag: 0.34, lockHurt: 0.04,
  cornerStag: 0.5,
  fallAt: 0.55, grabAt: 0.25, floor: 0.05,
  r3Cost: 0.02,                   // each round-3 move costs him this share of his health
  saveAt: 0.2,                    // his ember stops a blow that would take the hero under this share
  lieK: 0.25,
};
// the last blow of these kept moves is heavy (it can lock, and takes a whole lantern); Sunfall takes two
const RV3_HEAVY = { rvFlash: 2, rvLeap: 1, rvFeint: 1, rvKiss: 2, rvSun: 0, rv2Comet: 2, rv2King: 2, rv2Road: 4 };
const RV3_PUSH = { rvSun: 2 };
const RV3_SHORT = { rv3Row: 'LANTERN ROW.', rv3Run: 'LONG WAY DOWN.', rv3Star: 'EVENING STAR.', rv3Shrike: 'SHRIKE.', rv3Catch: 'NOT TODAY.', rv3Down: 'BRING IT DOWN!',
  rv3Thunder: 'BORROWED THUNDER!', rv3Twin: 'TWIN SUNS!', rv3Stop: 'HEAVEN\'S APPLAUSE.', rvSun: 'SUNFALL.' };
const RV3_NAME = { rv3Row: 'Lantern Row', rv3Run: 'Long Way Down', rv3Star: 'Evening Star', rv3Shrike: 'Shrike' };

// ---------------------------------------------------------------- the moves
// A blow's own marks here: heavy (it can lock), push (lanterns taken if not blocked in time), and what the view reads:
// bolt (Lantern Row), runCut, click, hook, dive, chain, airCut, land, white, left, spear, burst, oneCut.
const rv3Stand = (pose, d = 0.05) => [[0, pose, d]];
Object.assign(MOVES, {
  // 1. Lantern Row: flash steps along the rail over their heads, the flat of his blade on four lanterns (they turn
  // gold); down behind where he started; a snap of the fingers; a bolt jumps lantern to lantern in the order he lit
  // them, through them each time. Touches at 0.5, 0.8, 1.1, 1.4; the snap at 1.76; bolts 2.00, 2.35, 2.70, 3.05.
  rv3Row: {
    name: 'Lantern Row', call: 'LANTERN ROW.', who: 'rival', ranged: true, delay: 1.2, fromStance: true, stance: 'poseC', row: true,
    lead: [[0.14, 'ready', 0.12], [0.24, 'lnUp', 0.08, 'in'], [0.5, 'lnA', 0.08, 'in'], [0.8, 'lnB', 0.08, 'in'], [1.1, 'lnC', 0.08, 'in'], [1.4, 'lnD', 0.08, 'in'],
      [1.56, 'lnDown', 0.12, 'in'], [1.68, 'snapG', 0.1]],
    blows: [
      { at: 2.00, input: 'guard', wt: 4, str: 0.15, mag: 0.6, bolt: 0, keys: [[-0.24, 'snap', 0.04, 'in'], [0, 'lnWatch', 0.2]] },
      { at: 2.35, input: 'guard', wt: 4, str: 0.15, mag: 0.6, bolt: 1, keys: rv3Stand('lnWatch') },
      { at: 2.70, input: 'guard', wt: 4, str: 0.15, mag: 0.6, bolt: 2, keys: rv3Stand('lnWatch') },
      { at: 3.05, input: 'guard', wt: 8, str: 0.2, mag: 0.9, bolt: 3, shock: true, inflict: { id: 'stun', n: 1 }, keys: rv3Stand('lnWatch') },
    ],
    tail: [[0.3, 'lnWatch', 0.2], [0.7, 'poseC', 0.3]], end: 0.74,
  },
  // 2. Long Way Down: he runs straight at them and doesn't stop: both run down the bridge side by side (the stage
  // streaks: the view), trading cuts on the move: high, low, a spin cut; then he plants a foot and both slide to a stop
  // on the heavy one. 1.20, 1.70, 2.20, 3.00.
  rv3Run: {
    name: 'Long Way Down', call: 'LONG WAY DOWN.', who: 'rival', reach: 44, delay: 1.3, fromStance: true, stance: 'poseB', run: true,
    lead: [[0.14, 'ready', 0.14], [0.46, 'dash', 0.3, 'out'], [0.7, 'rnA', 0.16]],
    blows: [
      { at: 1.20, input: 'guard', wt: 5, str: 0.55, wind: -0.2, sfx: 'rvSwish', push: 0.5, runCut: 1,
        keys: [[-0.3, 'rnB', 0.14], [-0.14, 'rnHiG', 0.1], [0, 'rnHi', 0.045, 'in'], [0.12, 'rnHiF', 0.08, 'out']], slash: { a0: 110, a1: -40, r: 44, w: 8 } },
      { at: 1.70, input: 'guard', wt: 5, str: 0.55, wind: -0.2, sfx: 'rvSwish', push: 0.5, runCut: 2,
        keys: [[-0.2, 'rnA', 0.1], [-0.12, 'rnLoG', 0.08], [0, 'rnLo', 0.045, 'in'], [0.12, 'rnLoF', 0.08, 'out']], slash: { a0: -160, a1: 40, r: 44, w: 8 } },
      { at: 2.20, input: 'guard', wt: 6, str: 0.6, wind: -0.22, sfx: 'rvSwish', push: 0.5, runCut: 3,
        keys: [[-0.26, 'rnSpA', 0.08], [-0.16, 'rnSpB', 0.08], [0, 'rnSp', 0.05, 'in'], [0.14, 'rnSpF', 0.1, 'out']], slash: { a0: 170, a1: -10, r: 46, w: 8 } },
      { at: 3.00, input: 'guard', wt: 12, str: 1.15, wind: -0.3, sfx: 'rvHeavy', heavy: true, runCut: 4,
        keys: [[-0.5, 'rnB', 0.14], [-0.34, 'rnPlant', 0.12, 'out'], [-0.18, 'rnOhG', 0.12], [0, 'rnOh', 0.05, 'in'], [0.18, 'rnOhF', 0.1, 'out']], slash: { a0: 120, a1: -50, r: 46, w: 11 } },
    ],
    tail: [[0.4, 'rnSlide', 0.2], [0.76, 'home', 0.07, 'in'], [1.1, 'poseB', 0.3]], end: 1.14,
  },
  // 3. Evening Star: he walks toward them at an easy pace, the blade already going back into the scabbard; walks past;
  // stops with his back turned; the sword clicks home (2.10). Nothing until the click. Then three thin lines open
  // across them: 2.40, 2.75, 3.10.
  rv3Star: {
    name: 'Evening Star', call: 'EVENING STAR.', who: 'rival', reach: 44, delay: 1.2, fromStance: true, stance: 'poseA', star: true, blinkHome: true,
    lead: [[0.3, 'esWalkA', 0.3], [0.62, 'esWalkB', 0.3], [0.94, 'esWalkC', 0.3], [1.26, 'esWalkD', 0.3], [1.58, 'esPast', 0.3], [1.9, 'esStop', 0.28], [2.1, 'esClick', 0.06, 'in']],
    blows: [
      { at: 2.40, input: 'guard', wt: 6, str: 0.7, click: 1, keys: [[-0.1, 'esHold', 0.1], [0, 'esHold', 0.05]] },
      { at: 2.75, input: 'guard', wt: 6, str: 0.7, click: 2, keys: rv3Stand('esHold') },
      { at: 3.10, input: 'guard', wt: 8, str: 0.8, click: 3, keys: rv3Stand('esHold') },
    ],
    tail: [[0.4, 'esLook', 0.3], [0.7, 'home', 0.07, 'in'], [1.04, 'poseA', 0.3]], end: 1.08,
  },
  // 4. Shrike: the scabbard hooks their guard upward; a kick off the nearest lantern post to get above them; down point
  // first. 0.95 (the hook), 1.95 (the dive).
  rv3Shrike: {
    name: 'Shrike', call: 'SHRIKE.', who: 'rival', reach: 40, delay: 1.1, fromStance: true, stance: 'poseD', shrike: true,
    lead: [[0.14, 'ready', 0.14], [0.44, 'dash', 0.26, 'out']],
    blows: [
      { at: 0.95, input: 'guard', wt: 4, str: 0.35, wind: -0.14, sfx: 'rvFlick', hook: true,
        keys: [[-0.3, 'shHookG', 0.14], [0, 'shHook', 0.05, 'in'], [0.14, 'shHookF', 0.1, 'out']] },
      { at: 1.95, input: 'guard', wt: 13, str: 1.3, wind: -0.3, sfx: 'rvFall', heavy: true, dive: true,
        keys: [[-0.62, 'shKick', 0.16, 'out'], [-0.36, 'shTop', 0.2, 'out'], [-0.16, 'shAim', 0.14], [0, 'shDive', 0.06, 'in'], [0.2, 'shDiveF', 0.12, 'out']] },
    ],
    tail: [[0.44, 'shPull', 0.2], [0.8, 'home', 0.3, 'out'], [1.16, 'poseD', 0.3]], end: 1.2,
  },
  // 5. Not Today: the trap's answer. A flash step in, the pommel into them, then the edge, at no distance at all.
  // 0.45, 0.85.
  rv3Catch: {
    name: 'Not Today', call: 'NOT TODAY.', who: 'rival', reach: 30, delay: 0.5, fromStance: true, blinkHome: true,
    lead: [[0.1, 'ntTurn', 0.1], [0.2, 'blink', 0.07, 'in']],
    blows: [
      { at: 0.45, input: 'guard', wt: 5, str: 0.5, sfx: 'rvFlick', pommel: true, keys: [[-0.16, 'ntPomG', 0.08], [0, 'ntPom', 0.04, 'in'], [0.1, 'ntPomF', 0.08, 'out']] },
      { at: 0.85, input: 'guard', wt: 7, str: 0.7, wind: -0.1, sfx: 'rvSwish', push: 1,
        keys: [[-0.16, 'ntEdgeG', 0.08], [0, 'ntEdge', 0.045, 'in'], [0.12, 'ntEdgeF', 0.08, 'out']], slash: { a0: 150, a1: -20, r: 30, w: 7 } },
    ],
    tail: [[0.3, 'ntEdgeF', 0.16], [0.5, 'home', 0.07, 'in'], [0.84, 'idle', 0.3]], end: 0.88,
  },
  // 6. Bring It Down (the fall, once): the sword driven into the bridge with both hands; lightning runs out along the
  // planks to the four great chains and they break one at a time (a wave along the floor each: 1.40, 1.90, 2.40,
  // 2.90); the span drops through the clouds, both of them off their feet; he comes across the falling bridge and
  // they trade three cuts in the air (4.20, 4.70, 5.20, slowed by the view); the chains catch, and his last cut comes
  // down with the landing (6.30).
  rv3Down: {
    name: 'Bring It Down', call: 'BRING IT DOWN!', who: 'rival', reach: 44, delay: 1.6, fromStance: true, stance: 'poseB', fall: true,
    lead: [[0.3, 'bcLift', 0.3], [0.7, 'bdStab', 0.14, 'in'], [1.1, 'bdGrip', 0.3]],
    blows: [
      { at: 1.40, input: 'guard', wt: 4, str: 0.1, mag: 0.4, push: 0, chain: 0, keys: [[-0.2, 'bdGrip', 0.1], [0, 'bdJolt', 0.05, 'in']] },
      { at: 1.90, input: 'guard', wt: 4, str: 0.1, mag: 0.4, push: 0, chain: 1, keys: [[-0.2, 'bdGrip', 0.14], [0, 'bdJolt', 0.05, 'in']] },
      { at: 2.40, input: 'guard', wt: 4, str: 0.1, mag: 0.4, push: 0, chain: 2, keys: [[-0.2, 'bdGrip', 0.14], [0, 'bdJolt', 0.05, 'in']] },
      { at: 2.90, input: 'guard', wt: 4, str: 0.1, mag: 0.4, push: 0, chain: 3, keys: [[-0.2, 'bdGrip', 0.14], [0, 'bdJolt', 0.05, 'in']] },
      { at: 4.20, input: 'guard', wt: 5, str: 0.6, wind: -0.2, sfx: 'rvSwish', push: 0, airCut: 1,
        keys: [[-0.93, 'bdPull', 0.2, 'out'], [-0.63, 'bdFloat', 0.28], [-0.26, 'bdTuckA', 0.14], [0, 'bdCutA', 0.06, 'in'], [0.16, 'bdCutAF', 0.12, 'out']] },
      { at: 4.70, input: 'guard', wt: 5, str: 0.6, wind: -0.2, sfx: 'rvSwish', push: 0, airCut: 2,
        keys: [[-0.26, 'bdTuckB', 0.08], [0, 'bdCutB', 0.06, 'in'], [0.16, 'bdCutBF', 0.12, 'out']] },
      { at: 5.20, input: 'guard', wt: 5, str: 0.6, wind: -0.2, sfx: 'rvSwish', push: 0, airCut: 3,
        keys: [[-0.26, 'bdTuckA', 0.08], [0, 'bdCutC', 0.06, 'in'], [0.16, 'bdCutCF', 0.12, 'out']] },
      { at: 6.30, input: 'guard', wt: 16, str: 1.5, wind: -0.3, sfx: 'rvFall', heavy: true, push: 0, land: true,
        keys: [[-0.72, 'bdHigh', 0.21, 'out'], [-0.3, 'bdHighG', 0.2], [0, 'bdLand', 0.06, 'in'], [0.22, 'bdLandF', 0.14, 'out']] },
    ],
    tail: [[0.5, 'bdRise', 0.3], [0.9, 'home', 0.07, 'in'], [1.3, 'poseB', 0.3]], end: 1.34,
  },
  // 7. Borrowed Thunder: the blade held straight up; a white bolt out of the cloud hits it (the cloud flashes a beat
  // before); he staggers a step under it, then throws it in two wide cuts. 1.90, 2.60.
  rv3Thunder: {
    name: 'Borrowed Thunder', call: 'BORROWED THUNDER!', who: 'rival', ranged: true, delay: 1.3, fromStance: true, stance: 'poseA', thunder: true,
    lead: [[0.3, 'sunUp', 0.3], [0.9, 'btHold', 0.3], [1.14, 'btStruck', 0.06, 'in'], [1.4, 'btStagger', 0.2]],
    blows: [
      { at: 1.90, input: 'guard', wt: 8, str: 0.3, mag: 0.9, wind: -0.3, sfx: 'rvHeavy', white: { fly: 0.3, tilt: 12 },
        keys: [[-0.46, 'btG', 0.04], [-0.3, 'btCut', 0.06, 'in'], [-0.14, 'btCutF', 0.12, 'out'], [0, 'btCutF', 0.12]] },
      { at: 2.60, input: 'guard', wt: 10, str: 0.3, mag: 1.0, wind: -0.3, sfx: 'rvHeavy', white: { fly: 0.3, tilt: -14, big: true }, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.46, 'btG2', 0.08], [-0.3, 'btCut2', 0.06, 'in'], [-0.14, 'btCut2F', 0.12, 'out'], [0, 'btCut2F', 0.12]] },
    ],
    tail: [[0.4, 'btSpent', 0.3], [0.9, 'poseA', 0.4]], end: 0.94,
  },
  // 8. Twin Suns, out of step: duel 2's move (him 1.40, 2.40, 3.60), but the ember comes late (2.05, 3.05) and on the
  // last beat it doesn't come at all: he is left in the finishing pose alone.
  rv3Twin: {
    name: 'Twin Suns', call: 'TWIN SUNS!', who: 'rival', reach: 40, delay: 1.4, fromStance: true, stance: 'poseB', twin: true, late: true,
    lead: [[0.14, 'ready', 0.12], [0.44, 'tsIn', 0.06, 'in'], [0.62, 'tsSet', 0.16]],
    blows: [
      { at: 1.40, input: 'guard', wt: 5, str: 0.45, wind: -0.12, sfx: 'rvSwish', keys: [[-0.36, 'rgG', 0.14], [0, 'rg', 0.045, 'in'], [0.12, 'rgF', 0.08, 'out']] },
      { at: 2.05, input: 'guard', wt: 5, mag: 0.9, emberHit: 1, keys: [[-0.4, 'tsWait', 0.08], [-0.2, 'twLook', 0.14], [0, 'twLook', 0.1]] },
      { at: 2.40, input: 'guard', wt: 5, str: 0.45, wind: -0.12, sfx: 'rvSwish', keys: [[-0.11, 'rbG', 0.08], [0, 'rb', 0.045, 'in'], [0.12, 'rbF', 0.08, 'out']] },
      { at: 3.05, input: 'guard', wt: 5, mag: 0.9, emberHit: 2, keys: [[-0.4, 'tsWait', 0.08], [-0.2, 'twLook', 0.14], [0, 'twLook', 0.1]] },
      { at: 3.60, input: 'guard', wt: 10, str: 0.8, wind: -0.2, sfx: 'rvHeavy', alone: true,
        keys: [[-0.3, 'spB', 0.08], [-0.18, 'spC', 0.1], [0, 'sp', 0.05, 'in'], [0.14, 'spF', 0.1, 'out']], slash: { a0: 170, a1: -10, r: 46, w: 8 } },
    ],
    tail: [[0.5, 'twAlone', 0.3], [1.0, 'twAlone2', 0.3], [1.3, 'home', 0.3, 'out'], [1.66, 'poseB', 0.3]], end: 1.7,
  },
  // 9. Heaven's Applause, stopped (the grab, at 25%): duel 2's salute and its first two bursts (3.00, 3.30, 3.60;
  // 4.20, 4.50, 4.80); he lands in front of them and starts the bow; the ember's blade drops between them, point down in
  // the planks, and the last bolt hits it and not them (5.9); he straightens, looks at it, and pulls it out of the
  // bridge with his left hand (7.0). No third burst and no blow after the sixth.
  rv3Stop: {
    name: 'Heaven\'s Applause', call: 'HEAVEN\'S APPLAUSE.', who: 'rival', reach: 44, delay: 1.6, fromStance: true, applause: true, stopped: true,
    lead: [[0.3, 'wlSet', 0.3], [0.8, 'haSalute', 0.36], [1.7, 'haSalute2', 0.6], [2.06, 'haFlick', 0.16, 'out'], [2.4, 'sunCr', 0.24], [2.56, 'ultUp', 0.06, 'in']],
    blows: [
      { at: 3.00, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'front', burst: 1, keys: [[-0.12, 'rgG', 0.02, 'in'], [0, 'rg', 0.045, 'in'], [0.1, 'rgF', 0.05, 'out']] },
      { at: 3.30, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'behind', burst: 1, keys: [[-0.12, 'nlGb', 0.02, 'in'], [0, 'nlb', 0.045, 'in'], [0.1, 'nlFb', 0.05, 'out']] },
      { at: 3.60, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'above', burst: 1, keys: [[-0.12, 'flB', 0.02, 'in'], [-0.06, 'flC', 0.04], [0, 'flCut', 0.045, 'in'], [0.1, 'flCutF', 0.06, 'out']] },
      { at: 4.20, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'behind', burst: 2, slide: true, keys: [[-0.42, 'ultUp', 0.02, 'in'], [-0.12, 'ksGb', 0.02, 'in'], [0, 'ksb', 0.05, 'in'], [0.1, 'ksFb', 0.05, 'out']] },
      { at: 4.50, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'front', burst: 2, keys: [[-0.12, 'msS', 0.02, 'in'], [0, 'ms', 0.045, 'in'], [0.1, 'msF1', 0.06, 'out']] },
      { at: 4.80, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'above', burst: 2, keys: [[-0.12, 'stG', 0.02, 'in'], [0, 'st', 0.045, 'in'], [0.1, 'stF', 0.05, 'out']] },
    ],
    // (from the sixth cut, 4.80) down in front of them; standing; into the bow; the ember's blade lands between them
    // (+1.1) and takes the bolt (+1.3); up out of the bow; a long look; the left hand out; the pull; held, the arm lit
    tail: [[0.34, 'haLand', 0.04, 'in'], [0.56, 'haStand', 0.16], [0.9, 'haBow', 0.24], [1.5, 'gbFlinch', 0.1, 'in'], [1.9, 'gbUp', 0.3], [2.7, 'gbLook', 0.5], [3.2, 'gbReach', 0.4],
      [3.5, 'gbGrip', 0.2], [3.72, 'gbPull', 0.12, 'in'], [4.4, 'gbHeld', 0.5], [4.7, 'home', 0.07, 'in'], [5.1, 'r3Idle', 0.3]], end: 5.14,
  },
  // 10. Left and Right (two swords): in turning, the two blades following each other round him like a wheel on its
  // side: right, left, right, left, then both down together. 1.10, 1.45, 1.80, 2.15, then 2.90.
  rv3Both: {
    name: 'Left and Right', who: 'rival', reach: 44, delay: 1.2, fromStance: true, two: true,
    lead: [[0.14, 'r3Ready', 0.14], [0.46, 'r3Dash', 0.28, 'out']],
    blows: [
      { at: 1.10, input: 'guard', wt: 4, str: 0.4, wind: -0.14, sfx: 'rvSwish', keys: [[-0.3, 'twRG', 0.12], [0, 'twR', 0.045, 'in'], [0.1, 'twRF', 0.06, 'out']], slash: { a0: 120, a1: -30, r: 44, w: 7 } },
      { at: 1.45, input: 'guard', wt: 4, str: 0.4, wind: -0.14, sfx: 'rvSwish', left: true, keys: [[-0.12, 'twLG', 0.06], [0, 'twL', 0.045, 'in'], [0.1, 'twLF', 0.06, 'out']] },
      { at: 1.80, input: 'guard', wt: 4, str: 0.4, wind: -0.14, sfx: 'rvSwish', keys: [[-0.12, 'twRG2', 0.06], [0, 'twR2', 0.045, 'in'], [0.1, 'twR2F', 0.06, 'out']], slash: { a0: -150, a1: 60, r: 44, w: 7 } },
      { at: 2.15, input: 'guard', wt: 4, str: 0.4, wind: -0.14, sfx: 'rvSwish', left: true, keys: [[-0.12, 'twLG2', 0.06], [0, 'twL2', 0.045, 'in'], [0.1, 'twL2F', 0.06, 'out']] },
      { at: 2.90, input: 'guard', wt: 13, str: 1.2, wind: -0.3, sfx: 'rvHeavy', heavy: true, left: 2,
        keys: [[-0.44, 'twBothG', 0.14], [-0.2, 'twBothG2', 0.2], [0, 'twBoth', 0.05, 'in'], [0.18, 'twBothF', 0.1, 'out']], slash: { a0: 125, a1: -50, r: 46, w: 11 } },
    ],
    tail: [[0.4, 'r3Settle', 0.2], [0.76, 'home', 0.3, 'out'], [1.1, 'r3Idle', 0.3]], end: 1.14,
  },
  // 11. Against the Grain: a falling cut with the steel; he goes to follow with the left and the ember's blade pulls
  // back against him, so the second cut comes late and from the wrong side; the third rides the pull all the way
  // round. 1.00, 1.95, 2.40: quick, a long wait, quick.
  rv3Grain: {
    name: 'Against the Grain', who: 'rival', reach: 44, delay: 1.2, fromStance: true, two: true, grain: true,
    lead: [[0.14, 'r3Ready', 0.14], [0.46, 'r3Dash', 0.28, 'out']],
    blows: [
      { at: 1.00, input: 'guard', wt: 6, str: 0.7, wind: -0.2, sfx: 'rvSwish', keys: [[-0.26, 'twRG', 0.12], [0, 'twR', 0.045, 'in'], [0.12, 'twRF', 0.08, 'out']], slash: { a0: 110, a1: -40, r: 44, w: 8 } },
      { at: 1.95, input: 'guard', wt: 11, str: 1.1, wind: -0.2, sfx: 'rvHeavy', heavy: true, left: true, jerk: true,
        keys: [[-0.66, 'agGo', 0.12], [-0.5, 'agPulled', 0.1, 'in'], [-0.24, 'agFight', 0.2], [0, 'agLate', 0.05, 'in'], [0.12, 'agLateF', 0.08, 'out']] },
      { at: 2.40, input: 'guard', wt: 6, str: 0.7, wind: -0.18, sfx: 'rvSwish', left: true,
        keys: [[-0.2, 'agRound', 0.08], [-0.1, 'agRound2', 0.08], [0, 'agThird', 0.045, 'in'], [0.14, 'agThirdF', 0.1, 'out']] },
    ],
    tail: [[0.4, 'r3Settle', 0.2], [0.76, 'home', 0.3, 'out'], [1.1, 'r3Idle', 0.3]], end: 1.14,
  },
  // 12. Sundown: a jump; the ember's blade thrown down like a spear into the planks at their feet (1.50, a ring of
  // bolts stands up round it); he falls after it with the steel in both hands (2.30); lands, and pulls the left blade
  // back out as he rises: the ring bursts outward (2.85; it leans inward before).
  rv3Sundown: {
    name: 'Sundown', who: 'rival', reach: 44, delay: 1.3, fromStance: true, two: true, sundown: true,
    lead: [[0.14, 'r3Ready', 0.14], [0.4, 'sdCr', 0.2], [0.7, 'sdJump', 0.26, 'out'], [1.0, 'sdAim', 0.2]],
    blows: [
      { at: 1.50, input: 'guard', wt: 4, str: 0.1, mag: 0.35, spear: true, keys: [[-0.3, 'sdThrowG', 0.14], [-0.14, 'sdThrow', 0.05, 'in'], [0, 'sdThrowF', 0.12, 'out']] },
      { at: 2.30, input: 'guard', wt: 13, str: 1.3, wind: -0.3, sfx: 'rvFall', heavy: true,
        keys: [[-0.43, 'sdHigh', 0.2], [-0.22, 'sdFallG', 0.14], [0, 'sdFall', 0.06, 'in'], [0.2, 'sdFallF', 0.12, 'out']], slash: { a0: 120, a1: -70, r: 48, w: 13 } },
      { at: 2.85, input: 'guard', wt: 8, str: 0.2, mag: 0.85, burst: true, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.28, 'sdGrip', 0.1], [0, 'sdPull', 0.06, 'in'], [0.16, 'sdPullF', 0.12, 'out']] },
    ],
    tail: [[0.44, 'r3Settle', 0.2], [0.8, 'home', 0.3, 'out'], [1.14, 'r3Idle', 0.3]], end: 1.18,
  },
  // 13. One Cut (the end): he lets go of the ember's blade and walks back to the far lantern; turns; one stance, low,
  // steel in both hands, hardly any fire on it (0 .. 3.2). The hero walks to his own end (the view). The camera closes
  // in on the hero and the ring closes on the disc (3.2 .. 5.0): one press, at 5.0. Both run and pass with one cut each
  // in slow motion, and stop back to back. A long beat. Clean: his fire goes out and he goes down on one knee (the
  // fight is won). Good: both cuts land; one more move, then One Cut again. Missed: his lands alone, and two lanterns.
  rv3One: {
    name: 'One Cut', who: 'rival', reach: 44, delay: 1.6, banner: true, fromStance: true, one: true, noCam: true, aimAt: F => F.living('hero').find(h => h.kind === 'hero'),          // (always Ash, while he stands)
    lead: [[0.5, 'ocLetGo', 0.4], [1.0, 'ocTurn', 0.3], [1.5, 'ocWalkA', 0.4], [2.0, 'ocWalkB', 0.4], [2.5, 'ocFace', 0.4], [3.2, 'ocStance', 0.6], [4.5, 'ocStance2', 1.0]],
    blows: [
      { at: 5.00, input: 'guard', wt: 16, str: 1.7, sfx: 'rvFall', oneCut: true, tight: 0.5, push: 2,
        keys: [[-0.34, 'ocGo', 0.1, 'in'], [-0.12, 'ocRun', 0.2], [0, 'ocCut', 0.05, 'in'], [0.3, 'ocPast', 0.26, 'out']] },
    ],
    // (after the cut) stopped six lanterns apart, his back to them, the cut held; the long beat; then up (the view
    // puts him on one knee if the cut was clean)
    tail: [[1.6, 'ocHold', 1.0], [2.4, 'ocBreath', 0.6], [2.9, 'home', 0.3, 'out'], [3.3, 'r3Idle', 0.3]], end: 3.34,
  },
});

// ---------------------------------------------------------------- is this duel 3?
const rv3Fight = F => !!(F && F.def && (F.def.rv3 || F.def.area >= 3));
const rv3Of = u => (u && u.kind === 'rival' && u.mem && u.mem.rv3) || null;
const rv3In = F => { if (!F || !F.units) return null; for (const u of F.units) if (u.kind === 'rival' && u.mem && u.mem.rv3) return u; return null; };
// his song now (js/music.js): nothing during One Cut. The second part is asked for 3.7 s before he lands: its rise is 2.7 s
// and waits for a bar line, so its first beat comes about as the bridge slams to a stop
function rv3Song(F, u) {
  const R = u.mem.rv3, a = F.act;
  if (a && a.id === 'rv3One') return null;
  return R.round >= 2 || (a && a.id === 'rv3Down' && F.t >= (a.blows.find(b => b.def.land) || { L: 1e9 }).L - 3.7) ? 'boss-rival-c-2' : 'boss-rival-c';
}
const rv3HeavyBlow = (a, b) => !!b.def.heavy || RV3_HEAVY[a.id] === b.i;
const rv3PushOf = (a, b) => (b.def.push != null ? b.def.push : RV3_PUSH[a.id] != null ? RV3_PUSH[a.id] : rv3HeavyBlow(a, b) ? RV3.heavy : RV3.light);
const rv3Cornered = R => R.g >= R.gMax - 1e-9;
// the skill he remembers: the one the hero used most on him in duel 2 (counted below), or duel 2's own memory
function rv3Remembered() {
  const C = typeof Bank !== 'undefined' && Bank.story ? Bank.story.rival2Count : null;
  if (C) { const best = Object.keys(C).filter(id => MOVES[id] && MOVES[id].who === 'hero').sort((p, q) => C[q] - C[p] || p.localeCompare(q))[0]; if (best) return best; }
  return rv2Remembered();
}
// ground given or taken (d in lanterns: + up the bridge, the hero's way)
function rv3Ground(F, R, d, why) {
  const g0 = R.g;
  R.g = Math.max(-1, Math.min(R.gMax, R.g + d));
  if (R.g !== g0) fightEmit(F, 'rv3ground', { g: R.g, from: g0, d: R.g - g0, why });
}
function rv3Round(F, u, R, n) {
  R.round = n;
  if (n === 2) { R.gMax = RV3.stormLanterns - 1; R.g = (RV3.stormLanterns - 1) / 2; R.trap = false; R.poseN = 0; const E = u.mem.rv2.ember; E.on = true; E.litT = F.t; E.next = Infinity; }
  if (n === 3) { u.mem.rv2.ember.on = false; R.trap = false; R.r3n = 0; u.stance = null; }
  fightEmit(F, 'rv3round', { unit: u, round: n });
}
// the duel's own numbers and state, put on him before the first turn (after duel 2's own: rv2Init)
function rv3Init(F) {
  if (F.rv3Done) return;
  F.rv3Done = true;
  if (!rv3Fight(F)) return;
  for (const u of F.units) {
    if (u.kind !== 'rival' || !u.mem.rv2 || u.mem.rv3) continue;
    u.st = Object.assign({}, u.st, RV3.stats); u.spd = RV3.stats.spd;
    if (F.units.filter(q => q.side === 'hero').length > 1) { u.st.str = Math.round(u.st.str * RV3.partyStr); u.st.mag = Math.round(u.st.mag * RV3.partyStr); }
    const hp = Math.round(RV3.hp * (F.units.filter(q => q.side === 'hero').length > 1 ? RV3.partyHp : 1));
    const k = u.hpMax ? u.hp / u.hpMax : 1; u.hpMax = hp; u.hp = Math.max(1, Math.round(hp * k));
    u.stagMax = RV3.stagger; u.minHp = Math.ceil(hp * RV3.floor);
    const R2 = u.mem.rv2;
    R2.rem = rv3Remembered(); R2.serious = true; u.mem.serious = true; R2.halfT = 0.001; R2.applause = true; R2.lies = 0;
    R2.ember.on = false; R2.ember.next = Infinity;
    const n = RV3.lanterns - 1;
    const R = u.mem.rv3 = { g: n / 2, gMax: n, round: 1, trap: false, poseN: 0, locks: 0, saved: false, fell: false, grabbed: false, r3n: 0, oneNext: true, lies: 0 };
    F.rv3 = R;
    F.extraClock = null;          // (his ember takes no turns of its own in this duel)
    // a test fight can start in a later round (tools/film.html fight=rival3b, rival3c)
    const from = F.def.rv3round || 1;
    if (from >= 2) { R.fell = true; u.hp = Math.min(u.hp, Math.round(hp * (from >= 3 ? RV3.grabAt : RV3.fallAt))); rv3Round(F, u, R, 2); }
    if (from >= 3) { R.grabbed = true; rv3Round(F, u, R, 3); }
    if (F.def.rv3one) u.hp = u.minHp;
  }
}

// ---------------------------------------------------------------- engine hooks
// before anyone's turn: the numbers; the fight lost by ground
if (typeof fightNextTurn === 'function' && !fightNextTurn.rv3) {
  const fnt0 = fightNextTurn;
  fightNextTurn = function (F) {
    if (typeof rv2Init === 'function') rv2Init(F);
    rv3Init(F);
    return fnt0(F);
  };
  fightNextTurn.rv3 = true;
}
// a blow resolving: the lock put on the end of his move; his ember's one save; ground taken; the lock's presses; the
// trap's and the corner's stagger; One Cut
function rv3LockBlows(a, b) {
  const base = b.L, n = a.blows.length;
  // (his body through a lock: pressed blade to blade, leaning in; each press a shove; the view draws the rest)
  const defs = RV3.lockAt.map((at, k) => ({ at: (b.def.at || 0) + at, input: 'guard', wt: 0, str: 0, mag: 0, lock: k, push: 0,
    keys: k === 0 ? [[-0.86, 'lkIn', 0.2], [-0.4, 'lkPress', 0.3], [0, 'lkShove', 0.06, 'in']] : [[-0.22, 'lkPress', 0.12], [0, 'lkShove', 0.06, 'in']] }));
  defs.forEach((def, k) => a.blows.push({ def, i: n + k, L: base + RV3.lockAt[k], input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: base + RV3.lockAt[k] - 0.5, holdT: null, tgt: b.tgt }));
  a.move = Object.create(a.move, { blows: { value: a.move.blows.concat(defs) } });
  a.rv3lock = { from: b.i, t0: b.L, n: 0, won: null };
}
const RV3_LOCK_WON = { tail: [[0.3, 'lkThrown', 0.2, 'out'], [0.7, 'lkSkid', 0.3], [1.0, 'home', 0.07, 'in'], [1.34, 'r3Low', 0.3]], end: 1.38 };
const RV3_LOCK_LOST = { tail: [[0.16, 'lkTurn', 0.1, 'in'], [0.34, 'lkBarge', 0.08, 'in'], [0.7, 'lkBargeF', 0.2], [1.0, 'home', 0.3, 'out'], [1.34, 'r3Low', 0.3]], end: 1.38 };
if (typeof fightResolve === 'function' && !fightResolve.rv3) {
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const R = rv3Of(a.actor), t = a.target, his = !!R && t && t.side === 'hero';
    if (!his) {
      // the party cutting him: cornered, his stagger fills half again as fast; a break gives a lantern
      const r = t && rv3Of(t) ? t : null, Rr = r && r.mem.rv3;
      if (!Rr) return fr0(F, a, b);
      const stag0 = r.stag, broke0 = r.broken;
      const out = fr0(F, a, b);
      if (rv3Cornered(Rr) && !r.broken && r.stag > stag0) r.stag = Math.min(r.stagMax, r.stag + (r.stag - stag0) * RV3.cornerStag);
      if (r.broken && !broke0) rv3Ground(F, Rr, 1, 'break');
      return out;
    }
    const g = b.grade, inTime = g === 'clean' || g === 'good', perfect = g === 'clean' && b.key === 'act';
    // ---- a lock's own presses: nothing lands either way; the last one settles it
    if (b.def.lock != null) {
      const K = a.rv3lock, last = b.def.lock === RV3.lockAt.length - 1;
      if (perfect) K.n++;
      if (last) {
        K.won = K.n >= 2;
        const E = K.won ? RV3_LOCK_WON : RV3_LOCK_LOST;
        a.move = Object.create(a.move, { tail: { value: R.round === 3 ? E.tail.map(k => (k[1] === 'r3Low' ? [k[0], 'r3Idle', k[2]] : k)) : E.tail }, end: { value: E.end }, stance: { value: null }, blinkHome: { value: true } });
      }
      const hp0 = t.hp, min0 = t.minHp, iw = F.mods.ironWill;
      t.minHp = t.hp; F.mods.ironWill = true;
      let out; try { out = fr0(F, a, b); } finally { t.minHp = min0; F.mods.ironWill = iw; }
      t.hp = hp0;
      fightEmit(F, 'rv3lockPress', { act: a, k: b.def.lock, clean: perfect, n: K.n });
      if (last) {
        const u = a.actor;
        if (K.won) { rv3Ground(F, R, 1, 'lock'); if (!u.broken && !u.down) u.stag = Math.min(u.stagMax - 1, u.stag + u.stagMax * RV3.lockStag); }
        else { rv3Ground(F, R, -1, 'lock'); if (!t.down) fightHurt(F, t, Math.min(t.hp - 1, Math.max(1, Math.round(t.hpMax * RV3.lockHurt)))); }
        R.locks++;
        fightEmit(F, 'rv3lockEnd', { act: a, won: K.won, line: R.locks });
      }
      return out;
    }
    // ---- One Cut
    if (b.def.oneCut) {
      const u = a.actor, iw = F.mods.ironWill, g1 = b.key === 'dodge' && g === 'clean' ? 'good' : g;
      b.grade = g1; F.mods.ironWill = true;
      let out; try { out = fr0(F, a, b); } finally { F.mods.ironWill = iw; }
      a.rv3one = g1 === 'clean' ? 'won' : g1 === 'good' ? 'both' : 'lost';
      if (a.rv3one === 'lost') rv3Ground(F, R, -rv3PushOf(a, b), 'one');
      if (a.rv3one === 'won') { u.minHp = 0; R.done = true; a.move = Object.create(a.move, { tail: { value: [[1.6, 'ocHold', 1.0], [2.5, 'ocKnee', 0.5], [3.4, 'ocKnee2', 0.6]] }, end: { value: 3.6 } }); a.endT = b.L + 3.6; if (typeof OneCut !== 'undefined' && OneCut.on()) { a.move = Object.create(a.move, { tail: { value: OneCut.tail }, end: { value: OCW.end } }); a.endT = b.L + OCW.end; } }
      fightEmit(F, 'rv3one', { act: a, how: a.rv3one });
      return out;
    }
    // ---- a heavy blow blocked perfectly: the blades lock (not for anyone but the hero; not twice in a move)
    if (!a.rv3lock && perfect && t.kind === 'hero' && b.i === a.blows.length - 1 && rv3HeavyBlow(a, b) && !a.actor.down && !a.actor.broken && !F.def.rv3noLock) {
      rv3LockBlows(a, b);
      fightEmit(F, 'rv3lock', { act: a, blow: b });
    }
    // ---- his ember's one save (from the fall): a blow that would take them under a fifth is stopped
    let saved = false;
    if (R.round >= 2 && !R.saved && !inTime && !t.down && typeof fightDamage === 'function') {
      const est = fightDamage(a.actor, t, b.def, a.move, F.mods.takeMul || 1, F.K);
      if (t.hp > t.hpMax * RV3.saveAt * 0.5 && t.hp - est < t.hpMax * RV3.saveAt) saved = true;
    }
    const min0 = t.minHp, hp0 = t.hp, fx0 = saved ? Object.assign({}, t.fx) : null;
    if (saved) t.minHp = t.hp;
    // (Heaven's Applause isn't over with its sixth cut: the last bolt is still to come down, and no counter gets in front of it)
    const iw = F.mods.ironWill, still = a.move.stopped && perfect && b.i === a.blows.length - 1; if (still) F.mods.ironWill = true;
    let out; try { out = fr0(F, a, b); } finally { if (saved) t.minHp = min0; if (still) F.mods.ironWill = iw; }
    if (saved) {
      t.hp = hp0; t.fx = fx0; R.saved = true; b.rv3saved = true;
      t.next = Math.min(t.next, F.now + 0.001);
      fightEmit(F, 'rv3save', { unit: t, by: a.actor, act: a, blow: b });
    }
    // ---- ground: a blow not blocked in time takes some
    if (!inTime && !saved && !b.sidestep && !b.stone) { const p = rv3PushOf(a, b); if (p) rv3Ground(F, R, -p, 'hit'); }
    return out;
  };
  fightResolve.rv3 = true;
}
// the trap (a party cut landing on him while he poses with his hand on the scabbard)
if (typeof rivalGuard === 'function' && !rivalGuard.rv3) {
  const g0 = rivalGuard;
  rivalGuard = function (F, a, b, dmg, inTime, phys) {
    const u = a.target, R = rv3Of(u);
    if (R && R.trap && u.stance && RV_POSES.includes(u.stance) && a.actor.side === 'hero' && phys && inTime && !u.broken && !u.down && !b.def.beat && !b.def.item && !a.rv3trap) {
      a.rv3trap = b.grade === 'clean' ? 'broke' : 'caught';
      if (a.rv3trap === 'broke') {
        R.trap = false; b.opened = true; b.trapBroke = true;
        if (u.stagMax) u.stag = Math.min(u.stagMax - 1, u.stag + u.stagMax * RV3.trapStag);
        rv3Ground(F, R, 1, 'trap');
        fightEmit(F, 'rv3trap', { unit: u, act: a, blow: b, how: 'broke' });
        return Math.round(dmg * RV3.trapMul);
      }
      b.parried = true; b.caught = true; a.cut = true;
      fightEmit(F, 'rv3trap', { unit: u, act: a, blow: b, how: 'caught' });
      return 0;
    }
    return g0(F, a, b, dmg, inTime, phys);
  };
  rivalGuard.rv3 = true;
}
// after an action: the catch brings Not Today at once; a full clean string gives a lantern; duel 2's skills counted for
// this duel's memory; Long Way Down blocked whole gives its ground back; round 3's cost; the rounds turning
if (typeof rivalAfter === 'function' && !rivalAfter.rv3) {
  const ra0 = rivalAfter;
  rivalAfter = function (F, a) {
    ra0(F, a);
    const u = a.actor, r = a.target;
    if (u.side === 'hero' && r && r.kind === 'rival') {
      const R = rv3Of(r);
      if (!R) {
        // duel 2: what the hero uses on him, kept for duel 3
        if (rv2Of(r) && u.kind === 'hero' && MOVES[a.id] && MOVES[a.id].cost && typeof Bank !== 'undefined' && Bank.story) { const C = Bank.story.rival2Count = Bank.story.rival2Count || {}; C[a.id] = (C[a.id] || 0) + 1; }
        return;
      }
      if (a.rv3trap === 'caught' && !r.broken && !r.down) { if (!r.mem.counter) { r.mem.counter = true; r.mem.counterNext = r.next; } r.mem.rv3.catch = true; r.next = F.now; }
      const P = a.blows.filter(b => b.grade && !b.def.beat && !b.def.item && b.input !== 'auto');
      if (!a.rv3trap && P.length >= 3 && P.every(b => b.grade === 'clean')) rv3Ground(F, R, 1, 'clean');
      return;
    }
    const R = rv3Of(u);
    if (!R) return;
    if (a.rv3one === 'won' && !u.down) { u.minHp = 0; fightHurt(F, u, Math.max(1, u.hp)); }          // (One Cut, clean: that is the fight)
    if (a.id === 'rv3Catch' && u.mem.counterNext != null) { u.next = Math.max(u.mem.counterNext, F.now + 0.01); u.mem.counterNext = null; }
    if (a.id === 'rv3Run' && a.blows.slice(0, 4).every(b => b.grade === 'clean' || b.grade === 'good') && R.runG != null && R.g < R.runG) rv3Ground(F, R, R.runG - R.g, 'run');
    if (a.id === 'rv3Down' && R.round === 1) rv3Round(F, u, R, 2);
    if (a.id === 'rv3Stop' && R.round === 2) {
      rv3Round(F, u, R, 3);
      const h = F.living('hero').find(q => q.kind === 'hero') || F.living('hero')[0];
      if (h && a.blows.every(b => b.grade === 'clean' || b.grade === 'good')) h.next = Math.min(h.next, F.now + 0.001);
    }
    if (R.round === 3 && MOVES[a.id] && MOVES[a.id].two && !u.down) {
      u.hp = Math.max(u.minHp || 1, u.hp - Math.round(u.hpMax * RV3.r3Cost));
      R.r3n++;
      if (R.r3n % 2 === 0 && !u.broken) R.wrench = true;
    }
  };
  rivalAfter.rv3 = true;
}
// as an action ends: which pose is a trap; the wrenched arm; the fight lost by ground; his health at its floor
if (!RV_POSES.includes('r3Wrench')) RV_POSES.push('r3Wrench');
if (typeof fightEndAction === 'function' && !fightEndAction.rv3) {
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    fe0(F);
    const r = rv3In(F), R = r && r.mem.rv3;
    if (!R || !a) return;
    if (a.actor === r && !r.down && !r.broken) {
      if (R.round < 3 && r.stance && RV_POSES.includes(r.stance) && a.id !== 'rv3Catch' && a.id !== 'rvCounter') {
        R.poseN++;
        const trap = R.poseN % 2 === RV3.trapOn && !rv3Cornered(R) && a.id !== 'rv3Twin';
        if (trap) R.traps = (R.traps || 0) + 1;
        if (trap && !R.trapSeen) { R.trapSeen = true; R.trapFirst = F.t; }
        R.trap = trap;
      } else if (R.round === 3) { R.trap = false; if (R.wrench) { R.wrench = false; r.stance = 'r3Wrench'; R.wrenchT = F.t; } }
      else R.trap = false;
    }
    if (a.actor !== r && !(r.stance && RV_POSES.includes(r.stance))) R.trap = false;
    if (!F.over && R.g < 0) { R.out = true; F.over = 'lost'; F.phase = 'over'; fightEmit(F, 'rv3out', { unit: r }); fightEmit(F, 'over', { result: 'lost', ground: true }); }
  };
  fightEndAction.rv3 = true;
}

// ---------------------------------------------------------------- his mind, duel 3
function rv3Ai(F, u) {
  const m = u.mem, R = m.rv3, R2 = m.rv2, k = u.hp / u.hpMax;
  const text = id => (R.round === 3 ? undefined : RV3_SHORT[id] || RV2_SHORT[id] || MOVES[id].call);
  const done = (id, call) => { m.prev = id; R2.call = call || { id, text: text(id), banner: MOVES[id].banner ? true : false }; if (id === 'rv3Run') R.runG = R.g; return id; };
  if (m.counter) { m.counter = false; const c = R.catch; R.catch = false; return done(c ? 'rv3Catch' : 'rvCounter'); }
  m.turns = (m.turns || 0) + 1;
  if (R.round === 1) {
    if (m.turns === 1) return done('rvFlash');
    if (!R.fell && (k <= RV3.fallAt || rv3Cornered(R))) { R.fell = true; return done('rv3Down'); }
    const list = ['rvFlash', 'rvLeap', 'rvFeint', 'rvKiss', 'rvSun', 'rv2Comet', 'rv2King', 'rv2Road', 'rv2Yours', 'rv3Row', 'rv3Row', 'rv3Star', 'rv3Star', 'rv3Shrike', 'rv3Shrike']
      .concat(R.g >= 3 ? ['rv3Run', 'rv3Run'] : []);
    // the new ones first, one each, so every fight shows them
    const fresh = ['rv3Shrike', 'rv3Row', 'rv3Star', 'rv3Run'].filter(id => !(R.seen || {})[id] && (id !== 'rv3Run' || R.g >= 3));
    let id = fresh.length && m.turns % 2 === 0 ? fresh[0] : list[Math.floor(F.rng() * list.length)];
    for (let j = 1; id === m.prev && j < list.length; j++) id = list[(list.indexOf(id) + j) % list.length];
    (R.seen = R.seen || {})[id] = true;
    // a lie: one move called as another (his body never lies); the first is Skylark called as Lightning Cross
    if (m.turns === 3 && !R.lies) { const as = 'rvFlash'; id = 'rvLeap'; R.lies = 1; m.prev = id; return done(id, { id, text: RV2_SHORT[as], lie: as, first: true, banner: false }); }
    if (R.lies && F.rng() < RV3.lieK) {
      const others = Object.keys(RV2_SHORT).concat(Object.keys(RV3_NAME)).filter(q => q !== id && (RV2_NAME[q] || RV3_NAME[q]) && q !== 'rv2Twin' && q !== 'rv2Cage');
      const as = others[Math.floor(F.rng() * others.length)];
      R.lies++;
      return done(id, { id, text: RV3_SHORT[as] || RV2_SHORT[as], lie: as, banner: false });
    }
    return done(id);
  }
  if (R.round === 2) {
    if (!R.grabbed && k <= RV3.grabAt) { R.grabbed = true; return done('rv3Stop', { id: 'rv3Stop', text: RV3_SHORT.rv3Stop, banner: false }); }
    if (!R.thunder) { R.thunder = true; return done('rv3Thunder'); }
    const list = ['rv3Twin', 'rv3Twin', 'rv3Thunder', 'rvFlash', 'rvLeap', 'rvKiss', 'rv2Comet', 'rv2King', 'rv3Star', 'rv3Shrike', 'rv3Row'];
    let id = !R.twin ? 'rv3Twin' : list[Math.floor(F.rng() * list.length)];
    for (let j = 1; id === m.prev && j < list.length; j++) id = list[(list.indexOf(id) + j) % list.length];
    if (id === 'rv3Twin') R.twin = true;
    return done(id);
  }
  // round 3: two swords, no calls. At the floor of his health: One Cut; after one that didn't end it, one more move first
  if (u.hp <= (u.minHp || 0) + 1e-9) {
    if (R.oneNext) { R.oneNext = false; return done('rv3One'); }
    R.oneNext = true;
  }
  const seq = ['rv3Both', 'rv3Grain', 'rv3Sundown', F.rng() < 0.5 ? 'rv3Both' : 'rv3Grain'];
  let id = seq[R.r3n % seq.length];
  if (id === m.prev) id = id === 'rv3Both' ? 'rv3Grain' : 'rv3Both';
  return done(id);
}
if (KITS.rival && !KITS.rival.ai.rv3) {
  const ai2 = KITS.rival.ai;
  KITS.rival.ai = function (F, u) { return rv3Of(u) ? rv3Ai(F, u) : ai2(F, u); };
  KITS.rival.ai.rv3 = true; KITS.rival.ai.rv2 = true;
  for (const id of ['rv3Row', 'rv3Run', 'rv3Star', 'rv3Shrike', 'rv3Catch', 'rv3Down', 'rv3Thunder', 'rv3Twin', 'rv3Stop', 'rv3Both', 'rv3Grain', 'rv3Sundown', 'rv3One']) if (!KITS.rival.moves.includes(id)) KITS.rival.moves.push(id);
}

// the test fights: the hero alone against duel 3 (tools/film.html fight=rival3); from round 2; from round 3; at One Cut
FIGHTS.rival3 = { name: 'The Rival, round three', area: 3, rv3: true, field: 'bridge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rival', x: 452, y: FIGHT_Y }] };
FIGHTS.rival3b = Object.assign({}, FIGHTS.rival3, { rv3round: 2, field: 'bridgestorm' });
FIGHTS.rival3c = Object.assign({}, FIGHTS.rival3, { rv3round: 3, field: 'bridgestorm' });
FIGHTS.rival3d = Object.assign({}, FIGHTS.rival3, { rv3round: 3, rv3one: true, field: 'bridgestorm' });
