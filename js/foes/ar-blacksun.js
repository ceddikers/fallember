'use strict';
// THE BLACK SUN AT NOON: his body (docs/plan/87-arena-stone-fire-sky.md 2.4). Loads after blacksun.js (his head is the one he's always had: dhHead, with other colors), ar-draw.js, ar-blacksun-moves.js and fields-arena-noon.js.
//
// The same dragon, longer and blacker, because everything round him is white. The fire in his cracks has gone from orange to white gold. He's drawn straight onto the stage in stage px, he's too big for a sprite.
//
//   BLX_L     how long he is, in px. m: how far along him something is, 0 the end of his tail, BLX_L the back of his skull
//   blxRear   how he lies: 'G' on the sand, 'S' round the sun, 'F' knocked off it · blxNeck  the rest of him, from there to wherever his head is
//   blxWay    or all of him along a line, the head first (flying, diving into the sand)
//   blxTube   the painting: black scales, plates down his belly with the fire in the seams between them
//   blxPaint(q, W, t)   all of him, for a W from blxWhere (js/foes/ar-blacksun-fx.js)
const BLX_L = 700, BLX_STEP = 10, BLX_N = BLX_L / BLX_STEP;
const BLXC = {
  day: ['#04050a', '#080a11', '#0d101a', '#141927', '#1e2638', '#2e3b54', '#4a5d7e', '#7f97ba', '#c6d8ee'].map(PK), sand: ['#080a12', '#10141f', '#1b2130', '#2b3446', '#42506a', '#5f7090'].map(PK),
  dark: ['#030408', '#06070d', '#0a0b12', '#10111a', '#1a1a22', '#33291c', '#74541e', '#d8a448', '#fff0c0'].map(PK), night: ['#04050b', '#090c16', '#111728', '#1b2540', '#2a385c', '#3f5280'].map(PK),
  fire: ['#2c1a04', '#6c440a', '#c28a24', '#f2c452', '#ffe89c', '#fff8dc', '#ffffff'].map(PK), out: PK('#030307'),
};
const blxMix = (A, B, k) => (k <= 0 ? A : k >= 1 ? B : A.map((a, i) => { const f = s => Math.round(lerp((a >> s) & 255, (B[i] >> s) & 255, k)); return ((255 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0; }));
const BLX_R = [[0, 1.2], [30, 4.4], [90, 7.8], [200, 12], [330, 15.6], [450, 18], [520, 16.4], [580, 13.4], [640, 11.6], [700, 11]], blxR = m => { let i = 0; while (i < BLX_R.length - 2 && m > BLX_R[i + 1][0]) i++; const a = BLX_R[i], b = BLX_R[i + 1]; return lerp(a[1], b[1], smooth(clamp((m - a[0]) / (b[0] - a[0]), 0, 1))); };
// his skin, worked out once: m along it, 64 round it. Above 50 it's a crack, and what's over 50 is how hot
const blxSkin = () => arSkin('blx', BLX_L, 64, (u, a, v) => {
  const r = blxR(u), c = (v - 0.5) * Math.PI * r, k = Math.abs(arN2(u / 17, v * 5 + 9, 71) - 0.5) + 0.5 * Math.abs(arN2(u / 7, v * 11, 72) - 0.5), w = arN2(u / 46, v * 2.4, 73); if (r > 7 && k < 0.05 * clamp((w - 0.42) * 6, 0, 1) && v > 0.12 && v < 0.8) return 50 + 0.45 + 0.5 * (1 - k / 0.05); return dgScale(u, c, r > 12 ? 9 : 7, r > 12 ? 8 : 6, 5) * 0.72 + 0.5 * (arN2(u / 22, v * 6, 74) - 0.5);
});
// ---------------------------------------------------------------- lines he lies along. P [[x, y, z, bx, by, bz]]: z how near, b the way his belly faces there
function blxLine(P, step = 4) {
  const C = [], n = P.length - 1, w = P[0].length; let s = 0, l = null; for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], da = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), db = Math.max(1, Math.hypot(c[0] - b[0], c[1] - b[1])), dc = Math.max(1, Math.hypot(d[0] - c[0], d[1] - c[1])), k = Math.max(2, Math.ceil(db / step)), m1 = [0, 1].map(q => (i ? ((b[q] - a[q]) / da * db + (c[q] - b[q]) / db * da) / (da + db) * db : c[q] - b[q])), m2 = [0, 1].map(q => (i < n - 1 ? ((c[q] - b[q]) / db * dc + (d[q] - c[q]) / dc * db) / (db + dc) * db : c[q] - b[q]));
    for (let j = i ? 1 : 0; j <= k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, h = q => (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m1[q] + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m2[q], p = [h(0), h(1)]; for (let q = 2; q < w; q++) p.push(lerp(b[q], c[q], t)); if (l) s += Math.hypot(p[0] - l[0], p[1] - l[1]); p.s = s; C.push(p); l = p; if (j === k) P[i + 1].s = s; }
  } P[0].s = 0; return { C, tot: s, P };
}
function blxOn(L, s) {
  const C = L.C, n = C.length; if (s <= 0) { const a = C[0], b = C[1], k = (b.s - a.s) || 1; return a.map((v, i) => (i < 2 ? v + (v - b[i]) / k * -s : v)); } if (s >= L.tot) { const a = C[n - 1], b = C[n - 2], k = (a.s - b.s) || 1; return a.map((v, i) => (i < 2 ? v + (v - b[i]) / k * (s - L.tot) : v)); }
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m].s <= s) lo = m; else hi = m; } const a = C[lo], b = C[hi], k = (s - a.s) / ((b.s - a.s) || 1); return a.map((v, i) => lerp(v, b[i], k));
}
// how he lies. G: the big loop on the sand, his chest up at the front of it. mc: how far along him his neck starts · sc: how big he looks
const BLXP = (() => {
  const dn = [0.1, 1, 0.12], gz = y => (y - 292) * 2.2, g = (x, y, b = dn, z = gz(y)) => [x, y, z, ...b];
  const G = blxLine([g(752, 292), g(700, 316), g(634, 331), g(566, 329), g(512, 312), g(508, 285), g(560, 266), g(624, 264), g(660, 280), g(634, 300), g(584, 306), [540, 296, 20, 0, 1, 0.1], [514, 270, 26, -0.75, 0.55, 0.2]]);
  const F = blxLine([g(792, 270), g(726, 256), g(656, 262), g(612, 280), g(632, 302), g(694, 310), g(736, 324), g(706, 340), g(642, 342), g(584, 328), g(556, 302), g(526, 288), g(496, 294)]);
  return { G: { L: G, mc: 520, sc: 1.15 }, F: { L: F, mc: 640, sc: 1.15 }, S: { mc: 632, sc: 0.8 } };
})();
const BLX_SR = 59;          // (round the sun: how far from the middle of it the middle of him is)
// S at any size, turned by rot degrees. It isn't a perfect circle: the end of his tail lies a bit further out
function blxSunAt(m, o) { const R = (o.R || BLX_SR), mc = o.mc || BLXP.S.mc, th = ((o.head ?? 206) + (o.rot || 0)) * D2R + (mc - m) * BLXP.S.sc / R, u = (mc - m) / mc, r = R + (o.loose || 0) * Math.sin(th * 3 + (o.t || 0)) + 7 * u * u , c = Math.cos(th), s = Math.sin(th); return [o.x + c * r, o.y + s * r, 14 * (1 - 2.4 * u) + 3 * Math.cos(th + 0.7), -c, -s, 0.16]; }
function blxRear(kind, m, o) { const K = BLXP[kind]; return kind === 'S' ? blxSunAt(m, o) : blxOn(K.L, K.L.tot - (K.mc - m) * K.sc); }
// from where his neck starts to his head: a curve of just the right length. h: { x, y, a (which way his head points, degrees, 0 to our right, 90 down) }
function blxNeck(p0, t0, h, len, n, belly) {
  const ha = h.a * D2R, t1 = [Math.cos(ha), Math.sin(ha)], at = (k, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * p0[0] + b * (p0[0] + t0[0] * k) + c * (h.x - t1[0] * k * (h.in ?? 0.8)) + d * h.x, a * p0[1] + b * (p0[1] + t0[1] * k) + c * (h.y - t1[1] * k * (h.in ?? 0.8)) + d * h.y]; };
  const L = k => { let s = 0, p = at(k, 0); for (let i = 1; i <= 20; i++) { const q = at(k, i / 20); s += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } return s; }; let lo = 4, hi = len * 1.6; if (L(lo) < len) for (let i = 0; i < 13; i++) { const k = (lo + hi) / 2; if (L(k) < len) lo = k; else hi = k; } const T = L(lo), out = []; let s = 0, p = at(lo, 0), j = 1;
  for (let i = 1; i <= 80 && j <= n; i++) { const q = at(lo, i / 80); s += Math.hypot(q[0] - p[0], q[1] - p[1]); while (j <= n && s >= T * j / n - 0.02) { out.push(q.slice()); j++; } p = q; } while (out.length < n) out.push([h.x, h.y]);
  // his belly's on the side his jaw's on: sg 1 when that's to the right of the way he's going
  return out.map((q, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = smooth(clamp((i + 1) / (n * 0.5), 0, 1)), z = lerp(p0[2], h.z ?? 30, (i + 1) / n), sg = h.sg ?? -1; return [q[0], q[1], z, lerp(belly[0], -dy / l * sg, k), lerp(belly[1], dx / l * sg, k), lerp(belly[2], 0.22, k)]; });
}
// the whole of him, BLX_N + 1 places from his tail to his skull: [x, y, z, bx, by, bz, r]
function blxLie(kind, o, h) {
  const K = BLXP[kind], mc = (kind === 'S' && o.mc) || K.mc, out = [], nc = Math.round(mc / BLX_STEP); for (let i = 0; i <= nc; i++) { const m = i * BLX_STEP, p = blxRear(kind, m, o); if (o.t != null && kind !== 'S') { p[1] -= 0.9 * Math.sin(o.t * 1.3 - m / 60) * clamp(m / 200, 0, 1); } p.push(blxR(m) * K.sc * (1 + (kind === 'G' ? 0.025 * Math.sin((o.t || 0) * 1.5 - m / 90) : 0))); out.push(p); }
  const a = out[nc - 1], b = out[nc], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, N = blxNeck(b, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h, (BLX_L - mc) * K.sc * (h.st || 1), BLX_N - nc, [b[3], b[4], b[5]]); N.forEach((p, i) => { p.push(blxR(mc + (i + 1) / (BLX_N - nc) * (BLX_L - mc)) * K.sc); out.push(p); }); out.sc = K.sc; return out;
}
// all of him along a road (blxRoad), his skull s px along it. The road says how big he looks where
function blxAlong(L, s) { const P = []; let d = 0; for (let i = BLX_N; i >= 0; i--) { const p = blxOn(L, s - d), k = p[6]; p[6] = blxR(i * BLX_STEP) * k; p[7] = s - d; P.push(p); d += BLX_STEP * k; } P.reverse(); P.sc = blxOn(L, s)[6]; return P; }
// from how he lies (A, or null) through pts [[x, y, z, bx, by, bz, size]] to how he's going to lie (B, or null). s0: his head's place on it at first, s1 at last, at[i] where pts[i] is
function blxRoad(A, pts, B) { const P = [], add = S => { for (const p of S) P.push([p[0], p[1], p[2], p[3], p[4], p[5], S.sc || 1]); }; if (A) add(A); const n = P.length; for (const p of pts) P.push(p.slice()); const m = P.length; if (B) add(B); const L = blxLine(P); L.s0 = n ? L.P[n - 1].s : 0; L.s1 = L.tot; L.at = pts.map((_, i) => L.P[n + i].s); L.sB = B ? L.P[m].s : L.tot; return L; }
// where his head has to be for the place m along him to be q px along the road · how far along it is where he gets to x (going left) after s
const blxHeadFor = (L, m, q) => { let s = q; for (let i = m / BLX_STEP; i < BLX_N; i++) s += BLX_STEP * blxOn(L, s)[6]; return s; }, blxGetTo = (L, x, s) => { for (const p of L.C) if (p.s >= s && p[0] <= x) return p.s; return L.tot; };
const blxBlend = (A, B, k) => { if (k <= 0) return A; if (k >= 1) return B; const o = B.map((p, i) => p.map((v, j) => (j < A[i].length && j < 7 ? lerp(A[i][j], v, k) : v))); o.sc = lerp(A.sc, B.sc, k); return o; };
// ---------------------------------------------------------------- the painting
let BLX_BUF = null; const BLX_HEAT = new Float32Array(BLX_L + 1);
function blxTube(B, S, o) {
  const n = S.length - 1, P = B.P, Z = B.Z, W = B.W, H = B.H, OX = B.ox, OY = B.oy, sk = blxSkin().d, R = o.R, C = o.C, F = BLXC.fire, sun = o.sun, sk0 = o.sunK || 0, cut0 = o.cut ? o.cut[0] : 0, cut1 = o.cut ? o.cut[1] : BLX_L, X = [], bel = o.belly ?? 0.36; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i <= n; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-6; X.push([dx / l, dy / l]); const p = S[i], r = p[6]; x0 = Math.min(x0, p[0] - r); x1 = Math.max(x1, p[0] + r); y0 = Math.min(y0, p[1] - r); y1 = Math.max(y1, p[1] + r); } if (!B.box(x0 - 1, y0 - 1, x1 + 2, y1 + 2)) return;
  for (let i = 0; i < n; i++) {
    const A = S[i], E = S[i + 1], a = X[i], b = X[i + 1], m = Math.max(A[6], E[6]), M0 = i * BLX_STEP; if (M0 + BLX_STEP < cut0 || M0 > cut1) continue; if (Math.min(A[0], E[0]) - m > OX + W || Math.max(A[0], E[0]) + m < OX || Math.min(A[1], E[1]) - m > OY + H || Math.max(A[1], E[1]) + m < OY) continue;
    const ex = E[0] - A[0], ey = E[1] - A[1], far = Math.max(Math.hypot(ex - (b[1] - a[1]) * m, ey + (b[0] - a[0]) * m), Math.hypot(ex + (b[1] - a[1]) * m, ey - (b[0] - a[0]) * m)), c = Math.min(60, Math.max(1, Math.ceil(far * 1.4)));
    for (let k = 0; k < c; k++) {
      const f = k / c, mm = M0 + f * BLX_STEP; if (mm < cut0 || mm > cut1) continue; let tx = a[0] + (b[0] - a[0]) * f, ty = a[1] + (b[1] - a[1]) * f; const tl = Math.sqrt(tx * tx + ty * ty) || 1e-6; tx /= tl; ty /= tl; const cx = A[0] + ex * f, cy = A[1] + ey * f, cz = A[2] + (E[2] - A[2]) * f, r = A[6] + (E[6] - A[6]) * f, h = Math.max(1, Math.ceil(r * 1.42)), nzT = AR_NZ[Math.min(96, h)], ui = (mm | 0) * 64, heat = BLX_HEAT[mm | 0];
      let bx = A[3] + (E[3] - A[3]) * f, by = A[4] + (E[4] - A[4]) * f, bz = A[5] + (E[5] - A[5]) * f; const bl = Math.sqrt(bx * bx + by * by + bz * bz) || 1; bx /= bl; by /= bl; bz /= bl;
      let K0 = AR_LT[0], K1 = AR_LT[1], K2 = AR_LT[2]; if (sk0 > 0) { const sx = sun.x - cx, sy = sun.y - cy, sl = Math.sqrt(sx * sx + sy * sy) + 20; K0 += (sx / sl * 0.96 - K0) * sk0; K1 += (sy / sl * 0.96 - K1) * sk0; K2 += (0.06 - K2) * sk0; }
      const edge = 1 - 1.35 / r, tr = ty * r, xr = tx * r, gk = tx * K1 - ty * K0, bk = tx * by - ty * bx, pl = mm / 9, thin = r < 5;
      for (let j = -h; j <= h; j++) {
        const e = j / h, X1 = Math.floor(cx - tr * e) - OX; if (X1 < 0 || X1 >= W) continue; const Y1 = Math.floor(cy + xr * e) - OY; if (Y1 < 0 || Y1 >= H) continue; const nz = nzT[j + h], z = cz + r * nz, p = Y1 * W + X1; if (P[p] !== 0 && Z[p] >= z) continue; Z[p] = z;
        if (e > 1 - 0.9 / r || -e > 1 - 0.9 / r) { if (!thin || r > 2.4) { const lt = e * gk; P[p] = lt > 0.42 ? R[7 + (lt > 0.8 ? 1 : 0)] : BLXC.out; continue; } }
        const l0 = e * gk + nz * K2, l = l0 > 0 ? l0 : 0, be = e * bk + nz * bz, dt = AR_BY[((Y1 + OY) & 7) * 8 + ((X1 + OX) & 7)]; let v;
        if (be > bel && !thin) {          // (his belly: black plates, the fire in the seams between them)
          const q = pl - 0.8 * (1 - be) * (1 - be), g = (q - Math.floor(q)) * 9; if (g < 1.7) { const t = heat * 6.2 * (1.05 - 0.5 * Math.abs(be - 0.75)); if (t > 0.7) { P[p] = F[t >= 6 ? 6 : t | 0]; continue; } P[p] = BLXC.out; continue; } if (g < 3 && heat > 0.55) { P[p] = F[Math.max(0, Math.min(6, (heat * 3.4 + dt - 0.4) | 0))]; continue; } v = l * 4.2 + (g > 7.4 ? 1.3 : 0.2);
        } else { let w = (AR_ASIN[((e + 1) * 128) | 0] * 64) | 0; if (w > 63) w = 63; const s = sk[ui + w]; if (s > 49) { const t = heat * (s - 49.6) * 7; if (t > 0.8) { P[p] = F[t >= 6 ? 6 : t | 0]; continue; } P[p] = BLXC.out; continue; } v = Math.pow(l, 1.7) * 6.4 + s * (l > 0.35 ? 0.9 : 0.5); }
        const up = tx * e; if (l < 0.14 && up > 0.12 && C) { const q = up * 4.6 + dt - 0.4 + v * 0.3; P[p] = C[q <= 0 ? 0 : q >= 5 ? 5 : q | 0]; } else { const q = v + dt; P[p] = R[q <= 0 ? 0 : q >= 7 ? 7 : q | 0]; }
      }
    }
  }
}
// what stands up off his back, m0 to m1
function blxSpikes(B, S, R, o) {
  const n = S.length - 1; for (let m = 52, i = 0; m < 668; m += m < 420 ? 17 : 14, i++) {
    if (o.cut && (m < o.cut[0] || m > o.cut[1])) continue; const f = m / BLX_STEP, k = Math.min(n - 1, f | 0), u = f - k, a = S[k], b = S[k + 1], g = j => lerp(a[j], b[j], u), x = g(0), y = g(1), r = g(6), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; let nx = -g(3), ny = -g(4); const nl = Math.hypot(nx, ny); if (nl < 0.2) continue; nx /= nl; ny /= nl;
    const big = m > 420 && m < 560 ? 1.55 : m > 560 ? 0.95 : 1, L = (7 + r * 0.62) * big * (0.8 + 0.4 * hash2(i, 3, 75)) * Math.min(1, nl * 1.3), rx = x + nx * r * 0.72, ry = y + ny * r * 0.72; if (rx < B.ox - 30 || rx > B.ox + B.W + 30) continue;
    arTube(B, [{ x: rx, y: ry, r: 1.3 + r * 0.17, z: g(2) - 3 }, { x: rx + nx * L * 0.62 - tx * L * 0.3, y: ry + ny * L * 0.62 - ty * L * 0.3, r: 0.9 + r * 0.09, z: g(2) - 4 }, { x: rx + nx * L * 0.98 - tx * L * 0.95, y: ry + ny * L * 0.98 - ty * L * 0.95, r: 0.5, z: g(2) - 5 }], R, { amb: 0.12, gain: 0.8 });
  }
}
// an arm: from his shoulder to where his hand is (h), the claws spread by sp
function blxArm(B, s, h, side, R, k, z, sp = 0.4, bend = 1) {
  const L1 = 27 * k, L2 = 25 * k, dx = h.x - s.x, dy = h.y - s.y, D = clamp(Math.hypot(dx, dy), 6, L1 + L2 - 1), an = Math.atan2(dy, dx), c = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), a1 = an + Math.acos(c) * bend, e = { x: s.x + Math.cos(a1) * L1, y: s.y + Math.sin(a1) * L1 }, ha = Math.atan2(h.y - e.y, h.x - e.x), H = { x: e.x + Math.cos(ha) * L2, y: e.y + Math.sin(ha) * L2 };
  arTube(B, [{ x: s.x, y: s.y, r: 9 * k, z }, { x: lerp(s.x, e.x, 0.55), y: lerp(s.y, e.y, 0.55), r: 7.6 * k, z: z + 2 }, { x: e.x, y: e.y, r: 5 * k, z: z + 3 }], R, { amb: 0.05, gain: 0.5 }); arTube(B, [{ x: e.x, y: e.y, r: 5 * k, z: z + 3 }, { x: lerp(e.x, H.x, 0.35), y: lerp(e.y, H.y, 0.35), r: 6 * k, z: z + 4 }, { x: H.x, y: H.y, r: 3.6 * k, z: z + 5 }], R, { amb: 0.05, gain: 0.5 });
  { const q = { x: e.x - Math.cos(ha) * 3 * k, y: e.y - Math.sin(ha) * 3 * k }; arTube(B, [{ x: q.x, y: q.y, r: 3 * k, z: z + 2 }, { x: q.x - Math.cos(ha - 0.3 * bend) * 17 * k, y: q.y - Math.sin(ha - 0.3 * bend) * 17 * k, r: 0.5, z: z + 1 }], R, { amb: 0.2, gain: 0.8 }); }
  const CL = BLXC.claw || (BLXC.claw = ['#0c0e15', '#1d2230', '#46506a', '#97a4bc', '#e6eef8'].map(PK)); for (let i = 0; i < 4; i++) { const a = (h.a ?? ha) + lerp(-0.5 - sp * 0.5, 0.55 + sp * 0.5, i / 3), m = { x: H.x + Math.cos(a) * 7 * k, y: H.y + Math.sin(a) * 7 * k - 2 * k }; arTube(B, [{ x: H.x, y: H.y, r: 2.6 * k, z: z + 6 + i }, { x: m.x, y: m.y, r: 2 * k, z: z + 7 + i }, { x: H.x + Math.cos(a + 0.42 * bend * (h.curl ?? 1)) * (12 + 2 * sp) * k, y: H.y + Math.sin(a + 0.42 * bend * (h.curl ?? 1)) * (12 + 2 * sp) * k, r: 0.5, z: z + 7 + i }], CL, { amb: 0.25, gain: 0.8 }); } return H;
}
// his head: the one he's always had, blacker, with the new fire in it. Kept as a picture for as long as nothing about it changes
const BLX_HD = new Map();
function blxInk(fn, dark) {
  const keep = [[DG_FIRE, DG_FIRE.slice()], ...['hide', 'horn', 'claw'].map(k => [DH[k], DH[k].slice()])], put = (A, L) => L.forEach((c, i) => { if (i < A.length) A[i] = c; }); put(DG_FIRE, BLXC.fire); const D = dark ? ['#030408', '#06070c', '#0a0b11', '#101118', '#1c1a1e', '#5a4420', '#e0b050'] : ['#04050a', '#070910', '#0b0e17', '#121724', '#1c2435', '#46587a', '#a8bedc']; put(DH.hide, D.map(PK)); put(DH.horn, (dark ? ['#050609', '#0c0c12', '#1a181c', '#3a2e1e', '#8a6828', '#ffe4a0'] : ['#07080d', '#10131c', '#1e2433', '#3a465e', '#7186a6', '#d4e2f4']).map(PK)); try { fn(); } finally { for (const [A, L] of keep) L.forEach((c, i) => { A[i] = c; }); }
}
function blxHeadPic(a, jaw, z, heat, eye, dark, tick) {
  const key = [Math.round(a / 4), Math.round(jaw / 4), Math.round(z * 16), Math.round(heat * 4), eye > 0.3 ? 1 : 0, dark ? 1 : 0, tick % 4].join(); let S = BLX_HD.get(key); if (S) return S; if (BLX_HD.size > 260) BLX_HD.clear();
  const an = Math.round(a / 4) * 4 * D2R, c = Math.cos(an), s = Math.sin(an); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of [[-70, -40], [44, -14], [44, 34], [-30, 34], [-70, -20]]) { const X = (x * c - y * s) * z, Y = (x * s + y * c) * z; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  S = {}; const f0 = DG_FLOOR; DG_FLOOR = 1e6; try { prBegin(Math.floor(x0) - 3, Math.floor(y0) - 3, Math.ceil(x1) + 3, Math.ceil(y1) + 3); blxInk(() => dhHead({ x: 0, y: 0 }, an, z, Math.round(jaw / 4) * 4, (tick % 4) * 0.13, { heat: Math.round(heat * 4) / 4, eye }), dark); sprKeep(S, true, null, '#ffffff'); } finally { DG_FLOOR = f0; } BLX_HD.set(key, S); return S;
}
// h: { x, y, a, jaw, eye, sg } on the stage. Drawn facing right and turned over when his jaw's on the other side
function blxHead(q, h, z, heat, dark, t) { const fl = (h.sg ?? -1) < 0, a = fl ? 180 - h.a : h.a, S = blxHeadPic(((a + 540) % 360) - 180, h.jaw || 0, z, heat, h.eye ?? 1, dark, Math.floor(t * 8)); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(h.x), Math.round(h.y)); if (fl) q.scale(-1, 1); q.drawImage(S.c, 0, 0, S.w, S.h, S.ox, S.oy, S.w, S.h); q.restore(); }
// W: { S (blxLie or blxAlong), h, dark 0..1, sun {x, y}, sunK, heat, glow, climb, hn, hf (hands, on the stage, or null: folded back), cut, flash }
function blxPaint(q, W, t) {
  const B = BLX_BUF || (BLX_BUF = arBuf(760, 440)), S = W.S, dk = W.dark || 0, sc = S.sc || 1, k3 = Math.round(dk * 4) / 4, R = blxMix(BLXC.day, BLXC.dark, k3), C = blxMix(BLXC.sand, BLXC.night, k3), hot = W.heat ?? 1, bt = (t * 1.15) % 1, beat = Math.max(Math.exp(-Math.pow((bt - 0.12) / 0.07, 2)), 0.7 * Math.exp(-Math.pow((bt - 0.34) / 0.08, 2))), cm = lerp(470, BLX_L, clamp(W.climb || 0, 0, 1));
  for (let m = 0; m <= BLX_L; m++) BLX_HEAT[m] = clamp(hot * (0.5 + 0.12 * Math.sin(m / 19 - t * 3) + 0.3 * Math.exp(-Math.pow((m - 470) / 42, 2)) * (0.7 + 0.4 * beat)) + (W.glow || 0) * 0.9 * Math.exp(-Math.pow((m - cm) / 26, 2)) + (W.pulse != null ? 0.7 * Math.exp(-Math.pow((m - W.pulse) / 34, 2)) : 0), 0, 1.15);
  B.begin(-60, -40); const at = m => { const f = clamp(m / BLX_STEP, 0, BLX_N - 0.001), i = f | 0, u = f - i, a = S[i], b = S[i + 1], g = j => lerp(a[j], b[j], u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: g(0), y: g(1), z: g(2), r: g(6), bx: g(3), by: g(4), tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l }; }, inn = m => !W.cut || (m >= W.cut[0] && m <= W.cut[1]);
  const hand = (h, p, far) => h || { x: p.x - p.tx * 30 * sc + p.bx * p.r * (far ? 0.2 : 0.7), y: p.y - p.ty * 30 * sc + p.by * p.r * (far ? 0.2 : 0.7), a: Math.atan2(-p.ty, -p.tx) };
  if (inn(488) && !W.noHead) { const p = at(488), s = { x: p.x + p.bx * p.r * 0.35, y: p.y + p.by * p.r * 0.35 }; blxArm(B, s, hand(W.hf, p, true), 1, R, sc * 0.94, p.z - 26, W.spf ?? 0.4, W.bf ?? -1); }
  blxTube(B, S, { R, C, sun: W.sun, sunK: W.sunK || 0, cut: W.cut }); blxSpikes(B, S, R, { cut: W.cut });
  if (inn(4)) { const p = at(2), w = at(26), an = Math.atan2(p.y - w.y, p.x - w.x), K = (x, y) => ({ x: p.x + Math.cos(an) * x - Math.sin(an) * y, y: p.y + Math.sin(an) * x + Math.cos(an) * y }), bl = (L, z = p.z) => arTube(B, L.map(([x, y, r]) => Object.assign(K(x * sc, y * sc), { r: r * sc, z })), R, { amb: 0.3, gain: 0.85 }); bl([[-6, 0, 4], [12, -2, 4.6], [34, -9, 0.5]], p.z + 4); bl([[-5, 2, 2.4], [8, 12, 0.5]]); bl([[-5, -2, 2.4], [5, -12, 0.5]]); }          // (the blade on the end of his tail)
  if (inn(478) && !W.noHead) { const p = at(478), s = { x: p.x + p.bx * p.r * 0.2, y: p.y + p.by * p.r * 0.2 }; blxArm(B, s, hand(W.hn, p), -1, R, sc, p.z + p.r + 4, W.spn ?? 0.4, W.bn ?? -1); }
  if (W.flash > 0) { const w = W.flash; for (let y = B.y0; y < B.y1; y++) for (let x = B.x0; x < B.x1; x++) { const j = y * B.W + x; if (B.P[j] && AR_BY[(y & 7) * 8 + (x & 7)] < w) B.P[j] = BLXC.fire[5]; } }
  B.end(q); W.hd = null; if (!W.noHead && (!W.cut || W.cut[1] >= BLX_L - 4)) blxHead(q, ...(W.hd = [W.h, (W.hz ?? 1.18) * sc, clamp(hot * 0.8 + (W.glow || 0) * 0.5 * clamp((W.climb || 0) * 2 - 1, 0, 1), 0, 1.1), dk > 0.5, t]));
}
// ================================================================ where he is, and how he holds himself, at any moment
// blxNow(v, t) -> S: { kind 'G' 'S' 'F', d: what to paint [{ W, row (who he's in front of), clip (nothing below this y) }], W the main one, sun { x, y, R, k }, dk how dark it is, over: his shadow's on you }
const blxV = () => { const F = typeof View !== 'undefined' ? View.F : null, u = F && blxOf(F); return u ? View.of(u) : null; }, blxAct = v => { const F = View.F, a = F && F.act; return a && a.actor === v.u && a.sf && a.sf.bx ? a : null; };
const blxHitK = (v, t, d) => { const F = View.F; return v.hit && (!(F.act && F.act.actor === v.u) || (F.act.done && v.hit.t0 > F.act.lastL)) ? clamp(1 - (t - v.hit.t0) / d, 0, 1) : 0; };
const blxFallS = (v, t) => (v.fallT == null || v.fallShownT == null || v.fallFromT !== v.fallT ? -1 : t - Math.max(v.fallT, v.fallShownT)), blxInS = (v, t) => { const F = View.F, t0 = F && F.arrive && v.u ? F.arrive[v.u.id] : null; return t0 == null ? -1 : Math.max(0, t - t0); };
const blxKf = (K, s) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const a = K[i - 1], b = K[i], k = (s - a[0]) / Math.max(1e-6, b[0] - a[0]); return lerp(a[1], b[1], (AR_EASE[b[2]] || smooth)(k)); } return K[K.length - 1][1]; };
const BLX_COME = { hold: 0.95, go: 1.05, land: 3.0, roar: 3.25, len: 4.5 }, BLX_END = { drop: 0.75, go: 1.0, lay: 4.0, out: [4.2, 5.5], up: 4.7, gap: 0.46, len: 10.4 }, BLX_DOWN = 0.62;
const BLX_CH = {
  G: { x: 428, y: 160, a: 165, jaw: 0, eye: 1, heat: 1, glow: 0, climb: 0, nx: 488, ny: 320, fx: 468, fy: 299, sp: 0.4 }, F: { x: 448, y: 307, a: 173, jaw: 6, eye: 0.2, heat: 0.45, glow: 0, climb: 0, nx: 520, ny: 330, fx: 560, fy: 276, sp: 0.8 },
  S: { ha: 167, hr: 70, a: 118, jaw: 3, eye: 1, heat: 1.1, glow: 0, climb: 0, R: BLX_SR, rot: 0, ls: 0.8, mc: 632, hd: 206 },
};
function blxRest(kind, v, t) {
  const q = Object.assign({}, BLX_CH[kind]), h = blxHitK(v, t, 0.34); if ((t + 1.3) % 4.4 < 0.12 && kind !== 'F') q.eye = 0;
  if (kind === 'G') { q.x += 4 * Math.sin(t * 0.8); q.y += 3 * Math.sin(t * 1.15 + 1); q.a += 3 * Math.sin(t * 0.8 + 0.8); q.x += 15 * h * h; q.y -= 7 * h; q.a -= 17 * h; q.jaw += 22 * h; }
  else if (kind === 'S') { q.rot = 2.6 * Math.sin(t * 0.55); q.R += 2.6 * h; q.ha += 3 * Math.sin(t * 0.9); q.a += 4 * Math.sin(t * 0.9 + 0.6) - 14 * h; q.jaw += 20 * h; q.heat += 0.4 * h; } else { q.jaw += 14 * h; q.y -= 4 * h; q.x += 5 * h; q.heat = 0.4 + 0.12 * Math.sin(t * 2.2); }
  return q;
}
// a chain and a head out of a set of numbers
function blxFrom(kind, P, sun, t) {
  if (kind !== 'S') { const h = { x: P.x, y: P.y, a: P.a, jaw: P.jaw, eye: P.eye, sg: -1, z: kind === 'F' ? 30 : 42 }; return { S: blxLie(kind, { t }, h), h, hn: kind === 'G' || P.hands ? { x: P.nx, y: P.ny } : null, hf: kind === 'G' || P.hands ? { x: P.fx, y: P.fy } : null }; }
  const z = P.R / BLX_SR, a = (P.ha + P.rot) * D2R, h = { x: sun.x + Math.cos(a) * P.hr * z, y: sun.y + Math.sin(a) * P.hr * z, a: P.a + P.rot, jaw: P.jaw, eye: P.eye, sg: -1, z: 44 }; return { S: blxLie('S', { x: sun.x, y: sun.y, R: P.R, rot: P.rot, loose: P.ls, t, mc: Math.round(P.mc / BLX_STEP) * BLX_STEP, head: P.hd }, h), h };
}
// him on a road (blxRoad), his head s along it. tf: made smaller round the far sun, w(place on the road) of the way
function blxOnRoad(L, s, o = {}) {
  const S = blxAlong(L, s); if (o.tf) { const T = o.tf; S.forEach(p => { const w = T.w(p[7]); if (w <= 0) return; p[0] = lerp(p[0], T.x + (p[0] - T.x0) * T.z, w); p[1] = lerp(p[1], T.y + (p[1] - T.y0) * T.z, w); p[6] *= lerp(1, T.z, w); p[2] *= lerp(1, T.z, w); }); S.sc *= lerp(1, T.z, T.w(s)); }
  const e = S[BLX_N], b = S[BLX_N - 1], a = Math.atan2(e[1] - b[1], e[0] - b[0]) / D2R, h = { x: e[0], y: e[1], a: a + (o.da || 0), jaw: o.jaw || 0, eye: o.eye ?? 1, sg: o.ring ? -1 : Math.cos(a * D2R) < 0.15 ? -1 : 1 }; return { S, h };
}
// ---------------------------------------------------------------- the roads
const blxP = (x, y, k = 1, z = 40, bx = 0, by = 1) => [x, y, z, bx, by, 0.2, k];
// SHADE: low over all of you, and off to our left. Then from our right again, and back to where he was
function blxShadeRoad(A, kind, B) {
  const up = kind === 'S', L = blxRoad(A, up ? [blxP(258, 170, 0.95), blxP(196, 166), blxP(104, 150), blxP(0, 130), blxP(-120, 112), blxP(-1400, 90)] : [blxP(384, 142, 1.08), blxP(300, 154, 1), blxP(196, 160), blxP(90, 144), blxP(-20, 122), blxP(-140, 104), blxP(-1400, 90)], null);
  const R = B ? blxRoad(null, up ? [blxP(1500, 300, 1.1), blxP(760, 250, 1.1), blxP(640, 222, 1), blxP(520, 208, 0.9), blxP(448, 180, 0.82), blxP(422, 142, 0.8, 30, -1, 0)] : [blxP(1600, 250, 1.15), blxP(860, 262, 1.15), blxP(790, 280, 1.15)], B) : null; return { L, R };
}
// UNDER THE SAND: head first into it, and out of it again further back
const BLX_HOLE = [380, 302], BLX_OUT = [600, 322];
function blxDiveRoad(A) { const [x, y] = BLX_HOLE, L = blxRoad(A, [blxP(446, 134, 1.15, 50, -0.6, 0.8), blxP(410, 142, 1.12, 60, -0.8, 0.5), blxP(386, 196, 1.1, 60, -1, 0.1), blxP(x, y, 1.08, 60, -1, 0), blxP(x - 4, y + 90, 1.05, 60, -1, 0), blxP(x - 6, y + 1500, 1, 60, -1, 0)], null); L.hole = L.at[3]; return L; }
function blxOutRoad(B) { const [x, y] = BLX_OUT, L = blxRoad(null, [blxP(x, y + 1500, 1, 0, 1, 0), blxP(x, y + 90, 1.05, 0, 1, 0), blxP(x, y, 1.1, 0, 1, 0), blxP(x + 4, 262, 1.12, 0, 1, 0), blxP(x + 40, 222, 1.14, 0, 0.6, 0.8), blxP(x + 100, 222, 1.15, 0, -0.4, 0.9), blxP(x + 148, 256, 1.15)], B); L.hole = L.at[2]; return L; }
// ROUND THE SUN. The end of this road is laid out as if the sun were as big as it gets; BLX_FAR says how small it all is while it's still up there
const BLX_FAR = 19 / ANO.R, blxTf = (L, sun, a, b) => ({ x0: ANO.big[0], y0: ANO.big[1], x: sun.x, y: sun.y, z: sun.R / ANO.R, w: q => smooth(clamp((q - a) / (b - a), 0, 1)) });
const blxUpRoad = (A, B, far) => { const L = blxRoad(A, far ? [blxP(404, 164, 1.1), blxP(402, 176, 1, 30, -1, 0.2), blxP(425, 168, 0.85, 30, -1, 0)] : [blxP(420, 282, 1.12, 30, -0.4, 0.9), blxP(404, 250, 1.05, 30, -1, 0), blxP(412, 212, 0.95, 30, -1, 0), blxP(426, 168, 0.85, 30, -1, 0)], B); return L; };
// down from it, the first time you see him
const blxComeRoad = (A, B) => blxRoad(A, [blxP(262, 190, 0.8, 40, 1, 0), blxP(274, 218, 0.85, 40, 0.5, -0.9), blxP(330, 226, 0.95), blxP(430, 214, 1.05), blxP(560, 214, 1.12), blxP(690, 232, 1.15), blxP(766, 262, 1.15)], B);
// and off round the bowl for the last time, behind all of you, till his head's on our left
const blxEndRoad = A => blxRoad(A, [blxP(400, 236, 1.1, 30), blxP(330, 211, 0.95, 0), blxP(220, 205, 0.86, 0), blxP(120, 213, 0.88, 0), blxP(50, 238, 0.98, 0), blxP(26, 276, 1.08, 0), blxP(52, 312, 1.14, 0), blxP(104, 330, 1.18, 0)], null);
// ---------------------------------------------------------------- what he does with his head and the rest of himself in each part of an attack: keys for the numbers in BLX_CH
function blxKeys(M, kind) {
  const K = [], up = kind === 'S', c = M.S.length && M.S[0].man && M.id !== 'noon' ? M.S[0].at - BLX_CALL : null;
  if (c != null) { const n = M.S.length; if (up) K.push([c + 0.3, { a: 100, hr: 74, jaw: 4, R: 57, glow: 0.4, climb: 0.6 }, 0.28], [c + 0.46, { a: 132, hr: 80, jaw: 44, R: 62, glow: 1, climb: 1 }, 0.12, 'in'], [c + 0.8, { jaw: 34 }, 0.3], [c + 1.25, { a: null, hr: null, jaw: null, R: null, glow: 0, climb: 0 }, 0.4]); else K.push([c + 0.3, { x: 452, y: 138, a: 148, jaw: 4, glow: 0.4, climb: 0.6 }, 0.28, 'out'], [c + 0.46, { x: 410, y: 176, a: 176, jaw: 46, glow: 1, climb: 1, nx: 480, ny: 322 }, 0.12, 'in'], [c + 0.8, { jaw: 36 }, 0.3], [c + 1.25, { x: null, y: null, a: null, jaw: null, glow: 0, climb: 0, nx: null, ny: null }, 0.45]); void n; }
  if (M.id === 'noon') { const N = BLX_NOON, r = M.rise || 0, A0 = blxDeg(N.turn); void r; K.push([1.0, { jaw: 40, a: 134, hr: 78, glow: 0.8, climb: 1 }, 0.4, 'out'], [1.9, { jaw: 6, a: 118, hr: 70, glow: 0.3 }, 0.5], [N.neck, { rot: 0 }, 0.6], [N.all - 0.5, { R: 55, heat: 1.15, glow: 0.4 }, 0.8], [N.all - 0.06, { R: 66, glow: 1.2, jaw: 50, a: 128, hr: 84 }, 0.16, 'in'], [N.all + 0.9, { R: 60, glow: 0.2, jaw: 10 }, 0.7]); void A0; return K; }
  M.S.forEach(p => {
    if (p.man || p.noon) return; const T = p.T, a = T[0], z = T[T.length - 1];
    if (p.id === 'blxFire' && !up) K.push([a - 0.92, { x: 476, y: 150, a: 146, jaw: 3, glow: 0.7, climb: 0.3, nx: 498, ny: 316 }, Math.max(0.1, Math.min(0.62, a - 0.92 - p.at)), 'out'], [a - 0.6, { x: 484, y: 146, a: 142, glow: 1.15, climb: 1 }, 0.32], [a - BLX_JET, { x: 402, y: 196, a: 154, jaw: 48, nx: 476, ny: 321 }, 0.11, 'in'], [z + 0.1, { x: 396, y: 200, a: 168 }, z - a + 0.28, 'lin'], [z + 0.24, { jaw: 8, glow: 0.1, climb: 0 }, 0.14], [z + 0.95, { x: null, y: null, a: null, jaw: null, glow: 0, nx: null, ny: null }, 0.62]);
    if (p.id === 'blxLight') T.forEach(q => K.push([q - 0.12, { R: 55.5, glow: 0.9, climb: 0.2, a: 124 }, Math.min(0.42, q - 0.12 - p.at)], [q, { R: 63.5, glow: 1.25, climb: 1, a: 108 }, 0.07, 'in'], [q + 0.3, { R: null, glow: 0.2, a: null }, 0.26]));
    if (p.id === 'blxFlare') T.forEach((q, i) => K.push([q - 0.4, { R: 57, glow: 0.5, rot: (i % 2 ? -7 : 7) }, 0.3], [q - 0.02, { R: 61.5, glow: 0.9, rot: (i % 2 ? 6 : -6) }, 0.26, 'in'])); if (p.id === 'blxFlare') K.push([z + 0.4, { R: null, glow: 0, rot: null }, 0.34]);
  }); K.sort((x, y) => x[0] - y[0]); return K;
}
// his tail, once he's over you: up, back, down into whoever it's for. C: the chain, changed in place
const BLX_LASH = 18;
function blxLash(C, p, s, N = BLX_LASH) {
  const T = p.T, n = T.length, on = smooth(clamp((s - T[0] + 0.62) / 0.26, 0, 1)) * (1 - smooth(clamp((s - T[n - 1] - 0.16) / 0.26, 0, 1))); if (on <= 0) return; const g = i => p.who[i], K = []; const hold = i => [g(i).x + 62, g(i).y - 134], back = i => [g(i).x + 84, g(i).y - 146], land = i => [g(i).x + 11, g(i).y - 41], off = i => [g(i).x + 34, g(i).y - 92];
  K.push([T[0] - 0.4, hold(0)]); T.forEach((t, i) => { K.push([t - 0.17, back(i)], [t - 0.09, back(i)], [t, land(i), 'in'], [t + 0.07, [land(i)[0] - 3, land(i)[1] + 3]], [t + 0.2, off(i), 'out']); }); let x, y; if (s <= K[0][0]) [x, y] = K[0][1]; else { x = K[K.length - 1][1][0]; y = K[K.length - 1][1][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const a = K[i - 1], b = K[i], k = (AR_EASE[b[2]] || smooth)((s - a[0]) / Math.max(1e-6, b[0] - a[0])); x = lerp(a[1][0], b[1][0], k); y = lerp(a[1][1], b[1][1], k); break; } }
  T.forEach(t => { const q = s - (t - 0.17); if (q > 0 && q < 0.08) { x += 2 * Math.sin(s * 170); } }); const A = C[N], near = T.reduce((m, t) => Math.max(m, 1 - Math.abs(s - t) / 0.09), 0), L = N * BLX_STEP * (A[6] / blxR(N * BLX_STEP)) * (1 - 0.1 * near), R = arReach(A[0], A[1], x, y, L, N, -1, 0); R.forEach((q, j) => { const c = C[N - 1 - j]; if (!c) return; c[0] = lerp(c[0], q[0], on); c[1] = lerp(c[1], q[1], on); c[2] = 60; }); for (let k = 0; k < 5; k++) for (let j = N - 6; j < N + 6; j++) for (const d of [0, 1]) C[j][d] = (C[j - 1][d] + 2 * C[j][d] + C[j + 1][d]) / 4;
}
// his back, up out of the sand under somebody. h: how high it's come, m0: which part of him is going by
function blxArch(g, h, m0, y = g.y) { const w = 60, dp = 26, len = Math.PI * Math.sqrt((w * w + (h + dp) * (h + dp)) / 2), S = []; for (let i = 0; i <= BLX_N; i++) { const m = i * BLX_STEP, q = clamp((m - m0) / len, -0.12, 1.12), a = q * Math.PI; S.push([g.x + 5 - Math.cos(Math.PI - a) * w * -1, y + 6 + dp - Math.sin(a) * (h + dp), (m - m0) * 0.02, -Math.cos(a) * 0.4, 1, 0.1, blxR(m) * 1.12]); } S.sc = 1.12; return { S, cut: [Math.max(0, m0 - 4), Math.min(BLX_L, m0 + len + 4)] }; }
const blxArchAt = (T, s) => { const q = s - T; return q < -0.13 || q > 0.72 ? -99 : blxKf([[-0.13, -46], [0, -9, 'in2'], [0.12, 46, 'out'], [0.3, 50], [0.72, -52, 'in2']], q); };          // (0: his back's just out of the sand. Its spikes are in whoever it's under at T)
// ---------------------------------------------------------------- all of it
const blxSun0 = k => ({ x: lerp(ANO.sun[0], ANO.big[0], k), y: lerp(ANO.sun[1], ANO.big[1], k), R: lerp(19, ANO.R, k), k });
function blxSky(v, t, a, M, s, sc) {          // (k: how big and near the sun is, dk: how dark the rest is)
  if (sc && sc.id === 'come') { const k = clamp((sc.s - BLX_COME.hold) / 0.75, 0, 1); return [0, 1 - k]; } if (sc && sc.id === 'fall') { const f = v.blDk0 || 0, k = f * (1 - smooth(clamp((sc.s - 0.2) / 1.2, 0, 1))); return [k, k]; }
  if (M && M.id === 'lie') return [smooth(clamp((s - 1.9) / 1.3, 0, 1)), clamp((s - BLX_LIE.dark[0]) / (BLX_LIE.dark[1] - BLX_LIE.dark[0]), 0, 1)]; if (M && M.id === 'noon') return [1, 1]; const dn = v.blDn; if (dn && dn.F === View.F && dn.how !== 'fell' && t < dn.t0 + BLX_NOON.back + 1.4) { const k = smooth(clamp((t - dn.t0 - BLX_NOON.back) / 1.3, 0, 1)); return [1 - k, 1 - k]; } const k = v.u.arHalf && !v.u.arBig ? 1 : 0; return [k, k];
}
// (somebody falls and the hit that was meant for them goes to somebody else: then so does whoever's on the way)
function blxWhom(a, M) { for (const b of a.blows) { const i = b.def.bxP ?? b.def.bxN; if (i == null || !b.tgt) continue; const p = M.S[i], j = b.def.bxJ || 0; if (p && p.who[j] !== b.tgt) { p.who = p.who.slice(); p.who[j] = b.tgt; p.W = p.last = null; for (const k of ['tr0', 'tr1', 'tr2']) p[k] = null; } } }
function blxNow(v, t) {
  const F = View.F; let S = v.blS; if (!S || S.F !== F) S = v.blS = { F, t: null }; if (S.t === t) return S; const dt = S.t == null || t < S.t || t - S.t > 0.4 ? 0 : t - S.t; if (!dt) S.last = null; S.t = t;
  const fs = blxFallS(v, t), is = blxInS(v, t), sc = fs >= 0 ? { id: 'fall', s: fs } : is >= 0 && is < BLX_COME.len ? { id: 'come', s: is } : null, a = sc ? null : blxAct(v), M = a ? a.sf.bx : null, s = a ? arS(v, a, t) : 0; if (a) blxWhom(a, M); if (!sc) v.blDk0 = S.dk || 0; const [sk, dk] = blxSky(v, t, a, M, s, sc), sun = S.sun = blxSun0(sk); S.dk = dk; S.M = M; S.s = s; S.a = a; S.sc = sc; S.over = 0;
  const Z = blxSun0(1), d = S.d = []; let kind = v.u.blxUp ? 'S' : 'G', key = 'rest', W = null, P = null, bl = 0.42; const dn = v.blDn; if (!v.u.blxUp && dn && dn.F === F && t >= dn.t0 && (dn.how === 'noon' ? t < dn.t0 + 1.9 : v.u.arOpen || (!a && dn.how === 'fell'))) kind = 'F';
  const put = (w, row, o) => { d.push(Object.assign({ W: w, row }, o)); return w; }, G0 = () => blxFrom('G', BLX_CH.G, Z, 0).S, chan = (k, K) => { const R = blxRest(k, v, t); if (!K) return R; const o = {}; for (const c in R) o[c] = arAt(K, c, s, R[c]); return o; };
  if (sc && sc.id === 'come') {
    const Q = BLX_COME, A = S.cA || (S.cA = blxFrom('S', BLX_CH.S, Z, 0).S), L = S.cR || (S.cR = blxComeRoad(A, G0())), q = blxKf([[Q.go, L.s0], [Q.go + 0.25, L.s0 - 24], [Q.land, L.s1, 'lin']], sc.s), far = blxSun0(0); key = 'come'; if (sc.s < Q.land) { const w = blxOnRoad(L, q, { jaw: blxKf([[Q.go, 0], [Q.go + 0.3, 34], [Q.go + 0.9, 8]], sc.s), eye: sc.s > 0.55 ? 1 : 0, tf: { x0: Z.x, y0: Z.y, x: far.x, y: far.y, z: BLX_FAR, w: r => 1 - smooth(clamp((r - L.s0 + 40) / 330, 0, 1)) } }); W = Object.assign(w, { heat: 1.1, glow: 0.3, climb: 1 }); put(W, sc.s < 2.2 ? -9e4 : 291); }
    else { kind = 'G'; const K = [[Q.land + 0.12, { x: 452, y: 184, a: 174, jaw: 2 }, 0.14], [Q.roar, { x: 458, y: 140, a: 146, jaw: 8, glow: 0.6, climb: 0.7 }, 0.24], [Q.roar + 0.14, { x: 404, y: 172, a: 176, jaw: 54, glow: 1.2, climb: 1 }, 0.13, 'in'], [Q.roar + 0.85, { x: 402, y: 176, jaw: 50 }, 0.5], [Q.len, { x: null, y: null, a: null, jaw: null, glow: 0, climb: 0 }, 0.4]], R = blxRest('G', v, t), o = {}; for (const c in R) o[c] = arAt(K, c, sc.s, R[c]); W = Object.assign(blxFrom('G', o, Z, t), { heat: 1, glow: o.glow, climb: o.climb, eye: 1 }); put(W, 291); bl = 0.12; }
  } else if (sc) {
    const Q = BLX_END; if (!S.fA) { S.fA = S.last ? S.last.S.map(p => p.slice()) : G0(); S.fA.sc = S.last ? S.last.S.sc : 1.15; S.fK = v.blKind || 'G'; } key = 'fall'; const Fl = blxFrom('F', BLX_CH.F, Z, 0), up = S.fK !== 'F';
    if (sc.s < Q.go) { const c = up ? blxDrop(S.fA, Fl.S, sc.s / Q.drop) : Fl.S, e = c[BLX_N], b = c[BLX_N - 1]; W = { S: c, h: { x: e[0], y: e[1], a: Math.atan2(e[1] - b[1], e[0] - b[0]) / D2R, jaw: 30 * (1 - clamp(sc.s, 0, 1)), eye: 0.6, sg: -1 }, heat: 0.7 }; put(W, S.fK === 'S' && sc.s < 0.5 ? -9e4 : 291); }
    else { const L = S.fR || (S.fR = blxEndRoad(Fl.S)), q = blxKf([[Q.go, L.s0], [Q.lay, L.s1 - 6, 'lin'], [Q.lay + 0.5, L.s1, 'out']], sc.s), wv = sc.s < Q.lay ? 1 : 0, out = clamp((sc.s - Q.out[0]) / (Q.out[1] - Q.out[0]), 0, 1); W = Object.assign(blxOnRoad(L, q, { jaw: 4 + 5 * wv * (0.5 + 0.5 * Math.sin(sc.s * 5)), eye: sc.s < Q.out[1] ? 0.6 : 0 }), { heat: 0.62 * (1 - out), glow: 0 }); if (sc.s > Q.lay) W.h.a = lerp(W.h.a, 8, smooth(clamp((sc.s - Q.lay) / 0.5, 0, 1))); const back = L.at[5] || L.s1; put(W, -9e4, { q: [-1e9, back] }); put(W, 336, { q: [back, 1e9] }); }
    kind = 'F'; bl = 0.1;
  } else {
    const K = M ? (M.K && M.Kk === kind ? M.K : (M.Kk = kind, M.K = blxKeys(M, kind))) : null; P = chan(kind, K); let road = null;
    if (M && M.id === 'lie') { road = blxLieW(S, M, s, sun, Z, v); key = 'lie'; bl = 0.2; }
    else if (M && M.rise && s < M.rise) { const A = S.rA || (S.rA = (v.blKind === 'S' ? blxFrom('S', BLX_CH.S, Z, 0) : blxFrom(v.blKind === 'G' ? 'G' : 'F', BLX_CH[v.blKind === 'G' ? 'G' : 'F'], Z, 0)).S), L = S.rR || (S.rR = blxUpRoad(A, blxFrom('S', BLX_CH.S, Z, 0).S, false)); key = 'rise'; bl = 0.12; road = Object.assign(blxOnRoad(L, blxKf([[0.1, L.s0], [0.28, L.s0 - 12], [M.rise, L.s1, 'lin']], s), { ring: true, jaw: 20 }), { heat: 1, row: -9e4 }); }
    else if (M) { if (!M.rise || s >= M.rise) S.rA = S.rR = null; for (let i = 0; i < M.S.length && !road; i++) { const p = M.S[i], nx = M.S[i + 1]; if (p.man || p.noon) continue; const f = BLX_PART[p.id]; if (f) { road = f(S, M, p, s, kind, sun, { v, t, nx, pv: M.S[i - 1], P, put, K }); if (road) { key = p.id + i; if (road.bl != null) bl = road.bl; } } } }
    else { S.rA = S.rR = null; }
    if (M && M.id === 'noon' && !road) { road = blxNoonW(M, s, P, sun, t, put); if (road) { key = 'noon' + road.k; bl = road.bl; } }
    if (road && road.none) W = null; else if (road) { W = road; if (!road.done) put(W, road.row ?? (kind === 'S' ? -9e4 : 291)); } else { W = blxFrom(kind, P, sun, t); W.heat = P.heat; W.glow = P.glow; W.climb = P.climb; W.spn = W.spf = P.sp; put(W, kind === 'S' ? -9e4 : 291); }
    // knocked off it: down he comes, tail last
    if (dn && dn.F === F && t >= dn.t0 && t < dn.t0 + BLX_DOWN + 0.05 && dn.from && !M) { const k = (t - dn.t0) / BLX_DOWN, c = blxDrop(dn.from, blxFrom('F', BLX_CH.F, Z, 0).S, k), e = c[BLX_N], b = c[BLX_N - 1]; W = { S: c, h: { x: e[0], y: e[1], a: Math.atan2(e[1] - b[1], e[0] - b[0]) / D2R, jaw: 44, eye: 1, sg: -1 }, heat: 1.1, glow: 0.4 }; d.length = 0; put(W, k < 0.55 ? -9e4 : 291); key = 'drop'; bl = 0; }
  }
  // from one thing to the next without a jump
  if (S.key !== key + kind) { S.from = S.last && W ? { S: S.last.S, h: S.last.h } : null; S.t0 = t; S.bd = bl; S.key = key + kind; }
  if (W && S.from && S.bd > 0 && t < S.t0 + S.bd) { const k = smooth((t - S.t0) / S.bd); W.S = blxBlend(S.from.S, W.S, k); const f = S.from.h, h = W.h, da = ((h.a - f.a + 540) % 360) - 180; W.h = Object.assign({}, h, { x: lerp(f.x, h.x, k), y: lerp(f.y, h.y, k), a: f.a + da * k, jaw: lerp(f.jaw || 0, h.jaw || 0, k), sg: k < 0.5 ? f.sg : h.sg }); }
  const fl = blxHitK(v, t, 0.13); for (const e of d) { const w = e.W; w.dark = dk; w.sun = sun; w.sunK = kind === 'S' ? 0.85 : lerp(0.35, 0.6, dk); w.flash = 0.34 * fl; if (e.q) { const [q0, q1] = e.q, C = w.S; let m0 = -1, m1 = -1; for (let i = 0; i <= BLX_N; i++) { const q = C[i][7]; if (q >= q0 && q <= q1) { if (m0 < 0) m0 = i; m1 = i; } } e.cut = m0 < 0 ? [1, 0] : [m0 ? Math.max(0, m0 * BLX_STEP - (C[m0][7] - q0) / (C[m0][6] / blxR(m0 * BLX_STEP))) : 0, m1 < BLX_N ? Math.min(BLX_L, m1 * BLX_STEP + (q1 - C[m1][7]) / (C[m1][6] / blxR(m1 * BLX_STEP))) : BLX_L]; } }
  S.calm = !a && !sc && !fl && key === 'rest' && d.length === 1 && !(S.from && t < S.t0 + S.bd) && (dk === 0 || dk === 1);
  S.kind = kind; S.W = W; S.P = P; if (W) S.last = { S: W.S, h: W.h }; if (!sc) v.blKind = kind; return S;
}
// falling: A to B, his head and his middle first, the tail after them
function blxDrop(A, B, k) { const o = A.map((p, i) => { const l = 0.3 * Math.abs(i / BLX_N - 0.7), q = clamp((k - l) / (1 - 0.21), 0, 1), y = q * q, x = smooth(q), b = B[i], bo = q >= 1 ? 0 : 0; return p.map((c, j) => (j === 1 ? lerp(c, b[1], y) - bo : j === 0 ? lerp(c, b[0], x) : lerp(c, b[j] ?? c, x))); }); o.sc = lerp(A.sc || 1, B.sc || 1, clamp(k, 0, 1)); return o; }
function blxLieW(S, M, s, sun, Z, v) {
  const Q = BLX_LIE; if (s < Q.low) { const P = blxRest('G', v, S.t), k = smooth(s / Q.low); P.x = lerp(P.x, 462, k); P.y = lerp(P.y, 206, k); P.a = lerp(P.a, 186, k); return Object.assign(blxFrom('G', P, Z, S.t), { heat: 1, glow: 0.8 * k, climb: k }); }
  if (!M.L) { const P = Object.assign({}, BLX_CH.G, { x: 462, y: 206, a: 186 }); M.L = blxUpRoad(blxFrom('G', P, Z, 0).S, blxFrom('S', BLX_CH.S, Z, 0).S, true); } const L = M.L; if (s >= Q.shut + 0.02) return null;
  return Object.assign(blxOnRoad(L, blxKf([[Q.low, L.s0], [Q.go, L.s0 + 20, 'in2'], [Q.on, L.at[2], 'lin'], [Q.shut, L.s1, 'out']], s), { tf: blxTf(L, sun, L.s0 - 60, L.at[2]), ring: s > Q.on - 0.2, jaw: s < Q.on ? 30 : 6 }), { heat: 1.1, glow: 0.5, climb: 1, row: s < Q.on - 0.35 ? 291 : -9e4 });
}
// NOON: his neck across the sun, and all of him turning with it, one way, at one speed
const blxTails = M => { const L = []; M.S.forEach((p, i) => { if (!p.tail || !p.who[0]) return; const q = M.S[i - 1], l = L[L.length - 1]; if (q && q.tail && l) { l.T.push(p.T[0]); l.who.push(p.who[0]); } else L.push({ T: [p.T[0]], who: [p.who[0]] }); }); return L; };          // (where somebody's free there's only light: his tail comes down instead. One after the other without going back up, if there are two in a row)
function blxNoonW(M, s, P, sun, t, put) {
  const N = BLX_NOON; if (s < N.neck || s > N.under) return null; const ph = blxDeg(Math.max(N.turn, Math.min(s, N.short))), o = blxKf([[N.neck, 0], [N.grow[0], 1], [N.short, 1], [N.under, 0]], s), p = Object.assign({}, P, { rot: 0, mc: 500, hd: ph + 246, ha: ph, hr: lerp(64, 84, o), a: ph + 4 * Math.sin(t * 3), jaw: 5 + 3 * Math.sin(t * 2), heat: 1.15 }); const W = Object.assign(blxFrom('S', p, sun, t), { heat: 1.15, glow: 0.35, climb: 1, k: s < N.short ? 0 : 1, bl: 0.9 }); if (s >= N.short) { p.hr = lerp(20, 84, o); const w = blxFrom('S', p, sun, t); W.S = w.S; W.h = w.h; } const l = blxTails(M).find(q => s > q.T[0] - 0.62 && s < q.T[q.T.length - 1] + 0.44); if (l) { blxLash(W.S, l, s, 27); W.done = true; put(W, -9e4, { cut: [264, BLX_L] }); put(W, 5e4, { cut: [0, 268] }); } return W;
}
const BLX_PART = {
  blxShade(S, M, p, s, kind, sun, o) {
    const T = p.T, n = T.length, go = p.at + 0.28, Z = blxSun0(1), last = o.nx && o.nx.id === 'blxUnder'; if (s < go || !p.who.length) return null; if (!p.rd) { const c = kind === 'S' ? Object.assign({}, BLX_CH.S) : Object.assign({}, BLX_CH.G); const A = blxFrom(kind, c, Z, 0).S; p.rd = blxShadeRoad(A, kind, last ? null : blxFrom(kind, BLX_CH[kind], Z, 0).S); const L = p.rd.L, m = BLX_LASH * BLX_STEP, x0 = L.s0 - (kind === 'S' ? 30 : -30); p.rd.a = blxHeadFor(L, m, kind === 'S' ? x0 : blxGetTo(L, 356, L.s0)); p.rd.b = blxHeadFor(L, m, blxGetTo(L, 168, L.s0)); }
    const L = p.rd.L, R = p.rd.R, z = T[n - 1], gone = z + 0.62, back = o.nx ? Math.min(z + 1.75, o.nx.at + (o.nx.T[0] - o.nx.at) - 0.5) : z + 1.75;
    if (s < gone) { const q = blxKf([[go, L.s0], [go + 0.16, L.s0 - 16], [T[0] - 0.4, p.rd.a, 'lin'], [z + 0.12, p.rd.b, 'lin'], [gone, p.rd.b + 560, 'in2']], s), W = Object.assign(blxOnRoad(L, q, { jaw: 6, da: 0 }), { heat: 1, bl: 0.2 }); blxLash(W.S, p, s); W.row = 5e4; S.over = W; if (kind === 'S') { W.done = true; o.put(W, -9e4, { q: [-1e9, L.s0 - 20] }); o.put(W, 5e4, { q: [L.s0 - 20, 1e9] }); } return W; }
    if (!R || s >= back) return R ? null : { none: true }; const q0 = R.at[1], q = blxKf([[gone, q0 - 40], [back, R.s1, 'out']], s); return Object.assign(blxOnRoad(R, q, { jaw: 4, ring: kind === 'S' && s > back - 0.5 }), { heat: 1, bl: 0, row: kind === 'S' ? (q > R.at[4] ? -9e4 : 5e4) : 291 });
  },
  blxUnder(S, M, p, s, kind, sun, o) {
    const T = p.T, n = T.length, go = p.at + 0.16, Z = blxSun0(1), out = T[n - 1] + 0.34, back = Math.min(out + 1.36, o.nx ? o.nx.T[0] - 0.5 : 1e9), far = o.pv && o.pv.id === 'blxShade'; if (s < go && !far) return null; if (s >= back) return null;
    T.forEach((q, i) => { const g = p.who[i], h = blxArchAt(q, s); if (!g || h < -45) return; const A = blxArch(g, h, clamp(470 - 420 * (s - q + 0.1), 60, 520)); o.put({ S: A.S, h: null, heat: 1.05, noHead: true }, g.y - 0.5, { cut: A.cut, clip: g.y + 5 }); });
    if (s < out) { if (far) return { none: true }; const L = p.rd || (p.rd = blxDiveRoad(blxFrom('G', BLX_CH.G, Z, 0).S)), q = blxKf([[go, L.s0], [go + 0.14, L.s0 - 14], [go + 0.5, L.hole - 10, 'lin'], [go + 0.5 + 1.1, L.hole + 830, 'lin']], s); if (q > L.hole + 815) return { none: true }; const W = Object.assign(blxOnRoad(L, q, { jaw: 2 }), { heat: 1, bl: 0.14, done: true }); o.put(W, 303, { q: [-1e9, L.hole] }); S.hole = q > L.hole - 24 ? { x: BLX_HOLE[0], y: BLX_HOLE[1], r: 24 } : null; return W; }
    const L = p.ro || (p.ro = blxOutRoad(blxFrom('G', BLX_CH.G, Z, 0).S)), q = blxKf([[out, L.hole], [back, L.s1, 'out']], s), W = Object.assign(blxOnRoad(L, q, { jaw: blxKf([[out, 40], [out + 0.5, 4]], s) }), { heat: 1, bl: 0, done: true }); o.put(W, 291, { q: [L.hole, 1e9] }); S.hole = { x: BLX_OUT[0], y: BLX_OUT[1], r: 24, out: true }; return W;
  },
  // WHITE FIRE from up there: his front half lets go of the sun and hangs down over you
  blxFire(S, M, p, s, kind, sun, o) {
    if (kind !== 'S') return null; const T = p.T, a = T[0], z = T[T.length - 1], go = Math.max(p.at + 0.05, a - 1.4), end = z + 1.05; if (s < go || s > end) return null; const Z = blxSun0(1), L = p.rd || (p.rd = blxRoad(blxFrom('S', BLX_CH.S, Z, 0).S, [blxP(270, 178, 0.86, 44, 1, 0), blxP(276, 200, 0.92, 48, 1, 0), blxP(296, 214, 1, 50, 0.8, -0.4)], null));
    const q = blxKf([[go, L.s0], [a - 0.68, L.at[1] - 12], [a - 0.57, L.at[1] - 16], [a - BLX_JET + 0.02, L.at[1] + 16, 'in'], [z + 0.12, L.at[1] + 20], [end, L.s0]], s), W = Object.assign(blxOnRoad(L, q, { ring: true, jaw: blxKf([[a - 0.6, 4], [a - BLX_JET, 50, 'in'], [z + 0.12, 46], [z + 0.24, 6]], s) }), { heat: 1.1, glow: blxKf([[go, 0], [a - 0.56, 1.15], [z + 0.1, 0.9], [z + 0.4, 0]], s), climb: blxKf([[go, 0.2], [a - 0.56, 1]], s), bl: 0.1, row: s > go + 0.35 && s < end - 0.35 ? 200 : -9e4 });
    const F = blxFront(p, s), k = clamp((s - a + 0.76) / 0.3, 0, 1) * (1 - clamp((s - z - 0.15) / 0.5, 0, 1)), at = Math.atan2(290 - W.h.y, F - W.h.x) / D2R; W.h.a = lerp(W.h.a, at, k); return W;
  },
};
// how far the black has got, on the whole: the middle of its edge. (ar-blacksun-fx.js draws the edge itself: blxEdgeX)
const BLX_JET = 0.46;          // (his mouth opens this long before White Fire's first hit)
function blxFront(p, s) { const T = p.T, W = p.who, K = [[T[0] - BLX_JET, 360]]; T.forEach((t, i) => { if (W[i]) K.push([t, W[i].x, 'lin']); }); K.push([T[T.length - 1] + 0.3, 150, 'lin']); return blxKf(K, s); }
// one of the things in S.d, onto the stage. (Only breathing, he's painted 30 times a second and shown again in between)
let BLX_WAS = null;
function blxShow(q, e, t, calm) {
  const tk = Math.floor(t * 30), O = BLX_WAS; if (calm && O && O.F === View.F && O.tk === tk) { BLX_BUF.show(q); if (O.W.hd) blxHead(q, ...O.W.hd); return; } BLX_WAS = calm ? { F: View.F, tk, W: e.W } : null;
  if (e.cut && e.cut[1] <= e.cut[0]) return; const W = e.cut ? Object.assign({}, e.W, { cut: e.cut }) : e.W; if (e.clip == null) return blxPaint(q, W, t); q.save(); q.beginPath(); q.rect(-40, -60, AW + 80, e.clip + 60); q.clip(); blxPaint(q, W, t); q.restore(); }
