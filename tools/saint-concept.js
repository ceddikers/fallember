'use strict';
// THE SAINT (plan 49, step 1). The user picked her off One Wing's second sheet (look F, tools/onewing-concept2.js): "i love B and
// C, can we make it so that it's two separate bosses and change C a bit so it's like.. shes different than B?", and later "my
// goal is for them to have a fusion boss later". So she is his other half: he is the night, she is the moon. What stays from the
// picture: the ivory hair, the thin crescent behind her head, the layered robes, the sleeves as long as she is, the raised hand.
// What goes: the wing, the sword in pieces, the dark robes. Her moon has five phases, as his sword has five pieces.
//  snA · THE BLESSING: she stands with one hand up, eyes shut. At full power her sleeves pour out both ways.
//  snB · THE VEIL: covered to the floor, five small moons over her head. At full power the veil is off and her eyes are open.
//  snC · THE MOON SEAT: she sits in her crescent and it carries her. At full power it hangs over her as a blade.
// Needs tools/onewing-concept.js and onewing-concept2.js first (owLook, owLock, owFall, owRig).
const SN_RAW = {
  robe: ['#56547c', '#918fb4', '#c3c2d8', '#ebe8ee'], robeF: ['#3a3960', '#66648e', '#9593b6', '#bebdd4'], under: ['#33305a', '#5a5684', '#8582a8', '#b4b1cc'],
  wine: ['#2a0a1c', '#5f1a38', '#9c3450', '#e88c84'], gold: ['#5e4030', '#ad7f50', '#e6c288', '#fff3cf'],
  hair: ['#85706c', '#b9a08e', '#dcc8ae', '#f6ead4'], hairF: ['#4a404a', '#85757a', '#b5a59c', '#d8cab8'],
  skin: ['#6d5360', '#b5989c', '#e8d3cc', '#fff2ea'], moon: ['#80603f', '#c39a62', '#e4c488', '#fff0c6'], veil: ['#6c6e98', '#a3a5c6', '#c9cbe0', '#eeeef6'],
};
const SN_PAL = { 1: '#6a5a62', 2: '#a08f8e', 3: '#c9b8ac', 4: '#e8dac6', 5: '#fffaf0', a: '#6d5360', s: '#b5989c', S: '#e8d3cc', T: '#fff2ea', e: '#3a2230', i: '#e0a850', G: '#fff6d8', k: '#b04a5c', K: '#8a3048' };
const SNG = { w: PK('#fffbe6'), c: PK('#ffe9b0'), g: PK('#e6b460'), d: PK('#8a5c34'), n: PK('#181b3c'), n2: PK('#262a56'), n3: PK('#3b4078') };

