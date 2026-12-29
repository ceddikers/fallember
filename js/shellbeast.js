'use strict';
// Area 1's boss, the shell beast, moving (2026-12-05). Grown from the still concept in
// tools/shellbeast-concept.js (same body, same plates, same colours). NOT loaded by the game yet:
// tools/strip.html and tools/film.html load it to film its moves for the user's approval.
//
// The user: "the boss will be something that plates up and gets armor, rendering hero useless basically";
// "Shell beast"; "he will attack but do low damage, waiting for her to break through the shell"; "Yes,
// Sunder"; and of its moves, "this will be a boss so its moves must be more grand".
//
// What carries over from every note on the earlier enemies:
//   - whole-body motion: no wind-up held as one pose, the body leads and the head or tail follows, feet
//     stay planted (they step by the distance really covered, and step round when it turns), long
//     follow-throughs, the striking part measured onto the hero at the landing frame;
//   - the body lands on him, never a stretched limb; no trail lines drawn where nothing is;
//   - big, uneven motion (fast strike, slow heavy recovery); its own hurt pose; its own number style;
//   - it turns round to go home, like the Tusker and the golem, instead of backing away;
//   - realistic weight: no squash, weight shown with crouch, lean and the spine.
//
// Its skeleton is its own: a rigid shell on four sprawled legs (elbows and knees out and forward), a
// head on a thick neck that can be drawn back under the front plate, and a heavy clubbed tail. Points
// are (f, s, u): forward along its body, sideways toward the viewer, up. The body pitches nose-down about
// its middle (lean) and lifts its front about its hind hips (rear); the legs reach their feet by IK.
//
// Pose channels:
//   adv     0 at home, 1 at the place it strikes from     gait  set by the view: steps taken
//   run     1 while it walks (footfalls thud)              bx    body carried forward over its feet
//   crouch  sunk, in pixels      lean  degrees, nose down    rear  degrees, its front lifted on its hind legs
//   yaw     the whole body turned (degrees; its feet step round under it)
//   hop     0..1, hind feet off the floor (the tail wheel)
//   claw    0..1, raised front claws spread               fdx   where raised front feet come down, ahead
//   head    degrees, nose up     hyaw  the head turned on the neck     neck  thrust out (+) or drawn in (-)
//   jaw     0..1+ open           tail  0..1, lifted        tsw   degrees, the tail swung sideways
//   grow    0..1, broken plates growing back               hot   the light under the shell swells
//   flare   0..1, the plates lifted open on their roots like hackles (its ultimate only)
//   tuck    0..1, legs drawn up under the shell and the tail wrapped round its flank (the spin)
//   breath, q (idle clock), tilt (the view's rock when hit), drag (the view's follow-through)

const SB_S = 1;
const SB_ORDER = [1, 2, 0, 3];                      // the order the plates break in, counted from the head
const SB_SEG = [[12, 38], [-8, 16], [-30, -4], [-52, -26]];
// The fight's state that is not a pose: how many plates are whole. (In the game this will be the unit's;
// the filming pages set it, and regrowAt makes the plates whole again at that moment of a film.)
const SB_STATE = { plates: 4, regrowAt: null };
const SB_BASE = { adv: 0, gait: 0, run: 0, bx: 0, crouch: 0, lean: 0, rear: 0, yaw: 0, hop: 0, claw: 0, fdx: 0,
  head: 0, hyaw: 0, neck: 0, jaw: 0.3, tail: 0, tsw: 0, grow: 0, hot: 0, flare: 0, tuck: 0, breath: 0, q: 0, tilt: 0, jy: 0,
  over: 0, limb: 0, k0: 0, k1: 0, k2: 0, k3: 0, dig: 0, sac: 0 };          // (sac, 2026-12-28: how full of water its throat is)
// (2026-12-26, the user on its flip: "it feels so halfassed") The Sea Goes Out used to turn the finished picture upside down. Now the body itself rolls:
//   over    degrees rolled over about its long axis, the top going away from the viewer (90: on its side, belly to us; 180: flat on its shell)
//   limb    its legs once they are off the floor: -1 drawn in against the belly, 0 bent, 1 stretched out stiff
//   k0..k3  each leg's own swing in the air (-1 back, 1 forward), in SB_LEGS' order: hind near, front near, hind far, front far
//   dig     0..1, its back spines driven into the floor under it
// (more moves 2026-12-06) jy: the whole body off the floor (the view lifts it), for the Pounce
const sbP = o => Object.assign({}, SB_BASE, o);
const SB_POSES = {
  idle: sbP({ yaw: 14, jaw: 0.5 }),
  home: sbP({ yaw: 14, jaw: 0.5 }),
  // over to the hero on heavy single footfalls (always three feet down), side on
  walkA: sbP({ adv: 0.15, run: 1, head: -4, crouch: 1, lean: 2, jaw: 0.4 }),
  walkB: sbP({ adv: 0.8, run: 1, head: -2, crouch: 1, lean: 1, jaw: 0.4 }),
  arrive: sbP({ adv: 1, head: 4, crouch: 2, lean: -2, jaw: 0.5 }),
  recover: sbP({ adv: 1, crouch: 2, head: 2, jaw: 0.4 }),
  // home: it swings its head round toward the camera and turns its whole body, stepping away from him as
  // it turns (so the tail doesn't swing back across him), walks home with its back to him, and turns again
  turnAway: sbP({ adv: 0.5, run: 1, yaw: 180, crouch: 1, head: -4, jaw: 0.4 }),
  walkHome: sbP({ adv: 0, yaw: 180, run: 1, crouch: 1, head: -4, jaw: 0.4 }),
  homeTurn: sbP({ yaw: 374, jaw: 0.5 }),

  // SHEAR: it sinks back on its haunches and swings its head wide out to the side, jaws gaping, the light
  // coming up its throat; then the hind legs throw the body forward and the head scythes across through
  // him, jaws slamming shut, and carries on past to the far side
  shearEye: sbP({ adv: 1, head: -6, crouch: 3, lean: 3, bx: -3, jaw: 0.6, hot: 0.3 }),
  shearCoil: sbP({ adv: 1, bx: -10, crouch: 5, lean: -5, rear: 3, head: 24, hyaw: 22, neck: -0.3, jaw: 1, hot: 0.7, tail: 0.3, tsw: 20 }),
  shearCoil2: sbP({ adv: 1, bx: -15, crouch: 7, lean: -8, rear: 6, head: 36, hyaw: 32, neck: -0.45, jaw: 1.25, hot: 1, tail: 0.5, tsw: 30 }),
  shearGo: sbP({ adv: 1, bx: 2, crouch: 4, lean: -2, rear: 3, head: 22, hyaw: 18, neck: 0.1, jaw: 1.2, hot: 1, tail: 0.3, tsw: 10 }),
  shear: sbP({ adv: 1, bx: 37, crouch: 2, lean: 8, head: 17, hyaw: -10, neck: 1, jaw: 0, hot: 0.8, tail: 0.1, tsw: -10 }),
  shearF: sbP({ adv: 1, bx: 31, crouch: 5, lean: 12, head: 12, hyaw: -38, neck: 0.8, jaw: 0.3, hot: 0.4, tail: 0.2, tsw: -25 }),

  // TAIL WHEEL: it turns its hindquarters away, eyes kept on him over its shoulder, the club swung up over
  // its back; then the whole body wheels round on its feet, hind legs off the floor, the tail lagging and
  // then whipping through him; the club slams the floor and it ends with its back to him
  wheelLook: sbP({ adv: 1, crouch: 2, head: -6, hyaw: -15, jaw: 0.6, hot: 0.3 }),
  wheelCoil: sbP({ adv: 1, yaw: 28, tail: 0.7, tsw: 40, crouch: 4, lean: 2, hyaw: -45, head: -2, hot: 0.6, jaw: 0.8 }),
  wheelCoil2: sbP({ adv: 1, yaw: 40, tail: 1, tsw: 55, crouch: 6, lean: 3, hyaw: -58, head: 0, hot: 1, jaw: 1 }),
  wheelGo: sbP({ adv: 1, yaw: -30, tail: 0.9, tsw: 60, crouch: 3, hop: 1, hyaw: -20, hot: 1, jaw: 0.9 }),
  wheel: sbP({ adv: 1, yaw: -172, tail: 0.45, tsw: 0, crouch: 2, hop: 1, hyaw: 20, jaw: 0.7, hot: 0.8 }),
  wheelF: sbP({ adv: 1, yaw: -212, tail: 0, tsw: -35, crouch: 6, hop: 0, hyaw: 25, lean: 3, jaw: 0.5, hot: 0.4 }),
  wheelHold: sbP({ adv: 1, yaw: -205, crouch: 3, tsw: -20, jaw: 0.5 }),
  wheelWalk: sbP({ adv: 0, yaw: -180, run: 1, crouch: 1, head: -4, jaw: 0.4 }),
  wheelTurn: sbP({ yaw: -346, jaw: 0.5 }),

  // PLATE UP (no blow): it sinks, draws its head in under the front plate, the light floods its veins and
  // the broken plates grow back out of their stumps; they lock with a heave, and it lifts its head and roars
  pcSink: sbP({ yaw: 10, crouch: 5, head: -4, neck: -0.6, jaw: 0.3, hot: 0.4, lean: 2 }),
  pcIn: sbP({ yaw: 8, crouch: 7, head: -6, neck: -1, jaw: 0.1, hot: 1, tail: 0.1, lean: 3 }),
  pcGrow: sbP({ yaw: 8, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 1, grow: 1, lean: 3 }),
  pcSlam: sbP({ yaw: 8, crouch: 3, rear: 4, head: -2, neck: -0.5, jaw: 0.2, hot: 0.7, grow: 1 }),
  pcRise: sbP({ yaw: 10, crouch: 2, head: 16, neck: 0.2, jaw: 1.1, hot: 0.9, grow: 1, tail: 0.3 }),
  pcHome: sbP({ yaw: 14, jaw: 0.5, grow: 1 }),

  // TIDEBREAK: it braces, heaves its front off the floor, and stands up on its hind legs over the court,
  // tail flat behind it as a prop, claws spread, every joint of the shell blazing; it roars, sways at the
  // top, tips, and throws itself down onto him with its whole weight (it rises two steps short of him, and
  // the fall, hind legs driving off the floor, carries its chest onto him). Then it pushes itself back up off its claws.
  tbArrive: sbP({ adv: 0.5, head: 4, crouch: 2, lean: -2, jaw: 0.5 }),
  tbBrace: sbP({ adv: 0.5, crouch: 6, bx: -8, head: -6, lean: 4, hot: 0.4, jaw: 0.6 }),
  tbHeave: sbP({ adv: 0.5, rear: 26, bx: -10, head: 18, crouch: 2, jaw: 0.7, hot: 0.7, claw: 0.4 }),
  tbTower: sbP({ adv: 0.5, rear: 52, bx: -12, head: 28, jaw: 1.15, hot: 1, claw: 1, neck: 0.3 }),
  tbHold: sbP({ adv: 0.5, rear: 57, bx: -13, head: 20, jaw: 0.8, hot: 1, claw: 0.8, neck: 0.2 }),
  tbTip: sbP({ adv: 0.55, rear: 42, bx: -6, head: 8, jaw: 1, hot: 1, claw: 0.9, fdx: 26 }),
  tbFall: sbP({ adv: 0.88, hop: 1, rear: 20, bx: 16, head: -4, jaw: 0.8, hot: 1, claw: 0.6, fdx: 26 }),
  tb: sbP({ adv: 1, rear: -2, lean: 8, bx: 26, crouch: 4, head: -10, jaw: 0.4, hot: 0.8, fdx: 26 }),
  tbF: sbP({ adv: 1, rear: -3, lean: 10, crouch: 9, bx: 24, head: -18, jaw: 0.3, hot: 0.5, fdx: 26 }),
  // (v0.25.0) the same rise where it stands, at home: the stagger check holds it there between turns
  tbBraceH: sbP({ crouch: 6, bx: -8, head: -6, lean: 4, hot: 0.4, jaw: 0.6 }),
  tbHeaveH: sbP({ rear: 26, bx: -10, head: 18, crouch: 2, jaw: 0.7, hot: 0.7, claw: 0.4 }),
  tbTowerH: sbP({ rear: 52, bx: -12, head: 28, jaw: 1.15, hot: 1, claw: 1, neck: 0.3 }),
  tbHoldH: sbP({ rear: 57, bx: -13, head: 20, jaw: 0.8, hot: 1, claw: 0.8, neck: 0.2 }),
  tbSwayH: sbP({ rear: 60, bx: -16, head: 30, jaw: 1.2, hot: 1.2, claw: 1, neck: 0.3 }),
  tbTipH: sbP({ adv: 0.1, rear: 42, bx: -4, head: 8, jaw: 1, hot: 1, claw: 0.9, fdx: 26 }),
  tbRise: sbP({ adv: 1, rear: 16, bx: 4, crouch: 2, head: 4, lean: 2, jaw: 0.5, hot: 0.3 }),

  // SNAPJAW (the user: "a like snap snap snap move with its mouth"): head carried low and thrust at him,
  // jaws working; three bites, each one the head darting back and the body pushing it in, from alternate
  // sides; the third comes late, from further back, and the whole body goes in behind it
  snEye: sbP({ adv: 1, head: 8, lean: 5, crouch: 4, bx: -4, neck: -0.2, jaw: 0.8, hot: 0.4 }),
  snBack1: sbP({ adv: 1, bx: -7, neck: -0.55, head: 22, jaw: 1.15, crouch: 5, lean: 3, hyaw: 14, hot: 0.6, tsw: 10 }),
  snap1: sbP({ adv: 1, bx: 17, neck: 0.95, head: 17, jaw: 0, lean: 7, crouch: 3, hyaw: -6, hot: 0.6, tsw: -6 }),
  snRe1: sbP({ adv: 1, bx: 15, neck: 0.5, head: 20, jaw: 0.5, lean: 6, crouch: 4, hyaw: -12, hot: 0.6 }),
  snBack2: sbP({ adv: 1, bx: -2, neck: -0.35, head: 22, jaw: 1.1, crouch: 4, lean: 4, hyaw: -20, hot: 0.7, tsw: -10 }),
  snap2: sbP({ adv: 1, bx: 17, neck: 1, head: 17, jaw: 0, lean: 7, crouch: 3, hyaw: 10, hot: 0.7, tsw: 8 }),
  snRe2: sbP({ adv: 1, bx: 15, neck: 0.5, head: 21, jaw: 0.5, lean: 6, crouch: 4, hyaw: 14, hot: 0.7 }),
  snBack3: sbP({ adv: 1, bx: -6, neck: -0.45, head: 24, jaw: 1.15, crouch: 5, lean: 2, hyaw: 4, hot: 0.9, tail: 0.3 }),
  snBack3b: sbP({ adv: 1, bx: -12, neck: -0.65, head: 32, jaw: 1.3, crouch: 7, lean: -1, rear: 3, hyaw: 0, hot: 1, tail: 0.5, tsw: 15 }),
  snGo3: sbP({ adv: 1, bx: 8, neck: 0.2, head: 22, jaw: 1.2, crouch: 4, lean: 3, hot: 1, tail: 0.3 }),
  snap3: sbP({ adv: 1, bx: 20, neck: 1, head: 17, jaw: 0, lean: 9, crouch: 2, hot: 0.8, tsw: -8 }),
  snap3F: sbP({ adv: 1, bx: 23, neck: 0.7, head: 14, jaw: 0.4, lean: 11, crouch: 5, hyaw: -26, hot: 0.4, tsw: -18 }),

  // TAIL WHEEL, THE OTHER WAY (the user: "a variation where the tail goes the other way at a different
  // timing"): it swings its hindquarters toward you instead, the club cocked up on this side, and holds it
  // there far longer than the first wheel does, creeping round; then a shorter, faster wheel the other way,
  // the club coming round behind it and into him
  wrLook: sbP({ adv: 1, crouch: 2, head: -6, hyaw: 15, jaw: 0.6, hot: 0.3 }),
  wrCoil: sbP({ adv: 1, yaw: -28, tail: 0.7, tsw: 40, crouch: 4, lean: 2, hyaw: 45, head: -2, hot: 0.6, jaw: 0.8 }),
  wrCoil2: sbP({ adv: 1, yaw: -42, tail: 1, tsw: 55, crouch: 6, lean: 3, hyaw: 58, head: 0, hot: 1, jaw: 1 }),
  wrHold: sbP({ adv: 1, yaw: -48, tail: 1.05, tsw: 62, crouch: 7, lean: 3, hyaw: 56, head: 2, hot: 1, jaw: 0.7 }),
  wrGo: sbP({ adv: 1, yaw: 20, tail: 0.9, tsw: 50, crouch: 3, hop: 1, hyaw: 20, hot: 1, jaw: 0.9 }),
  wr: sbP({ adv: 1, yaw: 172, tail: 0.45, tsw: 0, crouch: 2, hop: 1, hyaw: -20, jaw: 0.7, hot: 0.8 }),
  wrF: sbP({ adv: 1, yaw: 214, tail: 0, tsw: 35, crouch: 6, hop: 0, hyaw: -25, lean: 3, jaw: 0.5, hot: 0.4 }),
  wrEnd: sbP({ adv: 1, yaw: 205, crouch: 3, tsw: 20, jaw: 0.5 }),
  wrWalk: sbP({ adv: 0, yaw: 180, run: 1, crouch: 1, head: -4, jaw: 0.4 }),

  down: sbP({ crouch: 10, lean: 6, head: -20, yaw: 20, jaw: 0.6 }),
};

