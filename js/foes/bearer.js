'use strict';
// The Frozen Bearer (area 1 act 2 boss): how it is drawn, how it moves, and its effects. docs/plan/12-story.md,
// "Area 1, act 2 · The frozen bearer". Its moves, kit and fight rules are in js/foes/bearer-moves.js.
//
// "An ember-bearer from long ago, frozen upright in the mere. The sword is dark." A knight in black plate, twice the
// hero's height, broad and heavy (the sprite guide: human bosses are heavy, not scrawny). What breaks the outline: a
// swept fin on the great helm, layered pauldrons crusted with ice, a frozen tattered cape and tabard hanging in stiff
// points, icicles off every rim, and the oversized dark two-handed sword, longer than he is tall. Near-black iron with
// hard pale edges; the one cold glow is the visor's two slits far apart and the frost in the blade (the cold ember);
// the one warm thing is the tabard, once ember red, faded almost to black. When the hero's fire lights the blade
// again, the blade burns (skBlaze, one body of fire) and the warm colour wins.
//
// Its own skeleton, for a big man in plate (never the shared rig's defaults):
//  - hips at 26 above the floor; the torso turns about the hips (lean, nose down +) and about its own upright
//    (tw: the near shoulder forward +);
//  - legs: hip to knee 14, knee to ankle 12.5, the knee bending forward; feet planted where the pose puts them
//    (fN near foot, back; fF far foot, forward: a swordsman's stance);
//  - arms: shoulder to elbow 11.5, elbow to wrist 10.5, solved in 3D toward a pole that is back, down and a
//    little out (elbows back and down, never flared: the sprite guide);
//  - both hands on one hilt: the grip (gx, gy from the middle of the shoulders, gd toward the viewer) and the
//    blade's angle sw (degrees: 0 forward, 90 up, 180 back, -90 down). The hands are solved to the hilt, and the
//    sword is put where the hands really got to, so it never leaves them;
//  - the head on the neck, held more upright than the torso (head: degrees, nose down +).
// Built facing right (x forward, y down, d toward the viewer) and mirrored as it is drawn, so it faces the party.
//
// Pose channels:
//   adv bk  as for the others (0 home, 1 the place it strikes from)
//   bx crouch up   build units: the hips forward, down, and the whole body off the floor (a leap)
//   lean   degrees, the torso pitched forward about the hips      tw  degrees, the near shoulder forward
//   head   degrees, nose down      hyaw  degrees, the head turned toward the camera      yaw  the whole body
//   gx gy gd sw   the grip and the blade (above)      sep  0..1 the far hand off the hilt (thrown back)
//   fN fF  build units, the near / far foot forward of its place      lN lF  the near / far foot lifted
//   kneel  0..1 down on the near knee
//   cold   0..1 frost light along the blade (the cold ember)          go gait  walking (gait set by the view)
//   pl  (state) whole ice plates 0..3      lit  (state) 0..1 the blade burning      breath tilt drag  as everywhere

const FB_PAL = {
  iron: [['#04060a', '#080c12', '#0e141c', '#161e28', '#212b37', '#33424f', '#516678', '#8aa2b6', '#d0e0ec'], 'iron', 6],
  dark: [['#030407', '#070a10', '#0d1219', '#151c26', '#212b37', '#34424f'], 'iron', 6],
  blade: [['#020203', '#060609', '#0c0c11', '#15151c', '#22222c', '#3a3a48', '#6a6a7e'], 'iron', 6],
  ice: [['#3a5e84', '#5c8cb8', '#86b8e0', '#b4dcf6', '#dcf2ff', '#ffffff'], 'bone', 5],
  cloth: [['#0c0507', '#1a090c', '#2a0e12', '#3e1418', '#561c1e', '#742a26'], 'body', 4],
  cloak: [['#05070b', '#0a0e14', '#11161e', '#1a212b', '#26303b', '#384452'], 'body', 4],
  grip: [['#0a0806', '#16100c', '#241a12', '#34261a'], 'body', 4],
};
const FB = {
  tilt: 0.5, S: 1, pal: FB_PAL, light: { eye: '#cdeeff', glow: '#5ab4ff' },
  rime: ['#5e88b0', '#a8d0ee', '#e6f6ff', '#ffffff'].map(PK),
  core: { dead: PK('#26262f'), cold: [PK('#5a9ad8'), PK('#a8dcff'), PK('#ffffff')], hot: [PK('#c8401a'), PK('#ff9a3a'), PK('#fff0b0')] },
};

// ---------------------------------------------------------------- poses
const FB_BASE = { adv: 0, bk: 0, fl: 0, bx: 0, crouch: 0, up: 0, lean: 4, tw: -18, head: 6, hyaw: 0, yaw: 0, gx: 9, gy: 10, gd: 4, sw: 62, sep: 0,
  fN: 0, fF: 0, lN: 0, lF: 0, kneel: 0, cold: 0, go: 0, gait: 0, breath: 0, tilt: 0 };
