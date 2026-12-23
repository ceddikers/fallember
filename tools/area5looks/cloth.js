'use strict';
// AREA 5's SECRET BOSSES, first looks: what they need on top of kit.js. Cloth with a pattern in it, and things made of light. Names start with a5.

// the part just drawn, coloured again: f(x, y) gives another ramp (or nothing, to leave it). The light and the folds stay as they were
function a5Recol(A, f) {
  const M = new Map(); A.t.forEach((c, i) => M.set(c >>> 0, i / (A.t.length - 1)));
  for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) { const i = y * PR.SW + x; if (PR.id[i] !== PR.cur || !PR.col[i]) continue; const k = M.get(PR.col[i] >>> 0); if (k === undefined) continue; const B = f(x + PR.ox + 0.5, y + PR.oy + 0.5); if (B) PR.col[i] = B.t[Math.round(k * (B.t.length - 1))]; }
}
// where a point is on a piece of cloth hung from a to b (its top edge) and c to d (its foot): u across 0..1, v down 0..1
const a5Uv = (a, b, c, d) => { a = a5P(a); b = a5P(b); c = a5P(c); d = a5P(d); return (x, y) => { let u = 0.5, v = 0.5; for (let i = 0; i < 6; i++) { const px = lerp(lerp(a.x, b.x, u), lerp(c.x, d.x, u), v), py = lerp(lerp(a.y, b.y, u), lerp(c.y, d.y, u), v), ux = lerp(b.x - a.x, d.x - c.x, v), uy = lerp(b.y - a.y, d.y - c.y, v), vx = lerp(c.x - a.x, d.x - b.x, u), vy = lerp(c.y - a.y, d.y - b.y, u), D = ux * vy - uy * vx || 1e-6, ex = x - px, ey = y - py; u += (ex * vy - ey * vx) / D; v += (ux * ey - uy * ex) / D; } return [u, v]; }; };
// a fair-weather sky: the lining of everything Foul has on
const A5SKY = a5R(['#123a78', '#1c5cac', '#2f88d8', '#56b4f4', '#94dcff', '#d8f8ff']), A5CLOUD = a5R(['#5c88b8', '#90b8dc', '#c4e0f4', '#ecf8ff', '#ffffff', '#ffffff']);
const a5Clouds = (L, s = 1) => (x, y) => { for (const [a, b, r] of L) for (const [dx, dy, k] of [[0, 0, 1], [-1.0, 0.25, 0.7], [1.05, 0.2, 0.75], [-0.4, -0.35, 0.7], [1.8, 0.45, 0.45], [-1.8, 0.45, 0.4]]) { const X = x - a - dx * r * s, Y = (y - b - dy * r * s) * 1.25; if (X * X + Y * Y < (r * k * s) ** 2 && y < b + r * 0.55 * s) return A5CLOUD; } return null; };
// a filled shape of light, whole pixels: f(x, y) gives a colour (packed) or nothing
const a5Fill = (P, f, over = false) => { P = P.map(a5P); const y0 = Math.floor(Math.min(...P.map(q => q.y))), y1 = Math.ceil(Math.max(...P.map(q => q.y))); for (let y = y0; y <= y1; y++) { const X = [], Y = y + 0.5; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > Y) !== (P[j].y > Y)) X.push((P[j].x - P[i].x) * (Y - P[i].y) / (P[j].y - P[i].y) + P[i].x); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.ceil(X[i] - 0.5); x <= Math.floor(X[i + 1] - 0.5); x++) { const c = f(x + 0.5, Y); if (c) a5Sm(x + 0.5, Y, c, over); } } };
// a lock of hair, a flame, a feather: thick at the root, drawn out to a point, along a curve
const a5Lock = (P, w, tip = 0.5, n = 5) => { const S = a5Sp(P, n, true), m = S.length - 1, W = u => Math.max(tip, w * Math.pow(Math.sin(Math.PI * clamp(0.28 + u * 0.72, 0, 1)), 0.8)); return S.slice(0, -1).map((q, i) => ['c', q, S[i + 1], W(i / m), W((i + 1) / m)]); };
