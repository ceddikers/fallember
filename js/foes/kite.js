'use strict';
// Storm Kite (area 2 act 2): how it is drawn, how it moves, and its effects. docs/plan/16-monsters.md
//
// The design. A ray that rides the storm wind: one broad flat diamond of a body, all wing. Seen from the stage's
// camera (above and in front) the diamond lies squashed on the air like a kite, its near fin low and toward you, its
// far fin high. Dark storm-blue back, rough with streaks laid back by the wind and a row of small thorns down the
// spine; a pale belly that shows when it rears or rolls; two small pale eyes on top near the front; a long whip of a
// tail with a serrated barb two thirds of the way down. Its one accent: blue-white lightning that crackles along the
// edges of the fins, quietly while it hangs there, everywhere while it charges.
// Nothing about it is the wyvern's (js/wyvern.js): no neck, no legs, no bones in its wings, no upright body. It lies
// flat on the air and moves by the wave that runs through its fins.
//
// Its skeleton is its own, built in true depth (not a flat drawing with depth for the light, like the Tusker's):
//  - the body is a frame that pitches (lean: + nose down), rolls (roll: + near fin down) and turns (yaw, toward the
//    camera standing by, like the stage's other monsters) about its middle, which floats hov build units up;
//  - each fin is a surface over the span (s: 0 at the spine, 1 at the tip) and the chord (c: 0 the leading edge,
//    1 the trailing edge). A wave runs through it from front to back (the ripple), biggest at the tip, a quick
//    downstroke and a slower recovery; fin raises both fins (a V, or below the body for a downbeat), cup curls the
//    tips up; the body heaves and pitches with each ripple;
//  - the tail is twelve links trailing from the back of the disc. tailA throws it up and over the back (past about 2
//    it comes down in front of the nose: the lash), tailC curls the end, tailW swings it to the side;
//  - what follows the body (the tail swinging after it, the tips of the fins bent back by the air when they beat)
//    is kept in the sprite's memory, from how fast the pose is changing (ktFollow), like the wyvern's.
// Points: build units, x forward (toward the hero), w toward the viewer, h up. Drawn KT_S times its build size.

const KT = {
  tilt: 0.5,
  pal: {
    back: [['#03050a', '#070c16', '#0c1422', '#131f33', '#1c2c47', '#283e60', '#3a5680'], 'body', 1],
    belly: [['#1a202c', '#323c4c', '#525e72', '#7a889c', '#a6b4c6', '#cfd9e5'], 'body', 1],
    barb: [['#07080c', '#13161e', '#252a35', '#3f4757', '#67718a', '#a3adc2'], 'bone', 6],
  },
  light: { eye: '#e2f6ff', glow: '#5ab4ff' },
  streak: ['#050912', '#0b1525', '#132238', '#1d3150', '#2a4468', '#3c5c86', '#5878a2'].map(PK),
  bellyS: ['#141a26', '#262f3e', '#3c4758', '#566274', '#76849a', '#98a8bc', '#c0ccda'].map(PK),
  pale: ['#2e3848', '#4a5668', '#6c7a90', '#94a2b8', '#bcc8d8'].map(PK),
  arc: ['#16306e', '#3f86e8', '#8fd0ff', '#dff4ff', '#ffffff'].map(PK),
};
const KT_S = 1.5, KT_W = 34, KT_RATE = 0.78;
// the outline of a fin: its leading and trailing edge along the span (a broad diamond, the tips swept back a little)
const ktLE = s => 15 - 22 * Math.pow(s, 0.8), ktTE = s => -13 + 6 * Math.pow(s, 1.7);

