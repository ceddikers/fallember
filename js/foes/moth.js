'use strict';
// Lantern Moth (area 1 act 3): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A moth bigger than a man, hanging high over the field on great dusty wings. Near black all over: the wings a
// dusky violet-brown, crossed by a pale wavy band, their edges a ragged fringe of scales; a thick velvet ruff round
// the thorax; feathered antennae swept back like combs; six thin legs hanging. Its one colour is its lantern: the
// end of its abdomen is a swollen sac that glows amber like a firefly's, so the whole dark thing is lit from below.
// Its eyes catch that light. When it dies, the lantern goes out.
//
// Its own skeleton (a moth's build, not the wyvern's):
//  - a short thorax carrying the four wings, the head in front, the abdomen hanging back and down from it in five
//    links; curl swings the abdomen (and the lantern) up behind it or down and forward under it, the way it strikes;
//  - each side has a forewing and a hindwing in one plane, turned about the body's long axis (a beat) and swept back
//    (fold). The wings are real wings in depth, so a downstroke throws them down past the body toward you;
//  - it flies like the Duskwing (js/wyvern.js): hov is its height, the beat runs on its own clock and on the distance
//    flown (fly, from the view), and a downstroke heaves the body up.
// Its beat is uneven, a moth's: the downstroke is quick and deep, the upstroke slow, a hang at the top; and every few
// beats one is a shallow glide, so it never flutters like a clock.
// Points are build units (x forward, y down) about the middle of the thorax; drawn mirrored (facing left), LM.k times.

const LM = {
  tilt: 0.5, k: 1.4,
  pal: {
    fur: [['#050407', '#0c0a0f', '#16121a', '#221c27', '#322938', '#463b4e', '#62566a'], 'body', 1],
    ruff: [['#0a080b', '#16121a', '#241e28', '#36303a', '#4c4450', '#6a6070', '#8c8294'], 'body', 1],
    wing: [['#050408', '#0d0a10', '#17121b', '#241c29', '#332938', '#463a4c', '#5e5064', '#7a6a80'], 'veil', 3],
    hind: [['#040305', '#0a080c', '#130f16', '#1e1822', '#2a2230', '#3a3042', '#4c4054'], 'veil', 3],
    leg: [['#030204', '#09070b', '#141017', '#211b25', '#342c3a'], 'iron', 3],
    lamp: [['#6a2806', '#b85a0e', '#ec961e', '#ffc84a', '#ffeaa0', '#fffbe0'], 'fire', 9],
    eye: [['#1a1008', '#6a4618', '#d8a048', '#ffe2a0'], 'fire', 9],
  },
  light: { eye: '#ffe0a0', glow: '#ffb040' },
  band: ['#6a5c6c', '#9a8c98', '#c4b6bc'].map(PK),
  vein: PK('#020103'),
  fringe: ['#0a080c', '#2a2230', '#4a3f52', '#6e6276'].map(PK),
  amber: ['#7a3208', '#d8781a', '#ffc04a', '#fff0b8'].map(PK),
};

// ---------------------------------------------------------------- how it is built and moves
// Pose channels:
//   adv    0 at home, 1 at its strike place      hov   build units its middle hangs off the floor     bx  carried forward (+)
//   lean   degrees, nose down (+)                wing  degrees the wings are held at (90 up, 0 out level, -70 down)
//   flap   0..1 how much its own beat moves them (0: the wings are posed by wing alone)
//   fold   0..1 the wings swept back along the body (a dive)        sweep  degrees swept forward (+) or back (-)
//   curl   -1 the abdomen raised up behind it .. 0 hanging .. 1 swung down and forward under it
//   legs   0 hanging, 1 thrown forward to grip     glow  0..1 the lantern swelling brighter    ant  0..1 the antennae laid back
//   beat fly   its own clock and the distance flown (from the view)    yaw hyaw breath tilt
const LM_BEAT = { rate: 1.05, stride: 56 };
const LM_BASE = { adv: 0, hov: 56, bx: 0, lean: 0, wing: 10, flap: 1, fold: 0, sweep: 0, curl: 0, legs: 0, glow: 0, ant: 0, beat: 0, fly: 0, yaw: 0, hyaw: 0, breath: 0, tilt: 0, pro: 0, sw: 0, sb: 0, lg: 0 };
const lmPose = o => Object.assign({}, LM_BASE, o);

// The beat: c in beats. u is where the wings are, 1 at the top and 1 - depth at the bottom; bend is how the tips trail
// (up while the wing comes down, down while it rises); lift, the heave a downstroke gives the body.
function lmBeat(c) {
  const n = Math.floor(c), f = c - n, depth = hash2(n, 3, 71) < 0.28 ? 0.4 : 1;
  let d, v;
  if (f < 0.24) { const k = f / 0.24; d = smooth(k); v = 1; }
  else if (f < 0.32) { d = 1; v = 0; }
  else if (f < 0.86) { const k = (f - 0.32) / 0.54; d = 1 - smooth(k); v = -0.45; }
  else { d = 0; v = 0; }
  const lift = f < 0.5 ? Math.sin(Math.PI * clamp((f - 0.1) / 0.4, 0, 1)) : 0;
  return { u: 1 - depth * d, bend: v * depth, lift: lift * depth };
}

// the outlines of the forewing and hindwing in their own plane: s out along the span, f forward
const LM_FORE = [[0, 3], [10, 7], [22, 11], [32, 13], [39, 12], [41.5, 7], [38.5, 0], [31, -7], [21, -11], [11, -11], [4, -8], [0, -3]];
const LM_HIND = [[0, -1], [7, -4], [16, -6.5], [24, -10], [28.5, -16], [26, -23], [18, -27.5], [9, -25], [3, -17], [0, -8]];
const LM_ABD = { rest: [150, 134, 120, 110, 102], under: [112, 86, 62, 44, 30], up: [180, 190, 200, 210, 220] };

function lmJoints(p) {
  const k = LM.k, tl = (p.tilt || 0) * D2R, ct = Math.cos(tl), sn = Math.sin(tl);
  const T = q => ({ x: -(q.x * ct - q.y * sn) * k, y: (q.x * sn + q.y * ct) * k });
  const amt = clamp(p.flap, 0, 1) * (1 - clamp(p.fold, 0, 1)), bt = lmBeat((p.beat || 0) * LM_BEAT.rate + (p.fly || 0));
  const cy = -(p.hov + bt.lift * 3.2 * amt), la = (p.lean || 0) * D2R, cl = Math.cos(la), sl = Math.sin(la), bx = p.bx || 0;
  // a point of the body (x forward, y down) pitched by lean about the thorax
  const B = (x, y) => ({ x: bx + x * cl - y * sl, y: cy + x * sl + y * cl });
  // the wings' angle: posed, or carried by the beat
  const wa = lerp(p.wing, lerp(-58, 72, bt.u), amt), bend = bt.bend * amt + clamp((p.wbend || 0), -1, 1);
  const sw = (p.sweep || 0) * D2R - clamp(p.fold, 0, 1) * 1.25;
  // a point of a wing: (s, f) in its plane, sd +1 the near side, sh its root on the body (x, z up)
  const wingAt = (sd, sh, s, f) => {
    const a = (wa + bend * 26 * (s / 34)) * D2R, ca = Math.cos(a), sa = Math.sin(a);
    const ax = Math.sin(sw), ay = Math.cos(sw) * ca * sd, az = Math.cos(sw) * sa, fx = Math.cos(sw), fy = -Math.sin(sw) * ca * sd, fz = -Math.sin(sw) * sa;
    const X = sh.x + ax * s + fx * f, Y = ay * s + fy * f, Z = sh.z + az * s + fz * f;
    return { q: B(X, -Z), d: Y * k + sd * 3.5 };
  };
  // the abdomen: five links back from the thorax, curled by curl, the lantern at its end
  const c = clamp(p.curl || 0, -1, 1), A = [B(-3.5, 1)];
  for (let i = 0; i < 5; i++) {
    const ang = (c >= 0 ? lerp(LM_ABD.rest[i], LM_ABD.under[i], c) : lerp(LM_ABD.rest[i], LM_ABD.up[i], -c)) * D2R + la + Math.sin((p.beat || 0) * 2.2 - i * 0.6) * 0.03 * (i + 1);
    const L = 4.4 - i * 0.2;
    A.push({ x: A[i].x + Math.cos(ang) * L, y: A[i].y + Math.sin(ang) * L });
  }
  const end = A[5], pre = A[4], ea = Math.atan2(end.y - pre.y, end.x - pre.x), lamp = { x: end.x + Math.cos(ea) * 2.6, y: end.y + Math.sin(ea) * 2.6 };
  // the legs: three pairs off the underside of the thorax, hanging, or thrown forward to grip
  const lg = clamp(p.legs || 0, 0, 1), legs = [[2.5, 4, 3, 9.5, 10, 7], [0.5, 4.2, 0.5, 10.5, 8, 9.5], [-1.5, 4, -2.5, 9.5, 5.5, 10]].map(([x0, y0, hx, hy, gx, gy], i) => {
    const hip = B(x0, y0), sway = Math.sin((p.beat || 0) * 1.7 + i) * 0.8;
    const foot = { x: bx + lerp(hx + sway, gx, lg), y: cy + lerp(hy, gy, lg) };
    const m = { x: (hip.x + foot.x) / 2 + lerp(2.2, -1.5, lg), y: (hip.y + foot.y) / 2 - 1 };
    return { hip, knee: m, foot };
  });
  // (Lamp Swing, plan 19) its proboscis, uncoiled into a long feeler with a glowing bead at its end (its lure), swung
  // like a flail. pro 0..1 how far it is out; sw degrees the line hangs at (0 straight down, + forward toward him, past
  // 180 over the top); sb degrees its tip trails behind the swing; lg 0..1 the bead lit
  const pro = clamp(p.pro || 0, 0, 1), lure = [];
  if (pro > 0.02) {
    let q = B(9.5, 2.2);
    lure.push(q);
    const n = 10, L = 38 * pro / n;
    for (let i = 1; i <= n; i++) {
      const a = ((p.sw || 0) + (p.sb || 0) * Math.pow(i / n, 1.5)) * D2R;
      q = { x: q.x + Math.sin(a) * L, y: q.y + Math.cos(a) * L };
      lure.push(q);
    }
  }
  return { T, B, A, lamp, legs, wingAt, head: B(8.5, -1.5), cy, wa, bt, lure };
}

