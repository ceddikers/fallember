'use strict';
// THE HARBOUR MASTER's poses for her second half (moves: harbourmaster2-moves.js; body: harbourmaster.js; effects: harbourmaster2-fx.js), and the giant's: its hand flat,
// one finger out, and holding a boat by the rail.
{ const P = HBM_POSES, b = (o, f = HBM_BASE) => Object.assign({}, f, o);
  P.jr0 = b({ roll: 0, piv: 30 }, P.jpT); P.jr2 = b({ roll: 720, piv: 30 }, P.jpT); P.jrB = b({ roll: -360, piv: 30 }, P.jpT); P.jrBe = b({ roll: -360 }, P.hoD);
  P.jhA = b({ ch: 0, drop: 0, lean: -12, tip: 6, ff: 14, ffy: 9, fb: -8, fby: 18, rHx: -14, rHy: -84, wa: -140, lHx: 16, lHy: -54, sk: 1 }); P.jhC = b({ ch: 0, drop: 14, lean: 23, tip: 12, ff: 23, fb: -17, rHx: 28, rHy: -34, wa: 36, lHx: -12, lHy: -48, sk: 0.6 }); P.jhF = b({ drop: 16, rHx: 20, rHy: -16, wa: 80, sk: 0 }, P.jhC);
  // hanging on to the anchor's ring with one hand, and both boots out in front
  P.anH = b({ ch: 0, hk: 0, drop: 0, lean: -10, tip: 2, ff: 12, ffy: 10, fb: 4, fby: 15, rHx: 6, rHy: -88, lHx: 0, lHy: -84, lf: 1, sk: 1, wh: 1 }); P.anK = b({ ch: 0, hk: 0, drop: -1, lean: -24, tip: 6, ff: 32, ffy: 18, fb: 24, fby: 14, rHx: 0, rHy: -86, lHx: -6, lHy: -82, lf: 1, sk: 1, wh: 1 });
}
// (built the first time they're asked for: hands.js may load after this file)
const HBM_GN = {}, gntPose = n => HBM_GN[n] || (HBM_GN[n] = hndStage('R', Object.assign({}, HND_REST.R, {
  gnPoint: { m: [334, 118], w: [438, 74], rot: 24, fan: 0.2, f0: [236, 246, 100], f1: [300, 214, 168], f2: [322, 206, 166], f3: [350, 196, 164], t: [296, 200, 196], eye: 1.3, lit: 0 },
  gnHold: { m: [492, 104], w: [604, 78], rot: 8, fan: 0.5, f0: [420, 214, 84], f1: [446, 206, 86], f2: [474, 200, 88], f3: [506, 196, 90], t: [408, 206, 78], eye: 1.2, lit: 0 },
  gnOpen: { m: [496, 92], w: [604, 70], rot: 10, fan: 1, f0: [386, 190, 110], f1: [424, 206, 96], f2: [474, 206, 88], f3: [520, 196, 82], t: [420, 190, 60], eye: 1.2, lit: 0 },
}[n])));
