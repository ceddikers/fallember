'use strict';
// THE GIANT'S HANDS: their bodies (area 3 act 2's boss, plan 54 section 2; look B, "the Taken", picked 2026-12-19).
// Made of old armour: helmets for knuckles, swords for claws. Only a look: the story doesn't say it is made of people. Moves: hands-moves.js. Effects: hands-fx.js.
//
// Two units. handR, the right hand, is on the floor and strikes. handL, the left, hangs in the sky and writes; its little finger is a stump.
//
// HOW A HAND IS POSED. A pose says where the palm (mx, my) and the wrist (wx, wy) are, how far the hand is turned (rot) and fanned out (fan), and
// for each finger where its point is (x0, y0 .. x3, y3, and xt, yt the thumb) and which way its claw points (c0 .. c3, ct; 90 is straight down).
// The joints between follow by themselves (hndReach). All of it is in stage px from the unit's feet, as it is seen: minus x is toward the party.
// HOW IT IS DRAWN. Every bone is a solid piece with its own depth. What is on a piece (plates, rivets, dents, embers) is worked out once
// (hndSkin); each frame only turns it and lights it, so both hands can move on every frame.

const hndHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function hndHash(a, b, s) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function hndNoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), a = hndHash(xi, yi, s), b = hndHash(xi + 1, yi, s), c = hndHash(xi, yi + 1, s), d = hndHash(xi + 1, yi + 1, s); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; }

// ---------------------------------------------------------------- colours
const HND_RAMPS = {
  iron: ['#07070b', '#101118', '#1b1d28', '#2b2e3c', '#434859', '#6a7184', '#a3abb8', '#e6ecf0'], rust: ['#0c0707', '#1a0f0d', '#2d1914', '#48281c', '#6a3c26', '#935a38', '#c08a5c', '#ecc898'],
  brz: ['#0b0907', '#19140d', '#2c2314', '#483a1e', '#6b572c', '#957c42', '#c6ac68', '#f4e2a8'], red: ['#0c0508', '#1c090f', '#330e18', '#541622', '#7c2430', '#a84044', '#d07870', '#f4c0ac'],
  blue: ['#06080e', '#0c111d', '#151e32', '#22304c', '#34496c', '#50698e', '#8098b4', '#c8d8e4'], fire: ['#3a1208', '#7a2408', '#a83a0c', '#d05a14', '#f07c24', '#ffae40', '#ffd880', '#fff2c0'],
  cloth: ['#10060a', '#180810', '#240a12', '#3e101c', '#5e1a28', '#8a2c36', '#a84048', '#c8605c'],
};
const HND_R = {}, HND_N = Object.keys(HND_RAMPS);
HND_N.forEach((k, i) => { HND_R[k] = i; });
// 0: as it is; 1: the sky hand, a little into the haze
const HND_PAL = [0, 1].map(far => { const P = new Uint32Array(HND_N.length * 8); HND_N.forEach((k, i) => HND_RAMPS[k].forEach((h, j) => { let c = hndHex(h); if (far && k !== 'fire') c = c.map((v, m) => v * 0.86 + [138, 90, 128][m] * 0.14); P[i * 8 + j] = packRGB(Math.round(c[0]), Math.round(c[1]), Math.round(c[2])); })); return P; });
const HND_INK = packRGB(4, 3, 6), HND_RIM = [255, 224, 180];
const HND_KEY = (() => { const v = [-0.62, -0.66, 0.42], l = Math.hypot(...v); return v.map(q => q / l); })();
const HND_POW = new Float32Array(257); for (let i = 0; i <= 256; i++) HND_POW[i] = Math.pow(i / 256, 1.9) * 6.8;

// ---------------------------------------------------------------- what is on a piece of finger: plates, each from a different suit
const HND_SET = ['iron', 'iron', 'iron', 'iron', 'rust', 'iron', 'iron', 'brz', 'iron', 'blue', 'iron', 'iron', 'red', 'iron', 'rust', 'iron'], HND_VB = 128, HND_SKINS = new Map();
function hndSkin(seed, len, r, big) {          // per px along (from -r) and 1/128 turn round: which metal, how much lighter, which way the plate tilts
  len = Math.ceil(len); r = Math.ceil(r); const key = seed + ',' + len + ',' + r, old = HND_SKINS.get(key); if (old) return old;
  const L = len + r * 2 + 2, N = L * HND_VB, S = { L, r, R: new Uint8Array(N), d: new Float32Array(N), tx: new Float32Array(N), ty: new Float32Array(N) }, W = big ? 15 : 12, cols = Math.max(3, Math.round(TAU * r / W)), w = TAU * r / cols;
  for (let vi = 0; vi < HND_VB; vi++) for (let ui = 0; ui < L; ui++) {
    const u = ui - r, a = vi / HND_VB * TAU * r, col = Math.floor(a / w), fa = a / w - col, Lp = (big ? 17 : 13) + hndHash(col, 6, seed) * 5, uu = u + hndHash(col, 3, seed) * 13 + (fa - 0.5) * (fa - 0.5) * 11 + 80, i = Math.floor(uu / Lp), f = uu - i * Lp, o = ui * HND_VB + vi; let d = 0, R = HND_R[HND_SET[Math.floor(hndHash(i, col, seed) * HND_SET.length)]];
    if (f < 1.1) d += 2.2; else if (f > Lp - 1.6) d -= 4; else if (f > Lp - 3) d -= 0.7;
    if (fa < 0.07) d -= 6; else if (fa < 0.16) d += 1.1; if (f > 2.4 && f < 3.6 && (Math.abs(fa - 0.28) < 0.055 || Math.abs(fa - 0.8) < 0.055)) d += 2;          // (seams, lit lips, rivets)
    const sc = hndNoise((u + a) / 2.2, (u - a) / 12, seed + 2); if (sc > 0.8) d += 1; else if (sc < 0.2) d -= 0.9; if (hndHash(i, col, seed + 9) < 0.16 && f > 2 && hndNoise(u / 3, a / 3, seed) > 0.55) d -= 2;
    if (f > Lp - 1.4 && hndNoise(u / 9, a / 7, seed + 5) < 0.27) { R = HND_R.fire; d = 2 + 4 * hndNoise(u / 2, a / 2, 3); }          // (their embers, still lit between the plates)
    S.R[o] = R; S.d[o] = d; S.tx[o] = (hndHash(i, col, seed + 2) - 0.5) * 0.7; S.ty[o] = (hndHash(i, col, seed + 4) - 0.5) * 0.5;
  }
  HND_SKINS.set(key, S); return S;
}