// ---------------------------------------------------------------- cloth: a sheet between two curves A and B, in soft pleats
const snPt = (P, t) => { const k = clamp(t, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), f = k - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], q = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); return { x: q(a.x, b.x, c.x, d.x), y: q(a.y, b.y, c.y, d.y) }; };
function snCloth(A, B, W, o = {}) {
  const len = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); return s; };
  const M = Math.ceil(Math.max(len(A), len(B)) * 2.4), n = o.n || 4, sd = o.seed || 1, SW = PR.SW; prPart(); if (o.soft) prNoRim();
  for (let j = 0; j <= M; j++) {
    const v = j / M, a = snPt(A, v), b = snPt(B, v), N = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2.4) + 1;
    for (let i = 0; i <= N; i++) {
      const u = i / N, sag = (o.scal || 0) * Math.sin(u * Math.PI * n) * v * v, x = Math.floor(lerp(a.x, b.x, u) - PR.ox), y = Math.floor(lerp(a.y, b.y, u) + sag - PR.oy);
      if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue;
      
      const w = u * n + 0.35 * Math.sin(v * 4 + sd) + 0.22 * Math.sin(v * 9 + sd * 2.3 + u * 5), f = w - Math.floor(w), id = hash2(Math.floor(w), sd, 8);
      const wd = 0.1 + 0.1 * id; let s = f < wd ? 0 : f < wd + 0.16 ? 1 : f < 0.9 ? 2 : 1; if (v < id * 0.3 && s === 0) s = 1; if (f > 0.5 && f < 0.72 && v > id * 0.4 && v < 0.6 + id * 0.4) s = 3;
      s += (o.lit || 0) + (u < 0.1 ? -0.6 : 0) + (v < 0.06 ? -0.4 : 0) - (o.fade ? Math.pow(v, 2) * o.fade : 0);
      if (o.thin && u > 0.05 && u < 0.95 && v < 0.98) { const X = x + PR.ox, Y = y + PR.oy; if (s === 3 || s === 0 ? (X + Y) % 2 : (X % 2 || (Y + (X >> 1)) % 2) && !(u < 0.16 || u > 0.84 ? (X + Y) % 2 === 0 : 0)) continue; s = Math.max(s, 2); }          // (a veil: thick at its edges and folds, nearly nothing between)
      const e = o.hem && v > 1 - o.hem / (M / 2.4);
      prPut(y * SW + x, e ? (o.hemR || SN_R.gold) : W, clamp(Math.round(e ? s * 0.6 + 1 : s), 0, 3));
    }
  }
}
// the moon: lit 0..1 of a disc, its dark side a window of night; open: which way the dark side faces (degrees)
function snMoon(c, r, lit, open, o = {}) {
  const a = open * D2R, off = lit >= 1 ? r * 3 : r * 2 * lit, k = { x: c.x + Math.cos(a) * off, y: c.y + Math.sin(a) * off }, q = r * (o.q || 1), [x0, y0, x1, y1] = prBox(c.x - r - 1, c.y - r - 1, c.x + r + 1, c.y + r + 1); prPart(); prNoRim(); const L = SN_R.moon;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, d = Math.hypot(X - c.x, Y - c.y); if (d > r) continue; const e = Math.hypot(X - k.x, Y - k.y), i = y * PR.SW + x, ck = (x + y) % 2 ? 0.5 : 0;
    if (e < q && lit < 1) { if (!o.dark) continue; const g = (e - q) / r + 1; let t = d > r - 1 ? 2 : g + ck * 0.5 > 0.92 ? 2 : g + ck > 0.9 ? 1 : 0; PR.col[i] = hash2(X | 0, Y | 0, 41) < 0.014 ? SNG.c : [SNG.n, SNG.n2, SNG.n3][t]; PR.id[i] = PR.cur; continue; }
    // the face of it: shaded toward the dark, bright along the rim, a few craters (a dark dip with a lit lip)
    let b = d > r - 1.2 ? 3 : 2; const dk = e - q; if (lit < 1 && (dk < 1.3 || (dk < r * 0.07 && ck))) b = 1; else if (d > r * 0.94 && ck && r > 20) b = 3;
    if (r > 11) for (let n = 0; n < r * 0.5; n++) { const A = hash2(n, 3, 71) * TAU, Q = r * Math.sqrt(hash2(n, 4, 71)) * 0.94, w = r * (0.02 + 0.07 * Math.pow(hash2(n, 5, 71), 2.2)) + 0.5, m = Math.hypot(X - c.x - Math.cos(A) * Q, (Y - c.y - Math.sin(A) * Q) * 1.15); if (m < w) b = m > w - 1 && X + Y < c.x + c.y + (Math.cos(A) + Math.sin(A)) * Q ? 1 : w > 3 && ck ? 2 : 1; else if (m < w + 0.9 && w > 2 && X + Y > c.x + c.y + (Math.cos(A) + Math.sin(A)) * Q) b = 3; }
    prPut(i, L, clamp(Math.round(b), 0, 3));
  }
}
function snGlint(p, r = 3) { prPart(); prNoRim(); for (let k = 1; k <= r; k++) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) prDot(rbOff(p, x * k, y * k), k < r * 0.5 ? SNG.w : k < r * 0.8 ? SNG.c : SNG.g); prDot(p, SNG.w); }
function snMotes(c, n, rx, ry, seed) { prPart(); prNoRim(); for (let i = 0; i < n; i++) { const p = { x: c.x + rx * (hash2(i, seed, 1) * 2 - 1), y: c.y + ry * (hash2(i, seed, 2) * 2 - 1) }; if (p.y < -2) rbSpeck(p, hash2(i, seed, 3) < 0.35 ? SNG.w : hash2(i, seed, 4) < 0.6 ? SNG.c : SNG.g, 0); } }

