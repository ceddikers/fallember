'use strict';
// THE TWO WHO STAYED, drawn: their bodies, effects, sounds, entrance and fall (moves: twostayed-moves.js). The look picked 2026-12-20 (A, the Last Dance:
// docs/look/foes/area3act3/3-two-who-stayed.png): a man of gold fire and a woman of pale blue, foreheads close, turning very slowly. Their feet are flame.
//
// Two people on one set of channels (x+ toward the party): the man's start with m, the woman's with w. For each:
//   x up dy   where (from the middle of the two), how far off the floor, how far nearer to us   fl  1: facing away from the party
//   ff fb fy by  the feet   dr ln tp  how low, how far bent, the head   rx ry lx ly  the two hands   hb  how far the hair flies   sk  how far the coat or skirt swings out

const TWS_G = ['#3c0e08', '#8c3008', '#dc7418', '#ffd468'], TWS_P = ['#12183c', '#2c4488', '#5c90dc', '#c8ecff'], TWS_GS = ['#a84c10', '#f0a03c', '#ffdc88', '#fffce4'], TWS_PS = ['#3c5cac', '#88b8f0', '#cceeff', '#ffffff'];
const TWS_FG = ['#fffbe0', '#ffe890', '#ffb83c', '#d06810', '#6c2004'], TWS_FP = ['#ffffff', '#d8f0ff', '#98c0f0', '#5878c0', '#283468'];
const TWS_FACE = ['..SSSSSSS.', '.SSSSSSSSS', 'sSSSSSSSSS', 'sSJJSTSJJs', 'sSSSSSTSSs', 'sSSSSSSSs.', 'aSSSSSSa..', '.asSSSa...', '..sSSs....', '...ss.....'], twsHead = (top, left) => clbHead(top.concat(TWS_FACE.map((f, i) => ((left[i] || '') + '.........').slice(0, 9) + f)));
const twsWho = (T, S, dims, head, left, torso) => { const C = clbPerson({ cloth: T, red: T, skin: S, pal: { J: T[0], W: T[1], V: T[2], X: T[3], e: T[0], w: S[3], k: T[0], g: T[2], G: S[3] }, dims }); C.head = twsHead(head, left); C.torso = clbTorso({ 1: 'c', 2: 'C', 3: 'd', 4: 'D', a: 'q', A: 'r', B: 'R' }, torso); return C; };
const TWS_M = twsWho(TWS_G, TWS_GS, { hip: 24, sh: 12, thigh: 11, shin: 11.6, headUp: 30 }, ['', '......JJJJJJJJ..........', '....JJWVXVVWWWJJ........', '...JWVXVVVWWVVWWJ.......', '...JWVVWWWVVWWWWWJ......', '...JWVWWWJJWWJJWJ.......'], ['...JWVWWJ', '...JWVWJ.', '....JWWJ.', '.....JJ..'], { 1: '...1223TT3221...', 2: '..122334T43321..' });
const TWS_W = twsWho(TWS_P, TWS_PS, { hip: 21, sh: 10.6, thigh: 9.6, shin: 10, headUp: 29 }, ['..JJJ...................', '.JWVWJJJJJJJJ...........', '.JVXVWWVXVVVWJJ.........', '.JWVWJVXVVVWWVWJ........', '..JJWVVVWWWVVWWWJ.......', '...JWVWWWJJWWJJWJ.......'], ['...JWVWWJ', '...JWVVWJ', '...JWVWJ.', '...JWVWJ.', '....JWVWJ', '....JWVWJ', '.....JWJ.', '.....JWJ.', '......J..'], { 4: '...1234444321...', 5: '...1234444321...', 6: '...1234444321...', 7: '....12344321....', 8: '....12344321....', 9: '...1234444321...' });
const TWS_POSES = (function () {
  const Z = Object.assign({}, CAST_BASE, EDG_STAND), M0 = { x: -12, up: 0, dy: 0, fl: 0, ff: 6, fb: -5, fy: 0, by: 0, dr: 0, ln: 1, tp: 8, rx: 17, ry: -26, lx: 17, ly: -37, hb: 0, sk: 0, still: 0 }, W0 = { x: 12, up: 0, dy: 0, fl: 1, ff: 4, fb: -5, fy: 0, by: 0, dr: 0, ln: 1, tp: 4, rx: 10, ry: -36, lx: 22, ly: -37, hb: 0, sk: 0, still: 0 };
  const pre = (k, o) => { const r = {}; for (const n in o) r[k + n] = o[n]; return r; }, mk = (m, w, o = {}, f) => Object.assign({}, f || Object.assign({}, Z, pre('m', M0), pre('w', W0)), pre('m', m), pre('w', w), o), P = { idle: mk({}, {}) }; P.home = P.idle;
  // ---- they let go with one hand each, and look round at you
  P.tsTurnTo = mk({ x: -13, ln: 3, tp: 0, rx: 18, ry: -30, lx: 10, ly: -28 }, { x: 13, fl: 0, ln: 2, tp: 0, ff: 6, fb: -6, rx: -14, ry: -32, lx: 14, ly: -30, sk: 0.2 });
  P.tsHome = mk({ x: -15, fl: 1, ln: 5, rx: 12, ry: -28, lx: 9, ly: -26, hb: 0.4, sk: 0.4 }, { x: 12, fl: 1, ln: 4, rx: 8, ry: -28, lx: 18, ly: -32, hb: 0.5, sk: 0.4 }, { adv: 0, go: 1 });
  // ---- Hand in Hand: down, and then one goes either side of you with their arms out between them
  P.tsReady = mk({ x: -14, dy: -3, ff: 12, fb: -11, dr: 5, ln: 5, rx: 18, ry: -25, lx: -2, ly: -26 }, { x: 12, dy: 3, fl: 0, ff: 11, fb: -10, dr: 5, ln: 5, rx: -13, ry: -22, lx: 12, ly: -28, hb: 0.2, sk: 0.2 }, { adv: 0.05 });
  P.tsRunA = mk({ x: -18, dy: -5, ln: 11, rx: 22, ry: -33, lx: -8, ly: -28, hb: 0.8, sk: 0.8 }, { x: 18, dy: 5, fl: 0, ln: 10, rx: -20, ry: -32, lx: -10, ly: -38, hb: 0.8, sk: 0.8 }, { adv: 0.72, go: 1 });
  P.tsLine = mk({ x: 2, dy: -6, ff: 15, fb: -15, dr: 2, ln: 12, rx: 24, ry: -37, lx: -14, ly: -34, hb: 1, sk: 1 }, { x: 46, dy: 6, fl: 0, ff: 14, fb: -13, dr: 2, ln: 11, rx: -21, ry: -36, lx: -14, ly: -44, hb: 1, sk: 1 }, { adv: 1 });
  P.tsLineF = mk({ x: 34, ln: 6, rx: 22, ry: -33, hb: 0.8, sk: 0.7 }, { x: 72, ln: 4, rx: -18, ry: -32, hb: 0.8, sk: 0.7 }, {}, P.tsLine);
  P.tsRound = mk({ x: 46, dy: 6, fl: 1, ff: 11, fb: -12, dr: 4, ln: 6, rx: -18, ry: -32, lx: -14, ly: -30, hb: 0.7, sk: 1 }, { x: 78, dy: -6, fl: 1, ff: 11, fb: -11, dr: 4, ln: 5, rx: 18, ry: -32, lx: -8, ly: -38, hb: 0.8, sk: 1 }, { adv: 1 });
  P.tsLineB = mk({ x: 5, dy: 6, fl: 1, ff: 15, fb: -14, dr: 2, ln: 12, rx: -20, ry: -34, lx: -12, ly: -42, hb: 1, sk: 1 }, { x: 47, dy: -6, fl: 1, ff: 14, fb: -13, dr: 2, ln: 11, rx: 22, ry: -35, lx: -14, ly: -42, hb: 1, sk: 1 }, { adv: 1 });
  P.tsLineBF = mk({ x: -26, ln: 6, hb: 0.7, sk: 0.7 }, { x: 10, ln: 4, hb: 0.8, sk: 0.7 }, {}, P.tsLineB);
  // ---- Back to Back: wound up shoulder to shoulder, then round and round with both arms straight out
  P.tsBack = mk({ x: -8, fl: 1, ff: 8, fb: -4, dr: 3, ln: -2, tp: 4, rx: 8, ry: -32, lx: 10, ly: -28 }, { x: 8, fl: 0, ff: 7, fb: -4, dr: 3, ln: -2, tp: 4, rx: 7, ry: -30, lx: 9, ly: -26 }, { adv: 1 });
  P.tsBackB = mk({ ff: 11, dr: 9, ln: -4, tp: 12, rx: 0, ry: -30, lx: 2, ly: -26 }, { ff: 10, dr: 9, ln: -4, tp: 12, rx: 0, ry: -28, lx: 2, ly: -24 }, {}, P.tsBack);
  const sp = (a, b) => mk({ x: -9 * a, fl: a > 0 ? 1 : 0, dy: -4 * b, ff: 13, fb: -9, dr: 1, ln: 4, tp: -6, rx: 26, ry: -38, lx: -19, ly: -40, hb: 1, sk: 1 }, { x: 9 * a, fl: a > 0 ? 0 : 1, dy: 4 * b, ff: 12, fb: -9, dr: 1, ln: 4, tp: -6, rx: 24, ry: -35, lx: -18, ly: -38, hb: 1, sk: 1 }, { adv: 1 });
  P.tsSpinA = sp(1, 1); P.tsSpinB = sp(-1, -1); P.tsSpinC = sp(1, -1); P.tsSpinF = mk({ ff: 14, dr: 8, ln: 8, rx: 20, ry: -26, lx: -16, ly: -28, hb: 0.5, sk: 0.4 }, { ff: 13, dr: 9, ln: 8, rx: 18, ry: -22, lx: -15, ly: -26, hb: 0.5, sk: 0.4 }, {}, P.tsSpinC);
  // ---- Step for Step: his foot, hers, and both
  P.tsKickA = mk({ x: 2, dy: 3, ff: 4, fb: -9, fy: 10, dr: 3, ln: -5, rx: -14, ry: -32, lx: 10, ly: -40 }, { x: -16, dy: -3, fl: 0, ff: 6, fb: -8, dr: 3, ln: 2, rx: -9, ry: -28, lx: 8, ly: -32 }, { adv: 1 });
  P.tsKick = mk({ x: 9, dy: 3, ff: 21, fb: -7, fy: 21, ln: -11, tp: 2, rx: -18, ry: -30, lx: 5, ly: -42, hb: 0.5, sk: 0.8 }, { x: -18, dy: -3, fl: 0, ff: 8, fb: -8, dr: 4, ln: 2, rx: -12, ry: -26, lx: 10, ly: -32, hb: 0.3, sk: 0.2 }, { adv: 1 });
  P.tsKickB = mk({ x: -8, dy: -3, ff: 9, fb: -9, dr: 4, ln: 2, rx: 16, ry: -34, lx: -8, ly: -32, sk: 0.5 }, { x: 6, dy: 4, fl: 0, ff: 5, fb: -7, fy: 12, dr: 2, ln: -5, rx: -14, ry: -32, lx: 10, ly: -38, hb: 0.6, sk: 0.7 }, { adv: 1 });
  P.tsKick2 = mk({ x: -14, dy: -3, ff: 10, fb: -9, dr: 5, ln: 2, rx: 19, ry: -32, lx: -10, ly: -28, sk: 0.3 }, { x: 13, dy: 4, fl: 0, ff: 19, fb: -6, fy: 25, ln: -12, tp: 2, rx: -19, ry: -29, lx: 4, ly: -42, hb: 1, sk: 1 }, { adv: 1 }); P.tsKick2F = mk({}, { ff: 16, fy: 15, ln: -8, sk: 0.7 }, {}, P.tsKick2);
  P.tsKickC = mk({ x: -10, dy: -4, ff: 8, fb: -9, dr: 10, ln: 6, rx: 14, ry: -24, lx: -10, ly: -24 }, { x: 6, dy: 4, fl: 0, ff: 8, fb: -8, dr: 10, ln: 6, rx: -6, ry: -22, lx: 12, ly: -24, hb: 0.3, sk: 0.3 }, { adv: 1 });
  P.tsKick3 = mk({ x: 4, up: 15, dy: -4, ff: 21, fb: -2, fy: 14, by: 10, ln: -13, tp: 2, rx: 12, ry: -40, lx: -14, ly: -36, hb: 1, sk: 1 }, { x: 11, up: 6, dy: 4, fl: 0, ff: 19, fb: -2, fy: 13, by: 8, ln: -13, tp: 2, rx: 5, ry: -42, lx: -16, ly: -34, hb: 1, sk: 1 }, { adv: 1 });
  P.tsKick3F = mk({ x: -4, up: 0, ff: 13, fb: -10, fy: 0, by: 0, dr: 8, ln: 8, rx: 14, ry: -24, lx: -14, ly: -26, hb: 0.4, sk: 0.4 }, { x: 14, up: 0, ff: 12, fb: -9, fy: 0, by: 0, dr: 8, ln: 8, rx: -12, ry: -22, lx: 12, ly: -24, hb: 0.4, sk: 0.4 }, {}, P.tsKick3);
  // ---- Yours and Mine: a thread drawn out between their hands, and one thrown by each
  P.tsPull = mk({ x: -15, ln: -4, rx: 8, ry: -40, lx: 17, ly: -32 }, { x: 15, ln: -4, rx: 8, ry: -38, lx: 16, ly: -32 }); P.tsCast = mk({ x: -10, dy: -3, ff: 14, fb: -11, dr: 3, ln: 11, rx: 27, ry: -42, lx: -8, ly: -30, hb: 0.7, sk: 0.6 }, { x: 13, ln: -2, ff: 5, rx: 6, ry: -30, lx: 12, ly: -28 });
  P.tsPullB = mk({ x: -14, ln: -2, rx: 8, ry: -32, lx: 14, ly: -30 }, { x: 12, fl: 0, ln: -5, ff: 5, rx: -10, ry: -40, lx: 8, ly: -34, hb: 0.2 }); P.tsCastB = mk({ x: -15, ln: -2, rx: 12, ry: -28, lx: 8, ly: -28 }, { x: 16, fl: 0, ff: 13, fb: -10, dr: 3, ln: 11, rx: 25, ry: -40, lx: -8, ly: -30, hb: 0.8, sk: 0.6 });
  // ---- Catch Me: her foot in his hands, down, and up
  P.tsLift = mk({ x: 0, ff: 9, fb: -9, dr: 7, ln: 4, tp: -6, rx: 14, ry: -24, lx: 16, ly: -24 }, { x: 14, up: 18, fl: 0, ff: 3, fb: -5, by: 6, dr: 3, ln: 2, rx: -12, ry: -24, lx: 12, ly: -36 }, { adv: 1 });
  P.tsLiftB = mk({ dr: 12, ln: 7, tp: -12, rx: 14, ry: -18, lx: 16, ly: -18, ff: 11 }, { up: 12, dr: 9, ln: 6, lx: 12, ly: -24, hb: 0.1 }, {}, P.tsLift);
  P.tsFly = mk({ x: 2, ff: 11, fb: -11, dr: -2, ln: 2, tp: -26, rx: 16, ry: -62, lx: 19, ly: -58, hb: 0.2, sk: 0.6 }, { x: 48, up: 52, fl: 0, ff: -4, fb: -10, fy: 6, by: 12, ln: 12, tp: 0, rx: 14, ry: -52, lx: -16, ly: -46, hb: 1, sk: 0.8 }, { adv: 1 });
  P.tsDrop = mk({ x: 3, ff: 12, fb: -10, dr: 2, ln: 4, tp: -10, rx: 18, ry: -44, lx: 12, ly: -34, sk: 0.3 }, { x: 76, up: 9, fl: 0, ff: 13, fb: 3, fy: 2, by: 10, ln: -9, tp: 18, rx: 10, ry: -50, lx: -18, ly: -46, hb: 1, sk: 0.4 }, { adv: 1 });
  P.tsDropF = mk({ rx: 16, ry: -38 }, { x: 74, up: 0, ff: 12, fb: -9, fy: 0, by: 0, dr: 11, ln: 9, tp: 10, rx: 16, ry: -18, lx: -16, ly: -30, hb: 0.5, sk: 1 }, {}, P.tsDrop);
  P.tsCaught = mk({ x: -6, ff: 9, fb: -10, dr: 4, ln: -5, tp: -4, rx: 17, ry: -33, lx: 16, ly: -38 }, { x: 10, up: 16, fl: 1, ff: 6, fb: -4, fy: 4, by: 14, ln: 5, rx: 18, ry: -38, lx: 20, ly: -32, hb: 0.8, sk: 0.8 }, { adv: 1 });
  // ---- Wait for Me
  P.tsLetGo = mk({ x: -16, ln: 5, rx: 20, ry: -34, lx: 4, ly: -24 }, { x: 18, fl: 0, ln: 3, ff: 8, fb: -7, rx: -16, ry: -30, lx: 10, ly: -28, sk: 0.2 }); P.tsSheGo = mk({ x: -84, still: 1, ln: 8, ff: 10, rx: 23, ry: -38, lx: 8, ly: -26, sk: 0.3 }, { x: 4, fl: 0, ln: 11, rx: -8, ry: -42, lx: 10, ly: -26, hb: 1, sk: 0.8 }, { adv: 0.8, go: 1 });
  P.tsSheHit = mk({ x: -96, still: 1, ln: 8, ff: 10, rx: 23, ry: -38, lx: 8, ly: -26 }, { x: 10, fl: 0, ff: 15, fb: -13, dr: 4, ln: 13, rx: 23, ry: -24, lx: -15, ly: -34, hb: 1, sk: 1 }, { adv: 1 }); P.tsSheHitF = mk({ rx: 15, ry: -30 }, { rx: 14, ry: -18, ln: 10, hb: 0.6, sk: 0.6 }, {}, P.tsSheHit);
  P.tsHeSees = mk({ x: -88, ff: 13, fb: -13, dr: 5, ln: 10, rx: -8, ry: -30, lx: 12, ly: -30, hb: 0.4 }, { x: -8, fl: 0, dy: 6, ln: 0, tp: -10, rx: 8, ry: -34, lx: -13, ly: -38, sk: 0.4, still: 1 }, { adv: 1 }); P.tsHeRun = mk({ x: -36, dy: -2, ln: 14, rx: -14, ry: -40, lx: 12, ly: -30, hb: 1, sk: 1 }, { x: -14, dy: 6, fl: 0, ln: -3, tp: -8, ff: 5, rx: 10, ry: -32, lx: -15, ly: -38, sk: 0.3, still: 1 }, { adv: 1, go: 1 });
  P.tsHeHit = mk({ x: 8, dy: -2, ff: 17, fb: -15, dr: 5, ln: 16, rx: 27, ry: -27, lx: -12, ly: -34, hb: 1, sk: 1 }, { x: -18, dy: 5, fl: 0, ff: 6, fb: -6, ln: 2, rx: 9, ry: -30, lx: -8, ly: -32, hb: 0.6, sk: 0.6 }, { adv: 1 }); P.tsHeHitF = mk({ rx: 22, ry: -18, ln: 13, hb: 0.5, sk: 0.5 }, { hb: 0.2, sk: 0.2 }, {}, P.tsHeHit);
  // ---- One More Dance: a bow, a hold, and then the whole floor
  P.tsBow = mk({ x: -19, ff: 8, fb: -10, dr: 4, ln: 12, tp: 28, rx: 14, ry: -18, lx: -14, ly: -28 }, { x: 17, ff: 7, fb: -11, dr: 10, ln: 7, tp: 24, rx: -13, ry: -20, lx: 14, ly: -18, sk: 0.7 }); P.tsHold = mk({ x: -10, ln: -2, tp: -4, rx: 16, ry: -28, lx: 18, ly: -44 }, { x: 11, ln: -4, tp: -6, rx: 12, ry: -36, lx: 18, ly: -44, hb: 0.2, sk: 0.3 });
  const wz = (a, d, r) => mk({ x: -13 * a, dy: d, fl: a > 0 ? 0 : 1, ff: 11, fb: -10, dr: 2, ln: -5, tp: -6, rx: 18, ry: -30, lx: 19 - r * 4, ly: -46, hb: 0.8, sk: 0.9 }, { x: 15 * a, dy: -d, fl: a > 0 ? 1 : 0, ff: 10, fb: -12, dr: 2, ln: -8, tp: -10, rx: 14, ry: -36, lx: 20, ly: -46, hb: 1, sk: 1 }, { adv: 1 }); P.tsWaltzA = wz(1, -4, 0); P.tsWaltzB = wz(-1, -2, 1); P.tsWaltzC = wz(-1, 5, 0); P.tsWaltzD = wz(1, 3, 1);
  P.tsDip = mk({ x: -8, ff: 14, fb: -9, dr: 6, ln: 11, tp: 14, rx: 20, ry: -24, lx: 22, ly: -32 }, { x: 18, ff: 15, fb: -3, fy: 8, dr: 9, ln: -19, tp: -34, rx: 6, ry: -44, lx: 10, ly: -32, sk: 0.4 }, { adv: 1 });
  P.guard = mk({ x: -10, ln: -3, dr: 3, rx: 16, ry: -34, lx: 18, ly: -42 }, { x: 8, dr: 5, ln: 5, tp: 14, rx: 10, ry: -32, lx: 14, ly: -38 }); P.daze = mk({ x: -10, dr: 8, ln: 6, tp: 26, ff: 9, fb: -8, rx: 16, ry: -22, lx: 14, ly: -30 }, { x: 9, dr: 8, ln: 6, tp: 28, ff: 7, fb: -8, rx: 10, ry: -26, lx: 16, ly: -28 });
  P.flHit = mk({ x: -24, ln: -9, tp: -18, ff: 9, rx: 22, ry: -34, lx: 16, ly: -44, hb: 0.6 }, { x: 24, ln: -9, tp: -20, ff: 8, rx: 18, ry: -36, lx: 20, ly: -46, hb: 0.6, sk: 0.5 }); P.flReach = mk({ x: -18, dr: 14, ln: 8, tp: 4, ff: 9, fb: -10, rx: 20, ry: -24, lx: 18, ly: -18 }, { x: 18, dr: 13, ln: 7, tp: 4, ff: 8, fb: -9, rx: 18, ry: -22, lx: 18, ly: -18 });
  P.flHold = mk({ x: -9, dr: 15, ln: 3, tp: 14, ff: 8, fb: -10, rx: 15, ry: -22, lx: 16, ly: -30 }, { x: 8, dr: 13, ln: 3, tp: 12, ff: 6, fb: -9, rx: 9, ry: -28, lx: 15, ly: -32 });
  return P;
})();
// one of the two as a pose of their own; their bones; and any point of theirs among the two
const TWS_MAP = { ff: 'ff', fb: 'fb', fy: 'ffy', by: 'fby', dr: 'drop', ln: 'lean', tp: 'tip', rx: 'rHx', ry: 'rHy', lx: 'lHx', ly: 'lHy' };
const twsOne = (p, k) => { const q = Object.assign({}, CAST_BASE, { go: (p.go || 0) * (1 - p[k + 'still']), gait: (p.gait || 0) + (k === 'm' ? 0 : 0.5), air: 0 }); for (const c in TWS_MAP) q[TWS_MAP[c]] = p[k + c]; return q; };
const twsAt = (p, k, q) => ({ x: (p[k + 'fl'] > 0.5 ? -q.x : q.x) + p[k + 'x'], y: q.y - p[k + 'up'] + p[k + 'dy'] });
const twsRig = p => { const m = clbRig(TWS_M, twsOne(p, 'm')), w = clbRig(TWS_W, twsOne(p, 'w')); return { m, w, mr: twsAt(p, 'm', m.hand), ml: twsAt(p, 'm', m.handL), wr: twsAt(p, 'w', w.hand), wl: twsAt(p, 'w', w.handL) }; };
function twsFire(p, w, h, T, s, lean, tm) { for (let y = -2; y < h * 1.2; y++) { const u = Math.max(0, y / h), half = w * (u < 0.2 ? 0.85 + u * 0.75 : Math.pow(Math.max(0, 1.12 - u), 0.9) * 1.06), m = lean * u * u; for (let x = -w * 1.3 - 2; x <= w * 1.3 + 2; x++) { const t = 1.12 - Math.abs(x - m) / Math.max(1, half) * 0.9 - u * 0.6 + (clbNz(x / 4 + s * 7 + 50, y / 6 + 50 - tm * 0.35, s + 4) - 0.5) * (0.35 + u); if (t > 0.24) clbSpeck(clbOff(p, x, -y), T[t > 0.95 ? 4 : t > 0.75 ? 3 : t > 0.54 ? 2 : t > 0.36 ? 1 : 0], 0, false); } } }
function twsBody(p, C, k, G) {
  castRamps(C); const q = twsOne(p, k), tm = p.tm, T = C.R.cloth, man = k === 'm', hb = p[k + 'hb'], sk = p[k + 'sk'], sw = p.sw * (p[k + 'fl'] > 0.5 ? -1 : 1) * 0.5 + Math.sin(tm * 0.22 + (man ? 0 : 2)) * 1.2, b = { x: 0, y: G.hipY };
  const hair = (n, l, a0, a1, s) => { for (let i = 0; i < n; i++) { const Q = clbCurve({ x: G.headX + 6 + (i % 3) * 1.5, y: G.headY + 3 + i * 2 }, lerp(a0, a1, hb) - i * 7 - sw * 2, 8, l / 8 * (0.7 + 0.6 * hash2(i, 1, s)), -0.5 * (1 - hb), 24, i + s + tm * 0.16); prPart(); prChain(Q, Q.map((_, j) => 2.6 - j * 0.3), T); prLine(Q[0], Q[3], T.h, true); } };
  clbBody(C, q, C.R, G, C.ch, {
    arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'cloth', back() { if (man) hair(4, 9 + 7 * hb, 222, 196, 2); else hair(6, 22 + 8 * hb, 128, 188, 5); },
    mid() {
      wndAt(b); if (man) { const s = sk * 13 + sw; prPart(); prPoly([clbOff(b, -7, -3), clbOff(b, 4, -3), clbOff(b, 3, 8), clbOff(b, -4 - s * 0.5, 17 - sk * 2), clbOff(b, -10 - s, 15 - sk * 4)], T, 0.9); wndStrokes(T, 1.7, { len: 9, wid: 1, seed: 4 }); prLine(clbOff(b, -3, 0), clbOff(b, -6 - s * 0.7, 15 - sk * 3), T.l, true); prLine(b, clbOff(b, -2, 12), T.d, true); return; }
      const l = Math.min(G.front.F.x, G.back.F.x) - 11 - 18 * sk + sw * 2, r = Math.max(G.front.F.x, G.back.F.x) * 0.6 + 9 + 5 * sk + sw, y = Math.min(0, b.y + 21), n = 7, P = [clbOff(b, -6, -3), clbOff(b, 6, -3), { x: r * 0.8, y: y - 6 }, { x: r, y }], up = i => sk * 5 * Math.max(0, i / n - 0.4);
      for (let i = 1; i < n; i++) P.push({ x: lerp(r, l, i / n), y: y + (i % 2 ? 2 : -1.4) - up(i) }); P.push({ x: l, y: y - sk * 4 }, { x: l * 0.8, y: y - 7 - sk * 3 });
      prPart(); prPoly(P, T, 0.95); wndStrokes(T, (x, yy) => Math.atan2(yy - b.y + 12, x * 1.2), { len: 10, wid: 1, seed: 6 }); for (let i = 1; i < n; i++) prLine(clbOff(b, lerp(5, -5, i / n), 0), { x: lerp(r, l, i / n), y: y - 1 - up(i) }, T[i % 2 ? 'd' : 'h'], true);
    },
    // his short hair: tongues of fire standing off the crown
    front() { if (man) for (let i = 0; i < 6; i++) { const u = castAt({ x: G.headX + 5.5 + i * 1.9, y: G.headY + [9, 6.5, 5, 4.6, 5, 6][i] }, -170 + i * 12 + q.tip * 0.8 + 5 * Math.sin(tm * 0.5 + i * 2)), l = 5 + hash2(i, 1, 2) * 5 + 1.5 * Math.sin(tm * 0.7 + i); prPart(); prPoly([u(-1, -2), u(l * 0.5, -1.6), u(l, 0.8), u(l * 0.4, 1.5), u(-1, 2)], T, 0.9); prLine(u(0), u(l - 3), T.h, true); } },
  });
}
edgArt('twostayed', TWS_POSES, (p, st, d) => {
  const R = twsRig(p), tm = p.tm, lo = Math.min(p.mx, p.wx), hi = Math.max(p.mx, p.wx); prBegin(Math.min(lo - 58, -60), -Math.max(p.mup, p.wup) - 84, Math.max(hi + 58, 60), 16);
  // they come apart into flame at the feet; in the air they're whole
  const loose = (k, s) => (p[k + 'up'] > 5 || p[k + 'fy'] > 6 || p[k + 'by'] > 6 ? null : (c, x, y) => (y > p[k + 'dy'] - 13 && hash2(Math.floor(x / 2), Math.floor(y / 2) + Math.floor(tm / 2), s) < (y - p[k + 'dy'] + 13) / 17 ? 0 : c));
  for (const [k, C, G, s] of [['m', TWS_M, R.m, 1], ['w', TWS_W, R.w, 2]].sort((a, b) => p[a[0] + 'dy'] - p[b[0] + 'dy'])) {
    const T = k === 'm' ? WND_PK.gold : WND_PK.pale, f = loose(k, s); wndLayer(() => twsBody(p, C, k, G), { dx: p[k + 'x'], dy: p[k + 'dy'] - p[k + 'up'], flip: p[k + 'fl'] > 0.5, map: f && ((c, x, y) => f(c, x, y + p[k + 'dy'])) });
    for (const F of [G.front.F, G.back.F]) { const q = twsAt(p, k, F); for (const i of [-1, 1]) twsFire({ x: q.x + i * 3, y: q.y + 2 }, 3.2, 7 + 3 * hash2(i + Math.floor(tm / 2), s, 4), T, s + i, (p[k + 'fl'] > 0.5 ? 1 : -1) * (2 + 8 * p[k + 'hb']), tm); }
  }
  for (const [a, b] of [[R.mr, R.wr], [R.mr, R.wl], [R.ml, R.wr], [R.ml, R.wl]]) if (Math.hypot(a.x - b.x, a.y - b.y) < 9) wndGlow(clbMix(a, b, 0.5), 1, WND_PK.gold, tm % 7);
  wndMotes({ x: p.mx, y: -14 - p.mup }, 9, 44, 54, WND_PK.gold, 3, tm); wndMotes({ x: p.wx, y: -14 - p.wup }, 9, 44, 54, WND_PK.pale, 5, tm);
}, {
  hitY: 30, rim: '#fff4d8', smooth: { hold: { mln: 0.5, wln: 0.5 } }, art: { tall: 66, hitY: 30, hitX: 10, front: 18, wide: 50, stride: 26, stepSfx: 'twsStep', face: { x: 1, y: -45, size: 42 }, hurt: (h, p) => ({ mln: p.mln - 7, mtp: p.mtp - 12, wln: p.wln + 5, wtp: p.wtp + 8, mx: p.mx - 3, wx: p.wx - 4 }) },
  // Turning, very slowly: round each other and back, and now and then she leans back and he holds her
  live(p, q, still) {
    const s = Math.sin(q * 0.9), c = Math.cos(q * 0.9); p.mx += 1.6 * s; p.wx += 1.6 * s; p.mdy += 1.4 * c; p.wdy -= 1.4 * c; p.mln += 1.6 * s; p.wln -= 1.6 * s; p.msk += 0.12 + 0.12 * c; p.wsk += 0.16 + 0.16 * c; p.mdr += 0.6 + 0.6 * Math.sin(q * 1.8); p.wdr += 0.6 + 0.6 * Math.sin(q * 1.8 - 0.6);
    const k = castBump(q % 10, 5, 8.6, 1, 1) * still; p.wln -= 11 * k; p.wtp -= 22 * k; p.wx += 2 * k; p.mln += 5 * k; p.mtp += 5 * k; p.wry -= 2 * k;
  },
  state(v, p, t, a, w) {
    const R = twsRig(p), id = a && a.id, leg = (k, G) => { const f = p[k + 'fy'] >= p[k + 'by'] || p[k + 'ff'] > 12 ? G.front : G.back; return [w(twsAt(p, k, f.K)), w(twsAt(p, k, f.F))]; }, arm = (k, G) => [w(twsAt(p, k, G.elR)), w(twsAt(p, k, G.hand))]; let E; v.twsM = w(R.mr); v.twsW = w(R.wr);
    if (id === 'twsStep') E = p.wfy > p.mfy ? leg('w', R.w) : leg('m', R.m); else if (id === 'twsCatch') E = leg('w', R.w); else if (id === 'twsWait') E = p.mx > p.wx ? arm('m', R.m) : arm('w', R.w);
    else if (id === 'twsHand') { const c = clbMix(R.mr, R.wr, 0.5); E = [w(clbOff(c, 0, -13)), w(clbOff(c, 0, 13))]; } else E = R.mr.x > R.wr.x ? arm('m', R.m) : arm('w', R.w);
    clbTrail(v, t, E[0], E[1]); v.twsA = w({ x: p.mx, y: -30 - p.mup + p.mdy }); v.twsB = w({ x: p.wx, y: -28 - p.wup + p.wdy });
  },
});
NUM_STYLE.twostayed = { slant: 0, line: '#3c0e08', drop: '#2c4488', fill: ['#ffffff', '#fffbe0', '#ffd468', '#98c0f0', '#5878c0'] };

