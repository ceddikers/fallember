'use strict';
// The training enemy: a sparring golem. Weathered stone blocks held together by iron bands, moss in
// its seams, an amber rune in its chest and one amber eye slit. Bigger and slower than the hero.
//
// It is built facing right like everything else and mirrored as it is drawn, so it faces left.
// Its three attacks have three different outlines in the wind-up:
//   slam   one fist cocked far back, leaning away       guard it
//   smash  both fists raised overhead, a blue flash     guard it cleanly to counter
//   pound  one fist straight up, crouched, a red mark under the hero, then a shock wave along the floor: dodge it
//
// Pose channels (all numbers, so poses blend):
//   adv     0 at home, 1 at the place it strikes from     lean, crouch  whole pixels
//   aN bN   the near arm: upper arm and forearm angles (degrees: 0 ahead, 90 up)   aF bF  the far arm
//   step    which foot is forward while walking (-1..1)   blue  0..1 the blue flash   tilt  set by the view when hit
//   yaw hyaw breath  only for the sculpted drawing (js/monsters-gc.js): the body turned toward the camera
//           (degrees; standing by it is, attacking it isn't), the head turned on its own, the chest swelling

//   (v0.21.0, the user: "make it use its whole body ... so they arent flashing into attacks but actually
//   using physical movement")
//   pitch   degrees: the whole upper body turned forward about the waist (back when negative), so a punch
//           is thrown with the trunk and a wind-up leans away from it
//   run     0..1: it is bounding along. Its feet, its hop and the swing of its arms then come from gait
//   gait    set by the view: the distance covered, in strides. A stride is one foot planted while the body
//           passes over it (the foot stays where it landed), then both feet off the floor until the other lands
const GOLEM_BASE = { adv: 0, lean: 0, crouch: 0, aN: -84, bN: -96, aF: -96, bF: -100, step: 0, blue: 0, tilt: 0, yaw: 0, hyaw: 0, breath: 0, pitch: 0, run: 0, gait: 0 };
const GOLEM_STRIDE = 40;          // stage pixels to a stride (the view fits a whole even number into the way over)
// Where its parts are for a pose (before it is mirrored): Bq, a point of the upper body; the feet (far,
// near); the arms as they are swung. lean0: the lean to use instead of the pose's (the sculpted one's drag).
function golemRig(p, lean0) {
  // (turned round, yaw past 90, it is going the other way: its feet stride the way it faces)
  const r = clamp(p.run || 0, 0, 1), gt = (p.yaw || 0) > 90 ? -(p.gait || 0) : p.gait || 0, c = ((gt % 2) + 2) % 2, u = c % 1, DUTY = 0.45, R = GOLEM_STRIDE * DUTY / 2, k = (u - DUTY) / (1 - DUTY);
  // one foot through its two strides: planted, pushed off and trailing; then swung through and set down
  const ft = c => {
    const u = c % 1, k = (u - DUTY) / (1 - DUTY);
    if (c < 1) return u < DUTY ? { x: R * (1 - 2 * u / DUTY), l: 0 } : { x: -R - 3 * k, l: 5 * Math.sin(k * Math.PI / 2) };
    return u < DUTY ? { x: lerp(-R - 3, -1, u / DUTY), l: 5 } : { x: lerp(-1, R, k), l: 5 * Math.cos(k * Math.PI / 2) };
  };
  const air = u > DUTY ? Math.sin(k * Math.PI) : 0, sink = u < DUTY ? Math.sin(u / DUTY * Math.PI) : 0, hop = r * air * 5;
  const fn = ft(c), ff = ft((c + 1) % 2), st = p.step, sw = r * 30 * Math.cos(c * Math.PI);
  const lean = Math.round(lean0 === undefined ? p.lean : lean0), cr = Math.round(p.crouch + r * sink * 3 - hop), a = (p.pitch || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a);
  const Bq = (x, y) => ({ x: x * ca - (y + 24) * sa + lean, y: -24 + x * sa + (y + 24) * ca + cr });
  return {
    Bq, lean, cr, hop, hipY: -22 + Math.round((p.crouch + r * sink * 3) * 0.6 - hop),
    feet: [{ hx: -7, fx: -10 - st * 3 + r * ff.x, lift: (st > 0 ? 0 : -st * 3) * (1 - r) + r * (ff.l + hop) }, { hx: 7, fx: 10 + st * 3 + r * fn.x, lift: (st < 0 ? 0 : st * 3) * (1 - r) + r * (fn.l + hop) }],
    aN: p.aN - sw, bN: p.bN - sw * 0.6, aF: p.aF + sw, bF: p.bF + sw * 0.6,
  };
}
const golemPose = o => Object.assign({}, GOLEM_BASE, o);
const GOLEM_POSES = {
  idle: golemPose({ yaw: 30 }),
  home: golemPose({ yaw: 30 }),
  // walking over: heavy steps, the body dipping on each
  // (v0.8.6, the user: "make the moves more expressive from the enemies too": every pose pushed further.
  // It rolls from foot to foot as it walks, its arms swinging wide; it winds up further back and throws
  // its whole weight after the fist; the free arm always goes the other way. Timing is unchanged.)
  // (v0.21.0) It does not slide over any more: it comes on in heavy bounds, each foot staying where it
  // lands, and nothing it does is thrown from a held pose. A punch starts in its feet: it swings the fist
  // down and back, draws it up behind its head while it leans away, sinks, then the hips and the trunk go
  // first and the arm comes over after them; the weight carries on past the blow, and it has to push
  // itself upright again. The blows land when they always did.
  walk1: golemPose({ adv: 0.245, run: 1, pitch: 9, lean: 2 }),
  walk2: golemPose({ adv: 0.776, run: 1, pitch: 11, lean: 3 }),
  walk3: golemPose({ adv: 1, run: 1, pitch: 1, crouch: 2 }),
  back1: golemPose({ adv: 0.5, run: 1, pitch: -4, lean: -2 }),
  // (v0.21.2, the user, asked whether the golem should turn round to go home as the Tusker now does: "Yes,
  // the golem too") it used to bound home backward, facing him. It swings round as it sets off, bounds home
  // with its back to him, and swings round again as it arrives
  turn: golemPose({ adv: 0.82, yaw: 180, run: 1, pitch: 5, lean: 1 }),
  runHome: golemPose({ adv: 0.16, yaw: 180, run: 1, pitch: 10, lean: 3 }),
  // slam: a haymaker
  cockA: golemPose({ adv: 1, lean: -3, crouch: 4, pitch: 8, aN: 236, bN: 204, aF: -62, bF: -30, step: -0.5, yaw: 10 }),
  cock: golemPose({ adv: 1, lean: -9, crouch: 2, pitch: -12, aN: 196, bN: 118, aF: -20, bF: 20, step: -1, yaw: 22 }),
  cockB: golemPose({ adv: 1, lean: -12, crouch: 5, pitch: -17, aN: 204, bN: 128, aF: -10, bF: 30, step: -1, yaw: 26 }),
  punchA: golemPose({ adv: 1, lean: 0, crouch: 5, pitch: 6, aN: 168, bN: 96, aF: -70, bF: -40, step: 0.4, yaw: 12 }),
  punch: golemPose({ adv: 1, lean: 12, crouch: 6, pitch: 25, aN: -14, bN: -18, aF: -156, bF: -118, step: 1 }),
  punchF: golemPose({ adv: 1, lean: 14, crouch: 8, pitch: 34, aN: -52, bN: -70, aF: -186, bF: -150, step: 1 }),
  recover: golemPose({ adv: 1, lean: 3, crouch: 3, pitch: 8, aN: -80, bN: -60 }),
  // the second punch of the one-two: the first one's follow-through has swung the far fist down and back,
  // and it comes through low, an uppercut off the back foot
  cock2: golemPose({ adv: 1, lean: 2, crouch: 7, pitch: 20, aF: -176, bF: -150, aN: -60, bN: -30, step: 1 }),
  punch2A: golemPose({ adv: 1, lean: 10, crouch: 9, pitch: 18, aF: -110, bF: -70, aN: -100, bN: -60, step: 0 }),
  punch2: golemPose({ adv: 1, lean: 20, crouch: 9, pitch: 16, aF: -36, bF: 4, aN: -150, bN: -116, step: -1 }),
  punch2F: golemPose({ adv: 1, lean: 18, crouch: 1, pitch: -4, aF: 34, bF: 76, aN: -160, bN: -122, step: -1 }),
  // smash: both fists swung down and back, heaved up overhead, and down with the whole trunk
  dip: golemPose({ adv: 1, crouch: 6, pitch: 14, lean: 2, aN: -120, bN: -130, aF: -124, bF: -134 }),
  raise: golemPose({ adv: 1, lean: -4, crouch: -2, pitch: -6, aN: 100, bN: 118, aF: 96, bF: 122 }),
  flash: golemPose({ adv: 1, lean: -7, crouch: -4, pitch: -15, aN: 116, bN: 142, aF: 110, bF: 146, blue: 1 }),
  raised: golemPose({ adv: 1, lean: -7, crouch: -4, pitch: -15, aN: 116, bN: 142, aF: 110, bF: 146 }),
  smash: golemPose({ adv: 1, lean: 9, crouch: 7, pitch: 24, aN: -10, bN: -52, aF: -14, bF: -56 }),
  smashF: golemPose({ adv: 1, lean: 10, crouch: 10, pitch: 32, aN: -34, bN: -80, aF: -38, bF: -84 }),
  // pound: from home, one fist into the floor
  brace: golemPose({ crouch: 4, lean: 1, pitch: 6 }),
  poundDip: golemPose({ crouch: 6, pitch: 13, aN: -130, bN: -140, aF: -110, bF: -100 }),
  lift: golemPose({ crouch: -4, lean: -5, pitch: -14, aN: 96, bN: 104, aF: -140, bF: -116 }),
  pound: golemPose({ crouch: 7, lean: 6, pitch: 24, aN: -52, bN: -88, aF: -150, bF: -126 }),
  poundF: golemPose({ crouch: 9, lean: 6, pitch: 28, aN: -56, bN: -92, aF: -160, bF: -130 }),
  rise: golemPose({ crouch: 3, lean: 2, pitch: 6, aN: -80, bN: -84 }),
  // beaten
  down: golemPose({ crouch: 10, lean: 6, aN: -70, bN: -95, aF: -75, bF: -95, yaw: 20 }),
};

