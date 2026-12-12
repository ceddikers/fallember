'use strict';
// THE SACKHEAD (area 1 act 1, plan 19): how he is drawn, how he moves, his effects and sounds. His moves and kit are
// in js/foes/sackhead-moves.js. The look the user picked from docs/look/foes/millstone-looks.png (look B).
//
// Drawn the Bell Wardens' way (js/foes/warden.js): a pixel-letter head and torso, arms, legs, pole and wheel in
// code, mirrored to face the party (fl 1: in his poses x+ is toward the party).
//  - HIM: tall and thin, a burlap sack over his head tied at the neck, two holes cut for eyes with a rust glint
//    deep in them. A dark work shirt and trousers, a leather apron, a rust belt; long arms.
//  - THE WHEEL: a millstone as tall as his hip, its face dressed with furrows, a rust-iron hoop round its rim and
//    another round its hub (the fight's two plates). An iron axle-pin through the hub.
//  - THE HOOK-POLE: an oak pole with an iron hook at the end that takes the axle-pin; a rope tied to the pin.
// One accent: rust. Stone grey, burlap, leather.
//
// Pose channels (cast.js's, plus):
//   pa    the hook-pole's angle from his near hand (degrees, 0 toward the party, 90 straight down). Blended the short
//         way round (moves.js, as turn is), so the Fling's loops are steps of 90 that never unwind.
//   wm    0 the wheel on the hook (its hub at the pole's end), 1 the wheel free at (wx, wy) (body space, wy its hub's
//         height: -12 on the floor). Blended, so a hand-off slides.
//   wr    the wheel's own turn (degrees) added to the roll its travel gives it (it rolls as it moves, by itself).
//   coin  0..1 how far the wheel is stood on edge and spinning like a coin (its phase: state(), from the clock).
//   rope  0..1 the rope from the hook to the pin shown.
//   lf    0 his far hand on the pole behind the near one, 1 where the pose puts it.
//   go, gait  walking (gait set by the view).

// ---------------------------------------------------------------- his body
const SQ = { hip: 23, sh: 13, headUp: 30, thigh: 11, shin: 11, arm: [11, 11], pal: {
  1: '#2a2010', 2: '#54442a', 3: '#8a7448', 4: '#b8a070', e: '#050304', i: '#f08a4a', c: '#1a1408',
  r: '#121216', R: '#262630', t: '#3e4050', T: '#5c6072', k: '#3a2416', K: '#5e3c24', o: '#6a2412', O: '#b04a22',
} };
SQ.head = [
  '.......1.1......',
  '......1121......',
  '.....122321.....',
  '....12333321....',
  '...1233434321...',
  '..123343434321..',
  '..1234343434321.',
  '.12343434343432.',
  '.1234343ee343ee2',
  '.1234343ie343ie2',
  '.123434343434342',
  '.12343434343432.',
  '..12c3c3c3c3c2..',
  '...1232323232...',
  '....12323232....',
  '.....122221.....',
];
SQ.torso = [
  '.....rRttRr.....',
  '....rRtTTtRr....',
  '...rRtTTTTtRr...',
  '..rRtTTTTTTtRr..',
  '..rRtTkKKkTtRr..',
  '..rRtTkKKkTtRr..',
  '..rRttkKKkttRr..',
  '..rRttkKKkttRr..',
  '...RttkKKkttR...',
  '...RttkKKkttR...',
  '...ooOoOoOoOo...',
  '...RtkKKKKKktR..',
  '...RtkKKKKKktR..',
  '..rRtkKKKKKktRr.',
  '..rRtkKKKKKktRr.',
];
SQ.ramps = {
  stone: ['#1c1c20', '#3a3a40', '#62605e', '#9a968c'],
  stoneF: ['#141416', '#2a2a2e', '#46464a', '#6e6c66'],
  wood: ['#24160c', '#4a3020', '#7a5434', '#a8804e'],
  rust: ['#2a0e08', '#6a2412', '#b04a22', '#f08a4a'],
  leather: ['#1a100a', '#3a2416', '#5e3c24', '#865c38'],
  shirt: ['#121216', '#262630', '#3e4050', '#5c6072'],
  shirtF: ['#0c0c10', '#1c1c24', '#2e3040', '#46495a'],
  sack: ['#2a2010', '#54442a', '#8a7448', '#b8a070'],
  boot: ['#100c0a', '#241c16', '#3e3226', '#5e4e3c'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
};
const SQ_POLE = 20, SQ_HOOK = 22, SQ_R = 12;          // the pole's length, where the hub sits on it, the wheel's radius
const SQ_TONE = ['#ffffff', '#ffd8a8', '#f08a4a', '#b04a22', '#4a1c0c'];          // his sparks: rust-orange grit
const SQ_GRIT = ['#e8e0d0', '#b8ae9a', '#86806e', '#56524a'];                     // stone dust

// the body for a pose: cast.js's rig, walking feet, the far hand on the pole, elbows by IK, and where the wheel is
function sqRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: the feet pass by the distance covered (gait), one lifting as it swings through
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph);
    q.ff = lerp(p.ff, 1.5 + 7 * s, go); q.fb = lerp(p.fb, -1.5 - 7 * s, go);
    q.ffy = (p.ffy || 0) + go * Math.max(0, Math.cos(ph)) * 2.4; q.fby = (p.fby || 0) + go * Math.max(0, -Math.cos(ph)) * 2.4;
    q.drop = p.drop + go * (1 - Math.abs(Math.cos(ph))) * 1.1;
  }
  const G = castRig(SQ, q);
  G.p = q;
  const at = castAt(G.hand, p.pa);
  G.at = at; G.hook = at(SQ_HOOK); G.butt = at(-6);
  // the far hand: on the pole a little behind the near one, or where the pose puts it
  const onPole = at(-5), lf = clamp(p.lf || 0, 0, 1);
  G.handL = { x: lerp(onPole.x, G.handL.x, lf), y: lerp(onPole.y, G.handL.y, lf) };
  G.elR = bwElbow(G.sR, G.hand, SQ.arm[0], SQ.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, SQ.arm[0], SQ.arm[1]);
  // the wheel: on the hook, or free; it never sinks into the floor
  const wm = clamp(p.wm || 0, 0, 1);
  G.hub = { x: lerp(G.hook.x, p.wx, wm), y: Math.min(-SQ_R * (1 - 0.72 * (p.wf || 0)), lerp(G.hook.y, p.wy, wm)) };          // (plan 30, wf: it lies flat on the floor)
  // its turn: what it's given, plus the roll its travel gives it (the walk's too)
  G.rot = (p.wr || 0) + (G.hub.x + (p.adv || 0) * 120) / SQ_R / D2R;
  return G;
}

