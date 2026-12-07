'use strict';
// THE FROZEN BEARER, rebuilt (plan 22, 2026-12-07): its new fight's moves, rules, kit and test fights (data only:
// tools/check.js loads this in Node). How it all looks is js/foes/bearer2-fx.js; the body is js/foes/bearer.js.
// The user: "remake both, they're sorry excuses compared to sable ... i want entirely new fights with these".
// The old fight (js/foes/bearer-moves.js) stays as KITS.bearerOld.
//
// The idea: a bearer from long ago, frozen into the mere. Above the ice stands a giant of ice with him inside it.
// Below the ice, in the reflection, he is still moving, and the reflection tells the truth. In the end his own ember
// wakes, and the ice fights the fire one last time.
//
// Phase 1, THE FROZEN GIANT (100-60%): the ice grown over him into a giant (u.mem.phase 1; its crust is drawn on his
//   body in bearer2-fx.js). Slow and huge. Fire does half again (weak: fire).
//   fgFall    Glacier Fall      two heavy strides, and the whole giant tips over onto one of them like a tower; it
//                               pushes itself back up off the floor. 1 huge hit.
//   fgBreak   Mere Breaker      a stamp; the ice heaves up in a wave of shards that runs along the floor through each
//                               of them in turn. 1 hit each.
//   fgMirror  Reflection Cut    the giant lifts its sword and chops the ice (a feint, no blow); under the ice its
//                               reflection, the man, glides to the target and his blade comes up through the floor.
//                               The first time far apart; later close, and the true one can come first. 1 (2 later).
//   fgCrown   Frost Crown       icicles grow out of its shoulders and are flung out one at each of them. 1 each.
//   fgCoffin  Coffin            a breath of white frost over one of them: taken in full, an ICE COFFIN.
// Set piece, at 60%: fgGive  THE MERE GIVES WAY. The ice sword driven into the floor; cracks across the stage; the
//   floor drops away and the fight goes under the ice. The giant's crust breaks off him and stays in the ceiling.
//   As they go down, a slab of the ice comes down on each of them. 1 each.
// Phase 2, UNDER THE ICE (60-25%): the man himself, lean and fast, with a fencer's high guard (Evasion 40, worn down
//   by the duelist's Marks). Everything slow in the water, then sudden. Every blow pushes a ring of water ahead of it,
//   and the ring reaches them as it lands: the ring is the cue.
//   fgLunge   Silt Lunge        down into a crouch, a kick off the floor in a cloud of silt, and he flies flat through
//                               the water like a thrown spear, through one of them; drifts to a stop behind. 1 hit.
//   fgRip     Riptide           he spins, and rides the current in a great loop round the whole party, behind them
//                               and back along the front, cutting each one as he comes past. 1 each.
//   fgCalm    Dead Calm         the water goes still and he's gone in it; a ring closes on one of them, and he's
//                               there; then on another. 2 hits.
//   fgAnchor  Anchor            he swims up high, turns head down and drops on one of them point first. 1 heavy hit.
//   fgCoffin  (under the ice: the water round them freezes)
// Set piece, at 25%: fgWake  THE EMBER WAKES. A hand to his chest; the ember in it lights gold; the water boils; the
//   blade catches fire; the steam blasts out through each of them. 1 each. Phase 3: frost and water do half again
//   (the mage's), fire half (weak: frost, water; resist: fire).
// Phase 3, THE LAST EMBER (25-0%): the lit blade; Silt Lunge, Riptide and Anchor burn, and
//   fgSteam   Steam Cut         the blade dragged up through the water raises a wall of steam; he walks into it, and
//                               the burning cut comes out of it at them, then a backhand. 2 hits.
// Ultimate, once, at 15%: fgThaw  THAW. The ember flares; the ice above breaks into a thousand shards lit gold and
//   they rain, a string of three on each of them in turn (each glints before it lands); then one cut of fire through
//   all of them as he crosses the field, and the steam blows out to the edges. 3 each + 1 each.
//
// ICE COFFINS: a coffin holds one of them frozen solid (status Encased: no turns, takes no harm). It's a thing of its
// own on the field (kit fbcoffin) that the others can aim at: any spell, or any fire, melts it at once; a weapon
// cuts it open in four blows. Under the ice, one left two of its turns starts to hurt the one inside. They're made
// from the start of the fight, three of them, dormant (down) until used, and never what wins or loses it.

// ---------------------------------------------------------------- Encased (plan 22)
if (typeof FX !== 'undefined' && !FX.encased) { FX.encased = { bad: true, n: 99, lose: true }; FX_BUSY.push('encased'); }

// ---------------------------------------------------------------- the moves
const FB2_HOME = [[0.5, 'settle', 0.3], [0.9, 'turn', 0.4], [1.9, 'walkHome', 1.0, 'lin'], [2.25, 'homeTurn', 0.35, 'out']];
const FB2_STAY = [[0.5, 'idle', 0.5]];
// one beat for each of them, timed in a plan once they're known (fb2Row): fb2Each blows
const fb2Beat = (at, keys, o = {}) => Object.assign({ at, input: 'guard', wt: 6, str: 0.55, mag: 0.1, body: true, fb2Each: true, sfx: 'fbIce', wind: -0.1, keys }, o);

