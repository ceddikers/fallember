'use strict';
// The animals among area 3 act 3's looks, third round (2026-12-20, "look more natural and less uncanny valley"): sl* the Sleeper (hound, hare, newt)
// and qtA, qtB of the Quiet (skater, deer). Not loaded by the game: tools/stair.html. Real joints and muscles, markings a real animal has, and
// smooth light with single hairs laid over it. No mouths. x+ is toward the party.

// A body from groups of muscles. g: { m: [[x1, y1, x2, y2, r1, r2, z]...], z, k (how softly its muscles melt together), tone, fur (which way the hair
// lies, radians or a function), len, skin }. o.mark(x, y, group index, normal y) adds to the light; o.tint(x, y, light) may give a colour of its own.
function wbSculpt(G, T, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of G) for (const [a, b, c, d, r, q] of g.m) { const R = Math.max(r, q) + 5; x0 = Math.min(x0, a - R, c - R); x1 = Math.max(x1, a + R, c + R); y0 = Math.min(y0, b - R, d - R); y1 = Math.max(y1, b + R, d + R); }
  const [bx0, by0, bx1, by1] = prBox(x0, y0, x1, y1), W = bx1 - bx0 + 3, Hh = by1 - by0 + 3, H = new Float32Array(W * Hh), I = new Int8Array(W * Hh).fill(-1), D = new Int8Array(W * Hh);
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const X = x + bx0 - 1 + PR.ox + 0.5, Y = y + by0 - 1 + PR.oy + 0.5; let best = -1e9, id = -1;
    G.forEach((g, gi) => {
      const K = g.k || 0.5; let s = 0, n = 0;
      for (const [a, b, c, d, r, q, z = 0] of g.m) { const ex = c - a, ey = d - b, L = ex * ex + ey * ey, t = L ? clamp(((X - a) * ex + (Y - b) * ey) / L, 0, 1) : 0, R = r + (q - r) * t, dd = (X - a - ex * t) ** 2 + (Y - b - ey * t) ** 2; if (dd >= R * R) continue; s += Math.exp(K * (Math.sqrt(R * R - dd) * 0.85 + z)); n++; }
      if (n) { const h = Math.log(s) / K + (g.z || 0) + 40; if (h > best) { best = h; id = gi; } }
    });
    if (id >= 0) { H[y * W + x] = best; I[y * W + x] = id; }
  }
  prPart(); const N = T.length;
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, id = I[i]; if (id < 0) { D[i] = -1; continue; }
    const same = j => I[j] >= 0 && Math.abs(H[j] - H[i]) < 5 ? H[j] : null, l = same(i - 1), r = same(i + 1), u = same(i - W), d = same(i + W), h = H[i];
    const gx = l !== null && r !== null ? (r - l) / 2 : l !== null ? Math.min(h - l, 0) - 0.8 * (r === null && I[i + 1] < 0) : r !== null ? Math.max(r - h, 0) + 0.8 * (I[i - 1] < 0) : 0, gy = u !== null && d !== null ? (d - u) / 2 : u !== null ? Math.min(h - u, 0) - 0.8 : d !== null ? Math.max(d - h, 0) + 0.8 : 0;
    const n = 1 / Math.hypot(gx, gy, 1), g = G[id], X = x + bx0 - 1 + PR.ox, Y = y + by0 - 1 + PR.oy;
    let t = 0.42 + 0.36 * (-gx * 0.26 + gy * 0.7) * n + 0.12 * n + (g.tone || 0) + (o.mark ? o.mark(X, Y, id, gy * n) : 0);
    // a soft dark line where one muscle group passes in front of another
    for (const j of [i - 1, i + 1, i - W, i + W]) if (I[j] >= 0 && I[j] !== id && H[j] > h + 2.2) { t -= 0.2; break; }
    D[i] = clamp(Math.floor(t * N), 0, N - 1); const col = o.tint && o.tint(X, Y, t, id), p = (y + by0 - 1) * PR.SW + x + bx0 - 1; PR.col[p] = col || T[D[i]]; PR.id[p] = PR.cur; if (col) D[i] = -2;
  }
  // hairs: one tone off the coat, thin, lying the way the coat lies; at the edge some stand a little proud of the body
  const S = o.step || 3; let q = 0;
  for (let y = 1; y < Hh - 1; y += S) for (let x = 1; x < W - 1; x += S) {
    q++; const px = clamp(Math.round(x + hash2(q, 1, 4) * S), 1, W - 2), py = clamp(Math.round(y + hash2(q, 2, 4) * S), 1, Hh - 2), i = py * W + px, id = I[i]; if (id < 0 || D[i] < 0) continue; const g = G[id]; if (g.skin) continue;
    const X = px + bx0 - 1 + PR.ox, Y = py + by0 - 1 + PR.oy, a = (typeof g.fur === 'function' ? g.fur(X, Y) : g.fur) + (hash2(q, 3, 4) - 0.5) * 0.5, L = (g.len || 5) * (0.6 + 0.8 * hash2(q, 4, 4)), up = hash2(q, 5, 4) > 0.5 ? 1 : -1; let out = 0;
    for (let k = 0; k < L; k++) { const cx = Math.round(px + Math.cos(a) * k), cy = Math.round(py + Math.sin(a) * k); if (cx < 0 || cy < 0 || cx >= W || cy >= Hh) break; const j = cy * W + cx, p = (cy + by0 - 1) * PR.SW + cx + bx0 - 1; if (cx + bx0 < 1 || cy + by0 < 1 || cx + bx0 > PR.w || cy + by0 > PR.h) break;
      if (I[j] < 0) { if (Y > -9 || ++out > (g.tuft ?? 2)) break; if (PR.col[p] && PR.id[p] !== PR.cur) break; PR.col[p] = T[clamp(D[i] + (up > 0 ? 1 : 0), 0, N - 1)]; PR.id[p] = PR.cur; continue; }
      if (I[j] !== id || D[j] < 0 || Math.abs(H[j] - H[i]) > 9) break; PR.col[p] = T[clamp(D[j] + up, 0, N - 1)]; }
  }
}
// an ear: a leaf along P. w its half width, at its widest at o.at; inner a ramp for the hollow (seen from the open side), tip a dark end
function wbEar(P, w, T, o = {}) {
  const C = a3Smooth(P, 8), n = C.length - 1, M = o.at || 0.42, [x0, y0, x1, y1] = prBox(Math.min(...C.map(c => c.x)) - w - 1, Math.min(...C.map(c => c.y)) - w - 1, Math.max(...C.map(c => c.x)) + w + 1, Math.max(...C.map(c => c.y)) + w + 1); prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + PR.ox + 0.5, Y = y + PR.oy + 0.5; let b = 0, bd = 1e9; for (let i = 0; i <= n; i++) { const d = (C[i].x - X) ** 2 + (C[i].y - Y) ** 2; if (d < bd) { bd = d; b = i; } }
    const t = b / n, e = w * (t < M ? 0.5 + 0.5 * Math.sin(t / M * Math.PI / 2) : Math.cos((t - M) / (1 - M) * Math.PI / 2) ** 0.75), A = C[Math.max(0, b - 1)], B = C[Math.min(n, b + 1)], L = Math.hypot(B.x - A.x, B.y - A.y) || 1, s = ((X - C[b].x) * -(B.y - A.y) + (Y - C[b].y) * (B.x - A.x)) / L, k = s / Math.max(0.6, e); if (Math.abs(k) > 1 || bd > (w + 1) ** 2) continue;
    const inn = o.inner && Math.abs(k + 0.08) < 0.6 && t > 0.08 && t < 0.86, N = T.length; let v = (o.tone ?? 0.55) - k * 0.22 * (o.side || 1) - (Math.abs(k) > 0.8 ? 0.16 : 0) + (hash2(Math.floor(s * 1.2), Math.floor(b / 5), 3) - 0.5) * 0.1; if (o.tip && t > 1 - o.tip + (hash2(Math.floor(s), 2, 5) - 0.5) * 0.08) v = 0.06 + (k < -0.4 ? 0.12 : 0);
    const c = inn ? o.inner[clamp(Math.floor((0.5 - k * 0.5 - t * 0.2) * o.inner.length), 0, o.inner.length - 1)] : T[clamp(Math.floor(v * N), 0, N - 1)], i = y * PR.SW + x; PR.col[i] = c; PR.id[i] = PR.cur; }
}
const wbDots = (L, c) => { for (const [x, y] of L) prDot({ x, y }, c); };
const wbRow = (x, y, n, c) => { for (let i = 0; i < n; i++) prDot({ x: x + i, y }, c); };
// toes: short dark partings on a paw whose front is at x
const wbToes = (x, y, c) => { for (const [a, b] of [[0, 0], [0, 1], [-3, -0.4], [-3, 0.8]]) prDot({ x: x + a, y: y + b }, c); };
const wbSoft = (p, n, w, h, s) => { for (let i = 0; i < n; i++) rbSpeck({ x: p.x + hash2(i, 1, s) * w, y: p.y - hash2(i, 2, s) * h }, A3_G[2 + i % 2], 0, true); };
const WB_LIE = Math.PI - 0.35, WB_DOWN = Math.PI / 2 + 0.15;