const KT_BASE = { adv: 0, hov: 24, lean: 0, roll: 12, bx: 0, flap: 1, fin: 0, cup: 0, tailA: 0, tailC: 0, tailW: 0, charge: 0, blue: 0, tilt: 0, beat: 0, yaw: 12, breath: 0, whip: 0 };
const ktPose = o => Object.assign({}, KT_BASE, o);
const KT_POSES = {
  idle: ktPose({}),
  home: ktPose({}),
  // ---- Wind Glide: it lifts and banks away, wings raised; folds into a dive rolling toward him; sweeps through him
  // at his chest; climbs out behind him in a loop, turns over, and rides home with the wind
  gSet: ktPose({ adv: 0.02, hov: 33, lean: -14, roll: 22, fin: 0.35, flap: 0.5, tailA: -0.15, yaw: 10 }),
  gBank: ktPose({ adv: 0.06, hov: 40, lean: -4, roll: 34, fin: 0.45, cup: 0.2, flap: 0.15, tailA: 0.1, yaw: 4 }),
  gDive: ktPose({ adv: 0.42, hov: 30, lean: 28, roll: 16, fin: -0.3, cup: -0.2, flap: 0, tailA: 0.35, yaw: 0 }),
  gSwoop: ktPose({ adv: 0.88, hov: 19, lean: 12, roll: 10, fin: -0.35, flap: 0, tailA: 0.18, yaw: 0 }),
  gHit: ktPose({ adv: 1, hov: 16, lean: 3, roll: 6, fin: -0.3, flap: 0, tailA: 0.06, yaw: 0 }),
  gThru: ktPose({ adv: 1.55, hov: 25, lean: -24, roll: -8, fin: 0.4, flap: 0.6, tailA: -0.3, yaw: 0 }),
  gLoop: ktPose({ adv: 1.62, hov: 40, lean: -50, roll: -20, fin: 0.6, flap: 1, tailA: -0.25, yaw: 30 }),
  gTurn: ktPose({ adv: 1.48, hov: 40, lean: -12, roll: 26, fin: 0.3, flap: 1.1, tailA: 0, yaw: 180 }),
  gBack: ktPose({ adv: 0.3, hov: 34, lean: 6, roll: 0, flap: 1.1, yaw: 180 }),
  // (home again it wheels round on one fin, banked hard, and settles: not a flip on the spot)
  gWheel: ktPose({ adv: 0.07, hov: 37, lean: -8, roll: 40, fin: 0.3, cup: 0.3, flap: 0.5, tailA: 0.15, yaw: 100 }),
  // ---- Tail Lash: rowing over and braking with the fins cupped; then it spins on the air and the tail whips round
  // after it, the barb sweeping through him (1, round the near side); it spins back the other way (2, a backhand);
  // then, its tail toward him, it rises, coils the tail high over its back like a scorpion's and cracks it down
  // onto him, its whole body rocking back with the crack (3). (Turned round, its nose is away from him: lean < 0
  // is nose up, which drops the tail.)
  lSet: ktPose({ adv: 0.03, hov: 20, lean: 10, fin: 0.3, flap: 0.3, tailA: 0.2, yaw: 14 }),
  lGlide: ktPose({ adv: 0.7, hov: 24, lean: 14, fin: -0.1, flap: 1.3, tailA: -0.1, yaw: 6 }),
  lBrake: ktPose({ adv: 1, hov: 24, lean: -24, fin: -0.2, cup: 0.8, flap: 0, tailA: -0.2, yaw: 10 }),
  l1Cock: ktPose({ adv: 1, hov: 22, lean: -10, roll: 26, fin: 0.3, cup: 0.3, flap: 0.2, tailA: 0.1, yaw: 44 }),
  l1Coil: ktPose({ adv: 1, hov: 20, lean: 0, roll: -4, fin: 0.2, flap: 0.4, tailA: 0.05, yaw: -70 }),
  l1: ktPose({ adv: 1, hov: 18, lean: 6, roll: -18, fin: -0.3, flap: 0, tailA: 0, yaw: -180 }),
  l1F: ktPose({ adv: 1, hov: 19, lean: 4, roll: -10, fin: -0.1, flap: 0.2, tailA: 0.05, yaw: -232 }),
  l2Cock: ktPose({ adv: 1, hov: 20, lean: 0, roll: 0, fin: 0.3, flap: 0, tailA: 0.08, yaw: -250 }),
  l2: ktPose({ adv: 1, hov: 18, lean: 6, roll: 20, fin: -0.3, flap: 0, tailA: 0, yaw: -180 }),
  l2F: ktPose({ adv: 1, hov: 19, lean: 2, roll: 12, fin: -0.1, flap: 0.3, tailA: 0.05, yaw: -134 }),
  l3Rise: ktPose({ adv: 1, hov: 34, lean: 6, fin: 0.4, flap: 1, tailA: 0.8, tailC: 0.3, yaw: -176 }),
  l3Cock: ktPose({ adv: 1, hov: 40, lean: 16, fin: 0.6, flap: 0.3, tailA: 1.4, tailC: 0.7, yaw: -180, charge: 0.35 }),
  // (still climbing and coiling to the last moment: never held)
  l3Hold: ktPose({ adv: 1, hov: 48, lean: 30, roll: -10, fin: 0.95, flap: 0.1, tailA: 1.8, tailC: 1.05, yaw: -170, charge: 0.7 }),
  // (the crack is moved through: the body pitches first and the tail comes over after it, the barb last. whip: the
  // tail goes where the pose puts it, not where the air would leave it)
  l3Whip: ktPose({ adv: 1, hov: 37, lean: 2, fin: 0.1, flap: 0, tailA: 0.8, tailC: 0.35, yaw: -180, charge: 0.45, whip: 1 }),
  l3: ktPose({ adv: 1, hov: 29, lean: -12, fin: -0.7, flap: 0, tailA: -0.1, tailC: 0, yaw: -180, charge: 0.3, whip: 1 }),
  l3F: ktPose({ adv: 1, hov: 27, lean: -18, fin: -0.4, flap: 0, tailA: -0.16, yaw: -180, whip: 1 }),
  lOut: ktPose({ adv: 0.75, hov: 30, lean: -6, fin: 0.3, flap: 1, tailA: 0.1, yaw: -60 }),
  // ---- Lightning Drop: a climb on deep ripples to hang over him; the fins spread flat; cupped, the charge running
  // along every edge; snapped down, and the bolt falls
  bSet: ktPose({ adv: 0.02, hov: 18, lean: 8, fin: 0.7, flap: 0.3, tailA: 0.2, yaw: 12 }),
  bClimb: ktPose({ adv: 0.72, hov: 40, lean: -22, flap: 1.6, tailA: -0.4, yaw: 8 }),
  bTop: ktPose({ adv: 1, hov: 48, lean: -4, flap: 0.8, tailA: -0.2, yaw: 14 }),
  // (the charge is never held still: it goes on rising and turning toward you the whole time, the ripple still running
  // through its fins, slower and slower, while they lift and cup)
  bSpread: ktPose({ adv: 1, hov: 50, lean: 4, roll: 4, flap: 0.6, fin: 0.1, charge: 0.3, tailA: -0.3, yaw: 24 }),
  bArch: ktPose({ adv: 1, hov: 55, lean: -12, roll: 20, flap: 0.4, fin: 0.55, cup: 0.8, charge: 0.8, tailA: 0.4, tailC: 0.4, yaw: 42 }),
  bCup: ktPose({ adv: 1, hov: 59, lean: -20, roll: 28, flap: 0.2, fin: 0.95, cup: 1.2, charge: 1, tailA: 0.8, tailC: 0.7, yaw: 52 }),
  bSnap: ktPose({ adv: 1, hov: 60, lean: -8, roll: 18, flap: 0, fin: 0.1, cup: 0.4, charge: 1, tailA: 0.3, tailC: 0.3, yaw: 44, whip: 1 }),
  bDrop: ktPose({ adv: 1, hov: 57, lean: 10, roll: 8, flap: 0, fin: -1, cup: -0.3, charge: 0.25, tailA: -0.4, tailC: -0.2, yaw: 34, whip: 1 }),
  bDropF: ktPose({ adv: 1, hov: 54, lean: 4, roll: 10, flap: 0.3, fin: -0.5, charge: 0.5, tailA: -0.2, yaw: 30 }),
  bArch2: ktPose({ adv: 1, hov: 56, lean: -10, roll: 20, flap: 0.3, fin: 0.6, cup: 0.8, charge: 0.8, tailA: 0.4, yaw: 40 }),
  bCup2: ktPose({ adv: 1, hov: 58, lean: -16, roll: 24, flap: 0.1, fin: 0.9, cup: 1.1, charge: 1, tailA: 0.6, tailC: 0.4, yaw: 46 }),
  bDrop2: ktPose({ adv: 1, hov: 56, lean: 8, roll: 8, flap: 0, fin: -0.9, cup: -0.2, charge: 0.2, tailA: -0.3, yaw: 32, whip: 1 }),
  bDrop2F: ktPose({ adv: 1, hov: 52, lean: 0, flap: 0.4, fin: -0.3, charge: 0.1, yaw: 24 }),
  bFall: ktPose({ adv: 0.6, hov: 32, lean: -14, flap: 1, yaw: 12 }),
  // ---- Gale: reared up, belly to the party, the fins thrown up and back; beaten down; and again
  // (no beat is thrown from a held pose: a half beat first heaves it higher, the fins come up again further, and the
  // real beat is thrown off the top of that. A beat goes through gaBeatA: the body pitches forward first, the fins after)
  gaRise: ktPose({ hov: 32, lean: -6, flap: 0.8, yaw: 16 }),
  gaRear: ktPose({ hov: 35, lean: -28, fin: 1.22, flap: 0.2, tailA: -0.5, yaw: 10 }),
  gaDip: ktPose({ hov: 40, lean: -20, fin: -0.25, cup: 0.3, flap: 0, tailA: -0.2, bx: 1, yaw: 8 }),
  gaHigh: ktPose({ hov: 41, lean: -38, fin: 1.62, cup: -0.3, flap: 0, tailA: -0.7, bx: -3, yaw: 8 }),
  gaTop: ktPose({ hov: 43, lean: -42, fin: 1.96, cup: -0.5, flap: 0, tailA: -0.8, bx: -5, yaw: 6 }),
  gaBeatA: ktPose({ hov: 41, lean: -24, fin: 0.5, cup: 0.2, flap: 0, tailA: -0.5, bx: -1, yaw: 6, whip: 1 }),
  gaBeat: ktPose({ hov: 35, lean: -10, fin: -1.54, cup: 0.6, flap: 0, tailA: -0.2, bx: 3, yaw: 8, whip: 1 }),
  gaBeatF: ktPose({ hov: 33, lean: -16, fin: -0.98, cup: 0.4, flap: 0, tailA: -0.3, bx: 2, yaw: 10 }),
  gaUp: ktPose({ hov: 40, lean: -36, fin: 1.76, cup: -0.4, flap: 0, tailA: -0.7, bx: -3, yaw: 8 }),
  gaBeat2: ktPose({ hov: 34, lean: -8, fin: -1.4, cup: 0.6, flap: 0, tailA: -0.2, bx: 3, yaw: 8, whip: 1 }),
  gaBeat2F: ktPose({ hov: 33, lean: -16, fin: -0.84, cup: 0.3, flap: 0, tailA: -0.35, bx: 2, yaw: 10 }),
  gaRear2: ktPose({ hov: 41, lean: -36, fin: 1.35, flap: 0, tailA: -0.6, bx: -3, yaw: 10 }),
  gaHigh2: ktPose({ hov: 47, lean: -46, fin: 2.09, cup: -0.5, flap: 0, tailA: -0.85, bx: -6, yaw: 6 }),
  gaBeatB: ktPose({ hov: 44, lean: -26, fin: 0.5, cup: 0.2, flap: 0, tailA: -0.5, bx: -1, yaw: 6, whip: 1 }),
  gaBeat3: ktPose({ hov: 35, lean: -6, fin: -1.75, cup: 0.7, flap: 0, tailA: -0.1, bx: 4, yaw: 8, whip: 1 }),
  gaBeat3F: ktPose({ hov: 33, lean: -14, fin: -0.98, cup: 0.4, flap: 0, tailA: -0.3, bx: 3, yaw: 10 }),
  gaSettle: ktPose({ hov: 28, lean: -6, flap: 0.8, yaw: 16 }),
  // beaten: down on the floor, the fins slumped flat on the ground, the tail laid out
  down: ktPose({ hov: 3, lean: 3, roll: 8, fin: -0.1, cup: -0.5, flap: 0, tailA: -0.1, tailC: 0.3, yaw: 26 }),
};

