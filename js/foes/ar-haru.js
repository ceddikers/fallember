'use strict';
// LORD HARU, "One of You, Please" (docs/plan/87, 3.3): his body. Loads after haru.js to haru5-fx.js (his bones, his poses and nearly all of his moves are the ones he's always had), ar-draw.js,
// ar-haru-moves.js and fields-arena-cherry.js.
//
// He's who he always was, seen closer: the same robe with flowers printed on the hem, a rose sash with two long ends, laced plates on his shoulder. His hat's in two halves, and he still wears both, down his back.
//   CHB, CHY_POSES      his colors and his poses   · chyDraw(p, st, o) him
//   chyNow(a, t)        which part of an attack is going on (And You, Too is two of them, the big one is five draws). Everything the old files draw is asked for with that part in the place of the attack
//   CHYV                him, if he's there
// More to a pose than he had:  br 1 a flowering branch in the far hand (ba its angle, bf how much of it is left 0..1)   pa the far hand open, palm up   z0.. his sash
const CHB = Object.assign({}, HRB, {
  R: null, pal: Object.assign({}, HRB.pal, { s: '#cf9c96', S: '#f8d9cc', T: '#fff0e6', a: '#74465a', c: '#18224a', C: '#34507e', d: '#5c82b0', D: '#9cc6da', W: '#f4ecf6', J: '#b8a8cc' }),
  ramps: Object.assign({}, HRB.ramps, { blue: ['#18224a', '#34507e', '#5c82b0', '#a6d0de'], blueF: ['#101836', '#24365e', '#42608c', '#6e94b2'], ink: ['#0a0818', '#1b1636', '#342b56', '#66578e'], inkF: ['#070512', '#110e24', '#211b3a', '#3c335c'], iron: ['#10132a', '#2a3252', '#566582', '#b4c2d4'], rose: ['#6a1840', '#c03c72', '#f07ea4', '#ffd8e0'], straw: ['#4a2c20', '#946434', '#d2a458', '#f8dc98'], twig: ['#120c1e', '#2c1e34', '#5a4048', '#a07a70'], obi: ['#4a1038', '#9c2c60', '#dc5c8c', '#ffb0c4'], bud: ['#b04c76', '#ee94b4', '#ffccd8', '#fff4f2'] }),
});
const CHY_POSES = (() => {
  const P = {}; for (const n in HR_POSES) P[n] = Object.assign({}, HR_POSES[n], { br: 0, ba: 0, bf: 1, pa: 0, nh: 1, gnd: 0 }); const W = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // Branch and Blade: he reaches up into the tree and it hands him one. While he cuts with the sword the branch is out behind him
  W('brR', 'out', { ff: 7, fb: -8, drop: -1, lean: -3, tip: -16, lEx: 6, lEy: -45, lHx: 9, lHy: -57, lf: 1 }); W('brH', 'out', { ff: 8, fb: -7, drop: 1, lean: 0, tip: -4, lEx: 9, lEy: -34, lHx: 14, lHy: -40, br: 1, ba: -78 });
  W('brA', 'hiA', { drop: 5, lean: -5, tip: -4, rEx: 4, rEy: -26, rHx: 12, rHy: -22, wa: 46, lEx: -4, lEy: -42, lHx: -10, lHy: -50, br: 1, ba: -152 }); W('brC', 'hiC', { ff: 14, fb: -13, drop: 7, lean: 8, rEx: -8, rEy: -28, rHx: -12, rHy: -21, wa: 158, lEx: 11, lEy: -35, lHx: 21, lHy: -34, br: 1, ba: 8 }); W('brT', 'brC', { lean: 9, lEx: 10, lEy: -28, lHx: 17, lHy: -21, ba: 56 });
  const far = { lEx: -7, lEy: -31, lHx: -15, lHy: -27, br: 1, ba: 166 }; W('hiA', 'hiA', {}); W('bsA', 'hiA', far); W('bsC', 'hiC', Object.assign({}, far, { ba: 176 })); W('bsT', 'hiT', Object.assign({}, far, { ba: -176 }));
  W('bvA', 'brA', { drop: 8, lean: 3, lEx: -6, lEy: -25, lHx: -11, lHy: -15, ba: 132, rEx: -7, rEy: -36, rHx: -9, rHy: -45, wa: -132 }); W('bvC', 'brC', { drop: 5, lean: 6, lEx: 10, lEy: -31, lHx: 20, lHy: -31, ba: -10, rEx: -8, rEy: -38, rHx: -11, rHy: -46, wa: -140 }); W('bvT', 'bvC', { drop: 2, lean: 3, lEx: 9, lEy: -40, lHx: 14, lHy: -50, ba: -70 });
  W('bwA', 'bgA', { lEx: -8, lEy: -32, lHx: -17, lHy: -30, br: 1, ba: 172 }); W('bwC', 'bgC', { lEx: -5, lEy: -33, lHx: -14, lHy: -38, br: 1, ba: -160 }); W('bwT', 'bgT', { lEx: -5, lEy: -33, lHx: -14, lHy: -38, br: 1, ba: -166 });
  // One of You, Please: a hand held out. And running as hard as he can, low, both hands on the sword at his side
  W('giv', 'idle', { ff: 8, fb: -6, drop: 1, lean: 5, tip: 14, lEx: 13, lEy: -30, lHx: 24, lHy: -31, pa: 1, lf: 1 }); W('dash', 'drH', { ff: 17, fb: -17, drop: 9, lean: 17, tip: 0, rEx: 0, rEy: -26, rHx: 10, rHy: -24, sa: -8 });
  // sitting down against the tree, for good
  W('siA', 'idle', { ff: 13, fb: 3, drop: 9, lean: -6, tip: 6 }); W('siB', 'siA', { ff: 20, fb: 12, drop: 14, lean: -8, tip: 2, gnd: 1, sw: 0, sa: -8, rEx: 1, rEy: -23, rHx: 9, rHy: -21, lEx: 8, lEy: -23, lHx: 14, lHy: -20 }); W('siU', 'siB', { tip: -30, lean: -10 }); W('siC', 'siU', { tip: -32, shut: 1 }); W('siP', 'siU', { lEx: 11, lEy: -30, lHx: 20, lHy: -36, pa: 1, tip: -16, lf: 1 });
  // coming in: his back's to you, one hand on the bark; then he turns round
  W('lkU', 'idle', { ff: 4, fb: -5, lean: -4, tip: -28, lEx: 11, lEy: -36, lHx: 21, lHy: -43, pa: 1, lf: 1 }); W('lkP', 'lkU', { tip: 4, lean: 0, lEx: 11, lEy: -31, lHx: 20, lHy: -35 }); W('lkB', 'lkP', { lEx: 12, lEy: -33, lHx: 22, lHy: -40, tip: -6 });
  for (const n in P) if (!HR_POSES[n]) HR_POSES[n] = P[n];          // (haru-fx.js looks poses up in there by name)
  return P;
})();
const CHYV = () => (typeof View !== 'undefined' && View.vis && View.vis.find(v => v && v.u && chyIs(v.u))) || null;