const GOLEM_COL = {
  stone: ['#3e3834', '#7a7268', '#aaa294', '#d6d0c0'], far: ['#2a2626', '#55504a', '#7a7268', '#9a9284'],
  iron: ['#26262f', '#4c505e', '#7c8294', '#bcc2d2'], moss: ['#2c3c1e', '#4a6232', '#6e8a40', '#a0b45a'],
  rune: ['#a0501c', '#ffa63a', '#ffe6a0'],
};

ART.golem = {
  rest: 'idle',
  facing: 'left',
  poses: GOLEM_POSES,
  stride: GOLEM_STRIDE,
  hitY: 40, hitX: 14,
  face: { x: -19, y: -50 },
  // struck: knocked back on its heels, the arms left behind where they were and thrown up, the head
  // turned away; a blow from above hunches it under the weight instead
  hurt: h => (h.down ? { lean: 9, crouch: 8, aN: -48, bN: -20, aF: -60, bF: -30, hyaw: 30, step: 0 } : { lean: -12, crouch: 2, aN: -18, bN: 42, aF: -42, bF: 22, hyaw: -34, step: -1 }),
  hitFx(v, t, dir, k, c) { Fx.kind('grit', { x: c.x + dir * 6, y: c.y - 6, n: Math.round(7 * k) + 3, w: 16, floor0: v.y, life: 0.8, t0: t }); },
  // where its near shoulder is, from its feet, on screen
  shoulder: p => ({ x: -(3 + Math.round(p.lean)), y: -48 + Math.round(p.crouch) }),
  // Standing by: a slow heavy breath (the whole body sinks a pixel), the long arms swinging a little,
  // its weight rocking forward now and then.
  idle(p, t, id) {
    const q = Math.floor(t * 8) / 8 + id * 1.7;
    p.crouch += Math.floor(q / 1.7) % 2;
    p.aN += Math.sin(q * 0.7) * 4; p.bN += Math.sin(q * 0.9) * 6; p.aF += Math.sin(q * 0.7 + 1.2) * 4; p.bF += Math.sin(q * 0.9 + 1) * 6;
    if (Math.sin(q * 0.33) > 0.7) p.lean += 1;
  },
  draw(p, st, o = {}) {
    const C = GOLEM_COL, gr = c => heroRamp(c[0], c[1], c[2], c[3], '#1a1414');
    const R = ART.golem.R = ART.golem.R || { stone: gr(C.stone), far: gr(C.far), iron: gr(C.iron), moss: gr(C.moss), dark: heroRamp('#1c1816', '#3a3430', '#55504a', '#6e685e') };
    const G = golemRig(p), lean = G.lean, cr = G.cr, tl = p.tilt * D2R;
    // built facing right, mirrored to face left; tilt rocks it back about its feet
    const fx = (p.yaw || 0) > 90 ? 1 : -1;          // (the flat drawing has no depth to turn in: turned round, it is flipped)
    const T = (x, y) => { const c = Math.cos(tl), s = Math.sin(tl); return { x: fx * (x * c - y * s), y: x * s + y * c }; };
    const B = (x, y) => { const q = G.Bq(x, y); return T(q.x, q.y); };           // a point on the upper body
    const ang = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });
    const poly = (pts, Rm, bulge = 0.8) => prPoly(pts.map(q => T(q.x, q.y)), Rm, bulge);
    const lineIn = (a, b, col) => prLine(T(a.x, a.y), T(b.x, b.y), col, true);
    const rune = C.rune.map(PK);
    prBegin(-80, -100, 80, 10);

    // an arm: shoulder S (body space), upper arm and forearm angles, a block of a fist
    const arm = (S, a, b, Rm, near) => {
      const E = ang(S, a, 13), F = ang(E, b, 12), U = { x: Math.cos(b * D2R), y: -Math.sin(b * D2R) }, V = { x: -U.y, y: U.x };
      prPart(); prCap(T(S.x, S.y), T(E.x, E.y), 5.6, 4.8, Rm);
      prPart(); prCap(T(E.x, E.y), T(F.x, F.y), 5, 4.6, Rm);
      prPart(); prCap(T(E.x - U.x * 1.2, E.y - U.y * 1.2), T(E.x + U.x * 1.2, E.y + U.y * 1.2), 2.8, 2.8, R.iron);   // an iron ring at the elbow
      const at = (u, v) => ({ x: F.x + U.x * u + V.x * v, y: F.y + U.y * u + V.y * v });
      prPart(); poly([at(-2, -7), at(6, -7.5), at(10, -5), at(10.5, 4), at(7, 7.5), at(-2, 7)], Rm, 0.7);
      lineIn(at(3.5, -6), at(3.5, 6), Rm.d); lineIn(at(7, -5), at(7, 5), Rm.d);
      return F;
    };

    // the far arm and shoulder, behind the body
    prPart(); prEll(B(-8, -52), 6.5, 5.5, R.far);
    arm(G.Bq(-8, -51), G.aF, G.bF, R.far, false);

    // legs: two stubby pillars on slab feet
    const hipY = G.hipY;
    const leg = (hx, fx, lift, Rm) => {
      prPart(); prCap(T(hx, hipY), T(fx, -7 - lift), 6, 5.2, Rm);
      prPart(); poly([{ x: fx - 7, y: -8 - lift }, { x: fx + 8, y: -8 - lift }, { x: fx + 10, y: -1 - lift }, { x: fx - 8, y: -1 - lift }], Rm, 0.5);
      lineIn({ x: fx - 5, y: -4 - lift }, { x: fx + 7, y: -4 - lift }, Rm.d);
    };
    leg(G.feet[0].hx, G.feet[0].fx, G.feet[0].lift, R.far);
    leg(G.feet[1].hx, G.feet[1].fx, G.feet[1].lift, R.stone);
    prPart(); prEll(T(Math.round(lean * 0.5), hipY - 1), 13, 6, R.stone);

    // the body: one great hunched boulder, highest behind the head, an iron band, a rune, moss
    const body = [B(-17, -25), B(-21, -40), B(-17, -56), B(-5, -64), B(9, -62), B(18, -52), B(20, -37), B(13, -26), B(-4, -23)];
    prPart(); prPoly(body, R.stone, 0.85);
    prLine(B(-17, -38), B(-6, -42), R.stone.d, true); prLine(B(-6, -42), B(-1, -52), R.stone.d, true); prLine(B(-1, -52), B(-6, -60), R.stone.d, true);
    prLine(B(12, -28), B(15, -38), R.stone.d, true); prLine(B(-15, -52), B(-10, -57), R.stone.l, true);
    prPart(); prPoly([B(-20, -44), B(20, -40), B(20, -36), B(-19, -40)], R.iron, 0.4);
    for (const x of [-14, -5, 4, 13]) prDot(B(x, -40 + x * 0.1), R.iron.h);
    // the rune: a ring with a bar through it, glowing
    const rc = { x: 8, y: -32 };
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; prDot(B(rc.x + Math.round(Math.cos(a) * 3), rc.y + Math.round(Math.sin(a) * 3)), rune[i % 3 === 0 ? 2 : 1]); }
    prLine(B(rc.x, rc.y - 5), B(rc.x, rc.y + 4), rune[1], true); prDot(B(rc.x, rc.y), rune[2]);
    // moss along the top and in the seams
    for (const [x, y, n] of [[-15, -55, 6], [-7, -62, 6], [2, -62, 4], [-19, -33, 3], [16, -30, 2]]) {
      for (let i = 0; i < n; i++) prDot(B(x + Math.round(hash2(x, i, 3) * 5 - 2), y + Math.round(hash2(y, i, 4) * 3 - 1)), i % 3 ? R.moss.m : R.moss.l);
    }

    // the head: a heavy block sunk low and forward, a brow over one eye slit
    prPart(); prPoly([B(10, -45), B(11, -53), B(16, -57), B(24, -55), B(26, -48), B(20, -43)], R.stone, 0.7);
    prLine(B(13, -52), B(25, -51), R.dark.d, true);
    prLine(B(19, -49), B(24, -49), rune[1], true); prDot(B(23, -49), rune[2]);
    prLine(B(17, -45), B(24, -46), R.stone.d, true);

    // the near arm, under a great shoulder stone banded in iron
    arm(G.Bq(3, -48), G.aN, G.bN, R.stone, true);
    prPart(); prPoly([B(-5, -47), B(-3, -55), B(4, -58), B(11, -54), B(11, -45), B(3, -42)], R.stone, 0.8);
    prPart(); prPoly([B(-4, -50), B(11, -49), B(11, -47), B(-4, -48)], R.iron, 0.3);
    for (let i = 0; i < 4; i++) prDot(B(-2 + Math.round(hash2(i, 9, 5) * 9), -57 + Math.round(hash2(i, 8, 5) * 2)), i % 2 ? R.moss.m : R.moss.l);

    // a fast swing: the stone fist's path, in pale grit
    if (o.smear) prSweep(s => ART.golem.edge(poseMix(o.smear.from, p, s), o.smear.part), o.smear.tail, ['#f2eadb', '#cfc6b4', '#948c7e', '#5e5750'], o.smear.seed);

    // the blue flash: the whole body washes toward pale blue for a moment
    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.62 * p.blue } : o.tint;
    sprKeep(st, true, tint, '#ffd6a8');
    st.eyeGlow = p.blue;
  },
  // the near forearm (or the far one, part 'far'), elbow to the far side of the fist, for a pose (mirrored as drawn)
  edge(p, part) {
    const tl = p.tilt * D2R, c = Math.cos(tl), s = Math.sin(tl), T = q => ({ x: -(q.x * c - q.y * s), y: q.x * s + q.y * c });
    const ang = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len }), far = part === 'far';
    const R = golemRig(p), S = R.Bq(far ? -8 : 3, far ? -51 : -48), E = ang(S, far ? R.aF : R.aN, 13), F = ang(E, far ? R.bF : R.bN, 12), G = ang(F, far ? R.bF : R.bN, 10);
    return [T(E), T(G)];
  },
};

