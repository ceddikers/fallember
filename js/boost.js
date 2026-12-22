'use strict';
// (2026-12-22) The party's hits, one big shape each. The user, on the bigger effects made for the Rival and Sophie: "make
// animations/vfx updated like that". Every hit of Ash's, Simon's and Tess's used to end in the same white burst, and
// Celestia's songs in the same white rod. Now each move opens one shape of its own at its hit, in its fighter's colours,
// drawn behind whoever it lands on, and pieces of it come loose along the way the blow went.
//   - Nothing here changes a move's timing or damage: it only listens (HeroFx.land, PartyFx.ally).
//   - A clean press opens it full size, a good one smaller, a miss not at all.
//   - Whole pixels, short ramps, hashed noise only, as in js/partyfx.js.
// ?boost=old in the address shows the hits as they were, so the two can be filmed side by side.
const BOOST = !(typeof location !== 'undefined' && /[?&]boost=old\b/.test(location.search));

// ---- drawing tools
// how open a shape is dt seconds in: it snaps open a little past its size, then settles
const bxPop = (dt, d = 0.08) => (dt <= 0 ? 0 : dt < d ? 1.1 * easeOut(dt / d) : 1 + 0.1 * Math.max(0, 1 - (dt - d) / 0.07));
// what is left of a pixel as the shape goes: false once it has been eaten away (fade 0 .. 1)
const bxKeep = (x, y, fade, seed) => fade <= 0 || hash2(x, y, seed) >= fade;
const bxFade = (u, from) => (u <= from ? 0 : (u - from) / (1 - from));
// a tapered stroke along pts ([x, y, half width]): light down its middle, its colour round that, a dark edge
function bxStroke(q, pts, T, fade, seed, light = 1) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, w0] = pts[i - 1], [x1, y1, w1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.ceil(L * 1.4);
    for (let s = 0; s < n; s++) {
      const k = s / n, w = w0 + (w1 - w0) * k, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, m = Math.ceil(w * 1.3);
      for (let j = -m; j <= m; j++) {
        const f = m ? Math.abs(j) / m : 0, X = Math.round(x + nx * j / 1.3), Y = Math.round(y + ny * j / 1.3);
        if (!bxKeep(X, Y, fade, seed)) continue;
        fxPx(q, X, Y, f < 0.28 * light && w > 0.9 ? T[4] : f < 0.62 ? T[3] : f < 0.9 || w < 1.6 ? T[2] : T[1]);
      }
    }
  }
}
// a shard of cut glass from (x, y) along a: L long, W half wide, widest a third of the way out. One face lit, one in
// shade, a bright ridge between them.
function bxShard(q, x, y, a, L, W, T, fade, seed) {
  if (L < 2) return;
  const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, lit = nx * -0.5 + ny * -0.85 > 0 ? 1 : -1;
  for (let s = 0; s <= L; s += 0.7) {
    const k = s / L, w = W * (k < 0.32 ? k / 0.32 : (1 - k) / 0.68), n = Math.ceil(w * 1.3);
    for (let j = -n; j <= n; j++) {
      const X = Math.round(x + ca * s + nx * j / 1.3), Y = Math.round(y + sa * s + ny * j / 1.3);
      if (!bxKeep(X, Y, fade, seed)) continue;
      const e = n ? Math.abs(j) / n : 0;
      fxPx(q, X, Y, e > 0.82 && n > 1 ? T[1] : j === 0 ? T[4] : j * lit > 0 ? T[3] : T[2]);
    }
  }
}
// a feather: a quill, and barbs swept back off both sides, longer toward the middle. bend: how far its tip curls
function bxFeather(q, x, y, a, L, W, T, bend, fade, seed) {
  const n = Math.max(2, Math.round(L));
  for (let s = 0; s <= n; s++) {
    const k = s / n, aa = a + bend * k, X = x + Math.cos(a + bend * k * 0.5) * s, Y = y + Math.sin(a + bend * k * 0.5) * s, w = W * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.92)) * (1 - 0.25 * k);
    for (const side of [-1, 1]) for (let j = 1; j <= w; j++) {
      if ((s + j) % 6 === 5 && j > w * 0.55) continue;          // (splits between the barbs)
      const px = Math.round(X - Math.cos(aa) * j * 0.6 - Math.sin(aa) * j * side), py = Math.round(Y - Math.sin(aa) * j * 0.6 + Math.cos(aa) * j * side);
      if (bxKeep(px, py, fade, seed)) fxPx(q, px, py, j > w - 1.2 ? T[2] : side < 0 ? T[3] : (s % 4 ? T[3] : T[2]));
    }
    if (bxKeep(Math.round(X), Math.round(Y), fade, seed)) fxPx(q, Math.round(X), Math.round(Y), T[4]);
  }
}
// a filled triangle; c(x, y) gives a pixel's colour, or null for none
function bxTri(q, ax, ay, bx, by, cx, cy, c) {
  const x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.ceil(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, cy)), y1 = Math.ceil(Math.max(ay, by, cy)), A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(A) < 1) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const u = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / A, v = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / A, w = 1 - u - v;
    if (u < 0 || v < 0 || w < 0) continue;
    const col = c(x, y, Math.min(u, v, w)); if (col) fxPx(q, x, y, col);
  }
}
// splinters that leave the shape along the blow, streaks slowing as they go. from: how far out they start
function bxChips(q, x, y, a, spread, n, from, reach, dt, life, T, seed, fall = 40) {
  if (dt <= 0) return;
  for (let i = 0; i < n; i++) {
    const L = life * (0.55 + 0.45 * hash2(i, seed, 1)), k = dt / L; if (k >= 1) continue;
    const b = a + (hash2(i, seed, 2) - 0.5) * spread, d = from + reach * (0.45 + 0.55 * hash2(i, seed, 3)) * (1 - (1 - k) * (1 - k)), len = 7 * (1 - k) * (0.5 + hash2(i, seed, 4));
    const X = x + Math.cos(b) * d, Y = y + Math.sin(b) * d + fall * dt * dt;
    fxLine(q, Math.round(X - Math.cos(b) * len), Math.round(Y - Math.sin(b) * len), Math.round(X), Math.round(Y), k < 0.35 ? T[3] : T[2]);
    if (k < 0.6) fxPx(q, Math.round(X), Math.round(Y), T[4]);
  }
}
const BX_STEEL = ['#1c1a2c', '#423e60', '#6e6c94', '#a6a6ca', '#eeeeff'], BX_RED = ['#22040c', '#6e0f1e', '#d0263a', '#ff9088', '#ffe8e0'], BX_FIRE = ['#3a0a10', '#8a1c14', '#e0501c', '#ffb23c', '#fff0c0'], BX_BONE = ['#26301a', '#5c7038', '#a8c070', '#eef4cc', '#ffffff'];
// (big filled shapes are drawn a step darker than strokes are: the glow over the picture burns out anything pale and wide)
const BX_VIO = ['#1a0a34', '#3c1c7c', '#6a3ec2', '#a678ee', '#efe2ff'], BX_AMB = ['#3e1c14', '#6e3c14', '#a8651a', '#e2a238', '#fff0b8'];
const BX_ROSE = ['#3a1024', '#8a2c50', '#d86a8c', '#ffc4d0', '#ffffff'], BX_SKY = ['#10203c', '#2c5c90', '#6aa8d8', '#cce8ff', '#ffffff'];
// his fire (skBlaze) from a source given as strokes: segs of [x0, y0, r0, x1, y1, r1, heat]
function bxBlaze(q, segs, x0, y0, W, H, len, t, seed, o) {
  const S = segs.map(([ax, ay, r0, bx, by, r1, I]) => ({ ax, ay, dx: bx - ax, dy: by - ay, L: Math.max(0.01, (bx - ax) ** 2 + (by - ay) ** 2), r0, r1, I, x0: Math.min(ax - r0, bx - r1), x1: Math.max(ax + r0, bx + r1), y0: Math.min(ay - r0, by - r1), y1: Math.max(ay + r0, by + r1) }));
  skBlaze(q, Math.round(x0), Math.round(y0), Math.round(W), Math.round(H), (x, y) => {
    let h = 0;
    for (const s of S) {
      if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue;
      const k = clamp(((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.L, 0, 1), r = s.r0 + (s.r1 - s.r0) * k, d = Math.hypot(x - s.ax - s.dx * k, y - s.ay - s.dy * k) / Math.max(0.6, r);
      if (d < 1) h = Math.max(h, s.I * (1 - d * d) * 1.2);
    }
    return h;
  }, Object.assign({ len, seed, t, c01: 1, wisp: 0.7 }, o));
}

Object.assign(FX_KINDS, {
  // ---------------------------------------------------------------- Simon: cut glass, moons, a mask, a rose
  // The point comes out of their back as a fan of glass: long shards open along the thrust, hang for a breath, then
  // slide off the way it went. (x, y) where it went in; dir; R reach; n shards; fan: how wide (radians)
  bxGlass(q, e, u, dt) {
    const T = e.T, base = e.dir > 0 ? 0 : Math.PI, open = bxPop(dt), go = Math.max(0, dt - 0.16), slide = 46 * (1 - Math.exp(-go * 5)), fade = bxFade(u, 0.5);
    const order = []; for (let i = 0; i < e.n; i++) order.push(i);
    order.sort((a, b) => Math.abs(b - (e.n - 1) / 2) - Math.abs(a - (e.n - 1) / 2));          // (the middle one last, over the others)
    for (const i of order) {
      const m = e.n > 1 ? i / (e.n - 1) * 2 - 1 : 0, a = base + m * e.fan / 2 + (hash2(i, e.seed, 5) - 0.5) * 0.12, L = e.R * (1.12 - 0.5 * Math.abs(m) + 0.22 * (hash2(i, e.seed, 6) - 0.5)) * open, off = 5 + slide * (0.7 + 0.6 * hash2(i, e.seed, 7));
      bxShard(q, e.x + Math.cos(a) * off, e.y + Math.sin(a) * off, a, L, (e.w || 5) * (1 - 0.45 * Math.abs(m)) * (0.4 + 0.6 * open), T, fade, e.seed + i);
    }
    bxChips(q, e.x, e.y, base, e.fan * 1.25, 12, 12, e.R * 1.35, dt - 0.05, 0.4, T, e.seed + 9);
  },
  // Feint: the false face. A white mask stands up over them, the blow goes through it, and it falls away in halves.
  bxMask(q, e, u, dt) {
    const T = e.T, k = bxPop(dt, 0.07), sep = 30 * (1 - Math.exp(-Math.max(0, dt - 0.13) * 4.5)), fade = bxFade(u, 0.6), rx = 17 * e.s * k, ry = 23 * e.s * k, X = e.x, Y = e.y, turn = sep * 0.011;
    if (rx < 2) return;
    for (const h of [-1, 1]) {
      const ca = Math.cos(turn * h), sa = Math.sin(turn * h), ox = h * sep * 0.95, oy = h * sep * -0.12 + 70 * Math.max(0, dt - 0.16) ** 2;
      for (let j = -Math.ceil(ry * 1.2); j <= ry * 1.2; j++) for (let i = -Math.ceil(rx * 1.3); i <= rx * 1.3; i++) {
        const lx = i * ca + j * sa, ly = -i * sa + j * ca, v = ly / ry; if (Math.abs(v) > 1) continue;
        const w = rx * (v < -0.1 ? Math.sqrt(Math.max(0, 1 - ((v + 0.1) / 0.9) ** 2)) : Math.pow(Math.max(0, 1 - ((v + 0.1) / 1.1) ** 2), 0.8)), side = lx / Math.max(1, w); if (Math.abs(side) > 1) continue;
        const crack = lx - ly * 0.34 + (hash2(Math.floor(ly / 3), e.seed, 2) - 0.5) * 5; if ((crack > 0 ? 1 : -1) !== h) continue;
        const ex = Math.abs(lx) / rx - 0.44, ey = v + 0.13 + 0.42 * ex; if ((ex / 0.3) ** 2 + (ey / 0.13) ** 2 < 1) continue;          // (its eyes: two slits, the outer ends raised)
        const px = Math.round(X + i + ox), py = Math.round(Y + j + oy); if (!bxKeep(px, py, fade, e.seed)) continue;
        const eye = (ex / 0.4) ** 2 + (ey / 0.23) ** 2 < 1, rim = 1 - Math.abs(side) < 2.2 / Math.max(3, w) || Math.abs(v) > 0.94, tear = lx > 0 && Math.abs(lx / rx - 0.44) < 0.05 && v > 0.05 && v < 0.55;
        fxPx(q, px, py, Math.abs(crack) < 1.4 ? T[4] : rim ? T[4] : eye || tear ? T[0] : side * 0.6 + v * 0.4 < -0.2 ? T[3] : side * 0.6 + v * 0.4 < 0.35 ? T[2] : T[1]);
      }
    }
    bxChips(q, X, Y, e.dir > 0 ? -0.3 : Math.PI + 0.3, 2.4, 10, 6, 46, dt - 0.1, 0.45, T, e.seed + 4);
  },
  // Tierce: each point he lands stays lit; the third closes them into a triangle, which snaps outward. pts: {t, g}
  bxTierce(q, e, u, dt, t) {
    const P = [[0, -1], [0.92, 0.62], [-0.92, 0.62]], T = e.T, done = e.pts.length >= 3 ? e.pts[2].t : 1e9, k = clamp((t - done) / 0.07, 0, 1), out = Math.max(0, t - done - 0.17), push = 40 * (1 - Math.exp(-out * 5)), fade = clamp((out - 0.05) / 0.34, 0, 1);
    if (fade >= 1) return;
    const at = i => [e.x + e.dir * P[i][0] * e.R, e.y + P[i][1] * e.R];
    if (k > 0) for (let i = 0; i < 3; i++) {
      const [ax, ay] = at(i), [bx, by] = at((i + 1) % 3), mx = (ax + bx) / 2 - e.x, my = (ay + by) / 2 - e.y, ml = Math.hypot(mx, my) || 1, ox = mx / ml * push, oy = my / ml * push, C = e.pts[i].g ? GOLD_TONES : T, over = 0.16, dx = bx - ax, dy = by - ay;
      const s0 = 0.5 - (0.5 + over) * k, s1 = 0.5 + (0.5 + over) * k, W = 3.4 * (1 - 0.5 * fade);
      bxStroke(q, [[ax + dx * s0 + ox, ay + dy * s0 + oy, 0.4], [ax + dx * 0.5 + ox, ay + dy * 0.5 + oy, W], [ax + dx * s1 + ox, ay + dy * s1 + oy, 0.4]], C, fade, e.seed + i);
    }
    e.pts.forEach((p, i) => {
      if (t < p.t || i > 2) return;
      const [x, y] = at(i), C = p.g ? GOLD_TONES : T, a = t - p.t, r = Math.round((a < 0.1 ? 13 * easeOut(a / 0.1) : 13 - 5 * Math.min(1, (a - 0.1) / 0.2)) * (1 - fade)), d = Math.hypot(x - e.x, y - e.y) || 1;
      if (r > 1) pfSpark(q, x + (x - e.x) / d * push, y + (y - e.y) / d * push, Math.round(r * 0.75), r, C);
    });
    bxChips(q, e.x, e.y, -Math.PI / 2, 6.28, 16, e.R * 0.5, 44, t - done - 0.12, 0.4, T, e.seed + 7);
  },
  // A crescent moon that turns up into place behind them. open: which way it opens (radians); R; phase: how thick
  bxMoon(q, e, u, dt) {
    const T = e.T, k = easeOut(clamp(dt / 0.12, 0, 1)), R = Math.round(e.R * (0.75 + 0.25 * bxPop(dt, 0.12))), a = e.open - e.turn * (1 - k) + (e.drift || 0) * dt, off = R * (e.phase || 0.42), r2 = R * 0.94, cx = Math.cos(a) * off, cy = Math.sin(a) * off, fade = bxFade(u, 0.52), X = Math.round(e.x + (e.vx || 0) * Math.max(0, dt - 0.14)), Y = Math.round(e.y - (e.rise || 0) * dt);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j); if (d > R) continue;
      const g = Math.hypot(i - cx, j - cy) - r2; if (g < 0) continue;
      const rel = Math.atan2(-(i * Math.sin(a) - j * Math.cos(a)), -(i * Math.cos(a) + j * Math.sin(a))), sw = (rel / 2.3 + 1) / 2; if (sw > k * 1.15) continue;          // (it is swept on, horn to horn)
      if (!bxKeep(X + i, Y + j, fade, e.seed)) continue;
      const edge = R - d; fxPx(q, X + i, Y + j, edge < 1.3 ? T[4] : edge < 3 ? T[3] : g < 1.8 ? T[3] : hash2(X + i, Y + j, 7) < (edge - 3) / 14 ? T[1] : T[2]);
    }
    for (let i = 0; i < 6; i++) { const b = hash2(i, e.seed, 1) * TAU, rr = R * (1.05 + 0.35 * hash2(i, e.seed, 2)), t0 = 0.05 + 0.05 * i, s = Math.round(3 * bump(clamp((dt - t0) / 0.32, 0, 1))); if (s > 0) pfSpark(q, X + Math.cos(b) * rr, Y + Math.sin(b) * rr * 0.8, s, s + 1, T); }
  },
  // Arabesque: the figure he skates, a ribbon drawn in one line of eight behind them, thin where it turns away.
  bxEight(q, e, u, dt) {
    const T = e.T, G = GOLD_TONES, head = easeOut(clamp(dt / 0.3, 0, 1)) * 1.02, tail = smooth((dt - 0.24) / 0.4), N = 520, tilt = -0.2 * e.dir, ct = Math.cos(tilt), st = Math.sin(tilt);
    const at = s => { const a = s * TAU + Math.PI * 0.5, d = 1 + Math.sin(a) ** 2, x = e.dir * e.R * 1.25 * Math.cos(a) / d, y = e.R * 1.05 * Math.sin(a) * Math.cos(a) / d; return [e.x + x * ct - y * st, e.y + x * st + y * ct]; };
    for (let i = 0; i < N; i++) {
      const s = i / N; if (s > head || s < tail) continue;
      const [x, y] = at(s), [x2, y2] = at(s + 1 / N), a = Math.atan2(y2 - y, x2 - x), w = 1 + 4.2 * Math.abs(Math.cos(s * TAU * 1.5 + 0.7)) * Math.min(1, (s - tail) * 5) * Math.min(1, (head - s) * 9 + 0.25), face = Math.cos(s * TAU * 1.5 + 0.7) > 0, C = e.gold ? G : T;
      for (let j = -Math.ceil(w); j <= w; j++) { const X = Math.round(x - Math.sin(a) * j), Y = Math.round(y + Math.cos(a) * j); fxPx(q, X, Y, j > w - 1 ? C[4] : j < 1 - w ? C[2] : face ? C[3] : j > 0 ? C[3] : C[2]); }
    }
    if (head < 1 || dt < 0.36) { const [x, y] = at(Math.min(1, head)); pfSpark(q, x, y, 5, 8, T); }
    for (let i = 0; i < 26; i++) { const s = hash2(i, e.seed, 1), t0 = s * 0.28, a = dt - t0; if (a < 0 || a > 0.45) continue; const [x, y] = at(s), X = Math.round(x + (hash2(i, e.seed, 2) - 0.5) * 18), Y = Math.round(y + (hash2(i, e.seed, 3) - 0.5) * 10 + a * 26); fxPx(q, X, Y, T[4]); if (a < 0.2) { fxPx(q, X + 1, Y, T[3]); fxPx(q, X, Y + 1, T[3]); } }
  },
  // Blade Waltz: a rose. Every cut that lands lays a petal down; the last opens all of them, and it comes apart.
  bxRose(q, e, u, dt, t) {
    const T = e.T, n = e.cuts.length, full = e.full && t >= e.full ? t - e.full : -1, burst = Math.max(0, full - 0.2), fade = full < 0 ? 0 : clamp((full - 0.26) / 0.4, 0, 1), blow = 54 * (1 - Math.exp(-burst * 4.5));
    if (fade >= 1) return;
    const petal = (i, L, W, a, C, f) => {
      const ox = Math.cos(a) * blow, oy = Math.sin(a) * blow + 40 * burst * burst, x0 = e.x + ox, y0 = e.y + oy, ca = Math.cos(a + burst * 3 * (i % 2 ? 1 : -1)), sa = Math.sin(a + burst * 3 * (i % 2 ? 1 : -1));
      for (let s = 2; s <= L; s += 0.7) {
        const k = s / L, w = W * Math.sqrt(Math.max(0, 1 - ((k - 0.62) / (k < 0.62 ? 0.62 : 0.38)) ** 2)), m = Math.ceil(w * 1.3);
        for (let j = -m; j <= m; j++) { const X = Math.round(x0 + ca * s - sa * j / 1.3), Y = Math.round(y0 + sa * s + ca * j / 1.3), v = m ? j / m : 0; if (bxKeep(X, Y, f, e.seed + i)) fxPx(q, X, Y, Math.abs(v) > 0.9 || (k > 0.93 && Math.abs(v) < 0.75) ? C[4] : k < 0.36 ? C[0] : v < -0.35 ? C[3] : hash2(X, Y, 5) < (k - 0.3) * 0.9 ? C[2] : C[1]); }
      }
    };
    const open = full < 0 ? 0.62 : 0.62 + 0.38 * bxPop(full, 0.1), turn = 0.25 + (full > 0 ? 0.35 * easeOut(clamp(full / 0.3, 0, 1)) : 0);
    for (let i = 0; i < n; i++) { const c = e.cuts[i], g = bxPop(t - c.t, 0.1); petal(i, e.R * open * g, e.R * 0.33 * open * g, turn + i * TAU / 6 - Math.PI / 2, c.g ? BX_AMB : T, fade); }
    if (full >= 0) { const g = bxPop(full - 0.03, 0.09); for (let i = 0; i < 5; i++) petal(i + 6, e.R * 0.52 * g, e.R * 0.2 * g, turn + 0.4 + i * TAU / 5, T, fade); }
  },
  // Coup: the whole air behind them is one pane of glass. It cracks from the point as the cuts hang, and when he flicks
  // the blade it goes: every pane of it turning as it flies. pop: seconds until then
  bxMirror(q, e, u, dt) {
    const T = e.T, n = 9, open = easeOut(clamp(dt / 0.1, 0, 1)), go = Math.max(0, dt - e.pop), fade = clamp((go - 0.12) / 0.45, 0, 1), ry = 0.86;
    if (fade >= 1) return;
    const ang = i => (i + 0.35 * (hash2(i % n, e.seed, 1) - 0.5)) / n * TAU, rad = [0.12, 0.52, 1];
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) for (const half of r ? [0, 1] : [0]) {
      const id = r * 40 + i * 2 + half, a0 = ang(i), a1 = ang(i + 1), R0 = e.R * rad[r] * open, R1 = e.R * (rad[r + 1] + (r ? 0.16 * (hash2(i, e.seed, 3) - 0.5) : 0)) * open;
      let P = half ? [[R1, a1], [R0, a1], [R0, a0]] : r ? [[R0, a0], [R1, a0], [R1, a1]] : [[R0, a0], [R1, a0], [R1, a1]];
      P = P.map(([d, a]) => [Math.cos(a) * d, Math.sin(a) * d * ry]);
      const mx = (P[0][0] + P[1][0] + P[2][0]) / 3, my = (P[0][1] + P[1][1] + P[2][1]) / 3, ml = Math.hypot(mx, my) || 1, sp = (70 + 70 * hash2(id, e.seed, 4)) * (1 - Math.exp(-go * 3)) / 1.4, spin = go * (hash2(id, e.seed, 5) - 0.5) * 12, sq = Math.cos(go * (4 + 7 * hash2(id, e.seed, 6)));
      const cs = Math.cos(spin), sn = Math.sin(spin), Q = P.map(([x, y]) => { const lx = (x - mx) * (go ? 0.94 : 0.93), ly = (y - my) * (go ? 0.94 : 0.93); return [e.x + mx + mx / ml * sp + (lx * cs - ly * sn) * (go ? sq : 1), e.y + my + my / ml * sp + 60 * go * go + lx * sn + ly * cs]; });
      const C = e.gold && id % 5 === 0 ? GOLD_TONES : T, hue = hash2(id, e.seed, 7), glint = go ? Math.abs(sq) > 0.93 : ((dt * 2.4 + hue) % 1) < 0.12;
      bxTri(q, Q[0][0], Q[0][1], Q[1][0], Q[1][1], Q[2][0], Q[2][1], (x, y, edge) => {
        if (!bxKeep(x, y, fade, e.seed)) return null;
        if (edge < 0.05) return glint ? C[4] : C[3];
        const band = ((x + y * 0.8 + hue * 60) % 26 + 26) % 26;          // (light lying across the glass)
        if (glint || band < 3) return C[3];
        return go ? (hue < 0.5 ? C[2] : C[1]) : (x + y) & 1 ? null : hue < 0.4 ? C[2] : C[1];          // (see-through until it breaks)
      });
    }
    bxChips(q, e.x, e.y, 0, 6.28, 26, 10, e.R * 1.5, go, 0.55, T, e.seed + 5);
  },
  // Rend: the cross he tore in them, two long wounds with barbed edges, wet red, that run.
  bxRend(q, e, u, dt) {
    const T = BX_RED, fade = bxFade(u, 0.55), wide = bxPop(dt, 0.07) * (1 - 0.35 * bxFade(u, 0.3));
    for (const s of [1, -1]) {
      const late = s > 0 ? 0 : 0.04, g = easeOut(clamp((dt - late) / 0.07, 0, 1)), a = s > 0 ? -0.72 : 0.72, ca = Math.cos(a) * e.dir, sa = Math.sin(a), pts = [];
      for (let i = 0; i <= 12; i++) { const k = i / 12 * 2 - 1, d = k * e.R * g, bow = 7 * (1 - k * k) * s; pts.push([e.x + ca * d - sa * bow, e.y + sa * d + ca * bow, Math.max(0.3, e.R * 0.115 * wide * Math.pow(1 - Math.abs(k), 0.6))]); }
      for (let i = 1; i < 12; i++) for (const side of [-1, 1]) { const [x, y, w] = pts[i], b = Math.atan2(sa, ca) + side * 0.6 + (i < 6 ? Math.PI : 0), L = w * (1.1 + 1.3 * hash2(i, e.seed + side, 2)); bxShard(q, x - sa * side * w * 0.6, y + ca * side * w * 0.6, b, L, 1.6, T, fade, e.seed + i); }
      bxStroke(q, pts, T, fade, e.seed + s, 0.6);
    }
    for (let i = 0; i < 9; i++) { const b = hash2(i, e.seed, 5) * 2 - 1, x = Math.round(e.x + b * e.R * 0.66), y0 = e.y + Math.abs(b) * e.R * 0.3 * (i % 2 ? 1 : -1), a = dt - 0.1 - 0.02 * i; if (a <= 0) continue; const L = Math.min(26, 90 * a * a + 10 * a) * (0.5 + hash2(i, e.seed, 6)); for (let j = 0; j < L; j++) if (bxKeep(x, Math.round(y0 + j), fade, 3)) fxPx(q, x, Math.round(y0 + j), j > L - 3 ? T[2] : T[1]); }
    bxChips(q, e.x, e.y, 0, 6.28, 18, 12, e.R, dt - 0.04, 0.45, T, e.seed + 9, 90);
  },
  // Expose: their guard, seen for a moment as a shield standing in front of nothing: struck in the middle, it cracks
  // into five pieces that slide apart and drop.
  bxGuard(q, e, u, dt) {
    const T = e.T, R = Math.round(e.R * bxPop(dt, 0.06)), go = Math.max(0, dt - 0.14), sp = 34 * (1 - Math.exp(-go * 5)), fade = bxFade(u, 0.55), n = 5, H = R * 1.18;
    for (let j = -Math.ceil(H); j <= H * 1.1; j++) for (let i = -R; i <= R; i++) {
      const v = j / H, w = R * (v < 0.1 ? 1 - 0.1 * Math.max(0, -v - 0.6) : Math.sqrt(Math.max(0, 1 - ((v - 0.1) / 0.95) ** 2))); if (Math.abs(i) > w || v < -0.92 - 0.08 * Math.cos(i / R * 3.1)) continue;
      const a = Math.atan2(j, i) + 0.22 * Math.sin(Math.hypot(i, j) * 0.35), id = ((Math.floor((a + Math.PI) / TAU * n) % n) + n) % n, mid = (id + 0.5) / n * TAU - Math.PI, f = (a + Math.PI) / TAU * n - Math.floor((a + Math.PI) / TAU * n), crack = Math.min(f, 1 - f) * Math.hypot(i, j) * TAU / n < 1.3 && dt > 0.04;
      const X = Math.round(e.x + i + Math.cos(mid) * sp), Y = Math.round(e.y + j + Math.sin(mid) * sp + 80 * go * go); if (!bxKeep(X, Y, fade, e.seed)) continue;
      const rim = w - Math.abs(i) < 3 || v < -0.84 || v > 0.98, boss = Math.hypot(i, j) < R * 0.24, bar = Math.abs(i) < R * 0.09 || Math.abs(j + R * 0.1) < R * 0.09;
      if (crack) { fxPx(q, X, Y, T[4]); continue; }
      if (!rim && !boss && !bar && !go && (i + j) & 1) continue;
      fxPx(q, X, Y, rim ? (i < 0 ? T[3] : T[2]) : boss ? (i + j < 0 ? T[4] : T[3]) : bar ? T[2] : i < 0 ? T[2] : T[1]);
    }
    bxChips(q, e.x, e.y, 0, 6.28, 14, 8, 44, dt - 0.1, 0.45, T, e.seed + 2, 60);
  },
  // Death Spiral: three blades wind in on them, meet, and are thrown out again the way they were turning.
  bxSpiral(q, e, u, dt) {
    const T = e.T, inK = easeOut(clamp(dt / 0.1, 0, 1)), out = Math.max(0, dt - 0.18), fade = bxFade(u, 0.5), rot = e.dir * (3.6 * easeOut(clamp(dt / 0.5, 0, 1)));
    for (let k = 0; k < 4; k++) {
      const C = k < e.gold ? GOLD_TONES : T, pts = [];
      for (let i = 0; i <= 14; i++) { const s = i / 14, r = e.R * (0.14 + 0.98 * s * inK) + 52 * (1 - Math.exp(-out * 4)) * (0.4 + 0.6 * s), a = k / 4 * TAU + rot + e.dir * 2.1 * s; pts.push([e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.78, 0.4 + 5.4 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.7)), 0.9) * inK * (1 - 0.5 * fade)]); }
      bxStroke(q, pts, C, fade, e.seed + k, 0.8);
    }
    bxChips(q, e.x, e.y, 0, 6.28, 24, 14, e.R * 1.3, out, 0.45, T, e.seed + 6);
  },
  // Blows that go straight through (Fleche; Tess's Piercing Shot): arrowheads of pushed air going on ahead out of their back.
  bxBow(q, e, u, dt) {
    const T = e.T, n = e.n || 3;
    for (let i = 0; i < n; i++) {
      const a = dt - i * 0.035, k = clamp(a / 0.34, 0, 1); if (a <= 0 || k >= 1) continue;
      const x = e.x + e.dir * (8 + (e.R * 1.5 + i * 16) * easeOut(k)), h = e.R * (0.42 + 0.2 * i) * (0.5 + 0.5 * easeOut(Math.min(1, k * 2))), b = h * 0.95, W = 4 * (1 - k * 0.8), f = k > 0.45 ? (k - 0.45) / 0.55 : 0;
      for (const s of [-1, 1]) bxStroke(q, [[x, e.y, W], [x - e.dir * b * 0.45, e.y + s * h * 0.6, W * 0.8], [x - e.dir * b * 1.15, e.y + s * h, 0.3]], T, f, e.seed + i + s);
    }
  },

  // ---------------------------------------------------------------- Ash: fire in one body
  // A crest of fire that stands up behind them along the cut: a hooked blade of flame. up: 1 rising, -1 driven down
  bxCrest(q, e, u, dt, t) {
    const k = easeOut(clamp(dt / 0.09, 0, 1)), die = 1 - smooth((u - 0.35) / 0.65), I = 1.05 * die + 0.05, R = e.R, segs = [], N = 7; if (die <= 0.02) return;
    const at = s => [e.x + e.dir * R * (-0.62 + 1.25 * s - 0.35 * s * s), e.y - R * (0.02 + 1.35 * Math.pow(s, 1.35)) * k];
    for (let i = 0; i < N; i++) { const s0 = i / N, s1 = (i + 1) / N, [ax, ay] = at(s0), [bx, by] = at(s1), w = s => Math.max(1, R * 0.27 * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * s)), 0.8) * (0.4 + 0.6 * die)); segs.push([ax, ay, w(s0), bx, by, w(s1), I]); }
    bxBlaze(q, segs, e.x - R * 1.6, e.y - R * 3, R * 3.2, R * 3.25, 13 * die + 5, t, e.seed, { wind: e.dir * 0.1 });
    bxChips(q, e.x, e.y - R * 0.5, -Math.PI / 2 + e.dir * 0.4, 1.8, 14, 14, R * 1.2, dt - 0.04, 0.6, BX_FIRE, e.seed, -20);
  },
  // Phoenix Spiral: the bird itself. Two wings of one fire lift off them, beat once, and go up.
  bxPhoenix(q, e, u, dt, t) {
    const open = easeOut(clamp(dt / 0.2, 0, 1)), die = 1 - smooth((u - 0.45) / 0.55), beat = Math.sin(clamp((dt - 0.16) / 0.42, 0, 1) * Math.PI), up = 18 * smooth(u), R = e.R, X = e.x, Y = e.y - up, segs = []; if (die <= 0.02) return;
    for (const s of [-1, 1]) {
      const a0 = -1.12 + 0.55 * beat, joint = [X + s * R * 0.5 * open, Y - R * (0.36 - 0.42 * beat) * open], tip = [joint[0] + s * Math.cos(a0) * R * 0.95 * open, joint[1] + Math.sin(a0) * R * 0.95 * open];
      segs.push([X, Y, R * 0.13, joint[0], joint[1], R * 0.17, 1.1 * die], [joint[0], joint[1], R * 0.17, tip[0], tip[1], 2, 1.1 * die]);
      for (let i = 0; i < 4; i++) { const f = (i + 1) / 5, x = lerp(joint[0], tip[0], f - 0.12), y = lerp(joint[1], tip[1], f - 0.12); segs.push([x, y, R * 0.1, x + s * R * (0.12 + 0.1 * i), y + R * (0.42 - 0.05 * i) * open, 1.2, 0.85 * die]); }          // (its long feathers, hanging off the wing's edge)
    }
    segs.push([X, Y + R * 0.2, R * 0.14, X, Y - R * 0.42 * open, R * 0.1, 1.15 * die], [X, Y - R * 0.44 * open, R * 0.1, X + e.dir * R * 0.17, Y - R * 0.52 * open, 1.4, 1.15 * die]);          // (its neck, and the head turned the way he struck)
    for (const s of [-1, 0, 1]) segs.push([X, Y + R * 0.2, R * 0.1, X + s * R * 0.22, Y + R * 0.75 * open, 1.2, 0.8 * die]);
    bxBlaze(q, segs, X - R * 1.5, Y - R * 1.6, R * 3, R * 2.6, 9, t, e.seed, { wisp: 0.55, minCool: 0.35 });
    bxChips(q, X, Y - R * 0.3, -Math.PI / 2, 3, 20, 20, R * 1.1, dt - 0.1, 0.9, BX_FIRE, e.seed + 3, -24);
  },
  // Sunbreaker: half a sun stands up out of the floor behind them and splits down its middle.
  bxSun(q, e, u, dt) {
    const T = BX_FIRE, k = bxPop(dt, 0.12), R = Math.round(e.R * k), go = Math.max(0, dt - 0.24), sp = 15 * (1 - Math.exp(-go * 5)), fade = bxFade(u, 0.55); if (R < 3) return;
    for (let i = 0; i < 13; i++) { const a = -Math.PI * (i + 0.5) / 13, h = Math.cos(a) < 0 ? -1 : 1, L = e.R * (i % 2 ? 0.42 : 0.7) * k * (1 + 0.12 * Math.sin(dt * 14 + i * 2)); bxShard(q, e.x + h * sp + Math.cos(a) * (R + 4), e.y + Math.sin(a) * (R + 4), a, L, 4.2, T, fade, e.seed + i); }
    for (let j = -R; j <= 0; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j); if (d > R) continue;
      const jag = (hash2(Math.floor(j / 4), e.seed, 2) - 0.5) * 7 + 2 * Math.sin(j * 0.3), h = i > jag ? 1 : -1, X = Math.round(e.x + i + h * sp), Y = Math.round(e.y + j + go * go * 26); if (!bxKeep(X, Y, fade, e.seed)) continue;
      const m = R - d; fxPx(q, X, Y, go && Math.abs(i - jag) < 2 ? T[4] : m < 2 ? T[4] : m < 6 ? T[3] : (hash2(X >> 1, Y >> 1, e.seed + Math.floor(dt * 10)) < 0.16 ? T[3] : m < R * 0.55 ? T[2] : T[1]));
    }
    bxChips(q, e.x, e.y - R * 0.5, -Math.PI / 2, 3, 20, R * 0.6, e.R * 1.1, dt - 0.2, 0.6, T, e.seed + 5, 50);
  },
  // Searing Brand: the mark itself, burned on the air behind them, stroke by stroke: a ring, and a flame in it
  bxBrand(q, e, u, dt) {
    const T = BX_FIRE, g = clamp(dt / 0.2, 0, 1), fade = bxFade(u, 0.55), R = e.R, hot = dt < 0.32 ? 1 : 0.4, ring = [];
    for (let i = 0; i <= 26; i++) { const s = i / 26; if (s > g * 1.02) break; const a = -Math.PI / 2 + e.dir * s * TAU * 0.93; ring.push([e.x + Math.cos(a) * R, e.y + Math.sin(a) * R, 0.8 + 3 * Math.sin(Math.PI * Math.min(1, 0.1 + s))]); }
    if (ring.length > 1) bxStroke(q, ring, T, fade, e.seed, hot);
    const g2 = clamp((dt - 0.1) / 0.14, 0, 1), arm = P => { const n = P.length, pts = []; for (let i = 0; i < n; i++) if (i / (n - 1) <= g2 + 0.01) pts.push([e.x + e.dir * P[i][0] * R, e.y + P[i][1] * R, P[i][2]]); if (pts.length > 1) bxStroke(q, pts, T, fade, e.seed + 1, hot); };
    arm([[-0.1, 0.72, 0.6], [-0.42, 0.34, 3], [-0.34, -0.08, 3.4], [-0.04, -0.42, 2.6], [0.02, -0.86, 0.5]]); arm([[0.02, 0.72, 0.6], [0.4, 0.4, 3], [0.42, 0.04, 2.6], [0.24, -0.3, 0.6]]); arm([[0, 0.5, 0.6], [-0.06, 0.2, 2.4], [0.08, -0.08, 0.6]]);
    for (let i = 0; i < 14; i++) { const a = hash2(i, e.seed, 1) * TAU, p = (dt * 1.3 + hash2(i, e.seed, 2)) % 1; if (dt < 0.12 || fade > p) continue; fxPx(q, Math.round(e.x + Math.cos(a) * R + 3 * Math.sin(p * 9 + i)), Math.round(e.y + Math.sin(a) * R - p * 24), p < 0.5 ? T[3] : T[2]); }
  },
  // Backdraft: all of it out through their back at once, one wide cone of fire
  bxCone(q, e, u, dt, t) {
    const k = easeOut(clamp(dt / 0.1, 0, 1)), die = 1 - smooth((u - 0.3) / 0.7), L = e.R * k, segs = []; if (die <= 0.02) return;
    // one body: it widens as it goes, hottest where it leaves them; only its front edge breaks into tongues, each its own length
    for (let i = 0; i < 5; i++) { const m = i / 2 - 1, a = m * 0.36 - 0.06, far = L * (0.66 - 0.1 * m * m) * (1 + 0.3 * u); segs.push([e.x + e.dir * 4, e.y + m * 3, 7, e.x + e.dir * Math.cos(a) * far, e.y + Math.sin(a) * far, 11, 0.74 * die]); }
    for (let i = 0; i < 6; i++) { const m = i / 2.5 - 1, a = m * 0.5 - 0.06 + 0.1 * (flbNoise(i * 2.3, dt * 5, e.seed + 4) - 0.5), far = L * (0.8 + 0.55 * flbNoise(i * 1.7, dt * 7, e.seed)) * (1 - 0.14 * m * m) * (1 + 0.3 * u), n = L * 0.42; segs.push([e.x + e.dir * (4 + Math.cos(a) * n), e.y + Math.sin(a) * n, 9, e.x + e.dir * Math.cos(a) * far, e.y + Math.sin(a) * far - 3, 1.2, 0.86 * die]); }
    bxBlaze(q, segs, e.dir > 0 ? e.x - 12 : e.x - e.R * 1.7, e.y - e.R * 1.2, e.R * 1.7 + 12, e.R * 1.9, 14, t, e.seed, { wind: e.dir * 0.3, wisp: 0.9 });
    bxChips(q, e.x, e.y, e.dir > 0 ? 0 : Math.PI, 1.1, 22, 20, e.R * 1.5, dt, 0.5, BX_FIRE, e.seed + 1, 20);
  },
  // Quick Slash: feathers of ember carried off the line of the cut, turning over as they cool
  bxEmbers(q, e, u, dt) {
    const T = BX_FIRE;
    for (let i = 0; i < e.n; i++) {
      const s = (i + 0.5) / e.n, t0 = 0.03 + 0.12 * s, a = dt - t0, L = 0.62 * (0.7 + 0.5 * hash2(i, e.seed, 1)), k = a / L; if (k <= 0 || k >= 1) continue;
      const x = e.x + e.dir * ((s - 0.5) * e.R * 2 + 34 * (1 - (1 - k) ** 2)), y = e.y - (10 + 26 * hash2(i, e.seed, 2)) * Math.sin(k * 2.4) * (i % 2 ? 1 : -0.55), ang = (e.dir > 0 ? 0 : Math.PI) + e.dir * (i % 2 ? -0.7 : 0.6) + Math.sin(a * 9 + i) * 0.5;
      bxFeather(q, x, y, ang + Math.PI, 15 * bxPop(a, 0.07) * (1 - 0.35 * k), 4.6, k < 0.45 ? T : [T[0], T[0], T[1], T[2], T[3]], 0.5 * (i % 2 ? 1 : -1), k > 0.55 ? (k - 0.55) / 0.45 : 0, e.seed + i);
    }
  },
  // Last Ember, Twin Embers: a ring of flames stands up round the cut like the points of a crown (kept small: these are
  // his first ultimates)
  bxCrown(q, e, u, dt, t) {
    const k = easeOut(clamp(dt / 0.14, 0, 1)), die = 1 - smooth((u - 0.4) / 0.6), segs = [], R = e.R; if (die <= 0.02) return;
    for (let i = 0; i < 7; i++) { const m = i / 3 - 1, h = R * (i % 2 ? 0.72 : 1.05) * (1 - 0.3 * Math.abs(m)) * k * (0.45 + 0.55 * die), x = e.x + m * R * 0.95, y = e.y - 3 * (1 - m * m); segs.push([x, y, R * 0.15, x + m * R * 0.12, y - h * 0.55, R * 0.12, 1.05 * die], [x + m * R * 0.12, y - h * 0.55, R * 0.12, x + m * R * 0.42, y - h, 1.2, 1.0 * die]); }
    bxBlaze(q, segs, e.x - R * 1.6, e.y - R * 1.75, R * 3.2, R * 1.75 + 8, 9, t, e.seed, { wisp: 0.6 });
  },
});

