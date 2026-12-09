'use strict';
// Three looks for the Ashwalker (plan 25, area 2 act 1), for the user to pick from before any animating.
// Not loaded by the game: tools/ashwalker.html stands them on the steppe beside the hero.
// The glaive is the whole design: a pole taller than they are with a blade of coal-iron that lights when it is
// dragged along the ground. Each look carries it a different way and has a different outline:
//  A · THE HERDER: a wide flat hat, a clay mask with one slit, a long burnt coat. A broad cleaver of a blade,
//      carried over the shoulder.
//  B · THE WRAPPED ONE: tall and thin, a pointed hood, round ash goggles, wrappings and a long scarf. A curved
//      blade, trailed behind along the ground.
//  C · THE SKULL GUARD: short and broad, a horned skull for a mask, charred plates, one spiked shoulder. A heavy
//      head with a coal caged in it, the pole planted upright.
// One accent for all three: the ember (the blade's edge, the eyes). Everything else is burnt dark.
// Drawn the Bell Wardens' way (js/foes/warden.js): pixel-letter head and torso, arms and legs in code, mirrored to
// face the party (fl 1: in their poses x+ is toward the party).

const AW_RAMPS = {
  coat: ['#0e0c10', '#1c1a20', '#2e2a30', '#463f44'],
  coatF: ['#0a090c', '#151318', '#221f25', '#343035'],
  clay: ['#3a2a22', '#6a4c3c', '#96705a', '#b89478'],
  ember: ['#3a0e04', '#a02a08', '#f06a18', '#ffc060'],
  coal: ['#08080a', '#16161a', '#26262c', '#3c3c44'],
  pole: ['#140e0a', '#2a1c12', '#44301e', '#64482c'],
  wrap: ['#2a2620', '#4c463a', '#787060', '#a09880'],
  bone: ['#3a342c', '#6a6050', '#948a74', '#b8ae96'],
  iron: ['#0e0e12', '#22222a', '#3c3c48', '#6a6a78'],
  boot: ['#0c0a0a', '#1c1614', '#30261e', '#4a3c30'],
  hand: ['#1a1410', '#32281e', '#4e4030', '#6e5c46'],
};
const awPal = o => Object.assign({ r: '#0e0c10', R: '#1c1a20', t: '#2e2a30', T: '#463f44', k: '#32281e', K: '#4e4030',
  o: '#3a0e04', O: '#a02a08', e: '#050304', i: '#f06a18' }, o);

// ---------------------------------------------------------------- A · the Herder
const AWA = { hip: 22, sh: 13, headUp: 30, thigh: 10.5, shin: 10.5, arm: [10.5, 10.5], ramps: AW_RAMPS,
  pal: awPal({ h: '#0e0c10', H: '#221f25', c: '#151318', C: '#2e2a30', m: '#6a4c3c', M: '#96705a', N: '#b89478' }) };
AWA.head = [
  '.....hhhhhh.....',
  '....hHHHHHHh....',
  '...hHHHHHHHHh...',
  '...hHHHHHHHHh...',
  'hhhHHHHHHHHHHhhh',
  '.hhhhhhhhhhhhhh.',
  '...cmMMNNNNMMm..',
  '...cmMNNNNNNMm..',
  '...cmMeeeeieeM..',
  '...cmMNNNNNNMm..',
  '...cmMMNNNNMMm..',
  '...ccmMMNNMMmc..',
  '....ccmMMMMmcc..',
  '....cCcmmmmcCc..',
  '...cCCCccccCCCc.',
  '...cCCCCCCCCCCc.',
];
AWA.torso = [
  '.....rRttRr.....',
  '....rRtTTtRr....',
  '...rRtTTTTtRr...',
  '..rRtTTkTTTtRr..',
  '..rRtTTTkTTtRr..',
  '..rRtTTTTkTtRr..',
  '..rRttTTTTkttRr.',
  '..rRttTTTTTktRr.',
  '...RttTTTTTtkR..',
  '...ooOoOoOoOoo..',
  '...RttTTTTTttR..',
  '..rRttTTTTTttRr.',
  '..rRttTTTTTttRr.',
];

