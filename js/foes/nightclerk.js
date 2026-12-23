'use strict';
// THE NIGHT CLERK's body (moves: nightclerk-moves.js; effects: nightclerk-fx.js; the staff's colours, key and door: porter.js). As tall and thin as a coat
// stand: tiny round glasses, hair oiled flat, a tail coat, white gloves, and forty room keys on an iron ring that hangs off his hand by a chain.
//
// Pose channels over cast.js's (x+ toward the party):
//   wa cl   the chain: where it points from his near hand (90 down), and how long it is to the middle of the ring       sq  how flat its circle is (1: we see it whole)
//   fan     how far the keys stand out from the ring (0 hanging .. 1 flung out)      kr  the ring turned
//   pn bl pg  the pen, the desk bell, a sheet of paper in his far hand (over 0.5)    fc  fingers up on his far hand (0..4)   lp  a flat palm there
//   ns      the ring put away over his forearm      jy off the floor      hid  not here

const NCKB = clbPerson({ cloth: TWN_R.blue, clothF: TWN_R.blueF, red: ['#3c0a14', '#8c1c2c', '#d03c40', '#ff9484'], skin: ['#6a5058', '#b49490', '#e8ccb8', '#fff2e0'], dims: { hip: 40, sh: 19, thigh: 19, shin: 19.6, headUp: 38.6, arm: 16.4, step: 17, lift: 7, bob: 2 }, pal: Object.assign({ h: '#0c0c14', H: '#1c1e2e', J: '#34384e', N: '#8890b0' }, TWN_PAL), ramps: Object.assign({ chain: ['#101018', '#3a3c4a', '#787c90', '#d8dcec'] }, TWN_R) });
NCKB.head = clbHead([
  '..........hhhhh.........',
  '.......hhhHJJJHhh.......',
  '......hHHJNNNJJHHh......',
  '.....hHJJNNJJHHHHHh.....',
  '.....hHJNNJHHhhsssh.....',
  '.....hHJJHHhsSSSSSS.....',
  '.....hHHHhasSSSSSSS.....',
  '.....hHHhaSSHHSSSHH.....',
  '......hHasSSkkkSSkkk....',
  '......hsaSSkGGgkkGGgk...',
  '......asSSSkGggbkGggk...',
  '.......aSSSSbbbSTTbb....',
  '.......aaSSSSSSSTTTs....',
  '........asSSSSSSSTs.....',
  '........aasSSSSSS.......',
  '.........aasSSSs........',
  '.........WWaasa.........',
  '........wVkkVVWw........',
  '........wVkkkVW.........']);
NCKB.torso = ['.....cCWWWWc....', '...ccCwWVWwCc...', '..cCddCwVWCdCc..', '..CdddDCWCdddC..', '..CddddDCDdddC..', '.cCdddddddddDCc.', '..CdBddddBdddC..', '..CddddddddddC..', '..cCdddddddDCc..', '...CdBdddBddC...', '...CddddddddC...', '...cCddddddCc...', '...cCdBddBdCc...', '...cCddddddCc...', '...cCddddddCc...', '...cCdBddBdCc...', '...cCdddddDCc...', '...CCdddddddC...', '..cCdddddddDCc..', '..CCdddCCdddDC..', '..CdddC..CdddC..'];