// ---------------------------------------------------------------- him
const CHY_SN = 6, CHY_SL = 3.7;
const chyFold = (a, b, R, up) => { jgFold(a, b, R.d); jgFold(jgAt(a, up ? 0 : -1, up ? -1 : 0), jgAt(b, up ? 0 : -1, up ? -1 : 0), R.h); };
// a printed flower: five dots round one
function chyBloom(c, R, i = 0) { hrPetalDot(c, i % 2 ? R.gold.h : R.rose.m); for (const [x, y] of i % 2 ? [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, -2]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]) hrPetalDot(jgAt(c, x, y), (x + y) > 0 ? R.rose.l : R.rose.h); }
// half of his hat, seen from outside: a cone of straw on his back, its point sticking out behind. c its middle, k -1 the upper half, 1 the lower, an how it hangs
const CHY_HAT = { a: 8.6, b: 14, px: -5, py: -1.5, cut: 24 };
function chyHat(c, k, an, R) {
  const H = CHY_HAT, a = an * D2R, u = (x, y) => ({ x: c.x + x * Math.cos(a) - y * Math.sin(a), y: c.y + x * Math.sin(a) + y * Math.cos(a) }), f = H.cut * D2R, E = (w, z = 1) => u(lerp(H.px, H.a * Math.cos(w), z), lerp(H.py, H.b * Math.sin(w), z)), w0 = f + (k < 0 ? Math.PI : 0), P = u(H.px, H.py), Q = [P]; for (let i = 0; i <= 9; i++) Q.push(E(w0 + i / 9 * Math.PI)); prPart(); prPoly(Q, R.straw, 0.95);
  for (let i = 1; i < 9; i++) { const w = w0 + i / 9 * Math.PI, up = Math.sin(w) < 0.1; jgFold(E(w, 0.2), E(w, 0.97), i % 2 ? R.straw.d : up ? R.straw.h : R.straw.l); } for (const z of [0.52, 0.8]) for (let i = 0; i < 9; i++) jgFold(E(w0 + i / 9 * Math.PI, z), E(w0 + (i + 1) / 9 * Math.PI, z), z > 0.7 ? R.straw.m : k < 0 ? R.straw.h : R.straw.m);
  for (let i = 0; i < 9; i++) jgFold(E(w0 + i / 9 * Math.PI, 0.98), E(w0 + (i + 1) / 9 * Math.PI, 0.98), k < 0 || i > 6 ? R.straw.h : R.straw.m); for (const w of [w0, w0 + Math.PI]) jgFold(jgAt(P, 0, k), jgAt(E(w, 0.96), 0, k * 0.6), PK(k < 0 ? '#5a3422' : '#fff2c8')); hrPetalDot(E(w0 + 1.1, 0.7), R.rose.h); hrPetalDot(jgAt(E(w0 + 1.1, 0.7), 1, 0), R.rose.m); hrPetalDot(E(w0 + 2.3, 0.6), R.rose.h);
}
// a branch in flower, held at c. f how many of its flowers it still has
function chyTwig(c, ang, f, R) {
  const at = jgAx(c, ang), B = k => at(k, -2.6 * Math.sin((k + 8) / 52 * Math.PI)); prPart(); prChain([B(-9), B(4), B(16), B(28), B(40)], [1.6, 1.5, 1.2, 0.9, 0.5], R.twig); jgFold(B(-8), B(36), R.twig.h);
  const S = [[8, 38, 9], [14, -40, 12], [21, 34, 12], [27, -36, 10], [33, 30, 8]], T = []; for (const [k, d, l] of S) { const b = B(k), a = (ang + d) * D2R, e = { x: b.x + Math.cos(a) * l, y: b.y + Math.sin(a) * l }; prPart(); prNoRim(); prCap(b, e, 0.7, 0.3, R.twig); T.push(e, jgMix(b, e, 0.5)); } T.push(B(40), B(35), B(30), B(24), B(18), B(12));
  const n = Math.round(T.length * f), U = R.bud; T.forEach((e, i) => { if ((i * 7) % T.length >= n) return; const h = hash2(i, 3, 41), g = hash2(i, 9, 41), s = i % 2 ? 2.6 : 3.2; prPart(); if (i % 3) prNoRim(); for (let j = 0; j < 5; j++) { const w = j * TAU / 5 + h * 3, r = s * 0.62; prEll({ x: e.x + Math.cos(w) * r, y: e.y + Math.sin(w) * r * 0.9 }, 1.3, 1.2, U); prDot({ x: e.x + Math.cos(w) * (r + 0.4), y: e.y + Math.sin(w) * r }, Math.sin(w) < 0.3 ? U.h : g > 0.5 ? U.l : U.m); } prDot(e, U.d); if (g > 0.6) prDot(jgAt(e, 1, 0), U.d); });
}
function chyDraw(p, st, o = {}) {
  const ch = castRamps(CHB), R = CHB.R, G = castRig(CHB, p), h = { x: G.lean * 0.3, y: G.hipY - 2 }, sy = Math.round(p.sy), low = p.drop > 9, sit = p.gnd > 0.5, held = p.sw > 0.5 && p.sw < 1.5; prBegin(-150, -150, 150, 40);
  // down his back: the two halves of his hat, on their cord
  { const c = { x: G.sL.x * 0.4 + G.sR.x * 0.6 - 8.5, y: G.sR.y + 8.5 }, w = clamp(sy * 1.8, -14, 14) + G.lean * 0.7; chyHat(sit ? jgAt(c, -1.4, -3.4) : jgAt(c, -0.6, 2.2), 1, sit ? 34 : w + 7, R); chyHat(sit ? jgAt(c, -1, -4) : jgAt(c, -1.6, -2), -1, sit ? 4 : w * 0.6 - 5, R); }
  { const S = jgStrand(hrNape(p, G), p, 's', HR_SN, HR_SL); prPart(); prRibbon(S, 3.2, 1, R.hair, { phase: 0.4 }); jgFold(S[1], S[4], PK(HR_HAIR[3])); jgFold(jgAt(S[1], 1, 0), jgAt(S[3], 1, 0), PK('#8a7690')); prPart(); prNoRim(); prCap(jgAt(S[1], -1.2, 0), jgAt(S[1], 1.2, 0.4), 0.8, 0.8, R.rose); }
  // the sash, behind him
  if (!sit) for (const q of [0, 1]) { const S = jgStrand(jgAt(h, -5 - q, q * 1.4), Object.assign({}, p, q ? { z0: p.z0 + 9, z1: p.z1 + 12, z2: p.z2 + 6 } : null), 'z', CHY_SN - q, CHY_SL); prPart(); prRibbon(S, 1.7, 1.5, R.obi, { phase: 0.2 + q * 0.5 }); jgFold(S[1], S[S.length - 1], R.obi.h); }
  const farArm = () => { if (p.br > 0.5) chyTwig(jgAt(G.handL, 1, 0), p.ba, p.bf, R); castArm(G.sL, G.elL, G.handL, R.blueF, R.skinF, 1.6); hrSleeve(G.sL, G.elL, G.handL, R, 'blueF', 9, sy); if (p.pa > 0.5) { prPart(); prNoRim(); prCap(jgAt(G.handL, 0, 0.4), jgAt(G.handL, 4, 0), 1.2, 0.8, R.skinF); prDot(jgAt(G.handL, 1, -1.4), R.skinF.h); prDot(jgAt(G.handL, 3, -1), R.skinF.h); } else { prPart(); prNoRim(); prEll(jgAt(G.handL, 1, 0), 1.7, 1.6, R.skinF); } }; if (!p.lf) farArm();
  // the trousers: pleats like planks, each with a dark side and a light one
  { const w = 5, hh = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY - 2 }; for (const [L, n, s] of [[G.back, 'inkF', -1], [G.front, 'ink', 1]]) { const k = L.K, f = L.F; prPart(); prCap(jgAt(f, -0.4, 0), jgAt(f, 3.8, 0.6), 1.3, 1, R.boot); prPart(); prPoly([jgAt(hh, -4.4, 0), jgAt(hh, 4.4, 0), jgAt(k, 3.9, 0), jgAt(f, w + 0.4 + sy * 0.3, 0), jgAt(f, sy * 0.4, 1), jgAt(f, -w + sy * 0.5, 0.2), jgAt(k, -3.9, 0)], R[n], 0.7); for (const q of [-0.62, -0.2, 0.2, 0.6]) { const a = jgAt(hh, q * 5 + s, 3), b = jgAt(f, q * w + sy * 0.4, 0); jgFold(a, b, R[n].d); jgFold(jgAt(a, -1, 0), jgAt(b, -1, 0), q < 0 ? R[n].h : R[n].l); } jgFold(jgAt(f, -w + sy * 0.5, -0.6), jgAt(f, w + sy * 0.3, -0.8), R[n].l); } }
  castTorso(CHB, G, HRB.torso, ch);
  // the robe: open in front, long behind, rose on the inside where it swings out
  { const fx = low ? G.front.K.x - 1 : 8, lo = low ? [[-4.6, 0], [4.6, 0], [fx, 1], [fx + 1, 7], [3, 6], [-3, 6], [-8, 5]] : [[-4.6, 0], [4.6, 0], [8, 9], [9 + sy * 0.7, 15], [4 + sy * 0.8, 14], [1 + sy, 17], [-4 + sy, 16], [-7 + sy * 1.2, 20], [-12 + sy * 1.3, 18], [-9, 8]], Q = lo.map(([x, y]) => jgAt(h, x, y));
    if (!low) { prPart(); prPoly([jgAt(h, -6, 5), jgAt(h, -4 + sy, 15), jgAt(h, -9 + sy * 1.5, 22), jgAt(h, -14 + sy * 1.5, 19)], R.rose, 0.6); }
    prPart(); prPoly(Q, R.blue, 0.85); const L = Q.length; if (low) { chyFold(jgAt(h, 2, 1), jgMix(Q[3], Q[4], 0.4), R.blue, true); chyFold(jgAt(h, -2, 1), Q[L - 2], R.blue); jgFold(Q[2], Q[3], R.blue.h); jgFold(Q[3], Q[4], R.rose.m); jgFold(Q[4], Q[5], R.rose.m); chyBloom(jgMix(jgMix(Q[1], Q[3], 0.7), Q[4], 0.3), R, 0); chyBloom(jgAt(Q[L - 1], 2.6, -1.4), R, 1); }
    else { for (const [a, b] of [[jgAt(h, 3.4, 1), jgMix(Q[3], Q[4], 0.5)], [jgAt(h, 1, 2), jgMix(Q[4], Q[5], 0.5)], [jgAt(h, -2, 1), jgMix(Q[6], Q[7], 0.4)], [jgAt(h, -4, 2), jgMix(Q[7], Q[8], 0.5)]]) chyFold(a, b, R.blue); for (let i = 3; i < 8; i++) { jgFold(jgAt(Q[i], 0, -0.6), jgAt(Q[i + 1], 0, -0.6), R.rose.m); jgFold(jgAt(Q[i], 0, -1.6), jgAt(Q[i + 1], 0, -1.6), R.white.m); } chyBloom(jgMix(h, Q[3], 0.78), R, 0); chyBloom(jgMix(h, Q[7], 0.74), R, 1); chyBloom(jgMix(h, Q[5], 0.66), R, 0); chyBloom(jgMix(h, Q[8], 0.6), R, 0); } }
  // the tears: one for every time you got him clean, with pink in it
  { const RP = [[-5, 7, 3, 4], [4, 6, 2, 5], [-2, -9, 4, 2], [-7, 11, 4, 2], [1, 10, 2, 3], [3, -6, -3, 3]]; for (let i = 0; i < Math.min(6, p.rip); i++) { const [x, y, a, b] = RP[i], c = jgAt(h, x, y), e = jgAt(c, a, b); for (let k = 0; k <= 8; k++) { const q = jgMix(c, e, k / 8); hrPetalDot(q, R.rose.m); if (k > 1 && k < 7) hrPetalDot(jgAt(q, 1, 0), R.rose.h); } } }
  // the sash and its knot, and the cord his hat's on
  prPart(); prNoRim(); prCap(jgAt(h, -5, -0.6), jgAt(h, 5, -0.6), 2, 2, R.obi); jgFold(jgAt(h, -5, -1.8), jgAt(h, 5, -1.8), R.obi.h); jgFold(jgAt(h, -5, 0.6), jgAt(h, 5, 0.6), R.white.h); prPart(); prEll(jgAt(h, -5.6, -0.4), 1.8, 2, R.obi); jgFold(jgAt(G.sR, 1.4, -1), jgAt(G.sL, 0, 5.4), R.rose.d);
  const m = jgAt(h, 7, -1), club = p.sh > 0.5, at = club ? hrHome(jgAx(G.hand, p.wa)(9), p.wa + 180, 0, true, R) : hrHome(m, p.sa, p.op, p.sw < 0.5 && p.ns < 0.5, R); if (p.sw > 1.5) hrSword(jgAt(h, 14, 0), 184, 38, R, -1); if (held && !club && p.ns < 0.5) hrSword(G.hand, p.wa, Math.round(p.bl), R, p.wa > 90 ? -1 : 1);
  if (p.gl > 0.5) { const q = at(p.op * 0.5); for (let k = 0; k <= 5; k++) for (const [x, y] of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k < 4 || !x) hrPetalDot(jgAt(q, x, y), k > 3 ? R.rose.h : R.steel.h); }
  const nearArm = () => { const len = low ? 7 : 11, m1 = jgMix(G.elR, G.hand, 0.88); hrSleeve(G.sR, G.elR, G.hand, R, 'blue', len, sy); jgFold(jgAt(m1, 0.4 + sy, len - 0.8), jgAt(jgMix(G.elR, m1, 0.35), -2.2 + sy * 1.2, len), R.rose.m); jgFold(jgAt(m1, 0.4 + sy, len - 1.8), jgAt(jgMix(G.elR, m1, 0.35), -2.2 + sy * 1.2, len - 1), R.white.m); jgFold(jgAt(G.sR, 0.4, 1), jgAt(G.elR, 0, -1), R.blue.h); if (len > 8) chyBloom(jgAt(jgMix(G.elR, m1, 0.5), sy * 0.7, len - 4.4), R, 1); prPart(); prNoRim(); prEll(jgAt(G.hand, 0.6, 0), 1.9, 1.7, R.skin); prDot(jgAt(G.hand, 0, -1), R.skin.h); }; if (p.lt > 0.5) hrLetter(p, G, R); nearArm();
  // three plates on the near shoulder, laced with rose
  { const c = jgAt(G.sR, -2, 0); for (let i = 2; i >= 0; i--) { const y = i * 2.8 - 2, w = i * 0.95; prPart(); prPoly([jgAt(c, -3.2 - w, y + 1), jgAt(c, -1, y - 0.8), jgAt(c, 2.6, y + 0.2), jgAt(c, 2.8, y + 2.9), jgAt(c, -4.6 - w, y + 4)], R.iron, 0.9); jgFold(jgAt(c, -3 - w, y + 0.8), jgAt(c, 2.4, y), R.iron.h); for (let k = 0; k < 3; k++) prDot(jgAt(c, -3.4 - w + k * 2.4, y + 2.6 - k * 0.2), k === 1 ? R.rose.h : R.rose.m); if (i === 2) prLine(jgAt(c, -4.2 - w, y + 3.6), jgAt(c, 2, y + 2.6), R.rose.m, true); if (!i) prDot(jgAt(c, 1.4, y + 1), R.gold.h); } }
  // (turned by eighths of a right angle and no finer: at 8 degrees his face came out as a beak. What's in between is a step of the head)
  { const tq = 16 * Math.sign(p.tip) * Math.floor((Math.abs(p.tip) + 7) / 16), tx = Math.round((p.tip - tq) / 6); prPart(); prArtRot(p.shut > 0.5 ? HR_HEADNC : HR_HEADN, ch, G.headX + tx, G.headY - 2, tq, G.headX + 8 + tx, G.headY + 16); }
  if (p.cup > 1.5) { hrCup(jgAt(G.hand, 2, -2), R, -1); hrCup(jgAt(G.handL, 2, -2), R, 1); } else if (p.cup > 0.5) { hrCup(jgAt(G.hand, 2, -2), R); prPart(); prNoRim(); prEll(jgAt(G.hand, 0.4, 0.4), 1.6, 1.4, R.skin); }
  if (p.lf) farArm(); if (p.pe > 0.5) hrPetal({ x: p.pex + G.lean * 0.6, y: p.pey + G.drop - G.air }, R, Math.round(p.pe) - 1); sprKeep(st, true, o.tint, '#ffd2c4');
}

