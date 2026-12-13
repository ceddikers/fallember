'use strict';
// THE TWO AS ONE (plan 50): its close-up, the two hands, drawn the way an animation cel is: flat tones with hard edges, a drawn line that thins and swells, and
// most of it in shadow. (2026-12-13: there was a close-up of the face too, drawn twice; the user didn't like either, so it is gone.) Everything here paints into a plain buffer of pixels (asoInk), so it can be looked at without a browser too
// (node tools/celpic.js). asone-fuse.js plays them.
//
//   asoInk(w, h)        the paper.  .fill(points, colour, opt)  .line(points, widths, colour, opt)
//   points              a string: 'x,y x,y* x,y' . The line runs smoothly through them and turns sharply at a *
//   opt                 { on: n only over what was painted `as` n, as: n }
const asoHexPx = {}, asoPx32 = c => asoHexPx[c] || (asoHexPx[c] = (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0);
const ASO_PTS = new Map();
function asoPts(s) {
  if (typeof s !== 'string') return s; let P = ASO_PTS.get(s); if (P) return P;
  P = s.trim().split(/\s+/).map(a => { const k = a.endsWith('*'), [x, y] = (k ? a.slice(0, -1) : a).split(',').map(Number); return { x, y, k }; }); ASO_PTS.set(s, P); return P;
}
// smooth through the points (shut: round to the first again)
function asoCurve(P, shut) {
  const n = P.length, out = [], at = i => shut ? P[(i + n) % n] : P[i < 0 ? 0 : i >= n ? n - 1 : i], m = shut ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c.x - b.x, c.y - b.y), N = Math.max(2, Math.ceil(L / 3)), t = 0.5;
    const bx = b.k ? (c.x - b.x) * 0.5 : (c.x - a.x) * t, by = b.k ? (c.y - b.y) * 0.5 : (c.y - a.y) * t, cx = c.k ? (c.x - b.x) * 0.5 : (d.x - b.x) * t, cy = c.k ? (c.y - b.y) * 0.5 : (d.y - b.y) * t;
    for (let j = 0; j < N; j++) { const u = j / N, u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2; out.push({ x: h0 * b.x + h1 * bx + h2 * c.x + h3 * cx, y: h0 * b.y + h1 * by + h2 * c.y + h3 * cy }); }
  }
  if (!shut) out.push({ x: P[n - 1].x, y: P[n - 1].y }); return out;
}
function asoInk(w, h) {
  const px = new Uint32Array(w * h), id = new Uint8Array(w * h), I = { w, h, px, id, M: null };
  I.clear = () => { px.fill(0); id.fill(0); };
  // M: where the points go on the paper (a turn, a lean); set by whoever draws
  const go = P => I.M ? P.map(p => I.M(p.x, p.y)) : P;
  const XS = new Float64Array(256), XD = new Int8Array(256);
  I.raw = (Q, c, o = {}) => {
    const C = c == null ? null : asoPx32(c), n = Q.length, on = o.on == null ? -1 : o.on, as = o.as == null ? -1 : o.as; let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const y = Q[i].y; if (y < y0) y0 = y; if (y > y1) y1 = y; } y0 = Math.max(0, Math.ceil(y0 - 0.5)); y1 = Math.min(h - 1, Math.floor(y1 - 0.5));
    const rows = y1 - y0 + 1; if (rows <= 0) return; const B = Array.from({ length: rows }, () => []);
    for (let i = 0, j = n - 1; i < n; j = i++) { let a = Q[i], b = Q[j], d = 1; if (a.y > b.y) { const z = a; a = b; b = z; d = -1; } const k = (b.x - a.x) / (b.y - a.y || 1); for (let y = Math.max(y0, Math.ceil(a.y - 0.5)), e = Math.min(y1, Math.ceil(b.y - 0.5) - 1); y <= e; y++) B[y - y0].push(a.x + (y + 0.5 - a.y) * k, d); }
    for (let r = 0; r < rows; r++) {
      const L = B[r], m = Math.min(256, L.length >> 1); for (let i = 0; i < m; i++) { const x = L[i * 2], d = L[i * 2 + 1]; let z = i - 1; while (z >= 0 && XS[z] > x) { XS[z + 1] = XS[z]; XD[z + 1] = XD[z]; z--; } XS[z + 1] = x; XD[z + 1] = d; }
      const row = (y0 + r) * w; let k = 0; for (let i = 0; i < m - 1; i++) { k += XD[i]; if (!k) continue; for (let x = Math.max(0, Math.ceil(XS[i] - 0.5)), e = Math.min(w - 1, Math.ceil(XS[i + 1] - 0.5) - 1); x <= e; x++) { const q = row + x; if (on >= 0 && id[q] !== on) continue; if (C != null) px[q] = C; if (as >= 0) id[q] = as; } }
    }
  };
  I.dot = (x, y, C, o) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (o.on != null && id[i] !== o.on) return; if (C != null) px[i] = C; if (o.as != null) id[i] = o.as; };
  I.fill = (s, c, o) => I.raw(go(asoCurve(asoPts(s), true)), c, o);
  // a drawn line: widths along it ([0, 4, 0] = thin, thick, thin). It never breaks: where it is thinnest it is still one pixel
  I.line = (s, W, c, o = {}) => I.ribbon(go(asoCurve(asoPts(s), false)), W, c, o);
  I.ribbon = (P, W, c, o = {}) => {
    const n = P.length - 1, L = [], R = [], f0 = o.f0 || 0, f1 = o.f1 == null ? 1 : o.f1, C = asoPx32(c), wa = f => { const z = f * (W.length - 1), i = Math.min(W.length - 2, Math.floor(z)); return lerp(W[i], W[i + 1], z - i); };
    for (let i = 0; i <= n; i++) { const f = i / n; if (f < f0 || f > f1) continue; const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, g = (f - f0) / (f1 - f0 || 1), z = wa(g) / 2, s = o.off ? (typeof o.off === 'function' ? o.off(g) : o.off) : 0; L.push({ x: P[i].x + nx * (z + s), y: P[i].y + ny * (z + s) }); R.push({ x: P[i].x + nx * (s - z), y: P[i].y + ny * (s - z) }); }
    if (L.length < 2) return; I.raw(L.concat(R.reverse()), c, o);
    if (!o.thin) { R.reverse(); for (let i = 1; i < L.length; i++) { const x0 = (L[i - 1].x + R[i - 1].x) / 2, y0 = (L[i - 1].y + R[i - 1].y) / 2, x1 = (L[i].x + R[i].x) / 2, y1 = (L[i].y + R[i].y) / 2, m = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let j = 0; j < m; j++) I.dot(Math.floor(lerp(x0, x1, j / m)), Math.floor(lerp(y0, y1, j / m)), C, o); } }
  };
  return I;
}

