'use strict';
// AREAS 1 TO 3, AGAIN: the Glowmaw (docs/plan/90-areas-1-to-3-again.md). Loaded last. Rules: glowmaw-moves.js, body: glowmaw.js, sounds: glowmaw-fx.js.
//
// A starved dog that has found the only hot food in the world. High shoulders, low rump, its head carried under the line of its back. Its mouth stays shut
// until it needs it, and then there's nothing in it but light. What it hits with is hot spit: heavy orange strands that sag, tear and lie hissing on the flags.
// Rib Light prints its ribs on the air behind whoever it falls on. Flare: a rib goes out, and another, and the last; the light climbs its neck; and all of it
// comes low along the floor like surf, up the back of each of them.

for (const id of ['glwSnap', 'glwGulp', 'glwBarge', 'glwFlare']) FOE_SHAPES[id] = () => {};
const REGL = { sp: ['#3a0e06', '#8a2a0a', '#d65a12', '#ff9c30', '#ffd37a'], fire: ['#200606', '#5c1408', '#a8300a', '#e8660f', '#ffae3a', '#ffe090'], warm: ['#43180e', '#7c3214'].map(PK), sky: PK('#9486ae') };
['#070506', '#120d11', '#231b1e', '#3a2f30', '#594b4a', '#85767a'].forEach((h, i) => { GLW_T[i] = PK(h); if (i < 4) GLW_TF[i] = GLW_T[i]; });
Object.assign(GLWK.ramps, { hide: ['#0a0708', '#1a1315', '#352a2b', '#7a6b6c'], hideF: ['#060405', '#100b0d', '#1f1719', '#3e3334'], nose: ['#050406', '#121016', '#2c2832', '#8a8296'] }); delete GLWK.R;

