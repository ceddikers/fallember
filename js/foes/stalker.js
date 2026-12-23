'use strict';
// Mire Stalker (area 1 act 2): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A tall heron-like thing from the reeds of the Frozen Mere. Thin and very tall (its crest stands near three
// times the hero's height): stilt legs that bend backwards at the heel, a long S of a neck that coils and
// springs, a spear of a beak, dark slate feathers streaked frost-pale, a crest of long plumes, plumes hanging
// from its chest and over its tail. Its one cold colour is ice: the eye, the tip of the beak, the tips of the
// plumes, and the frost and spray it throws.
//
// Its own skeleton, for a heron's build (the sprite guide's rule: never the shared defaults):
//  - each leg is a short feathered shin from the belly (the true knee is hidden in the body feathers) down to the
//    heel, which points backwards, then the long bare shank to a foot of three long toes and a back toe. The
//    heel bends by IK from the belly to the foot, so the body sinks on its legs and the feet stay planted;
//  - it walks by the distance covered (art.stride): each foot is lifted high, the toes curled, and set down a
//    stride on, so its feet never slide;
//  - the neck is nine links following one curve: coiled (a tight S drawn back over the shoulders), relaxed
//    (a loose S), or thrown out straight. The head keeps nearer level than the neck;
//  - the wings are real wings in depth: each rises and falls about the body's long axis and sweeps forward
//    and back, the feathers trailing behind, so a beat throws them down past the body toward you;
//  - realistic, so it never squashes: weight shows in the heel bending, the body pitching, the neck.
// Points are build units from the feet (x toward the hero, y down); drawn mirrored (facing left), MS.S times.

const MS = {
  tilt: 0.5, S: 1.15,
  pal: {
    // slate feathers: near black, cold, with a pale top for the frost on them
    plume: [['#05070b', '#0b1018', '#131b26', '#1d2836', '#2b3a4d', '#405269', '#5f7590'], 'veil', 1],
    vane: [['#04060a', '#0a0e15', '#121822', '#1c2532', '#2a3648', '#3f4f67', '#62789a'], 'veil', 4],
    breast: [['#0e131b', '#1a222e', '#283342', '#3a4859', '#55667c', '#7d90a8'], 'veil', 1],
    leg: [['#040507', '#0a0c10', '#13161c', '#20242c', '#343a46', '#525a68'], 'iron', 3],
    beak: [['#07090c', '#12161d', '#202733', '#33404f', '#506176', '#7d93ad', '#c2dcef'], 'bone', 6],
    eye: [['#2a5a70', '#7fd4f0', '#d8f8ff'], 'fire', 9],
  },
  light: { eye: '#c8f6ff', glow: '#6fd8ff' },
  frost: ['#2e3d50', '#5a7088', '#93abc4', '#c6d8e8', '#eef6fc'].map(PK),
  crest: ['#05070b', '#0d131c', '#1a2431', '#2c3b4f', '#4a6280', '#86a8c8', '#d6f2ff'].map(PK),
  coat: ['#070a0f', '#0f1520', '#18222f', '#243243', '#354860', '#52698a', '#7f9ab8'].map(PK),
  ice: PK('#bff0ff'), iceHi: PK('#f2fdff'),
};

// ---------------------------------------------------------------- how it is built and moves
// Pose channels:
//   adv     0 at home, 1 at the place it strikes from      bx    the body carried forward (+) over its feet
//   crouch  build units the body sinks on its legs          lean  degrees, the body pitched nose down (+)
//   tilt    set by the view (rocks the whole about its feet)
//   neck    -1 coiled tight, 0 a loose S, 1 thrown out straight      neckA  degrees below level when straight
//   dip     0..1 the neck arched forward and down (a stab at something low)
//   stepN   build units the near foot is set forward of where the gait has it     footUp  how high it is lifted
//   head    degrees, the head pitched down (+) from the neck   mouth  0..1 the beak open
//   wo      0..1 the wings open      wu  degrees the wings raised (90 straight up, 0 out, -60 down)
//   ws      degrees the wings swept forward (+) or back (-)    crest  0..1 the plumes raised
//   air     build units the whole body is off the floor (a leap), the legs hanging under it
//   gait    set by the view: steps taken        run   0..1 walking (the view plays its steps)   gz  1: feet held
//   lift    0..1 the near foot drawn up under it (standing on one leg)
//   yaw hyaw breath   turned toward the camera, the head turned on its own, the chest swelling
//   cN cF   0..1 the near / far foot cocked: drawn up high under the chest, the talons forward
//   kN kF   0..1 the near / far foot thrown out at (kx, ky): build units forward of its feet and up off the floor
//           (the hero's middle, where a kick lands, is about kx 30, ky 17 when it stands at a kick's reach)
const MS_BASE = { adv: 0, gz: 0, bx: 0, crouch: 0, lean: 0, tilt: 0, neck: 0, neckA: 12, dip: 0, stepN: 0, footUp: 0, head: 0, mouth: 0, wo: 0, wu: -60, ws: 0, crest: 0, air: 0, gait: 0, run: 0, lift: 0, yaw: 0, hyaw: 0, breath: 0, cN: 0, cF: 0, kN: 0, kF: 0, kx: 30, ky: 17 };
const msPose = o => Object.assign({}, MS_BASE, o);
// the neck's radius (build units) from its base (k 0) to under the head (k 1): thick and feathered low, thin high
const msNeckR = k => lerp(6, 1.7, Math.pow(clamp(k, 0, 1), 0.6));

// the neck's nine links, each an angle (degrees, 0 toward the hero, 90 up): a loose S, coiled tight, straight
const MS_NECK = {
  rest: [80, 90, 104, 112, 102, 80, 56, 34, 16],
  coil: [104, 140, 164, 160, 118, 66, 30, 8, -4],
  out: [8, 2, -4, -8, -10, -12, -12, -12, -12],
  // arched forward and down, stabbing at something low in front of it
  stab: [62, 44, 24, 4, -16, -36, -52, -62, -66],
};
const MS_LINK = 4.5;

function msJoints(p) {
  const S = MS.S, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * S, y: (q.x * sn + q.y * ct) * S });
  const rot = -(p.lean || 0) * D2R, c = Math.cos(rot), s = Math.sin(rot), piv = { x: -2, y: -47 };
  const up = (p.air || 0), cr = (p.crouch || 0) - up + (p.run || 0) * Math.abs(Math.sin((p.gait || 0) * Math.PI)) * 0.8;
  // a point of the body, turned about the hips
  const B = (x, y) => { const dx = x - piv.x, dy = y - piv.y; return { x: (p.bx || 0) + piv.x + dx * c - dy * s, y: piv.y + dx * s + dy * c + cr }; };
  // the neck: each link's angle eased between the three shapes, the lower links following the body's pitch more
  // walking, its head is thrown forward with each step and the body bobs (a heron's walk); gz 1 holds the feet
  // where the gait last planted them (a leap or a lunge carries the body, not the stride)
  let g = p.gait || 0;
  if (p.gz) g = lerp(g, Math.round(g / 2) * 2, clamp(p.gz, 0, 1));
  const bob = (p.run || 0) * (0.5 - 0.5 * Math.cos(g * TAU));
  const nk = clamp((p.neck || 0) + bob * 0.24 - (p.run || 0) * 0.12, -1.2, 1.1), N = [B(8, -56 + bob * 0.8)];
  const outA = MS_NECK.out.map((a, i) => a - ((p.neckA || 0) - 12) * (i < 2 ? 0.5 : 1));
  for (let i = 0; i < 9; i++) {
    const base = lerp(nk < 0 ? lerp(MS_NECK.rest[i], MS_NECK.coil[i], -nk) : lerp(MS_NECK.rest[i], outA[i], nk), MS_NECK.stab[i] - (p.neckA - 12) * 0.3, clamp(p.dip || 0, 0, 1));
    const a = (base + (p.lean || 0) * -(1 - i / 9 * 0.7) * (nk > 0.5 ? 0.3 : 1)) * D2R, L = MS_LINK * (1 + 0.06 * Math.max(0, nk));
    N.push({ x: N[i].x + Math.cos(a) * L, y: N[i].y - Math.sin(a) * L });
  }
  // the head: nearer level than the last link, pitched by head
  const last = Math.atan2(-(N[9].y - N[8].y), N[9].x - N[8].x) / D2R, ha = (lerp(last, 0, (nk > 0.5 ? 0.15 : 0.55) * (1 - clamp(p.dip || 0, 0, 1) * 0.7)) - (p.head || 0)) * D2R;
  const H = (x, y) => ({ x: N[9].x + x * Math.cos(ha) + y * Math.sin(ha), y: N[9].y - x * Math.sin(ha) + y * Math.cos(ha) });
  // the legs: the knee hidden under the belly, the heel bending back by IK, the foot planted by the gait
  const st = 13 / 2;
  const footAt = (o, x0) => {
    let ph = (((g + o) % 2) + 2) % 2, x, y;
    if (ph < 1) { x = x0 - st + 2 * st * smooth(ph); y = -Math.sin(Math.PI * ph) * 7; } else { x = x0 + st - 2 * st * (ph - 1); y = 0; }
    return { x, y };
  };
  let fN = footAt(0, 2), fF = footAt(1, -2);
  fN.x += p.stepN || 0; fN.y -= p.footUp || 0;
  // standing on one leg: the near foot drawn up under the belly
  if (p.lift > 0) { const k = smooth(p.lift); fN = { x: lerp(fN.x, B(0, -30).x, k), y: lerp(fN.y, B(0, -30).y, k) }; }
  const kN = B(1, -44), kF = B(-2, -45);
  // in the air the legs hang under the body, trailing back a little
  const ak = clamp(up / 10, 0, 1);
  if (ak > 0) { fN = { x: lerp(fN.x, kN.x - 9, ak), y: lerp(fN.y, kN.y + 40, ak) }; fF = { x: lerp(fF.x, kF.x - 12, ak), y: lerp(fF.y, kF.y + 39, ak) }; }
  // a kick: the foot cocked up under the chest, then thrown out at (kx, ky) (the leg straightens by the IK below)
  const kick = (f, c, k, cp) => {
    if (c > 0) { const s = smooth(clamp(c, 0, 1)); f = { x: lerp(f.x, cp.x, s), y: lerp(f.y, cp.y, s) }; }
    if (k > 0) { const s = clamp(k, 0, 1); f = { x: lerp(f.x, p.kx, s), y: lerp(f.y, -p.ky, s) }; }
    return f;
  };
  fN = kick(fN, p.cN || 0, p.kN || 0, B(10, -31)); fF = kick(fF, p.cF || 0, p.kF || 0, B(8, -32));
  const ik = (K, F, L1, L2) => {
    let dx = F.x - K.x, dy = F.y - K.y, d = Math.hypot(dx, dy) || 1;
    const dd = Math.min(d, L1 + L2 - 0.4), a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    dx /= d; dy /= d;
    return { x: K.x + dx * a - dy * h, y: K.y + dy * a + dx * h, foot: { x: K.x + dx * dd, y: K.y + dy * dd } };
  };
  const jN = ik(kN, fN, 22, 24), jF = ik(kF, fF, 22, 24);
  return { S, T, B, H, N, ha, rot, kN, kF, jN, jF, fN: jN.foot, fF: jF.foot };
}

