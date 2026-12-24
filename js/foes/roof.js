'use strict';
// The Thing on the Roof (area 1 act 3's elite): how it is drawn, how it moves, and its effects. Its moves and kit are
// in js/foes/roof-moves.js.
//
// (redo, 2026-12-06: the user, "thing on the roof needs more attacks and needs to move more naturally and not at the
// weird pace it does, model could look a bit better".)
//
// A heavy thing of the deep mine, far bigger than a man, that hangs head down from the roof by its two hind legs. The
// hind legs are thick and jointed like a cave cricket's, the hooked feet sunk in the rock; its front legs fold up
// against its ribs like a mantis's, spikes out, and drop to the floor when it crawls. The body is a deep ribcage under
// near-black hide hung with long ragged hair, the ribs showing pale through it, a hump of shoulders, and down its back
// a row of bone spines. Its head is a long heavy skull with a brow like a shelf over six violet lamp eyes, three a
// side, and a long jaw of needle teeth that hangs open. Two long arms end in three hooked claws. A bony tail runs up
// into the dark like a rope it can fall on. Its one colour is the violet of its eyes and its venom, which glows
// through its ribs when it is about to spit.
//
// It hangs like a weight on a rope, and that drives how it moves: it swings (sw, degrees about where its feet grip
// the roof) like a pendulum, and its blows come at the bottom of a swing, the body's whole weight behind the claws.
// Its idle is that pendulum, one swing every 2.9 s. When it creeps along the roof, its body trails behind and swings
// past when it stops. Falls are fast (gravity), climbs are hard work.
//
// Its own skeleton (none of the shared rigs):
//  - the pelvis (px, py) and the spine running from it at sa degrees (-90: hanging straight down; 0: forward, as it
//    crawls on the floor), bent by bend toward its back; the chest at its end, the neck, and the skull at ha degrees
//    off the spine. Its back faces +90 from the spine: hanging, its back is to the hero and the head bends back to him;
//  - the whole hanging body turned by sw about the grip (gx, the roof): the pendulum. The head turns back against
//    the swing by 0.6 of it, so its eyes stay on the party while the body swings under them;
//  - four legs off the pelvis, each two long bones solved to reach its foot, and a hooked foot: the hind feet hooked
//    in the roof (grip) or set on the floor or free; the front ones folded on its ribs while it hangs (fold), walking
//    on the roof (fold 0), on the floor, free, or raised to strike (rais, the feet at nfx nfy / ffx ffy);
//  - two arms off the chest, each solved to reach its hand (nhx, nhy: the near hand; fhx, fhy: the far one);
//  - the tail from the pelvis to its tip: up in the roof (tr 1) or lying on the floor behind it (tr 0), ts its slack.
// Points are build units: x forward (toward the hero), y up from the floor. Drawn mirrored (it faces left), RF.k times.

const RF = {
  tilt: 0.5, k: 1.25,
  pal: {
    hide: [['#0e0c12', '#1a1720', '#28242f', '#38333f', '#4c4654', '#655e6e', '#857e8c'], 'body', 1],
    limb: [['#0a090e', '#15131a', '#221f28', '#322e38', '#46404c', '#5e5866', '#7c7584'], 'body', 1],
    bone: [['#1c1a18', '#38342e', '#5c564c', '#868070', '#b2ab98', '#d8d2c0', '#f2eee2'], 'bone', 0],
    rib: [['#100e12', '#1e1b20', '#2e2a2e', '#443f40', '#5e5852', '#7a7468'], 'bone', 0],
    mouth: [['#080206', '#160410', '#2a081c', '#44102e', '#5e1a40'], 'body', 5],
    venom: [['#1a0624', '#3e0e58', '#6e22a0', '#a456e0', '#d8a8ff'], 'fire', 9],
  },
  light: { eye: '#f6e8ff', glow: '#b67cff' },
  hair: ['#040406', '#0a090d', '#131118', '#1d1a23', '#2a2631', '#3e3946', '#5a5462'].map(PK),
  coat: ['#0c0a10', '#18151d', '#252129', '#36313c', '#4c4654', '#6a6372'].map(PK),
  fur: ['#060509', '#121016', '#1e1b23', '#2e2a35', '#46404e', '#625b6c', '#837b8e', '#a69eb0'].map(PK),
  knob: ['#2a2622', '#6a6458', '#a8a090', '#e0dacb'].map(PK),
  vio: ['#24083e', '#5a20a0', '#9a5ae8', '#d8b8ff', '#ffffff'].map(PK),
  tooth: PK('#ece6d6'), toothD: PK('#8a8274'), dark: PK('#020203'),
};
const RF_ROOF = 232, RF_LEG = [40, 56], RF_ARM = [44, 46], RF_SPINE = 46, RF_NECK = 13, RF_SKULL = 27;
// the feet: where each grips the roof (about the grip, gx), stands on the floor (about the pelvis), the way it is
// flung when free (off fa), its hip on the pelvis (along the spine) and its depth. Near front, far front, near back,
// far back.
const RF_FEET = [
  { roof: 30, floor: -30, free: -16, hip: 7, d: 8, front: 1, ph: 0 },
  { roof: 17, floor: -20, free: -5, hip: 6, d: -8, front: 1, ph: 0.5 },
  { roof: 24, floor: -72, free: 7, hip: -2, d: 8, front: -1, kx: 1, ph: 0.5 },
  { roof: -26, floor: -60, free: 18, hip: -1, d: -8, front: -1, kx: -1, ph: 0 },
];

// ---------------------------------------------------------------- how it is built and moves
// Pose channels (see above): adv px py sa bend ha jaw glow claw nhx nhy fhx fhy gx grip free fa fd step tr ts flr
//   sw    degrees the hanging body is swung about the grip (+: its lower end toward the hero)
//   fold  0..1 the front legs folded on its ribs while it grips the roof   rais  0..1 (not fl: the view reads fl as a mirror flip) the front feet raised to nfx nfy / ffx ffy
//   hl    the hair's lean (degrees, set from sw: lags behind it)          flr  0..1: it is on the floor
//   hov  set from the body: where its tag hangs        blink, twitch  set by its idle        yaw hyaw  turned / the head turned
const RF_BASE = { adv: 0, hov: 120, px: 0, py: 146, sa: -92, bend: -3, ha: 72, jaw: 0.15, glow: 0.5, claw: 0.2,
  nhx: 18, nhy: 36, fhx: -4, fhy: 42, gx: 0, grip: 1, free: 0, fa: 90, fd: 0.92, step: 0, tr: 1, ts: 0.3, flr: 0,
  sw: 0, fold: 1, rais: 0, nfx: 30, nfy: 40, ffx: 20, ffy: 40, hl: 0,
  blink: 0, twitch: 0, yaw: 16, hyaw: 0, breath: 0 };
const rfDir = a => ({ x: Math.cos(a * D2R), y: Math.sin(a * D2R) });
const rfRot = (q, o, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), x = q.x - o.x, y = q.y - o.y; return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
// A pose. nh / fh: [x, y] where that hand must be on the stage after the swing (a blow placed exactly on its target):
// turned back through sw into the hanging frame the hands are given in.
function rfPose(o) {
  const p = Object.assign({}, RF_BASE, o), piv = { x: p.gx || 0, y: RF_ROOF };
  for (const [k, X, Y] of [['nh', 'nhx', 'nhy'], ['fh', 'fhx', 'fhy']]) if (o[k]) { const q = rfRot({ x: o[k][0], y: o[k][1] }, piv, -(p.sw || 0) * (1 - clamp(p.flr, 0, 1))); p[X] = q.x; p[Y] = q.y; delete p[k]; }
  p.hl = p.sw * (1 - clamp(p.flr, 0, 1));
  p.hov = Math.max(46, rfHeadY(p) + 26);
  return p;
}
function rfHeadY(p) { const J = rfJoints(p); return Math.max(J.N.y, J.snout.y); }

// two bones from a to b (lengths L1, L2), the joint bent toward pref; b is pulled in if out of reach
function rfIK(a, b, L1, L2, pref) {
  let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3;
  const L = L1 + L2 - 0.02;
  if (d > L) { b = { x: a.x + dx / d * L, y: a.y + dy / d * L }; dx = b.x - a.x; dy = b.y - a.y; d = L; }
  // (and never nearer than the two bones can fold: a foot drawn into the hip would throw the knee far out)
  const Lm = Math.abs(L1 - L2) + 1;
  if (d < Lm) { const k0 = d > 1e-3 ? 1 / d : 0; dx = (k0 ? dx * k0 : 0) * Lm; dy = (k0 ? dy * k0 : 1) * Lm; b = { x: a.x + dx, y: a.y + dy }; d = Lm; }
  const ux = dx / d, uy = dy / d, al = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - al * al));
  let nx = -uy, ny = ux;
  if (nx * pref.x + ny * pref.y < 0) { nx = -nx; ny = -ny; }
  return { j: { x: a.x + ux * al + nx * h, y: a.y + uy * al + ny * h }, e: b };
}

function rfJoints(p) {
  const k = RF.k, T = q => ({ x: -q.x * k, y: -q.y * k });
  const flr = clamp(p.flr, 0, 1), th = (p.sw || 0) * (1 - flr), piv = { x: p.gx || 0, y: RF_ROOF }, R = q => (th ? rfRot(q, piv, th) : q);
  const at = (o, v, l) => ({ x: o.x + v.x * l, y: o.y + v.y * l });
  // the body in its hanging frame, then swung about the grip
  const P0 = R({ x: p.px, y: p.py }), sa = p.sa + th, s = rfDir(sa), s2a = sa + (p.bend || 0), s2 = rfDir(s2a), nb = { x: -s.y, y: s.x };
  const Mid = at(P0, s, RF_SPINE * 0.5), C = at(Mid, s2, RF_SPINE * 0.5);
  const N = at(C, rfDir(s2a + p.ha * 0.4), RF_NECK), hd = s2a + p.ha - th * 0.6, hv = rfDir(hd), hu = rfDir(hd + 90);
  const snout = at(N, hv, RF_SKULL), hinge = at(N, hv, 4), jd = rfDir(hd - 10 - 48 * clamp(p.jaw, 0, 1)), jaw = at(hinge, jd, 17);
  // the legs
  const g = clamp(p.grip, 0, 1), f = clamp(p.free, 0, 1) * (1 - g), fl0 = Math.max(0, 1 - g - f), L = RF_LEG[0] + RF_LEG[1];
  const legs = RF_FEET.map((F, i) => {
    const hip = at(P0, s, F.hip), fr = F.front > 0;
    const ph = ((p.step || 0) + F.ph) % 1, sw = ph < 0.5, u = sw ? ph / 0.5 : (ph - 0.5) / 0.5;
    const dx = sw ? lerp(-7, 7, smooth(u)) : lerp(7, -7, u), lift = sw ? Math.sin(Math.PI * u) * 8 : 0;
    const roof = { x: (p.gx || 0) + F.roof + dx, y: RF_ROOF - lift };
    const floor = { x: p.px + F.floor + dx, y: lift };
    const fv = rfDir(p.fa + F.free + th), free = at(hip, fv, L * clamp(p.fd, 0.2, 1));
    let foot = { x: roof.x * g + free.x * f + floor.x * fl0, y: roof.y * g + free.y * f + floor.y * fl0 };
    let pref = { x: (F.kx || F.front) * g - 0.5 * fl0 + nb.x * f, y: -0.3 * g + fl0 + nb.y * f };
    // the front legs: folded on the ribs while it hangs (the feet tucked under the chest, the knees up by the hips)
    if (fr) {
      const fo = clamp(p.fold, 0, 1) * g;
      if (fo > 0) {
        const tuck = at(at(P0, s, 24 + (i ? 2 : 0)), nb, -9 - (i ? 2 : 0));
        foot = { x: lerp(foot.x, tuck.x, fo), y: lerp(foot.y, tuck.y, fo) };
        pref = { x: lerp(pref.x, -nb.x * 0.7 - s.x, fo), y: lerp(pref.y, -nb.y * 0.7 - s.y, fo) };
      }
      const r = clamp(p.rais, 0, 1);
      if (r > 0) {
        const tg = i ? { x: p.ffx, y: p.ffy } : { x: p.nfx, y: p.nfy };
        foot = { x: lerp(foot.x, tg.x, r), y: lerp(foot.y, tg.y, r) };
        pref = { x: lerp(pref.x, -0.2, r), y: lerp(pref.y, 1, r) };
      }
    }
    const r = rfIK(hip, foot, RF_LEG[0], RF_LEG[1], pref);
    return { hip, knee: r.j, foot: r.e, d: F.d, front: F.front, i };
  });
  // the arms: off the chest, the elbows bent back; the hands given in the hanging frame, swung with it
  const arms = [[p.nhx, p.nhy, 8], [p.fhx, p.fhy, -8]].map(([x, y, d]) => {
    const sh = at(C, s2, -4), hq = R({ x, y }), r = rfIK(sh, { x: hq.x, y: Math.max(0.5, hq.y) }, RF_ARM[0], RF_ARM[1], { x: -0.8 - 0.4 * s2.x, y: 0.5 + 1.5 * flr });
    return { sh, el: r.j, hand: r.e, d };
  });
  // the tail: a curve from the pelvis to its tip, its slack sagging it
  const tb = at(P0, s, -7), tr = clamp(p.tr, 0, 1);
  const tip = { x: lerp(p.px - 84, (p.gx || 0) - 54, tr), y: lerp(3, RF_ROOF + 46, tr) };
  const c1 = at(tb, s, -26), sag = (p.ts || 0) * 40;
  const tail = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
    let x = a * tb.x + b * (c1.x - sag * 0.3) + c * tip.x, y = a * tb.y + b * (c1.y - sag) + c * tip.y;
    x += Math.sin(u * 7 + (p.step || 0) * 2) * 2 * u * (1 - tr * 0.6);
    tail.push({ x, y: Math.max(2, y) });
  }
  return { T, k, P0, Mid, C, N, s, s2, nb, hd, hv, hu, snout, hinge, jaw, legs, arms, tail, th };
}

// a pose part of the way from one pose to another (an in-between on a path that doesn't stop)
const rfMix = (A, B, k) => { const p = {}; for (const c in A) p[c] = A[c] + (B[c] - A[c]) * k; p.hov = Math.max(46, rfHeadY(p) + 26); return p; };
const RP = rfPose;
// the floor stance, the base of every floor pose
const RF_FL = { px: -6, py: 44, sa: 20, bend: -15, ha: -20, jaw: 0.2, glow: 0.6, claw: 0.3, nhx: 40, nhy: 0, fhx: 28, fhy: 0, grip: 0, tr: 0, ts: 0.5, flr: 1, yaw: 18 };
const FP = o => RP(Object.assign({}, RF_FL, o));

