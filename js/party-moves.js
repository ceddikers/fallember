'use strict';
// The later party members' moves and kits (v0.26.0), as data: the duelist, the archer and the healer. The
// user, 2026-12-05: "can go ahead and develop all three planned characters and give moves". Each has a way of
// pressing no one else has and a gauge of their own (docs/plan/done/06):
//
//   The duelist: quick uneven strings, a press a blow. His cuts in time leave MARKS on an enemy (up to 5, shown
//   over it); his finishers take them all and hit harder for each.
//   The archer: hold the key as she draws, let go at the peak. Clean releases build STEADY (up to 4): each
//   point adds to her shots, a full gauge makes the next clean shot a sure crit. A missed release loses it.
//   The healer: tolls of her lantern's bells, a press a toll, in an even beat. Tolls in time build RESONANCE (up
//   to 5): her mends grow with it, and as each of her turns comes the lowest of the party is mended a little.
//
// New blow fields (engine.js): mark n (Marks left), reap k (+k per Mark, takes them), sureAt n (a sure crit on
// that many Marks), plateCut k (ignores that share of Plate), healParty, cleanse, bless n, raise k, spendChime.

// Bright Noon suppresses the raise on both songs in fightResolve. The live
// fighter can have different upgrades from the ones on the equipment page.
function brightNoonOn() {
  if (typeof App !== 'undefined' && App.screen === 'fight' && App.F?.turn?.kind === 'healer') return !!modsOf(App.F, App.F.turn).upNoon;
  return typeof Ups !== 'undefined' && typeof Levels !== 'undefined' && typeof Bank !== 'undefined' && !!Bank.story?.ups?.healer && Ups.has('healer', 'brightNoon');
}

