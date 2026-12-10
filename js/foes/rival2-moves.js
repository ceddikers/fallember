'use strict';
// The rival, duel 2 (plan 25 §3.1, plan 27 step 4): the area 2 act 1 boss. His eight new moves, his ember, his
// memory and his lies (data and engine logic only: tools/check.js loads this in Node). Drawn in js/foes/rival2-fx.js.
//
// He is the same kind ('rival', the same body, sounds, entrance and fall as duel 1). A fight is duel 2 when its def
// is area 2's (def.area 2, set by Run.fight) or says rv2. On its first turn the duel's own numbers are put on him:
// HP 14,000 STR 96 MAG 40 DEF 26 RES 20 SPD 32, stagger 48 (nothing multiplied: it's a duel). Resists storm (his kit).
//
// Duel 2's rules (plan 25 §3.1):
//  1. He remembers. At the start he names the skill the hero used most in duel 1 (Bank.story.rivalUsed, counted here
//     during duel 1; with no record, the hero's first skill) and parries every cut of it, in time or not, the first
//     three times it is used.
//  2. His ember fights too, from 50% (after Starfall Waltz): a second blade of gold lightning hanging on the far side of
//     the hero. It has its own place in the turn order (its own clock, mem.rv2.ember.next) and one move of its own
//     (Ember's Cut), and it joins him for Twin Suns. Breaking his stagger puts it out until he recovers.
//  3. He lies, from 50%: he calls one move's name and does another. His body never lies: every move moves as itself.
//     The first lie is a duel 1 move called as another duel 1 move (Lightning Cross called as Skylark), and the party
//     calls it out once from the side.
//  4. Halfway he stops joking: short calls ("Cross." "Skylark."), no banner, no twirl in his idle, a wipe of the mouth
//     with the back of his hand. Then Starfall Waltz. At 20%, Heaven's Applause, once.
//
// The new moves (every blow guarded; landings in seconds from the move's start):
//   rv2Comet     Comet Tail!        a huge curve out to the screen's edge and back, a slide in under the guard with a
//                                   rising cut, a turning heel-drop cut over them, landing back turned; he points behind
//                                   him and the gold trail he ran arrives along the ground. 1.60, 2.10, 2.70
//   rv2King      Kingfisher!        the sword thrown spinning up out of the screen, two rude scabbard hits, the sword
//                                   caught without a look and brought down in one cut. 0.90, 1.20, 2.20
//   rv2Road      Thunder Road!      walking backward from them dragging the point, a line on the ground; sheathed; bolts
//                                   walk up the line (1.20, 1.50, 1.80, no blow), the fourth on them (2.10); he rides the
//                                   line in, drawing as he comes (2.50)
//   rv2Yours     Your Move!         the hero's own stance, and the hero's Three Cuts thrown back at him, the same cuts
//                                   and gaps (0.56, 0.96, 1.48), the finish pose held a beat too long
//   rv2Cage      Birdcage!          the sword stabbed in, leaning on the pommel; bars of lightning round them step in
//                                   three times (1.50, 2.00, 2.50); the hand to the hilt, pulled out, the cage shuts (3.30)
//   rvEmber      Ember's Cut        the ember's own turn: it draws back, turns once and cuts through them from behind
//                                   (1.30; its pulse 0.5 s before)
//   rv2Twin      Twin Suns!         him in front, the ember behind, on an even beat: him 1.40, it 1.90, him 2.40, it
//                                   2.90, both 3.60 (a cross of light)
//   rv2Applause  Heaven's Applause  (once, at 20%) a salute; three bursts of flash-step cuts from every side (3.00 3.30
//                                   3.60; 4.20 4.50 4.80; 5.40 5.70); a deep bow in front of them (6.60), and one bolt
//                                   as wide as them comes down while he is still bowing (7.20)

const RV2 = {
  hp: 14000, stats: { str: 96, mag: 40, def: 26, res: 20, spd: 32, eva: 0 }, stagger: 48,
  remN: 3,                // the remembered skill: parried the first this many times
  emberDelay: 1.45,       // the ember's turns: a little less often than his own
  lieK: 0.3,              // from the first lie on, about one move in three is called as another
};
// his calls once he stops joking: short, no shout
const RV2_SHORT = {
  rvFlash: 'CROSS.', rvWave: 'FANG.', rvLeap: 'SKYLARK.', rvFeint: 'HALF MOON.', rvKiss: 'HEARTSTOPPER.', rvLine: 'SUNBREAK.',
  rvStar: 'THREE STARS.', rvSun: 'SUNFALL.', rvCounter: 'MINE.', rvUlt: 'STARFALL WALTZ.',
  rv2Comet: 'COMET.', rv2King: 'KINGFISHER.', rv2Road: 'THUNDER ROAD.', rv2Yours: 'YOUR MOVE.', rv2Cage: 'BIRDCAGE.', rv2Twin: 'TWIN SUNS.',
};
// a short call's name, for the party's line about a lie ("Wait, that wasn't Skylark!")
const RV2_NAME = { rvFlash: 'Lightning Cross', rvWave: 'Crescent Fang', rvLeap: 'Skylark', rvFeint: 'Half Moon', rvKiss: 'Heartstopper', rvLine: 'Sunbreak',
  rvStar: 'Three-Star Cut', rvSun: 'Sunfall', rv2Comet: 'Comet Tail', rv2King: 'Kingfisher', rv2Road: 'Thunder Road', rv2Yours: 'Your Move', rv2Cage: 'Birdcage', rv2Twin: 'Twin Suns' };