Object.assign(MOVES, {
  // ---- phase 1: the giant
  fgFall: {
    name: 'Glacier Fall', who: 'bearer', reach: 78, delay: 1.4, aimAt: fb2Aim,
    lead: [[0.55, 'gfStep1', 0.55, 'in'], [1.25, 'gfStep2', 0.7, 'lin'], [1.75, 'gfRear', 0.5, 'out'], [2.15, 'gfRearH', 0.4]],
    blows: [
      { at: 3.0, input: 'guard', wt: 16, str: 1.2, wind: -0.62, sfx: 'fgCrash', body: true, shock: true,
        keys: [[-0.62, 'gfTip', 0.2, 'out'], [-0.26, 'gfTopple', 0.36, 'in'], [0, 'gfDown', 0.26, 'in'], [0.3, 'gfDownF', 0.3, 'out']] },
    ],
    tail: [[0.9, 'gfPush', 0.6, 'out'], [1.6, 'gfKneel', 0.7, 'out'], [2.2, 'gfUp', 0.6, 'out'], [2.6, 'turn', 0.4], [3.6, 'walkHome', 1.0, 'lin'], [3.95, 'homeTurn', 0.35, 'out']], end: 4.0,
  },
  fgBreak: {
    name: 'Mere Breaker', who: 'bearer', ranged: true, stay: true, delay: 1.2, plan: fb2Row,
    lead: [[0.4, 'bkSet', 0.4], [1.05, 'bkLift', 0.65, 'out'], [1.4, 'bkLiftH', 0.35], [1.56, 'bkStamp', 0.16, 'in'], [1.9, 'bkStampF', 0.34, 'out']],
    blows: [0, 1, 2].map(i => fb2Beat(2.4 + i * 0.5, [[0, i % 2 ? 'bkWatch2' : 'bkWatch', 0.1]], { wt: 7, str: 0.6, fbWave: i })),
    tail: FB2_STAY, end: 0.7,
  },
  fgMirror: {
    name: 'Reflection Cut', who: 'bearer', ranged: true, stay: true, delay: 1.2, aimAt: fb2Aim, plan: fb2MirrorPlan,
    lead: [[0.45, 'mrLook', 0.45], [1.1, 'mrRaise', 0.65, 'out'], [1.5, 'mrHigh', 0.4]],
    // the body's chop (no blow) comes at fbFeint; the true blows come from the reflection, out of the ice under them
    blows: [
      { at: 2.9, input: 'guard', wt: 10, str: 0.95, mag: 0.2, body: true, fbTrue: 0, sfx: 'fgUp', wind: -0.5, keys: [[0, 'mrChopF', 0.05]] },
      { at: 3.6, input: 'guard', wt: 10, str: 0.95, mag: 0.2, body: true, fbTrue: 1, sfx: 'fgUp', wind: -0.5, keys: [[0, 'mrChopF', 0.05]] },
    ],
    tail: [[0.5, 'mrPull', 0.4], [1.0, 'idle', 0.5, 'out']], end: 1.0,
  },
  fgCrown: {
    name: 'Frost Crown', who: 'bearer', ranged: true, stay: true, delay: 1.2, plan: fb2Row, el: 'frost',
    lead: [[0.45, 'crSet', 0.45], [1.2, 'crSpread', 0.75, 'out'], [1.9, 'crRoar', 0.7, 'out']],
    blows: [0, 1, 2].map(i => fb2Beat(2.6 + i * 0.55, [[-0.2, i % 2 ? 'crWind2' : 'crWind1', 0.17, 'out'], [0, i % 2 ? 'crFling2' : 'crFling1', 0.08, 'in']], { wt: 6, str: 0.3, mag: 0.4, fbIcicle: i, sfx: 'fgShard' })),
    tail: [[0.5, 'crSet', 0.4], [1.0, 'idle', 0.5, 'out']], end: 1.0,
  },
  fgCoffin: {
    name: 'Coffin', who: 'bearer', ranged: true, stay: true, delay: 1.1, aimAt: fb2Aim, el: 'frost',
    lead: [[0.45, 'cfLook', 0.45], [1.25, 'cfInhale', 0.8, 'out'], [1.55, 'cfInhaleH', 0.3]],
    blows: [
      { at: 2.75, input: 'guard', wt: 7, str: 0.1, mag: 0.35, body: true, shock: true, inflict: { id: 'encased', n: 99 }, fbBreath: true, sfx: 'fgFreeze', wind: -0.9,
        keys: [[-1.0, 'cfBreathe', 0.18, 'in'], [-0.3, 'cfBreatheF', 0.7, 'lin'], [0, 'cfBreatheF', 0.05]] },
    ],
    tail: [[0.5, 'cfLook', 0.45], [1.0, 'idle', 0.5, 'out']], end: 1.0,
  },
  // ---- the set piece at 60%: the floor gives way
  fgGive: {
    name: 'The Mere Gives Way', who: 'bearer', ranged: true, stay: true, delay: 1.4, banner: true, plan: fb2GivePlan,
    lead: [[0.4, 'gvSet', 0.4], [1.2, 'gvRaise', 0.8, 'out'], [1.65, 'gvHigh', 0.45], [1.85, 'gvDrive', 0.2, 'in'], [2.3, 'gvKneel', 0.45, 'out'], [3.9, 'gvKneelH', 1.6]],
    blows: [0, 1, 2].map(i => fb2Beat(5.2 + i * 0.55, [[0, 'gvKneelH', 0.05]], { wt: 8, str: 0.5, mag: 0.3, fbSlab: i, sfx: 'fgCrash' })),
    tail: [[0.6, 'gvRise', 0.6, 'out'], [1.2, 'idle', 0.6, 'out']], end: 1.2,
  },
  // ---- phase 2: the man, under the ice
  fgLunge: {
    name: 'Silt Lunge', who: 'bearer', ranged: true, stay: true, delay: 1.0, aimAt: fb2Aim, plan: fb2LungePlan, fbPath: true,
    lead: [[0.4, 'luSet', 0.4], [1.0, 'luCrouch', 0.6, 'out'], [1.3, 'luCrouchH', 0.3]],
    blows: [
      { at: 1.85, input: 'guard', wt: 10, str: 0.8, body: true, sfx: 'fgRush', wind: -0.45,
        keys: [[-0.48, 'luKick', 0.06, 'in'], [-0.3, 'luFly', 0.18, 'out'], [0, 'luThrust', 0.08, 'in'], [0.25, 'luDrift', 0.25, 'out']] },
    ],
    tail: [[0.7, 'luSlow', 0.45, 'out'], [1.1, 'luTurn', 0.4], [2.2, 'swimHome', 1.1, 'lin'], [2.6, 'homeTurn', 0.4, 'out']], end: 2.6,
  },
  fgRip: {
    name: 'Riptide', who: 'bearer', ranged: true, stay: true, delay: 1.3, plan: fb2RipPlan, fbPath: true,
    lead: [[0.4, 'rpSet', 0.4], [0.9, 'rpSpin1', 0.5, 'in'], [1.3, 'rpSpin2', 0.4, 'lin'], [1.6, 'rpSwim', 0.3, 'out']],
    blows: [0, 1, 2].map(i => fb2Beat(2.4 + i * 0.6, [[-0.16, 'rpCoil', 0.12, 'out'], [0, 'rpCut', 0.06, 'in'], [0.14, 'rpSwim', 0.14, 'out']], { wt: 7, str: 0.62, sfx: 'fbWhoosh', fbRing: true })),
    tail: [[0.9, 'rpSwim', 0.2], [1.25, 'luSlow', 0.35, 'out'], [1.26, 'luSlowY', 0.01], [1.7, 'homeTurn', 0.44, 'out']], end: 1.75,
  },
  fgCalm: {
    name: 'Dead Calm', who: 'bearer', ranged: true, stay: true, delay: 1.1, plan: fb2CalmPlan, fbPath: true,
    lead: [[0.45, 'clmSet', 0.45], [1.0, 'clmStill', 0.55, 'out']],
    blows: [
      { at: 2.6, input: 'guard', wt: 9, str: 0.7, body: true, sfx: 'fbWhoosh', wind: -0.9, fbRing: true, keys: [[-0.12, 'clmCoil', 0.1], [0, 'clmCut', 0.05, 'in'], [0.2, 'clmCutF', 0.2, 'out']] },
      { at: 3.9, input: 'guard', wt: 9, str: 0.7, body: true, sfx: 'fbWhoosh', wind: -0.9, fbRing: true, keys: [[-0.12, 'clmCoil2', 0.1], [0, 'clmCut2', 0.05, 'in'], [0.2, 'clmCut2F', 0.2, 'out']] },
    ],
    tail: [[0.6, 'clmStill', 0.4], [1.1, 'idle', 0.5, 'out']], end: 1.1,
  },
  fgAnchor: {
    name: 'Anchor', who: 'bearer', ranged: true, stay: true, delay: 1.2, aimAt: fb2Aim, plan: fb2AnchorPlan, fbPath: true,
    lead: [[0.4, 'anSet', 0.4], [0.75, 'anKick', 0.35, 'in'], [1.6, 'anRise', 0.85, 'out'], [2.05, 'anTurn', 0.45, 'out'], [2.3, 'anHang', 0.25]],
    blows: [
      { at: 2.85, input: 'guard', wt: 14, str: 0.95, body: true, shock: true, sfx: 'fgCrash', wind: -0.55, fbRing: true,
        keys: [[-0.42, 'anDive', 0.08, 'in'], [0, 'anLand', 0.06, 'in'], [0.3, 'anLandF', 0.3, 'out']] },
    ],
    tail: [[0.6, 'anPull', 0.3], [1.0, 'luTurn', 0.4], [2.0, 'swimHome', 1.0, 'lin'], [2.4, 'homeTurn', 0.4, 'out']], end: 2.4,
  },
  // ---- the set piece at 25%: the ember wakes
  fgWake: {
    name: 'The Ember Wakes', who: 'bearer', ranged: true, stay: true, delay: 1.4, banner: true, plan: fb2Row,
    lead: [[0.45, 'wkStill', 0.45], [1.3, 'wkHand', 0.85, 'out'], [2.4, 'wkHandH', 1.1], [2.75, 'wkFlare', 0.35, 'out'], [3.2, 'wkFlareH', 0.45]],
    blows: [0, 1, 2].map(i => fb2Beat(4.0 + i * 0.5, [[0, i % 2 ? 'wkPush2' : 'wkPush', 0.12, 'out']], { wt: 7, str: 0.2, mag: 0.55, fbSteam: i, sfx: 'fgSteam' })),
    tail: [[0.6, 'wkFlareH', 0.4], [1.2, 'idle', 0.6, 'out']], end: 1.2,
  },
  // ---- phase 3: the last ember
  fgSteam: {
    name: 'Steam Cut', who: 'bearer', reach: 46, delay: 1.1, aimAt: fb2Aim, el: 'fire',
    lead: [[0.4, 'stLow', 0.4], [1.0, 'stDrag', 0.6, 'out'], [1.4, 'stUp', 0.4, 'out'], [1.75, 'stHide', 0.35]],
    blows: [
      { at: 2.75, input: 'guard', wt: 10, str: 0.7, mag: 0.4, body: true, sfx: 'fgFlare', wind: -0.4,
        keys: [[-0.55, 'stWalk', 0.4, 'lin'], [-0.3, 'stCoil', 0.25, 'out'], [0, 'stCut', 0.06, 'in'], [0.18, 'stCutF', 0.18, 'out']] },
      { at: 3.4, input: 'guard', wt: 9, str: 0.65, mag: 0.35, body: true, sfx: 'fbWhoosh', wind: -0.26, inflict: { id: 'burn', n: 2 },
        keys: [[-0.26, 'stBackG', 0.2, 'out'], [0, 'stBack', 0.06, 'in'], [0.25, 'stBackF', 0.25, 'out']] },
    ],
    tail: FB2_HOME, end: 2.3,
  },
  // (the user, 2026-12-07: "more and more moves for the final form". He gains these as his ember burns down: Boiling
  // Point from 20%, The Last Form from 10%, and under 10% he moves faster)
  // Boiling Point: the burning sword driven into the floor; the water boils up under each of them in turn
  fgBoil: {
    name: 'Boiling Point', who: 'bearer', ranged: true, stay: true, delay: 1.2, plan: fb2Row, el: 'fire',
    lead: [[0.4, 'gvSet', 0.4], [1.0, 'gvRaise', 0.6, 'out'], [1.3, 'gvHigh', 0.3], [1.45, 'gvDrive', 0.15, 'in'], [1.9, 'gvKneel', 0.45, 'out']],
    blows: [0, 1, 2].map(i => fb2Beat(2.9 + i * 0.5, [[0, 'gvKneelH', 0.05]], { wt: 8, str: 0.25, mag: 0.6, fbBoil: i, sfx: 'fgSteam', inflict: { id: 'burn', n: 2 } })),
    tail: [[0.5, 'gvRise', 0.5, 'out'], [1.0, 'idle', 0.5, 'out']], end: 1.0,
  },
  // The Last Form: his master's form, burning (movement redone 2026-12-07, the user: "really oof in terms of the
  // movement"). Down into a crouch, then flat across the water to one of them; four cuts all round them (in front, a
  // vault over them for the backhand, down from above, a dash through), each cut left burning in the water; one glide
  // home, his back to them, and all four go up together behind him
  fgForm: {
    name: 'The Last Form', who: 'bearer', ranged: true, stay: true, delay: 1.2, aimAt: fb2Aim, plan: fb2FormPlan, fbPath: true, el: 'fire',
    lead: [[0.4, 'luSet', 0.4], [1.0, 'luCrouch', 0.6, 'out'], [1.4, 'luCrouchH', 0.4]],
    blows: [
      { at: 2.2, input: 'guard', wt: 7, str: 0.55, body: true, sfx: 'fbWhoosh', wind: -0.3, fbRing: true, fbArc: 0, keys: [[-0.5, 'luKick', 0.06, 'in'], [-0.32, 'luFly', 0.14, 'out'], [-0.1, 'stCoil', 0.1], [0, 'stCut', 0.06, 'in'], [0.2, 'stCutF', 0.2, 'out']] },
      { at: 3.0, input: 'guard', wt: 7, str: 0.55, body: true, sfx: 'fbWhoosh', wind: -0.3, fbRing: true, fbArc: 1, keys: [[-0.55, 'anKick', 0.08, 'out'], [-0.35, 'anTurn', 0.2], [-0.15, 'stBackG', 0.12, 'out'], [0, 'stBack', 0.06, 'in'], [0.2, 'stBackF', 0.2, 'out']] },
      { at: 3.8, input: 'guard', wt: 7, str: 0.55, body: true, sfx: 'fbWhoosh', wind: -0.3, fbRing: true, fbArc: 2, keys: [[-0.55, 'anRise', 0.08, 'out'], [-0.3, 'anHang', 0.2], [-0.1, 'clmCoil', 0.1], [0, 'clmCut', 0.06, 'in'], [0.2, 'clmCutF', 0.2, 'out']] },
      { at: 4.2, input: 'guard', wt: 8, str: 0.6, body: true, sfx: 'fgFlare', wind: -0.1, fbRing: true, fbArc: 3, keys: [[-0.2, 'luFly', 0.04, 'in'], [-0.05, 'rpCoil', 0.04], [0, 'rpCut', 0.04, 'in'], [0.15, 'luDrift', 0.1, 'out']] },
      { at: 5.0, input: 'guard', wt: 10, str: 0.3, mag: 0.6, body: true, shock: true, sfx: 'fgBoom', wind: -0.5, fbDet: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.6, 'swimHome', 0.04, 'out'], [-0.3, 'fmAway', 0.2, 'out'], [0, 'fmAwayF', 0.05]] },
    ],
    tail: [[0.7, 'fmAwayF', 0.7], [1.2, 'homeTurn', 0.5, 'out'], [1.6, 'idle', 0.4, 'out']], end: 1.6,
  },
  // ---- the ultimate, once, at 15%
  fgThaw: {
    name: 'Thaw', who: 'bearer', ranged: true, stay: true, delay: 1.6, banner: true, plan: fb2ThawPlan, fbPath: true, el: 'fire',
    lead: [[0.45, 'wkStill', 0.45], [1.3, 'thHold', 0.85, 'out'], [2.2, 'thFlare', 0.9, 'out'], [2.6, 'thLook', 0.4]],
    blows: [
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ at: 3.4 + i * 0.5, input: 'guard', wt: 5, str: 0.2, mag: 0.3, body: true, fbShard: i, sfx: 'fgShard', wind: -0.12, keys: [[0, i % 2 ? 'thLook2' : 'thLook', 0.12]] })),
      ...[0, 1, 2].map(i => ({ at: 8.4 + i * 0.5, input: 'guard', wt: i === 2 ? 14 : 9, str: 0.6, mag: 0.35, body: true, fbCross: i, shock: i === 2, sfx: 'fgFlare', wind: -0.12,
        keys: i ? [[-0.14, 'thRun', 0.1], [0, 'thCut' + (i % 2), 0.05, 'in']] : [[-0.4, 'thCoil', 0.24, 'out'], [-0.14, 'thRun', 0.12, 'in'], [0, 'thCut0', 0.05, 'in']] })),
    ],
    tail: [[0.4, 'thCutF', 0.3, 'out'], [1.4, 'luTurn', 0.6], [2.5, 'swimHome', 1.1, 'lin'], [2.9, 'homeTurn', 0.4, 'out']], end: 2.9,
  },
});

