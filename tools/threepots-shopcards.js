'use strict';
// THREE POTS, the four cards only the Dealer's shop has (2026-12-24): what they do as they land, how they do their work, and the air round them while you hold them. Made as area 4's are (threepots-area4.js).
(() => {
  const B = TPBrush, D = TPDeed._, { C, h1, out, inn, c01, seg, al, full, dim, poly, turn, lined, disc, line, path, glow, slash, spear, ring, star, burst, crack, puff, coin, flames } = B, { streak, sparks } = D;
  const PI = Math.PI, TAU = PI * 2, { sin, cos, max, min, atan2, hypot } = Math, both = f => { for (const m of [-1, 1]) f(m); }, WOOD = ['#1c0e08', '#5a3018', '#9a6034', '#d0a060', '#fff0cc'], RUST = ['#2a0e06', '#7a3014', '#c0582a', '#f09a5c', '#ffe0c0'], ROPE = ['#1e1208', '#6a4a26', '#b08a50', '#dcc088', '#fff0cc'], bump = p => sin(c01(p) * PI);

  // a millstone, seen from the side it turns on: cut grooves, an iron hoop gone to rust, and the square eye in the middle
  function stone(x, y, r, a, sq = 1) {
    if (r < 3) return; const at = (k, w) => [x + cos(w) * r * k, y + sin(w) * r * k * sq], K = C.stone; disc(x, y, r + 1.4, C.ash[0], sq); disc(x, y, r, RUST[1], sq); disc(x - r * 0.04, y - r * 0.05, r * 0.95, RUST[2], sq); disc(x, y, r * 0.87, K[0], sq); disc(x, y, r * 0.84, K[1], sq); disc(x - r * 0.05, y - r * 0.06, r * 0.77, K[2], sq);
    for (let i = 0; i < 8; i++) { const w = a + i * PI / 4; path([at(0.24, w), at(0.8, w + 0.34)], K[0], r * 0.085); path([at(0.3, w + 0.3), at(0.76, w + 0.56)], K[1], r * 0.05); } for (let i = 0; i < 6; i++) disc(...at(0.92, a + i * PI / 3), r * 0.055, RUST[4], sq);
    poly([0, 1, 2, 3].map(i => at(0.26, a + i * PI / 2)), K[0]); poly([0, 1, 2, 3].map(i => at(0.16, a + i * PI / 2)), C.ash[0]);
  }
  // a rope between two places. s: how slack
  function rope(x0, y0, x1, y1, s) { const P = []; for (let i = 0; i <= 16; i++) { const f = i / 16; P.push([lerp(x0, x1, f), lerp(y0, y1, f) + bump(f) * s]); } path(P, ROPE[0], 4.6); path(P, ROPE[2], 2.8); for (let i = 1; i < 16; i++) { const [a, b] = P[i]; line(a - 1.1, b + 1.1, a + 1.1, b - 1.1, ROPE[1], 1); } }
  // the sisters' saw: a handle at each end, its teeth downward, and bent as much as b
  function saw(x, y, l, b, lit) {
    const n = 26, top = [], low = [], at = f => [x - l + 2 * l * f, y + bump(f) * b]; for (let i = 0; i <= n; i++) { const [a, c] = at(i / n), w = 5 + 4 * bump(i / n); top.push([a, c - w]); low.unshift([a, c + w + (i % 2 ? 4.4 : 0)]); } lined(top.concat(low), C.steel[2], C.steel[0]); path(top.map(([a, c]) => [a, c + 2.2]), C.steel[4], 1.4); path(low.map(([a, c], i) => [a, c - 4 - (i % 2 ? 4.4 : 0)]), C.steel[1], 1);
    if (lit > 0) { const [a, c] = at(lit); glow(a, c, 26, C.steel[4], 0.8); } both(m => { const X = x + m * l; path([[X + m * 3, y - 14], [X + m * 3, y + 10]], WOOD[0], 6.4); path([[X + m * 3, y - 14], [X + m * 3, y + 10]], WOOD[2], 4.4); line(X + m * 2, y - 12, X + m * 2, y + 6, WOOD[3], 1.3); });
  }

  // ================================================================ as they land
  Object.assign(TPLegend.SCENES, {
    xOx: { k: 'stone', d: 1.2, at: 0.34, drop: 1,          // (he puts it down. The table jumps, and one more chip with it)
      slam(q, L) { const hit = seg(q.u, 0.12, 0.8), d = 1 - inn(seg(q.u, 0.84, 1)), y = q.y + 34, f = inn(seg(q.u, 0, 0.13)), w = sin(seg(q.u, 0.13, 0.5) * PI * 5) * (1 - seg(q.u, 0.13, 0.5)) * 0.12; if (!L) { crack(q.x, y + 14, 84, 9, 23, hit, C.stone); ring(q.x, y + 12, 108, 13, hit * 1.2, C.stone, 0.42); al(d); both(m => stone(q.x + m * 50, y - 8 - (1 - f) * 170, 31, 0.4 * m + w * m)); full(); return; }
        both(m => { for (let k = 0; k < 4; k++) puff(q.x + m * (30 + k * 15), y + 20, 15, seg(q.u, 0.13 + k * 0.02, 0.62), C.stone, k + m * 3); }); star(q.x, y + 14, 34, seg(q.u, 0.12, 0.34), C.stone, 0); for (let i = 0; i < 2; i++) { const p = seg(q.u, 0.16 + i * 0.05, 0.72 + i * 0.05), x = q.x + (i ? 24 : -24) * (0.5 + p), z = y - bump(p) * 74; if (p > 0 && p < 1) { glow(x, z, 16, C.gold[2], 0.7); coin(x, z, 7.5, p * 17 + i); } } burst(q.x, y + 10, 20, hit, C.stone, { v: 92, a: -PI / 2, sp: 2.4, g: 170 }); } },
    xSawyers: { k: 'steel', d: 1.25, at: 0.34,          // (three strokes, there and back, and it falls in two)
      slam(q, L) { const e = out(seg(q.u, 0, 0.1)), d = 1 - inn(seg(q.u, 0.84, 1)), p = seg(q.u, 0.08, 0.6), s = sin(p * TAU * 1.5), y = q.y + 24, v = Math.abs(cos(p * TAU * 1.5)); if (!L) { al(d * e); saw(q.x + s * 30, y, 92, 7 * v + 3, p > 0 && p < 1 ? 0.5 + s * 0.3 : 0); full(); ring(q.x, y, 86, 9, seg(q.u, 0.58, 1), C.steel, 0.4); return; }
        for (let k = 0; k < 3; k++) { const u = seg(q.u, 0.1 + k * 0.165, 0.44 + k * 0.165), m = k % 2 ? 1 : -1; burst(q.x - m * 14, y + 8, 16, u, C.straw, { v: 96, a: PI / 2 + m * 0.95, sp: 0.9, g: 90, s: k * 20 }); puff(q.x + m * 26, y + 12, 13, u, WOOD, k); } spear(q.x - 112, y + 3, q.x + 112, y - 3, 8, seg(q.u, 0.56, 0.86), C.steel); star(q.x, y, 32, seg(q.u, 0.56, 0.82), C.steel, 0); } },
    xSack: { k: 'stone', d: 0.84, at: 0.58,          // (out it rolls, to the end of its rope, and back)
      slam(q, L) { const p = seg(q.u, 0.03, 0.72), k = bump(p) ** 0.8, x = q.x + k * 100, y = q.y + 34 - bump(p * 2 % 1) * 3, d = 1 - inn(seg(q.u, 0.7, 0.8)); if (!L) { ring(q.x, y + 10, 78, 10, seg(q.u, 0, 0.5), C.stone, 0.4); return; } al(d); if (p > 0 && p < 1) rope(q.x + 8, q.y + 4, x, y, 16 * (1 - k) + 2); for (let i = 0; i < 3; i++) dim(0.16 + i * 0.08, () => { const b = bump(seg(q.u - 0.034 * (3 - i), 0.03, 0.72)) ** 0.8; if (Math.abs(b - k) > 0.02) disc(q.x + b * 100, y, 21, RUST[2]); }); stone(x, y, 21, k * 9); full(); for (let i = 0; i < 6; i++) puff(q.x + 12 + i * 16, y + 20, 9, seg(q.u, 0.08 + i * 0.03, 0.5 + i * 0.03), C.ash, i); star(q.x + 100, y, 26, seg(q.u, 0.33, 0.56), RUST, 0.3); } },
    xLamp: { k: 'bell', d: 1.4, at: 0.42, veil: 0.6,          // (the taper goes along the row, and each lamp takes the light from it)
      slam(q, L) { const e = out(seg(q.u, 0, 0.14)), d = 1 - inn(seg(q.u, 0.84, 1)), X = [-92, -58, 58, 92], y0 = q.y + 52; if (!L) { al(d); X.forEach((x, i) => { const h = (i % 3 ? 74 : 62) * e, a = q.x + x; path([[a, y0], [a, y0 - h]], C.steel[0], 5); path([[a, y0], [a, y0 - h]], C.steel[1], 3); line(a - 0.8, y0 - 2, a - 0.8, y0 - h, C.steel[2], 1); lined([[a - 7, y0 - h - 2], [a + 7, y0 - h - 2], [a + 4, y0 - h + 4], [a - 4, y0 - h + 4]], C.gold[2], C.gold[0]); }); full(); ring(q.x, y0, 112, 10, seg(q.u, 0.5, 1), C.gold, 0.3); return; }
        al(d); const f = seg(q.u, 0.12, 0.5) * 3, i0 = min(2, f | 0), fx = lerp(X[i0], X[i0 + 1], f - i0), fy = y0 - 80 - bump((f - i0)) * 22 - (i0 === 1 ? 22 * bump(f - i0) : 0); X.forEach((x, i) => { const u = out(seg(q.u, 0.12 + i * 0.127, 0.22 + i * 0.127)), h = i % 3 ? 74 : 62; if (u > 0) { glow(q.x + x, y0 - h - 12, 36 * u, C.gold[2], 0.75); flames([[q.x + x, y0 - h, 26 * u, 11, i + 3]], q.t, C.fire); } }); if (f > 0 && f < 3) { disc(q.x + fx, fy, 3, C.gold[4]); glow(q.x + fx, fy, 20, C.gold[3], 1); } full(); star(q.x, q.y - 4, 44, seg(q.u, 0.5, 0.78), C.gold, 0); } },
  });

  // ================================================================ how they do it
  Object.assign(TPDeed.WORK, {
    xSack: { cut: 'cast', slow: -0.06,          // (thrown out on its rope, and hauled in again)
      item(x, y, a, p, h, A) { rope(A.hx, A.hy, x, y, 14 * (1 - p)); stone(x, y, 13, p * 10); },
      over(A, s) { const h = A.T[0], p = seg(s, h.t, h.t + 0.26); if (p <= 0 || p >= 1) return; const k = inn(p), x = lerp(h.x, A.hx, k), y = lerp(h.y, A.hy, k) - bump(p) * 10; al(1 - seg(p, 0.86, 1)); rope(A.hx, A.hy, x, y, 5); stone(x, y, 13, 10 - k * 9); full(); },
      hit(h, u) { star(h.x, h.y, 32, u * 1.8, RUST, h.i); ring(h.x, h.y, 42, 8, u * 1.35, C.stone, 0.85); for (let i = 0; i < 4; i++) puff(h.x + (i - 1.5) * 12, h.y + 8 - u * 12, 13, u, C.stone, i); sparks(h.x, h.y, 13, u, RUST, atan2(h.dy, h.dx), 2.2, h.i); } },
    xLamp: { give: 'cast', slow: 0.06,          // (a flame off his taper for every pot down the row)
      item(x, y, a, p, h) { const c = cos(a), s = sin(a); for (let i = 1; i < 6; i++) disc(x - c * i * 5, y - s * i * 5 + sin(p * 16 + i) * 1.4, 2.6 - i * 0.4, C.fire[max(1, 4 - (i >> 1))]); glow(x, y, 20, C.gold[2], 0.9); disc(x, y, 3.8, C.fire[3]); disc(x, y, 2.2, C.gold[4]); },
      land(h, u) { const d = 1 - inn(seg(u, 0.62, 1)), y = h.y - h.h / 2 + 5; al(d); glow(h.x, y - 8, 30, C.gold[2], 0.8 * out(c01(u * 4))); flames([[h.x, y, 24 * out(c01(u * 4)), 10, h.i + 2]], u * 0.7, C.fire); full(); star(h.x, h.y, 20, u * 1.8, C.gold, 0); ring(h.x, h.y, 34, 7, u * 1.3, C.gold, 0.9); } },
  });

  // ================================================================ the air round them
  Object.assign(TPAura.A, { xOx: { g: ['stone', 'straw'], m: [['dust', 'stone', 13]] }, xSawyers: { g: ['leaf', 'straw'], m: [['chaff', 'straw', 11]] }, xSack: { g: ['coral', 'stone'], m: [['dust', 'coral', 9], ['chaff', 'straw', 4]] }, xLamp: { g: ['gold', 'fire'], f: ['gold'], fh: 0.6, m: [['ember', 'fire', 9], ['gold', 'gold', 6]] } });
})();