// ---------------------------------------------------------------- the wheel
// face-on (slant 1) or seen more and more edge-on (slant to 0) as it spins like a coin; hoops: how many of its two
// iron hoops are whole (the outer one breaks first)
// (plan 30) flat 0..1: tipped over, lying on the floor (seen from above at a slant, its edge below it)
function sqWheel(c, rot, slant, R, hoops, flat = 0) {
  const sl = clamp(slant, 0.12, 1), rx = SQ_R * lerp(sl, 1, flat), ry = SQ_R * (1 - 0.72 * flat), P = (x, y) => ({ x: c.x + x, y: c.y + y });
  const ring = (kx, ky, dx = 0, dy = 0) => { const pts = []; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU; pts.push(P(Math.cos(t) * kx + dx, Math.sin(t) * ky + dy)); } return pts; };
  // its thickness: the far rim showing to one side (the edge, lit less), then the face
  const th = lerp(3.2, 1.6, sl);
  prPart(); prPoly(ring(rx, ry, -th * (1 - flat), 3 * flat), R.stoneF, 0.5);
  prPart(); prPoly(ring(rx, ry), R.stone, 0.75);
  // the furrows dressed into the face, turning with it (squeezed as it turns edge-on)
  const r0 = rot * D2R;
  if (sl > 0.3) for (let i = 0; i < 8; i++) {
    const a = r0 + i / 8 * TAU, b = a + 0.42;
    prLine(P(Math.cos(a) * rx * 0.34, Math.sin(a) * ry * 0.34), P(Math.cos(b) * rx * 0.82, Math.sin(b) * ry * 0.82), R.stone.d, true);
  }
  // the hoops: whole, a rust band; broken, a split band with its ends sprung and a crack into the stone
  const hoop = (k, whole, seed) => {
    const n = Math.max(10, Math.round(30 * k * (0.4 + sl * 0.6)));
    for (let i = 0; i < n; i++) {
      const t = i / n * TAU + r0 * 0.5;
      if (!whole && ((t - r0 * 0.5) % TAU) > TAU * 0.78) continue;
      prDot(P(Math.cos(t) * rx * k, Math.sin(t) * ry * k), i % 3 ? R.rust.l : R.rust.h);
    }
    if (!whole) { const a = r0 * 0.5 + TAU * 0.86; prLine(P(Math.cos(a) * rx * k * 0.6, Math.sin(a) * ry * k * 0.6), P(Math.cos(a + 0.2) * rx * k, Math.sin(a + 0.2) * ry * k), R.stone.d, true); }
  };
  hoop(0.9, hoops >= 2, 1);
  hoop(0.45, hoops >= 1, 2);
  // the hub and its pin
  prPart(); prEll(c, Math.max(1.2, 2.6 * sl), 2.6, R.iron, 0.5);
  prDot(P(-0.5, -0.8), R.iron.h);
}
// the hook-pole from his hand, its hook at the far end
function sqPole(G, R) {
  prPart(); prCap(G.butt, G.at(SQ_POLE), 1.3, 1.2, R.wood);
  const a = G.at(SQ_POLE), b = G.at(SQ_POLE + 2.6);
  prPart(); prCap(a, b, 1.1, 0.8, R.iron);
}
// the rope from the hook to the wheel's pin, sagging as much as it's slack
function sqRope(G, col) {
  const a = G.at(SQ_POLE + 2), b = G.hub, L = Math.hypot(b.x - a.x, b.y - a.y), sag = clamp(30 - L * 0.2, 0, 10);
  const n = Math.max(4, Math.round(L / 2));
  let prev = a;
  for (let i = 1; i <= n; i++) {
    const k = i / n, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * sag };
    prLine(prev, q, col, true); prev = q;
  }
}