// ---------------------------------------------------------------- Tess: leaves, thorns, wind and the hawk
const BX_LEAF = ['#0e2408', '#24561a', '#4f9a34', '#93d466', '#e4fbc8'];
// a broad leaf from (x, y) along a: veins off a pale middle line, its lower half in shade
function bxLeaf(q, x, y, a, L, W, T, fade, seed, bend = 0) {
  if (L < 3) return;
  const n = Math.round(L * 1.3);
  for (let s = 0; s <= n; s++) {
    const k = s / n, aa = a + bend * k, X = x + Math.cos(a + bend * k * 0.5) * L * k, Y = y + Math.sin(a + bend * k * 0.5) * L * k, w = W * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.75)), 0.8), m = Math.ceil(w * 1.3);
    for (let j = -m; j <= m; j++) {
      const v = m ? Math.abs(j) / m : 0, px = Math.round(X - Math.sin(aa) * j / 1.3), py = Math.round(Y + Math.cos(aa) * j / 1.3); if (!bxKeep(px, py, fade, seed)) continue;
      const vein = w > 3 && Math.abs(((s - Math.abs(j) * 0.9) % 8 + 8) % 8) < 1.1;
      fxPx(q, px, py, j === 0 ? T[4] : v > 0.86 ? T[3] : vein ? T[3] : j * Math.cos(aa) > 0 ? T[1] : T[2]);
    }
  }
}
Object.assign(FX_KINDS, {
  // Loose, Tether Shot: a fan of leaves bursts out of their back, then every leaf lets go and rocks down
  btFan(q, e, u, dt) {
    const base = e.dir > 0 ? 0 : Math.PI, open = bxPop(dt, 0.09), go = Math.max(0, dt - 0.2), fade = bxFade(u, 0.62), T = e.T || BX_LEAF, ord = [];
    for (let i = 0; i < e.n; i++) ord.push(i); ord.sort((a, b) => Math.abs(b - (e.n - 1) / 2) - Math.abs(a - (e.n - 1) / 2));
    for (const i of ord) {
      const m = e.n > 1 ? i / (e.n - 1) * 2 - 1 : 0, a = base + m * e.fan / 2, L = e.R * (1.02 - 0.42 * hash2(i, e.seed, 4) - 0.15 * Math.abs(m)) * open, off = 4 + 40 * (1 - Math.exp(-go * 4)) * (0.6 + 0.7 * hash2(i, e.seed, 1)), rock = go > 0 ? Math.sin(go * 9 + i * 2) * 0.5 * Math.min(1, go * 5) : 0;
      bxLeaf(q, e.x + Math.cos(a) * off, e.y + Math.sin(a) * off + 46 * go * go, a + rock, L * (1 - 0.3 * Math.min(1, go * 2)), L * 0.29, T, fade, e.seed + i, (e.curl || 0.7) * (m < 0 ? -1 : 1) * (0.6 + 0.6 * hash2(i, e.seed, 5)));
    }
    bxChips(q, e.x, e.y, base, e.fan * 1.2, 10, 10, e.R * 1.4, dt - 0.03, 0.4, e.C || PFX.archer, e.seed + 8);
  },
  // Pinning Shot: briars come up out of the floor and close round their legs. back: the half drawn behind them
  btBriar(q, e, u, dt) {
    const T = BX_LEAF, fade = bxFade(u, 0.72), N = e.back ? 6 : 3;
    for (let i = 0; i < N; i++) {
      const g = easeOut(clamp((dt - 0.015 * i) / 0.16, 0, 1)), s = i % 2 ? 1 : -1, x0 = e.x + s * e.R * (e.back ? 0.95 - 0.28 * (i >> 1) : 0.75 - 0.4 * (i >> 1)), H = e.R * (e.back ? 1.45 - 0.2 * (i >> 1) : 0.5), pts = [], n = 16;
      for (let j = 0; j <= n; j++) { const k = j / n; if (k > g + 0.01) break; const sq = 0.1 * bump(clamp((dt - 0.14) / 0.2, 0, 1)); pts.push([x0 + s * e.R * (0.34 * Math.sin(k * 2.9) - (0.55 + sq) * k * k) + Math.sin(k * 9 + i) * 1.5, e.y + (e.back ? -2 : 3) - H * Math.sin(k * 1.75) / 0.99, 2.9 * (1 - k * 0.8)]); }
      if (pts.length < 2) continue;
      bxStroke(q, pts, T, fade, e.seed + i, 0.4);
      for (let j = 2; j < pts.length - 1; j += 2) { const [x, y, w] = pts[j], [x2, y2] = pts[j + 1], a = Math.atan2(y2 - y, x2 - x) + (j % 4 ? 1 : -1) * 1.1; bxShard(q, x, y, a, 5.5 * (1 - 0.4 * j / n) + w, 1.3, [T[1], T[2], T[3], T[4], '#ffffff'], fade, e.seed + j); }
      if (e.back && g >= 1 && i < 4) bxLeaf(q, pts[9][0], pts[9][1], -Math.PI / 2 + s * 0.9, 9 * bxPop(dt - 0.16, 0.1), 2.6, T, fade, e.seed + i);
    }
    if (e.back) bxChips(q, e.x, e.y, -Math.PI / 2, 2.6, 12, 8, 34, dt - 0.02, 0.4, ['#1a1410', '#3a2c20', '#6a5238', '#a88a60', '#e0c890'], e.seed + 5, 150);
  },
  // Gale Shot: a whirl of wind bored on through them, two bands winding round each other, leaves carried in it
  btGale(q, e, u, dt) {
    const T = e.T, B = ['#0e2408', '#0e2408', '#24561a', '#4f9a34', '#7ac84a'], L = e.R * 2.1 * easeOut(clamp(dt / 0.14, 0, 1)), gone = smooth((u - 0.42) / 0.58), fade = bxFade(u, 0.72), n = 72, wide = s => e.R * (0.3 + 0.5 * Math.pow(s, 0.8)) * (1 + 0.2 * u);
    const at = (s, b) => { const a = s * 8 - dt * 14 + b * TAU / 3; return [e.x + e.dir * (L * s - 14 + Math.cos(a) * 5), e.y + Math.sin(a) * wide(s), Math.max(0.4, (1.6 + 3 * s) * (0.3 + 0.7 * Math.abs(Math.cos(a))) * Math.min(1, (s - gone) * 7)), Math.cos(a)]; };
    for (const front of [false, true]) for (let b = 0; b < 3; b++) for (let i = 0; i < n; i++) { const s = i / n; if (s < gone) continue; const p = at(s, b), r = at(s + 1 / n, b); if ((p[3] > 0) === front) bxStroke(q, [p, r], front ? T : B, fade, e.seed, 0.7); }
    for (let i = 0; i < 9; i++) { const s = (hash2(i, e.seed, 1) + dt * 1.5) % 1, a = s * 8 - dt * 14 + i; if (s < gone) continue; bxLeaf(q, e.x + e.dir * (L * s - 12), e.y + Math.sin(a) * wide(s) * 1.12, dt * 12 + i, 9, 2.8, BX_LEAF, fade, i); }
  },
  // Heartseeker: a heart of two leaves stands behind them, split down the middle by the arrow
  btHeart(q, e, u, dt) {
    const T = BX_LEAF, k = bxPop(dt, 0.09), R = e.R * k, go = Math.max(0, dt - 0.16), sp = 24 * (1 - Math.exp(-go * 5)), fade = bxFade(u, 0.55), M = Math.ceil(R * 1.35);
    for (const h of [-1, 1]) {
      const rot = h * sp * 0.014, ca = Math.cos(rot), sa = Math.sin(rot);
      for (let j = -M; j <= M; j++) for (let i = -M; i <= M; i++) {
        const lx = i * ca + j * sa, ly = -i * sa + j * ca; if (lx * h < 0) continue;
        const X0 = lx / R * 1.05, Y0 = -ly / R * 1.05 + 0.12, f = (X0 * X0 + Y0 * Y0 - 1) ** 3 - X0 * X0 * Y0 ** 3; if (f > 0) continue;
        const X = Math.round(e.x + i + h * sp), Y = Math.round(e.y + j + 50 * go * go); if (!bxKeep(X, Y, fade, e.seed)) continue;
        const ax = Math.abs(lx), vein = Math.abs(((ly + ax * 0.9) % 11 + 11) % 11) < 1.2 && ax > 2;
        fxPx(q, X, Y, ax < 1.6 ? T[4] : f > -0.09 ? T[3] : vein ? T[3] : h < 0 ? T[2] : T[1]);
      }
    }
    bxChips(q, e.x, e.y, e.dir > 0 ? 0 : Math.PI, 0.9, 16, 14, e.R * 1.8, dt - 0.03, 0.45, PFX.archer, e.seed + 4);
  },
  // Gore Shot: two great tusks swing up out of the dark from either side and shut on them
  btTusks(q, e, u, dt) {
    const T = BX_BONE, shut = easeOut(clamp(dt / 0.11, 0, 1)), jolt = 0.05 * Math.sin(dt * 60) * Math.max(0, 1 - dt / 0.2), fade = bxFade(u, 0.58), drop = Math.max(0, dt - 0.4) ** 2 * 60;
    for (const s of [-1, 1]) {
      const pts = [], open = 0.95 * (1 - shut) + jolt; for (let i = 0; i <= 16; i++) { const k = i / 16, a = Math.PI / 2 - s * (0.35 + 2.1 * k) + s * open * k, r = e.R * (1.02 - 0.12 * k); pts.push([e.x + Math.cos(a) * r * 1.05 + s * open * 26, e.y + Math.sin(a) * r * 0.95 + drop, 7.4 * Math.pow(1 - k, 0.62) * (0.5 + 0.5 * shut) + 0.3]); }
      bxStroke(q, pts, T, fade, e.seed + s, 0.55);
      for (let i = 2; i < 9; i += 2) { const [x, y, w] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; if (fade < 0.4) fxLine(q, Math.round(x - Math.cos(a) * w * 0.8), Math.round(y - Math.sin(a) * w * 0.8), Math.round(x + Math.cos(a) * w * 0.8), Math.round(y + Math.sin(a) * w * 0.8), T[1]); }          // (rings of growth near the root)
    }
    bxChips(q, e.x, e.y - e.R * 0.4, -Math.PI / 2, 3.4, 16, 8, e.R, dt - 0.09, 0.45, T, e.seed + 3, 60);
  },
  // Hawk Dive: the hawk comes down with the arrow: wings thrown open as it strikes, then one hard beat and gone up
  btHawk(q, e, u, dt) {
    const T = [BX_LEAF[1], BX_LEAF[2], '#6cc04a', '#b8ee90', '#ffffff'], open = bxPop(dt, 0.1), beat = Math.sin(clamp((dt - 0.18) / 0.3, 0, 1) * Math.PI), up = 50 * smooth((u - 0.35) / 0.65), fade = bxFade(u, 0.55), X = e.x, Y = e.y - up + (1 - Math.min(1, open)) * -30, R = e.R;
    for (const s of [-1, 1]) {
      const sh = [X + s * R * 0.12, Y - R * 0.1], el = [sh[0] + s * R * 0.42 * open, sh[1] - R * (0.34 - 0.5 * beat) * open];
      for (let i = 0; i < 9; i++) { const f = i / 8, bx = lerp(sh[0], el[0], Math.min(1, f * 1.4)), by = lerp(sh[1], el[1], Math.min(1, f * 1.4)), a = Math.PI / 2 - s * (0.18 + 1.75 * f) + s * beat * 0.75 * f, L = R * (0.42 + 0.62 * f) * open; bxFeather(q, bx, by, a, L, R * 0.085, T, -s * 0.28, fade, e.seed + i); }
      bxStroke(q, [[sh[0], sh[1], 4], [el[0], el[1], 3.4], [el[0] + s * R * 0.16 * open, el[1] + R * 0.02, 1]], T, fade, e.seed + 20, 0.6);
    }
    for (let i = -2; i <= 2; i++) bxFeather(q, X, Y + R * 0.18, Math.PI / 2 + i * 0.2, R * (0.5 - 0.04 * Math.abs(i)) * open, R * 0.06, T, 0, fade, e.seed + 30 + i);
    bxStroke(q, [[X, Y + R * 0.26, 2], [X, Y, R * 0.13], [X + e.dir * R * 0.03, Y - R * 0.2, R * 0.1], [X + e.dir * R * 0.16, Y - R * 0.27, 1.2]], T, fade, e.seed + 40, 0.5);
    bxChips(q, e.x, e.y, e.dir > 0 ? 0.6 : Math.PI - 0.6, 1.6, 14, 10, R * 1.1, dt - 0.03, 0.4, PFX.archer, e.seed + 6);
  },
  // Quickdraw: a star that grows a point for every arrow; the fifth sets it turning and it flies apart
  btStar(q, e, u, dt, t) {
    const T = e.T, full = e.full && t >= e.full ? t - e.full : -1, go = Math.max(0, full - 0.18), fade = full < 0 ? 0 : clamp((full - 0.24) / 0.36, 0, 1), spin = full > 0 ? e.dir * 1.4 * easeOut(clamp(full / 0.4, 0, 1)) : 0; if (fade >= 1) return;
    e.pts.forEach((p, i) => { const g = bxPop(t - p, 0.08), a = -Math.PI / 2 + e.dir * i * TAU / 5 + spin, off = 5 + 48 * (1 - Math.exp(-go * 5)), L = e.R * (full >= 0 ? 0.78 + 0.3 * bxPop(full, 0.09) : 0.78) * g; bxShard(q, e.x + Math.cos(a) * off, e.y + Math.sin(a) * off, a, L, L * 0.15, T, fade, e.seed + i); });
    if (full >= 0) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + e.dir * (i + 0.5) * TAU / 5 + spin, off = 5 + 34 * (1 - Math.exp(-go * 5)); bxLeaf(q, e.x + Math.cos(a) * off, e.y + Math.sin(a) * off, a, e.R * 0.62 * bxPop(full - 0.03, 0.09), e.R * 0.1, BX_LEAF, fade, e.seed + 9 + i); } bxChips(q, e.x, e.y, 0, 6.28, 20, 12, e.R * 1.2, full, 0.45, T, e.seed + 5); }
  },
  // Arrow Rain, Falling Star: the grass jumps up round their feet where the arrows go in
  btGrass(q, e, u, dt) {
    const fade = bxFade(u, 0.6);
    for (let i = 0; i < e.n; i++) { const m = (i + 0.5) / e.n * 2 - 1, g = bxPop(dt - 0.02 * hash2(i, e.seed, 1), 0.08), sway = Math.sin(dt * 12 + i) * 0.1 * (1 - u), L = e.R * (0.5 + 0.6 * hash2(i, e.seed, 2)) * (1 - 0.35 * Math.abs(m)) * g; bxLeaf(q, e.x + m * e.R * 0.95, e.y + 2 * hash2(i, e.seed, 3), -Math.PI / 2 + m * 0.75 + sway, L, L * 0.1 + 0.8, BX_LEAF, fade, e.seed + i, m * 0.5); }
  },
  // Burrow Shot: roots, sharp as spears, burst up out of the floor under them
  btSpears(q, e, u, dt) {
    const T = ['#1c140c', '#4a3620', '#74843a', '#b4d474', '#f0ffd8'], fade = bxFade(u, 0.6), sink = 30 * smooth((u - 0.55) / 0.45);
    for (let i = 0; i < 7; i++) { const m = i / 3 - 1, g = bxPop(dt - 0.02 * Math.abs(m), 0.07), a = -Math.PI / 2 + m * 0.62, L = e.R * (1.35 - 0.5 * Math.abs(m)) * g, x = e.x + m * e.R * 0.42; bxShard(q, x, e.y + sink, a, L, 5.4 - 1.6 * Math.abs(m), T, fade, e.seed + i); if (g > 0.9 && i % 2) bxLeaf(q, x + Math.cos(a) * L * 0.55, e.y + sink + Math.sin(a) * L * 0.55, a + (m < 0 ? -0.9 : 0.9), 11, 3, BX_LEAF, fade, i); }
    bxChips(q, e.x, e.y, -Math.PI / 2, 2.6, 22, 6, e.R * 1.1, dt, 0.5, ['#1a1410', '#3a2c20', '#6a5238', '#a88a60', '#e0c890'], e.seed + 5, 160);
  },
  // Pop Fly: the wind under them, a column of it winding up off the floor
  btLift(q, e, u, dt) {
    const T = e.T, H = e.R * 2 * easeOut(clamp(dt / 0.16, 0, 1)), gone = smooth((u - 0.4) / 0.6), fade = bxFade(u, 0.7);
    for (const front of [false, true]) for (let b = 0; b < 2; b++) for (let i = 0; i < 110; i++) {
      const s = i / 110; if (s < gone) continue; const a = s * 9 - dt * 16 + b * Math.PI, z = Math.cos(a); if ((z > 0) !== front) continue;
      const w = (3 * (1 - s * 0.5)) * (0.4 + 0.6 * Math.abs(z)); for (let j = 0; j <= w; j++) { const X = Math.round(e.x + Math.sin(a) * e.R * (0.42 + 0.3 * s)), Y = Math.round(e.y - H * s - j + z * 3); if (bxKeep(X, Y, fade, e.seed)) fxPx(q, X, Y, front ? (j < 1 ? T[4] : T[3]) : T[2]); }
    }
    for (let i = 0; i < 6; i++) { const s = (hash2(i, e.seed, 1) + dt * 1.4) % 1, a = s * 9 - dt * 16 + i * 2; if (s > gone) bxLeaf(q, e.x + Math.sin(a) * e.R * 0.75, e.y - H * s, dt * 11 + i, 8, 2.4, BX_LEAF, fade, i); }
  },
});

