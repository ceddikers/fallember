'use strict';
// AREAS 1 TO 3, AGAIN: the three moves two of them do together (area 1; docs/plan/90-areas-1-to-3-again.md). Loaded after the five it needs: re-tusker, re-duskwing, re-sackhead, re-miller, re-quarryox.
// Their rules, plans and poses are still js/foes/foepair-moves.js and foepair-fx.js. New: what the ground does, where the picture looks, and that whoever is hit goes with it.
//   Tickbird         the tusks lift a whole sheet of turf up behind them; half a second later the bird comes down through it and it falls apart in four.
//   Bank Shot        the wheel knocks the flour out of the old stone in one flat round cake, runs on under a wake of dust, and the road banks up behind them, so it rides up and comes back over their heads.
//   Wedge and Wheel  the road opens like a zip, flagstone by flagstone; the piece under their feet is levered up with them standing on it; the wheel comes up it and takes the end off.
const reFpN = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v); };
const reFpDot = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
const reFpLine = (q, a, b, c, w = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let i = 0; i <= n; i++) reFpDot(q, lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), c, w, 1); };

// ---------------------------------------------------------------- Tickbird
// a sheet of the road's turf stood up behind them by the tusks: its underside to us, dirt with roots hanging out of it, grass along the top. At t2 the talons go down through it: four strips, which topple away one after another     { x, y: its middle, fy, d, W, H, t2, seed, life }
FX_KINDS.reFpSheet = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), G = RETK_G.of(T), d = e.d, sd = (e.seed || 1) + 80, up = bxPop(dt + 0.02, 0.11), N = 4, cut = e.t2 ? t - e.t2 : -1, gone = bxFade(u, 0.82), W = e.W, H = e.H;
  // (its whole outline, once: how high each column stands, how ragged)
  for (let i = -W / 2; i < W / 2; i++) {
    const f = i / W + 0.5, hump = Math.pow(Math.sin(Math.PI * clamp(0.1 + f * 0.8, 0, 1)), 0.55), top = H * hump * (0.86 + 0.22 * reFpN(i * 0.13, 1, sd)) * up, foot = 7 * Math.pow(Math.abs(f * 2 - 1), 3) + 3 * hash2(i >> 1, 4, sd) - 1;
    for (let j = 0; j < top; j++) {
      const v = j / H, k = clamp(Math.floor((f + (d > 0 ? -0.24 : 0.24) * (v - 0.4) + 0.05 * (reFpN(j * 0.16, 3, sd) - 0.5)) * N), 0, N - 1), edge = Math.abs((f + (d > 0 ? -0.24 : 0.24) * (v - 0.4)) * N - Math.round((f + (d > 0 ? -0.24 : 0.24) * (v - 0.4)) * N)) * W / N, o = d < 0 ? k : N - 1 - k;
      let x = d * (10 + 26 * v * v) + i * (1 - 0.12 * v), y = -j; if (cut > 0) { const s = Math.max(0, cut - 0.05 - 0.07 * (N - 1 - o)), fall = clamp(5.2 * s * s + 1.1 * s, 0, 1), sp = easeOut(clamp(cut / 0.09, 0, 1)); x += (k - 1.5) * 5 * sp + d * fall * v * 34 + (k - 1.5) * 16 * fall * v; y *= 1 - 0.9 * fall; }
      const X = Math.round(e.x + x), Y = Math.round(e.fy + y); if (Y > e.fy + 3 || hash2(X, Y, sd) < gone) continue; const n = reFpN(i * 0.16, j * 0.3, sd + 1), h = hash2(i, j, sd), rim = top - j, lay = 1 - v + 0.16 * (reFpN(i * 0.09, 5, sd) - 0.5);
      let c = rim < 3 ? G[h > 0.45 ? 0 : 1] : rim < 5 ? G[h > 0.5 ? 1 : 2] : rim < 8 ? T[0] : lay < 0.3 ? T[n > 0.62 ? 1 : 0] : lay < 0.62 ? T[n > 0.7 ? 2 : 1] : T[n > 0.84 ? 3 : n > 0.4 ? 2 : 1]; if (n > 0.8 && h > 0.6 && rim > 8) c = T[3]; if (j < foot) continue; if (cut >= 0 && edge < 1.4) c = cut < 0.07 ? T[4] : T[0]; else if (cut >= 0 && edge < 2.6 && cut < 0.24) c = T[3];
      fxPx(q, X, Y, c);
    }
    if (top > 20 && (i & 3) === 0 && cut < 0.06) { const b = 2 + 4 * hash2(i, 5, sd), v = top / H; for (let j = 1; j < b; j++) fxPx(q, Math.round(e.x + d * (10 + 26 * v * v) + i * (1 - 0.12 * v) + d * j * 0.5), Math.round(e.fy - top - j), G[j > 2 ? 0 : 1]); }
    if (top > 30 && (i % 7 === 0) && cut < 0.1) { const l = 7 + 11 * hash2(i, 6, sd), j0 = top - 8 - 10 * hash2(i, 7, sd), v = j0 / H, sw = (hash2(i, 8, sd) - 0.5) * 4; for (let j = 0; j < l; j++) fxPx(q, Math.round(e.x + d * (10 + 26 * v * v) + i + sw * Math.sin(j * 0.4 + dt * 17)), Math.round(e.fy - j0 + j), j > l - 3 ? T[3] : T[4]); }
  }
  // dirt running out of it as long as it stands
  for (let i = 0; i < 30; i++) { const h = j => hash2(i, j, sd + 9), at = 0.04 + 0.42 * h(1), s = dt - at; if (s < 0 || s > 0.42) continue; const v = 0.35 + 0.6 * h(2), x = e.x + d * (10 + 26 * v * v) + (h(3) - 0.5) * W * 0.8 - d * 14 * s, y = e.fy - H * v * 0.9 + 20 * s + 330 * s * s; if (y < e.fy + 2) reFpDot(q, x, y, T[h(4) > 0.6 ? 3 : 2], h(5) > 0.7 ? 2 : 1, h(5) > 0.7 ? 2 : 1); }
});

