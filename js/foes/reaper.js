'use strict';
// SELKA, THE MOON REAPER's body (docs/plan/67-the-moon-reaper.md). Stand-in name. Look L of docs/boss-looks-five-3.png.
// Drawn the way Six-Shot and the Ink Master are: head and torso in pixel letters; limbs, hair, skirt and scythe in code.
// Facing the party (+x), every pose fl 1: shown mirrored. Dark body. One glow: the blade's moon-blue. One warm accent:
// red ribbons and gold wheat.
//   k K L  her hair   s S T a skin   i w E eyes   R r red   G gold   c C d D dress   W J white
//
// THE SCYTHE COMES FIRST. A pose says where the scythe is and where on its shaft each hand holds it; the arms follow. So
// both hands stay on it through every swing. Channels:
//   gx gy   a point on the shaft (the near hand's place when gr is 0), in the body's pixels
//   pa      the shaft's angle, from there to the blade (0 toward the party, -90 straight up). The game turns `pa` the short way round
//   sl      the shaft's length as seen (1 flat to us, 0.3 pointing at us): a low sweep passes in front of her this way
//   sd      which side the blade is on and how much of it we see (1 or -1 flat to us, 0 edge on): it turns, never flips
//   gr gl   where the near and the far hand hold, along the shaft (+ toward the blade)
//   rO lO   how much each hand is on the shaft (1) or at its own rHx rHy, lHx lHy (0)
//   hd hs   her hair: which way it streams (degrees) and how much of its weight it has (1 hangs, 0 flies straight)
//   flo     her skirt blown out (0..1). Not `fly`: the game fills that one in itself, with the wingbeats of a flier (View.flownOf)
//   mn      the blade's light (0..1)      ey   her eyes: 0 open, 1 shut, 2 looking up      tw   the hair's and cloth's clock
//   rn      how much her legs are running (0..1): mrpStride below moves them by how far she has gone, so her feet don't slide
//   bh      1 holds the scythe out behind her, in the far hand (drawn behind her body)

