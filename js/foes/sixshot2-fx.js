'use strict';
// SIX-SHOT's tricks, Fan the Hammer and High Noon (plan 44, step 11): poses, effects and sounds. The rules and timings are
// in js/foes/sixshot2-moves.js; his body, and the hat / hole / feather channels, in js/foes/sixshot.js. Extra channels here:
//   bt   a bottle in his far hand (over 0.5; which one: btc), and bz how far it is up in the air          un  his empty fingers opened (nothing there)
const SIX_BOTTLE = ['potion', 'draught', 'clear', 'honey'];
{
  const A = sixPoseAdd, B = (o, x) => Object.assign({}, o, x);
  Object.assign(SIX_BASE, { bt: 0, btc: 0, bz: 0 }); for (const n in SIX_POSES) Object.assign(SIX_POSES[n], { bt: 0, btc: 0, bz: 0 });
  // ---- Take a Bow: the hat off, down behind it with the pistol, and back on with a hole in it
  const bw = { ff: 10, fb: -6, rEx: -8, rEy: -21, rHx: -4, rHy: -18, wa: 20, lEx: 10, lEy: -25, lf: 1 };
  A('bwTake', B(bw, { lean: 0, tip: 4, lHx: 10, lHy: -34, hg: 1, face: 2 }));
  A('bwTake2', B(SIX_POSES.bwTake, { ho: 1, hoa: 4 }));
  A('bwOff', B(bw, { lean: -2, tip: -8, lEx: 11, lEy: -28, lHx: 16, lHy: -32, ho: 1, hoa: 56, rHx: -6, rHy: -15, wa: 50, face: 2 }));
  const bd = B(bw, { ff: 12, fb: -10, ho: 1, lf: 2, rEx: -9, rEy: -22 });
  A('bwDown', B(bd, { drop: 4, lean: 7, tip: 26, lEx: 11, lEy: -22, lHx: 13, lHy: -17, hoa: 84, rHx: 0, rHy: -23, wa: 2, face: 3, cfl: 0.1 }));
  A('bwDown2', B(bd, { drop: 5, lean: 8, tip: 22, lEx: 11, lEy: -22, lHx: 13.5, lHy: -17, hoa: 84, rHx: 1, rHy: -23, wa: 0, face: 2 }));
  A('bwRise', B(bd, { drop: 1, lean: 2, tip: 4, lEx: 10, lEy: -23, lHx: 13, lHy: -19, hoa: 84, rHx: 0, rHy: -26, wa: 0, face: 2 }));
  A('bwRise2', B(bd, { drop: 1, lean: 2, tip: 2, lEx: 10, lEy: -23, lHx: 13.5, lHy: -19, hoa: 84, rHx: 1, rHy: -26, wa: 0, face: 0 }));
  A('bwKick', B(bd, { drop: 3, lean: 3, tip: 10, lEx: 11, lEy: -26, lHx: 14, lHy: -25, hoa: 60, rHx: -2, rHy: -21, wa: -18, hh: 1, face: 2, cfl: 0.3 }));
  A('bwKickL', B(bd, { drop: 1, lean: -3, tip: -8, lEx: 11, lEy: -28, lHx: 14, lHy: -29, hoa: 56, rHx: -4, rHy: -23, wa: -18, hh: 1, face: 2, cfl: 0.3 }));
  const bu = { ff: 9, fb: -5, rEx: -9, rEy: -21, rHx: -5, rHy: -15, wa: 28, smk: 1, lf: 1, ho: 1, hh: 1 };
  A('bwUp', B(bu, { lean: -1, tip: -2, lEx: 10, lEy: -23, lHx: 15, lHy: -24, hoa: 30, face: 4 }));
  A('bwLook', B(bu, { lean: -1, tip: 8, lEx: 10, lEy: -23, lHx: 15.5, lHy: -21, hoa: 48, hh: 2.2, face: 4 }));
  A('bwLook2', B(bu, { lean: -1, tip: 6, lEx: 10, lEy: -23, lHx: 15.5, lHy: -22, hoa: 48, hh: 4.2, face: 6 }));
  A('bwOn', B(bu, { lean: 0, tip: 4, lEx: 10, lEy: -25, hg: 1, hoa: 4, face: 2 }));
  A('bwOn2', B(SIX_POSES.bwOn, { ho: 0, hoa: 4 }));
  // ---- Misfire: it clicks. He looks it over, shakes it, looks down it, and gives it a slap
  const jm = { ff: 13, fb: -11, drop: 6, lf: 2 };
  A('jmDry', B(jm, { lean: 5, tip: 2, rEx: 4, rEy: -24, rHx: 10, rHy: -28.5, wa: 4, lEx: 9, lEy: -22, lHx: 10, lHy: -26, face: 0 }));
  A('jmDry2', B(jm, { drop: 5, lean: 3, tip: 8, rEx: 3, rEy: -24, rHx: 9, rHy: -27, wa: -4, lEx: 9, lEy: -22, lHx: 9, lHy: -25, face: 6 }));
  const jl = { ff: 10, fb: -7, drop: 2, rEx: -3, rEy: -19, lEx: 8, lEy: -20, lHx: 7, lHy: -14, lf: 0 };
  A('jmLook', B(jl, { lean: 1, tip: 8, rHx: 4.5, rHy: -21, wa: -42, face: 6 }));
  A('jmShake', B(jl, { lean: 1, tip: 8, rHx: 7, rHy: -27, wa: -66, gs: 0.6, face: 4 }));
  A('jmShake2', B(jl, { lean: 2, tip: 14, rHx: 8, rHy: -19, wa: -18, gs: 1, face: 4 }));
  A('jmPeer', B(jl, { drop: 3, lean: 1, tip: 20, rEx: 2, rEy: -17, rHx: 11, rHy: -15, wa: -84, face: 4, lEx: 9, lEy: -21, lHx: 12, lHy: -26, lf: 1 }));
  A('jmPeer2', B(jl, { drop: 4, lean: 1, tip: 26, rEx: 2, rEy: -17, rHx: 11, rHy: -14, wa: -88, face: 6, lEx: 9, lEy: -21, lHx: 12, lHy: -25, lf: 1 }));
  A('jmLift', B(jm, { drop: 4, lean: 0, tip: 4, rEx: 3, rEy: -22, rHx: 10, rHy: -25, wa: 0, am: 1, lEx: 12, lEy: -30, lHx: 13, lHy: -40, face: 4 }));
  A('jmLift2', B(jm, { drop: 4, lean: -2, tip: 0, rEx: 3, rEy: -22, rHx: 10, rHy: -25, wa: 0, am: 1, lEx: 11, lEy: -33, lHx: 11, lHy: -44, face: 4 }));
  A('jmSlap', B(jm, { drop: 6, lean: 4, tip: 12, rEx: 3, rEy: -21, rHx: 10.5, rHy: -24, wa: 0, am: 1, lEx: 12, lEy: -25, lHx: 14, lHy: -28, face: 4 }));
  A('jmBang', B(jm, { ff: 10, fb: -8, drop: 3, lean: -7, tip: -20, rEx: -2, rEy: -34, rHx: -1, rHy: -42, wa: -96, lEx: 11, lEy: -32, lHx: 15, lHy: -37, face: 1, slx: -7, cfl: 0.8, lf: 1 }));
  A('jmOops', { ff: 11, fb: -8, drop: 2, lean: -1, tip: 4, rEx: -7, rEy: -21, rHx: 3, rHy: -24, wa: -62, smk: 1, lEx: 10, lEy: -23, lHx: 14, lHy: -27, lf: 1, face: 2, slx: -19 });
  // ---- Light Fingers: a run, a shoulder, a hand in and out again
  const pn = { ff: 9, fb: -8, drop: 5, rEx: -11, rEy: -25, rHx: -13, rHy: -22, wa: -166, gs: -1 };
  A('pnRun0', B(pn, { adv: 0.08, rn: 1, lean: 5, tip: 4, lEx: 4, lEy: -20, lHx: 9, lHy: -20, cfl: 0.5 }));
  A('pnRun1', B(pn, { adv: 0.9, rn: 1, lean: 6, tip: 8, lEx: 5, lEy: -20, lHx: 9, lHy: -18, cfl: 0.9, face: 2 }));
  A('pnDip', B(pn, { adv: 0.96, drop: 6, lean: 2, tip: 12, lEx: 2, lEy: -19, lHx: 3, lHy: -15, lf: 1, cfl: 0.6, face: 3 }));
  A('pnBump', B(pn, { adv: 1, ff: 13, fb: -10, drop: 5, lean: 8, tip: 2, lEx: 9, lEy: -20, lHx: 14, lHy: -16, lf: 1, cfl: 0.8, face: 2 }));
  A('pnBumpF', B(pn, { adv: 1, ff: 11, fb: -8, drop: 3, lean: 3, tip: -4, lEx: 9, lEy: -22, lHx: 5, lHy: -20, lf: 1, cfl: 0.4, face: 2 }));
  A('pnTurn', B(pn, { adv: 1, ff: 8, fb: -8, drop: 2, lean: -2, tip: -8, lEx: 9, lEy: -23, lHx: 3, lHy: -22, lf: 1, cfl: 0.3, face: 2 }));
  A('pnGath', B(pn, { adv: 1, ff: 9, fb: -6, drop: 9, lean: 2, tip: 4, lEx: 8, lEy: -22, lHx: 3, lHy: -21, lf: 1, face: 2 }));
  A('pnAir', B(pn, { adv: 0.54, hb: 1, ff: 12, fb: 4, ffy: 7, fby: 4, drop: 0, lean: -2, tip: 0, rEy: -27, rHx: -15, rHy: -27, wa: -150, lEx: 10, lEy: -30, lHx: 13, lHy: -37, lf: 1, cfl: 0.4, face: 2 }));
  A('pnLand', B(pn, { adv: 0.1, hb: 1, ff: 13, fb: -10, drop: 8, lean: 3, tip: 8, lEx: 10, lEy: -24, lHx: 11, lHy: -21, lf: 1, cfl: 0.3, face: 4 }));
  A('pnLand2', B(pn, { ff: 12, fb: -9, drop: 6, lean: 2, tip: 6, lEx: 10, lEy: -23, lHx: 10, lHy: -22, lf: 1, face: 4 }));
  const ps = { ff: 9, fb: -5, rEx: -9, rEy: -21, rHx: -6, rHy: -26, wa: -130, gs: -1, lf: 1 };
  A('pnShow', B(ps, { lean: -1, tip: -6, lEx: 11, lEy: -25, lHx: 13, lHy: -34, face: 0 }));
  A('pnToss', B(ps, { lean: -2, tip: -12, lEx: 11, lEy: -26, lHx: 13, lHy: -37, bz: 1, face: 0 }));
  A('pnShow2', B(ps, { lean: -1, tip: -2, lEx: 11, lEy: -23, lHx: 13, lHy: -28, face: 2 }));
  A('pnPut', B(ps, { lean: 0, tip: 8, lEx: 10, lEy: -22, lHx: 3, lHy: -21, face: 2 }));
  // ---- the bottle he lifted, drunk before he loads
  const dk = { ff: 9, fb: -4, rEx: -9, rEy: -20, rHx: -6, rHy: -14, wa: 30, lf: 1 };
  A('dkTake', B(dk, { lean: 0, tip: 8, lEx: 10, lEy: -22, lHx: 3, lHy: -21, face: 4 }));
  A('dkUp', B(dk, { lean: -1, tip: -2, lEx: 13, lEy: -25, lHx: 13, lHy: -31, bt: 1, face: 2 }));
  A('dkTip', B(dk, { lean: -4, tip: -24, lEx: 14, lEy: -29, lHx: 11, lHy: -35, bt: 1, face: 3 }));
  A('dkTip2', B(dk, { lean: -5, tip: -28, lEx: 14, lEy: -31, lHx: 10, lHy: -37, bt: 1, face: 3 }));
  A('dkDone', B(dk, { lean: 0, tip: 4, lEx: 12, lEy: -24, lHx: 15, lHy: -27, bt: 1, face: 2 }));
  A('dkThrow', B(dk, { lean: -2, tip: -4, lEx: 6, lEy: -37, lHx: -4, lHy: -42, bt: 0, face: 2 }));
  // ---- Loose Change: a boot comes up, and down
  const lc = { rEx: -9, rEy: -21, rHx: -6, rHy: -27, wa: -142, gs: -1, lEx: 8, lEy: -22, lHx: 4, lHy: -18, op: 1 };
  A('lcKnee', B(lc, { ff: 7, ffy: 8, fb: -3, lean: -2, tip: 8, face: 4 }));
  A('lcKnee2', B(lc, { ff: 9, ffy: 12, fb: -3, drop: -1, lean: -4, tip: 2, face: 2 }));
  A('lcStamp', B(lc, { ff: 12, ffy: 0, fb: -7, drop: 5, lean: 4, tip: 10, cfl: 0.6, face: 4 }));
  A('lcStamp2', B(lc, { ff: 11, fb: -7, drop: 2, lean: 0, tip: 0, face: 2, cfl: 0.2 }));
  A('lcSpin', B(lc, { ff: 11, fb: -8, drop: 4, lean: -2, tip: -4, rEx: 4, rEy: -21, rHx: 9, rHy: -28, wa: -68, gs: 1, face: 0 }));
  A('lcAim', B(lc, { ff: 12, fb: -9, drop: 5, lean: 2, tip: 4, rEx: 5, rEy: -28, rHx: 12.5, rHy: -28, wa: 0, gs: 1, am: 1, face: 0 }));
  A('lcAim2', B(lc, { ff: 12, fb: -9, drop: 5, lean: 3, tip: 4, rEx: 5, rEy: -28, rHx: 13, rHy: -28, wa: 0, gs: 1, am: 1, face: 0 }));
  A('lcKick', B(lc, { ff: 11, fb: -9, drop: 3, lean: -3, tip: -6, rEx: 2, rEy: -33, rHx: 8, rHy: -36, wa: -44, gs: 1, cfl: 0.3, face: 2 }));
  A('lcSee', B(lc, { ff: 9, fb: -5, drop: 1, lean: -1, tip: -4, rEx: -3, rEy: -24, rHx: 6, rHy: -27, wa: -56, gs: 1, smk: 1, face: 2 }));
  A('lcSee2', B(lc, { ff: 9, fb: -5, drop: 0, lean: 0, tip: 2, rEx: -3, rEy: -23, rHx: 5, rHy: -25, wa: -52, gs: 1, smk: 0.6, face: 2 }));
  // ---- Fan the Hammer: a fistful of coins up, down low, and the palm goes across the hammer six times
  const fn = { slx: -12 };
  A('fnBack', B(fn, { ff: 10, fb: -8, drop: 3, lean: -2, tip: 4, rEx: -8, rEy: -21, rHx: -5, rHy: -26, wa: -134, gs: -1, lEx: 9, lEy: -22, lHx: 5, lHy: -16, cfl: 0.3, face: 2 }));
  A('fnCoins', B(fn, { ff: 9, fb: -6, drop: 1, lean: 0, tip: 10, rEx: -8, rEy: -21, rHx: -5, rHy: -26, wa: -134, gs: -1, lEx: 9, lEy: -20, lHx: 10, lHy: -18, lf: 1, cn: 1, cp: 0.35, face: 4 }));
  A('fnCoins2', B(fn, { ff: 10, fb: -7, drop: 5, lean: 2, tip: 12, rEx: -8, rEy: -21, rHx: -5, rHy: -26, wa: -134, gs: -1, lEx: 8, lEy: -18, lHx: 8, lHy: -13, lf: 1, cn: 1, cp: 0.35, face: 4 }));
  A('fnThrow', B(fn, { ff: 11, fb: -8, drop: 0, lean: -1, tip: -14, rEx: -9, rEy: -22, rHx: -5, rHy: -22, wa: -60, lEx: 12, lEy: -31, lHx: 14, lHy: -41, lf: 1, cfl: 0.4, face: 0 }));
  A('fnThrow2', B(fn, { ff: 11, fb: -8, drop: 0, lean: -3, tip: -20, rEx: -10, rEy: -22, rHx: -6, rHy: -18, wa: -20, lEx: 11, lEy: -33, lHx: 9, lHy: -44, lf: 1, face: 0 }));
  const fs = B(fn, { ff: 13, fb: -11, drop: 8, rEx: -12, rEy: -23, rHx: -3, rHy: -20, wa: -24, am: 1, lf: 2 });
  A('fnSet', B(fs, { lean: -4, tip: -10, lEx: 9, lEy: -26, lHx: 4, lHy: -27, face: 0 }));
  A('fnSet2', B(fs, { drop: 9, lean: -4, tip: -10, lEx: 9, lEy: -27, lHx: 5, lHy: -28.5, face: 2 }));
  A('fnRake', B(fs, { drop: 9, lean: -3, tip: -8, lEx: 5, lEy: -26, lHx: -7, lHy: -22, face: 2 }));
  A('fnKickA', B(fs, { drop: 8, lean: -5, tip: -12, rHx: -5, rHy: -22, wa: -60, am: 0.75, lEx: 8, lEy: -28, lHx: 3, lHy: -29, face: 2, cfl: 0.3 }));
  A('fnKickB', B(fs, { drop: 8, lean: -5, tip: -10, rHx: -5.5, rHy: -21, wa: -52, am: 0.8, lEx: 9, lEy: -27, lHx: 5, lHy: -28, face: 2, cfl: 0.5 }));
  A('fnHold', B(fs, { drop: 8, lean: -5, tip: -14, rHx: -4, rHy: -21, wa: -40, am: 0, smk: 1, lEx: 10, lEy: -27, lHx: 11, lHy: -34, face: 0 }));
  A('fnHold2', B(fn, { ff: 10, fb: -6, drop: 1, lean: -3, tip: -16, rEx: -6, rEy: -21, rHx: 2, rHy: -25, wa: -72, smk: 1, lEx: 9, lEy: -22, lHx: 5, lHy: -18, op: 1, face: 2 }));
  A('fnPalm', B(fn, { ff: 9, fb: -5, drop: 0, lean: -1, tip: -10, rEx: -8, rEy: -21, rHx: -4, rHy: -26, wa: -120, gs: -0.8, lEx: 10, lEy: -21, lHx: 14, lHy: -24, lf: 1, face: 2 }));
  A('fnCatch', B(fn, { ff: 9, fb: -5, drop: 1, lean: 0, tip: 4, rEx: -8, rEy: -21, rHx: -4, rHy: -25, wa: -122, gs: -0.9, lEx: 10, lEy: -20, lHx: 14, lHy: -20, lf: 1, cn: 1, cp: 0.35, face: 4 }));
  A('fnPocket', { ff: 9, fb: -4, lean: 0, tip: 0, slx: -5, rEx: -8, rEy: -21, rHx: -5, rHy: -26, wa: -134, gs: -1, lEx: 10, lEy: -22, lHx: 4, lHy: -16, face: 2 });
  // ---- High Noon: the pistol goes away, the coin goes up, and he stands there
  const nn = { lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1 };
  A('nnTake', B(nn, { ff: 9, fb: -5, drop: 1, lean: 0, tip: 4, rEx: -10, rEy: -23, rHx: -6, rHy: -25, wa: 60, face: 2 }));
  A('nnIn', B(nn, { ff: 9, fb: -6, drop: 1, lean: 1, tip: 6, rEx: -12, rEy: -21, rHx: -7, rHy: -17.5, wa: 98, sink: 1, hol: 0.4, face: 4 }));
  const nh = B(nn, { hol: 1, wa: 98, rEx: -12, rEy: -23, rHx: -7.5, rHy: -20, fgr: 0.6 });
  A('nnCoin', B(nh, { ff: 8, fb: -5, lean: 0, tip: 6, lEx: 8, lEy: -20, lHx: 13, lHy: -24, lf: 1, op: 0, cn: 1, cp: 0.35, face: 2 }));
  A('nnDip', B(nh, { ff: 8, fb: -5, drop: 2, lean: 1, tip: 10, lEx: 8, lEy: -19, lHx: 12.5, lHy: -19, lf: 1, op: 0, cn: 1, cp: 0.35, face: 4 }));
  A('nnFlick', B(nh, { ff: 8, fb: -5, drop: 0, lean: -2, tip: -14, lEx: 11, lEy: -28, lHx: 11, lHy: -37, lf: 1, op: 0, cn: 0, face: 0 }));
  A('nnWatch', B(nh, { ff: 8, fb: -5, lean: -2, tip: -22, lEx: 10, lEy: -23, lHx: 7, lHy: -20, op: 0.6, face: 0 }));
  const ns = B(nh, { ff: 11, fb: -10, rHx: -8.5, rHy: -21, rEx: -13, rEy: -24, fgr: 1 });
  A('nnStand', B(ns, { drop: 3, lean: 0, tip: 8, face: 0 }));
  A('nnStand2', B(ns, { drop: 4, lean: 1, tip: 10, face: 0, rHy: -20.5 }));
  A('nnFake', B(ns, { drop: 5, lean: 3, tip: 8, face: 0, rEy: -23, rHy: -17.5, fgr: 0.2 }));
  A('nnFake2', B(ns, { drop: 3, lean: -1, tip: 0, face: 2, rEy: -25, rHx: -10, rHy: -24, fgr: 1 }));
  A('nnTell', B(ns, { drop: 6, lean: -3, tip: 12, face: 0, rEx: -15, rEy: -27, rHx: -9, rHy: -19, fgr: 0.6 }));
  const nd = { ff: 13, fb: -10, lEx: 4, lEy: -24, lHx: -3, lHy: -20 };
  A('nnDraw', B(nd, { drop: 6, lean: 2, tip: 6, rEx: -8, rEy: -20, rHx: 3, rHy: -19, wa: 0, am: 1, face: 0, cfl: 0.6 }));
  A('nnKick', B(nd, { drop: 4, lean: -4, tip: -6, rEx: -9, rEy: -23, rHx: -2, rHy: -24, wa: -38, face: 0, cfl: 0.9 }));
  A('nnAfter', B(nd, { ff: 11, fb: -8, drop: 3, lean: -1, tip: 2, rEx: -8, rEy: -21, rHx: 2, rHy: -22, wa: -20, smk: 1, face: 0 }));
  A('nnAfter2', B(nd, { ff: 10, fb: -6, drop: 1, lean: -2, tip: -8, rEx: -6, rEy: -22, rHx: 3, rHy: -27, wa: -54, smk: 0.6, face: 0 }));
  const nu = { ff: 11, fb: -8, drop: 3, lean: -5, rEx: -1, rEy: -37, rHx: 4, rHy: -43, wa: -58, am: 1, lEx: 8, lEy: -22, lHx: 5, lHy: -17, op: 1 };
  A('nnUp', B(nu, { tip: -24, face: 0 })); A('nnUp2', B(nu, { drop: 4, tip: -26, face: 2 }));
  A('nnUpK', B(nu, { drop: 5, lean: -6, tip: -24, rHx: 2, rHy: -44, wa: -84, am: 0.55, cfl: 0.3, face: 2 }));
  A('nnHat', { ff: 11, fb: -9, drop: 4, lean: 3, tip: 18, ht: 6, hy: 1, hg: 1, lEx: 10, lEy: -26, lHx: 9, lHy: -32, lf: 1, rEx: -9, rEy: -20, rHx: -7, rHy: -14, wa: 40, face: 3, cfl: 0.7 });
  A('nnDone', { ff: 9, fb: -6, drop: 1, lean: 0, tip: 4, rEx: -9, rEy: -20, rHx: -4, rHy: -15, wa: 34, smk: 0.6, lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1, face: 4 });
  A('nnPick', { ff: 9, fb: -4, lean: -1, tip: -6, rEx: -8, rEy: -21, rHx: -1, rHy: -24, wa: -70, gs: 0.4, lEx: 10, lEy: -23, lHx: 5, lHy: -18, op: 1, face: 2 });
}

