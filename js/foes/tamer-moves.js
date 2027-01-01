'use strict';
// THE BROOD TAMER AND HER DRAKE (area 2 act 3's elite, plan 25 section 2.3; stand-in names), look B "the Bone Hood and the
// Hound" (the user's pick, 2026-12-12, docs/look/foes/tamer-looks.png): their moves, kits, the command, their minds and
// test fights (data and engine only: tools/check.js loads this file in Node). Drawn in js/foes/drake.js and tamer.js,
// effects and sounds in tamer-fx.js.
//
// She wears a dragon's skull and leads a half-grown one on a chain. He is the danger; she is the one who tells him what to do.
//
// THEIR RULE, THE COMMAND. While the chain holds he moves only when she tells him to, and she tells him out loud, at the very
// start of his move and before his body stirs. The number of cracks is the move:
//    1 crack          Snap             2 cracks   Furnace Breath       3 cracks   Tail Hammer
//    a long whistle   Wing Slam        the whip spun into a ring of fire   Hoop
// If she can't (Stunned, Asleep, Frozen, Silenced, Broken) he only growls: his turn is gone.
// When either of them is down to half health, or falls, THE CHAIN SNAPS. Nobody tells him anything then: no cracks, only his
// body to read; he goes for whoever is Kindled; and the broken chain is a weapon. She has no one to hide behind.
//
//   hers   tmLash   Lash           the bone whip thrown out over him, overhand (1.00) and back (1.34)
//          tmFire   Fire Whip      the whip drawn through his open mouth; a rope of fire, one cut for each of them (1.60, 2.05, 2.50)
//          tmGoad   Goad Hook      (chained) the goad's hook round someone's neck, a tug toward him (1.40): Hooked
//          tmTreat  Ember Treat    (chained) an ember tossed to him: he heals and is Stoked (js/foes/brazier-moves.js). No blow
//          tmDance  Whip Dance     (loose) spinning at one of them: 1.00, 1.25, 1.50, 1.90, 2.30
//   his    dkSnap   Snap           a lunge to the end of the chain, hauled back by it (1.40)
//          dkBreath Furnace Breath one long stream, four pulses (1.80, 2.10, 2.40, 2.70); the last leaves a burning place
//          dkHammer Tail Hammer    runs in, turns right round, the tail comes down (2.40); the ground's ring reaches the
//                                  others after (2.85, 3.30)
//          dkSlam   Wing Slam      reared up, the wings beaten down three times at the row (1.90, 2.35, 2.80)
//          dkHoop   Hoop           through the ring she holds, and down on one of them (2.30)
//          dkBurn   Burn It All    (signature: his second order, then every fifth) she rides him down the row: her crack on
//                                  each, his fire 0.35 after it; then up, and down on one of them in slow motion
//          dkGrowl  Growl          nobody told him to: nothing
//          dkRampage Rampage       (loose) through the row, horns first (1.60, 2.05, 2.50)
//          dkSpit   Molten Spit    (loose) slag, lobbed (2.00); a burning place
//          dkThrash Thrash         (loose) the broken chain swung from his neck (1.30, 1.70, 2.10)
//   both   dkFinale Grand Finale   (loose, once, when either is badly hurt) their last act: she catches the broken chain and
//                                  he swings her round the party, the burning whip out behind her, quicker every time round
//                                  (2.30, 3.20, 3.90); then up into the sky, his fire caught on her whip, and it comes down as
//                                  a dragon, through each of them in turn (6.70, then every 0.65); it stands up out of the
//                                  ground, draws in all the fire there is, and comes down on the whole party at once: one press
//                                  guards everyone (1.85 after the last of those)

const TM_CRACK = [0.3, 0.58, 0.86];          // when she cracks the whip, from his move's start
const TM_MARK = 1.25;                      // what his next move does to someone Hooked
const TM_TREAT = 0.06;                     // what an ember heals him, a share of his max health
const TM_FIRE_GAP = 0.35, TM_STEP = 0.9, TM_FIRST = 2.3, TM_FALL = 2.2;          // Burn It All: crack to fire, one to the next, the first crack, the last fire to the landing
// Grand Finale, seconds from its start: she has the chain, he runs, she swings, the three times round, he throws her, she hangs
// there, his fire reaches her and stops, she brings it down, the first of them, from one to the next
const FN = { grab: 0.72, go: 0.95, swing: 1.4, laps: [2.3, 3.2, 3.9], rel: 4.22, top: 4.95, fire: [5.0, 5.75], down: 6.2, dive: 6.7, step: 0.65, crash: 1.85 };
const FN_CRASH = [0.6, 0.42, 0.34];        // how hard the crash hits each of them, with one, two or three standing
const FN_AT = 0.45;                        // either of them at this share of their health, or his third turn off the chain
const FN_STAND = 0.3;                     // nearly beaten: neither Broken nor a Stun stops it
const tmIs = u => !!u && u.kind === 'tamer', dkIs = u => !!u && u.kind === 'drake';
const tmOf = F => F.units.find(tmIs) || null, dkOf = F => F.units.find(dkIs) || null;
const tmUp = u => !!u && !u.down;
const tmChained = F => !F.tmFree && tmUp(tmOf(F)) && tmUp(dkOf(F));
const tmMute = T => !tmUp(T) || T.broken || fxHelpless(T) || fxHas(T, 'silence');          // she can't give the order