const MRP_PAD = (rows, w = 24) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
const MRP = { hip: 20, sh: 11.4, thigh: 9.4, shin: 9.8, headUp: 30,
  pal: { a: '#7a4c50', s: '#d8a494', S: '#fbe0cc', T: '#fff4e8', E: '#1a0c14', w: '#ffffff', p: '#f4a8a0', m: '#c85060', i: '#4c7cf0',
    k: '#5c6484', K: '#aeb8d8', L: '#f0f4ff', R: '#d83848', r: '#7a1424', G: '#f0c048', c: '#08080e', C: '#17172a', d: '#2a2a44', D: '#3e3e60', W: '#f4f2ec', J: '#b8bcd0' },
  ramps: {
    hair: ['#5c6484', '#aeb8d8', '#e4ecff', '#ffffff'], hairF: ['#444a68', '#8088ac', '#aab4d4', '#c8d0ec'],
    cloth: ['#08080e', '#17172a', '#2a2a44', '#3e3e60'], clothF: ['#050509', '#10101e', '#1e1e32', '#2c2c48'],
    white: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'], whiteF: ['#6c7088', '#9ca0b4', '#c8ccd8', '#e0e4ec'],
    skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'],
    red: ['#4a0c18', '#8a1c2c', '#d83848', '#f87c70'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'],
    wood: ['#0c0c14', '#22222e', '#3c3c50', '#6c6c88'], boot: ['#060608', '#141420', '#24243a', '#3a3a58'],
    blade: ['#4464b0', '#84b0f4', '#d4e8ff', '#ffffff'], spine: ['#1c2850', '#30488c', '#4c70c0', '#84b0f4'],
  } };
// her head: open eyes, shut, looking up
MRP.heads = (function () {
  const open = MRP_PAD([
    '', '', '',
    '.........kkkkkkk........',
    '.......kkKKLLKKKkk......',
    '......kKKLLLLKKKKKk.....',
    '.....kKKLLLKKKKKKKKk....',
    '....kKKLLKKKKKKKKKKKk...',
    '....kKKKKKKKKKKKKKKKk...',
    '....kKKKKKKKLKKKKKKk....',
    '....kKKKKKKSKKSKKSKk....',
    '.....kKKKkSEESSSSEEk....',
    '.....kKKksSiwSSSSiw.....',
    '.....kKKksSiiSSTSii.....',
    '......kKksSpSSSSSSp.....',
    '......kK.aSSSSmmSs......',
    '......k...aSSSSSa.......',
    '...........sSSs.........',
    '............ss..........']);
  const w = o => open.map((r, j) => (o[j] ? MRP_PAD([o[j]])[0] : r));
  return [open,
    w({ 11: '.....kKKKkSSSSSSSSSk....', 12: '.....kKKksSSSSSSSSS.....', 13: '.....kKKksEEESSTEEE.....' }),
    w({ 11: '.....kKKKkSiwSSSSiwk....', 12: '.....kKKksSiiSSSSii.....', 13: '.....kKKksSSSSSTSSS.....', 15: '......kK.aSSSSmSSs......' })];
})();
MRP.torso = MRP_PAD([
  '.....sSSSSs.....',
  '...WWWSSSSWWW...',
  '..cWJWWSSWWJWc..',
  '..cCWJRRRRJWCc..',
  '.cCdDDRrRRDDdCc.',
  '.cCdDRRWWRRDdCc.',
  '.cCdDRrDDRrDdCc.',
  '..cCdRDDDDRdCc..',
  '..cCdDDDDDDdCc..',
  '..cCdDDDDDDdCc..',
  '..rrRRRRRRRRrr..',
  '..rRGRRRRRGRRr..',
  '...cCddddddCc...',
  '..cCdDDDDDDdCc..',
  '..cCdDDDDDDdCc..',
  '.cCdDDD.dDDDdCc.'], 16);
const MRP_ARM = 8.4;          // the upper arm and the forearm, each

// ---------------------------------------------------------------- poses
const MRP_BASE = { fl: 1, gx: 11, gy: -27, pa: -92, sl: 1, sd: 1, gr: 0, gl: -9, rO: 1, lO: 1, hd: 205, hs: 1, flo: 0, mn: 0.3, ey: 0, bh: 0, rn: 0, tw: 0, roll: 0, piv: 24 };
const MRP_POSES = (function () {
  const P = {};
  // standing by: the scythe upright in front of her like a farm tool, the blade out over the party
  P.idle = { ff: 5, fb: -4, lean: -1, tip: -2, gx: 12, gy: -26, pa: -93, gl: -8 };
  P.home = Object.assign({}, P.idle);
  P.ready = { ff: 10, fb: -8, drop: 3, lean: 3, tip: 2, gx: 8, gy: -24, pa: -48, gl: -11, hd: 195, hs: 0.85, flo: 0.2, mn: 0.5 };
  P.hover = Object.assign({}, P.ready, { tip: 6, lean: 4 });
  P.parry = { ff: 8, fb: -9, drop: 3, lean: -3, tip: -2, gx: 12, gy: -32, pa: -72, gr: 3, gl: -10, hd: 190, hs: 0.7, flo: 0.3, mn: 0.8 };
  P.hurt = { ff: 4, fb: -8, drop: 2, lean: -6, tip: -14, gx: 13, gy: -26, pa: -68, gl: -8, lO: 0, lEx: 7, lEy: -27, lHx: 13, lHy: -31, hd: 250, hs: 0.5, flo: 0.5, ey: 1, mn: 0.1 };
  // the win: a curtsey, one hand on the scythe and the other holding out her skirt
  P.bow = { ff: 3, fb: -8, drop: 5, lean: 4, tip: 16, gx: 13, gy: -27, pa: -90, lO: 0, lHx: -10, lHy: -18, hd: 160, hs: 1, flo: 0.35, ey: 1 };
  // the scythe laid over her shoulder, the blade hanging behind her
  P.shoulder = { ff: 4, fb: -3, lean: -1, tip: -4, gx: 7, gy: -27, pa: -138, sd: -1, gr: 0, lO: 0, lHx: 7, lHy: -18, hd: 200, hs: 1 };

  // Sowing Cut: drawn back low behind her, a level cut through in front, then the backhand
  P.sWind = { ff: 10, fb: -10, drop: 6, lean: -4, tip: 6, gx: -8, gy: -21, pa: 176, sd: 1, gr: 0, gl: -11, hd: 178, hs: 0.6, flo: 0.35, mn: 0.6 };
  P.sMid = { ff: 13, fb: -10, drop: 7, lean: 4, tip: 6, gx: 5, gy: -21, pa: 98, sl: 0.3, sd: -0.9, gr: 0, gl: -9, hd: 175, hs: 0.3, flo: 0.7, mn: 0.9 };
  P.sCut = { ff: 16, fb: -11, drop: 7, lean: 9, tip: 6, gx: 12.5, gy: -19, pa: 10, sd: -1, gr: 0, gl: -12, hd: 172, hs: 0.2, flo: 1, mn: 1 };
  P.sBack = { ff: 15, fb: -11, drop: 6, lean: 6, tip: 2, gx: 14, gy: -29, pa: -44, sd: 1, gr: 0, gl: -11, hd: 196, hs: 0.3, flo: 0.8, mn: 1 };
  // Broadcast: the scythe stood beside her, a handful from the sheaf, the arm thrown wide
  P.bTake = { ff: 6, fb: -6, drop: 2, lean: -3, tip: 12, gx: -8, gy: -23, pa: -99, rO: 0, rHx: -10, rHy: -22, gl: 0, hd: 200, hs: 0.95, mn: 0.3, bh: 1 };
  P.bThrow = { ff: 13, fb: -9, drop: 3, lean: 6, tip: -4, gx: -9, gy: -24, pa: -112, rO: 0, rHx: 15, rHy: -33, gl: 0, hd: 182, hs: 0.45, flo: 0.7, mn: 0.5, bh: 1 };
  // Crescent: in low, then the whole body goes up with the blade
  P.cRun = { ff: 14, fb: -13, fby: 5, drop: 4, lean: 10, tip: 2, gx: -4, gy: -20, pa: 172, sd: 1, gl: -11, hd: 178, hs: 0.15, flo: 0.8, mn: 0.5 };
  P.cMid = { ff: 16, fb: -13, fby: 2, drop: 8, lean: 9, tip: 8, gx: 3, gy: -20, pa: 98, sl: 0.25, sd: -0.9, gl: -9, hd: 182, hs: 0.2, flo: 0.8, mn: 0.7 };
  P.cLow = { ff: 15, fb: -12, drop: 10, lean: 8, tip: 10, gx: 6.5, gy: -16, pa: 14, sl: 0.8, sd: -0.6, gl: -10, hd: 200, hs: 0.3, flo: 0.6, mn: 0.8 };
  P.cRise = { air: 7, ff: 7, fb: -7, ffy: 8, fby: 0, lean: -5, tip: -16, gx: 9, gy: -42, pa: -62, sd: -1, gr: 0, gl: -9, hd: 120, hs: 0.1, flo: 1, ey: 2, mn: 1 };
  // Mill Wheel: the scythe going round and round in front of her as she walks the row
  P.mWind = { ff: 8, fb: -8, drop: 3, lean: -3, tip: 0, gx: 4, gy: -29, pa: -150, sd: 1, gr: 3, gl: -5, hd: 190, hs: 0.6, flo: 0.4, mn: 0.6 };
  P.mTop = { ff: 11, fb: -7, drop: 2, lean: 2, tip: -2, gx: 9, gy: -30, pa: -70, sd: 1, gr: 3, gl: -5, hd: 184, hs: 0.35, flo: 0.7, mn: 0.9 };
  P.mHit = { ff: 13, fb: -9, drop: 4, lean: 5, tip: 4, gx: 12, gy: -31, pa: -40, sd: 1, gr: 3, gl: -6, hd: 178, hs: 0.2, flo: 0.9, mn: 1 };
  // Reap: as low as she goes, the blade far behind; one sweep; it carries her round
  P.rLow = { ff: 17, fb: -13, drop: 11, lean: 5, tip: 12, gx: -8, gy: -15, pa: -172, sd: 1, gr: 0, gl: -9, hd: 190, hs: 0.8, flo: 0.3, ey: 1, mn: 0.9 };
  P.rMid = { ff: 18, fb: -13, drop: 9, lean: 8, tip: 6, gx: 7, gy: -20, pa: 98, sl: 0.3, sd: -1, gl: -9, hd: 178, hs: 0.1, flo: 1, mn: 1 };
  P.rCut = { ff: 20, fb: -15, drop: 9, lean: 13, tip: 2, gx: 14.5, gy: -22, pa: 10, sd: -1, gr: 0, gl: -13, hd: 174, hs: 0.1, flo: 1, mn: 1 };
  P.rEnd = { ff: 14, fb: -11, drop: 5, lean: 2, tip: -8, gx: 2, gy: -36, pa: -128, sd: -1, gr: 0, gl: -8, hd: 228, hs: 0.6, flo: 0.9, mn: 0.7, bh: 1 };
  // Moonrise: the scythe held up over her, the blade the shape of the moon coming up behind it
  P.nRise = { ff: 3, fb: -2, drop: -1, lean: -2, tip: -14, gx: 11, gy: -38, pa: -90, gr: 0, gl: -8, hd: 225, hs: 0.35, flo: 0.6, ey: 2, mn: 1 };
  // Harvest Moon: against the moon, then down
  P.hLeap = { air: 44, ff: 5, fb: -9, ffy: 11, fby: 5, lean: -5, tip: -8, gx: 9, gy: -42, pa: -112, sd: 1, gr: 0, gl: -8, hd: 192, hs: 0.25, flo: 1, mn: 1 };
  P.hDown = { ff: 19, fb: -14, drop: 10, lean: 11, tip: 10, gx: 7, gy: -29, pa: -50, sd: 1, sl: 1, gr: 0, gl: -12, hd: 230, hs: 0.1, flo: 1, ey: 1, mn: 1 };
  // how she is found: her back to the road, mowing at nothing; the scythe goes up on her shoulder; she looks round
  P.eMowA = Object.assign({}, P.sWind, { fl: 0, drop: 2, flo: 0.15, hs: 0.95, mn: 0.3 });
  P.eMowB = Object.assign({}, P.sCut, { fl: 0, ff: 10, fb: -7, drop: 2, lean: 4, gx: 12, gy: -22, pa: 22, hs: 0.8, flo: 0.3, mn: 0.3 });
  P.eRest = Object.assign({}, P.shoulder, { fl: 0 });
  P.eLook = Object.assign({}, P.shoulder, { tip: -10, lean: -2 });
  // how she falls: the scythe slips, she sits down in the dirt with it lying by her
  P.fSlip = { ff: 6, fb: -6, drop: 4, lean: -5, tip: 12, gx: 18, gy: -20, pa: -55, rO: 0, rHx: 9, rHy: -28, lO: 0, lHx: 12, lHy: -22, hd: 238, hs: 0.6, flo: 0.4, mn: 0.1 };
  P.down = { ff: 17, fb: 12, drop: 17, lean: -2, tip: 14, gx: 22, gy: -18.5, pa: 1, sd: -1, rO: 0, rHx: -9, rHy: -19, lO: 0, lHx: 8, lHy: -24, hd: 195, hs: 1, flo: 0.5, ey: 1, mn: 0 };
  P.kneel = Object.assign({}, P.down);
  // ---- what the moves need between those: getting there, the way back, the rest of the wheel, the fall out of the sky
  P.sRun = Object.assign({}, P.cRun, { adv: 0.55, lean: 7, drop: 3, mn: 0.4 });
  P.cSet = Object.assign({}, P.sWind, { ff: 6, fb: -12, drop: 5, lean: -2, mn: 0.4 });
  P.cLand = { ff: 9, fb: -10, drop: 7, lean: 1, tip: 4, gx: 10, gy: -33, pa: -100, sd: 1, gl: -9, hd: 240, hs: 0.5, flo: 0.7, mn: 0.6 };
  P.back = { adv: 0.45, air: 12, ff: 7, fb: -3, ffy: 4, fby: 6, lean: 3, tip: 0, gx: 9, gy: -28, pa: -100, sd: 1, gl: -8, hd: 340, hs: 0.35, flo: 0.5, mn: 0.4 };
  P.mLow = { ff: 10, fb: -9, drop: 4, lean: 3, tip: 4, gx: 8, gy: -28, pa: 80, sl: 0.4, sd: -1, gr: 3, gl: -5, hd: 182, hs: 0.3, flo: 0.8, mn: 1 };
  P.mSet = Object.assign({}, P.mWind, { adv: 0 }); P.mTopA = Object.assign({}, P.mTop, { adv: 0.35 }); P.mLowA = Object.assign({}, P.mLow, { adv: 0.6 });
  P.hCoil = Object.assign({}, P.rLow, { ey: 0, mn: 0.7 });
  P.hLeap.adv = 0.4; P.hLeap.air = 140; P.hHang = Object.assign({}, P.hLeap, { adv: 0.52, air: 156, pa: -128, lean: -7, hd: 205 });
  P.hFall = Object.assign({}, P.hLeap, { adv: 0.92, air: 60, pa: -80, lean: 8, ffy: 6, hd: 235, hs: 0.1 });
  // ONE TURN OF HER, the scythe level the whole way round. From out over the party it goes away behind her, round the back, across in
  // front and out again. The shaft points straight at us or away from us (short) at the moments she turns her back or her face,
  // so the turn is never a flip: near and far are the same picture with her facing either way
  P.tOut = { ff: 14, fb: -10, drop: 5, lean: 7, tip: 4, gx: 12.5, gy: -22, pa: 4, sd: -1, gl: -12, hd: 176, hs: 0.15, flo: 1, mn: 1 };
  P.tFar = { ff: 5, fb: -4, drop: 3, lean: 1, tip: -2, gx: 7, gy: -27, pa: -82, sl: 0.3, sd: -0.9, gl: -7, hd: 150, hs: 0.2, flo: 1, mn: 1, bh: 1 };
  P.tFarB = Object.assign({}, P.tFar, { fl: 0, pa: -98, sd: 0.9, gx: 6, hd: 30 });
  P.tBack = { fl: 0, ff: 10, fb: -8, drop: 4, lean: 5, tip: 4, gx: 12, gy: -23, pa: 2, sd: 1, gl: -12, hd: 178, hs: 0.15, flo: 1, mn: 1 };
  P.tNearB = { fl: 0, ff: 5, fb: -4, drop: 4, lean: 2, tip: 4, gx: 6, gy: -22, pa: 82, sl: 0.3, sd: 0.9, gl: -7, hd: 168, hs: 0.15, flo: 1, mn: 1 };
  P.tNear = Object.assign({}, P.tNearB, { fl: 1, pa: 98, sd: -0.9, hd: 12 });
  P.tRun = Object.assign({}, P.cRun, { drop: 3, lean: 7, pa: 160 });
  // the one-two: past her and round, a breath, and back
  P.sThru = { ff: 12, fb: -10, drop: 5, lean: 4, tip: 8, gx: 9, gy: -25, pa: -58, sl: 0.6, sd: -1, gl: -9, hd: 150, hs: 0.3, flo: 0.9, mn: 0.8, bh: 1 };
  P.sTurn = { ff: 9, fb: -12, drop: 7, lean: -3, tip: 6, gx: 4, gy: -20, pa: 52, sl: 0.75, sd: 1, gl: -9, hd: 160, hs: 0.5, flo: 0.6, mn: 0.8 };
  P.sOver = { ff: 13, fb: -10, drop: 3, lean: -2, tip: -8, gx: 8, gy: -35, pa: -112, sd: 1, gl: -9, hd: 214, hs: 0.35, flo: 0.8, mn: 0.8 };
  P.sRest = { ff: 10, fb: -9, drop: 6, lean: 1, tip: 2, gx: 10, gy: -28, pa: -104, sd: 1, gl: -8, hd: 205, hs: 0.8, flo: 0.3, mn: 0.5 };
  P.cHang = Object.assign({}, P.cRise, { air: 22, ffy: 5, fby: 7, lean: -8, tip: -10, gx: 7, gy: -41, pa: -104, hd: 70, flo: 0.8 });
  // Mill Wheel: the blade in the ground, and she goes over it while it comes round under her, behind, and down again
  P.mBite = { ff: 17, fb: -12, drop: 10, lean: 12, tip: 10, gx: 14, gy: -25, pa: -25, sd: 1, gr: 2, gl: -8, hd: 226, hs: 0.15, flo: 1, mn: 1 };
  P.mOver = { air: 30, ff: 4, fb: -10, ffy: 7, fby: 12, lean: 8, tip: 10, gx: 8, gy: -24, pa: 104, sl: 0.85, sd: 1, gr: 2, gl: -8, hd: 150, hs: 0.5, flo: 0.8, mn: 1 };
  P.mAway = { air: 44, ff: 8, fb: -3, ffy: 12, fby: 10, lean: -2, tip: -4, gx: -2, gy: -32, pa: -160, sd: 1, gr: 2, gl: -6, hd: 190, hs: 0.2, flo: 1, mn: 1 };
  P.mDrop = { air: 30, ff: 11, fb: -8, ffy: 6, fby: 10, lean: 2, tip: 2, gx: 8, gy: -39, pa: -82, sd: 1, gr: 2, gl: -8, hd: 262, hs: 0.1, flo: 1, mn: 1 };
  // Reap: leaning back against the slide, her heels dug in
  P.rSlide = { ff: 23, fb: -7, fby: 2, drop: 12, lean: 1, tip: -12, gx: 13, gy: -19, pa: 9, sd: -1, gl: -12, hd: 190, hs: 0.1, flo: 1, mn: 1 };
  // Harvest Moon: the great blade pulls her round; then up over her head with all of her, and down
  P.hRound = Object.assign({}, P.tOut, { ff: 19, fb: -13, drop: 9, lean: 13, gx: 18, gy: -23, pa: 12 });
  P.hPull = Object.assign({}, P.sThru, { drop: 7, lean: 1, gy: -28, pa: -70, sl: 0.75 });
  P.hOver = { air: 9, ff: 9, fb: -9, ffy: 6, fby: 3, lean: -9, tip: -14, gx: 3, gy: -43, pa: -136, sd: 1, gl: -8, hd: 160, hs: 0.5, flo: 0.7, ey: 2, mn: 1 };
  P.hSlam = { ff: 20, fb: -14, drop: 13, lean: 14, tip: 14, gx: 7, gy: -30, pa: -50, sd: 1, gl: -12, hd: 240, hs: 0.1, flo: 1, ey: 1, mn: 1 };
  for (const n of ['tOut', 'tFar', 'tFarB', 'tBack', 'tNear', 'tNearB', 'sThru', 'sTurn', 'sOver', 'sRest', 'cHang', 'mBite', 'mOver', 'mAway', 'mDrop', 'rSlide', 'hRound', 'hPull', 'hOver', 'hSlam']) P[n].adv = 1;
  P.tRun.adv = 0.85;
  // home again: pushing off, over, and landing; or turning her back and running with the scythe behind her shoulder
  P.kPush = Object.assign({}, P.sRest, { adv: 0.98, drop: 10, lean: -3, tip: 8, gy: -25, pa: -78, flo: 0.2, hs: 0.9 });
  P.kUp = { adv: 0.68, air: 17, ff: 13, fb: -2, ffy: 4, fby: 1, lean: 6, tip: 4, gx: 10, gy: -27, pa: 18, sl: 0.9, sd: 1, gl: -8, hd: 330, hs: 0.3, flo: 0.5, mn: 0.8 };
  P.kOver = { adv: 0.32, air: 22, ff: 9, fb: 1, ffy: 9, fby: 7, lean: 3, tip: 0, gx: 6, gy: -28, pa: 138, sl: 0.7, sd: 1, gl: -6, hd: 345, hs: 0.2, flo: 0.6, mn: 0.8 };
  P.kLand = { adv: 0.02, ff: 8, fb: -9, drop: 9, lean: -2, tip: 8, gx: 9, gy: -24, pa: -108, sd: 1, gl: -8, hd: 300, hs: 0.3, flo: 0.9, mn: 0.5 };
  P.kTurn = Object.assign({}, P.tFar, { adv: 0.97, rn: 0.2, mn: 0.6 }); P.kTurnB = Object.assign({}, P.tFarB, { adv: 0.95, rn: 0.4, mn: 0.6 });
  P.kRun = { fl: 0, adv: 0.76, rn: 1, ff: 9, fb: -8, drop: 2, lean: 7, tip: 4, gx: 6, gy: -27, pa: -152, sd: -1, gl: -9, hd: 182, hs: 0.2, flo: 0.7, mn: 0.4 };
  P.kRunB = Object.assign({}, P.kRun, { adv: 0.14, lean: 5 });
  P.kStop = Object.assign({}, P.tNearB, { adv: 0.03, rn: 0, drop: 6, lean: -2, mn: 0.5, ff: 9, fb: -5 }); P.kFace = Object.assign({}, P.tNear, { adv: 0.02, drop: 6, lean: 0, mn: 0.5 });
  P.cGo = Object.assign({}, P.cRun, { adv: 0.16, lean: 5 }); P.cRun.adv = 0.9;
  for (const n of ['sRun', 'cRun', 'cGo', 'tRun']) P[n].rn = 1;
  // Moonrise: down low, the blade by the ground; she lifts it slowly and the moon comes up with it; onto her toes; the foot of the
  // scythe is struck on the ground (the wheat comes up on that); then she stands looking at the moon
  P.nLow = { ff: 13, fb: -10, drop: 9, lean: 5, tip: 12, gx: 11, gy: -24, pa: -12, sd: 1, gl: -10, hd: 200, hs: 0.8, flo: 0.2, ey: 1, mn: 0.6 };
  P.nLift = { ff: 10, fb: -8, drop: 4, lean: 1, tip: -2, gx: 12, gy: -28, pa: -44, gl: -9, hd: 160, hs: 0.5, flo: 0.4, ey: 2, mn: 1 };
  P.nUp = { ff: 4, fb: -3, ffy: 2, fby: 3, drop: -3, lean: -3, tip: -16, gx: 10, gy: -43, pa: -91, gl: -8, hd: 150, hs: 0.3, flo: 0.6, ey: 2, mn: 1 };
  P.nStamp = { ff: 9, fb: -8, drop: 6, lean: 2, tip: 6, gx: 12, gy: -25, pa: -91, gl: -8, hd: 285, hs: 0.2, flo: 1, ey: 1, mn: 1 };
  P.nHold = { ff: 6, fb: -5, drop: 0, lean: -3, tip: -14, gx: 12, gy: -27, pa: -90, gl: -8, hd: 222, hs: 0.3, flo: 0.7, ey: 2, mn: 1 };
  P.nHoldB = Object.assign({}, P.nHold, { lean: -4, tip: -16, pa: -86, hd: 208, hs: 0.4, flo: 0.5 });
  // how she is found: the turn between those two, the scythe pointing at us as she comes round
  P.eTurnB = Object.assign({}, P.shoulder, { fl: 0, gx: 6, pa: -98, sl: 0.4, sd: -0.3, lHx: 6, hd: 160, hs: 0.5, flo: 0.5 });
  P.eTurn = Object.assign({}, P.eTurnB, { fl: 1, pa: -82, sd: 0.3, hd: 20 });
  // how she falls: the scythe jumps once off the ground
  P.downB = Object.assign({}, P.down, { gy: -21, pa: -5, drop: 16, tip: 8 }); P.downZ = Object.assign({}, P.down, { tip: 22, lean: 1 });
  // Harvest Moon: the blade turned over in her hands as it goes up, the shaft pointing away from us
  P.hTwist = Object.assign({}, P.hPull, { gx: 6, gy: -37, pa: -106, sl: 0.7, sd: 0.7, lean: -5, tip: -8, hd: 150, air: 3, bh: 0 });
  // cuts made on the run (Double Back, Round the Field): q toward the party, z the same from behind them, facing back
  for (const [n, o] of [['Cut', P.sCut], ['Thru', P.sThru], ['Back', P.sBack], ['Over', P.sOver]]) { P['q' + n] = Object.assign({}, o, { adv: 1, rn: 0.8, drop: Math.min(o.drop, 5), bh: 0 }); P['z' + n] = Object.assign({}, P['q' + n], { fl: 0 }); }
  P.dJump = Object.assign({}, P.mAway, { adv: 1, air: 58, lean: -5, gy: -38, pa: -140, hd: 215 });
  // Moon Scythe: up, the blade over the moon, pulling with all of her, and off with it; then round with it, leaning away from its weight
  P.uCoil = Object.assign({}, P.hCoil, { adv: 1, ey: 2, tip: -6 });
  P.uUp = Object.assign({}, P.hLeap, { adv: 1, air: 158, pa: -118, ey: 2 });
  P.uHook = { adv: 1, air: 162, ff: 6, fb: -7, ffy: 9, fby: 4, lean: 5, tip: -8, gx: 12, gy: -38, pa: -32, sd: 1, gl: -10, hd: 205, hs: 0.4, flo: 0.8, ey: 2, mn: 1 };
  P.uPull = { adv: 1, air: 150, ff: 15, fb: 6, ffy: 16, fby: 10, lean: -12, tip: -16, gx: 7, gy: -31, pa: -26, sd: 1, gl: -11, hd: 140, hs: 0.7, flo: 0.7, ey: 1, mn: 1 };
  P.uRip = { adv: 1, air: 146, ff: 10, fb: -6, ffy: 12, fby: 5, lean: -10, tip: -10, gx: 3, gy: -36, pa: -96, sd: 1, gl: -9, hd: 120, hs: 0.3, flo: 1, mn: 1 };
  P.uFall = { adv: 1, air: 64, ff: 9, fb: -9, ffy: 8, fby: 4, lean: -3, tip: 0, gx: 4, gy: -38, pa: -128, sd: 1, gl: -8, hd: 265, hs: 0.1, flo: 1, mn: 1 };
  P.uLand = { adv: 1, ff: 17, fb: -15, drop: 13, lean: -4, tip: 12, gx: -2, gy: -27, pa: -158, sd: 1, gl: -8, hd: 262, hs: 0.2, flo: 1, ey: 1, mn: 1 };
  P.uDrag = { adv: 1, rn: 0.6, ff: 15, fb: -12, drop: 7, lean: 13, tip: 6, gx: -5, gy: -25, pa: -170, sd: 1, gl: -10, hd: 190, hs: 0.6, flo: 0.5, mn: 1 }; P.uDragB = Object.assign({}, P.uDrag, { lean: 11, pa: 172, gy: -23 });
  for (const [n, o] of [['Far', P.tFar], ['FarB', P.tFarB], ['Back', P.tBack], ['NearB', P.tNearB], ['Near', P.tNear]]) P['u' + n] = Object.assign({}, o, { adv: 1, drop: 6, lean: -4, ff: o.ff + 3, fb: o.fb - 4 });
  P.uCut = Object.assign({}, P.tOut, { adv: 1, ff: 17, fb: -15, drop: 8, lean: 9, pa: 22 });
  P.uRise = { adv: 1, air: 112, ff: 6, fb: -7, ffy: 10, fby: 4, lean: -6, tip: -10, gx: 4, gy: -42, pa: -122, sd: 1, gl: -8, hd: 100, hs: 0.2, flo: 1, ey: 2, mn: 1 };
  P.uTop = Object.assign({}, P.uRise, { air: 172, pa: -142, lean: -9, hd: 215, hs: 0.4, ey: 0 });
  P.uFly = Object.assign({}, P.hDown, { adv: 1, drop: 0, air: 160, pa: -78, lean: 4, ffy: 8, fby: 12, ey: 0 });
  P.uDown = Object.assign({}, P.hDown, { adv: 1, drop: 0, air: 118, pa: -15, ffy: 6, fby: 11, ey: 0 });
  P.uSlam = Object.assign({}, P.hSlam, { adv: 1, pa: -22, gy: -27 });
  // ... the parts of it where she is head over heels (the turning itself is MRP_ROLL in reaper-moves.js): tucked up, her feet against the moon, kicking off it
  P.uUp0 = Object.assign({}, P.uUp, { air: 26, ffy: 2, fby: 0, pa: -150 }); P.uTuck = Object.assign({}, P.uUp, { air: 112, ff: 9, fb: 4, ffy: 11, fby: 10, lean: 6, tip: 12, gx: 8, gy: -27, pa: -140, hs: 0.15, hd: 200 });
  P.uPlant = { adv: 1, air: 152, ff: 15, fb: 11, ffy: 13, fby: 5, lean: -4, tip: -10, gx: 12, gy: -32, pa: 22, sd: 1, gl: -10, hd: 200, hs: 0.5, flo: 0.5, ey: 0, mn: 1 };
  P.uPlantB = Object.assign({}, P.uPlant, { ff: 10, fb: 7, lean: -12, tip: -20, gx: 8, gy: -30, pa: 34, ey: 1 });
  P.uKick = Object.assign({}, P.uRip, { air: 158, ff: 13, fb: -11, ffy: 3, fby: 1, lean: -8 }); P.uTuckB = Object.assign({}, P.uTuck, { air: 118, pa: -112, lean: -2 }); P.uTuck2 = Object.assign({}, P.uTuck, { air: 136, pa: -128 });
  P.uSkid = { adv: 1, ff: 21, fb: -14, drop: 14, lean: 2, tip: 10, gx: -6, gy: -24, pa: -166, sd: 1, gl: -6, lO: 0, lHx: 13, lHy: -10, hd: 10, hs: 0.35, flo: 0.8, ey: 0, mn: 1 };
  P.uThru = Object.assign({}, P.sThru, { adv: 1, ff: 15, fb: -13, drop: 8, lean: 2, gy: -27, pa: -74 }); P.uPush = { adv: 1, ff: 12, fb: -10, drop: 13, lean: 8, tip: 12, gx: 5, gy: -27, pa: -120, sd: 1, gl: -8, hd: 200, hs: 0.7, flo: 0.3, mn: 1 };
  P.uOver = Object.assign({}, P.uTuck, { air: 84, ff: 6, fb: -12, ffy: 4, fby: 1, pa: -134, lean: 4, tip: 4 }); P.uDrop = Object.assign({}, P.uFall, { air: 62, pa: -60, ff: 12, fb: -6, ffy: 3, fby: 7 }); P.uAway = Object.assign({}, P.uCut, { drop: 13, lean: 4, pa: -20, ff: 19, hd: 250 });
  P.uCutB = Object.assign({}, P.uCut, { fl: 0, pa: -12 }); for (const [n, o] of [['uThruB', 'uThru'], ['uPushB', 'uPush'], ['uOverB', 'uOver'], ['uTuckC', 'uTuck2'], ['uDropB', 'uDrop'], ['uAwayB', 'uAway']]) P[n] = Object.assign({}, P[o], { fl: 0 });
  P.uLow = Object.assign({}, P.cMid, { adv: 1, pa: 84, rn: 0.4, mn: 1 }); P.uLift = Object.assign({}, P.cRise, { adv: 1, air: 26, sd: 1, pa: -52, ey: 2 }); P.uBall = Object.assign({}, P.uTuck, { air: 170, pa: -120 });
  // Harvest Moon and Round the Field, where she goes head over heels: up off the ground, tucked, and down out of it
  P.hUp0 = Object.assign({}, P.uUp0, { adv: 0.12 }); P.hTuck = Object.assign({}, P.uTuck, { adv: 0.28, air: 100 }); P.hBall = Object.assign({}, P.uTuck, { adv: 0.6, air: 152, pa: -120 });
  P.hPush = Object.assign({}, P.uPush, { pa: -62, gy: -28, drop: 11 }); P.hvUp = Object.assign({}, P.uOver, { air: 46, pa: -112 }); P.hvTuck = Object.assign({}, P.uTuck, { air: 64, pa: -138, gy: -28 }); P.hvLand = Object.assign({}, P.uLand, { air: 0, drop: 10, lean: 2, pa: 176 });
  P.hoUp = Object.assign({}, P.uOver, { air: 54, pa: -128 }); P.hoTuck = Object.assign({}, P.uTuck, { air: 86, pa: -132, gy: -30 }); P.hoFall = Object.assign({}, P.uFly, { air: 44, pa: -104, gy: -38, ffy: 6, fby: 10 });
  P.fUp = Object.assign({}, P.kUp, { adv: 0.74, air: 40, pa: -100, sl: 1, lean: -4, ffy: 8 }); P.fTuck = Object.assign({}, P.uTuck, { adv: 0.42, air: 56, pa: -112 }); P.fDrop = Object.assign({}, P.uDrop, { adv: 0.1, air: 18, pa: -100 });
  P.qPush = Object.assign({}, P.uPush, { drop: 9, rn: 0.4 }); P.qUp = Object.assign({}, P.uOver, { air: 34, pa: -120 }); P.qTuck = Object.assign({}, P.uTuck, { air: 46, pa: -124, gy: -28 }); P.qDrop = Object.assign({}, P.uDrop, { air: 14, pa: -100, sd: 1 });
  for (const [n, o] of [['Far', P.tFar], ['FarB', P.tFarB], ['Away', P.tBack], ['NearB', P.tNearB], ['Near', P.tNear]]) P['q' + n] = Object.assign({}, o, { adv: 1, rn: 0.5 });
  for (const n of ['Push', 'Up', 'Tuck', 'Drop', 'Far', 'FarB', 'Away', 'NearB', 'Near']) P['z' + n] = Object.assign({}, P['q' + n], { fl: P['q' + n].fl === 0 ? 1 : 0 });
  for (const [n, d] of [['Up', 0.42], ['Tuck', 0.6], ['Drop', 0.78]]) P['r' + n] = Object.assign({}, P['q' + n], { adv: d });
  // the smaller moves, where she goes over: Crescent's backflip, Mill Wheel with the blade, Double Back's last leap; Moonrise's turn and hop
  P.cUp = Object.assign({}, P.cRise, { adv: 1, air: 42, ffy: 4, fby: 9, pa: -84, sd: 1, lean: -8 }); P.cFlip = Object.assign({}, P.uTuck, { air: 66, pa: -104 }); P.cFall = Object.assign({}, P.uDrop, { air: 30, pa: -96 });
  P.mUp = Object.assign({}, P.uOver, { air: 40, pa: -62, gr: 2 }); P.mRoll = Object.assign({}, P.uTuck, { air: 58, pa: -92, gy: -29, gr: 2 }); P.mFall = Object.assign({}, P.mDrop, { adv: 1, air: 26 });
  P.dUp = Object.assign({}, P.uOver, { air: 48, pa: -112 }); P.dTuck = Object.assign({}, P.uTuck, { air: 84, pa: -124, gy: -29 });
  for (const [n, o] of [['Far', P.tFar], ['FarB', P.tFarB], ['Away', P.tBack], ['NearB', P.tNearB], ['Near', P.tNear]]) P['n' + n] = Object.assign({}, o, { adv: 0, mn: 0.8 });
  P.nHop = Object.assign({}, P.nUp, { adv: 0, air: 30, drop: 0, ff: 6, fb: -8, ffy: 8, fby: 4 });
  // how she is found, the end of it: the scythe off her shoulder, once round, and its foot on the ground
  P.aOver = Object.assign({}, P.sOver, { adv: 0 }); P.aCut = Object.assign({}, P.sCut, { adv: 0, pa: 6, sd: 1, mn: 0.9 }); P.aUp = Object.assign({}, P.nUp, { adv: 0, ey: 0, tip: -6 }); P.aStamp = Object.assign({}, P.nStamp, { adv: 0, ey: 0 });
  // how she falls: it goes up out of her hands, over and over, and comes down blade first in the dirt beside her. It stays there
  const stuck = { gx: 44, gy: -50, pa: 24, sd: 1, sl: 1 };          // (by the point: the blade is seen, curving down into the ground)
  P.fToss = Object.assign({}, P.fSlip, { gx: 20, gy: -58, pa: -190, lean: -8, tip: -12, ey: 2, rHx: 11, rHy: -38, lHx: 13, lHy: -30 }); P.fTossB = Object.assign({}, P.fToss, { gx: 25, gy: -88, pa: 35, drop: 9, lean: -5, tip: -16 });
  Object.assign(P.down, stuck); Object.assign(P.kneel, stuck); Object.assign(P.downB, stuck, { tip: 2, ey: 1 }); Object.assign(P.downZ, stuck);
  P.fDrop1 = Object.assign({}, P.down, { gx: 30, gy: -86, pa: -95, ey: 2, tip: -14 }); P.fDrop2 = Object.assign({}, P.down, { gx: 38, gy: -70, pa: 130, tip: 4 }); P.downQ = Object.assign({}, P.downB, { pa: 31 }); P.downR = Object.assign({}, P.downB, { pa: 19 });
  // over their heads from behind
  P.yPush = Object.assign({}, P.zBack, { rn: 0, drop: 11, lean: 3, gy: -26, pa: -66, flo: 0.3, hs: 0.8 });
  P.yUp = { fl: 0, adv: 0.8, air: 58, ff: 9, fb: -10, ffy: 7, fby: 2, lean: 7, tip: -4, gx: 8, gy: -32, pa: -140, sl: 1, sd: 1, gl: -7, hd: 182, hs: 0.2, flo: 0.8, mn: 1 };
  P.yOver = { fl: 0, adv: 0.46, air: 100, ff: 9, fb: 3, ffy: 12, fby: 11, lean: 7, tip: 10, gx: 8, gy: -27, pa: -134, sl: 1, sd: 1, gl: -7, hd: 186, hs: 0.15, flo: 0.9, mn: 1 };
  P.yDown = { fl: 0, adv: 0.16, air: 44, ff: 11, fb: -6, ffy: 3, fby: 8, lean: 2, tip: 4, gx: 9, gy: -30, pa: -108, sl: 1, sd: 1, gl: -8, hd: 235, hs: 0.15, flo: 1, mn: 0.9 };
  P.yLand = { fl: 0, adv: 0.03, ff: 15, fb: -9, drop: 11, lean: 1, tip: 8, gx: 9, gy: -24, pa: -84, sd: 1, gl: -8, hd: 262, hs: 0.3, flo: 1, mn: 0.7 };
  for (const n of ['sWind', 'sMid', 'sCut', 'sBack', 'cMid', 'cLow', 'cRise', 'cLand', 'mWind', 'mTop', 'mHit', 'mLow', 'rLow', 'rMid', 'rCut', 'rEnd', 'hDown']) P[n].adv = 1;
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, MRP_BASE, P[n]);
  return P;
})();

