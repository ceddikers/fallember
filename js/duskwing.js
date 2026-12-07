'use strict';
// The Duskwing: a carrion fiend that hovers on great ragged wings. Near-black feathers with a blue-violet
// sheen, ember-red undercoverts and a red ruff (its one accent colour), a bone-pale hooked beak, a ragged
// crest, one red eye, scaly grey legs with black talons. Its outline is the wings: wide and high and
// torn at the edge, unlike the Tusker's low barrel or the golem's tower.
//
// Built facing right and mirrored as it is drawn. Its skeleton is its own: the body floats at a height
// (hov) and pitches (lean); each wing is an upper arm and a forearm with long primaries fanned from the
// wrist and secondaries hanging from the forearm, each feather its own blade with a lit edge; the legs
// hang below and swing forward to rake. The wings beat on their own clock (set by the view), and fold
// into a dart for the dive.
//
// Its two attacks:
//   rake   rears back with its talons up and wings high, then rakes twice in an uneven beat   guard both
//   dive   climbs high, folds its wings into a dart, and drops on the hero with talons out    dodge it
//
// Pose channels:
//   adv    0 at home, 1 at the place it strikes from     hov  the body's height off the floor    lean  degrees, head down
//   wing   the wings' angle, degrees up                  flap  how hard they beat (0..1)         fold  0 open .. 1 folded
//   talon  0 hanging .. 1 thrown forward                 mouth 0..1     blue  the blue flash     tilt  set by the view
//   beat   set by the view: the wing beat's clock      look  degrees, the head cocked up or down
//   yaw hyaw breath  only for the sculpted drawing (js/monsters-gc.js): the body turned toward the camera
//           (degrees; standing by it is, attacking it isn't), the head turned on its own, the chest swelling

