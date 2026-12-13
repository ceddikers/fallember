'use strict';
// THE SAWYERS' bodies (moves: sawyers-moves.js; effects: sawyers-fx.js). Plan 46, section 3.3; the look approved 2026-12-13
// (tools/mistpine2-concept.js, docs/look/foes/common46/mistpine-looks.png), taken apart here so they can move.
//
// One sprite, two people and a saw. Every pose has the big one's channels (b_), the thin one's (t_) and the saw's:
//   x y     where she is, from the middle of the two of them (x+ toward the party), and how far off the floor
//   f       which way she faces: 1 the party, -1 away; between the two she is turning round, and is drawn narrower
//   ff fb ffy fby drop lean tip   as cast.js's, in her own facing
//   rx ry lx ly   the near hand and the far hand      re le  which way each elbow bends (syElbow)      two  the far hand beside the near one
//   g go kt   her stride, how much she is running, and which way her kerchief streams: worked out from how she moves (state, below)
//   h0 h1   the saw's two ends in their hands (0: the big one's end, 1: the thin one's)      s0x s0y s1x s1y  where an end is when it isn't
//   cx cy   how far its middle is bent out of line      sh  it lies over their shoulders      tl  see-sawed over them      te  1 teeth down, -1 teeth up
//   sw wt gl  ringing, and the light running along it      file  who has the file      lg lgx lgy  the log they carry in

const SY_R = {
  shirt: ['#151a24', '#28303f', '#424d60', '#6c7a8e'], shirtF: ['#0e1219', '#1b212d', '#2e3645', '#4a5668'], wool: ['#140f12', '#281f24', '#42343a', '#6a555a'], woolF: ['#0d0a0c', '#1a1418', '#2c2227', '#463840'],
  skin: ['#5a3022', '#a0664a', '#d09670', '#f2c69c'], skinF: ['#42231a', '#784936', '#a87254', '#d09a74'], red: ['#4c0a0c', '#9c1a18', '#d8382a', '#ff7a58'], hair: ['#1a0c08', '#6e3618', '#a85a26', '#dc8c44'],
  steel: ['#1c242c', '#4d5d6a', '#8fa3ae', '#eaf6f8'], wood: ['#24160e', '#553722', '#8c6440', '#c89c68'], boot: ['#0c0908', '#1e1612', '#382a20', '#5e4836'], chip: ['#8a6430', '#c89c54', '#ecca88', '#fff0c4'],
};
const SY_P = { 1: '#1a0c08', 2: '#3c1c10', 3: '#6e3618', 4: '#a85a26', 5: '#dc8c44', a: '#5a3022', s: '#a0664a', S: '#d09670', T: '#f2c69c', e: '#140a08', k: '#7c3a2c', r: '#4c0a0c', R: '#9c1a18', q: '#d8382a', Q: '#ff7a58',
  c: '#151a24', C: '#28303f', d: '#424d60', D: '#6c7a8e', b: '#24140c', B: '#4c2e1a', l: '#7c5230', L: '#b5834e', w: '#140f12', W: '#42343a' };
const syPad = (rows, w) => rows.map(r => (r + '.'.repeat(w)).slice(0, w));
// the big one: low, wide, her sleeves rolled over arms like logs
const SYB = { k: 'b_', hip: 14, sh: 9.6, thigh: 6.2, shin: 6.4, headUp: 26, leg: 3.3, arm: 2.95, L: 8.8, tw: 9, step: 19,
  head: syPad([
    '.....rrrrr......',
    '...rrRqqqRrr....',
    '..rRqqQQqqqRr...',
    '.rRqqQqqqqqqR...',
    '.rRqqqqqqqqqqr..',
    'rrRRRRRRRRRRRr..',
    'r123TSSSSSST1...',
    '.1sSSeeSSSeeS...',
    '.1sSTSeSSTSeS...',
    '..aSSSSSTTSSs...',
    '..aSSSSSSkSs....',
    '..1asSkkkSSsa...',
    '...aasSSSSsa....',
    '....aaasssa.....'], 16),
  torso: syPad([
    '......aSSSTa........',
    '...cCdDSSSTDDdc.....',
    '..cCdDDLSSLDDDdc....',
    '.cCdDDDLllLDDDDdc...',
    '.cCdDDDlLLlDDDDdc...',
    'cCddDDllLLllDDDddc..',
    'cCddDDlLLLLlDDDddc..',
    'cCddDllLLLLllDDddc..',
    '.cCddllLLLLllDddc...',
    '.cCddlLLLLLLlDddc...',
    '.cCCdlLLLLLLlddcc...',
    '..bbbbbbbbbbbbbbb...',
    '..wBllLLLLLLllBw....',
    '..wBllLLLLLLllBw....'], 20) };
// the thin one: all elbows and neck, a plait down her back
const SYT = { k: 't_', hip: 19.5, sh: 12.6, thigh: 8.6, shin: 9, headUp: 31, leg: 2.4, arm: 1.75, L: 10.6, tw: 8, step: 25,
  head: syPad([
    '....rrrrr.......',
    '..rrRqqqRrr.....',
    '.rRqqQQqqqRr....',
    '.rRqQqqqqqqR....',
    'rrRqqqqqqqqqr...',
    'r.RRRRRRRRRRr...',
    '..24TSSSSST4....',
    '.124seeSSSee....',
    '.14.sSeSSTSe1...',
    '.14.sSSSSTSS....',
    '..4.asSSSSSs....',
    '....aSSSkkSa....',
    '.....asSSSs.....',
    '......aSSa......',
    '......aSSa......',
    '......aSSa......'], 16),
  torso: syPad([
    '......aSTa......',
    '....cCLSLDdc....',
    '...cCdLlLDDdc...',
    '...cCdlLlDDdc...',
    '...cCdlLlDDc....',
    '....cdlLLlDc....',
    '....cdlLLlDc....',
    '....cdlLLlDc....',
    '....cdlLLldc....',
    '....cClLLldc....',
    '....cClLLldc....',
    '....cdlLLldc....',
    '....bbbbbbbb....',
    '....wBlLLlBw....',
    '....wBlLLlBw....'], 16) };
const SY_ALL = { pal: SY_P, ramps: SY_R };