// ---------------------------------------------------------------- aiming and plans
// whom it goes for: any of them standing and not in a coffin (its own dice)
function fb2Free(F) { const hs = F.living('hero'), ok = hs.filter(q => !fxHas(q, 'encased')); return ok.length ? ok : hs; }
function fb2Aim(F, u) { const L = fb2Free(F); return L[Math.floor(F.aimRng() * L.length)]; }
function fb2FormPlan(F, a) { a.fbForm = { x0: a.actor.x, y0: a.actor.y }; for (const b of a.blows) b.tgt = a.target; }
function fb2T0(a) { const b = a.blows[0]; return b.L - b.def.at; }
// one blow for each of them standing (not in a coffin), the nearest it first; the rest dropped; one even beat each
function fb2Row(F, a) {
  const row = fb2Free(F).slice().sort((p, q) => q.x - p.x), each = a.blows.filter(b => b.def.fb2Each);
  a.blows = a.blows.filter(b => !b.def.fb2Each || each.indexOf(b) < row.length);
  let i = 0; for (const b of a.blows) if (b.def.fb2Each) b.tgt = row[i++];
  a.target = a.blows[0].tgt || a.target;
}
// Reflection Cut: the first time the chop (the feint) comes well before the true blow, and only one; after that two
// true blows, and they may come before the chop or close round it
function fb2MirrorPlan(F, a) {
  const m = a.actor.mem, t0 = fb2T0(a), first = !m.mirrored; m.mirrored = (m.mirrored || 0) + 1;
  const r = F.aimRng();
  if (first) { a.blows = a.blows.slice(0, 1); a.fbFeint = t0 + 1.95; a.blows[0].L = t0 + 3.1; }
  else {
    const L = fb2Free(F);
    a.blows[1].tgt = L[Math.floor(F.aimRng() * L.length)];
    if (r < 0.5) { a.fbFeint = t0 + 2.9; a.blows[0].L = t0 + 2.35; a.blows[1].L = t0 + 3.4; }          // the true one first
    else { a.fbFeint = t0 + 1.95; a.blows[0].L = t0 + 2.45; a.blows[1].L = t0 + 3.05; }
  }
}
// The Mere Gives Way: when the cracks start, when the floor drops, when the crust breaks; the slabs come after
function fb2GivePlan(F, a) {
  fb2Row(F, a);
  const t0 = fb2T0(a);
  a.fbGive = { drive: t0 + 1.85, crack: t0 + 1.9, drop: t0 + 3.3, under: t0 + 4.2, shed: t0 + 3.9 };
  a.actor.mem.under = a.fbGive;
}
// Silt Lunge: the path planned once: from home, flat through the target, on to a stop past them
function fb2LungePlan(F, a) {
  const u = a.actor, tg = a.target, dir = tg.x < u.x ? -1 : 1, b = a.blows[0];
  a.fbLunge = { x0: u.x, y0: u.y, x1: tg.x, y1: tg.y, x2: tg.x + dir * 70, t0: b.L - 0.5, hit: b.L, t2: b.L + 0.95 };
}
// Riptide: a loop round the party, behind them leftward and back along the front; each cut when he comes past one
// on the way back (planned once, the cuts timed from where the loop reaches them)
function fb2RipPlan(F, a) {
  fb2Row(F, a);
  const t0 = fb2T0(a), hs = a.blows.filter(b => b.def.fb2Each).map(b => b.tgt);
  const xs = hs.map(q => q.x), lo = Math.min(...xs) - 70, cy = hs.reduce((s, q) => s + q.y, 0) / Math.max(1, hs.length);
  // behind (up the screen) from home to the far end, round, then along the front (down the screen) to the right
  const P = { x0: a.actor.x, y0: a.actor.y, lo, back: cy - 66, front: cy + 34, t0: t0 + 1.6, turn: t0 + 2.3, t1: 0 };
  // the front pass: from lo to home in speed v; each one cut as he passes them, at least 0.55 s apart
  const order = hs.slice().sort((p, q) => p.x - q.x);
  // (2026-12-07, the user: "he should just cut while he swims by and no delay": one even swim through them, each cut
  // as he passes; still at least 0.45 s apart, one beat each)
  let t = P.turn + 0.6, lastX = lo + 6, lastY = P.front;
  const cuts = [];
  for (const q of order) { t += Math.max(0.45, Math.hypot(q.x - lastX, q.y - lastY) / 300); cuts.push({ q, t }); lastX = q.x; lastY = q.y; }
  for (const b of a.blows) if (b.def.fb2Each) { const c = cuts.find(c => c.q === b.tgt); b.L = c.t; }
  a.blows.sort((p, q) => p.L - q.L);
  P.cuts = cuts; P.t1 = cuts.length ? cuts[cuts.length - 1].t + 0.45 : t + 0.45;
  a.fbRip = P;
}
// Dead Calm: two of them (or one twice); where and when he comes out of the water
function fb2CalmPlan(F, a) {
  const L = fb2Free(F), t0 = fb2T0(a);
  const p1 = L[Math.floor(F.aimRng() * L.length)], rest = L.filter(q => q !== p1), p2 = rest.length ? rest[Math.floor(F.aimRng() * rest.length)] : p1;
  a.blows[0].tgt = p1; a.blows[1].tgt = p2; a.target = p1;
  a.fbCalm = { gone: t0 + 1.3, at: [a.blows[0].L, a.blows[1].L], who: [p1, p2], back: a.blows[1].L + 0.7 };
}
function fb2AnchorPlan(F, a) {
  const t0 = fb2T0(a), b = a.blows[0];
  a.fbAnchor = { x0: a.actor.x, y0: a.actor.y, x1: a.target.x, y1: a.target.y, rise: t0 + 0.75, top: t0 + 2.05, dive: b.L - 0.5, hit: b.L };
}
// Thaw: three shards on each of them in turn, nearest first, then the crossing cut through each
function fb2ThawPlan(F, a) {
  const row = fb2Free(F).slice().sort((p, q) => q.x - p.x), n = row.length, t0 = fb2T0(a);
  a.blows = a.blows.filter(b => (b.def.fbShard != null ? b.def.fbShard < n * 3 : b.def.fbCross < n));
  let t = t0 + 3.4;
  for (const b of a.blows) if (b.def.fbShard != null) { b.tgt = row[Math.floor(b.def.fbShard / 3)]; b.L = t; t += 0.5; }
  t += 1.0;
  const cross = a.blows.filter(b => b.def.fbCross != null);
  cross.forEach((b, j) => { b.tgt = row[j]; b.L = t; t += 0.5; });
  if (cross.length) { const last = cross[cross.length - 1]; last.def = Object.assign({}, last.def, { wt: 14, shock: true }); }
  a.target = row[0];
  a.fbThaw = { flare: t0 + 2.2, shatter: t0 + 2.9, cross0: cross.length ? cross[0].L - 0.5 : t, xs: cross.map(b => b.tgt), at: cross.map(b => b.L), end: t + 0.3, home: a.actor.x };
}