// ---------------------------------------------------------------- her
const SNC = { hip: 38, sh: 19.6, sw: 5.6, thigh: 18.6, shin: 18.6, arm: 12, headUp: 36.4, pal: SN_PAL, ramps: SN_RAW };
castRamps(SNC); const SN_R = SNC.R;
const SN_TOP = ['.....2332.......', '...12345432.....', '..1234555432....', '.123455445543...', '.123454334454...', '1234543SS3454...', '123443SSSS345...', '12343SSSSSS44...'];
SNC.head = rbPad([...SN_TOP, '1233SSSSSSSS4...', '1233sSSSTSSS3...', '1223eeSSSeeS....', '.123sSSSTTSS....', '.1223SSSSSS.....', '..123aSkkS......', '..12..aSSa......', '......asa.......']);
const SN_OPEN = rbPad([...SN_TOP, '1233eeeSSeee4...', '1233iGsSSiGS3...', '1223iisSTiiS....', '.123SSSSTTSS....', '.1223SSSSSS.....', '..123aSkKS......', '..12..aSSa......', '......asa.......']);
// hair: n locks, each a tapering strip with one parting and one light in it
function snLock(P, w, o = {}) {
  const m = 9, A = [], B = []; for (let i = 0; i <= m; i++) { const t = i / m, p = snPt(P, t), q = snPt(P, Math.min(1, t + 0.04)), z = snPt(P, Math.max(0, t - 0.04)), a = Math.atan2(q.y - z.y, q.x - z.x), h = w * (0.55 + 0.45 * Math.sin(Math.min(1, t * 2.4) * Math.PI / 2)) * Math.pow(1 - t, 0.55) + 0.25; A.push({ x: p.x - Math.sin(a) * h, y: p.y + Math.cos(a) * h }); B.push({ x: p.x + Math.sin(a) * h, y: p.y - Math.cos(a) * h }); }
  snCloth(A, B, o.R || SN_R.hair, { n: o.n || 1.9, seed: o.seed || 1, lit: o.lit || 0 });
}
function snFall(a, dir, len, n, w, o = {}) {
  for (let j = n - 1; j >= 0; j--) { const L = len * (1 - 0.16 * (j % 3) - 0.03 * j); snLock(rbCurve({ x: a.x - (o.dx === undefined ? 1.2 : o.dx) * j, y: a.y + 0.5 * j }, dir + (o.fan || 5) * j, 12, L / 11, o.droop || 0.3, o.wave || 0, j * 1.7), w, { R: j > n * 0.55 ? SN_R.hairF : SN_R.hair, seed: j + 2, n: 2.4 }); }
}
// a long open hand, palm up or raised: the fingers as angles and lengths
function snHand(h, fs, R = SN_R) { prPart(); prCap(rbOff(h, -0.6, 0.8), h, 1.5, 1.5, { d: R.skin.m, m: R.skin.l, l: R.skin.l, h: R.skin.h, sep: R.skin.d }); for (const [a, l] of fs) { const q = castAt(h, a); prPart(); prNoRim(); prLine(q(1), q(l + 0.6), R.skin.l); prDot(q(l + 0.6), R.skin.h); } }
// a sleeve as long as she is: s shoulder, e elbow, h wrist; F and K the front and back edges it falls along (from h and from e)
function snSleeve(s, e, h, F, K, W, o = {}) {
  const In = rbMix(e, h, 0.5); snCloth([rbOff(h, 0.6, 0), ...F.map(q => rbOff(q, 1.6, -0.6))], [In, ...K.map((q, i) => rbOff(i === K.length - 1 ? rbMix(q, F[F.length - 1], 0.35) : rbMix(q, F[i], 0.5), 0, -0.4))], SN_R.wine, { n: 2, seed: 3 + (o.seed || 0) });
  prPart(); prChain([s, rbMix(s, e, 0.6), e], [2.6, 2.6, 2.9], W);
  snCloth([rbOff(h, -0.6, -1.6), ...F], [rbOff(e, -1.6, -2.4), ...K], W, { n: o.n || 4, seed: o.seed || 5, hem: 2, lit: o.lit || 0 });
}
// the body above the sash: robes crossed at the throat
function snBody(G, W) {
  const x = G.lean, y = G.hipY, f = P => P.map(([a, b]) => ({ x: x * (b < -8 ? 0.9 : 0.5) + a, y: y + b }));
  prPart(); prPoly(f([[-6.4, -18.4], [-2.8, -21.6], [3.2, -21.6], [6.2, -18.4], [4.6, -10], [4, -3], [-4.6, -3], [-4.8, -10]]), W, 0.9);
  for (const [a, b, c, d, k] of [[-3.6, -21, 3.6, -9, SNG.g], [-4.6, -20.4, 2.6, -9, PK('#9c3450')], [-5.4, -19.6, 1.6, -9, SNG.d], [4.6, -20.4, 0.6, -13, SNG.g]]) prLine({ x: x * 0.9 + a, y: y + b }, { x: x * 0.6 + c, y: y + d }, k, true);
  prPart(); prPoly(f([[-4.8, -10], [4.6, -10], [4.6, -2.4], [-5, -2.4]]), SN_R.wine, 0.8); for (const b of [-9.6, -2.8]) prLine(f([[-4.8, b]])[0], f([[4.6, b]])[0], SNG.g, true);
  snGlint(f([[1.6, -6.2]])[0], 2);
}
// her gown from the sash to the floor and out behind: three layers, the top one open over the wine one
function snGown(G, hem, o = {}) {
  const x = G.lean * 0.4, y = G.hipY - 4, bk = o.back || 0, fr = o.front || 0, up = bk ? 1 : 0, g = P => P.map(([a, b]) => ({ x: x + a, y: y + b * (hem + 4) }));
  snCloth(g([[-4.6, 0], [-8 - bk * 0.3, 0.4], [-15 - bk * 0.7, 0.8], [-30 - bk * 1.6, 0.97 + up * 0.22]]), g([[3, 0], [4, 0.4], [3 + fr * 0.6, 0.8], [-6 * up + 2 + fr, 0.95 + up * 0.2]]), SN_R.under, { n: 6, seed: 2 });
  snCloth(g([[-2, 0], [-2, 0.4], [-6 - bk * 0.3, 0.75], [-8 - bk * 0.4, 0.96]]), g([[4.4, 0], [6, 0.4], [6 + fr, 0.75], [8 + fr, 0.97]]), SN_R.wine, { n: 4, seed: 7, hem: 2 });
  snCloth(g([[-4.8, 0], [-9 - bk * 0.3, 0.34], [-13 - bk * 0.7, 0.64], [-23 - bk * 1.4, 0.9 + up * 0.16]]), g([[2.4, 0], [1.6, 0.34], [-2 + fr * 0.2, 0.64], [-3 + fr * 0.2, 0.89]]), SN_R.robe, { n: 3.4, seed: 11, hem: 1.6 });
  snCloth(g([[2.6, 0], [3.4, 0.34], [3.4 + fr * 0.6, 0.64], [5 + fr, 0.86]]), g([[4.8, 0], [7, 0.3], [8.4 + fr * 0.7, 0.6], [11 + fr, 0.9]]), SN_R.robeF, { n: 2, seed: 15, hem: 2 });
}
// the hair over the front of her shoulders, and the band across her brow
function snFront(G, tip, len = 22, blow = 0) {
  const o = (a, b) => rbOnHead(G, tip, a, b), N = o(3.6, 14), B = o(12.4, 11);
  snLock([o(8, 2), o(4.4, 5), o(2.8, 10), N, rbOff(N, -0.6 - blow, len * 0.36), rbOff(N, 0.4 - blow * 2, len * 0.7), rbOff(N, -1 - blow * 4, len)], 2, { seed: 2 });
  snLock([o(9, 2), o(12, 5), o(12.6, 8), B, rbOff(B, 0.6 - blow * 0.6, len * 0.34), rbOff(B, 0 - blow * 2, len * 0.64)], 1.5, { seed: 3, n: 1.4 });
  prPart(); prNoRim(); prChain([o(2, 6), o(5, 5), o(9, 4.8), o(12, 6)], [0.5, 0.5, 0.5, 0.5], SN_R.gold); prDot(o(8.6, 5.6), SNG.g); prDot(o(8.6, 6.6), SNG.w);
}
const SN_BLESS = [[-96, 4.6], [-82, 5.2], [-64, 4], [-20, 3]], SN_LAY = [[10, 4], [28, 4.4], [46, 4]];

