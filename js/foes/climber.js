'use strict';
// THE CLIMBER's body (plan 72, section 2; look B, the Kid): straw hair, an ember-green scarf, a mustard poncho, bare knees, and a pack
// twice their size. The pack is half of the acting: it has a weight of its own, lags behind them, swings past them and pulls them along, and
// everything tied to it hangs and rattles. The rules: climber-moves.js. The effects: climber-fx.js. (Shares juggler.js's small drawing helpers.)
//
// More to a pose than the usual:  pk 0 the pack on the back, 1 at (px, py), the middle of it   pa its tilt   pf it's in front of them   pn not drawn here
//   ax the pick in the near hand, wa its angle   cup, fk a cup and a flask   run running feet   sk px down in the ground   hf looking back over the shoulder
//   dg how everything tied on hangs, degrees   ap an apple, at (apx, apy)   cb their cards, a bit each (CL_BIT)   bt a bottle in the near hand (1 bomb, 2 potion, 3 empty), ba its angle   cd a card in their hands

const CL_HAIR = ['#583410', '#8a581c', '#ba842e', '#d6a844', '#e8c870'], CL_K = 1.42;
const CLB = { hip: 15.5, sh: 11, thigh: 7.2, shin: 7.8, headUp: 28.4,
  pal: { s: '#c08a74', S: '#e6bea2', T: '#f0d0b6', a: '#6c4040', e: '#1a0c14', w: '#f0ece4', x: '#dc8c80', i: '#48a838', 1: CL_HAIR[0], 2: CL_HAIR[1], 3: CL_HAIR[2], 4: CL_HAIR[3], 5: CL_HAIR[4], C: '#4c2c14', d: '#8a5418', D: '#c8882c', q: '#38200f', Q: '#74482a' },
  ramps: { pack: ['#2a1810', '#5c3820', '#8a5c34', '#bc8a54'], flap: ['#38200f', '#74482a', '#a87242', '#d8a468'], strap: ['#150c08', '#2c1a12', '#4a3020', '#6c4a32'], roll: ['#4c1420', '#8c2c38', '#c8505a', '#f0988c'], shell: ['#1c3040', '#3c5c74', '#6c94a8', '#b0d4dc'], pot: ['#14161e', '#30343f', '#5a606e', '#a4acb8'], clay: ['#5c2414', '#9c4828', '#d07848', '#f0ac7c'], leaf: ['#1c5c2c', '#3ca048', '#84dc64', '#d0ffa0'],
    glow: ['#3c9c30', '#8cec4c', '#d0ff94', '#ffffff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'], red: ['#5a101c', '#a02838', '#e85060', '#ffa89c'], blue: ['#183460', '#2c68b0', '#68b0f0', '#d0ecff'], white: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'], wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], steel: ['#343c54', '#7c88a8', '#ccd6ea', '#ffffff'],
    skin: ['#6c4040', '#c08a74', '#e6bea2', '#f0d0b6'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], cloth: ['#4c2c14', '#8a5418', '#d0902c', '#f8c860'], dark: ['#10141c', '#20283a', '#36425a', '#56668a'], darkF: ['#0a0c12', '#161c28', '#262e40', '#3c4862'], scarf: ['#1a5028', '#2f8a3c', '#5cc04c', '#a4e87c'], boot: ['#20100a', '#4a2818', '#7a4828', '#a87048'], bootF: ['#1c0c10', '#48202c', '#743844', '#a05c64'], sock: ['#8c90a8', '#c4c8d8', '#f4f2ec', '#ffffff'], fire: ['#8a2808', '#e85a1c', '#ffa63c', '#fff0b0'] } };