// ================================================================ THE SLEEPER
const WB_WOLF = ['#14131d', '#242332', '#383748', '#525163', '#727080', '#96929c', '#bcb6b8', '#ded8d2'].map(PK), WB_HARE = ['#1a1210', '#30211b', '#4c362a', '#6c503c', '#8e6e52', '#b09070', '#cfb698', '#ece0cc'].map(PK), WB_NEWT = ['#2c1a28', '#4c3042', '#785464', '#a27e88', '#c4a4a6', '#dfc8c2', '#f2e6dc'].map(PK), WB_EARIN = ['#4a2420', '#7c443a', '#a8685a', '#c88c78'].map(PK);
// ---------------------------------------------------------------- A. the Old Hound: a great grey wolf. Dark saddle, pale legs and cheeks
const wbWolfMark = (top, face) => (x, y, g, up) => (g !== face && up > 0.3 && y < top ? -0.3 * clamp((up - 0.3) * 2.4, 0, 1) : 0) + (g === face ? (up > 0.45 ? -0.24 : up > 0.1 ? -0.06 : up > -0.3 ? 0.12 : 0.26) : 0) + (g !== face && up < -0.35 ? 0.08 : 0);
a3Look('slA', 'The Old Hound', WN_BEAST(), { idle: {}, act: { go: 1 } }, { tall: 60, hitY: 26, hitX: 20, face: { x: 46, y: -20 }, rim: '#d8dcf0' }, p => { const T = WB_WOLF;
  if (!p.go) {
    wbEar([[38, -30], [33, -37], [26, -41]], 4.4, T, { tone: 0.3 });
    wbSculpt([
      { m: [[26, -7, 52, -4, 4.6, 3.6], [52, -4, 60, -3.6, 4, 3.6]], z: -5, tone: -0.12, fur: 0.1, len: 4 },
      { m: [[-56, -14, -62, -8, 7, 7], [-62, -8, -44, -5, 7, 6]], z: -2, fur: 0.3, len: 7 },
      { m: [[12, -21, -16, -23, 20, 19], [-16, -23, -40, -20, 19, 18.5], [22, -23, 12, -22, 15, 18]], fur: WB_LIE, len: 6 },
      { m: [[20, -19, 29, -9, 14, 7], [29, -8, 60, -4.4, 5.6, 4], [60, -4.2, 68, -3.8, 4.6, 4]], z: 4, tone: 0.06, fur: (x, y) => x > 34 ? 0.1 : 1.2, len: 4 },
      { m: [[-42, -18, -20, -12, 15, 8.5], [-21, -11, -30, -6, 7, 4.5], [-30, -5, -8, -4, 4.6, 4], [-8, -4, -2, -3.8, 4.4, 4]], z: 5, tone: 0.03, fur: (x, y) => y > -8 ? 0.1 : 2.2, len: 5 },
      { m: [[22, -27, 38, -22, 14, 11]], z: 6, fur: 2.75, len: 9, tuft: 3 },
      { m: [[44, -20, 47, -19.5, 11, 10.4], [47, -14, 53, -13, 8.6, 7], [53, -17, 69, -11.4, 7.4, 4.6], [55, -11, 67, -8.6, 5, 3.6]], z: 13, k: 0.5, fur: 3.3, len: 4, tuft: 1 },
    ], T, { mark: wbWolfMark(-26, 6) });
    wbEar([[42, -27], [36, -34], [28, -37]], 5, T, { tone: 0.4, inner: T.slice(0, 3), at: 0.25 });
    prPart(); prEll({ x: 73, y: -12.6 }, 2.6, 2.1, WN_RAMP([T[0], T[0], T[1], T[4]])); for (const [x, y] of [[53, -18], [54, -17.2], [55, -16.8], [56, -16.8], [57, -17.2]]) { prDot({ x, y }, T[0]); prDot({ x, y: y - 1 }, T[2]); } wbToes(69, -4, T[1]); wbToes(-1, -4, T[1]); wbSoft({ x: 78, y: -10 }, 6, 22, 24, 3);
  } else {
    // awake: up on all four, head low, eyes on you
    wbEar([[67, -80], [68, -88], [67, -95]], 4.4, T, { tone: 0.28, at: 0.3 });
    wbSculpt([
      { m: [[28, -54, 38, -40, 9, 6.4], [38, -40, 47, -22, 5.6, 3.8], [47, -22, 52, -7, 3.6, 3.2], [52, -4, 60, -3.4, 4.2, 3.4], [-30, -58, -18, -42, 12, 7], [-18, -42, -34, -25, 6, 3.8], [-34, -25, -26, -7, 3.6, 3.2], [-26, -4, -18, -3.4, 4.2, 3.4]], z: -9, tone: -0.17, fur: WB_DOWN, len: 4 },
      { m: [[-44, -68, -60, -56, 6, 8], [-60, -56, -74, -40, 8.4, 7], [-74, -40, -82, -28, 6.4, 2]], z: -4, fur: 2.3, len: 9, tuft: 3 },
      { m: [[16, -60, -8, -62, 19, 16.5], [-8, -62, -34, -63, 15, 14], [22, -68, 10, -64, 13, 15]], fur: WB_LIE, len: 6 },
      { m: [[-36, -62, -30, -52, 15, 12], [-31, -52, -23, -40, 11, 6.6], [-23, -40, -46, -24, 6, 3.9], [-46, -24, -41, -7, 3.8, 3.4], [-41, -4, -32, -3.4, 4.6, 3.8]], z: 4, tone: 0.04, fur: (x, y) => y > -36 ? WB_DOWN : 2.3, len: 5 },
      { m: [[20, -66, 28, -52, 13, 9.5], [28, -52, 20, -42, 8.6, 6.8], [20, -42, 22, -22, 6, 4.1], [22, -22, 24, -7, 3.9, 3.5], [24, -4, 33, -3.4, 4.7, 3.9]], z: 5, tone: 0.05, fur: (x, y) => y > -40 ? WB_DOWN : 2.3, len: 5 },
      { m: [[26, -67, 42, -70, 16.5, 14.5], [42, -70, 56, -70, 14, 11], [34, -58, 46, -60, 12, 10]], z: 7, fur: (x, y) => y > -62 ? 2 : 2.8, len: 10, tuft: 4 },
      { m: [[62, -72, 66, -71, 11.4, 10.8], [66, -65, 72, -63, 9, 7.2], [72, -67, 88, -60.6, 7.6, 4.8], [74, -60.4, 86, -57.6, 5, 3.6]], z: 14, k: 0.5, fur: 3.3, len: 4, tuft: 1 },
    ], T, { mark: wbWolfMark(-60, 6) });
    wbEar([[60, -80], [60, -88], [57, -96]], 5.4, T, { tone: 0.5, inner: T.slice(1, 4), at: 0.3 });
    prPart(); prEll({ x: 92.4, y: -62.4 }, 2.7, 2.2, WN_RAMP([T[0], T[0], T[1], T[4]])); wbRow(69, -72, 4, T[0]); wbRow(71, -71, 4, T[0]); wbRow(71, -70, 4, T[0]); for (const [x, c] of [[72, 3], [73, 4]]) rbSpeck({ x, y: -70 }, A3_G[c], 0, true); rbSpeck({ x: 72, y: -69 }, A3_G[2], 0, true); for (const x of [34, 61, -31, -17]) wbToes(x, -4, T[1]); wbSoft({ x: 96, y: -54 }, 7, 16, 20, 5);
  } });
