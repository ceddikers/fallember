'use strict';
// THE HOLLOW MAIL's body (moves: hollowmail-moves.js; effects: hollowmail-fx.js). Plan 46, section 7.2; the look approved
// 2026-12-13 (tools/emberhills-concept.js, docs/look/foes/common46/emberhills-looks.png), taken to pieces here so it can move.
//
// A burnt knight's plate with nothing in it but smoke. Every plate is its own piece, hung on the smoke: the smoke moves first
// and the iron comes after it, so anything can be lifted off, sent across the stage, dropped in a heap or put back on.
//
// Pose channels (x+ toward the party, y down; hands from their shoulders):
//   bx by tor   the trunk off to one side, up (+), and leaning forward, degrees        ld  the legs out ahead of the rest of it (1: all the way there)
//   Ax Ay Ar Bx By Br   each greave: where, how far off the floor, how far tipped       go  walking
//   rHx rHy wa  the sword hand, which way the sword points (0 the party, 90 down)       cb  how far the smoke of that arm sags (- arches)
//   sx sy       that shoulder lifted off                                                tk ox oy   that hand put to p.T, off it by this much
//   lHx lHy     the far hand      tl  the far hand put to p.T instead (state() says)    bo  both hands on the hilt
//   hx hy ha    the helm off the neck, its tip      vi  its visor up      hm  0 on the neck .. 1 in the far hand
//   fit         how well the armour fits: 1, there's a man in it      co  the coal      bl  the half of the blade that isn't there, in light
//   fa fr       0 whole .. 1 a heap on the floor (fr: built up feet first, helm last)      fb  the near greave the right way round (-1: not)      sm  how much smoke

const HML = { pal: {}, ramps: {
  plate: ['#0d0b0e', '#262329', '#4a4750', '#a09ca4'], plateF: ['#080709', '#171519', '#2c2a30', '#56525a'], edge: ['#1a120c', '#4c3620', '#8c6a3c', '#e0bc7c'], steel: ['#15161b', '#454a55', '#8a92a0', '#eef2f8'], hot: ['#5a1404', '#c23a08', '#ff8a24', '#ffe08a'], strap: ['#0d0807', '#26190f', '#46301c', '#745434'],
} };
const HML_SMOKE = ['#17131d', '#2a2432', '#463d50', '#6c6178', '#a094a8'].map(PK), HML_LIGHT = ['#ffffff', '#f4ecff', '#c8b8d8', '#8c7c9c'];
const hmlP = L => L.map(([x, y]) => ({ x, y }));

// ---------------------------------------------------------------- smoke
// smooth noise over a tile of 96 that meets itself at its edges, worked out once: [coarse, fine]
let HML_TILE = null;
function hmlTile() {
  if (HML_TILE) return HML_TILE; const N = 96, mk = (c, s) => { const A = new Float32Array(N * N), m = N / c; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = Math.floor(x / c), j = Math.floor(y / c), u = smooth(x / c - i), v = smooth(y / c - j), h = (a, b) => hash2(a % m, b % m, s); A[y * N + x] = lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); } return A; };
  return (HML_TILE = [mk(6, 4), mk(3, 7)]);
}
// limbs of smoke along lines of points ([points, radii]): one body with a torn edge, lit along its top, going up through itself.
// o.q: the time; o.k: how thick (0 nothing); o.lit; o.firm 0..1: its edge clean, as when there's somebody in it
let HML_D = null;
function hmlSmoke(S, o = {}) {
  const k = o.k == null ? 1 : o.k; if (k <= 0.03) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [P, r] of S) P.forEach((p, i) => { x0 = Math.min(x0, p.x - r[i]); x1 = Math.max(x1, p.x + r[i]); y0 = Math.min(y0, p.y - r[i]); y1 = Math.max(y1, p.y + r[i]); });
  const [a0, b0, a1, b1] = prBox(x0 - 2, y0 - 2, x1 + 2, y1 + 2), W = a1 - a0 + 1, H = b1 - b0 + 1; if (W < 1 || H < 1) return; if (!HML_D || HML_D.length < W * H) HML_D = new Float32Array(W * H + 4000); const D = HML_D; D.fill(-9, 0, W * H);
  for (const [P, r] of S) for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], ra = Math.max(0.5, r[i] * lerp(0.65, 1, k)), rb = Math.max(0.5, r[i + 1] * lerp(0.65, 1, k)), m = Math.max(ra, rb) + 1.5, dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
    const [c0, d0, c1, d1] = prBox(Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m, Math.max(a.x, b.x) + m, Math.max(a.y, b.y) + m);
    for (let y = d0; y <= d1; y++) for (let x = c0; x <= c1; x++) { const X = x + 0.5 + PR.ox - a.x, Y = y + 0.5 + PR.oy - a.y, t = clamp((X * dx + Y * dy) / L, 0, 1), d = 1 - Math.hypot(X - dx * t, Y - dy * t) / lerp(ra, rb, t), j = (y - b0) * W + x - a0; if (d > D[j]) D[j] = d; }
  }
  const [A, B] = hmlTile(), N = 96, q = Math.floor((o.q || 0) * 20), sd = (o.seed || 0) * 17, T = o.T || HML_SMOKE, f = o.firm || 0; prPart(); prNoRim();
  for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
    const j = (y - b0) * W + x - a0, d = D[j]; if (d < -0.05) continue; const X = (x + PR.ox + 960 + sd) % N, Y = y + PR.oy + 960 + q, n = A[(Y % N) * N + X], g = B[((Y + (q >> 1)) % N) * N + X]; if (d < (0.5 * n + 0.3 * g) * (1 - 0.8 * f) - 0.12 + (1 - k) * 0.95) continue;          // (going: eaten in from its edges)
    const up = y - 2 >= b0 && D[j - 2 * W] < d ? 0.2 : -0.1, v = 0.2 + d * 0.22 + up + ((n - 0.5) * 0.85 + (g - 0.5) * 0.28) * (1 - 0.55 * f) + (o.lit || 0) - 0.1 * f, i = y * PR.SW + x; PR.col[i] = T[v > 0.78 ? 4 : v > 0.54 ? 3 : v > 0.3 ? 2 : v > 0.1 ? 1 : 0]; PR.id[i] = SMEAR;
  }
}