const LM_POSES = {
  idle: lmPose({ yaw: 24 }),
  home: lmPose({ yaw: 24 }),
  // beaten: down on the floor, the wings spread flat and broken over it, the lantern out
  down: lmPose({ hov: 4, lean: 12, wing: -6, flap: 0, sweep: -8, curl: 0.2, legs: 0.3, ant: 1, glow: -1, yaw: 30 }),
  // ---- crossing the floor: it rises a little, leans into its flight and rows over, and brakes upright
  lmLift: lmPose({ adv: 0.03, hov: 61, lean: -10, flap: 1, curl: -0.2, yaw: 18 }),
  lmCross: lmPose({ adv: 0.7, hov: 50, lean: 18, flap: 1, wing: 0, curl: -0.3, sweep: -10, ant: 0.6, yaw: 14 }),
  lmBrake: lmPose({ adv: 0.98, hov: 47, lean: -16, flap: 0.6, wing: 44, curl: 0.3, legs: 0.6, sweep: 8, yaw: 16 }),
  lmOut: lmPose({ adv: 0.55, hov: 64, lean: -16, flap: 1, wing: 20, curl: -0.2, yaw: 18 }),
  // ---- Wing Buffet: rearing with its wings high, then the whole body driven down behind the downstroke onto
  // him, the rebound throwing the wings back up; the last, from high up, with the lantern swung under it
  bfRise: lmPose({ adv: 1, hov: 50, lean: -18, flap: 0, wing: 78, curl: 0.4, legs: 0.8, bx: -2, sweep: 6, yaw: 14 }),
  bfUp: lmPose({ adv: 1, hov: 52, lean: -24, flap: 0, wing: 96, curl: 0.5, legs: 1, bx: -3, ant: 0.5, sweep: 8, yaw: 14 }),
  bf1: lmPose({ adv: 1, hov: 40, lean: 10, flap: 0, wing: -60, wbend: 0.8, curl: 0.2, legs: 1, bx: 8, ant: 0.7, yaw: 14 }),
  bf1F: lmPose({ adv: 1, hov: 46, lean: -6, flap: 0, wing: 70, wbend: -0.6, curl: 0.3, legs: 0.8, bx: 4, yaw: 14 }),
  bf2: lmPose({ adv: 1, hov: 41, lean: 12, flap: 0, wing: -62, wbend: 0.8, curl: 0.2, legs: 1, bx: 9, ant: 0.7, yaw: 14 }),
  bf2F: lmPose({ adv: 1, hov: 48, lean: -10, flap: 0, wing: 40, wbend: -0.5, curl: 0.3, legs: 0.8, bx: 3, yaw: 14 }),
  bfClimb: lmPose({ adv: 1, hov: 58, lean: -20, flap: 0, wing: -34, wbend: 0.6, curl: -0.1, legs: 0.6, bx: 0, yaw: 14 }),
  bfUp3: lmPose({ adv: 1, hov: 60, lean: -26, flap: 0, wing: 98, wbend: -0.6, curl: 0.2, legs: 1, bx: -2, ant: 0.5, yaw: 14 }),
  bf3: lmPose({ adv: 1, hov: 41, lean: 14, flap: 0, wing: -64, wbend: 0.8, curl: 0.2, legs: 1, bx: 9, ant: 0.7, yaw: 14 }),
  bf3F: lmPose({ adv: 1, hov: 47, lean: -4, flap: 0, wing: 66, wbend: -0.6, curl: 0.3, legs: 0.8, bx: 5, yaw: 14 }),
  bf4: lmPose({ adv: 1, hov: 40, lean: 16, flap: 0, wing: -66, wbend: 0.8, curl: 0.2, legs: 1, bx: 10, ant: 0.7, yaw: 14 }),
  bf4F: lmPose({ adv: 1, hov: 46, lean: 0, flap: 0, wing: 10, wbend: -0.4, curl: 0.3, legs: 0.8, bx: 6, yaw: 14 }),
  bfHigh: lmPose({ adv: 1, hov: 62, lean: -24, flap: 0, wing: -40, wbend: 0.6, curl: -0.4, legs: 0.5, bx: 0, glow: 0.3, yaw: 14 }),
  bfTop: lmPose({ adv: 1, hov: 66, lean: -34, flap: 0, wing: 104, wbend: -0.5, curl: -0.7, legs: 0.8, bx: -3, glow: 0.7, ant: 0.7, sweep: 6, yaw: 14 }),
  bf5: lmPose({ adv: 1, hov: 34, lean: 24, flap: 0, wing: -70, wbend: 0.9, curl: 0.95, legs: 1, bx: 10, glow: 1, ant: 1, yaw: 14 }),
  bf5F: lmPose({ adv: 1, hov: 39, lean: 12, flap: 0, wing: -36, wbend: 0.2, curl: 0.6, legs: 0.8, bx: 9, glow: 0.6, ant: 0.6, yaw: 14 }),
  // ---- Sleep Dust: it climbs, wings high, and pours the dust off them in three great slow beats
  dsRise: lmPose({ hov: 64, lean: -12, flap: 1, wing: 20, curl: -0.3, yaw: 22 }),
  dsUp: lmPose({ hov: 68, lean: -20, flap: 0, wing: 100, wbend: -0.5, sweep: 10, glow: 0.4, curl: -0.5, ant: 0.3, yaw: 22 }),
  dsHold: lmPose({ hov: 70, lean: -24, flap: 0, wing: 106, wbend: -0.2, sweep: 12, glow: 0.5, curl: -0.6, ant: 0.4, yaw: 22 }),
  dsBeat: lmPose({ hov: 74, lean: -4, flap: 0, wing: -56, wbend: 0.9, sweep: -4, glow: 0.3, curl: -0.2, yaw: 22 }),
  dsBeatF: lmPose({ hov: 72, lean: -10, flap: 0, wing: -30, wbend: 0.2, sweep: 0, glow: 0.3, curl: -0.3, yaw: 22 }),
  dsUp2: lmPose({ hov: 70, lean: -22, flap: 0, wing: 98, wbend: -0.6, sweep: 10, glow: 0.4, curl: -0.5, ant: 0.3, yaw: 22 }),
  dsBeat2: lmPose({ hov: 74, lean: -2, flap: 0, wing: -58, wbend: 0.9, sweep: -4, glow: 0.3, curl: -0.2, yaw: 22 }),
  dsBeat3: lmPose({ hov: 75, lean: 0, flap: 0, wing: -62, wbend: 1, sweep: -6, glow: 0.4, curl: -0.1, yaw: 22 }),
  dsSettle: lmPose({ hov: 62, lean: -6, flap: 1, wing: 16, curl: -0.1, yaw: 24 }),
  // ---- Lantern Drop: it climbs high over him; hangs, the lantern drawn up behind it and swelling to a blaze; tips
  // over with its wings raised and folding; falls; throws its wings open and down to brake and swings the lantern
  // down under it onto him; and one great downstroke takes it up again
  // ---- Dart (more moves, Lantern Moth): wings swept back flat, the body thrown head first at him; the clip with legs
  // and body, the wings snapping open as it brakes; then one hard downstroke on him and it bounces back off it
  dtDive: lmPose({ adv: 0.8, hov: 36, lean: 38, flap: 0, wing: 92, wbend: -0.4, fold: 0.5, curl: -0.4, sweep: -12, ant: 0.9, legs: 0.3, yaw: 14 }),
  dt1: lmPose({ adv: 1, hov: 20, lean: 42, flap: 0, wing: 70, wbend: -0.3, fold: 0.4, curl: 0.3, sweep: -8, legs: 1, bx: 10, ant: 1, glow: 0.4, yaw: 14 }),
  dt1F: lmPose({ adv: 1, hov: 34, lean: -12, flap: 0, wing: 100, wbend: -0.6, fold: 0, curl: 0.4, legs: 0.8, bx: 5, ant: 0.7, glow: 0.3, yaw: 14 }),
  dt2: lmPose({ adv: 1, hov: 42, lean: 12, flap: 0, wing: -64, wbend: 0.8, curl: 0.3, legs: 1, bx: 8, ant: 0.7, glow: 0.3, yaw: 14 }),
  dt2F: lmPose({ adv: 1, hov: 52, lean: -16, flap: 0, wing: 50, wbend: -0.5, curl: 0.1, legs: 0.6, bx: 2, glow: 0.2, yaw: 16 }),
  dpClimb: lmPose({ adv: 0.85, hov: 62, lean: -14, flap: 1, wing: 30, curl: -0.3, glow: 0.3, yaw: 18 }),
  // (v0.89.1, plan 43) it builds before it falls: two great strokes that each throw it up and let it sink again, the lantern
  // swelling on each; then it rears right back with its wings spread wide, hangs, and shuts them
  dpHang: lmPose({ adv: 1, hov: 57, lean: -16, flap: 0, wing: 88, wbend: -0.5, curl: -0.3, glow: 0.35, ant: 0.3, yaw: 18 }),
  dpBeat: lmPose({ adv: 1, hov: 67, lean: 4, flap: 0, wing: -58, wbend: 0.9, curl: -0.1, legs: 0.5, glow: 0.55, bx: 2, yaw: 18 }),
  dpSink: lmPose({ adv: 1, hov: 61, lean: -20, flap: 0, wing: 98, wbend: -0.6, curl: -0.5, legs: 0.2, glow: 0.6, ant: 0.5, bx: -1, yaw: 16 }),
  dpBeat2: lmPose({ adv: 1, hov: 76, lean: 0, flap: 0, wing: -64, wbend: 1, curl: -0.3, legs: 0.6, glow: 0.85, ant: 0.3, bx: 1, yaw: 16 }),
  dpGlow: lmPose({ adv: 1, hov: 78, lean: -36, flap: 0, wing: 72, wbend: -0.3, sweep: 10, curl: -0.95, legs: 0.7, glow: 1, ant: 0.8, bx: -5, yaw: 14 }),
  dpFold: lmPose({ adv: 1, hov: 79, lean: 22, flap: 0, wing: 100, fold: 0.6, curl: -0.8, glow: 1, ant: 1, bx: -1, yaw: 12 }),
  dpFall: lmPose({ adv: 1, hov: 44, lean: 40, flap: 0, wing: 84, fold: 0.7, curl: 0.3, glow: 1, ant: 1, bx: 4, yaw: 12 }),
  dpHit: lmPose({ adv: 1, hov: 34, lean: 18, flap: 0, wing: -42, wbend: 0.9, fold: 0, curl: 1, glow: 1, legs: 1, ant: 1, bx: 6, yaw: 12 }),
  dpHitB: lmPose({ adv: 1, hov: 43, lean: 4, flap: 0, wing: -66, wbend: 0.5, fold: 0, curl: 0.9, glow: 0.8, legs: 1, ant: 0.8, bx: 3, yaw: 12 }),
  dpHitF: lmPose({ adv: 1, hov: 38, lean: 8, flap: 0, wing: -60, wbend: 0.2, curl: 0.7, glow: 0.6, legs: 0.7, ant: 0.6, bx: 5, yaw: 12 }),
  // ---- Lamp Swing (plan 19): it unrolls its proboscis into a long feeler, the bead at its end lighting; draws back and
  // whirls it overhand, back, up and over, down onto him (a light clip); climbs as the bead swings on round, hangs a
  // moment at the top reared back with the bead high over it, and throws its whole body down into the second swing
  lsUncoil: lmPose({ adv: 1, hov: 54, lean: -10, flap: 1, wing: 30, curl: -0.2, legs: 0.4, ant: 0.4, glow: 0.3, yaw: 14, pro: 1, sw: -50, sb: 24, lg: 0.8 }),
  lsBack: lmPose({ adv: 1, hov: 52, lean: -20, flap: 0, wing: 70, wbend: -0.3, curl: -0.4, legs: 0.5, ant: 0.5, glow: 0.3, yaw: 14, pro: 1, sw: -100, sb: 30, lg: 1 }),
  lsOver: lmPose({ adv: 1, hov: 50, lean: -6, flap: 0, wing: 40, curl: -0.2, legs: 0.6, ant: 0.5, glow: 0.3, yaw: 14, pro: 1, sw: -230, sb: 40, lg: 1 }),
  ls1: lmPose({ adv: 1, hov: 50, lean: 16, flap: 0, wing: -40, wbend: 0.7, curl: 0.4, legs: 0.9, ant: 0.7, glow: 0.4, yaw: 14, pro: 1, sw: -332, sb: 18, lg: 1.1 }),
  ls1F: lmPose({ adv: 1, hov: 49, lean: 8, flap: 0, wing: -54, wbend: 0.2, curl: 0.3, legs: 0.7, ant: 0.5, glow: 0.3, yaw: 14, pro: 1, sw: -400, sb: -10, lg: 1 }),
  lsClimb: lmPose({ adv: 1, hov: 58, lean: -16, flap: 0, wing: 60, wbend: -0.4, curl: -0.3, legs: 0.5, ant: 0.5, glow: 0.4, yaw: 14, pro: 1, sw: -470, sb: 35, lg: 1 }),
  lsTop: lmPose({ adv: 1, hov: 64, lean: -26, flap: 0, wing: 102, wbend: -0.5, curl: -0.7, legs: 0.8, ant: 0.7, glow: 0.6, yaw: 14, pro: 1, sw: -556, sb: 20, lg: 1.2 }),
  lsTopH: lmPose({ adv: 1, hov: 65, lean: -28, flap: 0, wing: 106, wbend: -0.3, curl: -0.75, legs: 0.85, ant: 0.8, glow: 0.7, yaw: 14, pro: 1, sw: -566, sb: 8, lg: 1.3 }),
  ls2: lmPose({ adv: 1, hov: 52, lean: 30, bx: 3, flap: 0, wing: -52, wbend: 0.9, curl: 0.8, legs: 1, ant: 1, glow: 0.8, yaw: 12, pro: 1, sw: -700, sb: 22, lg: 1.3 }),
  ls2F: lmPose({ adv: 1, hov: 48, lean: 16, bx: 3, flap: 0, wing: -64, wbend: 0.2, curl: 0.6, legs: 0.8, ant: 0.7, glow: 0.5, yaw: 12, pro: 1, sw: -745, sb: -14, lg: 0.8 }),
  lsReel1: lmPose({ adv: 0.98, hov: 52, lean: -12, flap: 0.6, wing: 40, curl: -0.2, legs: 0.5, ant: 0.4, glow: 0.3, yaw: 15, pro: 0.5, sw: -770, sb: 40, lg: 0.5 }),
  lsReel: lmPose({ adv: 0.95, hov: 54, lean: -10, flap: 1, wing: 20, legs: 0.3, yaw: 16, pro: 0, sw: -790, sb: 60, lg: 0 }),
  dpRise: lmPose({ adv: 1, hov: 56, lean: -16, flap: 0, wing: 92, wbend: -0.5, curl: 0.2, glow: 0.3, legs: 0.4, bx: 2, yaw: 14 }),
};