const fbPose = o => Object.assign({}, FB_BASE, o);
// the guard it holds standing by: the sword up before it, the point toward the party, the weight back (the held guard
// the duelist wears down)
const FB_GUARD = { lean: 6, tw: -2, head: 8, gx: 10, gy: 8, gd: 4, sw: 52, crouch: 1.5, bx: -1 };
const fbG = o => fbPose(Object.assign({}, FB_GUARD, o));
const FB_POSES = {
  idle: fbG({ yaw: 18 }),
  home: fbG({ yaw: 18 }),
  homeTurn: fbG({ yaw: 18 }),
  // ---- walking over in its guard (a heavy stride), braking into its stance in front of him
  walk1: fbG({ adv: 0.24, go: 1, lean: 8, crouch: 1, gy: 9 }),
  walk2: fbG({ adv: 0.8, go: 1, lean: 8, crouch: 1, gy: 9 }),
  arrive: fbG({ adv: 1, lean: 2, crouch: 2.5, bx: -2, fF: 2, gy: 7, sw: 46 }),
  settle: fbG({ adv: 1, lean: 8, crouch: 2, bx: 0, fF: 3, gy: 10, sw: 40 }),
  // turning round to walk home with its back to him (the sword carried on the shoulder), and back at home
  turn: fbG({ adv: 0.94, yaw: 180, lean: 4, crouch: 1, gx: 4, gy: -2, sw: 150, tw: -8 }),
  walkHome: fbG({ adv: 0.15, yaw: 180, go: 1, lean: 6, crouch: 1, gx: 4, gy: -2, sw: 150, tw: -8 }),
  // ---- Three Cuts (the hero's own chain, his school): a falling cut from over the near shoulder, a rising cut
  // that lifts the whole blade up through him, and a heavy two-handed cut from right back over its head
  tA0: fbG({ adv: 1, lean: 0, crouch: 1.5, bx: -2, tw: -24, gx: 7, gy: -2, sw: 92, fF: 2 }),
  tAg: fbPose({ adv: 1, lean: -6, crouch: 2.5, bx: -3, tw: -34, head: 2, gx: 3, gy: -10, sw: 128, fF: 2 }),
  tAgo: fbPose({ adv: 1, lean: 4, crouch: 2, bx: -1, tw: -10, head: 6, gx: 13, gy: -6, sw: 52, fF: 3 }),
  tA: fbPose({ adv: 1, lean: 14, crouch: 2.5, bx: 2, tw: 12, head: 10, gx: 16, gy: 15, sw: -17, fF: 4 }),
  tAf: fbPose({ adv: 1, lean: 18, crouch: 3.5, bx: 2.5, tw: 18, head: 12, gx: 13, gy: 20, sw: -22, fF: 4 }),
  tBg: fbPose({ adv: 1, lean: 12, crouch: 5, bx: 0, tw: 4, head: 12, gx: 6, gy: 19, sw: -26, fF: 4 }),
  tBgo: fbPose({ adv: 1, lean: 8, crouch: 3.5, bx: 1.5, tw: 10, head: 8, gx: 14, gy: 10, sw: -25, fF: 4 }),
  tB: fbPose({ adv: 1, lean: 4, crouch: 2.5, bx: 2.5, tw: 16, head: 4, gx: 16, gy: 6, sw: -24, fF: 4 }),
  tBf: fbPose({ adv: 1, lean: -4, crouch: 1, bx: 1.5, tw: 6, head: 0, gx: 10, gy: -8, sw: 76, fF: 4 }),
  tCg: fbPose({ adv: 1, lean: -8, crouch: 2, bx: -2, tw: -30, head: 0, gx: -1, gy: -10, sw: 148, fF: 3 }),
  tCc: fbPose({ adv: 1, lean: -11, crouch: 4, bx: -4, tw: -42, head: 2, gx: -4, gy: -7, sw: 172, fF: 3, fN: -1 }),
  tCgo: fbPose({ adv: 1, lean: 6, crouch: 3, bx: 1, tw: -6, head: 6, gx: 11, gy: -9, sw: 78, fF: 6 }),
  tC: fbPose({ adv: 1, lean: 20, crouch: 4.5, bx: 4, tw: 16, head: 10, gx: 17, gy: 14, sw: -18, fF: 8 }),
  tCf: fbPose({ adv: 1, lean: 24, crouch: 5.5, bx: 4.5, tw: 20, head: 12, gx: 13, gy: 21, sw: -21, fF: 8 }),
  // ---- Ice Cleave: from where it stands. It settles, lifts the sword to its shoulder and then high over its head,
  // the frost climbing the blade; holds it there; sinks; and brings it down into the ice in front of it, the whole
  // body behind it. The crack runs across the floor to him. It wrenches the blade out.
  clSet: fbPose({ lean: 6, crouch: 3, bx: -1, tw: -14, gx: 9, gy: 14, sw: 18, fF: 1, cold: 0.15 }),
  clLift: fbPose({ lean: 0, crouch: 1.5, bx: -1, tw: -24, head: 2, gx: 5, gy: -4, sw: 96, fF: 1, cold: 0.35 }),
  clHigh: fbPose({ lean: -6, crouch: -0.5, bx: -1.5, tw: -18, head: -4, gx: 3, gy: -15, sw: 98, fF: 2, cold: 0.7 }),
  clHold: fbPose({ lean: -8, crouch: 0.5, bx: -2, tw: -22, head: -2, gx: 2, gy: -15, sw: 112, fF: 2, cold: 1 }),
  clCoil: fbPose({ lean: -12, crouch: 3.5, bx: -4, tw: -34, head: 2, gx: -2, gy: -12, sw: 140, fF: 2, fN: -1, cold: 1 }),
  clDown: fbPose({ lean: 26, crouch: 8, bx: 3, tw: 16, head: 14, gx: 16, gy: 22, sw: -16, fF: 7, cold: 0.8 }),
  clDownF: fbPose({ lean: 28, crouch: 9, bx: 3.5, tw: 18, head: 16, gx: 16, gy: 22.5, sw: -16, fF: 7, cold: 0.5 }),
  clDownF2: fbPose({ lean: 27, crouch: 8.5, bx: 3.5, tw: 16, head: 14, gx: 16, gy: 22.5, sw: -16, fF: 7, cold: 0.3 }),
  clPull: fbPose({ lean: 8, crouch: 3, bx: 1, tw: -4, head: 8, gx: 11, gy: 12, sw: 22, fF: 4 }),
  // ---- Rising Cut: the point set on the ice in front of it, dragged out along the floor toward him, ripped up
  // through him; held high a moment; then brought straight down again
  rsLow: fbPose({ adv: 1, lean: 8, crouch: 3, bx: -2, tw: -10, head: 10, gx: 6, gy: 8, sw: -50, fF: 2 }),
  rsDrag: fbPose({ adv: 1, lean: 16, crouch: 6, bx: 1, tw: 6, head: 12, gx: 12, gy: 22, sw: -20, fF: 5 }),
  rs: fbPose({ adv: 1, lean: 8, crouch: 3, bx: 3, tw: 16, head: 6, gx: 16, gy: 5, sw: -24, fF: 6 }),
  rsF: fbPose({ adv: 1, lean: -6, crouch: 0.5, bx: 1.5, tw: 6, head: -2, gx: 9, gy: -10, sw: 84, fF: 6 }),
  rsHold: fbPose({ adv: 1, lean: -9, crouch: 1, bx: 0, tw: -10, head: -2, gx: 4, gy: -14, sw: 112, fF: 6 }),
  rsChop0: fbPose({ adv: 1, lean: -11, crouch: 2.5, bx: -1, tw: -18, head: 0, gx: 1, gy: -13, sw: 128, fF: 6 }),
  rsChop: fbPose({ adv: 1, lean: 20, crouch: 4.5, bx: 4, tw: 16, head: 10, gx: 17, gy: 14, sw: -18, fF: 8 }),
  rsChopF: fbPose({ adv: 1, lean: 24, crouch: 5.5, bx: 4.5, tw: 20, head: 12, gx: 13, gy: 21, sw: -21, fF: 8 }),
  // ---- Shoulder Charge: the sword swung down along its side, the near shoulder turned to him, a lurch onto its
  // toes and a few heavy strides, its whole armoured weight into him
  chSet: fbPose({ lean: 14, crouch: 3, bx: -1, tw: 30, head: 4, gx: -3, gy: 15, sw: -162, fF: 1 }),
  chLean: fbPose({ lean: 20, crouch: 6, bx: -4, tw: 36, head: 2, gx: -4, gy: 16, sw: -164, fF: 1 }),
  chGo: fbPose({ adv: 0.06, lean: 28, crouch: 4, bx: 3, tw: 38, head: 0, gx: -4, gy: 15, sw: -166, fF: 3, lN: 2 }),
  chRun1: fbPose({ adv: 0.55, go: 1, lean: 30, crouch: 3, bx: 3, tw: 38, head: 0, gx: -4, gy: 15, sw: -166 }),
  chRun2: fbPose({ adv: 0.96, go: 1, lean: 30, crouch: 3, bx: 4, tw: 38, head: 0, gx: -4, gy: 15, sw: -166 }),
  chHit: fbPose({ adv: 1, lean: 26, crouch: 3.5, bx: 5, tw: 40, head: 2, gx: -4, gy: 14, sw: -164, fF: 6 }),
  chHitF: fbPose({ adv: 1.02, lean: 10, crouch: 2.5, bx: 2, tw: 26, head: 4, gx: 0, gy: 15, sw: -160, fF: 6 }),
  chBack: fbPose({ adv: 0.96, lean: 6, crouch: 2, bx: -1, tw: 0, head: 6, gx: 8, gy: 10, sw: 40, fF: 3 }),
  // ---- Cold Ember: the blade raised upright before the visor (a salute: the school's), the cold light running up
  // it; then it glides across the ice, the blade trailing, and cuts four times fast and falls on him from a leap
  emLook: fbG({ yaw: 0, lean: 4, head: 4 }),
  emSalute: fbPose({ lean: -2, crouch: 1, bx: -1, tw: -8, head: -2, gx: 8, gy: -3, sw: 90, fF: 2, cold: 0.5 }),
  emSaluteH: fbPose({ lean: -3, crouch: 0.5, bx: -1, tw: -8, head: -6, gx: 8, gy: -4, sw: 91, fF: 2, cold: 1 }),
  emDash: fbPose({ adv: 0.62, lean: 18, crouch: 5, bx: 2, tw: -20, head: 8, gx: -2, gy: 13, sw: -168, fN: -3, fF: 5, cold: 1 }),
  emArrive: fbPose({ adv: 1, lean: -2, crouch: 4, bx: -3, tw: -24, head: 4, gx: 0, gy: 9, sw: -176, fN: -2, fF: 6, cold: 1 }),
  e1g: fbPose({ adv: 1, lean: -5, crouch: 2.5, bx: -2, tw: -32, head: 2, gx: 3, gy: -10, sw: 126, fF: 4, cold: 1 }),
  e1go: fbPose({ adv: 1, lean: 5, crouch: 2, bx: 0, tw: -8, head: 6, gx: 13, gy: -6, sw: 52, fF: 4, cold: 1 }),
  e1: fbPose({ adv: 1, lean: 14, crouch: 3, bx: 2, tw: 12, head: 10, gx: 16, gy: 15, sw: -17, fF: 5, cold: 1 }),
  e1f: fbPose({ adv: 1, lean: 15, crouch: 4, bx: 2, tw: 12, head: 11, gx: 10, gy: 19, sw: -24, fF: 5, cold: 1 }),
  e2g: fbPose({ adv: 1, lean: 12, crouch: 4.5, bx: 1, tw: 6, head: 11, gx: 7, gy: 19, sw: -26, fF: 5, cold: 1 }),
  e2: fbPose({ adv: 1, lean: 4, crouch: 2.5, bx: 2.5, tw: 16, head: 4, gx: 16, gy: 6, sw: -24, fF: 5, cold: 1 }),
  e2f: fbPose({ adv: 1, lean: -3, crouch: 1.5, bx: 1.5, tw: 2, head: 0, gx: 9, gy: -8, sw: 80, fF: 5, cold: 1 }),
  e3g: fbPose({ adv: 1, lean: -6, crouch: 2.5, bx: -1, tw: -30, head: 2, gx: 3, gy: -11, sw: 124, fF: 5, cold: 1 }),
  e3: fbPose({ adv: 1, lean: 14, crouch: 3, bx: 2, tw: 12, head: 10, gx: 16, gy: 15, sw: -17, fF: 5, cold: 1 }),
  e3f: fbPose({ adv: 1, lean: 15, crouch: 4, bx: 2, tw: 12, head: 11, gx: 10, gy: 19, sw: -24, fF: 5, cold: 1 }),
  e4g: fbPose({ adv: 1, lean: 12, crouch: 4.5, bx: 1, tw: 6, head: 11, gx: 7, gy: 19, sw: -26, fF: 5, cold: 1 }),
  e4: fbPose({ adv: 1, lean: 4, crouch: 2.5, bx: 2.5, tw: 16, head: 4, gx: 16, gy: 6, sw: -24, fF: 5, cold: 1 }),
  e4f: fbPose({ adv: 1, lean: -3, crouch: 1.5, bx: 1.5, tw: 2, head: 0, gx: 9, gy: -8, sw: 80, fF: 5, cold: 1 }),
  e5sink: fbPose({ adv: 1, lean: 6, crouch: 8, bx: -1, tw: -24, head: 6, gx: 2, gy: -10, sw: 122, fF: 4, cold: 1 }),
  e5up: fbPose({ adv: 1, up: 15, lean: -6, crouch: 1, bx: -1, tw: -30, head: 0, gx: 0, gy: -13, sw: 140, fF: 2, lN: 4, lF: 2, cold: 1 }),
  e5top: fbPose({ adv: 1, up: 19, lean: -10, crouch: 2, bx: -2, tw: -40, head: 2, gx: -3, gy: -9, sw: 168, fF: 2, lN: 6, lF: 3, cold: 1 }),
  e5: fbPose({ adv: 1, up: 0, lean: 22, crouch: 8, bx: 4, tw: 16, head: 12, gx: 17, gy: 14, sw: -18, fF: 8, cold: 1 }),
  e5f: fbPose({ adv: 1, lean: 27, crouch: 9.5, bx: 4.5, tw: 18, head: 14, gx: 16, gy: 21.5, sw: -16, fF: 8, cold: 0.6 }),
  e5rise: fbPose({ adv: 1, lean: 8, crouch: 3, bx: 1, tw: -4, head: 8, gx: 11, gy: 12, sw: 24, fF: 5, cold: 0.2 }),
  // ---- Ember Fall: the burning blade raised, a deep sink, a leap that carries it high across the floor, and the
  // fall: the blade driven down through him into the ice; the fire bursts up out of the crack
  efLook: fbG({ yaw: 0, lean: 4, head: 4 }),
  efRaise: fbPose({ lean: -4, crouch: 1, bx: -1, tw: -20, head: -2, gx: 3, gy: -14, sw: 104, fF: 2 }),
  efSink: fbPose({ lean: 12, crouch: 9, bx: -2, tw: -26, head: 6, gx: 0, gy: -9, sw: 128, fF: 2 }),
  efSpring: fbPose({ adv: 0.04, up: 3, lean: -2, crouch: 1, bx: 1, tw: -28, head: 2, gx: 0, gy: -12, sw: 132, fF: 3, lN: 2 }),
  efUp: fbPose({ adv: 0.56, up: 40, lean: -10, crouch: 2, bx: -1, tw: -32, head: 0, gx: -1, gy: -12, sw: 146, fN: -2, fF: 1, lN: 5, lF: 3 }),
  efTop: fbPose({ adv: 0.9, up: 44, lean: -6, crouch: 3, bx: -2, tw: -40, head: 2, gx: -4, gy: -8, sw: 170, fN: -1, fF: 2, lN: 6, lF: 4 }),
  ef: fbPose({ adv: 1, up: 0, lean: 24, crouch: 9, bx: 4, tw: 16, head: 12, gx: 17, gy: 15, sw: -18, fF: 8 }),
  efF: fbPose({ adv: 1, lean: 28, crouch: 10, bx: 4.5, tw: 18, head: 14, gx: 16, gy: 22, sw: -16, fF: 8 }),
  efPress: fbPose({ adv: 1, lean: 30, crouch: 11, bx: 5, tw: 18, head: 16, gx: 16, gy: 22.5, sw: -16, fF: 8 }),
  efBurst: fbPose({ adv: 1, lean: 14, crouch: 6, bx: 2, tw: 8, head: 4, gx: 14, gy: 18, sw: -12, fF: 8 }),
  efBurstF: fbPose({ adv: 1, lean: 12, crouch: 5, bx: 1.5, tw: 6, head: 6, gx: 13, gy: 17, sw: -10, fF: 8 }),
  efPull: fbPose({ adv: 1, lean: 6, crouch: 2.5, bx: 0, tw: -6, head: 8, gx: 10, gy: 10, sw: 36, fF: 5 }),
  // ---- Refreeze: the sword lifted and driven point down into the ice, down on one knee with both hands on the
  // grip, the head bowed while the cold climbs it, then up again
  rfLift: fbPose({ lean: 2, crouch: 1.5, bx: 0, tw: -6, head: 6, gx: 12, gy: -8, sw: -84, fF: 3 }),
  rfStab: fbPose({ lean: 8, crouch: 3.5, bx: 1, tw: -6, head: 10, gx: 14, gy: 2, sw: -88, fF: 3 }),
  rfKneel: fbPose({ kneel: 1, crouch: 9, bx: 1, lean: 12, head: 22, tw: -6, gx: 13, gy: -8, sw: -88, fF: 3, cold: 0.5 }),
  rfHold: fbPose({ kneel: 1, crouch: 9.5, bx: 1, lean: 14, head: 26, tw: -6, gx: 13, gy: -7, sw: -88, fF: 3, cold: 1 }),
  rfRise: fbPose({ kneel: 0, crouch: 3, bx: 0, lean: 6, head: 8, tw: -10, gx: 12, gy: 4, sw: 10, fF: 2, cold: 0.3 }),
  // ---- (more moves, Frozen Bearer) Ice Slide: down into a crouch with the blade back over its shoulder, one push
  // off the back foot and it slides the whole way on the ice, feet wide; the slide ends in a falling cut; its weight
  // carries it on round a full turn (yaw to 360) with the blade low, and it comes up through him from below
  skSet: fbPose({ lean: 12, crouch: 5, bx: -3, tw: -30, head: 6, gx: 2, gy: -8, sw: 150, fN: -2, fF: 2 }),
  skPush: fbPose({ adv: 0.08, lean: 26, crouch: 6, bx: 3, tw: -32, head: 8, gx: 1, gy: -8, sw: 156, fN: -5, fF: 3, lN: 1 }),
  skGlide: fbPose({ adv: 0.66, lean: 20, crouch: 7, bx: 2, tw: -34, head: 8, gx: 0, gy: -9, sw: 160, fN: -7, fF: 6 }),
  skCoil: fbPose({ adv: 0.97, lean: -4, crouch: 5, bx: -2, tw: -42, head: 2, gx: -3, gy: -9, sw: 172, fN: -6, fF: 7 }),
  sk: fbPose({ adv: 1, lean: 20, crouch: 5, bx: 4, tw: 18, head: 10, gx: 17, gy: 13, sw: -10, fN: -4, fF: 8 }),
  skF: fbPose({ adv: 1, yaw: 30, lean: 20, crouch: 6, bx: 4, tw: 22, head: 12, gx: 14, gy: 13, sw: -6, fN: -4, fF: 8 }),
  skSpin: fbPose({ adv: 1, yaw: 180, lean: 10, crouch: 5, bx: 1, tw: 0, head: 8, gx: 8, gy: 9, sw: 0, fN: -2, fF: 6 }),
  skSpin2: fbPose({ adv: 1, yaw: 300, lean: 12, crouch: 6.5, bx: 1.5, tw: 4, head: 10, gx: 7, gy: 9, sw: -16, fN: -2, fF: 7 }),
  sk2: fbPose({ adv: 1, yaw: 360, lean: 4, crouch: 3, bx: 3, tw: 16, head: 4, gx: 16, gy: 6, sw: -24, fF: 7 }),
  sk2F: fbPose({ adv: 1, yaw: 360, lean: -4, crouch: 1, bx: 1.5, tw: 6, head: 0, gx: 10, gy: -8, sw: 76, fF: 7 }),
  sk2S: fbPose({ adv: 1, yaw: 360, lean: 8, crouch: 2, bx: 0, tw: -2, head: 8, gx: 10, gy: 8, sw: 46, fF: 4 }),
  // ---- Whirlwind: after the first two cuts the blade, high from the rising cut, carries it round (yaw to 360), it
  // comes out of the turn into a heavy falling cut, a rising one and a falling one, fast; then the sword swung down
  // along its side, the shoulder turned to him, a step and its whole weight into him
  wwTurn: fbPose({ adv: 1, yaw: 170, lean: -2, crouch: 2.5, bx: 0, tw: -10, head: 2, gx: 4, gy: -12, sw: 116, fF: 5 }),
  wwTurn2: fbPose({ adv: 1, yaw: 300, lean: -8, crouch: 4, bx: -3, tw: -36, head: 2, gx: -1, gy: -12, sw: 136, fN: -1, fF: 4 }),
  wwGo: fbPose({ adv: 1, yaw: 360, lean: 6, crouch: 3, bx: 1, tw: -6, head: 6, gx: 11, gy: -9, sw: 78, fF: 7 }),
  ww3: fbPose({ adv: 1, yaw: 360, lean: 20, crouch: 4.5, bx: 4, tw: 16, head: 10, gx: 17, gy: 14, sw: -18, fF: 8 }),
  ww3F: fbPose({ adv: 1, yaw: 360, lean: 18, crouch: 5, bx: 3, tw: 10, head: 11, gx: 8, gy: 19, sw: -26, fF: 8 }),
  ww4g: fbPose({ adv: 1, yaw: 360, lean: 14, crouch: 5, bx: 2, tw: 8, head: 11, gx: 8, gy: 19, sw: -26, fF: 8 }),
  ww4: fbPose({ adv: 1, yaw: 360, lean: 4, crouch: 2.5, bx: 2.5, tw: 16, head: 4, gx: 16, gy: 6, sw: -24, fF: 8 }),
  ww4f: fbPose({ adv: 1, yaw: 360, lean: -4, crouch: 1.5, bx: 1, tw: -6, head: 0, gx: 8, gy: -8, sw: 92, fF: 8 }),
  ww5g: fbPose({ adv: 1, yaw: 360, lean: -6, crouch: 2.5, bx: -1, tw: -28, head: 2, gx: 3, gy: -11, sw: 128, fF: 8 }),
  ww5: fbPose({ adv: 1, yaw: 360, lean: 14, crouch: 3, bx: 2, tw: 12, head: 10, gx: 16, gy: 15, sw: -17, fF: 8 }),
  ww5f: fbPose({ adv: 1, yaw: 360, lean: 15, crouch: 4, bx: 2, tw: 12, head: 11, gx: 10, gy: 19, sw: -24, fF: 8 }),
  // (the blade lifted point-down before it on the way to its side, so the point never goes through the floor)
  wwPull0: fbPose({ adv: 1, yaw: 360, lean: 8, crouch: 3, bx: 1, tw: 10, head: 6, gx: 4, gy: -14, sw: -100, fF: 6 }),
  wwPull: fbPose({ adv: 1, yaw: 360, lean: 12, crouch: 3, bx: -1, tw: 24, head: 6, gx: -2, gy: 15, sw: -160, fF: 5 }),
  wwLean: fbPose({ adv: 0.97, yaw: 360, lean: 18, crouch: 6, bx: -4, tw: 36, head: 3, gx: -4, gy: 16, sw: -164, fN: -2, fF: 4 }),
  wwRam: fbPose({ adv: 1.12, yaw: 360, lean: 28, crouch: 4, bx: 3, tw: 38, head: 0, gx: -4, gy: 15, sw: -166, fF: 6, lN: 2 }),
  ww6: fbPose({ adv: 1.2, yaw: 360, lean: 26, crouch: 3.5, bx: 5, tw: 40, head: 2, gx: -4, gy: 14, sw: -164, fF: 7 }),
  ww6F: fbPose({ adv: 1.21, yaw: 360, lean: 10, crouch: 2.5, bx: 2, tw: 26, head: 4, gx: 0, gy: 15, sw: -160, fF: 7 }),
  wwBack: fbPose({ adv: 1.16, yaw: 360, lean: 6, crouch: 2, bx: -1, tw: 0, head: 6, gx: 8, gy: 10, sw: 40, fF: 3 }),
  // ---- Ice Hurl: the point lifted and driven into the ice in front of it; it heaves back on the blade like a lever
  // and the slab comes up on its point; lifted high over its head and held; wound right back; the whole body thrown
  // forward and the slab flung off the point; it watches it land, its head lifting
  bgSet: fbPose({ lean: 6, crouch: 2, tw: -8, head: 8, gx: 12, gy: -6, sw: -70, fF: 3 }),
  bgStab: fbPose({ lean: 16, crouch: 5, bx: 2, tw: -4, head: 12, gx: 16, gy: 8, sw: -62, fF: 5 }),
  bgPry: fbPose({ lean: -10, crouch: 7, bx: -4, tw: -12, head: 4, gx: 8, gy: 14, sw: -25, fN: -2, fF: 5 }),
  bgLift: fbPose({ lean: -6, crouch: 3, bx: -2, tw: -16, head: 0, gx: 8, gy: 0, sw: 30, fF: 4 }),
  bgHigh: fbPose({ lean: -12, crouch: 1, bx: -2, tw: -24, head: -2, gx: 2, gy: -14, sw: 110, fF: 3 }),
  bgHold: fbPose({ lean: -14, crouch: 2, bx: -3, tw: -28, head: -2, gx: 0, gy: -14, sw: 122, fF: 3 }),
  bgCoil: fbPose({ lean: -16, crouch: 5, bx: -5, tw: -40, head: 2, gx: -3, gy: -11, sw: 158, fN: -2, fF: 3 }),
  bgThrow: fbPose({ lean: 22, crouch: 5, bx: 4, tw: 16, head: 10, gx: 16, gy: 2, sw: 30, fF: 8 }),
  bgThrowF: fbPose({ lean: 28, crouch: 7, bx: 5, tw: 22, head: 12, gx: 15, gy: 18, sw: -20, fF: 8 }),
  bgWatch: fbPose({ lean: 22, crouch: 6.5, bx: 4, tw: 18, head: 6, gx: 14, gy: 16, sw: -16, fF: 8 }),
  bgW2: fbPose({ lean: 20, crouch: 6, bx: 3.5, tw: 16, head: 4, gx: 14, gy: 15, sw: -14, fF: 8 }),
  bgW3: fbPose({ lean: 18, crouch: 5.5, bx: 3, tw: 14, head: 3, gx: 14, gy: 14, sw: -12, fF: 8 }),
  bgW4: fbPose({ lean: 16, crouch: 5, bx: 2.5, tw: 12, head: 3, gx: 13, gy: 13, sw: -10, fF: 7 }),
  // beaten: down on one knee, the sword planted point down before it, both hands on the grip, the head bowed
  down: fbPose({ kneel: 1, crouch: 9.5, bx: 1, lean: 16, head: 28, tw: -6, gx: 13, gy: -7, sw: -88, fF: 3 }),
};