const RF_POSES = {
  // ---- hanging from the roof
  idle: RP({}),
  // ---- brought down: on its back on the floor (sa 180: the chest behind the pelvis, its back to the floor), the legs
  // curled up, the arms flung out, the tail slack across the floor. Dead: the same, slumped, the eyes out
  crash: RP({ px: 2, py: 15, sa: 180, bend: 4, ha: 30, jaw: 0.6, glow: 0.3, claw: 0.6, nhx: -6, nhy: 3, fhx: -50, fhy: 10, grip: 0, free: 1, fa: 75, fd: 0.55, tr: 0, ts: 0.2, flr: 1, yaw: 22 }),
  down: RP({ px: 2, py: 17, sa: 180, bend: 0, ha: 40, jaw: 0.8, glow: -1, claw: 0.1, nhx: -2, nhy: 2, fhx: -54, fhy: 3, grip: 0, free: 1, fa: 110, fd: 0.42, tr: 0, ts: 0.1, flr: 1, yaw: 22 }),
  // ---- on the floor: low on six limbs like a spider, the pelvis high, the knees up over its back, the head low and
  // forward, the arms planted before it
  flIdle: FP({}),

  // ---- creeping along the roof (shared by the moves that go to him): the front legs reach up and walk too, the body
  // trails behind the grip as it goes and swings on past when it stops
  goA: RP({ adv: 0.7, step: 2.2, sw: -14, fold: 0.15, nhx: 2, nhy: 32, fhx: -20, fhy: 38, glow: 0.6, ha: 78 }),
  goB: RP({ adv: 1, step: 3, sw: -4, fold: 0.6, glow: 0.7, ha: 74 }),
  goHome: RP({ adv: 0, step: 0.5, sw: 9, fold: 0.3, nhx: 20, nhy: 30, fhx: -2, fhy: 34 }),

  // ---- Hanging Rake: swung like a pendulum; the forehand on the swing out, the backhand on the swing back, a pump up
  // high behind, and both arms with the whole body at the bottom of the biggest swing
  rkOver: RP({ adv: 1, step: 3, sw: 10, nhx: 4, nhy: 28, fhx: -16, fhy: 32, glow: 0.7, ha: 70 }),
  rkBack: RP({ adv: 1, step: 3, sw: -22, py: 150, bend: 8, ha: 84, nhx: -26, nhy: 66, fhx: -32, fhy: 54, claw: 1, jaw: 0.4, glow: 0.9 }),
  rk1: RP({ adv: 1, step: 3, sw: 14, bend: -8, ha: 60, nh: [42, 16], fhx: -24, fhy: 50, claw: 1, jaw: 0.8, glow: 1 }),
  rk1F: RP({ adv: 1, step: 3, sw: 25, bend: -10, ha: 52, nh: [70, 36], fhx: -12, fhy: 42, claw: 0.7, jaw: 0.5, glow: 0.9 }),
  rk2: RP({ adv: 1, step: 3, sw: 12, bend: 4, ha: 64, fh: [40, 18], nhx: 8, nhy: 58, claw: 1, jaw: 0.8, glow: 1 }),
  rk2F: RP({ adv: 1, step: 3, sw: -6, bend: 8, ha: 78, fh: [6, 40], nhx: -8, nhy: 54, claw: 0.8, jaw: 0.4, glow: 0.9 }),
  rkHigh: RP({ adv: 1, step: 3, sw: -32, py: 156, bend: 18, ha: 96, nhx: -40, nhy: 92, fhx: -48, fhy: 84, claw: 1, jaw: 0.6, glow: 1, breath: 0.4 }),
  rkTop: RP({ adv: 1, step: 3, sw: -35, py: 158, bend: 22, ha: 100, nhx: -46, nhy: 100, fhx: -54, fhy: 92, claw: 1, jaw: 0.8, glow: 1, breath: 0.5 }),
  rk3: RP({ adv: 1, step: 3, sw: 8, py: 144, bend: -10, ha: 56, nh: [44, 14], fh: [36, 12], claw: 1, jaw: 1, glow: 1 }),
  rk3F: RP({ adv: 1, step: 3, sw: 30, py: 146, bend: -12, ha: 48, nh: [82, 42], fh: [74, 36], claw: 0.7, jaw: 0.6, glow: 0.9 }),
  rkRet: RP({ adv: 1, step: 3, sw: -14, ha: 80, nhx: 4, nhy: 34, fhx: -18, fhy: 40, glow: 0.7 }),
  rkRet2: RP({ adv: 1, step: 3, sw: 6, glow: 0.6 }),

  // ---- Venom Rain: hauled up on its legs, the venom glowing up through its ribs; each gob whips the body and snaps
  // the head down, and the body swings back from it
  vrDraw: RP({ py: 156, sw: -5, ha: 88, jaw: 0.3, nhx: 8, nhy: 40, fhx: -14, fhy: 44, glow: 0.7, breath: 0.5 }),
  vrSwell: RP({ py: 162, sw: -10, bend: 10, ha: 98, jaw: 0.5, nhx: 4, nhy: 50, fhx: -16, fhy: 54, glow: 0.85, breath: 1 }),
  vrCock1: RP({ py: 162, sw: -14, bend: 12, ha: 104, jaw: 0.35, nhx: 2, nhy: 54, fhx: -18, fhy: 56, glow: 0.9, breath: 1 }),
  vrSpit1: RP({ py: 152, sw: 5, bend: -8, ha: 34, jaw: 1, nhx: -10, nhy: 44, fhx: -24, fhy: 48, glow: 1, breath: 0.4 }),
  vrRec1: RP({ py: 154, sw: -3, bend: -2, ha: 56, jaw: 0.6, nhx: -4, nhy: 44, fhx: -18, fhy: 48, glow: 0.85, breath: 0.6 }),
  vrCock2: RP({ py: 158, sw: -10, bend: 10, ha: 100, jaw: 0.35, nhx: 0, nhy: 50, fhx: -16, fhy: 52, glow: 0.9, breath: 1 }),
  vrSpit2: RP({ py: 150, sw: 7, bend: -10, ha: 30, jaw: 1, nhx: -12, nhy: 42, fhx: -26, fhy: 46, glow: 1, breath: 0.4 }),
  vrRec2: RP({ py: 154, sw: -2, bend: -2, ha: 58, jaw: 0.6, nhx: -4, nhy: 44, fhx: -18, fhy: 48, glow: 0.85, breath: 0.6 }),
  vrCock3: RP({ py: 162, sw: -16, bend: 14, ha: 108, jaw: 0.35, nhx: 0, nhy: 56, fhx: -18, fhy: 58, glow: 0.9, breath: 1 }),
  vrSpit3: RP({ py: 150, sw: 6, bend: -10, ha: 32, jaw: 1, nhx: -12, nhy: 42, fhx: -26, fhy: 46, glow: 1, breath: 0.4 }),
  vrHeave: RP({ py: 168, sw: -20, bend: 20, ha: 112, jaw: 0.6, nhx: -8, nhy: 80, fhx: -22, fhy: 84, glow: 1, breath: 1, claw: 0.8 }),
  vrBig: RP({ py: 172, sw: -24, bend: 26, ha: 118, jaw: 0.9, nhx: -10, nhy: 92, fhx: -26, fhy: 94, glow: 1, breath: 1, claw: 1 }),
  vrSpit4: RP({ py: 146, sw: 12, bend: -14, ha: 26, jaw: 1, nhx: 30, nhy: 30, fhx: 18, fhy: 26, glow: 1, claw: 1, breath: 0 }),
  vrRec4: RP({ py: 148, sw: 16, bend: -8, ha: 44, jaw: 0.7, nhx: 26, nhy: 32, fhx: 12, fhy: 30, glow: 0.8, claw: 0.6, breath: 0.2 }),
  vrSettle: RP({ sw: -6, ha: 70, jaw: 0.25, glow: 0.6 }),

  // ---- Snatch: over the one at the back, a swing back, a swoop that closes both hands on them, hauled up to the
  // roof, shaken, and flung down
  snBack: RP({ adv: 1, step: 3, sw: -24, py: 152, bend: 10, ha: 86, nhx: -30, nhy: 62, fhx: -38, fhy: 56, claw: 1, jaw: 0.6, glow: 0.9 }),
  snGrab: RP({ adv: 1, step: 3, sw: 10, py: 138, bend: -8, ha: 54, nh: [30, 22], fh: [26, 28], claw: 0.35, jaw: 0.9, glow: 1 }),
  snGrabF: RP({ adv: 1, step: 3, sw: 6, py: 140, bend: -6, ha: 58, nh: [28, 26], fh: [24, 32], claw: 0.25, jaw: 0.7, glow: 1 }),
  snHaul: RP({ adv: 1, step: 3, sw: -16, py: 172, bend: 14, ha: 80, nh: [4, 92], fh: [0, 96], claw: 0.25, jaw: 0.6, glow: 1 }),
  snShake: RP({ adv: 1, step: 3, sw: -8, py: 176, bend: 10, ha: 74, nh: [10, 100], fh: [6, 104], claw: 0.25, jaw: 1, glow: 1 }),
  snShake2: RP({ adv: 1, step: 3, sw: -14, py: 174, bend: 14, ha: 82, nh: [2, 96], fh: [-2, 100], claw: 0.25, jaw: 0.8, glow: 1 }),
  snFling: RP({ adv: 1, step: 3, sw: 8, py: 166, bend: -6, ha: 50, nh: [28, 84], fh: [24, 88], claw: 1, jaw: 0.9, glow: 1 }),
  snWatch: RP({ adv: 1, step: 3, sw: 14, py: 160, bend: -10, ha: 34, nhx: 20, nhy: 40, fhx: 8, fhy: 46, claw: 0.8, jaw: 1, glow: 1 }),
  snRet: RP({ adv: 1, step: 3, sw: -8, ha: 70, glow: 0.7 }),
  // (more moves, Thing on the Roof) the grab blocked in time: its claws are knocked aside up and back off him, the
  // whole body recoils into a swing away, comes back glaring, coils, and snaps in at his face, stopping short, with a
  // hiss (state() swaps these in for the haul, the shakes and the fling, on the same times, when fightEscaped)
  snKnock: RP({ adv: 1, step: 3, sw: -10, py: 146, bend: 6, ha: 86, nh: [8, 70], fh: [-4, 64], claw: 1, jaw: 0.8, glow: 1 }),
  snRecoil: RP({ adv: 1, step: 3, sw: -24, py: 156, bend: 14, ha: 100, nhx: -34, nhy: 84, fhx: -42, fhy: 76, claw: 1, jaw: 0.5, glow: 0.9 }),
  snBalk: RP({ adv: 1, step: 3, sw: -8, py: 150, bend: 6, ha: 64, nhx: -12, nhy: 58, fhx: -22, fhy: 54, claw: 0.7, jaw: 0.25, glow: 1 }),
  snBalk2: RP({ adv: 1, step: 3, sw: -16, py: 156, bend: 12, ha: 80, nhx: -24, nhy: 68, fhx: -32, fhy: 62, claw: 1, jaw: 0.6, glow: 1 }),
  snSnarl: RP({ adv: 1, step: 3, sw: 10, py: 144, bend: -8, ha: 42, nh: [12, 48], fh: [6, 54], claw: 1, jaw: 1, glow: 1 }),
  snHiss: RP({ adv: 1, step: 3, sw: 5, py: 146, bend: -4, ha: 50, nh: [4, 56], fh: [-2, 62], claw: 0.8, jaw: 0.9, glow: 1 }),

  // ---- Long Sweep: over the party, swung far back with one arm stretched out behind, then the whole body brought
  // through along the row, the claws through each of them in turn, and on up past
  swGo: RP({ adv: 0.75, step: 2.5, sw: -16, fold: 0.15, nhx: 0, nhy: 34, fhx: -20, fhy: 40, glow: 0.6, ha: 78 }),
  swBack: RP({ adv: 1, step: 3, sw: -38, py: 154, bend: 16, ha: 94, nhx: -60, nhy: 74, fhx: -30, fhy: 64, claw: 1, jaw: 0.5, glow: 1 }),
  sw1: RP({ adv: 1, step: 3, sw: 0, py: 142, bend: -4, ha: 66, nh: [26, 18], fhx: -30, fhy: 56, claw: 1, jaw: 0.9, glow: 1 }),
  sw2: RP({ adv: 1, step: 3, sw: 10, py: 142, bend: -6, ha: 60, nh: [44, 16], fhx: -26, fhy: 54, claw: 1, jaw: 1, glow: 1 }),
  sw3: RP({ adv: 1, step: 3, sw: 20, py: 144, bend: -8, ha: 54, nh: [62, 18], fhx: -22, fhy: 52, claw: 1, jaw: 1, glow: 1 }),
  sw3F: RP({ adv: 1, step: 3, sw: 34, py: 148, bend: -12, ha: 46, nh: [92, 52], fhx: -12, fhy: 46, claw: 0.6, jaw: 0.6, glow: 0.9 }),
  swRet: RP({ adv: 1, step: 3, sw: -12, ha: 80, glow: 0.7 }),

  // ---- Shriek: hauled up tight, the chest swelling, the head drawn back; it drops on its legs and screams down at
  // them, three pulses of it, the arms flung back
  shDraw: RP({ py: 168, sw: -6, bend: 12, ha: 100, jaw: 0.1, nhx: 6, nhy: 74, fhx: -8, fhy: 78, glow: 0.8, breath: 0.8, claw: 0.6 }),
  shDraw2: RP({ py: 174, sw: -10, bend: 18, ha: 112, jaw: 0.05, nhx: 2, nhy: 84, fhx: -12, fhy: 86, glow: 1, breath: 1, claw: 1 }),
  sh1: RP({ py: 140, sw: 6, bend: -12, ha: 40, jaw: 1, nhx: -34, nhy: 64, fhx: -44, fhy: 52, glow: 1, breath: 0.2, claw: 1 }),
  sh1F: RP({ py: 142, sw: 10, bend: -14, ha: 36, jaw: 1, nhx: -38, nhy: 60, fhx: -48, fhy: 48, glow: 1, breath: 0.1, claw: 1 }),
  // (v0.89.1, plan 43: the second and third screams came out of a body that hardly moved) it swings back with the second,
  // gulps air and bunches up, then throws itself into the last
  sh2: RP({ py: 151, sw: -8, bend: -3, ha: 60, jaw: 0.95, nhx: -22, nhy: 72, fhx: -48, fhy: 62, glow: 1, claw: 1 }),
  shGulp: RP({ py: 164, sw: -9, bend: 10, ha: 88, jaw: 0.25, nhx: -6, nhy: 78, fhx: -20, fhy: 80, glow: 0.9, breath: 0.8, claw: 0.7 }),
  sh3J: RP({ py: 130, sw: 13, bend: -21, ha: 27, jaw: 1, nhx: -44, nhy: 50, fhx: -54, fhy: 38, glow: 1, claw: 1 }),
  sh3: RP({ py: 136, sw: 9, bend: -16, ha: 34, jaw: 1, nhx: -40, nhy: 58, fhx: -50, fhy: 46, glow: 1, claw: 1 }),
  sh3F: RP({ py: 140, sw: 4, bend: -10, ha: 46, jaw: 0.8, nhx: -30, nhy: 54, fhx: -40, fhy: 46, glow: 0.9, claw: 0.8 }),
  shShake: RP({ sw: -5, ha: 76, jaw: 0.3, glow: 0.7, claw: 0.4 }),

  // ---- Roof Fall: hauled up tight to the roof and gone along it into the dark over them; the head comes down out of
  // the dark and the six eyes light one by one; it lets go and drops like a stone on the nearest, the tail snaps it
  // back up, and it climbs the tail hand over hand while the rocks it shook loose come down on all of them
  fFHaul: RP({ py: 174, bend: 26, ha: 104, nhx: 8, nhy: 148, fhx: -6, fhy: 152, fold: 0.5, glow: 0.3, ts: 0.7 }),
  fFGo: RP({ adv: 0.6, step: 3, py: 180, bend: 30, ha: 100, nhx: 8, nhy: 156, fhx: -6, fhy: 160, fold: 0.1, glow: 0.15, ts: 0.8 }),
  fFStop: RP({ adv: 1, step: 3.5, py: 182, sw: -6, bend: 30, ha: 98, nhx: 8, nhy: 158, fhx: -6, fhy: 162, fold: 0.3, glow: 0.15, ts: 0.8 }),
  fFEyes: RP({ adv: 1, step: 3.5, py: 178, bend: 26, ha: 30, nhx: 10, nhy: 150, fhx: -4, fhy: 154, fold: 0.6, glow: 1, jaw: 0.25, ts: 0.8 }),
  fFEyes2: RP({ adv: 1, step: 3.5, py: 175, sw: 1, bend: 22, ha: 24, nhx: 14, nhy: 146, fhx: -2, fhy: 150, fold: 0.7, glow: 1, jaw: 0.5, claw: 0.8, ts: 0.8 }),
  fFLet: RP({ adv: 1, step: 3.5, py: 170, sa: -90, bend: 0, ha: 30, grip: 0, free: 1, fa: 80, fd: 0.9, nhx: 44, nhy: 186, fhx: -40, fhy: 182, glow: 1, claw: 1, jaw: 0.7, ts: 0.5 }),
  fFSlam: RP({ adv: 1, step: 3.5, px: 2, py: 66, sa: -95, bend: 6, ha: 24, grip: 0, free: 1, fa: 96, fd: 0.8, nhx: 34, nhy: 2, fhx: -16, fhy: 4, glow: 1, claw: 1, jaw: 1, ts: 0 }),
  fFSlamF: RP({ adv: 1, step: 3.5, px: 0, py: 58, sa: -93, bend: 8, ha: 34, grip: 0, free: 1, fa: 104, fd: 0.7, nhx: 42, nhy: 2, fhx: -26, fhy: 3, glow: 0.9, claw: 0.6, jaw: 0.6, ts: 0 }),
  fFYank: RP({ adv: 1, step: 3.5, px: -2, py: 112, sa: -96, ha: 60, grip: 0, free: 1, fa: 112, fd: 0.6, nhx: -10, nhy: 120, fhx: -16, fhy: 100, glow: 0.8, claw: 0.8, jaw: 0.3, ts: 0 }),
  fFHang: RP({ adv: 1, step: 3.5, px: -3, py: 126, sa: -96, ha: 64, grip: 0, free: 1, fa: 104, fd: 0.7, nhx: -14, nhy: 150, fhx: -10, fhy: 136, glow: 0.8, claw: 0.8, jaw: 0.3, ts: 0 }),
  fFClimb1: RP({ adv: 1, step: 3.5, px: -3, py: 146, sa: -96, ha: 68, grip: 0, free: 1, fa: 96, fd: 0.85, nhx: -24, nhy: 196, fhx: -14, fhy: 172, glow: 0.7, claw: 0.8, jaw: 0.4, ts: 0 }),
  fFClimb2: RP({ adv: 1, step: 3.5, px: -3, py: 166, sa: -96, ha: 70, grip: 0, free: 1, fa: 92, fd: 0.95, nhx: -20, nhy: 214, fhx: -28, fhy: 204, glow: 0.7, claw: 0.8, jaw: 0.5, ts: 0.1 }),
  fFGrip: RP({ adv: 1, step: 3.5, py: 150, sw: 10, ha: 74, glow: 0.6, ts: 0.2 }),

  // ---- Thrash (on the floor): scuttles at him, rears and claws twice fast, coils and lunges with its jaws, then
  // rears up tall and brings both arms down on him
  thRun1: FP({ adv: 0.45, step: 1, px: -2, py: 40, sa: 12, bend: -12, nhx: 50, nhy: 6, fhx: 30, fhy: 0, glow: 0.7 }),
  thRun2: FP({ adv: 0.85, step: 1.8, px: 0, py: 42, sa: 16, bend: -14, ha: -22, nhx: 40, nhy: 0, fhx: 44, fhy: 6, glow: 0.7 }),
  thRear: FP({ adv: 1, step: 2, px: -14, py: 48, sa: 55, bend: -10, ha: -52, nhx: 10, nhy: 98, fhx: -4, fhy: 94, glow: 0.9, claw: 1, jaw: 0.5 }),
  th1A: FP({ adv: 1, step: 2, px: -16, py: 50, sa: 62, bend: -8, ha: -58, nhx: -14, nhy: 118, fhx: 2, fhy: 90, glow: 0.9, claw: 1, jaw: 0.6 }),
  th1: FP({ adv: 1, step: 2, px: -4, py: 46, sa: 40, bend: -20, ha: -40, nhx: 32, nhy: 18, fhx: 2, fhy: 80, glow: 1, claw: 1, jaw: 0.8 }),
  th1F: FP({ adv: 1, step: 2, px: -2, py: 44, sa: 34, bend: -20, ha: -36, nhx: 20, nhy: 3, fhx: 0, fhy: 86, glow: 0.9, claw: 0.8, jaw: 0.6 }),
  th2: FP({ adv: 1, step: 2, px: 0, py: 45, sa: 36, bend: -20, ha: -38, nhx: 6, nhy: 60, fhx: 32, fhy: 16, glow: 1, claw: 1, jaw: 0.8 }),
  th2F: FP({ adv: 1, step: 2, px: 0, py: 44, sa: 32, bend: -18, ha: -34, nhx: 4, nhy: 66, fhx: 20, fhy: 3, glow: 0.9, claw: 0.8, jaw: 0.5 }),
  th3A: FP({ adv: 1, step: 2, px: -30, py: 36, sa: 6, bend: -22, ha: 6, nhx: 26, nhy: 0, fhx: 14, fhy: 0, ts: 0.6, glow: 0.9, claw: 0.6, jaw: 0.6 }),
  th3B: FP({ adv: 1, step: 2, px: -44, py: 30, sa: 0, bend: -24, ha: 14, nhx: 16, nhy: 0, fhx: 4, fhy: 0, ts: 0.7, glow: 1, claw: 0.6, jaw: 1 }),
  th3: FP({ adv: 1, step: 2, px: -20, py: 34, sa: -2, bend: -8, ha: -10, nhx: 30, nhy: 0, fhx: 20, fhy: 0, ts: 0.4, glow: 1, claw: 0.6, jaw: 1 }),
  th3F: FP({ adv: 1, step: 2, px: -18, py: 36, sa: 2, bend: -10, nhx: 32, nhy: 0, fhx: 22, fhy: 0, glow: 0.9, claw: 0.5, jaw: 0.3 }),
  th4A: FP({ adv: 1, step: 2, px: -20, py: 52, sa: 68, bend: -6, ha: -64, nhx: -2, nhy: 126, fhx: -14, fhy: 120, glow: 1, claw: 1, jaw: 0.6 }),
  th4B: FP({ adv: 1, step: 2, px: -24, py: 56, sa: 78, bend: 0, ha: -70, nhx: -22, nhy: 136, fhx: -32, fhy: 128, glow: 1, claw: 1, jaw: 0.9 }),
  th4: FP({ adv: 1, step: 2, px: -2, py: 40, sa: 18, bend: -24, ha: -40, nhx: 34, nhy: 14, fhx: 28, fhy: 10, glow: 1, claw: 1, jaw: 1 }),
  th4F: FP({ adv: 1, step: 2, px: 2, py: 36, sa: 10, bend: -20, ha: -30, nhx: 38, nhy: 0, fhx: 32, fhy: 0, glow: 0.8, claw: 0.6, jaw: 0.5 }),
  thBackA: FP({ adv: 0.55, step: 1.2, px: -6, py: 42, sa: 18, bend: -14, nhx: 46, nhy: 4, fhx: 26, fhy: 0, glow: 0.7 }),
  thBackB: FP({ adv: 0.1, step: 0.3, px: -6, py: 43, sa: 19, nhx: 38, nhy: 0, fhx: 30, fhy: 4 }),

  // ---- Frenzy (on the floor): it rears up on its hind legs and strikes with the other four: the arms, one then the
  // other; the front legs stabbing down, one then the other; a bite; and then all four brought down on him at once
  frRun: FP({ adv: 0.55, step: 1, px: -2, py: 40, sa: 12, bend: -12, nhx: 50, nhy: 6, fhx: 30, fhy: 0, glow: 0.7 }),
  frRun2: FP({ adv: 1, step: 1.8, px: -4, py: 42, sa: 18, bend: -14, ha: -24, nhx: 36, nhy: 2, fhx: 40, fhy: 6, glow: 0.8 }),
  frRear: FP({ adv: 1, step: 2, px: -18, py: 56, sa: 70, bend: -8, ha: -60, nhx: 6, nhy: 104, fhx: -6, fhy: 98, rais: 1, nfx: 18, nfy: 96, ffx: 8, ffy: 90, glow: 1, claw: 1, jaw: 0.5 }),
  fr1: FP({ adv: 1, step: 2, px: -10, py: 52, sa: 52, bend: -16, ha: -44, nhx: 22, nhy: 16, fhx: -8, fhy: 110, rais: 1, nfx: 24, nfy: 84, ffx: 6, ffy: 92, glow: 1, claw: 1, jaw: 0.7 }),
  fr1F: FP({ adv: 1, step: 2, px: -9, py: 51, sa: 49, bend: -16, ha: -42, nhx: 16, nhy: 6, fhx: -6, fhy: 108, rais: 1, nfx: 22, nfy: 86, ffx: 6, ffy: 92, glow: 1, claw: 0.9, jaw: 0.6 }),
  fr2: FP({ adv: 1, step: 2, px: -8, py: 52, sa: 54, bend: -16, ha: -46, nhx: 0, nhy: 104, fhx: 22, fhy: 18, rais: 1, nfx: 22, nfy: 88, ffx: 8, ffy: 92, glow: 1, claw: 1, jaw: 0.8 }),
  fr2F: FP({ adv: 1, step: 2, px: -8, py: 51, sa: 51, bend: -16, ha: -44, nhx: 2, nhy: 100, fhx: 16, fhy: 6, rais: 1, nfx: 22, nfy: 88, ffx: 8, ffy: 92, glow: 1, claw: 0.9, jaw: 0.6 }),
  fr3A: FP({ adv: 1, step: 2, px: -16, py: 56, sa: 66, bend: -10, ha: -56, nhx: 4, nhy: 96, fhx: 8, fhy: 70, rais: 1, nfx: 4, nfy: 122, ffx: 8, ffy: 90, glow: 1, claw: 1, jaw: 0.6 }),
  fr3: FP({ adv: 1, step: 2, px: -8, py: 50, sa: 50, bend: -16, ha: -44, nhx: 8, nhy: 80, fhx: 10, fhy: 60, rais: 1, nfx: 22, nfy: 14, ffx: 10, ffy: 84, glow: 1, claw: 1, jaw: 0.8 }),
  fr3F: FP({ adv: 1, step: 2, px: -8, py: 49, sa: 48, bend: -16, ha: -42, nhx: 8, nhy: 78, fhx: 10, fhy: 58, rais: 1, nfx: 20, nfy: 6, ffx: 10, ffy: 84, glow: 1, claw: 1, jaw: 0.6 }),
  fr4: FP({ adv: 1, step: 2, px: -8, py: 50, sa: 52, bend: -16, ha: -46, nhx: 8, nhy: 84, fhx: 10, fhy: 64, rais: 1, nfx: 10, nfy: 70, ffx: 22, ffy: 16, glow: 1, claw: 1, jaw: 0.8 }),
  fr4F: FP({ adv: 1, step: 2, px: -8, py: 49, sa: 50, bend: -16, ha: -44, nhx: 8, nhy: 82, fhx: 10, fhy: 62, rais: 1, nfx: 10, nfy: 72, ffx: 18, ffy: 6, glow: 1, claw: 1, jaw: 0.6 }),
  fr5A: FP({ adv: 1, step: 2, px: -18, py: 58, sa: 74, bend: -6, ha: -80, nhx: 0, nhy: 104, fhx: -8, fhy: 100, rais: 1, nfx: 10, nfy: 100, ffx: 2, ffy: 96, glow: 1, claw: 1, jaw: 0.6 }),
  fr5: FP({ adv: 1, step: 2, px: -2, py: 44, sa: 30, bend: -10, ha: -30, nhx: 14, nhy: 60, fhx: 6, fhy: 56, rais: 1, nfx: 18, nfy: 40, ffx: 10, ffy: 36, glow: 1, claw: 1, jaw: 1 }),
  fr5F: FP({ adv: 1, step: 2, px: -4, py: 45, sa: 32, bend: -10, ha: -34, nhx: 14, nhy: 62, fhx: 6, fhy: 58, rais: 1, nfx: 18, nfy: 42, ffx: 10, ffy: 38, glow: 1, claw: 1, jaw: 0.4 }),
  fr6A: FP({ adv: 1, step: 2, px: -22, py: 62, sa: 84, bend: -4, ha: -76, nhx: -6, nhy: 128, fhx: -16, fhy: 122, rais: 1, nfx: 6, nfy: 118, ffx: -4, ffy: 112, glow: 1, claw: 1, jaw: 0.7 }),
  fr6B: FP({ adv: 1, step: 2, px: -24, py: 64, sa: 88, bend: -2, ha: -80, nhx: -12, nhy: 134, fhx: -22, fhy: 128, rais: 1, nfx: 2, nfy: 124, ffx: -8, ffy: 118, glow: 1, claw: 1, jaw: 0.9 }),
  fr6: FP({ adv: 1, step: 2, px: -2, py: 40, sa: 20, bend: -20, ha: -36, nhx: 26, nhy: 4, fhx: 18, fhy: 2, rais: 1, nfx: 24, nfy: 2, ffx: 14, ffy: 2, glow: 1, claw: 1, jaw: 1 }),
  fr6F: FP({ adv: 1, step: 2, px: 0, py: 37, sa: 14, bend: -18, ha: -30, nhx: 30, nhy: 0, fhx: 22, fhy: 0, rais: 1, nfx: 26, nfy: 0, ffx: 16, ffy: 0, glow: 0.9, claw: 0.7, jaw: 0.6 }),
  frOff: FP({ adv: 1, step: 2, px: -8, py: 44, sa: 22, bend: -15, nhx: 38, nhy: 2, fhx: 26, fhy: 0, rais: 0, glow: 0.8 }),
  frBack: FP({ adv: 0.1, step: 0.4, px: -6, py: 43, sa: 19, nhx: 38, nhy: 0, fhx: 30, fhy: 4 }),

  // ---- Climb Back (from the floor): scuttles in, coils, springs up off him with its hind legs kicking him, catches
  // the roof with its claws and hangs there by its arms, legs kicking; hauls its legs up, hooks its feet, lets its body
  // swing down under the roof, and swings to a stop
  vtRun: FP({ adv: 0.6, step: 1.2, px: -4, py: 40, sa: 14, bend: -12, nhx: 46, nhy: 4, fhx: 34, fhy: 0, glow: 0.7 }),
  vtCrouch: FP({ adv: 1, step: 2, px: -10, py: 30, sa: 12, bend: -10, ha: -14, nhx: 28, nhy: 0, fhx: 18, fhy: 0, ts: 0.6, glow: 0.8 }),
  vtCoil: FP({ adv: 1, step: 2, px: -10, py: 24, sa: 44, bend: 10, ha: 20, nhx: 14, nhy: 2, fhx: 4, fhy: 0, ts: 0.7, glow: 0.9, jaw: 0.4 }),
  vtLaunch: RP({ adv: 1, step: 2, px: -10, py: 64, sa: 80, bend: 4, ha: 26, nhx: -4, nhy: 132, fhx: -14, fhy: 124, grip: 0, free: 0.9, fa: -40, fd: 0.36, tr: 0.3, ts: 0.6, flr: 0.6, glow: 1, claw: 1, jaw: 0.6, yaw: 18 }),
  vtKick: RP({ adv: 1, step: 2, px: 2, py: 68, sa: 95, bend: 0, ha: 24, nhx: -10, nhy: 168, fhx: -22, fhy: 162, grip: 0, free: 1, fa: -51, fd: 0.68, tr: 0.5, ts: 0.5, flr: 0.3, glow: 1, claw: 1, jaw: 0.7, yaw: 17 }),
  vtFly: RP({ adv: 1, step: 2, px: -24, py: 132, sa: 92, bend: 0, ha: 20, nhx: -16, nhy: 226, fhx: -26, fhy: 222, grip: 0, free: 1, fa: -100, fd: 0.85, tr: 0.9, ts: 0.4, glow: 0.9, claw: 1, jaw: 0.4 }),
  vtGrab: RP({ adv: 1, step: 2, px: -18, py: 142, sa: 84, bend: -4, ha: 14, nhx: -12, nhy: 232, fhx: -26, fhy: 232, grip: 0, free: 1, fa: -84, fd: 0.8, tr: 1, ts: 0.4, glow: 0.8, claw: 1, jaw: 0.3 }),
  vtHaul1: RP({ adv: 1, step: 2, px: -16, py: 150, sa: 86, bend: -2, ha: 18, nhx: -12, nhy: 232, fhx: -26, fhy: 232, grip: 0, free: 1, fa: -56, fd: 0.75, tr: 1, ts: 0.5, glow: 0.8, claw: 1, jaw: 0.7 }),
  vtHaul2: RP({ adv: 1, step: 2, px: -10, py: 166, sa: 120, bend: 12, ha: 30, nhx: -12, nhy: 232, fhx: -26, fhy: 232, grip: 0, free: 1, fa: 40, fd: 0.92, tr: 1, ts: 0.5, glow: 0.8, claw: 1, jaw: 0.9 }),
  vtSwing: RP({ adv: 1, step: 2, px: -4, py: 156, sa: -30, bend: 20, ha: 70, nhx: 6, nhy: 110, fhx: -14, fhy: 116, grip: 1, free: 0, sw: 18, tr: 1, ts: 0.5, glow: 0.7, claw: 0.5, jaw: 0.3 }),
  vtSwing2: RP({ adv: 1, step: 2, py: 148, sa: -92, bend: 4, ha: 76, sw: -16, glow: 0.7, claw: 0.4, jaw: 0.2 }),
  vtSwing3: RP({ adv: 1, step: 2, sw: 8, glow: 0.6 }),
};
RF_POSES.goC = RP({ adv: 1, step: 3, sw: 0, glow: 0.6 });
// the even run of the Long Sweep's claws through the row: in-betweens on the way from one blow to the next
RF_POSES.sw12 = rfMix(RF_POSES.sw1, RF_POSES.sw2, 0.78);
RF_POSES.sw23 = rfMix(RF_POSES.sw2, RF_POSES.sw3, 0.78);
// the tag and shadow height of the poses the view mixes on its own
let rfHitY = 150;
// Where a move that crosses over the party puts it (move.rfAt: art pixels past the first one it strikes), for the
// moves that aim at the whole row (ranged in the engine, so it stands still there): its adv carries it there.
function rfAimX(a) {
  const m = a.move;
  if (m.rfAt == null) return null;
  const tg = (a.blows[0] && a.blows[0].tgt) || a.target;
  return tg ? tg.x + m.rfAt : null;
}
// Where a pose's point is on the stage, the body standing at x (av: its view)
function rfStagePt(av, P, f, x) { const J = rfJoints(P), q = f(J), fl = av.flip ? -1 : 1, y = (P.yaw || 0) * D2R; return { x: x + -q.x * RF.k * Math.cos(y) * fl, y: av.y - q.y * RF.k }; }
// Snatch: the moment the hold opens and the one it is flung down at (from the drop's landing)
const RF_DROP = 0.3;
// (more moves, Thing on the Roof) Snatch's poses when the grab was blocked
const RF_SN_BLOCK = { snGrabF: 'snKnock', snHaul: 'snRecoil', snShake: 'snBalk', snShake2: 'snBalk2', snFling: 'snSnarl', snWatch: 'snHiss' };

