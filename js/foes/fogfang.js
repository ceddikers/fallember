'use strict';
// Fogfang (area 1 act 2): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// "Grey wolves that come in threes and fade into the mist. High Evasion; the duelist's Marks pin them. One howls and
// the others go first." A big lean wolf, near-black grey, its hackles a ragged ruff, its long tail fraying into
// fog. One accent: pale sea-green eyes (and the glow in the fog it fades into). Three stand together, so each is a
// pack member's size: longer than the hero is tall, its back at his chest.
//
// Its own skeleton, for a wolf (not the stag's): a level back on long legs, the forelegs nearly straight from the
// elbow with a soft wrist, the hind legs angled at the stifle and hock; the neck carried low and forward; the head a
// skull and a long muzzle with a jaw that opens. It runs on its own strides (art.stride). When it leaps, the legs
// leave the floor and reach out with the body (air), forelegs forward, hind legs trailing.
// Built facing right (x forward, y down) and mirrored as it is drawn.
//
// Pose channels (as the stag's, js/foes/stag.js, where they share a name):
//   adv bk fl   the strike place, behind the target, turned to face right (the view's)
//   bx  body forward over its feet     crouch  down (build units)      lean  nose down (deg, about the hips)
//   lift  the whole body up off the floor (a leap)                     air  0..1 the legs leave the floor
//   neck  deg above forward (world)    head  deg, nose above forward   mouth  0..1 the jaw open
//   ear  0..1 laid back   hackle  0..1 the ruff raised   tail  deg up from hanging   sit  0..1 on its haunches
//   go run  striding / galloping       fx hx  front / hind paws planted forward      paw  near forepaw lifted
//   mist  0..1 gone into the mist      yaw hyaw breath tilt gait drag

const FF_PAL = {
  hide: [['#0a0c0f', '#14181d', '#1f242b', '#2d343d', '#414a55', '#5f6a77', '#8a96a3'], 'body', 1],
  low: [['#050608', '#0b0d10', '#13161a', '#1e2228', '#2c3139'], 'body', 1],
  pad: [['#030304', '#08090b', '#121418', '#1e2126'], 'body', 6],
  nose: [['#030304', '#0a0b0d', '#15171b', '#252830'], 'body', 5],
  mouth: [['#0a0406', '#1c0a0e', '#3a161a', '#5a2428'], 'body', 9],
  fang: [['#4a4640', '#8c8678', '#c8c2b0', '#eee8d8', '#ffffff'], 'bone', 6],
};
const FF = {
  tilt: 0.5, S: 1.15, pal: FF_PAL, light: { eye: '#6dffc0', glow: '#2fe0a0' },
  coat: FF_PAL.hide[0].map(PK),
  ruff: ['#0e1115', '#1a1e24', '#2c323b', '#46505b', '#6e7a87', '#9aa6b2', '#c4ced8'].map(PK),
  mistTint: '#c8d6e4',
  // its mist: a cooler, greyer body than the stag's, the green of its eyes in the thick of it
  mistPal: [[0.92, '#d0dce6', 0.55], [0.68, '#a8b8c8', 0.44], [0.46, '#7f93a6', 0.32], [0.28, '#5c7082', 0.2]],
};

// ---------------------------------------------------------------- poses
const FF_BASE = { adv: 0, bk: 0, fl: 0, bx: 0, crouch: 0, lean: 0, lift: 0, air: 0, neck: 30, head: -14, mouth: 0, ear: 0, hackle: 0, tail: 18, sit: 0, go: 0, run: 0, fx: 0, hx: 0, paw: 0, mist: 0, yaw: 8, hyaw: 0, breath: 0, tilt: 0, gait: 0,
  // (Pack Relay) dz: set back up the field (the view's); rel rx ry: a packmate's place, set by its own state hook (rel 0 at
  // home, 1 at the target plus rx reach-lengths toward its strike place and ry pixels down the field)
  dz: 0, rel: 0, rx: 0, ry: 0 };
const ffPose = o => Object.assign({}, FF_BASE, o);
const FF_POSES = {
  idle: ffPose({}),
  home: ffPose({}),
  // ---- loping over, and pulling up low in front of him
  lope1: ffPose({ adv: 0.25, go: 1, run: 1, yaw: 0, lean: 3, crouch: 1, neck: 14, head: -20, ear: 0.6, hackle: 0.4, tail: 30 }),
  lope2: ffPose({ adv: 0.86, go: 1, run: 1, yaw: 0, lean: 4, crouch: 1.5, neck: 10, head: -24, ear: 0.8, hackle: 0.6, tail: 34 }),
  crouchIn: ffPose({ adv: 1, yaw: 0, lean: 2, crouch: 3, bx: -3, neck: 12, head: -20, ear: 1, hackle: 1, tail: 30, fx: 1, mouth: 0.2 }),
  // ---- Snap: a quick nip low at his legs, another at his middle, a gather, and a lunging tearing bite that
  // drags its whole body back with it
  snapCock: ffPose({ adv: 1, yaw: 0, lean: -2, crouch: 4, bx: -4, neck: 18, head: -6, ear: 1, hackle: 1, tail: 34, mouth: 0.7, fx: 1 }),
  snap1: ffPose({ adv: 1, yaw: 0, lean: 8, crouch: 3, bx: 5, neck: 0, head: -30, ear: 1, hackle: 1, tail: 40, mouth: 0.1, fx: 3 }),
  snap1F: ffPose({ adv: 1, yaw: 0, lean: 4, crouch: 3, bx: 2, neck: 10, head: -16, ear: 1, hackle: 1, tail: 36, mouth: 0.5, fx: 3 }),
  snapCock2: ffPose({ adv: 1, yaw: 0, lean: -1, crouch: 3, bx: -2, neck: 22, head: 0, ear: 1, hackle: 1, tail: 34, mouth: 0.8, fx: 3 }),
  snap2: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 1, bx: 6, neck: 16, head: -10, ear: 1, hackle: 1, tail: 44, mouth: 0.1, fx: 5 }),
  snap2F: ffPose({ adv: 1, yaw: 0, lean: 2, crouch: 2, bx: 3, neck: 20, head: -6, ear: 1, hackle: 1, tail: 38, mouth: 0.3, fx: 5 }),
  tearGather: ffPose({ adv: 1, yaw: 0, lean: -4, crouch: 6, sit: 0.4, bx: -7, neck: 20, head: -4, ear: 1, hackle: 1, tail: 20, mouth: 0.9, fx: 3, hx: -1 }),
  tearIn: ffPose({ adv: 1, yaw: 0, lean: 8, crouch: 2, bx: 7, neck: 10, head: -18, ear: 1, hackle: 1, tail: 46, mouth: 0.9, fx: 6 }),
  tear: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 2, bx: 9, neck: 6, head: -22, ear: 1, hackle: 1, tail: 50, mouth: 0.05, fx: 7 }),
  // (the tear: jaws shut on him, it throws its weight back and wrenches its head aside)
  tearF: ffPose({ adv: 1, yaw: 0, lean: -6, crouch: 5, sit: 0.5, bx: -2, neck: 18, head: -26, hyaw: -30, ear: 1, hackle: 1, tail: 30, mouth: 0.1, fx: 5, hx: -2 }),
  // backing off, turning, loping home with its back to him
  backOff: ffPose({ adv: 0.9, yaw: 0, lean: 0, crouch: 2, bx: -2, neck: 22, head: -10, ear: 0.6, hackle: 0.6, tail: 20, mouth: 0.2 }),
  turn: ffPose({ adv: 0.82, yaw: 180, lean: 2, crouch: 1, neck: 24, head: -12, ear: 0.4, hackle: 0.4, tail: 26 }),
  lopeHome: ffPose({ adv: 0.15, yaw: 180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
  // ---- Lunge: it creeps in belly-low, head level with its back, eyes on him; coils; and leaps at his throat
  // from far off, the whole body in the air behind the jaws; it bowls him over and lands past its strike place
  stalk0: ffPose({ adv: 0.08, yaw: 0, go: 0.6, lean: 2, crouch: 5, neck: 2, head: -10, ear: 0.9, hackle: 1, tail: 0, mouth: 0.15 }),
  stalk1: ffPose({ adv: 0.42, yaw: 0, go: 0.6, lean: 2, crouch: 6, neck: 0, head: -10, ear: 1, hackle: 1, tail: -4, mouth: 0.2 }),
  coil: ffPose({ adv: 0.44, yaw: 0, lean: -3, crouch: 8, sit: 0.6, bx: -6, neck: 10, head: -4, ear: 1, hackle: 1, tail: 10, mouth: 0.3, hx: -1 }),
  leap0: ffPose({ adv: 0.5, yaw: 0, lean: -16, crouch: 0, lift: 5, air: 0.5, bx: 4, neck: 26, head: 6, ear: 1, hackle: 1, tail: 30, mouth: 0.9 }),
  leapAir: ffPose({ adv: 0.9, yaw: 0, lean: 0, lift: 9, air: 1, bx: 6, neck: 18, head: 4, ear: 1, hackle: 1, tail: 36, mouth: 1 }),
  leapBite: ffPose({ adv: 1, yaw: 0, lean: 12, lift: 3, air: 1, bx: 6, neck: -6, head: -30, ear: 1, hackle: 1, tail: 44, mouth: 0.05 }),
  leapLand: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 5, air: 0, bx: 0, fx: 3, neck: 8, head: -20, ear: 1, hackle: 1, tail: 30, mouth: 0.1 }),
  // (worrying: the head shaken side to side, jaws still shut)
  worry: ffPose({ adv: 1, yaw: 0, lean: 4, crouch: 4, bx: 0, fx: 3, neck: 12, head: -16, hyaw: 26, ear: 1, hackle: 1, tail: 24, mouth: 0.1 }),
  // ---- Howl: it sits back, the muzzle climbs to the sky, the howl (mist rolls off it; the pack moves sooner);
  // then it drops and darts in for one nip
  howlSit: ffPose({ yaw: 4, lean: -12, crouch: 6, sit: 0.8, bx: -3, neck: 40, head: 0, ear: 0.3, tail: 4, mouth: 0.1 }),
  howlUp: ffPose({ yaw: 4, lean: -24, crouch: 8, sit: 1, bx: -4, neck: 64, head: 44, ear: 0.5, tail: 0, mouth: 0.5 }),
  // (v0.89.1, plan 43) the howl rolls through it: the chest fills and lifts it, the muzzle swings across the sky and back
  howlSwell: ffPose({ yaw: 4, lean: -31, crouch: 4, sit: 1, bx: -6, neck: 76, head: 58, ear: 0.8, tail: 10, mouth: 0.85, hackle: 0.4 }),
  howlRoll: ffPose({ yaw: 7, lean: -23, crouch: 10, sit: 1, bx: -2, neck: 60, head: 46, hyaw: -9, ear: 0.4, tail: -10, mouth: 0.5, hackle: 0.2 }),
  howlHold: ffPose({ yaw: 4, lean: -26, crouch: 8, sit: 1, bx: -4, neck: 70, head: 52, ear: 0.6, tail: -4, mouth: 0.65 }),
  howlDown: ffPose({ yaw: 2, lean: 4, crouch: 4, sit: 0.3, bx: -3, neck: 18, head: -12, ear: 1, hackle: 1, tail: 26, mouth: 0.3 }),
  dart0: ffPose({ adv: 0.12, yaw: 0, go: 1, run: 1, lean: 5, crouch: 2, neck: 8, head: -20, ear: 1, hackle: 1, tail: 40, mouth: 0.4 }),
  dartRun: ffPose({ adv: 0.92, yaw: 0, go: 1, run: 1, lean: 5, crouch: 2, bx: 2, neck: 8, head: -14, ear: 1, hackle: 1, tail: 44, mouth: 0.8 }),
  nip: ffPose({ adv: 1, yaw: 0, lean: 7, crouch: 2, bx: 7, neck: 6, head: -22, ear: 1, hackle: 1, tail: 48, mouth: 0.05, fx: 5 }),
  nipF: ffPose({ adv: 1, yaw: 0, lean: -2, crouch: 3, bx: 0, neck: 20, head: -8, ear: 1, hackle: 1, tail: 34, mouth: 0.3, fx: 3 }),
  // ---- Fog Fangs (its set piece): it sinks into the floor mist and is gone; the mist runs out over the field;
  // from behind him it bites, and is gone; from in front, and gone; at once from behind again; a long wait in the
  // fog; then out of it in front, a leap, and the last bite. It stands at home again as the mist lifts.
  fSink: ffPose({ yaw: 4, lean: 6, crouch: 6, bx: -2, neck: 4, head: -22, ear: 1, hackle: 1, tail: 10, mouth: 0.3 }),
  fGone: ffPose({ yaw: 4, lean: 8, crouch: 7, bx: -2, neck: 2, head: -24, ear: 1, hackle: 1, tail: 8, mouth: 0.3, mist: 1 }),
  fBehind: ffPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: 2, crouch: 6, bx: -5, neck: 12, head: -6, ear: 1, hackle: 1, tail: 20, mouth: 0.9, mist: 1 }),
  fBite0B: ffPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: -2, crouch: 4, bx: -3, neck: 16, head: -2, ear: 1, hackle: 1, tail: 30, mouth: 0.9, mist: 0.1 }),
  fBiteB: ffPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: 8, crouch: 2, bx: 8, neck: 4, head: -24, ear: 1, hackle: 1, tail: 46, mouth: 0.05, fx: 5 }),
  fBiteBF: ffPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: -2, crouch: 4, bx: 2, neck: 16, head: -14, hyaw: 20, ear: 1, hackle: 1, tail: 30, mouth: 0.1, fx: 5, mist: 0.6 }),
  fGoneB: ffPose({ adv: 1, bk: 1, fl: 1, yaw: 0, lean: 2, crouch: 6, bx: 0, neck: 12, head: -14, ear: 1, hackle: 1, tail: 20, mouth: 0.2, fx: 5, mist: 1 }),
  fFront: ffPose({ adv: 1, yaw: 0, lean: 2, crouch: 6, bx: -5, neck: 12, head: -6, ear: 1, hackle: 1, tail: 20, mouth: 0.9, mist: 1 }),
  fBite0: ffPose({ adv: 1, yaw: 0, lean: -2, crouch: 4, bx: -3, neck: 16, head: -2, ear: 1, hackle: 1, tail: 30, mouth: 0.9, mist: 0.1 }),
  fBite: ffPose({ adv: 1, yaw: 0, lean: 8, crouch: 2, bx: 8, neck: 4, head: -24, ear: 1, hackle: 1, tail: 46, mouth: 0.05, fx: 5 }),
  fBiteF: ffPose({ adv: 1, yaw: 0, lean: -2, crouch: 4, bx: 2, neck: 16, head: -14, hyaw: -20, ear: 1, hackle: 1, tail: 30, mouth: 0.1, fx: 5, mist: 0.6 }),
  fGoneF: ffPose({ adv: 1, yaw: 0, lean: 2, crouch: 6, bx: 0, neck: 12, head: -14, ear: 1, hackle: 1, tail: 20, mouth: 0.2, fx: 5, mist: 1 }),
  // the last: it comes up out of the fog further off, coiled, and leaps
  fFar: ffPose({ adv: 0.55, yaw: 0, lean: -2, crouch: 8, sit: 0.5, bx: -5, neck: 10, head: -4, ear: 1, hackle: 1, tail: 10, mouth: 0.4, mist: 1 }),
  fCoil: ffPose({ adv: 0.55, yaw: 0, lean: -3, crouch: 8, sit: 0.6, bx: -6, neck: 12, head: -2, ear: 1, hackle: 1, tail: 12, mouth: 0.6, hx: -1 }),
  fCoil2: ffPose({ adv: 0.53, yaw: 0, lean: 2, crouch: 11, sit: 0.8, bx: -10, neck: 6, head: 2, ear: 1, hackle: 1, tail: 26, mouth: 0.8, hx: -2 }),
  fLeap: ffPose({ adv: 0.8, yaw: 0, lean: -4, lift: 9, air: 1, bx: 6, neck: 22, head: 6, ear: 1, hackle: 1, tail: 36, mouth: 1 }),
  fLast: ffPose({ adv: 1, yaw: 0, lean: 12, lift: 3, air: 1, bx: 6, neck: -6, head: -30, ear: 1, hackle: 1, tail: 46, mouth: 0.05 }),
  fLand: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 5, bx: 0, fx: 3, neck: 8, head: -20, ear: 1, hackle: 1, tail: 30, mouth: 0.1 }),
  fSinkEnd: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 6, bx: 0, fx: 3, neck: 6, head: -22, ear: 0.8, hackle: 0.8, tail: 20, mouth: 0.1, mist: 1 }),
  fHome: ffPose({ adv: 0, yaw: 8, lean: 4, crouch: 4, neck: 14, head: -18, ear: 0.6, hackle: 0.6, tail: 14, mist: 1 }),
  fRise: ffPose({ adv: 0, yaw: 8, lean: 1, crouch: 1, neck: 26, head: -14, ear: 0.3, hackle: 0.3, tail: 18, mist: 0 }),
  // beaten: it sinks onto its side, its head down
  down: ffPose({ yaw: 10, crouch: 11, lean: 4, sit: 1, neck: -4, head: -30, ear: 0.6, hackle: 0, tail: -10, mouth: 0.2 }),
};

