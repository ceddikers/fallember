'use strict';
// The later party members' bodies (v0.26.0): the duelist, the archer and the healer are drawn one way, the
// way the mage is (js/mage.js): a hand-drawn head and torso in pixel letters, arms, legs and what they hold
// drawn in code so they pose freely, their cloth trailing every move. This file is what they share: the pose
// channels, where the body's parts are for a pose (castRig), and the limbs.
//
// A pose is points in screen pixels from the feet, facing the enemies (x+ toward them):
//   adv    0 at home .. 1 at the place they strike from          air   the whole body off the floor
//   ff fb  the front and back foot                               drop  the hips lowered
//   lean   shoulders and head forward of the hips                tip   the head tipped forward, degrees
//   rEx rEy rHx rHy   the near arm's elbow and hand (standing; they come down with drop and go with lean)
//   lEx lEy lHx lHy   the far arm's
//   wa wb  the angles of what the near and far hand hold, degrees (0 at the enemy, 90 down)
//   wk     how much of the far hand's thing shows (0 put away .. 1)
//   pull   a bow drawn (0 .. 1), a lantern swung                 glow  its light, 0 .. 1
//   (v0.29.0) bk  0 at the strike point .. 1 the same distance past the enemy (behind it)
//   fl     facing turned away (over 0.5: drawn mirrored; a spin flips it back and forth)
//   fby ffy  the back and the front foot lifted off the floor (a skater's arabesque, a knee tucked)
//   (plan 59) hx  the hips (the whole body) carried forward of where it stands, pixels; the feet written back by as
//     much stay on their spots, so the weight rides from the back foot to the front one
const CAST_BASE = { adv: 0, air: 0, ff: 4, fb: -3, drop: 0, lean: 0, tip: 0, rEx: -5, rEy: -18, rHx: -2, rHy: -13, lEx: 1, lEy: -17, lHx: -5, lHy: -13, wa: 25, wb: 110, wk: 1, pull: 0, glow: 0.3, bk: 0, fl: 0, fby: 0, ffy: 0, hx: 0 };
const castPose = (o, from = CAST_BASE) => Object.assign({}, from, o);
// every pose of a table filled out with the base's channels
function castPoses(P) { for (const n in P) P[n] = Object.assign({}, CAST_BASE, P[n]); return P; }

function castRamps(C) {
  if (C.ch) return C.ch;
  const c = {}; for (const k in C.pal) c[k] = PK(C.pal[k]);
  C.R = {};
  for (const k in C.ramps) { const [d, m, l, h] = C.ramps[k]; C.R[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; }
  return (C.ch = c);
}

// Where the body is for a pose. C.hip: the hips' height standing. C.sh: the shoulders' height above the hips.
function castRig(C, p) {
  const drop = Math.round(p.drop), lean = Math.round(p.lean), air = Math.round(p.air || 0), hipY = -(C.hip || 14.6) + drop - air, sh = C.sh || 10.4;
  const O = (x, y, k = 1) => ({ x: x + lean * k, y: y + drop - air });
  const leg = (hx, fx, up = 0) => {
    const H = { x: hx, y: hipY }, F = { x: fx, y: -2 - air - up }, L1 = C.thigh || 6.2, L2 = C.shin || 6.6;
    const dx = F.x - H.x, dy = F.y - H.y, D = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.05);
    const a = Math.atan2(dy, dx), k = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const K = { x: H.x + Math.cos(a - k) * L1, y: H.y + Math.sin(a - k) * L1 };
    // (a foot that can't reach the floor, in the air or stretched too far, hangs at the end of the leg)
    const u = Math.hypot(F.x - K.x, F.y - K.y) || 1, Fr = { x: K.x + (F.x - K.x) / u * Math.min(u, L2), y: K.y + (F.y - K.y) / u * Math.min(u, L2) };
    return { H, K, F: Fr };
  };
  return { drop, lean, air, hipY, O, front: leg(1.5, p.ff, p.ffy || 0), back: leg(-1.5, p.fb, p.fby || 0),
    sR: O(-3, -(C.hip || 14.6) - sh, 0.8), sL: O(3, -(C.hip || 14.6) - sh - 0.5, 0.8),
    elR: O(p.rEx, p.rEy, 0.7), hand: O(p.rHx, p.rHy, 0.6), elL: O(p.lEx, p.lEy, 0.7), handL: O(p.lHx, p.lHy, 0.6),
    headX: -8 + lean, headY: -(C.hip || 14.6) - (C.headUp || 27.4) + drop - air };
}

