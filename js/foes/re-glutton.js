'use strict';
// AREAS 1 TO 3, AGAIN: the Glutton (docs/plan/90-areas-1-to-3-again.md). Loaded last. Rules: glutton-moves.js, body: glutton.js, sounds: glutton-fx.js.
//
// A cartload of old dog that can't stand any more. Every way it has of moving is a fall it has made up its mind to. What hits is its weight: the flags
// go down under it and come up behind whoever is standing on them, the real ones, like planks of a raft. Where there's fire it is what it has eaten, in thick
// brown gas. Heartburn: it goes up on its hind end, the embers climb its neck one after another, and stand over it, and then they come down.

for (const id of ['gltSwallow', 'gltPaw', 'gltFlop', 'gltLick', 'gltRoll', 'gltSecond', 'gltBelch', 'gltBreath', 'gltHeart']) FOE_SHAPES[id] = () => {};
const REGT = { gas: ['#140a0a', '#2a1512', '#47241a', '#6a3a28', '#8c5a40'], hot: ['#5a1808', '#b0400c', '#f0821c', '#ffb84a'], smoke: ['#16101c', '#2a2030', '#443448', '#665268', '#927c92'], spit: ['#3a0f08', '#7e2c0e', '#b85a18', '#e08a32', '#ffcf88'], tongue: ['#260a0a', '#5c1c14', '#963824', '#c8603c', '#f09c68'], warm: ['#48200f', '#7e3a18', '#b45c22'].map(PK), sky: PK('#8d809f'), grey: ['#141116', '#26222a', '#403a42', '#5e5660', '#837a84', '#a89ea6'].map(PK) };
['#080607', '#141012', '#271f21', '#40363a', '#61545a', '#8b7c84'].forEach((h, i) => { GLT_T[i] = PK(h); if (i < 4) GLT_TF[i] = GLT_T[i]; });
Object.assign(GLTK.ramps, { hide: ['#0b0809', '#1d1719', '#3a2f33', '#7e7078'], hideF: ['#060405', '#110d0f', '#221b1e', '#40363a'], nose: ['#050406', '#141118', '#322c38', '#968c9c'], fold: ['#0b0809', '#221b1e', '#463b40', '#85767e'] }); delete GLTK.R;

// ================================================================ the body
{
  const rig0 = gltRig, near = r => Math.abs(((r % 360) + 540) % 360 - 180);
  // gone over: the whole of it gathered up round its belly, chin in, paws in
  gltRig = function (p) {
    const G = rig0(p); G.ball = p.lay > 0.1 && (near(p.ro) > 40 || p.lay > 0.9); if (!G.ball) return G;
    const a = p.ro, F = G.F = clbFrame({ x: -4 + p.bx, y: -40 + 2.5 * Math.cos(a * D2R * 2) }, a); G.L = F; G.a = a; G.belly = F(4, 10); G.nb = F(30, -16); G.nm = F(42, -8); G.ne = F(43, 4); G.hinge = G.ne; G.hd = a + 122; G.upA = G.hd - 4; G.lo = G.hd + 9; G.mouth = castAt(G.ne, G.hd)(24);
    G.f1 = [F(26, 12), F(42, 24), F(24, 36)]; G.f2 = [F(30, 6), F(46, 16), F(32, 32)]; G.h1 = [F(-26, 14), F(-40, 26), F(-18, 38)]; G.h2 = [F(-32, 8), F(-45, 18), F(-28, 34)]; return G;
  };
  const fur = (p, T, dir, seed, len, wid, low) => { const f = clbFur(T, dir, seed, len, wid), w = clamp(0.12 + 0.05 * p.fed + 0.32 * p.hot, 0, 0.92) * (1 - clamp(p.sag, 0, 1)); return (x, y, l) => { if (low != null && l < 0.46 && y > low) { const h = hash2(x, y >> 1, 9); if (h < w * clamp((y - low) / 9, 0, 1)) return REGT.warm[l < 0.18 ? 0 : h < w * 0.3 ? 2 : 1]; } if (l > 0.94 && hash2(x >> 1, y, 4) > 0.5) return REGT.sky; return f(x, y, l); }; };
  // an old dog's head: heavy, shut, the lips hanging over the lower jaw, grey from the nose back. Open there's only light in it
  const head = (G, p, R) => {
    const h = G.hinge, U = castAt(h, G.upA), D = castAt(h, G.lo), gap = G.lo - G.upA > 21, fire = clamp(p.hot * 0.8 + 0.06 * p.fed + (p.nk || 0) * 0.5, 0, 1.3) * (1 - p.sag), dk = p.sag > 0.8 || p.sl > 0.5, sw = clamp((G.hd - 20) * 0.02, -1, 1);
    const ear = (x, y, ramp, da, l) => { const u = castAt(U(x, y), G.upA + 118 + da - 40 * p.mn); prPart(); prPoly([u(-2, -4), u(l * 0.45, -5.5), u(l, -2.5), u(l * 0.95, 2), u(l * 0.4, 4.5), u(-2, 4)], ramp, 0.8); prLine(u(1, 0), u(l * 0.75, -1), ramp.d); }; ear(-2, -9, R.hideF, 16, 15);
    if (gap) {
      prPart(); prNoRim(); prPoly([U(3, 5), U(20, 6), U(37, 6), D(31, -3), D(17, -4), D(2, -2)], R.gum, 0.5);
      for (let k = 2; k < 34; k++) for (let s = 0; s <= 1; s += 0.035) { const v = fire * (1.15 - k / 35) * 4.3 - Math.abs(s - 0.5) * 2.4; if (v > 0.5) prDot(clbMix(U(k, 5), D(k, -2.5), s), CLB_G[clamp(Math.floor(v), 0, 4)], true); }
      for (const [k, b] of [[15, 1.5], [24, -1], [32, 1]]) { const a = U(k, 6), z = D(k - 3, -3), m = clbMix(a, z, 0.55); m.x += b; prLine(a, m, CLB_G[2], true); prLine(m, z, CLB_G[2], true); prLine(clbOff(m, 0, -1), clbOff(m, 0, 2), CLB_G[3], true); }
    }
    clbLimb([D(-2, 1), D(14, 2.6), D(29, 0.6)], [9, 7, 4.6], fur(p, GLT_T, 0, 8, 7, 1.6, 1));
    clbLimb([U(-6, -2), U(6, -5), U(15, -3), U(26, 0), U(36, 1.4)], [12.5, 13, 9.6, 7.8, 6.6], fur(p, GLT_T, 0, 6, 7, 1.6));
    clbLimb([U(24, 0.4), U(37, 1.8)], [7.7, 6.9], clbFur(REGT.grey, 0, 12, 5, 1.4));
    // the lips
    prPart(); prPoly([U(11, 4), U(24, 4.6), U(38, 4), U(39.5, 8), U(34 + sw, 12.4), U(26 + sw * 2, 13.6), U(17 + sw * 2, 12), U(10, 8)], R.fold, 0.75); prLine(U(12, 5), U(38, 5.4), GLT_T[0]); for (const x of [18, 25, 32]) prLine(U(x, 7.4), U(x + 1.5 + sw, 11.4), R.fold.d);
    prPart(); prCap(U(40.5, -3.2), U(43, -1.4), 4, 3.2, R.nose);
    prPart(); prNoRim(); prLine(U(6, -10), U(18, -6.6), GLT_T[0]); prLine(U(7, -8.8), U(17.5, -5.4), GLT_T[5]); if (dk) prLine(U(10, -5.8), U(16, -4), GLT_T[0]); else { prLine(U(10, -6), U(16.4, -4.2), CLB_G[3]); prDot(U(14.6, -4.8), CLB_G[4]); } prLine(U(9, -3.6), U(15.6, -2), GLT_T[0]); prLine(U(8, -1.4), U(14, 0.8), GLT_T[1]);
    ear(0, -8, R.hide, 0, 19);
  };
  ART.glutton.draw = function (p, st, o = {}) {
    castRamps(GLTK); const R = GLTK.R, G = gltRig(p), { F, L } = G, fa = 1 + 0.1 * p.fat, a = G.a, ball = G.ball, quill = (x, y, d, l, w) => { const q = L(x, y); return [q.x, q.y, d + a, l, w]; }; prBegin(-118, -168 - Math.round(p.up), 136, 18);
    const E0 = GLT_E.map(e => [e[0], e[1]]), sl = p.slx || 0, sy = p.sly || 0; GLT_E.forEach((e, i) => { const k = 1 - 0.4 * hash2(i, 1, 2); let X = e[0] + sl * k, Y = e[1] + sy * k; const r = Math.hypot(X, Y); if (r > 0.78) { X *= 0.78 / r; Y *= 0.78 / r; } e[0] = X; e[1] = Y; }); const back = () => GLT_E.forEach((e, i) => { e[0] = E0[i][0]; e[1] = E0[i][1]; });
    const neck = () => { const nk = 1 + 0.34 * (p.nk || 0); clbLimb([G.nb, G.nm, G.ne], [18, 14 * nk, 11.5 * nk], fur(p, GLT_T, 0, 9, 9, 2)); };
    const lump = (k, r) => { const m = k < 0.5 ? clbMix(G.hinge, G.nb, k / 0.5) : clbMix(G.nb, G.belly, (k - 0.5) / 0.5); for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x, y * 1.1), i = (Math.floor(m.y - PR.oy) + y) * PR.SW + Math.floor(m.x - PR.ox) + x; if (d > 11 || d < r || !PR.col[i] || hash2(x + 11, y + 11, 3) < (d - 3) / 9) continue; PR.col[i] = CLB_G[d < 7 ? 1 : 0]; } prPart(); prNoRim(); clbEmber(m, r); };
    if (ball) {
      gltLeg(G.h2, [8, 6, 4], true, R); gltLeg(G.f2, [8, 6, 4.4], true, R);
      clbQuills(Array.from({ length: 21 }, (_, i) => { const t = (176 + i * 9.4) * D2R; return quill(Math.cos(t) * 42, Math.sin(t) * 40, t / D2R - 34 + (i % 3) * 6, 13 + (i % 2) * 5, 2.6); }), R.hide);
      clbMass(F, [[0, 0, 46, 43, 30, 0], [22, -8, 26, 26, 22, 0]], clbFur(GLT_T, (x, y) => Math.PI - 0.5 + (y + 4) * 0.02 - x * 0.006, 4, 12, 2.2)); gltBelly(G.belly, a, 37, 27, p.hot + 0.2, p.fed, p.tm || 0, p.sag); back();
      for (const x of [-22, -4, 14]) { const P = clbSmooth([F(x * 1.1 + 6, -14), F(x * 1.25 + 7, 6), F(x * 1.1 + 6, 28)], 4); prPart(); prNoRim(); prChain(P, P.map((_, i) => 2.4 - 0.8 * Math.sin(Math.PI * i / (P.length - 1))), R.hide); }
      neck(); head(G, p, R); gltLeg(G.h1, [11, 7, 4.6], false, R); gltLeg(G.f1, [11, 7.4, 5], false, R);
      // squeezed out along the floor where it lies on it
      const up = Math.cos(a * D2R), c = { x: F(0, 0).x, y: -6 }; void up; c.y = -7; clbMass(clbFrame(c, 0), [[0, 0, 37, 8, 8, 0]], clbFur(GLT_T, 0, 5, 9, 2)); for (let y = Math.round(-1 - PR.oy); y < PR.col.length / PR.SW; y++) PR.col.fill(0, y * PR.SW, (y + 1) * PR.SW); sprKeep(st, true, o.tint, '#b8a0c0'); return;
    }
    gltLeg(G.h2, [9, 6, 4], true, R); gltLeg(G.f2, [9.5, 6.6, 4.4], true, R);
    clbQuills(Array.from({ length: 22 }, (_, i) => { const k = i / 21, t = (178 - k * 118) * D2R; return quill(Math.cos(t) * 58, -2 - Math.sin(t) * 42, 204 - k * 34 + (i % 3) * 7 + 26 * p.mn, 13 + (i % 2) * 5 + 4 * Math.sin(k * 3) + 6 * p.mn, 2.6); }), R.hide);
    clbMass(F, [[0, -4 * G.wy, 62 * G.wx, 42 * G.wy, 30, -3], [-36 * G.wx, 8 * G.wy, 26 * G.wx, 26 * G.wy, 20], [40 * G.wx, -10 * G.wy, 26 * G.wx, 30 * G.wy, 22]], clbFur(GLT_T, (x, y) => Math.PI - 0.5 + (y + 4) * 0.02 - x * 0.006, 4, 12, 2.2));
    gltBelly(G.belly, a, 45 * G.wx * (1 + 0.05 * p.fat), 24 * G.wy * fa, p.hot, p.fed, p.tm || 0, p.sag); back();
    for (const x of [-30, -12, 7, 25]) { const b = 0.06 * p.fat, P = clbSmooth([L(x * 1.1 + 4, -16), L(x * (1.28 + b) + 6, 0), L(x * (1.22 + b) + 6, 20 * fa), L(x + 6, 31 * Math.min(1.04, fa))], 4); prPart(); prNoRim(); prChain(P, P.map((_, i) => 2.5 - 0.8 * Math.sin(Math.PI * i / (P.length - 1))), R.hide); for (let i = 1; i < P.length; i++) prLine(clbOff(P[i - 1], -1, 0), clbOff(P[i], -1, 0), R.hide.l, true); }
    neck();
    if (p.gu >= 0 && p.gu <= 1) lump(p.gu, 5); for (const k of p.reUp || []) lump(1 - k, 4.6);
    // three folds of coat over the shoulder, sliding with it
    { const s = clamp(-(p.na + 6) * 0.09 - p.pit * 0.16 + (p.fold || 0), -7, 9); for (let k = 0; k < 3; k++) { const x = 34 - 15 * k - s * (1 - k * 0.22), P = clbSmooth([L(x - 9, -40 + 1.6 * k), L(x + 1, -28), L(x + 4, -13), L(x - 1, 2 - 2 * k)], 4), n = P.length - 1; clbLimb(P, P.map((_, i) => 2 + 3.4 * Math.sin(Math.PI * clamp(0.1 + i / n * 0.86, 0, 1))), clbFur(GLT_T, 0.4, 15 + k, 7, 1.8)); prPart(); prNoRim(); for (let i = 1; i <= n; i++) prLine(clbOff(P[i - 1], -4.4, 1), clbOff(P[i], -4.4, 1), GLT_T[0], true); } }
    head(G, p, R);
    gltLeg(G.h1, [12, 7, 4.6], false, R); gltLeg(G.f1, [12, 7.4, 5], false, R); sprKeep(st, true, o.tint, '#b8a0c0');
  };
}