// ---------------------------------------------------------------- his poses
// t(near hand x, y, pole angle, other channels)
const SQ_BASE = Object.assign({}, CAST_BASE, { fl: 1, pa: 52, wm: 0, wx: 24, wy: -12, wr: 0, coin: 0, rope: 0, lf: 0, go: 0, gait: 0, run: 0, glow: 0, wf: 0 });
const sqT = (hx, hy, turn, o = {}) => Object.assign({}, SQ_BASE, { rHx: hx, rHy: hy, pa: turn }, o);
const SQ_POSES = (function () {
  const P = {};
  // standing by: the wheel on the floor before him, his hands on the pole, the sack tipped a little to one side
  P.idle = sqT(12, -30, 52, { ff: 7, fb: -6, lean: 2, tip: 4 });
  P.home = sqT(12, -30, 52, { ff: 7, fb: -6, lean: 2, tip: 4 });
  // walking: pushing the wheel ahead of him (it rolls by itself as he goes), or pulling it home
  P.walk1 = sqT(13, -30, 50, { adv: 0.45, go: 1, run: 1, lean: 3, tip: 6 });
  P.walk2 = sqT(13, -30, 50, { adv: 0.86, go: 1, run: 1, lean: 3, tip: 6 });
  P.back1 = sqT(11, -31, 54, { adv: 0.45, go: 1, run: 1, lean: 0, tip: 2 });

  // ---- Yo-Yo Roll (he stands 120 px off: wx 108 is the wheel on them, 132 behind them)
  P.rSet = sqT(12, -30, 52, { adv: 1, ff: 8, fb: -6, lean: 2, tip: 4 });
  // unhooking: the pole lifted off the pin, the wheel left standing free, the rope tied on
  // (v0.89.1, plan 43) his whole body is in it now: a hop back off the pin, down over his back leg with the wheel drawn
  // behind him, the bowl off the front foot with the back one flying, hauled up short as the rope runs out; he stands on
  // his toes to watch it over, sits back against it, and the yank throws him off his own feet
  P.rUnhook = sqT(6, -35, 16, { adv: 1, ff: 6, ffy: 4, fb: -9, drop: 1, lean: -4, tip: -10, wm: 1, wx: 24, rope: 1 });
  // down low, the wheel pulled back to his feet with his far hand on its rim
  P.rCrouch = sqT(-2, -22, -46, { adv: 1, ff: 10, fb: -13, drop: 11, lean: -5, tip: 12, wm: 1, wx: 0, wr: -50, rope: 1, lf: 1, lHx: 5, lHy: -15 });
  // the bowl: a long lunge, his far hand flung through, the wheel away
  P.rBowl = sqT(19, -20, 2, { adv: 1, ff: 19, fb: -10, drop: 11, lean: 11, tip: 18, wm: 1, wx: 44, rope: 1, lf: 1, lHx: 27, lHy: -12 });
  P.rBowlF = sqT(17, -30, -22, { adv: 1, ff: 16, fb: -2, fby: 9, drop: 2, lean: 8, tip: 2, wm: 1, wx: 73, rope: 1, lf: 1, lHx: 24, lHy: -30 });
  // it hits: the rope runs out, his pole held up and out
  P.rHit = sqT(19, -29, -10, { adv: 1, ff: 17, fb: -8, fby: 2, drop: 5, lean: 10, tip: 14, wm: 1, wx: 108, rope: 1, lf: 1, lHx: 15, lHy: -22 });
  P.rHitF = sqT(13, -31, -28, { adv: 1, ff: 13, fb: -11, drop: 6, lean: 1, tip: -4, wm: 1, wx: 116, wy: -24, rope: 1, lf: 1, lHx: 10, lHy: -23 });
  // it bounces up over them and lands behind
  P.rOver = sqT(13, -37, -42, { adv: 1, ff: 10, fb: -8, fby: 2, drop: -1, lean: -1, tip: -12, wm: 1, wx: 126, wy: -46, rope: 1, lf: 1, lHx: 9, lHy: -29 });
  P.rBehind = sqT(14, -30, -22, { adv: 1, ff: 14, fb: -11, drop: 6, lean: 5, tip: 10, wm: 1, wx: 140, wy: -12, rope: 1, lf: 1, lHx: 11, lHy: -24 });
  // the yank: braced back, then the pole hauled over his shoulder, the wheel rolling back into them
  P.rYankA = sqT(19, -23, -4, { adv: 1, ff: 17, fb: -8, drop: 11, lean: 8, tip: 16, wm: 1, wx: 142, rope: 1, lf: 1, lHx: 16, lHy: -18 });
  P.rYank = sqT(-5, -41, -134, { adv: 1, ff: 13, ffy: 5, fb: -13, drop: 5, lean: -10, tip: -18, wm: 1, wx: 128, rope: 1, lf: 1, lHx: -1, lHy: -35 });
  P.rYankF = sqT(-8, -38, -146, { adv: 1, ff: 8, ffy: 8, fb: -15, drop: 9, lean: -12, tip: -22, wm: 1, wx: 104, wy: -26, rope: 1, lf: 1, lHx: -4, lHy: -32 });
  P.rYankR = sqT(6, -38, -50, { adv: 1, ff: 12, fb: -9, drop: 3, lean: -1, tip: -6, wm: 1, wx: 66, wy: -36, rope: 1, lf: 1, lHx: 10, lHy: -30 });          // (his foot down again, a hand out for it)
  // it comes home over them and into his hand
  P.rCatch = sqT(13, -32, 30, { adv: 1, ff: 11, fb: -8, drop: 2, lean: 2, tip: 4, wm: 1, wx: 34, wy: -14, rope: 1 });
  P.rCatchF = sqT(7, -31, 44, { adv: 1, ff: 7, ffy: 2, fb: -13, drop: 7, lean: -5, tip: -10, wm: 1, wx: 26, wy: -12, rope: 1 });          // (it lands on him: he gives a step)
  P.rHook = sqT(12, -30, 52, { adv: 1, ff: 8, fb: -6, lean: 2, tip: 6 });

  // ---- Wheel Ride (he stands 30 px off at adv 1; the wheel on them at wx 22)
  P.rdCrouch = sqT(10, -24, 60, { ff: 6, fb: -6, drop: 6, lean: 2, tip: 8 });
  // up onto it: the pole held level like a tightrope walker's, the wheel set free under him
  P.rdHop = sqT(4, -38, -6, { air: 28, ff: 3, fb: -3, ffy: 4, fby: 6, tip: -6, wm: 1, wx: 2, lf: 1, lHx: -6, lHy: -37 });
  P.rdOn = sqT(6, -36, -4, { air: 24, ff: 3, fb: -3, wm: 1, wx: 1, lf: 1, lHx: -5, lHy: -35 });
  // riding: his feet running on top, the pole tilting as he keeps his balance
  P.rdRide1 = sqT(8, -34, 14, { adv: 0.34, air: 24, ff: 5, fb: -1, lean: 3, tip: 8, wm: 1, wx: 1, lf: 1, lHx: -4, lHy: -37 });
  P.rdRide2 = sqT(5, -37, -22, { adv: 0.74, air: 24, ff: 1, fb: -5, lean: -2, tip: -8, wm: 1, wx: 1, lf: 1, lHx: -6, lHy: -31 });
  // he springs off; the wheel rolls on into them under him
  P.rdLeap = sqT(4, -50, -70, { adv: 0.92, air: 32, ff: 4, fb: -2, ffy: 8, fby: 10, tip: -10, wm: 1, wx: 14, lf: 1, lHx: -2, lHy: -46 });
  P.rdRam = sqT(4, -52, -80, { adv: 1, air: 36, ff: 5, fb: -3, ffy: 9, fby: 11, tip: -12, wm: 1, wx: 22, lf: 1, lHx: -2, lHy: -48 });
  P.rdTuck = sqT(2, -52, -90, { adv: 1.02, air: 38, ff: 6, fb: -4, ffy: 8, fby: 12, tip: -14, wm: 1, wx: 14, wy: -16, lf: 1, lHx: -4, lHy: -48 });
  // and comes down heel first; the wheel rolls back past him
  P.rdTop = sqT(-4, -52, -122, { adv: 1.02, air: 34, ff: 15, ffy: 2, fb: -4, fby: 12, lean: -2, tip: -14, wm: 1, wx: 2, lf: 1, lHx: -8, lHy: -46 });
  P.rdDrop = sqT(14, -30, 36, { adv: 1.05, air: 8, ff: 19, fb: -6, fby: 4, drop: 2, lean: 7, tip: 14, wm: 1, wx: -20, lf: 1, lHx: 4, lHy: -42 });
  P.rdDropF = sqT(13, -26, 46, { adv: 1.05, ff: 15, fb: -8, drop: 8, lean: 6, tip: 16, wm: 1, wx: -24, lf: 1, lHx: 2, lHy: -30 });
  // he reaches back with the hook for the wheel, and swings it round in front of him
  P.rdGrab = sqT(-12, -20, 172, { adv: 1.05, ff: 10, fb: -9, drop: 5, lean: -3, tip: -6, wm: 0.5, wx: -26 });
  P.rdHook = sqT(12, -30, 52, { adv: 1, ff: 8, fb: -6, lean: 2, tip: 6 });

  // ---- Millstone Fling (40 px off; the wheel on them at 34): hands up, the wheel whirled on the pole round them
  P.fSet = sqT(12, -30, 52, { adv: 1, ff: 9, fb: -7, lean: 2, tip: 4 });
  P.fLift = sqT(5, -52, -60, { adv: 1, ff: 11, fb: -10, drop: 5, lean: -3, tip: -10 });
  P.fL1 = sqT(6, -54, 30, { adv: 1, ff: 8, ffy: 3, fb: -9, drop: 2, lean: -4, tip: -2 });          // (his hips go against the wheel as it goes round: back when it is before him)
  P.fL2 = sqT(3, -53, 120, { adv: 1, ff: 11, fb: -8, drop: 6, lean: -1, tip: 4 });
  P.fL3 = sqT(1, -55, -150, { adv: 1, ff: 12, fb: -6, fby: 3, drop: 3, lean: 4, tip: -4 });
  P.fL4 = sqT(4, -57, -60, { adv: 1, ff: 10, fb: -9, drop: -1, lean: 0, tip: -14 });
  // over the top he hangs it a beat, leaning back, then brings it down
  P.fTop = sqT(1, -58, -82, { adv: 1, ff: 10, fb: -9, drop: 0, lean: -3, tip: -14 });
  P.fHang = sqT(-4, -57, -110, { adv: 1, ff: 11, ffy: 9, fb: -10, drop: 3, lean: -8, tip: -22 });
  P.fSlam = sqT(18, -26, 45, { adv: 1, ff: 15, fb: -9, drop: 7, lean: 8, tip: 16 });
  P.fSlamB = sqT(16, -33, 30, { adv: 1, ff: 15, fb: -6, fby: 5, drop: 2, lean: 7, tip: 4 });          // (it kicks back off the floor and lifts him)
  P.fSlamF = sqT(18, -24, 47, { adv: 1, ff: 15, fb: -9, drop: 8, lean: 8, tip: 18 });
  P.fHaul = sqT(13, -30, 52, { adv: 1, ff: 9, fb: -7, drop: 3, lean: 3, tip: 6 });

  // ---- Grindstone (44 px off; the wheel stood on its edge against them at wx 30, spun like a coin)
  P.gSet = sqT(12, -30, 30, { adv: 1, ff: 9, fb: -7, lean: 3, tip: 6, wm: 1, wx: 30 });
  P.gFlick = sqT(14, -24, 8, { adv: 1, ff: 13, fb: -6, fby: 2, drop: 5, lean: 7, tip: 16, wm: 1, wx: 30, coin: 1 });
  // the whips: the pole flicked down on its rim, high then low
  P.gWindA = sqT(3, -42, -62, { adv: 1, ff: 8, ffy: 3, fb: -10, drop: 0, lean: -4, tip: -14, wm: 1, wx: 30, coin: 1 });          // (the high one from up on his back foot, the low one up out of a crouch)
  P.gWhipA = sqT(15, -26, 14, { adv: 1, ff: 14, fb: -8, drop: 6, lean: 8, tip: 16, wm: 1, wx: 30, coin: 1 });
  P.gWhipAF = sqT(13, -23, 26, { adv: 1, ff: 14, fb: -7, fby: 2, drop: 8, lean: 8, tip: 20, wm: 1, wx: 30, coin: 1 });
  P.gWindB = sqT(1, -18, 70, { adv: 1, ff: 11, fb: -11, drop: 10, lean: 2, tip: 14, wm: 1, wx: 30, coin: 1 });
  P.gWhipB = sqT(16, -32, -18, { adv: 1, ff: 13, fb: -7, drop: 1, lean: 4, tip: -2, wm: 1, wx: 30, coin: 1 });
  P.gWhipBF = sqT(14, -36, -34, { adv: 1, ff: 13, fb: -6, fby: 3, drop: -1, lean: 1, tip: -10, wm: 1, wx: 30, coin: 1 });
  // the kick: he steadies it face-on, draws his foot back, and boots it into them
  P.gStop = sqT(12, -33, -24, { adv: 1, ff: 10, fb: -8, drop: 5, lean: 3, tip: 10, wm: 1, wx: 28 });
  P.gKickA = sqT(3, -37, -72, { adv: 1, ff: -6, ffy: 9, fb: -5, drop: 3, lean: -7, tip: -14, wm: 1, wx: 28 });
  P.gKick = sqT(10, -36, -40, { adv: 1, ff: 22, ffy: 10, fb: -6, drop: 1, lean: -2, tip: 4, wm: 1, wx: 40, wr: 40 });
  P.gKickF = sqT(9, -35, -36, { adv: 1, ff: 19, ffy: 3, fb: -5, fby: 2, drop: 2, lean: 3, tip: 10, wm: 1, wx: 30, wy: -16, wr: 40 });
  P.gFetch = sqT(16, -24, 20, { adv: 1, ff: 10, fb: -7, drop: 4, lean: 5, tip: 12, wm: 1, wx: 32 });

  // ---- Re-hoop (at home): the wheel stood up, a hoop off his belt, the pole's butt brought down on it twice
  P.bStand = sqT(10, -32, 40, { ff: 7, fb: -6, lean: 2, tip: 6, wm: 1, wx: 24, coin: 0 });
  P.bHoop = sqT(10, -32, 40, { ff: 7, fb: -6, drop: 2, lean: 4, tip: 12, wm: 1, wx: 24, lf: 1, lHx: 18, lHy: -20 });
  P.bLift = sqT(3, -53, 120, { ff: 8, ffy: 3, fb: -7, drop: -1, lean: -5, tip: -12, wm: 1, wx: 24, lf: 1, lHx: -1, lHy: -50 });
  P.bHit = sqT(12, -27, 112, { ff: 10, fb: -5, fby: 3, drop: 8, lean: 6, tip: 16, wm: 1, wx: 24, lf: 1, lHx: 9, lHy: -33 });
  P.bHit2 = sqT(13, -25, 108, { ff: 10, fb: -5, fby: 4, drop: 10, lean: 7, tip: 20, wm: 1, wx: 24, lf: 1, lHx: 10, lHy: -31 });
  P.bHitB = sqT(8, -38, 116, { ff: 9, fb: -6, drop: 2, lean: 1, tip: 0, wm: 1, wx: 24, lf: 1, lHx: 4, lHy: -42 });          // (the pole bounces off the hoop)
  // he looks it over, head tipped right down to it
  P.bLook = sqT(10, -28, 60, { ff: 8, fb: -7, drop: 8, lean: 7, tip: 30, wm: 1, wx: 24 });
  P.bLook2 = sqT(11, -30, 56, { ff: 7, fb: -6, drop: 3, lean: 3, tip: 10, wm: 1, wx: 24 });          // (that will do)

  // down: on one knee, leaning on the wheel
  P.down = sqT(10, -26, 60, { ff: 7, fb: -5, drop: 10, lean: 4, tip: 20, fby: 0 });
  return P;
})();