// ---------------------------------------------------------------- which part of it is going on
// And You, Too is two attacks in one, and the big one has five draws in it. sub.sw: until when each part is the one that counts
const chyNow = (a, s) => { const S = a && a.hr && a.hr.subs; if (!S) return a; for (let i = 0; i < S.length - 1; i++) if (s < chyEnd(a, i)) return S[i]; return S[S.length - 1]; };
const chyEnd = (a, i) => (a.id === 'chyTwo' ? a.hr.w0 : a.hr.subs[i].hr.cut + 0.3);
const chyS = (v, a, t) => jgClock(v, a, t).s;
// f with that part in the attack's place: everything in haru-fx.js to haru5-fx.js asks View.F.act
function chyWith(q, f) { const F = View.F, w = F.act; if (!q || q === w) return f(); F.act = q; try { return f(); } finally { F.act = w; } }
// every part there's still something to see of
function chyEach(v, t, f) { const a = View.F && View.F.act, S = a && a.hr && a.actor === v.u && a.hr.subs; if (!S) return f(); if (a.id !== 'chyTwo') { const s = chyS(v, a, t); return chyWith(chyNow(a, s), f); } const s = chyS(v, a, t); if (s < a.hr.T1 + 1.5) chyWith(S[0], f); if (s > S[1].dt - 0.02) chyWith(S[1], f); }
{ const d0 = View.dispTime; View.dispTime = function (a, t) { return d0.call(this, a && a.chyOf ? a.chyOf : a, t); }; }          // (a part's clock is the attack's)

