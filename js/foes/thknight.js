'use strict';
// THE THUNDER KNIGHT (area 2 act 2's third elite, plan 25 section 2.7): his body, poses and idle. Moves: thknight-moves.js; effects and
// sounds: thknight-fx.js.
//
// A climber who never came down. Full plate gone to rust, scorched all over in branching marks where the sky has struck him, an iron
// spike standing up off the helm, a torn banner on a broken pole at his back and a sword as wide as a hand. Dark body, one accent: the
// white-blue light in the helm's slit, which is in the seams of the armour too once the storm is over him.
//
// Pose channels over cast.js's: pa the sword's angle from the near hand (0 at the enemy, 90 down; goes the short way round), sl how far
// the hand is towards the pommel, two the far hand on the grip too (gr pixels along it), kn down on one knee, go/gait the walk, cl the
// banner and tabard blown back, pl 0 the pole on his back, 1 in his far hand, 2 standing in the ground in front of him; pq its angle in
// the hand. el how far the light has got into the armour, hot how far it has run up the blade. Both can be set by the fight.

const TN_ARM = 16, TN_BL = 54, TN_G = -14;
const TN = {
  iron: ceP(['#06070a', '#0d1017', '#181d28', '#272f3d', '#3f4a5b', '#6a7786', '#a9b5bd']), ironF: ceP(['#05060a', '#090c12', '#11151d', '#1b212c', '#2a3340', '#455160', '#67747f']),
  rust: ceP(['#0b0605', '#190d09', '#2f170d', '#4d2613', '#74401f', '#a0622f', '#cf9a62']), cloth: ceP(['#080a14', '#101528', '#1b2340', '#2c385c', '#465680', '#6f82a6']), clothF: ceP(['#06070e', '#0b0e1b', '#12172a', '#1c243c', '#2b3653', '#45547a']),
  wood: ceP(['#0c0807', '#1c130e', '#33241a', '#553f2d', '#806448']), blade: ceP(['#0a0c12', '#171c26', '#2b3442', '#4a5868', '#7d8c98', '#c2ced2', '#f2f8f8']), mark: ceP(['#030305', '#0a0a10']),
};
const TNK = { hip: 31, sh: 23, headUp: 40, thigh: 16, shin: 15.5 };
const tnMix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }), tnOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });

// the marks the lightning has left: a branching fern, drawn once into a small grid that the plates are read against
const TN_FERN = (() => {
  const N = 96, B = new Uint8Array(N * N), walk = (x, y, a, l, w, sd) => { for (let i = 0; i < l; i++) { const X = Math.round(x), Y = Math.round(y); B[((Y % N + N) % N) * N + (X % N + N) % N] = Math.max(B[((Y % N + N) % N) * N + (X % N + N) % N], w); a += (hash2(i, sd, 3) - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a); if (w > 1 && hash2(i, sd, 7) < 0.26) walk(x, y, a + (hash2(i, sd, 8) < 0.5 ? -0.8 : 0.8), l * 0.42, w - 1, sd * 3 + i); } };
  for (let k = 0; k < 7; k++) walk(hash2(k, 1, 5) * N, hash2(k, 2, 5) * N, hash2(k, 3, 5) * TAU, 44, 3, k + 11); return (x, y) => B[(((y | 0) % N + N) % N) * N + (((x | 0) % N + N) % N)];
})();
// how a plate is painted: o the point its marks hang from, ang its turn (rad), k { far, rust 0..1, el, seed, up (a lit top edge) }
function tnPlate(o, ang, k) {
  const c = Math.cos(-ang), s = Math.sin(-ang), A = k.far ? TN.ironF : TN.iron, sd = k.seed || 0, el = k.el || 0;
  return (x, y, l, d) => {
    const u = (x - o.x) * c - (y - o.y) * s + 48 + sd * 17, v = (x - o.x) * s + (y - o.y) * c + 48 + sd * 11, f = TN_FERN(u, v); if (f && d > 0.8) { if (el > 0.25 && f * 0.34 + el > 0.95) return ceTone(CE.lit, 1 + el * 2.6 + (f > 2 ? 1 : 0)); return TN.mark[f > 1 ? 0 : 1]; }
    const n = bzNoise(u / 7, v / 6, 7) * 0.7 + bzNoise(u / 2.6, v / 2.6, 3) * 0.3, r = n > 0.66 - 0.26 * (k.rust == null ? 0.6 : k.rust), t = Math.pow(l, 1.5) * 5.6 + (n - 0.5) * 1.5;
    if (d < 1.15) return l > 0.5 ? ceTone(r ? TN.rust : A, k.far ? 4.4 : 5.4) : ceTone(A, 0.6); return ceTone(r ? TN.rust : A, (r ? t * 0.8 : t) - (k.far && r ? 1 : 0));
  };
}
const tnTubeP = (o, k) => { const f = tnPlate(o, 0, k); return (s, v, r, l, x, y) => f(x, y, l, (1 - Math.abs(v)) * r + 0.3); };
const tnLine = (a, b, C) => prLine(a, b, C, false);