ART.roof = {
  rest: 'idle', hz: 60, facing: 'left', poses: RF_POSES, floats: true, mass: 2.4, stepSfx: 'rfTick',
  get hitY() { return rfHitY; }, hitX: 6, front: 8, tagUp: 0, camTall: 250, face: { x: -18, y: -104 },
  shoulder: p => { const J = rfJoints(p); return { x: -J.arms[0].hand.x * RF.k, y: -J.arms[0].hand.y * RF.k }; },
  // struck: on the roof, the whole hanging body knocked into a swing away, the arms flung up, the head jerked back;
  // on the floor, it rears back off its hands
  hurt: (h, p) => (p.flr > 0.5
    ? { px: p.px - 6, py: p.py + 6, sa: p.sa + 16, ha: p.ha - 14, nhy: p.nhy + 18, fhy: p.fhy + 14, jaw: 1, glow: 1 }
    : { sw: p.sw - 9, py: p.py + 5, ha: p.ha + 14, nhx: p.nhx - 16, nhy: p.nhy + 24, fhx: p.fhx - 12, fhy: p.fhy + 18, jaw: 1, glow: 1, claw: 1, hl: p.hl + 6 }),
  // Standing by. On the roof it hangs like a weight and swings, one swing every 2.9 s: the arms swing with it a beat
  // late, the hair trails it, it rises a little at each end, and its head stays on the party while the body swings
  // under it. Its chest heaves; now and then its six eyes blink in turn, and every so often it turns its head slowly
  // all the way over on its neck and back, flexing its claws. Aimed at: the eyes flare and the arms open. On the
  // floor: it breathes, its head jerks round to the side and back, the claws tap.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30 + id * 3.1, cyc = P => q % P;
    p.blink = bump(cyc(4.3), 2.6, 0.5);
    if (p.flr > 0.5) {
      p.py += Math.sin(q * 1.8) * 1.2; p.sa += Math.sin(q * 1.8 + 0.6) * 1.5;
      const jerk = bump(cyc(5.1), 1.0, 0.7);
      p.hyaw = Math.sin(q * 0.5) * 8 + (jerk > 0 ? 34 * Math.min(1, jerk * 2.5) : 0);
      p.ha += Math.sin(q * 0.7) * 4 - jerk * 10;
      p.nhy += bump(cyc(2.3), 0.3, 0.22) * 6; p.fhy += bump(cyc(2.3), 1.3, 0.22) * 6;
      p.ts += Math.sin(q * 0.9) * 0.15;
    } else {
      const ph = TAU * q / 2.9, s = Math.sin(ph);
      p.sw += 4.5 * s; p.hl += 4.5 * Math.sin(ph - 1.0);
      p.py += 0.9 * Math.cos(2 * ph);
      p.nhx -= 5 * Math.cos(ph); p.fhx -= 6 * Math.cos(ph - 0.35);
      p.nhy += 1.6 * Math.sin(2 * ph); p.fhy += 1.6 * Math.sin(2 * ph + 0.5);
      p.breath += 0.3 + 0.3 * Math.sin(q * 1.6);
      p.jaw += 0.06 + 0.06 * Math.sin(q * 1.6 - 0.8);
      p.hyaw = Math.sin(q * 0.42) * 18;
      p.ha += Math.sin(q * 0.6) * 4;
      // the slow turn of the head, all the way over and back, the claws flexing as it comes back
      const tn = cyc(9.7), turn = tn < 2.4 ? Math.sin(Math.PI * smooth(tn / 2.4)) : 0;
      p.ha += turn * 30; p.claw = Math.max(p.claw, bump(tn, 1.8, 0.8)); p.jaw += turn * 0.25;
      p.ts += Math.sin(q * 0.5) * 0.12;
      p.glow += 0.1 * Math.sin(q * 1.3);
    }
    if (c.aimed) { p.glow = 1; p.jaw = Math.max(p.jaw, 0.4); p.claw = 1; if (p.flr < 0.5) { p.nhx += 12; p.fhx -= 12; } }
  },
  // Brought down, from the view's broken and getting-up times (display only). It lets go of the roof and drops like
  // a stone onto its back, its legs folding up over it; lies there twitching; and when it gets up the move it makes
  // first rolls it over off its back onto its feet. Down on the floor between its turns it stays there. If it falls
  // dead from the floor, it falls from where it was.
  state(v, p, t, a) {
    const u = v.u;
    // (more moves, Thing on the Roof) Snatch blocked in time: the same key times, the blocked poses (RF_SN_BLOCK)
    if (a && a.id === 'rfSnatch' && typeof fightEscaped === 'function' && fightEscaped(a)) {
      const K = actionKeys(a), K2 = K.map(k => Object.assign({}, k, { pose: RF_SN_BLOCK[k.pose] || k.pose }));
      K2.move = K.move;
      Object.assign(p, poseAt(K2, RF_POSES, 'idle', View.dispTime(a, t)));
    }
    if (u.down) {
      if (v.fallT != null && v.rfFloor && !a) { const kk = smooth((t - v.fallT) / 0.4), F = RF_POSES.flIdle, D = RF_POSES.down; for (const c in D) if (c in p) p[c] = F[c] + (D[c] - F[c]) * kk; }
      v.rfFallT = v.rfLand = null; rfHitY = 24; return;
    }
    const dazed = v.dazeT != null && t >= v.dazeT;
    if (dazed && !a) {
      if (v.rfFallT == null) { v.rfFallT = t; v.rfFrom = Object.assign({}, p); }
      // a beat as its feet tear loose, then it falls (gravity: slow at first, fast at the end)
      const uu = clamp((t - v.rfFallT - 0.08) / 0.4, 0, 1), kk = uu * uu, C = Object.assign({}, RF_POSES.crash, { sa: -180 });
      // twitches as it lies there
      const qq = Math.floor(t * 30) / 30, tw = bump((qq + u.id) % 2.3, 0.5, 0.35);
      C.fa += tw * 20; C.nhy += tw * 8; C.jaw += tw * 0.3; C.glow += 0.3 * Math.sin(qq * 3);
      for (const c in C) if (c in p && c !== 'hov') p[c] = v.rfFrom[c] + (C[c] - v.rfFrom[c]) * kk;
      p.sa = v.rfFrom.sa + (C.sa - v.rfFrom.sa) * kk;
      if (uu >= 1 && v.rfLand !== v.rfFallT) {          // it hits the floor
        v.rfLand = v.rfFallT; Sfx.play('thud', 0); Sfx.play('rfCrash', 0);
        for (const dd of [-1, 1]) Fx.dust({ x: v.x + dd * 14, y: v.y, dir: dd, n: 8, t0: t });
        Fx.ring({ x: v.x, y: v.y + 1, r0: 6, r1: 44, ry: 0.3, t0: t, life: 0.4, tones: ['#cfc8d8', '#8a8296', '#4a4456'] });
        Fx.kind('rfGrit', { x: v.x - 4, t0: t, life: 1.4, n: 7, w: 50, seed: 41 });
        Fx.kind('rfCrack', { x: v.x, y: v.y + 1, t0: t, life: 1.6, n: 5, len: 30, seed: 43 });
        View.shake = { t0: t, amp: 5 };
      }
      v.rfFloor = true; rfHitY = 26; return;
    }
    if (!dazed) v.rfFallT = null;
    // getting up: its first move after it lay there starts from its back
    if (a && v.rise && v.rfLand != null) {
      const kk = 1 - smooth(clamp((t - v.rise.t0) / 0.5, 0, 1)), C = RF_POSES.crash;
      if (kk > 0) { for (const c in C) if (c in p && c !== 'hov' && c !== 'adv') p[c] = p[c] + (C[c] - p[c]) * kk; }
      else v.rfLand = null;
    }
    // down on the floor between its turns
    if (!a && u.grounded > 0 && p.flr < 0.5) Object.assign(p, RF_POSES.flIdle);
    v.rfFloor = p.flr > 0.5;
    rfHitY = Math.round(clamp(rfHeadY(p) * RF.k - 6, 26, 170));
  },
  // a move that aims at the row carries it along the roof over them (see rfAimX)
  liftOf(p, v, t, a) { const x = rfAimX(a); return x == null ? null : { x: (x - v.u.x) * (p.adv || 0), y: 0 }; },
  // Snatch: the one it takes hangs from its hands, hauled up to the roof, until it lets go; then they fall
  // (js/view.js asks the actor's art where the target it carries is: plan 16, Thing on the Roof)
  carryOf(v, t, a) {
    if (a.id !== 'rfSnatch' || a.blows.length < 2 || (a.done && a.bi < 2)) return null;
    if (typeof fightEscaped === 'function' && fightEscaped(a)) return null;          // the grab was blocked: he stays on the floor
    const b0 = a.blows[0], b1 = a.blows[1], rel = b1.L - RF_DROP;
    if (t < b0.L - 0.03 || t > b1.L) return null;
    const av = View.of(a.actor);
    if (!av) return null;
    const K = actionKeys(a), hold = tt => {
      const P = poseAt(K, RF_POSES, 'idle', tt), x0 = lerp(a.actor.x, View.strikeAt(a).x, P.adv || 0);
      const h = rfStagePt(av, P, J => ({ x: (J.arms[0].hand.x + J.arms[1].hand.x) / 2, y: (J.arms[0].hand.y + J.arms[1].hand.y) / 2 }), x0);
      return { x: h.x - v.u.x, y: h.y + 20 - v.u.y };
    };
    if (t <= rel) { const q = hold(t), k = smooth((t - b0.L + 0.03) / 0.1); return { x: q.x * k, y: Math.min(0, q.y) * k }; }
    // let go: thrown down onto the floor, falling faster and faster
    const q = hold(rel), s = clamp((t - rel) / RF_DROP, 0, 1);
    return { x: q.x * (1 - s), y: Math.min(0, q.y) * (1 - s * s) };
  },
  hitFx(v, t, dir, k, c) {
    // a burst of its dark hair and a puff of grit off it
    for (let i = 0; i < (k > 0.6 ? 3 : 2); i++) Fx.feather({ x: c.x + dir * (3 + i * 5), y: c.y - 2 - i * 4, floorY: v.y + 2, t0: t + i * 0.05, tones: ['#4a4a58', '#22222c', '#08080c'] });
  },

  draw(p, st, o = {}) {
    const J = rfJoints(p), k = J.k, T = J.T;
    scStart(st, RF, [-200, -305, 200, 20], Math.floor((p.step || 0) * 8), p.yaw || 0);
    const M = scM(), P = scPoint(T, RF.tilt), PH = scHead(T, RF.tilt, J.N, (p.hyaw || 0) + 24 * (1 - clamp(p.flr, 0, 1)));
    const at = (o2, v2, l) => ({ x: o2.x + v2.x * l, y: o2.y + v2.y * l }), mixP = (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) });
    const dv = (a, b) => M.norm(M.sub(b, a));
    const dead = p.glow < -0.5, lit = clamp(p.glow, 0, 1), br = 1 + 0.07 * clamp(p.breath || 0, 0, 1.4);
    // which way hanging hair falls: down, leaning back from the swing as it trails (hl lags sw)
    const lean = ((p.hl || 0) - (J.th || 0)) * 1.4 * D2R, fallV = { x: -Math.sin(lean), y: 0, u: -Math.cos(lean) };

    // ---- a leg: the heavy thigh with its muscle, a knob of a knee with a spur, the shin with two spines, the hook
    const leg = L => {
      const d = L.d, w = L.front > 0 ? 0.78 : 1, H = P(L.hip, d), K = P(L.knee, d), F = P(L.foot, d);
      M.mass(H, K, 7.4 * k * w, 3.6 * k * w, 'limb');
      M.ball(P(mixP(L.hip, L.knee, 0.3), d + Math.sign(d) * 1.5), 6.8 * k * w, 'limb');
      M.ball(P(mixP(L.hip, L.knee, 0.62), d + Math.sign(d)), 5 * k * w, 'limb');
      M.ball(K, 3.6 * k * w, 'bone');
      M.horn(K, dv(H, K), dv(K, F), 7 * k * w, 1.7 * k * w, 'bone', 3);
      M.mass(K, F, 3 * k * w, 1.5 * k * w, 'limb');
      // the shin's spines, on the outside of the bend
      const sv = { x: L.foot.x - L.knee.x, y: L.foot.y - L.knee.y }, sl = Math.hypot(sv.x, sv.y) || 1, mid = mixP(L.hip, L.foot, 0.5);
      let n = { x: -sv.y / sl, y: sv.x / sl };
      if (n.x * (L.knee.x - mid.x) + n.y * (L.knee.y - mid.y) < 0) n = { x: -n.x, y: -n.y };
      for (const f of [0.25, 0.45, 0.65, 0.82]) { const q = mixP(L.knee, L.foot, f); M.horn(P(q, d), dv(P(q, d), P(at(q, n, 2), d)), dv(K, F), 4.5 * k * w, 1 * k * w, 'bone', 2); }
      M.horn(F, dv(K, F), dv(H, K), 10 * k * w, 1.6 * k * w, 'bone', 3);
    };
    // ---- an arm: the long upper arm, the forearm, the hand and three hooked claws, spread by claw
    const arm = A => {
      const d = A.d, cl = clamp(p.claw, 0, 1);
      M.mass(P(A.sh, d), P(A.el, d), 6 * k, 3.8 * k, 'limb');
      M.ball(P(mixP(A.sh, A.el, 0.3), d + Math.sign(d)), 5 * k, 'limb');
      M.ball(P(A.el, d), 3.4 * k, 'limb');
      M.mass(P(A.el, d), P(A.hand, d), 4.6 * k, 3 * k, 'limb');
      M.ball(P(mixP(A.el, A.hand, 0.25), d + Math.sign(d)), 4.2 * k, 'limb');
      M.horn(P(A.el, d), dv(P(A.sh, d), P(A.el, d)), dv(P(A.el, d), P(A.hand, d)), 7 * k, 1.6 * k, 'bone', 3);
      const fa = { x: A.hand.x - A.el.x, y: A.hand.y - A.el.y }, fl = Math.hypot(fa.x, fa.y) || 1, fu = { x: fa.x / fl, y: fa.y / fl };
      const palm = at(A.hand, fu, 2.5);
      M.ball(P(palm, d), 3.2 * k, 'limb');
      for (let i = -1; i <= 1; i++) {
        const ang = Math.atan2(fu.y, fu.x) + i * (0.16 + 0.34 * cl), cv = { x: Math.cos(ang), y: Math.sin(ang) };
        const base = at(palm, cv, 1.8), dir = dv(P(base, d + i * 1.3), P(at(base, cv, 3), d + i * 1.3));
        const side = { x: -cv.y, y: cv.x }, toV = dv(P(base, d), P(at(base, side, -1), d));
        M.horn(P(base, d + i * 1.3), dir, toV, (15 - Math.abs(i) * 3) * k, 1.8 * k, 'bone', 4);
      }
    };
    // the body's radius at f along the spine (0 the pelvis, 1 the chest), and a point on the spine there
    const bodyR = f => lerp(10.5, 17 * br, smooth(f));
    const onSpine = f => (f < 0.5 ? at(J.P0, J.s, f * RF_SPINE) : at(J.Mid, J.s2, (f - 0.5) * RF_SPINE));

    // far side first
    J.legs.filter(L => L.d < 0).forEach(leg);
    arm(J.arms[1]);
    // ---- the tail: a bony rope from the pelvis, thinning, a knob at each joint
    for (let i = 0; i < J.tail.length - 1; i++) {
      const r0 = lerp(3.8, 1.2, i / 16), r1 = lerp(3.8, 1.2, (i + 1) / 16);
      M.mass(P(J.tail[i], -3), P(J.tail[i + 1], -3), r0 * k, r1 * k, i % 2 ? 'limb' : 'hide');
    }
    // ---- the body: the pelvis, the belly, the deep ribcage, the hump of the shoulders; the neck
    M.ball(P(J.P0), 10 * k, 'hide');
    M.mass(P(J.P0), P(J.Mid), 9.6 * k, 11 * k, 'hide');
    M.mass(P(J.Mid), P(J.C), 11.5 * k, 17 * k * br, 'hide');
    M.ball(P(J.C), 16.5 * k * br, 'hide');
    M.ball(P(at(J.C, J.nb, 5), 0), 15 * k * br, 'hide');
    M.ball(P(at(at(J.Mid, J.s2, 6), J.nb, 4), 0), 11.5 * k, 'hide');
    M.mass(P(J.C), P(J.N), 8.4 * k, 6.4 * k, 'hide');
    // the venom welling up inside, glowing through the ribs (Venom Rain, the Shriek's breath)
    const ven = clamp(((p.breath || 0) - 0.2) / 0.8, 0, 1) * (dead ? 0 : 1);
    if (ven > 0) M.ball(P(at(onSpine(0.7), J.nb, -3), bodyR(0.7) * k - 2.5 * k), (3 + 4 * ven) * k, 'venom');
    // bone spines down its back, curving back toward the pelvis, longest over the shoulders
    for (let i = 0; i < 7; i++) {
      const f = 0.1 + i * 0.14, c0 = onSpine(f), r = bodyR(f);
      const q = at(c0, J.nb, r * 0.85), out = { x: J.nb.x - J.s.x * 0.7, y: J.nb.y - J.s.y * 0.7 }, back = { x: -J.s.x, y: -J.s.y };
      M.horn(P(q, 0), dv(P(q), P(at(q, out, 2))), dv(P(q), P(at(q, back, 2))), (4 + 6 * f) * k, (1.2 + 0.9 * f) * k, 'bone', 3);
    }
    // ---- the head: a long heavy skull, a shelf of brow over the eye pits, the cheekbones, horns swept back, and
    // the long jaw hanging open below it
    const hp = (a, b) => at(at(J.N, J.hv, a), J.hu, b);
    M.ball(PH(hp(5, 1.2)), 7.8 * k, 'bone');
    M.mass(PH(hp(4, 0.6)), PH(hp(16, 0)), 7 * k, 5.6 * k, 'bone');
    M.mass(PH(hp(15, -0.4)), PH(J.snout), 5.4 * k, 2.6 * k, 'bone');
    for (const sd of [1, -1]) {
      M.mass(PH(hp(6, 4.4), sd * 4.4 * k), PH(hp(17, 3.2), sd * 3.4 * k), 2.8 * k, 1.8 * k, 'bone');          // the brow
      M.mass(PH(hp(8.5, 1.8), sd * 4.7 * k), PH(hp(16, 1.2), sd * 3.7 * k), 2.4 * k, 1.6 * k, 'mouth');      // the eye pit
      M.ball(PH(hp(11, -1.8), sd * 4.4 * k), 2.4 * k, 'bone');                                                // the cheekbone
      M.horn(PH(hp(1, 4.5), sd * 4.5), dv(PH(J.N), PH(at(J.N, J.hv, -3))), dv(PH(J.N), PH(at(J.N, J.hu, 3))), 11 * k, 2 * k, 'bone', 3);
    }
    if (p.jaw > 0.2) M.mass(PH(hp(5, -2.4)), PH(hp(18, -2.6)), 3.4 * k, 1.8 * k, 'mouth');
    M.mass(PH(J.hinge), PH(J.jaw), 4 * k, 1.9 * k, 'bone');
    M.mass(PH(at(J.hinge, J.hv, -1)), PH(at(J.hinge, J.hv, 4)), 4.4 * k, 3.6 * k, 'hide');
    // near side last
    J.legs.filter(L => L.d > 0).forEach(leg);
    arm(J.arms[0]);
    M.flush();

    // ---- after the flush: strokes, hair, teeth, eyes
    // the hide: short dark strokes laid along the body, lighter on the back
    const sv = { x: -J.s.x, y: 0, u: J.s.y }, s2v = { x: -J.s2.x, y: 0, u: J.s2.y };
    for (let i = 0; i < 150; i++) {
      const f = hash2(i, 1, 81), side = hash2(i, 2, 81) - 0.5, r = bodyR(f);
      const q = at(onSpine(f), J.nb, side * 2 * r * 0.85), dd = Math.sqrt(Math.max(0, 1 - 4 * side * side)) * r * k;
      const litS = (J.nb.x + J.nb.y) * side > 0, tn = litS ? 0.5 + Math.abs(side) * 0.6 + hash2(i, 5, 81) * 0.25 : 0.05 + hash2(i, 5, 81) * 0.3;
      M.hair(P(q, dd + 1), f < 0.5 ? sv : s2v, (2 + hash2(i, 4, 81) * 3.5) * k, RF.fur, Math.min(1, tn), 1, 0, 2.4);
    }
    // strokes along the limbs, the way the hair lies (down the bone), lighter on the top
    const limbFur = (a, b, d, n, seed, ra) => {
      const v2 = dv(P(a, d), P(b, d));
      for (let i = 0; i < n; i++) {
        const f = 0.08 + 0.8 * hash2(i, 1, seed), side = hash2(i, 2, seed) - 0.5, q = mixP(a, b, f);
        const nx = -(b.y - a.y), ny = b.x - a.x, nl = Math.hypot(nx, ny) || 1, rr = lerp(ra, ra * 0.6, f) * side * 1.6;
        const litS = (nx + ny) * side > 0, tn = litS ? 0.75 + Math.abs(side) * 0.5 + hash2(i, 4, seed) * 0.15 : hash2(i, 4, seed) * 0.15;
        M.hair(P({ x: q.x + nx / nl * rr, y: q.y + ny / nl * rr }, d + lerp(ra, ra * 0.6, f) * k * Math.sqrt(Math.max(0, 1 - 2.6 * side * side))), v2, (2.5 + hash2(i, 3, seed) * 3) * k, RF.fur, Math.min(1, tn), litS ? 2 : 1, 0, 2.2);
      }
    };
    for (const L of J.legs) { const w = L.front > 0 ? 0.78 : 1; limbFur(L.hip, L.knee, L.d, 36, 120 + L.i, 6.5 * w); limbFur(L.knee, L.foot, L.d, 12, 130 + L.i, 2.6 * w); }
    for (const A of J.arms) { limbFur(A.sh, A.el, A.d, 30, 140 + A.d, 5.5); limbFur(A.el, A.hand, A.d, 18, 150 + A.d, 3.8); }
    // ribs: four ridges down the near flank, a dull lit edge over a dark groove, broken by the hair
    for (let i = 0; i < 4; i++) {
      const f = 0.56 + i * 0.1, c0 = onSpine(f), r = bodyR(f);
      for (let j = 0; j <= 9; j++) {
        const a = lerp(1.0, 2.15, j / 9), q = at(at(c0, J.nb, Math.cos(a) * r * 0.97), J.s2, -j * 0.35), d = Math.sin(a) * r * k * 0.97 + 1;
        if (hash2(i, j, 97) < 0.22) continue;
        M.dot(P(q, d), RF.coat[4], 2.5); M.dot(P(at(q, J.s2, -1.1), d), RF.dark, 2.5);
      }
    }
    // long ragged hair hanging off it by its weight: the broken outline. Off the belly and chest...
    const hang = (q, d, len, tone, i = 0) => { const a2 = (hash2(i, 3, 77) - 0.5) * 0.5, v = { x: fallV.x + a2, y: fallV.y, u: fallV.u }; M.hair(P(q, d), v, Math.min(len, 11 * k), RF.hair, Math.min(1, tone * 1.15), 1, 0.06, 2.4); };
    for (let i = 0; i < 30; i++) {
      const f = hash2(i, 7, 83), q = at(onSpine(f), J.nb, -(bodyR(f) * 0.85 + hash2(i, 8, 83) * 2));
      hang(q, (hash2(i, 12, 83) - 0.3) * 10, (5 + hash2(i, 9, 83) * 13) * k * (hash2(i, 10, 83) < 0.25 ? 1.5 : 1), 0.2 + hash2(i, 11, 83) * 0.55, i);
    }
    // ...a mane down its back...
    for (let i = 0; i < 36; i++) {
      const f = hash2(i, 15, 87), q = at(onSpine(f), J.nb, bodyR(f) * 0.9 + hash2(i, 16, 87) * 1.5);
      hang(q, (hash2(i, 17, 87) - 0.5) * 12, (7 + hash2(i, 18, 87) * 18) * k * (hash2(i, 19, 87) < 0.25 ? 1.6 : 1), 0.3 + hash2(i, 20, 87) * 0.6, i + 40);
    }
    // ...a shaggy fringe round the shoulders and the throat, and tufts off the thighs and upper arms
    for (let i = 0; i < 56; i++) {
      const a = hash2(i, 24, 91) * TAU, rr = 15 + hash2(i, 25, 91) * 3, q = { x: J.C.x + Math.cos(a) * rr, y: J.C.y + Math.sin(a) * rr * 0.9 };
      hang(q, Math.sin(a * 3) * 10, (6 + hash2(i, 26, 91) * 18) * k * (hash2(i, 27, 91) < 0.25 ? 1.6 : 1), 0.25 + hash2(i, 28, 91) * 0.65, i + 80);
    }
    for (const L of J.legs) for (let i = 0; i < 4; i++) {
      const f = 0.2 + 0.5 * hash2(i, 21, 89 + L.d), q = mixP(L.hip, L.knee, f);
      hang(q, L.d + 6 * k, (3 + hash2(i, 22, 89) * 6) * k, 0.25 + hash2(i, 23, 89) * 0.4);
    }
    for (const A of J.arms) for (let i = 0; i < 6; i++) {
      const f = 0.15 + 0.6 * hash2(i, 12, 85 + A.d), q = mixP(A.sh, A.el, f);
      hang(q, A.d + 5 * k, (4 + hash2(i, 13, 85) * 8) * k, 0.25 + hash2(i, 14, 85) * 0.4);
    }
    // needle teeth, with gaps: along the skull's underside, and up from the jaw
    const jv = { x: J.jaw.x - J.hinge.x, y: J.jaw.y - J.hinge.y }, jl = Math.hypot(jv.x, jv.y) || 1, ju = { x: -jv.y / jl, y: jv.x / jl };
    for (let i = 0; i < 6; i++) {
      const f = 0.22 + i * 0.13, up = hp(6 + f * 13, -3), lo = at(J.hinge, { x: jv.x / jl, y: jv.y / jl }, 4 + f * 11);
      for (const sd of [3.4, -1]) {
        if (p.jaw > 0.2) { M.dot(PH(up, sd), RF.tooth, 3); if (i % 2 === 0) M.dot(PH(at(up, J.hu, -1.1), sd), RF.toothD, 3); }
        const lt = at(lo, ju, ju.x * J.hu.x + ju.y * J.hu.y > 0 ? 1.4 : -1.4);
        M.dot(PH(lt, sd), RF.tooth, 3);
      }
    }
    // six lamp eyes: three large in the pit under the brow, three small above them on its edge. They light one by
    // one as glow rises from nothing (Roof Fall), blink in turn, and are out when it dies
    const EYES = [[9, 1.9, 8.6, 2], [12, 1.7, 8.2, 2], [15, 1.4, 7.4, 1], [9.5, 4.3, 7.6, 1], [12.6, 4, 7, 1], [15.6, 3.5, 6.2, 1]];
    EYES.forEach(([a, b, d, sz], i) => {
      const q = hp(a, b), on = !dead && p.glow > i * 0.06 && !(p.blink > 0 && Math.abs(p.blink - (1 - i / 6)) < 0.2);
      if (on) {
        const hot = lit > 0.85 ? 4 : 3;
        M.dot(PH(q, d), RF.vio[hot], 5);
        // a second pixel each, with a deep depth margin, so all six read through the pit (sculptor glows and embers
        // are not drawn in this game, only the sprite)
        M.dot(PH(at(q, J.hv, 1), d), RF.vio[i < 2 ? hot : 2], 14); M.dot(PH(q, d), RF.vio[hot], 14);
        M.glow(PH(q, d), (sz > 1 ? 4 : 3) + 3 * lit, 0.25 + 0.35 * lit, RF.light.glow);
      } else M.dot(PH(q, d), RF.knob[0], 5);
    });
    if (!dead && lit > 0.5) M.glow(PH(hp(11, 2), 4), 12 + 10 * lit, 0.1 + 0.12 * lit, '#9a5ae8');
    if (ven > 0) M.glow(P(at(onSpine(0.7), J.nb, -3), bodyR(0.7) * k), 10 + 12 * ven, 0.12 + 0.2 * ven, '#a456e0');

    const tint = dead ? { color: '#000000', a: 0.25 } : o.tint;
    sprKeep(st, true, tint, '#e4d0ff');
  },
};