// ---------------------------------------------------------------- B. the Listener: a brown hare, black-tipped ears laid flat along its back until it hears you
const wbHareMark = face => (x, y, g, up) => (up > 0.2 ? -0.15 * clamp((up - 0.2) * 2, 0, 1) : 0) + (up < -0.3 ? 0.15 : 0) + (g === face ? (up < 0 ? 0.14 : up > 0.4 ? -0.13 : 0) : 0) + (hash2(Math.floor(x / 3), Math.floor(y / 2), 8) > 0.86 && up > -0.1 ? -0.09 : 0);
const wbHareEye = (x, y, T) => { prPart(); prNoRim(); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i / 1.12, j); if (d <= 4) prDot({ x: x + i, y: y + j }, d > 3.1 ? T[6] : d > 2.3 ? T[0] : d > 1.4 ? PK('#b8681c') : T[0]); } prDot({ x: x + 1, y: y - 1 }, T[7]); };
a3Look('slB', 'The Listener', WN_BEAST(), { idle: {}, act: { go: 1 } }, { tall: 66, hitY: 30, hitX: 12, face: { x: 38, y: -32 }, rim: '#f0e0c8' }, p => { const T = WB_HARE, ears = (A, B, w, s) => { wbEar(A, w, T, { tone: 0.34, tip: 0.16 }); return () => wbEar(B, w + 0.8, T, { tone: 0.56, tip: 0.15, inner: WB_EARIN, side: s }); };
  if (!p.go) {
    const near = ears([[25, -44], [4, -55], [-20, -59], [-46, -51]], [[27, -42], [8, -49], [-16, -48], [-40, -38]], 5, 1);
    wbSculpt([
      { m: [[-56, -15, -57, -14, 7, 6]], z: -4, tone: 0.3, fur: 2.6, len: 5 },
      { m: [[22, -8, 33, -5, 5, 4], [33, -4.4, 39, -4, 4.2, 3.6]], z: -5, tone: -0.1, fur: 0.2, len: 3 },
      { m: [[-26, -29, -8, -29, 26, 22], [-8, -27, 10, -24, 22, 18]], fur: WB_LIE, len: 5 },
      { m: [[-30, -24, -14, -15, 20, 12], [-26, -5, 6, -4.6, 5, 4.4], [6, -4.4, 12, -4, 4.6, 4]], z: 5, fur: (x, y) => y > -9 ? 0.1 : 2.2, len: 5 },
      { m: [[14, -20, 22, -10, 12, 6.4], [22, -8, 32, -4.6, 5, 4.2], [32, -4.4, 38, -4, 4.4, 3.8]], z: 4, fur: (x, y) => y > -9 ? 0.2 : 1.6, len: 4 },
      { m: [[14, -30, 26, -33, 14, 11]], z: 5, fur: 2.6, len: 6 },
      { m: [[31, -34, 34, -33, 11, 10.6], [35, -29, 40, -28, 9.6, 8.6], [40, -31, 45, -29, 8, 7]], z: 11, k: 0.45, fur: 3, len: 3, tuft: 1 },
    ], T, { mark: wbHareMark(6) }); near();
    for (const [x, y] of [[35, -35], [36, -34], [37, -33.4], [38, -33.2], [39, -33.4], [40, -34]]) { prDot({ x, y }, T[0]); prDot({ x, y: y - 1 }, T[6]); } wbDots([[52, -30], [53, -29], [52, -29], [51, -30]], T[1]); for (const e of [[60, -31], [61, -27], [59, -23]]) prLine({ x: 50, y: -27 }, { x: e[0], y: e[1] }, T[6]); wbToes(13, -4, T[1]); wbToes(39, -4, T[1]);
  } else {
    // sat up on its haunches, front feet still on the floor, both ears round to you
    const near = ears([[16, -92], [8, -112], [4, -132], [6, -148]], [[23, -93], [24, -114], [28, -134], [36, -150]], 5.8, -1);
    wbSculpt([
      { m: [[-40, -14, -42, -13, 7, 6]], z: -4, tone: 0.3, fur: 2.6, len: 5 },
      { m: [[18, -50, 28, -30, 7, 4.8], [28, -30, 30, -7, 4.4, 3.6], [31, -4.4, 37, -4, 4.2, 3.6]], z: -7, tone: -0.15, fur: WB_DOWN, len: 4 },
      { m: [[-18, -28, -10, -44, 23, 20], [-10, -44, 6, -60, 19, 14]], fur: 2.3, len: 5 },
      { m: [[-18, -25, -6, -17, 19, 12], [-14, -5, 14, -4.6, 5.2, 4.6], [14, -4.6, 21, -4, 4.8, 4]], z: 6, fur: (x, y) => y > -9 ? 0.1 : 2, len: 5 },
      { m: [[10, -58, 14, -48, 12.5, 9], [14, -48, 20, -28, 7.6, 4.8], [20, -28, 22, -7, 4.6, 3.8], [23, -4.4, 30, -4, 4.6, 3.9]], z: 6, fur: 1.65, len: 4 },
      { m: [[6, -64, 15, -78, 12, 9.4]], z: 5, fur: 1.9, len: 6 },
      { m: [[20, -85, 24, -84, 11, 10.6], [25, -80, 30, -79, 9.6, 8.6], [30, -82, 35, -80, 8, 7]], z: 11, k: 0.45, fur: 3, len: 3, tuft: 1 },
    ], T, { mark: wbHareMark(6) }); near();
    wbHareEye(26, -86, T); wbDots([[42, -81], [43, -80], [42, -80], [41, -81]], T[1]); for (const e of [[52, -83], [53, -78], [50, -73]]) prLine({ x: 40, y: -78 }, { x: e[0], y: e[1] }, T[6]); wbToes(22, -4, T[1]); wbToes(31, -4, T[1]);
    for (const r of [30, 42]) wnRing({ x: 22, y: -122 }, r, T[7], -46, 46);
  } });