// What follows the body, from how fast the pose changes (p.beat is the clock): the tail swings after the body on a
// spring (pulled by pitching, rising and being carried along), the tips of the fins bend back against a beat, and
// the ripple's own clock runs faster when it rows hard (flap).
function ktFollow(p, mem) {
  const none = { tail: 0, lat: 0, fin: 0, ph: (p.beat || 0) * KT_RATE };
  if (!mem) return none;
  let f = mem.ktf;
  const dt = f ? p.beat - f.t : -1;
  if (!f || dt < 0 || dt > 0.25) { f = mem.ktf = { t: p.beat, lean: p.lean, hov: p.hov, bx: p.bx, roll: p.roll, fin: p.fin, yaw: p.yaw || 0, ta: 0, tv: 0, la: 0, lv: 0, fl: 0, fv: 0, ph: none.ph }; return Object.assign(none, { ph: f.ph }); }
  if (dt > 0) {
    const vl = (p.lean - f.lean) / dt, vh = (p.hov - f.hov) / dt, vx = (p.bx - f.bx) / dt, vr = (p.roll - f.roll) / dt, vf = (p.fin - f.fin) / dt, vy = ((p.yaw || 0) - f.yaw) / dt;
    const gT = clamp(-vl * 0.006 - vh * 0.012 + vx * 0.01 + (p.drag || 0) * 0.025, -0.9, 0.9), gL = clamp(-vr * 0.004 + vy * 0.0009, -0.9, 0.9), gF = clamp(-vf * 0.035, -0.9, 0.9);
    const n = Math.ceil(dt * 60), h = dt / n;
    for (let i = 0; i < n; i++) {
      f.tv += ((gT - f.ta) * 60 - f.tv * 7) * h; f.ta += f.tv * h;
      f.lv += ((gL - f.la) * 50 - f.lv * 7) * h; f.la += f.lv * h;
      f.fv += ((gF - f.fl) * 220 - f.fv * 16) * h; f.fl += f.fv * h;
    }
    f.ph += dt * KT_RATE * (0.55 + 0.6 * clamp(p.flap, 0, 2));
    f.t = p.beat; f.lean = p.lean; f.hov = p.hov; f.bx = p.bx; f.roll = p.roll; f.fin = p.fin; f.yaw = p.yaw || 0;
  }
  return { tail: f.ta, lat: f.la, fin: f.fl, ph: f.ph };
}

// Where its parts are for a pose, in the world (build units: X forward, W toward the viewer, H up, from the place it
// hangs over). mem: the sprite's memory (for the follow-through); without it, none.
function ktRig(p, mem) {
  const f = ktFollow(p, mem), ph = f.ph, amt = clamp(p.flap, 0, 2), A = 6.5 * amt;
  const wv = a => Math.sin(a + 0.45 * Math.sin(a));          // a quick downstroke, a slower recovery
  const bob = -1.9 * amt * Math.cos(TAU * ph - 0.5), pw = 2.6 * amt * Math.sin(TAU * ph - 0.3);
  const L = ((p.lean || 0) + (p.tilt || 0) * 2 + pw) * D2R, R = (p.roll || 0) * D2R, cL = Math.cos(L), sL = Math.sin(L), cR = Math.cos(R), sR = Math.sin(R);
  const X0 = p.bx || 0, H0 = p.hov + bob;
  // a point of the body's frame (x forward, w toward the viewer, h up) into the world
  const B = (x, w, h) => {
    const w1 = w * cR + h * sR, h1 = -w * sR + h * cR;
    return { X: X0 + x * cL + h1 * sL, W: w1, H: H0 + h1 * cL - x * sL };
  };
  // a point of a fin: side +1 the near one, -1 the far; s along the span, c along the chord
  const fin = p.fin || 0, cup = p.cup || 0;
  const surf = (side, s, c) => {
    const x = lerp(ktLE(s), ktTE(s), c), a = TAU * ph - (15 - x) * 0.13 - s * 0.5;
    let h = A * Math.pow(s, 1.4) * wv(a) + fin * 14 * Math.pow(s, 1.2) + cup * 9 * s * s * s + f.fin * 11 * s * s;
    h += c * c * s * A * 0.3 * wv(a - 1.3);          // the trailing edge flutters after the rest
    const r = s * KT_W, w = r * r / Math.sqrt(r * r + h * h + 1e-6);          // raised, a fin swings up: it does not grow
    return B(x, side * w, h);
  };
  // the tail: twelve links from the back of the disc, following the body's pitch, thrown up and over by tailA
  const tail = [B(-12.5, 0, 0)], lat = (p.tailW || 0) + f.lat;
  for (let i = 0; i < 12; i++) {
    const k = i / 11;
    const a = L * (1 - 0.05 * i) - 0.1 - 0.025 * i + (p.tailA || 0) * (0.26 + 1.4 * Math.pow(k, 1.2)) + (p.tailC || 0) * Math.max(0, i - 6) * 0.2
      + Math.sin(TAU * ph * 0.5 - i * 0.55) * (0.03 + 0.012 * i) * (0.4 + 0.6 * amt) + f.tail * k * (1 - clamp(p.whip || 0, 0, 1));
    const ps = lat * (0.2 + 0.8 * k) + Math.sin(TAU * ph * 0.5 + 1 - i * 0.5) * 0.05 * k + R * 0.3 * k;
    const q = tail[i], L0 = 3.9;
    const n = { X: q.X - Math.cos(a) * Math.cos(ps) * L0, W: q.W + Math.sin(ps) * L0, H: q.H + Math.sin(a) * Math.cos(ps) * L0 };
    if (n.H < 0.6) n.H = 0.6;          // (it lies on the floor, not through it)
    tail.push(n);
  }
  return { B, surf, tail, ph, f };
}

// world (build units) to the sculptor's space (art pixels, facing left, turned by the yaw given to scStart)
const ktM = q => { const r = scTurn(-q.X * KT_S, q.W * KT_S, SCY.c, SCY.s); return { x: r.x, y: r.y, u: Math.max(0.5, q.H * KT_S) }; };
// and to the stage, for effects: v the fighter on the stage (x, y its place), yaw its turn in degrees
function ktStage(x, y, q, yaw) {
  const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R), r = scTurn(-q.X * KT_S, q.W * KT_S, c, s);
  return { x: x + r.x, y: y + r.y * KT.tilt - Math.max(0.5, q.H * KT_S) };
}

