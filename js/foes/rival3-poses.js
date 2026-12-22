'use strict';
// The rival, duel 3 (plan 54 section 1): his body. The poses of his twelve new moves, the second sword (his ember's
// blade, in his left hand in the last round), where he goes when a move leaves the straight line (the lantern rail, the
// walk past, the kick off a post, the fall, One Cut), how he stands in each round, how he arrives, and how he falls.
// The moves and rules are in js/foes/rival3-moves.js, the effects and the stage in js/foes/rival3-fx.js.
//
// New pose channels (every pose gets them): lsw (1: the ember's blade in his left hand), lwa (its angle, as wa).

{
  const P = RV_POSES_ALL, B = { fl: 1, fire: 0.35, face: 2, turn: 0, dz: 0, nos: 0, scb: 0, sunk: 0, plant: 0, lsw: 0, lwa: 150 };
  for (const n in P) { if (P[n].lsw == null) P[n].lsw = 0; if (P[n].lwa == null) P[n].lwa = 150; }
  const add = (n, o) => { P[n] = Object.assign({}, CAST_BASE, B, o); };
  const A = (n, o) => Object.assign({}, P[n], { face: 2 }, o);

  // ---- 1. Lantern Row. Off the floor with the blade trailing; four touches with the flat of it, each its own shape:
  // reaching up one-handed, turned over with the arm flung across, low on the rail with the blade swept up behind, and
  // standing tall over the last; down in a crouch; the fingers; watching it come
  add('lnUp', { ff: 4, fb: -6, ffy: 7, fby: 2, drop: 2, lean: 3, tip: -6, rEx: -5, rEy: -17, rHx: -9, rHy: -13, wa: 158, lEx: 6, lEy: -24, lHx: 10, lHy: -30, fire: 1.2 });
  add('lnA', { ff: 7, fb: -7, ffy: 2, drop: 4, lean: 2, tip: -10, rEx: 5, rEy: -27, rHx: 10, rHy: -34, wa: -52, lEx: -6, lEy: -19, lHx: -12, lHy: -17, fire: 1.2 });
  add('lnB', { ff: 9, fb: -5, fby: 5, drop: 2, lean: 5, tip: 2, rEx: 7, rEy: -24, rHx: 14, rHy: -27, wa: -14, lEx: -7, lEy: -22, lHx: -13, lHy: -26, fire: 1.3 });
  add('lnC', { ff: 11, fb: -8, drop: 7, lean: 4, tip: -12, rEx: 2, rEy: -27, rHx: 3, rHy: -34, wa: -96, lEx: 5, lEy: -15, lHx: 9, lHy: -8, fire: 1.4 });
  add('lnD', { fl: 0, ff: 5, fb: -5, ffy: 4, drop: 1, lean: -2, tip: -10, rEx: 5, rEy: -26, rHx: 12, rHy: -32, wa: -34, lEx: -6, lEy: -20, lHx: -11, lHy: -24, fire: 1.5 });
  add('lnDown', { ff: 10, fb: -9, drop: 8, lean: 5, tip: 4, rEx: -5, rEy: -16, rHx: -9, rHy: -12, wa: 172, lEx: 5, lEy: -14, lHx: 8, lHy: -5, fire: 1.0 });
  add('lnWatch', A('snap', { tip: -2, lHx: 12, lHy: -25, fire: 0.8 }));

  // ---- 2. Long Way Down. Running (the legs are laid over these by the move: rv3Legs): the blade trailing (rnA, rnB);
  // high (rnHi), low (rnLo), a spin (rnSpA turned away, rnSpB side on, rnSp), the foot planted and the blade up in both
  // hands (rnPlant, rnOhG), down (rnOh), sliding to a stop on it (rnSlide)
  const run = { adv: 1, ff: 10, fb: -9, drop: 3, lean: 8, tip: 2 };
  add('rnA', Object.assign({}, run, { rEx: -6, rEy: -19, rHx: -11, rHy: -16, wa: 168, lEx: 6, lEy: -19, lHx: 11, lHy: -20, fire: 1.0 }));
  add('rnB', Object.assign({}, run, { rEx: -5, rEy: -20, rHx: -9, rHy: -18, wa: 160, lEx: 3, lEy: -17, lHx: 5, lHy: -14, fire: 1.0 }));
  add('rnHiG', Object.assign({}, run, { lean: 3, tip: -4, rEx: -4, rEy: -27, rHx: -3, rHy: -33, wa: -138, lEx: 6, lEy: -20, lHx: 11, lHy: -23, fire: 1.2 }));
  add('rnHi', Object.assign({}, run, { adv: 1.1, lean: 9, tip: 6, rEx: 7, rEy: -23, rHx: 14, rHy: -23, wa: 18, lEx: -7, lEy: -20, lHx: -13, lHy: -20, fire: 1.3 }));
  add('rnHiF', A('rnHi', { rHx: 11, rHy: -15, wa: 62, lean: 10 }));
  add('rnLoG', Object.assign({}, run, { drop: 5, lean: 6, rEx: -5, rEy: -15, rHx: -8, rHy: -10, wa: 170, lEx: 5, lEy: -19, lHx: 10, lHy: -22, fire: 1.2 }));
  add('rnLo', Object.assign({}, run, { adv: 1.1, drop: 5, lean: 7, rEx: 7, rEy: -17, rHx: 14, rHy: -15, wa: -8, lEx: -7, lEy: -18, lHx: -13, lHy: -18, fire: 1.3 }));
  add('rnLoF', A('rnLo', { rEx: 5, rEy: -25, rHx: 9, rHy: -31, wa: -80, lean: 4, drop: 3 }));
  add('rnSpA', Object.assign({}, run, { adv: 1.02, fl: 0, lean: -2, air: 6, rEx: 6, rEy: -22, rHx: 13, rHy: -23, wa: -6, lEx: -7, lEy: -22, lHx: -13, lHy: -22, fire: 1.4 }));
  add('rnSpB', Object.assign({}, run, { adv: 1.06, lean: 1, air: 7, rEx: 2, rEy: -22, rHx: 2, rHy: -25, wa: -120, lEx: -1, lEy: -21, lHx: 3, lHy: -23, fire: 1.4 }));
  add('rnSp', Object.assign({}, run, { adv: 1.12, ff: 14, fb: -11, drop: 5, lean: 8, rEx: 7, rEy: -20, rHx: 15, rHy: -20, wa: 4, lEx: -8, lEy: -20, lHx: -15, lHy: -22, fire: 1.5 }));
  add('rnSpF', A('rnSp', { rHx: 10, rHy: -14, wa: 58 }));
  add('rnPlant', { adv: 1.02, ff: 15, fb: -9, drop: 6, lean: -4, tip: -6, rEx: -3, rEy: -25, rHx: -3, rHy: -30, wa: -140, lEx: 4, lEy: -25, lHx: 0, lHy: -30, fire: 1.5 });
  add('rnOhG', { adv: 1.06, ff: 15, fb: -8, drop: 3, lean: -5, tip: -10, rEx: -2, rEy: -29, rHx: -1, rHy: -35, wa: -124, lEx: 3, lEy: -28, lHx: 0, lHy: -34, fire: 1.9 });
  add('rnOh', { adv: 1.12, ff: 16, fb: -12, drop: 8, lean: 9, tip: 10, rEx: 7, rEy: -18, rHx: 13, rHy: -13, wa: 44, lEx: 6, lEy: -17, lHx: 12, lHy: -12, fire: 2.0 });
  add('rnOhF', A('rnOh', { rHx: 12, rHy: -9, lHx: 11, lHy: -9, wa: 66, fire: 1.6 }));
  add('rnSlide', { adv: 1.06, ff: 14, fb: -13, drop: 9, lean: 3, tip: -4, rEx: 4, rEy: -15, rHx: 10, rHy: -9, wa: 30, lEx: -6, lEy: -15, lHx: -9, lHy: -5, fire: 0.9 });

  // ---- 3. Evening Star. Walking (legs by rv3Legs), upright and unhurried: the blade brought round to the scabbard
  // (esWalkA, B), home all but the last inch (C, D), past them, stopped; the last inch (the click); held, head down; a
  // look back over his shoulder
  const wk = { adv: 1, ff: 5, fb: -5, drop: 0, lean: 1, tip: 2, lEx: 4, lEy: -17, lHx: 0, lHy: -14 };
  add('esWalkA', Object.assign({}, wk, { rEx: 4, rEy: -22, rHx: 9, rHy: -26, wa: -66, fire: 0.7 }));
  add('esWalkB', Object.assign({}, wk, { rEx: 4, rEy: -20, rHx: 5, rHy: -19, wa: -196, fire: 0.5 }));
  add('esWalkC', Object.assign({}, wk, { nos: 1, scb: 2, rEx: 3, rEy: -18, rHx: 5, rHy: -15, wa: -202, fire: 0 }));
  add('esWalkD', A('esWalkC', { tip: 6, fire: 0 }));
  add('esPast', A('esWalkC', { bk: 1.05, tip: 8 }));
  add('esStop', A('esPast', { bk: 1.25, ff: 4, fb: -4, drop: 1, tip: 8, rHx: 5 }));
  add('esClick', A('esStop', { drop: 2, lean: 2, tip: 16, rEx: 2, rHx: 2, rHy: -14 }));
  add('esHold', A('esClick', { tip: 14 }));
  add('esLook', A('esStop', { tip: -8, lean: -1, drop: 0 }));

  // ---- 4. Shrike. The scabbard drawn left-handed is the same hand he blocks with, so he hooks with it in his right, the
  // sword sheathed in it: low (shHookG), up under their blade (shHook), on over (shHookF); off a post with one leg
  // (shKick); over them, knees up, the blade out of the scabbard and turned point down (shTop, shAim); straight down
  // (shDive), the point in the planks; leaning back to pull it out (shPull)
  add('shHookG', { adv: 1, nos: 1, scb: 1, ff: 10, fb: -8, drop: 7, lean: 4, tip: 4, rEx: -3, rEy: -14, rHx: -3, rHy: -9, wa: 150, lEx: 6, lEy: -18, lHx: 10, lHy: -17, fire: 0 });
  add('shHook', { adv: 1.12, nos: 1, scb: 1, ff: 12, fb: -9, drop: 2, lean: 3, tip: -6, rEx: 6, rEy: -23, rHx: 11, rHy: -27, wa: -40, lEx: -5, lEy: -18, lHx: -10, lHy: -14, fire: 0 });
  add('shHookF', A('shHook', { drop: 0, ffy: 2, rEx: 4, rEy: -28, rHx: 6, rHy: -36, wa: -92, tip: -10 }));
  add('shKick', { adv: 1, ff: 12, fb: -3, ffy: 5, fby: 6, drop: 3, lean: -6, tip: -12, rEx: 1, rEy: -26, rHx: -2, rHy: -32, wa: -70, lEx: -5, lEy: -22, lHx: -11, lHy: -24, fire: 1.0 });
  add('shTop', { adv: 1, ff: 5, fb: -4, ffy: 8, fby: 6, drop: 3, lean: 2, tip: 8, rEx: 3, rEy: -28, rHx: 6, rHy: -35, wa: 40, lEx: 4, lEy: -27, lHx: 5, lHy: -34, fire: 1.6 });
  add('shAim', A('shTop', { ffy: 6, fby: 7, lean: 3, tip: 12, rHy: -36, lHy: -35, wa: 90, fire: 2.0 }));
  add('shDive', { adv: 1, plant: 1, ff: 11, fb: -10, drop: 10, lean: 7, tip: 10, rEx: 6, rEy: -17, rHx: 11, rHy: -23, wa: 90, lEx: 5, lEy: -17, lHx: 10, lHy: -22, fire: 2.2 });
  add('shDiveF', A('shDive', { drop: 11, rHy: -21, lHy: -20, fire: 1.6 }));
  add('shPull', { adv: 1, plant: 0.6, ff: 9, fb: -9, drop: 4, lean: -4, tip: -4, rEx: 4, rEy: -22, rHx: 9, rHy: -27, wa: 88, lEx: 4, lEy: -21, lHx: 8, lHy: -26, fire: 1.0 });

  // ---- 5. Not Today: turned in off the catch (ntTurn), the pommel up under their ribs (ntPom), the edge drawn across
  // from the same step (ntEdge)
  add('ntTurn', { nos: 1, scb: 2, ff: 7, fb: -6, drop: 4, lean: 3, tip: 0, rEx: 4, rEy: -19, rHx: 7, rHy: -19, wa: 150, lEx: 5, lEy: -18, lHx: 3, lHy: -15, fire: 0.4 });
  add('ntPomG', { adv: 1, ff: 8, fb: -7, drop: 6, lean: 1, tip: 2, rEx: -5, rEy: -17, rHx: -5, rHy: -14, wa: 176, lEx: 6, lEy: -20, lHx: 10, lHy: -22, fire: 0.8 });
  add('ntPom', { adv: 1.1, ff: 12, fb: -9, drop: 4, lean: 6, tip: -2, rEx: 6, rEy: -18, rHx: 12, rHy: -20, wa: 190, lEx: -4, lEy: -18, lHx: -9, lHy: -16, fire: 1.0 });
  add('ntPomF', A('ntPom', { rHx: 11, rHy: -22 }));
  add('ntEdgeG', { adv: 1.08, ff: 9, fb: -8, drop: 5, lean: -1, rEx: 5, rEy: -24, rHx: 4, rHy: -28, wa: 206, lEx: 6, lEy: -19, lHx: 9, lHy: -17, fire: 1.2 });
  add('ntEdge', { adv: 1.12, ff: 13, fb: -10, drop: 6, lean: 6, tip: 6, rEx: 7, rEy: -20, rHx: 13, rHy: -17, wa: 380, lEx: -7, lEy: -19, lHx: -12, lHy: -19, fire: 1.4 });
  add('ntEdgeF', A('ntEdge', { rHx: 8, rHy: -11, wa: 428, lean: 7 }));

  // ---- 6. Bring It Down. The blade into the bridge (bdStab), both hands bearing down on it (bdGrip), jolted as each
  // chain goes (bdJolt); torn out as the floor drops (bdPull); off his feet, arms and legs adrift (bdFloat); tucked
  // before each cut, one shape each (bdTuckA, bdTuckB); three cuts in the air; up on the falling rail (bdHigh), wound
  // right over (bdHighG); down with the landing (bdLand)
  add('bdStab', A('bcStab', { fire: 2.4 }));
  add('bdGrip', { plant: 1, sunk: 1, ff: 11, fb: -9, drop: 8, lean: 7, tip: 12, rEx: 6, rEy: -18, rHx: 11, rHy: -19, wa: 90, lEx: 6, lEy: -18, lHx: 11, lHy: -20, fire: 2.0 });
  add('bdJolt', A('bdGrip', { drop: 10, lean: 8, tip: 4, fire: 2.4 }));
  add('bdPull', { ff: 8, fb: -9, ffy: 2, fby: 5, drop: 0, lean: -3, tip: -10, rEx: 4, rEy: -28, rHx: 6, rHy: -36, wa: -78, lEx: -4, lEy: -24, lHx: -9, lHy: -30, fire: 2.0 });
  add('bdFloat', { ff: 6, fb: -8, ffy: 5, fby: 8, drop: 0, lean: 4, tip: -8, rEx: -6, rEy: -24, rHx: -11, rHy: -28, wa: 212, lEx: 7, lEy: -24, lHx: 12, lHy: -28, fire: 1.4 });
  add('bdTuckA', { ff: 4, fb: -3, ffy: 8, fby: 8, drop: 3, lean: 4, tip: 10, rEx: -5, rEy: -22, rHx: -7, rHy: -27, wa: 220, lEx: 5, lEy: -18, lHx: 7, lHy: -14, fire: 1.6 });
  add('bdTuckB', { ff: 5, fb: -3, ffy: 8, fby: 7, drop: 4, lean: 5, tip: 12, rEx: -4, rEy: -15, rHx: -7, rHy: -10, wa: 164, lEx: 5, lEy: -20, lHx: 8, lHy: -20, fire: 1.6 });
  add('bdCutA', { ff: 8, fb: -10, ffy: 3, fby: 7, drop: 0, lean: 8, tip: 4, rEx: 7, rEy: -21, rHx: 15, rHy: -21, wa: 372, lEx: -7, lEy: -22, lHx: -14, lHy: -25, fire: 1.8 });
  add('bdCutAF', A('bdCutA', { rHx: 11, rHy: -13, wa: 420, lean: 9 }));
  add('bdCutB', { ff: 9, fb: -8, ffy: 5, fby: 4, drop: 0, lean: 2, tip: -8, rEx: 6, rEy: -25, rHx: 12, rHy: -30, wa: -48, lEx: -7, lEy: -18, lHx: -14, lHy: -14, fire: 1.8 });
  add('bdCutBF', A('bdCutB', { rHx: 5, rHy: -34, wa: -104, tip: -12 }));
  add('bdCutC', { ff: 12, fb: -8, ffy: 1, fby: 7, drop: 1, lean: 6, tip: 0, rEx: 8, rEy: -22, rHx: 16, rHy: -23, wa: 364, lEx: -8, lEy: -21, lHx: -15, lHy: -20, fire: 2.0 });
  add('bdCutCF', A('bdCutC', { rHx: 13, rHy: -15, wa: 408 }));
  add('bdHigh', { ff: 6, fb: -6, ffy: 4, fby: 7, drop: 1, lean: -2, tip: -8, rEx: -2, rEy: -28, rHx: -1, rHy: -35, wa: -112, lEx: 5, lEy: -24, lHx: 9, lHy: -28, fire: 2.0 });
  add('bdHighG', { ff: 4, fb: -5, ffy: 8, fby: 8, drop: 3, lean: -5, tip: -12, rEx: -4, rEy: -28, rHx: -5, rHy: -34, wa: -156, lEx: -1, lEy: -28, lHx: -4, lHy: -33, fire: 2.4 });
  add('bdLand', { adv: 1, ff: 16, fb: -13, drop: 10, lean: 9, tip: 12, rEx: 7, rEy: -16, rHx: 13, rHy: -10, wa: 54, lEx: 6, lEy: -15, lHx: 12, lHy: -9, fire: 2.4 });
  add('bdLandF', A('bdLand', { drop: 11, rHy: -8, lHy: -7, wa: 70, fire: 1.8 }));
  add('bdRise', { adv: 1, ff: 9, fb: -8, drop: 5, lean: 4, tip: 8, rEx: 3, rEy: -16, rHx: 7, rHy: -12, wa: 48, lEx: 4, lEy: -16, lHx: 6, lHy: -11, fire: 0.9 });

  // ---- 7. Borrowed Thunder: held up and waiting (btHold), struck (btStruck: driven down into his knees, the arm
  // jarred), a step sideways under the weight of it (btStagger); two wide cuts he is dragged along by (btCut, btCut2);
  // bent over it after, breathing (btSpent)
  add('btHold', { ff: 5, fb: -5, drop: 1, lean: -1, tip: -14, rEx: 2, rEy: -30, rHx: 3, rHy: -39, wa: -90, lEx: 5, lEy: -19, lHx: 9, lHy: -20, fire: 1.0 });
  add('btStruck', { ff: 8, fb: -8, drop: 8, lean: 2, tip: 10, rEx: 3, rEy: -27, rHx: 4, rHy: -34, wa: -84, lEx: 4, lEy: -26, lHx: 4, lHy: -32, fire: 2.4 });
  add('btStagger', { ff: 2, fb: -11, drop: 5, lean: -5, tip: -6, rEx: -2, rEy: -27, rHx: -3, rHy: -33, wa: -116, lEx: 3, lEy: -26, lHx: -1, lHy: -32, fire: 2.4 });
  add('btG', { ff: 9, fb: -9, drop: 5, lean: -5, tip: -8, rEx: -5, rEy: -25, rHx: -6, rHy: -30, wa: -150, lEx: -1, lEy: -25, lHx: -5, lHy: -29, fire: 2.4 });
  add('btCut', { ff: 16, fb: -11, drop: 7, lean: 9, tip: 8, rEx: 7, rEy: -20, rHx: 14, rHy: -17, wa: 26, lEx: 7, lEy: -19, lHx: 12, lHy: -16, fire: 2.4 });
  add('btCutF', A('btCut', { rHx: 10, rHy: -11, lHx: 8, lHy: -10, wa: 72, lean: 10, drop: 8 }));
  add('btG2', { ff: 12, fb: -8, drop: 8, lean: 5, tip: 6, rEx: -4, rEy: -14, rHx: -6, rHy: -9, wa: 160, lEx: 1, lEy: -14, lHx: -4, lHy: -9, fire: 2.4 });
  add('btCut2', { ff: 13, fb: -11, drop: 2, lean: 3, tip: -10, rEx: 6, rEy: -25, rHx: 12, rHy: -30, wa: -46, lEx: 5, lEy: -24, lHx: 10, lHy: -29, fire: 2.4 });
  add('btCut2F', A('btCut2', { rHx: 5, rHy: -35, lHx: 3, lHy: -34, wa: -110, lean: -3, tip: -14, fire: 1.4 }));
  add('btSpent', { ff: 8, fb: -7, drop: 6, lean: 7, tip: 14, rEx: 4, rEy: -15, rHx: 9, rHy: -10, wa: 40, lEx: 4, lEy: -14, lHx: 6, lHy: -8, fire: 0.5 });

  // ---- 8. Twin Suns out of step: a glance back for the ember that should be there (twLook); the finishing pose, one arm
  // out to where its half of the cross should be (twAlone); the arm coming down (twAlone2)
  add('twLook', A('tsWait', { tip: 8, lean: 1, lEx: 5, lEy: -20, lHx: 9, lHy: -22, fire: 1.0 }));
  add('twAlone', { adv: 1, ff: 13, fb: -11, drop: 5, lean: 3, tip: -8, rEx: 6, rEy: -19, rHx: 11, rHy: -12, wa: 54, lEx: 5, lEy: -25, lHx: 12, lHy: -31, fire: 1.0 });
  add('twAlone2', { adv: 1, ff: 9, fb: -8, drop: 3, lean: 1, tip: 12, rEx: 4, rEy: -17, rHx: 8, rHy: -11, wa: 62, lEx: 4, lEy: -16, lHx: 7, lHy: -11, fire: 0.5 });

  // ---- 9. The grab: up out of the bow as the blade drops (gbFlinch, an arm thrown up), standing (gbUp), looking at it
  // (gbLook), the left hand out to it (gbReach), closed on it (gbGrip), torn up out of the planks (gbPull), and held
  // out, both blades in hand for the first time (gbHeld). He stands at adv 0.8 from the bow before (haStand).
  const gb = { adv: 0.8 };
  add('gbFlinch', Object.assign({}, gb, { ff: 3, fb: -9, drop: 3, lean: -6, tip: -10, rEx: -5, rEy: -17, rHx: -10, rHy: -14, wa: 158, lEx: 6, lEy: -26, lHx: 8, lHy: -34, fire: 0.8 }));
  add('gbUp', Object.assign({}, gb, { ff: 4, fb: -5, drop: 1, lean: -1, tip: 0, rEx: -1, rEy: -16, rHx: -2, rHy: -11, wa: 120, lEx: 3, lEy: -17, lHx: 3, lHy: -12, fire: 0.5 }));
  add('gbLook', A('gbUp', { tip: 12, lean: 1, fire: 0.4 }));
  add('gbReach', Object.assign({}, gb, { ff: 8, fb: -6, drop: 3, lean: 4, tip: 10, rEx: -3, rEy: -16, rHx: -5, rHy: -11, wa: 130, lEx: 7, lEy: -20, lHx: 13, lHy: -21, fire: 0.4 }));
  add('gbGrip', A('gbReach', { drop: 6, lean: 6, tip: 12, lHx: 14, lHy: -20, fire: 0.6 }));
  add('gbPull', Object.assign({}, gb, { lsw: 1, lwa: -68, ff: 6, fb: -8, drop: 0, lean: -4, tip: -10, rEx: -5, rEy: -17, rHx: -10, rHy: -13, wa: 150, lEx: 6, lEy: -28, lHx: 10, lHy: -37, fire: 1.2 }));
  add('gbHeld', Object.assign({}, gb, { lsw: 1, lwa: -8, ff: 7, fb: -7, drop: 3, lean: 1, tip: 4, rEx: -4, rEy: -17, rHx: -8, rHy: -13, wa: 152, lEx: 7, lEy: -22, lHx: 13, lHy: -23, fire: 0.8 }));

  // ---- round 3: two swords. On guard (r3Idle), the steel low in front and the ember's held back off his hip; about to
  // go (r3Ready); in (r3Dash), both trailing; a breath after a string (r3Settle); the left arm wrenched wide, dragging
  // him half round after it (r3Wrench, the true opening)
  const two = { lsw: 1 };
  add('r3Idle', Object.assign({}, two, { lwa: 148, ff: 8, fb: -7, drop: 3, lean: 2, tip: 4, rEx: 3, rEy: -17, rHx: 9, rHy: -16, wa: 12, lEx: -6, lEy: -19, lHx: -10, lHy: -16, fire: 0.5 }));
  add('r3Ready', A('r3Idle', { drop: 5, lean: 4, tip: 2, rHx: 6, rHy: -13, wa: 40, lHx: -9, lHy: -20, lwa: 168, fire: 0.9 }));
  add('r3Dash', Object.assign({}, two, { adv: 1, lwa: 172, ff: 12, fb: -11, drop: 4, lean: 8, tip: 4, rEx: -4, rEy: -16, rHx: -8, rHy: -12, wa: 164, lEx: -5, lEy: -21, lHx: -10, lHy: -22, fire: 1.1 }));
  add('r3Settle', A('r3Idle', { adv: 1, drop: 5, lean: 5, tip: 8, rHy: -12, wa: 34, lHx: -8, lHy: -13, lwa: 140, fire: 0.6 }));
  add('r3Wrench', Object.assign({}, two, { lwa: 206, ff: 3, fb: -11, drop: 3, lean: -6, tip: -8, rEx: 3, rEy: -16, rHx: 6, rHy: -10, wa: 66, lEx: -8, lEy: -24, lHx: -16, lHy: -29, fire: 0.3, face: 3 }));

  // ---- 10. Left and Right: the blades round him like a wheel on its side. Each cut's follow is the other's wind-up:
  // right in front, left behind (twR); left in front, right behind (twL); turned on round between them
  add('twRG', Object.assign({}, two, { adv: 1, ff: 8, fb: -7, drop: 4, lean: -2, tip: -2, rEx: -5, rEy: -23, rHx: -8, rHy: -26, wa: -158, lEx: 6, lEy: -19, lHx: 11, lHy: -18, lwa: 30, fire: 1.2 }));
  add('twR', Object.assign({}, two, { adv: 1.04, ff: 13, fb: -10, drop: 5, lean: 6, tip: 4, rEx: 7, rEy: -20, rHx: 15, rHy: -19, wa: 6, lEx: -7, lEy: -21, lHx: -13, lHy: -22, lwa: 172, fire: 1.3 }));
  add('twRF', A('twR', { rHx: 10, rHy: -13, wa: 56, lEx: -6, lEy: -24, lHx: -10, lHy: -28, lwa: 206 }));
  add('twLG', Object.assign({}, two, { adv: 1.04, ff: 10, fb: -8, drop: 4, lean: 2, tip: 0, rEx: 4, rEy: -16, rHx: 4, rHy: -11, wa: 100, lEx: -4, lEy: -26, lHx: -4, lHy: -32, lwa: 226, fire: 1.2 }));
  add('twL', Object.assign({}, two, { adv: 1.08, ff: 9, fb: -13, drop: 5, lean: 7, tip: 2, rEx: -5, rEy: -17, rHx: -11, rHy: -15, wa: 168, lEx: 8, lEy: -21, lHx: 16, lHy: -21, lwa: 372, fire: 1.3 }));
  add('twLF', A('twL', { lHx: 11, lHy: -14, lwa: 418, rEx: -6, rEy: -15, rHx: -10, rHy: -11 }));
  add('twRG2', Object.assign({}, two, { adv: 1.08, ff: 9, fb: -8, drop: 6, lean: 2, tip: 4, rEx: -5, rEy: -14, rHx: -7, rHy: -9, wa: 164, lEx: 4, lEy: -17, lHx: 5, lHy: -12, lwa: 440, fire: 1.2 }));
  add('twR2', Object.assign({}, two, { adv: 1.1, ff: 13, fb: -9, drop: 2, lean: 3, tip: -8, rEx: 6, rEy: -24, rHx: 12, rHy: -28, wa: -42, lEx: -5, lEy: -16, lHx: -10, lHy: -12, lwa: 528, fire: 1.3 }));
  add('twR2F', A('twR2', { rHx: 6, rHy: -33, wa: -96, lHx: -9, lHy: -10, lwa: 526 }));
  add('twLG2', Object.assign({}, two, { adv: 1.1, ff: 10, fb: -9, drop: 6, lean: 3, tip: 4, rEx: 1, rEy: -27, rHx: -1, rHy: -32, wa: -130, lEx: -5, lEy: -14, lHx: -7, lHy: -9, lwa: 524, fire: 1.2 }));
  add('twL2', Object.assign({}, two, { adv: 1.12, ff: 9, fb: -13, drop: 3, lean: 4, tip: -8, rEx: -6, rEy: -22, rHx: -12, rHy: -25, wa: -164, lEx: 7, lEy: -25, lHx: 13, lHy: -29, lwa: 318, fire: 1.3 }));
  add('twL2F', A('twL2', { lHx: 6, lHy: -34, lwa: 262 }));
  // (he drops his weight, then both up behind his head, and both down)
  add('twBothG', Object.assign({}, two, { adv: 1.08, ff: 11, fb: -9, drop: 9, lean: 3, tip: 8, rEx: -4, rEy: -18, rHx: -9, rHy: -17, wa: -176, lEx: -4, lEy: -20, lHx: -10, lHy: -20, lwa: 190, fire: 1.6 }));
  add('twBothG2', Object.assign({}, two, { adv: 1.1, air: 8, ff: 7, fb: -6, ffy: 4, fby: 3, drop: 1, lean: -5, tip: -10, rEx: -2, rEy: -28, rHx: -3, rHy: -35, wa: -130, lEx: 2, lEy: -28, lHx: 1, lHy: -35, lwa: 246, fire: 2.0 }));
  add('twBoth', Object.assign({}, two, { adv: 1.14, ff: 16, fb: -13, drop: 9, lean: 9, tip: 10, rEx: 7, rEy: -17, rHx: 13, rHy: -11, wa: 50, lEx: 8, lEy: -20, lHx: 15, lHy: -17, lwa: 378, fire: 2.0 }));
  add('twBothF', A('twBoth', { rHx: 11, rHy: -8, wa: 70, lHx: 14, lHy: -12, lwa: 402, fire: 1.6 }));

  // ---- 11. Against the Grain: going to follow with the left (agGo); it is hauled back behind him and his whole body
  // with it (agPulled); he leans into it and wins an inch at a time (agFight); it comes late, from low on the wrong side
  // (agLate); then he lets the pull have him, round with it (agRound away, agRound2 side on) and through (agThird)
  add('agGo', Object.assign({}, two, { adv: 1.08, ff: 10, fb: -10, drop: 4, lean: 5, tip: 0, rEx: -2, rEy: -16, rHx: -5, rHy: -12, wa: 120, lEx: 3, lEy: -25, lHx: 6, lHy: -30, lwa: 300, fire: 1.2 }));
  add('agPulled', Object.assign({}, two, { adv: 1.0, ff: 12, fb: -8, drop: 4, lean: -8, tip: 6, rEx: 4, rEy: -18, rHx: 8, rHy: -15, wa: 78, lEx: -9, lEy: -23, lHx: -17, lHy: -25, lwa: 190, fire: 0.7, face: 3 }));
  add('agFight', Object.assign({}, two, { adv: 1.04, ff: 13, fb: -11, drop: 8, lean: 4, tip: 12, rEx: 2, rEy: -16, rHx: 1, rHy: -11, wa: 106, lEx: -7, lEy: -17, lHx: -14, lHy: -13, lwa: 166, fire: 1.4, face: 3 }));
  add('agLate', Object.assign({}, two, { adv: 1.12, ff: 11, fb: -14, drop: 6, lean: 8, tip: -2, rEx: -6, rEy: -18, rHx: -12, rHy: -17, wa: 170, lEx: 8, lEy: -20, lHx: 16, lHy: -22, lwa: -14, fire: 1.8 }));
  add('agLateF', A('agLate', { lEx: 6, lEy: -26, lHx: 10, lHy: -33, lwa: -72, lean: 4, drop: 3 }));
  add('agRound', Object.assign({}, two, { adv: 1.08, fl: 0, ff: 3, fb: -2, fby: 4, drop: 1, lean: 0, tip: 2, rEx: -6, rEy: -19, rHx: -11, rHy: -17, wa: 172, lEx: 7, lEy: -22, lHx: 14, lHy: -23, lwa: -4, fire: 1.4 }));
  add('agRound2', Object.assign({}, two, { adv: 1.1, ff: 4, fb: -3, fby: 3, drop: 2, lean: 1, tip: 2, rEx: -2, rEy: -18, rHx: -5, rHy: -14, wa: 150, lEx: -4, lEy: -23, lHx: -9, lHy: -25, lwa: 194, fire: 1.4 }));
  add('agThird', Object.assign({}, two, { adv: 1.14, ff: 10, fb: -14, drop: 6, lean: 8, tip: 4, rEx: -6, rEy: -18, rHx: -12, rHy: -18, wa: 174, lEx: 8, lEy: -21, lHx: 17, lHy: -20, lwa: 366, fire: 1.8 }));
  add('agThirdF', A('agThird', { lHx: 12, lHy: -12, lwa: 418, lean: 9 }));

  // ---- 12. Sundown: crouched with both back (sdCr); up (sdJump); the left arm drawn right back, the blade turned like a
  // spear (sdAim, sdThrowG); thrown (sdThrow, the hand empty from here: lsw 0); higher, the steel up in both hands
  // (sdHigh, sdFallG); down in front of them (sdFall); a hand back to the other hilt (sdGrip); up, pulling it (sdPull)
  add('sdCr', Object.assign({}, two, { lwa: 176, ff: 9, fb: -8, drop: 9, lean: 5, tip: 8, rEx: -4, rEy: -14, rHx: -8, rHy: -9, wa: 168, lEx: -5, lEy: -18, lHx: -10, lHy: -15, fire: 1.4 }));
  add('sdJump', Object.assign({}, two, { adv: 0.34, air: 62, lwa: 150, ff: 4, fb: -7, ffy: 8, fby: 3, drop: 1, lean: 2, tip: -4, rEx: 4, rEy: -22, rHx: 9, rHy: -24, wa: -20, lEx: -5, lEy: -26, lHx: -8, lHy: -31, fire: 1.6 }));
  add('sdAim', Object.assign({}, two, { adv: 0.42, air: 76, lwa: 34, ff: 7, fb: -6, ffy: 8, fby: 5, drop: 2, lean: -3, tip: 12, rEx: 5, rEy: -20, rHx: 11, rHy: -20, wa: 30, lEx: -4, lEy: -27, lHx: -7, lHy: -34, fire: 1.6 }));
  add('sdThrowG', A('sdAim', { air: 78, lean: -6, lEx: -6, lEy: -27, lHx: -11, lHy: -33, lwa: 32 }));
  add('sdThrow', Object.assign({}, { adv: 0.46, air: 76, ff: 3, fb: -9, ffy: 4, fby: 8, drop: 1, lean: 9, tip: 14, rEx: -4, rEy: -19, rHx: -9, rHy: -18, wa: 168, lEx: 8, lEy: -20, lHx: 15, lHy: -16, fire: 1.4 }));
  add('sdThrowF', A('sdThrow', { air: 78, lHx: 13, lHy: -12 }));
  add('sdHigh', { adv: 0.7, air: 92, ff: 5, fb: -5, ffy: 7, fby: 5, drop: 2, lean: -2, tip: -4, rEx: -1, rEy: -29, rHx: 1, rHy: -36, wa: -100, lEx: 3, lEy: -28, lHx: 1, lHy: -35, fire: 2.0 });
  add('sdFallG', { adv: 0.9, air: 66, ff: 6, fb: -5, ffy: 5, fby: 7, drop: 3, lean: -5, tip: -4, rEx: -4, rEy: -28, rHx: -5, rHy: -34, wa: -152, lEx: -1, lEy: -28, lHx: -4, lHy: -33, fire: 2.3 });
  add('sdFall', { adv: 1.04, ff: 15, fb: -13, drop: 10, lean: 9, tip: 12, rEx: 7, rEy: -16, rHx: 13, rHy: -10, wa: 56, lEx: 6, lEy: -15, lHx: 12, lHy: -9, fire: 2.2 });
  add('sdFallF', A('sdFall', { drop: 11, rHy: -8, wa: 70, lHy: -7 }));
  add('sdGrip', { adv: 1.04, ff: 12, fb: -11, drop: 8, lean: 6, tip: 6, rEx: -4, rEy: -14, rHx: -8, rHy: -9, wa: 160, lEx: 7, lEy: -19, lHx: 14, lHy: -19, fire: 1.6 });
  add('sdPull', Object.assign({}, two, { adv: 1.02, lwa: -78, ff: 9, fb: -9, drop: 0, lean: -3, tip: -10, rEx: -6, rEy: -18, rHx: -12, rHy: -16, wa: 160, lEx: 6, lEy: -28, lHx: 9, lHy: -38, fire: 2.2 }));
  add('sdPullF', A('sdPull', { lwa: -104, lHx: 5, lHy: -39, tip: -12 }));

  // ---- 13. One Cut: the left hand opened, the blade let hang (ocLetGo); turned away from it (ocTurn), walking off (legs
  // by rv3Legs), round to face them at the far end (ocFace); one stance (ocStance), lower (ocStance2); gone (ocGo, ocRun);
  // the cut as they pass (ocCut), carried on (ocPast), stopped with it held out, his back to them (ocHold); a breath
  // (ocBreath); and, beaten, down on one knee on the sword (ocKnee, ocKnee2)
  add('ocLetGo', { ff: 5, fb: -5, drop: 1, lean: 0, tip: 12, rEx: 2, rEy: -16, rHx: 4, rHy: -11, wa: 74, lEx: -5, lEy: -20, lHx: -10, lHy: -17, fire: 0.3 });
  add('ocTurn', { fl: 0, ff: 4, fb: -4, lean: 1, tip: 8, rEx: 1, rEy: -16, rHx: 3, rHy: -11, wa: 66, lEx: -1, lEy: -16, lHx: 0, lHy: -11, fire: 0.25 });
  add('ocWalkA', A('ocTurn', { tip: 10 })); add('ocWalkB', A('ocTurn', { tip: 6 }));
  add('ocFace', { ff: 5, fb: -4, lean: 0, tip: 2, rEx: 2, rEy: -16, rHx: 5, rHy: -11, wa: 62, lEx: 0, lEy: -16, lHx: 1, lHy: -11, fire: 0.25 });
  add('ocStance', { ff: 12, fb: -10, drop: 7, lean: 4, tip: 4, rEx: -4, rEy: -16, rHx: -7, rHy: -14, wa: 172, lEx: 2, lEy: -16, lHx: -4, lHy: -14, fire: 0.3 });
  add('ocStance2', A('ocStance', { drop: 10, lean: 6, tip: 6, ff: 13, fb: -11, rHx: -8, rHy: -11, lHx: -5, lHy: -11, wa: 176, fire: 0.45 }));
  add('ocGo', A('ocStance2', { lean: 9, drop: 7, ff: 15, fb: -13, fire: 0.6 }));
  add('ocRun', A('ocGo', { drop: 5, lean: 11, ff: 14, fb: -14, fby: 3 }));
  add('ocCut', { ff: 17, fb: -14, drop: 7, lean: 9, tip: 4, rEx: 7, rEy: -20, rHx: 15, rHy: -19, wa: 4, lEx: 6, lEy: -19, lHx: 13, lHy: -18, fire: 0.8 });
  add('ocPast', { ff: 15, fb: -13, drop: 8, lean: 5, tip: 4, rEx: 6, rEy: -22, rHx: 12, rHy: -25, wa: -24, lEx: -5, lEy: -17, lHx: -10, lHy: -13, fire: 0.5 });
  add('ocHold', A('ocPast', { drop: 8, lean: 4, tip: 8, fire: 0.35 }));
  add('ocBreath', { ff: 9, fb: -8, drop: 4, lean: 4, tip: 12, rEx: 4, rEy: -16, rHx: 8, rHy: -11, wa: 48, lEx: 1, lEy: -15, lHx: 3, lHy: -10, fire: 0.3 });
  add('ocKnee', { plant: 1, ff: 11, fb: -11, drop: 12, lean: 5, tip: 14, rEx: 6, rEy: -18, rHx: 10, rHy: -24, wa: 89, lEx: 5, lEy: -18, lHx: 9, lHy: -23, fire: 0.05 });
  add('ocKnee2', A('ocKnee', { drop: 13, lean: 6, tip: 20, fire: 0 }));

  // ---- blade locks: the hilts driven together (lkIn), leaning his weight in, both hands (lkPress), each press a shove
  // that bends him back (lkShove); thrown off (lkThrown), skidding on one hand (lkSkid); or won: the blade turned over
  // theirs (lkTurn) and a shoulder into them (lkBarge)
  const lk = { adv: 1.06, fire: 1.4 };
  add('lkIn', Object.assign({}, lk, { ff: 12, fb: -10, drop: 5, lean: 6, tip: 2, rEx: 6, rEy: -20, rHx: 11, rHy: -23, wa: -64, lEx: 5, lEy: -20, lHx: 10, lHy: -20 }));
  add('lkPress', Object.assign({}, lk, { ff: 13, fb: -13, drop: 6, lean: 9, tip: 0, rEx: 7, rEy: -20, rHx: 12, rHy: -23, wa: -60, lEx: 6, lEy: -20, lHx: 11, lHy: -20, fire: 1.8 }));
  add('lkShove', Object.assign({}, lk, { ff: 11, fb: -14, drop: 6, lean: 4, tip: -4, rEx: 5, rEy: -20, rHx: 9, rHy: -24, wa: -74, lEx: 4, lEy: -20, lHx: 8, lHy: -21, fire: 1.6 }));
  add('lkThrown', { adv: 0.8, air: 8, ff: 6, fb: -8, ffy: 5, drop: 1, lean: -8, tip: -12, rEx: -4, rEy: -26, rHx: -8, rHy: -33, wa: -122, lEx: 6, lEy: -24, lHx: 11, lHy: -29, fire: 1.0, face: 3 });
  add('lkSkid', { adv: 0.5, ff: 13, fb: -11, drop: 10, lean: 5, tip: -4, rEx: -5, rEy: -17, rHx: -10, rHy: -14, wa: 164, lEx: 5, lEy: -12, lHx: 8, lHy: -4, fire: 0.8 });
  add('lkTurn', { adv: 1.08, ff: 12, fb: -11, drop: 7, lean: 5, tip: 4, rEx: 4, rEy: -17, rHx: 6, rHy: -13, wa: 30, lEx: -3, lEy: -19, lHx: -5, lHy: -16, fire: 1.2 });
  add('lkBarge', { adv: 1.2, ff: 15, fb: -13, drop: 5, lean: 11, tip: 8, rEx: -3, rEy: -18, rHx: -5, rHy: -13, wa: 130, lEx: 6, lEy: -19, lHx: 5, lHy: -15, fire: 1.0 });
  add('lkBargeF', A('lkBarge', { drop: 4, lean: 6, tip: 2 }));

  // ---- the trap: whichever pose he has struck, his free hand goes to the scabbard at his hip and his eyes to them.
  // Put over the pose in rv3Body below. The other true opening: the blade held up before him and looked at.
  add('r3Trap', { scb: 2, nos: 1, ff: 9, fb: -7, drop: 5, lean: 3, tip: 0, rEx: 4, rEy: -17, rHx: 6, rHy: -14, wa: 158, lEx: 4, lEy: -16, lHx: 1, lHy: -13, fire: 0 });
  add('r3Open', { ff: 5, fb: -4, drop: 0, lean: -1, tip: -2, rEx: 5, rEy: -20, rHx: 9, rHy: -23, wa: -74, lEx: 2, lEy: -16, lHx: 3, lHy: -11, fire: 0.8 });
  // ---- standing by in rounds 1 and 2: the blade low, the point forward; nothing thrown over his shoulder
  add('r3Low', { ff: 6, fb: -5, drop: 1, lean: 0, tip: 0, rEx: 1, rEy: -16, rHx: 6, rHy: -14, wa: 36, lEx: 0, lEy: -16, lHx: -2, lHy: -11, fire: 0.5 });

  // ---- he arrives: his back to them, the blade hanging, his head back (arLookUp); he lowers it (arHear); and turns
  add('arLookUp', { fl: 0, ff: 3, fb: -3, lean: -2, tip: -16, rEx: 1, rEy: -16, rHx: 3, rHy: -11, wa: 70, lEx: 0, lEy: -16, lHx: 0, lHy: -11, fire: 0.2 });
  add('arHear', A('arLookUp', { tip: 4, lean: 0 }));
  add('arTurned', A('arHear', { fl: 1, tip: 2, rEx: 2, rHx: 5, wa: 58, fire: 0.3 }));
  add('arGuard', A('r3Low', { drop: 3, ff: 8, fb: -6, wa: 22, rHy: -16, fire: 0.9 }));
  // ---- he falls: never over. Rocked back, then one knee, the point in the planks, both hands on the hilt (ocKnee)
  add('r3Rock', { ff: 3, fb: -9, drop: 4, lean: -5, tip: -8, rEx: -2, rEy: -16, rHx: -3, rHy: -11, wa: 110, lEx: 4, lEy: -18, lHx: 6, lHy: -14, fire: 0.3, face: 3 });
}

