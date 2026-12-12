'use strict';
// (plan 27 step 8, plan 25 section 3.2, plan 15 section 4) THE NEST: the Hunter at home, area 2 act 2's boss (data and
// rules only: tools/check.js loads this in Node). Drawn in js/foes/nest.js; her ground is js/fields-nest.js; the scenes
// round it are js/nest-story.js.
//
// Her body is her own now (js/foes/nest-body.js: the Hunter grown old, to the user's picture, 2026-12-10), and so are her
// moves: none of her area 1 ambush, no volley (rhythm volleys are the Duskwing's), and no two alike. Every touch on a
// fighter is a strike of her body with its own wind-up, contact and follow-through. Two stages:
//  - Stage 1 is a loss on purpose. She can't be taken below half her health; her blows grow 20% stronger each of her
//    turns and the wind pushes the party's turns back after each one. On her seventh turn (sooner, if the party falls
//    first) she pulls the whole storm down on them and they all fall. No "run over": the ember speaks (the first time),
//    each fighter's gauge fills where they lie, and they get up Kindled at half health (nestFall, below). From then on
//    Kindle is part of every fight (Bank.story.kindle).
//  - Stage 2 is the real fight. Her rule (plan 39): Draw the Storm charges her for three of her turns (her body glows and
//    sparks, and every move gains a lightning part). A Kindled fighter's perfect block of a charged blow, or of any dive
//    (Reckoning, Eye of the Storm's stoop, Last Flight), knocks her down: the charge bursts out of her, she loses her next
//    turn on the ground and takes 30% more (Vulnerable) for two of her turns. After her big moves (Storm Breath, Strafing
//    Run, Eye of the Storm) she stands panting until her next move: hits on her then do 30% more.
//
// (times from the move's start; "row": one blow on each of them, the one she picked first, foeRow)
//   hnPounce   Pounce            hips up, chest down, the wings lift; one downstroke throws her along the floor and both
//                                front feet land on the one she picked (talons, 1.00); the head draws back and the beak
//                                comes down (1.42); she kicks off them and beats back home. 2 hits.
//   hnWing     Wing Smash        a bound in; she rears with the near wing up and back, then swings her whole body round
//                                and drives the wing flat along the floor through all of them (1.36, 1.44, 1.52), row.
//   hnTail     Tail Hammer       a hop in; she turns her back on them, round through head-on, the tail rising high
//                                behind her with the fin hooked; it comes down on the one she picked (1.58); the floor
//                                cracks out to the ones beside them (1.80, 1.92). She turns back and hops home.
//   hnToss     Nest Toss         down to the nest at her side, a dead tree clamped in her beak; she rears up with it and
//                                throws it with her whole body (lands 2.20); splinters on the two beside them (2.62, 2.80).
//   (plan 39, 2026-12-11: Eye Wall, Forked Sky and Thunder Wall retired; the new moves are described where they are made)
//   hnMark     The Marked One    (stage 2) she turns her scarred eye on whoever hurt her most since her last turn.
//   hnReck     Reckoning         her next turn: up and out of the top, and straight down on the marked one, talons
//                                first, no one else (2.20). A dive.
//   hnReckMiss (Reckoning, missed) the marked one was swapped out: she comes down on nothing, crashes and is on the
//                                ground for her next turn.
//   hnStorm    The Storm Comes Down  stage 1's end. Up over the nest, each wingbeat drags the cloud down: three passes
//                                of the rain hammering on each of them (no lightning), and whoever is still up falls.
//   hnLast     Last Flight       (her ultimate, once, at 20% in stage 2) straight up through the eye of the storm,
//                                above the cloud; then down feet first and burning onto the one she picked (4.20), and
//                                the shock of it knocks the ones beside them (4.35, 4.50). A dive: blocked perfectly by a
//                                Kindled fighter, she stays Vulnerable for the rest of the fight.

const NEST_FLOOR = 0.5;          // stage 1: she can't be taken below this share of her health
const NEST_GROW = 0.2;           // stage 1: her blows grow by this share of their start each turn of hers
const NEST_WIND = 0.12;          // stage 1: after each of her moves the wind pushes each of the party back this share of a wait
const NEST_STORM_AT = 7;         // stage 1: her turn that brings the storm down
const NEST_DIVES = new Set(['hnReck', 'hnLast', 'hnFunnel']);
const NEST_CHARGE = 3;          // plan 39: Draw the Storm charges her for this many of her turns
const NEST_CHARGED = 1.15;      // her blows' strength while charged
const NEST_OPEN = 1.3;          // a hit on her while she pants after a big move
const NEST_BIG = new Set(['hnBreath', 'hnStrafe', 'hnStrafe2', 'hnFunnel']);
// (2026-12-11, the user: "i think the boss needs fewer team attacks") her moves on all of them: at most one turn in four
const NEST_PARTY = new Set(['hnBreath', 'hnStrafe', 'hnStrafe2', 'hnFunnel', 'hnStorm']);
const NEST_EL = 'storm';