const tmBlow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  // ================================================================ hers
  tmLash: {
    name: 'Lash', who: 'tamer', ranged: true, delay: 1.0,
    lead: [[0.4, 'laBack', 0.4, 'out'], [0.66, 'laWind', 0.24]],
    blows: [
      tmBlow(1.00, [[-0.22, 'laThrow', 0.12, 'in'], [0, 'laOut', 0.2, 'out']], { wt: 3, str: 0.4, lash: 1 }),
      tmBlow(1.34, [[-0.18, 'laTurn', 0.12], [-0.06, 'laThrow2', 0.1, 'in'], [0, 'laOut2', 0.06, 'out']], { wt: 3, str: 0.4, lash: 2 }),
    ],
    tail: [[0.45, 'laReel', 0.3], [0.95, 'idle', 0.45, 'out']], end: 1.05,
  },
  tmFire: {
    name: 'Fire Whip', who: 'tamer', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, el: 'fire', plan: (F, a) => tmRowPlan(F, a),
    lead: [[0.3, 'fwSwing', 0.3, 'out'], [0.52, 'fwFeed', 0.18, 'in'], [0.85, 'fwPull', 0.3], [1.12, 'fwLit', 0.22, 'in'], [1.32, 'fwHigh', 0.18, 'out']],
    blows: [1.6, 2.05, 2.5].map((at, i) => tmBlow(at, [[-0.15, i % 2 ? 'laThrow2' : 'laThrow', 0.11, 'in'], [0, i % 2 ? 'laOut2' : 'laOut', 0.13, 'out'], [0.24, i % 2 ? 'fwHigh' : 'fwLow', 0.2]],
      { wt: 4, mag: 0.45, el: 'fire', fireLash: i + 1, inflict: { id: 'burn', n: 1 } })),
    tail: [[0.5, 'laReel', 0.3], [1.0, 'idle', 0.45, 'out']], end: 1.1,
  },
  tmGoad: {
    name: 'Goad Hook', who: 'tamer', reach: 46, delay: 0.9, mark: true,
    lead: [[0.3, 'gdDraw', 0.3, 'out'], [0.62, 'gdGo1', 0.3], [0.9, 'gdGo2', 0.28], [1.12, 'gdOver', 0.2, 'out']],
    blows: [tmBlow(1.40, [[-0.14, 'gdOver2', 0.12], [0, 'gdHook', 0.13, 'in'], [0.18, 'gdTug', 0.16], [0.42, 'gdTugF', 0.22, 'out']], { wt: 3, str: 0.3, goad: true, body: true })],
    tail: [[0.74, 'gdPoint', 0.32, 'out'], [0.95, 'gdPoint', 0.2], [1.5, 'gdHome', 0.5], [1.95, 'idle', 0.4, 'out']], end: 2.0,
  },
  tmTreat: {
    name: 'Ember Treat', who: 'tamer', ranged: true, delay: 0.8, blows: [], feed: true, heal: TM_TREAT,
    lead: [[0.3, 'trReach', 0.3, 'out'], [0.62, 'trShow', 0.28], [0.85, 'trShow', 0.1], [0.97, 'trToss', 0.1, 'in'], [1.15, 'trTossF', 0.18, 'out'], [1.65, 'trPat', 0.35], [2.1, 'idle', 0.4, 'out']],
    tail: [], end: 2.15,
  },
  tmDance: {
    name: 'Whip Dance', who: 'tamer', reach: 78, delay: 1.1,
    lead: [[0.3, 'dnIn', 0.3], [0.55, 'dnTurn', 0.24], [0.8, 'dnOpen', 0.24, 'out']],
    blows: [
      tmBlow(1.00, [[-0.08, 'dnCut1', 0.1, 'in'], [0, 'dnCut1F', 0.08, 'out']], { wt: 2, str: 0.24, dance: 1 }),
      tmBlow(1.25, [[-0.08, 'dnCut2', 0.14, 'in'], [0, 'dnCut2F', 0.08, 'out']], { wt: 2, str: 0.24, dance: 2 }),
      tmBlow(1.50, [[-0.08, 'dnCut1', 0.14, 'in'], [0, 'dnCut1F', 0.08, 'out']], { wt: 2, str: 0.24, dance: 3 }),
      tmBlow(1.90, [[-0.2, 'dnTurn', 0.2], [-0.06, 'dnCut2', 0.14, 'in'], [0, 'dnCut2F', 0.08, 'out']], { wt: 4, str: 0.45, dance: 4 }),
      tmBlow(2.30, [[-0.29, 'dnDip', 0.11], [-0.12, 'dnLeap', 0.17, 'out'], [0, 'dnDrop', 0.12, 'in'], [0.12, 'dnLand', 0.1, 'out']], { wt: 5, str: 0.45, dance: 5 }),
    ],
    tail: [[0.45, 'dnBow', 0.3], [0.8, 'dnBow', 0.1], [1.3, 'dnHome', 0.45], [1.7, 'idle', 0.38, 'out']], end: 1.75,
  },

  // ================================================================ his, on her order
  dkSnap: {
    name: 'Snap', who: 'drake', reach: 62, delay: 1.0, order: 1,
    lead: [[0.4, 'hark', 0.2], [0.86, 'snCoil', 0.4], [1.12, 'snRun', 0.24, 'in']],
    blows: [tmBlow(1.40, [[-0.12, 'snOpen', 0.16], [0, 'snBite', 0.1, 'in'], [0.16, 'snBiteF', 0.14, 'out']], { wt: 6, str: 0.65, snap: true, body: true })],
    tail: [[0.4, 'snHaul', 0.24], [0.88, 'snDrag', 0.46, 'out'], [1.35, 'idle', 0.45, 'out']], end: 1.4,
  },
  dkBreath: {
    name: 'Furnace Breath', who: 'drake', ranged: true, delay: 1.2, el: 'fire', order: 2,
    lead: [[0.7, 'hark', 0.2], [1.12, 'fbDraw', 0.4, 'out'], [1.5, 'fbFull', 0.34]],
    blows: [0, 1, 2, 3].map(i => tmBlow(1.8 + 0.3 * i, (i ? [] : [[-0.14, 'fbOut', 0.14, 'in']]).concat([[0, i % 2 ? 'fbOutB' : 'fbOutA', i ? 0.28 : 0.1]]).concat(i === 3 ? [[0.2, 'fbOut', 0.18]] : []),
      Object.assign({ wt: 3, str: 0.3, el: 'fire', jet: i + 1 }, i === 3 ? { wt: 5, inflict: { id: 'burn', n: 2 }, place: true } : {}))),
    tail: [[0.55, 'fbSmoke', 0.3], [1.1, 'fbSmoke', 0.1], [1.6, 'idle', 0.45, 'out']], end: 1.65,
  },
  dkHammer: {
    name: 'Tail Hammer', who: 'drake', reach: 88, noPlant: true, delay: 1.4, order: 3, plan: (F, a) => dkRingPlan(F, a),
    lead: [[0.98, 'hark', 0.2], [1.35, 'hmRun', 0.36], [1.62, 'hmTurn', 0.28], [1.95, 'hmUp', 0.32, 'out']],
    blows: [
      tmBlow(2.40, [[-0.22, 'hmTop', 0.2, 'out'], [-0.07, 'hmHit', 0.14, 'in'], [0, 'hmHit', 0.06], [0.14, 'hmHitF', 0.12, 'out']], { wt: 12, str: 1.0, big: true, hammer: true }),
      tmBlow(2.85, [[0, 'hmHitF', 0.1]], { wt: 3, str: 0.3, ring: 1 }),
      tmBlow(3.30, [[0, 'hmHitF', 0.1]], { wt: 3, str: 0.3, ring: 2 }),
    ],
    tail: [[0.55, 'hmLift', 0.35], [1.1, 'hmBack', 0.45], [1.6, 'idle', 0.45, 'out']], end: 1.65,
  },
  dkSlam: {
    name: 'Wing Slam', who: 'drake', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, order: 'whistle', plan: (F, a) => tmRowPlan(F, a),
    lead: [[0.75, 'hark', 0.2], [1.15, 'wsCrouch', 0.36], [1.55, 'wsRear', 0.34, 'out']],
    blows: [1.9, 2.35, 2.8].map((at, i) => tmBlow(at, [[-0.12, 'wsDown', 0.12, 'in'], [0, 'wsDownF', 0.1, 'out'], [0.2, 'wsRear', 0.16, 'out']], { wt: 4, str: 0.45, gust: i + 1, inflict: { id: 'slow', n: 1 } })),
    tail: [[0.42, 'wsLand', 0.16, 'in'], [0.6, 'wsLandF', 0.16, 'out'], [1.15, 'idle', 0.5, 'out']], end: 1.2,
  },
  dkHoop: {
    name: 'Hoop', who: 'drake', reach: 50, delay: 1.5, el: 'fire', order: 'hoop',
    lead: [[0.5, 'hark', 0.2], [1.1, 'hpCoil', 0.5], [1.5, 'hpCoil2', 0.3], [1.74, 'hpRun', 0.24, 'in'], [1.9, 'hpUp', 0.16, 'out'], [2.08, 'hpOver', 0.18]],
    blows: [tmBlow(2.30, [[-0.06, 'hpDown', 0.16], [0, 'hpLand', 0.06, 'in'], [0.2, 'hpLandF', 0.18, 'out']], { wt: 11, str: 1.1, el: 'fire', big: true, hoop: true, body: true, inflict: { id: 'burn', n: 1 } })],
    tail: [[0.6, 'hpBack', 0.35], [1.15, 'hpBack2', 0.5], [1.65, 'idle', 0.45, 'out']], end: 1.7,
  },
  // ---- Burn It All: she is on his back. Its blows are laid out by dkBurnPlan (one crack and one fire for each of them, and
  // the landing)
  dkBurn: {
    name: 'Burn It All', who: 'drake', reach: 76, walks: true, delay: 1.8, el: 'fire', order: 'ride', signature: true, plan: (F, a) => dkBurnPlan(F, a),
    lead: [[0.45, 'hark', 0.2], [0.8, 'buLow', 0.34], [1.12, 'buTake', 0.12, 'in'], [1.35, 'buRear', 0.22, 'out'], [1.65, 'buRear', 0.1], [1.85, 'buGo1', 0.2], [2.02, 'buGo2', 0.17], [2.18, 'buGo1', 0.16]],
    blows: [].concat(...[0, 1, 2].map(i => [
      tmBlow(TM_FIRST + TM_STEP * i, [[0, 'buGo3', 0.12], [0.19, 'buDraw', 0.17]], { wt: 3, str: 0.22, riderLash: i + 1, slot: i }),
      tmBlow(TM_FIRST + TM_STEP * i + TM_FIRE_GAP, [[-0.08, 'buFire', 0.11, 'out'], [0, 'buFire', 0.06], [0.16, 'buFireB', 0.16], [0.32, i % 2 ? 'buGo1' : 'buGo2', 0.15]], { wt: 4, str: 0.26, el: 'fire', riderFire: i + 1, slot: i }),
    ])).concat([
      tmBlow(TM_FIRST + TM_STEP * 2 + TM_FIRE_GAP + TM_FALL, [[-1.75, 'buSquat', 0.28], [-1.5, 'buLeap', 0.2, 'out'], [-1.1, 'buGone', 0.4, 'out'], [-0.55, 'buHang', 0.5], [-0.1, 'buDive', 0.4], [0, 'buLand', 0.1, 'in'], [0.3, 'buLandF', 0.25, 'out']],
        { wt: 14, str: 1.0, el: 'fire', big: true, body: true, riderLand: true, inflict: { id: 'burn', n: 2 } })]),
    tail: [[0.75, 'buLandF', 0.1], [1.2, 'buShake', 0.35], [1.75, 'buHome', 0.55], [2.2, 'idle', 0.45, 'out']], end: 2.25,
  },
  // ---- Grand Finale: hers as much as his. Who each blow is for, and how many there are, is laid out by dkFinalePlan
  dkFinale: {
    name: 'Grand Finale', who: 'drake', reach: 84, planted: true, spread: 'row', mix: true, delay: 1.9, el: 'fire', loose: true, signature: true, plan: (F, a) => dkFinalePlan(F, a),
    lead: [[0.4, 'fnLow', 0.36], [0.72, 'fnLow', 0.1], [0.92, 'fnTug', 0.18, 'in'], [1.12, 'fnGo', 0.18, 'in'], [1.36, 'fnGo2', 0.2], [1.56, 'fnSkid', 0.18, 'out'], [1.9, 'fnSpin', 0.32]],
    blows: FN.laps.map((at, i) => tmBlow(at, [[0, i % 2 ? 'fnSpinB' : 'fnSpin', 0.4]], { wt: 4 + i, str: 0.26 + 0.04 * i, el: 'fire', wheel: i + 1 })).concat([0, 1, 2].map(i =>
      tmBlow(FN.dive + FN.step * i, i ? [[-0.18, 'fnWatch', 0.2], [0, 'fnWatchB', 0.16]] : [[-2.36, 'fnFling', 0.14, 'in'], [-2.1, 'fnFlingF', 0.22, 'out'], [-1.84, 'fnDraw', 0.24], [-1.68, 'fnUp', 0.13, 'in'], [-1.3, 'fnUpB', 0.3], [-0.98, 'fnUp', 0.28], [-0.72, 'fnUpF', 0.2, 'out'], [-0.42, 'fnDown', 0.26, 'in'], [-0.2, 'fnWatch', 0.2, 'out'], [0, 'fnWatchB', 0.16]],
        { wt: 7, mag: 0.24, el: 'fire', wyrm: i + 1, inflict: { id: 'burn', n: 1 } }))).concat([0, 1, 2].map(i =>          // (and the last of it, on all of them at the same moment)
      tmBlow(FN.dive + FN.step * 2 + FN.crash + 0.001 * i, i ? [[0, 'fnRoar', 0.1]] : [[-1.36, 'fnWatch', 0.3], [-1.05, 'fnDraw', 0.3], [-0.3, 'fnDraw', 0.1], [0, 'fnRoar', 0.22, 'in']], { wt: 14, mag: 0.34, el: 'fire', crash: i + 1, big: true, last: true, inflict: { id: 'burn', n: 2 } }))),
    tail: [[0.14, 'fnRoar', 0.1], [0.9, 'fnRoar', 0.1], [1.35, 'fnProud', 0.4], [1.9, 'fnProud', 0.1], [2.5, 'fnHome', 0.5], [2.95, 'idle', 0.42, 'out']], end: 3.0,
  },
  dkGrowl: {
    name: 'Growl', who: 'drake', ranged: true, delay: 1.0, blows: [], growl: true,
    lead: [[0.4, 'grLook', 0.4, 'out'], [0.8, 'grSnarl', 0.3], [1.2, 'grSnarl2', 0.3], [1.65, 'idle', 0.45, 'out']],
    tail: [], end: 1.7,
  },

  // ================================================================ his, loose
  dkRampage: {
    name: 'Rampage', who: 'drake', reach: 60, walks: true, spread: 'row', delay: 1.2, loose: true, plan: (F, a) => tmRowPlan(F, a),
    lead: [[0.45, 'rpPaw', 0.4], [0.7, 'rpPaw2', 0.18], [0.95, 'rpPaw', 0.2], [1.2, 'rpGo', 0.24, 'in'], [1.36, 'rpGo2', 0.16]],
    blows: [1.6, 2.05, 2.5].map((at, i) => tmBlow(at, [[-0.1, i % 2 ? 'rpCockB' : 'rpCockA', 0.13], [0, i % 2 ? 'rpHitB' : 'rpHitA', 0.1, 'in'], [0.2, 'rpGo2', 0.2]], { wt: 6, str: 0.5, horn: i + 1, body: true })),
    tail: [[0.4, 'rpSkid', 0.22, 'out'], [1.0, 'rpHome', 0.55], [1.45, 'idle', 0.42, 'out']], end: 1.5,
  },
  dkSpit: {
    name: 'Molten Spit', who: 'drake', ranged: true, delay: 1.1, el: 'fire', loose: true,
    lead: [[0.4, 'spHack', 0.36], [0.62, 'spHack2', 0.2], [0.82, 'spHack', 0.18], [1.2, 'spFull', 0.34, 'out']],
    blows: [tmBlow(2.00, [[-0.58, 'spOut', 0.15, 'in'], [-0.36, 'spOutF', 0.2, 'out'], [0, 'spWatch', 0.3]], { wt: 8, str: 0.7, el: 'fire', spit: true, place: true, inflict: { id: 'burn', n: 2 } })],
    tail: [[0.4, 'spWipe', 0.3], [0.95, 'idle', 0.45, 'out']], end: 1.0,
  },
  dkThrash: {
    name: 'Thrash', who: 'drake', reach: 74, delay: 1.1, loose: true,
    lead: [[0.4, 'thShake', 0.3], [0.72, 'thGo', 0.3], [1.02, 'thWindA', 0.26, 'out']],
    blows: [
      tmBlow(1.30, [[0, 'thHitA', 0.16, 'in'], [0.23, 'thWindB', 0.21]], { wt: 4, str: 0.4, flail: 1 }),
      tmBlow(1.70, [[0, 'thHitB', 0.16, 'in'], [0.23, 'thWindC', 0.21]], { wt: 4, str: 0.4, flail: 2 }),
      tmBlow(2.10, [[0, 'thHitC', 0.16, 'in'], [0.2, 'thHitCF', 0.18, 'out']], { wt: 6, str: 0.4, flail: 3 }),
    ],
    tail: [[0.55, 'thBack', 0.34], [1.05, 'thHome', 0.45], [1.45, 'idle', 0.38, 'out']], end: 1.5,
  },
});
// (the test fights call an order's move by name too)
const DK_ORDERS = ['dkSnap', 'dkBreath', 'dkHammer', 'dkSlam', 'dkHoop'];