// ---------------------------------------------------------------- C. the Cave Newt: blind, pale, flat-headed, with feather gills and a finned tail. What it has eaten glows through its skin
a3Look('slC', 'The Cave Newt', WN_BEAST(), { idle: {}, act: { go: 1 } }, { tall: 40, hitY: 16, hitX: 20, face: { x: 50, y: -14 }, rim: '#f0dcd8' }, p => { const T = WB_NEWT, RD = ['#3c0c18', '#742030', '#a83c44', '#d0746c'].map(PK), EM = ['#8c3c34', '#c0603c', '#e49450', '#f8cc88'].map(PK), go = p.go;
  const gill = (q, a, l, s, b) => { const C = rbCurve(q, a, 10, l / 9, 0.06, 12, s); for (let i = 2; i < 10; i++) for (const d of [-1, 1]) { const w = 5.4 * Math.sin(Math.PI * Math.min(1, i / 10 + 0.1)), u = castAt(C[i], a + d * 48); prLine(u(0), u(w), RD[b ? 1 : i % 3 ? 2 : 1]); } prPart(); prNoRim(); prChain(C, C.map((_, i) => 1.7 - i * 0.13), WN_RAMP(b ? [RD[0], RD[0], RD[1], RD[2]] : RD)); };
  const tail = (P, w) => { const C = a3Smooth(P, 10), n = C.length - 1; prPart(); prPoly([...C.map((c, i) => rbOff(c, 0, -w * (0.75 + 0.5 * Math.sin(i / n * Math.PI)) * (1 - (i / n) ** 3))), ...C.slice().reverse().map((c, k) => rbOff(c, 0, w * 0.75 * (1 - ((n - k) / n) ** 3)))], WN_RAMP([T[2], T[3], T[4], T[5]]), 0.7); for (let i = 3; i < n - 2; i += 3) { prLine(rbOff(C[i], 0, -2), rbOff(C[i], -3, -w * 0.95 * (1 - (i / n) ** 3)), T[2], true); } prPart(); prNoRim(); prChain(C.slice(0, n - 4), C.slice(0, n - 4).map((_, i) => lerp(w * 0.6, 0.6, i / (n - 4))), WN_RAMP([T[2], T[3], T[4], T[6]])); };
  const toes = (x, y, b) => { for (const a of [-24, 2, 28, 60]) { const u = castAt({ x, y }, a * 0.6); prLine(u(0), u(a === 60 ? 4 : 6), T[b ? 3 : 5]); } };
  const E = go ? [[-22, -13, 8.5], [-12, -15, 6], [0, -20, 4.5], [-31, -11, 4]] : [[-22, -10.5, 8.5], [-11, -12, 6], [1, -10, 4.5], [-32, -10, 4]], tint = (x, y, t) => { let g = 0; for (const [a, b, r] of E) g += Math.max(0, 1 - Math.hypot((x - a) / 1.5, y - b) / r) ** 1.4; g += (hash2(x, y, 6) - 0.5) * 0.12; return g > 0.16 ? EM[clamp(Math.floor(g * 3.2 + (t - 0.5) * 1.5), 0, 3)] : 0; };
  const mark = (x, y, g, up) => (g === 1 && Math.abs(((x + (y + 14) * 0.2) % 8 + 8) % 8) < 1 && up < 0.6 ? -0.11 : 0) + (ehNz(x / 5 + 90, y / 4 + 90, 3) - 0.5) * 0.14 + (up > 0.75 ? 0.06 : 0);
  if (!go) {
    tail([[-40, -13], [-62, -11], [-84, -9], [-104, -5]], 11); toes(-28, -3, 1); toes(38, -3, 1); for (const [a, l, s] of [[-82, 17, 5], [-116, 20, 6]]) gill({ x: 42, y: -20 }, a, l, s, 1);
    wbSculpt([{ m: [[-30, -11, -36, -5, 4.4, 3], [-36, -5, -28, -3.4, 3, 2.4], [24, -11, 32, -6, 4, 2.8], [32, -5, 38, -3.4, 2.6, 2.2]], z: -6, tone: -0.14, skin: 1 }, { m: [[-46, -12, -20, -13.5, 9, 12], [-20, -13.5, 12, -14, 12, 12.4], [12, -14, 32, -13, 12.2, 10]], skin: 1 }, { m: [[38, -13, 54, -11, 11.4, 10], [54, -10, 64, -8.6, 9, 6.8]], z: 2, k: 0.35, skin: 1 }, { m: [[-38, -12, -48, -8, 5.4, 4], [-48, -8, -42, -3.6, 3.6, 2.6], [20, -11, 11, -8, 4.6, 3.6], [11, -8, 18, -3.6, 3.4, 2.4]], z: 7, skin: 1 }], T, { mark, tint });
    toes(-41, -3); toes(19, -3); for (const [a, l, s] of [[-100, 20, 1], [-132, 25, 2], [-164, 24, 3]]) gill({ x: 38, y: -17 }, a, l, s); prDot({ x: 68, y: -12 }, T[2]); wbDots([[55, -16], [56, -16], [57, -15.6]], T[3]);
  } else {
    tail([[-42, -14], [-62, -14], [-84, -20], [-102, -32]], 11); toes(-26, -3, 1); toes(42, -3, 1); for (const [a, l, s] of [[-94, 24, 5], [-128, 27, 6], [-66, 18, 7]]) gill({ x: 46, y: -46 }, a, l, s, 1);
    wbSculpt([{ m: [[-30, -12, -34, -5, 4.4, 3], [-34, -5, -27, -3.4, 3, 2.4], [26, -27, 38, -18, 4.6, 3.2], [38, -18, 40, -4, 3, 2.4]], z: -6, tone: -0.14, skin: 1 }, { m: [[-46, -13, -22, -16, 9, 12], [-22, -16, 8, -24, 12, 12.4], [8, -24, 28, -35, 12.2, 10.4], [28, -35, 38, -42, 10.4, 10]], skin: 1 }, { m: [[42, -44, 56, -50, 11.4, 10], [56, -50, 66, -53, 9, 6.8]], z: 2, k: 0.35, skin: 1 }, { m: [[-38, -13, -48, -8, 5.4, 4], [-48, -8, -42, -3.6, 3.6, 2.6], [20, -26, 16, -14, 5, 3.6], [16, -14, 22, -3.6, 3.4, 2.5]], z: 7, skin: 1 }], T, { mark, tint });
    toes(-41, -3); toes(23, -3); for (const [a, l, s] of [[-112, 28, 1], [-146, 32, 2], [178, 28, 3]]) gill({ x: 40, y: -47 }, a, l, s); prDot({ x: 70, y: -57 }, T[2]); wbDots([[56, -55.6], [57, -56], [58, -56]], T[3]); for (const r of [34, 46, 58]) wnRing({ x: 40, y: -52 }, r, T[6], -40, 30);
  } });