const DUSK_BASE = { adv: 0, hov: 26, lean: 0, wing: 30, flap: 1, fold: 0, talon: 0, mouth: 0, blue: 0, tilt: 0, beat: 0, look: 0, yaw: 0, hyaw: 0, breath: 0 };
const duskPose = o => Object.assign({}, DUSK_BASE, o);
// One wing beat (v0.8.6, the user: "the bird flapping its wings should be more expressive like actual
// wings and not like random small little flaps"; it was a sine wave of 42 degrees either way, drawn 12
// times a second). A real beat is not even: the downstroke is fast, with the wing held out wide and the
// feathers spread; then the wrist folds and the wing comes back up slower, half shut so it slips through
// the air; at the top it snaps open again. The body is driven up by the downstroke and sinks through the
// upstroke. c: 0..1 through the beat. Returns a: the arm (1 at the top, -1 at the bottom), flex: how far
// the wrist is folded (0..1), lag: the feathers bent back by the air on the way down, bob: the body.
const DUSK_BEAT = 1.7;          // beats a second
function wingBeat(c) {
  c -= Math.floor(c);
  const D = 0.32, B = 0.4, U = 0.9, bob = Math.cos(TAU * (c - 0.4));
  if (c < D) { const k = c / D; return { a: 1 - 2 * k * k * (3 - 2 * k), flex: 0, lag: Math.sin(Math.PI * k), bob }; }
  if (c < B) { const k = (c - D) / (B - D); return { a: -1, flex: 0.4 * k, lag: -0.5 * k, bob }; }
  if (c < U) { const k = (c - B) / (U - B); return { a: -1 + 2 * smooth(k), flex: lerp(0.4, 0.25, k) + 0.6 * Math.sin(Math.PI * k), lag: -0.5 * (1 - k), bob }; }
  const k = (c - U) / (1 - U);
  return { a: 1, flex: 0.25 * (1 - k), lag: 0, bob };
}
const DUSK_POSES = {
  idle: duskPose({ yaw: 28 }),
  home: duskPose({ yaw: 28 }),
  // (v0.8.6: every pose pushed further: it stoops forward to cross the floor and rears up to brake)
  glide: duskPose({ adv: 0.4, hov: 32, lean: 22, wing: 40, flap: 0.6 }),
  flyIn: duskPose({ adv: 1, hov: 27, lean: -8, wing: 36, flap: 1 }),
  flyOut: duskPose({ adv: 0.5, hov: 36, lean: -14, wing: 40, flap: 1 }),
  // rake: rear back, talons up, then two rakes
  rakeBack: duskPose({ adv: 0.97, hov: 33, lean: -36, wing: 88, flap: 0.12, talon: 0.3, mouth: 1 }),
  rake1: duskPose({ adv: 1, hov: 15, lean: 30, wing: -40, flap: 0, talon: 1, mouth: 1 }),
  rake1F: duskPose({ adv: 1.03, hov: 14, lean: 35, wing: -50, flap: 0, talon: 1, mouth: 0.6 }),
  rakeBack2: duskPose({ adv: 0.98, hov: 27, lean: -24, wing: 78, flap: 0, talon: 0.4, mouth: 1 }),
  rake2: duskPose({ adv: 1, hov: 13, lean: 32, wing: -44, flap: 0, talon: 1, mouth: 1 }),
  rake2F: duskPose({ adv: 1.03, hov: 12, lean: 36, wing: -52, flap: 0, talon: 1, mouth: 0.4 }),
  // dive: climb, fold into a dart, drop, grab
  climb: duskPose({ adv: 0.3, hov: 76, lean: -20, wing: 52, flap: 1 }),
  fold: duskPose({ adv: 0.38, hov: 80, lean: 52, wing: -40, flap: 0, fold: 1, mouth: 1 }),
  dropA: duskPose({ adv: 0.9, hov: 16, lean: 40, wing: -40, flap: 0, fold: 0.85, talon: 0.6, mouth: 1 }),
  grab: duskPose({ adv: 1, hov: 8, lean: 10, wing: 94, flap: 0, fold: 0, talon: 1, mouth: 1 }),
  grabF: duskPose({ adv: 1, hov: 12, lean: -8, wing: 102, flap: 0, talon: 0.8, mouth: 0.4 }),
  // (v0.21.0: the wyvern redraw gave Rake's second blow and Flurry's third their own poses; here they are the old ones)
  biteBack: duskPose({ adv: 0.98, hov: 27, lean: -24, wing: 78, flap: 0, talon: 0.4, mouth: 1 }),
  bite: duskPose({ adv: 1, hov: 13, lean: 32, wing: -44, flap: 0, talon: 1, mouth: 1 }),
  biteF: duskPose({ adv: 1.03, hov: 12, lean: 36, wing: -52, flap: 0, talon: 1, mouth: 0.4 }),
  rakeDrop: duskPose({ adv: 0.99, hov: 24, lean: 0, wing: 30, flap: 0, talon: 0.6, mouth: 1 }),
  lashCock: duskPose({ adv: 0.97, hov: 33, lean: -36, wing: 88, flap: 0.12, talon: 0.3, mouth: 1 }),
  lashBack: duskPose({ adv: 0.97, hov: 33, lean: -36, wing: 88, flap: 0.12, talon: 0.3, mouth: 1 }),
  lash: duskPose({ adv: 1, hov: 15, lean: 30, wing: -40, flap: 0, talon: 1, mouth: 1 }),
  lashF: duskPose({ adv: 1.03, hov: 14, lean: 35, wing: -50, flap: 0, talon: 1, mouth: 0.6 }),
  // (v0.21.0: the wyvern's moves have poses it passes through; this drawing stands in its nearest one)
  launch: duskPose({ adv: 0.03, hov: 22, lean: 14, wing: 50, flap: 0.6 }),
  flare: duskPose({ adv: 0.96, hov: 30, lean: -20, wing: 70, flap: 0.5 }),
  rakeHang: duskPose({ adv: 0.97, hov: 36, lean: -32, wing: 40, flap: 0, talon: 0.3, mouth: 1 }),
  rakeTop: duskPose({ adv: 0.97, hov: 34, lean: -36, wing: 88, flap: 0, talon: 0.4, mouth: 1 }),
  lashTurn: duskPose({ adv: 0.97, hov: 34, lean: -30, wing: 40, flap: 0, talon: 0.3, mouth: 1 }),
  stall: duskPose({ adv: 0.34, hov: 84, lean: -30, wing: 90, flap: 0.2, mouth: 1 }),
  // beaten: on the floor, a wing crumpled over it
  down: duskPose({ hov: 2, lean: 70, wing: -30, flap: 0, fold: 0.5, yaw: 20 }),
};