// ---------------------------------------------------------------- effects: always two colours, always going round each other
// two ribbons wound round one way. e.P the way by time, e.t0 e.t1, e.w how far apart they go, e.hold how long it stays
FX_KINDS.twsBraid = (q, e, u, dt, t) => { const n = Math.ceil((e.t1 - e.t0) / 0.006); for (const s of [0, 1]) for (let i = 0; i <= n; i++) { const z = e.t0 + i * 0.006; if (z > t) break; const age = (t - z) / (e.hold || 0.3); if (age > 1 || hash2(i, s, 4) < age * 0.8) continue; const p = e.P(z), a = i * 0.32 + s * Math.PI, r = Math.max(1, Math.round((e.r || 3) * (1 - age * 0.7))); q.fillStyle = (s ? TWS_FP : TWS_FG)[Math.min(4, Math.floor(age * 4) + (Math.cos(a) > 0 ? 0 : 1))]; q.fillRect(Math.round(p.x - r / 2), Math.round(p.y + Math.sin(a) * (e.w || 9) - r / 2), r, r); } };
// a ring of fire, half gold and half pale, going round as it opens
const twsRing = (x, y, T0, R, o = {}) => edgDo(T0, o.life || 0.6, (q, u, dt, t) => { const r = lerp(8, R, easeOut(u)), n = Math.round(10 + R / 6); for (let i = 0; i < n; i++) { const a = i / n * TAU + u * 4 * (o.turn || 1); wndFlameS(q, x + Math.cos(a) * r, y + Math.sin(a) * r * (o.sq || 0.3), 3.6 * (1 - u) + 1, (o.h || 20) * (1 - u * u), t, i, i < n / 2 ? TWS_FG : TWS_FP, 1); } });
const twsSpark = (b, x, y, v) => { Fx.kind('wndBurst', { x, y, fy: v.u.y, T: TWS_FG, n: 12, sp: 190, t0: b.L, life: 0.45, seed: 3 }); Fx.kind('wndBurst', { x, y, fy: v.u.y, T: TWS_FP, n: 12, sp: 190, t0: b.L, life: 0.45, seed: 8 }); };
// the thread between the two of you who are tied
function twsThread(V) {
  const F = V.F; if (!F || V.twsTF === F || !F.units.some(twsIs)) return; V.twsTF = F; V.twsP = []; V.twsT0 = F.t;
  (V.props || (V.props = [])).push({ F, t0: F.t - 0.01, t1: 1e9, y: () => { const L = twsLive(F); return L ? Math.max(L[0].y, L[1].y) + 2 : 0; }, draw: (q, t) => {
    const L = twsLive(F), a = L && V.of(L[0]), b = L && V.of(L[1]); if (!a || !b) return; const A = { x: a.x, y: a.y + (a.lift || 0) - 20 }, B = { x: b.x, y: b.y + (b.lift || 0) - 20 }, k = smooth(clamp((t - V.twsT0) / 0.5, 0, 1)), D = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(12, Math.round(D / 1.5)), sag = Math.max(4, 22 - D * 0.1);
    for (const s of [0, 1]) for (let i = 0; i <= n * k; i++) { const z = i / n, w = z * n * 0.3 + s * Math.PI + t * 2, x = lerp(A.x, B.x, z), y = lerp(A.y, B.y, z) + sag * 4 * z * (1 - z) + Math.sin(w) * 1.8, hot = V.twsP.some(p => Math.abs((p.r ? 1 - z : z) - (t - p.t) / 0.28) < 0.09), o = hot ? 1 : 0; q.fillStyle = (s ? TWS_FP : TWS_FG)[hot ? 0 : Math.cos(w) > 0 ? 1 : 3]; q.fillRect(Math.round(x) - o, Math.round(y) - o, 1 + 2 * o, 1 + 2 * o); }
    for (const p of [A, B]) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + t * 1.5; q.fillStyle = (i % 2 ? TWS_FG : TWS_FP)[1]; q.fillRect(Math.round(p.x + Math.cos(an) * 9), Math.round(p.y + Math.sin(an) * 3.4), 2, 1); }
  } });
}
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), V = this, T = e.t; twsThread(V);
  if (e.type === 'twsTie') { V.twsT0 = e.why === 'start' ? T + 1 : T; if (e.why !== 'start') { Sfx.play('twsTie', 0); for (const u of [e.a, e.b]) V.num(u, null, 0, 'TIED', 'slow', T + 0.3); } }
  if (e.type === 'twsFelt') { const v = V.of(e.unit), L = V.F && V.F.twsL; if (V.twsP) { V.twsP = V.twsP.filter(p => T - p.t < 0.4); V.twsP.push({ t: T, r: !!L && L[0] === e.unit }); } Sfx.play('twsFelt', 0.1); V.num(e.unit, null, 0, e.dmg, 'taken', T + 0.28); if (v) { v.hit = { t0: T + 0.28, amp: 3, dir: 1, fl: 0.4, hold: 0.02 }; Fx.star({ x: v.x, y: v.y - 20, t0: T + 0.28, size: 6 }); } }
  if (e.type === 'twsCut') { const a = V.of(e.a), b = V.of(e.b); Sfx.play('twsSnap', 0); if (a && b) { const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 16 }; for (const [C, s] of [[TWS_FG, 3], [TWS_FP, 7]]) Fx.kind('wndBurst', { x: c.x, y: c.y, fy: c.y + 22, T: C, n: 12, sp: 160, t0: T, life: 0.5, seed: s }); } V.num(e.a, null, 0, 'THREAD BROKEN', 'haste', T + 0.1); }
  return r; }; }