// ---------------------------------------------------------------- Bank Shot
// the flour knocked out of the old millstone: one round flat cake of it, seen nearly edge on, with the stone's furrows still in it; it jumps off the face, cracks into pieces and comes down     { x, y, fy, side: which way the stone faces, seed, life }
FX_KINDS.reFpCake = EnPaint.wrap((q, e, u, dt) => {
  const F = REML_FL, s = -e.side, sd = (e.seed || 1) + 30, out = 2 + 13 * easeOut(clamp(dt / 0.13, 0, 1)), R = 27 * bxPop(dt + 0.03, 0.07), N = 7, br = Math.max(0, dt - 0.13), gone = Math.max(0, (dt - 0.3) / 0.42);
  // (each piece is a wedge of it, and goes its own way: turning, and falling faster the lower it sat)
  const C = Array.from({ length: N }, (_, k) => { const h = z => hash2(k, z, sd), a = (k + 0.5) / N * TAU, c = Math.cos(a) * R * 0.62 * 0.42, sn = Math.sin(a) * R * 0.62, tu = (h(1) - 0.5) * 7 * br; return { cx: c, cy: sn, ca: Math.cos(tu), sa: Math.sin(tu), x: s * (26 + 60 * h(2)) * br + c * 3 * br, y: sn * 1.5 * br - 24 * br + (150 + 90 * h(3)) * br * br }; });
  for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)) * 0.42; for (let i = -w - 5; i <= w; i++) {
    const rim = i < -w, x = rim ? -w : i, r = Math.hypot(x / 0.42, j) / R, a = (Math.atan2(j, x / 0.42) / TAU + 1) % 1, k = Math.floor(a * N) % N, c = C[k], seam = br > 0 && Math.abs(a * N - Math.round(a * N)) < 0.09 / Math.max(0.3, r); if (seam) continue; if (gone > 0 && reFpN(i * 0.28 + k * 5, j * 0.28, sd + 2) < gone + r * 0.18) continue;
    const g = (((a * 14 + r * 1.5) % 1) + 1) % 1 < 0.24 && r > 0.3 && r < 0.92, px = i - c.cx, py = j - c.cy, X = e.x + s * (out - (c.cx + px * c.ca - py * c.sa * 0.5)) + c.x, Y = e.y + c.cy + px * c.sa * 0.5 + py * c.ca + c.y; if (Y > e.fy) continue;
    fxPx(q, Math.round(X), Math.round(Y), rim ? (j < -R * 0.3 ? F[2] : F[1]) : r < 0.2 ? F[0] : r > 0.93 || (j < -R * 0.8) ? F[4] : g ? F[1] : r > 0.84 ? F[3] : j + i * 0.9 > R * 0.42 ? F[2] : F[3]);
  } }
});
// the wake of a stone rolling hard: two low banks of dust thrown up off the road where it has just been, further apart the older they are     { act, end, fl: how much flour is in it (s), len, h, seed, life }
FX_KINDS.reFpWake = (q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), F = REML_FL, sd = (e.seed || 1) + 10; let X0 = null;
  for (let i = 0; i <= 60; i++) { const a = i / 60 * e.len, tt = t - a; if (tt < e.t0) break; if (tt > e.end) continue; const o = fpWheelAt(e.act, tt); if (!o) continue; const x = Math.round(o.x); if (x === X0) continue; const from = X0 == null ? x : X0 + Math.sign(x - X0); X0 = x; const k = a / e.len, H = e.h * Math.min(1, k * 7) * Math.pow(1 - k, 0.8), P = tt - e.t0 < e.fl ? F : T, st = Math.sign(x - from) || 1;
    for (let X = from; X !== x + st; X += st) for (const z of [-1, 1]) { const top = H * (0.45 + 0.9 * reFpN(X * 0.17, z * 3 - t * 5, sd)) * (z < 0 ? 1.15 : 0.8), y0 = o.y + z * (2 + 8 * k); for (let j = 0; j < top; j++) { const g = j / Math.max(1, top); if (reFpN(X * 0.3, j * 0.35 - t * 9, sd + 2) < k * 0.75 + g * 0.25 - 0.08) continue; reFpDot(q, X + z * 0, y0 - j, P[g > 0.78 ? 4 : g > 0.45 ? 3 : g > 0.2 ? 2 : 1]); } } }
};