// ---------------------------------------------------------------- the second sword
// The ember's blade in his left (far) hand: his own sword's shape, all light. Drawn by rival.js's draw just before his
// far arm (ART.rivalGC.farBlade), and lit by the same effect as the steel, dimmer.
const RV3_LIGHT = { l: null };
function rv3LAng(G, p) {
  const need = (-1.5 - G.handL.y) / RV_BLADE;
  let a = p.lwa, s = 1;
  if (Math.sin(a * D2R) > need) { const r = castFloorTurn(a, need); a = r.a; s = r.s; }
  return { a, s };
}
ART.rivalGC.farBlade = function (p, G, R) {
  if ((p.lsw || 0) < 0.5) return;
  if (!RV3_LIGHT.l) { const L = {}; ['d', 'm', 'l', 'h'].forEach((k, i) => { L[k] = PK(['#8a5a14', '#d8a040', '#ffe9a8', '#ffffff'][i]); }); RV3_LIGHT.l = Object.assign({}, R, { steel: Object.assign({}, R.steel, L) }); }
  const q = rv3LAng(G, p);
  rvSword(G.handL, q.a, RV3_LIGHT.l, q.s);
};
ART.rivalGC.edge2 = function (p) { const G = rvRig(p), q = rv3LAng(G, p), at = castAt(G.handL, q.a); return [at(2 * q.s), at(RV_BLADE * q.s)]; };