if (typeof a5Art === 'function') {
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  const A = a5Art('arBlacksun', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 40, hitX: -6, smooth: { hold: {} }, state: v => { v.shK = 0; }, art: { tall: 60, wide: 60, front: 10, mass: 4, camTall: 270, planted: true, blurK: () => 0, face: { x: 54, y: 84, size: 70 }, hurt: () => ({}) } });
  // (where a hit on him lands: on his chest, on the side of him that's nearest while he's round the sun, on his head while he's lying there)
  const kind = () => { const v = blxV(); return !v ? 'G' : v.u.blxUp ? 'S' : v.blS && v.blS.kind === 'F' ? 'F' : 'G'; }, get = (n, G, S, F) => Object.defineProperty(A, n, { get: () => { const k = kind(); return k === 'S' ? S : k === 'F' ? F : G; }, configurable: true, enumerable: true }); get('hitX', -4, 62, 36); get('hitY', 42, 108, 16); get('front', 12, 40, 54); get('tagDown', 0, -36, 0); get('camSpot', 1.25, 1.06, 1.4);
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), u = this.F && blxOf(this.F); if (!u) return r; const v = this.of(u); for (let i = 0; i < 6; i++) sfkProp(v, '!blxD' + i, () => { const e = blxNow(v, View.F.t).d[i]; return e ? e.row : -1e5; }, (q, t) => { const e = blxNow(v, View.F.t).d[i]; if (!e || v.alpha === 0) return; const sc = v.blS.sc, k /* (the wind has him in the end) */ = sc && sc.id === 'fall' ? clamp((BLX_END.len - 0.05 - sc.s) / 0.8, 0, 1) : 1; if (k <= 0) return; if (k < 1) { q.save(); q.globalAlpha *= k; } blxShow(q, e, t, v.blS.calm); if (k < 1) q.restore(); }); return r; };
}