ART.kite = {
  rest: 'idle', facing: 'left', poses: KT_POSES,
  floats: true, noSwing: true, stepSfx: 'ktFlap', mass: 0.75, tagUp: 40,
  hitY: 32, hitX: 6, front: 14, wide: 62, face: { x: -14, y: -34 },
  shoulder: p => ({ x: -8, y: -Math.round(p.hov * KT_S) }),
  // struck: thrown nose up and over on its side, the fins flung up, the tail lashing, a crackle down every edge;
  // from above, driven nose down
  hurt: h => (h.down ? { lean: 34, fin: 0.9, cup: 0.3, flap: 0, tailA: 1, charge: 0.8 }
    : { lean: -32, roll: -18, fin: 1, cup: 0.5, flap: 0, tailA: 0.9, tailC: 0.5, charge: 0.8 }),
  // Standing by: it rides the air on a slow ripple, drifting and banking, the tail swaying under it. Now and then
  // a crackle runs along its fins. Its quirk: every so often it rolls over once on the wind, lazily, the pale belly
  // coming up and over, the edges crackling as it comes round. Aimed at, it lifts its tail and its edges light up.
  idle(p, t, id, c) {
    const q = Math.floor(t * 24) / 24 + id * 2.3;
    p.hov += Math.sin(q * 0.9) * 2.2 + Math.sin(q * 2.3) * 0.7;
    p.yaw += Math.sin(q * 0.4) * 9;
    p.roll += Math.sin(q * 0.7) * 6;
    p.lean += Math.sin(q * 1.1 + 1) * 3;
    p.tailW = Math.sin(q * 0.8) * 0.35; p.tailA += Math.sin(q * 0.6) * 0.12;
    const r = (q + 3) % 8.3;
    if (r < 1.8) { const k = smooth(r / 1.8), b = Math.sin(Math.PI * k); p.roll += 360 * k; p.charge = Math.max(p.charge, 0.55 * b); p.hov += 4 * b; p.tailA += 0.4 * b; p.fin += 0.25 * b; }
    const cr = q / 0.7;
    if (hash2(Math.floor(cr), id, 61) < 0.22) p.charge = Math.max(p.charge, 0.5 * (1 - (cr % 1)));
    if (c.aimed) { p.charge = Math.max(p.charge, 0.55); p.tailA += 0.5; p.fin += 0.2; }
  },

  draw(p, st, o = {}) {
    const S = KT_S, R = ktRig(p, st), { B, surf, tail } = R;
    const K = scStart(st, KT, [-150, -200, 150, 18], Math.floor((p.beat || 0) * 15), p.yaw || 0), M = GC.M;
    const P = q => ktM(q), dir = (a, b) => M.norm(M.sub(b, a));
    const NS = 8, NC = 5, s0 = 0.08, chg = clamp(p.charge || 0, 0, 1);
    const sAt = j => s0 + (1 - s0) * Math.pow(j / NS, 0.9);
    // does the top of a fin face the viewer here (a, b: one step along the span and the chord from q)?
    const topN = (side, q, a, b) => { const n = M.cross(M.sub(a, q), M.sub(b, q)); return side > 0 ? { x: -n.x, y: -n.y, u: -n.u } : n; };
    const edges = [];
    // ---- a fin: the surface panel by panel, the top in the back's colours, the belly's where it faces you; the
    // trailing edge torn here and there
    const finDraw = side => {
      const G = [];
      for (let j = 0; j <= NS; j++) {
        G.push([]);
        for (let k = 0; k <= NC; k++) {
          const torn = k === NC && j > 2 && hash2(j, side + 3, 17) < 0.4 ? 0.82 : 1;
          G[j].push(P(surf(side, sAt(j), (k / NC) * torn)));
        }
      }
      for (let j = 0; j < NS; j++) for (let k = 0; k < NC; k++) {
        const a = G[j][k], b = G[j + 1][k], c = G[j + 1][k + 1], d = G[j][k + 1];
        const up = M.face(topN(side, a, b, d)) > 0;
        const lit = up ? 0.04 - k * 0.025 + (j > NS - 3 ? 0.02 : 0) : 0.02 - k * 0.01;
        M.poly([a, b, c, d], up ? 'back' : 'belly', { b: lit });
      }
      edges.push({ side, le: G.map(r => r[0]), te: G.map(r => r[NC]) });
      return G;
    };
    // far fin, the tail, the body, the near fin (the depth buffer sorts what overlaps)
    const GF = finDraw(-1);
    // ---- the tail: a whip from the back of the disc, thick at the root, the barb two thirds of the way down
    const TP = tail.map(P);
    for (let i = 0; i < TP.length - 1; i++) M.mass(TP[i], TP[i + 1], Math.max(0.45, (2.5 - i * 0.2)) * S, Math.max(0.4, (2.5 - (i + 1) * 0.2)) * S, i < 2 ? 'back' : 'back', 0.9);
    const bd = dir(TP[7], TP[9]), bu = M.norm(M.cross(bd, { x: 0, y: 1, u: 0 })), up = bu.u < 0 ? { x: -bu.x, y: -bu.y, u: -bu.u } : bu;
    const barbTip = M.horn(M.add(TP[7], up, 0.8), M.norm(M.add(bd, up, 0.35)), bd, 7 * S, 1.2 * S, 'barb', 3, 1.4);
    for (let i = 0; i < 3; i++) M.horn(M.add(M.mix(TP[7], barbTip, 0.25 + i * 0.22), up, 0.5), M.norm(M.add(up, bd, -0.4)), bd, (1.6 - i * 0.3) * S, 0.5 * S, 'barb', 2, 1.3);
    // ---- the body: a low dome down the middle of the disc, the head at its front, the pale belly under it
    M.mass(P(B(11, 0, 1.2)), P(B(-10, 0, 1.6)), 4.2 * S, 5 * S, 'back');
    M.mass(P(B(13.5, 0, 0.5)), P(B(9, 0, 1.2)), 3 * S, 3.8 * S, 'back');
    M.mass(P(B(10, 0, -1.1)), P(B(-9, 0, -1.3)), 3.8 * S, 4.4 * S, 'belly');
    // ---- the near fin
    const GN = finDraw(1);
    // a row of small thorns down the spine, and on along the top of the tail's root
    const upB = (x, h) => dir(P(B(x, 0, h)), P(B(x, 0, h + 1))), back = (x, h) => dir(P(B(x, 0, h)), P(B(x - 1, 0, h)));
    for (let i = 0; i < 6; i++) { const x = 5 - i * 3.1, h = 5.6 - Math.abs(x + 2) * 0.12; M.horn(P(B(x, 0, h)), M.norm(M.add(upB(x, h), back(x, h), 0.5)), back(x, h), (2.6 - i * 0.18) * S, 0.65 * S, 'barb', 2, 1.3); }
    for (let i = 1; i < 5; i++) M.horn(M.add(TP[i], up, 1.6), M.norm(M.add(up, dir(TP[i], TP[i + 1]), 0.7)), dir(TP[i], TP[i + 1]), (1.9 - i * 0.2) * S, 0.5 * S, 'barb', 2, 1.3);
    M.flush();

    // ---- after the flush
    // the coat: short streaks laid back by the wind over the top of each fin, paler toward the leading edge
    for (const [side, G] of [[-1, GF], [1, GN]]) {
      for (let i = 0; i < 70; i++) {
        const s = 0.14 + 0.84 * hash2(i, side + 5, 31), c = 0.06 + 0.8 * hash2(i, side + 5, 32);
        const q = P(surf(side, s, c)), qs = P(surf(side, Math.min(1, s + 0.06), c)), qc = P(surf(side, s, c + 0.1));
        if (M.face(topN(side, q, qs, qc)) <= 0.05) continue;
        const tone = 0.22 + (1 - c) * 0.45 + (hash2(i, side, 33) - 0.5) * 0.25;
        M.hair(q, dir(q, qc), (1.8 + hash2(i, side, 34) * 2.6) * S, KT.streak, tone, 1, 0, 2);
      }
      // the belly, where a roll shows it: mottled, ribbed along the fin's rays and dusky toward the trailing edge (not
      // one flat grey)
      for (let i = 0; i < 60; i++) {
        const s = 0.12 + 0.86 * hash2(i, side + 9, 41), c = 0.04 + 0.9 * hash2(i, side + 9, 42);
        const q = P(surf(side, s, c)), qs = P(surf(side, Math.min(1, s + 0.06), c)), qc = P(surf(side, s, c + 0.1));
        if (M.face(topN(side, q, qs, qc)) >= -0.05) continue;
        const tone = 0.62 - c * 0.5 + (hash2(i, side, 43) - 0.5) * 0.3;
        M.hair(q, dir(q, qc), (1.6 + hash2(i, side, 44) * 2.4) * S, KT.bellyS, tone, 1, 0, 2);
      }
      // the torn trailing edge frays into a few thin streamers, blown back
      for (let j = 3; j <= NS; j += 1) {
        if (hash2(j, side, 35) < 0.7) continue;
        const s = sAt(j), q = P(surf(side, s, 1)), q2 = P(surf(side, s, 1.12));
        M.hair(q, dir(q, q2), (2.5 + hash2(j, side, 36) * 3) * S, KT.streak, 0.35, 1, 0.03, 2);
      }
    }
    // the dome: streaks down the back, the light along the spine
    for (let i = 0; i < 26; i++) {
      const x = 12 - hash2(i, 2, 37) * 22, w = (hash2(i, 3, 37) - 0.5) * 7, h = 4.8 - Math.abs(w) * 0.5;
      const q = P(B(x, w, h)); M.hair(q, dir(q, P(B(x - 2, w * 1.1, h - 0.2))), (1.6 + hash2(i, 4, 37) * 2) * S, KT.streak, 0.45 + hash2(i, 5, 37) * 0.35, 1, 0, 2);
    }
    // two small pale eyes on top, near the front; the spiracles behind them; the mouth under the snout
    for (const w of [-2.8, 2.8]) {
      const e = P(B(8.6, w, 4.4)), out = M.norm(M.add(upB(8.6, 4.4), { x: 0, y: w > 0 ? 0.4 : -0.4, u: 0 }, 1));
      M.eye(e, out, 1, 2.1, p.charge > 0.5 || o.angry ? 0.7 : 0.45);
      M.dot(P(B(5.4, w * 1.2, 4.3)), K.R.back[0]);
    }
    M.line(P(B(13.8, -2, -1.4)), P(B(13.8, 2, -1.4)), K.R.back[0], 1.6, true);
    // ---- the lightning along the fins: short arcs that come and go along the edges, a few at rest, everywhere at
    // full charge; above half, arcs leap from tip to tip over its back and off the tips into the air
    const tick = GC.MO.tick, A = KT.arc;
    const bolt = (a, b, seed, hot, eps) => {
      const L = Math.hypot(b.x - a.x, b.y * KT.tilt - b.u - (a.y * KT.tilt - a.u)), n = Math.max(2, Math.round(L / 3));
      let pv = a;
      for (let i = 1; i <= n; i++) {
        const k = i / n, j = i < n ? (hash2(seed, i, tick) - 0.5) * 3.2 : 0;
        const q = { x: lerp(a.x, b.x, k) + j * 0.4, y: lerp(a.y, b.y, k), u: lerp(a.u, b.u, k) + j };
        M.line(pv, q, hot ? A[4] : A[3], eps); M.line({ ...pv, u: pv.u - 1 }, { ...q, u: q.u - 1 }, A[1], eps);
        pv = q;
      }
    };
    edges.forEach((E, ei) => {
      // the edge itself always holds a little of the storm: a broken line of blue light along the leading edge
      for (let j = 2; j < E.le.length - 1; j++) {
        if (hash2(j, ei, 47) < 0.25) continue;
        M.line(E.le[j], E.le[j + 1], j > 4 && hash2(j, ei + (tick >> 2), 48) < 0.5 ? A[2] : A[1], 1.6);
      }
      for (const [row, from, wgt] of [[E.le, 3, 1], [E.te, 5, 0.4 + 0.3 * chg]]) for (let j = from; j < row.length - 1; j++) {
        if (hash2(j + ei * 31, tick, 41 + from) > (0.12 + 0.8 * chg) * wgt) continue;
        bolt(row[j], row[j + 1], j * 7 + ei * 3 + from, chg > 0.7, 1.6);
        if (chg > 0.3) M.glow(M.mix(row[j], row[j + 1], 0.5), 3, 0.12 + 0.25 * chg, KT.light.glow);
      }
      const tip = E.le[E.le.length - 1];
      if (chg > 0.25 && hash2(ei, tick, 43) < chg) {
        const out = { x: tip.x + (hash2(ei, tick, 44) - 0.3) * 8, y: tip.y + E.side * 3, u: tip.u + (hash2(ei, tick, 45) - 0.4) * 9 };
        bolt(tip, out, 90 + ei, false, 99);
      }
      if (chg > 0.2) M.glow(tip, 4 + 4 * chg, 0.1 + 0.3 * chg, KT.light.glow);
    });
    if (chg > 0.6 && hash2(7, tick, 46) < chg) {
      const a = edges[0].le[edges[0].le.length - 1], b = edges[1].le[edges[1].le.length - 1], m = P(B(0, 0, 9 + 6 * chg));
      bolt(a, m, 101, true, 99); bolt(m, b, 102, true, 99);
    }
    if (chg > 0.4) { M.dot(barbTip, A[3], 99); M.glow(barbTip, 3, 0.2 * chg, KT.light.glow); }

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    sprKeep(st, true, tint, '#bfdcff');
  },
};