const RV2_DUEL1 = ['rvFlash', 'rvWave', 'rvLeap', 'rvFeint', 'rvKiss', 'rvLine'];

Object.assign(MOVES, {
  // ---------------------------------------------------------------- 11. Comet Tail
  // A curve out to the right edge of the screen and up the field, round, and back in along the floor; a slide in low
  // under the guard and a rising cut that carries him up; a front flip over them, the heel-drop cut on the way down;
  // landed back turned past them, he points behind him without looking, and the gold trail he ran (rival2-fx.js
  // plans it once from his path) catches up along the ground into them.
  rv2Comet: {
    name: 'Comet Tail', call: 'COMET TAIL!', who: 'rival', reach: 44, delay: 1.2, fromStance: true, stance: 'poseC', comet: true,
    // (2026-12-10, the user: "make the first comet move a bit smooth") one loop that stays on screen: out to the right
    // edge, up the field, round at the top and back down at them, at an even speed (linear keys, no stop at each one)
    lead: [[0.12, 'ctSet', 0.12], [0.3, 'ctOut1', 0.18, 'in'], [0.46, 'ctOut2', 0.16, 'lin'], [0.62, 'ctTurn', 0.16, 'lin'], [0.78, 'ctTop', 0.16, 'lin'],
      [0.96, 'ctBack', 0.18, 'lin'], [1.14, 'ctBack2', 0.18, 'lin'], [1.34, 'ctLow', 0.2, 'lin']],
    blows: [
      { at: 1.60, input: 'guard', wt: 6, str: 0.6, wind: -0.16, sfx: 'rvSwish', slideIn: true,
        keys: [[-0.16, 'ctSlide', 0.1], [0, 'ctRise', 0.05, 'in'], [0.12, 'ctRiseF', 0.1, 'out']] },
      { at: 2.10, input: 'guard', wt: 7, str: 0.7, wind: -0.2, sfx: 'rvHeavy', heel: true,
        keys: [[-0.28, 'ctFlA', 0.06], [-0.16, 'ctFlB', 0.12], [-0.07, 'ctFlC', 0.09], [0, 'ctDrop', 0.07, 'in'], [0.14, 'ctLand', 0.14, 'out']] },
      { at: 2.70, input: 'guard', wt: 8, str: 0.5, mag: 0.3, tail: true,
        keys: [[-0.28, 'ctPoint', 0.16], [0, 'ctPoint2', 0.06, 'in']] },
    ],
    tail: [[0.3, 'ctPoint2', 0.2], [0.56, 'ctTurnB', 0.22], [0.86, 'home', 0.07, 'in'], [1.2, 'poseC', 0.3]], end: 1.24,
  },
  // ---------------------------------------------------------------- 12. Kingfisher
  // The sword thrown spinning straight up out of the top of the screen (on its own clock, rival2-fx.js); the scabbard
  // off his hip and two quick, rude hits with it; a glint up in the sky as it falls; his hand up behind him without a
  // look, the catch, and one cut down out of it.
  rv2King: {
    name: 'Kingfisher', call: 'KINGFISHER!', who: 'rival', reach: 34, delay: 1.1, fromStance: true, stance: 'poseD', king: true,
    lead: [[0.14, 'kfWind', 0.14], [0.34, 'kfThrow', 0.12, 'out'], [0.44, 'kfLet', 0.08], [0.56, 'kfDraw', 0.12], [0.7, 'kfDash', 0.14, 'out']],
    blows: [
      { at: 0.90, input: 'guard', wt: 3, str: 0.3, wind: -0.08, sfx: 'rvFlick', scab: 1,
        keys: [[-0.14, 'kfS1G', 0.06], [0, 'kfS1', 0.04, 'in'], [0.1, 'kfS1F', 0.06, 'out']] },
      { at: 1.20, input: 'guard', wt: 3, str: 0.3, wind: -0.08, sfx: 'rvFlick', scab: 2,
        keys: [[-0.12, 'kfS2G', 0.02], [-0.06, 'kfS2G', 0.06], [0, 'kfS2', 0.04, 'in'], [0.12, 'kfS2F', 0.08, 'out']] },
      { at: 2.20, input: 'guard', wt: 10, str: 1.0, wind: -0.18, sfx: 'rvHeavy', catchCut: true,
        keys: [[-0.70, 'kfCock', 0.14], [-0.36, 'kfReach', 0.2], [-0.18, 'kfCatch', 0.04, 'in'], [-0.08, 'kfCatchG', 0.08], [0, 'kfCut', 0.05, 'in'], [0.16, 'kfCutF', 0.1, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.2], [0.66, 'home', 0.3, 'out'], [1.02, 'poseD', 0.3]], end: 1.06,
  },
  // ---------------------------------------------------------------- 13. Thunder Road
  // A flash step in, the point set down at their feet; walking backward away from them dragging it, a line drawn on
  // the ground all the way home; the blade swung up and sheathed. The line lights from his end and bolts walk up it,
  // each nearer, each louder (1.20, 1.50, 1.80), the fourth on them (2.10). Then he rides it in, a flash along the
  // line, drawing as he comes, and through them (2.50). He sheathes again behind them, his back to them.
  rv2Road: {
    name: 'Thunder Road', call: 'THUNDER ROAD!', who: 'rival', reach: 44, delay: 1.3, fromStance: true, stance: 'poseA', road: true,
    lead: [[0.12, 'ready', 0.12], [0.28, 'trIn', 0.05, 'in'], [0.42, 'trSet', 0.12], [0.56, 'trDragA', 0.14], [0.7, 'trDragB', 0.14], [0.84, 'trDragA2', 0.14], [0.98, 'trDragB2', 0.14]],
    blows: [
      { at: 2.10, input: 'guard', wt: 9, str: 0.3, mag: 0.9, roadBolt: true,
        keys: [[-1.0, 'trSheathG', 0.12], [-0.86, 'trSheath', 0.1], [-0.7, 'trIai', 0.14], [0, 'trIai2', 0.7]] },
      { at: 2.50, input: 'guard', wt: 10, str: 0.9, wind: -0.1, sfx: 'rvHeavy', roadRide: true,
        keys: [[-0.22, 'trIai3', 0.02], [-0.06, 'trGo', 0.04, 'in'], [0, 'trDraw', 0.04, 'in'], [0.14, 'trDrawF', 0.1, 'out']] },
    ],
    tail: [[0.36, 'trDrawF', 0.2], [0.7, 'trSheathB', 0.3], [0.96, 'trClick', 0.1, 'in'], [1.26, 'trClick', 0.3], [1.36, 'home', 0.07, 'in'], [1.7, 'poseA', 0.3]], end: 1.74,
  },
  // ---------------------------------------------------------------- 14. Your Move
  // He drops into the hero's own stance, grinning, and throws the hero's Three Cuts back at him: the same lead, the
  // same cuts, the same gaps (moves.js heroChain: 0.56, 0.96, 1.48), with the hero's scaling (1 : 1 : 1.6), sized to
  // plan 25's numbers (about 110, 110, 180). Gold trails where the hero's are fire. He ends in the hero's finish pose
  // and holds it a beat too long, on purpose.
  rv2Yours: {
    name: 'Your Move', call: 'YOUR MOVE!', who: 'rival', reach: 50, delay: 1.0, fromStance: true, stance: 'poseD', yours: true,
    lead: [[0.1, 'ymStance', 0.08], [0.3, 'ymDash', 0.17, 'out']],
    blows: [
      { at: 0.56, input: 'guard', wt: 5, str: 0.48, wind: -0.24, sfx: 'rvSwish',
        keys: [[-0.16, 'ymGA', 0.08], [0, 'ymCA', 0.045, 'in'], [0.11, 'ymFA', 0.06, 'out']], slash: { a0: 128, a1: -52, r: 44, w: 8 } },
      { at: 0.96, input: 'guard', wt: 5, str: 0.48, wind: -0.23, sfx: 'rvSwish',
        keys: [[-0.15, 'ymGB', 0.08], [0, 'ymCB', 0.045, 'in'], [0.11, 'ymFB', 0.06, 'out']], slash: { a0: -160, a1: 92, r: 44, w: 8 } },
      { at: 1.48, input: 'guard', wt: 8, str: 0.77, wind: -0.34, sfx: 'rvHeavy',
        keys: [[-0.26, 'ymGC', 0.08], [-0.05, 'ymCoil', 0.19], [0, 'ymCC', 0.045, 'in'], [0.12, 'ymFC', 0.07, 'out']], slash: { a0: 150, a1: -60, r: 46, w: 12 } },
    ],
    tail: [[0.62, 'ymHold', 0.4], [0.8, 'ymWink', 0.12], [1.06, 'settle', 0.22], [1.36, 'home', 0.3, 'out'], [1.7, 'poseD', 0.3]], end: 1.74,
  },
  // ---------------------------------------------------------------- 15. Birdcage
  // The sword raised point down and stabbed into the ground before him; he leans on the pommel. Bars of lightning come
  // up out of the ground in a ring round them and step in three times. His hand goes to the hilt (the tell), he pulls
  // the sword out, and the cage shuts.
  rv2Cage: {
    name: 'Birdcage', call: 'BIRDCAGE!', who: 'rival', ranged: true, delay: 1.3, fromStance: true, stance: 'poseB', cage: true,
    lead: [[0.3, 'bcLift', 0.3], [0.6, 'bcStab', 0.08, 'in'], [0.92, 'bcLean', 0.28]],
    blows: [
      { at: 1.50, input: 'guard', wt: 4, mag: 0.7, cageStep: 1, keys: [[-0.2, 'bcLean2', 0.14], [0, 'bcLean', 0.14]] },
      { at: 2.00, input: 'guard', wt: 4, mag: 0.7, cageStep: 2, keys: [[-0.2, 'bcLean2', 0.14], [0, 'bcLean', 0.14]] },
      { at: 2.50, input: 'guard', wt: 4, mag: 0.7, cageStep: 3, keys: [[-0.2, 'bcLean2', 0.14], [0, 'bcLean', 0.14]] },
      { at: 3.30, input: 'guard', wt: 12, str: 0.9, mag: 0.5, cageShut: true, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-0.5, 'bcHand', 0.14], [-0.16, 'bcGrip', 0.12], [0, 'bcPull', 0.05, 'in'], [0.14, 'bcPullF', 0.1, 'out']] },
    ],
    tail: [[0.4, 'settle', 0.3], [0.9, 'poseB', 0.4]], end: 0.94,
  },
  // ---------------------------------------------------------------- 16. Ember's Cut (the ember's own turn)
  // He doesn't move: the hanging blade draws back on its own, a pulse runs along it (0.5 s before), it turns once and
  // cuts through them from behind, a gold line through them and a ring where it stops. (Its keys are his pose held:
  // rival2 fightStart below puts whatever pose he is standing in there, so the opening he holds stays.)
  rvEmber: {
    name: 'Ember\'s Cut', who: 'rival', ranged: true, delay: 1, ember: true,
    lead: [[0, 'srWatch', 0]],
    blows: [
      { at: 1.30, input: 'guard', wt: 7, mag: 1.2, emberCut: true, keys: [[0, 'srWatch', 0.2]] },
    ],
    tail: [[0.5, 'srWatch', 0.2]], end: 1.0,
  },
  // ---------------------------------------------------------------- 17. Twin Suns
  // A flash step in front of them; the ember behind. Blows on an even beat: his reverse-grip cut, the ember from
  // behind, his rising backhand, the ember again; then both at once, his spin into a flat cut and the ember's line
  // across it: a cross of light.
  rv2Twin: {
    name: 'Twin Suns', call: 'TWIN SUNS!', who: 'rival', reach: 40, delay: 1.4, fromStance: true, stance: 'poseB', twin: true,
    lead: [[0.14, 'ready', 0.12], [0.44, 'tsIn', 0.06, 'in'], [0.62, 'tsSet', 0.16]],
    blows: [
      { at: 1.40, input: 'guard', wt: 5, str: 0.45, wind: -0.12, sfx: 'rvSwish', keys: [[-0.36, 'rgG', 0.14], [0, 'rg', 0.045, 'in'], [0.12, 'rgF', 0.08, 'out']] },
      { at: 1.90, input: 'guard', wt: 5, mag: 0.9, emberHit: 1, keys: [[-0.3, 'tsWait', 0.04], [-0.1, 'tsWait', 0.1], [0, 'tsWait2', 0.1]] },
      { at: 2.40, input: 'guard', wt: 5, str: 0.45, wind: -0.12, sfx: 'rvSwish', keys: [[-0.26, 'rbG', 0.08], [0, 'rb', 0.045, 'in'], [0.12, 'rbF', 0.08, 'out']] },
      { at: 2.90, input: 'guard', wt: 5, mag: 0.9, emberHit: 2, keys: [[-0.3, 'tsWait', 0.04], [-0.1, 'tsWait', 0.1], [0, 'tsWait2', 0.1]] },
      { at: 3.60, input: 'guard', wt: 13, str: 0.8, mag: 0.6, wind: -0.2, sfx: 'rvHeavy', emberHit: 3, cross: true,
        keys: [[-0.44, 'spB', 0.1], [-0.26, 'spC', 0.12], [0, 'sp', 0.05, 'in'], [0.14, 'spF', 0.1, 'out']] },
    ],
    tail: rvTail('poseB'), end: 1.02,
  },
  // ---------------------------------------------------------------- 18. Heaven's Applause (the ultimate, once, at 20%)
  // The sky goes dark gold. A salute with the sword. Gone up in a streak, then a flurry of flash-step cuts from every
  // side in three bursts (three, three, two), each cut a gold line left hanging and a bolt clapping down round the
  // stage; the fight clock slows for each burst (rival2-fx.js). He lands in front of them and takes a deep bow, as if to
  // a crowd. Everything is still. The last bolt, as wide as them, comes down while he is still bowing.
  rv2Applause: {
    name: 'Heaven\'s Applause', call: 'HEAVEN\'S APPLAUSE.', who: 'rival', reach: 44, delay: 1.6, banner: true, fromStance: true, stance: 'poseB', applause: true,
    lead: [[0.3, 'wlSet', 0.3], [0.8, 'haSalute', 0.36], [1.7, 'haSalute2', 0.6], [2.06, 'haFlick', 0.16, 'out'], [2.4, 'sunCr', 0.24], [2.56, 'ultUp', 0.06, 'in']],
    blows: [
      { at: 3.00, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'front', burst: 1, keys: [[-0.12, 'rgG', 0.02, 'in'], [0, 'rg', 0.045, 'in'], [0.1, 'rgF', 0.05, 'out']] },
      { at: 3.30, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'behind', burst: 1, keys: [[-0.12, 'nlGb', 0.02, 'in'], [0, 'nlb', 0.045, 'in'], [0.1, 'nlFb', 0.05, 'out']] },
      { at: 3.60, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'above', burst: 1, keys: [[-0.12, 'flB', 0.02, 'in'], [-0.06, 'flC', 0.04], [0, 'flCut', 0.045, 'in'], [0.1, 'flCutF', 0.06, 'out']] },
      { at: 4.20, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'behind', burst: 2, slide: true, keys: [[-0.42, 'ultUp', 0.02, 'in'], [-0.12, 'ksGb', 0.02, 'in'], [0, 'ksb', 0.05, 'in'], [0.1, 'ksFb', 0.05, 'out']] },
      { at: 4.50, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'front', burst: 2, keys: [[-0.12, 'msS', 0.02, 'in'], [0, 'ms', 0.045, 'in'], [0.1, 'msF1', 0.06, 'out']] },
      { at: 4.80, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'above', burst: 2, keys: [[-0.12, 'stG', 0.02, 'in'], [0, 'st', 0.045, 'in'], [0.1, 'stF', 0.05, 'out']] },
      { at: 5.40, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'front', burst: 3, keys: [[-0.42, 'ultUp', 0.02, 'in'], [-0.12, 'fcG', 0.02, 'in'], [0, 'fc', 0.045, 'in'], [0.1, 'fcF', 0.05, 'out']] },
      { at: 5.70, input: 'guard', wt: 4, str: 0.4, sfx: 'rvSwish', appear: 'behind', burst: 3, keys: [[-0.12, 'rbGb', 0.02, 'in'], [0, 'rbb', 0.045, 'in'], [0.1, 'rbFb', 0.05, 'out']] },
      { at: 7.20, input: 'guard', wt: 18, str: 1.6, mag: 0.8, bowBolt: true, shock: true, inflict: { id: 'stun', n: 1 },
        keys: [[-1.06, 'haLand', 0.04, 'in'], [-0.84, 'haStand', 0.16], [-0.6, 'haBow', 0.24], [0, 'haBow2', 0.6]] },
    ],
    tail: [[0.5, 'haBow2', 0.3], [0.86, 'haRise', 0.3], [1.16, 'home', 0.07, 'in'], [1.5, 'poseB', 0.3]], end: 1.54,
    // (the catch: every cut blocked clean and the bolt caught clean too) it goes back into him while he is still bowing:
    // thrown up out of the bow, staggered back two steps, a hand to his chest; then home
    cutTail: [[0.3, 'haBow2', 0.04], [0.38, 'haHit', 0.06, 'out'], [0.66, 'haStumble', 0.2], [0.96, 'haStumble2', 0.22], [1.7, 'haStumble2', 0.5], [1.86, 'home', 0.07, 'in'], [2.2, 'poseB', 0.3]], cutEnd: 2.24,
  },
});

