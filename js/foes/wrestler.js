'use strict';
// THE WRESTLER's body (moves, rule and mind: wrestler-moves.js; effects: wrestler-fx.js). Plan 52.
//
// A big man in a wrestler's crouch: bare arms, chalked hands, a saffron sash. One rig, three costumes on it (WRS_LOOK):
//   A  the Herder    a sheepskin vest worn fleece out, a crest of hair and a long braid, a drooping moustache
//   B  the Champion  a harness of straps with a brass ring, a topknot, a cape of cloth strips (the bouts he's won)
//   C  the Old Bear  a grey beard, a fur hat, his felt coat tied round his waist by its sleeves
//
// Pose channels (x+ toward the party, y down; the feet are at 0):
//   bx by tor   his hips off to one side and up (+), and his trunk leaning forward over them, degrees   tw  his shoulders turned: + the near one forward
//   ch          his chest filled (a breath)       hx hy ha  the head off the neck, its tip        gr  a grin      mo  mouth: 0 shut, 1 open, 2 a spit
//   ey          eyes: 0 open, 1 shut, 2 wide       Ax Ay Ar Bx By Br   the near foot and the far one: where, up off the ground, turned
//   nHx nHy nE nO   the near hand off its shoulder, which way its elbow goes, the hand: 0 open, 1 a fist, 2 a palm turned out to shove
//   fHx fHy fE fO   the far hand the same           sw  the sash's ends swung     bw  the braid (or the cape) swung
//   ck          chalk on his hands       go  walking (state(): the steps follow the ground he covers)       cl  1: nothing of him below the ground (hanging)

const WRS_HIP = 46, WRS_ARM = 16.5;
const WRS = { pal: { k: '#0c0806', e: '#140a08', w: '#fff6e6', T: '#efe4cc', m: '#3a0e0a' }, ramps: {
  skin: ['#2e1810', '#6e3e26', '#a8704a', '#d8a07a'], skinF: ['#1e100a', '#4a2a1a', '#74492f', '#9e7052'],
  chalk: ['#5e5a56', '#9e9a94', '#d6d2ca', '#f8f6f0'], chalkF: ['#46423e', '#76726c', '#a8a49c', '#cecac2'],
  trou: ['#0e1014', '#20242c', '#3a404c', '#5e6676'], trouF: ['#08090c', '#15181e', '#262a32', '#3c424e'],
  boot: ['#140c08', '#2e1e14', '#52382a', '#7c5c44'], wrap: ['#2a241c', '#5a4e3e', '#8e7e64', '#c4b496'],
  sash: ['#5a2606', '#b45c0c', '#ee9420', '#ffd070'], fleece: ['#3c3428', '#7c6c54', '#b8a684', '#ece2c8'], hide: ['#2a1a10', '#4e3220', '#7a5236', '#a87a52'],
  hair: ['#0e0a08', '#241a14', '#3e3028', '#5e4a3c'], grey: ['#3a3836', '#6e6a66', '#a8a49e', '#dedad2'], fur: ['#1e140c', '#3e2a1a', '#6a4a30', '#9a744e'],
  felt: ['#1a1c14', '#343828', '#565c40', '#80866a'], strap: ['#160c06', '#3a2214', '#64402a', '#946646'], brass: ['#5a3408', '#b87a18', '#ffc94a', '#fff6cc'],
  red: ['#3a0c10', '#86202a', '#cc3c40', '#f49080'], blue: ['#0e1a30', '#1e3a66', '#3a68a4', '#7aa8dc'],
} };
let WRS_LOOK = 'A';          // the one in the game (docs/plan/52-the-wrestler.md: "the calls I made")

// ---------------------------------------------------------------- poses
const WRS_BASE = { adv: 0, fl: 1, bx: 0, by: -4, tor: 8, tw: 0, ch: 0, ha: 4, hx: 0, hy: 0, gr: 0, mo: 0, ey: 0, Ax: 15, Ay: 0, Ar: 0, Bx: -17, By: 0, Br: 0,
  nHx: 15, nHy: 13, nE: 1, nO: 0, fHx: 18, fHy: 10, fE: 1, fO: 0, sw: 0, bw: 0, ck: 1, go: 0, cl: 0, q: 0 };
