'use strict';
// THE JUGGLER's body (plan 72, look B, the Tumbler): an acrobat. Plum hair in one very long high tail, a sleeveless wrap top, wide
// striped trousers tied at the ankle, bare feet, coral wraps and a coral sash. Drawn as the other bosses are: head and torso in pixel
// letters, the rest in code, facing the party (+x), every pose fl 1. No mouth. Also here: the eight objects (jgThing), drawn once for each
// angle and kept. What the objects do in the air, and every move's own effects: juggler-fx.js. The rules: juggler-moves.js.
//
// Extra channels:  roll  the whole body turned, degrees, + is forward (the handstand, the cartwheel, the flips), about piv above the feet
//   run  legs running on the distance covered     wh  the one wheel under them, wr how far it has turned     face  0 eyes on them, 1 up, 2 shut, 3 wide
//   bx  in the trunk (1: only bare feet, hands and maybe eyes show), lid how far it is up, pk eyes in the gap, lg how far it is up on her feet, sq pressed down
//   jy   the whole body off the floor     (set by state)  t0..t6, s0..s4  the way each piece of the hair's tail and of the sash points

const jgMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), jgAt = (a, x, y) => ({ x: a.x + x, y: a.y + y }), jgFold = (a, b, c) => prLine(a, b, c, true);
const jgAx = (o, ang) => (k, s = 0) => { const a = ang * D2R; return { x: o.x + Math.cos(a) * k - Math.sin(a) * s, y: o.y + Math.sin(a) * k + Math.cos(a) * s }; };
const JG_HAIR = ['#1a0c24', '#341a48', '#57307a', '#8a54b0', '#cc9ce4'];
const JGB = { hip: 20, sh: 11.4, thigh: 9.4, shin: 9.8, headUp: 30,
  pal: { s: '#a8684c', S: '#dca078', T: '#f0c49c', a: '#5a3024', e: '#1a0c14', w: '#ffffff', x: '#d87c60', i: '#f4a028', 1: '#1a0c24', 2: '#341a48', 3: '#57307a', 4: '#8a54b0', 5: '#cc9ce4',
    c: '#0c0814', C: '#1c1430', d: '#30244e', D: '#524078', r: '#8c1c38', R: '#f45c70', G: '#f0c048', W: '#fbf2e4', J: '#cfc0b8' },
  ramps: { coral: ['#5a1028', '#b02848', '#f45c70', '#ffb4ac'], cream: ['#8a7a80', '#cfc0b8', '#fbf2e4', '#ffffff'], ink: ['#0c0814', '#1c1430', '#30244e', '#524078'], inkF: ['#080510', '#140e22', '#221a38', '#3a2e58'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'],
    wood: ['#24120c', '#5a321c', '#94602c', '#d0984c'], steel: ['#2c3048', '#6c789c', '#c4d0e8', '#ffffff'], skin: ['#5a3024', '#a8684c', '#dca078', '#f0c49c'], skinF: ['#42221a', '#845038', '#b07c5c', '#c89c7c'] } };
const JG_EYES = { 0: ['.223SeeSSSSeeS....', '.2.3SiwSSSSiwS....', '...sSiiSSSTiiS....'], 1: ['.223SiwSSSSiwS....', '.2.3SiiSSSSiiS....', '...sSSSSSSTSSS....'], 2: ['.223SSSSSSSSSS....', '.2.3SeeSSSSeeS....', '...sSSSSSSTSSS....'], 3: ['.223SwwSSSSwwS....', '.2.3SiwSSSSiwS....', '...sSwwSSSTwwS....'] };
const JG_HEAD = ['......333.........', '....RR4443........', '...RrR34443.......', '..333344454433....', '..3344455554443...', '.33445544444443...', '.33444433444433...', '.3344S33443S443...', '.2344SS334SS443...', '.2334SSS3SSS4S3...', '.233SSSSSSSSSS3...', 0, 1, 2, '...sSxSSSSSxSs....', '....asSSSSSSs.....', '......asSSs.......', '.......sSSs.......'];
const JG_HEADS = [0, 1, 2, 3].map(f => JG_HEAD.map(r => (typeof r === 'number' ? JG_EYES[f][r] : r)));
JGB.torso = ['.....1sSSs1.....', '...12RSSSSR21...', '...123RSSR321...', '...1233RWR321...', '...12333RW321...', '...123333RW21...', '...1234433RW1...', '...1234443321...', '...1234443321...', '..rRRRRRRRRRRr..', '..rRRRRRRRRRRr..', '..rRRGRRRRRRRr..', '...12333333321..', '..123344443321..', '..123344443321..', '.1233443.344321.'].map((r, i) => (i > 0 && i < 9 || i > 11 ? r : r).replace(/[1234]/g, c => ({ 1: 'c', 2: 'C', 3: 'd', 4: 'D' }[c])));

// ---------------------------------------------------------------- poses
const JG_BASE = { fl: 1, face: 0, roll: 0, piv: 27, run: 0, wh: 0, wr: 0, jy: 0, bx: 0, lid: 0, pk: 0, lg: 0, sq: 0 };
const JG_POSES = (function () {
  const P = {}, A = (n, o) => { P[n] = o; }, W = (n, o) => Object.assign({}, P[n], o);
  A('idle', { ff: 7, fb: -6, lean: 1, tip: 0, rEx: 12, rEy: -26, rHx: 17, rHy: -33, lEx: -9, lEy: -24, lHx: -15, lHy: -29 }); P.home = Object.assign({}, P.idle);
  A('ready', W('idle', { drop: 1 })); A('hover', W('idle', { face: 0 })); A('parry', { ff: 9, fb: -8, drop: 4, lean: -3, tip: 4, rEx: 5, rEy: -27, rHx: 11, rHy: -36, lEx: 1, lEy: -27, lHx: 8, lHy: -34 });
  A('hurt', { ff: 5, fb: -9, drop: 2, lean: -7, tip: -16, rEx: 8, rEy: -33, rHx: 13, rHy: -43, lEx: -11, lEy: -32, lHx: -18, lHy: -40, face: 3 });
  A('bow', { ff: 9, fb: -8, drop: 3, lean: 9, tip: 34, rEx: 5, rEy: -20, rHx: 11, rHy: -14, lEx: -9, lEy: -26, lHx: -18, lHy: -29, face: 2 });
  // standing on one leg, wrists loose, and a flick for each: under, flat, over, or with both hands. 1 the near hand, 2 the far one
  const w = { ff: 6, ffy: 11, fb: -1, lean: 0, tip: -4, rEx: 9, rEy: -25, rHx: 14, rHy: -31, lEx: -8, lEy: -24, lHx: -13, lHy: -29 }; A('wReady', w);
  const both = { ff: 9, ffy: 0, fb: -7 };
  A('wu1a', W('wReady', { lean: -2, rEx: -1, rEy: -21, rHx: 1, rHy: -12, tip: 2, drop: 2 })); A('wu1b', W('wReady', { lean: 3, rEx: 8, rEy: -31, rHx: 13, rHy: -43, tip: -10, face: 1, drop: -1, ffy: 13 }));
  A('wu2a', W('wReady', { lean: -1, lEx: -3, lEy: -20, lHx: 2, lHy: -12, tip: 2, drop: 2 })); A('wu2b', W('wReady', { lean: 3, lEx: 7, lEy: -31, lHx: 13, lHy: -42, tip: -10, face: 1, drop: -1, ffy: 13 }));
  A('wf1a', Object.assign(W('wReady', both), { lean: -5, rEx: -11, rEy: -30, rHx: -16, rHy: -37, tip: -4, drop: 2 })); A('wf1b', Object.assign(W('wReady', both), { ff: 14, lean: 7, rEx: 7, rEy: -29, rHx: 18, rHy: -30, tip: 6, drop: 4, lHx: -16, lHy: -24 }));
  A('wf2a', Object.assign(W('wReady', both), { lean: -4, lEx: -10, lEy: -29, lHx: -15, lHy: -36, tip: -4, drop: 2 })); A('wf2b', Object.assign(W('wReady', both), { ff: 14, lean: 7, lEx: 8, lEy: -28, lHx: 18, lHy: -29, tip: 6, drop: 4, rEx: -4, rEy: -24, rHx: -10, rHy: -20 }));
  A('wo1a', W('wReady', { lean: -4, rEx: -7, rEy: -39, rHx: -12, rHy: -47, tip: -12, face: 1 })); A('wo1b', Object.assign(W('wReady', both), { ff: 12, lean: 6, rEx: 7, rEy: -35, rHx: 17, rHy: -37, tip: 4, drop: 2 }));
  A('wo2a', W('wReady', { lean: -4, lEx: -5, lEy: -39, lHx: -9, lHy: -48, tip: -12, face: 1 })); A('wo2b', Object.assign(W('wReady', both), { ff: 12, lean: 6, lEx: 8, lEy: -34, lHx: 17, lHy: -36, tip: 4, drop: 2 }));
  for (const n of ['1', '2']) { A('wb' + n + 'a', Object.assign(W('wReady', both), { drop: 8, lean: 4, tip: 12, rEx: 4, rEy: -20, rHx: 9, rHy: -11, lEx: 5, lEy: -19, lHx: 12, lHy: -11 })); A('wb' + n + 'b', Object.assign(W('wReady', both), { drop: -2, lean: -3, tip: -18, rEx: 3, rEy: -41, rHx: 7, rHy: -51, lEx: 7, lEy: -40, lHx: 12, lHy: -50, face: 1 })); }
  A('wLook', W('wReady', Object.assign({}, both, { tip: -18, face: 1, rHx: 18, rHy: -40, rEy: -29, lHx: -17, lHy: -36, lean: -2 })));
  // OFF THE TOP: down onto the hands and up. The legs do the throwing: b bent, k kicked straight
  const up = { roll: 180, tip: -20, face: 0, rEx: 5, rEy: -45, rHx: 6, rHy: -58, lEx: -1, lEy: -45, lHx: -4, lHy: -58, piv: 29.5, drop: 0, ff: 5, ffy: 6, fb: -5, fby: 6 };
  A('hDip', Object.assign({}, both, { drop: 7, lean: 8, tip: 14, rEx: 8, rEy: -26, rHx: 14, rHy: -20, lEx: 9, lEy: -25, lHx: 17, lHy: -20 })); A('hReach', Object.assign({}, up, { roll: 62, ff: 9, fb: -10, ffy: 0, fby: 5, tip: 0 }));
  A('hUp', up); for (const [n, a, b] of [['1', 'ff', 'fb'], ['2', 'fb', 'ff']]) { A('hB' + n, Object.assign({}, up, { [a]: n === '1' ? 2 : -2, [a + 'y']: 16, [b]: n === '1' ? -9 : 9, [b + 'y']: 2, lean: n === '1' ? -2 : 2 })); A('hK' + n, Object.assign({}, up, { [a]: n === '1' ? 9 : -4, [a + 'y']: -1, [b]: n === '1' ? -10 : 10, [b + 'y']: 9, lean: n === '1' ? 3 : -1 })); }
  A('hHold', Object.assign({}, up, { ff: 1, ffy: 0, fb: -11, fby: 12, tip: -26, face: 0, lean: 0 })); A('hOff', Object.assign({}, up, { roll: 360, ff: 9, fb: -7, ffy: 0, fby: 0, drop: 5, lean: 2, tip: 6, rEy: -40, rHy: -48, lEy: -40, lHy: -48 })); A('hOff0', W('hOff', { roll: 0 }));
  // CATCH THIS: the run, the cartwheel past the end of the row, and back over the top of them all
  A('rA', { run: 1, ff: 8, fb: -8, lean: 9, tip: 4, drop: 2, rEx: 9, rEy: -30, rHx: 16, rHy: -36, lEx: -9, lEy: -28, lHx: -15, lHy: -33, face: 1 }); A('rB', W('rA', { lean: 11 }));
  A('cW0', { ff: 13, fb: -10, drop: 4, lean: 8, tip: 4, rEx: 6, rEy: -40, rHx: 12, rHy: -51, lEx: 0, lEy: -41, lHx: 2, lHy: -53 }); A('cW1', { roll: 360, ff: 12, fb: -12, ffy: 3, fby: 3, tip: 0, rEx: 5, rEy: -42, rHx: 9, rHy: -53, lEx: -4, lEy: -42, lHx: -8, lHy: -53 }); A('cW2', W('cW1', { roll: 0 }));
  A('oCr', Object.assign({}, both, { fb: -9, drop: 7, lean: 6, tip: 8, rEx: -7, rEy: -21, rHx: -13, rHy: -15, lEx: -5, lEy: -20, lHx: -11, lHy: -13 })); A('oUp', { ff: 5, ffy: 3, fb: -4, fby: 4, drop: -2, lean: 1, tip: -10, rEx: 5, rEy: -42, rHx: 8, rHy: -53, lEx: 0, lEy: -42, lHx: 2, lHy: -53, face: 1 });
  A('oUp2', { roll: 360, ff: 9, ffy: 14, fb: 3, fby: 13, lean: 5, tip: 14, rEx: 8, rEy: -25, rHx: 13, rHy: -19, lEx: 7, lEy: -24, lHx: 14, lHy: -17, face: 2 }); A('oUp3', W('oUp2', { roll: 0 })); A('oLand', Object.assign({}, both, { ff: 10, fb: -11, drop: 7, lean: 3, tip: 8, rEx: 10, rEy: -25, rHx: 18, rHy: -27, lEx: -10, lEy: -24, lHx: -18, lHy: -27 }));
  // KNIFE ACT: the board shoved along the floor with a foot, a bow to whoever is in front of it
  A('kPush0', { ff: -5, ffy: 7, fb: -2, drop: 2, lean: -4, tip: 0, rEx: 9, rEy: -28, rHx: 16, rHy: -31, lEx: -10, lEy: -27, lHx: -17, lHy: -31 }); A('kPush', { ff: 17, ffy: 5, fb: -4, drop: 3, lean: -5, tip: 6, rEx: 8, rEy: -29, rHx: 14, rHy: -35, lEx: -11, lEy: -26, lHx: -18, lHy: -28 });
  A('kBow', W('bow', { face: 2 })); A('kSee', Object.assign(W('wReady', both), { lean: -3, tip: 12, rEx: 6, rEy: -26, rHx: 12, rHy: -33 })); A('kDone', W('idle', { rEx: 9, rEy: -32, rHx: 17, rHy: -40, tip: -8, lean: -3, lHx: -17, lHy: -36, face: 2 }));
  // ONE WHEEL
  const u = { wh: 1, air: 21, ff: 4, fb: -4, rEx: 10, rEy: -33, rHx: 20, rHy: -36, lEx: -11, lEy: -32, lHx: -21, lHy: -34 };
  A('uHop', { ff: 7, fb: -9, drop: 7, lean: 3, tip: 6, rEx: -6, rEy: -22, rHx: -12, rHy: -17, lEx: -6, lEy: -21, lHx: -12, lHy: -15 }); A('uOn', Object.assign({}, u, { lean: -4, tip: -4 })); A('uOn2', Object.assign({}, u, { lean: 3, tip: 4, rHy: -40, lHy: -30 })); A('uLean', Object.assign({}, u, { lean: 7, tip: 2, rHy: -32, lHy: -40 })); A('uRide', Object.assign({}, u, { lean: 6, tip: 0, face: 0 })); A('uOff', { ff: 9, fb: -7, drop: 5, lean: 2, tip: 4, rEx: 10, rEy: -29, rHx: 18, rHy: -34, lEx: -10, lEy: -27, lHx: -17, lHy: -31 });
  // LADDER
  A('lGrab', { ff: 8, fb: -7, drop: 5, lean: -4, tip: 0, rEx: -7, rEy: -22, rHx: -10, rHy: -13, lEx: -9, lEy: -23, lHx: -14, lHy: -15 }); A('lSet', { ff: 12, fb: -9, drop: 1, lean: 5, tip: -12, rEx: 8, rEy: -33, rHx: 13, rHy: -42, lEx: 9, lEy: -28, lHx: 14, lHy: -30, face: 1 });
  A('lStep', { ff: 8, ffy: 9, fb: -3, lean: 5, tip: -14, rEx: 8, rEy: -36, rHx: 10, rHy: -46, lEx: 8, lEy: -28, lHx: 11, lHy: -34, face: 1 }); A('lRun', W('lStep', { ff: 3, ffy: 2, fb: 3, fby: 9, rHy: -36, lHy: -46, rEy: -29, lEy: -36 }));
  A('lTop', { ff: 3, fb: -3, drop: 0, lean: 0, tip: 10, rEx: 11, rEy: -31, rHx: 21, rHy: -33, lEx: -11, lEy: -31, lHx: -21, lHy: -33 }); A('lTopA', W('lTop', { rEx: -2, rEy: -40, rHx: -5, rHy: -50, lean: -3, tip: 0 })); A('lTopB', W('lTop', { rEx: 9, rEy: -31, rHx: 17, rHy: -27, lean: 5, tip: 14 }));
  A('lJump', { ff: 4, fb: -8, fby: 5, drop: -2, lean: -3, tip: -6, rEx: 6, rEy: -41, rHx: 9, rHy: -52, lEx: -5, lEy: -40, lHx: -8, lHy: -51 }); A('lTuck', { roll: 352, ff: 9, ffy: 15, fb: 3, fby: 14, lean: 5, tip: 14, rEx: 9, rEy: -25, rHx: 14, rHy: -19, lEx: 7, lEy: -24, lHx: 14, lHy: -17, face: 2 });
  A('lHeel', { roll: 352, ff: 17, ffy: 9, fb: -3, fby: 10, lean: -8, tip: -2, drop: 1, rEx: 9, rEy: -33, rHx: 13, rHy: -42, lEx: -12, lEy: -32, lHx: -20, lHy: -38 }); A('lLand', { roll: 360, ff: 9, fb: -11, drop: 7, lean: 2, tip: 6, rEx: 10, rEy: -25, rHx: 18, rHy: -26, lEx: -11, lEy: -24, lHx: -18, lHy: -27 });
  A('lLand0', W('lLand', { roll: 0 })); A('bUp2', W('oUp2', { roll: -360 })); A('bUp3', W('oUp2', { roll: 0 }));
  // TA-DA, getting things up again, the second half, the lights
  A('tSpin0', { ff: 8, fb: -9, drop: 7, lean: 3, tip: 8, rEx: -6, rEy: -22, rHx: -12, rHy: -15, lEx: -7, lEy: -21, lHx: -13, lHy: -13 }); A('tSpin1', { roll: -360, jy: 26, ff: 8, ffy: 14, fb: 2, fby: 13, lean: 4, tip: 10, rEx: 8, rEy: -26, rHx: 13, rHy: -20, lEx: 6, lEy: -25, lHx: 13, lHy: -18, face: 2 }); A('tSpin2', W('tSpin1', { roll: 0 }));
  A('tDa', { ff: 15, fb: -9, fby: 0, drop: 7, lean: -5, tip: -22, rEx: 10, rEy: -38, rHx: 19, rHy: -48, lEx: -10, lEy: -37, lHx: -19, lHy: -46, face: 2 });
  A('gLook', { ff: 6, fb: -6, drop: 1, lean: -2, tip: 10, rEx: 9, rEy: -34, rHx: 4, rHy: -44, lEx: -9, lEy: -34, lHx: -5, lHy: -44, face: 3 }); A('gRun', W('gLook', { lean: -7, tip: 0, ff: 4, fb: -11 }));
  A('gKick0', { ff: 9, fb: -5, fby: 10, drop: 1, lean: 5, tip: -8, rEx: 11, rEy: -28, rHx: 17, rHy: -36, lEx: -8, lEy: -27, lHx: -13, lHy: -36, face: 1 }); A('gKick', { ff: 8, fb: -18, fby: 3, drop: 2, lean: 7, tip: -12, rEx: 12, rEy: -30, rHx: 18, rHy: -41, lEx: -7, lEy: -31, lHx: -11, lHy: -42, face: 1 });
  A('xFinger', { ff: 6, fb: -6, lean: 2, tip: -4, rEx: 9, rEy: -34, rHx: 11, rHy: -46, lEx: -8, lEy: -22, lHx: -11, lHy: -16 }); A('xDown', W('idle', { tip: 20, lean: 3 })); A('xClap0', { ff: 7, fb: -7, lean: -1, tip: -6, rEx: 10, rEy: -39, rHx: 15, rHy: -50, lEx: -8, lEy: -39, lHx: -12, lHy: -50 }); A('xClap', W('xClap0', { rEx: 6, rEy: -42, rHx: 2, rHy: -53, lEx: -3, lEy: -42, lHx: 0, lHy: -53, tip: -14 }));
  // VOLUNTEER
  A('vPoint', { ff: 13, fb: -9, drop: 3, lean: 6, tip: 2, rEx: 9, rEy: -31, rHx: 20, rHy: -34, lEx: -9, lEy: -31, lHx: -14, lHy: -41 }); A('vHold', { ff: 8, fb: -7, lean: 0, tip: 0, rEx: 9, rEy: -27, rHx: 17, rHy: -31, lEx: 7, lEy: -26, lHx: 15, lHy: -26 }); A('vLook', W('vHold', { tip: -20, face: 1 })); A('vThrow0', W('vHold', { drop: 9, lean: 4, tip: 10, rHy: -16, rEy: -20, lHy: -14, lEy: -19 })); A('vThrow', { ff: 9, fb: -7, drop: -2, lean: -4, tip: -20, rEx: 6, rEy: -41, rHx: 11, rHy: -52, lEx: 2, lEy: -41, lHx: 4, lHy: -53, face: 1 });
  // EVERYTHING AT ONCE: the bow, the throw, empty hands, and the dance underneath
  A('uBow', { ff: 11, fb: -9, drop: 5, lean: 11, tip: 40, rEx: 4, rEy: -19, rHx: 9, rHy: -12, lEx: -11, lEy: -27, lHx: -20, lHy: -31, face: 2 }); A('uThrow0', { ff: 9, fb: -8, drop: 8, lean: 5, tip: 14, rEx: 5, rEy: -22, rHx: 11, rHy: -14, lEx: -5, lEy: -22, lHx: -8, lHy: -14 }); A('uThrow', { ff: 6, fb: -5, drop: -4, jy: 5, lean: -2, tip: -26, rEx: 7, rEy: -42, rHx: 12, rHy: -53, lEx: -6, lEy: -42, lHx: -11, lHy: -53, face: 1 });
  A('uEmpty', { ff: 5, fb: -4, lean: 0, tip: -18, rEx: 6, rEy: -22, rHx: 9, rHy: -14, lEx: -6, lEy: -21, lHx: -9, lHy: -13, face: 1 }); A('uLookUp', { ff: 9, fb: -10, drop: 5, lean: -4, tip: -30, rEx: 9, rEy: -29, rHx: 17, rHy: -33, lEx: -10, lEy: -28, lHx: -18, lHy: -31, face: 3 });
  // EVERYTHING AT ONCE (juggler-ult.js). In the air, each way of sending something on: wound up, and there
  const AR = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h });
  A('juVolW', Object.assign({ ff: -7, ffy: 12, fb: -1, fby: 5, lean: 5, tip: 4, face: 1 }, AR(-8, -30, -15, -34, 9, -29, 16, -34))); A('juVol', Object.assign({ ff: 19, ffy: 17, fb: -7, fby: 6, lean: -9, tip: 0 }, AR(9, -33, 16, -41, -12, -30, -21, -33)));
  A('juBikW', Object.assign({ roll: -72, piv: 24, ff: 5, ffy: 12, fb: 12, fby: 6, lean: 1, tip: 6 }, AR(10, -33, 18, -38, -9, -34, -16, -42))); A('juBik', Object.assign({ roll: -138, piv: 24, ff: 18, ffy: 3, fb: -8, fby: 12, lean: 2, tip: 8 }, AR(11, -33, 19, -40, -10, -33, -18, -40)));
  A('juAxeW', Object.assign({ ff: 11, ffy: 33, fb: -4, fby: 4, lean: -8, tip: -6, face: 1 }, AR(8, -34, 12, -44, -12, -31, -20, -36))); A('juAxe', Object.assign({ ff: 18, ffy: 7, fb: -9, fby: 16, lean: 7, tip: 12 }, AR(-6, -33, -14, -37, -9, -36, -16, -44)));
  A('juBakW', Object.assign({ fl: 0, ff: 7, ffy: 6, fb: 5, fby: 13, lean: -4, tip: -4 }, AR(9, -30, 17, -34, -9, -30, -16, -37))); A('juBak', Object.assign({ fl: 0, ff: 3, ffy: 3, fb: -18, fby: 21, lean: 12, tip: -8, face: 1 }, AR(12, -31, 21, -35, -4, -36, -9, -46)));
  A('juTwoW', Object.assign({ roll: -24, ff: 7, ffy: 16, fb: 3, fby: 14, lean: 5, drop: 3, tip: 10 }, AR(8, -26, 13, -20, 7, -25, 14, -18))); A('juTwo', Object.assign({ roll: -38, ff: 21, ffy: 13, fb: 19, fby: 7, lean: -11, tip: -8 }, AR(-13, -31, -21, -29, -14, -34, -22, -38)));
  A('juSpkW', Object.assign({ ff: -3, ffy: 9, fb: -10, fby: 15, lean: -9, tip: -16, face: 1 }, AR(-3, -41, -11, -50, 8, -38, 15, -47))); A('juSpk', Object.assign({ ff: 7, ffy: 5, fb: -8, fby: 11, lean: 12, tip: 18 }, AR(9, -32, 19, -24, -10, -29, -17, -36)));
  A('juTuck', Object.assign({ ff: 9, ffy: 15, fb: 3, fby: 14, lean: 5, tip: 14, face: 2 }, AR(9, -25, 14, -19, 7, -24, 14, -17)));
  const JW = ['Vol', 'Bik', 'Axe', 'Bak', 'Two', 'Spk']; for (const a of JW) for (const d of [-1, 1]) { const t = P['ju' + a + 'W']; A('ju' + a + 'W' + (d < 0 ? 'm' : 'p'), W('ju' + a + 'W', { roll: (t.roll || 0) + 360 * d })); for (const b of JW) A('juT' + b + a + (d < 0 ? 'm' : 'p'), W('juTuck', { roll: ((P['ju' + b].roll || 0) + (t.roll || 0) + 360 * d) / 2, fl: d < 0 ? 1 : 0.6 })); }          // (a flip on the way from every one to every other, either way round)
  for (const b of JW) { const r = P['ju' + b].roll || 0; A('juX' + b, W('juTuck', { roll: r + (360 - r) * 0.5 })); }
  A('juCr', Object.assign({ ff: 9, fb: -9, drop: 9, lean: 7, tip: -16, face: 1 }, AR(-7, -22, -14, -16, -6, -21, -12, -13))); A('juRise', Object.assign({ ff: 9, ffy: 13, fb: -9, fby: 2, drop: -2, lean: 3, tip: -16, face: 1 }, AR(8, -40, 12, -51, -8, -30, -15, -27)));
  A('juFall', Object.assign({ fl: 0, roll: 360, ff: 7, ffy: 4, fb: -7, fby: 7, lean: 3, tip: 10 }, AR(10, -36, 18, -44, -10, -36, -18, -44))); A('juLand', Object.assign({ fl: 0, roll: 360, ff: 13, fb: -13, drop: 11, lean: 9, tip: -4, face: 1 }, AR(12, -19, 17, -5, -10, -30, -17, -41))); A('juLand0', W('juLand', { roll: 0 }));
  A('juSet', Object.assign({ fl: 0, ff: 10, fb: -14, drop: 7, lean: 11, tip: -4 }, AR(-7, -23, -14, -18, -8, -26, -17, -26))); A('juRun', W('rA', { fl: 0, lean: 12 })); A('juRunL', W('rA', { fl: 0, lean: 8 }));
  A('juUp10', W('vThrow0', { fl: 0, drop: 7 })); A('juUp11', Object.assign({ fl: 0, ff: 10, fb: -12, fby: 4, drop: -1, lean: 2, tip: -22, face: 1 }, AR(8, -41, 12, -53, 4, -42, 6, -54))); A('juUp20', Object.assign({ fl: 0, ff: -4, ffy: 8, fb: -6, drop: 6, lean: 8, tip: 2 }, AR(-8, -28, -15, -30, 9, -27, 16, -31))); A('juUp21', Object.assign({ fl: 0, ff: 17, ffy: 31, fb: -5, drop: 0, lean: -14, tip: -14, face: 1 }, AR(7, -33, 13, -42, -15, -29, -24, -27))); A('juUp30', W('cW0', { fl: 0 })); A('juUp31', W('cW1', { fl: 0, roll: 195, ff: 9, ffy: 1, fb: -7, fby: 2 })); A('juUp32', W('cW1', { fl: 0, roll: 360 })); A('juUp33', W('cW1', { fl: 0, roll: 0 }));
  A('juR1', Object.assign({ ff: 8, fb: -8, drop: 2, lean: -2, tip: -22, face: 1 }, AR(10, -34, 16, -45, -9, -28, -14, -34))); A('juR2', Object.assign({ ff: 8, fb: -8, drop: 3, lean: 1, tip: -20, face: 1 }, AR(9, -28, 15, -33, -10, -34, -15, -46))); A('juR3', W('juR1', { ff: 7, ffy: 16, drop: 0, lean: -4 })); A('juR4', W('juR2', { fb: -8, fby: 15, drop: 0, lean: 4 })); A('juRs', Object.assign({ ff: 10, fb: -10, drop: 5, lean: 0, tip: 0, face: 0 }, AR(12, -31, 22, -36, -12, -31, -21, -36)));
  // (catching somebody by the wrist, leaning back against the weight of them as they go round, and letting go)
  A('juSwR', Object.assign({ ff: 14, fb: -9, drop: 5, lean: 8, tip: -4, face: 1 }, AR(11, -31, 22, -35, 8, -27, 19, -30))); A('juSw', Object.assign({ ff: 10, fb: -7, drop: 6, lean: -10, tip: -4, face: 2 }, AR(11, -31, 21, -33, 9, -28, 19, -31))); A('juSwO', Object.assign({ ff: 16, fb: -11, fby: 4, drop: 3, lean: 3, tip: -20, face: 1 }, AR(12, -39, 20, -50, 9, -37, 14, -49)));
  A('juDnW', Object.assign({ ff: 5, ffy: 9, fb: -6, drop: -2, lean: -8, tip: -20, face: 1 }, AR(-3, -42, -9, -52, 6, -42, 6, -54))); A('juDn', Object.assign({ ff: 17, fb: -10, drop: 7, lean: 13, tip: 12 }, AR(10, -25, 18, -16, 7, -24, 14, -12)));
  A('juLid', Object.assign({ fl: 0, ff: 6, fb: -6, drop: 9, lean: 5, tip: -14, face: 1 }, AR(-7, -21, -14, -15, -6, -20, -12, -12))); A('juReach', Object.assign({ fl: 0, ff: 3, ffy: 2, fb: -4, fby: 6, drop: -2, lean: 1, tip: -16, face: 1 }, AR(5, -42, 6, -54, 1, -42, 1, -54))); A('juPike', Object.assign({ fl: 0, roll: 90, ff: 10, ffy: 16, fb: 7, fby: 15, lean: 4, tip: 0 }, AR(8, -34, 15, -42, 5, -35, 11, -45)));
  const TZ = { fl: 0, roll: 180, ff: 7, ffy: 14, fb: 4, fby: 15, lean: 0, tip: -8 }; A('juTz', Object.assign({}, TZ, AR(8, -40, 12, -50, -8, -40, -12, -50)));
  A('juTa0', Object.assign({}, TZ, { lean: -5, tip: 0 }, AR(-8, -40, -15, -47, 8, -37, 15, -44))); A('juTa1', Object.assign({}, TZ, { lean: 7, tip: -14 }, AR(9, -37, 19, -42, -9, -38, -17, -43))); A('juTb0', Object.assign({}, TZ, { lean: -5, tip: 0 }, AR(9, -37, 16, -43, -8, -41, -15, -49))); A('juTb1', Object.assign({}, TZ, { lean: 7, tip: -14 }, AR(-8, -38, -15, -44, 8, -37, 18, -43)));
  A('juSom', W('juTuck', { fl: 0, roll: 720 })); A('juSom2', W('juTuck', { fl: 1, roll: 1000 })); A('juDrop', Object.assign({ roll: 1080, ff: 3, ffy: 0, fb: -2, fby: 1, drop: -2, lean: 0, tip: 12 }, AR(9, -39, 15, -50, -9, -39, -14, -50))); A('juDrop0', W('juDrop', { roll: 0 })); A('juStomp', Object.assign({ ff: 10, fb: -10, drop: 10, lean: 4, tip: 10 }, AR(12, -24, 21, -22, -11, -23, -20, -21)));
  A('juTada', Object.assign({ ff: 9, fb: -8, drop: 0, lean: -5, tip: -20, face: 2 }, AR(11, -38, 21, -49, -11, -37, -20, -47))); A('juRide', Object.assign({ ff: 7, fb: -9, drop: 4, lean: 6, tip: -4, face: 2 }, AR(11, -32, 21, -35, -10, -33, -18, -42))); A('juOff', W('juTuck', { roll: 0, face: 0 })); A('juBow0', Object.assign({ ff: 9, fb: -8, lean: -3, tip: -10, face: 1 }, AR(11, -35, 20, -43, -11, -34, -20, -41))); A('juBow', W('uBow', { ff: 13, fb: -10, drop: 6, lean: 13, tip: 44 }));
  // NOBODY IN HERE: hop in feet first, the trunk itself, out feet first, over backwards, and home standing on the lid
  A('bxHop0', { ff: 8, fb: -7, drop: 6, lean: -3, tip: 0, rEx: -6, rEy: -22, rHx: -11, rHy: -16, lEx: -6, lEy: -21, lHx: -12, lHy: -14 }); A('bxHop', { ff: 6, ffy: 15, fb: 0, fby: 13, lean: -2, tip: -8, rEx: 6, rEy: -40, rHx: 9, rHy: -51, lEx: -5, lEy: -40, lHx: -8, lHy: -51, face: 1 }); A('bxDrop', { ff: 2, ffy: 3, fb: -2, fby: 3, lean: 0, tip: 8, rEx: 4, rEy: -42, rHx: 5, rHy: -54, lEx: -4, lEy: -42, lHx: -5, lHy: -54, face: 2 });
  A('bxIn', { bx: 1 }); A('bxOpen', { bx: 1, lid: 1 }); A('bxPeek', { bx: 1, lid: 1, pk: 1 }); A('bxSq', { bx: 1, sq: 2, lid: 0.12 });
  A('bxOut', { ff: 8, ffy: 14, fb: 4, fby: 12, drop: 4, lean: -4, tip: 8, rEx: -6, rEy: -26, rHx: -12, rHy: -22, lEx: -8, lEy: -26, lHx: -14, lHy: -21 }); A('bxKick', { ff: 21, ffy: 14, fb: 18, fby: 7, drop: 1, lean: -11, tip: -10, rEx: -14, rEy: -28, rHx: -21, rHy: -22, lEx: -15, lEy: -33, lHx: -23, lHy: -36 });
  A('bxFl', W('oUp2', { roll: -360 })); A('bxFl0', W('oUp2', { roll: 0 })); A('bxThA', { ff: 7, ffy: 7, fb: -7, fby: 9, lean: -4, tip: -4, rEx: -3, rEy: -40, rHx: -6, rHy: -50, lEx: 9, lEy: -31, lHx: 17, lHy: -35 }); A('bxThB', { ff: 9, ffy: 5, fb: -8, fby: 10, lean: 7, tip: 16, rEx: 9, rEy: -31, rHx: 18, rHy: -26, lEx: -10, lEy: -30, lHx: -17, lHy: -34 });
  A('skOn', { ff: 7, fb: -6, drop: 7, lean: 3, tip: 8, rEx: 11, rEy: -27, rHx: 20, rHy: -30, lEx: -11, lEy: -26, lHx: -20, lHy: -30 }); A('skUp', { ff: 8, fb: -7, drop: 3, lean: -4, tip: -6, rEx: 10, rEy: -31, rHx: 19, rHy: -36, lEx: -11, lEy: -29, lHx: -20, lHy: -30 }); A('skPush', W('skUp', { ff: 19, ffy: -15, drop: 6, lean: -7, tip: 4 }));
  // KEEP IT GOING: on the knee, then the side of the foot, the head, a turning kick, and last one over her own head
  A('rlKn', { ff: 8, ffy: 17, fb: -2, lean: -3, tip: 12, rEx: 10, rEy: -29, rHx: 17, rHy: -35, lEx: -10, lEy: -28, lHx: -17, lHy: -33 });
  A('rlV0', { ff: -8, ffy: 9, fb: -1, drop: 2, lean: 4, tip: 6, rEx: -9, rEy: -30, rHx: -16, rHy: -35, lEx: 9, lEy: -29, lHx: 16, lHy: -34 }); A('rlV1', { ff: 19, ffy: 16, fb: -4, lean: -9, tip: 2, rEx: 9, rEy: -33, rHx: 16, rHy: -41, lEx: -12, lEy: -30, lHx: -21, lHy: -33 });
  A('rlH0', { ff: 9, fb: -8, drop: 5, lean: -10, tip: -24, rEx: 6, rEy: -28, rHx: 13, rHy: -34, lEx: -11, lEy: -27, lHx: -14, lHy: -36, face: 1 }); A('rlH1', { ff: 11, fb: -10, fby: 4, drop: 0, lean: 11, tip: 24, rEx: -8, rEy: -29, rHx: -15, rHy: -24, lEx: -7, lEy: -28, lHx: -14, lHy: -22, face: 2 });
  A('rlS0', { ff: 5, fb: -8, drop: 7, lean: 6, tip: 8, rEx: -8, rEy: -26, rHx: -15, rHy: -28, lEx: 8, lEy: -26, lHx: 14, lHy: -31 }); A('rlS1', { ff: 19, ffy: 27, fb: -3, fby: 4, jy: 7, lean: -13, tip: -8, rEx: 8, rEy: -33, rHx: 14, rHy: -42, lEx: -14, lEy: -30, lHx: -23, lHy: -29 });
  A('rlO0', { ff: 8, fb: -7, drop: 9, lean: -4, tip: -28, rEx: -7, rEy: -22, rHx: -13, rHy: -15, lEx: -7, lEy: -21, lHx: -14, lHy: -13, face: 1 }); A('rlO1', { roll: -128, piv: 24, jy: 34, ff: 17, ffy: 2, fb: -9, fby: 12, lean: 2, tip: 8, rEx: 11, rEy: -33, rHx: 19, rHy: -40, lEx: -10, lEy: -33, lHx: -18, lHy: -40 }); A('rlO2', W('oUp2', { roll: -360, piv: 24, jy: 10 })); A('rlO3', W('rlO2', { roll: 0 }));
  // HOLD THIS: a plate up on a stick, put into their hand and given a flick. Hands on hips to look at it, then the floor kick, then the high one
  A('gvUp', { ff: 6, fb: -6, lean: -1, tip: -14, rEx: 7, rEy: -36, rHx: 10, rHy: -47, lEx: -8, lEy: -24, lHx: -13, lHy: -28, face: 1 }); A('gvRun', W('rA', { lean: 5, tip: 0, rEx: 9, rEy: -34, rHx: 14, rHy: -44, face: 0 })); A('gvGive', { ff: 11, fb: -8, drop: 2, lean: 6, tip: 4, rEx: 9, rEy: -29, rHx: 20, rHy: -32, lEx: -9, lEy: -27, lHx: -15, lHy: -33 });
  A('gvSp0', W('gvGive', { rEx: 6, rEy: -24, rHx: 13, rHy: -22, lean: 3 })); A('gvSp', W('gvGive', { rEx: 9, rEy: -36, rHx: 16, rHy: -48, tip: -12, face: 1, lean: 4 })); A('gvBack', { ff: 7, fb: -7, lean: -5, tip: -10, rEx: 9, rEy: -25, rHx: 3, rHy: -20, lEx: -12, lEy: -24, lHx: -5, lHy: -19, face: 1 });
  A('swA', { ff: 3, fb: -12, drop: 10, lean: 7, tip: 6, rEx: 9, rEy: -21, rHx: 15, rHy: -14, lEx: -8, lEy: -22, lHx: -14, lHy: -17 }); A('swB', { ff: 23, ffy: 3, fb: -6, drop: 12, lean: -8, tip: -4, rEx: 8, rEy: -31, rHx: 15, rHy: -37, lEx: -11, lEy: -18, lHx: -16, lHy: -10 });
  A('hkW', { ff: 7, fb: -8, drop: 3, lean: -3, tip: 0, rEx: 9, rEy: -30, rHx: 15, rHy: -38, lEx: -10, lEy: -28, lHx: -15, lHy: -36, face: 1 }); A('hkA', { ff: 1, ffy: 9, fb: -4, drop: 5, lean: 6, tip: 8, rEx: -8, rEy: -29, rHx: -15, rHy: -32, lEx: 9, lEy: -28, lHx: 15, lHy: -33 }); A('hkB', { ff: 19, ffy: 28, fb: -5, drop: 0, lean: -13, tip: -8, rEx: 7, rEy: -33, rHx: 13, rHy: -42, lEx: -15, lEy: -29, lHx: -24, lHy: -28 });
  // MIND YOUR HEADS: legs straight down onto it, knees taking it, off again
  A('mdA', { ff: 7, fb: -9, drop: 7, lean: 7, tip: 4, rEx: -6, rEy: -23, rHx: -12, rHy: -18, lEx: -7, lEy: -22, lHx: -13, lHy: -16 }); A('mdUp', { ff: 7, ffy: 13, fb: -4, fby: 7, lean: 3, tip: -6, rEx: 9, rEy: -37, rHx: 17, rHy: -46, lEx: -10, lEy: -36, lHx: -18, lHy: -44, face: 1 }); A('mdDn', { ff: 5, ffy: 9, fb: -5, fby: 13, lean: 2, tip: 10, rEx: 11, rEy: -36, rHx: 20, rHy: -43, lEx: -11, lEy: -35, lHx: -20, lHy: -42 });
  A('mdSt', { ff: 1, ffy: 0, fb: -7, fby: 13, drop: 0, lean: 1, tip: 14, rEx: 11, rEy: -30, rHx: 21, rHy: -33, lEx: -11, lEy: -30, lHx: -21, lHy: -33 }); A('mdSq', { ff: 2, ffy: 0, fb: -6, fby: 9, drop: 7, lean: 3, tip: 12, rEx: 10, rEy: -25, rHx: 19, rHy: -24, lEx: -10, lEy: -25, lHx: -19, lHy: -25 }); A('mdTk0', { ff: 9, ffy: 15, fb: 4, fby: 14, lean: 4, tip: 12, rEx: 8, rEy: -26, rHx: 13, rHy: -20, lEx: 6, lEy: -25, lHx: 13, lHy: -18, face: 2 }); A('mdTk', W('mdTk0', { roll: 360 }));
  // HIGH BOUNCE: the rope takes her weight, throws her, and last she takes hold of it and sits right down to the floor
  A('bnC', { ff: 6, fb: -5, drop: 8, lean: 2, tip: 6, rEx: 9, rEy: -23, rHx: 16, rHy: -18, lEx: -9, lEy: -23, lHx: -16, lHy: -18 }); A('bnU', { ff: 3, ffy: 1, fb: -3, fby: 3, drop: -2, lean: 0, tip: -10, rEx: 7, rEy: -40, rHx: 12, rHy: -51, lEx: -7, lEy: -40, lHx: -12, lHy: -51, face: 1 }); A('bnL', { ff: 4, fb: -4, drop: 1, lean: 0, tip: 12, rEx: 11, rEy: -32, rHx: 21, rHy: -36, lEx: -11, lEy: -32, lHx: -21, lHy: -36 });
  A('bnDeep', { ff: 5, fb: -5, drop: 11, lean: 2, tip: 0, rEx: 9, rEy: -19, rHx: 13, rHy: -7, lEx: -9, lEy: -19, lHx: -13, lHy: -7 }); A('bnFly', { ff: 1, ffy: 0, fb: -1, fby: 1, drop: -2, lean: 0, tip: -14, rEx: 3, rEy: -42, rHx: 3, rHy: -54, lEx: -3, lEy: -42, lHx: -3, lHy: -54, face: 1 }); A('bnBomb', { ff: 9, ffy: 17, fb: 5, fby: 16, drop: 3, lean: 4, tip: 14, rEx: 9, rEy: -25, rHx: 12, rHy: -17, lEx: 8, lEy: -24, lHx: 13, lHy: -16, face: 2 });
  // how they're found, and how they fall
  A('eShow', W('idle', { face: 1, tip: -10 })); A('eSee', { ff: 7, fb: -8, lean: -4, tip: 0, rEx: 10, rEy: -29, rHx: 16, rHy: -39, lEx: -10, lEy: -28, lHx: -16, lHy: -38, face: 3 }); A('eNeck', { ff: 10, fb: -9, drop: 7, lean: 11, tip: 40, rEx: 8, rEy: -24, rHx: 19, rHy: -25, lEx: -8, lEy: -28, lHx: -19, lHy: -31, face: 3 });
  A('fMiss', { ff: 6, fb: -5, drop: 1, lean: 5, tip: 26, rEx: 6, rEy: -22, rHx: 11, rHy: -16, lEx: -6, lEy: -21, lHx: -9, lHy: -13, face: 3 }); A('fHead', { ff: 8, fb: -9, drop: 8, lean: 7, tip: 32, rEx: 10, rEy: -36, rHx: 4, rHy: -45, lEx: -4, lEy: -37, lHx: 0, lHy: -46, face: 2 });
  A('down', { ff: 13, fb: 7, ffy: 0, drop: 17, lean: 3, tip: 26, rEx: 12, rEy: -31, rHx: 7, rHy: -40, lEx: 0, lEy: -32, lHx: 4, lHy: -41, face: 2 }); P.kneel = Object.assign({}, P.down);
  // dazed: standing in the middle of what fell, arms hanging
  A('dazed', { ff: 6, fb: -6, drop: 4, lean: 4, tip: 22, rEx: 5, rEy: -20, rHx: 8, rHy: -12, lEx: -5, lEy: -20, lHx: -8, lHy: -11, face: 2 });
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, JG_BASE, P[n]); return P;
})();