// ---------------------------------------------------------------- poses
const SY_B0 = { x: 17, y: 0, f: 1, ff: 7, fb: -5, ffy: 0, fby: 0, drop: 0, lean: 0, tip: 0, rx: -4, ry: -27, lx: 12, ly: -12, re: -1, le: 1, two: 0, g: 0, go: 0, kt: 158 };
const SY_T0 = { x: -15, y: 0, f: 1, ff: 4, fb: -6, ffy: 0, fby: 0, drop: 0, lean: -1, tip: 0, rx: -5, ry: -20, lx: 6, ly: -37, re: 1, le: 1, two: 0, g: 0, go: 0, kt: 158 };
const SY_S0 = { adv: 0, fl: 1, dz: 0, h0: 0, h1: 0, s0x: 42, s0y: -20, s1x: -38, s1y: -32, cx: 0, cy: 0, sh: 1, tl: 0, te: 1, sw: 0, wt: 0, gl: -1, file: 0, lg: 0, lgx: 0, lgy: -6 };
const syFlat = (b, t, s) => { const o = Object.assign({}, s); for (const k in b) if (k !== 'h') o['b_' + k] = b[k]; for (const k in t) if (k !== 'h') o['t_' + k] = t[k]; return o; };
const SY_POSE0 = syFlat(SY_B0, SY_T0, SY_S0);
const syP = (b, t, s, from = SY_POSE0) => Object.assign({}, from, syFlat(b || {}, t || {}, s || {}));
const SY_POSES = (function () {
  const P = { idle: syP() }, H = { sh: 0, h0: 1, h1: 1 };
  // both hands on her own end of it
  const grip = (o, hand) => Object.assign({ two: 1, rx: hand, ry: -17, re: 1, le: 1 }, o);
  // facing each other with the saw between them, d from the middle of the two of them; low: cutting near the floor. h: how far out
  // her hands are
  const pull = (B, T, s, d = 0, low = 0) => syP(
    grip(Object.assign({ f: -1, ff: 11, fb: -9, ry: -17 + low }, B, { x: B.x + d }), B.h),
    grip(Object.assign({ f: 1, ff: 12, fb: -10, ry: -21 + low * 1.4 }, T, { x: T.x + d }), T.h), Object.assign({}, H, s));
  const strokes = (d, low, o) => ({
    turn: pull({ x: 50, h: 11, drop: 3, lean: 2, tip: 4 }, { x: -48, h: 13, drop: 4, lean: 2, tip: 6 }, o, d, low),
    gatherB: pull({ x: 48, h: 17, drop: 5, lean: 10, tip: 10, ff: 13, fb: -8 }, { x: -50, h: 6, drop: 5, lean: -9, tip: 4, ff: 13, fb: -9 }, o, d, low),
    pullB: pull({ x: 51, h: 11, drop: 6, lean: -6, tip: 0, ff: 13, fb: -11 }, { x: -48, h: 14, drop: 4, lean: 6, tip: 8 }, o, d, low),
    farB: pull({ x: 52, h: 6, drop: 7, lean: -15, tip: -6, ff: 14, fb: -9 }, { x: -46, h: 19, drop: 5, lean: 13, tip: 14, ff: 13, fb: -15, fby: 3 }, o, d, low),
    gatherT: pull({ x: 52, h: 7, drop: 5, lean: -11, tip: 0, ff: 13, fb: -9 }, { x: -47, h: 18, drop: 10, lean: 10, tip: 16, ff: 15, fb: -12 }, o, d, low),
    pullT: pull({ x: 51, h: 14, drop: 4, lean: 6, tip: 8 }, { x: -49, h: 12, drop: 8, lean: -6, tip: 2, ff: 15, fb: -12 }, o, d, low),
    farT: pull({ x: 45, h: 18, drop: 5, lean: 12, tip: 14, ff: 14, fb: -14, fby: 3 }, { x: -51, h: 5, drop: 9, lean: -16, tip: -8, ff: 16, fb: -9 }, o, d, low),
    loadB: pull({ x: 44, h: 18, drop: 8, lean: 12, tip: 18, ff: 15, fb: -12 }, { x: -52, h: 4, drop: 8, lean: -15, tip: -2, ff: 16, fb: -9 }, o, d, low),
  });

  // ---- Crosscut: the big one past him with her end, the thin one short of him with hers; round; pull, pull, and a pull that takes
  // the thin one off her feet
  P.crRun = syP({ x: 38, rx: -10, ry: -19, re: 1, lx: 10, ly: -18, lean: 6, tip: 4, drop: 2 }, { x: -24, rx: 12, ry: -22, lx: 4, ly: -24, lean: 5, tip: 4, drop: 2 }, Object.assign({ adv: 0.3, dz: -4, cy: 12 }, H));
  P.crPass = syP({ x: 54, rx: -10, ry: -18, re: 1, lx: 12, ly: -19, lean: 9, tip: 8, drop: 3 }, { x: -47, rx: 14, ry: -22, lx: 8, ly: -24, lean: 3, tip: 6, drop: 3 }, Object.assign({ adv: 1, dz: -4, cy: 5 }, H));
  const at1 = { adv: 1, dz: -4 }, C = strokes(0, 0, at1);
  P.crTurn = C.turn; P.crGatherB = C.gatherB; P.crPullB = C.pullB; P.crFarB = C.farB; P.crGatherT = C.gatherT; P.crPullT = C.pullT; P.crFarT = C.farT; P.crLoadB = C.loadB;
  P.crHeaveB = pull({ x: 50, h: 10, drop: 8, lean: -10, tip: -4, ff: 15, fb: -11 }, { x: -47, h: 15, drop: 5, lean: 8, tip: 10, ff: 12, fb: -13 }, at1);
  P.crHeaveF = pull({ x: 57, h: 5, drop: 10, lean: -21, tip: -14, ff: 17, fb: -8 }, { x: -40, h: 20, y: 3, drop: 4, lean: 18, tip: 20, ff: 4, fb: -18, fby: 7, ffy: 2 }, Object.assign({ sw: 1.4 }, at1));
  P.crBreathe = pull({ x: 52, h: 9, drop: 5, lean: 3, tip: 10 }, { x: -44, h: 13, drop: 6, lean: 7, tip: 14 }, Object.assign({ cy: 5 }, at1));
  P.crLift = syP({ x: 34, f: -1, drop: 2, lean: 2 }, { x: -32, f: 1, drop: 1, lean: -1 }, at1);
  P.crHome = syP({ x: 17, f: -1, lean: 5, drop: 1 }, { x: -15, f: -1, lean: 4, drop: 1 });

  // ---- Timber: to the pine (SY_TREE in front of them, SY_UP up the stage); two strokes low down; out from under it; hands to
  // their mouths
  const D = SY_TREE, up = { dz: SY_UP }, K = strokes(D, 4, up);
  P.tiRun = syP({ x: 40, lean: 6, tip: 4, drop: 1 }, { x: 4, lean: 5, tip: 4, drop: 1 }, { dz: 12 });
  P.tiAt = syP({ x: D + 34, rx: -9, ry: -16, re: 1, lx: 10, ly: -18, lean: 5, drop: 3 }, { x: D - 40, rx: 12, ry: -18, lx: 8, ly: -22, lean: 4, drop: 3 }, Object.assign({ cy: 8 }, up, H));
  P.tiSet = K.gatherB; P.tiPullB = K.pullB; P.tiFarB = K.farB; P.tiPullT = K.pullT; P.tiFarT = K.farT;
  P.tiBack = syP({ x: D - 22, f: -1, lean: 8, tip: 2, drop: 3 }, { x: D - 60, f: -1, lean: 6, tip: 0, drop: 3 }, up);
  P.tiShout = syP({ x: D - 26, lean: -5, tip: -16, lx: 9, ly: -31 }, { x: D - 60, lean: -6, tip: -16, lx: 9, ly: -42 }, up);
  P.tiShoutB = syP({ lean: 4, tip: -6, drop: 2, lx: 11, ly: -30 }, { lean: 4, tip: -8, drop: 2, lx: 11, ly: -41 }, {}, P.tiShout);
  P.tiJolt = syP({ x: D - 26, y: 4, drop: -1, tip: -8, lean: -2, lx: 10, ly: -20 }, { x: D - 60, y: 5, drop: -1, tip: -8, lean: -2 }, Object.assign({ sw: 2 }, up));
  P.tiWatch = syP({ x: D - 26, drop: 3, tip: 8, lean: 4, lx: 13, ly: -16 }, { x: D - 60, drop: 4, tip: 12, lean: 5 }, Object.assign({ sw: 0.6 }, up));
  P.tiTurn = syP({ x: D - 30, f: -1, lean: 4, drop: 1 }, { x: D - 62, f: -1, lean: 4, drop: 1 }, up);
  P.tiHome = syP({ x: 17, f: -1, lean: 5, drop: 1 }, { x: -15, f: -1, lean: 4, drop: 1 });

  // ---- Springboard: the big one turns and takes her end in both hands; a run and a jump onto the other; down, down; and off it
  const own = (o, hand, y) => Object.assign({ two: 1, rx: hand, ry: y, re: 1, le: 1, f: -1, x: 16 }, o), free = (x, y, cx, cy, o) => Object.assign({ adv: 1, sh: 0, h0: 1, h1: 0, s1x: x, s1y: y, cx, cy }, o);
  P.spRun = syP({ x: 18, lean: 6, tip: 4, drop: 1 }, { x: -16, lean: 5, tip: 4, drop: 1 }, { adv: 1 });
  P.spSet = syP(own({ ff: 10, fb: -8, drop: 3, lean: 3, tip: 4 }, 10, -15), { x: -64, ff: 6, fb: -7, lean: 2, drop: 2, lx: 8, ly: -24, rx: -6, ry: -20 }, free(-50, -28, 0, 14));
  P.spCrouch = syP(own({ ff: 11, fb: -9, drop: 5, lean: 5, tip: 6 }, 11, -14), { x: -72, ff: 8, fb: -9, lean: 8, tip: 6, drop: 9, rx: -12, ry: -22, lx: -8, ly: -22 }, free(-50, -27, 0, 14));
  P.spHop = syP(own({ ff: 11, fb: -9, drop: 5, lean: 3, tip: 0 }, 11, -15), { x: -60, y: 30, ff: 6, fb: -2, ffy: 8, fby: 6, lean: 3, rx: 2, ry: -46, lx: 12, ly: -44, re: -1 }, free(-49, -25, 0, 14));
  P.spOn = syP(own({ ff: 12, fb: -9, drop: 5, lean: -3, tip: -2 }, 9, -16), { x: -49, y: 18, ff: 5, fb: -6, lean: 2, drop: 5, tip: 10, rx: -8, ry: -28, lx: 11, ly: -30 }, free(-48, -16, -2, 14));
  P.spBend = syP(own({ ff: 14, fb: -8, drop: 8, lean: -16, tip: -10 }, 6, -18), { x: -37, y: 15, ff: 5, fb: -6, lean: 7, drop: 11, tip: 2, rx: -13, ry: -24, lx: -9, ly: -22 }, free(-37, -15, -4, 30));
  P.spThrow = syP(own({ ff: 14, fb: -9, drop: 9, lean: -12, tip: -14 }, 9, -15), { x: -22, y: 52, ff: 0, fb: -5, lean: 6, drop: -2, tip: -12, rx: 3, ry: -49, lx: 10, ly: -50, re: -1 }, free(-28, -56, -10, 4, { sw: 1 }));
  P.spUp = syP(own({ ff: 12, fb: -8, drop: 5, lean: -8, tip: -20 }, 10, -15), { x: 48, y: 96, ff: 8, fb: 2, ffy: 10, fby: 12, lean: 2, tip: 4, rx: -10, ry: -36, lx: 13, ly: -42, re: -1 }, free(-42, -36, 0, 8, { sw: 3 }));
  P.spStomp = syP(own({ f: 1, x: 12, ff: 10, fb: -8, drop: 3, lean: 2, tip: -6 }, -8, -16), { x: 103, y: 18, ff: 13, fb: 9, ffy: 6, fby: 10, lean: -10, tip: 6, rx: -14, ry: -38, lx: 4, ly: -46, re: -1 }, free(-54, -20, 0, 10, { sw: 2 }));
  P.spSquash = syP({ x: 12, lean: 5, tip: -2 }, { x: 102, y: 13, drop: 6, lean: -5, tip: 14, ff: 11, fb: 7, ffy: 9, fby: 12 }, { sw: 1 }, P.spStomp);
  P.spOff = syP({ x: 13, lean: 0, tip: -8 }, { x: 78, y: 46, ff: 6, fb: 1, ffy: 10, fby: 11, lean: -4, tip: -6, rx: -9, ry: -40, lx: 11, ly: -44, re: -1 }, { sw: 0.4 }, P.spStomp);
  P.spLand = syP({ x: 14, lean: 0, tip: 0, drop: 2 }, { x: 60, y: 0, ff: 8, fb: -9, ffy: 0, fby: 0, lean: 6, drop: 12, tip: 8, rx: -10, ry: -30, lx: 12, ly: -26 }, { s1x: -58, s1y: -18, cy: 8, sw: 0 }, P.spStomp);
  P.spLandF = syP({}, { drop: 6, lean: 3, tip: 2 }, {}, P.spLand);
  P.spHome = syP({ lean: 4, drop: 1 }, { f: -1, lean: 6, tip: 2, drop: 1 });

  // ---- Whet: round, down on the log, back to back, the saw across their laps with its teeth up
  P.whTurn = syP({ x: 14, drop: 1, rx: 6, ry: -22, re: 1 }, { x: -14, f: -1, drop: 1, rx: 8, ry: -26, lx: 8, ly: -24 }, { sh: 0, s0x: 40, s0y: -24, s1x: -40, s1y: -26, cy: 2, te: 0.1 });
  P.whDown = syP({ x: 10, drop: 8, lean: 3, ff: 13, fb: 9, tip: 12, rx: 13, ry: -22, lx: 18, ly: -20, re: 1 }, { x: -10, f: -1, drop: 14, lean: 3, ff: 15, fb: 10, tip: 12, rx: 13, ry: -30, lx: 18, ly: -28 }, { sh: 0, s0x: 41, s0y: -15, s1x: -41, s1y: -15, cy: 2, te: -1 });
  P.syWhet = syP({ drop: 5, tip: 14, lean: 2 }, { drop: 10.5, tip: 14, lean: 2 }, {}, P.whDown);

  // ---- the grip going. The big one's: her hand comes off, the saw springs back along itself and takes the thin one's legs
  P.slB1 = syP({ x: 19, lean: 12, tip: 14, drop: 3, rx: 10, ry: -38, lx: 18, ly: -28, fby: 5, fb: -11 }, { lean: -6, tip: -8, drop: 2 }, { sh: 0, s0x: 34, s0y: -44, s1x: -36, s1y: -30, cx: 4, cy: 12, sw: 2 });
  P.slB2 = syP({ x: 22, lean: 20, tip: 24, drop: 6, rx: 14, ry: -22, lx: 20, ly: -16, fb: -14, fby: 9 }, { x: -20, lean: -14, tip: -20, drop: 3, y: 4, ff: 12, ffy: 9, fb: 6, fby: 5, rx: -14, ry: -34, lx: 12, ly: -44 }, { sh: 0, s0x: 6, s0y: -54, s1x: -34, s1y: -22, cx: -6, cy: -4, sw: 4 });
  P.slB3 = syP({ x: 24, drop: 11, lean: -4, tip: -10, ff: 16, fb: 10, ffy: 5, fby: 2, rx: -12, ry: -16, lx: 12, ly: -30, re: 1 }, { x: -27, drop: 17, lean: -12, tip: 6, ff: 18, ffy: 7, fb: 13, fby: 3, rx: -13, ry: -22, lx: 8, ly: -34 }, { sh: 0, s0x: 8, s0y: -10, s1x: -62, s1y: -13, cy: -6, sw: 3 });
  P.sySpill = syP({ x: 24, drop: 10, lean: 2, tip: 18, ff: 16, fb: 11, rx: 2, ry: -33, lx: 12, ly: -14, re: -1 }, { x: -27, drop: 15.5, lean: -5, tip: 12, ff: 18, fb: 13, rx: -11, ry: -19, lx: 12, ly: -22 }, { sh: 0, s0x: 4, s0y: -8, s1x: -62, s1y: -10, cy: -8, sw: 0.5 });
  // the thin one's: it catches the big one behind the knees
  P.slT1 = syP({ lean: -5, tip: -6, drop: 2 }, { x: -18, lean: -12, tip: -14, drop: 2, rx: -14, ry: -40, lx: -4, ly: -46, ff: 9, ffy: 6, re: -1 }, { sh: 0, s0x: 40, s0y: -20, s1x: -36, s1y: -52, cx: -4, cy: 12, sw: 2 });
  P.slT2 = syP({ x: 22, y: 5, lean: 12, tip: 16, drop: 3, ff: 6, ffy: 6, fb: -8, fby: 9, rx: 12, ry: -36, lx: 19, ly: -28 }, { x: -24, lean: -20, tip: -22, drop: 8, ff: 15, ffy: 9, fb: 4, rx: -16, ry: -32, lx: 4, ly: -44, re: -1 }, { sh: 0, s0x: 40, s0y: -16, s1x: -4, s1y: -54, cx: 6, cy: -4, sw: 4 });
  P.slT3 = syP({ x: 30, drop: 11, lean: -5, tip: -8, ff: 15, fb: 10, ffy: 4, fby: 2, rx: -11, ry: -16, lx: 13, ly: -29, re: 1 }, { x: -28, drop: 17, lean: -10, tip: 4, ff: 17, ffy: 6, fb: 12, rx: -13, ry: -21, lx: 11, ly: -30 }, { sh: 0, s0x: 62, s0y: -12, s1x: -8, s1y: -10, cy: -6, sw: 3 });
  P.slTd = syP({ x: 30, drop: 10, lean: -2, tip: 12, ff: 16, fb: 11, rx: -10, ry: -14, lx: 13, ly: -20, re: 1 }, { x: -28, drop: 15.5, lean: 2, tip: 20, ff: 17, fb: 13, rx: 1, ry: -41, lx: 10, ly: -22, re: -1 }, { sh: 0, s0x: 62, s0y: -9, s1x: -8, s1y: -8, cy: -8, sw: 0.5 });
  // dazed: sat down back to back, holding each other up
  P.syDaze = syP({ x: 13, f: 1, drop: 10, lean: -4, tip: 22, rx: 4, ry: -12, lx: 12, ly: -13, re: 1, ff: 15, fb: 10 }, { x: -12, f: -1, drop: 15.5, lean: -5, tip: 24, rx: 3, ry: -15, lx: 12, ly: -18, ff: 17, fb: 12 }, { sh: 0, s0x: 46, s0y: -5, s1x: -38, s1y: -6, cy: -4 });

  // ---- arriving, with a log up on the saw; and falling
  P.arCarry = syP({ drop: 3, lean: 2, tip: 4, lx: 10, ly: -34 }, { drop: 3, lean: 1, tip: 2 }, { lg: 1, lgy: -37 });
  P.arHere = syP({ drop: 2, lean: 5, tip: 10, lx: 15, ly: -12 }, { drop: 2, tip: 4 }, {}, P.arCarry);          // (the big one: here)
  P.arNo = syP({ drop: 2, lean: -3, tip: -8, lx: 8, ly: -30 }, { drop: 1, lean: -5, tip: -6, rx: -15, ry: -33, re: -1 }, {}, P.arCarry);          // (her sister: no, there)
  P.arTip = syP({ drop: 7, lean: -3 }, { drop: 8, lean: -4, tip: 4 }, { lgy: -32 }, P.arCarry);
  P.arDrop = syP({ drop: -1, lean: 3, tip: -4, y: 1 }, { drop: -1, lean: 3, tip: -6, y: 1 }, { lgy: -6, sw: 2 }, P.arCarry);
  P.arDown = syP({ drop: 2, tip: 8 }, { drop: 2, tip: 10 }, { lgy: -6, sw: 1 }, P.arCarry);
  P.arDone = syP({}, {}, { lg: 1 });
  P.flHit = syP({ lean: -9, tip: -16, drop: 3, rx: 4, ry: -34 }, { lean: -10, tip: -18, drop: 3, rx: -12, ry: -38, re: -1 }, { sh: 0, s0x: 38, s0y: -34, s1x: -40, s1y: -38, cy: 10, sw: 3 });
  P.flSit = syP({ x: 18, drop: 2, lean: -3, tip: 6, f: -1, rx: 4, ry: -14, lx: 9, ly: -16, re: 1 }, { x: -16, drop: 15.5, lean: -3, tip: 20, ff: 17, fb: 12, rx: -11, ry: -18, lx: 11, ly: -19 }, { sh: 0, s0x: 42, s0y: -6, s1x: -36, s1y: -6, cy: -4 });
  P.flReach = syP({ x: 13, f: -1, drop: 5, lean: 9, tip: 12, rx: 14, ry: -22, lx: 15, ly: -25, ff: 9, fb: -8, re: 1 }, { lx: 12, ly: -25, rx: 9, ry: -23, tip: 2, lean: 2 }, {}, P.flSit);
  P.flUp = syP({ x: 13, f: -1, drop: 3, lean: -8, tip: 0, rx: 13, ry: -24, lx: 15, ly: -26, ff: 11, fb: -8, re: 1 }, { x: -11, drop: 3, lean: 6, tip: 6, ff: 4, fb: -7, lx: 12, ly: -26, rx: 9, ry: -24 }, {}, P.flSit);
  P.flLook = syP({ x: 12, f: 1, drop: 1, lean: 0, tip: 2, rx: -7, ry: -14, lx: 5, ly: -13, re: 1 }, { x: -9, drop: 1, lean: 0, tip: 4, lx: 11, ly: -29, rx: -5, ry: -19, ff: 4, fb: -6 }, {}, P.flSit);          // (a hand on her shoulder)
  P.flDown = syP({ x: 14, f: 1, drop: 5.5, lean: 1, tip: 8, ff: 13, fb: 8, rx: 5, ry: -14, lx: 10, ly: -14, re: 1 }, { x: -11, drop: 11, lean: 1, tip: 10, ff: 14, fb: 9, lx: 14, ly: -27, rx: 5, ry: -18 }, {}, P.flSit);
  P.flStill = syP({ drop: 6, lean: -2, tip: 16 }, { drop: 11.5, lean: 3, tip: 24 }, {}, P.flDown);
  return P;
})();
const SY_SLIP = { b: [[0, 'idle', 0], [0.1, 'slB1', 0.1, 'out'], [0.24, 'slB2', 0.13], [0.42, 'slB3', 0.17, 'in'], [0.62, 'sySpill', 0.18, 'out']], t: [[0, 'idle', 0], [0.1, 'slT1', 0.1, 'out'], [0.24, 'slT2', 0.13], [0.42, 'slT3', 0.17, 'in'], [0.62, 'slTd', 0.18, 'out']] };

