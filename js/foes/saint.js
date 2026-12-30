'use strict';
// THE SAINT (plan 49): her body, the moonblade, her poses and how she stands. Moves: saint-moves.js; effects and sounds: saint-fx.js.
//
// The look the user picked (tools/saint-concept2.js, stB, the Moonblade): tall and slim, a long split coat lined in wine, a band over her
// eyes, white hair tied high and down to her calves. She stands inside a crescent blade as tall as she is and never lifts it: it moves when
// she moves a hand. Dark, with a few hard lights; every fold and lock is placed by hand, then pushed about by chains that lag behind her.
//
// Pose channels over cast.js's: la / ra which way the far / near hand points, lf / rf its fingers folded (0 .. 1), cl the coat blown back, jy
// the whole body off the floor (the view's), ey her eyes open, and the blade: mn it is with her (else it is loose: saint-fx.js), mx my its middle
// from her feet, mo the way it opens (degrees, in her facing), mr its size, mt and mq how it is cut (saiMoonPix), ms turned on its upright
// axis (1 flat to us, 0 edge on), mf drawn in front of her, gl a light running along its edge (0 .. 1), dk its light lent out (saint-halo.js). ey her eyes uncovered, es closed; m2 a second blade round the first, m3 which way it opens. T a slow clock for the light.

const SAK = { hip: 41, sh: 19, sw: 5, thigh: 19.6, shin: 19.6, arm: 12.4, headUp: 35 }, SAI_R = 45;
SAK.ramps = {
  night: ['#05060f', '#0d1022', '#1c2244', '#5a669c'], nightF: ['#03040a', '#080a17', '#11152c', '#2c345c'], black: ['#040408', '#0b0b13', '#191a28', '#4c5070'], blackF: ['#030306', '#07070d', '#10111b', '#282b40'],
  wine: ['#1e0716', '#4a1230', '#8e2f4c', '#e27a80'], bone: ['#4c323c', '#9a6f70', '#e2bfa4', '#fff6e0'], gold: ['#4a3028', '#96683e', '#e0b46c', '#fff0c0'], moon: ['#57455a', '#ab9298', '#eddcc4', '#fffbea'], moonD: ['#0d0b18', '#1d1a2e', '#2e2942', '#a08c98'],
  hair: ['#5c4c60', '#a4939c', '#dccfc8', '#fffaf2'], hairF: ['#352c3e', '#6a5c6c', '#a0919a', '#cdbfbc'], skin: ['#5a4456', '#a98c98', '#ecd9d2', '#fff6f0'],
};
SAK.pal = { 1: '#5c4c60', 2: '#8b7a88', 3: '#b8a8ac', 4: '#dccfc8', 5: '#fffaf2', a: '#5a4456', s: '#a98c98', S: '#ecd9d2', T: '#fff6f0', e: '#120a18', i: '#e8ae50', G: '#fff3c8', k: '#7a2440', K: '#4a1230', b: '#0b0b13', B: '#191a28' };
const SAG = { w: PK('#fffbea'), c: PK('#ffe4b4'), g: PK('#e0a860'), d: PK('#7a4c38') };
SAK.head = [
  '......2332......', '....23444432....', '...2344554443...', '..234554455443..', '..23544SS54454..', '.23454SSSSS444..', '.2345SSSSSSS44..', '.234SSSSSSSS44..',
  '.23bbBbbbBbbb4..', '.23bBBBbbBBBb...', '..2.sSSSTSSS....', '..2.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......'];
SAK.shut = SAK.head.slice(); SAK.shut[8] = '.2345SSSSSSS4...'; SAK.shut[9] = '.23.eeeSeee.....';          // (the band off, her eyes still closed)
SAK.open = SAK.head.slice(); SAK.open[8] = '.234eeeSSeee4...'; SAK.open[9] = '.23.iGsSSiGs....';