// ---------------------------------------------------------------- is this duel 2?
const rv2Fight = F => !!(F && F.def && (F.def.rv2 || F.def.area === 2));
const rv2Of = u => (u && u.kind === 'rival' && u.mem && u.mem.rv2) || null;
// the skill he remembers: the one the hero used most on him in duel 1, or the hero's first skill
function rv2Remembered() {
  const B = typeof Bank !== 'undefined' && Bank.story ? Bank.story.rivalUsed : null;
  if (B && MOVES[B] && MOVES[B].who === 'hero') return B;
  return (KITS.hero && KITS.hero.skills && KITS.hero.skills[0]) || null;
}
// the duel's own numbers, put on him before the first turn
function rv2Init(F) {
  if (F.rv2Done) return;
  F.rv2Done = true;
  if (!rv2Fight(F)) return;
  for (const u of F.units) {
    if (u.kind !== 'rival' || u.mem.rv2) continue;
    u.st = Object.assign({}, u.st, RV2.stats); u.spd = RV2.stats.spd;
    if (u.hp === u.hpMax) { u.hpMax = RV2.hp; u.hp = RV2.hp; }
    u.stagMax = RV2.stagger;
    if (!F.stats.turns) u.next = (100 / u.spd) * 0.8;
    u.mem.rv2 = { rem: rv2Remembered(), remN: 0, remSaid: false, ember: { on: !!F.def.emberOn, next: F.def.emberOn ? (F.def.emberNext || 1.2) : Infinity, acting: false, out: false }, lies: 0 };
  }
  // the ember's place in the turn order: the forecast (the turn strip, the auto-battle) gets its turns too, each a
  // stand-in for him marked `ember` (its own card)
  const f0 = F.forecast;
  F.forecast = (n = 8, delay, free) => {
    const r = F.units.find(u => rv2Of(u) && !u.down), E = r && r.mem.rv2.ember;
    if (!E || !E.on || r.broken) return f0(n, delay, free);
    const L = F.units.filter(u => !u.down && !u.passive), nx = new Map(L.map(u => [u, u.next])), out = [];
    const tp = new Map(L.map(u => [u, { h: u.haste, s: u.slow }]));
    const wait = (u, d, fr) => { const q = tp.get(u); let k = 1; if (!fr) { if (q.h > 0) { k = TEMPO.haste; q.h--; } else if (q.s > 0) { k = TEMPO.slow; q.s--; } } return (100 / u.spd) * d * k; };
    const em = F.rv2Card || (F.rv2Card = Object.assign(Object.create(r), { ember: true, id: 100 + r.id, stance: null, name: 'His Ember' }));
    let en = E.next;
    if (F.turn && !F.turn.down) {
      if (E.acting) { out.push(em); en = F.now + (100 / r.spd) * RV2.emberDelay; }
      else {
        out.push(F.turn);
        const mine = F.act && F.act.actor === F.turn && !F.act.ember, d = delay !== undefined ? delay : mine ? fightDelay(F, F.act) : 1;
        nx.set(F.turn, F.now + wait(F.turn, d, mine ? F.act.hasted : free));
      }
    }
    while (out.length < n && L.length) {
      let b = null;
      for (const u of L) if (!b || nx.get(u) < nx.get(b) - 1e-9 || (Math.abs(nx.get(u) - nx.get(b)) < 1e-9 && u.id < b.id)) b = u;
      if (en < nx.get(b) - 1e-9) { out.push(em); en += (100 / r.spd) * RV2.emberDelay; continue; }
      out.push(b); nx.set(b, nx.get(b) + wait(b, 1));
    }
    return out;
  };
}