// ---------------------------------------------------------------- the coffins
KITS.fbcoffin = { name: 'Ice Coffin', art: 'fbcoffin', hp: 400, passive: true, stats: { str: 0, mag: 0, def: 0, res: 0, spd: 1 }, stagger: 0,
  immune: ['poison', 'burn', 'sleep', 'stun', 'frozen', 'blind', 'silence', 'confused', 'weak', 'vuln', 'doom', 'bleed'] };
// a coffin up round one of them: the first one sleeping is woken over them
function fb2Encase(F, h) {
  const c = F.units.find(q => q.kind === 'fbcoffin' && q.down && q.mem.who == null);
  if (!c) return null;
  Object.assign(c, { down: false, hp: c.hpMax, x: h.x, y: h.y + 1, stag: 0, broken: false, fx: {}, marks: 0, spent: false });
  c.mem.who = h.id; c.mem.at = F.t; c.mem.turns = 0; c.next = 1e9;
  fightEmit(F, 'encased', { unit: h, coffin: c });
  return c;
}
// broken (or the bearer gone): the one inside is free
function fb2Free1(F, c, how) {
  const h = F.units.find(q => q.id === c.mem.who);
  c.mem.who = null; c.down = true; c.hp = 0; c.mem.brokeAt = F.t;
  if (h && h.fx && h.fx.encased) { delete h.fx.encased; fightEmit(F, 'fxEnd', { unit: h, id: 'encased', how: how || 'shatter' }); }
  fightEmit(F, 'coffinBreak', { unit: c, who: h });
}
{
  // (status Encased laid by Coffin: the coffin goes up round them)
  const fa0 = fightAfflict;
  fightAfflict = function (F, u, id, o) {
    const r = fa0(F, u, id, o);
    if (r && id === 'encased' && u.side === 'hero' && !fb2Encase(F, u)) delete u.fx.encased;
    return r;
  };
  // inside a coffin nothing reaches them; a coffin broken frees them; the bearer down shatters every coffin
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    if (u.side === 'hero' && fxHas(u, 'encased')) return;
    fh0(F, u, dmg);
    if (u.kind === 'fbcoffin' && u.down && u.mem.who != null) fb2Free1(F, u);
    if (u.kind === 'bearer' && u.down) for (const c of F.units) if (c.kind === 'fbcoffin' && !c.down) fb2Free1(F, c, 'thaw');
  };
  // any spell or any fire melts a coffin at once; a weapon cuts it open in four blows
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (to && to.kind === 'fbcoffin') {
      const fire = (d && d.el === 'fire') || (m && m.el === 'fire'), spell = m && typeof fxSpell === 'function' && fxSpell(m);
      return fire || spell ? to.hpMax : Math.ceil(to.hpMax / 4);
    }
    return fd0(from, to, d, m, mul, K);
  };
  // the third phase turns its elements over: frost and water (hers) do half again, fire half
  const fe0 = fightElement;
  fightElement = function (to, d, m) {
    if (to && to.kind === 'bearer' && to.mem && to.mem.phase === 3) {
      const el = (d && d.el) || (m && m.el);
      return el === 'frost' || el === 'water' ? ELEMENT.weak : el === 'fire' ? ELEMENT.resist : 1;
    }
    return fe0(to, d, m);
  };
  // three coffins in every fight it's in, made with the fight, sleeping until used
  const mf0 = makeFight;
  makeFight = function (def, o) {
    if (KITS.bearer && KITS.bearer.coffins && def.enemies.some(e => e.kind === 'bearer') && !def.enemies.some(e => e.kind === 'fbcoffin')) {
      const e0 = def.enemies.find(e => e.kind === 'bearer');
      def = Object.assign({}, def, { enemies: def.enemies.concat([0, 1, 2].map(i => ({ kind: 'fbcoffin', x: 140 + i * 40, y: e0.y }))) });
    }
    const F = mf0(def, o);
    for (const u of F.units) if (u.kind === 'fbcoffin') { u.down = true; u.hp = 0; u.mem.who = null; u.mem.dormant = true; }
    // (a test fight can start in a later phase, def.fbPhase, for filming and the bot runs)
    const B = def.fbPhase && F.units.find(u => u.kind === 'bearer');
    if (B) { B.mem.phase = def.fbPhase; B.st.eva = def.fbPhase === 2 ? KITS.bearer.eva2 : KITS.bearer.eva3; B.hp = Math.round(B.hpMax * (def.fbPhase === 2 ? 0.55 : 0.22)); if (def.fbPhase === 3) B.mem.thaw = !!def.fbThawDone; }
    return F;
  };
}
// where the fight is: 1 the giant, 2 under the ice (from the drop), 3 the last ember (from the wake); fbPhase moves it
// on as the set pieces land (fightResolve on their last blow)
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b), u = a.actor;
    if (u && u.kind === 'bearer' && a.blows[a.blows.length - 1] === b) {
      if (a.id === 'fgGive' && u.mem.phase < 2) { u.mem.phase = 2; u.st.eva = KITS.bearer.eva2; }
      if (a.id === 'fgWake' && u.mem.phase < 3) { u.mem.phase = 3; u.st.eva = KITS.bearer.eva3; const n = Math.round(u.hpMax * 0.35) - u.hp; if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } }          // (the ember wakes: a second wind, back to 35%)
    }
    return r;
  };
}