// ---------------------------------------------------------------- what they add to his body, every frame
const sixNoonOf = a => (a && a.id === 'sxNoon' && a.noon ? a.noon : null);
const SIX_LOST = { len: 0.74, x: 7, y: -40 };          // (High Noon, the pistol knocked out of his hand: how long it is in the air, and where he catches it)
{
  const st1 = ART.sixshot.state;
  ART.sixshot.state = function (v, p, t, a) {
    const V = View;
    if (a && a.id === 'sxBow') { const f = a.shots[0].fire, k = (t - f + SX_BOWTELL) / SX_BOWTELL; if (k > 0 && k < 1) p.fj = Math.sin(k * Math.PI * 2) * (k < 0.5 ? 1 : 0.6); if (t >= f) v.sxHole = true; }
    if (a && a.id === 'sxPinch' && a.done) {
      const s = V.dispTime(a, t) - a.lastL, T = a.took;
      if (T && T.id && s > 0.04 && s < 2.26) { p.bt = 1; p.btc = Math.max(0, SIX_BOTTLE.indexOf(T.id)); const k = clamp((s - 1.5) / 0.46, 0, 1); p.bz = 22 * 4 * k * (1 - k); } else p.bz = 0;
      if (!T && s > 1.1 && s < 2.3) { p.face = s < 1.7 ? 4 : 6; p.lfg = 1; }          // (nothing in it)
    } else if (a && a.id !== 'sxDrink') p.bz = 0;
    if (a && a.id === 'sxDrink') { p.btc = Math.max(0, SIX_BOTTLE.indexOf(a.drank)); const s = t - a.t0; if (s > 0.3 && s < 1.3) p.bt = 1; }
    st1.call(this, v, p, t, a);
    // the pistol knocked up out of his hand by a clean block of the draw: he looks for it, and gets under it
    const N = sixNoonOf(a);
    if (N && N.lost != null && t >= N.lost) {
      const s = t - N.lost, C = SIX_LOST, to = (q, k) => { for (const c in q) p[c] = lerp(p[c], q[c], k); };
      if (s < C.len) { const k = smooth(clamp(s / 0.12, 0, 1)), z = smooth(clamp((s - 0.3) / (C.len - 0.3), 0, 1)); p.dis = 1; p.smk = 0; p.fgr = 1; to({ rHx: lerp(-9, C.x, z), rHy: lerp(-34, C.y, z), rEx: lerp(-8, 4, z), rEy: -34, tip: -22, lean: -4 + 3 * z }, k); p.face = s < 0.5 ? 1 : 0; }
      else if (s < C.len + 0.3) { const u = (s - C.len) / 0.3; to({ rHx: C.x, rHy: C.y + 4 * Math.sin(u * Math.PI), rEx: 4, rEy: -34, wa: -80, tip: -18 }, 1 - smooth(u)); p.face = 1; }
    }
    if (v.sxHole && !(p.hh > 0.5)) p.hh = 1;          // (the hole stays in it)
  };
  // the coins he has shot, lying where they fell
  const db = ART.sixshot.drawBack;
  ART.sixshot.drawBack = function (q, v, t) {
    db.call(this, q, v, t); const a = View.F && View.F.act, L = (v.u.coins || []).filter(c => t >= c.at).concat(a && a.actor === v.u && a.id === 'sxChange' ? a.coins.filter(c => t < c.up) : []);
    L.forEach((c, i) => sixCoinFlat(q, c.x, c.y, t + i * 0.9 + c.x));
  };
}
// a coin lying flat, and the light running over it now and then
function sixCoinFlat(q, x, y, t) {
  x = Math.round(x); y = Math.round(y); sixPx(q, x - 4, y + 1, '#1a0e08', 0.6, 9, 2); sixPx(q, x - 3, y - 1, '#dca83c', 1, 7, 2); sixPx(q, x - 2, y - 2, '#ffe69c', 1, 5, 1); sixPx(q, x - 2, y + 1, '#a0701c', 1, 5, 1); sixPx(q, x + 2, y, '#a0701c', 1, 2, 1); sixPx(q, x - 2, y - 1, '#fff6d0', 1, 2, 1);
  const k = t % 2.3; if (k < 0.3) { const n = Math.round(5 * Math.sin(k / 0.3 * Math.PI)); for (let i = -n; i <= n; i++) { const al = 1 - Math.abs(i) / (n + 1) * 0.6; sixPx(q, x - 1 + i, y - 2, '#ffffff', al); sixPx(q, x - 1, y - 2 + i, '#ffffff', al); } }
  q.globalAlpha = 1;
}
// a coin turning in the air (phi), r its size
function sixCoinTurn(q, x, y, phi, r = 3) {
  const a = Math.abs(Math.sin(phi)), n = Math.round(a * r);
  for (let dy = -r; dy <= r; dy++) for (let dx = -n; dx <= n; dx++) { const d = Math.hypot(dx * r / Math.max(1, n), dy); if (n > 1 && d > r + 0.3) continue; const c = dx + dy; sixPx(q, x + dx, y + dy, d > r - 0.5 && c > 0 ? '#7a5010' : c < -r * 0.6 ? '#ffffff' : c < 1 ? '#ffe69c' : c < r ? '#dca83c' : '#a0701c'); }
  if (a > 0.93) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = r + 1; k < r + 6; k++) sixPx(q, x + i * k, y + j * k, k < r + 3 ? '#ffffff' : '#ffe69c', k < r + 3 ? 1 : 0.6);
}
const sixRing = (q, x, y, r, c, al = 1, gap = 3, ph = 0) => { const n = Math.max(18, Math.round(r * 4)); for (let i = 0; i < n; i++) if ((i + ph) % gap) sixPx(q, x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r, c, al); };

