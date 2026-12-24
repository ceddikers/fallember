'use strict';
// THE BATH ATTENDANT's body (moves: bathhand-moves.js; effects: bathhand-fx.js; the staff's colours: porter.js). Huge and calm: a towel round her hair, a
// white wrap with a blue sash, arms like bolsters, wooden sandals, a folded towel on her shoulder, and a bucket on a rope with steam coming off it.
//
// Pose channels over cast.js's (x+ toward the party):
//   bu wa cl sq tl   the bucket: held, where its rope points (90 down), how long that is, how flat its circle, how far it's tipped over
//   br sv wb   the long brush, the shovel, and where it points     ld what's on the shovel (stones, 0..1)
//   tw wa cl cv   the towel in her hand: which way, how long, how it curls     hb her chest filled     ey her eyes open     jy lift

// (her white is a grey blue one: the harbour's glow burns a real white out)
const BTH_WHT = ['#444c68', '#8a94b0', '#bcc4d8', '#dce2ee'], BTH_WHTF = ['#2c3450', '#626c8c', '#8e98b6', '#b0b8d0'];
const BTHK = clbPerson({ cloth: BTH_WHT, clothF: BTH_WHTF, red: ['#8c3c3c', '#d87c6c', '#f0a08c', '#ffd0bc'], skin: ['#7c4438', '#c8866c', '#ecb898', '#ffe0c8'], dims: { hip: 30, sh: 25, thigh: 14.6, shin: 15.4, headUp: 44, arm: 16.8, step: 13, lift: 6, bob: 3 }, pal: Object.assign({ h: '#2c1814', H: '#50281c' }, TWN_PAL), ramps: Object.assign({ skinF: ['#4c2a28', '#8c5a4c', '#b4846c', '#d0a088'], rope: ['#3c2410', '#7c5828', '#b8904c', '#f0d08c'], bristle: ['#4c3a1c', '#8c7038', '#c8a85c', '#f4e0a0'], tin: ['#2c3444', '#5c6c84', '#9cb0c8', '#eef6ff'] }, TWN_R, { white: BTH_WHT, whiteF: BTH_WHTF }) });
BTHK.head = clbHead([
  '.....hHHhhsssSSS........',
  '.....hHhsSSSSSSSs.......',
  '.....hhsSShhSSShhS......',
  '.....hsSSSSSSSSSSS......',
  '....asaSSSSSSSSSSSs.....',
  '....aTasSkSSkSkSSkT.....',
  '....asasSSkkSSSkkSTs....',
  '.....aasSSSSSSSTTSTs....',
  '......asRQRSSSSaTTRs....',
  '......asRRRSSSSSSRR.....',
  '......aasSSSSSSSSS......',
  '.......aasSSSSSSs.......',
  '........aaasssss........',
  '........asssSSs.........',
  '.......asSSSSSSs........']);
