'use strict';
// THE ARENA, SKY, ROUND 3: THE CHERRY TREE ABOVE THE CLOUDS (docs/plan/87, 3.3). Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.archerry        dusk, the sun just gone under the edge of the clouds. You stand on a bank of cloud, and a cherry tree as big as a hill has its roots in it. It's still mostly in bud
//   FIELDS.archerryup      the same tree with the clouds gone from under you: what you were standing on all along is one of its branches, and there's nothing below that for a long way
// Everything that's in both is at the same place on the screen. The parts belong to archerry, and both use them:
//     .parts.bough         the long branch with its roots and the foot of the trunk (656 by 184, from (-8, CHF.fy))
//     .parts.floor[k]      the bank of cloud in flower: all of it (0), and with most of its petals gone (1, 2). From (-8, CHF.hz)
//     .parts.fl[i]         the tree's flowers in CHF.n bunches: { x, y, cx, cy, c: [all, half, a few] }. Two bunches are a tenth of the tree
//     .parts.hang[i]       the thin twigs that hang down and move with the wind: { x, y, full, bare }
//     .parts.trunk         the trunk by itself, for whoever goes round behind it ({ x, y, c })
// Everything here only draws. What moves it: js/foes/ar-haru-up.js
const CHF = { hz: 188, sun: [300, 192], fy: 192, n: 20, root: [540, 268] };
{
  const dim = (L, k) => arRamp(L.map(h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')));
  const SKY = dim(['#141b48', '#1c2860', '#2a387c', '#424894', '#6157a4', '#8767ab', '#b077a9', '#d0899f', '#e49f90', '#f0b78a'], 0.9), CL = dim(['#222b66', '#303b7c', '#454c92', '#5f5ca2', '#806fae', '#a485b4', '#c89ab4', '#e2b0b0', '#f4cab4'], 0.88);
  const BW = arRamp(['#120d24', '#1e1534', '#312043', '#4a2f50', '#6b445a', '#946062', '#bf806c', '#e0a47e']), BC = arRamp(['#0f0d26', '#18173a', '#252650', '#363866', '#4b4c7c', '#666592']);
  const BL = dim(['#2a1e4c', '#472d61', '#6b3c74', '#924e84', '#b6648f', '#d37f9a', '#e79da6', '#f4bcb4', '#fcd9ca'], 0.95), BF = dim(['#413f7c', '#5f4f8e', '#82629c', '#a677a4', '#c68ca8', '#dba2ac', '#ecbcb2'], 0.9);
  const [SX, SY] = CHF.sun, sunNear = (x, y) => Math.exp(-Math.hypot(x - SX, y - SY) / 210); let lx = 0, ly = 0, gl = 0; const toSun = (x, y) => { const a = SX - x, b = SY - y, d = Math.sqrt(a * a + b * b) || 1; lx = a / d; ly = b / d; gl = Math.exp(-d / 210); };

  // ---------------------------------------------------------------- wood
  function curve(P, st = 2) {          // a smooth line through P [[x, y, r] ...]: [x, y, r, tx, ty, s] every st px
    const O = []; let s = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / st)); for (let k = 0; k <= (i === P.length - 2 ? n : n - 1); k++) { const t = k / n, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t), x = q(0), y = q(1), L = O[O.length - 1]; if (L) s += Math.hypot(x - L[0], y - L[1]); O.push([x, y, Math.max(0.6, q(2)), 0, 0, s]); } }
    O.forEach((o, i) => { const a = O[Math.max(0, i - 1)], b = O[Math.min(O.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o[3] = (b[0] - a[0]) / d; o[4] = (b[1] - a[1]) / d; }); return O;
  }
  // plates of bark, longer than they're wide, every one of them flat with a tilt of its own and a dark crack round it. a across, s along. It leaves: pi, pj two numbers of its own, pc how far into the crack 0..1, pu, pv where on the plate
  let pi = 0, pj = 0, pc = 0, pu = 0, pv = 0; const PX = new Float64Array(12);
  function plate(a, s, W, H, sd) {
    const wa = a + 0.68 * W * (arN(s / (H * 0.5), a / (W * 1.6), sd + 9) - 0.5), ws = s + 0.4 * H * (arN(a / (W * 0.6), s / H, sd + 8) - 0.5), gx = Math.floor(wa / W); let b = 9, b2 = 9, cxB = 0, cyB = 0;
    for (let i = -1; i <= 1; i++) { const cx = gx + i, off = hash2(cx, 3, sd) * H, gy = Math.floor((ws + off) / H); for (let j = -1; j <= 1; j++) { const cy = gy + j, u = (wa - (cx + 0.5 + 0.5 * (hash2(cx, cy, sd) - 0.5)) * W) / W, v = (ws - (cy + 0.5 + 0.6 * (hash2(cx, cy, sd + 1) - 0.5)) * H + off) / H, au = Math.abs(u), av = Math.abs(v), d = 0.6 * Math.max(au * 1.02, av) + 0.4 * Math.sqrt(u * u + v * v); if (d < b) { b2 = b; b = d; cxB = cx; cyB = cy; pu = u; pv = v; } else if (d < b2) b2 = d; } }
    pi = hash2(cxB, cyB, sd + 2); pj = hash2(cxB, cyB, sd + 3); pc = clamp(1 - (b2 - b) / 0.13, 0, 1);
  } void PX;
  // a limb along P. o.W, o.H how big its plates are · o.v lighter or darker · o.haze 0..1 how far off it is · o.tw how much the bark winds round it · o.seed
  function limb(c, P, o = {}) {
    const C = curve(P), sd = o.seed || 1, n = C.length, haze = o.haze || 0, G = 8; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of C) { x0 = Math.min(x0, q[0] - q[2] * 1.15); x1 = Math.max(x1, q[0] + q[2] * 1.15); y0 = Math.min(y0, q[1] - q[2] * 1.15); y1 = Math.max(y1, q[1] + q[2] * 1.15); }
    x0 = Math.max(-8, Math.floor(x0)); x1 = Math.min(AW + 7, Math.ceil(x1)); y0 = Math.max(-8, Math.floor(y0)); y1 = Math.min(AH + 7, Math.ceil(y1));
    for (let gy = y0; gy <= y1; gy += G) for (let gx = x0; gx <= x1; gx += G) {          // (square by square: which part of the line is nearest here)
      let b0 = 1e9, i0 = 0; const mx = gx + G / 2, my = gy + G / 2; for (let i = 0; i < n; i += 3) { const q = C[i], a = mx - q[0], e = my - q[1], d = (a * a + e * e) / (q[2] * q[2]); if (d < b0) { b0 = d; i0 = i; } } if (Math.sqrt(b0) - 6 / C[i0][2] > 1.25) continue; const m0 = Math.max(0, i0 - 8), m1 = Math.min(n - 1, i0 + 8);
      for (let y = gy; y < gy + G && y <= y1; y++) for (let x = gx; x < gx + G && x <= x1; x++) {
        let b = 1e9, bi = i0; for (let i = m0; i <= m1; i++) { const q = C[i], a = x - q[0], e = y - q[1], d = (a * a + e * e) / (q[2] * q[2]); if (d < b) { b = d; bi = i; } } if (b > 1.5) continue;
        const q = C[bi], r = q[2], nx = -q[4], ny = q[3], u = ((x - q[0]) * nx + (y - q[1]) * ny) / r, along = (x - q[0]) * q[3] + (y - q[1]) * q[4]; if ((bi === 0 || bi === n - 1) && Math.abs(along) > 3 + r * 0.5) continue;
        const S = q[5] + along, edge = 1 + (r > 5 ? 0.18 : 0.04) * (arN(S / (4 + r * 0.16), u > 0 ? 3 : 8, sd + 5) - 0.5); if (Math.abs(u) > edge) continue; const e = clamp(u / edge, -1, 1), W = Math.min(o.W || 11, 3 + r * 0.55), aa = Math.asin(e) * r; plate(aa + S * (o.tw || 0), S, W, o.H || W * 2.7, sd);
        const f = 0.55, A = e + f * ((pi - 0.5) * 1.1 + pu * 0.7), B = f * ((pj - 0.5) * 0.8 + pv * 0.5), X = A * nx + B * q[3], Y = A * ny + B * q[4], Z = Math.sqrt(Math.max(0, 1 - e * e)) + 0.15, l = 1 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1); toSun(x, y);
        const sun = Math.max(0, (X * lx + Y * ly) * 0.95 + Z * 0.12) * l * (0.62 + 0.75 * gl), sky = (Math.max(0, -Y) * 0.55 + Z * 0.3) * l + 0.12, gr = arN(aa / 1.5, S / 9, sd + 6) - 0.5, v0 = o.v || 0;
        if (haze) c.put(x, y, arPick(SKY, lerp(sun > 0.5 ? 4.6 : 2.2, 4.6, haze * 0.6) + 1.6 * sun - pc * 0.9 + gr * 0.8 + v0, x, y)); else if (sun > 0.4 + 0.1 * (pi - 0.5)) c.put(x, y, arPick(BW, 1.5 + 6.2 * (sun - 0.18) + gr * 1.3 - pc * 2.9 + v0, x, y)); else c.put(x, y, arPick(BC, 0.6 + 4.2 * sky * (0.75 + 0.5 * pj) + gr * 1.1 - pc * 1.9 + v0, x, y));
      }
    }
    return C;
  }
  // thin wood: a line with a light side, and more of it out of the sides (o.kids). o.out: every end is put in there
  function twig(c, x, y, a, len, w, sd, o = {}, dp = 0) {
    let X = x, Y = y, A = a; const n = Math.ceil(len), a1 = a + (hash2(sd, 2, 71) - 0.5) * 0.9; for (let i = 0; i < n; i++) {
      const u = i / n, ww = Math.max(0.5, w * (1 - u * 0.8)); A += (a1 - A) * 0.05 + (arN(i / 5, sd, 71) - 0.5) * 0.2; X += Math.cos(A); Y += Math.sin(A); toSun(X, Y); const s0 = -Math.sin(A) * lx + Math.cos(A) * ly > 0 ? 1 : -1; for (let j = -Math.floor(ww); j <= Math.floor(ww); j++) c.put(X - Math.sin(A) * j, Y + Math.cos(A) * j, j * s0 > 0 || (ww < 1.5 && gl > 0.62) ? BW[ww < 1.5 ? 3 : 5] : BC[1]);
      if (dp < 3 && i > 3 && i % Math.max(4, Math.round(7 - dp)) === 0 && hash2(i, sd, 73) < (o.kids ?? 0.7)) { const s = hash2(i, sd, 74) < 0.5 ? -1 : 1; twig(c, X, Y, A + s * (0.45 + 0.5 * hash2(i, sd, 75)), len * (1 - u * 0.6) * (0.3 + 0.24 * hash2(i, sd, 76)), Math.max(0.5, ww * 0.55), sd * 31 + i, o, dp + 1); }
    }
    if (o.out) o.out.push([X, Y, A]);
  }

  // ---------------------------------------------------------------- flowers
  // a round bunch of them: petals 3 px across, each a flat dab with a tilt of its own, so it's never a smooth ball. v how light
  function puff(c, cx, cy, r, v, sd, far) {
    toSun(cx, cy); const R = far ? BF : BL, W = far ? 2.4 : 3.1, k = Math.ceil(r * 1.2), x0 = Math.round(cx) - k, y0 = Math.round(cy) - k, gx0 = Math.floor(x0 / W) - 1, gy0 = Math.floor(y0 / W) - 1, nx = Math.ceil(k * 2 / W) + 4, ny = nx, Q = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {          // (each petal's light once)
      const gx = gx0 + i, gy = gy0 + j, px = (gx + 0.5 + 0.8 * (hash2(gx, gy, sd) - 0.5)) * W, py = (gy + 0.5 + 0.8 * (hash2(gx, gy, sd + 1) - 0.5)) * W, id = hash2(gx, gy, sd + 2), u = (px - cx) / r, w = (py - cy) / r, d = Math.sqrt(u * u + w * w); Q.push(px, py, d > 0.86 + 0.24 * id ? -99 : v + (far ? 1.2 : 1.5) + (far ? 3.0 : 4.4) * Math.pow(Math.max(0, u * lx + w * ly) * 0.95 + Math.sqrt(Math.max(0, 1 - d * d)) * 0.26, 1.25) * (0.7 + 0.7 * gl) + (id - 0.5) * 1.5 - (w < -0.5 ? 0.5 : 0)); }
    const X1 = Math.min(AW + 8, x0 + k * 2), Y1 = Math.min(AH + 8, y0 + k * 2); for (let Y = Math.max(c.hang ? -99 : -8, y0); Y <= Y1; Y++) for (let X = Math.max(c.hang ? -99 : -8, x0); X <= X1; X++) { const gi = Math.floor(X / W) - gx0, gj = Math.floor(Y / W) - gy0; let b = 1e9, bi = 0; for (let j = gj - 1; j <= gj + 1; j++) for (let i = gi - 1; i <= gi + 1; i++) { const n = (j * nx + i) * 3, a = X - Q[n], e = Y - Q[n + 1], d = a * a + e * e; if (d < b) { b = d; bi = n; } } const t = Q[bi + 2]; if (!(t > -50)) continue; const e = (X - Q[bi]) * lx + (Y - Q[bi + 1]) * ly; c.put(X, Y, arPick(R, t + (e > 0.7 ? 0.7 : e < -0.9 ? -0.8 : 0), X, Y)); }
  }

  // ---------------------------------------------------------------- where everything is
  const TRUNK = [[626, 380, 104], [617, 318, 84], [612, 276, 74], [606, 232, 70], [597, 180, 67], [582, 126, 64], [562, 70, 60], [540, 8, 54], [524, -50, 50]];
  const LIMB_A = [[600, 152, 38], [548, 118, 32], [486, 98, 27], [414, 89, 22.5], [342, 93, 17], [270, 84, 13.5], [200, 92, 9.6], [130, 82, 6.4], [70, 92, 4], [10, 84, 2.4]], LIMB_B = [[590, 84, 42], [530, 38, 36], [452, 10, 30], [370, -8, 24], [280, -24, 18]], LIMB_C = [[584, 184, 22], [536, 163, 17], [488, 153, 13.5], [440, 154, 10.5], [394, 147, 8], [350, 150, 5.6], [312, 146, 3.8], [280, 150, 2.4]], LIMB_D = [[610, 140, 34], [652, 104, 30], [690, 60, 26]];
  const ROOT_A = [[604, 262, 34], [560, 246, 25], [512, 232, 20], [462, 227, 16], [416, 215, 13.5], [366, 214, 10.5], [322, 207, 7.6], [286, 209, 5], [258, 216, 2.6]], ROOT_B = [[650, 296, 34], [596, 326, 24], [540, 339, 18], [484, 350, 13], [430, 366, 8]], ROOT_C = [[566, 300, 15], [530, 292, 9.5], [500, 283, 7.6], [476, 282, 6.4], [458, 288, 4], [446, 293, 2]], ROOT_D = [[640, 252, 26], [560, 222, 15], [520, 210, 10], [486, 206, 7], [452, 199, 4.4], [428, 203, 2.4]];
  // the long branch: its far edge and its near edge at x
  const line = P => x => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = smooth(clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); return lerp(a[1], b[1], k); }, far0 = line([[-20, 262], [60, 256], [120, 247], [180, 238], [240, 234], [310, 238], [390, 244], [460, 246], [530, 238], [600, 214], [660, 196]]), near0 = line([[-20, 306], [60, 314], [120, 328], [180, 342], [240, 346], [310, 342], [390, 334], [460, 330], [530, 334], [600, 350], [660, 372]]);
  const KNOT = [[118, 292, 13, 5], [398, 270, 11, 3.6], [292, 322, 15, 5.4]];
  function boughTop(c) {
    for (let x = -8; x < AW + 8; x++) { const a = far0(x) + 5 * (arN(x / 17, 1, 91) - 0.5) + 7 * (arN(x / 47, 2, 91) - 0.5), b = near0(x) + 5 * (arN(x / 15, 3, 91) - 0.5) + 9 * (arN(x / 52, 4, 91) - 0.5); for (let y = Math.round(a); y < Math.min(AH + 8, b + 17); y++) {
      const k = (y - a) / (b - a), g = Math.log(y - 150) * 118 + 9 * Math.sin(x / 62) + 4 * Math.sin(x / 23 + 1), gr = arN(x / 15, g / 1.3, 93) - 0.5; let n = 0, hole = 0; for (const [kx, ky, kr, kh] of KNOT) { const e = Math.hypot((x - kx) / kr, (y - ky) / kh); if (e < 1) hole = 1 - e; n += 9 * Math.exp(-Math.pow(e / 1.7, 2)) * (y > ky ? 1 : -1); }
      plate(g + n, x + (g - 560) * 0.4, 6.2, 74, 92); if (k > 1) { const q = (y - b) / 17; c.put(x, y, arPick(BC, 1.7 - 1.8 * q + 1.1 * gr + (pi - 0.5) * 0.8 - pc, x, y)); continue; }          // (its side, turning under)
      // three or four thick ridges run along it and wind a little. The light comes in low from behind: the far side of each has it, the near side's blue
      toSun(x, y); const rg = Math.sin((g + n + x * 0.05) / 4.9), tl = (pi - 0.5) * 0.9, w = pu < -0.24 ? 0.3 : pu > 0.26 ? -0.25 : 0, end = clamp((x - 460) / 150, 0, 1), s = 0.2 + 0.62 * gl + 0.3 * Math.exp(-Math.pow((x - SX) / 170, 2)) - 0.36 * rg + tl * 0.4 + w - 0.4 * k - 0.5 * end + (y - a < 2.4 ? 0.7 : 0);
      if (hole > 0.12) { c.put(x, y, arPick(BC, 0.2 + (y > KNOT[0][1] ? 0 : 0) + gr, x, y)); continue; } if (s > 0.56) c.put(x, y, arPick(BW, 1.5 + 4.2 * (s - 0.34) + gr * 1.5 - pc * 2.4 + (hole ? 1 : 0), x, y)); else c.put(x, y, arPick(BC, 2.0 - rg * 0.9 + tl + w * 1.6 + gr * 1.5 - pc * 1.7 - 0.8 * k - end * 0.5, x, y));
    } }
    for (let i = 0; i < 900; i++) { const H = k => hash2(i, k, 87), x = Math.round(-8 + 600 * H(1)), k = Math.pow(H(2), 1.5), y = Math.round(lerp(far0(x) + 3, near0(x) - 3, k)); if (arN2(x / 24, y / 7, 88) < 0.52 + 0.16 * H(3)) continue; const v = 4.2 + 2.4 * H(4) + sunNear(x, y) * 1.4 - 1.4 * k; c.put(x, y, BL[clamp(Math.round(v), 2, 8)]); if (H(5) > 0.4) c.put(x + 1, y, BL[clamp(Math.round(v - 0.8), 2, 8)]); }          // (what has come down on it already)
  }
  // the clouds underfoot: big soft heaps one behind the other, each with a row of round ones along its top. [x, y, rx, ry, seed, p]
  const HEAPS = (() => { const L = []; let y = 196, r = 0; while (y < 392) { const p = clamp((y - 183) / 105, 0.07, 2), gap = 92 * p, n = Math.ceil(680 / gap); for (let i = -1; i <= n; i++) { const H = k => hash2(i, r * 17 + k, 94), big = 0.62 + 0.9 * H(3) * H(3); L.push([-14 + (i + (r & 1) * 0.5 + 0.7 * (H(1) - 0.5)) * gap, y + 11 * p * (H(2) - 0.5), 74 * p * big, 23 * Math.pow(p, 0.9) * (0.62 + 0.6 * big * 0.7), r * 100 + i, p]); } y += 12.5 * Math.pow(p, 0.9) + 0.6; r++; } return L.sort((a, b) => a[1] - b[1]); })();
  function dome(cx, cy, rx, ry, v, sd, f, y1) { toSun(cx, cy); const kx = Math.ceil(rx), ky = Math.ceil(ry), sx = lx, x0 = Math.max(-8, Math.round(cx - kx)), xe = Math.min(AW + 7, Math.round(cx + kx)), s = sd % 89; for (let y = Math.round(cy - ky); y <= Math.min(AH + 7, cy + ky * y1); y++) for (let x = x0; x <= xe; x++) { const u = (x - cx) / rx, w = (y - cy) / ry, d = u * u + w * w; if (d > 1 || (d > 0.8 && d > 1 - 0.2 * arN(Math.atan2(w, u) * 2.4 + 7, s, 95))) continue; f(x, y, v + 3.4 * Math.pow(Math.max(0, -w * 0.86 + u * sx * 0.34), 1.7) - 0.55 * Math.max(0, w)); } }
  const glowAt = (x, y) => 2.3 * Math.exp(-Math.pow((x - SX) / 175, 2)) * Math.exp(-(y - 196) / 46) + 0.9 * Math.exp(-Math.pow((x - SX) / 230, 2)) - 1.5 * clamp((x - 430) / 210, 0, 1) - 0.5 * clamp((90 - x) / 100, 0, 1) - 0.5 * clamp((y - 300) / 70, 0, 1);
  // c the bank, b the same in flower: petals lying the way each heap goes
  const petal = (b, px, py, t, W) => { const V = W * 0.7, gx = Math.floor(px / W), gy = Math.floor(py / V); let m = 1e9, id = 0, qx = 0, qy = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = (gx + i + 0.5 + 0.85 * (hash2(gx + i, gy + j, 97) - 0.5)) * W, Y = (gy + j + 0.5 + 0.85 * (hash2(gx + i, gy + j, 96) - 0.5)) * V, d = (px - X) * (px - X) + (py - Y) * (py - Y) * 2; if (d < m) { m = d; id = hash2(gx + i, gy + j, 95); qx = X; qy = Y; } } toSun(px, py); const e = (px - qx) * lx + (py - qy) * ly * 1.4; b.put(px, py, arPick(BL, t * 1.05 - 1.15 + (id - 0.5) * 1.9 + (e > 0.5 ? 0.7 : e < -0.8 ? -0.9 : 0), px, py)); };
  const heap = (x, y, rx, ry, sd, v, n, f, k = 1) => { dome(x, y, rx, ry, v, sd, f, 0.9); for (let i = 0; i < n; i++) { const H = j => hash2(i, sd, 99 + j), a = -Math.PI * (0.06 + 0.88 * (i + 0.5) / n + 0.07 * (H(1) - 0.5)), q = ry * (0.4 + 0.34 * H(2)) * k; dome(x + Math.cos(a) * (rx - q * 0.7), y + Math.sin(a) * (ry - q * 0.5), q * (1.7 + 0.6 * H(4)), q, v + 0.45 + 0.5 * (H(3) - 0.5), sd + i * 3, f, 0.55); } };
  const wide = p => (p < 0.3 ? 2 : p < 0.7 ? 3 : 4);
  function bank(c, b) {
    for (const [x, y, rx, ry, sd, p] of HEAPS) {
      const v = 2.7 + glowAt(x, y) + 0.9 * (arN2(x / 90, y / 24, 96) - 0.5) + 0.3 * (hash2(sd, 5, 96) - 0.5), n = Math.round(5 + 3 * hash2(sd, 6, 96)), W = wide(p); heap(x, y, rx, ry, sd, v, n, (px, py, t) => { c.put(px, py, arPick(CL, t, px, py)); petal(b, px, py, t, W); });
      if (p > 0.3) for (let i = 0; i < 5; i++) { const H = j => hash2(i, sd, 80 + j), a = -Math.PI * (0.1 + 0.8 * H(1)); puff(b, x + Math.cos(a) * rx * 0.9, y + Math.sin(a) * ry * 0.86, (3.4 + 4 * H(2)) * Math.min(1, p), v * 0.5 - 0.7, sd * 5 + i, false); }          // (bunches standing up out of it)
    }
  }
  // where a root goes into the bank there's cloud heaped up against it
  const DIVE = [[620, 262, 40, 9], [560, 274, 44, 12], [524, 256, 30, 9], [490, 247, 26, 8], [436, 238, 22, 7], [396, 232, 20, 7], [346, 224, 18, 6], [300, 217, 16, 5], [262, 221, 14, 5], [604, 306, 60, 16], [544, 304, 34, 10], [506, 297, 22, 7], [452, 297, 18, 6], [630, 350, 64, 18], [562, 358, 50, 13], [484, 366, 44, 12], [470, 210, 20, 5], [430, 208, 16, 4]];
  const dive = (c, b) => { for (const [x, y, rx, ry] of DIVE) { const v = 2.6 + glowAt(x, y), W = wide((y - 183) / 105), f = (px, py, t) => { c.put(px, py, arPick(CL, t, px, py)); petal(b, px, py, t, W); }; dome(x, y, rx, ry, v, x + y, f, 0.9); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.06 + 0.88 * (i + 0.5) / 7), q = ry * (0.5 + 0.3 * hash2(i, x, 89)); dome(x + Math.cos(a) * (rx - q), y + Math.sin(a) * (ry - q * 0.4), q * 1.7, q, v + 0.5, x + i, f, 0.6); } } };

  // ---------------------------------------------------------------- the sky
  function sky(c) {
    for (let y = -8; y < 204; y++) for (let x = -8; x < AW + 8; x++) { const k = clamp((y + 8) / 200, 0, 1), d = Math.hypot((x - SX) * 0.62, (y - SY) * 1.25), a = Math.atan2(SY - y, x - SX), ray = 0.55 * (arN(a * 5.2 + 3, 1, 81) - 0.45) * Math.exp(-d / 130) * clamp(d / 40, 0, 1); c.put(x, y, arPick(SKY, 0.1 + 6.2 * Math.pow(k, 1.55) + 3.1 * Math.exp(-d / 62) + ray * 2.2 + 0.7 * (arN2(x / 130, y / 26, 82) - 0.5), x, y)); }
    for (let i = 0; i < 150; i++) { const H = k => hash2(i, k, 83), x = Math.round(-8 + 656 * H(1)), y = Math.round(126 * Math.pow(H(2), 1.3)) - 6; c.put(x, y, SKY[H(3) > 0.86 ? 8 : H(3) > 0.5 ? 5 : 4]); }
    // long thin clouds, lit from underneath
    for (const [cx, cy, w, h, sd] of [[190, 158, 150, 5, 51], [420, 171, 120, 4, 52], [96, 172, 120, 4, 53], [322, 148, 90, 3.4, 54], [520, 184, 110, 4, 55], [30, 140, 90, 5, 56], [250, 176, 90, 2.4, 57], [380, 132, 80, 3, 58]]) for (let x = Math.round(cx - w); x <= cx + w; x++) { const e = 1 - Math.abs(x - cx) / w, t = h * Math.pow(e, 0.55) * (0.35 + 0.9 * arN(x / 19, 1, sd)), y = cy + 2.4 * Math.sin(x / 44 + sd); if (x < -8 || x >= AW + 8) continue; for (let j = -Math.round(t); j <= t * 0.6; j++) { const g = sunNear(x, y + j); c.put(x, y + j, arPick(SKY, (j > t * 0.6 - 1.6 ? 6.2 + 3 * g : 3.4 + 1.4 * g) + 0.7 * (arN(x / 7, j, sd) - 0.5), x, y + j)); } }
  }
  // big heaped clouds a long way off, pink on the side of the sun, blue on the other
  function tower(c, L, v, hazy = 0) { for (const [cx, cy, r, sd] of L) { toSun(cx, cy); const sx = lx, sy = ly, g = gl, kids = [[0, 0, 1]]; for (let i = 0; i < 11; i++) { const H = k => hash2(i, sd, 84 + k), a = TAU * (i / 11 + 0.1 * H(1)); kids.push([Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.64, 0.24 + 0.3 * H(2)]); } for (const [dx, dy, s] of kids) { const q = r * s, X = cx + dx, Y = cy + dy; for (let y = Math.ceil(Y - q); y <= Y + q; y++) for (let x = Math.ceil(X - q); x <= X + q; x++) { const u = (x - X) / q, w = (y - Y) / q, d = u * u + w * w; if (d > 1 || x < -8 || x >= AW + 8) continue; const z = Math.sqrt(1 - d), l = Math.max(0, u * sx * 0.9 + w * (sy * 0.3 - 0.35) + z * 0.2); c.put(x, y, arPick(CL, v + 2.1 - hazy + 4.2 * Math.pow(l, 1.3) * (0.6 + 0.6 * g) - (w > 0.2 ? 0.8 * w : 0), x, y)); } } } }
  const heapUp = (x, y, w, h, n, sd) => { const L = []; for (let i = 0; i < n; i++) { const H = k => hash2(i, k, sd), a = (H(1) - 0.5) * 2, t = Math.pow(1 - Math.abs(a), 0.7); L.push([x + a * w, y - h * t * H(2) * 0.95, (6 + 11 * H(3)) * (0.6 + 0.5 * t), sd * 7 + i]); } return L.sort((p, q) => p[1] - q[1]); };
  function farClouds(c) { tower(c, heapUp(70, 186, 92, 62, 40, 61), 0.1); tower(c, heapUp(-10, 190, 70, 34, 18, 62), -0.3); tower(c, heapUp(196, 190, 60, 18, 18, 63), 0.6, 0.2); tower(c, heapUp(420, 190, 74, 26, 22, 64), 0.4, 0.2); tower(c, heapUp(520, 192, 60, 38, 22, 65), -0.2); }
  // far down: the tops of clouds, and between them the land, blue, with a river that still has the light on it
  function below(c) {
    for (let y = CHF.hz; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) { const k = (y - CHF.hz) / 60, g = Math.exp(-Math.pow((x - SX) / 190, 2)), riv = Math.abs(x - (300 + 40 * Math.sin(y / 9) + (y - 188) * 1.4)) < 1.2 + k * 2.4; c.put(x, y, arPick(SKY, (riv ? 5.4 + 2 * g : 1.9 + 3.6 * Math.exp(-k * 2.6) + 1.5 * g * Math.exp(-k) + 1.4 * (arN2(x / (14 + 22 * k), y / (3 + 5 * k), 66) - 0.5)) - (k > 1.6 ? 0.6 : 0), x, y)); }
    const L = []; for (let i = 0; i < 150; i++) { const H = k => hash2(i, k, 67), k = Math.pow((i + H(1)) / 150, 1.7), y = CHF.hz + 3 + 180 * k, s = 1.8 + 15 * Math.pow(k, 0.9), x = -30 + 700 * H(2), n = 4 + Math.floor(5 * H(3)); for (let j = 0; j < n; j++) { const e = (j + 0.5) / n * 2 - 1; L.push([x + e * s * n * 1.05, y + s * 0.5 * (hash2(i, j, 70) - 0.5), s * (0.7 + 0.8 * (1 - Math.abs(e)) * (0.6 + 0.6 * hash2(i, j, 71))), i * 9 + j, y]); } }
    L.sort((a, b) => a[4] - b[4] || a[1] - b[1]); for (const [x, y, s, sd] of L) heap(x, y, s * 1.9, s * 0.8, sd, 1.9 + glowAt(x, y) * 0.95, 4, (px, py, t) => { if (py > CHF.hz) c.put(px, py, arPick(CL, t, px, py)); });
  }

  // ---------------------------------------------------------------- the crown: bunches of flowers, [x, y, r, v, seed, far, bunch, order]
  const CROWN = (() => {
    const L = [], low = line([[-20, 150], [30, 146], [84, 134], [140, 126], [200, 122], [262, 114], [322, 118], [384, 112], [440, 118], [500, 124], [566, 116], [640, 134]]), A = curve(LIMB_A, 6); let i = 0; for (let y = -14; y < 160; y += 11) for (let x = -14 + (i++ % 2) * 8; x < 664; x += 16) {
      const H = k => hash2(x, y, 101 + k), X = x + 13 * (H(1) - 0.5), Y = y + 10 * (H(2) - 0.5), b = low(X) + 26 * (arN(X / 34, 3, 102) - 0.5) + 9 * (arN(X / 9, 4, 102) - 0.5); if (Y > b) continue; let d = 1e9, r = 0; for (const q of A) { const e = Math.hypot(X - q[0], Y - q[1]); if (e - q[2] < d) { d = e - q[2]; r = q[2]; } }
      if (d < 3 && r > 4 && arN2(X / 46 + 3, 1, 103) > 0.4) continue; if (arN2(X / 40, Y / 24, 104) > 0.66 && Y < b - 12) continue;          // (the limb shows here and there, and so does the sky)
      const s = lerp(0.62, 1.12, clamp(X / 560, 0, 1)); L.push([X, Y, (8.5 + 5 * H(3)) * s, 1.0 + 0.7 * (H(4) - 0.5) - 2.5 * Math.pow(clamp((b - Y) / 110, 0, 1), 0.8) + 2.2 * (arN2(X / 58 + 5, Y / 38, 106) - 0.5), Math.round(x * 7 + y * 13), false, 0, Y]);
    }
    for (const q of curve(LIMB_C, 9)) for (let j = 0; j < 2; j++) { const H = k => hash2(Math.round(q[0]), j, 105 + k); if (H(1) < 0.2 || q[0] > 516) continue; L.push([q[0] + 14 * (H(2) - 0.5), q[1] + (H(3) < 0.62 ? -1 : 1) * (q[2] + 1 + 8 * H(4)), 5.5 + 3.5 * H(5), 0.3 + 0.8 * (H(6) - 0.5), Math.round(q[0] * 5 + j), true, 1, q[1]]); }
    // twenty bunches, from the trunk outward
    const key = q => (q[5] ? 700 - q[0] : (640 - q[0]) + q[1] * 0.5); L.sort((a, b) => key(a) - key(b)); L.forEach((q, i) => { q[6] = Math.min(CHF.n - 1, Math.floor(i / L.length * CHF.n)); }); return L;
  })();
  const drawBunch = (c, L, keep = 1) => { L.slice().sort((a, b) => a[7] - b[7]).forEach(([x, y, r, v, sd, far]) => { toSun(x, y); const qx = lx, qy = ly, n = Math.round(r * (far ? 0.7 : 0.95)); if (keep >= 1) puff(c, x, y, r * 0.62, v - 0.9, sd, far); for (let i = 0; i < n; i++) { const H = k => hash2(i, sd, 110 + k); if (H(5) > keep) continue; const a = TAU * H(1), d = r * 0.82 * Math.sqrt(H(2)); puff(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86, r * (0.24 + 0.2 * H(3)), v + 0.5 * (H(4) - 0.5) + (Math.cos(a) * qx + Math.sin(a) * qy) * d / r * 1.7, sd + i, far); } }); };
  const EARLY = CROWN.filter(q => arN2(q[0] / 30, q[1] / 18, 111) > 0.5);          // (which of them are open before he does anything)

  // ---------------------------------------------------------------- what hangs down: long thin twigs, flowers all along them
  const HANG = [[36, 118, 46], [92, 108, 40], [168, 104, 44], [236, 96, 38], [372, 100, 36], [432, 104, 42], [498, 118, 40]];
  function hang([, , len], sd, full) { const c = arPaint(64, 74, 32, 4); c.hang = true; for (let i = 0; i < 6; i++) { const H = k => hash2(i, sd, 120 + k), P = []; let X = (H(1) - 0.5) * 34, Y = -2 + 4 * H(2), a = Math.PI / 2 + (H(3) - 0.5) * 0.7; const n = Math.round(len * (0.5 + 0.55 * H(4))); for (let j = 0; j < n; j++) { a += (Math.PI / 2 - a) * 0.05 + (arN(j / 7, i, sd) - 0.5) * 0.16; X += Math.cos(a) * 0.9; Y += Math.sin(a) * 0.9; c.put(X, Y, BC[j < 6 ? 2 : 1]); P.push([X, Y]); } P.forEach(([x, y], j) => { const h = hash2(j, i * 7 + sd, 121); if (h > (full ? 0.42 : 0.1) || j < 3) return; const e = 1 - j / P.length; if (full) puff(c, x + 5 * (hash2(j, i, 122) - 0.5), y, 2 + 2 * hash2(j, i, 123), 0.8 + 1.1 * (1 - e), sd + j, false); else c.put(x + (h > 0.05 ? 1 : -1), y, BL[4 + (h > 0.05 ? 1 : 0)]); }); } return c.done(); }

  // ---------------------------------------------------------------- put together. What both places have is painted once (LY) and laid down in each
  const LY = {}, page = () => arPaint(AW + 16, AH + 16, 8, 8), layer = (n, f) => { if (!LY[n]) { const c = page(); f(c); LY[n] = c.P; } return LY[n]; }, lay = (c, P) => { const Q = c.P; for (let i = 0; i < P.length; i++) if (P[i] >>> 24) Q[i] = P[i]; };
  const cut = (P, x, y, w, h, keep = 1) => { const c = arPaint(w, h), Q = c.P; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i + 8, Y = y + j + 8; if (X < 0 || Y < 0 || X >= AW + 16 || Y >= AH + 16) continue; const p = P[Y * (AW + 16) + X]; if (!(p >>> 24) || (keep < 1 && hash2(X >> 1, (Y / 1.6) | 0, 98) > keep)) continue; Q[j * w + i] = p; } return c.done(); };
  const trunk = () => layer('trunk', c => limb(c, TRUNK, { seed: 1, W: 15, H: 46, tw: 0.16 })), low = () => layer('low', c => { limb(c, ROOT_D, { seed: 15, v: -0.3 }); limb(c, ROOT_A, { seed: 11, tw: 0.2 }); { const T = trunk(), n = (AW + 16) * 197; for (let i = n; i < T.length; i++) if (T[i] >>> 24) c.P[i] = T[i]; } limb(c, ROOT_B, { seed: 12, tw: -0.2, v: -0.5 }); limb(c, ROOT_C, { seed: 13 }); });
  const tree = () => layer('tree', c => {
    limb(c, LIMB_C, { seed: 3, haze: 0.5 }); limb(c, LIMB_B, { seed: 4, v: -0.5, W: 12 }); limb(c, LIMB_D, { seed: 5, v: -0.6 }); const A = curve(LIMB_A, 14) ; for (let i = 0; i < 52; i++) { const H = k => hash2(i, k, 130), q = A[Math.floor((i + H(1)) / 52 * A.length)]; if (!q) continue; const s = (i & 1) === (H(2) < 0.75 ? 1 : 0) ? 1 : -1, a = Math.atan2(q[4], q[3]) + s * (0.55 + 0.6 * H(3)); twig(c, q[0], q[1], a, 34 + 34 * H(4), Math.max(0.9, q[2] * 0.15), i * 13 + 5); }
    lay(c, trunk()); limb(c, LIMB_A, { seed: 2, W: 10, tw: 0.24 });
  });
  function paint(ST, up) {
    const c = fieldCanvas(), Z = fieldCanvas(); lay(c, layer('sky', q => { sky(q); farClouds(q); below(q); })); lay(c, tree()); const bough = layer('bough', q => { for (const [P, sd] of [[[[150, 256, 11], [104, 238, 8.5], [58, 233, 6], [16, 219, 4], [-20, 214, 2.6]], 21], [[[176, 334, 12], [120, 346, 9], [66, 366, 6.5], [30, 384, 5]], 22]]) { limb(q, P, { seed: sd, W: 7 }); const C = curve(P, 11); C.forEach((e, i) => { if (i > 1 && i % 2) twig(q, e[0], e[1], Math.atan2(e[4], e[3]) + (i & 2 ? 0.8 : -0.8), 12 + 14 * hash2(i, sd, 24), 1.1, sd * 40 + i); }); } boughTop(q); lay(q, low()); }); let parts = null;
    if (!up) {
      const flower = page(); { const q = page(), w = low(); bank(q, flower); lay(q, w); for (let i = 0; i < w.length; i++) if (w[i] >>> 24) flower.P[i] = 0; dive(q, flower); lay(c, q.P); } drawBunch(c, EARLY, 0.86);
      const fl = []; for (let i = 0; i < CHF.n; i++) { const L = CROWN.filter(q => q[6] === i), P = page(); drawBunch(P, L); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y, r] of L) { x0 = Math.min(x0, x - r * 1.5); x1 = Math.max(x1, x + r * 1.5); y0 = Math.min(y0, y - r * 1.5); y1 = Math.max(y1, y + r * 1.5); } x0 = Math.max(-8, Math.floor(x0)); y0 = Math.max(-8, Math.floor(y0)); x1 = Math.min(AW + 8, Math.ceil(x1)); y1 = Math.ceil(y1); fl.push({ x: x0, y: y0, cx: L.reduce((s, q) => s + q[0], 0) / L.length, cy: L.reduce((s, q) => s + q[1], 0) / L.length, c: [1, 0.5, 0.18].map(k => cut(P.P, x0, y0, x1 - x0, y1 - y0, k)) }); }
      parts = { bough: cut(bough, -8, CHF.fy, 656, 184), floor: [1, 0.76, 0.52, 0.3, 0.13].map(k => cut(flower.P, -8, CHF.hz, 656, AH + 8 - CHF.hz, k)), fl, hang: HANG.map((h, i) => ({ x: h[0], y: h[1], full: hang(h, 140 + i, true), bare: hang(h, 140 + i, false) })), trunk: { x: 500, y: 120, c: cut(trunk(), 500, 120, 148, 248) } };
    }
    ST.bg = c.done(); ST.front = Z.done(); return parts;
  }
  FIELDS.archerry = { name: 'The Tree Above the Clouds', sun: { x: SX, y: SY }, sunCol: [255, 176, 150], amb: [1, 1, 1], lights: [], paint(ST) { this.parts = paint(ST, false); } };
  FIELDS.archerryup = { name: 'One Long Branch', sun: { x: SX, y: SY }, sunCol: [255, 168, 150], amb: [1, 1, 1], lights: [], paint(ST) { paint(ST, true); } };
}
