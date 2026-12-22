'use strict';
// White Stag (area 1 act 2 elite): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// "A huge pale stag in the mist. Every cut meets mist until the duelist's Marks wear its Evasion down." (plan 12)
// The look is the concept's look A (tools/stag-concept.js, docs/look/foes/stag-options.png): a white hide in cold
// shadows, charcoal legs and muzzle, bone antlers whose tips are its one cold glow (the mist it hides in).
//
// Its own skeleton, for a deer's build (the sprite guide: never the shared defaults):
//  - the body turns about the hip joint (pivot), so it rears up on its hind legs with the hips staying put;
//  - front legs: the elbow sits in the chest, then two bones solved to reach the fetlock, the knee (carpus)
//    bending forward; reared, the fetlock is pulled up under the chest, so the forelegs fold, knees high;
//  - hind legs: the cannon from the fetlock up to the hock leans back (more as it sits back on its haunches),
//    then two bones from the hip to the hock, the stifle bending forward;
//  - the neck and the head are aimed in the world (degrees above forward), not with the body, so a pitch of the
//    body never swings the antlers by itself;
//  - it walks and gallops on its own strides (art.stride): diagonal pairs at a trot, the pairs together at a gallop,
//    each foot planted while the body passes over it.
// Built facing right (x forward, y down) and mirrored as it is drawn, so it faces the party on its left.
//
// Pose channels:
//   adv  0 at home, 1 at the place it strikes from      bk, fl  behind the target, and turned to face right
//   bx   build units: the body carried forward over its feet (-: drawn back onto its haunches)
//   crouch  build units down       lean  degrees, nose down (-: rearing, about the hips)
//   neck  degrees above forward (in the world)          head  degrees, the nose above forward (in the world)
//   ear  0..1 laid back      tail  degrees, the white flag raised      mouth  0..1 the jaw open (a bellow)
//   go   0..1 striding (the feet follow gait)            run  0..1 galloping instead of trotting
//   fold  0..1 forelegs folded up under the chest        kick  0..1 forelegs thrown out forward
//   paw, pawF  0..1 the near / far forehoof lifted forward    sit  0..1 sat back on its haunches (hocks low)
//   fx, hx  build units: where the front / hind hooves are planted, forward of their places
//   mist  0..1 faded into the mist (drawn breaking up, from the legs up)     blue  0..1 frost light in the antlers
//   yaw hyaw breath tilt gait  as for the others (js/tusker.js, js/monsters-gc.js)

const SG_PAL = {
  hide: [['#2a3444', '#46546a', '#6c7e96', '#98aac0', '#c4d2e0', '#e6eef6', '#ffffff'], 'body', 1],
  belly: [['#2a3444', '#4a586c', '#7a8aa0', '#b0bccc', '#e0e8f0', '#ffffff'], 'body', 1],
  low: [['#07080c', '#10131a', '#1c2129', '#2c333e', '#434c58', '#5e6874'], 'body', 1],
  hoof: [['#040406', '#0c0c10', '#18181e', '#2a2a32', '#44444e'], 'iron', 6],
  antler: [['#3a3630', '#625a4e', '#8e8472', '#bcb29c', '#e2dac6', '#fbf6ea'], 'bone', 6],
  nose: [['#06070a', '#111319', '#1e222a', '#30353f'], 'body', 5],
  mouth: [['#050608', '#0a0c10', '#14161c'], 'body', 9],
  // (plan 23) the frost crown: clear ice grown on the antlers, lit from inside
  ice: [['#1e3c64', '#3a6ea4', '#6aa8dc', '#a6d8fa', '#dcf4ff', '#ffffff'], 'bone', 6],
};
// (plan 23) where the five frost tines grow, in the order they come: [side, beam point, reach, length]
const SG_CROWN = [[1, 3, [3, -10], 11], [-1, 4, [2, -11], 10], [1, 5, [-1, -12], 13], [-1, 2, [5, -9], 10], [1, 1, [-4, -9], 9]];
const SG = {
  tilt: 0.5, S: 1.1, pal: SG_PAL, light: { eye: '#cfeeff', glow: '#7cc8ff' },
  mane: ['#3a4658', '#6a7a90', '#a0b0c4', '#d0dce8', '#f4f8fc', '#ffffff'].map(PK), coat: SG_PAL.hide[0].map(PK),
  tip: PK('#bfe8ff'), tipHot: PK('#ffffff'), mistTint: '#dce8f6',
};