// ---------------------------------------------------------------- its mind
// Phase 1: Glacier Fall, Mere Breaker, Reflection Cut, Frost Crown, and a Coffin now and then.
// At 60%: The Mere Gives Way (its first turn there). Phase 2: Silt Lunge, Riptide, Dead Calm, Anchor, Coffin.
// At 25%: The Ember Wakes. Phase 3: Steam Cut, Silt Lunge, Riptide, Anchor; the ember heals him back to 35%; Boiling Point from 32%; Thaw once at 22%;
// The Last Form from 14%, where he also gets faster (each new one comes first, the moment he has it).
// A Coffin only with two of them free, and never two running; the cold eats at one left in a coffin under the ice.
function fb2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; return id; };
  if (!m.phase) m.phase = 1;
  // the cold: a coffin under the ice two of its turns old hurts the one inside
  for (const c of F.units) if (c.kind === 'fbcoffin' && !c.down && c.mem.who != null) {
    c.mem.turns++;
    const h = F.units.find(q => q.id === c.mem.who);
    if (m.phase >= 2 && c.mem.turns >= 2 && h && !h.down) { const n = Math.min(h.hp - 1, Math.round(h.hpMax * 0.1)); if (n > 0) { h.hp -= n; fightEmit(F, 'fxTick', { unit: h, id: 'encased', dmg: n }); } }
  }
  // the last one standing is in the ice: it cracks open (no fight goes on against a coffin alone)
  if (!F.living('hero').some(q => !fxHas(q, 'encased'))) for (const c of F.units) if (c.kind === 'fbcoffin' && !c.down && c.mem.who != null) fb2Free1(F, c, 'shatter');
  if (m.phase === 1 && k <= 0.6) return done('fgGive');
  if (m.phase === 2 && k <= 0.25) return done('fgWake');
  if (m.phase === 3 && k <= 0.22 && !m.thaw) { m.thaw = true; return done('fgThaw'); }
  if (m.phase === 3 && k <= 0.14 && !m.fast) { m.fast = true; u.st.spd = Math.round(u.st.spd * 1.3); fightEmit(F, 'fbFast', { unit: u }); }
  const free = fb2Free(F).filter(q => !fxHas(q, 'encased')).length, cofs = F.units.filter(q => q.kind === 'fbcoffin' && !q.down).length;
  m.cof = (m.cof || 0) + 1;
  if (free >= 2 && cofs === 0 && m.prev !== 'fgCoffin' && m.cof >= (m.cofs ? 4 : 3)) { m.cof = 0; m.cofs = (m.cofs || 0) + 1; return done('fgCoffin'); }
  const L = m.phase === 1 ? ['fgFall', 'fgBreak', 'fgMirror', 'fgCrown', 'fgMirror']
    : m.phase === 2 ? ['fgLunge', 'fgRip', 'fgCalm', 'fgAnchor', 'fgLunge']
    : ['fgSteam', 'fgLunge', 'fgRip', 'fgAnchor', 'fgSteam', ...(k <= 0.32 ? ['fgBoil', 'fgBoil'] : []), ...(k <= 0.14 ? ['fgForm', 'fgForm'] : [])];
  // (each of its new moves comes once before any comes twice)
  m.seen = m.seen || {};
  const fresh = L.filter(id => !m.seen[id]).sort((x, y) => (['fgForm', 'fgBoil'].includes(y) ? 1 : 0) - (['fgForm', 'fgBoil'].includes(x) ? 1 : 0));
  let id = fresh.length ? fresh[0] : aiMix(F, u, L);
  if (id === m.prev) id = L[(L.indexOf(id) + 1) % L.length];
  m.seen[id] = true;
  return done(id);
}