// ================================================================ how it lies, and how it goes
{
  const P = GLT_POSES; for (const k in P) P[k].jaw = P[k].jaw <= 0.4 ? 0 : P[k].jaw * 0.55;
  const set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^(F|Sag|In)?(6[23]b?|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); };
  for (const k of ['idle', 'home']) Object.assign(P[k], { pit: 2, na: 6, nl: 23, hd: 22, jaw: 0, f1x: 2, sq: 0.06 });
  set('glSet', { bx: -9, pit: 4, na: 12, hd: 22, sq: 0.2 }); set('glDrag', { na: 6, nl: 28, hd: 14, pit: 4 }); set('glBack', { na: 0, hd: 24 }); set('flLow', { sq: 0.4, bx: -12, na: 22 }); set('arUrp', { na: -34, hd: 14, jaw: 0, pit: -10, fat: 0.7 }); set('flHit', { jaw: 0.4 }); set('flAll', { jaw: 0.8 });
  const L = {
    // Swallow: out long and flat, its chin on it; that goes down its neck; what's in it pushes the front up; and the whole neck falls on them
    reGtReach: { adv: 1, bx: 10, pit: 6, na: 8, nl: 32, hd: 22, jaw: 0.5, f1x: 18, f2x: 4, sq: 0.1 },
    reGtChin: { adv: 1, bx: 16, pit: 11, na: 38, nl: 34, hd: 16, sq: 0.2, f1x: 18, f2x: 14, hot: 0.6 },
    reGtLong: { adv: 1, bx: 12, pit: 4, na: -8, nl: 37, hd: -16, f1x: 14, f2x: 12, mn: 0.3 },
    reGtPush: { adv: 1, bx: -14, up: 3, pit: -25, sq: -0.08, fat: 0.6, na: -92, nl: 27, hd: 26, f1x: -8, f1y: 24, f2x: -2, f2y: 30, mn: 1, hot: 0.95 },
    reGtHead: { adv: 1, bx: 2, pit: 9, na: 4, nl: 32, hd: 38, f1x: 16, f2x: 14, sq: 0.18, mn: 0.5, hot: 0.7 },
    reGtHeadF: { adv: 1, bx: 0, pit: 12, na: 22, nl: 30, hd: 24, f1x: 16, f2x: 14, sq: 0.3, mn: 0.2 },
    // Heavy Paws: all of it over on the one side till the other comes free, up as high as its head, and the shoulder after it
    reGtPawA: { adv: 1, bx: -15, pit: -15, na: -26, nl: 21, hd: 34, f1x: 8, f1y: 62, f2x: -8, mn: 0.8, hot: 0.6, sq: 0.05 },
    reGtPawAHit: { adv: 1, bx: -2, pit: 8, na: -20, nl: 21, hd: 40, f1x: 34, sq: 0.2, mn: 0.3 },
    reGtPawAF: { adv: 1, bx: 1, pit: 10, na: -14, nl: 21, hd: 44, f1x: 31, sq: 0.32 },
    reGtPawB: { adv: 1, bx: -14, pit: -21, na: -40, nl: 21, hd: 34, f1x: 8, f2x: 4, f2y: 74, mn: 1, hot: 0.7 },
    reGtPawBHit: { adv: 1, bx: 2, pit: 10, na: -22, nl: 21, hd: 42, f1x: 12, f2x: 38, sq: 0.26, mn: 0.4 },
    reGtPawBF: { adv: 1, bx: 4, pit: 12, na: -12, nl: 22, hd: 46, f1x: 12, f2x: 34, sq: 0.42 },
    // Belly Flop: a tower with a fire in it; it sways back; there is a moment of nothing; it comes down belly first, and its head after it
    reGtTower: { adv: 1, bx: -22, up: 7, pit: -54, sq: -0.12, na: -54, nl: 22, hd: 26, f1x: -10, f1y: 58, f2x: -4, f2y: 64, mn: 0.7, hot: 0.95, fat: 0.4 },
    reGtSway: { adv: 1, bx: -33, up: 9, pit: -66, sq: -0.14, na: -64, nl: 21, hd: 12, f1x: -16, f1y: 72, f2x: -10, f2y: 78, mn: 1, hot: 1.05, fat: 0.5 },
    reGtWall: { adv: 1, bx: 2, pit: 3, sq: 0.55, na: -44, nl: 22, hd: 6, f1x: 26, f2x: 24, mn: 1, hot: 1.3, fat: 0.5 },
    reGtSlap: { adv: 1, bx: 3, pit: 5, sq: 0.72, na: -6, nl: 24, hd: 34, f1x: 28, f2x: 22, mn: 0.3, hot: 1, fat: 0.6 },
    // Lick: chin on the stones, its rump in the air, the throat pumping
    reGtLow: { bx: 2, pit: 12, na: 40, nl: 25, hd: 12, jaw: 0.05, f1x: 8, f2x: 2, h1y: 0 },
    reGtPump: { bx: -8, pit: 13, na: 44, nl: 20, hd: 10, jaw: 0.3, f1x: 6, fat: 0.4, mn: 0.4, nk: 0.5 },
    reGtLickA: { bx: 9, pit: 13, na: 40, nl: 30, hd: 4, jaw: 0.42, tg: 1, f1x: 12, f2x: 8, nk: 0.2 },
    reGtLickB: { bx: 5, pit: 14, na: 44, nl: 27, hd: -2, jaw: 0.5, tg: 1, f1x: 10, f2x: 4, nk: 0.4 },
    // Roll Over: far over to the wrong side, one foreleg off the ground
    reGtLean: { bx: -16, pit: -13, sq: 0.08, na: -20, nl: 20, hd: 44, f1x: -6, f1y: 30, f2x: -10, f2y: 6, mn: 0.6 },
    reGtTip: { bx: -20, ro: -15, lay: 0.09, pit: -4, na: 4, nl: 16, hd: 62, f1x: -10, f1y: 40, f2x: -12, f2y: 16, mn: 1 },
    // Second Helping: a pear with its nose to the sky, sinking lower with each one
    reGtSit: { bx: -20, up: 3, pit: -44, sq: -0.06, na: -74, nl: 25, hd: -62, jaw: 0.5, f1x: -14, f1y: 38, f2x: -10, f2y: 44, mn: 0.3, hot: 0.6 },
    reGtSitB: { bx: -19, up: 1, pit: -40, sq: 0.02, na: -76, nl: 25, hd: -60, jaw: 0.5, f1x: -14, f1y: 34, f2x: -10, f2y: 40, fat: 0.6, hot: 0.85 },
    reGtSitC: { bx: -18, pit: -36, sq: 0.12, na: -78, nl: 24, hd: -58, jaw: 0, f1x: -12, f1y: 28, f2x: -8, f2y: 34, fat: 1.2, hot: 1.1, nk: 0.5 },
    reGtSitD: { bx: -22, up: 2, pit: -44, sq: 0.08, na: -66, nl: 22, hd: 6, f1x: -12, f1y: 40, f2x: -6, f2y: 46, fat: 1.3, hot: 1.1, mn: 0.6 },
    // Belch: it comes up, and is swallowed, and comes up again. Thin body, thick neck
    reGtUpA: { bx: -5, pit: -5, na: -42, nl: 23, hd: 26, fat: 0.8, nk: 0.5, hot: 1, mn: 0.3 },
    reGtUpB: { bx: -8, pit: -8, na: -56, nl: 24, hd: 22, fat: 0.9, nk: 0.8, hot: 1.2, mn: 0.6 },
    reGtFull: { bx: -20, pit: -17, na: -86, nl: 25, hd: 18, fat: -0.5, nk: 1.5, hot: 0.7, mn: 1, f1x: -8, sq: -0.05 },
    reGtOut: { bx: 19, pit: 8, na: 6, nl: 35, hd: 6, jaw: 0.95, fat: -0.4, nk: 0.5, hot: 0.8, mn: 1, f1x: 16, f2x: 12, sq: 0.16 },
    reGtOutF: { bx: 14, pit: 10, na: 16, nl: 32, hd: 14, jaw: 0.6, fat: -0.5, hot: 0.4, mn: 0.6, f1x: 14, f2x: 12, sq: 0.26 },
    // Hot Breath: down as flat as a rug, only the belly up; and it goes down as it breathes
    reGtRug: { bx: 6, pit: 8, sq: 0.42, na: 36, nl: 30, hd: 10, jaw: 0, fat: 1.2, hot: 1.2, f1x: 24, f2x: 20 },
    reGtRugA: { bx: 9, pit: 9, sq: 0.46, na: 36, nl: 32, hd: 4, jaw: 0.36, fat: 0.7, hot: 1, f1x: 26, f2x: 22 },
    reGtRugIn: { bx: 4, pit: 8, sq: 0.4, na: 30, nl: 28, hd: 8, jaw: 0.24, fat: 0.7, hot: 0.9, f1x: 24, f2x: 20 },
    reGtRugB: { bx: 10, pit: 9, sq: 0.5, na: 37, nl: 33, hd: 4, jaw: 0.4, fat: 0.2, hot: 0.7, f1x: 26, f2x: 22 },
    reGtRugC: { bx: 11, pit: 9, sq: 0.55, na: 38, nl: 34, hd: 6, jaw: 0.44, fat: -0.6, hot: 0.5, f1x: 27, f2x: 23 },
    // Heartburn
    reGtAche: { bx: -8, pit: 5, sq: 0.16, na: 30, nl: 19, hd: 44, fat: 0.8, hot: 1.3, f1x: -10, mn: 0.4 },
    reGtAcheB: { bx: -3, pit: 7, sq: 0.22, na: 36, nl: 18, hd: 50, fat: 1.2, hot: 1.7, f1x: -12, mn: 0.6 },
    reGtString: { bx: -25, up: 7, pit: -56, sq: -0.12, na: -84, nl: 26, hd: -44, f1x: -12, f1y: 54, f2x: -6, f2y: 60, mn: 0.8, hot: 1.4, fat: 0.6, nk: 0.5 },
    reGtSpout: { bx: -24, up: 7, pit: -58, sq: -0.14, na: -92, nl: 32, hd: -84, jaw: 0.95, f1x: -20, f1y: 62, f2x: -14, f2y: 70, mn: 1, hot: 0.9, fat: -0.2, nk: 0.9 },
    reGtSpent: { bx: -22, up: 5, pit: -50, sq: -0.06, na: -80, nl: 26, hd: -58, jaw: 0.2, f1x: -12, f1y: 46, f2x: -6, f2y: 52, mn: 0.5, hot: 0.15, fat: -0.6 },
    reGtSpentB: { bx: -18, up: 3, pit: -40, sq: 0, na: -62, nl: 24, hd: -26, jaw: 0, f1x: -8, f1y: 34, f2x: -4, f2y: 40, mn: 0.2, hot: 0.1, fat: -0.7 },
    reGtDown: { bx: 6, pit: 7, sq: 0.44, na: 34, nl: 27, hd: 28, jaw: 0, hot: 0.1, fat: -0.5, f1x: 12, f2x: 10 },
    reGtHurt: { bx: -14, pit: -13, sq: 0.1, na: -44, nl: 20, hd: 4, jaw: 0, mn: 1, f1x: -4, f1y: 16, f2x: -2, fat: 0.6 },
  };
  rePoses(['glutton'], Object.assign({}, GLT_BASE, { jaw: 0 }), L); P.roGo && set('roHome', { jaw: 0, na: 10, hd: 30, sq: 0.2 });
  const home = d => [[0.5, 'glSet', 0.3], [0.5 + d, 'glBack', d - 0.02, 'lin'], [0.84 + d, 'idle', 0.34]];
  reKeys('gltSwallow', { lead: [[0.16, 'glSet', 0.16], [0.62, 'glDrag', 0.46, 'lin'], [0.82, 'reGtReach', 0.2, 'out'], [0.96, 'reGtChin', 0.13, 'in'], [1.26, 'reGtLong', 0.24, 'out'], [1.7, 'reGtPush', 0.38, 'out']], blows: [[[0, 'reGtHead', 0.17, 'in'], [0.16, 'reGtHeadF', 0.15, 'out']]], tail: home(0.66) });
  reKeys('gltPaw', { lead: [[0.16, 'glSet', 0.16], [0.56, 'glDrag', 0.4, 'lin'], [0.88, 'reGtPawA', 0.3, 'out']], blows: [[[0, 'reGtPawAHit', 0.15, 'in'], [0.14, 'reGtPawAF', 0.13, 'out']], [[-0.2, 'reGtPawB', 0.34, 'out'], [0, 'reGtPawBHit', 0.16, 'in'], [0.16, 'reGtPawBF', 0.15, 'out']]], tail: home(0.62) });
  reKeys('gltFlop', { lead: [[0.16, 'glSet', 0.16], [0.56, 'glDrag', 0.4, 'lin'], [0.8, 'flLow', 0.24], [1.18, 'reGtTower', 0.36, 'out'], [1.5, 'reGtSway', 0.3, 'out']], blows: [[[0, 'reGtWall', 0.17, 'in'], [0.11, 'reGtSlap', 0.1, 'in'], [0.4, 'flWob', 0.24]]], tail: [[0.76, 'glSet', 0.34], [1.32, 'glBack', 0.54, 'lin'], [1.66, 'idle', 0.34]] });
  reKeys('gltLick', { lead: [[0.28, 'reGtLow', 0.28, 'out'], [0.62, 'reGtPump', 0.3], [0.88, 'reGtLickA', 0.18, 'in']], blows: [[[0, 'reGtLickA', 0.2]], [[-0.24, 'reGtLickB', 0.2], [0, 'reGtLickA', 0.2]], [[-0.24, 'reGtLickB', 0.2], [0, 'reGtLickA', 0.2]]], tail: [[0.24, 'reGtLow', 0.2, 'in'], [0.62, 'reGtLong', 0.3, 'out'], [1.1, 'idle', 0.44]] });
  reKeys('gltRoll', { lead: [[0.4, 'reGtLean', 0.38, 'out'], [0.62, 'reGtTip', 0.2], [1.2, 'roGo', 0.56, 'in']] });
  reKeys('gltSecond', { lead: [[0.26, 'glSet', 0.26], [0.72, 'reGtSit', 0.44, 'out'], [1.24, 'reGtSit', 0.1], [1.42, 'reGtSitB', 0.16], [1.68, 'reGtSitC', 0.2], [2.04, 'reGtSitD', 0.34, 'out']], blows: [[[-0.16, 'reGtWall', 0.16, 'in'], [-0.04, 'reGtSlap', 0.11, 'in'], [0.1, 'reGtSlap', 0.1]]] });
  reKeys('gltBelch', { lead: [[0.28, 'reGtUpA', 0.26, 'out'], [0.48, 'beDown', 0.18, 'in'], [0.78, 'reGtUpB', 0.26, 'out'], [0.96, 'beDown', 0.16, 'in'], [1.36, 'reGtFull', 0.36, 'out']], blows: [[[-0.33, 'reGtOut', 0.1, 'in'], [-0.08, 'reGtOutF', 0.22, 'out']]] });
  reKeys('gltBreath', { lead: [[0.4, 'brIn', 0.4], [0.86, 'brInB', 0.42], [1.16, 'reGtRug', 0.28, 'in'], [1.32, 'reGtRugA', 0.14]], blows: [[[0, 'reGtRugA', 0.3]], [[-0.36, 'reGtRugIn', 0.2], [0, 'reGtRugB', 0.3]], [[-0.36, 'reGtRugIn', 0.2], [0, 'reGtRugC', 0.32]]] });
  set('brIn', { jaw: 0.2, na: -30, hd: 10 }); set('brInB', { jaw: 0.3, na: -40, hd: 0, fat: 1.4 }); set('brEnd', { jaw: 0, sq: 0.4 });
  reKeys('gltHeart', { lead: [[0.34, 'reGtAche', 0.32], [0.56, 'reGtAcheB', 0.14], [0.8, 'reGtAche', 0.2], [1.0, 'reGtAcheB', 0.14], [1.4, 'reGtString', 0.38, 'out'], [1.58, 'reGtSpout', 0.12, 'in'], [2.04, 'reGtSpout', 0.1], [2.3, 'reGtSpent', 0.24]], blows: [[[0, 'reGtSpentB', 0.3]], [[0, 'reGtSpent', 0.2]], [[0, 'reGtSpentB', 0.3]]], tail: [[0.3, 'reGtDown', 0.24, 'in'], [0.9, 'reGtDown', 0], [1.4, 'idle', 0.46]] });
}

