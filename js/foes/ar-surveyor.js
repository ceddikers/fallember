'use strict';
// THE SURVEYOR, WHOSE LINES CUT: her body (docs/plan/87-arena-stone-fire-sky.md 3.1). Moves: ar-surveyor-moves.js. The map, the lines and the hills: ar-surveyor-fx.js, ar-surveyor-up.js. The place: js/fields-arena-hills.js.
//
// Drawn live, pixel by pixel, so every fold goes with the pose. A straight white coat down to her shins, dark inside, with a collar up to her jaw. It's in cool blue shade nearly all over, and only its edges and folds get the sun. Dark clothes, dark gloves, black hair pinned up tight with two long pins, round glasses with light in them. A staff taller than she is, red and white, with an iron point.
// She always faces left. x goes to our right and y goes down, both counted from between her feet.
//
//   srvBody(B, p)    B from arBuf, p a pose: every number is in SRV_REST. srvBones(p) says where everything is
//   srvPatch         a piece of cloth between two edges · srvLimb a sleeve or a leg · srvBar the staff · srvInk one dark line round everything, and a shadow where one thing's in front of another
//   SRV_REST, SRVK   how she stands, and what she does in each attack (keys on the attack's own clock, arPose)
const SRV_INK = PK('#0a0d1a');
let SRV_KIT = null;
const srvKit = () => SRV_KIT || (SRV_KIT = {
  coat: arRamp(['#141a30', '#232d4a', '#384664', '#53627f', '#72819b', '#94a2b7', '#b9c4d1', '#dde3e6', '#fff4dc']), in: arRamp(['#05070f', '#0b0e1b', '#141a2c', '#20283f', '#323c58', '#4a5674']), dark: arRamp(['#05060c', '#0c0e17', '#161925', '#242836', '#383e50', '#565e74', '#7d879c']),
  hair: arRamp(['#06060c', '#0e0e18', '#1a1a28', '#2b2c3e', '#454860', '#6c7290', '#a4adc6']), skin: arRamp(['#3a2830', '#664648', '#9a7268', '#c89c86', '#e8c6aa', '#fce6cc']), brass: arRamp(['#241406', '#4e300e', '#84581a', '#bc8630', '#e8c064', '#fff2c4']),
  red: arRamp(['#28080e', '#581018', '#942420', '#cc4030', '#f47c5c', '#ffc0a0']), pale: arRamp(['#3c4660', '#6a768e', '#9ca8b8', '#ccd4da', '#f4f2e8']), iron: arRamp(['#0c0e16', '#222736', '#434b5e', '#75809a', '#b4c0d2', '#f0f6fa']), glass: arRamp(['#3c6c94', '#6aa6cc', '#a4d8f0', '#dcf6ff', '#ffffff']),
});
const srvIx = (R, v, x, y, d = 0.14) => R[clamp(Math.floor(v + 0.5 - d / 2 + AR_BY[(y & 7) * 8 + (x & 7)] * d), 0, R.length - 1)];
// where v (0 to 1) of the way along the points P is
function srvOn(P, v) { const n = P.length - 1, s = clamp(v, 0, 1) * n, i = Math.min(n - 1, Math.floor(s)), k = s - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k); return n > 1 ? [f(0), f(1)] : [lerp(b[0], c[0], k), lerp(b[1], c[1], k)]; }
// cloth between the edges L and R (points from the top down). tone(u, v, w): how light it is u across (0 to 1, w px wide there) and v down, null: nothing there. hem(u): how far down it goes there (1: all the way)
function srvPatch(B, L, R, ramp, z, tone, hem) {
  const len = P => P.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), 0), n = Math.max(2, Math.ceil(Math.max(len(L), len(R)) * 1.4)); for (let j = 0; j <= n; j++) {
    const v = j / n, a = srvOn(L, v), b = srvOn(R, v), w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(w * 1.45)); for (let i = 0; i <= m; i++) { const u = i / m; if (hem && v > hem(u)) continue; const q = tone(u, v, w); if (q == null) continue; const x = Math.round(a[0] + (b[0] - a[0]) * u), y = Math.round(a[1] + (b[1] - a[1]) * u); B.dot(x, y, srvIx(ramp, q, x, y), typeof z === 'function' ? z(u, v) : z); }
  }
}
// a sleeve, a leg: round, along the points P [x, y, r]. tone(a, s, S): a -1 to 1 across it (-1 its left as it goes down), s px along of S
function srvLimb(B, P, ramp, z, tone) {
  const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const S = D[D.length - 1] || 1; for (let i = 1; i < P.length; i++) {
    const [ax, ay, ar] = P[i - 1], [bx, by, br] = P[i], l = D[i] - D[i - 1] || 1e-6, nx = -(by - ay) / l, ny = (bx - ax) / l, m = Math.ceil(l * 1.4); for (let j = 0; j <= m; j++) { const k = j / m, r = lerp(ar, br, k), x = ax + (bx - ax) * k, y = ay + (by - ay) * k, h = Math.ceil(r * 1.4); for (let e = -h; e <= h; e++) { const a = -e / h; if (Math.abs(a) > 1) continue; const q = tone(a, D[i - 1] + l * k, S); if (q == null) continue; const X = Math.round(x - nx * r * a), Y = Math.round(y - ny * r * a); B.dot(X, Y, srvIx(ramp, q, X, Y), (typeof z === 'function' ? z(D[i - 1] + l * k) : z) + 0.8 * Math.sqrt(1 - a * a)); } }
    if (i < P.length - 1) { const h = Math.ceil(br); for (let y = -h; y <= h; y++) for (let x = -h; x <= h; x++) { if (Math.hypot(x, y) > br) continue; const a = clamp(-(x * nx + y * ny) / br, -1, 1), q = tone(a, D[i], S); if (q != null) B.dot(bx + x, by + y, srvIx(ramp, q, Math.round(bx + x), Math.round(by + y)), typeof z === 'function' ? z(D[i]) : z); } }          // (the joint)
  }
}
// a straight thing from A to B, h px thick on either side. col(s, a): its color s px along, a across (- is the side the light's on)
function srvBar(B, ax, ay, bx, by, h, z, col) { const l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l, nx = -uy, ny = ux, f = nx * 0.7 + ny * 0.7 > 0 ? -1 : 1, x0 = Math.floor(Math.min(ax, bx) - h - 1), x1 = Math.ceil(Math.max(ax, bx) + h + 1), y0 = Math.floor(Math.min(ay, by) - h - 1), y1 = Math.ceil(Math.max(ay, by) + h + 1); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const s = (x - ax) * ux + (y - ay) * uy, a = ((x - ax) * nx + (y - ay) * ny) * f; if (s < 0 || s > l || Math.abs(a) > h + 1) continue; const c = col(s, -a, l); if (c) B.dot(x, y, c, z); } }
// one dark line round everything, and where one thing's in front of another: a line, and its shadow
function srvInk(B, step = 4) {
  const { P, Z, W } = B, x0 = Math.max(2, B.x0 - 1), y0 = Math.max(3, B.y0 - 1), x1 = Math.min(W - 2, B.x1 + 1), y1 = Math.min(B.H - 3, B.y1 + 1), I = SRV_INK; for (let y = y0; y < y1; y++) for (let x = x0, p = y * W + x0; x < x1; x++, p++) {
    const c = P[p]; if (c === 0) { const a = P[p - 1], b = P[p + 1], d = P[p - W], f = P[p + W]; if ((a !== 0 && a !== I) || (b !== 0 && b !== I) || (d !== 0 && d !== I) || (f !== 0 && f !== I)) { P[p] = I; Z[p] = -1e6; } continue; } if (c === I) continue; const z = Z[p] + step; if (Z[p] > 9e5) continue; const q = i => P[i] !== 0 && P[i] !== I && Z[i] > z && Z[i] < 9e5;
    if (q(p - 1) || q(p + 1) || q(p - W) || q(p + W)) P[p] = I; else if (q(p - W - 1) || q(p - 2) || q(p - 2 * W)) P[p] = ((c >>> 1) & 0x7f7f7f) | 0xff000000;
  }
  B.x0 = Math.max(0, B.x0 - 1); B.y0 = Math.max(0, B.y0 - 1); B.x1 = Math.min(W, B.x1 + 1); B.y1 = Math.min(B.H, B.y1 + 1);
}
// ---------------------------------------------------------------- how she stands. Everything a pose can say:
//   hx: her hips to the right · dr down (bent knees) · up off the ground · ln leaning toward you (degrees) · nd head down (degrees) · f1 f2 where her far and her near foot are, u1 u2 how high
//   ax ay her far hand (it's the one she draws with), ag what it's doing (0 easy, 1 two fingers out, 2 open, 3 two fingers shut), aa which way it points (degrees, 180 left)
//   bx by her near hand, on the staff · sa which way the staff's top points (degrees, -90 straight up), sg how far up from its point she's holding it, st 0 no staff in her hand
//   wd how hard the coat blows out behind her · fl how wide it stands · gl how bright her glasses are
const SRV_REST = { hx: 0, dr: 0, up: 0, ln: -4, nd: 2, f1: -6, f2: 6, u1: 0, u2: 0, ax: -27, ay: -61, ag: 2, aa: 178, bx: 17, by: -42, sa: -83, sg: 45, st: 1, wd: 0.45, fl: 0, gl: 1 };
const SRV_LEN = 112, SRV_HIP = 47, SRV_HEAD = 0.86;
const srvJoint = (ax, ay, bx, by, l1, l2, s) => { const dx = bx - ax, dy = by - ay, d = Math.max(0.01, Math.hypot(dx, dy)), e = Math.min(d, (l1 + l2) * 0.999), a = (l1 * l1 - l2 * l2 + e * e) / (2 * e), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return { j: [ax + dx / d * a - dy / d * h * s, ay + dy / d * a + dx / d * h * s], e: [ax + dx / d * e, ay + dy / d * e] }; };
function srvBones(p) {
  const hy = -SRV_HIP + p.dr - p.up, a = -p.ln * D2R, c = Math.cos(a), s = Math.sin(a), at = (u, r) => [p.hx + s * u + c * r, hy - c * u + s * r], sF = at(22, -6.4), sN = at(22, 7), F = srvJoint(sF[0], sF[1], p.ax, p.ay, 15.4, 14.6, p.as || -1), N = srvJoint(sN[0], sN[1], p.bx, p.by, 15.4, 14.6, p.bs || -1);
  const l1 = [p.f1, -p.u1 - p.up], l2 = [p.f2, -p.u2 - p.up], h1 = at(-1, -2.6), h2 = at(-1, 3), k1 = srvJoint(h1[0], h1[1], l1[0], l1[1] - 3, 22.4, 21.8, 1), k2 = srvJoint(h2[0], h2[1], l2[0], l2[1] - 3, 22.4, 21.8, 1), d = p.sa * D2R; return { at, hy, sF, sN, eF: F.j, hF: F.e, eN: N.j, hN: N.e, h1, h2, k1: k1.j, k2: k2.j, a1: k1.e, a2: k2.e, nk: at(26, -0.8), an: a, foot: [N.e[0] - Math.cos(d) * p.sg, N.e[1] - Math.sin(d) * p.sg], top: [N.e[0] + Math.cos(d) * (SRV_LEN - p.sg), N.e[1] + Math.sin(d) * (SRV_LEN - p.sg)] };
}
// ---------------------------------------------------------------- the coat. Every fold is two hard lines: its light edge and the dark right behind it. F: [where across at the top, at the bottom, from how far down, to how far, how strong]
const srvFolds = (F, u, v, w) => { let q = 0; for (const [a, b, v0, v1, k] of F) { if (v < v0 || v > v1) continue; const e = Math.min(1, (v - v0) * 7 + 0.3, (v1 - v) * 9 + 0.25) * k, d = (u - lerp(a, b, v) - 0.03 * Math.sin(v * 5 + a * 9)) * w; if (d > -1.35 && d <= -0.1) q += 1.9 * e; else if (d > -0.1 && d < 1.1) q -= 2.3 * e; else if (d >= 1.1 && d < 2.8) q -= 1 * e; } return q; };
const SRV_FR = [[0.2, 0.12, 0.05, 1, 1], [0.42, 0.33, 0, 0.72, 0.9], [0.5, 0.55, 0.3, 1, 1.1], [0.74, 0.72, 0, 1, 1], [0.86, 0.9, 0.18, 0.8, 0.8], [0.3, 0.44, 0.62, 1, 0.7]], SRV_FL = [[0.3, 0.24, 0.06, 1, 1], [0.6, 0.5, 0, 0.8, 0.9], [0.84, 0.74, 0.2, 1, 0.8]], SRV_FB = [[0.2, 0.16, 0.1, 1, 0.8], [0.44, 0.4, 0, 1, 0.9], [0.66, 0.68, 0.1, 1, 0.8], [0.86, 0.9, 0.2, 1, 0.7]];
function srvHand(B, x, y, g, a, z, K) {
  const R = K.dark, c = Math.cos(a), s = Math.sin(a), put = (u, w, v, dz = 0) => { const X = Math.round(x + c * u - s * w), Y = Math.round(y + s * u + c * w); B.dot(X, Y, R[clamp(v, 0, 6)], z + dz); }, fin = (u0, w0, ang, l, v) => { const ca = Math.cos(ang), sa = Math.sin(ang); for (let i = 0; i <= l; i += 0.7) { put(u0 + ca * i, w0 + sa * i, v + (i > l - 1.4 ? 1 : 0), 0.4); } };
  for (let u = -1; u <= 3.4; u += 0.6) for (let w = -2.1; w <= 2.1; w += 0.6) if (Math.hypot(u - 1, w) < 2.7) put(u, w, w * (c < 0 ? 1 : -1) > 0.6 ? 4 : w * (c < 0 ? 1 : -1) < -0.8 ? 1 : 3);
  if (g === 1) { fin(3, -1, -0.03, 5.4, 4); fin(3, 0.4, 0.05, 5.6, 3); fin(2.4, 1.8, 1.5, 1.6, 2); } else if (g === 2) { fin(2.8, -1.8, -0.55, 4.2, 4); fin(3.2, -0.7, -0.18, 5, 4); fin(3.2, 0.6, 0.16, 4.8, 3); fin(2.8, 1.8, 0.5, 4, 3); fin(0.4, -2.2, -1.25, 3.4, 4); } else if (g === 3) { fin(3, -1.6, 0.28, 5, 4); fin(3, 1.6, -0.28, 5, 3); } else { fin(3, -0.6, 0.35, 2.6, 3); fin(3, 0.8, 0.5, 2.4, 3); }
}
// ---------------------------------------------------------------- her head, from the side with a bit of the front, nose to the left. (0, 0) is the top of her neck. Hair pulled back hard to one knot
const srvIn = (P, x, y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
const SRV_FACE = [[-3.4, -12], [-5, -9.6], [-5.3, -7.8], [-6.7, -4.9], [-5.3, -4.1], [-5.2, -2.6], [-4.4, -0.6], [-2.7, 1.3], [0.8, 0.5], [3.4, -2.6], [3.8, -7], [2, -10.6]], SRV_KN = [7, -12.6];
function srvHead(B, x, y, a, z, gl, K, k = 1) {
  const c = Math.cos(a), s = Math.sin(a), [kx, ky] = SRV_KN, near = (u, w, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, q = clamp(((u - x0) * dx + (w - y0) * dy) / l, 0, 1); return [Math.hypot(u - x0 - dx * q, w - y0 - dy * q), q]; };
  for (let j = Math.floor(-28 * k); j <= 6 * k; j++) for (let i = Math.floor(-12 * k); i <= 24 * k; i++) {
    const u = (i * c + j * s) / k, w = (-i * s + j * c) / k, X = Math.round(x) + i, Y = Math.round(y) + j; let C = 0, Zd = 0;
    const kn = Math.hypot((u - kx) / 1.05, w - ky), hd = Math.hypot((u - 0.7) / 6.5, (w + 8.4) / 6.3), hb = Math.hypot((u - 3) / 5.6, (w + 7.6) / 5.6), ang = Math.atan2(w - ky, u - kx), hair = hd < 1 || hb < 1, line = u < -3.6 ? -9.8 : u < 1.2 ? lerp(-9.8, -9, (u + 3.6) / 4.8) : lerp(-9, -4.4, (u - 1.2) / 2.4), fc = srvIn(SRV_FACE, u, w);
    // two long pins through the knot
    const p1 = near(u, w, -1.6, -18.4, 20.4, -4.4), p2 = near(u, w, 3.4, -4.4, 12.2, -25.4); if (p2[0] < 0.66 && p2[1] > 0.5) { C = p2[1] > 0.93 ? K.brass[5] : K.iron[p2[1] > 0.7 ? 5 : 4]; Zd = -3; } if (p1[0] < 0.66 && (p1[1] > 0.6 || p1[1] < 0.22)) { C = p1[1] < 0.07 ? K.brass[5] : K.iron[p1[1] > 0.8 ? 3 : 4]; Zd = -3; }
    if (kn < 3.9) { const q = ang * 1.4 + kn * 1.15, st = q - Math.floor(q); C = srvIx(K.hair, 1.4 + (st < 0.32 ? 2.4 : st > 0.78 ? -1 : 0.3) - (u - kx) * 0.22 - (w - ky) * 0.3 + (kn > 3.2 ? 0.5 : 0), X, Y); Zd = -1; }
    if (hair && !(fc && w > line)) { const q = ang * 8.5 + 0.12 * Math.hypot(u - kx, w - ky), i0 = Math.floor(q), st = hash2(i0, 3, 7), sh = Math.exp(-Math.pow((Math.hypot(u - kx, w - ky) - 8.6) / 1.7, 2)); C = srvIx(K.hair, 1.1 + 1.5 * st + 2.7 * sh * (0.5 + st) - 0.13 * (u + 3) - (w > -6 ? 0.8 : 0) + (q - i0 < 0.16 ? -1 : 0), X, Y); Zd = 0.6; }
    else if (fc) {
      let v = 3.6 - 0.34 * (u + 3) - (w < line + 1.3 ? 1 : 0) - (w > -0.6 ? 1 : 0) + (u < -4.6 ? 0.9 : 0); if (u > 1.6 && w > -7.2) v -= 0.9; if (Math.hypot(u - 2.9, (w + 4.9) * 0.8) < 1.1) v = 2.6; if (w > -4.6 && w < -3.7 && u < -4.4) v -= 1.2; C = srvIx(K.skin, v, X, Y);
      if (w < -8.5 && w > -9.5 && u < 0.6 && u > -4.8) C = K.hair[2];          // (one hard brow, straight across)
    }
    // the glasses: a thin rim and nothing in it but light
    const g1 = Math.hypot(u + 1.3, w + 6.3) / 2.75, g2 = Math.hypot((u + 5.3) / 0.6, w + 6.2) / 2.6, tm = near(u, w, 1.3, -6.7, 3.6, -6); if (tm[0] < 0.5) { C = K.brass[4]; Zd = 1.4; } for (const [g, ux] of [[g1, u + 1.3], [g2, (u + 5.3) * 1.6]]) if (g < 1) { const b = clamp(1.6 + 2 * gl - 0.5 * (ux * 0.6 + (w + 6.3) * 0.7) + (Math.abs(ux + (w + 6.3) * 0.8 + 0.7) < 0.55 ? 1 : 0), 0, 4); C = g > 0.74 ? K.brass[ux < 0 ? 5 : 3] : K.glass[Math.round(b)]; Zd = 1.6; }
    if (C) B.dot(X, Y, C, z + Zd);
  }
}
// ================================================================ all of her
// H: where the hem of the coat has got to (srvHem: it lags behind her), or how it hangs by itself
const srvHemAt = p => { const w = p.wd, f = p.fl, x = p.hx, lo = Math.min(p.f1, p.f2), hi = Math.max(p.f1, p.f2), g = -Math.max(p.up, 0) * 0.72, b = Math.max(0, w - 0.2); return { l: [Math.min(x - 15 - 7 * f + 5 * w, lo - 8 + 3 * w), -9 + g - 5 * f], l2: [Math.min(x - 1 + 6 * w - 1.4 * f, hi - 4), -5 + g], r2: [Math.max(x + 6 + 8 * w + f, lo + 8), -4 + g], r: [Math.max(x + 14 + 12 * f + 25 * w, hi + 5 + 18 * w), -7 + g - 8 * f - 13 * b], b: [Math.max(x + 9 + 9 * f + 36 * w, hi + 3 + 25 * w), -14 + g - 9 * f - 25 * b] }; };
function srvBody(B, p, H) {
  const K = srvKit(), b = srvBones(p), at = b.at, h = H || srvHemAt(p), W = K.coat, fl = p.v || 0, wl = at(7, -4.8), wr = at(7, 5.6), wm = at(6.4, -1), bow = (a, c, k, d = 0) => [a, [lerp(a[0], c[0], 0.42) + k, lerp(a[1], c[1], 0.42) + d], c];
  // inside of the coat, behind her legs
  srvPatch(B, bow(at(5, -3), [h.l[0] + 6, h.l[1] + 1], 1), bow(at(5, 5), h.b, 3), K.in, 0, (u, v, w) => 1.3 + 1.2 * v + 0.9 * srvFolds(SRV_FB, u, v, w) + (v > 0.965 ? 2 : 0) + ((1 - u) * w < 1.2 ? 2 : 0), u => 0.95 + 0.05 * Math.sin(u * 9));
  // legs: dark, and tall boots
  const leg = (hp, kn, an, f, z, dv) => {
    srvLimb(B, [[hp[0], hp[1], 4.7], [kn[0], kn[1], 3.5], [lerp(kn[0], an[0], 0.24), lerp(kn[1], an[1], 0.24), 3.6]], K.dark, z, (a, s) => 2.1 - 1.5 * a + dv + (Math.abs(a + 0.3) < 0.2 ? 0.9 : 0) - (s % 9 < 1 ? 0.8 : 0)); const m = [lerp(kn[0], an[0], 0.36), lerp(kn[1], an[1], 0.36)];
    srvLimb(B, [[lerp(kn[0], an[0], 0.1), lerp(kn[1], an[1], 0.1), 4.2], [m[0], m[1], 4.1], [an[0], an[1], 2.6]], K.dark, z + 1, (a, s) => (s < 2 ? 4.4 : 1.8) - 2 * a + dv + (a < -0.45 && a > -0.8 ? 2 : 0) - (s > 9 && s < 10.4 ? 1.4 : 0));
    // the foot: a point in front and a heel
    const [x, y] = f, P = [[x + 3, y - 4.6], [x - 1.6, y - 5], [x - 5, y - 2.6], [x - 9, y - 1], [x - 9, y + 0.4], [x - 1.4, y + 0.4], [x + 0.2, y - 1.2], [x + 1.4, y + 0.4], [x + 3.4, y + 0.4]]; for (let j = -6; j <= 1; j++) for (let i = -10; i <= 5; i++) if (srvIn(P, x + i + 0.01, y + j + 0.01)) B.dot(x + i, y + j, srvIx(K.dark, (j < -2 - (i < -3 ? -1.4 : 0) ? 4 : 1.6) + dv, x + i, y + j), z + 2);
  };
  leg(b.h1, b.k1, b.a1, [p.f1, -p.u1 - p.up], 6, -0.8); leg(b.h2, b.k2, b.a2, [p.f2, -p.u2 - p.up], 12, 0.2);
  // the coat below the belt: our side of it, then the other. It's open in front
  const edge = (u, w, q) => (u * w < 1.2 ? 2.4 : u * w < 2.3 ? -1.4 : (1 - u) * w < 1.1 ? q : 0), hem = (v, H) => (v > 1 - 1.4 / H ? 2 : v > 1 - 3.2 / H && v < 1 - 2.2 / H ? -1.3 : 0);
  srvPatch(B, bow(wm, h.r2, 2.4), bow(wr, h.r, 3 + 3 * p.fl), W, 20, (u, v, w) => 3.5 - 1.1 * u + 0.4 * v + srvFolds(SRV_FR, u, v, w) + edge(u, w, 0.6) + hem(v, 38) + fl, u => 1 - 0.075 * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 1.4) + 0.012 * Math.sin(u * 17));
  { const kx = lerp(wl[0], h.l[0], 0.5), kb = Math.min(0, b.k1[0] - 4.6 - kx); srvPatch(B, bow(wl, h.l, -1.5 - 2 * p.fl + kb), bow(at(6, -0.6), h.l2, -1), W, 18, (u, v, w) => 4.6 - 0.9 * u + 0.2 * v + srvFolds(SRV_FL, u, v, w) + (u * w < 1.3 ? 2.6 : 0) + ((1 - u) * w < 1.2 ? 1.4 : (1 - u) * w < 2.2 ? -1.3 : 0) + hem(v, 36) + fl, u => 1 - 0.05 * Math.sin(Math.PI * clamp(u, 0, 1))); }
  // the far arm, from behind her chest
  const arm = (s, e, w, z, dv, far) => {
    srvLimb(B, [[s[0], s[1], 4], [e[0], e[1], 3.5], [lerp(e[0], w[0], 0.84), lerp(e[1], w[1], 0.84), 4.8]], W, z, (a, d, S) => { let q = 4 - 1.5 * a + dv; for (const [c, k, m] of [[0.1, 0.6, 3.4], [0.2, 0.8, 2.2], [0.31, 0.7, 3.6], [0.42, 1, 1.6], [0.5, 1, -1.8], [0.57, 1, 2.4], [0.68, 0.7, 3.2], [0.79, 0.6, 1.4]]) { const x = d - S * c - a * m; if (x > -1.2 && x < -0.1) q += 1.8 * k * (a < 0.5 ? 1 : 0.3); else if (x >= -0.1 && x < 1) q -= 2.1 * k * (a > -0.7 ? 1 : 0.2); } return q + (a < -0.74 ? 1.8 : a > 0.78 ? -0.9 : 0) + fl; });
    const c0 = [lerp(e[0], w[0], 0.7), lerp(e[1], w[1], 0.7)]; srvLimb(B, [[c0[0], c0[1], 4.9], [lerp(e[0], w[0], 0.95), lerp(e[1], w[1], 0.95), 5.6]], K.in, z + 1.4, (a, d, S) => 2.4 - 1.5 * a + (d < 1 || d > S - 1 ? 1.8 : 0) + (far ? -0.4 : 0)); B.dot(c0[0] + 1, c0[1], K.brass[4], z + 4); };
  arm(b.sF, b.eF, b.hF, 15, -0.5, true); srvHand(B, b.hF[0], b.hF[1], p.ag, p.aa * D2R, 15.5, K);
  // her chest: the coat's shut from the belt up, over to one side, with a row of buttons
  srvPatch(B, [at(25.4, -4), at(22.8, -8.8), at(14, -6.6), at(6.4, -5)], [at(25.4, 3.6), at(23, 9.2), at(14, 7), at(6.4, 5.8)], W, 24, (u, v, w) => { const x = (u - 0.5) * w, s = 1.5 - 5.2 * (1 - v) * 0.7; let q = 4.3 - 0.19 * x * 1 + (v < 0.1 ? 1.6 : 0); const d = x + s; if (d > -1.2 && d <= -0.1) q += 1.8; else if (d > -0.1 && d < 1) q -= 2.4; for (const [a, e, v0, v1] of [[-6.4, -2.4, 0.42, 1], [6.8, 3, 0.36, 1], [3.6, 1.4, 0.62, 1], [-3.6, -4.6, 0.66, 1], [7.8, 7.2, 0.1, 0.5]]) { if (v < v0 || v > v1) continue; const f = x - lerp(a, e, (v - v0) / (v1 - v0)); if (f > -1.1 && f <= -0.1) q += 1.4; else if (f > -0.1 && f < 1) q -= 1.9; } return q + (x < -w / 2 + 1.3 ? 2 : x > w / 2 - 1.2 ? -1 : 0) + fl; });
  for (let i = 0; i < 4; i++) { const q = at(21 - i * 4, -3.6 + i * 0.75); B.dot(q[0], q[1], K.brass[5], 25); B.dot(q[0] + 1, q[1] + 1, K.brass[1], 25); }
  // the belt
  srvPatch(B, [at(7.8, -5.7), at(5, -6)], [at(7.8, 6.3), at(5, 6.6)], K.red, 26, (u, v) => (v < 0.3 ? 3.2 : v > 0.75 ? 0.8 : 2.2) - 1.4 * u); { const q = at(6.4, -2.2); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) B.dot(q[0] + i, q[1] + j, K.brass[i < 0 || j < 0 ? 5 : 3], 27); const e = at(4, -1.6), sw = p.wd * 8; for (let j = 0; j < 13; j++) for (let i = 0; i < 2; i++) B.dot(e[0] + i + sw * j * j / 169, e[1] + j, K.red[i ? 1 : j > 11 ? 4 : 3], 26.5); }
  // the collar: its back (we see the inside of that), her neck, her head, and the two points in front of it
  const n = b.nk, ha = b.an * 0.55 - p.nd * D2R, col = (P, R, z, f) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (srvIn(P, x + 0.01, y + 0.01)) B.dot(x, y, srvIx(R, f(x, y), x, y), z); }, N = (x, y) => at(25.6 + y, x);
  col([N(-5, -2), N(-6, 4.6), N(-1, 7), N(6.4, 10.4), N(9.6, 10), N(7, -2)], K.in, 23, (x, y) => 1.4 + 0.5 * Math.sin(x * 1.3) + (y < n[1] - 6 ? 1 : 0)); srvLimb(B, [[n[0], n[1] + 1, 2.6], [n[0] - 0.6, n[1] - 4.4, 2.4]], K.skin, 26, a => 1.6 - a); srvHead(B, n[0] - 0.8, n[1] - 3.8, ha, 30, p.gl, K, SRV_HEAD);
  const pt = (P, dv) => { const [a, , c] = P; col(P, W, 34, (x, y) => 4.7 + dv + (Math.abs((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / Math.hypot(c[0] - a[0], c[1] - a[1]) < 0.9 ? 2.6 : 0) - 0.1 * (y - c[1]) + fl); }; pt([N(-1.2, -5), N(-6.4, -2), N(-7.4, 6.6), N(-3, 1)], 1); pt([N(-1.2, -5.4), N(2.6, 1), N(9.8, 12), N(8, -2)], -0.4);
  // the staff, and the hand that's on it
  const own = p.st > 1.5; if (p.st > 0.5) { const [x0, y0] = own ? SRV_LEAN[0] : b.foot, [x1, y1] = own ? SRV_LEAN[1] : b.top; srvStaff(B, x0, y0, x1, y1, p.zb > 0.5 ? 8 : 38, K); }
  arm(b.sN, b.eN, b.hN, 36, -0.2, false); if (p.st > 0.5 && !own) { const d = p.sa * D2R, c = Math.cos(d), s = Math.sin(d); for (let i = -2.6; i <= 2.6; i += 0.7) for (let j = -2.4; j <= 2.4; j += 0.7) B.dot(b.hN[0] + c * i - s * j, b.hN[1] + s * i + c * j, K.dark[clamp(Math.round(2.4 + (Math.abs(srvFrac(i / 1.75 + 0.5) - 0.5) > 0.32 ? -1.6 : 1.2) - j * 0.4 * Math.sign(-s || 1)), 0, 6)], 44); } else srvHand(B, b.hN[0], b.hN[1], p.bg || 0, (p.ba ?? 90) * D2R, 44, K);
  return b;
}
const srvFrac = v => v - Math.floor(v);
// where the staff stands when she's put it down next to her (st 2): its point and its top
const SRV_LEAN = [[36, 12], [51, -99]];
// red and white, ten px of each, an iron point at the bottom and a brass ring at the top
function srvStaff(B, x0, y0, x1, y1, z, K) {
  srvBar(B, x0, y0, x1, y1, 1.7, z, (s, a, l) => {
    const e = Math.abs(a); if (s < 11) return e <= s * 0.22 + 0.35 ? K.iron[a < -0.4 ? 5 : a < 0.6 ? 3 : 1] : 0; if (s < 13.5) return e < 2.4 ? K.brass[a < -0.6 ? 5 : a < 0.8 ? 3 : 1] : 0; if (s > l - 5) return s > l - 2 ? (e < 1.3 ? K.iron[a < 0 ? 5 : 3] : 0) : e < 2.4 ? K.brass[a < -0.6 ? 5 : a < 0.8 ? 3 : 1] : 0; if (e > 1.75) return 0;
    const n = Math.floor((s - 13.5) / 10.4), f = (s - 13.5) / 10.4 - n; return (n & 1 ? K.pale : K.red)[clamp((a < -0.7 ? 4 : a < 0.6 ? 3 : 1) - (f < 0.09 ? 1 : 0), 0, 4)];
  });
}
// a brass weight, the kind that hangs on a string: (x, y) its middle, a which way its point is (radians, half a turn is up). k how big. str: the cut end of the string goes that way
function srvBob(B, x, y, a, k, z, K, str) {
  const c = Math.cos(a - Math.PI / 2), s = Math.sin(a - Math.PI / 2), r = Math.ceil(8 * k); if (str) for (let i = 0; i < str.length; i++) { const [sx, sy] = str[i]; B.dot(sx, sy, K.pale[i % 5 === 4 ? 2 : 4], z - 0.5); }
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const v = (-i * s + j * c) / k, u = (i * c + j * s) / k; let w = 0; if (v >= -6.4 && v < -4.6) w = 1; else if (v >= -4.6 && v < -3.2) w = 2.5; else if (v >= -3.2 && v < 0.6) w = 3.3 + 0.2 * Math.sin((v + 3.2) * 0.8); else if (v >= 0.6 && v <= 7.4) w = 3.3 * Math.pow(1 - (v - 0.6) / 6.8, 0.8); if (Math.abs(u) > w || !w) continue; const l = (i * -0.7 + j * -0.55) / Math.max(1, w * k); B.dot(Math.round(x) + i, Math.round(y) + j, v > 4.6 ? K.iron[clamp(Math.round(2.6 + 2 * l), 0, 5)] : K.brass[clamp(Math.round(2.5 + 2.2 * l - (v > -3.4 && v < -2.6 ? 1.6 : 0) + (Math.abs(u + w * 0.45) < 0.5 ? 1 : 0)), 0, 5)], z); }
}
// ================================================================ how she moves. On top of SRV_REST a pose can say:
//   x y: how far she is from her place · sink: how far down through the floor · al how much of her there is · pen: how hard her two fingers (or the point of the staff) glow
//   mx my: the middle of the map, from her feet · mk how much of it is unrolled · mo how bright · mt how far it's turned
//   wr how wide the weights go round · wa how far round they are · wp how hard they point at you · wf they're lying on the ground · w0 one of them is somewhere else · bh her other hand's on the staff too
const SRV_MORE = { x: 0, y: 0, sink: 0, al: 1, pen: 0, mx: -60, my: -57, mk: 1, mo: 1, mt: 9, wr: 1, wa: 0, wp: 0, wf: 0, w0: 0, bh: 0, bg: 0, ba: 90, as: -1, bs: -1, v: 0, rl: 0, zb: 0 };
const SRV_LOW = { ax: -17, ay: -44, ag: 0, aa: 104, bx: 19, by: -46, sa: -80, sg: 49, mk: 0, nd: 5, ln: -5, wd: 0.6, wr: 1.12 };          // (her second half: the map's on the floor)
const SRV_OPN = { hx: 5, dr: 7, ln: 17, nd: 27, f1: -8, f2: 13, ax: -19, ay: -27, ag: 0, aa: 96, bx: 1, by: -56, sa: -97, sg: 58, gl: 0.12, wf: 1, mk: 0, wd: 0.05, bh: 0 }, SRV_OPL = { sink: 45, hx: 0, dr: 0, ln: 13, nd: 20, f1: -7, f2: 7, ax: -25, ay: -47, ag: 2, aa: 172, bx: 21, by: -52, sa: -118, sg: 58, gl: 0.12, wf: 1, mk: 0, wd: 0, fl: 0.7 };
const SRV_DAZE = { hx: 6, dr: 9, ln: -4, nd: 24, f1: -5, f2: 15, ax: -13, ay: -34, ag: 0, aa: 100, bx: 15, by: -50, sa: -78, sg: 52, gl: 0.1, wf: 0.35, wr: 0.7, wd: 0.05 };
// how far she is into her second half. While she's letting go of the map she still stands as she did
const srvLoK = (v, t) => { const u = v.u; if (!u.arHalf) return 0; const a = srvAct(v), M = a && a.sf.sr; if (M && M.id === 'letgo') return smooth((arS(v, a, t) - SRV_HALF.plant - 0.3) / 0.5); return !u.srvQuick && v.arHfT != null && t - v.arHfT < 0.5 ? 0 : 1; };
// open: the map's in bits (or she's gone through it up to her waist)
function srvDown(P, t, o, lo) { const Q = Object.assign({}, lo ? SRV_OPL : SRV_OPN), h = Math.sin(t * 2.6); Q.dr += 1.3 * h; Q.ay += 1.5 * h; Q.ln += 1.2 * Math.sin(t * 2.6 + 0.8); srvMix(P, Q, o); if (o > 0.5) P.ag = Q.ag; }
const srvMix = (P, Q, k) => { if (k > 0) for (const c in Q) P[c] = lerp(P[c], Q[c], k); return P; };
function srvRest(t, v) {
  const u = v.u, P = Object.assign({}, SRV_REST, SRV_MORE), b = Math.sin(t * 1.55), lo = srvLoK(v, t); if (lo > 0) { srvMix(P, SRV_LOW, lo); if (lo > 0.5) P.ag = SRV_LOW.ag; } const o = smooth(arOpenK(v, t)); P.wa = t * 0.55; P.dr += 0.7 + 0.7 * b; P.ay += 1.1 * Math.sin(t * 1.55 - 0.7) + (1 - lo) * 1.6 * Math.sin(t * 0.7); P.ax += (1 - lo) * 2 * Math.sin(t * 0.9 + 1); P.by += 0.9 * b; P.nd += 1.4 * Math.sin(t * 0.8); P.wd += 0.13 * Math.sin(t * 1.9) + 0.08 * Math.sin(t * 3.1 + 1); P.gl = 1 + 0.35 * Math.max(0, Math.sin(t * 0.9 - 1)) ** 8;
  // now and then the staff's top goes over to the other shoulder's side and back: she's reading the ground
  if (o > 0) srvDown(P, t, o, lo > 0.5);
  const d = v.dazeT != null && t >= v.dazeT ? smooth((t - v.dazeT) / 0.35) : v.rise ? 1 - smooth((t - v.rise.t0) / 0.4) : 0; if (d > 0 && !u.arOpen) { const Q = Object.assign({}, SRV_DAZE); Q.hx += 1.5 * Math.sin(t * 1.7); srvMix(P, Q, d); } return P;
}
// ---------------------------------------------------------------- the strokes. (lx, ly): where on the map (from her feet) it goes through, sl how steep, dir 1 toward you, -1 back
// how she has to stand to get her fingers there
const srvLunge = (lx, ly) => { const q = clamp((ly + 76) / 54, 0, 1), f = clamp((-lx - 52) / 14, 0, 1.4); return { hx: -11 - 7 * f - 2 * q, dr: 1 + 15 * q * q + 3 * q, ln: 8 + 15 * q, f1: -30 - 8 * q, f2: 7 + 3 * q, nd: 3 + 12 * q }; };
function srvPen(K, m, lx, ly, sl, dir = 1, o = {}) {
  const S = srvLunge(lx, ly), a = o.ld ?? 0.26, at = x => ({ ax: lx + x + 7, ay: ly + x * sl }), g = 180 - Math.atan(sl) / D2R; K.push([m - 0.09, Object.assign({}, S, dir > 0 ? { hx: S.hx + 8, ln: S.ln - 9, dr: S.dr * 0.7, ax: lx + 42, ay: Math.min(-62, ly + 40 * sl) - 14, aa: 236 } : { hx: S.hx - 1, ln: S.ln + 3, ax: lx - 6, ay: ly - 14 * sl - 8, aa: 205 }, { ag: 1, pen: 1, wp: 0.6, wd: 0.7, bx: 20, by: -44, sa: -64, sg: 46, gl: 1.35 }), a]);
  K.push([m - 0.045, dir > 0 ? { ...at(24), aa: g } : { ...at(-12), aa: g }, 0.045, 'in'], [m + 0.05, Object.assign({}, S, dir > 0 ? at(-15) : at(22), { aa: g, wp: 1, wd: 1.05, sa: -52 }), 0.095, 'lin'], [m + 0.17, Object.assign(dir > 0 ? { ax: lx - 17, ay: ly - 15 * sl + 9, ln: S.ln + 3 } : { ax: lx + 32, ay: ly + 22 * sl - 6, ln: S.ln - 5 }, { wd: 0.85, pen: 0.5 }), 0.12, 'out'], [m + 0.34, { wp: 0.55, wd: 0.5, sa: -62, pen: 0 }, 0.17]);
}
// a tap on one light
function srvTap(K, m, lx, ly, o = {}) { const S = srvLunge(lx, ly); K.push([m - 0.1, Object.assign({}, S, { hx: S.hx + 6, ln: S.ln - 6, ax: lx + 30, ay: ly - 9, aa: 172, ag: 1, pen: 1, wp: 0.5, gl: 1.35, sa: -66, bx: 20, by: -45, sg: 47 }), o.ld ?? 0.3], [m, Object.assign({}, S, { ax: lx + 7, ay: ly, aa: 180, wp: 1, wd: 0.8 }), 0.07, 'in'], [m + 0.12, { ax: lx + 13, ay: ly - 2 }, 0.1, 'out'], [m + 0.34, { pen: 0.2, wp: 0.6, wd: 0.5 }, 0.2]); }
// the second half: the point of the staff goes over the floor, both hands on it. dir 1 from her right to her left
const SRV_SW = { a: { hx: 3, dr: 5, ln: -5, f1: -17, f2: 13, bx: 9, by: -49, sa: -128, sg: 50, bh: 1, nd: 6, wd: 0.5 }, b: { hx: -9, dr: 9, ln: 13, f1: -26, f2: 12, bx: -8, by: -43, sa: -64, sg: 47, bh: 1, nd: 10, wd: 1.1 }, c: { hx: -13, dr: 8, ln: 17, f1: -26, f2: 12, bx: -21, by: -47, sa: -28, sg: 47, bh: 1, nd: 4, wd: 1.1 } };
function srvSwing(K, m, dir = 1, o = {}) {
  const S = SRV_SW, [A, C] = dir > 0 ? [S.a, S.c] : [S.c, S.a]; K.push([m - 0.13, Object.assign({}, A, { pen: 1, wp: 0.5, gl: 1.35, f1: -26, f2: 12 }), o.ld ?? 0.3], [m, Object.assign({}, S.b, { wp: 1 }), 0.12, 'in'], [m + 0.08, Object.assign({}, C, { f1: -26, f2: 12 }), 0.08, 'lin'], [m + 0.22, { sa: C.sa + 9 * dir, by: C.by - 3, wd: 0.9 }, 0.13, 'out'], [m + 0.36, { wp: 0.5, wd: 0.55, pen: 0.2 }, 0.16]);
}
// the point goes straight down into it
const srvStab = (K, m, o = {}) => K.push([m - 0.13, { hx: -4, dr: 1, ln: -3, f1: -20, f2: 11, bx: -13, by: -66, sa: -84, sg: 50, bh: 1, pen: 1, wp: 0.5, nd: 8, gl: 1.35 }, o.ld ?? 0.3], [m, { hx: -9, dr: 9, ln: 11, bx: -19, by: -46, sa: -80, wp: 1, wd: 0.9 }, 0.11, 'in'], [m + 0.13, { by: -49, dr: 7 }, 0.12, 'out'], [m + 0.36, { wp: 0.6, wd: 0.5, pen: 0.3 }, 0.2]);
// where one of you is on the map, from her feet, with the map where she holds it in an attack
const SRV_MX = -55, srvLp = l => { const [u, v] = srvUV(l.x, l.y); return [SRV_MX + (u - 0.5) * SRV_SH.w, -57 + (u - 0.5) * 9 + (v - 0.5) * SRV_SH.h]; }, srvSl = k => k * (SRV_LAND.x1 - SRV_LAND.x0) / (SRV_LAND.y1 - SRV_LAND.y0) * SRV_SH.h / SRV_SH.w + 9 / SRV_SH.w;
const srvTidy = K => K.sort((a, b) => a[0] - b[0]);
// a drawing made of lines: one stroke for each, this way and that
const srvLines = (M, o = {}) => { const K = [[0.12, { mx: SRV_MX }, 0.12]]; let last = 0; M.L.forEach((l, i) => { const d = o.dir ? o.dir(i) : i & 1 ? -1 : 1, ld = Math.min(0.3, Math.max(0.12, l.m - last - 0.16)); if (M.low) srvSwing(K, l.m, d, { ld }); else srvPen(K, l.m, ...srvLp(l), srvSl(l.k), d, { ld }); last = l.m; }); const E = Math.max(...M.T); K.push([last + 0.75, Object.assign({ hx: -5, dr: 1, ln: 1, nd: 3, wp: 0.25 }, M.low ? { bh: 0, bx: 14, by: -46, sa: -76, sg: 48, ax: -20, ay: -42, ag: 0 } : { ax: -26, ay: -60, aa: 178, ag: 2 }), 0.36]); void E; return srvTidy(K); };
const SRVK = {
  first: M => { const K = [[0.12, { mx: SRV_MX }, 0.12]]; srvPen(K, M.m, SRV_MX + 9, -86, -0.22, 1, { ld: 0.5 }); K.push([M.m + 0.7, { hx: -3, dr: 0, ln: -3, nd: -7, ax: -27, ay: -66, aa: 186, ag: 2, wp: 0 }, 0.4], [M.at + 0.35, { nd: -9 }, 0.2]); return srvTidy(K); },
  fault: M => srvLines(M), cross: M => srvLines(M), grid: M => srvLines(M), level: M => srvLines(M), back: M => srvLines(M),
  star: M => {
    const l = M.L[0], K = [[M.up - 0.05, Object.assign({ hx: 2, dr: 4, ln: -3, ag: 2, wp: 0 }, M.low ? { ax: -19, ay: -40, aa: 200 } : { ax: -22, ay: -52, aa: 200 }), 0.26], [M.up + 0.09, { dr: -1, hx: 0, ln: -9, nd: -20, ax: -18, ay: -101, aa: 262, w0: 1, wd: 0.8, gl: 1.4 }, 0.13, 'in'], [M.up + 0.5, { ay: -97, wd: 0.4 }, 0.3]]; if (M.low) srvStab(K, l.m, { ld: Math.min(0.3, l.m - M.up - 0.24) }); else srvTap(K, l.m, ...srvLp(l), { ld: Math.min(0.34, l.m - M.up - 0.2) }); K.push([l.T - 0.32, { hx: -2, dr: 0, ln: -5, nd: -4, ax: -26, ay: -62, ag: 2, aa: 184 }, 0.4], [l.T + 0.9, { w0: 1 }, 0], [l.T + 0.95, { w0: 0 }, 0.02]); return srvTidy(K);
  },
  scale: M => { const l = M.L[0], [lx, ly] = srvLp(l), S = srvLunge(lx, ly), y = M.low ? -58 : ly, x = M.low ? -34 : lx + 6; return srvTidy([[0.12, { mx: SRV_MX }, 0.12], [Math.max(0.3, l.m - 0.5), Object.assign({}, S, { hx: S.hx + 4, ln: S.ln - 5, ax: x + 11, ay: y - 6, aa: 178, ag: 2, pen: 0.6, wp: 0.4, sa: -66, bx: 20, by: -45, sg: 47 }), Math.min(0.42, l.m - 0.02)], [l.m - 0.1, { ax: x + 8, ay: y - 2, pen: 1, gl: 1.4 }, 0.36], [l.m, { ag: 3, ax: x, ay: y, ln: S.ln + 3, hx: S.hx, wp: 1, wd: 0.9 }, 0.09, 'in'], [l.T - 0.12, { ag: 3, wd: 0.5 }, 0], [l.T, { ag: 3, dr: S.dr + 4, ln: S.ln + 8, wd: 1.1 }, 0.1, 'in'], [l.T + 0.5, { pen: 0 }, 0.3], [l.T + 0.75, { ag: 2, ax: -26, ay: -60, hx: -4, dr: 1, ln: 0, wp: 0.2 }, 0.4]]); },
  hill: M => { const K = []; let last = 0; M.L.forEach(l => { srvStab(K, l.m, { ld: Math.min(0.32, Math.max(0.12, l.m - last - 0.15)) }); last = l.m; }); K.push([last + 0.6, { hx: -3, dr: 1, ln: -7, nd: -14, bh: 0, bx: 14, by: -46, sa: -78, sg: 48, ax: -20, ay: -58, ag: 2, aa: 236 }, 0.36], [M.L[2].T + 0.2, { nd: 4, ay: -44 }, 0.4]); return srvTidy(K); },
};
// her legs, d px on her way. A long stride
function srvStep(P, d, k) { const N = 86, g = f => { f -= Math.floor(f); return f < 0.55 ? [lerp(-21, 22, f / 0.55), 0] : [lerp(22, -21, smooth((f - 0.55) / 0.45)), 8.5 * Math.sin(Math.PI * (f - 0.55) / 0.45)]; }, [a, au] = g(d / N), [b, bu] = g(d / N + 0.5); P.f1 = lerp(P.f1, P.hx + a - 3, k); P.f2 = lerp(P.f2, P.hx + b + 3, k); P.u1 = lerp(P.u1, au, k); P.u2 = lerp(P.u2, bu, k); P.dr += k * (2.5 + 2.4 * Math.cos(d / N * 4 * Math.PI)); }
// ---------------------------------------------------------------- where she is, and what she's doing
const srvFallS = (v, t) => (v.fallT == null || v.fallShownT == null || v.fallFromT !== v.fallT ? -1 : t - Math.max(v.fallT, v.fallShownT)), srvInS = (v, t) => { const F = View.F, t0 = F && F.arrive && v.u ? F.arrive[v.u.id] : null; return t0 == null ? -1 : t - t0; }, srvAct = v => { const F = View.F, a = F && F.act; return a && a.actor === v.u && a.sf && a.sf.sr ? a : null; };
const SRV_OVER = [];          // (fn(v, P, t, a): something that has the last word on her pose: how she comes in, how she goes, her walk)
function srvPose(v, t) {
  const S = v.srvS; if (S && S.t === t) return S.P; const a = srvAct(v), M = a && a.sf.sr; if (M && !M.keys && SRVK[M.id]) M.keys = SRVK[M.id](M, a); const P = Object.assign({}, arPose(v, t, srvRest, (M && M.keys) || null, { in: 0.16, out: 0.42 })), s = a ? arS(v, a, t) : 0; for (const f of SRV_OVER) f(v, P, t, a, s); if (a && v.u.arOpen) srvDown(P, t, smooth(arOpenK(v, t)), !!v.u.arHalf);
  // a hit throws her back a step, and she's up again at once
  const h = v.hit && t >= v.hit.t0 ? t - v.hit.t0 : 9; if (h < 0.5 && !a) { const k = h < 0.05 ? h / 0.05 : 1 - smooth((h - 0.05) / 0.42); P.hx += 6 * k; P.ln -= 13 * k; P.nd += 9 * k; P.dr += 3 * k; P.wd -= 0.7 * k; P.gl += 0.6 * k; }
  if (P.bh > 0.02) { const d = P.sa * D2R, g = 17; P.ax = lerp(P.ax, P.bx + Math.cos(d) * g, P.bh); P.ay = lerp(P.ay, P.by + Math.sin(d) * g, P.bh); if (P.bh > 0.5) { P.ag = 0; P.aa = P.sa + 180; } } for (const c of ['ag', 'bg']) P[c] = Math.round(P[c]); v.srvS = { t, P, a, M, s }; return P;
}
// the hem goes after her, a bit late, each corner by itself
const SRV_HM = [['l', 190, 17], ['l2', 210, 18], ['r2', 180, 16], ['r', 120, 12.5], ['b', 92, 11]];
function srvHemGo(v, P, t) {
  const W = srvHemAt(P), k = 0.35 + Math.abs(P.wd); let H = v.srvH; if (!H || t < H.t || t - H.t > 0.25) { H = v.srvH = { t, x: v.x, q: {} }; for (const [n] of SRV_HM) H.q[n] = [W[n][0], W[n][1], 0, 0]; }
  const dt = t - H.t, mv = v.x - H.x; H.t = t; H.x = v.x; const n = Math.max(1, Math.ceil(dt * 120)), e = dt / n; SRV_HM.forEach(([c, a, b], i) => { const q = H.q[c], T = W[c], tx = T[0] + 1.5 * k * Math.sin(t * 2.3 + i * 0.9), ty = T[1] + 0.9 * k * Math.sin(t * 3.1 + i * 1.4); q[0] -= Math.abs(mv) < 40 ? mv : 0; for (let j = 0; j < n; j++) { q[2] += ((tx - q[0]) * a - q[2] * b) * e; q[3] += ((ty - q[1]) * a - q[3] * b) * e; q[0] += q[2] * e; q[1] += q[3] * e; } const dx = q[0] - tx, dy = q[1] - ty, d = Math.hypot(dx, dy); if (d > 24) { q[0] = tx + dx * 24 / d; q[1] = ty + dy * 24 / d; } q[1] = Math.min(q[1], -2.5 + P.sink); H[c] = q; }); return H;
}
// the five weights: where each of them is, from her feet
const SRV_WF = [[-31, 5, 0.25], [-14, 9, 2.8], [17, 8, 0.5], [35, 2, 2.6], [27, 12, 3.0]];
function srvWts(P, t) { const L = []; for (let i = 0; i < 5; i++) { const a = P.wa + i * TAU / 5, z = Math.sin(a), r = P.wr, up = 1.6 * Math.sin(t * 2.1 + i * 1.7), f = clamp(P.wf * 1.5 - i * 0.12, 0, 1), F = SRV_WF[i], q = lerp(Math.PI / 2 + 0.12 * Math.sin(t * 1.6 + i), Math.PI + 0.1 + 0.16 * z, clamp(P.wp, 0, 1)), fy = f * f; const w = smooth(clamp(P.wp * 1.15, 0, 1)), b = (i - 2) * 0.5 - 0.12, gx = 7 + 45 * Math.cos(b), gy = -64 + 47 * Math.sin(b); L.push({ x: lerp(lerp(P.hx + 5 + 47 * r * Math.cos(a), gx + P.hx * 0.4, w), F[0], f), y: lerp(P.dr - P.up + lerp(-52 + 27 * r * z + 9 * Math.cos(a), gy, w) + up, F[1] + P.sink, fy), a: lerp(q, F[2], f), z: f > 0.5 ? (F[1] > 6 ? 60 : -6) : w > 0.5 || z < 0.1 ? -5 : 50, k: 0.8, off: i === 0 && P.w0 > 0.5, i }); } return L; }
const srvTail = (w, t) => { const P = [], c = Math.cos(w.a - Math.PI / 2), s = Math.sin(w.a - Math.PI / 2); for (let j = 0; j < 10; j++) { const u = -6 * w.k - j * 0.9, b = 1.5 * Math.sin(j * 0.75 - t * 3 + w.i * 2) * Math.min(1, j / 4) + j * j * 0.05 * (w.i & 1 ? 1 : -1); P.push([w.x + b * c - u * s, w.y + b * s + u * c]); } return P; };
function srvDraw(p, st, o = {}) {
  const K = srvKit(), B = K.B || (K.B = arBuf(330, 250)), v = o.live && o.live.v, t = o.live ? o.live.t : 0, P = v && v.srvS ? v.srvS.P : Object.assign({}, SRV_REST, SRV_MORE), s = P.sink || 0; B.begin(-165, -195); srvBody(B, P, v && v.srvH);
  for (const w of srvWts(P, t)) if (!w.off) srvBob(B, w.x, w.y, w.a, w.k, w.z, K, srvTail(w, t)); void s; srvInk(B); prBegin(-165, -195, 165, 55); PR.cur = 1; const S = PR.SW; for (let y = B.y0; y < B.y1; y++) for (let x = B.x0, i = y * B.W + x; x < B.x1; x++, i++) if (B.P[i]) { PR.col[y * S + x] = B.P[i]; PR.id[y * S + x] = 1; } return sprKeep(st, false, o.tint, '#ffe4b8');
}
if (typeof ART !== 'undefined') {
  const P0 = () => ({ beat: 0, air: 0, roll: 0, piv: 40 });
  ART.arSurveyor = {
    rest: 'idle', wonPose: 'idle', poses: { idle: P0(), guard: P0(), hurt: P0(), daze: P0(), parry: P0() }, face: { x: 62, y: 70, size: 66 }, hitY: 46, hitX: 2, tall: 96, wide: 44, front: 22, mass: 1, stepSfx: 'srvStep', camTall: 270, blurK: () => 0.1, draw: srvDraw, hurt: () => ({}), live: (v, p, t) => ({ key: t.toFixed(4), v, t }),
    state(v, p, t) { const P = srvPose(v, t), h = v.u; v.x = Math.round(h.x + P.x); v.y = Math.round(h.y + P.y); v.lift = Math.round(P.sink); if (P.sink > 0.5) v.clipY = v.y + 3; v.alpha *= clamp(P.al, 0, 1); p.roll = P.rl; p.piv = 40; srvHemGo(v, P, t); v.shK = clamp(1 - P.sink / 30, 0, 1); arTag(v, t, 92); },
    drawBack(q, v, t) { if (typeof srvMapDraw === 'function') srvMapDraw(q, v, t); },
  };
}
if (typeof Breath !== 'undefined') Breath.none.arSurveyor = 1;