// ---------------------------------------------------------------- the body for a pose
function tnRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go, 0, 1), kn = clamp(p.kn, 0, 1);
  if (go > 0) { const ph = p.gait * Math.PI, s = Math.sin(ph), c = Math.cos(ph); q.ff = lerp(p.ff, 2 + 14 * s, go); q.fb = lerp(p.fb, 1 - 14 * s, go); q.ffy = p.ffy + go * Math.max(0, c) * 4; q.fby = p.fby + go * Math.max(0, -c) * 4; q.drop = p.drop + go * 3 * Math.abs(s); q.lean = p.lean + go * 1.4 * s; q.tip = p.tip + go * 2 * Math.abs(s); q.cl = p.cl + go * 2 * Math.abs(s); }
  const G = castRig(TNK, q); G.p = q;
  if (kn > 0) { const mix = (L, H, K, F) => { for (const [k, v] of [['H', H], ['K', K], ['F', F]]) L[k] = tnMix(L[k], v, kn); }; mix(G.back, { x: -3, y: G.hipY + 1 }, { x: -5, y: -4 }, { x: -20, y: -2 }); mix(G.front, { x: 3, y: G.hipY + 1 }, { x: 17, y: G.hipY + 1 }, { x: 15, y: -2 }); }
  G.sR.x -= 4; G.sL.x += 4; let a = q.pa * D2R, ux = Math.cos(a), uy = Math.sin(a); const len = TN_BL + 5 + p.sl, fl = p.emb - G.hand.y; let sc = 1; if (uy * len > fl && typeof ANIM62 !== 'undefined' && ANIM62 && fl / len > 0.05) { const r = castFloorTurn(q.pa, fl / len); ux = Math.cos(r.a * D2R); uy = Math.sin(r.a * D2R); sc = r.s; }          // (plan 62: turns through straight down, no jump)
  else if (uy * len > fl) { if (Math.abs(ux) > 0.12) { uy = Math.max(0, fl / len); ux = Math.sign(ux) * Math.sqrt(1 - uy * uy); } else G.hand.y -= uy * len - fl; }          // (its point stops at the ground)
  G.u = { x: ux, y: uy }; G.an = Math.atan2(uy, ux) / D2R; G.sc = sc; { const at0 = castAt(G.hand, G.an); G.at = sc === 1 ? at0 : (k, s) => at0(k * sc, s); } G.k0 = 5 + p.sl; G.tip = G.at(G.k0 + TN_BL);
  const two = smooth(clamp(p.two, 0, 1)); if (two > 0) G.handL = tnMix(G.handL, G.at(p.gr), two);
  G.elR = bwElbow(G.sR, G.hand, TN_ARM, TN_ARM); G.elL = bwElbow(G.sL, G.handL, TN_ARM, TN_ARM);
  G.neck = { x: G.lean * 1.05 + 1, y: G.sR.y - 5 }; G.ha = q.tip * D2R; G.slit = ceOn(G.neck, G.ha, 9, -10); G.spike = ceOn(G.neck, G.ha, -7, -38); return G;
}
// ---------------------------------------------------------------- parts
function tnPole(a, an, L, p, short) {          // the broken pole, from a along an; its torn banner blows back
  const at = castAt(a, an), t = p.T, top = at(L), U = { x: Math.cos(an * D2R), y: Math.sin(an * D2R) }; const w = 24, blow = p.cl, dir = U.y < 0 ? 1 : -1;
  // the cloth, hung from the top third of the pole: a strip per pixel down it
  const P = [], n = 9; for (let i = 0; i <= n; i++) { const k = i / n, q = at(L - 2 - k * w); P.push(q); } const run = k => 26 + 5 * Math.sin(k * 5) + (hash2(Math.round(k * 9), 4, 6) - 0.5) * 12, way = k => ({ x: -(1 + blow * 0.04), y: 0.5 - blow * 0.05 + 0.16 * Math.sin(t * 2.4 - k * 2) }); const E = P.map((q, i) => { const k = i / n, d = way(k), l = run(k); return { x: q.x + d.x * l, y: q.y + d.y * l + 3 * Math.sin(t * 3.1 - k * 3) }; });
  const M = P.map((q, i) => ({ x: (q.x + E[i].x) / 2, y: (q.y + E[i].y) / 2 + 2.4 * Math.sin(t * 3.1 - i * 0.33 + 1.4) })); if (!short) cePoly([...P, E[n], tnOff(E[n - 1], 8, 1), E[n - 2], tnOff(E[n - 3], 11, 0), E[n - 4], tnOff(E[3], 7, 0), E[2], tnOff(E[1], 10, 0), E[0], M[0]], (x, y, l, d) => { const u = (x - P[0].x) / 30, v = (y - P[0].y) / w, f = Math.sin(u * 9 + v * 2 - t * 3.1), dev = Math.hypot(u + 0.42, (v - 0.55 - u * -0.4) * 0.8); return d < 1 ? TN.clothF[1] : ceTone(dev < 0.2 && dev > 0.11 ? TN.clothF : TN.clothF, 1.8 + f * 1.1 + (dev < 0.2 && dev > 0.1 ? 2 : 0) + (bzNoise(x / 3, y / 3, 4) - 0.5) * 1.2); });
  ceTube(ceSpline([[at(0).x, at(0).y, 1.7], [top.x, top.y, 1.5]]), (s, v, r, l) => ceTone(TN.wood, l * 4 + (hash2(Math.floor(s / 3), Math.round(v * 2), 5) - 0.5) * 1.4)); prPart(); prNoRim(); for (const [x, l] of [[-1, 2], [0, 5], [1, 3]]) tnLine(at(L, x), at(L + l, x), TN.wood[3 + (x === 0 ? 1 : 0)]); for (const k of [L - 2, L - 26]) { prPart(); tnLine(at(k, -2), at(k, 2), TN.rust[4]); tnLine(at(k + 1, -2), at(k + 1, 2), TN.rust[3]); }
}
function tnLeg(L, p, far, el) {
  const k = { far, el, seed: far ? 5 : 2, rust: 0.8 }, a = Math.atan2(L.F.y - L.K.y, L.F.x - L.K.x) - Math.PI / 2, ft = L.F;
  ceTube(ceSpline([[L.H.x, L.H.y, 6.4], [L.K.x, L.K.y, 5]]), tnTubeP(L.H, k)); const K = L.K, o = (x, y) => ceOn(K, a, x, y);
  // (the pointed iron shoe)
  const s = p.kn > 0.5 && far ? 0.8 : 0; cePoly([tnOff(ft, -6, 2), tnOff(ft, -5.5, -5), tnOff(ft, 2, -6), tnOff(ft, 8, -2.6), tnOff(ft, 13.5 - s * 6, 1.4), tnOff(ft, 13 - s * 6, 2)], tnPlate(ft, 0, Object.assign({}, k, { seed: 8 }))); prPart(); for (const x of [1, 5]) tnLine(tnOff(ft, x, -5 + x * 0.4), tnOff(ft, x + 1.4, 1), TN.iron[0]);
  ceTube(ceSpline([[o(0, 2).x, o(0, 2).y, 5], [tnMix(K, ft, 0.45).x - Math.cos(a) * 1.4, tnMix(K, ft, 0.45).y, 5.7], [ft.x, ft.y - 3, 4]]), tnTubeP(K, k));
  cePoly([o(-4, -5), o(2, -6.4), o(8, -1), o(5, 4.6), o(-2, 5.4), o(-5.4, 1)], tnPlate(K, a, Object.assign({}, k, { seed: 9, rust: 0.5 }))); if (el > 0.45) { prPart(); prNoRim(); tnLine(o(-4, 6), o(4, 6), CE.lit[el > 0.8 ? 4 : 3]); }
}
function tnArm(s, e, h, p, far, el) {
  const k = { far, el, seed: far ? 4 : 1, rust: 0.6 }, a = Math.atan2(h.y - e.y, h.x - e.x), b = Math.atan2(e.y - s.y, e.x - s.x);
  ceTube(ceSpline([[s.x, s.y, 4.8], [e.x, e.y, 4.2]]), tnTubeP(s, k)); ceTube(ceSpline([[e.x, e.y, 4], [tnMix(e, h, 0.5).x, tnMix(e, h, 0.5).y, 4.9], [tnMix(e, h, 0.86).x, tnMix(e, h, 0.86).y, 3.8]]), tnTubeP(e, Object.assign({}, k, { seed: k.seed + 5 })));
  const o = (x, y) => ceOn(e, (a + b) / 2, x, y); cePoly([o(-5, -3.6), o(1, -5.6), o(5, -2), o(4.4, 3.6), o(-2, 5), o(-5.4, 2)], tnPlate(e, a, Object.assign({}, k, { rust: 0.9 }))); if (el > 0.45) { prPart(); prNoRim(); const c = tnMix(e, h, 0.86); tnLine(ceOn(c, a, 0, -4), ceOn(c, a, 0, 4), CE.lit[el > 0.8 ? 4 : 3]); }
  const f = (x, y) => ceOn(h, a, x, y); cePoly([f(-5, -4.4), f(1, -4.8), f(4.4, -2), f(4.4, 2.6), f(0, 4.4), f(-5, 4)], tnPlate(h, a, Object.assign({}, k, { rust: 0.3 }))); prPart(); for (const y of [-1.8, 0.6, 2.6]) tnLine(f(1, y), f(4, y), TN.iron[0]);
}
function tnPauldron(s, p, far, el, up) {
  const a = up * 0.5, o = (x, y) => ceOn(s, a, x, y), k = { far, el, seed: far ? 7 : 3, rust: 0.55 };
  for (const [y, w] of [[8, 8.4], [4, 9.8]]) cePoly([o(-w, y - 4), o(w - 1, y - 4), o(w, y + 1), o(w - 3, y + 4.4), o(-w + 2, y + 4.6), o(-w - 0.6, y + 1)], tnPlate(o(0, y), a, Object.assign({}, k, { seed: k.seed + y })));
  cePoly([o(-11, 3), o(-11.5, -3), o(-7, -9), o(0, -11), o(7, -9), o(11, -2), o(10.6, 4), o(5, 6), o(-4, 6.4)], tnPlate(s, a, k)); prPart(); prNoRim(); for (const x of [-7, 0, 7]) prDot(o(x, 3), TN.iron[far ? 4 : 6]);
  if (el > 0.45) { prPart(); prNoRim(); tnLine(o(-9, 7), o(8, 7), CE.lit[el > 0.8 ? 4 : 3]); }
}
function tnSword(G, p, t) {
  const at = G.at, k = G.k0, L = TN_BL, hot = clamp(p.hot, 0, 1), half = u => (u < 0.06 ? 4.6 : u < 0.86 ? 4.3 - u * 0.7 : 3.7 * (1 - (u - 0.86) / 0.14)); ceTube(ceSpline([[at(k - 18).x, at(k - 18).y, 1.8], [at(k - 1).x, at(k - 1).y, 1.8]]), (s, v, r, l) => ceTone(TN.wood, l * 3.4 + (Math.floor(s) % 3 === 0 ? -1.2 : 0)));
  const A = [], B = [], n = 22; for (let i = 0; i <= n; i++) { const u = i / n, nick = [5, 11, 12, 17].includes(i) ? 1.3 : 0; A.push(at(k + u * L, -half(u))); B.push(at(k + u * L, half(u) - nick)); }
  cePoly([...A, ...B.reverse()], (x, y, l, d) => { const dx = x - G.hand.x, dy = y - G.hand.y, s = ((dx * G.u.x + dy * G.u.y) / (G.sc || 1) - k) / L, v = -dx * G.u.y + dy * G.u.x; if (hot > 0.02) { const q = hot * 1.15 - s, g = q * 3 + 0.7 - Math.abs(v) * 0.16 + (bzNoise(s * 14 - t * 5, v / 2, 6) - 0.5) * 0.9; if (q > 0 && g > 0.25) return ceTone(CE.lit, 1 + g * 3.4); }
    if (Math.abs(v) < 0.9 && s < 0.74) return TN.blade[1]; const n2 = bzNoise(s * 16, v / 2.4, 9); if (n2 > 0.66) return TN.rust[v < 0 ? 4 : 2]; return ceTone(TN.blade, d < 1.1 ? (v < 0 ? 6 : 3.6) : (v < 0 ? 3.8 : 2) + (n2 - 0.5) * 1.6); });
  cePoly([at(k - 1.6, -10), at(k + 1.4, -11), at(k + 2.6, -5), at(k + 1.8, 0), at(k + 2.6, 5), at(k + 1.4, 11), at(k - 1.6, 10), at(k - 2, 0)], tnPlate(at(k), G.an * D2R, { rust: 0.8, seed: 6 })); const b = at(k - 19.5); ceTube(ceSpline([[b.x - 0.5, b.y, 2.9], [b.x + 0.5, b.y, 2.9]]), (s, v, r, l) => ceTone(TN.rust, l * 5));
}
function tnHelm(G, p, el) {
  const H = G.neck, a = G.ha, at = (x, y) => ceOn(H, a, x, y), t = p.T, lit = clamp(p.eye, 0, 2);
  cePoly([at(-9, 5), at(8, 5), at(9, -1), at(-9, -1)], tnPlate(H, a, { rust: 0.3, seed: 4, far: true }));          // (the collar)
  // the iron spike, bent where the sky has had hold of it
  prPart(); const S = [at(-5, -18), at(-6, -26), at(-5.4, -32), at(-7.6, -39)]; ceTube(ceSpline(S.map((q, i) => [q.x, q.y, [2, 1.6, 1.3, 0.7][i]])), (s, v, r, l) => (el > 0.3 && s > 22 - el * 22 ? ceTone(CE.lit, 2 + el * 3) : ceTone(TN.iron, l * 5.4)));
  cePoly([at(-9.6, 1), at(-11, -6), at(-10, -14), at(-5, -20.4), at(1, -21.6), at(7, -18.4), at(10, -12), at(12.4, -7.4), at(11, 2), at(6, 5.4), at(-4, 4)], tnPlate(H, a, { rust: 0.5, seed: 2, el }));
  // the slit, with the light behind it; the cross-bar down the face, and the holes he breathes through
  const E = [at(1, -11.8), at(12, -10), at(11.8, -6.6), at(1, -8.4)]; cePoly(E, (x, y) => { const u = (x - H.x) * Math.cos(a) + (y - H.y) * Math.sin(a), v = -(x - H.x) * Math.sin(a) + (y - H.y) * Math.cos(a), d = Math.hypot((u - 8) / 4.4, (v + 8.6) / 1.5); return d < 1.2 * Math.min(1, lit) ? CE.lit[d < 0.55 ? 5 : d < 0.9 ? 4 : 3] : lit > 1 ? CE.lit[2] : CE.maw[0]; });
  prPart(); tnLine(at(0, -13), at(12, -11), TN.iron[5]); tnLine(at(4.4, -6.4), at(5, 4), TN.iron[0]); tnLine(at(5.4, -6.4), at(6, 3.6), TN.iron[5]); for (const [x, y] of [[8, -4], [10, -3.6], [8, -1.6], [9.8, -1.2], [8, 0.8], [2, -4], [2, -1.6]]) prDot(at(x, y), el > 0.6 ? CE.lit[3] : CE.sep);
}
function tnBody(G, p, el) {
  const y = G.hipY, u = G.lean, sh = G.sR.y, cl = p.cl, t = p.T, kn = p.kn;
  // the far tasset, then the mail skirt and what is left of his tabard, then the breastplate
  const C = { x: u * 0.5, y: y - 4 }, W = { x: u * 0.35, y }, pl = (P, o, s, r) => cePoly(P, tnPlate(o, 0, { seed: s, rust: r, el }));
  const hem = Math.min(-3, y + 21 + kn * 8), tb = k => Math.sin(t * 2.2 + k * 2) * 1.2; cePoly([tnOff(W, -3, -2), tnOff(W, 6, -2), { x: W.x + 8 - cl * 0.4, y: y + 10 }, { x: W.x + 9 - cl * 1.1 + tb(1), y: hem }, { x: W.x + 5 - cl * 1.1 + tb(1), y: hem - 5 }, { x: W.x + 1 - cl * 1.2 + tb(0), y: hem + 2 }, { x: W.x - 4 - cl * 0.9 + tb(0), y: hem - 4 }], (x, yy, l, d) => { const f = Math.sin((x - W.x) * 0.9 + (yy - y) * 0.12); return d < 1 ? TN.cloth[1] : ceTone(TN.cloth, 2.4 + f * 1.3 - (yy - y) / 22 + (bzNoise(x / 3, yy / 3, 8) - 0.5) * 1.4); });
  for (const [x, s] of [[6, 1], [-7, 2]]) pl([tnOff(W, x - 6, -3), tnOff(W, x + 6, -3), tnOff(W, x + 7.5, 7), tnOff(W, x + 4, 13), tnOff(W, x - 3, 13.4), tnOff(W, x - 7, 8)], tnOff(W, x, 4), s + 3, 0.8);
  for (const i of [2, 1, 0]) pl([tnOff(W, -11 - i * 0.8, -6 + i * 3), tnOff(W, 11 + i * 0.8, -7 + i * 3), tnOff(W, 12 + i * 0.8, -2 + i * 3), tnOff(W, -12 - i * 0.8, -1 + i * 3)], tnOff(W, 0, i * 3), 6 + i, 0.5);
  const T = [{ x: u - 15, y: sh - 1 }, { x: u - 6, y: sh - 5 }, { x: u + 7, y: sh - 5 }, { x: u + 14, y: sh }, { x: u * 0.8 + 17, y: sh + 9 }, { x: u * 0.6 + 12, y: y - 7 }, { x: u * 0.4 + 9, y: y - 4 }, { x: u * 0.4 - 10, y: y - 4 }, { x: u * 0.6 - 14, y: sh + 11 }]; pl(T, { x: u, y: sh + 8 }, 0, 0.45);
  prPart(); tnLine({ x: u + 8, y: sh - 4 }, { x: u * 0.7 + 12, y: sh + 8 }, TN.iron[5]); tnLine({ x: u * 0.7 + 12, y: sh + 8 }, { x: u * 0.45 + 6, y: y - 5 }, TN.iron[4]); if (el > 0.45) { prNoRim(); for (const i of [0, 1, 2]) tnLine(tnOff(W, -10, -1 + i * 3), tnOff(W, 11, -2 + i * 3), CE.lit[el > 0.8 ? 4 : i === 1 ? 3 : 2]); }
  prPart(); const b = { x: u * 0.35 + 3, y: y - 5 }; ceTube([{ x: W.x - 12, y: y - 5, r: 1.6, s: 0 }, { x: W.x + 12, y: y - 6, r: 1.6, s: 24 }], (s, v, r, l) => ceTone(TN.wood, l * 3.6)); prEll(b, 2.6, 2.4, { d: TN.rust[2], m: TN.rust[4], l: TN.rust[5], h: TN.rust[6] }, 0.8);
}