// ---------------------------------------------------------------- iron
// burnt metal over the plate just drawn, in the plate's own frame (at, turned by a) so it stays put on it: soot, scratches, heat in the cracks
function hmlBurn(R, at, a, s, hot) {
  const c = Math.cos(a), S = Math.sin(a), T = [R.d, R.m, R.l, R.h], H = HML.R.hot, [A] = hmlTile(); for (let y = 0; y < PR.h; y++) { const Yw = y + PR.oy - at.y; if (Yw < -20 || Yw > 20) continue; for (let x = 0; x < PR.w; x++) {
    const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const b = T.indexOf(PR.col[i]); if (b < 0) continue; const Xw = x + PR.ox - at.x, X = Math.round(Xw * c + Yw * S) + 200, Y = Math.round(Yw * c - Xw * S) + 200, n = A[((Y + s * 13) % 96) * 96 + (X + s * 29) % 96], f = hash2(X, Y, s);
    PR.col[i] = T[clamp(b - (n > 0.62 ? 1 : 0) + (n < 0.2 && f > 0.4 ? 1 : 0), 0, 3)]; if (!hot) continue;
    const w = 11, I = Math.floor(X / w), J = Math.floor(Y / w); let d1 = 1e9, d2 = 1e9, id = 0; for (let v = J - 1; v <= J + 1; v++) for (let u = I - 1; u <= I + 1; u++) { const d = Math.hypot((u + 0.15 + 0.7 * hash2(u, v, s)) * w - X, (v + 0.15 + 0.7 * hash2(u, v, s + 1)) * w - Y); if (d < d1) { d2 = d1; d1 = d; id = hash2(u, v, s + 2); } else if (d < d2) d2 = d; }
    if (d2 - d1 < 0.75 && id > 1 - hot) PR.col[i] = id > 0.9 ? H.l : H.m;
  } }
}
function hmlPlate(L, at, ang, W, s, hot, bulge = 0.95) { const u = castAt(at, ang); prPart(); prPoly(L.map(([x, y]) => u(x, y)), W, bulge); hmlBurn(W, at, ang * D2R, s, hot); return u; }
const HML_UP = [[-6, -5], [0, -6.5], [6, -4], [6, 4], [0, 5.5], [-6, 4]], HML_FORE = [[-9, -4], [2, -6], [8, -4.5], [9, 3], [0, 6], [-9, 4]], HML_SHN = [[-9, 2], [-7, -6], [0, -9.5], [7, -5], [8, 3], [2, 8], [-6, 8]], HML_SHF = [[-5, -2], [0, -7], [6, -3], [6, 4], [0, 6]], HML_ELF = [[-4, 4], [-3, -4], [3, -5], [5, 2], [1, 5]];
function hmlShoulder(at, ang, R, far) { const u = hmlPlate(far ? HML_SHF : HML_SHN, at, ang, far ? R.plateF : R.plate, far ? 41 : 53, far ? 0.2 : 0.3, 1); if (far) return; prLine(u(-7, -5), u(5, -5), R.plate.h, true); prPart(); prChain([u(-8, 7), u(1, 7.5), u(8, 3)], [1.1, 1.3, 1.1], R.edge); }
// a gauntlet closed round something at h, its cuff back along ang
function hmlFist(h, ang, R, W) { const u = castAt(h, ang); prPart(); prPoly([u(-9, -4.2), u(-3, -2.6), u(-3, 2.6), u(-9, 4.2)], W, 0.9); prLine(u(-9, -4), u(-9, 4), R.edge.l, true); prPart(); prEll(h, 3.6, 3.3, W); for (const k of [-1.6, 0.2, 2]) prDot(u(1.6, k), W.d); prDot(ntOff(h, -1, -2), W.h); }
// the sword: long once, broken off halfway. bl: the half that isn't there, in light
const HML_SWORD = 40, HML_WHOLE = 66;
function hmlSword(h, ang, R, bl = 0) {
  const u = castAt(h, ang), len = HML_SWORD; prPart(); prCap(u(-10), u(2), 1.4, 1.4, R.strap); for (const k of [-8, -5, -2]) prLine(u(k, -1.4), u(k + 1, 1.4), R.strap.h, true); prPart(); prEll(u(-12), 2.2, 2.2, R.edge);
  prPart(); prChain([u(3, -9), u(4, -4), u(4, 4), u(3, 9)], [1.6, 1.4, 1.4, 1.6], R.edge);
  if (bl > 0.02) { const e = lerp(len - 6, HML_WHOLE, bl); for (let k = len - 8; k <= e; k += 0.5) { const w = Math.min(3.8, (e - k) * 0.9); for (let j = -w; j <= w; j += 0.5) { const q = Math.abs(j) / 3.8, c = u(k, j); if (k > e - 5 && hash2(Math.round(k * 2), Math.round(j * 2), 3) > 0.6) continue; hmlPx(c, HML_LIGHT[q < 0.35 ? 0 : q < 0.7 ? 1 : 2]); } } }
  prPart(); prPoly([u(5, -4), u(len - 8, -3.6), u(len - 3, -4), u(len - 5, -1), u(len + 2, 0.5), u(len - 3, 1.6), u(len - 1, 3.6), u(len - 7, 3.4), u(5, 4)], R.steel, 0.5); ntLine([u(6, 0.4), u(len - 8, 0.4)], R.steel.d, true); ntLine([u(6, -0.8), u(len - 9, -0.8)], R.steel.h, true); ntLine([u(6, -3.4), u(len - 6, -3)], R.steel.h, true);
  for (const [k, j] of [[18, 3.4], [27, -3.4], [12, 3.6]]) { prDot(u(k, j), R.steel.d); prDot(u(k + 1, j), R.steel.d); } prLine(u(len - 4, -3.4), u(len + 1, 0.5), R.hot.m, true); prLine(u(len - 3, 2), u(len - 1, 3.4), R.hot.m, true);
}
// one pixel of light: no outline round it, no rim on it
function hmlPx(p, hex) { const x = Math.floor(p.x) - PR.ox, y = Math.floor(p.y) - PR.oy; if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return; const i = y * PR.SW + x; PR.col[i] = PK(hex); PR.id[i] = SMEAR; }
// a closed helm: a long snout of a visor, a black slit, breath holes. vi: the visor up, and what looks out (ey: a man's eyes)
function hmlHelm(c, ang, R, vi = 0, ey = 0, hot = 1) {
  const u = castAt(c, ang); prPart(); prPoly([u(-8, -4), u(-6, -10), u(-1, -13), u(5, -11.5), u(8, -7), u(8, 1), u(4, 8), u(-4, 9), u(-9, 5)], R.plate, 1); hmlBurn(R.plate, c, ang * D2R, 5, 0.12);
  prPart(); prChain([u(-8, -5), u(-5, -11), u(0, -14), u(6, -12)], [1, 1.3, 1.3, 1], R.edge);
  if (vi > 0.05) { prPart(); prNoRim(); for (let y = -6; y <= 6; y += 0.5) for (let x = 0; x <= 8 - Math.abs(y) * 0.25; x += 0.5) prDot(u(x, y), HML_SMOKE[0]); for (const k of [3.4, 6.6]) if (ey > 0.3) { prDot(u(k, -2), '#f4ecff'); prDot(u(k + 0.8, -2), '#ffffff'); prDot(u(k, -1.2), '#8c7c9c'); } else if (hot) { prDot(u(k, -2), R.hot.h); prDot(u(k + 0.8, -2), R.hot.l); } }
  const P = u(-1, -2), w = castAt(P, ang - 52 * vi), z = (x, y) => w(x + 1, y + 2); prPart(); prPoly([z(0, -6), z(8, -7), z(15, 0), z(9, 6), z(3, 9), z(-1, 5)], R.plate, 0.8); prLine(z(1, -5), z(13, -0.4), R.plate.h, true); prLine(z(1, -6), z(8, -7), R.plate.h, true);
  for (let i = 0; i <= 10; i++) { prDot(z(1.5 + i, -3.4 + i * 0.22), HML_SMOKE[0]); prDot(z(1.5 + i, -2.4 + i * 0.22), HML_SMOKE[0]); } if (vi < 0.3) for (const k of [6.4, 7.4]) prDot(z(k, -1.6), ey > 0.3 ? '#ffffff' : hot ? R.hot.l : R.plate.d); for (const [x, y] of [[4, 2], [6.5, 2.4], [9, 2.4], [5, 4.6], [7.4, 4.6]]) prDot(z(x, y), R.plate.d);
  prPart(); prEll(P, 1.9, 1.9, R.edge); prPart(); prNoRim(); prChain([u(-6, 7), u(-6.5, 11), u(-6, 13)], [1.6, 1.2, 0.9], R.plate); prDot(u(-6, 13), R.hot.l);
}
// a greave, standing on its own at (x, y); r tips its toe up (-) or down (+)
function hmlGreave(at, r, W, s, R, m = 1) {
  const u0 = castAt({ x: at.x, y: at.y - 5 }, r * m), u = (x, y) => u0(x * m, y + 5), P = L => L.map(([x, y]) => u(x, y));
  prPart(); prPoly(P([[-5, -14], [-1, -18], [5, -14], [4.4, -9], [3.4, -5], [-3.4, -5], [-5, -9]]), W, 0.95); hmlBurn(W, at, r * D2R, s, 0.35); prLine(u(1.6, -15), u(1.2, -6), W.h, true); prPart(); prChain(P([[-5, -13], [0, -11.5], [5, -13]]), [1.1, 1.2, 1.1], R.edge);
  prPart(); prPoly(P([[-5, -5], [4, -5.5], [9, -2.5], [13, -0.4], [12, 0.8], [-5, 0.8]]), W, 0.95); hmlBurn(W, at, r * D2R, s + 3, 0.1); for (const k of [2, 5.5, 8.5]) prLine(u(k, -5), u(k + 1, 0), W.d, true);
}
// the breastplate: deep, a ridge down it, a hole burnt through where the heart was, and what's in there
const HML_CHEST = [[-14, -8], [-8, -13], [7, -13], [13, -8], [14.5, 2], [10, 12], [8, 16], [-8, 16], [-11, 11], [-15, 1]];
function hmlChest(at, ang, R, co) {
  const u = hmlPlate(HML_CHEST, at, ang, R.plate, 31, 0.28, 1), L = P => P.map(([x, y]) => u(x, y));
  ntLine(L([[5, -11], [7, 0], [4, 15]]), R.plate.h, true); ntLine(L([[4, -11], [6, 0], [3, 15]]), R.plate.d, true); prPart(); prChain(L([[-12, -9], [-5, -12], [5, -12], [12, -8]]), [1.2, 1.4, 1.4, 1.2], R.edge);
  prPart(); prChain(L([[-9, 16], [0, 17.5], [9, 15.5]]), [1.6, 1.9, 1.6], R.strap); prPart(); prEll(u(3, 17.5), 2, 2, R.edge);
  const c = u(-1, 0), [A] = hmlTile(); prPart(); prNoRim(); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const r = Math.hypot(x, y * 1.05) + (A[((y + 20) * 3 % 96) * 96 + (x + 20) * 3 % 96] - 0.5) * 3.2; if (r > 6.6) continue; prDot(ntOff(c, x, y), r > 5.6 ? (co > 0.15 ? R.hot.l : R.hot.d) : r > 4.6 ? R.hot.d : HML_SMOKE[0]); }
  if (co > 0.05) { const k = 0.65 + 0.6 * co; prPart(); prNoRim(); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const r = Math.hypot(x, y) / k; if (r < 3.3) prDot(ntOff(c, x, y + 0.5), r < 1.3 * Math.min(1.2, co + 0.4) ? R.hot.h : r < 2.3 ? R.hot.l : R.hot.m); } }
  prPart(); prNoRim(); for (const [x, y0, l] of [[-5, 6, 4], [1, 7, 6], [4, 5, 3]]) prLine(u(x - 1, y0), u(x - 1, y0 + l), R.plate.h); return c;
}

