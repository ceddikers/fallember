'use strict';
// First looks for the two new common enemies of area 2, act 1 (docs/plan/46-twelve-common-enemies.md, section 5). Not
// loaded by the game: tools/ashflats.html. Built on tools/roadboss-kit.js and the shared shapes of tools/emberhills-concept.js.
//  dmA · THE DOORMAN: a big stooped man wrapped in grey cloth, with the front door of his house, frame and all, on one arm.
//  srA · THE STRIDER: the last of the ash people's old herds. Very tall, thin legs, a long neck, a shaggy coat to its knees.
// k is at rest, k + 's' is in the middle of a move.

// paint a sheet hung between two upright edges A and B (each [x, top, bottom]), seen at an angle: fn(u across 0..1, v down
// 0..1, x, y) gives a packed colour, or 0 for nothing
function afSheet(A, B, fn, bow = 0) {
  const [x0, y0, x1, y1] = prBox(Math.min(A[0], B[0]) - 1, Math.min(A[1], B[1]) - 1 - bow, Math.max(A[0], B[0]) + 1, Math.max(A[2], B[2]) + 1 + bow); prPart();
  for (let x = x0; x <= x1; x++) { const u = (x + 0.5 + PR.ox - A[0]) / (B[0] - A[0]); if (u < 0 || u > 1) continue; const w = bow * 4 * u * (1 - u), t = lerp(A[1], B[1], u) - w, b = lerp(A[2], B[2], u) + w * 0.5;
    for (let y = y0; y <= y1; y++) { const v = (y + 0.5 + PR.oy - t) / (b - t); if (v < 0 || v > 1) continue; const c = fn(u, v, x + PR.ox, y + PR.oy), i = y * PR.SW + x; if (c) { PR.col[i] = c; PR.id[i] = PR.cur; } } }
}
const afTone = R => [R.d, R.m, R.l, R.h];
// break up the brightest tone of the part just drawn, so a lit side is worn cloth or hair and not a flat patch
function afMute(W, s, k = 0.62) { for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] === PR.cur && PR.col[i] === W.h && ehNz((x + PR.ox) / 2.2, (y + PR.oy) / 7, s) < k) PR.col[i] = W.l; } }