const FB2_OLD = KITS.bearer;
KITS.bearerOld = FB2_OLD;
KITS.bearer = { name: 'The Frozen Bearer', art: 'bearer', boss: true, hp: 11800, stats: { str: 54, mag: 40, def: 26, res: 22, spd: 18, eva: 0 }, stagger: 64,
  weak: ['fire'], resist: ['frost'], coffins: true, eva2: 40, eva3: 25,
  moves: ['fgFall', 'fgBreak', 'fgMirror', 'fgCrown', 'fgCoffin', 'fgGive', 'fgLunge', 'fgRip', 'fgCalm', 'fgAnchor', 'fgWake', 'fgSteam', 'fgThaw', 'fgBoil', 'fgForm'], ai: fb2Ai };
// (in the game, its new look must have loaded too: if js/foes/bearer2-fx.js didn't, the old fight is used)
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.bearerFB && ART.bearerFB.fb2)) KITS.bearer = FB2_OLD; });

// test fights: the act's party (hero, mage, duelist); phase 2 and 3 to start in (for filming)
FIGHTS.bearer2 = FIGHTS.bearerAct;
FIGHTS.bearer2p2 = Object.assign({}, FIGHTS.bearerAct, { fbPhase: 2 });
FIGHTS.bearer2p3 = Object.assign({}, FIGHTS.bearerAct, { fbPhase: 3 });