// ---------------------------------------------------------------- A · the Blessing
owLook('snA', 'The Blessing', SNC, {
  idle: { ff: 3, fb: -3, lean: -1, tip: 4, rHx: 2, rHy: -41, lHx: 19, lHy: -58, wa: 0 },
  act: { air: 26, ff: 3, fb: -3, lean: -1, tip: -2, rHx: -24, rHy: -54, lHx: 25, lHy: -56, wa: 0 },
}, { tall: 80, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -62 } }, (p, R, G, ch) => {
  if (p.air > 18) { G.elR = rbOff(G.sR, ...[-12, 4]); G.elL = rbOff(G.sL, ...[12, 2]); }
  const fly = p.air > 18, nape = rbOnHead(G, p.tip, 2.4, 7), c = rbOnHead(G, p.tip, 6, 6), y0 = G.hipY, S = P => P.map(([a, b]) => ({ x: a, y: b }));
  if (fly) { snMotes({ x: 0, y: y0 - 10 }, 60, 90, 70, 5); snMoon({ x: -3, y: y0 - 26 }, 47, 0.2, 0, { dark: 1 }); } else snMoon(rbOff(c, -2, -1), 15.5, 0.16, -38);
  snFall(nape, fly ? 120 : 101, fly ? 64 : 62, 7, 4, { fan: fly ? 8 : 3.4, droop: 0.3, wave: fly ? 14 : 5, dx: 1 });
  const L = G.handL, H = G.hand;
  if (fly) {          // both sleeves let go: two rivers of cloth, out and over and down to the ground on either side
    snSleeve(G.sR, G.elR, H, [rbOff(H, -14, -10), rbOff(H, -34, -8), rbOff(H, -46, 14), rbOff(H, -38, 40), rbOff(H, -52, 62)], [rbOff(H, -8, 8), rbOff(H, -28, 10), rbOff(H, -34, 24), rbOff(H, -24, 44), rbOff(H, -34, 72)], SN_R.robeF, { seed: 5, n: 4 });
    snGown(G, 46, { back: 8, front: -4 }); snBody(G, SN_R.robe);
    rbHead(G, SN_OPEN, ch, p.tip); snFront(G, p.tip, 28, 2);
    snSleeve(G.sL, G.elL, L, [rbOff(L, 14, -12), rbOff(L, 36, -10), rbOff(L, 50, 10), rbOff(L, 44, 36), rbOff(L, 60, 58)], [rbOff(L, 8, 7), rbOff(L, 28, 9), rbOff(L, 37, 22), rbOff(L, 29, 42), rbOff(L, 42, 70)], SN_R.robe, { seed: 9, n: 4 });
    snHand(H, [[-160, 4], [-140, 4.6], [-118, 4.4]]); snHand(L, [[-20, 4], [-40, 4.6], [-62, 4.4]]);
  } else {
    snSleeve(G.sL, G.elL, L, S([[18, -44], [16, -26], [19, -10]]), S([[10, -38], [8, -22], [9, -6]]), SN_R.robeF, { seed: 9, n: 3 }); snHand(L, SN_BLESS);
    snGown(G, 37); snBody(G, SN_R.robe);
    rbHead(G, SNC.head, ch, p.tip); snFront(G, p.tip, 24);
    snSleeve(G.sR, G.elR, H, S([[3, -30], [1, -16], [3, -5]]), S([[-9, -34], [-12, -18], [-12, -3]]), SN_R.robe, { seed: 5, n: 4 }); snHand(H, SN_LAY);
  }
});