// ---------------------------------------------------------------- its effects
// Violet venom in coherent gobs and splashes; grey rock and grit from the roof; claw rakes as three clean cuts; cracks
// run out across the floor where it crashes; its shriek in rings of broken arcs.
const RF_VEN = ['#14041e', '#3a0c56', '#6a1e9e', '#9e4ee0', '#d2a2ff', '#f4e4ff'];
const rfPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a round blob of pixels in tones, lit from the top left
function rfBlob(q, cx, cy, r, ry, T, seed) {
  const R = Math.ceil(r), Ry = Math.ceil(r * ry);
  for (let y = -Ry; y <= Ry; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x / r, y / (r * ry));
    if (d > 1) continue;
    const l = clamp(0.55 - (x + y) / (2.2 * r) * 0.6 - d * 0.35 + (hash2(x, y, seed) - 0.5) * 0.12, 0, 0.999);
    rfPx(q, cx + x, cy + y, d > 0.86 ? T[0] : T[1 + Math.floor(l * (T.length - 1))] || T[T.length - 1]);
  }
}
// A gob of venom thrown from its jaws (x0, y0) at t0, arcing down onto (x1, y1) at tB. (v0.89.1, plan 43: it was a small ball
// and a few beads.) In the air one long drop, its heart pale, stretched out along its own arc; where it lands it bursts up
// in thick ropes of venom that fall back, and a little of it steams.
FX_KINDS.rfGob = (q, e, u, dt, t) => {
  const fly = e.tB - e.t0, k = dt / fly, at = f => ({ x: lerp(e.x0, e.x1, f), y: lerp(e.y0, e.y1, f) - Math.sin(Math.PI * f) * e.arc }), T = [RF_VEN[0], RF_VEN[2], RF_VEN[3], RF_VEN[5]];
  if (k < 1) {
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push(at(Math.max(0, k - 0.34 * (1 - i / 10))));
    efStreak(q, pts, w => e.r * (w < 0.75 ? Math.pow(w / 0.75, 1.4) : Math.sqrt(Math.max(0.1, 1 - ((w - 0.75) / 0.32) ** 2))), T);
    return;
  }
  const s = dt - fly, big = e.r > 6;
  if (s < 0.5) efJets(q, e.x1, e.y1 + 8, s + 0.03, T, e.seed, { n: big ? 13 : 9, v: big ? 300 : 230, g: 900, wide: 0.7, w: big ? 4.6 : 3.4, r0: 8, fall: Math.max(0, e.floor - e.y1 - 8) });
  if (s > 0.12) efSmoke(q, e, e.x1, e.floor, big ? 22 : 14, big ? 30 : 20, clamp((s - 0.12) / 0.7, 0, 1), s, [RF_VEN[4], RF_VEN[3], RF_VEN[2], RF_VEN[1]], e.seed, { n: 4 });
};
// Three claw rakes across the target as the claws go through: clean pale cuts, gone in a fifth of a second
FX_KINDS.rfClaw = (q, e, u) => {
  const T = ['#ffffff', '#e8d8ff', '#9a6ad8', '#3a1a5a'], n = Math.floor(u * 6);
  for (let c = 0; c < 3; c++) {
    const L = (e.len || 22) * (u < 0.3 ? u / 0.3 : 1), off = (c - 1) * 5;
    for (let i = 0; i < L; i++) {
      const f = i / (e.len || 22), x = e.x + Math.cos(e.ang) * (i - L / 2) - Math.sin(e.ang) * off, y = e.y + Math.sin(e.ang) * (i - L / 2) + Math.cos(e.ang) * off + Math.sin(f * Math.PI) * 2;
      if (f < u * 1.4 - 0.4) continue;
      rfPx(q, x, y, T[Math.min(3, n + (i < 2 || i > L - 3 ? 1 : 0))]);
    }
  }
};
// Grit and pebbles pouring off the roof over x, in a few thin streams that thicken and run out
FX_KINDS.rfGrit = (q, e, u, dt) => {
  const T = ['#8a8494', '#5a5466', '#33303c'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), x0 = e.x + (h(1) - 0.5) * e.w, start = h(2) * 0.5, end = start + 0.5 + h(3) * 0.4;
    if (dt < start) continue;
    for (let j = 0; j < 14; j++) {
      const age = dt - start - j * 0.06;
      if (age < 0 || dt - start - j * 0.06 > end) continue;
      const y = -4 + 200 * age * age + 40 * age, x = x0 + Math.sin(j * 1.7 + i) * 0.8;
      if (y > (e.floor || 300)) continue;
      rfPx(q, x, y, T[(i + j) % 3]); if (j % 3 === 0) rfPx(q, x, y + 1, T[2]);
    }
  }
};
// A rock shaken off the roof: one chunk, lit on top, turning as it falls from the top of the screen onto (x, y) at tB;
// it breaks on them into three pieces
FX_KINDS.rfRock = (q, e, u, dt, t) => {
  const fall = e.tB - e.t0, k = clamp(dt / fall, 0, 1), T = ['#0c0a10', '#3a3442', '#5c5666', '#847e8e', '#b4aebc'];
  if (k < 1) {
    const x = e.x + (1 - k) * 6, y = lerp(-10, e.y, k * k), r = e.r, rot = k * 4 + e.seed;
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
      const a = Math.atan2(yy, xx) - rot, d = Math.hypot(xx, yy) / (r * (0.75 + 0.25 * Math.cos(a * 3)));
      if (d > 1) continue;
      const l = clamp(0.6 - (yy * Math.cos(rot) + xx * 0.3) / r * 0.4 - d * 0.3, 0, 0.99);
      rfPx(q, x + xx, y + yy, d > 0.8 ? T[0] : T[1 + Math.floor(l * 4)]);
    }
    return;
  }
  const s = dt - fall;
  for (let i = 0; i < 3; i++) {          // (it breaks in three chunks, not a spray of specks)
    const h = j => hash2(i, j, e.seed), vx = (i - 1) * 40 + (h(1) - 0.5) * 20, vy = -40 - h(2) * 30, x = e.x + vx * s, y = e.y + vy * s + 300 * s * s;
    if (y < e.floor) rfBlob(q, x, y, e.r * 0.45 + h(3), 1, T, e.seed + i);
  }
};
// Cracks run out across the floor from where it crashed: dark jagged lines with a pale lip, racing out in the first
// tenth of a second, then fading
FX_KINDS.rfCrack = (q, e, u, dt) => {
  const grow = easeOut(clamp(dt / 0.12, 0, 1)), fade = clamp((dt - e.life * 0.55) / (e.life * 0.45), 0, 1);
  if (fade >= 1) return;
  const T = fade < 0.5 ? ['#060408', '#a49cb0'] : ['#2a2430', '#6a6274'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), side = i % 2 ? 1 : -1;
    let x = e.x + side * 3, y = e.y, ang = (side > 0 ? 0 : Math.PI) + (h(1) - 0.5) * 0.7;
    const L = e.len * (0.6 + 0.5 * h(2)) * grow, segs = 5;
    for (let s = 0; s < segs; s++) {
      const sl = L / segs, nx = x + Math.cos(ang) * sl, ny = y + Math.sin(ang) * sl * 0.35;
      const n = Math.ceil(sl);
      for (let j = 0; j <= n; j++) { const px = lerp(x, nx, j / n), py = lerp(y, ny, j / n); rfPx(q, px, py, T[0]); if (s < 3) rfPx(q, px, py - 1, T[1]); }
      x = nx; y = ny; ang += (hash2(i, s + 5, e.seed) - 0.5) * 1.1;
    }
  }
};
// Its shriek: fronts of sound thrown out from its jaws at the one it screams at, one behind the other, each a thick bowed
// edge, pale in front, shaking as it goes. (v0.89.1, plan 43: they were thin broken arcs that never got to anyone.) reach: how
// far that one is; the first front is there as the blow lands (hit: that long after t0), and they blow on past.
FX_KINDS.rfWave = (q, e, u, dt) => {
  const T = ['#2a1048', '#6a30a8', '#c89cff', '#ffffff'];
  for (let w = (e.n || 3) - 1; w >= 0; w--) {
    const s = dt - w * 0.06;
    if (s < 0 || s > 0.36) continue;
    const r = 8 + (e.reach || 120) * s / (e.hit || 0.12), a = 1 - s / 0.36, half = 0.5 * (1 - 0.35 * clamp(s / 0.2, 0, 1)), pts = [];
    for (let j = 0; j <= 22; j++) { const v = j / 22 * 2 - 1, an = e.ang + v * half, rr = r - v * v * r * 0.1 + Math.sin(j * 2.1 + dt * 60 + w) * 2.2 * a; pts.push({ x: e.x + Math.cos(an) * rr, y: e.y + Math.sin(an) * rr }); }
    efStreak(q, pts, k => (4.6 - w) * a * Math.sin(clamp(k, 0.03, 0.97) * Math.PI), T);
  }
};

