'use strict';
// THE GLUTTON's body (moves: glutton-moves.js; effects: glutton-fx.js). The look picked 2026-12-19 (A, the Old Hound: tools/stair-beasts.js,
// docs/look/foes/area3act1/8-glutton.png), taken apart so it can move: a Glowmaw after years of eating, as big as a cart, its belly worn so thin that
// everything it has eaten shows.
//
// Pose channels (x+ toward the party; its feet stay where they are on the boards, whatever the body does):
//   bx up   the body shifted, and off the floor           pit  its front end down (plus) or up (minus), degrees
//   sq      squashed flat and wide (0..1), or (minus) drawn up tall     fat  its belly blown out
//   na nl   the neck's angle and length     hd jaw  the head's angle; the mouth open 0..1.4      mn  the quills up
//   f1 f2 h1 h2 (x, y)  near and far paws, front and back, from where they lie        go gait  dragging itself
//   ro lay  rolled over (degrees), and its feet going round with it (0..1)              hot  the light of its belly
//   tg      the tongue let out (drawn on the stage while it licks)

const GLTK = { pal: {}, ramps: { hide: ['#08070b', '#16121c', '#2c2532', '#6c6072'], hideF: ['#050407', '#0d0a11', '#1a151f', '#352e3a'], claw: ['#2c2422', '#6a5c50', '#a89880', '#e0d4bc'], gum: ['#2a0808', '#6a1c14', '#b04828', '#ffa860'], tongue: ['#5a140c', '#a83018', '#f07030', '#ffc880'] } };
const GLT_T = ['#060509', '#0f0c14', '#1c1722', '#2e2734', '#494050', '#73677a'].map(PK), GLT_TF = GLT_T.slice(0, 4), GLT_SKIN = PK('#5c1e0c'), GLT_DIM = PK('#3a120a');
const GLT_FEET = { f1: 66, f2: 73, h1: -60, h2: -70 }, GLT_E = [[-0.5, 0.1, 3], [-0.1, 0.45, 3.4], [0.25, 0, 3], [0.55, 0.35, 2.6], [-0.3, -0.35, 2.4], [0.1, -0.5, 2.2], [0.6, -0.2, 2.2], [-0.62, 0.4, 2.4], [0.3, 0.58, 2.8]];

