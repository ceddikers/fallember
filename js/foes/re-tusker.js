'use strict';
// THE TUSKER, AGAIN (2026-12-28, docs/plan/90-areas-1-to-3-again.md). The user, after the Arena: "can you continue and go back to areas 1-3 and give
// those fights the same love? animations, vfx, naturalness etc". Same boar, same rules: a new coat and head, and what its attacks do to the ground.
// Loaded last. Its skeleton and poses are js/tusker.js (ART.tusker.joints), its moves js/moves.js, js/foes/more-moves.js, learn-moves.js, tuskdirt-moves.js and tgrudge-moves.js.

// ---------------------------------------------------------------- the body: muscles under a real coat (wndSculpt, js/foes/wnd-body.js)
const RETK = {
  fur: ['#0f0810', '#1b1014', '#2c1819', '#40231e', '#5a3224', '#79482e', '#a26c42', '#d6a474'].map(PK),
  hoof: heroRamp('#0d090e', '#221920', '#453840', '#7c6c70', '#07050a'), nose: heroRamp('#2a1518', '#5a3230', '#94605a', '#cf9a8e', '#170b10'),
  tusk: heroRamp('#57493c', '#a8977a', '#e8dcbc', '#fffaea', '#241a18'), tuskF: heroRamp('#3a3030', '#75685a', '#aa9c82', '#d2c6a8', '#1c1416'),
  bris: ['#0b060c', '#1c0e12', '#3c1a16', '#7e3a1e', '#cf6e30', '#f6b062'].map(PK), ear: ['#2c1416', '#5a2e28', '#8a5244'].map(PK), eye: ['#1c0c10', '#ff9a2c', '#ffe6a0'].map(PK),
};
// The roots and grain of each bristle are fixed. The pose still moves its
// root and changes its length and angle independently on every draw.
const reTkBristles = [40, 30].map((n, row) => Array.from({ length: n + 1 }, (_, i) => {
  const h = j => hash2(i, j, 31 + row * 7), k = (i + h(1) * 0.7) / n;
  const top = -36.5 - 8 * Math.sin(Math.PI * Math.min(1, 0.1 + k * 1.02)) + (k > 0.86 ? (k - 0.86) * 34 : 0);
  const up = Math.sin(Math.PI * clamp(0.12 + k * 0.92, 0, 1));
  return {
    x: lerp(-23, 19, k), y: top + (row ? 2.6 + 1.6 * h(5) : 2.5),
    d: (h(3) - 0.5) * (row ? 5 : 3) + (row ? 0.5 : -1),
    len: 2.5 + 8.5 * up + 3.5 * h(2), bias: (h(4) - 0.5) * 0.4, shade: h(6),
  };
}));
ART.tuskerGC.draw = function (p, st, o = {}) {
  const S = 1.35, J = ART.tusker.joints(p), { T, B, H } = J, C = RETK, yw = (p.yaw || 0) * D2R, c = Math.cos(yw), s = Math.sin(yw), hy = (p.hyaw || 0) * D2R, ch = Math.cos(yw + hy), sh = Math.sin(yw + hy);
  prBegin(-112, -124, 112, 16);
  // a point of the skeleton, d out toward us, turned with the body (or with the head, about its neck)
  const P = (q, d = 0) => { const a = T(q), D = d * S, X = a.x * c + D * s, z = -a.x * s + D * c; return { x: X, y: a.y + (z - D) * 0.5 * Math.abs(s) + (c < 0 ? -D * 0.5 : 0), z }; };
  const n0 = T(H(0, 0)), N0 = P(H(0, 0)), Q = (q, d = 0) => { const a = T(q), D = d * S, dx = a.x - n0.x, X = dx * ch + D * sh, z = -dx * sh + D * ch; return { x: N0.x + X, y: N0.y + a.y - n0.y + z * 0.3 * Math.abs(sh), z: N0.z + z }; };
  const m = (a, b, r, q, z = 0) => [a.x, a.y, b.x, b.y, r * S, q * S, (a.z + b.z) * 0.45 + z], dirOf = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const br = p.breath || 0, back = dirOf(P(B(6, -30)), P(B(-14, -27))), down = Math.PI / 2 + 0.12 * Math.sign(c || 1), hk = p.hackle || 0, dg = p.drag || 0;
  // ---- the ridge of bristles: a back row the body hides the roots of, a front row over it
  const sense = Math.cos(back) > 0 ? 1 : -1;
  const bristles = row => { for (let i = 0; i < reTkBristles[row].length; i++) {
    const brush = reTkBristles[row][i], len = brush.len * (0.72 + 0.62 * hk) * S * (row ? 0.72 : 1);
    const a0 = P(B(brush.x, brush.y), brush.d), lie = lerp(0.42, 1.22, hk) + brush.bias + Math.sin(i * 0.8 - (p.ripple || 0) * 5) * 0.09 - dg * 0.04, ang = back - sense * lie; prPart(); prNoRim();
    for (let j = 0; j <= len; j++) { const u = j / len, a = ang + sense * u * u * 0.35, X = a0.x + Math.cos(a) * j, Y = a0.y + Math.sin(a) * j, col = C.bris[u > 0.92 ? (i % 4 ? 3 : 4 + (i % 8 ? 0 : 1)) : u > 0.74 ? 2 : u > 0.5 && brush.shade > 0.4 ? 2 : brush.shade > 0.5 ? 1 : 0]; prDot({ x: X, y: Y }, col); if (u < 0.5 && !row) prDot({ x: X + 1, y: Y }, C.bris[0]); }
  } };
  const hoof = (f, d) => { const a = P({ x: f.x - 2.4, y: f.y - 3.4 }, d), b = P({ x: f.x + 2.2, y: f.y - 3.4 }, d), e = P({ x: f.x + 3.5, y: f.y }, d), g = P({ x: f.x - 2.8, y: f.y }, d); prPart(); prPoly([a, b, e, g], C.hoof, 0.5); const mid = P({ x: f.x + 0.9, y: f.y - 1 }, d); prDot(mid, C.hoof.d); prDot({ x: mid.x, y: mid.y - 1 }, C.hoof.d); };
  // ---- legs. Behind: ham, stifle, hock pointing back, cannon. In front: shoulder, elbow against the chest, a straight forearm, the wrist.
  const hind = (h, f, d) => { const k = { x: lerp(h.x, f.x, 0.42) + 4.2, y: lerp(h.y, f.y, 0.36) }, q = { x: f.x - 3.4 - (f.y < -4 ? 1.5 : 0), y: lerp(h.y, f.y, 0.7) }, e = { x: f.x - 0.4, y: f.y - 2.6 }; const D = P(h, d), K = P(k, d), O = P(q, d), E = P(e, d); return [m({ x: D.x, y: D.y - 2.5, z: D.z }, K, 6.8, 4.3), m(K, O, 3.7, 1.9), m(O, E, 1.75, 1.3), m(E, P({ x: f.x + 0.8, y: f.y - 2 }, d), 1.4, 1.6)]; };
  const fore = (h, f, d) => { const k = { x: lerp(h.x, f.x, 0.3) - 1.2, y: lerp(h.y, f.y, 0.4) }, q = { x: lerp(k.x, f.x, 0.55) + 0.9, y: lerp(k.y, f.y, 0.55) }, e = { x: f.x - 0.4, y: f.y - 2.6 }; const D = P(h, d), K = P(k, d), O = P(q, d), E = P(e, d); return [m({ x: D.x, y: D.y - 4, z: D.z }, K, 6, 3.1), m(K, O, 2.6, 1.8), m(O, E, 1.7, 1.3), m(E, P({ x: f.x + 0.8, y: f.y - 2 }, d), 1.4, 1.6)]; };
  const away = c < 0, dN = 5.2, zN = away ? -5 : 4.5, zF = away ? 4.5 : -7, tN = away ? -0.15 : 0.02, tF = away ? 0.02 : -0.17;
  // the tail: thin, with a tuft, and it says what the boar's feeling
  const ta = clamp((p.tail || 0) + dg * 4, -70, 85) * D2R, tr = (x, y) => B(-25 + x * Math.cos(ta) - y * Math.sin(ta), -29 + x * Math.sin(ta) + y * Math.cos(ta)), t0 = P(B(-25, -29)), t1 = P(tr(-5, 3)), t2 = P(tr(-8, 7.5));
  hoof(away ? J.feet.hind : J.feet.hindF, away ? dN : -dN); hoof(away ? J.feet.front : J.feet.frontF, away ? dN : -dN);
  bristles(0);
  prPart(); prCap(t0, t1, 1.7, 1.1, heroRamp('#271518', '#3e221c', '#5a3322', '#a2683a', '#150b12')); for (let i = 0; i < 7; i++) { prNoRim(); const a = dirOf(t1, t2) + (hash2(i, 1, 9) - 0.5) * 0.7, ca = Math.cos(a), sa = Math.sin(a); for (let j = 0; j < 4 + 3 * hash2(i, 2, 9); j++) prDot({ x: t1.x + ca * j, y: t1.y + sa * j }, C.bris[j > 4 ? 3 : i % 3]); }
  const up = 1 + 0.045 * br, HB = P(B(8, -32 - br * 0.7)), HD = Q(H(4, -0.5)), SN = Q(H(23.4, 3.6)), SM = Q(H(13, 1)), CK = Q(H(4, 4.5), 4);
  const legY = P({ x: 0, y: -3 }).y;
  wndSculpt([
    { m: away ? hind(J.hip, J.feet.hind, dN) : hind(J.hipF, J.feet.hindF, -dN), z: away ? zN : zF, tone: away ? tN : tF, fur: down, len: 4, tuft: 1 },
    { m: away ? fore(J.sh, J.feet.front, dN) : fore(J.shF, J.feet.frontF, -dN), z: away ? zN : zF, tone: away ? tN : tF, fur: down, len: 4, tuft: 1 },
    // the trunk: narrow behind, a deep chest, the hump over the shoulders
    { m: [m(P(B(-19, -27.5)), P(B(-9, -26)), 9.4, 10.4 * up), m(P(B(-9, -26)), P(B(5, -26.5)), 10.4 * up, 11.6 * up), m(P(B(-15, -31)), P(B(5, -34.5)), 6.4, 8.4), m(HB, P(B(15, -28)), 10.8 * (1 + 0.03 * br), 8.6), m(P(B(10, -22)), P(B(17, -21)), 8, 6)], z: 0, k: 0.42, fur: back + 0.34, len: 7, tuft: 3 },
    { m: away ? hind(J.hipF, J.feet.hindF, -dN) : hind(J.hip, J.feet.hind, dN), z: away ? zF : zN, tone: away ? tF : tN, k: 0.45, fur: (x, y) => (y > legY - 14 ? down : back + 0.8), len: 5, tuft: 2 },
    { m: away ? fore(J.shF, J.feet.frontF, -dN) : fore(J.sh, J.feet.front, dN), z: away ? zF : zN + 0.8, tone: away ? tF : tN, k: 0.45, fur: (x, y) => (y > legY - 14 ? down : back + 0.9), len: 5, tuft: 2 },
    // the neck, and the head: a long straight wedge, heavy cheeks with a ruff, the snout ending in a disc
    { m: [m(P(B(14, -29)), HD, 8.8, 7.4, 2)], z: 3, k: 0.45, fur: back + 0.5, len: 8, tuft: 3 },
    { m: [m(Q(H(2, -1)), Q(H(9, -0.6)), 7, 5.6, 1), m(Q(H(8, -0.4)), SN, 4.7, 2.9), m(Q(H(3, 4)), Q(H(10, 5)), 5, 3.6, 1.4), m(Q(H(10, 5.2)), Q(H(20, 5.8)), 3, 1.9)], z: 9, k: 0.55, fur: dirOf(SN, HD) + 0.18, len: 5, tuft: 2 },
  ], C.fur, { step: 3, ax: P(B(0, -28)).x, ay: P(B(0, -28)).y, mark: (x, y, g, f) => (g === 0 || g === 1 || g === 3 || g === 4 ? -0.3 * clamp((y - (legY - 13)) / 9, 0, 1) : 0) + (g === 2 ? (f > 0.35 ? 0.05 : f < -0.3 ? -0.1 : 0) : 0) + (g === 6 ? 0.13 * clamp(1 - Math.hypot(x - CK.x, y - CK.y) / 9, 0, 1) - 0.2 * clamp(1 - Math.hypot(x - SN.x, y - SN.y) / 14, 0, 1) : 0) });
  hoof(away ? J.feet.hindF : J.feet.hind, away ? -dN : dN); hoof(away ? J.feet.frontF : J.feet.front, away ? -dN : dN);
  bristles(1);
  // the cheek's ruff, laid back over the neck
  const hb = dirOf(SM, HD); for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, 77), q = Q(H(-1 + 7 * h(1), 1 + 8 * h(2)), 5), a = hb + 0.5 + (h(3) - 0.5) * 0.7, L = (3 + 4 * h(4)) * S; prPart(); prNoRim(); for (let j = 0; j < L; j++) prDot({ x: q.x + Math.cos(a) * j, y: q.y + Math.sin(a) * j }, C.fur[clamp(Math.round(5.6 - 3 * j / L - (i % 3)), 1, 6)]); }
  const near = sh < 0.75 || ch > 0, ear = clamp((p.ear || 0) + Math.abs(dg) * 0.08, 0, 1.4);
  for (const d of ch > 0 ? [-3.6, 3.6] : [3.6, -3.6]) { const a = Q(H(1.4, -5.4), d), b = Q(H(-1.2 - ear * 3.4, -10 + ear * 2.2), d * 1.3), e = Q(H(-2.6 - ear * 6.5, -14.6 + ear * 6), d * 1.35); wndEar([[a.x, a.y], [b.x, b.y], [e.x, e.y]], 2.5 * S, C.fur, { tone: (d > 0) === (ch > 0) ? 0.5 : 0.28, inner: (d > 0) === (ch > 0) && near ? C.ear : null, at: 0.34, tip: 0.2 }); }
  // the snout's disc and its two holes
  { const a = dirOf(SM, SN), k = Math.max(0.35, Math.abs(ch)); prPart(); prEll({ x: SN.x + Math.cos(a) * 1.6, y: SN.y + Math.sin(a) * 1.6 }, 1.9 * S * (1.35 - k * 0.6), 2.7 * S, C.nose); for (const j of [-1.2, 1.2]) prDot({ x: SN.x + Math.cos(a) * 3, y: SN.y + Math.sin(a) * 3 + j }, C.fur[0]); }
  // the tusks: out of the jaw, forward, and hooking up and back. The far one first
  for (const d of ch > 0 ? [-3.6, 3.6] : [3.6, -3.6]) { const fr = (d > 0) === (ch > 0), R = fr ? C.tusk : C.tuskF, L = [[12, 6, 1], [15.4, 7.8, 1.2], [18.8, 6, 1.36], [20, 1.4, 1.4], [18.8, -3.6, 1.36], [17, -6.6, 1.3]], W = [1.9, 1.9, 1.7, 1.35, 0.9, 0.45]; prPart(); for (let i = 1; i < L.length; i++) prCap(Q(H(L[i - 1][0], L[i - 1][1]), d * L[i - 1][2]), Q(H(L[i][0], L[i][1]), d * L[i][2]), W[i - 1] * S * 0.92, W[i] * S * 0.92, R, 0.6); }
  // one amber eye under a heavy brow, in front of the ear
  if (ch > -0.2) { const e = Q(H(8.6, -2.4), 5), mad = hk > 0.5 || p.blue > 0.2 || o.angry, sx = Math.cos(yw + hy) > 0 ? -1 : 1; prPart(); prNoRim(); for (const [x, y, k] of [[-2, -1, 0], [-1, -1, 0], [0, -1, 0], [1, -2, 0], [2, -2, 0], [-1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [1, 1, 0], [2, 0, 0], [1, -1, 0]]) prDot({ x: e.x - x * sx * -1, y: e.y + y }, C.eye[k]); if (mad) prDot({ x: e.x, y: e.y }, C.eye[2]); }
  const tint = p.blue > 0.02 ? { color: '#6ec8ff', a: 0.6 * p.blue } : o.tint;
  sprKeep(st, true, tint, '#ffd6a8');
};

