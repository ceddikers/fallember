'use strict';
// AREAS 1 TO 3, AGAIN: the Thing on the Roof (area 1, act 3; docs/plan/90-areas-1-to-3-again.md). Loaded last. Its body and its poses are what they were (js/foes/roof.js): they're
// good. New is what it does to people and to the mine. Three materials, and no others:
//   its hooks    long torn rents, black inside, one edge raw and pale; the same lines scored in the floor
//   its venom    one violet, thick as glue: a gob on a rope that hangs from its jaws, slaps round somebody and runs down to the floor
//   the roof     dust that comes down in curtains, pit props, slabs with roots in them. It hangs from that roof, so whatever it does up there comes down on them
// The moment: Roof Fall. The mine goes brown and dark, dust runs down over the lamp, six eyes open in the black one after another. Then they get bigger.
const RERF_V = ['#0a0314', '#1d0733', '#3a1163', '#64289c', '#9a5ae8', '#dcc0ff'], RERF_B = ['#241f1c', '#5c564c', '#a49c88', '#e0dacb'], RERF_P = ['#0e0806', '#291811', '#4c2d1c', '#76492b', '#a8743f'], RERF_K = '#07050c';
const reRfH = (i, j, s) => hash2(i, j, s), reRfN = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(hash2(X, Y, s), hash2(X + 1, Y, s), u), lerp(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), u), v); };
const reRfPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };

// ---------------------------------------------------------------- hooks
// n rents torn open side by side: they run the way the hooks went, are pulled apart, and close up in rags     { x, y: the middle, ang, len, gap, n, w, bend, life }
FX_KINDS.reRfTear = EnPaint.wrap((q, e, u, dt) => {
  const n = e.n || 3, ca = Math.cos(e.ang), sa = Math.sin(e.ang), sd = e.seed || 1, gone = bxFade(u, 0.5), gap = 1.12 * (e.gap || 13), D = e.bend == null ? 9 : e.bend, up = ca < 0 ? 1 : -1;
  for (let c = 0; c < n; c++) {
    const m = c - (n - 1) / 2, L = e.len * (n > 2 && !m ? 1 : 0.7 + 0.2 * reRfH(c, 1, sd)), s0 = 0.014 * Math.abs(m), run = clamp((dt + 0.02 - s0) / 0.055, 0, 1), W = 0.78 * (e.w || 5.5) * (m ? 0.8 : 1) * (0.3 + 0.7 * smooth(clamp((dt - s0) / 0.1, 0, 1))) * (1 - 0.85 * gone), sh = (reRfH(c, 2, sd) - 0.5) * e.len * 0.16;
    for (let i = 0; i < L * run; i += 0.7) {
      const f = i / L; if (gone > 0.05 && Math.abs(f - 0.45) > 0.62 - gone * 0.6 + 0.1 * reRfN(i * 0.4, c * 3, sd)) continue; const k = i - L / 2 + sh, o = m * gap * (0.75 + 0.45 * f) + D * Math.sin(Math.PI * f), cx = e.x + ca * k - sa * o, cy = e.y + sa * k + ca * o, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.02 + f * 0.97)), 0.95) * (0.62 + 0.76 * reRfN(i * 0.3, c * 9, sd)); if (w < 0.5) { fxPx(q, Math.round(cx), Math.round(cy), RERF_B[1]); continue; }
      const strand = reRfN(i * 0.55, c * 5 + 40, sd) > 0.74 && gone < 0.5;
      for (let v = -w; v <= w; v += 0.7) { const x = Math.round(cx - sa * v), y = Math.round(cy + ca * v), lit = up * v; fxPx(q, x, y, lit > w - 1.1 ? (reRfN(i * 0.2, c + 70, sd) > 0.38 ? RERF_B[3] : RERF_B[2]) : lit < -w + 1.1 ? RERF_B[0] : strand ? RERF_V[2] : lit > w - 2.2 ? RERF_V[1] : RERF_K); }
      // a rag of what was torn, left hanging off the raw edge
      if (reRfH(Math.floor(i / 6), c, sd + 5) > 0.7) { const r = (i % 6) / 6, l = (1 - r) * (3 + 3 * reRfH(Math.floor(i / 6), c, sd + 6)) * (1 - gone); for (let z = 0; z < l; z++) fxPx(q, Math.round(cx - sa * up * (w + z) + ca * z * 0.6), Math.round(cy + ca * up * (w + z) + sa * z * 0.6 + z * 0.3), z < 1 ? RERF_B[2] : RERF_B[1]); }
    }
  }
});
// the same hooks in the floor: scored lines with a lip, and what they scraped out lying at the end     { x, y, len, dir, n, gap, slant, life }
FX_FLOOR.add('reRfScore');
FX_KINDS.reRfScore = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), n = e.n || 3, sd = (e.seed || 1) + 30, gone = bxFade(u, 0.6), run = clamp(dt / 0.08, 0, 1), d = e.dir || 1;
  for (let c = 0; c < n; c++) { const m = c - (n - 1) / 2, L = e.len * (m ? 0.72 + 0.2 * reRfH(c, 1, sd) : 1), y0 = e.y + m * (e.gap || 5), st = (reRfH(c, 3, sd) - 0.5) * 10; for (let i = 0; i < L * run; i++) { const f = i / L, x = Math.round(e.x + d * (i - L / 2 + st)), y = Math.round(y0 + (e.slant || 0) * (f - 0.5) + 1.6 * Math.sin(Math.PI * f) * (m || 0.6)), N = reRfH(x, c, sd); if (N < gone) continue; const w = f < 0.1 || f > 0.9 ? 1 : 2; q.fillStyle = T[0]; q.fillRect(x, y, 1, w); if (reRfN(i * 0.22, c * 7, sd) > 0.36) { q.fillStyle = f > 0.7 ? T[4] : T[3]; q.fillRect(x, y + w, 1, 1); } if (N > 0.93) { q.fillStyle = T[2]; q.fillRect(x, y - 1 - Math.round(N * 40) % 3, 2, 1); } } }
};
// one place where a hook has gone in: a narrow spike of splinters straight up out of the floor     { x, fy, h, n, lean }
FX_KINDS.reRfSpike = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), n = e.n || 6, sd = (e.seed || 1) + 60, up = dt < 0.045 ? dt / 0.045 : 1 - 0.9 * Math.pow(clamp((dt - 0.09) / Math.max(0.1, e.life - 0.09), 0, 1), 1.6), gone = bxFade(u, 0.55);
  for (let i = 0; i < n; i++) { const h = j => reRfH(i, j, sd), m = i / (n - 1) * 2 - 1, H = e.h * (1 - 0.62 * Math.abs(m)) * (0.7 + 0.45 * h(1)) * up, x = e.x + m * 9 + (h(2) - 0.5) * 3, lx = (m * 9 + (e.lean || 0)) * up, w = (2.2 + 1.8 * h(3)) * (1 - 0.6 * gone); if (H < 2 || h(4) < gone) continue; const y = e.fy + (h(5) - 0.4) * 4, A = [x + lx, y - H]; rePoly(q, [[x - w, y], [x + w, y], A], T[1]); rePoly(q, [[x - w, y], [x - w * 0.1, y], A], T[3]); reRfPx(q, A[0], A[1], T[4]); }
  for (let i = 0; i < 7; i++) { const h = j => reRfH(i, j, sd + 9), s = dt, vx = (h(1) - 0.5) * 90 + (e.lean || 0) * 3, x = e.x + vx * s, y = e.fy - (90 + 90 * h(2)) * s + 420 * s * s; if (y > e.fy + 2) continue; q.fillStyle = T[h(3) > 0.5 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(y), h(4) > 0.5 ? 2 : 1, h(4) > 0.7 ? 2 : 1); }
};
// a low edge of floor ripped up behind them as an arm goes through: plates, rougher and higher toward the far end     { x0, x1, fy, h, rough, run }
FX_KINDS.reRfRip = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), d = Math.sign(e.x1 - e.x0), L = Math.abs(e.x1 - e.x0), sd = (e.seed || 1) + 90, run = e.run || 0.09, gone = bxFade(u, 0.55); let i = 0, a = 0;
  while (a < L) { const h = j => reRfH(i, j, sd), w = 7 + 8 * h(1) * (1 + (e.rough || 0)), f = (a + w / 2) / L, s = dt - run * f; i++; const x = e.x0 + d * a; a += w * 0.86; if (s <= 0 || h(6) < gone) continue;
    const pop = bxPop(s, 0.05), back = smooth(clamp((s - 0.16) / 0.4, 0, 1)), H = e.h * (0.45 + 0.65 * f) * (0.7 + 0.55 * h(2)) * pop * (1 - 0.8 * back), y = e.fy + 2 * h(3), k = 4 + 5 * h(4) * (0.6 + f), A = [x + d * (w * 0.5 - k * 0.2), y], B = [x + d * w * 1.05, y], C = [B[0] + d * k, y - H * (0.75 + 0.3 * h(5))], E = [A[0] + d * k * 0.7, y - H];
    rePoly(q, [A, B, C, E], T[1]); rePoly(q, [E, C, [C[0] - d * 1.5, C[1] + 2.6], [E[0] - d * 1.5, E[1] + 2.6]], T[3]); const nn = Math.max(1, Math.round(Math.abs(C[0] - E[0]))); for (let z = 0; z <= nn; z++) reRfPx(q, lerp(E[0], C[0], z / nn), lerp(E[1], C[1], z / nn), h(7) + z % 3 * 0.1 > 0.3 ? T[4] : T[3]); if (H > 6) { q.fillStyle = T[0]; q.fillRect(Math.round(Math.min(A[0], B[0])), Math.round(y - 1), Math.round(Math.abs(B[0] - A[0])), 2); } }
  for (let j = 0; j < 12; j++) { const h = z => reRfH(j, z, sd + 5), f = h(1), s = dt - run * f; if (s < 0) continue; const x = e.x0 + d * (L * f + (30 + 70 * h(2)) * s), y = e.fy - (60 + 90 * h(3)) * (0.5 + 0.7 * f) * s + 330 * s * s; if (y > e.fy + 3) continue; q.fillStyle = T[h(4) > 0.6 ? 3 : 2]; q.fillRect(Math.round(x), Math.round(y), h(5) > 0.5 ? 2 : 1, h(5) > 0.75 ? 2 : 1); }
};
// its hooks' own way through the air (js/foes/roof.js draws it from the body): bone and dust now, thin, not a violet beam
{ const old = FX_KINDS.rfSlash; if (old) FX_KINDS.rfSlash = function (q, e, u, dt, t) { const k = RF_VEN.slice(); RF_VEN[2] = '#3c3844'; RF_VEN[4] = '#8f887c'; RF_VEN[5] = '#ddd6c6'; try { old.call(this, q, e, u, dt, t); } finally { for (let i = 0; i < k.length; i++) RF_VEN[i] = k[i]; } }; }