// one for each of them standing, two at least; the first at the one it picked
function tmRowPlan(F, a) {
  a.blows = a.blows.slice(0, Math.max(2, Math.min(3, F.living('hero').length)));
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}
// Tail Hammer: the ring off the ground reaches the two beside him who was hit, the nearer first
function dkRingPlan(F, a) {
  const T = a.target, R = F.living('hero').filter(h => h !== T && !h.off).sort((p, q) => Math.hypot(p.x - T.x, (p.y - T.y) * 2) - Math.hypot(q.x - T.x, (q.y - T.y) * 2) || p.id - q.id);
  a.blows = a.blows.slice(0, 1 + Math.min(2, R.length));
  a.blows.forEach((b, i) => { b.i = i; b.tgt = i ? R[i - 1] : T; });
}
// Burn It All: down the row, nearest first, a crack and a fire for each; then the landing, on whoever has the most health
function dkBurnPlan(F, a) {
  const R = foeRow(F, F.living('hero'), a), n = Math.max(1, R.length), land = a.blows[a.blows.length - 1];
  const run = a.blows.filter(b => b.def.slot != null && b.def.slot < n);
  for (const b of run) b.tgt = R[b.def.slot];
  land.L = run[run.length - 1].L + TM_FALL;
  land.tgt = R.slice().sort((p, q) => q.hp - p.hp || p.id - q.id)[0] || R[0];
  a.blows = run.concat([land]);
  a.blows.forEach((b, i) => { b.i = i; });
  a.target = a.blows[0].tgt;
}