// ---------------------------------------------------------------- the moves
// the slots of a move that aims each blow itself (m.plan): the one she picked first, then the rest nearest her first
const nsRow = (F, a) => foeRow(F, F.living('hero'), a);
function nsPlanSlots(F, a) {
  const row = nsRow(F, a);
  a.blows = a.blows.filter(b => b.def.slot == null || b.def.slot < row.length);
  a.blows.forEach((b, i) => { b.i = i; b.tgt = b.def.slot == null ? (a.target && !a.target.down ? a.target : row[0]) : row[b.def.slot]; });
  if (a.blows.length) a.target = a.blows[0].tgt;
}
// how far ahead of her middle her jaw is in a pose (on the stage, + to the right); 90 back if her body isn't loaded
function nsBeakOff(pose) {
  if (typeof NM_POSES === 'undefined' || !NM_POSES[pose] || typeof nmJ3 === 'undefined') return pose === 'nsfBreathR' ? 90 : -90;
  const p = NM_POSES[pose], J = nmJ3(p), q = J.T(nmBeak(J));
  return Math.round(q.x * Math.cos((p.yaw || 0) * D2R) * ((p.fl || 0) > 0.5 ? -1 : 1));
}
// (plan 39) the one of them furthest from her (Carry Off)
function nsFurthest(F) { const hs = F.living('hero').filter(h => !h.off); return hs.slice().sort((p, q) => p.x - q.x)[0] || null; }
// A flying move's path: [time, x, y, up, rel] keys; rel 1: from when her move's tail starts (js/foes/nest.js nsPathAt).
// (2026-12-11, the user: "i like strafe but it could look smoother from movement from player to player") The pass is laid
// once, as one curve: where her breath meets the floor is a smooth, never-backtracking curve through each of them at the
// moment their blow lands (monotone cubic, so it never overshoots and steps back), and her body rides along it at the
// distance her jaw is ahead of her; the flight path is sampled from that curve 15 times a second, so nsPathAt's spline
// through it flows. Then (in the tail) round at the far side and back home, landing in a skid.
function nsMono(P) {          // P: [[t, v]] sorted by t -> f(t), with straight runs off the ends at the end slopes
  const n = P.length;
  if (n === 1) return { f: t => P[0][1], d0: 0, d1: 0 };
  const h = [], dl = [];
  for (let i = 0; i < n - 1; i++) { h.push(P[i + 1][0] - P[i][0]); dl.push((P[i + 1][1] - P[i][1]) / h[i]); }
  const m = [dl[0]];
  for (let i = 1; i < n - 1; i++) m.push(dl[i - 1] * dl[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / dl[i - 1] + (h[i] + 2 * h[i - 1]) / dl[i]));
  m.push(dl[n - 2]);
  const f = t => {
    if (t <= P[0][0]) return P[0][1] + m[0] * (t - P[0][0]);
    if (t >= P[n - 1][0]) return P[n - 1][1] + m[n - 1] * (t - P[n - 1][0]);
    let i = 0; while (i < n - 2 && t > P[i + 1][0]) i++;
    const s = (t - P[i][0]) / h[i], s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * P[i][1] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * P[i + 1][1] + (s3 - s2) * h[i] * m[i + 1];
  };
  return { f, d0: m[0], d1: m[n - 1] };
}
function nsPass(bs, dirX, bk, P, F2) {
  // bs: the blows of one pass (in time order); dirX: -1 right to left, 1 back; bk: her jaw ahead of her middle
  const xs = bs.map(b => [b.L, b.tgt.x]), ys = bs.map(b => [b.L, b.tgt.y]);
  const span = bs.length > 1 ? Math.abs(bs[0].tgt.x - bs[bs.length - 1].tgt.x) / (bs[bs.length - 1].L - bs[0].L) : 0, v = Math.max(110, span);
  // (with one of them, or all at one x: a steady pass at her own speed through them)
  const X = span < 1 ? { f: t => bs[0].tgt.x + dirX * v * (t - bs[0].L) } : nsMono(xs);
  const fx = t => { const a0 = bs[0].L, a1 = bs[bs.length - 1].L; return t < a0 ? X.f(a0) + dirX * v * (t - a0) : t > a1 ? X.f(a1) + dirX * v * (t - a1) : X.f(t); };
  const Y = nsMono(ys), fy = t => Y.f(clamp(t, bs[0].L, bs[bs.length - 1].L));
  const T0 = bs[0].L - 0.42, T1 = bs[bs.length - 1].L + 0.34;
  for (let t = T0; t <= T1 + 1e-6; t += 1 / 15) {
    const x = fx(t), y = fy(t);
    P.push([t, Math.round((x - bk) * 10) / 10, Math.round(y * 10) / 10, 74 + 6 * Math.sin((t - T0) * 5), 0]);
    F2.push([t, x, y]);
  }
  return { T0, T1, x0: fx(T0) - bk, x1: fx(T1) - bk, y0: fy(T0), y1: fy(T1) };
}
function nsPlanStrafe(F, a, twice) {
  nsPlanSlots(F, a);
  const u = a.actor, t0 = a.t0, P = a.nsPath = [], FL = a.nsFloor = [], H = { x: u.x, y: u.y };
  const out = a.blows.filter(b => b.def.at < 3), back = a.blows.filter(b => b.def.at > 3);
  // the out pass right to left (the one furthest right first), the pass back left to right; times stay where they are
  const byX = (bs, d) => { const ts = bs.map(b => b.tgt).sort((p, q) => d * (p.x - q.x)); bs.forEach((b, i) => { b.tgt = ts[i]; }); };
  byX(out, -1); byX(back, 1);
  if (a.blows.length) a.target = a.blows[0].tgt;
  const add = (t, x, y, up, rel) => P.push([t, Math.round(x), Math.round(y), Math.round(up), rel ? 1 : 0]);
  add(t0, H.x, H.y, 0); add(t0 + 0.35, H.x, H.y, 0); add(t0 + 0.62, H.x + 26, H.y, 70); add(t0 + 0.9, H.x + 30, H.y - 6, 116);
  const A = nsPass(out, -1, nsBeakOff('nsfBreath'), P, FL);
  if (twice && back.length) {
    // round at the far side in one wide climbing turn, and the pass back the other way
    const B = nsPass(back, 1, nsBeakOff('nsfBreathR'), P, FL), mid = (A.T1 + B.T0) / 2, lo = Math.min(A.x1, B.x0) - 40;
    P.push([lerp(A.T1, mid, 0.5), lo + 10, lerp(A.y1, B.y0, 0.3) - 8, 90, 0], [mid, lo - 6, (A.y1 + B.y0) / 2 - 14, 120, 0], [lerp(mid, B.T0, 0.5), lo + 10, lerp(A.y1, B.y0, 0.7) - 8, 90, 0]);
    add(0.4, H.x - 40, H.y, 46, 1); add(0.62, H.x - 10, H.y, 0, 1); add(0.9, H.x + 8, H.y, 0, 1); add(9, H.x, H.y, 0, 1);
  } else {
    const lo = A.x1 - 50;
    add(0.2, lo, A.y1 - 6, 76, 1); add(0.45, lo - 10, A.y1 - 14, 104, 1); add(0.9, lerp(lo, H.x, 0.4), H.y - 12, 112, 1);
    add(1.4, H.x - 40, H.y, 56, 1); add(1.62, H.x - 12, H.y, 0, 1); add(1.9, H.x + 8, H.y, 0, 1); add(2.3, H.x, H.y, 0, 1); add(9, H.x, H.y, 0, 1);
  }
  P.sort((p, q) => (p[4] - q[4]) || (p[0] - q[0]));
  FL.sort((p, q) => p[0] - q[0]);
}
// Eye of the Storm: an orbit round the middle of the stage (wide enough to pass in front of them and behind), its spin
// growing every lap; each rake a dive out of the orbit onto the one it hits and back into it (eased, so she sweeps in
// and is flung out); up to the top over the middle one; the stoop. Sampled 30 times a second into her path.
function nsPlanFunnel(F, a) {
  const row = nsRow(F, a), mid = row[Math.floor((row.length - 1) / 2)] || a.target, rest = row.filter(q => q !== mid);
  a.blows = a.blows.filter(b => (b.def.slot == null || b.def.slot < row.length) && (b.def.fin == null || b.def.fin <= rest.length));
  a.blows.forEach((b, i) => { b.i = i; b.tgt = b.def.slot != null ? row[b.def.slot] : b.def.fin === 0 ? mid : rest[b.def.fin - 1]; });
  if (a.blows.length) a.target = a.blows[0].tgt;
  const u = a.actor, t0 = a.t0, P = a.nsPath = [], H = { x: u.x, y: u.y };
  const cy = row.reduce((s2, q) => s2 + q.y, 0) / Math.max(1, row.length), CX = 320, RX = 262, RY = 58;
  const rakes = a.blows.filter(b => b.def.slot != null), fin = a.blows.find(b => b.def.fin === 0);
  const S0 = t0 + 0.9, th = T => { const s2 = Math.max(0, T - S0); return Math.PI * 0.5 + 1.5 * s2 + 0.42 * s2 * s2; };          // (counter-clockwise from in front of them, faster each lap)
  const orbit = T => { const q = th(T); return [CX + RX * Math.cos(q), cy - 6 + RY * Math.sin(q), 96 + 22 * Math.sin(2 * q)]; };
  const bump = (T, L, w0, w1) => T < L - w0 || T > L + w1 ? 0 : T <= L ? smooth((T - (L - w0)) / w0) : 1 - smooth((T - L) / w1);
  const L1 = fin ? fin.L : t0 + 5.5, M = fin ? fin.tgt : mid, top = [M.x + 30, M.y - 8, 188];
  for (let T = t0; T <= L1 + 1e-6; T += 1 / 30) {
    let [x, y, up] = orbit(T);
    // off the ground into the spin
    const k0 = smooth((T - t0 - 0.45) / 0.75); x = lerp(H.x, x, k0); y = lerp(H.y, y, k0); up = lerp(0, up, k0);
    // the rakes: in at her from her side of the orbit, low across them, out again
    for (const b of rakes) {
      const w = bump(T, b.L, 0.36, 0.34); if (!w) continue;
      const sd = Math.sign(orbit(b.L)[0] - b.tgt.x) || 1;
      x = lerp(x, b.tgt.x + sd * 26, w); y = lerp(y, b.tgt.y + 2, w); up = lerp(up, 12, w);
    }
    // up to the top of the funnel over the middle one, a breath there, and the stoop (falling faster and faster)
    if (fin) {
      const kc = smooth((T - (L1 - 1.05)) / 0.5); x = lerp(x, top[0], kc); y = lerp(y, top[1], kc); up = lerp(up, top[2], kc);
      if (T > L1 - 0.4) { const kd = Math.pow((T - (L1 - 0.4)) / 0.4, 2.2); x = lerp(top[0], M.x + 22, kd); y = lerp(top[1], M.y, kd); up = lerp(top[2], 0, kd); }
    }
    P.push([T, Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(up * 10) / 10, 0]);
  }
  const add = (t, x, y, up) => P.push([t, Math.round(x), Math.round(y), Math.round(up), 1]);
  add(0.45, M.x + 22, M.y, 0); add(0.8, M.x + 22, M.y, 0); add(1.1, lerp(M.x, H.x, 0.6), lerp(M.y, H.y, 0.6), 70); add(1.45, H.x, H.y, 0); add(9, H.x, H.y, 0);
}
// Last Flight: the scream at home; a rising spiral over the party (1.75 turns, narrowing as it climbs); a hover over
// them while she calls the storm down (a small kick up as each bolt leaves her); across to over the one she picked;
// one straight stoop, slow off the top and faster all the way down; then she lies where she landed and drags herself
// home. The blows on the party go to each of them in turn (left to right as they stand); the last to the one picked.
const NS_LAND = 16;          // where she comes down: just behind the one she picked, so her talons and chest land on them
function nsPlanLast(F, a, again) {
  const u = a.actor, t0 = a.t0, T = a.nsPick = a.nsPick || a.target, P = a.nsPath = [], H = { x: u.x, y: u.y };
  const row = F.living('hero').filter(h => !h.off).sort((p, q) => p.x - q.x);
  if (!again) {          // (again: the one she picked changed after the calls began; only her path is planned anew)
    a.blows = a.blows.filter(b => b.def.call == null || b.def.call < row.length);
    a.blows.forEach((b, i) => { b.i = i; b.tgt = b.def.call != null ? row[b.def.call] : T; });
    a.target = a.blows.length ? a.blows[0].tgt : T;
  }
  const fin = a.blows.find(b => b.def.fin === 0), L = fin ? fin.L : t0 + 9.0, calls = a.blows.filter(b => b.def.call != null);
  const mx = row.reduce((s2, q) => s2 + q.x, 0) / Math.max(1, row.length), my = row.reduce((s2, q) => s2 + q.y, 0) / Math.max(1, row.length);
  const cx = clamp(mx + 70, 150, 490), C = [cx, my - 8, 104], top = [T.x + 58, T.y - 6, 104], land = [T.x + NS_LAND, T.y];
  const qEnd = -Math.PI * 0.1 + Math.PI * 3.5, E = [cx + 34 * Math.cos(qEnd), my - 10];
  for (let t = t0; t <= L + 1e-6; t += 1 / 30) {
    const s = t - t0;
    let x = H.x, y = H.y, up = 0;
    if (s > 1.85 && s <= 3.6) {
      const k = (s - 1.85) / 1.75, q = -Math.PI * 0.1 + k * Math.PI * 3.5, Rr = lerp(150, 34, smooth(k));
      x = cx + Rr * Math.cos(q); y = my - 10 + 46 * (1 - k) * Math.sin(q); up = 104 * Math.pow(smooth(k), 0.8);
      const k0 = smooth((s - 1.85) / 0.35); x = lerp(H.x, x, k0); y = lerp(H.y, y, k0);
    }
    if (s > 3.6) {
      const k = smooth((s - 3.6) / 0.4); x = lerp(E[0], C[0], k); y = lerp(E[1], C[1], k); up = C[2] + 4 * Math.sin(s * 5);
      for (const b of calls) { const d = t - b.L; if (d > -0.05 && d < 0.4) up += 8 * Math.sin(Math.PI * (d + 0.05) / 0.45); }
      const kc = smooth((t - (L - 2.7)) / 0.7); x = lerp(x, top[0], kc); y = lerp(y, top[1], kc); up = lerp(up, top[2] + 3 * Math.sin(s * 9), kc);
    }
    if (t > L - 0.6) { const kd = Math.pow((t - (L - 0.6)) / 0.6, 1.7); x = lerp(top[0], land[0], kd); y = lerp(top[1], land[1], kd); up = lerp(top[2], 0, kd); }
    P.push([t, Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(up * 10) / 10, 0]);
  }
  const add = (t2, x, y, up2) => P.push([t2, Math.round(x), Math.round(y), Math.round(up2), 1]);
  add(0, land[0], land[1], 0); add(1.25, land[0], land[1], 0); add(1.55, lerp(land[0], H.x, 0.35), lerp(land[1], H.y, 0.35), 0); add(2.0, H.x, H.y, 0); add(9, H.x, H.y, 0);
}
// a blow on the one she picked, and smaller ones on the two beside them (none, if they stand alone)
function nsPlanToss(F, a) {
  const row = nsRow(F, a), i = Math.max(0, row.indexOf(a.target)), side = [row[i - 1], row[i + 1]].filter(Boolean);
  if (side.length < 2 && row.length > 2) for (const q of row) if (q !== a.target && !side.includes(q) && side.length < 2) side.push(q);
  a.blows = a.blows.filter(b => !b.def.side || b.def.side <= side.length);
  a.blows.forEach((b, k) => { b.i = k; b.tgt = b.def.side ? side[b.def.side - 1] : a.target; });
  a.nsMain = a.target;          // (she stays where she struck the first: the blows beside them are the floor cracking, not her moving)
}
// the way back home after a strike up close: a downstroke off them, an upstroke in the air, landing, settling
const NS_BACK = [[0.3, 'nwHome', 0.3, 'out'], [0.62, 'npLand', 0.3, 'in'], [1.05, 'home', 0.42, 'out']];
// up and out of the top of the stage (Thunder Wall goes back as she climbs; Reckoning straight up)
// (2026-12-11, the user: the fly-up looked tacky) a deep crouch, a spring on one huge downstroke, two more beats you watch
// her climb on, then wings half shut and up through the cloud
const NS_CLIMB = [[0.68, 'nwlUp1', 0.18], [0.82, 'nwlDn1', 0.14, 'in'], [1.0, 'nwlUp2', 0.18], [1.14, 'nwlDn2', 0.14, 'in'], [1.4, 'nwlClimb', 0.26, 'out']];
const NS_UP = [[0.35, 'nwlCrouch', 0.35, 'out'], [0.5, 'nwlLeap', 0.15, 'out']].concat(NS_CLIMB, [[1.7, 'nwlGone', 0.3, 'in']]);
// Reckoning: no circling, no cloud: two beats straight up to hang at the top of the sky, screaming, then over and down
const NS_UPR = [[0.3, 'nrCrouch', 0.3, 'out'], [0.45, 'nrLeap', 0.15, 'out'], [0.62, 'nrClimb', 0.17], [1.0, 'nrApex', 0.38, 'out'], [1.4, 'nrApex2', 0.35], [1.72, 'nrAim', 0.3, 'out']];
// The Storm Comes Down: three passes of beats, one on each of them a pass
const NS_STORM_BLOWS = [];
for (let p = 0; p < 3; p++) for (let s = 0; s < 3; s++) NS_STORM_BLOWS.push({ at: +(1.6 + p * 1.4 + s * 0.45).toFixed(2), slot: s, input: 'guard', wt: 9, str: 0.55, wind: -0.3, sfx: 'hnPour',
  keys: [[-0.08, 'nsrUp', 0.17, 'out'], [0, 'nsrPull', 0.08, 'in']] });          // (a hard yank each beat, up on it and down with her whole body; room after the last for a late press)