// ---------------------------------------------------------------- poses
const SG_BASE = { adv: 0, bk: 0, fl: 0, bx: 0, crouch: 0, lean: 0, neck: 58, head: -18, ear: 0, tail: 0, mouth: 0, go: 0, run: 0, fold: 0, kick: 0, paw: 0, pawF: 0, sit: 0, fx: 0, hx: 0, mist: 0, blue: 0, yaw: 6, hyaw: 0, breath: 0, tilt: 0, gait: 0 };
const sgPose = o => Object.assign({}, SG_BASE, o);
const SG_POSES = {
  idle: sgPose({}),
  home: sgPose({}),
  // ---- walking over (a long-legged trot), and pulling up in front of him
  walk1: sgPose({ adv: 0.22, go: 1, yaw: 4, lean: 2, crouch: 0.5, neck: 50, head: -22, tail: 10, ear: 0.3 }),
  walk2: sgPose({ adv: 0.78, go: 1, yaw: 0, lean: 1, neck: 48, head: -24, tail: 16, ear: 0.4 }),
  // (pulling up, the head already comes down toward the first hook, so the wind-up is not a jump)
  pull: sgPose({ adv: 1, yaw: 0, lean: 0, crouch: 2.5, bx: -3, neck: 26, head: -50, hyaw: 10, fx: 2, tail: 24, ear: 0.9 }),
  // ---- Antler Hooks: the head drops to one side, the body drives in behind it and the antlers sweep up through
  // him; the other side; a gather (drawn right back, rocked onto its haunches); one more; and the toss, which
  // lifts its front off the floor
  // (the stag stands twice his height: to hook HIM, and not the air over his head, the head goes right down, the
  // neck below level, and the brow tines come up through his middle as the blow lands)
  hkCock1: sgPose({ adv: 1, lean: 8, bx: -5, crouch: 4, sit: 0.2, neck: -6, head: -72, hyaw: 22, ear: 1, fx: 1, tail: 30 }),
  hkDrive1: sgPose({ adv: 1, lean: 14, bx: 1, crouch: 7, neck: -34, head: -66, hyaw: 12, ear: 1, fx: 3, tail: 40 }),
  hk1: sgPose({ adv: 1, lean: 12, bx: 6, crouch: 5, neck: -18, head: -48, hyaw: -12, ear: 1, fx: 5, tail: 46 }),
  // (the first two hooks come quick: its follow-through sweeps across, not up, so the head isn't pumped)
  hk1F: sgPose({ adv: 1, lean: 7, bx: 6, crouch: 3, neck: 4, head: -40, hyaw: -32, ear: 0.9, fx: 5, tail: 36 }),
  hkCock2: sgPose({ adv: 1, lean: 13, bx: 0, crouch: 6, neck: -30, head: -68, hyaw: -22, ear: 1, fx: 4, tail: 36 }),
  hk2: sgPose({ adv: 1, lean: 12, bx: 7, crouch: 5, neck: -18, head: -46, hyaw: 14, ear: 1, fx: 7, tail: 50 }),
  hk2F: sgPose({ adv: 1, lean: 2, bx: 6, crouch: 1, neck: 38, head: -10, hyaw: 32, ear: 0.8, fx: 7, tail: 30 }),
  hkGather: sgPose({ adv: 1, lean: -3, bx: -8, crouch: 5, sit: 0.5, neck: 22, head: -50, hyaw: 4, ear: 1, fx: 3, hx: -1, tail: 56 }),
  hkDrive3: sgPose({ adv: 1, lean: 14, bx: 1, crouch: 7, neck: -36, head: -64, hyaw: -10, ear: 1, fx: 5, tail: 40 }),
  hk3: sgPose({ adv: 1, lean: 12, bx: 7, crouch: 5, neck: -18, head: -48, hyaw: -16, ear: 1, fx: 8, tail: 50 }),
  hk3F: sgPose({ adv: 1, lean: 8, bx: 4, crouch: 5, neck: 4, head: -40, hyaw: -6, ear: 1, fx: 8, tail: 40 }),
  // the toss: the antlers dip under him, scoop up through him as it lands, and its whole front follows them up
  hk4Dip: sgPose({ adv: 1, lean: 14, bx: 3, crouch: 8, sit: 0.2, neck: -40, head: -62, hyaw: 6, ear: 1, fx: 8, tail: 50 }),
  hk4: sgPose({ adv: 1, lean: 9, bx: 9, crouch: 5, sit: 0.3, neck: -22, head: -42, hyaw: 8, ear: 1, fx: 8, tail: 60 }),
  hk4Up: sgPose({ adv: 1, lean: -20, bx: 8, crouch: 1, sit: 0.4, fold: 0.55, neck: 70, head: 10, hyaw: 10, ear: 1, fx: 8, tail: 64, mouth: 0.5 }),
  hk4F: sgPose({ adv: 1, lean: -8, bx: 5, crouch: 2, sit: 0.3, fold: 0.2, neck: 66, head: 2, hyaw: 16, ear: 0.7, fx: 8, tail: 50, mouth: 0.2 }),
  settle: sgPose({ adv: 1, lean: 2, bx: 2, crouch: 2, neck: 50, head: -16, fx: 6, tail: 20, ear: 0.4 }),
  // turning round and walking home with its back to him, and turning again as it gets there
  turn: sgPose({ adv: 0.9, yaw: 180, lean: -2, crouch: 1, neck: 56, head: -12, tail: 30, ear: 0.3 }),
  walkHome: sgPose({ adv: 0.2, yaw: 180, go: 1, lean: 1, neck: 50, head: -20, tail: 12, ear: 0.2 }),
  // ---- Antler Rush: the head drops, a forehoof scrapes the floor twice, it sinks back onto its haunches with
  // the antlers levelled, springs, gallops in faster and faster and drives the antlers into him; the toss throws
  // its head up through him; it skids, turns and walks home
  lower: sgPose({ yaw: 8, lean: 4, crouch: 1, neck: 30, head: -42, ear: 1, tail: 30 }),
  scrape: sgPose({ yaw: 4, lean: 6, crouch: 2, bx: -2, neck: 22, head: -52, ear: 1, paw: 1, tail: 40 }),
  scrapeB: sgPose({ yaw: 4, lean: 7, crouch: 2.5, bx: -1, neck: 20, head: -54, ear: 1, paw: 0, fx: -4, tail: 30 }),
  set: sgPose({ yaw: 0, lean: 2, crouch: 6, sit: 0.65, bx: -8, neck: 12, head: -66, ear: 1, tail: 56, fx: -1 }),
  spring: sgPose({ adv: 0.04, yaw: 0, run: 1, go: 1, lean: -8, crouch: 0, bx: 6, neck: 16, head: -62, ear: 1, fold: 0.45, tail: 64 }),
  run1: sgPose({ adv: 0.93, yaw: 0, run: 1, go: 1, lean: 6, crouch: 2.5, neck: -4, head: -80, ear: 1, tail: 64 }),
  ram: sgPose({ adv: 1, yaw: 0, run: 0.5, go: 0.5, lean: 9, crouch: 3, bx: 6, neck: -10, head: -84, ear: 1, tail: 56 }),
  toss: sgPose({ adv: 1.04, yaw: 0, lean: -18, crouch: 0.5, sit: 0.3, fold: 0.5, bx: 8, neck: 64, head: 4, ear: 1, tail: 60, mouth: 0.5 }),
  skid: sgPose({ adv: 1.05, yaw: 0, lean: -6, crouch: 4, sit: 0.5, bx: -4, fx: 5, neck: 48, head: -10, ear: 0.6, tail: 30 }),
  // ---- Frost Stamp: where it stands it looks down its nose at him, sinks, rears up tall (the body turning about
  // its hips, the forelegs folding), throws the forelegs out at the top with a bellow, the antlers lit with frost,
  // and crashes down with its whole weight: the frost cracks across the floor to him. Then one forehoof stamps
  // again and the ice under him heaves up.
  stLook: sgPose({ yaw: 2, lean: -2, neck: 66, head: -6, ear: 0.6, tail: 20 }),
  stSink: sgPose({ yaw: 0, lean: 5, crouch: 5, sit: 0.5, bx: -3, neck: 40, head: -32, ear: 1, tail: 40 }),
  stRise: sgPose({ yaw: 0, lean: -36, crouch: 3, sit: 0.65, bx: -4, fold: 0.85, neck: 70, head: 0, ear: 1, tail: 10, blue: 0.3 }),
  stUp: sgPose({ yaw: 0, lean: -56, crouch: 4, sit: 0.85, bx: -6, fold: 1, neck: 84, head: 14, ear: 1, tail: -10, blue: 0.6 }),
  stTop: sgPose({ yaw: 0, lean: -60, crouch: 4, sit: 0.9, bx: -6, fold: 0.25, kick: 0.85, neck: 92, head: 30, ear: 1, tail: -14, mouth: 1, blue: 1 }),
  stDown: sgPose({ yaw: 0, lean: 12, crouch: 6, sit: 0.4, bx: 2, fx: 9, neck: 26, head: -42, ear: 1, tail: 50, blue: 0.7 }),
  stDownF: sgPose({ yaw: 0, lean: 14, crouch: 8, sit: 0.45, bx: 1, fx: 9, neck: 16, head: -52, ear: 1, tail: 40, blue: 0.4 }),
  stPaw2: sgPose({ yaw: 0, lean: 6, crouch: 4, sit: 0.3, bx: 0, fx: 9, paw: 1, neck: 30, head: -36, ear: 1, tail: 46, blue: 0.5 }),
  stStamp2: sgPose({ yaw: 0, lean: 11, crouch: 7, sit: 0.35, bx: 2, fx: 9, paw: 0, neck: 18, head: -50, ear: 1, tail: 56, blue: 0.8 }),
  stStamp2F: sgPose({ yaw: 0, lean: 6, crouch: 5, sit: 0.3, bx: 1, fx: 9, neck: 40, head: -20, ear: 0.7, tail: 30, blue: 0.2 }),
  stBack: sgPose({ yaw: 6, lean: 1, crouch: 1, fx: 2, neck: 54, head: -16, ear: 0.3, tail: 10 }),
  // ---- Mist Walk: it lowers its head and the mist comes up round it and swallows it; out of the mist behind him
  // it lunges with the antlers, and is gone again; out of the mist in front, a hook; a long wait; then it rears
  // up out of the mist over him and comes down on him. The mist takes it a last time and it stands again at home.
  mBow: sgPose({ yaw: 6, lean: 6, crouch: 2, neck: 24, head: -46, ear: 0.6, tail: 10 }),
  mGone: sgPose({ yaw: 6, lean: 8, crouch: 3, neck: 20, head: -50, ear: 0.6, tail: 10, mist: 1 }),
  // (out of sight, it goes round behind him, turned to face right)
  mBehind: sgPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: 6, crouch: 3, sit: 0.4, bx: -10, neck: 14, head: -64, ear: 1, tail: 50, mist: 1 }),
  mLunge0: sgPose({ adv: 1, bk: 1, fl: 1, yaw: 0, run: 1, go: 0.4, lean: 4, crouch: 1, bx: -6, neck: 12, head: -66, ear: 1, tail: 60, mist: 0.15 }),
  mLunge: sgPose({ adv: 1, bk: 1, fl: 1, yaw: 0, run: 0.6, go: 0.4, lean: 9, crouch: 3, bx: 7, neck: -10, head: -84, ear: 1, tail: 56 }),
  mLungeF: sgPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: -8, crouch: 1, bx: 10, fold: 0.3, neck: 52, head: -6, ear: 1, tail: 56, mist: 0.55 }),
  mLungeG: sgPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: -4, crouch: 2, bx: 10, neck: 46, head: -10, ear: 1, tail: 40, mist: 1 }),
  mFront: sgPose({ adv: 1, yaw: 0, lean: 9, crouch: 4, bx: -2, neck: -8, head: -70, hyaw: -20, ear: 1, tail: 40, mist: 1 }),
  mHook0: sgPose({ adv: 1, yaw: 0, lean: 14, crouch: 7, bx: 5, neck: -34, head: -66, hyaw: -12, ear: 1, fx: 5, tail: 46, mist: 0.1 }),
  mHook: sgPose({ adv: 1, yaw: 0, lean: 12, crouch: 5, bx: 12, neck: -18, head: -48, hyaw: 14, ear: 1, fx: 9, tail: 50 }),
  mHookF: sgPose({ adv: 1, yaw: 0, lean: 3, crouch: 1, bx: 11, neck: 36, head: -12, hyaw: 30, ear: 0.8, fx: 9, tail: 30, mist: 0.6 }),
  mHookG: sgPose({ adv: 1, yaw: 0, lean: 0, crouch: 1, bx: 9, neck: 46, head: -8, hyaw: 20, ear: 0.6, fx: 9, tail: 20, mist: 1 }),
  // (bk: it stands nearer than its strike place for this one, so the hooves come down on him and not in front of him)
  mOver: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -26, crouch: 6, sit: 0.7, bx: -2, fold: 0.8, neck: 66, head: -4, ear: 1, tail: 0, mist: 1, blue: 0.3 }),
  mOverUp: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -58, crouch: 4, sit: 0.85, bx: -2, fold: 1, neck: 86, head: 16, ear: 1, tail: -10, mist: 0, blue: 0.6 }),
  mOverPaw: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -52, crouch: 5, sit: 0.9, bx: -3, fold: 0.55, kick: 0.5, neck: 78, head: 6, ear: 1, tail: -4, mouth: 0.3, blue: 0.8 }),
  mOverTop: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -62, crouch: 4, sit: 0.9, bx: -2, fold: 0.2, kick: 0.9, neck: 94, head: 30, ear: 1, tail: -14, mouth: 1, blue: 1 }),
  // the landing: the forehooves, thrown out, strike down through him; a moment later they are on the floor
  mCrash: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -16, crouch: 5, sit: 0.6, bx: 3, fold: 0.1, kick: 0.75, fx: 10, neck: 44, head: -30, ear: 1, tail: 30, mouth: 0.6, blue: 0.8 }),
  mCrashD: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 13, crouch: 6, sit: 0.4, bx: 6, fx: 10, neck: 22, head: -46, ear: 1, tail: 50, blue: 0.6 }),
  mCrashF: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 14, crouch: 8, sit: 0.45, bx: 5, fx: 10, neck: 14, head: -54, ear: 1, tail: 40, blue: 0.3 }),
  mSink: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 10, crouch: 6, bx: 4, fx: 8, neck: 20, head: -50, ear: 0.6, tail: 20, mist: 1 }),
  mHome: sgPose({ adv: 0, yaw: 6, lean: 6, crouch: 2, neck: 26, head: -44, ear: 0.4, tail: 10, mist: 1 }),
  mRise: sgPose({ adv: 0, yaw: 6, lean: 2, crouch: 1, neck: 48, head: -24, ear: 0.2, tail: 10, mist: 0 }),
  // ---- (more moves, White Stag) Forehoof Strike: a dip onto its haunches, two bounding strides, and it rears as it
  // arrives (bk 0.2: it stands close, so the hooves come down on him); the forehooves chop down through his chest;
  // straight back up, and a second chop that carries it onto the floor; then it shoves off its forelegs and springs
  // back, the mist taking it as it lands
  fsDip: sgPose({ yaw: 2, lean: 6, crouch: 4, sit: 0.4, bx: -5, neck: 30, head: -36, ear: 1, tail: 40 }),
  fsRun: sgPose({ adv: 0.84, bk: 0.16, yaw: 0, run: 1, go: 1, lean: 4, crouch: 1.5, neck: 36, head: -28, ear: 1, tail: 56 }),
  fsRear: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -40, crouch: 3, sit: 0.7, bx: 0, fold: 0.9, neck: 80, head: 8, ear: 1, tail: 10, mouth: 0.4, blue: 0.3 }),
  fsChop1: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -20, crouch: 4, sit: 0.6, bx: 3, fold: 0.15, kick: 0.75, fx: 9, neck: 54, head: -20, ear: 1, tail: 26, mouth: 0.5, blue: 0.5 }),
  fsChop1F: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -24, crouch: 4, sit: 0.6, bx: 2, fold: 0.3, kick: 0.6, fx: 9, neck: 60, head: -14, ear: 1, tail: 22, mouth: 0.3, blue: 0.4 }),
  fsRear2: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -44, crouch: 3, sit: 0.75, bx: -1, fold: 0.85, neck: 84, head: 12, ear: 1, tail: 6, mouth: 0.6, blue: 0.6 }),
  fsChop2: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: -16, crouch: 5, sit: 0.6, bx: 4, fold: 0.1, kick: 0.8, fx: 10, neck: 46, head: -28, ear: 1, tail: 30, mouth: 0.6, blue: 0.8 }),
  fsChop2D: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 12, crouch: 6, sit: 0.4, bx: 6, fx: 10, neck: 22, head: -46, ear: 1, tail: 50, blue: 0.6 }),
  fsChop2F: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 13, crouch: 8, sit: 0.45, bx: 5, fx: 10, neck: 16, head: -52, ear: 1, tail: 40, blue: 0.3 }),
  fsPush: sgPose({ adv: 1, bk: 0.2, yaw: 0, lean: 4, crouch: 6, sit: 0.6, bx: -6, fx: 4, neck: 40, head: -30, ear: 1, tail: 40 }),
  fsHop: sgPose({ adv: 0.7, bk: 0.1, yaw: 0, lean: -10, crouch: 0, sit: 0.2, bx: -4, fold: 0.55, neck: 56, head: -16, ear: 0.8, tail: 30, mist: 0.3 }),
  fsLand: sgPose({ adv: 0.45, yaw: 2, lean: 6, crouch: 4, sit: 0.4, bx: -2, neck: 34, head: -40, ear: 0.6, tail: 20, mist: 1 }),
  // beaten: it folds down onto its knees, the antlers sinking to the floor
  down: sgPose({ yaw: 6, crouch: 13, lean: 6, sit: 1, fold: 1, neck: 14, head: -44, ear: 0.6, tail: 0 }),
};