// ---------------------------------------------------------------- set off as its moves play (view.js asks every enemy's art)
const RF_GOB = 0.24;
ART.roof.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  const live = i => !(a.done && i >= a.bi), strike = V.strikeAt(a), aim = rfAimX(a), there = aim != null ? aim : strike.x;
  // where a point of a pose is on the stage, the actor standing at x; and the pose the move has it in at time tt
  const ptAt = (pose, f, x) => rfStagePt(av, Object.assign({}, RF_POSES[pose]), f, x);
  const K = actionKeys(a), poseNow = tt => poseAt(K, RF_POSES, 'idle', tt);
  const mouth = J => ({ x: (J.snout.x + J.jaw.x) / 2, y: (J.snout.y + J.jaw.y) / 2 });
  const tgtOf = b => V.of(b.tgt || a.target);
  const claw = (tv, b, ang) => Fx.kind('rfClaw', { x: tv.x, y: tv.y - 20, ang, len: 24, t0: b.L - 0.02, life: 0.2 });
  const slamAt = (x, y, L, big) => {
    for (const dd of [-1, 1]) Fx.dust({ x: x + dd * 12, y, dir: dd, n: big ? 10 : 7, t0: L });
    Fx.ring({ x, y: y + 1, r0: 4, r1: big ? 60 : 34, ry: 0.3, t0: L, life: big ? 0.5 : 0.38, tones: ['#ffffff', '#cdb4ff', '#5a3a8a'] });
    Fx.kind('rfCrack', { x, y: y + 1, t0: L, life: big ? 1.8 : 1.2, n: big ? 6 : 4, len: big ? 44 : 26, seed: 47 + Math.round(L * 10) });
  };
  // its claws ticking on the rock as it creeps off along the roof
  if (['rfRake', 'rfSnatch', 'rfSweep', 'rfFall'].includes(a.id) && due('creep', a.t0 + 0.06)) Sfx.play('rfScuttle', a.t0 + 0.06 - t);
  // Hanging Rake: claw rakes on each, dust off the floor; the last a slam with a shake
  if (a.id === 'rfRake') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = tgtOf(b);
    if (tv && due('rk' + i, b.L)) {
      claw(tv, b, i === 1 ? -0.9 : i === 2 ? 1.25 : 0.9);
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 10, y: tv.y, dir: dd, n: i === 2 ? 7 : 3, t0: b.L });
      if (i === 2) { V.shake = { t0: b.L, amp: 4 }; Fx.ring({ x: tv.x, y: tv.y + 1, r0: 4, r1: 30, ry: 0.3, t0: b.L, life: 0.36, tones: ['#e8d8ff', '#9a6ad8', '#3a1a5a'] }); Sfx.play('thud', b.L - t); }
    }
  });
  // Venom Rain: each gob leaves its jaws RF_GOB before it lands, and splashes on the one it falls on
  if (a.id === 'rfRain') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = tgtOf(b), T0 = b.L - RF_GOB, pose = b.def.keys.find(kk => Math.abs(kk[0] + RF_GOB) < 1e-6);
    if (tv && pose && due('gob' + i, T0)) {
      const m = ptAt(pose[1], mouth, a.actor.x), big = !!b.def.big;
      Fx.kind('rfGob', { x0: m.x, y0: m.y, x1: tv.x, y1: tv.y - 22, floor: tv.y, arc: 18, r: big ? 8 : 5, t0: T0, tB: b.L, life: RF_GOB + 0.8, seed: 51 + i * 13 });
      V.lights.push({ x: m.x, y: m.y, r: big ? 40 : 26, col: [180, 110, 255], a: 0.3, t0: T0, life: 0.2 });
    }
    if (tv && due('splat' + i, b.L)) { V.lights.push({ x: tv.x, y: tv.y - 20, r: 30, col: [170, 90, 255], a: 0.28, t0: b.L, life: 0.3 }); Sfx.play('rfSplat', b.L - t); }
  });
  // Spit (more moves, Thing on the Roof): one fast flat gob from its jaws, a splash where it lands
  if (a.id === 'rfLob' && live(0)) {
    const b = a.blows[0], tv = tgtOf(b), T0 = b.L - RF_GOB;
    if (tv && due('lob', T0)) {
      const m = ptAt('vrSpit1', mouth, a.actor.x);
      Fx.kind('rfGob', { x0: m.x, y0: m.y, x1: tv.x, y1: tv.y - 22, floor: tv.y, arc: 8, r: 5, t0: T0, tB: b.L, life: RF_GOB + 0.8, seed: 97 });
      V.lights.push({ x: m.x, y: m.y, r: 26, col: [180, 110, 255], a: 0.3, t0: T0, life: 0.2 }); Sfx.play('rfSpit', T0 - t);
    }
    if (tv && due('lobHit', b.L)) { V.lights.push({ x: tv.x, y: tv.y - 20, r: 30, col: [170, 90, 255], a: 0.28, t0: b.L, life: 0.3 }); Sfx.play('rfSplat', b.L - t); V.shake = { t0: b.L, amp: 2 }; }
  }
  // Snatch: the hands closing on them; the whoosh as they are flung; the crash on the floor
  if (a.id === 'rfSnatch') {
    const [b0, b1] = a.blows, tv = V.of(a.target);
    const esc = typeof fightEscaped === 'function' && fightEscaped(a);
    if (b0 && live(0) && tv && due('grab', b0.L)) {
      if (esc) {          // (more moves, Thing on the Roof) blocked: a hard clack and a flash where its claws are knocked aside
        Sfx.play('rfClack', b0.L - t);
        Fx.ring({ x: tv.x + dir * 4, y: tv.y - 24, r0: 3, r1: 22, ry: 0.8, t0: b0.L, life: 0.22, tones: ['#ffffff', '#e2ccff', '#8a5ad0'] });
        V.lights.push({ x: tv.x, y: tv.y - 24, r: 34, col: [220, 190, 255], a: 0.35, t0: b0.L, life: 0.18 });
        V.shake = { t0: b0.L, amp: 2 };
      } else { Sfx.play('rfGrab', b0.L - t); Fx.dust({ x: tv.x, y: tv.y, dir: dir, n: 4, t0: b0.L }); }
    }
    if (b1 && live(1) && tv && esc) {          // its angry return: a snarl as it snaps in short of him
      if (due('snarl', b1.L - 0.3)) Sfx.play('rfSnarl', b1.L - 0.3 - t);
      if (due('glare', b1.L - 0.55)) V.lights.push({ x: tv.x + dir * -20, y: tv.y - 80, r: 30, col: [180, 110, 255], a: 0.25, t0: b1.L - 0.55, life: 0.5 });
    }
    if (b1 && live(1) && tv && !esc) {
      if (due('haul', b1.L - 0.82)) Fx.kind('rfGrit', { x: strike.x, t0: b1.L - 0.82, life: 1.1, n: 6, w: 50, floor: av.y, seed: 57 });
      if (due('fling', b1.L - RF_DROP)) Sfx.play('rfSwish', b1.L - RF_DROP - t);
      if (due('drop', b1.L)) { slamAt(tv.x, tv.y, b1.L, false); V.shake = { t0: b1.L, amp: 5 }; Sfx.play('thud', b1.L - t); V.lights.push({ x: tv.x, y: tv.y - 10, r: 40, col: [190, 150, 255], a: 0.3, t0: b1.L, life: 0.25 }); }
    }
  }
  // Long Sweep: the claws through each of them in turn, dust kicked along the row
  if (a.id === 'rfSweep') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = tgtOf(b);
    if (tv && due('sw' + i, b.L)) {
      claw(tv, b, 0.35 + i * 0.12);
      Fx.dust({ x: tv.x + 8, y: tv.y, dir: 1, n: 4, t0: b.L });
      if (i === a.blows.length - 1) { V.shake = { t0: b.L, amp: 3 }; Sfx.play('rfSwish', b.L - t); }
    }
  });
  // Shriek: rings of its scream from its jaws at each of them, grit shaken off the roof all along, the light flickering
  if (a.id === 'rfShriek') {
    if (due('shake', a.blows[0].L - 0.2)) Fx.kind('rfGrit', { x: (a.actor.x + (V.of(a.blows[a.blows.length - 1].tgt || a.target) || av).x) / 2, t0: a.blows[0].L - 0.2, life: 2, n: 12, w: 220, floor: av.y, seed: 63 });
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      const tv = tgtOf(b);
      if (!tv || !due('scr' + i, b.L - 0.12)) return;
      const T0 = b.L - 0.12, m = rfStagePt(av, poseNow(V.dispTime ? V.dispTime(a, b.L) : b.L), mouth, a.actor.x);
      Fx.kind('rfWave', { x: m.x, y: m.y, ang: Math.atan2(tv.y - 22 - m.y, tv.x - m.x), reach: Math.hypot(tv.x - m.x, tv.y - 22 - m.y), hit: 0.12, floor: av.y + 30, n: i === 2 ? 4 : 3, t0: T0, life: 0.55, seed: 71 + i });
      V.lights.push({ x: m.x, y: m.y, r: 34, col: [200, 150, 255], a: 0.25, t0: T0, life: 0.2 });
      V.shake = { t0: b.L, amp: i === 2 ? 3 : 2 };
    });
  }
  // Roof Fall: grit as it hauls itself up and goes along the roof; its eyes light one by one; the grit as it lets go;
  // the crash; the tail snapping taut; the rocks
  if (a.id === 'rfFall') {
    const b0 = a.blows[0];
    if (due('climb', a.t0 + 0.2)) Fx.kind('rfGrit', { x: a.actor.x - 4, t0: a.t0 + 0.2, life: 1.2, n: 5, w: 40, floor: av.y, seed: 61 });
    if (due('over', a.t0 + 0.8)) Fx.kind('rfGrit', { x: (a.actor.x + there) / 2, t0: a.t0 + 0.8, life: 1.4, n: 7, w: 90, floor: av.y, seed: 67 });
    if (live(0)) {
      const e0 = b0.L - 1.35;
      for (let i = 0; i < 6; i++) if (due('eye' + i, e0 + 0.1 + i * 0.08)) Sfx.play('rfEye', e0 + 0.1 + i * 0.08 - t);
      if (due('eyes', e0)) { const h = ptAt('fFEyes', J => J.N, there); V.lights.push({ x: h.x, y: h.y, r: 50, col: [180, 110, 255], a: 0.4, t0: e0 + 0.1, life: 0.95, grow: true }); }
      if (due('let', b0.L - 0.42)) Fx.kind('rfGrit', { x: there, t0: b0.L - 0.42, life: 1.0, n: 9, w: 60, floor: av.y, seed: 71 });
      const tv = tgtOf(b0);
      if (tv && due('slam', b0.L)) {
        slamAt(tv.x, tv.y, b0.L, true);
        Fx.ring({ x: tv.x, y: tv.y + 1, r0: 4, r1: 34, ry: 0.3, t0: b0.L + 0.06, life: 0.36, tones: ['#cfc8d8', '#8a8296', '#4a4456'] });
        V.lights.push({ x: tv.x, y: tv.y - 20, r: 80, col: [190, 140, 255], a: 0.55, t0: b0.L, life: 0.4 });
        V.shake = { t0: b0.L, amp: 8 };
        Sfx.play('rfCrash', b0.L - t); Sfx.play('thud', b0.L - t);
      }
      if (due('snap', b0.L + 0.3)) { Sfx.play('rfSnap', b0.L + 0.3 - t); Fx.kind('rfGrit', { x: there - 30, t0: b0.L + 0.3, life: 1.6, n: 11, w: 160, floor: av.y, seed: 73 }); }
    }
    a.blows.forEach((b, i) => {
      if (i === 0 || !live(i)) return;
      const tv = tgtOf(b);
      if (tv && due('rock' + i, b.L - 0.45)) Fx.kind('rfRock', { x: tv.x + (i % 2 ? 2 : -3), y: tv.y - 26, floor: tv.y + 2, r: [0, 9, 7, 8][i] || 7, t0: b.L - 0.45, tB: b.L, life: 0.45 + 0.6, seed: 81 + i * 7 });
      if (tv && due('rockHit' + i, b.L)) { for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 6, y: tv.y, dir: dd, n: 3, t0: b.L }); Sfx.play('rock', b.L - t); }
    });
  }
  // Thrash: claws, the bite, and the smash with a shake and dust
  if (a.id === 'rfThrash') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = tgtOf(b);
    if (!tv || !due('th' + i, b.L)) return;
    if (i < 2) claw(tv, b, i ? -0.8 : 0.85);
    if (b.def.bite) { Fx.dust({ x: tv.x - dir * 6, y: tv.y, dir: -dir, n: 4, t0: b.L }); Sfx.play('rfSnapJaw', b.L - t); }
    if (b.def.smash) { claw(tv, b, 1.35); slamAt(tv.x, tv.y, b.L, false); V.shake = { t0: b.L, amp: 4 }; Sfx.play('thud', b.L - t); }
  });
  // Frenzy: the arms rake, the front legs stab (a jab of dust where the point goes in), the bite, and all four down
  if (a.id === 'rfFrenzy') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = tgtOf(b);
    if (!tv || !due('fr' + i, b.L)) return;
    if (b.def.limb === 'arm') claw(tv, b, i ? -0.75 : 0.8);
    if (b.def.limb === 'leg') { Fx.dust({ x: tv.x + 6, y: tv.y, dir: 1, n: 3, t0: b.L }); Fx.ring({ x: tv.x, y: tv.y - 18, r0: 2, r1: 12, ry: 0.8, t0: b.L, life: 0.18, tones: ['#ffffff', '#cdb4ff', '#5a3a8a'] }); }
    if (b.def.bite) { Fx.dust({ x: tv.x - dir * 6, y: tv.y, dir: -dir, n: 4, t0: b.L }); Sfx.play('rfSnapJaw', b.L - t); }
    if (b.def.smash) { slamAt(tv.x, tv.y, b.L, false); V.shake = { t0: b.L, amp: 5 }; Sfx.play('thud', b.L - t); Sfx.play('rfCrash', b.L - t); }
  });
  // Climb Back: the kick off him, grit where its claws catch the roof and as it hauls itself up
  if (a.id === 'rfVault' && live(0)) {
    const b = a.blows[0], tv = V.of(a.target);
    if (tv && due('kick', b.L)) { for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 10, y: tv.y, dir: dd, n: 6, t0: b.L }); Fx.dust({ x: strike.x, y: strike.y, dir: -dir, n: 6, t0: b.L }); V.shake = { t0: b.L, amp: 3 }; }
    if (due('catch', b.L + 0.36)) { Fx.kind('rfGrit', { x: strike.x + 18, t0: b.L + 0.36, life: 1.2, n: 7, w: 50, floor: av.y, seed: 91 }); Sfx.play('rock', b.L + 0.36 - t); }
    if (due('hook', b.L + 1.34)) { Fx.kind('rfGrit', { x: strike.x + 6, t0: b.L + 1.34, life: 1.0, n: 5, w: 40, floor: av.y, seed: 93 }); Sfx.play('rfTick', b.L + 1.34 - t); }
  }
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) its effects renewed
// Up to the Sable bar, in its own stuff: violet venom, grey mine rock, the lamp-light of its six eyes. The mine goes dark
// while it is up in the roof over them (only its eyes are lit) and the lamps gutter while it screams; each claw blow
// bursts in its violet; the crash of Roof Fall is a set piece of its own (a white-violet flash, a ragged burst of rock
// and venom, a pall of rock dust rolling out low along the floor); venom leaves a pool that bubbles and dries.
const RF_HIT = ['#ffffff', '#f4e4ff', '#d2a2ff', '#9e4ee0', '#6a1e9e', '#14041e'];          // Fx.burst in its venom
const rfQ = (q, a) => { q.globalAlpha = Math.round(clamp(a, 0, 1) * 4) / 4; };
if (typeof FX_FLOOR !== 'undefined') { FX_FLOOR.add('rfDark'); FX_FLOOR.add('rfPool'); }
Object.assign(FX_KINDS, {
  // the mine darkening (k at the peak); flick: the lamps guttering, every few frames a darker one
  rfDark(q, e, u, dt) {
    let k = (e.k || 0.35) * smooth(clamp(dt / 0.3, 0, 1)) * (1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)));
    if (e.flick && hash2(Math.floor(dt * 20), 1, e.seed || 3) < 0.35) k *= 1.8;
    if (k <= 0.01) return;
    q.save(); q.globalAlpha = Math.min(0.8, k); q.fillStyle = '#06030c'; q.fillRect(-40, -40, AW + 80, AH + 80); q.restore();
  },
  // a pool of venom on the floor where a gob burst: flat, its rim lit, bubbles that swell and pop, drying from the edge
  rfPool(q, e, u, dt) {
    const rx = e.r * (0.6 + 0.4 * easeOut(clamp(dt / 0.15, 0, 1))) * (1 - 0.5 * clamp((u - 0.5) / 0.5, 0, 1)), ry = rx * 0.3;
    rfQ(q, u < 0.6 ? 0.75 : 0.5);
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      const d = Math.hypot(x / rx, y / ry) + (hash2(x, y, e.seed) - 0.5) * 0.15;
      if (d > 1) continue;
      rfPx(q, e.x + x, e.y + y, d > 0.82 ? (y < 0 ? RF_VEN[3] : RF_VEN[1]) : d > 0.5 ? RF_VEN[2] : RF_VEN[1]);
    }
    rfQ(q, 1);
    for (let i = 0; i < 4; i++) {
      const ph = (dt * (1.4 + hash2(i, 2, e.seed)) + hash2(i, 3, e.seed)) % 1, bx = e.x + (hash2(i, 4, e.seed) - 0.5) * rx * 1.2, by = e.y + (hash2(i, 5, e.seed) - 0.5) * ry;
      if (u > 0.8) break;
      if (ph < 0.8) { const r = Math.round(ph * 2); rfPx(q, bx, by - r, RF_VEN[4]); if (r) rfPx(q, bx + 1, by - r, RF_VEN[3]); }
      else if (ph < 0.9) { rfPx(q, bx - 1, by - 3, RF_VEN[5]); rfPx(q, bx + 2, by - 3, RF_VEN[4]); }
    }
  },
  // the crash: a ragged burst of grey rock light shot through with venom, its points long and uneven, flung chunks
  rfBurst(q, e, u, dt) {
    const grow = easeOut(clamp(dt / 0.07, 0, 1)), R = e.r * grow * (1 - 0.3 * u), N = 9, hole = u > 0.3 ? (u - 0.3) / 0.7 : 0;
    const T = ['#ffffff', '#e8dcf6', '#b4aebc', '#9e4ee0', '#3a3442'];
    const sp = an => { const f = (an / TAU + 1) * N, i = Math.floor(f) % N, w = f % 1; return lerp(0.4 + 0.6 * hash2(i, 1, e.seed), 0.4 + 0.6 * hash2((i + 1) % N, 1, e.seed), w) * (0.6 + 0.4 * Math.abs(Math.cos(w * Math.PI))); };
    const ri = Math.ceil(R) + 1;
    rfQ(q, 1 - Math.max(0, u - 0.5) * 1.6);
    for (let y = -ri; y <= Math.ceil(ri * 0.7); y++) for (let x = -ri; x <= ri; x++) {
      const s = sp(Math.atan2(y, x) + Math.PI), d = Math.hypot(x, y) / Math.max(1, R);
      if (d > s || d < hole * s) continue;
      const k = d / s, vein = hash2(Math.round(Math.atan2(y, x) * 6), 2, e.seed) < 0.3 && k > 0.4;
      rfPx(q, e.x + x, e.y + y, k < 0.3 && u < 0.35 ? T[0] : vein ? T[3] : k < 0.6 ? T[1] : k < 0.88 ? T[2] : T[4]);
    }
    for (let i = 0; i < 8; i++) {
      const h = j => hash2(i, j, e.seed + 5), an = Math.PI * (1.1 + 0.8 * h(1)), v = e.r * (3 + 3 * h(2)), x = e.x + Math.cos(an) * v * dt, y = e.y + Math.sin(an) * v * dt + 260 * dt * dt;
      if (y > e.floor) continue;
      rfPx(q, x, y, T[2]); rfPx(q, x + 1, y, T[4]); rfPx(q, x, y + 1, T[4]);
    }
    rfQ(q, 1);
  },
  // the paths of the claws that strike, as they are drawn: three long cuts of pale violet side by side, following the limb
  // through the swing, thinning away behind it. pick: which limb (the one that gets to them)
  rfSlash(q, e, u, dt, t) {
    const a = e.act, av = a && View.of(a.actor);
    if (!av) return;
    const K = actionKeys(a), now = Math.min(View.dispTime ? View.dispTime(a, t) : t, e.t1), out = clamp((t - e.t1) / Math.max(0.01, e.t0 + e.life - e.t1), 0, 1), from = lerp(e.t0, e.t1, out * 0.9), pts = [];
    for (let i = 0; i <= 14; i++) pts.push(rfStagePt(av, poseAt(K, RF_POSES, 'idle', lerp(from, Math.max(from, now), i / 14)), e.pick, av.x));
    const A = pts[pts.length - 4], B = pts[pts.length - 1], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L;
    if (Math.hypot(pts[0].x - B.x, pts[0].y - B.y) < 4) return;
    // (the middle claw leads; the outer two start later and bow out from it, so it reads as a hand and not a beam)
    const len = Math.hypot(pts[0].x - B.x, pts[0].y - B.y), bow = Math.min(26, len * 0.24) * (nx < 0 ? -1 : 1);
    for (const c of [-1, 1, 0]) efStreak(q, pts.slice(c ? (c > 0 ? 5 : 3) : 0).map((P, i, Q) => { const f = i / (Q.length - 1), o = c * 6 * (0.5 + 0.5 * f) + bow * Math.sin(f * Math.PI); return { x: P.x + nx * o, y: P.y + ny * o }; }), k => (c ? 1.1 : 1.9) * Math.sin(Math.min(1, k * 1.04) * Math.PI * 0.8) * (1 - 0.8 * out), [RF_VEN[2], RF_VEN[4], RF_VEN[5]]);
  },
  // a pall of rock dust rolling out low along the floor both ways from the crash, grey-violet, settling
  rfPall(q, e, u, dt) { efSmoke(q, e, e.x, e.y, e.w, 17, u, dt, ['#b4aebc', '#7c7488', '#4c4558', '#2a2434'], e.seed, { n: 11, low: true }); },
});
{
  const old = ART.roof.actFx;
  ART.roof.actFx = function (V, a, t, due, dir) {
    old.call(this, V, a, t, due, dir);
    const av = V.of(a.actor);
    if (!av) return;
    const live = i => !(a.done && i >= a.bi), tgtOf = b => V.of(b.tgt || a.target), id = a.id;
    const hit = (tv, b, r, k) => { if (tv && live(k) && due('n43h' + k, b.L)) { Fx.burst({ x: tv.x, y: tv.y - 20, r, t0: b.L, tones: RF_HIT }); V.lights.push({ x: tv.x, y: tv.y - 20, r: r * 3, col: [180, 110, 255], a: 0.22, t0: b.L, life: 0.14 }); } };
    // its claws and jaws: each blow bursts in its violet (the rocks and the gobs have their own)
    if (['rfRake', 'rfSweep', 'rfThrash', 'rfFrenzy'].includes(id)) a.blows.forEach((b, i) => hit(tgtOf(b), b, b.def.smash || (id === 'rfRake' && i === 2) ? 14 : 9, i));
    // the claws' own paths through every rake, sweep and stab: whichever limb is drawn reaching them
    if (['rfRake', 'rfSweep', 'rfThrash', 'rfFrenzy'].includes(id)) a.blows.forEach((b, i) => {
      const tv = tgtOf(b);
      // (the Long Sweep is one swing through all three of them: one trail, with its first hit)
      if (b.def.bite || (id === 'rfSweep' && i) || !tv || !live(i) || !due('n43c' + i, b.L - 0.16)) return;
      const J0 = poseAt(actionKeys(a), RF_POSES, 'idle', b.L), from = id === 'rfSweep' ? 0.18 : 0.11, picks = [0, 1].map(n => J => J.arms[n].hand);
      if (b.def.limb === 'leg') for (const n of rfJoints(J0).legs.map((l, n2) => (l.front ? n2 : -1)).filter(n2 => n2 >= 0)) picks.push(J => J.legs[n].foot);
      const use = b.def.smash ? picks.slice(0, 2) : [picks.map(f => [f, (p => Math.hypot(p.x - tv.x, p.y - tv.y + 20))(rfStagePt(av, J0, f, av.x))]).sort((m, n) => m[1] - n[1])[0][0]];
      for (const pick of use) Fx.kind('rfSlash', { act: a, pick, t0: b.L - from, t1: b.L + 0.06, life: from + (id === 'rfSweep' ? 0.16 : 0.3) });
    });
    // everything that comes down with its weight throws the mine's dust up
    const heavy = (key, T, tv, w) => { if (tv && due('n43d' + key, T)) { Fx.kind('rfPall', { x: tv.x, y: tv.y + 2, w, t0: T + 0.03, life: 1.2, seed: 130 + w }); Fx.kind('rfBurst', { x: tv.x, y: tv.y - 10, r: w * 0.38, floor: tv.y + 2, t0: T, life: 0.36, seed: 140 + w }); } };
    a.blows.forEach((b, i) => { if (live(i) && (b.def.smash || (id === 'rfRake' && i === 2) || b.def.kick || (b.def.drop && !(typeof fightEscaped === 'function' && fightEscaped(a))))) heavy(i, b.L, tgtOf(b), b.def.smash ? 52 : 42); });
    // venom: a pool where each gob bursts, bubbling and drying
    if (id === 'rfRain' || id === 'rfLob') a.blows.forEach((b, i) => { const tv = tgtOf(b); if (tv && live(i) && due('n43pool' + i, b.L + 0.1)) Fx.kind('rfPool', { x: tv.x + (i % 2 ? 4 : -4), y: tv.y + 2, r: b.def.big ? 16 : 10, t0: b.L + 0.1, life: 2.4, seed: 110 + i }); });
    // Shriek: the lamps gutter while it screams
    if (id === 'rfShriek' && a.blows[0] && due('n43dark', a.blows[0].L - 0.3)) { const bl = a.blows[a.blows.length - 1]; Fx.kind('rfDark', { t0: a.blows[0].L - 0.3, life: bl.L - a.blows[0].L + 0.8, k: 0.22, flick: true, seed: 7 }); }
    // Roof Fall: the mine goes dark as it goes up into the roof (its eyes the only light); the crash a set piece
    if (id === 'rfFall' && live(0)) {
      const b0 = a.blows[0], tv = tgtOf(b0);
      if (due('n43dark', a.t0 + 0.6)) Fx.kind('rfDark', { t0: a.t0 + 0.6, life: b0.L - a.t0 - 0.6 + 0.25, k: 0.5, seed: 9 });
      if (tv && due('n43crash', b0.L)) {
        Fx.kind('rfBurst', { x: tv.x, y: tv.y - 14, r: 30, floor: tv.y + 2, t0: b0.L, life: 0.55, seed: 121 });
        Fx.kind('rfPall', { x: tv.x, y: tv.y + 1, w: 70, t0: b0.L + 0.05, life: 1.8, seed: 123 });
        if (typeof HeroFx !== 'undefined') HeroFx.flashes.push({ t0: b0.L, life: 0.08, col: '#efe0ff', a: 0.4 });
      }
    }
  };
}

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // its claws ticking on rock as it creeps
  rfTick(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.05, { dur: 0.025, f: 2600 - i * 300, f1: 1800, q: 4, gain: 0.06, air: 0.4 }); },
  // a quick scuttle along the roof: a run of ticks
  rfScuttle(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.045 + (i % 2) * 0.012, { dur: 0.02, f: 2800 - (i % 3) * 400, f1: 1900, q: 4, gain: 0.055, air: 0.4 }); },
  // a long arm swung through the air
  rfSwish(S, t) { S.swish(t, { dur: 0.26, f0: 600, fp: 1800, f1: 1100, q: 1.2, gain: 0.12, peak: 0.7, pan: 0.5 }); },
  // a deep groan out of the dark, wet at the end
  rfGroan(S, t) {
    S.tone(t, 0.7, { type: 'sawtooth', f0: 70, f1: 52, gain: 0.065, attack: 0.25, air: 0.5 });
    S.tone(t + 0.05, 0.6, { type: 'sine', f0: 140, f1: 96, gain: 0.075, attack: 0.2, air: 0.5 });
    S.scrape(t + 0.3, { dur: 0.35, f0: 600, f1: 250, q: 3, gain: 0.05, flutter: 22, peak: 0.3 });
    S.drop(t + 0.5, 260, 0.03);
  },
  // (more moves, Thing on the Roof) Spit: a throaty hack, the venom brought up fast
  rfHack(S, t) {
    S.noise(t, 0.16, { filter: 'bandpass', f0: 500, f1: 1100, q: 1.6, gain: 0.1, attack: 0.02 });
    S.scrape(t, { dur: 0.16, f0: 500, f1: 900, q: 3, gain: 0.05, flutter: 40, peak: 0.4 });
    S.tone(t, 0.14, { type: 'sawtooth', f0: 120, f1: 170, gain: 0.045, attack: 0.02 });
    S.burst(t + 0.14, { dur: 0.08, f: 900, f1: 400, type: 'lowpass', gain: 0.1 });
  },
  // a wet spit
  rfSpit(S, t) {
    S.burst(t, { dur: 0.12, f: 1400, f1: 500, q: 1.5, gain: 0.16 });
    S.tone(t, 0.08, { type: 'sine', f0: 380, f1: 180, gain: 0.05, attack: 0.002 });
    S.drop(t + 0.04, 520, 0.03);
  },
  // the venom welling: a gurgle in the throat
  rfGurgle(S, t) {
    for (let i = 0; i < 5; i++) S.drop(t + i * 0.1 + Math.random() * 0.02, 140 + (i % 2) * 70, 0.065);
    S.noise(t, 0.6, { filter: 'lowpass', f0: 500, f1: 300, gain: 0.05, attack: 0.2 });
  },
  // a splash of venom landing
  rfSplat(S, t) {
    S.burst(t, { dur: 0.18, f: 1800, f1: 300, type: 'lowpass', gain: 0.2 });
    S.thump(t, { f0: 200, f1: 80, dur: 0.07, gain: 0.08 });
    S.drop(t + 0.05, 600, 0.03); S.drop(t + 0.11, 820, 0.02);
  },
  // a hiss
  rfHiss(S, t) {
    S.noise(t, 0.4, { filter: 'highpass', f0: 2400, f1: 3800, gain: 0.06, attack: 0.08, air: 0.5 });
    S.scrape(t, { dur: 0.4, f0: 3000, f1: 4200, q: 2, gain: 0.03, flutter: 90, peak: 0.3 });
  },
  // its jaws snapping shut
  rfSnapJaw(S, t) {
    S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.18 });
    S.burst(t, { dur: 0.05, f: 2000, f1: 1200, q: 3, gain: 0.16 });
    S.thump(t, { f0: 220, f1: 100, dur: 0.08, gain: 0.18 });
  },
  // both hands closing on someone: a grab and a grunt
  rfGrab(S, t) {
    S.burst(t, { dur: 0.07, f: 1500, f1: 700, q: 2, gain: 0.18 });
    S.thump(t, { f0: 140, f1: 70, dur: 0.08, gain: 0.16 });
    S.tone(t + 0.02, 0.16, { type: 'sawtooth', f0: 110, f1: 80, gain: 0.055, attack: 0.01 });
  },
  // (more moves, Thing on the Roof) its claws knocked aside: a hard bony clack
  rfClack(S, t) {
    S.burst(t, { dur: 0.05, f: 2600, f1: 1500, q: 4, gain: 0.22 });
    S.tone(t, 0.07, { type: 'triangle', f0: 520, f1: 260, gain: 0.09, attack: 0.002 });
    S.thump(t, { f0: 300, f1: 140, dur: 0.05, gain: 0.1 });
    S.burst(t + 0.04, { dur: 0.04, f: 1900, f1: 1200, q: 4, gain: 0.1 });
  },
  // (more moves, Thing on the Roof) the angry return: a rasping snarl that rises into a hiss
  rfSnarl(S, t) {
    S.tone(t, 0.36, { type: 'sawtooth', f0: 95, f1: 140, gain: 0.065, attack: 0.04 });
    S.noise(t, 0.4, { filter: 'bandpass', f0: 900, f1: 3200, q: 1.4, gain: 0.07, attack: 0.06 });
    S.scrape(t, { dur: 0.4, f0: 600, f1: 2400, q: 2.5, gain: 0.05, flutter: 45, peak: 0.6 });
  },
  // flung: the air past them
  rfThrow(S, t) { S.swish(t, { dur: 0.32, f0: 500, fp: 1600, f1: 1200, q: 1, gain: 0.13, peak: 0.75, pan: 0.6 }); },
  // a front leg stabbing down: a short hard tock
  rfStab(S, t) {
    S.burst(t, { dur: 0.04, f: 1800, f1: 900, q: 3, gain: 0.2 });
    S.tone(t, 0.05, { type: 'triangle', f0: 300, f1: 160, gain: 0.07, attack: 0.002 });
    S.thump(t, { f0: 260, f1: 110, dur: 0.06, gain: 0.14 });
  },
  // its shriek: a thin scream that rises and rings, with a rasp under it, ringing back off the tunnel
  rfShriek(S, t) {
    S.tone(t, 0.9, { type: 'sawtooth', f0: 900, f1: 1700, gain: 0.045, attack: 0.08, air: 0.7 }); S.tone(t, 0.9, { type: 'square', f0: 1340, f1: 2300, gain: 0.022, attack: 0.1, air: 0.7 });
    S.noise(t, 0.8, { filter: 'bandpass', f0: 2600, f1: 3600, q: 2, gain: 0.05, attack: 0.1, air: 0.6 });
    S.scrape(t, { dur: 0.8, f0: 1200, f1: 2000, q: 3, gain: 0.035, flutter: 70, peak: 0.4 });
    S.tone(t + 0.25, 0.7, { type: 'sine', f0: 1700, f1: 1500, gain: 0.025, attack: 0.05, air: 0.8 }); S.tone(t + 0.5, 0.6, { type: 'sine', f0: 1600, f1: 1450, gain: 0.015, attack: 0.05, air: 0.8 });
  },
  // one eye lighting: a small cold chime
  rfEye(S, t) { S.ring(t, { f: 1320, dur: 0.4, gain: 0.03, parts: [1, 2.76], attack: 0.02, bend: 0.98, air: 0.7 }); },
  // letting go and falling: the air tearing past it
  rfFallS(S, t) { S.swish(t, { dur: 0.47, f0: 400, fp: 2200, f1: 2000, q: 0.9, gain: 0.14, peak: 0.92, pan: 0.3 }); },
  // the crash: a deep thud and the rock cracking
  rfCrash(S, t) {
    S.burst(t, { dur: 0.03, f: 3000, type: 'highpass', gain: 0.24 });
    S.thump(t, { f0: 110, f1: 34, dur: 0.36, gain: 0.36 });
    S.burst(t, { dur: 0.45, f: 1400, f1: 160, type: 'lowpass', gain: 0.32 });
    S.debris(t + 0.03, 7, 0.35, 900, 2600, 0.05);
  },
  // the tail snapping taut
  rfSnap(S, t) {
    S.burst(t, { dur: 0.025, f: 2000, type: 'highpass', gain: 0.14 });
    S.burst(t, { dur: 0.08, f: 900, f1: 300, q: 2, gain: 0.18 });
    S.thump(t, { f0: 180, f1: 80, dur: 0.12, gain: 0.16 });
  },
  // a rock coming down
  rfRock(S, t) { S.swish(t, { dur: 0.4, f0: 300, fp: 1200, f1: 1000, q: 0.8, gain: 0.06, peak: 0.85, pan: 0.2 }); },
});