// ---------------------------------------------------------------- the art
ART.sackhead = {
  rest: 'idle', facing: 'left', poses: SQ_POSES, mass: 1.3, stride: 20, stepSfx: 'sqStep',
  hitY: 32, hitX: 5, front: 4, tall: 62, face: { x: -3, y: -52 },
  shoulder: p => { const G = sqRig(p); return { x: G.hub.x, y: G.hub.y }; },
  // struck: knocked back, the sack's head snapping round further than a head should
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 18, drop: p.drop + 1, rHx: p.rHx - 2, pa: p.pa + 10 }),
  // Standing by: he rolls the wheel a little to and fro under the pole, like stroking a dog. Now and then the sack
  // turns all the way down to look at it, and once in a while he spins it with a flick of his foot and watches it.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id), T = (t + id * 2.7) % 9.8;
    p.wr += 14 * Math.sin(t * 1.3 + id);
    p.pa += 3 * Math.sin(t * 1.3 + id); p.rHx += 1.2 * Math.sin(t * 1.3 + id);
    if (T > 2.4 && T < 4.6) { const k = castBump(T, 2.4, 4.6, 0.5, 0.6); p.tip += 18 * k; p.lean += 2 * k; }
    else if (T > 6.5 && T < 8.4) {
      const k = castBump(T, 6.5, 8.4, 0.2, 0.6);
      p.ff -= 6 * castBump(T, 6.5, 7.0, 0.12, 0.2); p.ffy += 3 * castBump(T, 6.5, 7.0, 0.12, 0.2);
      p.wr += 360 * easeOut(clamp((T - 6.75) / 1.4, 0, 1)); p.tip += 10 * k;
    }
    if (c && c.aimed) { p.tip -= 8; p.drop += 1; }
  },
  // the hoops that are whole, and the coin's spin (from the clock, so its face comes round on each landing)
  state(v, p, t, a) {
    p.pl = v.u.platesMax ? v.u.plates : 2;
    if (p.coin > 0.01) {
      const L0 = a && a.move === MOVES.sqGrind && a.blows && a.blows[0] ? a.blows[0].L : 0;
      p.cs = (t - L0) * 782.6;          // (half a turn every 0.23 s: the blows are 0.46 apart)
    } else p.cs = 0;
  },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#b8a070', '#5c6072', '#262630'] }); },
  draw(p, st, o = {}) {
    const ch = castRamps(SQ), R = SQ.R, G = sqRig(p);
    const far = Math.max(90, G.hub.x + SQ_R + 8), up = Math.min(-140, G.hub.y - SQ_R - 8, G.headY - 8);
    prBegin(Math.min(-90, G.hub.x - SQ_R - 8), up, far, 16);
    const slant = p.coin > 0.01 ? lerp(1, Math.abs(Math.cos((p.cs || 0) * D2R)), clamp(p.coin, 0, 1)) : 1;
    const hoops = p.pl == null ? 2 : p.pl;
    // (plan 30) the wheel behind him (he sits against it as he falls): drawn first
    const wBack = G.hub.x < -4;
    if (wBack) sqWheel(G.hub, G.rot, slant, R, hoops, clamp(p.wf || 0, 0, 1));
    // behind him: the far arm (on the pole, or out for balance)
    castArm(G.sL, G.elL, G.handL, R.shirtF, R.leather, 1.9);
    // his legs, his body, the sack
    for (const L of [G.back, G.front]) castLeg(L, R.shirt, R.boot, { r: 1.9 });
    castTorso(SQ, G, SQ.torso, ch);
    castHead(SQ, G, SQ.head, ch, p.tip);
    // the sack's tie at his neck: a twist of rope, its ends hanging
    const nk = { x: G.headX + 8 + G.lean * 0.2, y: G.headY + 16 };
    prPart(); prEll(nk, 3.2, 1.1, R.sack, 0.4);
    prLine({ x: nk.x - 2, y: nk.y + 1 }, { x: nk.x - 4, y: nk.y + 5 }, R.sack.d, true);
    // the wheel, the pole, the rope, his near arm over them
    if (!wBack) sqWheel(G.hub, G.rot, slant, R, hoops, clamp(p.wf || 0, 0, 1));
    sqPole(G, R);
    if (p.rope > 0.5) sqRope(G, R.sack.l);
    castArm(G.sR, G.elR, G.hand, R.shirt, R.leather, 2);
    sprKeep(st, true, o.tint, '#ffe0b0');
  },
};
smoothArt(ART.sackhead, { hold: { lean: 0.5, drop: 0.4, tip: 2 } });

// ---------------------------------------------------------------- effects
const sqPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// A groove the wheel leaves in the floor: a dark line from x0 to x1, chips thrown up along it, fading
FX_KINDS.sqGroove = (q, e, u) => {
  const n = Math.abs(e.x1 - e.x0), d = Math.sign(e.x1 - e.x0) || 1, grow = clamp(u * 3, 0, 1), fade = 1 - clamp((u - 0.5) * 2, 0, 1);
  for (let i = 0; i < n * grow; i++) {
    if (hash2(i, 1, e.seed) > fade) continue;
    sqPx(q, e.x0 + d * i, e.y, i % 5 ? '#26262e' : '#1c1c20');
    if (hash2(i, 2, e.seed) < 0.18 * fade) sqPx(q, e.x0 + d * i, e.y - 1, SQ_GRIT[2]);
  }
};
// Cracks in the floor from where the stone struck: a few jagged lines out each side, lit rust at the heart
FX_KINDS.sqCrack = (q, e, u) => {
  const grow = clamp(u * 4, 0, 1), fade = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
  for (let j = 0; j < 6; j++) {
    const sd = j % 2 ? 1 : -1, len = (14 + hash2(j, 3, e.seed) * 24) * grow;
    let x = e.x, y = e.y;
    for (let i = 0; i < len; i++) {
      x += sd; if (hash2(i, j, e.seed) < 0.3) y += hash2(i, j + 9, e.seed) < 0.5 ? -1 : 1;
      y = clamp(y, e.y - 3, e.y + 3);
      if (hash2(i, j + 20, e.seed) > fade) continue;
      sqPx(q, x, y, i < 4 && u < 0.3 ? SQ_TONE[2] : '#141416');
    }
  }
};
// Grit flung up: a puff of stone dust (its grains fall back)
FX_KINDS.sqGrit = (q, e, u) => {
  for (let i = 0; i < (e.n || 14); i++) {
    const a = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.5) * 2.2 + (e.dir || 0) * 0.5, sp = 20 + hash2(i, 2, e.seed) * 50;
    const x = e.x + Math.cos(a) * sp * u, y = e.y + Math.sin(a) * sp * u + 60 * u * u;
    if (hash2(i, 3, e.seed) < u) continue;
    sqPx(q, x, y, SQ_GRIT[Math.min(3, Math.floor(u * 3 + hash2(i, 4, e.seed)))]);
  }
};

