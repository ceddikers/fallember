'use strict';
// AREAS 1 TO 3, AGAIN: what the rebuilt fights share (2026-12-28, docs/plan/90-areas-1-to-3-again.md). One file for each enemy after it: js/foes/re-KIND.js. Loaded last.
//
// The ground they fight on: it's thrown up, ploughed and broken in its own colors, whatever field it is (enFloorTones, js/foeboost.js).
//   reSpray  a sheet of earth thrown up out of the ground, still hanging together at first, then in clods and falling     Fx.kind('reSpray', { x, y: the floor, dir, w: half as wide as where it comes out, h: how high, lean: how far it goes along dir, n, T, seed, grass, t0, life })
//   reFurrow a furrow, as it's being cut     { P: [[time, x, y, half width]...], T, t0, life, floor: true }
//   reBreak  the ground broken into plates round a heavy blow, dished in the middle     { x, y, R, T, seed, t0, life, floor: true }
//   rePrints where hooves or feet have come down     { P: [[time, x, y, size]...], T, t0, life, floor: true }
// And for the body of a move:
//   reDo(V, a, t, due, dir)   clbDo, and with it: spray, furrow, brk, dust, and once(key, T, fn)
//   reQuietSnd(id...)         the shared hit sounds (js/foehitsnd.js) don't play for these moves any more: they have their own
const RE_G = () => enFloorTones();
// a point thrown up at (x, 0): how far along and how high it is s seconds later. H: how high it gets, X: how far it goes, Tr: how long it rises
const reArc = (s, H, X, Tr) => { const f = 2 * H / (Tr * Tr * 2.6), d = s - Tr, z = s < Tr ? H * (1 - (1 - s / Tr) ** 2) : H - 0.5 * f * d * d; return [X * (1 - Math.exp(-s * 5.2)), z]; };
FX_KINDS.reSpray = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), n = e.n || 40, w = e.w || 14, H0 = e.h || 44, D = e.dir || 1, sd = (e.seed || 1) + 300, G = e.grass, gone = bxFade(u, 0.72);
  const bt = clamp(dt / 0.3, 0, 1), bk = Math.sin(Math.PI * Math.pow(bt, 0.55)), bh = Math.min(17, H0 * 0.46) * bk, bw = w * (1.02 + 0.3 * bt), bx = D * (e.lean || 0) * 0.32 * bt;
  if (dt < 0.3) for (let x = -Math.round(bw); x <= bw; x++) { const f = x / bw, top = bh * Math.sqrt(Math.max(0, 1 - f * f)) * (0.3 + 1.15 * A2FX.vn(x * 0.17 + 40, dt * 5, sd) * (0.7 + 0.3 * hash2(x + 90, 22, sd))), foot = Math.round(3 * Math.sqrt(Math.max(0, 1 - f * f)) + 2 * hash2((x + 90) >> 1, 23, sd) - 1.5); for (let j = 0; j < top + foot; j++) { const X = Math.round(e.x + bx * (0.4 + j / Math.max(6, bh)) + x), Y = Math.round(e.y + foot - j), z = hash2(X >> 1, Y >> 1, sd); if (bt > 0.4 && hash2(X, Y, sd + 1) < (bt - 0.4) * 1.7) continue; fxPx(q, X, Y, T[top + foot - j < 1.6 ? 2 : j < 1 ? 0 : z > 0.72 ? 2 : z > 0.3 ? 1 : 0]); } }
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, sd), near = h(9) > 0.45; if (near !== !!pass) continue;
    const s0 = (h(1) * 2 - 1), sx = s0 * w, H = H0 * (0.3 + 0.7 * h(2)) * (1 - 0.45 * s0 * s0), X = D * (e.lean || 0) * (0.2 + h(3)) + sx * 0.75, Tr = 0.12 + 0.11 * h(4), y0 = (h(5) - 0.4) * 7, s1 = Math.max(0, dt - 0.03 * h(6)); if (s1 <= 0) continue;
    const loose = Math.max(0, s1 - Tr * (0.55 + 0.5 * h(7))) * (1.15 + 0.5 * h(8)), a0 = Math.min(s1, Math.max(loose, s1 - 0.026 - 0.03 * h(17))), m = 5, wide = (near ? 2.6 : 2) * (0.6 + 0.8 * h(10)) * Math.max(0.35, 1 - s1 * 1.25), P = [];
    for (let j = 0; j <= m; j++) { const s = a0 + (s1 - a0) * j / m, [px, pz] = reArc(s, H, X, Tr); P.push([e.x + sx + px, e.y + y0 - pz, pz]); }
    if (P[m][2] < -1) continue;          // (it's back on the ground)
    for (let j = 1; j <= m; j++) { const [xa, ya, za] = P[j - 1], [xb, yb, zb] = P[j]; if (zb < 0 && za < 0) continue; const L = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya))); for (let g = 0; g < L; g++) { const k = (j - 1 + g / L) / m, x = Math.round(xa + (xb - xa) * g / L), y = Math.round(ya + (yb - ya) * g / L), r = wide * (0.45 + 0.55 * k) * (0.7 + 0.6 * hash2(j * 9 + g, i, sd)); if (y > e.y + y0 || hash2(x, y, sd) < gone) continue;
      const R = Math.max(1, Math.round(r)); for (let b = 0; b < R; b++) { const c = near ? (b === 0 ? (k > 0.62 ? 3 : 2) : 1) : b === 0 ? 1 : 0; fxPx(q, x + b - (R >> 1), y, T[c]); } } }
    const [hx, hy, hz] = P[m]; if (h(11) > 0.42 && hz > 0) { const r = 1.3 + 2.4 * h(12) * (near ? 1 : 0.7); if (hash2(i, 77, sd) >= gone) enRock(q, hx, hy, r, s1 * (6 + 8 * h(13)) + i, near ? T : [T[0], T[0], T[1], T[2]], 0, sd + i); }
    if (G && h(14) > 0.6 && hz > 0) for (let b = 0; b < 3; b++) { const a = -1.6 + (b - 1) * 0.5 + s1 * (h(15) - 0.5) * 14; for (let l = 1; l < 4 + 2 * h(16); l++) fxPx(q, Math.round(hx + Math.cos(a) * l), Math.round(hy + Math.sin(a) * l), G[l > 3 ? 2 : b % 2]); }
  }
});
FX_KINDS.reFurrow = (q, e, u, dt, t) => {
  const T = e.T || (e.T = RE_G()), P = e.P, sd = (e.seed || 1) + 40, gone = bxFade(u, 0.6);
  for (let i = 1; i < P.length; i++) {
    const [t0, x0, y0, w0] = P[i - 1], [t1, x1, y1, w1] = P[i]; if (t < t0) break; const k = clamp((t - t0) / Math.max(0.001, t1 - t0), 0, 1), L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let g = 0; g <= L * k; g++) { const f = g / L, x = Math.round(x0 + (x1 - x0) * f), y = y0 + (y1 - y0) * f, w = (w0 + (w1 - w0) * f) * (0.75 + 0.5 * hash2(x >> 1, i, sd)), W = Math.max(1, Math.round(w)); if (hash2(x, 3, sd) < gone) continue; const Y = Math.round(y - W / 2);
      q.fillStyle = T[1]; q.fillRect(x, Y, 1, W); if (W > 1) { q.fillStyle = T[0]; q.fillRect(x, Y, 1, W >> 1); } q.fillStyle = hash2(x, 5, sd) > 0.35 ? T[3] : T[2]; q.fillRect(x, Y + W, 1, 1); if (hash2(x >> 1, 6, sd) > 0.55) { q.fillStyle = T[2]; q.fillRect(x, Y - 1, 1, 1); }
      const c = hash2(x, 7, sd); if (c > 0.86) { const s = c > 0.95 ? 3 : 2, yy = Y + W + 1 + Math.floor(hash2(x, 8, sd) * 3), up = c * 977 % 1 > 0.6; const yc = up ? Y - 3 : yy; q.fillStyle = T[3]; q.fillRect(x, yc, s, 1); q.fillStyle = T[2]; q.fillRect(x, yc + 1, s, 1); q.fillStyle = T[0]; q.fillRect(x + 1, yc + 2, s, 1); } }
  }
};
FX_KINDS.reBreak = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), R = e.R || 40, ry = e.ry || 0.36, sd = (e.seed || 1) + 80, m = e.n || 15, open = clamp(dt / 0.09, 0, 1), cutoff = bxFade(u, 0.62) * 1.05;
  const S = e.S || (e.S = Array.from({ length: m }, (_, i) => { const a = i * 2.39996 + 0.5 * hash2(i, 1, sd), d = Math.sqrt((i + 0.5) / m) * 1.02; return [Math.cos(a) * d, Math.sin(a) * d, hash2(i, 2, sd), hash2(i, 3, sd) - 0.5]; }));
  // The rim multiplier is at most 1.06. Only visit the opening ellipse on impact.
  // After 90 ms the geometry stops changing. Cache runs per plate for the staggered fade.
  const cached = e.breakStamp;
  let runs = open === 1 && cached && cached.S === S && cached.R === R && cached.ry === ry &&
    cached.sd === sd && cached.m === m && cached.x === e.x && cached.y === e.y && cached.runs;
  if (!runs) {
    const limit = 1.06 * open, X = Math.ceil(R * limit), Y = Math.ceil(R * ry * limit);
    if (open === 1) runs = [];
    for (let j = -Y; j <= Y; j++) {
      const ny = j / (R * ry), y = Math.round(e.y + j);
      for (let i = -X; i <= X; i++) {
        const nx = i / R;
        if (nx * nx + ny * ny > limit * limit + 1e-12) continue;
        const an = Math.atan2(ny, nx), d = Math.hypot(nx, ny) / (0.86 + 0.2 * hash2(Math.floor((an + 3.2) * 3.2), 5, sd));
        if (d > open) continue;
        let b = 9, c = 9, id = 0;
        for (let k = 0; k < m; k++) {
          const g = (nx - S[k][0]) ** 2 + (ny - S[k][1]) ** 2;
          if (g < b) { c = b; b = g; id = k; } else if (g < c) c = g;
        }
        const gap = Math.sqrt(c) - Math.sqrt(b), P = S[id], wide = 0.045 + 0.075 * (1 - d);
        let l = 0;
        if (gap >= wide) {
          // Each plate tips toward the middle and catches the light on its near edge.
          const tilt = (ny - P[1]) * 1.6 + (nx - P[0]) * P[3] * 2.4 - (1 - d) * 0.35;
          l = d > 0.93 && ny > -0.2 ? 3 : tilt > 0.24 ? 3 : tilt > -0.12 ? 2 : 1;
          if (gap < wide + 0.05 && ny > P[1] && d > 0.3) l = 3;
          if (l === 2 && hash2(e.x + i | 0, e.y + j | 0, sd) > 0.82) continue;
        }
        const x = Math.round(e.x + i);
        if (!runs) {
          if (P[2] >= cutoff) fxPx(q, x, y, T[l]);
          continue;
        }
        const p = runs.length - 5;
        if (p >= 0 && runs[p + 1] === y && runs[p] + runs[p + 2] === x && runs[p + 3] === id && runs[p + 4] === l) runs[p + 2]++;
        else runs.push(x, y, 1, id, l);
      }
    }
    if (!runs) return;
    e.breakStamp = { S, R, ry, sd, m, x: e.x, y: e.y, runs };
  }
  for (let p = 0; p < runs.length; p += 5) {
    if (S[runs[p + 3]][2] < cutoff) continue;
    q.fillStyle = T[runs[p + 4]];
    q.fillRect(runs[p], runs[p + 1], runs[p + 2], 1);
  }
});
FX_KINDS.rePrints = (q, e, u, dt, t) => { const T = e.T || (e.T = RE_G()), gone = bxFade(u, 0.6); e.P.forEach(([t0, x, y, s = 3], i) => { if (t < t0 || hash2(i, 4, e.seed || 1) < gone) return; const X = Math.round(x), Y = Math.round(y), W = Math.round(s); q.fillStyle = T[0]; q.fillRect(X - W, Y, W * 2 - 1, 1); q.fillRect(X - W + 1, Y - 1, W * 2 - 3, 1); q.fillStyle = T[1]; q.fillRect(X, Y, 1, 1); q.fillStyle = T[3]; q.fillRect(X - W + 1, Y + 1, W * 2 - 2, 1); }); };

