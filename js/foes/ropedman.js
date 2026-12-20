'use strict';
// THE ROPED MAN's body (moves: ropedman-moves.js; effects: ropedman-fx.js). The look picked 2026-12-19 (B, the Long Rope: tools/stair-elites.js,
// docs/look/foes/area3act1/7-roped-man.png): thin, goggles, a red scarf, wound in his own rope from neck to knee. The rope that goes up out of sight, and
// the one between him and you, are drawn on the stage (drawBack and drawOver in the effects file).
//
// Pose channels over cast.js's (x+ toward the party):
//   wa wb the axes, near hand and far: where the head points (0 at the party, 90 down)      ax  the far axe in his hand (0: on his belt)
//   na    the near axe in his hand (0: on his belt too, both hands free)                      af  the near axe turned over (its pick behind)
//   up    his far hand on the rope that goes up                                               sl  how slack the rope between you is
//   cl    a coil of it in his near hand     pg  a peg in his near hand     jy  off the floor  fl  facing the party

const RMPK = clbPerson({ cloth: ['#0c1218', '#1e2c38', '#344c5c', '#5c8090'], red: ['#3c0c08', '#8c2418', '#dc4c2c', '#ff9c74'], skin: ['#4a3430', '#8c6c60', '#b49484', '#d4b8a4'], dims: { hip: 25, sh: 12.4, thigh: 11.4, shin: 12, headUp: 31, arm: 12, step: 15, lift: 6, bob: 2 }, pal: { k: '#08080c', K: '#24222c', L: '#443f50', y: '#e08020', Y: '#ffd870', X: '#fffbe0', J: '#5c5860', W: '#9c98a0' },
  ramps: { rope: ['#3c240c', '#8c6028', '#cc9c4c', '#ffe4a0'], ice: ['#3c6c90', '#84b8d8', '#c4e8f8', '#ffffff'], pack: ['#181410', '#3c3024', '#645040', '#947a60'] } });
RMPK.head = clbHead(['.......JWWJ.J...........', '.....JWWJWWJWJJ.........', '....JWJJWWJWWWJWJ.......', '...JWJWWJJWWJJWWJJ......', '..JWJ.JWWWJJWWWJWWJ.....', '.JJ..JWJJWWJJSSSJJ......', '....JWJJWJJsSSSSSS......', '...JWJ.kkkkkkkkkkkkk....', '...J..JkyYXYykkyYXYyk...', '.......kkyYyykkkyYyyk...', '......JJsKkkkSSkkkkk....', '........rrRRRRRRRrr.....', '.......rrRRQQRRRRRRr....', '.......rRRRRRRRRRRr.....', '......qRrRRrRRRRRrr......', '......qqrrrRRRrr........']);
RMPK.torso = clbTorso(CLB_TM, { 0: '.....1rRRr1.....', 1: '....12qrrq21....', 3: '...1234444321...', 4: '...1234444321...', 5: '...1234444321...', 6: '....12344321....', 7: '....12344321....', 8: '....12344321....', 9: '....12344321....', 12: '....12333321....', 13: '....12344321....', 14: '...1234444321...', 15: '...1234.44321...' });