// ---------------------------------------------------------------- its skeleton
// two bones from a to b (lengths L1, L2), the joint bent to the forward side of the line (side 1); returns the
// joint and the end it can really reach
function sgIK(a, b, L1, L2, side = 1) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, ux = dx / d, uy = dy / d, dd = Math.min(d, L1 + L2 - 0.01);
  const along = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
  return { k: { x: a.x + ux * along + uy * h * side, y: a.y + uy * along - ux * h * side }, e: { x: a.x + ux * dd, y: a.y + uy * dd } };
}

function sgJoints(p) {
  const S = SG.S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const away = (p.yaw || 0) > 90, go = clamp(p.go || 0, 0, 1), run = clamp(p.run || 0, 0, 1);
  // a step is half a cycle (art.stride stage pixels: the view counts them, so a planted hoof stays put)
  const ph = (away ? -1 : 1) * (p.gait || 0) * Math.PI;
  const bob = go * Math.abs(Math.sin(ph)) * lerp(0.8, 2.4, run);
  const rot = ((p.lean || 0) + go * run * Math.sin(ph * 2 + 0.6) * 4) * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const hip = { x: -15 + (p.bx || 0), y: -41 + (p.crouch || 0) + bob };
  // a point of the body, turned about the hip joint
  const B = (x, y) => { const dx = x + 15, dy = y + 41; return { x: hip.x + dx * c - dy * s, y: hip.y + dx * s + dy * c }; };
  // the neck, from the withers, aimed in the world; the head on it
  const N0 = B(13, -44), na = (p.neck || 0) * D2R, NL = 19;
  const N1 = { x: N0.x + Math.cos(na) * NL, y: N0.y - Math.sin(na) * NL };
  const ha = (p.head || 0) * D2R, hc = Math.cos(ha), hs = Math.sin(ha);
  const H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  // the feet: trotting, diagonal pairs together; galloping, the pairs together, a moment apart
  const A = lerp(11, 13.5, run) * go, LH = lerp(3.2, 6.5, run) * go;
  const foot = (o, base) => { const f = ph + o; return { x: base + A * Math.sin(f), y: -Math.max(0, Math.cos(f)) * LH }; };
  const fx = p.fx || 0, hx = p.hx || 0;
  const hoofs = {
    hindN: foot(0, -17.2 + hx), hindF: foot(lerp(Math.PI, 0.5, run), -14.2 + hx),
    frontN: foot(lerp(Math.PI, Math.PI + 0.1, run), 14.8 + fx), frontF: foot(lerp(0, Math.PI - 0.45, run), 18.8 + fx),
  };
  // a foreleg: the elbow in the chest, the knee bending forward; folded up under the chest when it rears, or
  // thrown out forward at the top of it; paw lifts the hoof forward off the floor
  const air = clamp(Math.max(p.fold || 0, p.kick || 0), 0, 1), kq = (p.kick || 0) / Math.max(1e-6, (p.fold || 0) + (p.kick || 0));
  const front = (h0, paw) => {
    const sh = B(11, -39), el = B(12.5, -27);
    let hoof = paw > 0 ? { x: lerp(h0.x, h0.x + 7, paw), y: lerp(h0.y, -9, paw) } : h0;
    let fet = { x: hoof.x - 1.6, y: hoof.y - 3.4 };
    if (air > 0) {
      const fo = B(15, -19.5), ki = B(30, -22), q = { x: lerp(fo.x, ki.x, kq), y: lerp(fo.y, ki.y, kq) };
      fet = { x: lerp(fet.x, q.x, air), y: lerp(fet.y, q.y, air) };
    }
    const L = sgIK(el, fet, 13.5, 10.6, 1);
    fet = L.e;
    if (air > 0) {
      // the hoof hangs from the fetlock, curled back under
      const cx = fet.x - L.k.x, cy = fet.y - L.k.y, cl = Math.hypot(cx, cy) || 1, a = 0.9 * (1 - kq) + 0.2 * kq, ca = Math.cos(a), sa = Math.sin(a);
      const hu = { x: fet.x + (cx * ca - cy * sa) / cl * 3.6, y: fet.y + (cx * sa + cy * ca) / cl * 3.6 };
      hoof = { x: lerp(hoof.x, hu.x, air), y: lerp(hoof.y, hu.y, air) };
    } else hoof = { x: fet.x + 1.6, y: fet.y + 3.4 };
    return { sh, el, kn: L.k, fet, hoof };
  };
  // a hind leg: the cannon up from the fetlock to the hock, leaning back as it sits; hip to hock in two bones
  const hind = (h0) => {
    let hoof = h0, fet = { x: hoof.x - 1.6, y: hoof.y - 3.4 };
    const ca = (11 + 34 * (p.sit || 0)) * D2R;
    let hock = { x: fet.x - Math.sin(ca) * 11.4, y: fet.y - Math.cos(ca) * 11.4 };
    const L = sgIK(hip, hock, 15.6, 15.6, 1);
    // (out of reach, the leg hangs straight from the hip and the foot leaves the floor)
    const ox = L.e.x - hock.x, oy = L.e.y - hock.y;
    if (ox || oy) { hock = L.e; fet = { x: fet.x + ox, y: fet.y + oy }; hoof = { x: hoof.x + ox, y: hoof.y + oy }; }
    return { hip, st: L.k, hock, fet, hoof };
  };
  const legs = {
    hindF: hind(hoofs.hindF), hindN: hind(hoofs.hindN),
    frontF: front(hoofs.frontF, p.pawF || 0), frontN: front(hoofs.frontN, p.paw || 0),
  };
  return { S, T, B, H, N0, N1, rot, hip, legs, ph };
}

// The antlers in the head's frame: a beam up and back, then curving forward; tines off it.
const SG_BEAM = [[-1, -3.4], [-5.5, -7.5], [-9.5, -12], [-11.5, -17], [-11.5, -22], [-9.5, -26]];
const SG_TINES = [[0, [10, 0], 12], [1, [8, -4.5], 8], [2, [8, -6.5], 12.5], [3, [6, -7], 9], [4, [-7, -3.5], 6.5], [5, [5, -6.5], 8.5], [5, [-0.5, -8.5], 8], [5, [-6.5, -4.5], 6.5]];
// where its parts are on the screen (from its feet, facing left): the crown of the antlers, the brow tines, the
// nose, the near forehoof
function sgPoints(p) {
  const J = sgJoints(p), T = J.T, at = q => T(q);
  const crown = at(J.H(-9.5 + 5, -26 - 6.5)), brow = at(J.H(-1 + 10, -3.4)), mid = at(J.H(-9.5 + 6, -14 - 7));
  return { crown, brow, mid, nose: at(J.H(13.5, 4.2)), hoof: at(J.legs.frontN.hoof), hoofF: at(J.legs.frontF.hoof), chest: at(J.B(14, -34)) };
}

