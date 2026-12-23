'use strict';
// THE PILOT's body (moves: pilot-moves.js; effects: pilot-fx.js; the light from below: a4-kit.js). Sun-bleached hair, a sunburnt nose, a straw hat down her
// back, a red neckerchief, trousers rolled to the knee, bare feet, and a sounding pole twice her height with a lantern on the end.
//
// Pose channels over cast.js's (x+ toward the party):
//   pa pu   the pole: where its lantern end points from her near hand (0 at the party, -90 up), and how far that end is from the hand
//   two     where her far hand has hold of it (from the near one: + toward the lantern, - toward the heel; 0: it doesn't)
//   dg      its heel is down in the sand: nothing of it is drawn below the floor        np  she hasn't got it (it stands or lies on the stage: pilot-fx.js)
//   lf      how far the lantern is flung out along the pole (0 it hangs)                sl  the little lantern in her far hand
//   hd      her hat: 0 down her back, 1 on her head, 2 over her eyes                    out the lantern's light is out

const PLTK = clbPerson({ cloth: ['#7c6858', '#c4ac88', '#f0e0bc', '#fffaea'], clothF: ['#54463e', '#8c7862', '#b8a480', '#dccca8'], red: ['#4c0c10', '#9c2020', '#e04034', '#ff9c74'], skin: ['#6c2c1c', '#b8683c', '#e8a068', '#ffd49c'],
  dims: { hip: 35, sh: 18.6, thigh: 17.2, shin: 17.8, headUp: 37.8, arm: 15.6, step: 19, lift: 9, bob: 2.4 },
  pal: { h: '#54290f', H: '#94531c', J: '#d08c34', N: '#ffd478', u: '#e0705c', e: '#1c2c3c', w: '#fff8ec', n: '#101c34', o: '#1e3560', O: '#345890', M: '#6c9cd0', k: '#3c200e', K: '#8c5a28', b: '#e8b048' },
  ramps: { navy: ['#0c1628', '#1c3058', '#345890', '#74a4d8'], navyF: ['#080f1c', '#12203c', '#203c64', '#406894'], cuff: ['#1c3058', '#4870a8', '#8cb8e0', '#d4ecfc'], skinF: ['#481c14', '#844628', '#b07448', '#d8a070'], straw: ['#5c3c10', '#b0802c', '#ecc058', '#fff0a8'], strawF: ['#382408', '#74501c', '#a88038', '#d8b468'], pole: ['#4c3420', '#9c7448', '#dcb87c', '#fff0c4'], paint: ['#4c0c10', '#a02020', '#e4483c', '#ff9c7c'], chalk: ['#706c74', '#b4b0ac', '#eceae0', '#ffffff'],
    brass: ['#4e3008', '#a86c18', '#ecb03c', '#fff2b0'], iron: ['#0b0c12', '#30333f', '#5c6274', '#b4bccc'], rope: ['#4c3014', '#94682c', '#d0a050', '#ffe8a8'], glass: ['#e07818', '#ffb83c', '#ffe88c', '#ffffff'], dark: ['#1c2028', '#343c48', '#505c6c', '#8494a4'] } });
PLTK.head = clbHead([
  '........hhh.hhh.........',
  '.....h.hHHJhHJJhh.......',
  '....hHhHJNNJJNNJHhh.....',
  '...hHJJHNNJJJJJNJHHh....',
  '..hHJNJJJJHHJJHHJJHHh...',
  '..hHJJJJHHhhHJhhhHJHh...',
  '.hHHJJHHhasShhSSshHhh...',
  '..hHJHHhaSSSSSSSSSshh...',
  '.hHJJHhaaSHHHSSSHHs.....',
  '.hHJHHssaSSSSSSSSSSs....',
  '..hHJhsSaSSweSSSweS.....',
  '..hHHhaSaSSeeSSSeeS.....',
  '...hHhhaaSuuSSTTuuS.....',
  '...hhh.aasSuSSTSuSs.....',
  '....h...aasSSSSSSs......',
  '.........aasSSSSs.......',
  '..........aaasss........',
  '.........qrRRRRq........',
  '........qrRQQRRrq.......']);
PLTK.torso = ['......aSSs.....', '...qrRRQRRrq...', '..sDqrRRRRqDDs.', '.aSDdqrRRqdDDS.', '.aSdDDqrqDDDdS.', '..acDDDrDDDDcs.', '...cdDDDDDDdc..', '...cdDDDDDDdc..', '...ccDDDDDdcc..', '....cdDDDDdc...', '....cdDDDdc....', '....cCdDDdc....', '....cdDDDDc....', '...kKKKbKKKk...', '...nkkkbkkkn...', '...noOOOOOOn...', '..noOOMOOOOon..', '..noOMOOOOOOn..', '..noOMOnoOOOon.', '..noOOon.nOOon.', '..nooon...nooon'];