// ---------------------------------------------------------------- where it is, for effects
// The pose a move has at a moment of the display, and where a point of its body is on the stage then.
function ktPoseAt(V, a, t) { return poseAt(actionKeys(a), KT_POSES, 'idle', V.dispTime ? V.dispTime(a, t) : t); }
function ktPlace(V, a, p) { const st = V.strikeAt(a); return { x: lerp(a.actor.x, st.x, p.adv || 0), y: lerp(a.actor.y, st.y, p.adv || 0) }; }
function ktPointAt(V, a, t, pick) {
  const p = Object.assign({}, ktPoseAt(V, a, t), { beat: t }), R = ktRig(p), at = ktPlace(V, a, p);
  return ktStage(at.x, at.y, pick(R, p), p.yaw || 0);
}

// ---------------------------------------------------------------- its effects
// Its colours: storm blues to white for the lightning, ash greys for the wind's dust.
const KT_FX = { bolt: ['#0c1a44', '#2a5ec8', '#6ab8ff', '#cfeeff', '#ffffff'], wind: ['#e6eef6', '#b4c4d6', '#7f93ab', '#4e5f78'], ash: ['#3a3634', '#5e5854', '#8a827a', '#b8b0a4'] };

Object.assign(FX_KINDS, {
  // A branching bolt from (x0, y0) down to (x1, y1): one jagged channel, its forks splitting off and splitting
  // again, thinner each time. It strikes in three flickers over a fifth of a second (each a new shape, the channel
  // white with blue edges), then its afterglow hangs a moment as a blue line and goes out in steps.
  // e.k: its size (1 the first strike, about 0.6 the second)
  ktBolt(q, e, u, dt) {
    const T = KT_FX.bolt, k = e.k || 1, fl = dt < 0.05 ? 0 : dt < 0.09 ? -1 : dt < 0.14 ? 1 : dt < 0.18 ? -1 : dt < 0.24 ? 2 : 3;
    if (fl < 0) return;
    const glow = fl === 3, seed = e.seed + (glow ? 2 : fl) * 17;
    if (glow && (dt - 0.24) / (e.life - 0.24) > 0.5 && bayer(Math.floor(dt * 30), 3) < ((dt - 0.24) / (e.life - 0.24) - 0.5) * 2) return;
    const W = glow ? 0 : Math.round(1 + 1.5 * k * (fl === 0 ? 1 : 0.7));
    const seg = (x0, y0, x1, y1, w, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        const x = Math.round(lerp(x0, x1, i / n)), y = Math.round(lerp(y0, y1, i / n));
        if (w > 0) { q.fillStyle = T[1]; q.fillRect(x - w - 1, y, 2 * w + 3, 1); q.fillStyle = T[3]; q.fillRect(x - w, y, 2 * w + 1, 1); }
        fxPx(q, x, y, c);
      }
    };
    const branch = (x, y, ang, len, w, depth, s) => {
      let px = x, py = y, d = 0;
      for (let i = 0; d < len; i++) {
        ang += (hash2(s, i, 3) - 0.5) * 0.9;
        const st = 4 + hash2(s, i, 5) * 5, nx = px + Math.cos(ang) * st, ny = py + Math.sin(ang) * st;
        seg(px, py, nx, ny, depth ? 0 : w, glow ? T[2] : depth ? T[3] : T[4]);
        if (depth < 2 && hash2(s, i, 7) < (depth ? 0.25 : 0.4) && len - d > 12) branch(nx, ny, ang + (hash2(s, i, 8) < 0.5 ? -1 : 1) * (0.5 + hash2(s, i, 9) * 0.6), (len - d) * (0.35 + hash2(s, i, 10) * 0.25) * k, 0, depth + 1, s * 7 + i);
        px = nx; py = ny; d += st;
      }
      return { x: px, y: py };
    };
    // the main channel, aimed: each step leans back toward where it must end
    let px = e.x0, py = e.y0;
    const n = Math.max(6, Math.round(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 7));
    for (let i = 1; i <= n; i++) {
      // (every step kinks one way or the other, at least a third of the way out: never a straight run)
      const r = hash2(seed, i, 11) - 0.5, kink = (i % 2 ? 1 : -1) * (r < 0 ? 0.6 : 1) * (0.35 + 1.3 * Math.abs(r));
      const kk = i / n, j = i < n ? kink * 8 * (0.35 + 0.65 * Math.sin(Math.PI * kk)) : 0;
      const nx = lerp(e.x0, e.x1, kk) + j, ny = lerp(e.y0, e.y1, kk);
      seg(px, py, nx, ny, W, glow ? T[2] : T[4]);
      if (!glow && i < n - 1 && hash2(seed, i, 12) < 0.45 * k + 0.1) branch(nx, ny, Math.atan2(ny - py, nx - px) + (hash2(seed, i, 13) < 0.5 ? -1 : 1) * (0.5 + hash2(seed, i, 14) * 0.5), (12 + hash2(seed, i, 15) * 22) * k, 0, 1, seed * 3 + i);
      px = nx; py = ny;
    }
    // where it meets the floor: a hot splash of light
    if (!glow) for (let i = -3; i <= 3; i++) fxPx(q, Math.round(e.x1 + i), Math.round(e.y1), Math.abs(i) < 2 ? T[4] : T[2]);
  },
  // The scorch the bolt leaves on the floor: seams forking out from where it struck, white, then blue, cooling to
  // dark in steps (the floor crack of skillfx.js, in storm colours)
  ktScorch(q, e, u, dt) {
    const C = ['#05070e', '#0e1a3a', '#1e3c8a', '#3f86e8', '#9ad8ff', '#ffffff'];
    for (let i = 0; i < e.n; i++) skBranch(q, Object.assign({}, e, { cols: C }), e.x, e.y, i / e.n * TAU + hash2(i, e.seed, 1) * 0.6, (12 + 16 * hash2(i, e.seed, 2)) * (e.k || 1), i, dt, u, 0);
  },
  // Static drawn up to it as it charges: specks of ash lifting off the floor under it and rising faster and
  // faster, each sparking blue as it nears its belly. e.follow: the fighter; e.top: how high its belly is (art px)
  ktMotes(q, e, u, dt) {
    const v = e.follow, x0 = v ? v.x : e.x, y0 = v ? v.y : e.y, top = e.top || 80;
    for (let i = 0; i < e.n; i++) {
      const late = hash2(i, e.seed, 1) * e.life * 0.7, a = dt - late, L = 0.5 + hash2(i, e.seed, 2) * 0.4;
      if (a < 0 || a > L) continue;
      const k = easeIn(a / L), x = Math.round(x0 + (hash2(i, e.seed, 3) - 0.5) * 70 * (1 - k * 0.8)), y = Math.round(y0 - 2 - k * (top - 6) + (hash2(i, e.seed, 4) - 0.5) * 6);
      fxPx(q, x, y, k > 0.75 ? KT_FX.bolt[3] : k > 0.45 ? KT_FX.bolt[2] : KT_FX.ash[2 + (i % 2)]);
      if (k > 0.6) fxPx(q, x, y + 1, KT_FX.bolt[1]);
    }
  },
  // Static sparks shed when it is struck, or off the barb as it cracks: short blue-white streaks thrown out and
  // falling, cooling as they go
  ktSpark(q, e, u, dt) {
    const T = KT_FX.bolt;
    for (let i = 0; i < e.n; i++) {
      const late = hash2(i, e.seed, 1) * 0.05, a = dt - late;
      if (a < 0 || a > e.life * (0.5 + 0.5 * hash2(i, e.seed, 2))) continue;
      const ang = (e.ang || 0) + (hash2(i, e.seed, 3) - 0.5) * (e.spread || 5), sp = (60 + hash2(i, e.seed, 4) * 110) * (e.speed || 1);
      const go = (1 - Math.exp(-6 * a)) / 6, x = e.x + Math.cos(ang) * sp * go, y = e.y + Math.sin(ang) * sp * go + 60 * a * a;
      const tx = Math.cos(ang) * 2, ty = Math.sin(ang) * 2 + a * 2, c = a < 0.08 ? T[4] : a < 0.18 ? T[3] : T[2];
      skLine(q, Math.round(x - tx), Math.round(y - ty), Math.round(x), Math.round(y), c);
    }
  },
  // A gust: one body of moving air rolled from it to the one it is thrown at. A tall crescent of wind, bowed forward:
  // a bright front, a thin veil of pale air behind it (dithered, so the ground shows through), wind lines running
  // back through the veil and breaking up at its tail; ash and burnt grass tumbling in it. It swells as it goes,
  // reaches (x1, y1) as e.fly ends, then breaks over them and thins out.
  ktGust(q, e, u, dt) {
    const T = KT_FX.wind, fly = e.fly, k = clamp(dt / fly, 0, 1.6), over = Math.max(0, dt - fly);
    const x = lerp(e.x0, e.x1, Math.min(1, k)) + (k > 1 ? (e.x1 - e.x0) * (k - 1) * 0.25 : 0), y = lerp(e.y0, e.y1, Math.min(1, k));
    const dirx = Math.sign(e.x1 - e.x0) || -1, big = e.big ? 1.25 : 1, H = (30 + 40 * Math.min(1, k)) * big, D = (20 + 26 * Math.min(1, k)) * big;
    const fade = over > 0 ? 1 - over / (e.life - fly) : 1;
    if (fade <= 0) return;
    const rows = Math.round(H);
    for (let r = 0; r <= rows; r++) {
      const v = r / rows - 0.5, yy = Math.round(y + v * H), bow = (1 - 4 * v * v) * 12 * big, depth = D * (1 - Math.abs(v) * 1.2);
      if (depth <= 1) continue;
      for (let i = 0; i < depth; i++) {
        const kk = i / depth, xx = Math.round(x + dirx * (bow - i));
        if (fade < 1 && hash2(xx, yy, e.seed + 9) > fade) continue;
        if (i < 2) { if (hash2(r, i, e.seed + Math.floor(dt * 30)) < 0.85) fxPx(q, xx, yy, T[i ? 1 : 0]); continue; }          // the front
        const line = (r + Math.floor(i * 0.12 + dt * 9)) % 4 === 0;          // wind lines running back through it
        if (line) { if (hash2(i >> 1, r, e.seed + Math.floor(dt * 24)) > kk * 1.3) fxPx(q, xx, yy, T[kk < 0.35 ? 1 : 2]); }
        else if (bayer(xx, yy) < 0.28 * (1 - kk) * (1 - Math.abs(v))) fxPx(q, xx, yy, T[kk < 0.4 ? 1 : 2]);          // the veil
      }
    }
    // carried in it: flecks of ash and blades of burnt grass, tumbling
    for (let i = 0; i < 18; i++) {
      const v = hash2(i, e.seed, 1) - 0.5, lag = hash2(i, e.seed, 2) * D, xx = Math.round(x - dirx * lag + dirx * 4), yy = Math.round(y + v * H + Math.sin(dt * 18 + i) * 2);
      if (fade < 1 && hash2(i, e.seed, 3) > fade) continue;
      const spin = Math.floor(dt * 16 + i) % 3;
      fxPx(q, xx, yy, KT_FX.ash[i % 3 === 0 ? 3 : 1 + (i % 2)]);
      if (i % 3 === 1) fxPx(q, xx + (spin === 0 ? dirx : 0), yy + (spin === 1 ? 1 : spin === 2 ? -1 : 0), '#4a3a22');
    }
  },
});