// ---------------------------------------------------------------- what it hits with is the ground: turf torn up by the tusks, ploughed earth pushed ahead of the shoulders
const RETK_G = { of(T) { return this[T.join()] || (this[T.join()] = [reTkMix(T[3], '#b8bc58', 0.5), reTkMix(T[2], '#76823a', 0.5), reTkMix(T[1], '#34421e', 0.45)]); } };
function reTkMix(a, b, k) { const v = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = v(a), B = v(b); return '#' + A.map((c, i) => Math.round(lerp(c, B[i], k)).toString(16).padStart(2, '0')).join(''); }
// the way a strip of turf goes, 0 to 1 along it: [forward, up] in parts of its size
const RETK_WAY = {
  hook: s => { const a = 1 - s; return [a * a * a * -0.95 + 3 * a * a * s * 0.25 + 3 * a * s * s * 1.05 + s * s * s * 0.42, 3 * a * a * s * -0.12 + 3 * a * s * s * 0.95 + s * s * s * 1.62]; },
  flat: s => { const a = 1 - s; return [a * a * -1.1 + 2 * a * s * 0.2 + s * s * 1.45, a * a * 0.12 + 2 * a * s * 0.1 + s * s * 0.72]; },
  chop: s => { const a = 1 - s; return [a * a * -0.75 + 2 * a * s * 0.9 + s * s * 1.2, a * a * 1.3 + 2 * a * s * 1.25 + s * s * -0.1]; },
};
// a strip of turf torn out of the ground along the tusks' way: grass on the side that was up, dirt and roots on the other. It hangs there, tears into sods and comes down
FX_KINDS.reTkTurf = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T), R = e.R, D = e.dir, W = (e.W || 0.2) * R, way = RETK_WAY[e.way || 'hook'], sd = (e.seed || 1) + 500, open = clamp(dt / 0.085, 0, 1), n = 5, cut = 0.17, L = Math.ceil(R * 2.7), flip = e.flip ? -1 : 1, gone = bxFade(u, 0.78), P = [];
  for (let i = 0; i <= L; i++) { const s = i / L, [a, b] = way(s); P.push([a * R * D, -b * R]); }
  const c = Array.from({ length: n }, (_, k) => { const s = (k + 0.5) / n, f = Math.max(0, dt - cut - 0.02 * (n - k)), h = j => hash2(k, j, sd), v = [D * (18 + 46 * h(1)) * (0.4 + s), -(46 + 62 * s) * (0.5 + 0.6 * h(2))]; return { f, x: v[0] * f, y: v[1] * f + 330 * f * f, a: f * (h(3) - 0.4) * 9 * D, m: P[Math.round(s * L)] }; });
  const put = (k, x, y, col) => { const o = c[k]; if (o.f > 0) { const dx = x - o.m[0], dy = y - o.m[1], ca = Math.cos(o.a), sa = Math.sin(o.a); x = o.m[0] + dx * ca - dy * sa + o.x; y = o.m[1] + dx * sa + dy * ca + o.y; } const Y = Math.round(e.fy + y), X = Math.round(e.x + x); if (Y > e.fy + 5 || hash2(X, Y, sd) < gone) return; fxPx(q, X, Y, col); };
  for (let i = 1; i < L * open; i++) {
    const s = i / L, k = Math.min(n - 1, Math.floor(s * n)), [x0, y0] = P[i - 1], [x1, y1] = P[i], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * D * flip, ny = (x1 - x0) / l * D * flip, edge = Math.abs(s * n - Math.round(s * n)) * L / n, w = W * Math.min(1, 0.35 + s * 2.6, (1.12 - s) * 3.2) * (0.86 + 0.28 * hash2(i >> 2, 1, sd)) * (c[k].f > 0 ? Math.min(1, 0.35 + edge / 5) : 1), m = Math.ceil(w * 1.25);
    // n: toward the inside of its curl, which is the grass
    for (let j = -m; j <= m; j++) { const f = j / Math.max(1, m), X = x1 - nx * j / 1.25, Y = y1 - ny * j / 1.25, h = hash2(Math.round(X), Math.round(Y), sd); put(k, X, Y, f > 0.78 ? G[h > 0.45 ? 0 : 1] : f > 0.56 ? G[h > 0.6 ? 1 : 2] : f > 0.42 ? T[0] : f > 0.12 ? T[h > 0.8 ? 2 : 1] : f > -0.6 ? T[h > 0.9 ? 3 : h > 0.7 ? 2 : h > 0.35 ? 1 : 0] : T[h > 0.75 ? 1 : 0]); }
    if (i % 3 === 0) { const bl = 1 + 3.2 * hash2(i, 2, sd); for (let j = 1; j < bl; j++) put(k, x1 - nx * (m / 1.25 + j) + D * j * 0.3, y1 - ny * (m / 1.25 + j) - j * 0.35, G[j > 2 ? 0 : 1]); }          // blades of grass
    if (i % 5 === 0) { const rl = 4 + 8 * hash2(i, 3, sd), sw = (hash2(i, 4, sd) - 0.5) * 3; for (let j = 1; j < rl; j++) put(k, x1 + nx * (m / 1.25) * (1 - 0.1 * j) + sw * Math.sin(j * 0.6 + dt * 14) * 0.5, y1 + ny * (m / 1.25) * (1 - 0.1 * j) + j * 0.95, j > rl - 3 ? T[2] : T[3]); }          // roots, hanging
  }
  // the dirt that runs out of it
  for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, sd + 9), s0 = h(1) * 0.86, at = 0.03 + s0 * 0.09 + 0.16 * h(2), s = dt - at; if (s < 0 || s > 0.5) continue; const [a, b] = way(s0), x = a * R * D + (D * 30 * (h(3) - 0.3)) * s, y = -b * R + 26 * s + 300 * s * s; if (y > 3) continue; const z = h(4) > 0.7 ? 2 : 1; q.fillStyle = T[h(5) > 0.5 ? 2 : 1]; q.fillRect(Math.round(e.x + x), Math.round(e.fy + y), z, z); }
});
// ploughed earth, pushed ahead of the shoulders: a wave with a crest leaning over, that runs on past them and falls in a heap
FX_KINDS.reTkWave = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T), R = e.R, D = e.dir, sd = (e.seed || 1) + 540, k = clamp(dt / 0.34, 0, 1), f = R * (-0.35 + 1.45 * (1 - (1 - k) ** 2.2)), H = R * 1.02 * bxPop(dt, 0.09) * (1 - 0.72 * smooth(clamp((dt - 0.2) / 0.34, 0, 1))), back = R * 1.7, lean = 0.5 * (1 - 0.6 * k), gone = bxFade(u, 0.7);
  const top = c => { const z = f - c; if (z < 0 || z > back) return 0; const a = Math.min(1, z / (R * 0.16)), b = Math.pow(1 - z / back, 1.7); return H * Math.sqrt(a) * b * (0.86 + 0.14 * Math.sin(c * 0.33 + 1) + 0.12 * (hash2(Math.round(c / 3), 1, sd) - 0.5)); };
  const Hm = Math.ceil(H * 1.1); for (let z = 0; z <= Hm; z++) for (let c = Math.floor(f - back); c <= f + H * 0.62; c++) { const cc = c - lean * z * z / Math.max(8, H) * 0.9, h = top(cc), d = h - z; if (d < 0) continue; const X = Math.round(e.x + c * D), Y = Math.round(e.fy + 2 - z), n = hash2(X, Y, sd); if (n < gone) continue;
    const near = (f - cc) / R, vein = Math.sin((z + cc * 0.55) * 0.5 + Math.sin(cc * 0.21) * 1.7); fxPx(q, X, Y, d < 1.4 ? (hash2(X, 2, sd) > 0.45 ? T[3] : G[0]) : d < 3.2 ? T[2] : near < 0.12 ? T[n > 0.6 ? 1 : 0] : vein > 0.72 ? T[2] : vein > 0 ? T[1] : T[n > 0.8 ? 1 : 0]); }
  for (let i = 0; i < 15; i++) { const h = j => hash2(i, j, sd + 3), s = dt - 0.02 - 0.16 * h(1); if (s < 0) continue; const x0 = R * (-0.2 + 1.1 * h(1)), vx = 40 + 120 * h(2), vy = 60 + 120 * h(3), z = R * 0.75 * (1 - 0.4 * h(1)) + vy * s - 260 * s * s; if (z < 0 || hash2(i, 9, sd) < gone) continue; enRock(q, e.x + D * (x0 + vx * s), e.fy - z, 1.6 + 3 * h(4), s * 11 + i, i % 3 ? T : [T[0], G[2], G[1], G[0]], 0, sd + i); }
});
// a plate of the ground, as wide as the boar, that tips up on its far edge: grass on top, and what's under it hanging out
FX_KINDS.reTkPlate = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T), R = e.R, D = e.dir, sd = (e.seed || 1) + 580, up = bxPop(dt, 0.11), fall = clamp((dt - 0.42) / 0.26, 0, 1), a = (1.18 * up - 1.02 * fall * fall) + 0.05 * Math.sin(dt * 40) * Math.exp(-dt * 9), wide = R * 1.45, H = R * 1.28 * Math.sin(Math.max(0.05, a)), sk = D * (0.24 * R * Math.cos(a) + 0.1 * H), th = R * 0.13, gone = bxFade(u, 0.82), W = Math.ceil(wide * 0.5 + 6);
  for (let c = -W; c <= W; c++) { const n1 = hash2(Math.round(c / 4), 1, sd), n2 = hash2(Math.round(c / 3), 2, sd), kx = c / (wide * 0.5), rag = Math.abs(kx) > 0.86 + 0.14 * n1 ? 0 : 1; if (!rag) continue; const h = H * (0.9 + 0.13 * n1 - 0.16 * kx * D - 0.12 * kx * kx), bot = -2 + 3 * n2;
    for (let z = 0; z <= h + th; z++) { const s = z / Math.max(1, h), X = Math.round(e.x + D * R * 0.12 + c + sk * s), Y = Math.round(e.fy - 5 - bot * (1 - s) - z), n = hash2(X, Y, sd); if (n < gone) continue; if (z > h) { fxPx(q, X, Y, G[z > h + th - 1.5 ? 0 : n > 0.5 ? 1 : 2]); continue; }
      const layer = Math.sin(s * 11 + n1 * 3 + kx * 1.6), stone = hash2(Math.round(c / 5), Math.round(z / 4), sd + 2) > 0.87; fxPx(q, X, Y, stone ? T[(z % 4) > 1 ? 3 : 2] : s > 0.9 ? T[2] : layer > 0.8 ? T[2] : layer > -0.1 ? T[1] : T[0]); }
    if (hash2(c, 5, sd) > 0.62) { const s0 = 0.35 + 0.6 * hash2(c, 6, sd), l = R * (0.12 + 0.3 * hash2(c, 7, sd)), z0 = h * s0; for (let j = 0; j < l; j++) { const z = z0 - j * 0.96 * Math.sin(Math.max(0.2, a)); if (z < -4) break; const X = Math.round(e.x + D * R * 0.12 + c + sk * s0 + Math.sin(j * 0.45 + c + dt * 9) * 1.6 - D * j * 0.16), Y = Math.round(e.fy - 5 - z); if (hash2(X, Y, sd) > gone) fxPx(q, X, Y, j > l * 0.7 ? T[2] : T[3]); } } }          // roots
  for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, sd + 11), s = (dt - 0.04 - 0.4 * h(1)); if (s < 0 || s > 0.4) continue; const z = H * (0.3 + 0.7 * h(2)) - 30 * s - 320 * s * s; if (z < -3) continue; const r = h(4) > 0.72 ? 2 : 1; q.fillStyle = T[h(3) > 0.6 ? 3 : h(3) > 0.3 ? 2 : 1]; q.fillRect(Math.round(e.x + D * R * 0.12 + (h(5) - 0.5) * wide * 0.85 + sk * 0.6 - D * 26 * s), Math.round(e.fy - 5 - z), r, r); }          // dirt running out of it
});
// both front hooves driven in: two holes, and the ground pressed out low to either side of them
FX_KINDS.reTkStamp = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), R = e.R, sd = (e.seed || 1) + 620, k = clamp(dt / 0.26, 0, 1), go = 1 - (1 - k) ** 2.6, gone = bxFade(u, 0.55);
  for (const d of [-1, 1]) for (let c = 0; c <= R * 1.5; c++) { const f = R * 1.45 * go, z = f - c; if (z < 0) continue; const h = R * 0.62 * Math.sin(Math.PI * clamp((c / (R * 1.45)) ** 0.7, 0.04, 0.96)) * Math.exp(-z / (R * 0.55)) * (1 - 0.65 * clamp((dt - 0.16) / 0.3, 0, 1)) * (0.75 + 0.5 * hash2(Math.round(c / 3), d + 3, sd)); for (let y = 0; y <= h; y++) { const X = Math.round(e.x + d * (c + y * 0.35 + 5)), Y = Math.round(e.fy + 2 - y), n = hash2(X, Y, sd); if (n < gone) continue; fxPx(q, X, Y, T[y > h - 1.5 ? 3 : y > h - 3.2 || Math.sin(c * 0.6 - y * 0.8) > 0.75 ? 2 : n > 0.55 ? 1 : 0]); } }
  for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, sd + 4), s = dt - 0.03 * h(1), d = i % 2 ? 1 : -1; if (s < 0) continue; const z = (50 + 90 * h(2)) * s - 280 * s * s; if (z < 0 || h(9) < gone) continue; enRock(q, e.x + d * (8 + (60 + 110 * h(3)) * s), e.fy - z, 1.4 + 2.4 * h(4), s * 12 + i, T, 0, sd + i); }
});
// the sod it bats: as big as somebody's chest, grass streaming off it, and it comes apart on them
FX_KINDS.tkBall = EnPaint.wrap((q, e, u, dt, t) => {
  const T5 = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T5), r = 9.5; let x, y, a, vx = 0, vy = 1; if (t < e.bat) { const k = (t - e.t0) / (e.bat - e.t0); x = lerp(e.x0, e.x1, k); y = lerp(e.y0, e.y1, k) - 4 * e.h * k * (1 - k); a = t * 5; vy = k - 0.5; } else if (t < e.L) { const k = (t - e.bat) / (e.L - e.bat); x = lerp(e.x1, e.x2, k); y = lerp(e.y1, e.y2, k) - 14 * Math.sin(Math.PI * k); a = e.bat * 5 + (t - e.bat) * 15; vx = Math.sign(e.x2 - e.x1) * 2.4; vy = 0.2; } else return;
  if (e.floor) { const w = Math.max(3, Math.round(11 - (e.floor - y) / 16)); q.fillStyle = T5[0]; for (let i = -w; i <= w; i++) if ((i + Math.round(x)) % 2 || Math.abs(i) < w * 0.6) q.fillRect(Math.round(x + i), Math.round(e.floor), 1, 1); }
  for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, e.seed), k = ((t * 2.2 + h(1)) % 1); q.fillStyle = T5[h(2) > 0.5 ? 2 : 1]; q.fillRect(Math.round(x - vx * 13 * k + (h(3) - 0.5) * 12), Math.round(y - vy * 10 * k + 15 * k * k + (h(4) - 0.5) * 10), 1 + (i % 2), 1 + (i % 2)); }
  reTkSod(q, x, y, r, a, T5, G, e.seed, vx, vy);
});
function reTkSod(q, x, y, r, a, T, G, seed, vx = 0, vy = 1) {
  const ca = Math.cos(a), sa = Math.sin(a), n = Math.ceil(r * 1.25); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const lx = i * ca + j * sa, ly = -i * sa + j * ca, an = Math.atan2(ly, lx), d = Math.hypot(lx, ly * 1.22) / (r * (0.86 + 0.2 * hash2(Math.floor((an + 3.2) * 2.2), 1, seed))); if (d > 1) continue; const l = (-j * 0.9 + i * 0.3) / r, g = ly < -r * 0.34; fxPx(q, Math.round(x + i), Math.round(y + j), d > 0.9 && l < 0.2 ? T[0] : g ? G[l > 0.3 ? 0 : l > -0.3 ? 1 : 2] : hash2(Math.round(lx / 2), Math.round(ly / 2), seed) > 0.84 ? T[3] : T[l > 0.45 ? 3 : l > -0.25 ? 2 : 1]); }
  for (let i = 0; i < 8; i++) { const h = j => hash2(i, j, seed + 5), bx = (i / 7 - 0.5) * r * 1.6, by = -r * 0.66, X = x + bx * ca - by * sa, Y = y + bx * sa + by * ca, ux = by * -sa * 0.1 - vx * 0.8 + sa * 0.5, uy = -ca * 0.7 - vy, l = Math.hypot(ux, uy) || 1; for (let j = 0; j < 4 + 5 * h(1); j++) fxPx(q, Math.round(X + ux / l * j), Math.round(Y + uy / l * j), G[j > 3 ? 0 : 1]); }          // grass, streaming
  for (let i = 0; i < 5; i++) { const h = j => hash2(i, j, seed + 6), bx = (i / 4 - 0.5) * r * 1.3, by = r * 0.62, X = x + bx * ca - by * sa, Y = y + bx * sa + by * ca; for (let j = 0; j < 4 + 5 * h(1); j++) fxPx(q, Math.round(X - sa * j * 0.6 - vx * j * 0.4), Math.round(Y + ca * j * 0.6 + j * 0.3), T[3]); }          // roots
}
FX_KINDS.reTkBurst = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T), R = e.R, D = e.dir, sd = (e.seed || 1) + 660, gone = bxFade(u, 0.75);
  // the dirt that went on past them, in a fan open to one side
  for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, sd), a = (h(1) - 0.62) * 1.7, L = R * (0.5 + 0.9 * h(2)) * (1 - (1 - clamp(dt / 0.2, 0, 1)) ** 2), b = L * clamp((dt - 0.05) / 0.28, 0, 1); for (let l = b; l < L; l++) { const x = Math.round(e.x + D * Math.cos(a) * l), y = Math.round(e.y + Math.sin(a) * l + 60 * dt * dt * (l / R)); if (y > e.fy + 3 || hash2(x, y, sd) < gone) continue; const w = 1 + Math.round(2 * (l - b) / Math.max(1, L - b) * h(3) * 1.4); q.fillStyle = T[i % 3 ? 1 : 2]; q.fillRect(x, y, w, w); } }
  [[0.15, -0.5, 6.4], [0.34, 0.12, 7.4], [-0.1, 0.42, 5.4], [0.05, -0.05, 5]].forEach(([x, y, r], i) => { const h = j => hash2(i, j, sd + 2), vx = D * (70 + 90 * h(1)), vy = -(40 + 90 * h(2)) - y * -60, z = e.y + y * R * 0.5 + vy * dt + 330 * dt * dt; if (z > e.fy + 4 || h(3) < gone) return; reTkSod(q, e.x + x * R * 0.5 * D + vx * dt, z, r * (1 - 0.25 * u), i * 2 + dt * (9 + 5 * h(4)) * D, T, G, sd + i, D * 1.2, 0.3); });
});

