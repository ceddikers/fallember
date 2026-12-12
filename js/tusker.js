'use strict';
// The Tusker: a bristle-backed boar fiend. A heavy barrel of umber fur with a ridge of black bristles
// over the shoulders, a long wedge of a head carried low, two cream tusks hooking up, one amber eye,
// short thick legs on black hooves. Longer and heavier than the hero; its outline is low and long, with
// the hump as its high point, where the golem is a tower.
//
// Built facing right and mirrored as it is drawn, so it faces left. Its skeleton is its own: the body
// pivots about the hips (to rear up), the head swings about the neck, the legs are pillars with a hock
// behind on the hind legs, and the stride is set by how far it has actually travelled (gait, from the
// view), so its feet never slide.
//
// Its three attacks have three outlines:
//   gore    head dropped low, back high, then the tusks hook up          guard it
//   charge  stamps where it stands, head down, then charges along the floor   dodge it
//   rear    rears up on its hind legs with a blue flash, then stamps      guard it cleanly to counter
//
// Pose channels:
//   adv     0 at home, 1 at the place it strikes from    lean  degrees, nose down    crouch  whole pixels
//   head    degrees, up                rear  0..1, up on its hind legs     kick  front legs thrown forward
//   paw     0..1, a front hoof raised to stamp           blue  the blue flash    tilt  set by the view when hit
//   gait    set by the view: the distance travelled, in strides
//   tail    degrees, swishing     ear  0..1, flicked back     hackle  0..1, bristles raised     ripple  the bristles' sway clock
//   yaw hyaw breath  only for the sculpted drawing (js/monsters-gc.js): the body turned toward the camera
//           (degrees; standing by it is, attacking it isn't), the head turned on its own, the chest swelling