// A wing in depth. Its own plane: s out along the span, f forward along the leading edge (back is -f). The plane
// is turned up or down about the body's long axis (wu) and swept forward or back (ws); far: the far side.
// Folded (wo 0), the span shuts up to almost nothing and the hand turns back, so the primaries lie along the
// body to the tail.
function msWing(J, p, far, beat) {
  const wo = clamp(p.wo, 0, 1), wu = (p.wu + (beat || 0)) * D2R, ws = (p.ws || 0) * D2R, sd = far ? -1 : 1;
  const A = { x: 0, y: Math.cos(wu) * sd, z: Math.sin(wu) }, Fw = { x: 1, y: 0, z: 0 };
  const As = { x: A.x * Math.cos(ws) + Fw.x * Math.sin(ws), y: A.y * Math.cos(ws), z: A.z * Math.cos(ws) }, Fs = { x: Math.cos(ws) - A.x * Math.sin(ws), y: -A.y * Math.sin(ws), z: -A.z * Math.sin(ws) };
  const sh = { x: 5, y: -55, d: 3.2 * sd };
  // plane (s, f) -> build point and depth
  const at = (s, f) => { const X = As.x * s + Fs.x * f, Y = As.y * s + Fs.y * f, Z = As.z * s + Fs.z * f; return { q: J.B(sh.x + X, sh.y - Z), d: sh.d + Y }; };
  const span = lerp(0.18, 1, wo), turn = lerp(1.35, 0, wo);          // folded: short, the hand turned back
  const E = { s: 11 * span, f: lerp(-7, 1, wo) }, W = { s: 23 * span, f: lerp(-5, 0, wo) };
  return { at, E, W, span, turn, wo, sd };
}