// ---------------------------------------------------------------- poses
const HML_BASE = { adv: 0, fl: 1, bx: 0, by: 0, tor: 0, ld: 0, go: 0, Ax: 11, Ay: 0, Ar: 0, Bx: -13, By: 0, Br: 0, rHx: 46, rHy: 22, wa: 78, cb: 12, sx: 0, sy: 0, tk: 0, sw: 0, ox: 0, oy: 0, lHx: 10, lHy: 22, tl: 0, bo: 0, hx: 0, hy: 0, ha: 12, vi: 0.5, hm: 0, fit: 0, co: 0.5, bl: 0, fa: 0, fr: 0, fb: 1, sm: 1, lag: 0, q: 0, nh: 0, nc: 0 };
const hmlO = (o, from = HML_BASE) => Object.assign({}, from, o);
const HML_POSES = (function () {
  const P = { idle: hmlO({}) }; P.home = P.idle;
  // ---- Long Arm. The shoulder lifts off; the arm hangs there on its smoke, goes up, and goes
  P.hlPull = hmlO({ tor: -8, bx: -3, sx: -6, sy: -6, rHx: 30, rHy: 16, wa: 60, cb: 16, hx: -2, ha: 22, vi: 0, lHx: 14, lHy: 12, co: 0.8 });
  P.hlOff = hmlO({ tor: -14, bx: -6, sx: -18, sy: -9, rHx: 10, rHy: 2, wa: 10, cb: 22, ha: 4, lHx: 20, lHy: 6 }, P.hlPull);
  P.hlHigh = hmlO({ tor: -18, bx: -8, sx: -20, sy: -16, rHx: -12, rHy: -50, wa: -118, cb: 4, ha: -10, lHx: 24, lHy: -2, co: 1, Ax: 15, Bx: -17 }, P.hlOff);
  P.hlHighB = hmlO({ tor: -10, bx: -3, sx: -14, sy: -20, rHx: -6, rHy: -60, wa: -128, cb: -14, ha: -4, vi: 0 }, P.hlHigh);
  P.hlSwA = hmlO({ tor: 8, bx: 4, sx: -6, sy: -18, sw: 0.4, wa: -92, cb: -44, ha: 8, lHx: 16, lHy: 4 }, P.hlHighB);
  P.hlHit = hmlO({ tor: 18, bx: 8, sx: 0, sy: -14, sw: 1, ox: -29, oy: -8, wa: 14, cb: -26, ha: 18 }, P.hlSwA);
  P.hlHitF = hmlO({ tk: 1, ox: -30, oy: 12, wa: 44, cb: -14, tor: 21 }, P.hlHit);
  P.hlHitG = hmlO({ sw: 0, rHx: 54, rHy: 34 }, P.hlHitF);
  P.hlReel = hmlO({ tor: -4, bx: -4, sx: -8, sy: -8, tk: 0.42, ox: -40, oy: 10, rHx: 54, rHy: 34, wa: 24, cb: 26, ha: 10, lHx: 18, lHy: 10, co: 0.7 }, P.hlHitG);
  P.hlSnap = hmlO({ tor: -6, bx: -4, sx: 0, sy: 0, rHx: 40, rHy: 18, wa: 60, cb: 12, ha: 14 });
  P.hlSnapB = hmlO({ tor: -10, bx: -6, by: -3, sx: 3, sy: 4, rHx: 42, rHy: 26, wa: 84, hy: 5, ha: 24, vi: 0 }, P.hlSnap);
  // ---- March. The legs go without it
  P.hlStir = hmlO({ by: 5, tor: 12, ha: 40, hy: 2, Ay: 5, Ar: -14, lHx: 16, lHy: 14 });
  P.hlStep = hmlO({ ld: 0.06, go: 1, by: 6, tor: 14, ha: 34, Ay: 0, Ar: 0, lHx: 22, lHy: 4 }, P.hlStir);
  P.hlThere = hmlO({ ld: 1, go: 1, by: 3, tor: 4, ha: 4, vi: 0.8, lHx: 24, lHy: 14 }, P.hlStep);
  P.hlK1u = hmlO({ go: 0, Ax: -6, Ay: 13, Ar: 34, Bx: 2, tor: 8 }, P.hlThere);
  P.hlK1 = hmlO({ Ax: 26, Ay: 16, Ar: -34, Bx: 4, tor: -3, ha: -4 }, P.hlK1u);
  P.hlK1b = hmlO({ Ax: 12, Ay: 5, Ar: -6, Bx: 2, tor: 2 }, P.hlK1);
  P.hlK2u = hmlO({ Ax: 6, Ay: 0, Ar: 0, Bx: -14, By: 15, Br: 40, tor: 8 }, P.hlK1);
  P.hlK2 = hmlO({ Bx: 27, By: 22, Br: -38, Ax: 5, tor: -4 }, P.hlK2u);
  P.hlFoot = hmlO({ Bx: 25, By: 4, Br: 4, Ax: -2, tor: 4, ha: 12 }, P.hlK2);
  P.hlUp = hmlO({ by: -6, tor: 14, ha: 24, rHx: 30, rHy: 24, wa: 100, vi: 0, co: 0.9 }, P.hlFoot);
  P.hlRise = hmlO({ adv: 0.45, ld: 0.55, by: 54, tor: -6, ha: 6, rHx: 30, rHy: -20, wa: -60, cb: 4, lHx: 18, lHy: -16 }, P.hlUp);
  P.hlOver = hmlO({ adv: 0.86, ld: 0.14, by: 68, tor: 10, ha: 34, rHx: 42, rHy: -26, wa: -78, lHx: 30, lHy: -22, co: 1 }, P.hlRise);
  P.hlDrop = hmlO({ adv: 1, ld: 0, by: -4, tor: 30, bx: 4, rHx: 46, rHy: 2, wa: 46, cb: -4, lHx: 30, lHy: 8, hy: 6, ha: 30 }, P.hlOver);
  P.hlDropS = hmlO({ by: -15, tor: 36, rHy: 14, wa: 60, hy: 9, sy: 5, Ax: 2 }, P.hlDrop);
  P.hlTurn = hmlO({ adv: 1, go: 1, tor: 4, ha: 14, rHx: 40, rHy: 20, wa: 70 });
  P.hlHome = hmlO({ adv: 0 }, P.hlTurn);
  // ---- Helm Toss. Both hands, off it comes, and for a moment the two halves of it look at one another
  P.hlHands = hmlO({ tor: 4, rHx: 22, rHy: 12, lHx: -2, lHy: -20, hy: -1, ha: 4, vi: 0 });
  P.hlTwist = hmlO({ hm: 0.5, tor: -8, bx: -3, lHx: 2, lHy: -26, ha: 60, rHx: 20, rHy: 16 }, P.hlHands);
  P.hlLook = hmlO({ hm: 1, tor: -4, lHx: 26, lHy: -14, ha: 172, vi: 0.7, rHx: 14, rHy: 24, wa: 96 }, P.hlHands);
  P.hlLookB = hmlO({ ha: 196, vi: 1, lHx: 24, lHy: -18, tor: 4 }, P.hlLook);
  P.hlBowlB = hmlO({ hm: 1, tor: 24, bx: -4, by: -10, lHx: -34, lHy: 22, ha: 80, vi: 0, rHx: 34, rHy: 4, wa: 20, Ax: 18, Bx: -20, Br: 14 }, P.hlHands);
  P.hlBowl = hmlO({ tor: 40, bx: 10, by: -15, lHx: 20, lHy: 26, ha: 0, rHx: 6, rHy: 16, wa: 120, Ax: 24, Bx: -22, Br: 22 }, P.hlBowlB);
  P.hlBowlF = hmlO({ tor: 26, by: -11, lHx: 31, lHy: -6, rHx: 10 }, P.hlBowl);
  P.hlWatch = hmlO({ hm: 1, tor: 8, bx: 4, lHx: 30, lHy: 8, rHx: 34, rHy: 24, wa: 86, ha: 0 });
  P.hlWatchB = hmlO({ tor: -4, bx: -2, lHx: 28, lHy: -4 }, P.hlWatch);
  P.hlOpen = hmlO({ tor: 8, lHx: 32, lHy: -8, ha: 340 }, P.hlWatch);
  P.hlCatch = hmlO({ tor: -10, bx: -6, lHx: 22, lHy: 2, ha: 300 }, P.hlWatch);
  P.hlRoll = hmlO({ hm: 0, tor: -6, bx: -2, lHx: 28, lHy: 8, ha: 20, hy: -5 }, P.hlWatch);
  P.hlNod = hmlO({ tor: 3, by: -3, hy: 5, ha: 22, vi: 0, lHx: 20, lHy: 14, rHx: 42, rHy: 22 });
  // ---- Last Order. Down on one knee behind the sword. The armour closes up round somebody
  P.hlKneel = hmlO({ by: -17, tor: 16, Ax: 18, Bx: -19, Br: 30, By: 1, rHx: 46, rHy: 14, wa: 90, cb: 6, lHx: 30, lHy: 16, bo: 1, ha: 42, hy: 4, vi: 0, co: 0.5 });
  P.hlMan = hmlO({ fit: 1, co: 1.3, tor: 10, ha: 34, vi: 0.2 }, P.hlKneel);
  P.hlStand = hmlO({ by: 5, tor: -2, Ax: 9, Bx: -9, Br: 0, By: 0, rHx: 38, rHy: 0, wa: -90, cb: 8, lHx: 24, lHy: 2, ha: 2, hy: 0, vi: 0.2, bl: 1 }, P.hlMan);
  P.hlStride = hmlO({ adv: 1, go: 1, by: 2, tor: 12, rHx: 2, rHy: 26, wa: -208, cb: 10, lHx: -4, lHy: 30, ha: 4 }, P.hlStand);
  P.hlCutUp = hmlO({ adv: 1, by: 7, tor: -12, bx: -5, Ax: 14, Bx: -15, rHx: 18, rHy: -42, wa: -146, cb: -2, lHx: 8, lHy: -44, ha: -2 }, P.hlStand);
  P.hlCutA = hmlO({ by: 4, tor: 2, bx: 2, rHx: 38, rHy: -38, wa: -84, lHx: 22, lHy: -38, Ax: 20, Ay: 6, Ar: -12 }, P.hlCutUp);
  P.hlCutB = hmlO({ by: 0, tor: 12, bx: 6, rHx: 50, rHy: -20, wa: -30, lHx: 32, lHy: -20, Ax: 25, Ay: 3 }, P.hlCutA);
  P.hlCut = hmlO({ by: -5, tor: 20, bx: 8, rHx: 50, rHy: 2, wa: 22, lHx: 33, lHy: 2, Ax: 27, Ay: 0, Ar: 0, Bx: -18, Br: 16 }, P.hlCutB);
  P.hlCutF = hmlO({ by: -8, tor: 24, rHx: 42, rHy: 16, wa: 62, lHx: 26, lHy: 16 }, P.hlCut);
  P.hlProper = hmlO({ adv: 1, rHx: 34, rHy: 18, wa: 60, lHx: 14, lHy: 26, bo: 0, tor: -2, ha: 0, bl: 0.6, co: 1 }, P.hlStand);
  P.hlSalute = hmlO({ rHx: 36, rHy: -6, wa: -90, ha: -12, vi: 0.6, tor: -5, bl: 0.35 }, P.hlProper);
  P.hlLoose = hmlO({ fit: 0, bl: 0, co: 0.35, by: -9, tor: 18, hx: 5, hy: 9, ha: 44, sy: 5, rHx: 40, rHy: 26, wa: 76, vi: 0, lHx: 12, lHy: 28 }, P.hlProper);
  // ---- Fetch. Feels about for it, has it, and reels it in
  P.hlGrope = hmlO({ tor: 10, bx: 2, tk: 0.45, ox: -8, oy: -20, rHx: 40, rHy: 24, cb: -10, ha: 26, lHx: 18, lHy: 16, tl: 0 });
  P.hlReach = hmlO({ tor: 24, bx: 6, by: -5, tk: 1, ox: -2, oy: -4, ha: 34 }, P.hlGrope);
  P.hlGrab = hmlO({ ox: 0, oy: 0, tor: 26 }, P.hlReach);
  P.hlReelIn = hmlO({ tor: -10, bx: -4, tk: 0, cb: 14, ha: 12, rHx: 40, rHy: 16, wa: 60, lHx: 12, lHy: 4 });
  // ---- out of it: sat on its own shins, the helm down on its chest
  P.hlDaze = hmlO({ by: -18, tor: 22, hx: 6, hy: 13, ha: 58, vi: 0, rHx: 34, rHy: 30, wa: 66, lHx: 14, lHy: 34, sx: -4, sy: 8, co: 0.15, Ax: 16, Bx: -18, Ar: -6, sm: 0.8 });
  // ---- beaten
  P.hlStruck = hmlO({ tor: -20, bx: -8, hx: -4, hy: -7, ha: -20, sx: -6, sy: -8, rHx: 26, rHy: -4, wa: -20, lHx: 22, lHy: -16, vi: 1, co: 1 });
  P.hlSway = hmlO({ tor: 8, bx: 2, hy: 2, ha: 24, rHx: 40, rHy: 26, wa: 84, co: 0.4, sm: 0.8 });
  P.hlHeap = hmlO({ fa: 1, sm: 0, co: 0.1, vi: 0 }, P.hlSway);
  P.hlHeapD = hmlO({ co: 0 }, P.hlHeap);
  return P;
})();

