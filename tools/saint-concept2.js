'use strict';
// THE SAINT, round two (plan 49, step 1). On the first three (tools/saint-concept.js: pale striped robes) the user said: "can you
// try some new designs, less.. bad looking? lol". The picture she was picked from was nearly black with a few sharp lights, and
// the redraw had made her pale, striped and bell-shaped. So now: dark and slim, every fold and every lock placed by hand, no
// texture, and the moon a blade of bone and gold with a cutting edge.
//  stA · THE NIGHT ROBE: the picked picture without his wing and sword; heavier sleeves, a longer thinner moon.
//  stB · THE MOONBLADE: long coat, long legs, a band over her eyes; she stands inside a crescent blade as tall as she is.
//  stC · THE HORNED MOON: the crescent on her head like horns, black lace hanging from its points, white hair cut straight.
// Needs saint-concept.js first (snPt, snMotes, snGlint).
const ST_RAW = {
  night: ['#05060f', '#0d1022', '#1c2244', '#5a669c'], nightF: ['#03040a', '#080a17', '#11152c', '#2c345c'], black: ['#040408', '#0b0b13', '#191a28', '#4c5070'], blackF: ['#030306', '#07070d', '#10111b', '#282b40'],
  wine: ['#1e0716', '#4a1230', '#8e2f4c', '#e27a80'], bone: ['#4c323c', '#9a6f70', '#e2bfa4', '#fff6e0'], gold: ['#4a3028', '#96683e', '#e0b46c', '#fff0c0'],
  moon: ['#57455a', '#ab9298', '#eddcc4', '#fffbea'],
  hair: ['#5c4c60', '#a4939c', '#dccfc8', '#fffaf2'], hairF: ['#352c3e', '#6a5c6c', '#a0919a', '#cdbfbc'], skin: ['#5a4456', '#a98c98', '#ecd9d2', '#fff6f0'], lace: ['#0a0a16', '#15172c', '#2a2e50', '#626a9a'],
};
const ST_PAL = { 1: '#5c4c60', 2: '#8b7a88', 3: '#b8a8ac', 4: '#dccfc8', 5: '#fffaf2', a: '#5a4456', s: '#a98c98', S: '#ecd9d2', T: '#fff6f0', e: '#120a18', i: '#e8ae50', G: '#fff3c8', k: '#7a2440', K: '#4a1230', b: '#0b0b13', B: '#191a28', g: '#e0b46c', l: '#8b7a88' };
const STG = { w: PK('#fffbea'), c: PK('#ffe4b4'), g: PK('#e0a860'), d: PK('#7a4c38') };