// ---------------------------------------------------------------- how it moves: everything starts in the hind legs and ends at the tusks
rePoses(['tusker', 'tuskerGC'], TUSK_BASE, {
  // Gore: nose on the ground, the hump the highest point; sunk back; the hind legs push, the neck stays stiff, one short hook
  rkNose: { adv: 1, lean: 15, crouch: 4, head: -36, hackle: 0.8, ear: 0.7, tail: -20, bx: -1 }, rkBack: { adv: 1, lean: 11, crouch: 10, head: -38, hackle: 1, ear: 1, tail: -56, bx: -16 }, rkBack2: { adv: 1, lean: 12, crouch: 11, head: -42, hackle: 1, ear: 1, tail: -62, bx: -18 },
  rkPush: { adv: 1.05, lean: 15, crouch: 2, head: -40, hackle: 1, ear: 1, tail: 20, bx: 5 }, rkHook: { adv: 1.1, lean: 3, crouch: 2, head: -8, rear: 0.05, kick: 0.2, hackle: 1, ear: 1, tail: 50, bx: 11 },
  rkToss: { adv: 1.1, lean: -10, crouch: -1, head: 52, rear: 0.27, kick: 0.8, hackle: 1, ear: 0.6, tail: 72, bx: 12 }, rkStick: { adv: 1.1, lean: -8, crouch: 0, head: 44, rear: 0.2, kick: 0.6, hackle: 0.9, ear: 0.6, tail: 60, bx: 10 }, rkDrop: { adv: 1.06, lean: 9, crouch: 6, head: -16, hackle: 0.8, ear: 0.4, tail: 6, bx: -2 },
  // it goes: the head round first, then the shoulders, the rump thrown after them
  rkGo: { adv: 1.02, yaw: 34, hyaw: 74, crouch: 4, lean: 2, head: 4, hackle: 0.6, ear: 0.5, tail: 34, bx: -5 },
  // Charge: dug in far back on its haunches, forelegs straight out in front; shaking with it
  rkSit: { lean: -17, crouch: 11, head: -30, hackle: 1, ear: 1, tail: -40, bx: -9, rear: 0.06 }, rkSit2: { lean: -19, crouch: 13, head: -36, hackle: 1, ear: 1, tail: -54, bx: -12, rear: 0.06 }, rkBoom: { adv: 1.03, lean: 13, crouch: 4, head: -30, hackle: 1, ear: 1, tail: 40, gal: 0.2, bx: 10 }, rkPlow: { adv: 1.06, lean: 14, crouch: 6, head: -24, hackle: 1, ear: 1, tail: 30, bx: 8 },
  // Frenzy: from the left, from the right, the weight thrown across each time
  rkFL: { adv: 1, yaw: 12, hyaw: 46, lean: 13, crouch: 8, head: -36, hackle: 1, ear: 1, tail: -50, bx: -12 }, rkFLh: { adv: 1.09, yaw: -6, hyaw: -8, lean: 4, crouch: 3, head: -8, hackle: 1, ear: 1, tail: 40, bx: 11 }, rkFLf: { adv: 1.1, yaw: -18, hyaw: -44, lean: -5, crouch: 1, head: 30, rear: 0.14, kick: 0.5, hackle: 1, ear: 0.7, tail: 66, bx: 11 },
  rkFR: { adv: 1.02, yaw: -22, hyaw: -52, lean: 13, crouch: 8, head: -34, hackle: 1, ear: 1, tail: -54, bx: -11 }, rkFRh: { adv: 1.1, yaw: 4, hyaw: 8, lean: 3, crouch: 3, head: -6, hackle: 1, ear: 1, tail: 40, bx: 12 }, rkFRf: { adv: 1.1, yaw: 24, hyaw: 40, lean: -7, crouch: 0, head: 38, rear: 0.2, kick: 0.6, hackle: 1, ear: 0.6, tail: 70, bx: 11 },
  rkHigh2: { adv: 1.07, rear: 1.12, head: 42, kick: 0.9, hackle: 1, ear: 1, tail: -56, bx: -9, crouch: -4 }, rkStamp: { adv: 1.18, lean: 13, crouch: 6, head: -20, hackle: 1, ear: 1, tail: 66, bx: 2 }, rkStampF: { adv: 1.18, lean: 17, crouch: 11, head: -26, hackle: 1, ear: 0.8, tail: 40, bx: 3 },
  // Tusk Rip: long and low, the head turned over its far shoulder; swept flat across them; and back
  rkLow: { lean: 8, crouch: 10, head: -26, yaw: 16, hyaw: -30, hackle: 1, ear: 1, tail: -50, bx: -11 }, rkSlide: { adv: 0.97, lean: 10, crouch: 8, head: -26, yaw: 20, hyaw: -78, hackle: 1, ear: 1, tail: 60, bx: 0, gal: 0.4 }, rkSl0: { adv: 1.02, lean: 9, crouch: 9, head: -24, yaw: 24, hyaw: -92, hackle: 1, ear: 1, tail: 40, bx: -5 },
  rkSl1: { adv: 1.06, lean: 7, crouch: 6, head: -10, yaw: 4, hyaw: -8, hackle: 1, ear: 1, tail: 30, bx: 9 }, rkSl1f: { adv: 1.08, lean: 6, crouch: 7, head: -4, yaw: -14, hyaw: 76, hackle: 1, ear: 1, tail: 66, bx: 7 }, rkSl2: { adv: 1.09, lean: 4, crouch: 5, head: -4, yaw: 8, hyaw: 0, hackle: 1, ear: 1, tail: 20, bx: 12 }, rkSl2f: { adv: 1.1, lean: -4, crouch: 3, head: 20, yaw: 22, hyaw: -74, rear: 0.08, kick: 0.2, hackle: 1, ear: 0.8, tail: 70, bx: 9 },
  // Uproot: snout in under the road, legs spread; two shoves that don't do it; the third
  rkIn: { adv: 1, lean: 21, crouch: 5, head: -52, hackle: 1, ear: 1, tail: -10, bx: 3 }, rkShove: { adv: 1.02, lean: 25, crouch: 0, head: -54, hackle: 1, ear: 1, tail: 44, bx: 11 }, rkGive: { adv: 1, lean: 16, crouch: 9, head: -48, hackle: 1, ear: 1, tail: -50, bx: -7 }, rkUnder: { adv: 1, lean: 20, crouch: 13, head: -56, hackle: 1, ear: 1, tail: -62, bx: -5 }, rkLift: { adv: 1.03, lean: 10, crouch: 3, head: -30, hackle: 1, ear: 1, tail: 20, bx: 9 }, rkUp: { adv: 1.05, lean: -13, crouch: -1, head: 40, rear: 0.36, kick: 0.9, hackle: 1, ear: 1, tail: 72, bx: 12 }, rkUpF: { adv: 1.05, lean: -16, crouch: -1, head: 54, rear: 0.44, kick: 1, hackle: 1, ear: 0.7, tail: 66, bx: 10 },
  // Dirt Ball: raked together under its chest, the rump turned half to us, and hooked away with the side of the tusk
  rkRake: { paw: 1, yaw: 6, hyaw: 14, head: -30, lean: 9, crouch: 4, hackle: 0.8, ear: 0.7, tail: 30, bx: 2 }, rkRakeB: { paw: 0, yaw: 8, hyaw: 14, head: -36, lean: 11, crouch: 7, hackle: 0.8, ear: 0.7, tail: -30, bx: -7 }, rkWatch: { yaw: 14, hyaw: 6, head: 32, lean: -5, crouch: 5, hackle: 0.6, ear: 0.2, tail: 20, bx: -4 }, rkCock: { yaw: -26, hyaw: -64, head: -22, lean: 8, crouch: 8, hackle: 1, ear: 1, tail: -56, bx: -10 }, rkBat: { yaw: 6, hyaw: 6, head: 2, lean: 2, crouch: 3, hackle: 1, ear: 1, tail: 50, bx: 9, rear: 0.05 }, rkBatF: { yaw: 26, hyaw: 58, head: 26, lean: -7, crouch: 1, rear: 0.13, kick: 0.4, hackle: 1, ear: 0.7, tail: 70, bx: 9 },
  // Rampage: a kick of the hind legs and it's gone; flat out; and all four hooves dug in
  rkBuck: { adv: -0.12, yaw: 180, lean: 20, crouch: 2, head: -6, hackle: 1, ear: 1, tail: 80, hk: 0.9, bx: 6 }, rkBrake: { adv: 2.02, lean: -15, crouch: 9, head: 14, hackle: 1, ear: 1, tail: -50, bx: -12, rear: 0.08 }, rkRound: { adv: 2.04, yaw: 88, hyaw: 60, lean: 2, crouch: 8, head: -12, hackle: 1, ear: 1, tail: 60, bx: -4 }, rkOff2: { adv: 1.98, yaw: 180, lean: 11, crouch: 11, head: -30, hackle: 1, ear: 1, tail: -50, bx: -12 }, rkBrakeB: { adv: 0.05, yaw: 180, lean: -14, crouch: 9, head: 12, hackle: 0.9, ear: 0.8, tail: -40, bx: -11 },
});
const RETK_HOME = [[0.42, 'rkDrop', 0.2, 'in'], [0.6, 'rkGo', 0.18], [0.76, 'turn', 0.16, 'in'], [0.94, 'trotHome', 0.2, 'lin'], [1.08, 'home', 0.14, 'out']], RETK_TROT = [[0.16, 'trot1', 0.16, 'in'], [0.36, 'trot2', 0.2, 'lin'], [0.52, 'trot3', 0.16, 'out']];
reKeys('gore', { lead: RETK_TROT, blows: [[[-0.52, 'rkNose', 0.22], [-0.26, 'rkBack', 0.24], [-0.11, 'rkBack2', 0.15], [-0.04, 'rkPush', 0.07, 'in'], [0, 'rkHook', 0.04, 'lin'], [0.09, 'rkToss', 0.09, 'out'], [0.22, 'rkStick', 0.13]]], tail: RETK_HOME, end: 1.1 });
reKeys('charge', { lead: [[0.18, 'paw', 0.12], [0.3, 'pawDown', 0.1, 'in'], [0.46, 'paw', 0.12], [0.56, 'pawDown', 0.1, 'in']], blows: [[[-0.54, 'rkSit', 0.26], [-0.42, 'rkSit2', 0.12], [-0.32, 'spring', 0.1, 'in'], [-0.03, 'charge1', 0.29, 'in'], [0, 'ram', 0.03, 'lin'], [0.1, 'rkBoom', 0.1, 'out'], [0.26, 'rkPlow', 0.16, 'out']]], tail: [[0.46, 'skid', 0.2], [0.64, 'rkGo', 0.18], [0.8, 'turn', 0.16, 'in'], [1, 'trotHome', 0.22, 'lin'], [1.14, 'home', 0.14, 'out']], end: 1.16 });
reKeys('frenzy', { lead: RETK_TROT, blows: [
  [[-0.5, 'rkNose', 0.24], [-0.14, 'rkFL', 0.32], [0, 'rkFLh', 0.12, 'in'], [0.09, 'rkFLf', 0.09, 'out'], [0.2, 'rkFLf', 0.11]],
  [[-0.14, 'rkFR', 0.28], [0, 'rkFRh', 0.12, 'in'], [0.09, 'rkFRf', 0.09, 'out'], [0.22, 'rkFRf', 0.13]],
  [[-0.76, 'rearSink', 0.2], [-0.48, 'rearUp', 0.28, 'out'], [-0.28, 'rearPaw', 0.2], [-0.11, 'rkHigh2', 0.17], [0, 'rkStamp', 0.11, 'in'], [0.12, 'rkStampF', 0.12, 'out'], [0.26, 'rkStampF', 0.14]]], tail: [[0.44, 'stampUp', 0.18], [0.62, 'rkGo', 0.18], [0.78, 'turn', 0.16, 'in'], [0.96, 'trotHome', 0.2, 'lin'], [1.1, 'home', 0.14, 'out']], end: 1.12 });
