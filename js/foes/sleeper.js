'use strict';
// THE SLEEPER, drawn: its body, effects, sounds, entrance and fall (moves: sleeper-moves.js). The look picked 2026-12-20 (B, the Listener:
// docs/look/foes/area3act3/1-sleeper.png): a brown hare the size of a cart, black-tipped ears laid flat along its back until it hears you.
//
// The body is a hare's bones (the joints below) with muscle laid on them, so lying, sitting, running and kicking are all the same animal. Channels (x+ toward
// the party): Rx Ry rump   Mx My middle of the back   Cx Cy chest   Kx Ky hr head, and how far it's turned down   p1* p2* near and far front foot (x, y, which way
// the toes point)   q1* q2* the back ones, from the heel   e1 c1 e2 c2 near and far ear: which way it starts, and how it curls   up 0 lying 1 sat   ey eye open   ft breath

const SLP_T = ['#1a1210', '#30211b', '#4c362a', '#6c503c', '#8e6e52', '#b09070', '#cfb698', '#ece0cc'].map(PK), SLP_E = ['#4a2420', '#7c443a', '#a8685a', '#c88c78'].map(PK), SLP_EYE = PK('#b8681c');
const SLP_W = ['#ffffff', '#fff4dc', '#e8d0a0', '#b09070', '#6c503c'];
const SLP_POSES = (function () {
  const Z = Object.assign({}, CAST_BASE, EDG_STAND), L = Object.assign({}, Z, { Rx: -26, Ry: -29, Mx: -8, My: -28, Cx: 10, Cy: -24, Kx: 31, Ky: -34, hr: 0, p1x: 32, p1y: -5, p1a: 4, p2x: 34, p2y: -5, p2a: 4, q1x: -26, q1y: -5, q1a: 0, q2x: -22, q2y: -5, q2a: 0, e1: -162, c1: -13, e2: -152, c2: -20, up: 0, ey: 0, ft: 0 });
  const S = Object.assign({}, L, { Rx: -18, Ry: -28, Mx: -10, My: -44, Cx: 6, Cy: -60, Kx: 20, Ky: -85, p1x: 22, p1y: -6, p1a: 14, p2x: 30, p2y: -6, p2a: 14, q1x: -14, q1y: -5, q2x: -9, q2y: -5, e1: -87, c1: 12, e2: -112, c2: 14, up: 1, ey: 1 });
  const l = (o, f = L) => Object.assign({}, f, o), s = (o, f = S) => Object.assign({}, f, o), P = { idle: L, home: L, lateIdle: S };
  // ---- asleep
  P.slTwitch = l({ e1: -146, c1: -2, Ky: -35, p1x: 33, ft: 1 }); P.slEarA = l({ e1: -92, c1: -10, Ky: -37, hr: -4, ft: 1.5 }); P.slEar = l({ e1: 10, c1: 24, Ky: -32, hr: 7 }); P.slEarF = l({ e1: 1, c1: 24, hr: 4, Ky: -33 });
  P.slEarB = l({ e1: -60, c1: -24, e2: -88, c2: -10, hr: -3, Ky: -36 }); P.slEar2 = l({ e1: -140, c1: -8, e2: 13, c2: 23, hr: 8, Ky: -32 }); P.slEar2F = l({ e2: 4, c2: 24, hr: 4, Ky: -33 });
  P.slRunA = l({ p1x: 38, p1y: -11, p1a: -16, p2x: 26, p2y: -8, p2a: 26, q1x: -31, q1y: -9, q1a: -10, q2x: -14, q2y: -7, q2a: 6, e1: -156, hr: 4 }); P.slRunB = l({ p1x: 25, p1y: -8, p1a: 26, p2x: 39, p2y: -11, p2a: -16, q1x: -21, q1y: -15, q1a: -30, q2x: -27, q2y: -6, Ry: -31, hr: -4, e1: -150 }); P.slRunF = l({ q1x: -22, q1y: -5, q1a: 0, Ry: -27, p1x: 30, p2x: 36, hr: 2, e1: -158, ft: -1 });
  P.slIn = l({ Ry: -32, My: -35, Mx: -9, Cy: -28, Kx: 29, Ky: -39, hr: -8, e1: -154, ft: 4 }); P.slOut = l({ Ry: -27, My: -25, Cy: -22, Cx: 12, Kx: 35, Ky: -30, hr: 6, e1: -166, e2: -158, ft: -2 }); P.slOutF = l({ ft: -2.4, My: -24, Kx: 34, Ky: -30, hr: 5 }, P.slOut);
  // ---- Wide Awake: the eye, then the ears, then all of it
  P.slEye = l({ ey: 1, Ky: -39, hr: -6, e1: -112, c1: -2, e2: -124, c2: -2 }); P.slUp = s({ Cy: -54, Ky: -78, Kx: 22, e1: -90, e2: -104, c1: 4, c2: 6 }); P.slUpB = s({ Cy: -63, Ky: -91, Kx: 20, hr: -8, e1: -80, e2: -98, c1: 5, c2: 4, ft: 2 });
  P.slHop = s({ Ry: -45, Rx: -18, My: -58, Cy: -66, Kx: 24, Ky: -90, hr: 4, q1y: -24, q1a: 24, q2y: -24, q2a: 24, p1x: 24, e1: -104, e2: -120, c1: -4, c2: -4 }); P.slThump = s({ Ry: -24, My: -38, Cy: -52, Cx: 10, Kx: 27, Ky: -74, hr: 14, e1: -58, c1: 22, e2: -72, c2: 24, ft: 2 }); P.slThumpF = s({ Ry: -26, My: -41, Cy: -56, Kx: 24, Ky: -80, hr: 8, e1: -76, e2: -98 });
  // ---- Whole Weight
  P.slCrouch = s({ adv: 0.06, Rx: -22, Ry: -27, Mx: -6, My: -33, Cx: 13, Cy: -33, Kx: 34, Ky: -48, hr: 2, p1x: 28, p2x: 34, e1: -134, c1: -8, e2: -142, c2: -8, up: 0.5 }); P.slCrouchB = s({ Rx: -26, Ry: -25, My: -27, Cy: -25, Kx: 32, Ky: -38, e1: -150, e2: -152, ft: 2 }, P.slCrouch);
  P.slSpring = s({ adv: 0.3, jy: 18, Rx: -14, Ry: -44, Mx: 4, My: -56, Cx: 22, Cy: -68, Kx: 41, Ky: -82, hr: -8, p1x: 42, p1y: -50, p1a: 40, p2x: 46, p2y: -56, p2a: 40, q1x: -36, q1y: -18, q1a: 62, q2x: -32, q2y: -20, q2a: 62, e1: -158, c1: 2, e2: -164, c2: 2, up: 0.6 });
  P.slAir = s({ adv: 0.72, jy: 46, Rx: -22, Ry: -38, Mx: -2, My: -45, Cx: 19, Cy: -44, Kx: 41, Ky: -52, hr: 12, p1x: 46, p1y: -22, p1a: 50, p2x: 52, p2y: -26, p2a: 50, q1x: -14, q1y: -14, q1a: 24, q2x: -9, q2y: -15, q2a: 24, e1: -128, c1: -6, e2: -138, c2: -6, up: 0.5 });
  P.slLand = s({ adv: 1, jy: 0, Rx: -18, Ry: -40, Mx: -2, My: -38, Cx: 15, Cy: -30, Kx: 35, Ky: -40, hr: 18, p1x: 26, p1y: -6, p2x: 33, p2y: -6, q1x: -14, q1y: -12, q1a: 22, q2x: -9, q2y: -12, q2a: 22, e1: -100, c1: -8, e2: -114, c2: -8, up: 0.4 }); P.slLandF = s({ adv: 1, Rx: -24, Ry: -24, Mx: -6, My: -25, Cx: 12, Cy: -22, Kx: 32, Ky: -30, hr: 10, p1x: 30, p2x: 36, e1: -30, c1: 22, e2: -48, c2: 24, up: 0.2, ft: 4 });
  P.slBackA = s({ adv: 1, Cy: -56, Ky: -80 }); P.slBack = s({ adv: 0, go: 1, Rx: -22, Ry: -32, Mx: -6, My: -39, Cx: 13, Cy: -41, Kx: 33, Ky: -60, e1: -128, c1: -5, e2: -138, c2: -5, up: 0.6 }); P.slGo = s({ adv: 1, go: 1 }, P.slBack);
  // ---- Boxing: up on its back feet, quick front ones
  P.slRear = s({ adv: 1, Rx: -15, Ry: -33, Mx: -12, My: -50, Cx: 2, Cy: -65, Kx: 21, Ky: -83, p1x: 24, p1y: -60, p1a: 66, p2x: 29, p2y: -66, p2a: 66, e1: -140, e2: -152, c1: -3, c2: -3 }); P.slJabA = s({ Cx: 3, p1x: 15, p1y: -67, p1a: 30, p2x: 34, p2y: -56, p2a: 60, hr: 6 }, P.slRear);
  P.slJab = s({ Cx: 11, Cy: -59, Mx: -5, Kx: 30, Ky: -76, hr: 10, p1x: 47, p1y: -33, p1a: 34, p2x: 21, p2y: -58, p2a: 60, e1: -148, e2: -158, c1: -5, c2: -5 }, P.slRear); P.slJabB = s({ Cx: 5, p2x: 19, p2y: -70, p2a: 30, p1x: 35, p1y: -53, p1a: 60, hr: 6 }, P.slRear); P.slJab2 = s({ p1x: 19, p1y: -56, p1a: 60, p2x: 48, p2y: -34, p2a: 34 }, P.slJab);
  P.slRearB = s({ Cx: -3, Cy: -69, Kx: 14, Ky: -89, hr: -6, p1x: 17, p1y: -90, p1a: -30, p2x: 24, p2y: -94, p2a: -30, e1: -132, e2: -144 }, P.slRear); P.slBoth = s({ Rx: -12, Ry: -30, Mx: -3, My: -45, Cx: 14, Cy: -56, Kx: 31, Ky: -76, hr: 18, p1x: 43, p1y: -29, p1a: 50, p2x: 47, p2y: -33, p2a: 50, e1: -134, e2: -146, c1: -8, c2: -8 }, P.slRear);
  P.slBothF = s({ p1x: 40, p1y: -9, p1a: 20, p2x: 45, p2y: -9, p2a: 20, Cy: -46, Ky: -65, My: -40, e1: -104, e2: -118 }, P.slBoth);
  // ---- Drumming
  P.slListen = s({ hr: -6, Ky: -87, e1: -64, c1: 2, e2: -116, c2: 2 }); P.slFootUp = s({ Ry: -32, Rx: -17, Cx: 8, Cy: -58, Kx: 23, q1x: -15, q1y: -20, q1a: -34, e1: -78, e2: -100, c1: 4, c2: 4 }); P.slFootDn = s({ Ry: -26, q1x: -13, q1y: -5, q1a: 0, Ky: -82, hr: 5, e1: -70, c1: 18, e2: -92, c2: 20 }); P.slFootDnF = s({ q1a: -5, Ky: -84, e1: -84, e2: -106 });
  // ---- Both Feet: right back onto its shoulders, and out
  P.slCrouchC = s({ adv: 1, Rx: -16, Ry: -25, Mx: -8, My: -36, Cx: 4, Cy: -44, Kx: 20, Ky: -64, hr: 6, e1: -120, e2: -134, c1: -4, c2: -4, p1x: 16, p2x: 22, ft: 2 });
  P.slTip = s({ adv: 1, Rx: -10, Ry: -27, Mx: -25, My: -36, Cx: -38, Cy: -44, Kx: -31, Ky: -68, hr: -10, p1x: -30, p1y: -22, p1a: 70, p2x: -23, p2y: -26, p2a: 70, q1x: 1, q1y: -36, q1a: -52, q2x: 6, q2y: -40, q2a: -52, e1: -106, e2: -122, c1: -8, c2: -8 });
  P.slKick = s({ adv: 1, Rx: -8, Ry: -30, Mx: -27, My: -34, Cx: -42, Cy: -38, Kx: -42, Ky: -62, hr: 8, p1x: -44, p1y: -7, p1a: 160, p2x: -38, p2y: -7, p2a: 160, q1x: 19, q1y: -24, q1a: -12, q2x: 22, q2y: -31, q2a: -12, e1: -40, c1: 22, e2: -58, c2: 22 }); P.slKickF = s({ q1x: 14, q1y: -26, q1a: -30, q2x: 18, q2y: -33, q2a: -30, e1: -74, e2: -92, c1: 8, c2: 8 }, P.slKick); P.slKickDn = s({ adv: 1, Cx: 2, Cy: -52, Kx: 16, Ky: -76, Ry: -26, e1: -70, c1: 18, e2: -90, c2: 20 });
  // ---- Lies Back Down: a long stretch, a turn on the spot, and over
  P.slYawn = s({ Rx: -20, Ry: -42, Mx: -2, My: -36, Cx: 17, Cy: -22, Kx: 38, Ky: -34, hr: -14, p1x: 47, p1y: -5, p1a: 2, p2x: 52, p2y: -5, p2a: 2, ey: 0.3, e1: -150, c1: 8, e2: -146, c2: 8, up: 0.3, ft: 3 }); P.slTread = s({ go: 0.5, Rx: -20, Ry: -32, My: -38, Cx: 8, Cy: -38, Kx: 24, Ky: -44, hr: 34, ey: 0.4, e1: -118, e2: -130, c1: -4, c2: -4, up: 0.5 });
  P.slFlop = l({ Ry: -25, My: -24, Cy: -21, Ky: -28, hr: 8, e1: -120, c1: -24, e2: -116, c2: -26, ft: 4 }); P.slFlopF = l({ Ry: -27, Ky: -31, hr: 4, ft: 1 });
  P.guard = s({ Cx: 0, Cy: -57, Kx: 12, Ky: -80, hr: -6, e1: -116, e2: -132, c1: -2, c2: -2 }); P.slFlinchZ = l({ e1: -140, c1: -6, Ky: -36, hr: -5 }); P.daze = s({ Rx: -22, Ry: -24, My: -33, Cx: 12, Cy: -38, Kx: 32, Ky: -46, hr: 24, p1x: 30, p2x: 37, e1: -24, c1: 34, e2: -44, c2: 36, ey: 0.3, up: 0.6 });
  P.flHit = s({ Cx: -4, Cy: -64, Kx: 4, Ky: -92, hr: -26, e1: -136, e2: -150, c1: -6, c2: -6, p1x: 16, p1y: -16, p1a: 50 }); P.flSag = s({ Rx: -22, Ry: -26, Mx: -6, My: -34, Cx: 13, Cy: -32, Kx: 33, Ky: -42, hr: 16, p1x: 32, p2x: 38, e1: -60, c1: 26, e2: -80, c2: 28, ey: 0.4, up: 0.4 }); P.flLie = l({ Ry: -25, My: -23, Cy: -18, Kx: 35, Ky: -18, hr: 14, p1x: 38, p2x: 42, e1: 152, c1: 8, e2: 166, c2: 6, ft: -1 });
  return P;
})();
function slpRig(p) {
  const k = clamp(p.go || 0, 0, 1), ph = (p.gait || 0) * Math.PI * 1.4, c = Math.cos(ph), s = Math.sin(ph), h = k * 9 * Math.max(0, s), J = (x, y, ox = 0, oy = 0) => ({ x: x + ox * k, y: y - h + oy * k });
  // a lope: the back feet swing up past the front ones and shove off, the front ones reach; the back bends and straightens over them
  const R = J(p.Rx, p.Ry, 3 * c, -3 * c), M = J(p.Mx, p.My, 0, -5 * c), C = J(p.Cx, p.Cy, -2 * c, 4 * c), K = J(p.Kx, p.Ky, -1 * c, 2 * c), foot = (x, y, a, ox, up, ta) => ({ x: x + ox * k, y: y - up * k, a: a + ta * k }), air = Math.max(0, s), s2 = Math.sin(ph - 0.5), c2 = Math.cos(ph - 0.5);
  const p1 = foot(p.p1x, p.p1y, p.p1a, -17 * c, 9 * air + 4 * Math.max(0, -s), 30 * air), p2 = foot(p.p2x, p.p2y, p.p2a, -15 * c2, 9 * Math.max(0, s2) + 4 * Math.max(0, -s2), 30 * Math.max(0, s2)), q1 = foot(p.q1x, p.q1y, p.q1a, 19 * c, 13 * air, 34 * air), q2 = foot(p.q2x, p.q2y, p.q2a, 17 * c2, 13 * Math.max(0, s2), 34 * Math.max(0, s2));
  return { R, M, C, K, p1, p2, q1, q2, toe: f => castAt(f, f.a)(34), paw: f => castAt(f, f.a)(8), hd: clbFrame(K, p.hr) };
}
function slpEar(root, a, c, n, l) { const P = [root]; let q = root, A = a; for (let i = 0; i < n; i++) { q = castAt(q, A)(l); P.push(q); A += c; } return P; }
edgArt('sleeper', SLP_POSES, (p, st, d) => {
  const G = slpRig(p), { R, M, C, p1, p2, q1, q2, hd } = G, T = SLP_T, U = clamp(p.up, 0, 1), L = (a, b) => lerp(a, b, U), ft = p.ft, gl = q => ({ x: q.x, y: Math.min(q.y, -1) });
  const r1 = hd(L(-6, -4), L(-9, -7.5)), r2 = hd(L(-4, 3), L(-8, -8)), E1 = slpEar(r2, p.e1, p.c1, 3, 22).map(gl), E2 = slpEar(r1, p.e2, p.c2, 3, 20.5).map(gl), all = [...E1, ...E2, R, C, G.K, G.toe(q1), G.toe(q2), p1, p2], xs = all.map(q => q.x), ys = all.map(q => q.y); prBegin(Math.min(-70, ...xs) - 10, Math.min(-96, ...ys) - 12, Math.max(64, ...xs) + 34, 12);
  wndEar(E2, 5 + 0.6 * U, T, { tone: 0.34, tip: 0.16 });
  const hind = (q, z, t) => {
    const h = { x: R.x + L(-4, 0), y: R.y + L(5, 3) }, D = Math.hypot(q.x - h.x, q.y - h.y), l = Math.max(17, D / 2 + 0.6), a = clbBend(h, q, l, l, 1), b = clbBend(h, q, l, l, -1), k = a.x > b.x ? a : b, e = castAt(q, q.a), long = clamp((D - 30) / 30, 0, 1), m = e(28), n = e(34);
    return { m: [[h.x, h.y, k.x, k.y, L(20, 19) - 3 * long, 12 - 2 * long], [k.x, k.y, q.x, q.y, 9, 5.4], [q.x, q.y, m.x, m.y + 0.4, 5.2, 4.6], [m.x, m.y, n.x, n.y + 0.6, 4.8, 4]], z, tone: t, fur: (x, y) => (y > -9 && Math.abs(q.a) < 20 ? 0.1 : long > 0.4 ? q.a * D2R + 0.3 : 2.1), len: 5 };
  };
  const fore = (f, dx, z, t) => {
    const s = { x: C.x + 4 + dx, y: C.y + 3 }, D = Math.hypot(f.x - s.x, f.y - s.y), l1 = Math.max(D * 0.44, Math.min(22, D * 0.5)), l2 = Math.max(D * 0.6, Math.min(28, D * 0.64)), a = clbBend(s, f, l1, l2, 1), b = clbBend(s, f, l1, l2, -1), e = a.x < b.x ? a : b, w = G.paw(f), dir = Math.atan2(f.y - e.y, f.x - e.x), m = clbMix(s, e, 0.45);
    return { m: [[s.x, s.y, m.x, m.y, dx ? 8 : 12, dx ? 6.4 : 8.6], [m.x, m.y, e.x, e.y, dx ? 6.4 : 7.4, 5.2], [e.x, e.y, f.x, f.y, 5, 3.9], [f.x, f.y, w.x, w.y + 0.4, 4.5, 3.8]], z, tone: t, fur: (x, y) => (y > -9 ? 0.2 : dir), len: 4 };
  };
  const A = Math.atan2(R.y - C.y + 10, R.x - C.x), bk = A < 0 ? A + TAU : A, tl = { x: R.x + L(-31, -23), y: Math.min(-8, R.y + 14) }, ny = { x: C.x + L(4, 0), y: C.y + L(-6, -4) }, nk = hd(-5, L(1, 7));
  wndSculpt([
    { m: [[tl.x, tl.y, tl.x - 1, tl.y + 1, 7, 6]], z: -4, tone: 0.3, fur: 2.6, len: 5 },
    fore(p2, 8, -7, -0.14), hind(q2, -8, -0.14),
    { m: [[R.x, R.y, M.x, M.y, L(26, 23) + ft * 0.3, L(22, 20) + ft], [M.x, M.y, C.x, C.y, L(22, 19) + ft, L(18, 14) + ft * 0.3]], fur: bk, len: 5 },
    hind(q1, 6, 0), fore(p1, 0, 6, 0),
    { m: [[ny.x, ny.y, nk.x, nk.y, L(14, 12), L(11, 9.4)]], z: 5, fur: bk - 0.2, len: 6 },
    { m: [[0, 0, 4, 1, 11, 10.6], [5, 5, 10, 6, 9.6, 8.6], [10, 3, 15, 5, 8, 7]].map(([a, b, c, e, r, q]) => { const x = hd(a, b), y = hd(c, e); return [x.x, x.y, y.x, y.y, r, q]; }), z: 11, k: 0.45, fur: 3 + p.hr * D2R, len: 3, tuft: 1 },
  ], T, { ax: M.x, ay: M.y, mark: (x, y, g, up) => (up > 0.2 ? -0.15 * clamp((up - 0.2) * 2, 0, 1) : 0) + (up < -0.3 ? 0.15 : 0) + (g === 7 ? (up < 0 ? 0.14 : up > 0.4 ? -0.13 : 0) : 0) + (hash2(Math.floor((x - Math.round(M.x)) / 3), Math.floor((y - Math.round(M.y)) / 2), 8) > 0.86 && up > -0.1 ? -0.09 : 0) });
  wndEar(E1, 5.8, T, { tone: 0.56, tip: 0.15, inner: SLP_E, side: U > 0.5 ? -1 : 1 });
  const dot = (x, y, c) => prDot(hd(x, y), c);
  if (p.ey < 0.5) for (const [x, y] of [[4, -1], [5, 0], [6, 0.6], [7, 0.8], [8, 0.6], [9, 0]]) { dot(x, y, T[0]); dot(x, y - 1, T[6]); }
  else { const c = hd(6, -1); prPart(); prNoRim(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const D = Math.hypot(i / 1.12, j); if (D <= 4) prDot(clbOff(c, i, j), D > 3.1 ? T[6] : D > 2.3 ? T[0] : D > 1.4 ? SLP_EYE : T[0]); } prDot(clbOff(c, 1, -1), T[7]); }
  for (const [x, y] of [[22, 4], [23, 5], [22, 5], [21, 4]]) dot(x, y, T[1]); for (const [x, y] of [[31, 2.4], [32, 7], [30, 12]]) prLine(hd(20, 7), hd(x, y + Math.sin(p.tm * 1.3 + x) * 0.6), T[6]);
  for (const f of [G.paw(p1), G.paw(p2), G.toe(q1), G.toe(q2)]) for (const [a, b] of [[0, 0], [0, 1], [-3, -0.4], [-3, 0.8]]) prDot(clbOff(f, a, b), T[1]);
}, {
  hitY: 28, rim: '#f0e0c8', art: { tall: 66, hitY: 28, hitX: 12, front: 26, wide: 70, stride: 46, stepSfx: 'slpPad', face: { x: 41, y: -32, size: 44 }, hurt: (h, p) => ({ Kx: p.Kx - 4, Ky: p.Ky - 3, hr: p.hr - 12, e1: p.e1 - 14, e2: p.e2 - 14, Cx: p.Cx - 2 }) },
  state(v, p, t, a, w) {
    const G = slpRig(p), id = a && a.id, e = slpEar(G.hd(-1, -8), p.e1, p.c1, 3, 22), e2 = slpEar(G.hd(-5, -8), p.e2, p.c2, 3, 22); v.slpNose = w(G.hd(24, 5)); v.slpEars = [w(e[3]), w(e2[3])];
    if (id === 'slpBox') { const f = p.p2x > p.p1x ? G.p2 : G.p1; clbTrail(v, t, w(clbMix(G.C, f, 0.5)), w(G.paw(f))); } else if (id === 'slpBoth') { /* no trail: over two legs side by side it was a pale sheet between them */ } else if (id === 'slpLeap') clbTrail(v, t, w(clbOff(G.R, 0, -14)), w(G.paw(G.p1))); else if (p.e2 > -60 && p.e1 < -100) clbTrail(v, t, w(e2[1]), w(e2[3])); else clbTrail(v, t, w(e[1]), w(e[3]));
  },
});
{ // asleep it breathes, very slowly, and an ear flicks. Sat up, its ears never stop turning
  const A = ART.sleeper, K = Object.keys(SLP_POSES.idle).filter(n => !EDG_SKIP.has(n) && typeof SLP_POSES.idle[n] === 'number'), mix = (p, q, k) => { if (k > 0) clbMixIn(p, q, k, K); };
  A.idle = function (p, t, id, c) {
    const v = c && c.edgV, q = t + id * 1.7, u = v && v.u, M = clbMind(v, t, c, false);
    if (v) { if (v.slpK === undefined) v.slpK = slpUp(u) ? 1 : 0; const dt = clamp(t - (v.slpKt || t), 0, 0.1), F = View.F; v.slpKt = t; v.slpK = F && F.act && F.act.actor === u && slpUp(u) ? 1 : clamp(v.slpK + (slpUp(u) && !u.slpNew ? dt : -dt) / 0.5, 0, 1); }
    const up = smooth(v ? v.slpK : 0), z = 1 - up, n = u ? (u.slpN || 0) / SLP_MAX : 0, B = Math.sin(q * 0.95);
    if (z > 0) { p.ft += 2 * B * z; p.My -= 1.6 * B * z; p.Ky -= 0.8 * B * z; const f = castBump(q % 6.4, 4, 4.5, 0.1, 0.16) * z; p.e1 += 22 * f + 34 * n * n * z; p.c1 += 6 * f; p.e2 += (10 + 46 * n) * smooth(n) * z; }          // (the more noise, the higher the ears)
    mix(p, SLP_POSES.lateIdle, up);
    if (up > 0) { const L = castBump(q % 5.2, 2, 3.6, 0.16, 0.2), N = castBump(q % 7.7, 4, 6.4, 0.2, 0.24), b = Math.sin(q * 2.1); p.e1 += (3 * Math.sin(q * 1.3) + 24 * L) * up; p.e2 += (3 * Math.sin(q * 1.7) - 26 * N) * up; p.Ky += 0.7 * b * up; p.ft += 0.8 * b * up; p.hr += (5 * L - 5 * N) * up; }
    mix(p, SLP_POSES.guard, M.aim * up); mix(p, SLP_POSES.slFlinchZ, M.aim * z * 0.6); if (M.dz > 0) { mix(p, SLP_POSES.daze, M.dz); p.Kx += 3 * Math.sin(t * 1.5) * M.dz; p.hr += 5 * Math.sin(t * 1.5) * M.dz; }
  };
}
NUM_STYLE.sleeper = { slant: 0, line: '#30211b', drop: '#4c362a', fill: ['#ffffff', '#fff4dc', '#e8d0a0', '#b09070', '#6c503c'] };

