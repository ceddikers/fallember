'use strict';
// NADIR, WHO CHAINED THE MOON (js/foes/ar-nadir-moves.js): the body. Painted with the people kit of area 5 (js/foes/a5-kit.js), one drawing for every pose. They're kept, so nothing's painted twice. The weight, both chains and the light are pictures of their own that move every frame. Names start with nad.
// In a drawing Nadir looks to the right, 0, 0 is the floor between the feet and up is minus. It's turned round as it's put on the screen, and turned over as far as it takes: feet always go where down is, and hair and coat with them.
const NAD_BOX = [-112, -190, 96, 44];
let nadMan, NAD_RAMP;
{
let NAD_FP = null, NAD_FP2 = null; const R = NAD_RAMP = {
  coat: a5R(['#322860', '#6a609e', '#a69ed2', '#d8d0f4', '#f6f2ff', '#ffffff']), coatF: a5R(['#1e173c', '#443c76', '#7068a6', '#a098cc', '#ccc4ec']), lin: a5R(['#05030b', '#0c0819', '#181130', '#2a2050', '#463684']), suit: a5R(['#040308', '#0a0814', '#161024', '#281e40', '#44346a']),
  leg: a5R(['#05030b', '#100c1c', '#201834', '#362b58', '#5a4890', '#9078cc']), hair: a5R(['#04030a', '#0c0818', '#1a1032', '#321f60', '#6440b0', '#c4a0ff']), skin: a5R(['#1c0c14', '#442420', '#785038', '#a87850', '#dcac78', '#ffdcb0']), gold: a5R(['#3c2008', '#8c5418', '#d8983c', '#ffdc84', '#fffce0']),
  glove: a5R(['#05040a', '#0e0b1a', '#1e1834', '#3a2e60', '#6c5aa8']), glov2: a5R(['#07050e', '#161026', '#2c2250', '#50408c', '#8c78d0', '#c8b8ff']), blk: a5R(['#04060a', '#0b1016', '#171f28', '#2a3642', '#4a5c68']), gem: a5R(['#5c20c0', '#b07cff', '#f4e4ff', '#ffffff']),
};
const PT = a5ePt, am = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
// something that hangs from o, x, y from there: turned about it, the further down the more. sw: blown back (+) · fl: 0 it hangs, 1 it's straight up · L how long it is
const hang = (o, x, y, sw, fl, L, mid = 0) => { const g = clamp((y - 1) / 9, 0, 1); if (!g) return { x: o.x + x, y: o.y + y }; const k = Math.min(1.25, Math.hypot(x, y) / L), a = g * (sw * 34 * k + (x < mid ? 1 : -1) * fl * 142 * Math.sqrt(Math.min(1, k))) * D2R, c = Math.cos(a), s = Math.sin(a); return { x: o.x + x * c - y * s, y: o.y + x * s + y * c }; };
// the inside of the coat is a piece of the night: 64 by 64, over and over
let NS = null; const night = () => { if (NS) return NS; NS = new Uint32Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const m = flbNoise((x + y) / 6 + 40, (y - x) / 17 + 40, 691) * 0.6 + flbNoise((x + y) / 3 + 40, (y - x) / 7 + 40, 692) * 0.4; if (m > 0.5 + 0.2 * bayer(x, y)) NS[y * 64 + x] = PK(m > 0.72 + 0.1 * bayer(y, x) ? '#4a2494' : '#231052'); } for (let i = 0; i < 74; i++) { const x = 2 + Math.floor(60 * hash2(i, 1, 693)), y = 2 + Math.floor(60 * hash2(i, 2, 693)), h = hash2(i, 3, 693); NS[y * 64 + x] = PK(h > 0.5 ? '#ffffff' : '#c8a0ff'); if (h > 0.88) for (const d of [1, -1, 64, -64]) NS[y * 64 + x + d] = PK('#8c5ce0'); } return NS; };
const inNight = (P, o) => { const S = night(), me = PR.cur, { SW, id, col, w, h, ox, oy } = PR, x0 = Math.max(0, Math.floor(Math.min(...P.map(q => q.x)) - ox)), x1 = Math.min(w - 1, Math.ceil(Math.max(...P.map(q => q.x)) - ox)), y0 = Math.max(0, Math.floor(Math.min(...P.map(q => q.y)) - oy)), y1 = Math.min(h - 1, Math.ceil(Math.max(...P.map(q => q.y)) - oy)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * SW + x; if (!col[i] || id[i] !== me) continue; const s = S[((y + oy - Math.round(o.y) + 640) % 64) * 64 + ((x + ox - Math.round(o.x) + 640) % 64)]; if (s) col[i] = s; } };
// a hand round something. a which way the forearm runs
const fist = (h, a, Rm, s = 1, amb = 0.34) => { const u = castAt(h, a); a5Mass([['p', a5Sp([u(-3.6 * s, -3.8 * s), u(1.6 * s, -5.2 * s), u(5.2 * s, -3.6 * s), u(5.8 * s, 1.4 * s), u(4.2 * s, 5 * s), u(-1 * s, 5.2 * s), u(-4 * s, 3.4 * s)].map(q => PT(q)), 4), 3, 1]], Rm, { grain: 0, amb }); for (const k of [-1.9, 0.9, 3.4]) a5Ln([u(1.2 * s, k * s), u(5.2 * s, (k + 0.2) * s)], R.glove.t[0]); a5Mass([['c', u(-1.6 * s, -4.6 * s), u(2.3 * s, -1.6 * s), 1.8 * s, 1.5 * s]], Rm, { grain: 0, amb: amb + 0.16 }); };