// ---------------------------------------------------------------- the eight objects, and the trunk
const JG_THING_C = { coral: ['#6a1430', '#c02c50', '#ff6478', '#ffc0b8'], cream: ['#8a7a78', '#cfc0b4', '#fbf2e2', '#ffffff'], steel: ['#2c3048', '#6c789c', '#c4d0e8', '#ffffff'], iron: ['#07080e', '#1a1c2a', '#34384e', '#8088a8'], wood: ['#24120c', '#5a321c', '#94602c', '#d0984c'], fire: ['#c03818', '#ff8a28', '#ffd860', '#fffbe0'], blue: ['#16305c', '#2c64a8', '#64acec', '#c8ecff'], gold: ['#6a4a10', '#b88828', '#f0c048', '#ffeca8'] };
let JG_TR = null;
function jgThing(kind, c, ang, f = 0) {          // f: a flame's flicker, how far the trunk's lid is up, the umbrella shut (1)
  const R = JG_TR || (JG_TR = Object.fromEntries(Object.entries(JG_THING_C).map(([n, r]) => { const [d, m, l, h] = r.map(PK), q = hexRGB(r[0]); return [n, { d, m, l, h, sep: packRGB(q[0] * 0.55, q[1] * 0.55, q[2] * 0.55) }]; }))), at = jgAx(c, ang);
  if (kind === 'ball') { prPart(); prEll(c, 4, 4, R.coral); jgFold(at(-4, -1), at(4, 1), R.cream.h); jgFold(at(-4, 0), at(4, 2), R.cream.l); }
  if (kind === 'knife') { prPart(); prCap(at(-9), at(-3), 1.1, 1.1, R.wood); prPart(); prCap(at(-3, -2), at(-3, 2), 0.7, 0.7, R.gold); prPart(); prNoRim(); prPoly([at(-2, -1.6), at(6, -1.6), at(11, 0), at(6, 1.4), at(-2, 1.4)], R.steel); jgFold(at(-1, -0.8), at(8, -0.6), R.steel.h); }
  if (kind === 'torch') { const w = f ? 1.2 : -1; prPart(); prCap(at(-10), at(3), 1, 1.4, R.wood); prPart(); prNoRim(); prPoly([at(2, -2.6), at(7, -4), at(9, -1.2 + w * 0.6), at(15 + w, w), at(9, 2 + w * 0.4), at(7, 4), at(2, 2.6)], R.fire); prPart(); prNoRim(); prEll(at(6), 2, 1.8, R.fire); prDot(at(6), R.fire.h); }
  if (kind === 'plate') { const E = (rx, ry, n = 18) => Array.from({ length: n }, (_, i) => at(Math.cos(i / n * 6.2832) * rx, Math.sin(i / n * 6.2832) * ry)); prPart(); prPoly(E(9, 4.8), R.cream, 0.4); const Q = E(6.2, 2.9); for (let i = 0; i < Q.length; i++) prLine(Q[i], Q[(i + 1) % Q.length], R.blue[i < 9 ? 'l' : 'm']); prDot(at(0, 0), R.blue.m); prDot(at(1, 0), R.blue.l); }
  if (kind === 'feather') { const k = u => Math.sin(u * Math.PI) * -2.4, V = [[-7, -0.6], [-4, -2.6], [2, -3.4], [8, -2.6], [15, 0], [9, 1.8], [5, 2.4], [3.6, 0.6], [2, 2.8], [-3, 2.6], [-7, 0.8]].map(([x, y]) => at(x, y + k((x + 15) / 30))); prPart(); prPoly(V, R.cream, 0.4); for (let x = -15; x < 14; x++) prDot(at(x, k((x + 15) / 30)), x < -6 ? R.cream.l : R.cream.d); for (const x of [-3, 1, 6]) prLine(at(x, k((x + 15) / 30)), at(x + 2.4, k((x + 15) / 30) - 2), R.cream.m); }
  if (kind === 'iron') { prPart(); prEll(c, 6, 6, R.iron); prPart(); prNoRim(); prEll(jgAt(c, -2, -2.4), 1.5, 1.1, R.steel); }
  if (kind === 'chair') { for (const [x, y] of [[-5, 1], [5, 1]]) { prPart(); prCap(at(x, 0), at(x * 1.1, 9), 0.9, 0.7, R.wood); } prPart(); prPoly([at(-6.5, -1.4), at(6.5, -1.4), at(6.5, 1.4), at(-6.5, 1.4)], R.coral); for (const x of [-5.4, -1.8, 1.8]) { prPart(); prCap(at(x - 0.4, -1), at(x - 1.4, -11), 0.8, 0.8, R.wood); } prPart(); prCap(at(-7, -11), at(1, -11), 1.2, 1.2, R.wood); }
  if (kind === 'brolly') { prPart(); prCap(at(0, 12), at(0, -3), 0.7, 0.7, R.wood); prPart(); prCap(at(0, 12), at(3, 12.4), 0.7, 0.7, R.wood);
    if (f) { prPart(); prPoly([at(0, -13), at(2.4, -8), at(1.8, 3), at(-1.8, 3), at(-2.4, -8)], R.coral); jgFold(at(-0.6, -9), at(-0.4, 2), R.cream.l); }
    else { const P = []; for (let i = 0; i <= 10; i++) { const t = Math.PI + i / 10 * Math.PI; P.push(at(Math.cos(t) * 11, Math.sin(t) * 8.5)); } for (const x of [6, 0, -6]) P.push(at(x, -1.8)); prPart(); prPoly(P, R.coral); for (const x of [-5.5, 0, 5.5]) jgFold(at(x * 0.2, -8), at(x, -1), R.cream.l); } prPart(); prNoRim(); prCap(at(0, f ? -13 : -8.5), at(0, f ? -15 : -11), 0.6, 0.5, R.gold); }
  if (kind === 'trunk') { const h = f * 9; prPart(); prPoly([at(-13, -4), at(13, -4), at(13, 9), at(-13, 9)], R.wood); if (f > 0.2) { prPart(); prNoRim(); prPoly([at(-12, -4), at(12, -4), at(11, -4 - h * 0.6), at(-11, -4 - h * 0.6)], R.iron); } prPart(); prPoly([at(-13, -4 - h * 0.7), at(-10, -9 - h), at(10, -9 - h), at(13, -4 - h * 0.7)], R.coral); for (const x of [-8, 8]) { prPart(); prNoRim(); prCap(at(x, -8 - h), at(x, -5 - h * 0.7), 0.8, 0.8, R.gold); prPart(); prNoRim(); prCap(at(x, -3), at(x, 8), 0.8, 0.8, R.gold); } prPart(); prNoRim(); prEll(at(0, -3), 2, 2, R.gold); }
  if (kind === 'ladder') { const L = f || 92; for (const s of [-4.5, 4.5]) { prPart(); prCap(at(0, s), at(L, s), 1.3, 1.1, R.wood); } for (let x = 7; x < L - 2; x += 9) { prPart(); prCap(at(x, -4.5), at(x, 4.5), 0.9, 0.9, R.wood); prDot(at(x, 0), R.wood.h); } for (const s of [-4.5, 4.5]) { prPart(); prNoRim(); prCap(at(L - 3, s), at(L, s), 1.5, 1.4, R.coral); } }
  if (kind === 'board') { prPart(); prPoly([at(-11, -58), at(11, -58), at(12, 0), at(-12, 0)], R.wood); for (const x of [-5.5, 0.5, 6.5]) jgFold(at(x, -56), at(x, -2), R.wood.d); for (const y of [-52, -8]) { prPart(); prNoRim(); prCap(at(-11, y), at(11, y), 1, 1, R.wood); } for (const [rx, r] of [[8.5, 'cream'], [5.5, 'coral'], [2.2, 'cream']]) { prPart(); prNoRim(); prEll(at(0, -31), rx, rx * 1.3, R[r]); } }
  return at;
}
// each object's picture for an angle, made once: { c, ox, oy }. big: how much room it needs
const JG_PICS = new Map(), JG_ROOM = { trunk: 26, ladder: 100, board: 64 };
function jgPic(kind, ang, f = 0) {
  const st = kind === 'ladder' ? 3 : 10, a = kind === 'iron' ? 0 : ((Math.round(ang / st) * st) % 360 + 360) % 360, key = kind + '|' + a + '|' + f; let P = JG_PICS.get(key); if (P) return P;
  const m = JG_ROOM[kind] || 22; prBegin(-m, -m, m, m); jgThing(kind, { x: 0, y: 0 }, a, f); prOutline(); const c = document.createElement('canvas'); c.width = PR.w; c.height = PR.h; const g = c.getContext('2d'), I = g.createImageData(PR.w, PR.h), D = new Uint32Array(I.data.buffer);
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) D[y * PR.w + x] = PR.col[y * PR.SW + x]; g.putImageData(I, 0, 0); P = { c, ox: PR.ox, oy: PR.oy }; JG_PICS.set(key, P); return P;
}
function jgShow(q, kind, x, y, ang, o = {}) { const P = jgPic(kind, ang, o.f || 0); q.globalAlpha = o.a == null ? 1 : o.a; q.imageSmoothingEnabled = false; q.drawImage(P.c, Math.round(x) + P.ox, Math.round(y) + P.oy); q.globalAlpha = 1; }