const CL_BIT = { hotSoles: 1, longStraps: 2, earlyStart: 4, thickSocks: 8, looseCoins: 16, bigBreakfast: 32, extraBounce: 64, stubborn: 128, nightLight: 256, badInfluence: 512, heavyReading: 1024, roomToGrow: 2048 }, clOn = (b, id) => (b & CL_BIT[id]) > 0;
const CL_EYES = { 0: ['.233sSeeSSSSeeS...', '.2.3sSiwSSSSiwS...', '...2sSiiSSSTiiS...'], 1: ['.233sSiwSSSSiwS...', '.2.3sSiiSSSSiiS...', '...2sSSSSSSTSSS...'], 2: ['.233sSSSSSSSSSS...', '.2.3sSeeSSSSeeS...', '...2sSSSSSSTSSS...'], 3: ['.233sSwwSSSSwwS...', '.2.3sSiwSSSSiwS...', '...2sSwwSSSTwwS...'], 4: ['.233s3eeeSSeee3...', '.2.3sSiiSSSSiiS...', '...2sSSSSSSTSSS...'] };          // (4: they mean it)
const CL_HEAD = ['..4....34....4....', '..34..3443..443...', '...3434554344433..', '.443455555544443..', '..34455555544444..', '.334555555555443..', '3344544554454433..', '.334445444544S433.', '.2344S444S44SS43..', '.2334SS4SSS4SSS3..', 0, 1, 2, '....sSxSSSSSSxs...', '....asSSSSSSSs....', '.....asSSSSSs.....', '.......sSSs.......', '.......sSSs.......'];
const CL_HEADS = [0, 1, 2, 3, 4].map(f => CL_HEAD.map(r => (typeof r === 'number' ? CL_EYES[f][r] : r))), CL_HEADB = CL_HEADS.map(H => H.map((r, i) => (i === 12 || i === 13 ? r.slice(0, 7) + (i === 12 ? 'wwww' : 'xwwx') + r.slice(11) : r))), CL_HEADR = CL_HEADS.map(H => H.map(r => ('..' + [...r].reverse().join('')).slice(0, 18)));          // (the same, turned to look back)
CLB.torso = ['.....CsSSsC.....', '...CddsSSsdd....', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...CdDDDDDDdC...', '...qQQQQQQQQq...', '...qQQQQQQQQq...', '...CddDDDDddC...', '...CddDDDDddC...', '...CddDDDDddC...', '...CddDDDDddC...'];

// ---------------------------------------------------------------- poses
const CL_BASE = { fl: 1, face: 0, roll: 0, piv: 22, run: 0, pk: 0, px: -14, py: -22, pa: 0, pf: 0, pn: 0, ax: 0, wa: 20, cup: 0, fk: 0, sk: 0, hf: 0, dg: 0, ap: 0, apx: 0, apy: 0, fly: 0, nk: 0, cb: 0, bt: 0, ba: -90, cd: 0, rg: 0 };          // (bk: seen from behind)
const CL_POSES = (function () {
  const P = {}, A = (n, o) => { P[n] = o; }, W = (n, o) => Object.assign({}, P[n], o), AR = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h });
  const HOLD = AR(8, -19, 8, -25, 5, -20, 8, -24);          // (both hands on the straps)
  A('idle', Object.assign({ ff: 5, fb: -5, drop: 1, lean: 2, tip: 0 }, HOLD)); P.home = P.idle; A('ready', W('idle', { drop: 2 })); A('hover', W('idle', {}));
  A('parry', W('idle', { fl: 0, drop: 4, lean: -2, hf: 1, tip: 0 })); A('guard', Object.assign({ fl: 0, hf: 1, ff: 8, fb: -8, drop: 5, lean: 3, tip: 0, pa: 3 }, HOLD));
  A('hurt', Object.assign({ ff: 7, fb: -8, drop: 2, lean: -6, tip: -12, face: 3, pa: 14 }, AR(9, -27, 15, -34, -7, -26, -12, -33)));
  A('rnA', Object.assign({ run: 1, ff: 6, fb: -6, drop: 2, lean: 7, tip: 2 }, HOLD)); A('rnH', W('rnA', { fl: 0 })); A('trn', W('idle', { drop: 4, lean: 0 }));
  A('rnF', Object.assign({ run: 1, ff: 7, fb: -7, drop: 2, lean: 10, tip: -10, face: 1, pn: 1 }, AR(-7, -22, -13, -20, -8, -23, -14, -24)));
  // WALK-IN: the pick on a shoulder and a hand up; low, with it drawn right back; the long low lunge; round with the pack; the long high one. dig: skidding, all of it held back
  A('wkA', Object.assign({ ff: 6, fb: -6, drop: 0, lean: 2, tip: -4, face: 2, ax: 1, wa: -146 }, AR(7, -21, 6, -29, 9, -28, 15, -36))); A('wkB', W('wkA', { lEx: 10, lEy: -26, lHx: 18, lHy: -33, tip: -8, lean: 3 }));
  A('cLoA', Object.assign({ ff: 11, fb: -11, drop: 10, lean: 7, tip: 8, face: 4, ax: 1, wa: 168, pa: -12 }, AR(-8, -15, -14, -9, 11, -17, 16, -11))); A('cLo', Object.assign({ ff: 19, fb: -17, fby: 2, drop: 10, lean: 14, tip: 4, face: 4, ax: 1, wa: 6, pa: 20 }, AR(16, -13, 25, -8, -4, -18, -12, -22))); A('cLo2', W('cLo', { rEx: 11, rEy: -24, rHx: 15, rHy: -33, wa: -72, lean: 9, drop: 6, pa: 8 }));
  A('spB', Object.assign({ ff: 4, fb: -4, fby: 4, drop: 1, lean: 3, tip: 0, face: 4, ax: 1, wa: -6 }, AR(10, -26, 19, -27, -8, -25, -16, -26)));
  A('cHiA', Object.assign({ ff: 9, fb: -9, drop: 7, lean: -4, tip: 2, face: 4, ax: 1, wa: 206, pa: -14 }, AR(-7, -29, -14, -33, 10, -24, 16, -26))); A('cHi', Object.assign({ ff: 19, fb: -16, fby: 3, drop: 7, lean: 14, tip: 4, face: 4, ax: 1, wa: -2, pa: 18 }, AR(16, -26, 25, -26, -5, -22, -13, -25))); A('cHi2', W('cHi', { rEx: 11, rEy: -17, rHx: 14, rHy: -9, wa: 74, lean: 10, drop: 8, pa: 6 }));
  A('dig', Object.assign({ ff: 14, fb: -12, drop: 11, lean: 11, tip: 6, face: 4, ax: 1, wa: 196, pa: 10 }, AR(-6, -20, -13, -21, 13, -14, 18, -5)));
  A('cMid', W('cHi', { drop: 10, rEy: -21, rHy: -17, wa: 12, lean: 15 })); A('cMid2', W('cMid', { rEx: 10, rEy: -15, rHx: 13, rHy: -7, wa: 84, pa: 6 }));
  // STRAP: an arm out of it, round over the head on straight arms, up with it, down in front, and landed after it
  A('stA', Object.assign({ ff: 9, fb: -8, drop: 4, lean: -2, tip: 2, pa: -6 }, AR(-2, -22, -7, -26, 7, -20, 12, -23))); A('stB', Object.assign({ ff: 9, fb: -10, drop: 5, lean: 3, tip: -4 }, AR(1, -30, -6, -34, 3, -30, -3, -33))); A('stC', Object.assign({ ff: 9, fb: -9, drop: 4, lean: 0, tip: -10, face: 1 }, AR(6, -36, 4, -46, -4, -36, 0, -46)));
  A('stUp', Object.assign({ ff: 7, ffy: 9, fb: -7, fby: 11, lean: -7, tip: -10, face: 1 }, AR(2, -38, -4, -47, -5, -37, -9, -45))); A('stDn', Object.assign({ ff: 5, ffy: 12, fb: -13, fby: 13, lean: 11, tip: 12 }, AR(12, -29, 21, -26, 9, -28, 19, -23)));
  A('stLd', Object.assign({ ff: 9, fb: -9, drop: 8, lean: 8, tip: 6, face: 2 }, AR(12, -21, 20, -16, 10, -20, 18, -14))); A('stTg', Object.assign({ ff: 13, fb: -6, drop: 6, lean: -7, tip: -2, face: 2 }, AR(8, -23, 17, -20, 6, -21, 15, -17))); A('stOn', Object.assign({ ff: 7, fb: -7, drop: 2, lean: 6, tip: 4 }, AR(2, -34, -4, -40, -1, -33, -7, -38))); A('stBk', Object.assign({ ff: 8, fb: -7, drop: 5, lean: 5, tip: 4 }, HOLD));
  // SHOULDER CHECK
  A('shQ', Object.assign({ ff: 9, fb: -10, drop: 7, lean: 5, tip: 0 }, HOLD)); A('trip', Object.assign({ ff: -3, ffy: 6, fb: -13, fby: 2, drop: 3, lean: 13, tip: 8, face: 3, pa: 20 }, AR(11, -22, 19, -24, -6, -26, -12, -32))); A('trip2', Object.assign({ ff: 14, fb: -7, drop: 5, lean: 2, tip: -6, face: 3, pa: -14 }, AR(8, -29, 13, -37, -9, -26, -16, -29)));
  A('shT', Object.assign({ fl: 0, ff: 9, fb: -6, drop: 5, lean: 1, tip: 6, pa: -4 }, HOLD)); A('shH', Object.assign({ fl: 0, ff: 16, fb: 1, drop: 6, lean: -9, tip: -6, face: 2, pa: -16 }, HOLD)); A('shSt', Object.assign({ fl: 0, ff: 15, fb: 9, drop: 13, lean: -4, tip: -8, face: 1, pa: -8 }, AR(8, -13, 14, -11, 5, -13, 12, -10)));
  A('shUp', Object.assign({ ff: 6, fb: -6, drop: 2, lean: 6, tip: 22, face: 2 }, AR(9, -30, 3, -38, 5, -20, 8, -24)));
  // LEAPFROG: up it goes, over on one hand, the boot, and hold of it again
  A('tsA', Object.assign({ ff: 9, fb: -9, drop: 9, lean: 5, tip: 6, pk: 1, px: 13, py: -21, pa: 10, pf: 1 }, AR(8, -17, 13, -11, 5, -17, 9, -9))); A('tsB', Object.assign({ ff: 6, fb: -6, drop: -1, lean: -1, tip: -16, face: 1, pk: 1, px: 5, py: -68, pa: -14, pf: 1 }, AR(8, -36, 11, -46, -3, -36, -2, -46)));
  A('vtA', Object.assign({ pn: 1, roll: 60, ff: 8, ffy: 5, fb: -10, fby: 9, lean: 4, tip: -8, face: 1 }, AR(6, -36, 11, -45, -5, -33, -12, -36))); A('vtB', Object.assign({ pn: 1, roll: 180, piv: 24, ff: 11, ffy: 2, fb: -9, fby: 3, lean: 1, tip: -8 }, AR(3, -38, 3, -50, -10, -31, -17, -37))); A('vtC', Object.assign({ pn: 1, roll: 262, ff: 6, ffy: 12, fb: 1, fby: 11, lean: 4, tip: 8, face: 2 }, AR(8, -23, 12, -17, 6, -22, 11, -15)));
  A('kkA', Object.assign({ pn: 1, roll: 360, ff: 1, ffy: 14, fb: -5, fby: 9, lean: 2, tip: 2 }, AR(-6, -25, -12, -28, 7, -25, 12, -29))); A('kkB', Object.assign({ pn: 1, roll: 360, ff: 23, ffy: 17, fb: -3, fby: 8, lean: -8, tip: -8 }, AR(7, -29, 13, -35, -7, -29, -13, -35))); A('kkC', W('kkA', { roll: 360, ff: 9, ffy: 11, face: 1, tip: -14 })); A('kkC0', W('kkC', { roll: 0 }));
  A('gbA', Object.assign({ pn: 1, ff: 5, ffy: 4, fb: -5, fby: 6, lean: 0, tip: -16, face: 1 }, AR(8, -36, 10, -46, -4, -36, -4, -46))); A('gbB', Object.assign({ pn: 1, ff: 8, ffy: 13, fb: 0, fby: 12, lean: 6, tip: 6 }, AR(10, -27, 17, -22, 8, -26, 14, -20))); A('gbC', Object.assign({ pn: 1, ff: -5, ffy: 13, fb: -12, fby: 15, lean: 12, tip: 14, face: 2 }, AR(12, -24, 19, -18, 10, -23, 17, -15)));
  A('lpOf', Object.assign({ pn: 1, ff: 7, ffy: 6, fb: -7, fby: 7, lean: -3, tip: 0 }, AR(9, -29, 15, -34, -8, -28, -14, -33))); A('lpLd', Object.assign({ pn: 1, ff: 9, fb: -9, drop: 7, lean: 5, tip: 4 }, AR(10, -21, 17, -19, -7, -22, -13, -20)));
  // CARRY ME: arms out and over backwards; a rest on the way; let go; boots first
  A('cmA', Object.assign({ ff: 4, fb: -4, lean: -5, tip: -12, face: 2, roll: -8 }, AR(9, -28, 17, -31, -7, -28, -15, -31))); A('cmB', Object.assign({ ff: 5, ffy: 2, fb: -3, fby: 1, lean: -2, tip: -8, face: 2, roll: -76 }, AR(8, -31, 13, -39, -6, -31, -10, -39))); A('cmC', Object.assign({ ff: 9, ffy: 8, fb: 0, fby: 1, lean: -1, tip: -14, face: 2, roll: -72 }, AR(6, -34, -1, -39, -5, -33, -4, -40)));
  A('cmD', Object.assign({ ff: 7, ffy: 7, fb: -4, fby: 5, lean: 0, tip: -6, face: 3, roll: -22 }, AR(9, -33, 15, -41, -8, -33, -14, -41))); A('cmE', Object.assign({ ff: 3, ffy: 0, fb: -2, fby: 1, drop: -1, lean: 1, tip: 14, face: 0 }, AR(8, -35, 12, -45, -7, -35, -11, -45))); A('cmF', Object.assign({ ff: 4, ffy: 1, fb: -3, fby: 2, drop: 6, lean: 3, tip: 14, face: 2 }, AR(10, -25, 18, -29, -8, -25, -15, -29)));
  A('cmL', Object.assign({ ff: 9, fb: -9, drop: 9, lean: 5, tip: 8, face: 2 }, AR(10, -18, 15, -12, -7, -20, -13, -18)));
  // TEA BREAK: the pack down, up on it, a cup out of the flask
  const S = { pk: 1, px: -1, py: -14, pa: -90, air: 11.5, drop: 0, ff: 9, ffy: 2, fb: 4, fby: 1, lean: -1, tip: 0 };
  A('teA', Object.assign({ ff: 7, fb: -8, drop: 6, lean: -6, tip: 8, pk: 1, px: -13, py: -24, pa: -40 }, AR(-2, -20, -8, -20, 6, -20, 9, -16))); A('teB', Object.assign({}, S, { air: 16, ffy: 5, fby: 5, lean: -3 }, AR(8, -26, 14, -31, -6, -26, -12, -30))); A('sit', Object.assign({}, S, { cup: 1, fk: 1 }, AR(8, -20, 12, -23, 5, -17, 8, -14)));
  A('pour', Object.assign({}, S, { cup: 1, fk: 2, tip: 14, face: 0 }, AR(8, -18, 13, -19, 8, -28, 15, -32))); A('sip', Object.assign({}, S, { cup: 1, fk: 1, tip: -10, face: 2, lean: -2 }, AR(9, -25, 7, -31, 5, -17, 8, -14)));
  // hit, stuck, dazed, over
  A('mire', Object.assign({ ff: 4, fb: -4, drop: 3, lean: 5, tip: 12, face: 3 }, AR(8, -15, 6, -8, -4, -17, 0, -9))); A('mire2', Object.assign({ ff: 4, fb: -4, drop: 0, lean: -4, tip: -12, face: 2 }, AR(9, -17, 7, -11, -5, -18, -1, -11)));
  A('dazed', Object.assign({ ff: 7, fb: -7, drop: 4, lean: 5, tip: 20, face: 2, pa: 10 }, AR(6, -17, 9, -10, -4, -17, -7, -10))); A('down', Object.assign({ ff: 14, fb: 9, drop: 13.5, lean: -5, tip: -22, face: 1, pa: -8 }, AR(-6, -13, -11, -4, 7, -13, 13, -9))); A('kneel', W('down', {}));
  A('bow', Object.assign({ ff: 6, fb: -6, drop: 2, lean: 6, tip: 24, face: 2 }, AR(9, -30, 3, -38, 5, -20, 8, -24))); A('well', W('down', { tip: -26, rEx: -7, rEy: -20, rHx: -14, rHy: -24, lEx: 7, lEy: -19, lHx: 14, lHy: -23 }));
  A('eat', Object.assign({}, S, { ap: 1, apx: 8, apy: -30, tip: 4, face: 2 }, AR(9, -24, 8, -30, 5, -17, 8, -14))); A('eat2', W('eat', { tip: -2, face: 0, apx: 13, apy: -24, rEx: 9, rEy: -19, rHx: 13, rHy: -23 })); A('see', W('eat2', { face: 3, tip: -8 }));
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, CL_BASE, P[n]); return P;
})();