// ---------------------------------------------------------------- Celestia: warm light in the shape of things
const BX_GILT = ['#3a2008', '#8a5a18', '#cc8a28', '#f2c25a', '#fff4d0'];
Object.assign(FX_KINDS, {
  // Lantern Song: a great bell of light hangs behind them and is struck: it swings, and the sound goes out both ways
  bcBell(q, e, u, dt) {
    const T = BX_AMB, k = bxPop(dt, 0.1), R = e.R * k, sw = 0.3 * Math.sin(dt * 13) * Math.exp(-dt * 2.6) * e.dir, fade = bxFade(u, 0.6), ca = Math.cos(sw), sa = Math.sin(sw), top = e.y - e.R * 1.02, H = R * 1.9, M = Math.ceil(R * 1.3); if (R < 4) return;
    const prof = v => (v < 0.06 ? 0.16 : v < 0.2 ? 0.2 + 0.42 * Math.sqrt((v - 0.06) / 0.14) : v < 0.82 ? 0.62 + 0.14 * ((v - 0.2) / 0.62) ** 2 : 0.76 + 0.3 * ((v - 0.82) / 0.18) ** 1.4) * R * 0.92;
    for (let j = -4; j <= H + 6; j++) for (let i = -M; i <= M; i++) {
      const lx = i * ca + j * sa, ly = -i * sa + j * ca, v = ly / H; if (v < 0 || v > 1) continue;
      const w = prof(v), s = lx / w; if (Math.abs(s) > 1) continue; const X = Math.round(e.x + i), Y = Math.round(top + j); if (!bxKeep(X, Y, fade, e.seed)) continue;
      const band = Math.abs(v - 0.3) < 0.02 || Math.abs(v - 0.76) < 0.022 || v > 0.955, rim = 1 - Math.abs(s) < 1.6 / w;
      fxPx(q, X, Y, rim || band ? T[4] : s < -0.55 ? T[2] : s < -0.2 ? T[3] : s < 0.35 ? T[2] : T[1]);
    }
    const cs = 0.55 * Math.sin(dt * 13 - 1.1) * Math.exp(-dt * 2) * e.dir, cx = e.x - sa * H * 1.02 + Math.sin(-cs) * 10, cy = top + ca * H * 1.05; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j < 18 && bxKeep(Math.round(cx + i), Math.round(cy + j), fade, 1)) fxPx(q, Math.round(cx + i), Math.round(cy + j), i + j < -2 ? T[4] : T[3]);
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const a = dt - 0.05 - r * 0.11, p = a / 0.5; if (p <= 0 || p >= 1) continue; const rr = e.R * (1.05 + 0.75 * easeOut(p)), n = 30; for (let i = 0; i <= n; i++) { const th = (i / n - 0.5) * 1.15, w = Math.sin(Math.PI * i / n) * (1 - p) * 2.4; for (let j = 0; j <= w; j++) fxPx(q, Math.round(e.x + s * Math.cos(th) * (rr - j)), Math.round(e.y + 8 + Math.sin(th) * (rr - j)), j === 0 ? T[4] : T[3]); } }
  },
  // Mending Light: a lotus opens under them, petal by petal, and the light goes up off it in motes. back: the far petals
  bcLotus(q, e, u, dt) {
    const T = e.back ? BX_ROSE : ['#5a2030', '#b0506c', '#ef9ab0', '#ffdce2', '#ffffff'], fade = bxFade(u, 0.72), shut = 1 - 0.35 * smooth((u - 0.7) / 0.3);
    const P = e.back ? [[-1.32, 1], [1.32, 1], [-0.88, 1.18], [0.88, 1.18], [-0.45, 1.32], [0.45, 1.32], [0, 1.42]] : [[-1.62, 0.72], [1.62, 0.72], [-0.95, 0.42], [0.95, 0.42], [0, 0.34]];
    P.forEach(([m, l], i) => { const g = bxPop(dt - 0.035 * i, 0.16), a = -Math.PI / 2 + m * (0.35 + 0.65 * Math.min(1, g)) * shut, L = e.R * l * g; if (L > 2) bxPetal(q, e.x + m * e.R * 0.16, e.y + (e.back ? -1 : 3), a, L, e.R * (e.back ? 0.27 : 0.2) * Math.min(1, g), T, fade, e.seed + i); });
    if (e.back) for (let i = 0; i < 20; i++) { const p = (dt * 0.9 + hash2(i, e.seed, 1)) % 1; if (dt < 0.15 || p < fade) continue; const x = Math.round(e.x + (hash2(i, e.seed, 2) - 0.5) * e.R * 1.7 + 3 * Math.sin(p * 8 + i)), y = Math.round(e.y - 4 - p * e.R * 2), G = BX_GILT; fxPx(q, x, y, p < 0.7 ? G[4] : G[3]); if (i % 3 === 0 && p < 0.7) { fxPx(q, x - 1, y, G[3]); fxPx(q, x + 1, y, G[3]); fxPx(q, x, y - 1, G[3]); fxPx(q, x, y + 1, G[3]); } }
  },
  // Benediction: a pair of wings opens at each one's back, beats once, and lets its feathers go
  bcWings(q, e, u, dt) {
    const T = [BX_GILT[0], BX_GILT[1], '#b87a34', '#e6bc74', '#fff6dc'], open = easeOut(clamp(dt / 0.3, 0, 1)) * (1 + 0.06 * Math.sin(dt * 5)), beat = Math.sin(clamp((dt - 0.34) / 0.4, 0, 1) * Math.PI), fade = bxFade(u, 0.68), X = e.v ? e.v.x : e.x, Y = (e.v ? e.v.y : e.y) - 27, R = e.R;
    for (const s of [-1, 1]) {
      for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
        const f = i / 6, ax = X + s * (3 + R * 0.34 * f * open), ay = Y - R * (0.42 * f) * open + R * 0.26 * beat * f, a = Math.PI / 2 - s * (0.12 + (row ? 1.35 : 1.75) * f * open) + s * beat * 0.5 * f, L = R * (row ? 0.36 + 0.2 * f : 0.5 + 0.55 * f) * (0.45 + 0.55 * open);
        bxFeather(q, ax, ay, a, L, R * (row ? 0.075 : 0.09), row ? [T[2], T[2], T[3], T[4], T[4]] : T, -s * 0.3, fade, e.seed + i + row * 9);
      }
    }
    const go = dt - 0.6; if (go > 0) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = X + s * (12 + 5 * i) + Math.sin(go * 5 + i) * 5, y = Y - 14 + go * (20 + 6 * i); bxFeather(q, x, y, 0.3 * Math.sin(go * 5 + i) + (s > 0 ? 0 : Math.PI), 9, 2, T, 0.4 * s, fade, i); }
  },
  // Lantern's Blessing: a small crown of light settles over their head, its rays opening behind them
  bcCrown(q, e, u, dt) {
    const T = BX_GILT, X = e.v ? e.v.x : e.x, Y = (e.v ? e.v.y : e.y) - 54, down = 16 * (1 - easeOut(clamp(dt / 0.3, 0, 1))), fade = bxFade(u, 0.72), R = e.R * bxPop(dt - 0.1, 0.16), y0 = Y - down + Math.round(Math.sin(dt * 5));
    if (R > 2) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + dt * 0.5, L = R * (i % 2 ? 0.55 : 0.95); bxShard(q, X + Math.cos(a) * 13, y0 + 10 + Math.sin(a) * 13, a, L, 2.6, T, fade, e.seed + i); }
    const g = clamp(dt / 0.12, 0, 1), W = 10; if (g < 0.4) return;
    for (let i = -W; i <= W; i++) { const k = Math.abs((((i + W) / (2 * W)) * 4 % 2) - 1), h = Math.round((3 + 6 * k) * g); for (let j = 0; j < h; j++) { const px = Math.round(X + i), py = Math.round(y0 - j + (i * i) / 60); if (bxKeep(px, py, fade, 2)) fxPx(q, px, py, j === h - 1 ? T[4] : j < 2 ? T[2] : i < 0 ? T[3] : T[2]); } }
    for (const i of [-W, -W / 2, 0, W / 2, W]) if (bxKeep(Math.round(X + i), 3, fade, 4)) { const py = Math.round(y0 - 10 + (i * i) / 60); fxPx(q, Math.round(X + i), py, '#ffffff'); fxPx(q, Math.round(X + i), py - 1, T[4]); }
  },
  // Dazzle, Lantern Comet: a star cut like a prism, turning, its long points and short points going opposite ways
  bcPrism(q, e, u, dt) {
    const T = BX_GILT, S = BX_SKY, k = bxPop(dt, 0.09), go = Math.max(0, dt - 0.22), fade = bxFade(u, 0.5), off = 4 + 40 * (1 - Math.exp(-go * 4));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - dt * 1.6 * e.dir + 0.39; bxShard(q, e.x + Math.cos(a) * off * 0.8, e.y + Math.sin(a) * off * 0.8, a, e.R * 0.62 * k, e.R * 0.1, i % 2 ? S : BX_ROSE, fade, e.seed + 20 + i); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + dt * 1.1 * e.dir; bxShard(q, e.x + Math.cos(a) * off, e.y + Math.sin(a) * off, a, e.R * (i % 2 ? 0.8 : 1.12) * k, e.R * 0.12, T, fade, e.seed + i); }
    bxChips(q, e.x, e.y, 0, 6.28, 18, 10, e.R * 1.2, dt - 0.05, 0.5, T, e.seed + 5);
  },
  // Vigil: candles light one after another round the one who stands again. back: the far half of the ring
  bcCandles(q, e, u, dt) {
    const T = ['#7a2c10', '#d06a1c', '#f4a83c', '#ffe08c', '#ffffff'], n = 10, fade = bxFade(u, 0.76), X = e.v ? e.v.x : e.x, Y = e.v ? e.v.y : e.y;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / n * TAU + dt * 0.35, s = Math.sin(a); if ((s < 0) !== !!e.back) continue;
      const lit = dt - 0.045 * i, g = bxPop(lit, 0.1), out = clamp((u - 0.8) * 5 - i * 0.05, 0, 1), x = Math.round(X + Math.cos(a) * e.R), y = Math.round(Y + s * e.R * 0.34 + 1); if (g <= 0) continue;
      for (let j = 0; j < 7; j++) for (let b = -1; b <= 1; b++) if (bxKeep(x + b, y - j, fade, 3)) fxPx(q, x + b, y - j, b < 0 ? '#fff4dc' : b ? '#a88a6c' : '#e4cfae');
      const h = Math.round((11 + 2 * Math.sin(dt * 15 + i * 2)) * g * (1 - out)), sway = Math.sin(dt * 9 + i) * 1.4;
      for (let j = 0; j < h; j++) { const k = j / h, w = 3 * Math.sin(Math.PI * Math.pow(1 - k, 1.5)) + 0.2; for (let b = -Math.ceil(w); b <= w; b++) if (Math.abs(b) <= w) fxPx(q, Math.round(x + b + sway * k * k), y - 8 - j, k < 0.45 && Math.abs(b) < w * 0.5 ? T[4] : Math.abs(b) > w - 0.9 ? T[1] : k > 0.7 ? T[2] : T[3]); }
    }
  },
  // Lullaby: the moon comes up over each one that sleeps, a star hung from its horn, rocking like a cradle
  bcMoon(q, e, u, dt) {
    const T = ['#2a2450', '#6a5a9c', '#e0b85c', '#ffe6a4', '#ffffff'], up = easeOut(clamp(dt / 0.4, 0, 1)), R = Math.round(e.R * (0.6 + 0.4 * up)), rock = 0.22 * Math.sin(dt * 3.2), a = -0.62 + rock, off = R * 0.5, cx = Math.cos(a) * off, cy = Math.sin(a) * off, r2 = R * 0.86, fade = Math.max(1 - up * 1.6, bxFade(u, 0.76)), X = Math.round(e.x), Y = Math.round(e.y + 12 * (1 - up) + Math.sin(dt * 3.2) * 1.5);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j); if (d > R || Math.hypot(i - cx, j - cy) < r2) continue; if (!bxKeep(X + i, Y + j, fade, e.seed)) continue; const m = R - d; fxPx(q, X + i, Y + j, m < 1.2 ? T[4] : m < 3.4 ? T[3] : T[2]); }
    const ha = a - 1.02, hx = X + Math.cos(ha) * R * 0.97, hy = Y + Math.sin(ha) * R * 0.97, sy = hy + 9; if (up > 0.8 && fade < 0.5) { for (let j = 1; j < 7; j += 2) fxPx(q, Math.round(hx), Math.round(hy + j), T[3]); pfSpark(q, hx - rock * 6, sy + 1, 3, 4, T); }
    for (let i = 0; i < 5; i++) { const p = (dt * 0.5 + i / 5) % 1; if (p < 0.08 || dt < 0.2 || fade > 0.4) continue; const x = e.x - R + 6 * Math.sin(p * 6 + i) + i * R * 0.5, y = e.y + 14 - p * 34; pfSpark(q, x, y, 1, p < 0.6 ? 2 : 1, T); }
  },
  // Sanctuary: a window of coloured glass sets itself behind each of the party, pane by pane from the sill to the point
  bcWindow(q, e, u, dt) {
    const L = BX_GILT, P = ['#7c3a1c', '#a8701f', '#66264a', '#28456e', '#94502a', '#8a5a1e'], X = e.v ? e.v.x : e.x, Y = e.v ? e.v.y : e.y, W = Math.round(e.R * 0.52), H = Math.round(e.R * 1.85), fade = bxFade(u, 0.78), shine = (dt - 0.5) * 150;
    for (let j = 0; j <= H; j++) {
      const v = j / H, w = v < 0.5 ? W : W * (1 - Math.pow((v - 0.5) / 0.5, 1.8)); if (v > clamp((dt + 0.02) / 0.42, 0, 1)) break;
      for (let i = -Math.round(w); i <= w; i++) {
        const cx = i, cy = H * 0.62 - j, d = Math.hypot(cx, cy), th = Math.atan2(cy, cx), px = Math.round(X + i), py = Math.round(Y - j); if (!bxKeep(px, py, fade, e.seed)) continue;
        const edge = w - Math.abs(i) < 1.6 || j < 2, rose = d < W * 0.8, seg = Math.floor((th + Math.PI) / TAU * 8), lead = edge || Math.abs(d - W * 0.8) < 0.8 || Math.abs(d - W * 0.3) < 0.7 || (rose && d > W * 0.3 && Math.abs(((th + Math.PI) / TAU * 8) % 1 - 0.5) > 0.5 - 1.1 / Math.max(3, d)) || (!rose && (Math.abs(i) < 0.7 || (j % 13 === 0 && v < 0.5)));
        const col = rose ? (d < W * 0.3 ? L[3] : P[seg % 4 === 0 ? 1 : seg % 6]) : P[(Math.floor(j / 13) * 2 + (i < 0 ? 0 : 1)) % 6], gl = Math.abs(i + j * 0.6 - shine) < 4;
        if (lead) fxPx(q, px, py, edge ? L[3] : '#2a1408'); else if (gl || (i + j) & 1 || dt < 0.5) fxPx(q, px, py, gl ? L[3] : col); else { q.globalAlpha = 0.5; fxPx(q, px, py, col); q.globalAlpha = 1; }
      }
    }
  },
});
// a broad petal, pointed, folded along its middle
function bxPetal(q, x, y, a, L, W, T, fade, seed) {
  const ca = Math.cos(a), sa = Math.sin(a);
  for (let s = 0; s <= L; s += 0.7) { const k = s / L, w = W * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.85)), 0.7), m = Math.ceil(w * 1.3); for (let j = -m; j <= m; j++) { const v = m ? j / m : 0, X = Math.round(x + ca * s - sa * j / 1.3), Y = Math.round(y + sa * s + ca * j / 1.3); if (!bxKeep(X, Y, fade, seed)) continue; fxPx(q, X, Y, Math.abs(v) > 0.86 ? T[4] : j === 0 ? T[1] : k > 0.75 ? T[2] : v * ca < 0 === ca > 0 ? T[3] : hash2(X, Y, 3) < k ? T[2] : T[1]); } }
}