// ================================================================ THE QUIET's two animals
// ---------------------------------------------------------------- A. the Skater: a pond skater. Boat-shaped body held off the floor by long jointed legs
wcLook('qtA', 'The Skater', { tall: 76, hitY: 44, hitX: 8, face: { x: 24, y: -44 }, rim: '#c8e4ec' }, go => { const T = ['#0a1016', '#16222c', '#263a46', '#3c5664', '#5c7a84', '#88a2a4', '#bccac4'].map(PK), y0 = go ? -42 : -44;
  const leg = (P, b, s) => { const [a, k, f] = P, R = b ? WN_RAMP([T[0], T[1], T[2], T[3]]) : WN_RAMP([T[1], T[2], T[4], T[6]]), an = rbMix(k, f, 0.8), e = b ? 0.85 : 1; if (f.y > -4) qtRip(f.x, f.y, b ? 7 : 9); prPart(); prCap(a, rbMix(a, k, 0.5), 2 * e, 2.5 * e, R); prCap(rbMix(a, k, 0.5), k, 2.5 * e, 1.5 * e, R); prPart(); prCap(k, an, 1.3 * e, 0.9 * e, R); prPart(); prCap(an, f, 0.9, 0.6, R); prPart(); prEll(k, 1.9 * e, 1.9 * e, R); const q = Math.atan2(an.y - k.y, an.x - k.x) / D2R; for (let i = 2; i < 9; i++) { const u = castAt(rbMix(k, an, i / 10), q + 40 * s); prLine(u(1), u(3), b ? T[1] : T[3]); } }, L = (a, b, c, d, e, f) => [{ x: a, y: b }, { x: c, y: d }, { x: e, y: f }];
  for (const q of go ? [L(-2, y0, -26, -78, -56, -2), L(6, y0, 22, -80, 40, -2)] : [L(-2, y0, -24, -78, -50, -2), L(8, y0, 28, -78, 46, -2)]) leg(q, 1, 1); if (!go) leg(L(18, y0 + 3, 41, -40, 51, -24), 1, 1);
  const b = { x: 0, y: y0 }; for (const [a, s] of [[-34, 1], [-18, 2]]) { const C = [{ x: 27, y: y0 - 3 }, castAt({ x: 27, y: y0 - 3 }, a)(11), castAt(castAt({ x: 27, y: y0 - 3 }, a)(11), a + 34)(12)]; prLine(C[0], C[1], T[s + 3]); prLine(C[1], C[2], T[s + 2]); }
  wbSculpt([{ m: [[-6, b.y + 1, -24, b.y + 2.6, 6.6, 4.6], [-24, b.y + 2.6, -36, b.y + 3.4, 4.6, 1.4]], z: 0, skin: 1 }, { m: [[10, b.y, -6, b.y, 5.4, 7.4]], z: 2, skin: 1 }, { m: [[19, b.y - 0.6, 24, b.y, 5, 4.2], [26, b.y + 1.6, 30, b.y + 4, 2.4, 1]], z: 2, skin: 1 }], T, { mark: (x, y, g, up) => (g === 0 && ((x % 5) + 5) % 5 < 1 ? -0.16 : 0) + (up > 0.5 ? 0.08 : 0), tint: (x, y, t) => { const d = 1 - Math.hypot((x + 17) / 1.7, y - b.y - 2.6) / 5 + (hash2(x, y, 3) - 0.5) * 0.15; return d > 0.15 ? A3_G[clamp(Math.floor(d * 4), 0, 3)] : 0; } });
  for (const k of [-1, 1]) prLine({ x: 8, y: b.y - 5 }, { x: -22, y: b.y - 2.4 + k }, k < 0 ? T[6] : T[1], true); prPart(); prEll({ x: 22.6, y: b.y - 2.6 }, 2.9, 2.6, WN_RAMP(['#1c0808', '#3c1010', '#6c2018', '#b85038'].map(PK))); prDot({ x: 23, y: b.y - 4 }, T[6]);
  for (const q of go ? [L(0, y0 + 2, -18, -74, -32, 1), L(8, y0 + 2, 26, -70, 44, 1)] : [L(0, y0 + 2, -16, -80, -24, 1), L(10, y0 + 2, 34, -76, 58, 1)]) leg(q, 0, -1);
  if (!go) leg(L(18, y0 + 3, 36, -36, 44, -18), 0, 1); else { leg(L(18, y0 + 2, 44, -66, 84, -30), 0, 1); for (let i = 0; i < 4; i++) prLine({ x: 42 + i * 5, y: -74 + i * 4 }, { x: 70 + i * 4, y: -51 + i * 4 }, T[6 - i]); } });