// ---------------------------------------------------------------- the ember's turn (engine hook)
// When the ember's clock comes before everyone's, its turn is taken here: he is the actor (it is his), the move is
// Ember's Cut, and his own clock is left alone (the action is free; rivalAfter below winds the ember's on).
if (typeof fightNextTurn === 'function' && !fightNextTurn.rv2) {
  const fnt0 = fightNextTurn;
  fightNextTurn = function (F) {
    rv2Init(F);
    const r = F.units.find(u => rv2Of(u) && !u.down), E = r && r.mem.rv2.ember;
    if (E && E.on) {
      if (r.broken) E.out = true;
      else {
        let min = Infinity;
        for (const c of F.units) if (!c.down && !c.passive) min = Math.min(min, c.next);
        if (E.out) { E.out = false; E.next = Math.max(E.next, min + (100 / r.spd) * 0.5); }          // (lit again as he recovers)
        const hero = F.living('hero').find(q => q.kind === 'hero') || F.living('hero')[0];
        if (E.next < min - 1e-9 && hero && !F.over && !(F.script && F.script.next)) {
          F.turn = r; F.now = Math.max(F.now, E.next); F.stats.turns++;
          E.acting = true;
          fightEmit(F, 'turn', { unit: r, ember: true });
          fightStart(F, r, 'rvEmber', hero);
          if (F.act) { F.act.free = true; F.act.ember = true; }
          return;
        }
      }
    }
    return fnt0(F);
  };
  fightNextTurn.rv2 = true;
}
// (engine hook) every move of his in duel 2: what he calls out loud (short once he is serious; sometimes a lie), and
// Ember's Cut keeps whatever pose he is standing in
if (typeof fightStart === 'function' && !fightStart.rv2) {
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const pose = actor && actor.kind === 'rival' ? actor.stance : null;
    fs0(F, actor, moveId, target);
    const R = rv2Of(actor), a = F.act;
    if (!R || !a || a.actor !== actor) return;
    const m = a.move;
    if (moveId === 'rvEmber') {
      const p = pose || (R.serious ? 'srWatch' : 'idle');
      a.move = Object.create(m, { lead: { value: [[0, p, 0]] }, tail: { value: [[0.5, p, 0.2]] } });
      for (const b of a.blows) b.def = Object.assign({}, b.def, { keys: [[0, p, 0.2]] });
      return;
    }
    const c = R.call && R.call.id === moveId ? R.call : null;
    a.rv2call = c;
    if (c) a.move = Object.create(m, { call: { value: c.text }, say: { value: c.say }, banner: { value: c.banner != null ? c.banner : m.banner } });
  };
  fightStart.rv2 = true;
}