// ================================================================ the body
{
  // its own light on the underside of it, the sky on top
  const fur = (p, T, dir, seed, len, wid, low) => { const f = clbFur(T, dir, seed, len, wid), w = clamp(p.hot * 0.34 + p.lit * 0.2, 0, 0.9) * (1 - clamp(p.sag, 0, 1)); return (x, y, l) => { if (low != null && l < 0.4 && y > low && hash2(x, y >> 1, 9) < w * clamp((y - low) / 6, 0, 1)) return REGL.warm[l < 0.2 ? 0 : 1]; if (l > 0.93 && hash2(x >> 1, y, 4) > 0.45) return REGL.sky; return f(x, y, l); }; };
  // the window in its side: three bent ribs, dark bone, or lit. What's between them is a hollow
  const ribs = (c, rx, ry, turn, lit, hot, t) => {
    prPart(); prNoRim(); const m = Math.max(rx, ry) + 1, [x0, y0, x1, y1] = prBox(c.x - m, c.y - m, c.x + m, c.y + m), C = Math.cos(turn * D2R), S = Math.sin(turn * D2R), T = GLW_T;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, dx = (X * C + Y * S) / rx, dy = (Y * C - X * S) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const o = y * PR.SW + x; let v;
      const k = (1 - (dx - 0.26 * dy * dy + 0.1) * 1.12) / 2 * 3, i = Math.floor(k), f = Math.abs(k - i - 0.5), on = i >= 0 && i < 3 ? clamp(lit - i, 0, 1) : 0, bar = i >= 0 && i < 3 && f < 0.21;
      if (r > 0.9) v = T[dy < 0 ? 0 : 1];
      else if (bar) v = on > 0.05 ? CLB_G[clamp(Math.round(1 + on * (f < 0.1 && r < 0.6 ? 3 : 2) - (r > 0.78 ? 1 : 0)), 0, 4)] : T[f < 0.08 && dy < 0.35 ? 5 : 4];
      else if (i >= 0 && i < 3 && f < 0.27) v = on > 0.5 ? CLB_G[1] : CLB_DARK;
      else { const near = clamp(lit - k + 0.6, 0, 1), q = hot * (1.2 - r) * 1.7 + near * (1 - r * 0.6) * 1.3 + (clbNz(dx * rx / 3 + 9, dy * ry / 3 + 9 + t * 1.6, 4) - 0.5) * 0.8; v = q < 0.5 ? CLB_DARK : CLB_G[clamp(Math.floor(q), 0, 2)]; }
      PR.col[o] = v; PR.id[o] = PR.cur;
    }
  };
  // a dog's head: a long closed muzzle, a dark lip, the eye far back under the brow. Open, a wedge of light, and what hangs in it
  const head = (G, p, R) => {
    const { M, hinge: h, up, lo } = G, U0 = castAt(h, up), D0 = castAt(h, lo), U = (k, s = 0) => M(U0(k, s)), D = (k, s = 0) => M(D0(k, s)), gap = lo - up > 17, thr = p.reThr || 0, fire = clamp(Math.max(0.5, p.hot * 0.7 + 0.15 * p.lit, thr * 1.25), 0, 1.25) * (1 - clamp(p.sag, 0, 1)), dk = p.sag > 0.8;
    const ear = (x, y, ramp, da) => { const u = castAt(U0(x, y), up - lerp(120, 166, clamp(p.mn, 0, 1)) + da), q = (a, b) => M(u(a, b)); prPart(); prPoly([q(-1, -2.4), q(5, -2.6), q(12, 0.4), q(5, 2.2), q(-1, 2.6)], ramp, 0.8); prLine(q(1, 0.4), q(8, 0.2), ramp.d); };
    ear(-1, -5.2, R.hideF, -14);
    if (gap) {
      prPart(); prNoRim(); prPoly([U(2, 2), U(12, 2.6), U(22.5, 2.4), D(20, -1.2), D(11, -1.8), D(1, -1)], R.gum, 0.5);
      for (let k = 1; k < 21; k++) for (let s = 0; s <= 1; s += 0.05) { const v = fire * (1.12 - k / 21) * 4.1 - Math.abs(s - 0.5) * 2.2; if (v > 0.5) prDot(clbMix(U(k, 2), D(k, -1), s), CLB_G[clamp(Math.floor(v), 0, 4)], true); }
      for (const [k, b] of [[12, 1.6], [18.5, -1]]) { const a = U(k, 2.4), z = D(k - 1.5, -1.4), m = clbMix(a, z, 0.55); m.x += b; prLine(a, m, CLB_G[2], true); prLine(m, z, CLB_G[2], true); prDot(m, CLB_G[3], true); prDot(clbOff(m, 0, 1), CLB_G[3], true); }
    }
    clbLimb([D(-1, 0.4), D(10, 0.4), D(19.5, 0)], [4.4, 3, 2], fur(p, GLW_T, 0, 8, 6, 1.4, 1));
    clbLimb([U(-2.5, -0.8), U(4, -2.4), U(9.5, -0.8), U(17, 0.3), U(22, 0.5)], [6.4, 6.7, 4.7, 3.6, 3], fur(p, GLW_T, 0, 6, 6, 1.4));
    prPart(); prCap(U(23, -1.3), U(24.6, -0.6), 2.1, 1.8, R.nose);
    if (!gap) { prLine(U(8, 3.8), U(22.5, 3.3), GLW_T[0]); prLine(U(4, 2), U(8, 3.8), GLW_T[0]); } else { prLine(U(8, 3.6), U(21, 2.9), CLB_G[1], true); prLine(D(4, -2.6), D(17, -1.8), CLB_G[1], true); }
    prPart(); prNoRim(); prLine(U(3.5, -5.2), U(11, -3.4), GLW_T[0]); prLine(U(4.6, -4.2), U(10.6, -2.6), GLW_T[5]); prLine(U(6, -2.8), U(10, -1.7), dk ? GLW_T[4] : CLB_G[3]); if (!dk) prDot(U(9, -2.1), CLB_G[4]);
    ear(0.5, -4.6, R.hide, 0);
  };
  ART.glowmaw.draw = function (p, st, o = {}) {
    castRamps(GLWK); const R = GLWK.R, G = glwRig(p), { F, M, cx } = G, t = st.t || 0, far = Math.abs(cx) < 0.62, sg = cx < 0 ? -1 : 1;
    prBegin(-104, -122 - p.air, 104, 14);
    const dirM = a => Math.atan2(Math.sin(a * D2R), Math.cos(a * D2R) * cx) / D2R, quill = (x, y, a, l, w) => { const q = M(F(x, y)); return [q.x, q.y, dirM(a + G.pit), l, w]; };
    { const b = F(-28, -1), P = clbCurve(b, p.tl + G.pit * 0.6, 12, 3.6, 0.42, 12, 0.4 + p.tl * 0.05).map(q => { const m = M(q); return { x: m.x, y: Math.min(m.y, -1) }; }); clbLimb(P, P.map((_, i) => 2.3 - i * 0.12), fur(p, GLW_T, 0, 2, 6, 1.2)); const e = P[11], a = Math.atan2(e.y - P[9].y, e.x - P[9].x) / D2R; clbQuills([[e.x, e.y, a, 9, 1.6], [e.x, e.y, a - 24, 9, 1.4], [e.x, e.y, a + 22, 7, 1.3]], R.hide); }
    glwLeg(G.h2, [5, 3, 1.9, 1.7], true, R, M, true); glwLeg(G.f2, [4.2, 2.5, 1.8, 1.7], true, R, M, false);
    // the mane: long hair that lies along its back, and gets up from the shoulders on
    clbQuills(Array.from({ length: 13 }, (_, i) => { const k = i / 12, up = p.mn * (0.3 + 0.7 * k); return quill(lerp(-24, 21, k), lerp(-6, -13.5, k) + Math.sin(k * 3.1) * -2, 196 - k * 12 + (i % 3) * 5 + 44 * up, 7 + 5 * k + (i % 2) * 2.5 + 5 * up, 1.7); }), R.hide);
    const f2 = clbFrame(M(F.o), G.pit * sg), lump = (x, y, rx, ry, z, tn = 0) => [x * Math.abs(cx) * sg, y, lerp(Math.min(rx, 12), rx, Math.abs(cx)), ry, z, cx < 0 ? -tn : tn];
    // high at the shoulder, deep in the chest, drawn up to nothing at the waist
    clbMass(f2, [lump(5, 1, 18, 13.8, 11, 7), lump(-12, -3, 13, 6.4, 7, -6), lump(-23, -0.5, 9.6, 9, 9), lump(16, -5.5, 9.5, 10.5, 10)], fur(p, GLW_T, (x, v) => Math.PI - 0.25 + v * 0.03, 4, 8, 1.6, 4));
    if (!far) ribs(M(G.win), 16.5 * Math.abs(cx), 10.4, (G.pit + 5) * sg, p.lit, p.hot * (1 - p.sag), t);
    clbLimb([G.nb, G.nm, G.ne].map(M), [8, 5.8, 5.2], fur(p, GLW_T, 0, 9, 7, 1.5));
    { const na = Math.atan2(G.ne.y - G.nb.y, G.ne.x - G.nb.x) / D2R, N = [[G.nb, 224], [clbMix(G.nb, G.nm, 0.55), 229], [G.nm, 234], [clbMix(G.nm, G.ne, 0.55), 240], [G.ne, 246]]; clbQuills(N.map(([q, d], i) => { const m = M(clbOff(q, Math.sin(na * D2R) * 6.4, -Math.cos(na * D2R) * 6.4)); return [m.x, m.y, dirM(d + na * 0.4 - 26 + 26 * p.mn), 8 + i * 0.7 + 5 * p.mn, 1.8]; }), R.hide); }
    // light on its way through the neck: down when it swallows, up when it's all to come out
    const neck = (k, r) => { const q = k < 0.45 ? clbMix(G.hinge, G.nb, k / 0.45) : clbMix(G.nb, G.win, (k - 0.45) / 0.55), m = M(clbOff(q, 0, 1)); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y * 1.15), i = (Math.floor(m.y - PR.oy) + y) * PR.SW + Math.floor(m.x - PR.ox) + x; if (d > 7 || d < r || !PR.col[i] || hash2(x + 9, y + 9, 3) < (d - 2) / 6) continue; PR.col[i] = CLB_G[d < 4.6 ? 1 : 0]; } prPart(); prNoRim(); clbEmber(m, r); };
    if (p.gu >= 0) neck(smooth(p.gu), 3.4); for (const k of p.reUp || []) neck(1 - k, 3.4);
    head(G, p, R);
    if (p.reThr > 0.05 && p.jaw < 0.6) neck(0.05, 1.4 + 2.6 * p.reThr);
    glwLeg(G.h1, [6.8, 3.6, 2.1, 1.8], false, R, M, true); glwLeg(G.f1, [5.4, 2.9, 2, 1.8], false, R, M, false);
    sprKeep(st, true, o.tint, '#b8a0c0');
  };
}