// ---------------------------------------------------------------- venom
// a body of it out of lumps [x, y, r], run together and lit from the upper left; wet, so its lights are small and hard
function reRfGoo(q, B, sd, gone) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of B) { x0 = Math.min(x0, b[0] - b[2] * 1.5); x1 = Math.max(x1, b[0] + b[2] * 1.5); y0 = Math.min(y0, b[1] - b[2] * 1.5); y1 = Math.max(y1, b[1] + b[2] * 1.5); } x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); y1 = Math.ceil(y1);
  for (let y = y0; y <= y1; y++) { const N = B.filter(b => Math.abs(y - b[1]) < b[2] * 1.6); if (!N.length) continue; for (let x = x0; x <= x1; x++) { let F = 0, gx = 0, gy = 0; for (const b of N) { const X = x - b[0], Y = y - b[1], d = (X * X + Y * Y) / (b[2] * b[2]); if (d > 2.5) continue; const z = 1 - d / 2.5, w = z * z; F += w; gx += X / b[2] * w; gy += Y / b[2] * w; } if (F < 0.36 || (gone > 0 && reRfN(x * 0.24, y * 0.16, sd) < gone * 1.1)) continue;
    const l = -(gx * 0.75 + gy) / F, c = F < 0.47 ? 0 : l > 0.62 ? 4 : l > 0.2 ? 3 : l > -0.38 ? 2 : 1; reRfPx(q, x, y, F > 0.5 && l > 0.66 && l < 0.8 && gx < 0 && reRfN(x * 0.5, y * 0.5, sd) > 0.45 ? RERF_V[5] : RERF_V[c]); } }
}
// a rope of it between two points, hanging through by sag; broken (0..1): how far each end has run back from where it parted
function reRfRope(q, A, B, sag, w, broken, t) { const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) + sag); for (let i = 0; i <= n; i++) { const f = i / n, g = broken > 0 ? (f < 0.55 ? 0.55 - f : f - 0.55) : 1; if (broken > 0 && g < 0.5 * broken) continue; const th = Math.max(0.6, w * (0.4 + 1.1 * Math.pow(Math.abs(f - 0.5) * 2, 2)) * (1 + 0.35 * Math.sin(f * 21 - t * 13))), x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f) + sag * 4 * f * (1 - f), H = Math.max(1, Math.round(th * 2)); q.fillStyle = RERF_V[2]; q.fillRect(Math.round(x), Math.round(y - th), 1, H); if (H > 2) { q.fillStyle = RERF_V[0]; q.fillRect(Math.round(x), Math.round(y - th) + H - 1, 1, 1); } q.fillStyle = RERF_V[H > 1 ? 4 : 3]; q.fillRect(Math.round(x), Math.round(y - th), 1, 1); } }
// a gob on its way, on a rope that still hangs from the jaws     { a: [x, y] of the jaws, b: where it lands, arc, r, L: when, act }
FX_KINDS.reRfGob = (q, e, u, dt, t) => {
  const f = clamp(dt / (e.L - e.t0), 0, 1), at = k => [lerp(e.a[0], e.b[0], k), lerp(e.a[1], e.b[1], k) - Math.sin(Math.PI * k) * e.arc], g = f * f * 0.35 + f * 0.65, m = e.from ? e.from(t) : e.a;
  if (f < 1) { const p = at(g), o = at(Math.max(0, g - 0.06)), an = Math.atan2(p[1] - o[1], p[0] - o[0]), B = []; for (let i = 0; i < 6; i++) { const z = i * e.r * 0.62; B.push([p[0] - Math.cos(an) * z + Math.sin(i * 2 + t * 30) * 0.8, p[1] - Math.sin(an) * z + i * i * 0.12 * e.r * 0.2, e.r * (1 - i * 0.15)]); } reRfRope(q, m, [B[5][0], B[5][1]], 5 + 12 * g, e.r * 0.22, 0, t); reRfGoo(q, B, e.seed, 0); return; }
  const s = t - e.L, k = clamp(s / 0.42, 0, 1); if (k < 1) reRfRope(q, m, [e.b[0] + 4, e.b[1]], 14 + 46 * k, e.r * 0.2, k, t);
};
// ... and round them: it hits from one side, folds round behind, and runs down to the floor in ropes     { x, fy, y: how high it hits, w, dir: which way it was flying, n: how many ropes, life }
FX_KINDS.reRfRag = (q, e, u, dt, t) => {
  const d = e.dir, sd = (e.seed || 1) + 17, w = e.w, hit = 1 - Math.exp(-dt * 34), fold = smooth(clamp((dt - 0.03) / 0.16, 0, 1)), gone = bxFade(u, 0.66), slip = 34 * Math.pow(clamp((dt - 0.18) / Math.max(0.2, e.life - 0.18), 0, 1), 1.7), y0 = e.fy - e.y, B = [];
  for (let i = 0; i < 7; i++) { const h = j => reRfH(i, j, sd), f = i / 6 * 2 - 1, X = e.x + d * (w * 0.15 + f * w * (0.45 + 0.55 * hit) * (f > 0 ? 1.15 : 0.8)), Y = y0 - (e.up || 7) * (f > 0 ? f * (1 - fold * 0.5) : -f * 0.4) + 11 * fold * Math.abs(f) + slip * (0.7 + 0.5 * h(1)) + (h(2) - 0.5) * 6; B.push([X, Math.min(e.fy - 2, Y), (w * 0.34) * (1 - 0.42 * Math.abs(f)) * (0.85 + 0.3 * h(3)) * (1 - 0.35 * u)]); }
  const n = e.n || 5; for (let i = 0; i < n; i++) { const h = j => reRfH(i, j, sd + 7), f = (i + 0.5) / n * 2 - 1 + (h(1) - 0.5) * 0.3, X = e.x + d * (w * 0.15 + f * w * 0.95), top = y0 + 6 + slip, s = Math.max(0, dt - 0.05 - 0.12 * h(2)), end = Math.min(e.fy + 3 * h(5), top + (150 + 150 * h(3)) * s * (0.5 + s * 2.2)), m = Math.max(2, Math.ceil((end - top) / 5)), r = 1.5 + 1.3 * h(4), sl = d * 9 * h(6); for (let j = 0; j <= m; j++) { const k = j / m; B.push([X + sl * k, lerp(top, end, k), r * (1 - 0.45 * Math.sin(Math.PI * k)) + (j === m ? 1.4 : 0)]); } }
  reRfGoo(q, B, sd, gone);
};
// what hangs off the props afterwards, dripping     { x, w, n, y0: where it hangs from, len, fy }
FX_KINDS.reRfHang = (q, e, u, dt, t) => { const sd = (e.seed || 1) + 27, gone = bxFade(u, 0.7); for (let i = 0; i < e.n; i++) { const h = j => reRfH(i, j, sd); if (h(9) < gone) continue; const x = e.x + ((i + 0.5) / e.n - 0.5) * e.w + (h(1) - 0.5) * 6, L = e.len * (0.45 + 0.55 * h(2)) * (1 - Math.exp(-dt * 9)) * (1 + 0.5 * u), sw = 2.4 * Math.sin(t * 2.3 + i) * (1 - u); reRfRope(q, [x, e.y0], [x + sw + 0.5, e.y0 + L], 0, 0.8 + 0.7 * h(3), 0, t * 0.3); const P = 0.55 + 0.4 * h(4), s = (t + h(5)) % P, y = e.y0 + L + 330 * s * s; if (y < e.fy) { q.fillStyle = RERF_V[3]; q.fillRect(Math.round(x + sw), Math.round(y), 2, 3); q.fillStyle = RERF_V[5]; q.fillRect(Math.round(x + sw), Math.round(y), 1, 1); } else if (y < e.fy + 14) { q.fillStyle = RERF_V[3]; q.fillRect(Math.round(x + sw) - 3, e.fy, 2, 1); q.fillRect(Math.round(x + sw) + 3, e.fy, 2, 1); } } };

