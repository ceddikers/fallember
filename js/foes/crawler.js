'use strict';
// Mine Crawler (area 1 act 3): how it is drawn, how it moves, and its effects. docs/plan/done/16-monsters.md
//
// A giant centipede from Hollowdeep Mine. It comes along the ceiling, drops, bites with poison and climbs back up.
//  - a long chain of armoured plates, near-black chitin with an oxblood sheen, the soft skin between the plates
//    a sick green that glows when it means to strike (its one accent, with the fangs and the eyes);
//  - a flat head with long feelers, and two big curved fangs under it, wet with venom;
//  - a leg to each side of every plate, the legs rippling down the body in waves;
//  - two long hind legs at the tail end that it lifts and spreads like a second head.
//
// Its skeleton is a track (mcTrack): a line from the tail end to the head that the body lies along, plate after
// plate at a fixed spacing, so the body moves as a chain: wherever the head goes, each plate follows the one
// before along the same line. The track is a curve from where the body leaves the floor (B) up to the neck (N),
// the floor behind B (which snakes and can curl), and past the end of that a line straight up to the ceiling.
// Moving the head along the track (lead) pours the whole body after it: down off the ceiling, along the floor
// and up into the rear. The legs ripple by the distance travelled (gait) and by their own clock (ripple).
//
// Pose channels:
//   adv     0 at home, 1 at the place it strikes from
//   hx hy   the neck (where the head joins the body), forward and up from its feet
//   na nl   the way the body runs into the neck (degrees, 0 forward, 90 up) and how far it holds that line
//   bx bh   where the body leaves the floor (B); ba bl the way it leaves it, and how far
//   lf      how long the floor path behind B is before the track turns straight up (the ceiling)
//   hang    0: the body behind B lies back along the floor; 1: it runs straight up from B (hanging)
//   lead    how far back along the track the head is (0: at N). Larger pours the body in from the far end
//   head    the head tipped (degrees, up)       fang  0 shut .. 1 wide       feel  the feelers raised
//   glow    0..1 the joints and fangs lit       tail  0..1 the hind end lifted, its long legs spread
//   ripple  the legs' own clock (cycles)        gait  set by the view: the distance travelled
//   wave    how much the floor body snakes      coil  how much it curls (death)      veer  the tail turning away
//   swing   the head and neck swung toward (+) or away from the viewer (not 'sway': the view keeps that name)
//   flail   the legs thrown out                 rolled  degrees: the body rolled over (death; not 'roll': the view's)
//   flip    0..1: the body turned belly to the hero (hanging from the ceiling, so its fangs face him)

const MC = {
  tilt: 0.5,
  pal: {
    shell: [['#040305', '#0b0709', '#150d10', '#221418', '#331e23', '#4a2b31', '#6e4148'], 'body', 6],
    belly: [['#090607', '#150e0e', '#231816', '#35251f', '#4a3729', '#644d34'], 'body', 3],
    joint: [['#030604', '#08100a', '#11200f', '#1c3412', '#2e5216'], 'body', 9],
    leg: [['#050304', '#0f0a09', '#1b120f', '#2b1d16', '#3f2c1f', '#5a422b', '#7a5e3c'], 'body', 6],
    head: [['#040305', '#0c070a', '#170e11', '#26171b', '#3a2328', '#55353b', '#7c5359'], 'body', 6],
    ore: [['#1a1612', '#342b22', '#4e4234', '#6e5e48', '#8e7c60', '#b09c7c', '#d4c4a0'], 'body', 3],
    fang: [['#050404', '#120e0b', '#261f16', '#443926', '#73663f', '#ad9f62', '#e2dc9a'], 'bone', 0],
  },
  light: { eye: '#e0ff70', glow: '#96e02a' },
  venom: ['#13240a', '#3c6a10', '#7ab820', '#b8ec3c', '#ecffa8'].map(PK),
  ant: ['#050305', '#100a0c', '#1e1418', '#33252a', '#54433f', '#86725c'].map(PK),
  ore: ['#e2d49a', '#b49c74'].map(PK),
  lip: PK('#8a5a60'), lip2: PK('#4a2a30'), groove: PK('#050304'), claw: PK('#a8906a'), dull: PK('#2f5418'),
};
const MC_SEG = 26, MC_SP = 5.4, MC_RIDE = 5.5;           // (MC_RIDE: its legs hold the body this far off the floor)           // plates, and how far apart they are along the track
// how thick each plate is: a narrow neck, a broad middle, tapering to the tail
const mcR = j => { const k = j / (MC_SEG - 1); return k < 0.12 ? 4.2 + k * 7 : 5.05 - Math.max(0, k - 0.5) * 3.6; };

const MC_BASE = { adv: 0, hx: 16, hy: 42, na: -16, nl: 24, bx: -40, bh: 0, ba: 0, bl: 30, lf: 300, hang: 0, lead: 0, head: 0, fang: 0.45, feel: 0, glow: 0,
  tail: 0, ripple: 0, gait: 0, wave: 1, coil: 0, veer: 1, swing: 0, flail: 0, rolled: 0, flip: 0, whip: 0, wl: 0, wd: 0 };
const MC_WHIP0 = 8;          // (Ore Whip) the plate the tail end turns up from
const mcPose = o => Object.assign({}, MC_BASE, o);

// ---------------------------------------------------------------- the track and the joints
// Points are build units: x forward (toward the hero), h up from the floor, d toward the viewer.
const mcV = (x, h, d) => ({ x, h, d });
const mcAdd = (a, b, k = 1) => ({ x: a.x + b.x * k, h: a.h + b.h * k, d: a.d + b.d * k });
const mcSub = (a, b) => ({ x: a.x - b.x, h: a.h - b.h, d: a.d - b.d });
const mcLen = a => Math.hypot(a.x, a.h, a.d);
const mcNorm = a => { const l = mcLen(a) || 1; return { x: a.x / l, h: a.h / l, d: a.d / l }; };
const mcCross = (a, b) => ({ x: a.h * b.d - a.d * b.h, h: a.d * b.x - a.x * b.d, d: a.x * b.h - a.h * b.x });
const mcMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), h: lerp(a.h, b.h, k), d: lerp(a.d, b.d, k) });