// ---------------------------------------------------------------- its skeleton
function ffJoints(p) {
  const S = FF.S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const away = Math.cos((p.yaw || 0) * D2R) < 0, go = clamp(p.go || 0, 0, 1), run = clamp(p.run || 0, 0, 1), air = clamp(p.air || 0, 0, 1);
  const ph = (away ? -1 : 1) * (p.gait || 0) * Math.PI;
  const bob = go * (1 - air) * Math.abs(Math.sin(ph)) * lerp(0.6, 1.8, run);
  // a lope: the back flexes, the body rocking a little over its feet
  const rot = ((p.lean || 0) + go * run * (1 - air) * Math.sin(ph * 2 + 0.6) * 5) * D2R, c = Math.cos(rot), s = Math.sin(rot);
  const hip = { x: -12 + (p.bx || 0), y: -24 + (p.crouch || 0) + bob - (p.lift || 0) };
  const B = (x, y) => { const dx = x + 12, dy = y + 24; return { x: hip.x + dx * c - dy * s, y: hip.y + dx * s + dy * c }; };
  // the neck from the withers, aimed in the world; the head on it
  const N0 = B(10, -27.5), na = (p.neck || 0) * D2R, NL = 7.5;
  const N1 = { x: N0.x + Math.cos(na) * NL, y: N0.y - Math.sin(na) * NL };
  const ha = (p.head || 0) * D2R, hc = Math.cos(ha), hs = Math.sin(ha);
  const H = (x, y) => ({ x: N1.x + x * hc + y * hs, y: N1.y - x * hs + y * hc });
  // the paws: trotting, diagonal pairs; galloping (loping), the pairs together a moment apart
  const A = lerp(7, 9.5, run) * go, LH = lerp(2.2, 4.5, run) * go;
  const foot = (o, base) => { const f = ph + o; return { x: base + A * Math.sin(f), y: -Math.max(0, Math.cos(f)) * LH }; };
  const fx = p.fx || 0, hx = p.hx || 0;
  const paws = {
    hindN: foot(0, -12.5 + hx), hindF: foot(lerp(Math.PI, 0.5, run), -10 + hx),
    frontN: foot(lerp(Math.PI, Math.PI + 0.1, run), 10 + fx), frontF: foot(lerp(0, Math.PI - 0.45, run), 12.5 + fx),
  };
  // in the air the legs go with the body: forelegs reaching forward, hind legs trailing out behind
  const inAir = (q, rel) => (air > 0 ? { x: lerp(q.x, rel.x, air), y: lerp(q.y, rel.y, air) } : q);
  paws.frontN = inAir(paws.frontN, B(22, -15)); paws.frontF = inAir(paws.frontF, B(20, -17));
  paws.hindN = inAir(paws.hindN, B(-25, -17)); paws.hindF = inAir(paws.hindF, B(-23, -15));
  // a foreleg: the elbow tucked to the chest, the forearm, the wrist soft (bending back as the paw lifts)
  const front = (pw, lift) => {
    const sh = B(9, -25), el = B(9.5, -18.5);
    let paw = lift > 0 ? { x: lerp(pw.x, pw.x + 4, lift), y: lerp(pw.y, -6, lift) } : pw;
    const L = sgIK(el, { x: paw.x - 0.8, y: paw.y - 1.8 }, 9, 7.6, 1);
    paw = { x: L.e.x + 0.8, y: L.e.y + 1.8 };
    return { sh, el, wr: L.k, ft: L.e, paw };
  };
  // a hind leg: from the paw the hock leans back (more sat), then hip to hock in two bones, the stifle forward
  const hind = pw => {
    let paw = pw, ft = { x: paw.x - 0.6, y: paw.y - 1.6 };
    const ca = (16 + 40 * (p.sit || 0)) * D2R;
    let hock = { x: ft.x - Math.sin(ca) * 6.2, y: ft.y - Math.cos(ca) * 6.2 };
    const L = sgIK(hip, hock, 9.8, 9.2, 1);
    const ox = L.e.x - hock.x, oy = L.e.y - hock.y;
    if (ox || oy) { hock = L.e; ft = { x: ft.x + ox, y: ft.y + oy }; paw = { x: paw.x + ox, y: paw.y + oy }; }
    return { hip, st: L.k, hock, ft, paw };
  };
  const legs = { hindF: hind(paws.hindF), hindN: hind(paws.hindN), frontF: front(paws.frontF, 0), frontN: front(paws.frontN, p.paw || 0) };
  return { S, T, B, H, N0, N1, rot, hip, legs, ph };
}
// where its parts are on the screen (from its feet, facing left): the jaws, the nose, the near forepaw, the chest,
// the tail's tip
function ffPoints(p) {
  const J = ffJoints(p), at = q => J.T(q);
  return { jaw: at(J.H(7, 2.4)), nose: at(J.H(9.5, 1.4)), paw: at(J.legs.frontN.paw), chest: at(J.B(12, -22)), tail: at(J.B(-31, -15)), head: at(J.H(0, -1)) };
}