const BTH_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 8, fb: -7, lean: 0, tip: 0, drop: 0, rHx: 15, rHy: -33, lHx: -12, lHy: -33, bu: 1, wa: 90, cl: 9, sq: 1, tl: 0, br: 0, sv: 0, wb: -40, ld: 0, tw: 0, cv: 0, hb: 0, ey: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, jy: 0, roll: 0, piv: 40, tm: 0, lf: 0, hid: 0, op: 0, bh: 0 });
const BTH_POSES = (function () {
  const b = (o, from = BTH_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle; P.homeW = b({ go: 1, lean: 3, rHx: 13, rHy: -34 });
  // ---- Mind the Bucket
  P.bkLift = b({ drop: 4, lean: 5, tip: 10, rHx: 17, rHy: -36, wa: 80, cl: 14, lHx: -16, lHy: -44 }); P.bkUp = b({ drop: 0, lean: -4, tip: -6, rHx: 5, rHy: -88, wa: -110, cl: 24, sq: 0.36, lHx: -20, lHy: -50 }); P.bkRound = b({ wa: -110 + 1080, rHx: 4, rHy: -90, lean: 1 }, P.bkUp);
  P.bkBack = b({ ff: 7, fb: -14, drop: 8, lean: -14, tip: -10, rHx: -16, rHy: -78, wa: 932, cl: 25, sq: 1, lHx: 24, lHy: -56 }); P.bkBackB = b({ lean: -18, drop: 11, rHx: -19, rHy: -76, wa: 922 }, P.bkBack); P.bkOver = b({ ff: 18, fb: -17, drop: 12, lean: 21, tip: 12, rHx: 32, rHy: -48, wa: 1118, cl: 28, lHx: -18, lHy: -54 }); P.bkOverF = b({ drop: 16, lean: 25, tip: 20, rHx: 27, rHy: -28, wa: 1160, cl: 22 }, P.bkOver);
  P.bkTip = b({ ff: 14, fb: -12, drop: 0, lean: 8, tip: -10, rHx: 32, rHy: -84, wa: 1066, cl: 24, tl: 40, lHx: -10, lHy: -50 }); P.bkPour = b({ drop: 3, lean: 14, tip: 4, rHx: 34, rHy: -76, wa: 1080, cl: 25, tl: 132 }, P.bkTip);
  // ---- Behind the Ears: both hands on the brush
  const SC = { bu: 0, br: 1, lf: 1 }; P.scTake = b({ ...SC, lean: -3, tip: -6, rHx: 6, rHy: -48, lHx: 17, lHy: -56, wb: -60 }); P.scDip = b({ ...SC, drop: 4, lean: 6, tip: 12, rHx: 8, rHy: -42, lHx: 21, lHy: -34, wb: 34 });
  P.scOutA = b({ ...SC, drop: 6, lean: -10, tip: -2, ff: 12, fb: -11, rHx: -10, rHy: -40, lHx: 9, lHy: -39, wb: -2 }); P.scOut = b({ ...SC, drop: 11, lean: 19, tip: 8, ff: 18, fb: -17, rHx: 14, rHy: -36, lHx: 31, lHy: -35, wb: 0 });
  P.scInA = b({ ...SC, drop: 9, lean: 14, tip: 6, ff: 17, fb: -15, rHx: 14, rHy: -42, lHx: 30, lHy: -46, wb: -9 }); P.scIn = b({ ...SC, drop: 9, lean: -15, tip: -6, ff: 17, fb: -10, rHx: -4, rHy: -36, lHx: 13, lHy: -39, wb: -8 });
  P.scBigA = b({ ...SC, drop: 2, lean: -14, tip: -12, ff: 13, fb: -13, rHx: -14, rHy: -76, lHx: 1, lHy: -86, wb: -42 }); P.scBig = b({ ...SC, drop: 14, lean: 24, tip: 16, ff: 20, fb: -18, rHx: 15, rHy: -44, lHx: 31, lHy: -36, wb: 26 }); P.scBigF = b({ drop: 17, lean: 27, rHy: -38, lHy: -26, wb: 38 }, P.scBig);
  // ---- Hot Stones: both hands on the shovel
  const SV = { bu: 0, sv: 1, lf: 1 }; P.svTake = b({ ...SV, lean: 2, tip: 6, rHx: 5, rHy: -46, lHx: 17, lHy: -40, wb: 30 }); P.svDig = b({ ...SV, drop: 9, lean: 15, tip: 22, ff: 14, fb: -13, rHx: -3, rHy: -58, lHx: 15, lHy: -52, wb: 20, ld: 1 });
  P.svBack = b({ ...SV, drop: 9, lean: -13, tip: -4, ff: 14, fb: -14, rHx: 14, rHy: -46, lHx: -3, lHy: -36, wb: 152, ld: 1 }); P.svFling = b({ ...SV, drop: 7, lean: 16, tip: -4, ff: 19, fb: -16, rHx: 7, rHy: -46, lHx: 27, lHy: -57, wb: -30 }); P.svFlingF = b({ ...SV, drop: 4, lean: 6, tip: -12, ff: 18, fb: -14, rHx: 6, rHy: -58, lHx: 20, lHy: -76, wb: -56 }, P.svFling);
  // ---- Cold Plunge
  const PL = { bu: 0, lf: 1 }; P.plWalk = b({ ...PL, go: 1, lean: 6, tip: 8, rHx: 15, rHy: -34, lHx: 18, lHy: -40 }); P.plReach = b({ ...PL, drop: 13, lean: 20, tip: 20, ff: 15, fb: -12, rHx: 29, rHy: -26, lHx: 32, lHy: -34, op: 1 }); P.plTake = b({ drop: 15, lean: 21, rHx: 27, rHy: -30, lHx: 30, lHy: -36, op: 0 }, P.plReach);
  P.plLift = b({ ...PL, drop: 2, lean: -6, tip: -10, ff: 9, fb: -10, rHx: 24, rHy: -70, lHx: 28, lHy: -76 }); P.plHold = b({ ...PL, drop: 0, lean: 3, tip: 2, ff: 12, fb: -9, rHx: 29, rHy: -76, lHx: 32, lHy: -80 }); P.plHoldB = b({ lean: 1, rHy: -80, lHy: -84, drop: -1 }, P.plHold); P.plDrop = b({ ...PL, drop: 12, lean: 17, tip: 20, ff: 16, fb: -14, rHx: 32, rHy: -40, lHx: 34, lHy: -44, op: 1 }); P.plDropF = b({ drop: 14, lean: 20, rHy: -30, lHy: -33 }, P.plDrop); P.plDust = b({ ...PL, lean: -5, tip: -6, rHx: 13, rHy: -50, lHx: 16, lHy: -52, op: 1 });
  // ---- Towel Whip
  const TW = { bu: 0, tw: 1 }; P.twTake = b({ ...TW, lean: 2, tip: 12, rHx: 12, rHy: -52, lHx: 16, lHy: -50, lf: 1, wa: 60, cl: 34, cv: 40 }); P.twWind = b({ ...TW, drop: 3, lean: -3, tip: 6, ff: 10, fb: -10, rHx: 18, rHy: -44, wa: 10, cl: 24, cv: 80, lHx: -14, lHy: -50 }); P.twWindB = b({ wa: 10 + 720, cv: 120, drop: 5 }, P.twWind);
  P.twBack = b({ ...TW, drop: 9, lean: -17, tip: -8, ff: 11, fb: -17, rHx: -20, rHy: -62, wa: 730 + 176, cl: 48, cv: 60, lHx: 24, lHy: -54 }); P.twBackB = b({ drop: 12, lean: -20, rHx: -22, rHy: -60, wa: 730 + 170, cv: 80 }, P.twBack); P.twSnap = b({ ...TW, drop: 10, lean: 20, tip: 8, ff: 21, fb: -18, rHx: 34, rHy: -48, wa: 730 + 352, cl: 84, cv: 0, lHx: -20, lHy: -50 }); P.twSnapF = b({ rHx: 26, rHy: -36, wa: 730 + 386, cl: 56, cv: 60, lean: 15 }, P.twSnap);
  P.twSpin = b({ ...TW, fl: 1, drop: 7, lean: -8, tip: -4, ff: 9, fb: -13, rHx: -18, rHy: -50, wa: 730 + 510, cl: 46, cv: -70, lHx: 21, lHy: -60 }); P.twSpinB = b({ drop: 12, lean: -20, rHx: -22, rHy: -36, wa: 730 + 524 }, P.twSpin); P.twSnap2 = b({ ...TW, drop: 6, lean: 22, tip: -2, ff: 24, fb: -20, rHx: 35, rHy: -56, wa: 730 + 716, cl: 92, cv: 0, lHx: -24, lHy: -44 }); P.twSnap2F = b({ rHx: 24, rHy: -76, wa: 730 + 664, cl: 60, cv: -80, lean: 6, drop: 3 }, P.twSnap2);
  // ---- Breathe In
  P.brSet = b({ bu: 0, drop: 5, lean: 5, tip: 14, ff: 12, fb: -12, rHx: 16, rHy: -30, lHx: 10, lHy: -30, lf: 1 }); P.brIn = b({ bu: 0, drop: -2, lean: -14, tip: -22, ff: 13, fb: -13, rHx: -17, rHy: -52, lHx: -20, lHy: -56, hb: 1 }); P.brInB = b({ hb: 1.25, lean: -18, tip: -26, drop: -3 }, P.brIn);
  P.brOut = b({ bu: 0, drop: 11, lean: 23, tip: 6, ff: 20, fb: -18, rHx: -14, rHy: -36, lHx: 31, lHy: -68, lf: 1, op: 1, hb: 0.4 }); P.brOutB = b({ drop: 13, lean: 26, tip: 10, hb: -0.35 }, P.brOut); P.brPant = b({ bu: 0, drop: 9, lean: 14, tip: 20, ff: 12, fb: -11, rHx: 14, rHy: -24, lHx: 17, lHy: -24, lf: 1 });
  // ---- Rinse: the bucket in both hands
  const RN = { lf: 1, cl: 5 }; P.rnDip = b({ ...RN, drop: 12, lean: 18, tip: 18, rHx: 20, rHy: -20, lHx: 26, lHy: -24, wa: 80 }); P.rnUp = b({ ...RN, drop: 1, lean: -2, tip: -2, rHx: 14, rHy: -48, lHx: 21, lHy: -46, wa: 86 }); P.rnBack = b({ ...RN, drop: 9, lean: -17, tip: -4, ff: 11, fb: -16, rHx: -18, rHy: -42, lHx: -9, lHy: -46, wa: 128 }); P.rnBackB = b({ drop: 12, lean: -21, rHx: -21, rHy: -38, lHx: -13, lHy: -43 }, P.rnBack);
  P.rnFling = b({ ...RN, drop: 7, lean: 21, tip: 2, ff: 22, fb: -18, rHx: 30, rHy: -50, lHx: 33, lHy: -58, wa: -16, tl: 6 }); P.rnFlingF = b({ rHx: 24, rHy: -72, lHx: 27, lHy: -80, wa: -52, lean: 10, drop: 3 }, P.rnFling); P.rnShake = b({ ...RN, lean: 5, tip: 14, rHx: 20, rHy: -46, lHx: 26, lHy: -50, wa: 60, tl: 100 });
  // ---- THE BIG BATH
  const BG = { bu: 0, lf: 1 }; P.stU = b({ ...BG, lf: 0, drop: 5, lean: -11, tip: -8, ff: 23, ffy: 25, fb: -8, rHx: 21, rHy: -42, lHx: -15, lHy: -34 }); P.stV = b({ ...BG, lf: 0, drop: 5, lean: 14, tip: 8, ff: 9, fb: -23, fby: 25, rHx: 19, rHy: -34, lHx: -22, lHy: -42 }); P.stD = b({ ...BG, lf: 0, drop: 17, lean: 5, tip: 12, ff: 21, fb: -18, rHx: 22, rHy: -23, lHx: -18, lHy: -23 }); P.bgReach = b({ ...BG, drop: -3, lean: -2, tip: -22, rHx: 7, rHy: -94, lHx: 11, lHy: -99, op: 1 }); P.bgGrab = b({ op: 0, drop: -4 }, P.bgReach); P.bgPull = b({ ...BG, drop: 17, lean: -7, tip: -10, ff: 13, fb: -11, rHx: 5, rHy: -62, lHx: 9, lHy: -70 }); P.bgTurn = b({ ...BG, lean: 6, tip: 0, rHx: 14, rHy: -50, lHx: 20, lHy: -62 });
  P.bgHeaveA = b({ ...BG, drop: -4, lean: 7, tip: -20, ff: 13, fb: -9, rHx: 17, rHy: -94, lHx: 21, lHy: -100, fby: 3 }); P.bgHeaveB = b({ drop: -5, rHy: -96, lHy: -102 }, P.bgHeaveA); P.bgHeave = b({ ...BG, drop: 19, lean: -13, tip: -8, ff: 19, fb: -15, rHx: 12, rHy: -50, lHx: 15, lHy: -58 }); P.bgHeaveF = b({ drop: 21, lean: -17, rHy: -42, lHy: -50 }, P.bgHeave);
  P.bgPlugA = b({ ...BG, drop: 13, lean: 21, tip: 14, ff: 17, fb: -13, rHx: 28, rHy: -26, lHx: 32, lHy: -30 }); P.bgPlug = b({ ...BG, drop: 12, lean: -22, tip: -16, ff: 21, fb: -13, rHx: -16, rHy: -52, lHx: -8, lHy: -58 }); P.bgWatch = b({ ...BG, lean: -5, tip: -4, rHx: 14, rHy: -34, lHx: -15, lHy: -34, lf: 0 }); P.bgWheelA = b({ ...BG, drop: 4, lean: 6, tip: -4, ff: 14, fb: -13, rHx: 25, rHy: -72, lHx: 27, lHy: -34 }); P.bgWheelB = b({ ...BG, drop: 9, lean: 10, tip: 6, ff: 14, fb: -13, rHx: 27, rHy: -34, lHx: 25, lHy: -72 });
  P.guard = b({ bu: 1, drop: 5, lean: -4, ff: 11, fb: -11, rHx: 20, rHy: -44, wa: 90, cl: 6, lHx: 23, lHy: -48, lf: 1 }); P.daze = b({ drop: 9, lean: 11, tip: 26, rHx: 14, rHy: -24, wa: 90, cl: 7, lHx: 7, lHy: -24 });
  P.arOff = b({ hid: 1 }); P.arWalk = b({ go: 1, lean: 3 }); P.flHit = b({ bu: 0, drop: 3, lean: -14, tip: -22, rHx: -10, rHy: -60, lHx: -18, lHy: -66, op: 1 }); P.flSway = b({ bu: 0, drop: 5, lean: 9, tip: 22, rHx: 14, rHy: -30, lHx: 18, lHy: -58, lf: 1 }); P.flSit = b({ bu: 0, drop: 23, lean: -9, tip: 4, ff: 25, fb: 13, rHx: -18, rHy: -30, lHx: 22, lHy: -36, lf: 1 }); P.flSitB = b({ drop: 24, lean: -13, tip: -14, rHx: -21, rHy: -34, lHx: -14, lHy: -36, lf: 0, ey: 0 }, P.flSit); P.flSitH = b({ bh: 1, tip: -4, lHx: 18, lHy: -34, drop: 25 }, P.flSitB);
  return P;
})();

// a wooden bucket: hung at c, its mouth turned by ang (0 upright), hot: what's in it steams
function bthBucketAt(c, ang, R, full = 1) { const u = castAt(c, ang); prPart(); prPoly([u(-8, 0), u(8, 0), u(6.4, 14), u(-6.4, 14)], R.wood, 0.92); for (const x of [-4.4, -0.8, 3]) prLine(u(x, 2), u(x * 0.82, 13), R.wood.d, true); for (const [y, w] of [[3.4, 7.8], [10.6, 6.9]]) { prPart(); prCap(u(-w, y), u(w, y), 0.9, 0.9, R.brass); } prPart(); prCap(u(-8.4, 0), u(8.4, 0), 1.3, 1.3, R.wood); if (full) { prPart(); prEll(u(0, 0), 6.6, 1.2, R.tin); prLine(u(-4, -0.4), u(2, -0.4), R.tin.h, true); } }
const bthTowelLine = (p, H) => { const n = 11, L = [{ x: H.x, y: H.y }]; for (let i = 1; i <= n; i++) { const a = (p.wa + p.cv * Math.pow(i / n, 1.4) + (p.tws || 0) * Math.sin(i * 1.1)) * D2R, q = L[i - 1]; L.push({ x: q.x + Math.cos(a) * p.cl / n, y: q.y + Math.sin(a) * p.cl / n }); } return L; };
const bthRig = p => { const G = clbRig(BTHK, p), a = p.wa * D2R; G.end = p.tw > 0.5 ? bthTowelLine(p, G.hand)[11] : { x: G.hand.x + Math.cos(a) * p.cl, y: G.hand.y + Math.sin(a) * p.cl * p.sq }; const u = castAt(G.hand, p.wb); G.tip = u(p.sv > 0.5 ? 47 : 45); G.tipN = u(p.sv > 0.5 ? 36 : 38, -9); G.far = p.tw > 0.5 ? bthTowelLine(p, G.hand)[7] : p.br + p.sv > 0.5 ? G.tipN : { x: G.hand.x + Math.cos(a) * (p.cl + 15), y: G.hand.y + Math.sin(a) * (p.cl + 15) * p.sq }; if (p.br + p.sv > 0.5) G.end = G.tip; return G; };
const bthPaint = p => {
  const ch = castRamps(BTHK), R = BTHK.R, G = bthRig(p), H = G.hand, lx = G.lean, hy = G.hipY, sy = -30 - 25 + G.drop - (G.air || 0), W = clamp(p.hb, -0.5, 1.4), X = (k, x) => x + lx * k, over = p.bu > 0.5 && p.sq < 0.9 && Math.sin(p.wa * D2R) < 0, back = p.bu > 0.5 && (H.x < -2 || over) || p.tw > 0.5 && H.x < 0; prBegin(-110, -146, 128, 46);
  const arm = (s, e, h, A, C, r) => { prPart(); prCap(s, e, 5 * r, 4.7 * r, A); prPart(); prEll(clbMix(s, e, 0.55), 4.9 * r, 4.4 * r, A); prPart(); prCap(e, clbMix(e, h, 0.5), 4.5 * r, 4.2 * r, A); prPart(); prCap(clbMix(e, h, 0.4), h, 4.2 * r, 2.8 * r, A); prPart(); prCap(clbOff(s, 0, -0.5), clbMix(s, e, 0.5), 6 * r, 5.6 * r, C); prLine(clbOff(clbMix(s, e, 0.5), -5, 1.5), clbOff(clbMix(s, e, 0.5), 5, 1), TWNK.blue.l, true); };
  const hand = (h, e, A, r) => wndHand(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R, A, 1.18 * r, p.op > 0.5 ? [[-30, 6], [-10, 7], [12, 6.6], [62, 5]] : WND_GRIP);
  const gear = () => {
    if (p.bu > 0.5) { const C = G.end, d = Math.hypot(C.x - H.x, C.y - H.y); if (d > 4) clbRope(clbHang(H, C, clamp((14 - d) * 0.2, 0, 3), 6), 1, R); const rope = Math.atan2(C.y - H.y, C.x - H.x) / D2R - 90, an = (p.sq < 0.9 ? rope * 0.5 : rope) + p.tl; const u = castAt(C, an); for (const s of [-1, 1]) { prPart(); prCap(C, u(s * 7.6, 7), 0.8, 0.8, R.iron); } bthBucketAt(u(0, 7), an, R, p.tl < 60 ? 1 : 0); }
    if (p.tw > 0.5) { const L = bthTowelLine(p, H), n = L.length; prPart(); prChain(L, L.map((q, i) => (i < 2 ? 2.2 : i > n - 3 ? 3.4 : 2.7)), R.white); for (let i = 1; i < n; i++) { const a = L[i - 1], q = L[i], d = Math.hypot(q.x - a.x, q.y - a.y) || 1, nx = -(q.y - a.y) / d * 2.6, ny = (q.x - a.x) / d * 2.6; for (const k of [0.2, 0.7]) { const m = clbMix(a, q, k); prLine(clbOff(m, nx, ny), clbOff(clbMix(a, q, k + 0.3), -nx, -ny), R.white.d, true); } } prLine(clbOff(L[n - 2], 0, -3), clbOff(L[n - 2], 0, 3), R.blue.l, true); prLine(clbOff(L[n - 1], 0, -3), clbOff(L[n - 1], 0, 3), R.blue.l, true); }
    if (p.br > 0.5) { const u = clbStick(H, p.wb, -12, 40, 1.5, R.wood); prPart(); prPoly([u(32, -2.4), u(48, -2.4), u(48, 2), u(32, 2)], R.wood, 0.9); prPart(); prPoly([u(32.6, 2), u(47.4, 2), u(48.6, 8), u(31.4, 8)], R.bristle, 0.6); for (let i = 0; i < 7; i++) prLine(u(33.4 + i * 2.2, 2.6), u(32.8 + i * 2.5, 7.6), i % 2 ? R.bristle.h : R.bristle.d, true); }
    if (p.sv > 0.5) { const u = clbStick(H, p.wb, -12, 36, 1.5, R.wood); prPart(); prPoly([u(35, -6), u(50, -6.6), u(53, 0), u(50, 6.6), u(35, 6)], R.iron, 0.75); prLine(u(36, -5), u(49, -5.6), R.iron.h, true); if (p.ld > 0.5) for (const [x, y, r] of [[40, -3, 3.4], [46, -2, 3.8], [43, -6, 3]]) { prPart(); prEll(u(x, y), r, r * 0.86, BTH_COAL); prNoRim(); } }
  };
  // the towel that hangs down her back off the one round her hair; the far arm
  const nk = { x: G.headX + 8, y: G.headY + 16 }, T = castAt(nk, Math.round(p.tip / 8) * 8);
  if (back) gear(); if (!(p.lf > 0.5)) { arm(clbOff(G.sL, 5, 1), G.elL, G.handL, R.skinF, R.whiteF, 0.92); hand(G.handL, G.elL, R.skinF, 0.92); }
  for (const [L, S, f] of [[G.back, R.skinF, 0.93], [G.front, R.skin, 1]]) { prPart(); prCap(L.H, L.K, 6.4 * f, 5 * f, S); prPart(); prCap(L.K, clbMix(L.K, L.F, 0.45), 4.9 * f, 5 * f, S); prPart(); prCap(clbMix(L.K, L.F, 0.4), L.F, 4.7 * f, 2.8 * f, S); const F = clbOff(L.F, 0, -1.4); prPart(); prCap(clbOff(F, -2, -0.4), clbOff(F, 5, 0.4), 2.2, 1.9, S); prPart(); prPoly([clbOff(F, -5.5, 1.6), clbOff(F, 8.5, 1.6), clbOff(F, 8.5, 3.6), clbOff(F, -5.5, 3.6)], R.wood, 0.95); for (const x of [-3, 4]) { prPart(); prPoly([clbOff(F, x, 3), clbOff(F, x + 2.6, 3), clbOff(F, x + 2.6, 6), clbOff(F, x, 6)], R.wood, 0.9); } prLine(clbOff(F, 0, -2), clbOff(F, 4, 1), TWNK.blue.l, true); }
  // her wrap: a wide skirt to the calf that follows her knees and swings, late
  { const a = Math.min(G.back.K.x, G.front.K.x, G.back.F.x + 2), c = Math.max(G.back.K.x, G.front.K.x, G.front.F.x - 3), y = Math.min(-8, hy + 23 - Math.abs(p.sw) * 0.3), s = -p.sw * 0.9, w = { x: X(0.2, 0), y: hy - 6 }; wndAt(w); wndCloth([[w.x - 14, w.y], [w.x + 14.5, w.y], [Math.max(w.x + 17, c + 6), hy + 9], [c + 10 + s, y - 1], [(a + c) / 2 + 5 + s, y + 2], [(a + c) / 2 - 3 + s, y], [a - 9 + s, y + 1.5], [Math.min(w.x - 16.5, a - 5), hy + 8]], R.white, 1.62, 5, { len: 13, wid: 1.2 }); prLine({ x: w.x + 5, y: w.y + 4 }, { x: c + 5 + s, y: y - 1 }, R.white.d); prLine({ x: w.x + 6, y: w.y + 4 }, { x: c + 6 + s, y: y - 1 }, R.blue.l, true); prLine({ x: a - 8 + s, y: y + 1 }, { x: c + 9 + s, y: y - 1.6 }, R.blue.l, true); }
  // the great front of her, full of breath or not
  const c = 1 + 0.17 * W, L = (x, y, k) => ({ x: X(k, x * (y < -4 && y > -23 ? c : 1)), y: y + hy }), sh = sy - hy; prPart(); prPoly([L(-13, 1, 0.1), L(-15.4, -9, 0.3), L(-14.4, -18, 0.6), L(-11, sh - 1 - W, 0.8), L(-4, sh - 5 - W, 0.9), L(5, sh - 5 - W, 0.9), L(11.5, sh - W, 0.8), L(16, -17 - W * 2, 0.6), L(16.4, -8, 0.3), L(14, 1, 0.1)], R.white, 0.98); wndStrokes(R.white, 1.2, { len: 11, wid: 1.2, seed: 9 });
  prPart(); prPoly([L(-4, sh - 5 - W, 0.9), L(6, sh - 5 - W, 0.9), L(4.6, sh + 5, 0.75)], R.skin, 0.9); for (const d of [0, 1]) { prLine(L(-5 - d, sh - 4 - W, 0.9), L(5.4 - d, sh + 7, 0.72), d ? R.blue.l : R.blue.h, true); prLine(L(7 + d, sh - 4 - W, 0.9), L(-5, -9 + d, 0.3), d ? R.blue.l : R.blue.h, true); }
  prPart(); prPoly([L(-14.4, -6.4, 0.24), L(15.4, -6.4, 0.24), L(15, 0, 0.1), L(-14, 0, 0.1)], R.blue, 0.85); prLine(L(-13, -5.6, 0.24), L(14, -5.6, 0.24), R.blue.h, true); prPart(); prEll(L(7, -3.2, 0.2), 2.6, 2.6, R.brass); prDot(L(6, -4.2, 0.2), R.brass.h);
  if (p.tw < 0.5) { const s = L(-4, sh - 6 - W, 0.9); wndAt(s); wndCloth([[s.x - 5, s.y + 1], [s.x + 3, s.y - 2], [s.x + 7, s.y + 3], [s.x + 8 - p.sw * 0.5, s.y + 21], [s.x - 1 - p.sw * 0.5, s.y + 22]], R.cream, 1.6, 4, { len: 9 }); prLine({ x: s.x - 0.6 - p.sw * 0.5, y: s.y + 18 }, { x: s.x + 7.6 - p.sw * 0.5, y: s.y + 17 }, R.blue.l, true); prLine({ x: s.x - 0.8 - p.sw * 0.5, y: s.y + 20 }, { x: s.x + 7.8 - p.sw * 0.5, y: s.y + 19 }, R.red.l, true); }
  // her head, and the towel wound round it with its end tucked
  prPart(); prArtRot(BTHK.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, nk.x, nk.y);
  { const e = T(-8, -15), w = p.sw * 0.7; wndAt(e); wndCloth([[e.x - 2.5, e.y - 3], [e.x + 3, e.y - 1], [e.x + 0.6 - w, e.y + 11], [e.x - 3 - w * 1.4, e.y + 21], [e.x - 8 - w * 1.4, e.y + 19], [e.x - 6 - w, e.y + 9]], R.white, 1.8, 7, { len: 8 }); prLine({ x: e.x - 7 - w * 1.4, y: e.y + 16 }, { x: e.x - 2 - w * 1.3, y: e.y + 18 }, R.blue.l, true); }
  prPart(); prPoly([T(-9.6, -13), T(-11, -18), T(-8, -23), T(-1, -25), T(6, -23.4), T(9.4, -19), T(8.4, -14.4), T(2, -16), T(-4, -15.6)], R.white, 0.98); prPart(); prPoly([T(-10, -14), T(-3, -22), T(6, -24.6), T(10, -20), T(9, -16.6), T(1, -17)], R.white, 0.95); prPart(); prEll(T(3.6, -21), 4.6, 3.6, R.white); for (const [q, z] of [[[-8, -16], [0, -22]], [[-4, -16], [5, -18]], [[1, -20], [6, -22.6]], [[2, -18.6], [7, -20]]]) prLine(T(...q), T(...z), R.white.d, true); prLine(T(-7, -21.6), T(-1, -24), R.white.h, true); prLine(T(-9.6, -13.6), T(8.4, -15.4), R.blue.l, true); prLine(T(-9.6, -12.8), T(8.2, -14.6), R.blue.d, true);
  if (p.bh > 0.5) { const an = 172 + p.tip; bthBucketAt(T(1, -15), an, R, 0); const u = castAt(T(1, -15), an); for (const s of [-1, 1]) { prPart(); prCap(u(s * 7.6, 0), u(s * 5, -8), 0.8, 0.8, R.iron); } }
  if (p.lf > 0.5) { arm(clbOff(G.sL, 5, 1), G.elL, G.handL, R.skinF, R.whiteF, 0.94); hand(G.handL, G.elL, R.skinF, 0.94); }
  if (!back) gear(); arm(clbOff(G.sR, -5, 1), G.elR, H, R.skin, R.white, 1); hand(H, G.elR, R.skin, 1);
};
const BTH_COAL = clbRamp(['#5c1008', '#d84010', '#ff9c30', '#fff0a8']);
twnArt('bathhand', BTH_POSES, bthPaint, {
  hitY: 40, art: { tall: 90, wide: 58, stride: 26, hitY: 40, hitX: 5, front: 16, mass: 1.7, camTall: 96, face: { x: 6, y: -66, size: 44 }, shoulder: () => ({ x: 0, y: -56 }) },
  // She breathes slowly, with all of her; rocks from foot to foot; and now and then dips a finger in, and thinks about it
  live(p, q, still) {
    const s = Math.sin(q * 1.15); p.hb += 0.3 * s; p.lean += 1.6 * Math.sin(q * 0.58); p.drop += 0.7 + 0.7 * s; p.rHy -= 1.2 * s; p.wa += 6 * Math.sin(q * 1.5); p.tip += 3 * Math.sin(q * 0.58 - 0.5); p.lHy -= 0.8 * s;
    const T = q % 9, g = castBump(T, 3, 5.4, 0.4, 0.4) * still; if (g > 0) { p.rHx += 5 * g; p.rHy -= 19 * g; p.tip += 12 * g; p.lean += 2 * g; if (T > 3.5 && T < 5.1) { p.lf = 1; p.lHx = lerp(p.lHx, 23, g); p.lHy = lerp(p.lHy, -56 + 10 * Math.sin(clamp((T - 3.6) / 0.7, 0, 1) * Math.PI), g); } if (T > 4.5) p.tip -= 18 * g * clamp((T - 4.5) * 4, 0, 1); }
  },
  state(v, p, t, a, w) {
    p.sw = clamp(p.sw + 1.4 * Math.sin(t * 1.15), -10, 10); const go = twnSteps(v, 26, v.twS != null && a ? 'bthClog' : null); if (p.go > 0.5) p.gait = go; const G = bthRig(p); v.bthEnd = w(G.end); v.bthHand = w(G.hand); v.bthHandL = w(G.handL); v.bthP = p; v.bthMouth = w({ x: G.headX + 17, y: G.headY + 10 });
    const u = castAt(G.end, p.bu > 0.5 ? p.wa - 90 + p.tl : 0); v.bthLip = w(u(0, 6)); if (a && !p.hid && (p.bu > 0.5 && p.cl > 15 || p.br + p.sv > 0.5 || p.tw > 0.5)) clbTrail(v, t, w(G.end), w(G.far)); else if (v.clbTr) v.clbTr.length = 0;
  },
});
NUM_STYLE.bathhand = { slant: 0, line: '#1c3040', drop: '#3c6478', fill: ['#ffffff', '#ecf6ff', '#b4d8ec', '#6ca4c4', '#2c5870'] };