function nadBodyOf(p) {
  const G = a5eRig(p, { sw: 9.2, sy: -11.2, ua: 20.6, fa: 19.8, th: 31, ca: 31, hw: 3.6, nk: -15.4, hd: -8.4 }), { h, hd } = G, C = (x, y) => G.C(x * 1.1, y * 1.1), Q = (x, y) => ({ x: hd.x + x, y: hd.y + y }), H = { x: p.hx, y: p.hy }, wv = (p.wv || 0) * Math.PI / 3, sw = p.hs || 0, hf = p.hf || 0, cf = p.cf || 0, lean = clamp(p.cl / 60, -0.7, 0.7);
  const co = (x, y, c) => { const q = hang(H, x, y, sw * 0.8 + lean * 0.5, cf, 62, 3), k = clamp(y / 50, 0, 1); q.x += 1.8 * k * Math.sin(wv + x * 0.08); q.y += 1.1 * k * Math.cos(wv + x * 0.11); return PT(q, c); };
  // the coat from behind, thrown wide: a piece of the night on the inside
  { const W1 = [[4, -9], [-9, -8], [-24, 4], [-42, 14], [-62, 19, 1], [-53, 28], [-62, 42, 1], [-45, 41], [-37, 52, 1], [-22, 46], [-8, 52, 1], [4, 45], [16, 51, 1], [22, 42], [33, 42, 1], [27, 31], [34, 22, 1], [21, 12], [11, -5]].map(q => co(...q)), S = a5Sp(W1, 6); a5Mass([['p', S, 6, 0.5]], R.lin, { dir: 1.6, len: 14, grain: 0.1, amb: 0.02 }); inNight(S.map(a5P), H); }
  // hair, long and straight, all the way to the knees. It falls the way Nadir falls
  const hr = (P, i) => P.map(([x, y], j) => { const q = hang(hd, x * (1 - 0.5 * hf), y * (1 - 0.16 * hf), sw + lean * 0.4, hf * (1.02 - 0.05 * i), 96, 99), k = j / (P.length - 1); return { x: q.x + (2.2 * k * k + 4.4 * hf * k) * Math.sin(wv + i * 1.3 + j * (0.8 + hf)), y: q.y + 1.2 * k * Math.cos(wv + i * 1.7 + j) }; });
  { const A = hr([[-4, -4], [-13, 6], [-20, 26], [-25, 46], [-33, 64]], 0), B = hr([[1, 0], [-4, 16], [-7, 38], [-10, 58], [-14, 74]], 3); a5Mass([['p', a5Sp(A.concat(B.reverse()).map(q => PT(q)), 5), 5, 0.6]], R.hair, { dir: 1.9, len: 20, wid: 1.05, grain: 0.3, amb: 0.06 }); }
  for (const [i, P, w] of [[0, [[-5, -5], [-15, 3], [-23, 20], [-28, 42], [-37, 60], [-49, 74]], 4.2], [1, [[-4, -3], [-12, 8], [-18, 28], [-22, 50], [-30, 70], [-40, 86]], 4.8], [2, [[-3, 0], [-9, 13], [-13, 34], [-16, 56], [-23, 76], [-30, 94]], 4.6], [3, [[-2, 2], [-6, 18], [-8, 40], [-10, 62], [-14, 82], [-16, 99]], 3.8]]) { const L = hr(P, i); a5Mass(a5Lock(L, w * (1 + 0.55 * hf), 0.6), R.hair, { dir: 1.9, len: 18, wid: 1.05, grain: 0.32, amb: 0.16, folds: [{ p: L, w: 1.4, d: 0.36 }] }); }
  // its two wings, white, gold along the hem
  for (const [sd, T0, F1, F2, hem] of [[-1, [[2, -9], [-9, -6], [-22, 7], [-37, 18], [-55, 23, 1], [-45, 30], [-50, 42, 1], [-33, 39], [-20, 35], [-11, 19], [-5, 2]], [[-5, -4], [-20, 13], [-43, 26]], [[-4, 2], [-15, 18], [-30, 33]], [[-55, 23], [-45, 30], [-50, 42], [-33, 39], [-20, 35]]], [1, [[2, -9], [9, -6], [16, 6], [21, 18], [29, 25, 1], [24, 31], [27, 42, 1], [18, 38], [12, 30], [8, 14], [4, 2]], [[5, -4], [13, 12], [25, 27]], [[4, 2], [10, 20], [19, 36]], [[29, 25], [24, 31], [27, 42], [18, 38], [12, 30]]]]) {
    const at = L => L.map(q => { const r = co(q[0], q[1]); return { x: r[0], y: r[1] }; }); a5Mass([['p', a5Sp(T0.map(q => co(...q)), 6), 6, 0.75]], sd > 0 ? R.coatF : R.coat, { dir: sd > 0 ? 0.7 : 2.4, len: 14, wid: 1.8, grain: 0.12, amb: sd > 0 ? 0.14 : 0.06, folds: [{ p: at(F1), w: 3.4, d: 0.4 }, { p: at(F2), w: 2.8, d: 0.36 }] }); a5Ln(at(hem), R.gold.t[3]); a5Ln(at(hem).map(q => ({ x: q.x - 2 * sd, y: q.y - 1 })), R.gold.t[2]); }
  // the far arm: the one with the weight's chain in it
  const arm = (s, e, d, far, open) => { a5eSleeve(s, e, d, far ? 5 : 5.4, far ? R.coatF : R.coat, { k: 0.46, r2: 1.12, m: { amb: far ? 0.14 : 0.22 }, cuff: R.gold, cw: 1.25 }); a5Mass([['c', clbMix(e, d, 0.38), d, 4, 3.1]], R.glove, { dir: 0, len: 6, grain: 0.12, amb: far ? 0.2 : 0.3 }); const an = am(e, d), q = castAt(clbMix(e, d, 0.62), an); a5Mass([['c', q(0, -3.8), q(0, 3.8), 1.3, 1.3]], R.gold, { grain: 0, amb: 0.3 }); if (open) a5Palm(d, an, R.glov2, 1.3); else fist(d, an, R.glov2, 1, far ? 0.32 : 0.4); };
  arm(G.sL, G.eL, G.hL, 1, p.fo > 0.5);
  // legs: black and narrow, bare feet, gold round the ankles
  for (const [s, k, a, far, tp] of [[3, G.kF, G.aF, 1, p.tf ?? 14], [-3, G.kB, G.aB, 0, p.tb ?? 4]]) { a5eTrouser(h(s, 0), k, a, far ? 6.4 : 7, R.leg, { k: 0.9, r2: 0.56, m: { amb: far ? 0.12 : 0.24 } }); a5Foot(a, R.skin, 1.08, tp); a5Mass([['c', clbOff(a, -3.4, -4.6), clbOff(a, 3.4, -4.2), 1.6, 1.6]], R.gold, { grain: 0, amb: 0.26 }); }
  // the body, and the coat's front: buttoned to the throat, open from the belt down
  { const T = [[8, -5], [12, 7], [14, 24], [19, 37, 1], [11, 36], [4, 20], [1, 0]].map(q => co(...q)), F = [[6, -2], [8, 16], [14, 35]].map(q => { const r = co(...q); return { x: r[0], y: r[1] }; }); a5Mass([['p', a5Sp(T, 6), 4, 0.7]], R.coat, { dir: 1.5, len: 13, wid: 1.8, grain: 0.14, amb: 0.1, folds: [{ p: F, w: 2.8, d: 0.34 }] }); a5Ln([{ x: T[3][0], y: T[3][1] }, { x: T[4][0], y: T[4][1] }], R.gold.t[3]); }
  a5Mass([['p', a5Sp([PT(C(-2, -15.4)), PT(C(-8.8, -11.6)), PT(C(-8.4, 0)), PT(C(-5.4, 9)), PT(h(-7.6, 2)), PT(h(7.6, 1)), PT(C(6, 8)), PT(C(8.2, -2)), PT(C(7.8, -11)), PT(C(3, -15.4))], 6), 8, 0.92]], R.coat, { dir: 1.4, len: 12, wid: 1.8, grain: 0.1, amb: 0.06, folds: [{ p: [C(-3, -11), C(-1, 2), h(-3, 0)], w: 2.8, d: 0.34 }, { p: [C(7, -6), C(4, 4), h(2, -1)], w: 2.4, d: 0.28 }] });
  a5Ln([C(3.6, -14), C(4.6, -3), C(3.4, 8), h(4, 0)], R.gold.t[3]); for (const y of [-11, -6, -1, 4]) { a5Dot(C(6.4, y).x, C(6.4, y).y, R.gold.t[4]); a5Dot(C(2, y).x, C(2, y).y, R.gold.t[3]); }
  a5Mass([['c', h(-7.8, -2.4), h(7.6, -3.4), 3, 3]], R.lin, { dir: 0, len: 6, grain: 0.14, amb: 0.14 }); a5Mass([['p', [h(1.4, -6.4), h(6.2, -6.8), h(6.6, 0), h(1.6, 0.4)].map(q => PT(q)), 1.8, 1]], R.gold, { grain: 0, amb: 0.26 });
  // the peacock's feather. Its eye's shut until the half
  { const F = [[-5, -1], [-9, 8], [-6, 17], [-10, 28]].map(q => { const r = hang(H, q[0], q[1], sw, cf * 0.9, 30, 3); return r; }); a5Mass([...a5Lock(F, 3.6, 0.5)], R.blk, { dir: 1.7, len: 5, wid: 1, grain: 0.4, amb: 0.24 }); const e = clbMix(F[2], F[3], 0.24); prPart(); prNoRim(); if (p.eye > 0.5) { G.fe = e; prEll(e, 3.6, 3.2, R.gem); prEll(e, 1.5, 1.6, a5R(['#08040a', '#08040a', '#08040a'])); prDot(clbOff(e, 0.8, -0.8), PK('#ffffff')); } else { prEll(e, 3.2, 2.8, R.blk); prLine(a5P(clbOff(e, -2.6, 0)), a5P(clbOff(e, 2.6, 0.4)), PK('#6c4ca8')); } }
  // the head: a high collar, eyes with a light of their own
  a5Mass([['c', C(0.8, -12), Q(-1, 4), 2.9, 2.8]], R.skin, { grain: 0, amb: 0 });
  a5Mass([['c', Q(-3.2, -3), Q(0, -4.6), 6.8, 6.6]], R.hair, { dir: 1.8, len: 9, wid: 1.05, grain: 0.26, amb: 0.14 }); a5eFace(hd, NAD_FP || (NAD_FP = a5Pal({ a: '#442420', s: '#785038', S: '#a87850', T: '#e8b888', b: '#1a1032', k: '#0a0414', i: '#c88cff', w: '#ffffff', q: '#946444' })), p.ey > 0.5 ? 'shut' : 'open', p.tip || 0); void NAD_FP2;
  { const fr = L => L.map(([x, y]) => hang(hd, x, y, sw * 0.7, hf * 0.62, 26, 40)); a5Mass([...a5Lock(fr([[0, -10.6], [5.6, -9.6], [8.4, -4], [7.8, 6], [9, 16]]), 2.3, 0.5), ...a5Lock(fr([[-1, -10.4], [-6, -7], [-8, 1], [-7, 12], [-9, 24]]), 3, 0.5), ...a5Lock([Q(1, -10.4), Q(3.8, -7.4), Q(3.4, -3.4)], 1.7, 0.5)], R.hair, { dir: 1.6, len: 11, wid: 1.05, grain: 0.26, amb: 0.2 }); }
  a5Mass([['c', Q(-7, -8.4), Q(6.6, -9), 1.1, 1.1]], R.gold, { grain: 0, amb: 0.3 }); a5Mass([['p', [Q(2.6, -11.6), Q(4.6, -8.8), Q(2.8, -5.6), Q(1, -8.6)].map(q => PT(q)), 1.4, 1]], R.gem, { grain: 0, amb: 0.3 });
  a5Mass([['p', a5Sp([PT(Q(5.6, 5.6), 1), PT(Q(0, 7.6)), PT(Q(-7.4, 3), 1), PT(C(-6.8, -13)), PT(C(0, -11)), PT(C(6, -12))], 5), 3.4, 0.9]], R.coat, { dir: 0.4, len: 8, grain: 0.08, amb: 0.14 }); a5Ln([Q(5.6, 5.8), Q(0, 7.8), Q(-7.2, 3.4)], R.gold.t[3]);
  // the near arm: the fist with the moon's chain in it
  arm(G.sR, G.eR, G.hR, 0, p.bo > 0.5);
  return G;
}
nadMan = nadBodyOf;
}
// the light: from the moon behind, white, violet from the front, and darker toward the feet. (One pass)
const NAD_SUN = hexRGB('#fff0ff'), NAD_COOL = hexRGB('#8c5cf0'), NAD_TO = hexRGB('#140a30');
function nadLight(flash = 0) {
  const { SW, col, id, w, h, nr } = PR, S = NAD_SUN, C = NAD_COOL, T = NAD_TO; let top = h, bot = 0; for (let y = 0; y < h; y++) { const o = y * SW; for (let x = 0; x < w; x++) if (col[o + x]) { if (y < top) top = y; bot = y; break; } } const H = bot - top || 1, up = nadLight.up || (nadLight.up = new Uint8Array(SW)); up.fill(0);
  for (let y = top; y <= bot; y++) { const o = y * SW, deep = (y - top) / H, dk = 0.02 + 0.13 * deep; let run = 0; for (let x = 0; x < w; x++) { const i = o + x, c = col[i]; if (!c) { run = 0; up[x] = 0; continue; } run++; const u1 = !up[x]; up[x] = 1; if (nr[id[i]]) continue;
    let r = c & 255, q = (c >> 8) & 255, b = (c >> 16) & 255; const lum = (r * 0.3 + q * 0.59 + b * 0.11) / 255; r += (T[0] - r) * dk; q += (T[1] - q) * dk; b += (T[2] - b) * dk; let z = 0, z2 = 0; const n = hash2((x + y) / 5 | 0, (y - x) / 7 | 0, 9), f1 = x + 1 >= w || !col[i + 1], f2 = x + 2 >= w || !col[i + 2];
    if (run === 1 && n > 0.14) z = 0.6 + 0.3 * lum; else if (u1 && !f1 && n > 0.2) z = 0.4 + 0.26 * lum; else if (run === 2 && n > 0.5) z = 0.24; else if (f1 && n > 0.2) z2 = 0.56; else if (f2 && n > 0.55) z2 = 0.22;
    if (z) { r += (S[0] - r) * z; q += (S[1] - q) * z; b += (S[2] - b) * z; } else if (z2) { r += (C[0] - r) * z2; q += (C[1] - q) * z2; b += (C[2] - b) * z2; }
    if (flash > 0) { r += (255 - r) * flash; q += (240 - q) * flash; b += (255 - b) * flash; } col[i] = (0xff000000 | (Math.round(b) << 16) | (Math.round(q) << 8) | Math.round(r)) >>> 0; } }
}
// ---------------------------------------------------------------- one drawing. What comes back: { c, w, h, ox, oy, L: the hand with the weight, R: the one with the moon, H hips, D head, FF FB the feet }
const NAD_KEPT = new Map(); let NAD_DREW = 0;
function nadShot(p) {
  prBegin(...NAD_BOX); const G = nadMan(p); nadLight(p.fl || 0); const { SW, col, ox, oy } = PR, [x0, y0, x1, y1] = prCrop(); prOutline(); const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), o = new Uint32Array(im.data.buffer); for (let y = 0; y < h; y++) o.set(col.subarray((y + y0) * SW + x0, (y + y0) * SW + x0 + w), y * w); g.putImageData(im, 0, 0);
  return { c, w, h, ox: x0 + ox, oy: y0 + oy, L: G.hL, R: G.hR, EL: G.eL, ER: G.eR, H: { x: p.hx, y: p.hy }, C: { x: p.cx, y: p.cy }, D: G.hd, FF: G.aF, FB: G.aB, FE: G.fe || null, use: 0 };
}
// (how fine each number of a pose is told apart: two poses that round to the same are one drawing)
const NAD_FINE = { hx: 2, hy: 2, cx: 2, cy: 2, cl: 4, ff: 3, ffu: 3, fb: 3, fbu: 3, lx: 2.5, ly: 2.5, rx: 3, ry: 3, er: 2, el: 2, tip: 8, tf: 14, tb: 14, hs: 0.25, hf: 0.2, cf: 0.2, wv: 1, fl: 0.25, fo: 1, bo: 1, ey: 1, eye: 1 }, NAD_KEYS = Object.keys(NAD_FINE);
const nadKey = p => { let k = ''; for (const c of NAD_KEYS) k += Math.round((p[c] || 0) / NAD_FINE[c]) + ','; return k; };
function nadPic(p) { const k = nadKey(p); let D = NAD_KEPT.get(k); if (!D) { const q = {}; for (const c of NAD_KEYS) q[c] = Math.round((p[c] || 0) / NAD_FINE[c]) * NAD_FINE[c]; q.er = q.er < 0 ? -1 : 1; q.el = q.el < 0 ? -1 : 1; D = nadShot(q); if (NAD_KEPT.size > 460) { let n = 0; for (const e of NAD_KEPT.keys()) { NAD_KEPT.delete(e); if (++n > 130) break; } } NAD_KEPT.set(k, D); NAD_DREW++; } return D; }
// ---------------------------------------------------------------- the weight: pointed, as long as a forearm. a: which way it hangs on the screen (degrees, 90 down, -90 up, 180 to the left), k how big
const NAD_WT = new Map(), NAD_WTC = ['#08040e', '#1c1430', '#443466', '#8c78bc', '#e4d4ff', '#ffffff'].map(PK);
function nadWeightPic(a, k = 1, hot = 0) {
  const A = ((Math.round(a / 6) * 6) % 360 + 360) % 360, K = Math.round(k * 4) / 4, h1 = hot > 0.5 ? 1 : 0, key = A + ',' + K + ',' + h1; let D = NAD_WT.get(key); if (D) return D; const N = Math.ceil(42 * K) + 6, c = arPaint(N * 2, N * 2, N, N), co = Math.cos(A * D2R), s = Math.sin(A * D2R), T = NAD_WTC, V = [PK('#b07cff'), PK('#f0dcff')];
  for (let y = -N; y < N; y++) for (let x = -N; x < N; x++) { const l = x * co + y * s, r = -x * s + y * co, t = l / K, hw = (t < -3 || t > 38 ? 0 : t < 0 ? 2.2 : t < 4 ? 2.6 + t * 1.1 : t < 11 ? 7 + (t - 4) * 0.32 : 9.3 * (1 - (t - 11) / 27)) * K; if (hw <= 0 || Math.abs(r) > hw) continue; const n = r / hw, up = -(n) * (co * -0.7 + s * 0) + n * 0, lt = n * (-s * -0.55 + co * -0.8); void up; let q = lt > 0.72 ? 5 : lt > 0.3 ? 4 : lt > -0.2 ? 3 : lt > -0.66 ? 2 : 1; if (t > 4.2 && t < 5.8) q = 0; if (t < 0) q = lt > 0 ? 4 : 2; let col = T[q]; if (t > 10 && Math.abs(r) < 1.5 * K * (1 - (t - 10) / 28) + 0.6) col = Math.abs(r) < 0.7 || h1 ? V[1] : V[0]; c.put(x, y, col); }
  const P = c.P, W = N * 2, src = P.slice(), dk = PK('#040208'); for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!src[i] && (src[i - 1] || src[i + 1] || src[i - W] || src[i + W])) P[i] = dk; } D = { c: c.done(), n: N }; if (NAD_WT.size > 320) NAD_WT.clear(); NAD_WT.set(key, D); return D;
}
const nadWeight = (q, x, y, a, k = 1, hot = 0) => { const D = nadWeightPic(a, k, hot); q.drawImage(D.c, Math.round(x) - D.n, Math.round(y) - D.n); };
// ---------------------------------------------------------------- one link by itself. kind: 'i' iron, 'g' gold (those are the ones you count), 'b' broken. a in degrees, s half as long as it is
const NAD_LK = new Map(); function nadLinkPic(kind, a, s, flat) {
  const A = ((Math.round(a / 9) * 9) % 180 + 180) % 180, S = Math.round(s * 2) / 2, key = kind + A + ',' + S + ',' + (flat ? 1 : 0); let c = NAD_LK.get(key); if (c) return c; const N = Math.ceil(S) + 3, P = arPaint(N * 2, N * 2, N, N); munRing(0, 0, S, A * D2R, flat, (x, y, k) => P.put(x, y, k), kind === 'g' ? MUN_GD : MUN_IR, kind === 'g' ? { lx: 0.35, ly: -0.7, lz: 0.6, amb: 1, gain: 3.6, th: 0.25, wd: 0.72, seed: 3 } : { lx: 0.35, ly: -0.7, lz: 0.6, amb: 1, gain: 4.4, seed: 3 }); if (kind === 'g') { const Q = P.P, W = N * 2, src = Q.slice(), dk = PK('#0c0404'); for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!src[i] && (src[i - 1] || src[i + 1] || src[i - W] || src[i + W])) Q[i] = dk; } }
  c = P.done(); c.n = N; if (NAD_LK.size > 700) NAD_LK.clear(); NAD_LK.set(key, c); return c;
}
// a chain along L [{x, y} ..], links s half as long. off: how far it's run through
function nadChainOn(q, L, s = 3.2, off = 0) {
  let n = 0, go = off % (s * 2.4); for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 0.01) continue; const an = Math.atan2(dy, dx) / D2R; while (go <= l) { const x = a.x + dx * go / l, y = a.y + dy * go / l, c = nadLinkPic('i', an, s, !(n & 1)); q.drawImage(c, Math.round(x) - c.n, Math.round(y) - c.n); n++; go += s * 1.2; } go -= l; }
}
// points of a rope from a to b that hangs through by sag, or is thrown out to one side by it
const nadRope = (a, b, sag = 0, n = 10, side) => { const L = [], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = side ? -dy / l : 0, ny = side ? dx / l : 1; for (let i = 0; i <= n; i++) { const u = i / n, k = sag * 4 * u * (1 - u); L.push({ x: a.x + dx * u + nx * k, y: a.y + dy * u + ny * k }); } return L; };
// ================================================================ the poses everything's made of. 'rest' has all of it, the others only what's different
const NAD_POSE = {
  rest: { hx: 0, hy: -59, cx: -5, cy: -82, cl: -9, ff: 13, ffu: 0, fb: -13, fbu: 0, lx: 37, ly: -90, el: 1, rx: -31, ry: -86, er: -1, tip: 6, tf: 14, tb: 4, hs: 0.1, hf: 0, cf: 0, fo: 0, bo: 0, ey: 0, eye: 0, fl: 0, wv: 0 },
  up: { hx: -2, hy: -59, cx: -7, cy: -81, cl: -15, ff: 18, fb: -16, lx: 32, ly: -111, el: 1, rx: -31, ry: -74, tip: 18, hs: -0.1 },
  dip: { hx: 0, hy: -47, cx: 7, cy: -69, cl: 18, ff: 21, fb: -21, lx: 25, ly: -48, rx: -26, ry: -78, tip: -10, hs: 0.2 },
  left: { hx: 7, hy: -49, cx: 13, cy: -71, cl: 21, ff: 38, fb: -34, lx: 56, ly: -84, rx: -22, ry: -78, tip: -4, hs: 0.7, cf: 0.2, tb: 30 },
  cock: { hx: -6, hy: -53, cx: -15, cy: -75, cl: -25, ff: 24, fb: -22, lx: -2, ly: -118, el: -1, rx: -37, ry: -68, tip: 8, hs: -0.3 },
  kick: { hx: 0, hy: -63, cx: -6, cy: -86, cl: -10, ff: 4, fb: -8, fbu: 29, lx: 27, ly: -119, el: -1, rx: -34, ry: -112, er: 1, tip: -6, hf: 0.9, cf: 0.72, tf: 60, tb: 50 },
  stomp: { hx: 0, hy: -63, cx: -5, cy: -86, cl: -8, ff: 5, fb: -7, fbu: 28, lx: 29, ly: -62, el: 1, rx: -36, ry: -113, er: 1, tip: -6, hf: 0.9, cf: 0.72, tf: 60, tb: 50 },
  fall: { hx: 0, hy: -57, cx: -3, cy: -80, cl: -6, ff: 13, ffu: 5, fb: -12, fbu: 15, lx: 41, ly: -102, rx: -40, ry: -99, er: 1, el: -1, tip: 2, hf: 0.8, cf: 0.6, tf: 44, tb: 44 },
  land: { hx: -2, hy: -35, cx: 8, cy: -55, cl: 26, ff: 24, fb: -23, lx: 35, ly: -30, rx: -33, ry: -66, tip: -14, hf: 0.2, cf: 0.36 },
  whirl: { hx: -3, hy: -54, cx: -11, cy: -76, cl: -23, ff: 25, fb: -23, lx: 14, ly: -128, el: -1, rx: -34, ry: -68, tip: 14, hs: 0.4, cf: 0.16 },
  down: { hx: 9, hy: -44, cx: 20, cy: -64, cl: 34, ff: 40, fb: -36, lx: 49, ly: -33, rx: -14, ry: -76, tip: -16, hs: 0.5, tb: 34, cf: 0.2 },
  grab: { hx: -4, hy: -52, cx: -11, cy: -74, cl: -23, ff: 22, fb: -23, lx: -17, ly: -96, el: 1, rx: -34, ry: -104, er: -1, tip: 2, hs: -0.2 },
  haul: { hx: 6, hy: -43, cx: 29, cy: -60, cl: 46, ff: 40, fb: -46, lx: 56, ly: -62, rx: 47, ry: -73, er: 1, el: 1, tip: -26, hs: 0.5, tb: 46, cf: 0.2 },
  wind: { hx: 0, hy: -59, cx: -3, cy: -82, cl: -4, ff: 16, fb: -15, lx: 27, ly: -101, el: 1, rx: 17, ry: -88, er: 1, tip: 0 },
  spread: { hx: 0, hy: -56, cx: -4, cy: -79, cl: -8, ff: 22, fb: -20, lx: 41, ly: -99, el: 1, rx: -30, ry: -100, er: -1, tip: 8, hs: 0.2, cf: 0.36, hf: 0.2 },
  let: { hx: -1, hy: -61, cx: -5, cy: -85, cl: -10, ff: 10, fb: -10, lx: 30, ly: -66, rx: -20, ry: -134, er: 1, tip: 20, bo: 1, hf: 0.1 },
  hung: { hx: 3, hy: -52, cx: 0, cy: -75, cl: 8, ff: 8, ffu: 5, fb: -6, fbu: 12, lx: 24, ly: -44, rx: -13, ry: -131, er: 1, tip: -34, tf: 64, tb: 64, ey: 1, hs: 0.1 },
  sit: { hx: -10, hy: -9, cx: -17, cy: -31, cl: -18, ff: 42, fb: 12, lx: 14, ly: -27, el: 1, rx: -37, ry: -5, er: -1, tip: 24, cf: 0.5, tf: -30, tb: 6, bo: 1, hs: 0.2 },
};
const nadPo = (n, o) => { const r = Object.assign({}, NAD_POSE.rest, NAD_POSE[n], o); delete r.wv; delete r.eye; delete r.fl; return r; };
// with nothing going on, in each part of the fight. x, y, z: where the feet are (z: how high over the floor) · tu: how far it's all turned over, degrees · wa: where the weight hangs (90 down, -90 up, 180 to the left), wl how much chain, wk how big
const NAD_RESTS = [nadPo('rest'), nadPo('rest', { cx: -7, cl: -13, lx: 38, ly: -94, rx: -23, ry: -113, er: -1, tip: 11, hf: 0.16, cf: 0.3, hs: 0.2 }), nadPo('rest', { hy: -55, cy: -77, cx: -2, cl: -4, ff: 17, fb: -17, lx: 36, ly: -92, rx: -24, ry: -56, er: -1, tip: 0, bo: 1, hs: 0.16 })];
// (breathing is a loop of thirty drawings, so once they're made just standing there costs nothing)
const NAD_BR = 6.5;
function nadRest(t, p) { const ph = (Math.floor(t * NAD_BR + 1e-6) % 30) / 30 * 6.2832, b = Math.sin(ph), c = Math.sin(ph + 1), R = Object.assign({ x: NAD_X, y: FIGHT_Y, z: 0, tu: 0, mi: 0, wa: 90 + 2.5 * Math.sin(t * 1.9), wl: p === 2 ? 36 : 27, wk: 1, gone: 0 }, NAD_RESTS[p] || NAD_RESTS[0]); R.cy += 1.1 * b; R.hy += 0.5 * b; R.ly += 1.6 * c; R.ry += 0.9 * b; return R; }
// ================================================================ now
// NAD_DO[id](M, a, v): what's done in an attack, keys for arAt · NAD_SCENE(v, t) -> { id: 'come' or 'fall', s } · NAD_MORE: (S, v, t), what's different after the pose is worked out · NAD_MOONAT(S): where on the screen the chain's fast to the moon, or null for no moon
// NAD_END[id](M, T, S): from the last hit on. T: { L: when it landed, q: true if you're all striking back (then everybody's down again at once), b0: the weight swings back, b1: everything falls, b2: it's all where it was }
const nadTail = a => { const L = a.lastL - a.t0, w = a.tailLate || 0, sm = View.slowmo, q = w > 0.15 || !!(sm && sm.t0 > a.lastL - 0.12); return q ? { L, q, b0: L - 0.02, b1: L + 0.004, b2: L + 0.2 } : { L, q, b0: L + 0.16 + w, b1: L + 0.7 + w, b2: L + 1.3 + w }; };
const NAD_END = {}, NAD_DO = {}, NAD_MORE = []; let NAD_SCENE = () => null, NAD_MOONAT = S => (S.p === 2 ? null : S.p === 1 ? { x: 512, y: 128 } : { x: 541, y: 171 });
const nadV = () => { const F = typeof View !== 'undefined' && View.F, u = F && nadOf(F); return u ? View.of(u) : null; }, nadActOf = v => { const F = View.F, a = F && F.act && F.act.actor === v.u ? F.act : null; return a && a.sf && a.sf.st ? a : null; };
// (the pictures' clock doesn't stop at the last hit while you're all striking back)
// (stop: nobody's left standing in the middle of the big move, so it stays where it was)
const nadSof = (v, a, t) => { const s = arS(v, a, t), z = a.done && a.lastL ? Math.max(s, t - a.t0) : s, M = a.sf && a.sf.st; return M && M.stop != null ? Math.min(z, M.stop) : z; };
const nadFrames = K => { const L = [-9]; for (const [T, , d = 0.2] of K) { const n = clamp(Math.round(d * 15), 1, 6); for (let i = 0; i < n; i++) L.push(T - d * i / n); } return L.sort((a, b) => a - b); };
const NAD_BODY = ['hx', 'hy', 'cx', 'cy', 'cl', 'ff', 'ffu', 'fb', 'fbu', 'lx', 'ly', 'rx', 'ry', 'er', 'el', 'tip', 'tb', 'tf', 'hs', 'hf', 'cf', 'fo', 'bo', 'ey'];
// (pulled off the floor by the moon. When there isn't one it's the weight: nothing's holding it any more, so it goes up, and Nadir's left dangling from it)
const NAD_OPEN = [nadPo('hung', { z: 27 }), nadPo('hung', { z: 46 }), nadPo('rest', { z: 12, tu: 66, lx: 42, ly: -100, rx: -44, ry: -90, wa: 266, wl: 23, tip: -30, x: 474, ff: 14, ffu: 14, fb: -10, fbu: 4, ey: 1 })];
// knocked back, in four steps: k 1 as it lands
function nadHurt(P, k) { P.cl -= 12 * k; P.cx -= 6 * k; P.hx -= 2 * k; P.tip += 12 * k; P.lx -= 5 * k; }
function nadNow(v, t) {
  let S = v.naS; if (!S || S.F !== View.F) S = v.naS = { F: View.F, t: -1, H: {}, tp: -9, wT: 0 }; if (S.t === t) return S; const dt = S.t < 0 ? 0 : clamp(t - S.t, 0, 0.1); S.t = t; S.dt = dt;
  const sc = NAD_SCENE(v, t), a = sc && sc.id === 'fall' ? null : nadActOf(v) || (S.a && S.id === 'moon' && View.F.over === 'lost' ? S.a : null), M = a && a.sf.st, id = M ? M.id : sc ? sc.id : null, key = a || id, p = M && !a.done ? M.p : v.u.nadP || 0, R0 = nadRest(t, p); S.a = a; S.M = M; S.id = id; S.p = p;
  if (S.for !== key) { S.for = key; S.inD = id === 'come' ? 0.001 : id === 'fall' ? 0.2 : 0.08; S.K = id && NAD_DO[id] ? NAD_DO[id](M, a, v).sort((x, y) => x[0] - y[0]) : null; S.fr = S.K ? nadFrames(S.K) : null; S.tl = null; }
  // (the last hit's landed: from here on it depends on whether you're all striking back)
  if (S.K && a && a.done && a.lastL && !S.tl && (!M || M.stop == null)) { S.tl = nadTail(a); const f = NAD_END[id]; if (f) { S.K = S.K.filter(k => k[0] <= S.tl.L + 0.02).concat(f(M, S.tl, S)).sort((x, y) => x[0] - y[0]); S.fr = nadFrames(S.K); } }
  S.s = a ? nadSof(v, a, t) : sc ? sc.s : 0; const P = Object.assign({}, smiPoseOf(S.H, t, R0, S.K, { in: S.inD, out: 0.42, src: key || 'rest' + p, s: S.s })); P.t = t; S.still = !S.K;
  if (S.K && t - S.H.t0 > S.inD) { let i = 1; const f = S.fr; while (i < f.length && f[i] <= S.s) i++; const q = f[i - 1], nx = f[i]; for (const c of NAD_BODY) P[c] = arAt(S.K, c, q, R0[c]); S.still = !(nx - S.s < 0.16) && S.s - q > 0.1; }
  const h = lmnHit(v, t, 0.3), hq = Math.ceil(h * 4) / 4; if (h > 0) { if (!S.K) { const R = NAD_RESTS[p] || NAD_RESTS[0]; for (const c of ['cy', 'hy', 'ly', 'ry']) P[c] += R[c] - R0[c]; } nadHurt(P, hq); P.x += 6 * h; P.wa += 22 * h * Math.sin(t * 22); S.still = false; } S.flash = h > 0.6 ? (h - 0.6) * 1.6 : 0; P.wv = h > 0 ? 0 : !S.K ? Math.floor(t * NAD_BR + 1e-6) % 6 : S.still ? 2 * (Math.floor(t * 4.5) % 3) : 0;
  // (up in a jerk, and as the next attack starts Nadir drops again, faster and faster)
  { const w = id ? 0 : Math.max(arOpenK(v, t), lmnDaze(v, t)), w0 = S.opv || 0; S.opv = w >= w0 ? w : Math.max(w, w0 - dt / 0.36); const d = S.op = 1 - (1 - S.opv) * (1 - S.opv), J = v.naLk; if (d > 0) { if (J && t >= J.t0 && t - J.t0 < 1.2) P.z += 8 * d * Math.exp(-(t - J.t0) * 4) * Math.abs(Math.cos((t - J.t0) * 13)); const O = NAD_OPEN[p] || NAD_OPEN[0]; for (const c in O) P[c] = lerp(P[c], O[c], d); P.z += 3 * d * Math.sin(t * 2.1); P.x += 3 * d * Math.sin(t * 1.3); P.tu += d * (p === 2 ? 10 * Math.sin(t * 0.9) : 5 * Math.sin(t * 1.3)); } }
  S.P = P; P.eye = (id === 'half' ? S.s >= NAD_HALF.eye : p > 0) ? 1 : 0; for (const k of ['row', 'hide', 'noTwin', 'dy', 'atX', 'noW', 'noL', 'moon', 'lk', 'sag', 'taut', 'apart', 'noPc', 'noFloor', 'noTr', 'wOver']) S[k] = null; S.PRE = true;
  { const k = nadKey(P); let D = NAD_KEPT.get(k); if (!D) { if (S.D && t - S.tp < 0.05 && dt > 0) D = S.D; else { D = nadPic(P); S.tp = t; } } D.use = t; S.D = D; S.X = Math.round(P.x); S.Y = Math.round(P.y - P.z + (S.dy || 0)); S.tu = ((P.tu % 360) + 360) % 360; if (S.tu > 359.4) S.tu = 0; S.over = P.mi > 0.5; S.hand = nadPt(S, D.L); S.grip = nadPt(S, D.R); S.mid = { x: S.X, y: S.Y - 54 }; }
  for (const f of NAD_MORE) f(S, v, t);
  // the weight on its chain
  { const w = P.wa * D2R, l = P.wl; S.wt = { x: S.hand.x + Math.cos(w) * l, y: S.hand.y + Math.sin(w) * l, a: P.wa }; const o = S.wOver; S.wHid = !!(o && o.hide); if (o && o.o) { S.wt = { x: lerp(S.wt.x, o.o.x, o.k), y: lerp(S.wt.y, o.o.y, o.k), a: o.k > 0.5 ? o.o.a : P.wa }; } }
  if (S.moon == null) S.moon = NAD_MOONAT(S); return S;
}
// a point of the drawing, on the screen. It turns about the middle of the body, 54 over the feet, and it's mirrored so Nadir always looks to the left, on the ceiling too
const nadPt = (S, o) => { const x = S.over ? o.x : -o.x, y = o.y + 54, c = Math.cos(S.tu * D2R), s = Math.sin(S.tu * D2R); return { x: S.X + x * c - y * s, y: S.Y - 54 + x * s + y * c }; };
function nadBodyPut(q, S, up) { const D = S.D; q.save(); q.imageSmoothingEnabled = false; q.translate(S.X, S.Y - 54); if (up) { q.translate(0, 54); q.scale(1, -1); q.translate(0, -54); } if (S.tu === 180) q.scale(-1, -1); else if (S.tu) q.rotate(S.tu * D2R); q.scale(S.over ? 1 : -1, 1); q.drawImage(D.c, D.ox, D.oy + 54); if (S.flash > 0 && !up) { q.globalCompositeOperation = 'lighter'; q.globalAlpha *= Math.min(0.8, S.flash); q.drawImage(D.c, D.ox, D.oy + 54); } q.restore(); }
// ---------------------------------------------------------------- the chain to the moon: four big links, the ones that are left in gold. After the moon's gone they're the weight's own
const NAD_LKS = 7.5, NAD_LKD = 16.5;
function nadLinksAt(S) { const n = S.lk ?? S.F.units.find(nadIs).nadL ?? 4; return clamp(Math.round(n), 0, 4); }
function nadChainDraw(q, S, t) {
  const m = S.moon; if (!m || S.noL) return; const g = S.grip, dx = m.x - g.x, dy = m.y - g.y, l = Math.hypot(dx, dy) || 1, ta = clamp((S.op || 0) + (S.taut || 0), 0, 1), L = nadRope(g, m, (S.sag ?? 5) * (1 - ta) * Math.min(1, l / 90), 14), n = nadLinksAt(S), D = Math.min(NAD_LKD, l / 4.05); let d = 0; const at = k => { let r = k; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], e = Math.hypot(b.x - a.x, b.y - a.y); if (r <= e || i === L.length - 1) return { x: lerp(a.x, b.x, r / e), y: lerp(a.y, b.y, r / e), a: Math.atan2(b.y - a.y, b.x - a.x) / D2R }; r -= e; } return { x: m.x, y: m.y, a: 0 }; }; void d; const shk = ta > 0.5 ? Math.sin(t * 60) * 0.6 : 0;
  // small iron between them, and on from there all the way up
  let j = 0; for (let k = 4 * D + 1; k < l; k += 5.4) { const o = at(k), c = nadLinkPic('i', o.a, 3.6, !(j++ & 1)); q.drawImage(c, Math.round(o.x) - c.n, Math.round(o.y + shk) - c.n); }
  for (let i = 0; i < 5; i++) { const o = at(i * D + (i ? 0 : 1)), c = nadLinkPic('i', o.a, 3.6, false); q.drawImage(c, Math.round(o.x) - c.n, Math.round(o.y + shk) - c.n); }
  // (a broken one's only a thin bit of iron. They go from the moon's end)
  for (let i = 0; i < 4; i++) { const o = at((i + 0.5) * D), on = i < n, c = nadLinkPic(on ? 'g' : 'i', o.a, on ? NAD_LKS : 3.8, true); q.drawImage(c, Math.round(o.x) - c.n, Math.round(o.y + shk) - c.n); }
  S.lkAt = i => at((i + 0.5) * D);
}
function nadWeightDraw(q, S, t) {
  if (S.noW || S.wHid || !S.wt) return; const h = S.hand, w = S.wt, a = w.a * D2R, L = nadRope(h, w, S.wsag || 0, S.wsag ? 9 : 2, true); if (S.p === 2 && !S.moon) { const n = nadLinksAt(S), l = Math.hypot(w.x - h.x, w.y - h.y) || 1; nadChainOn(q, L, 3); for (let i = 0; i < n; i++) { const k = (i + 0.5) / 4, c = nadLinkPic('g', w.a, Math.min(5, l / 7.4), true); q.drawImage(c, Math.round(lerp(h.x, w.x, k)) - c.n, Math.round(lerp(h.y, w.y, k)) - c.n); } S.lkAt = i => ({ x: lerp(h.x, w.x, (i + 0.5) / 4), y: lerp(h.y, w.y, (i + 0.5) / 4), a: w.a }); } else nadChainOn(q, L, 3.1); void a; void t; nadWeight(q, w.x, w.y, w.a, S.P.wk, S.hot || 0);
}
function nadDraw(q, S, t) { if (S.hide || S.P.gone > 0.98) return; if (S.P.gone > 0) q.globalAlpha *= 1 - S.P.gone; nadChainDraw(q, S, t); nadBodyPut(q, S); nadWeightDraw(q, S, t); }
// (upside down in the glass)
function nadTwin(q, S) { if (S.hide || S.noTwin || S.P.gone > 0.5 || S.P.z > 90) return; const Y = Math.round(S.P.y), up = Y - S.Y; q.save(); q.beginPath(); q.rect(-10, Y, AW + 20, AH - Y + 10); q.clip(); q.globalAlpha *= 0.3; const s0 = S.Y; S.Y = Y + up; nadBodyPut(q, S, true); S.Y = s0; if (S.wt && !S.noW) { const o = 2 * Y; nadWeight(q, S.wt.x, o - S.wt.y, -S.wt.a, S.P.wk); } q.restore(); }
// ---------------------------------------------------------------- the drawings are made ahead of time, one now and then, while nothing's going on
const NAD_AH = { L: null, F: null, t: 0 }; let nadAheadMore = () => {};
// (the plan for the i-th way of doing an attack, without anything of the fight being touched: everything it's given is a copy)
function nadFake(u, id, i) { const m = MOVES[id]; if (!m || !m.prep) return null; try { const F = Object.create(View.F), A = Object.create(u); let n = i * 7 + 3; A.mem = {}; F.rng = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; }; F.jgBeat = i; F.emit = () => {}; const a = { id, move: m, actor: A, target: View.F.units.find(h => h.side === 'hero'), blows: [], t0: 0, F }; a.want = a.target; m.prep(F, a); return a.sf && a.sf.st ? [a.sf.st, a] : null; } catch (e) { return null; } }
const nadAdd = (Q, P) => { const k = nadKey(P); if (!Q.seen.has(k) && !NAD_KEPT.has(k)) { Q.seen.add(k); Q.L.push(P); } };
function nadAhead(v, t) {
  const Q = NAD_AH, F = View.F; if (Q.F !== F) { Q.F = F; Q.L = null; Q.t = t + 0.4; } const busy = F.act && F.act.actor === v.u, S = v.naS; if (t < Q.t || busy || (S && t - S.tp < 0.05)) return; Q.t = t + (F.act ? 0.2 : 0.11); const now = v.u.nadP || 0; if (Q.p !== now) { Q.p = now; Q.L = null; }
  // (what this part of the fight needs, how Nadir just stands there first. One drawing at a time, or the plan of one attack)
  if (!Q.L) { Q.L = []; Q.seen = new Set(); Q.todo = []; for (const p of now ? [now] : [0, 1]) { for (let i = 0; i < 30; i++) { const R = nadRest((i + 0.5) / NAD_BR, p); R.wv = i % 6; R.eye = p > 0 ? 1 : 0; nadAdd(Q, R); } if (p === now) for (let i = 1; i < 5; i++) { const R = nadRest(0, p), Z = NAD_RESTS[p]; for (const c of ['cy', 'hy', 'ly', 'ry']) R[c] = Z[c]; nadHurt(R, i / 4); R.wv = 0; R.eye = p > 0 ? 1 : 0; nadAdd(Q, R); } }
    for (const id of now === 1 ? ['nadSide', 'nadDrop', 'nadTwo', 'nadAt', 'nadStones', 'nadMoon'] : ['nadUp', 'nadAt', 'nadStones', 'nadSwing', 'nadHeavy'].concat(now ? [] : ['nadHalf'])) for (let i = 0; i < (id === 'nadHalf' ? 1 : 3); i++) Q.todo.push([id, i]); return; }
  while (Q.L.length) { const P = Q.L.shift(); if (NAD_KEPT.has(nadKey(P))) continue; nadPic(P); return; }
  const n = Q.todo.shift(), o = n && nadFake(v.u, n[0], n[1]); if (!o) return; let K = null; try { K = NAD_DO[o[0].id] && NAD_DO[o[0].id](o[0], Object.assign(o[1], { fake: true }), v); } catch (e) { void e; } if (!K) return;
  K.sort((x, y) => x[0] - y[0]); const late = /nadHalf|nadSide|nadDrop|nadTwo|nadMoon/.test(n[0]), R = nadRest(0, now), fr = nadFrames(K); fr.forEach((s, i) => { if (s < 0) return; const P = {}; for (const c of NAD_BODY) P[c] = arAt(K, c, s, R[c]); P.wv = 0; P.eye = late || now ? 1 : 0; nadAdd(Q, P); if ((fr[i + 1] || s) - s > 0.36) for (const w of [2, 4]) nadAdd(Q, Object.assign({}, P, { wv: w })); });
}
if (typeof a5Art === 'function' && typeof View !== 'undefined') {
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), Pz = edgPoser(st), POSES = { idle: Pz({}), guard: Pz({}), hurt: Pz({ lean: -4 }), daze: Pz({}) }, none = p => { void p; prBegin(-1, -1, 1, 1); };
  const A = a5Art('arNadir', POSES, none, { dark: true, hitY: 72, hitX: 6, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; if (!View.F || !v.u || !nadIs(v.u)) return; const S = nadNow(v, t), P = S.P, x = Math.round(P.x); if (S.atX != null || S.moved || Math.abs(x - v.u.x) > 10 || P.z > 16 || S.tu) { v.x = clamp(S.atX ?? x, 60, 600); S.moved = Math.abs(x - v.u.x) > 3 || P.z > 6 || S.tu > 0; if (S.moved) arTag(v, t, Math.round(clamp(P.z + 122 + v.u.y - P.y, 60, 190))); } }, art: { tall: 112, wide: 46, front: 24, mass: 1.4, camTall: 270, planted: true, blurK: () => 0, face: { x: 66, y: 57, size: 66 }, hurt: () => ({}), noTag: () => { const v = nadV(), S = v && v.naS; return !!S && !!S.hide; }, glowOf: (v, t, out) => { const S = v.naS; void t; if (!S || !S.wt || S.hide || S.noW || S.P.gone > 0.5) return; out.push({ x: S.wt.x, y: S.wt.y, r: 44, col: [170, 110, 255], a: 0.13 + 0.2 * (S.hot || 0) }); } } });
  Object.defineProperty(A, 'hitX', { get: () => { const v = nadV(), S = v && v.naS; return S && S.D ? v.x - nadPt(S, S.D.C).x + 4 : 6; }, configurable: true }); Object.defineProperty(A, 'hitY', { get: () => { const v = nadV(), S = v && v.naS; return S && S.D ? v.y - nadPt(S, S.D.C).y - 4 : 72; }, configurable: true });
  // (where the body really is, for everybody who hits back)
  const hook = () => { const h0 = View.posHook; if (h0 && h0.nad) return; const h = function (v, t) { const r = h0 ? h0.call(this, v, t) : null; if (r || !v.u || v.u.kind !== 'arNadir' || !this.F) return r; const S = nadNow(v, t); if (Math.abs(S.P.x - v.u.x) < 8 && S.P.z < 10) return r; return { x: clamp(S.P.x, 90, 560), y: clamp(S.P.y, 214, 334), up: 0 }; }; if (h0) for (const k in h0) h[k] = h0[k]; h.nad = true; View.posHook = h; }; hook();
  const c0 = View.contactAt; View.contactAt = function (a) { const u = a && a.target; if (!u || u.kind !== 'arNadir' || !this.F) return c0.apply(this, arguments); const S = nadNow(this.of(u), this.F.t); if (!S || !S.D) return c0.apply(this, arguments); const o = nadPt(S, S.D.C); return { x: o.x - 5, y: o.y + 4 }; };
  const rs0 = View.reset; View.reset = function () { hook(); const r = rs0.apply(this, arguments), u = this.F && nadOf(this.F); if (!u) return r; const v = this.of(u); v.naS = null; sfkProp(v, '!nadB', () => { const S = nadNow(v, View.F.t); return S.row ?? S.P.y + 0.4; }, (q, t) => { nadDraw(q, nadNow(v, t), t); nadAhead(v, t); nadAheadMore(v, t); }); return r; };
}