function mcTrack(p) {
  const P = [], ang = a => [Math.cos(a * D2R), Math.sin(a * D2R)];
  const [bdx, bdh] = ang(p.ba), [ndx, ndh] = ang(p.na);
  const B0 = [p.bx, p.bh], B1 = [p.bx + bdx * p.bl, p.bh + bdh * p.bl], B2 = [p.hx - ndx * p.nl, p.hy - ndh * p.nl], B3 = [p.hx, p.hy];
  // the rise, from the neck back to B
  for (let i = 64; i >= 0; i--) {
    const u = i / 64, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, e = u * u * u;
    P.push(mcV(a * B0[0] + b * B1[0] + c * B2[0] + e * B3[0], a * B0[1] + b * B1[1] + c * B2[1] + e * B3[1], 0));
  }
  // behind B: back along the floor, snaking (the snake is fixed to the floor: it slides along the body as it goes),
  // turning away into the distance; or straight up, hanging
  const trav = (p.gait || 0) * 15 / 8, hang = clamp(p.hang, 0, 1), st = 1.5, k = TAU / 64;
  let x = p.bx, h = p.bh, d = 0;
  for (let s = 0; s < p.lf; s += st) {
    const th = p.coil * s + p.wave * 0.34 * (Math.sin((s + trav) * k) - Math.sin(trav * k)) + p.veer * Math.min(s, 90) * 0.006;
    const vx = -Math.cos(th) * (1 - hang), vd = -Math.sin(th) * (1 - hang), L = Math.hypot(vx, vd, hang) || 1;
    x += vx / L * st; h += hang / L * st; d += vd / L * st;
    P.push(mcV(x, h, d));
  }
  // and then straight up to the ceiling
  for (let i = 1; i <= 90; i++) P.push(mcV(x, h + i * 5, d));
  const S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + mcLen(mcSub(P[i], P[i - 1])));
  return { P, S };
}
// the point at arc length s from the neck end
function mcAt(T, s) {
  const { P, S } = T;
  if (s <= 0) return mcAdd(P[0], mcNorm(mcSub(P[0], P[1])), -s);
  let lo = 0, hi = S.length - 1;
  if (s >= S[hi]) return P[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  return mcMix(P[lo], P[hi], (s - S[lo]) / Math.max(1e-6, S[hi] - S[lo]));
}

// Where everything is for a pose: the head (neck point, forward and up), and each plate (centre, the way it
// runs toward the head, its side and its back, its thickness).
function mcJoints(p) {
  const T = mcTrack(p), lead = p.lead || 0, trav = (p.gait || 0) * 15 / 8;
  const segs = [];
  for (let j = 0; j < MC_SEG; j++) {
    const c = mcAt(T, lead + 7 + j * MC_SP);
    c.h += MC_RIDE;
    // the head and neck swung toward or away from the viewer
    c.d += (p.swing || 0) * Math.max(0, 1 - j / 9);
    // the hind end lifted
    const lj = j - (MC_SEG - 8);
    if (lj > 0) { const k = Math.pow(lj / 7, 1.5); c.h += p.tail * 15 * k; c.x += p.tail * 3 * k; }
    segs.push({ c, r: mcR(j) });
  }
  // (Ore Whip, plan 19) the tail end swung up off the floor and over, a chain from plate MC_WHIP0 back: whip degrees it
  // is turned up and over (0 lying back along the floor, 90 straight up, 180 laid forward), wl degrees the last plates
  // trail behind that (the club's weight), wd how far it is swung toward the viewer
  // (smoothing) wv0..wv4 and wq0..wq4, when its state has set them: whip and wl as they were a moment ahead at the base,
  // easing back to now at the club, so a swing runs down the plates as a wave (ART.crawler.state)
  if (p.whip || p.wl) {
    const j0 = MC_WHIP0, n = MC_SEG - 1 - j0, P0 = segs.map(s => mcV(s.c.x, s.c.h, s.c.d)), wave = p.wv0 !== undefined;
    const at = (k, f) => { const x = clamp(f, 0, 1) * 4, i = Math.min(3, Math.floor(x)); return lerp(p[k + i], p[k + (i + 1)], x - i); };
    for (let j = j0 + 1; j < MC_SEG; j++) {
      const f = (j - j0) / n, a = ((wave ? at('wv', f) : p.whip || 0) * Math.min(1, (j - j0) / 4) + (wave ? at('wq', f) : p.wl || 0) * f * f) * D2R, ca = Math.cos(a), sa = Math.sin(a);
      const o = mcSub(P0[j], P0[j - 1]), prev = segs[j - 1].c;
      segs[j].c = mcV(prev.x + o.x * ca + o.h * sa, prev.h - o.x * sa + o.h * ca, prev.d + o.d + (p.wd || 0) * (1 / n));
    }
  }
  const N = mcAt(T, lead), Nb = mcAt(T, lead + 5);
  N.h += MC_RIDE; Nb.h += MC_RIDE;
  N.d += p.swing || 0; Nb.d += (p.swing || 0) * 0.95;
  const roll = (p.rolled || 0) * D2R, flip = (p.flip || 0) * Math.PI;
  for (let j = 0; j < MC_SEG; j++) {
    const a = j ? segs[j - 1].c : N, b = j < MC_SEG - 1 ? segs[j + 1].c : mcAdd(segs[j].c, mcSub(segs[j].c, segs[j - 1].c));
    const t = mcNorm(mcSub(a, b)), q = segs[j];
    let side = Math.hypot(t.x, t.d) > 0.2 ? mcNorm(mcV(-t.d, 0, t.x)) : mcV(0, 0, 1);
    let up = mcNorm(mcCross(side, t));
    if (roll || flip) { const r = roll * (0.55 + 0.45 * j / MC_SEG) + flip, cr = Math.cos(r), sr = Math.sin(r), u2 = mcAdd(mcV(up.x * cr, up.h * cr, up.d * cr), side, sr); side = mcAdd(mcV(side.x * cr, side.h * cr, side.d * cr), up, -sr); up = u2; }
    q.t = t; q.side = side; q.up = up;
  }
  // the head: along the track's end, tipped by p.head
  let hd = mcNorm(mcSub(N, Nb));
  const hs = Math.hypot(hd.x, hd.d) > 0.2 ? mcNorm(mcV(-hd.d, 0, hd.x)) : mcV(0, 0, 1);
  let hs2 = hs, hu = mcNorm(mcCross(hs, hd));
  if (roll || flip) { const r = roll * 0.55 + flip, cr = Math.cos(r), sr = Math.sin(r), u2 = mcAdd(mcV(hu.x * cr, hu.h * cr, hu.d * cr), hs, sr); hs2 = mcAdd(mcV(hs.x * cr, hs.h * cr, hs.d * cr), hu, -sr); hu = u2; }
  const ht = (p.head || 0) * D2R, c = Math.cos(ht), s = Math.sin(ht);
  const hd2 = mcNorm(mcAdd(mcV(hd.x * c, hd.h * c, hd.d * c), hu, s)); hu = mcNorm(mcCross(hs2, hd2)); hd = hd2;
  return { N, hd, hu, hs: hs2, segs, trav };
}
// The fang tips and the middle of the head, as offsets on the screen from its feet (for effects).
function mcHeadPts(p) {
  const J = mcJoints(p), o = mcFangDir(p, J), scr = q => ({ x: -q.x, y: -q.h + q.d * MC.tilt });
  return { head: scr(mcAdd(J.N, J.hd, 5)), tip: scr(o.tipMid), mouth: scr(mcAdd(mcAdd(J.N, J.hd, 9), J.hu, -2.5)), J };
}
// the fangs: base, way out, the way they curl, and where the tips end up (roughly)
function mcFangDir(p, J) {
  const o = clamp(p.fang, 0, 1.2), a = lerp(78, 8, Math.min(1, o)) * D2R, out = [];
  for (const sd of [1, -1]) {
    const base = mcAdd(mcAdd(mcAdd(J.N, J.hd, 4.4), J.hu, -3.6), J.hs, sd * 2.8);
    const dir = mcNorm(mcAdd(mcAdd(mcV(J.hd.x * Math.cos(a), J.hd.h * Math.cos(a), J.hd.d * Math.cos(a)), J.hu, -Math.sin(a)), J.hs, sd * lerp(0.12, 0.5, Math.min(1, o))));
    const to = mcNorm(mcAdd(mcAdd(mcV(-J.hu.x * 0.5, -J.hu.h * 0.5, -J.hu.d * 0.5), J.hs, -sd * 0.7), J.hd, -0.75));
    out.push({ base, dir, to, sd });
  }
  const tip = f => mcAdd(mcAdd(f.base, f.dir, 10), f.to, 3);
  return { f: out, tipMid: mcMix(tip(out[0]), tip(out[1]), 0.5) };
}

// ---------------------------------------------------------------- drawing
function mcDraw(p, st, o = {}) {
  const J = mcJoints(p), M = GC.M, R = MC;
  // build to sculptor space: across the screen (mirrored: it faces left), toward the viewer, up
  const W = q => ({ x: -q.x, y: q.d, u: q.h }), Wd = v => ({ x: -v.x, y: v.d, u: v.h });
  // the box: round everything it might cover, no more than the buffer holds
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const grow = q => { const sx = -q.x, sy = -q.h + q.d * MC.tilt; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); };
  grow(J.N); for (const s of J.segs) grow(s.c);
  x0 -= 30; x1 += 24; y0 -= 30; y1 += 14;
  if (y1 - y0 > 356) y0 = y1 - 356;
  if (x1 - x0 > 356) { const m = (x0 + x1) / 2; x0 = m - 178; x1 = m + 178; }
  const K = scStart(st, MC, [x0, y0, x1, y1], Math.floor((p.ripple || 0) * 12), 0);
  const trav = J.trav, fl = p.flail || 0, tips = [], joints = [];

  // the legs: a short hip under the side of each plate, the thigh out and up to a knee, the shin down to a claw.
  // On the floor each foot steps in its turn, the waves running down the body; lifted off the floor the legs
  // hang from the belly and paddle; thrown (flail) they splay.
  const legs = (side) => {
    J.segs.forEach((s, j) => {
      const { c, t, up, r } = s, sd = s.side, sg = side;
      const ph = (p.ripple || 0) * TAU + trav * 0.42 - j * 0.72 + (sg < 0 ? Math.PI : 0) + fl * Math.sin(j * 2.1) * 2;
      const sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      const hip = mcAdd(mcAdd(c, sd, sg * r * 0.72), up, -r * 0.3);
      const g = clamp(1 - (c.h - MC_RIDE - 3) / 9, 0, 1) * clamp(1 - Math.abs(p.rolled || 0) / 60, 0, 1) * (1 - fl);
      // (on the floor the legs fan out: the front ones reach forward, the hind ones back)
      const spread = r + 6 + fl * 3, fan = lerp(3.5, -4.5, j / (MC_SEG - 1)) + sw * 3.1;
      const fF = mcV(c.x + t.x * fan + sd.x * sg * spread, lift * 2.6, c.d + t.d * fan + sd.d * sg * spread);
      const kF = mcAdd(mcAdd(mcMix(hip, fF, 0.4), mcV(0, 1, 0), 4.4 + lift * 0.8), t, fan * 0.15);
      const fA = mcAdd(mcAdd(mcAdd(c, sd, sg * (r + 4.5 + fl * 4)), up, -(6.5 - fl * 7)), t, sw * 3.4 + 1.2);
      const kA = mcAdd(mcAdd(mcAdd(c, sd, sg * (r + 3.2 + fl * 2)), up, -1.2 + fl * 2), t, sw * 1.2);
      const knee = mcMix(kA, kF, g), foot = mcMix(fA, fF, g);
      M.mass(W(hip), W(knee), 1.2, 0.95, 'leg', 1.3);
      M.mass(W(knee), W(foot), 0.95, 0.5, 'leg', 1.3);
      tips.push(W(foot));
    });
  };
  // (the legs are flushed on their own, with no rim light: thin, they would be nothing but rim)
  legs(-1);
  M.flush(); prNoRim(); GC.scBegin(K.mats);

  // the body: a plate over each segment, each a little shorter than the spacing so the green skin shows between
  // them; a paler belly plate under each; the plates glossy, the creases between them dark
  const segs = J.segs;
  for (let j = 0; j < MC_SEG; j++) {
    const { c, t, up, r } = segs[j], b = 1 + (j === 0 ? 0 : 0.04);
    M.mass(W(mcAdd(c, t, 2.6)), W(mcAdd(c, t, -1.9)), r * 0.8, r * 1.08 * b, 'shell', 1.8);
    M.mass(W(mcAdd(mcAdd(c, up, -r * 0.5), t, 1.6)), W(mcAdd(mcAdd(c, up, -r * 0.5), t, -1.6)), r * 0.62, r * 0.62, 'belly', 0.8);
    if (j < MC_SEG - 1) { const m = mcMix(c, segs[j + 1].c, 0.5); M.mass(W(c), W(segs[j + 1].c), r * 0.76, segs[j + 1].r * 0.76, 'joint', 0.4); joints.push({ m, up, side: segs[j].side, r }); }
  }
  // (Ore Whip) its tail end crusted with ore, the last plates a stone club: lumps of rock grown over them, thickest at
  // the end. (plan 30, js/foes/crawler2-fx.js) p.ore 0: knocked off, the tail bare but for two chips left in the plates
  const oreOn = p.ore !== 0;
  if (!oreOn) { const L = segs[MC_SEG - 1], L2 = segs[MC_SEG - 2]; M.ball(W(mcAdd(L.c, L.up, L.r * 0.7)), 1.5, 'ore', 1.4); M.ball(W(mcAdd(mcAdd(L2.c, L2.up, L2.r * 0.55), L2.side, L2.r * 0.5)), 1.2, 'ore', 1.4); }
  if (oreOn) for (let j = MC_SEG - 4; j < MC_SEG; j++) {
    const { c, t, up, side, r } = segs[j], g = (j - (MC_SEG - 5)) / 4;
    for (let i = 0; i < 4; i++) {
      const an = i * 1.7 + j * 0.9, q = mcAdd(mcAdd(mcAdd(c, up, Math.cos(an) * r * 0.75), side, Math.sin(an) * r * 0.8), t, (hash2(i, j, 41) - 0.5) * 3);
      M.ball(W(q), (2 + 2.4 * g) * (0.8 + 0.4 * hash2(i, j, 43)), 'ore', 1.4);
    }
  }
  if (oreOn) { const L = segs[MC_SEG - 1]; M.ball(W(mcAdd(L.c, L.t, -2.5)), 5.4, 'ore', 1.4); M.ball(W(mcAdd(mcAdd(L.c, L.t, -5.5), L.up, 1.5)), 4.2, 'ore', 1.4); }
  // the two long hind legs, trailing back from the last plate, spread and raised as the tail lifts
  {
    const L = segs[MC_SEG - 1], back = mcV(-L.t.x, -L.t.h, -L.t.d);
    for (const sg of [-1, 1]) {
      const a = mcAdd(mcAdd(L.c, L.side, sg * 2), L.up, -1);
      const dir = mcNorm(mcAdd(mcAdd(back, L.side, sg * (0.25 + 0.5 * p.tail)), L.up, 0.15 + 0.6 * p.tail));
      const kn = mcAdd(a, dir, 8), to = mcNorm(mcAdd(dir, L.up, 0.5 + 0.4 * Math.sin((p.ripple || 0) * TAU * 1.5 + sg)));
      M.mass(W(a), W(kn), 1.4, 1.1, 'leg', 1.3);
      M.mass(W(kn), W(mcAdd(kn, to, 8.5)), 1.1, 0.5, 'leg', 1.3);
      tips.push(W(mcAdd(kn, to, 8.5)));
    }
  }

  // the head: a flat shield over a heavy jaw, the fangs under it, the feelers out in front
  const { N, hd, hu, hs } = J;
  M.mass(W(mcAdd(N, hd, -1.5)), W(mcAdd(N, hd, 8.5)), 5.4, 4.2, 'head', 1.8);
  for (const sg of [1, -1]) M.mass(W(mcAdd(N, hu, 1.6)), W(mcAdd(mcAdd(mcAdd(N, hu, 1.2), hd, 10), hs, sg * 1.6)), 4.4, 2.6, 'head', 2.1);
  M.mass(W(mcAdd(N, hu, -3)), W(mcAdd(mcAdd(N, hd, 4.2), hu, -3.6)), 3.8, 3, 'belly', 0.9);
  const FD = mcFangDir(p, J), fangTips = [];
  for (const f of FD.f) {
    fangTips.push(M.horn(W(f.base), Wd(f.dir), Wd(f.to), 13.5, 2.3, 'fang', 5, 1.6));
  }
  M.flush(1.05);

  // ---- after the flush
  // each plate: a lit lip along its back edge, bright on top and dimmer down the flank, so the plates read one by one
  for (let j = 0; j < MC_SEG; j++) {
    const { c, t, up, r, side } = segs[j], a = mcAdd(mcAdd(c, up, r * 1.0), t, -1.7), b = mcAdd(mcAdd(mcAdd(c, up, r * 0.42), side, r * 0.86), t, -1.7);
    M.line(W(mcMix(a, b, 0.4)), W(b), R.lip2, 1.4, true);
    M.line(W(a), W(mcMix(a, b, 0.4)), R.lip, 1.4, true);
  }
  // the skin between the plates: a dark crease, and beside it a seam of sick green down the flank, dull standing
  // by, lit plate after plate from the head back as it means to strike
  const gl = clamp(p.glow || 0, 0, 1);
  joints.forEach((q, i) => {
    const top = mcAdd(q.m, q.up, q.r * 0.98), low = mcAdd(mcAdd(q.m, q.up, -q.r * 0.25), q.side, q.r * 0.95), mid = mcAdd(mcAdd(q.m, q.up, q.r * 0.5), q.side, q.r * 0.72);
    M.line(W(top), W(low), R.groove, 1.2, true);
    const lit = gl > 0.25 && i < 3 + gl * MC_SEG * 1.1, f = mcAdd(q.m, segs[i].t, 0.9);
    const g0 = mcAdd(mcAdd(f, q.up, q.r * 0.82), q.side, q.r * 0.4), g1 = mcAdd(mcAdd(f, q.up, q.r * 0.1), q.side, q.r * 0.92);
    M.line(W(g0), W(g1), lit ? R.venom[gl > 0.7 ? 3 : 2] : R.dull, 1.4, true);
    if (lit) { M.dot(W(mcMix(g0, g1, 0.5)), R.venom[gl > 0.7 ? 4 : 3], 1.6); if (i % 3 === 1) M.glow(W(mid), 3 + 3 * gl, 0.1 + 0.18 * gl, MC.light.glow); }
  });
  // (Ore Whip) glints of ore in the club's rock
  if (oreOn) for (let j = MC_SEG - 4; j < MC_SEG; j++) {
    const { c, up, side, r } = segs[j];
    for (let i = 0; i < 4; i++) if (hash2(i, j, 47) < 0.8) M.dot(W(mcAdd(mcAdd(c, up, r * (0.6 + 0.5 * hash2(i, j, 48))), side, r * (hash2(i, j, 49) - 0.3))), R.ore[hash2(i, j, 50) < 0.5 ? 1 : 0], 1.4);
  }
  // the eyes: a cluster of small black eyes, the front one glinting
  M.eye(W(mcAdd(mcAdd(mcAdd(N, hd, 6.2), hu, 1.6), hs, 2.8)), Wd(mcAdd(hs, hd, 0.3)), 1, 1.6, 0.25 + 0.35 * gl);
  M.dot(W(mcAdd(mcAdd(mcAdd(N, hd, 5), hu, 1.9), hs, 3)), R.groove, 1.6);
  // the feelers: long, curling forward and up, feeling the air
  for (const sg of [1, -1]) {
    const base = mcAdd(mcAdd(mcAdd(N, hd, 8.2), hu, 1.4), hs, sg * 1.8), a = (28 + (p.feel || 0) * 26 + sg * 6) * D2R;
    const v = mcNorm(mcAdd(mcAdd(mcV(hd.x * Math.cos(a), hd.h * Math.cos(a), hd.d * Math.cos(a)), hu, Math.sin(a)), hs, sg * 0.32));
    M.hair(W(base), Wd(v), 22, R.ant, 0.3, 2, -0.012 + (p.feel || 0) * 0.02, 2.4);
  }
  // the fangs wet with venom at the tips; claws pale at the ends of the legs
  for (const q of fangTips) { M.dot(q, R.venom[gl > 0.4 ? 4 : 3], 2); if (gl > 0.1) M.glow(q, 2.5 + 2 * gl, 0.15 + 0.25 * gl, MC.light.glow); }
  // the far legs' claws (hidden where the body covers them), then the near legs last, over the body, and theirs
  const far = tips.length;
  for (let i = 0; i < far; i += 2) M.dot(tips[i], R.claw, 1.6);
  GC.scBegin(K.mats); legs(1); M.flush(); prNoRim();
  for (let i = far; i < tips.length; i++) M.dot(tips[i], R.claw, 1.6);

  sprKeep(st, true, o.tint, '#e8d8c4');
}