// ---------------------------------------------------------------- the pack. c: the middle of it. a: its tilt. o: { dg how things hang, fly the kite tail's stream, t, lit, pick }
const clCurve = (a, dir, n, seg, droop, wave, ph) => { const P = [{ x: a.x, y: a.y }]; for (let i = 1; i < n; i++) { const k = i / (n - 1), d = (dir + (90 - dir) * droop * k + wave * Math.sin(ph + i * 0.9)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * seg, y: P[i - 1].y + Math.sin(d) * seg }); } return P; };
function clPack(c, a, R, o = {}) {
  const s = CL_K, co = Math.cos(a * D2R), si = Math.sin(a * D2R), at = (x, y) => { x += 10; return { x: c.x + (x * co - y * si) * s, y: c.y + (x * si + y * co) * s }; }, dg = o.dg || 0, cb = o.cb || 0, hang = (h, l, k = 1) => ({ x: h.x + Math.sin(dg * k * D2R) * l, y: h.y + Math.cos(dg * k * D2R) * l }), t = o.t || 0;
  const box = (x0, y0, x1, y1, r, Q, b) => { prPart(); prPoly([at(x0 + r, y0), at(x1 - r, y0), at(x1, y0 + r), at(x1, y1 - r), at(x1 - r, y1), at(x0 + r, y1), at(x0, y1 - r), at(x0, y0 + r)], Q, b); };
  prPart(); prCap(at(-21, -20), at(1, -20), 4.6 * s, 4.6 * s, R.roll); for (const x of [-16, -4]) { jgFold(at(x, -25), at(x, -15), R.strap.m); jgFold(at(x + 0.8, -25), at(x + 0.8, -15), R.strap.d); } prPart(); prEll(at(1.5, -20), (2.2 + 2.2 * Math.abs(si)) * s, (4.4 - 1.4 * Math.abs(si)) * s, R.roll); prDot(at(1.5, -20), R.roll.d); prDot(at(1.5, -21.4), R.roll.d); prDot(at(2, -18.8), R.roll.d);
  { const top = at(-24, -42); prPart(); prCap(at(-17, 12), top, 1, 0.8, R.wood); const dir = lerp(148, 182, o.fly || 0); prPart(); prRibbon(clCurve(top, dir - dg * 0.4, 9, 3.4, lerp(0.5, 0.08, o.fly || 0), 13, t * (4 + 6 * (o.fly || 0))), 2.6, 1, R.glow, { phase: t * 3 }); }
  { const h = at(-20, -9), q = hang(h, 8, 0.7); prPart(); prEll(q, 5.6 * s, 6.6 * s, R.shell); for (const y of [-3.5, 1, 5.5]) jgFold(jgAt(q, -7, y), jgAt(q, 7, y - 1.4), R.shell.d); jgFold(jgAt(q, -4, -6), jgAt(q, 2, -7.4), R.shell.h); }
  { const h = at(-19, 2), B = clOn(cb, 'bigBreakfast') ? 1.75 : 1, q = hang(h, 11 + (B > 1 ? 3 : 0)); prPart(); prNoRim(); prCap(h, q, 0.6, 0.6, R.pot); prPart(); prEll(q, 4.3 * s * B, 4.4 * s * B, R.pot); jgFold(jgAt(q, -4 * B, -3 * B), jgAt(q, B, -4.4 * B), R.pot.h); if (B > 1) { prPart(); prEll(q, 4.6, 4.2, R.white); prPart(); prNoRim(); prEll(jgAt(q, 0.6, 0), 1.9, 1.8, R.gold); } }
  if (clOn(cb, 'longStraps')) for (const [x, d, f] of [[-15, 164, 0], [-3, 140, 1.7]]) { prPart(); prRibbon(clCurve(at(x, 13), d - dg * 0.5 - 20 * (o.fly || 0), 9, 4.4, lerp(0.35, 0.05, o.fly || 0), 9, t * 5 + f), 1.8, 1.5, R.flap, { phase: f }); }
  if (clOn(cb, 'heavyReading')) { box(-28.5, -7, -18.5, 13, 1.4, R.blue, 0.8); jgFold(at(-26.8, -6), at(-26.8, 12), R.blue.d); prPart(); prNoRim(); prPoly([at(-28, 11.4), at(-19, 11.4), at(-19, 13.4), at(-28, 13.4)], R.white); prPart(); prNoRim(); prCap(at(-29, 1), at(-18, 1), 0.9, 0.9, R.strap); prPart(); prNoRim(); prEll(at(-23.5, -3), 1.7, 1.7, R.gold); }
  if (o.pick !== false) { const p0 = at(-21.5, 13), p1 = at(-19, -15); prPart(); prCap(p0, p1, 1, 1, R.wood); prPart(); prPoly([at(-23, -16.5), at(-19, -17), at(-13.5, -13), at(-18, -13.8)], R.steel); }
  box(-19, -15, 0, 15, 4, R.pack, 0.7); jgFold(at(-13, -13), at(-13, 14), R.pack.d); jgFold(at(-6, -13), at(-6, 14), R.pack.d);
  box(-20, -16, 0.5, -5, 4, R.flap, 0.6); for (const x of [-14.5, -5]) { prPart(); prNoRim(); prCap(at(x, -12), at(x, -1), 0.9, 0.9, R.strap); prPart(); prNoRim(); prEll(at(x, -2), 1.6, 1.6, R.gold); }
  box(-17, 3, -2, 13.5, 3, R.flap, 0.7); jgFold(at(-15.5, 6), at(-3.5, 6), R.flap.d); prPart(); prNoRim(); prEll(at(-9.5, 7), 1.3, 1.3, R.gold);
  { const q = at(-12, -26.5), up = a - 90; prPart(); prPoly([at(-14.5, -28), at(-9.5, -28), at(-10.2, -24.4), at(-13.8, -24.4)], R.clay); for (const [d, l] of (clOn(cb, 'roomToGrow') ? [[-62, 11], [-34, 15], [0, 19], [36, 15], [64, 11]] : [[-36, 8], [0, 10.5], [38, 8]])) { const r = (up + d + dg * 0.5) * D2R, b0 = at(-12, -28), b = { x: b0.x + Math.cos(r) * l, y: b0.y + Math.sin(r) * l }; prPart(); prCap(b0, b, 0.7, clOn(cb, 'roomToGrow') ? 2.3 : 1.7, R.leaf); if (d === 0 && clOn(cb, 'roomToGrow')) { for (const [m, n] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { prPart(); prNoRim(); prEll(jgAt(b, m, n), 2.2, 2.2, R.red); } prPart(); prNoRim(); prEll(b, 1.7, 1.7, R.gold); } } void q; }
  if (clOn(cb, 'earlyStart')) { const r = o.rg ? 1.4 * Math.sin(t * 90) : 0, q = jgAt(at(-2.5, -28.5), r, o.rg ? -1.5 : 0); for (const x of [-3.2, 3.2]) { prPart(); prNoRim(); prEll(jgAt(q, x, -4.6), 2.3, 2, R.gold); } prPart(); prEll(q, 5, 5, R.red); prPart(); prNoRim(); prEll(q, 3.4, 3.4, R.white); jgFold(q, jgAt(q, 0, -2.4), R.dark.d); jgFold(q, jgAt(q, 1.8, 0.6), R.dark.d); }
  if (clOn(cb, 'looseCoins')) { const h = at(-14, -17), q = hang(h, 6, 1.4); prPart(); prNoRim(); prCap(h, q, 0.5, 0.5, R.strap); prPart(); prEll(jgAt(q, 0, 2), 4.6, 4.8, R.white); prPart(); prNoRim(); prCap(jgAt(q, -2, -1.6), jgAt(q, 2, -1.6), 0.9, 0.9, R.strap); for (const [x, y] of [[-2.2, -3], [1.8, -3], [0, -4.6]]) { prPart(); prNoRim(); prEll(jgAt(q, x, y), 1.9, 1.9, R.gold); } }
  if (clOn(cb, 'extraBounce')) { const q = jgAt(at(-14.5, -27), 0, 0), sw = clamp(dg * 0.12, -5, 5); let P = q; for (let i = 1; i <= 6; i++) { const n = { x: q.x + (i % 2 ? 3 : -3) + sw * i / 6, y: q.y - i * 1.9 }; prPart(); prNoRim(); prCap(P, n, 0.8, 0.8, R.steel); P = n; } prPart(); prEll({ x: q.x + sw, y: q.y - 14 }, 3.2, 3.1, R.leaf); }
  { const N = clOn(cb, 'nightLight') ? 1.6 : 1, h = N > 1 ? at(-21, -25) : at(2, -9), q = hang(h, 9); prPart(); prNoRim(); prCap(h, jgAt(q, 0, -3), 0.5, 0.5, R.strap); prPart(); prPoly([jgAt(q, -3 * N, -2.4), jgAt(q, 3 * N, -2.4), jgAt(q, 2.5 * N, 4.4 * N), jgAt(q, -2.5 * N, 4.4 * N)], N > 1 ? R.strap : R.gold); prPart(); prNoRim(); prEll(jgAt(q, 0, N > 1 ? 2.2 : 1), 2 * N, 2.4 * N, N > 1 ? R.gold : R.glow); prDot(jgAt(q, 0, N > 1 ? 2 : 1), N > 1 ? R.white.h : R.glow.h); if (N > 1) { prDot(jgAt(q, 1, 2), R.white.h); prDot(jgAt(q, 0, 3), R.white.h); } }
  // the charms: their boons, on strings along the edge of the flap
  const CH = ['red', 'glow', 'gold', 'blue', 'white', 'red', 'glow']; for (let i = 0; i < (o.charms == null ? 6 : o.charms); i++) { const q = hang(at(-19 + i * 3.7, -4.6), 3.4 + (i % 2), 1.3); prPart(); prNoRim(); if (i % 3 === 0) prPoly([jgAt(q, 0, -1.9), jgAt(q, 2.1, 0.6), jgAt(q, 0, 3.4), jgAt(q, -2.1, 0.6)], R[CH[i]]); else if (i % 3 === 1) prEll(jgAt(q, 0, 0.6), 1.8, 1.8, R[CH[i]]); else prCap(jgAt(q, 0, -0.8), jgAt(q, 0, 2.6), 1, 1, R[CH[i]]); }
  return at;
}
// a bottle: 1 a bomb, round and green with a fuse; 2 a potion; 3 the potion, empty
function clBottle(h, ang, kind, R) {
  const at = jgAx(h, ang), G = kind === 1 ? R.glow : kind === 2 ? R.red : R.shell; prPart(); if (kind === 1) { prEll(at(3.4), 3.6, 3.6, G); prDot(at(4.6, -1.4), R.glow.h); } else { prCap(at(0.6), at(5), 2.5, 2.4, G); prDot(at(4, -1.2), G.h); }
  prPart(); prNoRim(); prCap(at(6.6), at(9), 1.1, 1, R.shell); prPart(); prNoRim(); if (kind !== 3) prCap(at(9.6), at(10.4), 1.1, 1.1, R.wood); if (kind === 1) { prDot(at(11.6, 0.6), R.strap.m); prDot(at(12.6, 1.2), R.fire.l); prDot(at(13.4, 1.4), R.fire.h); }
}
// the pick: an ash handle, a long point one way and a blade the other
function clPick(h, ang, R) { const at = jgAx(h, ang); prPart(); prCap(at(-4), at(15), 1.1, 1, R.wood); prPart(); prNoRim(); prCap(at(-3), at(0), 1.3, 1.3, R.scarf); prPart(); prPoly([at(13, 6.5), at(12, 0.5), at(13, -8.5), at(17, -3), at(17.4, 2.4)], R.steel); prLine(at(15.4, -4.6), at(16, 3), R.glow.m, true); prLine(at(16.4, -3), at(16.8, 2), R.steel.h, true); return at; }
// a picture of the pack for when it's in the air by itself, one for every 10 degrees
const CL_PICS = new Map(); let CL_PICB = 0;
function clPackPic(a, dg) {
  a = ((Math.round(a / 10) * 10) % 360 + 360) % 360; dg = Math.round(dg / 15) * 15; const key = a + '|' + dg + '|' + CL_PICB; let P = CL_PICS.get(key); if (P) return P; castRamps(CLB); prBegin(-84, -84, 84, 84); clPack({ x: 0, y: 0 }, a, CLB.R, { dg, fly: 0.8, cb: CL_PICB }); prOutline();
  const c = document.createElement('canvas'); c.width = PR.w; c.height = PR.h; const g = c.getContext('2d'), I = g.createImageData(PR.w, PR.h), D = new Uint32Array(I.data.buffer); for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) D[y * PR.w + x] = PR.col[y * PR.SW + x]; g.putImageData(I, 0, 0); P = { c, ox: PR.ox, oy: PR.oy }; CL_PICS.set(key, P); return P;
}
function clPackShow(q, x, y, a, dg, fl = 1) { const P = clPackPic(a, dg); q.imageSmoothingEnabled = false; q.save(); q.translate(Math.round(x), Math.round(y)); if (fl > 0.5) q.scale(-1, 1); q.drawImage(P.c, P.ox, P.oy); q.restore(); }