// ---------------------------------------------------------------- one of them, for a pose
// the elbow, from the shoulder, the hand and which side it bends to (1 behind and under an arm held out)
function syElbow(s, h, e, L) { const dx = h.x - s.x, dy = h.y - s.y, D = clamp(Math.hypot(dx, dy), 0.5, L * 2 - 0.05), o = Math.sqrt(Math.max(0, L * L - D * D / 4)) * e; return { x: (s.x + h.x) / 2 - dy / D * o, y: (s.y + h.y) / 2 + dx / D * o }; }
function syRig(C, p) {
  const g = k => p[C.k + k], go = clamp(g('go') || 0, 0, 1), q = { ff: g('ff'), fb: g('fb'), ffy: g('ffy'), fby: g('fby'), drop: g('drop'), lean: g('lean'), rEx: 0, rEy: 0, lEx: 0, lEy: 0, rHx: g('rx'), rHy: g('ry'), lHx: g('lx'), lHy: g('ly') }, up = g('y');
  let tip = g('tip');
  if (go > 0.02) {
    const ph = g('g') * Math.PI, s = Math.sin(ph), c = Math.cos(ph), A = C.step * 0.46;
    q.ff = lerp(q.ff, 1 + A * s, go); q.fb = lerp(q.fb, 1 - A * s, go); q.ffy += go * Math.max(0, c) * 6; q.fby += go * Math.max(0, -c) * 6;
    q.drop += go * (2 * Math.abs(s) - 0.5); q.lean += go * 2; tip += go * 3 * Math.abs(s);
  }
  const f0 = g('f') * 2.2, f = Math.abs(f0) < 0.4 ? (f0 < 0 ? -0.4 : 0.4) : clamp(f0, -1, 1), X = g('x'), G = castRig(C, q), M = o => ({ x: X + f * o.x, y: o.y - up }), T = { M, f, X, up, tip, lean: G.lean, hipY: G.hipY, headY: G.headY, s: f < 0 ? -1 : 1 };
  for (const k of ['front', 'back']) T[k] = { H: M(G[k].H), K: M(G[k].K), F: M(G[k].F) };
  T.sR = M(G.sR); T.sL = M(G.sL); T.hand = M(G.hand); T.handL = M(G.handL);
  if (g('two') > 0) T.handL = ntMix(T.handL, { x: T.hand.x + T.s * 1.5, y: T.hand.y - 5 }, smooth(g('two')));
  const fit = (s, h) => { const d = Math.hypot(h.x - s.x, h.y - s.y), m = C.L * 2 - 0.3; return d > m ? ntMix(s, h, m / d) : h; };
  T.hand = fit(T.sR, T.hand); T.handL = fit(T.sL, T.handL);
  T.elR = syElbow(T.sR, T.hand, g('re') * T.s, C.L); T.elL = syElbow(T.sL, T.handL, g('le') * T.s, C.L);
  return T;
}
// both of them, and the line the saw takes: S, from the thin one's end to the big one's
function syAll(p) {
  const B = syRig(SYB, p), T = syRig(SYT, p), S = [], n = 18, mid = G => ({ x: G.hand.x + G.s * 0.8, y: G.hand.y - 2.5 });
  const E0 = ntMix({ x: p.s0x, y: p.s0y }, mid(B), clamp(p.h0, 0, 1)), E1 = ntMix({ x: p.s1x, y: p.s1y }, mid(T), clamp(p.h1, 0, 1)), C = { x: (E0.x + E1.x) / 2 + p.cx, y: (E0.y + E1.y) / 2 + p.cy }, c = (B.X + T.X) / 2 + 1, sh = clamp(p.sh, 0, 1);
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = (1 - k) * (1 - k), b = 2 * k * (1 - k), d = k * k, o = { x: a * E1.x + b * C.x + d * E0.x, y: a * E1.y + b * C.y + d * E0.y };
    if (sh > 0) {          // (over their shoulders: level on the thin one, down to the big one, both ends hanging)
      const x = lerp(c - 39, c + 41, k), lx = x - c, y = lerp(-32.5 + p.t_drop - p.t_y, -22.5 + p.b_drop - p.b_y, smooth(clamp((lx + 13) / 34, 0, 1))) + 1.6 * Math.sin(k * Math.PI * 2) + (k < 0.14 ? (0.14 - k) * 34 : 0) + (k > 0.86 ? (k - 0.86) * 30 : 0) + p.tl * lx / 10;
      o.x = lerp(o.x, x, sh); o.y = lerp(o.y, y, sh);
    }
    if (p.sw > 0.05) o.y += p.sw * Math.sin(k * Math.PI * 3) * Math.sin(p.wt) * 1.1;
    o.y = Math.min(o.y, -3.5); S.push(o);
  }
  return { B, T, S };
}