// (plan 59, 2026-12-16) Ash's rework (hero-gc.js ashStroke) carried over to these bodies. Into a hit ('in' keys) each part
// runs on its own clock, so the push comes up from the floor and the point arrives last: the front foot first, then the
// back foot and the hips' drop, then the shoulders and head, then the arms, and what the hand holds last. The body's
// place (adv, bk, air, fl) keeps the old ease-in, so it gets there when it always did. A big change of angle bows the
// hand out and up on the way, so a cut swings round instead of sliding straight across; a thrust (no change of angle)
// keeps its line. The feet are not lifted on the way, as Ash's are: these fighters glide (the duelist is on ice).
function castStroke(from, to, t) {
  const edge = t * t, foot = smooth(Math.min(1, t * 1.55)), hip = smooth(Math.min(1, 1.26 * t)), chest = smooth(t), hand = Math.pow(t, 1.42);
  const p = poseMix(from, to, edge);
  const set = (keys, x) => { for (const k of keys) if (from[k] !== undefined && to[k] !== undefined) p[k] = lerp(from[k], to[k], x); };
  set(['ff', 'ffy'], foot);
  set(['fb', 'fby', 'drop', 'hx'], hip);
  // (the feet move where they stand on the floor, not where they are from the hips, so the hips riding forward
  // don't drag them along)
  const fh = from.hx || 0, th = to.hx || 0;
  if (fh || th) { p.ff = lerp(from.ff + fh, to.ff + th, foot) - p.hx; p.fb = lerp(from.fb + fh, to.fb + th, hip) - p.hx; }
  set(['lean', 'tip'], chest);
  set(['rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy'], hand);
  const arc = Math.sin(Math.PI * hand) * Math.min(1, Math.abs((to.wa || 0) - (from.wa || 0)) / 115);
  p.rHx += 2 * arc; p.rHy -= 3 * arc; p.rEx += arc; p.rEy -= 1.5 * arc;
  return p;
}
// poseAt's hook (P._blend): only the 'in' keys are played as a stroke; any other key eases as it always has (null)
const castBlend = (from, to, u, k) => k.ease === 'in' ? castStroke(from, to, u) : null;

// a point k along a held thing from the hand h at ang degrees, s to its side
const castAt = (h, ang) => { const a = ang * D2R, u = { x: Math.cos(a), y: Math.sin(a) }; return (k, s = 0) => ({ x: h.x + u.x * k - u.y * s, y: h.y + u.y * k + u.x * s }); };

// an arm: shoulder, elbow, hand, in the sleeve's tones W, the hand in H
function castArm(s, e, h, W, H, r = 1.6) { prPart(); prCap(s, e, r, r - 0.2, W); prPart(); prCap(e, h, r - 0.2, r - 0.4, W); prPart(); prEll(h, 1.3, 1.2, H); }
// a leg in trousers W into a boot B (from below the knee), the foot pointing at the enemy
function castLeg(L, W, B, o = {}) {
  const sh = o.boot === undefined ? 0.4 : o.boot, m = { x: lerp(L.K.x, L.F.x, sh), y: lerp(L.K.y, L.F.y, sh) };
  prPart(); prCap(L.H, L.K, o.r || 1.9, (o.r || 1.9) - 0.3, W); prPart(); prCap(L.K, m, (o.r || 1.9) - 0.3, 1.4, W);
  prPart(); prCap(m, L.F, 1.5, 1.4, B);
  prPart(); prCap({ x: L.F.x - 0.6, y: L.F.y + 1 }, { x: L.F.x + 2.2, y: L.F.y + 1.2 }, 1.2, 1.0, B);
}
// the torso's rows, leaning over the hips (each row slides by how far up it is)
function castTorso(C, G, rows, ch) {
  const n = rows.length;
  rows.forEach((row, j) => { prPart(); prArt([row], ch, -8 + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); });
}
function castHead(C, G, rows, ch, tip) { prPart(); prArtRot(rows, ch, G.headX, G.headY, Math.round(tip / 8) * 8, G.headX + 8, G.headY + 16); }

// How a party member answers a blow with a counter of their own: the timings of the hero's (view.js REACT),
// with their poses. keys: [seconds, pose].
function castRiposte(keys) {
  return { life: 0.9, keys,
    dx: (u, r) => { const q = u * 0.9; return q < 0.07 ? 3 * easeOut(q / 0.07) : q < 0.31 ? lerp(3, -6, smooth((q - 0.07) / 0.24)) : q < 0.345 ? lerp(-6, r.dist, easeOut((q - 0.31) / 0.035)) : q < 0.56 ? r.dist : r.dist * (1 - smooth((q - 0.56) / 0.34)); } };
}
// (one who answers from where they stand: no lunge across)
function castStand(keys) { return { life: 0.9, keys }; }

// (v0.42.0) Idle gestures. castBump: how far into a gesture between a and b seconds (0 .. 1 .. 0), easing in over
// rin and out over rout, at 30 a second (the guide: gestures at 30, breathing at 10). castStep: a foot stepping
// from x0 to x1 over 0.25 s from `at`, lifted a pixel on the way (feet step, never slide).
// castKeys(k, [[t, [values..]], ..]): the values eased (smoothstep) between keyframes at time k (held past the ends)
function castKeys(k, K) {
  if (k <= K[0][0]) return K[0][1].slice();
  let i = 0; while (i < K.length - 2 && k >= K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1], f = smooth((k - t0) / (t1 - t0));
  return a.map((v, j) => v + (b[j] - v) * f);
}
function castBump(T, a, b, rin = 0.3, rout = 0.3) {
  if (T <= a || T >= b) return 0;
  const t = Math.floor(T * 30) / 30;
  return t < a + rin ? smooth((t - a) / rin) : t > b - rout ? smooth((b - t) / rout) : 1;
}
function castStep(T, at, x0, x1) {
  const k = clamp((Math.floor(T * 30) / 30 - at) / 0.25, 0, 1);
  return { x: Math.round(lerp(x0, x1, smooth(k))), up: k > 0 && k < 1 ? 1 : 0 };
}
// a rapier's or bow's point kept above the floor: the most its angle can be, from where the hand is
function castTipCap(p, len) { const lim = Math.asin(clamp((-1.5 - (p.rHy + p.drop)) / len, -1, 1)) / D2R; if (p.wa > lim) p.wa = lim; }

// the plain breathing and weight shift of someone standing by
function castBreath(p, t, id) {
  const q = Math.floor(t * 10) / 10 + id * 2.3;
  p.drop += Math.floor(q * 10) % 26 < 13 ? 0 : 1;
  return q;
}