// ---------------------------------------------------------------- weight. Two pendulums, stepped 60 times a second: the pack against their back, and everything tied to the pack
function clWeigh(v, p, t) {
  if (v.clSpun) { v.clW = null; return; }
  let S = v.clW; const X = v.x, Y = v.y + (v.lift || 0), m = p.fl > 0.5 ? -1 : 1; if (!S || t < S.t - 1e-6 || t - S.t > 0.5 || Math.hypot(X - S.x, Y - S.y) > 90) S = v.clW = { t, x: X, y: Y, vx: 0, vy: 0, a: 0, da: 0, d: 0, dd: 0, m };
  const n = Math.min(30, Math.floor((t - S.t) * 60 + 1e-6)); if (n > 0) {
    const vx = (X - S.x) / n, vy = (Y - S.y) / n, ax = (vx - S.vx) / n, ay = (vy - S.vy) / n; if (S.m !== m) { S.m = m; S.da += 3.4; S.dd += 6; S.a = -S.a * 0.4; S.d = -S.d; }          // (turned round: it comes round after them)
    for (let i = 0; i < n; i++) { S.da += -0.022 * S.a - 0.13 * S.da + 1.5 * ax * m; S.a = clamp(S.a + S.da, -26, 26); S.dd += -0.034 * S.d - 0.05 * S.dd - 3.2 * ax * m * (1 + 0.2 * Math.abs(ay)) + 0.9 * ay * (S.d >= 0 ? 1 : -1); S.d = clamp(S.d + S.dd, -75, 75); }
    S.x = X; S.y = Y; S.vx = vx; S.vy = vy; S.t += n / 60;
  }
  p.pa += Math.round(S.a / 3) * 3; p.dg += Math.round(S.d / 6) * 6; p.fly = Math.max(p.fly || 0, Math.round(clamp(Math.hypot(S.vx, S.vy) / 4, 0, 1) * 4) / 4);
}
const CL_SN = 6, CL_SL = 3.6, clBackAt = (p, G) => ({ x: -16 + G.lean * 0.85, y: G.sR.y + 3 }), clNape = (p, G) => ({ x: G.sR.x - 5, y: G.sR.y - 1 });