reKeys('tkRip', { lead: [[0.3, 'rkLow', 0.3], [0.42, 'rkLow', 0.12]], blows: [[[-0.44, 'spring', 0.12, 'in'], [-0.17, 'rkSlide', 0.27, 'lin'], [-0.09, 'rkSl0', 0.08], [0, 'rkSl1', 0.09, 'in'], [0.09, 'rkSl1f', 0.09, 'out'], [0.2, 'rkSl1f', 0.11]], [[0, 'rkSl2', 0.11, 'in'], [0.1, 'rkSl2f', 0.1, 'out'], [0.24, 'rkSl2f', 0.14]]], tail: RETK_HOME, end: 1.1 });
reKeys('tkUproot', { lead: [...RETK_TROT, [0.8, 'rkNose', 0.26], [1.02, 'rkIn', 0.2, 'in'], [1.24, 'rkGive', 0.2], [1.36, 'rkShove', 0.12, 'in'], [1.56, 'rkGive', 0.2], [1.7, 'rkShove', 0.13, 'in'], [1.86, 'rkShove', 0.16]], blows: [[[-0.24, 'rkUnder', 0.3], [-0.1, 'rkUnder', 0.14], [-0.03, 'rkLift', 0.07, 'in'], [0, 'rkUp', 0.03, 'lin'], [0.12, 'rkUpF', 0.12, 'out'], [0.3, 'rkUpF', 0.18]]], tail: [[0.52, 'upLand', 0.22, 'in'], [0.72, 'rkGo', 0.2], [0.9, 'turn', 0.18, 'in'], [1.12, 'trotHome', 0.22, 'lin'], [1.26, 'home', 0.14, 'out']], end: 1.28 });
reKeys('tkDirt', { lead: [[0.24, 'rkRake', 0.24], [0.42, 'rkRakeB', 0.16, 'in'], [0.62, 'rkRake', 0.2], [0.8, 'rkRakeB', 0.16, 'in'], [1.06, 'rkRake', 0.24], [TKD_KICK, 'dbKick', 0.12, 'in'], [1.5, 'rkWatch', 0.26, 'out']], blows: [[[-0.5, 'rkCock', 0.28], [-0.4, 'rkCock', 0.1], [-TKD_FLY, 'rkBat', 0.1, 'in'], [-0.2, 'rkBatF', 0.1, 'out'], [0, 'rkBatF', 0.2]]], tail: [[0.4, 'dbProud', 0.4], [0.9, 'home', 0.5]], end: 0.92 });
reKeys('tkRampage', { lead: [[0.3, 'tkGlare', 0.3, 'out'], [0.62, 'tkSnortUp', 0.32], [0.86, 'paw', 0.22], [1.0, 'pawDown', 0.14, 'in'], [1.3, 'tkTurnOff', 0.28, 'in'], [1.42, 'rkBuck', 0.12, 'out'], [1.95, 'tkTrotOff', 0.53, 'in'], [2.2, 'tkOff', 0.25, 'lin'], [2.45, 'tkOffTurn', 0.25]], blows: [null, [[-1.13, 'rkBrake', 0.24, 'out'], [-0.92, 'rkRound', 0.21], [-0.76, 'rkOff2', 0.16], [-0.02, 'tkRunB', 0.74, 'in'], [0, 'tkRamB', 0.02, 'lin'], [0.34, 'tkPastB', 0.34, 'lin']]], tail: [[0.62, 'rkBrakeB', 0.28, 'out'], [0.8, 'rkBrakeB', 0.18], [1.1, 'tkTurnBack', 0.3], [1.36, 'home', 0.26, 'out']], end: 1.38 });
ART.tusker.wide = ART.tuskerGC.wide = 62;          // (how far its rump reaches behind it: the camera leaves room)