const NCK_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 5, fb: -4, lean: 0, tip: 0, drop: 0, rHx: 11, rHy: -37, lHx: -8, lHy: -43, wa: 88, wb: -50, cl: 13, sq: 1, fan: 0, kr: 0, pn: 0, bl: 0, pg: 0, fc: 0, lp: 0, ns: 0, jy: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, roll: 0, piv: 40, ke: 1, hid: 0, tm: 0, lf: 0 });
const NCK_POSES = (function () {
  const b = (o, from = NCK_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.homeW = b({ lean: 3, tip: 2, rHx: 9, rHy: -40, wa: 96, cl: 12 }); P.glas = b({ ff: 6, fb: -5, lean: -2, tip: -8, lHx: 11, lHy: -69, lf: 1, fc: 1, rHx: 9, rHy: -40 });
  // ---- Your Key: low, up, round over his head, behind him, and over
  P.kyDip = b({ drop: 7, lean: 7, tip: 12, ff: 9, fb: -8, rHx: 14, rHy: -30, wa: 60, cl: 14, fan: 0.2, lHx: -12, lHy: -50 }); P.kyUp = b({ drop: 1, lean: -3, tip: -6, rHx: 6, rHy: -86, wa: -110, cl: 24, sq: 0.34, fan: 0.8, lHx: -14, lHy: -56 }); P.kyRound = b({ wa: -110 + 1080, rHx: 5, rHy: -88, lean: 1, kr: 500 }, P.kyUp);
  P.kyBack = b({ ff: 6, fb: -15, drop: 6, lean: -13, tip: -8, rHx: -15, rHy: -76, wa: 970 - 88 + 52, cl: 28, sq: 1, fan: 0.9, kr: 560, lHx: 21, lHy: -62 }); P.kyBackB = b({ lean: -16, rHx: -18, rHy: -74, wa: 970 - 88 + 40, drop: 8 }, P.kyBack);
  P.kyHit = b({ ff: 20, fb: -18, drop: 12, lean: 19, tip: 10, rHx: 31, rHy: -52, wa: 970 + 148, cl: 32, sq: 1, fan: 1, kr: 640, lHx: -17, lHy: -58 }); P.kyThru = b({ drop: 15, lean: 25, tip: 20, rHx: 22, rHy: -28, wa: 970 + 208, cl: 24, fan: 0.6, kr: 700 }, P.kyHit);
  P.kyLow = b({ ff: 12, fb: -14, drop: 15, lean: 4, tip: 14, rHx: -14, rHy: -30, wa: 970 + 268, cl: 24, fan: 0.3, kr: 760, lHx: 19, lHy: -50 }); P.kyLowB = b({ drop: 18, lean: 8, rHx: -18, rHy: -34, wa: 970 + 284 }, P.kyLow);
  P.kyRise = b({ ff: 15, fb: -15, drop: -2, lean: 7, tip: -14, rHx: 25, rHy: -64, wa: 970 + 268 - 180 + 12, cl: 32, fan: 1, kr: 900, lHx: -19, lHy: -46, fby: 3 }); P.kyRiseF = b({ lean: -8, tip: -20, rHx: 10, rHy: -90, wa: 970 + 32, cl: 26, fan: 0.8, kr: 980, ffy: 3, fby: 0 }, P.kyRise);
  // ---- Sign Here
  const PG = { ns: 1, pg: 1 }; P.sgTake = b({ ...PG, drop: 2, lean: 4, tip: 14, rHx: 13, rHy: -50, lHx: 9, lHy: -54, lf: 1 }); P.sgBack = b({ ...PG, drop: 5, lean: -11, tip: -6, ff: 9, fb: -13, rHx: 20, rHy: -62, lHx: -19, lHy: -72 }); P.sgThrow = b({ ...PG, drop: 9, lean: 17, tip: 6, ff: 20, fb: -17, rHx: -13, rHy: -54, lHx: 31, lHy: -54, lf: 1 });
  P.sgHold = b({ ...PG, drop: 5, lean: 3, ff: 13, fb: -11, rHx: 14, rHy: -52, lHx: 22, lHy: -50, lf: 1 }); P.sgTight = b({ ...PG, drop: 8, lean: -10, tip: -4, ff: 15, fb: -9, rHx: 6, rHy: -53, lHx: 13, lHy: -51, lf: 1 }); P.sgPen = b({ ...PG, pn: 1, drop: 0, lean: -4, tip: -14, ff: 9, fb: -8, rHx: 10, rHy: -92, wb: -60, lHx: 21, lHy: -48, lf: 1 });
  P.sgWrite = b({ ...PG, pn: 1, drop: 7, lean: 15, tip: 14, ff: 15, fb: -13, rHx: 31, rHy: -55, wb: 60, lHx: 17, lHy: -46, lf: 1 }); P.sgDotA = b({ lean: 6, tip: 4, rHx: 23, rHy: -78, wb: 40 }, P.sgWrite); P.sgDot = b({ drop: 11, lean: 20, tip: 18, rHx: 33, rHy: -46, wb: 66 }, P.sgWrite); P.sgLook = b({ ...PG, pn: 1, lean: -6, tip: 8, ff: 9, fb: -9, rHx: 11, rHy: -74, wb: -80, lHx: 22, lHy: -54, lf: 1 });
  P.sgGrip = b({ ...PG, drop: 9, lean: 13, tip: 8, ff: 17, fb: -12, rHx: 27, rHy: -52, lHx: 31, lHy: -48, lf: 1 }); P.sgGripB = b({ drop: 12, lean: 16, rHx: 28, rHy: -48, lHx: 32, lHy: -42 }, P.sgGrip); P.sgTear = b({ ...PG, drop: 11, lean: -20, tip: -14, ff: 20, fb: -14, rHx: -14, rHy: -68, lHx: -4, lHy: -76 }); P.sgTearF = b({ drop: 8, lean: -23, rHx: -18, rHy: -80, lHx: -9, lHy: -88, ffy: 4 }, P.sgTear); P.sgDust = b({ ns: 1, lean: -1, tip: 10, rHx: 12, rHy: -53, lHx: 14, lHy: -50, lf: 1 });
  // ---- doors
  P.dorPull = b({ drop: 0, lean: -3, tip: -4, rHx: 7, rHy: -60, wa: 70, cl: 10, lHx: 12, lHy: -58, lf: 1 }); P.dorIn = b({ drop: 3, lean: 9, tip: 8, rHx: 4, rHy: -40, wa: 110, cl: 12, lHx: 15, lHy: -59 }); P.dorOut = b({ drop: 4, lean: 8, tip: 4, ff: 12, fb: -10, rHx: -8, rHy: -56, wa: 150, cl: 16, fan: 0.3, lHx: 20, lHy: -60 }); P.dorRun = b({ go: 1, drop: 7, lean: 17, tip: 4, rHx: -11, rHy: -52, wa: 172, cl: 22, fan: 0.4, lHx: 21, lHy: -56 });
  // ---- Ring for Service
  const BL = { bl: 1, ns: 1 }; P.blTake = b({ ...BL, lean: 3, tip: 14, lHx: 11, lHy: -50, lf: 1, rHx: 14, rHy: -40 }); P.blUp = b({ ...BL, drop: -1, lean: -5, tip: -10, ff: 8, fb: -7, lHx: 20, lHy: -63, lf: 1, rHx: -4, rHy: -92 }); P.blUpB = b({ lean: -8, rHx: -7, rHy: -94, lHy: -62, fby: 0 }, P.blUp); P.blHit = b({ ...BL, drop: 6, lean: 10, tip: 14, ff: 11, fb: -10, lHx: 21, lHy: -53, lf: 1, rHx: 21, rHy: -59 }); P.blHitF = b({ drop: 3, lean: 2, tip: 0, rHx: 17, rHy: -82 }, P.blHit);
  P.blWait = b({ ...BL, drop: 1, lean: -4, tip: -8, ff: 7, fb: -6, lHx: 19, lHy: -58, lf: 1, rHx: -9, rHy: -50 }); P.blNod = b({ drop: 5, lean: 7, tip: 18, rHx: 23, rHy: -63, lp: 1 }, P.blWait); P.blNodB = b({ drop: 4, lean: -10, tip: -14, rHx: 15, rHy: -80, lp: 1 }, P.blWait);
  // ---- Late Fee: one, two, three, four, and then
  P.feIdle = b({ lean: -4, tip: -10, rHx: 8, rHy: -42, lHx: 10, lHy: -56, lf: 1 }); P.feLook = b({ lean: 4, tip: 12, ff: 8, fb: -7, rHx: 5, rHy: -40, wa: 92, cl: 12, lHx: 18, lHy: -68, lf: 1 }); for (let i = 1; i <= 4; i++) { P['feC' + i] = b({ fc: i, drop: 1 + i, lean: 7 + i, tip: 10, lHy: -64 - i, lHx: 20 + i * 0.5 }, P.feLook); P['feC' + i + 'b'] = b({ fc: i, lHy: -66, lHx: 18, lean: 4 }, P.feLook); }
  P.jabA = b({ drop: 5, lean: -9, tip: 4, ff: 11, fb: -12, rHx: -13, rHy: -56, wa: 30, cl: 7, lHx: 18, lHy: -62 }); P.jabC = b({ drop: 9, lean: 21, tip: 6, ff: 21, fb: -17, rHx: 35, rHy: -50, wa: 6, cl: 10, fan: 0.7, lHx: -14, lHy: -50 }); P.jabF = b({ lean: 17, rHx: 28, rHy: -52 }, P.jabC);
  P.slapA = b({ drop: 4, lean: -5, tip: -4, ff: 11, fb: -11, rHx: -9, rHy: -40, wa: 110, lHx: -14, lHy: -70, lp: 1 }); P.slapC = b({ drop: 6, lean: 16, tip: 10, ff: 18, fb: -14, rHx: -12, rHy: -46, wa: 130, lHx: 33, lHy: -56, lp: 1, lf: 1 }); P.slapF = b({ lean: 13, lHx: 27, lHy: -38 }, P.slapC);
  P.kickA = b({ drop: 1, lean: -11, tip: -2, ff: 15, ffy: 26, fb: -5, rHx: -13, rHy: -50, wa: 120, lHx: 11, lHy: -64 }); P.kickC = b({ drop: 3, lean: -26, tip: 2, ff: 37, ffy: 25, fb: -9, rHx: -18, rHy: -46, wa: 150, fan: 0.4, lHx: 7, lHy: -63 }); P.kickF = b({ ff: 30, ffy: 18, lean: -20 }, P.kickC);
  P.smashA = b({ drop: -1, lean: -13, tip: -14, ff: 13, fb: -13, rHx: -8, rHy: -90, lHx: 2, lHy: -90, wa: -140, cl: 30, fan: 0.9, kr: 60 }); P.smashC = b({ drop: 15, lean: 22, tip: 16, ff: 21, fb: -18, rHx: 29, rHy: -46, lHx: 26, lHy: -42, lf: 1, wa: 38, cl: 31, fan: 1, kr: 200 }); P.smashF = b({ drop: 17, rHx: 25, rHy: -34, lHx: 22, lHy: -32, wa: 70, cl: 25, fan: 0.4, kr: 240 }, P.smashC);
  // ---- No Running in the Halls
  P.haWind = b({ ns: 1, drop: 3, lean: 6, tip: 14, ff: -6, ffy: 8, fb: 2, rHx: -12, rHy: -52, lHx: 17, lHy: -60 }); P.haKick = b({ ns: 1, drop: 2, lean: -14, tip: 2, ff: 28, ffy: 12, fb: -5, rHx: 14, rHy: -62, lHx: -14, lHy: -62 }); P.haKickF = b({ lean: -10, ffy: 20, ff: 25 }, P.haKick); P.haLook = b({ ns: 1, lean: -4, tip: -10, rHx: 9, rHy: -68, lHx: -8, lHy: -46, fc: 1 });
  P.haBend = b({ ns: 1, drop: 21, lean: 27, tip: 20, ff: 15, fb: -13, rHx: 24, rHy: -10, lHx: 29, lHy: -9, lf: 1 }); P.haBendB = b({ drop: 23, lean: 29, rHy: -7, lHy: -6 }, P.haBend); P.haYank = b({ ns: 1, drop: 7, lean: -17, tip: -14, ff: 20, fb: -14, rHx: 9, rHy: -86, lHx: 15, lHy: -88, lf: 1 }); P.haYankF = b({ drop: 12, lean: 4, tip: 4, rHx: 26, rHy: -34, lHx: 30, lHy: -34 }, P.haYank); P.haFold = b({ ns: 1, lean: -2, tip: -6, rHx: 7, rHy: -50, lHx: 10, lHy: -48, lf: 1 });
  // ---- Your Room Is Ready
  P.ouPick = b({ lean: 5, tip: 16, rHx: 12, rHy: -56, wa: 88, cl: 11, lHx: 14, lHy: -46, lf: 1, fc: 2 }); P.ouBack = b({ drop: 3, lean: -9, tip: -8, rHx: 10, rHy: -50, lHx: -16, lHy: -78, fc: 2 }); P.ouToss = b({ drop: 6, lean: 13, tip: 4, ff: 14, fb: -12, rHx: -9, rHy: -42, wa: 120, lHx: 30, lHy: -64, lf: 1, lp: 1 });
  P.ouTurn = b({ lean: 2, tip: 4, rHx: 8, rHy: -40, lHx: 24, lHy: -60, lf: 1, fc: 2 }); P.ouTurnB = b({ drop: 4, lean: 6, tip: 12, lHx: 26, lHy: -52 }, P.ouTurn); P.ouBow = b({ drop: 5, lean: 24, tip: 30, ff: 9, fb: -11, rHx: -12, rHy: -46, wa: 90, lHx: 13, lHy: -50, lf: 1, lp: 1 }); P.ouLook = b({ lean: -9, tip: -24, rHx: 8, rHy: -40, lHx: 10, lHy: -72, lf: 1, lp: 1 }); P.ouBowB = b({ drop: 3, lean: 14, tip: 26 }, P.ouBow);
  // ---- EVERY DOOR AT ONCE
  P.fnRunA = b({ go: 0, drop: 8, lean: 6, tip: 2, ff: 18, ffy: 8, fb: -14, rHx: -18, rHy: -64, wa: 196, cl: 28, fan: 0.8, lHx: 20, lHy: -62 }); P.fnRun = b({ drop: 10, lean: 20, tip: 6, ff: 24, fb: -21, rHx: 31, rHy: -48, wa: 372, cl: 30, fan: 1, kr: 200, lHx: -18, lHy: -62 }); P.fnRunF = b({ rHx: 20, rHy: -32, wa: 440, lean: 24 }, P.fnRun);
  P.fnUpA = b({ drop: 8, lean: 3, tip: -10, ff: 5, fb: -3, rHx: 12, rHy: -28, wa: 118, cl: 18, fan: 0.4, lHx: 8, lHy: -34 }); P.fnUp = b({ drop: -3, lean: -4, tip: -22, ff: 3, fb: -3, ffy: 0, rHx: 22, rHy: -88, wa: -34, cl: 24, fan: 1, kr: 160, lHx: -16, lHy: -38 }); P.fnUpF = b({ rHx: 8, rHy: -94, wa: -90, lean: -9, ff: 7, ffy: 6 }, P.fnUp);
  P.fnHangA = b({ drop: 0, lean: 2, tip: 0, ff: 1, fb: -1, rHx: -10, rHy: -80, wa: 196, cl: 20, fan: 0.6, lHx: 10, lHy: -84 }); P.fnHang = b({ rHx: 26, rHy: -82, wa: -20, cl: 24, fan: 1, lHx: -10, lHy: -76, ff: 6, fb: -2 }, P.fnHangA); P.fnHangF = b({ rHx: 20, rHy: -90, wa: -70 }, P.fnHang);
  P.fnLowA = b({ drop: 20, lean: -6, tip: 8, ff: 28, ffy: 2, fb: -8, rHx: -18, rHy: -30, wa: 176, cl: 26, fan: 0.8, lHx: 6, lHy: -32 }); P.fnLow = b({ rHx: 26, rHy: -24, wa: 372, cl: 28, fan: 1, lean: 2, lHx: -20, lHy: -24 }, P.fnLowA); P.fnLowF = b({ rHx: 18, rHy: -42, wa: 330, drop: 17 }, P.fnLow);
  P.fnLeapA = b({ drop: -2, lean: -8, tip: 0, ff: 14, ffy: 16, fb: -3, fby: 18, rHx: -10, rHy: -90, wa: 200, cl: 24, fan: 0.8, lHx: 14, lHy: -78 }); P.fnLeap = b({ drop: 2, lean: -18, tip: 6, ff: 32, ffy: 8, fb: 2, fby: 20, rHx: -20, rHy: -72, wa: 190, cl: 26, fan: 0.9, lHx: -6, lHy: -78 }); P.fnLeapF = b({ drop: 13, lean: 6, ff: 14, fb: -12, rHx: -14, rHy: -50, wa: 160 }, P.fnLeap);
  P.fnPeek = b({ lean: 12, tip: 16, rHx: -8, rHy: -46, lHx: 14, lHy: -62, lf: 1, lp: 1 }); P.fnPeekB = b({ lean: 5, tip: 4, lHx: 11, lHy: -68 }, P.fnPeek); P.fnPush = b({ drop: 0, lean: -7, tip: -10, ff: 8, fb: -8, rHx: 8, rHy: -48, lHx: 10, lHy: -72, lf: 1, fc: 1 }); P.fnPushB = b({ drop: 3, lean: 9, tip: 4, ff: 11, fb: -9, lHx: 31, lHy: -64 }, P.fnPush); P.fnBow = b({ drop: 6, lean: 26, tip: 34, ff: 10, fb: -12, rHx: -17, rHy: -56, wa: 120, lHx: 15, lHy: -46, lf: 1, lp: 1 });
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ drop: 4, lean: -5, tip: 4, ff: 9, fb: -9, rHx: 15, rHy: -62, wa: 80, cl: 11, lHx: 17, lHy: -56, lp: 1, lf: 1 }); P.daze = b({ drop: 7, lean: 11, tip: 26, rHx: 14, rHy: -30, wa: 88, lHx: 6, lHy: -32 });
  P.arOff = b({ hid: 1 }); P.arBell = b({ ...BL, lean: 6, tip: 10, lHx: 17, lHy: -56, lf: 1, rHx: 17, rHy: -62 }); P.flHit = b({ lean: -14, tip: -22, drop: 2, rHx: -8, rHy: -62, wa: 60, fan: 0.6, lHx: -16, lHy: -68, ffy: 3 }); P.flCatch = b({ drop: 8, lean: 14, tip: 22, ff: 10, fb: -10, rHx: 18, rHy: -38, wa: 70, fan: 0.6, lHx: 22, lHy: -34, lf: 1 }); P.flKnee = b({ ns: 1, drop: 25, lean: 12, tip: 20, ff: 13, fb: -18, rHx: 14, rHy: -16, lHx: 18, lHy: -14, lf: 1 }); P.flFold = b({ ns: 1, drop: 31, lean: 32, tip: 56, ff: 10, fb: -24, rHx: 26, rHy: -5, lHx: 22, lHy: -4 });
  return P;
})();

