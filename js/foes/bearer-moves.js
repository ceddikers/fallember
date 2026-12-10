'use strict';
// The Frozen Bearer: its moves, its kit, its fight rules and test fights (data only: tools/check.js loads this in Node).
// docs/plan/12-story.md, "Area 1, act 2 · The frozen bearer". Drawn in js/foes/bearer.js. It replaces act2.js's
// stand-in (the stone golem in ice colours: brSlam, brSmash, brPound, brBarrage), which stays as the fallback.
//
// An ember-bearer from long ago, frozen upright in the mere; its sword is dark. Fought by the hero, the mage and the
// duelist, and it needs all three:
//  - plated armour for the mage: three crusts of ice (plates: 3 x 25 Plate) her Sunder breaks; it freezes them back;
//  - a held guard for the duelist: Evasion 35 (its guard, the sword held up before it), worn down by his Marks;
//  - a dark blade only the hero's fire can light: while it is dark it can't fall (it stands at 30% of its health
//    however hard it is hit). Once it is at half health or under, one of the hero's fire moves landing in time on it
//    lights the blade again: the ice falls off its armour (its plates are gone), and the last phase begins.
// Its three sides (plan 12):
//  - physical: slow, huge two-handed cuts that crack the ice in a line across the floor (Ice Cleave);
//  - magic, the cold ember: its blows leave frost on the party's weapons (the status Frost: their own timing windows
//    are smaller until it wears off; a perfect block or a dodge keeps a weapon clean, a merely good block doesn't);
//  - cunning: it fights in the hero's own school. Three Cuts is his basic chain at half speed; from its second phase
//    the same Three Cuts can come at full speed, with the same opening and no warning. Cold Ember is his Last Ember's
//    rhythm, turned cold.
//
//   fbThree   Three Cuts      walks in: a falling cut, a rising backhand, a heavy two-handed cut. 3 hits, half speed.
//   fbThreeF  Three Cuts      the same, the same opening, at full speed (phase 2 on). 3 hits.
//   fbCleave  Ice Cleave      from where it stands: the sword raised high, held while frost climbs it, then brought
//                             down into the ice; the crack runs across the floor and the ice bursts up under him.
//                             1 heavy hit, slow. Frost. (Set piece.)
//   fbRise    Rising Cut      walks in: the point drags through the ice and rips up through him, a pause, then the
//                             blade comes down again. 2 hits, uneven. Frost on the first.
//   fbCharge  Shoulder Charge from where it stands: a few heavy strides and its whole armoured weight. 1 hit, quick.
//   fbEmber   Cold Ember      phase 2 (at 60%): the blade raised before the visor, cold light runs up it, mist rises;
//                             it glides in and cuts four times fast, then leaps and falls on him. 5 hits. Frost.
//                             (Set piece.)
//   fbFall    Ember Fall      the last phase only, the blade burning: it leaps high and falls on him, the blade driven
//                             into the ice, and the fire bursts up out of the crack. 2 hits. (Set piece.)
//   fbSkate   Ice Slide       (more moves) the quick one: one push and the ice carries it in; a cut, a full turn, a
//                             rising cut. 2 hits, 0.84 and 1.46. Slow on the second.
//   fbStorm   Whirlwind       (more moves) phase 2 on: two cuts, a whole turn, three fast cuts, the shoulder. 6 hits. Weak.
//   fbBerg    Ice Hurl        (more moves) phase 2 on: a slab of the mere torn up on its point and thrown; three pieces
//                             rain after. 4 hits, 3.9 then 4.16-4.56. Frozen. (Set piece.)
//   fbFreeze  Refreeze        the sword driven into the ice, on one knee: the mere's cold climbs back up its armour
//                             and the broken plates grow back (plateUp). No blow.
// Every blow is guarded (input 'guard'). Landings are what the player learns; the keys round them are the body.

// ---------------------------------------------------------------- Frost (plan 16, Frozen Bearer)
// A status of the party's: frost on the weapon. Its holder's own presses (attacks, spells, releases) are judged in
// timing windows FX.frost.tight the size, for as many of its actions as it lasts (FX_OWN). The engine hook is in
// fightPress (engine.js, FX.frost and fxTight). Given by the bearer's blows with shock (a good block lets it through).