// ---------------------------------------------------------------- poses
const MC_POSES = {
  idle: mcPose({}),
  home: mcPose({}),
  // ---- crossing the floor: it drops its front, runs low with its legs a blur, and rears again at the end
  run0: mcPose({ hx: 18, hy: 22, na: -14, nl: 18, ba: 0, bl: 26, bx: -30, ripple: 0.6, fang: 0.4, head: -4 }),
  run1: mcPose({ adv: 0.55, hx: 22, hy: 12, na: -6, nl: 16, bx: -22, bl: 22, ripple: 3.2, fang: 0.4, feel: -0.4, wave: 1.4 }),
  run2: mcPose({ adv: 1, hx: 18, hy: 30, na: -22, nl: 22, bx: -34, bl: 28, ripple: 5.4, fang: 0.6, feel: 0.3 }),
  // ---- Drop Bite: reared tall, the head swaying back; it climbs straight up off the top of the screen; crosses
  // the ceiling (grit falls on him); comes down on him head first, belly to him, the body hanging from the dark
  // above; draws its head back; drops the last of the way and bites; holds on; climbs back up; and comes down the
  // wall behind its place, along the floor and up into its stance
  dbRear: mcPose({ hx: 6, hy: 70, na: 30, nl: 26, bx: -30, ba: 10, bl: 26, fang: 0.9, glow: 0.6, ripple: 1.2, feel: 0.8, head: 10, tail: 0.3 }),
  dbClimb: mcPose({ hx: -4, hy: 300, na: 90, nl: 60, bx: -22, ba: 40, bl: 30, fang: 0.5, glow: 0.4, ripple: 4.5, feel: 0.6, head: 0, wave: 1.2 }),
  dbGone: mcPose({ hx: -6, hy: 470, na: 90, nl: 60, bx: -10, ba: 70, bl: 40, fang: 0.5, glow: 0.4, ripple: 7, head: 0 }),
  dbOver: mcPose({ adv: 1, hx: 14, hy: 480, na: -90, nl: 60, bx: 12, bh: 480, ba: -90, bl: 60, hang: 1, flip: 1, lf: 0, fang: 0.8, glow: 0.8, ripple: 9, head: 0 }),
  dbLower: mcPose({ adv: 1, hx: 14, hy: 96, na: -90, nl: 40, bx: 12, bh: 480, ba: -90, bl: 60, hang: 1, flip: 1, lf: 0, fang: 0.9, glow: 0.9, ripple: 11, head: 4, flail: 0.3, feel: 0.6 }),
  dbPoise: mcPose({ adv: 1, hx: 18, hy: 106, na: -78, nl: 40, bx: 12, bh: 480, ba: -90, bl: 60, hang: 1, flip: 1, lf: 0, fang: 1.2, glow: 1, ripple: 12, head: 14, flail: 0.5, feel: 1 }),
  dbBite: mcPose({ adv: 1, hx: 8, hy: 32, na: -96, nl: 40, bx: 12, bh: 480, ba: -90, bl: 60, hang: 1, flip: 1, lf: 0, fang: 0, glow: 1, ripple: 12.6, head: -10, flail: 0.9, feel: -0.4 }),
  dbHold: mcPose({ adv: 1, hx: 7, hy: 32, na: -94, nl: 40, bx: 12, bh: 480, ba: -90, bl: 60, hang: 1, flip: 1, lf: 0, fang: 0.05, glow: 0.8, ripple: 13.6, head: -14, flail: 0.6 }),
  dbPull: mcPose({ adv: 1, hx: 12, hy: 520, na: 90, nl: 60, bx: 12, bh: 480, ba: 90, bl: 40, hang: 1, flip: 1, lf: 0, fang: 0.6, glow: 0.3, ripple: 16, head: 0 }),
  dbSwap: mcPose({ adv: 0, hx: 16, hy: 42, na: -16, nl: 24, bx: -40, lf: 80, lead: 470, fang: 0.4, glow: 0.2, ripple: 17, head: 0 }),
  dbHome: mcPose({ adv: 0, hx: 16, hy: 42, na: -16, nl: 24, bx: -40, lf: 80, lead: 0, fang: 0.5, glow: 0.1, ripple: 22, head: -4 }),
  // ---- Fang Flurry: it runs in low, rears, and bites five times: two quick, a pause, two quick, one hard
  fbReady: mcPose({ adv: 1, hx: 14, hy: 34, na: -10, nl: 22, bx: -34, bl: 28, fang: 0.7, glow: 0.4, ripple: 5.8, feel: 0.4 }),
  fbCock1: mcPose({ adv: 1, hx: 4, hy: 46, na: 22, nl: 24, bx: -38, bl: 26, fang: 1.1, glow: 0.6, ripple: 6.2, head: 14, feel: 0.7 }),
  fbBite1: mcPose({ adv: 1, hx: 24, hy: 27, na: -38, nl: 22, bx: -30, bl: 30, fang: 0, glow: 0.6, ripple: 6.6, head: -10, feel: -0.3 }),
  fbBack1: mcPose({ adv: 1, hx: 16, hy: 32, na: -14, nl: 22, bx: -32, bl: 28, fang: 0.5, glow: 0.5, ripple: 6.9, head: 0 }),
  fbCock2: mcPose({ adv: 1, hx: 8, hy: 38, na: 10, nl: 22, bx: -36, bl: 26, fang: 1.1, glow: 0.6, ripple: 7.2, head: 10, swing: 6 }),
  fbBite2: mcPose({ adv: 1, hx: 22, hy: 19, na: -24, nl: 22, bx: -28, bl: 30, fang: 0, glow: 0.6, ripple: 7.6, head: -4, swing: 8 }),
  fbBack2: mcPose({ adv: 1, hx: 12, hy: 34, na: -4, nl: 22, bx: -34, bl: 28, fang: 0.6, glow: 0.5, ripple: 8, head: 4, swing: 3 }),
  fbCock3: mcPose({ adv: 1, hx: 0, hy: 54, na: 40, nl: 26, bx: -40, bl: 24, fang: 1.15, glow: 0.7, ripple: 8.6, head: 18, swing: -4, feel: 0.8 }),
  fbBite3: mcPose({ adv: 1, hx: 26, hy: 31, na: -58, nl: 24, bx: -30, bl: 30, fang: 0, glow: 0.7, ripple: 9, head: -12, swing: -6 }),
  fbBack3: mcPose({ adv: 1, hx: 14, hy: 38, na: -20, nl: 22, bx: -33, bl: 28, fang: 0.5, glow: 0.6, ripple: 9.3, head: 0, swing: -3 }),
  fbCock4: mcPose({ adv: 1, hx: 8, hy: 36, na: 6, nl: 22, bx: -36, bl: 26, fang: 1.1, glow: 0.7, ripple: 9.6, head: 8, swing: -8 }),
  fbBite4: mcPose({ adv: 1, hx: 23, hy: 12, na: -26, nl: 22, bx: -28, bl: 30, fang: 0, glow: 0.7, ripple: 10, head: -6, swing: -9 }),
  fbBack4: mcPose({ adv: 1, hx: 14, hy: 32, na: -10, nl: 22, bx: -34, bl: 28, fang: 0.6, glow: 0.7, ripple: 10.3, head: 0, swing: -4 }),
  fbCock5: mcPose({ adv: 1, hx: -4, hy: 56, na: 34, nl: 28, bx: -48, bl: 22, fang: 1.25, glow: 1, ripple: 10.8, head: 22, feel: 1, tail: 0.6 }),
  fbBite5: mcPose({ adv: 1, hx: 25, hy: 26, na: -40, nl: 24, bx: -22, bl: 34, fang: 0, glow: 1, ripple: 11.4, head: -12, feel: -0.5, tail: 0.3 }),
  fbBite5F: mcPose({ adv: 1, hx: 26, hy: 20, na: -46, nl: 24, bx: -22, bl: 34, fang: 0.15, glow: 0.8, ripple: 11.7, head: -14, tail: 0.2 }),
  // backing off: it scuttles backward to its place, legs running the other way, head up and on him
  backA: mcPose({ adv: 0.92, hx: 14, hy: 38, na: -14, nl: 22, bx: -36, bl: 28, fang: 0.5, glow: 0.3, ripple: 11.2, head: 0 }),
  backB: mcPose({ adv: 0.1, hx: 15, hy: 36, na: -16, nl: 22, bx: -38, bl: 28, fang: 0.4, glow: 0.1, ripple: 8, head: 0 }),
  // ---- Coil and Lash: it winds its front into a tall S, the hind end lifting; whips the body down over him; snaps
  // back up through him; winds higher; and brings the whole length down
  lsCoil1: mcPose({ adv: 1, hx: 0, hy: 54, na: 60, nl: 22, bx: -26, ba: 115, bl: 26, fang: 0.8, glow: 0.5, ripple: 6.2, head: -20, tail: 0.5, feel: 0.6 }),
  lsCoil2: mcPose({ adv: 1, hx: -10, hy: 66, na: 70, nl: 24, bx: -26, ba: 125, bl: 34, fang: 1, glow: 0.9, ripple: 6.8, head: -10, tail: 0.85, feel: 1 }),
  // (v0.89.1, plan 43) the head goes up and over before it comes down: it used to fly at him in a straight line
  lsOver1: mcPose({ adv: 1, hx: 22, hy: 80, na: 26, nl: 32, bx: -24, ba: 104, bl: 38, fang: 1.1, glow: 1, ripple: 7, head: 4, tail: 1.1, feel: 0.8 }),
  lsDive1: mcPose({ adv: 1, hx: 60, hy: 60, na: -20, nl: 38, bx: -22, ba: 70, bl: 40, fang: 1, glow: 1, ripple: 7.2, head: -4, tail: 0.8, feel: 0.2 }),
  ls1: mcPose({ adv: 1, hx: 76, hy: 9, na: -45, nl: 40, bx: -20, ba: 35, bl: 40, fang: 0.6, glow: 0.9, ripple: 7.4, head: -10, tail: 0.3, feel: -0.5 }),
  ls1F: mcPose({ adv: 1, hx: 80, hy: 7, na: -30, nl: 40, bx: -18, ba: 28, bl: 36, fang: 0.5, glow: 0.8, ripple: 7.7, head: -4, tail: 0.2 }),
  ls2A: mcPose({ adv: 1, hx: 64, hy: 4, na: -4, nl: 30, bx: -22, ba: 30, bl: 40, fang: 0.9, glow: 0.8, ripple: 8, head: 0, tail: 0.3 }),
  ls2: mcPose({ adv: 1, hx: 46, hy: 22, na: 70, nl: 30, bx: -24, ba: 40, bl: 34, fang: 1, glow: 0.8, ripple: 8.3, head: -10, tail: 0.4 }),
  ls2F: mcPose({ adv: 1, hx: 30, hy: 58, na: 85, nl: 26, bx: -26, ba: 100, bl: 30, fang: 0.9, glow: 0.8, ripple: 8.6, head: -20, tail: 0.5 }),
  lsCoil3: mcPose({ adv: 1, hx: -16, hy: 76, na: 80, nl: 26, bx: -26, ba: 130, bl: 40, fang: 1.1, glow: 1, ripple: 9.4, head: 0, tail: 1, feel: 1 }),
  lsOver3: mcPose({ adv: 1, hx: 20, hy: 92, na: 30, nl: 34, bx: -23, ba: 108, bl: 42, fang: 1.2, glow: 1, ripple: 9.6, head: 6, tail: 1.2, feel: 0.8 }),
  lsDive3: mcPose({ adv: 1, hx: 64, hy: 68, na: -20, nl: 40, bx: -18, ba: 70, bl: 42, fang: 1.1, glow: 1, ripple: 9.8, head: -4, tail: 0.9, feel: 0.2 }),
  ls3: mcPose({ adv: 1, hx: 82, hy: 8, na: -48, nl: 40, bx: -14, ba: 32, bl: 40, fang: 0.6, glow: 1, ripple: 10, head: -12, tail: 0.3, feel: -0.6 }),
  ls3F: mcPose({ adv: 1, hx: 86, hy: 6, na: -26, nl: 40, bx: -12, ba: 26, bl: 36, fang: 0.4, glow: 0.7, ripple: 10.3, head: -2, tail: 0.1 }),
  lsGather: mcPose({ adv: 1, hx: 30, hy: 20, na: 10, nl: 26, bx: -30, ba: 10, bl: 30, fang: 0.5, glow: 0.4, ripple: 11, head: 0 }),
  // ---- Rush Bite (more moves, Mine Crawler): it drops its front flat to the floor and pours across it, legs a blur;
  // rears at the end of the rush and bites; holding on, it hauls its head back toward the viewer and wrenches him down
  // and away, its whole front twisting with it
  rbLow: mcPose({ hx: 20, hy: 14, na: -6, nl: 16, bx: -28, bl: 22, ripple: 0.8, fang: 0.6, glow: 0.5, head: -6, feel: -0.3 }),
  rbRun: mcPose({ adv: 0.9, hx: 24, hy: 11, na: -4, nl: 16, bx: -22, bl: 22, ripple: 5.6, fang: 0.8, glow: 0.8, head: -4, feel: -0.6, wave: 1.6 }),
  rbRear: mcPose({ adv: 0.97, hx: 10, hy: 40, na: 26, nl: 22, bx: -32, bl: 26, ripple: 6.2, fang: 1.15, glow: 0.9, head: 14, feel: 0.6, tail: 0.3 }),
  rbBite: mcPose({ adv: 1, hx: 26, hy: 24, na: -38, nl: 22, bx: -28, bl: 30, ripple: 6.6, fang: 0, glow: 0.9, head: -12, feel: -0.4, tail: 0.2 }),
  rbClamp: mcPose({ adv: 1, hx: 24, hy: 23, na: -32, nl: 22, bx: -29, bl: 29, ripple: 6.8, fang: 0.05, glow: 0.8, head: -10, swing: 2 }),
  rbHaul: mcPose({ adv: 0.98, hx: 14, hy: 32, na: 6, nl: 22, bx: -34, bl: 26, ripple: 7.1, fang: 0.05, glow: 0.9, head: 4, swing: 11, feel: 0.4, tail: 0.5 }),
  rbWrench: mcPose({ adv: 1, hx: 28, hy: 12, na: -40, nl: 22, bx: -26, bl: 30, ripple: 7.5, fang: 0.4, glow: 1, head: -16, swing: -10, feel: -0.5, tail: 0.3 }),
  rbWrenchF: mcPose({ adv: 1, hx: 24, hy: 18, na: -26, nl: 22, bx: -28, bl: 29, ripple: 7.8, fang: 0.7, glow: 0.7, head: -8, swing: -6, tail: 0.2 }),
  // ---- Ore Whip (plan 19, its basic attack): it runs in, plants its front low with the fangs to the floor, and raises
  // its stone-crusted tail up behind it like a scorpion, the club grinding as it climbs; cracks it down over its own
  // back onto him (light), lets it bounce up, hauls it higher still, holds, and brings the whole length down, the club
  // smashing into him and the floor
  owPlant: mcPose({ adv: 1, hx: -2, hy: 10, na: -12, nl: 16, bx: -40, bl: 24, fang: 0.8, glow: 0.5, ripple: 6, head: -12, feel: 0.6, whip: 30, wl: 20, wd: 2 }),
  owRaise: mcPose({ adv: 1, hx: -4, hy: 9, na: -10, nl: 16, bx: -41, bl: 24, fang: 0.9, glow: 0.7, ripple: 6.6, head: -16, feel: 0.8, whip: 80, wl: 60, wd: 6 }),
  owCock: mcPose({ adv: 1, hx: -5, hy: 9, na: -8, nl: 16, bx: -42, bl: 24, fang: 1, glow: 0.8, ripple: 6.9, head: -18, feel: 1, whip: 75, wl: -30, wd: 8 }),
  ow1: mcPose({ adv: 1, hx: -2, hy: 7, na: -14, nl: 16, bx: -39, bl: 24, fang: 0.6, glow: 0.8, ripple: 7.3, head: -20, feel: -0.3, whip: 130, wl: 80, wd: 8 }),
  ow1F: mcPose({ adv: 1, hx: -2, hy: 8, na: -12, nl: 16, bx: -39, bl: 24, fang: 0.7, glow: 0.7, ripple: 7.5, head: -18, whip: 112, wl: 40, wd: 8 }),
  owHaul: mcPose({ adv: 1, hx: -2, hy: 14, na: 6, nl: 18, bx: -43, bl: 22, fang: 1, glow: 0.9, ripple: 8.2, head: -8, feel: 0.8, whip: 85, wl: -50, wd: 8 }),
  owTop: mcPose({ adv: 1, hx: -4, hy: 17, na: 10, nl: 18, bx: -44, bl: 22, fang: 1.1, glow: 1, ripple: 8.5, head: -6, feel: 1, whip: 78, wl: -70, wd: 8 }),
  ow2: mcPose({ adv: 1, hx: 0, hy: 4, na: -20, nl: 16, bx: -38, bl: 26, fang: 0.5, glow: 1, ripple: 9.1, head: -22, feel: -0.6, whip: 134, wl: 82, wd: 8, flail: 0.3 }),
  ow2F: mcPose({ adv: 1, hx: 0, hy: 5, na: -18, nl: 16, bx: -38, bl: 26, fang: 0.6, glow: 0.8, ripple: 9.3, head: -20, whip: 142, wl: 110, wd: 8 }),
  owDrag: mcPose({ adv: 0.95, hx: 14, hy: 30, na: -14, nl: 22, bx: -36, bl: 28, fang: 0.5, glow: 0.4, ripple: 10.2, head: -2, whip: 40, wl: 20, wd: 4 }),
  // ---- Venom Spit: it rears where it stands, draws its head back and up, the S bunching, venom welling at the
  // fangs; throws its head forward and spits
  spRear: mcPose({ hx: 10, hy: 54, na: 10, nl: 24, bx: -40, fang: 0.9, glow: 0.4, ripple: 0.6, head: 8, feel: 0.5 }),
  spDraw: mcPose({ hx: 0, hy: 58, na: 50, nl: 24, bx: -44, bl: 24, fang: 1.1, glow: 0.8, ripple: 1, head: 20, feel: 0.8 }),
  spCoil: mcPose({ hx: -6, hy: 60, na: 74, nl: 22, bx: -46, bl: 18, fang: 1.15, glow: 1, ripple: 1.3, head: 30, feel: 1, tail: 0.4 }),
  // (v0.89.1, plan 43) two gulps bring it up, the neck bunching and stretching; the throw carries its head low past the
  // spit, and it is thrown back up by its own weight
  spGulp: mcPose({ hx: 8, hy: 40, na: 36, nl: 18, bx: -42, bl: 22, fang: 0.8, glow: 0.9, ripple: 1.1, head: 2, feel: 0.2, tail: 0.1 }),
  spGulp2: mcPose({ hx: -2, hy: 70, na: 62, nl: 26, bx: -45, bl: 20, fang: 1, glow: 1, ripple: 1.2, head: 26, feel: 0.9, tail: 0.5 }),
  spThrow: mcPose({ hx: 24, hy: 40, na: -22, nl: 26, bx: -34, bl: 34, fang: 1.25, glow: 0.7, ripple: 1.6, head: -6, feel: -0.4, tail: 0.2 }),
  spWhip: mcPose({ hx: 30, hy: 24, na: -34, nl: 26, bx: -32, bl: 34, fang: 0.9, glow: 0.5, ripple: 1.8, head: -14, feel: -0.6, tail: 0.6 }),
  spBack: mcPose({ hx: 12, hy: 50, na: 6, nl: 24, bx: -40, bl: 28, fang: 0.7, glow: 0.3, ripple: 2.1, head: 6, feel: 0.4, tail: 0.2 }),
  spFollow: mcPose({ hx: 20, hy: 42, na: -12, nl: 24, bx: -38, bl: 30, fang: 0.6, glow: 0.3, ripple: 1.9, head: -2 }),
  // ---- beaten: rolled half over, curled, legs drawn in
  down: mcPose({ hx: 8, hy: 3, na: -4, nl: 10, bx: -12, ba: 0, bl: 8, coil: 0.012, wave: 0.4, veer: 3, fang: 0.8, head: 8, feel: -1, rolled: 120, flail: 0.5, tail: 0.2 }),
};