// ---------------------------------------------------------------- B · the Wrapped One
const AWB = { hip: 25, sh: 13, headUp: 29, thigh: 12, shin: 12, arm: [11.5, 11.5], ramps: AW_RAMPS,
  pal: awPal({ 1: '#0e0c10', 2: '#1c1a20', 3: '#2e2a30', w: '#4c463a', W: '#787060', g: '#08080a' }) };
AWB.head = [
  '....11..........',
  '....1221........',
  '....122221......',
  '....12233221....',
  '...1223333221...',
  '..12233333322...',
  '.122333wwww32...',
  '.12233wggwggw2..',
  '.12233wigwigw2..',
  '.12233wggwggw2..',
  '..1223wwwwwww2..',
  '..12233WWWWW32..',
  '...122333333322.',
  '....1222222221..',
  '...112222222211.',
];
AWB.torso = [
  '.....rRttRr.....',
  '....rRtwwtRr....',
  '...rRtwTTwtRr...',
  '...rRtTwwTtRr...',
  '...rRtwTTwtRr...',
  '...rRtTwwTtRr...',
  '...rRttTTttRr...',
  '....RttTTttR....',
  '....ooOoOoOo....',
  '....RttTTttR....',
  '...rRttTTttRr...',
  '...rRttTTttRr...',
  '..rRRttTTttRRr..',
];

// ---------------------------------------------------------------- C · the Skull Guard
const AWC = { hip: 20, sh: 13, headUp: 28, thigh: 9.5, shin: 9.5, arm: [10, 10], ramps: AW_RAMPS,
  pal: awPal({ b: '#3a342c', B: '#948a74', 3: '#6a6050', k: '#16161a', K: '#26262c' }) };
AWC.head = [
  '................',
  '................',
  '.....rRRRRr.....',
  '...bBbRRRRbBb...',
  '...bBBRRRRBBb...',
  '...rbBBBBBBBBb..',
  '...rbBB33BB3Bb..',
  '...rbBeeBBBeeb..',
  '...rbBeiBBBeib..',
  '...rbBBBBBBBBb..',
  '...rrbBBBeBBb...',
  '....rbBBBBBBb...',
  '....rbBbBbBbb...',
  '....rrbbbbbbr...',
  '...rRRrrrrrRRr..',
];
AWC.torso = [
  '....RtTTTTtR....',
  '..RRtTTTTTTtRR..',
  '.RtTTTTTTTTTTtR.',
  'RtTTTkKKKKkTTTtR',
  'RtTTkKKKKKKkTTtR',
  'RtTTkKKtKKKkTTtR',
  'RtTTkKKKtKKkTTtR',
  'RttTkKKKKKKkTttR',
  '.ooOoOoOoOoOoOo.',
  'RttkKKKKKKKKkttR',
  'RttkKKKKKKKKkttR',
  '.RtkKKKKKKKKktR.',
];