// The walk in: heavy armoured strides, braking into its stance a step from him
const FB_WALK = [[0.35, 'walk1', 0.35, 'in'], [1.0, 'walk2', 0.65, 'lin'], [1.32, 'arrive', 0.32, 'out']];
const FB_HOME = [[0.55, 'settle', 0.3], [0.95, 'turn', 0.4], [1.95, 'walkHome', 1.0, 'lin'], [2.3, 'homeTurn', 0.35, 'out']];
// Three Cuts' first cut is the same at both speeds: what comes after it is not
const FB_CUT1 = { at: 2.1, input: 'guard', wt: 5, str: 0.55, wind: -0.3, sfx: 'fbWhoosh',
  keys: [[-0.5, 'tA0', 0.28], [-0.2, 'tAg', 0.3, 'out'], [-0.04, 'tAgo', 0.16, 'in'], [0, 'tA', 0.04, 'lin'], [0.24, 'tAf', 0.24, 'out']] };

Object.assign(MOVES, {
  fbThree: {
    name: 'Three Cuts', who: 'bearer', reach: 50, delay: 1.1,
    lead: FB_WALK,
    blows: [
      FB_CUT1,
      { at: 2.9, input: 'guard', wt: 5, str: 0.55, wind: -0.26, sfx: 'fbWhoosh',
        keys: [[-0.4, 'tBg', 0.24, 'out'], [-0.04, 'tBgo', 0.18, 'in'], [0, 'tB', 0.04, 'lin'], [0.24, 'tBf', 0.24, 'out']] },
      { at: 3.94, input: 'guard', wt: 9, str: 0.95, wind: -0.44, sfx: 'fbWhoosh', body: true,
        keys: [[-0.62, 'tCg', 0.26], [-0.16, 'tCc', 0.46, 'out'], [-0.05, 'tCgo', 0.11, 'in'], [0, 'tC', 0.05, 'lin'], [0.3, 'tCf', 0.3, 'out']] },
    ],
    tail: FB_HOME, end: 2.35,
  },
  fbThreeF: {
    name: 'Three Cuts', who: 'bearer', reach: 50, delay: 1.1,
    lead: FB_WALK,
    blows: [
      FB_CUT1,
      { at: 2.5, input: 'guard', wt: 5, str: 0.55, wind: -0.14, sfx: 'fbWhoosh',
        keys: [[-0.12, 'tBg', 0.12, 'out'], [-0.03, 'tBgo', 0.09, 'in'], [0, 'tB', 0.03, 'lin'], [0.16, 'tBf', 0.16, 'out']] },
      { at: 3.02, input: 'guard', wt: 9, str: 0.95, wind: -0.2, sfx: 'fbWhoosh', body: true,
        keys: [[-0.22, 'tCc', 0.14, 'out'], [-0.04, 'tCgo', 0.1, 'in'], [0, 'tC', 0.04, 'lin'], [0.3, 'tCf', 0.3, 'out']] },
    ],
    tail: FB_HOME, end: 2.35,
  },
  fbCleave: {
    name: 'Ice Cleave', who: 'bearer', ranged: true, delay: 1.3, frost: -0.34,
    lead: [[0.4, 'clSet', 0.4], [1.05, 'clLift', 0.65, 'out'], [1.75, 'clHigh', 0.7], [2.3, 'clHold', 0.55]],
    blows: [
      // the blade meets the ice at frost (from the landing): the crack takes that long to reach him
      { at: 3.12, input: 'guard', wt: 14, str: 1.5, wind: -0.62, sfx: 'fbRoar', body: true, shock: true, inflict: { id: 'frost', n: 2 },
        keys: [[-0.6, 'clCoil', 0.22, 'out'], [-0.34, 'clDown', 0.26, 'in'], [-0.16, 'clDownF', 0.18, 'out'], [0, 'clDownF2', 0.16]] },
    ],
    tail: [[0.55, 'clPull', 0.55], [1.15, 'home', 0.6, 'out']], end: 1.2,
  },
  fbRise: {
    name: 'Rising Cut', who: 'bearer', reach: 46, delay: 1.1,
    lead: FB_WALK,
    blows: [
      { at: 2.24, input: 'guard', wt: 7, str: 0.7, wind: -0.5, sfx: 'fbScrape', shock: true, inflict: { id: 'frost', n: 2 },
        keys: [[-0.66, 'rsLow', 0.26], [-0.3, 'rsDrag', 0.36, 'in'], [0, 'rs', 0.3, 'lin'], [0.26, 'rsF', 0.26, 'out']] },
      { at: 3.12, input: 'guard', wt: 10, str: 1.0, wind: -0.3, sfx: 'fbWhoosh', body: true,
        keys: [[-0.5, 'rsHold', 0.22], [-0.06, 'rsChop0', 0.44, 'out'], [0, 'rsChop', 0.06, 'in'], [0.3, 'rsChopF', 0.3, 'out']] },
    ],
    tail: FB_HOME, end: 2.35,
  },
  fbCharge: {
    name: 'Shoulder Charge', who: 'bearer', reach: 14, delay: 0.9,
    lead: [[0.24, 'chSet', 0.24]],
    blows: [
      { at: 1.08, input: 'guard', wt: 11, str: 0.95, wind: -0.6, sfx: 'fbGrunt', body: true,
        keys: [[-0.66, 'chLean', 0.18, 'out'], [-0.5, 'chGo', 0.16, 'in'], [-0.27, 'chRun1', 0.23, 'lin'], [-0.05, 'chRun2', 0.22, 'lin'], [0, 'chHit', 0.05, 'lin'], [0.24, 'chHitF', 0.24, 'out']] },
    ],
    tail: [[0.5, 'chBack', 0.26], [0.85, 'turn', 0.35], [1.9, 'walkHome', 1.05, 'lin'], [2.25, 'homeTurn', 0.35, 'out']], end: 2.3,
  },
  fbEmber: {
    name: 'Cold Ember', who: 'bearer', reach: 50, delay: 1.5, banner: true, el: 'frost',
    lead: [[0.4, 'emLook', 0.4], [1.05, 'emSalute', 0.65, 'out'], [1.95, 'emSaluteH', 0.9], [2.28, 'emDash', 0.33, 'in'], [2.6, 'emArrive', 0.32, 'out']],
    blows: [
      { at: 3.04, input: 'guard', wt: 4, str: 0.35, mag: 0.3, wind: -0.3, sfx: 'fbWhoosh',
        keys: [[-0.28, 'e1g', 0.16, 'out'], [-0.03, 'e1go', 0.09, 'in'], [0, 'e1', 0.03, 'lin'], [0.12, 'e1f', 0.12, 'out']] },
      { at: 3.34, input: 'guard', wt: 4, str: 0.35, mag: 0.3, shock: true, inflict: { id: 'frost', n: 2 },
        keys: [[-0.06, 'e2g', 0.08], [0, 'e2', 0.06, 'in'], [0.1, 'e2f', 0.1, 'out']] },
      { at: 3.62, input: 'guard', wt: 4, str: 0.35, mag: 0.3,
        keys: [[-0.06, 'e3g', 0.06], [0, 'e3', 0.06, 'in'], [0.1, 'e3f', 0.1, 'out']] },
      { at: 3.9, input: 'guard', wt: 4, str: 0.35, mag: 0.3,
        keys: [[-0.06, 'e4g', 0.06], [0, 'e4', 0.06, 'in'], [0.1, 'e4f', 0.1, 'out']] },
      { at: 4.58, input: 'guard', wt: 12, str: 0.8, mag: 0.8, wind: -0.44, sfx: 'fbRoar', body: true, shock: true, inflict: { id: 'frost', n: 3 },
        keys: [[-0.4, 'e5sink', 0.12], [-0.24, 'e5up', 0.16, 'out'], [-0.08, 'e5top', 0.16], [0, 'e5', 0.08, 'in'], [0.3, 'e5f', 0.3, 'out']] },
    ],
    tail: [[0.75, 'e5rise', 0.45], [1.15, 'turn', 0.4], [2.15, 'walkHome', 1.0, 'lin'], [2.5, 'homeTurn', 0.35, 'out']], end: 2.55,
  },
  fbFall: {
    name: 'Ember Fall', who: 'bearer', reach: 44, delay: 1.4, banner: true,
    lead: [[0.4, 'efLook', 0.4], [1.0, 'efRaise', 0.6, 'out'], [1.6, 'efSink', 0.6]],
    blows: [
      { at: 2.5, input: 'guard', wt: 14, str: 1.35, wind: -0.8, sfx: 'fbRoar', body: true,
        keys: [[-0.84, 'efSpring', 0.06, 'in'], [-0.46, 'efUp', 0.38, 'out'], [-0.16, 'efTop', 0.3], [0, 'ef', 0.16, 'in'], [0.22, 'efF', 0.22, 'out']] },
      // the fire bursting up out of the crack under him
      { at: 3.02, input: 'guard', wt: 8, str: 0.2, mag: 0.9, wind: -0.3, sfx: 'fbFlare', body: true,
        keys: [[-0.3, 'efPress', 0.06], [0, 'efBurst', 0.3, 'out'], [0.3, 'efBurstF', 0.3]] },
    ],
    tail: [[0.6, 'efPull', 0.6], [1.0, 'turn', 0.4], [2.0, 'walkHome', 1.0, 'lin'], [2.35, 'homeTurn', 0.35, 'out']], end: 2.4,
  },
  // ---- (more moves, Frozen Bearer) 2026-12-06: three set pieces of different paces
  // Ice Slide: no walk and no build. It drops into a crouch with the blade over its shoulder, pushes off once and the
  // ice carries it the whole way, sliding on both feet, and the slide ends in a falling cut (0.84 s). Its weight spins
  // it on round, a full turn on the ice, and the blade comes up through him from below. 2 hits, quick-quick. Slow.
  fbSkate: {
    name: 'Ice Slide', who: 'bearer', reach: 50, delay: 0.9,
    lead: [[0.14, 'skSet', 0.14, 'out']],
    blows: [
      { at: 0.84, input: 'guard', wt: 8, str: 0.65, wind: -0.26, sfx: 'fbWhoosh', body: true,
        keys: [[-0.58, 'skPush', 0.12, 'in'], [-0.3, 'skGlide', 0.28, 'lin'], [-0.1, 'skCoil', 0.2, 'out'], [0, 'sk', 0.1, 'in'], [0.16, 'skF', 0.16, 'out']] },
      { at: 1.46, input: 'guard', wt: 8, str: 0.7, wind: -0.3, sfx: 'fbSpin', body: true, slow: 2,
        keys: [[-0.3, 'skSpin', 0.16, 'in'], [-0.12, 'skSpin2', 0.18, 'lin'], [0, 'sk2', 0.12, 'in'], [0.26, 'sk2F', 0.26, 'out']] },
    ],
    tail: [[0.55, 'sk2S', 0.3], [0.95, 'turn', 0.4], [1.95, 'walkHome', 1.0, 'lin'], [2.3, 'homeTurn', 0.35, 'out']], end: 2.35,
  },
  // Whirlwind: the long uneven string. Walks in and opens like Three Cuts at full speed (two cuts), then lets the
  // blade carry it right round and comes out of the turn with three fast cuts (the first a heavy one), pulls the
  // sword in and drives its armoured shoulder into him. 6 hits: two, a turn, three, a beat, the shoulder. Weak.
  fbStorm: {
    name: 'Whirlwind', who: 'bearer', reach: 50, delay: 1.3, banner: true,
    lead: FB_WALK,
    blows: [
      FB_CUT1,
      { at: 2.5, input: 'guard', wt: 5, str: 0.5, wind: -0.14, sfx: 'fbWhoosh',
        keys: [[-0.12, 'tBg', 0.12, 'out'], [-0.03, 'tBgo', 0.09, 'in'], [0, 'tB', 0.03, 'lin'], [0.16, 'tBf', 0.16, 'out']] },
      { at: 3.4, input: 'guard', wt: 8, str: 0.75, wind: -0.6, sfx: 'fbSpin', body: true,
        keys: [[-0.5, 'wwTurn', 0.24, 'in'], [-0.2, 'wwTurn2', 0.3, 'lin'], [-0.05, 'wwGo', 0.15, 'in'], [0, 'ww3', 0.05, 'lin'], [0.14, 'ww3F', 0.14, 'out']] },
      { at: 3.66, input: 'guard', wt: 4, str: 0.4,
        keys: [[-0.08, 'ww4g', 0.02], [0, 'ww4', 0.08, 'in'], [0.12, 'ww4f', 0.12, 'out']] },
      { at: 3.92, input: 'guard', wt: 4, str: 0.4,
        keys: [[-0.06, 'ww5g', 0.04], [0, 'ww5', 0.06, 'in'], [0.14, 'ww5f', 0.14, 'out']] },
      { at: 4.9, input: 'guard', wt: 12, str: 1.0, wind: -0.5, sfx: 'fbGrunt', body: true, inflict: { id: 'weak', n: 2 },
        keys: [[-0.7, 'wwPull0', 0.12], [-0.56, 'wwPull', 0.14], [-0.34, 'wwLean', 0.22, 'out'], [-0.1, 'wwRam', 0.24, 'in'], [0, 'ww6', 0.1, 'lin'], [0.26, 'ww6F', 0.26, 'out']] },
    ],
    tail: [[0.5, 'wwBack', 0.3], [0.9, 'turn', 0.4], [1.95, 'walkHome', 1.05, 'lin'], [2.3, 'homeTurn', 0.35, 'out']], end: 2.35,
  },
  // Ice Hurl: the huge slow one. From where it stands it drives the point into the ice in front of it, heaves back
  // on the blade like a lever and tears a great slab of the mere up on its point, lifts it high over its head, holds
  // it, and throws it with its whole body. The slab breaks on him (Frozen if he takes it in full), and three big
  // pieces of it come down on him after. 4 hits: one huge, then a quick rattle of three.
  fbBerg: {
    name: 'Ice Hurl', who: 'bearer', ranged: true, delay: 1.5, banner: true, el: 'frost',
    lead: [[0.4, 'bgSet', 0.4], [0.8, 'bgStab', 0.4, 'in'], [1.55, 'bgPry', 0.65, 'out'], [2.2, 'bgLift', 0.65, 'out'], [2.6, 'bgHigh', 0.4], [2.94, 'bgHold', 0.34]],
    blows: [
      { at: 3.9, input: 'guard', wt: 16, str: 1.3, mag: 0.4, wind: -0.66, sfx: 'fbRoar', body: true, inflict: { id: 'frozen', n: 1 },
        keys: [[-0.66, 'bgCoil', 0.3], [-0.4, 'bgThrow', 0.26, 'in'], [-0.14, 'bgThrowF', 0.26, 'out'], [0, 'bgWatch', 0.14]] },
      { at: 4.16, input: 'guard', wt: 3, str: 0.2, mag: 0.2, body: true, keys: [[0, 'bgW2', 0.04]] },
      { at: 4.36, input: 'guard', wt: 3, str: 0.2, mag: 0.2, body: true, keys: [[0, 'bgW3', 0.04]] },
      { at: 4.56, input: 'guard', wt: 3, str: 0.2, mag: 0.2, body: true, keys: [[0, 'bgW4', 0.04]] },
    ],
    tail: [[0.6, 'clPull', 0.5], [1.1, 'home', 0.5, 'out']], end: 1.15,
  },
  fbFreeze: {
    name: 'Refreeze', who: 'bearer', ranged: true, plateUp: true, delay: 0.8,
    lead: [[0.35, 'rfLift', 0.35], [0.62, 'rfStab', 0.27, 'in'], [1.25, 'rfKneel', 0.6, 'out'], [2.25, 'rfHold', 1.0], [2.8, 'rfRise', 0.55, 'out'], [3.25, 'home', 0.45]],
    blows: [], tail: [], end: 3.3,
  },
});