// BRINE SHOT (the user: "a sort of projectile attack too since it looks like it could use some sort of water
// based moves"): from home it rears and throws its head back, jaws wide, and draws the sea up into its throat;
// a ball of dark water swells in its jaws, lit from inside; then it throws its whole front down and spits it,
// and the ball flies in a low arc and bursts on him.
// MAELSTROM (the user: "hide in its shell and do a rapid spin type attack, where it charges in place and then
// shoots out"): it sinks, draws its head and legs in and wraps its tail round, and starts to turn on its belly;
// the spin builds, churning the floor into a ring of water, the light pouring from the joints; at full speed
// it shoots out across the floor into him, ricochets back home the way it came, winds down and unfolds.
Object.assign(SB_POSES, {
  bsLook: sbP({ yaw: 8, crouch: 3, head: -4, jaw: 0.6, hot: 0.3, lean: 2 }),
  bsDraw: sbP({ yaw: 6, rear: 8, head: 30, neck: -0.5, jaw: 1.1, hot: 0.7, tail: 0.3, lean: -3, crouch: 2 }),
  bsHold: sbP({ yaw: 6, rear: 13, head: 40, neck: -0.65, jaw: 1.3, hot: 1.2, tail: 0.45, lean: -5, claw: 0.2, crouch: 1 }),
  bsSqueeze: sbP({ yaw: 6, rear: 15, head: 44, neck: -0.85, jaw: 1.1, hot: 1.2, tail: 0.5, lean: -6, claw: 0.25, crouch: 3 }),
  bsJet: sbP({ yaw: 4, rear: 3, head: 12, neck: 0.8, jaw: 1.35, hot: 1.2, lean: 4, bx: 2, crouch: 4, tail: 0.3 }),
  bsJet2: sbP({ yaw: 4, rear: 4, head: 13, neck: 0.7, jaw: 1.35, hot: 1.2, lean: 2, bx: -4, crouch: 5, tail: 0.35 }),
  bsJet3: sbP({ yaw: 4, rear: 3, head: 10, neck: 0.6, jaw: 1.2, hot: 1, lean: 1, bx: -8, crouch: 6, tail: 0.4, tsw: 8 }),
  bsThrow: sbP({ yaw: 4, rear: 2, head: 14, neck: 0.9, jaw: 1.25, hot: 0.8, lean: 5, bx: 10, crouch: 5, tail: 0.2, tsw: -6 }),
  bsAfter: sbP({ yaw: 4, head: 2, neck: 0.6, jaw: 0.7, hot: 0.5, lean: 7, bx: 8, crouch: 6, tsw: -10 }),
  bsAfter2: sbP({ yaw: 6, head: -6, neck: 0.3, jaw: 0.5, hot: 0.3, lean: 4, bx: 3, crouch: 4 }),

  spSink: sbP({ yaw: 14, crouch: 5, head: -6, neck: -0.6, jaw: 0.3, hot: 0.4, lean: 2 }),
  spTuck: sbP({ yaw: 14, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 0.6, tuck: 1 }),
  spA: sbP({ yaw: 194, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 0.7, tuck: 1 }),
  spB: sbP({ yaw: 794, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 0.95, tuck: 1 }),
  spC: sbP({ yaw: 1894, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 1.2, tuck: 1 }),
  spGo: sbP({ adv: 0.35, yaw: 2171, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 1.2, tuck: 1 }),
  sp: sbP({ adv: 1, yaw: 2272, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 1.1, tuck: 1 }),
  spBack: sbP({ adv: 0.12, yaw: 2660, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 0.8, tuck: 1 }),
  spStop: sbP({ adv: 0, yaw: 2894, crouch: 8, head: -6, neck: -1, jaw: 0.1, hot: 0.5, tuck: 1 }),
  spOpen: sbP({ yaw: 2894, crouch: 4, head: 4, neck: -0.3, jaw: 0.6, hot: 0.4, tuck: 0, lean: -2 }),
  spShake: sbP({ yaw: 2894, crouch: 2, head: 14, neck: 0.1, jaw: 1.0, hot: 0.4, tail: 0.3 }),
});

// The mouth, as an offset on the screen from where it stands (for the water it spits)
function sbMouth(p) {
  const R = sbRig(p), { Y, body, rot, scr } = R, W = (f, s, u) => scr(rot(body(f, s, u), Y));
  const NB = [33, 0, 27], hp = -(p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy), nk = (p.neck || 0) * 14;
  const f = 31 * 1.15 + nk, u = (-9 - (p.jaw || 0) * 5) * 1.15, f1 = f * hc + u * hn, u1 = -f * hn + u * hc;
  const m = W(NB[0] + f1 * yc, f1 * ys, NB[2] + u1 + Math.min(0, p.neck || 0) * 3);
  return { x: m.x, y: -m.u };
}

// DEEPWAKE, its ultimate (the user: "a special move it does at 50% hp too, like its own sort of ultimate").
// Once, when it falls to half: it rears and roars, and every plate lifts open on its root like hackles, the
// light pouring out between them. It never closes them for the whole set: it walks over, snaps twice, wheels
// its tail through him, backhands him with it on the way back, turns, stands up and falls on him. As it
// pushes itself up after, the plates slam shut. Its other moves are all in it, flared, so the player knows
// every blow, but never strung together like this.
const sbU2 = (name, o) => sbP(Object.assign({}, SB_POSES[name], { flare: 1, hot: Math.max(0.9, SB_POSES[name].hot || 0) }, o || {}));
Object.assign(SB_POSES, {
  Uroar1: sbP({ yaw: 10, crouch: 6, head: -6, neck: -0.5, jaw: 0.4, hot: 0.8, flare: 0.25, lean: 3 }),
  Uroar: sbP({ yaw: 6, rear: 16, head: 44, neck: -0.35, lean: -4, jaw: 1.3, hot: 1.2, flare: 1, tail: 0.4, claw: 0.3 }),
  UroarF: sbP({ yaw: 4, rear: 11, head: 36, neck: -0.25, lean: -3, jaw: 1.05, hot: 1.2, flare: 1, tail: 0.3 }),
  UwalkA: sbU2('walkA'), UwalkB: sbU2('walkB'), Uarrive: sbU2('arrive'),
  UsnEye: sbU2('snEye'), UsnBack1: sbU2('snBack1'), Usnap1: sbU2('snap1'), UsnRe1: sbU2('snRe1'),
  UsnBack2: sbU2('snBack2'), Usnap2: sbU2('snap2'), UsnRe2: sbU2('snRe2'),
  UwheelLook: sbU2('wheelLook'), UwheelCoil: sbU2('wheelCoil'), UwheelCoil2: sbU2('wheelCoil2'), UwheelGo: sbU2('wheelGo'), Uwheel: sbU2('wheel'), UwheelF: sbU2('wheelF'),
  // the backhand: from the end of the wheel it cocks the club on the other side and swings it back through him
  UbhCoil: sbP({ adv: 1, yaw: -236, tail: 0.8, tsw: -45, crouch: 5, lean: 2, hyaw: 30, hot: 1, flare: 1, jaw: 0.8 }),
  UbhCoil2: sbP({ adv: 1, yaw: -250, tail: 0.95, tsw: -58, crouch: 6, lean: 3, hyaw: 40, hot: 1.1, flare: 1, jaw: 1 }),
  UbhGo: sbP({ adv: 1, yaw: -215, tail: 0.8, tsw: -50, crouch: 3, hop: 1, hyaw: 20, hot: 1.1, flare: 1, jaw: 0.9 }),
  Ubh: sbP({ adv: 1, yaw: -168, tail: 0.4, tsw: 10, crouch: 2, hop: 1, hyaw: -10, hot: 1, flare: 1, jaw: 0.7 }),
  UbhF: sbP({ adv: 1, yaw: -140, tail: 0, tsw: 30, crouch: 6, hop: 0, hyaw: -20, lean: 3, hot: 1, flare: 1, jaw: 0.5 }),
  // it turns on its feet to face him again, and stands up where it is; the fall carries it onto him
  UtbTurn: sbP({ adv: 1, yaw: -360, crouch: 3, head: 4, hot: 1, flare: 1, jaw: 0.8 }),
  UtbBrace: sbU2('tbBrace', { adv: 1, yaw: -360 }), UtbHeave: sbU2('tbHeave', { adv: 1, yaw: -360 }), UtbTower: sbU2('tbTower', { adv: 1, yaw: -360, hot: 1.2 }),
  UtbHold: sbU2('tbHold', { adv: 1, yaw: -360, hot: 1.2 }), UtbTip: sbU2('tbTip', { adv: 1.05, yaw: -360 }), UtbFall: sbU2('tbFall', { adv: 1.3, yaw: -360 }),
  Utb: sbU2('tb', { adv: 1.5, yaw: -360 }), UtbF: sbU2('tbF', { adv: 1.5, yaw: -360 }),
  UtbRise: sbP(Object.assign({}, SB_POSES.tbRise, { adv: 1.5, yaw: -360, flare: 0, hot: 0.6 })),
  Urecover: sbP({ adv: 1.0, run: 1, yaw: -360, crouch: 2, head: 2, jaw: 0.4 }),
  UturnAway: sbP({ adv: 0.45, run: 1, yaw: -180, crouch: 1, head: -4, jaw: 0.4 }),
  UwalkHome: sbP({ adv: 0, yaw: -180, run: 1, crouch: 1, head: -4, jaw: 0.4 }),
});

// (more moves 2026-12-06) POUNCE, its quick one: no walk, no long build. From where it stands it drops on its
// haunches, head drawn in under the front plate, and the hind legs throw the whole shell across the court in one
// low leap; it comes down front plate first on him, skids, and while he is still under it the head shoots out of
// the shell and the jaws clamp on him. Then it turns and plods home like after any bite.
// SHELL POUND, a long string with an uneven beat: it walks over, stands up on its hind legs and drops its chest
// on him; half up and down again, quicker; then all the way up with a roar, a held sway at the top, the biggest
// drop of all, and in the bounce of it the head comes up and smashes down on him at once.
Object.assign(SB_POSES, {
  poSink: sbP({ yaw: 4, crouch: 8, bx: -8, lean: 2, head: -8, neck: -0.7, jaw: 0.3, hot: 0.6, tail: 0.25, tsw: 8 }),
  poCoil: sbP({ yaw: 0, crouch: 11, bx: -14, lean: -5, rear: 5, head: 4, neck: -0.6, jaw: 0.8, hot: 1, tail: 0.5, tsw: 16, claw: 0.1 }),
  poLeap: sbP({ adv: 0.3, hop: 1, crouch: 2, bx: -2, rear: 14, lean: -2, head: 14, neck: 0.1, jaw: 1.1, hot: 1, claw: 0.6, tail: 0.6, tsw: 6, jy: 16 }),
  poFly: sbP({ adv: 0.8, hop: 1, crouch: 0, bx: 8, rear: 5, lean: 5, head: 6, neck: 0.4, jaw: 1.2, hot: 1, claw: 1, fdx: 20, tail: 0.45, tsw: -4, jy: 14 }),
  poHit: sbP({ adv: 1, crouch: 7, bx: 16, rear: -2, lean: 8, head: 8, neck: 0.6, jaw: 0.6, hot: 0.9, fdx: 24, tail: 0.3, tsw: -12 }),
  poHitF: sbP({ adv: 1, crouch: 9, bx: 17, rear: -3, lean: 9, head: 2, neck: 0.3, jaw: 0.5, hot: 0.7, fdx: 24, tail: 0.15, tsw: -18 }),
  poBack: sbP({ adv: 1, crouch: 6, bx: 10, lean: 3, rear: 4, head: 26, hyaw: 16, neck: -0.55, jaw: 1.25, hot: 1, fdx: 18, tail: 0.3, tsw: 8 }),
  poGo2: sbP({ adv: 1, crouch: 4, bx: 18, lean: 6, rear: 2, head: 22, hyaw: 8, neck: 0.2, jaw: 1.2, hot: 1, fdx: 16, tail: 0.25, tsw: 2 }),
  poBite: sbP({ adv: 1, crouch: 3, bx: 30, lean: 9, head: 15, hyaw: -8, neck: 1, jaw: 0, hot: 0.9, fdx: 14, tail: 0.15, tsw: -8 }),
  poBiteF: sbP({ adv: 1, crouch: 5, bx: 27, lean: 8, head: 17, hyaw: -22, neck: 0.7, jaw: 0.45, hot: 0.6, fdx: 12, tail: 0.2, tsw: -16 }),

  pdBrace: sbP({ adv: 1, crouch: 6, bx: -8, head: -6, lean: 4, hot: 0.4, jaw: 0.6 }),
  pdUp: sbP({ adv: 1, rear: 30, bx: -10, head: 20, crouch: 2, jaw: 0.9, hot: 0.8, claw: 0.6, tail: 0.1 }),
  pdTop: sbP({ adv: 1, rear: 38, bx: -11, head: 24, jaw: 1.1, hot: 1, claw: 0.9, neck: 0.2, tail: 0.1 }),
  pdFall: sbP({ adv: 1, rear: 14, bx: 6, head: 4, jaw: 0.8, hot: 1, claw: 0.7, fdx: 20, lean: 2 }),
  pdHit: sbP({ adv: 1, rear: -2, lean: 8, bx: 18, crouch: 5, head: -8, jaw: 0.4, hot: 0.9, fdx: 22, tsw: 6 }),
  pdHitF: sbP({ adv: 1, rear: -3, lean: 9, bx: 17, crouch: 8, head: -12, jaw: 0.3, hot: 0.6, fdx: 22, tsw: 10 }),
  pdUp2: sbP({ adv: 1, rear: 22, bx: -3, head: 16, crouch: 2, jaw: 1, hot: 1, claw: 0.8, fdx: 10, tsw: 4 }),
  pdFall2: sbP({ adv: 1, rear: 9, bx: 8, head: 3, jaw: 0.8, hot: 1, claw: 0.6, fdx: 20, lean: 3 }),
  pdHit2: sbP({ adv: 1, rear: -2, lean: 9, bx: 19, crouch: 6, head: -9, hyaw: -10, jaw: 0.4, hot: 0.9, fdx: 22, tsw: -6 }),
  pdHit2F: sbP({ adv: 1, rear: -3, lean: 9, bx: 18, crouch: 8, head: -11, hyaw: -12, jaw: 0.3, hot: 0.7, fdx: 22, tsw: -10 }),
  pdUp3: sbP({ adv: 1, rear: 40, bx: -11, head: 30, crouch: 1, jaw: 1.2, hot: 1.1, claw: 0.9, neck: 0.2, tail: 0.15 }),
  pdTop3: sbP({ adv: 1, rear: 50, bx: -14, head: 34, jaw: 1.3, hot: 1.2, claw: 1, neck: 0.3, tail: 0.2 }),
  pdFall3: sbP({ adv: 1, hop: 0.6, rear: 18, bx: 10, head: 2, jaw: 0.9, hot: 1.2, claw: 0.7, fdx: 22, lean: 3 }),
  pdHit3: sbP({ adv: 1, rear: -3, lean: 10, bx: 21, crouch: 8, head: -6, jaw: 0.5, hot: 1, fdx: 24, tsw: 8 }),
  // the bounce: the chest down, the head flung up on its neck, jaws wide (the shape of the smash coming)
  pdHead: sbP({ adv: 1, rear: 7, lean: 1, bx: 16, crouch: 3, head: 46, neck: -0.4, jaw: 1.3, hot: 1.1, fdx: 24, tsw: 4 }),
  pdSmash: sbP({ adv: 1, rear: -4, lean: 13, bx: 23, crouch: 10, head: -26, neck: 0.9, jaw: 0.2, hot: 1, fdx: 24, tsw: -8 }),
  pdSmashF: sbP({ adv: 1, rear: -3, lean: 12, bx: 21, crouch: 10, head: -22, neck: 0.6, jaw: 0.4, hot: 0.6, fdx: 24, tsw: -12 }),
  pdRise: sbP({ adv: 1, rear: 10, bx: 6, crouch: 3, head: 4, lean: 2, jaw: 0.5, hot: 0.3, fdx: 10 }),
});

const SB = {
  tilt: 0.5,
  pal: {
    shell: [['#050509', '#0b0b12', '#14151d', '#1f212b', '#2e313d', '#4b5062', '#8f97aa'], 'iron', 2],
    flesh: [['#020807', '#03110f', '#061d19', '#0a2c26', '#0f4238', '#17604f', '#2a9a80'], 'body', 5],
    skin: [['#040506', '#090c0d', '#111616', '#1a2221', '#27322f', '#3a4a44', '#5a6e64'], 'body', 3],
    horn: [['#070606', '#100e0d', '#1c1916', '#2e2923', '#494035', '#74664f', '#bca97e'], 'bone'],
    mouth: [['#010504', '#03100d', '#072019', '#0c382c'], 'body', 9],
    belly: [['#0a1110', '#14221f', '#233a35', '#3b574c', '#5e7a66', '#8a9d80', '#b7bf98', '#ddd9b4', '#f4eed2'], 'bone', 0],          // the soft plates of its underside: nothing else on it is pale
  },
  light: { eye: '#d8fff2', glow: '#3af0c0' },
  vein: ['#0f4a3e', '#1f8a72', '#3ee0b8', '#b8ffe8'].map(PK),
  weed: ['#030506', '#060a0a', '#0a1211', '#101d1a', '#182b26', '#243f37', '#3a5e50'].map(PK),
};
const SB_L = (() => { const l = [-0.5, -0.66, 0.56], n = Math.hypot(...l); return l.map(v => v / n); })();
const SB_H = (() => { const h = [SB_L[0], SB_L[1], SB_L[2] + 1], n = Math.hypot(...h); return h.map(v => v / n); })();
const sbK = f => Math.sqrt(Math.max(0, 1 - ((f + 7) / 50) ** 2));
const sbR = f => 27 * (0.48 + 0.52 * sbK(f));
const sbU = f => 30 - 4 * (1 - sbK(f));
const SB_EU = 0.8;