// ---------------------------------------------------------------- his memory (engine hook in fightResolve)
if (typeof rivalGuard === 'function' && !rivalGuard.rv2) {
  const g0 = rivalGuard;
  rivalGuard = function (F, a, b, dmg, inTime, phys) {
    const u = a.target, R = rv2Of(u);
    if (R && R.rem && a.actor.kind === 'hero' && a.id === R.rem && R.remN < RV2.remN && !u.broken && !u.down && !b.def.beat && !b.def.item) {
      b.parried = true; b.practised = true; a.rv2rem = true;
      return 0;
    }
    return g0(F, a, b, dmg, inTime, phys);
  };
  rivalGuard.rv2 = true;
}
// (engine hook in fightEndAction) after an action: the ember's clock wound on; the remembered skill counted; half
// health marked (he wipes his mouth); his ember lit as Starfall Waltz ends. In duel 1, the hero's skills on him are
// counted, for duel 2 to remember.
if (typeof rivalAfter === 'function' && !rivalAfter.rv2) {
  const ra0 = rivalAfter;
  rivalAfter = function (F, a) {
    const u = a.actor, R = rv2Of(u);
    if (R && a.ember) { R.ember.acting = false; R.ember.next = F.now + (100 / u.spd) * RV2.emberDelay; return; }
    ra0(F, a);
    const r = a.target;
    if (u.kind === 'hero' && r && r.kind === 'rival') {
      const Rr = rv2Of(r);
      if (!Rr && MOVES[a.id] && MOVES[a.id].cost && !rv2Fight(F)) { const C = F.rvUsed = F.rvUsed || {}; C[a.id] = (C[a.id] || 0) + 1; }
      if (Rr && a.rv2rem) Rr.remN++;
      if (Rr && !Rr.halfT && r.hp <= r.hpMax * 0.5) Rr.halfT = F.t;
    }
    if (R && a.id === 'rvUlt' && !R.ember.on && !u.down) { R.ember.on = true; R.ember.litT = F.t; R.ember.next = F.now + (100 / u.spd) * 0.7; }
  };
  rivalAfter.rv2 = true;
}
// duel 1 over: what the hero used most on him is kept, for duel 2 (act2.js duelOver)
if (typeof duelOver === 'function' && !duelOver.rv2) {
  const do0 = duelOver;
  duelOver = function (F) {
    const C = F && F.rvUsed;
    if (C && typeof Bank !== 'undefined' && Bank.story) { const best = Object.keys(C).sort((p, q) => C[q] - C[p] || p.localeCompare(q))[0]; if (best) Bank.story.rivalUsed = best; }
    return do0(F);
  };
  duelOver.rv2 = true;
}