ART.crawler = {
  rest: 'idle', hz: 60,
  facing: 'left',
  poses: MC_POSES,
  stepSfx: 'mcSkitter',
  hitY: 30, hitX: 12, front: 18, wide: 120, mass: 1.1,
  face: { x: -24, y: -42 },
  shoulder: p => ({ x: -12, y: -Math.round(p.hy || 40) }),
  // struck: the head and neck thrown up and back, the fangs wide, the legs splayed
  hurt: h => (h.down ? { hy: 22, hx: 18, na: -40, head: -14, fang: 1, flail: 0.8 } : { hy: 54, hx: 4, na: 34, head: 26, fang: 1.1, flail: 1, feel: 1 }),
  // Standing by: reared, the head weaving slowly and tasting the air, feelers never still, the legs rippling in
  // slow waves down the body. Now and then the fangs flex with a drip of venom, and every few seconds it lifts its
  // tail end and spreads the long hind legs like a second head. Aimed at by the player, it opens its fangs and
  // its joints light.
  idle(p, t, id, c) {
    const q = t + id * 2.3, cyc = P => q % P;          // (smoothing: its own clock, not stepped 15 times a second)
    p.ripple += q * 0.32;
    p.hy += Math.sin(q * 1.3) * 2.5 + Math.sin(q * 0.5) * 1.5;
    p.hx += Math.sin(q * 0.8) * 2;
    p.na += Math.sin(q * 1.1 + 1) * 7;
    p.swing = Math.sin(q * 0.7) * 7;
    p.feel = Math.sin(q * 2.3) * 0.45 + Math.sin(q * 3.7 + 1) * 0.3;
    const fx = bump(cyc(4.9), 2.0, 0.4); p.fang += fx * 0.75;
    const tl = cyc(7.7);
    if (tl < 2.2) { const k = smooth(clamp(tl / 0.5, 0, 1)) * (1 - smooth(clamp((tl - 1.5) / 0.7, 0, 1))); p.tail = Math.max(p.tail, k); p.hy -= 4 * k; }
    if (c.aimed) { p.fang = 1; p.glow = Math.max(p.glow, 0.7); p.hy -= 5; p.na -= 8; p.feel += 0.4; }
  },
  draw: mcDraw,
  // struck: flakes of black chitin knocked off, and a little of its green blood
  hitFx(tv, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.3, n: Math.round(4 + 4 * k), speed: 90, t0: t, life: 0.3, tones: ['#4a2b31', '#221418', '#7ab820'] });
  },
};

