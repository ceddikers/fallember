'use strict';
// THE ARENA, STONE: THE GOLEM'S QUARRY, AND EVERYTHING MADE OF CUT STONE (docs/plan/87-arena-stone-fire-sky.md 1.1, 2026-12-26). The painting worker loads this too, so nothing in it may need more than fields-arena-kit.js.
//
// Every stone in this fight (the golem's own twenty, the blocks beside you, the giant's) is a real solid: a box with its edges and corners cut off, turned any way in three dimensions, with flat sides that each catch the light.
//   gmABlock(seed, w, h, d, o)      one stone, w h d half as wide, high and deep. o.cut how much is knocked off its edges, o.tilt how crooked its sides are, o.moss 0..1 on top
//   gmAPut(T, S, x, y, z, M, o)     draws it on T with its middle at x, y (z: how near), turned by M. o.s how big · o.L the lights beside it [[x, y, z, power], ...] · o.wh 1 those lights are white, not amber
//                                   o.v lighter or darker · o.fl 0..1 a flash · o.hole a way right through it · o.R o.C other ramps
//   gmATo(c)                        something to draw on: an arPaint, an arBuf, or nothing (then it's the sprite being drawn, PR)
//   gmARig(P)                       where the golem's stones are for a set of numbers P (GMA_P0 says what they are), and the gaps of light between them
//   gmAShow(T, G, o)                draws a rig, or any list of stones
//
// The stage is looked at from a little above (GMA_VW), so you see the tops of things. x right, y down, z toward us
const GMA_D = Math.PI / 180, GMA_VW = 14 * GMA_D, GMA_CP = Math.cos(GMA_VW), GMA_SP = Math.sin(GMA_VW), GMA_TN = 128;
const GMA_STONE = arRamp(['#1c1816', '#2e2926', '#453f3a', '#605850', '#7f766a', '#a29886', '#c6bca6', '#e8e0cc', '#fffaea']), GMA_COLD = arRamp(['#0e1018', '#171b27', '#232a39', '#333d4f', '#475468', '#617085', '#8292a4']);
const GMA_AMB = arRamp(['#2a120a', '#54240e', '#8c4212', '#c8701c', '#f4a034', '#ffcc68', '#fff0b4', '#fffdf0']), GMA_WHT = arRamp(['#1a2234', '#2c3c58', '#4c6488', '#7c9cbc', '#b0cce0', '#dcf0fa', '#ffffff', '#ffffff']);
const GMA_MOSS = arRamp(['#0c120a', '#182410', '#2a3c18', '#425c22', '#64802c', '#92a848', '#c4cc74']), GMA_ROPE = [['#5c200a', '#b44c10', '#ff9a2c', '#ffd468', '#fff8d8'].map(PK), ['#2c4870', '#6c98c8', '#b8dcf4', '#ecfaff', '#ffffff'].map(PK)];
const GMA_KEY = (() => { const v = [-0.62, -0.66, 0.44], l = Math.hypot(...v); return v.map(q => q / l); })();
// what its sides are like close up: grain, pits, and a crack here and there
const GMA_TX = (() => { const a = new Float32Array(GMA_TN * GMA_TN); for (let y = 0; y < GMA_TN; y++) for (let x = 0; x < GMA_TN; x++) { const c = Math.abs(arN(x / 23, y / 15, 4413) - 0.5), p = hash2(x, y, 4414); a[y * GMA_TN + x] = 1.25 * (arN(x / 9, y / 8, 4411) - 0.5) + 1.1 * (arN(x / 3, y / 3, 4412) - 0.5) + (c < 0.012 ? -1.5 : c < 0.026 ? 0.3 : 0) + (p < 0.03 ? -1 : p > 0.972 ? 0.8 : 0); } return a; })();
function gmABlock(seed, w, h, d, o = {}) {
  const L = [], H = k => hash2(seed, k, 4401) - 0.5, tl = o.tilt ?? 0.13, cut = o.cut ?? 0.1; let q = 0;
  const add = (x, y, z, D, k) => { const l = Math.hypot(x, y, z); L.push([x / l, y / l, z / l, D, k]); }, sup = (x, y, z) => { const l = Math.hypot(x, y, z); return (Math.abs(x) * w + Math.abs(y) * h + Math.abs(z) * d) / l; };
  for (const [x, y, z, r] of [[1, 0, 0, w], [-1, 0, 0, w], [0, 1, 0, h], [0, -1, 0, h], [0, 0, 1, d], [0, 0, -1, d]]) { const a = tl * H(q++) * 2, b = tl * H(q++) * 2, X = x || a, Y = y || (x ? a : b), Z = z || b, l = Math.hypot(X, Y, Z); add(X, Y, Z, r * (1 + 0.05 * H(q++)) / l, 0); }
  for (const [x, y, z] of [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]]) { const X = x * (1 + 0.5 * H(q++)), Y = y * (1 + 0.5 * H(q++)), Z = z * (1 + 0.5 * H(q++)); add(X, Y, Z, sup(X, Y, Z) * (1 - cut * (0.35 + 1.1 * (H(q++) + 0.5))), 1); }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const X = x * (1 + 0.5 * H(q++)), Y = y * (1 + 0.5 * H(q++)), Z = z * (1 + 0.5 * H(q++)); add(X, Y, Z, sup(X, Y, Z) * (1 - cut * (1.1 + 1.6 * (H(q++) + 0.5))), 1); }
  // seven lists, one entry a side: which way it faces (3), how far out it is, which two ways its grain runs, how light it is of its own
  const n = L.length, S = { K: n, N: new Float32Array(n * 3), D: new Float32Array(n), A: new Uint8Array(n), T: new Float32Array(n), O: new Int16Array(n * 2), k: new Uint8Array(n), R: Math.hypot(w, h, d), w, h, d, seed, moss: o.moss || 0, saw: o.saw ?? 1, drill: o.drill || 0, tone: o.tone || 0 };
  L.forEach((p, i) => { S.N[i * 3] = p[0]; S.N[i * 3 + 1] = p[1]; S.N[i * 3 + 2] = p[2]; S.D[i] = p[3]; const a = p.slice(0, 3).map(Math.abs); S.A[i] = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2; S.T[i] = 0.9 * H(90 + i) + (o.tone || 0) + (p[4] ? 0.15 : 0); S.O[i * 2] = Math.floor((H(140 + i) + 0.5) * 128); S.O[i * 2 + 1] = Math.floor((H(180 + i) + 0.5) * 128); S.k[i] = p[4]; }); return S;
}
const GMA_FN = 40, gmF = { a: new Float64Array(GMA_FN), b: new Float64Array(GMA_FN), c: new Float64Array(GMA_FN), i: new Uint8Array(GMA_FN) }, gmB = { a: new Float64Array(GMA_FN), b: new Float64Array(GMA_FN), c: new Float64Array(GMA_FN) }, gmV = new Float64Array(GMA_FN), gmC = new Uint8Array(GMA_FN), GMA_LV = new Float64Array(GMA_FN * 6); let gmRow = new Uint8Array(1200), gmX0 = new Int16Array(1200), gmX1 = new Int16Array(1200);
let GMA_PZ = null;
function gmATo(c) {
  if (!c) { if (!GMA_PZ) GMA_PZ = new Float32Array(PR.SW * PR.SH); for (let y = 0; y < PR.h; y++) GMA_PZ.fill(-1e9, y * PR.SW, y * PR.SW + PR.w); return { P: PR.col, Z: GMA_PZ, I: PR.id, W: PR.SW, w: PR.w, h: PR.h, ox: PR.ox, oy: PR.oy, pr: true }; }
  if (c.img) return { P: c.P, Z: c.gmZ || (c.gmZ = new Float32Array(c.w * c.h).fill(-1e9)), W: c.w, w: c.w, h: c.h, ox: -c.ox, oy: -c.oy };
  return { P: c.P, Z: c.Z, W: c.W, w: c.W, h: c.H, ox: c.ox, oy: c.oy, box: c.box };
}
const GMA_I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// (o.dk: as dark as somebody standing on the stage. A fighter's picture has a bit of night over it, js/stage.js Light.at, and what's drawn beside it hasn't)
const GMA_DK = [GMA_STONE, GMA_COLD, GMA_MOSS, GMA_AMB, GMA_WHT].map(R => R.map(c => { const f = s => Math.round((c >>> s & 255) * 0.75 + (0x140609 >>> s & 255) * 0.25); return (0xff000000 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; }));
function gmAPut(T, S, X, Y, Z, M, o = {}) {
  const s = o.s || 1, n = S.K, R = o.R || (o.dk ? GMA_DK[0] : GMA_STONE), C = o.C || (o.dk ? GMA_DK[1] : GMA_COLD), MS = o.dk ? GMA_DK[2] : GMA_MOSS, AM = o.dk ? GMA_DK[3] : GMA_AMB, WH = o.dk ? GMA_DK[4] : GMA_WHT, RN = R.length - 1, CN = C.length - 1, L = o.L || [], K = GMA_KEY, amb = o.amb ?? 0.1, base = (o.v || 0) + (o.fl || 0) * 5, hole = o.hole, wh = o.wh || 0; let nf = 0, nb = 0, xl = -1e9, xh = 1e9, yl = -1e9, yh = 1e9; void xl; void xh; void yl; void yh;
  const flat = []; for (let i = 0; i < n; i++) {
    const a = S.N[i * 3], b = S.N[i * 3 + 1], c = S.N[i * 3 + 2], nx = M[0] * a + M[1] * b + M[2] * c, ny = M[3] * a + M[4] * b + M[5] * c, nz = M[6] * a + M[7] * b + M[8] * c, d = S.D[i] * s;
    if (nz > 0.03) {
      gmF.a[nf] = -nx / nz; gmF.b[nf] = -ny / nz; gmF.c[nf] = d / nz; gmF.i[nf] = i; const l = amb + 0.86 * Math.max(0, nx * K[0] + ny * K[1] + nz * K[2]) + 0.07 * Math.max(0, ny), cold = l < 0.24; gmC[nf] = cold ? 1 : 0; gmV[nf] = (cold ? 0.4 + 4.6 * clamp(0.42 * nx - 0.5 * ny + 0.42 * nz + 0.12, 0, 1) : l * (RN + 0.6) - 0.7) + S.T[i] + base; GMA_LV[nf * 3] = nx; GMA_LV[nf * 3 + 1] = ny; GMA_LV[nf * 3 + 2] = nz; nf++;
    } else if (nz < -0.03) { gmB.a[nb] = -nx / nz; gmB.b[nb] = -ny / nz; gmB.c[nb] = d / nz; nb++; } else flat.push([nx, ny, d]);
  }
  const r = S.R * s + 1, x0 = Math.max(T.ox + 1, Math.floor(X - r)), x1 = Math.min(T.ox + T.w - 1, Math.ceil(X + r)), y0 = Math.max(T.oy + 1, Math.floor(Y - r)), y1 = Math.min(T.oy + T.h - 1, Math.ceil(Y + r)); if (x1 <= x0 || y1 <= y0) return; if (T.box && !T.box(x0 - 1, y0 - 1, x1 + 1, y1 + 1)) return;
  if (T.pr) prPart(); const id = PR.cur, W = T.W, P = T.P, ZB = T.Z, I = T.I, H = y1 - y0; gmRow.fill(255, 0, x1 - x0 + 2); let top = -1, bot = -1;
  const mx = 1 / s, m0 = M[0] * mx, m1 = M[1] * mx, m2 = M[2] * mx, m3 = M[3] * mx, m4 = M[4] * mx, m5 = M[5] * mx, m6 = M[6] * mx, m7 = M[7] * mx, m8 = M[8] * mx, saw = S.saw, drill = S.drill, big = s * S.R > 34 ? 1 : 0;
  for (let j = 0; j < H; j++) {
    const y = y0 + j, dy = y + 0.5 - Y; let lo = x0 + 0.5 - X, hi = x1 - 0.5 - X;
    for (const [a, b, d] of flat) { const q = d - b * dy; if (Math.abs(a) < 1e-6) { if (q < 0) hi = lo - 1; } else if (a > 0) hi = Math.min(hi, q / a); else lo = Math.max(lo, q / a); }
    for (let f = 0; f < nf && lo <= hi; f++) { const fa = gmF.a[f], fc = gmF.b[f] * dy + gmF.c[f]; for (let b = 0; b < nb; b++) { const A = fa - gmB.a[b], q = gmB.b[b] * dy + gmB.c[b] - fc; if (A > 1e-9) lo = Math.max(lo, q / A); else if (A < -1e-9) hi = Math.min(hi, q / A); else if (q > 0) hi = lo - 1; if (lo > hi) break; } }
    if (lo > hi) { gmX0[j] = 1; gmX1[j] = 0; if (top >= 0) break; continue; } const a0 = Math.ceil(lo + X - 0.5), a1 = Math.floor(hi + X - 0.5); if (a1 < a0) { gmX0[j] = 1; gmX1[j] = 0; if (top >= 0) break; continue; } if (top < 0) top = j; bot = j; gmX0[j] = a0; gmX1[j] = a1; let was = 255;
    for (let x = a0; x <= a1; x++) {
      const dx = x + 0.5 - X; let z = 1e9, f = 0; for (let k = 0; k < nf; k++) { const q = gmF.a[k] * dx + gmF.b[k] * dy + gmF.c[k]; if (q < z) { z = q; f = k; } }
      const col = x - x0, up = gmRow[col], jx = (y - T.oy) * W + x - T.ox; gmRow[col] = f; const ed = (was !== 255 && was !== f) || (up !== 255 && up !== f), ov = was !== 255 && was !== f ? was : up; was = f; if (P[jx] && ZB[jx] > Z + z) continue;
      const lx = m0 * dx + m3 * dy + m6 * z, ly = m1 * dx + m4 * dy + m7 * z, lz = m2 * dx + m5 * dy + m8 * z, i = gmF.i[f], ax = S.A[i], u = ax === 0 ? lz : lx, v = ax === 1 ? lz : ly;
      if (hole) { const h = hole(lx, ly, lz, x, y, i); if (h != null) { if (h === 0) continue; P[jx] = h; ZB[jx] = Z + z - 2; if (I) I[jx] = id; continue; } }
      let t = GMA_TX[((v + S.O[i * 2 + 1] + 256) & 127) * GMA_TN + ((u + S.O[i * 2] + 256) & 127)] * (big ? 1.15 : 0.95);
      if (!S.k[i]) { if (saw && ax !== 1) { const g = (v * 0.8 + u * 0.35 + 512 + 2 * t) % (big ? 7 : 4.4); if (g < 0.9) t -= 0.42 * saw; } if (drill && ax === (drill > 1 ? 0 : 2) && Math.abs(u) > (ax === 2 ? S.w : S.d) * 0.2) { const g = ((u + 200) % 9) / 9; if (g < 0.55) t += (g < 0.2 ? -1.6 : g < 0.4 ? -0.3 : 1.1); } }
      let q = gmV[f] + t; const cold = gmC[f]; if (ed) q += Math.max(gmV[f], gmV[ov]) > 2.6 && !(cold && gmC[ov]) ? 1.35 : 0.5; const by = AR_BYQ[((y & 3) << 2) + (x & 3)];
      if (L.length) { let g = 0; for (let k = 0; k < L.length; k++) { const p = L[k], X1 = p[0] - x, Y1 = p[1] - y, Z1 = p[2] - Z - z, d2 = X1 * X1 + Y1 * Y1 + Z1 * Z1, d = Math.sqrt(d2) + 1e-6, c = (GMA_LV[f * 3] * X1 + GMA_LV[f * 3 + 1] * Y1 + GMA_LV[f * 3 + 2] * Z1) / d + 0.22; if (c > 0) g += p[3] * c / (1 + d2 / 60); } if (g > 0.3 + 0.24 * by) { const G = by < wh ? WH : AM, e = q * 0.42 + g * 4.6 - 0.4 + by * 0.98; P[jx] = G[e <= 0 ? 0 : e >= 7 ? 7 : e | 0]; ZB[jx] = Z + z; if (I) I[jx] = id; continue; } }
      if (S.moss && ly < -S.h * 0.25 && S.N[i * 3 + 1] < 0.35) { const g = arN(lx / 5 + S.seed, lz / 5 + ly / 7, 4420) + 0.3 * (hash2(x, y, 4421) - 0.5) + 0.35 * clamp((-ly / S.h - 0.5), 0, 0.5); if (g > 1 - S.moss) { const e = 1.2 + q * 0.55 + 1.5 * (hash2(x, y, 4422) - 0.5) + by; P[jx] = MS[e <= 0 ? 0 : e >= 6 ? 6 : e | 0]; ZB[jx] = Z + z; if (I) I[jx] = id; continue; } }
      if (cold) { q += by; P[jx] = C[q <= 0 ? 0 : q >= CN ? CN : q | 0]; } else { q += by; P[jx] = R[q <= 0 ? 0 : q >= RN ? RN : q | 0]; } ZB[jx] = Z + z; if (I) I[jx] = id;
    }
  }
  // the dark line round it, only over what's behind it
  if (top < 0 || o.line === false) return; const cy = o.cy ?? 1e9, ink = o.ink || GMA_INK, dot = (x, y) => { if (y > cy || x < T.ox || y < T.oy || x >= T.ox + T.w || y >= T.oy + T.h) return; const k = (y - T.oy) * W + x - T.ox; if (P[k] ? ZB[k] < Z - 1 : T.out) { if (!P[k]) ZB[k] = Z - 1; P[k] = ink; } };
  for (let j = top - 1; j <= bot + 1; j++) { let a = 1e9, b = -1e9; for (let k = -1; k <= 1; k++) { const q = j + k; if (q < top || q > bot) continue; a = Math.min(a, gmX0[q] - (k ? 0 : 1)); b = Math.max(b, gmX1[q] + (k ? 0 : 1)); } const y = y0 + j, on = j >= top && j <= bot, A = on ? gmX0[j] : 1e9, B = on ? gmX1[j] : -1e9; for (let x = a; x <= b; x++) { if (on && x >= A && x <= B) { x = B; continue; } dot(x, y); } }
}
const GMA_INK = PK('#0c0a0e'), AR_BYQ = new Float32Array(16); for (let i = 0; i < 16; i++) AR_BYQ[i] = bayer(i & 3, i >> 2) * 0.98;
// a turn: about x (nose down), then y (round), then z (over), in degrees. Lists of nine, a row at a time
function gmATurn(x, y, z) { const a = x * GMA_D, b = y * GMA_D, c = z * GMA_D, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); return gmAMul([cc, -sc, 0, sc, cc, 0, 0, 0, 1], gmAMul([cb, 0, sb, 0, 1, 0, -sb, 0, cb], [1, 0, 0, 0, ca, -sa, 0, sa, ca])); }
function gmAMul(A, B) { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; return o; }
const GMA_VM = [1, 0, 0, 0, GMA_CP, GMA_SP, 0, -GMA_SP, GMA_CP], gmASee = M => gmAMul(GMA_VM, M), gmALook = p => [p[0], p[1] * GMA_CP + p[2] * GMA_SP, -p[1] * GMA_SP + p[2] * GMA_CP];
// ================================================================ THE GOLEM ITSELF: twenty stones and the light between them
// each one: a list of blocks and where they sit in it. A fist is four fingers, a palm and a thumb
const GMA_ONE = S => [{ S, o: [0, 0, 0] }], GMA_FIST = (k, o = {}) => [{ S: gmABlock(300 + k, 10.4, 6.2, 8, { cut: 0.14, ...o }), o: [0, -4.6, -1] }, ...[0, 1, 2, 3].map(i => ({ S: gmABlock(310 + k * 5 + i, 2.75, 6.6 - 0.5 * Math.abs(i - 1.4), 5.4, { cut: 0.16, tilt: 0.06, saw: 0, ...o }), o: [-8.1 + 5.4 * i, 4.6 - 0.5 * Math.abs(i - 1.4), 1.6] })), { S: gmABlock(340 + k, 3.1, 5.2, 3.6, { cut: 0.18, saw: 0, ...o }), o: [-9.6, 0.4, 7.4] }];
const GMA_S = {
  pel: GMA_ONE(gmABlock(11, 11.4, 6.4, 8.6, { cut: 0.12 })), bel: GMA_ONE(gmABlock(12, 7.4, 3.6, 6.4, { cut: 0.12, tone: -0.4 })), che: GMA_ONE(gmABlock(13, 21.5, 15, 10, { cut: 0.13, tilt: 0.09, moss: 0.16 })), hea: GMA_ONE(gmABlock(24, 10, 8.4, 8.8, { cut: 0.12, tilt: 0.05, moss: 0.2, saw: 0 })),
  hu1: GMA_ONE(gmABlock(15, 12, 8, 9.8, { cut: 0.17, moss: 0.62, saw: 0 })), hu2: GMA_ONE(gmABlock(16, 10, 7.2, 9, { cut: 0.17, moss: 0.56, saw: 0 })),
  shn: GMA_ONE(gmABlock(17, 9.4, 9.6, 10.4, { cut: 0.15, moss: 0.34 })), shf: GMA_ONE(gmABlock(18, 9.4, 9.6, 10.4, { cut: 0.15, moss: 0.34 })), upn: GMA_ONE(gmABlock(19, 5.8, 6.6, 6, { cut: 0.14 })), upf: GMA_ONE(gmABlock(20, 5.8, 6.6, 6, { cut: 0.14 })),
  fon: GMA_ONE(gmABlock(21, 9, 10.2, 8.8, { cut: 0.12, drill: 1 })), fof: GMA_ONE(gmABlock(22, 9, 10.2, 8.8, { cut: 0.12, drill: 1 })), fin: GMA_FIST(1), fif: GMA_FIST(2),
  thn: GMA_ONE(gmABlock(25, 7.6, 7, 7.8, { cut: 0.13 })), thf: GMA_ONE(gmABlock(26, 7.6, 7, 7.8, { cut: 0.13 })), smn: GMA_ONE(gmABlock(27, 6.8, 6.2, 7, { cut: 0.12 })), smf: GMA_ONE(gmABlock(28, 6.8, 6.2, 7, { cut: 0.12 })), ftn: GMA_ONE(gmABlock(29, 9.4, 4.4, 11.6, { cut: 0.15 })), ftf: GMA_ONE(gmABlock(30, 9.4, 4.4, 11.6, { cut: 0.15 })),
};
const GMA_IDS = Object.keys(GMA_S);
// how it stands. Everything's in stage px from the point on the floor under it, before it's looked at from above. It faces left (yw 90 would be straight at the left edge, 0 straight at us)
//   hx hy hz  its hips, from where they are at rest · yw which way they face · ln how far it leans forward · rl over to one side (+ to our right) · tw how far its chest is turned from its hips
//   kx ky kz  its chest, moved by itself · hw hp hr its head: turned, nodding, tipped over · qx qy qz moved by itself · lx ly which way the lens looks (-1..1) · lz how wide it's open (0..1.4)
//   nx ny nz  its near fist (the one on our side) · nr np nq how that's turned · nb which way that elbow goes · fx fy fz fr fp fq fb the same for the far one
//   ax ay az  its near foot, bx by bz the far one · at bt their toes up · gp how far apart the stones are (1 as it stands, 0 touching) · gl how strong the light is · wh 1 white, 0 amber · rn the rune · sk how much it shakes
const GMA_P0 = { hx: 0, hy: 0, hz: 0, yw: 38, ln: 12, rl: 0, tw: -4, kx: 0, ky: 0, kz: 0, hw: -4, hp: 2, hr: 0, qx: 0, qy: 0, qz: 0, lx: 0, ly: 0, lz: 1, nx: 37, ny: -22, nz: 30, nr: 0, np: 6, nq: 0, nb: 0, fx: -43, fy: -26, fz: -6, fr: 0, fp: 6, fq: 0, fb: 0, ax: 19, ay: 0, az: 10, bx: -18, by: 0, bz: -10, at: 0, bt: 0, gp: 1, gl: 1, wh: 0, rn: 1, sk: 0, bob: 1 };
const gmAdd = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k], gmSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], gmLen = v => Math.hypot(v[0], v[1], v[2]), gmDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], gmUn = v => { const l = gmLen(v) || 1e-6; return [v[0] / l, v[1] / l, v[2] / l]; }, gmX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const gmMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// three directions: its own right (toward us when it faces left), down, and the way it faces
function gmAFrame(yaw, lean = 0, roll = 0) { const c = Math.cos(yaw * GMA_D), s = Math.sin(yaw * GMA_D); let X = [c, 0, s], Y = [0, 1, 0], Z = [-s, 0, c]; if (lean) { const a = lean * GMA_D, u = Math.cos(a), v = Math.sin(a), z = gmAdd([Z[0] * u, Z[1] * u, Z[2] * u], Y, v); Y = gmAdd([Y[0] * u, Y[1] * u, Y[2] * u], Z, -v); Z = z; } if (roll) { const a = roll * GMA_D, u = Math.cos(a), v = Math.sin(a); if (true) { const r = p => [p[0] * u - p[1] * v, p[0] * v + p[1] * u, p[2]]; X = r(X); Y = r(Y); Z = r(Z); } } return { X, Y, Z }; }
const gmAt = (o, f, x, y, z) => [o[0] + f.X[0] * x + f.Y[0] * y + f.Z[0] * z, o[1] + f.X[1] * x + f.Y[1] * y + f.Z[1] * z, o[2] + f.X[2] * x + f.Y[2] * y + f.Z[2] * z], gmAM = f => [f.X[0], f.Y[0], f.Z[0], f.X[1], f.Y[1], f.Z[1], f.X[2], f.Y[2], f.Z[2]];
// the middle joint of an arm or a leg. Past its reach it's pulled straight, and the light between the stones gets longer
function gmABend(S, H, l1, l2, pole) { const v = gmSub(H, S), D = gmLen(v) || 1e-6, u = gmUn(v), R = l1 + l2; if (D >= R * 0.998) return gmAdd(S, u, l1 * Math.min(1.5, D / R)); const a = clamp((l1 * l1 - l2 * l2 + D * D) / (2 * D), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = gmUn(gmAdd(pole, u, -gmDot(pole, u))); return gmAdd(gmAdd(S, u, a), p, h); }
const gmABone = (A, B, F) => { const Y = gmUn(gmSub(B, A)); let Z = gmAdd(F, Y, -gmDot(F, Y)); if (gmLen(Z) < 0.05) Z = gmAdd([0, 0, 1], Y, -Y[2]); Z = gmUn(Z); return { X: gmX(Y, Z), Y, Z }; };
const GMA_FL = Object.fromEntries(GMA_IDS.map((k, i) => [k, [1.3 + 0.5 * hash2(i, 1, 4430), 6 * hash2(i, 2, 4430), 1.1 + 0.6 * hash2(i, 3, 4430), 6 * hash2(i, 4, 4430)]]));
// t: the clock (the stones never hang quite still). Back comes { L: every stone, J: every gap, at: points other things need }, seen from above already, from (0, 0) on the floor. o.mi -1: it faces right
function gmARig(P, t = 0, o = {}) {
  const W = {}, J = [], g = P.gp, HF = gmAFrame(P.yw, P.ln * 0.25, P.rl * 0.5), CF = gmAFrame(P.yw + P.tw, P.ln, P.rl), QF = gmAFrame(P.yw + P.tw + P.hw, P.ln * 0.35 + P.hp, P.rl * 0.5 + P.hr), hip = [P.hx, -43 - P.hy, P.hz], ex = g - 1;
  const put = (id, p, f) => { const w = GMA_FL[id], b = P.bob; W[id] = { id, B: GMA_S[id], p: [p[0] + 0.5 * b * Math.sin(t * w[0] + w[1]) + (P.sk ? P.sk * (hash2(Math.floor(t * 40), 1 + w[1] * 10 | 0, 7) - 0.5) * 2 : 0), p[1] + 0.8 * b * Math.sin(t * w[2] + w[3]) + (P.sk ? P.sk * (hash2(Math.floor(t * 40), 2 + w[1] * 10 | 0, 8) - 0.5) : 0), p[2]], f }; return W[id].p; };
  const pel = put('pel', hip, HF), waist = gmAt(hip, HF, 0, -10 - 4 * g, 1), c0 = gmAt(gmAt(waist, gmAFrame(P.yw + P.tw * 0.5, P.ln * 0.7, P.rl), 0, -18 - 4.4 * g, 1), CF, P.kx, P.ky, P.kz), che = put('che', c0, CF), bel = put('bel', gmMix(pel, che, 0.385), gmAFrame(P.yw + P.tw * 0.5, P.ln * 0.6, P.rl));
  const n0 = gmAt(c0, CF, -1, -15 - 3 * g, 9 + 2 * g), hea = put('hea', gmAt(n0, QF, 1 + P.qx, -7 + P.qy, 4 + P.qz), QF); put('hu1', gmAt(c0, CF, 12 + 2 * ex, -20 - 4 * g, -9 - 2 * ex), gmAFrame(P.yw + P.tw + 12, P.ln + 8, P.rl + 10)); put('hu2', gmAt(c0, CF, -13 - 2 * ex, -18 - 4 * g, -9 - 2 * ex), gmAFrame(P.yw + P.tw - 14, P.ln + 4, P.rl - 12));
  const arm = (k, sx, H, b, r, pt, q) => {
    const S = gmAt(c0, CF, sx * (30 + 6.5 * g), -8, sx < 0 ? -3 : 0), pole = gmAdd(gmAdd([CF.X[0] * sx * 0.9, CF.X[1] * sx * 0.9, CF.X[2] * sx * 0.9], CF.Z, -0.8), [0, 1, 0], 0.15 + b), l1 = 21 + 5 * g, l2 = 32 + 10 * g, E = gmABend(S, H, l1, l2, pole), F = gmABone(E, H, CF.Z), U = gmABone(S, E, CF.Z), far = gmLen(gmSub(H, E)); put('sh' + k, S, gmAFrame(P.yw + P.tw + sx * 6, P.ln * 0.7, P.rl + sx * 5)); const up = put('up' + k, gmMix(S, E, 0.76), U), fo = put('fo' + k, gmAdd(E, F.Y, Math.min(13 + 3.4 * g, far * 0.4)), F);
    let f2 = F; if (r) { const a = r * GMA_D, c = Math.cos(a), s = Math.sin(a); f2 = { X: gmAdd([f2.X[0] * c, f2.X[1] * c, f2.X[2] * c], f2.Z, s), Y: f2.Y, Z: gmAdd([f2.Z[0] * c, f2.Z[1] * c, f2.Z[2] * c], f2.X, -s) }; } if (pt) { const a = pt * GMA_D, c = Math.cos(a), s = Math.sin(a); f2 = { X: f2.X, Y: gmAdd([f2.Y[0] * c, f2.Y[1] * c, f2.Y[2] * c], f2.Z, s), Z: gmAdd([f2.Z[0] * c, f2.Z[1] * c, f2.Z[2] * c], f2.Y, -s) }; } if (q) { const a = q * GMA_D, c = Math.cos(a), s = Math.sin(a), z = v => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; f2 = { X: z(f2.X), Y: z(f2.Y), Z: z(f2.Z) }; }
    put('fi' + k, H, f2); void up; void fo; return { S, E, F };
  };
  const AN = arm('n', 1, [P.nx, P.ny, P.nz], P.nb, P.nr, P.np, P.nq), AF = arm('f', -1, [P.fx, P.fy, P.fz], P.fb, P.fr, P.fp, P.fq);
  const leg = (k, sx, x, y, z, toe) => { const S = gmAt(hip, HF, sx * 11, 6 + g, 1), A = [x, y - 8 - 2 * g, z - 1], K = gmABend(S, A, 18, 17, gmAdd(HF.Z, HF.X, sx * 0.5)); put('th' + k, gmMix(S, K, 0.52), gmABone(S, K, HF.Z)); put('sm' + k, gmMix(K, A, 0.56), gmABone(K, A, HF.Z)); put('ft' + k, [x + HF.Z[0] * 3, y - 5.2, z + HF.Z[2] * 3], gmAFrame(P.yw * 0.86 + sx * 6, -toe)); return { S, K }; };
  leg('n', 1, P.ax, P.ay, P.az, P.at); leg('f', -1, P.bx, P.by, P.bz, P.bt);
  const gap = (a, b, p = 1, w = 2.4) => { if (W[a] && W[b]) J.push({ a, b, p, w }); };
  gap('pel', 'bel', 0.8, 5); gap('bel', 'che', 1, 5.4); gap('che', 'hea', 1, 5); gap('che', 'hu1', 0.6, 6.4); gap('che', 'hu2', 0.6, 6); for (const k of ['n', 'f']) { gap('che', 'sh' + k, 1, 5); gap('sh' + k, 'up' + k, 0.9, 3.6); gap('up' + k, 'fo' + k, 0.9, 3.8); gap('fo' + k, 'fi' + k, 1.1, 5.2); gap('pel', 'th' + k, 0.7, 3.6); gap('th' + k, 'sm' + k, 0.7, 3.6); gap('sm' + k, 'ft' + k, 0.65, 3.8); }
  // turned to be seen from above, and (o.mi) the other way round
  const mi = o.mi === -1 ? -1 : 1, see = p => { const q = gmALook(p); return [q[0] * mi, q[1], q[2]]; }, L = GMA_IDS.map(id => { const w = W[id], q = see(w.p), M = gmASee(gmAM(w.f)); if (mi < 0) { M[0] = -M[0]; M[1] = -M[1]; M[2] = -M[2]; } return { id, B: w.B, x: q[0], y: q[1], z: q[2], M }; }), I = {}; for (const s of L) I[s.id] = s;
  const fr = F => { const q = v => { const u = gmALook(v); return [u[0] * mi, u[1], u[2]]; }; return { X: q(F.X), Y: q(F.Y), Z: q(F.Z) }; };
  return { L, J, I, P, t, mi, wr: { n: see(gmAdd(AN.E, AN.F.Y, 24)), f: see(gmAdd(AF.E, AF.F.Y, 24)) }, wf: { n: fr(AN.F), f: fr(AF.F) }, el: { n: see(AN.E), f: see(AF.E) }, sh: { n: see(AN.S), f: see(AF.S) } };
}
// ---------------------------------------------------------------- drawing a rig
// the light in a gap: a short hot bar from one stone to the other that gets thinner the further apart they are. It's never the same two pictures running
function gmALight(T, a, b, w, p, wh, t, seed) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], D = Math.hypot(dx, dy); if (p < 0.03) return; const n = Math.max(2, Math.ceil(D * 1.3)), nx = -dy / (D || 1), ny = dx / (D || 1), fr = Math.floor(t * 15), W = Math.max(1, w * (D > 60 ? 0.9 : 1.15) * (0.55 + 0.45 * Math.min(1.3, p))); if (T.box && !T.box(Math.min(a[0], b[0]) - W - 3, Math.min(a[1], b[1]) - W - 3, Math.max(a[0], b[0]) + W + 3, Math.max(a[1], b[1]) + W + 3)) return;
  for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + dx * k, y = a[1] + dy * k, z = a[2] + dz * k - 2.5, q = arN(i / 5 - t * 9, seed, 4440), ww = W * (0.62 + 0.76 * q) * (D > 60 ? 1 - 0.35 * Math.sin(Math.PI * k) : 1), h = Math.ceil(ww + 1), sw = D > 40 ? (arN(i / 17 - t * 5, seed, 4441) - 0.5) * Math.min(9, D * 0.06) * Math.sin(Math.PI * k) : 0; for (let j = -h; j <= h; j++) { const e = Math.abs(j) / (ww + 0.4), X = Math.round(x + nx * (j + sw)), Y = Math.round(y + ny * (j + sw)); if (e > 1 || (e > 0.62 && hash2(X, Y, fr + seed) > 0.62)) continue; const c = X - T.ox, r = Y - T.oy; if (c < 0 || r < 0 || c >= T.w || r >= T.h) continue; const m = r * T.W + c; if (T.P[m] && T.Z[m] > z) continue; const G = GMA_ROPE[bayer(X, Y) < wh ? 1 : 0]; T.P[m] = G[clamp(Math.round((e < 0.3 ? 4 : e < 0.58 ? 3 : e < 0.86 ? 2 : 1) - (p < 0.6 ? 1 : 0)), 0, 4)]; T.Z[m] = z; if (T.I) T.I[m] = 251; } }
}
const GMA_RUNE = (x, y) => Math.min(Math.hypot(x, y) - 6.6, Math.max(Math.abs(x) - 1.7, Math.abs(y) - 11.4));          // (how far (x, y) is outside the hole: a disc with a bar through it. Under 0 is in it)
// the rune in its chest has burned right through. x y z on the stone: 0 there's nothing there, a color, or null (just stone)
function gmAHole(M, S, wh, rn) {
  const ux = M[6], uy = M[7], uz = M[8], G = wh > 0.5 ? GMA_WHT : GMA_AMB;          // (into the stone, the way we're looking: minus the third row)
  return (x, y, z, X, Y) => { if (z < S.d * 0.4) return null; const e = GMA_RUNE(x, y); if (e > 1.7) return null; if (e > 0) return G[clamp(Math.floor((e < 0.9 ? 6.4 : 4.3) * (0.3 + 0.7 * rn) + bayer(X, Y)), 1, 7)]; for (let k = 1; k < 9; k += 1) { const q = GMA_RUNE(x - ux * k, y - uy * k); if (q > 0.1) return G[clamp(Math.floor((5.6 - k * 0.5) * (0.3 + 0.7 * rn) + bayer(X, Y)), 0, 6)]; if (z - uz * k < -S.d) break; } return 0; };
}
// the lens in the front of its head. s: the head (from gmARig), look x y -1..1, open 0..1.4, hot how bright (1 as usual)
const GMA_IRON = arRamp(['#06060a', '#121218', '#24262e', '#3e424e', '#646a7a', '#a0a6b6', '#e0e6f0']);
function gmALens(T, s, X0, Y0, P, o = {}) {
  const M = s.M, k = (o.k || 1), wh = P.wh || 0, R = 6.1, c = [0, 0.8, 8.9], X = X0 + s.x + (M[0] * c[0] + M[1] * c[1] + M[2] * c[2]) * k, Y = Y0 + s.y + (M[3] * c[0] + M[4] * c[1] + M[5] * c[2]) * k, Z = s.z + (M[6] * c[0] + M[7] * c[1] + M[8] * c[2]) * k, D = M[0] * M[4] - M[1] * M[3]; if (M[8] < 0.1 || Math.abs(D) < 0.05) return { x: X, y: Y, z: Z, on: false };
  const r = Math.ceil((R + 3) * k), G = wh > 0.5 ? GMA_WHT : GMA_AMB, hot = o.hot ?? 1, op = clamp(P.lz, 0, 1.4), ox = P.lx * 1.5, oy = P.ly * 1.3; if (T.box) T.box(X - r - 1, Y - r - 1, X + r + 2, Y + r + 2);
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const x = Math.round(X) + i, y = Math.round(Y) + j, dx = (x - X) / k, dy = (y - Y) / k, a = (M[4] * dx - M[1] * dy) / D, b = (-M[3] * dx + M[0] * dy) / D, q = Math.hypot(a, b); if (q > R + 2.5) continue; const m = (y - T.oy) * T.W + x - T.ox; if (x < T.ox || y < T.oy || x >= T.ox + T.w || y >= T.oy + T.h || (T.P[m] && T.Z[m] > Z + 3.5)) continue; let col;
    if (q > R + 1.7) col = GMA_IRON[0]; else if (q > R - 0.2) { const l = (-a * 0.7 - b * 0.72) / (q || 1); col = GMA_IRON[clamp(Math.round(2.9 + 2.7 * l + (Math.abs((Math.atan2(b, a) / 0.785 + 8.5) % 1 - 0.5) < 0.12 ? 1 : 0)), 1, 6)]; }
    else if (q > R * Math.min(1, op) + 0.1) col = GMA_IRON[clamp(Math.round(1.6 + 1.4 * Math.sin(Math.atan2(b, a) * 6 + q * 0.5)), 0, 3)];
    else { const p = Math.hypot(a - ox, b - oy), w = 0.8 + 0.5 * op; col = p < 1.25 * w ? G[7] : p < 2.3 * w ? G[clamp(Math.round(6 * hot), 0, 7)] : p < 3.1 * w ? G[clamp(Math.round(2 * hot), 0, 7)] : p < 4.3 ? G[clamp(Math.round(4 * hot + (b < 0 ? 0 : 0.6)), 0, 7)] : G[clamp(Math.round(1.4 * hot), 0, 7)]; if (Math.hypot(a + 2.4, b + 2.6) < 0.9) col = G[7]; }
    T.P[m] = col; T.Z[m] = Z + 1.5; if (T.I) T.I[m] = 250;
  }
  return { x: X, y: Y, z: Z, on: true, n: [M[2], M[5], M[8]] };
}
// an iron band that snapped: most of a ring, still hanging round a wrist. C its middle, f the wrist's three directions (from above already), sw how it swings
function gmABand(T, C, f, r, sw = 0, k = 1, seed = 1) {
  const cs = Math.cos(sw), sn = Math.sin(sw); if (T.box && !T.box(C[0] - r * 1.6, C[1] - r * 1.5, C[0] + r * 1.6, C[1] + r * 1.8)) return; const n = Math.ceil(r * 7), a0 = 0.5 + seed * 0.9, a1 = a0 + 4.6;
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), dr = 5 * Math.max(0, i / n - 0.4) + 1.2 * Math.sin(i / n * 9), X = C[0] + (f.X[0] * c + f.Z[0] * s) * r, Y = C[1] + (f.X[1] * c + f.Z[1] * s) * r + dr * k + (c * cs - s * sn) * 1.8, Z = C[2] + (f.X[2] * c + f.Z[2] * s) * r, nz = f.X[2] * c + f.Z[2] * s, nx = f.X[0] * c + f.Z[0] * s, lt = 2.4 - 2.2 * nx + 1.3 * nz; for (let j = 0; j < 4 * k; j++) { const x = Math.round(X + sw * j * 1.4), y = Math.round(Y + j), m = (y - T.oy) * T.W + x - T.ox; if (x < T.ox || y < T.oy || x >= T.ox + T.w || y >= T.oy + T.h || (T.P[m] && T.Z[m] > Z)) continue; const rv = Math.floor(i / (n / 7)) !== Math.floor((i - 1) / (n / 7)) && j > 0.6 * k && j < 2.4 * k; T.P[m] = GMA_IRON[clamp(Math.round((nz < -0.1 ? 0.6 : lt) + (j === 0 ? 1.2 : j >= 4 * k - 1 ? -1.4 : 0) + (rv ? 1.6 : 0)), 0, 6)]; T.Z[m] = Z; if (T.I) T.I[m] = 249; } }
}
// L: stones [{ B, x, y, z, M }] from (0, 0). o.x o.y where that is · o.J the gaps · o.gl o.wh the light · o.t · o.off ids that aren't there · o.v id -> lighter or darker · o.fl a flash · o.k how big (the giant: 4) · o.cr id -> how cracked · o.skip(s)
function gmAShow(T, L, o = {}) {
  const x0 = o.x || 0, y0 = o.y || 0, wh = o.wh || 0, gl = o.gl ?? 1, k = o.k || 1, t = o.t || 0, Q = L.filter(s => !(o.off && o.off[s.id])), I = {}; for (const s of Q) I[s.id] = s; const LT = {}, U = [];
  (o.J || []).forEach((j, i) => { const a = I[j.a], b = I[j.b]; if (!a || !b) return; const p = j.p * gl * (0.86 + 0.14 * Math.sin(t * 7 + i * 1.7)), D = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), m = [x0 + (a.x + b.x) / 2, y0 + (a.y + b.y) / 2, (a.z + b.z) / 2, p * 1.25 * k]; if (D < 90 * k) { (LT[j.a] = LT[j.a] || []).push(m); (LT[j.b] = LT[j.b] || []).push(m); } U.push({ z: Math.min(a.z, b.z) - 6 * k, a: [x0 + a.x, y0 + a.y, a.z], b: [x0 + b.x, y0 + b.y, b.z], w: j.w * k, p, i }); });
  for (const s of Q) U.push({ z: s.z, s }); U.sort((p, q) => p.z - q.z);
  for (const u of U) {
    if (!u.s) { gmALight(T, u.a, u.b, u.w, u.p, wh, t, u.i + 3); continue; } const s = u.s, M = s.M, W = (s.B.length > 1 ? s.B.map(b => ({ b, z: M[6] * b.o[0] + M[7] * b.o[1] + M[8] * b.o[2] })).sort((p, q) => p.z - q.z) : [{ b: s.B[0], z: 0 }]), kk = k * (s.k || 1);
    for (const { b, z } of W) { const c = b.o; gmAPut(T, b.S, x0 + s.x + (M[0] * c[0] + M[1] * c[1] + M[2] * c[2]) * kk, y0 + s.y + (M[3] * c[0] + M[4] * c[1] + M[5] * c[2]) * kk, s.z + z * kk, b.M ? gmAMul(M, b.M) : M, { s: kk, dk: o.dk, L: LT[s.id], wh, v: ((o.v && o.v[s.id]) || 0) + (s.v || 0), fl: o.fl, cy: o.cut && o.cut[s.id] != null ? y0 + o.cut[s.id] : undefined, hole: s.id === 'che' && o.rn != null ? gmAHole(M, b.S, wh, o.rn) : o.cut && o.cut[s.id] != null ? (x, y, z, X, Y) => (Y > y0 + o.cut[s.id] + 2 * hash2(X >> 1, 3, 7) ? 0 : null) : null }); }
  }
}
// ================================================================ THE PIT IT WAS CUT FROM, early in the morning
//   FIELDS.arquarry          the whole place. parts: open (the same without its wall), piece (the bit of the wall with the hole in it), chunk (the rest of the wall, in lumps), blk (the blocks beside you), foot, shin, chest, ...: the giant's
//   GMA_Q                    where things are, in stage px
const GMA_Q = { hole: [566, 283], bluff: 488, step: { x: 104, y: 244, h: 24 }, stand: [58, 236], pieceX: [506, 640], blocks: [[318, 252], [176, 292], [322, 322], [172, 228], [170, 344], [300, 222]] };
{
  const WALL = arRamp(['#191822', '#282631', '#3b373f', '#524b4e', '#6c6260', '#887b72', '#a69786', '#c6b69c', '#e4d5b6', '#faf0d6']), SHADE = arRamp(['#121521', '#1c2133', '#2a3148', '#3b445e', '#505b76', '#6b7790', '#8e9aac']), FLOOR = arRamp(['#1a1920', '#28262d', '#393539', '#4c4646', '#605954', '#766d64', '#8f8576', '#ab9f8b', '#cabda2', '#ece0c4']);
  const SKY = arRamp(['#4f7ea4', '#6793b2', '#84aac0', '#a5c0c8', '#c6d3c8', '#e4e0bf', '#f8e6b0', '#fff0c4']), HILL = arRamp(['#5d7f98', '#7194a6', '#8aa8b2', '#a8bcba']), WOOD = arRamp(['#1a100c', '#33211a', '#523727', '#785238', '#a0744c', '#c99c68', '#ecc890']), PINE = arRamp(['#0c1614', '#16261e', '#24382a', '#3a5238', '#5a7048', '#8a9a60']);
  // ---- the wall: a lot of blocks nobody has taken out yet, in three steps, and on the right a bluff that comes all the way forward
  const ROWS = [-20, 12, 40, 66, 84, 110, 134, 166, 206], BROW = [-20, 34, 66, 98, 132, 166, 200, 234, 268, 310], RIM = x => { const i = Math.floor((x + 40) / 38); return x > 470 ? -20 : clamp(74 - 0.13 * x + 12 * (hash2(i, 1, 4451) - 0.5) - (x > 150 ? 12 : 0) - (x > 330 ? 14 : 0), -20, 120); };
  const cell = (x, y, R, W, sd) => { let r = 0; while (r < R.length - 2 && y >= R[r + 1]) r++; const b = i => (i + 0.7 * hash2(r, 3, sd) + 0.5 * (hash2(i, r, sd) - 0.5)) * W; let i = Math.floor(x / W) - 1; while (b(i + 1) <= x) i++; const x0 = b(i), x1 = b(i + 1), y0 = R[r], y1 = R[r + 1]; return { r, i, id: hash2(i, r, sd + 7), id2: hash2(i, r, sd + 8), x0, x1, y0, y1, e: Math.min(x - x0, x1 - x, y - y0, y1 - y), u: (x - x0) / (x1 - x0), v: (y - y0) / (y1 - y0) }; };
  const corner = y => 488 + 5 * (hash2(BROW.findIndex((b, i) => y < BROW[i + 1]), 2, 4452) - 0.5) * 2, foot = x => { const c = 488; return x < c ? 201 + 2.4 * Math.sin(x * 0.05) + 3 * (arN(x / 9, 2, 4453) - 0.5) : x < c + 22 ? 204 + (x - c) * 3 : 270 + (x - c - 22) * 0.16; };
  const W0 = -8, WW = 656, WH = 320, at = (x, y) => (y + 8) * WW + x + 8;
  // how far out the wall comes at (x, y), and what's cut there. -1e3: no wall
  const LEDGE = (x, y, r) => r + 5 * (hash2(Math.floor((x + 300) / 44 + 0.4 * r), r, 4450) - 0.5);
  function wall() {
    const Z = new Float32Array(WW * WH).fill(-1e3), C = new Array(WW * WH);
    for (let y = -8; y < WH - 8; y++) for (let x = W0; x < W0 + WW; x++) {
      const bl = corner(y), on = x >= bl, side = on && x < bl + 20; if (y > foot(x) || (!on && y < RIM(x))) continue; const k = on ? cell(side ? bl + 1 : x, y, BROW, 46, 4455) : cell(x, y, ROWS, 44, 4456), l1 = LEDGE(x, y, 66), l2 = LEDGE(x, y, 134); let z, top = 0;
      if (on) z = side ? lerp(66, 118, (x - bl) / 20) : 118; else { const a = clamp((y - l1) / 7, 0, 1), b = clamp((y - l2) / 8, 0, 1); z = 8 + 26 * a + 28 * b; top = (a > 0 && a < 1) || (b > 0 && b < 1) ? 1 : 0; }
      const kind = side ? 0.9 : k.id2, vo = !on && !top && kind < 0.075 && k.y1 - k.y0 > 20 && k.e > 2; if (!top) z += (k.id - 0.5) * (on ? 5 : 9); if (!top && kind > 0.075 && kind < 0.34) { const f = ((x - k.x0) % 9) / 9; if (k.v < 0.35 + 0.5 * k.id && f < 0.5) z -= 1.5 * Math.sin(f * TAU); } else if (!top && kind < 0.5) z += 0.22 * Math.sin((x * 0.5 + y * 1.1) * 0.9);
      z += 4 * (arN(x / 13, y / 10, 4457) - 0.5) + 1.1 * (arN(x / 3.4, y / 3, 4458) - 0.5); const seam = !top && (k.e < 1 + 0.9 * arN(x / 6, y / 6, 4459)) && !(k.id < 0.3 && k.x1 - x < 2); if (seam) z -= 2.6; const plug = !top && k.v > 0.84 && k.v < 0.95 && kind > 0.6 && kind < 0.76 && ((x - k.x0) % 9) < 3; if (plug) z -= 2; Z[at(x, y)] = z; C[at(x, y)] = { k, on, side, seam, vo, top };
    }
    return { Z, C };
  }
  const K = GMA_KEY;
  // the hole: the golem's own outline, a finger wider all round
  function holeMask() {
    const w = 150, h = 160, B = { P: new Uint32Array(w * h), Z: new Float32Array(w * h).fill(-1e9), W: w, w, h, ox: -75, oy: -140 }, G = gmARig(Object.assign({}, GMA_P0, { yw: 6, tw: 0, ln: 4, hw: 0, nx: 45, ny: -24, nz: 8, fx: -45, fy: -24, fz: 8, ax: 15, az: 2, bx: -15, bz: 2, gp: 0.7, bob: 0 }), 0); gmAShow(B, G.L, { gl: 0 }); const A = new Uint8Array(w * h); for (let i = 0; i < A.length; i++) A[i] = B.P[i] ? 1 : 0;
    const grow = (A, r, on) => { const O = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let q = !on; for (let j = -r; j <= r && q !== on; j++) for (let i = -r; i <= r; i++) { if (i * i + j * j > r * r + 1) continue; const X = x + i, Y = y + j, a = X >= 0 && Y >= 0 && X < w && Y < h ? !!A[Y * w + X] : false; if (a === on) { q = on; break; } } O[y * w + x] = q ? 1 : 0; } return O; };
    const M = grow(grow(A, 5, true), 3, false); const S = [], out = new Uint8Array(w * h); for (let x = 0; x < w; x++) S.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) S.push(y * w, y * w + w - 1); while (S.length) { const i = S.pop(); if (out[i] || M[i]) continue; out[i] = 1; const x = i % w; if (x) S.push(i - 1); if (x < w - 1) S.push(i + 1); if (i >= w) S.push(i - w); if (i < w * (h - 1)) S.push(i + w); } for (let i = 0; i < M.length; i++) M[i] = out[i] ? 0 : 1; return (x, y) => { x = Math.round(x) + 75; y = Math.round(y) + 140; return x >= 0 && y >= 0 && x < w && y < h && !!M[y * w + x] && y < 142; };
  }
  const HM = { f: null }, hole = (x, y) => (HM.f || (HM.f = holeMask()))(x - GMA_Q.hole[0], y - GMA_Q.hole[1]);
  function paintWall(put, O, keep) {
    const { Z, C } = O; for (let y = -8; y < WH - 8; y++) for (let x = W0; x < W0 + WW; x++) {
      const i = at(x, y), z = Z[i]; if (z < -900 || (keep && !keep(x, y))) continue; const q = C[i], zz = (a, b) => { const j = at(clamp(x + a, W0, W0 + WW - 1), clamp(y + b, -8, WH - 9)); return Z[j] < -900 ? null : Z[j]; }; const L = zz(-1, 0), R = zz(1, 0), U = zz(0, -1), D = zz(0, 1);
      if (q.on && hole(x, y)) {          // into the hole: down and a bit to the right as it goes back, till it meets the stone at the bottom, or the back of it
        let d = 0; while (d < 34 && hole(x + d * 0.22, y + d * 0.34)) d += 1; const v = d >= 34 ? 0.1 + 0.5 * arN(x / 7, y / 7, 4460) : 3.4 - d * 0.1 + 0.9 * (arN(x / 5, y / 3, 4461) - 0.5); put(x, y, arPick(SHADE, v, x, y)); continue;
      }
      if (q.vo) { const k = q.k; let d = 0; while (d < 26 && x + d * 0.3 < k.x1 - 2 && y + d * 0.34 < k.y1 - 2) d++; put(x, y, arPick(SHADE, d >= 26 ? 0.4 + 0.8 * arN(x / 9, y / 7, 4460) : y + d * 0.34 >= k.y1 - 2 ? 3.6 - d * 0.07 : 1.2, x, y)); continue; }
      const dx = clamp(((R ?? z) - (L ?? z)) * 0.34, -2, 2), dy = clamp(((D ?? z) - (U ?? z - 12)) * 0.34, -2.4, 2.4), l = Math.hypot(dx, dy, 1), nx = -dx / l, ny = -dy / l, nz = 1 / l; let lt = Math.max(0, nx * K[0] + ny * K[1] + nz * K[2]); if (q.side) lt = lt * 0.45 + 0.4;
      let v = 1.1 + lt * 6.4 + (q.k.id - 0.5) * 1.1 + (q.k.id2 > 0.82 ? 1 : q.k.id2 < 0.24 ? -0.5 : 0) + 1 * (arN(x / 2.6, y / 2.2, 4462) - 0.5) + (q.top ? 0.8 + 1.4 * (arN(x / 8, y / 2, 4466) - 0.5) : 0), cold = lt < 0.17; if (q.seam) v -= 1.5;
      // water has run down it from the steps for years, and there's moss where it stays wet
      const wet = arN(x / 7, y / 60, 4463); if (wet > 0.62 && !q.side && !q.top) v -= (wet - 0.62) * 5; const edge = U == null || z - U > 6; if (edge) v += 0.9; const ms = arN(x / 15, y / 6, 4464) + (q.top ? 0.27 : U == null || (zz(0, -5) ?? -1e3) < -900 ? 0.32 : 0) - (q.on ? 0.05 : 0);
      if (hole(x - 2, y) !== hole(x + 2, y) || hole(x, y - 2) !== hole(x, y + 2)) v += 1.5;
      if (ms > 0.93) { put(x, y, arPick(GMA_MOSS, 0.7 + lt * 5 + 1.5 * (hash2(x, y, 4465) - 0.5), x, y)); continue; }
      // further off is hazier; the foot of it is in shade
      { const e = Math.abs(x - 330 - (y - 120) * 0.55 - 14 * (arN(y / 17, 3, 4467) - 0.5)) / 74; if (e < 1 && !q.on) v += 1.5 * smooth(clamp((1 - e) * 2.6, 0, 1)); } if (q.on && !q.side && x < 640) v += 0.5 * smooth(clamp((x - 520) / 60, 0, 1)); const far = q.on ? 0 : z < 24 ? 1.6 : z < 50 ? 0.9 : 0.25; if (far) v = lerp(v, 5.4, 0.2 * far); const low = clamp((y - (foot(x) - 30)) / 30, 0, 1); v -= 1.5 * low * (q.side ? 0.3 : 1); if (cold) put(x, y, arPick(SHADE, clamp(0.7 + 0.5 * v + far * 0.6, 0, 6), x, y)); else put(x, y, arPick(WALL, v, x, y));
    }
  }
  // ---- the floor: sawn flat, with the cuts still in it, dust, and chips. There all the time, whatever happens to the wall
  // the floor from above: plates of all sizes, left by whoever took the last blocks out. e: how far from a cut
  function flat(x, z) { const g = Math.floor(z / 74 + 0.2), zz = z / 74 + 0.2 - g, w = 74 + 60 * hash2(g, 1, 4481), a = x / w + 5 * hash2(g, 2, 4481) + 40, i = Math.floor(a), u = a - i, big = hash2(i, g, 4482), sp = 0.3 + 0.4 * hash2(i, g, 4483), hv = big > 0.5 ? (u < sp ? 0 : 1) : 0, e0 = big > 0.5 ? Math.abs(u - sp) * w : 99, id = hash2(i * 3 + hv, g, 4484); return { id, deep: id > 0.86, cut: hash2(i, g, 4485) > 0.25, e: Math.min(Math.min(u, 1 - u) * w, e0, Math.min(zz, 1 - zz) * 74) }; }
  function floor(put, open) {
    const st = GMA_Q.step; for (let y = 192; y < AH + 8; y++) for (let x = W0; x < W0 + WW; x++) {
      const f = foot(x); if (!open && y <= f) continue; if (open && y < 199 + 2 * arN(x / 13, 1, 4470)) continue; const d = (y - 196) / 164, px = (x - 320) / (0.55 + 0.75 * d), pz = Math.pow(d, 0.62) * 300, n = arN2(x / 17, y / 7, 4472), F1 = flat(px, pz), F2 = flat(px + 1.4, pz + 1.6);
      let v = 3.7 + 1.1 * (F1.id - 0.5) + 1.7 * (n - 0.5) + 0.8 * (arN(x / 3, y / 2, 4474) - 0.5) - (F1.deep ? 1 : 0); if (F1.e < 0.8 + 0.5 * d) v -= F1.cut ? 1.9 : 0.5; else if (F1.deep !== F2.deep) v += F1.deep ? -1.6 : 1.6; if (F1.id > 0.55 && (px * 0.5 + pz * 1.3 + 900) % 11 < 1.2) v -= 0.55; if (F1.id < 0.16 && F1.e > 3 && F1.e < 5.4 && (px + 900) % 13 < 3.4) v -= 1.7;
      // white dust lies along the cuts and in the corners
      const ds = arN2(x / 34, y / 11, 4479); if (ds > 0.62) v += (ds - 0.62) * 6;
      // where the sun comes down into the pit: two long pools of it, slanting the way the beams do
      for (const [cx, w] of [[438, 66], [272, 38]]) { const e = Math.abs(x - cx - (y - 260) * 0.55 - 9 * (arN(y / 13, cx, 4480) - 0.5)) / (w * (0.75 + 0.4 * d)); if (e < 1) v += 1.7 * smooth(clamp((1 - e) * 3.4, 0, 1)); } const near = open ? 0 : clamp(1 - (y - f) / 13, 0, 1); v -= 2.2 * near; if (x < st.x + 40) v -= 0.5 * clamp((st.x + 40 - x) / 60, 0, 1); put(x, y, arPick(FLOOR, v, x, y));
    }
    // the step at the left: somebody cut the pit one block deeper here
    for (let y = 214; y < st.y + st.h + 3; y++) for (let x = W0; x < st.x + 12; x++) { const ex = st.x + 4 * (hash2(Math.floor(y / 13), 1, 4475) - 0.5) - (y - 214) * -0.12, back = 214 + 4 * arN(x / 20, 1, 4476); if (x > ex || y < back) continue; const top = y < st.y, k = cell(x + 500, y - st.y + 200, [200, 212, 230], 38, 4477); let v; if (top) { v = 6.3 + 1.4 * (arN2(x / 13, y / 5, 4478) - 0.5) - (y - back < 1.5 ? 2 : 0) + (ex - x < 2 ? 1 : 0); if (((x + (y - 214) * 0.5) % 41 + 41) % 41 < 1) v -= 2; } else { v = 3 + 1.4 * (k.id - 0.5) + 1.3 * (arN(x / 4, y / 3, 4479) - 0.5) - (k.e < 1 ? 1.8 : 0) + (((x - k.x0) % 6) < 2 && k.id2 > 0.5 ? -0.9 : 0) + (y - st.y < 1.4 ? 2.6 : 0); if (y > st.y + st.h - 1) v = 0.6; } put(x, y, arPick(top ? FLOOR : WALL, v, x, y)); }
  }
  function rubble(c, xs, seed, n, big) { for (let i = 0; i < n; i++) { const H = k => hash2(i, k, seed), x = lerp(xs[0], xs[1], H(1)), y = foot(x) + 1 + 7 * H(2) * H(2), r = 1.6 + big * H(3) * H(3); arStone(c, x, y, r, WALL, { seed: seed + i, v: 3.2 }); } }
  function derrick(put) {          // what lifts the blocks out: a mast, a boom, a rope, and one block that's been hanging there since the last working day
    const ln = (x0, y0, x1, y1, w, v) => { const D = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(D * 1.4), nx = -(y1 - y0) / D, ny = (x1 - x0) / D; for (let i = 0; i <= n; i++) for (let j = -w; j <= w; j += 0.6) { const x = x0 + (x1 - x0) * i / n + nx * j, y = y0 + (y1 - y0) * i / n + ny * j; put(x, y, arPick(WOOD, v + (j < -w * 0.4 ? 1.2 : j > w * 0.4 ? -1.2 : 0) + 0.8 * (hash2(i >> 2, Math.round(j), 4481) - 0.5), Math.round(x), Math.round(y))); } };
    ln(136, 214, 141, 88, 2.4, 3); ln(141, 204, 214, 104, 1.8, 3.2); ln(118, 214, 140, 140, 1.2, 2); ln(158, 212, 140, 140, 1.2, 2.2); for (const [a, b, c, d] of [[141, 89, 213, 104], [141, 89, 96, 214]]) ln(a, b, c, d, 0.4, 1.4); ln(131, 212, 147, 212, 2, 2.2);
  }
  function stonePic(w, h, ox, oy, fn) { const c = arPaint(w, h, ox, oy), T = gmATo(c); fn(T, c); return c.done(); }
  // the crane by itself, and what hangs from it (0, 0 is where the rope ends)
  const crane = () => { const c = fieldCanvas(); derrick(c.put); return c.done(); }, load = () => stonePic(28, 30, 14, 2, (T, c) => { gmAPut(T, gmABlock(977, 9.5, 6.5, 8, { cut: 0.1, saw: 0.7 }), 0, 15, 0, upright(18, 24, 0), { v: 0.4 }); for (let i = 0; i <= 9; i++) for (const d of [-1, 1]) c.put(d * i * 0.8, i, WOOD[1]); for (let x = -8; x <= 8; x++) c.put(x, 9 + (Math.abs(x) > 6 ? 1 : 0), WOOD[1]); });
  function sky(put) {
    for (let y = -8; y < 214; y++) for (let x = W0; x < W0 + WW; x++) { const d = Math.hypot((x - 60) * 0.7, (y - 96) * 1.1), q = arN2(x / 80, y / 9, 4490); let v = 0.4 + 5.2 * Math.pow(clamp((y + 8) / 180, 0, 1), 1.3) + 4 * Math.exp(-d / 90); if (q > 0.6) v += (q - 0.6) * 5; put(x, y, arPick(SKY, v, x, y)); }
    for (const [y0, a, s, v] of [[150, 16, 1, 2], [168, 12, 2, 1]]) for (let x = W0; x < W0 + WW; x++) { const t = y0 - a * (arN(x / 60, s, 4491) * 1.4 - 0.3) - 3 * arN(x / 9, s, 4492); for (let y = Math.round(t); y < 214; y++) put(x, y, arPick(HILL, v + (y - t) * 0.03 + (y - t < 1.5 ? 0.8 : 0), x, y)); }
    for (let i = 0; i < 46; i++) { const x = -4 + 652 * (i + 0.6 * hash2(i, 1, 4493)) / 46, h = 9 + 15 * hash2(i, 2, 4493); if (hash2(i, 3, 4493) < 0.25) continue; arPine({ put, get: () => 0 }, x, 192 + 3 * hash2(i, 4, 4493), h, PINE, { seed: 4500 + i, v: 1.6 }); }
  }
  FIELDS.arquarry = {
    name: 'The Old Quarry', sun: { x: 60, y: 60 }, sunCol: [255, 222, 160], amb: [0.9, 0.9, 0.98], lights: [{ x: 420, y: 250, r: 260, col: [255, 216, 150], a: 0.3 }],
    paint(S) {
      const O = wall(), c = fieldCanvas(), { put } = c; sky(put); const g = { put, get: () => 1 }; floor(put, false); paintWall(put, O); for (let i = 0; i < 9; i++) { const x = [18, 60, 104, 196, 232, 290, 340, 382, 446][i]; arPine(g, x, RIM(x) + 2, 16 + 16 * hash2(i, 1, 4494), PINE, { seed: 4600 + i, v: 1.8 }); }
      rubble(g, [-6, 486], 4610, 60, 5); rubble(g, [488, 510], 4680, 14, 4); rubble(g, [510, 648], 4700, 26, 4.4); derrick(put); S.bg = c.done();
      const f = fieldCanvas(); for (const [x, r, s] of [[2, 20, 1], [30, 11, 2], [640, 24, 3], [612, 12, 4]]) arStone(f, x, AH + 8, r, SHADE, { seed: 4720 + s, v: 0.4 }); S.front = f.done(); this.parts = parts(O);
    },
  };
  // ---- what's painted with it, for later
  // half-cut blocks standing about: a cube with the drill holes still in it, two on top of each other, one with a head and a shoulder already out of it, a post, a slab, one with most of a hand
  const BK = [
    { B: [{ S: gmABlock(61, 15, 17, 13, { drill: 1, cut: 0.07 }), o: [0, -17, 0] }], a: 26 }, { B: [{ S: gmABlock(62, 17, 9.4, 13, { cut: 0.08 }), o: [0, -9.4, 0] }, { S: gmABlock(63, 12, 9, 10.6, { drill: 1, cut: 0.09, moss: 0.3 }), o: [-3, -28, 0] }], a: -24 },
    { B: [{ S: gmABlock(64, 16, 12, 12.6, { cut: 0.08 }), o: [0, -12, 0] }, { S: gmABlock(65, 9, 7.6, 8, { cut: 0.13 }), o: [-3, -31, 1] }, { S: gmABlock(66, 6, 6.4, 7, { cut: 0.15 }), o: [10.6, -27, 0] }], a: 30 }, { B: [{ S: gmABlock(67, 11, 21, 11, { drill: 1, cut: 0.07, moss: 0.24 }), o: [0, -21, 0] }], a: 34 },
    { B: [{ S: gmABlock(68, 20, 9.4, 14, { cut: 0.08 }), o: [0, -9.4, 0] }, { S: gmABlock(69, 13, 4, 10, { cut: 0.12, moss: 0.3 }), o: [4, -23, -1] }], a: -30 }, { B: [{ S: gmABlock(70, 14, 11.6, 12, { cut: 0.08 }), o: [0, -11.6, 0] }, ...GMA_FIST(9).map(b => ({ S: b.S, o: [b.o[0], -29 - b.o[1], b.o[2]] }))], a: 38 },
  ];
  const upright = (x, y, z) => gmASee(gmATurn(x, y, z));
  function blockPic(b, i) { return stonePic(72, 78, 36, 66, (T, c) => { const M = upright(0, b.a, 0); for (let y = -3; y <= 5; y++) for (let x = -24; x < 26; x++) if (Math.hypot(x / 24, (y - 1) / 5) < 1) c.put(x + 3, y, PK('#1a171c')); const Q = b.B.map(p => ({ p, q: [0, 1, 2].map(n => M[n * 3] * p.o[0] + M[n * 3 + 1] * p.o[1] + M[n * 3 + 2] * p.o[2]) })).sort((p, q) => p.q[2] - q.q[2]); for (const { p, q } of Q) gmAPut(T, p.S, q[0], q[1], q[2], M, { v: 0.1 }); void i; }); }
  // the giant's stones: g which part of it, w h d, how it's turned, where it is while it's standing (up) and leaning over you (cr), and how near
  const GI = [
    ['hul', 'top', 52, 31, 36, [6, 14, -8], [352, -128], [346, 40], 1, 0.5], ['hur', 'top', 50, 30, 36, [4, -16, 9], [462, -126], [470, 42], 2, 0.5], ['pel', 'hip', 55, 25, 34, [4, 4, 1], [410, 44], [408, 178], 3, 0],
    ['tl', 'leg', 31, 31, 29, [6, 20, 5], [334, 96], [288, 158], 4, 0], ['tr', 'leg', 31, 31, 29, [6, -18, -5], [488, 98], [532, 160], 5, 0], ['c4', 'top', 33, 32, 31, [5, 9, 2], [342, -6], [340, 148], 6, 0], ['c5', 'top', 35, 31, 32, [3, -2, -2], [410, -4], [408, 152], 7, 0], ['c6', 'top', 33, 32, 31, [5, -9, 3], [480, -6], [478, 148], 8, 0], ['c1', 'top', 36, 32, 32, [6, 12, -3], [336, -72], [332, 88], 9, 0.1], ['c2', 'top', 35, 33, 33, [2, 1, 1], [410, -74], [408, 86], 10, 0], ['c3', 'top', 36, 32, 32, [6, -12, 4], [486, -72], [484, 88], 11, 0.1],
    ['sl', 'leg', 27, 28, 27, [4, 14, -3], [322, 156], [286, 178], 12, 0], ['sr', 'leg', 27, 28, 27, [4, -14, 3], [500, 158], [534, 180], 13, 0], ['fl', 'leg', 40, 15, 34, [2, 16, 0], [316, 206], [288, 210], 14, 0], ['fr', 'leg', 40, 15, 34, [2, -16, 0], [506, 208], [536, 212], 15, 0],
  ];
  function giant() {
    return GI.map(([id, g, w, h, d, a, up, cr, n, moss], i) => { const S = gmABlock(800 + i, w, h, d, { cut: 0.1, tilt: 0.1, moss, drill: i % 3 === 0 ? 1 : 0 }), r = Math.ceil(S.R) + 6, pines = moss >= 0.5 ? 5 : 0, W = r * 2, H = r * 2 + (pines ? 26 : 0), oy = r + (pines ? 26 : 0); const mk = LT => stonePic(W, H, r, oy, (T, q) => { const M = upright(...a); gmAPut(T, S, 0, 0, 0, M, { v: -0.7, wh: 1, L: LT }); for (let k = 0; k < pines; k++) { const x = Math.round((-0.66 + 1.3 * k / 4 + 0.16 * hash2(k, i, 4810)) * w); let y = -r; while (y < 0 && !q.get(x, y)) y++; if (y < 0) arPine(q, x, y + 4, 14 + 13 * hash2(k, i, 4811), PINE, { seed: 4820 + k + i * 7, v: 1.4 }); } }), sd = g === 'top' && id[0] === 'c' ? 1.5 : 0; return { id, g, c: mk(null), l: mk([[0, h + 9, 14, 1.9], ...(pines ? [] : [[0, -h - 9, 14, 1.9]]), ...(sd ? [[w + 9, 0, 14, sd], [-w - 9, 0, 14, sd]] : [])]), ox: r, oy, up, cr, n, r }; });
  }
  // the wall, in lumps of a few blocks each, and the piece with the hole in it
  function lumps(O) {
    const c = arPaint(WW, WH, 8, 8); paintWall(c.put, O); const { C, Z } = O, D = new Map(), put = (id, x, y, p) => { let d = D.get(id); if (!d) D.set(id, d = { id, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, L: [] }); d.x0 = Math.min(d.x0, x); d.y0 = Math.min(d.y0, y); d.x1 = Math.max(d.x1, x); d.y1 = Math.max(d.y1, y); d.L.push(x, y, p); };
    for (let y = -8; y < WH - 8; y++) for (let x = W0; x < W0 + WW; x++) { const i = at(x, y); if (Z[i] < -900) continue; const { k, on } = C[i], p = c.get(x, y), pc = on && k.y0 >= 130 && k.x1 > 517 && k.x0 < 612; put(pc ? 'piece' : on ? `b${k.r >> 1}|${(k.i + (k.r >> 1)) >> 1}` : `t${k.r >> 1}|${(k.i + (k.r >> 1)) >> 1}`, x, y, p); }
    const out = [], cut = d => { const w = d.x1 - d.x0 + 1, h = d.y1 - d.y0 + 1, q = arPaint(w, h, -d.x0, -d.y0); for (let i = 0; i < d.L.length; i += 3) q.put(d.L[i], d.L[i + 1], d.L[i + 2]); for (let i = 0; i < d.L.length; i += 3) { const x = d.L[i], y = d.L[i + 1]; if (!q.get(x - 1, y) || !q.get(x, y - 1)) q.put(x, y, WALL[8]); else if (!q.get(x + 1, y) || !q.get(x, y + 1)) q.put(x, y, WALL[0]); } return { c: q.done(), x: d.x0, y: d.y0, w, h }; };
    let piece = null; for (const [id, d] of D) { if (d.L.length < 240) continue; const e = cut(d); if (id === 'piece') piece = e; else out.push(e); } return { piece, chunk: out.sort((a, b) => a.y - b.y || a.x - b.x) };
  }
  // the same place with no wall: what was behind it, and what's left lying where it stood
  function open() {
    const c = fieldCanvas(), { put } = c, g = { put, get: () => 1 }; sky(put); floor(put, true); for (let x = W0; x < W0 + WW; x++) { const h = 3 + 7 * arN(x / 11, 1, 4830); for (let y = Math.round(201 - h); y < 202; y++) put(x, y, arPick(WALL, 4.6 - (201 - y) * -0.1 + 1.6 * (hash2(x >> 1, y >> 1, 4831) - 0.5) + (y < 201 - h + 1.4 ? 1.8 : 0), x, y)); }
    for (let i = 0; i < 120; i++) { const H = k => hash2(i, k, 4840), b = i > 70, x = b ? lerp(492, 650, H(1)) : lerp(-6, 500, H(1)), y = b ? lerp(206, 292, H(2)) : 203 + 6 * H(2); arStone(g, x, y, 2 + (b ? 6 : 6.5) * H(3) * H(3), WALL, { seed: 4850 + i, v: 3.4 }); } derrick(put); return c.done();
  }
  // a heap of it, for afterwards: w wide
  function heap(w, h, n, seed) { return stonePic(w + 20, h + 26, w / 2 + 10, h + 14, T => { const L = []; for (let i = 0; i < n; i++) { const H = k => hash2(i, k, seed), u = (H(1) - 0.5) * 2, y = -h * (1 - u * u) * H(2) * 0.86; L.push({ x: u * w * 0.45, y, z: y * -0.4 + 30 * H(3), i, r: lerp(7, 17, H(4)) * (1 - 0.3 * Math.abs(u)) }); } L.sort((a, b) => b.y * -1 - a.y * -1 || a.z - b.z); L.sort((a, b) => a.y - b.y); for (const p of L) { const H = k => hash2(p.i, k, seed + 1); gmAPut(T, gmABlock(seed + p.i, p.r, p.r * (0.55 + 0.3 * H(1)), p.r * 0.8, { cut: 0.13, moss: H(2) > 0.8 ? 0.4 : 0 }), p.x, p.y - p.r * 0.4, 200 + p.y, upright(24 * (H(3) - 0.5), 180 * H(4), 40 * (H(5) - 0.5)), { v: -0.3 }); } }); }
  // the giant's arms: a fist, a forearm and an upper arm as big as the rest of it, painted all the way round (0: hanging down, a quarter of the way: pointing at the left edge). 24 of each, and 48 of the fist
  function arms() {
    const k = 4, up = n => Array.from({ length: n }, (_, a) => upright(18, -22, a * 360 / n)), pics = (B, r, v, n = 24) => up(n).map(M => stonePic(r * 2, r * 2, r, r, T => { const Q = B.map(p => ({ p, q: [0, 1, 2].map(n => M[n * 3] * p.o[0] + M[n * 3 + 1] * p.o[1] + M[n * 3 + 2] * p.o[2]) })).sort((p, q) => p.q[2] - q.q[2]); for (const { p, q } of Q) gmAPut(T, p.S, q[0], q[1], q[2], M, { v }); }));
    const fist = [{ S: gmABlock(880, 10.4 * k, 6.2 * k, 8 * k, { cut: 0.12, drill: 1 }), o: [0, -4.6 * k, -k] }, ...[0, 1, 2, 3].map(i => { const h = 6.6 - 0.5 * Math.abs(i - 1.4); return { S: gmABlock(884 + i, 2.75 * k, h * k, 5.4 * k, { cut: 0.14, tilt: 0.06, saw: 0.6 }), o: [(-8.1 + 5.4 * i) * k, (11.2 - h) * k * 0.98, 1.6 * k] }; }), { S: gmABlock(890, 3.1 * k, 5.2 * k, 3.6 * k, { cut: 0.16, saw: 0.6 }), o: [-9.6 * k, 0.4 * k, 7.4 * k] }];
    return { fist: pics(fist, 75, -0.4, 48), fore: pics([{ S: gmABlock(894, 35, 40, 33, { cut: 0.11, drill: 1 }), o: [0, 0, 0] }], 66, -0.3), upr: pics([{ S: gmABlock(895, 27, 31, 28, { cut: 0.12, moss: 0.2 }), o: [0, 0, 0] }], 54, -0.5) };
  }
  // clouds of dust, a few pictures each: they swell, come apart, and thin out. R how big
  const DUST = arRamp(['#3e3833', '#574e46', '#72675b', '#8d8070', '#aa9c86', '#c8bba0']);
  function puffs(R, seeds, n) { return seeds.map(sd => { const B = Array.from({ length: 17 }, (_, i) => { const H = k => hash2(i, k, sd); return { a: (i * 2.4 + 0.7 * H(1)), d: 0.95 * Math.sqrt((i + 0.4) / 17), r: 0.5 + 0.75 * H(3), z: H(4) }; }); return Array.from({ length: n }, (_, f) => { const k = (f + 0.5) / n, go = 1 - Math.pow(1 - k, 2.4), W = R * 2 + 8, L = B.map(b => ({ x: Math.cos(b.a) * b.d * R * (0.3 + 0.8 * go), y: Math.sin(b.a) * b.d * R * (0.3 + 0.6 * go) * 0.8 - R * 0.12 * k, r: R * b.r * (0.24 + 0.2 * go), z: b.z * R * 0.3 })), out = clamp((k - 0.34) / 0.66, 0, 1); return stonePic(W, W, R + 4, R + 4, (T, c) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { let bz = -1e9, bl = null, bd = 0; for (const l of L) { const dx = x - l.x, dy = y - l.y, wb = 1 + 0.7 * (arN(x / 6 + sd, y / 5 + f * 0.4, sd + 3) - 0.5), d = Math.hypot(dx, dy) / (l.r * wb); if (d >= 1) continue; const z = Math.sqrt(1 - d * d) * l.r + l.z; if (z > bz) { bz = z; bl = l; bd = d; } } if (!bl) continue; const nx = (x - bl.x) / bl.r, ny = (y - bl.y) / bl.r, nz = Math.sqrt(Math.max(0, 1 - bd * bd)), li = 0.45 * (-0.5 * nx - 0.7 * ny + 0.4 * nz) + 0.6 * (-0.35 * x - 0.7 * y) / R + 0.12, th = out * 1.15 * (0.55 + 0.7 * bd) + 0.5 * (arN(x / 6, y / 6, sd + 9) - 0.5) * (out > 0 ? 1 : 0); if (bayer(x & 7, y & 7) < th) continue; c.put(x, y, arPick(DUST, 2.3 + 2.6 * li - 0.5 * out + 0.9 * (arN(x / 4, y / 3, sd + 5) - 0.5), x, y)); } }); }); }); }
  // every seam in the wall, the nearest to the hole first: x, y, how far. The light runs along them
  function seams({ Z, C }) { const L = []; for (let y = -4; y < 300; y++) for (let x = -4; x < 644; x++) { const i = at(x, y), q = C[i]; if (Z[i] < -900 || !q || !q.seam || hole(x, y)) continue; L.push([x, y, Math.round(Math.hypot((x - 566) * 0.92, y - 214) + 46 * (arN(x / 26, y / 20, 4900) - 0.5))]); } L.sort((a, b) => a[2] - b[2]); const A = new Int16Array(L.length * 3); L.forEach((p, i) => A.set(p, i * 3)); return A; }
  function parts(O) { const l = lumps(O); return { open: open(), piece: l.piece, chunk: l.chunk, blk: BK.map(blockPic), giant: giant(), crane: crane(), load: load(), arm: arms(), seam: seams(O), heap: heap(210, 34, 26, 900), heapS: heap(110, 18, 12, 940), puff: puffs(27, [5, 6, 7], 8), cloud: puffs(56, [8, 9], 9) }; }
}
