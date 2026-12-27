'use strict';
// LODE, WITH HALF A SWORD (js/foes/ar-lode-moves.js): his body. He's painted with the people kit of area 5 (js/foes/a5-kit.js), one drawing for every pose he's in. They're kept, so nothing's painted twice, and what's loose on him (the sash, the iron dust, the glow) and the two halves of the sword are pictures of their own that move every frame. Everything on him is pulled to his open hand. Names start with ldh.
// In here he looks to the right, 0, 0 is the floor between his feet and up is minus. He's turned round as he's put on the screen.
const LDH_BOX = [-78, -152, 112, 12];
let ldhMan, LDH_RAMP;
{
let LDH_FP = null; const R = LDH_RAMP = {
  st: a5R(['#07080c', '#14171e', '#262c36', '#434c58', '#7c8894', '#d4dcde', '#ffffff']), stF: a5R(['#040508', '#0c0e13', '#181c23', '#2a313a', '#48525c', '#7c8892']), iron: a5R(['#030305', '#0b0b10', '#17181f', '#2b2d36', '#575b66', '#b8bcc4']), ironF: a5R(['#020203', '#07070a', '#101116', '#1d1f26', '#363942']),
  skin: a5R(['#1c0c0c', '#4c281c', '#88503a', '#bc7c58', '#e8b48c', '#ffe4c8']), skinF: a5R(['#120808', '#2e1814', '#543024', '#7e5038', '#a87456']), pant: a5R(['#08060a', '#151017', '#261d28', '#3e303c', '#6c5662', '#a08892']), pantF: a5R(['#040306', '#0c090e', '#171119', '#271e27', '#3c3038']),
  sash: a5R(['#2c0408', '#6c0c10', '#b41c1c', '#f04c34', '#ffa488', '#ffe8dc']), red: a5R(['#5c0408', '#c01418', '#ff4430', '#ffa884', '#ffffff']), wrap: a5R(['#1c1214', '#3c2a2a', '#64504a', '#94806e', '#d8c8b0']), gold: a5R(['#3c2408', '#84581c', '#d09c3c', '#ffdc84', '#fffce0']), blk: a5R(['#04060a', '#0b1016', '#171f28', '#2a3642', '#4a5c68']), hair: a5R(['#030305', '#0a090d', '#16151c', '#2a2932', '#54545e', '#b0b2ba']),
};

// iron that stands up: a spike from p, out along a, bent by b
const spike = (p, a, l, w, Rm, amb = 0.1, b = 0) => { const u = castAt(p, a), v = castAt(u(l * 0.45, l * 0.05), a + b * 0.55), e = castAt(v(l * 0.3), a + b); a5Mass([...a5Lock([u(-2), u(l * 0.45, l * 0.05), v(l * 0.3), e(l * 0.25)], w, 0.4)], Rm, { dir: a * D2R, len: 9, wid: 1.1, grain: 0.12, amb, soft: 0 }); };
// an iron hand, wide open: every finger two plates and a claw
function claw(h, ang, s, Rm, F, amb = 0.1, gr = 0) {
  const u = castAt(h, ang); for (let [off, da, l, bend] of F) { da *= 1 - 0.72 * gr; bend = lerp(bend, bend < 0 ? -62 : 62, gr); l *= 1 - 0.2 * gr; const k = u(3 * s, off * s), f = castAt(k, ang + da), j = f(l * 0.46), g = castAt(j, ang + da + bend), t = g(l * 0.3), c = castAt(t, ang + da + bend * 2.1)(l * 0.34); a5Mass([...a5Lock([g(l * 0.2), t, c], 1.8 * s, 0.4)], Rm, { grain: 0, amb: amb + 0.3, soft: 0 }); a5Mass([['c', j, t, 2.1 * s, 1.8 * s]], Rm, { grain: 0, amb: amb + 0.12 }); a5Mass([['c', k, j, 2.4 * s, 2.1 * s]], Rm, { grain: 0, amb: amb + 0.02 }); prPart(); prNoRim(); prEll(j, 1.5 * s, 1.5 * s, R.st); }
  a5Mass([['p', a5Sp([a5ePt(u(-5 * s, -4.4 * s)), a5ePt(u(3 * s, -6.6 * s)), a5ePt(u(6.4 * s, -2 * s)), a5ePt(u(6 * s, 4 * s)), a5ePt(u(1 * s, 6 * s)), a5ePt(u(-5 * s, 4 * s))], 5), 3.6, 1]], Rm, { dir: ang * D2R, len: 6, grain: 0.05, amb });
}

function man(p) {
  const G = a5eRig(p, { sw: 12.4, sy: -12, ua: 21, fa: 20.4, th: 30, ca: 30, hw: 5, nk: -16.6, hd: -8.4 }), { C, h, hd } = G, Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), am = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
  // the iron arm, straight out: the hand everything comes to
  { const S = G.sL, E = G.eL, D = G.hL, a1 = am(S, E), a2 = am(E, D), f1 = castAt(S, a1), f2 = castAt(E, a2), l1 = Math.hypot(E.x - S.x, E.y - S.y), l2 = Math.hypot(D.x - E.x, D.y - E.y);
    a5Mass([['c', S, E, 7.4, 6], ['c', E, D, 6, 4.6]], R.iron, { dir: a1 * D2R, len: 8, wid: 1.4, grain: 0.1, amb: 0.06 });
    claw(D, a2 + (p.ha || 0), 1.32, R.st, [[4.6, 62, 14, -26], [-4.6, -34, 19, 16], [-2, -13, 22, 14], [1.4, 8, 21, 12], [4, 27, 17, 10]], 0.12, p.gr || 0);
    for (let i = 3; i >= 0; i--) { const t = l2 * (0.12 + i * 0.22), w = 7.6 - i * 0.6; a5Mass([['p', [f2(t - 2, -w), f2(t + l2 * 0.26, -w + 0.4), f2(t + l2 * 0.36, 0), f2(t + l2 * 0.26, w - 0.6), f2(t - 2, w - 0.2), f2(t + 2, 0)].map(q => a5ePt(q)), 2.8, 1]], R.st, { dir: a2 * D2R, len: 5, grain: 0.05, amb: 0.1 }); }
    for (let i = 2; i >= 0; i--) { const t = l1 * (0.18 + i * 0.28), w = 8.6 - i * 0.6; a5Mass([['p', [f1(t - 2, -w), f1(t + l1 * 0.3, -w + 0.6), f1(t + l1 * 0.4, 0), f1(t + l1 * 0.3, w - 0.6), f1(t - 2, w - 0.2), f1(t + 2, 0)].map(q => a5ePt(q)), 3, 1]], R.st, { dir: a1 * D2R, len: 5, grain: 0.05, amb: 0.04 }); }
    for (let i = 0; i < 4; i++) spike(f2(l2 * (0.02 + i * 0.2), -6.6), a2 - 74, 15 - i * 2, 3, R.iron, 0.14, 40); }
  // legs: wide cloth, iron from the knee down
  for (const [s, k, a, far, toe] of [[-5, G.kB, G.aB, 1, p.tb ?? 24], [5, G.kF, G.aF, 0, p.tf ?? 2]]) {
    const e = far ? 0.03 : 0.14, d = am(k, a), f = castAt(k, d), l = Math.hypot(a.x - k.x, a.y - k.y), I = far ? R.ironF : R.iron, S = far ? R.stF : R.st, th = am(h(s, 0), k), u = castAt(h(s, 0), th), lt = Math.hypot(k.x - h(s, 0).x, k.y - h(s, 0).y);
    a5Mass([['p', a5Sp([a5ePt(u(-6, -9)), a5ePt(u(lt * 0.5, -11.6)), a5ePt(f(2, -11.4)), a5ePt(f(l * 0.4, -12)), a5ePt(f(l * 0.62, -8), 1), a5ePt(f(l * 0.5, 2)), a5ePt(f(l * 0.6, 11), 1), a5ePt(f(l * 0.2, 11)), a5ePt(u(lt * 0.6, 11)), a5ePt(u(-4, 9.6))], 6), 9, 0.9]], far ? R.pantF : R.pant, { dir: th * D2R, len: 13, wid: 1.7, grain: 0.2, amb: e, folds: [{ p: [u(4, -4), u(lt * 0.7, -3), f(l * 0.3, -7)], w: 3, d: 0.36 }, { p: [u(6, 5), u(lt * 0.9, 4), f(l * 0.4, 6)], w: 2.8, d: 0.34 }] });
    a5eBoot(a, I, { s: 1.24, h: 9, t: toe, m: { amb: e } }); a5Mass([['p', a5Sp([a5ePt(f(l * 0.34, -7.4), 1), a5ePt(f(l * 0.6, -7)), a5ePt(f(l * 0.97, -4.4)), a5ePt(f(l * 0.99, 3.4)), a5ePt(f(l * 0.6, 5.4)), a5ePt(f(l * 0.38, 6), 1)], 5), 3.6, 1]], S, { dir: d * D2R, len: 9, wid: 1.4, grain: 0.06, amb: e + 0.02, folds: [{ p: [f(l * 0.38, 0), f(l * 0.94, -0.6)], w: 2, d: 0.4 }] }); a5Mass([['c', f(l * 0.36, -7), f(l * 0.36, 6), 2.2, 2]], S, { grain: 0, amb: e + 0.14 }); }
  // the body: flesh at the back, iron at the front, and the break down the middle of him still glowing
  a5Mass([['p', a5Sp([a5ePt(C(-3, -17)), a5ePt(C(-13.6, -13)), a5ePt(C(-13.6, -1)), a5ePt(C(-9.4, 9)), a5ePt(h(-9.6, 2)), a5ePt(h(9.6, 1)), a5ePt(C(9.8, 8)), a5ePt(C(13.6, -2)), a5ePt(C(13, -11)), a5ePt(C(4, -17))], 6), 11, 0.95]], R.skin, { dir: 1.4, len: 9, grain: 0.06, amb: 0.1, folds: [{ p: [C(-12, -1), C(-6, 1.6), C(1, -1)], w: 3.4, d: 0.44 }, { p: [C(-8, 4), C(0, 4.4)], w: 2, d: 0.3, sp: false }, { p: [C(-7, 8.4), C(0, 8.8)], w: 2, d: 0.3, sp: false }, { p: [C(-11, 5), C(-8, 9), h(-8, 0)], w: 2, d: 0.3 }] });
  const ZZ = [[2, -17], [5.4, -13], [0.4, -9.4], [5, -5], [0, -1], [4.4, 3], [0.6, 7], [3.4, 11.4]].map(q => C(...q)); a5Mass([['p', [...ZZ.map(q => a5ePt(q, 1)), a5ePt(h(9.8, 1.4)), a5ePt(C(10.6, 8)), a5ePt(C(14.6, -2)), a5ePt(C(14, -11)), a5ePt(C(8, -17))], 6, 1]], R.st, { dir: 1.4, len: 10, grain: 0.06, amb: 0.06, folds: [{ p: [C(4, 2), C(14, -1)], w: 1.8, d: 0.5, sp: false }, { p: [C(4, 7), C(12, 5.4)], w: 1.8, d: 0.5, sp: false }] });
  prPart(); prNoRim(); for (const [w, c] of [[2.1, '#a01418'], [1.2, '#ff5434'], [0.45, '#fff0e0']]) for (let i = 0; i < ZZ.length - 1; i++) for (let j = 0; j <= 1; j += 0.06) { const q = clbMix(ZZ[i], ZZ[i + 1], j); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) < w) prDot({ x: Math.round(q.x) + x, y: Math.round(q.y) + y }, PK(c)); }
  a5Mass([['c', h(-10.4, 0.8), h(10.4, -0.6), 4.4, 4.4]], R.sash, { dir: 0, len: 8, grain: 0.16, amb: 0.14, folds: [{ p: [h(-10, 0), h(0, 2), h(10, -1)], w: 1.8, d: 0.4 }, { p: [h(-10, 3), h(10, 1.6)], w: 1.4, d: 0.34 }] }); a5Mass([['c', h(5, -1), h(9, 2.6), 4, 3.4]], R.sash, { grain: 0.1, amb: 0.2 });
  { const F = [h(-8, 2), h(-14, 11), h(-13, 21), h(-19, 32)]; a5Mass([...a5Lock(F, 3.8, 0.5)], R.blk, { dir: 1.7, len: 5, wid: 1, grain: 0.4, amb: 0.24 }); a5Ln(F, PK('#6c7480')); const e = clbMix(F[2], F[3], 0.24); prPart(); prNoRim(); prEll(e, 3.2, 2.9, R.red); prEll(e, 1.3, 1.4, a5R(['#08040a', '#08040a', '#08040a'])); prDot(clbOff(e, 0.8, -0.8), PK('#ffffff')); }
  // filings on the iron shoulder, thick as fur, every one of them leaning to the hand
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const v = k => hash2(i, k, 821 + r); spike(C(lerp(3, 15, i / 8), -12 - 3 * Math.sin(i / 8 * Math.PI) + r * 2.6), lerp(-128, -36, i / 8) + 14 * (v(1) - 0.5), (14 - r * 2) * (0.7 + 0.6 * v(2)), 2.8, r === 0 ? R.ironF : R.iron, 0.02 + r * 0.08, 46); }
  // head. Everybody else's hair blows back. His gets pulled forward
  a5Mass([['c', C(1, -14), Q(-1, 4), 5, 4.4]], R.skin, { grain: 0, amb: -0.04 });
  const pl = (() => { const dx = G.hL.x - hd.x, dy = G.hL.y - hd.y, l = Math.hypot(dx, dy) || 1; return { x: dx / l - 0.95, y: dy / l - 0.25 }; })(), hr = (P, i) => { const n = P.length - 1; const lm = p.lim || 0; return P.map((q, j) => { const k = j / n, w = 2 * k * Math.sin((p.wv || 0) * Math.PI / 2 + i * 1.7 + j * 0.9), a = { x: q.x + 17 * pl.x * k * k + w * 0.6, y: q.y + 17 * pl.y * k * k + w }; return lm > 0 ? { x: lerp(a.x, P[0].x - 5 * Math.sin(k * 2.2) + (i % 3) * 2.4 * k, lm), y: lerp(a.y, P[0].y + (24 + 3 * (i % 3)) * k, lm) } : a; }); };
  for (const [P, w] of [[[Q(-6, 0), Q(-15, -7), Q(-18, -18), Q(-11, -30), Q(2, -35)], 4], [[Q(-5, -4), Q(-12, -14), Q(-11, -26), Q(0, -35), Q(14, -36)], 4.2], [[Q(-4, -6), Q(-7, -17), Q(-1, -28), Q(12, -32), Q(25, -29)], 4]].map(([P, w], i) => [hr(P, i), w])) a5Mass(a5Lock(P, w, 0.7), R.hair, { dir: -1.2, len: 16, wid: 1.1, grain: 0.34, amb: 0.08, folds: [{ p: P, w: 1.4, d: 0.4 }] });
  a5Mass([['c', Q(-3.4, -2.6), Q(-0.4, -4.6), 7, 6.8]], R.hair, { dir: 0.6, len: 7, wid: 1.1, grain: 0.3, amb: 0.06 });
  for (const [P, w] of [[[Q(-3, -8), Q(-2, -17), Q(7, -24), Q(18, -24), Q(29, -18)], 3.6], [[Q(0, -9), Q(4, -15), Q(13, -18), Q(24, -13)], 2.8]].map(([P, w], i) => [hr(P, i + 4), w])) a5Mass(a5Lock(P, w, 0.7), R.hair, { dir: -0.6, len: 14, wid: 1.1, grain: 0.3, amb: 0.2, folds: [{ p: P, w: 1.2, d: 0.36 }] });
  // one side of a helmet, and the one horn on it
  a5Mass([['p', a5Sp([a5ePt(Q(-8.4, -7)), a5ePt(Q(-3, -10)), a5ePt(Q(1, -7), 1), a5ePt(Q(-1.4, -3)), a5ePt(Q(0.4, 1), 1), a5ePt(Q(-2, 7)), a5ePt(Q(-7, 6)), a5ePt(Q(-9.4, 0))], 5), 4, 1]], R.st, { dir: 1.2, len: 6, grain: 0.05, amb: 0.16, folds: [{ p: [Q(-8, -4), Q(-1, -5)], w: 1.8, d: 0.34, sp: false }] });
  a5eFace(hd, LDH_FP || (LDH_FP = a5Pal({ a: '#4c281c', s: '#94583e', S: '#cc8c64', T: '#ffd0a8', b: '#0b0b10', k: '#0c0406', i: '#ff4430', w: '#ffe4d4', q: '#a8684a' })), p.ey ? 'none' : 'hard', p.tip || 0);
  a5Mass([...a5Lock([Q(-6, -5), Q(-17, -8), Q(-25, -17), Q(-24, -30), Q(-15, -40)], 4.4, 0.4)], R.st, { dir: -1.4, len: 6, wid: 1.4, grain: 0.05, amb: 0.14, folds: [{ p: [Q(-10, -7), Q(-20, -16), Q(-20, -31)], w: 1.6, d: 0.34 }] });
  // the arm he's born with
  a5eArm(G.sR, G.eR, G.hR, 7.4, R.skin, { amb: 0.16 }); { const a = am(G.eR, G.hR), v = castAt(clbMix(G.eR, G.hR, 0.72), a); for (const k of [-4, -1, 2, 5]) a5Mass([['c', v(k, -4.8), v(k, 4.8), 1.5, 1.5]], R.wrap, { grain: 0.1, amb: 0.14 }); }
  if (p.pal) a5Palm(G.hR, am(G.eR, G.hR), R.skin, 1.5); else a5Grip(G.hR, p.ba, R.skin, 1.4, 1, 1);
  return G;
}
ldhMan = man;
}
// the light on him: warm from behind, cold from the front, and darker toward the floor. (One pass, or it costs more than he does)
const LDH_SUN = hexRGB('#ff9070'), LDH_COOL = hexRGB('#8494b0'), LDH_TO = hexRGB('#0a0408');
function ldhLight(hot = 0, flash = 0) {
  const { SW, col, id, w, h, nr } = PR, S = LDH_SUN, C = LDH_COOL, T = LDH_TO; let top = h, bot = 0; for (let y = 0; y < h; y++) { const o = y * SW; for (let x = 0; x < w; x++) if (col[o + x]) { if (y < top) top = y; bot = y; break; } } const H = bot - top || 1, up = ldhLight.up || (ldhLight.up = new Uint8Array(SW)); up.fill(0);
  for (let y = top; y <= bot; y++) { const o = y * SW, deep = (y - top) / H, dk = 0.02 + 0.12 * deep; let run = 0; for (let x = 0; x < w; x++) { const i = o + x, c = col[i]; if (!c) { run = 0; up[x] = 0; continue; } run++; const u1 = !up[x]; up[x] = 1; if (nr[id[i]]) continue;
    let r = c & 255, q = (c >> 8) & 255, b = (c >> 16) & 255; const lum = (r * 0.3 + q * 0.59 + b * 0.11) / 255; r += (T[0] - r) * dk; q += (T[1] - q) * dk; b += (T[2] - b) * dk; let z = 0, z2 = 0; const n = hash2((x + y) / 5 | 0, (y - x) / 7 | 0, 9), f1 = x + 1 >= w || !col[i + 1], f2 = x + 2 >= w || !col[i + 2];
    if (run === 1 && n > 0.1) z = 0.72 + 0.24 * lum; else if ((run === 2 || (u1 && !f1)) && n > 0.22) z = 0.46 + 0.2 * lum; else if (run === 3 && n > 0.5) z = 0.24; else if (f1 && n > 0.24) z2 = 0.34 + 0.18 * lum; else if (f2 && n > 0.55) z2 = 0.16;
    if (z) { r += (S[0] - r) * z; q += (S[1] - q) * z; b += (S[2] - b) * z; } else if (z2) { const K = hot > 0.4 ? S : C; r += (K[0] - r) * z2; q += (K[1] - q) * z2; b += (K[2] - b) * z2; } if (run < 12) { const k = 0.08 * (0.35 + lum) * (1 - run / 12); r += (S[0] - r) * k; q += (S[1] - q) * k; b += (S[2] - b) * k; }
    if (flash > 0) { r += (255 - r) * flash; q += (236 - q) * flash; b += (220 - b) * flash; } col[i] = (0xff000000 | (Math.round(b) << 16) | (Math.round(q) << 8) | Math.round(r)) >>> 0; } }
}
// ---------------------------------------------------------------- one drawing. p: his pose (LDH_REST says what's in it). What comes back: { c, w, h, ox, oy, L: the iron hand, R: the other one, H: hips, D: head, C: chest }
const LDH_KEPT = new Map(); let LDH_N = 0;
function ldhShot(p) {
  prBegin(...LDH_BOX); const G = ldhMan(p); ldhLight(p.hot || 0, p.fl || 0); const { SW, col, ox, oy } = PR, [x0, y0, x1, y1] = prCrop(); prOutline(); const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), o = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) o.set(col.subarray((y + y0) * SW + x0, (y + y0) * SW + x0 + w), y * w); g.putImageData(im, 0, 0);
  return { c, w, h, ox: x0 + ox, oy: y0 + oy, L: G.hL, R: G.hR, H: { x: p.hx, y: p.hy }, D: G.hd, C: { x: p.cx, y: p.cy }, SL: G.sL, EL: G.eL, use: 0 };
}
// (how fine each number of his pose is told apart: two poses that round to the same are one drawing)
const LDH_FINE = { hx: 2, hy: 2, cx: 2, cy: 2, cl: 4, ff: 3, ffu: 3, fb: 3, fbu: 3, lx: 2.5, ly: 2.5, rx: 3, ry: 3, er: 2, el: 2, tip: 6, tb: 12, tf: 12, ha: 10, ba: 12, gr: 0.25, wv: 1, lim: 0.34, hot: 1, fl: 0.25, pal: 1, ey: 1 }, LDH_KEYS = Object.keys(LDH_FINE);
const ldhKey = p => { let k = ''; for (const c of LDH_KEYS) k += Math.round((p[c] || 0) / LDH_FINE[c]) + ','; return k; };
function ldhPic(p) { const k = ldhKey(p); let D = LDH_KEPT.get(k); if (!D) { const q = {}; for (const c of LDH_KEYS) q[c] = Math.round((p[c] || 0) / LDH_FINE[c]) * LDH_FINE[c]; q.er = q.er < 0 ? -1 : 1; q.el = q.el < 0 ? -1 : 1; D = ldhShot(q); if (LDH_KEPT.size > 420) { let n = 0; for (const e of LDH_KEPT.keys()) { LDH_KEPT.delete(e); if (++n > 120) break; } } LDH_KEPT.set(k, D); LDH_N++; } return D; }
// ---------------------------------------------------------------- the sword, by itself, at any angle. n: 'his' his half with the grip on it (0, 0 is in his hand) · 'other' the other half (0, 0 is the foot of the break) · 'whole' both of them (0, 0 is in his hand)
// (a: which way it points as he's drawn, looking right. ldhSword turns it round for the screen)
const LDH_L = 142, LDH_W = 30, LDH_SW = new Map(), LDH_CHIP = { a: [[52, 5, 4], [104, 7, 4]], b: [[34, 6, 4], [80, 4, 3], [118, 7, 5]] };
function ldhSwordPic(n, a, heat = 1) {
  const A = Math.round(a / 4) * 4, ht = Math.round(heat * 3) / 3, key = n + A + ',' + ht; let D = LDH_SW.get(key); if (D) return D; const c = Math.cos(A * D2R), s = Math.sin(A * D2R), u = (l, r) => [c * l - s * r, s * l + c * r], P = []; for (const l of [-34, LDH_L + 14]) for (const r of [-46, 52]) P.push(u(l, r)); const x0 = Math.floor(Math.min(...P.map(q => q[0]))) - 2, y0 = Math.floor(Math.min(...P.map(q => q[1]))) - 2, w = Math.ceil(Math.max(...P.map(q => q[0]))) + 3 - x0, h = Math.ceil(Math.max(...P.map(q => q[1]))) + 3 - y0, B = arPaint(w, h, -x0, -y0), put = (x, y, k) => B.put(x, y, k), G = LTH_ST, W = LDH_RAMP.wrap.t;
  const o = n === 'other' ? [0, 0] : u(12, 18), half = sd => lthHalf({ x: o[0], y: o[1], L: LDH_L, w: LDH_W, a: A, s: sd, back: sd < 0, j: 8.6, em: 0.55, heat: ht, up: 0.25, chips: sd < 0 ? LDH_CHIP.a : LDH_CHIP.b, put });
  if (n !== 'other') half(-1); if (n !== 'his') half(1);
  if (n !== 'other') { const dot = (l, r, k) => { const q = u(l, r); put(Math.round(q[0]), Math.round(q[1]), k); }; for (let l = -14; l <= 13; l += 0.5) for (let r = -2.6; r <= 2.6; r += 0.5) { const m = ((l + r * 0.5) % 4 + 4) % 4; dot(l, r, W[clamp(Math.round((m < 1 ? 0.4 : 2.4) - r * 0.6 + (n === 'whole' ? 0.4 : 0)), 0, 4)]); } const g1 = n === 'whole' ? 34 : 20; for (let r = -16; r <= g1; r += 0.5) for (let l = 9; l <= 14; l += 0.5) { const e = Math.min(r + 16, g1 - r); if (l < 9.5 + Math.max(0, 3 - e) * 0.8) continue; dot(l, r, G[l < 10 ? 1 : l > 13 ? 6 : l > 12 ? 5 : 3]); } for (let x = -4; x <= 4; x += 0.5) for (let y = -4; y <= 4; y += 0.5) { const d = Math.hypot(x, y); if (d < 4) dot(-17 + x, y, LTH_GLD[d < 1.6 ? 0 : clamp(Math.round(3 - y * 0.5 - x * 0.2), 1, 5)]); } }
  // (a dark line round it, and a warm one where the light catches it)
  { const Q = B.P, src = Q.slice(), dk = PK('#050308'); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (src[i]) continue; if (src[i - 1] || src[i + 1] || src[i - w] || src[i + w]) Q[i] = dk; } }
  D = { c: B.done(), w, h, x0, y0, A }; if (LDH_SW.size > 260) { let k = 0; for (const e of LDH_SW.keys()) { LDH_SW.delete(e); if (++k > 80) break; } } LDH_SW.set(key, D); return D;
}
// put it on the screen. a: which way it points there (degrees, -90 up, 180 to the left)
function ldhSword(q, n, x, y, a, heat = 1) { const A = ((180 - a) % 360 + 360) % 360, D = ldhSwordPic(n, A, heat); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); q.scale(-1, 1); q.drawImage(D.c, D.x0, D.y0); q.restore(); }
// ================================================================ how he stands. x, y his place on the floor, z how high over it, ro turned over (degrees), hg how much light there is in his hand
const LDH_REST = { hx: 0, hy: -53, cx: -5, cy: -78, cl: -8, ff: 29, ffu: 0, fb: -27, fbu: 0, lx: 27, ly: -56, rx: -33, ry: -60, er: -1, el: 1, tip: 0, tb: 14, tf: 2, ha: 6, gr: 0.75, ba: -126, wv: 0, lim: 0, hot: 0, fl: 0, pal: 0, ey: 0 };
// (with all of it: over his shoulder, and the open hand out in front)
const LDH_REST1 = Object.assign({}, LDH_REST, { hy: -54, cx: -6, cy: -79, cl: -10, ff: 31, fb: -28, lx: 35, ly: -72, ha: -4, gr: 0.2, rx: -25, ry: -52, ba: -127 });
const LDH_OPEN = { hx: -4, hy: -31, cx: 8, cy: -51, cl: 32, ff: 25, fb: -38, lx: 31, ly: -14, rx: -12, ry: -42, tip: -36, tb: 70, ha: 80, gr: 0.5, ba: -74, ey: 0, hg: 0 };
function ldhRest(t, p) {
  const b = Math.sin(t * 1.55), c = Math.sin(t * 0.8 + 1), R = Object.assign({ x: LDH_X, y: FIGHT_Y, z: 0, ro: 0, hg: 0.3 + 0.08 * c, gone: 0 }, p === 1 ? LDH_REST1 : LDH_REST); R.cy += 1.1 * b; R.hy += 0.5 * b; R.ly += 1.4 * b; R.ry += 0.8 * b; R.ba += 1.4 * b; return R;
}
// ================================================================ him, now
// LDH_DO[id](M, a, v): what he does in it, keys for arAt (ar-lode-fx.js, -up.js) · LDH_SCENE(v, t) -> { id: 'come' or 'fall', s }: how he comes and how he goes · LDH_MORE: (S, v, t), what's different after the pose is worked out · LDH_HOLD[id](S, s): where the sword he's holding is, if it isn't just in his hand: { n, x, y, a, front, heat } or null for none
const LDH_DO = {}, LDH_MORE = [], LDH_HOLD = {}; let LDH_SCENE = () => null;
const ldhV = () => { const F = typeof View !== 'undefined' && View.F, u = F && ldhOf(F); return u ? View.of(u) : null; }, ldhActOf = v => { const F = View.F, a = F && F.act && F.act.actor === v.u ? F.act : null; return a && a.sf && a.sf.st ? a : null; };
// (his clock doesn't stop at the last hit while you're all striking back)
const ldhSof = (v, a, t) => { const s = arS(v, a, t); return a.done && a.lastL ? Math.max(s, t - a.t0) : s; };
// when there's a drawing of him: at every key, and a few on the way to it. In between he's the last one, so what he does is drawn and not slid
const ldhFrames = K => { const L = [-9]; for (const [T, , d = 0.2] of K) { const n = clamp(Math.round(d * 15), 1, 5); for (let i = 0; i < n; i++) L.push(T - d * i / n); } L.sort((a, b) => a - b); return L.filter((x, i) => !i || x - L[i - 1] > 0.018 || L[i + 1] === undefined || true); };
const LDH_BODY = ['hx', 'hy', 'cx', 'cy', 'cl', 'ff', 'ffu', 'fb', 'fbu', 'lx', 'ly', 'rx', 'ry', 'er', 'el', 'tip', 'tb', 'tf', 'ha', 'gr', 'pal', 'ey', 'hot', 'lim'];
function ldhNow(v, t) {
  let S = v.ldS; if (!S || S.F !== View.F) S = v.ldS = { F: View.F, t: -1, H: {}, tp: -9, p: v.u.ldP || 0 }; if (S.t === t) return S; const dt = S.t < 0 ? 0 : clamp(t - S.t, 0, 0.1); S.t = t; S.dt = dt;
  const sc = LDH_SCENE(v, t), a = sc && sc.id === 'fall' ? null : ldhActOf(v) || (S.a && S.id === 'all' && View.F.over === 'lost' ? S.a : null), M = a && a.sf.st, id = M ? M.id : sc ? sc.id : null, key = a || id, p = v.u.ldP || 0, R0 = ldhRest(t, p); S.a = a; S.M = M; S.id = id; S.p = p;
  if (S.for !== key) { S.for = key; S.inD = id === 'come' ? 0.001 : id === 'fall' ? 0.2 : 0.07; S.K = id && LDH_DO[id] ? LDH_DO[id](M, a, v).sort((x, y) => x[0] - y[0]) : null; S.fr = S.K ? ldhFrames(S.K) : null; }
  S.s = a ? ldhSof(v, a, t) : sc ? sc.s : 0; const P = Object.assign({}, smiPoseOf(S.H, t, R0, S.K, { in: S.inD, out: 0.4, src: key || 'rest' + p, s: S.s })); P.t = t; S.still = !S.K;
  if (S.K && t - S.H.t0 > S.inD) { let i = 1; const f = S.fr; while (i < f.length && f[i] <= S.s) i++; const q = f[i - 1], nx = f[i]; for (const c of LDH_BODY) P[c] = arAt(S.K, c, q, R0[c]); S.still = !(nx - S.s < 0.2) && S.s - q > 0.12; }
  const h = lmnHit(v, t, 0.3); if (h > 0) { P.cl -= 10 * h; P.cx -= 5 * h; P.hx -= 2 * h; P.x += 6 * h; P.tip += 10 * h; P.lx -= 6 * h; S.still = false; } S.flash = h > 0.6 ? (h - 0.6) * 2 : 0; P.wv = S.still || !S.K ? Math.floor(t * 6.5) % 4 : 0;
  { const d = id ? 0 : Math.max(arOpenK(v, t), lmnDaze(v, t)); S.op = d; if (d > 0) { for (const c in LDH_OPEN) P[c] = lerp(P[c], LDH_OPEN[c], d); P.cy += 1.2 * d * Math.sin(t * 2.6); P.ey = d > 0.9 && Math.sin(t * 1.3) > 0.86 ? 1 : 0; } }
  S.P = P; for (const k of ['row', 'hide', 'noTwin', 'dy', 'atX', 'behind', 'none', 'aft', 'mir', 'front']) S[k] = null; for (const f of LDH_MORE) f(S, v, t);
  // which drawing, and where his hands are in it
  { const k = ldhKey(P); let D = LDH_KEPT.get(k); if (!D) { if (S.D && t - S.tp < 0.05 && dt > 0) D = S.D; else { D = ldhPic(P); S.tp = t; } } D.use = t; S.D = D; const X = Math.round(P.x), Y = Math.round(P.y - P.z + (S.dy || 0)); S.X = X; S.Y = Y; S.hand = ldhPt(S, D.L); S.grip = ldhPt(S, D.R); }
  const f = id && LDH_HOLD[id]; S.sword = S.none ? null : f ? f(S, S.s) : ldhHeld(S); return S;
}
// a point of the drawing, on the screen
const ldhPt = (S, o) => { const P = S.P, x = S.mir ? o.x : -o.x, y = o.y; if (!P.ro) return { x: S.X + x, y: S.Y + y }; const c = Math.cos(P.ro * D2R), s = Math.sin(P.ro * D2R), dy = y + 62; return { x: S.X + x * c - dy * s, y: S.Y - 62 + x * s + dy * c }; };
// the sword in his hand. n: which ('his', 'whole')
const ldhHeld = (S, n) => ({ n: n || (S.p === 1 && !S.lost ? 'whole' : 'his'), x: S.grip.x, y: S.grip.y, a: 180 - S.P.ba + (S.P.ro || 0), front: S.front || false, heat: 1 });
// ---------------------------------------------------------------- what's loose on him: two ends of the sash, pulled to his hand like everything else
const LDH_SC = ['#2c0408', '#6c0c10', '#b41c1c', '#f04c34', '#ffa488'];
function ldhRibbon(q, L, w, k = 1) {
  const n = L.length - 1; for (let i = 0; i < n; i++) { const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = b.y - a.y, H = Math.abs(dx) >= Math.abs(dy), m = Math.max(1, Math.ceil(H ? Math.abs(dx) : Math.abs(dy))); for (let j = 0; j < m; j++) { const e = j / m, u = (i + e) / n, r = Math.max(1, w * (u < 0.2 ? 0.7 + 1.5 * u : 1 - 0.55 * (u - 0.2) / 0.8) * k), x = Math.round(a.x + dx * e), y = Math.round(a.y + dy * e), fold = Math.sin(u * 9 + L.f) > 0.2; q.fillStyle = LDH_SC[0]; if (H) q.fillRect(x, Math.round(y - r) - 1, 1, Math.round(2 * r) + 3); else q.fillRect(Math.round(x - r) - 1, y, Math.round(2 * r) + 3, 1); q.fillStyle = LDH_SC[fold ? 2 : 1]; if (H) q.fillRect(x, Math.round(y - r), 1, Math.round(2 * r) + 1); else q.fillRect(Math.round(x - r), y, Math.round(2 * r) + 1, 1); q.fillStyle = LDH_SC[fold ? 3 : 2]; if (H) q.fillRect(x, Math.round(y - r), 1, Math.max(1, Math.round(r * 0.9))); else q.fillRect(Math.round(x - r), y, Math.max(1, Math.round(r * 0.9)), 1); if (fold && r > 1.6) { q.fillStyle = LDH_SC[4]; if (H) q.fillRect(x, Math.round(y - r) + 1, 1, 1); else q.fillRect(Math.round(x - r) + 1, y, 1, 1); } } }
}
function ldhSash(q, S, t) {
  const H = ldhPt(S, { x: S.D.H.x + 7, y: S.D.H.y + 2 }), T = S.hand, pull = 0.55 + 0.45 * clamp(S.P.hg, 0, 1), lm = S.P.lim || 0; for (const [len, w, ph, dn] of [[66, 4, 0, 0.1], [58, 4.3, 2.3, 0.42]]) { const L = [H]; let dx = -0.8, dy = 0.55 + dn; const n = 11, st = len / n; for (let i = 1; i <= n; i++) { const a = L[i - 1], ex = T.x - 14 - a.x, ey = T.y + 26 + 30 * dn - a.y, l = Math.hypot(ex, ey) || 1, k = 0.3 * pull; dx = lerp(dx, l > 9 ? ex / l : dx, k * (1 - lm)); dy = lerp(dy, l > 9 ? ey / l : dy, k * (1 - lm)); if (lm) { dx = lerp(dx, -0.12, 0.4 * lm); dy = lerp(dy, 1, 0.4 * lm); } const m = Math.hypot(dx, dy) || 1, wv = Math.sin(t * 8.5 - i * 0.85 + ph) * (0.1 + 0.34 * i / n) * (1 - 0.9 * lm); L.push({ x: a.x + (dx / m - dy / m * wv) * st, y: a.y + (dy / m + dx / m * wv) * st + 0.5 * (1 - pull) }); } L.f = t * 2 + ph; ldhRibbon(q, L, w); }
}
// ---------------------------------------------------------------- the light in his hand, and the iron dust on its way into it
let LDH_HL = null; const ldhHalo = () => { if (LDH_HL) return LDH_HL; const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d'), R = g.createRadialGradient(60, 60, 1, 60, 60, 60); R.addColorStop(0, 'rgba(255,150,110,0.62)'); R.addColorStop(0.16, 'rgba(255,84,52,0.36)'); R.addColorStop(0.5, 'rgba(190,24,18,0.13)'); R.addColorStop(1, 'rgba(90,6,8,0)'); g.fillStyle = R; g.fillRect(0, 0, 120, 120); return (LDH_HL = c); };
function ldhGlow(q, x, y, r, k) { if (k <= 0.02) return; const a = q.globalAlpha, o = q.globalCompositeOperation; q.globalCompositeOperation = 'lighter'; q.globalAlpha = a * Math.min(1, k); q.drawImage(ldhHalo(), Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); q.globalAlpha = a; q.globalCompositeOperation = o; }
function ldhHandLight(q, S, t) {
  const k = S.P.hg, h = S.hand; if (k < 0.05 || !h) return; const f = Math.floor(t * 24), x = Math.round(h.x - 7), y = Math.round(h.y - 1); ldhGlow(q, x, y, 22 + 34 * Math.min(1.4, k), 0.85 * Math.min(1, k)); if (k < 0.5) return;
  // rays, a hot middle
  const e = Math.min(1.3, k), n = 13; for (let i = 0; i < n; i++) { const H = j => hash2(i, j, f + 40), a = (i + 0.7 * H(1)) / n * 6.283, l0 = 3 + 3 * H(2), l1 = l0 + (5 + 15 * H(3) * H(3)) * e, ca = Math.cos(a), sa = Math.sin(a); q.fillStyle = H(4) > 0.5 ? '#ffe8d8' : '#ff7a54'; for (let l = l0; l < l1; l += 1) q.fillRect(Math.round(x + ca * l), Math.round(y + sa * l), 1, 1); } q.fillStyle = '#ff9a78'; q.fillRect(x - 3, y - 2, 7, 5); q.fillRect(x - 2, y - 3, 5, 7); q.fillStyle = '#ffffff'; q.fillRect(x - 2, y - 1, 5, 3); q.fillRect(x - 1, y - 2, 3, 5);
}
// (n bits, from anywhere within r of it, the closer the faster)
function ldhDustIn(q, h, t, n, r, k, sd = 0) {
  for (let i = 0; i < n; i++) { const P = 0.7 + 0.9 * hash2(i, 1, 57 + sd), z = t / P + hash2(i, 2, 58 + sd), c = Math.floor(z), u = z - c, H = j => hash2(i * 13 + (c & 127), j, 59 + sd), a = H(1) * 6.283, d0 = r * (0.45 + 0.55 * H(2)), d = d0 * (1 - Math.pow(u, 2.2)) + 4, l = (2 + 9 * u * u) * k, ca = Math.cos(a + 0.5 * (1 - u)), sa = Math.sin(a + 0.5 * (1 - u)) * 0.8; if (u < 0.08) continue; q.fillStyle = u > 0.72 ? '#ffd8c0' : u > 0.45 ? (H(3) > 0.5 ? '#ff7a54' : '#a8a0a4') : H(3) > 0.5 ? '#6a5c62' : '#7c2820'; for (let j = 0; j < l; j++) q.fillRect(Math.round(h.x + ca * (d + j)), Math.round(h.y + sa * (d + j)), 1, 1); }
}
// ---------------------------------------------------------------- him, on the screen
function ldhBodyPut(q, S, up) { const D = S.D, P = S.P; q.save(); q.imageSmoothingEnabled = false; q.translate(S.X, S.Y); if (up) q.scale(1, -1); if (P.ro) { q.translate(0, -62); q.rotate(P.ro * D2R); q.translate(0, 62); } q.scale(S.mir ? 1 : -1, 1); q.drawImage(D.c, D.ox, D.oy); if (S.flash > 0 && !up) { q.globalCompositeOperation = 'lighter'; q.globalAlpha *= Math.min(1, S.flash); q.drawImage(D.c, D.ox, D.oy); q.drawImage(D.c, D.ox, D.oy); } q.restore(); }
function ldhDrawHim(q, S, t) {
  if (S.hide || S.P.gone > 0.98) return; const W = S.sword, put = () => { if (W.flat != null) ldhFlat(q, W.n, W.x, W.y, W.flat, W.ky); else ldhSword(q, W.n, W.x, W.y, W.a, W.heat); }; if (W && !W.front) put(); ldhSash(q, S, t); ldhBodyPut(q, S); if (W && W.front) put(); const k = S.P.hg; if (k > 0.4) ldhDustIn(q, S.hand, t, Math.round(26 * Math.min(1.2, k)), 74, Math.min(1.2, k)); ldhHandLight(q, S, t);
}
// upside down in the glass under him
function ldhTwin(q, S) { if (S.hide || S.noTwin || S.P.gone > 0.98) return; const Y = Math.round(S.P.y), up = Y - S.Y, W = S.sword; q.save(); q.beginPath(); q.rect(-10, Y, AW + 20, AH - Y + 10); q.clip(); q.globalAlpha *= 0.3; q.save(); q.translate(0, 2 * (Y + up)); q.scale(1, -1); if (W) { q.save(); q.translate(0, 2 * up); if (W.flat != null) ldhFlat(q, W.n, W.x, W.y, W.flat, W.ky); else ldhSword(q, W.n, W.x, W.y, W.a, W.heat); q.restore(); } q.restore(); const s0 = S.Y; S.Y = Y + up; ldhBodyPut(q, S, true); S.Y = s0; q.restore(); }
// ---------------------------------------------------------------- his drawings are made ahead of time, one now and then, while nothing's going on. LDH_PLAN: what's still to be made
const LDH_ALL = ['ldhBack', 'ldhDoor', 'ldhSwing', 'ldhFilings', 'ldhPush', 'ldhWhole', 'ldhRide', 'ldhApart', 'ldhLoose', 'ldhAll'], LDH_AH = { L: null, F: null, t: 0 };
function ldhAhead(v, t) {
  const Q = LDH_AH, F = View.F; if (Q.F !== F) { Q.F = F; Q.L = null; Q.t = t + 0.4; } const busy = F.act && F.act.actor === v.u && F.act.blows && !F.act.done; if (t < Q.t || busy) return; Q.t = t + (F.act ? 0.11 : 0.07);
  if (!Q.L) { const L = [], seen = new Set(), add = P => { const k = ldhKey(P); if (!seen.has(k) && !LDH_KEPT.has(k)) { seen.add(k); L.push(P); } }, p = v.u.ldP || 0; for (const pp of [0, 1]) for (let i = 0; i < 24; i++) { const R = ldhRest(i * 0.17, pp); R.wv = i % 4; add(R); }
    for (const id of LDH_ALL) { const st = ldhFake(v.u, id); if (!st) continue; for (const M of st) { const K = LDH_DO[M.id] && LDH_DO[M.id](M, { sf: { st: M }, t0: 0, blows: [], actor: v.u, fake: true }, v).sort((x, y) => x[0] - y[0]); if (!K) continue; const R = ldhRest(0, M.p); for (const s of ldhFrames(K)) { if (s < 0) continue; const P = {}; for (const c of LDH_BODY) P[c] = arAt(K, c, s, R[c]); P.wv = 0; add(P); } } } void p; Q.L = L; }
  for (let i = 0; i < 3 && Q.L.length; i++) { const P = Q.L.shift(); if (LDH_KEPT.has(ldhKey(P))) continue; ldhPic(P); return; }
  if (!Q.L.length && Q.sw !== F) { Q.i = (Q.i || 0); const n = ['his', 'other', 'whole'][Math.floor(Q.i / 90)]; if (n) { ldhSwordPic(n, (Q.i % 90) * 4); Q.i++; } else Q.sw = F; }
}
let ldhAheadMore = () => {};          // (more to paint ahead of time: ar-lode-big.js)
// (an attack's plan, without anything of the fight being touched: everything it's given is a copy)
function ldhFake(u, id) {
  const m = MOVES[id]; if (!m || !m.prep) return null; const out = []; for (let i = 0; i < 3; i++) { try { const F = Object.create(View.F), A = Object.create(u); let n = i * 7 + 3; A.mem = {}; F.rng = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; }; F.jgBeat = i; F.emit = () => {}; const a = { id, move: m, actor: A, target: View.F.units.find(h => h.side === 'hero'), blows: [], t0: 0, F }; a.want = a.target; m.prep(F, a); if (a.sf && a.sf.st) out.push(a.sf.st); } catch (e) { void e; } } return out;
}
if (typeof a5Art === 'function' && typeof View !== 'undefined') {
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), Pz = edgPoser(st), POSES = { idle: Pz({}), guard: Pz({}), hurt: Pz({ lean: -4 }), daze: Pz({}) }, none = p => { void p; prBegin(-1, -1, 1, 1); };
  const A = a5Art('arLode', POSES, none, { dark: true, hitY: 72, hitX: 6, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; if (!View.F || !v.u || !ldhIs(v.u)) return; const S = ldhNow(v, t), P = S.P, x = Math.round(P.x); if (S.atX != null || S.moved || Math.abs(x - v.u.x) > 10 || P.z > 16) { v.x = clamp(S.atX ?? x, 60, 600); S.moved = Math.abs(x - v.u.x) > 3 || P.z > 6; if (S.moved) arTag(v, t, Math.round(P.z + 122 + v.u.y - P.y)); } }, art: { tall: 118, wide: 50, front: 26, mass: 1.6, camTall: 270, planted: true, blurK: () => 0, face: { x: 60, y: 60, size: 66 }, hurt: () => ({}), noTag: () => { const v = ldhV(), S = v && v.ldS; return !!S && (!!S.hide || S.P.z > 180); }, glowOf: (v, t, out) => { const S = v.ldS; void t; if (!S || !S.hand || S.hide || S.P.gone > 0.5) return; const k = S.P.hg; if (k > 0.1) out.push({ x: S.hand.x - 6, y: S.hand.y, r: 40 + 60 * Math.min(1.3, k), col: [255, 96, 60], a: 0.2 * Math.min(1.2, k) }); } } });
  Object.defineProperty(A, 'hitX', { get: () => { const v = ldhV(), S = v && v.ldS; return S && S.D ? v.x - (S.X - S.D.C.x) + 5 : 6; }, configurable: true }); Object.defineProperty(A, 'hitY', { get: () => { const v = ldhV(), S = v && v.ldS; return S && S.D ? v.y - (S.Y + S.D.C.y) - 4 : 72; }, configurable: true });
  // (where he really is, for everybody who hits him back)
  const hook = () => { const h0 = View.posHook; if (h0 && h0.ldh) return; const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r || !v.u || v.u.kind !== 'arLode' || !this.F) return r; const S = ldhNow(v, t); if (Math.abs(S.P.x - v.u.x) < 8 && S.P.z < 10) return r; return { x: clamp(S.P.x, 90, 560), y: clamp(S.P.y, 214, 334), up: 0 }; }; if (h0) for (const k in h0) h[k] = h0[k]; h.ldh = true; View.posHook = h; }; hook();
  const c0 = View.contactAt; View.contactAt = function (a) { const u = a && a.target; if (!u || u.kind !== 'arLode' || !this.F) return c0.apply(this, arguments); const S = ldhNow(this.of(u), this.F.t); return S && S.D ? { x: S.X - S.D.C.x - 5, y: S.Y + S.D.C.y + 4 } : c0.apply(this, arguments); };
  const rs0 = View.reset; View.reset = function () { hook(); const r = rs0.apply(this, arguments), u = this.F && ldhOf(this.F); if (!u) return r; const v = this.of(u); v.ldS = null; sfkProp(v, '!ldhM', () => { const S = ldhNow(v, View.F.t); return S.row ?? S.P.y + 0.4; }, (q, t) => { ldhDrawHim(q, ldhNow(v, t), t); ldhAhead(v, t); ldhAheadMore(v, t); }); return r; };
}