Object.assign(MOVES, {
  hnPounce: {
    name: 'Pounce', who: 'hunter', lagOff: ['neck', 'look'], reach: 34, delay: 1.1,
    lead: [[0.3, 'npCoil', 0.3, 'out'], [0.52, 'npCoil2', 0.22], [0.76, 'npLeap', 0.24, 'out']],
    blows: [
      { at: 1.0, input: 'guard', wt: 7, str: 0.7, wind: -0.3, sfx: 'nmTalon', body: true,
        keys: [[-0.1, 'npReach', 0.14], [0, 'npTalon', 0.1, 'in']] },
      { at: 1.42, input: 'guard', wt: 8, str: 0.8, wind: -0.3, sfx: 'nmBeak', body: true,
        keys: [[-0.12, 'npRaise', 0.14, 'out'], [0, 'npBeak', 0.08, 'in'], [0.16, 'npBeakF', 0.16, 'out']] },
    ],
    tail: [[0.38, 'npPush', 0.22, 'out'], [0.66, 'npAway', 0.28], [0.94, 'npLand', 0.28, 'in'], [1.36, 'home', 0.42, 'out']], end: 1.4,
  },
  hnWing: {
    name: 'Wing Smash', who: 'hunter', reach: 72, nsFollow: 'nwBack', planted: true, delay: 1.2,          // (2026-12-11: on one of them, the user: "fewer team attacks")
    lead: [[0.34, 'nwBound', 0.34, 'out'], [0.6, 'nwPlant', 0.26, 'in'], [0.98, 'nwRear', 0.38, 'out'], [1.22, 'nwRear2', 0.24]],
    blows: [
      { at: 1.36, input: 'guard', wt: 9, str: 1.15, wind: -0.36, sfx: 'nmWing', body: true, keys: [[0, 'nwSweep', 0.14, 'in'], [0.17, 'nwSweep2', 0.17], [0.34, 'nwPast', 0.17, 'out']] },
    ],
    tail: NS_BACK, end: 1.1,
  },
  hnTail: {
    name: 'Tail Hammer', who: 'hunter', lagOff: ['tailUp'], reach: 78, nsStay: true, noPlant: true, delay: 1.2,
    lead: [[0.3, 'ntHop', 0.3, 'out'], [0.55, 'ntLand', 0.25, 'in'], [0.7, 'ntTurn0', 0.15, 'out'], [0.86, 'ntTurnA', 0.16, 'in'], [0.89, 'ntTurnB', 0.03], [1.12, 'ntUp', 0.23, 'out'], [1.45, 'ntUp2', 0.33]],
    blows: [
      { at: 1.58, input: 'guard', wt: 11, str: 1.4, wind: -0.42, sfx: 'nmTail', body: true, keys: [[0, 'ntSlam', 0.12, 'in'], [0.12, 'ntSlamF', 0.12, 'out']] },
    ],
    tail: [[0.25, 'ntBackA', 0.25], [0.28, 'ntBackB', 0.03], [0.56, 'ntHome', 0.28, 'out'], [0.84, 'npLand', 0.28, 'in'], [1.25, 'home', 0.41, 'out']], end: 1.3,
  },
  hnToss: {
    name: 'Nest Toss', who: 'hunter', ranged: true, delay: 1.3, noStatic: true,
    lead: [[0.4, 'nsDip', 0.4, 'out'], [0.7, 'nsGrip', 0.3, 'in'], [1.06, 'nsHaul', 0.36, 'out'], [1.5, 'nsCock', 0.44]],
    blows: [
      { at: 2.2, input: 'guard', wt: 12, str: 1.4, wind: -0.4, sfx: 'hnTree', body: true, keys: [[-0.58, 'nsThrow', 0.12, 'in'], [-0.28, 'nsWatch', 0.3, 'out'], [0, 'nsWatch', 0.02], [0.2, 'neSettle', 0.14]] },
    ],
    tail: [[0.45, 'home', 0.45, 'out']], end: 0.5,
  },
  // ---- plan 39 (2026-12-11) ----
  // Draw the Storm: planted, wings spread, screaming at the cloud; a bolt strikes her crest (1.20) and runs down her neck
  // and wing ribs; the roar's blast of rain shoves each of them (1.75, 1.95, 2.15), row: light, and it pushes turns back.
  // She is charged for three of her turns.
  hnDraw: {
    name: 'Draw the Storm', who: 'hunter', ranged: true, delay: 1.1, el: NEST_EL, noStatic: true, nsRoar: 0.2,          // (2026-12-11: no hit; the roar only pushes their turns back)
    lead: [[0.26, 'ndPlant', 0.26, 'out'], [0.5, 'ndGather', 0.24], [0.78, 'ndScream', 0.28, 'out'], [1.12, 'ndScreamUp', 0.34], [1.2, 'ndStruck', 0.06, 'in'], [1.5, 'ndScream2', 0.3, 'out'], [1.75, 'ndRoar', 0.25, 'in'], [2.4, 'ndCharged', 0.5, 'out'], [3.0, 'home', 0.55]],
    blows: [], tail: [], end: 3.05,
  },
  // Storm Breath: reared, the neck coiled back as the glands in it light one by one, chest to jaw; the head snaps down
  // and a beam of lightning strikes the floor in front of the nearest (1.45), then rakes across the row as her head turns
  // (1.62, 1.86, 2.10). The floor stays scarred. Then her opening.
  hnBreath: {
    name: 'Storm Breath', who: 'hunter', ranged: true, spread: 'row', delay: 1.2, el: NEST_EL, plan: nsPlanSlots, nsFollow: 'nbRake3',
    lead: [[0.45, 'nbRear', 0.45, 'out'], [0.85, 'nbCoil', 0.4], [1.25, 'nbCoil2', 0.4], [1.42, 'nbSnap', 0.17, 'in']],
    blows: [
      { at: 1.62, slot: 0, input: 'guard', wt: 7, str: 0.2, mag: 0.75, wind: -0.3, sfx: 'nmZap', keys: [[0, 'nbRake1', 0.2], [0.43, 'nbRake2', 0.36]] },
      { at: 2.07, slot: 1, input: 'guard', wt: 6, str: 0.2, mag: 0.7, wind: -0.1, sfx: 'nmZap', keys: [[0, 'nbRake2', 0.01], [0.43, 'nbRake3', 0.36]] },
      { at: 2.52, slot: 2, input: 'guard', wt: 6, str: 0.2, mag: 0.7, wind: -0.1, sfx: 'nmZap', keys: [[0, 'nbRake3', 0.01]] },
    ],
    tail: [[0.55, 'nkPant', 0.45, 'out']], end: 0.6,
  },
  // Carry Off: low, launched at the one furthest back; her hind talons take them (1.00); two hard beats carry them up,
  // still on the stage; she rolls over and hurls them down into the floor (2.00), and drops down beside the crater.
  hnCarry: {
    name: 'Carry Off', who: 'hunter', reach: 26, delay: 1.2, nsFollow: 'ncDrop',
    aimAt: (F, u) => nsFurthest(F),
    lead: [[0.35, 'ncLow', 0.35, 'out'], [0.7, 'ncLaunch', 0.35, 'out'], [0.9, 'ncReach', 0.2]],
    blows: [
      { at: 1.0, input: 'guard', wt: 5, str: 0.4, wind: -0.3, sfx: 'nmTalon', body: true, nsGrab: true,
        keys: [[0, 'ncGrab', 0.1, 'in'], [0.25, 'ncUp1', 0.25, 'out'], [0.45, 'ncUp2', 0.2], [0.62, 'ncUp3', 0.17, 'in'], [0.8, 'ncRoll', 0.18]] },
      { at: 2.0, input: 'guard', wt: 10, str: 1.1, wind: -0.5, sfx: 'hnCrash', keys: [[0, 'ncHurl', 0.2, 'in']] },
    ],
    tail: [[0.6, 'npLand', 0.24, 'in'], [1.0, 'nwHome', 0.4, 'out'], [1.3, 'npLand', 0.3, 'in'], [1.7, 'home', 0.4, 'out']], end: 1.75,
  },
  // Strafing Run: a crouch and a leap up and back; she wheels and flies a low pass from right to left over them, breathing
  // a line of lightning down that rakes across each as she passes (1.30, 1.55, 1.80); at the far side she banks round and
  // comes back to land at home in a skid. Then her opening. (Her place and height: a path, js/foes/nest.js nsPathAt.)
  hnStrafe: {
    name: 'Strafing Run', who: 'hunter', ranged: true, spread: 'row', delay: 1.2, el: NEST_EL, plan: (F, a) => nsPlanStrafe(F, a, false), nsFollow: 'nsfGlide',
    lead: [[0.35, 'nsfCrouch', 0.35, 'out'], [0.62, 'nsfLeap', 0.27, 'out'], [0.9, 'nsfGlide', 0.28]],
    blows: [0, 1, 2].map(k => ({ at: [1.3, 1.8, 2.3][k], slot: k, input: 'guard', wt: 7, str: 0.3, mag: 0.6, wind: -0.2, sfx: 'nmZap',
      keys: k ? [[0, 'nsfBreath', 0.02]] : [[0, 'nsfBreath', 0.4]] })),
    tail: [[0.4, 'nsfBank', 0.3], [0.43, 'nsfBank2', 0.03], [0.9, 'nsfBack', 0.4, 'out'], [1.4, 'nsfBack', 0.5], [1.62, 'nsfSkid', 0.22, 'in'],
      [1.95, 'nsfTurn', 0.3, 'out'], [1.98, 'nsfTurn2', 0.03], [2.3, 'nkPant', 0.32, 'out']], end: 2.35,
  },
  // (charged: a second pass back the other way, breathing on them again, last one first)
  hnStrafe2: {
    name: 'Strafing Run', who: 'hunter', ranged: true, spread: 'row', delay: 1.2, el: NEST_EL, plan: (F, a) => nsPlanStrafe(F, a, true), nsFollow: 'nsfBreathR',
    lead: [[0.35, 'nsfCrouch', 0.35, 'out'], [0.62, 'nsfLeap', 0.27, 'out'], [0.9, 'nsfGlide', 0.28]],
    blows: [0, 1, 2].map(k => ({ at: [1.3, 1.8, 2.3][k], slot: k, input: 'guard', wt: 7, str: 0.3, mag: 0.6, wind: -0.2, sfx: 'nmZap',
      keys: k === 0 ? [[0, 'nsfBreath', 0.4]] : k === 1 ? [[0, 'nsfBreath', 0.02]] : [[0, 'nsfBreath', 0.02], [0.32, 'nsfBank', 0.3], [0.35, 'nsfBank2', 0.03], [0.85, 'nsfBreathR', 0.45, 'out']] }))
      .concat([2, 1, 0].map((k, i) => ({ at: [3.7, 4.2, 4.7][i], slot: k, input: 'guard', wt: 6, str: 0.3, mag: 0.6, wind: -0.2, sfx: 'nmZap', keys: [[0, 'nsfBreathR', 0.02]] }))),
    tail: [[0.4, 'nsfBack', 0.4], [0.62, 'nsfSkid', 0.22, 'in'], [0.95, 'nsfTurn', 0.3, 'out'], [0.98, 'nsfTurn2', 0.03], [1.3, 'nkPant', 0.32, 'out']], end: 1.35,
  },
  // Eye of the Storm (at half health, then every fifth turn; always charged). (2026-12-11, the user: "funnel should be
  // more crazy like with the boss moving, like sped up a bit? going with the funnel?") She rises and the storm turns
  // into a funnel round the stage, and she rides its spin: orbits round the whole stage, in front of them and behind,
  // faster every lap, banked hard into it with her wings swept. Three times she dives out of the orbit and rakes one of
  // them (2.50, 3.50, 4.30), her head turned to them first, and is flung back into the spin. Then up to the top of the
  // funnel, struck, and down in one lightning-wrapped stoop into the middle one (5.50); the cracks run out to the others
  // (only to look at) and the funnel blows out. Then her opening. A dive. (The path: nsPlanFunnel.)
  hnFunnel: {
    name: 'Eye of the Storm', who: 'hunter', ranged: true, spread: 'row', delay: 1.4, el: NEST_EL, noStatic: true, banner: true, plan: nsPlanFunnel, nsFollow: 'nfHit',
    lead: [[0.4, 'ndPlant', 0.4, 'out'], [0.7, 'nsfLeap', 0.3, 'out'], [1.1, 'nfRise', 0.4], [1.5, 'nfBank', 0.4]],
    blows: [0, 1, 2].map(k => ({ at: [2.5, 3.5, 4.3][k], slot: k, input: 'guard', wt: 6, str: 0.6, wind: -0.3, sfx: 'nmTalon', body: true,
      keys: [[-0.3, 'nfBank', 0.2], [0, 'nfRake', 0.16, 'in'], [0.28, 'nfBank', 0.28, 'out']] }))
      .concat([
        { at: 5.5, fin: 0, input: 'guard', wt: 10, str: 1.3, wind: -0.6, sfx: 'huLand', body: true,
          keys: [[-0.6, 'nfRise', 0.3], [-0.36, 'nfStoop', 0.24, 'out'], [-0.05, 'nfStoop', 0.3, 'in'], [-0.02, 'nfFlare', 0.03], [0, 'nfHit', 0.02, 'in']] },
      ]),
    tail: [[0.45, 'nkPant', 0.45, 'out'], [1.1, 'nwHome', 0.4, 'out'], [1.45, 'npLand', 0.3, 'in'], [1.9, 'nkPant', 0.4, 'out']], end: 1.95,
  },
  hnMark: {
    name: 'The Marked One', who: 'hunter', ranged: true, delay: 0.8,
    aimAt: (F, u) => nsMarkWho(F, u),
    lead: [[0.28, 'nmGlare', 0.28, 'out'], [0.6, 'nmToss', 0.3, 'out'], [0.78, 'nmGlareLow', 0.16, 'in'], [1.4, 'nmGlare2', 0.55], [1.85, 'home', 0.45, 'out']],
    blows: [], tail: [], end: 1.9,
  },
  hnReck: {
    name: 'Reckoning', who: 'hunter', reach: 22, nsFollow: 'nwlRise', delay: 1.3, noStatic: true,
    aimAt: (F, u) => (F.nest && F.nest.marked && !F.nest.marked.down && F.units.includes(F.nest.marked) ? F.nest.marked : null),
    lead: NS_UPR,
    blows: [
      { at: 2.2, input: 'guard', wt: 13, str: 1.4, wind: -0.62, sfx: 'huLand', body: true,
        keys: [[-0.3, 'nrTip', 0.15, 'out'], [-0.05, 'nrDrop', 0.2, 'in'], [-0.02, 'nrFlare', 0.03, 'out'], [0, 'nrHit', 0.02, 'in']] },
    ],
    tail: [[0.35, 'nwlRise', 0.35, 'out']].concat(NS_BACK.map(k => [k[0] + 0.35, k[1], k[2], k[3]])), end: 1.45,
  },
  hnReckMiss: {
    name: 'Reckoning', who: 'hunter', reach: 22, delay: 1.3,
    aimAt: (F, u) => { const N = F.nest, q = N && N.marked && F.units[N.marked.id]; return q && q.side === 'hero' && !q.down ? q : null; },
    lead: NS_UPR.concat([[2.05, 'nrTip', 0.15, 'out'], [2.15, 'nrDrop', 0.1, 'in'], [2.22, 'nkCrash', 0.07, 'in'], [2.55, 'nkKnocked', 0.33, 'out'], [3.05, 'nkCrawl', 0.5], [3.5, 'nkGround', 0.45, 'out']]),
    blows: [], tail: [], end: 3.55,
  },
  hnStorm: {
    name: 'The Storm Comes Down', who: 'hunter', nsFollow: 'nsrEnd', ranged: true, delay: 1, el: NEST_EL, noStatic: true, plan: nsPlanSlots,
    lead: [[0.4, 'nsrRise', 0.4, 'out'], [1.1, 'nsrUp', 0.7, 'out']],
    blows: NS_STORM_BLOWS,
    tail: [[0.6, 'nsrEnd', 0.5], [1.15, 'npLand', 0.4, 'in'], [1.6, 'home', 0.45, 'out']], end: 1.65,
  },
  // Last Flight (below a fifth of her health, once): her ultimate. (2026-12-11, the user: "last could look much
  // cooler", then "i think there should be more to last. its the ultimate right?") In five parts, about 10.7 s:
  //  1. She screams and the storm answers: the stage goes dark and violet, the rain stops dead in the air (0.75).
  //  2. A rising spiral up through the storm; the sky splits open over her (1.9-3.6).
  //  3. Hanging over them, she calls the storm down on each of them in turn, a bolt forking off her body: her head
  //     turns to the one, a sign crackles on the ground under them, her wing goes up, and down it comes (4.30, 5.15,
  //     6.00). The only blows on the party, 0.85 s apart.
  //  4. Over the one she picked she pulls the storm into herself: bolt after bolt strikes her until she is blinding,
  //     wings spread to their full width, the camera in on her; two heartbeats, then silence.
  //  5. One stoop onto that one (9.00), wrapped in lightning, afterimages behind: the biggest blow of the fight. The
  //     floor erupts. She lies spent while the storm breaks and the light comes back: her opening.
  // Her path: nsPlanLast; her effects: the end of js/foes/nest.js.
  hnLast: {
    name: 'Last Flight', who: 'hunter', ranged: true, reach: 22, el: NEST_EL, nsFollow: 'nlxDrive', noPlant: true, noStatic: true, delay: 1.5, ult: true, banner: true, plan: (F, a) => nsPlanLast(F, a),
    lead: [[0.3, 'nwlCrouch', 0.3, 'out'], [0.8, 'nlxRoar', 0.4, 'out'], [1.5, 'nlxRoar2', 0.5], [1.75, 'nwlCrouch', 0.2, 'out'], [1.9, 'nlxLeap', 0.15, 'out'],
      [2.2, 'nlxClimb', 0.3], [2.7, 'nlxClimb2', 0.5], [3.2, 'nlxClimb', 0.5], [3.6, 'nlxHang', 0.4, 'out']],
    blows: [0, 1, 2].map(k => ({ at: [4.3, 5.15, 6.0][k], call: k, input: 'guard', wt: 6, str: 0.5, wind: -0.2, sfx: 'nmZap',
      keys: [[-0.45, 'nlxEye', 0.1], [-0.15, 'nlxCall', 0.3], [0, 'nlxCast', 0.15, 'in'], [0.3, 'nlxHang', 0.3, 'out']] }))
      .concat([
        { at: 9.0, fin: 0, input: 'guard', wt: 13, str: 2.0, wind: -0.7, sfx: 'huLand', body: true,
          keys: [[-2.4, 'nlxGather', 0.3, 'out'], [-1.9, 'nlxGather2', 0.5], [-1.5, 'nlxGather', 0.4], [-1.15, 'nlxSpread', 0.35, 'out'],
            [-0.85, 'nlxSpot', 0.3, 'out'], [-0.62, 'nlxTip', 0.2, 'out'], [-0.35, 'nlxStoop', 0.27], [-0.1, 'nlxStoop2', 0.25, 'in'], [0, 'nlxHit', 0.1, 'in']] },
      ]),
    // (2026-12-11, "less stuttery as it crashes into the player") no braking flare on contact: she drives straight on into
    // the ground, eased, while the crater blooms, and only then lies spent
    tail: [[0.9, 'nkGround', 0.5, 'out'], [1.25, 'nkGround', 0.35], [1.55, 'nkCrawl', 0.3], [1.95, 'home', 0.4, 'out']], end: 2.0,
  },
});