// ---------------------------------------------------------------- B. the Still Deer: a pale old stag. Barrel chest, slim legs, real hocks, and a few lost embers caught in its antlers
wcLook('qtB', 'The Still Deer', { tall: 104, hitY: 58, hitX: 6, face: { x: 34, y: -92 }, rim: '#ece8f4' }, go => { const T = ['#17131d', '#2a2430', '#463c48', '#6a5e66', '#938688', '#bcb0ac', '#dcd4cc', '#f4f0e6'].map(PK), AN = [WN_RAMP(['#1c1416', '#3c2c28', '#5c483c', '#80684f'].map(PK)), WN_RAMP(['#3a2a24', '#6c5442', '#a08a6c', '#dccaa4'].map(PK))];
  const h = go ? { x: 50, y: -70 } : { x: 32, y: -95 }, tip = go ? 30 : 0, r = castAt(h, tip), M = (a, b, c, d, q, w, z) => { const A = r(a, b), B = r(c, d); return [A.x, A.y, B.x, B.y, q, w, z]; };
  const horn = (dx, s) => { const R = AN[s], br = (P, w) => { const C = a3Smooth(P.map(([x, y]) => { const q = castAt(h, tip * 0.75)(x + dx, y); return [q.x, q.y]; }), 6); prPart(); prChain(C, C.map((_, i) => w * (1 - 0.72 * i / C.length)), R); return C[C.length - 1]; }, E = []; br([[-3, -5], [-12, -15], [-17, -29], [-12, -42], [-1, -50]], 2.3); E.push(br([[-6, -8], [4, -11], [12, -18]], 1.6)); br([[-13, -17], [-3, -21], [5, -29]], 1.5); E.push(br([[-17, -29], [-25, -35], [-28, -44]], 1.5)); E.push(br([[-12, -42], [-16, -50], [-15, -57]], 1.4)); br([[-9, -45], [-5, -53], [-1, -58]], 1.2); return E; };
  const bits = E => { for (const q of E) { rbSpeck(q, A3_G[4], 0, true); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) rbSpeck(rbOff(q, x, y), A3_G[2], 0, true); } }, hoof = (x, y, a = 0) => { const u = castAt({ x, y }, a); prPart(); prPoly([u(-2, -3), u(1.6, -3), u(4.6, 1.6), u(-2.2, 1.6)], WN_RAMP([T[0], T[0], T[1], T[3]]), 0.8); };
  bits(horn(7, 0).slice(0, 2)); wbEar([[r(-4, -4).x, r(-4, -4).y], [r(-10, -8).x, r(-10, -8).y], [r(-16, -9).x, r(-16, -9).y]], 3, T, { tone: 0.3 });
  const F = go ? [[20, 0], [-30, 1]] : [[20, 0], [-18, 1]]; for (const [x] of go ? [[8], [-6], [-34]] : [[22], [17], [-28], [-17]]) qtRip(x, 0, 7);
  const foreN = go ? [[16, -52, 33, -46, 5.6, 3.4], [33, -46, 44, -30, 2.7, 1.9], [44, -30, 48, -23, 2, 1.9]] : [[14, -52, 13, -31, 5.6, 3], [13, -31, 14, -11, 2.4, 1.8], [14, -11, 16, -4, 2, 1.9]], foreF = go ? [[16, -50, 12, -30, 5, 2.8], [12, -30, 7, -11, 2.3, 1.7], [7, -11, 8, -4, 1.9, 1.8]] : [[19, -52, 21, -31, 5, 2.8], [21, -31, 20, -11, 2.3, 1.7], [20, -11, 22, -4, 1.9, 1.8]];
  const hindN = go ? [[-26, -62, -20, -50, 12.5, 9], [-20, -50, -18, -41, 8, 5], [-18, -41, -35, -27, 4.6, 2.8], [-35, -27, -37, -10, 2.5, 1.9], [-37, -10, -35, -4, 2, 1.9]] : [[-26, -60, -22, -50, 12.5, 9.4], [-22, -50, -18, -42, 8.4, 5.2], [-18, -42, -31, -28, 4.8, 2.9], [-31, -28, -29, -10, 2.6, 1.9], [-29, -10, -27, -4, 2, 1.9]], hindF = go ? [[-22, -56, -10, -42, 10, 5], [-10, -42, -16, -27, 4.2, 2.6], [-16, -27, -8, -10, 2.3, 1.8], [-8, -10, -6, -4, 1.9, 1.8]] : [[-22, -56, -14, -43, 9, 4.6], [-14, -43, -23, -28, 4, 2.6], [-23, -28, -19, -10, 2.3, 1.8], [-19, -10, -17, -4, 1.9, 1.8]];
  for (const [x, y] of go ? [[8, -2], [-6, -2]] : [[22, -2], [-17, -2]]) hoof(x, y);
  const legs = (x, y, g) => g !== 2 && g !== 5 && g !== 6 ? -0.2 * clamp((y + 46) / 24, 0, 1) : 0, nk = go ? [[16, -64, 30, -70, 12.5, 9.4], [30, -70, 44, -72, 9.4, 7]] : [[16, -66, 24, -80, 12.5, 9], [24, -80, 29, -92, 9, 6.4]];
  wbSculpt([{ m: foreF.concat(hindF), z: -10, tone: -0.14, fur: WB_DOWN, len: 3, tuft: 0 }, { m: [[-37, -66, -41, -58, 3.4, 2]], z: 2, tone: 0.14, fur: 1.9, len: 4 }, { m: [[14, -61, -8, -60, 14, 12.4], [-8, -60, -26, -62, 12, 12.4], [12, -68, -2, -66, 8, 7]], fur: WB_LIE, len: 4 }, { m: hindN, z: 4, fur: (x, y) => y > -40 ? WB_DOWN : 2.1, len: 4, tuft: 1 }, { m: [[12, -64, 15, -52, 11, 7]].concat(foreN), z: 4, fur: (x, y) => y > -44 ? WB_DOWN : 2, len: 4, tuft: 1 }, { m: nk, z: 5, fur: go ? 2.2 : 1.9, len: 8, tuft: 4 }, { m: [M(-1, 0, 2, 0, 6.4, 5.8), M(3, 1, 14, 4, 4.4, 2.6)], z: 9, k: 0.8, fur: 3.4 + tip * D2R, len: 2, tuft: 0 }], T, { mark: (x, y, g, up) => legs(x, y, g) + (g === 2 && up < -0.4 ? 0.12 : 0) + (g === 5 ? -0.05 : 0) + (g === 6 ? 0.07 : up > 0.5 ? -0.05 : 0.04) });
  if (go) { hoof(49, -21, 40); hoof(-35, -2); } else { hoof(16, -2); hoof(-27, -2); }
  const e = r(3, -1.6); wbDots([[e.x, e.y], [e.x + 1, e.y], [e.x, e.y + 1], [e.x + 1, e.y + 1], [e.x - 1, e.y]], T[0]); prDot({ x: e.x + 1, y: e.y }, T[6]); prPart(); prNoRim(); prEll(r(16, 3.4), 1.8, 1.8, WN_RAMP([T[0], T[0], T[1], T[3]])); bits(horn(0, 1)); wbEar([[r(-4, -2).x, r(-4, -2).y], [r(-11, -4).x, r(-11, -4).y], [r(-18, -3).x, r(-18, -3).y]], 3.6, T, { tone: 0.6, inner: T.slice(2, 5) }); });