// ---------------------------------------------------------------- B · the Veil
const snFive = (c, r, a0, a1, q, dark) => { for (let i = 0; i < 5; i++) { const a = lerp(a0, a1, i / 4) * D2R; snMoon({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }, q * (i === 2 ? 1.25 : 1), [0.16, 0.34, 1, 0.34, 0.16][i], i < 2 ? 0 : i > 2 ? 180 : 0, { dark }); } };
owLook('snB', 'The Veil', SNC, {
  idle: { ff: 3, fb: -3, lean: 0, tip: 8, rHx: 8, rHy: -44, lHx: 9, lHy: -45, wa: 0 },
  act: { air: 26, ff: 3, fb: -3, lean: 1, tip: -4, rHx: -17, rHy: -42, lHx: 24, lHy: -50, wa: 0 },
}, { tall: 84, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -62 } }, (p, R, G, ch) => {
  if (p.air > 18) { G.elR = rbOff(G.sR, ...[-9, 6]); G.elL = rbOff(G.sL, ...[11, 3]); }
  const fly = p.air > 18, o = (a, b) => rbOnHead(G, p.tip, a, b), nape = o(2.4, 7), y0 = G.hipY, L = G.handL, H = G.hand, S = P => P.map(([a, b]) => ({ x: a, y: b }));
  if (fly) { snMotes({ x: 0, y: y0 - 10 }, 60, 90, 70, 8); snFive({ x: 2, y: y0 - 18 }, 58, -188, 8, 12, 1);
    snCloth([o(5, 0), o(-8, 2), o(-34, -4), o(-62, 12), o(-84, 4)], [o(2, 8), o(-8, 18), o(-30, 24), o(-56, 44), o(-86, 46)], SN_R.veil, { n: 6, seed: 4, hem: 1.5, lit: -0.4 }); }
  else snFive(o(6, 7), 18, -168, -12, 3.4);
  snFall(nape, fly ? 128 : 100, fly ? 60 : 58, 7, 4, { fan: fly ? 7 : 3, droop: 0.3, wave: fly ? 12 : 4, dx: 1 });
  if (fly) snSleeve(G.sL, G.elL, L, [rbOff(L, 2, 16), rbOff(L, -4, 34), rbOff(L, 4, 52)], [rbOff(L, -9, 18), rbOff(L, -16, 34), rbOff(L, -10, 56)], SN_R.robeF, { seed: 9, n: 3 });
  snGown(G, fly ? 46 : 37, fly ? { back: 10, front: -4 } : {}); snBody(G, SN_R.robe);
  rbHead(G, fly ? SN_OPEN : SNC.head, ch, p.tip); snFront(G, p.tip, fly ? 26 : 20, fly ? 2 : 0);
  if (!fly) { prPart(); prCap(G.sL, G.elL, 2.4, 2.6, SN_R.robeF); snSleeve(G.sR, G.elR, H, S([[9, -32], [7, -18], [10, -6]]), S([[-7, -34], [-9, -18], [-8, -4]]), SN_R.robe, { seed: 5, n: 4 }); snHand(rbOff(H, 1, -1), [[-84, 5.6], [-74, 5.2]]);
    snCloth([o(5, -0.6), o(-1, 4), { x: -11, y: -52 }, { x: -17, y: -28 }, { x: -27, y: -3 }], [o(9, 0), o(14.6, 8), { x: 14, y: -50 }, { x: 14, y: -28 }, { x: 17, y: -6 }], SN_R.veil, { n: 6, seed: 4, hem: 2, thin: 1, lit: 0.2, soft: 1 }); }
  else { snSleeve(G.sR, G.elR, H, [rbOff(H, -4, 16), rbOff(H, -16, 32), rbOff(H, -14, 50)], [rbOff(H, -14, 12), rbOff(H, -29, 26), rbOff(H, -30, 46)], SN_R.robe, { seed: 5, n: 4 }); snHand(H, [[120, 4], [98, 4.4], [76, 4]]); snHand(L, [[-10, 4], [-28, 4.6], [-48, 4.4], [60, 3]]); snGlint(rbOff(L, 5, -5), 4); }
});