// (2026-12-11, animation pass) every strike of her body overshoots and settles: a pose a third further on than the
// strike went (from the pose before it), its feathers ruffled and its crest up, 0.07 s after contact; whatever came next
// starts from there. Made here from her own poses (NM_POSES), named <pose>_o. The parts that land (talons, feet) keep
// their place: only the body, neck, head, wings and tail carry on.
const NS_OVER = ['lean', 'neck', 'look', 'crouch', 'wing', 'wingF', 'tailA', 'tailUp', 'bx', 'spread', 'hyaw'];
for (const id in MOVES) {
  const m = MOVES[id]; if (!/^hn/.test(id) || typeof NM_POSES === 'undefined') continue;          // (the art isn't loaded in the headless checks)
  m.blows.forEach((b, bi) => {
    if (!b.body) return;
    const ks = b.keys, ci = ks.findIndex(q => q[0] === 0); if (ci < 0) return;
    const prev = ci > 0 ? ks[ci - 1][1] : bi > 0 ? m.blows[bi - 1].keys.slice(-1)[0][1] : (m.lead || []).length ? m.lead[m.lead.length - 1][1] : 'home';
    const X = NM_POSES[ks[ci][1]], W = NM_POSES[prev]; if (!X || !W) return;
    const on = ks[ci][1] + '_o';
    if (!NM_POSES[on]) { const O = Object.assign({}, X); for (const c of NS_OVER) O[c] = X[c] + (X[c] - W[c]) * 0.3; O.ruf = 1; O.crest = Math.min(1, (X.crest || 0) + 0.4); NM_POSES[on] = O; }
    const nb = m.blows[bi + 1]; if (nb && (nb.at - b.at < 0.3 || nb.at + nb.keys[0][0] - nb.keys[0][2] - b.at < 0.14)) return;          // (no room, or mid-sweep)          // (no room before the next blow)
    const nx = ks[ci + 1];
    ks.splice(ci + 1, 0, [0.07, on, 0.07, 'out']);
    if (nx && nx[0] - nx[2] < 0.07) { if (nx[0] > 0.14) nx[2] = nx[0] - 0.07; else { nx[2] = Math.max(0.08, nx[2]); nx[0] = 0.07 + nx[2]; } }
  });
}