// ---------------------------------------------------------------- the rig and the glaive
function awRig(C, p) {
  const G = castRig(C, p);
  G.p = p;
  G.elR = bwElbow(G.sR, G.hand, C.arm[0], C.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, C.arm[0], C.arm[1]);
  return G;
}
// the cutting edge: a row of ember pixels from a to b. lit 0 cold (a dull red dot here and there), 1 burning
function awEdge(a, b, R, lit) {
  const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y)));
  for (let i = 0; i <= n; i++) {
    const q = { x: lerp(a.x, b.x, i / n), y: lerp(a.y, b.y, i / n) };
    if (lit > 0.5) prDot(q, i % 3 === 1 ? R.ember.h : R.ember.l);
    else if (i % 4 === 1) prDot(q, R.ember.m);
  }
}
// the fire along a lit blade: one body hugging the edge, taller toward the tip, wispy at the top (whole pixels)
function awFlame(a, b, up, R, t) {
  const n = Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y)));
  for (let i = 0; i <= n; i++) {
    const k = i / n, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
    const h = Math.round(1 + 3 * Math.sin(k * Math.PI) + ((i * 7 + Math.floor(t * 12)) % 3 === 0 ? 1 : 0));
    for (let j = 1; j <= h; j++) prDot({ x: q.x + up.x * j, y: q.y + up.y * j }, j >= h ? R.ember.m : j >= h - 1 ? R.ember.l : R.ember.h);
  }
}
// kind 'slab' (A): a broad cleaver with a clipped corner. 'moon' (B): a long curved blade. 'cage' (C): a heavy
// axe head with a coal caged above it and a spike.
function awGlaive(hand, sa, kind, len, butt, R, lit, t) {
  const at = castAt(hand, sa), L = len;
  prPart(); prCap(at(-butt), at(L + 2), 1.1, 1.0, R.pole);
  prPart(); prCap(at(L - 3), at(L + 1), 1.6, 1.6, R.iron);
  const up = { x: 0, y: -1 };
  if (kind === 'slab') {
    prPart(); prPoly([at(L, -1.5), at(L + 16, -1.5), at(L + 19, 2), at(L + 16, 7.5), at(L + 3, 6.5), at(L, 2)], R.coal, 0.5);
    awEdge(at(L + 3, 6.5), at(L + 16, 7.5), R, lit); awEdge(at(L + 16, 7.5), at(L + 19, 2), R, lit);
    if (lit > 0.5) awFlame(at(L + 3, 7.5), at(L + 18, 5), up, R, t);
  } else if (kind === 'moon') {
    prPart(); prPoly([at(L, -1.2), at(L + 8, -2), at(L + 15, -4.5), at(L + 21, -9), at(L + 17, -1.5), at(L + 10, 2.5), at(L, 2)], R.coal, 0.5);
    awEdge(at(L + 1, 2), at(L + 10, 2.5), R, lit); awEdge(at(L + 10, 2.5), at(L + 17, -1.5), R, lit); awEdge(at(L + 17, -1.5), at(L + 21, -9), R, lit);
    if (lit > 0.5) awFlame(at(L + 2, 3), at(L + 19, -4), up, R, t);
  } else {
    prPart(); prPoly([at(L, 1), at(L + 3, 9), at(L + 13, 10.5), at(L + 16, 4), at(L + 12, 1)], R.coal, 0.5);
    prPart(); prCap(at(L + 10, 0), at(L + 21, 0), 1.3, 0.5, R.iron);
    prPart(); prEll(at(L + 6, -3.5), 3, 3, lit > 0.5 ? R.ember : R.coal, 0.8);
    for (const s of [-6.5, -0.5]) prLine(at(L + 3, s), at(L + 9, s), R.iron.l);
    prLine(at(L + 3, -6.5), at(L + 3, -0.5), R.iron.l); prLine(at(L + 9, -6.5), at(L + 9, -0.5), R.iron.l);
    if (!(lit > 0.5)) prDot(at(L + 6, -3.5), R.ember.m);
    awEdge(at(L + 3, 9), at(L + 13, 10.5), R, lit); awEdge(at(L + 13, 10.5), at(L + 16, 4), R, lit);
    if (lit > 0.5) awFlame(at(L + 4, -6), at(L + 8, -6), up, R, t);
  }
  return at;
}
// sparks where a lit blade touches the ground: a few square embers thrown back along the drag
function awSparks(tip, R, t) {
  for (let i = 0; i < 7; i++) { const h = (i * 37 + 11) % 17; prDot({ x: tip.x - 2 - i * 3 - h % 3, y: Math.min(-1, tip.y - (h % 5)) }, i % 2 ? R.ember.h : R.ember.l); }
}
function awLegs(G, W, B, r) { for (const L of [G.back, G.front]) castLeg(L, W, B, { r }); }

const AW_BASE = Object.assign({}, CAST_BASE, { fl: 1, sa: -90, lit: 0, spark: 0, go: 0, gait: 0, run: 0 });
const awP = (o) => Object.assign({}, AW_BASE, o);