// ---------------------------------------------------------------- its sounds (the same form as js/sfx.js)
Object.assign(SOUNDS, {
  // a slow beat of the fins: a soft deep push of air
  ktFlap(S, t) {
    S.swish(t, { dur: 0.24, f0: 160, fp: 600, f1: 180, q: 0.7, gain: 0.15, peak: 0.4, pan: 0.2, air: 0.2 });
    S.thump(t + 0.06, { f0: 80, f1: 48, dur: 0.14, gain: 0.08 });
  },
  // the glide: air tearing past, rising then falling
  ktWhoosh(S, t) { S.swish(t, { dur: 0.6, f0: 420, fp: 2600, f1: 500, q: 1.1, gain: 0.14, peak: 0.45, pan: 0.7 }); },
  // the tail drawn back: a thin whistle through the air
  ktSnap(S, t) { S.swish(t, { dur: 0.14, f0: 1800, fp: 4400, f1: 4000, q: 3, gain: 0.08, peak: 0.85, pan: 0.3 }); },
  // the tail coiled high while static climbs it: ticks and a hum rising
  ktCoil(S, t) {
    S.tone(t, 0.5, { type: 'sawtooth', f0: 70, f1: 140, gain: 0.04, attack: 0.15 });
    for (let i = 0; i < 6; i++) S.burst(t + 0.06 + i * 0.07, { dur: 0.015, f: 5200, type: 'highpass', gain: 0.07, air: 0.1 });
    S.scrape(t, { dur: 0.5, f0: 3000, f1: 5000, q: 2, gain: 0.03, flutter: 110, peak: 0.85 });
    S.swish(t + 0.42, { dur: 0.14, f0: 1800, fp: 4400, f1: 4000, q: 3, gain: 0.06, peak: 0.8, pan: 0.3 });
  },
  // the whip's crack, with a spark in it
  ktCrack(S, t) {
    S.burst(t, { dur: 0.03, f: 2600, type: 'highpass', gain: 0.3 });
    S.scrape(t, { dur: 0.1, f0: 5000, f1: 2500, q: 1.5, gain: 0.08, flutter: 120, peak: 0.05 });
    S.tone(t, 0.04, { type: 'square', f0: 1400, f1: 500, gain: 0.045, attack: 0.002 });
    S.thump(t, { f0: 220, f1: 90, dur: 0.06, gain: 0.12 });
  },
  // the charge building along its fins: a hum climbing under crackles that come faster and faster
  ktCharge(S, t) {
    S.tone(t, 1.25, { type: 'sawtooth', f0: 55, f1: 190, gain: 0.045, attack: 0.5 });
    S.tone(t, 1.25, { type: 'sine', f0: 110, f1: 380, gain: 0.05, attack: 0.6 });
    S.scrape(t, { dur: 1.25, f0: 2400, f1: 5200, q: 2, gain: 0.035, flutter: 100, peak: 0.9 });
    for (let i = 0; i < 14; i++) S.burst(t + 1.2 * (1 - Math.pow(1 - i / 14, 1.6)), { dur: 0.02, f: 4200, type: 'highpass', gain: 0.05 + i * 0.006, air: 0.1 });
  },
  ktCharge2(S, t) {
    S.tone(t, 0.3, { type: 'sawtooth', f0: 120, f1: 260, gain: 0.04, attack: 0.1 });
    S.scrape(t, { dur: 0.3, f0: 3000, f1: 5000, q: 2, gain: 0.03, flutter: 110, peak: 0.8 });
    for (let i = 0; i < 4; i++) S.burst(t + i * 0.06, { dur: 0.018, f: 4600, type: 'highpass', gain: 0.07, air: 0.1 });
  },
  // the strike: a crack splitting into a rolling boom
  ktThunder(S, t) {
    S.burst(t, { dur: 0.05, f: 3000, type: 'highpass', gain: 0.36 });
    S.scrape(t, { dur: 0.24, f0: 5000, f1: 2200, q: 1.5, gain: 0.13, flutter: 110, peak: 0.05 });
    S.burst(t + 0.02, { dur: 1.1, f: 2400, f1: 150, type: 'lowpass', gain: 0.38 });
    S.thump(t + 0.03, { f0: 80, f1: 28, dur: 0.9, gain: 0.42 });
    for (let i = 0; i < 5; i++) S.burst(t + 0.12 + i * 0.13 + Math.random() * 0.03, { dur: 0.14, f: 600, f1: 150, type: 'lowpass', gain: 0.16 - i * 0.02 });
  },
  ktThunder2(S, t) {
    S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.28 });
    S.scrape(t, { dur: 0.16, f0: 4800, f1: 2400, q: 1.5, gain: 0.1, flutter: 110, peak: 0.05 });
    S.burst(t + 0.02, { dur: 0.6, f: 2000, f1: 200, type: 'lowpass', gain: 0.3 });
    S.thump(t + 0.02, { f0: 90, f1: 36, dur: 0.5, gain: 0.32 });
  },
  // rearing to beat: a deep draw of air
  ktRear(S, t) { S.swish(t, { dur: 0.55, f0: 260, fp: 900, f1: 800, q: 0.9, gain: 0.12, peak: 0.9, pan: 0.3 }); },
  // the gust itself: a whump, and the rush of it going
  ktGust(S, t) {
    S.burst(t, { dur: 0.08, f: 900, f1: 200, type: 'lowpass', gain: 0.22 });
    S.thump(t, { f0: 120, f1: 48, dur: 0.3, gain: 0.32 });
    S.swish(t, { dur: 0.5, f0: 900, fp: 1300, f1: 260, q: 0.8, gain: 0.18, peak: 0.12, pan: 0.7 });
  },
  // its voice: a thin keening through its spiracles
  ktKeen(S, t) {
    S.tone(t, 0.5, { type: 'triangle', f0: 1500, f1: 2300, gain: 0.04, attack: 0.15, air: 0.6 });
    S.tone(t + 0.05, 0.45, { type: 'sine', f0: 2250, f1: 1900, gain: 0.03, attack: 0.1, air: 0.6 });
    S.noise(t, 0.5, { filter: 'bandpass', f0: 2000, f1: 2600, q: 8, gain: 0.02, attack: 0.15 });
  },
});