const MS_POSES = {
  idle: msPose({ yaw: 22 }),
  home: msPose({ yaw: 22 }),
  // beaten: folded down onto the ice, the neck laid out along the floor, a wing fallen open
  down: msPose({ crouch: 34, lean: 18, neck: 0.85, neckA: 40, head: -10, wo: 0.55, wu: -30, ws: -20, mouth: 0.3, yaw: 14 }),
  // hidden in its mist (the pose it keeps between turns after Hide in Mist): sunk low on bent heels, the neck
  // coiled right back, the wings hung half open round it like a cloak
  msMist: msPose({ crouch: 12, lean: 6, bx: -5, neck: -1, head: -2, wo: 0.5, wu: -12, ws: 15, crest: 1, yaw: 12, gz: 1 }),

  // ---- Spear Lunge: it stops well short of him and draws its neck back into a tight coil, sinking on its heels,
  // the beak already aimed; the coil creeps tighter; then the heels straighten, it springs off the ice with
  // its wings opening, and the whole bird goes in behind a neck thrown out straight
  lgCoil1: msPose({ adv: 0.5, gz: 1, crouch: 6, lean: 4, neck: -0.6, head: -2, crest: 0.6, wo: 0.05, yaw: 10 }),
  lgCoil2: msPose({ adv: 0.5, gz: 1, crouch: 13, lean: 10, bx: -7, neck: -1.1, head: -2, crest: 1, wo: 0.15, wu: -50, yaw: 6 }),
  lgCoil3: msPose({ adv: 0.5, gz: 1, crouch: 17, lean: 14, bx: -10, neck: -1.2, head: -4, crest: 1, wo: 0.3, wu: -40, ws: 5, yaw: 6 }),          // (more moves, Mire Stalker) deeper, for the longer build
  // (more moves, Mire Stalker) between the coil's two stages: the neck eases up and the head weaves, taking aim
  lgAim: msPose({ adv: 0.5, gz: 1, crouch: 6, lean: 1, bx: -2, neck: -0.35, head: -14, crest: 1, wo: 0.35, wu: -20, ws: 6, mouth: 0.2, yaw: 8 }),
  lgLeap: msPose({ adv: 0.76, gz: 1, air: 8, crouch: 4, lean: 22, bx: 6, neck: 0.45, neckA: 20, crest: 1, wo: 0.55, wu: 15, ws: -25, stepN: 6, yaw: 6 }),
  lgStrike: msPose({ adv: 1, gz: 1, crouch: 12, lean: 30, bx: 14, stepN: 9, neck: 1, neckA: 28, crest: 1, wo: 0.6, wu: 25, ws: -35, yaw: 6 }),
  lgStrikeF: msPose({ adv: 1.03, gz: 1, crouch: 14, lean: 34, bx: 17, stepN: 10, neck: 1.05, neckA: 32, crest: 0.9, wo: 0.5, wu: 5, ws: -25, yaw: 6 }),
  lgYank: msPose({ adv: 1, gz: 1, crouch: 9, lean: 8, bx: 3, stepN: 6, neck: -0.3, head: -4, crest: 0.8, wo: 0.35, wu: -20, mouth: 0.2, yaw: 10 }),

  // ---- out of the line again after every strike: it crouches, beats its wings down once and leaps back
  // to where it stood, gliding, and lands with its wings flared
  bkGather: msPose({ adv: 1, gz: 1, crouch: 15, lean: -4, bx: -5, stepN: 5, neck: -0.6, crest: 0.6, wo: 0.85, wu: 65, ws: -8, yaw: 10 }),
  bkLeap: msPose({ adv: 0.62, gz: 1, air: 15, lean: -10, bx: -2, neck: -0.4, crest: 0.5, wo: 1, wu: -45, ws: -5, yaw: 10 }),
  bkGlide: msPose({ adv: 0.2, gz: 1, air: 11, lean: -6, neck: -0.3, crest: 0.4, wo: 1, wu: 25, yaw: 12 }),
  bkLand: msPose({ adv: 0, gz: 1, crouch: 11, lean: 6, bx: 2, neck: -0.5, crest: 0.5, wo: 0.9, wu: 55, ws: -6, yaw: 16 }),

  // ---- Talon Kicks. Over to him on one bound: it sinks, wings high, the downstroke throws it off the floor; it
  // glides in low, wings held, and lands flared, a stride from him
  inGather: msPose({ crouch: 11, lean: 5, bx: -2, neck: -0.75, head: -4, wo: 0.7, wu: 70, ws: -6, crest: 0.9, yaw: 14, gz: 1 }),
  inLeap: msPose({ adv: 0.32, air: 13, lean: -8, bx: 2, neck: -0.55, wo: 1, wu: -45, ws: -8, crest: 1, yaw: 12, gz: 1 }),
  inGlide: msPose({ adv: 0.8, air: 10, lean: -2, bx: 3, neck: -0.45, wo: 1, wu: 18, ws: 4, crest: 1, yaw: 10, gz: 1 }),
  inLand: msPose({ adv: 1, crouch: 10, lean: 4, neck: -0.6, wo: 0.85, wu: 50, ws: -6, crest: 1, yaw: 10, gz: 1 }),
  // kick 1: it rears up and back on its heels, wings rising over it, the near foot drawn up; a half-hop off the
  // floor with the foot cocked high under its chest, the wings at the top; then the wings come down hard and the
  // whole body is thrown forward behind the foot, which drives into his middle and rakes on down through him
  k1Rear: msPose({ adv: 1, crouch: 4, lean: -14, bx: -4, neck: -0.9, head: -8, wo: 0.9, wu: 62, ws: -12, crest: 1, mouth: 0.4, cN: 0.45, yaw: 10, gz: 1 }),
  k1Cock: msPose({ adv: 1, air: 5, lean: -24, bx: -6, neck: -1.05, head: -12, wo: 1, wu: 84, ws: -18, crest: 1, mouth: 0.8, cN: 1, yaw: 9, gz: 1 }),
  k1: msPose({ adv: 1, air: 4, lean: -8, bx: 7, neck: -0.75, head: -4, wo: 1, wu: 0, ws: -10, crest: 1, mouth: 0.6, kN: 1, kx: 30, ky: 18, yaw: 9, gz: 1 }),
  k1F: msPose({ adv: 1, air: 2, lean: 0, bx: 10, neck: -0.6, wo: 1, wu: -38, ws: -16, crest: 1, mouth: 0.3, kN: 1, kx: 33, ky: 7, yaw: 9, gz: 1 }),
  // kick 2 at once off the first: the near foot comes back as the far one is cocked, an upstroke lifting it,
  // and the far foot is thrown on the next downstroke, a flatter, quicker kick
  k2Cock: msPose({ adv: 1, air: 6, lean: -14, bx: 6, neck: -0.85, head: -6, wo: 1, wu: 52, ws: -10, crest: 1, mouth: 0.6, kN: 0.15, cF: 1, kx: 30, ky: 12, yaw: 9, gz: 1 }),
  k2: msPose({ adv: 1, air: 5, lean: -6, bx: 9, neck: -0.7, wo: 1, wu: -14, ws: -10, crest: 1, mouth: 0.7, kF: 1, kx: 31, ky: 19, yaw: 9, gz: 1 }),
  k2F: msPose({ adv: 1, air: 2, lean: 2, bx: 11, neck: -0.6, wo: 1, wu: -48, ws: -18, crest: 1, mouth: 0.3, kF: 1, kx: 34, ky: 8, yaw: 9, gz: 1 }),
  // kick 3: it lands and sinks deep, wings thrown up; a great downstroke heaves it high over him, legs drawn up;
  // at the top of the next upstroke it hangs, looking down; then it drops on him feet first, both feet, wings
  // left high, and stamps him into the floor
  k3Sink: msPose({ adv: 1, crouch: 13, lean: 6, bx: 3, neck: -0.75, head: -4, wo: 0.95, wu: 80, ws: -10, crest: 1, mouth: 0.2, yaw: 10, gz: 1 }),
  k3Up: msPose({ adv: 1, air: 24, lean: -10, bx: -3, neck: -0.8, head: -8, wo: 1, wu: -52, ws: -8, crest: 1, mouth: 0.5, cN: 0.6, cF: 0.5, yaw: 9, gz: 1 }),
  k3Hang: msPose({ adv: 1, air: 27, lean: -20, bx: 1, neck: -1.05, head: 14, wo: 1, wu: 80, ws: -16, crest: 1, mouth: 0.9, cN: 1, cF: 1, yaw: 8, gz: 1 }),
  k3: msPose({ adv: 1, air: 8, lean: -6, bx: 8, neck: -0.8, head: 10, wo: 1, wu: 58, ws: -8, crest: 1, mouth: 0.8, kN: 1, kF: 1, kx: 29, ky: 15, yaw: 8, gz: 1 }),
  k3F: msPose({ adv: 1, crouch: 4, lean: 12, bx: 11, neck: -0.55, head: 4, wo: 1, wu: -42, ws: -14, crest: 1, mouth: 0.4, kN: 1, kF: 0.85, kx: 31, ky: 4, yaw: 8, gz: 1 }),

  // ---- (more moves, Mire Stalker) Wing Buffet: sunk with its wings up, the downstroke throws it over to him; it
  // comes in high, wings raised over it (the shape that strikes); each beat drives both wings down across him with
  // the body pitched in behind them; a quick upstroke between
  wbGather: msPose({ crouch: 10, lean: 4, bx: -2, neck: -0.7, head: -4, wo: 0.75, wu: 72, ws: -6, crest: 0.9, yaw: 14, gz: 1 }),
  wbLeap: msPose({ adv: 0.45, air: 12, lean: -6, bx: 2, neck: -0.6, wo: 1, wu: -45, ws: -6, crest: 1, yaw: 12, gz: 1 }),
  wbRise: msPose({ adv: 0.88, air: 14, lean: -8, bx: 0, neck: -0.75, head: -6, wo: 1, wu: 70, ws: -8, crest: 1, mouth: 0.4, yaw: 10, gz: 1 }),
  wbHigh: msPose({ adv: 1, air: 12, lean: -14, bx: -2, neck: -0.9, head: -10, wo: 1, wu: 86, ws: 4, crest: 1, mouth: 0.7, yaw: 9, gz: 1 }),
  wbBeat: msPose({ adv: 1, air: 4, lean: 18, bx: 8, neck: -0.45, head: 2, wo: 1, wu: -30, ws: 32, crest: 1, mouth: 0.7, yaw: 9, gz: 1 }),
  wbBeatF: msPose({ adv: 1, air: 6, lean: 16, bx: 9, neck: -0.4, wo: 1, wu: -55, ws: 12, crest: 1, mouth: 0.4, yaw: 9, gz: 1 }),
  wbUp2: msPose({ adv: 1, air: 9, lean: -6, bx: 5, neck: -0.75, head: -6, wo: 1, wu: 74, ws: 0, crest: 1, mouth: 0.6, yaw: 9, gz: 1 }),
  wbBeat2: msPose({ adv: 1, air: 1, lean: 22, bx: 9, neck: -0.35, head: 4, wo: 1, wu: -38, ws: 34, crest: 1, mouth: 0.8, yaw: 9, gz: 1 }),
  wbBeat2F: msPose({ adv: 1, crouch: 8, lean: 14, bx: 8, neck: -0.4, wo: 1, wu: -58, ws: 8, crest: 1, mouth: 0.3, yaw: 9, gz: 1 }),

  // ---- Frost Gust: it rears back on its heels and lifts its wings high, then beats them down at him twice,
  // throwing up a sheet of freezing spray off the mere each time
  gsSet: msPose({ crouch: 5, lean: -3, neck: -0.5, wo: 0.35, wu: -10, ws: 5, crest: 0.7, yaw: 14 }),
  gsRaise: msPose({ crouch: 2, lean: -10, bx: -2, neck: -0.7, wo: 0.9, wu: 45, ws: -10, crest: 1, mouth: 0.3, yaw: 12 }),
  gsHigh: msPose({ lean: -16, bx: -4, neck: -0.85, head: -10, wo: 1, wu: 80, ws: -16, crest: 1, mouth: 0.7, yaw: 12 }),
  gsBeat: msPose({ crouch: 3, lean: -4, neck: -0.6, head: -4, wo: 1, wu: 25, ws: 8, crest: 1, mouth: 0.6, yaw: 12 }),
  gsBeatA: msPose({ crouch: 7, lean: 6, bx: 5, neck: -0.3, wo: 1, wu: -35, ws: -5, crest: 1, mouth: 0.5, yaw: 12 }),
  gsBeatF: msPose({ crouch: 8, lean: 8, bx: 5, neck: -0.25, wo: 0.95, wu: -55, ws: -12, crest: 0.9, mouth: 0.3, yaw: 12 }),
  gsRaise2: msPose({ crouch: 2, lean: -12, bx: -3, neck: -0.75, head: -8, wo: 1, wu: 72, ws: -14, crest: 1, mouth: 0.7, yaw: 12 }),
  gsBeat2: msPose({ crouch: 4, lean: -2, bx: 1, neck: -0.55, wo: 1, wu: 15, ws: 6, crest: 1, mouth: 0.7, yaw: 12 }),
  gsBeat2A: msPose({ crouch: 9, lean: 10, bx: 7, neck: -0.2, wo: 1, wu: -45, ws: -8, crest: 1, mouth: 0.6, yaw: 12 }),
  gsBeat2F: msPose({ crouch: 10, lean: 11, bx: 7, neck: -0.15, wo: 0.9, wu: -58, ws: -16, crest: 0.9, mouth: 0.3, yaw: 12 }),
  gsSettle: msPose({ crouch: 5, lean: 3, bx: 2, neck: -0.3, wo: 0.45, wu: -45, ws: -5, crest: 0.6, yaw: 14 }),

  // ---- Hide in Mist: one hop on a wingbeat, a splash as it comes down, and it sinks into the mist it raised
  stGather: msPose({ crouch: 9, lean: 2, neck: -0.7, wo: 0.6, wu: 55, ws: -6, crest: 0.9, yaw: 14, gz: 1 }),
  stHop: msPose({ air: 9, lean: -6, neck: -0.75, wo: 1, wu: -40, ws: -5, crest: 1, yaw: 14, gz: 1 }),
  stHang: msPose({ air: 10, lean: -4, neck: -0.8, wo: 1, wu: 40, ws: -8, crest: 1, yaw: 14, gz: 1 }),
  stLand: msPose({ crouch: 11, lean: 5, neck: -0.8, wo: 0.95, wu: -35, crest: 1, yaw: 13, gz: 1 }),
  stSink: msPose({ crouch: 13, lean: 6, bx: -4, neck: -1, head: -2, wo: 0.6, wu: -15, ws: 12, crest: 1, yaw: 12, gz: 1 }),
};