// running: her legs go by the ground she has covered (one round of both feet every MRP_STRIDE px), on top of whatever the pose says.
// A foot on the ground goes back under her as fast as she goes forward; off it, it folds up behind and swings through.
const MRP_STRIDE = 62;
function mrpStride(v, p, t) {
  const S = v.mrpS || (v.mrpS = { x: v.x, y: v.y, t, d: 0, k: 0 }), dt = t - S.t; if (dt < 0 || dt > 0.2) { S.k = 0; S.n = null; } const go = dt > 0 && dt <= 0.2 ? Math.hypot(v.x - S.x, (v.y - S.y) * 1.3) : 0;
  if (dt > 0 && dt <= 0.2) { S.d += go; S.k += (clamp(go / dt / 90, 0, 1) - S.k) * Math.min(1, dt * 22); } if (dt) { S.x = v.x; S.y = v.y; S.t = t; }
  const w = (p.rn || 0) * S.k; if (w < 0.02) { S.n = null; return; }
  const leg = f => { f -= Math.floor(f); if (f < 0.42) return { x: lerp(14, -13, f / 0.42), y: 0 }; const k = (f - 0.42) / 0.58; return { x: lerp(-13, 14, smooth(k)), y: 11 * Math.sin(Math.PI * Math.pow(k, 0.75)) }; };
  const f = S.d / MRP_STRIDE, A = leg(f), B = leg(f + 0.5), up = Math.abs(Math.sin((f + 0.04) * TAU));
  p.ff = lerp(p.ff, A.x + p.lean * 0.3, w); p.fb = lerp(p.fb, B.x + p.lean * 0.3, w); p.ffy = lerp(p.ffy || 0, A.y, w); p.fby = lerp(p.fby || 0, B.y, w);
  p.drop += w * (1.5 - 3 * up); p.gy += w * 1.4 * Math.sin((f - 0.1) * TAU * 2); p.pa += w * 2.5 * Math.sin(f * TAU * 2 + 1);
  const n = Math.floor(f * 2); if (S.n != null && n !== S.n && w > 0.5 && typeof Fx !== 'undefined' && FX_KINDS.mrpDust) Fx.kind('mrpDust', { x: v.x, y: v.y + 1, n: 2, r: 4, seed: n % 9, t0: t, life: 0.34 }); S.n = n;
}

