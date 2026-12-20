'use strict';
// Looks for the three beasts of area 3, act 1 (plan 54): gm* the Glowmaw, gl* the Glutton (a Glowmaw that has eaten for
// years, so its A, B and C are the same animals grown), lt* the Lamp-tail. k is at rest, k + 's' is in the middle of a move.

const GM_T = a3Tones(['#060509', '#0f0c14', '#1c1722', '#2e2734', '#494050', '#73677a']);
const GM_R = { hide: ['#08070b', '#16121c', '#2c2532', '#6c6072'], hideF: ['#050407', '#0d0a11', '#1a151f', '#352e3a'], claw: ['#2c2422', '#6a5c50', '#a89880', '#e0d4bc'], gum: ['#2a0808', '#6a1c14', '#b04828', '#ffa860'], tongue: ['#5a140c', '#a83018', '#f07030', '#ffc880'] };
// a thin leg: hip, knee, ankle, toe points, and n claws
function gmLeg(P, r, R, far, n = 3) {
  const T = far ? GM_T.slice(0, 4) : GM_T; a3Limb(a3P(P), r, a3Fur(T, 1.4, far ? 3 : 5, 7, 1.5)); const e = P[P.length - 1];
  for (let i = 0; i < n; i++) { const t = { x: e[0] + r[r.length - 1] + 1.6 + (i - 1) * 2.4, y: e[1] + 1.2 }; prPart(); prCap({ x: e[0], y: e[1] }, t, r[r.length - 1] * 0.8, 1.1, far ? R.hideF : R.hide); prPart(); prNoRim(); prLine(t, rbOff(t, 1.6 + r[0] * 0.14, 0.8), R.claw.m); prDot(rbOff(t, 0.6, -0.4), R.claw.l); }
}
// jaws: hinge h, upper jaw along up, lower along lo, length l, t how thick. Lit inside
function gmJaws(h, up, lo, l, t, R, o = {}) {
  const U = castAt(h, up), D = castAt(h, lo), gap = Math.abs(lo - up) > 12;
  if (gap) { prPart(); prNoRim(); const A = [U(1), U(l * 0.5), U(l * 0.88), D(l * 0.84), D(l * 0.5), D(1)]; prPoly(A, R.gum, 0.5); for (let k = 0; k < l * 0.6; k += 1) for (let s = 0; s <= 1; s += 0.06) { const q = rbMix(U(k), D(k), s), v = (o.hot || 0.5) * (1 - k / l * 1.3) * 4.4 - Math.abs(s - 0.5) * 2; if (v > 0.6) prLine(q, q, A3_G[clamp(Math.floor(v), 0, 4)], true); } }
  if (o.tongue && gap) { const m = (up + lo) / 2 + 6, P = rbCurve(castAt(h, m)(3), m, 8, l * o.tongue / 7, 0.25, 10, 1); prPart(); prChain(P, P.map((_, i) => 2.2 - i * 0.2), R.tongue); }
  a3Limb([D(-1, 0), D(l * 0.5, t * 0.16), D(l * 0.94, -0.5)], [t * 0.5, t * 0.36, t * 0.2], a3Fur(GM_T, lo * D2R, 8, 6, 1.4));
  a3Teeth(D(l * 0.3, -t * 0.22), D(l * 0.95, -t * 0.2), o.n || 6, o.tl || 3.6, -1);
  a3Limb([U(-2, 0), U(l * 0.3, -t * 0.2), U(l * 0.66, -t * 0.08), U(l, 0.5)], [t * 0.68, t * 0.62, t * 0.42, t * 0.28], a3Fur(GM_T, up * D2R, 6, 6, 1.4));
  a3Teeth(U(l * 0.26, t * 0.36), U(l * 0.98, t * 0.26), o.n || 7, o.tl || 3.8, 1);
  // a slit of an eye, far back, and a nostril
  const e = U(l * 0.16, -t * 0.28); prPart(); prNoRim(); prLine(e, U(l * 0.36, -t * 0.12), A3_G[3]); prDot(U(l * 0.3, -t * 0.16), A3_G[4]); prLine(U(l * 0.1, -t * 0.46), U(l * 0.4, -t * 0.26), GM_T[0]); prDot(U(l * 0.93, -t * 0.1), GM_T[0]);
  return { U, D };
}
const GMK = () => ({ hip: 20, pal: {}, ramps: GM_R });

