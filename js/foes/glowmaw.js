'use strict';
// THE GLOWMAW's body (moves: glowmaw-moves.js; effects: glowmaw-fx.js). The look picked 2026-12-19 (A, the Rib Hound: tools/stair-beasts.js,
// docs/look/foes/area3act1/2-glowmaw.png), taken apart here so it can move. A starved hound, all legs, neck and jaw; its side has worn thin enough to
// see in, and there are three ribs to light.
//
// Pose channels (x+ toward the party; feet are where they stand on the boards, whatever the body does):
//   bx air cr   the body shifted, off the floor, and sunk      pit   nose up (minus) or down, degrees
//   na nl       the neck's angle and length                    hd jaw  the head's angle; the mouth open 0..1
//   tl          the tail's angle                               mn    the mane stood up
//   h1 h2 f1 f2 each foot from where it stands at rest (near hind, far hind, near front, far front), with y: lifted
//   ht ft       the hind and the front feet trailing as in a leap 0..1
//   yw          turning round 0..1 (1: it faces away)          go gait  running
//   hot         the glow of the hollow      sag  how far gone it is (the fall)      ai  the head turned to what it's aiming at 0..1
// and worked out as it goes (state()): lit (ribs, eased), gu (an ember on its way down its neck), at (what it looks at)

const GLWK = { pal: {}, ramps: { hide: ['#08070b', '#16121c', '#2c2532', '#6c6072'], hideF: ['#050407', '#0d0a11', '#1a151f', '#352e3a'], claw: ['#2c2422', '#6a5c50', '#a89880', '#e0d4bc'], gum: ['#2a0808', '#6a1c14', '#b04828', '#ffa860'], tongue: ['#5a140c', '#a83018', '#f07030', '#ffc880'] } };
const GLW_T = ['#060509', '#0f0c14', '#1c1722', '#2e2734', '#494050', '#73677a'].map(PK), GLW_TF = GLW_T.slice(0, 4);
const GLW_FEET = { h1: -22, h2: -14, f1: 21, f2: 16 };