ART.stalker = {
  rest: 'idle', facing: 'left', poses: MS_POSES, stride: 15, stepSfx: 'msStep',
  hitY: 50, hitX: 8, front: 14, wide: 44, face: { x: -16, y: -98, size: 36 }, mass: 0.9,
  shoulder: p => ({ x: -6, y: -Math.round((56 - (p.crouch || 0)) * MS.S) }),
  // struck: the neck snaps back into a coil, the crest flares, the wings jerk open and up; a blow from above
  // drives its head down and its wings up over its back
  hurt: h => (h.down ? { dip: 0.5, neck: -0.2, lean: 18, crouch: 10, wo: 0.45, wu: 60, ws: 10, crest: 1 } : { neck: -0.95, crest: 1, wo: 0.5, wu: 45, ws: -15, lean: -14, head: -18, mouth: 0.6, crouch: 3 }),
  // Standing by: it breathes, its neck sways like a reed and its head turns to look about. Now and then it peers
  // down into the water, stabs at a fish at its feet with a splash, and swallows; or it draws one foot up and
  // stands on the other; the crest lifts and falls; the wings are shuffled straight. Hidden in its mist it only
  // sways, low and coiled. Aimed at by the player, it coils its neck and raises its crest.
  idle(p, t, id, c) {
    const q = Math.floor(t * 30) / 30, s = id * 2.3, cyc = P => (q + s) % P;
    p.breath = 0.5 + 0.5 * Math.sin((q + s) * 2.1);
    if (c.stance === 'msMist') { p.neck += Math.sin((q + s) * 0.8) * 0.05; p.hyaw = Math.sin((q + s) * 0.5) * 14; p.wu += Math.sin((q + s) * 1.3) * 4; p.bx += Math.sin((q + s) * 0.8 + 1) * 0.7; return; }
    p.neck += Math.sin((q + s) * 0.9) * 0.07; p.bx += Math.sin((q + s) * 0.9 + 0.6) * 0.6;
    p.hyaw = Math.sin((q + s) * 0.41) * 22;
    p.crest = Math.max(p.crest, bump(cyc(6.1), 2, 0.4) * 0.7);
    const sh = bump(cyc(11.9), 7, 0.6); p.wo += sh * 0.25; p.wu += sh * 30;
    if (c.aimed) { p.crest = 1; p.neck = -0.7; p.lean += 4; p.crouch += 2; p.hyaw = 0; return; }
    // on one leg for a while (v0.57.1: worked out first, so the fish below doesn't drop the leg for a moment)
    const ol = cyc(17.3);
    if (ol > 9 && ol < 15) p.lift = smooth((ol - 9) / 0.6) * (1 - smooth((ol - 14.4) / 0.6));
    // the fish: peer down (0.8 s), stab (0.1 s), hold, pull up and swallow
    const a = cyc(9.7) - 4;
    if (a > 0 && a < 1.9) {
      const peer = a < 0.8 ? smooth(a / 0.8) : a < 1.25 ? 1 : 1 - smooth((a - 1.25) / 0.5), stab = a < 0.8 ? 0 : a < 0.9 ? (a - 0.8) / 0.1 : a < 1.15 ? 1 : 1 - smooth((a - 1.15) / 0.4);
      p.neck = lerp(p.neck, -0.6, peer * (1 - stab)); p.lean += peer * 14 * (1 - stab); p.head += peer * 16 * (1 - stab); p.hyaw *= 1 - peer;
      p.dip = stab; p.neck = lerp(p.neck, 0.3, stab); p.crouch += stab * 20; p.lean += stab * 45; p.bx += stab * 4;
      const sw = bump(a, 1.45, 0.4); p.head -= sw * 24; p.mouth = sw * 0.4;
      return;
    }
  },
  // the splash of its fish stab, and the mist it hides in
  idleFx(v, t) {
    if (v.u.stance === 'msMist') msMistOn(v, t, 0);
    const s = v.u.id * 2.3, q = Math.floor(t * 30) / 30, n = Math.floor((q + s) / 9.7), a = ((q + s) % 9.7) - 4;
    if (v.u.stance !== 'msMist' && a > 0.86 && a < 1.0 && v.msFish !== n && !(typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === v.u.id)) {
      v.msFish = n;
      Fx.kind('msSplash', { x: v.x - 40, y: v.y + 1, t0: t, life: 0.7, n: 9, s: 0.7, seed: 3 + n });
      Fx.ring({ x: v.x - 40, y: v.y + 1, r0: 3, r1: 16, ry: 0.3, t0: t, life: 0.5, tones: MS_FXC.ring });
      Sfx.play('splash', 0);
    }
  },
  hitFx(v, t, dir, k, c) {
    for (let i = 0; i < (k > 0.6 ? 3 : 1); i++) Fx.feather({ x: c.x + dir * (2 + i * 5), y: c.y - 6 - i * 4, floorY: v.y + 2, t0: t + i * 0.04, tones: ['#5f7590', '#2b3a4d', '#0b1018'] });
    Fx.sparks({ x: c.x, y: c.y, n: Math.round(3 + 4 * k), speed: 90, dx: dir, dy: -0.6, t0: t, tones: MS_FXC.spark });
  },
  draw(p, st, o = {}) {
    const J = msJoints(p), { S, T, B, H, N } = J;
    const K = scStart(st, MS, [-160, -170, 110, 16], 0, p.yaw || 0), M = scM();
    const P = scPoint(T, MS.tilt), PH = scHead(T, MS.tilt, N[9], p.hyaw || 0), br = 1 + 0.04 * (p.breath || 0);
    const dir = (a, b) => M.norm(M.sub(b, a));
    const tips = [];

    // ---- a leg: the feathered shin, the heel, the long bare shank, the toes
    const leg = (Kp, j, d, kk) => {
      const F = j.foot, toeU = F.y < -1.5 && kk < 0.5 ? 1 : 0;
      M.mass(P(Kp, d), P(j, d), 1.9 * S, 1.05 * S, 'leg');
      M.ball(P(j, d), 1.2 * S, 'leg', 1.3);
      M.mass(P(j, d), P(F, d), 0.95 * S, 0.8 * S, 'leg', 1.3);
      // three long toes forward and one back; lifted, they curl down under the foot
      for (const [a, L, dd] of [[-4, 7.5, -1.4], [0, 8.5, 0], [6, 7, 1.4], [176, 4, 0]]) {
        const ang = (a + (toeU ? (a > 90 ? -40 : -55) : 0)) * D2R, e = { x: F.x + Math.cos(ang) * L, y: Math.min(0, F.y - Math.sin(ang) * L * 0.3 + (toeU ? L * 0.5 : 0)) };
        M.mass(P(F, d + dd * 0.3), P(e, d + dd), 0.55 * S, 0.4 * S, 'leg', 1.2);
      }
    };

    // ---- a wing: the feathers, each a blade lit along one edge, then the coverts and the arm over them
    const frostE = [];
    const feather = (Wg, root, ang, L, w, dz, mat, i, fr) => {
      const u = { s: Math.cos(ang), f: Math.sin(ang) }, v = { s: -u.f, f: u.s }, torn = hash2(i, 3, 17) < 0.3 ? 0.88 : 1;
      const at = (k, sw, dd = 0) => { const r = Wg.at(root.s + u.s * L * k + v.s * w * sw, root.f + u.f * L * k + v.f * w * sw); return P(r.q, r.d + dz - k * 0.6 + dd); };
      M.poly([at(0, -0.6), at(0.35, -1, 0.4), at(0.8, -0.85, 0.3), at(torn, -0.2), at(torn * 0.96, 0.35), at(0.72, 1, -0.4), at(0.3, 0.9, -0.3), at(0, 0.6)], mat,
        { b: [0.05, 0.12, 0.08, 0.02, 0, -0.04, -0.03, 0].map(x => x + (hash2(i, 5, 3) - 0.5) * 0.06), edge: 0.13 });
      if (fr) frostE.push([at(0.62, -0.7), at(torn * 0.97, -0.25)]);
    };
    const wing = (Wg, dz, seed) => {
      const { E, W, span, turn } = Wg;
      // primaries: fanned from the wrist, the longest out along the span; folded, all turned back along the body
      for (let i = 7; i >= 0; i--) {
        const a = lerp(-Math.PI / 2 + 0.12 - i * 0.02, -(i / 7) * 1.2 - 0.05, Wg.wo);
        feather(Wg, W, a, lerp(25, 17, i / 7) * lerp(0.95, 1, Wg.wo), 1.9, dz - 0.4 - i * 0.12, 'vane', seed + i, dz > 0 && Wg.wo > 0.3 && i % 2 === 0);
      }
      // secondaries: off the forearm, trailing back
      for (let i = 0; i < 6; i++) {
        const k = i / 5, r = { s: lerp(E.s, W.s, k), f: lerp(E.f, W.f, k) };
        feather(Wg, r, -Math.PI / 2 + lerp(0.1, lerp(0.25, 0.05, k), Wg.wo), lerp(14, 16, k) * lerp(0.9, 1, Wg.wo), 2.1, dz - 0.2, 'vane', seed + 10 + i);
      }
      // tertials, long and pale-edged, off the arm by the body
      for (let i = 0; i < 3; i++) feather(Wg, { s: E.s * (0.2 + i * 0.3), f: E.f * (0.2 + i * 0.3) - 1 }, -Math.PI / 2 + 0.06, 13 - i, 2.2, dz, 'plume', seed + 20 + i);
      // the coverts over the arm, and the arm itself along the leading edge
      const sh = Wg.at(0, 0), e = Wg.at(E.s, E.f), w = Wg.at(W.s, W.f), cb = Wg.at(W.s * 0.9, W.f - 6), ca = Wg.at(E.s * 0.4, E.f - 7);
      M.poly([sh, e, w, cb, ca].map(r => P(r.q, r.d + dz + 0.5)), 'plume', { b: 0.06, edge: 0.06 });
      M.mass(P(sh.q, sh.d + dz + 0.8), P(e.q, e.d + dz + 0.8), 2.2 * S, 1.6 * S, 'plume');
      M.mass(P(e.q, e.d + dz + 0.8), P(w.q, w.d + dz + 0.6), 1.6 * S, 1.1 * S, 'plume');
    };

    const wN = msWing(J, p, false), wF = msWing(J, p, true);
    // the far wing and the far leg behind the body
    wing(wF, -1, 40);
    leg(J.kF, J.jF, -3.5, p.kF || 0);

    // ---- the body: a deep keel under a heavy mantle of feathers (so it reads as a bird, not a stick, from afar),
    // the chest high, the back sloping to a short tail
    M.mass(P(B(-16, -45)), P(B(-3, -48.5)), 6.4 * S, 8.8 * S * br, 'plume');
    M.mass(P(B(-3, -48.5)), P(B(6.5, -53)), 9.4 * S * br, 7.6 * S * br, 'plume');
    M.mass(P(B(-8, -41.5), 3), P(B(6, -47.5), 3), 5.8 * S, 6.4 * S, 'breast');
    M.mass(P(B(3, -56), 1), P(B(-15, -48), 1), 5.2 * S, 3.6 * S, 'vane');          // the mantle over the shoulders
    M.mass(P(B(-15, -45)), P(B(-23, -41.5)), 4 * S, 2 * S, 'plume');          // the tail
    // the neck, link by link, thick and shaggy at the base and thin under the head, the throat paler
    for (let i = 0; i < 9; i++) {
      const r0 = msNeckR(i / 9), r1 = msNeckR((i + 1) / 9);
      M.mass(P(N[i]), P(N[i + 1]), r0 * S, r1 * S, 'plume');
      if (i < 7) M.mass(P({ x: N[i].x + r0 * 0.45, y: N[i].y }, 0.8), P({ x: N[i + 1].x + r1 * 0.45, y: N[i + 1].y }, 0.8), r0 * 0.72 * S, r1 * 0.72 * S, 'breast');
    }
    // the head: a small flat skull, then the spear of the beak, the lower half opening
    const op = (p.mouth || 0) * 9;
    M.mass(PH(H(-1.8, -0.5)), PH(H(2.2, -0.1)), 2.5 * S, 2.0 * S, 'plume');
    const b0 = PH(H(2.6, -0.4)), bt = PH(H(19, 0.4));
    tips.push(M.horn(b0, dir(b0, bt), dir(b0, bt), 16.5 * S, 1.3 * S, 'beak', 4, 1.6));
    const ja = op * D2R, jaw = k => H(2.6 + Math.cos(ja) * 14 * k, 0.9 + Math.sin(ja) * 14 * k);
    M.mass(PH(jaw(0)), PH(jaw(1)), 0.9 * S, 0.45 * S, 'beak', 1.4);

    leg(J.kN, J.jN, 3.5, p.kN || 0);
    wing(wN, 4.5, 10);
    M.flush();

    // ---- after the flush: the eye, the frost-pale streaks, the plumes, the ice on the beak's tip
    M.eye(PH(H(0.6, -1.0), 2.4), { x: -0.2, y: 1, u: 0.1 }, 1, 2.2, o.angry || p.crest > 0.5 ? 0.75 : 0.45);
    M.line(PH(H(0.4, -0.2), 2.4), PH(H(-2.4, 0.2), 2.4), K.R.plume[0], 2);          // a dark stripe back from the eye
    // the coat: short strokes laid back along the body, frost on the top of the back
    for (let i = 0; i < 110; i++) {
      const x = -17 + hash2(i, 1, 31) * 25, y = -57 + hash2(i, 2, 31) * 15, hi = clamp((-y - 45) / 10, 0, 1);
      M.hair(P(B(x, y), 8 + hash2(i, 3, 31) * 4), { x: 0.92, y: 0.2, u: -0.25 }, (2 + hash2(i, 4, 31) * 2.5) * S, i % 5 === 0 ? MS.frost : MS.coat, 0.3 + hi * 0.5 + (hash2(i, 5, 31) - 0.5) * 0.2, 1, 0.02, 2.5);
    }
    // the neck: feathers laid down it, and a frost-pale streak down its front, broken into dashes
    for (let i = 0; i < 40; i++) {
      const k = 0.04 + hash2(i, 1, 33) * 0.9, j = Math.floor(k * 9), f = k * 9 - j, r = msNeckR(k) * S;
      const front = i % 3 === 0, q = { x: lerp(N[j].x, N[j + 1].x, f) + (front ? 0.9 : (hash2(i, 4, 33) - 0.5) * 2), y: lerp(N[j].y, N[j + 1].y, f) };
      const ax = N[j + 1].x - N[j].x, ay = N[j + 1].y - N[j].y, L = Math.hypot(ax, ay) || 1;
      M.hair(P(q, r + 0.6), { x: -ax / L * 0.6, y: 0.2, u: ay / L * 0.6 - 0.5 }, (1.5 + hash2(i, 2, 33) * 1.8) * S, front ? MS.frost : MS.coat, front ? 0.45 + hash2(i, 3, 33) * 0.5 : 0.35 + hash2(i, 3, 33) * 0.4, 1, 0, 2);
    }
    // the chest plumes: long and loose, hanging from the base of the neck over the breast and below it, pale at the ends
    for (let i = 0; i < 11; i++) {
      const k = i / 10, q = { x: lerp(N[0].x, N[3].x, k) + 3.2 + k * 1.4 + (hash2(i, 6, 35) - 0.5) * 1.5, y: lerp(N[0].y, N[3].y, k) + 1 };
      M.hair(P(q, 3 + hash2(i, 1, 35) * 4), { x: -0.12 + hash2(i, 2, 35) * 0.3, y: 0.1, u: -1 }, (9 + hash2(i, 3, 35) * 12 + k * 5) * S, MS.crest, 0.3 + hash2(i, 4, 35) * 0.45, 1, 0, 2.5);
    }
    // the ruff: loose plumes standing off the lower neck and the shoulders, a ragged outline
    for (let i = 0; i < 18; i++) {
      const k = hash2(i, 1, 39) * 0.42, j = Math.floor(k * 9), f = k * 9 - j, q = { x: lerp(N[j].x, N[j + 1].x, f), y: lerp(N[j].y, N[j + 1].y, f) }, sd = i % 2 ? 1 : -1;
      M.hair(P(q, msNeckR(k) * S * 0.8 * sd), { x: 0.75, y: 0.15 * sd, u: -0.55 + hash2(i, 2, 39) * 0.3 }, (4 + hash2(i, 3, 39) * 4) * S, i % 4 === 0 ? MS.frost : MS.coat, 0.3 + hash2(i, 4, 39) * 0.4, 1, 0.03, 2.5);
    }
    // the back plumes: long pale-tipped aigrettes falling over the tail, past it
    for (let i = 0; i < 14; i++) {
      const q = B(-1 - i * 0.9, -53.5 + i * 0.25);
      M.hair(P(q, 7.5 + hash2(i, 1, 37) * 2), { x: 0.96, y: 0.1, u: 0.12 - hash2(i, 2, 37) * 0.3 }, (13 + hash2(i, 3, 37) * 10) * S, MS.crest, 0.4 + hash2(i, 4, 37) * 0.45, 1, 0.03, 2.5);
    }
    // the crest: three long plumes swept back from the head, raised when it means it
    const cr = p.crest || 0;
    for (let i = 0; i < 5; i++) {
      const a = (168 - i * 7 - cr * 32 + (hash2(i, 5, 39) - 0.5) * 8) * D2R + J.ha;
      tips.push(M.hair(PH(H(-1.6, -1.6 + i * 0.5), 2.6 - i * 0.6), { x: -Math.cos(a), y: 0, u: Math.sin(a) }, [16, 21, 13, 18, 9][i] * S, MS.crest, 0.45 + i * 0.07, i % 2 ? 1 : 2, 0.03 - cr * 0.028, 3));
    }
    // the frost on the near wing's long feathers, along the trailing edge of every other one (so the spread wing
    // reads as separate feathers, not one dark sail)
    for (const [a, b] of frostE) M.line(a, b, MS.frost[2], 1.2, true);
    // the ice: the beak's tip and the plumes' tips
    M.dot(tips[0], MS.iceHi, 2.4);
    for (let i = 1; i < tips.length; i++) M.dot(tips[i], MS.ice, 2.4);

    const tint = o.tint;
    sprKeep(st, true, tint, '#d8f0ff');
  },
};