// a helmet, looking out at the party: how light each pixel is, worked out once. eyes: 0 out, 1 lit, 2 blazing
const HND_HELMS = new Map();
function hndHelm(kind, metal, r, eyes, seed) {
  r = Math.round(r * 2) / 2; const key = [kind, metal, r, eyes, seed].join(), old = HND_HELMS.get(key); if (old) return old; const n = Math.ceil(r), P = [], M = HND_R[metal], I = HND_R.iron, F = HND_R.fire;
  for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
    const d = x * x + y * y; if (d > r * r) continue; const nx = x / r, hy = y / r, nz = Math.sqrt(1 - d / (r * r)), hx = nx + 0.42, l = Math.max(0, nx * HND_KEY[0] + hy * HND_KEY[1] + nz * HND_KEY[2]) * 0.86 + Math.max(0, -hy) * 0.1 + 0.05; let v = Math.pow(l, 1.5) * 7.8, R = M;
    const eye = Math.abs(hy - (-0.02 + Math.abs(hx) * (kind === 1 ? -0.3 : 0.12)));
    if (nz > 0.12) {
      if (kind === 2 ? hy > -0.12 && hy < 0.7 && Math.abs(hx) < 0.46 - hy * 0.12 : eye < 0.15 && Math.abs(hx) < 0.62) {
        R = I; v = 0; const ey = kind === 2 ? Math.abs(hy - 0.1) : eye; for (const e of [-0.24, 0.24]) { const q = Math.abs(hx - e), k = eyes > 1 ? 1.35 : 1; if (eyes && q < 0.18 * k && ey < 0.14 * k) { R = F; v = Math.max(v, q < 0.1 * k && ey < 0.085 * k ? 7 : 4); } }
      } else {
        if (Math.abs(hx) < 0.07 && hy < -0.1) v += 2.4; else if (Math.abs(hx - 0.1) < 0.07 && hy < -0.1) v -= 1.6; if (kind !== 2 && hy > 0.2 && hy < 0.72 && Math.abs(hx) < 0.46 && ((x % 3) + 3) % 3 === 0 && ((y % 2) + 2) % 2 === 0) v = 0;
        if (eye < 0.23 && kind !== 2) v += 1.5; if (Math.abs(hy - 0.82) < 0.08) v += 1.5; if (hndNoise((x + y) / 1.5, (x - y) / 8, seed) > 0.8) v += 1;
      }
    }
    P.push(x, y, nz * r, R * 8 + clamp(Math.round(v), 0, 7), R === F ? 1 : 0);
  }
  const A = Float32Array.from(P); HND_HELMS.set(key, A); return A;
}

// ---------------------------------------------------------------- bones
// K: each knuckle from the middle of the palm at rest [x, y] and how far in front it is; l: the three bones; w: how thick
const HND_SPEC = {
  R: { z: 0.98, far: 0, K: [[-76, 28], [-72, 6], [-60, -6], [-40, -10]], zs: [34, 12, -12, -34], zo: [12, 6, 0, -4], l: [[65, 60, 82], [82, 76, 88], [76, 66, 82], [66, 58, 66]], w: [1, 1.06, 1, 0.86], T: [18, 28], tl: [58, 58, 68], tz: [30, 56, 68, 70], palm: [0, 0] },
  L: { z: 0.8, far: 1, K: [[-48, 26], [-44, 36], [-30, 44], [-12, 48]], zs: [-40, -18, 2, 22], zo: [0, 8, 12, 8], l: [[58, 40, 44], [50, 34, 32], [48, 33, 32], [34, 0, 0]], w: [1, 1.06, 1, 0.86], T: [-20, 18], tl: [56, 38, 26], tz: [-50, -50, -48, -46], palm: [0, 0], stump: 3 },
};
// the two joints between a knuckle A and a point T, bent outward; the last bone lies along the claw's angle c
function hndReach(A, T, l, c, side = 1) {
  const ca = Math.cos(c), sa = Math.sin(c), D = [T[0] - ca * l[2], T[1] - sa * l[2]]; let dx = D[0] - A[0], dy = D[1] - A[1], d = Math.hypot(dx, dy) || 1, [a, b] = l; const k = d / (a + b - 1); if (k > 1) { a *= k; b *= k; } d = Math.max(d, Math.abs(a - b) + 1); dx /= d; dy /= d;
  const q = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - q * q)) * side; return [[A[0] + dx * q - dy * h, A[1] + dy * q + dx * h], D];
}
function hndRig(p, S) {
  const c = Math.cos(p.rot * D2R), s = Math.sin(p.rot * D2R), M = [p.mx, p.my], on = (x, y) => [M[0] + x * c - y * s, M[1] + x * s + y * c];
  const F = S.K.map((k, i) => { const f = 1 + p.fan * (0.12 + 0.1 * i), e = p.fan * 0.16 * (i - 0.6), ce = Math.cos(e), se = Math.sin(e), A = on((k[0] * ce - k[1] * se) * f, (k[0] * se + k[1] * ce) * f), T = [p['x' + i], p['y' + i]];
    if (i === S.stump) { const an = Math.atan2(T[1] - A[1], T[0] - A[0]); return [A, [A[0] + Math.cos(an) * S.l[i][0], A[1] + Math.sin(an) * S.l[i][0]]]; } const J = hndReach(A, T, S.l[i], p['c' + i] * D2R); return [A, J[0], J[1], T]; });
  const A = on(S.T[0], S.T[1]), T = [p.xt, p.yt], J = hndReach(A, T, S.tl, p.ct * D2R); return { M, W: [p.wx, p.wy], F, T: [A, J[0], J[1], T], on };
}