// ---------------------------------------------------------------- effects: the tricks
// shot through his own hat: scraps of felt thrown out
FX_KINDS.sixFelt = function (q, e, u, dt) {
  for (let i = 0; i < 14; i++) { const a = e.ang + (hash2(i, 1, e.seed) - 0.5) * 2.4, s = (24 + 60 * hash2(i, 2, e.seed)) * (1 - Math.exp(-dt * 5)) * 0.6, x = e.x + Math.cos(a) * s, y = e.y + Math.sin(a) * s + 46 * dt * dt + Math.sin(dt * 9 + i) * 2 * u; if (hash2(i, 3, e.seed) < u * 1.2 - 0.3) continue; sixPx(q, x, y, i % 3 ? '#4e3e58' : '#b84244', 1, 2, 1); }
  q.globalAlpha = 1;
};
// coins knocked up off the floor by his heel: up, and hung there turning until the shot gets to each
FX_KINDS.sixHop = function (q, e, u, dt, t) {
  const c = e.c, T = Math.min(0.62, c.hit - c.up), k = clamp((t - c.up) / T, 0, 1), top = c.y - c.h, rise = j => lerp(c.y, top, 1 - (1 - j) * (1 - j)); let x = c.x, y = rise(k) + (k >= 1 ? 1.5 * Math.sin((t - c.up - T) * 5) : 0);
  if (t > c.hit) { const b = t - c.hit; x += 46 * b; y = top - 130 * b + 300 * b * b; if (b < 0.14) sixRing(q, c.x, top, 4 + 70 * b, b < 0.07 ? '#ffffff' : '#ffce6a'); if (y > c.y + 4) return; }
  if (k < 1) for (let i = 1; i < 7; i++) sixPx(q, x, rise(Math.max(0, k - i * 0.05)) + 3, i < 3 ? '#ffe69c' : '#dca83c', 0.7 - i * 0.09);
  sixCoinTurn(q, x, y, (t - c.up) * (t > c.hit ? 26 : 13)); q.globalAlpha = 1;
};
// the floor jumping under his heel
FX_KINDS.sixStomp = function (q, e, u, dt) {
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 40; i++) { const k = i / 40, r = (14 + 54 * (1 - Math.pow(1 - u, 2))) * (0.75 + 0.25 * k), x = e.x + s * r * Math.sin(k * Math.PI / 2), y = e.y + r * 0.2 * Math.cos(k * Math.PI / 2); if (hash2(i >> 1, s + 2, e.seed) < u * 1.1) continue; const h = Math.round(5 * (1 - u) * hash2(i, 5, e.seed)); sixPx(q, x, y - h, u < 0.3 ? '#ffe8c0' : '#b89468', 1 - u * 0.6, 2, 1 + h); }
  q.globalAlpha = 1;
};
// an empty bottle over his shoulder
FX_KINDS.sixFlask = function (q, e, u, dt) {
  const T = 0.62, k = dt / T;
  if (k < 1) { const x = e.x + e.vx * dt, y = lerp(e.y, e.fy, k) - 120 * k * (1 - k), a = dt * 13; for (let i = -3; i <= 4; i++) for (let j = -1; j <= 1; j++) if (i < 2 || !j) sixPx(q, x + Math.cos(a) * i - Math.sin(a) * j, y + Math.sin(a) * i + Math.cos(a) * j, i > 2 ? '#e6dcc2' : j < 0 ? '#ffffff' : '#9ab4c0'); }
  else for (let i = 0; i < 9; i++) { const b = dt - T, vx = (hash2(i, 1, e.seed) - 0.5) * 80, y = e.fy - 60 * hash2(i, 2, e.seed) * b + 240 * b * b; sixPx(q, e.x + e.vx * T + vx * Math.min(b, 0.4), Math.min(e.fy + 2, y), i % 2 ? '#ffffff' : '#9ab4c0', 1 - Math.max(0, b - 0.4)); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- effects: Fan the Hammer
// one of the six: thrown from his hand to its place in the arc; it hangs there until its own shot falls off it, and then it
// drops to the floor, or (the last) comes back to his palm
FX_KINDS.sixArc = function (q, e, u, dt, t) {
  const k = clamp(dt / e.up, 0, 1), pos = j0 => { const j = 1 - Math.pow(1 - j0, 2); return { x: lerp(e.x0, e.x1, j), y: lerp(e.y0, e.y1, 1 - Math.pow(1 - j, 2)) - 26 * Math.sin(j * Math.PI) }; };
  let { x, y } = pos(k), spin = 10;
  if (k < 1) for (let i = 1; i < 14; i++) { const z = pos(Math.max(0, k - i * 0.022)); sixPx(q, z.x, z.y, i < 5 ? '#ffe69c' : '#dca83c', 0.85 - i * 0.055); }
  else y += 1.5 * Math.sin((dt - e.up) * 4 + e.i);
  if (t > e.shot && t < e.drop) { const b = Math.exp(-(t - e.shot) * 12); y += Math.sin(t * 80) * 2 * b; spin = 10 + 20 * b; }
  if (t > e.drop) {
    const b = t - e.drop;
    if (b < 0.16) sixRing(q, e.x1, e.y1, 4 + 90 * b, b < 0.08 ? '#ffffff' : '#ffce6a');
    if (e.back) { const z = clamp((t - e.drop) / (e.land - e.drop), 0, 1); x = lerp(e.x1, e.back.x, z); y = lerp(e.y1, e.back.y, z * z) - 60 * Math.sin(z * Math.PI); spin = 18; if (z >= 1) return; }
    else {
      const g = 300, H = e.rest.y - e.y1, T1 = (60 + Math.sqrt(3600 + 4 * g * H)) / (2 * g);
      if (b < T1) { x = lerp(e.x1, e.rest.x, 0.8 * b / T1); y = e.y1 - 60 * b + g * b * b; spin = 22; }
      else { const z = b - T1, w = Math.min(z, 0.3); x = lerp(e.x1, e.rest.x, lerp(0.8, 1, 1 - Math.exp(-z * 8))); y = e.rest.y - Math.max(0, 66 * w - 240 * w * w); if (z > 0.28) { if (e.b.grade !== 'clean') { sixCoinFlat(q, x, y, 1); return; } x += 60 * (z - 0.28); spin = 14; if (z > 0.7) return; } }
    }
  }
  // (ringing: a thin halo for as long as there is a shot still going round)
  if (t > e.shot && t < e.drop) sixRing(q, x, y, 6 + Math.floor(t * 20 + e.i * 2) % 4, '#ffe69c', 0.8, 2, Math.floor(t * 24));
  sixCoinTurn(q, x, y, dt * spin + e.i); q.globalAlpha = 1;
};
// all six shots loose among the coins at once: a net of light over the party, a thread fewer each time one drops.
// The way each goes: { t, c: which coin } from its own coin, round the others still up, back to its own as it drops
const SIX_HOP = 0.085;
function sixNetPath(a) {
  const n = a.coins.length;
  return a.coins.map((_, i) => {
    const f = a.shots[i].fire + 0.05, e = a.blows[i].L - 0.09, N = Math.max(1, Math.floor((e - f) / SIX_HOP)), L = [{ t: f, c: i }]; let c = i;
    for (let j = 1; j <= N; j++) {
      const t = f + (e - f) * j / N, ok = []; for (let k = 0; k < n; k++) if (k !== c && a.blows[k].L > t + 0.1 && !(j === N - 1 && k === i)) ok.push(k);
      const z = j === N || !ok.length ? i : ok[Math.floor(hash2(i, j, 77) * ok.length) % ok.length]; if (z !== c) L.push({ t, c: z }); c = z;
    }
    return L;
  });
}
FX_KINDS.sixNet = function (q, e, u, dt, t) {
  for (const L of e.P) for (let j = 1; j < L.length; j++) {
    const b = t - L[j - 1].t, T = L[j].t - L[j - 1].t; if (b < 0 || b > T + 0.16) continue;
    const A = e.C[L[j - 1].c], B = e.C[L[j].c], n = Math.hypot(B.x - A.x, B.y - A.y) || 1, hd = clamp(b / Math.min(T, 0.085), 0, 1), al = b < T ? 1 : 1 - (b - T) / 0.16;
    for (let i = 0; i <= n * hd; i++) { const k = i / n, d = hd - k, x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), c = d < 0.12 && b < T ? '#ffffff' : al > 0.6 ? '#fff0c0' : al > 0.3 ? '#ffce6a' : '#b87a28'; if (al < 0.5 && (i + j) % 3 === 0) continue; sixPx(q, x, y, c, al); if (d < 0.1 && b < T) { sixPx(q, x, y - 1, '#ffe69c'); sixPx(q, x, y + 1, '#ffe69c'); } }
    if (b > T && b < T + 0.07) for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) for (let z = 4; z < 8; z++) sixPx(q, B.x + i * z, B.y + k * z, '#ffffff');
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- HIGH NOON: the world
// The noon is a picture of the stage with the colour burned out of it, laid over the real one from the coin outward. His
// shots crack it along the edges of a fan of pieces round the sun, and at N.brk the pieces fall.
let sixNoonC = null;          // { key, c }: the picture, made once as the light spreads
const SIX_NOON_W = AW + LPAD / APX * 2, SIX_NOON_H = AH + LPAD / APX * 2;
const SIX_NOON_RAMP = ['#4a3834', '#604a3e', '#7a6049', '#927552', '#a6895e', '#b79b6e', '#cbb288'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
function sixNoonMake(src, key) {
  const W = SIX_NOON_W, H = SIX_NOON_H, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); let d = null;
  try { g.imageSmoothingEnabled = true; g.drawImage(src, 0, 0, W, H); d = g.getImageData(0, 0, W, H).data; } catch (e) { d = null; }          // (if the canvas can't be read back: bare ground and sky)
  const im = g.createImageData(W, H), D = im.data, o = LPAD / APX, B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], hor = o + 206, lum = i => d[i] * 0.35 + d[i + 1] * 0.5 + d[i + 2] * 0.15;
  let mean = 90; if (d) { let s = 0, n = 0; for (let i = 0; i < W * H; i += 7) { s += lum(i * 4); n++; } mean = Math.max(30, s / n); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, L = d ? lum(i) / mean : 0.85 + 0.2 * sixNoise(x / 9, y / 4, 31), r = Math.hypot(x - o - SX_SUN.x, (y - o - SX_SUN.y) * 1.15), sky = 1 - smooth(clamp((y - hor + 30) / 34, 0, 1)), tex = Math.pow(clamp(L, 0, 2.2), 0.7) - 0.9;
    const gnd = 2.9 + 2.1 * tex + 0.9 * clamp((y - hor) / 90, 0, 1), sk = 2.1 + 3.4 * Math.exp(-r / 105) + 2.4 * clamp(tex, -0.75, 0.6) + 1.1 * clamp((y - o) / 190, 0, 1);
    const q = SIX_NOON_RAMP[clamp(Math.round(lerp(gnd, sk, sky) + (B[y & 3][x & 3] / 16 - 0.47) * 0.9), 0, 6)]; D[i] = q[0]; D[i + 1] = q[1]; D[i + 2] = q[2]; D[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return { key, c };
}
// the pieces: rings and spokes round the sun, pushed about so that none of them is square
const SIX_PIECES = (function () {
  const N = 15, R = [0, 30, 64, 108, 162, 228, 310, 420, 560], L = [];
  const P = (i, j) => { const m = i % N, a = (m + 0.8 * (hash2(m, j, 41) - 0.5)) / N * TAU, r = R[j] * (1 + (j && j < 8 ? 0.26 * (hash2(m, j, 42) - 0.5) : 0)); return { x: SX_SUN.x + Math.cos(a) * r, y: SX_SUN.y + Math.sin(a) * r }; };
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) {
    const q = j ? [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)] : [P(i, 0), P(i, 1), P(i + 1, 1)], X = q.map(p => p.x), Y = q.map(p => p.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
    if (x1 < -10 || x0 > AW + 10 || y1 < -10 || y0 > AH + 10) continue;
    L.push({ q, i, j, x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: 0.03 * j + 0.22 * hash2(i, j, 43), vr: (hash2(i, j, 44) - 0.5) * 5, vx: (hash2(i, j, 45) - 0.5) * 70 });
  }
  return { L, N, R, P };
})();
// how much of the world is noon, 0..1: for the lamps, the near trees and everybody's shadow
function sixNoonK() {
  const F = View.F, N = F && F === App.F ? sixNoonOf(F.act || F.lastAct) : null; if (!N || F.t < N.on) return 0;
  return F.t < N.brk ? smooth(clamp((F.t - N.on) / 0.5, 0, 1)) : 1 - clamp((F.t - N.brk) / 0.5, 0, 1);
}
// how much the lens should leave the sky sharp, 0..1: while his coins or the sun he made are up in it
function sixClearK() {
  const F = View.F, a = F && F === App.F && F.act; if (!a || !a.blows || !a.blows.length) return 0;
  const k = (f, e) => smooth(clamp((F.t - f) / 0.4, 0, 1)) * (1 - smooth(clamp((F.t - e) / 0.5, 0, 1)));
  return a.id === 'sxFan' ? 0.85 * k(a.t0 + SX_FAN.toss, a.blows[5].L) : a.id === 'sxNoon' ? 0.85 * k(a.t0 + 1.2, a.noon.brk + 0.3) : 0;
}
const sixShots = (N, t) => N.ups.filter(u => t >= u + 0.04).length;
function sixNoonDraw(g, V, a, N, t) {
  if (t > N.brk + 2.2) return; const c = g.canvas, X = x => LPAD + APX * x, key = V.F.seed + ':' + a.t0;
  if (!sixNoonC || sixNoonC.key !== key) sixNoonC = sixNoonMake(c, key);
  const s = t - N.on, S = SX_SUN, img = sixNoonC.c, r = 14 + 760 * Math.pow(clamp(s / 0.62, 0, 1), 2.2), o = LPAD / APX, line = (P, f) => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...f(p))); g.closePath(); };
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  if (t < N.brk) {
    g.save();
    if (s < 0.62) { line(Array.from({ length: 72 }, (_, i) => { const an = i / 72 * TAU, q = r * (1 + 0.05 * Math.sin(i * 5.3 + s * 20) + 0.04 * (hash2(i, 3, 9) - 0.5)); return { x: S.x + Math.cos(an) * q, y: S.y + Math.sin(an) * q }; }), p => [X(p.x), X(p.y)]); g.clip(); }
    g.drawImage(img, 0, 0, c.width, c.height);
    // the heat: the far ground swims
    for (let y = 176; y < 226; y += 2) { const dx = Math.round(1.6 * Math.sin((y - 176) / 50 * Math.PI) * Math.sin(y * 0.42 + t * 5)); if (dx) g.drawImage(img, 0, y + o, SIX_NOON_W, 2, dx * APX, X(y), c.width, 2 * APX); }
    sixSunDraw(g, X, t, s, sixShots(N, t)); g.restore();
    if (s < 0.62) { g.strokeStyle = '#fffbe8'; g.lineWidth = 5 * APX * (1 - s / 0.7); g.globalAlpha = 0.9; g.beginPath(); g.arc(X(S.x), X(S.y), r * APX, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    const n = sixShots(N, t); if (n) sixCracks(g, X, n - 1 + clamp((t - N.ups[n - 1] - 0.04) / 0.07, 0, 1));
  } else {
    const b = t - N.brk;
    for (const P of SIX_PIECES.L) {
      const f = Math.max(0, b - P.w), dy = 300 * f * f - 12 * f; if (P.y0 + dy > AH + 20 || f > 1.8) continue; const w = P.x1 - P.x0, h = P.y1 - P.y0;
      g.save(); g.translate(X(P.cx + P.vx * f), X(P.cy + dy)); g.rotate(P.vr * f * f); g.scale(1, Math.cos(Math.min(1.35, f * Math.abs(P.vr) * 0.8))); line(P.q, p => [(p.x - P.cx) * APX, (p.y - P.cy) * APX]); g.save(); g.clip();
      const sx = clamp(P.x0 + o, 0, SIX_NOON_W - 1), sy = clamp(P.y0 + o, 0, SIX_NOON_H - 1), sw = Math.min(SIX_NOON_W, P.x1 + o) - sx, sh = Math.min(SIX_NOON_H, P.y1 + o) - sy; if (sw > 0 && sh > 0) g.drawImage(img, sx, sy, sw, sh, (sx - o - P.cx) * APX, (sy - o - P.cy) * APX, sw * APX, sh * APX);
      if (b < 0.1 || (hash2(P.i, P.j, 46) < 0.3 && Math.sin(f * 9 + P.i) > 0.75)) { g.globalAlpha = b < 0.1 ? 0.8 : 0.6; g.fillStyle = '#ffffff'; g.fillRect(-w * APX, -h * APX, w * 2 * APX, h * 2 * APX); g.globalAlpha = 1; }
      g.restore(); line(P.q, p => [(p.x - P.cx) * APX, (p.y - P.cy) * APX]); g.strokeStyle = '#fffdf0'; g.lineWidth = APX; g.stroke(); g.restore();
    }
  }
  g.restore();
}
// the sun he made: a coin's face in white fire, its rim still milled, and long still rays; n: how many shots are in it
function sixSunDraw(g, X, t, s, n) {
  const S = SX_SUN, R = (17 + 1.2 * Math.sin(t * 2.2)) * (s < 0.3 ? 1 + 1.6 * (1 - s / 0.3) : 1), px = (x, y, c, al = 1) => { g.globalAlpha = al; g.fillStyle = c; g.fillRect(X(Math.round(S.x + x)), X(Math.round(S.y + y)), APX, APX); };
  for (let i = 0; i < 16; i++) { const a = (i / 16 + t * 0.006) * TAU, L = (i % 2 ? 54 : 88) * (0.92 + 0.08 * Math.sin(t * 3 + i * 2)), w = i % 2 ? 0.05 : 0.07; for (let r = R + 5; r < R + L; r++) { const h = w * r * (1 - (r - R) / L); for (let m = -h; m <= h; m++) if (((Math.round(r) + Math.round(m)) & 1) === 0 || r < R + L * 0.45) px(Math.cos(a) * r - Math.sin(a) * m, Math.sin(a) * r + Math.cos(a) * m, r < R + L * 0.4 ? '#e8d4a4' : '#cdb488', 0.7); } }
  const M = Math.ceil(R) + 5; for (let y = -M; y <= M; y++) for (let x = -M; x <= M; x++) { const d = Math.hypot(x, y); if (d > R + 4.4) continue; const mill = Math.floor((Math.atan2(y, x) + Math.PI) / TAU * 44 + t * 1.5) % 2; px(x, y, d > R + 2.4 ? (((x + y) & 1) ? '#ffe9a8' : '#fff6d8') : d > R ? (mill ? '#e0a83c' : '#fff0b8') : d > R - 1.6 ? '#d8a040' : '#ffffff'); }
  // the mark struck on it, just seen in the glare: six spokes, one for each round; a shot through it turns one dark
  for (let i = 0; i < 6; i++) { const a = (i / 6 + t * 0.02) * TAU; for (let r = 4; r < 9; r += 0.5) px(Math.cos(a) * r, Math.sin(a) * r, i < n + (n ? 1 : 0) ? '#8a4a1c' : '#ffe9a8'); }
  g.globalAlpha = 1;
}
// go: how many of his shots have cracked it so far (the last one part way)
function sixCracks(g, X, go) {
  const { N, R, P } = SIX_PIECES, px = (x, y, c) => { g.fillStyle = c; g.fillRect(X(x), X(y), APX, APX); };
  const line = (A, B, k) => { if (k <= 0) return; const L = Math.hypot(B.x - A.x, B.y - A.y); for (let i = 0; i <= L * Math.min(1, k); i++) { const z = i / L, j = 4.4 * Math.sin(z * Math.PI) * (hash2(Math.floor(i / 5), Math.round(A.x), 48) - 0.5), x = Math.round(lerp(A.x, B.x, z) + j), y = Math.round(lerp(A.y, B.y, z) + j); px(x + 1, y + 1, '#5a3a24'); px(x, y, '#ffffff'); } };
  g.globalAlpha = 1;
  for (let i = 0; i < N; i++) { const reach = (go - (i * 7) % 5) * 2.4; for (let j = 0; j < R.length - 1; j++) { line(j ? P(i, j) : SX_SUN, P(i, j + 1), reach - j); if (j > 0 && hash2(i, j, 49) < 0.6) line(P(i, j), P(i + 1, j), reach - j - 0.4); } }
}
{
  const sb0 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) { sb0.call(this, g, t); const a = this.F && (this.F.act || this.F.lastAct), N = sixNoonOf(a); if (N && t >= N.on && this.F === App.F) sixNoonDraw(g, this, a, N, t); };
  const gl0 = Light.glow;
  Light.glow = function (g, extra) { if (!(sixNoonK() > 0.5)) return gl0.call(this, g, extra); const L = Stage.lanterns, N = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -900, y: -900 }; try { gl0.call(this, g, extra); } finally { Stage.lanterns = L; Stage.sun = N; } };
  const df0 = Stage.drawFront; Stage.drawFront = function (g) { if (sixNoonK() > 0.5) return; return df0.call(this, g); };
  // standing under it: no side lit, and a short hard shadow straight down
  const at0 = Light.at; Light.at = function (x) { const L = at0.call(this, x), k = sixNoonK(); return k > 0 ? { shade: L.shade * (1 - k), rimL: lerp(L.rimL, 0.2, k), rimR: lerp(L.rimR, 0.2, k), sx: L.sx * (1 - k), sy: lerp(L.sy, 0.07, k), sh: lerp(L.sh, 0.62, k) } : L; };
  // the song goes down to almost nothing from the coin to the last crack
  if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, N = sixNoonOf(F && F.act); return N && F.t > N.on - 0.9 && F.t < N.brk ? 0.1 : d0.call(this); }; }
}