// ---------------------------------------------------------------- the hits, and what the ground does
{
  const turf = (way, R, o2) => (V, o) => o.put('reTkTurf', Object.assign({ way, R, y: 'floor', life: 0.68 }, o2 || {}));
  Object.assign(FOE_SHAPES, {
    gore: turf('hook', 43, { W: 0.21 }),
    charge: (V, o) => o.put('reTkWave', { R: 42, y: 'floor', life: 0.8 }),
    frenzy: (V, o) => o.i === 0 ? o.put('reTkTurf', { way: 'hook', R: 42, W: 0.22, y: 'floor', life: 0.66 }) : o.i === 1 ? o.put('reTkTurf', { way: 'hook', R: 52, W: 0.23, y: 'floor', life: 0.7, dir: -o.dir, flip: 1 }) : o.put('reTkStamp', { R: 44, y: 'floor', life: 0.75 }),
    rear: (V, o) => o.put('reTkStamp', { R: 46, y: 'floor', life: 0.75 }),
    tkRip: (V, o) => o.put('reTkTurf', { way: 'flat', R: o.i ? 46 : 52, W: o.i ? 0.22 : 0.19, y: 'floor', life: 0.6, dir: o.i ? -o.dir : o.dir, flip: o.i ? 1 : 0 }),
    tkUproot: (V, o) => o.put('reTkPlate', { R: 52, y: 'floor', life: 1.05 }),
    tkDirt: (V, o) => o.put('reTkBurst', { R: 58, life: 0.8 }),
    tkRampage: (V, o) => o.put('reTkWave', { R: o.last ? 48 : 42, y: 'floor', life: 0.85 }),
    tkFeint: (V, o) => o.put('reTkTurf', { way: o.i ? 'chop' : 'hook', R: 43, W: 0.2, y: 'floor', life: 0.62 }),
    tkTrample: (V, o) => o.put('reTkStamp', { R: 26 + 7 * o.i, y: 'floor', life: 0.55 }),
  });
  reQuietSnd('gore', 'charge', 'frenzy', 'rear', 'tkRip', 'tkUproot', 'tkDirt', 'tkRampage', 'tkFeint', 'tkTrample');
}
const reTkTip = (v, dx = 40) => v.x + (v.p && v.p.yaw > 90 ? 1 : -1) * dx;
function reTkAct(V, a, t, due, dir) {
  const K = reDo(V, a, t, due, dir), { av, u, T0 } = K, y0 = u.y, B = a.blows, back = -dir; if (!av || !B.length) return;
  const gone = b => K.out(b), feet = (key, T, x, y, o) => K.spray(key, T, x, y, Object.assign({ w: 7, h: 20, n: 12, lean: 26 }, o)), snd = (key, T, n, o) => K.once(key, T, () => K.play(n, T, o));
  const hoofs = (key, from, to, step, n = 'hoof') => { for (let k = 0, T = from; T < to; k++, T += step) snd(key + k, T, n); };
  // the road under each hit: b, how big a jolt, the sound
  const land = (i, amp, s, fn) => K.hit(i, (b, x, y, o, v) => { K.play(s, b.L, i); K.jolt('j' + i, b.L, o ? amp * 0.4 : amp, { dir }); if (fn) fn(b, v.u.x, v.u.y, o, v); }, 20);
  if (a.id === 'gore' || a.id === 'frenzy' || a.id === 'tkFeint') {
    const fz = a.id === 'frenzy', ft = a.id === 'tkFeint'; snd('sn', T0 + (ft ? 0.7 : 0.72), 'tSnort'); K.once('st', T0 + 0.8, T => Fx.kind('steam', { x: reTkTip(av, 44), y: av.y - 8, dir, n: 5, life: 0.6, t0: T }));
    B.forEach((b, i) => { if (!K.live(i) && i > a.bi || fz && i === 2 || ft && i === 1) return; const v = K.tv(b), x1 = v ? v.u.x : a.target.x, y1 = v ? v.u.y : a.target.y, L = b.L;
      feet('pu' + i, L - 0.06, av.x + back * 24, av.y, { lean: -34, dir: back, h: 24, n: 16 }); K.dust('pd' + i, L - 0.05, av.x + back * 22, av.y, 20, { dir: back });
      for (const d of [-1, 1]) K.furrow('fu' + i + d, L - 0.05, reTrack(L - 0.05, L + 0.05, x1 + back * 40, x1 + back * 3, y1 + d * 3 + (i ? 3 : 0), 3.4, 6)); });
    land(0, fz ? 2 : 3, 'reTkHookS'); if (!fz && !ft) K.once('dn', B[0].L + 0.4, T => { K.play('hoof', T); K.dust('dn1', T, av.x + dir * 22, av.y, 16); });
    if (ft) { snd('fkS', T0 + 1.26, 'tkScrape'); feet('fk', T0 + 1.27, av.x + dir * 22, av.y, { lean: 40, h: 18, n: 14, w: 14 }); K.dust('fkd', T0 + 1.28, av.x + dir * 24, av.y, 26, { dir }); if (B[1]) land(1, 3, 'reTkHookS', (b, x, y) => { K.brk('chb', b.L, x, y, 22); feet('chs', b.L, x, y, { lean: 0, w: 16, h: 16 }); }); }
    if (fz) { land(1, 2.5, 'reTkHookS'); const b = B[2]; if (b && K.live(2)) { snd('sq', b.L - 0.62, 'tSquealC'); feet('up', b.L - 0.52, av.x + dir * 10, av.y, { lean: -10, h: 18, w: 14 }); land(2, 5, 'reTkStampS', (q, x, y) => { K.brk('hb', q.L, x, y + 1, 34, { n: 17 }); for (const d of [-1, 1]) K.once('hole' + d, q.L, T => Fx.kind('rePrints', { P: [[T, x + d * 7, y + 2, 6]], t0: T, life: 4.2, floor: true, seed: d + 4 })); K.dust('hd', q.L, x, y, 48); }); } }
  }
  if (a.id === 'charge') {
    const L = B[0].L, fx = u.x + dir * 24; [0.3, 0.56].forEach((s, i) => { snd('pw' + i, T0 + s, 'tkScrape'); feet('pf' + i, T0 + s, fx, y0, { dir: back, lean: 34, h: 16 }); }); snd('sq', L - 0.44, 'tSquealC'); K.once('st', L - 0.5, T => Fx.kind('steam', { x: fx + dir * 14, y: y0 - 18, dir, n: 6, life: 0.6, t0: T }));
    feet('go', L - 0.34, u.x + back * 20, y0, { dir: back, lean: 52, h: 34, n: 26, w: 12 }); K.dust('god', L - 0.33, u.x + back * 18, y0, 30, { dir: back }); hoofs('g', L - 0.3, L, 0.075);
    const tx = a.target.x; K.trail('fA', L - 0.3, L + 0.32, { dx: dir * 16, dy: 2, w: 5 }); K.trail('fB', L - 0.28, L + 0.3, { dx: dir * 8, dy: -3, w: 3 }); for (let k = 0; k < 4; k++) K.dust('gd' + k, L - 0.24 + k * 0.07, lerp(u.x, tx, 0.15 + k * 0.22), lerp(y0, a.target.y, 0.15 + k * 0.22), 14 + 3 * k, { dir: back });
    // the earth it pushes in front of its shoulders, higher the longer it runs
    for (let k = 0; k < 6; k++) K.once('bw' + k, L - 0.2 + k * 0.034, T => Fx.kind('reSpray', { x: av.x + dir * 34, y: av.y + 1, dir, w: 9, h: 9 + 3.5 * k, lean: 26, n: 12, t0: T, life: 0.45, seed: 60 + k }));
    land(0, 5, 'reTkRamS', (b, x, y, o) => { K.brk('bk', b.L, x + back * 6, y + 1, o ? 22 : 34); K.dust('bd', b.L + 0.02, x, y, 44, { dir }); }); for (let k = 0; k < 3; k++) feet('sk' + k, L + 0.28 + k * 0.06, av.x + dir * 26, av.y, { lean: 26, h: 13, n: 9 }); snd('skS', L + 0.3, 'tkScrape');
  }
  if (a.id === 'tkRip') {
    const L = B[0].L, tx = a.target.x; snd('sq', L - 0.52, 'tkSqueal'); feet('go', L - 0.42, u.x + back * 18, y0, { dir: back, lean: 44, h: 26, n: 20 }); K.dust('god', L - 0.42, u.x + back * 18, y0, 24, { dir: back }); hoofs('g', L - 0.36, L - 0.14, 0.09); snd('sl', L - 0.17, 'tkScrape');
    K.furrow('sk', L - 0.18, Array.from({ length: 9 }, (_, i) => { const k = i / 8; return [L - 0.18 + 0.3 * k, tx + back * (92 - 52 * k), a.target.y + 5 + 7 * Math.sin(k * 2.2), i === 0 || i === 8 ? 1.5 : 4]; }), { life: 4.5 }); for (let k = 0; k < 3; k++) feet('sd' + k, L - 0.15 + k * 0.06, av.x + dir * 14, av.y + 5, { lean: 22, h: 11, n: 9 });
    land(0, 2.5, 'reTkHookS'); if (B[1]) land(1, 3, 'reTkHookS');
  }
  if (a.id === 'tkUproot') {
    const b = B[0], L = b.L, x1 = a.target.x, y1 = a.target.y, x0 = x1 + back * 34; snd('in', T0 + 1.02, 'tkTear'); feet('inf', T0 + 1.02, x0, y1, { dir: back, lean: 20, h: 16, n: 14 }); K.brk('inb', T0 + 1.02, x0, y1 + 1, 17, { life: 3.6, n: 9 });
    [1.36, 1.7].forEach((s, i) => { snd('sv' + i, T0 + s, 'reTkHeaveS', i); K.jolt('svj' + i, T0 + s, 1.2 + 0.6 * i); feet('svf' + i, T0 + s, x0 + dir * (10 + 14 * i), y1 + 1, { lean: 4, w: 12, h: 12 + 6 * i, n: 14 }); feet('svk' + i, T0 + s, av.x + back * 26, av.y, { dir: back, lean: 26, h: 14, n: 10 }); });
    // the ground swelling toward them, a crack ahead of it
    K.once('swell', T0 + 1.3, T => Fx.kind('reTkSwell', { x: (x0 + x1) / 2, y: y1, x0, x1: x1 + dir * 24, S: [T0 + 1.36, T0 + 1.7, L - 0.2, L], t0: T, life: L - T + 0.05, floor: true, seed: 7 })); snd('rt', L - 0.24, 'tkSqueal');
    land(0, 6, 'reTkPlateS', (q, x, y) => { K.brk('ho', q.L, x, y + 1, 40, { n: 18, life: 4.4 }); K.dust('hod', q.L + 0.02, x, y, 40); }); K.once('back', L + 0.62, T => { K.play('reTkStampS', T); K.jolt('bj', T, 3); K.dust('bd', T, x1 + dir * 14, y1 - 3, 46); }); snd('dn', L + 0.5, 'hoof');
  }
  if (a.id === 'tkDirt') {
    const b = B[0], L = b.L, hx = u.x + dir * 26, kick = T0 + TKD_KICK, bat = L - TKD_FLY, tv = V.of(a.target); [0.42, 0.8].forEach((s, i) => { snd('rk' + i, T0 + s, 'tkScrape'); feet('rf' + i, T0 + s, hx + dir * 4, y0, { dir: back, lean: 30, h: 13 + 4 * i, n: 13 }); });
    K.once('hol', T0 + 0.4, T => Fx.kind('reFurrow', { P: [[T, hx + dir * 12, y0 + 1, 2], [T + 0.06, hx + dir * 4, y0 + 2, 5], [T + 0.5, hx - dir * 6, y0 + 2, 6], [T + 0.9, hx - dir * 14, y0 + 1, 2]], t0: T, life: 5, floor: true, seed: 12 }));
    K.once('kick', kick, T => { K.play('tkKickUp', T); Fx.kind('reSpray', { x: hx, y: y0, dir, w: 10, h: 44, lean: 12, n: 26, t0: T, life: 0.8, seed: 21 }); if (tv) Fx.kind('tkBall', { x: hx, y: y0 - 60, t0: T, life: L - T, bat, L, h: 104, seed: 419, floor: y0, x0: hx, y0: y0 - 6, x1: u.x + dir * 42, y1: y0 - 24, x2: tv.x - dir * 4, y2: tv.y + Math.min(0, tv.lift || 0) - 21 }); });
    K.once('bat', bat, T => { K.play('tkBat', T); K.jolt('bj', T, 2.4, { dir }); Fx.kind('reSpray', { x: u.x + dir * 40, y: y0 - 18, dir: back, w: 4, h: 20, lean: 26, n: 12, t0: T, life: 0.4, seed: 31 }); feet('bf', T, av.x + back * 22, av.y, { dir: back, lean: 24, h: 14 }); }); land(0, 3, 'tkSplat');
  }
  if (a.id === 'tkRampage') {
    const L1 = B[0].L, L2 = B[1] ? B[1].L : L1 + 1.65, tx = a.target.x, off = T0 + 2.0, edge = AW + LPAD - 6, beats = Array.from({ length: 10 }, (_, i) => off + 0.1 + i * 0.115 - i * i * 0.0022).filter(q => q < L1 - 0.3);
    snd('sn', T0 + 0.5, 'tSnort'); snd('pw', T0 + 1, 'tkScrape'); feet('pf', T0 + 1, u.x + dir * 24, y0, { dir: back, lean: 30, h: 14 }); feet('bk', T0 + 1.42, u.x + dir * 10, y0, { lean: 46, h: 36, n: 26 }); snd('bkS', T0 + 1.42, 'tkKickUp'); hoofs('o', T0 + 1.52, T0 + 2, 0.11); for (let k = 0; k < 4; k++) K.dust('od' + k, T0 + 1.55 + k * 0.1, u.x + back * (20 + 26 * k), y0, 16, { dir });
    // nothing but the road, and it knows: stones hop, each beat harder; then the dust comes round the corner before the boar does
    K.once('peb', off, T => Fx.kind('rePebbles', { x: AW / 2 + 30, y: FIGHT_Y + 8, w: AW * 0.86, h: 66, n: 44, B: beats, amp: 11, t0: T, life: L1 - T + 0.7, seed: 5 })); beats.forEach((q, i) => { K.once('bt' + i, q, () => K.play('hoof', q)); K.jolt('bj' + i, q, 0.5 + i * 0.32); }); snd('sq', L1 - 0.86, 'tSquealC');
    const puffs = []; for (let i = 0; i < 24; i++) puffs.push([L1 - 1.55 + i * 0.045, edge - 4 - 5.5 * i - 12 * hash2(i, 6, 3), y0 + 2 - 6 * hash2(i, 1, 3) - (i % 4) * 13 * (1 - i / 34), 17 + 11 * hash2(i, 2, 3) - i * 0.3, dir * (18 + 26 * hash2(i, 3, 3))]); K.once('wall', L1 - 1.55, T => Fx.kind('rePuffs', { x: edge - 90, y: y0 - 40, P: puffs, L: 1.35, t0: T, life: 2.6, seed: 9 }));
    const pass = (n, L, d, xa, xb) => { const at = x => { const v = av; return v ? v.x : x; }; for (let k = 0; k < 13; k++) { const T = L - 0.56 + k * 0.066; K.once('ps' + n + k, T, () => { const x = at(xa) - d * 30; if (x < -40 || x > AW + 60) return; Fx.kind('rePuffs', { x, y: av.y - 12, P: [[T, x, av.y - 4, 9 + 5 * hash2(k, 4, 6), -d * 12], [T + 0.03, x - d * 8, av.y - 11, 7 + 5 * hash2(k, 5, 6), -d * 20]], L: 0.85, t0: T, life: 1.05, seed: k * 3 + n, hitBehind: u }); if (k % 2 === 0) K.play('hoof', T); if (k % 2) Fx.kind('reSpray', { x: at(xa) + d * 34, y: av.y + 1, dir: d, w: 10, h: 24, lean: 34, n: 14, t0: T, life: 0.5, seed: k + n * 9 }); }); }
      for (const s of [-3, 4]) K.trail('pf' + n + s, L - 0.62, L + 0.4, { dx: d * 10, dy: s + n, w: 4, life: 7 }); };
    pass(1, L1, dir, edge + 20, Math.max(8, tx + dir * 150)); land(0, 6, 'reTkRamS', (b, x, y, o) => { K.brk('r1', b.L, x, y + 1, o ? 24 : 36); });
    if (B[1] && (K.live(1) || a.bi >= 1)) { snd('br', L2 - 1.26, 'tkScrape'); for (let k = 0; k < 4; k++) feet('brf' + k, L2 - 1.26 + k * 0.06, av.x + dir * 24, av.y, { lean: 34, h: 20, n: 14 }); K.dust('brd', L2 - 1.18, av.x + dir * 20, av.y, 40, { dir }); snd('sq2', L2 - 0.72, 'tSquealC'); feet('go2', L2 - 0.7, av.x + dir * 20, av.y, { dir, lean: 40, h: 34, n: 24 }); pass(2, L2, back, Math.max(8, tx + dir * 140), tx + back * 150); land(1, 7, 'reTkRamS', (b, x, y, o) => { K.brk('r2', b.L, x, y + 1, o ? 28 : 46, { n: 20 }); K.dust('r2d', b.L, x, y, 52, { dir: back }); }); snd('en', L2 + 0.5, 'tkScrape'); for (let k = 0; k < 3; k++) feet('enf' + k, L2 + 0.42 + k * 0.07, av.x + back * 22, av.y, { dir: back, lean: 24, h: 13, n: 9 }); }
  }
  if (a.id === 'tkTrample') {
    if (t > B[0].L - 0.2 && t < B[B.length - 1].L + 0.24) av.ord = { t, y: a.target.y - 3 };          // (it goes over them, but they're drawn in front: whoever is hit is never hidden)
    const L = B[0].L; snd('pw', T0 + 0.4, 'tkScrape'); feet('pf', T0 + 0.4, u.x + dir * 24, y0, { dir: back, lean: 30, h: 14 }); feet('go', L - 0.5, u.x + back * 18, y0, { dir: back, lean: 46, h: 30, n: 22 }); snd('sq', L - 0.55, 'tSquealC'); hoofs('g', L - 0.42, L - 0.05, 0.085); for (let k = 0; k < 4; k++) K.dust('gd' + k, L - 0.4 + k * 0.1, lerp(u.x, a.target.x, (k + 1) / 5), lerp(y0, a.target.y, (k + 1) / 5), 15, { dir: back });
    B.forEach((b, i) => land(i, 2 + i * 0.8, 'reTkStampS', (q, x, y) => { K.once('pr' + i, q.L, T => Fx.kind('rePrints', { P: [[T, x + back * (9 - 6 * i), y + 2 + (i % 2) * 3, 5]], t0: T, life: 4, floor: true, seed: i })); if (i === 3) K.brk('tb', q.L, x, y + 1, 30); })); const E = B[B.length - 1]; if (E) { snd('skS', E.L + 0.3, 'tkScrape'); for (let k = 0; k < 3; k++) feet('sk' + k, E.L + 0.28 + k * 0.07, av.x + dir * 22, av.y, { lean: 26, h: 14, n: 10 }); }
  }
}
ART.tusker.actFx = ART.tuskerGC.actFx = reTkAct;
// Rampage: the picture opens to the whole road, and it has all of it to itself
ART.tusker.cineCam = ART.tuskerGC.cineCam = function (V, a, t, c) {
  if (a.id === 'tkDirt') return sfkFrame(V, a, t, c, a.target.x - 40, a.actor.x + 66, { from: 0.1, z: 1.5, up: 46, y: (a.target.y + a.actor.y) / 2, ease: 5, min: 1, stay: 0.3 });
  if (a.id !== 'tkRampage' || a.blows.length < 2) return null; const H = V.F.units.filter(h => h.side === 'hero' && !h.off), x0 = Math.min(...H.map(h => h.x)), s = t - a.t0, L1 = a.blows[0].L; if (s < 1.35) return null;
  return sfkFrame(V, a, t, c, t < L1 + 0.1 ? x0 - 88 : 6, t < L1 + 0.1 ? AW + 4 : AW - 40, { from: 1.35, z: 1.3, up: t > L1 - 0.8 && t < L1 + 0.2 ? 58 : 50, ease: 3.2, min: 1, stay: 0.45 });
};
// the ground swelling as the snout goes in under it, a little higher with every shove
FX_KINDS.reTkSwell = (q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), S = e.S, k = 0.34 * smooth((t - S[0]) / 0.1) + 0.3 * smooth((t - S[1]) / 0.1) + 0.36 * smooth((t - S[2]) / 0.2), D = Math.sign(e.x1 - e.x0), L = Math.abs(e.x1 - e.x0) * (0.45 + 0.55 * k); if (k <= 0) return;
  for (let c = 0; c < L; c++) { const f = c / L, h = Math.round((3 + 12 * k) * Math.sin(Math.PI * Math.min(1, 0.12 + f * 0.9)) * (0.8 + 0.4 * hash2(c >> 2, 1, 7)) + Math.sin(t * 60 + c) * 0.4), X = Math.round(e.x0 + D * c), Y = Math.round(e.y + 3); for (let z = 0; z <= h; z++) { q.fillStyle = T[z === h ? 3 : z > h - 3 ? 2 : hash2(X, z, 7) > 0.7 ? 2 : 1]; q.fillRect(X, Y - z, 1, 1); } if (hash2(c, 2, 7) > 0.72) { q.fillStyle = T[0]; for (let z = 0; z < h * 0.8; z++) q.fillRect(X + Math.round(Math.sin(z * 0.9 + c)), Y - h + z, 1, 1); } }
};

