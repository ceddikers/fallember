'use strict';
// AREAS 1 TO 3, AGAIN: the Moon Reaper (docs/plan/90-areas-1-to-3-again.md). Loaded last. She was right already; three small things.
// Her light cuts have their light on the edge and not all through them, so whoever is under them can be seen. Double Back ends in one steep cut, with the wheat her first two
// brought up falling over away from it. And a blow swings her round the shaft with one hand off it, till she catches herself.

// (one step down for the length of a drawing: white on the edge only)
const reMrDim = ['#d4e8ff', '#84b0f4', '#5c84d0', '#34509a', '#1c2850'];
for (const n of ['mreScar', 'mrpFurrow']) { const f0 = FX_KINDS[n]; FX_KINDS[n] = function (q, e) { if (e.gold) return f0.apply(this, arguments); const M = MRM.slice(); try { for (let i = 0; i < 5; i++) MRM[i] = reMrDim[i]; f0.apply(this, arguments); } finally { for (let i = 0; i < 5; i++) MRM[i] = M[i]; } }; }
FX_KINDS.mrpNick = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.05, 0, 1)), f = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), a = e.an * D2R, n = 56;
  for (let i = 0; i < n; i++) { const s = i / (n - 1) * 2 - 1; if (s > g * 2 - 1 || s < f * 2 - 1) continue; const w = Math.max(1, Math.round((e.w || 4) * (1 - s * s) * (1 - f * 0.6))), x = e.x + Math.cos(a) * e.r * s, y = e.y + Math.sin(a) * e.r * s - 7 * (1 - s * s); mrfPx(q, x - w / 2, y - w / 2, w, w, MRM[2]); mrfPx(q, x - w / 2, y - w / 2, w, 1, w > 1 ? MRM[0] : MRM[1]); if (w > 1) mrfPx(q, x - w / 2, y + w / 2, w, 1, MRM[3]); }
};
// two cuts across each other, and nothing thrown round them
FX_KINDS.reMrCross = (q, e, u, dt) => { for (const [a, late] of [[e.an, 0], [e.an + 74, 0.045]]) if (dt >= late) FX_KINDS.mrpNick(q, { x: e.x, y: e.y, an: a, r: e.r, w: e.w, life: e.life - late }, u, dt - late); };
// what a pass of hers brings up out of the ground: ripe stalks, standing, till the last cut comes down and they go over away from it      { x, y, s: which side, L, gone(): the last cut never came }
FX_KINDS.reMrWheat = (q, e, u, dt, t) => {
  const T = e.t0 + dt; for (let i = 0; i < 11; i++) {
    const h = j => mrfH(i, j, e.seed), far = 15 + i * 4.6 + 3 * h(1), H = (44 + 16 * h(2)) * (1 - 0.35 * i / 10), up = easeOut(clamp((dt - i * 0.012) / 0.16, 0, 1)) * (1 + 0.12 * Math.sin(Math.PI * clamp(dt / 0.34, 0, 1))), k = clamp((T - e.L - 0.015 - i * 0.012) / 0.24, 0, 1), end = clamp((T - e.L - 0.4 - 0.3 * h(3)) / 0.18, 0, 1), dry = e.gone() ? clamp((T - e.L + 0.1) / 0.3, 0, 1) : 0; if (up <= 0 || end >= 1 || dry >= 1) continue;
    const lean = (e.s * (4 + 5 * h(4)) + 3 * Math.sin(t * 5 + i) + e.s * 76 * k * k * (k < 1 ? 1 : 1 - 0.06 * Math.sin(Math.min(1, (T - e.L - 0.25) * 6) * Math.PI))) * D2R, M = Math.round(H * up * (1 - dry)), x0 = e.x + e.s * far, y0 = e.y + 5 * (h(5) - 0.5);
    for (let y = 0; y < M; y++) { const f = y / H, a = lean * (0.35 + 0.65 * f), x = x0 + Math.sin(a) * y, Y = y0 - Math.cos(a) * y, ear = f > 0.72; if (end > 0 && mrfH(i, y >> 1, 3) < end) continue; if (!ear) { mrfPx(q, x, Y, 1, 1, f < 0.35 ? MRM[4] : MRM[3]); continue; } const w = f > 0.95 ? 1 : 3; mrfPx(q, x - (w >> 1), Y, w, 1, (y & 3) === 0 ? MRM[3] : MRM[2]); if (w > 1 && (y & 3) !== 0) mrfPx(q, x - 1, Y, 1, 1, MRM[1]); if ((y & 3) === 1) mrfPx(q, x + (y & 4 ? 2 : -2), Y - 2, 1, 2, MRM[2]); }
    if (k >= 1) for (let j = 0; j < 3; j++) { const s = T - e.L - 0.26 - i * 0.012, v = mrfH(i, j, 8); if (s > 0 && s < 0.3 + 0.2 * v) mrfPx(q, x0 + e.s * (H * 0.9 + (30 + 40 * v) * s), y0 - (30 + 50 * v) * s + 190 * s * s, 1, 1, MRM[s < 0.15 ? 1 : 2]); }
  }
};
// the last one: her blade's point, over them and straight down behind. Steep and narrow, its back to the sky      { x, y, d }
FX_KINDS.reMrFall = (q, e, u, dt) => {
  const g = clamp(dt / 0.045, 0, 1), f = clamp((dt - 0.09) / (e.life - 0.09), 0, 1), H = 112, y0 = e.y - H + 3;
  for (let j = Math.round(H * f * f * 0.96); j < H * g; j++) {          // row by row: the outer edge a bow with its back to the sky, the inner one a flatter bow
    const k = j / H, b = Math.sin(Math.PI * Math.pow(k, 0.8)), x = -20 + 34 * k, out = x + 25 * b, w = Math.max(1, Math.round(13 * Math.pow(b, 0.8) * (1 - 0.72 * f))), Y = Math.round(y0 + j);
    for (let i = 0; i < w; i++) mrfPx(q, e.x + e.d * (out - i), Y, 1, 1, i < 2 ? MRM[f < 0.3 ? 0 : 1] : i < w * 0.4 ? MRM[1] : i < w * 0.75 ? MRM[2] : MRM[3]);
  }
};

