'use strict';
// SIX-SHOT's moves (plan 44, steps 9 and 10): their poses, their effects and sounds, and the cylinder the player sees.
// The rule and the timings are in js/foes/sixshot-moves.js, his body in js/foes/sixshot.js. Extra channels here:
//   am  how much the pistol's angle is taken from what it is aimed at (1: all of it)          rn  his legs running
//   hb  leaping home: the height comes from how far along he is          sp  the coat thrown out wide like a curtain
{
  const A = sixPoseAdd, B = (o, x) => Object.assign({}, o, x);
  // ---- Straight, side-on at the shoulder: the elbow goes up (the tell), the arm comes down level
  const ld = { ff: 9, fb: -8, drop: 2, lEx: -2, lEy: -21, lHx: -6, lHy: -17 };
  A('ldSide', B(ld, { lean: -1, tip: 2, rEx: -10, rEy: -25, rHx: -3, rHy: -24, wa: -70, face: 0 }));
  A('ldUp', B(ld, { lean: -2, tip: -2, rEx: -10, rEy: -34, rHx: -1, rHy: -34, wa: -82 }));
  A('ldUp2', B(ld, { drop: 3, lean: -3, tip: 0, rEx: -10, rEy: -36, rHx: -2, rHy: -35, wa: -92 }));
  A('ldAim', B(ld, { drop: 3, lean: 1, tip: 2, rEx: 5, rEy: -30, rHx: 12.5, rHy: -29, wa: -2, am: 1 }));
  A('ldAim2', B(ld, { drop: 3, lean: 2, tip: 4, rEx: 5, rEy: -29, rHx: 13, rHy: -29, wa: 0, am: 1 }));
  A('ldKick', B(ld, { drop: 2, lean: -3, tip: -6, rEx: 2, rEy: -34, rHx: 8, rHy: -37, wa: -44, cfl: 0.25 }));
  A('ldBack', B(ld, { lean: -1, tip: 0, rEx: 3, rEy: -27, rHx: 10, rHy: -30, wa: -14, am: 0.4, smk: 1 }));
  // off the hip: sunk low, the far palm rakes the hammer back
  const lh = { ff: 11, fb: -9, drop: 6, lf: 2 };
  A('lhLow', B(lh, { lean: -2, tip: 6, rEx: -12, rEy: -23, rHx: -5, rHy: -17.5, wa: 10, lEx: 9, lEy: -23, lHx: 5, lHy: -21 }));
  A('lhCock', B(lh, { drop: 7, lean: -3, tip: 8, rEx: -12, rEy: -23, rHx: -5, rHy: -17.5, wa: -6, am: 0.8, lEx: 9, lEy: -24, lHx: 0, lHy: -22.5 }));
  A('lhCock2', B(lh, { drop: 7, lean: -3, tip: 8, rEx: -12, rEy: -23, rHx: -4.5, rHy: -17.5, wa: -2, am: 1, lEx: 8, lEy: -24, lHx: -4, lHy: -22 }));
  A('lhFire', B(lh, { drop: 7, lean: -1, tip: 6, rEx: -12, rEy: -22, rHx: -3, rHy: -17.5, wa: 0, am: 1, lEx: 8, lEy: -23, lHx: -7, lHy: -20 }));
  A('lhKick', B(lh, { drop: 5, lean: -4, tip: -2, rEx: -14, rEy: -24, rHx: -8, rHy: -20, wa: -26, lEx: 4, lEy: -23, lHx: -9, lHy: -23, cfl: 0.3 }));
  A('lhBack', B(lh, { drop: 5, lean: -2, tip: 2, rEx: -12, rEy: -23, rHx: -5, rHy: -18, wa: -8, am: 0.4, smk: 1, lEx: 7, lEy: -22, lHx: 1, lHy: -19 }));
  // the heel turn: everything tucked in, the pistol straight up, the coat coming round after him
  const sp = { drop: 3, tip: 0, rEy: -22, rHy: -30, wa: -90, lEy: -22, lHy: -23 };
  A('spA', B(sp, { ff: 5, fb: -5, lean: 0, rEx: -7, rHx: 1, lEx: 5, lHx: 3, cfl: 0.3 }));
  A('spB', B(sp, { fl: 0, ff: 5, fb: -5, lean: 0, rEx: -7, rHx: -1, lEx: 5, lHx: 3, cfl: 0.6 }));
  A('spC', B(sp, { fl: 0, ff: 4, fb: -4, lean: 1, rEx: -7, rHx: 0, lEx: 5, lHx: 2, cfl: 1 }));
  A('spD', B(sp, { ff: 4, fb: -4, lean: 1, rEx: -8, rHx: 0, lEx: 4, lHx: 1, cfl: 0.9 }));
  // ---- Bank: a coin off the thumb, the pistol goes up after it
  const bk = { ff: 8, fb: -5, rEx: -10, rEy: -21, rHx: -7, rHy: -26, wa: -140, gs: -1, lEx: 8, lEy: -20, lf: 1 };
  A('bkCoin', B(bk, { lean: 0, tip: 6, lHx: 13, lHy: -24, cn: 1, cp: 0.35, face: 2 }));
  A('bkDip', B(bk, { drop: 2, lean: 1, tip: 10, lHx: 12.5, lHy: -19, cn: 1, cp: 0.35, face: 4 }));
  A('bkFlick', B(bk, { drop: 0, lean: -2, tip: -14, lHx: 11, lHy: -35, lEx: 11, lEy: -27, cn: 0, face: 0, wa: -120, gs: -0.4 }));
  const ba = { ff: 9, fb: -8, drop: 2, lEx: 8, lEy: -23, lHx: 4, lHy: -18, op: 1 };
  A('bkAim', B(ba, { lean: -3, tip: -14, rEx: 2, rEy: -36, rHx: 8, rHy: -39, wa: -42, am: 1, face: 0 }));
  A('bkAim2', B(ba, { drop: 3, lean: -3, tip: -16, rEx: 2, rEy: -36, rHx: 8.5, rHy: -39, wa: -42, am: 1, face: 0 }));
  A('bkKick', B(ba, { drop: 4, lean: -4, tip: -16, rEx: -1, rEy: -37, rHx: 4, rHy: -41, wa: -78, cfl: 0.2 }));
  A('bkWatch', B(ba, { drop: 1, lean: -2, tip: -6, rEx: -2, rEy: -24, rHx: 6, rHy: -27, wa: -66, smk: 1, face: 2 }));
  A('bkNod', B(ba, { drop: 1, lean: 0, tip: 8, rEx: -3, rEy: -22, rHx: 5, rHy: -24, wa: -60, smk: 0, face: 2 }));
  // ---- Big: both hands, and everything he weighs
  const bg = { lf: 2 };
  A('bgDraw', B(bg, { ff: 9, fb: -8, drop: 3, lean: -2, tip: 4, rEx: -9, rEy: -22, rHx: 1, rHy: -25, wa: -58, lEx: 10, lEy: -23, lHx: 3, lHy: -23, face: 4 }));
  A('bgDraw2', B(bg, { ff: 9, fb: -9, drop: 4, lean: -3, tip: 6, rEx: -9, rEy: -22, rHx: 0, rHy: -25, wa: -66, lEx: 10, lEy: -23, lHx: 0, lHy: -27, face: 4 }));
  A('bgLean', B(bg, { ff: 13, fb: -11, drop: 6, lean: 4, tip: 4, rEx: 4, rEy: -24, rHx: 11, rHy: -29, wa: 0, am: 1, lEx: 9, lEy: -22, lHx: 11, lHy: -27, face: 0 }));
  A('bgHold', B(bg, { ff: 13, fb: -11, drop: 7, lean: 6, tip: 6, rEx: 4, rEy: -24, rHx: 11, rHy: -29, wa: 0, am: 1, lEx: 9, lEy: -22, lHx: 11, lHy: -27, face: 0 }));
  A('bgKick', B(bg, { ff: 10, fb: -8, drop: 3, lean: -7, tip: -16, rEx: 0, rEy: -36, rHx: 4, rHy: -41, wa: -76, lEx: 8, lEy: -34, lHx: 7, lHy: -38, face: 3, slx: -7, cfl: 0.7 }));
  A('bgSkid', B(bg, { ff: 13, fb: -10, drop: 7, lean: -2, tip: 2, rEx: -3, rEy: -30, rHx: 5, rHy: -33, wa: -56, lf: 1, lEx: 9, lEy: -27, lHx: 11, lHy: -29, face: 4, slx: -19, cfl: 0.5, smk: 1 }));
  A('bgSet', B(bg, { ff: 11, fb: -9, drop: 4, lean: 0, tip: 4, rEx: -4, rEy: -24, rHx: 6, rHy: -26, wa: -48, lf: 1, lEx: 8, lEy: -22, lHx: 8, lHy: -20, face: 2, slx: -19, smk: 1 }));
  // the string is over: the pistol rolls back onto his shoulder
  A('sxEase', { ff: 9, fb: -4, ffy: 1.5, drop: 1, lean: 0, tip: 0, rEx: -5, rEy: -20, rHx: 3, rHy: -22, wa: -50, gs: 0.5, lEx: 8, lEy: -21, lHx: 7, lHy: -17, op: 0.3, face: 2 });
  A('sxEase2', { ff: 8, fb: -4, lean: -1, tip: -6, rEx: -8, rEy: -21, rHx: -2, rHy: -26, wa: -112, gs: -0.5, lEx: 9, lEy: -22, lHx: 6, lHy: -18, op: 0.8, face: 2 });
  // ---- Smoke: up, then into the floor at his own feet; the brim comes down, and he is gone
  A('smUp', { ff: 9, fb: -6, drop: 1, lean: -2, tip: -4, rEx: -2, rEy: -35, rHx: 4, rHy: -40, wa: -70, lEx: 8, lEy: -24, lHx: 12, lHy: -19, face: 2 });
  A('smDown', { ff: 10, fb: -8, drop: 3, lean: 2, tip: 10, rEx: 2, rEy: -25, rHx: 9, rHy: -22, wa: 62, lEx: 8, lEy: -24, lHx: 13, lHy: -22, face: 2 });
  A('smDown2', { ff: 10, fb: -8, drop: 4, lean: 3, tip: 12, rEx: 2, rEy: -25, rHx: 9, rHy: -21, wa: 66, lEx: 8, lEy: -25, lHx: 12, lHy: -24, face: 2 });
  A('smKick', { ff: 10, fb: -8, drop: 2, lean: 0, tip: 4, rEx: 2, rEy: -29, rHx: 9, rHy: -31, wa: 22, lEx: 8, lEy: -25, lHx: 11, lHy: -27, face: 2, cfl: 0.7 });
  A('smHat', { ff: 9, fb: -7, drop: 3, lean: 0, tip: 8, ht: 12, hy: 1.5, rEx: -8, rEy: -20, rHx: -5, rHy: -17, wa: 16, lEx: 11, lEy: -25, lHx: 10, lHy: -34, lf: 1, face: 3, cfl: 0.3 });
  const co = { ff: 11, fb: -9, drop: 7, lean: 4, tip: 4, rEx: 4, rEy: -23, rHx: 9, rHy: -22, wa: 40, lEx: 2, lEy: -21, lHx: -4, lHy: -18, sba: 138, face: 0 };
  A('sxCloud', B(co, { ht: 6, hy: 1 }));
  // ---- at a run: his legs come from the ground he covers (rn)
  const rn = { ff: 8, fb: -8, drop: 4, rEx: -9, rEy: -20, rHx: -7, rHy: -19, wa: 12, lEx: 4, lEy: -20, lHx: 10, lHy: -21, sba: 138 };
  A('blSet', { ff: 8, fb: -9, drop: 6, lean: 3, tip: 4, rEx: -10, rEy: -21, rHx: -7, rHy: -18, wa: 14, lEx: 6, lEy: -20, lHx: 11, lHy: -22, face: 0 });
  A('blRun0', B(rn, { adv: 0.08, rn: 1, lean: 6, tip: 6, cfl: 0.5 }));
  A('blRun1', B(rn, { adv: 0.97, rn: 1, lean: 7, tip: 2, cfl: 0.9, rEx: -7, rHx: -3, rHy: -20, wa: 10 }));
  const bl = { adv: 1, ff: 12, fb: -9, drop: 4, lEx: 1, lEy: -21, lHx: -4, lHy: -18, sba: 138 };
  A('blPoke', B(bl, { lean: 3, tip: 2, rEx: 4, rEy: -28, rHx: 12, rHy: -29, wa: 2, face: 2, cfl: 0.3 }));
  A('blPoke2', B(bl, { drop: 5, lean: 4, tip: -4, rEx: 4, rEy: -28, rHx: 12.5, rHy: -29, wa: 0, face: 2 }));
  A('blClick', B(bl, { drop: 5, lean: 4, tip: -2, rEx: 3, rEy: -28, rHx: 11, rHy: -28.5, wa: 3, face: 0 }));
  A('blClick2', B(bl, { drop: 5, lean: 3, tip: 10, rEx: 0, rEy: -24, rHx: 9, rHy: -28, wa: -8, face: 6 }));
  A('blGrip', B(bl, { drop: 7, lean: 2, tip: 4, rEx: -3, rEy: -23, rHx: 5, rHy: -24, wa: -20, lHx: -5, lHy: -17, face: 0 }));
  A('blCut', B(bl, { ff: 14, fb: -10, drop: 4, lean: 4, tip: 0, rEx: -11, rEy: -25, rHx: -13, rHy: -22, wa: -166, gs: -1, sb: 4, lEx: 10, lEy: -27, lHx: 14, lHy: -33, sba: -34, lf: 1, face: 0, cfl: 0.5 }));
  A('blCutF', B(bl, { ff: 14, fb: -9, drop: 2, lean: 0, tip: -4, rEx: -11, rEy: -25, rHx: -13, rHy: -22, wa: -166, gs: -1, sb: 4, lEx: 11, lEy: -34, lHx: 8, lHy: -43, sba: -92, lf: 1, face: 2, cfl: 0.3 }));
  // ---- Close Shave
  A('shCoil', co);
  A('shCoil2', B(co, { drop: 9, lean: 5, tip: 2, rHx: 10, rHy: -22, wa: 24, sb: 4, lEx: -2, lEy: -22, lHx: -8, lHy: -20, sba: 168 }));
  A('shGo', { adv: 0.1, rn: 1, ff: 10, fb: -10, drop: 7, lean: 8, tip: 4, rEx: 2, rEy: -21, rHx: 8, rHy: -21, wa: 18, sb: 4, lEx: -2, lEy: -22, lHx: -9, lHy: -22, sba: 176, cfl: 0.6, face: 0 });
  A('shRun', { adv: 0.95, rn: 1, ff: 10, fb: -10, drop: 7, lean: 9, tip: 2, rEx: 0, rEy: -20, rHx: 6, rHy: -21, wa: 14, sb: 4, lEx: -2, lEy: -22, lHx: -9, lHy: -21, sba: 172, cfl: 1, face: 0 });
  const s1 = { adv: 1, sb: 4 }, gb = { rEx: -11, rEy: -25, rHx: -13, rHy: -22, wa: -166, gs: -1 };          // (gb: the pistol hand out of the way, behind)
  A('shLow', B(s1, B(gb, { ff: 13, fb: -9, drop: 10, lean: 5, tip: 4, lEx: 1, lEy: -20, lHx: -5, lHy: -20, sba: 170, lf: 1, cfl: 0.8 })));
  A('shRise', B(s1, B(gb, { ff: 12, fb: -9, drop: 3, lean: 1, tip: -4, lEx: 10, lEy: -27, lHx: 14, lHy: -34, sba: -36, lf: 1, cfl: 0.5 })));
  A('shRiseF', B(s1, B(gb, { ff: 11, fb: -7, drop: 0, lean: -3, tip: -8, lEx: 10, lEy: -35, lHx: 6, lHy: -44, sba: -100, lf: 1, cfl: 0.2 })));
  A('shT0', B(s1, { ff: 5, fb: -5, drop: 3, lean: 0, tip: 0, rEx: -8, rEy: -22, rHx: -2, rHy: -25, wa: -96, gs: -1, lEx: 8, lEy: -30, lHx: 2, lHy: -37, sba: -92, cfl: 0.5 }));
  A('shT1', B(s1, { fl: 0, ff: 5, fb: -5, drop: 3, lean: 0, tip: 0, rEx: -8, rEy: -22, rHx: 2, rHy: -25, wa: -96, gs: -1, lEx: 8, lEy: -30, lHx: 2, lHy: -36, sba: -88, cfl: 0.7 }));
  A('shT2', B(s1, { fl: 0, ff: 5, fb: -6, drop: 4, lean: 2, tip: 4, rEx: -8, rEy: -22, rHx: 3, rHy: -25, wa: -96, gs: -1, lEx: 9, lEy: -28, lHx: 9, lHy: -33, sba: -28, cfl: 1.1 }));
  A('shT3', B(s1, { ff: 6, fb: -5, drop: 4, lean: 0, tip: 2, rEx: -8, rEy: -22, rHx: -3, rHy: -25, wa: -96, gs: -1, lEx: -3, lEy: -33, lHx: -7, lHy: -32, sba: -156, cfl: 1.1 }));
  A('shBack', B(s1, B(gb, { ff: 13, fb: -9, drop: 4, lean: 4, tip: 2, lEx: 9, lEy: -26, lHx: 15, lHy: -29, sba: 4, lf: 1, cfl: 1.1 })));
  A('shBackF', B(s1, B(gb, { ff: 13, fb: -9, drop: 6, lean: 6, tip: 8, lEx: 10, lEy: -23, lHx: 11, lHy: -19, sba: 30, lf: 1, cfl: 0.7 })));
  const s3 = { lEx: 2, lEy: -20, lHx: -5, lHy: -18, sba: 163 };          // (the blade trailing low behind him)
  A('shLift', B(s1, B(s3, { ff: 12, fb: -5, drop: 2, lean: 0, tip: -6, rEx: -9, rEy: -36, rHx: -2, rHy: -43, wa: -112, cfl: 0.3 })));
  A('shLift2', B(s1, B(s3, { ff: 12, fb: -5, drop: 0, lean: -3, tip: -10, rEx: -9, rEy: -38, rHx: -4, rHy: -45, wa: -126, cfl: 0.2 })));
  A('shButt', B(s1, B(s3, { ff: 14, fb: -9, drop: 6, lean: 7, tip: 8, rEx: 4, rEy: -33, rHx: 12, rHy: -31, wa: -62, cfl: 0.7 })));
  A('shButtF', B(s1, B(s3, { ff: 14, fb: -9, drop: 8, lean: 8, tip: 12, rEx: 5, rEy: -26, rHx: 11, rHy: -22, wa: -34, cfl: 0.5 })));
  // ---- and home: a long leap back, a skid, the sabre away, the pistol up
  A('hbGath', B(s1, B(s3, { ff: 9, fb: -6, drop: 9, lean: 2, tip: 4, rEx: -8, rEy: -21, rHx: -3, rHy: -18, wa: 4, face: 2 })));
  A('hbAir', B(s1, { adv: 0.54, hb: 1, ff: 12, fb: 4, ffy: 7, fby: 4, drop: 0, lean: -2, tip: 2, rEx: -8, rEy: -27, rHx: -14, rHy: -30, wa: -60, lEx: 10, lEy: -30, lHx: 14, lHy: -36, sba: -50, lf: 1, cfl: 0.4, face: 2 }));
  A('hbLand', B(s1, { adv: 0.1, hb: 1, ff: 13, fb: -10, drop: 8, lean: 4, tip: 8, rEx: -9, rEy: -22, rHx: -10, rHy: -20, wa: 8, lEx: 10, lEy: -25, lHx: 14, lHy: -23, sba: 20, lf: 1, cfl: 0.3, face: 4 }));
  A('hbLand2', { adv: 0, sb: 4, ff: 13, fb: -10, drop: 7, lean: 3, tip: 8, rEx: -9, rEy: -22, rHx: -9, rHy: -19, wa: 4, lEx: 9, lEy: -24, lHx: 12, lHy: -21, sba: 16, lf: 1, face: 4 });
  A('shPut', { sb: 4, ff: 10, fb: -6, drop: 2, lean: 0, tip: 6, rEx: -9, rEy: -21, rHx: -5, rHy: -16, wa: 20, lEx: 2, lEy: -21, lHx: -4, lHy: -18, sba: 138, face: 2 });
  A('shPut2', { sb: 0, ff: 10, fb: -6, drop: 2, lean: 0, tip: 4, rEx: -9, rEy: -21, rHx: -4, rHy: -17, wa: 0, lEx: 2, lEy: -21, lHx: -4, lHy: -18, sba: 138, face: 2 });
  // ---- Coat Tail: his back to them, the coat out like a curtain; the blade comes round from behind it
  A('ctRun0', B(rn, { adv: 0.08, rn: 1, lean: 6, tip: 6, lEx: 1, lEy: -21, lHx: -4, lHy: -18, cfl: 0.5 }));
  A('ctRun1', B(rn, { adv: 0.97, rn: 1, lean: 7, tip: 2, lEx: 1, lEy: -21, lHx: -4, lHy: -18, cfl: 0.9 }));
  const ct = { adv: 1, rEx: -8, rEy: -21, rHx: -3, rHy: -19, wa: 22 };
  A('ctA', B(ct, { ff: 6, fb: -6, drop: 5, lean: 0, tip: 4, lEx: 3, lEy: -21, lHx: -3, lHy: -18, sba: 138, cfl: 0.8 }));
  A('ctB', B(ct, { fl: 0, ff: 6, fb: -6, drop: 5, lean: 0, tip: 4, rHx: 3, lEx: 3, lEy: -21, lHx: -2, lHy: -18, sba: -222, cfl: 0.8, sp: 0.2 }));
  A('ctHide', B(ct, { fl: 0, ff: 9, fb: -8, drop: 5, lean: 1, tip: -6, rHx: 4, sb: 4, lEx: 8, lEy: -24, lHx: 9, lHy: -22, sba: -20, cfl: 0.9, sp: 1, face: 2 }));
  A('ctHide2', B(ct, { fl: 0, ff: 9, fb: -8, drop: 7, lean: 2, tip: -10, rHx: 4, sb: 4, lEx: 9, lEy: -25, lHx: 11, lHy: -25, sba: -30, cfl: 0.9, sp: 1, face: 2 }));
  A('ctC', B(ct, { fl: 0, ff: 5, fb: -5, drop: 4, lean: 1, tip: 0, rHx: 3, sb: 4, lEx: 9, lEy: -29, lHx: 9, lHy: -34, sba: -26, cfl: 1.1, sp: 0.8 }));
  A('ctD', B(ct, { ff: 5, fb: -5, drop: 4, lean: 0, tip: 0, sb: 4, lEx: -3, lEy: -34, lHx: -7, lHy: -34, sba: -154, cfl: 1.1, sp: 0.6 }));
  A('ctCut', B(s1, B(gb, { ff: 13, fb: -8, drop: 2, lean: 3, tip: 0, lEx: 9, lEy: -31, lHx: 15, lHy: -34, sba: 0, lf: 1, cfl: 1.1, sp: 0.5 })));
  A('ctCutF', B(s1, B(gb, { ff: 13, fb: -8, drop: 4, lean: 5, tip: 6, lEx: 10, lEy: -26, lHx: 12, lHy: -23, sba: 34, lf: 1, cfl: 0.8 })));
  A('ctE', B(ct, { ff: 6, fb: -5, drop: 6, lean: 1, tip: 4, sb: 4, lEx: 8, lEy: -22, lHx: 9, lHy: -20, sba: 16, cfl: 0.7 }));
  A('ctG', B(ct, { fl: 0, ff: 6, fb: -5, drop: 6, lean: 1, tip: 4, rHx: 3, sb: 4, lEx: 8, lEy: -22, lHx: -4, lHy: -22, sba: -196, cfl: 0.9, sp: 0.3 }));
  A('ctI', B(ct, { fl: 0, ff: 8, fb: -8, drop: 9, lean: 3, tip: -4, rHx: 3, sb: 4, lEx: 9, lEy: -22, lHx: 10, lHy: -17, sba: 14, cfl: 1, sp: 1, face: 2 }));
  A('ctJ', B(ct, { ff: 8, fb: -8, drop: 10, lean: 1, tip: 2, sb: 4, lEx: -2, lEy: -22, lHx: -8, lHy: -18, sba: 166, cfl: 1.1, sp: 0.6 }));
  A('ctLowM', B(s1, B(gb, { ff: 11, fb: -10, drop: 10, lean: 3, tip: 3, lEx: 6, lEy: -20, lHx: 6, lHy: -19, sba: 84, sbl: 0.42, lf: 1, cfl: 1.1, sp: 0.5 })));
  A('ctLow', B(s1, B(gb, { ff: 15, fb: -11, drop: 10, lean: 5, tip: 4, lEx: 9, lEy: -22, lHx: 15, lHy: -22, sba: 6, lf: 1, cfl: 1.1, sp: 0.4 })));
  A('ctLowF', B(s1, B(gb, { ff: 14, fb: -10, drop: 7, lean: 3, tip: -2, lEx: 11, lEy: -29, lHx: 13, lHy: -36, sba: -56, lf: 1, cfl: 0.6 })));
  // ---- the reload: one knee, the cylinder out, the cases tipped, six rounds off the belt one at a time
  const kn = { ff: 11, fb: -14, drop: 9, lean: 0, tip: 12, face: 4, rEx: -4, rEy: -19, lf: 2 };
  A('rlDown', B(kn, { rHx: 6, rHy: -24, wa: -30, lEx: 10, lEy: -22, lHx: 11, lHy: -18 }));
  A('rlOpen', B(kn, { rHx: 7, rHy: -25, wa: -50, cy: 1, lEx: 10, lEy: -22, lHx: 12, lHy: -17 }));
  A('rlTip', B(kn, { rHx: 8, rHy: -28, wa: -100, cy: 1, lEx: 10, lEy: -20, lHx: 8, lHy: -16, tip: 4 }));
  A('rlTip2', B(kn, { rHx: 8, rHy: -24, wa: -108, cy: 1, lEx: 10, lEy: -20, lHx: 8, lHy: -16, tip: 8 }));
  A('rlBelt', B(kn, { rHx: 8, rHy: -25, wa: -8, cy: 1, lEx: 9, lEy: -19, lHx: 3, lHy: -14.5 }));
  A('rlIn', B(kn, { rHx: 8, rHy: -25.5, wa: -10, cy: 1, lEx: 10, lEy: -19, lHx: 12.5, lHy: -17.5, tip: 14 }));
  A('sxLoad', B(kn, { rHx: 8, rHy: -25, wa: -14, cy: 1, lEx: 10, lEy: -19, lHx: 12, lHy: -16.5, tip: 6, face: 0 }));
}

