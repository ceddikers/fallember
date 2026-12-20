'use strict';
// Shared parts for the looks of area 3 act 3's enemies. Not loaded by the game: tools/stair.html.
// Second round (2026-12-20, "could use another polish, remember no mouths"): nobody here has a mouth. Dark bodies, cloth made of strokes, torn hems,
// small faces with one-pixel eyes, one glow each.

const WK = L => WN_RAMP(L.map(PK));
const WK_INK = WK(['#07070d', '#14151f', '#282b3a', '#5e6680']), WK_STEEL = WK(['#0c1018', '#2c3646', '#5c7088', '#d8ecf8']), WK_BRASS = WK(['#241204', '#643c0c', '#b07820', '#ffe498']), WK_WOOD = WK(['#140a06', '#33200f', '#5c3c20', '#987044']);
const WK_PALE = WK(['#4c3c44', '#a08088', '#dcc4c0', '#fff4ec']), WK_BROWN = WK(['#1c0e0c', '#4c2c20', '#7c4c34', '#b88058']), WK_GLOVE = WK(['#55566c', '#a4a6bc', '#e4e6f0', '#ffffff']), WK_ROPE = WK(['#2c1c0c', '#5c4020', '#94703c', '#d4b070']);
const wkPt = L => L.map(([x, y]) => ({ x, y }));
// cloth: an outline filled, then combed into folds along dir (radians, or a function of the place)
const wkCloth = (L, R, dir, s = 1, o = {}) => { prPart(); prPoly(Array.isArray(L[0]) ? wkPt(L) : L, R, o.b || 0.9); prStrokes(R, dir, { len: o.len || 15, wid: o.wid || 1.15, seed: s, clump: o.cl ?? 0.3 }); };
// a torn hem from x = r back to x = l
const wkHem = (r, l, y, n, s, d = 5) => Array.from({ length: n + 1 }, (_, i) => [lerp(r, l, i / n) + (hash2(i, 3, s) - 0.5) * 2, y - (i % 2 ? d * (0.5 + hash2(i, 1, s)) : 1.6 * hash2(i, 2, s))]);
// a robe: shoulders (or waist) at t, w half as wide there, down to a torn hem
function wkRobe(t, w, r, l, y, R, s, o = {}) { const W = o.waist, M = W ? [[t.x + W[0], W[1]]] : [], N = W ? [[t.x - W[0] + (o.wx || 0), W[1]]] : []; wkCloth([[t.x - w, t.y + 2], [t.x - w * 0.4, t.y], [t.x + w * 0.5, t.y], [t.x + w, t.y + 3], ...M, ...wkHem(r, l, y, o.n || 9, s, o.d ?? 5), ...N], R, (x, v) => Math.atan2(v - t.y + (o.fan || 34), x - t.x), s, o); }
// a wide sleeve: shoulder, elbow, hand, how far it hangs. inn: the dark of its opening
function wkSleeve(s, e, h, R, w, seed = 1, o = {}) {
  prPart(); prCap(s, e, o.r || 3.4, (o.r || 3.4) + 0.4, R); prStrokes(R, Math.atan2(e.y - s.y, e.x - s.x), { len: 9, wid: 1.1, seed }); const m = rbMix(e, h, 0.55), a = Math.atan2(h.y - e.y, h.x - e.x);
  wkCloth([rbOff(e, -2, -3.4), rbOff(m, 0, -3.4), rbOff(h, 0, -3), rbOff(h, 1.6, w * 0.45), rbOff(h, -0.4, w), rbOff(rbMix(m, h, 0.5), 0, w * 0.82), rbOff(m, -1, w * 0.6), rbOff(e, -2, 4)], R, a + 0.35, seed + 3, { len: 10 });
  prPart(); prNoRim(); for (let i = 0; i < w * 0.8; i++) prDot(rbOff(h, 0.6 - i * 0.06, i - 1), R.d);
}
// a hand: palm and fingers fanned round a
function wkHand(h, a, R, s = 1, F = [[-26, 5], [-6, 6.5], [14, 6], [60, 4]]) { for (const [d, l] of F) { const u = castAt(h, a + d); prPart(); prChain([u(1.5 * s), u(l * 0.6 * s), u(l * s, 0.5)], [1.3 * s, 1.1 * s, 0.7], R); } prPart(); prEll(h, 2.2 * s, 2 * s, R); }
// a head from rows of letters, its neck at (x, y), turned by tip
const WK_CH = new Map();
function wkHead(rows, pal, x, y, tip = 0) { let ch = WK_CH.get(pal); if (!ch) { ch = {}; for (const k in pal) ch[k] = PK(pal[k]); WK_CH.set(pal, ch); } const W = Math.max(...rows.map(r => r.length)), R = rbPad(rows, W), n = R[rows.length - 1].search(/[^.]/), e = R[rows.length - 1].replace(/\.+$/, '').length, nx = (n + e) / 2; prPart(); prArtRot(R, ch, Math.round(x - nx), Math.round(y - rows.length), Math.round(tip / 8) * 8, x, y); }
const wkSkin = (a, s, S, T) => ({ a, s, S, T, e: '#08060a' });
const wkHair = (J, W, V, X) => ({ J, W, V, X });
// an ember with a soft halo of dust
const wkGlow = (c, r, T, s = 1) => { for (let i = 0; i < 16; i++) { const u = castAt(c, i * 22.5 + s * 9); if (hash2(i, s, 2) > 0.4) rbSpeck(u(r + 2 + hash2(i, s, 3) * 5), T[hash2(i, s, 5) > 0.5 ? 2 : 1], 0, true); } for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x, y); if (d <= r + 0.4) rbSpeck(rbOff(c, x, y), T[d < r * 0.5 ? 4 : d < r * 0.85 ? 3 : 2], 0, true); } };
// rolling smoke: puffs [x, y, r] as one body
const wkSmoke = (L, T, s = 1) => ehMass(L.map(([x, y, r]) => [x, y, r, r * 0.85, r]), (x, y, l, e) => { const v = l * 3.4 + (ehNz(x / 4 + 60, y / 4 + 60, s) - 0.5) * 2.4; return e < 0.5 && ehNz(x / 2 + 70, y / 2 + 70, s) > 0.5 ? 0 : T[clamp(Math.round(v), 0, T.length - 1)]; });
const WK_SMK = ['#141626', '#262c46', '#445076', '#7888b0', '#c4d4f0'].map(PK);
// short fur standing off an outline: points along P, pointing back along dir
const wkFringe = (P, dir, l, T, s = 1, step = 3.4) => { const Q = a3Along(a3Smooth(P, 6), step), R = { d: T[1], m: T[2], l: T[3], h: T[Math.min(T.length - 1, 5)], sep: T[0] }; Q.forEach((q, i) => { const a = dir + (hash2(i, 1, s) - 0.5) * 34, u = castAt(q, a), L = l * (0.6 + 0.8 * hash2(i, 2, s)); prPart(); prNoRim(); prPoly([u(-3, -2), u(L), u(-3, 2.2)], R, 0.8); }); };