// ================================================================ how it stands and goes
{
  const P = GLW_POSES, B = Object.assign({}, GLW_BASE, { cr: 1.5, pit: -2, na: 0, nl: 17, hd: 24, tl: 146, bx: 1, h1x: -3, h2x: 1, f1x: 2, f2x: -3, jaw: 0 });
  for (const k of ['idle', 'home']) Object.assign(P[k], B);
  const set = (n, o) => { for (const k in P) if (k === n || (k.startsWith(n) && /^(F|Sag|In)?(6[23]b?|_)/.test(k.slice(n.length)))) Object.assign(P[k], o); };
  set('glwSet', { cr: 7, bx: -7, pit: 5, na: 6, hd: 12, jaw: 0, tl: 172 }); set('glwRun', { na: -4, hd: 8, jaw: 0, nl: 19, cr: 3 }); set('glwTurn', { jaw: 0, na: -14, hd: 30 }); set('glwHome', { jaw: 0, na: -6, hd: 24 }); set('snLet', { jaw: 0, na: -14, hd: 26, cr: 4 });
  const run = Object.assign({}, P.glwRun), L = {
    // Snap: chin on the floor, rump in the air; the neck goes out flat; it keeps hold and throws its whole head; it comes up over them and takes them higher
    reGlCreep: { adv: 1, bx: -13, cr: 13, pit: 9, na: 12, nl: 16, hd: 6, tl: 176, mn: 0.5, f1x: 9, f2x: 3, h1x: -5, h2x: 2 },
    reGlCreepB: { adv: 1, bx: -19, cr: 15, pit: 13, na: 6, nl: 14, hd: -2, tl: 204, mn: 1, f1x: 4, f2x: 9, h1x: -6, h2x: -1 },
    reGlShoot: { adv: 1, bx: 13, cr: 10, pit: 4, na: -4, nl: 24, hd: -4, jaw: 1.15, tl: 182, mn: 0.8, f1x: 17, f2x: 10, h1x: -10, h2x: -7, ht: 0.3, hot: 0.6 },
    reGlClamp: { adv: 1, bx: 17, cr: 10, pit: 5, na: 3, nl: 23, hd: 10, jaw: 0.22, tl: 176, mn: 0.8, f1x: 18, f2x: 11, h1x: -9, h2x: -7, ht: 0.3 },
    reGlTugA: { adv: 1, bx: 3, cr: 11, pit: -7, na: -30, nl: 20, hd: -26, jaw: 0.2, tl: 212, mn: 0.9, tw: 1, f1x: 13, f2x: 7, h1x: 3, h2x: 5 },
    reGlTugB: { adv: 1, bx: 9, cr: 7, pit: 10, na: 28, nl: 19, hd: 50, jaw: 0.2, tl: 142, mn: 0.9, tw: -1, f1x: 16, f2x: 9, h1x: -4, h2x: -2 },
    reGlRise: { adv: 1, bx: -4, cr: 1, pit: -24, na: -58, nl: 16, hd: 2, jaw: 0.5, tl: 206, mn: 1, f1x: 4, f1y: 15, f2x: 2, f2y: 19, ft: 0.6, h1x: 2, h2x: 3, hot: 0.6 },
    reGlOver: { adv: 1, bx: 14, cr: 2, pit: -8, na: -20, nl: 23, hd: 22, jaw: 1.2, tl: 188, mn: 1, f1x: 19, f1y: 5, f2x: 14, f2y: 7, h1x: -7, h2x: -5, ht: 0.3, hot: 0.6 },
    reGlClampB: { adv: 1, bx: 19, cr: 8, pit: 7, na: -2, nl: 21, hd: 36, jaw: 0.2, tl: 172, mn: 1, f1x: 22, f2x: 16, h1x: -9, h2x: -7, ht: 0.35 },
    reGlRip: { adv: 1, bx: 9, cr: 12, pit: 3, na: 20, nl: 19, hd: -22, jaw: 0.2, tl: 214, mn: 1, tw: 1, f1x: 17, f2x: 12, h1x: 2, h2x: 4 },
    // Gulp: its nose on the stones; the throat straight up, like a dog howling; and out of that it falls on them
    reGlEat: { adv: 1, bx: 6, cr: 11, pit: 13, na: 46, nl: 20, hd: 40, jaw: 0.6, tl: 204, f1x: 10, f2x: 13, h1x: -4, h2x: -2 },
    reGlHowl: { adv: 1, go: 0.85, bx: -5, cr: 2, pit: -13, na: -84, nl: 21, hd: -76, jaw: 0, tl: 158, mn: 0.6, f1x: 3 },
    reGlHowlB: { adv: 1, bx: -10, cr: 7, pit: -17, na: -94, nl: 20, hd: -70, jaw: 0, tl: 182, mn: 1, f1x: 4, f1y: 3, f2x: 1, h1x: 3, h2x: 5, hot: 0.7 },
    // Rib Light: tall on stiff legs, chin in, tail up; bent away from them, ribs out; the lot
    reGlStiffA: { adv: 1, bx: -3, cr: -3, pit: -5, na: -52, nl: 16, hd: 46, tl: 214, mn: 1, hot: 0.6, f1x: 7, f1y: 6, f2x: -5, h1x: -2, h2x: 3 },
    reGlStiffB: { adv: 1, bx: 1, cr: -3, pit: -4, na: -50, nl: 16, hd: 48, tl: 218, mn: 1, hot: 0.75, f1x: -3, f2x: 6, f2y: 6, h1x: 3, h2x: -2 },
    reGlBow: { adv: 1, bx: -16, cr: -1, pit: -40, na: -96, nl: 16, hd: 44, tl: 226, mn: 1, hot: 1, f1x: -3, f1y: 27, f2x: -4, f2y: 32, ft: 0.9, h1x: -1, h2x: 1 },
    reGlFall: { adv: 1, bx: 18, cr: 6, pit: 10, na: -50, nl: 15, hd: 52, tl: 188, mn: 0.6, hot: 1.1, f1x: 24, f2x: 18, h1x: 2, h2x: 3, ht: 0.35 },
    reGlFallB: { adv: 1, bx: 14, cr: 12, pit: 8, na: -26, nl: 16, hd: 44, tl: 168, mn: 0.4, hot: 0.7, f1x: 21, f2x: 14, h1x: 1, h2x: 3 },
    // Flare: lower with each rib, the neck higher with each; and then all the way down, driven back by it
    reGlBrace: { cr: 7, bx: -2, pit: 1, na: -34, nl: 17, hd: 10, tl: 172, mn: 0.3, f1x: 13, f2x: 4, h1x: -9, h2x: -4, hot: 0.4 },
    reGlOne: { cr: 10, bx: -4, pit: 1, na: -54, nl: 18, hd: -20, tl: 182, mn: 0.5, f1x: 14, f2x: 5, h1x: -10, h2x: -5, hot: 0.4 },
    reGlTwo: { cr: 13, bx: -6, pit: 0, na: -72, nl: 19, hd: -48, tl: 192, mn: 0.75, f1x: 16, f2x: 7, h1x: -11, h2x: -6, hot: 0.25 },
    reGlThree: { cr: 16, bx: -8, pit: -1, na: -88, nl: 21, hd: -72, tl: 202, mn: 1, f1x: 18, f2x: 9, h1x: -12, h2x: -7, hot: 0.1 },
    reGlHold: { cr: 17, bx: -11, pit: -3, na: -97, nl: 22, hd: -86, jaw: 0.3, tl: 208, mn: 1, f1x: 18, f2x: 9, h1x: -12, h2x: -7, hot: 0.02 },
    reGlPour: { cr: 14, bx: 9, pit: 9, na: 18, nl: 22, hd: 14, jaw: 1.35, tl: 190, mn: 1, f1x: 19, f2x: 12, h1x: -13, h2x: -9, hot: 0.02, ai: 0.8 },
    reGlPourA: { cr: 13, bx: 3, pit: 7, na: 12, nl: 21, hd: 12, jaw: 1.3, tl: 198, mn: 1, f1x: 15, f2x: 9, h1x: -14, h2x: -10, hot: 0.02, ai: 0.8 },
    reGlPourB: { cr: 15, bx: 0, pit: 9, na: 18, nl: 22, hd: 14, jaw: 1.4, tl: 186, mn: 1, f1x: 14, f2x: 6, h1x: -13, h2x: -11, hot: 0.02, ai: 0.8 },
    reGlPourC: { cr: 13, bx: -7, pit: 5, na: 8, nl: 21, hd: 8, jaw: 1.45, tl: 206, mn: 1, f1x: 7, f2x: 0, h1x: -12, h2x: -14, hot: 0.02, ai: 0.8 },
    reGlDone: { cr: 14, bx: -8, pit: 7, na: 26, nl: 18, hd: 42, jaw: 0.4, tl: 132, mn: 0.1, f1x: 8, f2x: 1, h1x: -10, h2x: -10, hot: 0 },
    reGlDoneB: { cr: 17, bx: -8, pit: 9, na: 34, nl: 18, hd: 48, jaw: 0, tl: 118, mn: 0, f1x: 8, f2x: 1, h1x: -9, h2x: -9, hot: 0 },
  };
  rePoses(['glowmaw'], Object.assign({}, GLW_BASE, { jaw: 0 }), L); const glow = 0.34; for (const k in L) if (L[k].hot == null) P[k].hot = glow;
  P.reGlBound = Object.assign({}, run, { na: -2, hd: 14, nl: 20, cr: 5 });
  const go = [[0.42, 'snLet', 0.26], [0.68, 'glwTurn', 0.24], [1.2, 'glwHome', 0.52, 'lin'], [1.5, 'idle', 0.3]], last = [[-0.05, 'reGlOver', 0.11, 'in'], [0, 'reGlClampB', 0.05, 'out'], [0.16, 'reGlRip', 0.13, 'out'], [0.26, 'reGlRip', 0.1]];
  reKeys('glwSnap', { lead: [[0.14, 'glwSet', 0.14], [0.52, 'glwRun', 0.38, 'lin'], [0.74, 'reGlCreep', 0.2, 'out'], [1.0, 'reGlCreepB', 0.24]], blows: [[[-0.05, 'reGlShoot', 0.1, 'in'], [0, 'reGlClamp', 0.05, 'out'], [0.15, 'reGlTugA', 0.12, 'out'], [0.31, 'reGlTugB', 0.13]], [[-0.17, 'reGlRise', 0.15, 'out'], ...last]], tail: go });
  reKeys('glwGulp', { lead: [[0.12, 'glwSet', 0.12], [0.56, 'reGlBound', 0.44, 'lin'], [0.7, 'guOver', 0.14], [0.8, 'reGlEat', 0.1, 'in'], [1.06, 'reGlHowl', 0.24, 'out'], [1.5, 'reGlHowlB', 0.4]], blows: [[[-0.16, 'reGlRise', 0.12], ...last]], tail: go });
  reKeys('glwBarge', { lead: [[0.14, 'glwSet', 0.14], [0.54, 'glwRun', 0.4, 'lin'], [0.76, 'reGlStiffA', 0.2, 'out'], [0.96, 'reGlStiffB', 0.18], [1.32, 'reGlBow', 0.34, 'out']], blows: [[[0, 'reGlFall', 0.17, 'in'], [0.2, 'reGlFallB', 0.18, 'out']]], tail: [[0.52, 'baOff', 0.3], [0.78, 'glwTurn', 0.24], [1.3, 'glwHome', 0.52, 'lin'], [1.6, 'idle', 0.3]] });
  reKeys('glwFlare', { lead: [[0.32, 'reGlBrace', 0.3, 'out'], [0.66, 'reGlOne', 0.18, 'out'], [1.06, 'reGlTwo', 0.18, 'out'], [1.46, 'reGlThree', 0.18, 'out'], [2.04, 'reGlHold', 0.5]], blows: [[[-0.1, 'reGlPour', 0.16, 'in'], [0.14, 'reGlPourA', 0.2, 'out']], [[0, 'reGlPourB', 0.2], [0.16, 'reGlPourA', 0.14]], [[0, 'reGlPourC', 0.24]]], tail: [[0.36, 'reGlDone', 0.3], [0.7, 'reGlDoneB', 0.3], [1.25, 'reGlDoneB', 0], [1.65, 'idle', 0.4]] });
  set('baOff', { jaw: 0 }); set('arUp', { jaw: 0 }); set('arGrowl', { jaw: 0, hd: 12, cr: 9, pit: 6 }); set('flHit', { jaw: 0.5 }); set('flHind', { jaw: 0 }); set('flTry', { jaw: 0 }); set('flDown', { jaw: 0 }); set('flStill', { jaw: 0 }); set('glwDaze', { jaw: 0 });
}