ART.twostayed.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, at } = X; if (!av) return; const id = a.id, B = wndBlows(a), land = (i, o = {}) => edgLand(X, i, Object.assign({ snd: 'twsHit', spray: i % 2 ? TWS_FP : TWS_FG, then: twsSpark }, o)), mid = () => ({ x: av.x, y: av.y - 34 });
  // whoever is moving leaves a line of their own colour behind them
  const trail = (T1, d) => at('tr' + T1.toFixed(2), T1, T => { const H = [[], []]; edgDo(T, d + 0.25, (q, k, dt, tt) => { if (dt < d && av.twsA) { H[0].push([tt, av.twsA]); H[1].push([tt, av.twsB]); } H.forEach((L, s) => { for (let i = 1; i < L.length; i++) { const g = (tt - L[i][0]) / 0.25; if (g < 0 || g > 1) continue; for (const y of [-12, -2, 8]) A1FX.ln(q, L[i - 1][1].x, L[i - 1][1].y + y, L[i][1].x, L[i][1].y + y, (s ? TWS_FP : TWS_FG)[Math.min(4, 1 + Math.floor(g * 4))], 0.7 * (1 - g), y === -2 ? 2 : 1); } }); }); });
  if (id === 'twsHand') {
    X.run(7, 0.8); trail(T0 + 0.8, 1.2); at('w', T0 + 0.8, T => play('edgWind', T, { dur: 0.4 }));
    B.forEach((b, i) => { X.pre(i, 0.12, 's', (q, T) => play('edgSwish', T)); land(i, { amp: 3, then: (b, x, y, v) => { twsSpark(b, x, y, v); Fx.kind('twsBraid', { P: wndWay([[b.L, x, y], [b.L + 0.2, x + dir * (i ? -70 : 70), y]]), t0: b.L, t1: b.L + 0.2, w: 11, r: 4, life: 0.6 }); } }); });
  }
  if (id === 'twsBack') {
    at('s', T0 + 1.16, T => play('edgWind', T, { dur: 0.8, k: 1.3 })); X.pre(0, 0.14, 'r', (b, T) => { const P = wndWay([[T, av.x + dir * 20, av.y - 30], ...B.map(b => { const v = X.tv(b); return [b.L, v.u.x, v.u.y - 22]; })]), t1 = B[B.length - 1].L + 0.06; twsRing(av.x, av.y, T, 60, { life: 0.5, h: 26 }); Fx.kind('twsBraid', { P, t0: T, t1, w: 13, r: 5, hold: 0.34, life: t1 - T + 0.4 }); });
    for (const k of [0, 1, 2]) at('rr' + k, B[0].L + k * 0.18, T => twsRing(av.x, av.y, T, 74 + k * 12, { turn: k % 2 ? -1 : 1, life: 0.5, h: 22 })); B.forEach((b, i) => { edgStreak(X, i, 0.14, 0.24, i % 2 ? TWS_FP : TWS_FG, { wide: 1 }); land(i, { amp: 2.6 }); });
  }
  if (id === 'twsStep') B.forEach((b, i) => { X.pre(i, 0.12, 's', (q, T) => play('edgSwish', T, { k: i === 2 ? 0.8 : 1.2 + 0.1 * i })); edgStreak(X, i, 0.14, 0.26, i % 2 ? TWS_FP : TWS_FG, { wide: 0.9 }); land(i, i === 2 ? { amp: 5, snd: 'twsBig', then: (b, x, y, v) => { twsSpark(b, x, y, v); twsRing(v.u.x, v.u.y - 20, b.L, 46, { sq: 1, h: 9, life: 0.45 }); } } : { amp: 2 }); });
  if (id === 'twsYours') {
    at('p', T0 + 0.5, T => { play('twsPull', T); edgDo(T, 0.62, (q, k) => { const A = av.twsM, C = av.twsW; if (A && C) for (const s of [0, 1]) for (let i = 0; i <= 30; i++) { const z = i / 30, o = Math.sin(z * 12 + s * Math.PI + k * 14) * 3 * Math.sin(z * Math.PI); q.fillStyle = (s ? TWS_FP : TWS_FG)[i % 4 ? 1 : 0]; q.fillRect(Math.round(lerp(A.x, C.x, z)), Math.round(lerp(A.y, C.y, z) + o), 2, 1); } }); });
    B.forEach((b, i) => {
      X.pre(i, 0.14, 'c', (b, T, v) => {
        if (!v) return; play('edgSwish', T, { k: 1.6 }); const c = Object.assign({}, (i ? av.twsW : av.twsM) || mid()), C = i ? TWS_FP : TWS_FG, E = { x: v.u.x, y: v.u.y - 22 };
        edgDo(T, 0.62, (q, k, dt, tt) => {
          const z1 = clamp(dt / 0.14, 0, 1), z0 = smooth(clamp((dt - 0.3) / 0.3, 0, 1)); for (let j = 0; j < 70; j++) { const z = j / 70; if (z > z1 || z < z0) continue; const y = lerp(c.y, E.y, z) + Math.sin(z * 10 - tt * 24) * 24 * (1 - z) * z * (1 - clamp(dt / 0.3, 0, 1) * 0.8), x = Math.round(lerp(c.x, E.x, z)), hot = z > z1 - 0.15; q.fillStyle = C[3]; q.fillRect(x, Math.round(y) + 2, 4, 1); q.fillStyle = C[hot ? 0 : 1]; q.fillRect(x, Math.round(y), 4, hot ? 3 : 2); }
          if (dt > 0.14) for (let j = 0; j < 22; j++) { const an = j / 22 * TAU + tt * 8, r = 13 * (1 - smooth(clamp((dt - 0.14) / 0.4, 0, 1)) * 0.6); q.fillStyle = C[j % 3 ? 1 : 0]; q.fillRect(Math.round(E.x + Math.cos(an) * r), Math.round(E.y + Math.sin(an) * r * 0.35 + Math.sin(an * 2) * 2), 2, 2); }
        });
      }); land(i, { amp: 1.6, then: null });
    });
  }
  if (id === 'twsCatch') {
    at('u', T0 + 1.14, T => { play('twsThrow', T); for (const k of [1, -1]) Fx.dust({ x: av.x, y: av.y, dir: k, n: 5, t0: T }); }); trail(T0 + 1.12, 0.5); X.pre(0, 0.18, 's', (q, T) => play('edgWind', T, { dur: 0.3, k: 1.5 })); edgStreak(X, 0, 0.2, 0.36, TWS_FP, { wide: 1 });
    land(0, { snd: 'twsBig', amp: 6.5, then: (b, x, y, v) => { twsSpark(b, x, y, v); twsRing(v.u.x, v.u.y, b.L, 78, { h: 34, life: 0.65 }); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 12, sp: 180, t0: b.L, life: 0.7 }); X.light(v.u.x, v.u.y - 20, 100, b.L, 0.5, 0.45, [170, 210, 255]); } });
  }
  if (id === 'twsWait') {
    X.run(6, 0.4); trail(T0 + 0.5, 0.5); trail(T0 + 1.6, 0.4); at('h', T0 + 1.6, T => { Fx.dust({ x: av.x - dir * 80, y: u.y, dir: -dir, n: 8, t0: T }); play('edgWind', T, { dur: 0.35 }); });
    B.forEach((b, i) => { X.pre(i, 0.1, 's', (q, T) => play('edgSwish', T, { k: i ? 0.8 : 1.4 })); edgStreak(X, i, 0.14, 0.28, i ? TWS_FG : TWS_FP, { wide: 1 }); land(i, i ? { snd: 'twsBig', amp: 5.5, spray: TWS_FG, then: (b, x, y, v) => { twsSpark(b, x, y, v); edgDo(b.L, 0.5, (q, k, dt, tt) => { for (let j = 0; j < 9; j++) wndFlameS(q, v.u.x + dir * (6 + j * 11 * easeOut(k)), v.u.y + (j % 2) * 4 - 2, 5 * (1 - k) + 1, (34 - j * 2) * (1 - k), tt, j, TWS_FG, 1); }); } } : { amp: 2.6, spray: TWS_FP }); });
  }
  if (id === 'twsDance') {
    at('b', T0 + 0.1, T => play('twsWaltz', T)); at('l', T0 + 1.2, T => X.light(av.x, av.y - 30, 150, T, 0.35, 2.6, [255, 220, 170]));
    for (const g of [0, 1]) {
      const b0 = B[g * 3], b2 = B[Math.min(B.length - 1, g * 3 + 2)], w = g ? -1 : 1; if (b0 && b2) at('g' + g, b0.L - 0.2, T => {
        play('edgWind', T, { dur: 0.7, k: 1.2 }); edgDo(T, b2.L - T + 0.5, (q, k, dt, tt) => {
          const x0 = av.x, y0 = av.y, f = Math.sin(Math.min(1, k * 1.15) * Math.PI); for (let i = 0; i < 26; i++) { const an = i / 26 * TAU + tt * 9 * w, r = 40 + 10 * Math.sin(tt * 5 + i); wndFlameS(q, x0 + Math.cos(an) * r, y0 + Math.sin(an) * r * 0.32, 3 * f + 1, 24 * f, tt, i, i % 2 ? TWS_FP : TWS_FG, 1); }
          for (const s of [0, 1]) for (let j = 0; j < 60; j++) { const an = (tt * 11 - j * 0.05) * w + s * Math.PI, R = Math.max(1, Math.round(5 * (1 - j / 60) * f)); q.fillStyle = (s ? TWS_FP : TWS_FG)[Math.min(4, j >> 4)]; q.fillRect(Math.round(x0 + Math.cos(an) * 50), Math.round(y0 - 34 + Math.sin(an) * 15), R, R); }
        });
      });
    }
    B.forEach((b, i) => land(i, { amp: 3, snO: { k: 1 + (i % 3) * 0.12 }, then: (b, x, y, v) => { twsSpark(b, x, y, v); twsRing(v.u.x, v.u.y, b.L, 34, { h: 20, life: 0.4, turn: i < 3 ? 1 : -1 }); } }));
  }
};
// already dancing when you come in. They don't stop for you at first
ARRIVE.twostayed = { len: 2.7, keys: [[0, 'tsWaltzA', 0], [0.4, 'tsWaltzB', 0.4], [0.8, 'tsWaltzC', 0.4], [1.2, 'tsWaltzD', 0.4], [1.6, 'tsWaltzA', 0.4], [2.1, 'tsHold', 0.44], [2.64, 'idle', 0.5]], at(v, s) { const k = 1 - smooth(clamp(s / 1.8, 0, 1)); return { dx: Math.round(-View.dirOf(v.u) * 90 * k), dy: Math.round(-16 * Math.sin(k * Math.PI)) }; }, cues: [[0.05, () => Sfx.play('twsWaltz', 0, { g: 0.7 })]] };
// knocked apart, and then not
FALL.twostayed = { len: 3.4, lie: 0.5, keys: [[0, 'flHit', 0.12, 'out'], [0.5, 'flHit', 0], [1.1, 'flReach', 0.56], [1.4, 'flReach', 0], [1.9, 'flHold', 0.46], [3.4, 'flHold', 0]], cues: [[1.9, (V, v, t) => { Sfx.play('twsWaltz', 0, { g: 0.6, n: 4 }); edgDo(t, 2.4, (q, k) => { for (let i = 0; i < 64; i++) { const z = k * 1.5 - hash2(i, 1, 8) * 0.5; if (z < 0 || z > 1) continue; const s = i % 2, an = z * 7 + s * Math.PI + i * 0.05, r = 13 * (1 - z * 0.5), R = i % 5 ? 1 : 2; q.globalAlpha = 1 - z * z; q.fillStyle = (s ? TWS_FP : TWS_FG)[z < 0.5 ? 0 : 1]; q.fillRect(Math.round(v.u.x + Math.cos(an) * r + (hash2(i, 2, 8) - 0.5) * 8), Math.round(v.u.y - 16 - 120 * z + Math.sin(an) * 4), R, R); } q.globalAlpha = 1; }); }]] };
Object.assign(SOUNDS, {
  twsStep(S, t) { S.burst(t, { dur: 0.014, f: 1500, q: 1.4, gain: 0.05 }); S.thump(t, { f0: 190, f1: 90, dur: 0.05, gain: 0.1 }); },
  twsHit(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 210 * k, f1: 70, dur: 0.12, gain: 0.4 }); S.burst(t, { dur: 0.02, f: 1800 * k, q: 1, gain: 0.24 }); for (const f of [784, 988]) S.ring(t, { f: f * k, dur: 0.4, gain: 0.05, parts: [1, 2, 3.01] }); },
  twsBig(S, t) { S.thump(t, { f0: 140, f1: 34, dur: 0.36, gain: 0.6 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 2400, f1: 260, q: 0.6, gain: 0.34, attack: 0.005 }); for (const f of [392, 494, 587]) S.ring(t, { f, dur: 0.7, gain: 0.06, parts: [1, 2, 3.01] }); },
  twsThrow(S, t) { S.swish(t, { dur: 0.34, f0: 300, fp: 1400, f1: 1900, q: 1, gain: 0.26, peak: 0.7 }); },
  twsPull(S, t) { S.swish(t, { dur: 0.6, f0: 900, fp: 1400, f1: 2400, q: 8, gain: 0.1, peak: 0.9 }); },
  twsTie(S, t) { for (const [i, f] of [587, 740, 880].entries()) S.ring(t + i * 0.07, { f, dur: 0.7, gain: 0.08, parts: [1, 2, 3.01] }); },
  twsFelt(S, t) { S.ring(t, { f: 1175, dur: 0.3, gain: 0.08, parts: [1, 2.01, 2.99] }); S.thump(t + 0.16, { f0: 180, f1: 70, dur: 0.1, gain: 0.3 }); },
  twsSnap(S, t) { S.burst(t, { dur: 0.02, f: 2600, q: 2, gain: 0.3 }); S.ring(t, { f: 1480, dur: 0.5, gain: 0.08, parts: [1, 1.5, 2.7] }); },
  // three in a bar, a music box a long way off
  twsWaltz(S, t, o = {}) { const g = o.g || 1; [587, 880, 740, 587, 988, 880, 1175].slice(0, o.n || 7).forEach((f, i) => S.ring(t + i * 0.2, { f, dur: 0.8, gain: 0.07 * g, parts: [1, 3.0, 5.1] })); },
});
clbIcons(A => { A.twsTied = { pal: { g: '#ffb83c', w: '#fffbe0', p: '#98c0f0', b: '#5878c0' }, rows: ['gg...pp', 'gwg.pwp', '.ggpp..', '..wg...', '.ppgg..', 'pwp.gwg', 'bb...gg'] }; });