// ---------------------------------------------------------------- drawing
function sgDraw(p, st, o = {}) {
  const J = sgJoints(p), { S, T, B, H } = J;
  const K = scStart(st, SG, [-130, -175, 130, 16], 0, p.yaw || 0), M = scM();
  const P = scPoint(T, SG.tilt), PH = scHead(T, SG.tilt, J.N1, p.hyaw || 0), br = 1 + 0.04 * (p.breath || 0);
  const dir = (a, b) => M.norm(M.sub(b, a));
  // a direction laid on the body (screen x, up), turned with it as it pitches
  const rc = Math.cos(J.rot), rs = Math.sin(J.rot);
  const rh = (x, y, u) => { const dx = -x, dy = -u, X = dx * rc - dy * rs, Y = dx * rs + dy * rc; return { x: -X, y, u: -Y }; };
  const dg = clamp(p.drag || 0, -12, 12);
  // details sit on the side it shows: turned away (walking home) they move to the other side with it
  const ds = Math.cos((p.yaw || 0) * D2R) < 0 ? -1 : 1;
  // (and stay where the flat drawing has them on screen: the turn would lift or drop them by their depth)
  const onSide = (F, q, d) => { const r = F(q, d * ds); r.u += (r.y - d * ds) * SG.tilt; return r; };
  const PD = (q, d = 0) => onSide(P, q, d), PHD = (q, d = 0) => onSide(PH, q, d);
  const hairD = (q, v, ...a) => M.hair(q, { x: v.x, y: v.y * ds, u: v.u }, ...a);

  // ---- legs, far pair first
  const foreleg = (L, d) => {
    M.mass(P(L.sh, d), P(L.el, d), 4.4 * S, 3 * S, 'hide');
    M.mass(P(L.el, d), P(L.kn, d), 2.5 * S, 1.45 * S, 'low');
    M.ball(P(L.kn, d), 1.55 * S, 'low');
    M.mass(P(L.kn, d), P(L.fet, d), 1.25 * S, 1.05 * S, 'low');
    M.mass(P(L.fet, d), P(L.hoof, d), 1.2 * S, 1.35 * S, 'hoof', 1.3);
  };
  const hindleg = (L, d) => {
    M.mass(P(L.hip, d), P(L.st, d), 6.8 * S, 4.2 * S, 'hide');
    M.mass(P(L.st, d), P(L.hock, d), 3.6 * S, 1.5 * S, 'low');
    M.ball(P(L.hock, d), 1.6 * S, 'low');
    M.mass(P(L.hock, d), P(L.fet, d), 1.3 * S, 1.05 * S, 'low');
    M.mass(P(L.fet, d), P(L.hoof, d), 1.2 * S, 1.35 * S, 'hoof', 1.3);
  };
  hindleg(J.legs.hindF, -5); foreleg(J.legs.frontF, -5);
  hindleg(J.legs.hindN, 5); foreleg(J.legs.frontN, 5);

  // ---- the body as one shape: the haunch, a slim waist, the deep chest, the withers the top of the back
  M.mass(P(B(-17, -40)), P(B(-5, -38.5)), 7.8 * S, 6.4 * S * br, 'hide');
  M.mass(P(B(-5, -38.5)), P(B(9, -37)), 6.4 * S * br, 9.6 * S * br, 'hide');
  M.mass(P(B(6, -43)), P(B(12, -44)), 5.6 * S, 5.6 * S, 'hide');
  M.mass(P(B(-8, -31), 2), P(B(9, -30), 2), 4 * S, 5.4 * S, 'belly');
  // the tail: a short white flag, raised when it means it, swinging after the body
  const ta = clamp((p.tail || 0) + dg * 3, -40, 80) * D2R;
  M.mass(P(B(-24, -44)), P(B(-26 - Math.sin(ta) * 3, -39.5 - Math.sin(ta) * 4.5)), 2.3 * S, 1.3 * S, 'belly');

  // ---- the neck, thick at the base, and the head: a long narrow wedge, dark at the muzzle
  M.mass(P(J.N0), P(J.N1), 6.4 * S, 3.8 * S, 'hide');
  M.mass(P(B(14, -38), 2), P({ x: lerp(J.N0.x, J.N1.x, 0.65) + 2.2, y: lerp(J.N0.y, J.N1.y, 0.65) + 1.5 }, 2), 4.4 * S, 2.6 * S, 'belly');
  M.ball(PH(H(0.5, 0)), 4.2 * S, 'hide');
  M.mass(PH(H(1.5, 0.6)), PH(H(10, 3.4)), 3.6 * S, 2.3 * S, 'hide');
  M.mass(PH(H(8.5, 3)), PH(H(13, 4.2)), 2.3 * S, 1.9 * S, 'nose');
  // the jaw drops for a bellow
  const mo = clamp(p.mouth || 0, 0, 1);
  if (mo > 0.05) {
    const ja = mo * 0.5, jw = k => H(3 + Math.cos(ja) * 9 * k, 3.4 + Math.sin(ja) * 9 * k);
    M.mass(PH(jw(0), -0.5), PH(jw(1), -0.5), 1.6 * S, 1.1 * S, 'mouth', 0);
    M.mass(PH(jw(0), 0.4), PH(jw(1), 0.4), 1.4 * S, 1 * S, 'nose');
  }
  // ears out to the sides, laid back when it means it (they lag after a jerk of the head)
  const ear = clamp((p.ear || 0) + Math.abs(dg) * 0.05, 0, 1.3);
  for (const d of [-3.4, 3.4]) M.mass(PH(H(-1.5, -2.4), d), PH(H(-6.5 - ear * 2, -3.5 + ear * 3), d * 2.2), 2 * S, 0.6 * S, 'hide');

  // ---- the antlers. Seen from the side the two would sit on one another, so the far one stands a little back
  // and higher, and the pair reads as one wide crown
  const tips = [];
  for (const side of [1, -1]) {
    const far = side < 0, sx = far ? -6 : 0, sy = far ? -1.5 : 0, dd = far ? -2 : 2;
    const at = i => PH(H(SG_BEAM[i][0] + sx, SG_BEAM[i][1] + sy), dd + side * (1.5 + i * 0.9));
    for (let i = 0; i < SG_BEAM.length - 1; i++) M.mass(at(i), at(i + 1), (2.2 - i * 0.3) * S, (1.9 - i * 0.3) * S, 'antler', 1.3);
    for (const [i, v, len] of SG_TINES) {
      const a = at(i), b = PH(H(SG_BEAM[i][0] + sx + v[0], SG_BEAM[i][1] + sy + v[1]), dd + side * (1.5 + i * 0.9));
      const dv = dir(a, b); tips.push(M.horn(a, dv, M.norm(M.add(dv, { x: 0, y: 0, u: 1 }, 0.9)), len * S, 1.5 * S, 'antler', 4));
    }
    tips.push(at(SG_BEAM.length - 1));
  }
  // (plan 23) the frost crown: a tine of clear ice for each it has grown, each one lit from inside
  const crownTips = [], cn = clamp(Math.round(p.crown || 0), 0, 5);
  for (let k = 0; k < cn; k++) {
    const [side, i, v, len] = SG_CROWN[k], far = side < 0, sx = far ? -6 : 0, sy = far ? -1.5 : 0, dd = (far ? -2 : 2) + side * (1.5 + i * 0.9);
    const a = PH(H(SG_BEAM[i][0] + sx, SG_BEAM[i][1] + sy), dd), b = PH(H(SG_BEAM[i][0] + sx + v[0], SG_BEAM[i][1] + sy + v[1]), dd);
    const dv = dir(a, b); crownTips.push(M.horn(a, dv, M.norm(M.add(dv, { x: 0, y: 0, u: 1 }, 0.9)), len * S, 2.1 * S, 'ice', 4));
  }
  M.flush();

  // ---- details: the eye, a nostril, the coat, the winter ruff, long hair along the belly
  M.eye(PHD(H(3, -0.8), 4.8), { x: -0.2, y: ds, u: 0.1 }, 1, 2.4, o.angry || p.blue > 0.3 ? 0.8 : 0.5);
  M.dot(PHD(H(13, 3.8), 1.5), K.R.nose[0]);
  // the coat: short strokes laid back along the body and down the neck, lighter where the light falls
  for (let i = 0; i < 150; i++) {
    const x = -23 + hash2(i, 1, 21) * 36, y = -47 + hash2(i, 2, 21) * 17, hi = clamp((-y - 30) / 17, 0, 1);
    hairD(PD(B(x, y), 6 + hash2(i, 3, 21) * 4), rh(0.9, 0.25, -0.35 - (1 - hi) * 0.4), (2.2 + hash2(i, 4, 21) * 2.2) * S, SG.coat, 0.25 + hi * 0.55 + (hash2(i, 5, 21) - 0.5) * 0.2, 1, 0.02, 2.5);
  }
  for (let i = 0; i < 40; i++) {
    const k = hash2(i, 1, 22), q0 = { x: lerp(J.N0.x, J.N1.x, k) + (hash2(i, 2, 22) - 0.5) * 6, y: lerp(J.N0.y, J.N1.y, k) + (hash2(i, 3, 22) - 0.5) * 5 };
    hairD(PD(q0, 3.5 + hash2(i, 4, 22) * 3), { x: 0.5 + dg * 0.03, y: 0.25, u: -0.8 }, (2 + hash2(i, 5, 22) * 2) * S, SG.coat, 0.4 + hash2(i, 6, 22) * 0.4, 1, 0.02, 2.5);
  }
  // the ruff: long pale hair hanging from the jaw down the throat to the chest (it swings after the body)
  for (let i = 0; i < 56; i++) {
    const k = i / 55, x = lerp(J.N1.x + 2.5, J.N0.x + 5, k), y = lerp(J.N1.y + 3, J.N0.y + 7, k);
    const q = PD({ x: x + (hash2(i, 1, 5) - 0.5) * 3, y: y + (hash2(i, 2, 5) - 0.5) * 3 }, 2 + hash2(i, 3, 5) * 5);
    hairD(q, { x: -0.1 + hash2(i, 6, 5) * 0.3 + dg * 0.04, y: 0.2, u: -1 }, (4.5 + hash2(i, 4, 5) * 5 * (0.6 + k * 0.6)) * S, SG.mane, 0.3 + hash2(i, 5, 5) * 0.6, i % 3 ? 1 : 2, 0.04, 2.5);
  }
  for (let i = 0; i <= 12; i++) hairD(PD(B(lerp(-8, 8, i / 12), -26.5), 6 + hash2(i, 6) * 2), rh(0.2, 0.3, -1), (1.4 + hash2(i, 7) * 1.8) * S, SG.mane, 0.2 + hash2(i, 8) * 0.3, 1, 0, 2);
  // the antler tips: its one cold glow, brighter with frost in them
  const bl = clamp(p.blue || 0, 0, 1);
  // (not while the mist has it: the lit tips would be left hanging in the air as loose specks)
  if ((p.mist || 0) < 0.3) for (const q of crownTips) { M.glow(q, 4 + 2 * cn / 5, 0.4 + 0.12 * cn, '#9adcff'); M.dot(q, SG.tipHot, 2.8); }
  if ((p.mist || 0) < 0.3) for (const q of tips) { M.glow(q, 2.6 + 2 * bl, 0.32 + 0.3 * bl, SG.light.glow); M.dot(q, bl > 0.6 ? SG.tipHot : SG.tip, 2.4); }

  const mist = clamp(p.mist || 0, 0, 1);
  if (mist > 0.02) {
    sgDissolve(mist, SG.mistTint, 31);
    for (const g of st.glow) g.a *= 1 - mist;
    sprKeep(st, false, o.tint, '#d8ecff');
  } else sprKeep(st, true, o.tint, '#d8ecff');
}

// A body going into the mist (or coming out of it): the mist climbs it. Below the mist's edge it is gone; the edge
// is a wavy line of tongues (a slow noise), with a little dither only along it, so the body is cut by the mist and
// never breaks into loose pixels. What still shows is washed toward the mist's colour. No rim light, which would
// sparkle along the cut. Called after the drawing, in place of sprKeep's outline. (sgShroud draws the mist it sinks
// into, at the same pace.)
function sgDissolve(k, tint, seed) {
  const [x0, y0, x1, y1] = prCrop();
  prOutline();
  prTint(hexRGB(tint), 0.55 * clamp(k * 1.6, 0, 1));
  const h = Math.max(1, y1 - y0), { SW, col, ox, oy } = PR, line = 1.14 - k * 1.34;
  for (let y = y0; y <= y1; y++) {
    // (the antlers, the top of the box, go all at once with the head, from their tips in: never left hanging in the air
    // over a body already gone)
    const y0b = (y - y0) / h, yb = Math.max(y0b, 0.5 - y0b * 0.1);
    if (yb < line - 0.12) continue;
    for (let x = x0; x <= x1; x++) {
      const i = y * SW + x;
      if (!col[i]) continue;
      const n = sgNoise((x + ox) / 7, (y + oy) / 11, seed) * 0.8 + bayer(x + ox, y + oy) * 0.2;
      if (yb > line + (n - 0.5) * 0.2) col[i] = 0;
    }
  }
  PR.nr.fill(1);
}

// ---------------------------------------------------------------- the art
ART.stag = {
  rest: 'idle', facing: 'left', poses: SG_POSES,
  hitY: 52, hitX: 30, front: 30, wide: 70, face: { x: -30, y: -65, size: 30 }, mass: 2,
  stride: 28, stepSfx: 'sgHoof',
  shoulder: p => ({ x: -14, y: -Math.round(44 - (p.crouch || 0)) }),
  // struck: the head thrown up and back, the forelegs leaving the floor, ears flat, the flag up; a blow from above
  // drives its head down instead
  hurt: h => (h.down ? { lean: 10, crouch: 4, neck: 18, head: -54, ear: 1, tail: 40 }
    : { lean: -12, crouch: 1, neck: 76, head: 18, fold: 0.35, ear: 1, tail: 62, hyaw: -16, bx: -3, mouth: 0.4 }),
  // Standing by: slow breaths, the head carried high and moving a little, ears flicking now and then, a glance at
  // the party held a moment. Its own quirk: every so often it lowers its head and scrapes the floor twice with a
  // forehoof, and snorts (the breath comes out as a puff of mist: idleFx). Mist curls round its legs (idleFx).
  // Aimed at by the player, it lowers its antlers at you.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 2.3, cyc = P => q % P;
    p.breath = Math.sin(q * 2.2);
    p.head += Math.sin(q * 0.9) * 3; p.neck += Math.sin(q * 0.7 + 1) * 2;
    // an ear flicks (a quick twitch back and forward again), at uneven moments
    const es = Math.floor(q / 2.9), eo = hash2(es, id, 61) * 2;
    if (hash2(es, id, 62) < 0.7) p.ear += bump(q - es * 2.9, eo, 0.22) * 1.1;
    // the tail twitches
    p.tail += bump(cyc(5.3), 1.3, 0.3) * 30;
    // a held glance at the party
    const gl = cyc(7.1); p.hyaw += 22 * smooth(clamp((gl - 3) / 0.3, 0, 1)) * (1 - smooth(clamp((gl - 5.2) / 0.4, 0, 1)));
    // the quirk: head down, two scrapes of the near forehoof, head up again
    const sc = cyc(10.7);
    if (sc < 2.6) {
      const dn = smooth(clamp(sc / 0.45, 0, 1)) * (1 - smooth(clamp((sc - 2.1) / 0.5, 0, 1)));
      p.neck -= 30 * dn; p.head -= 26 * dn; p.lean += 4 * dn; p.crouch += dn; p.ear = Math.max(p.ear, 0.6 * dn);
      for (const s0 of [0.55, 1.3]) {
        const u = (sc - s0) / 0.55;
        if (u > 0 && u < 1) { p.paw = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.62 ? 1 : 0); p.fx = -4 * smooth(clamp((u - 0.35) / 0.4, 0, 1)) * (1 - smooth(clamp((u - 0.8) / 0.2, 0, 1))); }
      }
    }
    if (c.aimed) { p.neck = 30; p.head = -52; p.ear = 1; p.lean += 4; p.hyaw = 0; }
  },
  // what it does standing by that is drawn apart from it: the mist round its legs, and the snort's breath
  idleFx(v, t) {
    const q = Math.floor(t * 30) / 30 + v.u.id * 2.3, slot = Math.floor(t / 1.7 + v.u.id * 0.4);
    if (slot !== v.sgMistSlot) {
      if (v.sgMistSlot !== undefined) {
        const s = hash2(slot, v.u.id, 63);
        Fx.kind('sgMist', { x: v.x + (s - 0.5) * 50, y: v.y + 1, w: 18 + s * 10, h: 7, n: 5, life: 3.2, grow: 1, hold: 0.35, rise: 0.4, drift: (hash2(slot, 2, 63) - 0.5) * 10, dens: 0.55, t0: t, seed: slot * 7 + 3 });
      }
      v.sgMistSlot = slot;
    }
    // the snorts at the end of each scrape
    const n = Math.floor(q / 10.7), sc = q - n * 10.7;
    for (const [k, s0] of [[0, 1.0], [1, 1.75]]) {
      if (sc >= s0 && sc < s0 + 0.2 && v.sgSnort !== n * 2 + k) {
        v.sgSnort = n * 2 + k;
        const e = sgPoints(v.p), fl = v.flip ? -1 : 1;
        Fx.kind('sgMist', { x: v.x + e.nose.x * fl - 2, y: v.y + e.nose.y + 3, w: 5, h: 3, n: 3, life: 1.1, grow: 0.25, hold: 0.2, rise: 0.8, drift: -14 * fl, dens: 0.7, t0: t, seed: n * 5 + k });
        Sfx.play('sgSnort');
      }
    }
  },
  draw: sgDraw,
};
ART.stagGC = ART.stag;