Object.assign(SOUNDS, {
  // turf coming away from the ground: a thud, and the roots going one after another
  reTkHookS(S, t, k = 0) { S.thump(t, { f0: 150, f1: 46, dur: 0.22, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 640, q: 2, gain: 0.18 }); S.scrape(t + 0.01, { dur: 0.2, f0: 900 - 120 * k, f1: 320, q: 1.6, gain: 0.12, flutter: 46, peak: 0.2 }); S.debris(t + 0.06, 6, 0.34, 420, 1500, 0.035); },
  reTkRamS(S, t) { S.thump(t, { f0: 116, f1: 32, dur: 0.42, gain: 0.44 }); S.burst(t, { dur: 0.16, f: 520, f1: 130, type: 'lowpass', gain: 0.32 }); S.scrape(t + 0.03, { dur: 0.4, f0: 420, f1: 160, q: 0.9, gain: 0.12, flutter: 30, peak: 0.15 }); S.debris(t + 0.08, 10, 0.6, 380, 1500, 0.04); },
  reTkStampS(S, t, k = 0) { S.thump(t, { f0: 120 - 6 * k, f1: 34, dur: 0.32, gain: 0.4 }); S.burst(t, { dur: 0.08, f: 700, f1: 220, type: 'lowpass', gain: 0.26 }); S.debris(t + 0.05, 6, 0.4, 400, 1600, 0.035); },
  reTkHeaveS(S, t, k = 0) { S.scrape(t, { dur: 0.3, f0: 260 + 60 * k, f1: 130, q: 1.4, gain: 0.14, flutter: 26, peak: 0.4 }); S.thump(t, { f0: 90, f1: 40, dur: 0.24, gain: 0.24 }); for (let i = 0; i < 3 + k * 2; i++) S.burst(t + 0.05 + i * 0.05, { dur: 0.018, f: 1500 - i * 130, q: 3, gain: 0.1 }); },
  reTkPlateS(S, t) { for (let i = 0; i < 6; i++) S.burst(t - 0.02 + i * 0.022, { dur: 0.022, f: 1700 - i * 170, q: 2.4, gain: 0.16 }); S.thump(t, { f0: 104, f1: 28, dur: 0.55, gain: 0.46 }); S.burst(t, { dur: 0.3, f: 640, f1: 110, type: 'lowpass', gain: 0.32 }); S.scrape(t + 0.05, { dur: 0.5, f0: 520, f1: 180, q: 1, gain: 0.12, flutter: 22, peak: 0.2 }); S.debris(t + 0.12, 14, 0.8, 350, 1500, 0.04); },
});