// ---------------------------------------------------------------- A's poses
const AWA_POSES = {
  // at rest: the glaive over the shoulder, blade up and back, the free hand at the belt
  idle: awP({ rHx: 5, rHy: -29, lHx: -3, lHy: -21, sa: -118, ff: 6, fb: -6 }),
  // Windmill's gather: both hands high, the pole level over the hat, the blade burning behind
  windup: awP({ rHx: 1, rHy: -55, lHx: -5, lHy: -54, sa: -172, lit: 1, ff: 9, fb: -8, drop: 1, lean: -3, tip: -8 }),
  // Strike the Match: bent over the pole, the blade dragged along the ground and catching
  strike: awP({ rHx: 11, rHy: -22, lHx: 5, lHy: -27, sa: 33, lit: 1, spark: 1, ff: 13, fb: -9, drop: 4, lean: 6, tip: 12 }),
};
AWA_POSES.home = AWA_POSES.idle;
// ---------------------------------------------------------------- B's poses
const AWB_POSES = {
  // at rest: the glaive trailed behind, its point on the ground, a hand on the hip
  idle: awP({ rHx: -3, rHy: -24, lHx: 4, lHy: -25, sa: 152, ff: 6, fb: -7, lean: 1 }),
  windup: awP({ rHx: 1, rHy: -59, lHx: -5, lHy: -58, sa: -168, lit: 1, ff: 9, fb: -9, lean: -3, tip: -8 }),
  strike: awP({ rHx: 12, rHy: -25, lHx: 6, lHy: -30, sa: 30, lit: 1, spark: 1, ff: 15, fb: -12, drop: 5, lean: 7, tip: 14 }),
};
AWB_POSES.home = AWB_POSES.idle;
// ---------------------------------------------------------------- C's poses
const AWC_POSES = {
  // at rest: the pole planted upright beside him, one fist on it
  idle: awP({ rHx: 12, rHy: -30, lHx: -5, lHy: -17, sa: -90, ff: 6, fb: -6, drop: 1 }),
  windup: awP({ rHx: 1, rHy: -51, lHx: -5, lHy: -50, sa: -170, lit: 1, ff: 8, fb: -7, drop: 1, lean: -2, tip: -8 }),
  strike: awP({ rHx: 11, rHy: -19, lHx: 6, lHy: -23, sa: 30, lit: 1, spark: 1, ff: 11, fb: -8, drop: 4, lean: 5, tip: 10 }),
};
AWC_POSES.home = AWC_POSES.idle;

const awArt = (C, poses, o, draw) => ({
  rest: 'idle', facing: 'left', poses, mass: o.mass, stride: o.stride, hitY: o.hitY, hitX: 6, front: 4, tall: o.tall, face: { x: -4, y: -o.tall + 12 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }),
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10 }),
  idle(p, t, id) { castBreath(p, t, id); },
  draw(p, st, opt = {}) {
    const ch = castRamps(C), R = C.R, G = awRig(C, p);
    prBegin(-100, -140, 110, 16);
    draw(C, ch, R, G, p, st.t || 0);
    sprKeep(st, true, opt.tint, '#ffd0a0');
  },
});