//   (v0.21.0, the user: "make it use its whole body ... so they arent flashing into attacks but actually
//   using physical movement")
//   bx      whole pixels: the body carried forward (+) or drawn back (-) over its feet, which stay where they
//           stand, so it can sink back onto its haunches and drive off them
//   gal     0..1: it gallops. The hind pair and the front pair then land together, the stride is twice as
//           long and the body rocks from its haunches to its shoulders
const TUSK_BASE = { adv: 0, lean: 0, crouch: 0, head: 0, rear: 0, kick: 0, paw: 0, blue: 0, tilt: 0, gait: 0, tail: 0, ear: 0, hackle: 0, ripple: 0, yaw: 0, hyaw: 0, breath: 0, bx: 0, gal: 0, hk: 0 };
const tuskPose = o => Object.assign({}, TUSK_BASE, o);
const TUSK_POSES = {
  idle: tuskPose({ yaw: 30 }),
  home: tuskPose({ yaw: 30 }),
  // (v0.8.6, the user: "make the moves more expressive from the enemies too": every pose pushed further.
  // It bounds over with its head pumping and its tail up; it drops its whole front and draws back before
  // it hooks, and the hook lifts its front hooves off the floor; ears, tail and bristles go with each
  // move. Timing is unchanged.)
  // (v0.21.0) Nothing is thrown from a held pose any more. It pulls up out of its trot with its weight
  // thrown back; before it hooks it drops its head, scrapes the floor and sinks back onto its haunches, then
  // the hind legs drive the body forward and the head comes up after it; the charge starts with a spring off
  // the haunches and gathers speed all the way across; it sinks before it rears, paws the air up there, and
  // comes down with its whole weight, the body giving under it. The blows land when they always did.
  trot1: tuskPose({ adv: 0.222, crouch: 1, lean: 4, head: -12, tail: 30, ear: 0.5, bx: 2 }),
  trot2: tuskPose({ adv: 0.778, crouch: 0, lean: 2, head: -4, tail: 46, ear: 0.3, bx: 2 }),
  trot3: tuskPose({ adv: 1, crouch: 2, lean: -3, head: 8, tail: 30, ear: 0.5, bx: -3 }),
  back1: tuskPose({ adv: 0.5, crouch: 1, head: 7, lean: -2, tail: -20 }),
  // gore: head dropped, a hoof scraped, sunk back; the drive, then the hook
  lower: tuskPose({ adv: 1, lean: 10, crouch: 3, head: -24, hackle: 1, ear: 1, tail: -30, bx: -4 }),
  scrape: tuskPose({ adv: 1, lean: 15, crouch: 4, head: -34, hackle: 1, ear: 1, tail: 30, bx: -7, paw: 1 }),
  gather: tuskPose({ adv: 1, lean: 0, crouch: 9, head: -30, hackle: 1, ear: 1, tail: -50, bx: -14 }),
  drive: tuskPose({ adv: 1.05, lean: 8, crouch: 3, head: -30, hackle: 1, ear: 1, tail: 10, bx: 4 }),
  hook: tuskPose({ adv: 1.1, lean: 0, crouch: 3, head: -16, rear: 0.04, kick: 0.2, tail: 50, hackle: 1, bx: 9 }),
  hookF: tuskPose({ adv: 1.1, lean: -12, crouch: -1, head: 56, rear: 0.3, kick: 0.8, tail: 70, hackle: 0.8, bx: 10 }),
  settle: tuskPose({ adv: 1.07, lean: 6, crouch: 4, head: -8, tail: 10, bx: 2 }),
  // charge: stamps at home, sinks back, springs and gallops
  paw: tuskPose({ paw: 1, head: -16, crouch: 2, lean: 3, hackle: 0.7, tail: 40, ear: 0.6, bx: -2 }),
  pawDown: tuskPose({ head: -24, crouch: 4, lean: 6, hackle: 0.8, tail: -10, ear: 0.6, bx: 2 }),
  set: tuskPose({ lean: 9, crouch: 7, head: -32, hackle: 1, ear: 1, tail: -40, bx: -10 }),
  spring: tuskPose({ adv: 0.03, lean: -4, crouch: 1, head: -14, hackle: 1, ear: 1, tail: 60, bx: 8, rear: 0.22, kick: 0.8, gal: 1 }),
  charge0: tuskPose({ adv: 0.06, lean: 10, crouch: 3, head: -28, hackle: 1, ear: 1, tail: 60, gal: 1 }),
  charge1: tuskPose({ adv: 0.93, lean: 9, crouch: 3, head: -28, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 3 }),
  ram: tuskPose({ adv: 1, lean: 5, crouch: 2, head: -12, hackle: 1, tail: 30, gal: 0.3, bx: 4 }),
  ramF: tuskPose({ adv: 1.04, lean: -6, crouch: 0, head: 40, rear: 0.22, kick: 0.7, tail: 20, bx: 6 }),
  skid: tuskPose({ adv: 1.05, lean: -5, crouch: 5, head: 4, tail: -30, bx: -7 }),
  stand: tuskPose({ adv: 1 }),
  // (v0.21.1, the user: "make the tusker turn around to trot home") it used to back away facing him. Now it
  // wheels round as it moves off, trots home with its back to him, and wheels round again as it gets there
  turn: tuskPose({ adv: 0.9, yaw: 180, crouch: 2, lean: -3, head: 6, tail: 40, ear: 0.4 }),
  trotHome: tuskPose({ adv: 0.2, yaw: 180, crouch: 1, lean: 3, head: -8, tail: 46, ear: 0.3, bx: 2 }),
  // rear and stamp
  rearSink: tuskPose({ adv: 1, crouch: 7, lean: 6, head: -18, hackle: 0.6, tail: 20, bx: -5 }),
  rearUp: tuskPose({ adv: 1, rear: 0.98, head: 4, kick: 0, hackle: 1, tail: -30, bx: -2 }),
  rearFlash: tuskPose({ adv: 1, rear: 0.95, head: 20, kick: 1, blue: 1, hackle: 1, bx: -4 }),
  rearPaw: tuskPose({ adv: 1.03, rear: 0.84, head: 26, kick: 1, hackle: 1, tail: 10, bx: -6, crouch: 2 }),
  rearHigh: tuskPose({ adv: 1.07, rear: 1.06, head: 34, kick: 0.3, hackle: 1, ear: 1, tail: -40, bx: -7, crouch: -3 }),
  stamp: tuskPose({ adv: 1.18, lean: 12, crouch: 5, head: -12, tail: 60 }),
  stampF: tuskPose({ adv: 1.18, lean: 14, crouch: 8, head: -16, tail: 50, bx: 1 }),
  stampUp: tuskPose({ adv: 1.14, lean: 4, crouch: 1, head: 6 }),
  // beaten
  down: tuskPose({ crouch: 9, lean: 6, head: -22, yaw: 20 }),
};

