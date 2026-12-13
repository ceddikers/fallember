'use strict';
// THE SECRET BOSS (plan 51): his hand, close up, in the false win (nobody-rise.js). Drawn the way the fusion's hands are, with the same paper and pens
// (asoInk, js/foes/asone-cel.js): flat tones, hard shadows, a drawn line. It is drawn pointing right, and shown mirrored.
//   nobHandInk(I, k, wet)   k: 0 hanging loose .. 1 one finger out;   wet: 0 dry .. 1 the ink has run out of the sleeve and gathered in that finger
//   NobHand.at(f)           f 0 .. 1, the whole change, as a kept picture (NobHand.N of them, so it plays at 60 a second)
const NOB_HC = { ink: '#1a0f14', d: '#74464a', m: '#b5806e', l: '#d9a88e', h: '#f2cfb6', r: '#fff4e4', nail: '#f0c8b4', nd: '#8c5850' }, NOB_HAND_OIL = ['#58e8b4', '#f080c8', '#6a8cf8'];
function nobFingerInk(I, J, r, o = {}) {
  const C = NOB_HC, Q = asoThru(J), n = Q.length - 1, A = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); }, up = [], dn = [];
  for (let i = 0; i <= n; i++) { const f = i / 9, k = Math.min(J.length - 2, Math.floor(f)), z = f - k, w = lerp(r[k], r[k + 1], z) / 2, b = Math.cos(z * TAU) * 0.5 + 0.5, a = A(i), c = Math.cos(a), s = Math.sin(a), tip = i > n - 4 ? Math.sqrt(Math.max(0, 1 - ((i - n + 4) / 4.6) ** 2)) : 1, u = (w + (i > 2 && i < n - 4 ? 1.2 * b : 0)) * tip, d = (w + 1 * (1 - b)) * tip; up.push({ x: Q[i].x + s * u, y: Q[i].y - c * u }); dn.push({ x: Q[i].x - s * d, y: Q[i].y + c * d }); }
  const e = Q[n], a = A(n), ca = Math.cos(a), sa = Math.sin(a), N = (u, v) => ({ x: e.x + ca * u - sa * v, y: e.y + sa * u + ca * v }), mid = (i, k) => ({ x: lerp(up[i].x, dn[i].x, k), y: lerp(up[i].y, dn[i].y, k) }), O = up.concat([N(r[3] * 0.3, -r[3] * 0.12), N(r[3] * 0.3, r[3] * 0.16)], dn.slice().reverse());
  const band = (k0, k1, i0, i1) => { const P = [], R = []; for (let i = i0; i <= i1; i++) { const g = Math.sin(Math.min(1, (i - i0) / 3, (i1 - i) / 3) * Math.PI / 2); P.push(mid(i, k0)); R.push(mid(i, lerp(k0, k1, g))); } return P.concat(R.reverse()); };
  I.ribbon(O.concat([O[0]]), [2.8, 2.8], C.ink); I.raw(O, o.far ? C.d : C.m, { as: 4 }); const on = { on: 4 };
  I.raw(band(1.02, o.far ? 0.75 : 0.62, 0, n), o.far ? '#4a2c34' : C.d, on); if (!o.far) I.raw(band(-0.02, 0.34, 2, n - 1), C.l, on);
  for (const [i0, i1, w] of [[o.from || 2, 8, 1.8], [10, 17, 2.4], [19, n - 2, 2]]) I.ribbon(up.slice(i0, i1 + 1).map(p => ({ x: p.x + 0.4, y: p.y + 0.9 })), [0, w, w, 0], o.far ? C.m : C.r, on);
  if (!o.far) for (const i of [9, 18]) { I.ribbon([mid(i, 0.1), mid(i + 1, 0.3), mid(i, 0.48)], [0, 1.7, 0], C.d, on); I.ribbon([mid(i - 1, 0.14), mid(i - 1, 0.36)], [0, 1.6, 0], C.h, on); I.ribbon([mid(i, 0.76), mid(i, 0.98)], [1.4, 1], C.ink, on); }
  // a short nail, from the side
  const w = r[3] / 2; if (!o.far) { I.raw([N(-6, -w * 0.98), N(0.5, -w * 0.94), N(w * 0.6, -w * 0.5), N(0, -w * 0.42), N(-5.5, -w * 0.52)], C.nail, on); I.ribbon([N(-6, -w * 0.5), N(-1, -w * 0.4), N(w * 0.6, -w * 0.46)], [0, 1.4, 0], C.nd, on); }
}
const NOB_INK = new Map([['ink', '#06060a'], ['d', '#0c0c14'], ['m', '#171722'], ['l', '#262638'], ['h', '#46465e'], ['r', '#b8c0e0'], ['nail', '#3a3a52'], ['nd', '#0c0c14']].map(([k, v]) => [NOB_HC[k], v]));
function nobHandInk(I, k, wet, ox = 0) {          // (ox: how far right of the paper's edge its x = 0 is)
  const C = NOB_HC, mx = (a, b) => asoMixPts(a, b, k), on = { on: 4 }, fing = (a, b, r, o) => nobFingerInk(I, mx(a, b), r, o);
  // the open end of the sleeve, and the two fingers furthest back
  I.fill('88,232* 104,216 118,222 128,250 126,284 112,298 96,290', '#05050a');
  fing('204,236 232,252 242,276 232,298', '200,240 226,250 224,274 200,276', [20, 17, 15, 11], { far: true }); fing('214,228 250,244 264,272 256,298', '212,230 244,238 246,264 220,272', [21, 18, 15.5, 11.5], { far: true });
  // the back of the hand: one shape from the wrist to the knuckles, the heel of it below
  const O = mx('92,232* 128,224 152,211 178,197 202,191 220,192 234,199* 239,212 232,230* 222,244 202,258 180,271 154,281 128,285 96,290*', '92,232* 128,223 153,208 180,192 204,184 222,184 236,190* 240,206 234,228* 222,246 202,260 180,272 154,281 128,285 96,290*'), OC = asoCurve(O, true);
  I.ribbon(OC.concat([OC[0]]), [3, 3], C.ink); I.raw(OC, C.m, { as: 4 });
  I.fill('92,270* 130,266 160,259 190,246 214,230 240,220 246,244 204,276 150,300 92,300*', C.d, on); I.fill('128,276 156,268 182,256 202,246 190,264 160,279', '#4a2c34', on);
  I.fill(mx('92,236* 130,229 154,216 180,202 204,197 224,200 206,209 182,218 158,232 134,243 92,250*', '92,236* 130,228 155,213 182,197 206,190 226,192 208,203 184,213 160,229 134,242 92,250*'), C.l, on);
  I.fill(mx('142,225* 168,212 192,201 210,199 190,208 168,219', '142,224* 169,208 194,195 212,192 192,202 169,215'), C.h, on);
  for (const l of [mx('146,236 180,221 210,209', '146,234 182,216 212,202'), mx('148,249 184,236 212,223', '148,248 184,233 214,217')]) { I.line(l, [0, 2.6, 1.8, 0], C.d, on); I.line(l.map(p => ({ x: p.x + 1, y: p.y - 3 })), [0, 2.2, 1.8, 0], C.h, on); }
  I.fill('110,238* 120,233 130,236 128,246 116,249', C.h, on); I.line('111,247 121,250 131,245', [0, 2.2, 0], C.d, on);
  I.line(mx('92,233 128,225 152,212 178,198 202,192 224,194', '92,233 128,224 153,209 180,193 204,185 226,186'), [2, 2.6, 2.2, 3.2, 2.6, 1], C.r, on);
  // the middle finger, then the first
  fing('220,214 264,224 288,248 292,274', '218,216 258,222 264,248 238,262', [24, 20, 17, 12.5], { from: 5 }); fing('222,204 268,204 300,220 316,244', '220,200 268,192 304,190 336,190', [24, 20, 16.5, 12.5], { from: 4 });
  for (const [x, y, u, v] of [[0, 0, 16, 10], [1, 12, 15, 9]]) { const B = mx('218,205 218,205', '216,199 216,199')[0]; I.raw(Array.from({ length: 16 }, (_, i) => ({ x: B.x + x + Math.cos(i / 16 * TAU) * u * 0.62, y: B.y + y + Math.sin(i / 16 * TAU) * v * 0.72 })), y ? C.m : C.l, on); }
  I.line(mx('210,199 219,197 228,201', '208,193 217,190 226,194'), [0, 3.2, 0], C.r, on); I.line(mx('229,207 234,213 230,221', '228,201 233,207 230,216'), [0, 2, 0], C.d, on);
  // the thumb
  fing('154,262 192,274 220,284 246,288', '152,260 192,262 222,254 250,246', [31, 22, 18, 13], { from: 6 }); I.fill('132,262* 150,249 170,249 184,258 178,273 158,280 138,278*', C.m, on); I.fill('138,259 154,251 172,252 158,259', C.l, on); I.line('178,256 192,261 204,262', [0, 2.2, 0], C.d, on);
  // the ink: up out of the sleeve, over the back of the hand, and then all of it into the one finger
  if (wet > 0) {
    const T = NOB_HAND_OIL.map(asoPx32), map = new Map([...NOB_INK].map(([a, b]) => [asoPx32(a), asoPx32(b)])), far2 = asoPx32('#4a2c34'), lo = asoPx32('#08080e'), reach = lerp(96, 350, smooth(clamp(wet / 0.62, 0, 1))), tail = lerp(60, 232, smooth(clamp((wet - 0.45) / 0.55, 0, 1))), W = I.w;
    for (let y = 170; y < 306; y++) for (let x = 90; x < 350; x++) {
      const i = y * W + x + ox, c = I.px[i]; if (!c || I.id[i] !== 4) continue; const f = x + 7 * Math.sin(y * 0.09 + wet * 9) + 3 * Math.sin(y * 0.21 - wet * 6) + (y - 230) * 0.25; if (f < tail || f > reach) continue;
      const e = Math.min(f - tail, reach - f), g = x * 0.5 + y * 0.8 - wet * 90 + 5 * Math.sin(x * 0.05), b = ((g % 46) + 46) % 46, q = ((Math.floor(g / 46) % 3) + 3) % 3;
      if (e < 2) { I.px[i] = T[Math.abs(Math.floor(y / 17)) % 3]; continue; } const m = map.get(c) || (c === far2 ? lo : c); I.px[i] = b < 2 && m !== lo ? T[q] : b < 7 && m !== lo ? asoPx32(['#1d4a40', '#4e2a44', '#283460'][q]) : m;
    }
  }
  // the sleeve over the wrist: black cloth, a pale edge on it, the stitched hem and one strap
  const sl = { on: 7 }; I.fill('-130,262* 10,232 78,212 102,206* 115,226 120,262 108,304* 70,314 10,332 -130,366*', '#07070c', { as: 7 }); I.fill('-130,265* 10,235 78,215 100,209* 106,222 70,238 10,258 -130,290*', '#20212e', sl); I.fill('-130,265* 10,235 78,215 98,210* 70,226 10,246 -130,276*', '#343648', sl); I.fill('-130,330* 20,300 92,282 116,268 108,303* 70,313 10,331 -130,366*', '#030306', sl);
  for (const l of ['24,250 58,262 94,248', '-40,300 24,286 88,276', '52,236 70,262 70,296']) I.line(l, [0, 2.8, 0], '#030306', sl); for (const l of ['26,246 58,257 90,245', '-36,296 24,281 80,272']) I.line(l, [0, 1.5, 0], '#343648', sl);
  I.line('-130,263 10,233 78,213 101,207', [2, 2, 2.6, 1.8], '#9aa0c0', sl); I.line('92,210 104,230 108,262 98,306', [1.6, 1.6], '#343648', sl); I.line('98,208 110,228 114,262 104,304', [1, 2, 1], '#9aa0c0', sl);
  I.fill('38,222* 52,218* 62,250 60,318* 45,322* 48,252', '#12121a', sl); I.line('39,222 49,252 46,321', [1.6, 1.6], '#4a4c62', sl); I.fill('46,252* 62,248* 63,264* 47,268*', '#8a90ac', sl); I.fill('50,255* 58,253* 59,261* 51,263*', '#12121a', sl); I.line('47,252 62,248', [1.6, 1.6], '#f0f2ff', sl);
}
const NobHand = {
  N: 40, kept: [], I: null,
  make(i) { const f = i / (this.N - 1); if (!this.I) { const I = this.I = asoInk(490, 320), raw = I.raw, dot = I.dot; I.raw = (P, c, o) => raw(P.map(p => ({ x: p.x + 130, y: p.y })), c, o); I.dot = (x, y, c, o) => dot(x + 130, y, c, o); } const I = this.I; I.clear(); nobHandInk(I, smooth(clamp((f - 0.08) / 0.62, 0, 1)), f, 130); const c = document.createElement('canvas'); c.width = 490; c.height = 150; const g = c.getContext('2d'), d = g.createImageData(490, 150), P = new Uint32Array(d.data.buffer); for (let y = 0; y < 150; y++) P.set(I.px.subarray((y + 168) * 490, (y + 169) * 490), y * 490); g.putImageData(d, 0, 0); return (this.kept[i] = c); },
  // one more of them drawn (called now and then before they are needed)
  next() { for (let i = 0; i < this.N; i++) if (!this.kept[i]) { this.make(i); return; } },
  at(f) { const i = Math.round(clamp(f, 0, 1) * (this.N - 1)); return this.kept[i] || this.make(i); },
};