ART.moth = {
  rest: 'idle', facing: 'left', poses: LM_POSES, floats: true, mass: 0.6, stepSfx: 'lmFlap',
  hitY: 76, hitX: 8, front: 10, tagUp: 40, face: { x: -6, y: -79, size: 32 },
  shoulder: p => ({ x: -4, y: -Math.round((p.hov + 2) * LM.k) }),
  beatAt: p => (p.beat || 0) * LM_BEAT.rate + (p.fly || 0),
  wingStride: LM_BEAT.stride,
  // struck: thrown up and back, wings flung high, the abdomen jerked up, antennae laid back, the lantern flaring;
  // from above, driven down with its wings up over it
  hurt: h => (h.down ? { lean: 30, wing: 100, flap: 0, curl: 0.6, ant: 1, glow: 0.5 } : { lean: -30, wing: 92, flap: 0, wbend: -0.6, curl: -0.8, ant: 1, glow: 0.8, bx: 3 }),
  // Standing by, hanging in the air: it drifts up and down and side to side, the antennae twitch, the lantern
  // breathes slowly. Now and then it glides: the wings held out level for a long moment while it sinks, then three
  // hard beats to climb back. Aimed at by the player, it spreads its wings wide and the lantern flares.
  idle(p, t, id, c) {
    const q = t + id * 2.7, cyc = P => q % P;          // (smoothing: its own clock, not stepped 24 times a second)
    p.hov += Math.sin(q * 0.9) * 2.5 + Math.sin(q * 2.3) * 0.8;
    p.bx += Math.sin(q * 0.55) * 1.8;
    p.lean += Math.sin(q * 1.1) * 3;
    p.curl += Math.sin(q * 0.8 + 1) * 0.12;
    p.hyaw = Math.sin(q * 0.6) * 16;
    p.yaw += Math.sin(q * 0.4) * 8;
    p.glow += 0.15 + 0.15 * Math.sin(q * 1.6);
    p.ant = Math.max(p.ant, bump(cyc(3.7), 1.2, 0.18) * 0.6);
    p.breath = 0.5 + 0.5 * Math.sin(q * 1.9);
    // the glide: wings out and still, sinking; then climbing back on hard beats (the beat itself does the climb)
    const g = cyc(8.9);
    if (g < 2.2) { const k = smooth(clamp(g / 0.3, 0, 1)) * (1 - smooth(clamp((g - 1.6) / 0.25, 0, 1))); p.flap *= 1 - k; p.wing = lerp(p.wing, 4, k); p.hov -= 5 * smooth(clamp(g / 1.6, 0, 1)) * (1 - smooth(clamp((g - 1.6) / 0.6, 0, 1))); p.lean += 6 * k; }
    if (c.aimed) { p.flap *= 0.3; p.wing = lerp(p.wing, 64, 0.7); p.glow = 1; p.ant = 0.8; p.curl -= 0.3; }
  },
  // the lantern lights the floor and whoever is near it, a little, all the time
  idleFx(v, t) { lmLampLight(v, t); },
  // Broken (its "out of reach" gone): it drops out of the air like a stone, wings flung up, and lies on the floor
  // with them folded up over its back like a resting moth, fluttering weakly now and then; when it recovers it beats hard and climbs back to its height.
  // (display only: v.dazeT and v.rise are the view's broken and getting-up times)
  // (smoothing) broken in the middle of a move, it flies the move out and drops as it ends (it used to be on the floor
  // the frame the move ended); then the shared smoothing (animalTail, animalSoften: js/foes/fogfang.js)
  state(v, p, t, a) {
    this.drop(v, p, t, a);
    animalTail(v, p, t, a);
    animalSoften(v, p, t);
  },
  drop(v, p, t, a) {
    if (v.u.down) { v.lmUp = v.lmLand = null; return; }
    if (v.rise && v.lmUp == null && v.lmLand != null) v.lmUp = v.rise.t0;
    if (a && v.lmUp == null) return;          // (its own move: only the climb off the floor carries into it)
    let k = 0, fall = 0, up = 0;
    if (v.dazeT != null && t >= v.dazeT) {
      v.lmUp = null;
      if (v.lmDzOf !== v.dazeT) { v.lmDzOf = v.dazeT; v.lmDz0 = Math.max(v.dazeT, t); }          // (when it is first seen broken, out of its move)
      const u = clamp((t - v.lmDz0) / 0.42, 0, 1); k = u * u; fall = 1 - u;
      if (u >= 1 && v.lmLand !== v.dazeT) {          // it hits the floor: a puff of dust and its own scales
        v.lmLand = v.dazeT; Sfx.play('thud', 0); Fx.dust({ x: v.x - 6, y: v.y, dir: -1, n: 6, t0: t }); Fx.dust({ x: v.x + 6, y: v.y, dir: 1, n: 6, t0: t });
        Fx.kind('lmPuff', { x: v.x, y: v.y - 6, dir: -1, t0: t, life: 0.9, k: 0.8, seed: 31 });
      }
    } else if (v.lmUp != null) {
      const u = clamp((t - v.lmUp) / 0.45, 0, 1); k = 1 - smooth(u); up = 1 - u;
      if (u >= 1) v.lmUp = v.lmLand = null;
    }
    if (k <= 0 && !up) return;
    const q = Math.floor(t * 24) / 24, tw = bump((q + v.u.id) % 1.9, 0.4, 0.3);          // a weak twitch of the wings now and then
    const fl = { hov: 6, lean: 6, wing: 84 - tw * 30, flap: 0, wbend: -0.3, sweep: -4, curl: 0.25, legs: 0.6, ant: 0.9, bx: 0 };
    for (const c in fl) if (c in p || c === 'wbend') p[c] = lerp(p[c] || 0, fl[c], k);
    if (fall > 0) { p.wing = lerp(p.wing, 96, fall * k * 2.5 > 1 ? 1 : fall * k * 2.5); p.lean -= 14 * fall * k; p.curl -= 0.5 * fall * k; }
    if (up > 0) { p.flap = 1; p.lean -= 10 * up; p.curl -= 0.3 * up; p.legs = Math.max(p.legs, 0.8 * up); }
    p.glow = lerp(p.glow, -0.2, k);
    if (k > 0.3) v.lift = Math.min(v.lift, 0);          // (not the view's sag in the air: it is on the floor)
  },
  hitFx(v, t, dir, k, c) {
    for (let i = 0; i < (k > 0.6 ? 3 : 2); i++) Fx.feather({ x: c.x + dir * (3 + i * 6), y: c.y - 4 - i * 5, floorY: v.y + 2, t0: t + i * 0.05, tones: ['#504458', '#2b2331', '#0a080d'] });
    Fx.kind('lmPuff', { x: c.x + dir * 2, y: c.y - 4, dir, t0: t, life: 0.9, k, seed: 7 + Math.floor(t * 10) });
  },

  draw(p, st, o = {}) {
    const J = lmJoints(p), { T, B, A, k } = Object.assign({ k: LM.k }, J);
    scStart(st, LM, [-180, -300, 180, 20], Math.floor((p.beat || 0) * 24), p.yaw || 0);
    const M = scM(), P = scPoint(T, LM.tilt), PH = scHead(T, LM.tilt, J.head, p.hyaw || 0), dir = (a, b) => M.norm(M.sub(b, a));
    const veins = [], bands = [], fringe = [];
    const lit = clamp(0.45 + 0.55 * (p.glow || 0), 0, 1.5);

    // ---- a wing: a fan of panels from its root, each shaded on its own (the folds between the veins)
    const wing = (sd, sh, O, mat, dz, seed, band) => {
      const pts = O.map(([s, f]) => J.wingAt(sd, sh, s, f)), root = J.wingAt(sd, sh, 0, 0);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], bb = (hash2(i, seed, 5) - 0.5) * 0.08;
        M.poly([P(root.q, root.d + dz), P(a.q, a.d + dz), P(b.q, b.d + dz)], mat, { b: [0.04 + bb, -0.02 + bb, -0.04 + bb] });
        if (i % 2 === 0) veins.push([P(root.q, root.d + dz + 0.3), P(a.q, a.d + dz + 0.3)]);
        fringe.push([P(a.q, a.d + dz + 0.2), P(b.q, b.d + dz + 0.2), P(root.q, root.d + dz), seed + i]);
      }
      // the pale wavy band across it, two thirds out
      if (band) for (let i = 0; i < 14; i++) {
        const j = i / 13, s = lerp(band[0], band[1], j), f = lerp(band[2], band[3], j) + Math.sin(j * 9 + seed) * 1.2, r = J.wingAt(sd, sh, s, f);
        bands.push([P(r.q, r.d + dz + 0.4), i]);
      }
    };
    const shF = { x: 3, z: 3.5 }, shH = { x: -0.5, z: 3 };
    // the far wings, behind everything
    wing(-1, shH, LM_HIND, 'hind', -2, 40, [6, 20, -12, -22]);
    wing(-1, shF, LM_FORE, 'wing', -1, 50, [22, 28, 10, -9]);

    // ---- the far legs
    const legDraw = (L, d) => { M.mass(P(L.hip, d), P(L.knee, d), 0.75 * k, 0.6 * k, 'leg'); M.mass(P(L.knee, d), P(L.foot, d), 0.6 * k, 0.4 * k, 'leg'); };
    J.legs.forEach(L => legDraw(L, -2.5));

    // ---- the abdomen, ringed, thickest near the thorax; the lantern at its end
    for (let i = 0; i < 5; i++) M.mass(P(A[i]), P(A[i + 1]), lerp(4.2, 3, i / 5) * k, lerp(4, 2.8, (i + 1) / 5) * k, 'fur');
    M.ball(P(J.lamp, 0.5), 3.8 * k, p.glow < -0.5 ? 'leg' : 'lamp', 1);          // (dead, the lantern is out)
    // ---- the thorax and its velvet ruff, the head with its great eyes
    M.mass(P(B(-2.5, 0.5)), P(B(4, -0.5)), 4.4 * k, 4.8 * k * (1 + 0.04 * (p.breath || 0)), 'fur');
    M.mass(P(B(3.5, -1), 1), P(B(6.5, -1.2), 1), 4.2 * k, 3.6 * k, 'ruff');
    M.ball(PH(J.head), 2.7 * k, 'fur');
    // the near legs
    J.legs.forEach(L => legDraw(L, 2.5));
    // the near wings, over it all
    wing(1, shH, LM_HIND, 'hind', 2.5, 10, [6, 20, -12, -22]);
    wing(1, shF, LM_FORE, 'wing', 4, 20, [22, 28, 10, -9]);
    // (Lamp Swing) the lure's bead, in front of it all
    if (J.lure.length) M.ball(P(J.lure[J.lure.length - 1], 7), (1.6 + 1.6 * clamp(p.pro, 0, 1)) * k, 'lamp', 1);
    M.flush();

    // ---- after the flush: the veins, the band, the fringe of scales along the edges, the fur, the antennae
    for (const [a, b] of veins) M.line(a, b, LM.vein, 1.2, true);
    for (const [q, i] of bands) { M.dot(q, LM.band[i % 3 === 1 ? 2 : 1], 1.2); M.dot({ ...q, x: q.x + 1 }, LM.band[0], 1.2); }
    // a ragged fringe: short strokes off the outer edge, pointing out from the wing, some longer (a broken outline)
    for (const [a, b, r, s] of fringe) for (let j = 0; j < 3; j++) {
      const m = j / 3 + hash2(j, s, 2) * 0.2, q = M.mix(a, b, m), out = M.norm(M.sub(q, r)), tan = M.norm(M.sub(b, a)), w = (hash2(j, s, 4) - 0.5) * 0.8;
      M.hair(q, M.norm(M.add(out, tan, w)), (1.5 + hash2(j, s, 9) * 2.8) * (hash2(j, s, 8) < 0.2 ? 1.6 : 1), LM.fringe, 0.15 + hash2(j, s, 6) * 0.5, 1, 0.03, 1.6);
    }
    // fur on the thorax and the ruff, laid back; rings on the abdomen
    for (let i = 0; i < 46; i++) {
      const x = -3 + hash2(i, 1, 61) * 10, y = -4 + hash2(i, 2, 61) * 8, ruff = x > 3.2;
      M.hair(P(B(x, y), 4 + hash2(i, 3, 61) * 1.5), { x: 0.9, y: 0.1, u: 0.1 - (y + 4) * 0.05 }, (2 + hash2(i, 4, 61) * 2.5) * k, ruff ? LM.fringe : LM.fringe.slice(0, 3), 0.3 + hash2(i, 5, 61) * 0.5, 1, 0.04, 1.8);
    }
    for (let i = 1; i < 5; i++) M.line(P(A[i], 3), P({ x: A[i].x + 0.6, y: A[i].y + 2.6 }, 3), LM.vein, 1.2, true);
    // the antennae: two combs swept back and up, barbs off the back of each
    for (const [sd, dl] of [[1, 0], [-1, 0.12]]) {
      let q = PH(B(9.5, -3.2), sd * 1.2), d = M.norm({ x: 0.45 + (p.ant || 0) * 0.45 + dl, y: 0, u: 0.9 - (p.ant || 0) * 0.35 });
      for (let i = 0; i < 14; i++) {
        const nq = M.add(q, d, 0.9 * k);
        M.line(q, nq, LM.fringe[2], 1.6);
        if (i > 1 && i % 2 === 0) { const b = M.add(nq, M.norm({ x: d.x * 0.3 + 0.6, y: 0, u: d.u * 0.3 - 0.6 }), (2.2 - i * 0.08) * k); M.line(nq, b, LM.fringe[i % 4 === 0 ? 1 : 3], 1.6); }
        q = nq; d = M.norm({ x: d.x + 0.05, y: 0, u: d.u - 0.07 });
      }
    }
    // (Lamp Swing) the proboscis: what is still coiled curls up under the head; what is out runs down to the bead
    if (J.lure.length) {
      const pr = clamp(p.pro, 0, 1), c0 = J.lure[0];
      for (let i = 0; i < J.lure.length - 1; i++) M.line(P(J.lure[i], 6.5), P(J.lure[i + 1], 6.5), i > J.lure.length - 4 && p.lg > 0.3 ? LM.amber[1] : LM.fringe[i % 2 ? 3 : 2], 1.6);
      if (pr < 0.95) for (let i = 0; i < 9; i++) {
        const a0 = i * 0.8, a1 = a0 + 0.8, r0 = (1 - pr) * (3.2 - i * 0.3), r1 = (1 - pr) * (3.2 - (i + 1) * 0.3);
        if (r1 <= 0.2) break;
        M.line(P({ x: c0.x - 1 + Math.cos(a0) * r0, y: c0.y + 1.5 + Math.sin(a0) * r0 }, 6.4), P({ x: c0.x - 1 + Math.cos(a1) * r1, y: c0.y + 1.5 + Math.sin(a1) * r1 }, 6.4), LM.fringe[3], 1.6);
      }
      const tip = P(J.lure[J.lure.length - 1], 7.2), lg = clamp(p.lg || 0, 0, 1.3);
      M.glow(tip, 6 + 10 * lg, 0.25 + 0.35 * lg, LM.light.glow);
      if (lg > 0.4) M.glow(tip, 3 + 2 * lg, 0.6, '#fff0b0');
    }
    // the eye: a great dark dome that catches the lantern's light
    M.eye(PH(B(10, -1.4), 2.8), { x: -0.2, y: 1, u: 0 }, 1, 2.6, 0.35 * lit);
    // the lantern's light: on its belly and the underside of the wings (a glow), stronger as it swells
    if (p.glow > -0.5) {
      M.glow(P(J.lamp, 1), 16 + 14 * clamp(p.glow, 0, 1), 0.32 + 0.3 * clamp(p.glow, 0, 1.2), LM.light.glow);
      M.glow(P(J.lamp, 1.2), 6 + 3 * clamp(p.glow, 0, 1), 0.6, '#fff0b0');
    }

    const tint = p.glow < -0.5 ? { color: '#000000', a: 0.25 } : o.tint;
    sprKeep(st, true, tint, '#ffd8a0');
  },
};