// ---------------------------------------------------------------- effects
// Grit pouring off the ceiling where it crawls: thin streams of dirt, each let go at a point along its path and
// falling as one trickle (never loose specks), a clod at the head of each, a puff where it reaches the floor.
// e: x0 x1 (where the path starts and ends), tA tB (fight clock: when it is over each end), top, floorY, seed.
const MC_GRIT = ['#2a221c', '#5a4a3a', '#8a755c', '#b8a084'];
FX_KINDS.mcGrit = (q, e, u, dt, t) => {
  const g = 1900, span = Math.max(0.01, e.tB - e.tA);
  for (let k = 0; ; k++) {
    const s = e.tA + k * (e.every || 0.07);
    if (s > e.tB + 1e-6) break;
    const a = t - s;
    if (a < 0) continue;
    const x = Math.round(lerp(e.x0, e.x1, (s - e.tA) / span) + (hash2(k, 1, e.seed) - 0.5) * 10);
    const head = e.top + 0.5 * g * a * a, len = 6 + hash2(k, 2, e.seed) * 14, tail = Math.max(e.top, head - len - a * 30);
    // the stream runs out at its top after a while, then falls away whole
    const run = 0.18 + hash2(k, 3, e.seed) * 0.2, top = a > run ? e.top + 0.5 * g * (a - run) * (a - run) : tail;
    const y0 = Math.max(tail, top), y1 = Math.min(head, e.floorY);
    for (let y = Math.round(y0); y <= y1; y++) {
      if (hash2(x, Math.floor(y / 3), e.seed + k) < 0.14) continue;          // small breaks in the trickle
      const f = (y - y0) / Math.max(1, head - y0);
      const xx = x + (y % 9 < 4 ? 0 : (k & 1 ? 1 : -1)) * (f > 0.6 ? 1 : 0); fxPx(q, xx, y, MC_GRIT[f > 0.85 ? 3 : f > 0.4 ? 2 : 1]); if (f > 0.5 && k % 3 === 0) fxPx(q, xx + 1, y, MC_GRIT[1]);
    }
    if (head < e.floorY) { fxPx(q, x, Math.round(head), MC_GRIT[3]); fxPx(q, x + 1, Math.round(head), MC_GRIT[2]); fxPx(q, x, Math.round(head) + 1, MC_GRIT[1]); }
  }
};
// Venom: a glob spat on an arc (x0, y0 to x1, y1 over fly seconds), a short tail drawn back along its path; where it
// strikes it bursts into one splash that spreads, then hangs and runs down in a few thick drips. fly 0: a bite's
// venom, the splash alone. e: x0 y0 x1 y1 fly arc size seed.
const MC_VEN = ['#13240a', '#3c6a10', '#7ab820', '#b8ec3c', '#ecffa8'];
FX_KINDS.mcVenom = (q, e, u, dt) => {
  const V = MC_VEN, fly = e.fly || 0, sz = e.size || 1;
  const at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - (e.arc || 0) * 4 * k * (1 - k)];
  if (dt < fly) {
    const k = dt / fly, [x, y] = at(k);
    // the tail: back along the arc, thinning
    for (let i = 1; i <= 8; i++) { const kk = Math.max(0, k - i * 0.025), [tx, ty] = at(kk); if (kk <= 0) break; fxPx(q, Math.round(tx), Math.round(ty), V[i < 3 ? 2 : 1]); }
    for (let yy = -2; yy <= 2; yy++) for (let xx = -3; xx <= 3; xx++) {
      const d = (xx * xx) / 9 + (yy * yy) / 4;
      if (d > 1) continue;
      fxPx(q, Math.round(x) + xx, Math.round(y) + yy, d > 0.6 ? V[1] : yy < 0 && xx < 0 ? V[4] : V[3]);
    }
    return;
  }
  const a = dt - fly, k = easeOut(clamp(a / 0.14, 0, 1)), fade = clamp((a - (e.life - fly) * 0.55) / ((e.life - fly) * 0.45), 0, 1);
  const cx = Math.round(e.v ? e.v.x + e.ox : e.x1), cy = Math.round(e.v ? e.v.y + e.oy : e.y1), W = (3 + 6 * k) * sz, H = (2 + 2 * k) * sz;
  // the splash: one wet body, flattened against him, its edge torn
  for (let yy = -Math.ceil(H); yy <= Math.ceil(H); yy++) for (let xx = -Math.ceil(W); xx <= Math.ceil(W); xx++) {
    const d = (xx * xx) / (W * W) + (yy * yy) / (H * H), edge = 0.75 + 0.35 * hash2(Math.floor(Math.atan2(yy, xx) * 4), 1, e.seed);
    const hs = hash2(cx + xx, cy + yy, e.seed);
    if (d > edge || hs < fade * 1.1 - d * 0.3 || (d > 0.3 && hs > 0.86 - 0.3 * k)) continue;   // torn: a spatter, not a cap
    fxPx(q, cx + xx, cy + yy, d > edge * 0.6 ? V[1] : yy < -H * 0.3 && d < 0.25 ? V[3] : hs > 0.6 ? V[1] : V[2]);
  }
  // the drips: thick, running down and thinning, each its own length
  for (let i = 0; i < 3; i++) {
    const x = cx + Math.round((hash2(i, 2, e.seed) - 0.5) * W * 1.4), L = (4 + hash2(i, 3, e.seed) * 10) * sz * clamp((a - 0.08) / 0.5, 0, 1);
    for (let y = 0; y < L; y++) { if (hash2(x, y, e.seed + 9) < fade) continue; fxPx(q, x, cy + Math.round(H * 0.5) + y, V[y > L - 2 ? 3 : 2]); if (y < L * 0.5) fxPx(q, x + 1, cy + Math.round(H * 0.5) + y, V[1]); }
  }
};