// ---------------------------------------------------------------- effects
// A body of mist: a few soft lobes that swell from where it rises, drift and climb, under a slowly moving noise,
// cut into four bands of fixed see-through levels (pale, never white at full). As it ends the thin parts go first,
// so it breaks into wisps and is gone. One coherent body, never specks.
// e: x, y (where it stands on the floor), w (half width), h (height), n (lobes), life, grow (seconds to swell),
// hold (share of life before it thins), rise (px a second), drift (px a second sideways), dens, seed, pal
const SG_MIST_BANDS = [[0.92, '#dfe9f5', 0.62], [0.68, '#b9c8dc', 0.5], [0.46, '#91a4c0', 0.36], [0.28, '#6d80a0', 0.22]];
const SG_MIST_RGBA = blazePal(SG_MIST_BANDS);
function sgNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
}
FX_KINDS.sgMist = function (q, e, u, dt, t) {
  if (e.follow) { e.x = e.follow.x; e.y = e.follow.y; }
  const life = e.life, g = easeOut(clamp(dt / (e.grow || 0.3), 0, 1)), hold = e.hold == null ? 0.45 : e.hold, fade = smooth(clamp((dt / life - hold) / (1 - hold), 0, 1));
  const n = e.n || 6, w = e.w, h = e.h, L = [];
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (let i = 0; i < n; i++) {
    const hx = hash2(i, e.seed, 1), hy = hash2(i, e.seed, 2), hr = hash2(i, e.seed, 3);
    const r = (0.35 + 0.65 * hr) * Math.max(w, h) * 0.6 * (0.45 + 0.55 * g) + dt * 3;
    const cx = e.x + (hx - 0.5) * 2 * w * 0.8 * (0.6 + 0.4 * g) + (e.drift || 0) * dt * (0.6 + 0.8 * hr);
    const cy = e.y - h * (0.25 + 0.6 * hy) * (0.5 + 0.5 * g) - (e.rise || 0) * dt * (0.6 + 0.8 * hy);
    const rx = r * 1.35, ry = r * 0.8;
    L.push([cx, cy, rx, ry]);
    bx0 = Math.min(bx0, cx - rx); bx1 = Math.max(bx1, cx + rx); by0 = Math.min(by0, cy - ry); by1 = Math.max(by1, cy + ry);
  }
  // (ground: where the floor is, for mist that hangs above it. Not 'floor', which Fx.kind keeps as the flag for effects
  // drawn under the fighters: a false there cut every mist away, and a number sent it under the bodies)
  const fy = typeof e.ground === 'number' ? e.ground : e.y;
  const x0 = Math.floor(bx0), y0 = Math.floor(by0), W = Math.ceil(bx1) - x0 + 1, H = Math.min(Math.ceil(by1), Math.ceil(fy + 3)) - y0 + 1;
  if (W <= 1 || H <= 1) return;
  const S = FX_KINDS.sgMist.scratch || (FX_KINDS.sgMist.scratch = { cv: document.createElement('canvas'), w: 0, h: 0 });
  if (S.w < W || S.h < H) { S.w = Math.max(S.w, W); S.h = Math.max(S.h, H); S.cv.width = S.w; S.cv.height = S.h; S.cx = S.cv.getContext('2d'); }
  const PAL = e.pal || SG_MIST_RGBA, img = S.cx.createImageData(W, H), px = new Uint32Array(img.data.buffer);
  const dens = (e.dens || 1) * (1 - 0.35 * fade), tq = Math.floor(t * 30) / 30, wx = (e.drift || 0) * 0.3 + 3, sd = e.seed * 3 + 1;
  for (let y = 0; y < H; y++) {
    const ay = y0 + y;
    for (let x = 0; x < W; x++) {
      const ax = x0 + x;
      let d = 0;
      for (const [cx, cy, rx, ry] of L) { const dx = (ax - cx) / rx, dy = (ay - cy) / ry, r2 = dx * dx + dy * dy; if (r2 < 1) { const f = 1 - r2; d += f * f; } }
      if (d <= 0.02) continue;
      const nz = sgNoise((ax - tq * wx) / 9, (ay + tq * 5) / 6, sd) * 0.65 + sgNoise(ax / 4, (ay + tq * 9) / 3, sd + 7) * 0.35;
      // the mist thins from its edges and from the floor up as it goes; the noise breaks it into wisps
      let v = Math.min(1, d) * dens * (0.2 + 1.05 * nz) - fade * (0.6 - 0.35 * nz);
      if (ay > fy) v *= clamp(1 - (ay - fy) / 3, 0, 1);
      if (v < PAL[PAL.length - 1][0]) continue;
      for (const [lim, c] of PAL) if (v >= lim) { px[y * W + x] = c; break; }
    }
  }
  S.cx.putImageData(img, 0, 0);
  q.drawImage(S.cv, 0, 0, W, H, x0, y0, W, H);
};
// Frost cracking along the floor: a seam runs from (x0, y) to (x1, y) in dur seconds, jagged, forking as it goes,
// and fans out at its end; white where it is breaking, cooling through ice blue to a dark groove with a lit lip;
// rime creeps out round it in a dither. Worked out once (the seams), then a function of age.
const SG_ICE = ['#ffffff', '#d8f2ff', '#8cc8f4', '#4a86c4', '#1e2c44', '#a8d4f4', '#cfe6fa', '#8fb4d8'];
FX_KINDS.sgFrost = function (q, e, u, dt) {
  if (!e.pts) {
    const P = e.pts = [], len = Math.abs(e.x1 - e.x0), sg = Math.sign(e.x1 - e.x0) || 1, sp = len / e.dur;
    const walk = (x, y, a, L, d0, s, depth) => {
      let px = x, py = y, d = 0;
      const a0 = a;
      for (let k = 0; d < L; k++) {
        // jagged, but held to its heading (the main seam to its end point, a fork to the way it set off)
        const want = depth === 0 ? Math.atan2((e.y - py) * 2.2, e.x1 - px) : a0;
        a += (hash2(k, s, 3) - 0.5) * 0.9 + Math.atan2(Math.sin(want - a), Math.cos(want - a)) * 0.45;
        const st = 1.6 + hash2(k, s, 4) * 1.6, nx = px + Math.cos(a) * st, ny = py + Math.sin(a) * st * 0.45;
        const m = Math.max(1, Math.round(Math.max(Math.abs(nx - px), Math.abs(ny - py))));
        for (let j = 1; j <= m; j++) P.push([Math.round(lerp(px, nx, j / m)), Math.round(lerp(py, ny, j / m)), (d0 + d + st * j / m) / sp, depth]);
        px = nx; py = ny; d += st;
        if (depth === 0 && hash2(k, s, 5) < 0.16 && d < L - 6) walk(px, py, a + (hash2(k, s, 6) < 0.5 ? -1 : 1) * (0.5 + hash2(k, s, 7) * 0.7), 5 + hash2(k, s, 8) * 10, d0 + d, s * 3 + k, 1);
      }
      return { x: px, y: py, d: d0 + d };
    };
    const end = walk(e.x0, e.y, sg > 0 ? 0 : Math.PI, len, 0, e.seed, 0);
    for (let i = 0; i < (e.fan || 5); i++) walk(end.x, end.y, (i + hash2(i, e.seed, 9) * 0.6) / (e.fan || 5) * TAU, 7 + hash2(i, e.seed, 10) * 9, end.d, e.seed * 7 + i, 1);
  }
  // (v2) not a thin line: a sheet of rime spreads out over the floor round the seam, ragged at its edges, wider
  // where the seam forks and at its end; the seam is a dark groove in it with a lit lip. As it goes the whole
  // sheet thins in fixed see-through steps (never a dither of loose pixels), the far end first.
  const k = dt / e.life, a0 = q.globalAlpha;
  const fadeAt = x => clamp((k - 0.55) / 0.4 + (e.x1 > e.x0 ? (e.x1 - x) : (x - e.x1)) / Math.max(1, Math.abs(e.x1 - e.x0)) * 0.25, 0, 1);
  const step = f => (f < 0.25 ? 1 : f < 0.5 ? 0.66 : f < 0.75 ? 0.4 : f < 1 ? 0.2 : 0);
  // the sheet first, then the seams over it
  for (const [x, y, at, depth] of e.pts) {
    const a = dt - at, al = step(fadeAt(x));
    if (a < 0 || al <= 0) continue;
    q.globalAlpha = a0 * al;
    const big = depth ? 1.4 : 2.2 + 1.6 * sgNoise(x / 5, 0, e.seed);
    const hh = Math.min(big, a * 16);
    const up = Math.round(hh * 0.8), dn = Math.round(hh);
    for (let yy = y - up; yy <= y + dn; yy++) {
      const edge = yy === y - up || yy === y + dn;
      fxPx(q, x, yy, edge ? SG_ICE[7] : yy < y ? SG_ICE[6] : SG_ICE[5]);
    }
  }
  for (const [x, y, at, depth] of e.pts) {
    const a = dt - at, al = step(fadeAt(x));
    if (a < 0 || al <= 0) continue;
    q.globalAlpha = a0 * al;
    // the running front is white, then it cools to a groove
    if (a < 0.06) { fxPx(q, x, y, SG_ICE[0]); fxPx(q, x, y - 1, SG_ICE[0]); fxPx(q, x, y + 1, SG_ICE[1]); }
    else if (a < 0.2) { fxPx(q, x, y, SG_ICE[2]); fxPx(q, x, y - 1, SG_ICE[1]); }
    else { fxPx(q, x, y, SG_ICE[4]); if (!depth) fxPx(q, x, y - 1, SG_ICE[3]); }
  }
  q.globalAlpha = a0;
};
FX_FLOOR.add('sgFrost');
// Ice heaving up out of the floor where the frost ran: n shards round (x, y) across w, each a tapering blade lit on
// one face and shaded on the other, a pale ridge, a dark outline; they strain up one after another, stand, then crack
// off from the top and sink away in steps. big: how tall. Chips fly as each breaks the floor.
FX_KINDS.sgIce = function (q, e, u, dt) {
  const n = e.n || 5, k = dt / e.life;
  const order = [];
  for (let i = 0; i < n; i++) order.push(i);
  order.sort((a, b) => hash2(a, e.seed, 2) - hash2(b, e.seed, 2));          // back to front
  for (const i of order) {
    const off = (hash2(i, e.seed, 1) - 0.5) * 2, bxp = Math.round(e.x + off * e.w), byp = Math.round(e.y + (hash2(i, e.seed, 2) - 0.5) * 5);
    const late = hash2(i, e.seed, 3) * (e.spread || 0.08), a = dt - late;
    if (a < 0) continue;
    const H = (6 + 12 * hash2(i, e.seed, 4)) * (e.big || 1) * (1 - 0.3 * Math.abs(off)), hw = (1.6 + 2.2 * hash2(i, e.seed, 5)) * Math.sqrt(e.big || 1);
    const lean = off * 0.45 + (hash2(i, e.seed, 6) - 0.5) * 0.4;
    let h = H * easeOut(a / 0.09);
    // (v2) it goes by sinking back into the floor, whole, thinning in fixed steps: never crumbling into specks
    const brk = clamp((k - 0.55) / 0.45, 0, 1), sink = Math.round(H * 0.8 * brk * brk);
    const ga = q.globalAlpha;
    q.globalAlpha = ga * (brk < 0.35 ? 1 : brk < 0.6 ? 0.66 : brk < 0.85 ? 0.4 : 0.2);
    const hh = Math.round(h) - sink;
    for (let r = 0; r < hh; r++) {
      const rr = r + sink, f = rr / Math.max(1, H), w = Math.max(0.5, hw * Math.pow(1 - f, 0.8)), cx = bxp + lean * rr, y = byp - r;
      const xa = Math.round(cx - w), xb = Math.round(cx + w);
      for (let x = xa; x <= xb; x++) {
        const edge = x === xa || x === xb || r === hh - 1, mid = Math.abs(x - cx) < 0.6;
        fxPx(q, x, y, edge ? '#1a2d48' : r < 2 ? '#4f7bb0' : mid && f > 0.25 ? '#ffffff' : x < cx ? '#dff2ff' : '#86b4e2');
      }
    }
    q.globalAlpha = ga;
    // chips off the floor as it breaks through
    if (a < 0.4) for (let j = 0; j < 3; j++) {
      const vx = (hash2(i, j, e.seed) - 0.5) * 70, vy = 50 + hash2(j, i, e.seed) * 50, cx = bxp + vx * a, cy = byp - 2 - vy * a + 220 * a * a;
      if (cy < byp + 1) fxPx(q, Math.round(cx), Math.round(cy), j ? '#dff2ff' : '#86b4e2');
    }
  }
};
// Tufts of hair knocked off by a blow: short curved strands flicked out along the blow, then drifting down and
// rocking, lying on the floor a moment. tones: tip, body, root.
FX_KINDS.sgTuft = function (q, e, u, dt) {
  const T = e.tones || ['#ffffff', '#c4d2e0', '#6c7e96'];
  for (let i = 0; i < e.n; i++) {
    const late = hash2(i, e.seed, 1) * 0.05, a = dt - late;
    if (a < 0) continue;
    const vx = e.dir * (30 + hash2(i, e.seed, 2) * 60), vy = -30 - hash2(i, e.seed, 3) * 50;
    const sl = 1 - Math.exp(-a * 6), fa = Math.max(0, a - 0.12), fall = 18 * fa + 70 * fa * fa;
    let x = e.x + vx * sl / 6 + Math.sin(a * 5 + i) * 2, y = e.y + vy * sl / 6 + fall;
    const fl = e.floorY + (hash2(i, e.seed, 4) - 0.5) * 6;
    if (y > fl) y = fl;
    if (a > e.life * 0.65 && hash2(i, Math.floor(a * 15), e.seed) < (a / e.life - 0.65) * 3) continue;
    const ang = Math.sin(a * 4 + i * 1.7) * 0.9 + (i % 2 ? 0.6 : -0.6), len = 3 + (i % 3);
    for (let j = 0; j < len; j++) fxPx(q, Math.round(x + Math.cos(ang) * j), Math.round(y + Math.sin(ang) * j + (j * j) * 0.08), T[j === 0 ? 2 : j < len - 1 ? 1 : 0]);
  }
};