// ---------------------------------------------------------------- its effects
// Its colour is the lantern's amber; its wings are dusty. Dust is one hazy body of fine scales that sinks and spreads,
// glinting where the lantern catches it; the lantern's blow bursts into one coherent flame (skBlaze), never pips.
const LM_DUST = [[0.74, [236, 214, 170]], [0.56, [186, 166, 140]], [0.38, [138, 122, 112]], [0.2, [96, 84, 86]], [0, [64, 56, 62]]];

function lmHaze(q, P, x0, y0, W, H, seed, t, glint) {
  if (!P.length) return;
  const w = W >> 1, h = H >> 1, D = new Float32Array(w * h), L = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = x0 + 2 * i + 1, py = y0 + 2 * j + 1;
    let d = 0, lt = 0;
    for (const [bx, by, r, I] of P) {
      const dx = (px - bx) / r, dy = (py - by) / r, q2 = dx * dx + dy * dy;
      if (q2 >= 1) continue;
      const wgt = (1 - q2) * (1 - q2) * I;
      d += wgt; lt += wgt * clamp(-dy * 0.7 - dx * 0.2 + 0.3, -1, 1);
    }
    D[j * w + i] = d + (hash2(i, j, seed + Math.floor(t * 10)) - 0.5) * 0.06; L[j * w + i] = d > 0 ? lt / d : 0;
  }
  const S = lmScratch(W, H), img = S.cx.createImageData(W, H), px = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const kk = (y >> 1) * w + (x >> 1), d = kk < D.length ? D[kk] : 0;
    if (d < 0.12 || (d < 0.42 && bayer(x + x0, y + y0) < (0.42 - d) / 0.3)) continue;
    const v2 = 0.4 + L[kk] * 0.4 + (bayer(x + x0, y + y0) - 0.5) * 0.12;
    let c = LM_DUST[LM_DUST.length - 1][1];
    for (const [lim, col] of LM_DUST) if (v2 >= lim) { c = col; break; }
    const o = (y * W + x) * 4;
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = d > 0.7 ? 170 : 105;
    // the lantern catching the scales: a few fixed glints in the thick of it, winking in steps
    if (glint && d > 0.5 && hash2(x + x0, y + y0, seed) < 0.012 && hash2(x + x0, Math.floor(t * 8), seed) < 0.5) { px[o] = 255; px[o + 1] = 232; px[o + 2] = 160; px[o + 3] = 255; }
  }
  S.cx.putImageData(img, 0, 0);
  q.drawImage(S.cv, 0, 0, W, H, Math.round(x0), Math.round(y0), W, H);
}
function lmScratch(W, H) {
  const S = lmScratch.s || (lmScratch.s = { cv: document.createElement('canvas'), w: 0, h: 0 });
  if (S.w < W || S.h < H) { S.w = Math.max(S.w, W); S.h = Math.max(S.h, H); S.cv.width = S.w; S.cv.height = S.h; S.cx = S.cv.getContext('2d', { willReadFrequently: true }); }
  S.cx.clearRect(0, 0, S.w, S.h);
  return S;
}

