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

const GOLEM_BASE = { adv: 0, lean: 0, crouch: 0, aN: -84, bN: -96, aF: -96, bF: -100, step: 0, blue: 0, tilt: 0 };
const golemPose = o => Object.assign({}, GOLEM_BASE, o);
const GOLEM_POSES = {
  idle: golemPose({}),
  home: golemPose({}),
  // walking over: heavy steps, the body dipping on each
  walk1: golemPose({ adv: 0.33, crouch: 2, lean: 2, step: 1, aN: -112, aF: -95 }),
  walk2: golemPose({ adv: 0.66, crouch: 0, lean: 2, step: -1, aN: -92, aF: -118 }),
  walk3: golemPose({ adv: 1, crouch: 2, lean: 1, step: 0 }),
  back1: golemPose({ adv: 0.5, crouch: 2, lean: -1, step: -1 }),
  // slam: a haymaker
  cock: golemPose({ adv: 1, lean: -4, crouch: 1, aN: 172, bN: 96, aF: -60, bF: -20 }),
  punch: golemPose({ adv: 1, lean: 6, crouch: 3, aN: 4, bN: 0, aF: -130, bF: -100 }),
  punchF: golemPose({ adv: 1, lean: 7, crouch: 4, aN: -18, bN: -26, aF: -135, bF: -105 }),
  recover: golemPose({ adv: 1, lean: 2, crouch: 2, aN: -80, bN: -60 }),
  // smash: both fists overhead, then down
  raise: golemPose({ adv: 1, lean: -2, crouch: -1, aN: 104, bN: 124, aF: 98, bF: 128 }),
  flash: golemPose({ adv: 1, lean: -3, crouch: -2, aN: 108, bN: 130, aF: 102, bF: 134, blue: 1 }),
  raised: golemPose({ adv: 1, lean: -3, crouch: -2, aN: 108, bN: 130, aF: 102, bF: 134 }),
  smash: golemPose({ adv: 1, lean: 8, crouch: 6, aN: -18, bN: -64, aF: -22, bF: -68 }),
  smashF: golemPose({ adv: 1, lean: 9, crouch: 7, aN: -34, bN: -84, aF: -38, bF: -88 }),
  // pound: from home, one fist into the floor
  brace: golemPose({ crouch: 2, lean: 1 }),
  lift: golemPose({ crouch: -2, lean: -2, aN: 84, bN: 92, aF: -130, bF: -110 }),
  pound: golemPose({ crouch: 7, lean: 8, aN: -52, bN: -88, aF: -140, bF: -120 }),
  rise: golemPose({ crouch: 3, lean: 3, aN: -80, bN: -84 }),
  // beaten
  down: golemPose({ crouch: 10, lean: 6, aN: -70, bN: -95, aF: -75, bF: -95 }),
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
  hitY: 40, hitX: 14,
  // where its near shoulder is, from its feet, on screen
  shoulder: p => ({ x: -(3 + Math.round(p.lean)), y: -48 + Math.round(p.crouch) }),
  draw(p, st, o = {}) {
    const C = GOLEM_COL, gr = c => heroRamp(c[0], c[1], c[2], c[3], '#1a1414');
    const R = ART.golem.R = ART.golem.R || { stone: gr(C.stone), far: gr(C.far), iron: gr(C.iron), moss: gr(C.moss), dark: heroRamp('#1c1816', '#3a3430', '#55504a', '#6e685e') };
    const lean = Math.round(p.lean), cr = Math.round(p.crouch), tl = p.tilt * D2R;
    // built facing right, mirrored to face left; tilt rocks it back about its feet
    const T = (x, y) => { const c = Math.cos(tl), s = Math.sin(tl); return { x: -(x * c - y * s), y: x * s + y * c }; };
    const B = (x, y) => T(x + lean, y + cr);                                   // a point on the upper body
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
    prPart(); prEll(T(-8 + lean, -52 + cr), 6.5, 5.5, R.far);
    arm({ x: -8 + lean, y: -51 + cr }, p.aF, p.bF, R.far, false);

    // legs: two stubby pillars on slab feet
    const hipY = -22 + Math.round(cr * 0.6), st1 = p.step;
    const leg = (hx, fx, lift, Rm) => {
      prPart(); prCap(T(hx, hipY), T(fx, -7 - lift), 6, 5.2, Rm);
      prPart(); poly([{ x: fx - 7, y: -8 - lift }, { x: fx + 8, y: -8 - lift }, { x: fx + 10, y: -1 - lift }, { x: fx - 8, y: -1 - lift }], Rm, 0.5);
      lineIn({ x: fx - 5, y: -4 - lift }, { x: fx + 7, y: -4 - lift }, Rm.d);
    };
    leg(-7, -10 - st1 * 3, st1 > 0 ? 0 : -st1 * 3, R.far);
    leg(7, 10 + st1 * 3, st1 < 0 ? 0 : st1 * 3, R.stone);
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
    arm({ x: 3 + lean, y: -48 + cr }, p.aN, p.bN, R.stone, true);
    prPart(); prPoly([B(-5, -47), B(-3, -55), B(4, -58), B(11, -54), B(11, -45), B(3, -42)], R.stone, 0.8);
    prPart(); prPoly([B(-4, -50), B(11, -49), B(11, -47), B(-4, -48)], R.iron, 0.3);
    for (let i = 0; i < 4; i++) prDot(B(-2 + Math.round(hash2(i, 9, 5) * 9), -57 + Math.round(hash2(i, 8, 5) * 2)), i % 2 ? R.moss.m : R.moss.l);

    // a fast swing: the stone fist's path, in pale grit
    if (o.smear) prSweep(s => ART.golem.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#f2eadb', '#cfc6b4', '#948c7e', '#5e5750'], o.smear.seed);

    // the blue flash: the whole body washes toward pale blue for a moment
    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.62 * p.blue } : o.tint;
    sprKeep(st, true, tint, '#ffd6a8');
    st.eyeGlow = p.blue;
  },
  // the near forearm, elbow to the far side of the fist, for a pose (mirrored as drawn)
  edge(p) {
    const tl = p.tilt * D2R, c = Math.cos(tl), s = Math.sin(tl), T = q => ({ x: -(q.x * c - q.y * s), y: q.x * s + q.y * c });
    const ang = (o, deg, len) => ({ x: o.x + Math.cos(deg * D2R) * len, y: o.y - Math.sin(deg * D2R) * len });
    const S = { x: 3 + p.lean, y: -48 + p.crouch }, E = ang(S, p.aN, 13), F = ang(E, p.bN, 12), G = ang(F, p.bN, 10);
    return [T(E), T(G)];
  },
};