// ---------------------------------------------------------------- the body
const jgHeadOn = (p, G, x, y) => { const a = Math.round(p.tip / 8) * 8 * D2R; return { x: G.headX + 8 + x * Math.cos(a) - y * Math.sin(a), y: G.headY + 16 + x * Math.sin(a) + y * Math.cos(a) }; };
const JG_PK = JG_HAIR.map(h => PK(h));
// one lock-lined sheet of hair along the points P, W(u) half its width
function jgTail(P, W, K) {
  prPart(); const n = P.length - 1, seen = new Set(); let L = 0; for (let i = 0; i < n; i++) L += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y); const N = Math.ceil(L * 2.5), ends = [0.9, 1, 0.94];
  for (let j = 0; j <= N; j++) {
    const u = j / N, q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, c = { x: a.x + dx * f, y: a.y + dy * f }, hw = W(u); if (hw < 0.3) continue;
    for (let s = -hw; s <= hw; s += 0.4) {
      const v = clamp((s + hw) / (2 * hw), 0, 0.999), k = Math.floor(v * K), w = v * K - k, end = ends[k % 3], tip = clamp((u - end + 0.2) / 0.2, 0, 1); if (u > end || Math.abs(w - 0.5) > 0.5 * Math.sqrt(1 - tip * tip) + 0.1) continue;
      const x = Math.floor(c.x - dy / d * s), y = Math.floor(c.y + dx / d * s), id = x * 1000 + y; if (seen.has(id)) continue; seen.add(id);
      let t = 2.4 + (0.45 - w) * 1.5 - u * 0.5; if (K > 1 && w > 0.8 && (j + k * 7) % 17 > 2) t -= 0.9; if (Math.abs(u - 0.24 - Math.abs(v - 0.5) * 0.08) < 0.04) t += 1.1; if (s < -hw + 0.7 || s > hw - 0.7) t -= 0.7;
      prDot({ x, y }, JG_PK[clamp(Math.round(t), 0, 4)]);
    }
  }
}
const JG_TN = 8, JG_TL = 5.4, JG_SN = 5, JG_SL = 4.6;          // (the tail: pieces and how long each is; the sash's ends)
const jgStrand = (a, p, k, n, L) => { const P = [{ x: a.x, y: a.y }]; for (let i = 0; i < n; i++) { const an = (p[k + i] == null ? 150 - i * 6 : p[k + i]) * D2R; P.push({ x: P[i].x + Math.cos(an) * L, y: P[i].y + Math.sin(an) * L }); } return P; };
const jgKnot = (p, G) => jgHeadOn(p, G, -4, -17), jgHip = (p, G) => ({ x: -4 + G.lean * 0.4, y: G.hipY - 3 });
// a point of the body (+x the way they face) on the stage, whichever way up they are
function jgWorld(v, p, P) {
  const m = p.fl > 0.5 ? 1 : -1, pv = p.piv || 27, a = (p.roll || 0) * D2R, c = Math.cos(a), s = Math.sin(a), X = P.x, Y = P.y + pv; return { x: v.x + m * (-c * X + s * Y), y: v.y + (v.lift || 0) - pv + s * X + c * Y };
}
// a chain hanging from a point of the body: stepped 60 times a second in the stage's own space, so it streams behind a run and hangs to the floor in a handstand
function jgChain(v, key, at, n, L, t, o) {
  let C = v[key]; if (!C || t < C.t - 1e-6 || t - C.t > 0.5 || Math.hypot(at.x - C.P[0].x, at.y - C.P[0].y) > 90) { C = v[key] = { t, P: Array.from({ length: n + 1 }, (_, i) => ({ x: at.x + i * L * 0.5, y: at.y + i * L * 0.85, px: at.x + i * L * 0.5, py: at.y + i * L * 0.85 })) }; }
  const steps = Math.min(30, Math.floor((t - C.t) * 60 + 1e-6)), A0 = { x: C.P[0].x, y: C.P[0].y }, fl = v.y - 2;
  for (let s = 1; s <= steps; s++) {
    const k = s / steps, T = C.t + s / 60; C.P[0].x = lerp(A0.x, at.x, k); C.P[0].y = lerp(A0.y, at.y, k);
    for (let i = 1; i <= n; i++) { const q = C.P[i], vx = (q.x - q.px) * o.drag, vy = (q.y - q.py) * o.drag; q.px = q.x; q.py = q.y; q.x += vx + (o.wind + 0.02 * Math.sin(T * 2.3 + i * 0.8)) * (0.5 + 0.5 * i / n); q.y += vy + o.g; }
    for (let r = 0; r < 4; r++) for (let i = 1; i <= n; i++) { const a = C.P[i - 1], b = C.P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - L) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * 0.4; a.y += dy * e * 0.4; b.x -= dx * e * 0.6; b.y -= dy * e * 0.6; } if (b.y > fl) b.y = fl; }
  }
  C.t += steps / 60; return C.P;
}
function jgAngles(v, p, P, k, n) {          // (back into the body's own frame, as the way each piece points)
  const m = p.fl > 0.5 ? 1 : -1, a = (p.roll || 0) * D2R, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { const dx = P[i + 1].x - P[i].x, dy = P[i + 1].y - P[i].y, x = m * (-c * dx + s * dy * m), y = m * s * dx + c * dy; p[k + i] = Math.round(Math.atan2(y, x) / D2R / 4) * 4; }
}