ART.stag.hitFx = function (v, t, dir, k, c) {
  Fx.kind('sgTuft', { x: c.x + dir * 6, y: c.y - 2, dir, n: Math.round(4 + 6 * k), floorY: v.y + 1, life: 1.6, t0: t });
  // a breath of mist comes off the hide where it was struck
  Fx.kind('sgMist', { x: c.x + dir * 4, y: c.y + 6, w: 8, h: 5, n: 3, life: 0.8, grow: 0.12, hold: 0.25, rise: 6, drift: dir * 16, dens: 0.6 * k + 0.2, t0: t, seed: Math.floor(t * 97) });
};

// ---------------------------------------------------------------- effects timed to its moves
const SG_COLD = [150, 205, 255];
ART.stag.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), strike = V.strikeAt(a), hy = tv.art.hitY || 22, P = ART.stag.poses, t0 = a.t0;
  const mist = (key, at, o) => { if (due(key, at)) Fx.kind('sgMist', Object.assign({ t0: at, seed: (Math.round(at * 31) + key.length * 7) | 0 }, o)); };
  const ptsAt = name => sgPoints(P[name]);
  const behindX = strike.x + 2 * (a.target.x - strike.x);
  if (a.id === 'sgRush') {
    // the snort as the head comes down, the hoof scraping (twice), the spring off its haunches
    if (due('snort', t0 + 0.3)) { const e = ptsAt('lower'); Sfx.play('sgSnort', t0 + 0.3 - t); Fx.kind('sgMist', { x: a.actor.x + e.nose.x, y: a.actor.y + e.nose.y + 3, w: 5, h: 3, n: 3, life: 1, grow: 0.2, hold: 0.2, rise: 6, drift: -12, dens: 0.7, t0: t0 + 0.3, seed: 5 }); }
    for (const [i, at] of [[0, 0.62], [1, 0.9]]) if (due('scr' + i, t0 + at)) { const e = ptsAt('scrapeB'); Sfx.play('sgScrape', t0 + at - t); Fx.dust({ x: a.actor.x + e.hoof.x, y: a.actor.y, dir: -1, n: 3, t0: t0 + at }); mist('scm' + i, t0 + at, { x: a.actor.x + e.hoof.x + 6, y: a.actor.y + 1, w: 8, h: 4, n: 3, life: 1, grow: 0.2, hold: 0.3, rise: 3, drift: 10, dens: 0.6 }); }
    const b = a.blows[0];
    if (b && due('spr', b.L - 0.5)) { Sfx.play('sgHoof', b.L - 0.5 - t); Fx.dust({ x: a.actor.x - 10, y: a.actor.y, dir: 1, n: 6, t0: b.L - 0.5 }); }
    if (b && due('ram', b.L)) {
      Sfx.play('sgRam', b.L - t); V.shake = { t0: b.L, amp: 4, dir: -1 };
      V.lights.push({ x: tv.x + 6, y: tv.y - hy, r: 60, col: SG_COLD, a: 0.35, t0: b.L, life: 0.18 });
      mist('ramM', b.L, { x: tv.x + 16, y: tv.y + 1, w: 24, h: 10, n: 6, life: 1.3, grow: 0.16, hold: 0.25, rise: 6, drift: 10, dens: 0.8 });
      Fx.dust({ x: tv.x + 14, y: tv.y, dir: 1, n: 6, t0: b.L });
    }
    if (b && due('skid', b.L + 0.3)) { Fx.dust({ x: av.x + 10, y: a.actor.y, dir: -1, n: 6, t0: b.L + 0.3 }); mist('skM', b.L + 0.3, { x: av.x + 16, y: a.actor.y + 1, w: 14, h: 5, n: 4, life: 1.2, grow: 0.25, hold: 0.3, rise: 2, drift: 14, dens: 0.6 }); }
  }
  if (a.id === 'sgStamp') {
    const [b1, b2] = a.blows, crash = b1 ? b1.L + b1.def.frost : 0;
    if (b1 && due('bellow', b1.L - 1.05)) Sfx.play('sgBellow', b1.L - 1.05 - t);
    if (b1 && due('glow', b1.L - 1.3)) V.lights.push({ x: av.x, y: a.actor.y - 100, r: 50, col: SG_COLD, a: 0.25, t0: b1.L - 1.3, life: 0.85, grow: true });
    if (b1 && due('crash', crash)) {
      const e = ptsAt('stDown'), hx = a.actor.x + e.hoof.x;
      Sfx.play('sgStamp', crash - t); Sfx.play('frost', crash + 0.05 - t);
      V.shake = { t0: crash, amp: 5 };
      V.lights.push({ x: hx, y: a.actor.y - 6, r: 70, col: SG_COLD, a: 0.4, t0: crash, life: 0.25 });
      for (const dd of [-1, 1]) Fx.dust({ x: hx + dd * 10, y: a.actor.y, dir: dd, n: 7, t0: crash });
      mist('crM', crash, { x: hx + 4, y: a.actor.y + 1, w: 30, h: 12, n: 7, life: 1.8, grow: 0.2, hold: 0.3, rise: 4, drift: 0, dens: 0.85 });
      Fx.kind('sgFrost', { x0: hx - 4, x1: tv.x + 4, y: a.actor.y + 2, dur: -b1.def.frost, life: 2.4, fan: 6, t0: crash, seed: 17 });
    }
    if (b1 && due('ice1', b1.L)) {
      Fx.kind('sgIce', { x: tv.x + 2, y: tv.y + 2, w: 16, n: 7, big: 1.1, life: 0.9, t0: b1.L, seed: 23 });
      Sfx.play('sgIceUp', b1.L - t);
      V.lights.push({ x: tv.x, y: tv.y - 8, r: 40, col: SG_COLD, a: 0.3, t0: b1.L, life: 0.15 });
    }
    if (b2 && due('stamp2', b2.L - 0.2)) {
      const e = ptsAt('stStamp2'), hx = a.actor.x + e.hoof.x;
      Sfx.play('sgStamp2', b2.L - 0.2 - t); V.shake = { t0: b2.L - 0.2, amp: 2 };
      mist('s2M', b2.L - 0.2, { x: hx, y: a.actor.y + 1, w: 12, h: 5, n: 4, life: 1, grow: 0.15, hold: 0.3, rise: 3, drift: 0, dens: 0.7 });
      // a second crack races along beside the first, under him
      Fx.kind('sgFrost', { x0: hx - 2, x1: tv.x + 2, y: a.actor.y + 3, dur: 0.2, life: 1.8, fan: 5, t0: b2.L - 0.2, seed: 29 });
    }
    if (b2 && due('ice2', b2.L)) {
      Fx.kind('sgIce', { x: tv.x + 2, y: tv.y + 3, w: 11, n: 5, big: 2.6, life: 1.3, spread: 0.05, t0: b2.L, seed: 37 });
      Sfx.play('sgIceUp', b2.L - t); Sfx.play('frost', b2.L - t);
      V.shake = { t0: b2.L, amp: 3 };
      V.lights.push({ x: tv.x, y: tv.y - 16, r: 56, col: SG_COLD, a: 0.42, t0: b2.L, life: 0.22 });
      mist('i2M', b2.L + 0.05, { x: tv.x + 2, y: tv.y + 1, w: 20, h: 10, n: 6, life: 1.4, grow: 0.2, hold: 0.3, rise: 6, drift: 0, dens: 0.7 });
    }
  }
  // (more moves, White Stag) Forehoof Strike: the hoofbeats of the two strides, frost light in the antlers as it
  // rears, a crack of hooves and a burst of mist on each chop, and the mist taking it as it springs back
  if (a.id === 'sgStrike') {
    const [b1, b2] = a.blows;
    for (const [i, at] of [[0, 0.16], [1, 0.34], [2, 0.5]]) if (due('fst' + i, t0 + at)) { Sfx.play('sgHoof', t0 + at - t); Fx.dust({ x: av.x + 6, y: a.actor.y, dir: 1, n: 3, t0: t0 + at }); }
    if (b1 && due('fsr', b1.L - 0.2)) V.lights.push({ x: av.x - 10, y: a.actor.y - 100, r: 40, col: SG_COLD, a: 0.2, t0: b1.L - 0.2, life: 0.3 });
    [b1, b2].forEach((b, i) => {
      if (b && due('fsh' + i, b.L)) {
        Sfx.play('sgHoofCrack', b.L - t, i);
        V.lights.push({ x: tv.x, y: tv.y - hy, r: 40 + 10 * i, col: SG_COLD, a: 0.3, t0: b.L, life: 0.15 });
        mist('fsm' + i, b.L, { x: tv.x + 6, y: tv.y - 16, w: 12 + 6 * i, h: 8, n: 4, life: 0.9, grow: 0.12, hold: 0.2, rise: 6, drift: 8, dens: 0.6 });
        if (i === 1) V.shake = { t0: b.L, amp: 3 };
      }
    });
    if (b2 && due('fsf', b2.L + 0.07)) { Sfx.play('sgHoof', b2.L + 0.07 - t); for (const dd of [-1, 1]) Fx.dust({ x: tv.x + 14 + dd * 8, y: tv.y, dir: dd, n: 5, t0: b2.L + 0.07 }); }
    if (b2 && due('fsp', b2.L + 0.4)) { Sfx.play('sgMist', b2.L + 0.4 - t); Fx.dust({ x: av.x + 10, y: a.actor.y, dir: 1, n: 4, t0: b2.L + 0.4 }); }
    if (b2 && due('fsl', b2.L + 0.62)) sgShroud(lerp(a.actor.x, strike.x, 0.5) - 6, a.actor.y, b2.L + 0.62, { seed: 31, drift: 3, life: 1.3 });
    if (b2 && due('fsH', b2.L + 0.9)) sgShroud(a.actor.x - 8, a.actor.y, b2.L + 0.9, { seed: 37, drift: 2, life: 1.5 });
  }
  if (a.id === 'sgHooks') {
    // the hooves stepping in under each hook; the antlers knock on each blow
    a.blows.forEach((b, i) => {
      if (due('clk' + i, b.L)) Sfx.play('sgClack', b.L - t, i);
      if (due('hst' + i, b.L - 0.06)) Sfx.play('sgHoof', b.L - 0.06 - t);
    });
    for (const [i, at] of [[0, 0.24], [1, 0.5], [2, 0.76], [3, 0.98]]) if (due('wst' + i, t0 + at)) Sfx.play('sgHoof', t0 + at - t);
  }
  if (a.id === 'sgMist') {
    const [b1, b2, b3] = a.blows, near = strike.x + 0.4 * (a.target.x - strike.x);          // (near: where it stands for the last blow, bk 0.2)
    const shroud = (key, at, x, y, o) => { if (due(key, at)) sgShroud(x, y, at, o); };
    // it goes: the mist comes up round it and takes it
    if (due('bow', t0 + 0.3)) { Sfx.play('sgMist', t0 + 0.3 - t); Sfx.play('sgSnort', t0 + 0.25 - t); }
    shroud('m0', t0 + 0.26, a.actor.x - 8, a.actor.y, { seed: 3, drift: -3 });
    // out of the mist behind him, and into it again past him
    if (b1) {
      shroud('m1', b1.L - 0.78, behindX + 4, a.target.y, { seed: 7, drift: 5, life: 1.5 });
      if (due('w1', b1.L - 0.3)) Sfx.play('sgMist', b1.L - 0.3 - t);
      if (due('h1', b1.L)) { Sfx.play('sgRam', b1.L - t); V.shake = { t0: b1.L, amp: 2.5, dir: 1 }; V.lights.push({ x: tv.x - 6, y: tv.y - hy, r: 44, col: SG_COLD, a: 0.3, t0: b1.L, life: 0.15 }); }
      shroud('m1b', b1.L + 0.1, behindX + 16, a.target.y, { seed: 11, drift: 8, life: 1.3 });
    }
    // out of the mist in front of him
    if (b2) {
      shroud('m2', b2.L - 0.74, strike.x - 6, a.target.y, { seed: 13, drift: -5, life: 1.5 });
      if (due('w2', b2.L - 0.22)) Sfx.play('sgMist', b2.L - 0.22 - t);
      if (due('h2', b2.L)) Sfx.play('sgClack', b2.L - t, 1);
      shroud('m2b', b2.L + 0.08, strike.x - 12, a.target.y, { seed: 17, drift: -6, life: 1.3 });
    }
    // the long wait, the mist lying still where it went; then up out of it, over him, and down
    if (b3) {
      // (thin where he stands, so the mist never hides him through the crash: the thick of it lies on the stag's side)
      mist('m3w', b3.L - 1.3, { x: near + 14, y: a.target.y + 1, w: 44, h: 20, n: 8, life: 1.6, grow: 0.5, hold: 0.5, rise: 2, drift: 0, dens: 0.5 });
      shroud('m3', b3.L - 0.98, near + 12, a.target.y, { seed: 19, tall: 1.5, life: 1.5, dens: 0.6 });
      if (due('bel3', b3.L - 0.55)) Sfx.play('sgBellow', b3.L - 0.55 - t);
      if (due('gl3', b3.L - 0.7)) V.lights.push({ x: near, y: a.target.y - 110, r: 50, col: SG_COLD, a: 0.25, t0: b3.L - 0.7, life: 0.6, grow: true });
      if (due('h3', b3.L)) {
        Sfx.play('sgStamp', b3.L - t); V.shake = { t0: b3.L, amp: 5 };
        V.lights.push({ x: tv.x, y: tv.y - 14, r: 70, col: SG_COLD, a: 0.42, t0: b3.L, life: 0.24 });
      }
      // the hooves reach the floor a moment after they strike him: the frost cracks out from under them
      if (due('h3f', b3.L + 0.07)) {
        const e = ptsAt('mCrashD'), hx = near + e.hoof.x;
        Sfx.play('frost', b3.L + 0.07 - t);
        Fx.kind('sgFrost', { x0: hx + 2, x1: hx - 30, y: a.target.y + 2, dur: 0.14, life: 2.2, fan: 7, t0: b3.L + 0.07, seed: 41 });
        Fx.kind('sgFrost', { x0: hx + 2, x1: hx + 26, y: a.target.y + 3, dur: 0.14, life: 2.2, fan: 5, t0: b3.L + 0.07, seed: 43 });
        for (const dd of [-1, 1]) Fx.dust({ x: hx + dd * 10, y: a.target.y, dir: dd, n: 7, t0: b3.L + 0.07 });
      }
      shroud('m3b', b3.L + 0.2, near + 10, a.target.y, { seed: 23, life: 1.4, dens: 0.5 });
      // and it stands again at home, the mist lifting off it
      shroud('m4', b3.L + 0.72, a.actor.x - 8, a.actor.y, { seed: 29, drift: 2, life: 1.6 });
      if (due('w4', b3.L + 0.9)) Sfx.play('sgMist', b3.L + 0.9 - t);
    }
  }
};
// A shroud of mist as tall as the stag: three bodies of mist, one above another, rising in turn. What it sinks into
// and comes out of (sgDissolve cuts the body at the same pace).
function sgShroud(x, y, t0, o = {}) {
  const life = o.life || 1.7, seed = o.seed || 1, dr = o.drift || 0, tall = o.tall || 1, dn = o.dens || 1;          // (dens: thinner, where he must stay seen)
  Fx.kind('sgMist', { x, y: y + 1, w: 46, h: 40, n: 9, life, grow: 0.3, hold: 0.45, rise: 4, drift: dr, dens: 1 * dn, t0, seed });
  Fx.kind('sgMist', { x: x + dr, y: y - 28, ground: y + 1, w: 36, h: 44, n: 8, life: life - 0.1, grow: 0.36, hold: 0.42, rise: 7, drift: dr, dens: 0.95 * Math.min(1, dn + 0.2), t0: t0 + 0.1, seed: seed * 5 + 11 });
  Fx.kind('sgMist', { x: x + dr * 2, y: y - 60, ground: y + 1, w: 28, h: 44 * tall, n: 7, life: life - 0.2, grow: 0.4, hold: 0.4, rise: 10, drift: dr, dens: 0.85, t0: t0 + 0.2, seed: seed * 7 + 23 });
}

