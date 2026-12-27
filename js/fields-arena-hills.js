'use strict';
// THE ARENA, SKY, ROUND 1: HILLS CUT INTO CUBES AND PULLED APART (docs/plan/87, 3.1). Loads after fields-arena-kit.js (the painting worker loads it too).
//   FIELDS.arhills          early in the morning, a long way up. You're standing on a big slab that's been cut out of a hill. Far below, the country it was cut out of, with square holes in it
//     .parts.far[i]         one hill cut into three rows of cubes, the back row first. They drift
//     .parts.whole          the hill nobody's standing on: still in one piece (she cuts it first)
//     .parts.over[i]        the ones that hang over you in the second half
//     .parts.side[i]        the two that shut on you (To Scale), 0 from the left, 1 from the right
//     .parts.lump[i]        single cubes, small to big
//     .parts.bit[i]         little cubes: what flies when something's cut. i: 0 to 3 stone, 4 and 5 grass on top
//     .parts.sheet, .parts.flat   the map: as she holds it up, and lying on the ground as far as you can see
// SRV_AT says where they all are. Everything here only draws. What moves it: js/foes/ar-surveyor-fx.js and ar-surveyor-up.js
//
// The glow over the picture burns out anything pale and wide, so what looks white in the game is about 175 here.
const SRV_HZ = 150, SRV_EDGE = 206, SRV_LIP = 345;          // (the horizon · the far edge of the slab · its near edge)
const SRV_AT = {
  far: [{ x: 162, y: 176, ox: 130, oy: 116, w: 266, h: 134 }, { x: 160, y: 178, ox: 130, oy: 116, w: 266, h: 134 }, { x: 158, y: 182, ox: 130, oy: 116, w: 266, h: 134 }],
  whole: { x: 362, y: 172, ox: 80, oy: 108, w: 160, h: 126 },
  over: [{ x: 232, y: 128, ox: 104, oy: 96, w: 208, h: 112 }, { x: 226, y: 126, ox: 104, oy: 96, w: 208, h: 112 }],
  side: [{ ox: 100, oy: 246, w: 190, h: 268 }, { ox: 90, oy: 246, w: 190, h: 268 }],
  lump: [{ x: 604, y: 196, ox: 52, oy: 66, w: 104, h: 80 }, { x: 498, y: 176, ox: 30, oy: 40, w: 60, h: 48 }, { x: 30, y: 146, ox: 26, oy: 34, w: 52, h: 42 }, { x: 556, y: 150, ox: 16, oy: 20, w: 32, h: 26 }, { x: 272, y: 134, ox: 12, oy: 16, w: 24, h: 20 }, { x: 452, y: 152, ox: 10, oy: 13, w: 20, h: 17 }],
};
const SRV_SH = { w: 54, h: 86 };          // (the sheet: how big it is on the screen)
// the map: how the country lies. h(X, Z) in its own units, the same for the sheet and for the floor
const srvHigh = (X, Z) => 1.0 * Math.exp(-(((X - 1.7) / 1.5) ** 2 + ((Z - 1.2) / 1.2) ** 2)) + 0.86 * Math.exp(-(((X + 2.2) / 1.7) ** 2 + ((Z - 2.6) / 1.5) ** 2)) + 0.7 * Math.exp(-(((X - 0.2) / 2.1) ** 2 + ((Z - 5.2) / 1.6) ** 2)) + 0.9 * Math.exp(-(((X - 4.4) / 1.6) ** 2 + ((Z - 3.8) / 1.9) ** 2)) + 0.8 * Math.exp(-(((X + 5.0) / 1.8) ** 2 + ((Z - 5) / 2.2) ** 2)) + 0.12 * Math.sin(X * 1.9 + Z * 0.7) + 0.1 * Math.sin(Z * 2.3 - X * 1.1);
{
  const dim = (L, k) => arRamp(L.map(h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')));
  const mixL = (L, to, k) => L.map(h => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(h.slice(i, i + 2), 16), parseInt(to.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join(''));
  const AIR = '#a9c4dc', H = {
    rock: ['#161c30', '#222c46', '#33425f', '#475a7a', '#5f7494', '#7c90ac', '#9cadc2', '#bfcbd8', '#dde4ea'], sun: ['#4a3f55', '#6b5768', '#8f7378', '#b39488', '#d2b59c', '#ead2b4', '#f8e8cc', '#fff6e0'],
    grass: ['#14202e', '#1d2e3b', '#2a404b', '#3a565c', '#4d6c6c', '#65847e', '#849e90', '#a8baa6'], lit: ['#46594c', '#61755a', '#84946a', '#abb27e', '#d0cc98', '#ece2b8', '#fff4d8'], soil: ['#0f1220', '#1c1f30', '#2c2c3e', '#40394a', '#5a4b54'],
  };
  const at = (f, k = 0.8) => { const o = {}; for (const n in H) o[n] = dim(f ? mixL(H[n], AIR, f) : H[n], k); o.f = f; return o; }, NEAR = at(0), MID = at(0.2), FARR = at(0.42), AWAY = at(0.6);
  // ================================================================ rock, cut clean: layers of it, each its own thickness and shade, joints down through them
  const layer = (y, sd, t) => { let a = 0, i = 0; while (a < y) { a += t * (0.45 + 1.3 * hash2(i, 1, sd)); i++; } return [i, a - y, t * (0.45 + 1.3 * hash2(i - 1, 1, sd))]; };
  // how light the rock is x along the face and d under its top edge. t: how thick the layers are
  function strata(x, d, sd, t = 7) {
    const w = 2.2 * (arN(x / 19, d / 30, sd) - 0.5) + 1.2 * (arN(x / 6, d / 9, sd + 1) - 0.5), [i, to, th] = layer(Math.max(0, d + w), sd, t), from = th - to, tone = 2.6 * (hash2(i, 2, sd) - 0.5), jw = (14 + 34 * hash2(i, 3, sd)) * t / 7, lean = 1.1 * (hash2(i, 5, sd) - 0.5), jx = (x + from * lean + 40 * hash2(i, 4, sd)) / jw, jn = Math.floor(jx), jo = 0.5 * hash2(jn, i, sd + 5), jf = (jx - jn - jo) * jw, slab = 1.5 * (hash2(jn + (jf < 0 ? -1 : 0), i, sd + 2) - 0.5);
    let v = 4.4 + tone + slab; if (to < 0.9) v -= 2.4; else if (from < 1.1) v += 1.5; if (hash2(jn, i, sd + 6) > 0.42) { if (jf >= 0 && jf < 0.95) v -= 1.8; else if (jf >= 0.95 && jf < 1.9) v += 0.8; } const cr = Math.abs(arN2(x / 17, d / 23, sd + 8) - 0.5); if (cr < 0.012) v -= 1.7; v += 1.1 * (arN(x / 3.4, d / 1.2, sd + 3) - 0.5); return v;
  }
  const px = (c, x, y, R, v) => c.put(x, y, R[clamp(Math.floor(v + 0.25 + bayer(Math.round(x), Math.round(y)) * 0.5), 0, R.length - 1)]);
  // ---- one block of hill, cut on every side. (X, Y): the bottom left corner of its front. o.w wide, o.h high, o.d deep · o.s 1: we see its left side (that's the side the sun's on), -1: its right one · o.up(u, z): how much higher the ground is there (u 0 to 1 across, z 0 at the back to 1 in front)
  //      o.sd · o.P its colors · o.t how thick the layers are · o.path where a path goes over it (u at the back, u in front, how wide) · o.sh how dark its foot gets
  const AX = 0.5, AY = 0.36;
  function block(c, X, Y, o) {
    const { w, h, d } = o, s = o.s || 1, P = o.P || NEAR, sd = o.sd || 1, up = o.up || (() => 0), t = o.t || 7, ax = -AX * d * s, ay = -AY * d, nz = Math.max(2, Math.ceil(Math.abs(ay) * 2.2)), G = P.grass, L = P.lit;
    // the side first: it's behind the front edge
    const n = Math.max(1, Math.round(Math.abs(ax))); for (let i = 0; i < n; i++) { const z = i / n, u = s > 0 ? 0 : 1, bx = (s > 0 ? X : X + w - 1) + ax * (1 - z), top = Y - h + ay * (1 - z) - up(u, z), bot = Y + ay * (1 - z), R = s > 0 ? P.sun : P.rock, m = Math.round(bot - top); for (let j = 0; j < m; j++) { let v = strata(z * d * 0.8 + 300 * sd, j, sd + 7, t); v = s > 0 ? v * 0.72 + 1.5 - 1.2 * j / Math.max(20, h) : v * 0.7 - 1.2 - 0.6 * j / Math.max(20, h); if (j < 2) { px(c, bx, top + j, s > 0 ? L : G, s > 0 ? 4.4 - j : 2 - j); continue; } if (j < 2 + t * 0.55) { px(c, bx, top + j, s > 0 ? P.sun : P.soil, (s > 0 ? 0.8 : 1) + 1.2 * hash2(i, j, sd)); continue; } px(c, bx, top + j, R, v); } }
    // the top
    for (let i = 0; i <= nz; i++) { const z = i / nz; for (let x = 0; x < w; x++) { const u = x / w, g = up(u, z), sx = (up(u + 0.02, z) - up(u - 0.02, z)) / Math.max(1, 0.04 * w), sz = (up(u, z + 0.03) - up(u, z - 0.03)) / Math.max(1, 0.06 * d), PX = X + x + ax * (1 - z), PY = Y - h + ay * (1 - z) - g, k = 0.5 + 1.5 * sx * -1 * -1 - 0 * sz, li = clamp(0.42 + 1.9 * sx - 0.55 * sz * -1 + 0.34 * (arN2(PX / 15, PY / 5, sd + 11) - 0.5), 0, 1); void k; const q = o.path ? Math.abs(u - lerp(o.path[0], o.path[1], z)) * w : 99, tone = arN(PX / 2.2, PY / 1.2, sd + 12) - 0.5; let R = li > 0.5 ? L : G, v = li > 0.5 ? 1 + 3.6 * (li - 0.5) * 2 + 1.3 * tone : 2.4 + 5 * li + 1.8 * tone; if (q < (o.path ? o.path[2] : 0) * (0.4 + 0.6 * z)) { R = P.rock; v = 6.4 + 1.4 * tone; } for (let e = 0; e < 3; e++) px(c, PX, PY + e, R, v); } }
    // the front, in the shade
    for (let x = 0; x < w; x++) { const u = x / w, top = Y - h - up(u, 1), m = Math.round(Y - top); const fr = 1 + Math.round(2.6 * hash2(x >> 1, 5, sd) * hash2(x, 6, sd)), so = fr + t * (0.5 + 0.5 * arN(x / 5, 3, sd + 13)); for (let j = 0; j < m; j++) { const y = top + j; if (j < fr) { px(c, X + x, y, G, j === 0 ? 5.6 + hash2(x, 7, sd) : 3.4 - j * 0.6 + hash2(x, j, sd)); continue; } if (j < so) { px(c, X + x, y, P.soil, 2.6 - (j - fr) * 0.3 + 1.6 * (hash2(x, j, sd + 1) - 0.5)); continue; } px(c, X + x, y, P.rock, strata(x + 100 * sd, j - so, sd, t) - (o.sh ?? 1.3) * j / Math.max(30, h) + (x < 1.5 && s > 0 ? 1.8 : 0) - (x > w - 2 ? 1 : 0)); } }
    // roots, hanging out of the dark ground at the top of the cut
    const nr = Math.round(w / 11 * (o.root ?? 1)); for (let i = 0; i < nr; i++) { const q = k => hash2(i, k, sd + 21); let x = w * q(1), y = Y - h - up(x / w, 1) + 3; const l = t * (0.9 + 2 * q(2)); for (let j = 0; j < l; j++) { x += (q(3) - 0.5) * 0.5 + 0.5 * Math.sin(j * 0.7 + i); if (x < 0 || x > w) break; c.put(X + x, y + j, P.soil[j < l * 0.5 ? 0 : 1]); if (j < l * 0.6) c.put(X + x + 1, y + j, P.soil[4]); } }
    // one hard line down the corner and along the front, where the sun gets to it
    for (let x = 0; x < w; x++) { const y = Y - h - up(x / w, 1); if (hash2(x >> 2, 9, sd) > 0.3) px(c, X + x, y - 1, L, 3.4 + 1.6 * hash2(x, 8, sd)); }
  }
  // ---- things on top. A tree, lit from the left: (x, y) its foot, r how big
  function tree(c, x, y, r, P, sd) {
    for (let j = 0; j < r * 1.1; j++) for (let i = -Math.max(0.5, r * 0.09); i <= Math.max(0.5, r * 0.09); i++) c.put(x + i, y - j, P.soil[i < 0 ? 4 : 1]); const B = []; for (let i = 0; i < 13; i++) { const q = k => hash2(i, k, sd), a = i * 2.4, m = 0.62 * Math.sqrt((i + 0.4) / 13); B.push([x + Math.cos(a) * r * m * 1.25 + (q(1) - 0.5) * r * 0.3, y - r * (1.46 + Math.sin(a) * m * 0.8 + 0.14 * (q(2) - 0.5)), r * (0.36 + 0.2 * q(3))]); } B.sort((a, b) => a[1] - b[1]);
    for (const [bx, by, br] of B) for (let j = -Math.ceil(br); j <= br; j++) for (let i = -Math.ceil(br); i <= br; i++) { const d = Math.hypot(i, j * 1.15) / br; if (d > 1 - 0.22 * hash2(i + 40, j + 40, sd)) continue; const l = (-i * 0.75 - j * 0.6) / br + 0.7 * (hash2((bx + i) >> 1, (by + j) >> 1, sd + 3) - 0.5); if (l > 0.42) px(c, bx + i, by + j, P.lit, 1.2 + 3.4 * l); else px(c, bx + i, by + j, P.grass, 2.4 + 2.6 * l); }
  }
  const fence = (c, x0, y0, x1, y1, P, h = 5) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (h * 1.5))); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); for (let j = 0; j < h; j++) c.put(x, y - j, P.sun[j > h - 2 ? 5 : 3]); } for (let i = 0; i <= Math.abs(x1 - x0); i++) { const k = i / Math.max(1, Math.abs(x1 - x0)), x = lerp(x0, x1, k), y = lerp(y0, y1, k); c.put(x, y - h + 2, P.sun[4]); } };
  // ================================================================ the hill she cut before you got here: one round hill, three rows of cubes
  const HILL = (u, z) => 62 * Math.exp(-(((u - 0.47) / 0.3) ** 2) - ((z - 0.45) / 0.62) ** 2) + 5 * Math.sin(u * 9 + z * 3);
  function row(n) {
    const A = SRV_AT.far[n], c = arPaint(A.w, A.h, A.ox, A.oy), N = 7, cw = 28, gap = 8, P = [AWAY, FARR, FARR][n], z0 = n / 3; for (let i = 0; i < N; i++) {
      const q = k => hash2(i, n, 700 + k), hh = u => HILL((i + u) / N, z0 + 0.16), X = (i - N / 2) * (cw + gap) + (2 - n) * 11 - 6 + 3 * (q(1) - 0.5), Y = -(2 - n) * 13 + 9 * (q(2) - 0.5) - (n === 1 && i === 3 ? 15 : 0) - (n === 0 && i === 4 ? 9 : 0); if (q(3) > 0.9 && i !== 3) continue; const lo = Math.min(hh(0), hh(0.5), hh(1)), base = 13 + lo * 0.72;
      block(c, X, Y, { w: cw, h: base, d: 22, sd: 31 + i * 5 + n * 17, P, t: 4.4, up: (u, z) => HILL((i + u) / N, z0 + z / 3) - lo * 0.98, path: i === 3 || i === 2 ? [i === 3 ? 0.2 : 1.3, i === 3 ? -0.2 : 0.8, 2.4] : null, root: 0.6 }); if (q(4) > 0.52 && i !== 3) tree(c, X + cw * (0.2 + 0.5 * q(5)) - 5, Y - base - (hh(0.4) - lo) - 3, 4 + 3 * q(6), P, 61 + i * 3 + n);
    } return c.done();
  }
  // the one that's still in one piece. A tree on the top of it, and a path up to the tree
  function whole() {
    const A = SRV_AT.whole, c = arPaint(A.w, A.h, A.ox, A.oy), up = (u, z) => 34 * Math.exp(-(((u - 0.52) / 0.27) ** 2)) * (0.72 + 0.28 * Math.sin(Math.PI * (0.2 + 0.6 * z))) + 3 * Math.sin(u * 7 + 1 + z * 2); block(c, -52, 0, { w: 118, h: 40, d: 40, sd: 91, P: MID, t: 6, up, path: [0.5, 0.2, 5] }); tree(c, 4, -84, 11, MID, 97); tree(c, -40, -54, 5, MID, 98); tree(c, 47, -50, 6, MID, 99); fence(c, 20, -72, 60, -51, MID, 5); return c.done();
  }
  // the ones that come and hang over you
  function over(n) {
    const A = SRV_AT.over[n], c = arPaint(A.w, A.h, A.ox, A.oy), up = n ? (u, z) => 17 * Math.exp(-(((u - 0.36) / 0.3) ** 2)) + 3 * Math.sin(u * 8 + z * 2) : (u, z) => 20 * Math.exp(-(((u - 0.6) / 0.26) ** 2)) + 2.6 * Math.sin(u * 9 + 2 + z * 2); block(c, -74, 0, { w: 160, h: 50, d: 34, sd: 111 + n * 7, P: NEAR, t: 7.4, up, path: n ? [0.9, 0.7, 5] : [0.24, 0.1, 5], root: 1.3 }); tree(c, n ? -28 : 26, n ? -72 : -75, 11, NEAR, 117 + n); tree(c, n ? 48 : -48, -58, 7, NEAR, 119 + n); fence(c, n ? 2 : -30, n ? -64 : -60, n ? 40 : 4, n ? -55 : -62, NEAR, 6); return c.done();
  }
  // the two that shut on you: the side that gets you is the cut one, so that's the one we see
  function side(n) { const A = SRV_AT.side[n], c = arPaint(A.w, A.h, A.ox, A.oy), s = n ? 1 : -1, up = (u, z) => 13 * Math.sin(2.4 * u + (n ? 1.4 : 0.2)) + 3 * Math.sin(u * 11 + z * 2); block(c, n ? -14 : -84, 0, { w: 98, h: 178, d: 62, s, sd: 131 + n * 9, P: NEAR, t: 10, up, root: 2, sh: 2 }); tree(c, n ? 34 : -44, n ? -200 : -202, 17, NEAR, 137 + n); tree(c, n ? 62 : -72, -190, 10, NEAR, 139 + n); return c.done(); }
  function lump(n) { const A = SRV_AT.lump[n], c = arPaint(A.w, A.h, A.ox, A.oy), w = [66, 36, 31, 18, 13, 11][n], h = [36, 22, 19, 11, 8, 7][n], d = [36, 20, 17, 11, 8, 7][n], P = [MID, FARR, FARR, AWAY, AWAY, AWAY][n]; block(c, -w * 0.36, 0, { w, h, d, sd: 151 + n * 3, P, t: [6.4, 4.6, 4.2, 3, 2.6, 2.4][n], up: (u, z) => (n < 3 ? 4 : 1) * Math.sin(2.6 * u + n + z), root: n < 3 ? 1 : 0, path: n === 0 ? [0.4, 0.62, 5] : null }); if (n < 3) tree(c, w * 0.12, -h - d * 0.2, [9, 5, 4.4][n], P, 161 + n); return c.done(); }
  // little cubes, exact ones: three faces, three tones. Four of stone, two with grass on them
  function bit(n) { const s = [3, 4, 6, 8, 5, 8][n], w = s * 2 + 3, c = arPaint(w * 2, w * 2, w, w), g = n > 3, a = Math.round(s * 0.5), b = Math.max(1, Math.round(s * 0.36)); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) c.put(x, y, NEAR.rock[y === 0 ? 6 : x === s - 1 || y === s - 1 ? 2 : 3 + (hash2(x, y, 171 + n) > 0.6 ? 1 : 0)]); for (let i = 1; i <= a; i++) { const dy = Math.round(i * b / a); for (let y = 0; y < s; y++) c.put(-i, y - dy, NEAR.sun[y === 0 && !g ? 6 : 4 + (hash2(i, y, 173 + n) > 0.6 ? 1 : 0)]); } for (let j = 1; j <= b; j++) for (let x = 0; x < s; x++) c.put(x - Math.round(j * a / b), -j, g ? NEAR.lit[3 + (hash2(x, j, 175) > 0.5 ? 1 : 0)] : NEAR.rock[7 + (hash2(x, j, 175) > 0.5 ? 1 : 0)]); if (g) for (let x = 0; x < s; x++) { c.put(x, 0, NEAR.grass[5]); if (hash2(x, 3, 177) > 0.4) c.put(x, 1, NEAR.grass[3]); c.put(x, 2, NEAR.soil[1]); } return c.done(); }
  // ================================================================ the map
  // the same country twice: on the sheet from straight above, and on the ground, going away from you. Only the lines, on nothing: 0 none, 1 faint, 2 the thin ones, 3 every fourth, 4 the brightest
  const INK = [0, 1, 2, 3, 4].map(k => (k ? PK(['', '#5f9ccc', '#86c0e6', '#b6e0f4', '#e8f8fc'][k]) : 0));
  function sheet() {
    const W = SRV_SH.w, HH = SRV_SH.h, c = arPaint(W, HH, 0, 0), h = (x, y) => srvHigh((x / W - 0.5) * 7.4, (1 - y / HH) * 7.6 - 0.2) * 5; for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
      const v = h(x, y), g = Math.hypot(h(x + 0.5, y) - h(x - 0.5, y), h(x, y + 0.5) - h(x, y - 0.5)) || 1e-3, f = v - Math.floor(v), near = Math.min(f, 1 - f) / g, i = Math.round(v), ed = Math.min(x, y, W - 1 - x, HH - 1 - y); let k = 0; if (x % 11 === 4 || y % 11 === 9) k = 1; if (near < 0.52) k = i % 4 === 0 ? 3 : 2; if (ed === 0) k = 4; else if (ed === 2) k = (x + y) % 6 < 4 ? 3 : 1; else if (ed === 1) k = 0; if (k) c.put(x, y, INK[k]);
    } return c.done();
  }
  // on the ground: from the horizon down. The creases are where it was folded
  function flat() {
    const Y0 = SRV_HZ + 4, c = arPaint(AW + 16, AH + 8 - Y0, 8, -Y0), F = (x, y) => { const Z = 640 / (y - SRV_HZ + 6); return [(x - 320) * Z / 330, Z]; }, h = (x, y) => { const [X, Z] = F(x, y); return srvHigh(X * 1.25, Z * 0.86 - 2.4) * 8; };
    for (let y = Y0; y < AH + 8; y++) for (let x = -8; x < AW + 8; x++) { const [X, Z] = F(x, y), [X2] = F(x + 1, y), [, Z2] = F(x, y + 1), v = h(x, y), g = Math.hypot(h(x + 0.5, y) - h(x - 0.5, y), h(x, y + 0.5) - h(x, y - 0.5)) || 1e-3, f = v - Math.floor(v), near = Math.min(f, 1 - f) / g, i = Math.round(v), fa = clamp((y - Y0) / 44, 0, 1), gx = X * 1.5, gz = Z * 1.5; let k = 0; if (Math.floor(gx) !== Math.floor(X2 * 1.5) || Math.floor(gz) !== Math.floor(Z2 * 1.5)) k = 1; if (near < 0.56 && g < 0.34) k = i % 4 === 0 ? 3 : 2; if (k && bayer(x & 7, y & 7) > fa * 1.15) k = 0; if (k) c.put(x, y, INK[k]); }
    return c.done();
  }
  // ================================================================ the place itself
  function paint(ST) {
    const S = fieldCanvas(), Z = fieldCanvas(), M = 8, x0 = -M, x1 = AW + M;
    const low = (R, n) => R.map((c, i) => dim([c], 0.8 - 0.026 * Math.max(0, i - n))[0]), SKY = low(['#2f5f9c', '#4478b0', '#5e92c2', '#7dabd0', '#9dc1da', '#bbd3e0', '#d5e0e2', '#ebe6da', '#fbead0'], 3), LAND = low(['#4f7396', '#6386a4', '#7a9ab2', '#93afc0', '#aec4cc', '#c9d5d4', '#e4e4d8'], 2), sun = [58, 134];
    for (let y = -M; y < SRV_HZ + 4; y++) for (let x = x0; x < x1; x++) { const k = clamp((y + 8) / (SRV_HZ + 8), 0, 1), d = Math.hypot((x - sun[0]) * 0.62, (y - sun[1]) * 1.25), v = 0.1 + 5.9 * Math.pow(k, 1.55) + 2.9 * Math.exp(-d / 62) + 0.7 * (arN2(x / 150, y / 16, 201) - 0.5); S.put(x, y, arPick(SKY, v, x, y)); }
    // long thin cloud, high up: a few hard streaks, bright along the side the sun's on
    for (const [cx, cy, w, h, sd] of [[214, 66, 150, 4, 211], [470, 96, 190, 3.6, 212], [80, 98, 96, 3, 213], [352, 118, 120, 2.6, 214], [586, 128, 90, 2.4, 215], [30, 40, 120, 3.4, 216], [560, 40, 150, 4, 217]]) for (let x = Math.round(cx - w); x <= cx + w; x++) { if (x < x0 || x >= x1) continue; const e = 1 - Math.abs(x - cx) / w, t = h * Math.pow(e, 0.7) * (0.3 + 1.3 * arN(x / 21, 1, sd)), y = cy + 3 * Math.sin(x / 70 + sd) + 1.4 * (arN(x / 13, 2, sd) - 0.5); for (let j = -Math.round(t); j <= t * 0.8; j++) if (bayer(x & 7, Math.round(y + j) & 7) < e * 2.4) S.put(x, y + j, arPick(SKY, (j < -t * 0.35 ? 7 : 5.4) + 1.4 * Math.exp(-Math.abs(x - sun[0]) / 150) - 0.7 * (cy < 70 ? 1 : 0), x, Math.round(y + j))); }
    // the country it's all been cut out of, a long way down: fields, a river, haze, and square holes with one side of each in the light
    const land = (x, y) => { const z = 900 / (y - SRV_HZ + 7); return [(x - 320) * z / 300, z]; }, hole = [[-7.5, 30, 6], [3.2, 22, 4.6], [11, 40, 8], [-20, 52, 9], [1, 66, 9], [17, 24, 5], [-13, 19, 3.6]];
    for (let y = SRV_HZ; y < AH + M; y++) for (let x = y < SRV_EDGE + 2 ? x0 : 580; x < x1; x++) {
      const [X, z] = land(x, Math.min(y, 236) + Math.max(0, y - 236) * 0.35), hz = clamp((y - SRV_HZ) / 52, 0, 1) * (1 - 0.35 * clamp((y - 214) / 90, 0, 1)), wx = X + 2.2 * (arN(X / 9, z / 9, 221) - 0.5), wz = z + 2.6 * (arN(X / 9 + 7, z / 9, 222) - 0.5), fx = Math.floor(wx / 2.6), fz = Math.floor(wz / 3.4 + 0.5 * hash2(fx, 1, 223)), ex = wx / 2.6 - fx, ez = wz / 3.4 + 0.5 * hash2(fx, 1, 223) - fz; let v = 5.4 - 2.9 * hz + 1.7 * (hash2(fx, fz, 224) - 0.5) * hz - (Math.min(ex, ez) < 0.09 && hz > 0.3 ? 0.9 : 0) + 1.2 * Math.exp(-Math.abs(x - sun[0]) / 130);
      const rv = 5 + 7 * Math.sin(z / 9) + 3 * Math.sin(z / 3.7 + 1), rw = Math.abs(X - rv); if (y < 190) { if (rw < 0.5) v = 6.3; else if (rw < 0.72) v -= 1; } for (const [hx, h0, s] of hole) { const a = X - hx, b = z - h0; if (a >= 0 && a < s && b >= 0 && b < s) { v = b > s * 0.62 ? 1.5 : 0.3; if (a > s * 0.86 && b < s * 0.9) v = 4.6; } } S.put(x, y, arPick(LAND, v, x, y));
    }
    // low mist lying in it
    for (const [cx, cy, w, sd] of [[120, 172, 170, 231], [430, 184, 230, 232], [600, 168, 120, 233], [250, 196, 180, 234]]) for (let x = Math.round(cx - w); x <= cx + w; x++) { if (x < x0 || x >= x1) continue; const e = 1 - Math.abs(x - cx) / w, t = 4.6 * Math.pow(e, 0.7) * (0.3 + 1.2 * arN(x / 26, 1, sd)), y = cy + 2 * (arN(x / 34, 2, sd) - 0.5); for (let j = -Math.round(t); j <= t; j++) if (y + j < SRV_EDGE + 6 && bayer(x & 7, Math.round(y + j) & 7) < e * 1.5) S.put(x, y + j, arPick(LAND, j < -t * 0.3 ? 5.7 : 4.8, x, Math.round(y + j))); }
    ground(S); front(Z); ST.bg = S.done(); ST.front = Z.done();
    return { far: [0, 1, 2].map(row), whole: whole(), over: [0, 1].map(over), side: [0, 1].map(side), lump: [0, 1, 2, 3, 4, 5].map(lump), bit: [0, 1, 2, 3, 4, 5].map(bit), sheet: sheet(), flat: flat() };
  }
  // ---- what you're standing on: short grass in long blue shade, cut off dead straight all round. A white path goes over it and stops where it was cut
  const right = y => 590 + (y - SRV_EDGE) * 0.46;
  function ground(S) {
    const G = dim(['#1c2a3c', '#283a4c', '#364c5c', '#465f6c', '#58737c', '#6c888c', '#859e9a', '#a2b5aa', '#c0ccba'], 0.86), L = dim(['#5a6e68', '#76886f', '#96a27f', '#b8ba94', '#d8d0aa', '#f0e4c8'], 0.84), CH = dim(['#3c4a62', '#55657e', '#71829a', '#92a2b6', '#b4c0cc', '#d2dae0', '#ece8dc'], 0.84);
    // the shadows of the cubes in the sky: straight edges, all of them leaning the same way
    const SH = [[60, 214, 120, 15], [236, 228, 150, 19], [420, 216, 110, 13], [96, 262, 170, 25], [350, 262, 150, 21], [520, 268, 120, 22], [196, 312, 210, 28], [452, 318, 170, 25], [10, 322, 110, 25]], inS = (x, y) => { for (const [a, b, w, h] of SH) { const v = y - b, u = x - a - v * 1.5; if (v >= 0 && v < h && u >= 0 && u < w) return 1; } return 0; };
    const path = (x, y) => { const k = (y - SRV_EDGE) / 140, c = 372 + 178 * k * k + 46 * k, w = 5 + 15 * k; return Math.abs(x - c - 3 * (arN(y / 9, 1, 241) - 0.5)) / w; };
    for (let y = SRV_EDGE; y < SRV_LIP; y++) for (let x = -8; x < AW + 8; x++) {
      if (x > right(y)) continue; const d = (y - SRV_EDGE) / (SRV_LIP - SRV_EDGE), s = inS(x, y), n = arN2(x / (22 + 30 * d), y / (4 + 5 * d), 242) - 0.5, b = arN(x / 2.4, y / (1.2 + d), 243) - 0.5, mid = Math.exp(-Math.pow((x - 300) / 230, 2) - Math.pow((y - 284) / 56, 2)), p = path(x, y); let v = 4.5 + 2.2 * n + 1.5 * b - (s ? 1.5 : 0) - 0.4 * mid + 0.8 * Math.exp(-Math.max(0, x) / 150), R = G; if (!s && n > 0.1 && x < 420) { R = L; v = 0.3 + 5.4 * (n - 0.1) + 1.2 * b + 0.9 * Math.exp(-Math.max(0, x) / 190); if (v < 0) { R = G; v = 6 + b; } }
      if (p < 1 + 0.4 * b) { R = CH; v = 3.5 + 1.3 * n + 1.4 * b - (s ? 1.5 : 0) - (p > 0.8 ? 0.9 : 0); } S.put(x, y, arPick(R, v, x, y));
    }
    // blades, thicker and longer toward us
    for (let i = 0; i < 2400; i++) { const q = k => hash2(i, k, 251), y = SRV_EDGE + 3 + 138 * Math.pow(q(1), 0.8), x = -8 + (right(y) + 6) * q(2), d = (y - SRV_EDGE) / 140; if (path(x, y) < 1.05 || x > right(y) - 2) continue; const h = 1.4 + 4.6 * d * (0.4 + q(3)), ln = (q(4) - 0.35) * 0.9, s = inS(x, y); for (let j = 0; j < h; j++) S.put(x + ln * j, y - j, arPick(s || x > 430 || q(5) < 0.62 ? G : L, (s ? 1.6 : 3) + 3.2 * j / h + 1.2 * q(6) - (s || x > 430 || q(5) < 0.62 ? 0 : 1.6), Math.round(x + ln * j), Math.round(y - j))); }
    for (let i = 0; i < 46; i++) { const q = k => hash2(i, k, 253), y = 214 + 124 * q(1), x = 6 + 570 * q(2); if (Math.abs(y - 288) < 14 && x > 150 && x < 470) continue; arStone(S, x, y, 1.2 + 3.4 * Math.pow(q(3), 2.6) * (0.5 + (y - 200) / 140), CH, { seed: 254 + i, v: inS(x, y) ? 1.4 : 2.8 }); }
    // the edges: the far one a bright hard line, then the cut sides
    for (let x = -8; x < right(SRV_EDGE); x++) { S.put(x, SRV_EDGE - 1, L[clamp(4 + Math.round(1.4 * hash2(x >> 2, 1, 255) - (x > 330 ? 1.4 : 0)), 0, 5)]); S.put(x, SRV_EDGE, L[clamp(2 + Math.round(hash2(x, 2, 255)), 0, 5)]); }
    for (let y = SRV_EDGE; y < AH + 8; y++) { const e = right(Math.min(y, SRV_LIP)); for (let k = -1; k < 2; k++) S.put(e + k, y, k < 1 ? G[7 + (hash2(y, k, 256) > 0.5 ? 1 : 0)] : NEAR.soil[1]); }
    for (let x = -8; x < right(SRV_LIP) + 1; x++) { const fr = 1 + Math.round(3.4 * hash2(x >> 1, 5, 261) * hash2(x, 6, 261)); for (let y = SRV_LIP; y < AH + 8; y++) { const j = y - SRV_LIP; if (j < fr) S.put(x, y, G[clamp(6 - j + Math.round(hash2(x, j, 262)), 0, 8)]); else if (j < fr + 5) S.put(x, y, NEAR.soil[clamp(Math.round(2.4 - (j - fr) * 0.4 + hash2(x, j, 263) - 0.5), 0, 4)]); else S.put(x, y, NEAR.rock[clamp(Math.floor(strata(x, j - 6, 264, 7) - 0.6), 0, 8)]); } }
  }
  function front(Z) { void Z; }
  FIELDS.arhills = { name: 'The Cut Hills', sun: { x: 58, y: 134 }, sunCol: [255, 224, 176], amb: [1, 1, 1], lights: [], paint(ST) { this.parts = paint(ST); } };
}