// ---------------------------------------------------------------- its effects
// Its one cold colour is ice. Everything it throws is the Frozen Mere's: spray off the water, freezing mist rolled
// along the floor by its wings, and ice shards where its beak goes in. None of it is specks: spray is short
// streaks along their flight, mist is one body of overlapping puffs drawn in bands, shards are little blades.
const MS_FXC = {
  spark: ['#f2fdff', '#bff0ff', '#6fb8d8'],
  ring: ['#f2fdff', '#a8dcf0', '#3a6a88'],
  // mist, lit from above: its tops pale, its folds and underside slate
  fog: ['#c4d4e2', '#9cb0c4', '#7a8ea6', '#5a6c84', '#3c4a60'],
  shard: ['#0e1c2a', '#4a7494', '#a8dcf0', '#f2fdff'],
};
const MS_FOG_RGB = MS_FXC.fog.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

// Where a point of its build is on the stage (as the view draws it: mirrored when it faces right, turned by yaw)
function msStage(v, p, q) {
  const J = msJoints(p), s = J.T(q(J)), y = (p.yaw || 0) * D2R, fl = v.flip ? -1 : 1;
  return { x: v.x + s.x * Math.cos(y) * fl, y: v.y + (v.lift || 0) + s.y - s.x * Math.sin(y) * MS.tilt };
}
const msBeakTip = J => J.H(19, 0.4);