// ---------------------------------------------------------------- her rig
const mrpMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), mrpOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
// the elbow between a shoulder and a hand, bent back and down; a hand out of reach comes in to where the arm ends
function mrpElbow(s, h) {
  const dx = h.x - s.x, dy = h.y - s.y, D = Math.hypot(dx, dy) || 1e-6, M = MRP_ARM * 2 - 0.1, d = Math.min(D, M), u = { x: dx / D, y: dy / D };
  const k = Math.sqrt(Math.max(0, MRP_ARM * MRP_ARM - d * d / 4)), n = { x: -u.y, y: u.x }, sg = n.y >= 0 ? 1 : -1;
  return { e: { x: s.x + u.x * d / 2 + n.x * k * sg, y: s.y + u.y * d / 2 + n.y * k * sg }, h: { x: s.x + u.x * d, y: s.y + u.y * d }, over: Math.max(0, D - M) };
}
// the scythe's own axes: at(k, s), k along the shaft from the grip point, s across it; the blade's line from shaft to tip
function mrpScythe(p, G) {
  const o = G.O(p.gx, p.gy, 0.6), A = castAt(o, p.pa), at = (k, s = 0) => A(k * p.sl, s);
  const B = []; for (let i = 0; i <= 16; i++) { const q = i / 16; B.push(at(40 + 6 * Math.sin(q * Math.PI * 0.8) - 25 * q * q, p.sd * (1 + 50 * q))); }
  return { at, B, tip: B[16], top: at(41) };
}
function mrpRig(p) {
  const G = castRig(MRP, p), Y = mrpScythe(p, G);
  const R = mrpElbow(G.sR, mrpMix(G.hand, Y.at(p.gr), p.rO)), L = mrpElbow(G.sL, mrpMix(G.handL, Y.at(p.gl), p.lO));
  G.elR = R.e; G.hand = R.h; G.elL = L.e; G.handL = L.h; G.over = [R.over * p.rO, L.over * p.lO];
  return Object.assign(G, { Y });
}