ART.climber = {
  get rest() { const v = clVis(); return v && v.u.clOff ? 'free' : 'idle'; }, mirror: true, wonPose: 'bow', poses: CL_POSES, hz: 60, face: { x: 1, y: -34 }, hitX: 3, hitY: 22, tall: 60, mass: 1.7, stride: 0,
  get front() { const v = clVis(); return v && v.clG > 0.5 ? 40 : 6; },
  shoulder: p => castRig(CLB, p).sR, hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 12 }),
  idle(p, t, id) {
    castBreath(p, t, id); const v = clVis(); if (!v || v.u.broken || v.u.down || v.u.clTea || v.u.clStuck) return;
    // from one shoulder to the other, a hitch of the straps, and now and then an apple gets away from them: off the boot, and back
    const w = Math.sin(t * 1.15 + id); p.pa += 2.5 * w; p.lean += 1.1 * w; p.tip -= 2 * w; const q = (t + id * 3) % 13, h = castBump(q, 3.2, 4.0, 0.16, 0.24); p.drop -= 2.5 * h; p.rHy -= 3 * h; p.lHy -= 3 * h; p.pa -= 5 * h;
    if (q > 7 && q < 9.4) { const k = q - 7, a = k < 0.5 ? { x: lerp(-4, 11, k / 0.5), y: -50 + 45 * Math.pow(k / 0.5, 2) } : k < 1.15 ? { x: lerp(11, 12, (k - 0.5) / 0.65), y: lerp(-5, -26, (k - 0.5) / 0.65) - 60 * (k - 0.5) / 0.65 * (1 - (k - 0.5) / 0.65) } : null, up = castBump(k, 0.24, 0.8, 0.2, 0.24); p.ap = k < 1.9 ? 1 : 0; p.ffy += 8 * up; p.ff += 5 * up; const hd = castBump(k, 0.75, 2.2, 0.3, 0.3); p.rEx = lerp(p.rEx, 9, hd); p.rEy = lerp(p.rEy, -20, hd); p.rHx = lerp(p.rHx, 12, hd); p.rHy = lerp(p.rHy, -25, hd); if (k > 0.1 && k < 0.9) p.face = 3; else if (k > 1.2) p.face = 2; p.tip += k < 0.6 ? 8 * castBump(k, 0.05, 0.7, 0.1, 0.1) : -4 * hd; const A = a || { x: p.rHx + 1, y: p.rHy - 2 }; p.apx = A.x; p.apy = A.y; }
  },
  state(v, p, t, a) {
    if (v.u.broken && !v.u.down && !a) { for (const c of ['lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'drop', 'pa']) p[c] = CL_POSES.dazed[c] + (c === 'tip' ? 4 * Math.sin(t * 2.6) : c === 'lean' ? 3 * Math.sin(t * 1.7) : c === 'pa' ? 7 * Math.sin(t * 1.7 - 0.6) : 0); p.face = 2; }
    if (typeof clState === 'function') clState(v, p, t, a);          // (climber-fx.js: where they are, the pack swung or thrown, running feet, sitting, sinking)
    clWeigh(v, p, t); const G = castRig(CLB, p); v.clR = jgWorld(v, p, G.hand); v.clFt = [jgWorld(v, p, G.front.F), jgWorld(v, p, G.back.F)]; v.clHd = jgWorld(v, p, { x: G.headX + 8, y: G.headY + 9 }); v.clPk = jgWorld(v, p, clPackAt(p, G));
    jgAngles(v, p, jgChain(v, 'clSc', jgWorld(v, p, clNape(p, G)), CL_SN, CL_SL, t, { drag: 0.9, g: 0.1, wind: 0.05 }), 's', CL_SN);
  },
  draw(p, st, o = {}) {
    const ch = castRamps(CLB), R = CLB.R, G = castRig(CLB, p), f = clamp(Math.round(p.face || 0), 0, 4), T = o.t || 0, front = p.pf > 0.5, K = clPackAt(p, G), on = p.pk < 0.5, shown = p.pn < 0.5; prBegin(-150, -150, 150, 60);
    const cb = Math.round(p.cb || 0), pack = () => clPack(K, p.pa, R, { dg: p.dg, fly: p.fly, t: p.wt || 0, pick: p.ax < 0.5, cb, rg: p.rg > 0.5 }); if (shown && !front) pack();
    { const S = jgStrand(clNape(p, G), p, 's', CL_SN, CL_SL); prPart(); prRibbon(S, 2.3, 2, R.scarf, { phase: 0.4 }); prPart(); prRibbon(S.slice(0, 6).map((q, i) => ({ x: q.x + i * 0.7, y: q.y + 1.2 + i * 0.9 })), 2.2, 1.7, R.scarf, { phase: 1.8 }); }
    castArm(G.sL, G.elL, G.handL, R.darkF, R.skinF, 1.6);
    for (const [L, far] of [[G.back, 1], [G.front, 0]]) {          // (shorts, a bare knee, a white sock, and boots that don't match)
      const kn = jgMix(L.H, L.K, 0.62), sk = jgMix(L.K, L.F, 0.34), B = far ? R.bootF : R.boot; prPart(); prCap(L.H, L.K, 2.2, 1.8, far ? R.skinF : R.skin); prPart(); prCap(L.K, L.F, 1.9, 1.5, far ? R.skinF : R.skin); prPart(); prCap(L.H, kn, 2.9, 2.7, far ? R.darkF : R.dark);
      prPart(); prCap(clOn(cb, 'thickSocks') ? jgMix(L.K, L.F, 0.16) : sk, jgMix(L.K, L.F, 0.72), clOn(cb, 'thickSocks') ? 3.1 : 2.1, clOn(cb, 'thickSocks') ? 2.8 : 2, clOn(cb, 'thickSocks') ? R.red : R.sock); prPart(); prCap(jgMix(L.K, L.F, 0.74), jgAt(L.F, 0, -0.4), 2.2, 2, B); prPart(); prCap(jgAt(L.F, -0.6, 0), jgAt(L.F, 3, 0.4), 1.7, 1.4, B); prDot(jgAt(L.F, -1.4, 1), B.d); if (clOn(cb, 'hotSoles')) for (let i = -2; i < 5; i++) prDot(jgAt(L.F, i, 1.7), i > -1 && i < 3 ? R.fire.h : R.fire.l);
    }
    castTorso(CLB, G, CLB.torso, ch);
    // the poncho: a soft bell over the arms, white zigzags round the hem and a line of the ember's green. The hem swings as everything else does
    { const n = { x: G.lean, y: G.sR.y - 1 }, h = { x: clamp(p.dg * 0.05, -3, 3), y: G.hipY + 2 }, w = 11.5, li = -Math.min(4, Math.abs(p.dg) * 0.05), P = [jgAt(n, -5, 0), jgAt(n, 5, 0), jgAt(h, w - 1, -3 + li), jgAt(h, w - 3, li), jgAt(h, 0, 2.5), jgAt(h, -w + 2, li), jgAt(h, -w, -3 + li)];
      prPart(); prPoly(P, R.cloth, 1); jgFold(jgAt(n, -2, 4), jgAt(h, -5, 0), R.cloth.m); jgFold(jgAt(n, 2, 4), jgAt(h, 5, 0), R.cloth.m); jgFold(jgAt(n, 0, 4), jgAt(h, 1, 1), R.cloth.h);
      for (let i = -w + 2; i <= w - 2; i++) { const y = -3 + (1 - Math.abs(i) / w) * 2.6 + li * Math.abs(i) / w + (Math.abs(Math.round(i)) % 4 < 2 ? 0 : -1); prDot(jgAt(h, i, y), R.white.l); prDot(jgAt(h, i, y - 4), R.glow.m); }
      if (on && shown) for (const s of [-4.5, 4.5]) { prPart(); prNoRim(); prCap(jgAt(n, s, 1), jgAt(n, s + (s > 0 ? 1.6 : 0.5), 10), 1.3, 1.2, R.flap); } }
    if (clOn(cb, 'badInfluence')) { const h = { x: G.lean * 0.4 + 6, y: G.hipY + 1 }; for (const [x, R2] of [[-2.2, R.red], [1.6, R.glow]]) { prPart(); prNoRim(); prCap(jgAt(h, x, -1), jgAt(h, x, -5), 1.5, 1.2, R2); prDot(jgAt(h, x, -6.4), R.wood.l); } prPart(); prPoly([jgAt(h, -5, -2.6), jgAt(h, 5, -2.6), jgAt(h, 4.2, 5), jgAt(h, -4.2, 5)], R.red); jgFold(jgAt(h, -4, 0.4), jgAt(h, 4, 0.4), R.red.d); prDot(jgAt(h, 0, 1), R.gold.h); prDot(jgAt(h, 0, 2), R.gold.l); }
    if (p.ax > 0.5) clPick(G.hand, p.wa, R);
    for (const [s, e, q] of [[G.sL, G.elL, G.handL], [G.sR, G.elR, G.hand]]) { prPart(); prCap(jgMix(s, e, 0.75), e, 1.8, 1.7, R.dark); prPart(); prCap(e, q, 1.7, 1.5, R.dark); prPart(); prNoRim(); prEll(q, 1.8, 1.7, R.skin); }
    { const n = { x: G.lean, y: G.sR.y - 1 }; for (const [x, y, r] of [[-5, 1, 3], [5, 1, 3], [0, 2.4, 3.6]]) { prPart(); prNoRim(); prEll(jgAt(n, x, y), r + 0.8, r * 0.78, R.scarf); } }
    prPart(); prArtRot((p.hf > 0.5 ? CL_HEADR : clOn(cb, 'stubborn') ? CL_HEADB : CL_HEADS)[f], ch, G.headX, G.headY - 2, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (p.fk > 0.5) { const q = G.handL, r = p.fk > 1.5 ? 62 : -90, at = jgAx(q, r); prPart(); prCap(at(-3), at(5), 2.4, 2.4, R.blue); prPart(); prNoRim(); prCap(at(6.4), at(8), 1.3, 1.2, R.steel); }
    if (p.cup > 0.5) { const q = jgAt(G.hand, 2, -1); prPart(); prPoly([jgAt(q, -2.4, -2.4), jgAt(q, 2.4, -2.4), jgAt(q, 1.8, 2.4), jgAt(q, -1.8, 2.4)], R.steel); jgFold(jgAt(q, -1.6, -2), jgAt(q, 1.6, -2), R.leaf.l); }
    if (p.bt > 0.5) clBottle(jgAt(G.hand, 1, -1), p.ba, Math.round(p.bt), R);
    if (p.cd > 0.5) { const q = jgAt(jgMix(G.hand, G.handL, 0.5), 2, -5), k = 0.16; prPart(); prPoly([jgAt(q, -5, -6 + 5 * k), jgAt(q, 5, -6 - 5 * k), jgAt(q, 5, 7 - 5 * k), jgAt(q, -5, 7 + 5 * k)], R.white); prPart(); prNoRim(); prEll(jgAt(q, 0, -0.6), 2.3, 2.3, R.glow); jgFold(jgAt(q, -3, 4.4), jgAt(q, 3, 3.6), R.white.m); prPart(); prNoRim(); prEll(G.handL, 1.8, 1.7, R.skin); }
    if (p.ap > 0.5) { const q = { x: p.apx, y: p.apy }; prPart(); prEll(q, 2.7, 2.6, R.red); prDot(jgAt(q, -0.6, -1), R.red.h); prDot(jgAt(q, 0.6, -3), R.leaf.l); }
    if (shown && front) { pack(); if (p.nk < 0.5) for (const [e, q] of [[G.elL, G.handL], [G.elR, G.hand]]) { prPart(); prCap(e, q, 1.7, 1.5, R.dark); prPart(); prNoRim(); prEll(q, 1.8, 1.7, R.skin); } }
    if (p.st > 0.5) { const q = jgMix(G.hand, G.handL, 0.5), k = K, d = Math.hypot(k.x - q.x, k.y - q.y) || 1, e = { x: k.x - (k.x - q.x) / d * 15, y: k.y - (k.y - q.y) / d * 15 }; prPart(); prNoRim(); prCap(q, e, 0.9, 1.2, R.flap); }          // (the one strap it's swung by)
    void T; const sk = Math.round(p.sk || 0); if (sk > 0) for (let y = Math.max(0, -PR.oy - sk); y < PR.h; y++) for (let x = 0; x < PR.w; x++) PR.col[y * PR.SW + x] = 0;          // (what's under the ground isn't drawn)
    sprKeep(st, true, o.tint, '#e4ffc8');
  },
};
function clPackAt(p, G) { const B = clBackAt(p, G), k = clamp(p.pk, 0, 1); return { x: lerp(B.x, p.px, k), y: lerp(B.y, p.py, k) }; }
if (typeof smoothArt === 'function') smoothArt(ART.climber, {});