// Grand Finale: three times round, one of them each time, in the order the engine drew; then the dragon of fire through each one
// standing (two times at least) the other way about, the last of it the heaviest
function dkFinalePlan(F, a) {
  const R = [...new Set(a.blows.slice(0, 3).map(b => b.tgt))], laps = a.blows.slice(0, 3), n = Math.max(2, R.length), W = a.blows.slice(3, 3 + n), C = a.blows.slice(6, 6 + R.length);
  W.forEach((b, i) => { b.tgt = R[(R.length * 2 - 1 - i) % R.length]; });
  const G = W[n - 1]; G.L += 0.1; C.forEach((b, i) => { b.tgt = R[i]; b.L = G.L + FN.crash; b.open = G.L + 0.4; b.def = Object.assign({}, b.def, { mag: FN_CRASH[R.length - 1] }); });
  a.blows = laps.concat(W, C); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt;
}

// The crash lands on everyone still standing, once each, and the one press is for all of them: the first of its blows takes
// the press, the rest are given what it came to. (Asleep, frozen or stunned, a fighter guards nothing, as ever.)
function dkCrashNext(F, a, b) {
  const nb = a.blows[a.bi]; if (a.done || !nb || !nb.def.crash) return;
  if (!b.def.crash) {
    const L = F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)); if (!L.length) return;
    a.blows.length = Math.min(a.blows.length, a.bi + L.length); for (let i = a.bi; i < a.blows.length; i++) a.blows[i].tgt = L[i - a.bi];
  } else if (!nb.grade) { const no = fxHelpless(nb.tgt); nb.pressT = no ? null : b.pressT; nb.d = b.d; nb.key = no ? null : b.key; nb.grade = no ? 'miss' : b.grade; }
  a.target = nb.tgt;
}