const PLT_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -5, lean: 0, tip: 0, drop: 0, rHx: 16, rHy: -49, lHx: -8, lHy: -36, pa: -87, pu: 59, two: 0, dg: 0, np: 0, lf: 0, sl: 0, hd: 0, out: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, roll: 0, piv: 40, tm: 0, lf2: 0 });
const PLT_POSES = (function () {
  const b = (o, from = PLT_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.run = b({ go: 1, lean: 11, tip: 2, drop: 2, rHx: 8, rHy: -44, pa: -18, pu: 62, two: -22 }); P.runH = b({ go: 1, lean: 6, tip: -4, drop: 1, rHx: 14, rHy: -51, pa: -157, pu: 74 });
  // This Way
  P.poA = b({ rHx: 15, rHy: -50, pu: 58, lHx: -11, lHy: -33, sl: 1, lean: -2, tip: 14 }); P.poB = b({ sl: 1, drop: 5, lean: -13, tip: -8, ff: 14, ffy: 4, fb: -11, rHx: 11, rHy: -52, pa: -80, pu: 56, lHx: -26, lHy: -60 }); P.poC = b({ drop: 3, lean: 15, tip: -6, ff: 17, fb: -15, rHx: 9, rHy: -47, pa: -101, pu: 60, lHx: 25, lHy: -79 }); P.poD = b({ drop: 0, lean: 5, tip: -12, ff: 11, fb: -9, rHx: 12, rHy: -48, pa: -92, pu: 60, lHx: 17, lHy: -69, lf2: 1 });
  // Sounding: hand over hand down it goes
  const sd = (h, D, o) => b(Object.assign({ dg: 1, pa: -90, rHx: 22, rHy: -h, pu: 108 - D - h, two: 0, lHx: 21, lHy: -h + 13, lf2: 1, ff: 10, fb: -10 }, o));
  P.sdA = b({ rHx: 21, rHy: -78, pa: -92, pu: 48, two: -20, lean: -3, tip: -12, ff: 9, fb: -8 }); P.sdB = sd(62, 10, { drop: 3, lean: 5, tip: 10 }); P.sd0r = sd(72, 10, { drop: 0, lean: 1, tip: 6, lHy: -52 }); P.sd1 = sd(48, 34, { drop: 7, lean: 9, tip: 16 }); P.sd1r = sd(66, 34, { drop: 3, lean: 3, tip: 10, lHy: -46 }); P.sd2 = sd(44, 56, { drop: 11, lean: 11, tip: 20 }); P.sd2r = sd(50, 56, { drop: 9, lean: 6, tip: 12, lHy: -34 }); P.sd3 = sd(30, 76, { drop: 19, lean: 14, tip: 24, lHy: -20 });
  const lev = (k, D, o) => b(Object.assign({ dg: 1, pa: -112, rHx: 22 - k * 0.375, rHy: -k * 0.927, pu: Math.max(2, 108 - D - k), two: 12, lean: -12, tip: -2, ff: 18, fb: -10, drop: 6, lf2: 1 }, o)); P.sdE0 = lev(58, 34, {}); P.sdE1 = lev(46, 56, { drop: 10 }); P.sdE2 = lev(30, 76, { drop: 18, lean: -8 });
  P.sdH = b({ rHx: 17, rHy: -44, pa: -183, pu: 42, two: -18, drop: 5, lean: 3, tip: -8, ff: 17, fb: -14, lf: 0.6 }); P.sdF = b({ rHx: 12, rHy: -62, pa: -236, pu: 44, two: -16, drop: 0, lean: -9, tip: -20, ff: 12, fb: -10, lf: 0.3 });
  // Mark Twain
  P.twA = b({ rHx: -13, rHy: -46, pa: -174, pu: 46, two: -25, drop: 6, lean: -9, tip: 4, ff: 14, fb: -13, lf: 0.2 }); P.twAb = b({ rHx: -18, rHy: -46, lean: -13, drop: 8 }, P.twA); P.twAc = b({ rHx: 17, rHy: -41, pa: -177, pu: 53, two: -19, drop: 10, lean: 17, tip: 8, ff: 23, fb: -19 }); P.twAf = b({ rHx: 10, rHy: -42, lean: 13, drop: 9 }, P.twAc);
  P.twB = b({ rHx: 0, rHy: -86, pa: -188, pu: 66, two: -16, drop: 0, lean: -8, tip: -12, ff: 13, ffy: 4, fb: -10, lf: 0.4 }); P.twBb = b({ rHx: -5, rHy: -87, pa: -204, lean: -14, ffy: 9, fb: -9 }, P.twB); P.twBc = b({ rHx: 23, rHy: -49, pa: 15, pu: 54, two: -17, drop: 12, lean: 19, tip: 14, ff: 23, fb: -19, lf: 1 }); P.twBf = b({ rHx: 21, rHy: -40, pa: 27, drop: 16, lean: 21, tip: 20, lf: 0.5 }, P.twBc);
  // Vault: A over B up C a heel, over, down behind, and round
  P.vaP = b({ rHx: 15, rHy: -80, pa: -104, pu: 26, two: -20, drop: 6, lean: 6, tip: -6, ff: 20, fb: -15 }); const AIR = { np: 1, piv: 42, rHx: 4, rHy: -83, lHx: 8, lHy: -73, lf2: 1 };
  P.vaU = b({ ...AIR, roll: -58, ff: 13, ffy: 17, fb: 5, fby: 21, tip: 8 }); P.vaK = b({ ...AIR, roll: -78, ff: 13, ffy: 1, fb: 0, fby: 16, tip: 14, lean: -3 }); P.vaO = b({ np: 0, piv: 40, roll: -214, ff: 9, ffy: 19, fb: 2, fby: 22, rHx: 12, rHy: -44, pa: -60, pu: 50, two: -22, tip: 10 }); P.vaD = b({ piv: 40, roll: -318, ff: 9, ffy: 8, fb: -7, fby: 5, rHx: 13, rHy: -58, pa: -30, pu: 52, two: -22, tip: 6 });
  P.vaL = b({ roll: -360, piv: 40, drop: 16, lean: 10, tip: 12, ff: 13, fb: -13, rHx: 15, rHy: -42, pa: -30, pu: 50, two: -22 }); P.vaL0 = b({ roll: 0 }, P.vaL);
  P.vaW = b({ rHx: -9, rHy: -56, pa: -196, pu: 60, two: -20, drop: 6, lean: -9, tip: 0, ff: 13, fb: -13, lf: 0.6 }); P.vaWb = b({ rHx: -13, rHy: -56, pa: -211, lean: -14 }, P.vaW); P.vaS = b({ rHx: 25, rHy: -46, pa: 5, pu: 50, two: -18, drop: 8, lean: 16, tip: 6, ff: 21, fb: -18, lf: 1 }); P.vaSf = b({ rHx: 9, rHy: -43, pa: 66, pu: 52, two: -18, lean: 11, lf: 0.8 }, P.vaS);
  P.hoA = b({ drop: 13, lean: 8, tip: 10, ff: 11, fb: -11, rHx: 11, rHy: -38, pa: 20, pu: 52, two: -22 }); P.hoB = b({ roll: 170, piv: 38, ff: 10, ffy: 19, fb: 2, fby: 22, rHx: 13, rHy: -42, pa: -10, pu: 52, two: -24, tip: 14 }); P.hoC = b({ roll: 360, piv: 38, ff: 9, ffy: 4, fb: -7, rHx: 14, rHy: -48, pa: -90, pu: 54, tip: 0, lean: 4 }); P.hoD = b({ roll: 0, drop: 12, lean: 6, ff: 11, fb: -10, rHx: 15, rHy: -40, pa: -157, pu: 72 });
  // Round the Pole
  P.swP = b({ rHx: 17, rHy: -80, pa: -90, pu: 28, two: -18, lean: 3, tip: -6, ff: 12, fb: -9 }); P.swT = b({ np: 1, piv: 36, roll: -14, rHx: 14, rHy: -82, lHx: 12, lHy: -66, lf2: 1, ff: 17, ffy: 20, fb: 9, fby: 25, tip: 6 }); P.swA = b({ np: 1, piv: 36, roll: -46, rHx: 6, rHy: -85, lHx: 9, lHy: -72, lf2: 1, ff: 15, ffy: 20, fb: 8, fby: 22, tip: 12, lean: 0 }); P.swK = b({ np: 1, piv: 36, roll: -82, rHx: 4, rHy: -85, lHx: 7, lHy: -75, lf2: 1, ff: 5, ffy: 0, fb: 0, fby: 1, tip: 18, lean: 0 }); P.swF = b({ roll: -96, ff: 9, ffy: 2, fb: 1, fby: 6 }, P.swK);
  // Soft Patch
  P.soA = b({ rHx: 16, rHy: -62, pa: -90, pu: 60, two: 0, lHx: -9, lHy: -36, tip: 12, lean: 3 }); P.soB = b({ rHx: 17, rHy: -82, pa: -92, pu: 48, two: -18, drop: -1, lean: -5, tip: -8, ff: 11, ffy: 10, fb: -5 }); P.soC = b({ rHx: 21, rHy: -54, pa: -90, pu: 53, two: -18, drop: 10, lean: 11, tip: 16, ff: 14, fb: -13 }); P.soD = b({ rHx: 20, rHy: -62, pu: 48, drop: 4, lean: 5 }, P.soC); P.soB2 = b({ ffy: 0, fb: -11, fby: 9, lean: -8, rHy: -84 }, P.soB); P.soC2 = b({ drop: 14, lean: 14 }, P.soC); P.soD2 = b({ drop: 5 }, P.soD); P.soE = b({ rHx: 17, rHy: -56, pa: -84, pu: 54, lHx: 11, lHy: -65, lf2: 1, lean: 9, tip: 12, ff: 9, fb: -9 });
  // Follow My Light. s: drawn in the air. a c f: done
  P.f0 = b({ rHx: 11, rHy: -51, pa: -40, pu: 62, two: -21, drop: 3, lean: -2, ff: 9, fb: -8 }); const F = (n, s, A, C, f) => { P[n + 's'] = b(Object.assign({ two: -21, drop: 3, ff: 10, fb: -9 }, s)); P[n + 'a'] = b(Object.assign({ two: -18, drop: 6, ff: 14, fb: -13 }, A)); P[n + 'c'] = b(Object.assign({ two: -18, drop: 9, ff: 21, fb: -18 }, C)); P[n + 'f'] = b(f, P[n + 'c']); };
  // (the four corners of the figure are kept close in front of her, clear of the names and bars at the top of the screen)
  F('f1', { rHx: 14, rHy: -55, pa: -50, pu: 58, tip: -12 }, { rHx: -4, rHy: -82, pa: -148, pu: 64, lean: -11, tip: -6, lf: 0.4 }, { rHx: 24, rHy: -50, pa: 6, pu: 52, lean: 17, tip: 10, lf: 1 }, { pa: 34, rHy: -42, lean: 18, lf: 0.6 });
  F('f2', { rHx: 17, rHy: -45, pa: 9, pu: 54, tip: 14, lean: 6 }, { rHx: 9, rHy: -46, pa: -84, pu: 58, lean: -3, drop: 10, tip: 8 }, { rHx: 17, rHy: -45, pa: -191, pu: 48, lean: 9, tip: -6, lf: 0.6 }, { rHx: 13, rHy: -60, pa: -226, lean: -2, tip: -14, drop: 4 });
  F('f3', { rHx: 5, rHy: -58, pa: -72, pu: 44, tip: -16, lean: -7 }, { rHx: -6, rHy: -40, pa: -268, pu: 58, lean: -6, drop: 9, lf: 0.4 }, { rHx: 22, rHy: -42, pa: -366, pu: 54, lean: 13, tip: 2, lf: 1 }, { rHx: 17, rHy: -66, pa: -414, lean: 2, tip: -12, drop: 3, lf: 0.6 });
  F('f4', { rHx: 22, rHy: -50, pa: -8, pu: 82, tip: 4, lean: 13, ff: 17, fb: -14 }, { rHx: -17, rHy: -46, pa: -535, pu: 46, two: -25, lean: -14, tip: 4, drop: 8 }, { rHx: 19, rHy: -42, pa: -537, pu: 50, two: -19, lean: 20, tip: 8, drop: 12, ff: 26, fb: -22 }, { rHx: 13, lean: 15 }); P.f4z = b({ pa: -177 }, P.f4f); P.f4s.pa = -1; P.f4s.pu = 68;
  // Stilts
  const UP = { np: 1, lf2: 1 }; P.stC = b({ ...UP, rHx: 12, rHy: -76, lHx: 13, lHy: -62, ff: 15, ffy: 18, fb: 5, fby: 6, tip: -12, lean: -2 }); P.stU = b({ ...UP, ff: 2, fb: -2, rHx: -21, rHy: -62, lHx: 24, lHy: -64, tip: 0 }); P.stF = b({ ...UP, ff: 2, fb: -2, drop: 3, lean: 9, tip: 12, rHx: -22, rHy: -74, lHx: 24, lHy: -50 }); P.stB = b({ ...UP, ff: 3, ffy: 5, fb: -2, lean: -9, tip: -10, rHx: -19, rHy: -50, lHx: 22, lHy: -78 });
  P.stD = b({ ...UP, drop: 15, lean: 9, tip: 14, ff: 7, fb: -6, rHx: -19, rHy: -66, lHx: 20, lHy: -64 }); P.stS = b({ ...UP, drop: 21, lean: 7, tip: 16, ff: 8, fb: -7, rHx: -22, rHy: -46, lHx: 22, lHy: -44 }); P.stG = b({ ...UP, drop: 9, lean: -4, tip: -6, ff: 9, ffy: 5, fb: -5, rHx: -14, rHy: -72, lHx: 16, lHy: -74 });
  // High Water Mark: into the crack, turned like a tap, and up on what comes out
  P.tdA = b({ rHx: 17, rHy: -72, pa: -90, pu: 46, two: -18, lean: -2, tip: -8 }); P.tdB = b({ rHx: 16, rHy: -88, pa: -94, pu: 40, two: -18, drop: -1, lean: -7, tip: -14, ff: 10, ffy: 9 }); P.tdC = b({ dg: 1, rHx: 21, rHy: -46, pa: -90, pu: 34, two: -14, drop: 14, lean: 12, tip: 18, ff: 14, fb: -13 }); P.tdD = b({ dg: 1, rHx: 14, rHy: -50, pa: -98, pu: 30, two: 12, drop: 8, lean: -8, tip: -14, ff: 17, fb: -10 }); P.tdJ = b({ drop: 18, lean: 6, tip: 4, ff: 11, fb: -11, rHx: 12, rHy: -38, pa: -40, pu: 52, two: -22 });
  P.tdR = b({ drop: 11, lean: -4, tip: 0, ff: 14, fb: -14, rHx: 5, rHy: -55, pa: -22, pu: 56, two: -26, lf: 0.3 }); P.tdRb = b({ drop: 14, lean: -13, tip: -4, rHx: 1, rHy: -60, pa: -34 }, P.tdR); P.tdS = b({ drop: 18, lean: 15, tip: 8, rHx: 14, rHy: -46, pa: 12, lf: 0.8 }, P.tdR);
  // aimed at, dazed, hurt, down
  P.guard = b({ drop: 5, lean: -6, tip: 4, ff: 10, fb: -10, rHx: 13, rHy: -53, pa: -64, pu: 46, two: -23 }); P.daze = b({ drop: 9, lean: 13, tip: 28, rHx: 15, rHy: -39, pa: -86, pu: 69, lHx: 14, lHy: -31, lf2: 1, ff: 7, fb: -8 });
  P.hurt = b({ lean: -14, tip: -20, drop: 3, ff: 9, ffy: 3, fb: -9, rHx: 8, rHy: -56, pa: -70, pu: 52, lHx: -20, lHy: -60 }); P.fSt = b({ drop: 9, lean: 15, tip: 18, ff: 14, fb: -8, rHx: 21, rHy: -46, pa: -82, pu: 62, lHx: 20, lHy: -38, lf2: 1 }); P.fKn = b({ drop: 22, lean: 9, tip: 16, ff: 16, fb: -15, rHx: 20, rHy: -30, pa: -86, pu: 76, lHx: 18, lHy: -22, lf2: 1 });
  P.fSit = b({ drop: 31, lean: -7, tip: -8, ff: 32, ffy: 0, fb: 19, fby: 9, rHx: -12, rHy: -8, lHx: 14, lHy: -30, lf2: 1, np: 1 }); P.fHat = b({ hd: 2, tip: -18, lean: -13, rHx: 11, rHy: -58, lHx: -18, lHy: -10 }, P.fSit); P.fWave = b({ rHx: 21, rHy: -72, tip: -12 }, P.fHat); P.arL = b({ drop: 15, lean: 9, tip: 12, ff: 12, fb: -12, rHx: 18, rHy: -48, pa: -90, pu: 60 }); P.arU = b({ lean: -4, tip: -12, rHx: 16, rHy: -52, pu: 56, lHx: 12, lHy: -70, lf2: 1 });
  return P;
})();

const pltAng = p => p.pa, pltDir = p => { const a = p.pa * D2R; return { x: Math.cos(a), y: Math.sin(a) }; };
function pltRig(p) {
  const G = clbRig(PLTK, p), d = pltDir(p); G.u = d; const at = k => ({ x: G.hand.x + d.x * k, y: G.hand.y + d.y * k }); if (Math.abs(p.two) > 2 && p.np < 0.5) G.fitL(at(p.two)); G.tip = at(p.pu); G.heel = at(p.pu - PLT_L); G.at = at; return G;
}
// where the lantern hangs off the end of the pole, and which way
const pltHang = (p, tip) => { const g = 90 - (p.roll || 0) - p.sw * 3.4, a = p.pa, f = clamp(p.lf, 0, 1); let d = ((a - g + 540) % 360) - 180; return { c: tip, a: g + d * f }; };
// the lantern: c its hook, ang the way it hangs, s its size. lit 0..1
function pltLamp(c, ang, s, R, lit = 1, tm = 0) {
  const u0 = castAt(c, ang), u = (k, t) => u0(k * s, (t || 0) * s); prPart(); prChain([u(0), u(1.6, -1.8), u(3.6, -2), u(4.6, 0)], [0.6 * s, 0.6 * s, 0.6 * s, 0.6 * s], R.iron); prChain([u(0), u(1.6, 1.8), u(3.6, 2), u(4.6, 0)], [0.6 * s, 0.6 * s, 0.6 * s, 0.6 * s], R.iron);
  prPart(); prPoly([u(3.6, -1.2), u(5.8, -4.4), u(6.8, -4.4), u(6.8, 4.4), u(5.8, 4.4), u(3.6, 1.2)], R.brass, 0.9); prPart(); prNoRim(); const G = lit > 0.3 ? R.glass : R.dark; prPoly([u(6.8, -3.5), u(13.6, -4), u(13.6, 4), u(6.8, 3.5)], G, 0.4);
  if (lit > 0.3) { for (let k = 7.4; k < 13; k += 0.5) for (let t = -3; t <= 3; t += 0.5) { const d = Math.hypot((k - 10.6) * 0.62, t - 0.4 * Math.sin(tm * 1.7)); prDot(u(k, t), d < 1.3 ? G.h : d < 2.5 ? G.l : G.m); } } else prLine(u(8, -2), u(12, -2), G.h, true);
  for (const t of [-3.9, 0, 3.9]) { prPart(); prLine(u(6.8, t * 0.9), u(13.6, t), R.iron.d, true); } prPart(); prPoly([u(13.4, -4.8), u(15.6, -4.2), u(15.6, 4.2), u(13.4, 4.8)], R.brass, 0.9); prLine(u(6, -3.8), u(6, 3.6), R.brass.h, true); return u(10.4);
}
// the pole from its heel to its lantern end, painted in feet for as far up as anybody ever had to measure. cut: nothing below that y
function pltPole(a, b, R, cut = 1e9) {
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, d = { x: (b.x - a.x) / L, y: (b.y - a.y) / L }, at = k => ({ x: a.x + d.x * k, y: a.y + d.y * k }), nx = -d.y, ny = d.x, cutK = a.y > cut && d.y ? (cut - a.y) / d.y : 0; if (cutK >= L) return;
  const cap = (k0, k1, r, W) => { const p = Math.max(k0, cutK), q = Math.min(k1, L); if (q > p) prCap(at(p), at(q), r, r, W); }; prPart(); cap(4, L, 1.55, R.pole); for (let i = 0; i < 6; i++) cap(4 + i * 7, 4 + (i + 1) * 7, 1.6, i % 2 ? R.chalk : R.paint); prPart(); cap(-1, 5, 1.9, R.iron); if (cutK < 1) prDot(at(0), R.iron.h);
  prPart(); cap(L - 9, L - 3, 2, R.brass); prPart(); cap(L * 0.52, L * 0.52 + 9, 2, R.rope); const s = Math.abs(d.x) > Math.abs(d.y) ? (ny < 0 ? 1 : -1) : (nx * d.y < 0 ? 1 : 1); for (let k = Math.max(5, cutK); k < L - 9; k += 0.7) if (k < 46 || k > 58) prDot({ x: at(k).x + nx * s, y: at(k).y + ny * s }, k < 46 ? (Math.floor((k - 4) / 7) % 2 ? R.chalk.h : R.paint.h) : R.pole.h);
}
function pltHat(c, ang, R, s = 1, flat = 0.36) { const u0 = castAt(c, ang), u = (k, t) => u0(k * s, t * s), N = 22, rim = r => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return u(Math.cos(a) * r, Math.sin(a) * r * flat); }); prPart(); prPoly(rim(13), R.straw, 0.85); for (const r of [5, 8, 11]) { const Q = rim(r); for (let i = 0; i < N; i++) if ((i + r) % 3) prLine(Q[i], Q[(i + 1) % N], r === 8 ? R.straw.m : R.straw.h, true); } prPart(); prPoly([u(-6.4, 0), u(-5.6, -6.4), u(-3, -8), u(3, -8), u(5.6, -6.4), u(6.4, 0), u(3, 2), u(-3, 2)], R.straw, 0.9); prPart(); prCap(u(-6, -0.6), u(6, -0.6), 1.2, 1.2, R.red); }
function pltDraw(p, st) {
  if (p.hid) { prBegin(-3, -3, 3, 3); return; } const ch = castRamps(PLTK), R = PLTK.R, G = pltRig(p), Q = PLTK; prBegin(-150, -196, 150, 60); const lit = p.out > 0.5 ? 0 : 1, far = G.hand.x < -4;
  const pole = () => { if (p.np > 0.5) return; pltPole(G.heel, G.tip, R, p.dg > 0.5 ? 1 : 1e9); const h = pltHang(p, G.tip); pltLamp(h.c, h.a, 1.05, R, lit, p.tm); };
  const armL = () => { prPart(); castArm(G.sL, G.elL, G.handL, R.skinF, R.skinF, 2.2); prPart(); prCap(clbMix(G.elL, G.handL, 0.76), clbMix(G.elL, G.handL, 0.84), 2.5, 2.5, R.rope); if (p.sl > 0.5) pltLamp(clbOff(G.handL, 0, 1), 90 - p.sw * 2, 0.86, R, 1, p.tm); wndHand(G.handL, Math.atan2(G.handL.y - G.elL.y, G.handL.x - G.elL.x) / D2R, R.skinF, 0.95, Math.abs(p.two) > 2 ? WND_GRIP : undefined); };
  // the hat down her back, on its cord
  if (p.hd < 0.5) { const s = clbMix(G.sR, G.sL, 0.4), c = clbOff(s, -10 - p.lean * 0.12 + p.sw * 0.35, 0 + Math.abs(p.sw) * 0.2); pltHat(c, -62 + p.lean * 0.7 - p.sw * 2.2, R, 1.24, 0.66); }
  if (far) pole(); if (far || !(p.lf2 > 0.5 || Math.abs(p.two) > 2)) armL();
  const leg = (L, T, S, near) => {          // rolled to the knee, and bare after that
    const kn = clbMix(L.K, L.F, 0.2), an = clbMix(L.K, L.F, 0.96), a = Math.atan2(L.F.y - L.K.y, L.F.x - L.K.x) / D2R - 90, f = clamp(a * 0.75 + (p.go > 0.5 ? 0 : 0), -58, 58) + (L.F.y < -4 ? 26 : 0), t = castAt(an, f); prPart(); prCap(kn, clbMix(L.K, L.F, 0.5), 2.5, 2.7, S); prCap(clbMix(L.K, L.F, 0.5), an, 2.7, 1.8, S);
    prPart(); prCap(t(-2, 0.6), t(5.6, 1), 1.9, 1.3, S); prDot(t(6, 0.2), S.h); prDot(t(5, 1.8), S.d); prPart(); prCap(L.H, L.K, 4.3, 3.3, T); prCap(L.K, kn, 3.3, 3.2, T); prLine(clbOff(L.H, 1, 2), clbOff(L.K, 1.4, -1), T.h, true); prLine(clbOff(L.H, -1.5, 3), clbOff(L.K, -1.6, -2), T.d, true); prPart(); prCap(clbMix(L.K, L.F, 0.16), clbMix(L.K, L.F, 0.27), 3.7, 3.7, near ? R.cuff : R.navy);
  };
  leg(G.back, R.navyF, R.skinF, false); leg(G.front, R.navy, R.skin, true);
  castTorso(Q, G, Q.torso, ch);
  // the ends of the neckerchief, out behind her
  { const n = { x: G.sR.x + 4 + p.lean * 0.1, y: G.sR.y - 1 }; for (const [d, L, w] of [[-2, 11, 1.9], [1, 8, 1.6]]) { const P = []; for (let i = 0; i <= 5; i++) { const k = i / 5; P.push({ x: n.x - 3 - L * k * (0.7 + 0.3 * Math.min(1, Math.abs(p.sw) / 5)) - p.sw * k * 1.1, y: n.y + d - 3 * k + 2.4 * Math.sin(k * 5 + p.tm * 0.7 + d) * k - Math.abs(p.sw) * k * 0.9 }); } prPart(); prChain(P, [w, w, w, w * 0.9, w * 0.8, 0.8], d ? R.red : R.paint); } }
  prPart(); prArtRot(Q.head, ch, G.headX - 4, G.headY - 1, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  // her hair, tied up in a knot that the wind has been at
  { const c = castAt({ x: G.headX + 8, y: G.headY + 16 }, Math.round(p.tip / 8) * 8), k = { x: 0, y: 0 }; void k; const o = c(-14, -9); prPart(); prEll(o, 3.6, 3.2, clbRampOf('hair')); for (const [a, l] of [[196, 9], [170, 11], [148, 8]]) { const u = castAt(o, a + p.tip * 0.6 + p.sw * 2.6 + 6 * Math.sin(p.tm * 0.6 + a)); prPart(); prCap(u(1), u(l), 1.6, 0.6, clbRampOf('hair')); } }
  if (p.hd > 0.5) { const c = castAt({ x: G.headX + 8, y: G.headY + 16 }, Math.round(p.tip / 8) * 8); pltHat(p.hd > 1.5 ? c(5, -10) : c(-1, -14), p.tip + (p.hd > 1.5 ? 16 : -6), R, 1, 0.34); }
  if (!far) { if (Math.abs(p.two) > 2 || p.lf2 > 0.5) armL(); pole(); }
  castArm(G.sR, G.elR, G.hand, R.skin, R.skin, 2.5); prPart(); prCap(clbMix(G.elR, G.hand, 0.76), clbMix(G.elR, G.hand, 0.84), 2.8, 2.8, R.rope); prPart(); prCap(clbOff(G.sR, -0.5, -0.5), clbMix(G.sR, G.elR, 0.22), 3.4, 3.1, R.cloth);
  wndHand(G.hand, p.np > 0.5 ? Math.atan2(G.hand.y - G.elR.y, G.hand.x - G.elR.x) / D2R : p.pa + 90, R.skin, 1.05, p.np > 0.5 && p.lf2 > 0.5 && !(p.roll) ? undefined : WND_GRIP); if (!far && Math.abs(p.two) > 2) wndHand(G.handL, p.pa + 90, R.skinF, 1, WND_GRIP);
  a4Lit('shore', 0.9);
}
const PLT_HAIR = clbRamp(['#54290f', '#a4601c', '#e0a040', '#ffe08c']), clbRampOf = () => PLT_HAIR;
const PLT_ART = edgArt('pilot', PLT_POSES, pltDraw, { rim: '#ffe8b0', hitY: 40, smooth: { hold: { lean: 0.5, tip: 0.8 } }, art: { tall: 92, wide: 50, stride: 40, hitX: 3, front: 11, camTall: 104, stepSfx: 'pltStep', face: { x: 6, y: -68, size: 40 }, shoulder: () => ({ x: 0, y: -55 }) },
  // She rocks on her heels, spins the pole through her fingers now and then, and holds up a hand to see how far it is
  live(p, q, still) {
    p.drop += 0.6 + 0.6 * Math.sin(q * 2); p.lean += 1.2 * Math.sin(q * 1.1); p.tip += 2.5 * Math.sin(q * 0.8); p.rHy += 0.7 * Math.sin(q * 2 - 0.5); const T = q % 11, w = clamp((T - 3) / 1.25, 0, 1) * (still > 0.5 ? 1 : 0), g = castBump(T, 7, 9.2, 0.3, 0.35) * still;
    if (w > 0 && w < 1) { const k = smooth(w), up = Math.sin(w * Math.PI); p.pa -= 360 * k; p.rHx += 5 * up; p.rHy -= 14 * up; p.pu = lerp(p.pu, 54, up); p.tip -= 8 * up; p.lf = 0.8 * up; p.lean -= 2 * up; }
    if (g > 0) { clbMixIn(p, PLT_POSES.arU, g, ['lHx', 'lHy', 'tip', 'lean']); if (g > 0.3) p.lf2 = 1; }
  },
  state(v, p, t, a, w) {
    p.sw = clamp(p.sw + 1.6 * Math.sin(t * 1.5), -9, 9); const go = twnSteps(v, 40, null); if (p.go > 0.5) { p.gait = go; v.pltGo = Math.floor(go); if (v.pltGo !== v.pltWas) { v.pltWas = v.pltGo; if (a) { Sfx.play('pltStep', 0); Fx.kind('a4Ripple', { x: v.x, y: v.u.y - (p.dz || 0) + 1, r: 13, t0: t, life: 0.5 }); } } }
    if (v.u.pltFog && !v.u.down && !(a && a.pltLit)) p.out = 1; const G = pltRig(p), h = pltHang(p, G.tip), r = (p.roll || 0) * D2R, W = z => { if (!r) return w(z); const x = z.x, y = z.y + p.piv, c = Math.cos(r), s = Math.sin(r); return w({ x: x * c - y * s, y: x * s + y * c - p.piv }); };
    v.pltTip = W(G.tip); v.pltHeel = W(G.heel); v.pltHand = W(G.hand); v.pltHandL = W(G.handL); v.pltLan = W(castAt(h.c, h.a)(10)); v.pltFoot = W(G.front.F); v.pltP = p; const ho = a && a.move && p.np < 0.5;
    if (ho) clbTrail(v, t, a.pltEnd === 'heel' ? W(G.at(p.pu - PLT_L + 30)) : W(G.at(p.pu - 30)), a.pltEnd === 'heel' ? v.pltHeel : v.pltLan); else if (a && p.np > 0.5) clbTrail(v, t, W(G.front.K), v.pltFoot); else if (v.clbTr) v.clbTr.length = 0;
    // what her lantern lights
    if (p.np < 0.5 && !p.hid && p.out < 0.5 && !v.u.down && t - (v.pltLt || -9) > 0.07) { v.pltLt = t; View.lights.push({ x: v.pltLan.x, y: v.pltLan.y, r: 62, col: [255, 196, 96], a: 0.2, t0: t, life: 0.12 }); }
  } });
PLT_ART.liftOf = twnLift;
{ const s0 = PLT_ART.state; PLT_ART.state = function (v, p, t, a) { s0.apply(this, arguments); if (p.hid) { v.alpha = Math.min(v.alpha, 0.001); v.shK = 0; v.twHid = true; } else if (v.twHid) { v.shK = null; v.twHid = false; } }; }          // (gone into the fog)
NUM_STYLE.pilot = { slant: 0, line: '#10203c', drop: '#1c3a5c', fill: ['#ffffff', '#fff2b0', '#ffc850', '#f08830', '#b04018'] };
Object.assign(SOUNDS, {
  pltStep(S, t, o = {}) { S.noise(t, 0.1, { filter: 'bandpass', f0: 900, f1: 340, q: 0.8, gain: 0.12, attack: 0.004 }); S.thump(t, { f0: 130, f1: 60, dur: 0.07, gain: 0.12 }); },
});