// what a move does, in one place. Everything it starts, it starts once
function reDo(V, a, t, due, dir) {
  const K = clbDo(V, a, t, (k, T) => due('re~' + k, T), dir), still = Settings.motion === 'reduced';
  // What a hit (or any code that runs for one frame) asks for a moment later is kept here till its time comes, and N is the frame we're in now (2026-12-30: it was lost before)
  const N = a.reNow || (a.reNow = { late: [], deep: 0 }); N.t = t; N.due = due;
  const run = (fn, ...r) => { N.deep++; try { return fn(...r); } finally { N.deep--; } }, later = (key, T, fn, early) => { if (N.t + early >= T) { if (N.due(key, T)) run(fn, T); } else if (N.deep) N.late.push([key, T, fn, early]); };
  const once = (key, T, fn) => { if (T != null && !Number.isNaN(T)) later('re' + key, T, fn, 0); }, hit = K.hit, pre = K.pre;
  K.at = (key, T, fn) => later('re~' + key, T, fn, 0.06); K.hit = (i, fn, up) => hit(i, (...r) => run(fn, ...r), up); K.pre = (i, s, key, fn) => pre(i, s, key, (...r) => run(fn, ...r)); K.play = (n, T, o) => Sfx.play(n, Math.max(0, T - N.t), o);
  // (a light's color may stand before its strength, as many files write it: x, y, r, color, strength, time, life)
  const light = K.light; K.light = (x, y, r, T, A, life, col) => (Array.isArray(T) ? light(x, y, r, life, A, col, T) : light(x, y, r, T, A, life, col));
  if (N.late.length) { const L = N.late; N.late = []; for (const e of L) if (N.t + e[3] >= e[1]) later(...e); else N.late.push(e); }
  return Object.assign(K, {
    once, dir,          // (each kind has a key of its own below, so a crack, its dust and its shake may share a name)
    spray: (key, T, x, y, o = {}) => once('sp~' + key, T, () => Fx.kind('reSpray', Object.assign({ x, y, dir, t0: T, life: 0.85, seed: (Math.round(T * 61) % 97) + key.length }, o))),
    furrow: (key, T, P, o = {}) => once('fu~' + key, T, () => Fx.kind('reFurrow', Object.assign({ P, t0: T, life: 4.2, floor: true, seed: (Math.round(T * 61) % 97) }, o))),
    brk: (key, T, x, y, R, o = {}) => once('br~' + key, T, () => Fx.kind('reBreak', Object.assign({ x, y, R, t0: T, life: 3.4, floor: true, seed: (Math.round(T * 61) % 97) }, o))),
    dust: (key, T, x, y, R, o = {}) => once('du~' + key, T, () => Fx.kind('gaSkirt', Object.assign({ x, y, R, t0: T, life: 0.75, T: RE_G(), seed: (Math.round(T * 61) % 97), dir: 0 }, o))),
    // the ground opened under it as it goes, from one time to another: it follows the body itself (dx: how far ahead of its middle, dy, w)
    trail: (key, from, to, o = {}) => { const M = a.reTr || (a.reTr = {}), v = K.av; if (t < from || t > to + 0.12) return; const x = v.x + (o.dx || 0), y = v.y + (o.dy || 0); let e = M[key]; if (!e) { e = M[key] = Fx.kind('reFurrow', Object.assign({ x, y, t0: t, life: 5, floor: true, seed: key.length * 7 }, o, { P: [[t, x, y, (o.w || 4) * 0.4]] })); return; } const p = e.P[e.P.length - 1]; if (t <= to && Math.abs(x - p[1]) + Math.abs(y - p[2]) > 4) e.P.push([t, x, y, o.w || 4]); },
    // (one asked for ahead of time never cuts a stronger one short)
    jolt: (key, T, amp, o = {}) => { const ahead = N.t < T; once('jo~' + key, T, () => { const s = V.shake; if (still || (ahead && s && T >= s.t0 && (s.amp || 0) * (1 - (T - s.t0) / (s.len || 0.22)) > amp)) return; V.shake = Object.assign({ t0: T, amp }, o); }); },
  });
}
// the way somebody's body goes over the ground between two times, for a furrow behind them: [[time, x, y, w]...]
const reTrack = (t0, t1, x0, x1, y, w, n = 8, ease = k => k) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [t0 + (t1 - t0) * k, x0 + (x1 - x0) * ease(k), y + Math.sin(i * 1.7) * 0.8, w * (i === 0 || i === n ? 0.4 : 1)]; });
// dust that hangs: puffs that swell, roll over and thin out from their edges     { P: [[time, x, y: its middle, r, how far it drifts]...], L: how long each lasts, T, t0, life }
FX_KINDS.rePuffs = EnPaint.wrap((q, e, u, dt, t) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 120, L0 = e.L || 1, lx = e.lit == null ? 0.35 : e.lit;
  e.P.forEach(([t0, X, Y, R, drift = 0], i) => {
    const k = (t - t0) / (L0 * (0.8 + 0.4 * hash2(i, 1, sd))); if (k <= 0 || k >= 1) return; const ease = 1 - (1 - k) ** 2.4, r = R * (0.42 + 0.72 * ease), cx = X + drift * ease, cy = Y - R * 0.55 * ease, gone = clamp((k - 0.3) / 0.7, 0, 1), n = Math.ceil(r * 1.12), spin = k * 1.6 * (drift < 0 ? -1 : 1) + i;
    for (let j = -n; j <= n * 0.72; j++) for (let c = -n; c <= n; c++) {
      const a = Math.atan2(j, c), d = Math.hypot(c, j * 1.12) / (r * (0.88 + 0.1 * Math.sin(a * 3 + spin * 2) + 0.06 * Math.sin(a * 7 - spin))); if (d > 1) continue; const x = Math.round(cx + c), y = Math.round(cy + j), h = hash2(x, y, sd); if (h < gone * 1.15 || d > 0.86 && h < 0.4) continue;
      // lit from above, with one roll of shade turning in it
      const l = (-j * 0.9 + c * lx) / r + 0.28 * Math.sin(Math.hypot(c + r * 0.3, j - r * 0.2) / r * 6 - spin * 3); fxPx(q, x, y, T[l > 0.8 && d > 0.74 ? 3 : l > -0.12 ? 2 : 1]);
    }
  });
});
// one body of dust, smoke, flour, steam: lumps that swell and roll over each other and thin out from the outside in. Lit from above, dark at the foot
// { L: [[dx, dy (up is minus), r, when it starts, how far it goes on x, on y]...] round x and fy, T: five tones dark to light, grow: how long they take, lit: which side the light's on (-1..1), thin: from which part of its life it thins out }
FX_KINDS.reBillow = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 200, gone = clamp((u - (e.thin == null ? 0.4 : e.thin)) / (1 - (e.thin == null ? 0.4 : e.thin)), 0, 1), lit = e.lit == null ? 0.35 : e.lit, B = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9;
  e.L.forEach(([dx, dy, r, t0 = 0, gx = 0, gy = 0], i) => { const s = dt - t0; if (s <= 0) return; const k = 1 - Math.exp(-s / (e.grow || 0.12)), far = 1 - Math.exp(-s * 1.8), R = r * (0.3 + 0.7 * k) * (1 + 0.25 * u); B.push([e.x + dx * (0.35 + 0.65 * k) + gx * far, e.fy + dy * k + gy * far, R, i, s * (1.2 + 0.8 * hash2(i, 1, sd)) * (dx + gx < 0 ? -1 : 1)]); }); if (!B.length) return;
  for (const b of B) { x0 = Math.min(x0, b[0] - b[2]); x1 = Math.max(x1, b[0] + b[2]); y0 = Math.min(y0, b[1] - b[2]); } x0 = Math.floor(x0); x1 = Math.ceil(x1); y0 = Math.floor(y0); const y1 = Math.round(e.fy + 2), H = Math.max(10, y1 - y0);
  const hard = e.hard || 0;          // (hard: 1 for something with edges to it, like snow or wet sand)
  for (let y = y0; y <= y1; y++) { const N = B.filter(b => Math.abs(y - b[1]) < b[2]); if (!N.length) continue; for (let x = x0; x <= x1; x++) {
    let nx = 0, ny = 0, w = 0, in_ = 0, tw = 0; for (const b of N) { const X = x - b[0], Y = y - b[1], d2 = X * X + Y * Y, R = b[2]; if (d2 >= R * R) continue; const a = Math.atan2(Y, X), r = R * (0.9 + 0.06 * Math.sin(a * 5 + b[4] * 2 + b[3]) + 0.04 * Math.sin(a * 11 - b[4] * 3)); if (d2 >= r * r) continue; const zz = Math.sqrt(r * r - d2), k = Math.pow(zz + (b[3] % 3) * 1.6, hard ? 7 : 3), qx = X / r + 0.34 * Math.cos(b[4]), qy = Y / r + 0.34 * Math.sin(b[4]); in_ = Math.max(in_, zz / r); nx += X / r * k; ny += Y / r * k; tw += Math.sin(Math.hypot(qx, qy) * 6.4 - b[4] * 1.3 + Math.atan2(qy, qx)) * k; w += k; } if (!w) continue;
    const h = hash2(x, y, sd), low = (y - y0) / H; if (h < gone * 1.25 - in_ * 0.5 * (1 - gone) || (!hard && in_ < 0.5 && h < (0.5 - in_) * 1.5)) continue; const l = 2 + (-ny / w * 1.15 + nx / w * lit * 1.2 + 0.42 * tw / w - low * 0.9 + 0.12) * 1.5 + (hard ? 0 : (((x + y) & 1) - 0.5) * 0.42 + (h - 0.5) * 0.34);
    fxPx(q, x, y, T[l > 3.75 && in_ < 0.6 ? 4 : l > 2.75 ? 3 : l > 1.8 ? 2 : l > 0.75 ? 1 : 0]);
  } }
});
// small stones lying about that hop at each beat of something heavy     { B: [times], x, y, w, h: where they lie, n, amp, T }
FX_KINDS.rePebbles = (q, e, u, dt, t) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 160; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), x0 = e.x + (h(1) - 0.5) * e.w, y0 = Math.round(e.y + (h(2) - 0.5) * e.h); let z = 0, dx = 0; e.B.forEach((b, k) => { const s = t - b - 0.02 * h(3); if (s < 0) return; const A = (e.amp || 7) * (0.35 + 0.65 * (k + 1) / e.B.length) * (0.4 + 0.6 * hash2(i, k, sd)), D = 0.1 + A * 0.012; if (s < D) z = Math.max(z, 4 * A * (s / D) * (1 - s / D)); dx += (hash2(i, k, sd + 1) - 0.5) * 3 * Math.min(1, s / D); });
    if (hash2(i, 8, sd) < bxFade(u, 0.7)) continue; const X = Math.round(x0 + dx), Y = Math.round(y0 - z), s = h(4) > 0.6 ? 2 : 1; q.fillStyle = T[0]; q.fillRect(X, y0 + 1, s + 1, 1); q.fillStyle = T[3]; q.fillRect(X, Y - s + 1, s + 1, 1); q.fillStyle = T[2]; q.fillRect(X, Y - s + 2, s + 1, s);
  }
};
// the seams of the floor lit up: the real dark lines between the flags, read off the painted field, bright where it began and going out from there      { P: [[time, x, y, R]...], T: tones dark to light, cool: how long one takes to go out, k: how bright, life, floor: true }
FX_KINDS.reJoints = (q, e, u, dt, t) => {
  const T = e.T || (e.T = ['#5c1a10', '#a83408', '#f07818', '#ffc450']), cool = e.cool || 0.9, N = T.length;
  if (!e.J) { e.J = []; const seen = new Set(), M = Stage.M; for (const [t0, X, Y, R] of e.P) { const ry = R * (e.ry || 0.42), x0 = Math.floor(X - R), y0 = Math.max(206, Math.floor(Y - ry)), W = Math.ceil(R * 2), H = Math.ceil(Y + ry) - y0; if (H < 2) continue; let D; try { D = Stage.bg.getContext('2d').getImageData(x0 + M, y0 + M, W, H).data; } catch (er) { continue; }
    const L = new Float32Array(W * H); let m = 0; for (let i = 0; i < W * H; i++) m += L[i] = D[i * 4] * 0.4 + D[i * 4 + 1] * 0.4 + D[i * 4 + 2] * 0.2; m /= W * H;
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const o = j * W + i, l = L[o]; if (l > m * 0.72) continue; if (!((L[o - W] + L[o + W]) / 2 > l * 1.32 || (L[o - 1] + L[o + 1]) / 2 > l * 1.32)) continue; const x = x0 + i, y = y0 + j, d = Math.hypot((x - X) / R, (y - Y) / ry), id = y * 1000 + x; if (d > 1 || seen.has(id) || hash2(x, y, 7) < (d - 0.55) * 1.8) continue; seen.add(id); e.J.push([x, y, t0 + d * 0.13, 1 - 0.62 * d]); } } }
  for (const [x, y, t0, h] of e.J) { const s = t - t0; if (s < 0) continue; const k = h * (e.k || 1) * clamp(s / 0.04, 0, 1) - s / cool * (0.8 + 0.4 * hash2(x >> 2, y, 5)); if (k <= 0.06) continue; q.fillStyle = T[Math.min(N - 1, Math.floor(k * N))]; q.fillRect(x, y, 1, 1); }
};
// what comes loose on the Torn Edge doesn't fall again: it goes up, stops, hangs there, and drifts away upward, to the wound      { x, y: the floor, w: half as wide as where it comes out, h: how high it's thrown, lean, dir, n, r: how big, T: tones dark to light, seed, hang: how long it stays, life }
FX_KINDS.reLoose = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 340, D = e.dir || 1, w = e.w || 14, gone = bxFade(u, 0.6), hang = e.hang == null ? 0.2 : e.hang; for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), s = dt - 0.05 * h(1); if (s <= 0 || h(9) < gone) continue; const k = 1 - Math.exp(-s * (7 + 5 * h(2))), up = Math.max(0, s - 0.2 - hang * (0.5 + h(3))), H = e.h * (0.25 + 0.75 * h(4)), x = e.x + (h(5) * 2 - 1) * w + D * (e.lean || 0) * (0.2 + 0.8 * h(6)) * k + 3 * Math.sin(s * 2 + i), y = e.y - H * k - up * up * (90 + 80 * h(7)) - up * 6, r = (e.r || 3) * (0.45 + 0.75 * h(8) * h(8)); enRock(q, x, y, r, (h(10) - 0.5) * (9 * Math.exp(-s * 5) + 1.6) * s * 3 + i, T, 0, sd + i); }
});
// new keys for a move whose hits stay where they are: reKeys(id, { lead, blows: [keys of the first hit, ...], tail, end })
function reKeys(id, o) { const M = MOVES[id]; if (!M) return; if (o.lead) M.lead = o.lead; (o.blows || []).forEach((k, i) => { if (k && M.blows[i]) M.blows[i].keys = k; }); if (o.tail) M.tail = o.tail; if (o.end) M.end = o.end; }
// new poses for every drawing of this enemy that shares them; base: what they start from
function rePoses(arts, base, L) { for (const n of arts) { const P = ART[n] && ART[n].poses; if (!P) continue; for (const k in L) { const o = Object.assign({}, base, L[k]); for (const c in P.idle) if (o[c] === undefined) o[c] = typeof P.idle[c] === 'number' ? 0 : P.idle[c]; P[k] = o; } } }
const reQuietSnd = (...ids) => { if (typeof FOE_HIT_SND !== 'undefined') for (const k of ids) FOE_HIT_SND[k] = ''; };
// a filled polygon in whole pixels: P [[x, y], ...], any color
function rePoly(q, P, c) { let y0 = 1e9, y1 = -1e9; for (const p of P) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } q.fillStyle = c; for (let y = Math.ceil(y0 - 0.5); y <= Math.floor(y1 - 0.5) + 1; y++) { const X = [], Y = y + 0.01; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y)) X.push(P[i][0] + (Y - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const a = Math.round(X[i]), b = Math.round(X[i + 1]); if (b >= a) q.fillRect(a, y, b - a + 1, 1); } } }
// whatever goes up into the sky stays sharp there: the lens (js/lens.js) softens the top of the picture, and a body in it turned grey and see-through
function reClearK() { const F = View.F, a = F && F === App.F && F.act, v = a && a.actor && a.actor.side !== 'hero' && View.of(a.actor); return v ? smooth(clamp((-(v.lift || 0) - 40) / 45, 0, 1)) : 0; }
if (typeof fnClearK === 'function') { const c0 = fnClearK; fnClearK = () => Math.max(c0(), reClearK()); }
// an old move played with what's been replaced taken out of it. own(kind, o): undefined leaves an effect as it is, anything else goes in its place (null: nothing)
// o: { sparks: they go too, lamp: how bright its lights may still be, dust: what stands in for the round puffs }
function reOld(fn, self, args, V, own, o = {}) {
  const k0 = Fx.kind, L = ['dust', 'burst', 'slash', 'spray', 'star', 'cut', 'ring'].concat(o.sparks ? ['sparks'] : []), F0 = L.map(k => [k, Object.prototype.hasOwnProperty.call(Fx, k), Fx[k]]), n = V.lights.length, no = () => null; for (const k of L) Fx[k] = k === 'dust' ? o.dust || no : no;
  Fx.kind = function (k, e) { const r = own(k, e || {}); return r === undefined ? k0.call(Fx, k, e) : r; }; try { fn.apply(self, args); } finally { Fx.kind = k0; for (const [k, h, f] of F0) if (h) Fx[k] = f; else delete Fx[k]; } for (let i = n; i < V.lights.length; i++) V.lights[i].a = Math.min(V.lights[i].a, o.lamp == null ? 0.26 : o.lamp);
}
// one rag of smoke, steam or dust: torn all through, never a ball      { x, y, dx, dy: how far it goes, r, T: tones dark to light, sq: how flat, life }
FX_KINDS.reRag = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), g = easeOut(u), r = e.r * (0.75 + 0.8 * g), X = e.x + (e.dx || 0) * g, Y = e.y + (e.dy == null ? -16 : e.dy) * g, rx = r * 1.3, ry = r * (e.sq || 0.8), sd = (e.seed || 1) + 131, N = T.length - 1; if (dt < 0) return;
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d >= 1) continue; const n = A2FX.vn(x * 0.17 - (e.dx || 0) * g * 0.05, y * 0.23 + dt * 6, sd), n2 = A2FX.vn(x * 0.42, y * 0.5 + dt * 8, sd + 3), a = (1 - d * d) * (0.3 + 1.15 * n) * (0.7 + 0.6 * n2); if (a < 0.26 + 0.66 * u * u + 0.12 * u) continue; fxPx(q, Math.round(X + x), Math.round(Y + y), T[clamp(Math.round(N * (0.42 - y / ry * 0.42 + (n - 0.5) * 0.8 + (n2 - 0.5) * 0.35)), 0, N)]); }
});