// (v0.57.2) his flourish after a sweep (Passata, Remise, Tierce): a twirl of the blade overhead and the point brought up
// before his face, a glint off it (the move's flourish time), then home. It starts once the last cut's follow-through is
// done (the axel's lands at 0.22); laid over it, the twirl got two frames and jumped.
const DS_FLOURISH = [[0.34, 'flA', 0.12, 'out'], [0.42, 'flB', 0.06], [0.49, 'flA', 0.05], [0.6, 'flC', 0.08, 'in'], [0.92, 'home', 0.24]];
Object.assign(MOVES, {
  // ================================================================ the duelist
  // Passata: his basic string. Two thrusts, a breath, a falling cut and a thrust over it. Uneven on purpose:
  // the gap before the cut is the one to learn.
  duelChain: {
    name: 'Passata', who: 'duelist', reach: 44, hint: 'Strike one enemy up to 4 times. A miss ends the chain.', note: 'Each clean hit adds 1 Mark.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.5, input: 'press', wt: 3, str: 0.55, mark: 1, wind: -0.16, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.16, 'flG', 0.08], [0, 'fl', 0.045, 'in'], [0.1, 'flF', 0.05, 'out']] },          // (v0.89.1, plan 43: whole-body moves, not pokes: a flèche, a drop under their guard, a turning cut, a dive)
      { at: 0.86, input: 'press', wt: 3, str: 0.55, mark: 1, wind: -0.14, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.13, 'psG', 0.07], [0, 'ps', 0.045, 'in'], [0.12, 'psF', 0.06, 'out']] },
      { at: 1.36, input: 'press', wt: 5, str: 0.8, mark: 1, wind: -0.24, sfx: 'windB', spin: true, turn: 0.24,
        keys: [[-0.26, 'spG', 0.08, 'out'], [-0.16, 'spB', 0.04], [-0.09, 'spMid', 0.04], [0, 'sp', 0.045, 'in'], [0.11, 'spF', 0.06, 'out']],
        slash: { a0: 120, a1: -50, r: 40, w: 6 } },
      { at: 1.72, input: 'press', wt: 5, str: 0.9, mark: 1, wind: -0.14, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.15, 'axCr', 0.05], [-0.06, 'dvA', 0.08, 'out'], [0, 'dv', 0.05, 'in'], [0.12, 'dvF', 0.07, 'out']] },
    ],
    tail: [[0.24, 'settle', 0.1], [0.46, 'home', 0.2]], end: 0.5,
    cutTail: [[0.3, 'slip', 0.1], [0.48, 'settle', 0.12], [0.72, 'home', 0.2]], cutEnd: 0.74,          // (v0.57.2: after the follow-through)
  },
  // (v0.27.2) The sweep (his basic attack masked). The user: "like tidus? where the mark goes back and forth and
  // you gotta time it in the center, but it gets faster and faster", then "make him apply marks on the q press,
  // and if you land it in a certain small, perfecto zone, you get a golden mark instead of a normal purple mark?
  // that way the 'E out' isnt needed". A needle swings across a bar and crosses the middle as each thrust lands,
  // sooner each time (partyfx.js draws it). A clean Q lays a Mark on the enemy; one in the perfect zone (the
  // middle PERFECT_K of the clean window) lays a golden one, worth GOLD_MARK when spent; a good Q hits but marks
  // nothing; a miss ends the string. The last is a heavier thrust. Filling the enemy with Marks takes his mask off.
  duelString: {
    name: 'Passata', who: 'duelist', reach: 44, sweep: true, markBuild: true,
    hint: 'Strike one enemy up to 4 times. A miss ends the chain.', note: 'Land the last hit cleanly to add 1 Mark. Hit every key Clean for one more hit.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.55, input: 'q', wt: 3, str: 0.72, mark: 0, wind: -0.18, sfx: 'windA', thrust: true, lunge: true, glide: true,
        keys: [[-0.2, 'glG', 0.08], [0, 'gl', 0.05, 'in'], [0.12, 'glF', 0.08, 'out']] },
      { at: 1.07, input: 'q', wt: 3, str: 0.72, mark: 0, wind: -0.22, sfx: 'windB', spin: true, twirl: 0.34,
        keys: [[-0.34, 'spA', 0.02], [-0.25, 'spB', 0.02], [-0.17, 'spTk', 0.02], [-0.1, 'spTkB', 0.02], [-0.05, 'spTk', 0.02], [0, 'spCut', 0.04, 'in'], [0.16, 'spCutF', 0.1, 'out']],
        slash: { a0: 200, a1: -10, r: 48, w: 8 } },
      { at: 1.53, input: 'q', wt: 3, str: 0.72, mark: 0, wind: -0.16, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.24, 'baG', 0.06], [-0.12, 'baHop', 0.06, 'out'], [0, 'ba', 0.035, 'in'], [0.12, 'baF', 0.07, 'out']] },
      { at: 2.06, input: 'q', wt: 6, str: 1.25, mark: 1, wind: -0.16, sfx: 'windC', leap: true, axel: true,
        keys: [[-0.3, 'axCr', 0.06], [-0.24, 'axA', 0.05, 'out'], [-0.19, 'axB', 0.02], [-0.15, 'axA2', 0.02], [-0.11, 'axB2', 0.02], [-0.07, 'axA3', 0.02], [-0.04, 'axB', 0.02], [0, 'axL', 0.035, 'in'], [0.22, 'axF', 0.1, 'out']],
        slash: { a0: -100, a1: 60, r: 46, w: 9 } },
    ],
    // (v0.29.2) a twirl of the blade overhead and the point brought up before his face, a glint off it, then home
    tail: DS_FLOURISH, end: 0.96, flourish: 0.6,
    cutTail: [[0.3, 'slip', 0.1], [0.48, 'settle', 0.12], [0.72, 'home', 0.2]], cutEnd: 0.74,          // (v0.57.2: after the follow-through)
  },
  // (v0.27.0) Unmasked, his basic is the old fixed string, and it leaves no Marks (a stand-in until the user
  // chooses how his unmasked moves are pressed)
  duelChainBare: null,
  // Feint (Swift): a false start, then the real thrust a beat late. In time it wrong-foots them: their next
  // turn is pushed back, and two Marks.
  feint: {
    name: 'Feint', who: 'duelist', reach: 44, cost: 1, delay: 0.6, kind: 'press',
    hint: 'Wait for the real thrust. Land one light hit to delay an enemy.',
    note: 'A good hit adds 1 Mark and delays the enemy. A clean hit adds 2 and delays it longer.',
    lead: [[0.08, 'ready', 0.07], [0.24, 'dash', 0.15, 'out']],
    blows: [
      { at: 0.98, input: 'press', wt: 5, str: 1.3, mark: 2, push: { clean: 1.1, good: 0.55 }, wind: -0.5,          // (v0.87.3: was 0.35/0.15)
      sfx: 'windA', thrust: true,
        lunge: true, sham: 0.52, turn: 0.2,          // (v0.89.1, plan 43: sham, when the false thrust is thrown)
        keys: [[-0.6, 'fnG', 0.1], [-0.52, 'fnA', 0.06, 'in'], [-0.44, 'fnA', 0.05], [-0.28, 'fnB', 0.14, 'out'], [-0.17, 'fnC', 0.07], [-0.08, 'psG', 0.05], [0, 'ps', 0.045, 'in'], [0.12, 'psF', 0.07, 'out']] },
    ],
    tail: [[0.22, 'settle', 0.1], [0.42, 'home', 0.18]], end: 0.44,
  },
  // (v0.28.0) The user: "For now, let's give him 2 mark application moves, one that gives 2 marks, one that gives 3
  // marks. the space for the golden mark can change based on the move maybe?" Both are sweeps like his basic
  // (partyfx.js draws the needle), each crossing a Mark, the gold core a golden one; they differ in how.
  // Remise: two slow crossings, a wide gold core (perfectK). The steady one.
  remise: {
    name: 'Remise', who: 'duelist', reach: 44, cost: 1, delay: 0.8, kind: 'press', sweep: true, markBuild: true, perfectK: 0.55,
    hint: 'Two quick strikes deal medium damage to one enemy. A miss ends the chain.',
    note: 'Each clean hit adds 1 Mark. The wider gold zone makes golden Marks easier to land.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.7, input: 'q', wt: 4, str: 0.98, mark: 1, wind: -0.18, sfx: 'windA', thrust: true, lunge: true, glide: true,
        keys: [[-0.3, 'glG', 0.08], [0, 'gl', 0.05, 'in'], [0.12, 'glF', 0.08, 'out']] },
      { at: 1.36, input: 'q', wt: 5, str: 1.17, mark: 1, wind: -0.22, sfx: 'windB', spin: true, twirl: 0.48,
        keys: [[-0.48, 'spA', 0.02], [-0.37, 'spB', 0.02], [-0.27, 'spA', 0.02], [-0.19, 'spB', 0.02], [-0.13, 'spTk', 0.02], [-0.085, 'spTkB', 0.02], [-0.045, 'spTk', 0.02], [0, 'spCut', 0.04, 'in'], [0.16, 'spCutF', 0.1, 'out']],
        slash: { a0: 200, a1: -10, r: 48, w: 8 } },
    ],
    // (v0.29.2) a twirl of the blade overhead and the point brought up before his face, a glint off it, then home
    tail: DS_FLOURISH, end: 0.96, flourish: 0.6,
    cutTail: [[0.3, 'slip', 0.1], [0.48, 'settle', 0.12], [0.72, 'home', 0.2]], cutEnd: 0.74,          // (v0.57.2: after the follow-through)
  },
  // Tierce: three quick crossings, a narrow gold core, and the mark moves: each crossing is judged at a different
  // place on the bar (zone: where, as a share of the half-bar), so the eye has to go there first.
  tierce: {
    name: 'Tierce', who: 'duelist', reach: 44, cost: 2, delay: 1.0, kind: 'press', sweep: true, markBuild: true, perfectK: 0.45,
    hint: 'Three thrusts deal heavy damage to one enemy. A miss ends the chain.',
    note: 'Each clean hit adds 1 Mark. Watch the gold zone move between hits.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.62, input: 'q', zone: -0.5, wt: 4, str: 0.88, mark: 1, wind: -0.16, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.26, 'baG', 0.06], [-0.12, 'baHop', 0.06, 'out'], [0, 'ba', 0.035, 'in'], [0.12, 'baF', 0.07, 'out']] },
      { at: 1.06, input: 'q', zone: 0.55, wt: 4, str: 0.88, mark: 1, wind: -0.2, sfx: 'windB', spin: true, twirl: 0.26, low: true,
        keys: [[-0.26, 'siA', 0.02], [-0.2, 'siB', 0.02], [-0.14, 'siA', 0.02], [-0.08, 'siB', 0.02], [0, 'spCut', 0.04, 'in'], [0.1, 'spCutF', 0.06, 'out']],
        slash: { a0: 190, a1: 0, r: 46, w: 8 } },
      { at: 1.58, input: 'q', zone: -0.15, wt: 6, str: 1.31, mark: 1, wind: -0.16, sfx: 'windC', leap: true, axel: true,
        keys: [[-0.3, 'axCr', 0.06], [-0.24, 'axA', 0.05, 'out'], [-0.19, 'axB', 0.02], [-0.15, 'axA2', 0.02], [-0.11, 'axB2', 0.02], [-0.07, 'axA3', 0.02], [-0.04, 'axB', 0.02], [0, 'axL', 0.035, 'in'], [0.22, 'axF', 0.1, 'out']],
        slash: { a0: -100, a1: 60, r: 46, w: 9 } },
    ],
    // (v0.29.2) a twirl of the blade overhead and the point brought up before his face, a glint off it, then home
    tail: DS_FLOURISH, end: 0.96, flourish: 0.6,
    cutTail: [[0.3, 'slip', 0.1], [0.48, 'settle', 0.12], [0.72, 'home', 0.2]], cutEnd: 0.74,          // (v0.57.2: after the follow-through)
  },
  // (v0.28.1) The user: "i want the chargeup to be at the start, so maybe the camera zooms into him, or something
  // and he takes a pose, and then we do the charge up". Each of these opens with him drawing the blade back along
  // his cheek where he stands (hfCoil) while the camera closes in on him (View.strK), and holds it through the keys.
  // Coup: his finisher, now a key string (the user: "the Auron idea of you have a string of buttons and you gotta
  // press them all in the right order and then the animation plays. If you can't press them all in the right order
  // within the time limit, it deals reduced damage"). He stands en garde while the keys are pressed (more keys the
  // more Marks it spends: engine.js STR_*); the last key sends him in, the blade drawn back along his cheek and
  // through. It takes every Mark and hits harder for each; on four or more, a full string is a sure crit.
  coup: {
    name: 'Coup', who: 'duelist', reach: 46, cost: 2, delay: 1.2, kind: 'press', string: true, noCut: true, blink: 1.91,
    hint: 'Spend all Marks on one enemy. The last thrust gains 50% damage per Mark.',
    note: 'With 4 or more Marks, finish the key sequence for a guaranteed critical hit.',
    lead: [[0.08, 'ready', 0.07], [0.42, 'hfCoil', 0.26]],
    blows: [
      { at: 0.5, input: 'string', beat: true, wt: 0, keys: [[0, 'hfCoil', 0.05]] },
      { at: 0.92, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 4 },
        keys: [[-0.035, 'fxG', 0.02], [0, 'fxT', 0.03, 'in']] },
      { at: 1.07, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -8 },
        keys: [[-0.035, 'fxGb', 0.02], [0, 'fxTb', 0.03, 'in']] },
      { at: 1.2, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 78 },
        keys: [[-0.035, 'fxUp', 0.02], [0, 'fxDv', 0.03, 'in']] },
      { at: 1.31, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -34 },
        keys: [[-0.035, 'fxGb', 0.02], [0, 'fxRise', 0.03, 'in']] },
      { at: 1.4, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 32 },
        keys: [[-0.035, 'fxHi', 0.02], [0, 'fxLo', 0.03, 'in']] },
      { at: 1.48, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -28, dy: -6 },
        keys: [[-0.035, 'fxHiB', 0.02], [0, 'fxLoB', 0.03, 'in']] },
      { at: 1.55, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 14, dy: 4 },
        keys: [[-0.035, 'fxG', 0.02], [0, 'fxT', 0.03, 'in']] },
      // (v0.29.1) through, the skid to a stop, the blade brought up and flicked down: the hanging cuts burst as the
      // flick ends (pop: seconds after the blow). (v0.29.3) He holds still 0.75 s with every cut hanging, raises the
      // blade slowly, then flicks: the user wanted the delayed burst to wait longer, for the drama
      { at: 2.12, input: 'auto', wt: 10, str: 1.25, reap: 0.5, sureAt: 4, wind: -0.5, sfx: 'windC', thrust: true, lunge: true, pass: true, pop: 1.41,
        keys: [[-0.5, 'coupG', 0.02], [0, 'coup', 0.04, 'in'], [0.05, 'coupRun', 0.035, 'in'], [0.24, 'coupSk', 0.19, 'out'], [0.38, 'coupSt', 0.14], [1.35, 'coupFlG', 0.4, 'out'], [1.41, 'coupFl', 0.06, 'in']] },
    ],
    tail: [[0.3, 'ready', 0.14]], end: 2.31,
  },
  // (v0.28.1) Rend and Expose are key strings too, like Coup: every Mark-spending move takes its keys first, and
  // then plays out on its own, in slow motion as it strikes (partyfx.js spendSet).
  // Rend: a cut across and a cut back that opens the Marks: the enemy bleeds as its turns come (engine.js BLEED_*),
  // through any armour, and each golden Mark breaks one of its plates.
  rend: {
    name: 'Rend', who: 'duelist', reach: 44, cost: 2, delay: 1.1, kind: 'press', string: true, noCut: true, blink: 0.5,
    hint: 'Spend all Marks to make one enemy bleed for 3 turns.',
    note: 'Each Mark increases bleed damage. Each golden Mark adds 1 turn.',
    lead: [[0.08, 'ready', 0.07], [0.42, 'hfCoil', 0.26]],
    blows: [
      { at: 0.5, input: 'string', beat: true, wt: 0, keys: [[0, 'hfCoil', 0.05]] },
      { at: 0.92, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 38, red: 1 },
        keys: [[-0.035, 'fxHi', 0.02], [0, 'fxLo', 0.03, 'in']] },
      { at: 1.06, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -38, red: 1 },
        keys: [[-0.035, 'fxHiB', 0.02], [0, 'fxLoB', 0.03, 'in']] },
      { at: 1.18, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 30, red: 1, dy: -8 },
        keys: [[-0.035, 'fxHi', 0.02], [0, 'fxLo', 0.03, 'in']] },
      { at: 1.28, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -30, red: 1, dy: -8 },
        keys: [[-0.035, 'fxHiB', 0.02], [0, 'fxLoB', 0.03, 'in']] },
      { at: 1.37, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: 46, red: 1, dy: 6 },
        keys: [[-0.035, 'fxHi', 0.02], [0, 'fxLo', 0.03, 'in']] },
      { at: 1.45, input: 'auto', wt: 2, str: 0.1, wind: -0.04, sfx: 'whoosh', blink: true, line: { a: -46, red: 1, dy: 6 },
        keys: [[-0.035, 'fxHiB', 0.02], [0, 'fxLoB', 0.03, 'in']] },
      { at: 2.05, input: 'auto', wt: 8, str: 1.0, rend: BLEED_K, wind: -0.5, sfx: 'windC', spin: true, twirl: 0.3,
        keys: [[-0.5, 'spA', 0.02], [-0.3, 'spB', 0.02], [-0.23, 'spTk', 0.02], [-0.16, 'spTkB', 0.02], [-0.09, 'spTk', 0.02], [0, 'spCut', 0.04, 'in'], [0.12, 'spCutF', 0.08, 'out']],
        slash: { a0: 200, a1: -10, r: 50, w: 10 } },
    ],
    tail: [[0.24, 'ready', 0.12]], end: 0.8,
  },
  // Expose: a beat on their blade, and the point into the gap it opens. The Marks become crits for his next attacks.
  expose: {
    name: 'Expose', who: 'duelist', reach: 44, cost: 1, delay: 0.8, kind: 'press', string: true, noCut: true, blink: 0.4,
    hint: "Spend all Marks to stop one enemy from dodging for 2 turns.",
    note: 'Finish the keys for +20% crit per Mark on 2 attacks. Gold boosts crit damage.',
    lead: [[0.08, 'ready', 0.07], [0.42, 'hfCoil', 0.26]],
    blows: [
      { at: 0.5, input: 'string', beat: true, wt: 0, keys: [[0, 'hfCoil', 0.05]] },
      { at: 0.92, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, thrust: true, keys: [[-0.04, 'fxPt', 0.02], [0, 'fxPt', 0.02]] },
      { at: 1.06, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, keys: [[-0.04, 'fxPtB', 0.02], [0, 'fxPtB', 0.02]] },
      { at: 1.18, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, keys: [[-0.04, 'fxPtUp', 0.02], [0, 'fxPtUp', 0.02]] },
      { at: 1.29, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, thrust: true, keys: [[-0.04, 'fxPt', 0.02], [0, 'fxPt', 0.02]] },
      { at: 1.38, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, keys: [[-0.04, 'fxPtB', 0.02], [0, 'fxPtB', 0.02]] },
      { at: 1.46, input: 'auto', wt: 2, str: 0.07, wind: -0.04, sfx: 'windA', blink: true, tap: true, keys: [[-0.04, 'fxPtUp', 0.02], [0, 'fxPtUp', 0.02]] },
      { at: 2.02, input: 'auto', wt: 4, str: 0.6, expose: 1, wind: -0.4, sfx: 'windA', thrust: true, lunge: true,
        keys: [[-0.42, 'xBaG', 0.02], [-0.14, 'xBaHop', 0.08, 'out'], [0, 'ba', 0.035, 'in'], [0.12, 'baF', 0.07, 'out']] },
    ],
    tail: [[0.2, 'ready', 0.1]], end: 0.66,
  },
  // Blade Waltz: six blows in threes, ONE two three, ONE two three. A Mark for each clean one.
  waltz: {
    name: 'Blade Waltz', who: 'duelist', reach: 44, cost: 3, delay: 1.2, power: 1.28, kind: 'press',
    hint: 'Six quick cuts deal heavy damage to one enemy. A miss ends the chain.',
    note: 'Each clean hit adds 1 Mark.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.5, input: 'press', wt: 3, str: 0.6, mark: 1, wind: -0.16, sfx: 'windA', thrust: true, lunge: true, glide: true,          // (v0.89.1, plan 43: danced round them: a glide, a turn, a rising cut that carries him over their head; the same from behind, and back over)
        keys: [[-0.16, 'glG', 0.08], [0, 'gl', 0.045, 'in'], [0.09, 'glF', 0.05, 'out']] },
      { at: 0.82, input: 'press', wt: 3, str: 0.6, mark: 1, wind: -0.12, sfx: 'windB', spin: true, turn: 0.2,
        keys: [[-0.12, 'spA', 0.04], [-0.08, 'spB', 0.04], [-0.04, 'spTk', 0.04], [0, 'spCut', 0.04, 'in'], [0.1, 'spCutF', 0.06, 'out']] },
      { at: 1.14, input: 'press', wt: 5, str: 0.96, mark: 1, wind: -0.12, sfx: 'windB', rise: true,
        keys: [[-0.08, 'riG', 0.08], [0, 'ri', 0.045, 'in'], [0.07, 'riF', 0.05, 'out'], [0.2, 'wzUp', 0.12, 'out'], [0.36, 'wzDn', 0.13, 'in']],
        slash: { a0: -150, a1: 60, r: 40, w: 6 } },
      { at: 1.7, input: 'press', wt: 3, str: 0.6, mark: 1, wind: -0.2, sfx: 'windA', thrust: true, lunge: true, glide: true,
        keys: [[0, 'wzGl', 0.06, 'in'], [0.09, 'wzGlF', 0.05, 'out']] },
      { at: 2.02, input: 'press', wt: 3, str: 0.6, mark: 1, wind: -0.12, sfx: 'windB', spin: true, turn: 0.2,
        keys: [[-0.12, 'wzA', 0.04], [-0.08, 'wzB', 0.04], [-0.04, 'wzTk', 0.04], [0, 'wzCut', 0.04, 'in'], [0.09, 'wzCutF', 0.05, 'out']] },
      { at: 2.34, input: 'press', wt: 6, str: 1.08, mark: 1, wind: -0.12, sfx: 'windC', leap: true, axel: true,
        keys: [[-0.11, 'wzX1', 0.05, 'out'], [-0.07, 'wzX2', 0.04], [-0.04, 'wzX3', 0.03], [0, 'axL', 0.04, 'in'], [0.18, 'axF', 0.1, 'out']],
        slash: { a0: 120, a1: -50, r: 40, w: 7 } },
    ],
    tail: [[0.26, 'settle', 0.12], [0.5, 'home', 0.2]], end: 0.54,
    cutTail: [[0.3, 'slip', 0.1], [0.48, 'settle', 0.12], [0.72, 'home', 0.2]], cutEnd: 0.74,          // (v0.57.2: after the follow-through)
  },
  // Crescent Veil: a flat sweep through the front enemy that carries through all of them, then a rising cut.
  // A Mark on each enemy for each clean one. (v0.28.0: out of his list for now; he is single target)
  veil: {
    name: 'Crescent Veil', who: 'duelist', reach: 46, cost: 3, delay: 1.2, kind: 'press', all: true,
    hint: 'Sweep through all enemies twice for medium damage. A miss ends the chain.',
    note: 'Each clean sweep adds 1 Mark to every enemy.',
    lead: [[0.08, 'ready', 0.07], [0.26, 'dash', 0.16, 'out']],
    blows: [
      { at: 0.62, input: 'press', wt: 5, str: 0.7, mark: 1, wind: -0.24, sfx: 'windB', veil: 1,
        spin: true, turn: 0.24,
        keys: [[-0.26, 'spG', 0.1, 'out'], [-0.16, 'spB', 0.04], [-0.09, 'spTk', 0.04], [0, 'spCut', 0.045, 'in'], [0.12, 'spCutF', 0.08, 'out']],          // (v0.89.1, plan 43: turned into it)
        slash: { a0: 175, a1: -20, r: 44, w: 7 } },
      { at: 1.12, input: 'press', wt: 7, str: 1.0, mark: 1, wind: -0.24, sfx: 'windC', veil: 2,
        rise: true,
        keys: [[-0.2, 'riG', 0.12], [0, 'ri', 0.045, 'in'], [0.12, 'riF', 0.08, 'out']],
        slash: { a0: -150, a1: 60, r: 42, w: 8 } },
    ],
    tail: [[0.28, 'settle', 0.12], [0.52, 'home', 0.2]], end: 0.56,
    cutTail: [[0.22, 'slip', 0.1], [0.4, 'settle', 0.12], [0.64, 'home', 0.2]], cutEnd: 0.66,
  },
  // Last Curtain: his first ultimate, kept modest. The salute (one key), four thrusts in a run, then he turns
  // his back, bows, and cuts without looking: that last one takes the Marks the thrusts left.
  // (v0.89.1, plan 43) Staged: a bow to the house; four thrusts from four sides, each that lands dropping one fold of a
  // violet curtain behind them (fold, partyfx.js dCurtain); he walks off through them, bows with his back turned, and the
  // cut over his shoulder opens the whole curtain from end to end. No time, key or number is changed.
  lastCurtain: {
    name: 'Last Curtain', who: 'duelist', reach: 44, cost: 6, delay: 1.6, power: ULT_POWER.duelist, kind: 'ult', ult: true, noCut: true, keyed: true, ultWord: 'THRUST',
    hint: 'Press once to start, then as the mask reaches each key. Five hits for massive damage.',
    note: 'Clean hits build Marks. The last hit spends them all for +30% damage per Mark.',
    dashAt: 1.4,
    qte: { groups: [[0], [1, 2, 3, 4], [5]] },
    lead: [[0.14, 'ulCall', 0.12]],
    blows: [
      { at: 0.62, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge',
        keys: [[-0.05, 'ulCall', 0.04], [0, 'ulCall', 0.02, 'in'], [0.36, 'lcOp', 0.24], [0.62, 'lcOp', 0.1], [0.82, 'hfCoil', 0.16]] },
      { at: 1.98, input: 'press', wt: 4, str: 0.7, mark: 1, wind: -0.16, sfx: 'windA', ult: 'cut', thrust: true, lunge: true, glide: true, fold: 1,
        keys: [[-0.3, 'dash', 0.18, 'in'], [-0.12, 'flG', 0.08], [0, 'gl', 0.045, 'in'], [0.09, 'glF', 0.05, 'out']] },
      { at: 2.26, input: 'press', wt: 4, str: 0.7, mark: 1, wind: -0.1, sfx: 'windA', ult: 'cut', thrust: true, lunge: true, blink: true, fold: 2,
        keys: [[-0.1, 'lcPsG', 0.02], [0, 'lcPs', 0.045, 'in'], [0.1, 'lcPsF', 0.05, 'out']] },
      { at: 2.54, input: 'press', wt: 4, str: 0.7, mark: 1, wind: -0.1, sfx: 'windA', ult: 'cut', tap: true, blink: true, fold: 3,
        keys: [[-0.1, 'lcDvG', 0.02], [0, 'fxPtUp', 0.06, 'in'], [0.08, 'fxPtUp', 0.04, 'out']] },
      { at: 2.82, input: 'press', wt: 4, str: 0.7, mark: 1, wind: -0.1, sfx: 'windA', ult: 'cut', thrust: true, lunge: true, blink: true, fold: 4,
        keys: [[-0.1, 'xBaHop', 0.02], [0, 'ba', 0.045, 'in'], [0.12, 'baF', 0.06, 'out'], [0.22, 'lcGo', 0.06, 'in'], [0.42, 'coupSk', 0.18, 'out']] },
      { at: 4.0, input: 'press', wt: 14, str: 2.2, reap: 0.3, wind: -0.3, sfx: 'windC', ult: 'fall',
        keys: [[-0.5, 'lcBow', 0.24], [-0.22, 'lcBowB', 0.2], [-0.06, 'lcG', 0.14, 'out'], [0, 'lcFin', 0.05, 'in'], [0.14, 'lcFinF', 0.11, 'out']] },
    ],
    tail: [[0.5, 'lcEnd', 0.22], [0.84, 'home', 0.24]], end: 0.86,
  },

  // ================================================================ the archer
  // Every shot of hers is a hold: the key goes down as she draws and comes up as the arrowhead flares.
  // Loose: her basic attack. A quick arrow, then a full draw.
  bowShot: {
    name: 'Loose', who: 'archer', ranged: true, noCut: true, hint: 'Fire twice at one enemy.', note: 'Each clean shot adds 1 Steady for +8% damage. At full Steady the next clean shot crits. Make both shots Clean for one more hit.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 0.86, input: 'hold', wt: 5, str: 1.2, wind: -0.62, sfx: 'draw', arrow: 1,
        keys: [[-0.56, 'draw', 0.14], [-0.05, 'full', 0.45], [0, 'loose', 0.045, 'in'], [0.1, 'looseF', 0.06, 'out']] },
      { at: 2.0, input: 'hold', wt: 8, str: 1.9, wind: -0.8, sfx: 'draw', arrow: 2,
        keys: [[-0.9, 'nock', 0.08], [-0.7, 'draw', 0.2], [-0.05, 'full', 0.6], [0, 'loose', 0.045, 'in'], [0.12, 'looseF', 0.07, 'out']] },
    ],
    tail: [[0.28, 'settle', 0.14], [0.5, 'idle', 0.2]], end: 0.54,
  },
  // Pinning Shot (Swift): a low arrow through the foot. In time, its next turn is pushed back.
  pinShot: {
    name: 'Pinning Shot', who: 'archer', ranged: true, cost: 1, delay: 0.6, kind: 'hold',
    hint: 'Pin one enemy for medium damage.',
    note: 'A good shot delays its next turn. A clean shot delays it longer.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 0.8, input: 'hold', wt: 6, str: 1.69, push: { clean: 0.9, good: 0.45 },          // (v0.87.3: was 0.45/0.2)
      wind: -0.56, sfx: 'draw', arrow: 1, low: true,
        keys: [[-0.5, 'drawLo', 0.14], [-0.05, 'fullLo', 0.4], [0, 'looseLo', 0.045, 'in'], [0.1, 'looseLoF', 0.06, 'out']] },
    ],
    tail: [[0.26, 'settle', 0.12], [0.46, 'idle', 0.18]], end: 0.5,
  },
  // Gale Shot: an arrow with the wind wound round it. In time the wind stays at her back: Haste.
  galeShot: {
    name: 'Gale Shot', who: 'archer', ranged: true, cost: 2, delay: 1, power: 1.25, kind: 'hold', el: 'wind',
    hint: 'One heavy shot rides the wind.',
    note: 'Give Tess Haste for 1 turn on a good shot or 2 on a clean shot.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.2, input: 'hold', wt: 8, str: 2.08, mag: 1.56, haste: { clean: 2, good: 1 }, wind: -0.9, sfx: 'draw', arrow: 2, gale: true,
        keys: [[-0.86, 'draw', 0.18], [-0.45, 'full', 0.34], [-0.05, 'galeFull', 0.38], [0, 'galeLoose', 0.045, 'in'], [0.16, 'galeLand', 0.1, 'in']] },          // (v0.89.1, plan 43: sinking further into the draw; the shot lifts her off her feet)
    ],
    tail: [[0.3, 'settle', 0.14], [0.52, 'idle', 0.2]], end: 0.56,
  },
  // Heartseeker (Heavy): down on one knee, the longest draw she has. The arrow goes through plate.
  heartseeker: {
    name: 'Heartseeker', who: 'archer', ranged: true, cost: 3, delay: 1.4, kind: 'hold',
    hint: "One heavy shot pierces a single enemy's armor.",
    note: "Pierces half of Plate, or all if Studied. A clean shot inflicts Poison for 2 turns. Existing Poison keeps its duration.",
    lead: [[0.14, 'nock', 0.12], [0.36, 'knDraw', 0.2]],
    blows: [
      { at: 1.8, input: 'hold', wt: 18, str: 4.76, mag: 0.84, plateCut: 0.5, studiedCut: 1, cleanOnly: true, inflict: { id: 'poison', n: 2, primary: true, noRefresh: true }, wind: -1.3, sfx: 'draw', arrow: 3,
        keys: [[-1.2, 'knDraw', 0.1], [-0.6, 'knFull', 0.55], [-0.05, 'knFullB', 0.5], [0, 'knLoose', 0.045, 'in'], [0.1, 'knKick', 0.07, 'out'], [0.36, 'knLooseF', 0.18]] },
    ],
    tail: [[0.4, 'settle', 0.2], [0.64, 'idle', 0.2]], end: 0.68,
  },
  // Arrow Rain: one release, aimed at the sky; then three flights fall on every enemy by themselves, each as
  // good as the release.
  arrowRain: {
    name: 'Arrow Rain', who: 'archer', ranged: true, cost: 3, delay: 1.2, power: 1.16, kind: 'hold', all: true, noCut: true,
    hint: 'Rain 3 volleys on all enemies. Flying enemies take full damage.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.1, input: 'hold', beat: true, wt: 0, wind: -0.8, sfx: 'draw', arrow: 0, sky: true,
        keys: [[-0.76, 'drawUp', 0.18], [-0.05, 'fullUp', 0.65], [0, 'looseUp', 0.045, 'in'], [0.14, 'looseUpF', 0.08, 'out']] },
      { at: 1.9, input: 'auto', from: 0, wt: 4, str: 0.72, rain: 1, shaft: true, body: true, keys: [[-0.3, 'rnUp', 0.2, 'out'], [0, 'rnDn', 0.07, 'in']] },          // (v0.89.1, plan 43: she calls them down)
      { at: 2.08, input: 'auto', from: 0, wt: 4, str: 0.72, rain: 2, shaft: true, body: true, keys: [[-0.08, 'rnDn', 0.06], [0, 'rnDn2', 0.04, 'in']] },
      { at: 2.26, input: 'auto', from: 0, wt: 5, str: 0.84, rain: 3, shaft: true, body: true, keys: [[-0.08, 'rnDn', 0.08], [0, 'rnDn2', 0.04, 'in'], [0.16, 'settle', 0.12]] },
    ],
    tail: [[0.3, 'idle', 0.2]], end: 0.4,
  },
  // (v0.44.0, plan 13 section 3c) Study: she watches one enemy down the shaft, then lets fly. A clean release studies it
  // for the rest of the fight; anything else is a weak arrow that studies nothing.
  study: {
    name: 'Study', who: 'archer', ranged: true, cost: 1, delay: 0.8, kind: 'hold',
    hint: 'Land a clean shot to Study one enemy. Light damage.',
    note: 'If Tess sees the Studied enemy use a Lore move, she learns the move after a win.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.1, input: 'hold', wt: 4, str: 0.6, study: true, wind: -0.8, sfx: 'draw', arrow: 1,
        keys: [[-0.7, 'draw', 0.2], [-0.05, 'full', 0.6], [0, 'loose', 0.045, 'in'], [0.1, 'looseF', 0.06, 'out']] },
    ],
    tail: [[0.28, 'settle', 0.14], [0.5, 'idle', 0.2]], end: 0.54,
  },
  // (v0.44.0) Her lore: moves she learned by watching monsters, done her way, with her bow (LORE below)
  // Gore Shot (the tusker's gore): down on one knee, one heavy arrow into one enemy. (v0.57.2: was through every
  // enemy, the same job as Piercing Shot; now the one that breaks a single foe open.)
  goreShot: {
    name: 'Gore Shot', who: 'archer', lore: 'tusker', ranged: true, cost: 3, delay: 1.3, power: 1.2, kind: 'hold',
    hint: 'One shot deals medium damage and builds stagger quickly.',
    note: 'A clean shot makes the enemy Vulnerable for 2 turns. Vulnerable enemies take 30% more damage.',
    lead: [[0.14, 'nock', 0.12], [0.36, 'goreCr', 0.2]],
    blows: [
      { at: 1.7, input: 'hold', wt: 22, str: 2.4, wind: -1.2, sfx: 'draw', arrow: 3, gore: true, inflict: { id: 'vuln', n: 2 }, cleanOnly: true,
        keys: [[-1.1, 'goreCr', 0.1], [-0.05, 'goreFull', 1.0], [0, 'goreLoose', 0.045, 'in'], [0.2, 'goreLooseF', 0.12, 'out']] },
    ],
    tail: [[0.4, 'settle', 0.2], [0.64, 'idle', 0.2]], end: 0.68,
  },
  // Wingbeat (the duskwing's raking wings): a gust shot that hits them all and knocks their turns back.
  wingbeat: {
    name: 'Wingbeat', who: 'archer', lore: 'duskwing', ranged: true, cost: 2, delay: 1, kind: 'hold', all: true, el: 'wind',
    hint: 'Hit all enemies for light damage.',
    note: 'Time the release to delay them all.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.2, input: 'hold', wt: 6, str: 0.9, mag: 0.8, pushAll: 0.35, wind: -0.9, sfx: 'draw', arrow: 2, gale: true, wing: true,
        keys: [[-0.86, 'wingDraw', 0.18], [-0.05, 'wingFull', 0.6], [0, 'wingLoose', 0.045, 'in'], [0.2, 'wingLooseF', 0.12, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.14], [0.52, 'idle', 0.2]], end: 0.56,
  },
  // Stoneskin (the golem's stone body, seen in its haymaker): an arrow planted at an ally's feet, and the stone climbs them.
  stoneskin: {
    name: 'Stoneskin', who: 'archer', lore: 'golem', ranged: true, cost: 2, delay: 0.8, kind: 'hold', ally: true, noCut: true,
    hint: 'Time the release to give one ally Protect for 3 turns.',
    note: 'They take 33% less physical damage.',
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 0.8, input: 'hold', wt: 0, grant: { id: 'protect' }, wind: -0.56, sfx: 'draw', stone: true,
        keys: [[-0.5, 'stoneDraw', 0.14], [-0.05, 'stoneFull', 0.4], [0, 'stoneLoose', 0.045, 'in'], [0.14, 'stoneLooseF', 0.1, 'out']] },
    ],
    tail: [[0.26, 'settle', 0.12], [0.46, 'idle', 0.18]], end: 0.5,
  },
  // Shell Ward (the Shell Beast's plates): an arrow into the sky that comes down as a ward over the whole party.
  shellWard: {
    name: 'Shell Ward', who: 'archer', lore: 'shellbeast', ranged: true, cost: 3, delay: 1.1, kind: 'hold', ally: true, party: true, noCut: true,
    hint: 'Shield the party with a ward for each ally.',
    note: "Each ward lasts until it breaks or Tess's next turn.",
    lead: [[0.12, 'nock', 0.1]],
    blows: [
      { at: 1.1, input: 'hold', wt: 0, ward: 2.6, wind: -0.8, sfx: 'draw', sky: true, shellw: true,
        keys: [[-0.76, 'shUp', 0.18], [-0.05, 'shFull', 0.65], [0, 'shLoose', 0.045, 'in'], [0.14, 'shLooseF', 0.08, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.14], [0.52, 'idle', 0.2]], end: 0.56,
  },
  // Falling Star: her first ultimate, kept modest. Two keys as she draws (the arrowhead catches light), four
  // arrows loosed in a run, a key each; the last, drawn long, comes down on them from above.
  fallingStar: {
    name: 'Falling Star', who: 'archer', ranged: true, cost: 6, delay: 1.6, power: ULT_POWER.archer, kind: 'ult', ult: true, noCut: true, keyed: true, ultWord: 'ARROW',
    hint: 'Five hits deal massive damage to one enemy. Press twice to draw, then as each square closes.',
    note: 'Time both charge keys for full power.',
    qte: { groups: [[0, 1], [2, 3, 4, 5], [6]] },
    lead: [[0.14, 'nock', 0.12]],
    blows: [
      { at: 0.56, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge', keys: [[-0.1, 'draw', 0.1], [0, 'draw', 0.02, 'in']] },
      { at: 0.82, input: 'press', beat: true, wt: 0, wind: -0.06, sfx: 'flare', ult: 'charge', keys: [[0, 'full', 0.1, 'in']] },
      { at: 2.1, input: 'press', wt: 4, str: 0.8, wind: -0.1, sfx: 'windA', ult: 'cut', arrow: 1, body: true, keys: [[0, 'loose', 0.045, 'in'], [0.08, 'looseF', 0.04, 'out']] },
      { at: 2.4, input: 'press', wt: 4, str: 0.8, wind: -0.1, sfx: 'windA', ult: 'cut', arrow: 1, body: true, keys: [[-0.1, 'full', 0.03], [0, 'loose', 0.045, 'in'], [0.08, 'looseF', 0.04, 'out']] },
      { at: 2.7, input: 'press', wt: 4, str: 0.8, wind: -0.1, sfx: 'windA', ult: 'cut', arrow: 1, body: true, keys: [[-0.1, 'fullLo', 0.03], [0, 'looseLo', 0.045, 'in'], [0.08, 'looseLoF', 0.04, 'out']] },
      { at: 3.0, input: 'press', wt: 4, str: 0.8, wind: -0.1, sfx: 'windA', ult: 'cut', arrow: 1, body: true, keys: [[-0.1, 'full', 0.03], [0, 'loose', 0.045, 'in'], [0.08, 'looseF', 0.04, 'out']] },
      // (v0.56.3: wind -1.05, was -0.5: the 1.1 s 'charge' swell peaked about 0.45 s after the star came down; now on it)
      { at: 4.2, input: 'press', wt: 14, str: 2.6, mag: 1.0, wind: -1.05, sfx: 'charge', ult: 'fall', star: true, body: true,
        keys: [[-0.78, 'drawUp', 0.2], [-0.5, 'fullUp', 0.26], [-0.44, 'looseUp', 0.045, 'in'], [0, 'looseUpF', 0.3, 'out']] },
    ],
    tail: [[0.5, 'settle', 0.2], [0.8, 'idle', 0.24]], end: 0.84,
  },

  // (v0.27.0) Lantern Song, her basic: the bell plays a rhythm of four (the call), and the player rings it back
  // a bar later from memory (Space on each note). Each clean answer adds a Resonance, which her heals spend.
  // The last answer sends the lantern's light at the enemy (light damage, by how well the song was answered).
  lanternToll: {
    name: 'Lantern Song', who: 'healer', ranged: true, noCut: true, hint: 'Strike one enemy with light.', note: 'Each clean note adds 1 Resonance. Each point boosts healing by 6%.',
    song: { start: 0.45, rest: 0.5, pats: [[0, 0.5, 0.75, 1.0], [0, 0.25, 0.5, 1.0], [0, 0.5, 1.0, 1.25], [0, 0.25, 0.75, 1.0]], notes: [[74, 78, 81, 86], [81, 78, 74, 78], [74, 76, 78, 81], [86, 81, 78, 74]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.95, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.45, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.7, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.95, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 3.35, input: 'auto', wt: 4, mag: 0.9, light: 2, body: true, keys: [[-0.12, 'sendG', 0.12, 'out'], [0, 'send', 0.08, 'in'], [0.18, 'sendF', 0.12, 'out']] },
    ],
    tail: [[0.3, 'settle', 0.14], [0.54, 'idle', 0.2]], end: 0.58,
  },
  // Mending Light: a call of three, answered, then light poured over one of the party. Spends 2 Resonance.
  mendLight: {
    name: 'Mending Light', who: 'healer', ranged: true, cost: 0, resCost: 2, delay: 0.8, kind: 'song', noCut: true, ally: true,
    hint: 'Restore a large amount of HP to one ally.',
    note: 'Hit all notes to cure 1 ailment. On a Blessed ally, play cleanly to cure all.',
    song: { start: 0.4, rest: 0.5, pats: [[0, 0.25, 0.5], [0, 0.5, 0.75], [0, 0.25, 0.75]], notes: [[78, 81, 86], [86, 81, 78], [74, 78, 81]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 1.65, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 1.9, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.35, input: 'auto', wt: 0, heal: 2.2, cleanse: 'last', blessedCure: true, glowOn: true, body: true, keys: [[-0.14, 'raiseUp', 0.1], [0, 'raise', 0.05, 'in'], [0.2, 'raiseF', 0.12, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.14], [0.6, 'idle', 0.2]], end: 0.64,
  },
  // Benediction: a call of four, answered, then light over the whole party. Spends 4 Resonance.
  benediction: {
    name: 'Benediction', who: 'healer', ranged: true, cost: 0, resCost: 4, delay: 1, kind: 'song', noCut: true, ally: true, party: true,
    hint: 'Restore HP to the whole party.',
    note: 'Hit every note to clear all curable ailments.',
    song: { start: 0.4, rest: 0.5, pats: [[0, 0.25, 0.5, 1.0], [0, 0.5, 0.75, 1.0], [0, 0.25, 0.75, 1.25]], notes: [[74, 78, 81, 86], [86, 81, 78, 81], [78, 81, 86, 90]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.9, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.15, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.9, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 3.4, input: 'auto', wt: 0, healParty: 1.1, cleanse: true, glowOn: true, body: true, keys: [[-0.2, 'raiseUp', 0.1], [0, 'raise', 0.05, 'in'], [0.2, 'raiseF', 0.12, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.14], [0.6, 'idle', 0.2]], end: 0.64,
  },
  // Lantern's Blessing (Quick): a quick call of three, answered, and her light settles on one of the party: their
  // attacks hit harder for their next two. Builds Resonance like a song.
  blessing: {
    name: "Lantern's Blessing", who: 'healer', ranged: true, cost: 2, delay: 0.8, kind: 'song', noCut: true, ally: true,
    hint: 'Bless one ally for +30% damage on their next 2 attacks.',
    note: 'Hit every note to cast. All clean notes extend it to 3 attacks.',
    song: { start: 0.4, rest: 0.4, pats: [[0, 0.25, 0.5], [0, 0.25, 0.75]], notes: [[81, 83, 86], [86, 83, 81]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.3, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 1.55, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 1.8, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.25, input: 'auto', wt: 0, bless: 2, body: true, keys: [[-0.22, 'sendG', 0.07, 'out'], [0, 'send', 0.09, 'in'], [0.2, 'sendF', 0.14, 'out']] },
    ],
    tail: [[0.32, 'settle', 0.14], [0.56, 'idle', 0.2]], end: 0.6,
  },
  // Dazzle: a call of three, answered, then the lantern thrown open: its flare strikes every enemy and, in time,
  // pushes their turns back. Builds Resonance like a song.
  dazzle: {
    name: 'Dazzle', who: 'healer', ranged: true, cost: 2, delay: 1, kind: 'song', noCut: true, all: true,
    hint: 'Flash the lantern for medium damage to all enemies.',
    note: 'Hit every note to delay them all.',
    song: { start: 0.4, rest: 0.5, pats: [[0, 0.5, 0.75], [0, 0.25, 0.5]], notes: [[86, 90, 93], [93, 90, 86]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 1.65, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.15, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.4, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 2.9, input: 'auto', wt: 8, mag: 1.7, pushAll: 0.2, dazzle: true, body: true, keys: [[-0.24, 'dzG', 0.1, 'out'], [-0.07, 'dzG', 0.06], [0, 'dz', 0.06, 'in'], [0.22, 'dzF', 0.16, 'out']] },
    ],
    tail: [[0.36, 'settle', 0.14], [0.6, 'idle', 0.2]], end: 0.64,
  },
  // Vigil: a long call of five, answered, and every one of the party who has fallen stands again. Spends 5
  // Resonance.
  vigil: {
    name: 'Vigil', who: 'healer', ranged: true, cost: 0, resCost: 5, delay: 1.4, kind: 'song', noCut: true, ally: true, party: true,
    get hint() { return brightNoonOn() ? 'Bright Noon prevents Vigil from reviving anyone.' : 'Revive all fallen allies with up to 40% of their max HP.'; },
    get note() { return brightNoonOn() ? 'Singing it still costs Resonance and a turn.' : 'Each clean note restores more HP.'; },
    song: { start: 0.45, rest: 0.6, pats: [[0, 0.5, 1.0, 1.25, 1.5], [0, 0.25, 0.5, 1.0, 1.5]], notes: [[74, 78, 81, 78, 86], [86, 81, 78, 81, 74]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 2.55, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 3.05, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 3.55, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 3.8, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 4.05, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] },
      { at: 4.65, input: 'auto', wt: 0, raise: 0.4, glowOn: true, body: true, keys: [[-0.3, 'raiseUp', 0.1], [0, 'raise', 0.05, 'in'], [0.24, 'raiseF', 0.14, 'out']] },
    ],
    tail: [[0.4, 'settle', 0.16], [0.66, 'idle', 0.2]], end: 0.7,
  },
  // Daybreak: her first ultimate, kept modest. Five tolls (a key each), and dawn comes up out of the lantern:
  // the fallen stand, the party is mended, and the light breaks over every enemy. It spends her Resonance.
  daybreak: {
    name: 'Daybreak', who: 'healer', ranged: true, cost: 6, delay: 1.4, power: ULT_POWER.healer, kind: 'ult', ult: true, noCut: true, keyed: true, all: true, ultWord: 'TOLL',
    get hint() { return brightNoonOn() ? 'Heal the party and deal massive damage to all enemies. Spend all Resonance.' : 'Revive fallen allies, heal the party and hit all enemies hard. Spend all Resonance.'; },
    note: 'Press as the sun reaches each key. Hit all 5 to clear all curable ailments.',
    qte: { groups: [[0, 1, 2, 3, 4]], style: 'arc' },
    lead: [[0.14, 'ready', 0.12]],
    blows: [
      { at: 0.9, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'bell', ult: 'charge', toll: 1, keys: [[-0.12, 'tollUp', 0.1], [0, 'toll', 0.04, 'in']] },
      { at: 1.3, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'bell', ult: 'charge', toll: 1, keys: [[-0.12, 'tollUp', 0.1], [0, 'toll', 0.04, 'in']] },
      { at: 1.7, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'bell', ult: 'charge', toll: 2, keys: [[-0.12, 'tollUp', 0.1], [0, 'toll', 0.04, 'in']] },
      { at: 2.1, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'bell', ult: 'charge', toll: 2, keys: [[-0.12, 'tollUp', 0.1], [0, 'toll', 0.04, 'in']] },
      { at: 2.5, input: 'press', beat: true, wt: 0, wind: -0.04, sfx: 'bell', ult: 'charge', toll: 3, keys: [[-0.12, 'tollUp', 0.1], [0, 'toll', 0.04, 'in']] },
      { at: 3.1, input: 'auto', wt: 0, raise: 0.3, body: true, ult: 'star', keys: [[-0.34, 'dkG', 0.1], [-0.12, 'dkG', 0.1], [0, 'dkU', 0.1, 'in']] },
      { at: 3.2, input: 'auto', wt: 0, healParty: 1.4, cleanse: true, body: true, ult: 'star', glowOn: true, keys: [[0, 'dkU', 0.02]] },
      { at: 3.5, input: 'auto', wt: 12, mag: 2.2, dawn: true, body: true, ult: 'fall', spendChime: true, keys: [[-0.06, 'raise', 0.16], [0, 'dkO', 0.05, 'in'], [0.34, 'raiseF', 0.24]] },
    ],
    tail: [[0.5, 'settle', 0.18], [0.8, 'idle', 0.24]], end: 0.84,
  },
});
// (the duelist's bow where he stands to strike, for the last cut of his ultimate)
if (typeof DUEL_POSES !== 'undefined') DUEL_POSES.ulBowAt = Object.assign({}, DUEL_POSES.ulBow, { adv: 1 });

// tones: the colours of their sparks and numbers; glow: the light of a hold; fx: their own effects (js/partyfx.js)
Object.assign(KITS, {
  duelist: { name: 'Simon', art: 'duelist', hp: 440, marks: 5, fx: 'duelist', tones: ['#ffffff', '#e2ccff', '#a060ff'], glow: [170, 110, 255],
    stats: { str: 26, mag: 8, def: 14, res: 14, spd: 28, crit: 15, cdmg: 20 },
    basic: 'duelString', bareBasic: 'duelChainBare', counter: 2.1, skills: ['remise', 'tierce', 'coup', 'rend', 'expose'], ult: 'lastCurtain', reaps: 'coup', spends: ['coup', 'rend', 'expose'], brace: 'brace' },
  archer: { name: 'Tess', art: 'archer', hp: 420, steady: 4, fx: 'archer', tones: ['#ffffff', '#d8f8c0', '#7ac84a'], glow: [150, 230, 120],
    stats: { str: 30, mag: 12, def: 13, res: 14, spd: 26, crit: 10, cdmg: 10 },
    basic: 'bowShot', counter: 1.7, skills: ['study', 'pinShot', 'galeShot', 'heartseeker', 'arrowRain'], lore: [], ult: 'fallingStar', brace: 'brace' },
  healer: { name: 'Celestia', art: 'healer', hp: 460, chime: 6, fx: 'healer', tones: ['#ffffff', '#ffe9a8', '#f0a830'], glow: [255, 200, 110],
    stats: { str: 8, mag: 30, def: 16, res: 28, spd: 20, crit: 3, cdmg: 0 },
    basic: 'lanternToll', counterMag: 1.6, skills: ['mendLight', 'benediction', 'blessing', 'dazzle', 'vigil'], ult: 'daybreak', heals: 'mendLight', raises: 'vigil', blesses: 'blessing', brace: 'brace' },
});

// (v0.44.0, plan 13 section 3c) Each monster's lore: the move of its she has to see (from), the move she learns (move),
// and what she says when she has it. She sees it only if she studied that one and is standing in the fight when it goes.
const LORE = {
  tusker:     { name: 'Tusker',      from: 'gore',   move: 'goreShot',  says: 'Huh. That\'s how it does that.' },
  duskwing:   { name: 'Duskwing',    from: 'rake',   move: 'wingbeat',  says: 'All that flapping. Fine. I get it.' },
  golem:      { name: 'Golem',       from: 'slam',   move: 'stoneskin', says: 'It doesn\'t dodge. It doesn\'t need to.' },
  shellbeast: { name: 'Shell Beast', from: 'sbPlate', move: 'shellWard', says: 'Close up and wait. I can do that.' },
};
const LORE_MAX = 4;          // (how many she carries; the Gate picks once she knows more)
const loreOf = move => Object.keys(LORE).find(k => LORE[k].move === move);

// Practice fights with each of them beside the hero (the Yard's list): with: who stands with him, whoever is
// in the party. They can be tried here before they have joined.
const SPAR_ENEMIES = [{ kind: 'tusker', x: 440, y: FIGHT_Y + 14 }, { kind: 'duskwing', x: 522, y: FIGHT_Y - 20 }];
FIGHTS.duel = { name: 'Spar: with Simon', with: 'duelist', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: SPAR_ENEMIES };
FIGHTS.bow = { name: 'Spar: with Tess', with: 'archer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: SPAR_ENEMIES };
FIGHTS.heal = { name: 'Spar: with Celestia', with: 'healer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: SPAR_ENEMIES };
const SPAR_ORDER = ['duel', 'bow', 'heal'];

// (v0.27.0) the unmasked string: the old Passata, with no Marks
// (2026-12-16, the user: "i think his unmasked should still be the q qte like mask on") unmasked, his basic is the same
// Q string on the needle bar as masked; it just leaves no Marks (so no gold band either)
MOVES.duelChainBare = Object.assign({}, MOVES.duelString, { name: 'Passata (unmasked)', markBuild: false, hint: 'Strike one enemy up to 4 times. A miss ends the chain.', note: "This attack adds no Marks while Simon is Unmasked.", blows: MOVES.duelString.blows.map(b => Object.assign({}, b, { mark: 0 })) });
MOVES.feint.markBuild = true; MOVES.waltz.markBuild = true;
// (v0.89.1, plan 43) her songs' poses: she sways while the bell calls, and answers it on one side and then the other, riding
// up off each toll. Only poses: every note is where it was.
for (const id of ['lanternToll', 'mendLight', 'benediction', 'blessing', 'dazzle', 'vigil', 'daybreak']) {
  const m = MOVES[id], N = m.blows.filter(b => b.answer || b.toll), t0 = N[0].at - (m.song ? 0.75 : 0.5), lead = m.lead.slice();
  for (let t = 0.5, k = 0; t < t0; t += 0.34, k++) lead.push([t, k % 2 ? 'swB' : 'swA', 0.3]);
  m.lead = lead;
  N.forEach((b, i) => {
    const up = -b.keys[0][0], last = i === N.length - 1, K = last ? ['tollUp', 'tollL'] : i % 2 ? ['tollRU', 'tollR'] : ['tollUp', 'toll'];
    b.keys = [[-up, K[0], b.keys[0][2]], [0, K[1], b.keys[1][2], 'in'], [0.14, 'tollO', 0.12, 'out']];
  });
}