// ---------------------------------------------------------------- Heaven's Applause: the catch (engine hook)
// Every one of the eight cuts blocked clean, then the bolt blocked clean as well: the hero catches it on his sword and
// throws it back into him while he is still bowing. The hero takes nothing; he takes a real hit (RV2.catchK of his max
// health) and some stagger, and his tail is the stumble (cutTail). Anything less and the bolt plays as before.
RV2.catchK = 0.06; RV2.catchStag = 0.3;
const rv2AllClean = (a, n) => a.blows.slice(0, n).every(q => q.grade === 'clean' && q.key === 'act');
if (typeof fightResolve === 'function' && !fightResolve.rv2) {
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const catchIt = a.id === 'rv2Applause' && b.def.bowBolt && b.grade === 'clean' && b.key === 'act' && rv2AllClean(a, a.blows.indexOf(b)) && !a.actor.down;
    if (catchIt) { a.cut = true; a.rv2caught = true; a.rv2caughtT = F.t; F.rv2caught = true; }
    const out = fr0(F, a, b);
    if (catchIt) {
      const r = a.actor, dmg = Math.max(1, Math.round(r.hpMax * RV2.catchK));
      a.rv2caughtDmg = Math.min(dmg, r.hp);
      fightHurt(F, r, dmg);
      if (!r.down && !r.broken) r.stag = Math.min(r.stagMax - 1, r.stag + r.stagMax * RV2.catchStag);
      fightEmit(F, 'rv2caught', { unit: r, dmg: a.rv2caughtDmg, act: a });
    }
    return out;
  };
  fightResolve.rv2 = true;
}