// ---------------------------------------------------------------- the picture
const HNDB = { W: 0, H: 0, x0: 0, y0: 0, Z: null, C: null, G: null, I: null, n: 0 };
function hndBegin(x0, y0, x1, y1) { const B = HNDB; B.x0 = Math.floor(x0); B.y0 = Math.floor(y0); B.W = Math.max(8, Math.ceil(x1) - B.x0); B.H = Math.max(8, Math.ceil(y1) - B.y0); const n = B.W * B.H; if (n > B.n) { B.n = n; B.Z = new Float32Array(n); B.C = new Uint32Array(n); B.G = new Uint8Array(n); } B.Z.fill(-1e6, 0, n); B.G.fill(0, 0, n); return B; }
function hndPut(x, y, z, c, g) { const B = HNDB; x = Math.round(x) - B.x0; y = Math.round(y) - B.y0; if (x < 0 || y < 0 || x >= B.W || y >= B.H) return; const i = y * B.W + x; if (z < B.Z[i]) return; B.Z[i] = z; B.C[i] = c; B.G[i] = g || 0; }
// one bone, a to b (x, y, z), ra to rb thick, dressed in skin S; d: which way its back faces
const HND_AS = new Float32Array(201); for (let i = 0; i <= 200; i++) HND_AS[i] = Math.asin((i - 100) / 100) / TAU * HND_VB;
function hndBone(a, b, ra, rb, S, P, o) {
  const B = HNDB, ax = a[0] - B.x0, ay = a[1] - B.y0, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), R = Math.max(ra, rb) + 1, bu = (o.bulge || 0) * 4, x0 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - R)), x1 = Math.min(B.W - 1, Math.ceil(Math.max(ax, ax + dx) + R)), y0 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - R)), y1 = Math.min(B.H - 1, Math.ceil(Math.max(ay, ay + dy) + R));
  const lay = o.len || L, vo = o.v || 0, K0 = HND_KEY[0], K1 = HND_KEY[1], K2 = HND_KEY[2], fl = o.flick || 0, cut = o.cut || 0, Z = B.Z, C = B.C, G = B.G, heat = o.heat || 0;
  // The skin's turn stays fixed as the finger bends. Round and wrap the
  // 201 possible angle samples once for each skin, not once per lit pixel.
  if (S.turn !== vo) {
    S.turn = vo;
    S.angle = Uint8Array.from(HND_AS, a => ((Math.round(a + vo) % HND_VB) + HND_VB) % HND_VB);
  }
  const angle = S.angle;
  for (let y = y0; y <= y1; y++) {
    // (only the stretch of this row the bone can reach: within R of its line)
    const qy = y - ay; let xa = x0, xb = x1; if (Math.abs(dy) > 1) { const m = ax + qy * dx / dy, h = R * L / Math.abs(dy) + 1; if (m - h > xa) xa = Math.floor(m - h); if (m + h < xb) xb = Math.ceil(m + h); } let i = y * B.W + xa;
    for (let x = xa; x <= xb; x++, i++) {
      const qx = x - ax, k0 = (qx * dx + qy * dy) / L2, k = k0 < 0 ? 0 : k0 > 1 ? 1 : k0; const r = ra + (rb - ra) * k + bu * k * (1 - k), ex = qx - dx * k, ey = qy - dy * k, d2 = ex * ex + ey * ey; if (d2 > r * r) continue;
      const h = Math.sqrt(r * r - d2), z = a[2] + dz * k + h; if (z < Z[i]) continue;
      if (cut && k0 > 0.8 && k0 > 0.8 + 0.5 * hndNoise(x / 2.6, y / 2.6, 12)) continue;
      if (cut && k0 > cut) { const nn = hndNoise(x / 3.2, (y - fl * 0.6) / 3.2, 5), cr = 1 - Math.abs(nn - 0.5) * 7 + (k0 - cut) * 0.9 + heat * 0.4; Z[i] = z; G[i] = cr > 0.45 ? 1 : 0; C[i] = cr > 0.45 ? P[HND_R.fire * 8 + Math.min(6, Math.round(cr * 4))] : P[HND_R.rust * 8 + (h > r * 0.6 ? 1 : 0)]; continue; }          // (the stump: it never stopped burning)
      const nx = ex / r, ny = ey / r, nz = h / r, e = (qx * dy - qy * dx) / L / r, vb = angle[Math.round((e < -1 ? -1 : e > 1 ? 1 : e) * 100) + 100], ui = Math.min(S.L - 1, Math.max(0, Math.round(k0 * lay + S.r))), t = ui * HND_VB + vb, Rm = S.R[t]; Z[i] = z;
      if (Rm === 5) { G[i] = 1; let v = S.d[t] + heat * 2 + 1.1 * Math.sin(fl * 0.9 + ui * 0.35 + vb * 0.2); C[i] = P[40 + (v < 0 ? 0 : v > 7 ? 7 : Math.round(v))]; continue; }
      const mx = nx - S.tx[t], my = ny + S.ty[t], l = mx * K0 + my * K1 + nz * K2, q = (l > 0 ? l * 0.86 : 0) + (my < 0 ? -my * 0.1 : 0) + 0.05, v = HND_POW[q > 1 ? 256 : Math.round(q * 256)] + S.d[t]; G[i] = 0; C[i] = P[Rm * 8 + (v < 0 ? 0 : v > 7 ? 7 : Math.round(v))];
    }
  }
}
function hndHead(x, y, z, H, P) {
  // Helmet coordinates are integers. Clip them in buffer space without
  // rounding each pixel again through hndPut.
  const B = HNDB, { W, Z, G, C } = B;
  x = Math.round(x) - B.x0; y = Math.round(y) - B.y0;
  for (let i = 0; i < H.length; i += 5) {
    const px = x + H[i], py = y + H[i + 1];
    if (px < 0 || py < 0 || px >= W || py >= B.H) continue;
    const j = py * W + px, d = z + H[i + 2];
    if (d < Z[j]) continue;
    Z[j] = d; C[j] = P[H[i + 3]]; G[j] = H[i + 4];
  }
}
// a blade: from (x, y) along an, its lit edge toward the sky. T: four colours, dark to light
function hndBlade(x, y, z, an, len, w, T, o = {}) {
  const c = Math.cos(an), s = Math.sin(an), up = c * -0.86 + s * 0.5 > 0 ? 1 : -1, tp = o.point || 0.8, st = 0.7;
  for (let u = 0; u <= len; u += st) { const f = u / len, ww = w * (f > tp ? (1 - f) / (1 - tp) : 1), bend = (o.bend || 0) * f * f; for (let v = -ww; v <= ww + 0.01; v += st) { const e = v * up; if (o.nick && e > ww - 1.2 && hndHash(Math.floor(u / 3), 1, o.nick) < 0.14) continue; const hh = o.hot ? (f - 1 + o.hot * 1.3) / (o.hot * 1.3) + (hndHash(Math.round(u), Math.round(v), 7) - 0.5) * 0.3 : 0, hot = hh > 0.08; hndPut(x + c * u - s * (v + bend), y + s * u + c * (v + bend), z, hot ? o.F[clamp(Math.round(hh * 4.2 + (e > ww - 0.8 ? 2 : e > 0 ? 1 : 0)), 1, 7)] : T[e > ww - 0.8 ? 3 : e > 0.3 ? 2 : Math.abs(v) < 0.6 ? 0 : 1], hot ? 1 : 0); } }
  if (o.hilt) { for (let v = -w * 2.6; v <= w * 2.6; v += st) for (let u = -1; u <= 1; u += st) hndPut(x + c * u - s * v, y + s * u + c * v, z + 1, o.hilt[v * up > 0 ? 2 : 1]); if (!o.bare) for (let u = -w * 4; u < 0; u += st) for (let v = -0.7; v <= 0.7; v += st) hndPut(x + c * u - s * v, y + s * u + c * v, z + 1, o.hilt[0]); }
}
// keeps the picture: the ink round and between the pieces, the shade one throws on the next, the light from the wound on every top edge
function hndKeep(st, tint) {
  const B = HNDB, { W, H, Z, C, G } = B, w2 = W + 2, h2 = H + 2, SW = w2 * 2; if (!B.im || B.im.width < SW || B.im.height < h2) { B.im = new ImageData(Math.max(SW, B.im ? B.im.width : 0), Math.max(h2, B.im ? B.im.height : 0)); B.o = new Uint32Array(B.im.data.buffer); }
  const O = B.o, IW = B.im.width, tc = tint && tint.a > 0 ? hexRGB(tint.color) : null, ta = tc ? tint.a : 0; for (let y = 0; y < h2; y++) O.fill(0, y * IW, y * IW + SW);
  const mul = (c, k) => ((c & 0xff000000) | (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k)) >>> 0, mix = (c, r, k) => ((c & 0xff000000) | (((c >> 16 & 255) * (1 - k) + r[2] * k) << 16) | (((c >> 8 & 255) * (1 - k) + r[1] * k) << 8) | ((c & 255) * (1 - k) + r[0] * k)) >>> 0;
  const E = -1e5, rd = W * 3 + 3, r2 = W * 5;
  for (let y = 0; y < H; y++) for (let x = 0, i = y * W; x < W; x++, i++) {
    const z = Z[i]; if (z < E) continue; const o = (y + 1) * IW + x + 1, up = y > 0 ? Z[i - W] : -1e6, dn = y < H - 1 ? Z[i + W] : -1e6, lf = x > 0 ? Z[i - 1] : -1e6, rt = x < W - 1 ? Z[i + 1] : -1e6; let c = C[i];
    if (up < E) O[o - IW] = HND_INK; if (dn < E) O[o + IW] = HND_INK; if (lf < E) O[o - 1] = HND_INK; if (rt < E) O[o + 1] = HND_INK;
    if (!G[i]) {
      if (up - z > 5 || dn - z > 5 || lf - z > 5 || rt - z > 5) c = HND_INK;
      else {
        if (y > 4 && x > 3) { if (Z[i - rd] - z > 7) c = mul(c, 0.72); else if (Z[i - r2] - z > 7) c = mul(c, 0.82); }
        if (up < E) c = mix(c, HND_RIM, 0.8); else if (lf < E) c = mix(c, HND_RIM, 0.35);
      }
    }
    O[o] = tc ? mix(c, tc, ta) : c; O[o + w2] = SIL;
  }
  if (!st.c) { st.c = document.createElement('canvas'); st.g = st.c.getContext('2d'); } if (st.c.width < SW || st.c.height < h2) { st.c.width = Math.max(st.c.width, SW); st.c.height = Math.max(st.c.height, h2); }
  st.g.clearRect(0, 0, st.c.width, st.c.height); st.g.putImageData(B.im, 0, 0, 0, 0, SW, h2); st.w = w2; st.h = h2; st.ox = B.x0 - 1; st.oy = B.y0 - 1; st.drawn = (st.drawn || 0) + 1; return st;
}