// ---------------------------------------------------------------- its skeleton
// three-dimensional points { x forward, y down, d toward the viewer }
const fb3 = (x, y, d = 0) => ({ x, y, d });
// two bones from a to b (lengths L1, L2), the joint bent toward the pole; returns the joint and the end reached
function fbIK(a, b, L1, L2, pole) {
  const dx = b.x - a.x, dy = b.y - a.y, dd = b.d - a.d, D = Math.hypot(dx, dy, dd) || 1e-6;
  const ux = dx / D, uy = dy / D, ud = dd / D, r = Math.min(D, L1 + L2 - 0.01);
  const along = (L1 * L1 - L2 * L2 + r * r) / (2 * r), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
  const pd = pole.x * ux + pole.y * uy + pole.d * ud;
  let px = pole.x - pd * ux, py = pole.y - pd * uy, pz = pole.d - pd * ud;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  return { k: fb3(a.x + ux * along + px * h, a.y + uy * along + py * h, a.d + ud * along + pz * h), e: fb3(a.x + ux * r, a.y + uy * r, a.d + ud * r), short: D - r };
}
const FB_BLADE = 46, FB_HILT = { guard: 3.6, pommel: 6.2, hN: 1.6, hF: -2.4 };
function fbJoints(p) {
  const go = clamp(p.go || 0, 0, 1), ph = (p.gait || 0) * Math.PI, bob = go * Math.abs(Math.sin(ph)) * 1.2;
  const kn = clamp(p.kneel || 0, 0, 1);
  const hip = fb3(p.bx || 0, -26 + (p.crouch || 0) + bob - (p.up || 0), 0);
  const lr = (p.lean || 0) * D2R, lc = Math.cos(lr), ls = Math.sin(lr);
  // a point of the torso, from the hips, pitched with the lean
  const B = (x, y, d = 0) => fb3(hip.x + x * lc - y * ls, hip.y + x * ls + y * lc, d);
  const tw = (p.tw || 0) * D2R, tc = Math.cos(tw), tsn = Math.sin(tw);
  // a point of the chest, turned with the shoulders about the spine
  const C = (x, y, d) => { const q = B(x * tc + d * tsn, y); q.d = -x * tsn + d * tc; return q; };
  const SC = B(1, -20), N0 = B(1.5, -23);
  const sN = C(0, -19.2, 8.6), sF = C(0, -19.2, -8.6);
  // the head: held more upright than the chest
  const ha = ((p.lean || 0) * 0.55 + (p.head || 0)) * D2R, hc = Math.cos(ha), hs = Math.sin(ha);
  const H = (x, y, d = 0) => fb3(N0.x + x * hc - y * hs, N0.y + x * hs + y * hc, d);
  // the sword: the grip from the middle of the shoulders, the blade along sw
  const sw = (p.sw || 0) * D2R, ux = Math.cos(sw), uy = -Math.sin(sw);
  const G0 = fb3(SC.x + (p.gx || 0), SC.y + (p.gy || 0), p.gd == null ? 4 : p.gd);
  const on = (G, k) => fb3(G.x + ux * k, G.y + uy * k, G.d);
  const pole = s => ({ x: -0.55, y: 0.8, d: 0.3 * s });
  const aN = fbIK(sN, fb3(on(G0, FB_HILT.hN).x, on(G0, FB_HILT.hN).y, G0.d + 1), 11.5, 10.5, pole(1));
  // the far hand: on the hilt, or (sep) thrown back off it
  const sep = clamp(p.sep || 0, 0, 1), hFw = on(G0, FB_HILT.hF), hFb = fb3(sF.x - 9, sF.y + 12, sF.d - 2);
  const aF = fbIK(sF, fb3(lerp(hFw.x, hFb.x, sep), lerp(hFw.y, hFb.y, sep), lerp(G0.d - 1, hFb.d, sep)), 11.5, 10.5, pole(-1));
  // where the hilt really is: from the near hand (and the far one too while it holds on)
  const gN = fb3(aN.e.x - ux * FB_HILT.hN, aN.e.y - uy * FB_HILT.hN, aN.e.d - 1), gF = fb3(aF.e.x - ux * FB_HILT.hF, aF.e.y - uy * FB_HILT.hF, aF.e.d + 1);
  const wF = 1 - sep, G = fb3((gN.x + gF.x * wF) / (1 + wF), (gN.y + gF.y * wF) / (1 + wF), G0.d);
  const sword = { G, u: { x: ux, y: uy }, guard: on(G, FB_HILT.guard), pommel: on(G, -FB_HILT.pommel), tip: on(G, FB_HILT.guard + FB_BLADE), mid: on(G, FB_HILT.guard + FB_BLADE * 0.62) };
  // the legs: walking, the feet trade places in a heavy stride; kneeling, the near knee goes to the floor
  const A = 6 * go, LH = 3 * go;
  const foot = (base, o, f, lift) => fb3(base + (f || 0) + A * Math.sin(ph + o), -Math.max(0, Math.cos(ph + o)) * LH - (lift || 0) - (p.up || 0), 0);
  const ftN = foot(-7, 0, p.fN, p.lN), ftF = foot(8.5, Math.PI, p.fF, p.lF);
  const leg = (ft, d, isN) => {
    const hp = fb3(hip.x, hip.y, d), ank = fb3(ft.x, ft.y - 2.6, d);
    let L = fbIK(hp, ank, 14, 12.5, { x: 1, y: 0, d: 0.05 * Math.sign(d) });
    let knee = L.k, a2 = L.e, toe = fb3(a2.x + 5.2, ft.y, d), heel = fb3(a2.x - 2.2, ft.y, d);
    if (isN && kn > 0) {
      // the near knee down on the floor behind, the shin lying back along it, the toes curled under
      const kq = fb3(hip.x - 1.5, -1.8, d), aq = fb3(hip.x - 13, -1.6, d);
      knee = fb3(lerp(knee.x, kq.x, kn), lerp(knee.y, kq.y, kn), d); a2 = fb3(lerp(a2.x, aq.x, kn), lerp(a2.y, aq.y, kn), d);
      toe = fb3(lerp(toe.x, aq.x - 4, kn), lerp(toe.y, -0.5, kn), d); heel = fb3(lerp(heel.x, aq.x + 1, kn), lerp(heel.y, -3.5, kn), d);
    }
    return { hip: hp, knee, ank: a2, toe, heel };
  };
  return { hip, B, C, H, SC, N0, sN, sF, aN, aF, sword, sep, legs: { N: leg(ftN, 4.6, true), F: leg(ftF, -4.6, false) }, ph };
}
// where its parts are on the screen (from its feet, facing left)
function fbPoints(p) {
  const J = fbJoints(p), T = q => ({ x: -q.x, y: q.y });
  return { tip: T(J.sword.tip), mid: T(J.sword.mid), guard: T(J.sword.guard), grip: T(J.sword.G), head: T(J.H(2, -6)), chest: T(J.B(3, -12)), footF: T(J.legs.F.toe), footN: T(J.legs.N.toe) };
}