// ---------------------------------------------------------------- what the moves add to his body, every frame
// his legs at a run: each foot down for 20 of every 50 pixels, then back, up and through
function sixRun(p, d, w) {
  const C = 50, foot = k => { const c = ((k % 1) + 1) % 1, g = 0.4; if (c < g) return { x: 10 - 20 * c / g, up: 0 }; const u = (c - g) / (1 - g); return { x: lerp(-10, 10, smooth(u)) - 3 * Math.sin(u * Math.PI), up: 6 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.8) }; };
  const a = foot(d / C), b = foot(d / C + 0.5);
  p.ff = lerp(p.ff, a.x + 1, w); p.fb = lerp(p.fb, b.x + 1, w); p.ffy = lerp(p.ffy || 0, a.up, w); p.fby = lerp(p.fby || 0, b.up, w); p.drop -= 2 * Math.abs(Math.sin(d / C * 2 * Math.PI)) * w;
}
// who a shot is for, and where on them it lands
const sixHitAt = (V, u) => { const A = V.artOf(u), v = V.of(u); return { x: (v ? v.x : u.x) + (A.hitX || 5), y: u.y - (A.hitY || 25) }; };
// where a coin hangs: up over the one it is for, a little to his side of them (k 1: the first of two, half way back)
const sixCoinAt = (V, u, k = 0) => ({ x: u.x + (k ? 74 : 20), y: u.y - (k ? 92 : 102) });
const sixShotNow = (a, t) => { let s = null; for (const q of a.shots || []) if (!s || t >= q.at) s = q; return s; };
{
  const st0 = ART.sixshot.state;
  ART.sixshot.state = function (v, p, t, a) {
    const V = View, d = V.dirOf(v.u);
    if (p.slx) v.x += Math.round(d * p.slx);
    if (p.hb > 0) { const k = clamp((p.adv - 0.1) / 0.9, 0, 1); v.lift -= Math.round(p.hb * 104 * k * (1 - k)); }
    if (p.rn > 0) sixRun(p, Math.abs(v.x - v.u.x), p.rn);
    if (a && p.am > 0 && a.shots) {
      const s = sixShotNow(a, t), T = s.aim || (s.round === 'bank' ? sixCoinAt(V, s.tgt, a.id === 'sxCoins' ? 1 : 0) : sixHitAt(V, s.tgt)), h = sixAt(v, sixRig(p).hand), ang = Math.atan2(T.y - h.y + (s.aim || s.round === 'bank' ? 0 : 2), v.flip ? h.x - T.x : T.x - h.x) / D2R;
      p.wa = lerp(p.wa, ang, Math.min(1, p.am));
    }
    // reloading, between turns: he thumbs the last of them home and keeps an eye on the party
    if (!a && v.u.stance === 'sxLoad' && !(v.react && t >= v.react.t0)) { const q = Math.floor(t * 12) / 12 % 2.4; if (q < 0.5) { p.lHx += 1.5 * Math.sin(q / 0.5 * Math.PI); p.lHy -= 2 * Math.sin(q / 0.5 * Math.PI); } if (q > 1.2 && q < 1.9) { p.tip += 8; p.face = 4; } }
    // none of a string got through: now and then he blames the pistol (v.sxMiss)
    if (a) v.sxWas = a;
    else if (v.sxWas) { const w = v.sxWas; v.sxWas = null; if (w.shots && w.blows.length && w.blows.every(b => b.grade && b.grade !== 'miss' && b.grade !== 'wrong') && (v.sxBl = (v.sxBl || 0) + 1) % 3 === 1 && !v.u.stance) v.sxMiss = t; }
    st0.call(this, v, p, t, a);
  };
}