// The dust of one beat: shaken off the wings (x0, y0) at t0 as a wide sheet, it rolls forward and sinks onto him
// (x1, y1) by tB, settles round him as a haze at his head's height, and thins away.
FX_KINDS.lmDust = (q, e, u, dt, t) => {
  const k = clamp((t - e.t0) / (e.tB - e.t0), 0, 1), fade = clamp((dt - (e.life - 0.7)) / 0.7, 0, 1), P = [];
  const fx = lerp(e.x0, e.x1, easeOut(k)), fy = lerp(e.y0, e.y1, k * k * (3 - 2 * k));
  for (let i = 0; i < 64; i++) {
    const hh = j => hash2(i, j, e.seed), o = (i + hh(1)) / 64, ang = hh(2) * TAU;
    // a curtain from the wings down to its falling front: the upper part thins first
    const x = lerp(e.x0, fx, o), y = lerp(e.y0, fy, o), wide = lerp(30, 64, o) * (0.7 + 0.3 * k);
    const top = clamp((1 - o) * 1.4 - (k - 0.2) * 1.2, 0, 1);
    const ox = (hh(3) - 0.5) * wide + Math.sin(t * (1 + hh(4)) + ang) * 4, oy = (hh(5) - 0.5) * 16 + Math.cos(t * 1.3 + ang) * 3 + fade * hh(6) * 10;
    const I = (0.85 - 0.3 * Math.abs(ox) / wide) * (o > k * 0.9 + 0.1 ? 0 : 1) * (0.3 + 0.7 * Math.max(top, o)) * (1 - fade * (0.5 + 0.5 * hh(7)));
    if (I > 0.02) P.push([x + ox, y + oy, (12 + hh(8) * 10) * (0.7 + 0.3 * o + 0.3 * fade), I * 0.7]);
  }
  lmHaze(q, P, Math.min(e.x0, e.x1) - 70, Math.min(e.y0, e.y1) - 34, Math.ceil(Math.abs(e.x1 - e.x0) + 140) & ~1, Math.ceil(Math.abs(e.y1 - e.y0) + 70) & ~1, e.seed, t, true);
};
// struck: a puff of its wing scales knocked out of it, thinning as it falls
FX_KINDS.lmPuff = (q, e, u, dt, t) => {
  const P = [];
  for (let i = 0; i < 7; i++) {
    const hh = j => hash2(i, j, e.seed), a = easeOut(clamp(dt / 0.4, 0, 1));
    P.push([e.x + e.dir * (4 + hh(1) * 14) * a + (hh(2) - 0.5) * 8, e.y + (hh(3) - 0.5) * 10 + dt * 10, (4 + hh(4) * 4) * (0.6 + 0.4 * a + 0.4 * (e.k || 0)), 0.8 * (1 - u)]);
  }
  lmHaze(q, P, e.x - 40, e.y - 30, 80, 60, e.seed, t, false);
};
// The lantern's blow: one body of fire bursting off him where it struck, low and wide, its top torn into wisps
// (skBlaze), burning out from the edges in.
FX_KINDS.lmBurst = (q, e, u, dt, t) => {
  const r0 = 6 + 16 * easeOut(clamp(dt / 0.25, 0, 1)), I = (1 - u) * Math.min(1, dt / 0.04);
  const x0 = Math.round(e.x - 34), y0 = Math.round(e.y - 52), W = 68, H = 58;
  skBlaze(q, x0, y0, W, H, (x, y) => {
    const dx = (x - e.x) / r0, dy = (y - e.y) / (r0 * 0.6), d = Math.hypot(dx, dy);
    return d < 1 ? I * (1 - d) * (0.9 + 0.2 * Math.sin(x * 0.4 + e.seed)) : 0;
  }, { len: 14 * (1 - 0.5 * u), wind: -0.15 * (e.dir || 1), seed: e.seed, t });
};

// (Lamp Swing) where the bead on its feeler is on the stage, or null while it is coiled
function lmLureTip(v, p = v && v.p) {
  if (!p || !(p.pro > 0.02)) return null;
  const J = lmJoints(p), s = J.T(J.lure[J.lure.length - 1]), y = (p.yaw || 0) * D2R, fl = v.flip ? -1 : 1;
  return { x: v.x + s.x * Math.cos(y) * fl, y: v.y + (v.lift || 0) + s.y - s.x * Math.sin(y) * LM.tilt };
}
// the bead's light drawn out behind it as it whips round, along the path it really took (e.pts: where it was, oldest
// first, a sixtieth of a second apart): white-gold at the bead, cooling to ember and breaking up toward the old end.
// Drawn fresh each frame (life: one frame).
FX_KINDS.lmTrail = (q, e) => {
  const P = e.pts, C = ['#a8480c', '#f09a2a', '#ffd870', '#fff8d8'];
  for (let j = 1; j < P.length; j++) {
    const a = P[j - 1], b = P[j], k = j / (P.length - 1), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
    const c = C[Math.min(3, Math.floor(k * 4))];
    for (let i = 0; i < n; i++) {
      if (k < 0.45 && hash2(j * 31 + i, 7, e.seed) > k * 2) continue;
      const x = Math.round(lerp(a.x, b.x, i / n)), y = Math.round(lerp(a.y, b.y, i / n));
      fxPx(q, x, y, c);
      if (k > 0.6) fxPx(q, x, y + 1, C[Math.min(3, Math.floor(k * 4)) - 1]);
    }
  }
};
// the bead landing: its light thrown out in one round flare that swells and thins (k: how big)
FX_KINDS.lmBloom = (q, e, u, dt) => {
  const k = e.k || 1, r = lerp(2, 13 * k, easeOut(u)), C = ['#fffbe0', '#ffe8a0', '#ffc04a', '#d8781a', '#7a3208'];
  for (let a = 0; a < 40; a++) {
    const an = a / 40 * TAU, x = Math.round(e.x + Math.cos(an) * r), y = Math.round(e.y + Math.sin(an) * r * 0.8);
    if (hash2(a, 3, e.seed) < u * 1.1 - 0.15) continue;
    fxPx(q, x, y, C[Math.min(4, Math.floor(u * 5))]);
  }
  if (u < 0.3) for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (xx * xx + yy * yy <= 5) fxPx(q, Math.round(e.x) + xx, Math.round(e.y) + yy, C[xx * xx + yy * yy <= 1 ? 0 : 1]);
};
// its lantern's light on the stage, renewed a few times a second where the lantern is now
function lmLampLight(v, t) {
  if (!v.p || v.u.down || (v.lmLT !== undefined && t < v.lmLT && t > v.lmLT - 1)) return;
  v.lmLT = t + 0.12;
  const J = lmJoints(v.p), s = J.T(J.lamp), y = (v.p.yaw || 0) * D2R, fl = v.flip ? -1 : 1, g = clamp(v.p.glow || 0, 0, 1);
  View.lights.push({ x: v.x + s.x * Math.cos(y) * fl, y: v.y + s.y - s.x * Math.sin(y) * LM.tilt, r: 34 + 20 * g, col: [255, 168, 70], a: 0.16 + 0.16 * g, t0: t, life: 0.16 });
}