// ---------------------------------------------------------------- C · the Moon Seat
owLook('snC', 'The Moon Seat', SNC, {
  idle: { air: 9, ff: 3, fb: -3, lean: -2, tip: 8, rHx: -4, rHy: -33, lHx: 17, lHy: -44, wa: 0 },
  act: { air: 30, ff: 3, fb: -3, lean: 1, tip: 2, rHx: -8, rHy: -44, lHx: 16, lHy: -78, wa: 0 },
}, { tall: 80, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -60 } }, (p, R, G, ch) => {
  if (p.air > 18) { G.elL = rbOff(G.sL, ...[7, -9]); }
  const fly = p.air > 18, o = (a, b) => rbOnHead(G, p.tip, a, b), nape = o(2.4, 7), x = G.lean, y = G.hipY, L = G.handL, H = G.hand;
  if (fly) { snMotes({ x: 4, y: y - 10 }, 60, 90, 70, 11); snMoon({ x: 12, y: y - 44 }, 56, 0.15, 62, { q: 0.98 }); }
  else { snMotes({ x: 4, y: y - 14 }, 26, 56, 46, 12); snMoon({ x: 6, y: y - 33 }, 41, 0.2, -52, { q: 1.02 }); }
  snFall(nape, fly ? 122 : 108, fly ? 62 : 66, 7, 4, { fan: fly ? 8 : 4, droop: 0.4, wave: fly ? 12 : 6, dx: 1 });
  if (fly) { snGown(G, 46, { back: 10, front: -4 }); snBody(G, SN_R.robe); rbHead(G, SN_OPEN, ch, p.tip); snFront(G, p.tip, 26, 2);
    snSleeve(G.sR, G.elR, H, [rbOff(H, -2, 16), rbOff(H, -10, 32), rbOff(H, -8, 50)], [rbOff(H, -12, 12), rbOff(H, -24, 28), rbOff(H, -22, 48)], SN_R.robe, { seed: 5, n: 4 }); snHand(H, [[120, 4], [98, 4.4], [76, 4]]);
    snSleeve(G.sL, G.elL, L, [rbOff(L, 6, 16), rbOff(L, 2, 34), rbOff(L, 10, 56)], [rbOff(L, -6, 20), rbOff(L, -8, 36), rbOff(L, -3, 60)], SN_R.robeF, { seed: 9, n: 3 }); snHand(L, SN_BLESS); }
  else {          // side-saddle in the low horn: the thigh level, the gown falling over it to the floor and trailing
    const q = P => P.map(([a, b]) => ({ x: x + a, y: y + b }));
    snCloth(q([[-5, -3], [-6, 6], [-9, 20], [-20, 36]]), q([[6, -3], [10, 4], [8, 20], [9, 34]]), SN_R.under, { n: 6, seed: 2, hem: 1.5 });
    snCloth(q([[1, -3], [7, 2], [7, 18], [5, 34]]), q([[6, -5], [20, -1], [20, 14], [25, 31]]), SN_R.wine, { n: 4, seed: 7, hem: 2 });
    prPart(); prCap(q([[19, 24]])[0], q([[24, 34]])[0], 1.3, 0.9, SN_R.skin); prPart(); prCap(q([[24, 34]])[0], q([[28, 35]])[0], 1, 0.6, SN_R.skin);
    snCloth(q([[-5, -4], [-3, 4], [-3, 18], [-10, 33]]), q([[6, -5], [19, -2], [17, 12], [15, 28]]), SN_R.robe, { n: 6, seed: 11, hem: 2.4 });
    snBody(G, SN_R.robe);
    prPart(); prCap(G.sL, G.elL, 2.4, 2.6, SN_R.robeF); rbHead(G, SNC.head, ch, p.tip); snFront(G, p.tip, 26);
    snSleeve(G.sL, G.elL, L, [rbOff(L, 3, 10), rbOff(L, 2, 24), rbOff(L, 5, 36)], [rbOff(L, -7, 12), rbOff(L, -7, 25), rbOff(L, -5, 40)], SN_R.robeF, { seed: 9, n: 3 }); snHand(L, [[-10, 4], [-34, 4.6], [-54, 4.4], [50, 3]]); snGlint(rbOff(L, 4, -9), 3);
    snSleeve(G.sR, G.elR, H, [rbOff(H, 0, 10), rbOff(H, -3, 24), rbOff(H, 0, 36)], [rbOff(H, -12, 8), rbOff(H, -16, 24), rbOff(H, -17, 38)], SN_R.robe, { seed: 5, n: 4 }); snHand(H, SN_LAY);
  }
});