// its numbers: leaning back like something blown, pale storm blue with a deep blue line
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.kite = { slant: -0.3, line: '#03081a', drop: '#16346e', fill: ['#ffffff', '#e6f6ff', '#a6dcff', '#58a8f4', '#2a58c8'] };

// ---------------------------------------------------------------- struck, and its moves' effects
Object.assign(ART.kite, {
  // struck: a spit of static sparks thrown off the fins, more for a good blow
  hitFx(v, t, dir, k, c) {
    Fx.kind('ktSpark', { x: c.x + dir * 3, y: c.y - 2, ang: dir > 0 ? -0.6 : Math.PI + 0.6, spread: 2.4, n: Math.round(4 + 7 * k), life: 0.4, t0: t });
  },
  actFx(V, a, t, due, dir) {
    const av = V.of(a.actor);
    a.blows.forEach((b, i) => {
      const d = b.def, tgt = b.tgt || a.target, tv = V.of(tgt), hy = tv.art.hitY || 22, L = b.L;
      // Wind Glide: a burst of air where it passes through him
      if (d.glide) {
        if (due(i + 'gh', L)) {
          Fx.ring({ x: tv.x + 2, y: tv.y - hy + 2, t0: L, r0: 6, r1: 30, ry: 0.5, life: 0.3, tones: KT_FX.wind.slice(0, 3) });
          Fx.dust({ x: tv.x - 6, y: tv.y, dir: 1, n: 7, t0: L + 0.02 }); Fx.dust({ x: tv.x + 6, y: tv.y, dir: -1, n: 5, t0: L + 0.04 });
          Sfx.play('gust', L - t);
        }
      }
      // Tail Lash: the barb cracks where it lands, a spit of static off it; the last crack shakes the stage
      if (d.lash && due(i + 'lc', L)) {
        const tip = ktPointAt(V, a, L, R => R.tail[8]);
        Sfx.play('ktCrack', L - t);
        Fx.star({ x: tip.x, y: tip.y, t0: L, size: d.lash === 3 ? 7 : 5 });
        Fx.kind('ktSpark', { x: tip.x, y: tip.y, ang: Math.PI * 0.5, spread: 4, n: d.lash === 3 ? 12 : 6, life: 0.36, t0: L, speed: d.lash === 3 ? 1.3 : 1 });
        V.lights.push({ x: tip.x, y: tip.y, r: d.lash === 3 ? 40 : 24, col: [120, 190, 255], a: d.lash === 3 ? 0.32 : 0.18, t0: L, life: 0.14 });
        if (d.lash === 3) V.shake = { t0: L, amp: 2.5, dir, len: 0.2 };
      }
      // Lightning Drop: static drawn up off the floor while it charges, its light growing; the bolt; the scorch,
      // the flash, the boom
      if (d.bolt) {
        const big = d.bolt === 1, top = (KT_POSES.bCup.hov) * KT_S;
        if (due(i + 'bm', L + d.wind)) {
          Fx.kind('ktMotes', { follow: av, top, n: big ? 26 : 10, life: -d.wind, t0: L + d.wind, seed: 3 + i });
          const at = ktPointAt(V, a, L - 0.1, R => R.B(0, 0, 0));
          V.lights.push({ x: at.x, y: at.y, r: big ? 46 : 30, col: [110, 170, 255], a: big ? 0.3 : 0.2, t0: L + d.wind, life: -d.wind, grow: true });
          if (big) Sfx.play('ktKeen', L + d.wind - t);
        }
        if (due(i + 'bb', L - 0.03)) {
          const from = ktPointAt(V, a, L, R => R.B(0, 0, -3));
          Fx.kind('ktBolt', { x0: from.x, y0: from.y, x1: tv.x + 1, y1: tv.y, t0: L - 0.03, life: big ? 0.55 : 0.42, k: big ? 1 : 0.6, seed: 11 + i * 5 });
          Fx.kind('ktScorch', { x: tv.x + 1, y: tv.y + 1, n: big ? 7 : 4, k: big ? 1 : 0.6, t0: L, life: 1.3, seed: 21 + i, floor: true });
          Fx.ring({ x: tv.x, y: tv.y, t0: L, r0: 4, r1: big ? 34 : 22, ry: 0.32, life: 0.32, tones: KT_FX.bolt.slice(2).reverse() });
          Fx.kind('ktSpark', { x: tv.x, y: tv.y - 4, ang: -Math.PI / 2, spread: 3, n: big ? 14 : 7, life: 0.45, t0: L, speed: 1.2 });
          Fx.dust({ x: tv.x - 8, y: tv.y, dir: -1, n: 5, t0: L + 0.02 }); Fx.dust({ x: tv.x + 8, y: tv.y, dir: 1, n: 5, t0: L + 0.02 });
          V.lights.push({ x: tv.x, y: tv.y - 30, r: big ? 90 : 64, col: [190, 225, 255], a: big ? 0.4 : 0.28, t0: L - 0.02, life: 0.22 });
          V.lights.push({ x: from.x, y: from.y, r: 50, col: [140, 200, 255], a: 0.35, t0: L - 0.02, life: 0.2 });
          V.shake = { t0: L, amp: big ? 4 : 2.5, down: true, len: 0.3 };
          Sfx.play(big ? 'ktThunder' : 'ktThunder2', L - 0.03 - t);
        }
      }
      // Gale: a gust rolled across the floor from its fins to whoever the beat is thrown at; the air under it
      // pushed out across the floor as it beats
      if (d.gust) {
        const fly = d.gust === 3 ? 0.26 : 0.22, T0 = L - fly;
        if (due(i + 'gu', T0)) {
          const from = ktPointAt(V, a, T0, R => R.B(4, 0, -6));
          Fx.kind('ktGust', { x0: from.x - 4, y0: Math.max(from.y, av.y - 70), x1: tv.x + 4, y1: tv.y - hy * 0.8, fly, life: fly + 0.3, big: d.gust === 3, t0: T0, seed: 5 + i * 3 });
          Fx.dust({ x: av.x - 12, y: av.y, dir: -1, n: 6, t0: T0 }); Fx.dust({ x: av.x + 12, y: av.y, dir: 1, n: 5, t0: T0 + 0.02 });
          Sfx.play('ktGust', T0 - t);
          V.shake = { t0: T0, amp: d.gust === 3 ? 1.5 : 1, len: 0.16 };
        }
        if (due(i + 'gd', L)) { Fx.dust({ x: tv.x + 6, y: tv.y, dir: -1, n: 7, t0: L }); Fx.dust({ x: tv.x - 2, y: tv.y - 2, dir: -1, n: 4, t0: L + 0.06 }); }
      }
    });
  },
});

// (smoothing pass, 2026-12-06) keys run on, held hovers settle (its tail and fins follow on their own springs, ktFollow)
smoothArt(ART.kite, { hold: { hov: 1.5, lean: 1.5 } });