// ---------------------------------------------------------------- drawing
// a letter map turned by f: mirrored when she faces away, narrower as she turns. px: the column over her spine
const SY_TURNED = new Map();
function syTurn(map, f, px) {
  const q = Math.round(f * 5) / 5 || (f < 0 ? -0.2 : 0.2); let m = SY_TURNED.get(map); if (!m) SY_TURNED.set(map, m = {}); if (m[q]) return m[q];
  const n = map[0].length, a = Math.floor(Math.min(-px * q, (n - px) * q)), b = Math.ceil(Math.max(-px * q, (n - px) * q)), rows = map.map(r => { let s = ''; for (let x = a; x < b; x++) s += r[Math.floor((x + 0.5) / q + px)] || '.'; return s; });
  return (m[q] = { rows, x: a });
}
function sySaw(P, R, glint, te) {
  const n = P.length, N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l }; }), w = Math.abs(te) < 0.15 ? 0.15 : te;
  const up = P.map((q, i) => ntOff(q, -N[i].x * 3.2 * w, -N[i].y * 3.2 * w)), lo = P.map((q, i) => { const k = (2 + 2.2 * Math.sin(i / (n - 1) * Math.PI)) * w; return ntOff(q, N[i].x * k, N[i].y * k); });
  prPart(); for (let i = 0; i < n - 1; i++) prPoly([up[i], up[i + 1], lo[i + 1], lo[i]], R.steel, 0.35);
  for (let i = 0; i < n - 1; i++) {
    const m = Math.max(1, Math.round(Math.hypot(lo[i + 1].x - lo[i].x, lo[i + 1].y - lo[i].y) / 3));
    for (let j = 0; j < m; j++) { const a = ntMix(lo[i], lo[i + 1], j / m), b = ntMix(lo[i], lo[i + 1], (j + 0.75) / m), t = ntOff(ntMix(a, b, 0.5), N[i].x * 2.6 * w, N[i].y * 2.6 * w); prLine(a, t, R.steel.m); prLine(b, t, R.steel.l); prDot(t, R.steel.h); }
  }
  for (let i = 0; i < n - 1; i++) { const g = Math.abs(i / (n - 2) - glint); for (let s = 0; s < 5; s++) prLine(ntMix(up[i], lo[i], s / 4.2), ntMix(up[i + 1], lo[i + 1], s / 4.2), g < 0.1 ? (s < 3 ? R.steel.h : R.steel.l) : g < 0.22 ? (s < 2 ? R.steel.h : R.steel.l) : s === 0 ? R.steel.h : s < 3 ? R.steel.l : R.steel.m, true); }
  for (const i of [0, n - 1]) { const q = P[i], v = N[i]; prPart(); prCap(ntOff(q, v.x * 5, v.y * 5), ntOff(q, -v.x * 8, -v.y * 8), 1.4, 1.4, R.wood); prDot(ntOff(q, -v.x * 7, -v.y * 7), R.wood.h); prPart(); prCap(ntOff(q, -v.x * 1.5, -v.y * 1.5), ntOff(q, v.x * 1.5, v.y * 1.5), 1.9, 1.9, R.steel); }
}
function syArm(s, e, h, R, r, far) {
  const K = far ? R.skinF : R.skin, W = far ? R.shirtF : R.shirt;
  prPart(); prCap(s, ntMix(s, e, 0.8), r + 0.5, r + 0.4, W); prPart(); prCap(ntMix(s, e, 0.62), ntMix(s, e, 0.86), r + 0.9, r + 0.9, W);
  prPart(); prCap(ntMix(s, e, 0.85), e, r, r, K); prPart(); prCap(e, h, r + 0.2, r - 0.5, K); prPart(); prEll(h, r * 0.85, r * 0.8, K);
}
function syLegs(C, G, R) {
  const r = C.leg, s = G.s;
  for (const [L, W] of [[G.back, R.woolF], [G.front, R.wool]]) {
    const m = ntMix(L.K, L.F, 0.45);
    prPart(); prCap(L.H, L.K, r, r * 0.9, W); prPart(); prCap(L.K, m, r * 0.9, r * 0.85, W); prPart(); prCap(m, L.F, r * 0.78, r * 0.74, R.boot);
    prPart(); prCap(ntOff(m, -r * 0.5, 0), ntOff(m, r * 0.5, 0.2), 1, 1, R.boot); prLine(ntOff(m, -r * 0.6, -0.6), ntOff(m, r * 0.6, -0.4), R.boot.h, true);
    prPart(); prCap(ntOff(L.F, -s, 0.8), ntOff(L.F, s * (r + 1.4), 1), 1.6, 1.4, R.boot); prDot(ntOff(L.F, s * (r + 0.4), -0.2), R.boot.h);
  }
}
function syTorso(C, G, ch) {
  const m = syTurn(C.torso, G.f, C.tw), n = C.torso.length;
  m.rows.forEach((row, j) => { prPart(); prArt([row], ch, Math.round(G.X + m.x + G.f * G.lean * (1 - j / (n - 2))), Math.round(G.hipY - G.up) - (n - 2) + j); });
}
function syHeadAt(G, x, y) { const a = Math.round(G.tip / 8) * 8 * D2R, dx = x - 8, dy = y - 16; return G.M({ x: G.lean + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }); }
function syHead(C, G, R, ch, p) {
  const kt = p[C.k + 'kt'], dir = d => (G.s < 0 ? 180 - d : d), m = syTurn(C.head, G.f, 8), hy = Math.round(G.headY - G.up), hx = Math.round(G.X + G.f * G.lean);
  // (droop bends toward straight down, 90: the same on either side)
  if (C === SYT) { prPart(); prChain(ntCurve(syHeadAt(G, 2, 8), dir(lerp(118, kt, 0.7)), 8, 3, 0.75), [1.5, 1.8, 1.8, 1.7, 1.6, 1.4, 1.5, 0.7], R.hair); }
  for (const d of [kt, kt + 26]) { prPart(); prNoRim(); prChain(ntCurve(syHeadAt(G, 1, 5), dir(d), 4, 2.2, 0.4), [1.3, 1.2, 0.9, 0.5], R.red); }
  prPart(); prArtRot(m.rows, ch, hx + m.x, hy, Math.round(G.tip / 8) * 8 * G.s, hx, hy + 16);
}
// the log they brought: what they sit on (in the sprite while they carry it, then sawyers-fx.js has it on the floor)
function syLog(x, y, R, w = 27, r = 5.2) {
  const B = { d: R.wood.d, m: R.wood.d, l: R.wood.m, h: R.wood.l, sep: R.wood.d };
  prPart(); prCap({ x: x - w, y }, { x: x + w, y }, r, r, B);
  for (let i = 0; i < 26; i++) { const a = hash2(i, 1, 4) * 2 - 1, b = hash2(i, 2, 4) * 1.7 - 0.9, l = 3 + 7 * hash2(i, 3, 4); prLine({ x: x + a * (w - 2), y: y + b * r * 0.8 }, { x: x + a * (w - 2) + l, y: y + b * r * 0.8 }, b < -0.3 ? R.wood.m : R.wood.d, true); }
  prPart(); prEll({ x: x + w, y }, 2.6, r, R.chip); prPart(); prEll({ x: x + w, y }, 1.5, r * 0.6, R.wood); prEll({ x: x + w, y }, 0.8, r * 0.3, R.chip); prPart(); prCap({ x: x - w * 0.4, y: y - r }, { x: x - w * 0.46, y: y - r - 3 }, 1.5, 1.1, B);
}