// ================================================================ what it hits with
for (const k of ['reGtWet', 'reGtRow']) FX_FLOOR.add(k);
// a piece of the paving standing on its edge: x its middle, y its low edge on the floor, H how high the far edge has come, lean which way it hangs over. Two rows of flags, the joints between them still glowing, broken off along the top
const gtPlate = (q, T, x, y, W, H, lean, sd, warm) => {
  if (H < 2) return; const w = Math.round(W), th = clamp(Math.round(H * 0.11), 2, 6), two = H > 27, jz = 0.5, G = warm > 0.55 ? '#ffa23c' : warm > 0.3 ? '#d8641c' : warm > 0.12 ? '#7e2e14' : T[0], S = [0, 1, 2, 3, 4].map(k => [Math.round(w * (k / 5 + 0.09 * (hash2(k, 1, sd) - 0.5))), Math.round(H * [0.02, 0.17, 0.06, 0, 0.24][(k + sd) % 5])]);
  for (let i = -5; i < w + 4; i++) for (let j = 0; j < 4; j++) if (j < 3 || i % 3) fxPx(q, Math.round(x - w / 2 + i), Math.round(y + j - 1), '#0b0716');
  for (let i = -th; i < w; i++) { let ch = S[0][1]; for (const [a, c] of S) if (i >= a) ch = c; const h = Math.round(H - ch); for (let j = 0; j < h; j++) { const z = j / H, eL = Math.round(2.4 * hash2(j >> 2, 3, sd)), eR = Math.round(3 * hash2(j >> 2, 4, sd)); if (i > w - 1 - eR || i < -th + eL) continue; const X = Math.round(x - w / 2 + i + lean * z), Y = Math.round(y - j);
    if (i < 0) { fxPx(q, X, Y, i === -th + eL ? '#0b0716' : j % 7 === 3 ? '#0b0716' : T[0]); continue; }
    const top = h - 1 - j; if (top < 3) { fxPx(q, X, Y, top === 0 ? '#c8b4e2' : top === 1 ? T[4] : T[3]); continue; }
    const row = two && z > jz ? 1 : 0, b = two ? jz * H : 1e9, V = row ? w * 0.36 : w * 0.64, dj = Math.abs(i - V), dh = j - Math.round(b); if (dj < 1 || (two && dh >= 0 && dh < 2)) { fxPx(q, X, Y, G); continue; } if (dj < 2 || (two && (dh === -1 || dh === 2))) { fxPx(q, X, Y, dh === -1 ? T[4] : warm > 0.3 ? '#5c2a3c' : T[1]); continue; }
    const n = A2FX.vn(i * 0.17 + row * 9, j * 0.24, sd), l = 1.15 + z * 1.35 + (n - 0.5) * 1.5 + (i > w - 4 ? 0.8 : 0); fxPx(q, X, Y, T[clamp(Math.floor(l + (((X + Y) & 1) ? 0.18 : 0)), 1, 3)]); } }
};
// one or more of them, thrown up under and behind somebody; they stand, and go slowly back      { L: [[x, y, w, H, lean, when]...], warm, stand, seed, life }
FX_KINDS.reGtFlags = EnPaint.wrap((q, e, u, dt) => { const T = e.T || (e.T = ['#0e0a1c', '#2b2148', '#4b3d6e', '#6c5a90', '#9a88ba']), st = e.stand || 0.36, B = e.L.map((l, i) => i).sort((a, b) => e.L[a][1] - e.L[b][1]); for (const i of B) { const [x, y, W, H, lean, w0 = 0] = e.L[i], s = dt - w0 + 0.03; if (s <= 0) continue; const up = s < 0.1 ? easeOut(s / 0.1) * 1.06 : 1.06 - 0.06 * clamp((s - 0.1) / 0.08, 0, 1), dn = smooth(clamp((s - st) / Math.max(0.1, e.life - w0 - st), 0, 1)), k = up * (1 - dn) + 0.012 * Math.sin(s * 40) * Math.exp(-s * 9); gtPlate(q, T, x, y, W, H * k, lean * k, (e.seed || 1) + i * 7, (e.warm == null ? 1 : e.warm) * clamp(1.05 - s * 1.5, 0, 1)); } });
// a whole row of flags jumps once, the wave going outward from where it came down      { x, y, W, h, life }
FX_KINDS.reGtRow = (q, e, u, dt) => { const M = Stage.M, N = Math.ceil(e.W / 9); for (let i = -N; i <= N; i++) { const s = dt - Math.abs(i) * 0.011; if (s <= 0 || s > 0.3) continue; const h = Math.round(e.h * (1 - Math.abs(i) / (N + 2)) * Math.sin(Math.PI * s / 0.3)); if (h < 1) continue; const x = Math.round(e.x + i * 9), y = Math.round(e.y - 9 + (hash2(i, 1, 3) - 0.5) * 3); try { q.drawImage(Stage.bg, x + M, y + M, 9, 17, x, y - h, 9, 17); } catch (er) { return; } q.fillStyle = '#0b0716'; q.fillRect(x, y + 17 - h, 9, h); q.fillStyle = '#cbb6ec'; q.fillRect(x, y - h, 9, 1); } };
// the gas it brings up: lobes folding into each other, brown on the outside, fire in the folds      L: [[x, y, r]...]
const gtGas = (q, L, o) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of L) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); } const T = o.T, F = o.F, die = o.die || 0, hot = o.hot == null ? 1 : o.hot, sd = o.seed || 1; y1 = Math.min(y1, o.fy == null ? 1e9 : o.fy);
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { const jx = (A2FX.vn(x * 0.13, y * 0.13 - o.t * 2, sd) - 0.5) * 7, jy = (A2FX.vn(x * 0.13 + 40, y * 0.13 - o.t * 2, sd) - 0.5) * 7; let b = 9, c = 9, bi = 0; for (let i = 0; i < L.length; i++) { const l = L[i], d = Math.hypot(x + jx - l[0], y + jy - l[1]) / l[2]; if (d < b) { c = b; b = d; bi = i; } else if (d < c) c = d; } if (b > 1) continue; const n = A2FX.vn(x * 0.2, y * 0.2 - o.t * 3, sd + 3); if (n < die * 1.25 - 0.14) continue;
    const l = L[bi], up = (l[1] - y) / l[2], fold = c - b, f = fold < 0.2 ? (0.2 - fold) / 0.2 : 0; if (f * hot > 0.2 && b > 0.3) { fxPx(q, x, y, F[clamp(Math.floor(f * hot * 3.6), 0, 3)]); continue; } fxPx(q, x, y, T[clamp(Math.floor(1.3 + up * 1.9 + (n - 0.5) * 1.6 + (b > 0.86 ? -1 : 0)), 0, 4)]); } };