// ---------------------------------------------------------------- effects
const SIX_FIRE = ['#ffffff', '#fff6c0', '#ffd24a', '#ff9a2a', '#a8481a'], SIX_BR = ['#ffffff', '#fff0c0', '#ffce6a', '#b87a28'];
// the muzzle: a hard star of white and yellow for two drawings, a few sparks, and it is gone
FX_KINDS.sixFlash = function (q, e, u, dt) {
  const f = Math.floor(dt * 30), c = Math.cos(e.ang), s = Math.sin(e.ang), w = e.w, P = (k, m, col) => sixPx(q, e.x + c * k - s * m, e.y + s * k + c * m, col);
  if (f < 2) {
    const L = (f ? 15 : 21) * w, R = (f ? 4 : 6.5) * w;
    for (let k = -2; k < L; k += 0.6) { const r = R * Math.sin(Math.PI * Math.pow(clamp((k + 2) / (L + 2), 0, 1), 0.55)) * 0.7; for (let m = -r; m <= r; m += 0.6) P(k, m, Math.abs(m) < r * 0.45 ? SIX_FIRE[0] : Math.abs(m) < r * 0.8 ? SIX_FIRE[1] : SIX_FIRE[2]); }
    for (const a of [-1.15, -0.6, 0.6, 1.15, 2.5, -2.5]) { const n = (Math.abs(a) > 2 ? 6 : 12) * w * (f ? 0.6 : 1), ca = Math.cos(e.ang + a), sa = Math.sin(e.ang + a); for (let k = 1; k < n; k += 0.7) sixPx(q, e.x + ca * k, e.y + sa * k, k < n * 0.5 ? SIX_FIRE[1] : SIX_FIRE[2]); }
  } else for (let i = 0; i < 9 * w; i++) { const k = (6 + 24 * hash2(i, 1, e.seed)) * w * (0.4 + u), m = (hash2(i, 2, e.seed) - 0.5) * 9 * w; P(k, m, SIX_FIRE[2 + (f > 3 ? 1 : 0) + (i % 2)]); }
  q.globalAlpha = 1;
};
// powder smoke rolling out of the barrel: it shoots forward, stops, curls over on itself and hangs, and is eaten away from
// its edges in. One body, shaded as one (the lumps are only its shape)
const sixNoise = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), u = smooth(x - a), v = smooth(y - b); return lerp(lerp(hash2(a, b, s), hash2(a + 1, b, s), u), lerp(hash2(a, b + 1, s), hash2(a + 1, b + 1, s), u), v); };
function sixSmokeBody(q, L, thin, seed, al, dt, warm = 0) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const l of L) { x0 = Math.min(x0, l.x - l.r * 1.5); x1 = Math.max(x1, l.x + l.r * 1.5); y0 = Math.min(y0, l.y - l.r * 1.5); y1 = Math.max(y1, l.y + l.r * 1.5); }
  const T = Math.floor(dt * 15) / 15, my = (y0 + y1) / 2, hy = Math.max(3, (y1 - y0) / 2);
  const no = (x, y) => 0.5 * sixNoise(x / 8 - T * 0.8, y / 5.5 + T * 1.6, seed) + 0.32 * sixNoise(x / 4 + T * 0.5, y / 3 + T * 2.6, seed + 5) + 0.18 * sixNoise(x / 2, y / 1.8 + T * 3, seed + 9);
  // (the puffs add up into one shape, so no edge between two of them ever shows)
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let h = 0; for (const l of L) { const dx = (x - l.x) / (l.r * 1.5), dy = (y - l.y) * 1.1 / (l.r * 1.5), d = dx * dx + dy * dy; if (d < 1) h += (1 - d) * (1 - d); }
    if (h <= 0.04) continue; h = Math.min(1.1, h);
    const n = no(x, y), k = h * 0.95 + (n - 0.5) * 1.5 - thin * 1.35; if (k < 0.26) continue;
    const c = (n - no(x - 1, y - 2)) * 1.5 + (y - my) / hy * 0.5 - (n - 0.5) * 0.8 + (((x + y) & 1) ? 0.05 : -0.05);
    sixPx(q, x, y, warm > 0.5 && c < 0.1 ? '#fff0c0' : warm > 0.2 && c < 0.3 ? '#e8b070' : c < -0.3 ? SIX_SMOKE[3] : c < 0.1 ? SIX_SMOKE[2] : c < 0.45 ? SIX_SMOKE[1] : SIX_SMOKE[0], k < 0.44 ? al * 0.5 : al);
  }
  q.globalAlpha = 1;
}
FX_KINDS.sixRoll = function (q, e, u, dt) {
  const c = Math.cos(e.ang), s = Math.sin(e.ang), n = Math.round(9 * e.w), L = [];
  for (let i = 0; i < n; i++) {
    const b = dt - i * 0.008; if (b <= 0) continue; const h = hash2(i, 4, e.seed), k = i / (n - 1), go = 1 - Math.exp(-b * 8), far = (1 + 30 * k) * e.w * go, off = Math.sin(i * 2.1 + e.seed) * (1 + 5 * k) * e.w * (1 - Math.exp(-b * 3)), r = (1.4 + 3.6 * Math.sin(Math.PI * (0.18 + 0.7 * k)) * (0.7 + 0.6 * h)) * e.w * (0.45 + 0.75 * (1 - Math.exp(-b * 4)));
    L.push({ x: e.x + c * far - s * off + b * 5, y: e.y + s * far + c * off - b * (4 + 7 * h) * (0.5 + b), r });
  }
  if (L.length) sixSmokeBody(q, L, smooth(clamp((u - 0.1) / 0.9, 0, 1)) * 0.95, e.seed, 0.9 - 0.3 * u, dt, clamp(1 - dt / 0.12, 0, 1));
};
// a shot: a white line for two drawings, then what it left in the air, breaking up
FX_KINDS.sixTrace = function (q, e, u, dt) {
  const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, f = Math.floor(dt * 30), go = clamp(dt / (e.fly || 0.05), e.ricochet ? 0 : 0.2, 1), w = e.w || 1;
  for (let k = 0; k < L * go; k++) {
    const x = e.x0 + dx * k / L, y = e.y0 + dy * k / L, near = go < 1 ? k / (L * go) : 1;
    if (f < 3 || (e.ricochet && go < 1)) { const a = k / L > go - 0.5 ? 1 : 0.4; sixPx(q, x, y, SIX_FIRE[f < 2 ? 0 : 1], a); if (w > 1) { sixPx(q, x, y - 1, SIX_FIRE[2], a); sixPx(q, x, y + 1, SIX_FIRE[2], a); if (near > 0.9) { sixPx(q, x, y - 2, SIX_FIRE[3]); sixPx(q, x, y + 2, SIX_FIRE[3]); } } }
    else if (hash2(Math.floor(k / 3), 3, e.seed) > u * 1.3 - 0.1) sixPx(q, x, y - dt * 6 * hash2(Math.floor(k / 5), 7, e.seed), SIX_SMOKE[2 + (k % 2)], 0.6 - 0.5 * u);
  }
  q.globalAlpha = 1;
};
// where a shot lands: w how heavy; dx dy the way it was going
FX_KINDS.sixHit = function (q, e, u, dt) {
  const f = Math.floor(dt * 30), w = e.w, a0 = Math.atan2(e.dy, e.dx);
  if (f < 2) { const R = (f ? 5 : 8) * w; for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, n = R * (i % 2 ? 0.55 : 1.25); for (let k = 0; k < n; k += 0.7) sixPx(q, e.x + Math.cos(a) * k, e.y + Math.sin(a) * k, k < n * 0.55 ? '#ffffff' : SIX_FIRE[1], 1, k < n * 0.3 ? 2 : 1, k < n * 0.3 ? 2 : 1); } }
  for (let i = 0; i < 9 * w; i++) { const a = a0 + (hash2(i, 1, e.seed) - 0.5) * 2.3 + (i % 4 === 0 ? Math.PI : 0), sp = (60 + 130 * hash2(i, 2, e.seed)) * w, k = sp * (1 - Math.exp(-dt * 6)) / 6, x = e.x + Math.cos(a) * k, y = e.y + Math.sin(a) * k + 90 * dt * dt; for (let j = 0; j < 4 * (1 - u); j++) sixPx(q, x - Math.cos(a) * j, y - Math.sin(a) * j, SIX_FIRE[Math.min(4, j + (u > 0.5 ? 2 : 1))], 1 - u * 0.6); }
  if (w > 1.3) { const r = 5 + 26 * (1 - Math.pow(1 - u, 3)); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; if (hash2(i >> 2, 6, e.seed) < u * 1.2 - 0.1) continue; sixPx(q, e.x + Math.cos(a) * r * 0.55, e.y + Math.sin(a) * r, u < 0.35 ? SIX_FIRE[1] : SIX_FIRE[3], 1 - u * 0.5); } }
  q.globalAlpha = 1;
};
// a coin in the air: up off his thumb, over to the one it is for, slow at the top and turning; shot, it rings and is knocked
// away (e.shotT), or it falls on somebody (e.fallT, e.fall: where)
FX_KINDS.sixCoinUp = function (q, e, u, dt, t) {
  let x, y, spin = 9, k = clamp(dt / e.up, 0, 1); const d0 = Math.sign(e.x1 - e.x0) || -1;
  x = lerp(e.x0, e.x1, k < 1 ? k * (1.35 - 0.35 * k) : 1); y = lerp(e.y0, e.y1, 1 - (1 - k) * (1 - k));
  if (k >= 1) y += 1.5 * (1 - Math.cos((dt - e.up) * 3));
  if (e.fallT && t > e.fallT) {
    const z = clamp((t - e.fallT) / (e.landT - e.fallT), 0, 1), b = t - e.landT; x = lerp(e.x1, e.fall.x, smooth(z)); y = lerp(y, e.fall.y, z * z); spin = 16;
    if (b > 0) { x = e.fall.x + 26 * Math.min(b, 0.62) + 5 * (1 - Math.exp(-Math.max(0, b - 0.62) * 6)); y = e.fall.y - 70 * b + 226 * b * b; if (y > e.fy) { y = e.fy; spin = 0; if (b > 1.3) return; } }
  } else if (e.shotT && t > e.shotT) {
    const b = t - e.shotT; if (b < e.ring) { spin = 34; y += Math.sin(b * 90) * 1.2; } else if (!e.fallT) { const c = b - e.ring, fy = e.rest ? e.rest.y : e.fy, H = fy - y, T1 = (80 + Math.sqrt(6400 + 960 * H)) / 480, to = e.rest ? e.rest.x - e.x1 : 60 * T1, k1 = Math.min(1, c / T1); spin = 20;
      if (c < T1) { x += to * 0.86 * k1; y += -80 * c + 240 * c * c; }
      else { const z = Math.min(c - T1, 0.3); x += to * lerp(0.86, 1, 1 - Math.exp(-(c - T1) * 8)); y = fy - Math.max(0, 66 * z - 240 * z * z); if (c - T1 > 0.28) { spin = 0; if (e.b && e.b.grade === 'clean') { x += 70 * (c - T1 - 0.28) * d0; if (c > T1 + 0.7) return; } else if (c > T1 + (e.rest ? 0.5 : 1)) return; } } }
  }
  const a = spin ? Math.abs(Math.sin(dt * spin)) : 0.5, n = a > 0.75 ? 3 : a > 0.5 ? 2 : a > 0.25 ? 1 : 0;
  // (going up it draws a thin gold line after it)
  if (k > 0.05 && k < 1) for (let i = 1; i < 9; i++) { const j = Math.max(0, k - i * 0.028); sixPx(q, lerp(e.x0, e.x1, j * (1.35 - 0.35 * j)), lerp(e.y0, e.y1, 1 - (1 - j) * (1 - j)), i < 4 ? '#ffe69c' : '#dca83c', 0.8 - i * 0.08); }
  for (let dy = -3; dy <= 3; dy++) for (let dx = -n; dx <= n; dx++) { if (n > 1 && Math.hypot(dx * 3 / n, dy) > 3.3) continue; const c = dx + dy; sixPx(q, x + dx, y + dy, Math.hypot(dx * 3 / Math.max(1, n), dy) > 2.6 && c > 0 ? '#7a5010' : c < -2 ? '#ffffff' : c < 1 ? '#ffe69c' : c < 3 ? '#dca83c' : '#a0701c'); }
  // it flashes each time its face comes round
  if (a > 0.93 && y < e.fy - 4) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let j = 4; j < 9; j++) sixPx(q, x + dx * j, y + dy * j, j < 6 ? '#ffffff' : '#ffe69c', j < 6 ? 1 : 0.6);
  if (e.shotT && t > e.shotT && t < e.shotT + e.ring) { const b = (t - e.shotT) / e.ring, r = 4 + 12 * b; for (let i = 0; i < 28; i++) { const g = i / 28 * TAU; if ((i + Math.floor(b * 8)) % 3 === 0) continue; sixPx(q, x + Math.cos(g) * r, y + Math.sin(g) * r, b < 0.4 ? '#ffffff' : '#ffce6a', 1 - b * 0.7); } }
  q.globalAlpha = 1;
};
// the sabre's cut: the ground the blade really covered, read off his own poses; bright at the edge, brass behind, torn at its tail
FX_KINDS.sixCut = function (q, e, u, dt) {
  const S = e.S, n = S.length - 1, head = clamp(dt / e.T, 0, 1) * n, tail = clamp((dt - 0.06) / (e.T + 0.08), 0, 1) * n, seen = new Set();
  for (let i = Math.max(0, head - 0.001); i >= tail;) {
    const j = Math.min(n - 1, Math.floor(i)), f = i - j, A = S[j], B = S[j + 1], age = clamp((head - i) / Math.max(1, n * 0.85), 0, 1), r0 = 0.5 + 0.46 * Math.pow(age, 0.8), bx = lerp(A.bx, B.bx, f), by = lerp(A.by, B.by, f), tx = lerp(A.tx, B.tx, f), ty = lerp(A.ty, B.ty, f);
    for (let r = 1; r > r0; r -= 0.034) {
      const x = Math.round(lerp(bx, tx, r)), y = Math.round(lerp(by, ty, r)), key = x * 4096 + y; if (seen.has(key)) continue; seen.add(key);
      const k = (r - r0) / Math.max(0.04, 1 - r0); if (k < 0.5 && age > 0.15 && sixNoise(i * 0.9, r * 9, e.seed) < age * 1.1 * (1 - k)) continue;
      sixPx(q, x, y, r > 0.955 ? SIX_BR[0] : k > 0.66 ? SIX_BR[age < 0.35 ? 0 : 1] : k > 0.36 ? SIX_BR[age < 0.5 ? 1 : 2] : SIX_BR[age < 0.3 ? 2 : 3], age > 0.7 ? 0.8 : 1);
    }
    i -= Math.max(0.02, 0.6 / Math.max(0.6, Math.hypot(B.tx - A.tx, B.ty - A.ty)));
  }
  q.globalAlpha = 1;
};
function sixCutFx(V, a, T0, T1) {
  const K = actionKeys(a), n = 16, s = V.strikeAt(a), u = a.actor, S = [];
  for (let i = 0; i <= n; i++) {
    const p = poseAt(K, SIX_POSES, 'idle', lerp(T0, T1, i / n)), B = sixBladeAt(sixRig(p).handL, p.sba, p.sbl), x = lerp(u.x, s.x, p.adv), y = lerp(u.y, s.y, p.adv), m = p.fl > 0.5 ? -1 : 1, b = B(0.1), c = B(1);
    S.push({ bx: x + m * b.x, by: Math.min(y + 1, y + b.y), tx: x + m * c.x, ty: Math.min(y + 1, y + c.y) });
  }
  Fx.kind('sixCut', { S, T: T1 - T0, t0: T0, life: T1 - T0 + 0.3 });
}
// the smoke he hides in: it bursts off the floor, stands while he is in it, and is torn open and thins once he has gone (v.sxOut)
// One rolling body, lit from the upper left by its own folds; he shows in it only as a darker shape, and the sabre as a glint
FX_KINDS.sixCloud = function (q, e, u, dt, t) {
  const out = e.v.sxOut != null && e.v.sxOut > e.t0 ? clamp((t - e.v.sxOut) / 1.5, 0, 1) : clamp((dt - 4.2) / 1, 0, 1), up = 1 - Math.exp(-dt * 5.5), d = View.dirOf(e.v.u); if (out >= 1) return;
  const T = Math.floor(dt * 15) / 15, W = 64, H = 76, hw = lerp(16, 46, up) + 16 * out, hh = lerp(10, 33, up) + 4 * out, F = new Float32Array((W * 2 + 1) * (H + 1)), at = (x, y) => F[clamp(y, 0, H) * (W * 2 + 1) + clamp(x, -W, W) + W];
  for (let y = 0; y <= H; y++) for (let x = -W; x <= W; x++) F[y * (W * 2 + 1) + x + W] = 0.5 * sixNoise(x / 12 - T * 0.25, y / 8 - T * 0.9, 971) + 0.32 * sixNoise(x / 5.5 + T * 0.3, y / 4 - T * 1.5, 972) + 0.18 * sixNoise(x / 2.6, y / 2 - T * 2, 973);
  const dark = e.v.sxOut == null && up > 0.6 && e.v.st && e.v.st.c ? e.v.st : null;
  for (let y = 0; y <= H; y++) for (let x = -W; x <= W; x++) {          // (y: up from the floor)
    const tear = out * (y > 8 && y < 34 ? 1.5 : 1), X = x - d * out * 26 * (y > 8 && y < 34 ? 1.3 : 0.5), h = 1 - Math.pow(X / hw, 2) - Math.pow((y - hh * 0.78) / hh, 2), n = at(x, y), k = h * 1.1 + n * 1.3 - 0.62 - tear * 1.15; if (k < 0.12 || (y < 2 && n < 0.5)) continue;
    const c = (n - at(x - 2, y + 3)) * 1.5 + (hh * 0.75 - y) / hh * 0.5 + (n - 0.5) * 0.7 + (k < 0.35 ? -0.12 : 0) + (((x + y) & 1) ? 0.05 : -0.05); sixPx(q, e.x + x, e.y + 1 - y, dt < 0.12 && y < 20 ? '#fff0c0' : c < -0.34 ? SIX_SMOKE[3] : c < 0.1 ? SIX_SMOKE[2] : c < 0.52 ? SIX_SMOKE[1] : SIX_SMOKE[0], (k < 0.28 ? 0.45 : 0.92) * (1 - 0.35 * out));
  }
  if (dark) {
    const c = e.sil || (e.sil = document.createElement('canvas')); if (c.width !== dark.w || c.height !== dark.h) { c.width = dark.w; c.height = dark.h; } const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(dark.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2430'; g.fillRect(0, 0, c.width, c.height);
    q.save(); q.globalAlpha = 0.62 * clamp((up - 0.6) / 0.3, 0, 1); q.translate(Math.round(e.v.x), Math.round(e.v.y + (e.v.lift || 0))); if (e.v.flip) q.scale(-1, 1); q.drawImage(c, 0, 0, dark.w, dark.h, dark.ox, dark.oy, dark.w, dark.h); q.restore();
  }
  q.globalAlpha = 1;
};
// light running out along the blade to its point, and a hard white star there
FX_KINDS.sixGlint = function (q, e, u) {
  const k = clamp(u / 0.45, 0, 1), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k); for (let i = 0; i < 12; i++) { const j = k - i * 0.035; if (j > 0 && u < 0.6) sixPx(q, lerp(e.x0, e.x1, j), lerp(e.y0, e.y1, j), i < 5 ? '#ffffff' : '#cfe0f4', 1 - i / 13); }
  if (u > 0.4) { const g = Math.sin(clamp((u - 0.4) / 0.6, 0, 1) * Math.PI), n = 9 * g; for (let i = -n; i <= n; i++) { sixPx(q, x + i, y, Math.abs(i) < n * 0.6 ? '#ffffff' : '#cfe0f4'); sixPx(q, x, y + i * 0.75, Math.abs(i) < n * 0.6 ? '#ffffff' : '#cfe0f4'); } for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) sixPx(q, x + a, y + b, '#ffffff', g); }
  q.globalAlpha = 1;
};
// small brass things thrown on the floor: the spent cases of a reload, or live rounds he has dropped (their colours in e.c)
FX_KINDS.sixBits = function (q, e, u, dt) {
  for (let i = 0; i < e.n; i++) {
    const s = dt - i * (e.gap || 0.03); if (s < 0) continue;
    const vx = (hash2(i, 1, e.seed) - 0.5) * e.sp + (e.vx || 0), v0 = e.vy * (0.6 + 0.6 * hash2(i, 2, e.seed)), g = 420, H = e.fy + 1 + 4 * hash2(i, 3, e.seed) - e.y, T1 = (v0 + Math.sqrt(v0 * v0 + 2 * g * H)) / g, vb = v0 * 0.2 + 46, T2 = 2 * vb / g, down = s >= T1 + T2;
    let x, y, r; if (s < T1) { x = e.x + vx * s; y = e.y - v0 * s + g * s * s / 2; r = s * 14 + i; } else { const b = Math.min(s - T1, T2); x = e.x + vx * T1 + vx * 0.5 * b + 4 * (1 - Math.exp(-Math.max(0, s - T1 - T2) * 5)) * Math.sign(vx); y = e.y + H - vb * b + g * b * b / 2; r = down ? i : s * 18 + i; }
    if (u > 0.75 && hash2(i, 9, e.seed) < (u - 0.75) * 4) continue;
    const c = Math.cos(r), z = Math.sin(r) * (down ? 0.15 : 1); for (let k = -2; k <= 2; k++) sixPx(q, x + c * k, y + z * k, k === 2 ? (e.c ? e.c[i % e.c.length] : '#4e3208') : k > 0 ? '#dca83c' : '#ffe69c'); if (!down) sixPx(q, x, y - 1, '#ffffff');
  }
  q.globalAlpha = 1;
};
// the coat's wind along the floor as he comes round: two thin curls of dust thrown out flat
FX_KINDS.sixGust = function (q, e, u) {
  for (let j = 0; j < 2; j++) for (let i = 0; i < 46; i++) { const k = i / 46, a = (e.a0 + e.sw * k * Math.min(1, u * 2.4)) * D2R, r = (16 + 22 * u) * (1 + 0.22 * j); if (hash2(i, j, e.seed) < u * 1.2 - k * 0.3) continue; sixPx(q, e.x + e.dir * Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3 - 2 * j, j ? '#8e7a62' : '#c8b08a', 0.8 - 0.6 * u, 2, 1); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- when they happen
function sixBang(V, a, s, t, dir) {
  const at = s.fire, big = s.round === 'big', w = big ? 1.7 : 1, T = s.aim || (s.round === 'bank' ? sixCoinAt(V, s.tgt, a.id === 'sxCoins' ? 1 : 0) : sixHitAt(V, s.tgt));
  Sfx.play(big ? 'sixShotBig' : 'sixShot', Math.max(0, at - t));
  // (the muzzle is read off his pose at the moment it goes off)
  const p = Object.assign({}, poseAt(actionKeys(a), SIX_POSES, 'idle', at)), G = sixRig(p), bx = a.actor.x + dir * (p.slx || 0), h = { x: bx - G.hand.x, y: a.actor.y + G.hand.y };
  if (p.am > 0) p.wa = lerp(p.wa, Math.atan2(T.y - h.y + (s.aim || s.round === 'bank' ? 0 : 2), h.x - T.x) / D2R, Math.min(1, p.am));
  const m = sixMuzzle(p), x = bx - m.x, y = a.actor.y + m.y, ang = Math.atan2(T.y - y, T.x - x);
  Fx.kind('sixRoll', { x: x + Math.cos(ang) * 4, y: y + Math.sin(ang) * 4, ang, w: w * 0.95, t0: at, life: 1.1 + 0.5 * w });
  Fx.kind('sixTrace', { x0: x, y0: y, x1: T.x, y1: T.y, w, fly: s.aim || s.round === 'bank' || !(s.hit > at) ? 0.045 : Math.max(0.045, s.hit - at), t0: at, life: 0.42 });          // (2026-12-16: the shot reaches them on the hit, not two frames before it)
  Fx.kind('sixFlash', { x, y, ang, w, t0: at, life: 0.17 });
  V.lights.push({ x: x + dir * 10, y, r: 46 * w, col: [255, 214, 130], a: 0.4 + 0.12 * w, t0: at, life: 0.13 });
  V.shake = { t0: at, amp: big ? 5 : 1.6, dir: -dir, len: big ? 0.3 : 0.14 };
  if (big) { Fx.dust({ x: a.actor.x - dir * 8, y: a.actor.y, dir: -dir, n: 6, t0: at + 0.05 }); Fx.dust({ x: a.actor.x - dir * 18, y: a.actor.y, dir: -dir, n: 4, t0: at + 0.14 }); }
}
const sixHitFx = (V, u, dx, dy, w, at) => { const T = sixHitAt(V, u); Fx.kind('sixHit', { x: T.x, y: T.y, dx, dy, w, t0: at, life: 0.24 + 0.08 * w }); V.lights.push({ x: T.x, y: T.y, r: 30 * w, col: [255, 220, 150], a: 0.25, t0: at, life: 0.1 }); };
const sixGustAt = (V, a, k, dir, a0, sw) => { const S = V.strikeAt(a); Fx.kind('sixGust', { x: S.x, y: S.y + 1, dir, a0, sw, t0: k, life: 0.5, floor: true }); };
ART.sixshot.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor), U = a.actor, id = a.id, at = (key, T, f) => { if (due(key, T)) f(Math.max(0, T - t), T); };
  const L = k => a.blows[k].L, who = k => a.blows[k].tgt || a.target;
  if (a.shots && id !== 'sxCoins' && !a.shots.own) for (const s of a.shots) {
    const j = s.j; if (a.done && s.fire > t + 0.07) continue;          // (the string was cut short)
    if (s.spin) at('spin' + j, s.spin, (d, k) => { Sfx.play('sixFlap', d); Fx.kind('sixGust', { x: U.x, y: U.y + 1, dir, a0: 200, sw: 300, t0: k, life: 0.5, floor: true }); });
    if (s.toss) at('toss' + j, s.toss, (d, k) => { const c = sixCoinAt(V, s.tgt); Sfx.play('sixFlick', d); Fx.kind('sixCoinUp', { x0: U.x + dir * 12, y0: U.y - 36, x1: c.x, y1: c.y, up: 0.56, shotT: s.fire + 0.04, ring: s.hit - 0.12 - s.fire, kx: 1, fy: s.tgt.y + 2, rest: s.rest, b: s.b, t0: k, life: 3.2 }); });
    at('fire' + j, s.fire, () => sixBang(V, a, s, t, dir));
    if (s.round === 'bank') {
      const c = sixCoinAt(V, s.tgt), T = sixHitAt(V, s.tgt);
      at('ping' + j, s.fire + 0.04, (d, k) => { Sfx.play('sixPing', d); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 9, speed: 120, t0: k, tones: SIX_BR }); V.lights.push({ x: c.x, y: c.y, r: 34, col: [255, 224, 150], a: 0.3, t0: k, life: s.hit - s.fire - 0.1 }); });
      at('down' + j, s.hit - 0.07, (d, k) => { Sfx.play('sixDrop', d); Fx.kind('sixTrace', { x0: c.x, y0: c.y, x1: T.x - 2, y1: T.y, w: 1.4, fly: 0.07, t0: k, life: 0.45 }); });
      at('hit' + j, s.hit, (d, k) => sixHitFx(V, s.tgt, T.x - c.x, T.y - c.y, 1.15, k));
    } else at('hit' + j, s.hit, (d, k) => { sixHitFx(V, s.tgt, dir, 0, s.round === 'big' ? 1.9 : 1, k); if (s.round === 'big') { V.shake = { t0: k, amp: 6, dir, down: true, len: 0.34 }; for (const z of [1, -1]) Fx.dust({ x: s.tgt.x, y: s.tgt.y, dir: z, n: 5, t0: k }); } });
  }
  if (id === 'sxCoins') {
    const s = a.shots[0], A = sixCoinAt(V, s.tgt, 1), B = sixCoinAt(V, s.tgt), o = who(1), To = sixHitAt(V, s.tgt), M = a.move, p1 = a.t0 + M.pings[0], p2 = a.t0 + M.pings[1], lo = L(1), head = { x: o.x + 1, y: o.y - 44 };
    at('toss', a.t0 + M.tossAt, (d, k) => { Sfx.play('sixFlick', d); Sfx.play('sixFlick', d + 0.05);
      Fx.kind('sixCoinUp', { x0: U.x + dir * 12, y0: U.y - 36, x1: A.x, y1: A.y, up: 0.5, shotT: p1, ring: 0.14, kx: 1, fy: s.tgt.y + 2, rest: s.rest, b: s.b, t0: k, life: 3.4 });
      Fx.kind('sixCoinUp', { x0: U.x + dir * 12, y0: U.y - 36, x1: B.x, y1: B.y, up: 0.66, shotT: p2, ring: 0.28, fallT: lo - 0.62, landT: lo, fall: head, fy: o.y + 2, t0: k + 0.04, life: 4.2 }); });
    at('fire', s.fire, () => sixBang(V, a, s, t, dir));
    at('p1', p1, (d, k) => { Sfx.play('sixPing', d); Fx.sparks({ x: A.x, y: A.y, dx: dir, dy: -0.4, n: 8, speed: 120, t0: k, tones: SIX_BR }); });
    at('mid', p2 - 0.05, (d, k) => Fx.kind('sixTrace', { x0: A.x, y0: A.y, x1: B.x, y1: B.y, w: 1.4, fly: 0.05, t0: k, life: 0.4 }));
    at('p2', p2, (d, k) => { Sfx.play('sixPing2', d); Fx.sparks({ x: B.x, y: B.y, dx: dir, dy: -0.4, n: 10, speed: 130, t0: k, tones: SIX_BR }); V.lights.push({ x: B.x, y: B.y, r: 36, col: [255, 224, 150], a: 0.3, t0: k, life: 0.3 }); });
    at('down', L(0) - 0.07, (d, k) => { Sfx.play('sixDrop', d); Fx.kind('sixTrace', { x0: B.x, y0: B.y, x1: To.x - 2, y1: To.y, w: 1.4, fly: 0.07, t0: k, life: 0.45 }); });
    at('hit', L(0), (d, k) => sixHitFx(V, s.tgt, To.x - B.x, To.y - B.y, 1.3, k));
    at('bonk', lo, (d, k) => { Sfx.play('sixBonk', d); Fx.star({ x: head.x, y: head.y, t0: k, size: 4 }); });
    at('floor', lo + 0.62, d => Sfx.play('sixTink', d));
  }
  if (id === 'sxSmoke') {
    const T = a.t0 + a.move.fireAt;
    at('cock', T - 0.3, d => Sfx.play('sixCock', d));
    at('boom', T, (d, k) => {
      const x = U.x + dir * 16, y = U.y; Sfx.play('sixShot', d); Sfx.play('sixSmoke', d + 0.02); v.sxOut = null;
      Fx.kind('sixFlash', { x: U.x + dir * 14, y: y - 8, ang: Math.PI / 2 + 0.3, w: 1, t0: k, life: 0.17 }); Fx.sparks({ x, y: y - 2, dx: dir * 0.3, dy: -1, n: 10, speed: 130, t0: k, tones: ['#fff0c0', '#c8a070', '#6a5848'] });
      Fx.kind('sixCloud', { v, x: U.x, y: U.y, t0: k + 0.02, life: 12 });
      V.lights.push({ x, y: y - 8, r: 50, col: [255, 214, 130], a: 0.4, t0: k, life: 0.14 }); V.shake = { t0: k, amp: 2.4, len: 0.2 };
    });
  }
  if (id === 'sxBlank') {
    at('cock', a.t0 + 1.2, d => Sfx.play('sixCock', d));
    at('dry', a.clickT, (d, k) => { Sfx.play('sixDry', d); Fx.kind('sixPuff', { x: V.strikeAt(a).x + dir * 33, y: U.y - 30, vx: dir * 6, vy: -8, r: 1.6, t0: k, life: 0.5 }); });
    at('cut', L(0) - 0.08, (d, k) => { Sfx.play('sixSlash', d); sixCutFx(V, a, k, L(0) + 0.08); });
    at('hit', L(0), (d, k) => sixHitFx(V, who(0), dir, -0.9, 1, k));
  }
  if (id === 'sxShave') {
    at('draw', a.t0 + 0.44, (d, k) => { Sfx.play('sixDraw', d); Fx.kind('sixGlint', { x0: U.x - dir * 9, y0: U.y - 12, x1: U.x - dir * 33, y1: U.y - 8, t0: k + 0.06, life: 0.36 }); });
    at('go', a.t0 + 0.84, (d, k) => { v.sxOut = k; Sfx.play('sixRush', d); Fx.dust({ x: U.x - dir * 6, y: U.y, dir, n: 6, t0: k }); });
    for (const i of [0, 1]) { at('cut' + i, L(i) - (i ? 0.1 : 0.08), (d, k) => { Sfx.play('sixSlash', d); sixCutFx(V, a, k, L(i) + 0.08); }); at('hit' + i, L(i), (d, k) => sixHitFx(V, who(i), dir, i ? 0.35 : -1, 1.05, k)); }
    at('turn', L(1) - 0.3, (d, k) => { Sfx.play('sixFlap', d); sixGustAt(V, a, k, dir, 200, 320); });
    at('butt', L(2), (d, k) => { Sfx.play('sixThud', d); sixHitFx(V, who(2), dir * 0.5, 1, 1.4, k); V.shake = { t0: k, amp: 3.4, dir, down: true, len: 0.24 }; });
  }
  if (id === 'sxTail') {
    at('turn', a.t0 + 1.02, (d, k) => { Sfx.play('sixFlap', d); sixGustAt(V, a, k, dir, 20, -300); Fx.dust({ x: V.strikeAt(a).x, y: U.y, dir, n: 4, t0: k }); });
    at('draw', a.t0 + 1.16, d => Sfx.play('sixDraw', d));
    at('turn2', L(1) - 0.38, (d, k) => { Sfx.play('sixFlap', d); sixGustAt(V, a, k, dir, 200, 330); });
    for (const i of [0, 1]) { at('cut' + i, L(i) - 0.1, (d, k) => { Sfx.play('sixSlash', d); sixCutFx(V, a, k, L(i) + 0.09); }); at('hit' + i, L(i), (d, k) => sixHitFx(V, who(i), dir, i ? -0.3 : 0.4, 1.15, k)); }
  }
  if (id === 'sxReload' || id === 'sxDrink') {
    const b0 = a.t0 + (id === 'sxDrink' ? 1.5 : 0);
    at('out', b0 + 0.42, d => Sfx.play('sixClick', d));
    at('cases', b0 + 0.72, (d, k) => { Sfx.play('sixShells', d + 0.2); Fx.kind('sixBits', { x: U.x + dir * 8, y: U.y - 16, fy: U.y, n: U.cyl.spent || 6, sp: 60, vx: dir * 6, vy: 30, t0: k, life: 6 }); });
    for (let j = 0; j < 6; j++) at('in' + j, b0 + SX_LOAD.at + SX_LOAD.gap * j, d => Sfx.play('sixRound', d, j));
    if (U.cyl.hid) at('spin', b0 + 2.36, d => Sfx.play('sixSpin', d));
  }
  if (['sxBlank', 'sxShave', 'sxTail'].includes(id) && a.blows.length) {
    // (on the clock he is drawn by: it runs behind the fight's own for a moment after a hit)
    const l = L(a.blows.length - 1), dt = t > l ? V.dispTime(a, t) : 0, at = (key, T, f) => { if (dt >= T - 0.02 && due(key, 0)) f(0, t); };
    if (t > l) {
      at('leap', l + 0.6, (d, k) => { Sfx.play('sixFlap', d); Fx.dust({ x: V.strikeAt(a).x, y: U.y, dir, n: 5, t0: k }); });
      at('land', l + 1.04, (d, k) => { Sfx.play('sixLand', d); Fx.dust({ x: U.x + dir * 14, y: U.y, dir, n: 6, t0: k }); });
      at('sheath', l + 1.46, d => Sfx.play('sixSheath', d));
    }
  }
};
// (js/view.js, View.on) his rule's own events
function sixOn(V, e) {
  if (e.type === 'cylShut') Sfx.play('sixClick', 0.16);
  if (e.type === 'cylFumble') { const v = V.of(e.unit), d = V.dirOf(e.unit); Sfx.play('sixShells', 0.1); Fx.kind('sixBits', { x: v.x + d * 8, y: e.unit.y - 22, fy: e.unit.y, n: 6 - SX_FUMBLE, sp: 130, vx: d * 4, vy: 120, gap: 0.015, c: ['#d04030', '#ffce6a', '#c8ccd8'], t0: e.t, life: 5 }); }
}