// ---------------------------------------------------------------- the roof
const RERF_D = ['#17131c', '#2b2533', '#453d4d', '#6a6170', '#958b98'];
// dust and grit coming down in a curtain: streams of it, thick at the front, thin behind, and what they do on the floor     { x, w, fy, fall: how long it takes to get down, pour: how long it goes on, T, dir, life }
FX_KINDS.reRfCurtain = (q, e, u, dt, t) => {
  const T = e.T || RERF_D, sd = (e.seed || 1) + 41, fall = e.fall || 0.26, pour = e.pour || 0.3, gone = bxFade(u, 0.7), W = e.w / 2, top = e.y0 == null ? -12 : e.y0, X0 = Math.round(e.x);
  for (let i = -Math.ceil(W); i <= W; i++) {
    const f = i / W, N = reRfN(i * 0.19 + 60, 3, sd) * 0.7 + reRfN(i * 0.55 + 60, 9, sd) * 0.3, th = 0.4 + 0.34 * Math.pow(Math.abs(f), 1.6); if (N < th) continue; const thick = clamp((N - th) / 0.3, 0, 1), lag = 0.1 * reRfN(i * 0.3 + 20, 5, sd), a = clamp((dt - lag) / fall, 0, 1), b = clamp((dt - lag - pour * (0.5 + thick)) / (fall * 1.25), 0, 1); if (a <= 0 || b >= 1) continue; const yb = lerp(top, e.fy + 3 * reRfH(i, 2, sd), a * a), yt = lerp(top, e.fy, b * b), edge = reRfN((i - 1) * 0.19 + 60, 3, sd) < N;
    for (let y = Math.round(yt); y < yb; y += 3) { const v = reRfN(i * 0.4, (y - 300 * dt) * 0.07, sd + 3), k = (y - yt) / Math.max(1, yb - yt); if (v < 0.24 + 0.3 * (1 - k) * (1 - thick) + gone) continue; q.fillStyle = T[yb - y < 7 && a < 1 ? 3 : v > 0.72 && edge ? 3 : v > 0.5 ? 2 : 1]; q.fillRect(X0 + i, y, 1, Math.min(3, Math.ceil(yb - y))); } }
  for (let i = 0; i < (e.stones || 8); i++) { const h = j => reRfH(i, j, sd + 8), s = dt - 0.05 - pour * h(1); if (s < 0) continue; const x = X0 + (h(2) - 0.5) * e.w * 0.9, z = fall * (0.95 + 0.2 * h(3)), r = 1 + 2 * h(4) * (e.big || 0.7); let y = top + (e.fy - top) * (s / z) ** 2, X = x; if (s > z) { const b = s - z; y = e.fy - 70 * b * (1 - h(5) * 0.5) + 260 * b * b; X = x + (h(6) - 0.5) * 60 * Math.min(b, 0.3); if (y > e.fy) y = e.fy; } if (h(7) < gone) continue; const R = Math.round(r); q.fillStyle = T[1]; q.fillRect(Math.round(X), Math.round(y - R), R + 1, R + 1); q.fillStyle = T[4]; q.fillRect(Math.round(X), Math.round(y - R), Math.max(1, R), 1); }
};
// dust thrown up low, to one side or both, and hanging     (x, fy, dir: 0 both, w, h, T)
const reRfDust = (x, fy, dir, w, h, t0, sd, o = {}) => { const L = []; for (let i = 0; i < (dir ? 8 : 12); i++) { const r = j => reRfH(i, j, sd), s = dir || (i % 2 ? 1 : -1), f = (i + 1) / (dir ? 8 : 12); L.push([s * w * (0.25 + 0.6 * f), -h * (0.18 + 0.5 * r(1) * (1 - 0.5 * f)), h * (0.24 + 0.2 * r(2)), 0.03 * f, s * w * (0.35 + 0.4 * r(3)), -h * 0.2 * r(4)]); } return Fx.kind('reBillow', Object.assign({ x, fy, y: fy, L, T: RERF_D, grow: 0.1, thin: 0.25, lit: -0.3, t0, life: 1.1, seed: sd }, o)); };
// a pit prop out of the roof: it comes down end first, sticks, and stays leaning     { x, fy, len, ang: its lean (degrees off upright), L: when it lands, w }
FX_KINDS.reRfProp = (q, e, u, dt, t) => {
  const s = t - e.L, k = clamp(dt / (e.L - e.t0), 0, 1), sd = (e.seed || 1) + 51, gone = bxFade(u, 0.82), P = RERF_P, rock = s > 0 ? 7 * Math.exp(-s * 9) * Math.sin(s * 42) : (1 - k) * 16, a = (e.ang + rock) * D2R, ux = Math.sin(a), uy = -Math.cos(a), nx = uy, ny = -ux, dy = s > 0 ? 0 : -(1 - k * k) * 250, w = e.w || 5, X = (l, v) => [e.x + ux * l + nx * v, e.fy + dy + uy * l + ny * v], f = e.fy;
  if (gone >= 1) return; const L = e.len; rePoly(q, [X(0, -w), X(L, -w), X(L, w), X(0, w)], P[2]); rePoly(q, [X(0, -w), X(L, -w), X(L, -w * 0.35), X(0, -w * 0.35)], P[1]); rePoly(q, [X(0, w * 0.35), X(L, w * 0.35), X(L, w), X(0, w)], P[3]);
  for (let i = 0; i < L; i++) { const N = reRfN(i * 0.12, 3, sd); for (const [v, c] of [[w - 0.6, N > 0.3 ? 4 : 3], [w * 0.1 + 2 * (N - 0.5), N > 0.6 ? 1 : 2], [-w * 0.6 + 1.5 * N, 0]]) { const [x, y] = X(i, v); reRfPx(q, x, y, P[c]); } }
  // the broken end up there; an iron strap; where it went in
  for (let i = 0; i < 6; i++) { const v = -w + i * w * 0.4, h = 4 + 10 * reRfH(i, 1, sd); rePoly(q, [X(L - 1, v - 1.2), X(L - 1, v + 1.4), X(L + h, v + (reRfH(i, 2, sd) - 0.5) * 3)], P[i % 2 ? 4 : 3]); } { const l = L * 0.62; rePoly(q, [X(l, -w - 0.6), X(l + 4, -w - 0.6), X(l + 4, w + 0.6), X(l, w + 0.6)], '#17151c'); const [x, y] = X(l + 1, w * 0.5); q.fillStyle = '#6d6878'; q.fillRect(Math.round(x), Math.round(y), 2, 1); }
  if (s > 0) { const T = e.T || (e.T = RE_G()), up = bxPop(s, 0.06); for (let i = 0; i < 5; i++) { const m = i / 2 - 1, h = 5 + 7 * reRfH(i, 4, sd); rePoly(q, [[e.x + m * 11 - 4, f + 2], [e.x + m * 11 + 4, f + 2], [e.x + m * 17, f + 2 - h * up]], T[i % 2 ? 3 : 2]); } q.fillStyle = T[0]; q.fillRect(Math.round(e.x - 12), f + 2, 24, 1); for (let i = 0; i < 9; i++) { const h = j => reRfH(i, j, sd + 4), x = e.x + (h(1) - 0.5) * 130 * s, y = f - (80 + 110 * h(2)) * s + 380 * s * s; if (y > f + 2) continue; q.fillStyle = P[h(3) > 0.5 ? 4 : 2]; q.fillRect(Math.round(x), Math.round(y), 1 + (i % 3), 1); } }
};
// a slab of the roof with roots in it: it comes down flat, breaks its back, and lies there     { x, fy, w, th, L, tilt }
FX_KINDS.reRfRoofSlab = (q, e, u, dt, t) => {
  const s = t - e.L, k = clamp(dt / (e.L - e.t0), 0, 1), sd = (e.seed || 1) + 61, gone = bxFade(u, 0.82), T = e.T || (e.T = RE_G()), D = RERF_D, br = s > 0 ? 1 - Math.exp(-s * 16) : 0; if (gone >= 1) return; const dy = s > 0 ? 0 : -(1 - k * k) * 250, W = e.w, th = e.th || 12;
  for (const g of [-1, 1]) { const tip = s > 0 ? g * 24 * br + 5 * Math.exp(-s * 8) * Math.sin(s * 34) : 11 * (1 - 0.4 * k), a = tip * D2R, ca = Math.cos(a), sa = Math.sin(a), hx = e.x + (g < 0 ? -1 : 1) * 1, hy = e.fy + dy - (s > 0 ? 19 * br : 8), X = (l, v) => [hx + ca * l * g * (g > 0 ? 1 : 1) - sa * v, hy + sa * l * g + ca * v], w = W * (g < 0 ? 0.56 : 0.44);
    rePoly(q, [X(0, 0), X(w, -2), X(w + 3, th * 0.7), X(w * 0.5, th + 2), X(0, th)], T[1]); rePoly(q, [X(0, 0), X(w, -2), X(w - 4, -6), X(4, -5)], T[3]); for (let i = 0; i < w; i++) { const [x, y] = X(i, reRfN(i * 0.2, g + 3, sd) * 2 - 1); reRfPx(q, x, y, reRfH(i, 1, sd) > 0.25 ? T[4] : T[3]); if (reRfH(i, 2, sd) > 0.6) { const [a1, b1] = X(i, 4 + 5 * reRfH(i, 3, sd)); reRfPx(q, a1, b1, T[2]); reRfPx(q, a1 + 1, b1, T[0]); } }
    // roots: hanging down while it falls, sprawling when it's down
    for (let i = 0; i < 5; i++) { const l = w * (0.15 + 0.19 * i), [x, y] = X(l, th), R = 8 + 14 * reRfH(i, g + 6, sd); let px = x, py = y; for (let j = 0; j < R; j++) { px += (reRfN(j * 0.3, i, sd + g) - 0.5) * 1.6 + (s > 0 ? g * 0.7 * br : 0.3); py += s > 0 ? (py < e.fy + 3 ? 0.6 : 0) : -0.9 * 0 + 0.8; reRfPx(q, px, py, j < 3 ? '#4a3626' : '#6d533a'); } } }
  void D;
};
// a load of broken rock: it comes down in a rush and heaps up behind them     { x, fy, w, L, n }
FX_KINDS.reRfRubble = EnPaint.wrap((q, e, u, dt, t) => { const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 71, n = e.n || 13, gone = bxFade(u, 0.8); for (let i = 0; i < n; i++) { const h = j => reRfH(i, j, sd), f = i / (n - 1), r = (4 + 6.5 * h(1)) * (1 - 0.35 * f), L = e.L + 0.15 * f * h(2), row = Math.floor(f * 2.99), x = e.x + (h(3) - 0.5) * e.w * (1 - 0.28 * row), y = e.fy - r * 0.55 - row * 7.5, s = t - L, k = clamp(1 + s / 0.3, 0, 1); if (k <= 0 || h(8) < gone) continue; const a = h(4) * 6, Y = s < 0 ? y - (1 - k * k) * 250 : y - 5 * Math.exp(-s * 12) * Math.abs(Math.sin(s * 26)); if (s >= 0 || h(5) > 0.1) enRock(q, x + (s < 0 ? s * 24 * (h(6) - 0.5) : 0), Y, r, a + (s < 0 ? s * 9 : 0), [T[0], T[1], T[2], T[3]], 0, sd + i); } });
// the mine going dark, brown with dust     { k, col, life }
FX_FLOOR.add('reRfGloom');
FX_KINDS.reRfGloom = (q, e, u, dt) => { let k = e.k * smooth(clamp(dt / (e.in || 0.35), 0, 1)) * (1 - smooth(clamp((dt - e.life + (e.out || 0.25)) / (e.out || 0.25), 0, 1))); if (e.flick && Settings.motion !== 'reduced') k *= 0.72 + 0.45 * reRfN(dt * 17, 2, e.seed || 1); if (k < 0.01) return; q.save(); q.globalAlpha = Math.min(0.86, k); q.fillStyle = e.col || '#080403'; q.fillRect(-60, -60, AW + 120, AH + 120); q.restore(); };
// six eyes in the black over them: they open one after another, look, and then they come     { at(t): [x, y] of its head, open: when the first opens, step, let: when it lets go, L, low: how far down they may come }
FX_KINDS.reRfEyes = (q, e, u, dt, t) => {
  const still = Settings.motion === 'reduced', go = still ? 0 : clamp((t - e.let) / (e.L - 0.035 - e.let), 0, 1), S = 1.75 + 6.2 * Math.pow(go, 2.6), p = e.at(t), X = Math.round(p[0]), Y = Math.round(Math.min(p[1], e.low - S * 9)), sd = 5; if (t > e.L - 0.035) return;
  // the head round them: nothing but black, with its hair standing out of it
  const R = S * 13.5, seen = clamp((t - e.open + 0.25) / 0.3, 0, 1); if (seen <= 0) return; if (go > 0) for (let y = -Math.ceil(R); y <= R; y++) { const v = y / R; let w = R * 1.22 * Math.sqrt(Math.max(0, 1 - v * v)) * (v > 0 ? 1 - 0.42 * v : 1); if (w < 1) continue; q.fillStyle = '#050308'; q.fillRect(Math.round(X - w), Y + y, Math.round(w * 2), 1); const n = reRfN(y * 0.5 / Math.sqrt(S), 1, sd), m = reRfN(y * 0.5 / Math.sqrt(S), 9, sd); q.fillRect(Math.round(X - w - S * 5 * n * n), Y + y, Math.round(S * 5 * n * n) + 1, 1); q.fillRect(Math.round(X + w), Y + y, Math.round(S * 5 * m * m), 1); }
  const E = [[-3.4, -0.4, 2.5, 1.35, 0.32], [3.2, 0.1, 2.5, 1.35, -0.32], [-6.9, -2.9, 1.7, 0.95, 0.5], [6.6, -2.4, 1.7, 0.95, -0.5], [-2.1, -4.7, 1.25, 0.75, 0.2], [2.4, -4.3, 1.25, 0.75, -0.2]];
  E.forEach(([ex, ey, w, h, tilt], i) => { const o0 = [0, 2, 1, 4, 3, 5][i], op = smooth(clamp((t - e.open - o0 * e.step) / 0.12, 0, 1)); if (op <= 0) return; const bl = !go && reRfH(Math.floor(t * 6), i, 3) > 0.93 ? 0.3 : 1, cx = X + ex * S, cy = Y + ey * S, WW = w * S, HH = Math.max(0.6, h * S * op * bl), ca = Math.cos(tilt), sa = Math.sin(tilt), r = Math.ceil(WW + 1); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const a = (x * ca + y * sa) / WW, b = (-x * sa + y * ca) / HH, lid = Math.pow(1 - Math.min(1, a * a), 0.8); if (Math.abs(a) > 1 || Math.abs(b) > lid) continue; const d = Math.hypot(a, b), slit = Math.abs(a) < 0.13 + 0.05 * go && S > 2.4; reRfPx(q, cx + x, cy + y, slit ? '#0a0314' : Math.abs(b) > lid - 1.1 / HH || Math.abs(a) > 0.93 ? RERF_V[3] : d < 0.36 ? RERF_V[5] : d < 0.7 ? '#b98af4' : RERF_V[4]); } if (S > 3) { q.fillStyle = '#ffffff'; const g = Math.max(1, Math.round(S * 0.3)); q.fillRect(Math.round(cx - WW * 0.38), Math.round(cy - HH * 0.45), g, g); } });
};

