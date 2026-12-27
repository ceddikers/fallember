'use strict';
// THE SURVEYOR, WITH THE MAP OF LIGHT: her portrait, for the turn order and the Arena's screens (docs/plan/87-arena-stone-fire-sky.md 3.1). On the stage her head is nineteen pixels, so this is a head of its own: the same hard hairline, the knot and its two pins, and the glasses with nothing in them but light. Made the first time it's asked for
//   srvFace() -> a 140 by 144 canvas. Her eyes are where ART.arSurveyor.face says
const srvBustF = (() => {
  const run = P => y => { if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y < P[i][0]) return lerp(P[i - 1][1], P[i][1], smooth((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return P[P.length - 1][1]; }, mod = (a, n) => a - n * Math.floor(a / n);
  const edge = run([[-24, -8], [-17, -13.6], [-8, -16.6], [-5, -16.8], [-1, -15.4], [10, -16.4], [17, -16.6], [20, -15.6], [26, -14.8], [29.4, -11.8], [31, -8]]), nose = run([[-3, -15.4], [1, -15.8], [9.4, -21.8], [10.8, -21.2], [12.6, -15.4]]), side = run([[-3, -13.4], [5, -12.4], [9.6, -10.8], [12.6, -14]]), jaw = run([[-24, 9], [6, 10.6], [11, 8.8], [17, 4.6], [23, -2.6], [28.6, -6.6], [31, -8]]), line = run([[-16, -17.6], [-8, -20.6], [-2.6, -18.4], [1.6, -12], [4, -4], [5.6, 6], [7.4, 7]]), KX = 25, KY = -25;
  return (x, y) => {
    let R = -1, z = 0, v = 0; const put = (r, h, w) => { if (R < 0 || h > z) { R = r; z = h; v = w; } }, ang = Math.atan2(y - KY, x - KX), far = Math.hypot(x - KX, y - KY), lk = ang * 9.5 + 0.045 * far, li = Math.floor(lk), lf = lk - li, ln = hash2(li, 5, 61), hl = line(x) + 1.8 * (hash2(li, 8, 61) - 0.5), hd = Math.hypot((x - 3) / 23, (y + 10) / 22), nape = Math.hypot((x - 11) / 14, (y + 3) / 15);
    // her face. Flat below the nose: there's nothing there to read
    if (y > hl - 1.5 && y < 31) { const l = edge(y), r = jaw(y); if (x > l && x < r) { const e = clamp((x - l) / 22, 0, 1), q = clamp((r - x) / 6, 0, 1), lo = smooth(clamp((y - 9 + 0.4 * (x + 6)) / 15, 0, 1)) * smooth(clamp((x + 14) / 9, 0, 1));
      put(0, 18 * Math.sqrt(1 - (1 - e) * (1 - e)) * (0.7 + 0.3 * q) + 2 * Math.exp(-Math.pow((x + 2) / 6, 2) - Math.pow((y - 10) / 4, 2)), -0.7 - 1.2 * smooth(clamp((x + 6) / 13, 0, 1)) - 1.5 * lo - 1.2 * Math.exp(-Math.pow((x + 14.6) / 2.6, 2) - Math.pow((y - 13.4) / 1.6, 2)) - (y > 28 ? 1 : 0) - (y < hl + 1.6 ? 1.3 : 0)); } }
    if (y > -3 && y < 12.6) { const l = nose(y), r = side(y); if (x > l && x < r) { const t = (x - l) / (r - l); put(0, 13 + 4.4 * Math.sqrt(1 - t * t) + 0.12 * y, -0.6 - 0.9 * t - (y > 10.2 ? 1.6 : 0) + (Math.hypot(x + 19, y - 7.6) < 1.7 ? 0.9 : 0)); } }
    // her ear
    { const e = Math.hypot((x - 10.4) / 3.8, (y - 4) / 6.8); if (e < 1) put(0, 15 + 4 * Math.sqrt(1 - e * e), -1 - (Math.hypot((x - 10) / 2, (y - 3.4) / 4) < 1 ? 1.8 : 0)); }
    // the hair: every lock of it pulled back to the knot, black, with one hard streak of light across the crown
    if ((hd < 1 || (nape < 1 && y > -8 && x > 7)) && !(R === 0 && y > hl)) { const d = Math.min(hd, nape), sh = Math.exp(-Math.pow((far - 24 - 7 * ln) / (3.4 + 3 * ln), 2)) * (y < -9 ? 1 : 0.35); put(1, 21 * Math.sqrt(Math.max(0.02, 1 - d * d)) + 1.8 + 1.1 * Math.sin(lf * Math.PI), -3.5 + (lf < 0.16 ? -1.6 : lf < 0.46 ? 0.7 * ln + 0.4 : lf > 0.84 ? -0.5 : 0) + (lf > 0.16 && lf < 0.7 ? 4.2 * sh * ln : 0.8 * sh)); }
    // the knot: two thick ropes of it, one over the other
    { const d = Math.hypot((x - KX) / 1.06, (y - KY) / 0.98); if (d < 12) { const s = mod(ang / 6.2832 * 11 + d * 1.0, 5.5) / 5.5, f = mod(ang * 2.2 - d * 0.62, 1); put(1, 17 + 5 * Math.sqrt(1 - (d / 12) ** 2) + 3 * Math.sin(s * Math.PI), -3 + (s < 0.14 ? -2.4 : s < 0.44 ? 1.7 : 0) + (f < 0.2 ? -1.2 : f < 0.5 ? 0.5 : 0) + (x - KX + (y - KY) < -6 ? 0.8 : 0)); } }
    return R < 0 ? null : [z, R, v];
  };
})();
function srvFace() {
  const c = document.createElement('canvas'), K = srvKit(), B = arBuf(140, 144), hx = 66, hy = 70; c.width = 140; c.height = 144; B.begin(0, 0);
  // the staff behind her, and one of the weights with its bit of string
  srvBar(B, 128, 152, 113, -8, 5, -300, (s, a) => { const e = Math.abs(a); if (e > 5.2) return 0; const n = Math.floor((s + 6) / 27), f = (s + 6) / 27 - n; return (n & 1 ? K.pale : K.red)[clamp(Math.round((a < -2.6 ? 4 : a < 0 ? 3 : a < 2.4 ? 2 : 0.6) - (f < 0.05 ? 1.4 : 0) + 0.6 * (arN(s / 3, a / 1.4, 71) - 0.5)), 0, 4)]; });
  { const S = []; for (let i = 0; i < 46; i++) { const u = i / 45; S.push([18 - 4 * u + 4 * Math.sin(u * 4.4), 23 - 20 * u]); } for (const [x, y] of S) B.dot(x + 1, y, K.pale[2], -221); srvBob(B, 19, 38, Math.PI / 2 + 0.12, 2.3, -220, K, S); }
  // the coat over her shoulders: cold gray, with the folds going to where the collar's sewn on
  const lit = (u, v, w, e = 1.7) => (u * w < e || (1 - u) * w < e * 0.8 ? 2.3 : u * w < e + 1.6 ? -0.9 : 0);
  srvPatch(B, [[47, 112], [29, 122], [4, 150]], [[97, 104], [119, 114], [146, 150]], K.coat, -60, (u, v, w) => { const f = 0.5 + 0.5 * Math.sin(u * 25 + 2.4 * Math.sin(v * 3 + u * 6)), g = arN(u * w / 2.6, v * 26, 72) - 0.5; return 2.7 + 1.5 * (0.5 - u) + (f > 0.86 ? 2.3 : f < 0.17 ? -1.9 : f < 0.34 ? -0.9 : 0) + 1.1 * g + (v < 0.12 ? -1.1 : 0); });
  srvPatch(B, [[50, 104], [47, 120], [50, 146]], [[98, 78], [104, 104], [92, 146]], K.in, -44, (u, v, w) => 1.2 + 2.2 * Math.exp(-v * w / 9) + 0.9 * Math.sin(u * 17) * (1 - v) - (u > 0.35 && u < 0.7 ? 0.7 : 0));
  srvLimb(B, [[74, 88, 10], [70, 108, 9.4], [68, 128, 11]], K.skin, -30, (a, s, S) => 1.5 - 1.3 * a - 0.8 * (s < 14 ? 1 : 0) + (Math.abs(a - 0.12) < 0.09 ? 0.8 : 0));
  srvPatch(B, [[57, 118], [54, 146]], [[78, 122], [84, 146]], K.dark, -20, (u, v, w) => 2 + 1.5 * (0.5 - u) + (Math.abs(u - 0.42) * w < 0.8 ? -1.6 : Math.abs(u - 0.36) * w < 0.9 ? 1.6 : 0));
  // the collar's two points: this is where the light is
  srvPatch(B, [[45, 95], [36, 110], [41, 134]], [[49, 95], [56, 109], [60, 131]], K.coat, 2, (u, v, w) => 4.3 + 1.2 * (0.6 - u) + lit(u, v, w) + 0.8 * (arN(u * w / 2, v * 14, 73) - 0.5) - 1.3 * v);
  srvPatch(B, [[95, 79], [82, 104], [58, 131]], [[101, 80], [113, 105], [86, 149]], K.coat, 6, (u, v, w) => { const f = Math.abs(u - 0.44 - 0.16 * v) * w; return 4.6 - 2 * u + lit(u, v, w, 2) + (f < 0.8 ? -2 : f < 2 ? 1 : 0) + (Math.abs((1 - u) * w - 5) < 0.7 ? -1.3 : 0) + 0.9 * (arN(u * w / 2, v * 18, 74) - 0.5) - 0.6 * v; });
  // the two pins, right through the knot
  for (const [x0, y0, x1, y1] of [[hx - 6, hy - 46, hx + 66, hy + 4], [hx + 47, hy - 68, hx + 9, hy + 12]]) srvBar(B, x0, y0, x1, y1, 1.3, -14, (s, a, l) => { const e = Math.abs(a); if (s < 7) return e < (s < 1.4 ? 1.4 : s > 5.4 ? 2.6 : 2.1) ? K.brass[a < -0.8 ? 5 : a < 0.8 ? 3 : 1] : 0; return e > 1.5 * Math.min(1, (l - s) / 14 + 0.2) ? 0 : K.iron[a < -0.4 ? 4 : a < 0.7 ? 2 : 1]; });
  // her head, looking to our left
  arCarved(B, arSculpt('srvBust', 74, 76, 30, 40, srvBustF), hx, hy, { a: 0.02, R: [K.skin, K.hair], z: 30, key: AR_LT, amb: 0.12, gain: 0.94 });
  // one hard brow, a bit lower at the nose, then the glasses: a thin brass rim round nothing but light
  for (let i = 0; i < 20; i++) for (let j = 0; j < (i < 2 || i > 16 ? 1 : 2); j++) B.dot(hx - 17 + i, hy - 7.6 - Math.sin(i / 19 * 2.4) * 2.2 + j, K.hair[j ? 1 : 2], 50);
  srvBar(B, hx + 0.6, hy + 0.2, hx + 12, hy - 0.6, 0.8, 74, (s, a) => (Math.abs(a) > 1 ? 0 : K.brass[a < 0 ? 5 : 3]));
  for (const [cx, rx, ry] of [[-17.2, 2.9, 6.7], [-6.4, 7.2, 7.4]]) for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
    const d = Math.hypot(x / rx, y / ry), t = (1 - d) * Math.min(rx, ry); if (d >= 1.02) continue; const s = (x / rx) * 0.62 + (y / ry) * 0.78, g = x * 0.8 + y * 0.62; let C;
    if (t < 1.2) C = K.brass[clamp(Math.round(3.1 - 2.4 * s), 1, 5)]; else C = K.glass[clamp(Math.round(3.1 - 1.8 * s + (Math.abs(g + 2) < 1.4 ? 1.6 : Math.abs(g - 1.7) < 0.7 ? 1.1 : 0)), 0, 4)]; B.dot(hx + cx + x, hy + 0.6 + y, C, 78 + (cx > -10 ? 2 : 0));
  }
  srvInk(B, 7); B.end(c.getContext('2d')); return c;
}
if (typeof Portraits !== 'undefined' && typeof ART !== 'undefined' && ART.arSurveyor) {
  const put = st => Object.defineProperty(Portraits.cache, 'arSurveyor', { value: st, writable: true, configurable: true, enumerable: true }); Object.defineProperty(Portraits.cache, 'arSurveyor', { configurable: true, enumerable: true, get() { const st = { c: srvFace(), w: 140, h: 144, ox: 0, oy: 0 }; put(st); return st; }, set: put }); ART.arSurveyor.face = { x: 60, y: 68, size: 68 };
}