// (Ore Whip) the club's chips of rock, and the floor split where it lands: dark cracks running out from the point,
// opening fast, with a pale lip of broken stone along them, then fading as the dust settles
const MC_ORE_T = ['#b49c74', '#64543f', '#2e2620', '#e2d49a'];
FX_KINDS.mcFloorCrack = (q, e, u, dt) => {
  const grow = easeOut(clamp(dt / 0.12, 0, 1)), fade = clamp((dt - e.life * 0.55) / (e.life * 0.45), 0, 1);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1, len = (14 + 16 * hash2(i, 1, e.seed)) * grow;
    let x = e.x, y = e.y, ang = (side < 0 ? Math.PI : 0) + (hash2(i, 2, e.seed) - 0.5) * 1.2;
    for (let s = 0; s < len; s++) {
      if (s % 4 === 0) ang += (hash2(i, s, e.seed) - 0.5) * 0.9;
      x += Math.cos(ang); y += Math.sin(ang) * 0.35;
      if (hash2(Math.round(x), Math.round(y), e.seed) < fade) continue;
      fxPx(q, Math.round(x), Math.round(y), '#0a0806');
      if (s < len * 0.6) fxPx(q, Math.round(x), Math.round(y) - 1, s < len * 0.3 ? '#8a7556' : '#463a2e');
    }
  }
};
// ---------------------------------------------------------------- set off as its moves play
ART.crawler.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), tv = V.of(a.target), P = MC_POSES, b0 = a.blows[0], floorY = a.actor.y, top = -6;
  const home = a.actor.x, over = a.target.x + dir * 2, chest = a.target.y - 18;
  if (a.id === 'mcDrop') {
    const L = b0.L;
    // up the wall and across the ceiling to him, grit pouring off where it goes; more over him while it lowers
    if (due('grit1', a.t0 + 0.9)) Fx.kind('mcGrit', { x0: home - dir * 4, x1: over, tA: a.t0 + 0.95, tB: a.t0 + 1.7, top, floorY, every: 0.06, seed: 3, t0: a.t0 + 0.9, life: 2 });
    if (due('grit2', L - 0.7)) Fx.kind('mcGrit', { x0: over - 4, x1: over + 4, tA: L - 0.7, tB: L - 0.3, top, floorY, every: 0.05, seed: 5, t0: L - 0.7, life: 1.3 });
    if (due('scuttle', a.t0 + 1.05)) Sfx.play('mcSkitter', a.t0 + 1.05 - t);
    // the bite: venom over him, a sick green flash and a jolt
    if (!(a.done && a.bi < 1) && due('bite', L)) {
      Fx.kind('mcVenom', { x0: over, y0: chest, x1: over, y1: chest, v: tv, ox: -dir * 2, oy: -16, fly: 0, size: 1, t0: L, life: 0.55, seed: 7 });
      V.lights.push({ x: over, y: chest, r: 40, col: [150, 230, 60], a: 0.3, t0: L, life: 0.2 });
      V.shake = { t0: L, amp: 3, dir: 0, down: true, len: 0.26 };
      Sfx.play('mcSplat', L - t);
    }
    // back up, across, and down the wall behind its place
    if (due('grit3', L + 0.35)) Fx.kind('mcGrit', { x0: over, x1: home - dir * 30, tA: L + 0.4, tB: L + 0.95, top, floorY, every: 0.07, seed: 11, t0: L + 0.35, life: 1.6 });
    if (due('land', L + 1.2)) { Fx.dust({ x: home - dir * 30, y: floorY, dir: -dir, n: 5, t0: L + 1.2 }); Sfx.play('mcSkitter', L + 1.2 - t); }
  }
  if (a.id === 'mcLash') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    // the slams: dust out both ways from under the body, the floor shaking; the snap up throws grit off
    if (b.def.slam && due('slam' + i, b.L)) {
      for (const dd of [-1, 1]) Fx.dust({ x: a.target.x + dd * 10 - dir * 6, y: floorY, dir: dd, n: 7, t0: b.L });
      V.shake = { t0: b.L, amp: i === 2 ? 4.5 : 3, dir: 0, down: true, len: 0.3 };
      V.lights.push({ x: a.target.x, y: floorY - 10, r: 34, col: [150, 230, 60], a: 0.16, t0: b.L, life: 0.18 });
      Sfx.play('thud', b.L - t);
    }
    if (!b.def.slam && due('snap' + i, b.L)) Fx.dust({ x: a.target.x - dir * 8, y: floorY, dir: -dir, n: 4, t0: b.L });
  });
  if (a.id === 'mcFlurry') a.blows.forEach((b, i) => {
    if (a.done && i >= a.bi) return;
    if (due('fb' + i, b.L)) Fx.dust({ x: a.target.x - dir * 14, y: floorY, dir: -dir, n: i === 4 ? 5 : 2, t0: b.L });
    if (i === 4 && due('fbv', b.L)) Fx.kind('mcVenom', { x0: over, y0: chest + 4, x1: over, y1: chest + 4, v: tv, ox: 0, oy: -14, fly: 0, size: 0.7, t0: b.L, life: 0.6, seed: 13 });
  });
  // Rush Bite (more moves, Mine Crawler): grit thrown back as it sets off, a skid of dust where it rears, a drop of
  // venom where the fangs go in, and his feet dragged through the grit as it wrenches him
  if (a.id === 'mcRush') {
    if (due('go', a.t0 + 0.06)) { Fx.dust({ x: home - dir * 10, y: floorY, dir: -dir, n: 5, t0: a.t0 + 0.06 }); Sfx.play('mcSkitter', a.t0 + 0.06 - t); Sfx.play('mcSkitter', a.t0 + 0.24 - t); }
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      if (i === 0 && due('skid', b.L - 0.12)) Fx.dust({ x: V.strikeAt(a).x + dir * 4, y: floorY, dir: -dir, n: 4, t0: b.L - 0.12 });
      if (i === 0 && due('bite', b.L)) Fx.kind('mcVenom', { x0: over, y0: chest, x1: over, y1: chest, v: tv, ox: -dir * 2, oy: -18, fly: 0, size: 0.6, t0: b.L, life: 0.5, seed: 23 });
      if (i === 1 && due('wrench', b.L)) {
        for (const dd of [-1, 1]) Fx.dust({ x: a.target.x + dd * 8, y: floorY, dir: dd, n: 5, t0: b.L });
        V.shake = { t0: b.L, amp: 2.5, dir: 0, down: true, len: 0.22 };
        Sfx.play('mcWrench', b.L - t);
      }
    });
  }
  // Ore Whip (plan 19): the club grinding up behind it; a whip-crack and chips of stone off the first; the second a
  // smash: the floor cracking under him, rock chips and dust thrown out both ways, the stage shaking
  if (a.id === 'mcWhip') {
    if (due('grind', a.t0 + 0.9)) Sfx.play('mcGrind', a.t0 + 0.9 - t);
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      if (!due('ow' + i, b.L)) return;
      const cx = a.target.x + dir * 4, cy = a.target.y - (i ? 16 : 22);
      Fx.sparks({ x: cx, y: cy, dx: -dir * 0.6, dy: -0.7, n: i ? 10 : 6, speed: i ? 120 : 90, t0: b.L, life: 0.4, tones: MC_ORE_T });
      if (!i) { Sfx.play('mcCrack', b.L - t); V.shake = { t0: b.L, amp: 2, dir }; Fx.dust({ x: a.target.x - dir * 6, y: floorY, dir: -dir, n: 3, t0: b.L }); }
      else {
        Sfx.play('mcSmash', b.L - t);
        V.shake = { t0: b.L, amp: 4.5, dir: 0, down: true, len: 0.32 };
        Fx.kind('mcFloorCrack', { x: a.target.x + dir * 2, y: floorY, t0: b.L, life: 1.6, seed: 19 + (a.actor.id || 0) });
        for (const dd of [-1, 1]) Fx.dust({ x: a.target.x + dd * 10, y: floorY, dir: dd, n: 7, t0: b.L });
        V.lights.push({ x: a.target.x, y: floorY - 12, r: 40, col: [230, 200, 140], a: 0.22, t0: b.L, life: 0.18 });
      }
    });
  }
  if (a.id === 'mcSpit') {
    const T = b0.L + (b0.def.spit || -0.3), m = mcHeadPts(P.spThrow);
    if (!(a.done && a.bi < 1) && due('spit', T)) {
      Fx.kind('mcVenom', { x0: av.x + m.mouth.x, y0: av.y + m.mouth.y, x1: over, y1: chest, v: tv, ox: dir * 2, oy: -18, fly: b0.L - T, arc: 14, size: 1, t0: T, life: (b0.L - T) + 0.7, seed: 17 });
      Sfx.play('mcSplat', b0.L - t);
    }
  }
};

// ---------------------------------------------------------------- its voice
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a dry hiss through the fangs
  mcHiss(S, t) {
    S.noise(t, 0.34, { filter: 'highpass', f0: 3200, f1: 1800, gain: 0.1, attack: 0.03 });
    S.scrape(t, { dur: 0.32, f0: 5200, f1: 3600, q: 2, gain: 0.05, flutter: 95, peak: 0.15 });
  },
  // its plates rattling as it winds up
  mcRattle(S, t) {
    for (let i = 0; i < 7; i++) S.burst(t + i * 0.045 + (i % 2) * 0.01, { dur: 0.025, f: 2400 - i * 120, q: 4, gain: 0.1 + i * 0.006 });
    S.scrape(t, { dur: 0.32, f0: 1600, f1: 1100, q: 3, gain: 0.03, flutter: 44, peak: 0.8 });
  },
  // the fangs clicking shut
  mcClick(S, t) {
    S.burst(t, { dur: 0.02, f: 3000, type: 'highpass', gain: 0.22 });
    S.burst(t, { dur: 0.03, f: 1900, q: 3, gain: 0.1 });
    S.tone(t, 0.04, { type: 'square', f0: 1300, f1: 500, gain: 0.035, attack: 0.002 });
    S.thump(t, { f0: 320, f1: 150, dur: 0.04, gain: 0.08 });
  },
  // venom gathering in its throat
  mcGurgle(S, t) {
    for (let i = 0; i < 4; i++) S.drop(t + i * 0.09 + Math.random() * 0.015, 180 + i * 40, 0.07);
    S.noise(t, 0.4, { filter: 'lowpass', f0: 700, f1: 400, gain: 0.05, attack: 0.1 });
  },
  // a wet slap
  mcSplat(S, t) {
    S.burst(t, { dur: 0.16, f: 1800, f1: 300, type: 'lowpass', gain: 0.22 });
    S.thump(t, { f0: 240, f1: 90, dur: 0.1, gain: 0.14 });
    S.drop(t + 0.05, 500, 0.03); S.drop(t + 0.1, 720, 0.02);
  },
  // (more moves, Mine Crawler) Rush Bite: a fast rising rattle of feet as it pours in; the fangs crunching home;
  // the wrench, a twisting grind of plates and a thump
  mcRush(S, t) {
    for (let i = 0; i < 12; i++) S.burst(t + i * 0.022, { dur: 0.014, f: 2200 + i * 160, q: 2, gain: 0.05 + i * 0.004, air: 0.1 });
    S.swish(t, { dur: 0.28, f0: 900, fp: 2400, f1: 2000, q: 1.5, gain: 0.04, peak: 0.85, pan: 0.3 });
  },
  mcCrunch(S, t) {
    S.burst(t, { dur: 0.02, f: 3500, type: 'highpass', gain: 0.2 });
    S.burst(t, { dur: 0.08, f: 1800, f1: 900, q: 2, gain: 0.16 });
    S.thump(t, { f0: 180, f1: 60, dur: 0.1, gain: 0.22 });
    S.scrape(t + 0.02, { dur: 0.1, f0: 1400, f1: 700, q: 2, gain: 0.08, flutter: 70, peak: 0.1 });
    S.debris(t + 0.03, 2, 0.06, 1500, 3000, 0.03);
  },
  mcWrench(S, t) {
    S.burst(t, { dur: 0.03, f: 900, q: 1.5, gain: 0.12 });
    S.scrape(t, { dur: 0.26, f0: 500, f1: 1200, q: 3, gain: 0.11, flutter: 40, peak: 0.3 });
    S.thump(t, { f0: 120, f1: 55, dur: 0.12, gain: 0.24 });
  },
  // (Ore Whip) the club climbing: stone grinding on chitin, rocks knocking together
  mcGrind(S, t) {
    S.scrape(t, { dur: 0.55, f0: 260, f1: 420, q: 3, gain: 0.1, flutter: 26, peak: 0.6 });
    for (let i = 0; i < 6; i++) S.burst(t + 0.05 + i * 0.08 + (i % 2) * 0.02, { dur: 0.03, f: 900 + i * 90, q: 2.5, gain: 0.08 });
    S.thump(t + 0.3, { f0: 90, f1: 60, dur: 0.2, gain: 0.06 });
  },
  // (Ore Whip) the first blow: a whip's crack with stone in it
  mcCrack(S, t) {
    S.burst(t, { dur: 0.015, f: 5200, type: 'highpass', gain: 0.24 });
    S.burst(t, { dur: 0.05, f: 2200, q: 2, gain: 0.14 });
    S.thump(t, { f0: 200, f1: 80, dur: 0.1, gain: 0.2 });
    S.debris(t + 0.02, 3, 0.1, 1400, 2800, 0.03);
  },
  // (Ore Whip) the club brought down: a deep smash, rock splitting, stone raining down after
  mcSmash(S, t) {
    S.burst(t, { dur: 0.03, f: 3800, type: 'highpass', gain: 0.18 });
    S.thump(t, { f0: 110, f1: 36, dur: 0.34, gain: 0.42 });
    S.burst(t, { dur: 0.3, f: 1400, f1: 160, type: 'lowpass', gain: 0.28 });
    S.debris(t + 0.03, 7, 0.3, 900, 2600, 0.04);
  },
  // many feet on stone
  mcSkitter(S, t) { for (let i = 0; i < 10; i++) S.burst(t + i * 0.028 + (i * 7 % 3) * 0.006, { dur: 0.014, f: 2600 + (i % 3) * 500, q: 2, gain: 0.07, air: 0.1 }); },
});

// its numbers: sick green, dripping
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.crawler = {
  slant: 0.12, line: '#0a1406', drop: '#1c3410',
  fill: ['#f4ffd0', '#d4f27a', '#9ad028', '#4e8a14', '#1e3a0c'],
};

// (smoothing pass, 2026-12-06) keys run on, holds settle, feelers and hind end drag (not in the lash)
// (smoothing, plan 19) its own state: Ore Whip's wave down the plates, then the smoothing the three animals share
// (animalTail, animalSoften: js/foes/fogfang.js)
function mcWhipWave(p, K, td) {          // (the trail off the club reads the same wave: v0.89.1, plan 43)
  const P = ART.crawler.poses, q0 = poseAt(K, P, 'idle', td);
  for (let i = 0; i < 5; i++) {
    const q = i < 4 ? poseAt(K, P, 'idle', td + 0.09 * (1 - i / 4)) : q0;
    p['wv' + i] = p.whip + q.whip - q0.whip; p['wq' + i] = p.wl + q.wl - q0.wl;
  }
}
ART.crawler.state = function (v, p, t, a) {
  animalTail(v, p, t, a);
  if (a && a.id === 'mcWhip' && (p.whip || p.wl)) {
    mcWhipWave(p, actionKeys(a), animalClock(a, t));
  }
  animalSoften(v, p, t);
};
smoothArt(ART.crawler, { lag: { feel: 0.06, tail: 0.07 }, hold: { head: 3 } });
if (typeof MOVES !== 'undefined' && MOVES.mcLash) MOVES.mcLash.lagOff = ['tail'];