// it comes on at a gallop and stops itself with all four hooves, and the road shows it; beaten, it goes down on its chin and plows on
{ const A = ARRIVE.tusker, F = FALL.tusker, dig = (V, v, t, dx, d, o) => Fx.kind('reSpray', Object.assign({ x: v.x + dx, y: v.u.y, dir: d, w: 9, h: 22, n: 18, lean: 34, t0: t, life: 0.7, seed: Math.round(t * 40) % 97 }, o));
  ARRIVE.tusker = Object.assign({}, A, { cues: [[0.02, () => Sfx.play('hoof')], [0.16, () => Sfx.play('hoof')], [0.3, () => Sfx.play('hoof')], [0.44, () => Sfx.play('hoof')],
    ...[0.63, 0.7, 0.78].map((s, i) => [s, (V, v, t) => { if (!i) { Sfx.play('tkScrape'); for (const d of [-3, 4]) Fx.kind('reFurrow', { P: reTrack(t, t + 0.3, v.x - 18, v.x - 48, v.u.y + d, 4, 6), t0: t, life: 5, floor: true, seed: 3 + d }); } dig(V, v, t, -26, -1, { h: 22 - 5 * i }); }]),
    [0.72, (V, v, t) => Fx.kind('gaSkirt', { x: v.x - 20, y: v.u.y, R: 34, dir: -1, t0: t, life: 0.75, T: RE_G(), seed: 8 })], [1.12, (V, v, t) => { Sfx.play('tSnort'); Fx.kind('steam', { x: v.x - 44, y: v.u.y - 34, dir: -1, n: 7, life: 0.7, t0: t }); }]] });
  FALL.tusker = Object.assign({}, F, { cues: [[0.14, (V, v, t) => { Sfx.play('tkScrape'); Fx.kind('reFurrow', { P: reTrack(t, t + 0.4, v.x - 34, v.x - 54, v.u.y + 1, 6, 6), t0: t, life: 4, floor: true, seed: 5 }); dig(V, v, t, -46, -1, { h: 18 }); }], [0.3, (V, v, t) => dig(V, v, t, -50, -1, { h: 12 })],
    [0.72, (V, v, t) => { Sfx.play('reTkStampS'); Fx.kind('gaSkirt', { x: v.x + 6, y: v.u.y, R: 46, t0: t, life: 0.8, T: RE_G(), seed: 4 }); LIFE.shake(V, t, 2, 0.2); }], ...[1.06, 1.34].map(s => [s, (V, v, t) => { Sfx.play('hoof'); dig(V, v, t, 40, 1, { h: 10, n: 8 }); }])] }); }