// ---------------------------------------------------------------- how it sounds
Object.assign(SOUNDS, {
  // three hooks through something at once: it tears, it doesn't ring
  reRfTearS(S, t, o = 1) { for (let i = 0; i < 3; i++) S.scrape(t + i * 0.012, { dur: 0.16 + 0.05 * i, f0: 2600 - 500 * i, f1: 700 - 120 * i, q: 1.6, gain: 0.1 * o, flutter: 60, peak: 0.12 }); S.burst(t, { dur: 0.05, f: 1500, f1: 500, q: 1, gain: 0.22 * o }); S.thump(t, { f0: 170, f1: 70, dur: 0.1, gain: 0.2 * o }); },
  // a hook into stone
  reRfTockS(S, t, o = 1) { S.burst(t, { dur: 0.03, f: 2300, f1: 1100, q: 3, gain: 0.22 * o }); S.thump(t, { f0: 240, f1: 100, dur: 0.07, gain: 0.17 * o }); S.debris(t + 0.02, 4, 0.16, 1500, 3400, 0.035 * o); },
  // venom going round somebody: a wet slap, then it runs
  reRfSlapS(S, t, o = 1) { S.burst(t, { dur: 0.06, f: 900, f1: 260, type: 'lowpass', gain: 0.34 * o }); S.noise(t + 0.01, 0.12, { filter: 'bandpass', f0: 1500, f1: 420, q: 1.2, gain: 0.12 * o, attack: 0.004 }); for (let i = 0; i < 4; i++) S.tone(t + 0.1 + i * 0.07, 0.07, { type: 'sine', f0: 260 - 30 * i, f1: 420 - 40 * i, gain: 0.03 * o, attack: 0.01 }); },
  // a rope of it letting go of its jaws
  reRfHackS(S, t, o = 1) { S.scrape(t, { dur: 0.12, f0: 400, f1: 1300, q: 1.5, gain: 0.09 * o, flutter: 40, peak: 0.8 }); S.burst(t + 0.1, { dur: 0.05, f: 700, f1: 1600, q: 1, gain: 0.14 * o }); },
  // dust and grit pouring off the roof
  reRfPourS(S, t, o = 1) { S.noise(t, 0.7, { filter: 'bandpass', f0: 3400, f1: 1500, q: 0.7, gain: 0.05 * o, attack: 0.12 }); S.debris(t + 0.12, 9, 0.6, 1600, 4200, 0.028 * o); },
  // timber: it cracks up there, then it lands on its end
  reRfCrackS(S, t, o = 1) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.045 + (i > 1 ? 0.05 : 0), { dur: 0.03, f: 1700 - 300 * i, f1: 700, q: 2.5, gain: 0.15 * o }); S.scrape(t + 0.05, { dur: 0.22, f0: 240, f1: 520, q: 3, gain: 0.05 * o, flutter: 22, peak: 0.6 }); },
  reRfPropS(S, t, o = 1) { S.thump(t, { f0: 150, f1: 52, dur: 0.2, gain: 0.34 * o }); S.burst(t, { dur: 0.06, f: 900, f1: 380, q: 2, gain: 0.24 * o }); S.tone(t, 0.16, { type: 'triangle', f0: 196, f1: 150, gain: 0.06 * o, attack: 0.002 }); S.debris(t + 0.03, 6, 0.3, 800, 2200, 0.04 * o); },
  reRfSlabS(S, t, o = 1) { S.thump(t, { f0: 100, f1: 34, dur: 0.34, gain: 0.4 * o }); S.burst(t, { dur: 0.3, f: 1100, f1: 160, type: 'lowpass', gain: 0.3 * o }); S.burst(t + 0.03, { dur: 0.04, f: 1900, f1: 800, q: 2, gain: 0.14 * o }); S.debris(t + 0.05, 9, 0.45, 600, 2400, 0.05 * o); },
  // the eyes coming: no scream, only the air
  reRfComeS(S, t, o = 1) { S.noise(t, 0.44, { filter: 'bandpass', f0: 180, f1: 1900, q: 0.8, gain: 0.17 * o, attack: 0.38 }); S.tone(t, 0.42, { type: 'sawtooth', f0: 46, f1: 120, gain: 0.06 * o, attack: 0.3 }); },
});
reQuietSnd('rfRake', 'rfRain', 'rfLob', 'rfSnatch', 'rfSweep', 'rfShriek', 'rfFall', 'rfThrash', 'rfFrenzy', 'rfVault');
for (const id of ['rfRake', 'rfRain', 'rfLob', 'rfSnatch', 'rfSweep', 'rfShriek', 'rfFall', 'rfThrash', 'rfFrenzy', 'rfVault']) if (FOE_SHAPES[id]) FOE_SHAPES[id] = () => {};