// Belch: a heavy lump of it, turning over and over just off the floor      { A: {x,y}, X, Y (their feet), R, go, dir, life }
FX_KINDS.reGtLump = EnPaint.wrap((q, e, u, dt, t) => { const k = clamp(dt / e.go, 0, 1), z = 0.3 * easeOut(k) + 0.7 * k, R = e.R * (0.45 + 0.55 * easeOut(clamp(k * 2, 0, 1))), x = lerp(e.A.x, e.X, z), y = lerp(e.A.y, e.Y - R * 0.86, easeOut(clamp(k * 1.7, 0, 1))), L = [[x, y, R * 0.6]]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + e.dir * dt * 13; L.push([x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.44, R * (0.5 + 0.08 * (i % 2))]); } gtGas(q, L, { T: REGT.gas, F: REGT.hot, t: dt, hot: 1.25, seed: 3, fy: e.Y + 5 }); });
// and it breaks over them, from behind their knees      { x, y, dir, W, H, seed, life, T, F, hot }
FX_KINDS.reGtOver = EnPaint.wrap((q, e, u, dt) => { const g = easeOut(clamp((dt + 0.03) / 0.16, 0, 1)), die = clamp((dt - 0.2) / 0.3, 0, 1), d = e.dir, L = []; for (let i = 0; i < 9; i++) { const k = i / 8, kk = k * g; L.push([e.x + d * (e.W * 0.5 * Math.sin(kk * 2.7) + 8 - 8 * die) + 2 * Math.sin(i * 2), e.y - 8 - (e.H - 14) * kk, e.W * 0.36 * (1 - 0.42 * k) * (0.55 + 0.45 * g)]); } for (let i = 0; i < 3; i++) L.push([e.x + d * (e.W * (0.28 + 0.26 * i) * g + 6), e.y - 6, e.W * (0.27 - 0.04 * i) * g + 3]); gtGas(q, L, { T: e.T || REGT.gas, F: e.F || REGT.hot, t: dt, hot: (e.hot || 1.2) * (1 - 0.8 * die), die, seed: e.seed || 1, fy: e.y + 5 }); });
// what's left of it, lying low between the flags      { x, y, W, dir, T, life }
FX_KINDS.reGtLies = (q, e, u, dt) => { const T = e.T || REGT.gas, g = easeOut(clamp(dt / 0.25, 0, 1)), W = e.W * (0.5 + 0.5 * g), gone = clamp((u - 0.35) / 0.65, 0, 1); for (let i = -Math.round(W); i <= W; i++) { const f = i / W, h = (3 + 6 * A2FX.vn(i * 0.1 - dt * 1.4, 2, e.seed || 1)) * Math.sqrt(1 - f * f) * (1 - gone); if (h < 1 || A2FX.vn(i * 0.16, 7 + dt, 5) < gone * 0.9) continue; const x = Math.round(e.x + i + e.dir * dt * 5), y = Math.round(e.y + 3); q.fillStyle = T[1]; q.fillRect(x, y - Math.round(h), 1, Math.round(h)); q.fillStyle = T[3]; q.fillRect(x, y - Math.round(h), 1, 1); if (h > 5) { q.fillStyle = T[2]; q.fillRect(x, y - Math.round(h) + 1, 1, 2); } } };
// Hot Breath: a low bank with a clear upper edge, two rows of it, lit from inside      { v, H: [{x, y, L}...], dir, t0, life }
FX_KINDS.reGtBank = (q, e, u, dt, t) => { const B = e.H, n = B.length; let i = 0; while (i < n - 1 && t > B[i + 1].L) i++; const p = B[i], nx = B[i + 1], z = nx ? clamp((t - p.L) / (nx.L - p.L), 0, 1) : 0, A = e.v.gltMouth || e.A, g = clamp(dt / (B[0].L - e.t0), 0, 1), pull = nx ? Math.sin(Math.PI * clamp(z * 1.3, 0, 1)) : 0, off = smooth(clamp((t - B[n - 1].L - 0.2) / 0.7, 0, 1)), S = REGT.smoke, F = REGT.hot, y0 = e.v.u.y + 4, tx = lerp(p.x, nx ? nx.x : p.x, smooth(z)) + e.dir * 16, ty = lerp(p.y, nx ? nx.y : p.y, smooth(z)) + 4, x0 = A.x + e.dir * 6, len = Math.abs(tx - x0) * (g < 1 ? 0.25 * g + 0.75 * g * g : 1 - 0.3 * pull), N = Math.ceil(len);
  for (let lay = 0; lay < 2; lay++) for (let j = 0; j < N; j++) { const k = j / Math.max(1, len), P = lay ? 19 : 25, s = (j + (lay ? dt * 60 : dt * 44)) / P, c = Math.floor(s), fz = (s - c) * 2 - 1, H = (lay ? 11 : 20) * (0.72 + 0.5 * hash2(c, lay, 3)) * (0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - fz * fz))) * (0.45 + 0.75 * Math.min(1, k * 1.8)) * (j > N - 12 ? Math.sqrt(Math.max(0, (N - j) / 12)) : 1) * (1 - off), x = Math.round(x0 + e.dir * j), y = Math.round(lerp(y0, ty, Math.min(1, k * 1.15)) + (lay ? 3 : -2)), h = Math.round(H); if (h < 1 || hash2(j >> 1, lay, 9) < off * 0.8) continue;
    q.fillStyle = S[lay ? 1 : 0]; q.fillRect(x, y - h, 1, h + (lay ? 1 : 0)); q.fillStyle = S[lay ? 2 : 1]; q.fillRect(x, y - h, 1, Math.ceil(h * 0.5)); q.fillStyle = S[lay ? 4 : 3]; q.fillRect(x, y - h, 1, fz < 0.2 ? 2 : 1); const w = A2FX.vn(j * 0.09 + dt * 3, lay * 5, 7); if (w > 0.5 && h > 5) { q.fillStyle = F[w > 0.72 ? 2 : 1]; q.fillRect(x, y - Math.round(h * 0.42), 1, Math.round((w - 0.4) * 7)); } } };