// ---------------------------------------------------------------- one hand
const HND_BAN = (() => { const O = []; for (const [dx, w, ln] of [[-2, 17, 92], [20, 13, 70]]) { const M = []; for (let y = 0; y < ln; y++) for (let x = 0; x < w; x++) { if (ln - y - hndNoise(x / 2.4, 1, 60 + dx) * 26 < 0 || hndNoise(x / 3, y / 5, 61) > 0.82) continue; const cr = Math.hypot(x - w / 2, y - 24); M.push([x, y, (cr < 5 && cr > 3) || (Math.abs(x - w / 2) < 0.8 && y > 15 && y < 34) ? 1 : 0]); } O.push({ dx, w, ln, M }); } return O; })();
const HND_KN = [['iron', 0], ['brz', 1], ['iron', 2], ['rust', 0], ['blue', 1]];
function hndDraw(p, st, q, S) {
  const G = hndRig(p, S), z = S.z, P = HND_PAL[S.far], R = k => P.subarray(HND_R[k] * 8, HND_R[k] * 8 + 8), far = S.far, fl = p.tick, hot = p.lit, pts = [G.M, G.W].concat(...G.F, G.T), off = far ? [G.W[0] + 30, G.W[1] - 90] : [Math.max(G.W[0] + 40, p.ex), G.W[1] - 8 + (p.ex - G.W[0]) * -0.06 + p.ay];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  hndBegin(Math.max(x0 - 34, p.sx0), Math.max(Math.min(y0 - 62, off[1] - 40), p.sy0), Math.min(Math.max(x1 + 40, off[0]), p.sx1), Math.min(y1 + 112 * (far ? 0.4 : 1), p.sy1));
  const e3 = (a, zz) => [a[0], a[1], zz], mixP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], bone = (a, b, ra, rb, seed, o = {}) => { ra *= z; rb *= z; const big = !!o.big, len = o.len || Math.hypot(b[0] - a[0], b[1] - a[1]); hndBone(a, b, ra, rb, hndSkin(seed, big ? 170 : 100, Math.max(ra, rb), big), P, Object.assign({ len, flick: fl, heat: hot, v: seed * 37 % HND_VB }, o, { bulge: (o.bulge || 0) * z })); };
  // the arm, the palm, the back of the hand
  if (off[0] > G.W[0] + 8 || far) bone(e3(G.W, S.zo[2] - 10), e3(off, S.zo[2] - 14), 30, 34, 5, { big: true });
  bone(e3(G.W, -6), e3(G.M, 4), 31, 33, 3, { big: true }); const kn = G.F.map(f => f[0]);
  { const a = mixP(G.M, G.W, 0.1), b = mixP(mixP(kn[0], kn[2], 0.45), G.M, 0.16); bone([a[0], a[1] + 8 * z, -12], [b[0], b[1] + 7 * z, S.zs[1] - 14], 30, 25, 4, { big: true }); const c = mixP(G.T[0], G.M, 0.3), d = mixP(kn[0], G.T[1], 0.42); bone([c[0], c[1], S.tz[0] - 8], [d[0] + 6, d[1], S.zs[0] - 8], 23, 12, 6, { big: true }); }
  G.F.forEach((f, i) => { const a = mixP(G.M, G.W, 0.25); bone([a[0], a[1] + (i - 1.5) * -3, lerp(0, S.zs[i], 0.8)], e3(f[0], S.zs[i]), 22, 17.5 * S.w[i], 20 + i, { big: true, bulge: -1 }); });
  // the fingers: bones, then a helmet on every knuckle, then the swords they point with
  const steel = (far ? [1, 3, 5, 6] : [1, 4, 6, 7]).map(i => R('iron')[i]), old = [R('rust')[1], R('rust')[3], R('rust')[5], R('rust')[7]], hilt = [R('rust')[2], R('brz')[4], R('brz')[6]], horn = [R('rust')[2], R('rust')[4], R('rust')[6], R('rust')[7]], Fi = R('fire');
  const claw = (f, zt, w, i) => { const a = f[2], t = f[3], an = Math.atan2(t[1] - a[1], t[0] - a[0]), ll = Math.hypot(t[0] - a[0], t[1] - a[1]), c = Math.cos(an), s = Math.sin(an), sp = i === 4 ? 1.1 : 1; for (const [da, o, l] of [[0.06, 5, 0.86], [-0.054, -4.5, 0.92], [0, 0, 1]]) hndBlade(a[0] + c * ll * 0.36 - s * o * z, a[1] + s * ll * 0.36 + c * o * z, zt + 16 + (o ? 0 : 3), an + da, ll * 0.64 * l, (o ? 3 : 3.8) * z * sp, steel, { point: 0.72, nick: 11 + i * 3 + (o > 0 ? 1 : 0), hilt, hot: hot > 0.3 ? (hot - 0.3) * 0.7 : 0, F: Fi }); };
  const head = (f, j, i, zt, r) => { if (j > 1 && far) r *= 0.95; const eyes = p.eye < 0.3 || (p.blink > 0 && Math.floor(p.blink) === i * 3 + j) ? 0 : p.eye > 1.2 ? 2 : 1, [m, k] = HND_KN[(i + j * 2) % 5]; hndHead(f[j][0], f[j][1], zt, hndHelm(i === 0 && j === 0 ? 0 : k, i === 0 && j === 0 ? 'iron' : m, r * z, eyes, 11 + i * 7 + j), P);
    if (j > 1) return; const rr = r * z, t = (i + j) % 3, x = f[j][0], y = f[j][1]; if (t === 0) for (const sd of [-1, 1]) hndBlade(x + sd * rr * 0.6 - 3 * z, y - rr * 0.7, zt + 9 - (sd > 0 ? 6 : 0), -Math.PI / 2 + sd * 0.75, 16 * z, 2.2 * z, horn, { point: 0.3, bend: -sd * 5 });          // (horns, or a plume)
    if (t === 1) { const C = R('red'); for (let m2 = 0; m2 < 28; m2++) { const k2 = m2 / 27, w = Math.sin(fl * 0.5 - k2 * 3) * 2 * k2; for (let v = 0; v < (5.5 - k2 * 3) * z + hndHash(m2, 1, i) * 2; v++) hndPut(x + (-4 + k2 * 24) * z, y - rr - 5 * z * Math.sin(k2 * 2.6) + k2 * k2 * 12 * z + v + w, zt + 8, C[clamp(Math.round(5 - v * 0.8 + hndHash(m2, 2, i)), 0, 7)]); } } };
  G.F.forEach((f, i) => {
    const s = S.w[i], z0 = S.zs[i], z1 = z0 + S.zo[i], z2 = z1 + 2, z3 = z1; if (i === S.stump) { bone(e3(f[0], z0), e3(f[1], z1), 15 * s, 13 * s, 30 + i, { cut: 0.6 }); head([f[0]], 0, i, z0, 20 * s); return; }
    const L = S.l[i]; bone(e3(f[0], z0), e3(f[1], z1), 15.5 * s, 13.5 * s, 30 + i * 3, { bulge: -1.5, len: L[0] }); bone(e3(f[1], z1), e3(f[2], z2), 13.5 * s, 11.5 * s, 31 + i * 3, { bulge: -1.2, len: L[1] }); { const m = mixP(f[2], f[3], 0.5); bone(e3(f[2], z2), e3(m, z3), 11.5 * s, 8 * s, 32 + i * 3, { len: L[2] * 0.5 }); }
    for (let j = 0; j < 2; j++) { const k = 0.3 + 0.36 * j + 0.1 * hndHash(i, j, 3), a = mixP(f[0], f[1], k), dir = Math.atan2(f[1][1] - f[0][1], f[1][0] - f[0][0]) + Math.PI / 2 + (hndHash(i, j, 4) - 0.5) * 0.7, ln = (28 + hndHash(i, j, 5) * 22) * z, ex = a[0] + Math.cos(dir) * ln, ey = a[1] + Math.sin(dir) * ln; hndBlade(a[0], a[1], z0 - 4, dir, ln, 1.9 * z, j % 2 ? steel : old, { point: 1 }); hndBlade(ex, ey, z0 - 3, dir + Math.PI, 0.5, 2 * z, steel, { hilt }); }          // (and more swords, stuck in the backs of them)
    claw(f, z3, 1, i); head(f, 0, i, z0, 20 * s); head(f, 1, i, z1, 17.4 * s); head(f, 2, i, z2, 12.8 * s);
  });
  { const t = G.T, [a, b, c, d] = S.tz, L = S.tl; bone(e3(t[0], a), e3(t[1], b), 23, 16.5, 50, { big: true, bulge: 1 }); bone(e3(t[1], b), e3(t[2], c), 16, 13.5, 51, { bulge: -1, len: L[1] }); bone(e3(t[2], c), e3(mixP(t[2], t[3], 0.5), d), 13.5, 9, 52, { len: L[2] * 0.5 }); claw(t, d, 1.15, 4); head(t, 1, 4, b, 18.5); head(t, 2, 4, c, 14.4); }
  // two torn banners tied round the wrist
  const w = mixP(G.W, G.M, 0.42), CL = R('cloth'), gold = R('brz')[5], bs = far ? 0.64 : 1; for (const b of HND_BAN) for (const [x, y, em] of b.M) { if (far && (x % 3 === 1 || y % 3 === 1)) continue; const sw = (Math.sin(y / 15 + b.dx - fl * 0.28) * 4 + p.wind * y * 0.16) * (y / b.ln), v = 3.6 + Math.sin((x + sw) * 0.8 + y * 0.03) * 1.6 - (x > b.w - 2 ? 1 : 0), X = far ? x - Math.floor((x + 1) / 3) : x, Y = far ? y - Math.floor((y + 1) / 3) : y; hndPut(w[0] + (b.dx + sw) * bs + X, w[1] + 6 + Y, 46 - b.dx * 0.3, em ? gold : CL[clamp(Math.round(v), 0, 7)]); }
  return hndKeep(st, q && q.tint);
}