const CHY_ARR = v => View.F.arrive && View.F.arrive[v.u.id] != null && View.F.t < View.F.arrive[v.u.id] + ((ARRIVE.arHaru || {}).len || 0);
ART.arHaru = Object.assign({}, ART.haru, {
  poses: CHY_POSES, draw: chyDraw, shoulder: p => castRig(CHB, p).sR,
  hurt: (h, p) => { const H = CHY_POSES.hurt, o = {}; for (const c of ['lean', 'tip', 'ff', 'fb', 'drop', 'lEx', 'lEy', 'lHx', 'lHy', 'rEx']) o[c] = H[c]; return p.drop > 9 ? { lean: p.lean - 5, tip: p.tip - 10 } : o; },
  state(v, p, t, a) {
    const F = View.F, u = v.u, C = a && a.hr ? jgClock(v, a, t) : null, s = C ? C.s : -1, q = C ? chyNow(a, s) : a, R = a && a.hr;
    if (!F.chyProps) { F.chyProps = true; F.hrPropped2 = F.hrPropped3 = F.hrPropped4 = F.hrPropped5 = true; chyProps(v); }
    v.hrProp = F; if (v.hit) v.hrHit = v.hit.t0;          // (no bench, and no hat to put straight)
    if (R && a.id === 'chyBranch') { const T = R.twig, n = a.blows.filter(b => (b.def.hr === 'br' || b.def.hr === 'bv') && b.grade).length; p.br = s > T.t0 + 0.14 && !(C.w > 0.34) ? 1 : 0; p.bf = Math.max(0.1, 1 - 0.46 * n); if (!p.br && p.lHx < 0) { p.lHx = 8; p.lHy = -18; p.lEx = 7; p.lEy = -25; } }
    if (R && R.round && s > R.round[0] - 0.35 && s < R.round[2]) { const c = s * TAU * 2.9, k = clamp((s - R.round[0] + 0.35) / 0.1, 0, 1); p.ff = lerp(p.ff, 18 * Math.cos(c), k); p.fb = lerp(p.fb, -18 * Math.cos(c), k); p.ffy = 6 * Math.max(0, Math.sin(c)); p.fby = 6 * Math.max(0, -Math.sin(c)); p.drop = 6 + 2 * Math.abs(Math.sin(c)); p.lean = 18; }
    // (in the big one he has his own sword, whatever's in the tree. ar-haru-up.js sees to the part where he gets it out)
    const one = a && a.id === 'chyOne', bl = u.hrBloom; if (one) u.hrBloom = false; let r; try { r = chyWith(q, () => ART.haru.state.call(ART.haru, v, p, t, q)); } finally { u.hrBloom = bl; } p.nh = 1;
    { const G = castRig(CHB, p); jgAngles(v, p, jgChain(v, 'chySash', jgWorld(v, p, { x: G.lean * 0.3 - 6, y: G.hipY - 2 }), CHY_SN, CHY_SL, t, { drag: 0.9, g: 0.09, wind: 0.07 }), 'z', CHY_SN); }
    if (chyState2) chyState2(v, p, t, a, s, C); return r;
  },
  liftOf(p, v, t, a) { return ART.haru.liftOf(p, v, t, a); },
  actFx(V, a, t, due) {
    const S = a.hr && a.hr.subs, u = a.actor, bl = u.hrBloom; if (!S) { ART.haru.actFx(V, a, t, due); chyActFx(V, a, t, due); return; } if (a.id === 'chyOne') u.hrBloom = false;
    S.forEach((q, i) => { if (a.id !== 'chyTwo' || t > q.t0 - 0.05) chyWith(q, () => ART.haru.actFx(V, q, t, (k, T) => (/^(sg|sx|put|bk|bs|dw)$/.test(k) && i < S.length - 1 || k === 'dw' && i ? false : due('c' + i + k, T)))); if (a.id === 'chyTwo') chyWith(q, () => chyActFx(V, q, t, (k, T) => due('d' + i + k, T))); }); u.hrBloom = bl; if (a.id !== 'chyTwo') chyActFx(V, a, t, due);
  },
  cineCam(V, a, t, c) { if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const v = V.of(a.actor), o = v && typeof chyCam === 'function' ? chyCam(V, v, a, t, c) : undefined; if (o !== undefined) return o; const q = v && a.hr ? chyNow(a, chyS(v, a, t)) : a; return ART.haru.cineCam(V, q, t, c); },
});
let chyState2 = null, chyActFx = () => {};