// ================================================================ what it hits with
for (const k of ['reGlPud', 'reGlBarsOn', 'reGlScrape', 'reJoints']) FX_FLOOR.add(k);
// hot spit where it has come down: a bright spot that skins over, and what goes up from it      { P: [[time, x, y, r]...], life }
FX_KINDS.reGlPud = (q, e, u, dt, t) => { const S = REGL.sp; for (const [t0, x, y, r] of e.P) { const s = t - t0; if (s < 0) continue; const c = s / 1.5, X = Math.round(x), Y = Math.round(y), w = Math.max(1, Math.round(r * easeOut(clamp(s / 0.07, 0, 1)) * (1 - 0.35 * clamp(c - 0.4, 0, 1)))), h = r > 3 ? 2 : 1; if (c > 1.5) continue; const hot = c < 0.2 ? 4 : c < 0.5 ? 3 : c < 0.85 ? 2 : 1; const jl = Math.round(hash2(X, 1, 3) * w * 0.5), jr = Math.round(hash2(X, 2, 3) * w * 0.5); q.fillStyle = S[0]; q.fillRect(X - w - 1, Y, w * 2 + 2, 1); q.fillRect(X - w + jl, Y + 1, w * 2 - jl - jr, 1); q.fillRect(X - w + jr, Y - h, w * 2 - jl - jr, 1); q.fillStyle = S[Math.max(1, hot - 1)]; q.fillRect(X - w, Y, w * 2 - 1, 1); q.fillRect(X - w + jr + 1, Y - 1, w * 2 - jl - jr - 1, 1); if (w > 3) { q.fillRect(X + w + 1 + jl, Y, 2, 1); q.fillRect(X - w - 3 - jr, Y - 1, 2, 1); } q.fillStyle = S[hot]; q.fillRect(X - Math.round(w * 0.5), Y - 1, Math.max(1, w - jr), 1); if (s > 0.12 && c < 1) for (let i = 0; i < 3; i++) { const z = (s * 1.7 + i / 3 + x * 0.13) % 1; if (hash2(i, X, 3) < z * 0.7) continue; q.fillStyle = z < 0.4 ? '#8a7a86' : '#5c5068'; q.fillRect(X + Math.round(Math.sin(z * 7 + i) * 2 + i - 1), Y - 2 - Math.round(z * 13), z < 0.5 ? 2 : 1, 2); } } };
// one heavy strand of it, or three with a skin between them: they stretch, sag, thin between the lumps, tear, and the lumps come down      { x, y, fy, dir, L: [[length, up, half width, sag]...], seed, life }
FX_KINDS.reGlSpit = EnPaint.wrap((q, e, u, dt) => {
  const S = REGL.sp, k = easeOut(clamp((dt + 0.03) / 0.12, 0, 1)), tear = clamp((dt - 0.17) / 0.2, 0, 1), n = e.L.length, at = (l, s, i) => [e.x + e.dir * l[0] * s * k, e.y - l[1] * Math.sin(Math.min(1.9, s * 1.75)) * k + (l[3] || 60) * dt * dt * (0.5 + 2.6 * s) + 5 * Math.sin(s * Math.PI) * (1 - k * 0.4)], sd = e.seed || 1;
  if (n > 1 && tear < 1) for (let i = 1; i < n; i++) for (let s = 0; s < 0.66; s += 0.02) { const [xa, ya] = at(e.L[i - 1], s, i - 1), [xb, yb] = at(e.L[i], s, i), m = Math.ceil(Math.hypot(xb - xa, yb - ya)); for (let g = 0; g <= m; g++) { const z = m ? g / m : 0, h = A2FX.vn(s * 9, i * 3 + z * 3, sd); if (h < Math.max(0, s - 0.3) * 1.5 * Math.sin(z * Math.PI) + tear) continue; const x = Math.round(lerp(xa, xb, z)), y = Math.round(lerp(ya, yb, z)); fxPx(q, x, y, S[h > 0.62 ? 2 : 1]); fxPx(q, x + 1, y, S[h > 0.62 ? 2 : 1]); } }
  e.L.forEach((l, i) => { const N = Math.ceil(l[0] * 1.6), B = [[0.3 + 0.06 * hash2(i, 1, sd), 0.72], [0.6 + 0.05 * hash2(i, 2, sd), 0.86], [0.9, 1.12]]; for (let j = 0; j <= N * 1.4; j++) { const s = j / N, [x, y] = at(l, s, i); let b = 0; for (const [c, r] of B) { const z = (s - c) * l[0] / (l[2] * r * 1.45); if (Math.abs(z) < 1) b = Math.max(b, r * Math.sqrt(1 - z * z)); } const w = l[2] * Math.max(s > 0.9 ? 0 : (0.4 - 0.12 * s) * (1 - tear * 1.7) * (1 - 0.25 * k), b * (1 - 0.3 * tear)); if (w < 0.5 || y > e.fy + 2) continue; const W = Math.ceil(w); for (let g = -W; g <= W; g++) { const z = g / (w + 0.3); if (Math.abs(z) > 1) continue; const n = A2FX.vn(j * 0.16 - dt * 9, g * 0.3, sd + i); fxPx(q, Math.round(x), Math.round(y + g), S[w - Math.abs(g) < 0.9 ? (z > 0 ? 3 : 0) : z < -0.34 ? 1 : z > 0.5 ? (n > 0.5 ? 4 : 3) : n > 0.66 ? 3 : n < 0.3 ? 1 : 2]); } } });
});
// where a strand's lumps come down
const reGlLand = (X, Y, dir, L, T, sd) => Fx.kind('reGlPud', { P: L.flatMap(([len, up, w, sag = 60], i) => [0.3, 0.6, 0.93].map((s, j) => [T + 0.2 + 0.05 * j + 0.03 * i, X + dir * len * s, Y + (hash2(i, j, sd) - 0.5) * 9 + i * 2, w * (0.6 + 0.16 * j)])), t0: T, life: 2.8, floor: true });
// its ribs, printed on the air behind them: four thick bent bars, white-gold at the foot, burning away from the top      { x, y: the floor, dir, H, life }
FX_KINDS.reGlBars = EnPaint.wrap((q, e, u, dt) => { const C = REGL.fire, up = easeOut(clamp((dt + 0.02) / 0.07, 0, 1)), sd = e.seed || 1; for (let i = 0; i < 4; i++) { const H = e.H * [0.78, 1, 0.94, 0.7][i], x0 = e.x + e.dir * (2 + i * 13), n = Math.ceil(H * up); for (let j = 0; j < n; j++) { const s = j / H, burn = (u * 1.7 - 0.35) - (1 - s) * 0.75; if (hash2(j >> 1, i, sd) < burn * 1.6) continue; const x = x0 + e.dir * (13 * Math.sin(s * Math.PI * 0.86) + 6 * s), w = 4.3 * (1 - 0.55 * s) * (1 - 0.3 * clamp(u * 2 - 0.6, 0, 1)), W = Math.ceil(w); for (let g = -W; g <= W; g++) { if (Math.abs(g) > w) continue; const z = g * e.dir / w, hot = 1.02 - s * 0.62 - u * 0.75 - (z > 0.2 ? 0.3 : 0) - Math.abs(z) * 0.14; fxPx(q, Math.round(x + g), Math.round(e.y - j), C[Math.abs(z) > 0.72 ? (z > 0 ? 0 : 1) : clamp(Math.round(hot * 5), 1, 5)]); } } } });
// and on the ground, as light: they go last
FX_KINDS.reGlBarsOn = (q, e, u, dt) => { const k = easeOut(clamp(dt / 0.1, 0, 1)), a0 = q.globalAlpha; for (let i = 0; i < 4; i++) for (let j = 0; j < 26 * k; j++) { const s = j / 26, x = e.x + e.dir * (6 + i * 15 + s * 26 + 4 * Math.sin(s * 3)), y = e.y + 2 + j * 0.62 - i * 0.6, h = 1.05 - s * 0.7 - u * 1.05 + (hash2(j, i, 5) - 0.5) * 0.2; if (h <= 0 || (j & 1 && s > 0.5)) continue; q.fillStyle = REGL.fire[h > 0.75 ? 4 : h > 0.45 ? 3 : h > 0.2 ? 2 : 1]; q.fillRect(Math.round(x), Math.round(y), Math.max(2, Math.round(6 * (1 - s * 0.5))), 1); } q.globalAlpha = a0; };
// claws pushed back over stone
FX_KINDS.reGlScrape = (q, e, u, dt) => { const n = Math.ceil(e.L * clamp(dt / e.dur, 0, 1)); for (const [ox, oy] of [[0, 0], [2, 3], [-4, -4], [-2, -1]]) for (let i = 0; i < n; i++) { if (hash2(i >> 1, oy + 9, 3) < 0.24 + bxFade(u, 0.6)) continue; const x = Math.round(e.x + ox - e.dir * i), y = Math.round(e.y + oy + i * 0.05); q.fillStyle = '#1a1230'; q.fillRect(x, y, 1, 1); q.fillStyle = '#a79ac8'; q.fillRect(x, y + 1, 1, 1); } };
// FLARE. One swell of it: out of the mouth, down onto the flags, along them low and heavy, and up behind the one it's for like surf against a wall
// { v: whose, tgt: the one, L: when it lands, dir, W, H: the wave, fl: the floor under the mouth }
FX_KINDS.reGlSurf = EnPaint.wrap((q, e, u, dt, t) => {
  const C = REGL.fire, m = glwMouthOf(e.v), d = e.dir, A = e.A || (e.A = [m.x, m.y]); if (t < e.L + 0.02) { A[0] = m.x; A[1] = m.y; } const gx = A[0] + d * 20, x1 = e.tx - d * 4, len = Math.max(20, Math.abs(x1 - gx)), sd = e.seed || 1, s = t - (e.L - 0.24), front = clamp(s / 0.24, 0, 1), back = clamp((t - e.L - 0.03) / 0.26, 0, 1), tone = (z, h, n) => h - z * h < 1.6 ? C[n > 0.45 ? 4 : 3] : z > 0.62 ? C[n > 0.56 ? 3 : 2] : z > 0.3 ? C[n > 0.62 ? 3 : n > 0.36 ? 2 : 1] : z > 0.1 ? C[n > 0.6 ? 2 : 1] : C[0];
  // from the mouth down to the floor
  if (back < 0.25 && s > -0.04) for (let i = 0; i <= 22; i++) { const k = i / 22; if (k > (s + 0.04) / 0.06) break; const x = lerp(A[0], gx, k), y = lerp(A[1], e.fl - 5, k * k), w = lerp(3.4, 8, k) * (0.85 + 0.3 * A2FX.vn(i * 0.5 - t * 20, 2, sd)); for (let g = -Math.ceil(w); g <= w; g++) { const z = Math.abs(g) / w; fxPx(q, Math.round(x), Math.round(y + g), C[z > 0.8 ? 1 : z > 0.45 ? 2 : 3]); } }
  // along the flags
  const n0 = Math.floor(len * Math.pow(back, 1.3)), n1 = Math.ceil(len * Math.pow(front, 0.9)); for (let i = n0; i < n1; i++) { const k = i / len, x = Math.round(gx + d * i), y0 = lerp(e.fl, e.ty, k) + 3, head = clamp(1 - (n1 - i) / 34, 0, 1), tail = clamp((i - n0) / 26, 0, 1), h = (7 + 6 * k + 12 * head * head) * (0.55 + 0.75 * A2FX.vn(i * 0.12 - t * 9, 5, sd)) * (0.35 + 0.65 * tail) * (i > n1 - 6 ? Math.sqrt((n1 - i) / 6) : 1); for (let j = 0; j < h; j++) { const z = j / h, X = x - d * Math.round(z * z * 5 * (1 - head)), n = A2FX.vn(i * 0.1 - t * 7, j * 0.22, sd + 3); fxPx(q, X, Math.round(y0 - j), tone(z, h, n)); } }
  // and up behind them
  const a = t - e.L + 0.03; if (a <= 0) return; const up = easeOut(clamp(a / 0.13, 0, 1)), die = clamp((a - 0.2) / 0.3, 0, 1), W = e.W; for (let i = 0; i < W; i++) { const f = i / W, crest = 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * clamp(f * 0.86 + 0.1, 0, 1)), 0.9), H = e.H * up * crest * (0.62 + 0.62 * A2FX.vn(i * 0.16 + 3, a * 4, sd + 7)) * (f > 0.8 ? Math.sqrt((1 - f) / 0.2) : f < 0.12 ? Math.sqrt(f / 0.12) : 1) * (1 - 0.25 * die); for (let j = 0; j < H; j++) { const z = j / H, lean = 20 * Math.pow(j / e.H, 1.7) + 12 * die * z + 3 * Math.sin(j * 0.16 - a * 12 + f * 3) * z, n = A2FX.vn(i * 0.17 + z * 0.9, j * 0.08 - a * 8, sd + 11); if (n < die * 1.2 - (1 - z) * 0.28) continue; const x = Math.round(e.tx + d * (i - 7 + lean)); fxPx(q, x, Math.round(e.ty + 4 - j), i < 1.5 ? C[1] : tone(z, H, n - 0.2 * die)); } }
});
const reGlDrop = (X, Y, T, n, dir, sd) => Fx.kind('glwDrops', { x: X, y: Y, fy: Y + 26, n, dir, t0: T, life: 0.6, seed: sd });