// cloth between two curves A (its back edge) and B (its front edge), flat and dark; the folds are given one by one:
// [u at the top, u at the bottom, v0, v1, tone, how wide in the middle]. pts: the bottom edge torn into points
function stCloth(A, B, W, folds = [], o = {}) {
  const len = P => P.reduce((s, q, i) => i ? s + Math.hypot(q.x - P[i - 1].x, q.y - P[i - 1].y) : 0, 0), M = Math.ceil(Math.max(len(A), len(B)) * 2.4), SW = PR.SW; prPart();
  for (let j = 0; j <= M; j++) {
    const v = j / M, a = snPt(A, v), b = snPt(B, v), wd = Math.hypot(b.x - a.x, b.y - a.y), N = Math.ceil(wd * 2.4) + 1;
    for (let i = 0; i <= N; i++) {
      const u = i / N; let cut = 0;
      if (o.pts) { const k = u * o.pts + (o.ph || 0), f = Math.abs(k - Math.floor(k) - 0.5) * 2; cut = (o.deep || 0.2) * (0.6 + 0.4 * hash2(Math.floor(k), 5, o.pts)) * Math.pow(f, 0.8); if (v > 1 - cut) continue; }
      const x = Math.floor(lerp(a.x, b.x, u) - PR.ox), y = Math.floor(lerp(a.y, b.y, u) - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue;
      let t = u < 0.22 ? 0 : u > 0.9 ? 1 : 1;
      for (const [u0, u1, v0, v1, tone, w] of folds) { if (v < v0 || v > v1) continue; const q = (v - v0) / (v1 - v0), c = lerp(u0, u1, v), h = (w || 1) * Math.sin(Math.PI * Math.pow(q, 0.7)) * 0.5 + 0.25; if (Math.abs(u - c) * wd < h) t = tone; }
      prPut(y * SW + x, W, t);
      if (o.hem && v > 1 - cut - o.hem / (M / 2.4)) prPut(y * SW + x, o.hemR, v > 1 - cut - 1 / (M / 2.4) || o.hem < 1.5 ? 2 : 3);
    }
  }
}
// one lock along P: a clean blade of hair, dark on its under side, one long light on the other
function stLock(P, w, R, o = {}) {
  const n = 26, pt = t => snPt(P, t), side = t => { const a = pt(Math.max(0, t - 0.03)), b = pt(Math.min(1, t + 0.03)), d = Math.atan2(b.y - a.y, b.x - a.x); return [-Math.sin(d), Math.cos(d)]; };
  const W = t => Math.max(0.35, w * Math.min(1, 0.6 + t * 2) * Math.pow(1 - t, o.p || 0.6));
  prPart(); const L = [], Q = []; for (let i = 0; i <= n; i++) { const t = i / n, q = pt(t), [a, b] = side(t), h = W(t); L.push({ x: q.x + a * h, y: q.y + b * h }); Q.unshift({ x: q.x - a * h, y: q.y - b * h }); }
  prPoly([...L, ...Q], { d: R.m, m: R.l, l: R.l, h: R.l, sep: R.d }, 0.2);
  const run = (k, t0, t1, c) => { let a = null; for (let i = 0; i <= n; i++) { const t = lerp(t0, t1, i / n), q = pt(t), [x, y] = side(t), b = { x: q.x + x * W(t) * k, y: q.y + y * W(t) * k }; if (a) prLine(a, b, c, true); a = b; } };
  run(0.75, 0.04, 0.92, R.m); if (w > 2) run(0.25, 0.2, 0.8, R.m); run(-0.55, 0.05, 0.6, R.h); if (w > 2.6) run(-0.2, 0.3, 0.75, R.h); prLine(pt(0.9), pt(1), R.m, true);
}
const stBlow = (a, dir, len, bend, sway = 0) => { const P = [], n = 7; let x = a.x, y = a.y; for (let i = 0; i <= n; i++) { P.push({ x, y }); const d = (dir + bend * (i / n) + sway * Math.sin(i * 1.15)) * D2R; x += Math.cos(d) * len / n; y += Math.sin(d) * len / n; } return P; };
// the moon as a blade: r its size, q how much of it is cut away (near 1 = thin), open: where its points face
function stMoon(c, r, thin, open, R, o = {}) {
  const a = open * D2R, off = r * thin, k = { x: c.x + Math.cos(a) * off, y: c.y + Math.sin(a) * off }, q = r * (o.q || 0.97), [x0, y0, x1, y1] = prBox(c.x - r - 1, c.y - r - 1, c.x + r + 1, c.y + r + 1); prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, d = Math.hypot(X - c.x, Y - c.y), e = Math.hypot(X - k.x, Y - k.y); if (d > r || e < q) continue;
    const th = e - q, full = r - d + th, m = th / Math.max(0.1, full), up = (-(X - c.x) * 0.5 - (Y - c.y) * 0.86) / r;          // m: 0 at the inner edge, 1 at the outer
    let t = m > 0.5 ? (up > -0.35 ? 2 : 1) : (up > 0.35 ? 1 : 0); if (full > 6 && Math.abs(m - 0.5) < 0.09) t = 0;
    if (r - d < 1.2) t = 3; else if (th < 1 && full > 4) t = 1;
    prPut(y * PR.SW + x, R, t);
  }
}
const stBand = (a, b, k, r, R) => { const q = castAt(rbMix(a, b, k), Math.atan2(b.y - a.y, b.x - a.x) / D2R); prPart(); prNoRim(); prLine(q(0, -r), q(0, r), R.gold.l); prDot(q(0, -r * 0.4), R.gold.h); };
const stArm = (s, e, h, r, W, R, o = {}) => { prPart(); prCap(s, e, r, r - 0.4, W); prPart(); prCap(e, h, r - 0.4, r - 1.1, W); prLine(rbOff(s, 0, -r * 0.6), rbOff(e, 0, -r * 0.5), W.h, true); prLine(rbOff(e, 0, -r * 0.5), rbOff(h, 0, -0.6), W.l, true); if (o.cuff) stBand(e, h, 0.82, r - 0.6, R); };
function stHand(h, fs, R, W) { const C = W || { d: R.skin.m, m: R.skin.l, l: R.skin.l, h: R.skin.h, sep: R.skin.d }; prPart(); prEll(h, 1.4, 1.3, C); for (const [a, l, b] of fs) { const q = castAt(h, a), z = castAt(q(l * 0.5), a + (b || 0)); prPart(); prNoRim(); prLine(q(1), q(l * 0.5), W ? W.l : R.skin.l); prLine(q(l * 0.5), z(l * 0.5), W ? W.h : R.skin.h); } }
const stF = (x, y) => P => P.map(([a, b]) => ({ x: x + a, y: y + b }));
const STC = { hip: 40, sh: 19, sw: 5, thigh: 19.6, shin: 19.6, arm: 12.4, headUp: 35, pal: ST_PAL, ramps: ST_RAW };
const stOpen = (H, e, i) => H.map((r, j) => j === 9 && e ? e : j === 10 && i ? i : r);