// One body of mist: puffs [x, y, r, I] summed on 2x2 cells, lit from above, drawn in bands, see-through in two
// fixed steps (its thin edge dithered away), so the fighters show through it.
function msFog(q, P, x0, y0, W, H, seed, t) {
  if (!P.length) return;
  const w = W >> 1, h = H >> 1, D = new Float32Array(w * h), L = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = x0 + 2 * i + 1, py = y0 + 2 * j + 1;
    let d = 0, lt = 0, best = -1e9;
    for (const [bx, by, r, I] of P) {
      const dx = (px - bx) / r, dy = (py - by) / (r * 0.7), q2 = dx * dx + dy * dy;
      if (q2 >= 1) continue;
      d += (1 - q2) * (1 - q2) * I;
      const front = by + r * 0.4;
      if (front > best) { best = front; lt = clamp(-dy * 0.8 - dx * 0.2 + Math.sqrt(1 - q2) * 0.2, -1, 1); }
    }
    d += (hash2(i, j, seed + Math.floor(t * 8)) - 0.5) * 0.08;
    D[j * w + i] = d; L[j * w + i] = lt;
  }
  const S = msScratch(W, H), img = S.cx.createImageData(W, H), px = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y >> 1) * w + (x >> 1), d = k < D.length ? D[k] : 0;
    if (d < 0.14 || (d < 0.4 && bayer(x + x0, y + y0) < (0.4 - d) / 0.26)) continue;
    const v2 = 0.45 + L[k] * 0.45 + (bayer(x + x0, y + y0) - 0.5) * 0.12, band = v2 > 0.78 ? 0 : v2 > 0.6 ? 1 : v2 > 0.42 ? 2 : v2 > 0.25 ? 3 : 4;
    const c = MS_FOG_RGB[band], o = (y * W + x) * 4;
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = d > 0.75 ? 175 : 110;
  }
  S.cx.putImageData(img, 0, 0);
  q.drawImage(S.cv, 0, 0, W, H, Math.round(x0), Math.round(y0), W, H);
}
function msScratch(W, H) {
  const S = msScratch.s || (msScratch.s = { cv: document.createElement('canvas'), w: 0, h: 0 });
  if (S.w < W || S.h < H) { S.w = Math.max(S.w, W); S.h = Math.max(S.h, H); S.cv.width = S.w; S.cv.height = S.h; S.cx = S.cv.getContext('2d', { willReadFrequently: true }); }
  S.cx.clearRect(0, 0, S.w, S.h);
  return S;
}

// The mist it hides in: a low bank round its legs, churning slowly, rising off the water as it sinks into it.
// It stays while it holds the stance (and while Hide in Mist plays, until `until`), then thins and tears away
// over half a second: the Spear Lunge bursts out of it.
function msMistOn(v, t, grow, until) {
  if (v.msMs && Fx.list.includes(v.msMs)) { if (until) v.msMs.until = Math.max(v.msMs.until || 0, until); return; }
  v.msMs = Fx.kind('msMistBank', { v, t0: t, life: 1e9, grow: grow || 0.05, until: until || 0, seed: 7 + (v.u.id || 0) * 13 });
}
FX_KINDS.msMistBank = (q, e, u, dt, t) => {
  const v = e.v;
  if (!v || !v.u) { e.life = dt; return; }
  if (v.u.stance !== 'msMist' && t > e.until && e.out == null) e.out = dt;
  const out = e.out == null ? 0 : clamp((dt - e.out) / 0.55, 0, 1);
  if (out >= 1 || v.u.down) { e.life = dt; return; }
  const g = smooth(clamp(dt / e.grow, 0, 1)), P = [];
  for (let i = 0; i < 26; i++) {
    const hh = j => hash2(i, j, e.seed), ang = hh(1) * TAU, ch = t * (0.5 + hh(2) * 0.6);
    const tx = (hh(3) - 0.5) * 100, ty = -3 - hh(4) * 40 * (1 - Math.abs(tx) / 75) * g;
    const x = v.x + (v.flip ? 10 : -10) + tx + Math.sin(ch + ang) * 4 + out * (hh(5) - 0.5) * 30, y = v.y + ty + Math.cos(ch * 0.8 + ang) * 2 - out * (6 + hh(6) * 14);
    P.push([x, y, (7 + hh(7) * 9) * (0.4 + 0.6 * g) * (1 + out * 0.4), (0.8 - 0.25 * Math.abs(tx) / 46) * (1 - out * (0.6 + 0.4 * hh(8)))]);
  }
  msFog(q, P, v.x - 80, v.y - 64, 160, 74, e.seed, t);
};

// A sheet of freezing mist rolled along the floor by a wingbeat: it leaves its wings at tA, its front reaches him
// at tB (the blow), rolls on past him a little, and tears apart where it stops. Tall and boiling at its front,
// thin and low behind. x0 -> x1, y the floor.
FX_KINDS.msSheet = (q, e, u, dt, t) => {
  const span = e.x1 - e.x0, sd = Math.sign(span) || 1, dy = e.y1 != null ? e.y1 - e.y : 0, k = (t - e.tA) / (e.tB - e.tA), fade = clamp((dt - (e.life - 0.5)) / 0.5, 0, 1), P = [];          // (dy: down or up to the floor under them)
  for (let i = 0; i < 44; i++) {
    const hh = j => hash2(i, j, e.seed), o = (i / 44) * 0.75 + hh(1) * 0.04, s = Math.min(k, 1.1) - o;
    if (s < 0) continue;
    const near = 1 - o / 0.75, ch = t * (3 + hh(2) * 2) + hh(3) * TAU;
    const x = e.x0 + span * s + Math.sin(ch) * 2 * near + sd * fade * hh(4) * 14;
    const y = e.y + dy * clamp(s, 0, 1) - 4 - (2 + hh(5) * hh(9) * 26 * near) * (0.6 + 0.4 * Math.min(1, s * 3)) + Math.cos(ch) * 1.5 - fade * (3 + hh(6) * 8);
    P.push([x, y, (6 + hh(7) * 10 + near * 6) * (1 + fade * 0.3), (0.5 + 0.45 * near) * (1 - fade * (0.55 + 0.45 * hh(8)))]);
  }
  const xa = Math.min(e.x0, e.x1) - 40, W = Math.ceil(Math.abs(span) + 80);
  msFog(q, P, xa, Math.round(e.y - 44 + Math.min(0, dy)), W + (W & 1), 52 + 2 * Math.ceil(Math.abs(dy) / 2), e.seed, t);
};
// Spray off the water: a crown of drops, each a short streak along its flight (bright at its head), falling back
// and gone in steps. e: x, y, n, s (size), seed.
FX_KINDS.msSplash = (q, e, u, dt) => {
  const s = e.s || 1;
  for (let i = 0; i < e.n; i++) {
    const hh = j => hash2(i, j, e.seed), a = dt - hh(1) * 0.05;
    if (a < 0 || (u > 0.55 && hh(2) < (u - 0.55) * 2.4)) continue;
    const ang = (-90 + (hh(3) - 0.5) * 120) * D2R, sp = (50 + hh(4) * 70) * s;
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp, x = e.x + vx * a, y = e.y + vy * a + 300 * a * a;
    if (y > e.y + 1) continue;
    const gx = vx, gy = vy + 600 * a, L = Math.hypot(gx, gy) || 1, len = 2 + hh(5) * 2;
    skLine(q, Math.round(x), Math.round(y), Math.round(x - gx / L * len), Math.round(y - gy / L * len), MS_FXC.ring[1]);
    fxPx(q, Math.round(x), Math.round(y), MS_FXC.ring[0]);
  }
};