// ---------------------------------------------------------------- drawing
function fbDraw(p, st, o = {}) {
  const J = fbJoints(p), S = FB.S * (p.gs || 1), tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const K = scStart(st, FB, (p.gs || 1) > 1.05 || Math.abs(p.tilt || 0) > 20 ? [-180, -180, 180, 120] : [-125, -140, 125, 18], 0, p.yaw || 0), M = scM();
  const P = (q, dd) => scPoint(T, FB.tilt)(q, dd == null ? q.d || 0 : dd);
  const PH = (() => { const f = scHead(T, FB.tilt, J.N0, p.hyaw || 0); return (q, dd) => f(q, dd == null ? q.d || 0 : dd); })();
  const ds = Math.cos((p.yaw || 0) * D2R) < 0 ? -1 : 1;
  const dg = clamp(p.drag || 0, -12, 12), br = 1 + 0.03 * (p.breath || 0);
  const pl = p.pl == null ? 3 : p.pl;
  const ice = [], spike = (q, len, r) => ice.push([q, len, r]);
  const { B, C, H, sword } = J;

  // ---- the cape: torn and frozen stiff, hanging from the shoulders down the back
  {
    const top = [C(-3, -19, 7), C(-5, -19.5, 0), C(-3, -19, -7)];
    const sway = dg * 0.25;
    for (let i = 0; i < 5; i++) {
      const k = i / 4, d = lerp(6, -6, k), x0 = lerp(top[0].x, top[2].x, k) - 2, y0 = lerp(top[0].y, top[2].y, k);
      const len = 22 + 7 * hash2(i, 3, 41), bx0 = Math.min(x0 - 5, J.hip.x - 9) - 2 * hash2(i, 1, 41) + sway;
      const a = fb3(x0 + 1.5, y0, d - 1), b = fb3(x0 - 2.5, y0, d - 1), c = fb3(bx0 - 2, y0 + len, d - 1.5), e = fb3(bx0 + 2.5, y0 + len - 3 - 3 * hash2(i, 2, 41), d - 1.5);
      M.poly([P(a), P(b), P(c), P(e)], 'cloak', { b: -0.05 });
      spike(fb3((c.x + e.x) / 2, (c.y + e.y) / 2 + 0.5, d - 1.6), 2.5 + 3 * hash2(i, 5, 41), 0.9);
    }
  }
  // ---- legs (far first does not matter: one depth buffer)
  const leg = (L, sd) => {
    M.mass(P(L.hip), P(L.knee), 4.6, 3.6, 'iron', 1.2);
    M.ball(P(L.knee), 2.9, 'iron', 1.6);
    M.mass(P(L.knee), P(L.ank), 3.5, 2.6, 'iron', 1.3);
    M.mass(P(L.heel), P(L.toe), 2.3, 1.8, 'dark', 1.2);
    M.mass(P(L.ank), P(fb3((L.ank.x + L.toe.x) / 2, (L.ank.y + L.toe.y) / 2 - 0.5, L.ank.d)), 2.6, 2.2, 'iron', 1.2);
    // a frozen fringe off the knee cop
    spike(fb3(L.knee.x + 1.6, L.knee.y + 2.2, L.knee.d + sd), 2.2, 0.8);
  };
  leg(J.legs.F, -1); leg(J.legs.N, 1);
  // ---- the hips: a skirt of plate (tassets) over the tabard
  for (const [x, d, r] of [[2.5, 4.5, 4.2], [-0.5, 0, 4.6], [-2.5, -4.5, 4.2]]) M.mass(P(B(x, -1, d)), P(fb3(B(x, -1).x + 0.6, B(x, -1).y + 6.5, d)), r, r * 0.86, 'iron', 1.1);
  // the tabard, once ember red: a front and a back panel hanging from the belt in torn, frozen points
  {
    const w0 = B(7.8, -3.5), b0 = B(-6.5, -3);
    for (const [base, sg, n] of [[w0, 1, 3], [b0, -1, 3]]) for (let i = 0; i < n; i++) {
      const d = lerp(4.5, -4.5, i / (n - 1)), len = 15 + 6 * hash2(i, sg + 3, 43), sw = -dg * 0.3 * sg;
      const a = fb3(base.x - 2.6, base.y, d), b = fb3(base.x + 2.4, base.y, d), c = fb3(base.x + 2.2 + sw + sg * 1.5, base.y + len, d), e = fb3(base.x - 2.4 + sw + sg * 1.5, base.y + len - 4, d);
      M.poly([P(a), P(b), P(c), P(e)], 'cloth', { z: sg > 0 ? 0.6 : -0.6 });
      spike(fb3(c.x - 0.5, c.y + 0.3, d), 1.6 + 2.2 * hash2(i, sg, 44), 0.7);
    }
  }
  // ---- the torso: a deep breastplate, broad at the chest, a heavy back
  M.mass(P(B(0.5, -3)), P(B(1, -8.5)), 6.2, 7 * br, 'iron', 1.4);
  M.mass(P(B(1.5, -10)), P(B(1.5, -16.5)), 7.8 * br, 8.2 * br, 'iron', 1.5);
  M.ball(P(B(4.2, -12.5, 0)), 6.4 * br, 'iron', 2);
  M.mass(P(B(-2.5, -11.5)), P(B(-2, -17)), 6 * br, 6.4 * br, 'iron', 1.1);
  // the belt
  M.mass(P(B(0.5, -3.5, 0)), P(B(0.5, -4.5, 0)), 7.9, 7.9, 'dark', 0.8);
  // the gorget, and the great helm on it: a deep bucket with a sloped, ridged visor and a swept fin
  M.mass(P(J.N0), P(B(1.2, -18)), 4.4, 5.6, 'iron', 1.3);
  M.mass(PH(H(0.4, -3.4)), PH(H(0.6, -10.6)), 5.6, 5.4, 'iron', 1.8);
  M.mass(PH(H(2.8, -4.8)), PH(H(6, -6.6)), 3.8, 2.8, 'iron', 2);
  M.mass(PH(H(5.2, -4.4)), PH(H(6.4, -3.2)), 2.5, 1.9, 'iron', 1.5);
  {
    // the fin: a blade of iron swept back off the crown, ragged at its back edge
    const f = [H(2.5, -12.4, 0), H(-0.5, -16.4, 0), H(-7.5, -17.4, 0), H(-15, -15.4, 0), H(-9, -13.2, 0), H(-4.5, -11.4, 0)];
    M.poly([PH(f[0], 0.6), PH(f[1], 0.6), PH(f[2], 0.6), PH(f[5], 0.6)], 'dark', { b: 0.1 });
    M.poly([PH(f[2], 0.6), PH(f[3], 0.6), PH(f[4], 0.6), PH(f[5], 0.6)], 'dark', { b: 0.05 });
    spike(H(-10.5, -12.4, 0.6), 3, 0.8);
  }
  spike(H(3.5, -2.2, 2), 3.2, 0.9); spike(H(1, -2.4, -2), 2.4, 0.8);

  // ---- the arms
  const arm = (S0, A, sd) => {
    M.mass(P(S0), P(A.k), 3.7, 3.1, 'iron', 1.3);
    M.ball(P(A.k), 2.8, 'iron', 1.7);
    M.mass(P(A.k), P(A.e), 3, 2.5, 'iron', 1.4);
    M.ball(P(fb3(A.e.x, A.e.y, A.e.d)), 2.7, 'dark', 1.3);
    spike(fb3(A.k.x - 0.5, A.k.y + 2.2, A.k.d + sd * 0.5), 2.6, 0.8);
  };
  arm(J.sF, J.aF, -1); arm(J.sN, J.aN, 1);
  // the pauldrons: three lames each, stepping down over the shoulder; their ice crusts are the plates
  const pauldron = (s, sd, crust) => {
    const o = (x, y) => fb3(s.x + x, s.y + y, s.d + sd * 1.2);
    M.mass(P(o(-1.6, -1.6)), P(o(2, -1)), 5.6, 5.2, 'iron', 2);
    M.mass(P(o(-2.4, 1.6)), P(o(2.6, 2.2)), 5, 4.6, 'iron', 1.7);
    M.mass(P(o(-2.2, 4.4)), P(o(2.8, 4.8)), 4.3, 3.9, 'iron', 1.5);
    if (crust) {
      // a crust of ice frozen on, grown out into a crown of crystals
      M.mass(P(o(-3.4, -4.4)), P(o(3, -4)), 4.4, 4, 'ice', 2.4);
      M.ball(P(o(-0.6, -6.6)), 3.4, 'ice', 2.4);
      for (const [x, a, l, r] of [[-4.2, 1.1, 6, 1.8], [-1.6, 0.4, 10, 2.2], [1, -0.05, 8, 2], [3.4, -0.7, 5.5, 1.6]]) M.horn(P(o(x, -6.4)), { x: -a * 0.7, y: sd * 0.2, u: 1 }, { x: -a, y: 0, u: 1 }, l, r, 'ice', 2, 2.6);
      for (let i = 0; i < 4; i++) spike(o(-4 + i * 2.8, 6.8 + 0.6 * hash2(i, sd + 4, 45)), 2.6 + 3.6 * hash2(i, sd + 2, 45), 1);
    } else for (let i = 0; i < 2; i++) spike(o(-2 + i * 3.6, 7), 1.6 + hash2(i, sd, 46) * 1.2, 0.7);
  };
  // (the order the ice comes off in: the chest crust first, then the near pauldron, then the far one)
  pauldron(J.sF, -1, pl >= 3); pauldron(J.sN, 1, pl >= 2);
  if (pl >= 1) {
    // the chest crust: a slab of ice frozen over the breastplate, jagged at its edges
    M.mass(P(B(5.5, -9, 1.5)), P(B(6, -15.5, 1.5)), 4.2, 4.8, 'ice', 1.8);
    M.mass(P(B(4.5, -12, 4.5)), P(B(4, -16, 4)), 3, 2.6, 'ice', 1.8);
    spike(B(8.5, -7.6, 1.5), 3.4, 1); spike(B(6.8, -7.4, 4), 2.4, 0.8);
  }

  // ---- the sword: a wide black blade, a heavy guard, a long grip wound in leather, a pommel like a fist
  // (p.bare: drawn without it, for the scene where the stranger takes it away: js/scenes-b.js)
  if (!p.bare) {
    const { G, u } = sword, n = { x: -u.y, y: u.x }, d = G.d + 0.5;
    const at = (k, w) => fb3(G.x + u.x * k + n.x * w, G.y + u.y * k + n.y * w, d);
    const g0 = FB_HILT.guard, L = FB_BLADE;
    // the blade, broad at the guard, a long even taper and a clipped point
    M.poly([P(at(g0, 2.3)), P(at(g0 + L * 0.8, 1.9)), P(at(g0 + L, 0.2)), P(at(g0 + L * 0.93, -1.4)), P(at(g0 + L * 0.5, -2.1)), P(at(g0, -2.3))], 'blade', { b: 0.04 });
    M.mass(P(at(g0 - 0.4, 4.6)), P(at(g0 - 0.4, -4.6)), 1.4, 1.4, 'dark', 1.6);
    M.ball(P(at(g0 - 0.4, 0)), 2, 'dark', 1.6);
    M.mass(P(at(g0 - 1, 0)), P(at(-FB_HILT.pommel + 1.2, 0)), 1.25, 1.25, 'grip', 0.6);
    M.ball(P(at(-FB_HILT.pommel, 0)), 1.9, 'dark', 1.8);
  }
  // (plan 22) what the new fight adds to its body: the giant's crust of ice, the ember in its chest (js/foes/bearer2-fx.js)
  if (FB.more) FB.more({ M, P, PH, J, p, spike, K });
  // ---- ice: icicles hanging from every rim (frozen in the mere)
  for (const [q, len, r] of ice) M.horn(P(q), { x: 0, y: 0, u: -1 }, { x: 0, y: 0, u: -1 }, len, r, 'ice', 2, 1.6);
  M.flush(1);

  // ---- details
  // the visor's two slits, far apart, cold; brighter as it means it
  const eyeA = 0.35 + 0.35 * clamp(p.cold || 0, 0, 1);
  // (a dark slit cut across the visor first, the light in it)
  M.line(PH(H(7.2, -6.6, 2.6 * ds)), PH(H(8.2, -6.4, -1.5 * ds)), PK('#020306'), 2.6, true);
  M.line(PH(H(5, -6.8, 3.8 * ds)), PH(H(7.2, -6.6, 2.6 * ds)), PK('#020306'), 2.6, true);
  const eye = (q, w) => { const C = K.C; let seen = false; for (let i = 0; i < w; i++) seen = M.dot(PH(fb3(q.x - i * 0.9, q.y, q.d)), C.eyeP, 3) || seen; if (seen) M.glow(PH(q), 2.4, eyeA, C.glow); };
  eye(H(7.6, -6.6, 2.4 * ds), 2); eye(H(8.4, -6.5, -1.2 * ds), 1);
  // the breastplate's ridge catching the light, the plate seams cut dark
  for (let k = 0; k <= 8; k++) M.dot(P(B(lerp(5.4, 9.6, k / 8 * 0) + 5.2 + Math.sin(k / 8 * Math.PI) * 0.8, lerp(-6, -17, k / 8), 0.5)), PK(k % 3 ? '#8aa2b6' : '#d0e0ec'), 2.4);
  for (const L of [J.legs.N, J.legs.F]) for (const k of [0.33, 0.66]) { const a = M.mix(P(L.hip), P(L.knee), k); M.line(M.add(a, { x: 3, y: 0, u: 0.4 }), M.add(a, { x: -3, y: 0, u: -0.4 }), PK('#020306'), 1.8, true); }
  for (const A of [J.aN, J.aF]) { const a = M.mix(P(A.k), P(A.e), 0.5); M.line(M.add(a, { x: 0, y: 0, u: 2.4 }), M.add(a, { x: 0.6, y: 0, u: -2.4 }), PK('#020306'), 1.8, true); }
  // the blade's core: a dead ember line down the fuller; frost runs along it with the cold ember, fire when lit
  if (!p.bare) {
    const { G, u } = sword, d = G.d + 1.2, g0 = FB_HILT.guard + 1.5, L = FB_BLADE * 0.86, cold = clamp(p.cold || 0, 0, 1), lit = clamp(p.lit || 0, 0, 1);
    const pts = [];
    for (let k = 0; k <= L; k += 1) pts.push(fb3(G.x + u.x * (g0 + k), G.y + u.y * (g0 + k), d));
    pts.forEach((q, i) => {
      const k = i / pts.length;
      let c = FB.core.dead;
      if (lit > 0.05) c = FB.core.hot[k < lit * 0.95 ? (hash2(i, 1, 47) < 0.5 ? 2 : 1) : 0];
      else if (cold > 0.05 && k < cold * 1.1) c = FB.core.cold[k > cold * 0.95 ? 2 : hash2(i, Math.floor((p.cold || 0) * 9), 47) < 0.3 ? 2 : 1];
      M.dot(P(q), c, 2.2);
    });
    if (cold > 0.05 && lit < 0.05) { M.glow(P(pts[Math.floor(pts.length * 0.5)]), 6 + 8 * cold, 0.12 + 0.2 * cold, FB.light.glow); M.glow(P(pts[Math.min(pts.length - 1, Math.floor(pts.length * cold))]), 3, 0.3 * cold, '#d8f4ff'); }
    // the blade's lit edge, a hard line along the top
    const n = { x: -u.y, y: u.x };
    for (let k = 4; k < FB_BLADE - 2; k += 1) M.dot(P(fb3(G.x + u.x * (FB_HILT.guard + k) + n.x * 2, G.y + u.y * (FB_HILT.guard + k) + n.y * 2, d)), PK(k % 7 === 0 ? '#8a8aa0' : '#3a3a4a'), 1.4);
  }
  // rime on what faces up: a scatter of frost along the tops of the shoulders, helm, arms and thighs
  for (let i = 0; i < 70; i++) {
    const which = i % 7, h = hash2(i, 3, 48);
    let q;
    if (which < 2) { const s = which ? J.sN : J.sF; q = fb3(s.x - 3 + 6 * h, s.y - 4 - hash2(i, 4, 48) * 2, s.d + (which ? 2 : -2)); }
    else if (which === 2) q = H(-4 + 8 * h, -10 - hash2(i, 4, 48), 1);
    else if (which === 3) q = fb3(lerp(J.aN.k.x, J.aN.e.x, h), lerp(J.aN.k.y, J.aN.e.y, h) - 2.2, J.aN.e.d + 1);
    else if (which === 4) q = fb3(lerp(J.legs.N.hip.x, J.legs.N.knee.x, h) + 1, lerp(J.legs.N.hip.y, J.legs.N.knee.y, h) - 1, 6);
    else q = B(-2 + 9 * h, -18 - hash2(i, 4, 48) * 1.5, (hash2(i, 5, 48) - 0.5) * 10);
    M.dot(P(q), FB.rime[Math.floor(hash2(i, 6, 48) * 4)], 1.8);
  }
  if (FB.after) FB.after({ M, P, PH, J, p, K });          // (plan 22) the ember in its chest, on top (js/foes/bearer2-fx.js)
  // where the blade is on the screen, for the fire that runs on it once it is lit (FX_KINDS.fbBlade)
  st.fbBlade = { a: M.Q(P(sword.guard)), b: M.Q(P(sword.tip)), lit: Math.abs(((p.yaw || 0) % 360 + 540) % 360 - 180) < 90 ? clamp(p.lit || 0, 0, 1) : 0 };          // (turned away, the blade is behind it: no fire drawn over its back)
  sprKeep(st, true, o.tint, '#bfe2ff');
}