// ---------------------------------------------------------------- THE TWO OF THEM AS ONE (plan 50, a first idea)
// His wing is the dark of the moon and her crescent is the light of it: shut together round one body they are a full moon.
// Dark behind and pale in front, down to the hair and the eyes. His steel hand has the sword; hers are still open.
// The five pieces have her five phases in the gaps between them.
const SFC = Object.assign({}, SNC, { pal: Object.assign({}, SN_PAL, { v: '#05050b', w: '#0e0f1c', x: '#1f2238', y: '#434d7a', z: '#7f8dc0', r: '#f58aa0' }), ch: null, R: null });
castRamps(OWE); const SFR = OWE.R;
SFC.head = SN_OPEN.map((row, j) => [...row].map((c, i) => i < 8 - (j > 8 ? 2 : 0) && '12345'.includes(c) ? 'vwxyz'[+c - 1] : c).join('')); SFC.head[9] = SFC.head[9].replace('i', 'r'); SFC.head[10] = SFC.head[10].replace('ii', 'rr');
owLook('snF', 'The Two As One', SFC, {
  idle: { air: 34, ff: 3, fb: -3, lean: 0, tip: 4, rHx: 10, rHy: -36, lHx: 22, lHy: -62, wa: 16 },
  act: { air: 34, ff: 3, fb: -3, lean: 0, tip: -4, rHx: -14, rHy: -74, lHx: 26, lHy: -50, wa: -62 },
}, { tall: 90, hitY: 40, hitX: 6, front: 8, mass: 2, face: { x: 2, y: -70 } }, (p, R, G, ch) => {
  const x = G.lean, y = G.hipY, H = G.hand, L = G.handL, o = (a, b) => rbOnHead(G, p.tip, a, b), nape = o(2.4, 7), up = p.wa < -30, C = { x: 0, y: y - 24 }, RR = 82, q = P => P.map(([a, b]) => ({ x: a, y: y + b }));
  snMotes(C, 80, 110, 95, 5); snMoon(C, RR, 0.17, 180, { q: 1 });
  owWing(C, SFR, { a0: -66, a1: -292, bend: up ? -8 : -14, p: 1.5, R: RR, N: 19, point: 0.36, sky: 41, LB: 40, WB: 4, r0: 22, bones: [0.06, 0.27, 0.48, 0.7], len: () => 1 });
  snFall(nape, 112, 66, 2, 3.6, { fan: 9, wave: 13 });
  for (let j = 5; j >= 0; j--) snLock(rbCurve({ x: nape.x - j * 0.8, y: nape.y - 2 + j * 0.4 }, 138 + j * 9, 12, (58 - (j % 3) * 9) / 11, 0.3, 12, j * 1.3), 3.6, { R: SFR.hair, n: 2.2, seed: j + 4 });
  // the gown: his cloak behind, in rags; her robe in front, whole
  snCloth(q([[-5, -5], [-14, 12], [-26, 34], [-50, 58]]), q([[3, -5], [0, 12], [-4, 36], [-10, 62]]), SFR.cloakF, { n: 6, seed: 3, scal: 7 });
  snCloth(q([[-5.4, -16], [-13, 6], [-22, 26], [-36, 47]]), q([[1, -16], [-2, 6], [-6, 28], [-14, 52]]), SFR.cloak, { n: 4, seed: 8, scal: 8 });
  snCloth(q([[-1, -6], [-3, 12], [-7, 34], [-14, 58]]), q([[5, -6], [8, 12], [7, 34], [4, 56]]), R.wine, { n: 3, seed: 7, hem: 1.6 });
  snCloth(q([[0, -6], [1, 12], [0, 32], [-5, 50]]), q([[5.4, -6], [11, 10], [13, 30], [13, 48]]), R.robe, { n: 3.4, seed: 11, hem: 2 });
  snBody(G, R.robe);
  snCloth(q([[-7.4, -18], [-8.6, -12], [-8, -6], [-9, 2]]), q([[0, -22], [1, -14], [0.4, -8], [-1, 0]]), SFR.cloak, { n: 2, seed: 4 }); prLine({ x: x + 0.4, y: y - 21 }, { x: 0.4, y: y - 3 }, OWG.r, true);
  // her hands: one raised, one open under it
  const l2 = { x: 25, y: y - 8 }; if (!up) { G.elL = rbOff(G.sL, 9, 7); }
  snSleeve(G.sL, rbOff(G.sL, 7, 10), l2, [rbOff(l2, 4, 14), rbOff(l2, 2, 32), rbOff(l2, 8, 52)], [rbOff(l2, -8, 14), rbOff(l2, -9, 32), rbOff(l2, -4, 56)], R.robeF, { seed: 9, n: 3 }); snHand(l2, [[-10, 4], [-30, 4.6], [-50, 4.4], [40, 3]]);
  snSleeve(rbOff(G.sL, 0, -1), G.elL, L, [rbOff(L, 3, 14), rbOff(L, 1, 26), rbOff(L, 6, 40)], [rbOff(L, -8, 16), rbOff(L, -9, 28), rbOff(L, -5, 44)], R.robe, { seed: 6, n: 3 }); snHand(L, SN_BLESS); snGlint(rbOff(L, 2, -13), 4);
  rbHead(G, SFC.head, ch, p.tip); snLock([o(9, 2), o(12, 5), o(12.8, 9), o(12.6, 14), rbOff(o(12.6, 14), 0, 10), rbOff(o(12.6, 14), -3, 20)], 1.8, { seed: 3, n: 1.4 });
  snLock([o(8, 2), o(4, 5), o(2.4, 10), o(3, 15), rbOff(o(3, 15), -2, 12), rbOff(o(3, 15), -7, 25)], 2.2, { R: SFR.hair, seed: 2 });
  prPart(); prNoRim(); prChain([o(2, 6), o(5, 5), o(9, 4.8), o(12, 6)], [0.5, 0.5, 0.5, 0.5], R.gold); prDot(o(8.6, 5.6), SNG.w);
  // his arm: plated, and the sword with the phases in its gaps
  const e = up ? rbOff(G.sR, -10, -3) : rbOff(G.sR, -5, 11); owArm(G.sR, e, H, 2.6, SFR.cloak, SFR.coat, SFR.steel);
  for (const [a, b, r] of [[0.05, 0.4, 3], [0.38, 0.68, 2.7], [0.64, 0.95, 2.3]]) { prPart(); prCap(rbMix(e, H, a), rbMix(e, H, b), r, r * 0.85, SFR.steel); prLine(rbOff(rbMix(e, H, a), 0, -r * 0.6), rbOff(rbMix(e, H, b), 0, -r * 0.5), SFR.steel.h, true); }
  owSword(H, p.wa, SFR, { step: 22, L: 16, W: 3.2, butt: 10, drift: 0.6, off: 0.3 }); const at = castAt(H, p.wa); [0.14, 0.3, 0.5, 1].forEach((k, i) => snMoon(at(8.4 + 22 * i + 19.4), 3.6, k, p.wa + 180, { dark: 1 }));
  prPart(); prEll(H, 2.2, 2, SFR.steel); prDot(rbOff(H, 0, -0.8), SFR.steel.h);
});