const RMP_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 7, fb: -8, lean: 2, tip: 8, drop: 0, rHx: 10, rHy: -21, lHx: 5, lHy: -58, wa: 62, wb: 80, na: 1, ax: 0, af: 0, up: 1, sl: 0.5, cl: 0, pg: 0, jy: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0 });
const RMP_POSES = (function () {
  const b = (o, from = RMP_BASE) => Object.assign({}, from, o), P = { idle: b({}) }, FIGHT = { up: 0, ax: 1 }; P.home = P.idle;
  P.rmSet = b({ drop: 6, lean: 6, ff: 10, fb: -9, rHx: -2, rHy: -26, wa: -20, lHx: 15, lHy: -34, wb: -50, ...FIGHT, sl: 0.6 });
  P.rmRun = b({ adv: 1, go: 1, drop: 4, lean: 12, rHx: -6, rHy: -26, wa: -130, lHx: 13, lHy: -30, wb: -70, ...FIGHT, sl: 0.9 });
  P.rmHome = b({ go: 1, fl: 0, lean: 8, drop: 2, rHx: 6, rHy: -24, wa: 50, lHx: 10, lHy: -26, wb: 60, ax: 1, up: 0, sl: 0.7 });
  // ---- Tie On. The loop out of the coil, round over his head, thrown; and he leans back till it bites
  P.tiTake = b({ na: 0, drop: 3, lean: 5, tip: 12, rHx: 12, rHy: -26, lHx: 15, lHy: -24, up: 0, cl: 1 });
  P.tiUp = b({ na: 0, up: 0, cl: 1, drop: 1, lean: -1, tip: -4, ff: 9, fb: -8, rHx: 4, rHy: -59, lHx: 13, lHy: -27 });
  P.tiRound = b({ lean: 3, rHx: 8, rHy: -57, drop: 2 }, P.tiUp);
  P.tiThrow = b({ na: 0, up: 0, cl: 0, drop: 5, lean: 13, ff: 17, fb: -12, rHx: 22, rHy: -44, lHx: 10, lHy: -26 });
  P.tiThru = b({ lean: 14, rHx: 23, rHy: -32, fby: 3 }, P.tiThrow);
  P.tiTight = b({ na: 0, up: 0, drop: 7, lean: -8, tip: -2, ff: 14, fb: -7, rHx: 10, rHy: -30, lHx: 17, lHy: -32, sl: 0.02 });
  // ---- Take In Slack. Hand over hand, and the last one with his back in it
  P.slReach = b({ na: 0, up: 0, drop: 4, lean: 9, ff: 12, fb: -9, rHx: 20, rHy: -33, lHx: 8, lHy: -29, sl: 0.14 });
  P.slSet = b({ drop: 7, lean: 5, tip: 12, ff: 15, rHx: 21, rHy: -31, lHx: 17, lHy: -33, sl: 0.06 }, P.slReach);
  P.slPull = b({ drop: 7, lean: -6, ff: 14, fb: -9, rHx: -2, rHy: -30, lHx: 19, lHy: -33, sl: 0.01 }, P.slReach);
  P.slPullF = b({ lean: -5, rHx: -4, rHy: -28, sl: 0.08 }, P.slPull);
  P.slPullB = b({ drop: 8, lean: -8, rHx: 19, rHy: -31, lHx: -1, lHy: -31, sl: 0.01 }, P.slPull);
  P.slPullBF = b({ lean: -7, lHx: -3, lHy: -28, sl: 0.08 }, P.slPullB);
  P.slHeave = b({ drop: 10, lean: -16, tip: -14, ff: 17, fb: -6, rHx: -4, rHy: -34, lHx: 2, lHy: -34, sl: 0 }, P.slReach);
  P.slHeaveF = b({ lean: -14, drop: 9, ffy: 2, sl: 0.12 }, P.slHeave);
  // ---- Axe and Axe
  P.axA = b({ adv: 1, drop: 4, lean: -2, ff: 10, fb: -10, rHx: -6, rHy: -54, wa: -126, lHx: 15, lHy: -33, wb: -40, ...FIGHT });
  P.axAHit = b({ adv: 1, drop: 7, lean: 13, tip: 10, ff: 17, fb: -12, rHx: 20, rHy: -32, wa: 24, lHx: 2, lHy: -50, wb: -110, ...FIGHT });
  P.axB = b({ adv: 1, drop: 5, lean: 7, ff: 15, fb: -11, rHx: 6, rHy: -24, wa: 70, lHx: -2, lHy: -57, wb: -128, ...FIGHT });
  P.axBHit = b({ adv: 1, drop: 7, lean: 14, tip: 10, ff: 18, fb: -12, rHx: -5, rHy: -27, wa: 100, lHx: 24, lHy: -32, wb: 22, lf: 1, ...FIGHT });
  P.axBF = b({ lHx: 20, lHy: -25, wb: 54 }, P.axBHit);
  P.axUp = b({ adv: 1, drop: 1, lean: 0, tip: -8, ff: 10, fb: -9, rHx: 2, rHy: -60, wa: -100, lHx: 9, lHy: -60, wb: -96, ...FIGHT });
  P.axTop = b({ drop: -1, lean: -5, tip: -14, rHx: -4, rHy: -59, wa: -138, lHx: 3, lHy: -60, wb: -132, fby: 3, ffy: 2 }, P.axUp);
  P.axDown = b({ adv: 1, drop: 11, lean: 16, tip: 18, ff: 19, fb: -13, rHx: 20, rHy: -26, wa: 34, lHx: 23, lHy: -27, wb: 30, lf: 1, ...FIGHT });
  P.axDownF = b({ drop: 13, rHx: 18, rHy: -20, wa: 48, lHx: 21, lHy: -21, wb: 44 }, P.axDown);
  P.axOut = b({ adv: 1, drop: 5, lean: 4, ff: 11, fb: -9, rHx: 8, rHy: -30, wa: -30, lHx: 13, lHy: -32, wb: -40, ...FIGHT });
  // ---- Peg
  P.pgTake = b({ na: 0, drop: 2, lean: 3, tip: 20, rHx: 2, rHy: -18, pg: 1 });
  P.pgLook = b({ na: 0, pg: 1, lean: 1, tip: -2, rHx: 15, rHy: -50 });
  P.pgBack = b({ na: 0, pg: 1, drop: 4, lean: -6, tip: -2, ff: 11, fb: -9, rHx: -13, rHy: -50, up: 0, lHx: 17, lHy: -42 });
  P.pgThrow = b({ na: 0, pg: 0, drop: 6, lean: 13, ff: 18, fb: -12, rHx: 23, rHy: -43, up: 0, lHx: 2, lHy: -28 });
  P.pgThrowF = b({ rHx: 19, rHy: -28, lean: 14, fby: 3 }, P.pgThrow);
  // ---- Hook and Haul
  P.hkBack = b({ adv: 1, drop: 8, lean: 6, ff: 13, fb: -11, rHx: -8, rHy: -26, wa: 140, lHx: 15, lHy: -36, wb: -60, ...FIGHT });
  P.hkIn = b({ adv: 1, drop: 13, lean: 14, tip: 14, ff: 18, fb: -13, rHx: 22, rHy: -13, wa: 6, lHx: 4, lHy: -42, wb: -110, ...FIGHT });
  P.hkSet = b({ lean: 11, rHx: 18, wa: 12 }, P.hkIn);
  P.hkSink = b({ drop: 15, lean: 8, rHx: 16, rHy: -12, wa: 14, lHx: 18, lHy: -15, ax: 0, tip: 8 }, P.hkIn);
  P.hkUp = b({ adv: 1, drop: -1, lean: -12, tip: -20, ff: 14, fb: -9, rHx: 12, rHy: -56, wa: -62, lHx: 14, lHy: -54, ax: 0, up: 0 });
  P.hkUpF = b({ lean: -15, rHx: 6, rHy: -59, wa: -84, ffy: 5 }, P.hkUp);
  // ---- Swing Across: the far hand on the rope, his legs out in front
  P.sgTake = b({ drop: 7, lean: 2, tip: -12, lHx: 5, lHy: -58, up: 1, rHx: 4, rHy: -55, na: 0 });
  P.sgBack = b({ adv: -0.14, drop: 5, lean: -8, ff: 10, fb: -10, up: 1, na: 0, lHx: 11, lHy: -56, rHx: 9, rHy: -52 });
  P.sgOff = b({ adv: -0.04, jy: 8, drop: 2, lean: 2, ff: 4, fb: -12, ffy: 6, fby: 8, up: 1, na: 0, lHx: 8, lHy: -59, rHx: 5, rHy: -55 });
  P.sgLow = b({ adv: 0.5, jy: 9, drop: 2, lean: -8, tip: 6, ff: 17, fb: 8, ffy: 14, fby: 11, up: 1, na: 0, lHx: 10, lHy: -57, rHx: 6, rHy: -54 });
  P.sgKick = b({ adv: 1, jy: 20, drop: 3, lean: -17, tip: 10, ff: 25, fb: 19, ffy: 25, fby: 17, up: 1, na: 0, lHx: 12, lHy: -55, rHx: 8, rHy: -52 });
  P.sgLowB = b({ adv: 0.56, jy: 8, drop: 2, lean: 7, tip: 2, ff: 2, fb: -11, ffy: 8, fby: 12, up: 1, na: 0, lHx: 4, lHy: -60, rHx: 1, rHy: -56 });
  P.sgFar = b({ adv: 0.26, jy: 19, lean: 12, ff: 0, fb: -15, ffy: 10, fby: 16 }, P.sgLowB);
  P.sgHome = b({ adv: 0.06, jy: 12, lean: 6, ff: 5, fb: -8, ffy: 5, fby: 8 }, P.sgLowB);
  P.sgLand = b({ drop: 10, lean: 8, tip: 12, ff: 11, fb: -10, up: 1, na: 0, rHx: 14, rHy: -24, lHx: 6, lHy: -56 });
  // ---- Belay. Down on one knee, the peg in with the back of the axe, the rope round it, and back on it
  P.byKneel = b({ drop: 14, lean: 11, tip: 22, ff: 14, fb: -12, up: 0, rHx: 4, rHy: -26, wa: -30, lHx: 20, lHy: -9, af: 1 });
  P.byUp = b({ lean: 6, rHx: 0, rHy: -50, wa: -112 }, P.byKneel);
  P.byHit = b({ lean: 14, rHx: 13, rHy: -21, wa: 34 }, P.byKneel);
  P.byWrap = b({ na: 0, rHx: 21, rHy: -12, lHx: 15, lHy: -12, sl: 0.2 }, P.byKneel);
  P.byRise = b({ na: 0, up: 0, drop: 8, lean: 4, ff: 16, fb: -5, rHx: 20, rHy: -27, lHx: 15, lHy: -29, sl: 0.1 });
  P.bySit = b({ na: 0, up: 0, drop: 14, lean: -18, tip: -8, ff: 20, fb: 3, rHx: 5, rHy: -27, lHx: 9, lHy: -27, sl: 0 });
  P.bySitF = b({ drop: 13, lean: -16, sl: 0.04 }, P.bySit);
  P.belay = b({ na: 0, up: 0, drop: 11, lean: -12, tip: 4, ff: 18, fb: 2, rHx: 9, rHy: -27, lHx: 13, lHy: -28, sl: 0.05 });
  // ---- up the rope
  P.clA = b({ jy: 18, drop: 2, lean: 1, tip: -16, ff: 7, fb: -3, ffy: 12, fby: 4, up: 1, na: 0, lHx: 5, lHy: -60, rHx: 4, rHy: -40 });
  P.clB = b({ jy: 42, lHy: -42, rHy: -60, ff: 3, fb: -2, ffy: 4, fby: 13 }, P.clA);
  P.clTop = b({ jy: 60, lHy: -60, rHx: 4, rHy: -44, ff: 8, fb: 1, ffy: 11, fby: 8, tip: -10, ax: 0 }, P.clA);
  P.clSlide = b({ jy: 0, drop: 0, lean: 2, ff: 6, fb: -1, ffy: 8, fby: 6, tip: 8, lHy: -60, rHy: -46 }, P.clA);
  P.dpOver = b({ adv: 1, jy: 57, lean: -6, tip: 18, ff: 12, fb: 4, ffy: 13, fby: 9, up: 1, na: 1, wa: -70, rHx: -8, rHy: -42, lHx: 8, lHy: -60 }, P.clA);
  P.dpGo = b({ adv: 1, jy: 54, drop: 0, lean: -4, tip: 6, ff: 8, fb: -8, ffy: 12, fby: 15, rHx: -2, rHy: -60, wa: -128, lHx: 5, lHy: -61, wb: -124, ...FIGHT });
  P.dpHit = b({ adv: 1, jy: 0, drop: 16, lean: 15, tip: 18, ff: 19, fb: -14, rHx: 20, rHy: -24, wa: 40, lHx: 23, lHy: -25, wb: 36, lf: 1, ...FIGHT });
  P.dpHitF = b({ drop: 18, rHx: 18, rHy: -16, wa: 54, lHx: 21, lHy: -17, wb: 50 }, P.dpHit);
  P.rkBack = b({ jy: 60, drop: 2, lean: -4, tip: -26, ff: 9, fb: 1, ffy: 12, fby: 8, na: 1, rHx: -13, rHy: -50, wa: -150, up: 1, lHx: 6, lHy: -58 });
  P.rkHit = b({ jy: 64, lean: 4, tip: -20, rHx: 12, rHy: -60, wa: -52, ff: 4, fb: -5 }, P.rkBack);
  // ---- pulled off his feet (A: out where he had got to)
  P.jkPull = b({ na: 1, ax: 0, up: 0, drop: 5, lean: 20, tip: -10, ff: -6, fb: -15, ffy: 7, fby: 2, rHx: 22, rHy: -42, wa: -30, lHx: 19, lHy: -44, sl: 0 });
  P.jkDown = b({ na: 1, up: 0, drop: 19, lean: 25, tip: 38, ff: -2, fb: -20, rHx: 21, rHy: -7, wa: 8, lHx: 15, lHy: -5, sl: 0.3 });
  P.jkUp = b({ na: 1, up: 0, drop: 12, lean: 8, tip: 10, ff: 12, fb: -12, rHx: 14, rHy: -12, wa: 40, lHx: 9, lHy: -22, sl: 0.4 });
  for (const k of ['jkPull', 'jkDown', 'jkUp']) P[k + 'A'] = b({ adv: 1 }, P[k]);
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ drop: 6, lean: -2, tip: 2, ff: 11, fb: -10, rHx: 15, rHy: -40, wa: -70, lHx: 18, lHy: -33, wb: -100, ...FIGHT });
  P.daze = b({ drop: 8, lean: 10, tip: 28, rHx: 11, rHy: -16, wa: 84, lHx: 5, lHy: -54 });
  P.arDown = b({ jy: 0, drop: 0, lean: 0, tip: 18, ff: 6, fb: -2, ffy: 10, fby: 6, na: 0, rHx: 4, rHy: -44 });
  P.arLand = b({ drop: 13, lean: 8, tip: 14, ff: 12, fb: -11, na: 0, rHx: 13, rHy: -20 });
  P.arAxe = b({ drop: 2, lean: -2, tip: -2, rHx: 16, rHy: -44, wa: -64 });
  P.flHit = b({ drop: 3, lean: -10, tip: -20, ff: 10, fb: -9, ffy: 3, rHx: -4, rHy: -34, wa: -60 });
  P.flHang = b({ drop: 9, lean: 4, tip: 30, ff: 4, fb: -13, rHx: 8, rHy: -14, wa: 88 });
  P.flLook = b({ drop: 8, lean: -2, tip: -24, ff: 6, fb: -12, rHx: -8, rHy: -44, wa: -130 });
  P.flChop = b({ drop: 7, lean: 2, tip: -16, ff: 6, fb: -12, rHx: 12, rHy: -60, wa: -66, lHy: -54 });
  P.flKnee = b({ up: 0, drop: 18, lean: 10, tip: 18, ff: 12, fb: -16, rHx: 12, rHy: -9, wa: 30, lHx: 10, lHy: -16 });
  P.flDown = b({ up: 0, drop: 21, lean: 24, tip: 46, ff: 5, fb: -22, rHx: 22, rHy: -5, wa: 10, lHx: 17, lHy: -4 });
  return P;
})();

