'use strict';
// Fogfang (area 1 act 2): how it is drawn, how it moves, and its effects. docs/plan/16-monsters.md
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
const FF_BASE = { adv: 0, bk: 0, fl: 0, bx: 0, crouch: 0, lean: 0, lift: 0, air: 0, neck: 30, head: -14, mouth: 0, ear: 0, hackle: 0, tail: 18, sit: 0, go: 0, run: 0, fx: 0, hx: 0, paw: 0, mist: 0, yaw: 8, hyaw: 0, breath: 0, tilt: 0, gait: 0 };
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
  const away = (p.yaw || 0) > 90, go = clamp(p.go || 0, 0, 1), run = clamp(p.run || 0, 0, 1), air = clamp(p.air || 0, 0, 1);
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
    const q = Math.floor(t * 12) / 12 + id * 3.7, cyc = P => q % P;
    p.breath = Math.sin(q * 5.2);
    p.head += Math.sin(q * 1.1) * 3; p.neck += Math.sin(q * 0.8 + 1) * 2;
    p.crouch += Math.sin(q * 5.2) > 0.4 ? 0.5 : 0;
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
      p.neck -= 14 * k; p.head -= 8 * k; p.lean += 3 * k; p.crouch += 1.5 * k; p.ear = Math.max(p.ear, k); p.hackle = Math.max(p.hackle, k); p.mouth = Math.max(p.mouth, 0.28 * k + (k > 0.9 ? Math.sin(q * 30) * 0.03 : 0));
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