// ---------------------------------------------------------------- HIGH NOON: what happens in it
// the coin going up, the camera after it
FX_KINDS.sixNoonCoin = function (q, e, u, dt) {
  const k = clamp(dt / e.up, 0, 1), f = j => 1 - Math.pow(1 - Math.max(0, j), 2.2), at = j => [lerp(e.x0, e.x1, f(j)), lerp(e.y0, e.y1, f(j))];
  for (let i = 1; i < 22; i++) sixPx(q, ...at(k - i * 0.016), i < 8 ? '#ffe69c' : '#dca83c', 0.9 - i * 0.038);
  sixCoinTurn(q, ...at(k), dt * lerp(16, 5, k), 3 + Math.round(3 * k * k)); q.globalAlpha = 1;
};
// the draw: one frame of everything white but the line it left, then the line alone
FX_KINDS.sixDrawLine = function (q, e, u, dt) {
  const f = Math.floor(dt * 30), L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0); if (f < 1) sixPx(q, -20, -20, '#fffdf0', 1, AW + 40, AH + 40);
  for (let i = 0; i < L + 260; i++) {
    const k = i / L, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), w = f < 1 ? 3 : f < 3 ? 2 : 0; if (x < -16 || (k > 1 && f > 3)) break; if (f >= 3 && hash2(i >> 2, 3, e.seed) < (dt - 0.1) * 2.6) continue;
    sixPx(q, x, y - w, f < 1 ? '#1a0e14' : f < 4 ? '#ffffff' : '#c8b08a', f < 4 ? 1 : 0.7, 1, 1 + 2 * w); if (f >= 1 && f < 4) { sixPx(q, x, y - w - 1, '#1a0e14'); sixPx(q, x, y + w + 1, '#1a0e14'); }
  }
  q.globalAlpha = 1;
};
// his pistol turning over in the air
FX_KINDS.sixPistol = function (q, e, u, dt) {
  const st = e.st || (e.st = (() => { const s = {}; castRamps(SIX); prBegin(-26, -14, 30, 16); sixGun({ x: 0, y: 0 }, 0, SIX.R, 1); sprKeep(s, true, null, '#ffd8c8'); return s; })()), k = dt / SIX_LOST.len; if (k >= 1) return;
  q.save(); q.translate(Math.round(lerp(e.x0, e.x1, k)), Math.round(lerp(e.y0, e.y1, k) - 124 * k * (1 - k))); q.scale(e.d < 0 ? -1 : 1, 1); q.rotate(Math.round((-k * 3 * TAU + 0.6 * (1 - k)) / 0.26) * 0.26); q.imageSmoothingEnabled = false; q.drawImage(st.c, 0, 0, st.w, st.h, st.ox - 8, st.oy, st.w, st.h); q.restore(); q.globalAlpha = 1;
};
// a piece of the noon coming down on somebody: long and pale, the sun still shining in it, turning so it flashes; it breaks on them
const sixInPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > y) !== (P[j].y > y) && x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; };
const SIX_SHARD = [[0, -24], [9, -8], [6, 11], [-1, 26], [-8, 6], [-10, -10]];
FX_KINDS.sixShard = function (q, e, u, dt, t) {
  const T = e.land - e.t0, k = dt / T, G = ['#8a6a4a', '#c8aa7c', '#e8d4a4', '#fff6dc', '#ffffff'], fall = j => lerp(e.y0, e.y1, j * j * 0.7 + j * 0.3);
  if (k < 1) {
    const x = lerp(e.x0, e.x1, k) + 5 * Math.sin(k * 7 + e.seed) * (1 - k), y = fall(k), a = e.a0 + (1 - k) * e.sp, w = 0.35 + 0.65 * Math.abs(Math.cos(k * 9 + e.seed)), c = Math.cos(a), s = Math.sin(a), P = SIX_SHARD.map(([i, j]) => ({ x: x + i * w * c - j * s, y: y + i * w * s + j * c })), PX = P.map(p => p.x), PY = P.map(p => p.y);
    for (let Y = Math.floor(Math.min(...PY)); Y <= Math.max(...PY); Y++) for (let X = Math.floor(Math.min(...PX)); X <= Math.max(...PX); X++) {
      if (!sixInPoly(P, X, Y)) continue; const ed = !sixInPoly(P, X - 1, Y) || !sixInPoly(P, X, Y - 1), lo = !sixInPoly(P, X + 1, Y) || !sixInPoly(P, X, Y + 1), m = (X - x) * c + (Y - y) * s, n = (Y - y) * c - (X - x) * s, sun = Math.hypot(m / w - 1, n + 6) < 3.4, band = ((n + m * 0.8 + 40 + k * 60) % 26) < 5;
      sixPx(q, X, Y, ed || sun ? G[4] : lo ? G[0] : band ? G[3] : n > 4 ? G[1] : G[2], ed || lo || sun ? 1 : 0.86);
    }
    for (let i = 0; i < 7; i++) { const j = k - 0.02 - i * 0.022; if (j > 0) sixPx(q, lerp(e.x0, e.x1, j) + (hash2(i, Math.floor(t * 30), e.seed) - 0.5) * 12, fall(j) - 18, '#ffffff', 0.7); }
    q.globalAlpha = 1; return;
  }
  const b = dt - T, f = Math.floor(b * 30), v = b / (e.life - T);
  if (f < 2) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + e.seed, n = (f ? 11 : 17) * (i % 2 ? 0.6 : 1); for (let r = 2; r < n; r += 0.8) sixPx(q, e.x1 + Math.cos(a) * r, e.y1 + Math.sin(a) * r, r < n * 0.6 ? '#ffffff' : '#ffe9a8', 1, r < 5 ? 2 : 1, r < 5 ? 2 : 1); }
  for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.5) * 4.4, sp = (50 + 110 * hash2(i, 2, e.seed)) * (1 - Math.exp(-b * 4)) / 2.2, X = e.x1 + Math.cos(a) * sp, Y = Math.min(e.fy + 2, e.y1 + Math.sin(a) * sp + 190 * b * b), r = 1 + 2.6 * hash2(i, 3, e.seed), ph = b * 12 + i; if (hash2(i, 4, e.seed) < v * 1.3 - 0.4) continue; for (let m = 0; m < r; m++) sixPx(q, X + m * Math.cos(ph), Y + m * Math.sin(ph), Math.sin(ph) > 0.5 ? G[4] : i % 3 ? G[2] : G[1], 1, 2, 1); }
  q.globalAlpha = 1;
};
// the coin itself, still burning, out of the dark sky
const SIX_GOLD = ['#ffffff', '#fff0b0', '#ffc850', '#f08a28', '#a03c18'];
FX_KINDS.sixEmberSun = function (q, e, u, dt, t) {
  if (t >= e.land) return; const S = SX_SUN, k = t > e.go ? (t - e.go) / (e.land - e.go) : 0, x = lerp(S.x, e.x1, k), y = lerp(S.y, e.y1, k * k), R = 8 + 2 * k;
  if (k > 0) { const dx = e.x1 - S.x, dy = (e.y1 - S.y) * 2 * Math.max(0.15, k), m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, tl = 14 + 60 * k; for (let i = 0; i < tl; i++) { const j = i / tl, w = (R + 1) * Math.pow(1 - j, 0.8); for (let n = -w; n <= w; n++) { if (sixNoise((i - t * 160) / 7, n / 3, 5) < j * 1.1 - 0.12 + Math.abs(n) / w * 0.3) continue; sixPx(q, x - ux * i - uy * n, y - uy * i + ux * n, SIX_GOLD[Math.min(4, Math.floor(j * 3 + Math.abs(n) / w * 2))]); } } }
  for (let j = -R - 4; j <= R + 4; j++) for (let i = -R - 4; i <= R + 4; i++) { const d = Math.hypot(i, j), f = 3.5 * sixNoise(Math.atan2(j, i) * 3 + 10, t * 9, 6); if (d > R + f) continue; sixPx(q, x + i, y + j, d > R + 1 ? SIX_GOLD[3] : d > R ? SIX_GOLD[2] : d > R - 1.5 ? SIX_GOLD[1] : SIX_GOLD[0]); }
  q.globalAlpha = 1;
};
// and where it lands: hard rays thrown up off the floor, a ring of light running out along it, gold falling after
FX_KINDS.sixSunHit = function (q, e, u, dt) {
  const f = Math.floor(dt * 30), G = SIX_GOLD;
  if (f < 9) for (let i = 0; i < 13; i++) { const a = Math.PI + (i + 0.5) / 13 * Math.PI + 0.1 * (hash2(i, 1, e.seed) - 0.5), L = (i % 2 ? 62 : 104) * (f < 2 ? 0.55 + 0.35 * f : 1) * (0.8 + 0.4 * hash2(i, 2, e.seed)); for (let r = f < 3 ? 2 : (f - 2) / 7 * L; r < L; r += 0.8) { const w = (i % 2 ? 2.2 : 4) * (1 - r / L) * (1 - f / 10); for (let m = -w; m <= w; m += 0.8) sixPx(q, e.x + Math.cos(a) * r - Math.sin(a) * m, e.y + Math.sin(a) * r + Math.cos(a) * m, r < L * 0.4 ? G[0] : r < L * 0.7 ? G[1] : G[2]); } }
  const R = 12 + 150 * (1 - Math.pow(1 - u, 2.6)); for (let i = 0; i < 150; i++) { if (hash2(i >> 2, 3, e.seed) < u * 1.3 - 0.1) continue; const a = i / 150 * TAU, h = Math.round(7 * (1 - u) * hash2(i >> 1, 4, e.seed)); sixPx(q, e.x + Math.cos(a) * R, e.fy + Math.sin(a) * R * 0.2 - h, u < 0.25 ? G[0] : u < 0.5 ? G[1] : G[3], 1, 2, 1 + h); }
  for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + (hash2(i, 5, e.seed) - 0.5) * 2.6, s = 90 + 170 * hash2(i, 6, e.seed), x = e.x + Math.cos(a) * s * dt * 0.8, y = e.y + Math.sin(a) * s * dt + 190 * dt * dt; if (y > e.fy + 3 || hash2(i, 7, e.seed) < u - 0.3) continue; for (let j = 0; j < 4; j++) sixPx(q, x - Math.cos(a) * j, y - (Math.sin(a) * s + 380 * dt) / 160 * j, G[Math.min(4, j + (u > 0.5 ? 2 : 0))]); }
  q.globalAlpha = 1;
};
// dry grass and grit carried across the floor by the wind
FX_KINDS.sixWindGrit = function (q, e, u, dt) {
  for (let i = 0; i < 16; i++) { const sp = 90 + 90 * hash2(i, 1, e.seed), x = AW + 20 - ((dt * sp + 700 * hash2(i, 2, e.seed)) % 720), y = 236 + 104 * hash2(i, 3, e.seed) - Math.abs(Math.sin(dt * 4 + i)) * 5; sixPx(q, x, y, i % 3 ? '#8e7048' : '#5e4a34', Math.min(1, dt * 2, (e.life - dt) * 3), 2 + (i % 3), 1); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- when they happen
{
  const act1 = ART.sixshot.actFx;
  ART.sixshot.actFx = function (V, a, t, due, dir) {
    act1.call(this, V, a, t, due, dir);
    const v = V.of(a.actor), U = a.actor, id = a.id, at = (key, T, f) => { if (due(key, T)) f(Math.max(0, T - t), T); }, L = k => a.blows[k].L, who = k => a.blows[k].tgt || a.target;
    const pose = k => { const p = Object.assign({}, poseAt(actionKeys(a), SIX_POSES, 'idle', k)), G = sixRig(p), bx = U.x + dir * (p.slx || 0); return { p, G, at: q => ({ x: bx + dir * q.x, y: U.y + q.y }) }; };
    const ping = (c, k, d, n, hi) => { Sfx.play(hi ? 'sixPing2' : 'sixPing', d); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n, speed: 115, t0: k, tones: SIX_BR }); V.lights.push({ x: c.x, y: c.y, r: 30, col: [255, 224, 150], a: 0.3, t0: k, life: 0.15 }); };
    const drop = (c, H, k, d, fly = 0.07) => { Sfx.play('sixDrop', d); Fx.kind('sixTrace', { x0: c.x, y0: c.y, x1: H.x, y1: H.y, w: 1.4, fly, ricochet: id === 'sxChange', t0: k, life: 0.45 }); };
    if (id === 'sxBow') {
      const s = a.shots[0]; at('off', a.t0 + 0.42, d => Sfx.play('sixHat', d)); at('bow', a.t0 + 0.75, d => Sfx.play('sixCloth', d));
      at('tell', s.fire - SX_BOWTELL, d => Sfx.play('sixRustle', d));
      at('felt', s.fire, (d, k) => { const P = pose(k), h = P.at(sixHatPt(sixHatAt(P.G, P.p), 0, -8)); Fx.kind('sixFelt', { x: h.x, y: h.y, ang: dir < 0 ? Math.PI : 0, t0: k, life: 0.9 }); });
      at('poke', s.fire + 0.86, d => Sfx.play('sixHat', d)); at('on', s.fire + 1.34, d => Sfx.play('sixHat', d));
    }
    if (id === 'sxJam') {
      at('cock', a.t0 + 0.6, d => Sfx.play('sixCock2', d));
      at('dry', a.click, (d, k) => { Sfx.play('sixDry', d); const P = pose(k), m = P.at(sixMuzzle(P.p)); Fx.kind('sixPuff', { x: m.x, y: m.y, vx: dir * 5, vy: -8, r: 1.6, t0: k, life: 0.5 }); });
      for (const z of [1.64, 1.82]) at('shake' + z, a.t0 + z, d => Sfx.play('sixJingle', d));
      at('slap', a.slap, d => Sfx.play('sixSlap', d));
    }
    if (id === 'sxPinch') {
      at('go', a.t0 + 0.3, (d, k) => { Sfx.play('sixRush', d); Fx.dust({ x: U.x - dir * 6, y: U.y, dir, n: 4, t0: k }); });
      at('bump', L(0), (d, k) => { Sfx.play('sixThud', d); Sfx.play('sixJingle', d + 0.05); const T = sixHitAt(V, who(0)); Fx.kind('sixHit', { x: T.x, y: T.y + 6, dx: dir, dy: -0.2, w: 0.8, t0: k, life: 0.3 }); });
      const l = L(0), dt = t > l ? V.dispTime(a, t) : 0, on = (key, T, f) => { if (t > l && dt >= T - 0.02 && due(key, 0)) f(0, t); };
      on('leap', l + 0.5, (d, k) => { Sfx.play('sixFlap', d); Fx.dust({ x: V.strikeAt(a).x, y: U.y, dir, n: 5, t0: k }); });
      on('land', l + 0.96, (d, k) => { Sfx.play('sixLand', d); Fx.dust({ x: U.x + dir * 14, y: U.y, dir, n: 5, t0: k }); });
      if (a.took) { on('toss', l + 1.5, d => Sfx.play('sixFlick', d)); on('put', l + 2.26, d => Sfx.play('sixHolster', d)); }
    }
    if (id === 'sxDrink') {
      at('cork', a.t0 + 0.5, d => Sfx.play('sixCork', d)); for (const i of [0, 1, 2]) at('gulp' + i, a.t0 + 0.74 + 0.15 * i, d => Sfx.play('sixGulp', d, i));
      at('throw', a.t0 + 1.3, (d, k) => { Sfx.play('sixGlassSmall', d + 0.62); Fx.kind('sixFlask', { x: U.x - dir * 4, y: U.y - 44, vx: -dir * 70, fy: U.y - 2, t0: k, life: 1.6 }); });
    }
    if (id === 'sxChange') {
      const s = a.shots[0], C = a.coins; at('lift', a.t0 + 0.3, d => Sfx.play('sixCloth', d));
      at('stamp', a.t0 + SX_CH.stamp, (d, k) => { Sfx.play('sixStomp', d); V.shake = { t0: k, amp: 3.6, down: true, dir, len: 0.26 }; Fx.kind('sixStomp', { x: U.x + dir * 12, y: U.y + 1, t0: k, life: 0.5, floor: true }); for (const z of [1, -1]) Fx.dust({ x: U.x + dir * 12, y: U.y, dir: z, n: 5, t0: k }); });
      at('fire', s.fire, () => sixBang(V, a, s, t, dir));
      C.forEach((c, i) => {
        const T = { x: c.x, y: c.y - c.h }, H = sixHitAt(V, who(i));
        at('hop' + i, c.up, (d, k) => { Sfx.play('sixFlick', d + 0.02 * i); Fx.kind('sixHop', { c, t0: k, life: 6 }); });
        if (i) at('to' + i, c.hit - 0.06, (d, k) => { const A = sixHitAt(V, who(i - 1)); Fx.kind('sixTrace', { x0: A.x, y0: A.y, x1: T.x, y1: T.y, w: 1.2, fly: 0.06, t0: k, life: 0.4 }); });
        // Pick out the next coin, then follow the ricochet all the way to contact.
        at('glint' + i, c.hit - 0.24, (d, k) => Fx.kind('sixGlint', { x0: T.x - 5, y0: T.y + 3, x1: T.x, y1: T.y, t0: k, life: 0.24 }));
        at('ping' + i, c.hit, (d, k) => { ping(T, k, d, 9, i % 2); drop(T, H, k, d, L(i) - k); });
        at('hit' + i, L(i), (d, k) => sixHitFx(V, who(i), H.x - T.x, H.y - T.y, i === C.length - 1 ? 1.4 : 1.05, k));
      });
    }
    if (id === 'sxFan') {
      const C = a.coins, last = C.length - 1;
      at('back', a.t0 + 0.1, (d, k) => { Sfx.play('sixStep', d); Fx.dust({ x: U.x - dir * 4, y: U.y, dir: -dir, n: 3, t0: k }); }); at('jingle', a.t0 + 0.6, d => Sfx.play('sixJingle', d));
      at('toss', a.t0 + SX_FAN.toss, (d, k) => {
        const P = pose(k), h = P.at(P.G.handL);
        C.forEach((c, i) => { const b = a.blows[i], lo = i === last, t0 = k + 0.025 * i; Sfx.play('sixFlick', d + 0.03 * i); Fx.kind('sixArc', { i, b, x0: h.x, y0: h.y - 2, x1: c.x, y1: c.y, up: 0.5, shot: a.shots[i].fire + 0.05, drop: b.L - 0.07, rest: a.shots[i].rest, back: lo ? { x: U.x + dir * 2, y: U.y - 25 } : null, land: b.L + 0.74, t0, life: b.L - t0 + 1.15 }); });
      });
      at('hush', a.t0 + SX_FAN.set - 0.2, d => Sfx.play('sixHush', d));
      a.shots.forEach((s, i) => { at('fire' + i, s.fire, () => sixBang(V, a, s, t, dir)); at('ping' + i, s.fire + 0.05, (d, k) => ping(C[i], k, d, 6, i % 2)); });
      at('net', a.shots[0].fire + 0.05, (d, k) => Fx.kind('sixNet', { P: sixNetPath(a), C, t0: k, life: L(last) - k + 0.3 }));
      for (let j = 1; j < 60; j++) { const k = a.t0 + SX_FAN.fire + 0.5 + 0.1 * j; if (k < L(last) - 0.1) at('tick' + j, k, d => Sfx.play('sixTick', d, j)); }
      C.forEach((c, i) => {
        const u = who(i), H = sixHitAt(V, u); at('down' + i, L(i) - 0.07, (d, k) => { ping(c, k, d, 5, true); drop(c, H, k, d); });
        at('hit' + i, L(i), (d, k) => { sixHitFx(V, u, H.x - c.x, H.y - c.y, i === last ? 1.6 : 1.1, k); if (i === last) V.shake = { t0: k, amp: 4, dir, down: true, len: 0.28 }; });
      });
      if (a.done) at('catch', a.lastL + 0.76, d => Sfx.play('sixCatch', d));
    }
    if (id === 'sxNoon') {
      const N = a.noon, S = SX_SUN, n = a.blows.length, T = N.T;
      at('put', a.t0 + 0.6, d => Sfx.play('sixHolster', d));
      at('coin', a.t0 + 1.13, (d, k) => { const P = pose(k + 0.02), h = P.at(P.G.handL); Sfx.play('sixFlick', d); Sfx.play('sixRise', d); Fx.kind('sixNoonCoin', { x0: h.x, y0: h.y - 3, x1: S.x, y1: S.y, up: N.on - k, t0: k, life: N.on - k + 0.02 }); });
      at('on', N.on, (d, k) => { Sfx.play('sixNoon', d); V.shake = { t0: k, amp: 2, len: 0.3 }; });
      at('wind', N.on + 0.7, (d, k) => { Sfx.play('sixWind', d); Fx.kind('sixWindGrit', { t0: k, life: N.hit - k }); }); if (N.draw - N.on > 3) at('wind2', N.on + 2.6, d => Sfx.play('sixWind', d));
      at('fake', N.fake, d => Sfx.play('sixLeather', d));
      at('fire', a.shots[0].fire, (d, k) => { const P = pose(k), H = sixHitAt(V, T), m = P.at(sixMuzzle(P.p)); sixBang(V, a, a.shots[0], t, dir); Fx.kind('sixDrawLine', { x0: m.x, y0: m.y, x1: H.x, y1: H.y, t0: k, life: 0.6, over: true }); V.shake = { t0: k, amp: 6, dir, len: 0.36 }; });
      at('hit', N.hit, (d, k) => sixHitFx(V, T, dir, 0, 2, k));
      if (N.lost != null) {
        at('lost', N.lost, (d, k) => { const x0 = U.x + dir * 4, y0 = U.y - 22; Sfx.play('sixPing2', d); Fx.sparks({ x: x0 + dir * 12, y: y0 - 2, dx: -dir, dy: -1, n: 14, speed: 170, t0: k, tones: SIX_BR }); Fx.kind('sixPistol', { d: dir, x0, y0, x1: U.x + dir * (SIX_LOST.x - 1), y1: U.y + SIX_LOST.y, t0: k, life: SIX_LOST.len + 0.05 }); });
        at('got', N.lost + SIX_LOST.len, d => { Sfx.play('sixCatch', d); Sfx.play('sixClick', d + 0.1); });
      }
      N.ups.forEach((k0, i) => { at('up' + i, k0, () => sixBang(V, a, a.shots[i + 1], t, dir)); at('crk' + i, k0 + 0.05, (d, k) => { Sfx.play('sixCrack', d, i); V.shake = { t0: k, amp: 1.6 + 0.6 * i, len: 0.16 }; Fx.sparks({ x: S.x, y: S.y, dx: 0, dy: 1, n: 10, speed: 170, t0: k, tones: SIX_GOLD }); }); });
      at('brk', N.brk, (d, k) => { Sfx.play('sixShatter', d); V.shake = { t0: k, amp: 8, down: true, len: 0.7 }; const H = sixHitAt(V, who(n - 1)); Fx.kind('sixEmberSun', { x1: H.x, y1: H.y, go: L(n - 1) - 0.62, land: L(n - 1), t0: k, life: L(n - 1) - k + 0.02 }); });
      for (let i = 1; i < n; i++) {
        const u = who(i), H = sixHitAt(V, u), l = L(i), s = i % 2 ? 1 : -1;
        if (i < n - 1) {
          at('shard' + i, l - 0.72, (d, k) => Fx.kind('sixShard', { x0: H.x + 34 * s + 14, y0: -26, x1: H.x, y1: H.y, fy: u.y, a0: 0.16 * s, sp: 2.2 * s, land: l, t0: k, life: 1.5 }));
          at('sh' + i, l, (d, k) => { Sfx.play('sixGlassHit', d); V.shake = { t0: k, amp: 2.6, down: true, len: 0.2 }; V.lights.push({ x: H.x, y: H.y, r: 46, col: [255, 244, 210], a: 0.4, t0: k, life: 0.14 }); });
        } else {
          at('sun', l, (d, k) => { Sfx.play('sixSunHit', d); V.shake = { t0: k, amp: 9, down: true, len: 0.5 }; Fx.kind('sixSunHit', { x: H.x, y: H.y + 8, fy: u.y + 1, t0: k, life: 0.95 }); V.lights.push({ x: H.x, y: H.y, r: 130, col: [255, 214, 130], a: 0.6, t0: k, life: 0.3 }); for (const z of [1, -1]) Fx.dust({ x: u.x, y: u.y, dir: z, n: 8, t0: k }); });
          at('tink', l + 0.7, d => Sfx.play('sixTink', d));
        }
      }
    }
  };
  // the camera, the dark and the clock for the two big ones (win: in over i seconds from a, out over o from b)
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  ART.sixshot.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; const s = t - a.t0, go = (k, x, y, z) => { c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }; };
    if (a.id === 'sxFan') { const f = SX_FAN.fire, e = f + SX_FAN.gap * 6; go(win(s, 0.5, f + 0.3, 0.6, 0.5), a.actor.x - 60, 212, 1.32); go(win(t, a.t0 + e + 0.06, a.blows[a.blows.length - 1].L + 0.1, 0.5, 0.5), 268, 208, 1.22); return c; }
    const N = sixNoonOf(a); if (!N) return null;
    const w = smooth(clamp((t - N.on - 0.9) / (N.draw - N.on - 0.9), 0, 1));
    go(win(s, 0.35, 1.12, 0.6, 0.3), a.actor.x - 14, 238, 1.7);          // on him
    go(win(t, a.t0 + 1.13, N.on + 0.12, 0.55, 0.7), SX_SUN.x + 60, 100, 1.75);          // up after the coin
    go(w * (1 - smooth(clamp((t - N.hit - 0.12) / 0.5, 0, 1))), (a.actor.x + N.T.x) / 2 - 8, 188, 1.06 + 0.1 * w);          // the two of them, closer and closer
    go(win(t, N.ups[0] - 0.5, N.brk + 0.25, 0.5, 0.5), 350, 158, 1.14);          // and up, as he does
    return c;
  };
  ART.sixshot.cineDark = function (V, a, t) {
    const l = a.blows.length ? a.blows[a.blows.length - 1].L : 0;
    if (a.id === 'sxFan') return Math.max(0.5 * win(t - a.t0, SX_FAN.toss, SX_FAN.fire + 0.6, 0.4, 0.5), 0.34 * win(t, a.t0 + SX_FAN.fire, l, 0.3, 0.5));
    const N = sixNoonOf(a); return N ? Math.max(0.4 * win(t - a.t0, 0.5, 1.9, 0.6, 0.2), t > N.brk ? 0.42 * win(t, N.brk, l, 0.2, 0.5) : 0) : 0;
  };
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act; if (!a || Settings.motion === 'reduced') return r;
    if (a.id === 'sxFan') { const f = a.shots[0].fire, e = a.shots[5].fire; return r * (t < f - 0.12 || t > e + 0.14 ? 1 : t < e + 0.04 ? lerp(1, 0.42, smooth(clamp((t - f + 0.12) / 0.1, 0, 1))) : lerp(0.42, 1, (t - e - 0.04) / 0.1)); }
    const N = sixNoonOf(a); if (N) { const q = t - N.brk, h = t - N.hit; return r * (q > 0 && q < 0.5 ? lerp(0.34, 1, smooth(q / 0.5)) : h > 0.14 && h < 0.34 ? 0.35 : 1); }
    return r;
  };
}
{
  const on0 = sixOn;
  sixOn = function (V, e) {
    on0(V, e);
    if (e.type === 'sixTook') { Sfx.play('sixPocket', 0.06); V.num(e.from, null, 0, e.id ? '-1 ' + POUCH[e.id].name : `-${e.focus} Focus`, 'tick', e.t + 0.12); }
    if (e.type === 'sixGive') { const u = e.to && !e.to.down ? e.to : V.F.living('hero')[0]; if (u) V.num(u, null, 0, e.id ? '+1 ' + POUCH[e.id].name : 'Focus back', 'heal', e.t + 0.35); Sfx.play('sixPocket', 0.3); }
    if (e.type === 'sixDrink' && e.heal) V.num(e.unit, null, 0, '+' + e.heal, 'heal', e.t + 0.9);
  };
}

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  sixRustle(S, t) { S.swish(t, { dur: 0.14, f0: 1400, fp: 3200, f1: 1600, q: 1.2, gain: 0.12, peak: 0.4, pan: 0.3 }); S.swish(t + 0.1, { dur: 0.12, f0: 1600, fp: 3600, f1: 1500, q: 1.2, gain: 0.09, peak: 0.4, pan: 0.3 }); },
  sixLift(S, t) { S.swish(t, { dur: 0.22, f0: 300, fp: 900, f1: 1500, q: 0.9, gain: 0.1, peak: 0.85, pan: 0.2 }); },
  sixSlap(S, t) { S.burst(t, { dur: 0.03, f: 1500, q: 1.6, gain: 0.4 }); S.burst(t, { dur: 0.06, f: 500, q: 1.5, gain: 0.3 }); },
  sixJingle(S, t) { for (let i = 0; i < 5; i++) { const f = 2700 + 420 * ((i * 3) % 5); S.tone(t + [0, 0.03, 0.07, 0.1, 0.15][i], 0.08, { type: 'triangle', f0: f, f1: f - 20, gain: 0.04, attack: 0.001 }); } },
  sixPocket(S, t) { S.swish(t, { dur: 0.1, f0: 700, fp: 1800, f1: 700, q: 1, gain: 0.1, peak: 0.4, pan: 0 }); S.tone(t + 0.07, 0.2, { type: 'triangle', f0: 1900, f1: 1880, gain: 0.07, attack: 0.001 }); S.tone(t + 0.12, 0.22, { type: 'triangle', f0: 2540, f1: 2520, gain: 0.05, attack: 0.001 }); },
  sixCork(S, t) { S.tone(t, 0.06, { type: 'sine', f0: 420, f1: 980, gain: 0.26, attack: 0.002 }); S.burst(t, { dur: 0.015, f: 1400, q: 3, gain: 0.16 }); },
  sixGulp(S, t, n = 0) { S.tone(t, 0.1, { type: 'sine', f0: 190 + 24 * n, f1: 330 + 30 * n, gain: 0.2, attack: 0.02 }); },
  sixGlassSmall(S, t) { for (let i = 0; i < 6; i++) { const f = 3000 + 700 * ((i * 4) % 6); S.tone(t + 0.018 * i, 0.12, { type: 'triangle', f0: f, f1: f - 40, gain: 0.04, attack: 0.001 }); } S.burst(t, { dur: 0.05, f: 4600, q: 1.5, gain: 0.14 }); },
  sixStomp(S, t) { S.thump(t, { f0: 150, f1: 40, dur: 0.3, gain: 0.6 }); S.burst(t, { dur: 0.12, f: 600, f1: 160, type: 'lowpass', gain: 0.34 }); for (let i = 0; i < 4; i++) S.tone(t + 0.05 + 0.03 * i, 0.16, { type: 'triangle', f0: 2800 + 310 * i, f1: 2780 + 310 * i, gain: 0.045, attack: 0.001 }); },
  sixTick(S, t, n = 0) { const f = 2400 + 260 * ((n * 5) % 7); S.tone(t, 0.1, { type: 'triangle', f0: f, f1: f - 20, gain: 0.04, attack: 0.001 }); S.burst(t, { dur: 0.006, f: 5200, q: 3, gain: 0.05 }); },
  sixCatch(S, t) { S.burst(t, { dur: 0.03, f: 900, q: 2, gain: 0.24 }); S.tone(t, 0.16, { type: 'triangle', f0: 2200, f1: 2180, gain: 0.04, attack: 0.001 }); },
  sixHush(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 96, f1: 62, gain: 0.22, attack: 0.2 }); S.swish(t, { dur: 0.7, f0: 900, fp: 400, f1: 180, q: 0.8, gain: 0.1, peak: 0.3, pan: 0 }); },
  sixRise(S, t) { S.tone(t, 0.95, { type: 'sine', f0: 900, f1: 2600, gain: 0.05, attack: 0.3 }); for (let i = 0; i < 9; i++) S.tone(t + 0.02 + 0.1 * i, 0.06, { type: 'triangle', f0: 2900 + 70 * i, f1: 2880 + 70 * i, gain: 0.035 - 0.002 * i, attack: 0.001 }); },
  sixNoon(S, t) { S.tone(t, 2.8, { type: 'triangle', f0: 587, f1: 587, gain: 0.12, attack: 0.002 }); S.tone(t, 2.4, { type: 'sine', f0: 1174, f1: 1172, gain: 0.07, attack: 0.002 }); S.tone(t, 1.6, { type: 'sine', f0: 1760, f1: 1756, gain: 0.04, attack: 0.002 }); S.thump(t, { f0: 90, f1: 40, dur: 0.6, gain: 0.4 }); S.swish(t, { dur: 0.7, f0: 400, fp: 5200, f1: 2600, q: 0.6, gain: 0.16, peak: 0.6, pan: 0 }); },
  sixWind(S, t) { S.swish(t, { dur: 2.2, f0: 320, fp: 620, f1: 300, q: 3, gain: 0.09, peak: 0.5, pan: 0.2 }); S.swish(t + 0.5, { dur: 1.9, f0: 700, fp: 1050, f1: 620, q: 5, gain: 0.04, peak: 0.6, pan: -0.2 }); },
  sixLeather(S, t) { S.scrape(t, { dur: 0.16, f0: 260, f1: 420, q: 4, gain: 0.12, flutter: 34, peak: 0.5 }); },
  sixCrack(S, t, n = 0) { S.burst(t, { dur: 0.03, f: 3400 - 260 * n, q: 2, gain: 0.34 }); for (let i = 0; i < 4; i++) S.burst(t + 0.03 + 0.025 * i, { dur: 0.012, f: 2600 + 500 * ((i * 3) % 4), q: 4, gain: 0.16 }); S.tone(t, 0.2, { type: 'triangle', f0: 1500 - 120 * n, f1: 1440 - 120 * n, gain: 0.06, attack: 0.001 }); },
  sixShatter(S, t) { S.burst(t, { dur: 0.5, f: 5200, f1: 1600, q: 0.7, gain: 0.5 }); S.thump(t, { f0: 130, f1: 30, dur: 0.7, gain: 0.7 }); for (let i = 0; i < 22; i++) { const f = 2200 + 2600 * ((i * 7) % 11) / 11; S.tone(t + 0.03 + 1.3 * Math.pow(i / 22, 1.4), 0.2, { type: 'triangle', f0: f, f1: f - 30, gain: 0.05, attack: 0.001 }); } },
  sixGlass(S, t) { S.tone(t, 0.46, { type: 'sine', f0: 2900, f1: 1500, gain: 0.05, attack: 0.1 }); S.tone(t, 0.46, { type: 'triangle', f0: 3640, f1: 1900, gain: 0.025, attack: 0.1 }); },
  sixGlassHit(S, t) { S.burst(t, { dur: 0.06, f: 4200, q: 1.1, gain: 0.4 }); S.thump(t, { f0: 180, f1: 60, dur: 0.14, gain: 0.34 }); for (let i = 0; i < 8; i++) { const f = 2300 + 480 * ((i * 5) % 8); S.tone(t + 0.016 * i, 0.16, { type: 'triangle', f0: f, f1: f - 40, gain: 0.05, attack: 0.001 }); } },
  sixSunFall(S, t) { S.swish(t, { dur: 0.62, f0: 1600, fp: 700, f1: 240, q: 0.9, gain: 0.24, peak: 0.85, pan: 0 }); S.tone(t, 0.6, { type: 'triangle', f0: 880, f1: 220, gain: 0.08, attack: 0.05 }); },
  sixSunHit(S, t) { S.thump(t, { f0: 150, f1: 30, dur: 0.6, gain: 0.8 }); S.burst(t, { dur: 0.4, f: 1800, f1: 200, type: 'lowpass', gain: 0.5 }); S.tone(t, 1.8, { type: 'triangle', f0: 587, f1: 585, gain: 0.12, attack: 0.001 }); S.tone(t, 1.2, { type: 'sine', f0: 880, f1: 878, gain: 0.07, attack: 0.001 }); },
});