// ---------------------------------------------------------------- drawing
function ffDraw(p, st, o = {}) {
  const J = ffJoints(p), { S, T, B, H } = J;
  const K = scStart(st, FF, [-80, -95, 80, 16], 0, p.yaw || 0), M = scM();
  const P = scPoint(T, FF.tilt), PH = scHead(T, FF.tilt, J.N1, p.hyaw || 0), br = 1 + 0.05 * (p.breath || 0);
  const rc = Math.cos(J.rot), rs = Math.sin(J.rot);
  const rh = (x, y, u) => { const dx = -x, dy = -u, X = dx * rc - dy * rs, Y = dx * rs + dy * rc; return { x: -X, y, u: -Y }; };
  const dg = clamp(p.drag || 0, -12, 12);
  const ds = Math.cos((p.yaw || 0) * D2R) < 0 ? -1 : 1;
  const onSide = (F, q, d) => { const r = F(q, d * ds); r.u += (r.y - d * ds) * FF.tilt; return r; };
  const PD = (q, d = 0) => onSide(P, q, d), PHD = (q, d = 0) => onSide(PH, q, d);
  const hairD = (q, v, ...a) => M.hair(q, { x: v.x, y: v.y * ds, u: v.u }, ...a);
  const hk = clamp(p.hackle || 0, 0, 1);

  // ---- legs, the far pair first: dark, long, lean
  const foreleg = (L, d) => {
    M.mass(P(L.sh, d), P(L.el, d), 3.3 * S, 2.3 * S, 'hide');
    M.mass(P(L.el, d), P(L.wr, d), 1.7 * S, 1.15 * S, 'low');
    M.mass(P(L.wr, d), P(L.ft, d), 1.05 * S, 1 * S, 'low');
    M.mass(P(L.ft, d), P(L.paw, d), 1.25 * S, 1.35 * S, 'pad', 1.2);
  };
  const hindleg = (L, d) => {
    M.mass(P(L.hip, d), P(L.st, d), 4.6 * S, 2.8 * S, 'hide');
    M.mass(P(L.st, d), P(L.hock, d), 2.2 * S, 1.2 * S, 'low');
    M.mass(P(L.hock, d), P(L.ft, d), 1.05 * S, 1 * S, 'low');
    M.mass(P(L.ft, d), P(L.paw, d), 1.25 * S, 1.35 * S, 'pad', 1.2);
  };
  hindleg(J.legs.hindF, -3.5); foreleg(J.legs.frontF, -3.5);
  hindleg(J.legs.hindN, 3.5); foreleg(J.legs.frontN, 3.5);

  // ---- the body: a narrow haunch, a tucked waist, a deep chest, the shoulders high
  M.mass(P(B(-13, -24.5)), P(B(-4, -24)), 4.4 * S, 3.5 * S * br, 'hide');
  M.mass(P(B(-4, -24)), P(B(8, -23.5)), 3.5 * S * br, 5 * S * br, 'hide');
  M.mass(P(B(6, -26.5)), P(B(10, -27)), 3.8 * S, 3.8 * S, 'hide');
  M.mass(P(B(-3, -21), 1.5), P(B(9, -19.5), 1.5), 1.6 * S, 2.8 * S, 'low');
  // the tail: long and full, hanging, raised when it means it, swinging after the body
  const ta = (clamp((p.tail || 0) + dg * 3, -30, 80) - 62) * D2R, tb = { x: -Math.cos(ta), y: Math.sin(ta) };
  const t0 = B(-16.5, -26), t1 = { x: t0.x + tb.x * 6, y: t0.y - tb.y * 6 + 1 }, t2 = { x: t1.x + tb.x * 6 - 0.5, y: t1.y - tb.y * 6 + 2.5 };
  M.mass(P(t0), P(t1), 1.8 * S, 2.6 * S, 'hide');
  M.mass(P(t1), P(t2), 2.6 * S, 1.5 * S, 'hide');

  // ---- the neck, thick with the ruff, and the head: a broad skull, a long muzzle, the jaw that opens
  M.mass(P(J.N0), P(J.N1), 5 * S, 3.6 * S, 'hide');
  M.ball(PH(H(0, 0)), 3.9 * S, 'hide');
  M.mass(PH(H(1.5, 0.4)), PH(H(8.5, 1.4)), 2.5 * S, 1.45 * S, 'hide');
  M.ball(PH(H(9.2, 1.1)), 1.15 * S, 'nose');
  const mo = clamp(p.mouth || 0, 0, 1), ja = mo * 0.75;
  const jw = k => H(1.5 + Math.cos(ja) * 7.6 * k, 2.4 + Math.sin(ja) * 7.6 * k);
  M.mass(PH(jw(0)), PH(jw(1)), 1.7 * S, 1 * S, 'hide');
  if (mo > 0.08) M.mass(PH(H(2.5, 2.2), -0.6), PH(H(7, 2.6 + mo * 2.4), -0.6), 1.3 * S, 1.1 * S, 'mouth', 0);
  // ears: tall and pointed, laid back when it means it
  const ear = clamp((p.ear || 0) + Math.abs(dg) * 0.05, 0, 1.3);
  for (const d of [-2, 2]) M.mass(PH(H(-0.5, -3), d), PH(H(-2 - ear * 3.5, -9 + ear * 4.4), d * 1.3), 1.9 * S, 0.4 * S, 'hide');
  // fangs, showing as the jaw comes open (and a little in a snarl)
  const fangs = mo > 0.12;
  if (fangs) {
    M.horn(PH(H(7.2, 2.2), 1.2), { x: 0, y: 0, u: -1 }, { x: 0.2, y: 0, u: -1 }, 2 * S, 0.55 * S, 'fang', 2);
    const lt = jw(0.9);
    M.horn(PH(lt, 1.2), { x: 0, y: 0, u: 1 }, { x: -0.2, y: 0, u: 1 }, 1.6 * S, 0.5 * S, 'fang', 2);
  }
  M.flush();

  // ---- details: the eye (its one colour), the nose, the coat in dense strokes laid back along it
  const eyeA = (o.angry || hk > 0.5 ? 0.9 : 0.7) * (1 - clamp(p.mist || 0, 0, 1));
  // the coat: short strokes laid back along the body, lit on the back, nearly black underneath
  for (let i = 0; i < 120; i++) {
    const x = -18 + hash2(i, 1, 31) * 30, y = -30 + hash2(i, 2, 31) * 10, hi = clamp((-y - 20) / 10, 0, 1);
    hairD(PD(B(x, y), 4 + hash2(i, 3, 31) * 3), rh(0.9, 0.2, -0.3 - (1 - hi) * 0.4), (2 + hash2(i, 4, 31) * 2) * S, FF.coat, 0.15 + hi * 0.6 + (hash2(i, 5, 31) - 0.5) * 0.2, 1, 0.02, 2.5);
  }
  // the ruff and hackles: long ragged hair over the neck, the shoulders and along the spine, standing up when it
  // means it (its broken outline)
  for (let i = 0; i < 64; i++) {
    const k = hash2(i, 1, 33), q0 = { x: lerp(J.N1.x - 1, J.N0.x - 2, k) + (hash2(i, 2, 33) - 0.5) * 4, y: lerp(J.N1.y - 1, J.N0.y - 1, k) + (hash2(i, 3, 33) - 0.5) * 4 };
    const up = 0.35 + hk * 0.55;
    hairD(PD(q0, 2 + hash2(i, 4, 33) * 4), rh(-0.85 + dg * 0.03, 0.2, up + hash2(i, 7, 33) * 0.3), (3 + hash2(i, 5, 33) * 3 + hk * 1.5) * S, FF.ruff, 0.3 + hash2(i, 6, 33) * 0.6, i % 3 ? 1 : 2, 0.03, 2.5);
  }
  for (let i = 0; i < 26; i++) {
    const x = lerp(8, -12, i / 25) + (hash2(i, 1, 34) - 0.5) * 2;
    hairD(PD(B(x, -28.5 + Math.abs(x + 2) * 0.03), 2 + hash2(i, 2, 34) * 2), rh(-0.8, 0.1, 0.3 + hk * 0.6 * (1 - i / 30)), (2 + hk * 2.5 * (1 - i / 30) + hash2(i, 3, 34)) * S, FF.ruff, 0.35 + hash2(i, 4, 34) * 0.5, 1, 0.02, 2.5);
  }
  // the throat fringe and the belly: long hair hanging down
  for (let i = 0; i < 26; i++) {
    const k = i / 25, x = lerp(J.N1.x + 1, J.N0.x + 3, k), y = lerp(J.N1.y + 3, J.N0.y + 6, k);
    hairD(PD({ x: x + (hash2(i, 1, 35) - 0.5) * 2, y }, 1 + hash2(i, 2, 35) * 3), { x: 0.1 + dg * 0.04, y: 0.1, u: -1 }, (2.5 + hash2(i, 3, 35) * 2.5) * S, FF.ruff, 0.15 + hash2(i, 4, 35) * 0.4, 1, 0.03, 2.5);
  }
  for (let i = 0; i <= 10; i++) hairD(PD(B(lerp(-6, 8, i / 10), -17.8), 4), rh(0.25, 0.2, -1), (1.2 + hash2(i, 7, 36) * 1.6) * S, FF.coat, 0.12 + hash2(i, 8, 36) * 0.2, 1, 0, 2);
  // the tail's brush: long strokes along it, frayed at the tip
  for (let i = 0; i < 40; i++) {
    const k = hash2(i, 1, 37), q0 = k < 0.5 ? { x: lerp(t0.x, t1.x, k * 2), y: lerp(t0.y, t1.y, k * 2) } : { x: lerp(t1.x, t2.x, k * 2 - 1), y: lerp(t1.y, t2.y, k * 2 - 1) };
    const v = { x: tb.x * 0.9 * (k < 0.5 ? 1 : 0.8) + dg * 0.04, y: (hash2(i, 2, 37) - 0.5) * 0.4, u: tb.y * 0.9 - 0.25 };
    hairD(PD({ x: q0.x + (hash2(i, 3, 37) - 0.5) * 2.5, y: q0.y + (hash2(i, 4, 37) - 0.5) * 2.5 }, (hash2(i, 5, 37) - 0.5) * 4), v, (2.5 + k * 3) * S, FF.ruff, 0.25 + hash2(i, 6, 37) * 0.55 * (1 - k * 0.3), 1, 0.03, 2.5);
  }
  // the eye last, so no stroke of the ruff covers it
  M.eye(PHD(H(3.6, -0.9), 5.2), { x: -0.2, y: ds, u: 0.1 }, 2, 4, eyeA);
  // a nostril; the lip line
  M.dot(PHD(H(9.4, 0.6), 1.2), K.R.nose[0]);
  if (fangs) M.line(PH(H(2.5, 2.2), 1.3), PH(H(7.5, 2.2), 1.3), K.R.mouth[2], 1.6, true);

  const mist = clamp(p.mist || 0, 0, 1);
  if (mist > 0.02) {
    sgDissolve(mist, FF.mistTint, 43);
    for (const g of st.glow) g.a *= 1 - mist;
    sprKeep(st, false, o.tint, '#d0e6f0');
  } else sprKeep(st, true, o.tint, '#d0e6f0');
}

// ---------------------------------------------------------------- the art
ART.fogfang = {
  rest: 'idle', facing: 'left', poses: FF_POSES,
  hitY: 26, hitX: 22, front: 18, wide: 40, face: { x: -24, y: -38 }, mass: 1,
  stride: 22, stepSfx: 'ffPad',
  shoulder: p => ({ x: -10, y: -Math.round(31 - (p.crouch || 0)) }),
  // struck: the head snapped up and back, its weight thrown onto its haunches, ears flat, the ruff up, the jaws
  // open on a yelp; a blow from above drives it flat
  hurt: h => (h.down ? { lean: 8, crouch: 6, neck: 0, head: -30, ear: 1, hackle: 1, tail: 0, mouth: 0.4 }
    : { lean: -12, crouch: 3, sit: 0.5, bx: -4, neck: 44, head: 20, ear: 1, hackle: 1, tail: 50, hyaw: -20, mouth: 0.7 }),
  // Standing by: quick shallow breaths, the head low and level, eyes on the party, the weight shifting from paw
  // to paw. Its own quirk: every so often it drops its head lower, the lip curls back off the fangs and the hackles
  // rise in a silent snarl, ears flat, then it settles; and the fog it is made of curls off its back and tail
  // (idleFx). The three of a pack never move together (id). Aimed at by the player, it snarls and holds it.
  idle(p, t, id, c) {
    // (smoothing: on its own clock, not stepped twelve times a second; the breath lifts the back in a curve, not a click)
    const q = t + id * 3.7, cyc = P => q % P;
    p.breath = Math.sin(q * 5.2);
    p.head += Math.sin(q * 1.1) * 3; p.neck += Math.sin(q * 0.8 + 1) * 2;
    p.crouch += 0.25 + 0.25 * Math.sin(q * 5.2);
    // the weight shifts: a forepaw lifted and set down again
    const sh = cyc(6.3);
    if (sh > 4 && sh < 4.7) p.paw = Math.sin((sh - 4) / 0.7 * Math.PI) * 0.6;
    // an ear turns back and forward
    const es = Math.floor(q / 2.3);
    if (hash2(es, id, 71) < 0.6) p.ear += bump(q - es * 2.3, hash2(es, id, 72) * 1.5, 0.2) * 0.9;
    // the tail swings slowly
    p.tail += Math.sin(q * 1.3 + id) * 8;
    // the snarl
    const sn = cyc(8.3);
    if (sn < 2.4) {
      const k = smooth(clamp(sn / 0.35, 0, 1)) * (1 - smooth(clamp((sn - 1.9) / 0.5, 0, 1)));
      p.neck -= 14 * k; p.head -= 8 * k; p.lean += 3 * k; p.crouch += 1.5 * k; p.ear = Math.max(p.ear, k); p.hackle = Math.max(p.hackle, k); p.mouth = Math.max(p.mouth, 0.28 * k + Math.sin(q * 30) * 0.03 * k * k);
    }
    if (c.aimed) { p.neck = 12; p.head = -18; p.ear = 1; p.hackle = 1; p.mouth = 0.3; p.crouch += 2; p.lean += 2; p.hyaw = 0; }
  },
  // the fog curling off its back and tail as it stands
  idleFx(v, t) {
    const slot = Math.floor(t / 1.3 + v.u.id * 0.37);
    if (slot !== v.ffSlot) {
      if (v.ffSlot !== undefined && !(v.p && v.p.mist > 0.5)) {
        const e = ffPoints(v.p || FF_POSES.idle), fl = v.flip ? -1 : 1, s = hash2(slot, v.u.id, 73);
        const at = s < 0.5 ? e.tail : { x: lerp(e.tail.x, e.chest.x, 0.4), y: e.chest.y - 8 };
        Fx.kind('ffMist', { x: v.x + at.x * fl, y: v.y + at.y + 4, ground: v.y + 1, w: 7 + s * 4, h: 6, n: 4, life: 2.2, grow: 0.5, hold: 0.3, rise: 4, drift: (s < 0.5 ? 6 : 2) * fl, dens: 0.75, t0: t, seed: slot * 5 + v.u.id });
      }
      v.ffSlot = slot;
    }
  },
  draw: ffDraw,
};