// where a point of a pose is on the stage, him standing at x (facing the party: mirrored)
function sqStageAt(av, pose, f, x, y) {
  const G = sqRig(Object.assign({}, SQ_POSES[pose])), pt = f(G);
  return { x: x - pt.x, y: (y == null ? av.y : y) + pt.y };
}

// ---------------------------------------------------------------- set off as his moves play (view.js asks each enemy's art)
ART.sackhead.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), strike = V.strikeAt(a), at = a.move.ranged ? { x: a.actor.x, y: a.actor.y } : strike, id = a.id;
  const hubAt = (pose, X) => sqStageAt(av, pose, G => G.hub, X == null ? at.x : X, at.y);
  const thud = (x, T, n, amp) => { for (const dd of [-1, 1]) Fx.dust({ x: x + dd * 10, y: at.y, dir: dd, n, t0: T }); if (amp) V.shake = { t0: T, amp }; };
  const grit = (c, T, n, seed) => Fx.kind('sqGrit', { x: c.x, y: c.y, n, dir, t0: T, life: 0.6, seed });
  const sparks = (c, T, n) => Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.6, n, speed: 80, t0: T, tones: SQ_TONE });
  a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), L = b.L;
    if (!tv) return;
    // ---- Yo-Yo Roll: the groove out, the hit, the bounce; the yank, the groove back, the hit from behind
    if (id === 'sqRoll' && b.def.roll === 1) {
      if (due('rb', L - 0.36)) { const c = hubAt('rBowl'); Fx.kind('sqGroove', { x0: c.x, x1: tv.x + dir * 8, y: at.y, t0: L - 0.36, life: 1.6, seed: 5 }); grit({ x: c.x, y: at.y }, L - 0.36, 8, 3); Sfx.play('sqRoll', L - 0.36 - t); }
      if (due('rh', L)) { const c = { x: tv.x + dir * 4, y: tv.y - 16 }; sparks(c, L, 6); grit({ x: tv.x, y: tv.y }, L, 10, 7); Fx.ring({ x: c.x, y: c.y, r0: 4, r1: 20, ry: 0.9, t0: L, life: 0.22, tones: SQ_TONE.slice(0, 3) }); V.shake = { t0: L, amp: 3 }; Sfx.play('sqStone', L - t); }
      if (due('rland', L + 0.3)) { const c = hubAt('rBehind'); thud(c.x, L + 0.3, 4, 0); Sfx.play('thud', L + 0.3 - t); }
    }
    if (id === 'sqRoll' && b.def.roll === 2) {
      if (due('ry', L - 0.18)) { Fx.kind('sqGroove', { x0: tv.x - dir * 20, x1: tv.x + dir * 4, y: at.y + 1, t0: L - 0.18, life: 1.2, seed: 9 }); Sfx.play('sqRoll', L - 0.18 - t); }
      if (due('rh2', L)) { const c = { x: tv.x - dir * 6, y: tv.y - 16 }; sparks(c, L, 6); grit({ x: tv.x, y: tv.y }, L, 8, 11); V.shake = { t0: L, amp: 3 }; Sfx.play('sqStone', L - t); }
      if (due('rc', L + 0.46)) Sfx.play('sqClank', L + 0.46 - t);
    }
    // ---- Wheel Ride: dust off the hop, the wheel's rumble, the ram, the heel
    if (id === 'sqRide' && b.def.ride === 1) {
      if (due('dh', a.t0 + 0.5)) { thud(av.x, a.t0 + 0.5, 4, 0); Sfx.play('sqHop', a.t0 + 0.5 - t); }
      if (due('dr', L - 0.68)) { Fx.kind('sqGroove', { x0: av.x, x1: tv.x + dir * 10, y: at.y, t0: L - 0.68, life: 1.6, seed: 13 }); Sfx.play('sqRoll', L - 0.68 - t); }
      if (due('dk', L)) { const c = { x: tv.x + dir * 4, y: tv.y - 14 }; sparks(c, L, 5); grit({ x: tv.x, y: tv.y }, L, 8, 17); V.shake = { t0: L, amp: 3 }; Sfx.play('sqStone', L - t); }
    }
    if (id === 'sqRide' && b.def.ride === 2 && due('dd', L)) { thud(tv.x, L, 6, 4); Fx.ring({ x: tv.x, y: tv.y + 1, r0: 4, r1: 30, ry: 0.3, t0: L, life: 0.3, tones: SQ_GRIT.slice(0, 3) }); }
    // ---- Millstone Fling: a whoosh each loop (closer and closer), the crash and the cracks
    if (id === 'sqFling') {
      for (const [k, T] of [['w1', -1.42], ['w2', -0.86], ['w3', -0.5]]) if (due(k, L + T)) Sfx.play('sqWhoosh', L + T - t);
      if (due('fs', L)) {
        const c = hubAt('fSlam');
        Fx.kind('sqCrack', { x: c.x, y: at.y, t0: L, life: 1.4, seed: 21 }); grit({ x: c.x, y: at.y }, L, 18, 23);
        Fx.ring({ x: c.x, y: at.y + 1, r0: 6, r1: 56, ry: 0.28, t0: L, life: 0.45, tones: ['#ffffff', SQ_GRIT[1], SQ_GRIT[3]] });
        thud(c.x, L, 10, 7); Sfx.play('thud', L - t);
      }
    }
    // ---- Grindstone: sparks where the coin's face bites, then the kick and the grit in their eyes
    if (id === 'sqGrind' && b.def.grind < 5 && due('g' + i, L)) { const c = { x: tv.x + dir * 5, y: tv.y - 12 }; sparks(c, L, 7); grit({ x: tv.x + dir * 4, y: tv.y }, L, 4, 30 + i); }
    if (id === 'sqGrind' && b.def.grind === 1 && due('gs', L - 0.4)) Sfx.play('sqSpin', L - 0.4 - t);
    if (id === 'sqGrind' && b.def.grind === 5 && due('gk', L)) {
      const c = { x: tv.x, y: tv.y - 22 };
      Fx.kind('sqGrit', { x: c.x, y: c.y, n: 26, dir: -dir, t0: L, life: 0.8, seed: 41 }); sparks(c, L, 5); V.shake = { t0: L, amp: 3 }; Sfx.play('sqStone', L - t);
    }
  });
  // Re-hoop: two clangs on the rim, sparks off each
  if (id === 'sqBrace') for (const [k, T] of [['b1', 1.02], ['b2', 1.42]]) if (due(k, a.t0 + T)) {
    const c = sqStageAt(av, 'bHit', G => ({ x: G.hub.x, y: G.hub.y - SQ_R }), a.actor.x, a.actor.y);
    sparks(c, a.t0 + T, 8); Sfx.play('sqClang', a.t0 + T - t);
  }
  if (id === 'sqBrace' && due('bq', a.t0 + 0.62)) Sfx.play('sqClank', a.t0 + 0.62 - t);
};