// ---------------------------------------------------------------- A · the Night Robe
const STA = Object.assign({}, STC); STA.head = rbPad([
  '.....2332.......', '...23444432.....', '..2344554443....', '.234455545444...', '.234554445444...', '.23454SS44454...', '23445SSSSS445...', '2344SSSSSSS45...',
  '2344SSSSSSSS5...', '234eeeSSSeee4...', '234.sSSSTSSS....', '234.sSSSTTSS....', '.23.asSSSSS.....', '.23..asSkKs.....', '..2...asSs......', '......asa.......']);
const STA_OPEN = STA.head.slice(); STA_OPEN[8] = '2344eeeSSeee5...'; STA_OPEN[9] = '234.iGsSSiGs4...';
owLook('stA', 'The Night Robe', STA, {
  idle: { ff: 3, fb: -3, lean: 0, tip: 4, rHx: 3, rHy: -44, lHx: 19, lHy: -57, wa: 0 },
  act: { air: 30, ff: 3, fb: -3, lean: 0, tip: -6, rHx: -20, rHy: -62, lHx: 24, lHy: -64, wa: 0 },
}, { tall: 82, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -64 } }, (p, R, G, ch) => {
  if (p.air > 18) { G.elR = rbOff(G.sR, -11, -2); G.elL = rbOff(G.sL, 11, -2); }
  const fly = p.air > 18, y = G.hipY, f = stF(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), n = o(3, 6), H = G.hand, L = G.handL, c = o(6, 6);
  if (fly) { snMotes({ x: 0, y: y - 8 }, 44, 80, 66, 5); stMoon({ x: c.x - 2, y: c.y + 6 }, 60, 0.2, 90, R.moon, { q: 0.99 }); } else stMoon({ x: c.x - 2, y: c.y + 1 }, 23, 0.22, -20, R.moon);
  // hair: one long heavy fall down her back, four blades of it
  if (fly) for (const [d, l, w, b, R2] of [[100, 66, 3.4, 34, R.hairF], [88, 74, 3.6, 36, R.hairF], [114, 58, 3, 30, R.hair], [80, 70, 3.6, 40, R.hair]]) stLock(stBlow(n, d, l, b, 14), w, R2);
  else for (const [dx, d, l, w, R2] of [[-5, 99, 62, 3.2, R.hairF], [-2.4, 96, 66, 3.6, R.hairF], [-4, 93, 58, 3.4, R.hair], [-1, 92, 67, 3.2, R.hair]]) stLock(stBlow({ x: n.x + dx, y: n.y + 1 }, d, l, 6, 4), w, R2);
  // one sleeve: to the floor, open, lined in wine, its whole edge a line of bone
  const sleeve = (s, e, h, F, K, W, fl) => { stCloth([rbOff(e, 0, 1), ...K.map(q => rbOff(q, 2.4, -1))], [rbOff(h, 0, 1), ...F.map(q => rbOff(q, 0.4, 0))], R.wine, [[0.8, 0.8, 0.1, 0.9, 2, 2]]); prPart(); prChain([s, rbMix(s, e, 0.5), e], [2.5, 2.4, 2.8], W); prLine(rbOff(s, 0, -2), rbOff(e, 0, -2), W.l, true);
    const inn = F.map((q, i) => rbMix(q, K[i], i === F.length - 1 ? 0.1 : 0.42)); stCloth([rbOff(e, -1.4, -2.4), ...K], [rbOff(h, -0.4, -1.8), ...inn], W, fl || [[0.5, 0.45, 0.1, 0.95, 2, 1.6], [0.7, 0.75, 0.2, 0.9, 3, 0.8], [0.3, 0.2, 0.3, 1, 0, 1.4]]);
    let a = rbOff(h, -0.4, -1.8); for (let i = 0; i <= 18; i++) { const b = snPt([rbOff(h, -0.4, -1.8), ...inn], i / 18); prLine(a, b, i < 9 ? R.bone.h : R.bone.l, true); a = b; } const z = K[K.length - 1], z2 = inn[inn.length - 1]; prLine(z, z2, R.bone.l, true); };
  if (!fly) { sleeve(G.sL, G.elL, L, f([[21, 2], [18, 20], [21, 33]]), f([[9, 6], [8, 20], [11, 37]]), R.nightF); stHand(L, [[-98, 6, 8], [-84, 6.6, 6], [-66, 5.4, 10], [-24, 3.4, -30]], R); }
  // the gown: a narrow column, then a long train; wine under it, showing as one slash from the hip
  const D = fly ? 10 : 0;
  stCloth(f([[-4, -2], [-5, 14], [-9 - D, 28], [-29 - D * 1.6, 38 + D]]), f([[4, -2], [5, 14], [6, 28], [5 - D * 0.9, 38 + D * 1.6]]), R.wine, [[0.8, 0.9, 0.1, 1, 2, 2], [0.5, 0.5, 0.5, 1, 2, 1.5]], fly ? { pts: 3, deep: 0.16 } : { pts: 5, deep: 0.05 });
  stCloth(f([[-5, -4], [-6, 12], [-9 - D * 0.8, 25], [-24 - D * 1.5, 36 + D * 0.6]]), f([[2.6, -4], [2, 12], [-1, 25], [-4 - D * 0.6, 33 + D]]), R.night, [[0.62, 0.74, 0.12, 0.96, 2, 2], [0.78, 0.9, 0.05, 0.7, 3, 0.9], [0.42, 0.4, 0.3, 1, 0, 1.6], [0.3, 0.2, 0.45, 1, 2, 1.4]], fly ? { pts: 3, deep: 0.14, ph: 0.4 } : { hem: 1.2, hemR: R.bone });
  stCloth(f([[3.4, -4], [5, 12], [6.4, 26], [8 - D * 0.3, 36 + D]]), f([[5, -4], [7.4, 12], [10, 25], [13 - D * 0.3, 35 + D]]), R.nightF, [[0.5, 0.5, 0.1, 0.9, 2, 1]], fly ? { pts: 1, deep: 0.2 } : { hem: 1, hemR: R.bone });
  // the body: crossed at the throat, a wide wine sash knotted behind
  prPart(); prPoly(f([[-5.6, -18], [-2.4, -21], [2.8, -21], [5.4, -18], [3.8, -10], [3.6, -4], [-4.4, -4], [-4.2, -10]]), R.night, 0.5); prLine(f([[-3, -20.4]])[0], f([[3, -9]])[0], R.bone.h, true); prLine(f([[-4, -20]])[0], f([[2, -9]])[0], R.wine.l, true); prLine(f([[4, -20]])[0], f([[0.6, -14]])[0], R.bone.l, true); prLine(f([[-4.4, -17]])[0], f([[-3.4, -10]])[0], R.night.l, true);
  prPart(); prPoly(f([[-4.4, -9], [4, -9], [4, -3.2], [-4.8, -3.2]]), R.wine, 0.6); prLine(f([[-4.4, -9]])[0], f([[4, -9]])[0], R.bone.l, true); prDot(f([[1, -6]])[0], STG.w);
  // the collar, standing open behind the jaw
  for (const w of [1, -1]) { const s = w > 0 ? G.sL : G.sR; prPart(); prPoly([rbOff(s, -2.4 * w, 1), rbOff(s, 1.4 * w, 0), rbOff(s, 5.4 * w, -6.4), rbOff(s, 6 * w, -11), rbOff(s, 2 * w, -6)], R.night, 0.4); prLine(rbOff(s, 1.4 * w, 0), rbOff(s, 5.4 * w, -6.4), R.bone.l, true); prLine(rbOff(s, 5.4 * w, -6.4), rbOff(s, 6 * w, -11), R.bone.h, true); }
  rbHead(G, fly ? STA_OPEN : STA.head, ch, p.tip);
  { const a = o(3.4, 14), b = o(12, 11), k = fly ? 1 : 0; stLock([o(8, 2), o(3.6, 5), o(2.4, 10), a, rbOff(a, 0 - k * 3, 10), rbOff(a, 0.6 - k * 6, 22), rbOff(a, 0 - k * 12, 32 - k * 6)], 1.8, R.hair); stLock([o(9, 2), o(12.4, 5), o(12.8, 8), b, rbOff(b, 0.4, 8), rbOff(b, -0.6 - k * 3, 18)], 1.3, R.hair); prDot(o(8, 6), STG.g); prDot(o(8, 7), STG.w); }
  if (fly) {
    sleeve(G.sL, G.elL, L, [rbOff(L, 10, -8), rbOff(L, 30, 4), rbOff(L, 34, 30), rbOff(L, 56, 50)], [rbOff(L, 2, 12), rbOff(L, 14, 22), rbOff(L, 14, 42), rbOff(L, 30, 66)], R.nightF); stHand(L, [[-30, 5, -20], [-52, 5.6, -10], [-74, 5, 0], [10, 3.4, 0]], R);
    sleeve(G.sR, G.elR, H, [rbOff(H, -10, -6), rbOff(H, -28, 8), rbOff(H, -30, 36), rbOff(H, -50, 58)], [rbOff(H, -2, 14), rbOff(H, -12, 24), rbOff(H, -10, 46), rbOff(H, -24, 72)], R.night); stHand(H, [[-150, 5, 20], [-128, 5.6, 10], [-106, 5, 0], [170, 3.4, 0]], R);
  } else { sleeve(G.sR, G.elR, H, f([[5, 6], [2, 20], [4, 34]]), f([[-8, 4], [-9, 20], [-8, 37]]), R.night); stHand(H, [[10, 4.6, 20], [30, 5, 20], [52, 4.4, 20]], R); }
});