// ---------------------------------------------------------------- effects
// Its mist: the stag's body of mist (js/foes/stag.js), in its own greyer bands.
const FF_MIST_RGBA = blazePal(FF.mistPal);
FX_KINDS.ffMist = function (q, e, u, dt, t) { if (!e.pal) e.pal = FF_MIST_RGBA; return FX_KINDS.sgMist(q, e, u, dt, t); };
// Fog running out low over the floor toward him: a long flat bank that rolls forward from x0 to x1 in dur.
function ffBank(x0, x1, y, t0, o = {}) {
  const n = o.n || 5, dir = Math.sign(x1 - x0) || 1;
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), at = t0 + k * (o.dur || 0.5);
    Fx.kind('ffMist', { x: lerp(x0, x1, k), y: y + 1, w: 20 + 8 * hash2(i, 3, o.seed || 1), h: 10 + 4 * hash2(i, 4, o.seed || 1), n: 6, life: (o.life || 2.4) - k * 0.4, grow: 0.3, hold: 0.45, rise: 1.5, drift: dir * 8, dens: o.dens || 0.95, t0: at, seed: (o.seed || 1) * 13 + i });
  }
}
// Tufts of grey fur knocked off by a blow (the stag's, in its colours)
ART.fogfang.hitFx = function (v, t, dir, k, c) {
  Fx.kind('sgTuft', { x: c.x + dir * 4, y: c.y - 2, dir, n: Math.round(3 + 5 * k), floorY: v.y + 1, life: 1.4, t0: t, tones: ['#9aa6b2', '#46505b', '#1a1e24'] });
  Fx.kind('ffMist', { x: c.x + dir * 3, y: c.y + 4, w: 6, h: 4, n: 3, life: 0.7, grow: 0.1, hold: 0.25, rise: 5, drift: dir * 14, dens: 0.55 * k + 0.2, t0: t, seed: Math.floor(t * 89) });
};
// ---------------------------------------------------------------- effects timed to its moves
const FF_COLD = [150, 230, 210];
ART.fogfang.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), strike = V.strikeAt(a), P = ART.fogfang.poses, t0 = a.t0;
  const mist = (key, at, o) => { if (due(key, at)) Fx.kind('ffMist', Object.assign({ t0: at, seed: (Math.round(at * 37) + key.length * 5) | 0 }, o)); };
  const behindX = strike.x + 2 * (a.target.x - strike.x);
  const bite = (key, at, x, k) => {
    if (!due(key, at)) return;
    Sfx.play('ffSnap', at - t, k);
  };
  if (a.id === 'ffSnap') {
    if (due('gr', t0 + 0.05)) Sfx.play('ffGrowl', t0 + 0.05 - t);
    a.blows.forEach((b, i) => bite('b' + i, b.L, tv.x, i));
    const b3 = a.blows[2];
    if (b3 && due('tear', b3.L)) { V.shake = { t0: b3.L, amp: 2, dir: -1 }; Fx.dust({ x: av.x + 8, y: a.actor.y, dir: -1, n: 4, t0: b3.L + 0.1 }); }
  }
  if (a.id === 'ffLunge') {
    if (due('gr', t0 + 0.2)) Sfx.play('ffGrowl', t0 + 0.2 - t);
    const b = a.blows[0];
    if (b && due('push', b.L - 0.32)) { Sfx.play('ffLeap', b.L - 0.32 - t); Fx.dust({ x: av.x + 10, y: a.actor.y, dir: 1, n: 6, t0: b.L - 0.32 }); mist('pm', b.L - 0.32, { x: av.x + 6, y: a.actor.y + 1, w: 12, h: 5, n: 4, life: 1.2, grow: 0.15, hold: 0.3, rise: 2, drift: 12, dens: 0.6 }); }
    if (b && due('hit', b.L)) { Sfx.play('ffSnap', b.L - t, 3); Sfx.play('ffThud', b.L - t); V.shake = { t0: b.L, amp: 3, dir: -1 }; V.lights.push({ x: tv.x + 4, y: tv.y - 20, r: 36, col: FF_COLD, a: 0.2, t0: b.L, life: 0.14 }); }
    if (b && due('land', b.L + 0.2)) { Sfx.play('ffPad', b.L + 0.2 - t); Fx.dust({ x: av.x, y: a.actor.y, dir: -1, n: 6, t0: b.L + 0.2 }); }
  }
  if (a.id === 'ffHowl') {
    const b = a.blows[0];
    if (due('howl', t0 + 0.55)) {
      Sfx.play('ffHowl', t0 + 0.55 - t);
      const e = ffPoints(P.howlUp), fl = av.flip ? -1 : 1;
      // the howl, seen: its breath goes up out of the raised jaws in slow puffs of fog (one body each, never rings or specks)
      for (let i = 0; i < 3; i++) Fx.kind('ffMist', { x: a.actor.x + e.nose.x * fl, y: a.actor.y + e.nose.y + 2, ground: a.actor.y + 1, w: 8 + i * 3, h: 7, n: 4, life: 1.7, grow: 0.35, hold: 0.35, rise: 14, drift: -6 * fl, dens: 1, t0: t0 + 0.62 + i * 0.3, seed: 40 + i });
      V.lights.push({ x: a.actor.x, y: a.actor.y - 30, r: 46, col: FF_COLD, a: 0.18, t0: t0 + 0.6, life: 1.1, grow: true });
    }
    // its breath goes out as fog over the floor, toward the pack and the party
    if (due('fog', t0 + 0.8)) ffBank(a.actor.x - 6, a.actor.x - 60, a.actor.y, t0 + 0.8, { n: 4, dur: 0.6, life: 2.2, dens: 0.9, seed: 3 });
    if (b && due('nip', b.L)) Sfx.play('ffSnap', b.L - t, 1);
  }
  // Pack Relay: a growl and the pack's yips as each sets off; fog trailing low behind whoever runs; each bite two pale
  // jaws snapping shut from the side it comes from, the snaps climbing in pitch; the leap's push-off; and at the last,
  // the fog they trailed closing round him in a ring
  if (a.id === 'ffRelay' || a.id === 'ffRelay1') {
    const pk = ffPackOf(a), n = a.id === 'ffRelay1' ? 1 : pk.n;
    if (due('gr', t0 + 0.06)) Sfx.play('ffGrowl', t0 + 0.06 - t);
    if (n >= 2 && due('yB', t0 + 0.5)) Sfx.play('ffYip', t0 + 0.5 - t, 0);
    if (n >= 3 && due('yC', t0 + 0.7)) Sfx.play('ffYip', t0 + 0.7 - t, 1);
    if (av.p && (av.p.go || 0) > 0.5 && t - (a.ffMt || -9) > 0.09) { a.ffMt = t; Fx.kind('ffMist', { x: av.x, y: av.y + 1, w: 10, h: 5, n: 3, life: 0.9, grow: 0.15, hold: 0.3, rise: 2, drift: 0, dens: 0.5, t0: t, seed: Math.floor(t * 61) | 0 }); }
    // where each bite comes from: f front, b behind, l low in front, u from above (the leap)
    const sides = n === 1 ? ['f', 'b'] : n === 2 ? ['f', 'b', 'l', 'b'] : ['f', 'b', 'l', 'u'];
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const sd = sides[i], last = i === a.blows.length - 1 && n > 1, bd = sd === 'b' ? -dir : dir;
      const px = tv.x + dir * (sd === 'b' ? -6 : 8), py = tv.y - (sd === 'l' ? 14 : sd === 'u' ? 24 : 20);
      if (last && due('push', b.L - 0.3)) Sfx.play('ffLeap', b.L - 0.3 - t);
      if (!due('bite' + i, b.L)) return;
      Sfx.play('ffSnap', b.L - t, last ? 3 : i);
      Fx.kind('ffFangs', { x: px, y: py, dir: -bd, k: last ? 1.4 : 1, t0: b.L, life: last ? 0.34 : 0.24, seed: 5 + i * 13 });
      V.lights.push({ x: px, y: py, r: last ? 40 : 22, col: FF_COLD, a: last ? 0.24 : 0.12, t0: b.L, life: last ? 0.16 : 0.1 });
      if (last || (n === 1 && i === 1)) { Sfx.play('ffThud', b.L - t); V.shake = { t0: b.L, amp: last ? 3 : 2, dir: -bd }; }
      if (last) for (let j = 0; j < 7; j++) {
        const an = j / 7 * TAU + 0.3, x = tv.x + Math.cos(an) * 30, y = tv.y + Math.sin(an) * 10;
        mist('ring' + j, b.L + 0.04 + j * 0.03, { x, y: y + 1, w: 16, h: 10, n: 5, life: 1.5, grow: 0.25, hold: 0.4, rise: 3, drift: -Math.cos(an) * 6, dens: 0.85 });
      }
    });
  }
  if (a.id === 'ffFade') {
    const [b1, b2, b3, b4] = a.blows;
    // it sinks into its own fog; the fog runs out over the floor to him and lies there
    if (due('sink', t0 + 0.2)) { Sfx.play('ffGrowl', t0 + 0.2 - t); Sfx.play('sgMist', t0 + 0.35 - t); }
    mist('s0', t0 + 0.3, { x: a.actor.x - 2, y: a.actor.y + 1, w: 26, h: 18, n: 7, life: 1.6, grow: 0.35, hold: 0.45, rise: 3, drift: -3, dens: 1 });
    mist('s1', t0 + 0.45, { x: a.actor.x - 4, y: a.actor.y - 14, ground: a.actor.y + 1, w: 20, h: 16, n: 6, life: 1.3, grow: 0.3, hold: 0.4, rise: 6, drift: -4, dens: 0.9 });
    if (due('bank', t0 + 0.7)) ffBank(a.actor.x - 10, behindX + 14, a.actor.y, t0 + 0.7, { n: 7, dur: 0.5, life: 3.6, dens: 0.75, seed: 7 });
    const out = (key, b, x, d) => {
      if (!b) return;
      mist(key + 'a', b.L - 0.3, { x, y: a.target.y + 1, w: 16, h: 12, n: 5, life: 1, grow: 0.15, hold: 0.35, rise: 4, drift: d * 6, dens: 0.95 });
      bite(key + 'b', b.L, x, b === b4 ? 3 : 0);
      mist(key + 'c', b.L + 0.12, { x: x + d * 4, y: a.target.y + 1, w: 14, h: 12, n: 5, life: 0.9, grow: 0.12, hold: 0.3, rise: 5, drift: d * 8, dens: 0.9 });
    };
    out('m1', b1, behindX, 1); out('m2', b2, strike.x, -1); out('m3', b3, behindX, 1);
    if (b4) {
      const far = lerp(a.actor.x, strike.x, 0.55);
      if (due('lg', b4.L - 0.9)) Sfx.play('ffGrowl', b4.L - 0.9 - t);
      mist('m4a', b4.L - 0.75, { x: far, y: a.target.y + 1, w: 20, h: 14, n: 6, life: 1.2, grow: 0.2, hold: 0.4, rise: 4, drift: 4, dens: 1 });
      if (due('m4l', b4.L - 0.34)) { Sfx.play('ffLeap', b4.L - 0.34 - t); mist('m4p', b4.L - 0.34, { x: far + 4, y: a.target.y + 1, w: 16, h: 6, n: 5, life: 1.2, grow: 0.12, hold: 0.3, rise: 2, drift: 16, dens: 0.8 }); }
      if (due('m4h', b4.L)) { Sfx.play('ffSnap', b4.L - t, 3); Sfx.play('ffThud', b4.L - t); V.shake = { t0: b4.L, amp: 3, dir: -1 }; V.lights.push({ x: tv.x + 4, y: tv.y - 20, r: 40, col: FF_COLD, a: 0.24, t0: b4.L, life: 0.16 }); }
      mist('m4s', b4.L + 0.45, { x: strike.x - 10, y: a.target.y + 1, w: 18, h: 14, n: 6, life: 1.3, grow: 0.2, hold: 0.4, rise: 4, drift: 3, dens: 1 });
      mist('m4r', b4.L + 0.7, { x: a.actor.x - 2, y: a.actor.y + 1, w: 20, h: 16, n: 6, life: 1.4, grow: 0.3, hold: 0.4, rise: 5, drift: -2, dens: 0.95 });
    }
  }
};