ART.juggler = {
  rest: 'idle', mirror: true, wonPose: 'bow', poses: JG_POSES, hz: 60, face: { x: 1, y: -38 }, hitX: 5, front: 5, tall: 62, mass: 0.9, stride: 0,
  get hitY() { return 26 + Math.round(jgLineNow()); },
  shoulder: p => castRig(JGB, p).sR, hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 12 }),
  idle(p, t, id) {
    castBreath(p, t, id); const v = jgVis(); if (!v || v.u.broken || v.u.down) return; const J = jgHands(v, t);
    p.rHx += J.r.x; p.rHy += J.r.y; p.rEy += J.r.y * 0.4; p.lHx += J.l.x; p.lHy += J.l.y; p.lEy += J.l.y * 0.4; p.face = p.face || 0;
    // every so often, showing off: a leg up with one passed under it, or a look up along the whole pattern
    const s = (t + id) % 7.5, k = Math.floor((t + id) / 7.5) % 2; if (k) { const b = castBump(s, 3.4, 4.9, 0.3, 0.35); p.ffy += 15 * b; p.ff += 3 * b; p.lean -= 3 * b; p.rHy += 9 * b; p.rEy += 4 * b; } else { const b = castBump(s, 3.2, 4.8, 0.35, 0.4); p.tip -= 14 * b; if (b > 0.5) p.face = 1; }
    p.lean += Math.sin(t * 2.2) * 0.8;
  },
  state(v, p, t, a) {
    if (v.u.broken && !v.u.down && !a) { for (const c of ['lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy', 'drop']) p[c] = JG_POSES.dazed[c] + (c === 'tip' ? 4 * Math.sin(t * 2.6) : c === 'lean' ? 2 * Math.sin(t * 1.7) : 0); p.face = 2; }
    if (typeof jgState === 'function') jgState(v, p, t, a);          // (juggler-fx.js: where they stand on the line, the run, the wheel)
    const G = castRig(JGB, p); v.jgR = jgWorld(v, p, G.hand); v.jgL = jgWorld(v, p, G.handL); v.jgFt = [jgWorld(v, p, G.front.F), jgWorld(v, p, G.back.F)]; v.jgHd = jgWorld(v, p, { x: G.headX + 8, y: G.headY + 4 });
    jgAngles(v, p, jgChain(v, 'jgTl', jgWorld(v, p, jgKnot(p, G)), JG_TN, JG_TL, t, { drag: 0.93, g: 0.13, wind: 0.05 }), 't', JG_TN); jgAngles(v, p, jgChain(v, 'jgSa', jgWorld(v, p, jgHip(p, G)), JG_SN, JG_SL, t, { drag: 0.9, g: 0.11, wind: 0.045 }), 's', JG_SN);
  },
  draw(p, st, o = {}) {
    const ch = castRamps(JGB), R = JGB.R, G = castRig(JGB, p), f = clamp(Math.round(p.face || 0), 0, 3); prBegin(-150, -150, 150, 60);
    if (p.bx > 0.5) { jgBoxed(p, R); sprKeep(st, true, o.tint, '#ffd8cc'); return; }
    if (p.wh > 0.5) jgWheel(p, G, R);
    { const T = jgStrand(jgKnot(p, G), p, 't', JG_TN, JG_TL); jgTail(T, u => 3.6 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)), 0.6), 3); }
    { const S = jgStrand(jgHip(p, G), p, 's', JG_SN, JG_SL); prPart(); prRibbon(S, 1.7, 2.2, R.coral, { phase: 0.4 }); prPart(); prRibbon(S.map((q, i) => ({ x: q.x + i * 1.1, y: q.y - i * 0.9 })), 1.5, 2, R.coral, { phase: 1.9 }); }
    castArm(G.sL, G.elL, G.handL, R.skinF, R.skinF, 1.6);
    for (const [L, sk] of [[G.back, R.skinF], [G.front, R.skin]]) { prPart(); prCap(L.H, L.K, 2.3, 1.9, sk); prPart(); prCap(L.K, L.F, 1.9, 1.4, sk); prPart(); prCap(jgAt(L.F, -0.4, -0.6), jgAt(L.F, 2.6, 0), 1.3, 0.9, sk); prDot(jgAt(L.F, -1, 0.6), sk.d); }
    castTorso(JGB, G, JGB.torso, ch);
    for (const [L, r, rf] of [[G.back, 'inkF', 1], [G.front, 'ink', 0]]) {          // (wide to the shin, gathered over a gold band, cream stripes that follow the leg)
      const m = jgMix(L.K, L.F, 0.62), c = rf ? R.cream.m : R.cream.l; prPart(); prCap(L.H, L.K, 3.6, 4.6, R[r]); prPart(); prCap(L.K, m, 4.6, 2.4, R[r]);
      for (const s of [-1.8, 1.4]) { jgFold(jgAt(L.H, s * 0.7, 1), jgAt(L.K, s, 0), c); jgFold(jgAt(L.K, s, 0), jgAt(m, s * 0.5, 0), c); } prPart(); prNoRim(); prCap(jgAt(m, -1.6, 0.6), jgAt(m, 1.6, 0.6), 1, 1, R.gold);
    }
    castArm(G.sR, G.elR, G.hand, R.skin, R.skin, 1.75);
    { prPart(); prCap(G.sR, jgMix(G.sR, G.elR, 0.42), 2.7, 2.6, R.ink); }
    for (const [e, q] of [[G.elR, G.hand], [G.elL, G.handL]]) { const a = jgMix(e, q, 0.3), b = jgMix(e, q, 0.85); prPart(); prNoRim(); prCap(a, b, 1.9, 1.7, R.cream); for (let i = 0; i < 2; i++) { const c = jgMix(a, b, (i + 0.5) / 2); prPart(); prNoRim(); prCap(jgAt(c, -1.4, 0), jgAt(c, 1.4, 0), 0.75, 0.75, R.coral); } prPart(); prNoRim(); prEll(q, 1.8, 1.7, R.skin); }
    prPart(); prArtRot(JG_HEADS[f], ch, G.headX, G.headY - 2, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    sprKeep(st, true, o.tint, '#ffd8cc');
  },
};
// in the trunk: two bare feet under it when it goes anywhere, two hands out of the top that never stop, and now and then a look out
function jgBoxed(p, R) {
  const lg = Math.round(p.lg || 0), lid = clamp(p.lid, 0, 1), c = { x: 0, y: -11 - lg + Math.round(p.sq || 0) }, top = c.y - 8 - lid * 9;
  if (lg > 0) for (const [x, up, sk] of [[p.fb, p.fby, R.skinF], [p.ff, p.ffy, R.skin]]) { const F = { x, y: -2 - Math.round(up) }; prPart(); prCap({ x: x * 0.9, y: c.y + 8 }, F, 2, 1.5, sk); prPart(); prNoRim(); prCap({ x: x * 0.9 - 1.4, y: c.y + 10 }, { x: x * 0.9 + 1.4, y: c.y + 10 }, 0.9, 0.9, R.gold); prPart(); prCap(jgAt(F, -0.4, 0), jgAt(F, 3, 0.4), 1.3, 0.9, sk); }
  for (const [x, dx, dy] of [[-9, p.lHx, p.lHy], [9, p.rHx, p.rHy]]) { const a = { x, y: top + 3 }, h = { x: x * 1.45 + dx, y: top - 9 + dy }, b = jgMix(a, h, 0.82); prPart(); prCap(a, h, 1.7, 1.5, R.skin); prPart(); prNoRim(); prCap(jgMix(a, h, 0.2), b, 1.9, 1.7, R.cream); const m = jgMix(a, h, 0.5); prPart(); prNoRim(); prCap(jgAt(m, -1.4, 0), jgAt(m, 1.4, 0), 0.75, 0.75, R.coral); prPart(); prNoRim(); prEll(h, 1.8, 1.7, R.skin); }
  jgThing('trunk', c, 0, lid); if (p.pk > 0.4 && lid > 0.3) for (const x of [-1, 5]) for (const y of [0, 1, 2]) { prDot({ x, y: c.y - 5 - lid * 3 + y }, PK('#ffffff')); prDot({ x: x + 1, y: c.y - 5 - lid * 3 + y }, PK(y ? '#f4a028' : '#ffffff')); }
}
// the one wheel: a thin tyre with a coral rim, cream spokes that turn, the post up to the seat
function jgWheel(p, G, R) {
  const c = { x: G.lean * 0.1, y: -11 }, r = 10, a = (p.wr || 0) * D2R, P = []; for (let i = 0; i <= 20; i++) P.push({ x: c.x + Math.cos(i / 20 * 6.2832) * r, y: c.y + Math.sin(i / 20 * 6.2832) * r });
  for (let i = 0; i < 6; i++) { const q = a + i * Math.PI / 3; prPart(); prNoRim(); prCap(c, { x: c.x + Math.cos(q) * (r - 1), y: c.y + Math.sin(q) * (r - 1) }, 0.5, 0.5, i % 3 ? R.steel : R.coral); }
  prPart(); prNoRim(); prChain(P, P.map(() => 1.3), R.ink); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5; prDot({ x: c.x + Math.cos(q) * r, y: c.y + Math.sin(q) * r }, R.coral.l); }
  prPart(); prCap(c, { x: G.lean * 0.3, y: G.hipY + 2 }, 0.9, 1.1, R.steel); prPart(); prCap({ x: G.lean * 0.3 - 3.5, y: G.hipY + 2 }, { x: G.lean * 0.3 + 3.5, y: G.hipY + 1.6 }, 1.5, 1.2, R.coral); prPart(); prNoRim(); prEll(c, 1.7, 1.7, R.gold);
}
if (typeof smoothArt === 'function') smoothArt(ART.juggler, {});