// ---------------------------------------------------------------- parts
const saiMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), saiOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
const saiPt = (P, t) => { const k = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), f = k - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], q = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); return { x: q(a.x, b.x, c.x, d.x), y: q(a.y, b.y, c.y, d.y) }; };
function saiOnHead(G, tip, x, y) { const a = Math.round(tip / 8) * 8 * D2R, dx = x - 8, dy = y - 16; return { x: G.headX + 8 + dx * Math.cos(a) - dy * Math.sin(a), y: G.headY + 16 + dx * Math.sin(a) + dy * Math.cos(a) }; }
// cloth between its back edge A and its front edge B, flat and dark, the folds given one by one: [u at the top, u at the bottom, v0, v1,
// tone, how wide]. o.pts: the bottom edge torn into that many points, o.deep deep
function saiCloth(A, B, W, folds = [], o = {}) {
  const len = P => P.reduce((s, q, i) => i ? s + Math.hypot(q.x - P[i - 1].x, q.y - P[i - 1].y) : 0, 0), M = Math.ceil(Math.max(len(A), len(B)) * 2.4), SW = PR.SW; prPart();
  // (2026-12-30: the same dots, found faster. Where a fold runs and how wide it is there is one sum for the whole row, and only the end of the cloth can be torn)
  const col = PR.col, id = PR.id, cur = PR.cur, w = PR.w, h = PR.h, X0 = PR.ox, Y0 = PR.oy, D = o.deep || 0.2, ph = o.ph || 0, F = SAI_F; let nf = 0;
  for (let j = 0; j <= M; j++) {
    const v = j / M, a = saiPt(A, v), b = saiPt(B, v), wd = Math.hypot(b.x - a.x, b.y - a.y), N = Math.ceil(wd * 2.4) + 1, torn = o.pts && v > 1 - D; nf = 0;
    for (const [u0, u1, v0, v1, tone, w1] of folds) { if (v < v0 || v > v1) continue; const q = (v - v0) / (v1 - v0); F[nf++] = lerp(u0, u1, v); F[nf++] = (w1 || 1) * Math.sin(Math.PI * Math.pow(q, 0.7)) * 0.5 + 0.25; F[nf++] = tone; }
    for (let i = 0; i <= N; i++) {
      const u = i / N; if (torn) { const k = u * o.pts + ph, f = Math.abs(k - Math.floor(k) - 0.5) * 2; if (v > 1 - D * (0.6 + 0.4 * hash2(Math.floor(k), 5, o.pts)) * Math.pow(f, 0.8)) continue; }
      const x = Math.floor(lerp(a.x, b.x, u) - X0), y = Math.floor(lerp(a.y, b.y, u) - Y0); if (x < 0 || y < 0 || x >= w || y >= h) continue;
      let t = u < 0.22 ? 0 : 1; for (let z = 0; z < nf; z += 3) if (Math.abs(u - F[z]) * wd < F[z + 1]) t = F[z + 2];
      const p = y * SW + x; col[p] = t === 3 ? W.h : t === 2 ? W.l : t === 1 ? W.m : W.d; id[p] = cur;
    }
  }
}
const SAI_F = [];
// one lock of hair along P: dark on its under side, one long light on the other
function saiLock(P, w, R, o = {}) {
  const n = 24, pt = t => saiPt(P, t), side = t => { const a = pt(Math.max(0, t - 0.03)), b = pt(Math.min(1, t + 0.03)), d = Math.atan2(b.y - a.y, b.x - a.x); return [-Math.sin(d), Math.cos(d)]; };
  const W = t => Math.max(0.35, w * Math.min(1, 0.6 + t * 2) * Math.pow(1 - t, o.p || 0.6));
  prPart(); const L = [], Q = []; for (let i = 0; i <= n; i++) { const t = i / n, q = pt(t), [a, b] = side(t), h = W(t); L.push({ x: q.x + a * h, y: q.y + b * h }); Q.unshift({ x: q.x - a * h, y: q.y - b * h }); }
  prPoly([...L, ...Q], { d: R.m, m: R.l, l: R.l, h: R.l, sep: R.d }, 0.2);
  const run = (k, t0, t1, c) => { let a = null; for (let i = 0; i <= n; i++) { const t = lerp(t0, t1, i / n), q = pt(t), [x, y] = side(t), b = { x: q.x + x * W(t) * k, y: q.y + y * W(t) * k }; if (a) prLine(a, b, c, true); a = b; } };
  run(0.75, 0.04, 0.92, R.m); if (w > 2) run(0.25, 0.2, 0.8, R.m); run(-0.55, 0.05, 0.6, R.h); if (w > 2.6) run(-0.2, 0.3, 0.75, R.h); prLine(pt(0.9), pt(1), R.m, true);
}
const saiBlow = (a, dir, len, bend, sway = 0, n = 8) => { const P = []; let x = a.x, y = a.y; for (let i = 0; i <= n; i++) { P.push({ x, y }); const d = (dir + bend * (i / n) + sway * Math.sin(i * 1.15)) * D2R; x += Math.cos(d) * len / n; y += Math.sin(d) * len / n; } return P; };
// The moonblade: a disc of radius r with another cut out of it, mq its size (of r) and mt how far it is slid toward the way it opens. sx, sy: seen
// from the side (1 flat to us). saiGap: half of how wide it stands open, in degrees
const saiGap = (mt, mq) => { const k = (1 - mq * mq + mt * mt) / (2 * Math.max(0.001, mt)); return k >= 1 ? 0 : Math.acos(clamp(k, -1, 1)) / D2R; };
function saiMoonPix(c, M, R) {
  const a = M.open * D2R, r = M.r, sx = Math.max(0.05, M.sx == null ? 1 : M.sx), sy = Math.max(0.05, M.sy == null ? 1 : M.sy), kx = Math.cos(a) * r * M.mt, ky = Math.sin(a) * r * M.mt, q = r * M.mq, [x0, y0, x1, y1] = prBox(c.x - r * sx - 1, c.y - r * sy - 1, c.x + r * sx + 1, c.y + r * sy + 1), e1 = 1.2 / Math.max(0.3, Math.min(sx, sy)); prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = (x + 0.5 + PR.ox - c.x) / sx, Y = (y + 0.5 + PR.oy - c.y) / sy, d = Math.hypot(X, Y); if (d > r) continue; const e = Math.hypot(X - kx, Y - ky); if (e < q) continue;
    const th = e - q, full = r - d + th, m = th / Math.max(0.1, full), up = (-X * 0.5 - Y * 0.86) / r;          // (m: 0 at the inner edge, 1 at the outer)
    let t = m > 0.5 ? (up > -0.35 ? 2 : 1) : (up > 0.35 ? 1 : 0); if (full > 6 && Math.abs(m - 0.5) < 0.09) t = 0; if (r - d < e1) t = 3; else if (th < 1 && full > 4) t = 1; prPut(y * PR.SW + x, R, t);
  }
}
// a point of its outer edge, deg degrees round it
const saiRim = (c, M, deg, k = 1) => ({ x: c.x + Math.cos(deg * D2R) * M.r * k * (M.sx == null ? 1 : M.sx), y: c.y + Math.sin(deg * D2R) * M.r * k * (M.sy == null ? 1 : M.sy) });
function saiArm(s, e, h, r, W, R) { prPart(); prCap(s, e, r, r - 0.4, W); prPart(); prCap(e, h, r - 0.4, r - 1.1, W); prLine(saiOff(s, 0, -r * 0.6), saiOff(e, 0, -r * 0.5), W.h, true); prLine(saiOff(e, 0, -r * 0.5), saiOff(h, 0, -0.6), W.l, true); const q = castAt(saiMix(e, h, 0.82), Math.atan2(h.y - e.y, h.x - e.x) / D2R), z = r - 0.6; prPart(); prNoRim(); prLine(q(0, -z), q(0, z), R.gold.l); prDot(q(0, -z * 0.4), R.gold.h); }
// a hand: four long fingers fanned about an, folding toward the palm as f goes to 1
function saiHand(h, an, f, R, sd = 1) { const C = { d: R.skin.m, m: R.skin.l, l: R.skin.l, h: R.skin.h, sep: R.skin.d }; prPart(); prEll(h, 1.4, 1.3, C); for (const [o, l] of [[-24, 5.2], [-5, 5.8], [14, 5.2], [44, 3.6]]) { const q = castAt(h, an + o * sd), L = l * (1 - 0.35 * f), z = castAt(q(L * 0.5), an + o * sd + (14 + 120 * f) * sd); prPart(); prNoRim(); prLine(q(1), q(L * 0.5), R.skin.l); prLine(q(L * 0.5), z(L * 0.5), R.skin.h); } }