// ---------------------------------------------------------------- his sounds: stone and iron
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sqStep(S, t) { S.burst(t, { dur: 0.06, f: 600, f1: 250, type: 'lowpass', gain: 0.06, air: 0.1 }); S.thump(t, { f0: 110, f1: 70, dur: 0.05, gain: 0.04 }); },
  // the wheel rolling: a low grinding rumble with grit in it
  sqRoll(S, t) {
    S.noise(t, 0.5, { filter: 'lowpass', f0: 260, f1: 160, q: 1, gain: 0.12 });
    S.tone(t, 0.45, { type: 'triangle', f0: 52, f1: 48, gain: 0.07, attack: 0.05 });
    S.debris(t + 0.05, 5, 0.4, 1600, 3200, 0.02);
  },
  // stone striking a body: a dull crack and a thump
  sqStone(S, t) { S.burst(t, { dur: 0.05, f: 1400, f1: 400, type: 'lowpass', gain: 0.2 }); S.thump(t, { f0: 120, f1: 55, dur: 0.18, gain: 0.26 }); S.debris(t + 0.02, 4, 0.2, 1200, 2800, 0.03); },
  sqBowl(S, t) { S.swish(t, { dur: 0.3, f0: 300, fp: 900, f1: 600, q: 1, gain: 0.1, peak: 0.6, pan: 0.4 }); },
  // the yank: the rope snapping taut, a creak
  sqYank(S, t) { S.burst(t, { dur: 0.04, f: 2400, f1: 900, q: 4, gain: 0.12 }); S.tone(t + 0.02, 0.18, { type: 'sawtooth', f0: 160, f1: 110, gain: 0.03, attack: 0.01 }); },
  sqHop(S, t) { S.thump(t, { f0: 140, f1: 80, dur: 0.08, gain: 0.08 }); },
  sqRam(S, t) { S.swish(t, { dur: 0.2, f0: 300, fp: 800, f1: 500, q: 1, gain: 0.06, peak: 0.6 }); },
  sqHeel(S, t) { S.swish(t, { dur: 0.16, f0: 400, fp: 1100, f1: 700, q: 1, gain: 0.08, peak: 0.6 }); S.thump(t + 0.16, { f0: 130, f1: 60, dur: 0.12, gain: 0.18 }); },
  // the wheel whirled past his head: a heavy whoosh
  sqWhoosh(S, t) { S.swish(t, { dur: 0.36, f0: 160, fp: 520, f1: 300, q: 0.9, gain: 0.13, peak: 0.6, pan: 0.5 }); },
  sqSlam(S, t) {
    S.burst(t + 0.0, { dur: 0.32, f: 1200, f1: 160, type: 'lowpass', gain: 0.24 });
    S.thump(t, { f0: 90, f1: 38, dur: 0.34, gain: 0.34 }); S.debris(t + 0.04, 7, 0.4, 900, 2600, 0.04);
  },
  // the coin spinning up, and each bite of its face: a grinding scrape
  sqSpin(S, t) { S.tone(t, 1.6, { type: 'triangle', f0: 70, f1: 130, gain: 0.04, attack: 0.2 }); },
  sqGrind(S, t) { S.noise(t, 0.14, { filter: 'bandpass', f0: 2200, f1: 1400, q: 2, gain: 0.1 }); S.burst(t, { dur: 0.03, f: 3400, q: 3, gain: 0.06 }); },
  sqKick(S, t) { S.swish(t, { dur: 0.2, f0: 300, fp: 900, f1: 600, q: 1, gain: 0.08, peak: 0.6 }); },
  // iron on iron: a hoop knocked home
  sqClang(S, t) { S.ring(t, { f: 620, dur: 0.6, gain: 0.08, parts: [1, 2.76, 5.4, 8.9], bend: 0.995, vary: 0.01, air: 0.6 }); S.burst(t, { dur: 0.02, f: 5000, type: 'highpass', gain: 0.12 }); },
  sqClank(S, t) { S.ring(t, { f: 900, dur: 0.25, gain: 0.04, parts: [1, 2.3, 4.1] }); },
});

// his numbers: rust on burlap, a little crooked
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.sackhead = { slant: 0.08, line: '#1a0a04', drop: '#3a1a0c', fill: ['#ffffff', '#ffe0c0', '#f0a060', '#b04a22', '#4a1c0c'] };

// ---------------------------------------------------------------- (plan 30) how he comes on, and how he falls
// He comes on chasing his wheel: it bowls in on its own from off the right, slowing, and rocks to a stop; he hurries in
// after it, pole out, and hooks its pin just as it settles, like catching a dog by the collar. He falls sitting down:
// knocked back, the wheel swept round behind him on the pole, he sits down hard against it, head lolling; then the
// wheel rolls away on its own, he tips over backwards with his feet in the air, and the wheel wobbles, falls over flat
// and rattles still, without him.
Object.assign(SQ_POSES, {
  lfChase: sqT(15, -34, 6, { go: 1, run: 1, lean: 5, tip: 8, wm: 1, wy: -12, lf: 0 }),
  lfReach: sqT(10, -26, 36, { ff: 11, fb: -8, drop: 4, lean: 6, tip: 12, wm: 1, wy: -12 }),
  lfHooked: sqT(12, -30, 50, { ff: 8, fb: -6, drop: 1, lean: 3, tip: 2 }),
  lfStag: sqT(4, -34, 96, { ff: 3, fb: -10, drop: 3, lean: -4, tip: -18 }),
  lfSwing: sqT(-2, -30, 160, { ff: 6, fb: -9, drop: 8, lean: -3, tip: -8, wm: 0.4, wx: -14, wy: -12 }),
  lfSit: sqT(8, -27, -66, { ff: 15, fb: 11, drop: 20, lean: -2, tip: 10, wm: 1, wx: -13, wy: -12, lf: 1, lHx: 10, lHy: -24 }),
  lfLoll: sqT(8, -26, -60, { ff: 16, fb: 12, drop: 20, lean: -2, tip: 26, wm: 1, wx: -13, wy: -12, lf: 1, lHx: 10, lHy: -23 }),
  lfBack: sqT(0, -32, -120, { ff: 17, ffy: 7, fb: 13, fby: 5, drop: 21, lean: -8, tip: -14, wm: 1, wx: -64, wy: -12, lf: 1, lHx: -4, lHy: -26 }),
  lfOut: sqT(2, -28, -104, { ff: 17, ffy: 1, fb: 13, fby: 0, drop: 21, lean: -7, tip: -6, wm: 1, wx: -76, wy: -12, lf: 1, lHx: -2, lHy: -24 }),
});
// the wheel bowled in ahead of him: x from where it stops (pixels, + to the right), and his own
const sqArrW = (v, s) => { const k = LIFE.k(s, 0, 0.86); return LIFE.edge(v, 30) * (1 - k) * (1 - k) + (s > 0.86 ? 2.5 * Math.sin((s - 0.86) * 26) * Math.max(0, 1 - (s - 0.86) / 0.3) : 0); };
const sqArrB = (v, s) => { const E = LIFE.edge(v, 90); return s < 1.02 ? lerp(E, 7, LIFE.k(s, 0, 1.02)) : 7 * (1 - LIFE.eo(s, 1.02, 0.26)); };
ARRIVE.sackhead = {
  len: 1.7,
  keys: [[0, 'lfChase', 0], [0.98, 'lfChase', 0], [1.14, 'lfReach', 0.16], [1.32, 'lfHooked', 0.18], [1.7, 'idle', 0.34]],
  at(v, s, p) {
    const b = sqArrB(v, s), w = sqArrW(v, s);
    p.wx = 24 + b - w;                                         // the wheel where it rolled to, in his own space
    p.wr -= b / SQ_R / D2R;                                   // (it turns by its own travel, not his)
    p.go = clamp(p.go, 0, 1) * (s < 1.02 ? 1 : 1 - LIFE.k(s, 1.02, 0.2));
    return { dx: b };
  },
  cues: [[0.02, () => Sfx.play('sqRoll')], [0.86, (V, v, t) => { Sfx.play('sqStone'); Fx.dust({ x: v.u.x - 26, y: v.u.y, dir: 1, n: 4, t0: t }); }],
    [1.3, (V, v, t) => { Sfx.play('sqClank'); Fx.sparks({ x: v.u.x - 25, y: v.u.y - 13, dx: 1, dy: -0.6, n: 4, speed: 50, t0: t, tones: SQ_TONE.slice(0, 3) }); }]],
};
FALL.sackhead = {
  len: 1.8, lie: 0.6,
  keys: [[0, 'lfStag', 0], [0.2, 'lfStag', 0.2], [0.36, 'lfSwing', 0.16], [0.52, 'lfSit', 0.16, 'in'], [0.66, 'lfSit', 0], [0.86, 'lfLoll', 0.2], [0.94, 'lfLoll', 0], [1.14, 'lfBack', 0.2, 'in'], [1.36, 'lfOut', 0.22]],
  at(v, s, p) {
    // once he's off it, the wheel rolls away on its own, rocks, and falls over flat with a bounce and a rattle
    if (s > 0.94) { const k = LIFE.k(s, 0.94, 0.5); p.wx = -13 - 66 * (1 - (1 - k) * (1 - k)); }
    const r = LIFE.k(s, 1.44, 0.16);
    p.wr += 12 * Math.sin((s - 1.44) * 30) * r * (1 - LIFE.k(s, 1.5, 0.1));
    p.wf = s < 1.5 ? 0 : s < 1.62 ? LIFE.ei(s, 1.5, 0.12) : 1 - 0.12 * LIFE.bump(s, 1.62, 0.1) - 0.04 * LIFE.bump(s, 1.72, 0.06);
  },
  cues: [[0.52, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.u.x + 4, y: v.u.y, dir: -1, n: 5, t0: t }); }],
    [0.94, () => Sfx.play('sqRoll')], [1.14, (V, v, t) => Fx.dust({ x: v.u.x - 6, y: v.u.y, dir: 1, n: 3, t0: t })],
    [1.62, (V, v, t) => { Sfx.play('sqStone'); Fx.dust({ x: v.u.x + 80, y: v.u.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: v.u.x + 80, y: v.u.y, dir: -1, n: 5, t0: t }); LIFE.shake(V, t, 1.2, 0.15); }],
    [1.72, () => Sfx.play('sqClank')]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Sackhead's renewal