// ---------------------------------------------------------------- the art
ART.bearerFB = {
  rest: 'idle', facing: 'left', poses: FB_POSES,
  hitY: 34, hitX: 8, front: 16, wide: 44, tall: 64, face: { x: -6, y: -58 }, mass: 2.4,
  stride: 22, stepSfx: 'fbStep', stepShake: 0.6,
  shoulder: p => ({ x: -2, y: -Math.round(46 - (p.crouch || 0)) }),
  // struck: rocked back on its heels, the sword's point lifting, the head snapping back; low blows fold it forward
  hurt: h => (h.down ? { lean: 16, crouch: 4, head: 18, sw: 30 } : { lean: -8, bx: -3, crouch: 1, head: -10, tw: -28, sw: 74, gy: 5, fN: -1.5 }),
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => q % P;
    p.breath = Math.sin(q * 1.6);
    p.crouch += 0.4 * (1 + p.breath); p.gy += 0.5 * p.breath;
    p.head += Math.sin(q * 0.5) * 2; p.hyaw += Math.sin(q * 0.37 + 1) * 6;
    p.sw += Math.sin(q * 0.8) * 1.5;
    // its quirk: now and then it rolls its wrists and turns the blade over, slow and heavy, as if remembering the form
    const r = cyc(9.3);
    if (r < 2.2) {
      const k = Math.sin(Math.PI * clamp(r / 2.2, 0, 1));
      p.sw += 34 * Math.sin(Math.PI * 2 * clamp(r / 2.2, 0, 1)) * 0.5 + 18 * k; p.gy -= 3 * k; p.gx += 2 * k; p.tw -= 6 * k; p.cold = Math.max(p.cold, 0.35 * k);
    }
    if (c.aimed) { p.sw = 40; p.gy = 6; p.lean += 3; p.hyaw = 0; p.cold = Math.max(p.cold, 0.4); }
  },
  // what of the fight shows on its body: how many ice plates are whole, and the blade lit by the hero's fire
  state(v, p, t) {
    const u = v.u;
    if (u.platesMax) p.pl = u.plates;
    const lit = FB_FILM.lit || (u.dark === null && KITS[u.kind] && KITS[u.kind].darkBlade) ? 1 : 0;
    if (lit && v.fbLitT == null) {
      v.fbLitT = t;
      // the moment the hero's fire catches on the dark blade: a flash, a jolt, the word, a roar of flame
      if (!FB_FILM.lit && typeof View !== 'undefined' && View.lights) {
        View.lights.push({ x: v.x, y: v.y - 40, r: 90, col: FB_HOT, a: 0.55, t0: t, life: 0.5 });
        View.shake = { t0: t, amp: 4 };
        View.num(u, null, 0, 'THE BLADE CATCHES FIRE', 'word', t + 0.1);
        Sfx.play('fbLit', 0);
        Fx.kind('tongues', { x: v.x - 10, y: v.y + 1, w: 16, ry: 4, n: 7, h: 26, life: 0.9, spread: 0.15, seed: 97, t0: t });
      }
    }
    if (!lit) v.fbLitT = null;
    p.lit = lit ? Math.round(clamp((t - v.fbLitT) / 0.6, 0, 1) * 10) / 10 : 0;
    if (FB_FILM.lit) p.lit = 1;
    if (p.lit > 0 && !u.down) { p.ft = Math.floor(t * 12); Fx.kind('fbBlade', { v, t0: t, life: 1 / 30 }); }
  },
  draw: fbDraw,
};

// (filming pages only: &lit=1 the blade burns from the start, &plates=0..3 how many ice plates are whole)
const FB_FILM = { lit: false };
if (typeof location !== 'undefined' && /\/tools\//.test(location.pathname)) {
  const q = new URLSearchParams(location.search);
  FB_FILM.lit = q.get('lit') === '1';
}

// ---------------------------------------------------------------- effects
// The blade burning once the hero's fire has lit it: one body of fire along the drawn blade (skBlaze), hottest at
// the guard, licking up off the edge and blown back as it swings.
FX_KINDS.fbBlade = function (q, e, u, dt, t) {
  const v = e.v, B = v.st && v.st.fbBlade;
  if (!B || !B.lit || (v.u.down && !v.fbFallLit)) return;          // (plan 30: in its own fall it burns a moment more)
  const ax = v.x + B.a.x, ay = v.y + B.a.y, bx = v.x + B.b.x, by = v.y + B.b.y, k = B.lit;
  const x0 = Math.floor(Math.min(ax, bx) - 14), y0 = Math.floor(Math.min(ay, by) - 44), W = Math.ceil(Math.abs(bx - ax) + 36), H = Math.ceil(Math.abs(by - ay) + 54);
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
  skBlaze(q, x0, y0, W, H, (x, y) => {
    const s = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1), px = ax + dx * s - x, py = ay + dy * s - y, d = Math.hypot(px, py);
    const w = 3.6 - 1.6 * s;
    return d < w ? k * (1.15 - 0.4 * s) * (1 - d / w * 0.6) : 0;
  }, { len: 24, wind: -0.12, seed: 61, t });
};

// Ice chips knocked off its crust where it is struck: pale flakes thrown back the way the blow went, turning, landing
// at their own depths, then going in see-through steps. Whole pixels, hashed.
FX_KINDS.fbChips = function (q, e, u, dt) {
  const ga = q.globalAlpha, T = ['#ffffff', '#cfe8fa', '#86b4e2', '#3a5e84'];
  q.globalAlpha = ga * (u < 0.6 ? 1 : u < 0.75 ? 0.66 : u < 0.9 ? 0.4 : 0.2);
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), late = h(7) * 0.06, a = Math.max(0, dt - late);
    if (dt < late) continue;
    const vx = e.dir * (20 + 70 * h(1)) * (e.spread || 1), vy = -(40 + 80 * h(2)), fy = e.floorY + Math.round((h(5) - 0.35) * 8);
    let x = e.x + vx * a, y = e.y + vy * a + 260 * a * a;
    const down = y >= fy;
    if (down) { y = fy; x = e.x + vx * (-vy + Math.sqrt(Math.max(0, vy * vy + 4 * 260 * (fy - e.y)))) / (2 * 260); }
    const c = T[Math.floor(h(3) * 3)], big = h(4) < 0.4;
    fxPx(q, Math.round(x), Math.round(y), c);
    if (big) fxPx(q, Math.round(x) + (down ? 1 : (Math.floor(a * 20 + i) % 2 ? 1 : 0)), Math.round(y) - (down ? 0 : 1), T[3]);
  }
  q.globalAlpha = ga;
};

// (more moves, Frozen Bearer) Ice Hurl's slab: one great block of the mere's ice, faceted (a lit top, a pale face, a
// shadowed side, one white streak, a dark outline), whole pixels. Torn up on the blade's point it rides the drawn tip
// (st.fbBlade), hidden below the floor line while it comes up out of the ice; thrown, it flies in one arc to him,
// turning; it breaks there, and three big pieces go up and come down on him at the shard blows (e.rain), the rest of
// it falling round him. All a function of the clock.
const FB_SLAB = { out: [[-14, -4], [-9, -8], [-2, -7], [5, -9], [13, -5], [14, 3], [9, 8], [-4, 7], [-12, 6]],
  top: [[-14, -4], [-9, -8], [-2, -7], [5, -9], [13, -5], [8, -2], [-6, -1]], side: [[13, -5], [14, 3], [9, 8], [8, -2]] };
const FB_CHUNK = { out: [[-4, -3], [1, -5], [5, -1], [3, 4], [-3, 4]], top: [[-4, -3], [1, -5], [5, -1], [0, 0]], side: [[5, -1], [3, 4], [0, 0]] };
function fbPolyPx(q, pts, c, floorY) {
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  q.fillStyle = c;
  for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
    if (y > floorY) break;
    const xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb >= xa) q.fillRect(xa, y, xb - xa + 1, 1); }
  }
}
function fbLinePx(q, a, b, c, floorY) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= n; i++) { const x = Math.round(lerp(a[0], b[0], i / n)), y = Math.round(lerp(a[1], b[1], i / n)); if (y <= floorY) fxPx(q, x, y, c); }
}
function fbBlock(q, S, x, y, ang, k, floorY) {
  const c = Math.cos(ang), s = Math.sin(ang), T = pts => pts.map(([px, py]) => [x + (px * c - py * s) * k, y + (px * s + py * c) * k]);
  const out = T(S.out);
  fbPolyPx(q, out, '#86b8e0', floorY);
  fbPolyPx(q, T(S.top), '#dcf2ff', floorY);
  fbPolyPx(q, T(S.side), '#4f7bb0', floorY);
  if (S === FB_SLAB) { const st = T([[-8, -3], [4, -4.5], [-3, 1], [1, 6]]); fbLinePx(q, st[0], st[1], '#ffffff', floorY); fbLinePx(q, st[2], st[3], '#3a5e84', floorY); }
  for (let i = 0; i < out.length; i++) fbLinePx(q, out[i], out[(i + 1) % out.length], '#1a2d48', floorY);
}
FX_KINDS.fbSlab = function (q, e, u, dt, t) {
  const v = e.v, ga = q.globalAlpha;
  if (t < e.rel) {
    const B = v.st && v.st.fbBlade;
    if (!B) return;
    const ax = v.x + B.a.x, ay = v.y + B.a.y, bx = v.x + B.b.x, by = v.y + B.b.y, L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
    // speared on the point: the slab's middle a little back up the blade, tipped a little with it
    const x = bx - ux * 6, y = by - uy * 6, ang = Math.atan2(uy, ux) * 0.35 + (ux < 0 ? 0 : 0);
    e.R = { x, y, ang };
    // (it shivers as it is wrenched up out of the ice)
    const sh = t < e.free ? (Math.floor(t * 30) % 2 ? 1 : -1) * 0.6 : 0;
    fbBlock(q, FB_SLAB, Math.round(x + sh), Math.round(y), ang, e.k, e.floorY);
    return;
  }
  const R = e.R || { x: v.x - 30, y: v.y - 80, ang: 0 };
  if (t < e.hit) {
    const s = (t - e.rel) / (e.hit - e.rel), x = lerp(R.x, e.tx, s), y = lerp(R.y, e.ty, s) - 4 * e.apex * s * (1 - s);
    fbBlock(q, FB_SLAB, Math.round(x), Math.round(y), R.ang - 2.4 * s, e.k, e.floorY + 40);
    return;
  }
  // broken on him: three big pieces up and down onto him again, the rest round him to the floor
  const a = t - e.hit;
  e.rain.forEach((L, i) => {
    if (t >= L) return;
    const s = (t - e.hit) / (L - e.hit), ox = (i - 1) * 9 * e.dir, h = 16 + 8 * i;
    const x = e.tx + ox * Math.sin(Math.PI * s * 0.9) + (i - 1) * 2, y = e.ty - 6 - h * 4 * s * (1 - s) + 8 * s;
    fbBlock(q, FB_CHUNK, Math.round(x), Math.round(y), i * 1.3 + s * 3 * (i % 2 ? 1 : -1), 1.8 - 0.15 * i, e.floorY + 40);
  });
  q.globalAlpha = ga * (a < 0.9 ? 1 : a < 1.1 ? 0.66 : a < 1.3 ? 0.4 : 0.2);
  for (let i = 0; i < 4; i++) {
    const h = j => hash2(i, j, 131), vx = (i < 2 ? -1 : 1) * (18 + 26 * h(1)), vy = -(50 + 40 * h(2)), fy = e.floorY - 1 + Math.round(h(3) * 4);
    let x = e.tx + vx * a, y = e.ty + vy * a + 300 * a * a;
    if (y > fy) { y = fy; x = e.tx + vx * ((-vy + Math.sqrt(vy * vy + 4 * 300 * (fy - e.ty))) / 600); }
    fbBlock(q, FB_CHUNK, Math.round(x), Math.round(y), y >= fy ? i : i + a * 6, 0.7, e.floorY + 1);
  }
  q.globalAlpha = ga;
};

