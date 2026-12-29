'use strict';
// THE LAST DRAGON ITSELF (2026-12-29): its head, neck and wings, out of the pictures in ar-dragon-art.js (made by tools/dragon-parts.py). Tess calls it (js/arena-call-dragon.js), and Mantle wears its skin (ar-mantle-fx.js: mtlHead). Names start with drg.
// Every part comes twice: as it looks in the dark, and the light that gets out between its scales when it's breathing (g: 0 none, 1 all of it).
const drgArt = n => arxPic2('arDragon', n), drgReady = () => !!(drgArt('up') && drgArt('low') && drgArt('nk'));
// A part at another size, kept: every pixel is the average of the ones it stands for, and its edges stay hard. (Letting the browser shrink them cost 20 ms a part, and there are a dozen.)
// drgWarm(zs, small): the sizes it will be wanted at, made ahead a few at a time by drgStep, so they aren't all made in the one picture it turns up in
const DRG_MEM = new Map(), DRG_Z = new Map(), DRG_TODO = [], drgZ = k => (k < 1 ? Math.max(0.1, Math.round(k * 40) / 40) : 1);
function drgSized(A, z) {
  if (!(z < 1)) return A; const key = A.n + '|' + z.toFixed(3), had = DRG_Z.get(key); if (had) return had; let m = DRG_MEM.get(A.n); if (!m) { m = document.createElement('canvas'); m.width = A.w; m.height = A.h; const g = m.getContext('2d', { willReadFrequently: true }); g.drawImage(A.c, 0, 0); m = g.getImageData(0, 0, A.w, A.h).data; DRG_MEM.set(A.n, m); }
  const w = Math.max(1, Math.round(A.w * z)), h = Math.max(1, Math.round(A.h * z)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; const I = g.createImageData(w, h), D = I.data, fx = A.w / w, fy = A.h / h;
  for (let y = 0, o = 0; y < h; y++) { const y0 = y * fy, y1 = Math.min(A.h, y0 + fy); for (let x = 0; x < w; x++, o += 4) { const x0 = x * fx, x1 = Math.min(A.w, x0 + fx); let r = 0, G = 0, b = 0, a = 0, n = 0;
    for (let v = Math.floor(y0); v < y1; v++) { const wy = Math.min(v + 1, y1) - Math.max(v, y0); for (let u = Math.floor(x0), p = (v * A.w + u) * 4; u < x1; u++, p += 4) { const q = wy * (Math.min(u + 1, x1) - Math.max(u, x0)), e = q * m[p + 3]; n += q; if (e) { r += m[p] * e; G += m[p + 1] * e; b += m[p + 2] * e; a += e; } } }
    if (a > 110 * n) { D[o] = r / a; D[o + 1] = G / a; D[o + 2] = b / a; D[o + 3] = 255; } } }
  g.putImageData(I, 0, 0); if (DRG_Z.size > 420) for (const e of DRG_Z.keys()) { DRG_Z.delete(e); if (DRG_Z.size < 300) break; } const R = { c, w, h, ox: Math.round(A.ox * z), oy: Math.round(A.oy * z), n: key }; DRG_Z.set(key, R); return R;
}
function drgWarm(zs, small) { const add = (n, z) => { for (const e of ['', 'G']) DRG_TODO.push([n + e, z]); }; for (const z of zs) for (const n of ['up', 'low', 'roof', 'tongue', 'sp1', 'sp2']) add(n, z); if (small) for (let i = 8; i < 20; i++) for (const n of ['sp1', 'sp2', 'sp3']) add(n, i / 20); }
function drgStep(ms = 3) { if (!DRG_TODO.length) return; const t = performance.now(); do { const [n, z] = DRG_TODO.shift(), A = drgArt(n); if (A) drgSized(A, z); } while (DRG_TODO.length && performance.now() - t < ms); }
function drgPut(q, n, z, deg, g) { const A = drgArt(n); if (!A) return; const D = drgSized(A, z); q.save(); q.rotate(deg * D2R); q.drawImage(D.c, -D.ox, -D.oy); if (g > 0.03) { const B = drgArt(n + 'G'), E = B && drgSized(B, z), al = q.globalAlpha; if (E) { q.globalAlpha = al * Math.min(1, g); q.drawImage(E.c, -E.ox, -E.oy); q.globalAlpha = al; } } q.restore(); }
// x, y: where its jaws are hinged · a: which way it looks on the screen (0 right, 180 left) · k: how big · op: how open (0 shut, 1 a roar) · g: how much light · fl: how far its crest is up (goes with op if you don't say)
const DRG_CREST = [['sp1', 42, -38, 62, 1], ['sp1', 46, -28, 76, 0.9], ['sp1', 48, -16, 90, 0.8], ['sp2', 47, -4, 102, 0.7], ['sp2', 42, 8, 114, 0.6]];
function drgHead(q, x, y, o = {}) {
  if (!drgReady()) return; const k = o.k ?? 1, a = o.a ?? 180, lf = o.keep || Math.cos(a * D2R) <= 0, z = drgZ(k), c = k / z, op = o.op ?? 0, g = o.g || 0, fl = o.fl ?? op, up = 15 * op, lo = 5 - 26 * op;
  q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= o.al ?? 1; q.translate(Math.round(x), Math.round(y)); q.rotate((lf ? a - 180 : a) * D2R); q.scale(lf ? c : -c, c);
  for (const [n, X, Y, d, w] of DRG_CREST) { const s = up * D2R, cx = (X * Math.cos(s) - Y * Math.sin(s)) * z, cy = (X * Math.sin(s) + Y * Math.cos(s)) * z; q.save(); q.translate(cx, cy); drgPut(q, n, z, d + up - 40 * fl * w, g * 0.9); q.restore(); }
  // the skin of its cheek, stretched between its jaws (you'd see the sky through it otherwise)
  if (op > 0.05 && !o.bite) { const A = [], R = 58; for (let i = 0; i <= 8; i++) { const u = i / 8, d = R * (1 - 0.34 * Math.sin(Math.PI * u)), t = lerp(up + 1, lo - 3, u) * D2R; A.push([-d * Math.cos(t), -d * Math.sin(t) + 3]); } for (let y = -70; y < 70; y++) { let x0 = 1e9; for (let i = 0; i < 8; i++) { const a = A[i], b = A[i + 1], ya = a[1] * z, yb = b[1] * z; if ((y - ya) * (y - yb) <= 0 && ya !== yb) x0 = Math.min(x0, lerp(a[0], b[0], (y - ya) / (yb - ya)) * z); } if (x0 < 1e8) { q.fillStyle = '#060a18'; q.fillRect(Math.round(x0), y, Math.round(-x0) + 4, 1); q.fillStyle = g > 0.3 ? '#1c5cb0' : '#1a2c5c'; q.fillRect(Math.round(x0), y, 2, 1); } } }
  if (!o.bite) { drgPut(q, 'roof', z, up, g); drgPut(q, 'tongue', z, lo, g); }          // (bite: there's somebody in there, and they're drawn behind it)
  // down its throat
  if (g > 0.05 && op > 0.12) { q.save(); q.rotate((up + lo) / 2 * D2R); arxGlow(q, -26 * z, 4 * z, Math.round(18 + 22 * g), '#54c4ff', 0.85 * Math.min(1, g) * Math.min(1, op * 2.4)); q.restore(); }
  drgPut(q, 'low', z, lo, g); drgPut(q, 'up', z, up, g);
  // its eye
  { const s = up * D2R, X = -46 * z, Y = -28 * z; arxGlow(q, X * Math.cos(s) - Y * Math.sin(s), X * Math.sin(s) + Y * Math.cos(s), Math.round(12 * z) + 3, '#ff9a20', 0.42 + 0.2 * Math.min(1, op)); }
  q.restore();
}
// where something on its head is on the screen: X, Y in the picture's own pixels, from the hinge (nose -120, eye -46 -28), on the top half of its head
const drgAt = (x, y, o, X, Y) => { const lf = Math.cos(o.a * D2R) <= 0, k = o.k ?? 1, s = 15 * (o.op || 0) * D2R, ux = (X * Math.cos(s) - Y * Math.sin(s)) * (lf ? k : -k), uy = (X * Math.sin(s) + Y * Math.cos(s)) * k, r = (lf ? o.a - 180 : o.a) * D2R; return { x: x + ux * Math.cos(r) - uy * Math.sin(r), y: y + ux * Math.sin(r) + uy * Math.cos(r) }; };
// its neck. P: a line from its body to the back of its head, w(u): how wide to each side, g(u): how much light, side: 1 its back is on the left of the way the line goes, -1 on the right. Spines all the way up
function drgNeck(q, P, o) {
  const T = drgArt('nk'), G = drgArt('nkG'); if (!T) return; const L = mtlLine(P), st = 3, sd = o.side ?? 1, g = o.g || (() => 0); q.save(); q.imageSmoothingEnabled = false; if (o.al != null) q.globalAlpha *= o.al; const al = q.globalAlpha, m = q.getTransform();
  // (the far ones first, so each one's foot is under the next)
  for (let d = o.from || 6, i = 0; d < L.N - 4; i++) { const u = d / L.N, w = o.w(u), p = L.at(d), n = w > 30 ? (i % 2 ? 'sp1' : 'sp2') : i % 2 ? 'sp2' : 'sp3', z = clamp(w / 34, 0.4, 1.3); q.setTransform(m); q.translate(p.x + Math.sin(p.a) * w * 0.8 * sd, p.y - Math.cos(p.a) * w * 0.8 * sd); q.rotate(p.a); q.scale(-1, sd); drgPut(q, n, z < 1 ? Math.round(z * 20) / 20 : 1, -6 + (o.lift || 0) * -16, g(u) * 0.9); d += 11 + w * 0.34; }
  for (let d = 0, s = 0; d <= L.N; d += st) { const u = d / L.N, p = L.at(d), w = o.w(u), sx = Math.floor(((o.off || 0) + s) % 496); s += st * 33 / Math.max(8, w); q.setTransform(m); q.translate(Math.round(p.x), Math.round(p.y)); q.rotate(p.a); q.scale(1, sd); const sw = Math.max(2, Math.round((st + 3) * 33 / Math.max(8, w))); q.drawImage(T.c, sx, 0, Math.min(sw, 512 - sx), 72, -(st + 3) / 2, -w * 36 / 33, st + 3, w * 72 / 33); const e = G ? g(u) : 0; if (e > 0.03) { q.globalAlpha = al * Math.min(1, e); q.drawImage(G.c, sx, 0, Math.min(sw, 512 - sx), 72, -(st + 3) / 2, -w * 36 / 33, st + 3, w * 72 / 33); q.globalAlpha = al; } }
  q.setTransform(m); q.restore();
}
// a wing. x, y: its shoulder · k: how big · op: 0 folded up behind it, 1 all the way out · lf: out to the left · rot: turned by so much (down is more) · g: light in its veins
function drgWing(q, x, y, o) {
  const op = clamp(o.op, 0, 1.15); if (op <= 0.02 || !drgArt('wing')) return; const k = o.k ?? 1, z = k < 1 ? Math.round(k * 40) / 40 : 1, c = k / z; q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= (o.al ?? 1) * clamp(op * 5, 0, 1); q.translate(Math.round(x), Math.round(y)); if (o.lf) q.scale(-1, 1); q.rotate(((o.rot || 0) - 44 * (1 - Math.min(1, op))) * D2R); q.scale(c * lerp(0.16, 1, op), c * lerp(0.72, 1, op)); drgPut(q, 'wing', z, 0, o.g || 0); q.restore();
}