// ---------------------------------------------------------------- Wedge and Wheel
// the road opening: flagstones of it stood up on both sides of the crack, one pair after the other as it runs; when the wheel has gone by, each falls flat to its own side and lies there     { x0, y0, x1, y1, run, k: how far along the wheel comes in, in0, in1, seed, life }
FX_KINDS.reFpFlags = (q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), sd = (e.seed || 1) + 20, L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), n = Math.max(5, Math.round(L / 14)), d = Math.sign(e.x1 - e.x0) || 1, gone = bxFade(u, 0.8);
  for (const back of [1, 0]) for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n, a = t - e.t0 - e.run * s, h = z => hash2(i, z + back * 7, sd); if (a < 0 || h(9) < gone) continue; const off = t - (s < e.k ? e.t0 + e.run + 0.2 + 0.3 * s : lerp(e.in0, e.in1, (s - e.k) / (1 - e.k))) - 0.02 * h(1), f = off > 0 ? Math.min(1, 7 * off * off + 1.5 * off) : 0, th = f * 1.42 + 0.1 * Math.sin(Math.max(0, off - 0.3) * 40) * Math.exp(-Math.max(0, off - 0.3) * 16) * (off > 0.3 ? 1 : 0), k = bxPop(a, 0.08), H = (13 + 11 * h(2)) * k, w = 6 + 2 * h(3), z = back ? -1 : 1, x = lerp(e.x0, e.x1, s) + (h(4) - 0.5) * 4, y = lerp(e.y0, e.y1, s) + z * 4, ti = (h(5) - 0.5) * 7 + d * 3;
    const c = Math.cos(th), sn = Math.sin(th), P = (X, Y, D = 0) => [x + X + ti * Y / 24, y - Y * c + z * Y * sn * 0.46 - D * (1 - 0.6 * f) * (back ? 1 : -1) * 0], A = P(-w, 0), B = P(w, 0), C = P(w - 1.5, H * (0.8 + 0.2 * h(6))), D = P(-w + 1, H), th2 = [d * 3, -2];
    rePoly(q, [A, D, [D[0] + th2[0], D[1] + th2[1]], [C[0] + th2[0], C[1] + th2[1]], [B[0] + th2[0], B[1] + th2[1]], B], T[0]); rePoly(q, [A, B, C, D], T[f > 0.6 ? 2 : back ? 2 : 1]); rePoly(q, [P(-w + 1.5, H * 0.12), P(w - 2, H * 0.1), P(w - 2.5, H * 0.42), P(-w + 2, H * 0.5)], T[f > 0.6 ? 2 : back ? 1 : 0]);
    reFpLine(q, D, C, T[a < 0.1 ? 4 : 3]); reFpLine(q, D, [D[0] + th2[0], D[1] + th2[1]], T[3]); if (h(8) > 0.45) reFpLine(q, P(w * 0.2, H * 0.9), P(-w * 0.3, H * 0.4), T[0]);
  }
};
FX_FLOOR.add('reFpFlags');
// the piece of road under their feet, levered up: a thick slab, its near side showing the layers it's made of, low at the wheel's end. It falls back when it's done with     { x: them, y, d: the way the wheel comes, H, L1, drop, life }
const reFpLiftK = (e, t) => (t < e.L1 ? easeIn(clamp((t - e.L1 + 0.13) / 0.13, 0, 1)) : t < e.drop ? 1 + 0.1 * Math.exp(-(t - e.L1) * 9) * Math.cos((t - e.L1) * 30) : 1 - easeIn(clamp((t - e.drop) / 0.2, 0, 1)));
FX_KINDS.reFpLift = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T5 || (e.T5 = RE_G()), d = e.d, k = reFpLiftK(e, t), H = e.H * k, lo = e.x - d * 36, hi = e.x + d * 26, y1 = e.fy + 7, y0 = e.fy - 9, gone = bxFade(u, 0.86), bit = e.L2 && t > e.L2 ? 13 : 0, h1 = hi - d * bit, Hb = H * (1 - bit / 62), jag = i => (hash2(i, 3, 6) - 0.5) * 4; if (H < 1 || gone > 0.6) return;
  const f0 = [lo, y1], f1 = [h1, y1 - Hb], b1 = [h1 + d * 6, y0 - Hb], b0 = [lo + d * 6, y0], at = (s, v) => [lerp(lerp(f0[0], f1[0], s), lerp(b0[0], b1[0], s), v), lerp(lerp(f0[1], f1[1], s), lerp(b0[1], b1[1], s), v)];
  // (the hole it came out of, the raw end, the near side with its layers)
  { const J = i => (hash2(i, 5, 6) - 0.5) * 5, P = [[lo + d * 8, y1 - 1]]; for (let i = 1; i < 6; i++) P.push([lerp(lo + d * 8, hi, i / 6), y1 + J(i) * 0.5]); P.push([hi + d * 4, y1 - 3], [hi + d * 9 + J(7), (y0 + y1) / 2], [hi + d * 6, y0 + 2]); for (let i = 5; i > 0; i--) P.push([lerp(lo + d * 9, hi + d * 6, i / 6), y0 + J(i + 9) * 0.5]); rePoly(q, P, '#0c090d'); reFpLine(q, [hi + d * 4, y1 - 3], [hi + d * 9 + J(7), (y0 + y1) / 2], T[3]); for (let i = 1; i < 7; i++) reFpLine(q, P[i - 1], P[i], T[i & 1 ? 1 : 3]); }
  rePoly(q, [f1, b1, [b1[0] - d * 2, b1[1] + 11], [b1[0] - d * 5 + jag(1), b1[1] + 17], [h1 - d * 4, y1 - Hb + 18], [h1 - d * 1, y1 - Hb + 9]], T[0]); rePoly(q, [f0, f1, [h1 - d * 1, y1 - Hb + 7], [h1 - d * 4, y1 - Hb + 15], [h1 - d * 16, y1 - Hb * 0.78 + 13], [lo + d * 18, y1 - H * 0.3 + 11], [lo + d * 4, y1 + 2]], T[1]);
  for (const v of [5, 10]) for (let i = 6; i < 60 - bit; i++) { const x = lo + d * i, y = y1 - H * i / 62 + v * Math.min(1, i / 14) + (hash2(i >> 2, v, 6) - 0.5) * 2; if (hash2(i, v, 7) > 0.22) reFpDot(q, x, y, v > 6 ? T[0] : T[0]); if (hash2(i, v, 8) > 0.86) reFpDot(q, x, y + 2, T[3], 2, 1); }
  rePoly(q, [f0, f1, b1, b0], T[3]); rePoly(q, [at(0.03, 0.1), at(0.97, 0.1), at(0.97, 0.9), at(0.03, 0.9)], T[2]); for (const [a, b, c, g] of [[0.3, 0, 0.36, 0.55], [0.36, 0.55, 0.3, 1], [0.62, 1, 0.58, 0.4], [0.58, 0.4, 0.68, 0], [0.36, 0.55, 0.58, 0.4]]) reFpLine(q, at(a, b), at(c, g), T[0]);
  for (let i = 0; i < 16; i++) { const p = at(hash2(i, 1, 9), hash2(i, 2, 9)); reFpDot(q, p[0], p[1], T[i & 1 ? 3 : 1], 2 + (i & 1), 1); } reFpLine(q, f0, f1, T[4]); reFpLine(q, f1, b1, T[4]);
  // (what runs off it as it goes up)
  for (let i = 0; i < 18; i++) { const h = j => hash2(i, j, 14), s = t - e.L1 + 0.1 - 0.3 * h(1); if (s < 0 || s > 0.4) continue; const p = at(h(2), 0); const y = p[1] + 4 + 30 * s + 300 * s * s; if (y < y1 + 4) reFpDot(q, p[0] - d * 26 * s, y, T[h(3) > 0.5 ? 3 : 2], h(4) > 0.6 ? 2 : 1, 1); }
});