// ---------------------------------------------------------------- their minds
// Him, chained: her order, never the same three times running; Burn It All on his second order, then every fifth. She can't
// give one: he growls. Loose: his own three, never the same twice running.
const tmPick = (F, ids) => ids[Math.floor(F.rng() * ids.length)];
function dkAi(F, u) {
  const m = u.mem, T = tmOf(F);
  if (tmChained(F)) {
    if (tmMute(T)) return 'dkGrowl';
    m.orders = (m.orders || 0) + 1;
    if (m.orders === 2 || (m.orders > 2 && (m.orders - 2) % 5 === 0)) { m.last = ['dkBurn']; return 'dkBurn'; }
    const L = m.last || (m.last = []), n = L.length, same = n > 1 && L[n - 1] === L[n - 2] ? L[n - 1] : null, id = m.orders === 1 ? 'dkSnap' : tmPick(F, DK_ORDERS.filter(q => q !== same));
    L.push(id); return id;
  }
  m.loose = (m.loose || 0) + 1;
  if (!F.tmFinale && tmAble(T) && (m.loose >= 3 || Math.min(u.hp / u.hpMax, T.hp / T.hpMax) <= FN_AT)) { F.tmFinale = true; m.prev = 'dkFinale'; return 'dkFinale'; }
  const id = tmPick(F, ['dkRampage', 'dkSpit', 'dkThrash'].filter(q => q !== m.prev));
  m.prev = id; return id;
}
// Her: chained, the four, never the same twice running: the treat when he hasn't had one, and oftener the worse he's hurt.
// Loose: the whip is all she has.
function tmAi(F, u) {
  const m = u.mem, D = dkOf(F), done = id => { m.prev = id; return id; };
  if (tmChained(F)) {
    const treat = !D.stoked && m.prev !== 'tmTreat' && F.rng() < 0.2 + 0.5 * (1 - D.hp / D.hpMax);
    if (treat) return done('tmTreat');
    return done(tmPick(F, ['tmLash', 'tmFire', 'tmGoad'].filter(q => q !== m.prev && !(q === 'tmGoad' && F.living('hero').some(h => h.tmMark)))));
  }
  return done(m.prev === 'tmDance' ? 'tmLash' : F.rng() < 0.6 ? 'tmDance' : m.prev === 'tmLash' ? 'tmDance' : 'tmLash');
}