// ================================================================ THE DOORMAN
const DOORM = { hip: 34, sh: 34, pal: { k: '#0c0a0c', d: '#1c191c', D: '#343034', g: '#575156', G: '#857d80', L: '#b8aeac', e: '#060406', i: '#ffd27a', I: '#fff6d8', b: '#2a2020' }, ramps: {
  cloth: ['#131114', '#2c282c', '#504a4e', '#8b8284'], clothF: ['#0c0b0d', '#1c191c', '#343034', '#565052'], wrap: ['#1d1a1d', '#484246', '#7c7476', '#b8aeac'], under: ['#0b090a', '#191516', '#2c2526', '#473d3c'],
  oak: ['#120a07', '#2d1a10', '#54341f', '#8a5c38'], oakB: ['#0c0706', '#1c110c', '#352116', '#573a26'], iron: ['#08080b', '#1b1b21', '#383941', '#74757f'], brass: ['#5a3408', '#b87a18', '#ffc94a', '#fff6cc'], boot: ['#0a0707', '#1c1412', '#352721', '#5c463a'], hot: ['#7a1a04', '#d8480c', '#ff9430', '#ffe49a'],
} };
DOORM.head = rbPad(['................', '.....DDDDDd.....', '...DGGLLLGGDd...', '..DGLLLLGGGGDd..', '..gGGLGGGGDDDDd.', '.dDDgGGGgDDgGGd.', '.dGGDDDDDgGLLGD.', '.dgGGGgDgGGGGDk.', '.dDDggDkeeeeeek.', '.dgDDDkeeiIeeIk.', '.dGGgDDkeeeeeek.', '.dDgGGGDkDDDDkD.', '..dDDgGLGGDGGLG.', '..dgGDDDgGGGGDd.', '...dDGGgDDDgDd..', '....dddDGGgdd...']);
// one oak door. A, B: its hinge edge and its free edge, each [x, top, bottom]. back: we're looking at the inside of it
function dmDoor(A, B, R, o = {}) {
  const N = 5, O = o.back ? R.oakB : R.oak, T = afTone(O), H = afTone(R.hot), w = Math.abs(B[0] - A[0]);
  afSheet(A, B, (u, v, x, y) => {
    // the corner that burnt away: the top one, on the side that opens
    const cut = ehNz(u * 7, v * 12, 5) * 0.12, r = Math.hypot(u * 1.15, v * 2.3) - 0.2 - cut; if (r < 0) return 0; if (r < 0.03) return H[r < 0.014 ? 2 : 1];
    const k = u * N, p = Math.floor(k), f = k - p, pw = w / N; if (f * pw < 1 && p > 0) return T[0];
    const g = ehNz(x * 0.9 + p * 9, y / 9 + p * 5, 21), fine = hash2(Math.floor(x), Math.floor(y / 5) + p * 7, 3); let b = 1 + (hash2(p, 4, 9) > 0.5 ? 1 : 0); b += g > 0.66 ? 1 : g < 0.33 ? -1 : 0; if (fine > 0.86) b--; if (f * pw > 1 && f * pw < 2.1) b++;
    const char = r < 0.34 + ehNz(x / 5, y / 5, 8) * 0.3 ? 1 : 0; b -= char * 1.4; if (v > 0.9) b -= 0.8; if (char && r < 0.22 && ehCell(x + 90, y + 90, 4, 6).e < 0.5) return H[0];
    if (v < 0.025 || v > 0.985) b = 0; return T[clamp(Math.round(b), 0, 3)];
  });
  const q = (u, v) => ({ x: lerp(A[0], B[0], u), y: lerp(lerp(A[1], B[1], u), lerp(A[2], B[2], u), v) });
  if (o.back) { for (const v of [0.2, 0.52, 0.84]) { prPart(); prPoly([q(0.04, v - 0.045), q(v < 0.3 ? 0.7 : 0.96, v - 0.045), q(v < 0.3 ? 0.66 : 0.96, v + 0.045), q(0.04, v + 0.045)], R.oakB, 0.4); prLine(q(0.06, v - 0.035), q(v < 0.3 ? 0.66 : 0.94, v - 0.035), R.oakB.h, true); } return q; }
  // two long iron straps, split at the end, and their nails
  for (const v of [0.25, 0.84]) {
    const e = v < 0.5 ? 0.62 : 0.8; prPart(); prPoly([q(0, v - 0.026), q(e, v - 0.016), q(e, v + 0.016), q(0, v + 0.026)], R.iron, 0.5); prLine(q(0.02, v - 0.018), q(e, v - 0.01), R.iron.h, true);
    prPart(); prChain([q(e, v), q(e + 0.1, v - 0.03), q(e + 0.13, v - 0.055)], [1.1, 1, 0.7], R.iron); prPart(); prChain([q(e, v), q(e + 0.1, v + 0.03), q(e + 0.13, v + 0.055)], [1.1, 1, 0.7], R.iron); for (const k of [0.12, 0.34, 0.54]) { prDot(q(k, v), R.iron.h); prDot(rbOff(q(k, v), 1, 1), R.iron.d); }
  }
  // the letter slot, and the knocker over it
  { prPart(); prPoly([q(0.27, 0.6), q(0.75, 0.6), q(0.75, 0.665), q(0.27, 0.665)], R.brass, 0.3); prLine(q(0.28, 0.605), q(0.73, 0.605), R.brass.h, true); for (const k of [0.625, 0.638]) prLine(q(0.34, k), q(0.69, k), R.iron.d, true); if (o.eyes) for (const k of [0.43, 0.58]) { prDot(q(k, 0.632), PK('#fff6d8')); prDot(rbOff(q(k, 0.632), 1, 0), PK('#ffd27a')); } }
  const c = q(0.51, 0.385), s = o.sw || 0; prPart(); prEll(rbOff(c, 0, -2.4), 3.1, 2.7, R.brass); prDot(rbOff(c, -1, -3.4), R.brass.h); prDot(rbOff(c, -2, -3.2), R.brass.h);
  prPart(); const P = []; for (let i = 0; i <= 14; i++) { const a = -90 + i * 360 / 14; P.push({ x: c.x + s + Math.cos(a * D2R) * 4.4, y: c.y + 4 + Math.sin(a * D2R) * 5.2 }); } prChain(P, P.map(() => 1.25), R.brass); prPart(); prEll(rbOff(c, s, 9), 2, 1.7, R.brass); prDot(rbOff(c, s - 1, 8), R.brass.h); for (const [x, y] of [[-4, 1], [-5, 3], [-5, 4]]) prDot(rbOff(c, s + x, y), R.brass.h);
  return q;
}
// the frame the door still hangs in: two posts and the beam over them, torn out of a wall
function dmPost(x, t, b, w, W, s) { afSheet([x - w, t, b], [x + w, t, b], (u, v, X, Y) => { const g = ehNz(X * 0.9, Y / 8, s), T = afTone(W); return T[clamp(Math.round(1.6 - u * 1.2 + (g > 0.62 ? 1 : g < 0.32 ? -1 : 0) - (v > 0.93 ? 1 : 0)), 0, 3)]; }); }
function dmBeam(a, b, h, R) {          // the beam, sticking out past both posts, splintered at each end
  prPart(); prPoly([rbOff(a, -7, 1), rbOff(a, -4, -h), rbOff(a, 4, -h - 1), rbOff(b, 2, -h), rbOff(b, 9, -h + 2), rbOff(b, 6, -h + 4), rbOff(b, 12, -1), rbOff(b, 5, 0), rbOff(b, 0, 2), rbOff(a, 0, 2), rbOff(a, -11, 3)], R.oak, 0.6); prStrokes(R.oak, Math.atan2(b.y - a.y, b.x - a.x), { len: 11, wid: 1, seed: 6, clump: 0.3 }); prLine(rbOff(a, -3, -h + 1), rbOff(b, 2, -h + 1), R.oak.h, true); prDot(rbOff(b, 11, -1), R.hot.l); prDot(rbOff(b, 10, -1), R.hot.m); prDot(rbOff(b, 8, -h + 2), R.hot.l);
}
// a hand wound in cloth, holding on: four fingers toward d
function dmHand(h, R, d = 1) { prPart(); prEll(h, 4.4, 3.9, R.wrap); for (const k of [-2.6, -0.4, 1.8]) { prLine(rbOff(h, d * 0.6, k), rbOff(h, d * 4, k + 0.3), R.wrap.d, true); } prLine(rbOff(h, -3, -2), rbOff(h, 1, -3), R.wrap.h, true); }
function dmArm(s, e, h, R, far) {          // a heavy sleeve, then a forearm wound in strips
  const W = far ? R.clothF : R.cloth, C = far ? R.clothF : R.wrap; prPart(); prCap(s, e, 8.2, 6.4, W); prStrokes(W, Math.atan2(e.y - s.y, e.x - s.x), { len: 9, wid: 1, seed: 5, clump: 0.2 }); prPart(); prCap(e, h, 5.6, 4.2, C);
  const a = Math.atan2(h.y - e.y, h.x - e.x) / D2R, u = castAt(e, a), L = Math.hypot(h.x - e.x, h.y - e.y); for (let k = 0; k < L; k += 3.6) { prLine(u(k, -5.6), u(k + 2.4, 5.6), C.d, true); prLine(u(k + 1, -4), u(k + 1.8, -1), C.h, true); }
}
// his greatcoat: one heavy body of cloth, with folds that hang from the hump. P: its outline
function dmCoat(P, R, folds, s) {
  prPart(); prPoly(ehP(P), R.cloth, 1); prStrokes(R.cloth, (x, y) => Math.PI / 2 - x * 0.006, { len: 13, wid: 1, seed: s, clump: 0.16 }); afMute(R.cloth, s, 0.6);
  for (const f of folds) { const L = ehP(f); ehLine(L, R.cloth.d, true); ehLine(L.map(q => rbOff(q, 1, 0)), R.cloth.d, true); ehLine(L.map(q => rbOff(q, 2, 0)), R.cloth.h, true); }
}
// the fire that comes out of an open door: one long body, hottest in the middle, torn at its far end and along its top
function dmBreath(x0, x1, yt, yb, s, door) {
  const C = ['#6e1404', '#b83608', '#e0640e', '#f49a30', '#ffd488'].map(PK), L = x1 - x0;
  for (let x = x0; x < x1 + 8; x++) { const u = (x - x0) / L, w = 1 + 0.14 * Math.sin(u * 6.4 + 0.4) - u * 0.1, m = lerp((yt + yb) / 2, (yt + yb) / 2 + 3, u) - 9 * u * u, h = (yb - yt) / 2 * w * Math.sqrt(Math.max(0, 1 - Math.max(0, (u - 0.55) / 0.5) ** 2)); if (h < 1.5) break;
    for (let y = m - h - 10; y < m + h + 5; y++) { const d = Math.abs(y - m) / h, n = ehNz(x / 12 - 3, y / 5 + u * 3, s) - 0.5, t = 1.24 - d * (y < m ? 0.84 : 1) - u * 0.42 + n * (0.2 + d * 0.5 + u * 0.25); if (t < 0.2 || y > -1 || (x < door + 2 && t < 0.5)) continue; rbSpeck({ x, y }, C[t > 0.86 ? 4 : t > 0.62 ? 3 : t > 0.44 ? 2 : t > 0.3 ? 1 : 0], 0, true); } }
}
rbLook('dmA', 'The Doorman', DOORM, { idle: {}, act: { pull: 1 } }, { tall: 100, hitY: 40, face: { x: 0, y: -82 }, rim: '#ffc8a0' }, (p, R, G, ch) => {
  const act = p.pull > 0.5, o = (x, y) => ({ x, y }), dx = act ? -8 : 0;
  // the legs: wide and heavy, in old trousers tucked into boots
  const leg = (h, k, f, far) => { const W = far ? R.under : R.under; prPart(); prCap(h, k, 8, 6, W); prPart(); prCap(k, rbOff(f, -1, -8), 5.6, 4.6, W); prPart(); prPoly([rbOff(f, -6, -13), rbOff(f, 5, -13), rbOff(f, 6, -6), rbOff(f, 14, -3.6), rbOff(f, 15, 0), rbOff(f, -7, 0), rbOff(f, -6.5, -6)], R.boot, 0.9); prLine(rbOff(f, -5, -12), rbOff(f, 4, -12), R.boot.h, true); prLine(rbOff(f, 6, -5), rbOff(f, 12, -3), R.boot.h, true); prLine(rbOff(f, -7, -1), rbOff(f, 15, -1), R.boot.d, true); };
  if (act) { leg(o(-12, -36), o(2, -20), o(4, 0), true); leg(o(-22, -34), o(-28, -18), o(-40, 1), false); } else { leg(o(-8, -36), o(0, -20), o(-3, 0), true); leg(o(-19, -35), o(-18, -19), o(-25, 2), false); }
  // the far arm goes over the top of the frame (or braces it), behind everything
  if (act) dmArm(o(-6 + dx, -68), o(4, -84), o(16, -88), R, true); else dmArm(o(4, -72), o(13, -80), o(25, -86), R, true);
  // the coat. At rest he's bent over behind the door; in Backdraft he leans away from the heat
  const c = act ? [[-30, -40], [-36, -58], [-36, -76], [-28, -88], [-14, -92], [0, -84], [5, -70], [2, -52], [-2, -38], [3, -20], [-4, -23], [-8, -13], [-15, -21], [-24, -10], [-29, -19], [-39, -12], [-38, -24]] : [[-28, -40], [-33, -56], [-34, -74], [-27, -89], [-13, -96], [2, -90], [10, -76], [9, -56], [4, -40], [6, -20], [0, -24], [-5, -14], [-11, -21], [-18, -11], [-23, -19], [-31, -13], [-31, -26]];
  dmCoat(c, R, act ? [[[-24, -84], [-30, -62], [-28, -38], [-33, -16]], [[-14, -80], [-19, -60], [-17, -38], [-16, -22]], [[-5, -74], [-8, -56], [-6, -38], [-4, -24]]] : [[[-21, -82], [-27, -62], [-24, -38], [-27, -18]], [[-11, -80], [-15, -60], [-12, -38], [-12, -22]], [[0, -74], [-2, -56], [0, -38], [0, -24]]], 4);
  // a rope belt, with the keys of a house that isn't there
  { const b = act ? ehP([[-32, -42], [-18, -37], [0, -41]]) : ehP([[-29, -42], [-13, -37], [5, -42]]); prPart(); prChain(b, [2, 2.4, 2], R.wrap); for (let i = 0; i < 9; i++) { const q = rbMix(i < 5 ? b[0] : b[1], i < 5 ? b[1] : b[2], (i % 5) / 4.5); prLine(rbOff(q, -1, -2.4), rbOff(q, 1, 2.4), R.wrap.d, true); } const k = rbOff(b[1], -2, 2); prPart(); const K = []; for (let i = 0; i <= 8; i++) K.push({ x: k.x + Math.cos(i * 45 * D2R) * 2.8, y: k.y + 3 + Math.sin(i * 45 * D2R) * 2.8 }); prChain(K, K.map(() => 0.8), R.iron); for (const [x, l] of [[-2.4, 7], [0.4, 8.5], [3, 6.5]]) { prPart(); prCap(rbOff(k, x, 5), rbOff(k, x * 1.3, 5 + l), 0.7, 0.6, x === 0.4 ? R.brass : R.iron); for (const j of [1, 3]) prLine(rbOff(k, x * 1.3, j + l), rbOff(k, x * 1.3 + 2, j + l), x === 0.4 ? R.brass.l : R.iron.h); } }
  // the collar: the cloth wound round his neck and hump, and his head sunk down into it
  const C = act ? [-15, -84] : [-3, -89];
  prPart(); prPoly(ehP([[C[0] - 17, C[1] + 8], [C[0] - 13, C[1] - 5], [C[0], C[1] - 8], [C[0] + 12, C[1] - 1], [C[0] + 14, C[1] + 9], [C[0] + 4, C[1] + 15], [C[0] - 9, C[1] + 15]]), R.wrap, 1); for (const k of [-3, 1.5, 6, 10.5]) { ehLine(ehP([[C[0] - 17, C[1] + k + 2], [C[0] - 2, C[1] + k + 5.5], [C[0] + 14, C[1] + k]]), R.wrap.d, true); ehLine(ehP([[C[0] - 13, C[1] + k + 4], [C[0] - 2, C[1] + k + 6.5], [C[0] + 8, C[1] + k + 4]]), R.wrap.h, true); }
  prPart(); if (act) prArtRot(DOORM.head, ch, C[0] - 6, C[1] - 18, -8, C[0] + 2, C[1] - 2); else prArtRot(DOORM.head, ch, C[0] - 1, C[1] - 18, 8, C[0] + 7, C[1] - 2);
  { const t = act ? ehP([[C[0] - 6, C[1] - 8], [C[0] - 19, C[1] - 12], [C[0] - 31, C[1] - 8], [C[0] - 42, C[1] - 13]]) : ehP([[C[0] - 4, C[1] - 6], [C[0] - 15, C[1] - 5], [C[0] - 23, C[1] + 2], [C[0] - 34, C[1] + 1]]); prPart(); prChain(t, [2.6, 2.8, 2.3, 0.7], R.wrap); prStrokes(R.wrap, 0, { len: 8, wid: 1, seed: 9 }); }          // (the loose end of it)
  // the door in its frame
  const nx = act ? 10 : 9, fx = act ? 50 : 47, NT = act ? -94 : -84, NB = -3, FT = act ? -89 : -80, FB = -9;
  if (act) {
    // open: the door thrown back on its hinges past the far post, and the fire coming through
    dmPost(fx, FT, FB, 2.6, R.oakB, 3); dmDoor([fx + 1, FT + 4, FB], [fx + 27, FT + 10, FB - 7], R, { back: true });
    const W = ['#ffd890', '#f6a43c', '#e4700f', '#b03406'].map(PK); afSheet([nx, NT + 4, NB], [fx, FT + 4, FB], (u, v, x, y) => { const e = Math.min(u * 1.4, (1 - u) * 1.4, v * 2.4, (1 - v) * 3) * 4 + (ehNz(x / 6, y / 8, 4) - 0.5) * 0.9; return W[e > 1.1 ? 0 : e > 0.7 ? 1 : e > 0.35 ? 2 : 3]; });
    dmBreath(nx + 1, 134, -82, -14, 3, fx); dmBeam(o(nx, NT), o(fx, FT), 6, R); dmPost(nx, NT, NB + 3, 3.4, R.oak, 2);
  } else {
    dmPost(fx, FT, FB, 2.6, R.oakB, 3); dmDoor([fx - 2, FT + 4, FB], [nx + 3, NT + 4, NB], R, {}); dmBeam(o(nx, NT), o(fx, FT), 6, R); dmPost(nx, NT, NB + 3, 3.4, R.oak, 2); dmHand(o(27, -87), R, 1);
  }
  // the near arm, strapped to the post in two places
  const S = act ? o(-24, -72) : o(-21, -74), E = act ? o(-16, -50) : o(-12, -48), H = act ? o(nx + 1, -54) : o(nx + 1, -56);
  dmArm(S, E, H, R, false); dmHand(H, R, 1); for (const y of [-66, -44]) { prPart(); prChain([o(nx - 4, y), o(nx, y + 1.5), o(nx + 4.5, y)], [1.9, 2.2, 1.9], R.boot); prLine(o(nx - 3, y - 1), o(nx + 3, y - 0.5), R.boot.h, true); prDot(o(nx + 1, y + 1), R.brass.l); }
});