const fb2Boss = F => F.units.find(q => q.kind === 'bearer');
// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks fb2Auto)
// A coffin with a friend in it: a spell or fire breaks it at once (worth about a raise, more once it hurts them); a sword
// only chips it, so a cut is worth a quarter of that. Hitting the bearer instead while a friend sits in the ice is worth
// a little less.
function fb2Auto(F, u, id, m, t) {
  if (m.ally || !F.units.some(q => q.kind === 'fbcoffin' && !q.down)) return 0;
  let v = 0;
  for (const c of (m.all || m.hops ? F.living('enemy') : [t])) if (c.kind === 'fbcoffin' && !c.down && c.mem.who != null) {
    const fire = m.el === 'fire' || (m.blows || []).some(b => b.el === 'fire'), spell = typeof fxSpell === 'function' && fxSpell(m);
    const n = Math.max(1, (m.blows || []).filter(b => b.str || b.mag).length), hurts = c.mem.turns >= 2 && fb2Boss(F) && fb2Boss(F).mem.phase >= 2;
    const worth = 900 + (hurts ? 400 : 0);
    v += fire || spell ? worth : worth * Math.min(1, n * Math.ceil(c.hpMax / 4) / c.hp) * (n * Math.ceil(c.hpMax / 4) >= c.hp ? 1 : 0.35);
  }
  return v;
}