// Lick: a sheet of hot spit pulled up behind them, thick at the foot, running out at the top into fingers with a drop on each; it tears, and falls back      { x, y, dir, W, H, seed, life }
FX_KINDS.reGtSheet = EnPaint.wrap((q, e, u, dt) => { const S = REGT.spit, sd = e.seed || 1, g = easeOut(clamp((dt + 0.03) / 0.12, 0, 1)), die = clamp((dt - 0.12) / 0.36, 0, 1), W = e.W, n = 5, F = Array.from({ length: n }, (_, i) => [(i + 0.5 + 0.5 * (hash2(i, 1, sd) - 0.5)) / n, 0.35 + 0.65 * hash2(i, 2, sd) * (0.6 + 0.4 * (i % 2)) + 0.12, 0.12 + 0.05 * hash2(i, 3, sd)]);
  for (let i = -2; i < W + 2; i++) { const f = i / W; let top = 0.34 + 0.1 * Math.sin(f * 7 + sd), fin = 0; for (const [c, h, w] of F) { const d = Math.abs(f - c) / w; if (d < 1) { const t = h * (0.34 + 0.66 * Math.pow(Math.cos(d * Math.PI / 2), 0.75)); if (t > top) { top = t; fin = 1 - d; } } } top *= Math.sqrt(clamp(Math.min(f + 0.06, 1.06 - f) * 7, 0, 1)); const H = e.H * top * g * (1 - 0.75 * die * die); for (let j = -2; j < H; j++) { const z = clamp(j / e.H, 0, 1), k = j / Math.max(1, H), edge = H - j, x = Math.round(e.x + e.dir * (i - 12 + 26 * z * z * z + 4 + 2.5 * Math.sin(z * 7 + f * 9) * z)), y = Math.round(e.y + 2 - j), v = A2FX.vn(i * 0.16, j * 0.1 - dt * 5, sd); if (v < die * 1.15 - 0.12 - (1 - k) * 0.2) continue; const glint = Math.abs(((f * 2.3 - z * 0.7 + hash2(sd, 1, 1)) % 1) - 0.5) < 0.045; fxPx(q, x, y, edge < 1.5 ? S[4] : edge < 3.5 ? S[3] : j < 1 ? S[0] : glint && k > 0.2 ? S[4] : v > 0.62 ? S[3] : v > 0.34 - 0.2 * k ? S[2] : S[1]); } }
  for (let i = 0; i < n; i++) { const [c, h] = F[i], s = dt - 0.05, H = e.H * h; if (s < 0) continue; const x = e.x + e.dir * (c * W - 8 + 20 * h * h + 30 * s), y = e.y - H - 46 * s + 210 * s * s, r = 2.4 + 1.4 * hash2(i, 5, sd); if (y > e.y + 2 || hash2(i, 6, sd) < die * 0.9 - 0.2) continue; for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (Math.hypot(a, b * 0.8) <= r) fxPx(q, Math.round(x + a), Math.round(y + b), b < -r * 0.3 && a * e.dir < 1 ? S[4] : b > r * 0.4 ? S[1] : S[2]); } });