// The engine lays a move's tail down only once its last blow is judged, about a third of a second after it lands; a tail
// meant to be under way by then would jump in part done. So each of her moves follows through slowly over that time (its
// last blow's last key arrives no sooner) and its tail starts after it. m.nsShift: how much later her tail starts for it
// (nest.js times her landings from it)
const NS_JUDGED = 0.36;
for (const id in MOVES) {
  const m = MOVES[id]; if (!/^hn/.test(id) || !m.blows.length) continue;
  const b = m.blows[m.blows.length - 1], ks = b.keys, kl = ks[ks.length - 1];
  // (a landing key stays where it is: what follows it is m.nsFollow, or the same pose held)
  if (/_o$/.test(kl[1])) ks.push([NS_JUDGED, m.nsFollow || ks[ks.length - 2][1], NS_JUDGED - kl[0], 'out']);          // (an overshoot settles back)
  else if (kl[0] === 0) ks.push([NS_JUDGED, m.nsFollow || kl[1], NS_JUDGED, 'out']);
  else if (kl[0] < NS_JUDGED) ks[ks.length - 1] = [NS_JUDGED, kl[1], kl[2] + NS_JUDGED - kl[0], kl[3] || 'out'];
  const T = m.tail; if (!T.length) continue;
  const d = Math.max(0, NS_JUDGED - (T[0][0] - T[0][2]));
  if (d) { m.tail = T.map(q => [q[0] + d].concat(q.slice(1))); m.end += d; m.nsShift = d; }
}