// ---------------------------------------------------------------- where the wheel goes after Bank Shot's hit: on past them, up the bank, off its lip and back over their heads
{
  const w0 = fpWheelAt;
  fpWheelAt = function (a, t) {
    const o = w0(a, t), f = a.fp; if (!o || !f || f.kind !== 'bs' || t < f.L) return o; const late = a.done && a.actor.kind === 'sackhead' ? (a.tailLate || 0) : 0, Lq = f.L + late + FP_BS.back, d = Math.sign(f.E.x - f.C.x) || -1, up = 0.17, R = RESK_RAMP, X = s => d * (6 + (R.W + 2) * s), lip = { x: f.E.x + X(1), h: 12 + R.H };
    if (t < f.L + up) { const s = (t - f.L) / up, k = s * (1.25 - 0.25 * s); o.x = f.E.x + d * (6 + (R.W + 2)) * k; o.y = f.E.y - 2 * k; o.h = 12 + R.H * k * k; } else { const s = clamp((t - f.L - up) / (Lq - f.L - up), 0, 1); o.x = lerp(lip.x, f.Q.x, s); o.y = lerp(f.E.y - 2, f.Q.y, s); o.h = lerp(lip.h, 14, s) + 66 * 4 * s * (1 - s) * 0.86; }
    o.rot = (f.E.x - f.R0.x) / 12 / D2R + d * (t - f.L) * 900; return o;
  };
}

Object.assign(SOUNDS, {
  // turf coming up in one piece, and later cut in four from the top down
  reFpSheetS(S, t) { S.thump(t, { f0: 110, f1: 34, dur: 0.36, gain: 0.4 }); S.scrape(t, { dur: 0.3, f0: 760, f1: 260, q: 1.2, gain: 0.15, flutter: 38, peak: 0.2 }); S.debris(t + 0.08, 9, 0.5, 380, 1400, 0.035); },
  reFpTearS(S, t) { for (let i = 0; i < 3; i++) S.scrape(t + i * 0.022, { dur: 0.17, f0: 1500 - 220 * i, f1: 380, q: 1.5, gain: 0.11, flutter: 60, peak: 0.12 }); S.thump(t + 0.02, { f0: 140, f1: 42, dur: 0.3, gain: 0.36 }); for (let i = 0; i < 4; i++) S.thump(t + 0.24 + i * 0.075, { f0: 96, f1: 48, dur: 0.12, gain: 0.13 }); },
  // flour out of a stone: the knock of it, then a soft breath
  reFpCakeS(S, t) { S.noise(t + 0.01, 0.34, { filter: 'lowpass', f0: 1500, f1: 260, gain: 0.15, attack: 0.004 }); S.thump(t, { f0: 190, f1: 70, dur: 0.18, gain: 0.26 }); },
  reFpRideS(S, t) { S.scrape(t, { dur: 0.2, f0: 300, f1: 760, q: 1.4, gain: 0.12, flutter: 34, peak: 0.6 }); S.swish(t + 0.12, { dur: 0.36, f0: 300, fp: 900, f1: 340, q: 0.9, gain: 0.08, peak: 0.3 }); },
  // flagstones standing up one after another; the big one
  reFpZipS(S, t, d = 0.5) { for (let i = 0; i < 9; i++) { const T = t + d * i / 9; S.thump(T, { f0: 130 - 5 * i, f1: 60, dur: 0.09, gain: 0.17 }); S.burst(T, { dur: 0.018, f: 900 + 70 * i, q: 2.4, gain: 0.07 }); } S.noise(t, d + 0.1, { filter: 'lowpass', f0: 420, f1: 160, gain: 0.12, attack: 0.02 }); },
  reFpLiftS(S, t) { S.thump(t, { f0: 84, f1: 28, dur: 0.5, gain: 0.46 }); S.scrape(t - 0.12 > 0 ? t - 0.12 : t, { dur: 0.3, f0: 260, f1: 620, q: 1.1, gain: 0.13, flutter: 26, peak: 0.5 }); S.debris(t + 0.05, 9, 0.5, 420, 1700, 0.035); },
});