// ---------------------------------------------------------------- where everything is for a pose
function saiRig(p) {
  const G = castRig(SAK, p), x = G.lean, y = G.hipY, L = SAK.arm, X = x * 0.8; G.x = x; G.y = y;
  G.sR = { x: X - SAK.sw, y: y - SAK.sh }; G.sL = { x: X + SAK.sw * 0.9, y: y - SAK.sh + 0.6 }; const rch = (S, H) => { const d = Math.hypot(H.x - S.x, H.y - S.y), m = 2 * L - 0.4; if (d > m) { H.x = S.x + (H.x - S.x) * m / d; H.y = S.y + (H.y - S.y) * m / d; } }; rch(G.sR, G.hand); rch(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, L, L); G.elL = bwElbow(G.sL, G.handL, L, L, 0.4); if (p.el > 0.02) { const o = (S, H, s) => { const m = saiMix(S, H, 0.5), d = Math.hypot(H.x - S.x, H.y - S.y) || 1, h = Math.sqrt(Math.max(0, L * L - d * d / 4)); return { x: m.x + s * Math.abs(H.y - S.y) / d * h, y: m.y + h * 0.3 }; }; G.elR = saiMix(G.elR, o(G.sR, G.hand, -1), p.el); G.elL = saiMix(G.elL, o(G.sL, G.handL, 1), p.el); }          // (el: both arms held out, elbows to the sides)
  if (p.kn > 0.02) { const b = G.back, K = { x: b.H.x - 2, y: Math.min(-3, b.H.y + SAK.thigh) }; b.K = saiMix(b.K, K, p.kn); b.F = saiMix(b.F, { x: K.x - 18, y: -3 }, p.kn); }          // (kn: down on the far knee)
  G.moon = { x: p.mx, y: p.my }; G.M = { r: p.mr, open: p.mo, mt: p.mt, mq: p.mq, sx: p.ms }; G.face = saiOnHead(G, p.tip, 9, 9); G.knot = saiOnHead(G, p.tip, 2.6, 4); return G;
}