const TUSK_COL = {
  fur: ['#170e10', '#311c1a', '#553222', '#8a5432'], far: ['#100a0c', '#221414', '#3a2418', '#523420'],
  tusk: ['#5e5444', '#b0a284', '#e2d8bc', '#fff4dc'], hoof: ['#100c10', '#221a1c', '#3a2e2e', '#5a4a46'],
  nose: ['#4a2a2c', '#7e5050', '#a8706a', '#c89088'], bristle: '#120a0c', tip: '#c27038', eye: ['#5a1c10', '#ffa83a', '#ffe8a0'],
};

ART.tusker = {
  rest: 'idle',
  facing: 'left',
  stepSfx: 'hoof',
  // struck: its head whipped up and back, its front hooves off the floor, bristles up, ears flat; a blow
  // from above drives its nose into the floor instead
  hurt: h => (h.down ? { head: -34, lean: 12, crouch: 7, hackle: 1, ear: 1, tail: 60, hyaw: 20 } : { head: 46, rear: 0.3, kick: 0.8, lean: -8, crouch: 0, hackle: 1, ear: 1, tail: 70, hyaw: -30 }),
  poses: TUSK_POSES,
  hitY: 30, hitX: 36, front: 26,
  face: { x: -42, y: -40 },          // the middle of its head at rest, for the turn strip's portrait
  shoulder: p => ({ x: -19, y: -40 + Math.round(p.crouch) }),
  // Standing by: its sides heave with quick breaths, the head bobs; now and then it tosses its head with a
  // snort, puts its snout to the floor and sniffs, stamps twice, swishes its tail, flicks an ear. The
  // bristles ripple all the time. Aimed at by the player, it lowers its head and its hackles rise.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30, s = id * 2.9, cyc = P => (q + s) % P;
    p.crouch += Math.sin((q + s) * 3.6) > 0.2 ? 1 : 0;
    p.head += Math.sin((q + s) * 1.9) * 3;
    const toss = bump(cyc(5.3), 0, 0.5); p.head += toss * 16; p.lean -= toss * 3;
    const sniff = bump(cyc(8.9), 2, 1.4); p.head += -sniff * 20 + sniff * Math.sin(q * 22) * 3; p.lean += sniff * 5;
    const pw = cyc(11.3); if (pw > 5 && pw < 5.9) p.paw = Math.max(0, Math.sin((pw - 5) / 0.9 * TAU));
    p.tail = Math.sin((q + s) * 7) * 34 * (0.25 + 0.75 * bump(cyc(3.7), 0, 1.2));
    p.ear = bump(cyc(4.1), 1, 0.25);
    p.ripple = q;
    if (c.aimed) { p.hackle = 1; p.head -= 8; p.lean += 3; }
  },
  draw(p, st, o = {}) {
    const capS = (a, b, ra, rb, Rm, f) => prCap(a, b, ra * 1.35, rb * 1.35, Rm, f), ellS = (c, rx, ry, Rm, f) => prEll(c, rx * 1.35, ry * 1.35, Rm, f);
    const C = TUSK_COL, gr = c => heroRamp(c[0], c[1], c[2], c[3], '#140a0c');
    const R = ART.tusker.R = ART.tusker.R || { fur: gr(C.fur), far: gr(C.far), tusk: gr(C.tusk), tuskF: gr(['#3e362c', '#7e735e', '#a09478', '#b8ac90']), hoof: gr(C.hoof), nose: gr(C.nose),
      low: gr(['#140c0e', '#2a1a18', '#46302a', '#5e4436']), lowF: gr(['#0e080a', '#1e1414', '#322420', '#40302a']) };
    const J = ART.tusker.joints(p, true), { T, B, H, rot } = J;
    const poly = (pts, Rm, bulge = 0.8) => prPoly(pts.map(q => T(q)), Rm, bulge);
    const cap = (a, b, ra, rb, Rm) => { prPart(); capS(T(a), T(b), ra, rb, Rm); };
    prBegin(-110, -120, 110, 14);

    // legs: a heavy ham or shoulder that grows out of the body (same part, no seam), then a thin dark
    // lower leg and a split hoof. Hind legs bend back at the hock; front legs stay nearly straight.
    const leg = (top, foot, hind, Rm, Rlow, own) => {
      const mid = { x: lerp(top.x, foot.x, hind ? 0.55 : 0.5) + (hind ? -3.5 : 1), y: lerp(top.y, foot.y, hind ? 0.55 : 0.5) };
      if (own) prPart();
      const id = PR.cur;
      capS(T(top), T(mid), hind ? 6.4 : 5, hind ? 3.2 : 2.8, Rm, 0.35);
      prPart(); capS(T(mid), T({ x: foot.x, y: foot.y - 2.5 }), hind ? 2.4 : 2.3, 1.8, Rlow);
      prPart(); poly([{ x: foot.x - 2.2, y: foot.y - 3 }, { x: foot.x + 2.6, y: foot.y - 3 }, { x: foot.x + 3.4, y: foot.y }, { x: foot.x - 2.6, y: foot.y }], R.hoof, 0.4);
      prDot(T({ x: foot.x + 1, y: foot.y - 0.5 }), R.hoof.d);
      return id;
    };
    // shag: short strands hanging from an edge, breaking the outline
    const shag = (a, b, n, len, Rm, seed, down = 1) => {
      for (let i = 0; i <= n; i++) {
        const k = i / n, q = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }, L = len * (0.6 + hash2(i, seed, 3) * 0.7);
        const ang = rot * -1 + (down * 90 + 25 + (hash2(i, seed, 4) - 0.5) * 30) * D2R;
        prLine(T(q), T({ x: q.x - Math.cos(ang) * L * 0.5, y: q.y + Math.sin(ang) * L }), i % 2 ? Rm.d : Rm.m);
      }
    };
    // fur flows from the head back along the body, and turns with it
    const flow = 0.35 + rot, ember = PK('#d2682a');
    // far legs first, darker
    prStrokes(R.far, flow + 0.9, { len: 5, seed: 3, id: leg(J.hipF, J.feet.hindF, true, R.far, R.lowF, true) });
    prStrokes(R.far, flow + 0.9, { len: 5, seed: 4, id: leg(J.shF, J.feet.frontF, false, R.far, R.lowF, true) });
    // the tail: a short rope with a tuft
    const ta = p.tail * D2R, tr = (x, y) => B(-24 + x * Math.cos(ta) - y * Math.sin(ta), -27 + x * Math.sin(ta) + y * Math.cos(ta));
    cap(B(-24, -27), tr(-5, 4), 1.6, 1.2, R.fur);
    prPart(); ellS(T(tr(-6, 6)), 1.8, 2.2, R.far);

    // the body: a great barrel, highest over the shoulders
    const body = [B(-25, -20), B(-26, -29), B(-18, -36), B(-6, -39), B(4, -43), B(13, -40), B(20, -31), B(19, -20), B(13, -15), B(0, -13), B(-14, -14)];
    prPart(); prPoly(body.map(T), R.fur, 0.85);

    // shaggy fur under the belly and chest
    prPart(); shag(B(-20, -15), B(14, -15), 14, 4, R.fur, 1);
    prPart(); shag(B(14, -17), B(20, -27), 5, 4, R.fur, 2);

    // the near hind leg: its ham is part of the body
    prPart(); prPoly(body.map(T), R.fur, 0.85);
    const coat = leg(J.hip, J.feet.hind, true, R.fur, R.low, false);
    // the coat: clumps of fur laid back, rust running through it, light along the spine
    prStrokes(R.fur, flow, { len: 9, wid: 2, seed: 9, accent: ember, share: 0.3, clump: 0.1, id: coat });
    for (const [x, y] of [[-18, -33], [-10, -36], [-2, -38]]) prLine(T(B(x, y)), T(B(x - 3, y + 1)), R.fur.l);

    // the head: a long wedge, the snout ending in a flat disc
    const headPts = [H(-3, -8), H(7, -9), H(15, -5), H(22, -1), H(24, 4), H(21, 8), H(12, 9), H(3, 8), H(-3, 4)];
    prPart(); prPoly(headPts.map(T), R.fur, 0.75);
    prStrokes(R.fur, -0.1 + rot + p.head * D2R, { len: 4, wid: 2, seed: 12, clump: 0.08 });
    prPart(); ellS(T(H(23.5, 4.5)), 1.6, 2.8, R.nose);
    prLine(T(H(21, 7)), T(H(11, 6)), R.fur.d, true);                                    // the mouth
    prLine(T(H(2, -7)), T(H(14, -4)), R.fur.l, true);                                   // light along the brow
    // one amber eye under a heavy brow
    const eye = C.eye.map(PK);
    prLine(T(H(7, -4)), T(H(12, -3)), R.fur.d, true);
    prDot(T(H(9, -2)), eye[0]); prDot(T(H(10, -2)), o.angry || p.hackle > 0.5 || p.blue > 0.2 ? eye[2] : eye[1]);
    // an ear laid back
    prPart(); prPoly([H(1, -7), H(-5 - p.ear * 3, -14 + p.ear * 4), H(-1 - p.ear * 3, -15 + p.ear * 4), H(6, -8)].map(T), R.fur, 0.5);
    // the tusks: the far one first, then the near one, curving up from the jaw
    const tusk = (dx, Rm) => {
      const a = H(14 + dx, 6), b = H(19 + dx, 3), c = H(21 + dx, -2), d = H(18.5 + dx, -7);
      prPart(); capS(T(a), T(b), 1.7, 1.5, Rm); capS(T(b), T(c), 1.5, 1.1, Rm); capS(T(c), T(d), 1.1, 0.5, Rm);
    };
    tusk(-2.5, R.tuskF);
    tusk(0, R.tusk);

    // the bristles: a ridge of black strands over the hump, rust at the tips, longest at the peak
    for (let i = 0; i <= 30; i++) {
      const k = i / 30, x = lerp(-21, 17, k), y = -36 - 7 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + (k > 0.85 ? (k - 0.85) * 30 : 0);
      const len = (4 + 7 * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (i % 2 ? 0.7 : 1) + hash2(i, 3, 7) * 2.5) * (1 + 0.45 * p.hackle);
      // a ripple runs along the ridge; raised hackles stand the bristles up
      const a = (-100 - 30 * (1 - k) * (1 - 0.6 * p.hackle) + (hash2(i, 5, 7) - 0.5) * 16 + Math.sin(i * 0.9 - p.ripple * 5) * 7) * D2R;
      const r0 = B(x, y + 1), r1 = { x: r0.x + Math.cos(a + rot) * len, y: r0.y + Math.sin(a + rot) * len };
      prPart(); prNoRim(); prLine(T(r0), T(r1), PK(C.bristle));
      prDot(T(r1), PK(i % 3 ? C.tip : '#e8a060'));
    }

    // the near front leg last, over the chest, and a shaggy cheek
    prStrokes(R.fur, flow + 1.1, { len: 5, seed: 14, id: leg(J.sh, J.feet.front, false, R.fur, R.low, true) });
    prPart(); shag(H(-2, 2), H(8, 8), 6, 4, R.fur, 5);

    // the blue flash, and its eye burning while it attacks
    const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
    if (o.smear) prSweep(s => ART.tusker.edge(poseMix(o.smear.from, p, s), o.smear.part), o.smear.tail, ['#fff6e4', '#e8dcc0', '#a89a80', '#6a5e50'], o.smear.seed);
    sprKeep(st, true, tint, '#ffd6a8');
  },

  // Where its parts are for a pose: body and head transforms, hips, shoulders and feet.
  // (flat: for the flat drawing, which cannot turn in depth: turned round, it is flipped instead)
  joints(p, flat) {
    const tl = p.tilt * D2R, ct = Math.cos(tl), sn = Math.sin(tl), away = (p.yaw || 0) > 90, fx = flat && away ? 1.35 : -1.35;
    const T = q => ({ x: (q.x * ct - q.y * sn) * fx, y: (q.x * sn + q.y * ct) * 1.35 });       // drawn 1.35 times its build size       // mirrored, rocked about the feet
    // (turned round, it is going the other way: its legs stride the way it faces)
    const gl = p.gal || 0, ph = (away ? -p.gait : p.gait) * Math.PI * (1 - 0.5 * gl), bx = p.bx || 0;
    // (v0.89.1, plan 43, sheet D13) the gallop as the user's sheet runs it: each pair of hooves is on the floor for less
    // of the stride (lift: a foot leaves the floor sooner), so between the hind pair's push and the front pair's landing
    // the whole boar is in the air, body stretched out; it rises in that flight and sinks onto the legs that catch it,
    // the back gathering over its hind legs as they come through and reaching out as the front ones reach.
    const th = ph * (1 + gl), lift = 0.35 * gl;
    const sup = Math.max(0, -(Math.cos(th) + lift)) + Math.max(0, Math.cos(th) - lift), S0 = 1 - lift;          // how much of it is on its legs (0: in the air)
    const fly = gl * clamp(1 - sup / (0.55 * S0), 0, 1), reach = gl * Math.sin(th - 0.4);
    const cr = Math.round(p.crouch), bob = Math.round(Math.abs(Math.sin(ph)) * 1.2 * (1 - gl) + gl * (sup / S0 * 3 - fly * 7));
    const rot = (p.rear * 46 - p.lean + Math.sin(ph * 2 + 0.6) * 5 * gl) * D2R, piv = { x: -13, y: -16 };
    // a point of the body, rotated about the hips (up on its hind legs when rearing)
    const B = (x, y) => {
      const dx = x - piv.x, dy = y - piv.y, c = Math.cos(rot), s = Math.sin(rot);
      return { x: bx + reach * 3.5 + piv.x + dx * c + dy * s, y: piv.y - dx * s + dy * c + cr + bob };
    };
    const neck = B(17, -28), ha = rot + p.head * D2R;
    const H = (x, y) => { const c = Math.cos(ha), s = Math.sin(ha); return { x: neck.x + x * c + y * s, y: neck.y - x * s + y * c }; };
    // the stride: diagonal pairs move together, by distance travelled
    // (galloping: each pair together, the near foot of a pair a moment ahead of the far one, a longer reach)
    const step = (o, base) => ({ x: base + (4 + 8 * gl) * Math.sin(th + o), y: -Math.max(0, Math.cos(th + o) + lift) / (1 + lift) * (2.5 + 4.5 * gl) });          // (v0.89.1: a longer reach, off the floor sooner)
    const hip = B(-14, -20), hipF = B(-11, -21), sh = B(12, -22), shF = B(15, -23);
    const g = (o, base) => { const s = step(o, base); return { x: s.x, y: s.y }; };
    const feet = { hind: g(0, -15), hindF: g(Math.PI * (1 - gl) + 0.5 * gl, -11), front: g(Math.PI, 13), frontF: g(Math.PI * gl + 0.5 * gl, 17) };
    // a raised front hoof to stamp (paw), or the front legs following the body up when it rears
    if (p.paw > 0) feet.front = { x: lerp(feet.front.x, 18, p.paw), y: lerp(feet.front.y, -7, p.paw) };
    if (p.hk) feet.hind = { x: feet.hind.x - 19 * p.hk, y: feet.hind.y - 9 * p.hk };          // (plan 30) a hind leg kicked out behind, as it lies beaten
    const up = clamp(p.rear * 1.6 - 0.2, 0, 1);
    if (up > 0) {
      const fr = B(15 + p.kick * 5, -9 + p.kick * 2), ff = B(19 + p.kick * 6, -11 + p.kick * 1);
      feet.front = { x: lerp(feet.front.x, fr.x, up), y: lerp(feet.front.y, fr.y, up) };
      feet.frontF = { x: lerp(feet.frontF.x, ff.x, up), y: lerp(feet.frontF.y, ff.y, up) };
    }
    return { T, B, H, rot, hip, hipF, sh, shF, feet };
  },
  // the edge a smear follows: the near tusk, or the near front hoof when it stamps
  edge(p, part) {
    const J = ART.tusker.joints(p);
    if (part === 'hoof') return [J.T(J.sh), J.T({ x: J.feet.front.x + 2, y: J.feet.front.y - 1 })];
    return [J.T(J.H(12, 6)), J.T(J.H(19, -7))];
  },
};