// ---------------------------------------------------------------- for the people of area 3's second and third act (js/foes/edge-body.js, clb-body.js): the same few lines every one of them needs
// what a swung thing leaves in the air behind it: what comes off it, thickest where it has just been, never a clean curve      { v: whose, T: three tones or more, len, life }
FX_KINDS.reWake = (q, e, u, dt, t) => { const L = e.v.clbTr || [], T = e.T, N = T.length - 1, ln = e.len || 0.12; for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], k = clamp(1 - (t - B.t) / ln, 0, 1); if (k <= 0 || t < B.t || A.f !== B.f) continue; const n = Math.ceil(Math.max(Math.hypot(B.b.x - A.b.x, B.b.y - A.b.y), Math.hypot(B.a.x - A.a.x, B.a.y - A.a.y))); if (n > 70) continue; for (let g = 0; g < n; g++) { const f = g / n, ax = lerp(A.a.x, B.a.x, f), ay = lerp(A.a.y, B.a.y, f), bx = lerp(A.b.x, B.b.x, f), by = lerp(A.b.y, B.b.y, f), m = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let j = 0; j <= m; j++) { const z = j / Math.max(1, m), x = Math.round(lerp(ax, bx, z)), y = Math.round(lerp(ay, by, z)); if (hash2(x, y, 3) > k * (0.35 + 0.75 * z)) continue; q.fillStyle = T[clamp(Math.round(N * (z > 0.88 ? 1 : k > 0.6 ? 0.7 : 0.45)), 0, N)]; q.fillRect(x, y, 1, 1); } } } };
// somebody's hit: thrown into one pose, and swinging back through another. reHurt(art, its poses, 'thrown', 'back', the channels, { hold, out, back: [from, to], when(v) })
const reHurt = (art, P, d1, d2, N, o = {}) => { const A = ART[art], st0 = A.state, hf0 = A.hitFx, H = o.hold || 0.18, O = o.out || 0.32; if (!A) return;
  A.hitFx = function (v, t, dir, k, c) { if (hf0) hf0.call(this, v, t, dir, k, c); v.reHit = { t, k: 0.7 + 0.4 * clamp(k || 0, 0, 1) }; };
  A.state = function (v, p, t, a) { const h = v.reHit, q = h ? t - h.t : 9; if (h && q >= 0 && q < 1.4 && !v.u.down && !(a && a.actor === v.u) && (!o.when || o.when(v))) { const k = Math.min(1, easeOut(clamp(q / 0.08, 0, 1)) * (1 - smooth(clamp((q - H) / O, 0, 1))) * h.k), m = d2 ? castBump(q, H + 0.14, H + 0.14 + O, 0.2, 0.4) * Math.min(1, h.k) : 0; for (const n of N) { if (typeof P[d1][n] === 'number' && typeof p[n] === 'number') p[n] = lerp(p[n], P[d1][n], k); if (m > 0 && typeof P[d2][n] === 'number' && typeof p[n] === 'number') p[n] = lerp(p[n], P[d2][n], m); } if (o.also) o.also(v, p, q, h.k); } return st0.apply(this, arguments); }; };