// (smoothing pass, 2026-12-06) keys run on through each other, holds settle (its fists strike, so nothing lags)
smoothArt(ART.golem, { hold: { crouch: 1, pitch: 2, lean: 1 } });

// ---------------------------------------------------------------- (more moves, Sparring Golem) Shoulder Barge, Rune Blast
// Their data is in js/moves.js (gmBarge, gmRune). The game draws ART.golemGC, which shares these poses.
Object.assign(GOLEM_POSES, {
  // Shoulder Barge: sunk at home with the near shoulder dropped; off the back foot in one long bound (run: its feet
  // stride by the distance covered), the shoulder driven into him with the whole trunk behind it; then it twists
  // back and the far arm comes round in a backhand
  gmSet: golemPose({ crouch: 7, pitch: 16, lean: -2, aN: -128, bN: -150, aF: -104, bF: -70, step: -0.8, yaw: 8 }),
  gmLurch: golemPose({ adv: 0.1, run: 1, crouch: 3, pitch: 22, lean: 6, aN: -122, bN: -158, aF: -64, bF: -30, yaw: 2 }),
  gmBound: golemPose({ adv: 0.9, run: 1, crouch: 1, pitch: 22, lean: 8, aN: -112, bN: -166, aF: -56, bF: -24 }),
  gmBarge: golemPose({ adv: 1.04, crouch: 5, pitch: 28, lean: 16, aN: -102, bN: -170, aF: -150, bF: -118, step: 1, yaw: -6 }),
  gmBargeF: golemPose({ adv: 1.06, crouch: 7, pitch: 32, lean: 18, aN: -96, bN: -166, aF: -178, bF: -150, step: 1, yaw: -10 }),
  gmCoil2: golemPose({ adv: 1.06, crouch: 6, pitch: 22, lean: 10, aN: -76, bN: -110, aF: -196, bF: -170, step: 0.6, yaw: 16 }),
  gmBack: golemPose({ adv: 1.06, crouch: 6, pitch: 18, lean: 18, aN: -150, bN: -118, aF: -16, bF: 8, step: -0.4, yaw: -14 }),
  gmBackF: golemPose({ adv: 1.06, crouch: 3, pitch: 4, lean: 14, aN: -160, bN: -126, aF: 26, bF: 62, step: -1, yaw: -18 }),
  // Rune Blast: its hands on its knees, feet planted; the arms folded in over the rune; hunched tighter; the elbows
  // lift as it rises; then arms flung wide and back and the chest thrown open at him
  gmPlant: golemPose({ crouch: 8, pitch: 12, lean: 2, aN: -150, bN: -110, aF: -140, bF: -100, step: 0.4, yaw: 10 }),
  gmGather: golemPose({ crouch: 6, pitch: 6, lean: -1, aN: 40, bN: 170, aF: 58, bF: 178, step: 0.4, yaw: 8 }),
  gmGather2: golemPose({ crouch: 10, pitch: 20, lean: 2, aN: 18, bN: 160, aF: 32, bF: 170, step: 0.4, yaw: 6 }),
  gmGather3: golemPose({ crouch: 5, pitch: 2, lean: -3, aN: 52, bN: 162, aF: 64, bF: 172, step: 0.4, yaw: 6 }),
  gmCoil: golemPose({ crouch: 12, pitch: 28, lean: 2, aN: 2, bN: 152, aF: 12, bF: 162, step: 0.4, yaw: 4 }),
  gmRearB: golemPose({ crouch: 5, pitch: 6, lean: 1, aN: 70, bN: 150, aF: 82, bF: 160, step: 0.4, yaw: 2 }),
  gmOpen: golemPose({ crouch: 2, pitch: -18, lean: 6, aN: 160, bN: 196, aF: 168, bF: 204, step: 0.4 }),
  gmOpenF: golemPose({ crouch: 3, pitch: -22, lean: 5, aN: 168, bN: 204, aF: 176, bF: 212, step: 0.4 }),
});