// ---------------------------------------------------------------- poses
const TN_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 9, fb: -9, lean: 0, tip: 4, drop: 2, rHx: 19, rHy: -50, lHx: -12, lHy: -34, pa: 92, sl: 8, two: 1, gr: 6, kn: 0, go: 0, gait: 0, run: 0, cl: 0, pl: 0, pq: 270, el: 0, hot: 0, eye: 1, T: 0, emb: 14 });
const TN_POSES = (function () {
  const A = o => Object.assign({}, TN_BASE, o), S = o => A(Object.assign({ adv: 1 }, o)), H = o => Object.assign({ sl: 0, gr: TN_G, emb: 1 }, o), P = { idle: A({}) }; P.home = P.idle; P.guard = P.idle;
  P.tnWalk = S(H({ go: 1, run: 1, lean: 5, tip: 6, drop: 4, rHx: -9, rHy: -34, two: 0, pa: 142, cl: 4, lHx: 11, lHy: -36 })); P.tnWalkB = A(H({ go: 1, run: 1, lean: -1, tip: 4, drop: 4, rHx: 12, rHy: -36, two: 0, pa: 44, cl: -3, lHx: -12, lHy: -36 }));
  P.tnReady = S(H({ lean: -2, tip: 6, drop: 5, ff: 14, fb: -12, rHx: -2, rHy: -42, pa: 150 }));
  // Thunder Cleave: straight up, and held there
  const up = { lean: -3, tip: -14, drop: 0, ff: 13, fb: -12, rHx: 3, rHy: -86, pa: 274, cl: 1 }; P.tnUpW = S(H({ lean: 4, tip: 8, drop: 8, ff: 14, fb: -12, rHx: 4, rHy: -48, pa: 200, cl: -4 })); P.tnUp = S(H(up)); P.tnUpH = S(H(Object.assign({}, up, { lean: -6, rHx: 0, rHy: -87, pa: 262, tip: -8, hot: 0.5 }))); P.tnUpA = A(H(up));
  P.tnHew = S(H({ lean: 17, tip: 14, drop: 14, ff: 21, fb: -15, rHx: 22, rHy: -52, pa: 36, cl: 10, hot: 1 })); P.tnHewF = S(H({ lean: 18, tip: 18, drop: 16, ff: 21, fb: -15, rHx: 20, rHy: -50, pa: 42, cl: 2, hot: 0.3 })); P.tnStand = S(H({ lean: 0, tip: 6, drop: 3, ff: 12, fb: -11, rHx: 12, rHy: -42, pa: 42 }));
  // Banner Strike: the pole off his back and into the ground beside them; he steps back from it
  P.tnBnW = S(H({ lean: -5, tip: -4, drop: 3, ff: 12, fb: -12, two: 0, rHx: -10, rHy: -36, pa: 150, pl: 1, lHx: -7, lHy: -80, pq: 262, cl: -3 })); P.tnBnW2 = S(H({ lean: -8, tip: -10, drop: 1, ff: 14, fb: -12, ffy: 4, two: 0, rHx: -12, rHy: -38, pa: 154, pl: 1, lHx: 4, lHy: -88, pq: 276, cl: -4 }));
  P.tnBn = S(H({ lean: 14, tip: 14, drop: 12, ff: 20, fb: -14, two: 0, rHx: -12, rHy: -40, pa: 160, pl: 1, lHx: 24, lHy: -42, pq: 278, cl: 9 })); P.tnBnF = S(H({ lean: -9, tip: 2, drop: 6, ff: 8, fb: -17, two: 0, rHx: -12, rHy: -40, pa: 150, pl: 2, lHx: 4, lHy: -52, pq: 276, cl: -2 })); P.tnBnL = S(H({ lean: -10, tip: -6, drop: 7, ff: 8, fb: -17, two: 0, rHx: -12, rHy: -40, pa: 150, pl: 2, lHx: 0, lHy: -56, pq: 276, cl: -5 }));
  P.tnBnT = S(H({ lean: 10, tip: 8, drop: 6, ff: 18, fb: -13, two: 0, rHx: -10, rHy: -38, pa: 150, pl: 1, lHx: 22, lHy: -52, pq: 276 })); P.tnBnB = S(H({ lean: -2, tip: 0, drop: 3, two: 0, rHx: -8, rHy: -36, pa: 146, pl: 1, lHx: -6, lHy: -78, pq: 262 }));
  // Rust Storm: his fist on his own chest
  P.tnRsW = A(H({ lean: -3, tip: -6, drop: 2, ff: 12, fb: -12, two: 0, rHx: -10, rHy: -36, pa: 148, lHx: 25, lHy: -58, cl: -2 })); P.tnRs = A(H({ lean: 5, tip: 10, drop: 6, ff: 13, fb: -12, two: 0, rHx: -10, rHy: -36, pa: 148, lHx: 12, lHy: -48, cl: 7 })); P.tnRsO = A(H({ lean: 1, tip: 2, drop: 4, ff: 13, fb: -12, two: 0, rHx: -10, rHy: -36, pa: 148, lHx: 22, lHy: -56, cl: 1 }));
  // Iron Sweep: dragged along behind him, heaved up through one, down on the next, and up again
  const D = o => S(H(Object.assign({ ff: 18, fb: -14 }, o))); P.tnDr = D({ go: 1, run: 1, lean: 9, tip: 6, drop: 8, rHx: -10, rHy: -38, pa: 150, cl: 4 }); P.tnSwW = D({ lean: -7, tip: 4, drop: 11, ff: 15, rHx: -11, rHy: -38, pa: 128, cl: -3 }); P.tnSwU = D({ lean: 8, tip: -4, drop: 7, ff: 20, rHx: 22, rHy: -52, pa: 8, cl: 9 }); P.tnSwUF = D({ lean: -3, tip: -16, drop: 0, rHx: 8, rHy: -84, pa: 268, cl: 3 }); P.tnSwD = D({ lean: 17, tip: 14, drop: 15, ff: 21, rHx: 21, rHy: -50, pa: 38, cl: 9 }); P.tnSwDF = D({ lean: 12, tip: 12, drop: 14, ff: 20, rHx: 9, rHy: -42, pa: 70, cl: 0 });
  // Rolling Peal: the sword held out level at each of them
  P.tnPt = A(H({ lean: 5, tip: 2, drop: 4, ff: 14, fb: -11, two: 0, rHx: 24, rHy: -62, pa: 352, lHx: -14, lHy: -38, cl: 2 })); P.tnPtW = A(H({ lean: -2, tip: -4, drop: 3, ff: 13, fb: -11, two: 0, rHx: 15, rHy: -68, pa: 318, lHx: -13, lHy: -38 })); P.tnPtH = A(H({ lean: 2, tip: 0, drop: 4, ff: 14, fb: -11, two: 0, rHx: 19, rHy: -66, pa: 338, lHx: -14, lHy: -40, hot: 0.25 }));
  // Gauntlet
  P.tnGrW = S(H({ lean: -6, tip: 0, drop: 5, ff: 13, fb: -13, two: 0, rHx: -12, rHy: -38, pa: 152, lHx: -6, lHy: -58, cl: -3 })); P.tnGr = S(H({ lean: 13, tip: 6, drop: 8, ff: 21, fb: -14, two: 0, rHx: -13, rHy: -40, pa: 160, lHx: 30, lHy: -52, cl: 8 })); P.tnGrH = S(H({ lean: 5, tip: 2, drop: 9, ff: 19, fb: -15, two: 0, rHx: -13, rHy: -40, pa: 160, lHx: 23, lHy: -64, cl: 1, el: 1, eye: 2 }));
  // Sky Splitter: levelled at them; the sky's answer goes out through the point; then he walks in behind it
  P.tnLvW = A(H({ lean: -4, tip: 4, drop: 6, ff: 14, fb: -13, rHx: -4, rHy: -56, pa: 6, cl: -2 })); P.tnLv = A(H({ lean: 2, tip: 4, drop: 6, ff: 17, fb: -13, rHx: 10, rHy: -60, pa: 2, cl: 1, hot: 0.45 })); P.tnLvK = A(H({ lean: -8, tip: -4, drop: 7, ff: 16, fb: -15, rHx: -4, rHy: -62, pa: 356, cl: -9, hot: 1.1, el: 1 })); P.tnLvR = S(H({ go: 1, run: 1, lean: 11, tip: 8, drop: 7, rHx: -6, rHy: -60, pa: 204, cl: 8, hot: 0.4 })); P.tnLvC = S(H({ lean: 16, tip: 10, drop: 12, ff: 22, fb: -15, rHx: 24, rHy: -54, pa: 18, cl: 11, hot: 0.4 })); P.tnLvF = S(H({ lean: 16, tip: 14, drop: 14, ff: 22, fb: -15, rHx: 14, rHy: -44, pa: 62, cl: 2 }));
  // Lightning Rod: down on one knee, the sword stood up in the ground in front of him, his head bowed
  P.tnKnW = A({ lean: 2, tip: 6, drop: 6, rHx: 18, rHy: -56, pa: 90 }); P.tnKn = A({ kn: 1, lean: 6, tip: 26, drop: 14, rHx: 22, rHy: -64, pa: 90, el: 0.55, cl: 0 });
  // Visor Glare
  P.tnGlW = A({ lean: -3, tip: 18, drop: 3, eye: 0.3 }); P.tnGl = A({ lean: 3, tip: -6, drop: 2, eye: 2.4, el: 0.5, cl: 4 });
  // Twice-Struck: down across them, and back across the other way
  P.tnT1W = S(H({ lean: -7, tip: -6, drop: 2, ff: 14, fb: -13, rHx: -6, rHy: -80, pa: 232, cl: -3, hot: 0.4 })); P.tnT1 = S(H({ lean: 16, tip: 12, drop: 12, ff: 21, fb: -15, rHx: 23, rHy: -52, pa: 28, cl: 10, hot: 1 })); P.tnT1F = S(H({ lean: 13, tip: 12, drop: 13, ff: 21, fb: -15, rHx: 6, rHy: -40, pa: 112, cl: 1, hot: 0.6 })); P.tnT2 = S(H({ lean: 2, tip: -12, drop: 3, ff: 20, fb: -13, rHx: 22, rHy: -72, pa: 318, cl: 8, hot: 1.1 })); P.tnT2F = S(H({ lean: -5, tip: -14, drop: 1, ff: 18, fb: -13, rHx: 6, rHy: -84, pa: 262, cl: 1, hot: 0.3 }));
  // The Storm Is Here: one hand straight up with the sword; it answers, and he swings what came down
  P.tnStW = A(H({ lean: 2, tip: 14, drop: 10, ff: 14, fb: -13, rHx: 6, rHy: -44, pa: 120, cl: -2 })); P.tnSt = A(H({ lean: -2, tip: -18, drop: -2, ff: 12, fb: -11, two: 0, rHx: 6, rHy: -88, pa: 270, lHx: -14, lHy: -36, cl: 3, hot: 0.3 })); P.tnStP = A(H({ lean: 3, tip: 2, drop: 1, ff: 13, fb: -11, two: 0, rHx: 4, rHy: -88, pa: 268, lHx: 29, lHy: -60, cl: 1, hot: 0.3 })); P.tnStQ = A(H({ lean: 0, tip: -4, drop: 1, ff: 13, fb: -11, two: 0, rHx: 4, rHy: -88, pa: 270, lHx: 18, lHy: -62, cl: 0, hot: 0.3 }));
  P.tnStB = A(H({ lean: -4, tip: -24, drop: 4, ff: 16, fb: -15, rHx: 2, rHy: -84, pa: 268, cl: 8, el: 1, hot: 1.1, eye: 2.4 })); P.tnStH = A(H({ lean: -11, tip: -14, drop: 6, ff: 19, fb: -16, rHx: -7, rHy: -80, pa: 250, cl: 5, el: 1, hot: 1.1, eye: 2.4 })); P.tnSw1 = A(H({ lean: 10, tip: 4, drop: 10, ff: 21, fb: -16, rHx: 22, rHy: -64, pa: 356, cl: 12, el: 1, hot: 1.1, eye: 2.4 })); P.tnSw2 = A(H({ lean: 15, tip: 10, drop: 13, ff: 22, fb: -16, rHx: 24, rHy: -54, pa: 12, cl: 10, el: 1, hot: 1.1, eye: 2.4 })); P.tnSw3 = A(H({ lean: 18, tip: 16, drop: 16, ff: 22, fb: -16, rHx: 21, rHy: -48, pa: 30, cl: 6, el: 1, hot: 1.1, eye: 2.2 })); P.tnSwE = A(H({ lean: 16, tip: 26, drop: 17, ff: 22, fb: -16, rHx: 16, rHy: -46, pa: 44, cl: 0, el: 0.4, hot: 0.3 }));
  // falling
  P.tnFlJ = A(H({ lean: -10, tip: -18, drop: 5, ff: 12, fb: -15, two: 0, rHx: 10, rHy: -50, pa: 40, lHx: -14, lHy: -48, cl: -6 })); P.tnFlS = A({ lean: 6, tip: 14, drop: 6, rHx: 19, rHy: -54, pa: 90, eye: 0.6 }); P.tnFlK = A({ kn: 1, lean: 8, tip: 22, drop: 15, rHx: 22, rHy: -64, pa: 90, eye: 0.8 }); P.tnFlU = A({ kn: 1, lean: 2, tip: -24, drop: 15, rHx: 21, rHy: -63, pa: 90, eye: 1.6 }); P.tnFlB = A({ kn: 1, lean: -2, tip: -28, drop: 14, rHx: 20, rHy: -62, pa: 90, eye: 2.4, el: 1, hot: 1 }); P.tnFlE = A({ kn: 1, lean: 12, tip: 38, drop: 17, rHx: 22, rHy: -64, pa: 90, eye: 0 });
  return P;
})();