{
  const A = ART.glowmaw, act0 = A.actFx, st0 = A.state, id0 = A.idle, hf0 = A.hitFx, hot = [255, 150, 60];
  A.camTall = 96; MOVES.glwFlare.camTall = 120; MOVES.glwBarge.camTall = 118;
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av || !MOVES[id] || !id.startsWith('glw')) return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, k => ['glwBite', 'glwBars', 'glwGust', 'glwRope', 'glwHorns', 'glwPing', 'krFloorRing', 'krSmoke'].includes(k) ? null : undefined, { lamp: 0.16, sparks: true });
    const K = reDo(V, a, t, due, dir), u = a.actor, T0 = a.t0, ply = (n, T, o) => { try { Sfx.play(n, Math.max(0, T - t), o); } catch (e) { /* no sound */ } };
    const one = (i, big) => K.hit(i, (b, x, y, out, v) => { const T = b.L, X = v.u.x, Y = v.u.y, lit = a.glwLit || 0; if (out) { reGlDrop(X - dir * 26, Y - 24, T, 8, dir, 3); return; } const L = big ? [[50, 40, 5.4, 150], [60, 17, 6.6, 120], [46, -4, 5, 70]] : [[48, 20, 6.6, 130]];
      Fx.kind('reGlSpit', { x: X + dir * 3, y: Y - (big ? 32 : 22), fy: Y + 5, dir, L, seed: 5 + i * 4, t0: T, life: 0.46, hitBehind: v.u }); reGlLand(X + dir * 3, Y + 3, dir, L, T, 3 + i); ply('reGlHiss', T + 0.24, big ? 1.2 : 0.8); K.light(X, Y - 24, 54, T, 0.2, 0.25, hot); K.jolt('sj' + i, T, big ? 3.6 : 2.2, { dir, len: 0.16 }); if (big) K.spray('sp', T + 0.02, X - dir * 6, Y + 3, { w: 10, h: 18, lean: -14, n: 12 });
      if (id === 'glwGulp') { Fx.kind('reGlBarsOn', { x: X, y: Y, dir, t0: T, life: 1.1, floor: true }); } });
    if (id === 'glwSnap') {
      one(0, false); one(1, true); const b = B[0]; if (b && b.grade && !K.out(b) && K.live(1)) for (const [s, d2] of [[0.15, -1], [0.31, 1]]) K.once('tug' + s, b.L + s, T => { const p = glwMouthOf(av); reGlDrop(p.x, p.y + 4, T, 6, dir * d2, 5); });
      K.dust('cr', T0 + 0.98, u.x + (av.x - u.x), u.y + 2, 20, { life: 0.5 });
    }
    if (id === 'glwGulp') { K.once('gj', T0 + 0.8, T => { if (!a.emf) return; Fx.kind('reJoints', { P: [[T, a.emf.x, a.emf.y + 1, 40]], cool: 1.5, t0: T, life: 1.8 }); K.light(a.emf.x, a.emf.y - 6, 46, T, 0.24, 0.3, hot); }); one(0, true); }
    if (id === 'glwBarge') K.hit(0, (b, x, y, out, v) => { const T = b.L, X = v.u.x + (out ? -dir * 22 : 0), Y = v.u.y; Fx.kind('reGlBars', { x: X + dir * 7, y: Y + 4, dir, H: 66, t0: T, life: 0.62, seed: 3, hitBehind: v.u }); Fx.kind('reGlBarsOn', { x: X, y: Y, dir, t0: T + 0.03, life: 1.9, floor: true }); Fx.kind('reJoints', { P: [[T + 0.02, X, Y + 3, 52]], cool: 0.8, t0: T, life: 1.1 }); K.brk('bk', T, X - dir * 10, Y + 3, 26, { life: 3 }); K.spray('bs', T, X - dir * 12, Y + 3, { w: 15, h: 20, lean: 12, n: 16 }); K.light(X, Y - 26, 76, T, 0.26, 0.4, hot); K.jolt('bj', T, 5, { down: true, len: 0.24 }); });
    if (id === 'glwFlare' && B.length) {
      [0.5, 0.9, 1.3].forEach((s, i) => K.once('rib' + i, T0 + s, T => { K.jolt('rb' + i, T, 1 + 0.5 * i, { down: true, len: 0.1 }); Fx.kind('reJoints', { P: [[T, u.x + dir * 4, u.y + 3, 34 + 9 * i]], cool: 0.7, k: 0.8, t0: T, life: 0.9 }); ply('reGlKnock', T, i); }));
      B.forEach((b, i) => { const v = K.tv(b); if (!v || !K.live(i)) return; const big = i === B.length - 1; K.once('sf' + i, b.L - 0.26, T => { const mid = (glwMouthOf(av).x + v.u.x) / 2; Fx.kind('reGlSurf', { x: mid, y: v.u.y - 40, v: av, tx: v.u.x + (K.out(b) ? dir * 10 : 0), ty: v.u.y, L: b.L, dir, W: big ? 58 : 40, H: big ? 78 : 58, fl: u.y + 2, seed: 7 + i * 5, t0: T, life: 0.26 + 0.56, hitBehind: v.u }); const P = []; for (let g = 0; g <= 5; g++) P.push([T + 0.05 + g * 0.045, lerp(u.x + dir * 60, v.u.x + dir * 6, g / 5), lerp(u.y, v.u.y, g / 5) + 3, 24 + (g > 3 ? 12 : 0)]); Fx.kind('reJoints', { P, cool: 1.5, t0: T, life: 2.2 }); ply('reGlRoll', T, big ? 1.2 : 0.9); });
        K.hit(i, (b2, x, y, out, w) => { K.light(w.u.x + dir * 12, w.u.y - 28, big ? 96 : 72, b2.L, big ? 0.3 : 0.22, 0.4, hot); K.jolt('fj' + i, b2.L, big ? 5 : 3, { dir, len: big ? 0.26 : 0.18 }); }); });
      K.once('scr', B[0].L - 0.02, T => Fx.kind('reGlScrape', { x: av.x + dir * 34, y: u.y + 1, dir, L: 20, dur: B[B.length - 1].L - T + 0.1, t0: T, life: 4.5, floor: true }));
      K.once('smk', B[B.length - 1].L + 0.5, T => { for (let i = 0; i < 3; i++) Fx.kind('reRag', { x: av.x + dir * (8 - 9 * i), y: u.y - 32, dx: -dir * 6, dy: -26, r: 7, T: ['#120d11', '#231b1e', '#3a2f30', '#594b4a'], seed: 4 + i, t0: T + 0.16 * i, life: 1.1 }); });
    }
  };
  A.hurt = (h, p) => ({ bx: p.bx - 5, tl: p.tl + 14, mn: 1 });
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reGl = { t, d: dir, k: 0.65 + 0.5 * clamp(k || 0, 0, 1) }; };
  A.state = function (v, p, t, a) {
    st0.call(this, v, p, t, a); const u = v.u, mine = a && a.actor === u; p.reUp = null; p.reThr = 0;
    // the ribs go out from the tail forward, and what was in each goes up its neck
    if (mine && a.id === 'glwFlare') { const s = t - a.t0, B = a.blows || [], Z = B.length ? B[B.length - 1].L - a.t0 : 3.4; if (s < 2.2) { p.lit = GLW_FULL; for (const z of [0.5, 0.9, 1.3]) { const k = (s - z) / 0.4; p.lit -= smooth(clamp((s - z) / 0.14, 0, 1)); if (k > 0 && k < 1) (p.reUp || (p.reUp = [])).push(smooth(k)); p.reThr += clamp((s - z - 0.36) / 0.1, 0, 1) / 3; } } else { p.lit = 0; p.reThr = 1 - smooth(clamp((s - Z - 0.06) / 0.2, 0, 1)); } p.lit = Math.max(0, p.lit); }
    // struck: thrown back on its near hip, and scrambling up off it
    const h = v.reGl, s = h ? t - h.t : 9; if (h && s >= 0 && s < 0.6 && !u.down && !mine) { const go = easeOut(clamp(s / 0.07, 0, 1)) * (1 - smooth(clamp((s - 0.17) / 0.36, 0, 1))) * h.k, sc = s > 0.16 ? Math.sin((s - 0.16) * 30) * (1 - clamp((s - 0.16) / 0.4, 0, 1)) : 0; p.pit -= 17 * go; p.cr += 8 * go; p.bx -= 9 * go; p.h1x += 11 * go; p.h2x += 6 * go; p.na -= 34 * go; p.hd += 26 * go; p.f1x += 7 * sc * h.k; p.f1y += Math.max(0, 6 * sc); p.f2x -= 6 * sc * h.k; p.f2y += Math.max(0, -6 * sc); v.x += h.d * 7 * go; }
    v.glwP = p; const dir = View.dirOf(u), G = v.glwG = glwRig(p), w = q => ({ x: v.x + dir * q.x * G.cx, y: v.y - (v.lift || 0) + q.y }); v.glwMouth = w(castAt(G.hinge, (G.up + G.lo) / 2)(19)); v.glwSide = w(G.win);
  };
  // standing by: it licks a paw it burnt; swallows; gets its nose down on the stones (as before); a shudder goes through the mane
  A.idle = function (p, t, id, c) {
    id0.call(this, p, t, id, c); const v = c && c.glwV, busy = v && (v.dazeT != null || v.glwSees || v.rise) || c && c.aimed, q = (t + id * 2.7) % 10, k = busy ? 0 : castBump(q, 0.7, 3.4, 0.5, 0.4), s = busy ? 0 : castBump(q, 8.3, 9.2, 0.14, 0.5); p.jaw = Math.min(p.jaw, 0.1);
    if (k > 0) { const l = Math.sin(q * 9) * castBump(q, 1.2, 3.1, 0.2, 0.2); p.cr += 4 * k; p.pit += 5 * k; p.na = lerp(p.na, 42 + 2 * l, k); p.hd = lerp(p.hd, 74 + 6 * l, k); p.nl = lerp(p.nl, 16, k); p.f1x = lerp(p.f1x, 7, k); p.f1y = lerp(p.f1y, 9 + l, k); p.ft = lerp(p.ft, 0.3, k); p.bx -= 2 * k; }
    if (s > 0) { const z = Math.sin(q * 46) * s; p.mn = Math.max(p.mn, s); p.hd += 9 * z; p.tl += 10 * z; p.pit += 1.2 * z; p.cr += 2 * s; }
  };
  const cd0 = A.cineDark; A.cineDark = function (V, a, t) { const r = cd0 ? cd0.call(this, V, a, t) : 0; if (a.id !== 'glwFlare' || !a.blows || !a.blows[0]) return r; const s = t - a.t0, L = a.blows[0].L - a.t0; return Math.max(r, 0.2 * smooth(clamp((s - 0.5) / 0.3, 0, 1)) + 0.34 * smooth(clamp((s - 1.3) / 0.5, 0, 1)) - 0.54 * smooth(clamp((s - L + 0.12) / 0.2, 0, 1))); };
}
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // spit on cold stone
  reGlHiss(S, t, k = 1) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.06 + Math.random() * 0.03, 0.26 + Math.random() * 0.2, { filter: 'highpass', f0: 5600, f1: 3000, gain: 0.034 * k, attack: 0.006 }); for (let i = 0; i < 3; i++) S.burst(t + i * 0.055, { dur: 0.03, f: 620 + Math.random() * 300, q: 1.4, gain: 0.07 * k }); },
  // a rib going out: a knock inside a hollow chest
  reGlKnock(S, t, i = 0) { S.thump(t, { f0: 150 + 30 * i, f1: 62 + 12 * i, dur: 0.18, gain: 0.26 }); S.burst(t, { dur: 0.03, f: 520 + 120 * i, q: 2.4, gain: 0.16 }); S.noise(t + 0.04, 0.36, { filter: 'bandpass', f0: 380, f1: 900 + 300 * i, q: 1.2, gain: 0.07, attack: 0.12 }); },
  // fire that weighs something, along a floor and up
  reGlRoll(S, t, k = 1) { S.noise(t, 0.3, { filter: 'lowpass', f0: 420, f1: 1300, gain: 0.26 * k, attack: 0.16 }); S.noise(t + 0.24, 0.5, { filter: 'bandpass', f0: 900, f1: 320, q: 0.7, gain: 0.22 * k, attack: 0.01 }); S.thump(t + 0.26, { f0: 120, f1: 38, dur: 0.3, gain: 0.36 * k }); },
});
