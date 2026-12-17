'use strict';
// (plan 62, step 7: docs/plan/62-the-wait-and-the-finish.md) The Ember Smith, the Storm Dancer, the Thunder Knight and the
// Scaled Lancer, put through the seven checks. Behind ANIM62; ?kit=61 shows them as plan 61 left them. Hits, guard
// windows, hit counts, damage, targets, the moves' own plans and slow motion never change (the guard in
// js/anim62-foes.js throws if a hit moves): only poses, and when the keys that aren't hits set off. New poses end in 62.
// Measured with node tools/motion62-run.js who=smith,stormdancer,thknight,lancer; each move's write-up is in
// docs/anim-pass/plan62-foes-b.md.
//
// Who they are (plan 61):
//   the Smith is heavy: his waits are long, and after a blow he has to catch the hammer's weight (a long sink, a slow rise);
//   the Storm Dancer is quick: a short sharp gather, a cut of 0.10-0.12 s, a decisive stop and a small give after it;
//   the Thunder Knight moves as Ash does, with plate on: the count after his flash is a slow coil (he sinks, the sword goes
//     further back), never a statue; then the blow, and the weight down after it;
//   the Lancer is quick too: short gathers, and he lands his weight.
// The thunder moves' hits move with the storm (tnPlan: 1.5, 1.0 or 0.5 s after the flash). Their slow coils are one key
// riding on the hit with a long `in`: the engine starts it no earlier than the key before it arrives, so the coil fills
// whatever count the storm gives, short or long.
// Some readings of the meter are not about the body and are left (the write-up names each): a thrown or poured thing
// landing (the Smith's shoes, rivets, sparks, slag, the ladle, the anvil's skid; the Dancer's fan in flight; the Lancer's
// fire line), the hammer face read in moves where the hammer isn't used, the Lancer's wheel (the spin is drawn from the
// clock, not the poses), the jumps from off the top of the screen, and the Knight's dragged sword skidding on the floor
// (the floor stop in tnRig).
if (typeof ANIM62 !== 'undefined' && ANIM62) (() => {
  const { pose, edit, eachBlow, key, add, swap } = F62;
  // a pose part of the way from pose a to pose b (k 0..1), then d added
  const mid = (art, name, a, b, k, d = {}) => {
    const P = ART[art] && ART[art].poses;
    if (!P || !P[a] || !P[b]) return F62.warn('mid', art, a, b);
    const set = {};
    for (const c in P[b]) if (typeof P[a][c] === 'number' && typeof P[b][c] === 'number') set[c] = P[a][c] + (P[b][c] - P[a][c]) * k;
    for (const c in d) set[c] = (set[c] != null ? set[c] : P[a][c]) + d[c];
    return pose(art, name, a, {}, set);
  };
  const setTail = (id, K) => { if (MOVES[id]) MOVES[id].tail = K.map(k => k.slice()); };

  // ================================================================ the Ember Smith (heavy)
  // Smith's Rhythm: after the third strike he caught the hammer's weight standing; now he sinks under it (5 lower than
  // the follow-through), then picks the anvil up and goes home on the same beat
  pose('smith', 'rhLow62', 'rhHitF', { drop: 5, lean: 2, tip: 3, rHy: -4 });
  setTail('esRhythm', [[0.62, 'rhLow62', 0.28], [0.98, 'rhPick', 0.36], [1.3, 'shoulder', 0.32], [1.62, 'back1', 0.32], [1.97, 'back2', 0.35, 'lin'], [2.3, 'idle', 0.33, 'out']]);

  // Anvil Kick: the same after the hammer comes down on the anvil: lower before he yanks it back on its chain
  pose('smith', 'kkLow62', 'kkDownF', { drop: 4, lean: 2, tip: 2, rHy: -3 });
  setTail('esKick', [[0.6, 'kkLow62', 0.28], [0.95, 'kkYank', 0.35], [1.25, 'shoulder', 0.3], [1.6, 'back1', 0.35], [1.95, 'back2', 0.35, 'lin'], [2.3, 'idle', 0.35, 'out']]);

  // Horseshoes: the throwing arm stopped dead at the release and waited 0.16 s while the shoe flew; now it rises on through
  // the flight. After the second shoe his body carries on after it instead of standing; the bat's follow-through sets off
  // at once and he sinks under it
  mid('smith', 'hsTossC62', 'hsToss', 'hsTossF', 0.5);
  pose('smith', 'hsTossF2b62', 'hsTossF2', { lean: 3, drop: 1, rHx: 2, lHy: -3 });
  pose('smith', 'hsBatW62', 'hsBatW', { drop: 3, lean: 1 });
  edit('esShoes', 1.2, K => add(K, -0.14, 'hsTossC62', 0.16, 'out'));
  edit('esShoes', 1.55, K => add(K, 0.15, 'hsTossF2b62', 0.15, 'out'));
  edit('esShoes', 2.45, K => key(K, 0, 'hsBatF', null, 0.18));
  MOVES.esShoes.tail = swap(F62.cp(MOVES.esShoes.tail), 'hsBatW', 'hsBatW62');

  // Rivet Shot: the knocks stay quick taps (the even beat leaves no room); after the last one he sinks before he stands
  pose('smith', 'rvLow62', 'rvHitF3', { drop: 4, lean: 2, tip: 2, rHy: -3 });
  setTail('esRivet', [[0.3, 'rvLow62', 0.3], [0.62, 'rvDone', 0.3], [0.9, 'idle', 0.28, 'out']]);

  // Spark Shower: after the strike he leaned back to watch and stood still 0.65 s while the sparks fell; now his head and
  // the hammer follow the sparks down along the row. The lean back to watch sets off as the rebound settles. At the end
  // he bends right down to the anvil to pick it up
  mid('smith', 'spLookM62', 'spLook', 'spLook2', 0.5, { tip: 4, drop: 1, rHx: -2 });
  pose('smith', 'spPick62', 'spPick', { drop: 5, lean: 6, tip: 8 });
  edit('esSparks', 1.7, K => key(key(K, -0.24, 'spHold', -0.18, 0.2), 0, 'spLook', null, 0.18));
  edit('esSparks', 2.15, () => [[-0.05, 'spLookM62', 0.24], [0, 'spLookM62', 0]]);
  edit('esSparks', 2.6, () => [[-0.05, 'spLook2', 0.24], [0, 'spLook2', 0]]);
  MOVES.esSparks.tail = swap(F62.cp(MOVES.esSparks.tail), 'spPick', 'spPick62');

  // Bellows Kick: with his back turned he braced and stood still between the three flames; now each one rocks him back a
  // little and he digs in again for the next. He bends right down for the bellows at the end
  pose('smith', 'blRock62', 'blBrace2', { lean: -3, drop: -1, tip: -3 });
  pose('smith', 'blPick62', 'blPick', { drop: 8, lean: 6, tip: 6 });
  edit('esBellows', 1.9, K => add(key(K, 0, 'blBrace', null, 0.45), 0.16, 'blRock62', 0.16));
  edit('esBellows', 2.35, K => add(key(K, 0, 'blBrace2', null, 0.29), 0.16, 'blRock62', 0.16));
  edit('esBellows', 2.8, K => add(key(K, 0, 'blBrace', null, 0.29), 0.16, 'blRock62', 0.16));
  MOVES.esBellows.tail = swap(F62.cp(MOVES.esBellows.tail), 'blPick', 'blPick62');

  // Casting: the hammer went up and waited 0.04 s at the top; now it comes straight down (0.12 s). After the smash he
  // sinks under it before he shoulders the hammer
  pose('smith', 'ctLow62', 'ctSmashF', { drop: 4, lean: 2, tip: 2, rHy: -3 });
  edit('esCast', 2.6, K => key(key(K, -0.14, 'ctUp', -0.12, 0.38), 0, 'ctSmash', null, 0.12));
  setTail('esCast', [[0.58, 'ctLow62', 0.24], [0.95, 'shoulder', 0.37], [1.35, 'back1', 0.4], [1.72, 'back2', 0.37, 'lin'], [2.05, 'idle', 0.33, 'out']]);

  // Tongs: the lunge got there early and he held the open tongs at their weapon for 0.22 s; now the reach goes out over the
  // whole wait and the last of it closes the jaws (0.12 s). He hauls it back with his hips lower
  pose('smith', 'tgReach62', 'tgOut', { lHx: -5, lean: -3, drop: -1 });
  pose('smith', 'tgPull62', 'tgPull', { drop: 4, lean: -2 });
  edit('esTongs', 1.5, K => swap([[-0.12, 'tgReach62', 0.48, 'out'], [0, 'tgCatch', 0.12, 'in']].concat(K.filter(k => k[0] > 0)), 'tgPull', 'tgPull62'));

  // Draw the Blade: after he throws the broken blade away, he stoops (7 lower) before he shoulders the hammer
  pose('smith', 'bdLow62', 'bdThrowF', { drop: 7, lean: 6, tip: 6 });
  setTail('esBlade', [[0.3, 'bdThrow', 0.3, 'in'], [0.55, 'bdThrowF', 0.25, 'out'], [0.82, 'bdLow62', 0.27], [1.15, 'shoulder', 0.33], [1.6, 'back1', 0.45], [2.05, 'back2', 0.45, 'lin'], [2.45, 'idle', 0.4, 'out']]);

  // Slag Wave: the knee came up and held 0.1 s before the kick; now the kick (0.12 s) goes from the top of the knee
  edit('esSlag', 'lead', K => key(K, 1.38, 'sgFoot', 1.43, 0.33));
  edit('esSlag', 2.0, K => key(K, -0.45, 'sgKick', null, 0.12));

  // Masterwork. The rings: the hammer struck the blade and sat on it; now the follow-through starts on the strike and the
  // hammer comes up off the blade after it, ready for the next tap. The turn: he stood still 0.3 s with his back to them;
  // now he sinks and the blade tips back through it (the turn is still there). The cut: from the coil in 0.12 s; each
  // sweep carries on past the one it cut, and after the last he sinks under the blade's weight before it cools
  for (let i = 0; i < 3; i++) {
    mid('smith', 'mwReb62_' + i, 'mwStrikeF' + i, 'mwLift' + i, 0.6, { drop: 1 });
    ART.smith.poses['mwReb62_' + i].mwb = i + 1;
    edit('esMaster', 2 + i, K => add(key(K, 0, 'mwStrikeF' + i, null, 0.17), 0.2, 'mwReb62_' + i, 0.2, 'out'));
  }
  pose('smith', 'mwTurnB62', 'mwTurn1', { drop: 3, lean: -2, tip: -2, ha: -10, rHy: 2 });
  pose('smith', 'mwSweepF62', 'mwSweep', { ha: 8, drop: 1, lean: 1 });
  pose('smith', 'mwHoldF62', 'mwHold', { ha: 8, drop: 2, lean: 1 });
  pose('smith', 'mwHoldL62', 'mwHold', { ha: 12, drop: 4, tip: 3 });
  edit('esMaster', 6.0, K => key(key(K.map(k => (F62.near(k[0], -0.5) && k[1] === 'mwTurn1' ? [-0.5, 'mwTurnB62', 0.3] : k)), -0.08, 'mwCoil', -0.12, 0.13), 0, 'mwCut', null, 0.12));
  edit('esMaster', 6.5, K => add(key(K, 0, 'mwSweep', null, 0.12), 0.14, 'mwSweepF62', 0.14, 'out'));
  edit('esMaster', 7.0, K => add(key(K, 0, 'mwHold', null, 0.12), 0.14, 'mwHoldF62', 0.14, 'out'));
  MOVES.esMaster.tail = [[0.5, 'mwHoldL62', 0.36]].concat(MOVES.esMaster.tail.slice(1).map(k => k.slice()));

  // ================================================================ the Thunder Knight (as Ash, in plate)
  // Thunder Cleave: the sword went straight up at the flash and stayed there, still, through the count (up to 1.1 s). Now
  // through the count he sinks (4) and the sword tips back behind his head, so the swing comes from further; the swing
  // itself is as it was
  pose('thknight', 'tnUpH62', 'tnUpH', { drop: 4, lean: -2, tip: -3, pa: -14, rHy: 2, hot: 0.3 });
  edit('tnCleave', 2.5, K => [[-0.12, 'tnUpH62', 1.38]].concat(K.filter(k => k[0] >= 0)));

  // Banner Strike: he stood bent over the planted pole through the whole count, then stepped back from it at the last
  // moment. Now he steps back as soon as it is planted, and braces through the count, looking up and lifting his sword
  // hand; when the bolt jumps across he flinches further back from it
  pose('thknight', 'tnBnG62', 'tnBnF', { lean: -4, tip: -8, drop: 3, rHx: -3, rHy: -10, lHy: -4 });
  pose('thknight', 'tnBnL62', 'tnBnL', { lean: -3, drop: 2, tip: -4, rHx: 3, rHy: -8 });
  edit('tnBanner', 'lead', K => add(K, 1.3, 'tnBnF', 0.35));
  edit('tnBanner', 2.45, () => [[-0.1, 'tnBnG62', 1.05, 'lin'], [0, 'tnBnL', 0.1, 'out'], [0.2, 'tnBnL62', 0.2, 'out']]);
  MOVES.tnBanner.tail = swap(F62.cp(MOVES.tnBanner.tail), 'tnBnL', 'tnBnL62');

  // Iron Sweep: between the first heave and the downward cut he held the sword straight up for 0.47 s; now he sinks under
  // it and it tips further back. After the last heave the sword's weight comes over and down in front of him, and he sinks
  // with it before he stands
  pose('thknight', 'tnSwUH62', 'tnSwUF', { drop: 5, lean: -3, tip: -4, pa: -16, rHy: 3 });
  pose('thknight', 'tnSwLow62', 'tnSwDF', { drop: 1, lean: -2 });
  edit('tnSweep', 2.45, K => [[-0.12, 'tnSwUH62', 0.47]].concat(K.filter(k => k[0] >= 0)));
  setTail('tnSweep', [[0.64, 'tnSwLow62', 0.32], [0.98, 'tnStand', 0.34], [1.5, 'tnWalkB', 0.52, 'lin'], [1.85, 'idle', 0.35, 'out']]);

  // Gauntlet: no gap before the grab; as it runs into them his weight goes down onto their arm
  pose('thknight', 'tnGrH62', 'tnGrH', { drop: 4, lean: 2 });
  edit('tnGrip', 'lead', K => key(K, 1.12, 'tnGrW', 1.18, 0.4));
  edit('tnGrip', 1.3, K => swap(K, 'tnGrH', 'tnGrH62'));
  MOVES.tnGrip.tail = swap(F62.cp(MOVES.tnGrip.tail), 'tnGrH', 'tnGrH62');

  // Sky Splitter: the levelled sword was held still through the whole count (up to 1.65 s). Now he sinks back behind it
  // and draws it in close (a cue drawn back) while the light runs up the blade; the bolt kicks it back (0.10 s) and the point rides on
  // up; then the run in fills the time to the cut
  pose('thknight', 'tnLvH62', 'tnLv', { drop: 6, lean: -5, rHx: -14, rHy: 2, pa: -6, hot: 0.4 });
  pose('thknight', 'tnLvK62', 'tnLvK', { lean: -2, rHy: -5, pa: -10, drop: 1 });
  edit('tnSky', 2.7, () => [[-0.1, 'tnLvH62', 1.65, 'lin'], [0, 'tnLvK', 0.1, 'in'], [0.16, 'tnLvK62', 0.16, 'out']]);
  edit('tnSky', 3.5, K => key(K, -0.2, 'tnLvR', -0.14, 0.46));

  // Visor Glare: he bowed his head and stood still, then waited 0.16 s more; now he sinks and draws the sword back while
  // the slit dims, the head snaps up into the glare, is thrown back by it, and bows again lower before he stands
  pose('thknight', 'tnGlW62', 'tnGlW', { drop: 5, lean: -2, rHx: -6, rHy: 3 });
  pose('thknight', 'tnGlF62', 'tnGl', { tip: -4, lean: -2, rHx: -3, rHy: -6 });
  pose('thknight', 'tnGlLow62', 'tnGl', { drop: 5, tip: 12, lean: 3 });
  edit('tnGlare', 'lead', K => swap(key(K, 0.62, 'tnGlW', 0.78, 0.78, 'lin'), 'tnGlW', 'tnGlW62'));
  edit('tnGlare', 0.9, K => add(K, 0.15, 'tnGlF62', 0.15, 'out'));
  setTail('tnGlare', [[0.42, 'tnGlLow62', 0.27], [0.95, 'idle', 0.5, 'out']]);

  // Twice-Struck: the sword raised over his shoulder and held still through the count; now it goes on back and he sinks
  // under it until the first cut
  pose('thknight', 'tnT1H62', 'tnT1W', { drop: 4, lean: -3, tip: -3, pa: -12, rHy: 2, hot: 0.3 });
  edit('tnTwice', 'lead', K => K.filter(k => !(F62.near(k[0], 1.2) && k[1] === 'tnT1W')));
  edit('tnTwice', 2.0, K => [[-0.11, 'tnT1H62', 0.89]].concat(K.filter(k => k[0] >= 0)));

  // Twice-Struck: after the rising second cut he went home from up there; now the sword comes over and down in front of
  // him and he sinks under it before he stands
  pose('thknight', 'tnT2Low62', 'tnStand', { drop: 6, lean: 6, tip: 6, pa: 20 });
  setTail('tnTwice', [[0.62, 'tnT2Low62', 0.3], [0.98, 'tnStand', 0.34], [1.6, 'tnWalkB', 0.6, 'lin'], [1.95, 'idle', 0.35, 'out']]);

  // Rolling Peal: left as it is through the thunders (at a near storm they land while he is still pointing, and more keys
  // there would pop); after the last one the sword dips and his weight goes down before he stands
  pose('thknight', 'tnPtLow62', 'tnPt', { drop: 5, lean: 2, pa: 30, rHy: 6 });
  setTail('tnPeal', [[0.45, 'tnPtLow62', 0.4], [0.95, 'idle', 0.45, 'out']]);

  // ================================================================ the Scaled Lancer (quick)
  // Breath Lance: between the three bursts of fire he held still (0.18 s); now he draws breath between them (the lance
  // drawn back a little) and pushes each one out in 0.16-0.18 s. After the last he sags, spent, before he stands
  pose('lancer', 'lcBlIn62', 'lcBl', { lean: -6, drop: -2, hot: -0.5, cl: -5, rHx: -3 });
  pose('lancer', 'lcBlSag62', 'lcBl', { drop: 5, lean: 4, tip: 6, pa: 10, hot: -0.6 });
  edit('lcBreath', 'lead', K => key(K, 1.2, 'lcBlW', 1.34, 0.46));
  edit('lcBreath', 1.5, () => [[0, 'lcBl', 0.16, 'in'], [0.16, 'lcBlIn62', 0.16]]);
  edit('lcBreath', 1.84, () => [[0, 'lcBl2', 0.18, 'in'], [0.16, 'lcBlIn62', 0.16]]);
  edit('lcBreath', 2.18, () => [[0, 'lcBl', 0.18, 'in']]);
  setTail('lcBreath', [[0.4, 'lcBlSag62', 0.4], [0.7, 'lcBlE', 0.3], [1, 'idle', 0.3, 'out']]);

  // Fire Line: the wind-up held 0.16 s before he scored the ground, then he froze in the scoring pose for 1.25 s while the
  // line ran. Now the wind-up runs into the score; he sinks onto the lance and his head follows the line along the row,
  // then he rises
  pose('lancer', 'lcLnR62', 'lcLnH', { drop: 2.5, lean: -3, tip: -6 });
  pose('lancer', 'lcLnR2_62', 'lcLnH', { drop: 1, lean: -5, tip: -10, cl: -2 });
  pose('lancer', 'lcLnE62', 'lcLnH', { drop: -5, lean: -6, tip: -4, pa: -20 });
  edit('lcLine', 'lead', K => key(K.filter(k => !(F62.near(k[0], 1.0) && k[1] === 'lcLnW')), 1.16, 'lcLnW', null, 0.44));
  edit('lcLine', 1.8, () => [[0, 'lcLnH', 0.5, 'out']]);
  edit('lcLine', 2.25, () => [[-0.05, 'lcLnR62', 0.24], [0, 'lcLnR62', 0]]);
  edit('lcLine', 2.7, () => [[-0.05, 'lcLnR2_62', 0.24], [0, 'lcLnR2_62', 0]]);
  setTail('lcLine', [[0.4, 'lcLnE62', 0.4], [0.85, 'idle', 0.45, 'out']]);

  // Skewer Toss: the lance drawn back, then held 0.23 s; now the draw fills the wait. When he slams them down behind him
  // his hips go right down under the throw
  pose('lancer', 'lcTsD62', 'lcTsD', { drop: 7, lean: -2, tip: 2 });
  edit('lcToss', 'lead', K => key(K.filter(k => !(F62.near(k[0], 1.3) && k[1] === 'lcTsW')), 1.1, 'lcTsW', 1.33, 0.71));
  edit('lcToss', 1.45, K => swap(K, 'lcTsD', 'lcTsD62'));
  MOVES.lcToss.tail = swap(F62.cp(MOVES.lcToss.tail), 'lcTsD', 'lcTsD62');

  // Pin: the spear held up 0.26 s, then thrown in 0.08 s; now the draw back fills the wait and the throw takes 0.12 s
  edit('lcPin', 'lead', K => key(K, 0.72, 'lcPnW', 0.86, 0.46));
  edit('lcPin', 1.1, K => [[-0.12, 'lcPn', 0.12, 'in']].concat(K.filter(k => k[0] >= 0)));

  // ================================================================ the Storm Dancer (quick)
  // Opening Step: the baton was raised and held, then came down in 0.11 s in two pieces with a pause; now she coils (the
  // baton further back, a little lower) and it comes down in one 0.12 s stroke and carries on down. The fan snapped open
  // across them in 0.04 s after a pause; now 0.12 s, from where she flipped it back
  pose('stormdancer', 'stCock62', 'stCock', { drop: 2, lean: -3, na: -15, rHx: -2, rHy: -2 });
  pose('stormdancer', 'stBatonF62', 'stBatonHit', { na: 25, lean: 2, rHy: 4, rHx: 2, drop: 1 });
  edit('dcStep', 1.1, () => [[-0.12, 'stCock62', 0.18], [0, 'stBatonHit', 0.12, 'in'], [0.1, 'stBatonF62', 0.1, 'out']]);
  // (and she gives at the knee in the follow-through before she spins away)
  pose('stormdancer', 'stSnapF62', 'stSnapF', { drop: 3, lean: 1 });
  edit('dcStep', 1.44, () => [[-0.12, 'stOpen', 0.06, 'out'], [0, 'stSnap', 0.12, 'in'], [0.18, 'stSnapF62', 0.16, 'out']]);

  // Thrown Fan: after the throw she stood in her follow-through 0.45 s while the fan flew; now her free hand goes after the
  // cord as it flies. The yank paused between its two pulls; now it is one pull. The catch has a give: she snaps the fan
  // open and sinks under it before she stands (the fan still starts and ends at her drawn hand: sdThrowAt reads her pose)
  pose('stormdancer', 'thWatch62', 'thFollow', { lean: 2, lHx: 10, lHy: -1, tip: 1, drop: 1 });
  pose('stormdancer', 'thGive62', 'thSnapOpen', { drop: 6, lean: 2, tip: 2 });
  edit('dcThrow', 1.9, K => [[-0.15, 'thWatch62', 0.45]].concat(K));
  edit('dcThrow', 2.5, K => add(key(K, 0, 'thHaul2', null, 0.12), 0.46, 'thGive62', 0.14, 'out'));
  setTail('dcThrow', [[0.66, 'thClose', 0.2], [1.0, 'idle', 0.34, 'out']]);

  // Downdraft: the beat down paused 0.07 s at the top and came down in 0.05 s; now it comes straight down in 0.12 s
  edit('dcDown', 2.2, K => key(K, 0, 'ddBeat', null, 0.12));

  // Turn the Wind: after each stroke the fan stopped where it struck; now it carries on (the far fan on the backhand), and
  // after the third she gives at the knees before she closes the fans
  pose('stormdancer', 'twThruF0_62', 'twThru0', { na: -20, rHy: -4, lean: 1, drop: 1 });
  pose('stormdancer', 'twThruF1_62', 'twThru1', { nb: 25, lHy: 4, rHx: -4, lean: 1, drop: 1 });
  pose('stormdancer', 'twLow62', 'twThru2', { drop: 4, lean: 2, tip: 1, rHy: 3, lHy: 3 });
  edit('dcTurn', 1.5, K => add(K, 0.15, 'twThruF0_62', 0.15, 'out'));
  edit('dcTurn', 1.95, K => add(K, 0.15, 'twThruF1_62', 0.15, 'out'));
  setTail('dcTurn', [[0.22, 'twLow62', 0.22], [0.5, 'twDown', 0.28], [0.85, 'idle', 0.35, 'out']]);

  // Needle Wind: she sighted along the closed fan, still, for 0.4 s; now the fan comes down into line from above while she
  // sights (as Simon's Remise draws its point in). The snap and the flicks take 0.10 s with no pause before them; the
  // second flick carries on; after the last she sinks into the lunge
  pose('stormdancer', 'nwAim62', 'nwAim', { na: -30, rHy: -8, rHx: -3, tip: -4, lean: -2 });
  pose('stormdancer', 'nwFlickF62', 'nwFlick', { na: 16, rHx: 2, rHy: 2, lean: 1 });
  pose('stormdancer', 'nwSink62', 'nwHold2', { drop: 6, ff: 2, lean: 3 });
  edit('dcNeedle', 'lead', K => swap(K, 'nwAim', 'nwAim62'));
  edit('dcNeedle', 1.6, K => key(key(K, -0.07, 'nwDraw', -0.1, 0.17), 0, 'nwSnap', null, 0.1));
  edit('dcNeedle', 2.3, K => add(key(K, 0, 'nwFlick', null, 0.1), 0.12, 'nwFlickF62', 0.12, 'out'));
  edit('dcNeedle', 2.8, K => swap(key(K, 0, 'nwFlick', null, 0.1), 'nwHold2', 'nwSink62'));

  // Thunderclap Fans: the swing in and the clap were 0.09 s and 0.04 s with pauses before each; now one 0.24 s swing (out
  // open, then shut on them), and she sinks into the follow-through
  pose('stormdancer', 'tcClapF62', 'tcClapF', { drop: 5, lean: 2 });
  edit('dcClap', 1.9, () => [[-0.12, 'tcSwing', 0.12, 'in'], [0, 'tcClap', 0.12, 'in'], [0.2, 'tcClapF62', 0.18, 'out']]);

  // Needle Rain: each draw back of the fan was quick (0.09 s) and then held until the flick; now the draw back fills the
  // time between flicks (0.18 s, as the press windows allow). She gives at the knees after the fifth
  pose('stormdancer', 'nrLow62', 'nrHold', { drop: 4, lean: 2, na: 12, rHy: 3 });
  edit('dcRain', 1.4, K => key(K, 0, 'nrCock1', null, 0.17, ''));
  for (let i = 1; i < 5; i++) edit('dcRain', +(1.4 + 0.34 * i).toFixed(2), K => key(K, 0, i < 4 ? 'nrCock' + ((i + 1) % 2) : 'nrHold', null, 0.18, i < 4 ? '' : null));
  setTail('dcRain', [[0.25, 'nrLow62', 0.25], [0.5, 'nrClose', 0.22], [0.8, 'idle', 0.3, 'out']]);

  // Kite Pass: under the kite she swung up and hung 0.11 s before each cut, which took 0.06 s; now the swing up fills the
  // time (the first from the moment she is up) and each cut takes 0.12 s
  [[2.2, 0.38], [2.8, 0.3], [3.4, 0.3]].forEach(([at, r]) => edit('dcKite', at, K => key(key(K, -0.17, 'kpSwing', -0.12, r), 0, 'kpCut', null, 0.12)));

  // Cyclone Waltz: each wind-up arrived early and held, then the cut took 0.05 s; now each cut takes 0.12 s straight off
  // its wind-up. The clap at the end the same, and she sinks into it
  pose('stormdancer', 'cwClapF62', 'cwClapF', { drop: 5, lean: 2 });
  [[1.5, 0, 0.1], [1.95, 1, 0.08], [2.4, 2, 0.08]].forEach(([at, i, r]) => edit('dcWaltz', at, K => key(key(K, -0.14, 'cwWind' + i, -0.12, r), 0, 'cwCut' + i, null, 0.12)));
  edit('dcWaltz', 3.1, K => swap(key(key(K, -0.2, 'cwClapOpen', -0.12, 0.24), 0, 'cwClap', null, 0.12), 'cwClapF', 'cwClapF62'));

  // Stoop: the dive stopped 0.11 s above them, then landed in 0.04 s; now it falls on them in one 0.15 s drop
  edit('dcStoop', 2.0, K => key(K, 0, 'spHit', null, 0.15));

  // The Sky Opens: she reached up and held it 0.8 s before the first fan fell, and stood in each haul down until the next
  // fan; now she stretches higher while the first comes, each haul carries on down into her knees, and between the waves
  // (as the wind turns) she comes down low and gathers before reaching up again. Before the bolt she tightens her aim
  // instead of holding it, the bolt goes in 0.12 s, and it drives her lower before she stands
  pose('stormdancer', 'skReach62', 'skConduct1', { rHx: 3, rHy: -8, lHy: -8, fby: 2, lean: -3, tip: -3, drop: -1 });
  pose('stormdancer', 'skConduct3_62', 'skConduct2', { drop: 2, rHy: 4, lHy: 4, lean: 1 });
  pose('stormdancer', 'skFlip62', 'skConduct1', { drop: 4, lean: 3, rHy: 14, lHy: 12, tip: 4 });
  pose('stormdancer', 'skBoltF62', 'skBoltF', { drop: 6, lean: 2 });
  for (const b of MOVES.dcSky.blows) {
    if (b.def && b.def.dcSkyBolt) continue;
    if (b.dcSkyBolt) continue;
    if (!b.dcSkyFan) continue;
    const first = b.slot === 0, w = b.dcWave;
    const K = [[0, 'skConduct2', 0.12, 'in'], [0.12, 'skConduct3_62', 0.12, 'out']];
    if (first && w === 0) K.unshift([-0.12, 'skReach62', 0.78, 'lin']);
    else if (first) K.unshift([-0.5, 'skFlip62', 0.3], [-0.12, 'skConduct1', 0.38, 'out']);
    else K.unshift([-0.12, 'skConduct1', 0.16, 'out']);
    b.keys = K;
  }
  edit('dcSky', 9.3, K => swap(key(key(K, -0.25, 'skAim', -0.12, 0.33), 0, 'skBolt', null, 0.12), 'skBoltF', 'skBoltF62'));
})();