// ---------------------------------------------------------------- the hands: hers from the left, his steel one from the right, dark against the moon
// with the light only on their edges. They don't hold on to one another: one fingertip, one claw. k: 0 at rest .. 1 reaching
const ASO_CH = { ink: '#120b18', d: '#33233c', m: '#5f4560', l: '#8d6c7c', h: '#c9a79c', r: '#fff0d8', n: '#5c1830', n2: '#a8405a' }, ASO_CG = { ink: '#030308', d: '#080a13', m: '#131828', l: '#242e4a', h: '#4a5a88', r: '#dfe6ff', e: '#f58aa0' };
const asoMixPts = (A, B, k) => { const a = asoPts(A), b = asoPts(B); return a.map((p, i) => ({ x: lerp(p.x, b[i].x, k), y: lerp(p.y, b[i].y, k), k: p.k })); };
// a finger of hers: J its four joints, r how thick it is at each. Straight between the joints, a little wider at them, and thinner on the pad side
const asoThru = (J, n = 9) => { const O = []; for (let i = 0; i < J.length - 1; i++) { const a = J[i], b = J[i + 1], p = J[i - 1] || a, q = J[i + 2] || b; for (let m = 0; m < n; m++) { const f = m / n, e = 0.2, x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f), g = f < e ? (1 - f / e) * 0.5 : 0, h = f > 1 - e ? (f - 1 + e) / e * 0.5 : 0; O.push({ x: x + ((p.x - a.x) + (b.x - a.x)) * 0.05 * g + ((a.x - b.x) + (q.x - b.x)) * 0.05 * h, y: y + ((p.y - a.y) + (b.y - a.y)) * 0.05 * g + ((a.y - b.y) + (q.y - b.y)) * 0.05 * h }); } } O.push(J[J.length - 1]); return O; };
function asoFingerInk(I, J, r, o = {}) {
  const C = ASO_CH, Q = asoThru(J), n = Q.length - 1, A = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)]; return Math.atan2(b.y - a.y, b.x - a.x); }, up = [], dn = [];
  // (the shape of it: knuckles stand out on the back of it, the flesh between the joints on the other side)
  for (let i = 0; i <= n; i++) { const f = i / 9, k = Math.min(J.length - 2, Math.floor(f)), z = f - k, w = lerp(r[k], r[k + 1], z) / 2, b = Math.cos(z * TAU) * 0.5 + 0.5, a = A(i), c = Math.cos(a), s = Math.sin(a), tip = i > n - 5 ? Math.sqrt(Math.max(0, 1 - ((i - n + 5) / 5.4) ** 2)) : 1, u = (w + (i > 2 && i < n - 4 ? 0.9 * b : 0)) * lerp(1, tip, 0.75), d = (w + 1.1 * (1 - b)) * tip; up.push({ x: Q[i].x + s * u, y: Q[i].y - c * u }); dn.push({ x: Q[i].x - s * d, y: Q[i].y + c * d }); }
  const e = Q[n], a = A(n), ca = Math.cos(a), sa = Math.sin(a), N = (u, v) => ({ x: e.x + ca * u - sa * v, y: e.y + sa * u + ca * v }), mid = (i, k) => ({ x: lerp(up[i].x, dn[i].x, k), y: lerp(up[i].y, dn[i].y, k) }), O = up.concat([N(r[3] * 0.34, -r[3] * 0.1), N(r[3] * 0.3, r[3] * 0.2)], dn.slice().reverse()), band = (k0, k1, i0, i1) => { const P = [], R = []; for (let i = i0; i <= i1; i++) { const g = Math.sin(Math.min(1, (i - i0) / 3, (i1 - i) / 3) * Math.PI / 2); P.push(mid(i, k0)); R.push(mid(i, lerp(k0, k1, g))); } return P.concat(R.reverse()); };
  I.ribbon(O.concat([O[0]]), [2.6, 2.6], C.ink); I.raw(O, o.far ? C.d : C.m, { as: 4 }); const on = { on: 4 };
  I.raw(band(1.02, o.far ? 0.8 : 0.6, 0, n), o.far ? C.ink : C.d, on); if (!o.far) I.raw(band(-0.02, 0.3, 3, n - 1), C.l, on);
  // (light along the back of it, broken at each knuckle)
  for (const [i0, i1, w] of [[o.from || 2, 8, 1.8], [10, 17, 2.4], [19, n - 2, 2]]) I.ribbon(up.slice(i0, i1 + 1).map(p => ({ x: p.x + 0.4, y: p.y + 0.9 })), [0, w, w, 0], o.far ? C.l : C.r, on);
  if (!o.far) for (const i of [9, 18]) { I.ribbon([mid(i, 0.12), mid(i + 1, 0.3), mid(i, 0.46)], [0, 1.6, 0], C.d, on); I.ribbon([mid(i - 1, 0.16), mid(i - 1, 0.34)], [0, 1.4, 0], C.h, on); I.ribbon([mid(i, 0.74), mid(i, 0.98)], [1.4, 1], C.ink, on); }
  // the nail: long, seen from the side
  const w = r[3] / 2; I.raw([N(-6.5, -w * 1.02), N(0, -w * 1.06), N(w * 1.5, -w * 0.36), N(w * 1.9, -w * 0.02), N(w * 0.6, -w * 0.24), N(-5, -w * 0.5)], o.far ? C.n : C.n2); I.ribbon([N(-5.6, -w * 0.44), N(0, -w * 0.4), N(w * 1.6, -w * 0.06)], [0, 1.6, 0], C.n); if (!o.far) I.ribbon([N(-4.5, -w * 0.94), N(0.5, -w * 0.9)], [0, 1.3, 0], '#f0a0a4');
}
function asoHerHand(I, k) {
  const C = ASO_CH, mx = (a, b) => asoMixPts(a, b, k), on = { on: 4 };
  // the sleeve: the open end of it, and the arm going in
  I.fill('96,232* 106,224 116,230 124,254 124,274 114,284 104,278', C.ink);
  // the two fingers furthest back
  asoFingerInk(I, mx('206,226 236,240 248,262 242,282', '206,222 238,232 258,248 264,267'), [15, 12.5, 10.5, 7], { far: true }); asoFingerInk(I, mx('216,218 252,232 268,254 264,275', '216,214 256,221 281,234 292,251'), [17, 14, 11.5, 7.5], { far: true });
  // the back of the hand: one shape from the wrist to the knuckles, and the heel of it below
  const O = mx('100,238* 130,231 152,219 176,205 198,199 214,199 226,203* 230,212 224,224* 214,232 198,243 180,256 158,266 134,272 110,276*', '100,238* 130,230 153,216 178,200 200,192 216,191 228,195* 232,204 226,216* 215,226 198,239 180,253 158,264 134,271 110,276*'), OC = asoCurve(O, true);
  I.ribbon(OC.concat([OC[0]]), [2.8, 2.8], C.ink); I.raw(OC, C.m, { as: 4 }); I.fill('100,262* 132,257 160,249 188,236 210,222 236,212 240,232 200,264 150,284 100,290*', C.d, on); I.fill('132,264 156,256 178,246 196,236 184,252 160,266', C.ink, on); I.fill('118,262* 136,256 156,250 170,246 158,256 138,264 116,272*', C.m, on);
  I.fill(mx('100,240* 132,234 156,221 180,208 202,203 220,205 204,212 182,219 158,232 134,243 100,249*', '100,240* 132,233 157,218 182,203 204,196 222,197 206,206 184,215 160,229 134,242 100,249*'), C.l, on); I.fill(mx('146,229* 168,217 190,207 206,205 188,212 168,222', '146,228* 169,213 192,201 208,198 190,207 169,219'), C.h, on);
  // (the cords to the fingers, and the bones of the wrist)
  for (const l of [mx('150,238 180,223 206,213', '150,236 182,219 208,207'), mx('152,247 182,234 208,222', '152,246 182,231 210,216')]) { I.line(l, [0, 2.2, 1.4, 0], C.d, on); I.line(l.map(p => ({ x: p.x + 1, y: p.y - 2.6 })), [0, 2, 1.6, 0], C.h, on); }
  I.fill('116,240* 124,236 132,239 130,247 121,249', C.h, on); I.line('116,247 124,250 132,246', [0, 2, 0], C.d, on);
  I.line(mx('102,239 130,232 153,220 177,206 199,200 220,201', '102,239 130,231 154,217 179,201 201,193 222,193'), [2, 2.6, 2, 3, 2.4, 1], C.r, on);
  // the middle finger and the first; what the first throws on the hand
  asoFingerInk(I, mx('212,212 254,219 280,236 290,255', '212,206 260,206 291,214 311,228'), [19, 15.5, 12.5, 8], { from: 5 }); asoFingerInk(I, mx('214,205 256,200 286,209 304,224', '214,199 258,189 291,186 319,191'), [19, 15, 12, 7.6], { from: 4 });
  for (const [x, y, u, v] of [[0, 0, 14, 8], [2, 8, 14, 7]]) { const B = mx('212,203 212,203', '213,196 213,196')[0]; I.raw(Array.from({ length: 14 }, (_, i) => ({ x: B.x + x + Math.cos(i / 14 * TAU) * u * 0.6, y: B.y + y + Math.sin(i / 14 * TAU) * v * 0.7 })), y ? C.m : C.l, on); } I.line(mx('206,199 214,197 222,200', '207,192 215,190 223,192'), [0, 3, 0], C.r, on); I.line(mx('222,205 227,210 224,217', '223,198 228,203 225,210'), [0, 1.8, 0], C.d, on);
  // the thumb, from the heel of the hand
  asoFingerInk(I, mx('162,252 194,261 216,271 236,277', '160,251 196,256 221,256 243,251'), [23, 16, 12.5, 8], { from: 6 }); I.fill('140,252* 156,242 172,243 182,250 178,262 160,267 144,264*', C.m, on); I.fill('146,250 158,244 172,246 162,250', C.l, on); I.line('178,247 190,251 200,252', [0, 2, 0], C.d, on);
  // the sleeve itself, over the wrist: cloth, its gold edge, and the buttons down it
  I.fill('-60,266* 40,240 88,224 108,220* 117,238 120,262 112,288* 80,298 20,326 -60,372*', C.ink, { as: 7 }); const sl = { on: 7 }; I.fill('-60,268* 40,242 88,226 106,222* 110,232 70,246 10,266 -60,292*', '#1d1d31', sl); I.fill('-60,268* 40,242 88,226 104,223* 70,237 10,254 -60,276*', '#34365a', sl); I.fill('20,290* 60,274 100,262 119,258 112,287* 80,297 40,312', '#07060e', sl); for (const l of ['30,256 62,262 96,252', '-10,300 40,284 92,276', '64,240 78,258 80,282']) I.line(l, [0, 2.4, 0], '#05040a', sl); I.line('34,253 62,258 92,249', [0, 1.4, 0], '#34365a', sl);
  I.line('-60,267 40,241 88,225 107,221', [2, 2, 2.4, 1.6], '#aab2e6', sl); I.line('103,222 112,240 115,262 108,288', [5, 5, 5], '#7a4c26', sl); I.line('105,222 114,240 117,262 110,287', [2.4, 2.6, 2.4], '#d8a458', sl); I.line('105,223 111,234 115,246', [1, 2, 0], '#fff0c0', sl); I.line('94,226 103,242 106,264 99,290', [1.4, 1.4], '#7a4c26', sl); for (const [x, y] of [[84, 240], [88, 258], [84, 276]]) { I.raw([{ x: x - 3, y: y - 3 }, { x: x + 3, y: y - 3 }, { x: x + 3, y: y + 3 }, { x: x - 3, y: y + 3 }], '#7a4c26', sl); I.raw([{ x: x - 2, y: y - 3 }, { x: x + 1, y: y - 3 }, { x: x + 1, y }, { x: x - 2, y }], '#ffe0a0', sl); }
}
// one finger of his: three plates over one another and a claw
function asoClawInk(I, P, W, far) {
  const C = ASO_CG, n = P.length - 1; for (let i = n - 1; i >= 0; i--) {
    const a = P[i], b = P[i + 1], z = Math.atan2(b.y - a.y, b.x - a.x), L = Math.hypot(b.x - a.x, b.y - a.y), c = Math.cos(z), s = Math.sin(z), w = W[i] / 2, v = W[i + 1] / 2, N = (u, y) => ({ x: a.x + c * u - s * y, y: a.y + s * u + c * y }), tip = i === n - 1;
    // (the top edge is the side the light is on: for a finger that points left that is +y)
    const O = tip ? [[-3, -w * 0.9], [L * 0.5, -w * 0.62], [L + 3, v * 0.6], [L * 0.6, w * 0.95], [-3, w * 1.05]] : [[-5, -w], [L * 0.55, -w * 0.92], [L + 2, -v * 1.02], [L - 2, 0], [L + 4, v * 1.12], [L * 0.5, w * 1.02], [-5, w * 1.12]], Q = O.map(([u, y]) => N(u, y)), G = O.map(([u, y]) => N(u + (u > L / 2 ? 1.4 : -1.4), y + Math.sign(y) * 1.5));
    I.raw(G, C.ink); I.raw(Q, far ? C.d : C.m, { as: 5 }); if (!far) { I.raw([N(-4, w * 0.1), N(L * 0.9, v * 0.1), N(L + 3, v), N(L * 0.5, w), N(-4, w)], C.l, { on: 5 }); I.raw([N(L * 0.1, w * 0.5), N(L * 0.72, w * 0.42), N(L * 0.8, w * 0.7), N(0, w * 0.86)], C.h, { on: 5 }); I.raw([N(-4, -w), N(L, -v), N(L, -v * 0.5), N(-4, -w * 0.45)], C.d, { on: 5 }); }
    I.ribbon([N(-2, w * 0.96), N(L * 0.5, w * 0.94), N(tip ? L : L + 1, tip ? v * 0.5 : v)], far ? [0, 1.8, 0] : [1.4, 2.6, 1.6], far ? C.h : C.r, { on: 5 }); if (!far) I.ribbon([N(-2, -w * 0.9), N(L * 0.6, -w * 0.84), N(L, -v * 0.8)], [0, 1.6, 0], C.e, { on: 5 });
    if (!tip && !far) { const q = N(L - 1, v * 0.35); for (const [x, y, t] of [[0, 0, C.r], [1, 0, C.h], [0, 1, C.h]]) I.dot(Math.round(q.x + x), Math.round(q.y + y), asoPx32(t), { on: 5 }); }
  }
}
function asoHisHand(I, k) {
  const C = ASO_CG, mx = (a, b) => asoMixPts(a, b, k), plate = (s, c) => { const P = asoPts(s), x = P.reduce((m, p) => m + p.x, 0) / P.length, y = P.reduce((m, p) => m + p.y, 0) / P.length; I.raw(P.map(p => ({ x: p.x + Math.sign(p.x - x) * 1.5, y: p.y + Math.sign(p.y - y) * 1.5 })), C.ink); I.raw(P, c, { as: 5 }); };
  asoClawInk(I, mx('424,186 396,214 384,240 390,262', '424,184 388,202 368,220 362,242'), [22, 19, 16, 8], true); asoClawInk(I, mx('416,176 384,200 368,226 370,250', '416,174 376,186 350,200 340,222'), [23, 20, 16, 8], true);
  // the arm: round plates, each lying over the one behind it. (u along it from the wrist, v across it: -1 the side in the light, 1 the dark one)
  const ax = { x: 506, y: 112 }, an = -0.49, ca = Math.cos(an), sa = Math.sin(an), hw = u => 41 + u * 0.13, AT = (u, v) => ({ x: ax.x + ca * u - sa * v * hw(u), y: ax.y + sa * u + ca * v * hw(u) }), bow = v => -13 * (1 - v * v), on = { on: 5 }, lane = (u0, u1, v0, v1, c, o = on) => { const P = [], R = []; for (let k = 0; k <= 10; k++) { const v = lerp(v0, v1, k / 10); P.push(AT(u0 + bow(v), v)); R.push(AT(u1 + bow(v), v)); } I.raw(P.concat(R.reverse()), c, o); }, arc = (u, v0, v1, W, c) => { const P = []; for (let k = 0; k <= 12; k++) { const v = lerp(v0, v1, k / 12); P.push(AT(u + bow(v), v)); } I.ribbon(P, W, c, on); }, along = (v, u0, u1, W, c) => { const P = []; for (let k = 0; k <= 8; k++) P.push(AT(lerp(u0, u1, k / 8) + bow(v), v)); I.ribbon(P, W, c, on); };
  // (a fin off the back of it: two blades, swept away from the hand)
  for (const [u, l, z] of [[128, 88, 46], [70, 74, 38]]) { const a = AT(u, -0.9), b = AT(u + 46, -0.95), t = AT(u + l, -1 - z / hw(u + l)); I.raw([{ x: a.x - 2, y: a.y - 1 }, { x: t.x + 2, y: t.y - 3 }, { x: b.x + 2, y: b.y + 2 }], C.ink); I.raw([a, t, b], C.m, { as: 5 }); I.raw([a, t, { x: lerp(a.x, b.x, 0.4), y: lerp(a.y, b.y, 0.4) }], C.h, on); I.ribbon([a, t], [2.6, 1.2], C.r, on); }
  for (const [u0, u1, g] of [[0, 50, 0.04], [40, 96, 0.04], [84, 150, 0.06], [138, 250, 0.08]]) {
    const vv = 1 + g; lane(u0 - 2, u1, -vv - 0.04, vv + 0.04, C.ink, {}); lane(u0, u1, -vv, vv, C.m, { as: 5 }); lane(u0, u1, 0.42, vv, C.d); lane(u0, u1, -vv, -0.14, C.l); lane(u0, u1, -0.86, -0.46, C.h); lane(u0, u1, -0.74, -0.6, '#7388bc'); lane(u0, u1, 0.8, 0.94, '#10162a');
    lane(u1 - 22, u1, -vv, 0.1, C.m); lane(u1 - 17, u1, -vv, vv, C.d);          // (what the next plate throws on it)
    along(-vv + 0.02, u0, u1 - 14, [3, 3], C.r); along(vv - 0.03, u0, u1 - 12, [2, 2], C.e); arc(u0 + 1.4, -vv, 0.5, [3, 2.6, 2, 0], C.r); arc(u0 + 7, -0.92, 0.9, [1.4, 1.8, 1.4], C.ink); arc(u0 + 9, -0.9, 0.5, [1.2, 1.4, 0], C.h);
    along(0.08, u0 + 14, u1 - 22, [0, 2, 0], C.ink); along(0.13, u0 + 14, u1 - 22, [0, 1.5, 0], C.l); for (const v of [-0.3, 0.3]) { const q = AT(u0 + 15 + bow(v), v); for (const [x, y, c] of [[-1, -1, C.ink], [0, -1, C.ink], [1, -1, C.ink], [-1, 0, C.ink], [2, 0, C.ink], [-1, 1, C.ink], [2, 1, C.ink], [0, 2, C.ink], [1, 2, C.ink], [0, 0, v < 0 ? C.r : C.h], [1, 0, C.h], [0, 1, C.h], [1, 1, C.l]]) I.dot(Math.round(q.x) + x, Math.round(q.y) + y, asoPx32(c), on); }
  }
  // the back of the hand: a plate over the wrist, a plate over the knuckles, and a guard on each knuckle
  plate('514,78 478,94 446,116 424,134 412,156 414,188 438,205 478,197 518,156', C.m); I.raw(asoPts('514,78 478,94 446,116 424,134 412,156 432,166 470,138 518,110'), C.l, on); I.raw(asoPts('506,86 474,101 444,122 432,134 448,136 478,117 512,100'), C.h, on); I.raw(asoPts('500,91 474,104 450,121 462,121 486,107 506,98'), '#7388bc', on); I.raw(asoPts('414,188 438,205 478,197 518,156 518,134 480,170 444,186 416,178'), C.d, on);
  I.line('514,79 478,95 446,117 425,135 413,156', [2, 3.2, 3, 3, 1.6], C.r, on); I.line('438,204 478,196 516,156', [1, 2.2, 0], C.e, on); I.line('424,168 462,146 518,120', [0, 2.4, 0], C.ink, on); I.line('424,171 462,149 516,124', [0, 1.6, 0], C.h, on); I.line('470,98 462,118 466,146 482,172 492,186', [2.2, 2.4, 2], C.ink, on); I.line('473,98 465,118 469,146 485,171', [2, 1.8, 0], C.h, on); I.line('430,178 452,174 478,158', [0, 1.6, 0], C.l, on);
  asoClawInk(I, mx('424,158 384,172 360,194 354,218', '424,158 380,164 350,172 334,186').map(p => ({ x: p.x, y: p.y + 4 })), [25, 21, 17, 8]); asoClawInk(I, mx('424,142 386,144 356,158 342,178', '424,142 386,140 354,152 322,180'), [25, 21, 17, 8]);
  for (const [x, y, r] of [[428, 164, 12], [429, 143, 13]]) { const P = [[-1.25, 0], [-0.5, -1], [0.7, -1], [1.3, -0.1], [0.7, 1], [-0.5, 1]], A = P.map(([a, b]) => ({ x: x + a * r, y: y + b * r })); I.raw(P.map(([a, b]) => ({ x: x + a * (r + 1.6), y: y + b * (r + 1.6) })), C.ink); I.raw(A, C.l, { as: 5 }); I.raw([A[0], A[1], A[2], A[3], { x, y: y - 2 }], C.h, on); I.raw([A[0], { x, y: y + 1 }, A[3], A[4], A[5]], C.m, on); I.ribbon([A[0], A[1], A[2]], [1.4, 2.6, 1], C.r, on); I.ribbon([A[0], { x, y: y - 1 }, A[3]], [0, 1.6, 0], '#7388bc', on); }
  asoClawInk(I, mx('476,184 444,212 424,232 416,252', '476,182 440,204 412,214 388,212'), [27, 22, 17, 8]);
}
function asoHandsInk(I, S) { I.raw([{ x: 0, y: 0 }, { x: I.w, y: 0 }, { x: I.w, y: I.h }, { x: 0, y: I.h }], '#b99c8c'); asoHisHand(I, S.k); asoHerHand(I, S.k); }

// ---------------------------------------------------------------- kept pictures: each drawn once, a stroke at a time while the fight goes on (saiJobs), so nothing waits for them
const ASO_REEL = new Map();
function asoReel(key, w, h, x0, y0, gen) {          // the picture `key`, w x h, cut out of the paper at x0, y0
  let o = ASO_REEL.get(key); if (o) return o; o = { c: null, x: x0, y: y0 }; ASO_REEL.set(key, o);
  o.gen = (function* () { const I = asoInk(640, 360); yield* gen(I); const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h), P = new Uint32Array(d.data.buffer); for (let y = 0; y < h; y++) P.set(I.px.subarray((y + y0) * 640 + x0, (y + y0) * 640 + x0 + w), y * w); g.putImageData(d, 0, 0); o.c = c; o.gen = null; })();
  saiJobs.add((function* () { while (!o.c) { o.gen.next(); yield; } })()); return o;
}
const asoReelNow = o => { while (!o.c) o.gen.next(); return o; };