// ---------------------------------------------------------------- its moves
ART.roof.actFx = function (V, a, t, due, dir) {
  const K = reDo(V, a, t, due, dir), av = K.av; if (!av) return;
  const u = a.actor, T0 = a.t0, B = a.blows, id = a.id, tg = a.target, S = V.strikeAt(a), L0 = B[0] ? B[0].L : 0, aim = rfAimX(a), there = aim != null ? aim : S.x, who = b => b.tgt || tg, still = Settings.motion === 'reduced', FY = u.y;
  const snd = (k, T, n, o) => K.once('s' + k, T, () => K.play(n, T, o)), kind = (k, T, n, o) => K.once('k' + k, T, () => Fx.kind(n, Object.assign({ t0: T }, o))), light = (x, y, r, A, T, life) => V.lights.push({ x, y, r, col: [170, 105, 255], a: A, t0: T, life });
  const now = tt => poseAt(actionKeys(a), RF_POSES, 'idle', V.dispTime ? V.dispTime(a, tt) : tt), mouth = J => ({ x: (J.snout.x + J.jaw.x) / 2, y: (J.snout.y + J.jaw.y) / 2 }), mouthAt = tt => { const m = rfStagePt(av, now(tt), mouth, av.x); return [m.x, m.y]; };
  // as blow i lands on somebody: fn(b, x of them, y of the floor under them, how high it hits them, v)
  const lands = (i, name, amp, fn, vol) => K.hit(i, (b, x, y, out, v) => { K.play(name, b.L, out ? 0.5 : vol || 1); if (out) return; K.jolt('h' + i, b.L, amp, { dir }); if (fn) fn(b, v.u.x, v.u.y, (v.art && v.art.hitY) || 22, v); });
  const tear = (b, x, y, ang, len, o = {}) => Fx.kind('reRfTear', Object.assign({ x, y, ang, len, t0: b.L - 0.02, life: 0.5, hitBehind: who(b), seed: (Math.round(b.L * 47) % 91) + 3 }, o)), score = (b, x, y, len, o = {}) => Fx.kind('reRfScore', Object.assign({ x, y, len, dir: -dir, t0: b.L, life: 5, seed: (Math.round(b.L * 43) % 91) + 5 }, o));
  const curtain = (k, T, x, w, o = {}) => kind('c' + k, T, 'reRfCurtain', Object.assign({ x, y: FY - 40, w, fy: FY - 8, life: 1.3, seed: k.length * 5 + (Math.round(T * 31) % 83) }, o));
  // the hooks as they're drawn, from a little before they land
  const paths = (from = 0.11) => B.forEach((b, i) => { const v = K.tv(b); if (b.def.bite || (id === 'rfSweep' && i) || !v || !K.live(i)) return; K.once('path' + i, b.L - from, () => { const J0 = poseAt(actionKeys(a), RF_POSES, 'idle', b.L), P = [0, 1].map(n => J => J.arms[n].hand); if (b.def.limb === 'leg') for (const n of rfJoints(J0).legs.map((l, z) => (l.front ? z : -1)).filter(z => z >= 0)) P.push(J => J.legs[n].foot); const use = b.def.smash ? P.slice(0, 2) : [P.map(f => [f, (p => Math.hypot(p.x - v.x, p.y - v.y + 20))(rfStagePt(av, J0, f, av.x))]).sort((m, n) => m[1] - n[1])[0][0]]; for (const pick of use) Fx.kind('rfSlash', { act: a, pick, t0: b.L - from, t1: b.L + 0.06, life: from + (id === 'rfSweep' ? 0.18 : 0.26) }); }); });
  if (id === 'rfRake' || id === 'rfSnatch' || id === 'rfSweep' || id === 'rfFall') { snd('creep', T0 + 0.06, 'rfScuttle'); curtain('creep', T0 + 0.12, lerp(u.x, there, 0.35), 16, { fall: 0.4, pour: 0.25, stones: 3 }); }

  if (id === 'rfRake') {
    paths(); snd('g', L0 - 0.3, 'rfSwish');
    B.forEach((b, i) => lands(i, 'reRfTearS', [3, 3, 7][i] || 3, (b, x, y, hy) => {
      if (i < 2) { tear(b, x + dir * (i ? -3 : 3), y - hy, i ? -1.0 - (dir > 0 ? 0 : 1.14) : dir > 0 ? 0.75 : 2.39, i ? 58 : 52, { bend: i ? -8 : 9 }); score(b, x + dir * (i ? -10 : 12), y + 3, 34, { slant: i ? -4 : 5 }); return; }
      K.play('reRfSlabS', b.L, 0.7); tear(b, x + 6, y - hy - 4, 0.95, 84, { w: 6.5, gap: 16, life: 0.6 }); tear(b, x - 6, y - hy - 2, 2.2, 72, { w: 5.5, gap: 15, life: 0.55, seed: 40 }); score(b, x + 4, y + 4, 66, { slant: 9, gap: 6 }); score(b, x - 4, y + 3, 58, { slant: -9, gap: 6, seed: 77 }); reRfDust(x + dir * 14, y + 2, dir, 50, 24, b.L, 33, { hitBehind: who(b) }); curtain('dr', b.L + 0.05, av.x, 40, { stones: 9 });
    }));
  }
  if (id === 'rfRain' || id === 'rfLob') B.forEach((b, i) => {
    const v = K.tv(b); if (!v || !K.live(i)) return; const hy = (v.art && v.art.hitY) || 22, big = !!b.def.big, one = id === 'rfLob', G = b.L - RF_GOB;
    snd('hk' + i, G - 0.1, 'reRfHackS', big ? 1.3 : 1);
    K.once('gob' + i, G, T => { const m = mouthAt(T); Fx.kind('reRfGob', { x: v.u.x, y: v.u.y, a: m, b: [v.u.x + dir * -4, v.u.y - hy], from: mouthAt, arc: one ? 7 : big ? 26 : 16, r: big ? 9 : one ? 7 : 5.5, L: b.L, t0: T, life: RF_GOB + 0.45, seed: 51 + i * 13 }); light(m[0], m[1], big ? 40 : 26, 0.3, T, 0.2); });
    lands(i, 'reRfSlapS', big ? 6 : one ? 3 : 2, (b, x, y) => { Fx.kind('reRfRag', { x, y: hy + (big ? 8 : 2), fy: y + 1, w: big ? 34 : one ? 27 : 19 + 2 * i, up: big ? 16 : 9, dir, n: big ? 9 : one ? 6 : 4 + i, t0: b.L, life: big ? 1.25 : 0.95, seed: 9 + i * 7, hitBehind: who(b) }); light(x, y - 20, 30, 0.24, b.L, 0.3); Fx.kind('rfPool', { x: x - dir * 3, y: y + 3, r: big ? 20 : 12, t0: b.L + 0.16, life: 2.8, seed: 110 + i }); if (big) { Fx.kind('reRfHang', { x: x + 6, y: y - 60, w: 74, n: 6, y0: -6, len: 62, fy: y, t0: b.L + 0.05, life: 2.2, seed: 6, hitBehind: who(b) }); } }, big ? 1.3 : 1);
  });
  if (id === 'rfSnatch') {
    const [b0, b1] = B, v = V.of(tg), esc = typeof fightEscaped === 'function' && fightEscaped(a), x = tg.x, y = tg.y;
    if (b0 && v && K.live(0)) K.once('grab', b0.L, T => { if (esc) { K.play('rfClack', T); K.jolt('esc', T, 3, { dir }); score(b0, x + dir * 16, y + 3, 40, { slant: -5 }); Fx.kind('reRfSpike', { x: x + dir * 20, y, fy: y + 3, h: 24, lean: dir * 8, t0: T, life: 0.45, seed: 5, hitBehind: tg }); light(x, y - 24, 34, 0.35, T, 0.18); } else { K.play('rfGrab', T); score(b0, x, y + 3, 30, { slant: 4 }); reRfDust(x, y + 2, 0, 20, 12, T, 12, { life: 0.6 }); } });
    if (b1 && v && K.live(1)) {
      if (esc) { snd('snarl', b1.L - 0.3, 'rfSnarl'); K.once('glare', b1.L - 0.55, T => light(x - dir * 20, y - 80, 30, 0.25, T, 0.5)); return; }
      snd('up', b1.L - 0.85, 'reRfPourS'); curtain('haul', b1.L - 0.82, av.x, 52, { pour: 0.5, stones: 10 }); snd('fl', b1.L - RF_DROP, 'rfSwish');
      K.once('drop', b1.L, T => { K.play('reRfSlabS', T, 0.9); K.jolt('d', T, 7, { down: true }); Fx.kind('reBreak', { x, y: y + 2, R: 40, t0: T, life: 5, floor: true, seed: 23 }); reRfDust(x + dir * 12, y + 2, dir, 58, 34, T, 21, { hitBehind: tg, life: 1.3 }); Fx.kind('rePebbles', { x, y: y + 4, w: 130, h: 26, B: [T], n: 18, amp: 12, t0: T, life: 1.4, seed: 8 }); curtain('dp', T + 0.06, av.x - dir * 8, 34, { stones: 7 }); });
    }
  }
  if (id === 'rfSweep') {
    paths(0.18); snd('w', L0 - 0.35, 'rfSwish');
    B.forEach((b, i) => lands(i, 'reRfTearS', [3, 4, 6][i] || 4, (b, x, y, hy) => { const n = Math.min(i, 2); Fx.kind('reRfRip', { x: x, y, x0: x - dir * 40, x1: x + dir * (46 + 8 * n), fy: y + 1, h: 15 + 7 * n, rough: 0.3 * n, run: 0.09, t0: b.L - 0.045, life: 0.75, seed: 11 + i, hitBehind: who(b) }); tear(b, x + dir * 4, y - hy + 4, dir > 0 ? 0.16 : 2.98, 50 + 8 * n, { n: 2, gap: 9, w: 4.5, bend: 5 }); score(b, x + dir * 4, y + 4, 84 + 10 * n, { slant: 5, gap: 5 }); if (n === 2) { K.play('reRfTockS', b.L); reRfDust(x + dir * 40, y + 2, dir, 44, 20, b.L + 0.03, 44, { hitBehind: who(b) }); } }, 0.75 + 0.15 * i));
  }
  if (id === 'rfShriek') {
    const last = B[B.length - 1]; kind('gl', L0 - 0.35, 'reRfGloom', { k: 0.34, flick: true, in: 0.15, life: last.L - L0 + 1.1, seed: 7 });
    K.once('peb', L0 - 0.05, T => Fx.kind('rePebbles', { x: (u.x + tg.x) / 2, y: FY + 6, w: 330, h: 90, B: B.map(b => b.L), n: 46, amp: 9, t0: T, life: last.L - T + 0.9, seed: 12 }));
    B.forEach((b, i) => { const v = K.tv(b); if (!v || !K.live(i)) return; const n = Math.min(i, 2), m = mouthAt(b.L), x = v.u.x;
      // the roof answers it: grit comes loose from over its head all the way to them, and over them it comes down
      for (let j = 0; j < 4; j++) kind('run' + i + j, b.L - 0.24 + 0.045 * j, 'reRfCurtain', { x: lerp(m[0], x, (j + 0.4) / 4.4), y: FY - 40, w: 9 + 3 * n, fy: lerp(FY, v.u.y, j / 4) - 4, fall: 0.34, pour: 0.12, stones: 2, life: 0.8, seed: 14 + i * 9 + j });
      kind('cur' + i, b.L - 0.2, 'reRfCurtain', { x: x + dir * 4, y: v.u.y - 118, w: [38, 56, 84][n], fy: v.u.y - 1, fall: 0.24, pour: 0.22 + 0.12 * n, stones: 7 + 5 * n, big: 0.7 + 0.5 * n, life: 1.15, seed: 31 + i * 7, hitBehind: who(b) });
      K.once('m' + i, b.L - 0.12, T => light(m[0], m[1], 34, 0.22, T, 0.22));
      lands(i, 'reRfPourS', [3, 3, 5][n], (b, X, y) => { reRfDust(X, y + 2, 0, 24 + 10 * n, 13 + 5 * n, b.L + 0.02, 50 + i, { hitBehind: who(b), life: 0.85 }); if (n === 2) K.play('reRfTockS', b.L + 0.05); }, 1.5); });
  }
  if (id === 'rfFall') {
    const b0 = B[0], v = K.tv(b0); snd('cl', T0 + 0.25, 'reRfPourS'); curtain('cl', T0 + 0.22, u.x - 4, 44, { pour: 0.45, stones: 9 });
    if (K.live(0) && v) {
      const x = v.u.x, y = v.u.y, L = b0.L, O = L - 1.28, ST = 0.13; kind('gl', T0 + 0.55, 'reRfGloom', { k: 0.8, in: 0.55, out: 0.12, life: L - T0 - 0.55 + 0.05 });
      if (Stage.field === 'mine') kind('lamp', T0 + 0.6, 'reRfCurtain', { x: 320, y: 90, w: 74, fy: 152, y0: -8, fall: 0.5, pour: 1.0, stones: 10, T: ['#1c0f08', '#3a2212', '#64401f', '#8f6230', '#c08a48'], life: 2.1, seed: 3 });
      K.once('eyes', O - 0.05, T => Fx.kind('reRfEyes', { x: there, y: y - 120, open: O, step: ST, let: L - 0.42, L, low: y - 24, at: tt => { const h = rfStagePt(av, now(tt), J => J.N, av.x); return [h.x, h.y]; }, t0: T, life: L - T })); for (let i = 0; i < 6; i++) snd('e' + i, O + i * ST, 'rfEye'); K.once('gw', O, T => light(there, y - 130, 54, 0.3, T, L - T));
      snd('come', L - 0.44, 'reRfComeS'); curtain('let', L - 0.42, there + 14, 46, { fall: 0.4, pour: 0.2, stones: 12, hitBehind: who(b0) }); if (t > L - 0.12 && t < L + 1.0) av.ord = { t, y: y - 1 };
      lands(0, 'rfCrash', 10, (b) => { K.play('reRfSlabS', L, 1.1); if (!still) V.punch = { t0: L, amp: 0.07, x, y: y - 24 }; Fx.kind('reBreak', { x: there, y: y + 3, R: 66, t0: L, life: 6, floor: true, seed: 29 }); reRfDust(x + dir * 4, y + 2, dir, 74, 44, L, 61, { hitBehind: who(b), life: 1.5 }); reRfDust(there + 26, y + 3, -dir, 60, 26, L + 0.02, 62, { life: 1.2, hitBehind: who(b) }); Fx.kind('rePebbles', { x, y: y + 6, w: 260, h: 70, B: [L, L + 0.5, L + 0.85, L + 1.2], n: 40, amp: 13, t0: L, life: 2.4, seed: 18 }); });
      snd('tail', L + 0.3, 'rfSnap'); snd('crk', L + 0.12, 'reRfCrackS'); curtain('sn', L + 0.3, there + 10, 64, { pour: 0.5, stones: 14, life: 1.5, hitBehind: who(b0) });
    }
    B.forEach((b, i) => { const w = K.tv(b); if (!i || !w || !K.live(i)) return; const x = w.u.x, y = w.u.y, F = b.L - 0.36, rest = Math.max(1.6, T0 + a.move.end + (B[B.length - 1].L - T0) - b.L + 1.4), k = (i - 1) % 3; if (i > 1) snd('cr' + i, F - 0.02, 'reRfCrackS', 0.8);
      kind('rk' + i, F, ['reRfProp', 'reRfRoofSlab', 'reRfRubble'][k], [{ x: x + dir * 17, fy: y - 1, len: 88, ang: -dir * 19, w: 5.5 }, { x: x + dir * 3, fy: y, w: 66, th: 12 }, { x: x + dir * 5, fy: y, w: 66, n: 15 }][k] && Object.assign({ y: y - 40, L: b.L, life: b.L - F + rest, seed: 5 + i * 3, hitBehind: who(b) }, [{ x: x + dir * 17, fy: y - 1, len: 88, ang: -dir * 19, w: 5.5 }, { x: x + dir * 3, fy: y, w: 66, th: 12 }, { x: x + dir * 5, fy: y, w: 66, n: 15 }][k]));
      lands(i, ['reRfPropS', 'reRfSlabS', 'reRfSlabS'][k], [4, 5, 6][k], (b, X, Y) => { reRfDust(X + dir * 8, Y + 2, 0, 34 + 8 * k, 15 + 4 * k, b.L, 70 + i, { life: 1 }); }); });
  }
  if (id === 'rfThrash' || id === 'rfFrenzy') {
    paths(); B.forEach((b, i) => { const D = b.def; if (D.bite) snd('hs' + i, b.L - 0.3, 'rfHiss');
      lands(i, D.limb === 'leg' ? 'reRfTockS' : D.bite ? 'rfSnapJaw' : 'reRfTearS', D.smash ? 8 : D.bite ? 4 : 3, (b, x, y, hy) => {
        if (D.limb === 'leg') { const s = i % 2 ? 1 : -1; Fx.kind('reRfSpike', { x: x + s * 7, y, fy: y + 1, h: 44, lean: s * 9, n: 6, t0: b.L, life: 0.5, seed: 4 + i, hitBehind: who(b) }); Fx.kind('reBreak', { x: x + s * 7, y: y + 2, R: 12, n: 7, t0: b.L, life: 4, floor: true, seed: 6 + i }); return; }
        if (D.bite) { for (const s of [-1, 1]) tear(b, x + s * 9, y - hy + s * 3, dir > 0 ? 1.25 + s * 0.2 : 1.9 + s * 0.2, 40, { n: 2, gap: 8, w: 4.6, bend: -s * 9, seed: 21 + s }); K.play('reRfTearS', b.L, 0.7); return; }
        if (D.smash) { K.play('reRfSlabS', b.L, 1); Fx.kind('reBreak', { x, y: y + 3, R: 50, t0: b.L, life: 5.5, floor: true, seed: 37 }); for (const s of [-1, 1]) { Fx.kind('reRfSpike', { x: x + s * 26, y, fy: y + (s < 0 ? -1 : 3), h: 56, lean: s * 20, n: 7, t0: b.L, life: 0.65, seed: 14 + s, hitBehind: who(b) }); tear(b, x + s * 12, y - hy - 8, s > 0 ? 1.15 : 1.99, 66, { n: 3, gap: 12, seed: 25 + s, life: 0.55 }); } reRfDust(x + dir * 10, y + 2, dir, 56, 28, b.L, 39, { hitBehind: who(b), life: 1.2 }); return; }
        const s = i % 2 ? 1 : -1; tear(b, x + s * 4, y - hy, s > 0 ? 0.8 : 2.34, 50, { bend: s * 9 }); score(b, x + s * 10, y + 3, 32, { slant: s * 5 });
      }); });
  }
  if (id === 'rfVault') {
    lands(0, 'reRfTearS', 6, (b, x, y, hy) => { K.play('reRfTockS', b.L, 1.2); tear(b, x + dir * 5, y - hy - 2, -1.2, 70, { bend: -11, w: 6, gap: 14, life: 0.55 }); score(b, x - dir * 14, y + 3, 44, { slant: 5 }); reRfDust(x - dir * 8, y + 2, -dir, 48, 24, b.L, 27, { life: 1.1 }); });
    K.once('catch', L0 + 0.36, T => { K.play('rock', T); K.play('reRfPourS', T); K.jolt('ct', T, 3); }); curtain('ct', L0 + 0.36, S.x + 18, 50, { stones: 10 }); snd('hook', L0 + 1.34, 'rfTick'); curtain('hk', L0 + 1.34, S.x + 6, 26, { stones: 5 });
  }
};
// brought down, or falling dead: the floor gives, dust goes up; no rings (js/foes/roof.js calls these by name)
FX_KINDS.rfCrack = (q, e, u, dt, t) => { if (!e.re) { e.re = { x: e.x, y: e.y + 1, R: 44, t0: e.t0, life: e.life, seed: e.seed }; reRfDust(e.x, e.y + 2, 0, 58, 30, e.t0, e.seed, { life: 1.3 }); } FX_KINDS.reBreak.call(FX_KINDS, q, e.re, u, dt, t); };
FX_FLOOR.add('rfCrack');
FX_KINDS.rfGrit = (q, e, u, dt, t) => FX_KINDS.reRfCurtain(q, e.re || (e.re = Object.assign({}, e, { fy: (e.floor === true ? 0 : e.floor) || FIGHT_Y, w: Math.max(18, e.w || 30), pour: 0.4, stones: e.n || 6 })), u, dt, t);
// ---------------------------------------------------------------- the camera: it hangs from the roof, so the roof is in the picture
Object.assign(ART.roof, { wide: 60 });
// struck: the whole hanging weight of it is knocked into a swing away, and its arms go up to hold on
{ const h0 = ART.roof.hurt; ART.roof.hurt = (h, p) => (p.flr > 0.5 ? h0(h, p) : Object.assign(h0(h, p), { sw: p.sw - 21, hl: p.hl + 15, ha: p.ha + 24, nhx: p.nhx - 22, nhy: p.nhy + 34, fhx: p.fhx - 4, fhy: p.fhy + 27 })); }