// the legs: hip on the body, foot at rest on the floor; thigh and shin lengths; the walk
const SB_LEGS = [
  { front: false, s: 1, hip: [-36, 14, 24], foot: [-31, 31], o: 0 },
  { front: true, s: 1, hip: [24, 14, 24], foot: [31, 30], o: 0.25 },
  { front: false, s: -1, hip: [-36, -14, 24], foot: [-31, -31], o: 0.5 },
  { front: true, s: -1, hip: [24, -14, 24], foot: [31, -30], o: 0.75 },
];
const SB_AX = 30, SB_LIE = 156;          // (the height of the axis it rolls over about; how far over it lies: tipped a little, its belly toward the viewer)
const SB_L1 = 23, SB_L2 = 21, SB_ANK = 7, SB_STRIDE = 24, SB_TWIST = 40;
// a foot's step: swing for the first quarter of each cycle (lifted, carried forward), planted for the rest
function sbStep(c) {
  const fr = c - Math.floor(c);
  if (fr < 0.25) { const k = fr / 0.25; return { k: -0.5 + smooth(k), lift: Math.sin(Math.PI * k) }; }
  return { k: 0.5 - (fr - 0.25) / 0.75, lift: 0 };
}
// a foot's turn: it keeps the angle it was put down at, and swings to the next in its quarter
function sbTurnStep(tw) { const n = Math.floor(tw), fr = tw - n; return { n: n + smooth(Math.min(1, fr / 0.25)), lift: fr < 0.25 ? Math.sin(Math.PI * fr / 0.25) : 0 }; }

// Where everything is for a pose (also used by edge and the checks): the body and floor transforms
function sbRig(p) {
  const S = SB_S, ln = ((p.lean || 0) + (p.tilt || 0)) * D2R, cl = Math.cos(ln), sl = Math.sin(ln);
  const rr = (p.rear || 0) * D2R, cr = Math.cos(rr), sr = Math.sin(rr), PU = 26, RF = -36, RU = 22;
  const Y = (p.yaw || 0) * D2R, cy = Math.cos(Y), sy = Math.sin(Y), bx = p.bx || 0, ck = p.crouch || 0;
  // walking: the body rides up as each foot is planted under it
  // (turned round it walks the way it faces: the stride runs with the facing, smoothly through a turn)
  const back = cy < 0, c = (p.gait || 0) * cy / 2, bob = (p.run || 0) > 0 ? Math.round(1.2 * Math.abs(Math.sin(c * 4 * Math.PI))) : 0;
  // rolled over: about its long axis, SB_AX up; the shell's round back carries it (higher on its side than on its back), and it rolls
  // along the floor as it rocks, as a dome does
  const ov = p.over || 0, OV = ov * D2R, oc = Math.cos(OV), os = Math.sin(OV);
  const oz = ov ? Math.hypot(36 * os, 29 * oc) - 29 : 0, oy = ov ? -(ov > SB_LIE ? 12 : 34) * (ov - SB_LIE) * D2R * smooth(clamp((ov - 100) / 45, 0, 1)) : 0;
  // a point of the body (f, s, u) in its own frame, posed: rolled, pitched, reared, carried, sunk
  const body = (f, s, u) => {
    if (ov) { const s0 = s, d = u - SB_AX; s = s0 * oc - d * os + oy; u = SB_AX + s0 * os + d * oc + oz; }
    let f1 = f * cl + (u - PU) * sl, u1 = PU - f * sl + (u - PU) * cl;
    const df = f1 - RF, du = u1 - RU;
    return [RF + df * cr - du * sr + bx, s, RU + df * sr + du * cr - ck + bob];
  };
  const bdir = (f, s, u) => { if (ov) { const s0 = s; s = s0 * oc - u * os; u = s0 * os + u * oc; } const f1 = f * cl + u * sl, u1 = -f * sl + u * cl; return [f1 * cr - u1 * sr, s, f1 * sr + u1 * cr]; };
  const rot = (q, a) => { const c2 = Math.cos(a), s2 = Math.sin(a); return [q[0] * c2 - q[1] * s2, q[0] * s2 + q[1] * c2, q[2]]; };
  const scr = q => ({ x: -q[0] * S, y: q[1] * S, u: q[2] * S });
  return { S, Y, cy, sy, c, back, body, bdir, rot, scr, ck, ov, oc };
}

// Its underside: two rows of six pale plates from its throat to the root of its tail, bulging as it breathes, each with a lit edge and a
// shaded one, and the soft seams between them (sbBellyLight) glowing with what is inside. Points are the body's own (f, s, u).
const SB_BF = [32, 23, 8, -4, -21, -34, -45];
const sbBellyW = f => 24 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs((f + 6) / 40), 3.2)), 0.55);
const sbBellyU = (f, k, br) => 5.5 - (7.5 + 45 * (br - 1)) * (1 - k * k) * Math.max(0.15, 1 - Math.pow(Math.abs((f + 6) / 42), 3));
function sbBelly(M, W, D, lit, br, hot) {
  const at = (f, k) => W(f, k * sbBellyW(f), sbBellyU(f, k, br)), nm = (f, k) => { const e = 0.6, w = sbBellyW(f) || 1; return D((sbBellyU(f + e, k, br) - sbBellyU(f - e, k, br)) / (2 * e), (sbBellyU(f, Math.min(1, k + 0.05), br) - sbBellyU(f, Math.max(-1, k - 0.05), br)) / (0.1 * w), -1); };
  const NA = 6, NB = 6;
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) {
    const f0 = SB_BF[i], f1 = SB_BF[i + 1], old = (hash2(i, sd + 2, 611) - 0.5) * 0.1, V = [];
    for (let a = 0; a <= NA; a++) { const row = []; for (let b = 0; b <= NB; b++) {
      // (the row's edges bow back toward the tail at the middle; the plate stops short of its neighbours, so the seam shows)
      const t = lerp(0.05, 0.95, a / NA), k = sd * lerp(0.06, 0.97, b / NB), f = lerp(f0, f1, t) - 3.5 * (1 - k * k);
      // (each plate: a lit front edge, a shaded back one, a worn ring inside it; bone in the middle of the belly, dark with the sea at its sides)
      const e = Math.min(a, NA - a, b, NB - b), bev = (a === 0 ? 0.13 : a === NA ? -0.2 : 0) + (b === NB ? -0.14 : 0) + (e === 1 ? -0.07 : e > 1 ? 0.05 : 0);
      row.push({ p: at(f, k), v: clamp(lit(nm(f, k), 0.5) * 0.95 + 0.24 - 0.34 * Math.pow(Math.abs(k), 2.2) - 0.12 * Math.pow(Math.abs((f + 6) / 40), 2) + bev + old, 0.05, 0.95) });
    } V.push(row); }
    for (let a = 0; a < NA; a++) for (let b = 0; b < NB; b++) { const q = [V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b]]; M.poly(q.map(e => e.p), 'belly', { self: true, b: q.map(e => e.v), z: 1 }); }
  }
  // under the plates: the dark soft body the seams show
  for (let a = 0; a < 10; a++) for (let b = 0; b < 6; b++) {
    const f = i => lerp(31, -43, i / 10), k = j => lerp(-1, 1, j / 6), U = (i, j) => { const q = at(f(i), k(j)); return q; };
    M.poly([U(a, b), U(a, b + 1), U(a + 1, b + 1), U(a + 1, b)], 'flesh', { self: true, b: 0.4 + 0.15 * hot });
  }
  return { at };
}
// the light in the seams, and the slow pulse behind the middle of it
function sbBellyLight(M, BL, K, hot, S) {
  const c = hot > 0.9 ? 1 : 0, row = (f, k) => BL.at(f - 3.5 * (1 - k * k), k);
  for (let i = 1; i < 6; i++) { let prev = null; for (let j = -9; j <= 9; j++) { const k = j / 10, cur = row(SB_BF[i], k); if (prev) M.line(prev, cur, SB.vein[Math.abs(j) < 4 ? 1 + c : c], 2.6); prev = cur; } }
  { let prev = null; for (let j = 0; j <= 24; j++) { const f = lerp(28, -41, j / 24), cur = row(f, 0); if (prev) M.line(prev, cur, SB.vein[j > 4 && j < 19 ? 1 + c : c], 2.6); prev = cur; } }
  // old scars across the plates
  for (let k = 0; k < 9; k++) { const f = lerp(22, -36, hash2(k, 1, 641)), q = -0.75 + 1.5 * hash2(k, 2, 641), df = 5 + 7 * hash2(k, 3, 641), dk = (hash2(k, 4, 641) - 0.5) * 0.35; let prev = null; for (let j = 0; j <= 4; j++) { const cur = BL.at(f - df * j / 4, clamp(q + dk * j / 4, -0.9, 0.9)); if (prev) M.line(prev, cur, K.R.belly[k % 3 ? 2 : 6], 2); prev = cur; } }
  for (let i = 1; i < 6; i++) { const g = row(SB_BF[i], 0); M.dot(g, SB.vein[2 + c], 3); if (M.seen(g, 4)) M.glow(g, (i === 3 ? 15 : 10) * S, (i === 3 ? 0.22 : 0.12) + 0.22 * hot, K.C.glow); }
}