KITS.drake = { name: 'The Drake', art: 'drake', elite: true, hp: 5200, stats: { str: 64, mag: 60, def: 26, res: 16, spd: 20 }, stagger: 50, weak: ['frost', 'water'], resist: ['fire'],
  moves: ['dkSnap', 'dkBreath', 'dkHammer', 'dkSlam', 'dkHoop', 'dkBurn', 'dkGrowl', 'dkRampage', 'dkSpit', 'dkThrash', 'dkFinale'], ai: dkAi };
KITS.tamer = { name: 'The Brood Tamer', art: 'tamer', elite: true, hp: 2800, stats: { str: 46, mag: 60, def: 14, res: 18, spd: 24, eva: 8 }, stagger: 30, weak: ['frost'],
  moves: ['tmLash', 'tmFire', 'tmGoad', 'tmTreat', 'tmDance'], ai: tmAi };
// (act 3's numbers, plan 25: the pair's fight is set outright, an act's foeScale leaves elites alone)
KITS.drake.hp = 7200; Object.assign(KITS.drake.stats, { str: 84, mag: 90 });          // (tools/area2bal.js, 2026-12-12: 9/20 at 40%, 18/20 at 60%, 20/20 at 80%)
KITS.tamer.hp = 4000; Object.assign(KITS.tamer.stats, { str: 60, mag: 80 });