// ---------------------------------------------------------------- where he goes off the straight line
// A track of places: [seconds from the move's start, x, y (the floor), up (off it), ease]. The eases: 'in', 'out', 'lin',
// else smooth. Null outside it, and the pose's own adv carries him.
function rv3Track(K, q) {
  if (q < K[0][0] || q > K[K.length - 1][0]) return null;
  let i = 0; while (i < K.length - 2 && q >= K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1], u = clamp((q - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[4], s = e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : e === 'lin' ? u : smooth(u);
  let up = lerp(A[3], B[3], s); if (B[5]) up += B[5] * 4 * u * (1 - u);          // (B[5]: an arc over the way there)
  return { x: lerp(A[1], B[1], s), y: lerp(A[2], B[2], s), up };
}
// the four lanterns he lights, by the side the fight stands on: the one behind him, the middle, the one behind them, and
// the middle again on his way back (its place is taken as the move starts: nothing slides while he runs the rail)
function rv3RowPosts(a) {
  if (a.rv3posts) return a.rv3posts;
  const S = BridgeSpan, c = Math.round(S.to), n = S.n, pick = [c + 1, c, c - 1, c];
  const ok = pick.map(i => clamp(i, 0, n - 1)), x = i => BR.MID + (i - S.to) * BR.P;
  if (ok[0] === ok[1]) ok[0] = ok[1] - 1 >= 0 ? ok[1] - 1 : ok[1];
  return (a.rv3posts = ok.map(i => ({ i, x: x(i) })));
}
const RV3_RAIL = { y: 214, up: 30 };          // the top of the rail: how far up the field it is, and how high over the boards
function rv3Path(V, a, t) {
  const m = a.move, u = a.actor, tg = a.target, q = t - a.t0, hx = u.x, y = u.y, dir = V.dirOf(u), st = V.strikeAt(a);
  if (m.row) {
    const P = rv3RowPosts(a), rx = i => P[i].x - (i === 3 ? 12 : -12), K = [[0.14, hx, y, 0], [0.24, hx - 8, y - 14, 26, 'out']];
    [0.5, 0.8, 1.1, 1.4].forEach((T, i) => { K.push([T - 0.1, i ? rx(i - 1) : hx - 8, i ? RV3_RAIL.y : y - 14, i ? RV3_RAIL.up : 26]); K.push([T, rx(i), RV3_RAIL.y, RV3_RAIL.up, 'lin', 8]); });
    K.push([1.46, rx(3), RV3_RAIL.y, RV3_RAIL.up], [1.58, hx + 16, y, 0, 'in', 14], [2.6, hx + 16, y, 0], [3.3, hx, y, 0]);
    return rv3Track(K, q);
  }
  if (m.star) {
    const L = a.lastL - a.t0, gone = L + 0.6;
    return rv3Track([[0.1, hx, y, 0], [0.24, lerp(hx, st.x, 0.42), y + 3, 0, 'in'], [0.3, lerp(hx, st.x, 0.42) + dir * 2, y + 4, 0, 'out'], [1.9, tg.x + dir * 58, y + 8, 0], [a.done ? Math.max(2, gone) : 9, tg.x + dir * 58, y + 8, 0]], q);
  }
  if (m.shrike) {
    // off the post nearest the space between them, up over them, and straight down in front of them
    const S = BridgeSpan, want = (st.x + tg.x) / 2, near = [...Array(S.n).keys()].map(i => BR.MID + (i - S.to) * BR.P).sort((p, r) => Math.abs(p - want) - Math.abs(r - want))[0];
    const px = clamp(near, tg.x - 40, st.x + 90); a.rv3post = near;
    const x1 = tg.x - dir * 13;
    return rv3Track([[1.08, st.x - dir * -4, y, 0], [1.33, px - dir * 8, 222, 52, 'out'], [1.38, px - dir * 8, 222, 54], [1.6, x1 - dir * 4, y, 104, 'out'], [1.8, x1, y, 108], [1.95, x1, y, 0, 'in'], [a.done ? Math.max(2.1, a.lastL - a.t0 + 0.46) : 9, x1, y, 0]], q);
  }
  if (m.fall) {
    // the span drops out from under him: adrift, across at them in the air, three cuts, up on the rail, down with it
    const near = tg.x - dir * 40;
    return rv3Track([[3.0, hx, y, 0], [3.4, hx - 6, y - 4, 34, 'out'], [3.9, lerp(hx, near, 0.45), y - 8, 52], [4.2, near, y - 3, 34, 'in'], [4.42, near + 26, y - 6, 46, 'out'], [4.7, near, y - 4, 32, 'in'], [4.92, near + 30, y - 8, 52, 'out'],
      [5.2, near - dir * -2, y - 4, 34, 'in'], [5.5, near + 44, y - 12, 66, 'out'], [5.95, near + 22, y - 4, 92], [6.1, near + 14, y, 88], [6.3, near, y, 0, 'in'], [a.done ? Math.max(6.6, a.lastL - a.t0 + 0.8) : 9, near, y, 0]], q);
  }
  if (m.one) return rv3OneAt(V, a, t, true);
  return null;
}
// One Cut: where each of them is. Both walk to their own ends, run at each other, pass, and stop with their backs turned.
// him: true, his place; false, the hero's
const RV3_ONE = { pass: 320, end: 148 };
function rv3OneAt(V, a, t, him) {
  const won = a.rv3one === 'won';
  const q = t - a.t0, u = a.actor, h = a.target, s = him ? 1 : -1, home = him ? u.x : h.x, far = RV3_ONE.pass + s * RV3_ONE.end, past = RV3_ONE.pass - s * RV3_ONE.end * (won ? 0.88 : 0.72), y = u.y;
  const L = 5.0, tail = a.done ? a.lastL + (a.tailLate || 0) - a.t0 : 99;
  // Load the back foot, pass at sword reach, then slide to a planted stop.
  const K = [[0.9, home, y, 0], [2.5, far, y, 0], [4.36, far, y, 0],
    [4.65, far + 5 * s, y, 0], [4.82, far - 42 * s, y, 0, 'in', 3],
    [4.97, RV3_ONE.pass + s * 19, y, 0, 'lin', 2],
    [L, RV3_ONE.pass + s * 14, y, 0, 'out'],
    [won ? 5.08 : 5.055, RV3_ONE.pass - s * 10, y, 0, 'in'],
    [won ? 5.28 : 5.18, past + s * 14, y, 0, 'out', 2],
    [won ? 5.48 : 5.38, past - s * 3, y, 0, 'out'], [5.68, past, y, 0]];
  // a win holds there to the end; else each walks home past the other
  if (!a.done || won) K.push([999, past, y, 0]); else K.push([tail + 2.2, past, y, 0], [tail + 3.1, home, y, 0]);
  return rv3Track(K, q);
}

// the running or walking legs laid over a pose (p), by a stride's phase. r: how far each foot reaches
function rv3Legs(p, ph, r, lift, k = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  p.ff = lerp(p.ff, 1 + r * s, k); p.fb = lerp(p.fb, -1 - r * s, k);
  p.ffy = lerp(p.ffy || 0, Math.max(0, lift * c), k); p.fby = lerp(p.fby || 0, Math.max(0, -lift * c), k);
  p.drop += k * (0.14 * r * Math.abs(s) - 0.5);
}

// ---------------------------------------------------------------- his body, each frame, on top of the pose track
// (called from View.poseOf, wrapped in rival3-fx.js) the legs of the run and the walks; what the round does to him; the
// trap's hand on the scabbard; the fire dipping on a lie
function rv3Body(V, v, p, t, a) {
  const u = v.u, R = rv3Of(u), F = V.F;
  if (!R) return;
  if (a && a.move) {
    const m = a.move, q = t - a.t0;
    if (m.run && q > 0.5 && q < 2.62) rv3Legs(p, q * 19, 11, 6, Math.min(1, (q - 0.5) / 0.1, (2.62 - q) / 0.12));
    if (m.star && q > 0.26 && q < 1.86) rv3Legs(p, (q - 0.26) * 8.6, 6.5, 2.4, Math.min(1, (q - 0.26) / 0.15, (1.86 - q) / 0.3));
    if (m.one && q > 1.0 && q < 2.5) rv3Legs(p, (q - 1.0) * 8.2, 6.5, 2.4, Math.min(1, (q - 1.0) / 0.2, (2.5 - q) / 0.25));
    if (m.one && a.done && a.rv3one !== 'won' && q > 7.3 && q < 8.0) rv3Legs(p, q * 12, 7, 3, 1);
    if (m.one && q > 4.3 && q < 6.5) {
      const coil = bump(q, 4.3, 0.4), skid = bump(q, 5.13, 0.49);
      if (q > 4.66 && q < 4.96) rv3Legs(p, (q - 4.66) * 28, 15, 7, bump(q, 4.66, 0.3));
      p.drop += 3 * coil + 4 * skid;
      p.lean += 3 * skid - 2 * coil;
      p.fb -= 5 * skid;
      p.wa -= 22 * bump(q, 5.04, 0.48);
      p.lHx -= 4 * skid;
      p.tip += 7 * bump(q, 5.36, 1.1);
    }
    // Borrowed Thunder: more than he can hold
    if (m.thunder && q > 1.14 && q < 2.5) { const j = Math.floor(t * 30); p.rHx += (j % 2 ? 1 : -1) * 0.8; p.rHy += (j % 3 ? 0.6 : -0.8); p.wa += (j % 2 ? 4 : -4); }
    // a false call, from the fall on: his fire won't go along with it
    const C = a.rv2call; if (C && C.lie && R.round >= 2 && q > -0.3 && q < 0.45) p.fire *= 0.1 + 0.9 * clamp((q - 0.2) / 0.25, 0, 1);
  }
  if (R.round === 3 && p.lsw > 0.5 && !u.down) {          // the left arm shakes; worse in the opening
    const j = Math.floor(t * 24), k = u.stance === 'r3Wrench' && !a ? 1.6 : 0.7;
    p.lHx += (hash2(j, 1, 3301) - 0.5) * 2 * k; p.lHy += (hash2(j, 2, 3301) - 0.5) * 2 * k; p.lwa += (hash2(j, 3, 3301) - 0.5) * 10 * k;
  }
  if (R.round === 3) p.fire *= lerp(0.45, 1, clamp(u.hp / u.hpMax / 0.25, 0, 1));          // (the fire on the steel smaller every turn)
}

// ---------------------------------------------------------------- standing by
if (!ART.rivalGC.idle.rv3) {
  const id1 = ART.rivalGC.idle;
  ART.rivalGC.idle = function (p, t, id, c) {
    const F = View.F, u = F && F.units[id], R = u && rv3Of(u);
    if (!R) return id1.call(this, p, t, id, c);
    castBreath(p, t, id); p.gls = 0; p.face = 2;
    const P = RV_POSES_ALL, q = Math.floor(t * 30) / 30, since = c.since != null ? t - c.since : 9, over = (n, k) => { const W = P[n]; for (const ch in W) if (ch !== 'adv' && ch !== 'fl' && ch !== 'nos' && ch !== 'scb') p[ch] = lerp(p[ch], W[ch], k); if (k > 0.5) { p.nos = W.nos; p.scb = W.scb; } };
    const k = smooth(clamp(since / 0.22, 0, 1));
    if (R.round === 3) { if (c.stance !== 'r3Wrench') over('r3Idle', k); }
    else if (c.stance && RV_POSES.includes(c.stance)) {
      if (R.trap) { over('r3Trap', k); if (since > 0.3 && Math.floor(q * 3) % 5 === 0) p.lHy -= 0.6; }          // the hand on the scabbard, his eyes on them, quite still
      else { over('r3Open', k); p.wa += 2 * Math.sin(q * 1.6); if (since > 0.5 && since < 0.62) p.gls = 1; }       // his own blade, turned over in the light
    } else over('r3Low', k);
    // hurt and tired, round 2 on: the shoulders heaving
    if (R.round >= 2) { const b = Math.sin(q * 5.2); p.drop += 1.2 + 1.0 * b; p.lean += 1.5; p.rHy += 0.8 * b; p.lHy += 0.8 * b; p.tip += 3; }
  };
  ART.rivalGC.idle.rv2 = true; ART.rivalGC.idle.rv3 = true;
}