const GLT_BASE = { fl: 1, adv: 0, bx: 0, up: 0, pit: 0, sq: 0, fat: 0, na: -10, nl: 22, hd: 8, jaw: 0.06, mn: 0, f1x: 0, f1y: 0, f2x: 0, f2y: 0, h1x: 0, h1y: 0, h2x: 0, h2y: 0, go: 0, gait: 0, ro: 0, lay: 0, hot: 0.5, tg: 0, sag: 0, fed: 3, gu: -1, sl: 0 };
const GLT_POSES = (function () {
  const b = (o, from = GLT_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.glSet = b({ bx: -5, sq: 0.12, pit: 2, na: -2, hd: 12, f1x: -4, mn: 0.2 });
  P.glDrag = b({ adv: 1, go: 1, na: 2, nl: 25, hd: 10, jaw: 0.2 });
  P.glBack = b({ adv: 0, go: 1, pit: -3, na: -18, hd: 8, jaw: 0.1 });
  // ---- Swallow: over it, down on it, thrown back; then both jaws
  P.swOver = b({ adv: 1, bx: 6, pit: 5, na: 14, nl: 25, hd: 36, jaw: 0.9, f1x: 6, f2x: 4 });
  P.swEat = b({ adv: 1, bx: 10, pit: 9, na: 44, nl: 28, hd: 52, jaw: 0.4, sq: 0.1, f1x: 8, f2x: 8 });
  P.swGulp = b({ adv: 1, bx: -4, pit: -8, na: -60, nl: 25, hd: -46, jaw: 0.25, mn: 0.5, fat: 0.2 });
  P.biCoil = b({ adv: 1, bx: -12, pit: -5, na: -54, nl: 18, hd: 0, jaw: 0.4, mn: 1, f1x: -6, sq: 0.1 });
  P.biOpen = b({ adv: 1, bx: 12, pit: 5, na: 4, nl: 30, hd: 4, jaw: 1.2, mn: 0.8, f1x: 12, f2x: 8 });
  P.biShut = b({ bx: 15, jaw: 0.02, na: 9, hd: 14 }, P.biOpen);
  P.biHold = b({ bx: 11, pit: 8, na: 16, hd: 26, jaw: 0.05, mn: 0.3 }, P.biOpen);
  // ---- Heavy Paws
  P.paUp = b({ adv: 1, bx: -8, pit: -14, na: -34, hd: 6, jaw: 0.3, f1x: 2, f1y: 46, mn: 0.7, hot: 0.6 });
  P.paHit = b({ adv: 1, bx: 12, pit: 9, na: 0, hd: 20, jaw: 0.5, f1x: 26, f1y: 0, sq: 0.1, mn: 0.3 });
  P.paHitF = b({ bx: 14, pit: 11, sq: 0.16, f1x: 22 }, P.paHit);
  P.paUpB = b({ adv: 1, bx: -6, pit: -17, na: -36, hd: 4, jaw: 0.5, f1x: 6, f2x: 4, f2y: 54, mn: 1, hot: 0.7 });
  P.paHitB = b({ adv: 1, bx: 16, pit: 11, na: 2, hd: 24, jaw: 0.6, f1x: 8, f2x: 24, f2y: 0, sq: 0.14 });
  P.paHitBF = b({ bx: 18, pit: 13, sq: 0.22, f2x: 20 }, P.paHitB);
  // ---- Belly Flop
  P.flLow = b({ adv: 1, bx: -8, pit: 6, sq: 0.3, na: 10, hd: 20, f1x: -6, f2x: -6, mn: 0.4 });
  P.flUp = b({ adv: 1, bx: -16, up: 4, pit: -42, sq: -0.12, na: -70, nl: 24, hd: -30, jaw: 0.6, f1x: -14, f1y: 66, f2x: -10, f2y: 74, mn: 1, hot: 0.9, fat: 0.2 });
  P.flTop = b({ bx: -10, up: 7, pit: -48, f1y: 76, f2y: 82, hd: -20, jaw: 0.9 }, P.flUp);
  P.flHitB = b({ adv: 1, bx: 18, up: 0, pit: 7, sq: 0.5, na: 10, nl: 26, hd: 22, jaw: 0.7, f1x: 22, f2x: 20, mn: 0.4, hot: 1.1, fat: 0.3 });
  P.flFlat = b({ sq: 0.62, pit: 5, fat: 0.4, f1x: 26, f2x: 24, na: 16, jaw: 0.3 }, P.flHitB);
  P.flWob = b({ sq: 0.06, bx: 12, pit: 2, na: -4, hd: 14, f1x: 16, f2x: 14, hot: 0.6, fat: 0 }, P.flHitB);
  // ---- Lick the Stair: chin on the boards and the tongue does the walking
  P.liLow = b({ bx: 4, pit: 9, sq: 0.14, na: 36, nl: 26, hd: 22, jaw: 0.2, f1x: 4 });
  P.liBack = b({ bx: -8, pit: 5, sq: 0.16, na: 30, nl: 20, hd: 14, jaw: 0.5, f1x: -2, mn: 0.4 });
  P.liOut = b({ bx: 10, pit: 11, na: 38, nl: 29, hd: 12, jaw: 0.95, tg: 1, f1x: 8, f2x: 6 });
  P.liA = b({ bx: 9, hd: 18, na: 40, pit: 12 }, P.liOut);
  P.liB = b({ bx: 11, hd: 8, na: 34, pit: 10 }, P.liOut);
  P.liIn = b({ tg: 0, bx: 2, jaw: 0.15, na: 20, hd: 10 }, P.liOut);
  // ---- Roll Over. The turn runs the way it's going, and the feet go with it
  P.roTip = b({ bx: 8, pit: 4, sq: -0.05, na: 20, hd: 40, nl: 18, jaw: 0.1, f1y: 8, f1x: -10, f2x: -8, h1x: 6, mn: 0.6 });
  P.roTipB = b({ bx: -8, ro: -14, lay: 0.3, na: 30, hd: 50, nl: 16, mn: 1 });
  P.roGo = b({ adv: 0.5, ro: 260, lay: 1, na: 58, nl: 15, hd: 78, jaw: 0, mn: 1, hot: 0.8 });
  P.roA = b({ adv: 1, ro: 405 }, P.roGo); P.roB = b({ adv: 1, ro: 765 }, P.roGo); P.roC = b({ adv: 1, ro: 405 }, P.roGo);          // (the last one rolls back the way it came, and it goes on rolling home: no turns left over)
  P.roHome = b({ adv: 0, ro: 0, lay: 0.15, na: 30, nl: 18, hd: 40, mn: 0.5 });
  P.roDizzy = b({ pit: 4, sq: 0.2, na: 14, hd: 40, jaw: 0.5, f1x: 8, f2x: -4 });
  // ---- Second Helping
  P.seUp = b({ bx: -18, up: 2, pit: -38, sq: -0.08, na: -62, nl: 24, hd: -36, jaw: 0.2, f1x: -20, f1y: 44, f2x: -18, f2y: 50, mn: 0.3 });
  P.seOpen = b({ na: -78, hd: -62, jaw: 1.25, hot: 0.7 }, P.seUp);
  P.seShut = b({ na: -70, hd: -50, jaw: 0, fat: 0.25, hot: 1 }, P.seUp);
  P.seGulp = b({ na: -50, hd: -14, jaw: 0.05, fat: 0.5, f1y: 36, f2y: 40, hot: 1 }, P.seUp);
  // ---- Belch. It comes up; it's swallowed; it comes up again; and out it comes. Then it looks ashamed of itself
  P.beSwell = b({ bx: -4, pit: -5, na: -34, hd: -8, fat: 0.7, jaw: 0, hot: 0.9, mn: 0.3 });
  P.beDown = b({ bx: 2, pit: 3, na: 6, nl: 19, hd: 26, fat: 0.1, sq: 0.14, jaw: 0, hot: 0.7 });
  P.beSwellB = b({ na: -44, hd: -14, fat: 1, hot: 1.2, mn: 0.6 }, P.beSwell);
  P.beBack = b({ bx: -14, pit: -12, na: -66, nl: 20, hd: -18, fat: 1.3, jaw: 0.1, hot: 1.5, mn: 1, f1x: -4 });
  P.beOut = b({ bx: 14, pit: 6, na: -6, nl: 30, hd: -2, fat: -0.2, jaw: 1.4, hot: 0.9, mn: 1, f1x: 10, f2x: 8, sq: 0.12 });
  P.beOutF = b({ bx: 9, na: -14, hd: -8, jaw: 1.15, fat: -0.3, hot: 0.5 }, P.beOut);
  P.beShy = b({ bx: -3, pit: 2, na: 10, nl: 18, hd: 34, jaw: 0, hot: 0.4, f1x: -6 });
  // ---- Hot Breath
  P.brIn = b({ bx: -8, pit: -8, na: -48, nl: 23, hd: -10, jaw: 0.5, fat: 0.6, hot: 0.8, mn: 0.2 });
  P.brInB = b({ bx: -13, pit: -13, na: -60, hd: -22, jaw: 0.7, fat: 1.1, hot: 1.2, mn: 0.5 }, P.brIn);
  P.brLow = b({ bx: 4, pit: 9, sq: 0.3, na: 34, nl: 26, hd: 12, jaw: 0.3, fat: 0.8, hot: 1.2, f1x: 10, f2x: 8 });
  P.brOut = b({ bx: 7, pit: 10, sq: 0.36, na: 36, nl: 28, hd: 6, jaw: 1, fat: 0.5, hot: 1, f1x: 12, f2x: 10 });
  P.brA = b({ fat: 0.25, hd: 12, hot: 0.8 }, P.brOut);
  P.brB = b({ fat: -0.05, hd: 2, bx: 9, hot: 0.6 }, P.brOut);
  P.brEnd = b({ fat: -0.3, sq: 0.2, na: 20, hd: 24, jaw: 0.4, hot: 0.3, pit: 5 }, P.brOut);
  // ---- Heartburn
  P.heAche = b({ bx: -6, pit: 4, sq: 0.1, na: 24, nl: 18, hd: 46, jaw: 0.1, fat: 0.5, hot: 1.2, f1x: -18, f1y: 12, mn: 0.4 });
  P.heAcheB = b({ bx: -2, pit: 6, fat: 0.9, hot: 1.7, hd: 52, sq: 0.18 }, P.heAche);
  P.heRear = b({ bx: -14, pit: -10, na: -50, nl: 20, hd: -10, jaw: 0.1, fat: 1.2, hot: 2, mn: 1, f1x: -4 });
  P.heUp = b({ bx: -8, up: 2, pit: -26, sq: -0.1, na: -84, nl: 30, hd: -76, jaw: 1.4, fat: 0, hot: 1.6, mn: 1, f1x: 2, f2x: 0 });
  P.heUpB = b({ bx: -6, pit: -23, fat: -0.2, hot: 1, jaw: 1.2 }, P.heUp);
  P.heWatch = b({ bx: -8, pit: -6, na: -44, nl: 22, hd: -20, jaw: 0.5, hot: 0.4, fat: -0.2 });
  P.heWatchB = b({ bx: -6, na: -36, hd: -4, jaw: 0.35 }, P.heWatch);
  P.heSag = b({ bx: 3, pit: 5, sq: 0.26, na: 24, hd: 42, jaw: 0.5, hot: 0.2, fat: -0.3 });
  // ---- coughing one up, dazed, coming in, falling
  P.cough = b({ bx: 6, pit: 5, na: 4, nl: 26, hd: 26, jaw: 1, fat: -0.2, mn: 0.5 });
  P.daze = b({ bx: 4, pit: 5, sq: 0.3, na: 34, nl: 25, hd: 44, jaw: 0.6, hot: 0.2, f1x: 10, f2x: 2 });
  P.arDrag = b({ go: 1, na: 8, nl: 26, hd: 16, jaw: 0.3 });
  P.arStop = b({ sq: 0.24, bx: 6, pit: 4, na: -8, hd: 12 });
  P.arUrp = b({ bx: -6, pit: -8, na: -56, hd: -22, jaw: 0.9, fat: 0.5, hot: 1.2, mn: 0.6 });
  P.flHit = b({ bx: -10, pit: -12, na: -70, hd: -36, jaw: 1, mn: 1, hot: 1.4, fat: 0.4 });
  P.flAll = b({ bx: -8, up: 2, pit: -24, na: -84, nl: 29, hd: -72, jaw: 1.3, hot: 1, fat: -0.5, mn: 0.6 });
  P.flSigh = b({ bx: 2, pit: 2, sq: 0.36, na: 16, nl: 26, hd: 30, jaw: 0.4, hot: 0.12, fat: -0.8, sag: 0.6, f1x: 8, f2x: 8 });
  P.flStill = b({ bx: 4, pit: 5, sq: 0.6, na: 36, nl: 28, hd: 26, jaw: 0.1, hot: 0, fat: -1, sag: 1, f1x: 14, f2x: 16 });
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
function gltRig(p) {
  const go = clamp(p.go, 0, 1), ph = (p.gait || 0) / 2, hv = go * Math.sin(ph * TAU * 2), a = p.pit + p.ro + go * 2.4 * Math.sin(ph * TAU * 2 + 1), ra = p.ro * D2R, lay = clamp(p.lay, 0, 1), sq = p.sq, G = { wx: 1 + 0.16 * sq, wy: 1 - 0.24 * sq };
  // (rolling, its middle is as far off the boards as it is thick that way round)
  const thick = Math.hypot(58 * Math.sin(ra), 40 * Math.cos(ra)), cy = lerp(-36 + 9 * sq, -thick, lay) - p.up + 1.4 * hv, F = G.F = clbFrame({ x: -6 + p.bx + 3.5 * hv, y: cy }, a);
  const L = G.L = (x, y) => F(x * G.wx, y * G.wy);
  const leg = (key, hx, hy, l1, l2, side, off, loc) => {
    const A = L(hx, hy), st = key[0] === 'f' ? clbStep(ph + off, 34, 13) : [0, 0], rx = GLT_FEET[key] + p[key + 'x'] + (key[0] === 'h' ? p.bx * 0.25 : 0); let T = { x: lerp(rx, rx - 6 + st[0], go), y: -2 - lerp(p[key + 'y'], st[1], go) };
    if (lay > 0) T = clbMix(T, F(loc[0], loc[1]), lay); const D = Math.hypot(T.x - A.x, T.y - A.y), m = l1 + l2 - 0.4; if (D > m) T = clbMix(A, T, m / D); return [A, clbBend(A, T, l1, l2, side), T];
  };
  G.f1 = leg('f1', 36, 8, 23, 24, -1, 0, [52, 30]); G.f2 = leg('f2', 44, 10, 23, 22, -1, 0.5, [58, 20]); G.h1 = leg('h1', -28, 16, 20, 14, 1, 0, [-46, 34]); G.h2 = leg('h2', -38, 12, 20, 15, 1, 0, [-56, 24]);
  const nb = G.nb = L(40, -19), na = (p.na + a * 0.6) * D2R, e = G.ne = { x: nb.x + Math.cos(na) * p.nl, y: nb.y + Math.sin(na) * p.nl }; G.nm = { x: (nb.x + e.x) / 2 + Math.sin(na) * 3, y: (nb.y + e.y) / 2 - Math.cos(na) * 3 };
  if (e.y > -9 && lay < 0.5) { const d = e.y + 9; e.y -= d; G.nm.y -= d * 0.5; }
  const hd = p.hd + p.ro; G.hd = hd; G.hinge = e; G.upA = hd - 4 - 25 * p.jaw; G.lo = hd + 9 + 28 * p.jaw; if (lay < 0.5) { const m = castAt(e, G.lo)(40); if (m.y > -2) G.lo = Math.asin(clamp((-2 - e.y) / 40, -1, 1)) / D2R; if (G.upA > G.lo - 6) G.upA = G.lo - 6; } G.mouth = castAt(e, (G.upA + G.lo) / 2)(24); G.belly = L(4, 9); G.a = a; return G;
}
function gltLeg(P, r, far, R) { clbLimb(P, r, clbFur(far ? GLT_TF : GLT_T, 0, far ? 3 : 5, 7, 1.5)); const e = P[2], b = P[1], an = Math.atan2(e.y - b.y, e.x - b.x), flat = e.y > -8; for (let i = 0; i < 4; i++) { const t = flat ? { x: e.x + r[2] + 1.6 + (i - 1) * 2.4, y: e.y + 1.2 } : { x: e.x + Math.cos(an + (i - 1.5) * 0.4) * (r[2] + 2), y: e.y + Math.sin(an + (i - 1.5) * 0.4) * (r[2] + 2) }, c = flat ? clbOff(t, 3.4, 0.8) : { x: e.x + Math.cos(an + (i - 1.5) * 0.4) * (r[2] + 6), y: e.y + Math.sin(an + (i - 1.5) * 0.4) * (r[2] + 6) }; prPart(); prCap(e, t, r[2] * 0.8, 1.1, far ? R.hideF : R.hide); prPart(); prNoRim(); prLine(t, c, R.claw.m); prDot(clbMix(t, c, 0.4), R.claw.l); } }
// the belly: thin skin with fire behind it, and every ember in it to be counted
function gltBelly(c, a, rx, ry, hot, n, t, sag) {
  prPart(); const m = Math.max(rx, ry) + 1, [x0, y0, x1, y1] = prBox(c.x - m, c.y - m, c.x + m, c.y + m), C = Math.cos(a * D2R), S = Math.sin(a * D2R), k = Math.floor(n), E = [];
  for (let i = 0; i < Math.ceil(n); i++) { const e = GLT_E[i], z = i < k ? 1 : n - k; E.push([e[0] + 0.05 * Math.sin(t * 0.9 + i * 1.7), e[1] + 0.07 * Math.sin(t * 1.2 + i * 2.3), (e[2] + 0.4 * Math.sin(t * 3 + i)) * z]); } const L = (0.2 + 0.075 * n) * (0.55 + 0.75 * hot) * (1 - sag);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, dx = (X * C + Y * S) / rx, dy = (Y * C - X * S) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const o = y * PR.SW + x; let v = L * (1.5 - r * 1.15) * 1.9 + (clbNz(dx * rx / 5 + 20, dy * ry / 5 + 20 + t * 0.9, 9) - 0.5) * 1.1 * Math.min(1, 0.3 + L), col;
    for (const [ex, ey, er] of E) { const d = Math.hypot((dx - ex) * rx, (dy - ey) * ry); if (er > 0.3) v = Math.max(v, (er + 2.6 - d) * 1.1); } const vein = Math.abs(Math.sin(dx * 5 + clbNz(dx * 4 + 9, dy * 4 + 9, 3) * 5 + dy * 2)) < 0.07;
    col = r > 0.94 ? GLT_SKIN : v < 0.4 ? (sag > 0.6 ? GLT_T[2] : GLT_DIM) : CLB_G[clamp(Math.floor(v) - (vein && v < 3.4 ? 1 : 0), 0, 4)]; if (dx < -0.25 && dy < -0.35 && Math.abs(r - 0.78) < 0.035 && sag < 0.5) col = CLB_G[4]; PR.col[o] = col; PR.id[o] = PR.cur;
  }
}
function gltJaws(G, p, R) {
  const h = G.hinge, l = 39 + 2 * p.jaw, t = 15.5, U = castAt(h, G.upA), D = castAt(h, G.lo), gap = G.lo - G.upA > 18, fire = clamp(p.hot * 0.8 + 0.05 * p.fed, 0, 1.5) * (1 - p.sag);
  if (gap) {
    prPart(); prNoRim(); prPoly([U(1), U(l * 0.5), U(l * 0.88), D(l * 0.84), D(l * 0.5), D(1)], R.gum, 0.5); for (let k = 0; k < l * 0.62; k++) for (let s = 0; s <= 1; s += 0.05) { const v = fire * (1 - k / l * 1.3) * 4.4 - Math.abs(s - 0.5) * 2; if (v > 0.6) prDot(clbMix(U(k), D(k), s), CLB_G[clamp(Math.floor(v), 0, 4)], true); }
    if (p.tg < 0.5) { const m = (G.upA + G.lo) / 2 + 6, P = clbCurve(castAt(h, m)(3), m, 8, l * (0.5 + 0.25 * p.jaw) / 7, 0.25, 10, 1); prPart(); prChain(P, P.map((_, i) => 3 - i * 0.26), R.tongue); }
  }
  const fur = (s, a) => clbFur(GLT_T, 0, s, 6, 1.4); clbLimb([D(-1), D(l * 0.5, t * 0.16), D(l * 0.94, -0.5)], [t * 0.5, t * 0.36, t * 0.2], fur(8)); clbTeeth(D(l * 0.3, -t * 0.22), D(l * 0.95, -t * 0.2), 9, 5.4, -1);
  clbLimb([U(-2), U(l * 0.3, -t * 0.2), U(l * 0.66, -t * 0.08), U(l, 0.5)], [t * 0.68, t * 0.62, t * 0.42, t * 0.28], fur(6)); clbTeeth(U(l * 0.26, t * 0.36), U(l * 0.98, t * 0.26), 9, 5.4, 1);
  const dk = p.sag > 0.8; prPart(); prNoRim(); if (p.sl > 0.5) prLine(U(l * 0.16, -t * 0.22), U(l * 0.34, -t * 0.12), GLT_T[0]); else { prLine(U(l * 0.16, -t * 0.28), U(l * 0.36, -t * 0.12), dk ? GLT_T[4] : CLB_G[3]); if (!dk) prDot(U(l * 0.3, -t * 0.16), CLB_G[4]); } prLine(U(l * 0.1, -t * 0.46), U(l * 0.4, -t * 0.26), GLT_T[0]); prDot(U(l * 0.93, -t * 0.1), GLT_T[0]);
}
ART.glutton = {
  rest: 'idle', facing: 'left', poses: GLT_POSES, mass: 3, stride: 30, stepSfx: 'gltStep', noSwing: true, hz: 60, hitY: 36, hitX: 26, front: 52, tall: 92, wide: 168, face: { x: 74, y: -56, size: 42 },
  shoulder: () => ({ x: 24, y: -60 }),
  hurt: (h, p) => ({ bx: p.bx - 5, pit: p.pit - 4, sq: p.sq + 0.12, na: p.na - 14, hd: p.hd - 12, jaw: Math.max(p.jaw, 0.7), mn: 1 }),
  // Standing by: it breathes, and all of it goes up and down. Its eyes shut; it nods; it wakes itself up with a hiccup that jumps through its whole belly.
  // With an ember lying there its head comes round after it and it drools
  idle(p, t, id, c) {
    const v = c && c.gltV, sees = v && v.gltSees, M = clbMind(v, t, c, sees), q = t + id * 2.1, br = Math.sin(q * 1.3), T = q % 11, still = (1 - M.aim) * (1 - M.dz) * (1 - M.want), K = ['bx', 'pit', 'sq', 'na', 'nl', 'hd', 'jaw', 'hot', 'f1x', 'f2x', 'mn', 'fat'];
    p.fat += 0.16 + 0.16 * br; p.sq += 0.03 - 0.03 * br; p.na += 2 * Math.sin(q * 1.3 - 0.6); p.hd += 1.5 * Math.sin(q * 1.3 - 1); p.hot += 0.08 * br;
    const nod = castBump(T, 4, 8.2, 1.8, 0.14) * still; if (nod > 0) { p.na += 26 * nod + 4 * Math.sin(T * 2.2) * nod; p.hd += 18 * nod; if (nod > 0.35) p.sl = 1; } const hc = T - 8.2; if (hc > 0 && hc < 0.8) { const k = Math.exp(-hc * 5) * still; p.bx -= 5 * k * Math.cos(hc * 22); p.fat += 0.8 * k * Math.cos(hc * 22); p.na -= 26 * k; p.jaw += 0.5 * k; p.f1y += 6 * k; }
    if (M.want > 0) { p.na = lerp(p.na, 14, M.want); p.hd = lerp(p.hd, 24 + 3 * Math.sin(t * 2.4), M.want); p.jaw = lerp(p.jaw, 0.4 + 0.1 * Math.sin(t * 4), M.want); p.bx += 4 * M.want; p.pit += 3 * M.want; p.nl += 3 * M.want; }
    if (M.aim > 0) { p.mn = Math.max(p.mn, M.aim); p.na -= 14 * M.aim; p.jaw = Math.max(p.jaw, 0.45 * M.aim); p.bx -= 4 * M.aim; } if (M.dz > 0) { clbMixIn(p, GLT_POSES.daze, M.dz, K); p.hd += 5 * Math.sin(t * 1.6) * M.dz; p.na += 4 * Math.sin(t * 1.6 - 0.6) * M.dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, S = v.gltS || (v.gltS = { n: u.fed || 0, t }), dt = clamp(t - S.t, 0, 0.1); S.t = t; S.n += clamp((u.fed || 0) - S.n, -dt * 8, dt * 5); p.fed = S.n; p.tm = Math.floor(t * 15) / 15; v.gltSees = !mine && View.F && emfFree(View.F, 0).length > 0;
    if (v.gltCoughT != null && t >= v.gltCoughT && t < v.gltCoughT + 0.7 && p.lay < 0.1) { const s = t - v.gltCoughT, k = s < 0.1 ? smooth(s / 0.1) : 1 - smooth((s - 0.26) / 0.44), D = GLT_POSES.cough; for (const c of ['pit', 'na', 'nl', 'hd', 'jaw', 'fat']) p[c] = lerp(p[c], D[c], k * 0.85); }
    const j = v.gltAteT != null ? t - v.gltAteT : 9; if (j >= 0 && j < 0.8) { p.fat += 0.5 * Math.exp(-j * 5) * Math.cos(j * 20); p.hot += 0.6 * Math.exp(-j * 4); }
    const G = gltRig(p), w = clbWorld(v); v.gltMouth = w(G.mouth); v.gltChin = w(castAt(G.hinge, G.lo)(34)); v.gltBelly = w(G.belly); v.gltF1 = w(G.f1[2]); v.gltF2 = w(G.f2[2]); v.gltP = p;
  },
  draw(p, st, o = {}) {
    castRamps(GLTK); const R = GLTK.R, G = gltRig(p), { F, L } = G, fa = 1 + 0.1 * p.fat, a = G.a, quill = (x, y, d, l, w) => { const q = L(x, y); return [q.x, q.y, d + a, l, w]; }; prBegin(-118, -154 - Math.round(p.up), 136, 18);
    gltLeg(G.h2, [9, 6, 4], true, R); gltLeg(G.f2, [9.5, 6.6, 4.4], true, R);
    clbQuills(Array.from({ length: 22 }, (_, i) => { const k = i / 21, t = (178 - k * 118) * D2R; return quill(Math.cos(t) * 58, -2 - Math.sin(t) * 42, 208 - k * 46 + (i % 3) * 7 + 22 * p.mn, 15 + (i % 2) * 6 + 5 * Math.sin(k * 3) + 4 * p.mn, 2.6); }), R.hide);
    clbMass(F, [[0, -4 * G.wy, 62 * G.wx, 42 * G.wy, 30, -3], [-36 * G.wx, 8 * G.wy, 26 * G.wx, 26 * G.wy, 20], [40 * G.wx, -10 * G.wy, 26 * G.wx, 30 * G.wy, 22]], clbFur(GLT_T, (x, y) => Math.PI - 0.5 + (y + 4) * 0.02 - x * 0.006, 4, 12, 2.2));
    gltBelly(G.belly, a, 45 * G.wx * (1 + 0.05 * p.fat), 24 * G.wy * fa, p.hot, p.fed, p.tm || 0, p.sag);
    for (const x of [-30, -12, 7, 25]) { const b = 0.06 * p.fat, P = clbSmooth([L(x * 1.1 + 4, -16), L(x * (1.28 + b) + 6, 0), L(x * (1.22 + b) + 6, 20 * fa), L(x + 6, 31 * Math.min(1.04, fa))], 4); prPart(); prNoRim(); prChain(P, P.map((_, i) => 2.5 - 0.8 * Math.sin(Math.PI * i / (P.length - 1))), R.hide); for (let i = 1; i < P.length; i++) prLine(clbOff(P[i - 1], -1, 0), clbOff(P[i], -1, 0), R.hide.l, true); }
    clbLimb([G.nb, G.nm, G.ne], [17, 13, 10.5], clbFur(GLT_T, 0, 9, 9, 2));
    { const na = Math.atan2(G.ne.y - G.nb.y, G.ne.x - G.nb.x), nx = Math.sin(na), ny = -Math.cos(na); clbQuills([[0, 14, 200], [0.35, 13, 214], [0.7, 11, 230], [-0.3, 13, 190]].map(([k, s, d], i) => { const q = { x: lerp(G.nb.x, G.ne.x, k) + nx * s, y: lerp(G.nb.y, G.ne.y, k) + ny * s }; return [q.x, q.y, d + na / D2R + 12 * p.mn, 18 + (i % 2) * 4 + 5 * p.mn, 2.6]; }), R.hide); }
    gltJaws(G, p, R);
    gltLeg(G.h1, [12, 7, 4.6], false, R); gltLeg(G.f1, [12, 7.4, 5], false, R); sprKeep(st, true, o.tint, '#b8a0c0');
  },
};
smoothArt(ART.glutton, { lag: { mn: 0.05 }, hold: { pit: 0.7, hd: 0.8, na: 0.8, sq: 0.06, fat: 0.1 } });
// the light of it: what's in it lights the stage
ART.glutton.glowOf = function (v, t, out) { const p = v.gltP; if (!p || !v.gltBelly) return; const n = p.fed * (1 - p.sag); out.push({ x: v.gltBelly.x, y: v.gltBelly.y, r: 60 + 11 * n + 30 * p.hot, col: [255, 140, 60], a: clamp(0.04 + 0.022 * n + 0.08 * p.hot * (1 - p.sag) + 0.012 * Math.sin(t * 5), 0, 0.4) }); };
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.glutton = { slant: 0, line: '#0f0c14', drop: '#4c1206', fill: ['#fff2b8', '#ffc450', '#f07818', '#a83408', '#3a120a'] };
{ const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'glutton') c.gltV = v; return c; }; }