ART.shellbeast = {
  rest: 'idle', facing: 'left', stepSfx: 'step', stepShake: 1, poses: SB_POSES, mass: 3, stride: SB_STRIDE,
  hitY: 30, hitX: 44, front: 64, face: { x: -68, y: -17, size: 40 },
  shoulder: () => ({ x: -30, y: -40 }),
  // struck: the head flung up and back with the jaws open, the body rocked back on its haunches; from
  // above, the head driven down
  hurt: h => (h.down ? { head: -20, crouch: 6, lean: 7, jaw: 0.6, hyaw: 10 } : { head: 20, lean: -5, jaw: 1.1, neck: -0.35, crouch: 2, hyaw: -18, bx: -4 }),
  // standing by: it breathes (the plates lift and the joints glow a little), its head sways low, now and
  // then it swings its head round to look along the court, and its tail drags and curls
  idle(p, t, id) {
    const q = Math.floor(t * 30) / 30 + id * 1.3, cyc = P => (q + 9) % P;
    p.q = q; p.breath = 0.5 + 0.5 * Math.sin(q * 1.9); p.hyaw += Math.sin(q * 0.6) * 7; p.jaw += 0.12 * Math.sin(q * 1.9 + 1);
    const look = bump(cyc(9.7), 3, 1.6); p.hyaw += look * 26; p.head += look * 8;
    p.tsw += Math.sin(q * 0.8) * 8; p.tail += 0.08 + 0.08 * Math.sin(q * 1.3);
    p.hot += 0.15 * p.breath;
  },
  edge(p) { return [{ x: -64, y: -26 }, { x: -80, y: -18 }]; },
  // what of the fight shows on its body: how many plates are whole, and the plates held ajar while they are
  // open (after Deepwake, until its next turn, when they ease shut)
  state(v, p, t) {
    v.ord = { t, y: v.y - 1 };          // (2026-12-13) drawn just behind whoever it goes for: its head hid the fighter it bit
    const u = v.u; if (!u.platesMax) return;
    SB_STATE.plates = u.plates; p.pl = u.plates;
    const want = u.open ? 1 : 0, dt = Math.min(0.1, Math.max(0, t - (v.opT === undefined ? t : v.opT))); v.opT = t;
    v.opK = clamp((v.opK || 0) + (want ? dt / 0.3 : -dt / 0.5), 0, 1);
    if (v.opK > 0) p.flare = Math.max(p.flare || 0, Math.round(v.opK * 0.6 * 20) / 20);
  },
  draw(p, st, o = {}) {
    const R = sbRig(p), { S, Y, cy, sy, body, bdir, rot, scr } = R, M = GC.M;
    const K = scStart(st, SB, [-210, -210, 210, 40], Math.floor((p.q || 0) * 12), 0);
    // body points, directions, and points on the floor (already in the yawed frame)
    const W = (f, s, u) => scr(rot(body(f, s, u), Y));
    const D = (f, s, u) => M.norm(scr(rot(bdir(f, s, u), Y)));
    const Wg = q => scr(q);
    // the head's own frame, from the root of the neck: pitched (nose up +), turned, thrust out
    const NB = [33, 0, 27], hp = -(p.head || 0) * D2R, hc = Math.cos(hp), hn = Math.sin(hp), hy = (p.hyaw || 0) * D2R, yc = Math.cos(hy), ys = Math.sin(hy), nk = (p.neck || 0) * 14 - smooth(clamp(p.tuck || 0, 0, 1)) * 7;
    const hrot = (f, s, u) => { const f1 = f * hc + u * hn, u1 = -f * hn + u * hc; return [f1 * yc - s * ys, f1 * ys + s * yc, u1]; };
    const HS = 1.15, HR = S * HS;
    // drawn in, the head also drops a little under the front plate's lip
    const HW = (f, s, u) => { const q = hrot(f * HS + nk, s * HS, u * HS); return W(NB[0] + q[0], NB[1] + q[1], NB[2] + q[2] + Math.min(0, p.neck || 0) * 3); };
    const HD = (f, s, u) => { const q = hrot(f, s, u); return D(q[0], q[1], q[2]); };
    const br = 1 + 0.03 * (p.breath || 0), hot = Math.min(1.2, p.hot || 0), jw = p.jaw || 0;
    const nWhole = SB_STATE.regrowAt != null && typeof App !== 'undefined' && App.wall >= SB_STATE.regrowAt ? 4 : SB_STATE.plates;
    const gone = new Set(SB_ORDER.slice(0, 4 - nWhole)), grow = clamp(p.grow || 0, 0, 1);
    // rolled over: how far its legs have left the floor, which flank is toward the viewer, and its spines stuck in the stones
    const ov = R.ov, air = smooth(clamp((ov - 12) / 40, 0, 1)), TS = ov > 90 ? -1 : 1, dig = clamp(p.dig || 0, 0, 1);
    const hang = (f, s, u) => { const d = D(f, s, u); return ov ? M.norm({ x: d.x * 0.45, y: d.y * 0.45, u: -Math.abs(u) * 0.9 - 0.1 }) : d; };          // (its weed hangs down whichever way up it is)
    const lit = (n, gloss = 1) => {
      const x = n.x, y = n.y * SB.tilt - n.u, z = (n.y + n.u * SB.tilt) * 0.9, l = Math.hypot(x, y, z) || 1;
      let dif = (x * SB_L[0] + y * SB_L[1] + z * SB_L[2]) / l, sp = (x * SB_H[0] + y * SB_H[1] + z * SB_H[2]) / l;
      dif = Math.max(0, dif); sp = sp > 0 ? Math.pow(sp, 16) : 0;
      return 0.12 + dif * dif * 0.4 + sp * 0.3 * gloss;
    };

    // ---- the body under the shell
    M.mass(W(-40, 0, 18), W(30, 0, 19), 14 * S, 15 * S, 'skin');
    for (const s of [-14, 14]) M.mass(W(-40, s, 15), W(30, s, 16), 11 * S, 12 * S, 'skin');
    M.ball(W(35, 0, 25), 16 * S, 'skin'); M.ball(W(-50, 0, 24), 13 * S, 'skin');
    const segR = [], segF = [];
    for (let i = 0; i < 4; i++) {
      const fm = (SB_SEG[i][0] + SB_SEG[i][1]) / 2 - (i ? 0 : 3), r = (sbR(fm) - 2.5 - (i ? 0 : 1.5)) * br;
      segR.push(r); segF.push(fm);
      for (const sd of [-5, 5]) M.ball(W(fm, sd, sbU(fm) - 1), r * 0.84 * S, 'flesh', 1);
    }
    const onSeg = (i, f, th, up = 0.6) => { th *= TS; const r0 = segR[i] * 0.84, r = Math.sqrt(Math.max(4, r0 * r0 - (f - segF[i]) * (f - segF[i]))) + up, a = th * D2R; return W(f, (th < 0 ? -5 : 5) + r * Math.sin(a), sbU(segF[i]) - 1 + r * Math.cos(a)); };

    // ---- the plates (a broken one grows back out of its stump as grow goes to 1)
    const NT = 32, NF = 8, rims = [];          // (round both flanks: it turns right round in its moves)
    const fl = clamp(p.flare || 0, 0, 1) * (1 - smooth(clamp((ov - 40) / 60, 0, 1)));          // (plates it is lying on can't stand open)
    const plate = i => {
      const [f0, f1] = SB_SEG[i], broken = gone.has(i) && grow < 1, V = [];
      // flared: the plate turns up about the top of its root, its rear edge lifting (each a little more than the one ahead)
      const fa = fl * (32 + 5 * i) * D2R, fc = Math.cos(fa), fs = Math.sin(fa), Up = sbU(f1) + sbR(f1) * SB_EU;
      const FW = (f, s, u) => { const df = f - f1, du = u - Up; return W(f1 + df * fc + du * fs, s, Up - df * fs + du * fc); };
      const FD = (f, s, u) => D(f * fc + u * fs, s, -f * fs + u * fc);
      for (let a = 0; a <= NF; a++) {
        const t = a / NF, row = [];
        for (let b = 0; b <= NT; b++) {
          const k = b / NT, th1 = 106 + (hash2(a, i, 31) - 0.4) * 16 + (a % 3 === 1 ? 7 : 0), th0 = -106 - (hash2(a, i, 37) - 0.4) * 16 - (a % 3 === 2 ? 7 : 0), th = lerp(th0, th1, k), ar = th * D2R;
          const chip = (hash2(b, i, 17) - 0.5) * 4 - (b % 4 === 2 ? 3.5 : 0);
          const f = lerp(f0 + chip * (1 - t), f1, t), keel = 2.2 * Math.exp(-(th / 13) * (th / 13));
          const lift = 1.6 + 8 * Math.pow(1 - t, 1.5) + keel * (0.4 + 0.6 * (1 - t)), Rr = sbR(f) + lift;
          const slope = 12 * Math.pow(1 - t, 0.5) / (f1 - f0) - (sbR(f + 1) - sbR(f - 1)) / 2;
          const n = FD(slope, Math.sin(ar), Math.cos(ar) / SB_EU);
          const ring = 0.045 * Math.sin(t * 15 + Math.abs(th) * 0.02 + i) * (1 - t * 0.5);
          let v = lit(n, 1.2) + ring + (a === 0 ? 0.3 : a === 1 ? 0.05 : 0) + (b === NT || b === 0 ? 0.08 : 0) - 0.1 * smooth((t - 0.6) / 0.4) - (a > 1 ? 0.07 * (1 - t) : 0);
          if (broken) v -= 0.05;
          row.push({ p: FW(f, Rr * Math.sin(ar), sbU(f) + Rr * Math.cos(ar) * SB_EU), v, f, th });
        }
        V.push(row);
      }
      const regrowing = gone.has(i) ? grow : 1;
      const cut = b => (0.52 + 0.34 * hash2(b >> 1, i, 53) - 0.3 * Math.exp(-Math.pow((lerp(-106, 106, b / NT) - 4) / 16, 2))) * (1 - regrowing);
      for (let a = 0; a < NF; a++) for (let b = 0; b < NT; b++) {
        if (broken && (a + 0.5) / NF < cut(b)) continue;
        const q = [V[a][b], V[a][b + 1], V[a + 1][b + 1], V[a + 1][b]];
        // the new growth's edge is lit from underneath while it grows
        const edge = broken && (a - 0.5) / NF < cut(b) ? 0.16 + (gone.has(i) ? 0.25 * grow : 0) : 0;
        M.poly(q.map(e => e.p), 'shell', { self: true, b: q.map((e, j) => e.v + (j < 2 ? edge : 0)) });
      }
      if (broken) {
        const e = V[NF - 3][16]; M.horn(e.p, FD(-0.5, 0, 0.85), FD(-1, 0, 0), (5 + 20 * grow) * S, 3.6 * S, 'shell', 2, 1.2);
        rims.push(null); return V;
      }
      for (const [b, len, r] of [[16, 25, 5.6], [21, 6, 2.4], [25, 5, 2.2], [28, 5, 2.1], [11, 6, 2.4], [7, 5, 2.2], [4, 5, 2.1]]) {
        const sp = b === 16, e = V[sp ? 1 : 0][b], ar = e.th * D2R, up = sp ? 1.7 : 0.7, out = FD(sp ? -0.45 : -0.6, Math.sin(ar) * 0.7, Math.cos(ar) * up);
        M.horn(M.add(e.p, out, sp ? -3 : -1.5), out, FD(-1, 0, sp ? 0.1 : 0.35), (len + (sp ? [0, 4, 1, -5][i] : 0)) * (sp || b > 11 && b < 25 ? 1 - 0.8 * dig : 1) * S, r * S, 'shell', sp ? 6 : 3, 1.5);
      }
      for (const a of [1, 4, 6]) for (const b of [0, NT]) { const e = V[a][b], sd = b ? 1 : -1; M.horn(e.p, FD(0, 0.25 * sd, -1), FD(0, -0.4 * sd, -1), (4 + hash2(a, i + b, 5) * 3) * S, 1.9 * S, 'shell', 2, 1.3); }
      rims.push(V[0]);
      return V;
    };
    const PL = [0, 1, 2, 3].map(plate);

    // ---- its underside, once it can be seen: two rows of pale plates over the soft body, their seams lit from inside
    const BL = ov > 20 ? sbBelly(M, W, D, lit, br, hot) : null;

    // ---- the head
    M.mass(W(28, 0, 26), HW(13, 0, -5), 13.5 * HR, 11 * HR, 'skin', 0.7);
    M.mass(W(26, 0, 18), HW(12, 0, -11), 9 * HR, 7 * HR, 'skin', 0.7);
    if (p.sac > 0.04) { const sk = p.sac; M.mass(HW(2, 0, -11 - 3 * sk), HW(17, 0, -11 - 2 * sk), (6 + 7 * sk) * HR, (4 + 4 * sk) * HR, 'skin', 0.3); M.mass(HW(5, 2, -14 - 6 * sk), HW(12, 2, -14 - 5 * sk), (3.5 + 6.5 * sk) * HR, (3 + 4.5 * sk) * HR, 'belly', -0.5); for (const cx of [1, 6, 11]) M.mass(HW(cx + 2, 7, -10 - 2 * sk), HW(cx, 7, -17 - 9 * sk), 1.3 * HR, 0.6 * HR, 'skin', -0.6); }
    M.ball(HW(19, 0, -2.5), 11 * HR, 'shell', 0.9);
    M.mass(HW(22, 0, -2), HW(39, 0, -5.5), 9.6 * HR, 6.2 * HR, 'shell', 0.9);
    for (const s of [-1, 1]) M.mass(HW(18, s * 7.2, 3.2), HW(31, s * 6, 0.4), 3.6 * HR, 2.2 * HR, 'shell', 1.3);
    const beak = M.horn(HW(41, 0, -5), HD(1, 0, -0.3), HD(-0.15, 0, -1), 14 * HR, 5.2 * HR, 'horn', 5, 1.5);
    const hinge = [16, -10], tip = [37, -15.5 - jw * 10];
    M.mass(HW(20, 0, -10), HW(36, 0, -11.5 - jw * 4.5), 5.4 * HR, 3.6 * HR, 'mouth', 0);
    M.mass(HW(hinge[0], 0, hinge[1]), HW(tip[0], 0, tip[1]), 6.2 * HR, 3.9 * HR, 'shell', 0.9);
    M.mass(HW(hinge[0] - 2, 0, hinge[1] - 4), HW(tip[0] - 9, 0, tip[1] - 3), 5 * HR, 3 * HR, 'skin', 0.7);
    M.horn(HW(tip[0], 0, tip[1] + 1.5), HD(0.55, 0, 0.85), HD(-0.4, 0, 1), 8.5 * HR, 3.1 * HR, 'horn', 4, 1.5);
    // (2026-12-28: a snapping turtle has a beak and no teeth: the two hooks above are all of it)
    for (const s of [-1, 1]) {
      M.horn(HW(16, s * 7.6, 4.5), HD(-0.75, s * 0.45, 0.5), HD(-1, 0, 0.25), (s > 0 ? 16 : 6) * HR, 3.7 * HR, 'horn', s > 0 ? 4 : 2, 1.5);
      M.horn(HW(10, s * 5.5, 7), HD(-0.8, s * 0.3, 0.5), HD(-1, 0, 0.3), 10 * HR, 3 * HR, 'shell', 3, 1.4);
      M.horn(HW(14, s * 9.4, -8), HD(-0.8, s * 0.55, -0.15), HD(-1, 0, 0.3), 9 * HR, 2.6 * HR, 'horn', 3, 1.4);
    }
    M.horn(HW(8, 0, 9), HD(-0.7, 0, 0.7), HD(-1, 0, 0.2), 11 * HR, 3.2 * HR, 'shell', 3, 1.4);

    // ---- the legs: each foot planted on the floor where it was put (stepping by the distance walked and
    // the angle turned), the knee found by IK, bowed out and forward; raised feet go with the body
    const tw = (p.yaw || 0) / SB_TWIST, E = 2 * SB_STRIDE * 0.75, sideY = [-sy, cy];
    const upF = smooth(clamp(((p.rear || 0) - 6) / 8, 0, 1)), upH = smooth(clamp(p.hop || 0, 0, 1)), tk = smooth(clamp(p.tuck || 0, 0, 1));
    for (const L of SB_LEGS) {
      const st = sbStep(R.c - L.o), ts = sbTurnStep(tw - L.o), fyaw = ts.n * SB_TWIST * D2R;
      const lf = L.foot[0] + st.k * E + (L.front ? (p.fdx || 0) : 0);
      let foot = rot([lf, L.foot[1], SB_ANK + 10 * Math.max(st.lift, ts.lift)], fyaw), fwd = rot([1, 0, 0], fyaw);
      const up = L.front ? Math.max(upF, upH) : upH;          // (the wheel: all four feet leave the floor as it turns)
      if (up > 0) {
        const cw = p.claw || 0, rp = L.front ? body(40 + cw * 12, L.s * (24 + cw * 8), 2 + cw * 4) : body(-30, L.s * 30, 6);
        const rq = rot(rp, Y), rd = rot(bdir(1, 0, L.front ? -0.3 - cw * 0.5 : -0.6), Y);
        foot = foot.map((v, j) => lerp(v, rq[j], up)); fwd = fwd.map((v, j) => lerp(v, rd[j], up));
      }
      if (tk > 0) {          // tucked: the foot drawn up against the underside of the shell
        const rq = rot(body(L.hip[0] + (L.front ? 6 : -4), L.s * 17, 9), Y), rd = rot(bdir(L.front ? 0.6 : -0.6, L.s * 0.5, -0.5), Y);
        foot = foot.map((v, j) => lerp(v, rq[j], tk)); fwd = fwd.map((v, j) => lerp(v, rd[j], tk));
      }
      if (air > 0) {          // rolled over: the leg stands out from its belly, swinging and bending on its own
        const li = SB_LEGS.indexOf(L), kk = p['k' + li] || 0, lm = p.limb || 0, out = L.front ? 1 : -1;
        const rq = rot(body(L.hip[0] + out * (5 + 5 * lm) + 15 * kk, L.s * (25 + 5 * lm - 5 * Math.abs(kk)), 24 - (lm < 0 ? 27 + 13 * lm : 27 + 11 * lm)), Y);
        const rd = rot(bdir((L.front ? 0.55 : 0.25) + 0.5 * kk, L.s * 0.3, -0.75 + 0.35 * Math.max(0, -lm)), Y);
        foot = foot.map((v, j) => lerp(v, rq[j], air)); fwd = fwd.map((v, j) => lerp(v, rd[j], air));
      }
      const hip = rot(body(...L.hip), Y);
      // IK: thigh and shin, bent out to the side and a little forward and up
      let d = [foot[0] - hip[0], foot[1] - hip[1], foot[2] - hip[2]], Ld = Math.hypot(...d);
      const Lmax = SB_L1 + SB_L2 - 0.5;
      if (Ld > Lmax) { foot = hip.map((v, j) => v + d[j] * Lmax / Ld); d = d.map(v => v * Lmax / Ld); Ld = Lmax; }
      const dn = d.map(v => v / Ld), a = (SB_L1 * SB_L1 - SB_L2 * SB_L2 + Ld * Ld) / (2 * Ld), h = Math.sqrt(Math.max(0, SB_L1 * SB_L1 - a * a));
      const bf = rot([1, 0, 0], Y);
      let hint = [sideY[0] * L.s * 1 + bf[0] * 0.35, sideY[1] * L.s * 1 + bf[1] * 0.35, 0.5];
      if (air > 0) { const bh = rot(bdir(L.front ? 0.45 : -0.35, L.s, 0.25), Y); hint = hint.map((v, j) => lerp(v, bh[j], air)); }
      const dot = hint[0] * dn[0] + hint[1] * dn[1] + hint[2] * dn[2];
      hint = hint.map((v, j) => v - dot * dn[j]); const hl = Math.hypot(...hint) || 1;
      const knee = hip.map((v, j) => v + dn[j] * a + hint[j] / hl * h);
      const HP = Wg(hip), KN = Wg(knee), AN = Wg(foot), toe = Wg([foot[0] + fwd[0] * 9, foot[1] + fwd[1] * 9, Math.max(SB_ANK - 2.2, foot[2] - 2 + fwd[2] * 9)]);
      M.mass(HP, KN, 12 * S, 8.6 * S, 'skin', 0.5);
      M.mass(KN, AN, 8.4 * S, 7.6 * S, 'skin', 0.5);
      M.mass(Wg([foot[0] - fwd[0] * 3, foot[1] - fwd[1] * 3, foot[2] - 1.4]), toe, 7.6 * S, 6.4 * S, 'skin', 0.5);
      const out = M.norm(scr([sideY[0] * L.s * 0.7 - bf[0] * 0.6, sideY[1] * L.s * 0.7 - bf[1] * 0.6, 0.4]));
      M.horn(M.add(KN, out, 4), out, M.norm(scr([-bf[0], -bf[1], 0.2])), 9 * S, 2.6 * S, 'shell', 3, 1.5);
      const fs = [-fwd[1], fwd[0]];
      for (let j = -1; j <= 1; j++) {
        const cd = M.norm(scr([fwd[0] + fs[0] * j * 0.32, fwd[1] + fs[1] * j * 0.32, fwd[2] * 1 + 0.1 - (up > 0.5 ? 0.3 : 0)]));
        M.horn(Wg([foot[0] + fwd[0] * 9 + fs[0] * j * 4.6, foot[1] + fwd[1] * 9 + fs[1] * j * 4.6, Math.max(4, foot[2] - 3 + fwd[2] * 9)]), cd, M.norm(scr([0, 0, -1])), 9.5 * S, 3 * S, 'horn', 3, 1.5);
      }
    }

    // ---- the tail: lifted, swung sideways about its root, and laid along the floor where it would go
    // through it (rearing, it props the body up)
    const tl = (p.tail || 0) * (1 - smooth(clamp(p.tuck || 0, 0, 1))), ts = ((p.tsw || 0) + (p.drag || 0) * 1.2 + smooth(clamp(p.tuck || 0, 0, 1)) * 125) * D2R;
    const TP0 = [[-56, 0, 27], [-68, 3, 22 + tl * 4], [-79, 6, 16 + tl * 10], [-89, 8, 11 + tl * 17], [-98, 9, 10 + tl * 24], [-106, 9, 13 + tl * 30]], TR = [12, 10, 8, 6.4, 5.4, 5];
    const TPq = TP0.map((q, i) => {
      const k = i / 5, a = ts * (0.4 + 0.6 * k), df = q[0] + 56, f = -56 + df * Math.cos(a) - q[1] * Math.sin(a), s = df * Math.sin(a) + q[1] * Math.cos(a);
      const b = body(f, s, ov ? lerp(q[2], 2 * SB_AX - q[2], smooth(clamp((ov - 50) / 90, 0, 1))) : q[2]); b[2] = Math.max(b[2], TR[i] * 0.85); return rot(b, Y);
    });
    for (let i = 0; i < 5; i++) {
      M.mass(Wg(TPq[i]), Wg(TPq[i + 1]), TR[i] * S, TR[i + 1] * S, 'skin');
      if (i > 0 && i < 4) { const q = TPq[i]; M.ball(Wg([q[0], q[1], q[2] + TR[i] * 0.55 * R.oc]), TR[i] * 0.74 * S, 'shell', 1); if (ov < 100) M.horn(Wg([q[0], q[1], q[2] + TR[i] * 1.05 * R.oc]), D(-0.5, 0, 0.85), D(-1, 0, 0), (11 - i * 2) * S, 2.6 * S, 'shell', 3, 1.5); }
    }
    // the club: two fused lobes of shell, studded, carried on along the tail's last joint
    const t5 = TPq[5], t4 = TPq[4], td = [t5[0] - t4[0], t5[1] - t4[1], t5[2] - t4[2]], tdl = Math.hypot(...td) || 1, tu = td.map(v => v / tdl);
    const cb = [t5[0] + tu[0] * 5, t5[1] + tu[1] * 5, Math.max(9, t5[2] + 2 + tu[2] * 5)];
    const side = [-tu[1], tu[0]];
    M.ball(Wg([cb[0] + side[0] * 3, cb[1] + side[1] * 3, cb[2]]), 9.4 * S, 'shell', 1.2);
    M.ball(Wg([cb[0] + tu[0] * 3 - side[0] * 4, cb[1] + tu[1] * 3 - side[1] * 4, cb[2] + 3]), 8.2 * S, 'shell', 1.2);
    for (const dd of [[0.6, 0.5, 0.6], [0.9, -0.2, 0.3], [0.2, -0.3, 1], [0.7, 0.6, -0.3]]) {
      const v = M.norm(scr([tu[0] * dd[0] + side[0] * dd[1], tu[1] * dd[0] + side[1] * dd[1], dd[2]]));
      M.horn(M.add(Wg([cb[0] + tu[0], cb[1] + tu[1], cb[2] + 1]), v, 7.5 * S), v, v, 4.5 * S, 3 * S, 'shell', 2, 1.5);
    }
    M.flush(1.1);

    // ================================================================ details
    const SR = K.R.shell, KR = K.R.skin;
    for (const s of [-1, 1]) {
      const e = HW(27, s * 8.6, -3);
      if (M.face(HD(0.35, s, 0.1)) < -0.05 || !M.dot(e, K.C.eyeP, 3)) continue;
      M.dot(M.add(e, { x: -1, y: 0, u: 0 }), K.C.eyeP, 3); M.dot(M.add(e, { x: 0, y: 0, u: -1 }), SB.vein[2], 3); M.dot(M.add(e, { x: -1, y: 0, u: -1 }), SB.vein[2], 3);
      M.dot(M.add(e, { x: 1, y: 0, u: 0 }), SB.vein[1], 3); M.dot(M.add(e, { x: -2, y: 0, u: 0 }), SB.vein[1], 3);
      for (let k = -2; k <= 1; k++) M.dot(M.add(e, { x: k, y: 0, u: 1 }), SR[0], 3);
      M.glow(e, 5 * S, 0.55 + 0.3 * hot, K.C.glow);
    }
    for (let k = 0; k < 12; k++) {
      const f = 16 + hash2(k, 1, 131) * 20, a = (-10 + hash2(k, 2, 131) * 75) * D2R, r = (f < 22 ? 11 : lerp(9.6, 6.2, (f - 22) / 17)) + 0.4, Lk = 2 + hash2(k, 3, 131) * 4;
      const at = ff => HW(ff, r * Math.sin(a), (f < 22 ? -2.5 : -2 - (ff - 22) * 0.2) + r * Math.cos(a));
      M.line(at(f), at(f + Lk), SR[hash2(k, 4, 131) < 0.45 ? 5 : 1], 1.6, true);
    }
    M.glow(HW(27, 2, -12 - jw * 3), (4 + jw * 4) * S, 0.2 + 0.25 * jw + 0.25 * hot, K.C.glow);
    for (let k = 0; k < 5; k++) M.dot(HW(22 + k * 2.6, 4.6, -11.5 - jw * (1 + k * 0.9)), SB.vein[k < 2 ? (jw > 0.6 || hot > 0.7 ? 3 : 2) : k < 4 ? 1 : 0], 2.5);

    if (BL) sbBellyLight(M, BL, K, hot, S);

    for (let i = 0; i < 4; i++) {
      const bare = (gone.has(i) && grow < 1) || fl > 0.35, fm = segF[i], f0 = SB_SEG[i][0], f1 = SB_SEG[i][1];
      if (!bare) continue;
      for (const [fa, c] of [[f0 + 2.5, 2], [fm + 1, 1]]) {
        let prev = null;
        for (let th = -30; th <= 104; th += 6) {
          const cur = onSeg(i, fa + Math.sin(th * 0.11 + i) * (c === 2 ? 0.8 : 2.4), th, 0.7);
          if (prev) M.line(prev, cur, SB.vein[c === 2 ? (th > 10 && th < 70 ? 2 : 1) : (th > 20 && th < 56 ? 1 : 0) + (hot > 0.8 ? 1 : 0)], 1.3);
          prev = cur;
        }
      }
      for (let k = 0; k < 4; k++) {
        let f = lerp(f0 + 4, f1 - 5, hash2(k, i, 61)), th = -18 + hash2(k, i, 62) * 80, prev = onSeg(i, f, th);
        for (let n = 0; n < 3; n++) {
          f += (hash2(k * 7 + n, i, 63) - 0.5) * 5; th += 5 + hash2(k * 7 + n, i, 64) * 6;
          const cur = onSeg(i, f, th);
          M.line(prev, cur, SB.vein[(k % 2) + (hot > 0.8 ? 1 : 0)], 1.3);
          prev = cur;
        }
      }
      for (let k = 0; k < 3; k++) M.dot(onSeg(i, lerp(f0 + 5, f1 - 4, hash2(k, i, 71)), -12 + hash2(k, i, 72) * 40), SB.vein[3], 1.3);
      const g = onSeg(i, fm, 34, 2);
      if (M.seen(g, 3)) M.glow(g, 15 * S, 0.2 + 0.3 * hot, K.C.glow);
    }

    for (let i = 0; i < 4; i++) {
      const rim = rims[i], V = PL[i];
      if (!rim) {
        for (let k = 0; k < 4; k++) { const b = 6 + k * 6, a = NF - 1 - (k % 2); M.line(M.add(V[a][b].p, D(0, 0, 1), 0.4), M.add(V[Math.max(0, a - 2)][b + 1].p, D(0, 0, 1), 0.4), SB.vein[k % 2 ? 1 : 0], 1.2); }
        continue;
      }
      for (let b = 0; b < NT; b++) {
        const th = rim[b].th;
        M.line(M.add(rim[b].p, D(0, 0, 1), 0.5), M.add(rim[b + 1].p, D(0, 0, 1), 0.5), SR[th > -34 && th < 44 ? 6 : Math.abs(th) < 80 ? 5 : 4], 1.6);
      }
      for (let k = 0; k < 9; k++) {
        const a = 1 + Math.floor(hash2(k, i, 81) * (NF - 2)), b = Math.floor(hash2(k, i, 82) * (NT - 4)), n = 2 + Math.floor(hash2(k, i, 83) * 3);
        const light = V[a][b].v > 0.42 && hash2(k, i, 84) < 0.35;
        for (let j = 0; j < n; j++) M.line(M.add(V[a][b + j].p, D(0, 0, 1), 0.4), M.add(V[a][b + j + 1].p, D(0, 0, 1), 0.4), light ? SR[5] : SR[0], 1.4);
      }
      for (let k = 0; k < 2; k++) {
        const b = 2 + Math.floor(hash2(k, i, 91) * (NT - 4)), a0 = Math.floor(hash2(k, i, 92) * 3);
        for (let a = a0; a < a0 + 3; a++) M.line(M.add(V[a][b + (a % 2)].p, D(0, 0, 1), 0.4), M.add(V[a + 1][b + ((a + 1) % 2)].p, D(0, 0, 1), 0.4), SR[0], 1.4);
      }
      // light leaking from the joint behind each lifted edge: dim at rest, blazing when it is hot
      if (i < 3) for (let b = 4; b < NT - 1; b++) {
        const h = hash2(b, i, 99);
        if (h < 0.5 - 0.45 * Math.min(1, hot)) continue;
        M.dot(M.add(rim[b].p, D(-1, 0.1, -0.45), 2.2), SB.vein[hot > 0.5 ? (h > 0.8 || hot > 0.95 ? 3 : 2) : h > 0.86 ? 1 : 0], 6);
      }
      if (i < 3 && hot > 0.6) { const g = M.add(rim[8].p, D(-1, 0, 0.2), 2); if (M.seen(g, 4)) M.glow(g, 10 * S, 0.25 * (hot - 0.5), K.C.glow); }
    }

    prPart(); prNoRim();
    for (let i = 0; i < 4; i++) {
      const V = PL[i], whole = !(gone.has(i) && grow < 1);
      for (let k = 0; k < (whole ? 22 : 8); k++) {
        const a = Math.floor(hash2(k, i, 101) * NF), off = whole ? 0 : Math.floor(hash2(k, i, 106) * 10), far = k % 2, e = V[whole ? a : NF - 1][far ? off : NT - off];
        M.hair(M.add(e.p, D(0, 0, -1), 0.5), hang((hash2(k, i, 102) - 0.6) * 0.5, far ? -0.25 : 0.25, -1), (4 + hash2(k, i, 103) * 8) * S, SB.weed, 0.25 + hash2(k, i, 104) * 0.6, k % 3 ? 1 : 2, 0.03, 2.5);
      }
    }
    for (let k = 0; k < 30; k++) {
      const th = (-40 + hash2(k, 1, 111) * 160) * D2R, q = W(37 + hash2(k, 2, 111) * 3, Math.sin(th) * 15, 26 + Math.cos(th) * 14);
      M.hair(q, hang(0.9, Math.sin(th) * 0.5, Math.cos(th) * 0.5 - 0.2), (4 + hash2(k, 3, 111) * 7) * S, SB.weed, 0.3 + hash2(k, 4, 111) * 0.6, k % 3 ? 1 : 2, 0.07, 3);
    }
    for (let k = 0; k < 7; k++) M.hair(HW(10 + k * 1.6, 3 + hash2(k, 5, 2) * 3, -17), HD(-0.2, 0.2, -1), (3 + hash2(k, 6, 2) * 5) * S, SB.weed, 0.3 + hash2(k, 7, 2) * 0.5, 1, 0.02, 2.5);
    for (let i = 1; i < 5; i++) for (let k = 0; k < 4; k++) {
      const q = TPq[i];
      M.hair(Wg([q[0] + k * 2 - 3, q[1] + 3, q[2] - TR[i] * 0.6]), M.norm(scr([0.3, 0.3, -1])), (3 + hash2(i, k, 121) * 4) * S, SB.weed, 0.3 + hash2(k, i, 122) * 0.5, 1, 0.03, 2.5);
    }
    for (let k = 0; k < 4; k++) {
      let prev = null;
      for (let th = -20; th <= 120; th += 14) {
        const a = th * D2R, t = 0.25 + k * 0.2, c = M.mix(W(28, 0, 26), HW(15, 0, -5), t), r = lerp(13.5, 11, t) * S + 0.4;
        const cur = M.add(c, D(0.15, Math.sin(a), Math.cos(a)), r);
        if (prev) M.line(prev, cur, KR[th < 50 ? 1 : 0], 1.5, true);
        prev = cur;
      }
    }
    M.dot(beak, K.R.horn[6], 2.5);
    prPart();
    sprKeep(st, true, o.tint, '#ffd6a8');
  },
};