// ---------------------------------------------------------------- effects
// the floor jumping: a ridge of slabs lifting one after another along a way. e.P the way; e.h how high
FX_KINDS.slpRidge = (q, e, u, dt, t) => { for (let i = 0; i < 46; i++) { const z = e.t0 + i * 0.012, g = t - z; if (g < 0 || g > 0.34 || z > e.t1 + 0.04) continue; const p = e.P(z), h = (e.h || 12) * Math.sin(g / 0.34 * Math.PI) * (0.6 + 0.7 * hash2(i, 1, 3)), w = Math.round(3 + 4 * hash2(i, 2, 3)), x = Math.round(p.x + (hash2(i, 4, 3) - 0.5) * 6), y = Math.round(p.y + (hash2(i, 3, 3) - 0.5) * (e.w || 14) * 0.5), H = Math.round(h); if (H < 2) continue; q.fillStyle = '#33244c'; q.fillRect(x - w, y - H, w * 2, H + 1); q.fillStyle = '#7c5c96'; q.fillRect(x - w + 1, y - H, w * 2 - 2, Math.max(2, H - 2)); q.fillStyle = '#54407a'; q.fillRect(x + w - 3, y - H, 2, H); q.fillStyle = SLP_W[g < 0.1 ? 0 : 2]; q.fillRect(x - w, y - H, w * 2, 1); } };
// wind: long bent strands going by
FX_KINDS.slpWind = (q, e, u, dt, t) => { for (let i = 0; i < (e.n || 18); i++) { const z = e.go ? dt / e.go - hash2(i, 1, 5) * 0.7 : u * 1.5 - hash2(i, 1, 5) * 0.5; if (z <= 0 || z >= 1) continue; const o = hash2(i, 2, 5) - 0.5, l = 0.18 + 0.2 * hash2(i, 3, 5); let a = null; for (let j = 0; j <= 10; j++) { const k = clamp(z - l + l * j / 10, 0, 1), p = e.P(k), w = lerp(e.w0 || 8, e.w || 70, k), x = p.x, y = p.y + o * w + Math.sin(k * 9 + i + t * 4) * 4; if (a) A1FX.ln(q, a.x, a.y, x, y, SLP_W[j > 7 ? 0 : j > 4 ? 1 : 2], 0.9 * Math.sin(z * Math.PI), i % 4 ? 1 : 2); a = { x, y }; } } };
const slpBoom = (x, y, T, s = 1) => { for (const [r, d] of [[30, 0], [58, 0.05], [92, 0.11]]) Fx.kind('wndRing', { x, y, r0: 6, r: r * s, sq: 0.28, T: SLP_W, t0: T + d, life: 0.5 }); for (const k of [1, -1]) Fx.dust({ x: x + k * 14, y, dir: k, n: Math.round(8 * s), t0: T }); Fx.kind('edgLumps', { x, y, n: Math.round(12 * s), sp: 200 * s, t0: T, life: 0.8 }); };
// its shadow, waiting for it where it's going to come down
function slpShade(X, dir) { X.pre(0, 0.6, 'sh', (b, T, v) => { if (v) edgDo(T, 0.62, (q, k) => { const w = 10 + 44 * k * k; q.globalAlpha = 0.5 * Math.min(1, k * 2); q.fillStyle = '#140c1c'; for (let y = -8; y <= 8; y++) { const s = Math.sqrt(1 - (y / 8.5) ** 2) * w; if ((y & 1) === 0 || k > 0.5) q.fillRect(Math.round(v.u.x - dir * 10 - s), Math.round(v.u.y + y * 0.9), Math.round(s * 2), 1); } q.globalAlpha = 1; }, { floor: true }); }); }
// a noise, going to its ears. And its z's
function slpZs(V) {
  const F = V.F; if (!F || V.slpF === F) return; const u0 = F.units.find(slpIs); if (!u0) return; V.slpF = F;
  (V.props || (V.props = [])).push({ F, t0: F.t - 0.01, t1: 1e9, y: () => u0.y + 1, draw: (q, t) => {
    if (slpUp(u0) || u0.down || (F.act && F.act.actor === u0 && F.act.id === 'slpWide')) return; const v = V.of(u0); if (!v || !v.slpNose) return; const d = View.dirOf(u0);
    for (let i = 0; i < 3; i++) { const c = (t * 0.36 + i / 3) % 1, s = 2 + Math.round(3 * c), x = Math.round(v.slpNose.x + d * (4 + 16 * c) + Math.sin(c * 8 + i) * 3), y = Math.round(v.slpNose.y - 8 - 34 * c); q.globalAlpha = Math.sin(c * Math.PI); for (const [o, col] of [[1, '#30211b'], [0, '#fff4dc']]) { q.fillStyle = col; q.fillRect(x + o, y + o, s + 2, 1); q.fillRect(x + o, y + s + 1 + o, s + 2, 1); for (let j = 0; j <= s; j++) q.fillRect(x + s + 1 - j + o, y + j + o, 1, 1); } } q.globalAlpha = 1;
  } });
}
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), V = this, T = e.t; slpZs(V);
  if (e.type === 'slpNoise') { const v = V.of(e.unit), s = e.of && V.of(e.of); if (v && s) { const A = { x: s.u.x, y: s.u.y - 26 }, n = e.unit.slpN || 0; edgDo(T, 0.5, (q, u) => { const B = v.slpEars ? v.slpEars[0] : { x: v.x, y: v.y - 50 }, k1 = smooth(u), x = lerp(A.x, B.x, k1), y = lerp(A.y, B.y, k1) - 80 * u * (1 - u); for (let k = 0; k < (e.n > 1 ? 3 : 2); k++) { const R = 4 + k * 4; for (let a = -40; a <= 40; a += 8) { const b = (a + (B.x > A.x ? 0 : 180)) * D2R; q.fillStyle = SLP_W[k]; q.fillRect(Math.round(x + Math.cos(b) * R), Math.round(y + Math.sin(b) * R), 2, 2); } } }); V.num(v.u, null, 0, 'NOISE ' + n + '/' + SLP_MAX, n >= SLP_MAX ? 'slow' : 'haste', T + 0.4); } }
  if (e.type === 'slpWake' && !e.quiet) { const v = V.of(e.unit); Sfx.play('slpGasp', 0.1); if (v) V.num(v.u, null, 0, 'AWAKE!', 'slow', T + 0.2); }
  if (e.type === 'slpRest') { const v = V.of(e.unit); if (v) V.num(v.u, null, 0, 'ASLEEP', 'haste', T + 0.1); }
  return r; }; }