// ---------------------------------------------------------------- Pack Relay (plan 19): the pack passes him between them
// The one whose turn it is (A) bites from the front, then springs up the field and coils for the leap. A packmate (B)
// runs round the far side of him and wheels to bite from behind; the third (C) comes in low down the field. Alone, A
// runs round him itself. Their turns are their own (yaw), never a flip.
Object.assign(FF_POSES, {
  prGrowl: ffPose({ yaw: 0, crouch: 2, lean: 2, neck: 14, head: -20, ear: 1, hackle: 1, tail: 24, mouth: 0.3 }),
  prLope1: ffPose({ adv: 0.35, go: 1, run: 1, yaw: 0, lean: 3, crouch: 1, neck: 12, head: -22, ear: 0.8, hackle: 0.8, tail: 34 }),
  prLope2: ffPose({ adv: 0.92, go: 1, run: 1, yaw: 0, lean: 4, crouch: 1.5, neck: 8, head: -24, ear: 1, hackle: 1, tail: 38, mouth: 0.3 }),
  prSet: ffPose({ adv: 1, yaw: 0, lean: 1, crouch: 4, bx: -3, neck: 14, head: -14, ear: 1, hackle: 1, tail: 32, fx: 1, mouth: 0.6 }),
  prCock: ffPose({ adv: 1, yaw: 0, lean: -3, crouch: 4, bx: -5, neck: 20, head: -2, ear: 1, hackle: 1, tail: 36, fx: 1, mouth: 0.9 }),
  prBite: ffPose({ adv: 1, yaw: 0, lean: 8, crouch: 2, bx: 7, neck: 4, head: -24, ear: 1, hackle: 1, tail: 46, fx: 5, mouth: 0.05 }),
  // (it wrenches its head round, throwing him to the one behind)
  prBiteF: ffPose({ adv: 1, yaw: 0, lean: 2, crouch: 3, bx: 3, neck: 14, head: -18, hyaw: -34, ear: 1, hackle: 1, tail: 36, fx: 5, mouth: 0.1 }),
  prOutUp: ffPose({ adv: 0.72, dz: 18, yaw: 0, lean: -2, crouch: 3, bx: -2, neck: 18, head: -10, ear: 1, hackle: 1, tail: 30, mouth: 0.3 }),
  prCoilUp: ffPose({ adv: 0.64, dz: 22, yaw: 0, lean: -3, crouch: 8, sit: 0.6, bx: -6, neck: 12, head: -4, ear: 1, hackle: 1, tail: 12, mouth: 0.5, hx: -1 }),
  prLeap0: ffPose({ adv: 0.68, dz: 20, yaw: 0, lean: -16, lift: 5, air: 0.5, bx: 4, neck: 26, head: 6, ear: 1, hackle: 1, tail: 30, mouth: 0.9 }),
  prLeapAir: ffPose({ adv: 0.93, dz: 6, yaw: 0, lift: 11, air: 1, bx: 6, neck: 18, head: 4, ear: 1, hackle: 1, tail: 36, mouth: 1 }),
  prLeapBite: ffPose({ adv: 1, yaw: 0, lean: 12, lift: 3, air: 1, bx: 6, neck: -6, head: -30, ear: 1, hackle: 1, tail: 44, mouth: 0.05 }),
  prLand: ffPose({ adv: 1, yaw: 0, lean: 6, crouch: 5, fx: 3, neck: 8, head: -20, ear: 1, hackle: 1, tail: 30, mouth: 0.1 }),
  // (two wolves: it slips down the field and bites up at his arm from low in front; then watches the other leap)
  prSlide: ffPose({ adv: 0.96, dz: -14, yaw: 0, crouch: 3, neck: 16, head: -12, ear: 1, hackle: 1, tail: 30, mouth: 0.4 }),
  prCockL: ffPose({ adv: 1, dz: -12, yaw: 0, lean: -4, crouch: 3, bx: -4, neck: 24, head: 6, ear: 1, hackle: 1, tail: 34, mouth: 0.9 }),
  prBiteL: ffPose({ adv: 1, dz: -12, yaw: 0, lean: 6, crouch: 1, bx: 7, neck: 18, head: -6, ear: 1, hackle: 1, tail: 44, fx: 5, mouth: 0.05 }),
  prBiteLF: ffPose({ adv: 1, dz: -12, yaw: 0, crouch: 3, bx: 2, neck: 14, head: -16, hyaw: 28, ear: 1, hackle: 1, tail: 34, fx: 4, mouth: 0.15 }),
  prWatch: ffPose({ adv: 0.84, dz: -16, yaw: 0, crouch: 2, neck: 26, head: -8, ear: 0.9, hackle: 1, tail: 28, mouth: 0.3 }),
  // (alone: round him up the field, wheeling, and in from behind)
  prRound1: ffPose({ adv: 1, bk: 0.25, dz: 16, yaw: 40, go: 1, run: 1, lean: 4, crouch: 1, neck: 10, head: -20, ear: 1, hackle: 1, tail: 38 }),
  prRound2: ffPose({ adv: 1, bk: 0.8, dz: 12, yaw: -60, go: 1, run: 1, lean: 4, crouch: 1, neck: 10, head: -20, ear: 1, hackle: 1, tail: 38 }),
  prSetB: ffPose({ adv: 1, bk: 1, yaw: -180, crouch: 4, bx: -3, neck: 14, head: -14, ear: 1, hackle: 1, tail: 32, fx: 1, mouth: 0.6 }),
  prCockB: ffPose({ adv: 1, bk: 1, yaw: -180, lean: -3, crouch: 4, bx: -5, neck: 20, head: -2, ear: 1, hackle: 1, tail: 36, fx: 1, mouth: 0.9 }),
  prBiteB: ffPose({ adv: 1, bk: 1, yaw: -180, lean: 8, crouch: 2, bx: 7, neck: 4, head: -24, ear: 1, hackle: 1, tail: 46, fx: 5, mouth: 0.05 }),
  prBiteBF: ffPose({ adv: 1, bk: 1, yaw: -180, lean: -4, crouch: 5, sit: 0.4, bx: -2, neck: 18, head: -24, hyaw: -30, ear: 1, hackle: 1, tail: 30, fx: 5, mouth: 0.1 }),
  prBackB: ffPose({ adv: 1, bk: 1.25, yaw: -180, crouch: 3, neck: 20, head: -10, ear: 0.7, hackle: 0.7, tail: 24, mouth: 0.2 }),
  prHomeA: ffPose({ adv: 0.78, bk: 0.55, dz: 14, yaw: -180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
  // ---- the packmates (their place from rel rx ry, ART.fogfang.state)
  mHome: ffPose({}),
  mWake: ffPose({ yaw: 0, crouch: 2, neck: 22, head: -14, ear: 1, hackle: 0.8, tail: 26, mouth: 0.2 }),
  mbUp: ffPose({ rel: 1, rx: 1.8, ry: -24, yaw: 0, go: 1, run: 1, lean: 3, crouch: 1, neck: 12, head: -20, ear: 0.8, hackle: 0.8, tail: 34 }),
  mbPast: ffPose({ rel: 1, rx: -0.6, ry: -20, yaw: 0, go: 1, run: 1, lean: 4, crouch: 1, neck: 10, head: -22, ear: 1, hackle: 1, tail: 38 }),
  mbTurn: ffPose({ rel: 1, rx: -1.08, ry: -8, yaw: -120, go: 0.6, run: 0.3, crouch: 3, neck: 16, head: -14, ear: 1, hackle: 1, tail: 30 }),
  mbSet: ffPose({ rel: 1, rx: -1, yaw: -180, crouch: 4, bx: -3, neck: 14, head: -14, ear: 1, hackle: 1, tail: 32, fx: 1, mouth: 0.6 }),
  mbCock: ffPose({ rel: 1, rx: -1, yaw: -180, lean: -3, crouch: 4, bx: -5, neck: 20, head: -2, ear: 1, hackle: 1, tail: 36, fx: 1, mouth: 0.9 }),
  mbBite: ffPose({ rel: 1, rx: -1, yaw: -180, lean: 8, crouch: 2, bx: 7, neck: 4, head: -24, ear: 1, hackle: 1, tail: 46, fx: 5, mouth: 0.05 }),
  mbBiteF: ffPose({ rel: 1, rx: -1.05, yaw: -180, lean: -4, crouch: 5, sit: 0.4, bx: -2, neck: 18, head: -24, hyaw: 30, ear: 1, hackle: 1, tail: 30, fx: 5, mouth: 0.1 }),
  mbOff: ffPose({ rel: 1, rx: -1.5, ry: -8, yaw: -180, crouch: 3, neck: 20, head: -10, ear: 1, hackle: 1, tail: 28, mouth: 0.3 }),
  mbWatch: ffPose({ rel: 1, rx: -1.6, ry: -12, yaw: -180, crouch: 2, neck: 26, head: -8, ear: 0.8, hackle: 0.8, tail: 26, mouth: 0.2 }),
  mbRun3: ffPose({ rel: 0.65, rx: -1, ry: -24, yaw: -180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
  mbRun4: ffPose({ rel: 0.08, rx: -1, ry: -24, yaw: -180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
  mbOff2: ffPose({ rel: 1, rx: -1.75, ry: -2, yaw: -180, crouch: 4, neck: 16, head: -8, ear: 1, hackle: 1, tail: 20, mouth: 0.4 }),
  mbCoil: ffPose({ rel: 1, rx: -1.72, ry: -2, yaw: -180, lean: -3, crouch: 8, sit: 0.6, bx: -6, neck: 12, head: -2, ear: 1, hackle: 1, tail: 12, mouth: 0.6, hx: -1 }),
  mbLeap0: ffPose({ rel: 1, rx: -1.6, yaw: -180, lean: -16, lift: 5, air: 0.5, bx: 4, neck: 26, head: 6, ear: 1, hackle: 1, tail: 30, mouth: 0.9 }),
  mbLeapAir: ffPose({ rel: 1, rx: -1.2, yaw: -180, lift: 11, air: 1, bx: 6, neck: 18, head: 4, ear: 1, hackle: 1, tail: 36, mouth: 1 }),
  mbLeapBite: ffPose({ rel: 1, rx: -1, yaw: -180, lean: 12, lift: 3, air: 1, bx: 6, neck: -6, head: -30, ear: 1, hackle: 1, tail: 44, mouth: 0.05 }),
  mbLand: ffPose({ rel: 1, rx: -0.95, yaw: -180, lean: 6, crouch: 5, fx: 3, neck: 8, head: -20, ear: 1, hackle: 1, tail: 30, mouth: 0.1 }),
  mbBack: ffPose({ rel: 1, rx: -1.3, ry: -8, yaw: -180, crouch: 3, neck: 18, head: -12, ear: 0.7, hackle: 0.7, tail: 26 }),
  mcIn1: ffPose({ rel: 1, rx: 2.4, ry: 18, yaw: 0, go: 1, run: 1, lean: 3, crouch: 1, neck: 12, head: -20, ear: 0.8, hackle: 0.8, tail: 34 }),
  mcIn2: ffPose({ rel: 1, rx: 1.45, ry: 15, yaw: 0, go: 0.6, run: 0.3, lean: 2, crouch: 5, neck: 4, head: -12, ear: 1, hackle: 1, tail: 4, mouth: 0.2 }),
  mcSet: ffPose({ rel: 1, rx: 1.05, ry: 12, yaw: 0, crouch: 5, bx: -3, neck: 10, head: -8, ear: 1, hackle: 1, tail: 20, fx: 1, mouth: 0.5 }),
  mcCock: ffPose({ rel: 1, rx: 1.05, ry: 12, yaw: 0, lean: -5, crouch: 5, sit: 0.3, bx: -5, neck: 26, head: 8, ear: 1, hackle: 1, tail: 30, fx: 1, mouth: 0.9 }),
  mcBite: ffPose({ rel: 1, rx: 1, ry: 12, yaw: 0, lean: 4, crouch: 1, bx: 7, neck: 22, head: -4, ear: 1, hackle: 1, tail: 46, fx: 5, mouth: 0.05 }),
  mcBiteF: ffPose({ rel: 1, rx: 1.02, ry: 12, yaw: 0, lean: -2, crouch: 4, bx: 1, neck: 12, head: -18, hyaw: 30, ear: 1, hackle: 1, tail: 34, fx: 4, mouth: 0.12 }),
  mcOff: ffPose({ rel: 1, rx: 1.6, ry: 15, yaw: 0, crouch: 3, neck: 20, head: -10, ear: 1, hackle: 1, tail: 26, mouth: 0.3 }),
  mcTurn: ffPose({ rel: 1, rx: 1.75, ry: 16, yaw: 180, crouch: 2, neck: 22, head: -12, ear: 0.5, hackle: 0.4, tail: 26 }),
  mcRun: ffPose({ rel: 0.45, rx: 1.75, ry: 16, yaw: 180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
  mcRun2: ffPose({ rel: 0.06, rx: 1.75, ry: 16, yaw: 180, go: 1, run: 1, lean: 3, crouch: 1, neck: 18, head: -16, ear: 0.4, hackle: 0.3, tail: 30 }),
});
// who runs in the relay, fixed when it starts: the pack's size (with it), B the one furthest up the field, C the other
function ffPackOf(a) {
  if (!a.ffPack) {
    const mates = a.id === 'ffRelay' && View.F && typeof ffMatesOf === 'function' ? ffMatesOf(View.F, a.actor) : [];
    a.ffPack = { n: Math.min(3, 1 + mates.length), B: mates[0] || null, C: mates[1] || null };
  }
  return a.ffPack;
}
// with two wolves the first plays the move's alt2 keys in place of its own blow keys (built the way actionKeys builds them)
ART.fogfang.keysOf = function (a, K) {
  if (a.id !== 'ffRelay' || ffPackOf(a).n !== 2) return K;
  const m = a.move, K2 = [], add = (t, k) => K2.push({ t: t + k[0], pose: k[1], in: k[2], ease: k[3] });
  for (const k of m.lead) add(a.t0, k);
  const n = a.done ? a.bi : a.blows.length;
  for (let i = 0; i < n; i++) for (const k of m.alt2[i]) { add(a.blows[i].L, k); if (k[0] === 0) K2[K2.length - 1].land = true; }
  if (a.done) for (const k of m.tail) add(a.lastL + (a.tailLate || 0), k);
  K2.move = m;
  return K2;
};
// ---------------------------------------------------------------- (smoothing) shared by the three animals of plan 19
// (the Fogfang, the Lantern Moth and the Mine Crawler: their art's state hooks call these)
// animalClock: a move's display time, with its last blow's freeze let go evenly. The view holds the pose while a blow is
// judged and then catches up: after a counter it caught up in a tenth of a second, so the whole follow-through and the
// trip home went by in three frames. Nothing waits on the pose after the last blow, so the time it lost is spread over
// what is left of the move instead.
function animalClock(a, t) {
  const V = View, w = V.warp;
  if (w && w.act === a && a.done && a.lastL != null && w.at >= a.lastL - 1e-6) a.anFz = { at: w.at, fe: w.t0 + w.hold };
  const z = a.anFz;
  if (!z || t < z.at) return V.dispTime(a, t);
  if (t < z.fe) return z.at;
  const end = Math.max(a.endT || 0, z.fe + 0.35), r = Math.max(1, (end - z.at) / (end - z.fe));
  return z.at + (t - z.fe) * r;
}
// the acting animal on that clock: the difference between its pose there and the view's laid onto what the view drew
// (so its flinch and recoil stay), and its place moved with it
function animalTail(v, p, t, a) {
  if (!a || !a.done || !a.anFz && !(View.warp && View.warp.act === a)) return;
  const V = View, A = v.art, td = animalClock(a, t), tv = V.dispTime(a, t);
  if (Math.abs(td - tv) < 1e-4) return;
  const K = A.keysOf ? A.keysOf(a, actionKeys(a)) : actionKeys(a), qv = poseAt(K, A.poses, A.rest, tv), qm = poseAt(K, A.poses, A.rest, td), s = V.strikeAt(a);
  for (const c in qm) if (typeof qm[c] === 'number' && typeof p[c] === 'number' && (c === 'yaw' || !AN_SKIP.has(c))) p[c] += qm[c] - qv[c];
  const X = q => lerp(v.u.x, s.x, q.adv || 0) + V.pastOf(a, q), Y = q => lerp(v.u.y, s.y, q.adv || 0) - (q.dz || 0);
  v.x = Math.round(v.x + X(qm) - X(qv)); v.y = Math.round(v.y + Y(qm) - Y(qv)); v.flip = (p.fl || 0) > 0.5;
}
// animalSoften: what the view swaps in whole on one frame eases in from what was last drawn. Felled, or a packmate let go
// back to standing (mode: a name for what drives it besides the view), or broken (the view sways it from the moment it
// was broken, so broken in the middle of a move it took the sway up whole as the move ended): blended from the last pose
// over 0.16 s or 0.3 s. And any part that jumps on one frame out of stillness (thrown into its hurt pose as a blow
// lands, let go of it again as the view catches up, the push back off a blow, which starts at full speed): that one
// part is laid back where it was drawn and let go over 0.09 s, still quick but drawn. Only while struck (the view's
// flinch and push), and not on a blow's own landing.
const AN_SKIP = new Set(['beat', 'gait', 'fly', 'sway', 'drag', 'yaw']);
function animalRanges(P) {
  const R = {};
  for (const k in P) for (const c in P[k]) if (typeof P[k][c] === 'number') { const r = R[c] || (R[c] = [P[k][c], P[k][c]]); r[0] = Math.min(r[0], P[k][c]); r[1] = Math.max(r[1], P[k][c]); }
  for (const c in R) R[c] = R[c][1] - R[c][0];
  return R;
}
function animalSoften(v, p, t, mode = '') {
  const V = View, a = V.F && V.F.act && V.F.act.actor === v.u ? V.F.act : null;
  const fall = v.fallT != null && t >= v.fallT ? v.fallT : '', brk = v.dazeT != null && t >= v.dazeT && !a ? 'b' : '';
  const key = [fall, mode + brk], was = v.anKey;
  if (was && v.anLast && t > v.anLastT && (key[0] !== was[0] || key[1] !== was[1])) {
    v.anFrom = v.anLast; v.anT0 = t; v.anX = v.anLastX - v.x; v.anY = v.anLastY - v.y; v.anOff = {};
    v.anDur = key[1] !== was[1] ? 0.3 : 0.16;
  }
  v.anKey = key;
  // the parts that jump
  const raw = { x: v.x, y: v.y, t };
  for (const c in p) if (typeof p[c] === 'number' && !AN_SKIP.has(c)) raw[c] = p[c];
  const R = v.art.anRng || (v.art.anRng = animalRanges(v.art.poses)), L = v.anRaw, L2 = v.anRaw2;
  const land = a && a.blows.some(b => b.L != null && Math.abs(t - b.L) < 0.1), struck = v.hit && t >= v.hit.t0 && t < v.hit.t0 + 1.4;
  v.anOff = v.anOff || {}; v.anMv = v.anMv || {};
  if (struck && L && t > L.t && t - L.t < 0.1 && !v.anFrom) for (const c in raw) {
    if (c === 't' || !(c in L)) continue;
    const r = c === 'x' || c === 'y' ? 30 : R[c];
    if (!r) continue;
    const d = raw[c] - L[c], still = !L2 || !(c in L2) || Math.abs(L[c] - L2[c]) <= 0.2 * Math.abs(d);
    if (!land && Math.abs(d) > 0.3 * r && still && t - (v.anMv[c] ?? -9) > 0.045) v.anOff[c] = { o: (c === 'x' ? v.anLastX : c === 'y' ? v.anLastY : v.anLast[c]) - raw[c], t0: t };
    if (Math.abs(d) > 0.01 * r) v.anMv[c] = t;
  }
  if (!L || t > L.t) { v.anRaw2 = L; v.anRaw = raw; }
  // the blend
  if (v.anFrom) {
    const k = t < v.anT0 ? 1 : smooth(clamp((t - v.anT0) / v.anDur, 0, 1));
    if (k >= 1) v.anFrom = null;
    else {
      for (const c in p) if (!AN_SKIP.has(c) && typeof p[c] === 'number' && typeof v.anFrom[c] === 'number') p[c] = v.anFrom[c] + (p[c] - v.anFrom[c]) * k;
      if ('yaw' in p && typeof v.anFrom.yaw === 'number') p.yaw = v.anFrom.yaw + turnD(p.yaw - v.anFrom.yaw) * k;
      v.x = Math.round(v.x + v.anX * (1 - k)); v.y = Math.round(v.y + v.anY * (1 - k));
    }
  }
  for (const c in v.anOff) {
    const q = v.anOff[c], k = smooth(clamp((t - q.t0) / 0.09, 0, 1));
    if (k >= 1 || t < q.t0 || typeof q.o !== 'number') { delete v.anOff[c]; continue; }
    const o = q.o * (1 - k);
    if (c === 'x') v.x = Math.round(v.x + o); else if (c === 'y') v.y = Math.round(v.y + o); else if (c in p) p[c] += o;
  }
  v.anLast = Object.assign({}, p); v.anLastT = t; v.anLastX = v.x; v.anLastY = v.y;
}

// (smoothing) Pack Relay's runs (the move's runs): a Catmull-Rom curve through the points, walked by its length, at an
// even speed between a start and a stop. pts in the move's units (see ffRelay runs); H: home, the wolf's own place.
function ffRunPts(A, home, W) {
  const s = View.strikeAt(A), ux = s.x - A.target.x;
  return W.map(w => w === 'H' ? { x: home.x, y: home.y } : { x: A.target.x + ux * w[0], y: A.target.y + w[1] });
}
function ffRunCurve(P) {
  const S = [{ x: P[0].x, y: P[0].y, d: 0 }], f = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let j = 1; j <= 16; j++) {
      const u = j / 16, q = { x: f(a.x, b.x, c.x, d.x, u), y: f(a.y, b.y, c.y, d.y, u) }, L = S[S.length - 1];
      q.d = L.d + Math.hypot(q.x - L.x, q.y - L.y); S.push(q);
    }
  }
  return S;
}
// where it is at time td on a list of runs (null before the first): its place, and the way it faces as it runs
function ffRunAt(A, R, home, td, base, cache) {
  let r = null;
  for (const q of R) if (td >= base + q[0]) r = q;
  if (!r) return null;
  const C = cache[R.indexOf(r)] || (cache[R.indexOf(r)] = ffRunCurve(ffRunPts(A, home, r[2])));
  const T = r[1] - r[0], u = clamp((td - base - r[0]) / T, 0, 1), ac = r[3], dc = r[4], vm = 1 / (1 - ac / 2 - dc / 2);
  const f = u < ac ? vm * u * u / (2 * ac) : u <= 1 - dc ? vm * (ac / 2 + u - ac) : 1 - vm * (1 - u) * (1 - u) / (2 * dc);
  const sp = u >= 1 ? 0 : u < ac ? u / ac : u <= 1 - dc ? 1 : (1 - u) / dc;          // its speed, 0..1 of its fastest
  const D = C[C.length - 1].d * clamp(f, 0, 1);
  let i = 1;
  while (i < C.length - 1 && C[i].d < D) i++;
  const a = C[i - 1], b = C[i], k = b.d > a.d ? (D - a.d) / (b.d - a.d) : 0;
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), yaw: Math.atan2(-(b.y - a.y) * 0.7, -(b.x - a.x)) / D2R, face: r[5] ? smooth(clamp(sp * 1.6, 0, 1)) : 0 };
}
// facing the way it runs, eased in as it gets going and out as it stops, and never turning faster than 900 degrees a
// second (a wheel at the end of a run takes a few frames, whichever way round the keys and the run disagree). Never
// wrapped, so it never jumps a whole turn (its keys that follow a run round him are set -180, the way it came round)
function ffFace(v, p, R, t, free) {
  let y = R && R.face ? p.yaw + turnD(R.yaw - p.yaw) * R.face : p.yaw;
  if (v.ffYT != null && t > v.ffYT && t - v.ffYT < 0.2) { const m = free ? 360 : 900 * (t - v.ffYT); y = v.ffY + clamp(turnD(y - v.ffY), -m, m); }
  else if (v.ffYT != null && t === v.ffYT) y = v.ffY;
  v.ffY = y; v.ffYT = t;
  p.yaw = y;
}

// a packmate's part in another's Pack Relay: the move's mates keys on that move's clock, its place on the move's runs, its
// strides by the ground it covers (a pad and a little dust at each), a wisp of its fog trailing low as it runs. Alone
// (ffRelay1), the biter's own run round him and home follows its runs the same way.
ART.fogfang.state = function (v, p, t, a) {
  const V = View, A = V.F && V.F.act;
  let mode = '';
  if (a) {
    animalTail(v, p, t, a);
    if (a.id === 'ffRelay1' && !v.u.down) {
      const td = animalClock(a, t), R = a.move.runs, c = a.ffRC || (a.ffRC = { r: {}, h: {} });
      const b2 = a.blows[1], home = { x: v.u.x, y: v.u.y };
      let at = b2 && b2.L != null ? ffRunAt(a, R.round, home, td, b2.L, c.r) : null;
      if (a.done && a.bi >= 2) { const h = ffRunAt(a, R.home, home, td, a.lastL + (a.tailLate || 0), c.h); if (h) at = h; }
      if (at) { v.x = Math.round(at.x); v.y = Math.round(at.y); ffFace(v, p, at, t); v.ffFaced = true; ffStride(v, p, t, a); }
    }
  } else if (A && A.id === 'ffRelay' && A.actor !== v.u && !v.u.down) {
    const P = ffPackOf(A), role = P.B === v.u ? (P.n === 2 ? 'B2' : 'B3') : P.C === v.u ? 'C3' : null;
    if (role) {
      mode = 'mate' + A.t0;
      A.ffK = A.ffK || {}; A.ffRC = A.ffRC || {};
      const K = A.ffK[role] || (A.ffK[role] = A.move.mates[role].map(k => ({ t: A.t0 + k[0], pose: k[1], in: k[2], ease: k[3] })));
      const td = animalClock(A, t), q = poseAt(K, FF_POSES, 'idle', td);
      Object.assign(p, q);
      const at = ffRunAt(A, A.move.runs[role], { x: v.u.x, y: v.u.y }, td, A.t0, A.ffRC[role] || (A.ffRC[role] = {}));
      if (at) { v.x = Math.round(at.x); v.y = Math.round(at.y); } else { v.x = v.u.x; v.y = v.u.y; }
      ffFace(v, p, at, t); v.ffFaced = true;
      v.flip = false;
      ffStride(v, p, t, A, true);
    }
  }
  // (the rest of the time its facing is only counted on from the last frame's, so it never jumps a whole turn on paper)
  if (!v.ffFaced) ffFace(v, p, null, t, true);
  v.ffFaced = false;
  animalSoften(v, p, t, mode);
};
// its strides by the ground it covers on a run (a pad and a little dust at each), and for a packmate a wisp of its fog
// trailing low (the one whose move it is trails its own: actFx)
function ffStride(v, p, t, A, mist) {
  const r = v.ffRun && v.ffRun.act === A ? v.ffRun : (v.ffRun = { act: A, x: v.x, y: v.y, d: 0, n: 0, mt: 0 });
  r.d += Math.hypot(v.x - r.x, (v.y - r.y) * 0.8); r.x = v.x; r.y = v.y;
  p.gait = Math.round(r.d / 22 * 32) / 32;
  const n = Math.round(p.gait + 0.3);
  if (n !== r.n && (p.run || 0) > 0.3 && (p.air || 0) < 0.5) { Sfx.play('ffPad', 0); Fx.dust({ x: v.x, y: v.y, dir: Math.cos((p.yaw || 0) * D2R) > 0 ? 1 : -1, n: 2, t0: t }); }
  r.n = n;
  if (mist && (p.go || 0) > 0.5 && t - r.mt > 0.09) { r.mt = t; Fx.kind('ffMist', { x: v.x, y: v.y + 1, w: 10, h: 5, n: 3, life: 0.9, grow: 0.15, hold: 0.3, rise: 2, drift: 0, dens: 0.5, t0: t, seed: (Math.floor(t * 61) + v.u.id * 7) | 0 }); }
}
// The bite of the relay: two pale jaws snapping shut on the point, from the biter's side (dir: the way it bites), a
// glint of its sea-green at the hinge. Short: shut in 0.06 s, gone by life.
FX_KINDS.ffFangs = function (q, e, u, dt) {
  const shut = easeOut(clamp(dt / 0.06, 0, 1)), fade = clamp((dt - 0.07) / Math.max(0.05, e.life - 0.07), 0, 1), d = e.dir || 1, R = 10 * (e.k || 1);
  const gap = lerp(8, 1, shut) * (e.k || 1), cols = ['#ffffff', '#e8f4f0', '#a8e8d4', '#3f8f78'];
  for (const sd of [-1, 1]) for (let i = 0; i <= 14; i++) {
    const s = i / 14, x = Math.round(e.x - d * R * (1 - s)), y = Math.round(e.y + sd * (gap * (1 - 0.55 * s * s) + 2.5 * (1 - s)));
    if (hash2(i, sd + 2, e.seed) < fade * 1.2 - 0.1) continue;
    fxPx(q, x, y, cols[s > 0.75 ? 0 : s > 0.4 ? 1 : s > 0.15 ? 2 : 3]);
    if (i === 11 || i === 7) fxPx(q, x, y - sd, cols[0]);          // the fangs
  }
};

// ---------------------------------------------------------------- its voice
Object.assign(SOUNDS, {
  // a paw on the floor: soft, with a scuff of claws
  ffPad(S, t) {
    S.burst(t, { dur: 0.05, f: 900, f1: 200, type: 'lowpass', gain: 0.14, air: 0.1 });
    S.thump(t, { f0: 110, f1: 60, dur: 0.05, gain: 0.08 });
    S.burst(t + 0.008, { dur: 0.015, f: 4200, type: 'highpass', gain: 0.04, air: 0 });
  },
  // a low growl, rattling
  ffGrowl(S, t) {
    S.tone(t, 0.55, { type: 'sawtooth', f0: 92, f1: 78, gain: 0.07, attack: 0.08 });
    S.tone(t, 0.55, { type: 'sine', f0: 62, f1: 55, gain: 0.07, attack: 0.08 });
    S.noise(t, 0.55, { filter: 'bandpass', f0: 320, f1: 260, q: 3, gain: 0.11, attack: 0.08 });
    S.scrape(t, { dur: 0.55, f0: 380, f1: 300, q: 4, gain: 0.06, flutter: 30, peak: 0.4 });
  },
  // jaws shutting: a hard clack, deeper for a big bite (k 3)
  ffSnap(S, t, k = 0) {
    const f = k >= 3 ? 900 : 1500 + 120 * (k % 3);
    S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.18 });
    S.burst(t, { dur: 0.04, f, q: 4, gain: 0.24 });
    S.tone(t, 0.06, { type: 'square', f0: f * 0.2, f1: f * 0.12, gain: 0.06, attack: 0.002 });
    S.thump(t, k >= 3 ? { f0: 150, f1: 55, dur: 0.16, gain: 0.28 } : { f0: 200, f1: 90, dur: 0.07, gain: 0.14 });
  },
  // pushing off: a scrabble and a rush of air
  ffLeap(S, t) {
    S.burst(t, { dur: 0.03, f: 1800, q: 1.2, gain: 0.1 });
    S.scrape(t, { dur: 0.12, f0: 1800, f1: 800, q: 2, gain: 0.08, flutter: 60, peak: 0.1 });
    S.swish(t + 0.05, { dur: 0.3, f0: 500, fp: 1400, f1: 800, q: 0.9, gain: 0.09, peak: 0.45, pan: 0.4 });
  },
  // (Pack Relay) one of the pack calling as it sets off: a short sharp yip, k 1 a little higher
  ffYip(S, t, k = 0) {
    const f = 760 + 120 * k;
    S.tone(t, 0.09, { type: 'triangle', f0: f, f1: f * 1.45, gain: 0.08, attack: 0.006, air: 0.3 });
    S.tone(t + 0.07, 0.07, { type: 'triangle', f0: f * 1.45, f1: f * 1.1, gain: 0.05, air: 0.3 });
    S.burst(t, { dur: 0.03, f: 1800, q: 2, gain: 0.06 });
  },
  // a body knocked down
  ffThud(S, t) {
    S.burst(t, { dur: 0.14, f: 600, f1: 120, type: 'lowpass', gain: 0.26 });
    S.thump(t, { f0: 110, f1: 45, dur: 0.22, gain: 0.34 });
    S.burst(t, { dur: 0.03, f: 1500, q: 1.2, gain: 0.06 });
    S.debris(t + 0.03, 2, 0.08, 1200, 2200, 0.02);
  },
  // the howl: rising from a low note to a long high one, wavering, and falling away at the end
  ffHowl(S, t) {
    S.tone(t, 0.35, { type: 'triangle', f0: 330, f1: 620, gain: 0.08, attack: 0.1, air: 0.6 });
    S.tone(t + 0.3, 0.8, { type: 'triangle', f0: 620, f1: 560, gain: 0.09, attack: 0.05, air: 0.6 });
    S.tone(t + 0.3, 0.8, { type: 'sine', f0: 1240, f1: 1120, gain: 0.025, attack: 0.1, air: 0.6 });
    S.tone(t + 1.05, 0.35, { type: 'triangle', f0: 560, f1: 380, gain: 0.07, air: 0.6 });
    S.noise(t, 1.4, { filter: 'bandpass', f0: 700, f1: 900, q: 6, gain: 0.04, attack: 0.2, air: 0.5 });
  },
});

// ---------------------------------------------------------------- its numbers: grey lettering with a sea-green edge
NUM_STYLE.fogfang = {
  slant: 0.1, line: '#06080a', drop: '#16302a',
  fill: ['#ffffff', '#dfe8ee', '#a8b6c2', '#6f8796', '#3f8f78'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, ears, ruff and tail drag
smoothArt(ART.fogfang, { lag: { ear: 0.05, hackle: 0.07, tail: 0.08 }, hold: { crouch: 1, head: 3, lean: 1 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on out of the fog: a bank of its mist rolls in low from the right, and it lopes out of it, solid from the
// nose back as it leaves the fog behind, pulls up with its forepaws planted and its hackles up, and settles into its
// stance (a pack's wolves come one after another, as the view staggers them). It falls quietly: a high thin whine,
// its legs fold and it lies down, its head sinking onto its paws; then the fog it is made of closes over it from the
// tail to the nose, and when the fog thins there is nothing there.
Object.assign(FF_POSES, {
  lfLope: ffPose({ go: 1, run: 1, yaw: 0, lean: 3, crouch: 1, neck: 14, head: -20, ear: 0.6, hackle: 0.4, tail: 30 }),
  lfPull: ffPose({ yaw: 0, lean: 1, crouch: 3.5, bx: -4, neck: 12, head: -14, ear: 1, hackle: 1, tail: 34, fx: 2, mouth: 0.15 }),
  lfWhine: ffPose({ yaw: 6, lean: -6, crouch: 3, sit: 0.4, bx: -2, neck: 36, head: 18, ear: 1, hackle: 0, tail: -6, mouth: 0.35 }),
  lfSink: ffPose({ yaw: 10, lean: 2, crouch: 8, sit: 0.9, bx: -1, neck: 8, head: -14, ear: 0.8, hackle: 0, tail: -8, mouth: 0.1 }),
  lfLie: ffPose({ yaw: 10, crouch: 11, lean: 4, sit: 1, neck: -6, head: -32, ear: 0.6, hackle: 0, tail: -12, mouth: 0 }),
});
SOUNDS.ffWhine = function (S, t) {
  S.tone(t, 0.5, { type: 'triangle', f0: 980, f1: 1180, gain: 0.05, attack: 0.05, air: 0.4 });
  S.tone(t + 0.42, 0.45, { type: 'triangle', f0: 1180, f1: 640, gain: 0.04, air: 0.4 });
  S.noise(t, 0.8, { filter: 'bandpass', f0: 1400, f1: 900, q: 8, gain: 0.015, attack: 0.1, air: 0.4 });
};
ARRIVE.fogfang = {
  len: 1.5,
  keys: [[0, 'lfLope', 0], [0.78, 'lfLope', 0], [0.94, 'lfPull', 0.16, 'out'], [1.5, 'idle', 0.4]],
  at(v, s, p) {
    // the run in: steady, then braked over the last few strides; out of the fog as it comes
    const E = LIFE.edge(v, 40), k = LIFE.k(s, 0, 0.94), x = E * (1 - k) * (1 - 0.35 * k);
    p.go *= 1 - LIFE.k(s, 0.76, 0.16);
    p.mist = Math.max(p.mist || 0, 1 - LIFE.k(s, 0.1, 0.42));
    return { dx: Math.round(Math.max(0, x)) };
  },
  cues: [[0, (V, v, t) => { const E = LIFE.edge(v, 40), y = v.u.y; for (let i = 0; i < 5; i++) Fx.kind('ffMist', { x: v.u.x + E - 10 - i * 16, y: y + 1, ground: y + 1, w: 22 + 6 * (i % 2), h: 12, n: 6, life: 1.8 - i * 0.15, grow: 0.3, hold: 0.4, rise: 2, drift: -10, dens: 0.95, t0: t + i * 0.05, seed: 40 + i }); }],
    [0.94, (V, v, t) => { Sfx.play('ffPad'); Fx.dust({ x: v.u.x - 16, y: v.u.y, dir: 1, n: 3, t0: t }); }], [1.0, () => Sfx.play('ffGrowl')]],
};
FALL.fogfang = {
  len: 1.8, lie: 0.2,
  keys: [[0, 'lfWhine', 0], [0.3, 'lfWhine', 0.3], [0.7, 'lfSink', 0.4, 'in'], [0.92, 'lfLie', 0.22], [1.8, 'lfLie', 0]],
  at(v, s, p) {
    // the fog closing over it, then nothing
    p.mist = Math.max(p.mist || 0, LIFE.ei(s, 1.1, 0.5));
    return { alpha: 1 - LIFE.k(s, 1.5, 0.3) };
  },
  cues: [[0.05, () => Sfx.play('ffWhine')], [0.92, (V, v, t) => { Sfx.play('ffPad'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 2, t0: t }); }],
    [1.0, (V, v, t) => { const y = v.u.y; for (let i = 0; i < 5; i++) Fx.kind('ffMist', { x: v.u.x + 26 - i * 13, y: y + 1, ground: y + 1, w: 18, h: 14, n: 6, life: 1.8, grow: 0.4, hold: 0.5, rise: 3, drift: -4, dens: 1, t0: t + i * 0.07, seed: 60 + i }); }]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Fogfang's renewal
// Teeth out of fog. Its bites are a row of long pale fangs above and below that meet through him; the tear drags them
// sideways in three ripping strands; fog is pulled off the floor to its muzzle before it goes and is dragged along behind
// it when it does; a bite from out of the fog first shows as a pair of sea-green eyes. Its old effects stay under these.
{
  const X = A1FX, FG = ['#f2fffa', '#a8e8d4', '#4fa890', '#1f5548', '#0c2622'], TH = ['#16302c', '#8fb8ac', '#dcece4', '#ffffff'], MI = ['#93a9ac', '#667f84', '#42585e'];
  // fog drawn along the floor to its muzzle: long low wisps, closing
  FX_KINDS.a1ffDraw = (q, e, u) => {
    const c = X.at(e), fy = e.v ? e.v.u.y : c.y + 20;
    for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), k = clamp((u - h(1) * 0.35) / 0.65, 0, 1); if (k <= 0 || k >= 1) continue;
      const a = h(2) * TAU, R = e.r * (1 + 0.4 * h(3)), P = s => { const m = easeIn(s); return [lerp(c.x + Math.cos(a) * R, c.x, m), lerp(fy + Math.sin(a) * R * 0.24, c.y, m * m)]; };
      for (let s = 0; s < 6; s++) { const kk = k - s * 0.05; if (kk <= 0) break; const p = P(kk); X.puff(q, p[0], p[1], (4.5 - s * 0.5) * (1 - kk * 0.6), 0.1 + s * 0.12, MI, e.seed + i * 7 + s, 0.5); } }
  };
  // the fangs: two long ones each side with the small teeth between, above and below; they meet, hold, and let go. With
  // tear set they are dragged off aside, leaving the strands they ripped
  FX_KINDS.a1ffBite = (q, e, u, dt) => {
    const shut = easeIn(clamp(dt / 0.05, 0, 1)), k = clamp((dt - 0.12) / ((e.tear ? 0.2 : 0.22)), 0, 1), R = e.r, drag = e.tear ? -e.dir * 8 * easeOut(clamp((dt - 0.05) / 0.2, 0, 1)) : 0, hot = dt < 0.1;
    if (e.tear && dt > 0.05) for (let s = 0; s < 4; s++) { const y = e.y + (s - 1.5) * 5; for (let i = 0; i < 30; i++) { const f = i / 30; if (hash2(i >> 1, s, e.seed) < k * 1.1) continue; X.px(q, e.x + e.dir * R * 0.8 - e.dir * i, y + Math.sin(f * 3) * (s - 1.5) * 2.5, f < 0.2 ? FG[2] : f > 0.7 ? FG[0] : FG[1]); X.px(q, e.x + e.dir * R * 0.8 - e.dir * i, y + 1 + Math.sin(f * 3) * (s - 1.5) * 2.5, FG[3]); } }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = i / 4 - 0.5, big = i === 1 || i === 3, L = R * (big ? 1.25 : 0.62) * (s < 0 ? 1 : 0.85);
      X.tooth(q, e.x + f * R * 1.7 + drag + (s > 0 ? e.dir * 3 : 0), e.y + s * (R * 0.85 - Math.abs(f) * 4 + 12 * (1 - shut) + k * 4), -s, L, big ? 6.5 : 4.5, hot ? [FG[3], FG[1], '#ffffff', '#ffffff'] : TH, 1 - k * 1.2, -f * 5 - (e.tear ? e.dir * 8 * Math.min(1, dt * 8) : 0)); }
    if (dt > 0.035 && dt < 0.11) { X.shard(q, e.x, e.y, 0, R * 1.3, 4, [null, FG[1], FG[0], '#ffffff']); X.shard(q, e.x, e.y, 180, R * 1.3, 4, [null, FG[1], FG[0], '#ffffff']); }
  };
  // what it leaves: fog knocked out of the air round the bite, rolling off low the way it went
  FX_KINDS.a1ffRoll = (q, e, u) => { for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), go = easeOut(Math.min(1, u * 1.6)), f = h(1) - 0.35; X.puff(q, e.x + e.dir * f * e.r * 2 * go + (h(3) - 0.5) * 8, e.y - h(2) * 7 * (1 + go), (3 + 4 * h(4)) * (0.6 + 0.6 * go), clamp((u - 0.1 - 0.2 * h(5)) / 0.65, 0, 1), MI, e.seed + i, 0.5); } };
  // dragged behind its run: one long scarf of fog low over the floor, torn at the back
  FX_KINDS.a1ffWake = (q, e, u, dt) => { const n = Math.max(6, Math.round(Math.abs(e.x1 - e.x0) / 6)); for (let i = 0; i < n; i++) { const f = i / (n - 1), a = dt - f * e.run; if (a < 0) continue; const k = a / Math.max(0.1, e.life - e.run), h = hash2(i, 1, e.seed); if (k >= 1) continue; X.puff(q, lerp(e.x0, e.x1, f) + e.dir * a * 22, lerp(e.y0, e.y1, f) - 6 - h * 7 - k * 4, (4 + 4 * h) * (1 - k * 0.3), k * 0.9, MI, e.seed + i, 0.5); } };
  // a pair of eyes lit in the fog, narrowing as it makes up its mind
  FX_KINDS.a1ffEyes = (q, e, u) => { const o = Math.min(1, u * 5) * (1 - clamp((u - 0.8) / 0.2, 0, 1)), w = 5 * o; if (o <= 0) return; for (const s of [-1, 1]) { const x = e.x + s * 5, y = e.y + Math.abs(s) ; X.shard(q, x - s * 3, y + 1.5, s > 0 ? -16 : 196, w + 3, 3.5 * o, [FG[4], FG[2], FG[1], '#ffffff']); } X.ln(q, e.x - 14, e.y + 1, e.x - 9, e.y, FG[2], 0.5 * o); X.ln(q, e.x + 9, e.y, e.x + 14, e.y + 1, FG[2], 0.5 * o); };
  // the howl: its breath standing out of its mouth in three curved fronts, the fog bent round each
  FX_KINDS.a1ffHowl = (q, e, u) => { const c = X.at(e); for (let i = 0; i < 4; i++) { const k = clamp(u * 1.8 - i * 0.24, 0, 1); if (k <= 0 || k >= 1) continue; X.band(q, c.x + e.dir * k * 10, c.y - k * 6, 8 + 44 * easeOut(k), 5 * (1 - k * 0.6), e.dir > 0 ? -70 : -70, 20, 0.9, e.dir, [FG[0], FG[1], FG[2]], clamp((k - 0.35) / 0.65, 0, 1), e.seed + i, 0.9); } };
  // the big bite out of the fog: the whole jaw of fog round it, shut, then blown away
  FX_KINDS.a1ffMaw = (q, e, u) => { const shut = easeIn(Math.min(1, u * 5)), k = clamp((u - 0.22) / 0.78, 0, 1); for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const f = i / 12 - 0.5, h = hash2(i, s + 2, e.seed); X.puff(q, e.x + f * e.r * 2.4 * (1 + k * 0.5), e.y + s * (e.r * (0.95 - f * f * 2) * (1 - shut * 0.35) + k * 12) , (5 + 3 * h) * (1 - k * 0.2), clamp(k * 1.2 - h * 0.15, 0, 1), MI, e.seed + i * 3 + s, 0.5); } };
  // the lulling fog at their heads: two slow turns of it, sea-green on the near side, sinking as it thins
  const lull = front => (q, e, u) => { const k = clamp((u - 0.45) / 0.55, 0, 1), R = e.r * (1.5 - 0.5 * smooth(Math.min(1, u * 3))); for (let i = 0; i < 26; i++) { const f = i / 26, an = (f * 1.7 + u * 1.1) * TAU, y = e.y + Math.sin(an) * R * 0.34 + (f - 0.5) * 12 + u * 10; if (Math.sin(an) > 0 !== front) continue; X.puff(q, e.x + Math.cos(an) * R, y, 2 + 3 * Math.sin(f * Math.PI), clamp(k + (1 - Math.min(1, u * 6)) * 0.8, 0, 1), Math.sin(an) > 0.3 ? [FG[1], FG[2], MI[2]] : MI, e.seed + i, 0.5); } };  // (the far half of the ring goes behind them, so a face is never lost in it)
  FX_KINDS.a1ffLull = lull(true); FX_KINDS.a1ffLullB = lull(false); FX_FLOOR.add('a1ffLullB');
  X.ghosts(ART.fogfang, '#4fa890', { ffLunge: [-0.34, 0.04], ffSnap: [-0.1, 0.02], ffFade: [-0.1, 2.4], ffRelay: [-0.2, 0.05], ffRelay1: [-0.2, 0.9] });

  const ax0 = ART.fogfang.actFx;
  ART.fogfang.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [140, 240, 210], sd = 600 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.3, t0: T }); } };
    const nose = () => { const n = ffPoints(av.p || ART.fogfang.poses.idle).nose; return { ox: dir * Math.abs(n.x), oy: n.y }; };
    const draw = (k, T, life, r) => { if (due('43' + k, T)) Fx.kind('a1ffDraw', Object.assign({ v: av, r, t0: T, life, seed: sd }, nose())); };
    const bite = (k, L, c, d, r, tear, glow) => { put(k, L - 0.05, 'a1ffBite', { x: c.x, y: c.y, r, tear, dir: d, life: tear ? 0.38 : 0.34 }, glow || 40); put('r' + k, L, 'a1ffRoll', { x: c.fx, y: c.fy + 1, r: r * 1.7, n: tear ? 13 : 8, dir: d, life: 0.9 }); };
    if (id === 'ffHowl' && due('43hw', a.t0 + 0.55)) { Fx.kind('a1ffHowl', { v: av, ox: nose().ox, oy: nose().oy, dir, t0: a.t0 + 0.55, life: 1.15, seed: sd }); X.glow(V, { follow: av, r: 60, col: G, a: 0.24, t0: a.t0 + 0.5, life: 1.1, grow: true }); put('hr', a.t0 + 0.6, 'a1ffRoll', { x: a.actor.x, y: a.actor.y + 2, r: 46, n: 18, life: 1.6 }); }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'ffSnap') { if (!i) draw('d', L - 0.4, 0.34, 26); bite('b' + i, L, c, dir, i === 2 ? 15 : 11, i === 2, i === 2 ? 54 : 36); }
      if (id === 'ffLunge') { draw('d', L - 1.0, 0.66, 42); put('w', L - 0.3, 'a1ffWake', { x0: a.actor.x, x1: c.fx - dir * 14, y0: a.actor.y, y1: c.fy, run: 0.28, life: 1.1 }); bite('b', L, c, dir, 18, false, 64); put('m', L - 0.06, 'a1ffMaw', { x: c.x, y: c.y, r: 20, life: 0.8 }); }
      if (id === 'ffHowl') bite('b', L, c, dir, 13, true, 44);
      if (id === 'ffFade') {
        const back = i === 0 || i === 2, d = back ? -dir : dir, x = back ? c.fx + dir * 10 : c.x;
        put('e' + i, L - 0.36, 'a1ffEyes', { x: c.fx - d * 34, y: c.y - 4, life: 0.26 }); bite('b' + i, L, { x, y: c.y, fx: c.fx, fy: c.fy }, d, i === 3 ? 19 : 12, false, i === 3 ? 70 : 38);
        if (i === 3) put('m', L - 0.06, 'a1ffMaw', { x: c.fx, y: c.y, r: 26, life: 1 });
      }
      if (id === 'ffRelay') { const d = b.def.behind ? -dir : dir; bite('b' + i, L, c, d, i === a.blows.length - 1 ? 16 : 11, i === a.blows.length - 1, i === a.blows.length - 1 ? 56 : 36); }
      if (id === 'ffRelay1') { const d = i ? -dir : dir; bite('b' + i, L, i ? { x: c.fx + dir * 6, y: c.y, fx: c.fx, fy: c.fy } : c, d, i ? 16 : 12, !!i, 48); }
      if (id === 'ffLull') {          // no teeth in this one: the fog itself closes over them, round their heads, and turns there
        for (const h of ['', 'B']) put('l' + h + i, L - 0.12, 'a1ffLull' + h, { x: c.fx, y: c.y - 4, r: i ? 22 : 18, life: 1.1 }, h ? 0 : i ? 46 : 34); put('lr' + i, L, 'a1ffRoll', { x: c.fx, y: c.fy + 1, r: 24, n: 10, life: 1.1 });
      }
    });
  };
}