function syFiling(p, side, t, w) {
  const k = side === 't' ? 't_' : 'b_', o = k === 't_' ? 'b_' : 't_', s = (t * 1.25) % 1, q = s < 0.55 ? smooth(s / 0.55) : 1 - smooth((s - 0.55) / 0.45);
  p.file = side === 't' ? 2 : 1; p[k + 'rx'] = lerp(p[k + 'rx'], 9 + 11 * q, w); p[k + 'ry'] += s > 0.55 ? -3 * Math.sin(Math.PI * (s - 0.55) / 0.45) * w : 0; p[k + 'lean'] += 4 * q * w; p[k + 'tip'] += 3 * q * w; p[o + 'tip'] += 3 * Math.sin(t * 0.9) * w; p[o + 'lean'] -= w;
}
// who a hit of the party's is landing on (the view asks for hitX and hitY while it lands)
const syHitSide = () => { const F = typeof View !== 'undefined' && View.F, a = F && F.act; return a && a.actor.side === 'hero' ? sySide(a) : 'b'; };
let sySide1 = 'b';          // (the last one hit: whose flinch it is)
ART.sawyers = {
  rest: 'idle', facing: 'left', poses: SY_POSES, mass: 1.3, noSwing: true, front: 24, tall: 58, face: { x: 18, y: -32 },
  // (the depth blur lets go while one of them is up in the air, and while a pine is being cut)
  blurK(v, t) { const a = View.F && View.F.act, p = v.p; let k = p ? smooth(clamp((p.t_y - 14) / 34, 0, 1)) : 0; if (a && a.actor === v.u && a.id === 'syTimber' && a.blows.length) k = Math.max(k, smooth(clamp((t - a.t0 - 0.5) / 0.6, 0, 1)) * (1 - smooth(clamp((t - a.blows[0].L - 0.1) / 0.5, 0, 1)))); return 1 - 0.9 * k; },
  get hitX() { return syHitSide() === 't' ? -9 : 22; }, get hitY() { return syHitSide() === 't' ? 33 : 22; },
  shoulder: p => ({ x: p.b_x + p.b_rx, y: p.b_ry }),
  // the one who was hit; the other one winces
  hurt(h, p) {
    const k = sySide1 === 't' ? 't_' : 'b_', o = k === 't_' ? 'b_' : 't_', f = p[k + 'f'] < 0 ? -1 : 1;
    return { [k + 'lean']: p[k + 'lean'] - 9 * f, [k + 'tip']: p[k + 'tip'] - 16, [k + 'drop']: p[k + 'drop'] + 3, [k + 'lx']: p[k + 'lx'] + 3, [k + 'ly']: p[k + 'ly'] - 9, [o + 'tip']: p[o + 'tip'] + 12, [o + 'lean']: p[o + 'lean'] - 2, [o + 'drop']: p[o + 'drop'] + 2, sw: 2.2 };
  },
  // Standing by: one leans on her end of the saw and it lifts the other onto her toes; then the other way. Aimed at: each points
  // at the other. Left alone for a round: she leans back and rolls her shoulders. When a move has landed they slap hands.
  idle(p, t, id, c) {
    const v = c && c.syV, S = v && syOf(v.u);
    if (c.stance === 'sySpill' && v && v.syFallT != null) {
      const s = t - v.syFallT, K = SY_SLIP[S.spill || 'b'].map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })); Object.assign(p, poseAt(K, SY_POSES, 'idle', s));
      if (s > 0.7) { const a = S.spill === 't' ? 't_' : 'b_', o = S.spill === 't' ? 'b_' : 't_', k = smooth((s - 0.7) / 0.4); p[a + 'tip'] += 4 * Math.sin(t * 2.6) * k; p[a + 'rx'] += 1.5 * Math.sin(t * 7) * k; p[o + 'tip'] += 3 * Math.sin(t * 1.7 + 1) * k; }
      return;
    }
    if (c.stance === 'syWhet') {          // (long strokes of the file, away from her; her sister keeps the saw still)
      if (S && S.file) syFiling(p, S.file, t, 1); return;
    }
    const br = k => 0.5 + 0.5 * Math.sin(t * 1.7 + k); p.b_drop += 0.9 * br(0); p.t_drop += 0.9 * br(1.8);
    const dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.35) : 0;
    if (dz > 0) { const D = SY_POSES.syDaze; for (const k in D) if (k !== 'adv') p[k] = lerp(p[k], D[k], dz); p.b_tip += 4 * Math.sin(t * 1.9) * dz; p.t_tip += 4 * Math.sin(t * 1.9 + 0.6) * dz; p.t_lean += 1.5 * Math.sin(t * 1.9) * dz; return; }
    // (a: the big one leans on her end. b: the thin one has her own back)
    const T = (t + id * 2.7) % 11, calm = c.aimed ? 0 : 1, a = castBump(T, 3, 4.5, 0.35, 0.3) * calm, b = castBump(T, 4.7, 6.2, 0.35, 0.35) * calm;
    p.tl = 3.2 * a - 2.6 * b; p.b_drop += 3.5 * a - b; p.b_lean += 4 * a - 2 * b; p.b_y += 3.4 * b; p.b_tip += 6 * a - 8 * b; p.t_y += 4 * a; p.t_drop += 4 * b - 2 * a; p.t_lean += -3 * a + 3 * b; p.t_tip += -8 * a + 6 * b; p.t_rx += -5 * a; p.t_ry += -5 * a;
    if (c.aimed) { p.b_rx = -15; p.b_ry = -24; p.b_tip -= 8; p.b_lean += 2; p.t_lx = 17; p.t_ly = -33; p.t_tip -= 6; p.t_lean -= 3; }
    if (S && !S.firm) for (const [k, w] of [['b_', S.w.b], ['t_', S.w.t]]) if (w > 0 && calm) { const q = t * (2.4 + w); p[k + 'lean'] -= 3 + 2.5 * w; p[k + 'tip'] += 3; p[k + 'drop'] += 1.5 * w; if (k === 'b_') { p.b_lx = 11 + 2.5 * Math.cos(q); p.b_ly = -15 + 3 * Math.sin(q); } else { p.t_rx = -9 + 2.5 * Math.cos(q); p.t_ry = -22 + 3 * Math.sin(q); } }
    const s = v ? t - (v.sySlap || -9) : 9;
    if (s > 0 && s < 0.95) { const k = castBump(s, 0.05, 0.9, 0.22, 0.3), hit = s > 0.3 ? Math.exp(-(s - 0.3) * 9) : 0; p.b_rx = lerp(p.b_rx, -17, k); p.b_ry = lerp(p.b_ry, -33 + 3 * hit, k); p.t_lx = lerp(p.t_lx, 15, k); p.t_ly = lerp(p.t_ly, -32 - 2 * hit, k); p.b_tip -= 3 * k; p.t_tip -= 4 * k; }          // (neither of them looks)
  },
  // how each of them is moving: her stride from the ground she covers, her kerchief from how fast
  state(v, p, t, a) {
    if (a && a.id === 'syWhet' && t - a.t0 > 0.8) syFiling(p, a.syFile, t, smooth((t - a.t0 - 0.8) / 0.3));
    else if (v.u.stance === 'syWhet' && syOf(v.u).file && !a) p.file = syOf(v.u).file === 't' ? 2 : 1;
    if (a && a.id === 'syTimber') a.blows.forEach((b, i) => { if (i) for (const [k, d] of [['b_', 0.02], ['t_', 0.06]]) { const s = (t - b.L - d) / 0.26; if (s > 0 && s < 1) { p[k + 'y'] += 4 * Math.sin(Math.PI * s); p[k + 'tip'] -= 6 * Math.sin(Math.PI * s); } } });          // (the floor jumps under them each time it lands)
    const s = v.flip ? -1 : 1, Q = v.syQ || (v.syQ = {}), dt = clamp(t - (Q.t == null ? t : Q.t), 0, 0.1);
    for (const C of [SYB, SYT]) {
      const k = C.k, X = v.x + s * p[k + 'x'], Y = p[k + 'y'], q = Q[k] || (Q[k] = { X, Y, g: 0, go: 0, kt: 158, vx: 0, T: 0 }), f = p[k + 'f'] < 0 ? -1 : 1;
      if (dt > 0) {
        const d = X - q.X, far = Math.abs(d) > 60; q.vx += ((far ? 0 : d / dt) - q.vx) * (1 - Math.exp(-dt * 22)); const fw = q.vx * s * f, air = Y > 5;
        if (!far && !air) q.g += d * s * f / C.step; const on = air ? 0 : clamp((Math.abs(q.vx) - 26) / 60, 0, 1); q.go += (on - q.go) * (1 - Math.exp(-dt * 18));
        const want = clamp(158 + fw * 0.2 - (Y - q.Y) / dt * 0.16, 100, 250); q.kt += (want - q.kt) * (1 - Math.exp(-dt * 11));
        const n = Math.floor(q.g + 0.5); if (q.n != null && n !== q.n && q.go > 0.5 && t - q.T > 0.07 && v.alpha > 0.3) { q.T = t; Sfx.play('syStep', 0, { big: C === SYB }); Fx.dust({ x: X, y: v.y, dir: -Math.sign(q.vx) || 1, n: C === SYB ? 4 : 2, t0: t }); } q.n = n;
        q.X = X; q.Y = Y;
      }
      p[k + 'g'] = q.g; p[k + 'go'] = q.go; p[k + 'kt'] = q.kt + 5 * Math.sin(t * 3 + (C === SYB ? 0 : 1.5));
    }
    Q.t = t; p.wt = p.sw > 0.05 ? t * 44 : 0;
    const g = (t * 0.55 + v.u.id * 0.3) % 2.4; p.gl = p.sw > 0.6 ? (t * 3.2) % 1 : g < 1 ? g : -1;
  },
  // Timber's second pine stands nearer the party than the first
  liftOf(p, v, t, a) { return a.id === 'syTimber' && a.syPine ? { x: View.dirOf(v.u) * SY_NEXT * clamp(p.dz / SY_UP, 0, 1), y: 0 } : null; },
  // Crosscut: whoever it is gets dragged a little each way with the saw
  carryOf(v, t, a) {
    if (a.id !== 'syCross') return null;
    for (const b of a.blows) { const s = t - b.L; if (s < 0 || s > 0.42 || !b.grade || b.grade === 'clean') continue; const way = b.def.pull === 1 ? -1 : 1; return { x: Math.round(View.dirOf(a.actor) * way * (b.grade === 'good' ? 3 : 7) * (s < 0.12 ? easeOut(s / 0.12) : 1 - smooth((s - 0.12) / 0.3))), y: 0 }; }
    return null;
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SY_ALL), R = SY_ALL.R, { B, T, S } = syAll(p);
    prBegin(-125, -165, 185, 22);
    if (p.lg > 0.5) syLog(p.lgx, p.lgy, R);
    syArm(T.sL, T.elL, T.handL, R, SYT.arm, true); syLegs(SYT, T, R); syTorso(SYT, T, ch);
    syArm(B.sL, B.elL, B.handL, R, SYB.arm, true); syLegs(SYB, B, R); syTorso(SYB, B, ch);
    sySaw(S, R, p.gl, p.te);
    syHead(SYT, T, R, ch, p); syHead(SYB, B, R, ch, p);
    if (p.file > 0.5) { const G = p.file > 1.5 ? T : B, h = G.hand; prPart(); prCap(ntOff(h, -G.s * 4, -0.5), ntOff(h, -G.s * 0.5, 0), 1.4, 1.2, R.wood); prPart(); prCap(h, ntOff(h, G.s * 10, 1.5), 1.2, 0.8, R.steel); prLine(h, ntOff(h, G.s * 9, 0.6), R.steel.h, true); }
    syArm(T.sR, T.elR, T.hand, R, SYT.arm, false); syArm(B.sR, B.elR, B.hand, R, SYB.arm, false);
    sprKeep(st, true, o.tint, '#e6ecf4');
  },
};
smoothArt(ART.sawyers, { hold: { b_lean: 0.5, t_lean: 0.5, b_drop: 0.4, t_drop: 0.4 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.sawyers = { slant: 0, line: '#12080a', drop: '#3c0a0c', fill: ['#ffffff', '#d4e2e8', '#8fa3ae', '#4d5d6a', '#1c242c'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'sawyers') c.syV = v; return c; };
}