const FB_COLD = [150, 205, 255], FB_HOT = [255, 160, 80];
ART.bearerFB.hitFx = function (v, t, dir, k, c) {
  Fx.kind('fbChips', { x: c.x + dir * 4, y: c.y, dir, n: Math.round(3 + 5 * k), floorY: v.y + 2, t0: t, life: 1.1, seed: Math.floor(t * 53) });
  if (typeof FX_KINDS.sgMist === 'function') Fx.kind('sgMist', { x: c.x + dir * 3, y: c.y + 6, w: 7, h: 5, n: 3, life: 0.7, grow: 0.12, hold: 0.25, rise: 6, drift: dir * 14, dens: 0.5 * k + 0.2, t0: t, seed: Math.floor(t * 97) });
};
// a plate of its ice crust breaks off: a burst of big chips and a cold flash
ART.bearerFB.onSunder = function (V, v, e) {
  Fx.kind('fbChips', { x: v.x + 4, y: v.y - 40, dir: 1, spread: 0.8, n: 9 * e.sunder, floorY: v.y + 2, t0: e.t + 0.02, life: 1.6, seed: 5 + e.sunder + (e.t * 10 | 0) });
  Fx.kind('fbChips', { x: v.x - 4, y: v.y - 36, dir: -1, spread: 0.6, n: 5 * e.sunder, floorY: v.y + 2, t0: e.t + 0.04, life: 1.6, seed: 9 + e.sunder + (e.t * 10 | 0) });
  V.lights.push({ x: v.x, y: v.y - 40, r: 44, col: FB_COLD, a: 0.35, t0: e.t + 0.02, life: 0.3 });
  Sfx.play('fbIce', 0.03);
};