// ---------------------------------------------------------------- B · the Moonblade
const STB = Object.assign({}, STC, { hip: 41 }); STB.head = rbPad([
  '......2332......', '....23444432....', '...2344554443...', '..234554455443..', '..23544SS54454..', '.23454SSSSS444..', '.2345SSSSSSS44..', '.234SSSSSSSS44..',
  '.23bbBbbbBbbb4..', '.23bBBBbbBBBb...', '..2.sSSSTSSS....', '..2.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......']);
const STB_OPEN = STB.head.slice(); STB_OPEN[8] = '.234eeeSSeee4...'; STB_OPEN[9] = '.23.iGsSSiGs....';
owLook('stB', 'The Moonblade', STB, {
  idle: { ff: 7, fb: -5, lean: -1, tip: 4, rHx: -8, rHy: -37, lHx: 14, lHy: -49, wa: 0 },
  act: { air: 32, ff: 9, fb: -6, ffy: 13, fby: -1, lean: 1, tip: 8, hike: 1, rHx: -18, rHy: -42, lHx: 15, lHy: -84, wa: 0 },
}, { tall: 84, hitY: 36, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -66 } }, (p, R, G, ch) => {
  const fly = p.air > 18, x = G.lean, y = G.hipY, f = stF(x * 0.5, y), o = (a, b) => rbOnHead(G, p.tip, a, b), n = o(2.6, 4), H = G.hand, L = G.handL;
  if (fly) { snMotes({ x: 0, y: y - 8 }, 40, 80, 66, 6); stMoon({ x: L.x - 4, y: L.y + 30 }, 64, 0.22, 78, R.moon, { q: 0.98 }); } else stMoon({ x: 2, y: y - 4 }, 45, 0.26, -24, R.moon, { q: 0.96 });
  // her hair tied high and thrown back, to her calves
  prPart(); prEll(n, 2.6, 2.2, R.gold); const T = rbOff(n, -2, 0);
  for (const [d, l, w, b, s, R2] of fly ? [[196, 70, 3.4, -36, 12, R.hairF], [184, 80, 3.6, -44, 14, R.hairF], [204, 62, 3, -26, 14, R.hair], [192, 74, 3.2, -40, 16, R.hair]] : [[150, 66, 3.2, -64, 8, R.hairF], [140, 76, 3.6, -50, 7, R.hairF], [160, 58, 2.8, -70, 9, R.hair], [146, 70, 3.2, -56, 8, R.hair]]) stLock(stBlow(T, d, l, b, s), w, R2);
  // the coat behind her: long, split, its tails cut to points, wine inside
  const k = fly ? 1 : 0;
  stCloth(f([[-5, -6], [-9, 8], [-15 - k * 6, 24], [-24 - k * 16, 39 - k * 4]]), f([[4, -6], [3, 10], [1 - k * 3, 26], [-2 - k * 10, 38 + k * 4]]), R.wine, [[0.6, 0.6, 0.2, 1, 2, 2]], { pts: 3, deep: 0.3 });
  stCloth(f([[-6, -8], [-10, 8], [-17 - k * 6, 23], [-27 - k * 18, 36 - k * 6]]), f([[2, -8], [0, 10], [-5 - k * 3, 25], [-9 - k * 11, 37]]), R.blackF, [[0.6, 0.7, 0.15, 0.95, 2, 1.8], [0.36, 0.3, 0.4, 1, 2, 1.2]], { pts: 3, deep: 0.26 });
  // the legs: long, narrow, black to the hip, steel shins with a bone edge
  for (const [A, W] of [[G.back, R.blackF], [G.front, R.black]]) { prPart(); prCap(A.H, A.K, 3, 2.2, W); prLine(rbOff(A.H, 1.2, 2), rbOff(A.K, 1, -2), W.h, true); prPart(); prCap(A.K, A.F, 2.3, 1.3, W); prLine(rbOff(A.K, 1.4, 0), rbOff(A.F, 0.9, -1), W === R.black ? R.bone.l : W.h, true);
    prPart(); prPoly([rbOff(A.K, -1.8, 2), rbOff(A.K, 1, -6), rbOff(A.K, 3, 1)], R.nightF, 0.4); prLine(rbOff(A.K, 1, -6), rbOff(A.K, 3, 1), W === R.black ? R.bone.h : W.h, true); const t = fly ? [1.6, 6.6] : [5.6, 1.2]; prPart(); prCap(rbOff(A.F, 0, 0.4), rbOff(A.F, t[0], t[1]), 1.4, 0.5, W); if (!fly) prLine(rbOff(A.F, -1, 0.6), rbOff(A.F, -1.4, 1.6), W.l, true); }
  // the coat in front: closed to the hip, then one long panel over the near leg
  stCloth(f([[-5.4, -6], [-8, 6], [-11 - k * 4, 18], [-14 - k * 9, 31]]), f([[1.6, -6], [1, 6], [-1 - k * 4, 16], [-5 - k * 8, 26]]), R.black, [[0.8, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
  const bx = x * 0.8, g = stF(bx, y); prPart(); prPoly(g([[-5.8, -18], [-2.4, -21], [2.8, -21], [5.6, -18], [4, -10], [3, -6], [4.4, 0], [-5.4, 0], [-4, -6], [-4.6, -10]]), R.black, 0.5);
  prLine(g([[1.6, -21]])[0], g([[1, 0]])[0], R.bone.h, true); for (const q of [-18, -14.5, -11]) prDot(g([[2.6, q]])[0], STG.g); prLine(g([[-4.4, -17]])[0], g([[-3.4, -8]])[0], R.black.h, true); prLine(g([[4.6, -17]])[0], g([[3.4, -10]])[0], R.black.l, true);
  prPart(); prCap(g([[-4.4, -5]])[0], g([[3.8, -5]])[0], 1, 1, R.wine); prDot(g([[1, -5]])[0], STG.w);
  // the far arm: fingertips on the inside of the blade; in the air straight up, holding it there without touching
  stArm(G.sL, fly ? rbOff(G.sL, 4, -11) : G.elL, L, 2.2, R.blackF, R, { cuff: 1 }); stHand(L, fly ? [[-100, 6, 4], [-84, 6.4, 6], [-68, 5.6, 8], [-40, 4, 10]] : [[-14, 5.4, 20], [6, 5.6, 20], [28, 5, 20]], R);
  // the half cape on the near shoulder, with one long point
  stCloth([rbOff(G.sR, -3, -1), rbOff(G.sR, -8, 10), rbOff(G.sR, -12 - k * 8, 24), rbOff(G.sR, -18 - k * 16, 38 - k * 8)], [rbOff(G.sR, 4, -2), rbOff(G.sR, 1, 9), rbOff(G.sR, -6 - k * 5, 22), rbOff(G.sR, -17 - k * 16, 38 - k * 8)], R.night, [[0.7, 0.7, 0.05, 0.9, 3, 0.9], [0.45, 0.5, 0.1, 0.9, 2, 2]]);
  prPart(); prPoly([rbOff(G.sR, -4.4, 2), rbOff(G.sR, -5.4, -2.4), rbOff(G.sR, -1, -4.4), rbOff(G.sR, 4, -2), rbOff(G.sR, 2, 2)], R.bone, 0.7); prLine(rbOff(G.sR, -5, -2), rbOff(G.sR, -1, -4), STG.w, true);
  if (fly) stArm(G.sR, rbOff(G.sR, -8, 8), H, 2.2, R.black, R, { cuff: 1 }); else stArm(G.sR, G.elR, H, 2.2, R.black, R, { cuff: 1 }); stHand(H, [[70, 5.4, 14], [90, 5.8, 10], [110, 5.2, 6]], R);
  prPart(); prPoly([rbOff(G.sR, 0.6, -1), rbOff(G.sR, 1.4, -7), rbOff(G.sR, 5, -3), rbOff(G.sL, -1.6, -2.6), rbOff(G.sL, 1, -6.4), rbOff(G.sL, 0.6, 0)], R.black, 0.4); prLine(rbOff(G.sR, 1.4, -7), rbOff(G.sR, 5, -3), R.bone.l, true); prLine(rbOff(G.sL, -1.6, -2.6), rbOff(G.sL, 1, -6.4), R.bone.l, true);
  rbHead(G, fly ? STB_OPEN : STB.head, ch, p.tip);
  if (!fly) { prPart(); prNoRim(); prLine(o(2.6, 8.2), o(13, 8.2), R.gold.l); const e = o(1.4, 9); for (const [d, l] of [[160, 16], [140, 20]]) { let a = e; for (let i = 1; i <= 8; i++) { const b = snPt(stBlow(e, d, l, -50, 10), i / 8); prLine(a, b, i < 3 ? R.gold.l : R.black.l); a = b; } } } else { const e = o(10.6, 9.6); for (let d = 1; d < 9; d++) prDot(rbOff(e, d * 0.5 - d, -d * 0.5), d < 4 ? STG.c : STG.d); }
  stLock([o(8, 1.6), o(4.4, 4), o(2.8, 8), o(3, 12), o(4, 17)], 1.5, R.hair); stLock([o(9, 1.6), o(12, 4), o(13.2, 8), o(12.8, 13)], 1.1, R.hair);
});

// ---------------------------------------------------------------- C · the Horned Moon
const STH = Object.assign({}, STC, { headUp: 37 }); STH.head = rbPad([
  '....2333332.....', '..23444444432...', '.2344555555443..', '.2345555555544..', '23455545554544..', '23454544554544..', '2344444444444...', '234l4l44l44l4...',
  '234eeeSSSeee4...', '234iGsSSSiGs4...', '234SSSSSTSSS4...', '234sSSSSTTSS4...', '234.asSSSSS.4...', '.34..asSkK..4...', '.23...asSs..3...', '......asa.......']);
owLook('stC', 'The Horned Moon', STH, {
  idle: { ff: 3, fb: -2, lean: 0, tip: 2, rHx: -9, rHy: -38, lHx: 17, lHy: -54, wa: 0 },
  act: { air: 30, ff: 3, fb: -2, lean: 0, tip: -2, rHx: -20, rHy: -40, lHx: 23, lHy: -44, wa: 0 },
}, { tall: 94, hitY: 36, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -64 } }, (p, R, G, ch) => {
  if (p.air > 18) { G.elR = rbOff(G.sR, -9, 6); G.elL = rbOff(G.sL, 10, 5); }
  const fly = p.air > 18, y = G.hipY, f = stF(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), H = G.hand, L = G.handL, r = fly ? 58 : 17, C = fly ? { x: 2, y: y - 18 } : rbOff(o(7, 0), 0, -r + 3.4), tip = s => { const a = (-90 + s * (fly ? 98 : 94)) * D2R; return { x: C.x + Math.cos(a) * -r * -1 * 1, y: C.y + Math.sin(a) * r }; };
  // the lace: a black sheet from each point of the moon to the floor behind her
  const P1 = { x: C.x - r * 0.97, y: C.y - r * 0.2 }, P2 = { x: C.x + r * 0.97, y: C.y - r * 0.2 }, fl = [[0.25, 0.3, 0, 1, 2, 1], [0.5, 0.5, 0, 1, 2, 1], [0.75, 0.7, 0, 1, 2, 1], [0.98, 0.98, 0, 1, 3, 0.8], [0.02, 0.02, 0, 1, 3, 0.8]];
  if (fly) { snMotes({ x: 0, y: y - 8 }, 44, 84, 70, 7); for (const [P, w, q, h] of [[P1, 1, 10, 0], [P2, 1, 7, -10], [P1, 1, 5, 14]]) stCloth([rbOff(P, -1, 2), { x: P.x - 20 * w, y: P.y + 26 + h }, { x: P.x - 34 * w, y: P.y + 30 + h }, { x: P.x - 66 * w, y: P.y + 58 + h * 2 }], [rbOff(P, 1, 0), { x: P.x - 17 * w, y: P.y + 26 + h - q }, { x: P.x - 36 * w, y: P.y + 30 + h - q }, { x: P.x - 70 * w, y: P.y + 44 + h * 2 }], R.lace, [[0.4, 0.5, 0, 0.9, 2, 1.4], [0.98, 0.98, 0, 1, 3, 0.8]], { pts: 2, deep: 0.16 }); }
  else {          // both points' lace meets behind her shoulders and runs out along the floor as one train
    stCloth([rbOff(P2, -2, 2), { x: 8, y: y - 34 }, { x: -2, y: y - 12 }, { x: -12, y: y + 18 }, { x: -26, y: y + 38 }], [P2, { x: 15, y: y - 30 }, { x: 9, y: y - 8 }, { x: 4, y: y + 18 }, { x: -2, y: y + 39 }], R.lace, [[0.5, 0.5, 0, 1, 2, 1], [0.98, 0.98, 0, 0.5, 3, 0.8]], { pts: 2, deep: 0.1 });
    stCloth([P1, { x: -13, y: y - 34 }, { x: -14, y: y - 8 }, { x: -22, y: y + 18 }, { x: -45, y: y + 37 }], [rbOff(P1, 2, 3), { x: -5, y: y - 30 }, { x: -3, y: y - 6 }, { x: -5, y: y + 18 }, { x: -16, y: y + 40 }], R.lace, [[0.3, 0.3, 0, 1, 2, 1], [0.64, 0.6, 0, 1, 2, 1.2], [0.02, 0.02, 0, 1, 3, 0.8]], { pts: 4, deep: 0.1 }); }
  stMoon(C, r, fly ? 0.2 : 0.36, -90, R.moon, { q: 0.97 });
  // five drops of light on threads under it
  for (let i = 0; i < 5; i++) { const s = i - 2, a = (90 - s * (fly ? 34 : 38)) * D2R; if (fly || !s) continue; const t = { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r }, l = fly ? 15 + 4 * Math.abs(s) : 3.6 + 1.6 * Math.abs(s); if (fly && !s) continue; prPart(); prNoRim(); prLine(t, rbOff(t, 0, l), R.gold.m); const d = rbOff(t, 0, l + 1); prDot(d, STG.w); prDot(rbOff(d, 0, 1), STG.c); if (fly) { prDot(rbOff(d, -1, 1), STG.g); prDot(rbOff(d, 1, 1), STG.g); prDot(rbOff(d, 0, 2), STG.g); } }
  if (fly) for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) * D2R; snGlint({ x: C.x + Math.cos(a) * 38, y: y - 46 + Math.sin(a) * 26 }, i === 2 ? 4 : 3); }
  // the dress: close to the knee, then spilling out along the floor like ink
  const k = fly ? 1 : 0;
  if (!fly) { stArm(G.sL, G.elL, L, 2, R.blackF, R, { cuff: 1 }); }
  stCloth(f([[-5, -3], [-6.4, 4], [-5, 20], [-9 - k * 4, 30], [-30 - k * 4, 40 + k * 14]]), f([[4.4, -3], [5.8, 4], [4.4, 20], [6, 30], [17 - k * 10, 40 + k * 18]]), R.black, [[0.72, 0.8, 0.05, 0.92, 3, 1], [0.52, 0.56, 0.1, 1, 2, 2.2], [0.3, 0.3, 0.5, 1, 2, 1.6], [0.9, 0.95, 0.6, 1, 2, 1.4]], { pts: 6, deep: 0.16 });
  { let a = f([[3.4, -1]])[0]; for (const q of f([[1, 8], [-2.4, 17], [-5, 25]])) { prLine(a, q, R.wine.l, true); prLine(rbOff(a, 1, 0), rbOff(q, 1, 0), R.wine.h, true); a = q; } }
  prPart(); prPoly(f([[-5.4, -18], [-2.4, -21], [2.8, -21], [5.2, -18], [3.6, -10], [4.4, -2], [-5, -2], [-3.8, -10]]), R.black, 0.5); prLine(f([[-4.2, -17]])[0], f([[-3, -9]])[0], R.black.h, true);
  // a fan of bone at the throat, and a thin chain at the waist
  prLine(f([[1, -20]])[0], f([[0.6, -10]])[0], R.bone.l, true); for (const [a, b] of [[-3, -17], [4, -17], [-2.4, -14.6], [3.2, -14.6]]) prLine(f([[0.8, b + 2]])[0], f([[a, b]])[0], R.bone.m, true); prLine(f([[-4.4, -5]])[0], f([[0, -3]])[0], R.gold.l, true); prLine(f([[0, -3]])[0], f([[4, -5]])[0], R.gold.l, true); prDot(f([[0, -2]])[0], STG.w);
  // shoulders like two small blades
  for (const w of [1, -1]) { const s = w > 0 ? G.sL : G.sR; prPart(); prPoly([rbOff(s, -3 * w, 2), rbOff(s, -2 * w, -2), rbOff(s, 3 * w, -2.4), rbOff(s, 8.4 * w, -6), rbOff(s, 4.6 * w, 1.6)], R.bone, 0.5); prLine(rbOff(s, 0, -2.2), rbOff(s, 8 * w, -5.8), STG.w, true); }
  const glove = (s, e, h) => { stArm(s, e, h, 2, R.black, R, { cuff: 0 }); stBand(s, e, 0.6, 1.6, R); };
  if (fly) { glove(G.sL, G.elL, L); stHand(L, [[-20, 5, -16], [-42, 5.6, -10], [-64, 5, 0], [16, 3.6, 0]], R, R.black); glove(G.sR, G.elR, H); stHand(H, [[200, 5, 16], [222, 5.6, 10], [244, 5, 0], [164, 3.6, 0]], R, R.black); }
  else { stHand(L, [[-76, 5, 12], [-54, 5.4, 12], [-32, 5, 12]], R, R.black); snGlint(rbOff(L, 4, -10), 3); glove(G.sR, G.elR, H); stHand(H, [[60, 5, 12], [80, 5.4, 12], [100, 4.8, 12]], R, R.black); }
  rbHead(G, STH.head, ch, p.tip);
  prPart(); prNoRim(); prLine(o(1, 5.6), o(13, 5.6), R.gold.m); prDot(o(7, 5.6), STG.w); prDot(o(7, 6.6), STG.g);
});
for (const C of [STA, STB, STH]) castRamps(C);