// ---------------------------------------------------------------- her parts
// a tail of hair from a: it streams toward dir, its weight bends it down, and a wave runs along it
function mrpTail(a, dir, hs, n, seg, tw, ph) {
  const P = [a];
  for (let i = 1; i < n; i++) { const k = i / (n - 1), d = (dir + (90 - dir) * Math.min(1, hs * Math.pow(k, 0.45) * 1.05) + (6 + 9 * k) * Math.sin(ph + i * 0.75 - tw * 2.6) + 60 * hs * Math.max(0, k - 0.72)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * seg, y: Math.min(-1.5, P[i - 1].y + Math.sin(d) * seg) }); }
  return P;
}
function mrpHair(P, R, w, strands) {
  const n = P.length - 1; prPart(); prChain(P, P.map((q, i) => { const k = i / n; return w * (0.55 + 0.75 * Math.sin(Math.min(1, k * 2.2 + 0.12) * Math.PI / 2) * (1 - k * k)) * (1 - 0.35 * k); }), R);
  // strands: one dark, one light, running its length
  if (strands) for (let i = 1; i < n; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d; prLine(mrpOff(a, nx * 1.1, ny * 1.1), mrpOff(b, nx * 1.1, ny * 1.1), R.d, true); if (i % 4 < 3) prLine(mrpOff(a, -nx * 0.9, -ny * 0.9), mrpOff(b, -nx * 0.9, -ny * 0.9), R.h, true); }
}
function mrpBow(c, R, dir) {
  for (const s of [-1, 1]) { const a = (dir + s * 62) * D2R, q = { x: c.x + Math.cos(a) * 4.4, y: c.y + Math.sin(a) * 4.4 }; prPart(); prCap(c, q, 0.8, 1.9, R.red); prDot(mrpMix(c, q, 0.75), R.red.d); }
  prPart(); prNoRim(); prEll(c, 1.2, 1.2, R.red); prDot(c, R.red.h);
}
// the sheaf at her hip: stalks tied with red, the ears fanned out behind
function mrpSheaf(w, R, lean) {
  for (let k = 0; k < 5; k++) {
    const a = (204 - k * 19 + lean) * D2R, L = 11 - Math.abs(k - 2) * 1.1, e = { x: w.x + Math.cos(a) * L, y: w.y + Math.sin(a) * L }, m = mrpMix(w, e, 0.5);
    prPart(); prNoRim(); prCap(w, m, 0.5, 0.5, R.gold); prPart(); prNoRim(); prCap(m, e, 1.2, 0.7, R.gold);
    prDot(mrpMix(m, e, 0.3), R.gold.d); prDot(mrpMix(m, e, 0.75), R.gold.d); prDot(e, R.gold.h);
  }
  prPart(); prNoRim(); prCap(mrpOff(w, -2, -1), mrpOff(w, -1, 1.5), 0.8, 0.8, R.red);
}
function mrpSkirt(G, p, R) {
  const h = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY }, L = 7.6, f = p.flo, sit = clamp((p.drop - 12) / 5, 0, 1);
  const kx = G.front.K.x, bx0 = G.back.K.x, y1 = Math.min(-2, h.y + L - f * 2.5), fx = Math.max(h.x + 6.5, lerp(h.x, kx, 0.8) + 3.5) + f * 1.5, bx = Math.min(h.x - 6.5, lerp(h.x, bx0, 0.8) - 3) - f * 5, by = Math.min(-2, y1 - f * 4.5 * (1 - sit));
  const hem = []; for (let i = 0; i <= 10; i++) { const q = i / 10; hem.push({ x: lerp(fx, bx, q), y: Math.min(-1, lerp(y1, by, q * q) + 1.1 * Math.sin(q * Math.PI * 4 + p.tw * 3) + 1.4 * Math.sin(q * Math.PI)) }); }
  prPart(); prPoly([mrpOff(h, -4, -1.5), mrpOff(h, 4, -1.5), ...hem], R.cloth);
  for (const i of [2, 4, 6, 8]) prLine(mrpOff(h, 3 - i * 0.7, 1), hem[i], i % 4 ? R.cloth.d : R.cloth.h, true);
  // the white edge follows the hem itself, so it can't stick out past it
  for (let i = 0; i < 10; i++) prLine(mrpOff(hem[i], 0, -1), mrpOff(hem[i + 1], 0, -1), R.white.l, true);
}
function mrpLegs(G, R) {
  for (const [L, sk, wh] of [[G.back, R.skinF, R.whiteF], [G.front, R.skin, R.white]]) {
    const g = mrpMix(L.H, L.K, 0.72), ank = mrpMix(L.K, L.F, 0.86);
    prPart(); prCap(L.H, g, 2.4, 2.1, sk); prPart(); prCap(g, L.K, 2.2, 1.9, wh); prPart(); prCap(L.K, L.F, 1.9, 1.3, wh);
    prPart(); prNoRim(); const u = { x: L.K.x - L.H.x, y: L.K.y - L.H.y }, d = Math.hypot(u.x, u.y) || 1, nx = -u.y / d, ny = u.x / d; prCap(mrpOff(g, nx * 1.9, ny * 1.9), mrpOff(g, -nx * 1.9, -ny * 1.9), 0.6, 0.6, R.red);
    prPart(); prCap(ank, L.F, 1.5, 1.5, R.boot); prPart(); prCap(mrpOff(L.F, -0.6, 0), mrpOff(L.F, 3, 0.5), 1.4, 1, R.boot); prDot(ank, R.boot.h);
  }
}
function mrpDrawScythe(p, Y, R, tw) {
  const { at, B } = Y;
  // a red ribbon from the collar, then the shaft, two bands and its foot
  prPart(); prRibbon(mrpTail(at(37), p.hd + 10, p.hs, 8, 2.5, tw, 0.7), 1.3, 0.8, R.red, { phase: 0.7 });
  prPart(); prCap(at(-23), at(41), 0.95, 1.05, R.wood); for (let k = -20; k < 36; k += 7) prDot(at(k, -0.5), R.wood.h);
  for (const k of [-13, 12]) { prPart(); prNoRim(); prCap(at(k), at(k + 1.5), 1.3, 1.3, R.red); }
  prPart(); prNoRim(); prCap(at(-24), at(-22.5), 1.3, 1.1, R.gold);
  // the blade: a dark back, a bright moon-blue body, a white edge on the inside of the curve, a short hook behind
  const W = i => { const q = i / 16; return Math.max(0.35, 3.9 * Math.sin(Math.min(1, q * 2.4 + 0.18) * Math.PI / 2) * Math.pow(1 - q, 0.62)); };
  // (p.nb: her blade is the big one made of light just now, mreGreat in reaper-epic.js, so this one isn't there)
  if (!p.nb) {
  prPart(); prCap(at(40), at(43, -6 * p.sd), 1.5, 0.4, R.spine);
  prPart(); prChain(B, B.map((q, i) => W(i)), R.blade);
  const nrm = i => { const a = B[Math.max(0, i - 1)], b = B[Math.min(16, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, s = p.sd < 0 ? -1 : 1; return { x: (b.y - a.y) / d * s, y: -(b.x - a.x) / d * s }; };
  const side = (i, k) => { const n = nrm(i); return mrpOff(B[i], n.x * W(i) * k, n.y * W(i) * k); };
  for (let i = 0; i < 15; i++) { prLine(side(i, 0.78), side(i + 1, 0.78), R.spine.l, true); prLine(side(i, 0.5), side(i + 1, 0.5), R.blade.m, true); prLine(side(i, -0.1), side(i + 1, -0.1), R.blade.l, true); for (const k of [-0.7, -0.95]) prLine(side(i, k), side(i + 1, k), R.blade.h, true); }
  // the moon caught in it: a gleam that travels with the light
  if (p.mn > 0.6) for (let i = 2; i < 15; i++) prLine(side(i, -0.35), side(i + 1, -0.35), R.blade.h, true);
  }
  prPart(); prNoRim(); prCap(at(38), at(42), 1.8, 1.8, R.gold); prDot(at(40.5), R.gold.h); prDot(at(39), R.red.l);
}

ART.reaper = {
  rest: 'idle', mirror: true, wonPose: 'bow', poses: MRP_POSES, hz: 60,
  face: { x: 1, y: -38 }, hitY: 26, hitX: 5, front: 5, tall: 60, mass: 1, stride: 18,
  shoulder: p => castRig(MRP, p).sR,
  // she gives at the waist, the scythe is knocked back against her, her hair and skirt flo forward past her
  hurt: (h, p) => ({ lean: p.lean - 8, tip: p.tip - 14, drop: p.drop + 2, ffy: 3, gx: p.gx - 3, gy: p.gy - 2, pa: p.pa + 13, flo: p.flo + 0.5, hs: p.hs - 0.45, ey: 1 }),
  // she breathes, the scythe sways a little in her hands, she blinks, and every so often she looks up at the blade
  idle(p, t, id) {
    castBreath(p, t, id); const q = t + id * 1.7, c = q % 9;
    // (her weight goes from foot to foot, the wind takes her hair and skirt, and now and then she tips the blade down to look along it)
    const w = Math.sin(q * 0.8), g = 0.5 + 0.5 * Math.sin(q * 0.55 + 1), k = c > 2 && c < 4.2 ? smooth(clamp((c - 2) / 0.6, 0, 1)) * (1 - smooth(clamp((c - 3.5) / 0.7, 0, 1))) : 0;
    p.lean += 1.3 * w; p.gx += 0.9 * w; p.pa += 1.6 * Math.sin(q * 1.1) + 15 * k; p.gy -= 1.5 * k; p.tip += 3 * k; p.hd += 6 * Math.sin(q * 0.7); p.hs -= 0.22 * g; p.flo += 0.16 * g; p.tw = q;
    if (c > 6 && c < 7.6) { p.tip -= 10 * Math.min(1, (c - 6) * 4, (7.6 - c) * 4); if (c > 6.2 && c < 7.4) p.ey = 2; } else if (q % 3.4 < 0.12) p.ey = 1;
  },
  // the clock for her hair and cloth, and where the blade is on the stage (for the effects)
  state(v, p, t) {
    // broken (View.breaks): nothing left in her legs, she hangs on the scythe
    const dz = v.u.down ? 0 : v.dazeT != null && t >= v.dazeT ? smooth(Math.min(1, (t - v.dazeT) / 0.3)) : v.rise ? 1 - smooth(Math.min(1, (t - v.rise.t0) / 0.35)) : 0;
    if (dz > 0) { const w = Math.sin(t * 2.2); p.drop += 8 * dz; p.lean += (5 + 2 * w) * dz; p.tip += (15 + 3 * Math.sin(t * 2.2 - 0.6)) * dz; p.gx += 2 * dz; p.pa += (7 + 2 * w) * dz; p.ff += 3 * dz; p.fb -= 3 * dz; p.hs = lerp(p.hs, 1, dz); p.flo *= 1 - dz; p.mn *= 1 - 0.8 * dz; if (dz > 0.5) p.ey = 1; }
    mrpStride(v, p, t); p.tw = t + (v.u.id || 0) * 1.7; p.nb = Fx.list.some(e => (e.type === 'mreGreat' || e.type === 'mreMoonBlade' || e.type === 'mreTorn') && e.v === v && t >= e.t0 + (e.type === 'mreTorn' ? 0.16 : 0) && t < e.t0 + e.life) ? 1 : 0; const la = View.F && View.F.act, ro = la && la.actor === v.u && Settings.motion !== 'reduced' ? mrpRollNow(la, View.dispTime(la, t)) : 0; p.roll = ro; p.piv = 22 + (p.air || 0) - (p.drop || 0);          // (head over heels, about her middle)
    const dir = View.dirOf(v.u), m = p.fl > 0.5 ? 1 : -1, Y = mrpScythe(p, castRig(MRP, p)), co = Math.cos(ro * D2R), si = Math.sin(ro * D2R), S = q => { const x = q.x * co - (q.y + p.piv) * si, y = q.x * si + (q.y + p.piv) * co - p.piv; return { x: v.x + dir * m * x, y: v.y + (v.lift || 0) + y }; };
    v.mrpB = { top: S(Y.top), mid: S(Y.B[8]), tip: S(Y.tip), grip: S(Y.at(0)) };
  },
  draw(p, st, o = {}) {
    const ch = castRamps(MRP), R = MRP.R, G = mrpRig(p), tw = p.tw || 0, hd = p.hd, a = Math.round(p.tip / 8) * 8 * D2R;
    const on = (x, y) => { const dx = x - 8, dy = y - 16; return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }; };
    prBegin(-120, -150 - 20 * Math.ceil(Math.max(0, (p.air || 0) - 20) / 20), 120, 3);          // (taller as she goes up, or her top is cut off)
            // (nothing of her shows under the floor: a blade driven into it is buried)
    if (p.bh > 0.05) mrpDrawScythe(p, G.Y, R, tw);
    // the far tail, the sheaf, the far arm
    const fa = on(5, 1.5), na = on(1.5, 4); mrpHair(mrpTail(fa, hd + 20, p.hs * 0.8, 12, 3.1, tw, 2.1), R.hairF, 3, false);
    mrpSheaf({ x: -3.5 + G.lean * 0.3, y: G.hipY - 4 }, R, p.lean);
    castArm(G.sL, G.elL, G.handL, R.clothF, R.skinF, 1.7); { prPart(); prCap(mrpMix(G.elL, G.handL, 0.72), mrpMix(G.elL, G.handL, 0.84), 1.6, 1.6, R.whiteF); }
    mrpLegs(G, R); mrpSkirt(G, p, R); castTorso(MRP, G, MRP.torso, ch);
    prPart(); prArtRot(MRP.heads[Math.round(p.ey)] || MRP.heads[0], ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    // the near tail, its bow, and two long ribbon ends
    for (const [d, ph] of [[-14, 0.2], [10, 1.6]]) { prPart(); prRibbon(mrpTail(na, hd + d, p.hs, 6, 2.6, tw, ph), 0.9, 0.7, R.red, { phase: ph }); }
    mrpHair(mrpTail(na, hd, p.hs, 13, 3.3, tw, 0.5), R.hair, 3.7, true); mrpBow(na, R, hd);
    if (p.bh <= 0.05) mrpDrawScythe(p, G.Y, R, tw);
    // the far hand shows over the shaft it holds; then the near arm
    if (p.lO > 0.5) { prPart(); prNoRim(); prEll(G.handL, 1.3, 1.3, R.skinF); }
    castArm(G.sR, G.elR, G.hand, R.cloth, R.skin, 1.85); { const c = mrpMix(G.elR, G.hand, 0.74); prPart(); prNoRim(); prCap(c, mrpMix(G.elR, G.hand, 0.78), 1.7, 1.7, R.white); } prPart(); prEll(mrpMix(G.elR, G.hand, 1.06), 1.5, 1.4, R.skin);
    sprKeep(st, true, o.tint, '#e8f4ff');
  },
};
if (typeof smoothArt === 'function') smoothArt(ART.reaper, { lag: { hd: 0.12, hs: 0.1, flo: 0.07 } });

// ---------------------------------------------------------------- her wheat
// The wheat round a fighter's feet, drawn into the open sprite at c (a floor point): step 1 seed, 2 sprout, 3 ripe.
// Kept under 16 px: Ash fights in a low crouch, his face about 20 px up. sway is its clock. Seeds glow moon-blue, so they read on any floor; ripe wheat is the only gold thing standing there.
// Keep it without outlines (sprKeep(st, false)): the stalks are one pixel wide.
function mrpWheat(c, step, R, sway = 0) {
  // [x, height, how far back it stands]: thick at the sides, thin in front of the legs
  const X = [[-17, 0.7, 1], [-14, 1, 0], [-12, 0.8, 2], [-8, 0.9, 3], [-3, 0.2, 0], [3, 0.1, 1], [8, 0.3, 3], [11, 0.75, 0], [14, 1, 2], [17, 0.8, 1]];
  X.forEach(([x, h, d], i) => {
    const b = { x: c.x + x, y: c.y + 1 - d }, side = x > 0 ? 1 : -1; prPart(); prNoRim();
    if (step === 1) { if (i % 2) return; prDot(mrpOff(b, -1, 0), R.soil.l); prDot(mrpOff(b, 1, 0), R.soil.l); prDot(b, R.blade.l); prDot(mrpOff(b, 0, -1), R.blade.h); if (i % 4 === 0) prDot(mrpOff(b, 0, -4 - (sway * 5 + i) % 4), R.blade.m); return; }
    const H = step === 2 ? 3 + 3 * h : 4 + 7 * h, s = (step === 2 ? 0.6 : 1.8) * Math.sin(sway * 2 + i * 0.8) + side * (step === 2 ? 0.5 : 2), m = mrpOff(b, s * 0.35, -H * 0.55), t = mrpOff(b, s, -H), C = step === 2 ? R.green : R.gold;
    prLine(b, m, C.d); prLine(m, t, C.m);
    if (step === 2) { prLine(m, mrpOff(m, -2, -2), C.l); prLine(mrpOff(m, 0, -1), mrpOff(m, 2, -3), C.l); prDot(t, R.green.h); return; }
    // a leaf hanging off the stalk; a fat ear bowing outward, its grains in pairs, whiskers at the end
    prLine(m, mrpOff(m, side * 2, -1), C.m); prDot(mrpOff(m, side * 3, 0), C.d);
    const e = mrpOff(t, side * 3, -4); prPart(); prNoRim(); prCap(t, e, 1.5, 1.2, { d: C.d, m: C.m, l: C.l, h: C.l, sep: C.d });
    for (let j = 0; j < 3; j++) { const k = mrpMix(t, e, j / 2); prDot(mrpOff(k, -side * 0.6, -0.6), C.h); prDot(mrpOff(k, side, 1), C.d); } prDot(mrpOff(e, side * 2, -1.5), C.l); prDot(mrpOff(e, side, -2.5), C.h);
  });
}
Object.assign(MRP.ramps, { green: ['#1c3820', '#3c7038', '#78b050', '#c4e888'], soil: ['#181018', '#2c2028', '#443440', '#5c4854'] });