// ---------------------------------------------------------------- what happens when
function reFpAct(V, a, t, due, dir) {
  const K = reDo(V, a, t, due, dir), B = a.blows, T0 = a.t0, tv = V.of(a.target), f = a.fp, live = i => B[i] && !(a.done && i >= a.bi), sn = (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o)), put = (k, T, n, o) => K.once('k' + k, T, () => Fx.kind(n, Object.assign({ t0: T }, o))); if (!tv) return;
  if (a.id === 'fpTickbird') {
    const L1 = B[0].L, L2 = B[1] ? B[1].L : L1 + 0.5, land = T0 + FP_TB.land, S = L1 - FP_TB.spring, at = T => fpSaddle(V, a, T), g = tv.u; if (!a.partner) return;
    sn('scr', T0 + 0.24, 'dScreech'); K.once('land', land, T => { const p = at(T); K.play('dFlap', T); K.play('tSnort', T + 0.27); for (const x of [-20, 17]) Fx.kind('gaSkirt', { x: p.x + x, y: p.y + 1, R: 15, dir: 0, T: RE_G(), t0: T + 0.05, life: 0.6, seed: 5 + x }); K.jolt('lj', T + 0.03, 2.5, { down: true, len: 0.2 }); });
    // the hoof that rakes: each time it digs in deeper
    for (const [i, T] of [[0, 1.54], [1, 1.86]]) K.once('paw' + i, T0 + T, T1 => { const p = at(T1); Fx.kind('reFurrow', { P: [[T1, p.x - 21, p.y + 2, 1.5], [T1 + 0.07, p.x - 9, p.y + 2 + i, 3 + i], [T1 + 0.13, p.x + 6, p.y + 2, 1]], x: p.x, y: p.y, t0: T1, life: 5, floor: true, seed: 11 + i }); Fx.kind('reSkChips', { x: p.x + 4, y: p.y + 2, w: 6, n: 5 + 2 * i, up: 90, sp: 80, dir: 1, s: 2, t0: T1 + 0.05, life: 1.1, seed: 21 + i, hitBehind: a.actor }); K.play('hoof', T1); });
    for (let i = 0; i < 6; i++) K.once('gd' + i, L1 - 0.4 + i * 0.07, T => { const p = at(T); K.play('hoof', T); Fx.kind('reFurrow', { P: [[T, p.x + 20, p.y + (i & 1 ? 3 : -2), 1.5], [T + 0.03, p.x + 9, p.y + (i & 1 ? 3 : -2), 3.4]], x: p.x, y: p.y, t0: T, life: 5, floor: true, seed: 31 + i }); if (i & 1) Fx.kind('gaSkirt', { x: p.x + 22, y: p.y + 1, R: 14, dir: 1, T: RE_G(), t0: T, life: 0.6, seed: 41 + i }); });
    // it lets go of his back: the air under its wings goes down either side of him along the road
    K.once('spr', S, T => { const p = at(T); K.play('dFlap', T); K.play('dScreech', T + 0.06); for (const z of [-1, 1]) Fx.kind('gaSkirt', { x: p.x + z * 26, y: p.y + 2, R: 30, dir: z, T: RE_G(), t0: T + 0.03, life: 0.65, seed: 51 + z }); K.jolt('sj', T, 3, { down: true, len: 0.18 }); });
    K.hit(0, (b, x, y, out) => { if (out) return; K.play('reFpSheetS', b.L); K.play('reTkRamS', b.L, { k: 1 }); Fx.kind('reFpSheet', { x: g.x + dir * 8, y: g.y - 46, fy: g.y + 1, d: dir, W: 78, H: 96, t2: L2, t0: b.L - 0.02, life: L2 - b.L + 0.95, seed: 3, hitBehind: b.tgt || a.target }); Fx.kind('reSkChips', { x: g.x + dir * 6, y: g.y + 2, w: 40, n: 9, up: 170, sp: 90, dir, s: 2.6, t0: b.L + 0.02, life: 1.5, seed: 61, hitBehind: b.tgt || a.target }); K.brk('hb', b.L, g.x - dir * 4, g.y + 2, 26); K.jolt('h0', b.L, 7, { dir, len: 0.26 }); }, 0);
    K.hit(1, (b, x, y, out) => { if (out) return; K.play('reFpTearS', b.L); K.play('dScreech', b.L + 0.12); for (let i = -1; i <= 1; i++) Fx.kind('reFurrow', { P: [[b.L, g.x - dir * (22 - 3 * i), g.y + i * 5 - 1, 1], [b.L + 0.05, g.x + dir * 6, g.y + i * 5 + 1, 4.2], [b.L + 0.1, g.x + dir * (40 - 5 * Math.abs(i)), g.y + i * 6 + 1, 1.4]], x: g.x, y: g.y, t0: b.L, life: 5, floor: true, seed: 71 + i }); Fx.kind('reSkChips', { x: g.x + dir * 22, y: g.y + 2, w: 34, n: 10, up: 130, sp: 110, dir, s: 2.4, t0: b.L + 0.04, life: 1.4, seed: 81, hitBehind: b.tgt || a.target }); for (const z of [-1, 1]) Fx.kind('gaSkirt', { x: g.x + z * 24, y: g.y + 2, R: 26, dir: z, T: RE_G(), t0: b.L + 0.03, life: 0.7, seed: 91 + z }); K.jolt('h1', b.L, 6, { down: true, len: 0.3 }); }, 0);
    sn('hm', L2 + 0.5, 'dFlap'); return;
  }
  if (!f) return; const G = () => RE_G(), chips = (x, y, T, o) => Fx.kind('reSkChips', Object.assign({ x, y, w: 10, n: 6, up: 110, sp: 80, dir: 0, s: 2.2, t0: T, life: 1.2 }, o));
  if (a.id === 'fpBankShot') {
    const mv = V.of(a.partner), late = a.done ? (a.tailLate || 0) : 0, Lq = f.L + late + FP_BS.back, d = Math.sign(f.E.x - f.C.x) || -1;
    for (const [k, T] of [[0, T0 + 1.08], [1, T0 + 1.32]]) K.once('kn' + k, T, () => { K.play('mlKnock', T); if (mv) Fx.kind('reMlShed', { x: mv.x - f.side * 9, y: mv.y - 27, fy: mv.y + 1, sp: k, t0: T, life: 0.7, hitBehind: null }); });
    K.once('rel', f.Tr, T => { K.play('sqBowl', T); K.play('reSkRollS', T, 0.35); Fx.kind('reFurrow', { P: [[T, f.R0.x, f.R0.y + 1, 2], [f.Tc, f.C.x, f.C.y + 1, 3]], x: f.R0.x, y: f.R0.y, t0: T, life: 4.5, floor: true, seed: 3 }); Fx.kind('reFpWake', { act: a, end: f.Tc, fl: 0, len: 0.17, h: 8, x: f.R0.x, y: f.R0.y, t0: T, life: f.Tc - T + 0.2, seed: 2 }); });
    // stone on stone
    K.once('clack', f.Tc, T => { const x = f.C.x + f.side * 12, y = f.C.y - 15; K.play('fpClack', T); K.play('reFpCakeS', T); Fx.kind('reFpCake', { x: x + f.side * 4, y: y - 11, fy: f.C.y + 1, side: f.side, t0: T, life: 0.85, seed: 5 }); chips(x, f.C.y + 1, T + 0.13, { z: 26, w: 6, n: 5, up: 60, sp: 90, dir: -f.side, seed: 9 }); if (mv) Fx.kind('reMlShed', { x: mv.x + f.side * 2, y: mv.y - 30, fy: mv.y + 1, sp: 2, t0: T + 0.02, life: 0.9 }); K.jolt('cj', T, 5, { dir: f.side, len: 0.2 });
      Fx.kind('reFurrow', { P: [[T, f.C.x, f.C.y + 1, 2.5], [f.L, f.E.x, f.E.y + 1, 3.5]], x: f.E.x, y: f.E.y, t0: T, life: 4.5, floor: true, seed: 4 }); Fx.kind('reFpWake', { act: a, end: f.L, fl: 0.2, len: 0.24, h: 13, x: f.C.x, y: f.C.y, t0: T + 0.09, life: f.L - T + 0.17, seed: 6 }); });
    for (let i = 0; i < 5; i++) { const T = f.Tc + (f.L - f.Tc) * (i + 0.5) / 5; K.once('g' + i, T, () => { const o = fpWheelAt(a, T); if (!o) return; K.play(i & 1 ? 'sqStep' : 'reSkRollS', T, i & 1 ? undefined : 0.2); chips(o.x - d * 6, o.y + 1, T, { n: 3, up: 90, sp: 50, dir: -d, seed: 20 + i, s: 1.8 }); }); }
    K.hit(0, (b, x, y, out) => { K.play('reFpRideS', b.L); K.play('reSkHeaveS', b.L); Fx.kind('reSkRamp', { x: f.E.x + d * 6, y: f.E.y - 2, fy: f.E.y, dir: d, t0: b.L - 0.05, life: 1.9, hitBehind: a.target }); chips(f.E.x + d * 54, f.E.y - 1, b.L + 0.15, { z: 40, w: 8, n: 8, up: 130, sp: 70, dir: d, s: 2.6, seed: 33, hitBehind: a.target }); if (out) return; K.play('reSkCrashS', b.L, 0.9); K.brk('hb', b.L, f.E.x, f.E.y + 2, 20); K.jolt('h0', b.L, 8, { dir: d, len: 0.28 }); }, 0);
    K.once('ca', Lq, T => { K.play('sqClank', T); chips(f.Q.x, f.Q.y + 1, T + 0.03, { n: 4, up: 60, sp: 40, seed: 44, s: 1.8 }); }); return;
  }
  if (a.id === 'fpWedge') {
    const g = tv.u, d = f.dir, Lq = f.L2 + FP_WW.back, drop = Math.max(f.L1 + 0.4, f.L2 + 0.14), kIn = fpDist(f.S, f.K) / Math.max(1, fpDist(f.S, f.Z));
    K.once('slam', f.Ts, T => { K.play('reQxSlamS', T); K.play('reFpZipS', T + 0.03, f.crack); Fx.kind('reQxDent', { x: f.S.x, y: f.S.y + 1, s: 12, up: 0, t0: T, life: 5, floor: true }); K.brk('sb', T, f.S.x, f.S.y + 1, 30); chips(f.S.x, f.S.y + 1, T, { w: 26, n: 13, up: 190, sp: 90, s: 3.2, seed: 51, life: 1.6 }); for (const z of [-1, 1]) Fx.kind('gaSkirt', { x: f.S.x + z * 22, y: f.S.y + 2, R: 24, dir: z, T: G(), t0: T, life: 0.7, seed: 52 + z }); K.jolt('sj', T, 9, { down: true, len: 0.34 });
      const P = [], n = 9; for (let i = 0; i <= n; i++) P.push([T + f.crack * i / n, lerp(f.S.x, f.Z.x, i / n), lerp(f.S.y, f.Z.y, i / n) + 1 + (i && i < n ? (hash2(i, 1, 61) - 0.5) * 5 : 0), i === n ? 1.5 : 4.5]); Fx.kind('reFurrow', { P, x: f.S.x, y: f.S.y, t0: T, life: 5.5, floor: true, seed: 53 });
      Fx.kind('reFpFlags', { x0: f.S.x + d * 14, y0: f.S.y, x1: f.Z.x - d * 26, y1: f.Z.y, x: (f.S.x + f.Z.x) / 2, y: f.S.y, run: f.crack, k: kIn, in0: f.Tk, in1: f.Te, t0: T + 0.02, life: Lq - T + 0.9, seed: 54, floor: true }); });
    for (let i = 0; i < 5; i++) { const s = (i + 0.6) / 5; K.once('cf' + i, f.Ts + f.crack * s, T => { chips(lerp(f.S.x, f.Z.x, s), lerp(f.S.y, f.Z.y, s) + 1, T, { n: 5, up: 130, sp: 60, dir: d, s: 2.6, seed: 60 + i }); K.jolt('cj' + i, T, 2.5, { down: true, len: 0.1 }); }); }
    K.once('rel', f.Tr, T => { K.play('sqBowl', T); Fx.kind('reFurrow', { P: [[T, f.R0.x, f.R0.y + 1, 2], [f.Tk, f.K.x, f.K.y + 1, 3]], x: f.R0.x, y: f.R0.y, t0: T, life: 4.5, floor: true, seed: 71 }); Fx.kind('reFpWake', { act: a, end: f.Te, fl: 0, len: 0.2, h: 12, x: f.R0.x, y: f.R0.y, t0: T, life: f.Te - T + 0.22, seed: 72 }); });
    K.once('in', f.Tk, T => { K.play('sqStone', T); K.play('reSkRollS', T, Math.max(0.2, f.Te - T)); chips(f.K.x, f.K.y + 1, T, { n: 5, up: 110, sp: 70, dir: d, seed: 74 }); Fx.kind('reSkSpark', { x: f.K.x, y: f.K.y - 2, fy: f.K.y + 2, dir: -d, n: 12, sp: 130, up: 120, run: Math.max(0.1, f.Te - T), t0: T, life: 1, seed: 75 }); });
    // the slab under them. It takes them up with it
    sn('rum', f.L1 - 0.24, 'qxRumble'); K.once('lift', f.L1 - 0.13, T => { a.reFpUp = Fx.kind('reFpLift', { x: g.x, y: g.y - 14, fy: g.y + 1, d, H: 36, L1: f.L1, L2: live(1) ? f.L2 : 0, drop, t0: T, life: drop - T + 0.5, hitBehind: a.target }) || { L1: f.L1, drop, H: 36 }; a.reFpUp0 = { L1: f.L1, drop }; });
    K.hit(0, (b, x, y, out) => { if (out) return; K.play('reFpLiftS', b.L); chips(g.x + d * 22, g.y + 1, b.L, { z: 26, w: 16, n: 8, up: 170, sp: 70, dir: d, s: 3, seed: 81, hitBehind: a.target, life: 1.5 }); Fx.kind('gaSkirt', { x: g.x + d * 28, y: g.y + 4, R: 26, dir: d, T: G(), t0: b.L, life: 0.7, seed: 82, hitBehind: a.target }); K.jolt('h0', b.L, 7, { up: true, len: 0.28 }); }, 0);
    sn('rmp', f.Te, 'sqWhoosh'); K.once('drp', drop + 0.18, T => { K.play('qxStamp', T); chips(g.x, g.y + 3, T, { w: 54, n: 8, up: 70, sp: 40, s: 2.2, seed: 91 }); for (const z of [-1, 1]) Fx.kind('gaSkirt', { x: g.x + z * 28, y: g.y + 5, R: 22, dir: z, T: G(), t0: T, life: 0.7, seed: 92 + z }); K.jolt('dj', T, 3.5, { down: true, len: 0.2 }); });
    K.hit(1, (b, x, y, out) => { if (out) return; K.play('reSkCrashS', b.L, 1); K.play('reQxBurstS', b.L, 0.8); chips(g.x + d * 20, g.y + 1, b.L, { z: 34, w: 12, n: 5, up: 170, sp: 170, dir: d, s: 6.4, seed: 95, life: 1.7, hitBehind: a.target }); chips(g.x + d * 16, g.y + 1, b.L, { z: 30, w: 16, n: 9, up: 150, sp: 120, dir: d, s: 2.6, seed: 96, life: 1.4, hitBehind: a.target }); K.jolt('h1', b.L, 9, { dir: d, len: 0.32 }); }, 0);
    K.once('ca', Lq, T => { K.play('sqClank', T); chips(f.Q.x, f.Q.y + 1, T + 0.03, { n: 4, up: 60, sp: 40, seed: 97, s: 1.8 }); });
  }
}
// ---------------------------------------------------------------- where the picture looks
function reFpCam(V, a, t, c) {
  const s = t - a.t0, v = V.of(a.actor), w = V.of(a.partner), g = a.target, f = a.fp, B = a.blows; if (!v || !w || s < 0.25 || !B.length) return null; const d = V.dirOf(a.actor), lo = Math.min(v.u.x, w.u.x), hi = Math.max(v.u.x, w.u.x), o = (z, up, y, ease = 5) => ({ from: 0.25, z, up, y, ease, min: 1.05, stay: 0.55 });
  if (a.id === 'fpTickbird') { const L1 = B[0].L; if (t < L1 - 0.42) return sfkFrame(V, a, t, c, v.x - 80, v.x + 80, o(1.55, 62, v.y, 4)); return sfkFrame(V, a, t, c, Math.min(g.x, v.x) - 60, Math.max(g.x, v.x) + 50, o(t < L1 ? 1.4 : 1.7, 58, g.y, 6)); }
  if (!f) return null; const wh = fpWheelAt(a, t);
  if (a.id === 'fpBankShot') { if (t < f.Tc + 0.1) return sfkFrame(V, a, t, c, lo - 60, hi + 60, o(1.75, 40, (v.u.y + w.u.y) / 2, 4)); if (t < f.L - 0.22 && wh) return sfkFrame(V, a, t, c, wh.x - 70 + d * 40, wh.x + 70 + d * 40, o(1.5, 44, wh.y, 6)); return sfkFrame(V, a, t, c, Math.min(g.x, g.x + d * 80) - 20, Math.max(g.x, g.x + d * 80) + 50, o(1.7, 56, g.y, 7)); }
  if (t < f.Ts + 0.12) return sfkFrame(V, a, t, c, lo - 80, hi + 50, o(1.65, 46, (v.u.y + w.u.y) / 2, 4)); if (t < f.Ts + f.crack) { const x = lerp(f.S.x, f.Z.x, (t - f.Ts) / f.crack); return sfkFrame(V, a, t, c, x - 80, x + 90, o(1.5, 40, lerp(f.S.y, f.Z.y, (t - f.Ts) / f.crack), 7)); } return sfkFrame(V, a, t, c, g.x - 80, g.x + 90, o(1.65, 50, g.y, 6));
}
for (const n of ['tusker', 'tuskerGC', 'sackhead', 'sackheadGC', 'quarryox', 'quarryoxGC']) {
  const A = ART[n]; if (!A) continue; const x0 = A.actFx, c0 = A.cineCam, k0 = A.carryOf;
  A.actFx = function (V, a, t, due, dir) { return a.move.fp ? reFpAct(V, a, t, due, dir) : x0 ? x0.call(this, V, a, t, due, dir) : undefined; };
  A.cineCam = function (V, a, t, c) { return a.move.fp ? reFpCam(V, a, t, c) : c0 ? c0.call(this, V, a, t, c) : null; };
  // up on the slab with it, off their feet for a moment, and down again when it drops
  A.carryOf = function (v, t, a) { const c = k0 ? k0.call(this, v, t, a) : null, e = a && a.id === 'fpWedge' && a.reFpUp0; if (!e || v.u !== a.target) return c; const k = reFpLiftK(e, t); if (k <= 0) return c; const s = t - e.L1; return { x: (c ? c.x : 0) + (s > 0 ? View.dirOf(a.actor) * 5 * clamp(s / 0.2, 0, 1) * k : 0), y: (c ? c.y : 0) - 21 * k - (s > 0 && s < 0.34 && !(a.done && a.bi < 1) ? 34 * s * (0.34 - s) / 0.0289 * 0.3 : 0) }; };
}
if (typeof FOE_SHAPES !== 'undefined') for (const id of ['fpTickbird', 'fpBankShot', 'fpWedge']) FOE_SHAPES[id] = () => {};
MOVES.fpTickbird.camTall = 150; MOVES.fpBankShot.camTall = 110; MOVES.fpWedge.camTall = 110;