const GLW_BASE = { fl: 1, adv: 0, bx: 0, air: 0, cr: 0, pit: 0, na: -35, nl: 17, hd: 18, jaw: 0.08, tl: 152, mn: 0, h1x: 0, h1y: 0, h2x: 0, h2y: 0, f1x: 0, f1y: 0, f2x: 0, f2y: 0, ht: 0, ft: 0, yw: 0, go: 0, gait: 0, hot: 0.34, sag: 0, ai: 0, lit: 0, gu: -1, tw: 0 };
const GLW_POSES = (function () {
  const b = (o, from = GLW_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.glwSet = b({ cr: 5, bx: -5, pit: 2, na: -18, hd: 14, tl: 170 });
  P.glwRun = b({ adv: 1, go: 1, na: -14, nl: 18, hd: 10, jaw: 0.2, tl: 186, cr: 1 });
  P.glwTurn = b({ adv: 1, yw: 1, cr: 3, na: -30, hd: 22, tl: 165, f1x: 4, f1y: 3 });
  P.glwHome = b({ adv: 0, yw: 1, go: 1, na: -24, hd: 16, tl: 180 });
  // ---- Snap. Back on its haunches with its head up; out with everything, and shut; a shake each way; and again, longer
  P.snCoil = b({ adv: 1, bx: -10, cr: 6, pit: -7, na: -62, nl: 15, hd: 2, jaw: 0.25, tl: 196, mn: 0.7, f1x: -4, f2x: 4, h1x: 2 });
  P.snOpen = b({ adv: 1, bx: 12, cr: 3, pit: 5, na: 2, nl: 20, hd: 2, jaw: 1, tl: 176, mn: 0.4, f1x: 15, f2x: 9, h1x: -6, h2x: -5, ht: 0.2 });
  P.snBite = b({ bx: 15, jaw: 0.05, na: 8, hd: 12 }, P.snOpen);
  P.snShakeA = b({ bx: 8, pit: 1, na: -16, hd: -16, nl: 18, tl: 196, tw: 1 }, P.snBite);
  P.snShakeB = b({ bx: 10, pit: 5, na: 10, hd: 34, nl: 18, tl: 152, tw: -1 }, P.snBite);
  P.snCoilB = b({ bx: -5, cr: 5, pit: -9, na: -58, nl: 15, hd: -4, jaw: 0.5, mn: 1, f1x: 6, f2x: 2 }, P.snCoil);
  P.snOpenB = b({ bx: 16, cr: 5, pit: 8, f1x: 20, f2x: 13, h1x: -9, h2x: -8, ht: 0.35, mn: 0.8 }, P.snOpen);
  P.snBiteB = b({ bx: 20, jaw: 0, na: 14, hd: 20 }, P.snOpenB);
  P.snHold = b({ bx: 17, cr: 8, pit: 10, na: 20, hd: 30, tl: 160 }, P.snBiteB);
  P.snLet = b({ adv: 1, bx: 2, cr: 2, na: -30, hd: 10, jaw: 0.2, f1x: 6, f2x: 3, tl: 170 });
  // ---- Gulp. Over the ember without stopping, the head straight down on it, thrown back to get it down
  P.guOver = b({ adv: 1, bx: 4, cr: 3, pit: 5, na: 4, hd: 40, jaw: 0.8, nl: 18, tl: 198, f1x: 6, f2x: -4, h1x: -4 });
  P.guEat = b({ bx: 4, cr: 9, pit: 13, na: 44, hd: 52, jaw: 0.35, nl: 19, f1x: 8, f2x: 10 }, P.guOver);
  P.guSwallow = b({ adv: 1, go: 0.85, bx: -3, cr: 1, pit: -8, na: -70, nl: 18, hd: -38, jaw: 0.3, tl: 160, mn: 0.5, f1x: 2 });
  // ---- Rib Light. Side on, low; up on its hind legs with the burning side out; and the whole of it dropped on them
  P.baTurn = b({ adv: 1, bx: -6, cr: 7, pit: 3, na: -50, nl: 15, hd: 34, tl: 200, mn: 1, hot: 0.6, f1x: -5, f2x: -3 });
  P.baLoad = b({ adv: 1, bx: -9, cr: -2, pit: -34, na: -74, nl: 15, hd: 26, tl: 205, mn: 1, hot: 0.9, f1x: 1, f1y: 22, f2x: 1, f2y: 26, ft: 0.8, h1x: -2, h2x: -2 });
  P.baSlam = b({ adv: 1, bx: 25, cr: 9, pit: 13, na: -58, nl: 14, hd: 40, tl: 182, mn: 0.4, hot: 1.1, f1x: 26, f2x: 21, h1x: 4, h2x: 4, ht: 0.35 });
  P.baSlamF = b({ bx: 21, cr: 12, pit: 10, na: -44 }, P.baSlam);
  P.baOff = b({ adv: 1, bx: 3, cr: 3, na: -40, hd: 18, f1x: 8, f2x: 4, hot: 0.4, tl: 165 });
  // ---- Flare. Feet set wide; a rib, a rib, a rib, its head going up a notch with each; the jaw off its hinge; and out
  P.frBrace = b({ cr: 5, bx: -3, pit: 1, na: -28, hd: 24, tl: 172, mn: 0.3, f1x: 7, f2x: 2, h1x: -7, h2x: -4 });
  P.frOne = b({ cr: 4, pit: -3, na: -42, hd: 14, mn: 0.5, hot: 0.5 }, P.frBrace);
  P.frTwo = b({ cr: 3, pit: -7, na: -56, hd: 4, mn: 0.75, hot: 0.8, bx: -5 }, P.frBrace);
  P.frThree = b({ cr: 2, pit: -11, na: -70, hd: -8, mn: 1, hot: 1.1, bx: -7 }, P.frBrace);
  P.frUp = b({ cr: 0, pit: -17, na: -84, hd: -34, jaw: 0.35, nl: 19, mn: 1, hot: 1.4, bx: -10, tl: 205 }, P.frBrace);
  P.frUpB = b({ pit: -19, na: -90, hd: -42, jaw: 0.6, bx: -12 }, P.frUp);
  P.frOpen = b({ cr: 6, pit: 4, na: -16, hd: 8, jaw: 1.35, nl: 21, mn: 1, hot: 1.5, bx: 6, tl: 180, ai: 1 }, P.frBrace);
  P.frA = b({ cr: 8, bx: 3, pit: 6, hd: 10, tl: 184 }, P.frOpen);
  P.frB = b({ cr: 5, bx: 7, pit: 2, na: -22, tl: 174 }, P.frOpen);
  P.frEnd = b({ cr: 3, pit: -2, na: -34, hd: -4, jaw: 0.7, hot: 0.2, ai: 0, mn: 0.2 }, P.frBrace);
  P.frSag = b({ cr: 9, pit: 6, na: 4, hd: 48, jaw: 0.4, hot: 0.05, tl: 120, mn: 0 }, P.frBrace);
  // ---- coughing one up, dazed, coming in, falling
  P.glwCough = b({ bx: 4, cr: 5, pit: 9, na: 8, hd: 40, jaw: 0.95, tl: 190, mn: 0.6 });
  P.glwDaze = b({ cr: 12, pit: 9, na: 18, hd: 58, jaw: 0.5, tl: 112, f1x: 7, f2x: -4, h1x: -4, hot: 0.05 });
  P.arSniff = b({ cr: 8, pit: 12, na: 38, hd: 44, nl: 19, jaw: 0, tl: 168, f1x: 5 });
  P.arWalk = b({ cr: 8, pit: 10, na: 34, hd: 42, nl: 19, jaw: 0, tl: 160, go: 0.8 });
  P.arUp = b({ na: -62, hd: 10, nl: 18, tl: 200, pit: -3 });
  P.arGrowl = b({ cr: 6, pit: 4, na: -12, hd: 20, jaw: 0.55, mn: 1, hot: 0.9, tl: 198, f1x: 6, h1x: -4 });
  P.flHit = b({ bx: -8, pit: -8, na: -78, hd: -24, jaw: 0.8, tl: 205, f1y: 5, f1x: 3 });
  P.flHind = b({ bx: -5, cr: 11, pit: -20, na: -50, hd: 6, jaw: 0.5, tl: 130, h1x: 7, h2x: 6, sag: 0.4 });
  P.flTry = b({ bx: -3, cr: 8, pit: -10, na: -60, hd: -2, jaw: 0.3, tl: 140, h1x: 5, h2x: 3, sag: 0.4 }, P.flHind);
  P.flDown = b({ bx: 0, cr: 23, pit: 2, na: 6, nl: 18, hd: 22, jaw: 0.25, tl: 128, f1x: 15, f2x: 12, h1x: 9, h2x: 10, hot: 0.1, sag: 1 });
  P.flStill = b({ cr: 24, na: 22, hd: 26, jaw: 0.12, tl: 112, hot: 0 }, P.flDown);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function glwRig(p) {
  const go = clamp(p.go, 0, 1), cx0 = Math.cos(clamp(p.yw, 0, 1) * Math.PI), cx = Math.abs(cx0) < 0.22 ? (cx0 < 0 ? -0.22 : 0.22) : cx0, ph = (p.gait || 0) / 2 * (cx0 < 0 ? -1 : 1);
  const bob = go * Math.sin(ph * TAU * 2 + 0.6), G = { cx };
  const cr = p.cr + go * 1.4 * bob, pit = p.pit + go * 5 * Math.sin(ph * TAU + 0.9);
  const F = G.F = clbFrame({ x: p.bx, y: -33 - p.air + cr }, pit), M = G.M = q => ({ x: q.x * cx, y: q.y });
  // each leg: from the body to a foot that stands where it stands
  const leg = (key, hx, hy, off, hind) => {
    const A = F(hx, hy), tr = hind ? p.ht : p.ft, st = clbStep(ph + off, 26, hind ? 8 : 10), w = go * (st[1] > 0 ? 1 : 0), lift = lerp(p[key + 'y'], st[1], go), T = { x: GLW_FEET[key] + lerp(p[key + 'x'], st[0] + p.bx, go), y: -2 - lift - p.air };
    const k = Math.max(tr, w * 0.55 * Math.sin(Math.PI * clamp(st[1] / 8, 0, 1))), O = hind ? { x: lerp(-5, 8, k), y: lerp(-10, -11, k) } : { x: lerp(1, -8, k), y: lerp(-8, -6.5, k) }, l1 = hind ? 15.3 : 14.3, l2 = hind ? 13.6 : 12.4;
    let H = clbOff(T, O.x, O.y); const D = Math.hypot(H.x - A.x, H.y - A.y), m = l1 + l2 - 0.4; if (D > m) { const q = clbMix(A, H, m / D); T.x += q.x - H.x; T.y += q.y - H.y; H = q; }
    return [A, clbBend(A, H, l1, l2, hind ? -1 : 1), H, T];
  };
  G.h1 = leg('h1', -23, -2, 0, true); G.h2 = leg('h2', -17, 1, 0.12, true); G.f1 = leg('f1', 17, 0, 0.52, false); G.f2 = leg('f2', 13, 3, 0.64, false);
  const nb = G.nb = F(18, -6), na = (p.na + pit * 0.5) * D2R, e = G.ne = { x: nb.x + Math.cos(na) * p.nl, y: nb.y + Math.sin(na) * p.nl }; G.nm = { x: lerp(nb.x, e.x, 0.5) + Math.sin(na) * 2.4, y: lerp(nb.y, e.y, 0.5) - Math.cos(na) * 2.4 };
  G.hinge = clbOff(e, 1, 0.5); G.up = p.hd - 4 - 19 * p.jaw; G.lo = p.hd + 6 + 25 * p.jaw; G.win = F(3, 3); G.pit = pit; G.mouth = castAt(G.hinge, p.hd + 2)(15);
  return G;
}
function glwLeg(L, r, far, R, M, hind) {
  clbLimb(L.map(M), r, clbFur(far ? GLW_TF : GLW_T, 0, far ? 3 : 5, 7, 1.5)); const e = L[3];
  for (let i = 0; i < 3; i++) { const t = { x: e.x + r[3] + 1.6 + (i - 1) * 2.4, y: e.y + 1.2 }; prPart(); prCap(M(e), M(t), r[3] * 0.8, 1.1, far ? R.hideF : R.hide); prPart(); prNoRim(); prLine(M(t), M(clbOff(t, 1.6 + r[0] * 0.14, 0.8)), R.claw.m); prDot(M(clbOff(t, 0.6, -0.4)), R.claw.l); }
}
function glwJaws(G, p, R) {
  const { M, hinge: h, up, lo } = G, l = 25 + 2 * p.jaw, t = 9, U0 = castAt(h, up), D0 = castAt(h, lo), U = (k, s = 0) => M(U0(k, s)), D = (k, s = 0) => M(D0(k, s)), gap = lo - up > 14, fire = clamp(p.hot * 0.75 + 0.15 * p.lit, 0, 1.2) * (1 - p.sag);
  if (gap) {
    prPart(); prNoRim(); prPoly([U(1), U(l * 0.5), U(l * 0.88), D(l * 0.84), D(l * 0.5), D(1)], R.gum, 0.5);
    for (let k = 0; k < l * 0.62; k++) for (let s = 0; s <= 1; s += 0.06) { const v = fire * (1 - k / l * 1.3) * 4.4 - Math.abs(s - 0.5) * 2; if (v > 0.6) { const q = clbMix(U(k), D(k), s); prDot(q, CLB_G[clamp(Math.floor(v), 0, 4)], true); } }
    const m = (up + lo) / 2 + 7, P = clbCurve(castAt(h, m)(3), m, 8, l * (0.6 + 0.2 * p.jaw) / 7, 0.2, 9, 1 + p.tw); prPart(); prChain(P.map(M), P.map((_, i) => 2.2 - i * 0.2), R.tongue);
  }
  const fur = s => clbFur(GLW_T, 0, s, 6, 1.4);
  clbLimb([D(-1), D(l * 0.5, t * 0.16), D(l * 0.94, -0.5)], [t * 0.5, t * 0.36, t * 0.2], fur(8)); clbTeeth(D0(l * 0.3, -t * 0.22), D0(l * 0.95, -t * 0.2), 7, 3.6, -1, M);
  clbLimb([U(-2), U(l * 0.3, -t * 0.2), U(l * 0.66, -t * 0.08), U(l, 0.5)], [t * 0.68, t * 0.62, t * 0.42, t * 0.28], fur(6)); clbTeeth(U0(l * 0.26, t * 0.36), U0(l * 0.98, t * 0.26), 7, 3.9, 1, M);
  // a slit of an eye far back, and a nostril. It goes out with the rest of it
  prPart(); prNoRim(); const dk = p.sag > 0.8; prLine(U(l * 0.16, -t * 0.28), U(l * 0.36, -t * 0.12), dk ? GLW_T[4] : CLB_G[3]); if (!dk) prDot(U(l * 0.3, -t * 0.16), CLB_G[4]); prLine(U(l * 0.1, -t * 0.46), U(l * 0.4, -t * 0.26), GLW_T[0]); prDot(U(l * 0.93, -t * 0.1), GLW_T[0]);
}

ART.glowmaw = {
  rest: 'idle', facing: 'left', poses: GLW_POSES, mass: 1.5, stride: 26, stepSfx: 'glwStep', noSwing: true, hz: 60, hitY: 30, hitX: 14, front: 26, tall: 60, wide: 104, face: { x: 43, y: -46, size: 34 },
  shoulder: () => ({ x: 18, y: -38 }),
  hurt: (h, p) => ({ bx: p.bx - 6, pit: p.pit - 6, na: p.na - 16, hd: p.hd - 14, jaw: Math.max(p.jaw, 0.7), cr: p.cr + 3, tl: p.tl + 14, mn: 1 }),
  // Standing by: ribs going in and out, the tail low. Every so often it noses along the boards for something to eat. With an ember lying
  // there it can't look at anything else: down on its front legs, its mouth wet. Aimed at: the mane goes up
  idle(p, t, id, c) {
    const v = c && c.glwV, q = t + id * 2.7, br = Math.sin(q * 2.1), dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0;
    p.cr += 0.7 * br; p.hd += 1.2 * Math.sin(q * 1.3); p.tl += 6 * Math.sin(q * 0.9) + 2 * Math.sin(q * 2.3); p.hot += 0.07 * br;
    const T = q % 10, want = v && v.glwSees ? 1 : 0, A = v ? v.glwW || (v.glwW = { k: 0, a: 0, t }) : { k: 0, a: 0, t }, dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (want ? dt : -dt) / 0.4, 0, 1); A.a = clamp(A.a + (c && c.aimed ? dt : -dt) / 0.2, 0, 1);
    const w = smooth(A.k) * (1 - dz), aim = smooth(A.a) * (1 - dz), sn = castBump(T, 4.4, 7.2, 0.6, 0.5) * (1 - w) * (1 - aim) * (1 - dz);
    if (sn > 0) { const s = Math.sin(T * 17) * castBump(T, 5.1, 6.9, 0.15, 0.15); p.na = lerp(p.na, 40, sn); p.hd = lerp(p.hd, 46 + s * 2, sn); p.cr += 7 * sn; p.pit += 9 * sn; p.nl += 2 * sn; p.bx += (3 + 4 * Math.sin((T - 4.4) * 1.1)) * sn; p.f1x += 4 * sn; }
    if (w > 0) { p.cr += 6 * w; p.pit += 7 * w; p.na = lerp(p.na, -2, w); p.hd = lerp(p.hd, 26, w); p.jaw = lerp(p.jaw, 0.34 + 0.1 * Math.sin(t * 5), w); p.tl += (14 + 10 * Math.sin(t * 8)) * w; p.f1x += 5 * w; p.f2x += 3 * w; }
    if (aim > 0) { p.mn = Math.max(p.mn, aim); p.na += 10 * aim; p.jaw = Math.max(p.jaw, 0.3 * aim); p.cr += 2 * aim; }
    if (dz > 0) { const D = GLW_POSES.glwDaze; for (const k in D) if (!['fl', 'adv', 'go', 'gait', 'lit', 'gu', 'yw'].includes(k)) p[k] = lerp(p[k], D[k], dz); p.hd += 5 * Math.sin(t * 1.9) * dz; p.bx += 2.4 * Math.sin(t * 1.9 - 0.7) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u), L = v.glwL || (v.glwL = { n: u.lit || 0, t }), dt = clamp(t - L.t, 0, 0.1); L.t = t;
    v.glwSees = !mine && View.F && emfFree(View.F).length > 0;
    const want = v.glwAteT != null && t < v.glwAteT + 0.5 ? Math.min(L.n, u.lit || 0) : u.lit || 0; L.n += clamp(want - L.n, -dt * 4, dt * 3.4); p.lit = L.n;
    p.gu = v.glwAteT != null && t >= v.glwAteT && t < v.glwAteT + 0.55 ? (t - v.glwAteT) / 0.55 : -1;
    if (v.glwCoughT != null && t >= v.glwCoughT && t < v.glwCoughT + 0.7) { const s = t - v.glwCoughT, k = s < 0.12 ? smooth(s / 0.12) : 1 - smooth((s - 0.3) / 0.4), D = GLW_POSES.glwCough; for (const c of ['bx', 'cr', 'pit', 'na', 'hd', 'jaw', 'tl', 'mn']) p[c] = lerp(p[c], D[c], k); }
    // Flare: three notches of light while it breathes in; then its head follows the one it's breathing at
    if (mine && a.id === 'glwFlare') { const q = t - a.t0; if (q < 2.2) p.lit = Math.max(0, GLW_FULL) * 1; for (const s of [0.5, 0.9, 1.3]) p.hot += 0.7 * castBump(q, s, s + 0.34, 0.06, 0.26); }
    if (p.ai > 0 && mine) {
      const at = glwAimAt(a, t); if (at) { const G = glwRig(p), h = G.hinge, an = Math.atan2(at.y - v.y - h.y, (at.x - v.x) * dir - h.x) / D2R; p.hd = lerp(p.hd, clamp(an, -20, 50), p.ai); }
    }
    const dg = View.dragOf(v, t); p.tl += clamp(dg * 1.1, -22, 22); v.glwP = p; { const G = v.glwG = glwRig(p), w = q => ({ x: v.x + dir * q.x * G.cx, y: v.y - (v.lift || 0) + q.y }); v.glwMouth = w(G.mouth); v.glwSide = w(G.win); }
  },
  draw(p, st, o = {}) {
    castRamps(GLWK); const R = GLWK.R, G = glwRig(p), { F, M, cx } = G, t = st.t || 0, far = Math.abs(cx) < 0.62;
    prBegin(-104, -122 - p.air, 104, 14);
    const dirM = a => Math.atan2(Math.sin(a * D2R), Math.cos(a * D2R) * cx) / D2R, quill = (x, y, a, l, w) => { const q = M(F(x, y)); return [q.x, q.y, dirM(a + G.pit), l, w]; };
    // the tail: a long thin whip with a tuft on the end
    { const b = F(-27, -3), P = clbCurve(b, p.tl + G.pit * 0.6, 12, 3.6, 0.42, 12, 0.4 + p.tl * 0.05).map(q => { const m = M(q); return { x: m.x, y: Math.min(m.y, -1) }; }); clbLimb(P, P.map((_, i) => 2.4 - i * 0.13), clbFur(GLW_T, 0, 2, 6, 1.2)); const e = P[11], a = Math.atan2(e.y - P[9].y, e.x - P[9].x) / D2R; clbQuills([[e.x, e.y, a, 8, 1.4], [e.x, e.y, a - 28, 9, 1.4], [e.x, e.y, a + 26, 6, 1.3]], R.hide); }
    glwLeg(G.h2, [5, 3, 1.9, 1.7], true, R, M, true); glwLeg(G.f2, [4, 2.5, 1.8, 1.7], true, R, M, false);
    clbQuills(Array.from({ length: 13 }, (_, i) => { const k = i / 12, up = p.mn * (0.4 + 0.6 * k); return quill(lerp(-24, 22, k), lerp(-7, -12, k) + Math.sin(k * 3.1) * -3, 205 - k * 22 + (i % 3) * 6 + 34 * up, 7 + 6 * Math.sin(k * 3.14) + (i % 2) * 2.5 + 4 * up, 1.5); }), R.hide);
    // the body: chest, waist, haunch and shoulder in one
    const f2 = clbFrame(M(F.o), G.pit * (cx < 0 ? -1 : 1)), sq = (x, rx) => [x * Math.abs(cx) * (cx < 0 ? -1 : 1), lerp(Math.min(rx, 12), rx, Math.abs(cx))], lump = (x, y, rx, ry, z, tn = 0) => { const [X, r] = sq(x, rx); return [X, y, r, ry, z, cx < 0 ? -tn : tn]; };
    clbMass(f2, [lump(6, 1, 18, 13.5, 11, 6), lump(-11, -2, 14, 7.6, 8, -4), lump(-23, -2, 10, 9.5, 9), lump(18, -3, 9, 10, 9)], clbFur(GLW_T, (x, v) => Math.PI - 0.25 + v * 0.03, 4, 8, 1.6));
    if (!far) clbRibs(M(G.win), 15.5 * Math.abs(cx), 9.6, (G.pit + 5) * (cx < 0 ? -1 : 1), 3, p.lit, p.hot * (1 - p.sag), GLW_T, t);
    clbLimb([G.nb, G.nm, G.ne].map(M), [7.5, 5.6, 5], clbFur(GLW_T, 0, 9, 7, 1.5));
    { const na = Math.atan2(G.ne.y - G.nb.y, G.ne.x - G.nb.x) / D2R, N = [[G.nb, -8, 224], [G.nm, -6, 236], [G.ne, -6, 248]]; clbQuills(N.map(([q, s, d], i) => { const m = M(clbOff(q, -Math.sin(na * D2R) * s * -1, Math.cos(na * D2R) * s)); return [m.x, m.y, dirM(d + na * 0.35 - 12 + 20 * p.mn), 10 + i + 4 * p.mn, 1.7]; }), R.hide); }
    if (p.gu >= 0) { const k = smooth(p.gu), q = k < 0.45 ? clbMix(G.hinge, G.nb, k / 0.45) : clbMix(G.nb, G.win, (k - 0.45) / 0.55); prPart(); prNoRim(); clbEmber(M(q), 3.2); }          // (an ember on its way down, seen through its skin)
    glwJaws(G, p, R);
    { const h = M(clbOff(G.hinge, -2, -6)); clbQuills([[h.x, h.y, dirM(225 + p.hd * 0.5 + 18 * p.mn), 10, 1.6], [M(clbOff(G.hinge, 1, -7)).x, h.y - 0.6, dirM(246 + p.hd * 0.5 + 14 * p.mn), 8, 1.4]], R.hideF); }
    glwLeg(G.h1, [6.6, 3.6, 2.1, 1.8], false, R, M, true); glwLeg(G.f1, [5.2, 2.9, 2, 1.8], false, R, M, false);
    sprKeep(st, true, o.tint, '#b8a0c0');
  },
};
// who it's breathing at just now, going over from one to the next between its breaths
function glwAimAt(a, t) {
  const B = a.blows, pt = b => { const v = View.of(b.tgt || a.target); return v ? { x: v.u.x, y: v.u.y - 22 } : null; }; let i = 0; while (i < B.length - 1 && t > B[i].L + 0.12) i++;
  const q = pt(B[i]); if (!i || !q) return q; const o = pt(B[i - 1]); if (!o) return q; const k = smooth(clamp((t - B[i - 1].L - 0.12) / (B[i].L - B[i - 1].L - 0.2), 0, 1)); return { x: lerp(o.x, q.x, k), y: lerp(o.y, q.y, k) };
}
smoothArt(ART.glowmaw, { lag: { tl: 0.08, mn: 0.04 }, hold: { pit: 0.6, hd: 0.8, na: 0.8 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.glowmaw = { slant: 0, line: '#0f0c14', drop: '#4c1206', fill: ['#fff2b8', '#ffc450', '#f07818', '#a83408', '#5c1e0c'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'glowmaw') c.glwV = v; return c; };
}