// the way its tongue has gone: wet, and the lamps in it      { P: () => [[x, y, when]...], life }
FX_KINDS.reGtWet = (q, e, u, dt, t) => { for (const [x, y, T] of e.P) { const s = t - T, k = clamp(1 - s / 3, 0, 1); if (s < 0 || k <= 0) continue; const X = Math.round(x), Y = Math.round(y), w = Math.round(6 + 3 * hash2(X, 1, 3)); if (hash2(X, Y, 5) > k * 1.6) continue; q.fillStyle = '#2b1a4a'; q.fillRect(X - w, Y, w * 2, 2); q.fillRect(X - w + 2, Y - 1, w * 2 - 4, 1); q.fillRect(X - w + 3, Y + 2, w * 2 - 5, 1); if (hash2(X, 2, 3) < k) { q.fillStyle = s < 0.5 ? '#ffce94' : '#d8a8d0'; q.fillRect(X - w + 3, Y, Math.round(w * (0.5 + 0.6 * hash2(X, 3, 3))), 1); } } };
// Swallow, and the end of a blow with its head: a torn slab of hot spit and coat hair, hanging over to one side      { x, y, dir, seed, life }
FX_KINDS.reGtDrool = EnPaint.wrap((q, e, u, dt) => { const S = REGT.spit, sd = e.seed || 1, g = easeOut(clamp((dt + 0.03) / 0.11, 0, 1)), die = clamp((dt - 0.18) / 0.3, 0, 1), W = 52, H = 34; for (let i = 0; i < W * g; i++) { const f = i / W, c = -H * 0.95 * Math.sin(Math.min(1.75, f * 2)) + 95 * dt * dt * (0.4 + 2 * f), th = (7 + 9 * Math.sin(Math.PI * clamp(f * 1.05, 0, 1))) * (0.75 + 0.5 * hash2(i >> 2, 1, sd)), drip = hash2(i >> 2, 2, sd) > 0.6 ? 15 * f * (0.3 + dt * 2.4) : 0; for (let j = -th; j <= th + drip; j++) { const y = e.y - 8 + c + j; if (y > e.y + 3) break; const n = A2FX.vn(i * 0.15, j * 0.2 + dt * 4, sd + 4); if (n < die * 1.2 - 0.1) continue; const z = j / th; fxPx(q, Math.round(e.x + e.dir * i), Math.round(y), j > th ? S[2] : z < -0.8 ? S[3] : z < -0.45 ? S[4] : z > 0.72 ? S[0] : n > 0.6 ? S[3] : n < 0.32 ? S[1] : S[2]); } if (i % 5 === 2 && f > 0.2) for (let h = 0; h < 8; h++) { const x = e.x + e.dir * (i + h * 0.8), y = e.y - 8 + c - th - h * 0.8; if (die < 0.7) fxPx(q, Math.round(x), Math.round(y), h < 5 ? '#4a3e44' : '#837a84'); } } });
// Heartburn, going up: whole embers in thick gas, one over the other, opening at the top      { A, dir, hold, life }
FX_KINDS.reGtFount = EnPaint.wrap((q, e, u, dt) => { const A = e.v.gltMouth || e.A, g = easeOut(clamp(dt / 0.2, 0, 1)), o = smooth(clamp((dt - e.hold) / (e.life - e.hold), 0, 1)), H = e.H, L = []; for (let i = 0; i < 11; i++) { const k = i / 10; if (k > g || k < o * 1.05) continue; const w = 7 + 17 * Math.pow(k, 2.2) + 1.6 * Math.sin(i * 2 - dt * 26); L.push([A.x + (5 * Math.sin(k * 8 - dt * 15) + e.dir * 10 * k) * k, A.y - H * k, w]); } if (g > 0.75 && o < 0.8) for (const s of [-1, 1]) for (let i = 1; i < 4; i++) L.push([A.x + e.dir * 10 + s * (12 + 13 * i) * (g - 0.4) * 1.6, A.y - H + 5 * i * i * 0.7 + 14 * o, 14 - 2.6 * i]); if (L.length) gtGas(q, L, { T: REGT.gas, F: REGT.hot, t: dt, hot: 1.6, seed: 9, die: o * 0.8 }); for (let i = 0; i < e.n; i++) { const s = dt - 0.045 * i, k = s / 0.34; if (k < 0 || k > 1.15) continue; reGtEmber(q, A.x + Math.sin(k * 8 + i * 2) * 6 * k + (i - e.n / 2) * 9 * Math.max(0, k - 0.6), A.y - H * 1.04 * easeOut(Math.min(1, k)), 5.2, dt * 9 + i, i); } });
// one of the embers it has eaten
const reGtEmber = (q, x, y, R, an, sd) => { const r = Math.ceil(R), C = ['#2a0e0a', '#7c2408', '#e8660f', '#ffb040', '#ffe6a0']; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = Math.atan2(j, i) + an, d = Math.hypot(i, j) / (R * (0.84 + 0.2 * hash2(Math.floor((a + 20) * 1.3), 1, sd))); if (d > 1) continue; fxPx(q, Math.round(x + i), Math.round(y + j), C[d > 0.86 ? 0 : d > 0.66 ? 1 : d > 0.44 ? 2 : j < 0 ? 4 : 3]); } };
// and coming down: a heavy drop with its own tail, its shadow drawing together under it      { L: [[x, y]...], fall, life }
FX_KINDS.reGtDrop = EnPaint.wrap((q, e, u, dt) => { const k = clamp(dt / e.fall, 0, 1); e.L.forEach(([x, y], n) => { const z = k * k, Y = lerp(y - 300, y - 6, z), F = REGT.hot, w = Math.round(17 - 9 * z); for (let j = -2; j <= 2; j++) { const s = Math.round(w * Math.sqrt(1 - j * j / 6)); for (let i = -s; i <= s; i++) if ((i + j) & 1 || Math.abs(i) < s * 0.7) fxPx(q, x + i, Math.round(y + j), '#1a0e26'); } for (let j = 0; j < 58; j++) { const g = j / 58, s = 8.5 * Math.pow(1 - g, 1.25) * (0.8 + 0.35 * A2FX.vn(j * 0.16 - dt * 16, n, 3)), X = x + 2.4 * Math.sin(j * 0.16 + dt * 20) * g; for (let i = -Math.ceil(s); i <= s; i++) { const m = Math.abs(i) / (s + 0.5); if (m > 1) continue; fxPx(q, Math.round(X + i), Math.round(Y - j), m > 0.7 ? REGT.gas[2] : F[clamp(Math.floor((1 - m) * 3 + (1 - g) * 1.4 - 0.3), 0, 3)]); } } reGtEmber(q, x, Y, 7.4, dt * 8 + n, n + 3); }); });
// it stands up again as a splash of melted lumps, all of them leaning outward      { L: [[x, y, k]...], dir, seed, life }
FX_KINDS.reGtMelt = EnPaint.wrap((q, e, u, dt) => { const S = ['#2a0c08', '#8a2c0a', '#e06c14', '#ffa83c', '#ffdf98'], C = REGT.gas; e.L.forEach(([x, y, K], n) => { const sd = (e.seed || 1) + n * 9, g = easeOut(clamp((dt + 0.03) / 0.1, 0, 1)), dn = clamp((dt - 0.12) / 0.4, 0, 1), W = 25 * K * (0.6 + 0.4 * g + 0.4 * dn); for (let i = -Math.round(W); i <= W; i++) { const f = i / W, h = K * 34 * g * (1 - dn * dn) * Math.pow(Math.abs(f) * 0.75 + 0.25, 0.7) * Math.sqrt(1 - f * f) * 1.7 * (0.62 + 0.7 * hash2(Math.floor((i + 60) / 5), 1, sd)); for (let j = 0; j < h; j++) { const z = j / h; if (A2FX.vn(i * 0.2, j * 0.14, sd) < dn * 1.1 - (1 - z) * 0.3) continue; fxPx(q, Math.round(x + i + f * 13 * z * z), Math.round(y + 2 - j), h - j < 1.6 ? S[1] : z > 0.7 ? S[2] : z > 0.3 ? S[3] : S[2]); } } for (let i = 0; i < 9; i++) { const h = m => hash2(i, m, sd + 20), sg = i % 2 ? 1 : -1, f = A1FX.fly(x + sg * 8, y - 8, sg * (30 + 95 * h(1)) * K, (80 + 110 * h(2)) * K, 430, dt, y + 3), r = 1.6 + 2.6 * h(3); if (h(4) < u * 1.4 - 0.4) continue; for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) { if (Math.abs(a) + Math.abs(b) > r * 1.35) continue; fxPx(q, Math.round(f.x + a), Math.round(f.y + b), a * sg > r * 0.3 || b > r * 0.5 ? C[1] : S[clamp(4 - Math.floor(u * 3), 2, 4)]); } } }); });