// ---------------------------------------------------------------- (plan 30) how it comes on, and how it falls
// It comes on down the wall: out of the dark above, head first, its body pouring down after it plate by plate and
// along the floor to its place, grit trickling off the wall as it comes; the head lifts, the feelers sweep, and the
// last of its tail drops off the wall and settles. It falls curling up from the tail: the tail end coils in on itself
// first and the curl runs up the body to the head like a spring winding, it rolls half over, and its legs fold in.
Object.assign(MC_POSES, {
  lfPour: mcPose({ hx: 16, hy: 42, na: -16, nl: 24, bx: -40, lf: 50, lead: 360, fang: 0.4, glow: 0.2, ripple: 0, head: -6, feel: 0.6 }),
  lfIn: mcPose({ hx: 16, hy: 42, na: -16, nl: 24, bx: -40, lf: 50, lead: 0, fang: 0.4, glow: 0.2, ripple: 9, head: -6, feel: 0.6 }),
  lfLift: mcPose({ hx: 12, hy: 54, na: 10, nl: 24, bx: -40, lf: 50, lead: 0, fang: 0.7, glow: 0.3, ripple: 9.6, head: 12, feel: 1 }),
  lfSettle: mcPose({ lf: 300, ripple: 10, fang: 0.45 }),
  lfCurl1: mcPose({ hx: 18, hy: 46, na: -6, nl: 22, bx: -36, fang: 1, head: 14, feel: 0.8, flail: 0.6, ripple: 1, coil: 0.03, veer: 0, wave: 0.2 }),
  lfCurl2: mcPose({ hx: 12, hy: 24, na: -10, nl: 16, bx: -24, bl: 16, fang: 0.9, head: 6, feel: 0, flail: 0.7, ripple: 2, coil: 0.022, veer: 0, wave: 0.2, rolled: 40 }),
});
// (its arrival's grit: where the wall is on the stage for its place, build units behind it, mirrored)
const mcWallX = v => v.u.x + (40 + 50 + 6);
ARRIVE.crawler = {
  len: 1.8,
  keys: [[0, 'lfPour', 0], [1.0, 'lfIn', 1.0, 'out'], [1.24, 'lfLift', 0.24], [1.5, 'lfLift', 0], [1.8, 'lfSettle', 0.3]],
  cues: [[0, (V, v, t) => { const x = mcWallX(v); Fx.kind('mcGrit', { x0: x - 2, x1: x + 2, tA: t, tB: t + 1.1, top: -6, floorY: v.u.y, every: 0.07, seed: 11, t0: t, life: 2 }); Sfx.play('mcSkitter'); }],
    [0.5, () => Sfx.play('mcSkitter')], [1.24, () => Sfx.play('mcRattle')]],
};
FALL.crawler = {
  len: 1.7, lie: 0.6,
  keys: [[0, 'lfCurl1', 0], [0.2, 'lfCurl1', 0.2], [1.3, 'lfCurl2', 1.1, 'in'], [1.7, 'down', 0.4]],
  at(v, s, p) {
    // the curl winds up the body from the tail: the floor path's curl grows from its far end in
    const k = LIFE.ei(s, 0.2, 1.2);
    p.coil *= 0.35 + 0.65 * k;
    p.lf = lerp(300, 120, k);
  },
  cues: [[0.05, () => Sfx.play('mcRattle')], [1.3, (V, v, t) => { Sfx.play('thud'); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 3, t0: t }); }]],
};