// ---------------------------------------------------------------- what's drawn round him: the old files' own effects, each at its own depth
function chyProps(v) {
  const F = View.F, P = View.props = View.props || [], add = (y, draw) => P.push({ F, t0: -1, t1: 1e7, y: typeof y === 'function' ? y : () => y, draw }), old = (y, f) => add(y, (q, t) => chyEach(v, t, () => f(q, v, t)));
  old(-1e5, hrPetals); old(-9.5e4, hrFlowerShut); old(-9e4, hrBothFx); old(-8.5e4, (q, v, t) => { hrArm(q, v, t); hrBackIn(q, v, t); }); old(-8e4, hrThankFx);
  add(t => { let y = 1e8; chyEach(v, t, () => { const O = hrTwoOf(v, t); if (O) y = O.y; }); return y; }, (q, t) => chyEach(v, t, () => hrTwo(q, v, t)));
  old(1e5, (q, v, t) => { hrSwShow(q, v, t); hrCupFly(q, v, t); const a = hrLive5(v); if (a) hrBall(q, v, a, jgClock(v, a, t).s, a.done && a.bi < a.blows.length ? 0 : 1); });
  if (typeof chyProps2 === 'function') chyProps2(v, add);
}

// ---------------------------------------------------------------- how a hit went, and the counter. The same as haru-fx.js and haru2-fx.js have it (they only do it for a haru)
{
  const airOf = a => (a.hr && a.hr.air) || null, ca0 = View.contactAt; View.contactAt = function (a) { const c = ca0.call(this, a); if (!a || !a.hr || !chyIs(a.actor)) return c; if (this.hrBack) c.x = 2 * a.target.x - c.x - 12; if (airOf(a)) c.y -= hrUpOf(a.target, this.F.t); return c; };
  const el0 = View.enemyLands; View.enemyLands = function (e) {
    const a = e.act, b = e.blow; if (!a || !a.hr || !chyIs(a.actor)) return el0.call(this, e); const s = hrSide(a, b), v = this.of(a.actor), g = a.target, dodge = b.key === 'dodge' && b.grade !== 'miss', clean = e.grade === 'clean' && !dodge, good = e.grade === 'good' && !dodge, k = b.def.hr, draw = b.def.hrD, tap = k === 'tap' || k === 'tap2' || k === 'cup'; let P = null;
    if (e.counter && !e.party) P = e.slowP = Object.assign({}, SLOW, { stopT: 0.024 }); this.hrBack = s < 0; const r = el0.call(this, e); this.hrBack = false; const up = airOf(a) ? hrUpOf(g, e.t) : 0, c = { x: g.x + s * 8, y: g.y - 27 - up }, t = e.t;
    if (s < 0 && v.hit && v.hit.t0 === t) v.hit = Object.assign({}, v.hit, { dir: -v.hit.dir });
    if (clean) { Sfx.play(tap ? 'hrKnock' : 'hrRing', 0, { i: b.i, big: draw || b.def.big }); if (!tap) Fx.kind('hrFly', { x: c.x, y: c.y, ang: s > 0 ? -0.5 : Math.PI + 0.5, wide: 1.5, sp: draw ? 300 : 210, n: draw ? 22 : 9, seed: b.i + 3, fy: g.y + 3, t0: t, life: draw ? 1.1 : 0.7 }); }
    else if (good) { Sfx.play(tap ? 'hrKnock' : 'hrScrape', 0); if (!tap) Fx.kind('hrFly', { x: c.x, y: c.y, ang: s > 0 ? -0.9 : Math.PI + 0.9, wide: 1.2, sp: 110, n: 4, seed: b.i + 5, fy: g.y + 3, t0: t, life: 0.6 }); }
    else if (dodge) { Sfx.play('hrMiss', 0); Fx.kind('hrHalf', { x: g.x - s * 28, y: g.y - 40, t0: t + 0.03, life: 0.7 }); }
    else { Sfx.play(tap ? 'hrKnock' : 'hrThru', 0); if (!tap) Fx.kind('hrFly', { x: g.x - s * 6, y: c.y, ang: s > 0 ? Math.PI : 0, wide: 0.6, sp: 330, n: draw ? 20 : 8, seed: b.i + 8, fy: g.y + 3, t0: t, life: 0.7 }); }
    if (draw && !dodge) { const y = c.y - 4; Fx.kind('hrLine', { x0: g.x + s * 96, x1: clean ? g.x + s * 6 : g.x - s * 120, y, sl: 0.03, w: 3, t0: t, life: 0.34 }); this.shake = { t0: t, amp: 5, len: 0.28 }; }
    if (HR_MARK[k]) { const ok = e.grade === 'clean', d = -(b.def.hrS || 1), big = b.def.big, n = (big ? 26 : 12) * (ok ? 1 : 0.6); for (const w of [-1, 1]) Fx.kind('hrFly', { x: g.x, y: g.y - 25 - up + w * 6, ang: k === 'rain' || k === 'giant' ? (w > 0 ? 0.25 : Math.PI - 0.25) : k === 'gey' ? -Math.PI / 2 + w * 0.5 : (d > 0 ? 0 : Math.PI) + w * d * (ok ? 0.75 : 0.3), wide: ok ? 0.7 : 0.5, sp: (big ? 420 : 260) * (ok ? 1 : 0.8), n: Math.round(n), seed: b.i * 2 + w + 9, fy: g.y + 6, t0: t, life: big ? 1.1 : 0.7 }); if (big) { this.shake = { t0: t, amp: k === 'wave' ? 7 : 6, len: 0.35 }; for (const w of [-1, 1]) Fx.dust({ x: g.x, y: g.y, dir: w, n: 5, t0: t }); } }
    if (e.counter) {
      a.actor.hrRips = Math.min(6, (a.actor.hrRips || 0) + 1); const t1 = v.hit && v.hit.t0 > t ? v.hit.t0 : t + (P || SLOW).hit, E = hrWhere({ u: v.u }, a, a.lastL - a.t0, -1); v.hrSl = { F: this.F, a, t0: t, t1, st: P ? P.stopT : SLOW.stopT, x: E.x + 17, gy: E.gy };          // (all of you together: the same, without the extra petals)
      if (P) { const y = v.u.y + E.gy, Q = z => this.realAfter(z); Fx.kind('hrLine', { x0: E.x - 90, x1: E.x + 150, y: y - 30, sl: -0.05, w: 4, t0: t1, life: 0.3 }); Fx.kind('hrFly', { x: E.x + 24, y: y - 30, ang: -0.25, wide: 1.5, sp: 460, n: 46, seed: 21, fy: y + 4, t0: t1 + P.stopT, life: 1.5 }); Sfx.play('hrBurst', Q(P.hit + P.stopT)); Sfx.play('hrSkid', Q(P.hit + P.stopT + 0.04)); for (let i = 0; i < 5; i++) Fx.dust({ x: E.x + 30 + i * 26, y, dir: -1, n: 5, t0: t1 + P.stopT + 0.03 + i * 0.05 }); }
    }
    return r;
  };
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), F = this.F; if (!F || !R || !R.p || !chyIs(v.u)) return R; const S = v.hrSl; if (S && S.F === F && !v.u.down) { const s = t - S.t1 - S.st; if (s >= 0 && s < 1.15) { const k = clamp(s / 0.62, 0, 1), b = smooth(clamp((s - 0.75) / 0.4, 0, 1)), H = v.u.x; R.dx = Math.round(lerp(lerp(S.x, H + 20, 1 - Math.pow(1 - k, 2.6)), H, b)) - H; R.p.dz = -S.gy * (1 - k); R.p.fl = 1; } } return R;
  };
}
// blows of his that aren't his own blade, and the ones that part the petals
Object.assign(HR_LOOSE, { br: 1, bv: 1, row: 1 }); Object.assign(HR_MARK, { br: 1, bv: 1, row: 1 });