// an ice axe: the shaft, a long drooped pick, an adze behind
function rmpAxe(h, ang, L, R, flip = 1) { const u = clbStick(h, ang, -7, L, 1.3, R.wood); for (const k of [-5, -2, 1]) prLine(u(k, -1.4), u(k + 1, 1.4), R.rope.l, true); prPart(); prChain([u(L, 0), u(L + 1.4, 5 * flip), u(L - 1, 10 * flip), u(L - 5.4, 14.4 * flip)], [2, 1.8, 1.3, 0.5], R.chain); prLine(u(L + 1.8, 2 * flip), u(L - 0.4, 10 * flip), R.chain.h, true); prPart(); prPoly([u(L + 1.8, -1 * flip), u(L + 4, -7 * flip), u(L - 3, -7.4 * flip), u(L - 1.8, -1 * flip)], R.chain, 0.8); prPart(); prPoly([u(-7, -1), u(-12), u(-7, 1)], R.iron, 0.7); return u; }
const rmpPegs = (b, n, R, swing = 0) => { for (let i = 0; i < n; i++) { const u = castAt(clbOff(b, -8 + i * 16 / (n - 1), Math.sin(i / (n - 1) * 3.1) * 1.4), 92 + swing + (hash2(i, 2, 6) - 0.5) * 22); prPart(); prPoly([u(0, -1.2), u(8 + (i % 2) * 2), u(0, 1.2)], R.iron, 0.8); prPart(); prEll(u(-0.4), 1.5, 1.3, R.iron); prDot(u(-0.8), R.iron.h); } };
const rmpPegOne = (h, ang, R) => { const u = castAt(h, ang); prPart(); prPoly([u(-4, -1.4), u(9), u(-4, 1.4)], R.chain, 0.8); prPart(); prEll(u(-5), 2, 1.8, R.iron); prDot(u(-5.6), R.iron.h); };
const rmpRigOf = p => { const G = clbRig(RMPK, p), A = castAt(G.hand, p.wa), B = castAt(G.handL, p.wb), f = p.af > 0.5 ? -1 : 1; G.pickA = A(16, 12 * f); G.topA = A(20, 0); G.pickB = B(16, 12); G.topB = B(20, 0); G.belt = { x: 4 + G.lean * 0.3, y: G.hipY - 2 }; return G; };
ART.ropedman = {
  rest: 'idle', facing: 'left', poses: RMP_POSES, mass: 0.9, stride: 26, stepSfx: 'rmpStep', noSwing: true, hz: 60, hitY: 36, hitX: 4, front: 12, tall: 82, wide: 46, face: { x: 4, y: -52 },
  shoulder: () => ({ x: 0, y: -40 }),
  hurt: (h, p) => ({ lean: p.lean - 8, tip: p.tip - 14, drop: p.drop + 2, ffy: 3, rHy: p.rHy - 5, rHx: p.rHx - 4 }),
  // Standing by he hangs a little of his weight on the rope that goes up, so he's never quite still; now and then he lets it take all of him, a foot off
  // the floor, and turns the axe over in his hand. Belayed, he sits back on it
  idle(p, t, id, c) {
    const v = c && c.rmpV, pin = v && v.u.rmpPin, M = clbMind(v, t, c, pin), q = t + id * 1.7, K = CLB_STAND.concat(['up', 'ax', 'na', 'sl', 'ffy', 'fby', 'jy']), still = (1 - M.aim) * (1 - M.dz) * (1 - M.want), T = q % 8.4;
    const s = Math.sin(q * 1.15); p.lean += 2.2 * s; p.lHx += 1.4 * s; p.drop += 0.8 + 0.8 * Math.sin(q * 1.9); p.rHx += 1.6 * Math.sin(q * 1.15 - 0.7); p.wa += 4 * Math.sin(q * 1.15 - 1); p.tip += 2 * Math.sin(q * 0.7);
    const h = castBump(T, 4, 7, 0.5, 0.45) * still; if (h > 0) { p.jy += 5 * h; p.ffy += 7 * h; p.ff += 3 * h; p.lean += 4 * Math.sin((T - 4) * 2.3) * h; p.rHx = lerp(p.rHx, 14, h); p.rHy = lerp(p.rHy, -32, h); p.wa = lerp(p.wa, -60 + (T > 5.2 && T < 5.9 ? 360 * smooth((T - 5.2) / 0.7) : T >= 5.9 ? 360 : 0), h); }
    if (M.want > 0) { clbMixIn(p, RMP_POSES.belay, M.want, K); p.lean += 1.6 * Math.sin(q * 1.4) * M.want; }
    clbMixIn(p, RMP_POSES.guard, M.aim, pin ? ['drop', 'tip'] : K); if (M.dz > 0) { clbMixIn(p, RMP_POSES.daze, M.dz, K); p.lean += 6 * Math.sin(t * 1.5) * M.dz; p.lHx += 3 * Math.sin(t * 1.5) * M.dz; }
  },
  state(v, p, t, a) {
    p.sw = clamp(View.dragOf(v, t) * 0.8, -9, 9) * (p.fl > 0.5 ? 1 : -1); p.tm = Math.floor(t * 12); const G = v.rmpG = rmpRigOf(p), w = clbWorld(v); v.rmpP = p; v.rmpHandL = w(G.handL); v.rmpHand = w(G.hand); v.rmpBelt = w(G.belt); v.rmpPick = w(G.pickA); v.rmpSl = p.sl;
    clbTrail(v, t, w(G.topA), w(G.pickA)); const L = v.rmpTrB || (v.rmpTrB = { v: { clbTr: [] } }); L.v.flip = v.flip; clbTrail(L.v, t, w(G.topB), w(G.pickB)); if (p.na < 0.5) v.clbTr.length = 0; if (p.ax < 0.5) L.v.clbTr.length = 0;
  },
  draw(p, st, o = {}) {
    const ch = castRamps(RMPK), R = RMPK.R, G = rmpRigOf(p), f = p.af > 0.5 ? -1 : 1, behind = G.hand.x < -4 && Math.cos(p.wa * D2R) < 0.3; prBegin(-66, -104, 66, 24);
    const axeL = () => { if (p.ax > 0.5) rmpAxe(G.handL, p.wb, 19, R); }, axeR = () => { if (p.na > 0.5) rmpAxe(G.hand, p.wa, 19, R, f); if (p.pg > 0.5) rmpPegOne(G.hand, -30, R); if (p.cl > 0.5) clbCoil(clbOff(G.handL, 1, 5), 5.5, 7, 3, 1.1, R, 12); }, low = G.q.drop > 10;
    clbBody(RMPK, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'pack', handF: 'pack', leg: 'cloth', legF: 'clothF', boot: 'iron', thick: 1.1,
      back() {
        for (const s of [0, 1]) { const q = clbCurve({ x: G.headX + 3, y: G.headY + 17 }, 128 + s * 18 + p.sw * 5 + 8 * Math.sin(p.tm * 0.45 + s), 9, 3, 0.4, 16, s * 2 + p.tm * 0.16); prPart(); prChain(q, q.map((_, i) => 2.2 - i * 0.16), R.red); }
        if (p.ax < 0.5) rmpAxe({ x: -7 + G.lean * 0.3, y: G.hipY + 2 }, 104 + G.q.drop * 4 - p.sw * 2, 13, R, -1); if (p.na < 0.5) rmpAxe({ x: -4 + G.lean * 0.3, y: G.hipY + 3 }, 112 + G.q.drop * 4 - p.sw * 2, 13, R, -1); if (behind) axeR(); },
      heldL() { if (!(p.lf > 0.5)) axeL(); },
      mid() { const y0 = G.sR.y + 3, y1 = G.hipY + 5; for (let i = 0; i < 7; i++) { const k = i / 6, y = lerp(y0, y1, k), x = G.lean * (1 - k), w = k < 0.4 ? 7 : 6.4; clbRope(clbHang({ x: x - w, y: y + (i % 2) * 2 }, { x: x + w, y: y + 2 - (i % 2) * 2 }, 1, 6), 1.3, R); } rmpPegs({ x: 1 + G.lean * 0.3, y: G.hipY + 4 }, 5, R, -p.sw * 3); },
      held() { if (!behind) axeR(); if (p.lf > 0.5) axeL(); },
      front() { if (!low) for (const L of [G.back, G.front]) for (const k of [0.1, 0.4, 0.7]) { const q = clbMix(L.H, L.K, k); clbRope([clbOff(q, -3.2, 0.8), clbOff(q, 3.2, -0.6)], 1, R); } } });
    sprKeep(st, true, o.tint, '#e0f0ff');
  },
};
smoothArt(ART.ropedman, { hold: { lean: 0.5, tip: 0.8 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ropedman = { slant: -0.08, line: '#0c1218', drop: '#3c0c08', fill: ['#ffffff', '#c4e8f8', '#84b8d8', '#5c8090', '#1e2c38'] };
{ const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'ropedman') c.rmpV = v; return c; }; }