// (smoothing pass, 2026-12-06) keys run on through each other, holds settle; tail, ears and bristles drag after the body
smoothArt(ART.tusker, { lag: { tail: 0.07, ear: 0.05, hackle: 0.08 }, hold: { crouch: 1, head: 3, lean: 1.5, bx: 1 } });

// (v0.89.1, plan 43, sheet D13) What its charge and its gore throw up off the floor (the blows land when they did):
//  - charge: grit kicked back off the hind hooves as it springs, a spurt of dust behind it at each stride of the gallop,
//    the floor bursting out both ways under it as it rams, and a furrow of dust as it skids to a stop;
//  - gore: dirt flicked back by the scraping hoof, and a shove of dust off the hind legs as it drives in.
ART.tusker.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor), b = a.blows[0]; if (!v || !b) return;
  const L = b.L, back = () => ({ x: v.x - dir * 22, y: a.actor.y });
  if (a.id === 'charge') {
    if (due('tkSpring', L - 0.43)) { const p = back(); Fx.dust({ x: p.x, y: p.y, dir: -dir, n: 7, t0: L - 0.43 }); if (typeof FX_KINDS !== 'undefined' && FX_KINDS.grit) Fx.kind('grit', { x: p.x, y: p.y - 6, n: 6, w: 10, floor0: p.y, life: 0.6, t0: L - 0.43 }); }
    for (let k = 0; k < 4; k++) { const T = L - 0.33 + k * 0.085; if (due('tkGal' + k, T)) { const p = back(); Fx.dust({ x: p.x, y: p.y, dir: -dir, n: 3 + k, t0: T }); } }
    if (due('tkRam', L)) { Fx.dust({ x: v.x + dir * 26, y: a.actor.y, dir, n: 8, t0: L }); Fx.dust({ x: v.x - dir * 4, y: a.actor.y, dir: -dir, n: 6, t0: L }); if (typeof FX_KINDS !== 'undefined' && FX_KINDS.grit) Fx.kind('grit', { x: v.x + dir * 24, y: a.actor.y - 4, n: 8, w: 16, floor0: a.actor.y, life: 0.8, t0: L }); }
    for (let k = 0; k < 3; k++) { const T = L + 0.38 + k * 0.07; if (due('tkSkid' + k, T)) Fx.dust({ x: v.x + dir * 14, y: a.actor.y, dir, n: 4, t0: T }); }
  }
  if (a.id === 'gore') {
    if (due('tkScrape', L - 0.32)) Fx.dust({ x: v.x + dir * 12, y: a.actor.y, dir: -dir, n: 5, t0: L - 0.32 });
    if (due('tkDrive', L - 0.05)) { const p = back(); Fx.dust({ x: p.x, y: p.y, dir: -dir, n: 6, t0: L - 0.05 }); }
  }
};