// ---------------------------------------------------------------- set off as its moves play (view.js asks every enemy's art)
ART.moth.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor);
  if (!av) return;
  lmLampLight(av, t);
  const live = i => !(a.done && i >= a.bi), lampAt = (pose) => { const J = lmJoints(Object.assign({}, LM_POSES[pose], { beat: 0 })), s = J.T(J.lamp), fl = av.flip ? -1 : 1, y = (LM_POSES[pose].yaw || 0) * D2R; return { x: av.x + s.x * Math.cos(y) * fl, y: av.y + s.y - s.x * Math.sin(y) * LM.tilt }; };
  // Wing Buffet: each downstroke's draught throws dust up off the floor round him; the last, a slam
  if (a.id === 'lmBuffet') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target);
    if (tv && due('bf' + i, b.L)) {
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 10, y: tv.y, dir: dd, n: i === 4 ? 6 : 3, t0: b.L });
      if (i === 4) { V.shake = { t0: b.L, amp: 3 }; Fx.kind('lmPuff', { x: tv.x, y: tv.y - 18, dir, t0: b.L, life: 0.9, k: 1, seed: 33 }); V.lights.push({ x: tv.x, y: tv.y - 20, r: 44, col: [255, 170, 70], a: 0.35, t0: b.L, life: 0.25 }); }
    }
  });
  // Sleep Dust: each beat shakes a sheet of dust off the wings that sinks onto one of them
  if (a.id === 'lmDust') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target), T0 = b.L - 0.6;
    if (tv && due('ds' + i, T0)) {
      Fx.kind('lmDust', { x0: av.x + dir * 4, y0: av.y - 92, x1: tv.x, y1: tv.y - 24, t0: T0, tB: b.L, life: 1.6, seed: 13 + i * 29 + (a.actor.id || 0) });
      Sfx.play('lmFlap', T0 - t);
    }
  });
  // Dart (more moves, Lantern Moth): a rush of air as it clips him, then the downstroke's draught throwing dust up
  if (a.id === 'lmDart') a.blows.forEach((b, i) => {
    if (!live(i)) return;
    const tv = V.of(b.tgt || a.target);
    if (!tv || !due('dt' + i, b.L)) return;
    if (i === 0) { Fx.kind('lmPuff', { x: tv.x + dir * 4, y: tv.y - 24, dir, t0: b.L, life: 0.6, k: 0.6, seed: 41 + (a.actor.id || 0) }); Fx.dust({ x: tv.x - dir * 6, y: tv.y, dir: -dir, n: 3, t0: b.L }); V.shake = { t0: b.L, amp: 2 }; }
    else { for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 10, y: tv.y, dir: dd, n: 4, t0: b.L }); Sfx.play('lmClip', b.L - t); }
  });
  // Lamp Swing (plan 19): the feeler unrolling with a tick and the bead lighting with a hum; its light streaking round
  // behind it as it whirls; a flare and a glassy knock where it lands, the second with a shake and the dust jumping
  if (a.id === 'lmSwing') {
    if (due('uncoil', a.t0 + 0.74)) Sfx.play('lmUncoil', a.t0 + 0.74 - t);
    // the trail: where the bead was over the last 0.14 s, from the move's own poses
    if (av.p && (av.p.lg || 0) > 0.5) {
      const K = ART.moth.keysOf ? ART.moth.keysOf(a, actionKeys(a)) : actionKeys(a), pts = [];
      for (let j = 8; j >= 0; j--) { const tt = t - j / 60; if (tt < a.t0) continue; const q = lmLureTip(av, poseAt(K, LM_POSES, 'idle', V.dispTime(a, tt))); if (q) pts.push(q); }
      if (pts.length > 2 && Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) > 8) Fx.kind('lmTrail', { pts, t0: t, life: 1 / 30, seed: Math.floor(t * 30) });
      const tip = lmLureTip(av);
      if (tip && t - (a.lmLT || -9) > 0.1) { a.lmLT = t; V.lights.push({ x: tip.x, y: tip.y, r: 26, col: [255, 176, 70], a: 0.16 * clamp(av.p.lg, 0, 1.3), t0: t, life: 0.14 }); }
    }
    a.blows.forEach((b, i) => {
      if (!live(i)) return;
      const tv = V.of(b.tgt || a.target);
      if (!tv || !due('sw' + i, b.L)) return;
      const at = { x: tv.x + dir * 6, y: tv.y - 22 };
      Fx.kind('lmBloom', { x: at.x, y: at.y, k: i ? 1.3 : 0.8, t0: b.L, life: i ? 0.4 : 0.28, seed: 9 + i * 7 });
      V.lights.push({ x: at.x, y: at.y, r: i ? 56 : 34, col: [255, 176, 70], a: i ? 0.45 : 0.28, t0: b.L, life: i ? 0.3 : 0.18 });
      Sfx.play('lmBonk', b.L - t, i);
      if (i) { V.shake = { t0: b.L, amp: 3, dir }; for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 9, y: tv.y, dir: dd, n: 5, t0: b.L }); Fx.kind('lmPuff', { x: at.x, y: at.y + 4, dir, t0: b.L, life: 0.8, k: 0.7, seed: 51 }); }
    });
  }
  // Lantern Drop: the lantern hums as it swells, a light gathering on it; the whoosh of the fall; and fire where it lands
  if (a.id === 'lmDrop' && live(0)) {
    const b = a.blows[0], tv = V.of(a.target);
    if (due('swell', b.L - 1.0)) { const L = lampAt('dpGlow'); V.lights.push({ x: L.x, y: L.y, r: 60, col: [255, 170, 60], a: 0.4, t0: b.L - 1.0, life: 0.9, grow: true }); }
    if (due('fall', b.L - 0.36)) Sfx.play('lmFall', b.L - 0.36 - t);
    if (tv && due('hit', b.L)) {
      Fx.kind('lmBurst', { x: tv.x, y: tv.y - 6, dir, t0: b.L, life: 0.75, seed: 17 + (a.actor.id || 0) });
      Fx.ring({ x: tv.x, y: tv.y + 1, r0: 4, r1: 34, ry: 0.3, t0: b.L, life: 0.4, tones: ['#fff0b8', '#ffc04a', '#b85a0e'] });
      for (const dd of [-1, 1]) Fx.dust({ x: tv.x + dd * 10, y: tv.y, dir: dd, n: 6, t0: b.L });
      V.lights.push({ x: tv.x, y: tv.y - 16, r: 70, col: [255, 160, 60], a: 0.55, t0: b.L, life: 0.4 });
      V.shake = { t0: b.L, amp: 4 };
      Sfx.play('lmDrop', b.L - t);
    }
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a great soft wing: a dusty whump, no snap in it
  lmFlap(S, t) {
    S.swish(t, { dur: 0.22, f0: 140, fp: 500, f1: 130, q: 0.6, gain: 0.16, peak: 0.4, pan: 0.2, air: 0.2 });
    S.noise(t + 0.02, 0.16, { filter: 'bandpass', f0: 1400, f1: 700, q: 0.8, gain: 0.03, attack: 0.05 });
    S.thump(t + 0.06, { f0: 75, f1: 45, dur: 0.12, gain: 0.06 });
  },
  // the lantern swelling: a low hum rising, a glow over it
  lmHum(S, t) {
    S.tone(t, 0.6, { type: 'sine', f0: 110, f1: 165, gain: 0.11, attack: 0.2 });
    S.tone(t, 0.6, { type: 'triangle', f0: 220, f1: 330, gain: 0.03, attack: 0.25 });
    S.fire(t + 0.1, { dur: 0.5, f0: 300, fp: 1600, f1: 1200, gain: 0.05, attack: 0.25, peak: 0.8, hold: 0.7, lick: 5 });
  },
  // dust poured off the wings: a soft hiss with glints in it
  lmDust(S, t) {
    S.noise(t, 0.6, { filter: 'highpass', f0: 2200, f1: 4200, gain: 0.05, attack: 0.15, air: 0.5 });
    for (let i = 0; i < 4; i++) S.ring(t + 0.08 + i * 0.09 + Math.random() * 0.02, { f: 2093 + i * 260, dur: 0.3, gain: 0.022, parts: [1, 2.76] });
  },
  // (more moves, Lantern Moth) the dart: a fast papery whirr that rises as it comes
  lmDart(S, t) {
    S.swish(t, { dur: 0.28, f0: 700, fp: 2600, f1: 2200, q: 1.2, gain: 0.1, peak: 0.85, pan: 0.5 });
    S.scrape(t, { dur: 0.26, f0: 600, f1: 1400, q: 1.5, gain: 0.06, flutter: 22, peak: 0.8 });
  },
  // (more moves, Lantern Moth) the backhand beat landing: a dry papery slap
  lmClip(S, t) {
    S.burst(t, { dur: 0.09, f: 1300, f1: 600, q: 1.5, gain: 0.18 });
    S.burst(t, { dur: 0.2, f: 500, f1: 140, type: 'lowpass', gain: 0.12 });
    S.thump(t, { f0: 130, f1: 60, dur: 0.08, gain: 0.12 });
  },
  // (Lamp Swing) the feeler unrolling: dry ticks running out, and the bead lighting with a low hum
  lmUncoil(S, t) {
    for (let i = 0; i < 6; i++) S.burst(t + i * 0.035, { dur: 0.012, f: 2600 + i * 180, q: 3, gain: 0.05 });
    S.tone(t + 0.12, 0.4, { type: 'sine', f0: 180, f1: 260, gain: 0.07, attack: 0.15 });
    S.tone(t + 0.12, 0.4, { type: 'triangle', f0: 360, f1: 520, gain: 0.025, attack: 0.2 });
  },
  // (Lamp Swing) the bead whipping round: a whum that climbs as it comes
  lmWhirl(S, t) {
    S.swish(t, { dur: 0.3, f0: 260, fp: 1300, f1: 900, q: 1.1, gain: 0.12, peak: 0.8, pan: 0.4 });
    S.tone(t, 0.3, { type: 'sine', f0: 140, f1: 300, gain: 0.05, attack: 0.1 });
  },
  // (Lamp Swing) the bead landing: a knock like a glass lamp on bone, ringing, with a warm thud (k 1: harder)
  lmBonk(S, t, k = 0) {
    S.burst(t, { dur: 0.02, f: 4200, type: 'highpass', gain: 0.14 });
    S.thump(t, { f0: k ? 170 : 220, f1: 70, dur: k ? 0.2 : 0.1, gain: k ? 0.3 : 0.18 });
    S.ring(t + 0.005, { f: k ? 1320 : 1760, dur: 0.4, gain: 0.05, parts: [1, 2.76, 5.4] });
    S.burst(t, { dur: 0.12, f: 900, f1: 300, type: 'lowpass', gain: 0.12 });
  },
  // folding and falling: the air tearing past it
  lmFall(S, t) { S.swish(t, { dur: 0.38, f0: 500, fp: 2400, f1: 2000, q: 0.9, gain: 0.14, peak: 0.9, pan: 0.3 }); },
  // the lantern smashing down: a deep thud and the whoomp of fire
  lmDrop(S, t) {
    S.burst(t, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.18 });
    S.thump(t, { f0: 120, f1: 40, dur: 0.3, gain: 0.36 });
    S.burst(t, { dur: 0.4, f: 1600, f1: 200, type: 'lowpass', gain: 0.26 });
    for (let i = 0; i < 4; i++) S.ring(t + 0.01 + Math.random() * 0.08, { f: 2600 + Math.random() * 1800, dur: 0.18, gain: 0.018, parts: [1, 2.76] });
    S.fire(t + 0.02, { dur: 0.55, f0: 400, fp: 2000, f1: 300, gain: 0.18, attack: 0.02, peak: 0.15, lick: 6 });
  },
});