// ---------------------------------------------------------------- poses. hndStage turns places on the stage, as drawn, into a pose
const HND_AT = { R: [486, 288], L: [470, 126] };          // (where each of them is: the left one really is up there, so whoever goes for it goes up)
const HND_BASE = { adv: 0, bk: 0, fl: 0, tilt: 0, x: 0, y: 0, rot: 0, fan: 0, lit: 0, eye: 1, blink: 0, wind: 0, tick: 0, ay: 0 };          // (ay: how much higher the arm comes from)
function hndStage(side, o) { const [X, Y] = HND_AT[side], p = Object.assign({}, HND_BASE, { ex: 690 - X, sx0: -20 - X, sy0: -20 - Y, sx1: 664 - X, sy1: 372 - Y }); for (const k in o) { const v = o[k]; if (k === 'm' || k === 'w' || k === 't' || /^f\d$/.test(k)) { const n = k === 'm' ? ['mx', 'my'] : k === 'w' ? ['wx', 'wy'] : k === 't' ? ['xt', 'yt', 'ct'] : ['x' + k[1], 'y' + k[1], 'c' + k[1]]; p[n[0]] = v[0] - X; p[n[1]] = v[1] - Y; if (n[2]) p[n[2]] = v[2]; } else p[k] = v; } return p; }
const HND_REST = {
  R: { w: [652, 146], m: [572, 158], f0: [388, 296, 97], f1: [348, 264, 102], f2: [384, 238, 98], f3: [428, 224, 97], t: [474, 322, 118] },
  L: { w: [470, -34], m: [424, 14], f0: [252, 88, 139], f1: [374, 104, 8], f2: [392, 114, 4], f3: [384, 84, 0], t: [306, 98, 148] },
};
const HND_P = { R: {}, L: {} }, hndPose = (side, name, o) => { HND_P[side][name] = hndStage(side, Object.assign({}, HND_REST[side], o)); };
hndPose('R', 'idle', {}); hndPose('R', 'home', {}); hndPose('L', 'idle', {}); hndPose('L', 'home', {});
// (beaten: the right hand lies open on its back edge; the left hangs)
hndPose('R', 'down', { m: [584, 254], w: [668, 262], rot: -14, f0: [430, 330, 168], f1: [396, 300, 172], f2: [410, 268, 176], f3: [450, 244, 178], t: [500, 340, 160], eye: 0 });
hndPose('L', 'down', { m: [430, 2], f0: [346, 112, 96], f1: [372, 120, 92], f2: [400, 122, 90], f3: [420, 90, 90], t: [380, 100, 100], eye: 0 });