// the ring: an iron hoop, room keys all round it, some with a red tag. G down is where they hang; fan throws them out from the middle
function nckRing(c, r, p, R, vx = 0, z = 1) {
  const n = z < 1 ? 9 : 13, S = clamp(p.sq, 0.3, 1), at = a => ({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r * S }), key = (i, far) => { const a = i / n * TAU + p.kr * D2R, q = at(a), out = Math.atan2(Math.sin(a) * S, Math.cos(a)), down = Math.PI / 2 - vx * 0.05 + (hash2(i, 3, 5) - 0.5) * 0.7, k = clamp(p.fan, 0, 1); let d = out - down; d = Math.atan2(Math.sin(d), Math.cos(d)); const an = down + d * lerp(0.12, 0.92, k); if (Math.sin(a) < 0 !== far) return; twnKey(q, an / D2R, (0.86 + 0.16 * hash2(i, 4, 5)) * z, i % 4 === 2 ? R.iron : R.brass, i % 5 === 1 ? 1 : 0); };
  if (p.ke > 0) for (let i = 0; i < n; i++) key(i, true); prPart(); for (let i = 0; i < 20; i++) prCap(at(i / 20 * TAU), at((i + 1) / 20 * TAU), 1.3, 1.3, R.iron); for (let i = 3; i < 9; i++) prLine(at((i + 7) / 20 * TAU), at((i + 8) / 20 * TAU), R.iron.h, true); if (p.ke > 0) for (let i = 0; i < n; i++) key(i, false);
}
const nckTipOf = (p, G) => { const S = p.sq, a = p.wa * D2R; return { x: G.hand.x + Math.cos(a) * p.cl, y: G.hand.y + Math.sin(a) * p.cl * S }; };
const nckRigOf = p => { const G = clbRig(NCKB, p); G.ring = nckTipOf(p, G); G.far = nckTipOf(Object.assign({}, p, { cl: p.cl + 13 }), G); return G; };
const nckPaint = (p, st) => {
  const ch = castRamps(NCKB), R = NCKB.R, G = nckRigOf(p), H = G.hand, C = G.ring, over = p.sq < 0.9 && Math.sin(p.wa * D2R) < 0, back = p.ns < 0.5 && (H.x < -2 || over); prBegin(-84, -142, 86, 44);
  const ring = () => { if (p.ns > 0.5) return; const d = Math.hypot(C.x - H.x, C.y - H.y) || 1, m = { x: C.x - (C.x - H.x) / d * 7, y: C.y - (C.y - H.y) / d * 7 * p.sq }; if (d > 9) { const L = clbHang(H, m, clamp((24 - d) * 0.25, 0, 5) - p.fan * 2, 7); clbChain(L, R.chain, 0.62); } nckRing(C, 7.4, p, R, p.sw); };
  // the tails of his coat: two long points off the back of his waist, that swing and settle late
  const tails = () => { const w = { x: G.lean * 0.12, y: G.hipY - 3 }, s = p.sw, air = G.air || 0, up = clamp(p.lean, -10, 30) * 0.12; for (const [dx, k, M] of [[-1, 1.2, R.blueF], [-3, 1, R.blue]]) { const e = { x: w.x - 13 + dx * 1.4 - s * 1.9 * k - up * 3, y: Math.min(-3, G.hipY + 31 - Math.abs(s) * 1.1 - up * 2) - air * 0 }; wndAt(w); wndCloth([[w.x - 5, w.y - 2], [w.x + 2, w.y - 2], [w.x + 2, w.y + 8], [lerp(w.x, e.x, 0.55) + 5, lerp(w.y, e.y, 0.6)], [e.x + 3, e.y], [e.x - 1.5, e.y + 1.5], [lerp(w.x, e.x, 0.6) - 5, lerp(w.y, e.y, 0.5)]], M, 1.75, dx < -2 ? 4 : 7, { len: 12, wid: 1.2 }); } };
  const glove = (h, e, M, F) => { const a = Math.atan2(h.y - e.y, h.x - e.x) / D2R; wndHand(h, a, M, 0.86, F || WND_GRIP); }, fing = n => [[-34, 6.4], [-12, 7.4], [9, 7], [30, 6]].map((f, i) => (i < n ? f : [f[0] * 0.5, 2.4])).concat([[74, 3.6]]);
  const heldL = () => { const h = G.handL;
    if (p.bl > 0.5) { const c = clbOff(h, 1, -3); prPart(); prCap(clbOff(c, -6, 0), clbOff(c, 6, 0), 1.1, 1.1, R.wood); prPart(); prPoly([clbOff(c, -5.4, -1), clbOff(c, -4.4, -4.4), clbOff(c, -1.6, -6.4), clbOff(c, 1.6, -6.4), clbOff(c, 4.4, -4.4), clbOff(c, 5.4, -1)], R.brass, 0.95); prLine(clbOff(c, -3.4, -4), clbOff(c, -1, -5.6), R.brass.h, true); prPart(); prEll(clbOff(c, 0, -7.6), 1.2, 1.2, R.brass); }
    if (p.pg > 0.5) { const u = castAt(h, -70 + p.lean); prPart(); prPoly([u(-3, -5), u(10, -6), u(10, 3), u(-3, 4)], R.paper, 0.7); for (const k of [0, 3, 6]) prLine(u(k + 1, -4), u(k + 1, 1.5), R.paper.d, true); }
  };
  if (back) ring();
  clbBody(NCKB, p, R, G, ch, { arm: 'blue', armF: 'blueF', hand: 'glove', handF: 'gloveF', leg: 'black', legF: 'blackF', boot: 'shoe', thick: 1.06,
    back() { tails(); },
    mid() { const y = G.hipY; if (p.ns > 0.5) { const c = { x: -5 + G.lean * 0.3 - p.sw * 0.5, y: y + 5 }; nckRing(c, 5, Object.assign({}, p, { fan: 0, sq: 1, kr: 20 }), R, p.sw, 0.66); } prPart(); prEll({ x: 6 + G.lean * 0.7, y: y - 8 }, 1.1, 1.1, R.brass); prLine({ x: 1.5 + G.lean * 0.6, y: y - 7 }, { x: 5 + G.lean * 0.65, y: y - 5.6 }, R.brass.l, true); },
    held() { if (!back) ring(); },
    front() {
      // cuffs, gloves, and whatever they're holding, on top of everything
      for (const [e, h, M, B] of [[G.elR, G.hand, R.glove, R.cream]]) { prPart(); prCap(clbMix(e, h, 0.74), clbMix(e, h, 0.86), 2.2, 2.3, B); prDot(clbOff(clbMix(e, h, 0.68), 0, -1), R.brass.h); glove(h, e, M, p.lp > 0.5 && p.bl > 0.5 ? [[-26, 6], [-6, 7], [14, 6.6], [60, 4]] : null); }
      if (p.pn > 0.5) { const u = castAt(G.hand, p.wb); prPart(); prCap(u(-9), u(5), 1.5, 1.6, R.black); prPart(); prCap(u(5), u(7), 1.8, 1.6, R.brass); prPart(); prPoly([u(7, -1.6), u(14, 0), u(7, 1.6)], R.brass, 0.9); prLine(u(-8, -0.8), u(4, -0.8), R.black.h, true); }
      if (p.ns > 0.5) { /* on its hook at his hip: tails() */ }
      if (p.lf > 0.5) { prPart(); prCap(clbMix(G.elL, G.handL, 0.74), clbMix(G.elL, G.handL, 0.86), 2.1, 2.2, R.creamF); heldL(); const n = Math.round(p.fc); wndHand(G.handL, n ? -86 : Math.atan2(G.handL.y - G.elL.y, G.handL.x - G.elL.x) / D2R, R.glove, 0.9, n ? fing(n) : p.lp > 0.5 ? [[-26, 6], [-6, 7], [14, 6.6], [60, 4]] : WND_GRIP); }
    },
    heldL() { if (!(p.lf > 0.5)) { heldL(); const n = Math.round(p.fc); wndHand(G.handL, n ? -86 : Math.atan2(G.handL.y - G.elL.y, G.handL.x - G.elL.x) / D2R, R.gloveF, 0.86, n ? fing(n) : WND_GRIP); } } });
};
twnArt('nightclerk', NCK_POSES, nckPaint, {
  hitY: 42, art: { tall: 96, wide: 44, stride: 34, hitY: 42, hitX: 3, front: 10, camTall: 98, face: { x: 6, y: -72, size: 40 }, shoulder: () => ({ x: 0, y: -59 }) }, smooth: { hold: { lean: 0.5, tip: 0.8 } },
  // Heels together, as still as a hat stand. He pushes his glasses up; and then, when he thinks nobody's looking, he throws the whole ring of keys up and catches it
  live(p, q, still) {
    const s = Math.sin(q * 1.3); p.lean += 1.1 * s; p.drop += 0.5 + 0.5 * Math.sin(q * 2.1); p.rHy += 0.8 * Math.sin(q * 2.1 - 0.6); p.wa += 7 * Math.sin(q * 1.9); p.kr += 5 * Math.sin(q * 1.9 - 0.8); p.tip += 2 * Math.sin(q * 0.65);
    const T = q % 9.5, g = castBump(T, 2, 3.7, 0.3, 0.3) * still; if (g > 0) { clbMixIn(p, NCK_POSES.glas, g, ['lHx', 'lHy', 'tip', 'lean']); if (g > 0.3) { p.lf = 1; p.fc = 1; } if (T > 2.5 && T < 2.9) p.tip -= 5 * Math.sin((T - 2.5) / 0.4 * Math.PI); }
    const w = clamp((T - 6.1) / 1.1, 0, 1) * (still > 0.5 ? 1 : 0); if (w > 0 && w < 1) { const up = Math.sin(w * Math.PI); p.rHx += 5 * up; p.rHy -= 16 * Math.sin(Math.min(1, w * 1.6) * Math.PI) * 0.7; p.wa = lerp(p.wa, -86, smooth(clamp(w * 5, 0, 1)) * (1 - smooth(clamp((w - 0.8) / 0.2, 0, 1)))); p.cl += 26 * up; p.kr += 720 * smooth(w); p.fan = 0.5 * up; p.tip -= 14 * up; }
  },
  state(v, p, t, a, w) {
    if (v.u.down && v.fallT !== null && t >= v.fallT) p.ke = 0; p.sw = clamp(p.sw + 2 * Math.sin(t * 1.3) * (a ? 0 : 0.5), -9, 9); const go = twnSteps(v, 34, null); if (p.go > 0.5) p.gait = go * (p.fl > 0.5 ? 1 : 1); const G = nckRigOf(p); v.nckRingAt = w(G.ring); v.nckHand = w(G.hand); v.nckHandL = w(G.handL); v.nckP = p; v.nckEye = w({ x: G.headX + 15, y: G.headY + 9 });
    if (a && p.ns < 0.5 && !p.hid && p.fan > 0.35) clbTrail(v, t, w(G.ring), w(G.far)); else if (v.clbTr) v.clbTr.length = 0;
    if (a && a.nckRoll) { const s = v.twS; if (a.nckRoll.some(q => s >= q[0] && s < q[1])) { p.roll = 180; p.piv = 40; } } if (a && a.nckClip) for (const q of a.nckClip) if (v.twS >= q[0] && v.twS < q[1]) v.clipY = q[2];
  },
});
NUM_STYLE.nightclerk = { slant: 0, line: '#0a1026', drop: '#1a2c58', fill: ['#ffffff', '#fff2b0', '#e8ac38', '#a86c18', '#4e3008'] };
