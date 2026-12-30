'use strict';
// SHARED PARTS OF THE CLIMB'S ENEMIES (area 3 act 1, plan 54): the approved looks of tools/stair-*.js were drawn with these; here they are
// for the game, with the hide's strokes fixed to the body so they ride along with it. Every name starts with clb.

const CLB_G = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8'].map(PK);          // embers, dark to white hot
const CLB_BONE = ['#4a3c38', '#8c7a6c', '#cfc0a8', '#fff6e0'].map(PK), CLB_DARK = PK('#1c0806');
const clbNz = (x, y, s) => cellNoise(x, y, s);
const clbMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const clbOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
const clbP = L => L.map(([x, y]) => ({ x, y }));
// a frame parts hang from: o where it is, a its turn in degrees (plus: nose down)
const clbFrame = (o, a = 0) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), f = (x, y) => ({ x: o.x + x * c - y * s, y: o.y + x * s + y * c }); f.o = o; f.a = a; f.c = c; f.s = s; return f; };
// hide in clumps of strokes along dir, over the light of a mass. (x, y): the point in the part's own frame
const clbFur = (T, dir, seed = 1, len = 9, wid = 1.7) => {
  const fn = typeof dir === 'function', n = T.length - 1; let c = fn ? 0 : Math.cos(dir), s = fn ? 0 : Math.sin(dir), l0 = NaN, k0 = NaN, off = 0, h = 0;          // (a lane's and a stroke's own numbers, kept till the next one)
  return (x, y, l) => {
    if (fn) { const a = dir(x, y); c = Math.cos(a); s = Math.sin(a); }
    const u = x * c + y * s, v = y * c - x * s, lane = Math.floor(v / wid); if (lane !== l0) { l0 = lane; k0 = NaN; off = hash2(lane, 3, seed) * len; }
    const k = (u + off) / len, K = Math.floor(k), f = k - K; if (K !== k0) { k0 = K; h = hash2(lane, K, seed); }
    return T[clamp(Math.round(l * n + (h - 0.5) * 1.8 + (f > 0.74 ? 0.9 : f < 0.16 ? -0.9 : 0)), 0, n)];
  };
};
// one solid body out of round lumps that run into each other, lit from above. B: [x, y, rx, ry, z, turn] in frame f
const CLB_BUF = { H: new Float32Array(1), lo: new Int32Array(512), hi: new Int32Array(512) };
function clbMass(f, B, paint) {
  const K = 0.45, L = B.map(([x, y, rx, ry, z, turn = 0]) => { const p = f(x, y), a = (turn + f.a) * D2R; return [p.x, p.y, rx, ry, z || Math.min(rx, ry), Math.cos(a), Math.sin(a)]; });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, rx, ry, , c, s] of L) { const hx = Math.hypot(rx * c, ry * s) + 1, hy = Math.hypot(rx * s, ry * c) + 1; x0 = Math.min(x0, x - hx); x1 = Math.max(x1, x + hx); y0 = Math.min(y0, y - hy); y1 = Math.max(y1, y + hy); }
  const [a0, b0, a1, b1] = prBox(x0, y0, x1, y1); if (a1 < a0 || b1 < b0) return; const W = a1 - a0 + 3, N = W * (b1 - b0 + 3); if (CLB_BUF.H.length < N) CLB_BUF.H = new Float32Array(N); const H = CLB_BUF.H; H.fill(0, 0, N);
  const lo = CLB_BUF.lo, hi = CLB_BUF.hi, hh = b1 - b0 + 3, OX = PR.ox, OY = PR.oy; for (let y = 0; y < hh; y++) { lo[y] = 1e9; hi[y] = -1; }          // (how far each row is filled)
  for (const [bx, by, rx, ry, z, c, s] of L) {
    const hx = Math.hypot(rx * c, ry * s), hy = Math.hypot(rx * s, ry * c), xa = Math.max(a0 - 1, Math.floor(bx - hx - OX)), xb = Math.min(a1 + 1, Math.ceil(bx + hx - OX)), ya = Math.max(b0 - 1, Math.floor(by - hy - OY)), yb = Math.min(b1 + 1, Math.ceil(by + hy - OY)), Kz = K * z;
    for (let y = ya; y <= yb; y++) {
      const dy = y + 0.5 + OY - by, us = dy * s, vc = dy * c, q = y - b0 + 1, row = q * W - a0 + 1; let f0 = 0, f1 = -9;
      for (let x = xa; x <= xb; x++) { const dx = x + 0.5 + OX - bx, u = (dx * c + us) / rx, v = (vc - dx * s) / ry, r = u * u + v * v; if (r < 1) { if (f1 === -9) f0 = x; f1 = x; H[row + x] += Math.exp(Kz * Math.sqrt(1 - r)); } else if (f1 !== -9) break; }
      if (f1 !== -9) { f0 += 1 - a0; f1 += 1 - a0; if (f0 < lo[q]) lo[q] = f0; if (f1 > hi[q]) hi[q] = f1; }
    }
  }
  for (let y = 0; y < hh; y++) for (let i = y * W + lo[y], e = y * W + hi[y]; i <= e; i++) if (H[i]) H[i] = Math.log(H[i]) / K + 0.01;
  prPart(); const SW = PR.SW, col = PR.col, id = PR.id, cur = PR.cur, fx = f.o.x, fy = f.o.y, fc = f.c, fs = f.s;
  for (let y = b0; y <= b1; y++) {
    const q = y - b0 + 1, x0 = Math.max(a0, lo[q] + a0 - 1), x1 = Math.min(a1, hi[q] + a0 - 1), Y = y + 0.5 + OY - fy, ys = Y * fs, yc = Y * fc;
    for (let x = x0; x <= x1; x++) {
      const i = q * W + x - a0 + 1; if (!H[i]) continue; const gx = (H[i + 1] - H[i - 1]) / 2, gy = (H[i + W] - H[i - W]) / 2, l = clamp((gx * 0.28 + gy * 0.78 + 0.5) / Math.sqrt(gx * gx + gy * gy + 1) * 0.82 + 0.06, 0, 1);
      const X = x + 0.5 + OX - fx, c = paint(Math.round(X * fc + ys), Math.round(yc - X * fs), l); if (c) { const o = y * SW + x; col[o] = c; id[o] = cur; }
    }
  }
}
// a limb along points P with radii r, all one mass; its strokes ride on its first point and its own angle
function clbLimb(P, r, paint, more = []) {
  const a = P[0], e = P[P.length - 1], f = clbFrame(a, Math.round(Math.atan2(e.y - a.y, e.x - a.x) / D2R / 4) * 4), B = [], loc = q => { const X = q.x - a.x, Y = q.y - a.y; return [X * f.c + Y * f.s, Y * f.c - X * f.s]; };
  for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], L = Math.hypot(q.x - p.x, q.y - p.y), n = Math.max(1, Math.ceil(L / Math.max(1.5, Math.min(r[i], r[i + 1]) * 0.8))); for (let k = i ? 1 : 0; k <= n; k++) { const R = lerp(r[i], r[i + 1], k / n) + 0.4; B.push([...loc(clbMix(p, q, k / n)), R, R, R * 0.8]); } }
  clbMass(f, B.concat(more), paint);
}
// quills: [x, y, angle, length, half width]
function clbQuills(L, R) { for (const [x, y, a, l, w] of L) { const u = castAt({ x, y }, a); prPart(); prNoRim(); prPoly([u(-1, -w), u(l * 0.55, -w * 0.5), u(l), u(l * 0.5, w * 0.6), u(-1, w)], R, 0.8); prLine(u(1, -w * 0.4), u(l - 1), R.l, true); } }
// teeth from a to b, pointing to one side (s)
// M: where the points go last (a body turning round squeezes them)
function clbTeeth(a, b, n, l, s, M = q => q, c = CLB_BONE) { const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * s, ny = (b.x - a.x) / L * s; for (let i = 0; i < n; i++) { const q = clbMix(a, b, (i + 0.5) / n), h = l * (0.65 + 0.5 * hash2(i, n, 5)); prPart(); prNoRim(); for (let k = 0; k <= h; k += 0.5) { const p = clbOff(q, nx * k, ny * k); prDot(M(p), c[k > h - 1.2 ? 3 : 2]); if (k < h * 0.5) prDot(M(clbOff(p, (b.x - a.x) / L, (b.y - a.y) / L)), c[1]); } } }
// the window in a side: a dark hollow with n ribs across it, the first `lit` of them burning (lit may be part of one). hot: the hollow's glow
function clbRibs(c, rx, ry, turn, n, lit, hot, T, t = 0) {
  prPart(); prNoRim(); const m = Math.max(rx, ry) + 1, [x0, y0, x1, y1] = prBox(c.x - m, c.y - m, c.x + m, c.y + m), C = Math.cos(turn * D2R), S = Math.sin(turn * D2R);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, dx = (X * C + Y * S) / rx, dy = (Y * C - X * S) / ry, r = Math.hypot(dx, dy); if (r > 1) continue;
    const k = (1 - dx * 1.22) / 2 * n - dy * dy * 0.35 + dy * 0.12, i = Math.floor(k), fr = Math.abs(k - i - 0.5), w = Math.max(0.17, 1.15 / (2 * rx / n)), on = i >= 0 ? clamp(lit - i, 0, 1) : 0, near = k > 0 ? clamp(lit - k + 0.65, 0, 1) : 0, o = y * PR.SW + x; let v;
    if (r > 0.9) v = T[dy < 0 ? 1 : 0];
    else if (fr < w && i >= 0 && i < n) v = on > 0.04 ? CLB_G[clamp(Math.round(1 + on * 3 - (r > 0.75 ? 1 : 0)), 0, 4)] : T[Math.max(0, T.length - 2 - (r > 0.7 ? 1 : 0))];
    else { const q = hot * (1.25 - r) * 2.6 + near * (1 - r * 0.7) * 1.6 + (clbNz(dx * rx / 3 + 9, dy * ry / 3 + 9 + t * 1.6, 4) - 0.5) * 0.9; v = q < 0.35 ? CLB_DARK : CLB_G[clamp(Math.floor(q), 0, 3)]; }
    PR.col[o] = v; PR.id[o] = PR.cur;
  }
}
// a loose pixel that takes no outline. over: on top of the body too
function clbSpeck(p, col, r = 0, over = false) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (r && Math.abs(dx) + Math.abs(dy) > r) continue; const x = Math.floor(p.x - PR.ox) + dx, y = Math.floor(p.y - PR.oy) + dy; if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) continue; const i = y * PR.SW + x; if (PR.col[i] && !over) continue; PR.col[i] = col; PR.id[i] = SMEAR; }
}
const clbEmber = (p, r = 2, k = 1) => { const R = Math.ceil(r) + 1; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d <= r + 0.6) clbSpeck(clbOff(p, x, y), CLB_G[clamp((d < r * 0.45 ? 4 : d < r * 0.85 ? 3 : 2) - (k < 0.5 ? 1 : 0), 0, 4)], 0, true); } };
// hanging or streaming cloth as points: from a, at dir degrees, bending to the floor by droop, with a wave
function clbCurve(a, dir, n, seg, droop = 0.5, wave = 0, ph = 0) { const P = [{ x: a.x, y: a.y }]; for (let i = 1; i < n; i++) { const k = i / (n - 1), d = (dir + (90 - dir) * droop * k + wave * Math.sin(ph + i * 0.9)) * D2R; P.push({ x: P[i - 1].x + Math.cos(d) * seg, y: P[i - 1].y + Math.sin(d) * seg }); } return P; }
// the point where two lengths meet between a and b (a knee or a hock); side: which way it bends
function clbBend(a, b, l1, l2, side) { const dx = b.x - a.x, dy = b.y - a.y, D = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.2, l1 + l2 - 0.2), k = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), an = Math.atan2(dy, dx) + side * k; return { x: a.x + Math.cos(an) * l1, y: a.y + Math.sin(an) * l1 }; }
// a foot's place in a stride: ph counts strides, S how far the body goes over one planted foot. Planted it goes straight back under the body, then it swings
// through. [x from its own place, how high]
const clbStep = (ph, S, up) => { const f = ph - Math.floor(ph); if (f < 0.5) return [lerp(S / 2, -S / 2, f * 2), 0]; const k = (f - 0.5) * 2; return [lerp(-S / 2, S / 2, smooth(k)), Math.sin(Math.PI * k) * up]; };