const wrsO = (o, from = WRS_BASE) => Object.assign({}, from, o);
const WRS_POSES = (function () {
  const P = { idle: wrsO({}) }; P.home = P.idle;
  P.ready = wrsO({ by: -7, tor: 14, nHx: 14, nHy: 12, fHx: 16, fHy: 10, ha: 8, Ax: 18, Bx: -19 });
  // ---- Make Room: the chalk clapped off, a walk up, and three shoves
  P.wrDust = wrsO({ by: -2, tor: 5, nHx: 12, nHy: 8, fHx: 15, fHy: 8, nO: 0, fO: 0, ha: 14, hy: 1, Ax: 13, Bx: -14 });
  P.wrDustB = wrsO({ nHx: 5, nHy: 11, fHx: 22, fHy: 4, ha: 10, tor: 3, by: -1 }, P.wrDust);
  P.wrWalk = wrsO({ adv: 1, go: 1, by: -1, tor: 7, nHx: 4, nHy: 25, fHx: 3, fHy: 25, ha: 2, Ax: 4, Bx: -6 });
  P.wrSet = wrsO({ adv: 1, by: -8, tor: 17, Ax: 21, Bx: -20, nHx: 18, nHy: 9, fHx: 17, fHy: 11, nO: 2, fO: 2, ha: 10, sw: -4 });
  P.wrPalmLw = wrsO({ adv: 1, by: -8, tor: 9, tw: -0.7, bx: -3, nHx: -2, nHy: 6, fHx: 20, fHy: 6, nO: 2, fO: 2, ha: 6, Ax: 21, Bx: -22, sw: -6 });
  P.wrPalmL = wrsO({ tor: 20, tw: 0.8, bx: 5, by: -6, nHx: 31, nHy: -3, fHx: 14, fHy: 12, ha: 14, Ax: 25, mo: 1, sw: 8 }, P.wrPalmLw);
  P.wrPalmLf = wrsO({ tor: 18, tw: 0.6, bx: 4, nHx: 29, nHy: 0, mo: 0, sw: 4 }, P.wrPalmL);
  P.wrPalmRw = wrsO({ tor: 10, tw: 0.7, bx: -2, nHx: 18, nHy: 8, fHx: -4, fHy: 6, ha: 6, sw: -5 }, P.wrPalmLf);
  P.wrPalmR = wrsO({ tor: 21, tw: -0.8, bx: 6, nHx: 12, nHy: 14, fHx: 34, fHy: -2, ha: 15, mo: 1, sw: 8 }, P.wrPalmRw);
  P.wrPalmRf = wrsO({ tor: 19, tw: -0.6, bx: 5, fHx: 32, fHy: 1, mo: 0, sw: 4 }, P.wrPalmR);
  P.wrBothW = wrsO({ tor: -3, tw: 0, bx: -5, by: -9, nHx: 3, nHy: 2, fHx: 2, fHy: 3, ch: 1, ha: -4, Bx: -24, sw: -8 }, P.wrPalmRf);
  P.wrBothW2 = wrsO({ tor: -8, bx: -7, by: -11, nHx: 0, nHy: 0, fHx: -1, fHy: 1, ha: -8, Ax: 22, Bx: -26 }, P.wrBothW);
  P.wrBoth = wrsO({ tor: 23, bx: 8, by: -5, nHx: 33, nHy: -4, fHx: 34, fHy: 0, ch: 0, ha: 15, mo: 1, Ax: 29, Bx: -18, sw: 12 }, P.wrBothW2);
  P.wrBothF = wrsO({ tor: 20, bx: 7, by: -6, nHx: 31, nHy: -1, fHx: 32, fHy: 2, mo: 0, ha: 12, sw: 6 }, P.wrBoth);
  P.wrStand = wrsO({ adv: 1, by: 0, tor: 1, nHx: -1, nHy: 25, nE: -1, nO: 1, fHx: 1, fHy: 25, fO: 1, ha: -4, gr: 1, Ax: 12, Bx: -12, ch: 1 });
  P.wrBack = wrsO({ adv: 0, go: 1, by: -1, tor: 4, nHx: 3, nHy: 25, fHx: 2, fHy: 25, ha: 0, Ax: 4, Bx: -6 });
  // ---- put back past his own edge: arms going round, and he's off
  P.wrReel = wrsO({ adv: 0.55, tor: -18, bx: -8, by: -2, nHx: -4, nHy: -20, fHx: 12, fHy: -22, ha: -18, mo: 1, ey: 2, Ay: 7, Ax: 6, sw: -10, bw: 1 });
  P.wrReelB = wrsO({ adv: 0, tor: -24, bx: -11, nHx: 10, nHy: -24, fHx: -10, fHy: -16, ha: -22, Ay: 3, Ax: 2, Bx: -20, bw: -0.6 }, P.wrReel);
  P.wrTeeter = wrsO({ adv: 0, tor: -28, bx: -13, by: -2, nHx: 24, nHy: -8, fHx: -16, fHy: -12, ha: -14, mo: 1, ey: 2, Ax: 0, Ay: 0, Bx: -16, sw: -12, bw: 1 });
  // ---- Over the Hip: low, arms wide, a beat; in for the belt; over
  P.wrLow = wrsO({ by: -12, tor: 22, Ax: 20, Bx: -24, nHx: 20, nHy: 14, fHx: 22, fHy: 10, ha: 14, nO: 0, fO: 0 });
  P.wrWide = wrsO({ nHx: 27, nHy: 7, fHx: 30, fHy: 0, tw: 0.2, ch: 1, ha: 10, gr: 1, sw: 3 }, P.wrLow);
  P.wrRun = wrsO({ adv: 1, go: 1, by: -9, tor: 26, nHx: 26, nHy: 10, fHx: 28, fHy: 6, ha: 14, gr: 0, ch: 0, Ax: 6, Bx: -8, sw: -10, bw: -1 }, P.wrWide);
  P.wrGrab = wrsO({ go: 0, tor: 28, by: -10, bx: 6, nHx: 30, nHy: 15, fHx: 33, fHy: 11, nO: 1, fO: 1, Ax: 26, Bx: -16, ha: 16, sw: 6 }, P.wrRun);
  P.wrLoad = wrsO({ tor: 12, by: -15, bx: 11, tw: -0.6, nHx: 18, nHy: 5, fHx: 23, fHy: 0, Ax: 23, Bx: 4, ha: 4, mo: 1 }, P.wrGrab);
  P.wrHeave = wrsO({ tor: 34, by: -6, bx: 12, tw: 0.5, nHx: 32, nHy: -18, fHx: 28, fHy: -24, Ax: 26, Bx: 10, By: 2, ha: -6, mo: 1, sw: 12, bw: 1 }, P.wrLoad);
  P.wrHeaveF = wrsO({ tor: 38, by: -10, bx: 12, tw: 0.2, nHx: 35, nHy: 6, fHx: 32, fHy: 3, nO: 0, fO: 0, Bx: 2, By: 0, ha: 22, mo: 0, sw: 8, bw: 0.4 }, P.wrHeave);
  // ---- Thunderclap: a breath to the bottom of him, arms out, and clap
  P.wrBreathe = wrsO({ by: 0, tor: -3, ch: 1, ha: -10, nHx: 5, nHy: 22, fHx: 1, fHy: 23, Ax: 18, Bx: -19 });
  P.wrBreatheB = wrsO({ tor: -7, by: 1, ha: -16, nHx: 9, nHy: 18, fHx: -3, fHy: 19, ey: 1 }, P.wrBreathe);
  P.wrSpread = wrsO({ tor: -6, by: -2, ch: 1, ha: -6, ey: 0, nHx: 22, nHy: -14, fHx: -18, fHy: -14, nO: 0, fO: 0, bw: 0.5 }, P.wrBreathe);
  P.wrSpreadB = wrsO({ tor: -3, ha: -2, nHx: 20, nHy: -9, fHx: -12, fHy: -10, bw: 0.3 }, P.wrSpread);
  P.wrClapHit = wrsO({ tor: 13, by: -7, ch: 0, ha: 9, nHx: 24, nHy: -1, fHx: 27, fHy: -2, mo: 1, Ax: 19, sw: 6, bw: -0.4 }, P.wrSpread);
  P.wrClapHold = wrsO({ tor: 15, by: -8, ha: 11, mo: 0, sw: 3 }, P.wrClapHit);
  P.wrClapLow = wrsO({ tor: 6, by: -3, nHx: 10, nHy: 24, fHx: 13, fHy: 22, ha: 4, gr: 1, mo: 0 }, P.wrClapHold);
  // ---- Dig In: the pouch at his sash, spit, rub, and his heels ground in
  P.wrPouch = wrsO({ tor: 9, by: -3, nHx: -3, nHy: 27, nO: 0, fHx: 6, fHy: 20, ha: 18, hy: 1 });
  P.wrSpit = wrsO({ tor: 4, by: -2, nHx: 11, nHy: 1, fHx: 13, fHy: 0, ha: 14, mo: 2, ck: 0.4 }, P.wrPouch);
  P.wrRub = wrsO({ tor: 6, nHx: 14, nHy: 9, fHx: 17, fHy: 6, ha: 10, mo: 0, ck: 1 }, P.wrSpit);
  P.wrRubB = wrsO({ nHx: 18, nHy: 6, fHx: 12, fHy: 9, ha: 8 }, P.wrRub);
  P.wrDig = wrsO({ tor: 16, by: -10, Ax: 22, Bx: -23, Ar: 12, Br: -8, nHx: 16, nHy: 14, fHx: 18, fHy: 12, nO: 1, fO: 1, ha: 6, gr: 1 }, P.wrRub);
  P.wrDigB = wrsO({ tor: 14, by: -12, Ax: 23, Bx: -25, Ar: 0, Br: 0 }, P.wrDig);
  // ---- hanging off the crack by his fingers, and up out of it
  P.wrHang = wrsO({ cl: 1, by: -82, bx: -2, tor: 8, nHx: 13, nHy: -16, fHx: 17, fHy: -17, nO: 1, fO: 1, ha: -12, ey: 2, mo: 0, Ax: 2, Bx: -6, By: 0, bw: 0.6, sw: -6 });
  P.wrHangPull = wrsO({ by: -70, tor: 12, nHy: -4, fHy: -5, ha: 4, mo: 1, ey: 0 }, P.wrHang);
  P.wrHangUp = wrsO({ by: -54, bx: 4, tor: 26, nHx: 11, nHy: 9, fHx: 15, fHy: 8, nO: 0, fO: 0, ha: 12, mo: 1 }, P.wrHangPull);
  P.wrKneeUp = wrsO({ cl: 0, by: -24, bx: 12, tor: 22, Ax: 30, Ay: 0, Bx: 2, By: 0, nHx: 9, nHy: 22, fHx: 12, fHy: 20, ha: 10, mo: 0 }, P.wrHangUp);
  P.wrStandUp = wrsO({ by: -2, bx: 12, tor: 6, Ax: 26, Bx: 4, nHx: 12, nHy: 14, fHx: 15, fHy: 12, ha: -2, ey: 0, gr: 1 }, P.wrKneeUp);
  // ---- out of it: sat down hard, then his head down over his knees
  P.wrDaze = wrsO({ by: -9, tor: 24, ha: 30, hy: 2, nHx: 8, nHy: 30, fHx: 10, fHy: 30, Ax: 13, Bx: -15, ey: 1, mo: 1 });
  P.flHit = wrsO({ tor: -16, bx: -7, by: -2, ha: -22, nHx: 0, nHy: -6, fHx: 12, fHy: -10, mo: 1, ey: 2, Ay: 6, sw: -10, bw: 1 });
  P.flKnee = wrsO({ by: -22, tor: 18, bx: 2, Ax: 22, Ay: 0, Bx: -8, nHx: 10, nHy: 24, fHx: 12, fHy: 26, ha: 20, mo: 1, ey: 1, sw: 4, bw: -0.4 }, P.flHit);
  P.flSit = wrsO({ by: -33, bx: -4, tor: -6, Ax: 26, Bx: 16, Br: -6, nHx: 10, nHy: 15, fHx: 12, fHy: 16, ha: 2, mo: 0, ey: 0, gr: 1, sw: 0, bw: 0 }, P.flKnee);
  P.flBow = wrsO({ tor: 16, ha: 30, hy: 2, nHx: 11, nHy: 18, fHx: 14, fHy: 19, gr: 0, ey: 1 }, P.flSit);
  // ---- coming in: arms folded on his mark; two slaps on his chest, a foot up, down
  P.enFold = wrsO({ by: 0, tor: 0, nHx: -9, nHy: 11, nO: 1, fHx: 22, fHy: 11, fO: 1, ha: -4, Ax: 12, Bx: -13 });
  P.enSlap = wrsO({ tor: -4, nHx: -2, nHy: 8, nO: 0, fHx: 6, fHy: 26, fO: 0, ha: -8, ch: 1, mo: 1 }, P.enFold);
  P.enSlapB = wrsO({ nHx: 8, nHy: 2, mo: 0 }, P.enSlap);
  P.enStamp = wrsO({ by: -2, tor: 6, Ax: 14, Ay: 19, Ar: -8, nHx: 14, nHy: 16, fHx: 16, fHy: 14, ha: 4, ch: 0 }, P.enSlap);
  P.enDown = wrsO({ by: -9, tor: 15, Ax: 20, Ay: 0, Ar: 0, Bx: -20, nHx: 16, nHy: 12, fHx: 18, fHy: 10, ha: 9, gr: 1 }, P.enStamp);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function wrsRig(p) {
  const G = { p }, P = G.P = { x: p.bx, y: -WRS_HIP - p.by }, a = p.tor * D2R, c = Math.cos(a), s = Math.sin(a);
  const f = G.f = (x, y) => ({ x: P.x + x * c - y * s, y: P.y + x * s + y * c });
  const tw = clamp(p.tw, -1, 1);
  G.NS = f(13 + 5 * tw, -28 - p.ch * 0.8); G.FS = f(-12 - 4 * tw, -29.5 - p.ch * 0.8);
  G.NH = { x: G.NS.x + p.nHx, y: G.NS.y + p.nHy }; G.FH = { x: G.FS.x + p.fHx, y: G.FS.y + p.fHy };
  G.NE = ntElbow(G.NS, G.NH, p.nE >= 0 ? 1 : -1, WRS_ARM); G.FE = ntElbow(G.FS, G.FH, p.fE >= 0 ? 1 : -1, WRS_ARM);
  const leg = (hx, hy, fx, fy, r) => { const H = { x: P.x + hx, y: P.y + hy }, F = { x: fx, y: -fy }, an = { x: F.x - 2, y: F.y - 6 }; return { H, K: ntElbow(H, an, -1, 20.5), an, F, r }; };
  G.n = leg(6, 2, p.Ax, p.Ay, p.Ar); G.b = leg(-7, 1, p.Bx, p.By, p.Br);
  G.N = f(3 + p.hx * 0.3, -39 + p.hy * 0.3); G.ha = p.ha + p.tor * 0.45; G.N = { x: G.N.x + p.hx * 0.7, y: G.N.y + p.hy * 0.7 };
  const h = G.ha * D2R, hc = Math.cos(h), hs = Math.sin(h); G.hf = (x, y) => ({ x: G.N.x + x * hc - y * hs, y: G.N.y + x * hs + y * hc });
  G.head = G.hf(1, -9); G.top = G.hf(0, -19); G.chin = G.hf(8, 2); G.mouth = G.hf(9, -1);
  G.knot = f(14, -2); G.chest = f(6, -18);
  return G;
}

// ---------------------------------------------------------------- drawing
// a big hand: open, shut, or turned flat to shove. d: the way the forearm points (radians). C: its tones
function wrsHand(h, d, o, C, far) {
  const u = { x: Math.cos(d), y: Math.sin(d) }, at = (k, s) => ({ x: h.x + u.x * k - u.y * s, y: h.y + u.y * k + u.x * s }); prPart();
  if (o >= 1.5) {          // the heel of it to the front, the fingers up
    prPoly([at(-3, -3.5), at(1.5, -4.5), at(2.6, -2), at(2.4, 3.5), at(-1, 4.6), at(-3.4, 2.5)].map(q => ({ x: q.x, y: q.y })), C, 0.7); prEll({ x: h.x + u.x * 0.5, y: h.y - 4 }, 3.4, 3.2, C);
    for (const k of [-1.5, 0, 1.5]) prLine({ x: h.x + k + u.x * 0.6, y: h.y - 7 }, { x: h.x + k + u.x * 0.6, y: h.y - 3.5 }, C.d, true);
    prLine(at(2.6, -2.5), at(2.6, 2.5), C.h, true); if (!far) prDot(at(-2, -3.2), C.h); return;
  }
  if (o >= 0.5) { prEll(at(0.6, 0), 4, 3.7, C); for (const k of [-2, 0, 2]) prDot(at(3.2, k), C.d); prLine(at(-1, -3), at(2.5, -3), C.h, true); prDot(at(-2.4, 2.2), C.d); return; }
  prEll(at(0.8, 0), 4.6, 3.9, C); prPart(); prCap(at(2.4, -1.6), at(6.2, -1.4), 1.7, 1.4, C); prCap(at(2.6, 1.2), at(6, 1.6), 1.6, 1.3, C); prLine(at(-1.5, -3.6), at(1.8, -4.2), C.h, true); prCap(at(-0.5, 3.4), at(2.4, 4.6), 1.4, 1.1, C);
}
// an arm: the round of the shoulder, the upper arm, the forearm and its chalk, the hand
function wrsArm(S, E, H, o, R, far, look, ck = 1) {
  const K = far ? R.skinF : R.skin, C = far ? R.chalkF : R.chalk, d = Math.atan2(H.y - E.y, H.x - E.x);
  prPart(); prEll(S, 7.2, 6.4, K); prPart(); prCap(S, E, 6.6, 5.4, K); prPart(); prCap(E, H, 5.4, 4.4, K);
  if (look === 'B') { const b = ntMix(S, E, 0.62), n = { x: -(E.y - S.y), y: E.x - S.x }, l = Math.hypot(n.x, n.y) || 1; prPart(); prCap({ x: b.x + n.x / l * 6, y: b.y + n.y / l * 6 }, { x: b.x - n.x / l * 6, y: b.y - n.y / l * 6 }, 1.6, 1.6, R.strap); prDot(b, R.brass.l); }
  if (look === 'C') for (let i = 0; i < 7; i++) { const q = ntMix(E, H, 0.15 + i * 0.1); prDot({ x: q.x + (i % 2 ? 2 : -2), y: q.y + ((i * 3) % 4) - 2 }, K.d); }
  ck = clamp(0.2 + 0.7 * ck, 0, 1); for (let i = 0; i < 14; i++) { const z = ntMix(E, H, 0.55 + 0.45 * hash2(i, 3, 7)), j = (hash2(i, 5, 7) - 0.5) * 7; if (hash2(i, 9, 7) < ck) prDot({ x: z.x - Math.sin(d) * j, y: z.y + Math.cos(d) * j }, hash2(i, 2, 7) > 0.5 ? C.l : C.m); }
  wrsHand(H, d, o, C, far);
}
// a leg: a baggy trouser leg into the wrappings and the soft boot
function wrsLeg(L, R, far) {
  const W = far ? R.trouF : R.trou, B = R.boot, u0 = castAt(ntOff(L.F, 0, -4), L.r), u = (x, y) => u0(x, y + 4), m = ntMix(L.K, L.an, 0.42);
  prPart(); prCap(L.H, L.K, 9, 7.4, W); prStrokes(W, Math.atan2(L.K.y - L.H.y, L.K.x - L.H.x), { len: 9, wid: 1, seed: far ? 3 : 2, clump: 0.2 }); prPart(); prCap(L.K, m, 7.4, 6.6, W);
  prPart(); prCap(m, L.an, 5.4, 4.8, R.wrap); for (let k = 0; k < 4; k++) { const q = ntMix(m, L.an, k / 4 + 0.1); prLine(ntOff(q, -5, -1), ntOff(q, 5, 1.6), R.wrap.d, true); }
  prPart(); prPoly([u(-6, -10), u(4, -10), u(6, -5), u(12, -3), u(13, 0), u(-7, 0), u(-6.5, -5)], B, 0.8); prLine(u(-5, -9), u(3, -9), B.h, true); prLine(u(5, -4), u(11, -2.5), B.h, true); prLine(u(-7, -1), u(13, -1), B.d, true);
}
// his head, any of the three
function wrsHead(G, R, ch, look) {
  const p = G.p, hf = G.hf, q = p.q || 0;
  if (look === 'A') {          // the braid, from the back of the crown down past his shoulders
    const r0 = hf(-7, -9), bw = p.bw, L = [r0, ntOff(r0, -2 - bw * 2, 7), ntOff(r0, -3 - bw * 5, 15), ntOff(r0, -3 - bw * 9, 23), ntOff(r0, -2 - bw * 12, 29)];
    prPart(); prChain(L, [2.8, 2.6, 2.4, 2.1, 1.8], R.hair); for (let i = 0; i < 4; i++) { const m = ntMix(L[i], L[i + 1], 0.5); prLine(ntOff(m, -2, -1), ntOff(m, 2, 1), R.hair.d, true); prDot(ntOff(m, -1, -1), R.hair.h); }
    const e = L[4]; prPart(); prEll(e, 2.2, 1.8, R.sash); prPart(); prChain([ntOff(e, 0, 1), ntOff(e, -bw * 2, 5), ntOff(e, -bw * 3, 8)], [1.8, 1.4, 0.8], R.hair);
  }
  if (look === 'B') { const k = hf(-3, -18); prPart(); prEll(k, 3.6, 3.3, R.hair); prDot(ntOff(k, -1, -1), R.hair.h); prPart(); prChain([hf(-4, -16), hf(-8, -12 + p.bw * 2), hf(-10 - p.bw * 2, -6)], [1.6, 1.3, 0.9], R.hair); prPart(); prCap(hf(-5, -15.5), hf(-1, -16.5), 1.3, 1.3, R.sash); }
  // the skull and the heavy jaw
  prPart(); prEll(hf(0, -9), 8.6, 9.6, R.skin); prPart(); prPoly([hf(-5, -4), hf(7, -6), hf(10, -1), hf(9.5, 2), hf(5, 3.4), hf(-1, 2.4), hf(-5, -0.5)], R.skin, 0.6);
  prPart(); prEll(hf(-2.5, -7), 2.1, 2.9, R.skin); prDot(hf(-2.5, -7), R.skin.d); prDot(hf(-2, -8.5), R.skin.d);          // (an ear, thickened)
  if (look === 'A') { prPart(); prPoly([hf(-8, -13), hf(-3, -19), hf(4, -18.8), hf(8.5, -15), hf(3, -15.6), hf(-3, -14.4)], R.hair, 0.5); prStrokes(R.hair, -0.3, { len: 4, wid: 1, seed: 4 }); for (let i = 0; i < 10; i++) prDot(hf(-6 + (i % 5) * 1.8, -12 + Math.floor(i / 5) * 2.6), R.skin.m); }
  if (look === 'B') { prLine(hf(-6, -15), hf(6, -16.5), R.skin.d, true); prLine(hf(4, -12), hf(8, -7), R.skin.h, true); prDot(hf(6, -10), R.skin.d); }          // (a shaved head, and a scar through the brow)
  if (look === 'C') {          // the fur hat, its ear flaps up
    prPart(); prEll(hf(-0.5, -15), 10.4, 6.6, R.fur); prStrokes(R.fur, Math.PI / 2, { len: 4, wid: 1, seed: 9, clump: 0.3 }); prPart(); prPoly([hf(-10, -14), hf(9, -14.5), hf(10, -10.5), hf(-10, -9.5)], R.fur, 0.3); prLine(hf(-9, -10.4), hf(9, -11), R.fur.d, true); prLine(hf(-8, -13.4), hf(8, -14), R.fur.h, true);
  }
  // the face
  prLine(hf(3, -9.6), hf(9.4, -9.2), R.skin.d, true); prLine(hf(3, -11), hf(8.4, -11), R.skin.h, true); if (look === 'C') { prLine(hf(3, -10.6), hf(9.6, -10.4), R.grey.h, true); prLine(hf(4, -11.4), hf(8, -11.6), R.grey.l, true); }
  const e = hf(6.6, -7.6); if (p.ey === 1 || (p.ey < 0.5 && (q % 4.7) > 4.55)) prLine(ntOff(e, -1, 0), ntOff(e, 1, 0), ch.e, true); else { prDot(e, ch.e); prDot(ntOff(e, -1, 0), ch.e); if (p.ey >= 1.5) { prDot(ntOff(e, 0, -1), ch.w); prDot(ntOff(e, -1, 1), ch.e); } }
  prPart(); prPoly([hf(8.4, -9.2), hf(11.2, -5), hf(11.8, -2.6), hf(9.2, -2.6)], R.skin, 0.5); prDot(hf(10.4, -6.6), R.skin.d); prDot(hf(9.6, -7.6), R.skin.h); prDot(hf(10.6, -3.4), R.skin.d);          // (his nose, broken twice)
  prDot(hf(5, -4.6), R.skin.h); prDot(hf(5.8, -4.2), R.skin.h);
  const mo = Math.round(p.mo), gr = p.gr > 0.5;
  if (mo === 1) { prPart(); prPoly([hf(6.4, -1.4), hf(10.4, -2), hf(10.2, 1.8), hf(7, 1.6)], { d: ch.m, m: ch.m, l: ch.m, h: ch.m, sep: ch.m }, 0); prLine(hf(7, -1.2), hf(10, -1.6), ch.T, true); }
  else if (mo === 2) { prDot(hf(10.2, -0.6), ch.m); prDot(hf(10.8, -0.6), R.skin.d); }
  else if (gr) { prLine(hf(6.4, -0.8), hf(10.2, -1.4), ch.m, true); prLine(hf(7, -0.2), hf(9.8, -0.6), ch.T, true); prDot(hf(8.4, -0.2), ch.m); prDot(hf(6, -1.6), R.skin.d); }
  else prLine(hf(7, -0.4), hf(9.8, -0.8), R.skin.d, true);
  if (look === 'A') for (const s of [0, 1]) { prPart(); prChain([hf(9 - s * 2.4, -2.6), hf(9.6 - s * 2.6, 0.4), hf(9.4 - s * 2.8, 4), hf(8.8 - s * 3, 7.4)], [1.3, 1.2, 1, 0.7], R.hair); }
  if (look === 'B') for (let i = 0; i < 8; i++) prDot(hf(2 + (i % 4) * 2, 1 + Math.floor(i / 4) * 1.6), R.skin.d);
  if (look === 'C') {          // the beard: grey, long, square cut, over his chest
    prPart(); prPoly([hf(-3, -3), hf(4, -4.6), hf(10.6, -2.4), hf(11.2, 4), hf(9, 12), hf(3, 14), hf(0, 8), hf(-3, 2)], R.grey, 0.4); prStrokes(R.grey, G.ha * D2R + Math.PI / 2, { len: 5, wid: 1, seed: 6, clump: 0.25 });
    if (mo === 1) { prPart(); prPoly([hf(6.8, -1.2), hf(10.4, -1.6), hf(10.2, 1.6), hf(7.2, 1.6)], { d: ch.m, m: ch.m, l: ch.m, h: ch.m, sep: ch.m }, 0); } else if (gr) prLine(hf(7, -0.4), hf(10.2, -0.8), ch.T, true);
    prChain([hf(6, -2.4), hf(10, -2.8)], [1.2, 1.2], R.grey);
  }
}
// the torso: bare, and over it what the costume puts there
function wrsTorso(G, R, look) {
  const f = G.f, p = G.p, ch = p.ch;
  prPart(); prPoly([f(-12, 2), f(-15, -12), f(-18, -24), f(-17, -32), f(-8, -37), f(6, -37), f(15, -33), f(18, -27), f(18 + ch * 2, -19), f(16 + ch, -12), f(16, -6), f(12, 2)], R.skin, 0.9);
  prPart(); prPoly([f(-12, -31), f(-4, -39.5), f(5, -39.5), f(13, -32), f(3, -33.5), f(-5, -33.5)], R.skin, 0.7); ntLine([f(-3, -34), f(3, -34)], R.skin.d, true);          // (the slabs of muscle either side of his neck)
  ntLine([f(2, -22), f(7, -18 - ch), f(13, -17.5 - ch), f(15.5 + ch * 2, -20)], R.skin.d, true); ntLine([f(4, -23), f(9, -20.5 - ch)], R.skin.h, true);
  ntLine([f(5, -9), f(10, -6.5), f(15, -8)], R.skin.d, true); prDot(f(12, -12), R.skin.d); prDot(f(8, -13), R.skin.h);
  if (look === 'C') for (let i = 0; i < 18; i++) prDot(f(3 + (i % 6) * 2 + (Math.floor(i / 6) % 2), -24 + Math.floor(i / 6) * 3 + (i % 3)), R.grey.m);
  if (look === 'B') { ntLine([f(-4, -28), f(3, -20)], R.skin.h, true); ntLine([f(6, -6), f(11, -2)], R.skin.h, true); }          // (old scars)
  if (look === 'A') {          // the sheepskin vest, fleece out, open down the front
    const E = [f(14, -33), f(9, -28), f(5, -21), f(3, -11), f(4, -1)]; prPart(); prPoly([f(-12.5, 1), f(-15.5, -12), f(-19, -24), f(-18, -33), f(-8, -38.5), f(6, -38), ...E], R.fleece, 0.8);
    prStrokes(R.fleece, (x, y) => (Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? 0.6 : 2.4, { len: 3, wid: 1, seed: 7, clump: 0.3 }); ntLine(E, R.fleece.h, true); ntLine(E.map(q => ntOff(q, 1, 0)), R.hide.l, true);
  }
  if (look === 'B') {          // the harness, crossed, a ring where they meet
    const X = f(4, -17); prPart(); prChain([f(13, -33), X, f(-6, -1)], [2.3, 2.3, 2.3], R.strap); prPart(); prChain([f(-11, -33), f(-1, -22), X, f(12, -2)], [2.1, 2.2, 2.3, 2.3], R.strap);
    ntLine([f(13, -33), X], R.strap.h, true); prPart(); prEll(X, 3, 3, R.brass); prDot(X, R.strap.d); prDot(ntOff(X, -1, -2), R.brass.h);
  }
  if (look === 'C') {          // the coat tied round him: its skirts behind, its sleeves knotted in front
    prPart(); prPoly([f(-14, -5), f(-3, -6), f(-2, 6), f(-17, 22), f(-21, 18), f(-18, 4)], R.felt, 0.5); prStrokes(R.felt, Math.PI / 2, { len: 10, wid: 1, seed: 8, clump: 0.2 });
  }
  // the sash: round his middle, knotted at the front, the ends hanging
  prPart(); prPoly([f(-13.5, 2.5), f(-13.5, -6), f(0, -7.5), f(15.5, -7), f(16, 2), f(2, 3.5)], R.sash, 0.6); ntLine([f(-12, -2.5), f(2, -3.6), f(15, -3)], R.sash.d, true); ntLine([f(-12, -5.5), f(1, -6.6), f(15, -6)], R.sash.h, true);
  if (look === 'C') { prPart(); prChain([f(-12, -4), f(4, -3), G.knot], [3.4, 3.6, 3.2], R.felt); prPart(); prChain([G.knot, ntOff(G.knot, 3, 6), ntOff(G.knot, 2 + p.sw * 0.4, 14)], [3.2, 3, 2.6], R.felt); prLine(ntOff(G.knot, 1, 7), ntOff(G.knot, 3, 13), R.felt.d, true); }
}
function wrsTails(G, R) {
  const k = G.knot, sw = G.p.sw, q = G.p.q || 0, w = Math.sin(q * 6) * 0.6;
  for (const [o, l] of [[-1, 1], [2, 0.75]]) { const P = [ntOff(k, o, 0), ntOff(k, o + 1 + sw * 0.2, 5 * l), ntOff(k, o + 0.2 + sw * 0.55 + w, 10 * l), ntOff(k, o - 0.6 + sw * 0.9 + w * 1.6, 15 * l)]; prPart(); prChain(P, [2, 1.9, 1.8, 1.5], R.sash); ntLine(P.map(q => ntOff(q, -1.4, 0)), R.sash.d, true); ntLine(P.map(q => ntOff(q, 1.2, 0)), R.sash.h, true); }
  prPart(); prEll(k, 3.2, 2.8, R.sash); prDot(ntOff(k, -1, -1), R.sash.h); prDot(ntOff(k, 1, 1), R.sash.d);
}
// the Champion's cape: strips of cloth from his shoulders, one for every bout
function wrsCape(G, R) {
  const f = G.f, p = G.p, q = p.q || 0, C = [R.sash, R.red, R.blue, R.red, R.sash, R.blue];
  for (let i = 0; i < 6; i++) { const a = f(-17 + i * 1.8, -33 + i * 0.6), L = 34 + (i % 3) * 5, P = [a]; for (let j = 1; j <= 5; j++) { const t = j / 5; P.push({ x: a.x - 4 - t * (3 + p.bw * 9) - i * 0.8 + Math.sin(q * 3 + i + j) * t * 1.2, y: a.y + t * L }); } prPart(); prChain(P, P.map((_, j) => 2.2 - j * 0.15), C[i]); ntLine(P.map(z => ntOff(z, -1, 0)), C[i].d, true); }
}

// ---------------------------------------------------------------- the whole of him
ART.wrestler = {
  rest: 'idle', mirror: true, poses: WRS_POSES, mass: 1.6, noSwing: true, stride: 22, stepSfx: 'wrsStep', hitY: 52, hitX: 12, front: 16, wide: 50, tall: 96,
  face: { x: 6, y: -82 }, shoulder: p => ({ x: p.bx + 10, y: -WRS_HIP - p.by - 27 }),
  hurt: (h, p) => ({ tor: p.tor - (h.down ? -8 : 11), bx: p.bx - 5, by: p.by - 1, ha: p.ha - 16, mo: 1, sw: p.sw - 6, bw: p.bw + 0.6 }),
  // He breathes slow and deep, rolls his neck, shakes out a hand. Now and then he slaps the chalk off his thigh. Aimed at: he grins
  idle(p, t, id, c) {
    const v = c && c.wrsV, u = v && v.u, q = t + id * 2.3, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
    const br = Math.sin(q * 1.15), C = q % 9.4, aim = c && c.aimed ? 1 : 0, calm = (1 - dz) * (u && u.wrsHang ? 0 : 1);
    p.by += 1.1 * br * calm; p.ch = Math.max(p.ch, (0.5 + 0.5 * br) * 0.5 * calm); p.ha += 1.4 * Math.sin(q * 1.15 - 1) * calm; p.tor += 0.8 * Math.sin(q * 1.15 - 0.4) * calm; p.sw += 2 * Math.sin(q * 0.9); p.bw += 0.15 * Math.sin(q * 0.8);
    const roll = castBump(C, 2.0, 3.4, 0.35, 0.35) * calm; p.ha += 16 * roll * Math.sin((C - 2) * 4.6); p.hx -= 1 * roll;          // (the neck rolled round)
    const slap = castBump(C, 6.2, 7.3, 0.2, 0.3) * calm, sp = Math.sin((C - 6.2) * 14); if (slap > 0) { p.nHx = lerp(p.nHx, 2 + 2 * sp, slap); p.nHy = lerp(p.nHy, 30 - 3 * Math.abs(sp), slap); p.ha += 10 * slap; p.tor += 3 * slap; }
    if (aim) { p.gr = 1; p.ha -= 6; p.by -= 2; p.ch = 1; }
    if (dz > 0) { const E = WRS_POSES.wrDaze, s = Math.sin(t * 1.9); for (const k in E) if (k !== 'adv' && k !== 'q' && k !== 'cl') p[k] = lerp(p[k], E[k], dz); p.ha += 6 * s * dz; p.tor += 2 * Math.sin(t * 1.9 - 0.8) * dz; p.bx += 1.5 * s * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u), W = v.wrsW || (v.wrsW = { x: v.x, d: 0, t });
    if (Math.abs(v.x - W.x) < 40) W.d += (v.x - W.x) * dir; W.x = v.x; W.t = t;
    // walking: the steps follow the ground he covers, either way, and his weight goes from foot to foot
    const go = clamp(p.go || 0, 0, 1); if (go > 0) {
      const Z = 20, g = W.d / Z, fr = ((g % 2) + 2) % 2, ft = h => { const z = (fr + h) % 2; return z < 1 ? { x: (0.5 - z) * Z, y: 0, r: 0 } : { x: lerp(-0.5, 0.5, smooth(z - 1)) * Z, y: 7 * Math.sin(Math.PI * (z - 1)), r: 10 * Math.sin(Math.PI * (z - 1)) }; }, A = ft(0.5), B = ft(1.5), b = 0.5 - 0.5 * Math.cos(2 * Math.PI * g);
      p.Ax = lerp(p.Ax, A.x + 2, go); p.Ay += A.y * go; p.Ar += A.r * go; p.Bx = lerp(p.Bx, B.x - 4, go); p.By += B.y * go; p.Br += B.r * go; p.by += (2.4 * b - 1.6) * go; p.bx += 1.5 * Math.sin(Math.PI * g) * go;
      p.tw += 0.35 * Math.sin(Math.PI * g) * go; p.nHx -= 5 * Math.sin(Math.PI * g) * go; p.fHx += 5 * Math.sin(Math.PI * g) * go; p.sw += 5 * Math.sin(Math.PI * g - 0.8) * go; p.bw += 0.4 * Math.sin(Math.PI * g - 1.2) * go; p.ha += 1.5 * Math.sin(2 * Math.PI * g) * go;
    }
    // shoved back: his feet go with him, flat, and he leans into it
    const S = u.wrsSk; if (S && !S.walk) { const k = clamp((t - S.t0) / S.d, 0, 1), e = Math.sin(Math.PI * Math.min(1, k * 1.3)); p.tor += 12 * e; p.by -= 4 * e; p.Ax += 4 * e; p.Bx -= 3 * e; p.Ar -= 6 * e; p.nHx += 6 * e; p.fHx += 6 * e; p.ha += 6 * e; p.sw -= 8 * e; p.bw -= 0.8 * e; }
    // a perfect block on his shove: it rocks him, and he likes it
    const Rb = v.wrsRb; if (Rb != null && t >= Rb && t - Rb < 1.8) { const s = t - Rb, e = Math.exp(-s * 6.5) * Math.min(1, s * 30), g = smooth(clamp((s - 0.3) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.4) / 0.4, 0, 1))); p.tor -= 16 * e; p.bx -= 7 * e; p.ha -= 20 * e; p.ch = Math.max(p.ch, g); if (e > 0.35) p.mo = 1; else if (g > 0.3 && !mine) p.gr = 1; else if (g > 0.3) p.gr = Math.max(p.gr, 1); }
    // over the edge: down into the crack, his fingers on its lip
    if (u.wrsHang && !(mine && a.move && a.id === 'wrsClimb') && (v.wrsOverT != null ? t >= v.wrsOverT : !u.wrsOv)) {          // (from the moment he goes; a test fight that starts him hanging: at once)
      const T0 = v.wrsOverT == null ? t - 1 : v.wrsOverT, k = smooth(clamp((t - T0) / 0.34, 0, 1)), H = WRS_POSES.wrHang, I = WRS_POSES.idle;
      for (const c in H) { if (c === 'adv' || c === 'fl' || c === 'q') continue; const keep = c === 'tor' || c === 'ha' || c === 'bx' ? (p[c] - I[c]) * 0.5 : 0; p[c] = lerp(p[c], H[c] + keep, k); }
      p.cl = k > 0.5 ? 1 : 0; const s = Math.sin(t * 2.3 + u.id); p.by += 1.4 * s * k; p.ha += 4 * Math.sin(t * 1.3) * k; p.bw += 0.3 * s * k;
    }
    p.q = Math.floor(t * 30) / 30; v.wrsP = p;
  },
  draw(p, st, o = {}) {
    castRamps(WRS); st.shFlip = true; const R = WRS.R, ch = WRS.ch, look = o.look || WRS_LOOK, G = wrsRig(p), f = G.f;
    const pts = [G.top, G.NH, G.FH, G.NE, G.FE, G.n.F, G.b.F, G.n.K, G.b.K, f(-17, -34), f(18, -20), f(-16, 4)];
    prBegin(Math.min(...pts.map(e => e.x)) - (look === 'B' ? 24 : 16), Math.min(...pts.map(e => e.y)) - 10, Math.max(...pts.map(e => e.x)) + 16, p.cl > 0.5 ? 0 : Math.max(9, ...pts.map(e => e.y + 8)));
    if (look === 'B') wrsCape(G, R);
    wrsLeg(G.b, R, true); wrsArm(G.FS, G.FE, G.FH, p.fO, R, true, look, p.ck); wrsLeg(G.n, R, false);
    wrsTorso(G, R, look); wrsTails(G, R);
    prPart(); prCap(G.f(1, -31), G.hf(1, -2), 7.4, 6.6, R.skin); prLine(G.f(-2, -33), G.hf(-3, -1), R.skin.d, true);          // (his neck: as wide as his head)
    wrsHead(G, R, ch, look);
    wrsArm(G.NS, G.NE, G.NH, p.nO, R, false, look, p.ck);
    sprKeep(st, true, o.tint, '#ffd8b0');
  },
};
// what hangs off him comes after him: the sash's ends, the braid or the cape, his head a little
smoothArt(ART.wrestler, { lag: { sw: 0.1, bw: 0.14, ha: 0.05, hy: 0.04 }, hold: { tor: 1.2, by: -0.8 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.wrestler = { slant: 0, line: '#140804', drop: '#3a1a06', fill: ['#fff4cc', '#ffd070', '#ee9420', '#b45c0c', '#5a2606'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'wrestler') c.wrsV = v; return c; };
}
