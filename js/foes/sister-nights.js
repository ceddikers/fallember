'use strict';
// ASH'S SISTER: the nights (2026-12-28, the user: "improve visuals across all of ash's sisters moves and animations").
// First Light has places in it: a lake, a torn sky, a morning. Her other six moves all went over one blank blue. Now they are all at the
// same place, the old ring over the sea that First Light brings the morning to, each at its own hour of the night before:
//   three    the last hour of it. Every cut lets more of the morning in under the clouds, and the sun she makes lets it up over them
//   elbow    a clear sky with nothing in it but stars. She goes round, and it all goes round with her, round whoever she has hold of
//   roof     every star there is, and a bank of cloud along the sea. She comes through it
//   scarf    a red evening, and high thin cloud. When the bird opens its wings, so does the sky
//   circle   a lid of cloud. She draws a ring on the floor, and one opens over the sea to match
//   up       cloud under cloud under cloud, and the moon over the last of them. She goes up through all of it
//   spin     (the last spar's own) lights in the north. They hang there in folds, and go round when she does. On the cut they all pull in to one place
//            overhead, which is a thing they really do, and it looks like what she wears
// Each is painted once, in numbered tones and not in colors. The colors are worked out again for every picture, so the clouds can be lit from
// above by the moon and from below by her, and what she does shows in the whole sky. Only the view: nothing here touches a hit.
const SisNights = (() => {
  const W = 700, H = 392, H0 = 290, M = 30, HZ = 191, N = W * H, SKY = 1, SKN = 30, SEA = 31, STONE = 50, CA = 60, CB = 80, OWN = 100, LIT = 128;
  const hex = {}, C = c => (typeof c === 'string' ? hex[c] || (hex[c] = hexRGB(c)) : c), mix = (a, b, k) => { const p = C(a), q = C(b); return k <= 0 ? p : k >= 1 ? q : [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }, P = c => packRGB(Math.round(c[0]), Math.round(c[1]), Math.round(c[2]));
  const K = (T, t0, d) => smooth(clamp((T - t0) / d, 0, 1)), rim = x => 286 - 90 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 320) / 342, 2)));
  const vn = (x, y, s, n) => { const X = Math.floor(x), Y = Math.floor(y), fx = smooth(x - X), fy = smooth(y - Y), w = i => (n ? ((i % n) + n) % n : i); return lerp(lerp(hash2(w(X), Y, s), hash2(w(X + 1), Y, s), fx), lerp(hash2(w(X), Y + 1, s), hash2(w(X + 1), Y + 1, s), fx), fy); };
  const fbm = (x, y, s, n) => (vn(x, y, s, n) * 4 + vn(x * 2, y * 2, s + 1, n && n * 2) * 2 + vn(x * 4, y * 4, s + 2, n && n * 4)) / 7;
  const at = (S, k) => { let i = 0; while (i < S.length - 2 && k > S[i + 1][0]) i++; return mix(S[i][1], S[i + 1][1], clamp((k - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1)); };          // (a color out of a list of [how far down, color])
  const lut = new Uint32Array(256), B = new Uint8Array(N); let cv = null, cg, im, px, RN = H0;          // (RN: how many rows of it are in use. Only Up goes over the floor as well)

  // ---------------------------------------------------------------- the place: sky down to the sea, the sea down to the edge of the floor, the old stones round it
  const PLACE = {};
  function place() {
    if (PLACE.b) return PLACE; const b = new Uint8Array(N), si = [], sv = [];
    for (let y = -M; y < H0 - M; y++) for (let x = -M; x < W - M; x++) {
      const i = (y + M) * W + x + M; if (y <= HZ) { b[i] = SKY + Math.min(SKN - 1, Math.floor(clamp((y + M + (((x >> 1) + y) & 1 ? 1.9 : -1.9)) / (HZ + M), 0, 0.9999) * SKN)); continue; }
      if (y > rim(x)) continue; const k = clamp((y - HZ) / 58, 0, 0.999), wave = Math.sin(y * 1.7 + Math.sin(x * 0.05 + y) * 1.5 + x * 0.02) > 0.4; b[i] = SEA + Math.floor(clamp(k * 8 + (bayer(x, y) - 0.5), 0, 7.99)) + (wave ? 8 : 0);
    }
    for (const [x, y0, y1, w] of slPosts) for (let y = y0; y <= y1; y++) {
      const chip = y < y0 + 5 ? Math.round(hash2(x, y >> 1, 4) * 3) : 0, side = x < 320 ? 1 : 0, w1 = Math.round(w * (0.86 + 0.14 * (y - y0) / (y1 - y0))), X = Math.round(x - w1 / 2);
      for (let j = chip; j < w1; j++) { const e = side ? w1 - 1 - j : j - chip, i = (y + M) * W + X + j + M; if (X + j < -M || X + j >= W - M || y >= H0 - M) continue; si.push(i); sv.push(STONE + (e === 0 ? 2 : e < 3 || (y - y0 + (x & 3)) % 17 === 0 && e < 6 ? 1 : 0)); }
    }
    return Object.assign(PLACE, { b, si, sv });
  }
  // a heap of cloud. Its height is worked out at every dot, and from the slope there how much it is turned up (0..3) and how much down (0..4)
  function puff(w, h, n, seed, flat = 0.8, thin = 1) {
    const R = [], D = new Uint8Array(w * h), Z = new Float32Array((w + 2) * (h + 2)).fill(-9), lowAt = x => h * flat + 1.6 * Math.sin(x * 0.19 + seed) + 3 * (vn(x / 11, 1, seed) - 0.5);
    for (let i = 0; i < n; i++) { const q = j => hash2(i, j, seed), k = (i + 0.5 + (q(1) - 0.5) * 0.7) / n, e = Math.pow(Math.sin(Math.PI * clamp(k, 0.04, 0.96)), 0.8), r = h * (0.17 + 0.2 * q(2)) * (0.3 + 0.7 * e), cx = w * (0.07 + 0.86 * k), cy = h * flat - r * 0.5 - h * 0.34 * q(3) * e; R.push([cx, cy, r * 1.35, r * thin]); for (let j = 0; j < 6; j++) { const A = Math.PI * (1.04 + 0.92 * hash2(i * 9 + j, 5, seed)), rr = r * (0.3 + 0.3 * hash2(i * 9 + j, 6, seed)); R.push([cx + Math.cos(A) * r * 1.2, cy + Math.sin(A) * r * 0.85 * thin, rr * 1.2, rr * thin]); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (y > lowAt(x)) continue; const wx = x + 3 * (vn(x / 5, y / 5, seed + 1) - 0.5), wy = y + 3 * (vn(x / 5, y / 5, seed + 2) - 0.5); let z = -9; for (const c of R) { const dx = (wx - c[0]) / c[2], dy = (wy - c[1]) / c[3], q = 1 - dx * dx - dy * dy; if (q > 0) z = Math.max(z, Math.sqrt(q) * c[2] * 0.8 + (h * flat - c[1]) * 0.12); } if (z < -8) z = -9; else z += 2.4 * (vn(x / 6, y / 4.5, seed + 3) - 0.5) + 1.2 * (vn(x / 2.6, y / 2.2, seed + 4) - 0.5); Z[(y + 1) * (w + 2) + x + 1] = z; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y + 1) * (w + 2) + x + 1, z = Z[o]; if (z < -8) continue; const e = v => (v < -8 ? z - 2.6 : v), nx = e(Z[o - 1]) - e(Z[o + 1]), ny = e(Z[o - w - 2]) - e(Z[o + w + 2]), l = Math.hypot(nx, ny, 2.2), g = clamp((y / (h * flat) - 0.35) / 0.65, 0, 1), d = (bayer(x, y) - 0.5) * 0.8;          // (n: which way that dot of it faces)
      const up = clamp(Math.floor((-ny / l * 0.95 - nx / l * 0.3 + 0.28 - g * 0.3) * 3.6 + 0.9 + d), 0, 3), dn = clamp(Math.floor((ny / l * 0.55 + g * 0.95 - 0.12) * 4 + d + 0.2), 0, 4); D[y * w + x] = 1 + up * 5 + dn;
    }
    return { w, h, D };
  }
  // and the thin kind, that lies along the sky in long bars, lit along the bottom
  function bar(w, h, seed) {
    const D = new Uint8Array(w * h), m = h * 0.5; for (let x = 0; x < w; x++) { const k = (x + 0.5) / w, e = Math.pow(Math.sin(Math.PI * k), 0.6), a = m * e * (0.25 + 0.95 * vn(k * w / 26, 1, seed)), b = m * 0.75 * e * (0.35 + 0.8 * vn(k * w / 34, 2, seed)), c = m + 1.6 * Math.sin(k * 5 + seed), y0 = c - a, y1 = c + b * 0.7; for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(h - 1, y1); y++) { if (y1 - y0 < 0.8 && (x >> 2) % 3 === 0) continue; const q = (y - y0) / Math.max(1, y1 - y0), d = (bayer(x, y) - 0.5) * 0.7; if (vn(x / 13, y * 0.9, seed + 5) < 0.2 + 0.25 * Math.abs(k - 0.5)) continue; D[y * w + x] = 1 + clamp(Math.floor((0.55 - q) * 4 + d), 0, 3) * 5 + clamp(Math.floor(q * 4.6 + d), 0, 4); } } return { w, h, D };
  }
  const blit = (S, x, y, base, y1 = HZ) => { x = Math.round(x) + M; y = Math.round(y) + M; for (let j = Math.max(0, -y); j < S.h && y + j <= y1 + M; j++) { let i = (y + j) * W + x, o = j * S.w; for (let k = 0; k < S.w; k++, i++, o++) if (S.D[o] && x + k >= 0 && x + k < W) B[i] = base + S.D[o] - 1; } };
  const clouds = (base, body, moon, mk, f0, f1, fk) => { for (let u = 0; u < 4; u++) for (let d = 0; d < 5; d++) { const f = d / 4 * fk; let c = mix(body, moon, u / 3 * mk); c = mix(c, f0, clamp(f * 1.7, 0, 1) * 0.86); if (f > 0.5) c = mix(c, f1, (f - 0.5) * 1.8); lut[base + u * 5 + d] = P(c); } };
  const base = (dark, light, k) => { for (let i = 0; i < SKN; i++) lut[SKY + i] = P(mix(at(dark, i / (SKN - 1)), at(light, i / (SKN - 1)), k)); };
  const sea = (d0, d1, l0, l1, k) => { for (let i = 0; i < 8; i++) { const q = i / 7, c = mix(mix(d0, d1, q), mix(l0, l1, q), k * (1 - q * 0.55)); lut[SEA + i] = P(c); lut[SEA + 8 + i] = P(mix(c, mix('#a8a0e0', l0, k), 0.2 - 0.12 * q)); } };
  const stones = (body, inner, edge) => { lut[STONE] = P(C(body)); lut[STONE + 1] = P(C(inner)); lut[STONE + 2] = P(C(edge)); };
  const rays = (c, k) => { for (let i = 1; i < 128; i++) { const v = lut[i]; lut[i + LIT] = P(mix([v & 255, v >> 8 & 255, v >> 16 & 255], c, k)); } };

  // ---------------------------------------------------------------- dots put straight on the picture
  const onSky = v => { v &= 127; return v >= SKY && v < SKY + SKN; };
  const dot = (x, y, c, a, free) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x < 0 || x >= W || y < 0 || y >= RN) return; const i = y * W + x; if (!free ? !onSky(B[i]) : !B[i]) return; if (a >= 1) { px[i] = P(c); return; } const v = px[i]; px[i] = packRGB(Math.round(lerp(v & 255, c[0], a)), Math.round(lerp(v >> 8 & 255, c[1], a)), Math.round(lerp(v >> 16 & 255, c[2], a))); };
  const TINT = ['#ffffff', '#e4e0ff', '#b8c0ff', '#ffe0b8', '#ffc0b0'].map(C);
  const STARS = []; for (let i = 0; i < 420; i++) { const h = j => hash2(i, j, 811); STARS.push({ x: -M + h(1) * W, y: -M + Math.pow(h(2), 1.15) * (HZ + M - 14), c: TINT[Math.floor(h(3) * h(3) * 5)], a: 0.3 + 0.7 * h(4) * h(4), big: h(5) < 0.055, w: 1 + 3 * h(6), p: h(7) * TAU }); }
  const stars = (t, k, n = 420, oy = 0) => { if (k <= 0.02) return; for (let i = 0; i < n; i++) { const s = STARS[i], tw = 0.62 + 0.38 * Math.sin(t * s.w + s.p), a = s.a * tw * k * clamp((HZ - 6 - s.y - oy) / 60, 0, 1); if (a < 0.05) continue; dot(s.x, s.y + oy, s.c, a); if (s.big) { dot(s.x + 1, s.y + oy, s.c, a); dot(s.x, s.y + 1 + oy, s.c, a); dot(s.x + 1, s.y + 1 + oy, s.c, a); const f = a * 0.42; for (let j = 2; j < 5; j++) { const g = f * (1.2 - j * 0.2); dot(s.x + j, s.y + oy, s.c, g); dot(s.x - j + 1, s.y + oy, s.c, g); dot(s.x, s.y + oy + j, s.c, g); dot(s.x, s.y + oy - j + 1, s.c, g); } } } };
  // a light on the sea, in broken pieces, under whatever is burning at X
  const GL = ['#fff0c0', '#ffc860', '#f08048', '#c04a70'].map(C);
  const glints = (t, X, k, n = 110, wide = 1, G = GL) => { if (k <= 0.02) return; const f = Math.floor(t * 7); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 821 + ((f + i) >> 2)), d = Math.pow(hash2(i, 9, 821), 1.4), y = HZ + 1 + 62 * d, x = X + (h(1) + h(2) - 1) * (16 + 120 * d) * wide, l = 1 + Math.round((2 + 9 * d) * h(3)), a = k * (1 - 0.6 * d) * (h(4) < 0.35 ? 0.3 : 0.9), c = G[Math.min(3, Math.floor(d * 2.2 + h(5) * 1.6))]; for (let j = 0; j < l; j++) dot(x + j, y, c, a, true); } };
  // sparks going up off the sea, always up: they are hers
  const motes = (t, k, n = 30, X = 320, wide = 360) => { for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 831), T = 3.4 + 4 * h(1), s = (t / T + h(2)) % 1, y = HZ + 26 - s * (90 + 120 * h(3)), x = X + (h(4) - 0.5) * 2 * wide + Math.sin(t * 0.8 + i) * 7 * s, a = k * Math.sin(Math.PI * s) * (0.55 + 0.45 * Math.sin(t * 6 + i * 2)); if (a < 0.06) continue; dot(x, y, GL[s < 0.3 ? 1 : s < 0.65 ? 2 : 3], a, true); if (h(5) < 0.3) dot(x, y - 1, GL[s < 0.4 ? 1 : 2], a * 0.8, true); } };
  // light standing up off the edge of the sea at X, in a fan
  const FAN = [[14, 3], [27, 4.4], [41, 3], [56, 5.2], [73, 3.6], [90, 5.6], [107, 3.6], [124, 5.2], [139, 3], [153, 4.4], [166, 3]];
  const fan = (X, t, len, wide) => { if (len <= 0.02) return; for (const [A0, w0] of FAN) { const A = (A0 + 2.4 * Math.sin(t * 0.6 + A0)) * D2R, w = w0 * wide * D2R, L = (150 + 190 * hash2(A0, 3, 7)) * len; for (let y = -M; y < HZ; y++) { const d = HZ + 4 - y, r = d / Math.sin(A), f = clamp((r / L - 0.45) / 0.55, 0, 1); if (f >= 1) continue; const xa = X + d / Math.tan(A + w), xb = X + d / Math.tan(A - w), i0 = (y + M) * W; for (let x = Math.max(-M, Math.ceil(Math.min(xa, xb))); x <= Math.min(W - M - 1, Math.max(xa, xb)); x++) if (bayer(x, y) > f) B[i0 + x + M] |= LIT; } } };
  const start = o => { const L = place(); RN = H0; B.set(o && o.b || L.b); return L; };
  const last = (dy = 0) => { const L = PLACE, o = dy * W, n = RN * W; for (let i = 0; i < L.si.length; i++) if (L.si[i] + o < n) B[L.si[i] + o] = L.sv[i]; };          // (dy: how far down they have been left)
  const show = () => { if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cg = cv.getContext('2d'); im = cg.createImageData(W, H); px = new Uint32Array(im.data.buffer); } lut[0] = 0; for (let i = 0, n = RN * W; i < n; i++) px[i] = lut[B[i]]; };
  const lay = (g, k) => { cg.putImageData(im, 0, 0, 0, 0, W, RN); g.save(); g.globalAlpha = k; g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, W, RN, -M, -M, W, RN); g.restore(); };
  const Lz = a => a.blows.map(b => b.L), burst = (t, z, hold, fall) => (t < z ? 0 : clamp((t - z) / 0.05, 0, 1) * (1 - K(t, z + hold, fall)));

  // ================================================================ the last hour
  const ROWS = {}; function rows() {
    if (ROWS.L) return ROWS; ROWS.P = [bar(170, 13, 41), bar(250, 16, 42), bar(110, 10, 43), bar(320, 20, 44), puff(150, 40, 9, 45, 0.86), puff(96, 28, 6, 47, 0.86)]; ROWS.L = [];
    for (let i = 0; i < 30; i++) { const h = j => hash2(i, j, 46), q = (i + h(1)) / 30; ROWS.L.push({ s: q < 0.4 ? (h(3) < 0.5 ? 3 : 1) : Math.floor(h(3) * 3), x: h(2) * 980 - 200, y: 6 + 166 * Math.pow(q, 0.66), v: 1.6 + 3.4 * (1 - q), n: q > 0.6 }); }
    ROWS.L.push({ s: 4, x: 452, y: 156, v: 0.8, n: true }, { s: 5, x: 600, y: 164, v: 0.8, n: true }, { s: 5, x: 236, y: 165, v: 0.8, n: true }); return ROWS;
  }
  const NIGHT = {};
  NIGHT.three = {
    floor: '#40348a', veil: [[0, 'rgba(20,10,52,0.3)'], [0.55, 'rgba(24,12,56,0.34)'], [1, 'rgba(8,4,26,0.72)']], make: rows,
    draw(a, t) {
      const [b0, b1, b2, z] = Lz(a), X = slCB(a).x, whole = slWhole(a), rise = 0.16 * K(t, b0, 0.4) + 0.14 * K(t, b1, 0.4) + 0.14 * K(t, b2, 0.4), hush = whole ? K(t, z - 0.5, 0.3) * (1 - K(t, z, 0.05)) : 0, sun = whole ? burst(t, z, 0.5, 1.5) : 0, day = clamp(rise * (1 - 0.6 * hush) + 0.06 + (whole && t > z ? 0.3 * K(t, z, 0.3) : 0) + 0.62 * sun, 0, 1), R = rows();
      base([[0, '#05041a'], [0.3, '#0c0a34'], [0.55, '#1c1450'], [0.75, '#38205e'], [0.88, '#5e2c68'], [0.96, '#8c3c66'], [1, '#b4545c']], [[0, '#1a1550'], [0.3, '#34246e'], [0.52, '#643684'], [0.7, '#a24a80'], [0.84, '#d4686c'], [0.94, '#eb9058'], [1, '#f2b468']], day);
      sea('#5a3068', '#120c3a', '#e08c5c', '#48286c', day); stones(mix('#0c0826', '#2a164c', day), mix('#1c143e', '#5c2c62', day), mix('#5a3a7a', '#ffb468', day));
      clouds(CA, mix('#1a123e', '#4c2a6c', day), mix('#3c3270', '#8a4c88', day), 1, '#c05070', '#f8a858', 0.3 + 0.7 * day); clouds(CB, mix('#140e34', '#3c2262', day), mix('#302860', '#74407e', day), 1, '#d85c64', '#ffc070', 0.4 + 0.6 * day); rays('#ffc070', 0.1 + 0.16 * sun);
      start(); const wind = 1 + 10 * (whole ? Math.max(0, t - z) * Math.exp(-(t - z) * 1.3) : 0); for (const c of R.L) blit(R.P[c.s], ((c.x + t * c.v + 200) % 980) - 200 + (c.x + 60 < X ? -1 : 1) * wind, c.y - (c.s < 4 ? 5 * sun : 0), c.n ? CB : CA); fan(X, t, clamp(rise * 1.3 * (1 - hush) + 1.1 * sun, 0, 1.4), 0.8 + 0.5 * sun); last(); show();
      stars(t, 1 - 0.85 * day, 260); glints(t, X, 0.25 + 0.75 * day); motes(t, 0.5 + 0.5 * day, 26);
    },
  };

  // ================================================================ everything turns
  const TR = []; for (let i = 0; i < 620; i++) { const h = j => hash2(i, j, 841), r = 38 + 560 * Math.pow(h(1), 0.7); TR.push({ r, A: h(2) * TAU, c: h(3) < 0.55 ? 0 : h(3) < 0.8 ? 1 : 2, a: 0.4 + 0.6 * h(4), w: h(5) < 0.16 ? 2 : 1, l: 0.6 + 0.8 * h(6) }); } TR.sort((p, q) => q.r - p.r);
  const TC = [['#5468c8', '#a4b4ff', '#f0f2ff'], ['#a0586c', '#f0a070', '#ffe6b8'], ['#8c4c94', '#d890d0', '#ffe4f8']].map(r => r.map(C));
  NIGHT.elbow = {
    floor: '#3a4a9c', veil: [[0, 'rgba(10,18,64,0.26)'], [0.55, 'rgba(12,16,60,0.3)'], [1, 'rgba(4,6,26,0.74)']],
    make() { place(); },
    turn(a, t) { const z = a.blows[1].L; let s = 0.03 * (t - a.t0); if (!slWhole(a)) return s; s += 0.85 * Math.pow(clamp((t - z + 0.44) / 0.44, 0, 1), 2.4); if (t > z) s += 1.15 * (1 - Math.exp(-(t - z) * 3.1)); return s; },
    draw(a, t) {
      const z = a.blows[1].L, c = slCB(a), whole = slWhole(a), hot = whole ? burst(t, z, 0.35, 1.0) : 0, spin = whole ? K(t, z - 0.44, 0.4) * (1 - K(t, z + 0.8, 0.8)) : 0, warm = clamp(0.25 * spin + 0.75 * hot, 0, 1);
      base([[0, '#030616'], [0.3, '#071230'], [0.55, '#0e2450'], [0.75, '#1e3a70'], [0.9, '#3a5088'], [1, '#6a6c9c']], [[0, '#120a34'], [0.3, '#28164e'], [0.55, '#50266a'], [0.75, '#843a70'], [0.9, '#b85868'], [1, '#e08c60']], warm);
      sea('#40588c', '#0a1238', '#d88460', '#2c2060', warm); stones(mix('#060a24', '#24123e', warm), mix('#142048', '#542a5c', warm), mix('#5068a4', '#ffb468', warm)); rays('#ffd090', 0.14);
      start(); last(); show(); const now = this.turn(a, t);
      const A0 = whole && t > z - 0.44 ? lerp(this.turn(a, z - 0.44), now, K(t, z + 0.5, 0.95)) : now - 0.004;
      for (const s of TR) {          // (each star, and as much of its way round as the eye has kept)
        const l = Math.max(0, now - A0) * s.l, len = l * s.r, fresh = clamp(len / 5, 0, 1), al = s.a * (0.75 + 0.25 * Math.sin(t * 3 + s.r)) * (1 - 0.2 * warm), R = TC[warm > 0.3 && s.r < 90 + 330 * hot && s.c === 0 ? 1 : s.c], n = Math.max(1, Math.ceil(len)), A1 = s.A - now; if (s.r > 560) continue;
        const dA = l / n, cd = Math.cos(dA), sd = Math.sin(dA), wide = s.w > 1, a0 = al * 256; let u = Math.cos(A1 + l * (n - 1) / n) * s.r, v = Math.sin(A1 + l * (n - 1) / n) * s.r;          // (turned back a step at a time; there can be a hundred thousand dots of this)
        for (let j = n - 1; j >= 0; j--) {
          const x = Math.round(c.x + u) + M, fy = c.y + v, z = HZ - 3 - fy, w = u * cd + v * sd; v = v * cd - u * sd; u = w; if (z < 0 || x < 0 || x >= W) continue; const y = Math.round(fy) + M; if (y < 0) continue;
          const k = j / n, col = k > 0.6 ? R[0] : k > 0.22 ? R[1] : R[2], f = (z < 18 ? z / 18 : 1) * a0 * (1 - k * 0.6) | 0; let i = y * W + x; if (onSky(B[i])) { const q = px[i], r0 = q & 255, g0 = q >> 8 & 255, b0 = q >> 16 & 255; px[i] = 0xff000000 | b0 + ((col[2] - b0) * f >> 8) << 16 | g0 + ((col[1] - g0) * f >> 8) << 8 | r0 + ((col[0] - r0) * f >> 8); }
          if (wide && k < 0.7 && y > 0 && onSky(B[i -= W])) { const e = f * (1 - k) | 0, q = px[i], r0 = q & 255, g0 = q >> 8 & 255, b0 = q >> 16 & 255; px[i] = 0xff000000 | b0 + ((col[2] - b0) * e >> 8) << 16 | g0 + ((col[1] - g0) * e >> 8) << 8 | r0 + ((col[0] - r0) * e >> 8); }
        } if (fresh < 1 && s.w > 1) { const x = c.x + Math.cos(A1) * s.r, y = c.y + Math.sin(A1) * s.r; for (const [i, j] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) dot(x + i, y + j, R[1], al * 0.5 * (1 - fresh)); }
      }
      glints(t, c.x, 0.12 + 0.88 * warm, 110, 1, warm > 0.2 ? GL : ['#c8d8ff', '#8ca4e8', '#5a74c0', '#3c5090'].map(C)); motes(t, 0.35 + 0.65 * warm, 24);
    },
  };

  // ================================================================ every star there is
  const MILK = {}; function milk() {
    if (MILK.b) return MILK; const b = new Uint8Array(place().b); for (let y = -M; y < HZ - 4; y++) for (let x = -M; x < W - M; x++) { const u = (x - 150) * 0.86 + (y - 60) * 0.5, v = -(x - 150) * 0.5 * 0.62 + (y - 78) * 0.9 + 15 * Math.sin(u * 0.012 + 1), q = fbm(u / 46, v / 30, 851), w = 40 + 22 * vn(u / 90, 3, 852), d = Math.abs(v) / w, rift = Math.abs(v + 7 + 16 * (vn(u / 38, 5, 853) - 0.5)) / (5 + 11 * vn(u / 24, 7, 854)); let e = (1 - d * d) * (0.45 + 0.95 * q); if (rift < 1) e *= 0.25 + 0.75 * rift; e *= clamp((HZ - 10 - y) / 70, 0, 1); const n = Math.floor(e * 6.2 + (bayer(x, y) - 0.5) * 0.95); if (n > 0) b[(y + M) * W + x + M] = OWN + Math.min(5, n - 1) + (vn(u / 60, v / 40, 855) + (bayer(x, y) - 0.5) * 0.34 + (vn(u / 14, v / 11, 857) - 0.5) * 0.3 > 0.52 ? 6 : 0); }
    for (let i = 0; i < 2600; i++) { const h = j => hash2(i, j, 856), x = Math.floor(h(1) * W), y = Math.floor(h(2) * (HZ + M - 20)), o = y * W + x, v = b[o]; if (h(3) < (v >= OWN ? 1 : 0.16)) b[o] = OWN + 12 + Math.floor(h(4) * 4); }
    MILK.P = [puff(190, 62, 13, 61, 0.9), puff(240, 74, 15, 62, 0.92), puff(150, 50, 10, 63, 0.9), puff(120, 40, 8, 64, 0.9)]; MILK.L = []; for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, 66), n = i > 6; MILK.L.push({ s: Math.floor(h(1) * 4), x: -90 + (n ? (i - 7) / 9 : i / 7) * 780 + 40 * h(2), y: n ? 172 + 9 * h(3) : 158 + 10 * h(3), n, v: n ? 1.6 : 0.7 }); } MILK.b = b; return MILK;
  }
  NIGHT.roof = {
    floor: '#34308c', veil: [[0, 'rgba(10,8,46,0.32)'], [0.55, 'rgba(14,10,52,0.36)'], [1, 'rgba(5,3,24,0.74)']], make: milk,
    draw(a, t) {
      const z = a.blows[0].L, whole = slWhole(a), O = milk(), g = slR0(a), f = whole ? slFar(a, t) : { w: 0, s: 0, x: g.x, y: 40 }, near = whole ? Math.pow(f.w, 0.6) * (t < z ? 1 : 0) : 0, hit = whole ? burst(t, z, 0.3, 1.7) : 0, warm = clamp(0.4 * near + hit, 0, 1), run = whole ? K(t, z - SL_FAR, 0.4) * (1 - K(t, z + 0.3, 0.6)) : 0;
      base([[0, '#04031a'], [0.35, '#0a0a36'], [0.6, '#16165a'], [0.8, '#2c2672'], [0.93, '#4c3a86'], [1, '#6c4c90']], [[0, '#170a32'], [0.35, '#321450'], [0.6, '#662a68'], [0.8, '#a84462'], [0.93, '#dc7850'], [1, '#f0a45c']], warm);
      ['#1a1c5c', '#2a2c7c', '#40409c', '#6458b4', '#8c74c0', '#b898d0'].forEach((q, i) => { const c = mix(mix(q, '#20154c', 0.45 * run), '#8c3c68', 0.35 * warm); lut[OWN + i] = P(c); lut[OWN + 6 + i] = P(mix(c, ['#3c1c6c', '#5c2880', '#843c8c', '#b05490', '#d47898', '#f0a8a8'][i], 0.62 * (1 - 0.4 * run))); }); ['#8c84c8', '#c4b8ec', '#f4eeff', '#ffd8a8'].forEach((q, i) => { lut[OWN + 12 + i] = P(mix(q, '#2c2468', 0.72 * run)); });
      sea('#4c3c84', '#0c0a34', '#e48c58', '#3a1c5c', warm); stones(mix('#08061f', '#241038', warm), mix('#181440', '#602a50', warm), mix('#5c50a0', '#ffb060', warm));
      clouds(CA, mix('#1c1854', '#5c2860', warm * 0.8), mix('#5850a4', '#a4587c', warm * 0.6), 1, '#d4586c', '#ffb868', 0.1 + 0.9 * warm); clouds(CB, mix('#121042', '#3c1a50', warm * 0.8), mix('#7068bc', '#a85878', warm * 0.6), 1, '#e06454', '#ffd07c', 0.06 + 0.94 * warm); rays('#ffc070', 0.16);
      start(O); const blow = whole && t > z ? 1 - Math.exp(-(t - z) * 3.2) : 0; for (const c of O.L) { const S = O.P[c.s], cx = c.x + S.w / 2 + t * c.v, d = cx - g.x - 20, go = blow * 130 * Math.exp(-Math.abs(d) / 170) * (d < 0 ? -1 : 1); blit(S, cx - S.w / 2 + go, c.y - S.h * 0.62 + 5 * blow * Math.exp(-Math.abs(d) / 130), c.n ? CB : CA); } if (hit > 0) fan(g.x + 14, t, 0.9 * hit, 0.9); last(); show();
      stars(t, (1 - 0.8 * run) * (1 - 0.6 * warm), 420); glints(t, lerp(g.x + 60, g.x + 14, f.w), 0.1 + 0.9 * warm, 130, 1.2); motes(t, 0.3 + 0.7 * warm, 24, g.x + 60);
    },
  };

  // ================================================================ the sky opens its wings
  const WG = {}, WW = 1160, WX = 580; function wings() {
    if (WG.D) return WG; const D = WG.D = new Uint8Array(WW * (HZ + M + 1)), put = (x, y, v) => { x = Math.round(x) + WX; y = Math.round(y) + M; if (x >= 0 && x < WW && y >= 0 && y <= HZ + M) D[y * WW + x] = v; };
    // a bone that goes up from the shoulder, over and out, and three rows of feathers hanging from it, the longest the furthest out. v: how far from the shoulder (0..6) and how lit (0..3)
    const BZ = [[8, 190], [40, 92], [112, 88], [176, 112]], bone = u => { const v = 1 - u, q = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map(c => q.reduce((n, w, i) => n + w * BZ[i][c], 0)); };
    for (const m of [-1, 1]) {
      for (const [row, n, L0, L1, wd] of [[2, 17, 44, 176, 10], [1, 14, 28, 96, 9], [0, 11, 15, 46, 8]]) for (let i = 0; i < n; i++) {
        const k = i / (n - 1), A = lerp(1.42, 0.1, Math.pow(k, 0.8)) + row * 0.03, L = lerp(L0, L1, Math.pow(k, 1.3)) * (0.93 + 0.14 * hash2(i, row, 77)), [bx, by] = bone(0.04 + 0.96 * k), seed = i * 7 + row * 31;
        for (let s = 0; s < L; s += 0.6) { const u = s / L, b = A + 0.3 * u - 0.45 * u * u * k, x = bx + Math.cos(b) * s, y = by + Math.sin(b) * s, w = wd * Math.pow(Math.sin(Math.PI * clamp(0.16 + u * 0.83, 0, 1)), 0.5), nx = -Math.sin(b), ny = Math.cos(b);
          for (let j = -w * 0.6; j <= w * 0.6; j += 0.7) { const e = Math.abs(j) / (w * 0.6), split = vn(s / 8 - e * 1.4, i, seed); if (e > 0.6 && u > 0.35 && split < (e - 0.6) * 1.5) continue; const f = e < 0.12 ? 3 : j < 0 ? (e > 0.8 ? 3 : 2) : e > 0.7 ? 0 : 1, X = m * (x + nx * j), Y = y + ny * j, far = clamp(Math.floor(Math.hypot(x + nx * j, (Y - 180) * 1.1) / 50 + (bayer(Math.round(X) & 3, Math.round(Y) & 3) - 0.5)), 0, 6); put(X, Y, 1 + far * 4 + clamp(f - (u < 0.12 ? 1 : 0), 0, 3)); } }
      }
      for (let u = 0; u <= 1; u += 0.003) { const [x, y] = bone(u), w = 5.5 * (1 - u * 0.6); for (let j = -w; j <= w; j += 0.7) put(m * x, y + j, 1 + clamp(Math.floor(Math.hypot(x, (y - 180) * 1.1) / 50), 0, 6) * 4 + (j < -w * 0.4 ? 3 : j < w * 0.4 ? 2 : 1)); }
    }
    WG.P = [bar(190, 11, 71), bar(120, 8, 72), bar(280, 13, 73)]; return WG;
  }
  NIGHT.scarf = {
    floor: '#74387e', veil: [[0, 'rgba(60,12,44,0.24)'], [0.55, 'rgba(40,8,46,0.28)'], [1, 'rgba(12,3,22,0.74)']], make: wings,
    draw(a, t) {
      const z = a.blows[0].L, whole = slWhole(a), g = a.target, O = wings(), s = t - z, open = whole ? clamp((s - 0.02) / 0.5, 0, 1) : 0, hold = whole ? 1 - K(t, z + 1.35, 1.0) : 1, hot = whole && s > 0 ? Math.exp(-s * 1.7) : 0, warm = whole && s > 0 ? clamp(0.35 + 0.65 * hot, 0, 1) * hold : 0;
      base([[0, '#0c0318'], [0.3, '#200828'], [0.55, '#400e34'], [0.75, '#6c1a3c'], [0.9, '#a03240'], [1, '#d05c44']], [[0, '#1c0828'], [0.3, '#3c1238'], [0.55, '#6c1e40'], [0.75, '#a43444'], [0.9, '#d86046'], [1, '#f49c54']], warm);
      sea('#90303e', '#1a0826', '#f09050', '#501a40', warm); stones(mix('#10041a', '#2c0c28', warm), mix('#2c0e2c', '#642038', warm), mix('#8c3444', '#ffb060', warm));
      for (let d = 0; d < 7; d++) { const on = clamp(open * 9 - d, 0, 1) * hold, w = d / 6; ['#1c0726', '#34102e', '#521a38', '#74283e'].forEach((q, i) => { const dim = mix(q, at([[0, '#2c0c2c'], [1, '#581a38']], w), 0.35), up = [at([[0, '#c03c48'], [1, '#601438']], w), at([[0, '#ec6c48'], [1, '#8c2040']], w), at([[0, '#ffa450'], [1, '#c03c48']], w), at([[0, '#ffdc88'], [1, '#f08050']], w)][i]; lut[OWN + d * 4 + i] = P(mix(dim, up, on * (0.72 + 0.28 * hot))); }); }
      clouds(CA, mix('#2c0a2c', '#5c1c3c', warm), mix('#54183c', '#8c3448', warm), 1, '#c04048', '#ff9c50', 0.45 + 0.55 * warm); clouds(CB, '#240828', '#4c163a', 1, '#d85048', '#ffb460', 0.5 + 0.5 * warm); rays('#ffc070', 0.14);
      start(); const cx = g.x + 14, beat = whole && s > 0 ? 4 * Math.sin(s * 7) * Math.exp(-s * 1.2) : 0; for (let y = 0; y < HZ + M - 3; y++) { const i0 = y * W, D = O.D, y1 = clamp(Math.round(y + beat * Math.abs(y - 215) / 90), 0, HZ + M), o1 = y1 * WW + WX - Math.round(cx) - M; for (let x = 0; x < W; x++) { const v = D[o1 + x]; if (v && o1 + x >= y1 * WW && o1 + x < (y1 + 1) * WW) B[i0 + x] = OWN + v - 1; } }
      for (let i = 0; i < 9; i++) { const h = j => hash2(i, j, 74), S = O.P[Math.floor(h(1) * 3)]; blit(S, ((h(2) * 980 + t * (1 + 2 * h(3))) % 980) - 220, 166 + 20 * h(4) - S.h / 2, i % 2 ? CB : CA); } last(); show();
      stars(t, 0.6 * (1 - warm), 90); glints(t, whole && s > 0 ? sisBirdAt(a, sisT(a, t)).x : 320, 0.3 + 0.7 * warm, 120, whole && s > 0 ? 1 : 2.4); motes(t, 0.5 + 0.5 * warm, 28);
    },
  };

  // ================================================================ a ring over the ring
  const LID = {}, LW = 1060, LX = 530; function lid() {
    if (LID.T) return LID; const n = LW * (HZ + M), R = LID.R = new Uint8Array(n), T = LID.T = new Uint8Array(n), X = LID.X = new Uint8Array(128 * 256);
    for (let y = -M; y < HZ; y++) { const d = HZ - y + 3.5, Z = 100 / d - 2.45, i0 = (y + M) * LW; for (let x = 0; x < LW; x++) { const u = (x - LX) / d * 0.245, r = Math.hypot(u, Z * 0.86); R[i0 + x] = clamp(Math.round(26 * Math.log(r / 0.12)), 0, 127); T[i0 + x] = Math.floor((Math.atan2(Z * 0.86, u) / TAU + 1) * 256) & 255; } }          // (how far from the middle of the hole each dot of the sky is, and which way: worked out once)
    for (let r = 0; r < 128; r++) for (let q = 0; q < 256; q++) { const rr = 0.12 * Math.exp(r / 26), s = q / 256 * 8 + Math.log(rr) * 1.6, v = fbm(s, r / 11, 861, 8), w = fbm(s + 0.12, r / 11 - 0.35, 861, 8); X[r * 256 + q] = clamp(Math.round((v - 0.5) * 11 + (v - w) * 26 + 3.4), 0, 7) + (rr < 0.82 + 0.5 * (v - 0.4) ? 16 : 0); }
    return LID;
  }
  NIGHT.circle = {
    floor: '#4a2e80', veil: [[0, 'rgba(26,10,48,0.3)'], [0.55, 'rgba(26,8,46,0.36)'], [1, 'rgba(8,3,24,0.74)']], make: lid,
    draw(a, t) {
      const E = slLapEnd(a), whole = slWhole(a), L = sisLapPts(a), O = lid(), T = sisT(a, t), n = a.sisLaps || 2, ang = sisLapAng(a, Math.min(T, E)), laps = ang / TAU, lit = clamp(laps / (n - 0.02), 0, 1), end = whole ? burst(T, E, 1.0, 0.5) : 0, warm = clamp(0.1 + 0.42 * lit + 0.48 * end, 0, 1) * (whole && T > E + 1 ? 1 - 0.8 * K(T, E + 1, 0.4) : 1), cx = L.cx + 26, rot = Math.floor(ang / TAU * 256 * 0.55 + t * 5), her = Math.floor((1 - ang / TAU % 1) * 256) & 255;
      base([[0, '#060418'], [0.6, '#0c062a'], [0.86, '#180a3a'], [0.95, '#401848'], [1, '#7c3450']], [[0, '#180828'], [0.6, '#2a0c38'], [0.86, '#541844'], [0.95, '#b04c44'], [1, '#f49c50']], warm);
      // (tone by tone, and four times over: further from the fire, nearer, nearest)
      const G = [['#0e0824', '#160c30', '#20123c', '#2c1848', '#3a2054', '#4a2a5e', '#5e3468', '#744070'], ['#1c0a2c', '#2c0f38', '#441842', '#62224a', '#842f50', '#a84052', '#c85650', '#e4744e'], ['#38102e', '#58183a', '#802644', '#ac3a4a', '#d4564a', '#f07c4a', '#fca454', '#ffc868']]; for (let i = 0; i < 8; i++) { lut[OWN + i] = P(mix(G[0][i], G[1][i], 0.35 * warm)); lut[OWN + 8 + i] = P(mix(G[0][i], G[1][i], clamp(warm * 1.5, 0, 1))); lut[OWN + 16 + i] = P(mix(G[1][i], G[2][i], clamp(warm * 1.3, 0, 1))); }
      sea('#6c2c50', '#140826', '#f09450', '#4c1840', warm); stones(mix('#0a0418', '#260a20', warm), mix('#241030', '#6c2434', warm), mix('#6a3058', '#ffb058', warm)); rays('#ffb860', 0.2);
      start(); const wide = 0.16 * lit + 0.42 * (whole ? K(T, E, 0.3) : 0), dr = Math.round(26 * Math.log(1 + wide)), gl = new Uint8Array(256); for (let q = 0; q < 256; q++) { const d = Math.min((q - her + 256) & 255, (her - q + 256) & 255); gl[q] = laps > 0.01 && T < E && d < 22 ? 7 : 0; }
      for (let y = 0; y < HZ + M; y++) { const i0 = y * W, o0 = y * LW + LX - Math.round(cx) - M; for (let x = 0; x < W; x++) { const o = o0 + x, r0 = O.R[o], q0 = O.T[o], r = Math.max(0, r0 - dr), v = O.X[r * 256 + ((q0 + rot + (r > 60 ? 0 : (60 - r) >> 1)) & 255)]; if (v & 16) continue; const e = r - 50 - gl[q0], near = e < 4 ? 2 : e < 15 ? 1 : 0; B[i0 + x] = OWN + near * 8 + (v & 7); } }
      if (end > 0) fan(cx, t, 0.75 * end, 0.8); last(); show(); stars(t, 0.95, 420); glints(t, cx, 0.15 + 0.85 * warm, 140, 1.4); motes(t, 0.4 + 0.6 * warm, 34, cx, 260);
    },
  };

  // ================================================================ up through all of it
  const UPP = {}; function decks() {
    if (UPP.L) return UPP; UPP.P = [puff(230, 66, 15, 81, 0.88), puff(180, 54, 12, 82, 0.88), puff(260, 44, 15, 83, 0.86, 0.8), puff(130, 40, 9, 84, 0.88)]; UPP.L = [];
    for (const [row, alt, n, z, s0] of [[0, 34, 6, 0.9, 1], [1, 92, 6, 1.15, 0], [2, 186, 5, 1.0, 2], [3, 212, 6, 1.35, 0], [4, 330, 6, 1.5, 0]]) for (let i = 0; i < n; i++) { const h = j => hash2(i, j + row * 11, 86); UPP.L.push({ s: (s0 + Math.floor(h(1) * 3)) % 4, x: -100 + (i + h(2) * 0.8) / n * 800, alt: alt + 18 * (h(3) - 0.5), z, n: row % 2 === 1 || row === 4, v: 1 + z }); }
    UPP.L.sort((p, q) => p.z - q.z); return UPP;
  }
  const MOON = { x: 214, alt: 372, r: 30 };
  NIGHT.up = {
    floor: '#2e3890', veil: [[0, 'rgba(8,12,52,0.32)'], [0.55, 'rgba(12,14,56,0.36)'], [1, 'rgba(4,5,26,0.74)']], make: decks,
    // (how far she has gone up, and the sky with her. When it all comes down, so does the sky; then it goes by again, slower, as she takes the stairs)
    high(a, t) { if (!slWhole(a)) return 0; const [, , z] = Lz(a), f = T => Math.max(0, sisPathAt(a, T).up - 14), h = (f(t) * 2 + f(t - 0.05) + f(t - 0.1)) / 4; return 1.75 * h * (t < z ? 1 : (1 - K(t, z, 0.2)) + 0.5 * K(t, z + 0.45, 0.35)); },
    draw(a, t) {
      const [b, , z] = Lz(a), whole = slWhole(a), O = decks(), g = a.target, S = this.high(a, t), v = (S - this.high(a, t - 0.05)) / 0.05, over = whole && t < z + 0.2 ? clamp((S - 24) / 100, 0, 1) : 0, left = whole && t < z + 0.2 ? Math.round(S * 0.8) : 0, fall = whole ? burst(t, z + 0.2, 0.25, 1.2) : 0, coil = whole ? K(t, b, 0.15) * (1 - K(t, z + 0.5, 0.6)) : 0, warm = clamp(0.4 * coil + 0.75 * fall, 0, 1), hi = clamp(S / 260, 0, 1);
      const dk = [[0, mix('#050a26', '#02041a', hi)], [0.4, mix('#0c1c4c', '#060c30', hi)], [0.7, mix('#1c3872', '#0e1a50', hi)], [0.9, mix('#3c5894', '#1c2e70', hi)], [1, mix('#7484b0', '#2a3e84', hi)]];
      base(dk, [[0, '#120a34'], [0.4, '#2c1850'], [0.7, '#643068'], [0.9, '#b45468'], [1, '#e88c5c']], warm * (1 - 0.6 * hi));
      clouds(CA, mix('#1c2c68', '#4c2c60', 0.5 * warm), '#6880c4', 1, '#b8507c', '#f8a068', 0.08 + 0.8 * warm); clouds(CB, mix('#141e54', '#3c1e54', 0.5 * warm), '#8ca4e0', 1, '#d45c60', '#ffb870', 0.06 + 0.86 * warm);
      ['#7c90cc', '#a8bae6', '#ccd8f4', '#8ea2d8'].forEach((q, i) => { lut[OWN + i] = P(C(q)); }); lut[OWN + 4] = P(C('#26387c'));
      sea('#5070a8', '#0a1238', '#e08858', '#30205c', warm); stones(mix('#060a26', '#24103c', warm), mix('#16244e', '#562a5a', warm), mix('#6c84c0', '#ffb468', warm));
      const L0 = start(); if (left > 0) RN = H; if (S > 1) for (let y = -M; y <= Math.min(HZ + left, H - M - 1); y++) { const i0 = (y + M) * W; for (let x = 0; x < W; x++) B[i0 + x] = SKY + Math.floor(clamp((y + M + (((x >> 1) + y) & 1 ? 1.9 : -1.9) - S * 0.12) / (HZ + M), 0, 0.9999) * SKN); }
      // (what they are leaving goes down as one piece: the sea, the ring, and the stones on the edge of it)
      if (left > 0) { const k = clamp(left / 16, 0, 1); lut[OWN + 5] = P(mix('#0c1138', '#2c1644', warm)); lut[OWN + 6] = P(mix('#2c3c74', '#a05468', warm)); for (let y = HZ + left + 1; y < H - M; y++) { const i0 = (y + M) * W, y1 = y - left, o0 = (y1 + M) * W; for (let x = 0; x < W; x++) { const v = y1 < H0 - M ? L0.b[o0 + x] : 0; B[i0 + x] = v || (bayer(x, y) < k ? (y1 - rim(x - M) < 1.5 ? OWN + 6 : OWN + 5) : 0); } } }
      const mx = Math.round(clamp(g.x + 96, 120, 300)), my = Math.round(150 - MOON.alt + S * 0.98), r1 = MOON.r; if (my > -60) for (let j = -r1 - 9; j <= r1 + 9; j++) for (let i = -r1 - 9; i <= r1 + 9; i++) { const r = Math.hypot(i, j), x = mx + i + M, y = my + j + M; if (y < 0 || y > HZ + M || x < 0 || x >= W) continue; const o = y * W + x; if (r > r1) { if (r < r1 + 8 && bayer(x, y) > (r - r1) / 8 * 0.9 + 0.15) B[o] = OWN + 4; continue; } const q = vn(i / 8 + 20, j / 7 + 20, 871), e = Math.hypot(i - 9, j - 7) / r1 + (bayer(x, y) - 0.5) * 0.12; B[o] = OWN + (q > 0.6 ? (e > 1 ? 0 : 3) : e > 1.02 ? 0 : e > 0.66 ? 1 : 2); }
      for (const k of O.L) { const Q = O.P[k.s], y = 176 - k.alt + S * k.z - Q.h * 0.6; if (y > HZ || y < -M - Q.h) continue; const px0 = ((k.x + t * k.v + 160) % 960) - 160, d = px0 + Q.w / 2 - g.x, part = S > 4 ? 46 * Math.exp(-Math.abs(d) / 80) * (d < 0 ? -1 : 1) * clamp(S / 60, 0, 1) : 0; blit(Q, px0 + part, y, k.n ? CB : CA); } last(left);
      // (and once she is through them they have closed underneath: nothing down there but the tops of the clouds)
      if (over > 0) { const y0 = lerp(352, 196, smooth(over)); for (let r = 0; r < 6; r++) { const y = Math.round(y0 + r * 27 + r * r * 2); if (y > 366) break; for (let y1 = Math.max(0, y + 26); y1 < Math.min(H - M, y + 70); y1++) B.fill((r & 1 ? CB : CA) + 5 + (y1 & 1), (y1 + M) * W, (y1 + M) * W + W); for (let i = 0; i < 6; i++) { const h = j => hash2(i, j + r * 7, 88), Q = O.P[Math.floor(h(1) * 3)]; blit(Q, -130 + (i + 0.6 * h(2)) / 6 * 860 + (r & 1 ? 1 : -1) * t * 3, y - 14 + 10 * h(3), r & 1 ? CB : CA, H - M - 1); } } }
      show(); stars(t, (0.75 + 0.25 * hi) * (1 - 0.5 * warm * (1 - hi)), 420); if (hi > 0.3) for (let i = 0; i < 420; i += 2) { const s = STARS[i]; dot((s.x * 1.37 + 90) % W - M, ((s.y * 1.9 + S * 0.25) % 220) - M, s.c, s.a * (hi - 0.3) * 1.2); }
      if (Math.abs(v) > 60) { const n = Math.min(70, Math.abs(v) * 0.09), l = clamp(Math.abs(v) * 0.055, 8, 46); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 873), y = ((h(1) * 330 + S * (2.2 + 2 * h(2))) % 330) - 70, x = h(3) * W - M; for (let j = 0; j < l; j++) dot(x, y + j, [214, 226, 255], 0.4 * h(4) * (1 - Math.abs(j / l - 0.5) * 2), true); } }
      if (over <= 0) glints(t, g.x, 0.15 + 0.85 * warm, 110, 1, warm > 0.15 ? GL : ['#e4ecff', '#a4b8f0', '#6c84c8', '#40549c'].map(C)); motes(t, 0.35 + 0.65 * warm, 24);
    },
  };

  // ================================================================ lights in the north (the spinny one: js/foes/lastspar-fx.js)
  const NL = { E: new Float32Array(128), r: new Float32Array(720), x: null };
  for (let i = 0; i < 128; i++) NL.E[i] = i < 6 ? 0.55 + 0.09 * i : Math.pow(1 - i / 128, 1.25);
  NIGHT.spin = {
    floor: '#33508c', veil: [[0, 'rgba(8,26,56,0.24)'], [0.55, 'rgba(10,18,54,0.3)'], [1, 'rgba(4,6,26,0.72)']], CY: 98,
    make() {
      place(); if (NL.A) return; const n = W * 2, A = NL.A = new Uint16Array(n * (HZ + M + 1)), D = NL.D = new Uint16Array(n * (HZ + M + 1));          // (from the middle of the crown: which way each dot lies, and how far)
      for (let y = 0; y <= HZ + M; y++) for (let x = 0; x < n; x++) { const dx = x - W, dy = (y - M - this.CY) * 1.15; A[y * n + x] = Math.floor(((Math.atan2(dy, dx) / TAU + 1) % 1) * 720) % 720; D[y * n + x] = Math.min(799, Math.floor(Math.hypot(dx, dy))); }
    },
    draw(a, t) {
      if (!NL.A) this.make(); const [q0, q1, L] = ospTs(a), g = a.target, on = !(a.done && a.bi < 1), k3 = (at, d) => { const u = clamp((t - at + d) / (d + 0.5), 0, 1); return 1 - Math.pow(1 - u, 2.6); }, n = on ? k3(q0, 0.22) + k3(q1, 0.22) + k3(L, 0.2) : 0, hot = on ? burst(t, L, 0.5, 1.1) : 0, kc = on ? K(t, L - 0.04, 0.34) * (1 - K(t, L + 0.9, 0.7)) : 0, wake = K(t, a.t0 + 1.3, 1.1), warm = clamp(hot, 0, 1);
      base([[0, '#02040f'], [0.35, '#051026'], [0.6, '#0a1e3e'], [0.8, '#14365a'], [0.93, '#2a5a74'], [1, '#4c8088']], [[0, '#0c0a2c'], [0.35, '#1e1444'], [0.6, '#40205e'], [0.8, '#743866'], [0.93, '#b06064'], [1, '#e49a68']], warm);
      sea('#2c6474', '#081236', '#d8946c', '#2a1f5c', warm); stones(mix('#050b22', '#22123c', warm), mix('#103046', '#542e58', warm), mix('#3c8c8c', '#ffba70', warm)); rays('#ffe0a0', 0.12);
      const lo = ['#0c3048', '#14143c', '#0c1030'], hi = ['#d8ffe4', '#48e0b0', '#7468d8'], w0 = ['#5c2c50', '#3c1c50', '#1c1440'], w1 = ['#fff8dc', '#ffbe5c', '#e4508c']; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const q = Math.pow((i + 1) / 7, 0.9); lut[OWN + r * 7 + i] = P(mix(mix(lo[r], hi[r], q), mix(w0[r], w1[r], q), warm)); }
      start(); const e0 = wake * (1 - kc);
      if (e0 > 0.02) for (let c = 0; c < 3; c++) {          // (three folds of it, the far one first)
        const dir = c === 1 ? -1 : 1, sh = dir * (t - a.t0) * (3 + 2 * c) + dir * n * (120 + 40 * c), Y = [126, 154, 180][c], A0 = [15, 20, 13][c], H1 = [88, 104, 84][c], g0 = [0.7, 0.95, 0.8][c];
        for (let x = 0; x < W; x++) {
          const u = x + sh, fold = Math.sin(u / 88 + c * 2.1), yb = Y + A0 * fold + A0 * 0.45 * Math.sin(u / 37 + c * 4 + t * 0.3), tight = 0.5 + 0.5 * Math.abs(Math.cos(u / 88 + c * 2.1)), br = g0 * e0 * clamp(vn(u / 58, c, 881) * 1.9 - 0.42, 0, 1.1) * (1.25 - 0.45 * tight), ray = 0.5 + 0.75 * vn(u / 2.6 * (0.6 + 0.6 * tight), t * 0.9 + c * 9, 882), h = H1 * (0.45 + 0.8 * vn(u / 19, t * 0.5 + c * 7, 883)), e = br * ray * 6.6; if (e < 0.3) continue;
          const y1 = Math.min(HZ + M, Math.round(yb) + M), y0 = Math.max(0, y1 - Math.round(h)), hh = y1 - y0 + 1, f = 127 / Math.max(1, Math.round(h));
          for (let y = y1; y >= y0; y--) { const j = (y1 - y) * f | 0, b = bayer(x, y), v = Math.floor(e * NL.E[j] + (b - 0.5) * 0.95); if (v < 1) continue; const q = j / 127 + (b - 0.5) * 0.16; B[y * W + x] = OWN + (q < 0.1 ? 0 : q < 0.5 ? 7 : 14) + Math.min(6, v - 1); } void hh;
        }
      }
      if (kc > 0.02) {          // (and all of it overhead at once)
        const cx = Math.round(g.x), tn = n * 0.55 + t * 0.03, R = NL.r, w2 = W * 2, D2 = NL.D2 || (NL.D2 = new Float32Array(800)), reach = lerp(60, 250, K(t, L - 0.04, 0.5)); for (let i = 0; i < 720; i++) { const q = ((i / 720 + tn) % 1 + 1) % 1, z = vn(q * 34, 1, 884, 34), y = vn(q * 150, t * 0.8, 885, 150); R[i] = clamp(z * 1.9 - 0.45, 0.04, 1.15) * (0.55 + 0.7 * y); } for (let i = 0; i < 800; i++) D2[i] = clamp((i - 3) / 9, 0, 1) * Math.pow(clamp(1 - (i - 9) / reach, 0, 1), 1.15) * 7.4 * kc;
        for (let y = 0; y <= HZ + M; y++) { let o = y * w2 + W - cx - M, i = y * W; for (let x = 0; x < W; x++, o++, i++) { const d = NL.D[o], b = bayer(x, y), v = Math.floor(D2[d] * R[NL.A[o]] + (b - 0.5) * 0.95); if (v < 1) continue; const q = d / reach + (b - 0.5) * 0.14; B[i] = OWN + (q < 0.24 ? 0 : q < 0.6 ? 7 : 14) + Math.min(6, v - 1); } }
      }
      last(); show(); stars(t, 0.8 * (1 - 0.4 * warm), 300); glints(t, g.x, 0.15 + 0.85 * warm, 110, 1, warm > 0.2 ? GL : ['#d8fff0', '#8cf0d0', '#4cb0a8', '#2c7084'].map(C)); motes(t, 0.3 + 0.7 * warm, 24);
    },
  };

  const of = a => (a && a.move && NIGHT[a.move.sis]) || null;
  return {
    NIGHT, of, W, H, M, HZ,
    // everything there is of it, behind the fighters. k: how much of the night has come down
    draw(g, a, t, k) {
      const O = of(a); if (!O || k <= 0.01) return false; const X = -LPAD - 60, Y = -LPAD - 60, w = AW + LPAD * 2 + 120, h = AH + LPAD * 2 + 120; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.fillStyle = O.floor; g.fillRect(X, Y, w, h); g.globalCompositeOperation = 'source-over';
      const G = g.createLinearGradient(0, HZ, 0, AH); for (const [q, c] of O.veil) G.addColorStop(q, c); g.fillStyle = G; g.fillRect(X, HZ, w, h); g.restore(); O.draw(a, t);
      // (the wet floor has some of the sky in it, just under the edge)
      const c = lut[SKY + SKN - 1]; lay(g, k); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.3; const F = g.createLinearGradient(0, 200, 0, 268), s = `${c & 255},${c >> 8 & 255},${c >> 16 & 255}`; F.addColorStop(0, `rgba(${s},0.5)`); F.addColorStop(0.4, `rgba(${s},0.2)`); F.addColorStop(1, `rgba(${s},0)`); g.beginPath(); g.moveTo(X, 268); for (let x = -40; x <= AW + 40; x += 20) g.lineTo(x, rim(x)); g.lineTo(X + w, 268); g.closePath(); g.fillStyle = F; g.fill(); g.restore(); return true;
    },
    big: Object.keys(NIGHT).map(k => () => NIGHT[k].make()),
  };
})();
// (painted while the fight is being set up, like the places of First Light, so nothing waits for it later)
{ const rs = View.reset; View.reset = function (F) { const r = rs.call(this, F); if (F && F.units && !F.sisStep && F.units.some(u => u.kind === 'sister')) for (const f of SisNights.big) f(); else if (F && F.units && F.units.some(u => /^(lastsis|sister1)$/.test(u.kind))) for (const f of SisNights.big) f(); return r; }; }