ART.sleeper.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, at } = X; if (!av) return; const id = a.id, B = wndBlows(a), puff = (b, x, y, v) => Fx.kind('wndRing', { x: v.u.x, y, r0: 5, r: 26, T: SLP_W, t0: b.L, life: 0.28 }), warm = [255, 230, 190];
  if (id === 'slpEar') B.forEach((b, i) => {
    edgStreak(X, i, 0.28, 0.26, SLP_W, { wide: 0.5 });
    X.pre(i, 0.12, 'f', (b, T, v) => {
      const A = { x: av.x + dir * 76, y: av.y }; play('slpSlap', T, { k: i ? 0.9 : 1 }); Fx.dust({ x: A.x, y: A.y, dir, n: 7, t0: T }); Fx.kind('wndRing', { x: A.x, y: A.y, r0: 4, r: 34, sq: 0.28, T: SLP_W, t0: T, life: 0.36 });
      if (v) edgDo(T, 0.2, (q, uu, dt) => { for (let j = 0; j < 5; j++) { const z = dt / 0.11 - j * 0.1; if (z < 0 || z > 1.05) continue; const x = lerp(A.x, v.u.x, z), y = lerp(A.y - 6, v.u.y - 22, z), R = 10 + 12 * z; for (let n = -6; n <= 6; n++) { const an = (n * 9 + (dir > 0 ? 0 : 180)) * D2R; q.fillStyle = SLP_W[Math.min(4, j)]; q.fillRect(Math.round(x + Math.cos(an) * R - dir * R), Math.round(y + Math.sin(an) * R), 2, 2); } } });
    }); edgLand(X, i, { snd: 'edgTap', amp: 1.6, spray: SLP_W, then: puff });
  });
  if (id === 'slpFoot' || id === 'slpDrum') B.forEach((b, i) => {
    const big = id === 'slpDrum';
    X.pre(i, big ? 0.2 : 0.26, 'k', (b, T, v) => { const A = { x: u.x + dir * 12, y: u.y }; play('slpThud', T, { k: big ? 0.9 + 0.1 * i : 1.2, g: big ? 1 : 0.7 }); Fx.dust({ x: A.x, y: A.y, dir, n: big ? 8 : 4, t0: T }); Fx.kind('wndRing', { x: A.x, y: A.y, r0: 5, r: big ? 54 : 30, sq: 0.28, T: SLP_W, t0: T, life: 0.4 }); X.shake(T, big ? 2.6 : 1.2); if (v) Fx.kind('slpRidge', { P: wndWay([[T, A.x, A.y], [b.L, v.u.x, v.u.y]]), t0: T, t1: b.L, h: big ? 14 : 9, w: big ? 20 : 12, life: 0.7 }); });
    edgLand(X, i, { snd: 'edgHeavy', snO: { k: big ? 1.1 : 1.4 }, amp: big ? 3 : 1.8, spray: SLP_W, then: (b, x, y, v) => Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: big ? 14 : 8, sp: 170, t0: b.L, life: 0.7 }) });
  });
  if (id === 'slpSigh') {
    at('i', T0 + 0.1, T => { play('slpIn', T); Fx.kind('slpWind', { P: k => ({ x: lerp(av.x + dir * 190, av.x + dir * 58, k), y: av.y - 28 }), w0: 60, w: 8, n: 14, t0: T, life: 0.85 }); });
    B.forEach((b, i) => X.pre(i, 0.26, 'o', (b, T, v) => { play('slpOut', T, { k: 1 + i * 0.06, g: 0.8 }); if (!v) return; const A = { x: av.x + dir * 56, y: av.y - 28 }, E = { x: v.u.x + dir * 34, y: v.u.y - 22 }; Fx.kind('slpWind', { P: k => ({ x: lerp(A.x, E.x, k), y: lerp(A.y, E.y, smooth(k)) }), w: 44, n: 26, t0: T, go: 0.29, life: 0.5 }); })); B.forEach((b, i) => edgLand(X, i, { amp: 1.2, spray: SLP_W, then: (b, x, y, v) => Fx.dust({ x: v.u.x, y: v.u.y, dir, n: 7, t0: b.L }) }));
  }
  if (id === 'slpWide') {
    at('e', T0 + 0.1, T => Fx.star({ x: av.x + dir * 37, y: av.y - 40, t0: T, size: 8 })); at('u', T0 + 0.42, T => { play('slpRise', T); for (const d of [0, 0.1, 0.2]) Fx.kind('wndRing', { x: av.x + dir * 24, y: av.y - 120, r0: 10, r: 60 + d * 200, a0: dir > 0 ? -50 : 130, a1: dir > 0 ? 50 : 230, T: SLP_W, t0: T + 0.3 + d, life: 0.4 }); });
    X.pre(0, 0.02, 'b', (b, T) => { play('slpStomp', T); slpBoom(u.x + dir * 12, u.y, T, 1.6); V.shake = { t0: T, amp: 6, dir, len: 0.5 }; X.light(u.x, u.y - 20, 130, T, 0.4, 0.5, warm); Fx.kind('slpRidge', { P: wndWay([[T - 0.06, u.x + dir * 20, u.y - 10], ...B.map(b => { const v = X.tv(b); return [b.L, v.u.x, v.u.y]; })]), t0: T - 0.06, t1: B[B.length - 1].L, h: 20, w: 30, life: 1 }); });
    B.forEach((b, i) => edgLand(X, i, { snd: 'edgHeavy', snO: { k: 1 + 0.1 * i }, amp: 3, spray: SLP_W, big: true, then: (b, x, y, v) => Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 16, sp: 200, t0: b.L, life: 0.8 }) }));
  }
  if (id === 'slpLeap') { at('s', T0 + 0.98, T => { play('slpThud', T); play('edgWind', T, { dur: 0.6 }); for (const k of [1, -1]) Fx.dust({ x: u.x - dir * 20 + k * 8, y: u.y, dir: -dir, n: 8, t0: T }); }); slpShade(X, dir); edgLand(X, 0, { snd: 'slpStomp', amp: 8, spray: SLP_W, then: (b, x, y, v) => { slpBoom(v.u.x, v.u.y, b.L, 1.5); X.light(v.u.x, v.u.y - 16, 110, b.L, 0.5, 0.5, warm); } }); }
  if (id === 'slpBox') B.forEach((b, i) => { X.pre(i, 0.1, 's', (q, T) => play('edgSwish', T, { k: i === 3 ? 0.7 : 1.3, dur: 0.14 })); edgStreak(X, i, 0.1, 0.2, SLP_W, { wide: i === 3 ? 1.1 : 0.6 }); edgLand(X, i, { snd: i === 3 ? 'slpStomp' : 'slpPow', snO: { k: 1 + 0.08 * i }, amp: i === 3 ? 5 : 2, spray: SLP_W, then: i === 3 ? (b, x, y, v) => slpBoom(v.u.x, v.u.y, b.L, 0.8) : puff }); });
  if (id === 'slpBoth') {
    at('w', T0 + 0.9, T => play('wndCloth', T)); X.pre(0, 0.14, 's', (q, T) => play('edgWind', T, { dur: 0.26, k: 1.4 })); edgStreak(X, 0, 0.12, 0.34, SLP_W, { wide: 1.3 });
    // the air goes straight on past you
    edgLand(X, 0, { snd: 'slpStomp', amp: 8, spray: SLP_W, then: (b, x, y, v) => { edgDo(b.L, 0.42, (q, k) => { for (let j = 0; j < 4; j++) { const z = k * 1.25 - j * 0.1; if (z <= 0 || z >= 1) continue; const R = 8 + 34 * z, cx = v.u.x + dir * (10 + 110 * easeOut(z)); for (let n = -28; n <= 28; n++) { if (hash2(n, j, 4) < z * 0.6) continue; const an = n / 28 * Math.PI * 0.5; q.fillStyle = SLP_W[Math.min(4, j + (z > 0.6 ? 1 : 0))]; q.fillRect(Math.round(cx + dir * Math.cos(an) * R * 0.4), Math.round(v.u.y - 22 + Math.sin(an) * R), z < 0.5 ? 3 : 2, 2); } } }); Fx.dust({ x: v.u.x, y: v.u.y, dir, n: 14, t0: b.L }); } });
  }
  if (id === 'slpDown') { at('y', T0 + 0.15, T => play('slpIn', T, { k: 1.2 })); X.pre(0, 0.12, 'f', (b, T, v) => { play('slpStomp', T, { g: 0.8 }); slpBoom(u.x, u.y, T, 1.1); X.shake(T, 4, 0.3); if (v) Fx.kind('slpRidge', { P: wndWay([[T, u.x + dir * 30, u.y], [b.L, v.u.x, v.u.y]]), t0: T, t1: b.L, h: 18, life: 0.6 }); }); edgLand(X, 0, { snd: 'edgHeavy', amp: 2.4, spray: SLP_W }); }
};
// it was here before you: it only turns over
ARRIVE.sleeper = { len: 2.0, keys: [[0, 'slFlop', 0], [0.5, 'slIn', 0.5], [1.0, 'slOut', 0.5], [1.4, 'slEarB', 0.3], [1.96, 'idle', 0.5]], at() { return { dx: 0, dy: 0 }; }, cues: [[0.05, () => Sfx.play('slpIn', 0, { k: 1.1, g: 0.6 })], [0.6, () => Sfx.play('slpOut', 0, { g: 0.6 })]] };
FALL.sleeper = { len: 3.1, lie: 0.2, keys: [[0, 'flHit', 0.12, 'out'], [0.5, 'flHit', 0], [1.0, 'flSag', 0.48, 'in'], [1.4, 'flSag', 0], [1.9, 'flLie', 0.46, 'in'], [3.1, 'flLie', 0]], cues: [[1.0, (V, v, t) => { Sfx.play('slpThud', 0, { k: 0.8 }); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 6, t0: t }); }], [1.86, (V, v, t) => { Sfx.play('slpStomp', 0, { g: 0.8 }); slpBoom(v.u.x, v.u.y, t, 1); V.shake = { t0: t, amp: 4, dir: 1, len: 0.3 }; }]] };
Object.assign(SOUNDS, {
  slpPad(S, t) { S.thump(t, { f0: 110, f1: 50, dur: 0.1, gain: 0.26 }); S.noise(t, 0.08, { filter: 'lowpass', f0: 700, f1: 260, q: 0.6, gain: 0.1, attack: 0.004 }); },
  slpThud(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 120 * k, f1: 36, dur: 0.26, gain: 0.6 * g }); S.burst(t, { dur: 0.014, f: 900 * k, q: 1, gain: 0.24 * g }); S.noise(t, 0.12, { filter: 'lowpass', f0: 900, f1: 200, q: 0.6, gain: 0.2 * g, attack: 0.003 }); },
  slpStomp(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 110, f1: 26, dur: 0.5, gain: 0.8 * g }); S.noise(t, 0.4, { filter: 'lowpass', f0: 1600, f1: 160, q: 0.6, gain: 0.42 * g, attack: 0.003 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + i * 0.05 * Math.random(), { dur: 0.016, f: 700 + 900 * Math.random(), q: 2, gain: 0.1 * g }); },
  slpSlap(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.14, { filter: 'bandpass', f0: 1300 * k, f1: 500, q: 0.8, gain: 0.34, attack: 0.002 }); S.thump(t, { f0: 170 * k, f1: 60, dur: 0.12, gain: 0.4 }); },
  slpPow(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 200 * k, f1: 66, dur: 0.11, gain: 0.48 }); S.noise(t, 0.07, { filter: 'bandpass', f0: 1500 * k, f1: 700, q: 0.8, gain: 0.26, attack: 0.002 }); },
  slpIn(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.noise(t, 0.9, { filter: 'bandpass', f0: 260 * k, f1: 620 * k, q: 1.4, gain: 0.16 * g, attack: 0.5 }); },
  slpOut(S, t, o = {}) { const g = o.g || 1; S.noise(t, 1.2, { filter: 'bandpass', f0: 760, f1: 240, q: 0.9, gain: 0.3 * g, attack: 0.12 }); S.noise(t, 1, { filter: 'lowpass', f0: 420, f1: 140, q: 0.6, gain: 0.2 * g, attack: 0.1 }); },
  slpGasp(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 600, f1: 2200, q: 1.6, gain: 0.26, attack: 0.1 }); S.ring(t + 0.2, { f: 660, dur: 0.7, gain: 0.1, parts: [1, 1.5, 2.01] }); },
  slpRise(S, t) { S.swish(t, { dur: 0.5, f0: 240, fp: 1200, f1: 1600, q: 1.1, gain: 0.26, peak: 0.85 }); },
});
clbIcons(A => { A.slpZ = { pal: { a: '#fff4dc', b: '#b09070' }, rows: ['aaaa...', '..a....', '.a..bbb', 'aaaa.b.', '....bbb', '.......', '.......'] }; A.slpUp = { pal: { a: '#ece0cc', b: '#1a1210', c: '#d8841c', d: '#8e6e52' }, rows: ['.ddddd.', 'dacccad', 'acbbbca', 'acbabca', 'acbbbca', 'dacccad', '.ddddd.'] }; });