// Where a point of a hand is on the stage: i 0..3 a finger, 4 the thumb; j 0 the knuckle .. 3 the point
const hndPt = (v, p, S, i, j) => { const G = hndRig(p, S), f = i === 4 ? G.T : G.F[i], q = f[Math.min(j, f.length - 1)]; return { x: v.u.x + q[0], y: v.u.y + q[1] }; };
const HND_LIVE = {};          // (by move: what the hand does to reach the ones it is really after; hands-moves.js)
function hndArt(side) {
  const S = HND_SPEC[side], R = side === 'R', A = {
    rest: 'idle', facing: 'left', poses: HND_P[side], mass: 6, stride: 0, noSwing: true, planted: true, hz: 60, spec: S, side,
    hitY: R ? 70 : 40, hitX: R ? 60 : 110, front: R ? 96 : 190, tall: R ? 170 : 112, wide: 120, tagUp: R ? 150 : 12, camTall: 280, camSpot: 1.12, face: R ? { x: -62, y: -156, size: 58 } : { x: -122, y: -52, size: 58 },
    shoulder: p => ({ x: -p.mx, y: p.my }), edge: p => [{ x: -p.mx, y: p.my }, { x: -p.x0, y: p.y0 }],
    draw: (p, st, q) => hndDraw(p, st, q, S),
    hurt: (h, p) => { const k = h.down ? 1.6 : 1; const D = R ? { mx: 16 * k, my: -14 * k, wx: 12 * k, wy: -4, rot: 10 * k, fan: 0.5, x0: 10, y0: -12, x1: 14, y1: -20, x2: 12, y2: -14, xt: 8, eye: 0.6, wind: -1.4, c0: 12, c1: 14 } : { mx: 16 * k, my: -12 * k, wx: 10, rot: 12 * k, x0: 34, y0: -26, x1: -14, y1: -6, x2: -10, y2: -4, c0: -18, fan: 0.4, eye: 0.6, wind: -1.4 }; const H = {}; for (const c in D) H[c] = c === 'fan' || c === 'eye' || c === 'wind' ? D[c] : p[c] + D[c]; return H; },          // (from wherever it is)
    // Standing by (a loop of 16 s). The right hand waits badly: it breathes on its fingertips, drums them, leans in for a look, and once picks
    // one finger up and puts it down closer. The left is never still and never in a hurry: it turns its wrist and writes small things it doesn't keep.
    idle(p, t, id, c) {
      t = (Math.floor(t * 30 + (R ? 0 : 0.5)) - (R ? 0 : 0.5)) / 30; const q = t + id * 1.7, T = q % 16, br = Math.sin(q * 1.15), B = (a, b, i, o) => castBump(T, a, b, i, o); p.tick = Math.floor(t * 20) / 2; p.wind += 0.35 * Math.sin(q * 0.7) + 0.15 * Math.sin(q * 1.9); { const n = Math.floor(q / 0.16); p.blink = n % 13 === 0 ? 1 + Math.floor(hndHash(n, 1, 3) * 12) : 0; }
      if (R) {
        p.my += 3.2 * br; p.wy += 1.4 * Math.sin(q * 1.15 - 0.5); p.rot += 1.2 * Math.sin(q * 1.15 - 0.4); p.mx += 2 * Math.sin(q * 0.5);
        for (const [s, e] of [[3.2, 1], [4.1, 1], [10.4, 0.7]]) [3, 2, 1, 0].forEach((f, k) => { const d = T - s - k * 0.1; if (d > 0 && d < 0.26) { p['y' + f] -= 15 * e * Math.sin(Math.PI * Math.pow(d / 0.26, 0.6)); p['c' + f] += 5 * Math.sin(Math.PI * d / 0.26); } });
        const lean = B(6, 8.6, 0.8, 1); p.mx -= 16 * lean; p.my += 18 * lean; p.rot -= 4 * lean; p.eye += 0.35 * lean; const st = B(12.2, 13.6, 0.35, 0.3); p.x0 -= 20 * st; p.y0 -= 16 * Math.sin(Math.PI * clamp((T - 11.85) / 0.4, 0, 1)) + 14 * Math.sin(Math.PI * clamp((T - 13.6) / 0.32, 0, 1)); p.c0 += 8 * st;
        if (c && c.aimed) { p.mx -= 6; p.my += 8; p.eye += 0.4; }
      } else {
        p.mx += 4 * Math.sin(q * 0.6); p.my += 4 * Math.sin(q * 0.8 - 0.5); p.rot += 4 * Math.sin(q * 0.6 + 0.6); const w = 1 - 0.7 * B(7, 9, 0.6, 0.6), a = q * 2.1; p.x0 += (9 * Math.cos(a) + 4 * Math.cos(a * 2.7)) * w; p.y0 += (7 * Math.sin(a * 1.3) + 3 * Math.sin(a * 3.1)) * w; p.c0 += 5 * Math.sin(a) * w;
        const fl = Math.sin(q * 0.9); p.x1 += 3 * fl; p.x2 += 3 * Math.sin(q * 0.9 - 0.5); p.y1 += 2 * fl; p.y2 += 2 * Math.sin(q * 0.9 - 0.5); const look = B(7, 9, 0.6, 0.6); p.y0 += 22 * look; p.x0 -= 10 * look; p.c0 -= 16 * look; p.eye += 0.35 * look;
      }
    },
    state(v, p, t, a) {
      const V = typeof View !== 'undefined' ? View : null; if (a && a.actor !== v.u) a = null; p.tick = Math.floor(t * 20) / 2; v.hndP = p; const T = a && V && V.dispTime ? V.dispTime(a, t) : t; if (a && HND_LIVE[a.id]) HND_LIVE[a.id](v, p, T, a, t); if (!v.hndTips) v.hndTips = []; const G = hndRig(p, S); v.hndG = G;
      const H = v.hndTips; H.push({ t, f: G.F.concat([G.T]).map(f => { const e = f[f.length - 1]; return { x: v.u.x + e[0], y: v.u.y + e[1] }; }) }); if (H.length > 40) H.shift(); v.shK = R ? 0.5 : 0;
      // (the left hand draws up out of the way while the right one is at work, so each attack is read against the sky)
      if (!R && V && V.F) { const b = V.F.act, w = b && b.actor && b.actor.kind === 'handR' ? 1 : 0, d = clamp(t - (v.hndAwT == null ? t : v.hndAwT), 0, 0.1); v.hndAwT = t; v.hndAw = clamp((v.hndAw || 0) + (w ? d * 2.2 : -d * 1.8), 0, 1); const k = smooth(v.hndAw); if (k > 0) { for (const c of ['my', 'wy', 'y0', 'y1', 'y2', 'y3', 'yt']) p[c] -= 62 * k; for (const c of ['mx', 'wx', 'x0', 'x1', 'x2', 'x3', 'xt']) p[c] += 26 * k; } }
    },
    cineCam: () => ({ x: AW / 2, y: AH / 2, z: 1 }),          // (they are as big as the stage: the camera stays out)
  };
  return A;
}
ART.handR = hndArt('R'); ART.handL = hndArt('L');
for (const k of ['handR', 'handL']) smoothArt(ART[k], { lag: { wx: 0.05, wy: 0.05, wind: 0.08, fan: 0.03 }, damp: 0.6 });
