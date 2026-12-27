'use strict';
// Their portraits, for the turn order and the Arena's screens (docs/plan/87-arena-stone-fire-sky.md 2.5): the lion in the first half, him in the second. Painted from their own drawings the first time each is needed.
//   lmnFace(late) -> a 140 by 144 canvas. The face is where ART.arLion.face says. On the stage his whole head is nine pixels, so his is a head of its own (lmnBust)
function lmnFace(late) {
  const c = document.createElement('canvas'); c.width = 140; c.height = 144; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const S = { L: {}, M: {}, foot: [], t: 1, dt: 0 };
  if (late) { const B = lmnBust(); q.drawImage(B.c, 0, 0); return c; }
  const P = S.P = Object.assign({}, LMN_LNUM, { ny: 0.24, hy: 0.2, hp: -0.12, np: 0.06 }); for (let i = 0; i < 20; i++) S.R = lmnBones(P, lmnFeet(S, P, 0.03)); S.R.tail = lmnTailNow(S, S.R, P, 0, 1); const B = lmnBuf(470, 350); lmnLion(B, S.R, { t: 1, v: 1.5 });
  const h = lmnXY(S.R.hd, S.R.y0); q.drawImage(B.c, Math.round(54 - (h.x - B.ox)), Math.round(84 - (h.y - B.oy))); return c;
}
// him, as far down as his chest: round shapes, lit the way they both are on the stage
function lmnBust() {
  const B = lmnBuf(140, 144), was = B.b.slice(); lmnClear(B); B.ox = 0; B.oy = 0; const y0 = 150, L = [], th = Math.PI - 0.62, Mh = lmnFrame(th, -0.1, 0), Mb = lmnFrame(th + 0.12, -0.12, 0), H = [53, 78, 0], N = lmnP(H, Mb, -5, -22, 0), Cb = lmnP(N, Mb, -3, -34, 0), K = lmnKit();
  const E = (O, M, f, h, s, a, b, c, k, m) => lmnEgg(L, y0, O, M, f, h, s, a, b, c, k, m), C = (p, q, a, b, k, m) => lmnCone(L, y0, p, q, a, b, k, m);
  E(Cb, Mb, 0, 0, 0, 17, 26, 27, 6, 5); C(lmnP(N, Mb, -4, -12, -23), lmnP(N, Mb, -4, -12, 23), 11, 11, 7, 5); C(lmnP(N, Mb, -6, -3, -9), lmnP(N, Mb, 9, -22, 3), 6.5, 5, 4, 5); C(lmnP(N, Mb, -6, -3, 9), lmnP(N, Mb, 9, -22, -3), 6.5, 5, 4, 5);          // (chest, shoulders, the two edges of his robe)
  C(lmnP(N, Mb, 0, -10, 0), lmnP(H, Mh, -4, -12, 0), 9, 8.4, 3, 6); E(H, Mh, -3, 4, 0, 19.5, 18.5, 16, 4, 6); E(H, Mh, 5, -9, 0, 12.4, 11, 11, 5, 6); E(H, Mh, 9.5, -16.5, 0, 6, 4.6, 6.4, 4, 6);          // (neck, skull, jaw, chin)
  for (const s of [1, -1]) { E(H, Mh, 9.5, -4.5, 8 * s, 6.2, 4.4, 5, 3, 6); E(H, Mh, 13.2, 4.2, 6.2 * s, 4, 2.4, 6, 2, 6); E(H, Mh, -4, -3, 15.6 * s, 4.4, 6.6, 2.8, 1, 6); }          // (cheekbones, brow, ears)
  C(lmnP(H, Mh, 16, 1.5, 0), lmnP(H, Mh, 20.4, -7, 0), 2, 2.9, 1.6, 6); lmnFill(B, L); lmnLight(B, L, { under: 0.12, t: 1, rimW: 2, v: 1.1 });
  { const sk = K.skin, n = sk.length; for (let y = 78; y < 118; y++) for (let x = 24; x < 84; x++) { const o = y * B.W + x, e = L[B.I[o] - 1], i = Math.max(0, sk.indexOf(B.P[o])); if (!e || e.m !== 6 || i > 0.5 * n) continue; const up = 0.46 * n * clamp(1.2 - (x - 26) / 50, 0.2, 1) * clamp((y - 74) / 14, 0, 1) + (AR_BY[(y & 7) * 8 + (x & 7)] / 64 - 0.5) * 0.9; B.P[o] = sk[clamp(Math.round(Math.max(i, up)), 0, n - 1)]; } }          // (the fires are on the ground, so his jaw is lit from below)
  const dot = (p, c, near = 3) => { const q = lmnXY(p, y0); lmnDot(B, q.x, q.y, q.z + 1, PK(c), near); }, at = (f, h, s) => lmnP(H, Mh, f, h, s);
  for (const s of [1, -1]) for (let i = 0; i <= 14; i++) { const u = i / 14, w = 2.6 + 9.4 * u; for (const [h, c] of [[1.2, '#2a1510'], [0.4, '#1a0d0a'], [-1.5, '#5e3725'], [-2.2, '#8c573a']]) dot(at(16.6 - 3.6 * u * u, h - 0.8 * u, w * s), c, 9); if (u > 0.12 && u < 0.86) dot(at(17 - 3.6 * u * u, -0.6 - 0.8 * u, w * s), u > 0.3 && u < 0.62 ? '#fffbe6' : '#ffc860', 9); }          // (his eyes: the white gold, and nothing else)
  for (const s of [1, -1]) for (let i = 0; i <= 40; i++) { const u = i / 40, p = lmnP(N, Mb, -8 + 17 * u + 5 * Math.sin(u * 3.1), -7 - 26 * u, (14 - 11 * u) * s); for (const [d, c] of [[0, '#09080d'], [1, '#09080d'], [2, '#6a6074']]) { const q = lmnXY(p, y0); lmnDot(B, q.x - d * s * 0.2 - d * 0.8, q.y + d * 0.5, q.z + 9, PK(c), 14); } }          // (where his robe folds over)
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; dot(at(-4 - 2.2 * Math.cos(a), -3 + 4 * Math.sin(a) - 1, 18.2 * s), '#5e3725', 6); }
  { const { I, W, P: PX, Z } = B, c = PK('#050307'), add = []; for (let j = 1; j < B.H - 1; j++) for (let i = 1; i < W - 1; i++) { const q = j * W + i; if (!I[q] && (I[q - 1] || I[q + 1] || I[q - W] || I[q + W])) add.push(q); } for (const q of add) { PX[q] = c; I[q] = 1; Z[q] = 1e3; } B.b = [0, 0, W, B.H]; }
  lmnDown(B, was); return B;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arLion) {
  const P = [null, null]; let was = 0; const now = () => { const F = typeof App !== 'undefined' && App.screen === 'fight' && typeof View !== 'undefined' ? View.F : null, u = F && F.units.find(q => q.kind === 'arLion'), k = u && u.arHalf ? 1 : 0; if (k !== was) { was = k; if (typeof View !== 'undefined') View.stripAt = null; } return k; };
  Object.defineProperty(Portraits.cache, 'arLion', { configurable: true, enumerable: true, get() { const k = now(); return P[k] || (P[k] = { c: lmnFace(k), w: 140, h: 144, ox: 0, oy: 0 }); }, set() { /* it paints its own */ } });
}