// ---------------------------------------------------------------- effects timed to its moves
ART.bearerFB.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), strike = V.strikeAt(a), hy = tv.art.hitY || 22, t0 = a.t0, y = a.actor.y;
  const hasMist = typeof FX_KINDS.sgMist === 'function', hasFrost = typeof FX_KINDS.sgFrost === 'function';
  const mist = (key, at, o) => { if (hasMist && due(key, at)) Fx.kind('sgMist', Object.assign({ t0: at, seed: (Math.round(at * 31) + key.length * 7) | 0 }, o)); };
  const crack = (o) => { if (hasFrost) Fx.kind('sgFrost', o); };
  const ice = (o) => { if (typeof FX_KINDS.sgIce === 'function') Fx.kind('sgIce', o); };
  // where a pose puts its sword's point on the stage, at a given place (x) along the floor
  const tipAt = (pose, x) => { const s = fbJoints(FB_POSES[pose]).sword; return { x: x - s.tip.x, y: y + s.tip.y }; };
  const atX = k => lerp(a.actor.x, strike.x, k);
  // every blow that leaves frost: a cold breath where it bites
  a.blows.forEach((b, i) => {
    if (b.def.inflict && b.def.inflict.id === 'frost' && due('fr' + i, b.L + 0.02)) {
      mist('frm' + i, b.L + 0.02, { x: tv.x, y: tv.y - 8, ground: tv.y + 1, w: 10, h: 10, n: 4, life: 0.9, grow: 0.12, hold: 0.3, rise: 8, drift: -dir * 8, dens: 0.7 });
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 34, col: FB_COLD, a: 0.3, t0: b.L, life: 0.18 });
      Sfx.play('frost', b.L + 0.03 - t);
    }
  });
  if (a.id === 'fbThree' || a.id === 'fbThreeF') {
    // the last of the three cuts goes down into the ice: a crack runs on past him from the point
    const b = a.blows[2];
    if (b && due('c3', b.L + 0.12)) {
      const p = tipAt('tCf', strike.x);
      Sfx.play('fbIce', b.L + 0.12 - t); V.shake = { t0: b.L + 0.12, amp: 2.5 };
      crack({ x0: p.x, x1: p.x + dir * 26, y: y + 2, dur: 0.16, life: 1.8, fan: 4, t0: b.L + 0.12, seed: 7 });
      Fx.dust({ x: p.x, y, dir, n: 4, t0: b.L + 0.12 });
    }
  }
  if (a.id === 'fbCleave') {
    const b = a.blows[0], hit = b ? b.L + a.move.frost : 0;
    if (b && due('roar', t0 + 1.0)) Sfx.play('fbBreath', t0 + 1.0 - t);
    // the blade held high gathers the cold: a light growing at its point
    if (b && due('gl', t0 + 1.4)) { const p = tipAt('clHigh', a.actor.x); V.lights.push({ x: p.x, y: p.y + 8, r: 46, col: FB_COLD, a: 0.3, t0: t0 + 1.4, life: hit - t0 - 1.4, grow: true }); }
    mist('clM', t0 + 1.5, { x: a.actor.x + 4, y: y + 1, w: 26, h: 8, n: 6, life: 1.8, grow: 0.5, hold: 0.5, rise: 3, drift: 0, dens: 0.55 });
    // down into the ice: the floor splits from the point to him
    if (b && due('hit', hit)) {
      const p = tipAt('clDown', a.actor.x);
      Sfx.play('fbSlam', hit - t); Sfx.play('fbIce', hit + 0.04 - t);
      V.shake = { t0: hit, amp: 5 };
      V.lights.push({ x: p.x, y: y - 10, r: 40, col: FB_COLD, a: 0.2, t0: hit, life: 0.16 });
      for (const dd of [-1, 1]) Fx.dust({ x: p.x + dd * 6, y, dir: dd, n: 6, t0: hit });
      mist('hitM', hit, { x: p.x, y: y + 1, w: 22, h: 10, n: 6, life: 1.6, grow: 0.18, hold: 0.3, rise: 4, drift: 0, dens: 0.8 });
      crack({ x0: p.x, x1: tv.x - dir * 2, y: y + 2, dur: -a.move.frost, life: 2.4, fan: 6, t0: hit, seed: 17 });
      crack({ x0: p.x, x1: p.x - dir * 14, y: y + 3, dur: 0.1, life: 1.8, fan: 3, t0: hit, seed: 19 });
    }
    // and at his feet the ice heaves up
    if (b && due('up', b.L)) {
      ice({ x: tv.x, y: tv.y + 2, w: 14, n: 7, big: 1.6, life: 1.1, t0: b.L, seed: 23 });
      Sfx.play('fbIce', b.L - t); V.shake = { t0: b.L, amp: 3 };
      V.lights.push({ x: tv.x, y: tv.y - 14, r: 56, col: FB_COLD, a: 0.4, t0: b.L, life: 0.22 });
      mist('upM', b.L + 0.05, { x: tv.x, y: tv.y + 1, w: 18, h: 10, n: 6, life: 1.4, grow: 0.2, hold: 0.3, rise: 6, drift: 0, dens: 0.7 });
    }
  }
  if (a.id === 'fbRise') {
    const [b1, b2] = a.blows;
    // the point dragged through the ice toward him, frost spraying up off it, then torn up through him
    if (b1 && due('drag', b1.L - 0.36)) {
      const p0 = tipAt('rsLow', strike.x), p1 = tipAt('rsDrag', strike.x);
      Sfx.play('fbScrape', b1.L - 0.36 - t);
      crack({ x0: p0.x, x1: p1.x, y: y + 2, dur: 0.3, life: 1.6, fan: 3, t0: b1.L - 0.36, seed: 31 });
    }
    if (b1 && due('rip', b1.L - 0.04)) {
      const p = tipAt('rsDrag', strike.x);
      Fx.kind('fbChips', { x: p.x, y: y - 2, dir, spread: 0.5, n: 8, floorY: y + 2, t0: b1.L - 0.04, life: 1.0, seed: 33 });
    }
    if (b2 && due('chop', b2.L)) { V.shake = { t0: b2.L, amp: 3.5 }; Sfx.play('fbSlam', b2.L + 0.02 - t); V.lights.push({ x: tv.x, y: tv.y - hy, r: 46, col: FB_COLD, a: 0.3, t0: b2.L, life: 0.16 }); }
    if (b2 && due('chopF', b2.L + 0.3)) { const p = tipAt('rsChopF', strike.x); Fx.dust({ x: p.x, y, dir, n: 4, t0: b2.L + 0.3 }); crack({ x0: p.x, x1: p.x + dir * 12, y: y + 2, dur: 0.1, life: 1.4, fan: 3, t0: b2.L + 0.3, seed: 37 }); }
  }
  if (a.id === 'fbCharge') {
    const b = a.blows[0];
    if (b && due('go', b.L - 0.5)) { Sfx.play('fbGrunt', b.L - 0.55 - t); Fx.dust({ x: a.actor.x + 8, y, dir: -dir, n: 6, t0: b.L - 0.5 }); V.shake = { t0: b.L - 0.5, amp: 1.5 }; }
    for (const [i, k] of [[0, 0.3], [1, 0.62]]) if (b && due('st' + i, b.L - 0.5 + k * 0.5)) { Sfx.play('fbStep', b.L - 0.5 + k * 0.5 - t); Fx.dust({ x: atX(k), y, dir: -dir, n: 3, t0: b.L - 0.5 + k * 0.5 }); }
    if (b && due('hit', b.L)) {
      Sfx.play('fbSlam', b.L - t); V.shake = { t0: b.L, amp: 4, dir };
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 50, col: FB_COLD, a: 0.3, t0: b.L, life: 0.16 });
      Fx.dust({ x: tv.x - dir * 4, y: tv.y, dir, n: 7, t0: b.L });
      Fx.kind('fbChips', { x: tv.x - dir * 8, y: tv.y - 24, dir, n: 6, floorY: tv.y + 2, t0: b.L, life: 1.0, seed: 41 });
    }
  }
  if (a.id === 'fbEmber') {
    const bl = a.blows, b5 = bl[4];
    // the salute: the blade straight up before its face and the old ember in it waking cold; the mist rises round it
    if (due('sal', t0 + 1.05)) { Sfx.play('fbBreath', t0 + 0.9 - t); Sfx.play('fbChime', t0 + 1.2 - t); }
    if (due('salL', t0 + 1.0)) { const p = tipAt('emSaluteH', a.actor.x); V.lights.push({ x: p.x, y: p.y + 46, r: 44, col: FB_COLD, a: 0.3, t0: t0 + 1.0, life: 1.28, grow: true }); }
    mist('salM', t0 + 0.9, { x: a.actor.x + 2, y: y + 1, w: 30, h: 14, n: 7, life: 1.8, grow: 0.5, hold: 0.45, rise: 5, drift: 0, dens: 0.6 });
    // the dash in: a cold wake behind it
    if (due('dash', t0 + 1.98)) { Sfx.play('fbWhoosh', t0 + 2.0 - t); Fx.dust({ x: a.actor.x - dir * 4, y, dir: -dir, n: 6, t0: t0 + 1.98 }); }
    mist('dashM', t0 + 2.2, { x: atX(0.5), y: y + 1, w: 40, h: 8, n: 6, life: 1.2, grow: 0.2, hold: 0.3, rise: 3, drift: -dir * 10, dens: 0.55 });
    // the four quick cuts ring like the hero's own; the last comes from high over its head and splits the floor
    bl.slice(0, 4).forEach((b, i) => { if (due('ring' + i, b.L)) Sfx.play('fbRing', b.L - t, i); });
    if (b5 && due('up5', b5.L - 0.24)) { Sfx.play('fbRoar', b5.L - 0.3 - t); V.lights.push({ x: av.x, y: y - 80, r: 50, col: FB_COLD, a: 0.3, t0: b5.L - 0.24, life: 0.24, grow: true }); }
    if (b5 && due('hit5', b5.L)) {
      const p = tipAt('e5f', strike.x);
      Sfx.play('fbSlam', b5.L - t); Sfx.play('fbIce', b5.L + 0.05 - t);
      V.shake = { t0: b5.L, amp: 5 };
      V.lights.push({ x: tv.x, y: tv.y - 16, r: 54, col: FB_COLD, a: 0.3, t0: b5.L, life: 0.22 });
      crack({ x0: p.x, x1: p.x + dir * 30, y: y + 2, dur: 0.16, life: 2.2, fan: 6, t0: b5.L + 0.04, seed: 43 });
      crack({ x0: p.x, x1: strike.x - dir * 4, y: y + 3, dur: 0.2, life: 2.0, fan: 4, t0: b5.L + 0.04, seed: 47 });
      ice({ x: tv.x + dir * 4, y: tv.y + 2, w: 12, n: 6, big: 1.4, life: 1.0, t0: b5.L + 0.04, seed: 53 });
      mist('h5M', b5.L + 0.05, { x: tv.x, y: tv.y + 1, w: 24, h: 12, n: 7, life: 1.6, grow: 0.2, hold: 0.3, rise: 5, drift: 0, dens: 0.75 });
    }
  }
  if (a.id === 'fbFall') {
    const [b1, b2] = a.blows, lit = a.actor.dark === null || FB_FILM.lit;
    const col = lit ? FB_HOT : FB_COLD;
    // it sinks, gathering itself, the blade (burning, once lit) drawn back over its shoulder
    if (due('look', t0 + 0.4)) Sfx.play('fbBreath', t0 + 0.4 - t);
    if (b1 && due('gather', t0 + 1.0)) V.lights.push({ follow: av, r: 50, col, a: 0.3, t0: t0 + 1.0, life: b1.L - 0.84 - t0 - 1.0, grow: true });
    // the spring: off the ice in one leap, cracks where it pushed off
    if (b1 && due('spring', b1.L - 0.84)) {
      Sfx.play('fbSlam', b1.L - 0.84 - t); V.shake = { t0: b1.L - 0.84, amp: 2.5 };
      for (const dd of [-1, 1]) Fx.dust({ x: a.actor.x + dd * 8, y, dir: dd, n: 6, t0: b1.L - 0.84 });
      crack({ x0: a.actor.x, x1: a.actor.x - dir * 16, y: y + 2, dur: 0.1, life: 1.6, fan: 4, t0: b1.L - 0.84, seed: 59 });
    }
    if (b1 && due('roar', b1.L - 0.4)) Sfx.play('fbRoar', b1.L - 0.4 - t);
    // down: the whole weight and the blade together
    if (b1 && due('land', b1.L)) {
      const p = tipAt('efF', strike.x);
      Sfx.play('fbSlam', b1.L - t); V.shake = { t0: b1.L, amp: 6 };
      V.lights.push({ x: tv.x, y: tv.y - 14, r: 60, col, a: 0.32, t0: b1.L, life: 0.22 });
      for (const dd of [-1, 1]) Fx.dust({ x: strike.x + dd * 10, y, dir: dd, n: 8, t0: b1.L });
      crack({ x0: p.x, x1: p.x + dir * 34, y: y + 2, dur: 0.14, life: 2.2, fan: 6, t0: b1.L + 0.02, seed: 61 });
      crack({ x0: p.x, x1: strike.x - dir * 6, y: y + 3, dur: 0.14, life: 2.0, fan: 4, t0: b1.L + 0.02, seed: 67 });
    }
    // and what the blade holds bursts out of the floor where it struck: fire once lit, ice before
    if (b2 && due('burst', b2.L)) {
      const p = tipAt('efF', strike.x);
      V.shake = { t0: b2.L, amp: 4 };
      V.lights.push({ x: p.x, y: y - 20, r: 70, col, a: 0.36, t0: b2.L, life: 0.36 });
      if (lit) {
        Sfx.play('fbFlare', b2.L - t);
        Fx.kind('tongues', { x: (p.x + tv.x) / 2, y: y + 1, w: 20, ry: 4, n: 9, h: 34, life: 1.1, spread: 0.2, seed: 71, t0: b2.L });
        mist('steam', b2.L + 0.25, { x: (p.x + tv.x) / 2, y: y + 1, w: 30, h: 14, n: 7, life: 1.6, grow: 0.3, hold: 0.35, rise: 10, drift: 0, dens: 0.6 });
      } else {
        Sfx.play('fbIce', b2.L - t);
        ice({ x: (p.x + tv.x) / 2, y: y + 2, w: 20, n: 9, big: 2.2, life: 1.3, spread: 0.06, t0: b2.L, seed: 73 });
        mist('burstM', b2.L + 0.05, { x: (p.x + tv.x) / 2, y: y + 1, w: 26, h: 12, n: 7, life: 1.5, grow: 0.2, hold: 0.3, rise: 6, drift: 0, dens: 0.75 });
      }
    }
  }
  // ---- (more moves, Frozen Bearer)
  if (a.id === 'fbSkate') {
    const [b1, b2] = a.blows;
    // one push off the back foot, and the ice carries it: a long skid hiss, a white scar along the floor behind it
    if (b1 && due('push', b1.L - 0.58)) {
      Sfx.play('fbSkid', b1.L - 0.58 - t); V.shake = { t0: b1.L - 0.58, amp: 1.5 };
      Fx.dust({ x: a.actor.x + 8, y, dir: -dir, n: 7, t0: b1.L - 0.58 });
      crack({ x0: a.actor.x, x1: atX(0.95), y: y + 2, dur: 0.5, life: 1.8, fan: 2, t0: b1.L - 0.56, seed: 101 });
    }
    mist('skM', b1 ? b1.L - 0.4 : t0, { x: atX(0.45), y: y + 1, w: 36, h: 7, n: 6, life: 1.1, grow: 0.2, hold: 0.3, rise: 2, drift: -dir * 12, dens: 0.5 });
    if (b1 && due('hit1', b1.L)) {
      Sfx.play('fbSlam', b1.L - t); V.shake = { t0: b1.L, amp: 3.5, dir };
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 46, col: FB_COLD, a: 0.3, t0: b1.L, life: 0.16 });
      Fx.kind('fbChips', { x: strike.x - dir * 6, y: y - 1, dir, spread: 0.6, n: 6, floorY: y + 2, t0: b1.L, life: 1.0, seed: 103 });
    }
    // the turn: the blade low, a ring of cold mist off the ice round its feet
    if (b2 && due('spin', b2.L - 0.36)) { Fx.dust({ x: strike.x, y, dir: -dir, n: 5, t0: b2.L - 0.36 }); Fx.dust({ x: strike.x, y, dir, n: 4, t0: b2.L - 0.3 }); }
    mist('spM', b2 ? b2.L - 0.34 : t0, { x: strike.x, y: y + 1, w: 22, h: 8, n: 6, life: 1.0, grow: 0.2, hold: 0.25, rise: 4, drift: 0, dens: 0.55 });
    if (b2 && due('hit2', b2.L)) {
      Sfx.play('fbIce', b2.L - t); V.shake = { t0: b2.L, amp: 3 };
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 44, col: FB_COLD, a: 0.28, t0: b2.L, life: 0.16 });
      Fx.kind('fbChips', { x: tv.x, y: y - 2, dir, spread: 0.5, n: 7, floorY: y + 2, t0: b2.L - 0.02, life: 1.0, seed: 107 });
    }
  }
  if (a.id === 'fbStorm') {
    const bl = a.blows, b3 = bl[2], b6 = bl[5];
    [0, 1, 3, 4].forEach((i, n) => { const b = bl[i]; if (b && due('ring' + i, b.L)) Sfx.play('fbRing', b.L - t, n); });
    // the whole turn on the ice: a whirl of cold mist, and the heavy cut out of it splits the floor
    mist('wwM', b3 ? b3.L - 0.5 : t0, { x: strike.x, y: y + 1, w: 26, h: 12, n: 7, life: 1.2, grow: 0.3, hold: 0.3, rise: 6, drift: 0, dens: 0.6 });
    if (b3 && due('turn', b3.L - 0.5)) { Fx.dust({ x: strike.x - 6, y, dir: -dir, n: 5, t0: b3.L - 0.5 }); Fx.dust({ x: strike.x + 6, y, dir, n: 5, t0: b3.L - 0.4 }); }
    if (b3 && due('hit3', b3.L)) {
      const p = tipAt('ww3', strike.x);
      Sfx.play('fbSlam', b3.L - t); V.shake = { t0: b3.L, amp: 3 };
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 44, col: FB_COLD, a: 0.28, t0: b3.L, life: 0.15 });
      crack({ x0: p.x, x1: p.x + dir * 18, y: y + 2, dur: 0.12, life: 1.6, fan: 3, t0: b3.L + 0.06, seed: 109 });
    }
    // the shoulder: the sword down along its side, a step, its whole weight
    if (b6 && due('step', b6.L - 0.1)) { Sfx.play('fbStep', b6.L - 0.1 - t); Fx.dust({ x: strike.x + 8, y, dir: -dir, n: 5, t0: b6.L - 0.1 }); }
    if (b6 && due('hit6', b6.L)) {
      Sfx.play('fbSlam', b6.L - t); Sfx.play('fbIce', b6.L + 0.03 - t); V.shake = { t0: b6.L, amp: 5, dir };
      V.lights.push({ x: tv.x, y: tv.y - hy, r: 56, col: FB_COLD, a: 0.34, t0: b6.L, life: 0.2 });
      Fx.dust({ x: tv.x - dir * 4, y: tv.y, dir, n: 8, t0: b6.L });
      Fx.kind('fbChips', { x: tv.x - dir * 8, y: tv.y - 24, dir, n: 8, floorY: tv.y + 2, t0: b6.L, life: 1.0, seed: 113 });
    }
  }
  if (a.id === 'fbBerg') {
    const bl = a.blows, b1 = bl[0];
    const stab = t0 + 0.8, free = t0 + 1.55;
    // the point driven into the ice in front of it
    if (due('stab', stab)) {
      const p = tipAt('bgStab', a.actor.x);
      Sfx.play('fbSlam', stab - t); Sfx.play('fbIce', stab + 0.03 - t); V.shake = { t0: stab, amp: 2.5 };
      for (const dd of [-1, 1]) crack({ x0: p.x, x1: p.x + dd * 22, y: y + 2, dur: 0.3, life: 2.6, fan: 4, t0: stab + 0.02, seed: dd > 0 ? 117 : 119 });
      if (b1) Fx.kind('fbSlab', { v: av, t0: stab, life: (bl[bl.length - 1].L - stab) + 1.6, rel: b1.L - 0.42, hit: b1.L, free,
        rain: bl.slice(1).map(b => b.L), tx: tv.x + dir * 2, ty: tv.y - 20, apex: 22, k: 1.7, dir, floorY: y + 1 });
    }
    // the heave: the ice groans and gives, and the slab comes up on the point
    if (due('heave', stab + 0.15)) { Sfx.play('fbHeave', stab + 0.15 - t); V.shake = { t0: stab + 0.15, amp: 1.5 }; }
    if (due('tear', free - 0.1)) {
      const p = tipAt('bgPry', a.actor.x);
      Sfx.play('fbIce', free - 0.1 - t); V.shake = { t0: free - 0.1, amp: 2.5 };
      Fx.kind('fbChips', { x: p.x, y: y - 2, dir: -dir, spread: 0.6, n: 8, floorY: y + 2, t0: free - 0.1, life: 1.2, seed: 121 });
      Fx.kind('fbChips', { x: p.x, y: y - 2, dir, spread: 0.6, n: 6, floorY: y + 2, t0: free - 0.08, life: 1.2, seed: 123 });
    }
    mist('bgM', stab + 0.3, { x: tipAt('bgStab', a.actor.x).x, y: y + 1, w: 26, h: 12, n: 7, life: 2.0, grow: 0.4, hold: 0.5, rise: 6, drift: 0, dens: 0.6 });
    // held high: the cold gathering on it
    if (b1 && due('high', t0 + 2.3)) { Sfx.play('fbChime', t0 + 2.3 - t); V.lights.push({ follow: av, r: 60, col: FB_COLD, a: 0.3, t0: t0 + 2.3, life: b1.L - 0.42 - t0 - 2.3, grow: true }); }
    if (b1 && due('throw', b1.L - 0.42)) { Sfx.play('fbHurlGo', b1.L - 0.42 - t); V.shake = { t0: b1.L - 0.42, amp: 2 }; Fx.dust({ x: a.actor.x - dir * 6, y, dir: -dir, n: 5, t0: b1.L - 0.42 }); }
    // it breaks on him
    if (b1 && due('hit', b1.L)) {
      Sfx.play('fbHurl', b1.L - t); V.shake = { t0: b1.L, amp: 6 };
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 70, col: FB_COLD, a: 0.42, t0: b1.L, life: 0.28 });
      ice({ x: tv.x, y: tv.y + 2, w: 16, n: 8, big: 1.5, life: 1.2, spread: 0.1, t0: b1.L + 0.02, seed: 127 });
      mist('hitM', b1.L + 0.04, { x: tv.x, y: tv.y + 1, w: 30, h: 16, n: 8, life: 1.8, grow: 0.25, hold: 0.35, rise: 8, drift: 0, dens: 0.8 });
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 8, y: tv.y, dir: dd, n: 6, t0: b1.L });
    }
    // and the three big pieces come down on him
    bl.slice(1).forEach((b, i) => {
      if (!due('sh' + i, b.L)) return;
      Sfx.play('fbShard', b.L - t, i); V.shake = { t0: b.L, amp: 1.5 };
      Fx.kind('fbChips', { x: tv.x + (i - 1) * 3, y: tv.y - 22, dir: i % 2 ? -dir : dir, spread: 0.6, n: 5, floorY: tv.y + 2, t0: b.L, life: 0.9, seed: 131 + i });
    });
  }
  if (a.id === 'fbFreeze') {
    // the sword driven point-down into the ice; the cold climbs back up out of the floor and over it as it kneels
    if (due('stab', t0 + 0.62)) {
      const p = tipAt('rfStab', a.actor.x);
      Sfx.play('fbSlam', t0 + 0.62 - t); Sfx.play('fbIce', t0 + 0.66 - t); V.shake = { t0: t0 + 0.62, amp: 2.5 };
      for (const dd of [-1, 1]) crack({ x0: p.x, x1: p.x + dd * 34, y: y + 2, dur: 0.5, life: 2.6, fan: 5, t0: t0 + 0.64, seed: dd > 0 ? 79 : 83 });
      V.lights.push({ x: av.x, y: y - 30, r: 50, col: FB_COLD, a: 0.24, t0: t0 + 0.62, life: 1.7, grow: true });
    }
    mist('rfM', t0 + 0.8, { x: a.actor.x, y: y + 1, w: 26, h: 18, n: 7, life: 2.2, grow: 0.6, hold: 0.5, rise: 6, drift: 0, dens: 0.6 });
    if (due('ice', t0 + 1.2)) { ice({ x: a.actor.x, y: y + 2, w: 18, n: 8, big: 1.3, life: 1.6, spread: 0.5, t0: t0 + 1.2, seed: 89 }); Sfx.play('frost', t0 + 1.2 - t); }
    if (due('done', t0 + 2.3)) { Sfx.play('fbChime', t0 + 2.3 - t); V.lights.push({ x: av.x, y: y - 40, r: 40, col: FB_COLD, a: 0.25, t0: t0 + 2.3, life: 0.25 }); }
  }
};