// ---------------------------------------------------------------- the body for a pose
// where each piece lies when it's a heap: [x, y, turned], and when it goes (of fa, 0..1), in the order they fall
const HML_HEAP = { shN: [-30, -6, 190, 0], arm: [24, -5, 8, 0.1], shF: [22, -5, 60, 0.2], chest: [-2, -13, 82, 0.3], A: [13, -4, 84, 0.46], B: [-18, -4, -86, 0.4], helm: [33, -10, 96, 0.72] };
const HML_PIV = 36;          // the belt: what the trunk leans from
const hmlBez = (a, c, b, k) => ({ x: lerp(lerp(a.x, c.x, k), lerp(c.x, b.x, k), k), y: lerp(lerp(a.y, c.y, k), lerp(c.y, b.y, k), k) });
function hmlRig(p) {
  const G = { p }, a = p.tor * D2R, c = Math.cos(a), s = Math.sin(a), y0 = -HML_PIV - p.by, f = (x, y) => ({ x: p.bx + x * c - (y + HML_PIV) * s, y: y0 + x * s + (y + HML_PIV) * c }), fit = clamp(p.fit, 0, 1), dr = p.dr || {}, D = k => dr[k] || { x: 0, y: 0, a: 0 };
  const fall = (k, at, ang) => { const H = HML_HEAP[k], e = p.fa > 0 ? clamp((p.fa - (p.fr > 0.5 ? 0.72 - H[3] : H[3])) / 0.28, 0, 1) : 0, d = D(k); if (!e) return { at: ntOff(at, d.x * (1 - fit), d.y * (1 - fit)), a: ang + d.a, e: 0 }; const g = e * e, b = e > 0.999 ? 0 : 0; return { at: { x: lerp(at.x, H[0], Math.sqrt(e)), y: lerp(at.y, H[1], g) + b }, a: lerp(ang, H[2], e), e }; };
  G.f = f; G.N = f(-1, -64); G.belt = f(0, -38);
  G.chest = fall('chest', f(0, -54), p.tor); G.shF = fall('shF', f(13.5 - 1.5 * fit, -64 + fit), p.tor);
  const j = f(-22 + 4 * fit, -62), sh = { x: j.x + p.sx, y: j.y + p.sy }; G.J = j;          // (the joint on the body; the shoulder itself, which may be somewhere else)
  let h = { x: j.x + p.rHx, y: j.y + p.rHy }; if (p.sw > 0 && p.T) {          // (the long arm: one sweep round the shoulder, from over its back to them, getting longer all the way)
    const e = { x: p.T.x - 29 - sh.x, y: p.T.y - 8 - sh.y }, b = { x: h.x - sh.x, y: h.y - sh.y }, a0 = Math.atan2(b.y, b.x), a1 = Math.atan2(e.y, e.x), k = p.sw, r = lerp(Math.hypot(b.x, b.y), Math.hypot(e.x, e.y), Math.pow(k, 1.2)), an = lerp(a0, a1, k); h = { x: sh.x + Math.cos(an) * r, y: sh.y + Math.sin(an) * r };
  } if (p.tk > 0 && p.T) h = ntMix(h, { x: p.T.x + p.ox, y: p.T.y + p.oy }, p.tk); G.hand = h; G.shN = fall('shN', ntOff(sh, -1, -2), p.tor * 0.6 - 8 * p.sx / 18);
  const mid = { x: (sh.x + h.x) / 2, y: (sh.y + h.y) / 2 + p.cb * 2 }; G.arm = k => hmlBez(sh, mid, h, k); const at = (k, d = 0.04) => { const A = G.arm(k - d), B = G.arm(k + d); return { at: G.arm(k), a: Math.atan2(B.y - A.y, B.x - A.x) / D2R }; };
  const A = at(0.3), B = at(0.76), dU = D('up'), dA = D('arm'); G.up = { at: ntOff(A.at, dU.x * (1 - fit), dU.y * (1 - fit)), a: A.a }; G.fore = { at: ntOff(B.at, dA.x * (1 - fit), dA.y * (1 - fit)), a: B.a };
  { const z = fall('arm', G.fore.at, G.fore.a); if (z.e) { G.fallArm = z; G.up = { at: ntMix(G.up.at, { x: -8, y: -4 }, z.e), a: lerp(G.up.a, 20, z.e) }; G.fore = { at: z.at, a: z.a }; G.hand = h = ntMix(h, { x: z.at.x + 13, y: -4 }, z.e); } } G.wa = G.fallArm ? lerp(p.wa, 3, G.fallArm.e) : p.wa;
  // the far arm
  const jl = f(10, -60); let hl = { x: jl.x + p.lHx, y: jl.y + p.lHy }; if (p.tl > 0 && p.T) hl = ntMix(hl, { x: p.T.x + p.ox, y: p.T.y + p.oy }, p.tl); if (p.bo > 0) hl = ntMix(hl, castAt(h, p.wa)(-8), clamp(p.bo, 0, 1)); if (p.fa > 0) hl = ntMix(hl, { x: 4, y: -5 }, clamp(p.fa * 3, 0, 1)); G.handL = hl; G.JL = jl;
  const ln = Math.hypot(hl.x - jl.x, hl.y - jl.y); G.elL = ln > 40 ? { x: (jl.x + hl.x) / 2, y: (jl.y + hl.y) / 2 - 8 } : ntElbow(jl, hl, -1, 18); if (p.fa > 0) G.elL = ntMix(G.elL, { x: 9, y: -4 }, Math.pow(clamp(p.fa * 2.4, 0, 1), 2));
  // the greaves: on their own, with the ground under them
  const foot = (k, x, y, r) => { const b = { x: x + (p.ldx || 0), y: -y + (p.ldy || 0) }, z = fall(k, b, r); return { at: z.at, a: z.a, up: { x: z.at.x + 11 * Math.sin(z.a * D2R), y: z.at.y - 5 - 11 * Math.cos(z.a * D2R) }, e: z.e }; };
  G.A = foot('A', p.Ax, p.Ay, p.Ar); G.B = foot('B', p.Bx, p.By, p.Br);
  // the helm: over the neck, or in the far hand, or on its way between them along the top of that arm
  const n = f(4, -93 + 5 * fit), m = clamp(p.hm, 0, 1), on = { x: n.x + p.hx, y: n.y + p.hy }; let hp = on; if (m > 0) { const w = { x: hl.x + 3, y: hl.y - 8 }; hp = m >= 1 ? w : m < 0.45 ? ntMix(on, ntOff(jl, 2, -15), smooth(m / 0.45)) : ntMix(ntOff(jl, 2, -15), w, smooth((m - 0.45) / 0.55)); }
  { const z = fall('helm', hp, p.ha + p.tor * 0.35); G.helm = z.at; G.ha = z.a; }
  G.coal = { x: G.chest.at.x - 1, y: G.chest.at.y }; G.tip = castAt(h, G.wa)(lerp(HML_SWORD, HML_WHOLE, clamp(p.bl, 0, 1))); G.mid = castAt(h, G.wa)(24); return G;
}