// its numbers: heavy, upright, sea green to white, a black line
NUM_STYLE.shellbeast = { slant: -0.06, bold: true, line: '#020a08', drop: '#06302a', fill: ['#ffffff', '#d8fff2', '#8af0d0', '#2ac0a0', '#0c6a5a'] };

// (its moves, kit and fights are in js/shellbeast-moves.js, which the checks load too)

// ---- its water (Brine shot and Maelstrom). Dark sea water lit from inside with its own sea green, drawn
// in whole pixels with see-through in quarter steps; every piece is one body of water that comes from
// something it does (its throat, its spinning shell), never loose specks.
const SBW = ['#020c0b', '#062a25', '#0d4d42', '#1d7c68', '#3ec4a2', '#a8f5de', '#f0fffa'];
const sbQ = (q, a) => { q.globalAlpha = Math.max(0, Math.min(1, Math.round(a * 4) / 4)); };
const sbPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a ball of water, lit from the upper left, a light in its middle; its edge wobbles a little, 12 times a second
function sbBall(q, x, y, R, f, seed) {
  const r0 = Math.ceil(R + 2);
  for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) {
    const a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), rr = R * (1 + 0.1 * Math.sin(3 * a + f * 1.7 + seed) + 0.06 * Math.sin(5 * a - f * 2.3));
    if (d > rr) continue;
    const lit = (-dx - dy) / (R * 1.41), edge = d > rr - 1.2, core = d < R * 0.35;
    const c = edge ? SBW[1] : core ? SBW[4] : lit > 0.55 && d > R * 0.45 ? SBW[5] : lit > 0.1 ? SBW[3] : SBW[2];
    sbPx(q, x + dx, y + dy, c);
  }
  sbPx(q, x - Math.round(R * 0.45), y - Math.round(R * 0.5), SBW[6]);
}
// The ball of water at its best (the gather and the shot): never round, its skin heaving where lumps of water
// press out from inside; dark currents crawl across it and slide along themselves; it lights itself, in bands
// that swirl from its middle out and brighten with each beat (swell); tendrils of water lash out of it, curl,
// and are dragged back under.
function sbOrb(q, X, Y, R, tk, swell, seed, tendrils) {
  if (R < 1) return;
  const t = tk / 18, rotY = t * 1.6 + seed, rotX = 0.5 + 0.3 * Math.sin(t * 0.7);
  const P3 = (lon, lat, r) => { // a point on (or off) the ball, turned: lon about the up axis, then tipped toward us
    let x = Math.cos(lat) * Math.cos(lon + rotY), z = Math.cos(lat) * Math.sin(lon + rotY), y = Math.sin(lat);
    const y2 = y * Math.cos(rotX) - z * Math.sin(rotX), z2 = y * Math.sin(rotX) + z * Math.cos(rotX);
    return [X + x * r, Y - y2 * r, z2];
  };
  // lumps of water rolling round under its skin, pressing it out where they pass
  const L = [0, 1, 2, 3, 4, 5].map(k => { const p = P3(k * 2.4 + t * (k % 2 ? 0.9 : -0.7), Math.sin(k * 1.9 + t * 1.1) * 0.9, 1); return { a: Math.atan2(p[1] - Y, p[0] - X), z: p[2], p: 0.5 + 0.5 * Math.sin(t * 3.3 + k * 2.1) }; });
  for (let y = Math.floor(Y - R * 1.5); y <= Y + R * 1.5; y++) for (let x = Math.floor(X - R * 1.5); x <= X + R * 1.5; x++) {
    const dx = (x + 0.5 - X) / R, dy = (y + 0.5 - Y) / R, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let e = 1 + 0.07 * Math.sin(a * 3 + t * 9 + seed) + 0.05 * Math.sin(a * 5 - t * 12.6 + seed * 2), bulge = 0;
    for (const l of L) if (l.z > -0.3) { const b = l.p * 0.22 * Math.pow(Math.max(0, Math.cos(a - l.a)), 8); e += b; bulge = Math.max(bulge, b * 4 * Math.max(0, 1 - Math.abs(d - 0.85) * 3)); }
    if (d > e) continue;
    const v = 1.02 - d / e * 0.72 + Math.sin(a * 3 + d * 6 - t * 7.2) * 0.12 + Math.sin(a * 5 - d * 4 + t * 4.9) * 0.08 + swell * 0.3 + (-dx - dy) * 0.06 + bulge * 0.4;
    sbPx(q, x, y, d > e - 1.2 / R ? SBW[1] : SBW[clamp(Math.floor(v * 6.4), 2, 6)]);
  }
  // currents of deep water wrapped round it, each sliding along itself and writhing; what is round the back is hidden
  for (let k = 0; k < (R > 8 ? 7 : 4); k++) {
    const lat0 = Math.sin(k * 2.3) * 1.1, a0 = k * 2.1 + t * (2.3 + (k % 3) * 0.9) * (k % 2 ? 1 : -1), tilt = (k * 0.9) % 1.6 - 0.8;
    let prev = null;
    for (let i = 0; i <= 14; i++) {
      const g = i / 14, lon = a0 + g * 2.6, lat = lat0 * Math.cos(lon * 0.5 + tilt) + Math.sin(t * 12 + k * 1.3 + i * 0.7) * 0.12;
      const P = P3(lon, lat, R * (1.0 + 0.06 * Math.sin(t * 9 + i + k))), w = Math.max(0.6, R * 0.1 * Math.sin(Math.PI * (i + 1) / 16));
      if (P[2] > 0.05 && prev && prev[2] > 0.05) {
        const n = Math.ceil(Math.hypot(P[0] - prev[0], P[1] - prev[1]));
        for (let j = 0; j <= n; j++) { const cx = lerp(prev[0], P[0], j / Math.max(1, n)), cy = lerp(prev[1], P[1], j / Math.max(1, n)); q.fillStyle = SBW[0]; q.fillRect(Math.round(cx - w * 0.5), Math.round(cy - w * 0.5), Math.max(1, Math.round(w)), Math.max(1, Math.round(w))); }
        if (w > 1.1) sbPx(q, P[0], P[1] - w * 0.5, SBW[3]);
      }
      prev = P;
    }
  }
  sbPx(q, X - Math.round(R * 0.45), Y - Math.round(R * 0.5), SBW[6]); sbPx(q, X - Math.round(R * 0.45) + 1, Y - Math.round(R * 0.5), SBW[5]);
  if (!tendrils || R < 5) return;
  // drops flung round it on their own orbits, passing behind it and out again
  for (let k = 0; k < 9; k++) {
    const P = P3(k * 0.7 + t * (3.5 + (k % 3)), Math.sin(k * 1.7) * 0.8, R * (1.35 + 0.35 * hash2(k, 1, seed)));
    if (P[2] < 0 && Math.hypot(P[0] - X, P[1] - Y) < R) continue;
    sbPx(q, P[0], P[1], P[2] > 0 ? SBW[5] : SBW[3]); if (k % 3 === 0) { sbPx(q, P[0] + 1, P[1], SBW[3]); sbPx(q, P[0], P[1] + 1, SBW[2]); }
  }
  // tendrils lashing out of it, curling, dragged back under
  for (let k = 0; k < 4; k++) {
    const out = Math.sin(t * 5 + k * 2.2 + seed); if (out < 0.15) continue;
    const a = k / 4 * TAU + seed + Math.sin(t * 2.3 + k * 2) * 0.6, len = R * (0.4 + out * 0.8), curl = (k % 2 ? 1 : -1) * (0.9 + 0.4 * Math.sin(t * 7 + k));
    for (let s2 = 0; s2 <= 1; s2 += 0.05) {
      const aa = a + curl * s2 * s2, rr = R * 0.9 + len * s2, px = X + Math.cos(aa) * rr, py = Y + Math.sin(aa) * rr * 0.85, w = (1 - s2) * (1.3 + R * 0.1);
      q.fillStyle = SBW[1]; q.fillRect(Math.round(px - w - 0.5), Math.round(py - w - 0.5), Math.round(w * 2) + 1, Math.round(w * 2) + 1);
      if (w > 0.9) { q.fillStyle = s2 > 0.5 ? SBW[4] : SBW[3]; q.fillRect(Math.round(px - w + 0.5), Math.round(py - w + 0.5), Math.max(1, Math.round(w * 2) - 1), Math.max(1, Math.round(w * 2) - 1)); }
    }
  }
}
// THE BALL as the user's reference draws it: a clear bubble of sea water, glassy and round. A dark rim, a bright
// ring just inside it, a deep see-through middle that the light swirls in, a pale crescent of shine at its top
// left, and white glints of air drifting inside. Crescent wisps of water run round it on their own paths, in
// front and behind; on each beat (ph near 0) a white star flashes in its heart. While it's still in the jaws
// (mx, my given) a thin stream of water joins it to the mouth.
function sbBubble(q, X, Y, R, tk, swell, seed, ph, mx, my) {
  if (R < 1) return;
  const t = tk / 18, wob = a => 1 + 0.035 * Math.sin(a * 3 + t * 8 + seed) + 0.025 * Math.sin(a * 2 - t * 6);
  const wisps = (back) => {          // crescents round it, each on a tilted orbit
    for (let k = 0; k < 4; k++) {
      const tilt = -0.9 + k * 0.6, rr = R * (1.3 + 0.1 * k), sp = (2.6 + k * 0.5) * (k % 2 ? 1 : -1), a0 = t * sp + k * 1.7, span = 1.0 + 0.3 * Math.sin(t * 2 + k);
      for (let i = 0; i <= 24; i++) {
        const g = i / 24, a = a0 + span * g, z = Math.sin(a);
        if ((z < 0) !== back) continue;
        const px = X + Math.cos(a) * rr, py = Y + Math.sin(a) * rr * 0.35 + Math.cos(a) * rr * tilt * 0.6, w = 2.4 * Math.sin(Math.PI * g) * (R / 15);
        if (w < 0.6 || Math.hypot(px - X, py - Y) < R * 0.97) continue;          // only where they pass outside its edge
        sbQ(q, back ? 0.5 : 1);
        q.fillStyle = SBW[1]; q.fillRect(Math.round(px - w * 0.6), Math.round(py - w), Math.max(1, Math.round(w * 1.2)), Math.max(1, Math.round(w * 2)));
        if (w > 1.1) { q.fillStyle = back ? SBW[3] : g > 0.55 ? SBW[5] : SBW[4]; q.fillRect(Math.round(px - w * 0.6 + 0.5), Math.round(py - w + 1), Math.max(1, Math.round(w * 1.2) - 1), Math.max(1, Math.round(w * 2) - 2)); }
      }
    }
    sbQ(q, 1);
  };
  if (R > 5) wisps(true);
  if (mx !== undefined) {          // the stream from its jaws
    const n = Math.ceil(Math.abs(mx - X));
    for (let i = 0; i <= n; i++) { const g = i / n, x = lerp(mx, X + R * 0.95, g), y = lerp(my, Y, g) + Math.sin(g * 9 - t * 14) * 0.8, w = 0.7 + 1.1 * g;
      q.fillStyle = SBW[2]; q.fillRect(Math.round(x), Math.round(y - w), 1, Math.round(w * 2) + 1); q.fillStyle = SBW[5]; q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  }
  // drawn like the beast itself: a dark body of water (its flesh tones), built of strokes that swirl round it,
  // bright like its veins where they catch the light; a ragged edge with spray standing off it; hard lit tips
  // its own flesh and vein colours, so it reads as part of it: near-black body, vein-teal strokes
  const BW = ['#020807', '#061d19', '#0a2c26', '#0f4238', '#1f8a72', '#3ee0b8', '#b8ffe8'];
  const tq = Math.floor(t * 6);
  for (let y = Math.floor(Y - R * 1.25); y <= Y + R * 1.25; y++) for (let x = Math.floor(X - R * 1.25); x <= X + R * 1.25; x++) {
    const dx = (x + 0.5 - X) / R, dy = (y + 0.5 - Y) / R, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const ai = Math.floor((a + Math.PI) / TAU * R * 2.2), rag = hash2(ai, tq, seed) > 0.72 ? 0.05 + 0.12 * hash2(ai, tq + 9, seed) : 0;
    const e = wob(a) + rag;
    if (d > e) continue;
    const r = d / e, lit = clamp((-dx * 0.7 - dy * 0.9) / Math.max(0.2, d) * 0.5 + 0.5, 0, 1) * clamp(d * 1.4, 0, 1);   // lit from the top left
    if (r > 1 - 1.2 / R) {                                                            // the outline, broken where the light catches it
      sbPx(q, x, y, lit > 0.72 && hash2(x >> 1, y, seed) > 0.35 ? BW[6] : BW[0]); continue;
    }
    if (r > 1 - 2.3 / R) { sbPx(q, x, y, lit > 0.6 ? BW[5] : lit > 0.3 ? BW[4] : BW[1]); continue; }   // a lit rim, only on the lit side
    // strokes: short dashes following a spiral that turns, each its own length, broken up by a hash
    const u = a * 2 + r * 5 - t * 5 + swell * 0.6, sid = Math.floor(u / 0.75), fr = u / 0.75 - sid, lane = Math.floor((a * 1.2 + r * 2 + t * 2) * R / 9);   // lane runs along the stroke, so each is a long dash
    const on = hash2(sid, lane, seed) > 0.3 && fr < 0.17 + 0.1 * hash2(sid, lane + 5, seed);
    let tone = r > 0.85 ? 1 : lit > 0.7 && r > 0.55 ? 3 : 2;                              // dark body, deepest at its back edge
    if (on) tone = lit > 0.62 ? 6 : lit > 0.3 ? 5 : 4;                                // its strokes, bright like its veins in the light
               // grain
    sbPx(q, x, y, BW[tone]);
  }
  sbPx(q, X - Math.round(R * 0.5), Y - Math.round(R * 0.55), BW[6]); sbPx(q, X - Math.round(R * 0.5) + 1, Y - Math.round(R * 0.55), BW[6]);   // hard glint
  sbPx(q, X - Math.round(R * 0.5), Y - Math.round(R * 0.55) + 1, BW[5]);
  for (let k = 0; k < 2; k++) {          // pockets of air drifting round inside, hard and small
    const a = t * (1.4 + k * 0.5) + k * 2.1, rr = R * (0.3 + 0.22 * k), gx = Math.round(X + Math.cos(a) * rr), gy = Math.round(Y + Math.sin(a) * rr * 0.6);
    sbPx(q, gx, gy, BW[6]); sbPx(q, gx + 1, gy, BW[5]); sbPx(q, gx, gy + 1, BW[4]); if (k === 0) sbPx(q, gx - 1, gy, BW[4]);
  }
  if (ph < 0.18 && R > 5) {          // the beat's star in its heart
    const L = R * 0.9 * (1 - ph / 0.18);
    for (let i = -Math.round(L); i <= L; i++) { const w = Math.abs(i) < L * 0.3 ? 1 : 0; q.fillStyle = Math.abs(i) < L * 0.4 ? SBW[6] : SBW[5];
      q.fillRect(Math.round(X + i), Math.round(Y) - w, 1, 1 + 2 * w); q.fillRect(Math.round(X) - w, Math.round(Y + i), 1 + 2 * w, 1);
      if (Math.abs(i) < L * 0.55) { q.fillRect(Math.round(X + i * 0.7), Math.round(Y + i * 0.7), 1, 1); q.fillRect(Math.round(X + i * 0.7), Math.round(Y - i * 0.7), 1, 1); } }
  }
  if (R > 5) wisps(false);
}
// A spike of water from (x0, y0) to its tip (x1, y1): W wide at the root, tapering to a point, its edge
// ragged, lit down the middle; z 0..1 how far through its life it is (it darkens and breaks up from the tail)
function sbSpike(q, x0, y0, x1, y1, W, z, id, soft) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy); if (len < 3 || W < 0.4) return;
  const c = dx / len, n = dy / len, pad = W + 2;
  for (let yy = Math.floor(Math.min(y0, y1) - pad); yy <= Math.max(y0, y1) + pad; yy++) for (let xx = Math.floor(Math.min(x0, x1) - pad); xx <= Math.max(x0, x1) + pad; xx++) {
    const px = xx + 0.5 - x0, py = yy + 0.5 - y0, s = px * c + py * n, v = -px * n + py * c; if (s < 0 || s > len) continue;
    const g = s / len, h = soft ? W * Math.min(1, g * 4 + 0.35) * Math.pow(Math.max(0, 1 - g), 0.45) + (hash2(Math.floor(s / 4), v > 0 ? 1 : 2, id) - 0.5) * 1 : W * Math.min(1, g * 5 + 0.25) * Math.pow(1 - g, 0.8) + (hash2(Math.floor(s / 4), v > 0 ? 1 : 2, id) - 0.5) * 2;
    const dd = Math.abs(v + Math.sin(s * 0.09 + id) * W * 0.25); if (h < 0.4 || dd > h) continue;
    if (!soft && z > 0.35 && hash2(Math.floor(s / 5), id, 21) < (z - 0.35) * 1.5 - g * 0.3) continue;
    const ee = dd / h;
    if (soft) { const top = (v + Math.sin(s * 0.09 + id) * W * 0.25) * Math.sign(n || 1) < 0; sbPx(q, xx, yy, ee > 0.78 ? SBW[1] : ee > 0.5 ? (top && z < 0.5 ? SBW[5] : SBW[3]) : SBW[z < 0.3 ? 4 : 3]); continue; }
    sbPx(q, xx, yy, SBW[clamp(Math.round((ee > 0.8 ? 1 : ee > 0.5 ? 3 : ee > 0.25 ? 5 : 6) - z * 3.4 + g * 1.2), 0, 6)]);
  }
}
// Water flung from a point: it flies in an arc and falls, a fat drop leading and a tail thinning behind it; its
// tail catches up as it goes, so it shrinks to the drop (never into loose specks). z 0..1 through its life.
function sbFling(q, X, Y, a, reach, up, W, z, grav) {
  const th = z, tt = Math.max(0, z - 0.38), pos = t => [X + Math.cos(a) * reach * t, Y + Math.sin(a) * reach * 0.75 * t - up * t + grav * t * t];
  const pts = [];
  for (let t = tt; t <= th + 1e-6; t += 0.012) { const g = (t - tt) / Math.max(0.01, th - tt), [x, y] = pos(t); pts.push([x, y, W * (0.25 + 0.75 * g * g) * (1 - z * 0.55)]); }
  const disc = (px, py, r, c) => { q.fillStyle = c; for (let dy = -Math.ceil(r); dy <= r; dy++) { const hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); q.fillRect(Math.round(px - hw), Math.round(py + dy), hw * 2 + 1, 1); } };
  for (const P of pts) if (P[2] >= 0.5) disc(P[0], P[1], P[2], SBW[1]);
  for (const P of pts) if (P[2] > 1.3) disc(P[0], P[1], P[2] - 1, z < 0.4 ? SBW[4] : SBW[3]);
  for (const P of pts) if (P[2] > 2.2) disc(P[0] + 0.5, P[1] + 0.5, P[2] * 0.4, z < 0.5 ? SBW[5] : SBW[4]);
  const H = pts[pts.length - 1]; if (H) sbPx(q, H[0] - H[2] * 0.4, H[1] - H[2] * 0.5, SBW[6]);
}
Object.assign(FX_KINDS, {
  // (the user: "i want the water ball to kind of appear similar to how thole does his energy ball ... something of
  // that caliber". From Thole's Outcry orb: it grows in beats, swelling past and settling; it is never round;
  // dark ropes crawl over it and things reach out of it and are dragged back; it lights itself in swirling
  // bands; it is squeezed before it goes.) The sea gulped up into its jaws in surges, one a beat: with each, a
  // rush of water winds up into it from round its head, the ball heaves bigger and brightens.
  sbGather(q, e, u, dt) {
    const v = e.follow, m = v && v.p ? sbMouth(v.p) : { x: 0, y: 0 }, life = e.life, tk = Math.floor(dt * 18);
    const hold = e.hold || 0, sq = e.squeeze || 0.18, grow = life - hold - sq, B = e.beats || 6;
    let size, swell = 0;
    if (dt < grow) { const n = dt / grow * B, i = Math.floor(n), f = n - i; size = (i + smooth(clamp(f * 2.4, 0, 1)) + 0.42 * Math.sin(Math.PI * clamp(f * 1.5, 0, 1))) / B; swell = Math.max(0, 1 - f * 2.5); }
    else if (dt < grow + sq) { size = 1 + 0.04 * Math.sin((dt - grow) * 30); swell = 0.6; }          // held full, trembling, just before it goes
    else if (dt < life - 0.25) { size = 0.72 + 0.05 * Math.sin(dt * 41); swell = 0.5; }          // (the jet) it pours out of it, held
    else size = 0.72 * (1 - smooth(clamp((dt - (life - 0.25)) / 0.25, 0, 1)));
    if (size <= 0.02) return;
    const R = 2 + (e.R || 15) * Math.min(1, size), x = v.x + m.x - R * 1.05 - 9, y = v.y + m.y + 2;
    if (dt < grow) {                       // this beat's rush of water, winding in
      const n = dt / grow * B, f = n - Math.floor(n), bi = Math.floor(n);
      for (let k = 0; k < 5; k++) {
        const a0 = k * TAU / 5 + bi * 1.3 + hash2(bi, k, e.seed) * 0.8, r0 = R + 26 + 16 * hash2(bi, k + 3, e.seed);
        const tail = clamp(f * 1.6 - 0.25, 0, 1), head = clamp(f * 1.6, 0, 1); if (head <= tail) continue;
        const pts = [];
        for (let s = tail; s <= head; s += 0.006) {
          const rr = lerp(r0, R * 0.8, easeIn(s)), a = a0 + s * 2.4;
          pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75 + (1 - s) * 9, 0.5 + 1.5 * Math.sin(Math.PI * (s - tail) / Math.max(0.01, head - tail)), s]);
        }
        sbQ(q, 1);          // one body: its dark skin all round first, then its water, then its lit crest
        const disc = (px, py, r, c) => { q.fillStyle = c; for (let dy = -Math.ceil(r); dy <= r; dy++) { const hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); q.fillRect(Math.round(px - hw), Math.round(py + dy), hw * 2 + 1, 1); } };
        for (const P of pts) disc(P[0], P[1], P[2], SBW[1]);
        for (const P of pts) if (P[2] > 1.2) disc(P[0], P[1], P[2] - 1, P[3] > 0.6 ? SBW[4] : SBW[3]);
        for (const P of pts) if (P[2] > 2) sbPx(q, P[0], P[1] - P[2] + 1, SBW[5]);
      }
    }
    sbBubble(q, x, y, R, tk, swell, e.seed, dt < grow ? (dt / grow * B) % 1 : 1, m.x + v.x, m.y + v.y);
  },
  // spat: a short cone of spray thrown open at its jaws, the way it goes
  sbCone(q, e, u, dt) {
    const k = clamp(dt / e.life, 0, 1), dirA = Math.atan2(e.dy, e.dx);
    for (let i = 0; i < 9; i++) {
      const h = j => hash2(i, j, e.seed), z = clamp((k - h(3) * 0.15) / 0.85, 0, 1);
      if (z <= 0 || z >= 1) continue;
      sbFling(q, e.x, e.y, dirA + (h(1) - 0.5) * 0.8, 40 + 30 * h(2), 6 * h(4), 2.4 + 1.2 * h(5), z, 40);
    }
  },
  // BRINE JET (the other way to let it go, after Thole's beam): the ball pours out of its jaws in a jet that
  // widens as it goes, a cone of water from its mouth to him: it bursts open wide, settles, and closes; its
  // middle runs white, currents slide down it, its edges are torn and run with it; it breaks on him in spray
  sbJet(q, e, u, dt) {
    const front = clamp(dt / 0.12, 0, 1), close = smooth(clamp((dt - (e.life - 0.2)) / 0.2, 0, 1)), tail = close;
    const wk = (clamp((dt - 0.02) / 0.06, 0, 1) + Math.max(0, 1 - dt / 0.3) * 0.55) * (1 - close * 0.6), tk = Math.floor(dt * 24);
    if (wk <= 0) return;
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, len = Math.hypot(dx, dy) * front, c = dx / Math.hypot(dx, dy), n = dy / Math.hypot(dx, dy), s0 = len * tail;
    const W0 = 4 * wk, W1 = 11 * wk, pad = W1 + 3;
    const xa = Math.min(e.x0, e.x0 + c * len) - pad, xb = Math.max(e.x0, e.x0 + c * len) + pad, ya = Math.min(e.y0, e.y0 + n * len) - pad, yb = Math.max(e.y0, e.y0 + n * len) + pad;
    for (let yy = Math.floor(ya); yy <= yb; yy++) for (let xx = Math.floor(xa); xx <= xb; xx++) {
      const px = xx + 0.5 - e.x0, py = yy + 0.5 - e.y0, sA = px * c + py * n, v = -px * n + py * c; if (sA < s0 || sA > len) continue;
      const g = sA / Math.max(1, Math.hypot(dx, dy)), r = lerp(W0, W1, g) * (sA > len - 6 ? Math.sqrt(Math.max(0, (len - sA) / 6)) : 1) + (hash2(Math.floor(sA / 3) - tk * 2, v > 0 ? 1 : 2, e.seed) - 0.5) * 2.5;
      if (r < 0.6 || Math.abs(v) > r) continue;
      const d = Math.abs(v) / r, cur = Math.abs(v - Math.sin(sA * 0.13 - tk * 1.1 + e.seed) * r * 0.65) < r * 0.13, cur2 = Math.abs(v + Math.sin(sA * 0.09 - tk * 0.8) * r * 0.5) < r * 0.1;
      sbPx(q, xx, yy, d > 0.85 ? SBW[1] : cur ? SBW[2] : cur2 ? SBW[3] : d > 0.6 ? SBW[3] : d > 0.32 ? SBW[4] : d > 0.14 ? SBW[5] : SBW[6]);
    }
    if (front >= 1 && close < 1) for (let i = 0; i < 12; i++) {          // it breaks on him, over and over
      const per = 0.3, ph = ((dt + i * per / 12) % per) / per, h = j => hash2(i, j + Math.floor((dt + i * per / 12) / per) * 7, e.seed);
      sbFling(q, e.x1, e.y1, Math.PI + (h(1) - 0.5) * 2.6 - 0.3, 26 + 22 * h(2), 14 + 18 * h(3), 2.6 + 1.6 * h(5), ph, 60);
    }
    for (let i = 0; i < 5; i++) { const h = j => hash2(i, j + tk, e.seed); sbFling(q, e.x0, e.y0, Math.atan2(dy, dx) + (h(1) - 0.5) * 1.6, 10 + 8 * h(2), 4, 1.6, 0.5, 30); }   // the collar of spray at its jaws
  },
  // the ball in flight, in a low arc from its jaws: the same water, with a tail stretched out behind it and a current running down it
  sbShot(q, e, u, dt) {
    const at = s => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - (e.lob ? 34 : 14) * 4 * s * (1 - s) });
    const s = clamp(dt / e.fly, 0, 1), tk = Math.floor(dt * 18), R = e.R || 9, tl = Math.max(0, s - 0.32);
    for (const pass of [0, 1, 2]) for (let k = 0; k <= 30; k++) {
      const sk = lerp(tl, s, k / 30), P = at(sk), g = k / 30, w = R * 0.95 * Math.pow(g, 0.75) + (hash2(k - tk, pass, e.seed) - 0.5) * 1.5 * (1 - g);
      if (w < 0.6) continue;
      const r = pass === 0 ? w : pass === 1 ? w - 1.2 : w * 0.38; if (r < 0.5) continue;
      const rope = pass === 2 && Math.sin(k * 0.7 - tk * 0.9) > 0.3;
      q.fillStyle = pass === 0 ? SBW[1] : pass === 1 ? (g > 0.5 ? SBW[3] : SBW[2]) : rope ? SBW[1] : SBW[4];
      sbQ(q, g < 0.25 ? 0.5 : g < 0.5 ? 0.75 : 1);
      for (let dy = -Math.ceil(r); dy <= r; dy++) { const hw = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))); q.fillRect(Math.round(P.x - hw), Math.round(P.y + dy), hw * 2 + 1, 1); }
    }
    sbQ(q, 1); const P = at(s); sbBubble(q, P.x, P.y, R, tk, 0.3, e.seed, 1);
  },
  // it bursts on him (from Thole's blast): one white flash, then spikes of water thrown out every way, most of
  // them away from the hit and up, each tapering to a point and none alike, so it never closes into a disc;
  // they cool from the tail and break up as they go; the water falls out of them and pools round his feet
  sbBurst(q, e, u, dt) {
    const k = clamp(dt / 0.48, 0, 1), X = e.x, Y = e.y;
    if (k < 0.1) for (const [sc, c] of [[1, 4], [0.78, 5], [0.58, 6]]) {
      const N = 30, rr = (e.r || 34) * 0.42 * sc * (1 - k * 6);
      for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, z0 = rr * (i % 2 ? 0.45 : 0.6 + 0.6 * hash2(i, 9, e.seed)), z1 = rr * ((i + 1) % 2 ? 0.45 : 0.6 + 0.6 * hash2(i + 1, 9, e.seed));
        q.fillStyle = SBW[c]; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + Math.cos(a0) * z0, Y + Math.sin(a0) * z0 * 0.8); q.lineTo(X + Math.cos(a1) * z1, Y + Math.sin(a1) * z1 * 0.8); q.closePath(); q.fill(); }
    }
    if (k < 1) for (let i = 0; i < 16; i++) {          // arcs of water flung from the hit, most of them on past him and up
      const h = j => hash2(i, j, e.seed), back = h(7) < 0.78, long = i % 3 === 0;
      const a = back ? Math.PI + (h(1) - 0.5) * 2.2 : (h(1) - 0.5) * 1.6, z = clamp((k - h(6) * 0.12) / 0.88, 0, 1);
      if (z <= 0 || z >= 1) continue;
      sbFling(q, X, Y, a, (e.r || 34) * (long ? 1.25 + 0.3 * h(2) : 0.7 + 0.4 * h(2)), 18 + 22 * h(3), long ? 4.5 + 1.5 * h(5) : 3 + 1.2 * h(5), z, 70 + 30 * h(4));
    }
    for (let i = 0; i < 10; i++) {          // the water falling out of it
      const t0 = 0.12 + hash2(i, e.seed, 3) * 0.15, s = dt - t0; if (s < 0) continue;
      const a = (0.55 + 0.9 * hash2(i, e.seed, 4)) * Math.PI, sp = 30 + 50 * hash2(i, e.seed, 5);
      const x = X + Math.cos(a) * (12 + sp * s), y = Math.min(e.fy - 1, Y + Math.sin(a) * 8 - 50 * s + 260 * s * s);
      if (y >= e.fy - 1) continue;
      for (let j = 0; j < 4; j++) sbPx(q, x, y - j, j === 0 ? SBW[5] : j < 2 ? SBW[3] : SBW[2]);
    }
    const pk = clamp((dt - 0.18) / 0.3, 0, 1), fade = dt < 0.7 ? 1 : Math.ceil((1 - (dt - 0.7) / (e.life - 0.7)) * 4) / 4;
    if (pk > 0 && fade > 0) {
      const rx = 8 + 26 * easeOut(pk), ry = 2 + 3.5 * easeOut(pk), cx = X - 4;
      for (let dy = -Math.ceil(ry); dy <= ry; dy++) for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2; if (d > 1) continue;
        sbQ(q, (d > 0.7 ? 0.75 : 0.5) * fade);
        sbPx(q, cx + dx, e.fy + dy, d > 0.7 ? (dy < 0 ? SBW[4] : SBW[3]) : SBW[2]);
      }
    }
    sbQ(q, 1);
  },
  // it bursts on him: a ring of water thrown out from the hit, bright at its front, that breaks into arcs;
  // what was in it falls in streaks onto the floor and spreads into a pool that goes in quarter steps
  sbSplash(q, e, u, dt) {
    const k = clamp(dt / 0.32, 0, 1), r = 4 + (e.r || 30) * easeOut(k), w = Math.max(2, Math.round(r * 0.45 * (1 - 0.6 * k))), cx = e.x + 4 - 6 * easeOut(k), cy = e.y - 4 * easeOut(k);
    if (k < 1) for (let i = 0, n = Math.ceil(r * 7); i < n; i++) {
      const a = i / n * TAU;
      if (Math.cos(a) > -0.15 - 0.35 * Math.max(0, -Math.sin(a))) continue;          // thrown out away from the hit (and up), never round him
      if (k > 0.35 && hash2(Math.floor(a * 6), e.seed, 2) < (k - 0.35) * 1.5) continue;
      const lit = Math.cos(a + 2.4) > 0.2;
      for (let d = 0; d < w; d++) {
        const rr = r - d, x = cx + Math.cos(a) * rr * (Math.cos(a) < 0 ? 1.2 : 0.8), y = cy + Math.sin(a) * rr * 0.75;
        const fr = d / w;          // a sheet of water: bright lip, then the body thinning toward the hit
        sbQ(q, fr < 0.15 ? 1 : fr < 0.5 ? 0.75 : fr < 0.8 ? 0.5 : 0.25);
        sbPx(q, x, y, d === 0 ? (lit ? SBW[6] : SBW[5]) : fr < 0.15 ? SBW[4] : fr < 0.4 ? SBW[3] : SBW[2]);
      }
    }
    sbQ(q, 1);
    for (let i = 0; i < 9; i++) {          // the water falling out of it
      const t0 = 0.08 + hash2(i, e.seed, 3) * 0.12, s = dt - t0; if (s < 0) continue;
      const a = (0.5 + hash2(i, e.seed, 4)) * Math.PI, sp = 40 + 50 * hash2(i, e.seed, 5);
      const x = cx + Math.cos(a) * (10 + sp * s) * 1.1, y = Math.min(e.fy - 1, cy + Math.sin(a) * 8 - 60 * s + 260 * s * s);
      if (y >= e.fy - 1) continue;
      for (let j = 0; j < 4; j++) sbPx(q, x, y - j, j === 0 ? SBW[5] : j < 2 ? SBW[3] : SBW[2]);
    }
    const pk = clamp((dt - 0.15) / 0.3, 0, 1), fade = dt < 0.6 ? 1 : Math.ceil((1 - (dt - 0.6) / (e.life - 0.6)) * 4) / 4;
    if (pk > 0 && fade > 0) {                // the pool round his feet
      const rx = 8 + 24 * easeOut(pk), ry = 2 + 3 * easeOut(pk);
      for (let dy = -Math.ceil(ry); dy <= ry; dy++) for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
        const d = (dx / rx) ** 2 + (dy / ry) ** 2; if (d > 1) continue;
        sbQ(q, (d > 0.7 ? 0.75 : 0.5) * fade);
        sbPx(q, cx + dx, e.fy + dy, d > 0.7 ? (dy < 0 ? SBW[4] : SBW[3]) : SBW[2]);
      }
    }
    sbQ(q, 1);
  },
  // the floor churned into a ring of water round the spinning shell: a band lit along its crests, the crests
  // running round with the spin; it grows with the spin and follows the shell
  sbChurn(q, e, u, dt) {
    const v = e.follow; if (!v) return;
    const k = smooth(clamp(dt / e.ramp, 0, 1)) * (dt > e.life - 0.5 ? Math.ceil((e.life - dt) / 0.5 * 4) / 4 : 1);
    if (k <= 0) return;
    const cx = v.x - 8, cy = v.y, rx = 30 + 42 * k, ry = 5 + 7 * k, spin = dt * dt * 4 + dt * 3;
    for (let i = 0, n = Math.ceil(rx * 6); i < n; i++) {
      const a = i / n * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, crest = Math.sin(a * 7 - spin * 6) > 0.35;
      sbQ(q, 0.75 * k + 0.25);
      const hh = Math.round(1 + 3 * k * (0.6 + 0.4 * Math.sin(a * 3 - spin * 4)));          // the wall of water, taller where it heaps
      q.fillStyle = SBW[3]; q.fillRect(Math.round(x), Math.round(y - hh), 1, hh); sbPx(q, x, y - hh, crest ? SBW[5] : SBW[4]); sbPx(q, x, y, SBW[2]);
      sbQ(q, 0.5 * k); sbPx(q, x, y + 1, SBW[1]);
    }
    sbQ(q, 0.25 * k);
    for (let dy = -Math.floor(ry) + 1; dy < ry; dy++) { const hw = rx * Math.sqrt(1 - (dy / ry) ** 2) - 1; q.fillStyle = SBW[2]; q.fillRect(Math.round(cx - hw), Math.round(cy + dy), Math.round(hw * 2), 1); }
    sbQ(q, 1);
  },
  // (the user's reference for the spin: bands of swirling water wrapped round the turning shell, front and back,
  // few and loose as it starts, thick and bright, white at their heads, at full speed.) Each band is an arc of
  // an ellipse round its middle, thick at its leading head and thinning to its tail, running round with the spin;
  // the half behind it is drawn on the floor layer (under the beast), the half in front over it.
  sbSwirl(q, e, u, dt) {
    const v = e.follow; if (!v) return;
    if (v.p && dt !== e.lt) {          // how fast it's really turning (degrees a second), smoothed
      if (e.lt !== undefined && dt > e.lt) e.spd = lerp(e.spd || 0, Math.abs(v.p.yaw - e.ly) / (dt - e.lt), 0.35);
      e.lt = dt; e.ly = v.p.yaw;
    }
    const k = Math.floor(clamp((e.spd || 0) / 1100, 0, 1) * 4) / 4;          // in quarter steps: none once it's stopped
    if (k < 0.24) return;
    const cx = v.x - 4, cy = v.y - 34, rx = 62 + 12 * k, ry = 15 + 5 * k, spin = 2.5 * dt * dt / Math.max(0.5, e.ramp) * 6 + dt * 4;
    const nb = k < 0.4 ? 2 : k < 0.75 ? 3 : 4;
    for (let pass = 0; pass < 3; pass++) for (let b = 0; b < nb; b++) {          // drawn in passes (rim, body, core), each as solid discs, so no combing
      const off = [0, 9, -10, 17][b], span = 1.3 + 1.7 * k, head = spin * (1 + b * 0.12) + b * 2.1, W = (2 + 4 * k) * (b < 2 ? 1 : 0.75), rr = 1 + b * 0.04;
      const n = Math.ceil(span * rx * 1.2);
      for (let i = 0; i <= n; i++) {
        const g = i / n, th = head - span * (1 - g), front = Math.sin(th) > 0;
        if (front !== !e.back) continue;
        const x = cx + Math.cos(th) * rx * rr, y = cy + Math.sin(th) * ry * rr + off, w = W * Math.pow(g, 0.8) * (g > 0.94 ? (1 - g) / 0.06 * 0.5 + 0.5 : 1);
        if (w < 0.6) continue;
        sbQ(q, g < 0.2 ? 0.5 : g < 0.45 ? 0.75 : 1);
        const r = pass === 0 ? w : pass === 1 ? w - 1 : w * 0.45;
        if (r < 0.5) continue;
        q.fillStyle = pass === 0 ? SBW[1] : pass === 1 ? (front ? SBW[4] : SBW[3]) : (g > 0.6 && k > 0.6 && front ? SBW[6] : SBW[5]);
        if (pass === 2 && (!front && g < 0.7)) continue;
        q.fillRect(Math.round(x - r * 0.6), Math.round(y - r), Math.max(1, Math.round(r * 1.2)), Math.max(1, Math.round(r * 2)));
      }
    }
    if (!e.back && k > 0.3) for (let j = 0; j < 8; j++) {          // short dashes of spray thrown off outside the bands
      const th = spin * 1.4 + j * 0.8, x = cx + Math.cos(th) * (rx * 1.18 + 6 * hash2(j, 1, e.seed)), y = cy + Math.sin(th) * (ry * 1.5 + 4) + (hash2(j, 2, e.seed) - 0.5) * 16;
      sbQ(q, 0.75);
      for (let s2 = 0; s2 < 5; s2++) sbPx(q, x - Math.sin(th) * s2 * 1.2, y + Math.cos(th) * s2 * 0.3, s2 < 2 ? SBW[4] : SBW[3]);
    }
    sbQ(q, 1);
  },
  // water flung off the spinning shell: sheets peeling off its two ends, curling out and falling
  sbSpray(q, e, u, dt) {
    const v = e.follow; if (!v) return;
    const k = smooth(clamp(dt / e.ramp, 0, 1)) * (dt > e.life - 0.5 ? Math.ceil((e.life - dt) / 0.5 * 4) / 4 : 1);
    if (k < 0.3) return;
    const f = Math.floor(dt * 15);
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) {
      const ph = ((f + j * 2 + (sd > 0 ? 3 : 0)) % 6) / 6, x0 = v.x - 8 + sd * (40 + 30 * k), y0 = v.y - 8;
      sbQ(q, ph < 0.5 ? 1 : ph < 0.8 ? 0.75 : 0.5);
      for (let s = 0; s < 1; s += 0.04) {          // a sheet of water peeling off: thick at its root, a bright lip, thinning to its tip
        const t = ph * 0.6 + s * 0.3, x = x0 + sd * (60 * t * k), y = y0 - 70 * t * k + 160 * t * t;
        if (y > v.y) break;
        const th = Math.max(1, Math.round((1 - s) * 5 * k));
        q.fillStyle = SBW[2]; q.fillRect(Math.round(x), Math.round(y), 1, th);
        sbPx(q, x, y, s > 0.6 ? SBW[5] : SBW[4]); if (th > 2) sbPx(q, x, y + th, SBW[1]);
      }
    }
    sbQ(q, 1);
  },
  // the wake it leaves on the floor shooting out and back: a band of churned water from home to where it struck
  sbWake(q, e, u, dt) {
    const v = e.follow; if (v) { e.lo = Math.min(e.lo === undefined ? v.x : e.lo, v.x); e.hi = Math.max(e.hi === undefined ? v.x : e.hi, v.x); }
    if (e.lo === undefined) return;
    const fade = u < 0.35 ? 1 : Math.ceil((1 - (u - 0.35) / 0.65) * 4) / 4, y = e.y;
    for (let x = Math.round(e.lo - 30); x <= e.hi + 20; x++) {
      const cell = Math.floor((x + 400) / 15), on = hash2(cell, e.seed, 2) < 0.85 - 0.4 * u; if (!on) continue;          // broken into patches of foam that thin out
      const cx = (cell + 0.5) * 15 - 400 + (hash2(cell, e.seed, 6) - 0.5) * 6, wv = 1 - Math.abs(x - cx) / (6 + 4 * hash2(cell, e.seed, 7)); if (wv <= 0) continue;
      const h = Math.max(1, Math.round((2 + 3 * hash2(cell, e.seed, 1)) * wv * (1 - u * 0.6))), crest = hash2(x, Math.floor(dt * 10), e.seed) < 0.35;
      sbQ(q, 0.5 * fade); q.fillStyle = SBW[2]; q.fillRect(x, y - 2, 1, 5);
      sbQ(q, 0.75 * fade); q.fillStyle = SBW[3]; q.fillRect(x, y - 1 - h, 1, h); sbPx(q, x, y - 1 - h, crest ? SBW[5] : SBW[4]);
    }
    sbQ(q, 1);
  },
});
['sbChurn', 'sbWake', 'sbSwirlBack'].forEach(k => FX_FLOOR.add(k));
// Cracks in the floor where it came down: dark lines forking out from the place, drawn at once, fading in steps.
FX_KINDS.sbCrack = (q, e, u, dt) => {
  const fade = dt > e.life - 1 ? Math.ceil((e.life - dt) * 4) / 4 : 1, grow = clamp(dt / 0.08, 0, 1);
  sbQ(q, fade);
  for (let k = 0; k < 9; k++) {
    let a = k / 9 * TAU + hash2(k, 1, e.seed) * 0.5, x = e.x, y = e.y, len = (18 + 26 * hash2(k, 2, e.seed)) * grow;
    for (let s2 = 0; s2 < len; s2++) {
      a += (hash2(k, s2 >> 2, e.seed + 3) - 0.5) * 0.5;
      x += Math.cos(a); y += Math.sin(a) * 0.38;
      q.fillStyle = '#0a0607'; q.fillRect(Math.round(x), Math.round(y), s2 < len * 0.4 ? 2 : 1, 1);
      if (s2 < len * 0.3) { q.fillStyle = '#3a2a36'; q.fillRect(Math.round(x), Math.round(y) + 1, 1, 1); }
      if (s2 === Math.floor(len * 0.55) && k % 2) { let b = a + 0.9, bx = x, by = y; for (let j = 0; j < len * 0.3; j++) { bx += Math.cos(b); by += Math.sin(b) * 0.38; q.fillStyle = '#0a0607'; q.fillRect(Math.round(bx), Math.round(by), 1, 1); } }
    }
  }
  sbQ(q, 1);
};
FX_FLOOR.add('sbCrack');
// Shards of a broken plate: chunks of the shell (its own iron tones) thrown up and out, turning, falling to
// the floor and lying a moment; the sea green flashes where the plate was.
FX_KINDS.sbChips = (q, e, u, dt) => {
  const SH = ['#050509', '#14151d', '#2e313d', '#4b5062', '#8f97aa'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), vx = (h(1) - 0.45) * 150, vy = -(70 + 110 * h(2)), g = 420, T = Math.min(dt, (-vy + Math.sqrt(vy * vy + 2 * g * (e.h + 10 * h(6)))) / g);
    const x = e.x + (h(3) - 0.5) * 40 + vx * T, y = e.y - e.h * (0.6 + 0.4 * h(4)) + vy * T + 0.5 * g * T * T, landed = T < dt, sz = 2 + Math.floor(h(5) * 3);
    if (landed && dt - T > 0.9) continue;
    sbQ(q, landed && dt - T > 0.6 ? 0.5 : 1);
    const turn = landed ? 0 : Math.floor(dt * 14 + i) % 2;
    q.fillStyle = SH[0]; q.fillRect(Math.round(x) - 1, Math.round(y) - 1, (turn ? sz : sz + 1) + 2, (turn ? sz + 1 : sz) + 2 - (landed ? 1 : 0));
    q.fillStyle = SH[2 + (i % 2)]; q.fillRect(Math.round(x), Math.round(y), turn ? sz : sz + 1, (turn ? sz + 1 : sz) - (landed ? 1 : 0));
    q.fillStyle = SH[4]; q.fillRect(Math.round(x), Math.round(y), turn ? 1 : sz, 1);
  }
  sbQ(q, 1);
};
ART.shellbeast.onSunder = function (V, v, e) {
  Fx.kind('sbChips', { x: v.x + 4, y: v.y, h: 46, n: 9 * e.sunder, t0: e.t + 0.02, life: 2.2, seed: 5 + e.sunder + (e.t * 10 | 0) });
  V.lights.push({ x: v.x + 4, y: v.y - 40, r: 46, col: [70, 240, 195], a: 0.3, t0: e.t + 0.02, life: 0.3 });
};
// The brine ball's water (its gathering, the spit, the ball in flight, the burst on him) is drawn in the beast's
// own flesh and vein tones, a step darker than the spin's water, so it reads as its body's work: dark water,
// vein-teal lights, hard pale tips.
const SB_DEEP = ['#020807', '#061d19', '#0a2c26', '#0f4238', '#1f8a72', '#3ee0b8', '#b8ffe8'];