// ---------------------------------------------------------------- its voice: iron and ice, slow and heavy
Object.assign(SOUNDS, {
  // an armoured foot on ice: a dull knock, plate clinking, a little crunch
  fbStep(S, t) {
    S.burst(t, { dur: 0.08, f: 900, f1: 200, type: 'lowpass', gain: 0.2, air: 0.1 });
    S.thump(t, { f0: 120, f1: 58, dur: 0.12, gain: 0.22 });
    S.ring(t + 0.015, { f: 2400, dur: 0.1, gain: 0.018, parts: [1, 2.41], vary: 0.04 });
    S.debris(t + 0.01, 2, 0.05, 3500, 6000, 0.03);
  },
  // the long blade through the air: a low heavy rush
  fbWhoosh(S, t) { S.swish(t, { dur: 0.28, f0: 300, fp: 1100, f1: 400, q: 1.1, gain: 0.2, peak: 0.55, pan: 0.4 }); },
  // a cut that rings on the hero's own pattern, a little higher each time (k)
  fbRing(S, t, k = 0) {
    S.swish(t, { dur: 0.2, f0: 450, fp: 1300, f1: 700, q: 1.3, gain: 0.15, peak: 0.45, pan: 0.35 });
    S.ring(t, { f: 880 + 110 * k, dur: 0.35, gain: 0.04, parts: [1, 2.41, 3.87], bend: 0.87 });
  },
  // the point dragged through ice: a grinding hiss
  fbScrape(S, t) {
    S.burst(t, { dur: 0.03, f: 3000, q: 1.5, gain: 0.1 });
    S.scrape(t, { dur: 0.34, f0: 2200, f1: 900, q: 2.5, gain: 0.12, flutter: 70, peak: 0.2 });
    S.noise(t, 0.34, { filter: 'highpass', f0: 4000, f1: 2500, gain: 0.04, attack: 0.03 });
    S.debris(t + 0.28, 3, 0.1, 4000, 7000, 0.04);
  },
  // a breath through a frozen visor: a hollow hiss
  fbBreath(S, t) {
    S.noise(t, 0.7, { filter: 'bandpass', f0: 380, f1: 260, q: 3, gain: 0.13, attack: 0.25 });
    S.noise(t, 0.7, { filter: 'bandpass', f0: 1900, f1: 1500, q: 8, gain: 0.03, attack: 0.3, air: 0.4 });
    S.tone(t, 0.6, { type: 'sine', f0: 92, f1: 80, gain: 0.05, attack: 0.25 });
  },
  // its war cry, hollow inside the helm: a low groan with an iron edge
  fbRoar(S, t) {
    S.thump(t, { f0: 100, f1: 48, dur: 0.3, gain: 0.18 });
    S.tone(t, 0.5, { type: 'sawtooth', f0: 92, f1: 70, gain: 0.11, attack: 0.05 });
    S.tone(t, 0.5, { type: 'square', f0: 138, f1: 104, gain: 0.035, attack: 0.08 });
    S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 300, q: 2, gain: 0.11, attack: 0.05 });
    S.scrape(t + 0.03, { dur: 0.45, f0: 700, f1: 500, q: 5, gain: 0.05, flutter: 40, peak: 0.3 });
  },
  fbGrunt(S, t) {
    S.thump(t, { f0: 110, f1: 60, dur: 0.1, gain: 0.12 });
    S.tone(t, 0.18, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.09, attack: 0.01 });
    S.noise(t, 0.16, { filter: 'bandpass', f0: 420, q: 2, gain: 0.09, attack: 0.01 });
  },
  // the whole weight of it on the ice
  fbSlam(S, t) {
    S.burst(t, { dur: 0.03, f: 4500, type: 'highpass', gain: 0.24 });
    S.thump(t, { f0: 90, f1: 24, dur: 0.5, gain: 0.48 });
    S.burst(t, { dur: 0.35, f: 800, f1: 90, type: 'lowpass', gain: 0.4 });
    for (let i = 0; i < 3; i++) S.ring(t + 0.02 + Math.random() * 0.08, { f: 2200 + Math.random() * 1600, dur: 0.22, gain: 0.02, parts: [1, 2.76, 5.4] });
    S.debris(t + 0.03, 6, 0.3, 3000, 7000, 0.045);
  },
  // ice splitting: a sharp crack and a falling chime
  fbIce(S, t) {
    S.burst(t, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.26 });
    S.burst(t, { dur: 0.16, f: 3000, f1: 1300, q: 1, gain: 0.12 });
    for (let i = 0; i < 3; i++) S.ring(t + 0.02 + i * 0.04, { f: 2400 - i * 420, dur: 0.3, gain: 0.035, parts: [1, 2.76, 5.4] });
    S.thump(t, { f0: 200, f1: 90, dur: 0.14, gain: 0.16 });
    S.debris(t + 0.04, 4, 0.2, 4000, 7000, 0.035);
  },
  // the cold ember waking in the blade: a thin glassy chord
  fbChime(S, t) { for (const [f, d] of [[1320, 0], [1760, 0.06], [2640, 0.12]]) S.ring(t + d, { f, dur: 1.0, gain: 0.04, parts: [1, 2.76, 5.4], attack: 0.06, bend: 0.98, air: 0.8 }); },
  // the blade's fire bursting out of the floor
  fbFlare(S, t) {
    S.burst(t, { dur: 0.05, f: 1200, q: 0.8, gain: 0.22 });
    S.thump(t, { f0: 110, f1: 40, dur: 0.4, gain: 0.34 });
    S.fire(t, { dur: 0.7, f0: 400, fp: 2600, f1: 400, gain: 0.22, attack: 0.02, peak: 0.15, lick: 6 });
    S.debris(t + 0.03, 4, 0.2, 1200, 3000, 0.035);
  },
  // (more moves, Frozen Bearer) Ice Slide: armoured feet skidding across the ice, a long grinding hiss that dies away
  fbSkid(S, t) {
    S.scrape(t, { dur: 0.55, f0: 3200, f1: 1400, q: 2, gain: 0.13, flutter: 80, peak: 0.08 });
    S.burst(t, { dur: 0.4, f: 500, f1: 160, type: 'lowpass', gain: 0.16 });
    S.ring(t, { f: 1900, dur: 0.3, gain: 0.02, parts: [1, 2.41], bend: 0.8 });
    S.debris(t + 0.2, 4, 0.3, 4500, 7500, 0.03);
  },
  // the turn: the long blade whirled right round, a rush that rises and falls
  fbSpin(S, t) {
    S.swish(t, { dur: 0.38, f0: 300, fp: 1000, f1: 450, q: 1.2, gain: 0.18, peak: 0.5, pan: 0.6 });
    S.swish(t + 0.18, { dur: 0.24, f0: 500, fp: 950, f1: 400, q: 1.2, gain: 0.13, peak: 0.35, pan: 0.6 });
  },
  // Ice Hurl: the mere's ice groaning as it is levered up, creaks and a slow deep crack
  fbHeave(S, t) {
    for (let i = 0; i < 4; i++) { S.tone(t + i * 0.16, 0.22, { type: 'sawtooth', f0: 70 + 14 * i, f1: 52 + 10 * i, gain: 0.05, attack: 0.04 }); S.scrape(t + i * 0.16, { dur: 0.2, f0: 300 + 60 * i, f1: 220 + 40 * i, q: 4, gain: 0.05, flutter: 18, peak: 0.4 }); }
    S.noise(t, 0.8, { filter: 'lowpass', f0: 420, f1: 120, gain: 0.14, attack: 0.2 });
    S.burst(t + 0.55, { dur: 0.04, f: 3500, type: 'highpass', gain: 0.1 });
    S.thump(t + 0.55, { f0: 130, f1: 50, dur: 0.2, gain: 0.14 });
    S.ring(t + 0.56, { f: 1800, dur: 0.3, gain: 0.025, parts: [1, 2.76, 5.4] });
  },
  // the slab thrown: a great heavy rush through the air
  fbHurlGo(S, t) {
    S.swish(t, { dur: 0.45, f0: 180, fp: 700, f1: 250, q: 0.9, gain: 0.15, peak: 0.45, pan: 0.5 });
    S.tone(t, 0.3, { type: 'sine', f0: 70, f1: 50, gain: 0.1, attack: 0.03 });
  },
  // the slab breaking on him: a deep thud and a burst of glass
  fbHurl(S, t) {
    S.burst(t, { dur: 0.04, f: 5000, type: 'highpass', gain: 0.28 });
    S.thump(t, { f0: 100, f1: 22, dur: 0.6, gain: 0.48 });
    S.burst(t, { dur: 0.3, f: 1200, f1: 120, type: 'lowpass', gain: 0.36 });
    S.burst(t, { dur: 0.4, f: 4200, f1: 1800, q: 0.9, gain: 0.12 });
    for (let i = 0; i < 6; i++) S.ring(t + 0.03 + i * 0.05 + Math.random() * 0.02, { f: 2800 - i * 300, dur: 0.3, gain: 0.025, parts: [1, 2.76, 5.4] });
    S.debris(t + 0.05, 8, 0.4, 3000, 7000, 0.045);
  },
  // a piece of it landing on him: a hard clink, lower each time (k)
  fbShard(S, t, k = 0) {
    S.burst(t, { dur: 0.02, f: 5000, type: 'highpass', gain: 0.14 });
    S.ring(t, { f: 2100 - 300 * k, dur: 0.25, gain: 0.045, parts: [1, 2.76, 5.4], bend: 0.86 });
    S.thump(t, { f0: 220, f1: 110, dur: 0.1, gain: 0.14 });
    S.debris(t + 0.02, 2, 0.06, 4000, 7000, 0.025);
  },
  // the dark blade catching the hero's fire
  fbLit(S, t) {
    S.burst(t, { dur: 0.04, f: 900, q: 0.8, gain: 0.14 });
    S.fire(t, { dur: 0.55, f0: 500, fp: 2600, f1: 800, gain: 0.17, attack: 0.02, peak: 0.15, lick: 7 });
    S.tone(t, 0.6, { type: 'sawtooth', f0: 70, f1: 140, gain: 0.06, attack: 0.02 });
  },
});

// ---------------------------------------------------------------- its numbers: frosted iron, heavy and upright
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.bearer = {
  slant: 0, line: '#04060a', drop: '#1a2a40',
  fill: ['#ffffff', '#dff0ff', '#a8c8e8', '#6a8cb8', '#36507a'],
};

// ---------------------------------------------------------------- it is the act's boss now (act2.js drew the stand-in)
ART.bearer = ART.bearerGC = ART.bearerFB;

// (smoothing pass, 2026-12-06) keys run on, holds settle (a swordsman: nothing lags, the blade is the blow)
smoothArt(ART.bearerFB, { hold: { crouch: 1, lean: 1.5 } });