{
  const A = ART.glutton, act0 = A.actFx, st0 = A.state, hf0 = A.hitFx, warm = [255, 140, 60], DROP = new Set(['gltJump', 'gltClaw', 'gltWet', 'gltSlob', 'gltRing', 'gltBank', 'gltFount', 'gltClot', 'gltPuff', 'krFloorRing', 'glwBite', 'slpRidge']);
  A.camTall = 124; for (const [k, h] of [['gltFlop', 158], ['gltSecond', 150], ['gltHeart', 256], ['gltBelch', 136], ['gltSwallow', 136], ['gltPaw', 136]]) MOVES[k].camTall = h; A.camSpot = A.camSpot || 0.5;
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av || !/^glt/.test(id)) return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, k => DROP.has(k) ? null : undefined, { lamp: 0.2, sparks: true });
    const K = reDo(V, a, t, due, dir), u = a.actor, T0 = a.t0, ply = (n, T, o) => { try { Sfx.play(n, Math.max(0, T - t), o); } catch (e) { /* no sound */ } };
    const flags = (T, v, L, o = {}) => Fx.kind('reGtFlags', Object.assign({ x: L[0][0], y: L[0][1], L, seed: K.sd(L.length), t0: T, life: 1.6, stand: 0.34 }, v ? { hitBehind: v.u } : {}, o)), joints = (T, x, y, R, c = 1) => Fx.kind('reJoints', { P: [[T, x, y, R]], cool: c, t0: T, life: c * 1.6 });
    if (id === 'gltSwallow') {
      if (a.emf) K.once('ch', T0 + 0.95, T => { const x = a.emf.x, y = a.emf.y; joints(T, x, y + 2, 40, 1.4); K.brk('cb', T, x, y + 2, 17, { life: 3 }); K.jolt('cj', T, 2.2, { down: true, len: 0.12 }); });
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x, Y = v.u.y; if (!out) Fx.kind('reGtDrool', { x: X + dir * 2, y: Y, dir, seed: 4, t0: T, life: 0.5, hitBehind: v.u }); flags(T, v, [[X + dir * 16, Y + 1, 34, 22, dir * 7]], { life: 1.2 }); joints(T, X, Y + 3, 34); K.jolt('hj', T, 4.4, { down: true, len: 0.2 }); ply('reGtTip', T, 0.8); });
    }
    if (id === 'gltPaw') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 14 : 0), Y = v.u.y, w = i ? 66 : 36, h = i ? 46 : 38; flags(T, v, i ? [[X + dir * 17, Y + 2, w, h, dir * 15], [X + dir * 60, Y - 3, 30, 19, dir * 8, 0.05]] : [[X + dir * 14, Y + 2, w, h, dir * 12]], { life: 2, stand: 0.5 }); joints(T, X - dir * 8, Y + 3, 30 + 10 * i, 0.8); K.dust('pd' + i, T, X - dir * 14, Y + 3, 18 + 6 * i, { life: 0.6 }); K.jolt('pj' + i, T, 3.6 + 1.4 * i, { down: true, len: 0.18 }); ply('reGtTip', T, i ? 0.7 : 1); }));
    if (id === 'gltFlop') {
      K.once('cr', T0 + 0.8, T => K.dust('cd', T, av.x, av.y + 2, 22, { life: 0.6 }));
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x, Y = v.u.y; flags(T, v, [[X + dir * 12, Y + 1, 46, 62, dir * 17], [X + dir * 52, Y - 3, 40, 44, dir * 18, 0.04]], { life: 1.7, stand: 0.4 }); Fx.kind('reGtRow', { x: X - dir * 20, y: Y, W: 230, h: 9, t0: T, life: 0.75, floor: true }); K.brk('fb', T, X - dir * 34, Y + 4, 44, { life: 3.2 }); joints(T, X - dir * 26, Y + 4, 66, 1.3); K.dust('fd', T, X - dir * 40, Y + 5, 34, { life: 0.8 }); K.spray('fs', T, X + dir * 4, Y + 3, { w: 18, h: 40, lean: 20, n: 26 }); K.light(X - dir * 30, Y - 10, 90, T, 0.22, 0.4, warm); K.jolt('fj', T, 7, { down: true, len: 0.3 }); K.jolt('fj2', T + 0.11, 3, { down: true, len: 0.12 }); ply('reGtTip', T, 0.55); ply('gltThud', T + 0.11, { k: 1 }); });
    }
    if (id === 'gltLick') {
      K.once('wet', B[0].L - 0.24, T => { const P = []; av.reGtTrail = P; Fx.kind('reGtWet', { P, t0: T, life: 4.4, floor: true }); });
      if (av.reGtTrail && av.gltTip && t < B[B.length - 1].L + 0.05) { const P = av.reGtTrail, p = av.gltTip, l = P[P.length - 1]; if (!l || Math.hypot(p.x - l[0], p.y - l[1]) > 5) { if (l) { const n = Math.min(8, Math.ceil(Math.hypot(p.x - l[0], p.y - l[1]) / 7)); for (let g = 1; g < n; g++) P.push([lerp(l[0], p.x, g / n), lerp(l[1], p.y, g / n) + 1, t]); } P.push([p.x, p.y + 1, t]); } }
      B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? dir * 22 : 2 * dir), Y = v.u.y; Fx.kind('reGtSheet', { x: X, y: Y + 2, dir, W: 40 + 5 * i, H: 54 + 9 * i, seed: 3 + i * 4, t0: T, life: 0.6, hitBehind: v.u }); K.light(X, Y - 20, 54, T, 0.18, 0.3, warm); K.jolt('lj' + i, T, 2.2, { up: true, len: 0.14 }); }));
    }
    if (id === 'gltRoll') {
      B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, X = v.u.x, Y = v.u.y, h = [34, 44, 56][i] || 44, s = i === 2 ? -dir : dir; flags(T, v, [[X + s * 12, Y + 1, 40, h, s * 14], [X + s * 44, Y - 2, 32, h * 0.7, s * 13, 0.04], [X + s * 70, Y - 4, 24, h * 0.45, s * 10, 0.08]].slice(0, i ? 3 : 2), { life: 1.5, stand: 0.32 }); K.brk('rb' + i, T, X, Y + 5, 30, { life: 3 }); joints(T, X, Y + 4, 48, 0.9); K.dust('rd' + i, T, X, Y + 5, 26, { life: 0.7 }); K.jolt('rj' + i, T, 4.6 + i, { down: true, len: 0.2 }); ply('reGtTip', T, 0.9 - 0.12 * i); }));
      for (let s = 0.86, i = 0; s < 3.4; s += 0.2, i++) K.once('ro' + i, T0 + s, T => { K.dust('rt' + i, T, av.x, av.y + 4, 15, { life: 0.5 }); joints(T, av.x, av.y + 4, 26, 0.5); });
    }
    if (id === 'gltSecond' && B[0]) {
      [1.2, 1.4, 1.6].forEach((s, i) => K.once('in' + i, T0 + s, T => { av.reGtIn = av.reGtIn || []; av.reGtIn = av.reGtIn.filter(x => x > T - 2).concat(T); K.jolt('ij' + i, T, 1 + 0.6 * i, { down: true, len: 0.1 }); }));
      if (K.live(0)) K.once('st', B[0].L - 0.16, T => { const v = K.tv(B[0]); if (!v) return; const X0 = u.x + dir * 58, Y0 = u.y, X = v.u.x, Y = v.u.y, N = 5, L = []; for (let i = 0; i < N; i++) { const k = i / N; L.push([lerp(X0, X, k), lerp(Y0, Y, k) + 3, 26, 11 + 3 * i, dir * 6, 0.13 * k]); } Fx.kind('reGtFlags', { x: (X0 + X) / 2, y: (Y0 + Y) / 2, L, seed: 5, t0: T, life: 0.62, stand: 0.12 }); K.brk('sb', T, u.x + dir * 34, u.y + 4, 40, { life: 3 }); joints(T, u.x + dir * 34, u.y + 4, 60, 1.1); K.dust('sd', T, u.x + dir * 40, u.y + 5, 30, { life: 0.7 }); K.jolt('sj', T, 5, { down: true, len: 0.2 }); K.light(u.x, u.y - 30, 110, T, 0.3, 0.4, warm); ply('reGtTip', T, 0.7); });
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 10 : 0), Y = v.u.y; flags(T, v, [[X + dir * 14, Y + 1, 44, 54, dir * 16]], { life: 1.7, stand: 0.44 }); joints(T, X, Y + 3, 36, 0.8); K.jolt('sh', T, 3.6, { up: true, len: 0.18 }); ply('reGtTip', T, 1); });
    }
    if (id === 'gltBelch' && B[0]) {
      if (K.live(0)) K.once('lu', B[0].L - 0.33, T => { const v = K.tv(B[0]), M = av.gltMouth || { x: u.x + dir * 90, y: u.y - 40 }; if (!v) return; Fx.kind('reGtLump', { x: (M.x + v.u.x) / 2, y: (M.y + v.u.y) / 2, A: { x: M.x, y: M.y }, X: v.u.x - dir * 2, Y: v.u.y + 2, R: 25, go: 0.33, dir, t0: T, life: 0.33 }); for (let i = 1; i < 4; i++) Fx.kind('reGtLies', { x: lerp(M.x, v.u.x, i / 4), y: lerp(u.y, v.u.y, i / 4), W: 26, dir, seed: i, t0: T + 0.08 * i, life: 1.9 }); });
      K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? dir * 20 : 0), Y = v.u.y; Fx.kind('reGtOver', { x: X, y: Y + 2, dir, W: 62, H: 74, seed: 6, t0: T, life: 0.55, hitBehind: v.u }); Fx.kind('reGtLies', { x: X + dir * 16, y: Y, W: 48, dir, seed: 5, t0: T + 0.12, life: 2.4 }); joints(T, X + dir * 6, Y + 3, 44, 1.2); K.light(X + dir * 8, Y - 24, 74, T, 0.24, 0.36, warm); K.jolt('bj', T, 4.6, { dir, len: 0.2 }); });
    }
    if (id === 'gltBreath') {
      if (K.live(0)) K.once('bk', B[0].L - 0.42, T => { const H = B.map(b => { const v = K.tv(b); return v && { x: v.u.x, y: v.u.y, L: b.L }; }).filter(Boolean), Z = B[B.length - 1].L; if (H.length) Fx.kind('reGtBank', { x: u.x, y: u.y + 4, v: av, A: av.gltMouth || u, H, dir, t0: T, life: Z + 0.95 - T }); });
      B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? dir * 18 : 0), Y = v.u.y; Fx.kind('reGtOver', { x: X, y: Y + 2, dir, W: 44 + 5 * i, H: 62 + 6 * i, seed: 11 + i * 5, T: REGT.smoke, hot: 0.85, t0: T, life: 0.6, hitBehind: v.u }); K.light(X + dir * 6, Y - 22, 58, T, 0.18, 0.34, warm); K.jolt('hb' + i, T, 2.2, { dir, len: 0.14 }); }));
    }
    if (id === 'gltHeart') {
      K.once('fo', T0 + 1.56, T => { const M = av.gltMouth || { x: u.x, y: u.y - 130 }; Fx.kind('reGtFount', { x: M.x, y: M.y - 60, v: av, A: { x: M.x, y: M.y }, dir, H: 126, n: 6, hold: 0.42, t0: T, life: 0.8 }); K.light(M.x, M.y - 130, 210, T, 0.34, 0.7, [255, 150, 70]); joints(T, u.x, u.y + 4, 80, 1); K.dust('fo', T, u.x - dir * 20, u.y + 4, 30, { life: 0.7 }); K.jolt('fo', T, 6, { down: true, len: 0.4 }); });
      B.forEach((b0, i) => { const v = K.tv(b0); if (!v) return; const X = v.u.x, Y = v.u.y, at = [[X + dir * 9, Y + 1]].concat(i ? [[X + dir * 38, Y - 6]] : [], i > 1 ? [[X - dir * 24, Y - 10]] : []); if (K.live(i)) K.once('dr' + i, b0.L - 0.44, T => Fx.kind('reGtDrop', { x: X, y: Y - 90, L: at, fall: 0.44, t0: T, life: 0.44 }));
        K.hit(i, (b, x, y, out) => { const T = b.L; Fx.kind('reGtMelt', { x: X, y: Y, L: at.map(([mx, my], n) => [mx, my, n ? 0.8 : 1.15 + 0.12 * i]), dir, seed: 3 + i * 7, t0: T, life: 0.62, hitBehind: v.u }); Fx.kind('reJoints', { P: at.map(([mx, my]) => [T, mx, my + 2, 34]), cool: 1.4, t0: T, life: 2.2 }); K.light(X + dir * 8, Y - 14, 70 + 8 * i, T, 0.24, 0.34, warm); K.jolt('mj' + i, T, 4 + i, { down: true, len: 0.2 }); }); });
      K.once('dn', B[B.length - 1].L + 0.3, T => { K.dust('dn', T, u.x + dir * 40, u.y + 4, 26, { life: 0.7 }); K.jolt('dn', T, 3.4, { down: true, len: 0.16 }); ply('gltSlam', T, { k: 0.7 }); });
    }
  };
  A.cineDark = function (V, a, t) { if (a.id !== 'gltHeart') return 0; const s = t - a.t0; return 0.42 * smooth(clamp((s - 0.4) / 0.6, 0, 1)) * (1 - 0.75 * castBump(s, 1.54, 2.1, 0.06, 0.2)) * (1 - smooth(clamp((s - 3.5) / 0.4, 0, 1))); };
  // its tongue: as broad as a doormat, along the ground, the tip curling up at each of them
  const tip0 = A.drawOver; A.drawOver = function (q, v, t) {
    const C = gltTongue(v, t); v.gltTip = C ? C.T : null; if (!C || !(v.alpha > 0)) return; const T = REGT.tongue, P = C.P, n = P.length, a = View.actOf(v, t), dir = View.dirOf(v.u); let up = 0; for (const b of a.blows) up = Math.max(up, castBump(t, b.L - 0.09, b.L + 0.13, 0.08, 0.12));
    const S = P.map((p, i) => [p.x, p.y, lerp(5.5, 9, i / n)]); if (up > 0) { const e = S[n - 1]; for (let i = 1; i <= 7; i++) S.push([e[0] + dir * (8 * Math.sin(i / 7 * 2.3) + 5) * up, e[1] - 4.4 * i * up, 9 - 0.35 * i]); } const m = S.length, E = S[m - 1];
    // flat on the ground: a dark edge, the top of it lighter, a furrow down the middle. Where it curls up it's its underside you see
    const row = (lo, hi, c) => { q.fillStyle = c; for (let i = 1; i < m; i++) { const A1 = S[i - 1], B1 = S[i], L = Math.max(1, Math.ceil(Math.max(Math.abs(B1[0] - A1[0]), Math.abs(B1[1] - A1[1])))), vert = Math.abs(B1[1] - A1[1]) > Math.abs(B1[0] - A1[0]) * 1.2; for (let g = 0; g < L; g++) { const k = g / L, x = Math.round(lerp(A1[0], B1[0], k)), y = lerp(A1[1], B1[1], k), w = lerp(A1[2], B1[2], k); if (vert) q.fillRect(Math.round(x - dir * (dir > 0 ? hi : -lo) * w * 0.85), Math.round(y), Math.max(1, Math.round((hi - lo) * w * 0.85)), 1); else q.fillRect(x, Math.round(y + lo * w * 0.62), 1, Math.max(1, Math.round((hi - lo) * w * 0.62))); } } };
    const tip = (R, c) => { q.fillStyle = c; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R - j * j) * 1.05); q.fillRect(Math.round(E[0]) - w, Math.round(E[1] + j * 0.8), w * 2, 1); } };
    tip(Math.round(E[2] * 0.95), T[0]); row(-1.2, 1.2, T[0]); tip(Math.round(E[2] * 0.75), T[2]); row(-0.95, 0.95, T[1]); row(-0.95, 0.5, T[2]); row(-0.95, -0.42, T[3]); row(-0.16, 0.08, T[1]);
    for (let i = 2; i < m; i++) { const h = hash2(i, Math.floor(t * 9), 4); if (h < 0.45) continue; q.fillStyle = T[4]; q.fillRect(Math.round(S[i][0] + (h - 0.5) * 8), Math.round(S[i][1] - S[i][2] * 0.5), 2 + (i % 3), 1); }
  };
  A.hurt = (h, p) => ({ bx: p.bx - 3, na: p.na - 6 });
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reGt = { t, d: dir, k: 0.65 + 0.45 * clamp(k || 0, 0, 1) }; };
  const HK = ['bx', 'pit', 'sq', 'na', 'nl', 'hd', 'mn', 'f1x', 'f1y', 'f2x', 'fat'];
  A.state = function (v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, s = mine ? t - a.t0 : 0, h = v.reGt, q = h ? t - h.t : 9; let sx = 0, sy = 0;
    if (h && q >= 0 && q < 0.9 && !u.down && !mine) { const k = easeOut(clamp(q / 0.09, 0, 1)) * (1 - smooth(clamp((q - 0.22) / 0.5, 0, 1))) * h.k, D = GLT_POSES.reGtHurt; for (const n of HK) p[n] = lerp(p[n], D[n], Math.min(1, k)); sx -= 0.5 * h.k * Math.exp(-q * 4) * Math.cos(q * 15); p.fold = 6 * k; }
    p.gu = -1; p.reUp = null;
    if (mine) {
      if (a.id === 'gltSwallow' && a.emf && s > 0.98 && s < 1.78) p.gu = smooth((s - 0.98) / 0.8);
      if (a.id === 'gltHeart' && s > 1.02 && s < 2) { const L = []; for (let i = 0; i < 6; i++) { const k = (s - 1.04 - 0.085 * i) / 0.34; if (k > 0 && k < 1) L.push(k); } p.reUp = L; }
      if (a.id === 'gltBelch') { for (const z of [0.02, 0.52, 1.0]) { const k = (s - z) / 0.36; if (k > 0 && k < 1) p.reUp = [k * (z < 1 ? 0.75 : 1)]; } }
      if (a.id === 'gltSecond') { for (const z of [1.2, 1.4, 1.6]) { const k = (s - z) / 0.34; if (k > 0 && k < 1) p.reUp = (p.reUp || []).concat(1 - k); } const F = a.blows[0].L - a.t0 - 0.16, z = s - F; if (z > 0) sy -= 0.9 * Math.exp(-z * 5) * Math.cos(z * 17); }
      if (a.id === 'gltFlop') { const z = t - a.blows[0].L; if (z > 0) sy -= 1 * Math.exp(-z * 5) * Math.cos(z * 17); }
      if (a.id === 'gltRoll' && p.lay > 0.5) { const w = -p.ro * D2R + Math.PI / 2; sx = 0.5 * Math.cos(w); sy = 0.5 * Math.sin(w); }
    }
    p.slx = sx; p.sly = sy; st0.call(this, v, p, t, a);
  };
  // standing by is breathing: the belly goes up, and what's in it shifts; the head goes down after it, comes up, goes down
  A.idle = function (p, t, id, c) {
    const v = c && c.gltV, sees = v && v.gltSees, M = clbMind(v, t, c, sees), q = t + id * 2.1, br = Math.sin(q * 1.15), T = q % 12, still = (1 - M.aim) * (1 - M.dz) * (1 - M.want);
    p.fat += 0.3 + 0.34 * br; p.sq += 0.05 - 0.05 * br; p.na += 2.6 * Math.sin(q * 1.15 - 0.7); p.hd += 2 * Math.sin(q * 1.15 - 1.1); p.hot += 0.12 * br; p.pit += 0.7 * br;
    const nod = castBump(T, 3.6, 8.6, 2.2, 0.7) * still; if (nod > 0) { p.na += 25 * nod; p.hd += 6 * nod; p.pit += 3 * nod; if (nod > 0.5) p.sl = 1; }
    const lk = castBump(T, 9.4, 11, 0.5, 0.6) * still; if (lk > 0) { p.na -= 34 * lk; p.hd -= 12 * lk; p.pit -= 4 * lk; p.f1x += 5 * lk; }
    if (M.want > 0) { p.na = lerp(p.na, 22, M.want); p.hd = lerp(p.hd, 20 + 2 * Math.sin(t * 2.4), M.want); p.bx += 7 * M.want; p.pit += 5 * M.want; p.nl += 6 * M.want; p.f1x += 6 * M.want; }
    if (M.aim > 0) { p.mn = Math.max(p.mn, M.aim); p.na -= 12 * M.aim; p.bx -= 6 * M.aim; p.sq += 0.1 * M.aim; } if (M.dz > 0) { clbMixIn(p, GLT_POSES.daze, M.dz, ['bx', 'pit', 'sq', 'na', 'nl', 'hd', 'jaw', 'hot', 'f1x', 'f2x', 'mn', 'fat']); p.jaw = 0; p.hd += 5 * Math.sin(t * 1.6) * M.dz; p.na += 4 * Math.sin(t * 1.6 - 0.6) * M.dz; }
  };
  { const C = ARRIVE.glutton.cues; C[C.length - 1] = [2.2, () => Sfx.play('gltGroan', 0, { k: 0.8 })]; const i = C.length - 2; C[i] = [1.86, (V, v, t) => { Sfx.play('gltSlam', 0, { k: 0.8 }); Sfx.play('reGtTip', 0, 0.6); Fx.kind('reGtRow', { x: v.u.x, y: v.u.y + 2, W: 150, h: 6, t0: t, life: 0.7, floor: true }); Fx.kind('reJoints', { P: [[t, v.u.x, v.u.y + 4, 80]], cool: 1.4, t0: t, life: 2.2 }); V.shake = { t0: t, amp: 3.4, dir: 0, len: 0.22 }; }]; }
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a flagstone going down on one side and up on the other
  reGtTip(S, t, k = 1) { S.noise(t, 0.34, { filter: 'bandpass', f0: 420 * k, f1: 900 * k, q: 1.6, gain: 0.3, attack: 0.012 }); S.thump(t, { f0: 130 * k, f1: 40, dur: 0.26, gain: 0.46 }); S.burst(t + 0.09, { dur: 0.03, f: 760 * k, q: 1.6, gain: 0.26 }); S.burst(t + 0.17, { dur: 0.026, f: 540 * k, q: 1.8, gain: 0.18 }); },
});