// ================================================================ THE STRIDER
const STRID = { hip: 60, sh: 20, pal: { d: '#0b090b', D: '#1a161a', G: '#302a2e', L: '#544a4c', B: '#7a6c6a', m: '#4a3e3c', M: '#75645e', P: '#a08c82', Q: '#c8b4a6', n: '#120c0e', e: '#08060a', w: '#fff4e0', W: '#d8ccc0', a: '#8a5a2c', l: '#050406', t: '#e8dcd0' }, ramps: {
  fur: ['#0a080a', '#1c181b', '#383135', '#6a5e5e'], furF: ['#070607', '#121012', '#231e21', '#3c3437'], leg: ['#0c0a0b', '#231d1f', '#443a3a', '#7a6a66'], legF: ['#080607', '#161213', '#2a2325', '#483d3d'], hoof: ['#060506', '#151214', '#2a2629', '#55505a'], horn: ['#1c1512', '#4a3a30', '#86705c', '#c8b090'],
  red: ['#34100f', '#74261f', '#ae463a', '#dc8c70'], redF: ['#260b0b', '#4c1815', '#762d25', '#a05644'], cream: ['#5a4434', '#96785a', '#d0b088', '#f4e0bc'], iron: ['#0a0a0d', '#222228', '#474750', '#9a9aa8'], rope: ['#241a12', '#54402c', '#8c7048', '#c0a070'], hot: ['#7a1a04', '#d8480c', '#ff9430', '#ffe49a'],
} };
// its head from the side, the nose at the right: a long plain face, soft wide nostrils, lashes
const SR_HEAD = ['......dddddd..............', '....ddDGGGGDDd............', '...dDGGLLLLGGDDd..........', '..dDGGLLLLLLLGGDdd........', '..dDGLBBBBBBLLGGDDdd......', '.dDDGLlllllllLLGGGGDDd....', '.dDDGLleeeeeelLGGLLGGDdd..', '.dDDGLBeewWeeBLGGGLLLLGDd.', '.dDDGGLBeeeeeBLGGGLBPPPLMd', '..dDDGGLBeeeBLGGGLPPQQQPPd', '..dDDDGGLBBBLGGGMPPQnnnPQd', '...dDDDDGGLLGGMMPPPPPnnPPd', '....dDDDDDDDGGMMMPPPPPPPPd', '.....ddDDDDDDDMMnnnnnnnnd.', '.......dddDDDDMMMPPPPMMd..', '..........dddddmMMPPMmd...', '...............dmmmmmd....', '................ddddd.....'];
const SR_WILD = ['......dddddd..............', '....ddDGGGGDDd............', '...dDGGLLLLGGDDd..........', '..dDGGLLLLLLLGGDdd........', '..dDGLBBBBBBLLGGDDdd......', '.dDDGLlllllllLLGGGGDDd....', '.dDDGLlwweeewlLGGLLGGDdd..', '.dDDGLBwweeewBLGGGLLLLGDd.', '.dDDGGLBwweewBLGGGLBPPPLMd', '..dDDGGLBwwwBLGGGLPPQnnnPd', '..dDDDGGLBBBLGGGMPPQnnnnQd', '...dDDDDGGLLGGMMPPPPnnnnPd', '....dDDDDDDDGGMMMPPPPPPPPd', '.....ddDDDDDDDMMnnnnnnnnd.', '.......dddDDDDDnnnnnnnn...', '..........dddDDnnnnnnn....', '..........dDDDmmMMPPPMd...', '............ddddmmmmdd....'];
// a thin leg: hip, the middle joint, the ankle, the toe. Knobbed at the joints, with a split hoof
function srLeg(P, R, far, o = {}) {
  const [h, k, a, f] = ehP(P), W = far ? R.legF : R.leg; prPart(); prCap(h, k, o.top || 6.5, 2.7, W); prCap(k, a, 2.5, 1.8, W); prEll(k, 3.1, 3.7, W); prDot(rbOff(k, 1, -2), W.h); prDot(rbOff(k, 2, -1), W.h); prPart(); prCap(a, rbMix(a, f, 0.75), 2.4, 2, W); prPart(); prEll(a, 3, 2.8, W);
  const d = Math.atan2(f.y - a.y, f.x - a.x) / D2R, u = castAt(f, d); for (const j of [-2.4, 2.2]) { prPart(); prPoly([u(-5.5, j - 2.2), u(-5.5, j + 2.2), u(0.5, j + 3), u(1.5, j), u(0.5, j - 2.8)], R.hoof, 0.8); prLine(u(-5, j - 1.6), u(-0.5, j - 2.2), R.hoof.h, true); }
  prPart(); prNoRim(); for (let i = -3; i <= 3; i++) prLine(rbOff(a, i, -1), rbOff(a, i * 1.5, 4 + (i & 1) * 2), W.d, false);          // (the tuft over the hoof)
}
// locks of long hair: a body with a ragged hem. top, hem: the two edges from left to right; cut: how deep the hem is torn
function srShag(top, hem, R, W, s, o = {}) {
  const T = ehP(top), H = ehP(hem), B = [], L = H[H.length - 1].x - H[0].x, n = Math.max(4, Math.round(Math.abs(L) / 5)), at = x => { for (let i = 0; i < H.length - 1; i++) if (x <= H[i + 1].x) return lerp(H[i].y, H[i + 1].y, clamp((x - H[i].x) / (H[i + 1].x - H[i].x || 1), 0, 1)); return H[H.length - 1].y; };
  for (let i = n * 2; i >= 0; i--) { const x = H[0].x + L * i / n / 2, k = hash2(i, s, 2); B.push({ x: x + (o.flow || 0) * (i & 1 ? 1 : 0), y: at(x) + (i & 1 ? 3 + k * 6 : -5 - k * 5) }); }
  prPart(); prPoly([...T, ...B], W, 0.95); const base = o.ang ?? Math.PI / 2; prStrokes(W, (x, y) => base + 0.14 * Math.sin(y * 0.09 + x * 0.05 + s), { len: 17, wid: 1.3, seed: s, clump: 0.2 }); afMute(W, s, 0.7);
  // burnt black toward the ends, a few of them still hot
  const C = afTone(W); for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur) continue; const X = x + PR.ox, Y = y + PR.oy, d = at(X) - Y, b = C.indexOf(PR.col[i]); if (d < 12 + ehNz(X / 4, Y / 5, s) * 9 && b > 0) PR.col[i] = C[Math.max(0, b - (d < 6 ? 2 : 1))]; }
  for (let i = 0; i < B.length; i++) if (hash2(i, s, 8) > 0.74 && i % 2 === (B.length - 1) % 2 ^ 1) { prDot(rbOff(B[i], 0, -2), R.hot.m); prDot(rbOff(B[i], 0, -1.2), R.hot.l); }
}
// the cloth on its back: faded red, a band of diamonds, cream lines, a fringe. A, B: its two edges [x, top, bottom]
function srCloth(A, B, R, s = 0) {
  const r = R.red, c = R.cream, n = 4; afSheet(A, B, (u, v, x, y) => {
    const fold = Math.sin(u * 8 + 2) * 0.42 + (ehNz(x / 4, y / 11, 7) - 0.5) * 0.6, lit = (v < 0.12 ? 1.1 : v < 0.2 ? 0.5 : 0) + fold - (v > 0.8 ? 0.4 : 0) - Math.abs(u - 0.45) * 0.9 - (Math.floor(y) & 1 ? 0.12 : 0) - (ehNz(x / 3, y / 3, 12) > 0.78 ? 0.6 : 0); if (v > 0.975 - ehNz(x / 3, 1, 4) * 0.06) return 0; const T = (W, b) => afTone(W)[clamp(Math.round(b + lit * 0.8), 0, 3)];
    if ((v > 0.28 && v < 0.315) || (v > 0.74 && v < 0.775)) return T(c, 1.6); if ((v > 0.2 && v < 0.235) || (v > 0.82 && v < 0.85)) return T(R.fur, 1);
    if (v > 0.33 && v < 0.725) { const k = ((u * n) % 1 + 1) % 1 - 0.5, w = (v - 0.5275) / 0.2, d = Math.abs(k) * 2 + Math.abs(w); return d < 0.3 ? T(r, 2) : d < 0.58 ? T(c, 1.5) : d < 0.8 ? T(R.fur, 0.8) : T(r, 1.1); }
    return T(r, 1.45);
  }, 4);
  for (let i = 0; i <= 9; i++) { const u = i / 9, q = { x: lerp(A[0], B[0], u), y: lerp(A[2], B[2], u) - 1 + 8 * u * (1 - u) }; prPart(); prCap(q, rbOff(q, s, 5 + (i % 2)), 1.1, 0.7, i % 3 ? R.red : R.cream); }
}
function srBell(p, ang, R, big = 1) { const u = castAt(p, ang); prPart(); prPoly([u(0, -2.2 * big), u(0, 2.2 * big), u(5 * big, 4 * big), u(10 * big, 5 * big), u(11.5 * big, 6.4 * big), u(11.5 * big, -6.4 * big), u(10 * big, -5 * big), u(5 * big, -4 * big)], R.iron, 1); prLine(u(2, 2.4 * big), u(9.5 * big, 4 * big), R.iron.h, true); prLine(u(10.6 * big, -5.6 * big), u(10.6 * big, 5.6 * big), R.iron.h, true); prLine(u(8 * big, -4.6 * big), u(8 * big, 4.6 * big), R.iron.d, true); prPart(); prEll(u(13 * big), 1.9, 1.9, R.iron); }
// a short blunt horn wound in old ribbon, and the ribbon's loose end
function srHorn(p, ang, R, far, blow = 0) { const u = castAt(p, ang); prPart(); prChain([u(0), u(6, -0.6), u(11.5, -2.6)], [2.9, 2.5, 2], far ? R.rope : R.horn); const C = far ? R.redF : R.red; for (const k of [3, 5.4, 7.8]) { prLine(u(k, -3.2), u(k + 1, 3), C.l, true); prLine(u(k + 1, -3.2), u(k + 2, 3), C.m, true); } if (!far) { prPart(); prChain(rbCurve(u(6, -2), blow ? 180 : 150, 6, 4, blow ? 0.1 : 1, 0.35, 1), [1.3, 1.5, 1.4, 1.2, 1, 0.5], C); } }
function srEar(p, ang, R, far) { const u = castAt(p, ang), W = far ? R.furF : R.fur; prPart(); prPoly([u(0, -1.8), u(5, -3.4), u(11, -1.6), u(14, 0.6), u(10, 2.6), u(4, 3), u(0, 1.8)], W, 0.9); if (!far) prLine(u(3, 0.4), u(10, 0.6), R.leg.h, true); }
rbLook('srA', 'The Strider', STRID, { idle: {}, act: { pull: 1 } }, { tall: 156, hitY: 60, face: { x: 54, y: -134 }, rim: '#ffcca8' }, (p, R, G, ch) => {
  const act = p.pull > 0.5, o = (x, y) => ({ x, y });
  if (!act) {
    // ---- at rest, one hind hoof tipped
    srLeg([[-20, -66], [-27, -38], [-21, -11], [-18, 0]], R, true, { top: 8 }); srLeg([[24, -66], [27, -36], [24, -9], [28, 0]], R, true);
    { const t = rbCurve(o(-40, -84), 108, 7, 6, 0.6, 0.12, 2); prPart(); prChain(t, [2.6, 2.1, 1.8, 2.4, 3.2, 2.8, 0.8], R.fur); prStrokes(R.fur, 1.6, { len: 9, wid: 1, seed: 3 }); }
    srShag([[-34, -80], [0, -86], [30, -82]], [[-32, -47], [0, -45], [32, -51]], R, R.furF, 17);
    srEar(o(48, -145), 205, R, true); srHorn(o(54, -149), -82, R, true);
    // the neck: up out of the shoulders in one long curve, the mane hanging off the front of it
    const N = ehP([[18, -78], [30, -94], [36, -110], [44, -124]]);
    srLeg([[-30, -66], [-40, -39], [-35, -11], [-32, 1]], R, false, { top: 9 }); srLeg([[12, -64], [13, -35], [12, -9], [16, 1]], R, false, { top: 8 });
    ehMass([[-25, -80, 21, 19, 15, 0], [-4, -81, 25, 18, 15, 0], [16, -80, 19, 20, 14, 10], [26, -92, 13, 16, 10, 24], [33, -105, 9, 14, 8, 18], [39, -120, 8.5, 14, 7.5, 18], [44, -134, 8, 12, 7, 26]], (x, y, l) => afTone(R.fur)[clamp(Math.floor(l * 3.4), 0, 3)]); prStrokes(R.fur, (x, y) => (x > 18 ? 2.1 : 1.75 - x * 0.006), { len: 14, wid: 1.3, seed: 5, clump: 0.2 });
    srShag([[32, -126], [44, -126], [51, -120], [44, -104], [38, -86]], [[19, -74], [29, -66], [38, -74]], R, R.fur, 23);
    srShag([[-44, -82], [-36, -90], [-14, -88], [10, -90], [26, -84], [30, -74]], [[-45, -50], [-24, -42], [0, -43], [18, -48], [29, -58]], R, R.fur, 11);
    srCloth([-29, -96, -57], [7, -97, -59], R);
    { const a = ehP([[27, -98], [34, -92], [42, -95]]); prPart(); prChain(a, [1.7, 2, 1.7], R.rope); for (let i = 0; i < 6; i++) { const q = rbMix(i < 3 ? a[0] : a[1], i < 3 ? a[1] : a[2], (i % 3) / 3); prLine(rbOff(q, -0.6, -2), rbOff(q, 1, 2), R.rope.d, true); } srBell(rbOff(a[1], 2, 1), 88, R); }
    prPart(); prArtRot(SR_HEAD, ch, 40, -151, 8, 50, -140); srHorn(o(48, -149), -104, R, false); srEar(o(43, -145), 196, R, false);
    { prPart(); prChain(ehP([[40, -150], [44, -155], [50, -154], [55, -150]]), [2.4, 2.8, 2.4, 1], R.fur); prStrokes(R.fur, 0.6, { len: 6, wid: 1, seed: 2 }); }          // (a forelock)
  } else {
    // ---- Bolt: flat out, every leg off the ground at once, the coat and the cloth blown back
    srLeg([[-32, -74], [-58, -62], [-80, -42], [-88, -34]], R, true, { top: 8 }); srLeg([[26, -74], [52, -66], [76, -52], [84, -46]], R, true);
    { const t = rbCurve(o(-44, -92), 190, 7, 7, -0.1, 0.2, 1); prPart(); prChain(t, [2.6, 2.1, 1.8, 2.4, 3.4, 3, 0.8], R.fur); prStrokes(R.fur, 0.1, { len: 9, wid: 1, seed: 3 }); }
    srShag([[-40, -90], [0, -92], [30, -90]], [[-52, -58], [-10, -52], [28, -62]], R, R.furF, 17, { flow: -9, ang: 2.5 });
    srEar(o(66, -126), 186, R, true); srHorn(o(70, -131), -128, R, true);
    srLeg([[-34, -70], [-56, -50], [-76, -26], [-85, -21]], R, false, { top: 9 }); srLeg([[20, -70], [46, -54], [68, -36], [77, -32]], R, false, { top: 8 });
    ehMass([[-28, -87, 21, 18, 15, -6], [-6, -88, 25, 17, 15, -4], [16, -88, 20, 19, 14, 0], [32, -96, 15, 13, 10, -30], [46, -105, 14, 9.5, 8, -32], [59, -114, 12, 8.5, 7.5, -32]], (x, y, l) => afTone(R.fur)[clamp(Math.floor(l * 3.4), 0, 3)]); prStrokes(R.fur, (x, y) => (x > 18 ? 2.75 : 2.5), { len: 14, wid: 1.3, seed: 5, clump: 0.2 });
    srShag([[60, -106], [52, -104], [40, -92], [28, -78]], [[4, -66], [24, -70], [46, -84]], R, R.fur, 23, { flow: -9, ang: 2.6 });
    srShag([[-48, -90], [-36, -100], [-12, -99], [12, -100], [28, -92], [30, -82]], [[-66, -56], [-36, -50], [-8, -52], [14, -58], [26, -66]], R, R.fur, 11, { flow: -10, ang: 2.45 });
    srCloth([-40, -105, -72], [3, -106, -71], R, -5);
    { const a = ehP([[33, -110], [42, -96], [52, -98]]); prPart(); prChain(a, [1.7, 2, 1.7], R.rope); srBell(rbOff(a[1], 0, 1), 150, R); }
    prPart(); prArtRot(SR_WILD, ch, 56, -131, 8, 66, -120); srHorn(o(64, -130), -140, R, false, 1); srEar(o(59, -125), 178, R, false);
  }
});