ART.thknight = {
  rest: 'idle', facing: 'left', poses: TN_POSES, mass: 3, stride: 22, stepSfx: 'tnStep', stepShake: 0.7, noSwing: true, hitY: 44, hitX: 12, front: 14, tall: 98, wide: 60, camTall: 190, face: { x: 8, y: -64 },
  shoulder: p => ({ x: p.rHx, y: p.rHy }), edge(p) { const G = tnRig(p); return [G.at(G.k0), G.tip]; },
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 12, drop: p.drop + 2, pa: p.pa + 3, cl: p.cl - 6 }),
  // He stands with both hands on the pommel and the point in the ground. Every so often he lifts his helm to the sky, and waits, and
  // lets it down again. Closer in, the armour hums on him; with the storm overhead he is shaking with it.
  idle(p, t, id, ctx) {
    castBreath(p, t, id); const T = (t + id * 2.1) % 11.5, up = castBump(T, 3.4, 7.2, 1.1, 1.3), w = castBump(T, 8.6, 10.2, 0.4, 0.5); p.tip += -26 * up + 1.2 * Math.sin(t * 0.7); p.lean += -2 * up + 0.9 * Math.sin(t * 0.7 + id) + 2 * w; p.cl += 1.6 * Math.sin(t * 0.8) + 1.4 * up; p.eye += 0.25 * Math.sin(t * 1.9) + 0.35 * up; p.ff += 2 * w;
    if (p.near > 1.5) { const j = Math.floor(t * 22); p.lean += (hash2(j, 1, 3) - 0.5) * 0.9; p.tip += (hash2(j, 2, 3) - 0.5) * 2; } if (ctx && ctx.aimed) { p.lean += 2; p.tip += 5; p.drop += 2; }
  },
  state(v, p, t, a) {
    const u = v.u; p.T = Math.floor(t * 14) / 14; p.near = u.tnNear || 0; if (u.down && v.tnDead) { p.eye = 0; p.el = 0; return; }
    const z = v.tnEl == null ? 0 : v.tnEl, jit = hash2(Math.floor(t * 15), 2, 9); let el = [0, 0.3 + (jit > 0.75 ? 0.2 : 0), 0.62 + 0.22 * jit][p.near]; if (u.tnRod) el = Math.max(el, 0.55 + 0.3 * jit);
    // the flash is in him from the moment it comes until the thunder
    if (a && a.actor === u && a.tnF) for (const f of a.tnF) if (t >= f.t && t < f.L + 0.2) { const k = t < f.L ? Math.max(0.5, 1 - (t - f.t) * 2) : 1 - (t - f.L) / 0.2; el = Math.max(el, 0.5 + 0.5 * k); p.hot = Math.max(p.hot, 0.35 + 0.65 * k); p.eye = Math.max(p.eye, 1 + 1.2 * k); }
    p.el = Math.max(p.el, el); v.tnEl = el;
  },
  glowOf(v, t, out) { const p = v.p; if (!p || !p.T) return; const G = tnRig(p), s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha, put = (q, r, a) => out.push({ x: v.x + s * q.x, y: v.y + q.y, r, col: [140, 200, 255], a: a * al }); if (p.eye > 0.1) put(G.slit, 14 + 8 * p.eye, 0.2 + 0.16 * Math.min(2, p.eye)); if (p.hot > 0.05) put(G.at(G.k0 + TN_BL * 0.55), 44, 0.3 * Math.min(1, p.hot)); if (p.el > 0.3) put({ x: G.lean, y: G.sR.y + 12 }, 46, 0.28 * p.el); },
  draw(p, st, o = {}) {
    const G = tnRig(p), el = clamp(p.el, 0, 1.1), t = p.T, farFront = p.two > 0.5 || p.lHx > 4, back = G.u.x < -0.25 && p.kn < 0.5; prBegin(-130, -178, 130, 16);
    const bk = { x: G.lean * 0.9 - 8, y: G.hipY - 2 }; if (p.pl < 0.5) tnPole(bk, 262 + G.lean * 0.5, 66, p); const inHand = () => { if (p.pl >= 0.5 && p.pl < 1.5) { const q = castAt(G.handL, p.pq)(-34); tnPole(q, p.pq, 66, p); } };
    if (p.pl >= 1.5) tnPole({ x: 33, y: 2 }, 277, 62, p);
    if (back) tnSword(G, p, t); if (!farFront) { inHand(); tnArm(G.sL, G.elL, G.handL, p, true, el); } tnPauldron(tnOff(G.sL, 1, -2), p, true, el, 0.2);
    tnLeg(G.back, p, true, el); tnLeg(G.front, p, false, el); tnBody(G, p, el); tnHelm(G, p, el);
    if (farFront) { inHand(); tnArm(G.sL, G.elL, G.handL, p, true, el); } if (!back) tnSword(G, p, t);
    tnArm(G.sR, G.elR, G.hand, p, false, el); tnPauldron(tnOff(G.sR, 0, -2), p, false, el, clamp((G.elR.y - G.sR.y) / -14, -0.2, 1) * -0.6); sprKeep(st, true, o.tint, '#a8dcff');
  },
};
smoothArt(ART.thknight, { lag: { cl: 0.14 }, hold: { lean: 0.6, drop: 0.5, tip: 1.4 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.thknight = { slant: 0, line: '#0a0807', drop: '#3a1c0e', fill: ['#ffffff', '#e2e6e6', '#c2ced2', '#cf9a62', '#a0622f'] };