// ---------------------------------------------------------------- his mind, duel 2
// Lightning Cross first (so the player feels how much faster the rest is). Above half: the old moves and Comet Tail,
// Kingfisher, Thunder Road and Your Move. At half: Starfall Waltz (serious from here), then the ember, the lies,
// Birdcage and Twin Suns. At 20%: Heaven's Applause, once. Never the same move twice running.
function rv2Ai(F, u) {
  const m = u.mem, R = m.rv2, k = u.hp / u.hpMax;
  const done = (id, call) => { m.prev = id; R.call = call || { id, text: R.serious ? RV2_SHORT[id] || MOVES[id].call : MOVES[id].call, banner: R.serious && id !== 'rv2Applause' ? false : undefined }; return id; };
  if (m.counter) { m.counter = false; return done('rvCounter'); }
  m.turns = (m.turns || 0) + 1;
  if (m.turns === 1) return done('rvFlash');
  if (k <= 0.5 && !R.serious) { R.serious = true; m.serious = true; return done('rvUlt', { id: 'rvUlt', text: RV2_SHORT.rvUlt, say: undefined, banner: false }); }
  if (k <= 0.2 && R.serious && !R.applause) { R.applause = true; return done('rv2Applause', { id: 'rv2Applause', text: MOVES.rv2Applause.call, banner: true }); }
  const old = ['rvFlash', 'rvWave', 'rvLeap', 'rvFeint', 'rvKiss', 'rvLine', 'rvStar', 'rvSun'];
  const lit = R.ember.on && !u.broken;
  const list = !R.serious ? old.concat(['rv2Comet', 'rv2King', 'rv2Road', 'rv2Yours', 'rv2Comet', 'rv2King', 'rv2Road', 'rv2Yours'])
    : old.concat(['rv2Comet', 'rv2King', 'rv2Road', 'rv2Yours', 'rv2Cage', 'rv2Cage']).concat(lit ? ['rv2Twin', 'rv2Twin', 'rv2Twin'] : []);
  // the first lie: a duel 1 move called as another duel 1 move (Lightning Cross called as Skylark, the party's line)
  if (R.serious && R.ember.on && !R.lies) {
    const id = m.prev === 'rvFlash' ? 'rvLeap' : 'rvFlash', as = id === 'rvFlash' ? 'rvLeap' : 'rvFlash';
    R.lies = 1;
    return done(id, { id, text: RV2_SHORT[as], lie: as, first: true, banner: false });
  }
  let id = list[Math.floor(F.rng() * list.length)];
  for (let j = 1; id === m.prev && j < list.length; j++) id = list[(list.indexOf(id) + j) % list.length];
  if (R.serious && R.lies && F.rng() < RV2.lieK) {
    const others = Object.keys(RV2_SHORT).filter(q => q !== id && RV2_NAME[q] && q !== 'rv2Twin');
    const as = others[Math.floor(F.rng() * others.length)];
    R.lies++;
    return done(id, { id, text: RV2_SHORT[as], lie: as, banner: false });
  }
  return done(id);
}
if (KITS.rival && !KITS.rival.ai.rv2) {
  const ai1 = KITS.rival.ai;
  KITS.rival.ai = function (F, u) { return rv2Of(u) ? rv2Ai(F, u) : ai1(F, u); };
  KITS.rival.ai.rv2 = true;
  for (const id of ['rvStar', 'rvSun', 'rv2Comet', 'rv2King', 'rv2Road', 'rv2Yours', 'rv2Cage', 'rvEmber', 'rv2Twin', 'rv2Applause']) if (!KITS.rival.moves.includes(id)) KITS.rival.moves.push(id);
}

// the test fight: the hero alone against duel 2 (tools/film.html fight=rival2)
FIGHTS.rival2 = { name: 'The Rival, round two', area: 2, rv2: true, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rival', x: 452, y: FIGHT_Y }] };
// (films) the same with his ember already lit: fight=rival2lit
FIGHTS.rival2lit = Object.assign({}, FIGHTS.rival2, { emberOn: true });
FIGHTS.rival2late = Object.assign({}, FIGHTS.rival2lit, { emberNext: 60 });          // (lit, its own turn held off: to film Twin Suns)