// Ice where the beak goes in: little blades of ice thrown out of him along its line, tumbling as they fall, each
// lit along one edge. e: x, y, dir (the way the beak was going), n, floorY, seed.
FX_KINDS.msShards = (q, e, u, dt) => {
  const C = MS_FXC.shard;
  for (let i = 0; i < e.n; i++) {
    const hh = j => hash2(i, j, e.seed), a = dt - hh(1) * 0.04;
    if (a < 0 || (u > 0.6 && hh(2) < (u - 0.6) * 2.5)) continue;
    const ang = (hh(3) - 0.5) * 1.6 - 0.35, sp = 70 + hh(4) * 110;
    const vx = e.dir * Math.cos(ang) * sp, vy = Math.sin(ang) * sp;
    const kk = (1 - Math.exp(-a * 3)) / 3, x = e.x + vx * kk, y = Math.min(e.floorY - hh(5) * 4, e.y + vy * kk + 140 * a * a);
    const spin = a * (8 + hh(6) * 10) + hh(7) * 6, L = 2 + hh(8) * 2.5, cx = Math.cos(spin) * L, cy = Math.sin(spin) * L * 0.6;
    skLine(q, Math.round(x - cx), Math.round(y - cy), Math.round(x + cx), Math.round(y + cy), C[1]);
    fxPx(q, Math.round(x + cx), Math.round(y + cy), C[a < 0.15 ? 3 : 2]);
    fxPx(q, Math.round(x - cx), Math.round(y - cy + 1), C[0]);
  }
};

// ---------------------------------------------------------------- set off as its moves play (view.js asks every enemy's art)
ART.stalker.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target);
  if (!av || !tv) return;
  const T0 = a.t0, st = V.strikeAt(a), L = i => a.blows[i] && a.blows[i].L, live = i => !(a.done && i >= a.bi);
  const splash = (key, at, x, n, s) => { if (due(key, at)) { Fx.kind('msSplash', { x, y: av.y + 1, t0: at, life: 0.6, n, s, seed: 5 + key.length * 7 }); Sfx.play('msStep', at - t); } };
  const flap = (key, at) => { if (due(key, at)) Sfx.play('msFlap', at - t); };

  // ---- Talon Kicks: spray off its feet as it springs and lands; a beat of the wings into every kick; the stamp
  // drives grit out both sides and shakes the floor
  if (a.id === 'msKicks') {
    splash('kUp', T0 + 0.2, a.actor.x + dir * 4, 9, 0.9);
    flap('kUpF', T0 + 0.26);
    splash('kIn', T0 + 0.86, st.x + dir * 2, 8, 0.8);
    if (live(0)) flap('k1F', L(0) - 0.08);
    if (live(1)) flap('k2F', L(1) - 0.07);
    if (live(2)) {
      flap('k3U', L(2) - 0.6);
      if (due('k3', L(2))) {
        for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 8, y: tv.y, dir: dd, n: 6, t0: L(2) });
        Fx.ring({ x: tv.x, y: tv.y + 1, r0: 4, r1: 30, ry: 0.3, t0: L(2), life: 0.4, tones: MS_FXC.ring });
        V.shake = { t0: L(2), amp: 2 };
      }
      splash('kOut', L(2) + 0.6, st.x + dir * 2, 9, 0.9);
      splash('kHome', L(2) + 1.08, a.actor.x, 8, 0.8);
    }
  }
  // ---- Frost Gust: each downstroke rolls a sheet of freezing mist along the floor to him
  if (a.id === 'msGust') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tA = b.L - 0.2;
    if (due('g' + i, tA - 0.04)) {
      const x0 = a.actor.x + dir * 22, x1 = tv.x - dir * 18;
      Fx.kind('msSheet', { x0, x1, y: av.y, y1: tv.u.y, tA, tB: b.L, t0: tA - 0.04, life: 1.1, seed: 31 + i * 17 + (a.actor.id || 0) });
      Sfx.play('gust', tA - t); Sfx.play('msFlap', tA - 0.04 - t);
      V.lights.push({ follow: tv, x: tv.x, y: tv.y - 14, r: 40, col: [150, 220, 255], a: 0.22, t0: b.L - 0.04, life: 0.4 });
    }
    if (i === 0 && due('croak', b.L - 0.84)) Sfx.play('msCroak', b.L - 0.84 - t);
  });
  // ---- (more moves, Mire Stalker) Wing Buffet: spray as it springs, a whump of air into each beat with a puff of
  // frozen spray off him, and spray where it lands back home
  if (a.id === 'msBuffet') {
    splash('wUp', T0 + 0.14, a.actor.x + dir * 4, 9, 0.9);
    flap('wUpF', T0 + 0.16);
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      if (due('wb' + i, b.L - 0.04)) {
        Sfx.play('msBuffet', b.L - 0.04 - t, i);
        Fx.kind('msSplash', { x: tv.x + dir * 4, y: tv.y - 18, t0: b.L, life: 0.5, n: 7 + 3 * i, s: 0.7, seed: 61 + i });
        V.lights.push({ x: tv.x, y: tv.y - 20, r: 34, col: [150, 220, 255], a: 0.18, t0: b.L, life: 0.16 });
        if (i === 1) { V.shake = { t0: b.L, amp: 2 }; for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 8, y: tv.y, dir: dd, n: 4, t0: b.L }); }
      }
    });
    if (live(1)) { splash('wOut', L(1) + 0.56, st.x + dir * 2, 8, 0.8); splash('wHome', L(1) + 1.04, a.actor.x, 8, 0.8); }
  }
  // ---- Hide in Mist: a hop on one wingbeat, spray where it comes down, and the mist rises round it as it sinks
  if (a.id === 'msHide') {
    splash('hUp', T0 + 0.22, a.actor.x, 8, 0.8);
    flap('hF', T0 + 0.3);
    splash('hDn', T0 + 0.82, a.actor.x, 11, 1);
    if (due('mist', T0 + 0.84)) { msMistOn(av, T0 + 0.84, 0.7, T0 + a.move.end + 0.5); Sfx.play('msMist', T0 + 0.84 - t); }
  }
  // ---- Spear Lunge: it bursts out of its mist; a glint runs down the beak as the coil is tightest; spray off the
  // floor as its legs throw it; the beak goes into him and ice bursts out of him along its line
  if (a.id === 'msLunge' && live(0)) {
    const b = a.blows[0];
    if (due('coil', b.L - 1.9)) Sfx.play('msCoil', b.L - 1.9 - t);          // (more moves, Mire Stalker) the first stage of the longer coil; the wind plays the second
    if (due('glint', b.L - 0.32)) {
      const q2 = msStage(av, ART.stalker.poses.lgCoil3, msBeakTip);
      Fx.star({ x: Math.round(q2.x), y: Math.round(q2.y), t0: b.L - 0.32, life: 0.16, size: 4 });
      Sfx.play('ting', b.L - 0.32 - t);
    }
    splash('leap', b.L - 0.08, lerp(a.actor.x, st.x, 0.5), 11, 1.1);
    if (due('hit', b.L)) {
      Fx.kind('msShards', { x: tv.x + dir * 2, y: tv.y - 20, dir, n: 12, floorY: tv.y + 2, t0: b.L, life: 0.8, seed: 19 + (a.actor.id || 0) });
      Fx.ring({ x: tv.x, y: tv.y - 20, r0: 3, r1: 20, ry: 0.9, t0: b.L, life: 0.24, tones: MS_FXC.ring });
      V.lights.push({ x: tv.x, y: tv.y - 20, r: 50, col: [160, 230, 255], a: 0.4, t0: b.L, life: 0.25 });
      V.shake = { t0: b.L, amp: 3 };
      Sfx.play('msStab', b.L - t);
    }
    splash('land', b.L + 1.42, a.actor.x, 9, 0.9);
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a heron's harsh croak, two rough barks
  msCroak(S, t) {
    for (let i = 0; i < 2; i++) {
      S.burst(t + i * 0.11, { dur: 0.02, f: 1100, q: 2, gain: 0.06 });
      S.tone(t + i * 0.11, 0.09, { type: 'sawtooth', f0: 260 - i * 40, f1: 170 - i * 30, gain: 0.065, attack: 0.004, air: 0.4 });
      S.scrape(t + i * 0.11, { dur: 0.08, f0: 1100, f1: 700, q: 3, gain: 0.07, flutter: 60, peak: 0.1 });
    }
  },
  // a big wing thrown down: a whump of air
  msFlap(S, t) {
    S.swish(t, { dur: 0.18, f0: 200, fp: 750, f1: 170, q: 0.7, gain: 0.2, peak: 0.3, pan: 0.25, air: 0.2 });
    S.thump(t + 0.03, { f0: 95, f1: 55, dur: 0.1, gain: 0.12 });
  },
  // the neck drawn into its coil: a dry rattle of the bill, quickening, under a rising hiss
  msCoil(S, t) {
    for (let i = 0; i < 7; i++) S.burst(t + 0.7 * (1 - Math.pow(1 - i / 7, 1.6)), { dur: 0.022, f: 2200, q: 4, gain: 0.08 + i * 0.01 });
    S.noise(t, 0.85, { filter: 'highpass', f0: 2500, f1: 5000, gain: 0.035, attack: 0.6 });
  },
  // a foot set down in shallow water
  msStep(S, t) {
    S.burst(t, { dur: 0.12, f: 1600, f1: 600, q: 1.2, gain: 0.08 });
    S.thump(t, { f0: 110, f1: 65, dur: 0.05, gain: 0.05 });
    S.drop(t + 0.03, 650, 0.025);
  },
  // the beak going in: a crack and the ring of ice
  msStab(S, t) {
    S.burst(t, { dur: 0.025, f: 3000, type: 'highpass', gain: 0.26 });
    S.tone(t, 0.06, { type: 'square', f0: 700, f1: 200, gain: 0.05, attack: 0.002 });
    S.ring(t, { f: 2800, dur: 0.5, gain: 0.045, parts: [1, 2.76, 5.4] });
    S.thump(t, { f0: 140, f1: 60, dur: 0.15, gain: 0.26 });
    S.debris(t + 0.02, 3, 0.1, 4000, 7000, 0.03);
  },
  // (more moves, Mire Stalker) both wings beaten down on him: a hard slap of feathers in a gust, the second deeper (k)
  msBuffet(S, t, k = 0) {
    S.burst(t, { dur: 0.1, f: 1100 - 200 * k, f1: 200, type: 'lowpass', gain: 0.24 });
    S.burst(t, { dur: 0.04, f: 2400, q: 2, gain: 0.1 });
    S.thump(t, { f0: 120 - 20 * k, f1: 55, dur: 0.12, gain: 0.22 });
    S.swish(t, { dur: 0.16, f0: 900, fp: 1400, f1: 300, q: 0.8, gain: 0.12, peak: 0.1, pan: 0.3 });
  },
  // the mist rising round it
  msMist(S, t) {
    S.swish(t, { dur: 0.9, f0: 1400, fp: 2600, f1: 1400, q: 0.7, gain: 0.05, peak: 0.6, pan: 0.4, air: 0.7 });
    S.tone(t, 0.8, { type: 'sine', f0: 520, f1: 380, gain: 0.02, attack: 0.3, air: 0.6 });
  },
});