// ---------------------------------------------------------------- the fight
// The dark blade (an engine hook, plan 16 Frozen Bearer: fightDark, fightLight): while u.dark is set it can't fall
// below floor of its health; from `from` of its health, the hero's fire landing in time on it lights the blade. Lit,
// its plates are gone (melt) and the last phase begins.
// The phases:
//  - first (over 60%): Three Cuts at half speed, Ice Cleave, Rising Cut, Shoulder Charge. Refreeze when two or more
//    plates are broken (never twice running).
//  - second (60% and under, the blade still dark): Cold Ember as it begins and every fifth turn after; Three Cuts may
//    now come at full speed, one time in two, with no warning.
//  - last (the blade lit): Ember Fall as its first move and every fourth after; Three Cuts always at full speed.
function fbAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, done = id => { m.prev = id; return id; }, r = () => (F.aimRng ? F.aimRng() : 0.5);
  const lit = u.dark === null;
  // (more moves, Frozen Bearer) Ice Slide from the first phase; Whirlwind and Ice Hurl from the second (Whirlwind the
  // turn after Cold Ember opens it, Ice Hurl two turns after that and every sixth turn after);
  // lit, Whirlwind follows the first Ember Fall, and Ice Hurl the turn after if it hasn't come yet (both are in its mix too)
  if (lit) {
    if (!m.lit) { m.lit = true; m.fall = 4; return done('fbFall'); }
    if (--m.fall <= 0) { m.fall = 4; return done('fbFall'); }
    if (!m.stormL) { m.stormL = true; return done('fbStorm'); }
    if (m.prev !== 'fbBerg' && !m.hurled) { m.hurled = true; return done('fbBerg'); }
    const id = aiMix(F, u, ['fbThreeF', 'fbStorm', 'fbSkate', 'fbCleave', 'fbBerg', 'fbRise', 'fbCharge', 'fbThreeF']);
    return done(id);
  }
  if (u.platesMax - u.plates >= 2 && m.prev !== 'fbFreeze') return done('fbFreeze');
  const two = k <= 0.6;
  if (two && !m.two) { m.two = true; m.ember = 5; m.berg = 3; return done('fbEmber'); }
  if (two && --m.ember <= 0) { m.ember = 5; return done('fbEmber'); }
  if (two && --m.berg <= 0) { m.berg = 6; m.hurled = true; return done('fbBerg'); }
  if (two && !m.storm) { m.storm = true; return done('fbStorm'); }
  const id = aiMix(F, u, two ? ['fbStorm', 'fbThree', 'fbSkate', 'fbCleave', 'fbRise', 'fbCharge', 'fbStorm'] : ['fbThree', 'fbSkate', 'fbCleave', 'fbRise', 'fbCharge', 'fbSkate']);
  if (id === 'fbThree' && two && r() < 0.5) return done('fbThreeF');
  return done(id);
}
const FB_STANDIN = KITS.bearer;
// (v0.56.0) Tuned to the level check (the user: "tone the boss at the higher average stat base"): at the party a player
// has after one loss (lv 4-5), the bot wins about 3 in 4 at 60% skill and almost never at 40%. Was hp 9000, str 34 (lv 1 balance).
KITS.bearer = { name: 'The Frozen Bearer', art: 'bearer', boss: true, immune: ['frozen'],          // (v0.87.4) ice: can't be Frozen
  hp: 12600, stats: { str: 61, mag: 26, def: 28, res: 20, spd: 18, eva: 35 }, stagger: 60,
  weak: ['fire'], resist: ['frost'], plates: { n: 3, each: 25 }, darkBlade: { floor: 0.3, from: 0.5, melt: true },
  moves: ['fbThree', 'fbThreeF', 'fbCleave', 'fbRise', 'fbCharge', 'fbEmber', 'fbFall', 'fbFreeze', 'fbSkate', 'fbStorm', 'fbBerg'], ai: fbAi };
// (in the game, its drawing must have loaded too: if js/foes/bearer.js didn't, the stand-in fights instead)
if (typeof document !== 'undefined' && FB_STANDIN) document.addEventListener('DOMContentLoaded', () => { if (!(typeof ART !== 'undefined' && ART.bearerFB)) KITS.bearer = FB_STANDIN; });

FIGHTS.bearer = { name: 'The Frozen Bearer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'bearer', x: 452, y: FIGHT_Y }] };
// the act's party: the hero, the mage and the duelist
FIGHTS.bearerAct = withParty(FIGHTS.bearer, [{ kind: 'mage' }, { kind: 'duelist' }]);