{ const A = ART.reaper, act0 = A.actFx; A.actFx = function (V, a, t, due, dir) {
    const id = a.move && a.move.mrp; if (id !== 'double' && id !== 'round') return act0.apply(this, arguments); const k0 = Fx.kind, B = a.blows, L = B.length ? B[B.length - 1].L : 0, none = o => ({ t0: o.t0 }), K = (n, o) => k0.call(Fx, n, o), nth = o => B.findIndex(b => Math.abs(b.L - o.t0) < 0.03);
    Fx.kind = function (n, o) {
      if (n === 'mreCross') return id === 'round' ? K('reMrCross', o) : K('reMrFall', { x: o.x, y: o.y + 27, d: dir, t0: o.t0, life: 0.42, hitBehind: o.hitBehind });
      if (id === 'double') {
        if (n === 'mrePillar' || (n === 'mreShoots' && nth(o) === 2)) return none(o);
        if (n === 'mreScar') { const i = nth(o); if (i > 1) return none(o); const h = o.hitBehind, s = i ? -dir : dir; K('reMrWheat', { x: h.x, y: h.y + 1, s, L, seed: 31 + i * 6, gone: () => a.done && a.bi < 3, t0: o.t0, life: L - o.t0 + 0.95, hitBehind: h }); o.until = o.t0 + 0.2; o.life = 0.62; o.big = false; }
      }
      return k0.apply(Fx, arguments); };
    try { return act0.apply(this, arguments); } finally { Fx.kind = k0; } };
  // hurt: round the shaft she goes, one hand off it, her hair the other way; and she pulls herself up on it
  A.hurt = (h, p) => ({ lean: p.lean - 11, tip: p.tip - 17, drop: p.drop + 3, ffy: 5, ff: p.ff + 3, gx: p.gx + 1, gy: p.gy - 1, pa: p.pa + 17, lO: 0, lEx: 8, lEy: -33, lHx: 14, lHy: -41, flo: p.flo + 0.7, hd: 352, hs: 0.25, ey: 1 });
  const st0 = A.state; A.state = function (v, p, t, a) { const h = v.hit; if (h && !h.parry && !(a && a.actor === v.u)) { const s = t - h.t0 - (h.hold || 0), k = castBump(s, 0.2, 0.3, 0.1, 0.22); if (k > 0) { p.drop += 4 * k; p.lean += 6 * k; p.tip += 8 * k; p.hd = lerp(p.hd, 150, 0.5 * k); } } return st0.apply(this, arguments); }; }
