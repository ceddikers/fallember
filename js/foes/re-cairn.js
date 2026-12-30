'use strict';
// AREAS 1 TO 3, AGAIN: the Cairn (docs/plan/90-areas-1-to-3-again.md). A way marker that has waited too long: patient, polite, and very heavy. It was the best body on the ridge already, so the stones, the bow and
// the way they swing stay as they are. New is what they do to the ground and to whoever they land on: slabs stood on edge, ground that gives way under it, a stone that stays a moment too long on its thread.
// Its own: grey slabs with moss on them, stone dust, blue threads. Loaded last.
const RECN_T = ['#0b0d14', '#262d3a', '#465264', '#75849a', '#bccbdb'], RECN_D = ['#1b2029', '#333c4a', '#525e70', '#788599', '#a5b2c2'], RECN_D2 = ['#141922', '#262e3b', '#3b4656', '#57657a', '#8091a6'], RECN_M = ['#16241a', '#2f4a30', '#5a8650', '#a4c884'];
for (const k of ['cnrSkim', 'cnrBow', 'cnrScatter']) FOE_SHAPES[k] = () => {};
FX_KINDS.cnrSmack = () => {};          // (the grey star that stood over everybody it hit)
// where a stone skips: a short scrape, and the water thrown on ahead of it. d 0: something heavy has come down here, and it goes out to both sides
FX_KINDS.cnrSkip = (q, e, u, dt) => {
  const D = e.d || 0, sd = e.seed || 1, L = e.r * 1.5; if (D) for (let i = 0; i < L; i++) { const x = Math.round(e.x - D * (L * 0.75 - i)), k = i / L, w = Math.round(2.4 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.12)) + hash2(i, 2, sd) * 0.8); if (hash2(i, 5, sd) < u * 1.5 - 0.6) continue; const y = Math.round(e.y + Math.sin(i * 0.4) * 0.8); q.fillStyle = '#0a0c13'; q.fillRect(x, y, 1, Math.max(1, w)); q.fillStyle = '#8b9bb4'; q.fillRect(x, y + Math.max(1, w), 1, 1); }
  for (const s of D ? [D] : [-1, 1]) for (let i = 0; i < 20; i++) { const h = j => hash2(i, j + (s > 0 ? 40 : 0), sd + 9), t = dt - 0.03 * h(1); if (t <= 0) continue; const [X, z] = reArc(t, e.r * (0.35 + 1.1 * h(2)), s * e.r * (0.6 + 2.2 * h(3)), 0.09 + 0.06 * h(4)), [X2, z2] = reArc(Math.max(0, t - 0.035), e.r * (0.35 + 1.1 * h(2)), s * e.r * (0.6 + 2.2 * h(3)), 0.09 + 0.06 * h(4)); if (z < 0) continue; const y = e.y + (h(5) - 0.5) * 6; A1FX.ln(q, e.x + X2, y - Math.max(0, z2), e.x + X, y - z, h(6) > 0.6 ? '#c4d6ec' : h(6) > 0.25 ? '#6f8cba' : '#3d5480', 1, h(7) > 0.6 && t < 0.2 ? 2 : 1); }
};
// a slab of the road itself, struck so hard that it stands up on edge behind them, hangs there, and falls back flat
// { x, y, dir: the way it leans, w, h, t0, life }
FX_KINDS.reCnSlab = EnPaint.wrap((q, e, u, dt) => {
  const D = e.dir || -1, sd = (e.seed || 1) + 5, up = 1 - Math.pow(1 - clamp(dt / 0.055, 0, 1), 2), dn = clamp((dt - (e.life - 0.22)) / 0.16, 0, 1), sq = clamp((dt - e.life + 0.06) / 0.06, 0, 1), rk = Math.sin(dt * 34) * 0.05 * Math.exp(-dt * 8), a = (1.32 * up + rk) * (1 - dn * dn), W = e.w || 44, H = e.h || 36, th = 7, ca = Math.cos(a), sa = Math.sin(a); if (sq >= 1) return;
  // the hole it came out of
  for (let i = -W * 0.62; i <= W * 0.62; i++) { const r = Math.sqrt(Math.max(0, 1 - Math.pow(i / (W * 0.62), 4))) * 6.5; for (let j = -r; j <= r; j++) fxPx(q, Math.round(e.x + i), Math.round(e.y + 1 + j), j > r - 1.4 ? RECN_T[2] : j < -r + 2 ? '#05060a' : RECN_T[0]); }
  const edge = f => 1 - 0.16 * A2FX.vn(f * 5, 2, sd) - (f < 0.12 ? (0.12 - f) * 2.4 : f > 0.86 ? (f - 0.86) * 2.2 : 0);
  for (let i = -W / 2; i <= W / 2; i++) {
    const f = i / W + 0.5, h = H * edge(f), foot = e.y - 3 + (hash2(i >> 2, 3, sd) - 0.5) * 2;
    for (let j = 0; j <= h; j += 0.8) { const g = j / h, x = e.x + i + D * j * ca * 0.6 + D * 2, y = foot - j * sa - j * ca * 0.22, n = A2FX.vn(i * 0.13 + 9, j * 0.16, sd), n2 = A2FX.vn(i * 0.5, j * 0.35, sd + 3), ck = Math.abs(A2FX.vn(i * 0.07 + 30, j * 0.09, sd + 8) - 0.5) < 0.022;
      let c = ck ? 0 : 2 + (n > 0.62 ? 1 : n < 0.3 ? -1 : 0) + (n2 > 0.74 ? 1 : 0) - (f > 0.8 ? 1 : 0); if (j > h - 1.2) c = 4; fxPx(q, Math.round(x), Math.round(y), RECN_T[clamp(c, 0, 4)]); }
    // its thickness, along the top and down the side we see it from
    const tx = e.x + i + D * h * ca * 0.6 + D * 2, ty = foot - h * sa - h * ca * 0.22; for (let j = 1; j <= th * (0.35 + 0.65 * ca + 0.25); j++) fxPx(q, Math.round(tx + D * j * 0.35), Math.round(ty - j), RECN_T[j < 2 ? 4 : 3]);
  }
  // moss on the end that was the top, hanging off it
  for (let i = 0; i < 9; i++) { const f = 0.08 + 0.5 * i / 9, h = H * edge(f), x = e.x + (f - 0.5) * W + D * h * ca * 0.6 + D * 2, y = e.y - 3 - h * sa - h * ca * 0.22, l = 3 + 7 * hash2(i, 4, sd); for (let j = -2; j < l; j++) for (let b = 0; b < 3; b++) fxPx(q, Math.round(x + b + Math.sin(j * 0.7 + i) * 0.7), Math.round(y + j), RECN_M[j < 0 ? 3 : b === 0 ? 2 : j > l - 3 ? 0 : 1]); }
});
// the ground gives way under the top stone: slabs on either side slide in toward it and stand up at their far ends
FX_KINDS.reCnSink = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 15, up = 1 - Math.pow(1 - clamp(dt / 0.07, 0, 1), 2), dn = smooth(clamp((u - 0.78) / 0.22, 0, 1)), R = e.R || 46;
  for (let j = -13; j <= 13; j++) { const r = R * 0.8 * Math.sqrt(1 - j * j / 182) * up; for (let i = -r; i <= r; i++) { const d = Math.hypot(i / (R * 0.8), j / 13); fxPx(q, Math.round(e.x + i), Math.round(e.y + 2 + j), d > 0.9 && j > 0 ? RECN_T[3] : d > 0.8 ? RECN_T[1] : j < -3 ? '#05060a' : RECN_T[0]); } }
  for (const [s, o, w, h, y0] of [[-1, 0.42, 34, 21, -5], [1, 0.46, 30, 15, -4], [-1, 0.2, 24, 11, 9], [1, 0.26, 26, 9, 10], [-1, 0.95, 22, 10, 2], [1, 0.98, 20, 8, 3]]) {
    const H = h * up * (1 - dn), n = w; for (let i = 0; i < n; i++) { const f = i / n, jag = (A2FX.vn(f * 4, s * 3 + o * 9, sd) - 0.5) * 4, x = e.x + s * (R * o + i * 0.9 - 6 * up), top = e.y + y0 - f * H - 3 + jag, th = 5 + 3 * hash2(i >> 3, o * 20 | 0, sd), D = 6 * (1 - 0.35 * f);
      for (let j = 0; j < D; j++) fxPx(q, Math.round(x), Math.round(top - j * 0.8), RECN_T[f > 0.93 ? 4 : A2FX.vn(i * 0.3, j * 0.4, sd + 2) > 0.62 ? 3 : 2]); fxPx(q, Math.round(x), Math.round(top + 1), RECN_T[4]); for (let j = 2; j < th + f * H * 0.55; j++) fxPx(q, Math.round(x), Math.round(top + j), RECN_T[j > th ? 0 : hash2(i >> 2, j >> 1, sd) > 0.7 ? 2 : 1]);
    }
  }
});
// a burst of dust pressed out flat to both sides, with torn moss in it      { x, y, dir: the side it goes farther to, R, t0, life }
FX_KINDS.reCnFlat = EnPaint.wrap((q, e, u, dt) => {
  const sd = (e.seed || 1) + 25; for (let i = 0; i < 46; i++) { const h = j => hash2(i, j, sd), s = i % 2 ? 1 : -1, far = s === (e.dir || -1) ? 1.15 : 0.7, t = dt - 0.04 * h(1); if (t <= 0) continue; const [X, z] = reArc(t, 7 + 24 * h(2), s * (e.R || 60) * far * (0.4 + 1.3 * h(3)), 0.1 + 0.12 * h(4)); if (z < -1 && u > 0.2) continue; const x = e.x + s * 12 + X, y = e.y + (h(5) - 0.4) * 10 - z, a = t * (8 + 12 * h(6)) * s + i; if (h(7) > 0.45) { const l = 3 + 4 * h(8); for (let b = 0; b < 4; b++) for (let k = 0; k < l; k++) fxPx(q, Math.round(x + Math.cos(a + (b - 1.5) * 0.4) * k), Math.round(y + Math.sin(a + (b - 1.5) * 0.4) * k), RECN_M[k > l - 2 ? 3 : b === 0 ? 0 : k < 2 ? 1 : 2]); } else enRock(q, x, y, 1.6 + 2.2 * h(9), a, RECN_T, 0, sd + i); }
});
// the stone itself, stopped: it stays on them for a tenth of a second at the end of its thread, and then it's jerked back      { k: which stone, v: the pile's body, x, y, a }
FX_KINDS.reCnStone = (q, e, u, dt) => {
  const v = e.v, c = { x: v.x, y: v.y + (v.lift || 0) - 58 }, s = clamp((dt - 0.1) / 0.13, 0, 1), k = s * s, x = lerp(e.x, c.x, k), y = lerp(e.y, c.y, k) - 14 * Math.sin(Math.PI * k), sh = dt < 0.1 ? Math.sin(dt * 150) * 1.6 * (1 - dt / 0.1) : 0; if (s >= 1) return;
  for (const [o, col, w] of [[0, '#14386e', 3], [0, dt < 0.1 ? '#f2fbff' : '#86c8ff', 1]]) { let px = c.x, py = c.y; for (let i = 1; i <= 12; i++) { const f = i / 12, nx = lerp(c.x, x, f), ny = lerp(c.y, y, f) + (dt < 0.1 ? Math.sin(f * 9 + dt * 160) * 1.3 : 9 * Math.sin(Math.PI * f) * (1 - s)); A1FX.ln(q, px, py, nx, ny, col, 1, w); px = nx; py = ny; } }
  if (e.k && s < 0.95) cnrPicDraw(q, e.k, x + sh, y, e.a + 260 * k * (e.dir || 1));
};
// its threads snap tight, all the way along the arc, at the instant it lands
FX_KINDS.reCnTaut = (q, e, u, dt) => { const P = e.v.cnG && e.v.cnG.P; if (!P || P.length < 2) return; const hum = Math.sin(dt * 170) * 2.4 * Math.exp(-dt * 12); for (let i = 1; i < P.length; i++) { const a = cnrAt(e.v, P[i - 1]), b = cnrAt(e.v, P[i]), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L; for (const o of [-9, 0, 9]) { const m = { x: (a.x + b.x) / 2 + nx * (o + hum), y: (a.y + b.y) / 2 + ny * (o + hum) }, A = { x: a.x + nx * o * 0.8, y: a.y + ny * o * 0.8 }, B = { x: b.x + nx * o * 0.8, y: b.y + ny * o * 0.8 }; for (const [col, w] of [['#14386e', 3], [u < 0.4 ? '#f2fbff' : '#86c8ff', 1]]) { A1FX.ln(q, A.x, A.y, m.x, m.y, col, 1, w); A1FX.ln(q, m.x, m.y, B.x, B.y, col, 1, w); } } } };
FX_FLOOR.add('reCnSink');
{
  const A = ART.cairn, act0 = A.actFx, st0 = A.state;
  A.actFx = function (V, a, t, due, dir) {
    act0.call(this, V, a, t, due, dir); const K = reDo(V, a, t, due, dir), v = K.av, id = a.id;
    if (id === 'cnrSkim') K.hit(0, (b, x, y, out, h) => { const X = h.u.x, Y = h.u.y; Fx.kind('reCnSlab', { x: X + dir * 13, y: Y - 1, dir, w: 46, h: 40, hitBehind: h.u, t0: b.L, life: 0.95 }); K.spray('sk', b.L, X + dir * 20, Y, { w: 13, h: 38, lean: 34, n: 30, T: RECN_T }); Fx.kind('reCnFlat', { x: X + dir * 6, y: Y + 2, dir, R: 34, hitBehind: h.u, t0: b.L, life: 0.6 }); });
    if (id === 'cnrBow') K.hit(0, (b, x, y, out, h) => { const X = h.u.x, Y = h.u.y; Fx.kind('reCnSink', { x: X, y: Y + 1, R: 54, t0: b.L, life: 2 }); Fx.kind('reCnFlat', { x: X, y: Y + 4, dir, R: 92, t0: b.L, life: 0.85, seed: 3 }); Fx.kind('reBillow', { x: X, fy: Y + 3, T: RECN_D, L: [[-34, -5, 13, 0.01, -46], [-20, -8, 12, 0, -30], [24, -5, 11, 0.01, 30], [40, -3, 9, 0.03, 38], [-54, -3, 10, 0.04, -52], [-70, -2, 7, 0.07, -50]].map(l => [l[0] * -dir, l[1], l[2], l[3], l[4] * -dir]), t0: b.L, life: 0.75, thin: 0.2, hitBehind: h.u }); Fx.kind('reCnTaut', { v, t0: b.L - 0.02, life: 0.4 }); });
    if (id === 'cnrScatter') a.blows.forEach((b0, i) => K.hit(i, (b, x, y, out, h) => {
      const X = h.u.x, Y = h.u.y, P = (v.cnG && v.cnG.P) || [], big = i === a.blows.length - 1; let s = null, bd = 1e9; for (const q of P) { const p = cnrAt(v, q), d = Math.hypot(p.x - X, p.y - (Y - 24)) + (big && q.k === 'top' ? -60 : 0); if (d < bd) { bd = d; s = q; } } const k = s ? s.k : 'e1', o = CNR_S[k], yy = Y - 25;
      Fx.kind('reCnStone', { k, v, x: X + dir * 9, y: yy, a: dir * (62 - 22 * (i % 3)), dir, hitBehind: h.u, t0: b.L - 0.01, life: 0.25 }); Fx.kind('reBillow', { x: X + dir * 13, fy: Y - 6, T: RECN_D2, L: [-1, -0.5, 0, 0.5, 1].map((f, j) => [f * o.w * (big ? 1.05 : 0.8), -20 + 3 * hash2(j, i, 5), o.h * (big ? 1.5 : 1.15) * (1 - 0.25 * f * f), 0.015 * j, f * 9 + dir * 12, 13 + 9 * hash2(j, i, 6)]), t0: b.L + 0.01, life: big ? 0.7 : 0.5, thin: 0.12, seed: i * 7 + 2, hitBehind: h.u });
      if (big) Fx.kind('reCnFlat', { x: X + dir * 10, y: Y, dir, R: 46, hitBehind: h.u, t0: b.L, life: 0.65, seed: 8 });
    }));
  };
  // struck: only the stone that took it is knocked out of line, and the threads pull it back in
  const hf0 = A.hitFx; A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); const P = v.cnG && v.cnG.P; if (!P || v.cnFell != null) return; let s = null, bd = 1e9; for (const q of P) { const d = Math.abs(cnrAt(v, q).y - (c.y + 4 * Math.sin(t * 31) * 4)); if (d < bd) { bd = d; s = q; } } if (s) v.reCn = { t, k: s.k, d: dir * View.dirOf(v.u), A: 9 + 7 * Math.min(1, k) }; Fx.kind('cnrChips', { x: c.x - dir * 6, y: c.y, fy: v.y, n: 6, an: dir > 0 ? -40 : -140, v: 130, sp: 90, seed: Math.round(t * 41) % 60, t0: t, life: 0.9 }); };
  A.state = function (v, p, t, a) { st0.call(this, v, p, t, a); const h = v.reCn, s = h ? t - h.t : 9; if (!h || s < 0 || s > 0.75 || !p.S) return; const q = p.S.find(z => z.k === h.k); if (!q) return; const x = h.A * (s < 0.035 ? s / 0.035 : Math.exp(-(s - 0.035) * 7.5) * Math.cos((s - 0.035) * 24)); q.x += h.d * x; q.a += h.d * x * 0.9; for (const z of p.S) if (z !== q && z.y < q.y) { const s2 = Math.max(0, s - 0.07), y = h.A * 0.45 * (s2 < 0.05 ? s2 / 0.05 : Math.exp(-(s2 - 0.05) * 7) * Math.cos((s2 - 0.05) * 20)); z.x += h.d * y; z.a += h.d * y * 0.6; }          // (the ones on top of it lean after it)
    p.q = (p.q || 0) + Math.round(x * 5); };
}