// its numbers: the lantern's amber, upright and round like its glow
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.moth = {
  slant: 0.06, line: '#120802', drop: '#4a2408',
  fill: ['#fffbe8', '#ffe8a0', '#ffc050', '#d87a1e', '#5a2a0a'],
};

// (smoothing pass, 2026-12-06) keys run on, held hovers settle, antennae and abdomen drag
// (smoothing, plan 19) the feeler's bend trails its swing (sb), and the bead's glow its light (lg)
smoothArt(ART.moth, { lag: { ant: 0.06, curl: 0.06, sb: 0.06, lg: 0.05 }, hold: { hov: 1.5, lean: 1.5 } });

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on from above, drawn down to the light of the field: it sinks out of the dark over the party's heads on
// slow wide beats, drifting from side to side as a moth does, lantern dim, and as it reaches its height it hangs, the
// lantern swelling bright for a breath. It falls like a leaf: the lantern gutters, the wings stop, and it spirals
// down, rocking from side to side and slipping each way as it goes, to lie on the floor with its wings folded up;
// the lantern is the last thing to go out.
Object.assign(LM_POSES, {
  lfSink: lmPose({ hov: 56, lean: -14, flap: 1, wing: 30, curl: -0.2, ant: 0.3, glow: -0.4, yaw: 18 }),
  lfHang: lmPose({ hov: 58, lean: -8, flap: 0.6, wing: 50, curl: -0.4, ant: 0.6, glow: 1, yaw: 20 }),
  lfStall: lmPose({ hov: 54, lean: -20, flap: 0, wing: 86, wbend: -0.4, curl: -0.6, ant: 1, glow: 0.6, yaw: 22 }),
  lfLeafA: lmPose({ hov: 34, lean: 18, flap: 0, wing: 40, sweep: -6, curl: 0.4, legs: 0.5, ant: 1, glow: 0.3, yaw: 30 }),
  lfLeafB: lmPose({ hov: 18, lean: -16, flap: 0, wing: 60, sweep: 6, curl: -0.3, legs: 0.5, ant: 1, glow: 0.2, yaw: 12 }),
  lfLeafC: lmPose({ hov: 9, lean: 16, flap: 0, wing: 56, sweep: -6, curl: 0.3, legs: 0.5, ant: 1, glow: 0.15, yaw: 28 }),
  lfFloor: lmPose({ hov: 4, lean: 12, wing: 96, wbend: -0.2, flap: 0, sweep: -8, curl: 0.2, legs: 0.3, ant: 1, glow: 0.1, yaw: 30 }),
});
ARRIVE.moth = {
  len: 1.8,
  keys: [[0, 'lfSink', 0], [1.1, 'lfSink', 0], [1.36, 'lfHang', 0.26], [1.8, 'idle', 0.44]],
  at(v, s, p) {
    // sinking from high over the field, drifting from side to side (a moth's wobble, not a straight line)
    const k = LIFE.k(s, 0, 1.3), e = 1 - (1 - k) * (1 - k);
    const dx = 46 * (1 - e) + 16 * Math.sin(s * 5.2) * (1 - e), dy = -190 * (1 - e) + 4 * LIFE.bump(s, 1.3, 0.3);
    p.glow += 0.8 * LIFE.bump(s, 1.36, 0.3);
    return { dx: Math.round(dx), dy: Math.round(dy) };
  },
  cues: [[0.2, () => Sfx.play('lmFlap')], [0.7, () => Sfx.play('lmFlap')], [1.3, () => Sfx.play('lmHum')]],
};
// the lantern's light while it falls, flickering with it (pushed every tenth of a second, each lasting just past the next)
function lmGutter(V, v, t) {
  if (!V.lights || !v.p) return;
  const J = lmJoints(v.p), L = J.T(J.lamp), g = clamp(v.p.glow || 0, 0, 1), y = (v.p.yaw || 0) * D2R, fl = v.flip ? -1 : 1;
  if (g <= 0.02) return;
  V.lights.push({ x: v.x + L.x * Math.cos(y) * fl, y: v.y + L.y - L.x * Math.sin(y) * LM.tilt, r: 26 + 18 * g, col: [255, 168, 70], a: 0.1 + 0.18 * g, t0: t, life: 0.12 });
}
FALL.moth = {
  len: 1.8, lie: 0.5,
  keys: [[0, 'lfStall', 0], [0.22, 'lfStall', 0.22], [0.56, 'lfLeafA', 0.34], [0.92, 'lfLeafB', 0.36], [1.26, 'lfLeafC', 0.34], [1.5, 'lfFloor', 0.24, 'in']],
  at(v, s, p) {
    // like a leaf: slipping one way and the other as it rocks down
    const sl = s < 1.5 ? Math.sin((s - 0.22) * Math.PI / 0.35) * 22 * clamp((s - 0.22) / 0.2, 0, 1) * (1 - (s - 0.22) / 1.6) : 0;
    // the lantern guttering: flickers, catches, flickers lower, then goes out after it lands
    const fl = s < 1.6 ? 0.35 * Math.sin(s * 37) * Math.sin(s * 13 + 1) : 0, out = LIFE.k(s, 1.6, 0.2);
    p.glow = lerp(p.glow + fl, -1, out);
    return { dx: Math.round(sl) };
  },
  cues: [[0.02, () => Sfx.play('lmFall')], ...Array.from({ length: 18 }, (_, i) => [i * 0.1, (V, v, t) => lmGutter(V, v, t)]), [1.5, (V, v, t) => { Sfx.play('lmDrop'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 3, t0: t }); }]],
};
FALL.moth.cues.sort((a, b) => a[0] - b[0]);

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Lantern Moth's renewal
// Soft things that hit hard: wings the size of doors, gold scales, one lantern. Every beat shakes scales loose that turn
// over as they fall and catch the light; the draught rolls the floor's dust out in two curls; the lantern throws real
// beams as it swells; and where it lands there is one body of fire that opens out along the floor, and a scorch after.
{
  const X = A1FX, LG = ['#fff8d8', '#ffd870', '#f09a2a', '#a8480c', '#4a1c06'], DU = ['#b8a08c', '#86705f', '#54443c'];
  // scales off its wings: flat gold flakes turning over as they sink, bright when they face you, edge-on a moment later
  FX_KINDS.a1lmScales = (q, e, u, dt) => {
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), a = dt - h(1) * (e.over || 0.1); if (a < 0) continue; const d = (1 - Math.exp(-a * 5)) / 5, x = e.x + (h(2) - 0.5) * e.w + ((e.dir || 0) * e.sp * (0.3 + h(3)) + (h(7) - 0.5) * e.sp) * d + Math.sin(a * 3 + i) * 3, y = e.y + (h(4) - 0.5) * e.h + (h(8) - 0.6) * e.sp * 0.8 * d + a * (12 + 16 * h(5)); if (y > e.fy || (u > 0.6 && h(6) < (u - 0.6) * 2.5)) continue;
      const w = Math.cos(a * (5 + 5 * h(3)) + i), s = 1.5 + 1.5 * h(9); if (Math.abs(w) < 0.3) { X.px(q, x, y, LG[3]); X.px(q, x, y + 1, LG[3]); continue; } X.poly(q, [[x, y - s - 0.5], [x + s * Math.abs(w) + 0.5, y], [x, y + s + 0.5], [x - s * Math.abs(w) - 0.5, y]], w > 0.75 ? LG[0] : w > 0 ? LG[1] : LG[2]); }
  };
  // a beat landing: the draught comes down on him, splits, and rolls the dust out both ways in two curls
  FX_KINDS.a1lmDraft = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 1.5)), k = clamp((u - 0.15) / 0.75, 0, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const f = i / 14, an = f * 4.4 + u * 1.4, r = e.r * 0.5 * (1 - f * 0.75) * (0.5 + 0.6 * go), cx = e.x + s * e.r * (0.35 + 0.75 * go); X.puff(q, cx + s * Math.sin(an) * r, e.y - e.r * 0.3 * go - 2 + Math.cos(an) * r * 0.75, (2 + e.r * 0.1 * (1 - f)), clamp(k * 1.15 - (1 - f) * 0.15, 0, 1), DU, e.seed + i, 0.75); }
    if (u < 0.35) for (let i = 0; i < 6; i++) { const f = i / 5 - 0.5, g = u / 0.35; X.ln(q, e.x + f * e.r * 1.3, e.y - 46 + g * 26, e.x + f * e.r * (1.5 + g * 0.5), e.y - 26 + g * 24, i % 2 ? DU[0] : DU[1], 0.75); }
  };
  // light where it strikes: a lantern's flare, eight soft petals, the long ones up and down, with a glass-round heart
  FX_KINDS.a1lmFlare = (q, e, u) => {
    const go = easeOut(Math.min(1, u * 5)), k = clamp((u - 0.18) / 0.82, 0, 1), R = e.r;
    for (let i = 0; i < 8; i++) { const L = R * (i % 2 ? 0.75 : i % 4 ? 1 : 1.35) * go * (1 - k); X.shard(q, e.x, e.y, i * 45 + u * 20, L, R * 0.3 * (1 - k), [null, LG[2], LG[1], LG[0]]); }
    X.band(q, e.x, e.y, R * (0.5 + 0.6 * easeOut(u)), 3 * (1 - k * 0.6), 0, 360, 1, 1, [LG[0], LG[1], LG[2]], k, e.seed, 0.75); if (u < 0.3) X.poly(q, Array.from({ length: 10 }, (_, i) => [e.x + Math.cos(i * 0.628) * R * 0.34, e.y + Math.sin(i * 0.628) * R * 0.34]), LG[0]);
  };
  // its lantern throwing beams: long soft bars of light swept round from the glass, growing as it swells, on the live lamp
  FX_KINDS.a1lmBeams = (q, e, u) => {
    const v = e.v, J = v.p && lmJoints(v.p), s0 = J && J.T(J.lamp), y0 = v.p ? (v.p.yaw || 0) * D2R : 0, c = J ? { x: v.x + s0.x * Math.cos(y0) * (v.flip ? -1 : 1), y: v.y + (v.lift || 0) + s0.y - s0.x * Math.sin(y0) * LM.tilt } : X.at(e), k = u < 0.85 ? easeIn(u / 0.85) : 1 - (u - 0.85) / 0.15; if (k <= 0) return;
    for (let i = 0; i < 9; i++) { const a = i * 40 + u * 70 + hash2(i, 1, e.seed) * 20, L = e.r * (0.6 + 0.6 * hash2(i, 2, e.seed)) * k, cs = Math.cos(a * D2R), sn = Math.sin(a * D2R); for (let d = 7; d < L; d++) { const w = d * 0.09 + 0.6; X.al(q, 0.5); q.fillStyle = d < L * 0.4 ? LG[1] : LG[2]; for (let s = -w; s <= w; s++) { const x = Math.round(c.x + cs * d - sn * s), y = Math.round(c.y + sn * d + cs * s); if (bayer(x, y) < d / L) continue; q.fillRect(x, y, 1, 1); } } }
    q.globalAlpha = 1;
  };
  // where the lantern breaks: one ring of fire opening out along the floor, high behind and low in front, closing in smoke
  FX_KINDS.a1lmPyre = (q, e, u, dt, t) => {
    const R = e.r * (0.35 + 0.75 * easeOut(Math.min(1, u * 1.8))), I = Math.min(1, dt / 0.03) * Math.pow(1 - u, 0.7), w = 0.5 - 0.2 * u, W = Math.round(e.r * 2.7), H = Math.round(e.r * 2);
    skBlaze(q, Math.round(e.x - W / 2), Math.round(e.y - H + e.r * 0.5), W, H, (x, y) => { const dx = (x - e.x) / R, dy = (y - e.y) / (R * 0.36), d = Math.hypot(dx, dy), ring = 1 - Math.abs(d - 0.85) / w, core = u < 0.4 ? (1 - d) * (1 - u / 0.4) * 1.5 : 0; return I * Math.max(0, ring * (0.8 + 0.25 * Math.sin(x * 0.35 + e.seed)), core); }, { len: 20 * (1 - 0.6 * u), wind: 0, seed: e.seed, t });
  };
  // the scorch: a burnt round of floor, its rim still lit and dying back
  FX_KINDS.a1lmScorch = (q, e, u) => {
    const gone = clamp((u - 0.6) / 0.4, 0, 1), R = e.r;
    for (let y = -Math.ceil(R * 0.34); y <= R * 0.34; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x / R, y / (R * 0.34)) + (hash2((e.x + x) >> 1, (e.y + y) >> 1, e.seed) - 0.5) * 0.3; if (d > 1 || hash2(x, y, e.seed + 1) < gone + Math.max(0, d - 0.6)) continue; X.px(q, e.x + x, e.y + y, d > 0.72 && u < 0.5 && hash2(x, y, 3) > u * 1.6 ? (u < 0.15 ? LG[1] : u < 0.3 ? LG[2] : LG[3]) : '#1a100e', 0.75); }
  };
  FX_FLOOR.add('a1lmScorch');
  // sleep dust settling over a head: two slow loops of gold drawn round it, tightening
  FX_KINDS.a1lmHalo = (q, e, u) => { for (const s of [0, 1]) for (let i = 0; i < 64; i++) { const f = i / 64, an = f * 3.4 + u * 5 + s * Math.PI, R = e.r * (1.3 - 0.5 * easeOut(u)), y = e.y + Math.sin(an) * R * 0.32 + u * 14 + s * 3; if (hash2(i, s, e.seed) < clamp((u - 0.45) / 0.55, 0, 1) + (1 - f) * 0.35) continue; const x = e.x + Math.cos(an) * R; X.px(q, x, y, f > 0.8 ? LG[0] : f > 0.45 ? LG[1] : LG[2]); if (f > 0.6) X.px(q, x, y + 1, LG[2]); } };
  X.ghosts(ART.moth, '#f09a2a', { lmDart: [-0.22, 0.1], lmDrop: [-0.34, 0.02], lmBuffet: [-0.08, 0.02] });

  const ax0 = ART.moth.actFx;
  ART.moth.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const G = [255, 190, 90], sd = 800 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: G, a: 0.36, t0: T }); } };
    const shed = (k, T, n, sp) => { if (due('43s' + k, T)) Fx.kind('a1lmScales', { x: av.x, y: av.y + (av.lift || 0) - 48, w: 60, h: 26, n, sp, dir, fy: a.actor.y, over: 0.15, t0: T, life: 1.5, seed: sd + n + k }); };
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'lmBuffet') { const big = i === 4; put('d' + i, L, 'a1lmDraft', { x: c.fx, y: c.fy + 1, r: big ? 40 : 24, life: big ? 1 : 0.7 }, big ? 64 : 32); put('p' + i, L, 'a1lmScales', { x: c.x, y: c.y - 8, w: 22, h: 24, n: big ? 22 : 9, sp: big ? 150 : 90, fy: c.fy + 2, life: big ? 1.5 : 1 }); if (big) { put('f', L, 'a1lmFlare', { x: c.x, y: c.y, r: 24, life: 0.4 }); shed(9, L - 0.5, 20, 60); } }
      if (id === 'lmDust') { shed(i, L - 0.62, 16, 80); put('h' + i, L - 0.06, 'a1lmHalo', { x: c.fx, y: c.y - 15, r: 16, life: 1.3 }, 34); put('p' + i, L, 'a1lmScales', { x: c.fx, y: c.y - 16, w: 34, h: 18, n: 14, sp: 20, dir: 0, fy: c.fy + 2, over: 0.3, life: 1.5 }); }
      if (id === 'lmDart') { if (!i) { shed(0, L - 0.16, 12, 120); put('f', L, 'a1lmFlare', { x: c.x, y: c.y, r: 15, life: 0.3 }, 38); } else put('d', L, 'a1lmDraft', { x: c.fx, y: c.fy + 1, r: 30, life: 0.8 }, 40); put('p' + i, L, 'a1lmScales', { x: c.x, y: c.y - 6, w: 18, h: 22, n: 13, sp: 130, fy: c.fy + 2, life: 1.2 }); }
      if (id === 'lmSwing') { put('f' + i, L, 'a1lmFlare', { x: c.x, y: c.y, r: i ? 30 : 19, life: i ? 0.5 : 0.36 }, i ? 78 : 50); put('p' + i, L, 'a1lmScales', { x: c.x, y: c.y, w: 10, h: 10, n: i ? 20 : 10, sp: i ? 190 : 130, fy: c.fy + 2, life: 1.2 }); if (i) put('d', L, 'a1lmDraft', { x: c.fx, y: c.fy + 1, r: 30, life: 0.8 }); }
      if (id === 'lmDrop') {
        if (due('43b', L - 1.0)) { const J = lmJoints(Object.assign({}, LM_POSES.dpGlow, { beat: 0 })), s = J.T(J.lamp); Fx.kind('a1lmBeams', { v: av, ox: s.x * (av.flip ? -1 : 1), oy: s.y, r: 74, t0: L - 1.0, life: 0.72, seed: sd }); }
        shed(0, L - 0.36, 18, 60);
        put('y', L - 0.01, 'a1lmPyre', { x: c.fx, y: c.fy + 1, r: 42, life: 0.95 }, 110); put('f', L - 0.01, 'a1lmFlare', { x: c.fx, y: c.fy - 12, r: 34, life: 0.32 }); put('o', L, 'a1lmScorch', { x: c.fx, y: c.fy + 1, r: 34, life: 2.8 }); put('p', L, 'a1lmScales', { x: c.fx, y: c.fy - 20, w: 40, h: 20, n: 20, sp: 170, dir: 0, fy: c.fy + 2, life: 1.6 });
      }
    });
  };
}