// ---- which move opens which shape
const Boost = {
  // The plain white burst every blow shares (js/view.js, heroLands) is what hid everything: a boosted blow keeps its small
  // gold star (a clean press, a critical hit) and loses the rest of the white, so its own shape and colour are seen.
  quiet(V, e, drop) {
    const near = q => q.t0 >= e.t - 0.06 && q.t0 <= e.t + 0.065;
    Fx.list = Fx.list.filter(q => !(near(q) && (q.type === 'burst' || (drop && drop.includes(q.type)))));
    let star = 0;
    for (const q of Fx.list) if (near(q) && q.type === 'sparks') { q.n = Math.ceil(q.n * 0.5); q.hitBehind = e.act.target; }
    for (const q of Fx.list) {
      if (!near(q)) continue;
      if (q.type === 'star') { q.size = Math.min(q.size, star++ ? 4 : 6); q.life = Math.min(q.life, 0.2); }
      if (q.type === 'cut') { q.len = Math.min(q.len, 24); q.life = Math.min(q.life, 0.12); q.hitBehind = e.act.target; }
    }
    for (const l of V.lights) if (l.t0 >= e.t - 0.01 && l.t0 <= e.t + 0.035) l.a *= 0.45;
  },
  has(id) { return BOOST && !!(this.MOVES[id] || this.SONGS[id]); },
  land(V, e) {
    if (!BOOST || e.evaded || e.blow.def.beat) return;
    const a = e.act, g = e.grade, M = this.MOVES[a.id]; if (!M || (g !== 'clean' && g !== 'good')) return;
    const d = e.blow.def, u = a.target, A = V.artOf(u), c = V.contactAt(a), dir = V.dirOf(a.actor), n = a.blows.length;
    const k = (g === 'clean' ? 1 : 0.72) * clamp((A.tall || 50) / 54, 0.9, 1.45);
    // (c: where it goes in; x, y: the middle of them, where most shapes stand)
    M(V, e, { a, d, u, c, dir, k, g, tall: A.tall || 50, t: e.t, i: e.blow.i, last: e.blow.i === n - 1, clean: g === 'clean', x: Math.round(lerp(c.x, u.x, 0.6)), y: c.y, fy: u.y, seed: 11 + e.blow.i * 7 + (u.id || 0), T: PFX[KITS[a.actor.kind].fx] || PFX.duelist,
      put: (kind, o) => Fx.kind(kind, Object.assign({ hitBehind: u, dir, seed: 11 + e.blow.i * 7 + (u.id || 0), t0: e.t }, o)),
      foes: [u].concat((e.splash || []).map(s => s.unit)), hit: q => q.y - (V.of(q).art.hitY || 25) });
  },
  // a light of the shape's own colour, low, so it never washes the picture out
  light(V, x, y, r, col, a, t, life) { V.lights.push({ x, y, r, col, a, t0: t, life }); },

  // A song of Celestia's that lands on the party: nothing is struck. Its white rod of light goes, and the song's own shape
  // stands behind each of them instead (nothing over their bodies but the near petals and candles at their feet).
  ally(V, e) {
    if (!BOOST) return;
    const a = e.act, S = this.SONGS[a.id]; if (!S || a.actor.kind !== 'healer') return;
    Fx.list = Fx.list.filter(q => !(q.type === 'pBeam' && q.t0 >= e.t - 0.01 && q.t0 <= e.t + 0.8));
    const on = [...new Set([].concat(e.heal || e.blow.def.heal || e.blessed ? [(e.blessed && e.blessed.unit) || a.target] : [], (e.heals || []).map(h => h.unit), (e.raised || []).map(h => h.unit)))].filter(u => u && u.side === 'hero');
    S(V, e, { a, d: e.blow.def, t: e.t, on, g: e.grade, k: e.grade === 'good' ? 0.85 : 1,
      put: (u, kind, o) => Fx.kind(kind, Object.assign({ hitBehind: u, v: V.of(u), x: V.of(u).x, y: V.of(u).y, dir: 1, seed: 17 + (u.id || 0), t0: e.t }, o)) });
  },
  SONGS: {
    mendLight(V, e, o) { o.on.forEach(u => { o.put(u, 'bcLotus', { back: true, R: 34 * o.k, t0: o.t + 0.05, life: 1.25 }); o.put(u, 'bcLotus', { hitBehind: null, R: 30 * o.k, t0: o.t + 0.1, life: 1.2 }); }); },
    benediction(V, e, o) { o.on.forEach((u, i) => o.put(u, 'bcWings', { R: 44 * o.k, t0: o.t + 0.05 + 0.07 * i, life: 1.35 })); },
    blessing(V, e, o) { o.on.forEach(u => o.put(u, 'bcCrown', { R: 26 * o.k, t0: o.t + 0.1, life: 1.4 })); },
    vigil(V, e, o) { o.on.forEach((u, i) => { for (const back of [true, false]) o.put(u, 'bcCandles', { back, hitBehind: back ? u : null, R: 27, t0: o.t + 0.05 + 0.1 * i, life: 1.7 }); }); },
    lullaby(V, e, o) { (o.a.lulled || []).forEach((u, i) => { const x = u.unit || u, tv = V.of(x); if (tv) o.put(x, 'bcMoon', { v: null, x: tv.x, y: x.y - (V.artOf(x).tall || 50) - 14, R: 21, t0: o.t + 0.08 * i, life: 1.9 }); }); },
    sanctuary(V, e, o) { if (o.g === 'clean' || o.g === 'good' || o.a.blows.some(b => b.grade === 'clean' || b.grade === 'good')) V.F.living('hero').forEach((u, i) => o.put(u, 'bcWindow', { R: 40, t0: o.t + 0.06 * i, life: 1.6 })); },
  },

  MOVES: {
    // ---------------------------------------------------------------- Simon
    duelChain(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      if (o.last) { o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 58 * o.k, n: 7, fan: 1.9, w: 6, life: 0.62 }); Boost.light(V, o.x, o.y, 60, [170, 110, 255], 0.2, o.t, 0.3); }
      else o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 32 * o.k, n: 3, fan: 1.1, w: 4, life: 0.36 });
    },
    feint(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      if (!o.last) return;
      o.put('bxMask', { x: o.u.x, y: o.fy - o.tall - 24, s: 1.05 * o.k, T: e.gilded ? BX_AMB : BX_VIO, life: 0.8 });
      o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 40 * o.k, n: 3, fan: 0.8, w: 4, life: 0.4 });
      Boost.light(V, o.x, o.y - 20, 60, [170, 110, 255], 0.18, o.t, 0.3);
    },
    remise(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      const s = o.i % 2 ? 1 : -1, C = e.gilded ? BX_AMB : BX_VIO;
      o.put('bxMoon', { x: o.x + s * 7, y: o.y - 4, R: 38 * o.k, open: s > 0 ? Math.PI * 0.94 : 0.06, turn: 1.7 * s, vx: s * 34, T: C, life: 0.62 });
      if (o.last) { o.put('bxMoon', { x: o.x - 7, y: o.y - 4, R: 38 * o.k, open: 0.06, turn: -1.7, vx: -34, T: BX_VIO, seed: 3, life: 0.62 }); Boost.light(V, o.x, o.y, 56, [170, 110, 255], 0.18, o.t, 0.3); }
    },
    tierce(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      const a = o.a;
      if (!a.bxT) a.bxT = o.put('bxTierce', { x: o.x, y: o.y, R: 40 * clamp(o.k, 0.9, 1.5), pts: [], T: o.T, life: a.blows[a.blows.length - 1].L - o.t + 0.9 });
      a.bxT.pts.push({ t: o.t, g: !!e.gilded });
      if (a.bxT.pts.length === 3) Boost.light(V, o.x, o.y, 62, [170, 110, 255], 0.22, o.t, 0.34);
      o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 28 * o.k, n: 3, fan: 1, w: 4, life: 0.34 });
    },
    arabesque(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      if (o.last) { o.put('bxEight', { x: o.x, y: o.y - 10, R: 60 * o.k, T: o.T, gold: !!e.gilded, life: 0.72 }); Boost.light(V, o.x, o.y, 60, [170, 110, 255], 0.18, o.t, 0.4); }
      o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 30 * o.k, n: 3, fan: 1.1, w: 4, life: 0.36 });
    },
    waltz(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      const a = o.a, fin = a.blows[a.blows.length - 1];
      if (!a.bxR) a.bxR = o.put('bxRose', { x: o.x, y: o.y - 2, R: 48 * clamp(o.k, 0.9, 1.45), cuts: [], T: BX_VIO, life: fin.L - o.t + 1.2 });
      a.bxR.cuts.push({ t: o.t, g: !!e.gilded });
      if (e.blow === fin) { a.bxR.full = o.t; Boost.light(V, o.x, o.y, 66, [170, 110, 255], 0.22, o.t, 0.4); }
    },
    veil(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      const up = o.d.veil === 2 || o.last;
      o.foes.forEach((q, i) => o.put('bxMoon', { x: q.x - o.dir * 2, y: up ? q.y - (V.artOf(q).tall || 50) * 0.92 : o.hit(q) + 4, hitBehind: q, R: (up ? 42 : 26) * o.k * (i ? 0.86 : 1), open: up ? (o.dir > 0 ? Math.PI * 0.8 : Math.PI * 0.2) : -Math.PI / 2, turn: (up ? 2 : 1.4) * o.dir, rise: up ? 16 : 0, T: BX_VIO, seed: 5 + i, t0: o.t + 0.03 * i, life: up ? 0.75 : 0.34 }));
    },
    coup(V, e, o) {
      if (!o.d.reap) { Boost.quiet(V, e); return; }          // (his quick thrusts: a critical hit's white cross piled up over them into one white blot)
      Boost.quiet(V, e);
      Fx.list = Fx.list.filter(q => !(q.type === 'dCross' && q.t0 >= o.t - 0.02 && q.t0 <= o.t + 0.14));
      const pop = o.d.pop || 0.36, t = o.a.target, gold = (e.reapedGold || t.gold || 0) > 0;
      o.put('bxMirror', { x: o.x, y: o.y - 2, R: 66 * clamp(o.k, 0.9, 1.4), pop, gold, T: BX_VIO, life: pop + 0.62 });
      Boost.light(V, o.x, o.y, 80, [170, 110, 255], 0.24, o.t + pop, 0.4);
    },
    rend(V, e, o) {
      if (!o.d.rend) { Boost.quiet(V, e); return; }
      Boost.quiet(V, e, ['dCross', 'slash']);
      o.put('bxRend', { x: o.x, y: o.y, R: 56 * o.k, life: 1.0 });
      Boost.light(V, o.x, o.y, 62, [255, 60, 60], 0.24, o.t, 0.4);
    },
    expose(V, e, o) {
      if (!o.d.expose) { Boost.quiet(V, e); return; }
      Boost.quiet(V, e, ['dCross']);
      o.put('bxGuard', { x: o.x, y: o.y - 4, R: 38 * o.k, T: BX_VIO, life: 0.8 });
      Boost.light(V, o.x, o.y, 58, [170, 110, 255], 0.2, o.t, 0.3);
    },
    deathSpiral(V, e, o) {
      if (!o.last) return;
      Boost.quiet(V, e, ['dCross', 'ring']);
      o.put('bxSpiral', { x: o.x, y: o.y - 2, R: 58 * o.k, T: o.T, gold: Math.min(4, e.gilded || (e.reaped ? 1 : 0)), life: 0.72 });
      Boost.light(V, o.x, o.y, 74, [170, 110, 255], 0.24, o.t, 0.36);
    },
    fleche(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      o.put('bxBow', { x: o.x, y: o.y, R: 46 * o.k, n: 3, T: e.gilded ? GOLD_TONES : o.T, life: 0.5 });
      o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 62 * o.k, n: 3, fan: 0.5, w: 6, life: 0.5 });
      Boost.light(V, o.x + o.dir * 20, o.y, 66, [170, 110, 255], 0.22, o.t, 0.3);
    },
    estoc(V, e, o) {
      Boost.quiet(V, e, ['dCross']);
      o.put('bxMirror', { x: o.x, y: o.y, R: 42 * o.k, pop: 0.12, T: BX_STEEL, life: 0.66 });
      o.put('bxGlass', { x: o.c.x, y: o.y, T: o.T, R: 64 * o.k, n: 3, fan: 0.42, w: 5, life: 0.5 });
    },

    // ---------------------------------------------------------------- Ash (each finishing hit keeps its own effect, js/herofin.js)
    heroChain(V, e, o) {
      Boost.quiet(V, e);
      if (o.d.fin) o.put('bxCrest', { x: o.x, y: o.fy - 4, R: 50 * o.k, life: 0.85 });
    },
    quickSlash(V, e, o) { Boost.quiet(V, e); o.put('bxEmbers', { x: o.x, y: o.y, R: (o.d.fin ? 50 : 34) * o.k, n: o.d.fin ? 11 : 6, life: 0.95 }); },
    risingEmber(V, e, o) {
      Boost.quiet(V, e);
      if (o.i === 0) o.put('bxCrest', { x: o.x, y: o.fy - 2, R: 44 * o.k, life: 0.7 });
    },
    heartfire(V, e, o) { Boost.quiet(V, e); },
    cinderWheel(V, e, o) { Boost.quiet(V, e); },
    searBrand(V, e, o) {
      Boost.quiet(V, e);
      if (o.d.fin || (o.last && !o.a.fin)) { o.put('bxBrand', { x: o.x, y: o.y - 2, R: 34 * o.k, life: 1.0 }); Boost.light(V, o.x, o.y, 60, [255, 140, 60], 0.22, o.t, 0.5); }
    },
    blazingRush(V, e, o) { Boost.quiet(V, e); o.put('bxEmbers', { x: o.x, y: o.y, R: 34 * o.k, n: 6, dir: o.i % 2 ? -o.dir : o.dir, life: 0.8 }); },
    phoenixSpiral(V, e, o) {
      Boost.quiet(V, e, o.d.fin ? ['finWings'] : null);
      if (o.d.fin) { o.put('bxPhoenix', { x: o.x, y: o.y + 6, R: 60 * clamp(o.k, 0.9, 1.35), life: 1.25 }); Boost.light(V, o.x, o.y - 20, 90, [255, 150, 70], 0.26, o.t, 0.8); }
    },
    sunbreaker(V, e, o) {
      Boost.quiet(V, e);
      if (o.d.fin) { o.put('bxSun', { x: o.x, y: o.fy + 2, R: 46 * o.k, life: 1.0 }); Boost.light(V, o.x, o.fy - 20, 80, [255, 160, 70], 0.24, o.t, 0.5); }
    },
    backdraft(V, e, o) {
      Boost.quiet(V, e);
      if (!o.d.fin && o.i === o.a.blows.filter(b => !b.def.fin).length - 1) o.put('bxCone', { x: o.x, y: o.y, R: 66 * o.k, life: 0.7 });
    },
    wildfire(V, e, o) { Boost.quiet(V, e); if (o.d.fin) o.put('bxCrest', { x: o.x, y: o.fy - 4, R: 46 * o.k, life: 0.8 }); },
    lastEmber(V, e, o) { Boost.quiet(V, e); if (o.d.ult === 'fall') o.put('bxCrown', { x: o.u.x, y: o.fy + 2, R: 40 * o.k, life: 1.1 }); },
  },
};
// ---- Tess and Celestia
Object.assign(Boost.MOVES, {
  bowShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btFan', { x: o.c.x, y: o.y, R: (o.last ? 50 : 34) * o.k, n: o.last ? 4 : 2, fan: o.last ? 1.9 : 0.8, life: o.last ? 0.95 : 0.6 }); },
  pinShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btBriar', { x: o.u.x, y: o.fy, back: true, R: 34 * o.k, life: 1.25 }); o.put('btBriar', { x: o.u.x, y: o.fy, hitBehind: null, R: 34 * o.k, seed: 4, life: 1.25 }); },
  galeShot(V, e, o) { Boost.quiet(V, e, ['aStar', 'aGale']); o.put('btGale', { x: o.c.x, y: o.y, R: 56 * o.k, T: o.T, life: 0.72 }); },
  heartseeker(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btHeart', { x: o.x, y: o.y - 6, R: 40 * o.k, life: 0.95 }); Boost.light(V, o.x, o.y, 64, [150, 230, 110], 0.2, o.t, 0.4); },
  goreShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btTusks', { x: o.x, y: o.y + 2, R: 44 * o.k, life: 0.95 }); },
  hawkDive(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btHawk', { x: o.x, y: o.y - 16, R: 60 * o.k, life: 1.0 }); Boost.light(V, o.x, o.y, 74, [150, 230, 110], 0.22, o.t, 0.5); },
  quickdraw(V, e, o) {
    Boost.quiet(V, e, ['aStar']);
    const a = o.a, fin = a.blows[a.blows.length - 1];
    if (!a.btS) a.btS = o.put('btStar', { x: o.x, y: o.y, R: 46 * clamp(o.k, 0.9, 1.45), pts: [], T: o.T, life: fin.L - o.t + 1 });
    a.btS.pts.push(o.t); if (e.blow === fin) { a.btS.full = o.t; Boost.light(V, o.x, o.y, 66, [150, 230, 110], 0.2, o.t, 0.36); }
  },
  arrowRain(V, e, o) { Boost.quiet(V, e, ['aStar']); o.foes.forEach((q, i) => o.put('btGrass', { x: q.x, y: q.y, hitBehind: q, R: 30 * o.k, n: 9, seed: 3 + i + o.i * 5, t0: o.t + 0.03 * i, life: 0.7 })); },
  piercingShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.foes.forEach((q, i) => o.put('bxBow', { x: q.x, y: o.hit(q), hitBehind: q, R: 38 * o.k, n: 3, T: o.T, seed: 3 + i, t0: o.t + 0.03 * i, life: 0.5 })); },
  burrowShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btSpears', { x: o.u.x, y: o.fy, R: 48 * o.k, life: 0.95 }); },
  popFly(V, e, o) { Boost.quiet(V, e, ['aStar']); if (o.last) o.put('btFan', { x: o.x, y: o.y - (V.of(o.u).lift ? 0 : 0), R: 44 * o.k, n: 4, fan: 4.72, curl: 1.3, life: 0.9 }); else o.put('btLift', { x: o.u.x, y: o.fy, R: 40 * o.k, T: o.T, life: 0.85 }); },
  tetherShot(V, e, o) { Boost.quiet(V, e, ['aStar']); o.put('btFan', { x: o.x, y: o.y, dir: o.last ? -o.dir : o.dir, R: (o.last ? 50 : 36) * o.k, n: o.last ? 4 : 2, fan: o.last ? 1.8 : 0.8, life: 0.9 }); },

  lanternToll(V, e, o) { Boost.quiet(V, e, o.last ? ['hBloom', 'pChime'] : null); if (o.last) { o.put('bcBell', { x: o.x, y: o.y - 8, R: 38 * o.k, life: 1.3 }); Boost.light(V, o.x, o.y, 64, [255, 200, 110], 0.18, o.t, 0.5); } },
  dazzle(V, e, o) { Boost.quiet(V, e, ['hBloom']); o.foes.concat(V.F.living('enemy').filter(q => !o.foes.includes(q))).forEach((q, i) => o.put('bcPrism', { x: q.x - o.dir * 3, y: o.hit(q), hitBehind: q, R: 40 * o.k, seed: 5 + i, t0: o.t + 0.04 * i, life: 0.8 })); },
  lanternComet(V, e, o) { Boost.quiet(V, e, ['hpBurst']); HeroFx.flashes = HeroFx.flashes.filter(f => !(f.t0 === o.t && f.col === '#ffffff')); o.put('bcPrism', { x: o.x, y: o.y, R: 56 * o.k, life: 0.85 }); },
});
Boost.MOVES.duelString = Boost.MOVES.duelChainBare = Boost.MOVES.duelChain;
Boost.MOVES.twinEmbers = Boost.MOVES.lastEmber;