// ---------------------------------------------------------------- its voice
Object.assign(SOUNDS, {
  // a hoof on frozen ground: a short knock with a little crunch
  sgHoof(S, t) {
    S.burst(t, { dur: 0.06, f: 1100, f1: 240, type: 'lowpass', gain: 0.2, air: 0.1 });
    S.thump(t, { f0: 180, f1: 88, dur: 0.07, gain: 0.14 });
    S.debris(t + 0.005, 2, 0.04, 4000, 6500, 0.03);
  },
  // a snort: two puffs through the nose
  sgSnort(S, t) {
    S.burst(t, { dur: 0.025, f: 900, q: 1.5, gain: 0.12 });
    S.noise(t, 0.16, { filter: 'bandpass', f0: 900, f1: 420, q: 2.5, gain: 0.22, attack: 0.008 });
    S.burst(t + 0.17, { dur: 0.025, f: 760, q: 1.5, gain: 0.09 });
    S.noise(t + 0.17, 0.12, { filter: 'bandpass', f0: 760, f1: 380, q: 2.5, gain: 0.17, attack: 0.008 });
  },
  // a hoof dragged over frozen grit
  sgScrape(S, t) {
    S.scrape(t, { dur: 0.2, f0: 1600, f1: 700, q: 1.5, gain: 0.11, flutter: 50, peak: 0.15 });
    S.burst(t + 0.12, { dur: 0.05, f: 900, f1: 200, type: 'lowpass', gain: 0.1 });
    S.thump(t + 0.12, { f0: 150, f1: 80, dur: 0.06, gain: 0.1 });
    S.debris(t + 0.03, 3, 0.15, 3500, 6000, 0.02);
  },
  // the bugle: a low groan that climbs into a high whistle and breaks
  sgBellow(S, t) {
    S.thump(t, { f0: 120, f1: 70, dur: 0.18, gain: 0.1 });
    S.tone(t, 0.32, { type: 'sawtooth', f0: 140, f1: 420, gain: 0.11, attack: 0.05 });
    S.tone(t + 0.26, 0.55, { type: 'triangle', f0: 1350, f1: 760, gain: 0.08, attack: 0.04, air: 0.6 });
    S.tone(t + 0.28, 0.5, { type: 'sine', f0: 2050, f1: 1300, gain: 0.04, attack: 0.05, air: 0.6 });
    S.noise(t, 0.85, { filter: 'bandpass', f0: 900, f1: 1800, q: 3, gain: 0.07, attack: 0.08, air: 0.4 });
  },
  // the antlers driven in: a deep thump with a clack of bone
  sgRam(S, t) {
    S.burst(t, { dur: 0.02, f: 3500, type: 'highpass', gain: 0.18 });
    S.burst(t, { dur: 0.05, f: 1500, q: 4, gain: 0.2 });
    S.burst(t, { dur: 0.2, f: 700, f1: 120, type: 'lowpass', gain: 0.34 });
    S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.42 });
  },
  // a hook: bone knocking, a little higher on each (k)
  sgClack(S, t, k = 0) {
    const f = 1100 + 160 * (k % 4);
    S.burst(t, { dur: 0.02, f: 3500, type: 'highpass', gain: 0.12 });
    S.burst(t, { dur: 0.05, f, q: 5, gain: 0.22 });
    S.tone(t, 0.07, { type: 'square', f0: f * 0.25, f1: f * 0.16, gain: 0.07, attack: 0.002 });
    S.thump(t, { f0: 160, f1: 68, dur: 0.12, gain: 0.22 });
  },
  // (more moves, White Stag) forehooves striking: a hard double crack, the second higher (k)
  sgHoofCrack(S, t, k = 0) {
    for (let i = 0; i < 2; i++) { S.burst(t + i * 0.025, { dur: 0.035, f: 1700 + 300 * k + i * 200, q: 4, gain: 0.2 }); S.thump(t + i * 0.025, { f0: 210 + 30 * k, f1: 90, dur: 0.08, gain: 0.16 }); }
    S.burst(t, { dur: 0.12, f: 900, f1: 200, type: 'lowpass', gain: 0.14 });
    S.debris(t + 0.03, 2, 0.06, 4000, 6500, 0.025);
  },
  // its whole weight on frozen ground, and the ice giving
  sgStamp(S, t) {
    S.burst(t, { dur: 0.03, f: 4500, type: 'highpass', gain: 0.24 });
    S.thump(t, { f0: 100, f1: 26, dur: 0.5, gain: 0.48 });
    S.burst(t, { dur: 0.35, f: 800, f1: 90, type: 'lowpass', gain: 0.4 });
    S.burst(t + 0.03, { dur: 0.4, f: 3200, f1: 1400, type: 'highpass', gain: 0.12 });
    for (let i = 0; i < 4; i++) S.ring(t + 0.03 + i * 0.05 + Math.random() * 0.02, { f: 2600 - i * 280, dur: 0.3, gain: 0.025, parts: [1, 2.76, 5.4] });
    S.debris(t + 0.04, 6, 0.3, 3500, 7000, 0.04);
  },
  sgStamp2(S, t) {
    S.burst(t, { dur: 0.12, f: 900, f1: 200, type: 'lowpass', gain: 0.25 });
    S.thump(t, { f0: 130, f1: 50, dur: 0.22, gain: 0.32 });
    S.debris(t + 0.02, 3, 0.12, 3500, 6500, 0.03);
  },
  // ice pushing up through the floor: cracking and chiming
  sgIceUp(S, t) {
    S.burst(t, { dur: 0.03, f: 4500, type: 'highpass', gain: 0.22 });
    S.burst(t, { dur: 0.14, f: 2600, f1: 1200, q: 1, gain: 0.12 });
    for (let i = 0; i < 3; i++) S.ring(t + 0.02 + i * 0.03, { f: 2200 + i * 560, dur: 0.35, gain: 0.035, parts: [1, 2.76, 5.4] });
    S.thump(t, { f0: 220, f1: 110, dur: 0.12, gain: 0.16 });
    S.debris(t + 0.03, 3, 0.15, 4000, 7000, 0.03);
  },
  // the mist taking it, or giving it back: a long soft breath of air
  sgMist(S, t) {
    S.swish(t, { dur: 0.6, f0: 500, fp: 1400, f1: 900, q: 0.7, gain: 0.1, peak: 0.5, pan: 0.3, air: 0.7 });
    S.tone(t, 0.6, { type: 'sine', f0: 330, f1: 247, gain: 0.03, attack: 0.3, air: 0.6 });
  },
});