// ================================================================ GLOWMAW A: the Rib Hound
// A starved hound as tall as Ash's shoulder. All legs, neck and jaw; its side has worn thin enough to see in.
a3Look('gmA', 'Rib Hound', GMK(), { idle: {}, act: { go: 1 } }, { tall: 58, hitY: 26, face: { x: 30, y: -44 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, up = a ? 11 : 0;
  // the tail: a long thin whip with a tuft
  { const P = rbCurve({ x: -27, y: -36 - up }, a ? 196 : 152, 12, 3.6, a ? 0.1 : 0.45, 12, 0.4); a3Limb(P, P.map((_, i) => 2.4 - i * 0.13), a3Fur(GM_T, 2.6, 2, 6, 1.2)); const e = P[11]; a3Quills([[e.x, e.y, 200, 8, 1.4], [e.x, e.y, 170, 9, 1.4], [e.x, e.y, 225, 6, 1.3]], R.hide); }
  if (a) { gmLeg([[-22, -44], [-30, -30], [-44, -24], [-52, -14]], [5, 3, 1.9, 1.6], R, 1); gmLeg([[12, -44], [24, -34], [36, -34], [44, -27]], [4.4, 2.6, 1.8, 1.6], R, 1); }
  else { gmLeg([[-17, -32], [-11, -20], [-19, -11], [-14, -2]], [5, 3, 1.9, 1.7], R, 1); gmLeg([[13, -30], [11, -18], [17, -10], [16, -2]], [4, 2.5, 1.8, 1.7], R, 1); }
  a3Quills(Array.from({ length: 13 }, (_, i) => { const k = i / 12; return [lerp(-24, 22, k), lerp(-40, -45, k) - up + Math.sin(k * 3.1) * -3 + (a ? lerp(3, -5, k) : 0), 205 - k * 22 + (i % 3) * 6, 7 + 6 * Math.sin(k * 3.14) + (i % 2) * 2.5, 1.5]; }), R.hide);
  const y = -up;
  ehMass([[6, -32 + y, 18, 13.5, 11, a ? -10 : 6], [-11, -35 + y, 14, 7.6, 8, -4], [-23, -35 + y, 10, 9.5, 9], [18, -36 + y, 9, 10, 9]], a3Fur(GM_T, (x, v) => Math.PI - 0.25 + (v + 34) * 0.03, 4, 8, 1.6));
  a3Ribs({ x: 3, y: -30 + y }, 15.5, 9.4, a ? -10 : 5, 5, a ? 5 : 2, a ? 0.9 : 0.25, GM_T);
  a3Limb(a3P(a ? [[18, -48], [28, -54], [38, -54]] : [[18, -39], [25, -47], [32, -49]]), [7.5, 5.6, 5], a3Fur(GM_T, -0.7, 9, 7, 1.5));
  a3Quills((a ? [[20, -55, 200], [26, -59, 205], [32, -60, 212]] : [[17, -47, 190], [22, -52, 205], [28, -55, 218]]).map(([x, v, d], i) => [x, v, d, 10 + i, 1.7]), R.hide);
  if (a) gmJaws({ x: 39, y: -53 }, -24, 30, 25, 9.6, R, { hot: 1, tongue: 0.85, n: 7, tl: 4.4 }); else gmJaws({ x: 33, y: -49 }, 14, 24, 23, 8.6, R, { hot: 0.5, n: 7 });
  a3Quills(a ? [[37, -59, 205, 11, 1.6], [34, -58, 220, 9, 1.5]] : [[30, -54, 225, 10, 1.6], [33, -55, 248, 8, 1.4]], R.hideF);
  if (a) { gmLeg([[-22, -46], [-18, -32], [-32, -24], [-40, -12]], [6.4, 3.6, 2.1, 1.8], R); gmLeg([[16, -46], [30, -40], [42, -44], [51, -38]], [5.2, 3, 2, 1.8], R); a3Sparks({ x: 62, y: -46 }, 12, 26, 24, 3); }
  else { gmLeg([[-23, -35], [-17, -21], [-27, -12], [-22, -2]], [6.6, 3.6, 2.1, 1.8], R); gmLeg([[17, -33], [14, -19], [22, -10], [21, -2]], [5.2, 2.9, 2, 1.8], R); a3Sparks({ x: 4, y: -40 }, 5, 20, 16, 5); }
});

// ================================================================ GLOWMAW B: the Wader
// Two long legs that bend backward, a lean egg of a body, and a head that is nearly all bill, with a pouch to carry embers in.
a3Look('gmB', 'The Wader', GMK(), { idle: {}, act: { go: 1 } }, { tall: 84, hitY: 34, face: { x: 18, y: -72 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, bx = a ? -5 : -3, by = a ? -42 : -46;
  a3Quills([[bx - 15, by - 2, 170, 16, 2.2], [bx - 14, by + 4, 158, 19, 2.2], [bx - 12, by + 8, 148, 15, 2]], R.hideF);
  gmLeg(a ? [[-8, -36], [-18, -24], [-11, -3]] : [[-5, -36], [-14, -22], [-9, -3]], [6, 2.4, 1.7], R, 1, 3);
  ehMass([[bx, by, 13.5, 17, 11, a ? 30 : 14], [bx - 8, by + 4, 10, 11, 9, 20]], a3Fur(GM_T, 1.9, 4, 8, 1.6));
  a3Ribs({ x: bx + 3, y: by + 3 }, 11, 9.4, a ? 70 : 62, 4, a ? 4 : 1, a ? 0.9 : 0.25, GM_T);
  a3Quills(Array.from({ length: 8 }, (_, i) => [bx - 12 + i * 1.6, by - 5 - i * 2, 200 + i * 5, 9 + (i % 3) * 3, 1.5]), R.hide);
  // the neck: an S, then the bill
  const N = a ? a3P([[2, -56], [12, -66], [24, -64], [31, -54]]) : a3P([[2, -59], [-3, -69], [3, -79], [13, -79]]);
  a3Limb(N, [6, 4.4, 4, 5], a3Fur(GM_T, a ? 0.3 : -1.3, 9, 7, 1.4));
  a3Quills(a ? [[10, -69, 220, 9, 1.4], [18, -68, 235, 10, 1.4], [26, -63, 250, 12, 1.5]] : [[-4, -72, 190, 10, 1.4], [0, -80, 205, 12, 1.5], [7, -84, 215, 15, 1.6], [11, -84, 235, 11, 1.4]], R.hide);
  if (a) {          // Gulp: down on it, the pouch dragged wide
    const h = { x: 32, y: -52 }, P = a3P([[34, -46], [36, -26], [48, -12], [62, -16], [69, -26], [52, -36]]); prPart(); prPoly(P, R.gum, 0.9); a3Belly({ x: 50, y: -24 }, 14, 11, 1, [[0, 0.1, 3], [0.5, -0.2, 2]], PK('#5c1e0c'));
    gmJaws(h, 4, 38, 42, 9, R, { hot: 1, n: 10, tl: 3.6 }); a3Ember({ x: 80, y: -33 }, 3); for (let i = 0; i < 4; i++) rbSpeck({ x: 85 + i * 4, y: -36 - i * 3 }, A3_G[3 - (i > 1 ? 1 : 0)], i < 1 ? 1 : 0);
  } else {
    const h = { x: 14, y: -79 }; a3Belly({ x: 24, y: -69 }, 10, 8, 0.62, [[0.1, 0.1, 2]], PK('#5c1e0c')); gmJaws(h, 20, 27, 36, 8.4, R, { hot: 0.6, n: 10, tl: 2.8 });
  }
  // small folded arms, all claw
  for (const [P, f] of a ? [[[[4, -44], [13, -38], [20, -44]], 0]] : [[[[5, -50], [13, -43], [17, -48]], 0]]) { a3Limb(a3P(P), [2.6, 1.8, 1.5], a3Fur(GM_T, 0.5, 3, 5, 1.2)); const e = P[2]; for (const d of [-70, -30, 10]) { const u = castAt({ x: e[0], y: e[1] }, d); prPart(); prCap(u(0), u(6), 1, 0.4, R.claw); } }
  gmLeg(a ? [[-3, -34], [-9, -18], [12, -3]] : [[2, -36], [-6, -20], [4, -3]], [7, 2.8, 2], R, 0, 3);
});

// ================================================================ GLOWMAW C: the Stair Newt
// Long and low, with a row of windows down its side and a jaw that comes off its hinge.
a3Look('gmC', 'The Stair Newt', GMK(), { idle: {}, act: { go: 1 } }, { tall: 46, hitY: 18, face: { x: 46, y: -22 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, S = a ? [[-60, -8], [-52, -14], [-40, -11], [-26, -11], [-10, -13], [4, -20], [14, -33], [20, -46]] : [[-64, -26], [-58, -12], [-44, -9], [-28, -13], [-10, -15], [10, -14], [26, -17], [38, -22]], r = [2, 3.6, 6.4, 9, 10.4, 10.2, 8.6, 7.6];
  { const P = rbCurve({ x: S[0][0], y: S[0][1] }, a ? 190 : 250, 9, 3.2, a ? 0 : -0.9, 14, 0.6); a3Limb(P, P.map((_, i) => 2.2 - i * 0.2), a3Fur(GM_T, 3, 2, 6, 1.2)); a3Quills([[P[8].x, P[8].y, a ? 200 : 300, 7, 1.6], [P[8].x, P[8].y, a ? 170 : 340, 7, 1.5]], R.hide); }
  gmLeg(a ? [[-28, -11], [-34, -7], [-30, -1]] : [[-30, -11], [-22, -8], [-26, -1]], [4, 2.8, 1.8], R, 1, 4); gmLeg(a ? [[12, -28], [26, -24], [33, -30]] : [[20, -14], [30, -10], [27, -1]], [3.6, 2.6, 1.8], R, 1, 4);
  // a frill of quills all down its back
  const at = k => { const q = k * 7, i = Math.min(6, Math.floor(q)); return rbMix({ x: S[i][0], y: S[i][1] }, { x: S[i + 1][0], y: S[i + 1][1] }, q - i); }, rr = k => { const q = k * 7, i = Math.min(6, Math.floor(q)); return lerp(r[i], r[i + 1], q - i); };
  a3Quills(Array.from({ length: 19 }, (_, i) => { const k = 0.12 + i / 18 * 0.86, q = at(k), b = at(Math.min(1, k + 0.04)), d = Math.atan2(b.y - q.y, b.x - q.x) / D2R; const u = castAt(q, d)(0, -rr(k) + 1); return [u.x, u.y, d + 215 + (i % 3) * 8, 6 + (i % 2) * 3 + 3 * Math.sin(k * 3), 1.4]; }), R.hide);
  a3Limb(a3P(S), r, a3Skin(GM_T, 5, 0.12));
  for (let i = 0; i < 6; i++) { const k = 0.3 + i * 0.112, q = at(k), b = at(k + 0.03), d = Math.atan2(b.y - q.y, b.x - q.x) / D2R, on = a || i > 3; a3Ribs(castAt(q, d)(0, 1), 3.5, 5.6 - Math.abs(i - 2.5) * 0.5, d, 1, on ? 1 : 0, on ? 1 : 0.18, GM_T); }
  if (a) { gmJaws({ x: 21, y: -48 }, -62, 34, 27, 10, R, { hot: 1.1, tongue: 1.1, n: 9, tl: 4.2 }); for (const s of [[16, -54, 190], [15, -48, 175], [19, -59, 210]]) a3Quills([[s[0], s[1], s[2], 11, 1.9]], R.gum); for (let i = 0; i < 26; i++) { const k = i / 25; a3Ember({ x: 33 + k * 40, y: -58 - k * 14 + Math.sin(i * 1.7) * (1 + k * 5) }, i < 10 ? 3 : i < 19 ? 2 : 1); } a3Sparks({ x: 66, y: -58 }, 16, 34, 34, 6); }
  else { gmJaws({ x: 38, y: -22 }, 4, 13, 25, 10.5, R, { hot: 0.5, n: 10, tl: 2.8 }); for (const s of [[34, -28, 205], [32, -23, 182], [33, -18, 160]]) a3Quills([[s[0], s[1], s[2], 9, 1.8]], R.gum); }
  gmLeg(a ? [[-38, -9], [-46, -6], [-42, -1]] : [[-38, -9], [-47, -8], [-43, -1]], [4.8, 3, 2], R, 0, 4); gmLeg(a ? [[8, -24], [17, -14], [26, -17]] : [[10, -11], [3, -8], [8, -1]], [4.8, 3, 2], R, 0, 4);
});

// ================================================================ GLUTTON A: the Old Hound
// The Rib Hound after years of eating. It can't stand up any more. It drags itself along by its front paws.
const GL_E = [[-0.5, 0.1, 3], [-0.1, 0.45, 3.4], [0.25, 0, 3], [0.55, 0.35, 2.6], [-0.3, -0.35, 2.4], [0.1, -0.5, 2.2], [0.6, -0.2, 2.2]];
a3Look('glA', 'The Old Hound', GMK(), { idle: {}, act: { go: 1 } }, { tall: 92, hitY: 36, face: { x: 56, y: -62 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, u = a ? -8 : 0;
  gmLeg([[-44, -24], [-62, -16], [-70, -4]], [9, 6, 4], R, 1, 4); gmLeg([[38, -26], [60, -18], [72, -3]], [9, 6, 4], R, 1, 4);
  a3Quills(Array.from({ length: 22 }, (_, i) => { const k = i / 21, t = (178 - k * 118) * D2R; return [-6 + Math.cos(t) * 58, -38 + u - Math.sin(t) * 42, 208 - k * 46 + (i % 3) * 7, 15 + (i % 2) * 6 + 5 * Math.sin(k * 3), 2.6]; }), R.hide);
  ehMass([[-6, -40 + u, 62, 42, 30, -3], [-42, -28, 26, 26, 20], [34, -46 + u, 26, 30, 22]], a3Fur(GM_T, (x, y) => Math.PI - 0.5 + (y + 40) * 0.02 - x * 0.006, 4, 12, 2.2));
  a3Belly({ x: -2, y: -27 + u * 0.4 }, 45, 24 - u * 0.5, a ? 1.35 : 0.85, a ? GL_E.slice(0, 4) : GL_E, PK('#5c1e0c'));
  // the folds of hide that still hold the belly in, like old ribs
  for (const x of [-30, -12, 7, 25]) { const P = a3P([[x * 1.1 - 2, -52 + u], [x * 1.28, -36 + u], [x * 1.22, -16], [x, -5]]); prPart(); prNoRim(); prChain(P, [2.6, 2, 1.7, 2.4], R.hide); ehLine(P, R.hide.l, true); }
  a3Limb(a3P(a ? [[34, -58], [50, -74], [60, -76]] : [[36, -54], [50, -60], [58, -58]]), [17, 13, 10], a3Fur(GM_T, -0.5, 9, 9, 2));
  a3Quills((a ? [[34, -78, 205], [43, -85, 215], [52, -88, 228], [26, -72, 196]] : [[34, -70, 200], [43, -73, 214], [52, -72, 230], [26, -66, 190]]).map(([x, y, d], i) => [x, y, d, 18 + (i % 2) * 4, 2.6]), R.hide);
  if (a) { gmJaws({ x: 60, y: -75 }, -34, 34, 41, 17, R, { hot: 1.2, tongue: 0.9, n: 9, tl: 7 }); ehFire({ x: 94, y: -76 }, 8, 26, 4, 18); a3Sparks({ x: 104, y: -78 }, 18, 50, 50, 6); } else { gmJaws({ x: 58, y: -59 }, 6, 22, 38, 15, R, { hot: 0.8, n: 9, tl: 5.4 }); for (let i = 0; i < 5; i++) rbSpeck({ x: 90, y: -44 + i * 5 }, A3_G[3 - (i >> 1)], i === 4 ? 1 : 0); }
  gmLeg([[-34, -20], [-52, -12], [-60, -2]], [12, 7, 4.6], R, 0, 4); gmLeg(a ? [[32, -34], [58, -30], [76, -8]] : [[30, -28], [50, -18], [66, -2]], [12, 7.4, 5], R, 0, 4);
});

// ================================================================ GLUTTON B: the Sitter
// The Wader, sat down for good: legs stuck out in front, the pouch grown into a second belly, hands folded on top.
a3Look('glB', 'The Sitter', GMK(), { idle: {}, act: { go: 1 } }, { tall: 112, hitY: 44, face: { x: 12, y: -92 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, L = a ? -8 : 0;
  a3Quills([[-38, -20, 172, 22, 3], [-40, -12, 180, 26, 3], [-36, -28, 190, 18, 2.8]], R.hideF);
  gmLeg([[10, -14], [40, -22], [60, -6]], [9, 5, 4], R, 1, 3); for (const d of [-60, -30, 0]) { const u = castAt({ x: 61, y: -8 }, d); prPart(); prCap(u(0), u(9), 1.8, 0.7, R.claw); }
  a3Quills(Array.from({ length: 14 }, (_, i) => { const k = i / 13; return [lerp(-40, -14, Math.pow(k, 1.5)) + L * k, lerp(-26, -94, k), 190 + k * 26 + (i % 3) * 6, 14 + (i % 2) * 6, 2.4]; }), R.hide);
  ehMass([[-4, -36, 42, 37, 28], [-10 + L * 0.5, -66, 28, 28, 22], [-6 + L, -86, 18, 16, 14]], a3Fur(GM_T, (x, y) => 1.9 + x * 0.012, 4, 12, 2.2));
  a3Belly({ x: 8, y: -34 }, 33, 31 + a * 2, a ? 1.4 : 0.9, GL_E.concat([[-0.6, -0.25, 2], [0.35, 0.65, 2.4]]).slice(0, a ? 5 : 9), PK('#5c1e0c'));
  for (const y of [-52, -36, -20]) { const w = 33 * Math.sqrt(1 - ((y + 34) / 32) ** 2), P = a3Hang({ x: 8 - w, y: y - 2 }, { x: 8 + w, y: y - 2 }, 6, 10); prPart(); prNoRim(); prChain(P, P.map((_, i) => 1.5 + 0.9 * Math.abs(i - 5) / 5), R.hide); }
  const h = { x: 4 + L, y: -92 };
  if (a) { gmJaws(h, -52, 18, 44, 15, R, { hot: 1.3, n: 11, tl: 6 }); a3Ember({ x: 62, y: -120 }, 6); for (let i = 0; i < 9; i++) rbSpeck({ x: 54 - i * 4, y: -116 + i * 3 + (i % 2) * 3 }, A3_G[i < 3 ? 3 : 2], i < 3 ? 1 : 0); a3Sparks({ x: 62, y: -112 }, 12, 40, 30, 4); }
  else { a3Belly({ x: 25, y: -76 }, 20, 13, 0.75, [[0.2, 0.1, 2.4], [-0.4, 0, 2]], PK('#5c1e0c')); gmJaws(h, 14, 21, 48, 14, R, { hot: 0.7, n: 12, tl: 4.6 }); }
  a3Quills([[-4 + L, -104, 215, 22, 2.4], [2 + L, -106, 232, 20, 2.2], [-10 + L, -98, 198, 18, 2.2]], R.hide);
  // the hands, small, laid on the belly
  for (const [P, f] of a ? [[[[-18, -66], [-2, -44], [16, -40]], 0], [[[6, -70], [26, -56], [34, -62]], 0]] : [[[[-20, -64], [-8, -48], [10, -46]], 0], [[[8, -66], [26, -54], [22, -46]], 0]]) { a3Limb(a3P(P), [6, 3.4, 2.8], a3Fur(GM_T, 1, 3, 7, 1.6)); const e = P[2]; for (const d of [-15, 15, 45]) { const u = castAt({ x: e[0], y: e[1] }, d); prPart(); prCap(u(0), u(8), 1.4, 0.5, R.claw); } }
  gmLeg([[-6, -12], [26, -16], [46, -4]], [12, 7, 5], R, 0, 3); for (const d of [-70, -35, 0]) { const u = castAt({ x: 47, y: -6 }, d); prPart(); prCap(u(0), u(11), 2, 0.8, R.claw); }
});

// ================================================================ GLUTTON C: the Coil
// The Stair Newt grown as long as the stair is wide. It sleeps in a heap round what it ate, and rolls as a wheel.
a3Look('glC', 'The Coil', GMK(), { idle: {}, act: { go: 1 } }, { tall: 92, hitY: 38, face: { x: 44, y: -66 }, rim: '#b8a0c0' }, (p, R) => {
  const a = p.go || 0, paint = a3Skin(GM_T, 5, 0.12);
  const win = (q, d, s, on) => a3Ribs(q, 5.6 * s, 8.6 * s, d, 1, on ? 1 : 0, on ? 1 : 0.2, GM_T);
  if (a) {          // Roll Over: the whole of it bent into a wheel, tail in its teeth
    const c = { x: 0, y: -47 }, r0 = 33, A = k => ({ x: c.x + Math.cos(k) * r0, y: c.y + Math.sin(k) * r0 });
    a3Quills(Array.from({ length: 34 }, (_, i) => { const t = i / 34 * 360; const u = castAt(c, t)(r0 + 10); return [u.x, Math.min(-4, u.y), t - 62 + (i % 3) * 8, 12 + (i % 2) * 5, 2.2]; }), R.hide);
    const P = Array.from({ length: 33 }, (_, i) => A(i / 32 * TAU)); a3Limb(P, P.map(() => 13.4), paint);
    for (let i = 0; i < 11; i++) { const t = i / 11 * 360 + 12; win(A(t * D2R), t + 90, 0.98, true); }
    gmJaws(castAt(c, -62)(r0 + 4), 20, 62, 25, 15, R, { hot: 1.2, n: 8, tl: 5 });
    rbArc(c, 49, 60, 120, 250, (r, t) => ((1 - r) * 1.2 + t * 0.6 > 0.9 + 0.3 * ((Math.round(t * 40) * 7) % 5) / 5 ? A3_G[r < 0.3 ? 4 : r < 0.6 ? 3 : 2] : 0)); a3Sparks({ x: -50, y: -2 }, 22, 60, 34, 7);
    return;
  }
  a3Limb(rbCurve({ x: -46, y: -12 }, 170, 12, 3.8, -0.3, 8, 0.6), Array.from({ length: 12 }, (_, i) => 7 - i * 0.5), paint);
  // three turns of it, heaped, each with its windows lit
  for (const [x, y, w, r, n, s] of [[0, -14, 46, 15, 7, 1], [2, -37, 35, 13.4, 5, 0.9], [-2, -57, 23, 11, 3, 0.8]]) {
    a3Quills(Array.from({ length: Math.round(w / 4) }, (_, i, N) => { const k = i / (Math.round(w / 4) - 1); return [x - w + k * w * 2, y - r * 0.8 - Math.sin(k * 3.14) * 2, 214 - k * 20 + (i % 3) * 8, 10 + (i % 2) * 4, 2.1]; }), R.hide);
    const P = a3Hang({ x: x - w, y }, { x: x + w, y: y + 1 }, 2, 14); a3Limb(P, P.map((_, i) => r - Math.abs(i - 7) * 0.22), paint);
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; win({ x: x - w + 4 + k * (w * 2 - 8), y: y + 1 + Math.sin(k * 3.14) * 2 }, 0, s, (i + n) % 3 !== 1); }
  }
  a3Limb(a3P([[4, -60], [20, -72], [34, -70]]), [11, 10.5, 10], paint);
  a3Quills([[8, -76, 200, 14, 2.2], [17, -81, 214, 16, 2.3], [27, -81, 230, 14, 2.2]], R.hide);
  for (const s of [[30, -78, 210], [27, -70, 186], [29, -62, 160]]) a3Quills([[s[0], s[1], s[2], 15, 2.7]], R.gum);
  gmJaws({ x: 36, y: -70 }, 5, 17, 40, 16, R, { hot: 0.8, n: 12, tl: 4.6 });
  gmLeg([[-30, -16], [-44, -8], [-40, -1]], [7, 4.6, 3], R, 0, 4); gmLeg([[30, -14], [46, -10], [44, -1]], [7, 4.6, 3], R, 0, 4);
});

// ================================================================ the Lamp-tail's lamp: a bulb of light on the end of its tail. lit 0..1
function ltLamp(p, r, lit, R, cage) {
  prPart(); prNoRim(); prEll(p, r, r * 1.08, lit > 0.5 ? R.lamp : R.dark);
  if (lit > 0.5) { prEll(rbOff(p, 0, 0.4), r * 0.55, r * 0.6, { d: R.lamp.h, m: R.lamp.h, l: R.lamp.h, h: R.lamp.h, sep: R.lamp.l }); for (let i = 0; i < 10; i++) { const u = castAt(p, i * 36 + 9); rbSpeck(u(r + 3 + (i % 2) * 2), R.lamp[i % 2 ? 'm' : 'l']); } } else prDot(rbOff(p, -r * 0.4, -r * 0.4), R.dark.h);
  if (cage) { for (const s of [-1, 0, 1]) { const t = rbOff(p, 0, -r - 1), q = rbOff(p, s * (r + 1), 0), b = rbOff(p, 0, r + 1); prPart(); prNoRim(); prLine(t, q, R[cage].m); prLine(q, b, R[cage].m); } prPart(); prCap(rbOff(p, -2, -r - 2), rbOff(p, 2, -r - 2), 1, 1, R[cage]); }
}

// ================================================================ LAMP-TAIL A: the Cloud Ray
// A wide flat glider, dark above and pale below, that lies on the warm air. The tail is three times its length.
a3Look('ltA', 'The Cloud Ray', { pal: {}, ramps: { top: ['#080c18', '#16203a', '#2a3c60', '#7c9cc8'], under: ['#4c5c78', '#8ca0bc', '#ccdcec', '#ffffff'], tail: ['#080c18', '#1a2644', '#34486c', '#8cacd4'], lamp: ['#e08020', '#ffc04c', '#ffe890', '#fffce8'], dark: ['#1c120c', '#3a281c', '#5c4430', '#a08060'], eye: ['#a85010', '#ffb040', '#fff0b0', '#ffffff'] } },
{ idle: { air: 40 }, act: { air: 26, go: 1 } }, { tall: 84, hitY: 46, face: { x: 22, y: -48 }, rim: '#c8e0ff' }, (p, R) => {
  const a = p.go || 0, c = { x: 0, y: a ? -44 : -56 }, T = a3Tones(['#080b16', '#101930', '#1c2a4a', '#2e4268', '#4c6490', '#8cacd8']), u = castAt(c, a ? 27 : -6);
  const tail = a ? rbCurve(u(-18), 207, 17, 4.4, -0.16, 5, 0.4) : rbCurve(u(-18), 170, 17, 4, 0.62, 15, 0.2); a3Limb(tail, tail.map((_, i) => 3 - i * 0.12), a3Skin(T, 3)); ltLamp(rbOff(tail[16], a ? -3 : 0, a ? -2 : 5), 5.4, 1, R);
  // the far wing, then the body, then the near wing over it
  const fin = (P, W, pale) => { prPart(); prPoly(P, W, 0.9); prStrokes(W, (x, y) => Math.atan2(y - c.y, x - c.x), { len: 8, wid: 1, seed: 4, clump: 0.2 }); };
  if (a) { fin([u(16, -3), u(4, -12), u(-18, -32), u(-30, -34), u(-22, -18), u(-24, -8), u(-8, 0)], R.top); } else fin([u(17, -4), u(10, -18), u(-4, -42), u(-16, -50), u(-12, -32), u(-18, -22), u(-14, -10), u(-18, -2)], R.top);
  ehMass([[u(4).x, u(4).y, 21, 8.6, 9, a ? 27 : -6], [u(-8).x, u(-8).y, 15, 6, 6, a ? 27 : -6]], (x, y, l, e) => { const q = (y - c.y) - (x - c.x) * (a ? 0.5 : -0.1); return q > 3.6 ? [R.under.d, R.under.m, R.under.l][clamp(Math.round(l * 2.6), 0, 2)] : a3Skin(T, 5, 0.1)(x, y, l); });
  if (a) fin([u(14, 4), u(2, 10), u(-20, 26), u(-36, 26), u(-24, 14), u(-28, 6), u(-8, 1)], R.top); else fin([u(15, 3), u(10, 14), u(1, 30), u(-10, 42), u(-9, 28), u(-17, 22), u(-13, 11), u(-17, 2)], R.top);
  for (const k of [0, 1, 2]) prLine(u(9 - k * 4, 5 + k), u(a ? -14 - k * 4 : -4 - k * 2, a ? 18 - k * 2 : 28 - k * 4), R.top.l, true);
  // two horns that guide the air into its mouth, gills, the eye
  for (const s of [-1, 1]) { const q = rbCurve(u(22, s * 4), (a ? 27 : -6) + s * 14, 5, 2.8, 0, 0, 0); prPart(); prChain(q, [2.4, 2.2, 1.9, 1.5, 0.8], R.top); }
  prPart(); prNoRim(); prLine(u(23, -3), u(23, 4), PK('#04060c')); prEll(u(16, -3.4), 2, 1.8, R.eye); for (const k of [2, 5, 8]) prLine(u(k + 2, 4), u(k, 7), PK('#1c2a4a'));
  if (a) for (const [k, s] of [[-30, -38], [-40, 0], [-36, 32]]) for (let i = 0; i < 12; i++) rbSpeck(u(k - i * 2.4, s), i % 4 < 3 ? R.under[i < 5 ? 'l' : 'm'] : 0 || R.under.d);
});

// ================================================================ LAMP-TAIL B: the Wick Swallow
// A black and gold bird of the stair, all wing, with two tail streamers that twist into one wick.
a3Look('ltB', 'The Wick Swallow', { pal: {}, ramps: { wing: ['#08080e', '#181826', '#2e3048', '#8890b8'], cov: ['#0c0c14', '#24243a', '#444868', '#a8b0d8'], belly: ['#6a3410', '#c8741c', '#f8b44c', '#fff0b8'], beak: ['#2c1808', '#7a4810', '#d89028', '#ffe490'], lamp: ['#e08020', '#ffc04c', '#ffe890', '#fffce8'], dark: ['#1c120c', '#3a281c', '#5c4430', '#a08060'], iron: ['#0c0c12', '#2a2a38', '#54566c', '#a8acc4'] } },
{ idle: { air: 40 }, act: { air: 26, go: 1 } }, { tall: 92, hitY: 46, face: { x: 18, y: -54 }, rim: '#ffe0a8' }, (p, R) => {
  const a = p.go || 0, c = { x: 0, y: a ? -44 : -52 }, d = a ? 34 : -14, u = castAt(c, d), T = a3Tones(['#08080e', '#12121c', '#20212f', '#34364e', '#545878', '#98a0c8']);
  for (const s of [0, 1]) { const q = a ? rbCurve(u(-14, s * 3), 214, 15, 4.2, -0.12, 9, s * 3.1) : rbCurve(u(-14, s * 3), 166, 15, 3.9, 0.62, 18, s * 3.1); prPart(); prChain(q, q.map((_, i) => 2.2 - i * 0.1), R.cov); if (s) ltLamp(rbOff(q[14], a ? -3 : 0, a ? -2 : 6), 4.8, 1, R, 'iron'); }
  if (a) a3Wing([u(4, -5), u(2, -14), u(-12, -24)], 8, 196, 206, 17, 34, 2.6, R.wing, R.cov); else a3Wing([u(4, -5), u(8, -20), u(2, -34)], 9, 190, 248, 15, 32, 2.8, R.wing, R.cov);
  ehMass([[u(0).x, u(0).y, 16, 8, 8, d], [u(13, -1).x, u(13, -1).y, 8, 7.4, 7, d], [u(-10).x, u(-10).y, 9, 4.6, 5, d]], (x, y, l) => { const q = (y - c.y) * Math.cos(d * D2R) - (x - c.x) * Math.sin(d * D2R), k = (x - c.x) * Math.cos(d * D2R) + (y - c.y) * Math.sin(d * D2R); return q > 1.6 + hash2(x >> 1, 2, 3) * 2 && k < 17 ? [R.belly.d, R.belly.m, R.belly.l, R.belly.h][clamp(Math.round(l * 3.6), 0, 3)] : a3Fur(T, d * D2R + Math.PI, 4, 5, 1.3)(x, y, l); });
  // the mask, the eye, a hooked beak
  prPart(); prPoly([u(19, -3), u(27, 0.6), u(25.6, 3), u(19, 2.6)], R.beak, 0.8); prLine(u(19, 0.8), u(25, 1.4), R.beak.d, true); prPart(); prNoRim(); prEll(u(15, -2.6), 1.9, 1.9, R.belly); prDot(u(15.3, -2.6), PK('#060408')); a3Quills([[u(9, -7).x, u(9, -7).y, d + 200, 10, 1.5], [u(12, -7).x, u(12, -7).y, d + 212, 8, 1.4], [u(6, -7).x, u(6, -7).y, d + 192, 9, 1.4]], R.cov);
  if (a) a3Wing([u(2, 2), u(-2, 10), u(-18, 16)], 9, 206, 216, 18, 38, 2.8, R.wing, R.cov); else a3Wing([u(2, 0), u(8, -12), u(16, -30)], 10, 172, 300, 17, 36, 3, R.wing, R.cov);
  if (a) for (const s of [-18, 4, 24]) for (let i = 0; i < 14; i++) rbSpeck(u(-46 - i * 2.6, s), i % 5 < 4 ? R.belly[i < 6 ? 'h' : 'l'] : 0 || R.belly.m); else for (const [x, y] of [[-26, -30], [30, -24], [-8, -20]]) { const f = castAt({ x, y }, 20 + x); prPart(); prNoRim(); prPoly([f(-3), f(0, -1.2), f(4), f(0, 1.2)], R.wing); }
});

// ================================================================ LAMP-TAIL C: the Glass Eel
// Four small wings on a long clear body. You can see the light run down it to the tail before it dives.
a3Look('ltC', 'The Glass Eel', { pal: {}, ramps: { fin: ['#1c3c50', '#3c7c90', '#84d0d0', '#f0ffff'], finF: ['#142c3c', '#2c5c6c', '#5c9ca4', '#a8dce0'], bone: ['#3c6474', '#8cc0c8', '#d8f8f4', '#ffffff'], lamp: ['#e08020', '#ffc04c', '#ffe890', '#fffce8'], dark: ['#1c120c', '#3a281c', '#5c4430', '#a08060'], eye: ['#7a3808', '#ffa830', '#fff0b0', '#ffffff'] } },
{ idle: { air: 36 }, act: { air: 22, go: 1 } }, { tall: 92, hitY: 46, face: { x: 24, y: -66 }, rim: '#d8fffc' }, (p, R) => {
  const a = p.go || 0, T = a3Tones(['#0a1a24', '#143444', '#245868', '#408890', '#7cc8c8', '#dcfcf8']);
  const S = a ? Array.from({ length: 26 }, (_, i) => { const k = i / 25; return { x: 40 - k * 88, y: -24 - k * 44 - Math.sin(k * 7) * 7 * k }; }) : a3Smooth([[21, -72], [6, -73], [-9, -64], [-9, -48], [6, -38], [17, -27], [11, -13], [-8, -8], [-28, -11], [-42, -22], [-44, -34]], 4);
  const n = S.length, r = S.map((_, i) => { const k = i / (n - 1); return 1.5 + 5.6 * Math.pow(1 - k, 0.7) * Math.min(1, 0.55 + k * 5); });
  const wing = (i, ang, l, W) => { const b = S[i]; for (let k = 0; k < 7; k++) { const t = k / 6, u = castAt(b, ang + (t - 0.5) * 66), L = l * (0.62 + 0.42 * Math.sin((t * 0.75 + 0.2) * Math.PI)); prPart(); prNoRim(); prPoly([u(0, -1), u(L * 0.6, -2.4), u(L), u(L * 0.6, 2.2), u(0, 1)], W, 0.6); prLine(u(1), u(L - 1), W.h, true); } };
  const ws = a ? [[5, -150, 27], [10, -152, 21], [5, 150, 23], [10, 160, 18]] : [[7, -118, 28], [13, 196, 21], [8, -62, 25], [20, -14, 19]];
  wing(ws[0][0], ws[0][1], ws[0][2], R.finF); wing(ws[1][0], ws[1][1], ws[1][2], R.finF);
  ltLamp(rbOff(S[n - 1], a ? -4 : 0, a ? -2 : -5), 5, 1, R);
  // the body: glass, a spine and fine ribs inside, and beads of light going down to the lamp
  a3Limb(S, r, (x, y, l) => T[clamp(Math.round(l * 3.4 + (hash2(x, y, 5) < 0.07 ? 1 : 0)), 0, 5)]);
  for (let i = 2; i < n - 1; i++) { prLine(S[i], S[i + 1], R.bone.m, true); if (i % 2 === 0) { const b = S[Math.min(n - 1, i + 1)], L = Math.hypot(b.x - S[i].x, b.y - S[i].y) || 1, nx = -(b.y - S[i].y) / L, ny = (b.x - S[i].x) / L, w = r[i] * 0.72; prLine(rbOff(S[i], nx * w, ny * w), rbOff(S[i], -nx * w, -ny * w), R.bone.d, true); } }
  for (let i = a ? 3 : 6; i < n - 1; i += a ? 3 : 5) { const q = S[i], w = a ? 1.7 : 1.3; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) <= w) prLine(rbOff(q, x, y), rbOff(q, x, y), R.lamp[Math.hypot(x, y) < 0.8 ? 'h' : 'l'], true); }
  wing(ws[2][0], ws[2][1], ws[2][2], R.fin); wing(ws[3][0], ws[3][1], ws[3][2], R.fin);
  // the head: a long jaw of needles, a big round eye, two whiskers
  const h = castAt(S[0], a ? 24 : -8); for (const s of [-1, 1]) { const q = rbCurve(h(10, s * 2), (a ? 190 : 120) + s * 20, 9, 3, a ? 0 : 0.5, 12, s); prPart(); prNoRim(); prChain(q, q.map((_, i) => 0.9 - i * 0.05), R.bone); }
  a3Limb([h(-2), h(9, -1), h(18, 1)], [6.6, 5, 1.8], a3Skin(T, 8, 0.08)); a3Limb([h(2, 4), h(16, a ? 8 : 4.6)], [2.4, 1.2], a3Skin(T, 9, 0.08)); a3Teeth(h(7, 2.8), h(18, 2.6), 7, 2.4, 1); prPart(); prNoRim(); prEll(h(5.5, -2.4), 2.7, 2.7, R.eye); prEllHole(h(6, -2.4), 0.9); prDot(h(4.6, -3.6), PK('#ffffff'));
  if (a) a3Sparks({ x: -30, y: -50 }, 10, 60, 30, 8);
});