// The rune's heat blown out across the floor: hot grit-laden air in the golem's amber (the stag's mist, js/foes/stag.js,
// in a fire-dust body), one body of overlapping puffs that rolls low over the floor and breaks over him
const GM_HEAT = typeof blazePal === 'function' ? blazePal([[0.92, '#fff0c0', 0.75], [0.7, '#ffb860', 0.6], [0.5, '#d07a34', 0.46], [0.32, '#8a4a24', 0.32], [0.18, '#4a2a1a', 0.2]]) : null;
const gmPuff = o => { if (typeof FX_KINDS !== 'undefined' && FX_KINDS.sgMist) Fx.kind('sgMist', Object.assign({ pal: GM_HEAT }, o)); };
ART.golem.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), t0 = a.t0, b1 = a.blows[0];
  if (a.id === 'gmBarge') {
    const b2 = a.blows[1];
    // the push off: its back foot digs in and throws up grit; it lands on him with the floor jolting
    if (due('push', t0 + 0.3)) { Sfx.play('step', t0 + 0.3 - t); Fx.dust({ x: a.actor.x - dir * 10, y: a.actor.y, dir: -dir, n: 7, t0: t0 + 0.3 }); }
    if (b1 && due('h1', b1.L)) {
      Sfx.play('gmThud', b1.L - t); V.shake = { t0: b1.L, amp: 3.5, dir: 1 };
      Fx.dust({ x: tv.x + dir * 10, y: tv.y, dir, n: 6, t0: b1.L }); Fx.dust({ x: av.x - dir * 6, y: av.y, dir: -dir, n: 5, t0: b1.L });
      Fx.kind('grit', { x: av.x + dir * 12, y: av.y - 58, n: 8, w: 18, floor0: av.y, life: 0.9, t0: b1.L });
    }
    if (b2 && due('h2', b2.L)) { V.shake = { t0: b2.L, amp: 2 }; Fx.dust({ x: tv.x + dir * 8, y: tv.y, dir, n: 4, t0: b2.L }); }
  }
  if (a.id === 'gmRune' && b1) {
    const L = b1.L, chest = () => ({ x: av.x + dir * 10, y: av.y - 32 });
    // the rune heats while it hunches: a light that swells on its chest, grit shaken off its shoulders in three falls
    if (due('glow', L - 1.5)) { const c = chest(); V.lights.push({ x: c.x, y: c.y, r: 40, col: [255, 150, 60], a: 0.42, t0: L - 1.5, life: 1.5, grow: true }); }
    for (let k = 0; k < 3; k++) {
      const T = L - 1.3 + k * 0.42;
      if (due('gr' + k, T)) { Fx.kind('grit', { x: av.x + dir * (2 + k * 3), y: av.y - 62, n: 6 + k * 2, w: 22, floor0: av.y, life: 0.9, t0: T }); V.shake = { t0: T, amp: 0.8 + k * 0.5 }; if (k === 2) Sfx.play('gRumble', T - t); }
    }
    // thrown open: a flash on the chest, and the heat rolls out low across the floor and breaks over him
    if (due('open', L - 0.12)) { Sfx.play('gmBlast', L - 0.12 - t); const c = chest(); V.lights.push({ x: c.x, y: c.y, r: 50, col: [255, 170, 80], a: 0.45, t0: L - 0.12, life: 0.22 }); }
    const c = chest();
    // (one rolling body, js/foes/more.js mrGust: a row of separate puffs read as pips)
    if (due('wave', L - 0.12)) {
      const o = { x0: c.x + dir * 4, x1: tv.x - dir * 2, y: a.actor.y - 2, ground: a.actor.y + 1, dur: 0.12, w0: 12, w1: 30, h0: 16, h1: 30, n: 8, life: 0.6, grow: 0.06, hold: 0.25, rise: 6, drift: dir * 10, dens: 1.2, pal: GM_HEAT, t0: L - 0.12, seed: 210 };
      if (FX_KINDS.mrGust) Fx.kind('mrGust', o); else gmPuff(Object.assign({ x: tv.x, y: tv.y - 6 }, o));
    }
    if (due('hit', L)) {
      V.shake = { t0: L, amp: 4.5 };
      gmPuff({ x: tv.x, y: tv.y - 8, ground: tv.y + 1, w: 20, h: 20, n: 7, life: 1.2, grow: 0.15, hold: 0.4, rise: 8, drift: dir * 6, dens: 1, t0: L, seed: 230 });
      Fx.ring({ x: tv.x, y: tv.y + 1, t0: L, life: 0.45, r0: 6, r1: 34, ry: 0.32, tones: ['#fff0c0', '#ffa850', '#8a4a24'] });
      Fx.dust({ x: tv.x - dir * 12, y: tv.y, dir: -dir, n: 6, t0: L });
      V.lights.push({ x: tv.x, y: tv.y - 18, r: 40, col: [255, 160, 70], a: 0.3, t0: L, life: 0.2 });
    }
  }
};

