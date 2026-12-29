'use strict';
// WHAT SOPHIE'S SPELLS ARE DRAWN WITH (2026-12-28, docs/plan/100-every-move-again-sophie.md): ice with faces to it, frost along the floor, water, cloud, wind and
// leaves, moss and stone. All in whole pixels, dark to light, nothing see-through that's solid, nothing that all moves at once. Used by js/plus/sophie-*.js.
const SoArt = (() => {
  const A = {
    // dark to light. Each spell has one of its own
    ICE: ['#0a1c3c', '#1a4680', '#3a86c8', '#84ccf0', '#d4f2ff', '#ffffff'], LILAC: ['#1c1440', '#4a3a8c', '#8474cc', '#bcb0f0', '#e8e2ff', '#ffffff'], MINT: ['#06282c', '#15605c', '#3cb49c', '#94ecca', '#dcfff0', '#ffffff'],
    SEA: ['#062a34', '#0f5e64', '#22a090', '#6cdcb8', '#c8fae0', '#ffffff'], DEEP: ['#061238', '#12307c', '#2464c0', '#58a8ec', '#b4e4ff', '#ffffff'], STONE: ['#1c1a20', '#46424a', '#77727a', '#aaa6a4', '#d8d4c8', '#f6f2e4'], MOSS: ['#16240e', '#30501c', '#588430', '#8cb84c', '#c8e484'],
    LEAF: ['#0c2c14', '#23682c', '#52ac40', '#a0dc60', '#e2f8a4', '#fbffe4'], VIOLET: ['#160a34', '#44249a', '#8258ec', '#c2a4ff', '#efe4ff', '#ffffff'], LEMON: ['#1c1850', '#4438a8', '#c8a828', '#f8e458', '#fffbb8', '#ffffff'], ROSE: ['#4c0e34', '#b02c68', '#f0607c', '#ffa68c', '#ffe0b0', '#fffbe8'],
    BRICK: ['#2c120c', '#6e2a18', '#b0502a', '#e08c40', '#ffc868', '#fff2b8'], INK: ['#100c24', '#241e48', '#423a78', '#746cb4', '#b4b0e4', '#f0eeff'], GOLD: ['#5a2c08', '#b06c14', '#f0b430', '#ffe27c', '#fff8d0', '#ffffff'], PAPER: ['#3a2c28', '#8c7460', '#cdb894', '#efe2c0', '#fffaea', '#ffffff'],
    h: hash2, E: { out: u => 1 - (1 - u) ** 3, in: u => u * u * u, io: u => smooth(u), back: u => { const v = u - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; } },
    k: (T, a, b) => clamp((T - a) / Math.max(1e-6, b - a), 0, 1),
    line(q, x0, y0, x1, y1, c) { q.fillStyle = c; const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))); for (let i = 0; i <= n; i++) q.fillRect(Math.round(x0 + dx * i / n), Math.round(y0 + dy * i / n), 1, 1); },
    dot(q, x, y, c, s = 1) { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), s, s); },
    // a glint: a small cross, there and gone
    glint(q, x, y, r, R) { if (r < 0.5) return; x = Math.round(x); y = Math.round(y); const n = Math.round(r); q.fillStyle = R[R.length - 2]; q.fillRect(x - n, y, n * 2 + 1, 1); q.fillRect(x, y - n, 1, n * 2 + 1); q.fillStyle = R[R.length - 1]; q.fillRect(x - (n >> 1), y, (n >> 1) * 2 + 1, 1); q.fillRect(x, y - (n >> 1), 1, (n >> 1) * 2 + 1); },
    // one shard of ice: its foot at (x, y), len long, leaning along a (radians). A lit face, a dark one, the ridge between them, a pale edge and a clear spot inside
    shard(q, x, y, len, w, a, R, seed = 0, o = {}) {
      if (len < 2) return; const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v], h = i => hash2(seed, i, 201), w0 = w * (0.55 + 0.2 * h(1)), sh = len * (0.66 + 0.16 * h(2)), wl = w * (0.86 + 0.2 * h(3)), wr = w * (0.86 + 0.2 * h(4)), rd = (h(5) - 0.5) * w * 0.7, sl = sh * (0.9 + 0.2 * h(6));
      // which side the light is on: up and to the left, unless told
      const lx = o.lx == null ? -0.5 : o.lx, ly = o.ly == null ? -0.85 : o.ly, up = (-s * -1) * lx + (c * -1) * ly > 0, L = up ? -1 : 1;
      Duo.poly(q, [P(-1, -w0 - 1), P(sh, -wl - 1), P(len + 2, rd * 0.4), P(sl, wr + 1), P(-1, w0 + 1)], R[0]);
      Duo.poly(q, [P(0, 0), P(0, L * w0), P(L > 0 ? sl : sh, L * (L > 0 ? wr : wl)), P(len, rd * 0.4), P(sh * 0.86, rd)], R[3]);
      Duo.poly(q, [P(0, 0), P(0, -L * w0), P(L > 0 ? sh : sl, -L * (L > 0 ? wl : wr)), P(len, rd * 0.4), P(sh * 0.86, rd)], R[1]);
      if (w > 2.4) { Duo.poly(q, [P(len * 0.12, -L * w0 * 0.2), P(len * 0.2, -L * w0 * 0.75), P(sh * 0.8, -L * w * 0.5), P(sh * 0.78, rd)], R[2]); Duo.poly(q, [P(sh * 0.5, L * w * 0.2), P(sh * 0.86, rd + L * 0.6), P(len * 0.97, rd * 0.4), P(L > 0 ? sl : sh, L * w * 0.6)], R[4]); }
      const e = P(L > 0 ? sl : sh, L * (L > 0 ? wr : wl)), t = P(len, rd * 0.4), f = P(len * 0.24, L * w0 * 0.95); A.line(q, f[0], f[1], e[0], e[1], R[4]); A.line(q, e[0], e[1], t[0], t[1], R[5] || R[4]); if (w > 3.4) { const m = P(sh * 0.42, L * w * 0.28), n = P(sh * 0.6, L * w * 0.42); A.line(q, m[0], m[1], n[0], n[1], R[5] || R[4]); }
    },
    // a stand of it breaking out of the floor at (x, y), dt seconds in: the middle first and tallest, the sides after, each straining before it comes. o: n, h (how tall),
    // w (how wide the whole of it), lean (radians), life (then it cracks and falls to bits), front: 0 the ones behind, 1 the ones in front
    stand(q, x, y, dt, R, seed, o = {}) {
      const n = o.n || 7, H = o.h || 46, W = o.w || 40, L = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, j = u + (hash2(i, seed, 211) - 0.5) * 0.4, f = hash2(i, seed, 212) > 0.52 ? 1 : 0, tall = H * (1 - 0.6 * Math.abs(j)) * (0.68 + 0.5 * hash2(i, seed, 213)); L.push([x + j * W / 2, y + (f ? 3 : -3) + (hash2(i, seed, 214) - 0.5) * 4, tall, -Math.PI / 2 + j * 0.62 + (o.lean || 0) * (0.7 + 0.6 * hash2(i, seed, 215)), Math.max(2, tall * (0.09 + 0.05 * hash2(i, seed, 216))), 0.02 + 0.13 * Math.abs(j) + 0.06 * hash2(i, seed, 217), f, i]); }
      L.sort((a, b) => a[1] - b[1]); for (const [X, Y, h, a, w, d, f, i] of L) { if (o.front != null && o.front !== f) continue; const e = dt - d; if (e <= 0) continue; const g = e < 0.07 ? 0.2 * e / 0.07 : 0.2 + 0.8 * A.E.back(A.k(e, 0.07, 0.07 + (o.rise || 0.13))), end = o.life ? A.k(dt, o.life + d, o.life + d + 0.16) : 0; if (end >= 1) continue; A.shard(q, X, Y, h * g * (1 - end * 0.35), w * (1 - end * 0.5), a, R, seed * 13 + i); }
    },
    // bits of it flying: from (x, y), dt seconds ago. o: n, sp (how fast), dir (radians, the way most go), wide, g (how fast they fall), life, size, floor
    chips(q, x, y, dt, R, seed, o = {}) {
      if (dt < 0 || dt > (o.life || 0.8) * 1.3) return; const n = o.n || 16, g = o.g == null ? 300 : o.g; for (let i = 0; i < n; i++) { const h = j => hash2(i, seed, 221 + j), li = (o.life || 0.8) * (0.5 + 0.7 * h(0)); if (dt > li) continue; const a = (o.dir == null ? -Math.PI / 2 : o.dir) + (h(1) - 0.5) * (o.wide == null ? TAU : o.wide), v = (o.sp || 160) * (0.3 + 0.9 * h(2)), dr = (1 - Math.exp(-dt * 3.2)) / 3.2; let X = x + Math.cos(a) * v * dr, Y = y + Math.sin(a) * v * dr + g * dt * dt / 2; if (o.floor != null && Y > o.floor + (h(3) - 0.5) * 10) Y = o.floor + (h(3) - 0.5) * 10; const s = (o.size || 3) * (0.4 + 0.8 * h(4)) * (1 - 0.5 * dt / li), r = h(5) * TAU + dt * (h(6) - 0.5) * 26;
        if (s < 1.3) { A.dot(q, X, Y, R[3 + (i % 3 === 0 ? 1 : 0)]); continue; } const c = Math.cos(r) * s, e = Math.sin(r) * s, f = 0.5 + 0.4 * h(7); Duo.poly(q, [[X + c * 1.3, Y + e * 1.3], [X - e * f, Y + c * f], [X - c, Y - e], [X + e * f, Y - c * f]], R[i % 3 === 0 ? 4 : i % 3 === 1 ? 3 : 2]); }
    },
    // frost running out over the floor from (x, y), k 0 .. 1: feathers of it that fork, uneven. gone 0 .. 1: melting from its ends
    rime(q, x, y, r, k, R, seed, gone = 0, sq = 0.3) {
      if (k <= 0 || gone >= 1) return; const n = Math.round(7 + r / 12), arm = (x0, y0, a, len, lv, s) => { const m = Math.max(2, Math.round(len / 5)); let px = x0, py = y0; for (let i = 1; i <= m; i++) { const u = i / m, at = lv ? 1 : u; if (!lv && u > k * (0.8 + 0.3 * hash2(s, 1, 231))) break; if (gone && u > 1.15 - gone * 1.2) break; const b = a + (hash2(i, s, 232) - 0.5) * 0.7, X = px + Math.cos(b) * len / m, Y = py + Math.sin(b) * len / m * sq; A.line(q, px, py, X, Y, R[lv ? 3 : at < 0.4 ? 4 : 3]); if (lv < 2 && i < m && hash2(i, s, 233) > 0.35) arm(X, Y, b + (hash2(i, s, 234) > 0.5 ? 1 : -1) * 0.85, len * (0.34 - lv * 0.1) * (1 - u * 0.5), lv + 1, s * 3 + i); px = X; py = Y; } };
      for (let i = 0; i < n; i++) arm(x, y, i / n * TAU + (hash2(i, seed, 235) - 0.5) * 0.5, r * (0.6 + 0.5 * hash2(i, seed, 236)), 0, seed * 7 + i * 5);
    },
    // cold air rolling away along the floor: a few low lumps that thin out from inside
    mist(q, x, y, dt, R, seed, o = {}) { const li = o.life || 1.1; if (dt < 0 || dt > li) return; const n = o.n || 7, w = o.w || 60, B = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, seed, 241), d = A.E.out(A.k(dt, 0, li)) * w * (0.25 + 0.75 * h) * s; B.push([x + d + (o.dir || 0) * w * 0.6 * A.k(dt, 0, li), y - 2 + (hash2(i, seed, 242) - 0.5) * 8, (o.r || 8) * (0.6 + 0.6 * hash2(i, seed, 243)) * (0.7 + 0.5 * A.k(dt, 0, li * 0.5)), i]); } Duo.billow(q, B, R.slice(1, 5), { rough: 0.42, eat: 0.22 + 0.78 * A.k(dt, li * 0.15, li), seed, t: dt, line: null, lift: -0.12 }); },
    // the thin strokes left in the air behind something fast: from (x0, y0) to (x1, y1), breaking up from its tail
    wake(q, x0, y0, x1, y1, dt, R, seed, o = {}) { const li = o.life || 0.4; if (dt < 0 || dt > li) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = o.n || 9, w = o.w || 9; for (let i = 0; i < n; i++) { const h = j => hash2(i, seed, 251 + j), v = (i / (n - 1) * 2 - 1) * w, s0 = h(0) * 0.6 + A.k(dt, 0, li) * 0.5 * h(1), s1 = Math.min(1, s0 + 0.2 + 0.5 * h(2)) - A.k(dt, li * 0.4, li) * 0.3; if (s1 <= s0) continue; const b = v * (1 + dt * 1.4), th = Math.abs(v) < w * 0.35 ? 2 : 1; for (let j = 0; j < th; j++) A.line(q, x0 + (x1 - x0) * s0 + nx * (b + j), y0 + (y1 - y0) * s0 + ny * (b + j), x0 + (x1 - x0) * s1 + nx * (b + j), y0 + (y1 - y0) * s1 + ny * (b + j), R[Math.abs(v) < w * 0.35 ? 4 : i % 2 ? 3 : 2]); } },
    // points along a curve with a body to it: P [[x, y, half width], ...] filled dark, with a lit back and a bright line in it
    band(q, P, R, o = {}) { const n = P.length; if (n < 2) return; const U = [], D = [], M = [], M2 = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = P[i][2], f = ny < 0 ? -1 : 1; U.push([P[i][0] - nx * w * f, P[i][1] - ny * w * f]); D.push([P[i][0] + nx * w * f, P[i][1] + ny * w * f]); M.push([P[i][0] + nx * w * f * 0.25, P[i][1] + ny * w * f * 0.25]); M2.push([P[i][0] - nx * w * f * 0.5, P[i][1] - ny * w * f * 0.5]); }
      const seg = (A1, B1, c) => { for (let i = 1; i < n; i++) Duo.poly(q, [A1[i - 1], A1[i], B1[i], B1[i - 1]], c); }; seg(U, D, R[o.d == null ? 1 : o.d]); seg(U, M, R[o.m == null ? 2 : o.m]); seg(U, M2, R[o.l == null ? 3 : o.l]); if (o.edge !== false) for (let i = 1; i < n; i++) if (P[i][2] > 1) A.line(q, U[i - 1][0], U[i - 1][1], U[i][0], U[i][1], R[4]); },
    // a leaf, turning over as it goes
    leaf(q, x, y, s, a, turn, R) { const c = Math.cos(a), e = Math.sin(a), w = s * 0.5 * Math.cos(turn), P = (u, v) => [x + c * u - e * v, y + e * u + c * v]; if (Math.abs(w) < 0.6) { const p = P(-s, 0), r = P(s, 0); A.line(q, p[0], p[1], r[0], r[1], R[1]); return; } Duo.poly(q, [P(-s, 0), P(-s * 0.2, -w), P(s, 0), P(-s * 0.2, w)], R[w > 0 ? 3 : 2]); const p = P(-s, 0), r = P(s * 0.7, 0); A.line(q, p[0], p[1], r[0], r[1], R[w > 0 ? 1 : 4]); },
    // a drop falling or thrown: round in front, its tail behind it
    drop(q, x, y, r, a, R) { if (r < 1) { A.dot(q, x, y, R[4]); return; } const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, y + s * u + c * v]; Duo.poly(q, [P(-r * 2.4, 0), P(-r * 0.4, -r * 0.8), P(r * 0.5, -r * 0.8), P(r, 0), P(r * 0.5, r * 0.8), P(-r * 0.4, r * 0.8)], R[2]); if (r > 1.6) { A.dot(q, x - r * 0.3, y - r * 0.5, R[5] || R[4]); A.dot(q, x + r * 0.2, y + r * 0.3, R[1]); } },
    // who's hit, seen as a flat shape for a moment
    flash(q, S, u, col, al = 1) { const v = S.V.of(u); if (v && v.st) Duo.shape(q, v, col, { alpha: al }); },
  };
  return A;
})();