const DUSK_COL = {
  fur: ['#0e0c16', '#211c2e', '#3a3248', '#5e5276'], far: ['#08070e', '#14111c', '#241e30', '#362e44'],
  wing: ['#0c0a14', '#1e1a2a', '#363046', '#5a5070'], wingF: ['#07060c', '#110f18', '#1e1a28', '#2e283a'],
  red: ['#3a0a12', '#7a1420', '#b8282e', '#e8583e'], redF: ['#22060c', '#480c14', '#6a141c', '#8a2026'],
  beak: ['#4a4236', '#9a907a', '#d2c8ae', '#f2ead4'], leg: ['#1c1a20', '#4a4650', '#706a74', '#948c96'],
  claw: ['#060508', '#1a181c', '#3a363c', '#5a5458'], eye: ['#3a0808', '#ff4a3a', '#ffc0a0'],
};

ART.duskwing = {
  rest: 'idle',
  facing: 'left',
  floats: true,
  sheds: true,
  wide: 50,
  // how many beats its wings have made (the view puffs the dust under it on each downstroke)
  beatAt: p => p.beat * DUSK_BEAT,
  // struck: thrown back belly-up, wings flung up and open, talons out, beak wide; a blow from above drives
  // it down hunched instead, wings left up behind it
  hurt: h => (h.down ? { lean: 34, wing: 96, flap: 0, fold: 0, talon: 0.5, mouth: 1, look: -20 } : { lean: -44, wing: 78, flap: 0, fold: 0, talon: 0.9, mouth: 1, look: 24 }),
  hitFx(v, t, dir, k, c) {
    const n = Math.round(3 * k) + 1;
    for (let i = 0; i < n; i++) Fx.feather({ x: c.x + dir * (4 + hash2(i, v.u.id, 61) * 22), y: c.y - 8 + hash2(i, v.u.id, 62) * 16, floorY: v.y + (hash2(i, 4, 63) - 0.5) * 10, t0: t + i * 0.03, red: i % 3 === 0 });
  },
  stepSfx: 'dFlap',
  poses: DUSK_POSES,
  hitY: 47, hitX: 8, front: 0,
  face: { x: -10, y: -64 },
  shoulder: p => ({ x: -2, y: -Math.round((p.hov + 18) * 1.25) }),
  // Standing by (hovering): the head snaps between a few angles and holds each, the way a bird's does;
  // the body drifts up and down; now and then it stretches its wings high and shakes them out; the
  // talons flex. Aimed at by the player, it opens its beak at you.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 1.9, cyc = P => q % P;
    p.look = (hash2(Math.floor(q / 0.7), id, 31) - 0.5) * 26;
    p.hov += Math.sin(q * 1.3) * 2.5;
    const st = bump(cyc(6.7), 0, 0.9); p.wing += st * 46; p.flap *= 1 - st; p.lean -= st * 8;
    if (cyc(6.7) > 0.9 && cyc(6.7) < 1.2) p.wing += Math.sin(q * 40) * 8;          // the shake after the stretch
    p.talon += 0.15 * Math.max(0, Math.sin(q * 2.3));
    p.mouth = c.aimed ? 1 : bump(cyc(5.1), 0, 0.35);
    if (c.aimed) p.look = -10;
  },
  draw(p, st, o = {}) {
    const capS = (a, b, ra, rb, Rm, f) => prCap(a, b, ra * 1.25, rb * 1.25, Rm, f), ellS = (c, rx, ry, Rm, f) => prEll(c, rx * 1.25, ry * 1.25, Rm, f);
    const C = DUSK_COL, gr = c => heroRamp(c[0], c[1], c[2], c[3], '#06040a');
    const R = ART.duskwing.R = ART.duskwing.R || { fur: gr(C.fur), far: gr(C.far), wing: gr(C.wing), wingF: gr(C.wingF), red: gr(C.red), redF: gr(C.redF), beak: gr(C.beak), leg: gr(C.leg), claw: gr(C.claw) };
    const J = ART.duskwing.joints(p), { T, B, H } = J;
    const cap = (a, b, ra, rb, Rm, flat = 1) => { prPart(); capS(T(a), T(b), ra, rb, Rm, flat); };
    prBegin(-125, -185, 125, 16);

    // one feather: a narrow blade from its root to its tip, its own part (so a dark line parts it from
    // the next), a lit edge along one side, the tip torn on some
    const feather = (root, ang, L, w, Rm, i) => {
      const u = { x: -Math.cos(ang), y: -Math.sin(ang) }, v = { x: -u.y, y: u.x }, tip = { x: root.x + u.x * L, y: root.y + u.y * L };
      const at = (k, s) => ({ x: root.x + u.x * L * k + v.x * w * s, y: root.y + u.y * L * k + v.y * w * s });
      const torn = hash2(i, 3, 11) < 0.35 ? 0.86 : 1;
      prPart(); prPoly([at(0, -0.6), at(0.35, -1), at(0.8, -0.8), at(torn, -0.25), at(torn * 0.97, 0.3), at(0.75, 1), at(0.3, 0.9), at(0, 0.6)].map(T), Rm, 0.3);
      prLine(T(at(0.12, -0.55)), T(at(0.8 * torn, -0.45)), Rm.l, true);
      prLine(T(at(0.1, 0)), T(at(0.7, 0)), Rm.d, true);
      return tip;
    };
    // a wing: secondaries hanging from the forearm, primaries fanned from the wrist, then the coverts
    // (dark above, ember-red beneath) over the bones
    const wing = (W, Rm, Rr, far) => {
      const sp = W.spread, fo = p.fold;
      for (let i = 0; i < 5; i++) {
        const k = 0.15 + i * 0.2, r = { x: lerp(W.S.x, W.W.x, k), y: lerp(W.S.y, W.W.y, k) };
        feather(r, W.fa - lerp(1.15, 1.55, k) * sp - fo * 0.2, lerp(12, 15, k) * (1 - fo * 0.35), 2, Rm, i + (far ? 20 : 0));
      }
      for (let i = 6; i >= 0; i--) feather(W.W, W.fa + 0.3 - i * 0.2 * sp, lerp(25, 16, i / 6) * (1 - fo * 0.4), 2.1, Rm, i + 7 + (far ? 20 : 0));
      prPart(); prPoly([W.S, W.E, W.W, { x: W.W.x + Math.cos(W.fa - 1.3) * -6, y: W.W.y + Math.sin(W.fa - 1.3) * -6 }, { x: W.S.x + Math.cos(W.fa - 1.3) * -7, y: W.S.y + Math.sin(W.fa - 1.3) * -7 }].map(T), Rr, 0.6);
      prStrokes(Rr, (W.fa > 0 ? 1 : -1) * 0.8 + Math.PI / 2, { len: 4, wid: 1, seed: far ? 5 : 6, clump: 0.1 });
      prPart(); capS(T(W.S), T(W.E), 2.6, 2.1, Rm); capS(T(W.E), T(W.W), 2.1, 1.5, Rm);
      prStrokes(Rm, -0.5, { len: 3, wid: 1, seed: far ? 7 : 8, clump: 0.1 });
    };
    wing(J.wingF, R.wingF, R.redF, true);

    // the tail: a fan of ragged feathers behind and below
    for (let i = 0; i < 5; i++) feather(B(-3, 9), -0.25 * Math.PI - 0.5 + i * 0.22 - p.lean * D2R * 0.3, 11 + (i % 2) * 3, 1.8, i % 2 ? R.far : R.fur, 40 + i);

    // legs: scaly shanks and black hooked talons
    const leg = (hip, foot, Rm) => {
      cap(hip, foot, 1.9, 1.2, Rm);
      for (let i = -1; i <= 1; i++) { prPart(); prLine(T(foot), T({ x: foot.x + 3 + i * 0.6, y: foot.y + 1.2 + i * 1.3 }), R.claw.l); prDot(T({ x: foot.x + 3.6 + i * 0.6, y: foot.y + 2.2 + i * 1.3 }), R.claw.d); }
    };
    leg(B(-2, 8), J.footF, R.leg);

    // the body: a hunched, feathered torso, a red ruff at the throat
    prPart(); prPoly([B(-6, 10), B(-8, 0), B(-6, -9), B(0, -13), B(6, -11), B(8, -2), B(5, 8), B(0, 12)].map(T), R.fur, 0.8);
    prStrokes(R.fur, Math.PI / 2 + 0.3 + p.lean * D2R, { len: 5, wid: 1, seed: 21, clump: 0.12 });
    for (let i = 0; i < 9; i++) {
      const a = B(4 + i * 0.4, -11 + i * 2), L = 3 + hash2(i, 2, 9) * 2.5;
      prPart(); prLine(T(a), T({ x: a.x + L * 0.9, y: a.y + L * 0.5 }), i % 3 ? R.red.m : R.red.l);
    }

    // the head: dark feathers, a ragged crest, a bone-pale hooked beak and one red eye
    prPart(); prPoly([H(-5, 2), H(-5, -3), H(-1, -6), H(4, -6), H(7, -3), H(7, 2), H(2, 4)].map(T), R.fur, 0.7);
    prStrokes(R.fur, Math.PI * 0.95, { len: 3, wid: 1, seed: 23, clump: 0.1 });
    for (let i = 0; i < 5; i++) {
      const r = H(-2 + i * 1.2, -5.5 + i * 0.3), a = (-160 + i * 12) * D2R, L = 5 + hash2(i, 4, 13) * 4 - i * 0.5;
      prPart(); prNoRim(); prLine(T(r), T({ x: r.x + Math.cos(a) * L, y: r.y + Math.sin(a) * L }), i % 2 ? R.fur.l : R.fur.m);
    }
    const op = p.mouth * 2;
    prPart(); prPoly([H(5, -3.4), H(10, -2.8), H(14, -1.2), H(15, 0.8), H(14, 2.6), H(13.2, 1), H(9, 0.3), H(5.5, 0.2)].map(T), R.beak, 0.5);
    prLine(T(H(6, -2.6)), T(H(12, -1.8)), R.beak.h, true);
    prPart(); prPoly([H(6, 0.8 + op * 0.3), H(10, 1.2 + op), H(11.5, 1.8 + op), H(7, 2.2 + op * 0.5)].map(T), R.beak, 0.3);
    if (op > 0.5) { prPart(); prPoly([H(6, 0.6), H(10.5, 0.8), H(10, 1.6 + op * 0.8), H(6.5, 1.6)].map(T), heroRamp('#14040a', '#3a0a14', '#5a1420', '#5a1420'), 0); }
    const eye = C.eye.map(PK);
    prDot(T(H(3, -2.6)), eye[0]); prDot(T(H(4, -2.6)), p.blue > 0.2 || o.angry ? eye[2] : eye[1]);

    leg(B(2, 8), J.foot, R.leg);
    wing(J.wingN, R.wing, R.red, false);

    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) prSweep(s => ART.duskwing.edge(poseMix(o.smear.from, p, s)), o.smear.tail, ['#fff0ec', '#ffb0a0', '#b8283a', '#4a1020'], o.smear.seed);
    sprKeep(st, true, tint, '#ffd0c8');
  },

  // Where its parts are: body and head frames, the wings and the feet.
  joints(p) {
    const tl = p.tilt * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
    const T = q => ({ x: -(q.x * ct - q.y * sn) * 1.25, y: (q.x * sn + q.y * ct) * 1.25 });       // drawn 1.25 times its build size
    const amt = p.flap * (1 - p.fold), bt = wingBeat(p.beat * DUSK_BEAT);
    // the body is driven up by the downstroke and sinks through the upstroke
    const cy = -Math.round(p.hov + 12 + bt.bob * 3.5 * amt), la = p.lean * D2R;
    const B = (x, y) => ({ x: x * Math.cos(la) - y * Math.sin(la), y: cy + x * Math.sin(la) + y * Math.cos(la) });
    const hc = B(5, -14), ha = la * 0.6 - p.look * D2R;
    const H = (x, y) => ({ x: hc.x + x * Math.cos(ha) - y * Math.sin(ha), y: hc.y + x * Math.sin(ha) + y * Math.cos(ha) });
    // a wing from the shoulder: the arm swings with the beat; folded, it hangs along the body
    const mkWing = (sx, dA, spreadK) => {
      // every bone points back from the body: dir(a) is back and up for a > 0, back and down for a < 0
      const S = B(sx, -8), fo = p.fold, dir = (o, a, L) => ({ x: o.x - Math.cos(a) * L, y: o.y - Math.sin(a) * L });
      // the beat: the arm sweeps from 44 degrees over its pose to 62 under it; on the way up the wrist
      // folds, so the hand hangs and the feathers close, and the far wing is a moment behind the near one
      const b = dA ? wingBeat(p.beat * DUSK_BEAT - 0.04) : bt, flex = b.flex * amt;
      const wa = (lerp(p.wing + (b.a > 0 ? 44 : 62) * b.a * amt, -100 + p.lean, fo) + dA) * D2R;
      const E = dir(S, wa, 12 * (1 - fo * 0.4));
      const fa = wa + lerp(-0.22 + 0.34 * b.lag * amt - 1.05 * flex, -0.1, fo);
      const W = dir(E, fa, 14 * (1 - fo * 0.5) * (1 - 0.12 * flex));
      const spread = lerp(1 + (0.22 * Math.max(0, b.lag) - 0.5 * flex) * amt, 0.12, fo) * spreadK, fl = [24, 22, 16].map(L => L * (1 - fo * 0.55));
      const f = [0.15, 0.85, 1.6].map((d, i) => dir(W, fa - d * spread, fl[i]));
      const root = B(-3, 7);
      // scallops: the membrane's edge pulled in between the fingertips
      const sc = [[f[0], f[1]], [f[1], f[2]], [f[2], root]].map(([a, b]) => { const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, cx = (S.x + W.x) / 2, cy2 = (S.y + W.y) / 2; return { x: lerp(m.x, cx, 0.2), y: lerp(m.y, cy2, 0.2) }; });
      return { S, E, W, f, sc, root, fa, spread };
    };
    const wingN = mkWing(1, 0, 1), wingF = mkWing(-1, 10, 0.9);
    // the feet: hanging, or thrown forward to rake
    const foot = { x: lerp(1, 13, p.talon), y: lerp(cy + 18, cy + 9, p.talon) }, footF = { x: lerp(-2, 10, p.talon), y: lerp(cy + 17, cy + 10, p.talon) };
    // the tail fans down against the downstroke and trails up after it
    return { T, B, H, wingN, wingF, foot, footF, tailA: -0.3 * bt.a * amt };
  },
  // the edge a smear follows: the near leg's talons
  edge(p) {
    const J = ART.duskwing.joints(p);
    return [J.T(J.B(2, 8)), J.T({ x: J.foot.x + 4, y: J.foot.y + 2 })];
  },
};

// (smoothing pass, 2026-12-06) keys run on through each other; held hovers settle
smoothArt(ART.duskwing, { hold: { hov: 1.5 } });