FIGHTS.tamer = { name: 'The Brood Tamer and her drake', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'drake', x: 424, y: FIGHT_Y + 10 }, { kind: 'tamer', x: 544, y: FIGHT_Y - 12 }] };
FIGHTS.tamerLoose = Object.assign({}, FIGHTS.tamer, { name: 'The Brood Tamer, the chain broken', tmLoose: true });
if (typeof withParty === 'function') for (const k of ['tamer', 'tamerLoose']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.drake = ELITE_KIND.tamer = true;

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
const tmAble = u => tmUp(u) && !u.broken && !fxHelpless(u);
function tmLast(F) {
  if (!F.tmFree || F.tmFinale || (F.tmHaste || 0) >= 3) return; const D = dkOf(F), T = tmOf(F);
  // (the last stand: nearly beaten, they shake off whatever holds them, once)
  if (tmUp(D) && tmUp(T) && !F.tmStand && Math.min(D.hp / D.hpMax, T.hp / T.hpMax) <= FN_STAND) {
    F.tmStand = true;
    for (const u of [D, T]) { const was = u.broken; u.broken = false; if (was) { u.stag = 0; fightEmit(F, 'recover', { unit: u }); } for (const id of FX_BUSY) if (u.fx && u.fx[id]) { delete u.fx[id]; fightEmit(F, 'fxEnd', { unit: u, id, how: 'over' }); } }
  }
  if (!tmAble(D) || !tmAble(T) || Math.min(D.hp / D.hpMax, T.hp / T.hpMax) > FN_AT) return;
  if (D.next > F.now + 0.01) { F.tmHaste = (F.tmHaste || 0) + 1; D.next = F.now + 0.001; }          // (again if he or she is stopped before he gets to it, three times at most)
}
function tmBreak(F, why, quiet) {
  if (F.tmFree) return;
  const T = tmOf(F), D = dkOf(F); if (!T || !D) return;
  F.tmFree = true; F.tmFreeT = F.t;
  if (!D.down) D.stance = 'loose';
  if (!T.down) T.stance = 'loose';
  for (const h of F.units.concat(F.bench || [])) h.tmMark = 0;
  if (!quiet) fightEmit(F, 'tmBreak', { unit: D.down ? T : D, by: T, why });
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o);
    if (def && def.tmLoose) { const T = tmOf(F), D = dkOf(F); T.hp = Math.round(T.hpMax * 0.49); tmBreak(F, 'test', true); F.tmFreeT = -9; }
    return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    // he goes for the one she Hooked (unless someone is Kindled: js/burnplace.js)
    if (dkIs(actor)) {
      const mk = F.living('hero').find(h => h.tmMark && !h.off && !h.veiled);
      if (mk && MOVES[moveId].blows.length && !F.living('hero').some(h => h.kindled)) target = mk;
    }
    const r = fs0(F, actor, moveId, target), a = F.act; if (!dkIs(actor)) tmLast(F);          // (or as soon as both are able to)
    if (!a || a.actor !== actor) return r;
    if (dkIs(actor) && a.blows.length) {
      for (const b of a.blows) { const q = b.tgt || a.target; if (q && q.tmMark) { b.def = Object.assign({}, b.def, { str: (b.def.str || 0) * TM_MARK, marked: true }); a.tmMarked = q; } }
      if (a.tmMarked) { for (const h of F.units) h.tmMark = 0; fightEmit(F, 'tmMark', { unit: a.tmMarked, spent: true }); }
    }
    return r;
  };
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    const r = fh0(F, u, dmg);
    if ((tmIs(u) || dkIs(u)) && !F.tmFree && (u.down || u.hp <= u.hpMax / 2)) tmBreak(F, u.down ? 'fall' : 'half');
    // (their last act is not left to chance: the moment either is badly hurt, his is the next turn)
    if (tmIs(u) || dkIs(u)) tmLast(F);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), t = b.tgt || a.target; if (a.move === MOVES.dkFinale) dkCrashNext(F, a, b);
    if (b.def.goad && t && !t.down && !a.actor.down && b.grade !== 'clean' && b.grade !== 'good' && !b.sidestep && tmChained(F)) { t.tmMark = 1; fightEmit(F, 'tmMark', { unit: t }); }
    return r;
  };
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks tmAuto)
// While the chain holds she is the weaker body and half the trouble: her first, until it snaps; and a Stun or a Silence on
// her costs him his turn. Once it has snapped, finish her if she's nearly down, else him.
function tmAuto(F, u, id, m, t) {
  if (!t || t.down || m.ally || (!tmIs(t) && !dkIs(t))) return 0;
  if (tmChained(F)) {
    let v = tmIs(t) ? 140 : 0;
    const stops = (m.blows || []).some(b => b.inflict && ['stun', 'sleep', 'frozen', 'silence'].includes(b.inflict.id)) || (m.inflict && ['stun', 'sleep', 'frozen', 'silence'].includes(m.inflict.id));
    if (tmIs(t) && stops && !tmMute(t)) v += 220;
    return v;
  }
  return tmIs(t) ? 60 + 160 * (1 - t.hp / t.hpMax) : 0;
}