// ---------------------------------------------------------------- (plan 30) the life pass: how each foe comes on and falls
// Small tools the foes' own entrances and falls share (ARRIVE, FALL: core.js; played by view.js). Here because this file
// loads before every other foe's. s: seconds into it; v: the foe as drawn (v.u its unit, v.x where it is drawn now).
const LIFE = {
  k: (s, a, d) => clamp((s - a) / d, 0, 1),                 // 0..1 from a over d seconds, even
  sm: (s, a, d) => smooth((s - a) / d),                      // eased both ends
  eo: (s, a, d) => easeOut(clamp((s - a) / d, 0, 1)),        // fast, then slowing (a body braking)
  ei: (s, a, d) => easeIn(clamp((s - a) / d, 0, 1)),         // slow, then faster (a body falling)
  bump,                                                       // a hump up and back (core.js)
  // the dx that puts a foe just past the right edge of the stage (pad: half its width and some)
  edge: (v, pad = 60) => AW + LPAD + pad - v.u.x,
  // a fall with bounces: the height of a body dropped from h at s0 that lands after d and bounces n times, each lower
  drop(s, s0, d, h, n = 2, keep = 0.3) {
    const a = s - s0; if (a <= 0) return h;
    if (a < d) return h * (1 - (a / d) * (a / d));
    let t = a - d, bh = h * keep, bd = d * Math.sqrt(keep) * 2;
    for (let i = 0; i < n; i++) { if (t < bd) { const u = t / bd; return bh * 4 * u * (1 - u); } t -= bd; bh *= keep; bd *= Math.sqrt(keep); }
    return 0;
  },
  shake: (V, t, amp, len = 0.25) => { V.shake = { t0: t, amp, len }; },
};