// ---------------------------------------------------------------- (v0.89.1, plan 43) the Mine Crawler's renewal
// Venom and weight. Venom beads at the jaws before any bite and strings down off them; the bite is two hooked mandibles
// shutting from the sides, and it splashes: lobes flung out, drops off their ends, a pool left on the floor that bubbles
// and shrinks. Its length comes down as a long furrow with the stones along it jumping, and the ore club leaves the path
// it swung, then a crater of dark rock with ore shining in the breaks. Its old effects stay under these.
{
  const X = A1FX, VN = ['#f8ffd0', '#c8f050', '#7fb422', '#3c6410', '#16260a'], CH = ['#1a0e0a', '#5c3020', '#9c5c34', '#f0c078'], RK = ['#14100e', '#4a4038', '#7c6c5c', '#d8bc88'], OR = ['#fff0c0', '#f0b850', '#a8701c', '#5a3408'], DU = ['#b09a80', '#7c6a58', '#4c4038'];
  // venom gathering at the jaws: beads that swell, string and drop, the last one the biggest
  FX_KINDS.a1mcDrool = (q, e, u, dt) => {
    const m = e.v && e.v.p ? mcHeadPts(e.v.p).mouth : null, c = m ? { x: e.v.x + m.x, y: e.v.y + (e.v.lift || 0) + m.y } : e, fy = e.v ? e.v.u.y : e.fy;
    for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed), T = i / e.n * e.life * 0.8, a = dt - T, x = c.x + (h(1) - 0.5) * 10; if (a < 0) continue; const hang = 0.12; if (a < hang) { const s = a / hang; X.ln(q, x, c.y, x, c.y + 5 * s, VN[2]); X.poly(q, [[x - 1.5, c.y + 4 * s], [x + 1.5, c.y + 4 * s], [x + 1.5, c.y + 4 * s + 2.5], [x - 1.5, c.y + 4 * s + 2.5]], VN[1]); } else { const b = a - hang, y = c.y + 5 + 300 * b * b; if (y < fy) { X.ln(q, x, y - 4 - b * 20, x, y, VN[2], 1); X.px(q, x, y, VN[0]); X.px(q, x, y + 1, VN[1]); } else { const k = (b - Math.sqrt((fy - c.y - 5) / 300)) / 0.3; if (k < 1) X.band(q, x, fy, 1 + 5 * k, 1.5, 0, 360, 0.3, 1, [VN[1], VN[2], VN[3]], k, e.seed + i); } } }
    if (!e.v) return; const s = Math.sin(Math.PI * u) * 3; for (const g of [0, 90, 180, 270]) X.shard(q, c.x, c.y, g, 2 + s * 2, 2.5, [null, VN[2], VN[1], VN[0]]);
  };
  // the mandibles: two hooked jaws of dark horn swinging shut from either side, a bright line where they meet
  FX_KINDS.a1mcPinch = (q, e, u, dt) => {
    const shut = easeIn(clamp(dt / 0.05, 0, 1)), k = clamp((dt - 0.13) / (e.life - 0.13), 0, 1), R = e.r, open = (1 - shut) * 46 + k * 14, hot = dt < 0.09;
    for (const s of [-1, 1]) { const N = 9, L = [], I = []; for (let i = 0; i <= N; i++) { const f = i / N, an = (s > 0 ? 0 : 180) + (s > 0 ? -1 : 1) * (-74 + f * 150 + open * (1 - f * 0.4)), w = (1 - f) * R * 0.42 + 0.8, cs = Math.cos(an * D2R), sn = -Math.sin(an * D2R), g = 1.1 - f * f * 0.62, px = e.x + cs * R * g + s * 1.5, py = e.y - R * 0.15 + sn * R * g * 1.1; L.push([px + cs * w, py + sn * w]); I.unshift([px - cs * w * 0.6, py - sn * w * 0.6]); }
      X.poly(q, L.map(p => [p[0] + Math.sign(p[0] - e.x), p[1] + Math.sign(p[1] - e.y)]).concat(I), hot ? VN[2] : CH[0], 1 - k); X.poly(q, L.concat(I), hot ? VN[0] : CH[1], 1 - k); X.poly(q, L.concat(L.map((p, i) => [lerp(p[0], I[N - i][0], 0.45), lerp(p[1], I[N - i][1], 0.45)]).reverse()), hot ? '#ffffff' : CH[2], 1 - k); for (let i = 1; i < N; i += 2) X.px(q, L[i][0], L[i][1], hot ? '#ffffff' : CH[3], 1 - k); }
    for (const s of [-1, 1]) for (const o of [-0.35, 0.25]) X.shard(q, e.x + s * R * (0.8 + (1 - shut) * 0.5 + k * 0.2), e.y + o * R, s > 0 ? 180 - o * 30 : o * 30, R * 0.45, 4, hot ? [null, VN[1], VN[0], '#ffffff'] : CH, 1 - k);
    if (dt > 0.04 && dt < 0.12) X.shard(q, e.x, e.y - R * 0.8, 90, R * 1.6, 5, [null, VN[1], VN[0], '#ffffff']);
  };
  // the splash: fat lobes flung out from the middle, each ending in a drop that flies on and falls
  FX_KINDS.a1mcSplash = (q, e, u, dt) => {
    const go = easeOut(Math.min(1, u * 3.2)), k = clamp((u - 0.1) / 0.32, 0, 1);
    if (k < 1) for (let i = 0; i < 10; i++) { const h = j => hash2(i, j, e.seed), a = i * 36 + h(1) * 22, L = e.r * (0.7 + 0.8 * h(2)) * go * (1 - k * 0.8); X.shard(q, e.x, e.y, a, L, e.r * 0.42 * (1 - k), [VN[3], VN[2], VN[1], u < 0.2 ? VN[0] : VN[1]]); const tx = e.x + Math.cos(a * D2R) * L, ty = e.y + Math.sin(a * D2R) * L, s = (1.5 + 2.5 * h(3)) * (1 - k * 0.6); X.poly(q, Array.from({ length: 8 }, (_, j) => [tx + Math.cos(j * 0.785) * (s + 1), ty + Math.sin(j * 0.785) * (s + 1)]), VN[3]); X.poly(q, Array.from({ length: 8 }, (_, j) => [tx + Math.cos(j * 0.785) * s, ty + Math.sin(j * 0.785) * s]), VN[1]); X.px(q, tx - 1, ty - 1, VN[0]); }
    for (let i = 0; i < 13; i++) { const h = j => hash2(i, j, e.seed + 3), a = (i * 28 + h(1) * 20) * D2R, sp = 50 + 90 * h(2) * e.r / 14, x = e.x + Math.cos(a) * sp * dt, vy = Math.sin(a) * sp - 50, y = e.y + vy * dt + 190 * dt * dt; if (y > e.fy + h(3) * 3) continue; const s = 1 + 1.6 * h(4), v = vy + 380 * dt; X.ln(q, x - Math.cos(a) * 3, y - clamp(v / 30, -4, 4), x, y, VN[2], 1, s > 1.8 ? 2 : 1); X.px(q, x, y, VN[0]); }
  };
  // the pool of it left on the floor: spread, lit along one edge, bubbles rising and popping, drying from the rim in
  FX_KINDS.a1mcPool = (q, e, u, dt) => {
    const go = easeOut(Math.min(1, dt / 0.25)), dry = clamp((u - 0.5) / 0.5, 0, 1), R = e.r * go * (1 - dry * 0.6), rr = a => R * (0.8 + 0.2 * Math.sin(a * 3 + e.seed) + 0.12 * Math.sin(a * 5 + e.seed * 2)), P = (g, o) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [e.x + Math.cos(a) * rr(a) * g, e.y + Math.sin(a) * rr(a) * 0.3 * g + o]; }), al = dry > 0.7 ? 0.5 : 1; if (R < 2) return;
    X.poly(q, P(1.06, 0.6), VN[4], al); X.poly(q, P(1, 0), VN[3], al); X.poly(q, P(0.78, 0.4), VN[2], al); X.poly(q, P(0.3, -R * 0.06), VN[1], al);
    for (let i = 0; i < 5; i++) { const b = (dt * 1.6 + hash2(i, 1, e.seed)) % 1, a = hash2(i, 2 + Math.floor(dt * 1.6 + hash2(i, 1, e.seed)), e.seed) * TAU, d = R * 0.6; if (dry > 0.6) continue; const x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.3; if (b < 0.7) { X.px(q, x, y - 1, VN[1]); X.px(q, x + 1, y - 1, VN[0]); if (b > 0.35) { X.px(q, x, y - 2, VN[0]); X.px(q, x + 1, y, VN[1]); } } else X.band(q, x, y, 2 + (b - 0.7) * 8, 1, 0, 360, 0.4, 1, [VN[1], VN[1], VN[2]], (b - 0.7) * 3, i); }
  };
  // its length slammed down: a long trench in the floor, and the stones and dust either side of it jumping
  FX_KINDS.a1mcTrench = (q, e, u) => { const gone = clamp((u - 0.6) / 0.4, 0, 1), L = e.len; for (let i = 0; i < L; i++) { const f = i / L, w = e.w * Math.sin(Math.PI * clamp(f + 0.08, 0, 1)) * (1 - gone), x = Math.round(e.x + e.dir * (L * 0.3 - i)), y = Math.round(e.y + Math.sin(f * 5) * 1.5); if (w < 0.7) continue; q.fillStyle = RK[0]; q.fillRect(x, Math.round(y - w / 2), 1, Math.ceil(w)); q.fillStyle = RK[2]; q.fillRect(x, Math.round(y + w / 2), 1, 1); if (hash2(i >> 2, 1, e.seed) > 0.6) { q.fillStyle = RK[3]; q.fillRect(x, Math.round(y + w / 2), 1, 1); } } };
  FX_KINDS.a1mcJump = (q, e, u, dt) => {
    for (let i = 0; i < 12; i++) { const h = j => hash2(i, j, e.seed), f = i / 11, T = 0.28 + 0.2 * h(1), a = dt / T, H = (10 + 18 * h(2)) * e.k; if (a > 1 && u > 0.8) continue; X.chunk(q, e.x + e.dir * e.len * (0.3 - f) + (h(5) - 0.5) * 10 * Math.min(1, a), e.y + (i % 2 ? 4 : -3) - (a < 1 ? 4 * H * a * (1 - a) : 0), 2 + 3 * h(3), i + (a < 1 ? Math.floor(dt * 24) : 0), RK); }
    for (let i = 0; i < 20; i++) { const h = j => hash2(i, j, e.seed + 4), f = i / 19; X.puff(q, e.x + e.dir * e.len * (0.32 - f), e.y + (i % 2 ? 5 : -4) * (0.5 + easeOut(u) * 1.6) - u * 8 * h(1), (3 + 3.5 * h(2)) * (0.6 + 0.5 * easeOut(u)), clamp((u - 0.05) / (0.45 + 0.35 * h(3)), 0, 1), DU, e.seed + i, 0.75); }
  };
  FX_FLOOR.add('a1mcPool'); FX_FLOOR.add('a1mcTrench');
  // the run in: its legs' prints pricked along the floor both sides, each with a flick of grit, one after another
  FX_KINDS.a1mcPrints = (q, e, u, dt) => { const n = Math.round(Math.abs(e.x1 - e.x0) / 6); for (let i = 0; i < n; i++) { const a = dt - i / n * e.run; if (a < 0) continue; const x = lerp(e.x0, e.x1, i / n), s = i % 2 ? 1 : -1, y = e.y + s * 6 - 2, k = clamp((a - 0.2) / (e.life - e.run - 0.2), 0, 1); if (hash2(i, 1, e.seed) > k) { X.px(q, x, y, RK[0]); X.px(q, x + 1, y, RK[0]); } if (a < 0.24) { const g = a / 0.24; X.puff(q, x - e.dir * g * 8, y - 2 - g * 5, 2 + 3 * hash2(i, 2, e.seed), g, DU, e.seed + i, 0.75); } } };
  // the ore club landing: dark rock broken up round it in wedges, ore shining in the breaks, lumps of it thrown
  FX_KINDS.a1mcOre = (q, e, u, dt) => {
    const rise = dt < 0.05 ? easeOut(dt / 0.05) : dt < 0.3 ? 1 : 1 - easeIn((dt - 0.3) / 0.35);
    if (e.big) X.bank(q, { x: e.x, y: e.y, n: 18, w: e.r * 2.2, r: 7, rise: 9, seed: e.seed + 8 }, u, DU);
    if (dt < 0.12) for (let i = 0; i < 8; i++) X.shard(q, e.x, e.y - (e.big ? 6 : 0), i * 45 + 22, e.r * (0.9 + 0.5 * hash2(i, 5, e.seed)), e.r * 0.3, [null, OR[1], OR[0], '#ffffff']);
    if (e.big && rise > 0) for (let i = 0; i < 9; i++) { const f = i / 8 - 0.5, h = hash2(i, 1, e.seed), L = e.r * (0.55 + 0.6 * h) * rise, x = e.x + f * e.r * 2, a = -90 + f * 84; X.shard(q, x, e.y + (i % 2) * 3 - 1, a, L, 10, RK); X.shard(q, x + 1, e.y + (i % 2) * 3 - 1, a, L * 0.6, 3, [null, OR[2], OR[1], OR[0]]); }
    X.debris(q, { x: e.x, y: e.y - 6, n: e.big ? 12 : 7, sp: e.big ? 130 : 100, up: e.big ? 170 : 90, dir: e.big ? 0 : e.dir, fy: e.fy, size: e.big ? 6 : 4, seed: e.seed + 1, lie: 0.8 }, dt, RK); X.debris(q, { x: e.x, y: e.y - 6, n: e.big ? 6 : 3, sp: 110, up: e.big ? 190 : 110, dir: e.big ? 0 : e.dir, fy: e.fy, size: 3.5, seed: e.seed + 6, lie: 0.8 }, dt, [OR[3], OR[2], OR[1], OR[0]]);
  };
  FX_KINDS.a1mcBreak = (q, e, u, dt) => X.cracks(q, e, u, dt, OR); FX_FLOOR.add('a1mcBreak');
  X.ghosts(ART.crawler, '#9c5c34', { mcRush: [-0.3, 0.02], mcFlurry: [-0.06, 0.02], mcDrop: [-0.12, 0.02] });

  const ax0 = ART.crawler.actFx;
  ART.crawler.actFx = function (V, a, t, due, dir) {
    ax0.call(this, V, a, t, due, dir);
    const av = V.of(a.actor), id = a.id; if (!X.on || !av) return;
    const st = a.move.ranged ? a.actor : V.strikeAt(a), G = [190, 250, 90], sd = 900 + ((a.t0 * 10) | 0);
    const put = (k, T, kind, o, glow, col) => { if (due('43' + k, T)) { Fx.kind(kind, Object.assign({ dir, t0: T, seed: sd + k.length * 3 + k.charCodeAt(k.length - 1) }, o)); if (glow) X.glow(V, { x: o.x, y: o.y, r: glow, col: col || G, a: 0.32, t0: T }); } };
    const drool = (k, T, life, n) => { if (due('43d' + k, T)) { const m = mcHeadPts(av.p || MC_POSES.idle).mouth; Fx.kind('a1mcDrool', { v: av, ox: m.x, oy: m.y, n, t0: T, life, seed: sd + n }); X.glow(V, { follow: av, r: 44, col: G, a: 0.22, t0: T, life, grow: true }); } };
    const bite = (k, L, c, r, wet) => { put('p' + k, L - 0.05, 'a1mcPinch', { x: c.x, y: c.y, r, life: 0.34 }, r * 3); if (wet) { put('s' + k, L, 'a1mcSplash', { x: c.x, y: c.y, r: wet, fy: c.fy + 2, life: 0.8 }); put('o' + k, L + 0.12, 'a1mcPool', { x: c.fx, y: c.fy + 2, r: wet * 1.5, life: 2.6 }); } };
    const g = av.p && av.p.gait || 0;          // (its walk leaves it bent a little aside; the view keeps that apart from the pose)
    if (id === 'mcWhip') X.trail(V, a, t, { pt: (p, K, at) => { p = Object.assign({}, p, { gait: g }); if (p.whip || p.wl) mcWhipWave(p, K, at); const S = mcJoints(p).segs, e = S[MC_SEG - 1].c, c = mcAdd(e, mcSub(e, S[MC_SEG - 2].c), 2); return { x: -c.x, y: -c.h + c.d * MC.tilt }; }, len: 0.12, w: 11, T: [OR[0], '#b89870', '#6a5440'], min: 30 });
    if (id === 'mcLash') X.trail(V, a, t, { pt: p => mcHeadPts(Object.assign({}, p, { gait: g })).head, len: 0.1, w: 13, T: ['#e0cfa0', '#9c7a50', '#5c4030'], min: 30 });
    a.blows.forEach((b, i) => {
      if (a.done && i >= a.bi) return;
      const c = X.hit(V, a, b, dir), L = b.L; if (!c) return;
      if (id === 'mcDrop') { put('d', L - 1.1, 'a1mcDrool', { x: c.fx, y: -6, fy: c.fy + 2, n: 5, life: 1.1 }); bite('a', L, { x: c.fx, y: c.y - 4, fx: c.fx, fy: c.fy }, 17, 20); }
      if (id === 'mcLash') {
        const k = i === 2 ? 1.5 : i ? 0 : 1;
        if (k) { put('t' + i, L, 'a1mcTrench', { x: c.fx, y: c.fy + 2, len: 90 * (k > 1 ? 1.2 : 1), w: 5 * k, life: 2 }); put('j' + i, L, 'a1mcJump', { x: c.fx, y: c.fy + 2, len: 90 * (k > 1 ? 1.2 : 1), k, life: 1.1 }, 46 + k * 14, [255, 214, 150]); if (k > 1) put('b', L, 'a1mcBreak', { x: c.fx, y: c.fy + 2, n: 7, r: 36, hot: 0.5, life: 2.2 }); }
        else put('n', L, 'a1mcOre', { x: c.x, y: c.y, r: 13, fy: c.fy + 2, life: 0.8 }, 34, [255, 214, 150]);
      }
      if (id === 'mcFlurry') { if (!i) drool('f', L - 0.5, 0.4, 3); if (i === 4) drool('g', L - 0.4, 0.3, 3); bite('f' + i, L, { x: c.x, y: c.y + (i % 2 ? 5 : -3), fx: c.fx, fy: c.fy }, i === 4 ? 16 : 11, i === 4 ? 16 : 0); }
      if (id === 'mcRush') {
        if (!i) { put('r', a.t0 + 0.08, 'a1mcPrints', { x0: a.actor.x, x1: st.x, y: st.y + 2, run: 0.42, life: 1.8 }); bite('r', L, c, 14, 11); }
        else { put('w', L, 'a1mcPinch', { x: c.x, y: c.y, r: 17, life: 0.36 }, 50); put('ws', L, 'a1mcSplash', { x: c.x, y: c.y, r: 15, fy: c.fy + 2, life: 0.8 }); put('wj', L, 'a1mcJump', { x: c.fx, y: c.fy + 2, len: 50, k: 0.7, life: 0.9 }); }
      }
      if (id === 'mcWhip') { const big = b.def.club === 2; put('k' + i, L, 'a1mcOre', { x: big ? c.fx : c.x, y: big ? c.fy + 1 : c.y, big, r: big ? 28 : 16, fy: c.fy + 2, life: big ? 1.5 : 0.9 }, big ? 84 : 46, [255, 206, 120]); if (big) put('b', L, 'a1mcBreak', { x: c.fx, y: c.fy + 2, n: 9, r: 48, hot: 1, life: 2.6 }); }
      if (id === 'mcSpit') { drool('s', L - 1.15, 0.8, 6); put('s', L, 'a1mcSplash', { x: c.fx, y: c.y, r: 22, fy: c.fy + 2, life: 0.9 }, 60); put('o', L + 0.12, 'a1mcPool', { x: c.fx, y: c.fy + 2, r: 30, life: 2.8 }); }
    });
  };
}