// ---------------------------------------------------------------- their icons and words (main.js unitStatuses asks tmStatuses)
function tmStatuses(F, u, add) {
  if (u.down) return;
  if (tmIs(u) || dkIs(u)) add(F.tmFree ? 'tmLoose' : 'tmChain');
  if (u.tmMark) add('tmMark');
}
if (typeof GLOSSARY !== 'undefined') {
  const tm = [
    { id: 'tmChain', name: 'On the Chain', icon: 'tmChain', short: "The drake only attacks on the Brood Tamer's order. With no order, he loses his turn.",
      full: "While the chain holds, the drake only attacks on the Brood Tamer's order. The sound of the order shows which attack comes next. One crack of the whip: Snap. Two: Furnace Breath. Three: Tail Hammer. A long whistle: Wing Slam. Stun, Freeze, Silence or Break her and he loses his turn. The chain snaps when either of them is down to half HP." },
    { id: 'tmLoose', name: 'Off the Chain', icon: 'tmLoose', short: 'The chain has snapped. The drake attacks on his own, without warning.',
      full: 'The chain has snapped. Nobody gives the drake orders now, so there are no whip cracks to listen for: watch his body. He has new attacks, and so does the Brood Tamer. When one of them is at 45% HP or less, or on the drake\'s third turn off the chain, they do one big attack together.' },
    { id: 'tmMark', name: 'Hooked', icon: 'tmMark', short: "The drake's next attack targets this fighter and does 25% more damage.",
      full: "The Brood Tamer's Goad Hook caught this fighter. The drake's next attack targets them and does 25% more damage to them. Blocking the hook stops it." },
  ];
  for (const e of tm) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}

// ---------------------------------------------------------------- their parts
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.chainLink = { name: 'Broken Chain Link', rar: 1, kind: 'part', from: 'drake' };
  ITEMS.whipBone = { name: 'Whip Bone', rar: 2, kind: 'part', from: 'tamer' };
  ITEMS.furnaceScale = { name: 'Furnace Scale', rar: 3, kind: 'part', from: 'drake' };
  DROPS_OF.drake = DROPS_OF.tamer = ['chainLink', 'whipBone', 'furnaceScale'];
}