// Everything he does is the wheel, so everything it throws is round: rust sparks that fly off its rim the way it is
// turning, like a firework wheel; a wake of grit behind it as it rolls; a ribbon of its real path as he whirls it; the
// ring of its iron hoop stamped on what it hits, and left pressed in the floor. Its old effects stay under these.
{
  const X = A1FX, RU = ['#ffffff', '#ffd8a8', '#f08a4a', '#b04a22', '#4a1c0c'], SN = ['#1c1a18', '#56524a', '#86806e', '#e8e0d0'], DUST = ['#d0c6b4', '#a0967f', '#6a6252'];
  // the spark wheel: long rust streaks thrown off a rim, all turning one way, each bright at its head
  FX_KINDS.a1sqWheel = (q, e, u) => {
    const c = X.at(e);
    for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, e.seed), k = clamp((u - h(1) * (e.spread || 0.2)) / (1 - (e.spread || 0.2)) / (0.5 + 0.5 * h(5)), 0, 1); if (k <= 0 || k >= 1) continue;
      const a0 = i / e.n * TAU + h(2) * 0.5 + (e.turn || 0) * u, sp = e.r * (1 + 1.3 * h(3)), P = kk => { const d = sp * easeOut(kk), an = a0 + e.dir * (0.9 + d / e.r * 0.45); return [c.x + Math.cos(a0) * e.r * 0.8 + Math.cos(an) * d, c.y + Math.sin(a0) * e.r * 0.8 + Math.sin(an) * d + 14 * kk * kk]; };
      const p = P(k), b = P(Math.max(0, k - 0.16 * (1 - k) - 0.04)), m = [(p[0] + b[0]) / 2, (p[1] + b[1]) / 2];
      X.ln(q, b[0], b[1], m[0], m[1], k < 0.5 ? RU[2] : RU[3], 1); X.ln(q, m[0], m[1], p[0], p[1], k < 0.4 ? RU[1] : RU[2], 1, k < 0.5 && i % 2 ? 2 : 1); if (k < 0.6) X.px(q, p[0], p[1], RU[0]);
    }
  };
  // the hit: the hoop's ring stamped in light on him, its spokes through it, breaking up as chips fly
  FX_KINDS.a1sqStamp = (q, e, u, dt) => {
    const k = clamp((u - 0.3) / 0.7, 0, 1), R = e.r * (0.75 + 0.35 * easeOut(Math.min(1, u * 2)));
    if (u < 0.14) X.band(q, e.x, e.y, R * 0.8, R, 0, 360, 1, 1, [RU[1], RU[0], RU[0]], 0, e.seed);
    X.band(q, e.x, e.y, R, 5 * (1 - k * 0.5), 0, 360, 1, 1, u < 0.2 ? [RU[0], RU[0], RU[1]] : u < 0.5 ? [RU[0], RU[2], RU[3]] : [RU[2], RU[3], RU[4]], k, e.seed);
    for (let i = 0; i < 6; i++) { const an = i * 60 + 20 + e.dir * u * 70, c = Math.cos(an * D2R), s = Math.sin(an * D2R); X.shard(q, e.x + c * R * 0.35, e.y + s * R * 0.35, an, R * 0.55 * (1 - k), 3, [null, RU[3], RU[2], RU[1]], 1 - k); }
    X.debris(q, { x: e.x, y: e.y, n: e.big ? 10 : 6, sp: 100, up: 110, dir: e.dir, fy: e.fy, size: e.big ? 5 : 4, seed: e.seed + 3 }, dt, SN);
  };
  // the wake the wheel leaves: puffs of grit standing up along the way it rolled, the nearest the tallest
  FX_KINDS.a1sqWake = (q, e, u, dt) => {
    const n = Math.max(10, Math.round(Math.abs(e.x1 - e.x0) / 7)); for (let i = 0; i < n; i++) { const f = i / (n - 1), a = dt - f * e.run; if (a < 0) continue; const k = a / (e.life - e.run), h = hash2(i, 1, e.seed); if (k >= 1) continue;
      X.puff(q, lerp(e.x0, e.x1, f) - e.dir * a * 14, e.y - 2 - h * 5 - k * 8, (3 + 4 * h) * (0.6 + 0.8 * Math.min(1, a * 6)), k, DUST, e.seed + i); }
  };
  // the wheel brought down: broad slabs tipped up in a ring round it, sparks off the hoop between them, rubble, dust
  FX_KINDS.a1sqCrash = (q, e, u, dt) => {
    const rise = dt < 0.06 ? easeOut(dt / 0.06) : dt < 0.25 ? 1 : 1 - easeIn((dt - 0.25) / 0.3);
    X.bank(q, { x: e.x, y: e.y, n: 22, w: e.r * 2.4, r: 8, rise: 9, seed: e.seed + 8 }, u, DUST);
    if (rise > 0) for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + 0.2, cs = Math.cos(an), sn = Math.sin(an), h = hash2(i, 1, e.seed), L = e.r * (0.5 + 0.35 * h) * rise;
      X.shard(q, e.x + cs * e.r, e.y + sn * e.r * 0.3, -90 + cs * 48, L, 10, SN); if (dt < 0.2) X.shard(q, e.x + cs * e.r * 0.9, e.y + sn * e.r * 0.28, -90 + cs * 48, L * 0.5, 4, [null, RU[3], RU[2], RU[1]]); }
    X.debris(q, { x: e.x, y: e.y - 6, n: 16, sp: 120, up: 170, w: e.r, fy: e.y + 2, size: 6, seed: e.seed + 1, lie: 0.8 }, dt, SN);
  };
  // left in the floor: the round print of the wheel, its hoop still red for a moment, and cracks out of it
  FX_KINDS.a1sqPrint = (q, e, u, dt) => {
    X.cracks(q, e, u, dt, RU);
    const gone = clamp((u - 0.65) / 0.35, 0, 1), hot = dt < 0.25 ? [RU[0], RU[2], RU[3]] : dt < 0.7 ? [RU[2], RU[3], RU[4]] : ['#4a443c', '#26231f', '#141210'];
    X.band(q, e.x, e.y, e.ring, 4, 0, 360, 0.32, 1, hot, gone, e.seed);
  };
  FX_FLOOR.add('a1sqPrint');
  // the grind: one fan of sparks poured off the face where it bites, steady, curling over as they fall
  FX_KINDS.a1sqPour = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), a = dt - h(1) * e.pour, life = 0.16 + 0.16 * h(2); if (a < 0 || a > life) continue;
      const an = (e.ang + (h(3) - 0.5) * 46) * D2R, sp = 130 + 130 * h(4), P = s => [e.x + Math.cos(an) * sp * s * e.dir, e.y + Math.sin(an) * sp * s + 260 * s * s], k = a / life, p = P(a), b = P(Math.max(0, a - 0.035));
      X.ln(q, b[0], b[1], p[0], p[1], k < 0.35 ? RU[1] : k < 0.7 ? RU[2] : RU[3], 1, k < 0.3 ? 2 : 1); }
    if (u < 0.5) { X.shard(q, e.x, e.y, e.dir > 0 ? e.ang : 180 - e.ang, 14, 6, [null, RU[2], RU[1], RU[0]]); X.shard(q, e.x, e.y, 90, 7, 4, [null, RU[2], RU[0], RU[0]]); X.shard(q, e.x, e.y, -90, 7, 4, [null, RU[2], RU[0], RU[0]]); }
  };
  // grit in the eyes: a heavy burst of stone dust thrown over his head and shoulders, and carried on past him, so he shows
  // again at once (2026-12-12: it hid him for half a second)
  FX_KINDS.a1sqCloud = (q, e, u) => { for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, e.seed), go = easeOut(Math.min(1, u * 2)); X.puff(q, e.x + e.dir * e.r * ((h(1) - 0.3) * 0.9 * Math.min(1, u * 6) + 1.5 * easeOut(u)), e.y + (h(2) - 0.5) * e.r * 1.2 * go + u * u * 16, (4 + 5 * h(3)) * (1 - 0.35 * u), clamp((u - 0.1) / (0.35 + 0.5 * h(4)), 0, 1), DUST, e.seed + i); } };
  // his heel coming down: three straight streaks of it above him, closing on the point
  FX_KINDS.a1sqHeel = (q, e, u) => { for (let i = -1; i <= 1; i++) X.shard(q, e.x - e.dir * (16 + 8 * Math.abs(i)) + i * 5, e.y - 40 + Math.abs(i) * 8 + u * 18, e.dir > 0 ? 64 : 116, (40 - Math.abs(i) * 12) * (1 - u), i ? 4 : 7, [null, i ? DUST[1] : RU[2], i ? DUST[0] : RU[1], RU[0]], 1 - u * 0.5); };

  const ax0 = ART.sackhead.actFx;
  ART.sackhead.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [255, 150, 70], sd = 300 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.36, t0: T }); } };
    const hub = p => { const G1 = sqRig(p); return { x: dir * G1.hub.x, y: G1.hub.y }; };
    if (id === 'sqFling') X.trail(V, a, t, { pt: hub, len: 0.16, pre: 1.5, w: 15, T: [RU[1], '#b8ae9a', '#6a6252'], min: 40 });
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'sqRoll') {
        const side = i ? -1 : 1, x = c.fx - dir * 6 * side;
        if (!i) { put('r', L - 0.36, 'a1sqWake', { x0: st.x + dir * 20, x1: x, y: c.fy, run: 0.34, life: 1.0 }); put('rs', L - 0.4, 'a1sqWheel', { x: st.x + dir * 20, y: c.fy - 12, r: 10, n: 12, life: 0.35 }, 34); }
        else put('y', L - 0.18, 'a1sqWake', { x0: c.fx + dir * 30, x1: x, y: c.fy, run: 0.16, life: 0.8, dir: -dir });
        put('h' + i, L, 'a1sqStamp', { x, y: c.y + 2, r: 16, fy: c.fy + 2, dir: dir * side, life: 0.5 }, 50); put('w' + i, L, 'a1sqWheel', { x, y: c.y + 2, r: 15, n: 18, dir: dir * side, spread: 0.1, life: 0.5 });
      }
      if (id === 'sqRide') {
        if (!i) { put('r', L - 0.6, 'a1sqWake', { x0: a.actor.x, x1: c.fx - dir * 18, y: c.fy, run: 0.56, life: 1.3 }); for (let k = 0; k < 5; k++) if (due('43v' + k, L - 0.6 + k * 0.11)) Fx.kind('a1sqWheel', { x: av.x + dir * 4, y: av.u.y - 4, r: 8, n: 7, dir, t0: L - 0.6 + k * 0.11, life: 0.3, seed: sd + k }); }
        if (!i) { put('h', L, 'a1sqStamp', { x: c.x, y: c.y + 4, r: 16, fy: c.fy + 2, life: 0.5 }, 50); put('w', L, 'a1sqWheel', { x: c.x, y: c.y + 4, r: 15, n: 18, spread: 0.1, life: 0.5 }); }
        else { put('d', L - 0.08, 'a1sqHeel', { x: c.fx, y: c.fy - 14, life: 0.24 }); put('k', L, 'a1sqCrash', { x: c.fx, y: c.fy + 1, r: 15, life: 0.9 }, 54); put('p', L, 'a1sqPrint', { x: c.fx, y: c.fy + 1, r: 22, n: 5, ring: 12, hot: 0.6, life: 1.6 }); }
      }
      if (id === 'sqFling') {
        for (const [k, T] of [['a', -1.42], ['b', -0.86], ['c', -0.5]]) if (due('43l' + k, L + T)) X.glow(V, { follow: av, r: 50, col: G, a: 0.14, t0: L + T, life: 0.3 });
        const x = sqStageAt(av, 'fSlam', R => R.hub, st.x, st.y).x;
        put('k', L, 'a1sqCrash', { x, y: c.fy + 1, r: 27, life: 1.3 }, 96); put('w', L, 'a1sqWheel', { x, y: c.fy - 14, r: 22, n: 34, spread: 0.12, life: 0.7 }); put('p', L, 'a1sqPrint', { x, y: c.fy + 1, r: 52, n: 8, ring: 24, hot: 1, life: 2.4 });
      }
      if (id === 'sqGrind') {
        const k = b.def.grind;
        if (k === 1 && due('43g', L - 0.4)) X.glow(V, { x: c.x, y: c.fy - 14, r: 46, col: G, a: 0.2, t0: L - 0.4, life: 2.2, grow: true });
        if (k < 5) put('s' + k, L - 0.02, 'a1sqPour', { x: c.x + dir * 2, y: c.y + 6, ang: k % 2 ? -118 : -70, n: 16 + k * 6, pour: 0.16, life: 0.42 }, 32 + k * 3);
        else { put('h', L, 'a1sqStamp', { x: c.x, y: c.y, r: 17, big: true, fy: c.fy + 2, life: 0.55 }, 54); put('c', L, 'a1sqCloud', { x: c.fx, y: c.y - 6, r: 24, life: 0.8 }); put('w', L, 'a1sqWheel', { x: c.x, y: c.y, r: 15, n: 16, spread: 0.1, life: 0.5 }); }
      }
    });
    // Re-hoop: each clang rings the rim red and throws its sparks round; the second locks with a brighter one
    if (id === 'sqBrace') for (const [k, T, r] of [['a', 1.02, 13], ['b', 1.42, 16]]) { const h = sqStageAt(av, 'bHit', R => R.hub, a.actor.x, a.actor.y); put('b' + k, a.t0 + T, 'a1sqWheel', { x: h.x, y: h.y, r, n: 18, spread: 0.08, life: 0.5 }, 44); put('h' + k, a.t0 + T, 'a1sqHoop', { x: h.x, y: h.y, r: SQ_R + 1, life: 0.5 }); }
  };
  // a new hoop going on: the ring of it red hot round the rim, cooling
  FX_KINDS.a1sqHoop = (q, e, u) => X.band(q, e.x, e.y, e.r + 3 * (1 - easeOut(Math.min(1, u * 4))), 4, 0, 360, 1, 1, u < 0.25 ? [RU[0], RU[1], RU[2]] : u < 0.6 ? [RU[1], RU[2], RU[3]] : [RU[2], RU[3], RU[4]], clamp((u - 0.5) / 0.5, 0, 1), e.seed);
}