// ---------------------------------------------------------------- the kit
// who hurt her most since her last turn (none: whoever is nearest)
function nsMarkWho(F, u) {
  const H = u.mem.hurt || {}, hs = F.living('hero').filter(h => !h.off);
  let best = null, bv = 0;
  for (const h of hs) if ((H[h.id] || 0) > bv) { bv = H[h.id]; best = h; }
  return best || hs.slice().sort((p, q) => q.x - p.x)[0] || null;
}
function nestAi(F, u) {
  const N = F.nest || {}, m = u.mem, half = u.hp <= u.hpMax * 0.5;
  const done = id => { m.sinceParty = NEST_PARTY.has(id) ? 0 : (m.sinceParty == null ? 3 : m.sinceParty + 1); m.prev = id; m.n = (m.n || 0) + 1; if (NEST_BIG.has(id)) m.prevBig = true; else if (id !== 'hnMark') m.prevBig = false; return id; };
  const pick = L => { const party = (m.sinceParty == null ? 3 : m.sinceParty) >= 3; let id = aiMix(F, u, L.filter(q => q !== m.prev && !(m.prevBig && NEST_BIG.has(q)) && (party || !NEST_PARTY.has(q)))); if (!id || id === m.prev) id = m.prev === 'hnPounce' ? 'hnTail' : 'hnPounce'; return id; };
  // stage 1: the storm comes down on her seventh turn; until then her moves up close, the tree and her breath
  if (N.stage === 1) {
    if ((N.n || 0) + 1 >= NEST_STORM_AT) return done('hnStorm');
    if (!m.n) return done(aiMix(F, u, ['hnPounce', 'hnWing']));
    return done(pick(['hnPounce', 'hnWing', 'hnTail', 'hnToss', 'hnBreath', 'hnPounce', 'hnCarry']));
  }
  // stage 2: Reckoning on the one she marked last turn (or a dive on nothing, if they were swapped out)
  if (N.marked) {
    const mk = N.marked, here = F.units.includes(mk) && !mk.down;
    const id = here ? 'hnReck' : F.units[mk.id] && !F.units[mk.id].down ? 'hnReckMiss' : null;
    if (!here) N.missed = id === 'hnReckMiss';
    if (id) return done(id);
    N.marked = null;
  }
  if (!m.lastFlown && u.hp <= u.hpMax * 0.2) { m.lastFlown = true; return done('hnLast'); }
  // (plan 39) Eye of the Storm at half health, and every fifth turn of hers after
  m.sinceEye = (m.sinceEye || 0) + 1;
  if (half && (!m.eyed || (m.sinceEye >= 5 && (m.sinceParty == null ? 3 : m.sinceParty) >= 3)) && m.prev !== 'hnFunnel') { m.eyed = true; m.sinceEye = 0; return done('hnFunnel'); }
  if (!m.n2) { m.n2 = 1; return done(aiMix(F, u, ['hnPounce', 'hnWing'])); }
  // Draw the Storm when she isn't charged: about every fourth turn, sooner below half
  m.sinceDraw = (m.sinceDraw || 0) + 1;
  if (!(N.charge > 0) && m.sinceDraw >= (half ? 2 : 3) && m.prev !== 'hnDraw') { m.sinceDraw = 0; return done('hnDraw'); }
  m.sinceMark = (m.sinceMark || 0) + 1;
  if (m.sinceMark >= 5 && Object.keys(m.hurt || {}).length) { m.sinceMark = 0; return done('hnMark'); }
  let id = pick(['hnPounce', 'hnWing', 'hnTail', 'hnToss', 'hnCarry', 'hnBreath', 'hnStrafe', 'hnBreath', 'hnStrafe', 'hnCarry']);
  if (id === 'hnStrafe' && N.charge > 0) id = 'hnStrafe2';
  return done(id);
}
KITS.hunterNest = { name: 'The Hunter', art: 'nestMother', boss: true, nest: true, hp: 19000, stats: { str: 62, mag: 96, def: 18, res: 24, spd: 30, eva: 15 }, stagger: 60,
  weak: ['storm'], resist: ['frost'],
  moves: ['hnPounce', 'hnWing', 'hnTail', 'hnToss', 'hnBreath', 'hnCarry', 'hnDraw', 'hnStrafe', 'hnStrafe2', 'hnFunnel', 'hnMark', 'hnReck', 'hnReckMiss', 'hnStorm', 'hnLast'],
  ai: nestAi };