FX_KINDS.sbSwirlBack = (q, e, u, dt, t) => FX_KINDS.sbSwirl(q, Object.assign(e, { back: true }), u, dt, t);
for (const k of ['sbGather', 'sbCone', 'sbShot', 'sbBurst']) {
  const f = FX_KINDS[k];
  FX_KINDS[k] = function (...a) { const keep = SBW.slice(); SBW.splice(0, 7, ...SB_DEEP); try { return f.apply(FX_KINDS, a); } finally { SBW.splice(0, 7, ...keep); } };
}

// set off by the view as its moves play (view.js asks every enemy's art for this)
ART.shellbeast.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), hy = (tv.art.hitY || 22);
  // its own voice in the moves that have no blow to carry a sound
  if (a.id === 'sbTideUp' && due('roar', a.t0 + 0.9)) { Sfx.play('sbRoar', a.t0 + 0.9 - t); V.shake = { t0: a.t0 + 1.4, amp: 1.5 }; }
  if (a.id === 'sbDeep' && due('roar', a.t0 + 0.6)) { Sfx.play('sbRoar', a.t0 + 0.6 - t); Sfx.play('sbPlates', a.t0 + 0.9 - t); V.shake = { t0: a.t0 + 0.9, amp: 2 }; }
  if (a.id === 'sbPlate') { if (due('grow', a.t0 + 0.8)) Sfx.play('sbPlates', a.t0 + 0.8 - t); if (due('lock', a.t0 + 1.72)) { Sfx.play('sbSlam', a.t0 + 1.72 - t); V.shake = { t0: a.t0 + 1.72, amp: 2 }; } if (due('roar2', a.t0 + 2.0)) Sfx.play('sbRoar', a.t0 + 2.0 - t); }
  // Tidebreak's crash (m.crash): it comes down where it reared, in front of itself
  if (a.move.crash && due('crash', a.t0 + a.move.crash)) {
    const T = a.t0 + a.move.crash, x = av.x - 58, y = av.y;
    Sfx.play('sbSlam', T - t); V.shake = { t0: T, amp: 5 };
    Fx.kind('sbCrack', { x, y: y + 2, t0: T, life: 3.2, seed: 31 });
    for (const dd of [-1, 1]) { Fx.dust({ x: x + dd * 26, y, dir: dd, n: 9, t0: T }); Fx.dust({ x: x + dd * 8, y: y - 3, dir: dd, n: 6, t0: T + 0.05 }); }
    Fx.kind('sbBurst', { x, y: y - 14, fy: y, r: 40, t0: T, life: 1.1, seed: 41 });
    V.lights.push({ x, y: y - 10, r: 70, col: [90, 240, 200], a: 0.3, t0: T, life: 0.2 });
    Sfx.play('splash', T + 0.04 - t);
  }
  a.blows.forEach((b, i) => {
    const d = b.def;
    // a ball of brine thrown up from the crash onto the one it was aimed at (b.tgt), and its burst there
    if (d.spout !== undefined) {
      const sv = V.of(b.tgt || a.target), sy = (sv.art.hitY || 22), x0 = av.x - 58, y0 = av.y - 20;
      if (due(i + 'spo', b.L + d.spout)) {
        Fx.kind('sbShot', { x0, y0, x1: sv.x + 6, y1: sv.y - sy, t0: b.L + d.spout, fly: -d.spout, life: -d.spout, R: 12, seed: 5 + i * 4, lob: 1 });
        V.lights.push({ x: x0, y: y0, r: 36, col: [90, 240, 200], a: 0.25, t0: b.L + d.spout, life: 0.15 });
        Sfx.play('splash', b.L + d.spout - t);
      }
      if (due(i + 'spb', b.L)) {
        Fx.kind('sbBurst', { x: sv.x + 4, y: sv.y - sy, fy: sv.y, r: 32, t0: b.L, life: 1.1, seed: 7 + i });
        V.lights.push({ x: sv.x, y: sv.y - sy, r: 44, col: [120, 245, 215], a: 0.35, t0: b.L, life: 0.12 });
        Sfx.play('splash', b.L - t);
      }
    }
    // the bites: its jaws clap shut on the blow
    if ((a.id === 'sbSnap' || a.id === 'sbShear' || (a.id === 'sbDeep' && i < 2)) && due(i + 'snap', b.L)) Sfx.play('sbSnap', b.L - t);
    // it comes down with its whole weight (Tidebreak, and the end of Deepwake): the floor cracks under it,
    // dust is thrown out both ways, the stage shakes
    if (d.slam && due(i + 'slam', b.L)) {
      const x = av.x - 40, y = av.y;
      Sfx.play('sbSlam', b.L - t); V.shake = { t0: b.L, amp: 5 };
      Fx.kind('sbCrack', { x: tv.x + 14, y: tv.y + 2, t0: b.L, life: 3.2, seed: 31 + i });
      for (const dd of [-1, 1]) { Fx.dust({ x: tv.x + 20 + dd * 26, y: tv.y, dir: dd, n: 9, t0: b.L }); Fx.dust({ x: tv.x + 20 + dd * 8, y: tv.y - 3, dir: dd, n: 6, t0: b.L + 0.05 }); }
    }
    if (d.shot !== undefined) {
      if (due(i + 'sbg', b.L + d.gather)) {
        Fx.kind('sbGather', { follow: av, t0: b.L + d.gather, life: d.shot - d.gather + (d.jet || 0), hold: d.jet || 0, squeeze: d.shot - d.squeeze, beats: 6, R: 15, seed: 3 });
        { const m = sbMouth(Object.assign({}, SB_BASE, SB_POSES.bsHold)); V.lights.push({ x: a.actor.x + m.x - 14, y: a.actor.y + m.y + 3, r: 40, col: [70, 240, 195], a: 0.07, t0: b.L + d.gather, life: d.shot - d.gather, grow: true }); }
        Sfx.play('splash', b.L + d.gather - t);
      }
      if (d.jet && due(i + 'sbj', b.L + d.shot)) {
        const m = sbMouth(Object.assign({}, SB_BASE, SB_POSES.bsJet2)), x0 = a.actor.x + m.x - 12, y0 = a.actor.y + m.y + 3;
        Fx.kind('sbJet', { x0, y0, x1: tv.x + 4, y1: tv.y - hy, t0: b.L + d.shot, life: -d.shot + d.jet, seed: 19 });
        V.lights.push({ x: (x0 + tv.x) / 2, y: (y0 + tv.y - hy) / 2, r: 70, col: [90, 240, 200], a: 0.3, t0: b.L + d.shot, life: -d.shot + d.jet });
        Sfx.play('splash', b.L + d.shot - t); Sfx.play('splash', b.L + d.shot + 0.25 - t);
      }
      if (!d.jet && due(i + 'sbs', b.L + d.shot)) {
        const m = sbMouth(Object.assign({}, SB_BASE, SB_POSES.bsThrow));
        const x0 = a.actor.x + m.x - 10, y0 = a.actor.y + m.y + 3;
        Fx.kind('sbShot', { x0, y0, x1: tv.x + 6, y1: tv.y - hy, t0: b.L + d.shot, fly: -d.shot, life: -d.shot, R: 15, seed: 5 });
        Fx.kind('sbCone', { x: x0, y: y0, dx: tv.x - x0, dy: (tv.y - hy) - y0 - 20, t0: b.L + d.shot, life: 0.3, seed: 17 });
        V.lights.push({ x: x0, y: y0, r: 40, col: [90, 240, 200], a: 0.3, t0: b.L + d.shot, life: 0.15 });
        Sfx.play('splash', b.L + d.shot - t);
      }
      if (due(i + 'sbp', b.L)) {
        if (d.jet) { V.shake = { t0: b.L, amp: 1.5 }; return; }
        Fx.kind('sbBurst', { x: tv.x + 4, y: tv.y - hy, fy: tv.y, r: 36, t0: b.L, life: 1.2, seed: 7 });
        V.lights.push({ x: tv.x, y: tv.y - hy, r: 44, col: [120, 245, 215], a: 0.35, t0: b.L, life: 0.12 });
        Sfx.play('splash', b.L - t);
      }
    }
    // (more moves 2026-12-06) Pounce: the hind feet kick the floor away as it leaps; it comes down front plate
    // first on him (the plates clatter, the floor cracks, dust both ways), then its jaws clap shut on him
    if (d.pounce) {
      if (due(i + 'pol', b.L - 0.3)) Fx.dust({ x: av.x + 34, y: av.y, dir: -dir, n: 8, t0: b.L - 0.3 });
      if (due(i + 'poh', b.L)) {
        Sfx.play('sbShellHit', b.L - t); V.shake = { t0: b.L, amp: 4 };
        Fx.kind('sbCrack', { x: tv.x + 20, y: tv.y + 2, t0: b.L, life: 2.4, seed: 57 });
        for (const dd of [-1, 1]) Fx.dust({ x: tv.x + 22 + dd * 22, y: tv.y, dir: dd, n: 8, t0: b.L });
        V.lights.push({ x: tv.x + 10, y: tv.y - hy, r: 52, col: [90, 240, 200], a: 0.3, t0: b.L, life: 0.16 });
      }
    }
    if (a.id === 'sbPounce' && i === 1 && due(i + 'snap', b.L)) Sfx.play('sbSnap', b.L - t);
    // Shell Pound: each drop of its chest booms and shakes the court; the big one cracks the floor and throws
    // the sea off its plates; the head smash claps its jaws
    if (d.pound) {
      if (i === 2 && due('pdglow', b.L - 0.55)) V.lights.push({ x: av.x - 10, y: av.y - 70, r: 60, col: [70, 240, 195], a: 0.12, t0: b.L - 0.55, life: 0.55, grow: true });
      if (due(i + 'pdh', b.L)) {
        const x = tv.x + 18, y = tv.y;
        Sfx.play('sbPound', b.L - t); if (d.smash) Sfx.play('sbSnap', b.L - t);
        V.shake = { t0: b.L, amp: d.pound };
        if (i === 0 || i === 2) Fx.kind('sbCrack', { x, y: y + 2, t0: b.L, life: 3, seed: 61 + i });
        for (const dd of [-1, 1]) Fx.dust({ x: x + dd * (i === 2 ? 28 : 18), y, dir: dd, n: i === 2 ? 10 : 6, t0: b.L });
        if (i === 2) { Fx.kind('sbSplash', { x: x - 6, y: y - 16, fy: y, r: 30, t0: b.L, life: 1, seed: 67 }); Sfx.play('splash', b.L + 0.03 - t); }
        V.lights.push({ x, y: y - 12, r: i === 2 ? 70 : 44, col: [90, 240, 200], a: i === 2 ? 0.32 : 0.22, t0: b.L, life: 0.16 });
      }
    }
    if (d.spin !== undefined) {
      if (due(i + 'sbc', b.L + d.spin)) {
        const life = d.spinEnd - d.spin;
        Fx.kind('sbChurn', { follow: av, t0: b.L + d.spin, life, ramp: -d.spin, seed: 9 });
        Fx.kind('sbSwirl', { follow: av, t0: b.L + d.spin, life, ramp: -d.spin, seed: 11 });
        Fx.kind('sbSwirlBack', { follow: av, t0: b.L + d.spin, life, ramp: -d.spin, seed: 11 });
        
      }
      if (due(i + 'sbw', b.L - 0.12)) Fx.kind('sbWake', { follow: av, y: a.actor.y, t0: b.L - 0.12, life: 1.1, seed: 13 });
      if (due(i + 'sbh', b.L)) {
        Fx.kind('sbSplash', { x: tv.x + 10, y: tv.y - 12, fy: tv.y, r: 24, t0: b.L, life: 0.9, seed: 15 });
        Fx.dust({ x: tv.x + 12, y: tv.y, dir: -dir, n: 6, t0: b.L });
        V.shake = { t0: b.L, amp: 2 };
      }
    }
  });
};