// The Tusker comes on at a gallop from off the right of the stage, head down, digs its hooves in and skids to a stop
// in a spray of dirt, snorts steam at the party with its bristles up, and turns to face them. It falls nose first: its
// front legs go, it ploughs along on its chin, its rear flops down, and it lies there with one hind leg kicking twice.
Object.assign(TUSK_POSES, {
  lfRun: tuskPose({ lean: 9, crouch: 3, head: -26, hackle: 1, ear: 1, tail: 60, gal: 1, bx: 3 }),
  lfSkid: tuskPose({ lean: -13, crouch: 7, head: 12, hackle: 1, ear: 0.6, tail: -50, bx: -12, rear: 0.12, kick: 0.3 }),
  lfSnort: tuskPose({ lean: 3, crouch: 2, head: 26, hackle: 1, ear: 1, tail: 50, yaw: 10, bx: -2 }),
  lfGlare: tuskPose({ lean: 5, crouch: 3, head: -14, hackle: 0.8, ear: 0.5, tail: 10, yaw: 24 }),
  lfChin: tuskPose({ lean: 18, crouch: 5, head: -30, hackle: 1, ear: 1, tail: 70, bx: 6, tilt: 5, yaw: 6 }),
  lfFlop: tuskPose({ lean: 2, crouch: 14, head: -8, hackle: 0.2, ear: 0.2, tail: -30, bx: 1, tilt: -9, yaw: 10, hk: 0.35 }),
  lfKick: tuskPose({ lean: 2, crouch: 14, head: -6, hackle: 0.3, ear: 0.2, tail: -10, bx: 1, tilt: -10, yaw: 10, hk: 1 }),
  lfStill: tuskPose({ lean: 2, crouch: 14, head: -9, hackle: 0, ear: 0.1, tail: -36, bx: 1, tilt: -9, yaw: 10, hk: 0.3 }),
});
ARRIVE.tusker = {
  len: 1.5,
  keys: [[0, 'lfRun'], [0.62, 'lfRun'], [0.7, 'lfSkid', 0.08, 'out'], [0.96, 'lfSkid'], [1.1, 'lfSnort', 0.14], [1.24, 'lfSnort'], [1.5, 'idle', 0.26]],
  at(v, s) {
    // full speed until 0.62, then braking over 30 pixels: the hooves dig in and it slides the rest of the way
    const E = LIFE.edge(v, 70), run = 0.62, brake = 30;
    return { dx: s < run ? lerp(E, brake, s / run) : brake * (1 - LIFE.eo(s, run, 0.36)) };
  },
  cues: [[0.02, () => Sfx.play('hoof')], [0.3, () => Sfx.play('hoof')], [0.62, (V, v, t) => { Sfx.play('tkScrape'); Fx.dust({ x: v.x - 20, y: v.u.y, dir: 1, n: 6, t0: t }); Fx.dust({ x: v.x + 16, y: v.u.y, dir: 1, n: 5, t0: t }); }],
    [0.8, (V, v, t) => Fx.dust({ x: v.x + 14, y: v.u.y, dir: 1, n: 5, t0: t })],
    [1.12, (V, v, t) => { Sfx.play('tSnort'); Fx.kind('steam', { x: v.x - 40, y: v.u.y - 34, dir: -1, n: 7, life: 0.7, t0: t }); }]],
};
FALL.tusker = {
  len: 1.6, lie: 0.6,
  keys: [[0, 'lfChin'], [0.22, 'lfChin', 0.2], [0.5, 'lfChin'], [0.72, 'lfFlop', 0.22, 'in'], [1.0, 'lfFlop'], [1.06, 'lfKick', 0.08, 'out'], [1.2, 'lfFlop', 0.12], [1.34, 'lfKick', 0.08, 'out'], [1.5, 'lfStill', 0.16]],
  at(v, s) { return { dx: -16 * LIFE.eo(s, 0.12, 0.45) }; },          // ploughed along on its chin
  cues: [[0.14, (V, v, t) => { Sfx.play('tkScrape'); Fx.dust({ x: v.x - 44, y: v.u.y, dir: -1, n: 6, t0: t }); }],
    [0.72, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.x + 14, y: v.u.y, dir: 1, n: 6, t0: t }); LIFE.shake(V, t, 1.5, 0.2); }],
    [1.06, (V, v, t) => { Sfx.play('hoof'); Fx.dust({ x: v.x + 34, y: v.u.y, dir: -1, n: 3, t0: t }); }], [1.34, (V, v, t) => { Sfx.play('hoof'); Fx.dust({ x: v.x + 34, y: v.u.y, dir: -1, n: 3, t0: t }); }]],
};

// (plan 30, the life pass) its own numbers: blunt and bold, bristly brown
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.tusker = {
  slant: 0.02, bold: true, line: '#140a04', drop: '#4a2a12',
  fill: ['#fff4e4', '#e8cca4', '#c0905a', '#8a5a2c', '#3c2410'],
};