// (plan 39) her Storm Charge: N.charge, her turns of it left; her blows a share stronger while it lasts
function nsCharge(F, n) {
  const N = F.nest; if (!N) return;
  N.charge = Math.max(0, n);
  const k = N.charge > 0 ? NEST_CHARGED : 1;
  if (N.stage === 2) { N.u.st.str = Math.round(N.base.str * k); N.u.st.mag = Math.round(N.base.mag * k); }
  if (!N.charge) fightEmit(F, 'nsUncharged', { unit: N.u });
}
// ---------------------------------------------------------------- the fight's rules
// F.nest = { u: her, stage, n: her turns in stage 1, marked, fall: the scripted fall while it plays, word: the ember
// speaks in it (the first time), charge: her turns of Storm Charge left (plan 39), clear: Last Flight tore the cloud }
if (!makeFight.nest) {
  const mf0 = makeFight;
  makeFight = function (def, o = {}) {
    const F = mf0(def, o), u = F.units.find(q => KITS[q.kind] && KITS[q.kind].nest);
    if (!u) return F;
    const B = typeof Bank !== 'undefined' && Bank.story ? Bank.story : {};
    F.nest = { u, stage: def.nestStage || o.nestStage || 1, n: 0, marked: null, fall: null, charge: 0, word: !B.nestWord && !o.nestQuiet, base: { str: u.st.str, mag: u.st.mag } };
    if (def.nestCharged) nsCharge(F, 9);          // (test fight nest2c: charged from the start)
    if (F.nest.stage === 1) {
      u.minHp = Math.round(u.hpMax * NEST_FLOOR);
      // (a fall that is meant to happen doesn't use up Second Wind or the Last Ember)
      F.nest.keep = { lastStand: F.mods.lastStand, lastEmber: F.mods.lastEmber };
      F.mods.lastStand = 0; F.mods.lastEmber = 0;
    }
    return F;
  };
  makeFight.nest = true;
}
// who hurt her, since her last turn (for The Marked One)
if (!fightHurt.nest) {
  const fh0 = fightHurt;
  fightHurt = function (F, u, dmg) {
    const N = F.nest;
    // (plan 39) panting after a big move: a hit on her does more and shakes her harder
    if (N && u === N.u && dmg > 0 && u.nsOpen && F.act && F.act.actor && F.act.actor.side === 'hero') { dmg = Math.round(dmg * NEST_OPEN); if (u.stagMax && !u.broken) u.stag = Math.min(u.stagMax - 1, (u.stag || 0) + u.stagMax * 0.08); }
    if (N && u === N.u && dmg > 0 && F.act && F.act.actor && F.act.actor.side === 'hero') { const H = u.mem.hurt = u.mem.hurt || {}, id = F.act.actor.id; H[id] = (H[id] || 0) + Math.min(dmg, Math.max(0, u.hp - (u.minHp || 0))); }
    return fh0(F, u, dmg);
  };
  fightHurt.nest = true;
}
// a Kindled perfect block of a dive brings her down; Eye Wall pushes turns back
if (!fightResolve.nest) {
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const N = F.nest, T = b.tgt || a.target;
    const out = fr0(F, a, b);
    // (2026-12-11) Last Flight: if the one she picked went down to a call, or off the stage, the engine aims the dive at
    // someone else; her flight over, the sign, the dive and the crater go with it (they were planned on the first one)
    if (a.id === 'hnLast') { const fb = a.blows.find(q => q.def.fin === 0); if (fb && fb.tgt && fb.tgt !== a.nsPick && F.t < fb.L - 2.7) { a.nsPick = fb.tgt; nsPlanLast(F, a, true); } }
    if (!N || a.actor !== N.u) return out;
    if (b.def.nsPush && T && !T.down && b.grade !== 'clean') { const p = fightPush(F, T, b.def.nsPush * (b.grade === 'good' ? 0.5 : 1)); if (p.n > 0) fightEmit(F, 'nsPushed', { tempo: p }); }
    if (N.stage === 2 && ((NEST_DIVES.has(a.id) && b.def.body) || a.nsCh) && b.def.input === 'guard' && b.grade === 'clean' && b.key === 'act' && T && T.kindled > 0 && !N.u.down && !a.nsGround) {
      a.nsGround = true; a.nsGroundT = b.L;
      const burst = N.charge > 0; nsCharge(F, 0);
      const u = N.u, forGood = a.id === 'hnLast';
      u.skip = Math.max(+u.skip || 0, 1); u.nsDown = true;
      fightAfflict(F, u, 'vuln', { n: forGood ? 99 : 2, by: T });
      if (forGood) N.downForGood = true;
      fightEmit(F, 'nsGround', { unit: u, by: T, forGood, burst });
    }
    return out;
  };
  fightResolve.nest = true;
}
// at the end of each of her moves: stage 1's growth and wind; the storm's end; her mark; a bad landing
if (!fightEndAction.nest) {
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const N = F.nest, a = F.act;
    if (!N || !a || a.actor !== N.u || N.u.down) return fe0(F);
    const u = N.u;
    if (a.id === 'hnStorm') {
      // whoever is still standing goes down under it
      const left = F.living('hero').filter(h => !h.off);
      for (const h of left) { h.hp = 0; h.down = true; h.kindled = 0; }
      if (left.length) fightEmit(F, 'nestCollapse', { units: left });
    }
    if (N.stage === 1 && a.id !== 'hnStorm') {
      N.n++;
      u.st.str = Math.round(N.base.str * (1 + NEST_GROW * N.n)); u.st.mag = Math.round(N.base.mag * (1 + NEST_GROW * N.n));
      const pushes = F.living('hero').filter(h => !h.off).map(h => fightPush(F, h, NEST_WIND)).filter(p => p.n > 0);
      fightEmit(F, 'nestWind', { pushes, n: N.n });
    }
    if (a.nsCh && a.id !== 'hnFunnel' && N.charge > 0) nsCharge(F, N.charge - 1);
    if (a.id === 'hnDraw' && !a.nsGround) { nsCharge(F, NEST_CHARGE); fightEmit(F, 'nsCharged', { unit: u }); }
    if (a.move.nsRoar) for (const h of F.living('hero')) if (!h.off) { const p = fightPush(F, h, a.move.nsRoar); if (p.n > 0) fightEmit(F, 'nsPushed', { tempo: p }); }
    if (a.id === 'hnLast') N.clear = true;
    if (a.id === 'hnMark') { N.marked = a.target; fightEmit(F, 'nsMarked', { unit: a.target, by: u }); }
    if (a.id === 'hnReck' || a.id === 'hnReckMiss') N.marked = null;
    if (a.id === 'hnReckMiss') { u.skip = Math.max(+u.skip || 0, 1); u.nsDown = true; fightAfflict(F, u, 'vuln', { n: 2, by: a.target }); fightEmit(F, 'nsGround', { unit: u, by: null, missed: true }); }
    const r = fe0(F);
    if (u.nsDown && u.skip && !u.down) u.stance = 'nkGround';
    else if (NEST_BIG.has(a.id) && !a.nsGround && !u.down) { u.nsOpen = true; u.stance = 'nkPant'; }
    if (!a.free) u.mem.hurt = {};          // (The Marked One counts from here)
    return r;
  };
  fightEndAction.nest = true;
}
// her getting up off the floor as her next move starts
if (!fightStart.nest) {
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const N = F.nest;
    if (N && actor === N.u && (actor.stance === 'nkGround' || actor.stance === 'nkPant')) { actor.stance = null; actor.nsDown = false; }
    if (N && actor === N.u) actor.nsOpen = false;
    const r = fs0(F, actor, moveId, target);
    // (plan 39) a move made while she is charged carries the storm in it (Eye of the Storm always does)
    if (N && actor === N.u && F.act && F.act.actor === actor) F.act.nsCh = N.stage === 2 && moveId !== 'hnDraw' && (N.charge > 0 || moveId === 'hnFunnel');
    return r;
  };
  fightStart.nest = true;
}