// its voices for the new moves
Object.assign(SOUNDS, {
  // the barge: stone grinding as it throws its weight forward, and the dull thud of a shoulder of rock landing
  gmGrind(S, t) {
    S.scrape(t, { dur: 0.38, f0: 180, f1: 420, q: 2, gain: 0.2, flutter: 22, peak: 0.6 });
    S.noise(t, 0.36, { filter: 'lowpass', f0: 200, f1: 600, gain: 0.16, attack: 0.12 });
    S.tone(t, 0.3, { type: 'sawtooth', f0: 50, f1: 70, gain: 0.06, attack: 0.2 });
  },
  gmThud(S, t) {
    S.burst(t, { dur: 0.025, f: 3000, type: 'highpass', gain: 0.18 });
    S.burst(t, { dur: 0.25, f: 700, f1: 90, type: 'lowpass', gain: 0.4 });
    S.thump(t, { f0: 90, f1: 36, dur: 0.26, gain: 0.38 });
    S.debris(t + 0.02, 4, 0.18, 900, 2200, 0.04);
  },
  // the rune heating: a low hum that rises and thickens; the blast: a deep boom with a hiss of hot air in it
  gmHum(S, t) {
    S.tone(t, 1.6, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.06, attack: 1.0 });
    S.tone(t, 1.6, { type: 'sine', f0: 92, f1: 184, gain: 0.06, attack: 1.1 });
    S.fire(t, { dur: 1.6, f0: 150, fp: 900, f1: 800, gain: 0.07, attack: 1.0, peak: 0.9, hold: 0.9, lick: 4 });
  },
  gmBlast(S, t) {
    S.burst(t, { dur: 0.04, f: 3500, type: 'highpass', gain: 0.2 });
    S.thump(t, { f0: 82, f1: 28, dur: 0.55, gain: 0.42 });
    S.burst(t, { dur: 0.5, f: 1800, f1: 160, type: 'lowpass', gain: 0.4 });
    S.fire(t + 0.01, { dur: 0.6, f0: 1400, fp: 3600, f1: 600, gain: 0.12, attack: 0.01, peak: 0.1, lick: 7 });
    S.debris(t + 0.04, 6, 0.35, 900, 2600, 0.045);
  },
});