// its numbers: ice, leaning back along its beak
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.stalker = {
  slant: -0.2, line: '#03070c', drop: '#12304a',
  fill: ['#ffffff', '#e6fbff', '#bff0ff', '#6fbcdc', '#2a5a7a'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, the plumes and wing sweep drag
smoothArt(ART.stalker, { lag: { crest: 0.07, ws: 0.04 }, hold: { crouch: 1, head: 3, lean: 1 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on out of the reeds: a stand of reeds at the right of the field, and it steps out through them, slow and
// high, one long leg at a time, the reeds swinging back behind it; it stops, draws one foot up under it, turns its
// head to look at them down its beak and raises its crest, then sets the foot down. It falls into the water: its long
// neck folds, the legs give, and it sinks down into the mere, the plumes last; rings spread on the water and settle.
Object.assign(MS_POSES, {
  lfStep: msPose({ run: 1, crouch: 2, lean: 4, neck: -0.2, head: 2, crest: 0.3, yaw: 18 }),
  lfStop: msPose({ crouch: 3, lean: 2, neck: -0.5, head: 0, crest: 0.5, yaw: 20 }),
  lfLook: msPose({ crouch: 1, lean: -2, neck: -0.8, head: -6, crest: 1, lift: 1, wo: 0.15, wu: -40, yaw: 16, hyaw: 0 }),
  lfFold: msPose({ crouch: 8, lean: 8, neck: 0.4, neckA: 50, head: 10, wo: 0.35, wu: -20, ws: -10, crest: 0.4, mouth: 0.3, yaw: 16, gz: 1 }),
  lfSunk: msPose({ crouch: 36, lean: 16, neck: 0.85, neckA: 60, head: -6, wo: 0.55, wu: -20, ws: -20, crest: 0, mouth: 0.1, yaw: 14, gz: 1 }),
});
// The reeds it steps out through: a stand of stalks rooted in the water, each a curve to its tip, swung aside as
// it passes and swinging back after it, rocking to rest; they thin out of sight at the end. e: x, y, n, seed, push
// (when it passes through, seconds after t0)
FX_KINDS.msReeds = (q, e, u, dt) => {
  const fade = 1 - smooth(clamp((u - 0.75) / 0.25, 0, 1)), cols = ['#0e1a16', '#1e3428', '#3a5a3c', '#6a8a5a'];
  for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, e.seed), x0 = e.x + (h(1) - 0.5) * 34, H = 34 + h(2) * 30, a0 = (h(3) - 0.5) * 0.25;
    if (h(7) > fade * 1.4) continue;
    const at = dt - e.push - (x0 - e.x) * 0.004, sw = at < 0 ? 0 : Math.sin(at * 7) * Math.exp(-at * 2.2) * (0.9 + 0.3 * h(4)) * (at < 0.12 ? at / 0.12 : 1);
    const lean = a0 - sw * 0.9, col = cols[1 + Math.floor(h(5) * 2)];
    let px = x0, py = e.y;
    for (let k = 1; k <= 12; k++) {
      const s = k / 12, x = x0 + Math.sin(lean * s * s * 1.4) * H * s, y = e.y - Math.cos(lean * s * 0.6) * H * s;
      skLine(q, Math.round(px), Math.round(py), Math.round(x), Math.round(y), k > 9 ? cols[3] : k < 3 ? cols[0] : col);
      px = x; py = y;
    }
    if (h(6) < 0.4) { fxPx(q, Math.round(px), Math.round(py), cols[3]); fxPx(q, Math.round(px), Math.round(py) + 1, cols[2]); fxPx(q, Math.round(px), Math.round(py) + 2, cols[2]); }
  }
};
ARRIVE.stalker = {
  len: 1.85,
  keys: [[0, 'lfStep', 0], [0.96, 'lfStep', 0], [1.1, 'lfStop', 0.14], [1.32, 'lfLook', 0.22], [1.56, 'lfLook', 0], [1.85, 'idle', 0.29]],
  at(v, s, p) {
    p.run *= 1 - LIFE.k(s, 0.94, 0.14);
    const E = LIFE.edge(v, 40), k = LIFE.k(s, 0, 1.06);
    return { dx: Math.round(E * (1 - k) * (1 - 0.5 * k)) };
  },
  cues: [[0, (V, v, t) => Fx.kind('msReeds', { x: v.u.x + LIFE.edge(v, -70), y: v.u.y + 2, n: 11, seed: 9, push: 0.4, t0: t, life: 2.6 })],
    [0.36, (V, v, t) => Fx.kind('msSplash', { x: v.x, y: v.u.y + 1, t0: t, life: 0.6, n: 7, s: 0.6, seed: 21 })],
    [1.32, () => Sfx.play('msCroak')]],
};
FALL.stalker = {
  len: 1.8, lie: 0.3,
  keys: [[0, 'lfFold', 0], [0.3, 'lfFold', 0.3], [1.0, 'lfSunk', 0.7, 'in']],
  at(v, s, p) {
    // down into the water: the body sinks below its surface and the water closes over it
    const k = LIFE.ei(s, 0.5, 0.9);
    return { dy: Math.round(14 * k), alpha: 1 - LIFE.k(s, 0.9, 0.6) };
  },
  cues: [[0.05, () => Sfx.play('msCroak')], [0.62, (V, v, t) => { Sfx.play('msStep'); Fx.kind('msSplash', { x: v.u.x, y: v.u.y + 1, t0: t, life: 0.7, n: 10, s: 0.8, seed: 31 }); }],
    [0.8, (V, v, t) => { for (let i = 0; i < 3; i++) Fx.ring({ x: v.u.x - 4, y: v.u.y + 1, r0: 4, r1: 30 + i * 10, ry: 0.22, t0: t + i * 0.35, life: 1.1, tones: MS_FXC.ring }); }],
    [1.3, () => Sfx.play('msStep')]],
};