// an enemy's old effects without their stars, rings and curves, and the new ones on top: reAct(art, /^its moves/, { T: what its swing leaves in the air or null, own(kind, e), lamp }, (K, X) => ...)
const reAct = (art, rx, o, fn) => { const A = ART[art], act0 = A.actFx; A.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !rx.test(a.id)) return act0.apply(this, arguments);
  reOld(act0, this, arguments, V, (k, e) => { const r = o.own ? o.own(k, e, a, av) : undefined; if (r !== undefined) return r; if (k === 'edgLumps' || k === 'krFloorRing' || k === 'enCrack' || k === 'enSlab') return null; if (k === 'clbStreak') { if (o.T) Fx.kind('reWake', { x: av.x, y: av.y, v: av, T: o.T, t0: e.t0, life: e.life }); return null; } return undefined; }, { lamp: o.lamp == null ? 0.25 : o.lamp, sparks: o.sparks !== false });
  const K = reDo(V, a, t, due, dir), u = a.actor, X = { a, av, u, dir, V, t, id: a.id, T0: a.t0, B: a.blows || [], ply: (n, T, q) => { try { Sfx.play(n, Math.max(0, T - t), q); } catch (e) { /* no sound */ } }, fx: (k, T, v, q) => Fx.kind(k, Object.assign({ x: v ? v.u.x : u.x, y: v ? v.u.y : u.y, dir, t0: T, life: 0.6 }, v ? { hitBehind: v.u } : {}, q)), loose: (T, v, x, y, q) => Fx.kind('reLoose', Object.assign({ x, y, dir, T: o.loose || RE_G().slice(1), t0: T, life: 1.5, hitBehind: v.u }, q)) }; fn(K, X);
}; };
// an older pass gave some moves copies of a pose under another name (anim63.js: name63, name63lo). Changed the pose? The copies follow: reCopies(its poses, a Set of the changed names)
const reCopies = (P, S) => { for (const n in P) { const m = /^(.*?)63(lo)?$/.exec(n); if (m && S.has(m[1]) && P[m[1]]) P[n] = Object.assign({}, P[m[1]]); } };
const REHK = ['lean', 'tip', 'drop', 'ff', 'fb', 'ffy', 'fby', 'rHx', 'rHy', 'lHx', 'lHy'];
// long folds down the piece of cloth that was just drawn (the current part): the same few folds from top to bottom, each with a lit side and a deep side, and a hem you can see
// T: six tones dark to light (packed), n folds, { ph, wave, hem: how bright, k0: how far the folds are from the edge, deep, x: true for cloth that hangs sideways }
function reFolds(T, n, o = {}) {
  const id = PR.cur, W = PR.w, H = PR.h, ph = o.ph || 0, wv = o.wave == null ? 0.05 : o.wave, X = o.x; let y0 = -1, y1 = -1;
  for (let a = 0; a < (X ? W : H); a++) { let lo = -1, hi = -1; for (let b = 0; b < (X ? H : W); b++) if (PR.id[X ? b * PR.SW + a : a * PR.SW + b] === id) { if (lo < 0) lo = b; hi = b; } if (lo < 0) continue; if (y0 < 0) y0 = a; y1 = a;
    for (let b = lo; b <= hi; b++) { const i = X ? b * PR.SW + a : a * PR.SW + b; if (PR.id[i] !== id) continue; const k = (b - lo + 0.5) / (hi - lo + 1), z = k + wv * Math.sin(a * 0.13 + ph * 3) * (1 - Math.abs(2 * k - 1)), q = z * n + ph, c = Math.floor(q), f = q - c, d = 0.75 + 0.5 * hash2(c, 3, 7), rnd = 2.7 - 1.7 * Math.abs(k - 0.36) * 2;          // round as a whole, lit a little left of the middle
      let t = rnd + (f < 0.16 ? -1.7 * d : f < 0.34 ? 1.15 * d : f < 0.5 ? 0.5 * d : f > 0.84 ? -0.8 * d : 0) * (o.deep || 1); t += (((b + a) & 1) - 0.5) * 0.4; PR.col[i] = T[clamp(Math.round(t), 0, T.length - 1)]; } }
  if (o.hem !== 0) for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) { const i = y * PR.SW + x; if (PR.id[i] !== id) continue; PR.col[i] = T[Math.min(T.length - 1, o.hem || 4)]; if (y > 0 && PR.id[i - PR.SW] === id) PR.col[i - PR.SW] = T[1]; break; }
}