// (more moves 2026-12-06) its sounds for Pounce and Shell Pound
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // the leap: hind claws raking the floor and a short grunt as the shell is thrown
  sbLeap(S, t) {
    S.burst(t, { dur: 0.03, f: 2200, q: 1.2, gain: 0.16 });
    S.scrape(t, { dur: 0.18, f0: 2200, f1: 700, q: 2, gain: 0.14, flutter: 60, peak: 0.1 });
    S.thump(t + 0.04, { f0: 120, f1: 55, dur: 0.12, gain: 0.22 });
    S.tone(t + 0.06, 0.22, { type: 'sawtooth', f0: 120, f1: 75, gain: 0.12, attack: 0.03 });
    S.noise(t + 0.06, 0.25, { filter: 'bandpass', f0: 520, f1: 260, q: 3, gain: 0.2, attack: 0.03 });
  },
  // shell on him: a hollow knock, the plates rattling after it
  sbShellHit(S, t) {
    S.burst(t, { dur: 0.04, f: 900, q: 1.5, gain: 0.28 });
    S.tone(t, 0.3, { type: 'triangle', f0: 180, f1: 60, gain: 0.26, attack: 0.002 });
    S.thump(t, { f0: 85, f1: 30, dur: 0.45, gain: 0.42 });
    for (let i = 0; i < 3; i++) S.burst(t + 0.06 + i * 0.05, { dur: 0.05, f: 1100 - i * 150, f1: 600, q: 5, gain: 0.16 });
    S.debris(t + 0.05, 3, 0.15, 1200, 2400, 0.03);
  },
  // standing up: a straining groan from deep in the shell
  sbHeave(S, t) {
    S.tone(t, 0.55, { type: 'sawtooth', f0: 58, f1: 78, gain: 0.15, attack: 0.15 });
    S.noise(t, 0.55, { filter: 'bandpass', f0: 240, f1: 420, q: 3, gain: 0.18, attack: 0.15 });
    S.scrape(t, { dur: 0.55, f0: 300, f1: 520, q: 3, gain: 0.08, flutter: 20, peak: 0.75 });
  },
  // its chest coming down: a deep boom
  sbPound(S, t) {
    S.burst(t, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.22 });
    S.thump(t, { f0: 72, f1: 22, dur: 0.55, gain: 0.5 });
    S.burst(t, { dur: 0.35, f: 600, f1: 70, type: 'lowpass', gain: 0.42 });
    S.tone(t, 0.12, { type: 'square', f0: 130, f1: 60, gain: 0.08, attack: 0.002 });
    S.debris(t + 0.03, 6, 0.35, 800, 2200, 0.045);
  },
});

// (filming pages only: ?plates=0..4 how many are whole, &regrow=T the moment of a film they are whole again)
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname)) {
  const q = new URLSearchParams(location.search);
  if (q.has('plates')) SB_STATE.plates = +q.get('plates');
  if (q.has('regrow')) SB_STATE.regrowAt = +q.get('regrow');
}

// (smoothing pass, 2026-12-06) keys run on through each other, holds settle; tail and jaw drag (not in the tail wheels, which strike with it)
smoothArt(ART.shellbeast, { lag: { tail: 0.08, tsw: 0.08, jaw: 0.04 }, hold: { crouch: 1, head: 3, lean: 1 } });
if (typeof MOVES !== 'undefined') for (const id of ['sbWheel', 'sbWheelR']) if (MOVES[id]) MOVES[id].lagOff = ['tail', 'tsw'];