// its numbers: the violet of its eyes, thin and tall like its limbs
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.roof = {
  slant: -0.08, line: '#0c0414', drop: '#2a0c44',
  fill: ['#f8f0ff', '#dcc4ff', '#a874f0', '#6a30b0', '#2a0c48'],
};

// (smoothing pass) it moves as one heavy body: its hanging hair trails the swing, the arms (where they don't strike),
// the head and jaw follow through a beat late, the tail and flung legs drag; in holds the swing and the weight drift on
smoothArt(ART.roof, { lag: { hl: 0.14, ha: 0.05, jaw: 0.045, ts: 0.1, fa: 0.06, nhx: 0.05, nhy: 0.05, fhx: 0.06, fhy: 0.06, breath: 0.08 }, hold: { sw: 2, py: 1.5, bend: 1.5 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on from the dark of the roof: first only its six violet eyes open up there, one pair after another; then
// it lets itself down out of the dark on its hind legs, uncurling, head first and jaw hanging, and the drop swings it
// out toward the party and back, a weight on a rope, until it hangs in its place and the swing becomes its idle. It
// falls (hanging when it dies): its feet tear out of the rock with a crack and a shower of grit, it drops, twisting
// onto its back as it goes, and lands with a crash that shakes the floor; it lies there, legs curling, and the six
// eyes gutter and go out last. (Killed on the floor, it slumps as it always has: see state.)
Object.assign(RF_POSES, {
  lfHid: RP({ py: 226, bend: -24, ha: 120, sa: -96, jaw: 0, glow: -1, fold: 1, nhx: 10, nhy: 30, fhx: -10, fhy: 34, ts: 0.1 }),
  lfEyes: RP({ py: 224, bend: -22, ha: 116, sa: -96, jaw: 0.1, glow: 0.9, fold: 1, nhx: 10, nhy: 30, fhx: -10, fhy: 34, ts: 0.1 }),
  lfLower: RP({ py: 140, bend: 4, ha: 80, jaw: 0.5, glow: 0.8, fold: 0.7, nhx: 22, nhy: 30, fhx: 0, fhy: 36, ts: 0.25 }),
  lfTear: RP({ py: 150, bend: -14, ha: 96, jaw: 0.9, glow: 1, claw: 1, nhx: 30, nhy: 46, fhx: -24, fhy: 54, fold: 0, ts: 0.6 }),
  lfLand: Object.assign({}, RF_POSES.crash, { sa: -180 }),
  lfOut: Object.assign({}, RF_POSES.down, { sa: -180 }),
});
ARRIVE.roof = {
  len: 1.8,
  keys: [[0, 'lfHid', 0], [0.12, 'lfHid', 0], [0.36, 'lfEyes', 0.24], [0.5, 'lfEyes', 0], [0.98, 'lfLower', 0.48, 'in'], [1.8, 'idle', 0.82]],
  at(v, s, p) {
    // the eyes open a pair at a time (the glow runs up through them), and the drop swings it out and back
    if (s < 0.5) p.glow = Math.min(p.glow, -1 + 2 * Math.floor(LIFE.k(s, 0.14, 0.3) * 3 + 1e-6) / 3 * 0.95);
    if (s > 0.9) p.sw += 16 * Math.sin((s - 0.9) * 7.2) * Math.exp(-(s - 0.9) * 2.6) * (1 - LIFE.k(s, 1.5, 0.3));
  },
  cues: [[0.16, () => Sfx.play('rfEye')], [0.26, () => Sfx.play('rfEye')], [0.36, () => Sfx.play('rfEye')],
    [0.5, (V, v, t) => { Sfx.play('rfGroan'); Fx.kind('rfGrit', { x: v.u.x - 4, t0: t, life: 1.4, n: 5, w: 30, seed: 51 }); }], [1.0, () => Sfx.play('rfSwish')]],
};
FALL.roof = {
  len: 1.9, lie: 0.5,
  keys: [[0, 'lfTear', 0], [0.3, 'lfTear', 0.3], [0.7, 'lfLand', 0.4, 'in'], [1.1, 'lfLand', 0], [1.6, 'lfOut', 0.5]],
  at(v, s, p) {
    // the six eyes gutter (flicker, catch) after it lands, and go out last
    if (s > 0.7) p.glow = s < 1.55 ? 0.35 + 0.35 * Math.sin(s * 31) * Math.sin(s * 11 + 2) : lerp(0.3, -1, LIFE.k(s, 1.55, 0.25));
  },
  cues: [[0.28, (V, v, t) => { if (v.rfFloor) return; Sfx.play('rfSnap'); Fx.kind('rfGrit', { x: v.u.x - 4, t0: t, life: 1.6, n: 9, w: 46, seed: 61 }); }],
    [0.32, (V, v, t) => { if (!v.rfFloor) Sfx.play('rfFallS'); }],
    [0.7, (V, v, t) => { if (v.rfFloor) return; Sfx.play('thud'); Sfx.play('rfCrash');
      for (const dd of [-1, 1]) Fx.dust({ x: v.u.x + dd * 14, y: v.u.y, dir: dd, n: 8, t0: t });
      Fx.ring({ x: v.u.x, y: v.u.y + 1, r0: 6, r1: 44, ry: 0.3, t0: t, life: 0.4, tones: ['#cfc8d8', '#8a8296', '#4a4456'] });
      Fx.kind('rfCrack', { x: v.u.x, y: v.u.y + 1, t0: t, life: 1.6, n: 5, len: 30, seed: 47 }); LIFE.shake(V, t, 5, 0.35); }],
    [1.6, (V, v, t) => { if (!v.rfFloor) Sfx.play('rfEye'); }]],
};