// ---------------------------------------------------------------- cloth and hair: the drawn shape, pushed about by the chains
const SAI_REST = {};
function saiChains(p, G) {
  const c = p.cl * 5, f = clamp((p.jy || 0) / 40, 0, 1), w = 3 + Math.min(10, Math.abs(p.cl)) * 0.6, X = G.x * 0.5;
  return {
    k0: { at: { x: X + 1, y: G.y - 6 }, dir: 95 + c * 0.8, n: 7, seg: 7, droop: 0.2, K: 14, Z: 0.34, wave: w * 0.6, wf: 1.7, front: 22 },
    k1: { at: { x: X - 7, y: G.y - 7 }, dir: 114 + c + f * 16, n: 8, seg: 7, droop: 0.12, K: 10, Z: 0.28, wave: w, wf: 1.5, front: 12 },
    hr: { at: { x: G.knot.x, y: G.knot.y }, dir: 146 + c * 0.8 + f * 18, n: 10, seg: 7.6, droop: 0.55, K: 9, Z: 0.24, wave: w * 1.4, wf: 1.3, front: 14 },
  };
}
function saiSway(C, name, k, sg) { const R = SAI_REST[name], P = C && C[name]; if (!P) return { x: 0, y: 0 }; const z = clamp(k, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), u = z - i, a = P[i], b = P[i + 1], c = R[i], d = R[i + 1], L = (name === 'hr' ? 34 : 24) * k + 1; let y = lerp(a.y, b.y, u) - P[0].y - (lerp(c.y, d.y, u) - R[0].y); if (y < 0) y = -L * (1 - Math.exp(y / L)); return { x: sg * (lerp(a.x, b.x, u) - P[0].x - (lerp(c.x, d.x, u) - R[0].x)), y }; }
function saiDraw(p, st, o = {}) {
  castRamps(SAK); const R = SAK.R, ch = SAK.ch, G = saiRig(p), x = G.x, y = G.y, C = o.cloth || null, sg = p.fl > 0.5 ? 1 : -1, k = clamp((p.jy || 0) / 24, 0, 1), hd = (a, b) => saiOnHead(G, p.tip, a, b), H = G.hand, L = G.handL; prBegin(-150, -190, 150, 60);
  if (C && !SAI_REST.k0) Object.assign(SAI_REST, clothRest(saiChains(SAI_POSES.idle, saiRig(SAI_POSES.idle))));
  const lim = q => { const m = (p.jy || 0) - 1; if (q.y > m && !p.air) q.y = m; return q; }, sw = (n, t, w = 1) => { const s = saiSway(C, n, t, sg); return { x: s.x * w, y: s.y * w }; };
  // a piece of the coat: its points from the hips, each pushed by a chain as far down it as it hangs
  const hang = (P, n, w = 1) => P.map(([a, b]) => { const s = b < -2 ? { x: 0, y: 0 } : sw(n, (b + 6) / 46, w); return lim({ x: x * (b < 0 ? 0.6 : 0.4) + a + s.x, y: y + b + s.y }); }), f = P => P.map(([a, b]) => ({ x: x * 0.8 + a, y: y + b }));
  const moon = () => { if (p.m2 > 0.02) saiMoonPix(G.moon, { r: p.mr + 2 + 8 * p.m2, open: p.m3, mt: 0.045, mq: 0.988, sx: p.ms }, p.dk > 0.5 ? R.moonD : R.gold); saiMoonPix(G.moon, G.M, p.dk > 0.5 ? R.moonD : R.moon); if (p.gl > 0.01 && p.gl < 0.99) { const g = saiGap(p.mt, p.mq), a = p.mo + g + (360 - 2 * g) * p.gl, q = saiRim(G.moon, G.M, a, 0.985); prPart(); prNoRim(); for (const [i, j, c] of [[0, 0, SAG.w], [1, 0, SAG.c], [-1, 0, SAG.c], [0, 1, SAG.c], [0, -1, SAG.c], [2, 0, SAG.g], [-2, 0, SAG.g], [0, 2, SAG.g], [0, -2, SAG.g]]) prDot(saiOff(q, i, j), c); } };
  if (p.mn > 0.5 && p.mf < 0.5) moon();
  // the tail of hair: tied high, four long blades of it
  { prPart(); prEll(G.knot, 2.6, 2.2, R.gold); const T = saiOff(G.knot, -2, 0); for (const [d, l, w, b, s, A] of [[150, 66, 3.2, -64, 8, R.hairF], [140, 76, 3.6, -50, 7, R.hairF], [160, 58, 2.8, -70, 9, R.hair], [146, 70, 3.2, -56, 8, R.hair]]) { const P = saiBlow(T, d + (w < 3 ? 2 : 0), l, b, s, 10), n = P.length - 1; saiLock(P.map((q, i) => { const z = sw('hr', i / n); return lim(saiOff(q, z.x * (0.9 + 0.05 * w), z.y)); }), w, A); } }
  // the coat behind her: long, split, its tails cut to points, wine inside
  saiCloth(hang([[-5, -6], [-9, 8], [-15 - k * 6, 24], [-24 - k * 12, 39 - k * 4]], 'k1'), hang([[4, -6], [3, 10], [1 - k * 3, 26], [-2 - k * 8, 38 + k * 4]], 'k0'), R.wine, [[0.6, 0.6, 0.2, 1, 2, 2]], { pts: 3, deep: 0.3 });
  saiCloth(hang([[-6, -8], [-10, 8], [-17 - k * 6, 23], [-27 - k * 14, 36 - k * 6]], 'k1'), hang([[2, -8], [0, 10], [-5 - k * 3, 25], [-9 - k * 9, 37]], 'k1', 0.8), R.blackF, [[0.6, 0.7, 0.15, 0.95, 2, 1.8], [0.36, 0.3, 0.4, 1, 2, 1.2]], { pts: 3, deep: 0.26 });
  // the legs: long, narrow, black to the hip, steel shins with a bone edge
  for (const [A, W, up] of [[G.back, R.blackF, p.fby], [G.front, R.black, p.ffy]]) {
    prPart(); prCap(A.H, A.K, 3, 2.2, W); prLine(saiOff(A.H, 1.2, 2), saiOff(A.K, 1, -2), W.h, true); prPart(); prCap(A.K, A.F, 2.3, 1.3, W); prLine(saiOff(A.K, 1.4, 0), saiOff(A.F, 0.9, -1), W === R.black ? R.bone.l : W.h, true);
    const sh = Math.atan2(A.F.y - A.K.y, A.F.x - A.K.x) / D2R, kn = castAt(A.K, sh); prPart(); prPoly([kn(2, 1.8), kn(-6, -1), kn(1, -3)], R.nightF, 0.4); prLine(kn(-6, -1), kn(1, -3), W === R.black ? R.bone.h : W.h, true);
    const fly = up > 2.5 || k > 0.5 && A.F.y < -4 + (p.jy || 0) * 0, an = fly ? lerp(12, sh, clamp(up / 8 + k * 0.6, 0.55, 1)) : 12, tp = castAt(A.F, an); prPart(); prCap(saiOff(A.F, 0, 0.4), tp(6.4), 1.4, 0.5, W); if (!fly) prLine(saiOff(A.F, -1, 0.6), saiOff(A.F, -1.4, 1.6), W.l, true);
  }
  // the coat in front: closed to the hip, then one long panel over the near leg
  saiCloth(hang([[-5.4, -6], [-8, 6], [-11 - k * 4, 18], [-14 - k * 7, 31]], 'k1', 0.8), hang([[1.6, -6], [1, 6], [-1 - k * 4, 16], [-5 - k * 6, 26]], 'k0', 0.9), R.black, [[0.8, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
  prPart(); prPoly(f([[-5.8, -18], [-2.4, -21], [2.8, -21], [5.6, -18], [4, -10], [3, -6], [4.4, 0], [-5.4, 0], [-4, -6], [-4.6, -10]]), R.black, 0.5);
  const g = (a, b) => f([[a, b]])[0]; prLine(g(1.6, -21), g(1, 0), R.bone.h, true); for (const q of [-18, -14.5, -11]) prDot(g(2.6, q), SAG.g); prLine(g(-4.4, -17), g(-3.4, -8), R.black.h, true); prLine(g(4.6, -17), g(3.4, -10), R.black.l, true); prPart(); prCap(g(-4.4, -5), g(3.8, -5), 1, 1, R.wine); prDot(g(1, -5), SAG.w);
  saiArm(G.sL, G.elL, L, 2.2, R.blackF, R); saiHand(L, p.la, p.lf, R, p.ls >= 0 ? 1 : -1);
  // the half cape on the near shoulder, with one long point
  const cp = (a, b, i) => { const s = sw('k1', Math.max(0, b / 46), 0.7); return lim({ x: G.sR.x + a + s.x, y: G.sR.y + b + s.y }); };
  saiCloth([cp(-3, -1), cp(-8, 10), cp(-12 - k * 6, 24), cp(-18 - k * 10, 38 - k * 8)], [cp(4, -2), cp(1, 9), cp(-6 - k * 5, 22), cp(-17 - k * 10, 38 - k * 8)], R.night, [[0.7, 0.7, 0.05, 0.9, 3, 0.9], [0.45, 0.5, 0.1, 0.9, 2, 2]]);
  { const s = (a, b) => saiOff(G.sR, a, b); prPart(); prPoly([s(-4.4, 2), s(-5.4, -2.4), s(-1, -4.4), s(4, -2), s(2, 2)], R.bone, 0.7); prLine(s(-5, -2), s(-1, -4), SAG.w, true); }
  saiArm(G.sR, G.elR, H, 2.2, R.black, R); saiHand(H, p.ra, p.rf, R, p.rs >= 0 ? 1 : -1);
  { const a = (u, v) => saiOff(G.sR, u, v), b = (u, v) => saiOff(G.sL, u, v); prPart(); prPoly([a(0.6, -1), a(1.4, -7), a(5, -3), b(-1.6, -2.6), b(1, -6.4), b(0.6, 0)], R.black, 0.4); prLine(a(1.4, -7), a(5, -3), R.bone.l, true); prLine(b(-1.6, -2.6), b(1, -6.4), R.bone.l, true); }
  prPart(); prArtRot(p.ey > 0.5 ? (p.es > 0.5 ? SAK.shut : SAK.open) : SAK.head, ch, G.headX, G.headY, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  if (p.ey < 0.5) { prPart(); prNoRim(); prLine(hd(2.6, 8.2), hd(13, 8.2), R.gold.l); const e = hd(1.4, 9); for (const [d, l] of [[160, 16], [140, 20]]) { const P = saiBlow(e, d, l, -50, 10); let a = e; for (let i = 1; i <= 10; i++) { const s = sw('hr', i / 16, 1.1), b = saiOff(saiPt(P, i / 10), s.x, s.y); prLine(a, b, i < 4 ? R.gold.l : R.black.h); a = b; } } }
  else if (p.es < 0.5) { const e = hd(10.6, 9.6); for (let d = 1; d < 9; d++) prDot(saiOff(e, d * 0.5 - d, -d * 0.5), d < 4 ? SAG.c : SAG.d); }
  { const s = sw('hr', 0.3, 0.4); saiLock([hd(8, 1.6), hd(4.4, 4), hd(2.8, 8), hd(3, 12), saiOff(hd(4, 17), s.x, 0)], 1.5, R.hair); saiLock([hd(9, 1.6), hd(12, 4), hd(13.2, 8), saiOff(hd(12.8, 13), s.x * 0.6, 0)], 1.1, R.hair); }
  if (p.mn > 0.5 && p.mf >= 0.5) moon();
  sprKeep(st, true, o.tint, '#ffe4b4');
}

// ---------------------------------------------------------------- poses
const SAI_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 7, fb: -5, lean: -1, tip: 4, rHx: -8, rHy: -37, lHx: 14, lHy: -49, ra: 92, la: 6, rf: 0.1, lf: 0.1, rs: 1, ls: 1, el: 0, kn: 0, cl: 0, jy: 0, ey: 0, mn: 1, mx: 2, my: -45, mo: -24, mr: SAI_R, mt: 0.26, mq: 0.96, ms: 1, mf: 0, gl: 0, dk: 0, es: 0, m2: 0, m3: 0, T: 0 });
const SAI_POSES = (function () {
  const A = (...o) => Object.assign({}, SAI_BASE, ...o), P = { idle: A() }; P.home = P.idle; P.guard = P.idle; const off = { mn: 0 };
  // it is back behind her, but only as a line: it fills as she stands there
  P.wax = A({ mt: 0.03, mq: 0.998, mo: -24 });
  // MOONWHEEL. A hand back for the rim, a foot up on it, and she is the spokes of it. Then off, one knee bent, an arm out, the blade still turning
  P.whR = A({ lHx: -12, lHy: -78, la: -120, rHx: -14, rHy: -60, ra: -140, lean: -4, tip: -8, mo: -70, drop: 2 }); P.whC = A({ drop: 12, lean: 4, tip: 14, ff: 9, fb: -10, lHx: 12, lHy: -62, la: -60, rHx: -14, rHy: -50, ra: -150, mo: -140, cl: -2 });
  P.whS = A({ drop: 4, lean: 0, tip: 4, ff: 21, fb: -21, ffy: 3, fby: 3, lHx: 25, lHy: -83, rHx: -25, rHy: -83, la: -50, ra: -130, lf: 0.8, rf: 0.8, el: 0.6, mx: 0, my: -46, mr: 47, mt: 0.12, mq: 0.893, mo: -180, cl: 1 });
  P.whD = A({ drop: 15, lean: 7, tip: 12, ff: 15, fb: -13, lHx: 22, lHy: -52, la: -10, rHx: -20, rHy: -44, ra: 190, cl: -5, mo: -60 }); P.whE = A({ drop: 5, lean: 1, tip: -4, ff: 10, fb: -7, lHx: 19, lHy: -56, la: -30, cl: 2, mo: 4 });
  // CRADLE. A palm turned up; then the hand goes from side to side as if there were something asleep in it; then it shuts
  P.crO = A({ lHx: 17, lHy: -44, la: -8, tip: 8, lean: 0, cl: 1 }); P.crU = A(off, { lHx: 20, lHy: -52, la: -24, ls: -1, tip: 4, cl: 2 }); P.crA = A(off, { lHx: 16, lHy: -53, la: -70, ls: -1, tip: 10, lean: -3, drop: 1, rHx: -10, cl: -1 }); P.crB = A(off, { lHx: 23, lHy: -50, la: 10, ls: -1, tip: -4, lean: 2, drop: 1, cl: 2 });
  P.crH = A(off, { lHx: 15, lHy: -66, la: -84, ls: -1, lf: 0, tip: -2, lean: -3, cl: 1 }); P.crS = A(off, { lHx: 17, lHy: -60, la: -60, ls: -1, lf: 1, tip: 14, lean: 3, drop: 4, cl: 6 }); P.crL = A(off, { lHx: 20, lHy: -45, la: 30, lf: 0, tip: 10, lean: 1 });
  // YOUR SHADOW. The arm up and over, as if hanging it there. Then the coat held clear with both hands, one foot put out, and down
  P.sdR = A({ lHx: 15, lHy: -52, la: -30, tip: 12, drop: 4, lean: 2 }); P.sdU = A(off, { lHx: 13, lHy: -84, la: -86, rHx: -14, rHy: -40, ra: 110, tip: -10, lean: -3, cl: 4 }); P.sdW = A(off, { lHx: 24, lHy: -68, la: -20, tip: -2, lean: 1, cl: 2 });
  const coat = { rHx: -17, rHy: -40, ra: 130, rf: 0.8, lHx: 13, lHy: -38, la: 60, lf: 0.8 }; P.sdC = A(off, coat, { tip: 16, lean: -2, ff: 6, cl: 1 }); P.sdF = A(off, coat, { tip: 18, lean: -5, ff: 25, ffy: 7, fb: -5, drop: 1, cl: 1 }); P.sdH = A(off, coat, { tip: 20, lean: -5, ff: 27, ffy: 10, fb: -6, drop: 1, cl: 0 });
  P.sdD = A(off, coat, { tip: 22, lean: 3, ff: 21, ffy: 0, fb: -9, drop: 5, cl: 3 }); P.sdT = A(off, coat, { tip: 4, lean: 4, ff: 21, fb: -9, drop: 6, cl: 10 });
  // STILL WATER. Down on one knee, two fingers to the floor; then standing, her head on one side, listening to it go round
  P.waK = A({ kn: 1, drop: 24, lean: 18, tip: 18, ff: 15, fb: -16, lHx: 33, lHy: -17, la: 62, rHx: -2, rHy: -32, ra: 120, cl: -3 }); P.waT = A({ kn: 1, drop: 25, lean: 19, tip: 22, ff: 15, fb: -16, lHx: 34, lHy: -15, la: 70, rHx: -2, rHy: -30, ra: 120, cl: 2 });
  P.waL = A(off, { tip: 16, lean: -1, lHx: 15, lHy: -44, la: 30, cl: 0 }); P.waG = A(off, { tip: 20, lean: 1, drop: 3, lHx: 19, lHy: -40, la: 60, lf: 0.2 }); P.waF = A(off, { tip: -6, lean: -3, lHx: 18, lHy: -70, la: -70, lf: 0, cl: 5 });
  return P;
})();
const SAI_IDLE = { b: 1.05 };
ART.saint = {
  rest: 'idle', mirror: true, poses: SAI_POSES, mass: 1.4, stepSfx: 'saiStep', noSwing: true, hz: 60, hitY: 36, hitX: 6, front: 8, tall: 84, wide: 56, face: { x: 2, y: -66 },
  shoulder: p => ({ x: p.lHx, y: p.lHy }), cloth: p => saiChains(p, saiRig(p)), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 12, cl: p.cl - 4 }), draw: saiDraw,
  // Standing: one slow breath, her hair a little behind it, the blade turning a few degrees and back as if it floated. Now and then a light runs
  // the length of its edge, and the fingers of her open hand go one after another, playing something nobody else can hear
  idle(p, t, id, ctx) {
    const q = Math.floor(t * 12) / 12; p.drop += 0.5 + 0.5 * Math.sin(q * SAI_IDLE.b + 0.6); p.tip += 2 * Math.sin(q * 0.5); p.mo += 4 * Math.sin(t * 0.6); p.my += 1.6 * Math.sin(t * 0.9 + 1); p.cl += 1.3 * Math.sin(t * 0.55);
    const T = t % 10, b = castBump(T, 5.2, 8, 0.6, 0.6); p.lHy -= 3 * b; p.la -= 14 * b - 7 * b * Math.sin(t * 6); p.lf += 0.18 * b * (1 + Math.sin(t * 7)); p.tip += 5 * b; if (T > 1.6 && T < 3) p.gl = (T - 1.6) / 1.4;
    if (ctx && ctx.aimed) { p.tip += 8; p.lean += 1; p.mo += 10; p.lHx += 2; }          // (she cannot see them: she turns an ear)
  },
  state(v, p, t, a) {
    const u = v.u, me = a && a.actor === u; p.T = Math.floor(t * 12) / 12; if (typeof saiState === 'function') saiState(v, p, t, me ? a : null);
  },
  glowOf(v, t, out) { const p = v.p; if (!p || p.mx == null || p.mn < 0.5) return; const s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha; out.push({ x: v.x + s * (p.mx - 10), y: v.y + (v.lift || 0) + p.my, r: 72, col: [255, 226, 180], a: 0.17 * al }); },
};
smoothArt(ART.saint, { lag: { cl: 0.14 }, hold: { tip: 0.6, lean: 0.3 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.saint = { slant: 0.1, line: '#1a0d18', drop: '#3a1a28', fill: ['#ffffff', '#fffbea', '#ffe4b4', '#e0a860', '#96683e'] };