// ---------------------------------------------------------------- the cylinder, by his name plate
// Six chambers in a ring, the next round at the top; it turns as he fires. While he reloads the rounds go in one by one, and a
// gold ring round it fills as the party hurts him (full: no free cut). After a spin, where he is in it isn't shown.
const SIX_ROUND = {
  lead:  { name: 'Straight shot', say: 'One fast shot.', pal: { a: '#b8c2d4', b: '#727c90', c: '#424a5a', d: '#1e2430' }, rows: ['..aab..', '.aabbc.', 'aabbbcc', 'abbdbbc', 'bbbbbcc', '.bbccd.', '..ccd..'] },
  bank:  { name: 'Bank shot', say: 'He shoots a coin, and the shot drops on you from above a moment later.', pal: { a: '#fff6c8', b: '#f0bc48', c: '#a06c1c', d: '#5c3a0c' }, rows: ['..aab..', '.abbbc.', 'abdddbc', 'abdbdbc', 'abdddbc', '.bbbcc.', '..ccd..'] },
  smoke: { name: 'Smoke', say: 'No damage, but his sabre comes out of it next.', pal: { a: '#ffffff', b: '#ded8e8', c: '#a094b4', d: '#5e5274' }, rows: ['..aaa..', '.aaaab.', 'aaddaab', 'adaadab', 'aaadbdb', '.ddbbb.', '..bbc..'] },
  big:   { name: 'Big shot', say: 'One heavy shot. Block it CLEAN or dodge it, or you get Vulnerable.', pal: { a: '#ffc0a0', b: '#e83a28', c: '#9a1a18', d: '#ffffff' }, rows: ['..aab..', '.abdbc.', 'abbdbbc', 'bddddbc', 'bbbdbcc', '.bbdcc.', '..ccc..'] },
  blank: { name: 'Blank', say: 'The pistol only clicks. Then he cuts you with the sabre.', pal: { a: '#c8b48c', b: '#8a744c', c: '#4a3c26', d: '#14100c' }, rows: ['..aab..', '.adddb.', 'adddddc', 'bdddddc', 'bdddddc', '.bdddc.', '..bcc..'] },
};
// how many have gone off as far as the player has seen: a turn's rounds are counted out as each one fires
function sixShown(F, u, t) {
  const C = u.cyl, a = F.act && F.act.actor === u ? F.act : null; if (!a) return C.i;
  if (a.shots) return C.i - a.shots.filter(s => t < s.fire && !a.done).length;
  if (a.id === 'sxSmoke') return C.i - (t < a.t0 + a.move.fireAt ? 1 : 0);
  if (a.id === 'sxBlank') return C.i - (t < a.clickT ? 1 : 0);
  return C.i;
}
function sixCylDraw(F, u, v, cx, cy, t) {
  const C = u.cyl, R = 12; cx = Math.round(Math.min(cx, AW - 24)); cy = Math.round(cy);
  const W = v.sxCyl && v.sxCyl.F === F && t >= v.sxCyl.t ? v.sxCyl : (v.sxCyl = { F, t, at: C.i, C, pop: -9 });
  if (W.C !== C) { W.C = C; W.at = 0; W.n = null; } W.box = [cx - 21, cy - 21, 43, 43];          // (where it is drawn: the lesson points at it, js/coach.js)
  const n = sixShown(F, u, t), dt = Math.min(0.1, t - W.t); W.t = t; if (W.n !== n) { if (W.n != null && n > W.n) W.pop = t; W.n = n; }
  W.at += (n - W.at) * Math.min(1, dt * 14); if (Math.abs(n - W.at) < 0.01) W.at = n;
  const full = C.r.filter(Boolean).length, lt = C.loadT == null || !C.open ? 9 : t - C.loadT, have = C.open ? clamp(Math.floor((lt - SX_LOAD.at) / SX_LOAD.gap) + 1, 0, 6) : 6, kick = t - W.pop < 0.12 ? 1 : 0;
  const sp = C.hid && lt > 2.36 && lt < 3.1 ? 1440 * (1 - Math.pow(1 - (lt - 2.36) / 0.74, 3)) : 0;
  // the cylinder itself: dark iron, a brass rim
  const disc = (r, f) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r * 0.4)); uiBox(cx - w, cy + y, w * 2 + 1, 1, f(y)); } };
  disc(R + 7, () => '#0a0607'); disc(R + 5, y => (y < -4 ? '#3a3440' : y < 6 ? '#2c2832' : '#211d27'));
  // what they have done to him while it was open
  if (C.open) {
    const k = clamp(C.hurt / C.need, 0, 1), m = 90, on = k >= 1 && Math.floor(t * 6) % 2 === 0;
    for (const q of [R + 6, R + 7]) for (let i = 0; i < m; i++) { const a = (-90 + i * 360 / m) * D2R; uiPx(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), i / m < k ? (on ? '#fff6dc' : q > R + 6 ? '#ffce5a' : '#d8962c') : '#3a2c1c'); }
  } else for (let i = 0; i < 90; i++) { const a = i * 4 * D2R; uiPx(Math.round(cx + Math.cos(a) * (R + 6)), Math.round(cy + Math.sin(a) * (R + 6)), i > 48 && i < 80 ? '#b8862e' : '#6a4a1a'); }
  Tips.add(cx - 5, cy - 5, 11, 11, C.open ? 'Reloading' : 'Cylinder', C.open ? `He takes 50% more damage, and his stagger bar fills twice as fast. ${C.hurt >= C.need ? 'You hurt him enough, so he gets no free sabre attack.' : `Do ${C.need} damage before his next turn, or he gets a free sabre attack. Done so far: ${C.hurt}.`}` : C.hid ? 'He spun the cylinder. You will see where it starts when the first round goes off.' : 'He fires these in order, starting from the top. When they run out, he has to reload.', C.open ? 'sxOpen' : 'cylinder');
  uiBox(cx - 1, cy - 1, 3, 3, '#0a0607'); uiPx(cx, cy, '#8a6a3a');
  for (let k = 5; k >= 0; k--) {
    const a = (-90 + 60 * (C.hid ? k : k - W.at) + sp) * D2R, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R), id = C.hid ? C.r[k] : sxAt(C, k), gone = !C.hid && k < n, in0 = C.open ? t - (C.loadT + SX_LOAD.at + SX_LOAD.gap * k) : 9;
    for (let d = -4; d <= 4; d++) { const w = [4, 4, 3, 3, 1][Math.abs(d)]; uiBox(x - w, y + d, w * 2 + 1, 1, '#0a0607'); }
    if (gone || !id || k >= have) { uiBox(x - 1, y + 3, 3, 1, '#4a4450'); if (gone && kick && k === n - 1) uiBox(x - 2, y - 2, 5, 5, '#fff6c0'); continue; }
    const S = SIX_ROUND[id], lift = in0 < 0.12 ? Math.round(4 * (1 - in0 / 0.12)) : 0;
    S.rows.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] !== '.') uiPx(x - 3 + i, y - 3 + j - lift, in0 < 0.08 ? '#ffffff' : S.pal[r[i]]); });
    Tips.add(x - 4, y - 4, 9, 9, S.name, (C.hid ? '' : k === n ? 'This one is next. ' : '') + S.say, 'cylinder');
  }
  // under it: his coins on the ground, and what he has in his pocket
  const coins = (u.coins || []).filter(c => t >= c.at).length, by = cy + R + 12, has = u.took; let bx = cx - (coins && has ? 13 : 5);
  if (coins) {
    uiBox(bx - 2, by - 2, 16, 9, '#0a0607'); uiBox(bx, by + 1, 6, 3, '#dca83c'); uiBox(bx + 1, by, 4, 1, '#ffe69c'); uiBox(bx + 1, by + 4, 4, 1, '#a0701c'); uiText(String(coins), bx + 9, by + 6, { color: '#ffe69c' });
    Tips.add(bx - 2, by - 2, 16, 9, 'Coins on the ground', `He can kick ${coins > 1 ? `all ${coins}` : 'it'} up and shoot ${coins > 1 ? 'them' : 'it'} again, one hit for each coin. Block a coin shot CLEAN and its coin rolls away.`, 'cylinder'); bx += 18;
  }
  if (has) {
    uiBox(bx - 2, by - 2, 11, 13, '#0a0607');
    if (has.id) bottleIcon(bx, by - 1, POUCH[has.id].tones); else { uiBox(bx + 2, by + 1, 4, 5, '#f2a24a'); uiBox(bx + 3, by - 1, 2, 2, '#ffe0a0'); }
    Tips.add(bx - 2, by - 2, 11, 13, 'Stolen', has.id ? `He has your ${POUCH[has.id].name}, and he drinks it when he reloads. Fill his stagger bar first and you get it back.` : `He has ${has.focus} Focus of yours. Fill his stagger bar and you get it back.`, 'cylinder');
  }
  // the hammer: over the next one
  if (!C.open && !C.hid && n < full) { const b = Math.floor(t * 3) % 2; for (let i = 0; i < 3; i++) uiBox(cx - 2 + i, cy - R - 11 + i + b, 5 - 2 * i, 1, i ? '#f2c860' : '#fff6dc'); }
  if (C.hid && sp === 0 && !C.open) uiText('?', cx, cy - R - 8, { color: '#ffe08c', edge: 'line', align: 'center' });
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  sixCock(S, t) { S.burst(t, { dur: 0.014, f: 2100, q: 4, gain: 0.2 }); S.burst(t + 0.07, { dur: 0.022, f: 1250, q: 3, gain: 0.26 }); S.tone(t + 0.07, 0.06, { type: 'triangle', f0: 980, f1: 700, gain: 0.04, attack: 0.001 }); },
  sixCock2(S, t) { S.burst(t, { dur: 0.02, f: 1500, q: 3, gain: 0.26 }); S.burst(t + 0.12, { dur: 0.035, f: 760, q: 2.5, gain: 0.36 }); S.tone(t + 0.12, 0.14, { type: 'triangle', f0: 420, f1: 260, gain: 0.08, attack: 0.001 }); S.tone(t + 0.16, 0.3, { type: 'sine', f0: 72, f1: 96, gain: 0.12, attack: 0.1 }); },
  sixShot(S, t) { S.burst(t, { dur: 0.03, f: 3800, f1: 900, type: 'lowpass', gain: 0.6 }); S.burst(t + 0.005, { dur: 0.2, f: 1500, f1: 180, type: 'lowpass', gain: 0.42 }); S.thump(t, { f0: 210, f1: 52, dur: 0.15, gain: 0.46 }); S.burst(t + 0.16, { dur: 0.3, f: 700, f1: 200, type: 'lowpass', gain: 0.07 }); },
  sixShotBig(S, t) { S.burst(t, { dur: 0.05, f: 3000, f1: 600, type: 'lowpass', gain: 0.7 }); S.burst(t + 0.005, { dur: 0.42, f: 1000, f1: 90, type: 'lowpass', gain: 0.6 }); S.thump(t, { f0: 170, f1: 34, dur: 0.4, gain: 0.7 }); S.burst(t + 0.26, { dur: 0.6, f: 420, f1: 120, type: 'lowpass', gain: 0.12 }); },
  sixWhine(S, t) { S.tone(t, 0.4, { type: 'sine', f0: 2500, f1: 1300, gain: 0.05, attack: 0.02 }); S.tone(t, 0.4, { type: 'triangle', f0: 2510, f1: 1290, gain: 0.025, attack: 0.02 }); },
  sixPing(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 2960, f1: 2940, gain: 0.12, attack: 0.001 }); S.tone(t, 0.32, { type: 'sine', f0: 4730, f1: 4700, gain: 0.06, attack: 0.001 }); S.burst(t, { dur: 0.012, f: 5000, q: 3, gain: 0.2 }); },
  sixPing2(S, t) { S.tone(t, 0.5, { type: 'triangle', f0: 3520, f1: 3500, gain: 0.12, attack: 0.001 }); S.tone(t, 0.32, { type: 'sine', f0: 5600, f1: 5570, gain: 0.05, attack: 0.001 }); S.burst(t, { dur: 0.012, f: 5600, q: 3, gain: 0.2 }); },
  sixDrop(S, t) { S.swish(t, { dur: 0.1, f0: 3400, fp: 2400, f1: 900, q: 2, gain: 0.16, peak: 0.6, pan: 0 }); },
  sixFlick(S, t) { S.burst(t, { dur: 0.01, f: 3600, q: 4, gain: 0.12 }); for (let i = 0; i < 5; i++) S.tone(t + 0.02 + i * 0.075, 0.06, { type: 'triangle', f0: 3100 + 60 * i, f1: 3060, gain: 0.035 - 0.005 * i, attack: 0.001 }); },
  sixBonk(S, t) { S.burst(t, { dur: 0.025, f: 900, q: 3, gain: 0.3 }); S.tone(t, 0.3, { type: 'triangle', f0: 2640, f1: 2620, gain: 0.07, attack: 0.001 }); },
  sixTink(S, t) { for (let i = 0; i < 5; i++) S.tone(t + [0, 0.11, 0.19, 0.25, 0.29][i], 0.09, { type: 'triangle', f0: 3300 + 40 * i, f1: 3280, gain: 0.05 - 0.008 * i, attack: 0.001 }); },
  sixCoinFall(S, t) { S.tone(t, 0.46, { type: 'sine', f0: 1900, f1: 760, gain: 0.05, attack: 0.03 }); },
  sixSmoke(S, t) { S.burst(t, { dur: 0.9, f: 900, f1: 260, type: 'lowpass', gain: 0.22 }); S.scrape(t + 0.05, { dur: 0.8, f0: 1800, f1: 700, q: 0.7, gain: 0.06, flutter: 18, peak: 0.2 }); },
  sixDry(S, t) { S.burst(t, { dur: 0.014, f: 2400, q: 5, gain: 0.34 }); S.burst(t + 0.012, { dur: 0.02, f: 1100, q: 4, gain: 0.24 }); },
  sixDraw(S, t) { S.scrape(t, { dur: 0.2, f0: 1800, f1: 5200, q: 3, gain: 0.1, flutter: 60, peak: 0.8 }); S.tone(t + 0.16, 0.3, { type: 'triangle', f0: 3900, f1: 3850, gain: 0.03, attack: 0.002 }); },
  sixSheath(S, t) { S.scrape(t, { dur: 0.14, f0: 4200, f1: 1600, q: 3, gain: 0.07, flutter: 50, peak: 0.4 }); S.burst(t + 0.14, { dur: 0.02, f: 1700, q: 3, gain: 0.16 }); },
  sixBlade(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 1500, f1: 2400, q: 1.4, gain: 0.08, peak: 0.9, pan: 0.2 }); },
  sixSlash(S, t) { S.swish(t, { dur: 0.17, f0: 900, fp: 4200, f1: 1400, q: 1.1, gain: 0.26, peak: 0.45, pan: 0.1 }); S.tone(t + 0.07, 0.16, { type: 'triangle', f0: 4100, f1: 3600, gain: 0.025, attack: 0.004 }); },
  sixRush(S, t) { S.swish(t, { dur: 0.36, f0: 200, fp: 1100, f1: 340, q: 0.8, gain: 0.2, peak: 0.6, pan: 0.2 }); },
  sixButt(S, t) { S.swish(t, { dur: 0.22, f0: 220, fp: 500, f1: 900, q: 1, gain: 0.1, peak: 0.9, pan: 0.2 }); },
  sixThud(S, t) { S.thump(t, { f0: 190, f1: 58, dur: 0.16, gain: 0.44 }); S.burst(t, { dur: 0.04, f: 620, q: 2, gain: 0.34 }); },
  sixShells(S, t) { for (let i = 0; i < 9; i++) { const k = t + [0, 0.04, 0.09, 0.12, 0.17, 0.24, 0.3, 0.4, 0.52][i], f = 2300 + 330 * ((i * 5) % 7); S.tone(k, 0.14, { type: 'triangle', f0: f, f1: f - 20, gain: 0.055 - 0.004 * i, attack: 0.001 }); S.burst(k, { dur: 0.008, f: 4200, q: 4, gain: 0.07 }); } },
  sixRound(S, t, n = 0) { S.burst(t, { dur: 0.012, f: 1700 + 90 * n, q: 4, gain: 0.2 }); S.burst(t + 0.03, { dur: 0.016, f: 900 + 60 * n, q: 3, gain: 0.16 }); S.tone(t, 0.07, { type: 'triangle', f0: 1400 + 110 * n, f1: 1360 + 110 * n, gain: 0.03, attack: 0.001 }); },
});