// ---------------------------------------------------------------- its numbers: pale cold lettering, leaning back a little
NUM_STYLE.stag = {
  slant: -0.12, line: '#080c16', drop: '#26344e',
  fill: ['#ffffff', '#eef6ff', '#c8dcf0', '#8aa8cc', '#4a6a98'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, ears and tail drag
smoothArt(ART.stag, { lag: { ear: 0.05, tail: 0.07 }, hold: { crouch: 1, head: 2, lean: 1 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on out of its mist (an elite: a set piece, but short): a bank of mist stands at the right of the field and
// it walks out of it slow and tall, the mist peeling off its hide; it stops, rears up with the frost light blooming
// in its antlers, bellows, and comes down on both forehooves: frost cracks out across the floor both ways and it
// stands, head low, antlers lit, then settles. It falls with dignity: it staggers a step, its forelegs fold and it
// kneels, the head held up a moment; then the head bows to the floor, the frost light drains out of the antlers from
// the tips in, and the mist takes it from the legs up until there is only mist, which thins away.
Object.assign(SG_POSES, {
  lfWalk: sgPose({ go: 1, yaw: 2, lean: 1, neck: 56, head: -14, tail: 10, ear: 0.2, blue: 0.2 }),
  lfStop: sgPose({ yaw: 2, lean: 0, crouch: 1, neck: 62, head: -8, ear: 0.4, tail: 14, blue: 0.3 }),
  lfStag: sgPose({ yaw: 6, lean: -4, crouch: 2, bx: -3, neck: 48, head: -24, ear: 1, tail: 0, hyaw: 14, fx: -3, blue: 0.2 }),
  lfKneel: sgPose({ yaw: 6, crouch: 8, lean: 14, sit: 0.3, fold: 1, bx: 2, neck: 44, head: -18, ear: 0.6, tail: 0, blue: 0.3 }),
  lfBow: sgPose({ yaw: 6, crouch: 13, lean: 8, sit: 1, fold: 1, neck: 8, head: -60, ear: 0.6, tail: -4, blue: 0 }),
});
ARRIVE.stag = {
  len: 2.0,
  keys: [[0, 'lfWalk', 0], [0.78, 'lfWalk', 0], [0.92, 'lfStop', 0.14], [1.14, 'stUp', 0.22], [1.28, 'stTop', 0.14], [1.46, 'stDown', 0.18, 'in'], [1.66, 'stStamp2F', 0.2], [2.0, 'idle', 0.34]],
  at(v, s, p) {
    p.go *= 1 - LIFE.k(s, 0.74, 0.18);
    p.mist = Math.max(p.mist || 0, 1 - LIFE.k(s, 0.12, 0.5));
    const E = LIFE.edge(v, 40), k = LIFE.k(s, 0, 0.92);
    return { dx: Math.round(E * (1 - k) * (1 - 0.45 * k)) };
  },
  cues: [[0, (V, v, t) => { const x = v.u.x + LIFE.edge(v, 0) - 30, y = v.u.y; for (let i = 0; i < 4; i++) Fx.kind('sgMist', { x: x - i * 18, y: y - 6 - (i % 2) * 14, w: 26, h: 24, n: 6, life: 1.9 - i * 0.2, grow: 0.25, hold: 0.4, rise: 6, drift: -8, dens: 0.95, t0: t + i * 0.06, seed: 70 + i }); }],
    [1.12, () => Sfx.play('sgBellow')],
    [1.46, (V, v, t) => { const y = v.u.y + 2; Sfx.play('sgStamp2'); Fx.kind('sgFrost', { x0: v.u.x - 34, x1: v.u.x - 110, y, dur: 0.3, life: 1.8, fan: 4, t0: t, seed: 23 }); Fx.kind('sgFrost', { x0: v.u.x - 34, x1: v.u.x + 50, y, dur: 0.3, life: 1.8, fan: 4, t0: t, seed: 29 });
      Fx.ring({ x: v.u.x - 34, y, r0: 6, r1: 60, ry: 0.25, t0: t, life: 0.45, tones: ['#ffffff', '#cfefff', '#7ab8e0'] }); LIFE.shake(V, t, 4, 0.3); if (V.lights) V.lights.push({ x: v.u.x - 34, y: y - 6, r: 60, col: [150, 210, 255], a: 0.35, t0: t, life: 0.4 }); }]],
};
FALL.stag = {
  len: 2.2, lie: 0.3,
  keys: [[0, 'lfStag', 0], [0.3, 'lfStag', 0.3], [0.62, 'lfKneel', 0.32, 'in'], [1.0, 'lfKneel', 0], [1.36, 'lfBow', 0.36]],
  at(v, s, p) {
    p.blue = Math.max(0, (p.blue || 0) - LIFE.k(s, 0.9, 0.5) * 0.4);
    p.mist = Math.max(p.mist || 0, LIFE.ei(s, 1.3, 0.7));
    return { alpha: 1 - LIFE.k(s, 1.85, 0.35) };
  },
  cues: [[0.3, () => Sfx.play('sgHoof')], [0.62, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.u.x - 26, y: v.u.y, dir: 1, n: 4, t0: t }); LIFE.shake(V, t, 2, 0.2); }],
    [1.25, (V, v, t) => { Sfx.play('sgMist'); const y = v.u.y; for (let i = 0; i < 5; i++) Fx.kind('sgMist', { x: v.u.x + 30 - i * 16, y: y - 4, w: 22, h: 20, n: 6, life: 1.6, grow: 0.3, hold: 0.45, rise: 8, drift: -4, dens: 0.95, t0: t + i * 0.08, seed: 90 + i }); }]],
};