// ---------------------------------------------------------------- the fall (plan 15 section 4)
// Stage 1 lost: no "run over". The fight stands still in its own phase ('nestFall') while it plays, on the fight's clock:
//   0      the last of them is down. Rain, and the music stops.
//   2.4    (the first time) the ember speaks: one word.
//   then   each fighter's gauge fills where they lie, one after another, 0.7 s apart.
//   then   they get up Kindled, at half health. Stage 2: she is whole again, and her blows are back to where they began.
//   +2.6   the fight goes on, the party first. (The view shows the Kindle lesson as it does.)
const NEST_T = { word: 2.4, fill0: 4.8, fillQuiet: 1.6, gap: 0.7, rise: 0.5, on: 2.8 };
function nestFallStart(F) {
  const N = F.nest;
  F.over = null; F.phase = 'nestFall';
  for (let i = F.events.length - 1; i >= 0; i--) if (F.events[i].type === 'over') F.events.splice(i, 1);
  const who = F.units.filter(h => h.side === 'hero');
  const f0 = N.word ? NEST_T.fill0 : NEST_T.fillQuiet;
  N.fall = { t0: F.t, who, step: 0, fill: who.map((h, i) => f0 + i * NEST_T.gap), rise: f0 + who.length * NEST_T.gap + NEST_T.rise };
  N.fall.on = N.fall.rise + NEST_T.on;
  F.kindle = true;
  fightEmit(F, 'nestFall', { word: N.word });
}
function nestFallStep(F) {
  const N = F.nest, L = N.fall, s = F.t - L.t0;
  if (L.step === 0 && N.word && s >= NEST_T.word) { L.step = 1; fightEmit(F, 'nestWord', { unit: L.who[0], text: 'Brother.' }); }
  if (L.step < 1 && !N.word) L.step = 1;
  while (L.step >= 1 && L.step - 1 < L.who.length && s >= L.fill[L.step - 1]) {
    const h = L.who[L.step - 1]; h.kin = KINDLE_MAX;
    fightEmit(F, 'nestGauge', { unit: h, i: L.step - 1 });
    L.step++;
  }
  if (L.step === L.who.length + 1 && s >= L.rise) { L.step++; nestRise(F); }
  if (L.step === L.who.length + 2 && s >= L.on) {
    N.fall = null; F.phase = 'gap'; F.gapT = F.t + 0.1;
    fightEmit(F, 'nestStage2', { unit: N.u });
  }
}
function nestRise(F) {
  const N = F.nest, u = N.u, who = N.fall.who;
  who.forEach((h, i) => {
    h.down = false; h.hp = Math.max(1, Math.round(h.hpMax / 2)); h.fx = {}; h.stag = 0; h.haste = h.slow = 0; h.static = 0; h.off = false;
    h.kin = KINDLE_MAX; h.kindled = KINDLE_TURNS + 1; h.kinT = F.t;          // (their first turn counts it down to three)
    h.next = F.now + 0.01 * (i + 1);
  });
  for (const b of F.bench || []) b.kin = KINDLE_MAX;          // (the bench kindles as they come on)
  F.stats.kindles = (F.stats.kindles || 0) + who.length;
  fightEmit(F, 'nestRise', { units: who.slice() });
  who.forEach((h, i) => fightEmit(F, 'kindle', { unit: h, t: F.t + 0.55 + i * 0.5, nest: true, first: i === 0 }));
  // stage 2: she is whole, her blows back where they started, and nothing left on her
  N.stage = 2; u.minHp = 0; u.hp = u.hpMax; u.st.str = N.base.str; u.st.mag = N.base.mag;
  u.fx = {}; u.stag = 0; u.broken = false; u.skip = false; u.static = 0; u.lockGuard = 0; u.stance = null; u.off = false;
  u.mem.hurt = {}; u.mem.sinceMark = 0; u.mem.n = 0; N.charge = 0;
  u.next = F.now + (100 / u.spd) * 0.9;
  if (N.keep) { F.mods.lastStand = N.keep.lastStand; F.mods.lastEmber = N.keep.lastEmber; }
  if (typeof Bank !== 'undefined' && Bank.story) { Bank.story.kindle = true; if (N.word) Bank.story.nestWord = true; Bank.story.nestFalls = (Bank.story.nestFalls || 0) + 1; if (Bank.save) Bank.save(); }
}
if (!fightUpdate.nest) {
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const N = F.nest;
    if (N && N.fall) { nestFallStep(F); return; }
    fu0(F);
    if (N && N.stage === 1 && F.over === 'lost') nestFallStart(F);
  };
  fightUpdate.nest = true;
}

// test fights (tools/film.html fight=nest, nest2): the party of five as area 2 has it, three on the stage
const NS_PARTY = () => withParty({ name: 'The Hunter\'s Nest', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'hunterNest', x: 486, y: FIGHT_Y }], field: 'nest' },
  [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
Object.defineProperty(FIGHTS, 'nest', { get: () => Object.assign(NS_PARTY(), { rule: 'static', area: 2, act: 2 }), enumerable: true, configurable: true });
Object.defineProperty(FIGHTS, 'nest2', { get: () => Object.assign(NS_PARTY(), { rule: 'static', area: 2, act: 2, nestStage: 2 }), enumerable: true, configurable: true });
Object.defineProperty(FIGHTS, 'nest2c', { get: () => Object.assign(NS_PARTY(), { rule: 'static', area: 2, act: 2, nestStage: 2, nestCharged: true }), enumerable: true, configurable: true });