// ---------------------------------------------------------------- the whole of it
// p.lost: the piece it's missing ('arm', 'leg', 'helm'); p.nh: the helm is out on the stage (hollowmail-fx.js draws it there)
let hmlLow = 0;          // in a heap, or nearly (where marks and blows go)
ART.hmail = {
  rest: 'idle', mirror: true, poses: HML_POSES, mass: 1.3, noSwing: true, hz: 60, stride: 60, wide: 46, hitX: 8, front: 14, stepShake: 0,
  get tall() { return hmlLow ? 40 : 112; }, get hitY() { return hmlLow ? 14 : 52; }, get face() { return hmlLow ? { x: 20, y: -16 } : { x: 6, y: -92 }; },
  shoulder: p => ({ x: p.bx, y: -62 - p.by }),
  hurt: (h, p) => ({ tor: p.tor - (h.down ? -14 : 18), bx: p.bx - 6, by: p.by - (h.down ? 8 : 0), hx: p.hx - 5, hy: p.hy - 5, ha: p.ha - 26, sx: p.sx - 5, sy: p.sy - 6, rHx: p.rHx - 12, rHy: p.rHy - 14, lHx: 22, lHy: -14, vi: 1, co: 1 }),
  // The smoke breathes and the iron rides on it, every plate at its own time. The helm drifts; a hand goes up and puts it back.
  // Every third time, the hand stays up there: it's saluting somebody. Aimed at: the visor drops, and everything pulls in
  idle(p, t, id, c) {
    const v = c && c.hmlV, q = t + id * 2.3, dz = v && v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.4) : v && v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0, lost = v && v.u.hmLost && v.u.hmLost.k;
    let aim = c && c.aimed ? 1 : 0; if (v) { const A = v.hmlAim || (v.hmlAim = { k: 0, t }), dt = clamp(t - A.t, 0, 0.1); A.t = t; A.k = clamp(A.k + (aim ? dt / 0.14 : -dt / 0.3), 0, 1); aim = smooth(A.k); }
    const calm = 1 - dz, br = Math.sin(q * 1.5), C = q % 6.4, n = Math.floor(q / 6.4) % 3, sal = n === 2 && lost !== 'helm' ? castBump(C, 3.1, 5.2, 0.34, 0.4) : 0, dr = smooth(clamp(C / 3.2, 0, 1)) * (1 - smooth(clamp((C - 3.52) / 0.14, 0, 1))), up = lost === 'helm' ? 0 : castBump(C, 2.95, 4.5, 0.4, 0.5) * calm * (1 - aim), hit = castBump(C, 3.62, 3.92, 0.06, 0.22);
    p.by += 1.6 * br * calm; p.tor += 1.2 * Math.sin(q * 1.5 - 0.7); p.bx += 0.8 * Math.sin(q * 0.75); p.rHy += 1.4 * Math.sin(q * 1.5 - 1); p.rHx += 0.8 * Math.sin(q * 0.75 - 0.6); p.wa += 1.5 * Math.sin(q * 1.5 - 1.3); p.lHy += 1.6 * Math.sin(q * 1.5 - 1.4); p.co += 0.16 * Math.sin(q * 2.1);
    if (calm > 0 && lost !== 'helm') { const k = calm * (1 - aim); p.hy -= 8 * dr * k; p.hx += 5 * dr * k; p.ha += 15 * dr * k; p.hy += 3 * hit * k; p.by -= 1.5 * hit * k; }
    if (up > 0) { const hx = lerp(8, 1, sal), hy = lerp(-30, -25, sal); p.lHx = lerp(p.lHx, hx - 2 * hit, up); p.lHy = lerp(p.lHy, hy + 4 * smooth(clamp((C - 3.5) / 0.2, 0, 1)), up); p.tor -= 4 * sal; p.ha -= 10 * sal; p.by += 3 * sal; p.Ax -= 2 * sal; }
    if (aim > 0) { p.vi = lerp(p.vi, 0, smooth(clamp(aim * 1.6, 0, 1))); p.tor -= 6 * aim; p.bx -= 3 * aim; p.ha += 8 * aim; p.rHx -= 8 * aim; p.rHy -= 10 * aim; p.wa -= 34 * aim; p.lHx += 6 * aim; p.lHy -= 8 * aim; p.co += 0.35 * aim; }
    if (dz > 0) { const E = HML_POSES.hlDaze, s = Math.sin(t * 1.8); for (const k in E) if (k !== 'adv' && k !== 'q') p[k] = lerp(p[k], E[k], dz); p.ha += 7 * s * dz; p.hx += 3 * s * dz; p.tor += 3 * Math.sin(t * 1.8 - 0.8) * dz; p.lHx += 4 * Math.sin(t * 1.8 - 1.2) * dz; }
  },
  state(v, p, t, a) {
    const u = v.u, mine = a && a.actor === u, dir = View.dirOf(u), L = u.hmLost, K = L && (!mine || a.hmBack == null && a.move.fetch || t >= L.at + 0.02 || a.move.fetch) ? L.k : null; p.T = null; p.nh = 0; p.nc = 0; p.ldx = 0; p.ldy = 0; p.lost = K;
    const st = mine ? View.strikeAt(a) : u, D = mine ? Math.abs(st.x - u.x) : 0, d = Math.abs(v.x - u.x);
    // struck: one plate goes all the way round
    if (v.hmlHp == null) v.hmlHp = u.hp; if (u.hp < v.hmlHp - 0.5 && v.hurtT != null && t - v.hurtT < 0.3) { v.hmlSpin = { t, k: ['shN', 'helm', 'shF', 'up'][(v.hmlSN = (v.hmlSN || 0) + 1) % 4] }; v.hmlHp = u.hp; } else if (u.hp > v.hmlHp) v.hmlHp = u.hp;
    // the iron rides the smoke: each piece a little off, at its own time, and dragged behind when it moves
    const dt = clamp(t - (v.hmlT == null ? t : v.hmlT), 0, 0.1), vx = dt > 0 ? (v.x - (v.hmlX == null ? v.x : v.hmlX)) * dir / dt : v.hmlV || 0; v.hmlV = lerp(v.hmlV || 0, clamp(vx, -260, 260), clamp(dt * 9, 0, 1)); v.hmlT = t; v.hmlX = v.x; const w = v.hmlV, dr = {}, q = t + u.id * 2.3;
    ['shN', 'up', 'arm', 'shF', 'chest', 'A', 'B', 'helm'].forEach((k, i) => { const s = Math.sin(q * (1.1 + 0.13 * i) + i * 1.9), g = k === 'chest' || k === 'A' || k === 'B' ? 0.25 : 1; dr[k] = { x: (0.9 * s - w * 0.012) * g, y: 1.1 * Math.sin(q * (1.3 - 0.07 * i) + i) * g, a: 2.4 * s * g }; }); dr.A.y = dr.B.y = dr.A.x = dr.B.x = dr.A.a = dr.B.a = 0;
    const S = v.hmlSpin; if (S && t - S.t < 0.62) { const e = clamp((t - S.t) / 0.6, 0, 1), k = dr[S.k]; k.a += 360 * easeOut(e); k.x -= 5 * Math.sin(Math.PI * e); k.y -= 6 * Math.sin(Math.PI * e); } p.dr = dr; p.lag = -w * 0.11;
    // the greaves march: one down, one over. By the ground they've covered, with the rest of it or without
    const go = clamp(p.go || 0, 0, 1); p.ldx = p.ld * D; p.ldy = mine ? p.ld * (st.y - u.y) : 0;
    if (go > 0) {
      const s = d + p.ld * D, N = Math.max(2, Math.round(D / 42)), Z = D ? D / N : 42, g = s / Z, f = ((g % 2) + 2) % 2, ft = h => { const z = (f + h) % 2; return z < 1 ? { x: (0.5 - z) * Z, y: 0, r: 0 } : { x: lerp(-0.5, 0.5, smooth(z - 1)) * Z, y: 9 * Math.sin(Math.PI * (z - 1)), r: lerp(26, -20, smooth(z - 1)) * Math.sin(Math.PI * (z - 1)) }; };
      const A = ft(0.5), B = ft(1.5); p.Ax = lerp(p.Ax, A.x + 3, go); p.Ay += A.y * go; p.Ar += A.r * go; p.Bx = lerp(p.Bx, B.x - 3, go); p.By += B.y * go; p.Br += B.r * go;
      if (p.ld < 0.02) { const b = 0.5 - 0.5 * Math.cos(2 * Math.PI * g); p.by += (3.4 * b - 1.7) * go; p.tor += 2 * Math.sin(Math.PI * g) * go; p.lHx += 7 * Math.sin(Math.PI * g) * go * (1 - p.fit); p.wa += 3 * Math.sin(Math.PI * g - 0.6) * go; }
    }
    if (mine) {
      const b0 = a.blows[0], h = View.of((b0 && b0.tgt) || a.target); if (h && a.id === 'hmailArm') p.T = { x: (h.x - v.x) * dir, y: h.y + (h.lift || 0) - v.y - 32 };
      if (a.move.fetch) {          // (with the smoke of the arm that's missing a sword, or the other hand)
        const z = v.hmlLie || { x: u.x + dir * 66, y: u.y }; p.T = { x: (z.x - v.x) * dir, y: z.y - v.y - 8 }; const I = HML_POSES.idle; if (a.hmBack != null || !L) a.hmlArm = a.hmlArm || (L && L.k) || a.hmlArm; if (a.hmlArm !== 'arm') { p.tl = p.tk; p.tk = 0; p.rHx = I.rHx; p.rHy = I.rHy; p.wa = I.wa; p.cb = I.cb; } if (!L) p.lost = null;
      }
      // out of the hand until it's back in it
      if (a.id === 'hmailHelm' && a.blows.length) { const E = a.blows[a.blows.length - 1].L, T0 = a.t0 + 1.64; if (t >= T0 && (L || t < E + 0.64)) p.nh = 1; if (L && t < L.at + 0.02) p.lost = null; }
    }
    if (L && K === 'helm') p.hm = 0;
    p.q = Math.floor(t * 30) / 30; hmlLow = p.fa > 0.5 ? 1 : 0; v.hmlP = p; v.hmlG = hmlRig(p);
  },
  draw(p, st, o = {}) {
    castRamps(HML); const R = HML.R, G = hmlRig(p), q = p.q || 0, fit = clamp(p.fit, 0, 1), sm = clamp(p.sm, 0, 1), loose = 1 - fit, gone = p.lost, f = G.f, wv = (i, w) => w * Math.sin(q * 2.2 + i * 1.3), lg = p.lag || 0, sep = Math.abs(p.ldx || 0) > 14 ? 1 : clamp((p.by - 22) / 14, 0, 1);
    const E = [G.A.at, G.B.at, G.helm, G.hand, G.handL, G.tip, G.shN.at, G.chest.at, G.elL, G.arm(0.5), f(0, -64), p.sm > 0.1 ? f(0, -88) : G.chest.at]; prBegin(Math.min(...E.map(e => e.x)) - 58, Math.min(...E.map(e => e.y)) - 40, Math.max(...E.map(e => e.x)) + 26, Math.max(9, G.A.at.y + 9, G.B.at.y + 9));
    // the smoke that stands where he did: up out of the neck, down through the legs, out at every gap
    const N = G.N, B0 = G.belt, off = (P, x, y) => ntOff(P, x, y), k = sm * (1 - smooth(clamp(p.fa * 2.2, 0, 1)));
    if (k > 0.03) {
      const S = [[[N, f(0, -46), f(0, -30)], [15 - fit, 13, 13 - 2 * sep]]], pl = loose;
      // the plume: up past the helm and away behind it
      if (pl > 0.05) { const nh = p.nh || gone === 'helm', P = (L, s) => L.map(([x, y], i) => off(N, (x * pl + lg * i / L.length * (i > 1 ? 1 : 0.4)) + wv(i + s, i * 0.8), y * lerp(0.6, 1, pl) + wv(i * 1.4 + s, i * 0.5) + Math.abs(lg) * 0.12 * i)); S.push([P([[0, 0], [2, -14], [-2, -28], [-12, -42], [-26, -50], [-44, -50]], 0), [10, nh ? 12 : 10, 11, 10.5, 8.5, 3].map(r => r * lerp(0.4, 1, pl))], [P([[-6, -24], [-21, -31], [-37, -28], [-51, -34]], 3), [8, 7.5, 5.5, 1.5].map(r => r * pl)]); }
      else S.push([[N, off(N, 2, -14), off(G.helm, -1, -2)], [8, 8, 7]]);
      if (pl > 0.1) S.push([[f(-10, -46), off(f(-24, -42), lg * 0.5, wv(1, 2)), off(f(-40, -48), lg, wv(2, 4))], [8 * pl, 7 * pl, 1.5]], [[f(6, -30), off(f(18, -26), 0, wv(4, 2)), off(f(24, -31), 0, wv(5, 3))], [6 * pl, 4 * pl, 1]]);
      // the legs, or, when those have gone on ahead, a torn hem where they were, and a wisp on top of each
      for (const [g, x, i, lost] of [[G.B, -5, 1, 0], [G.A, 5, 2, gone === 'leg']]) {
        const h = f(x, -32); if (sep > 0.5) { S.push([[h, off(h, x * 0.8 + wv(i, 3) + lg * 0.4, 10), off(h, x * 0.4 + wv(i + 2, 6) + lg, 21)], [8, 6, 1.5]]); S.push([[g.up, off(g.up, -4 + wv(i, 1.5), -8), off(g.up, -13 + wv(i + 1, 3), -15)], [5, 4.4, 1]]); }
        else { const e = lost ? { x: g.at.x, y: g.at.y - 4 } : g.up, m = { x: (h.x + e.x) / 2 + (e.x > h.x ? 3 : 1) + 2 * fit, y: (h.y + e.y) / 2 }; S.push([[h, m, e], lost ? [9, 7.5, 5] : [9, 8.5, 7]]); }
      }
      hmlSmoke(S, { k, seed: 3, q, firm: fit * 0.9 });
      if (p.nh || gone === 'helm') { prPart(); prNoRim(); const b = f(3, -76); for (const x of [0, 5]) { prDot(off(b, x, 0), R.hot.h); prDot(off(b, x + 1, 0), R.hot.l); prDot(off(b, x, 1), R.hot.m); } }          // (no helm: two coals looking out of the smoke)
      // the far arm: smoke, an elbow, and a glove
      const far = G.elL; hmlSmoke([[[G.JL, far, G.handL], [6.2, 6, 4.8]]], { k, seed: 8, q, firm: fit * 0.9, lit: -0.04 });
    }
    const helm = () => { if (p.nh || gone === 'helm') return; hmlHelm(G.helm, G.ha, R, clamp(p.vi, 0, 1), fit, p.co > 0.06); };
    if (p.hm > 0.02 && G.handL.x < G.chest.at.x + 4 && p.fa <= 0) helm();          // (swung back behind it)
    hmlPlate(HML_ELF, G.elL, p.tor * 0.5 + (p.fa > 0 ? 40 * p.fa : 0), R.plateF, 4, 0.2);
    hmlGreave(G.B.at, G.B.a, R.plateF, 11, R); if (gone !== 'leg') hmlGreave(G.A.at, G.A.a, R.plate, 12, R, Math.abs(p.fb) < 0.25 ? 0.25 : p.fb);
    // the plates of the thighs, hung from the belt
    if (p.fa < 0.4) for (const [x, W, s, t] of [[-9, R.plateF, 21, -3 + lg * 0.2 + wv(1, 0.8)], [9, R.plate, 22, 2 + lg * 0.2 + wv(2, 0.8)]]) { const c = f(x * (1 - 0.12 * fit), -36), y = -p.tor * 0.6; hmlPlate([[-5.5, 0], [5.5, 0], [5 + t, 7], [1 + t, 10], [-4 + t, 7]], c, p.tor + y, W, s, 0.3); }
    if (!p.nc) hmlChest(G.chest.at, G.chest.a, R, p.co);
    hmlShoulder(G.shF.at, G.shF.a, R, true);
    if (!(p.hm > 0.02 && G.handL.x < G.chest.at.x + 4 && p.fa <= 0)) { if (p.hm > 0.02) { helm(); } else if (p.fa < 0.6) helm(); }
    { const z = G.handL, e = G.elL; hmlFist(z, Math.atan2(z.y - e.y, z.x - e.x) / D2R, R, R.plateF); }
    // the near arm: a shoulder, an elbow and a glove with smoke between them, however far that is
    if (k > 0.03) { const P = [], r = [], L = Math.hypot(G.hand.x - G.J.x, G.hand.y - G.J.y), n = clamp(Math.round(L / 14), 4, 18), far = clamp((L - 70) / 90, 0, 1); for (let i = 0; i <= n; i++) { const u = i / n, w = G.arm(u); P.push({ x: w.x + wv(i * 0.8, 1.6 * Math.sin(Math.PI * u) * loose), y: w.y + wv(i * 0.7 + 2, 2 * Math.sin(Math.PI * u) * loose) }); r.push(lerp(8, 5.2, u) - 1.2 * far * Math.sin(Math.PI * u)); } const S = [[P, r]]; if (Math.hypot(p.sx, p.sy) > 9) S.push([[G.J, off(G.J, p.sx * 0.5, p.sy * 0.5 + 3), P[0]], [7, 5, 6]]); if (far > 0.2) for (const u of [0.35, 0.6]) { const w = P[Math.round(n * u)]; S.push([[w, off(w, -5 + wv(u * 9, 3), 10), off(w, -14 + wv(u * 7, 4), 17)], [5 * far, 4 * far, 1]]); } hmlSmoke(S, { k, seed: 14, q, firm: fit * 0.9 }); }
    hmlPlate(HML_UP, G.up.at, G.up.a, R.plate, 51, 0.35);
    if (gone !== 'arm') { hmlPlate(HML_FORE, G.fore.at, G.fore.a, R.plate, 52, 0.3); hmlSword(G.hand, G.wa, R, p.bl); hmlFist(G.hand, G.fore.a, R, R.plate); }
    else { const e = G.hand, z = G.arm(0.86), an = Math.atan2(e.y - z.y, e.x - z.x); if (k > 0.03) hmlSmoke([-0.7, 0, 0.7].map(d => [[e, { x: e.x + 6 * Math.cos(an + d), y: e.y + 6 * Math.sin(an + d) }, { x: e.x + 11 * Math.cos(an + d * 0.6 + 0.3), y: e.y + 11 * Math.sin(an + d * 0.6 + 0.3) }], [3.6, 3, 1.4]]), { k, seed: 5, q, lit: 0.1 }); }          // (a hand of smoke)
    hmlShoulder(G.shN.at, G.shN.a, R);
    if (p.fa >= 0.6 && p.hm <= 0.02) helm();
    sprKeep(st, true, o.tint, '#ffc8a0');
  },
};
// (2026-12-13: what hangs off the body comes after it: the helm, the loose shoulder, the far hand, the bow of the long arm)
smoothArt(ART.hmail, { lag: { hx: 0.07, hy: 0.06, ha: 0.08, sx: 0.04, sy: 0.05, lHx: 0.05, lHy: 0.06, cb: 0.05, co: 0.08 }, hold: { tor: 1.5, by: 0.8, bx: 0.8, ha: 2, rHy: -1.5, wa: -2 } });
MOVES.hmailHelm.lagOff = ['lHx', 'lHy', 'ha', 'hx', 'hy'];
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.hollowmail = { slant: 0, line: '#0c0a0e', drop: '#2a1c14', fill: ['#fff0dc', '#e0d0d0', '#a094a8', '#c05a20', '#5a2408'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'hollowmail') c.hmlV = v; return c; };
}