ART.awA = awArt(AWA, AWA_POSES, { mass: 1.3, stride: 20, hitY: 30, tall: 58 }, (C, ch, R, G, p, t) => {
  const glaive = () => { const at = awGlaive(G.hand, p.sa, 'slab', 25, 17, R, p.lit, t); if (p.spark) awSparks(at(40, 6), R, t); };
  castArm(G.sL, G.elL, G.handL, R.coatF, R.hand, 2.1);
  if (p.sa < -60) glaive();
  awLegs(G, R.coatF, R.boot, 2.1);
  // the long coat: open at the front, a torn tail swept back
  prPart(); prPoly([{ x: -5 + G.lean, y: G.hipY - 1 }, { x: 5 + G.lean, y: G.hipY - 1 }, { x: 6, y: -9 }, { x: 3, y: -6 }, { x: 0, y: -10 }, { x: -4, y: -5 }, { x: -7, y: -8 }, { x: -11, y: -3 }, { x: -9, y: G.hipY + 6 }], R.coat, 0.5);
  castTorso(C, G, C.torso, ch);
  castHead(C, G, C.head, ch, p.tip);
  // the hat's brim, wider than the shoulders, tipping with the head
  { const k = Math.round(p.tip / 8), bx = G.headX + 8 + k, by = G.headY + 5; prPart(); prPoly([{ x: bx - 13, y: by + 1 + k }, { x: bx - 8, y: by - 1 }, { x: bx + 8, y: by - 1 }, { x: bx + 13, y: by + 1 - k }, { x: bx + 8, y: by + 2 }, { x: bx - 8, y: by + 2 }], R.coat, 0.4); }
  if (p.sa >= -60) glaive();
  castArm(G.sR, G.elR, G.hand, R.coat, R.hand, 2.3);
});
ART.awB = awArt(AWB, AWB_POSES, { mass: 1.1, stride: 22, hitY: 32, tall: 62 }, (C, ch, R, G, p, t) => {
  const glaive = () => { const at = awGlaive(G.hand, p.sa, 'moon', 26, 14, R, p.lit, t); if (p.spark) awSparks(at(44, 0), R, t); };
  const neck = { x: G.lean - 1, y: G.headY + 15 };
  castArm(G.sL, G.elL, G.handL, R.coatF, R.hand, 1.7);
  if (p.sa < -60 || p.sa > 120) glaive();
  // the scarf's two tails, blown back
  prPart(); prCap(neck, { x: neck.x - 9, y: neck.y + 3 }, 1.4, 1.1, R.wrap); prPart(); prCap({ x: neck.x - 9, y: neck.y + 3 }, { x: neck.x - 15, y: neck.y + 10 }, 1.1, 0.6, R.wrap);
  prPart(); prCap(neck, { x: neck.x - 7, y: neck.y + 7 }, 1.2, 0.9, R.wrap); prPart(); prCap({ x: neck.x - 7, y: neck.y + 7 }, { x: neck.x - 10, y: neck.y + 16 }, 0.9, 0.5, R.wrap);
  awLegs(G, R.coatF, R.boot, 1.8);
  // strips of cloth hanging from the belt
  for (const [x0, x1, y1] of [[-3, -5, -13], [2, 3, -11], [0, -1, -9]]) { prPart(); prCap({ x: x0 + G.lean, y: G.hipY }, { x: x1, y: y1 }, 1.3, 0.7, R.coat); }
  castTorso(C, G, C.torso, ch);
  castHead(C, G, C.head, ch, p.tip);
  if (!(p.sa < -60 || p.sa > 120)) glaive();
  castArm(G.sR, G.elR, G.hand, R.coat, R.hand, 1.8);
});
ART.awC = awArt(AWC, AWC_POSES, { mass: 1.8, stride: 16, hitY: 26, tall: 52 }, (C, ch, R, G, p, t) => {
  const glaive = () => { const at = awGlaive(G.hand, p.sa, 'cage', 26, 29, R, p.lit, t); if (p.spark) awSparks(at(38, 9), R, t); };
  castArm(G.sL, G.elL, G.handL, R.iron, R.hand, 2.4);
  if (p.sa < -100) glaive();
  awLegs(G, R.coatF, R.boot, 2.5);
  // charred plates over the thighs
  for (const x of [-4, 3]) { prPart(); prPoly([{ x: x - 3 + G.lean, y: G.hipY - 1 }, { x: x + 3 + G.lean, y: G.hipY - 1 }, { x: x + 3, y: G.hipY + 7 }, { x: x, y: G.hipY + 9 }, { x: x - 3, y: G.hipY + 7 }], R.iron, 0.5); }
  castTorso(C, G, C.torso, ch);
  // a mantle of burnt fur across the shoulders
  prPart(); prEll({ x: G.lean * 0.8, y: G.sR.y + 1 }, 9.5, 3.6, R.coatF, 0.7);
  castHead(C, G, C.head, ch, p.tip);
  // the skull's horns: out, back and up, far past the head
  { const hx = G.headX, hy = G.headY + Math.round(p.tip / 8);
    for (const [a, b, c] of [[[3, 5], [-3, 3], [-6, -5]], [[12, 5], [18, 3], [21, -5]]]) {
      const P = q => ({ x: hx + q[0], y: hy + q[1] });
      prPart(); prCap(P(a), P(b), 1.8, 1.4, R.bone); prPart(); prCap(P(b), P(c), 1.4, 0.5, R.bone); } }
  if (p.sa >= -100) glaive();
  castArm(G.sR, G.elR, G.hand, R.iron, R.hand, 2.6);
  // the one spiked shoulder, on the glaive's side
  prPart(); prEll({ x: G.sR.x, y: G.sR.y - 1 }, 4.2, 3.4, R.iron, 0.8);
  prPart(); prCap({ x: G.sR.x - 1, y: G.sR.y - 3 }, { x: G.sR.x - 4, y: G.sR.y - 9 }, 1.2, 0.4, R.bone);
});
for (const [k, n] of [['awA', 'The Herder'], ['awB', 'The Wrapped One'], ['awC', 'The Skull Guard']])
  KITS[k] = { name: n, art: k, hp: 1500, stats: { str: 42, def: 16, res: 12, spd: 24 }, stagger: 28, moves: [] };
