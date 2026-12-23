'use strict';
// (2026-12-22) The shapes only one enemy has (js/foeboost.js has the shared ones and says how all of this works): the Shell
// Beast's whorl, the Frozen Bearer's snowflake, Sable's clock, Six-Shot's cylinder, the Dealer's cards and the rest.
// Several of them count: each blow of the move adds to the one shape, and the last one breaks it.

// a filled shape given by a test in(lx, ly) over a box of half width M, half height N; col(lx, ly, X, Y) its colour or null
function enFill(q, x, y, M, N, turn, col) {
  const c = Math.cos(turn), s = Math.sin(turn), B = Math.ceil(Math.hypot(M, N) * (turn ? 1 : 1)); x = Math.round(x); y = Math.round(y);
  const w = turn ? B : Math.ceil(M), h = turn ? B : Math.ceil(N);
  for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const k = col(i * c + j * s, -i * s + j * c, x + i, y + j); if (k) fxPx(q, x + i, y + j, k); }
}
// colours of their own: a gun's steel, sealing wax, an anchor's iron, the Hands' bronze in the dusk, the wanderer's black glass
const EN_GUNMETAL = ['#0e0c0c', '#2c2826', '#4e4842', '#8a7e6e', '#e8d8b8'], EN_WAX = ['#1c0408', '#4c0c16', '#861a26', '#bc3a3c', '#ffb8a0'], EN_IRON = ['#0c0e16', '#262c3c', '#465064', '#7c889c', '#dce6f4'], EN_PALM = ['#140c18', '#38223e', '#66425c', '#b07c68', '#ffdca4'], EN_GLASS = ['#06060c', '#1c1a34', '#443c78', '#7ad4cc', '#f4f0ff'];
const enHandMaps = {}, enSealMaps = {};
const enCount = (e, t) => { let n = 0; for (const h of e.hits) if (t >= h) n++; return n; };

Object.assign(FX_KINDS, {
  // The Shell Beast: the whorl of a shell, turned out of brine, ridge by ridge from the middle; it winds shut and bursts.
  // (Toned down the same day, the user: it was a solid disc three fighters tall. The fight shows between its ridges now)
  enWhorl(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.13, 0, 1)), fade = bxFade(u, 0.4), rot = e.dir * (0.6 + 1.7 * u), N = 150, turns = 2.35, wide = [], R = e.R * (1 + 0.05 * u);
    for (let i = 0; i <= N; i++) { const k = i / N; if (k > g) break; const a = rot + e.dir * k * turns * TAU, r = R * 0.06 * Math.pow(17.5, k), w = r * 0.34 * (k > 0.76 ? Math.sqrt((1 - k) / 0.24) : 1); wide.push([e.x + Math.cos(a) * (r - w * 0.4), e.y + Math.sin(a) * (r - w * 0.4) * 0.94, w, a, k]); }
    for (let i = 1; i < wide.length; i++) {
      const [x0, y0, w0, a0, k0] = wide[i - 1], [x1, y1] = wide[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.3)), m = Math.ceil(w0 * 1.35), rib = Math.floor(k0 * 52) % 2;
      for (let s = 0; s < n; s++) { const x = lerp(x0, x1, s / n), y = lerp(y0, y1, s / n); for (let j = -m; j <= m; j++) { const f = m ? j / m : 0, X = Math.round(x + Math.cos(a0) * j / 1.35), Y = Math.round(y + Math.sin(a0) * j / 1.35); if (!bxKeep(X, Y, fade, e.seed)) continue; const lit = Math.sin(a0) < 0.15; if (rib && k0 > 0.3 && f < 0.74 && f > -0.8 && (f < 0.1 || (X + Y) & 1)) continue; fxPx(q, X, Y, f > 0.86 ? (lit && !rib ? T[4] : T[3]) : f > 0.62 ? (lit ? T[3] : T[2]) : f < -0.8 ? T[0] : rib ? T[1] : T[2]); } }
    }
    bxChips(q, e.x, e.y, 0, 6.28, 18, R * 0.7, R * 0.9, dt - 0.14, 0.42, T, e.seed + 4, 80);
  },
  // The Frozen Bearer: one snowflake, six arms. Every cut of the move grows it by another ring of branches
  enFlake(q, e, u, dt, t) {
    const T = e.T, n = Math.max(1, enCount(e, t)), last = e.hits[Math.min(n, e.hits.length) - 1], d = t - last, g = bxPop(d, 0.09), done = e.end && t >= e.end ? t - e.end : 0, brk = Math.max(0, done - 0.17), fade = done ? clamp((done - 0.22) / 0.34, 0, 1) : 0, out = e.R * 0.9 * (1 - Math.exp(-brk * 4)), rot = 0.26 + 0.25 * (t - e.t0); if (fade >= 1) return;
    const full = e.R * (0.55 + 0.45 * (e.of > 1 ? (n - 1) / (e.of - 1) : 1)), prev = n > 1 ? e.R * (0.55 + 0.45 * (n - 2) / (e.of - 1)) : 0, L = lerp(prev, full, Math.min(1, g)) * (g > 1 ? g : 1);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * TAU / 6 + brk * (i % 2 ? 1.4 : -1.4), ca = Math.cos(a), sa = Math.sin(a), X = e.x + ca * (out + 2), Y = e.y + sa * (out + 2) + 50 * brk * brk;
      bxShard(q, X, Y, a, L, L * 0.085, T, fade, e.seed + i);
      const B = 1 + Math.min(3, n); for (let b = 0; b < B; b++) { const at = L * (0.3 + 0.19 * b), l = L * (0.4 - 0.085 * b); for (const s of [-1, 1]) bxShard(q, X + ca * at, Y + sa * at, a + s * 1.02, l, L * 0.05, T, fade, e.seed + i * 7 + b); }
    }
    for (let i = 0; i < 6; i++) { const a = rot + (i + 0.5) * TAU / 6, r = L * 0.3 + out; bxShard(q, e.x + Math.cos(a) * r * 0.2, e.y + Math.sin(a) * r * 0.2, a, r, L * 0.06, [T[0], T[0], T[1], T[2], T[3]], fade, e.seed + 60 + i); }
    bxChips(q, e.x, e.y, 0, 6.28, 20, L * 0.5, e.R, done - 0.15, 0.42, T, e.seed + 8, 50);
  },
  // Sable: a clock. Every blow drives its long hand on by a quarter; the last stops it, cracked across, and the face falls apart
  enClock(q, e, u, dt, t) {
    const T = e.T, n = enCount(e, t), last = e.hits[Math.max(0, n - 1)], d = t - last, R = e.R * bxPop(dt, 0.08), done = e.end && t >= e.end ? t - e.end : 0, go = Math.max(0, done - 0.14), fade = done ? clamp((done - 0.2) / 0.34, 0, 1) : 0, sp = 26 * (1 - Math.exp(-go * 4)); if (fade >= 1 || R < 4) return;
    const big = -Math.PI / 2 + (n - 1 + easeOut(clamp(d / 0.07, 0, 1)) * 1.06 - 0.06 * smooth(clamp((d - 0.07) / 0.1, 0, 1))) * TAU / 4 * e.dir, small = -Math.PI / 2 + n * TAU / 12 * e.dir, cr = -0.55;
    const half = (x, y) => (x * Math.sin(cr) - y * Math.cos(cr) + 3 * Math.sin(x * 0.4) > 0 ? 1 : -1), ox = h => (go ? h * sp * 0.6 : 0), oy = h => (go ? -h * sp * 0.35 + 70 * go * go : 0);
    const P = (x, y, c) => { const h = half(x, y), X = Math.round(e.x + x + ox(h)), Y = Math.round(e.y + y + oy(h)); if (bxKeep(X, Y, fade, e.seed)) fxPx(q, X, Y, c); };
    for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R); i <= R; i++) { const r = Math.hypot(i, j); if (r > R) continue; const near = Math.abs(i * Math.sin(cr) - j * Math.cos(cr) + 3 * Math.sin(i * 0.4)); if (done && near < 1) P(i, j, T[4]); else if (r > R - 1.4) P(i, j, T[4]); else if (r > R - 3.6) P(i, j, T[1]); else if (r > R - 4.6) P(i, j, T[3]); else if ((i + j) & 1) P(i, j, r > R * 0.72 ? T[1] : T[0]); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, c = Math.cos(a), s = Math.sin(a), l = k % 3 ? 3 : 7; for (let b = 0; b < l; b++) for (let w = k % 3 ? 0 : -1; w <= (k % 3 ? 0 : 1); w++) P(c * (R - 7 - b) - s * w, s * (R - 7 - b) + c * w, k % 3 ? T[3] : T[4]); }
    for (const [a, l, w] of [[small, 0.44, 2.2], [big, 0.76, 1.8]]) for (let s = -R * 0.14; s < R * l; s += 0.6) { const ww = w * (1 - Math.max(0, s) / (R * l)) + 0.5; for (let j = -ww; j <= ww; j += 0.7) P(Math.cos(a) * s - Math.sin(a) * j, Math.sin(a) * s + Math.cos(a) * j, j < 0 ? T[4] : T[3]); }
    if (d < 0.16) for (let s = 0; s < 10; s++) { const a = big - e.dir * s * 0.11; if (hash2(s, 2, e.seed) < d * 5) continue; for (let r = R * 0.3; r < R * 0.76; r += 1.3) P(Math.cos(a) * r, Math.sin(a) * r, s < 3 ? T[3] : T[2]); }          // (the sweep of the hand)
    bxChips(q, e.x, e.y, cr, 6.28, 14, R * 0.6, R * 0.8, go, 0.45, T, e.seed + 3);
  },
  // Six-Shot: the cylinder of the gun behind them, turning a chamber on for every shot, each one lit as it goes off
  enCylinder(q, e, u, dt, t) {
    const T = e.T, n = enCount(e, t), last = e.hits[Math.max(0, n - 1)], d = t - last, R = e.R * bxPop(dt, 0.08) * (1 + 0.05 * bump(clamp(d / 0.12, 0, 1))), done = e.end && t >= e.end ? t - e.end : 0, go = Math.max(0, done - 0.1), fade = done ? clamp((done - 0.16) / 0.34, 0, 1) : 0; if (fade >= 1 || R < 4) return;
    const rot = -Math.PI / 2 - (n - 1 + easeOut(clamp(d / 0.09, 0, 1))) * TAU / 6 * e.dir + go * 9 * e.dir;
    enFill(q, e.x, e.y, R, R, 0, (x, y, X, Y) => {
      const r = Math.hypot(x, y); if (r > R || !bxKeep(X, Y, fade, e.seed)) return null; const a = Math.atan2(y, x) - rot, s = Math.round(a / (TAU / 6)), m = Math.abs(a / (TAU / 6) - Math.floor(a / (TAU / 6)) - 0.5);
      if (r > R * 0.86 && m < 0.17 - (r / R - 0.86)) return null;          // (the flutes cut in its rim)
      const cx = Math.cos(rot + s * TAU / 6) * R * 0.6, cy = Math.sin(rot + s * TAU / 6) * R * 0.6, h = Math.hypot(x - cx, y - cy) / R, k = ((s * -e.dir) % 6 + 6) % 6, fired = k < n;
      if (h < 0.2) { if (h > 0.165) return T[4]; if (!fired) return h < 0.12 ? BX_FIRE[2] : BX_FIRE[1]; const f = k === n - 1 && d < 0.13; return f ? (h < 0.1 ? '#ffffff' : '#ffd060') : T[0]; }
      if (r < R * 0.12) return r > R * 0.08 ? T[4] : T[0]; return r > R - 1.6 || (r > R * 0.84 && m < 0.2) ? T[4] : x + y * 1.4 < -R * 0.5 ? T[3] : x + y * 1.4 < R * 0.45 ? T[2] : T[1];
    });
    const a = rot + (n - 1) * -e.dir * TAU / 6, sx = e.x + Math.cos(a) * R * 0.6, sy = e.y + Math.sin(a) * R * 0.6; if (d < 0.2) pfSpark(q, sx, sy, Math.round(16 * (1 - d / 0.2)), Math.round(12 * (1 - d / 0.2)), BX_FIRE);
    bxChips(q, e.x, e.y, 0, 6.28, 12, R * 0.7, R, go, 0.45, BX_FIRE, e.seed + 5, 120);
  },
  // The Magistrate: his seal in red wax, pressed on the air behind them, a pair of scales in it. It cracks as he takes the stamp away.
  // sq: the Ink Master's, a square one
  enSeal(q, e, u, dt) {
    const T = e.T, press = clamp(dt / 0.06, 0, 1), R = e.R * (1.28 - 0.28 * press), go = Math.max(0, dt - 0.22), fade = Math.max(1 - press * 1.6, bxFade(u, 0.5)), sp = 16 * (1 - Math.exp(-go * 5)), turn = e.sq ? -0.14 * e.dir : -0.1 * e.dir, L = R * 0.075;
    const figure = (x, y) => { const X = x / R, Y = y / R, ax = Math.abs(X);          // (the figure cut in it)
      if (e.sq) return (Math.abs(ax - 0.5) < 0.085 && Y > -0.62 && Y < 0.66) || (Math.abs(Y + 0.56) < 0.08 && ax < 0.6) || (Math.abs(Y - 0.02) < 0.07 && ax < 0.42) || (ax < 0.08 && Y > -0.56 && Y < 0.7);
      if (ax < 0.05 && Y > -0.6 && Y < 0.5) return true; if (Math.abs(Y - 0.52) < 0.06 && ax < 0.28) return true; if (Math.abs(Y + 0.4 - 0.12 * X * e.dir) < 0.055 && ax < 0.58) return true;
      const py = 0.12 * Math.sign(X) * 0.55 * e.dir, cx = ax - 0.55; if (Math.abs(Math.abs(cx) - 0.18 * clamp((Y + 0.4 - py) / 0.42, 0, 1)) < 0.03 && Y > -0.4 + py && Y < 0.04 + py) return true; return Y > 0.02 + py && Y < 0.2 + py && Math.abs(cx) < 0.24 * Math.sqrt(Math.max(0, 1 - ((Y - 0.02 - py) / 0.18) ** 2)); };
    const Z = R > e.R ? null : (e.sq ? 's' : 'r') + e.dir + Math.round(e.R), N = Math.ceil(e.R * 1.2), C = 2 * N + 1; let F = Z && enSealMaps[Z]; if (Z && !F) { F = enSealMaps[Z] = new Uint8Array(C * C * 4); for (let j = 0; j < 2 * C; j++) for (let i = 0; i < 2 * C; i++) F[j * 2 * C + i] = figure(i / 2 - N, j / 2 - N) ? 1 : 0; }          // (kept at half pixels; not while it is still coming down)
    const inside = (x, y) => { if (!F) return figure(x, y); const i = Math.round((x + N) * 2), j = Math.round((y + N) * 2); return i >= 0 && j >= 0 && i < 2 * C && j < 2 * C && F[j * 2 * C + i] === 1; };
    enFill(q, e.x, e.y, R * 1.12, R * 1.12, turn, (x, y, X, Y) => {
      const a = Math.atan2(y, x), r = Math.hypot(x, y), rim = e.sq ? R * 0.92 : R * (0.98 + 0.05 * Math.sin(a * 5 + e.seed) + 0.04 * Math.sin(a * 9)), m = e.sq ? rim - Math.max(Math.abs(x), Math.abs(y)) - (hash2(X >> 1, Y >> 1, e.seed) < 0.3 ? 1.6 : 0) : rim - r; if (m < 0) return null;
      const cut = Math.abs(((a + 0.3 * Math.sin(r * 0.25)) * 5 / TAU % 1 + 1) % 1 - 0.5) * r * TAU / 5; if (go && cut > r * TAU / 10 - 0.6 - sp * 0.22) return null;          // (cracks, opening)
      if (!bxKeep(X, Y, fade, e.seed)) return null; const f = inside(x, y), fl = inside(x + 1.4, y + 1.4); return f ? T[0] : fl ? T[4] : m < 1.6 ? T[3] : m < L * 2.2 ? (y + x < 0 ? T[3] : T[1]) : !e.sq && Math.abs(m - R * 0.2) < 1 ? T[1] : x + y * 1.3 < -R * 0.45 ? T[3] : T[2]; });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = R * (0.95 + 0.6 * easeOut(clamp(dt / 0.3, 0, 1)) * hash2(i, e.seed, 1)); enPuff(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r + 60 * dt * dt, 1 + 3 * hash2(i, e.seed, 2), T, fade, i); }
  },
  // The Dealer: a hand of cards fans open behind them, faces out, and is thrown up into the air
  enCards(q, e, u, dt) {
    const T = e.T, n = e.n || 7, go = Math.max(0, dt - 0.17), fade = bxFade(u, 0.66), W = e.R * 0.21, H = e.R * 0.31;
    for (let i = 0; i < n; i++) {
      const m = n > 1 ? i / (n - 1) * 2 - 1 : 0, g = bxPop(dt - 0.012 * i, 0.09), a = m * 1.12 * Math.min(1, g), r = e.R * 0.82 * g, v = 90 + 90 * hash2(i, e.seed, 1), X = e.x + Math.sin(a) * r + (m * 60 + 30 * e.dir) * go, Y = e.y + e.R * 0.24 - Math.cos(a) * r - v * go + 210 * go * go, tn = a + go * (hash2(i, e.seed, 2) - 0.5) * 11, fl = Math.cos(go * (6 + 7 * hash2(i, e.seed, 3))), red = (i + e.seed) % 2, suit = (i + e.seed) % 4, back = fl < 0, wf = Math.max(0.12, Math.abs(fl)); if (g <= 0) continue;
      enFill(q, X, Y, W, H, tn, (x, y, PX, PY) => {
        const lx = x / wf, ax = Math.abs(lx), ay = Math.abs(y); if (ax > W || ay > H || ax + ay > W + H - 2 || !bxKeep(PX, PY, fade, e.seed + i)) return null;
        if (ax > W - 1.2 || ay > H - 1.2) return '#2a1a18'; if (back) return (Math.round(lx + y) & 3) === 0 || (Math.round(lx - y) & 3) === 0 ? T[3] : T[1];
        const s = W * 0.52, sx = lx / s, sy = y / s, pip = suit === 0 ? Math.abs(sx) * 1.2 + Math.abs(sy) < 1 : suit === 1 ? (sx * sx + (sy + 0.1) ** 2 - 0.55) ** 3 + sx * sx * (sy + 0.1) ** 3 * 1.4 < 0 : suit === 2 ? (sx * sx + (0.1 - sy) ** 2 - 0.5) ** 3 + sx * sx * (0.1 - sy) ** 3 * 1.4 < 0 && sy < 0.6 || (Math.abs(sx) < 0.16 && sy > 0 && sy < 1) : Math.hypot(sx, sy + 0.45) < 0.42 || Math.hypot(Math.abs(sx) - 0.42, sy - 0.2) < 0.4 || (Math.abs(sx) < 0.15 && sy > 0 && sy < 1);
        if (pip) return red ? '#b02232' : '#241c2c'; return x < 0 ? '#d8cba8' : '#b8a884';
      });
    }
    bxChips(q, e.x, e.y, -Math.PI / 2, 2.6, 10, e.R * 0.4, e.R, go, 0.4, T, e.seed + 7);
  },
  // Dice: a pair of them, big, tumbling over behind them and coming up on their numbers
  enDice(q, e, u, dt) {
    const T = e.T, fade = bxFade(u, 0.66), PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    [-1, 1].forEach((s, i) => { const k = clamp(dt / 0.3, 0, 1), S = e.R * 0.36 * bxPop(dt, 0.08), x = e.x + s * e.R * (0.46 + 0.2 * easeOut(k)), y = e.y - e.R * 0.3 - e.R * 0.55 * Math.sin(Math.PI * k) * (1 - 0.3 * i) + (k >= 1 ? 40 * Math.max(0, dt - 0.4) ** 2 : 0), rot = (1 - easeOut(k)) * 7 * s + 0.16 * s, face = k < 0.9 ? 1 + Math.floor(hash2(Math.floor(dt * 18), i, e.seed) * 6) : 1 + Math.floor(hash2(i, e.seed, 9) * 6);
      enFill(q, x, y, S, S, rot, (lx, ly, X, Y) => { const ax = Math.abs(lx), ay = Math.abs(ly); if (ax > S || ay > S || ax + ay > S * 1.75 || !bxKeep(X, Y, fade, e.seed)) return null; for (const [a, b] of PIP[face]) if (Math.hypot(lx - a * S * 0.5, ly - b * S * 0.5) < S * 0.19) return '#7a1420'; return ax > S - 1.3 || ay > S - 1.3 ? (lx + ly < 0 ? '#fff6e0' : '#6e5e4c') : lx + ly * 1.3 < -S * 0.3 ? '#dccfb0' : lx + ly < S * 0.9 ? '#c0b08c' : '#94845f'; }); });
    bxChips(q, e.x, e.y, -Math.PI / 2, 3, 12, 8, e.R * 1.1, dt - 0.03, 0.4, T, e.seed + 2);
  },
  // Hooves: the shoe itself, stamped on the air, nail holes and all, hot from the blow
  enShoe(q, e, u, dt) {
    const T = e.T, R = e.R * bxPop(dt, 0.07), fade = bxFade(u, 0.52), turn = (e.a || 0) * e.dir, go = Math.max(0, dt - 0.16), sp = 14 * (1 - Math.exp(-go * 5));
    enFill(q, e.x, e.y, R * 1.05, R * 1.15, turn, (x, y, X, Y) => {
      if (!bxKeep(X, Y, fade, e.seed)) return null; const s = x < 0 ? -1 : 1, lx = x - s * sp * 0.6; if (lx * s < 0) return null; const a = Math.atan2(y * 0.88, lx), r = Math.hypot(lx, y * 0.88), th = Math.abs(Math.atan2(lx, -y)), wide = 0.26 * (1 - 0.32 * th / 2.6), mid = 0.8 - 0.09 * (th / 2.6) ** 3; if (th > 2.55) return null; const d = Math.abs(r / R - mid); if (d > wide / 1.6) return null;
      const nail = Math.abs((th * 2.1) % 1 - 0.5) < 0.16 && th > 0.35 && th < 2.3; if (nail && d < 0.045) return T[0]; if (d < 0.028 && th < 2.35 && th > 0.25) return T[1]; return d > wide / 1.6 - 1.6 / R ? T[4] : r / R > mid ? (y < 0 ? T[3] : T[2]) : hash2(X, Y, 3) < 0.12 ? T[3] : T[2]; });
    bxChips(q, e.x, e.y, 0, 6.28, 18, R * 0.7, e.R, dt - 0.03, 0.42, T, e.seed + 1, 90);
  },
  // Gold: it goes up out of them like a fountain, every coin turning, and rains
  enCoins(q, e, u, dt) {
    const T = e.T, n = e.n || 26, fade = bxFade(u, 0.8), g = bxPop(dt, 0.08);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 * 2 - 1) * 1.25; bxShard(q, e.x + Math.cos(a) * 5, e.y + Math.sin(a) * 5, a, e.R * (i % 2 ? 0.7 : 1.05) * g, e.R * 0.055, T, bxFade(u, 0.28), e.seed + i); }
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (hash2(i, e.seed, 1) * 2 - 1) * 1.15, v = e.R * (3.4 + 3 * hash2(i, e.seed, 2)), x = Math.round(e.x + Math.cos(a) * v * dt * (1 - 0.3 * dt)), y = Math.round(e.y + Math.sin(a) * v * dt + e.R * 6.4 * dt * dt), r = 2 + Math.round(2.6 * hash2(i, e.seed, 3)), sq = Math.cos(dt * (10 + 12 * hash2(i, e.seed, 4)) + i), w = Math.max(0.6, r * Math.abs(sq)); if (y > e.fy + 3) continue;
      for (let j = -r; j <= r; j++) for (let b = -Math.ceil(w); b <= w; b++) { const d = Math.hypot(b / w, j / r); if (d > 1.06 || !bxKeep(x + b, y + j, fade, i)) continue; fxPx(q, x + b, y + j, d > 0.8 ? (b + j < 0 ? T[4] : T[1]) : Math.abs(sq) > 0.86 && Math.abs(b) < 1 && Math.abs(j) < r * 0.5 ? T[1] : sq > 0 ? T[3] : T[2]); }
    }
  },
  // The Giant's Hands: the print of one, palm and five fingers, pressed into the air as into clay. shut: the fingers close
  enHand(q, e, u, dt) {
    const T = e.T, g = bxPop(dt, 0.07), R = e.R * g, fade = bxFade(u, 0.55), F = [[-1.32, 0.62, 0.13], [-0.52, 0.98, 0.135], [-0.12, 1.12, 0.145], [0.27, 1.04, 0.135], [0.66, 0.82, 0.115]], S = [], s = e.dir;
    S.push([0, 0.3, 0.02, -0.12, 0.42]); S.push([-0.12, 0.42, 0.12, 0.46, 0.3]);
    F.forEach(([a, l, w], i) => { const b = a, l2 = l, x0 = Math.sin(b) * 0.36, y0 = -Math.cos(b) * 0.3 + 0.05, x1 = Math.sin(b) * l2 * 0.7, y1 = -Math.cos(b) * l2 * 0.7 + 0.05, c = b; S.push([x0, y0, x1, y1, w]); S.push([x1, y1, x1 + Math.sin(c) * l2 * 0.36, y1 - Math.cos(c) * l2 * 0.36, w * 0.9]); });
    const N = Math.ceil(e.R * 1.32), key = Math.round(e.R), Z = enHandMaps, C = 2 * N + 1; let D = Z[key];          // (how far each pixel is from its edge, worked out once for each size)
    if (!D) { D = Z[key] = new Float32Array(C * C).fill(9); for (const [ax, ay, bx, by, w] of S) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy || 1, r = w + 0.01, lim = v => clamp(Math.round(v * e.R) + N, 0, C - 1); for (let j = lim(Math.min(ay, by) - r); j <= lim(Math.max(ay, by) + r); j++) for (let i = lim(Math.min(ax, bx) - r); i <= lim(Math.max(ax, bx) + r); i++) { const x = (i - N) / e.R, y = (j - N) / e.R, k = clamp(((x - ax) * vx + (y - ay) * vy) / l, 0, 1), d = Math.hypot(x - ax - vx * k, y - ay - vy * k) - w; if (d < D[j * C + i]) D[j * C + i] = d; } } }
    const dist = (x, y) => { const i = Math.round(x * e.R) + N, j = Math.round(y * e.R) + N; return i < 0 || j < 0 || i >= C || j >= C ? 9 : D[j * C + i]; };
    enFill(q, e.x, e.y + R * 0.1, R * 1.25, R * 1.3, (e.a || 0) * s, (x, y, X, Y) => { const lx = x / R * s, ly = y / R, d = dist(lx, ly); if (d > 0 || !bxKeep(X, Y, fade, e.seed)) return null; const m = -d * R, wr = Math.abs(((lx * 3 + ly * 5 + 0.5 * Math.sin(lx * 9)) % 1 + 1) % 1 - 0.5); return m < 1.5 ? T[4] : m < 3.4 ? T[3] : wr < 0.09 ? T[0] : hash2(X >> 1, Y >> 1, e.seed) < 0.12 ? T[3] : m < 8 ? T[2] : T[1]; });
    for (let i = 0; i < 9; i++) { const a = hash2(i, e.seed, 1) * TAU, d = e.R * (0.9 + 1.0 * easeOut(clamp(dt / 0.4, 0, 1)) * hash2(i, e.seed, 2)); enRock(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8 + 90 * dt * dt, 1.5 + 3 * hash2(i, e.seed, 3), dt * 8 + i, T, fade, i); }
  },
  // The Black Sun: an eclipse. A disc of black slides over the light behind them and its fire stands out all round it
  enEclipse(q, e, u, dt, t) {
    const T = e.T, g = bxPop(dt, 0.1), R = Math.round(e.R * 0.68 * g), die = 1 - smooth((u - 0.45) / 0.55), segs = [], n = 14; if (R < 3) return;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.35 * dt * e.dir, l = R * (0.3 + 0.5 * hash2(i, e.seed, 1) * (0.7 + 0.3 * Math.sin(dt * 13 + i * 2))) * die, c = Math.cos(a), s = Math.sin(a), b = a + 0.5 * e.dir; segs.push([e.x + c * R * 0.96, e.y + s * R * 0.96, R * 0.17 * (0.4 + 0.6 * die), e.x + c * R + Math.cos(b) * l, e.y + s * R + Math.sin(b) * l, 1.3, 0.92 * die]); const a2 = a + TAU / n; segs.push([e.x + c * R, e.y + s * R, R * 0.13, e.x + Math.cos(a2) * R, e.y + Math.sin(a2) * R, R * 0.13, 0.85 * die]); }
    if (die > 0.03) bxBlaze(q, segs, e.x - R * 2, e.y - R * 2.1, R * 4, R * 4, 6, t, e.seed, { wisp: 0.4, minCool: 0.5 });
    const fade = bxFade(u, 0.62), off = -R * 1.5 * (1 - easeOut(clamp(dt / 0.13, 0, 1))) * e.dir; enFill(q, e.x + off, e.y, R, R, 0, (x, y, X, Y) => { const r = Math.hypot(x, y); if (r > R || !bxKeep(X, Y, fade, e.seed)) return null; return R - r < 1.2 ? T[3] : R - r < 2.6 ? T[1] : hash2(X >> 1, Y >> 1, 5) < 0.06 ? T[1] : '#0a0406'; });
  },
  // The Storm Drummer: the mark painted on his drums, three commas chasing each other. Each beat lights one and turns the wheel
  enTomoe(q, e, u, dt, t) {
    const T = e.T, n = enCount(e, t), last = e.hits[Math.max(0, n - 1)], d = t - last, R = e.R * bxPop(dt, 0.08) * (1 + 0.1 * Math.exp(-d * 9) * Math.cos(d * 46)), done = e.end && t >= e.end ? t - e.end : 0, fade = done ? clamp((done - 0.14) / 0.36, 0, 1) : 0, rot = e.dir * ((n - 1 + easeOut(clamp(d / 0.16, 0, 1))) * TAU / 3 + 1.6 * done); if (fade >= 1 || R < 4) return;
    enFill(q, e.x, e.y, R, R, 0, (x, y, X, Y) => {
      const r = Math.hypot(x, y) / R; if (r > 1 || !bxKeep(X, Y, fade, e.seed)) return null; if (r > 0.93) return T[4]; if (r > 0.86) return T[1];
      for (let i = 0; i < 3; i++) { const a = rot + i * TAU / 3, hx = Math.cos(a) * 0.36, hy = Math.sin(a) * 0.36, h = Math.hypot(x / R - hx, y / R - hy), lit = i < n % 3 || n >= 3; if (h < 0.235) return h > 0.19 ? T[4] : lit ? T[3] : T[2]; let b = (Math.atan2(y, x) - a) * -e.dir; b = ((b % TAU) + TAU) % TAU; if (b < 2.5) { const mid = 0.42 + 0.33 * Math.min(1, b / 1.7), w = 0.17 * (1 - b / 2.5); if (Math.abs(r - mid) < w) return Math.abs(r - mid) > w - 1.4 / R ? T[4] : lit ? T[3] : T[2]; } }
      return null; });
    for (let k = 0; k < 2; k++) { const p = (d - 0.04 * k) / 0.34; if (p > 0 && p < 1 && !fade) { const rr = R * (1.05 + 0.28 * easeOut(p)), m = Math.ceil(rr * 6.3); for (let s = 0; s < m; s++) if ((s * 12 / m | 0) % 2 === k && hash2(s >> 2, k, e.seed) > p) { const a = s / m * TAU; fxPx(q, Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr), T[3]); } } }
  },
  // The Storm Dancer: a folding fan is snapped open behind them, waves painted across it, and shut again
  enFan(q, e, u, dt) {
    const T = e.T, open = (dt < 0.1 ? 1.06 * easeOut(dt / 0.1) : 1) * (1 - 0.75 * smooth((u - 0.55) / 0.45)), fade = bxFade(u, 0.66), R = e.R * 1.35, A = 1.2 * open, tilt = (e.a || 0) * e.dir - (1 - open) * 0.5 * e.dir, py = e.y + e.R * 0.5, ribs = 9;
    enFill(q, e.x, py, R, R, 0, (x, y, X, Y) => { const r = Math.hypot(x, y); if (r > R || r < R * 0.1) return null; let a = Math.atan2(x, -y) - tilt; if (Math.abs(a) > A || !bxKeep(X, Y, fade, e.seed)) return null; const k = (a / A + 1) / 2 * ribs, f = Math.abs(k - Math.round(k)), rib = f * A * 2 / ribs * r < 0.9, v = r / R;
      if (v < 0.42) return rib ? T[3] : null; if (v > 0.965 - 0.03 * Math.abs(Math.sin(k * Math.PI))) return v > 0.985 ? null : T[4]; if (rib) return T[1]; const wv = Math.sin(k * Math.PI * 2 + v * 3) * 0.05, b = ((v + wv) * 7) % 1; return v > 0.86 ? T[3] : b < 0.2 ? T[4] : Math.floor(k) % 2 ? T[2] : b < 0.55 ? T[2] : T[1]; });
    bxChips(q, e.x, e.y - e.R * 0.4, -Math.PI / 2 + tilt, 2.4, 14, e.R * 0.5, e.R * 1.1, dt - 0.05, 0.4, T, e.seed + 4, 0);
  },
  // The White Stag: its antlers, frost on every point, spread behind them as it throws its head
  enAntlers(q, e, u, dt) {
    const T = e.T, fade = bxFade(u, 0.56), lift = 12 * smooth(u), R = e.R * (0.9 + 0.1 * bxPop(dt, 0.08)), tilt = (e.a || 0) * e.dir;
    const grow = (x, y, a, l, w, t0, bend, depth) => { const g = easeOut(clamp((dt - t0) / 0.07, 0, 1)); if (g <= 0) return; const pts = [], m = 7; let X = x, Y = y, b = a; for (let i = 0; i <= m; i++) { if (i / m > g + 0.01) break; pts.push([X, Y, Math.max(0.4, w * (1 - 0.72 * i / m))]); b = a + bend * i / m; X += Math.cos(b) * l / m; Y += Math.sin(b) * l / m; } if (pts.length > 1) bxStroke(q, pts, T, fade, e.seed + depth, 0.6); return pts; };
    for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * 0.95 + tilt, P = grow(e.x + s * 3, e.y + e.R * 0.12 - lift, a, R * 1.35, R * 0.085, 0, -s * 1.25, s + 2); if (!P) continue; for (const [i, off, l] of [[1, -1.35, 0.42], [3, 0.85, 0.5], [4, -0.75, 0.36], [5, 0.95, 0.42], [6, 0.6, 0.3]]) if (P[i]) { const b = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); const tip = grow(P[i][0], P[i][1], b + s * off, R * l, R * 0.055, 0.02 * i, -s * 0.5, i + 5); if (tip && tip.length > 7 && u < 0.7) pfSpark(q, tip[7][0], tip[7][1], 1, 2, T); } }
    bxChips(q, e.x, e.y - e.R * 0.4, -Math.PI / 2, 3, 14, e.R * 0.5, e.R, dt - 0.08, 0.5, T, e.seed + 6, 20);
  },
  // The Anchor Man: the anchor comes down behind them and the floor gives
  enAnchor(q, e, u, dt) {
    const T = e.T, fade = bxFade(u, 0.6), fall = 30 * (1 - clamp(dt / 0.05, 0, 1)), jolt = 2.5 * Math.sin(dt * 50) * Math.exp(-dt * 14), R = e.R, X = e.x + jolt, Y = e.fy + 2 - fall, S = (p, l = 0.5) => bxStroke(q, p.map(([x, y, w]) => [X + x * R, Y + y * R, w * R]), T, fade, e.seed, l);
    for (const s of [-1, 1]) { S([[0, -0.1, 0.1], [s * 0.36, -0.17, 0.1], [s * 0.68, -0.42, 0.085], [s * 0.82, -0.72, 0.05]]); S([[s * 1.0, -0.62, 0.02], [s * 0.86, -0.7, 0.11], [s * 0.8, -1.0, 0.01]]); S([[s * 0.86, -0.66, 0.1], [s * 0.6, -0.62, 0.02]]); }
    S([[0, -0.04, 0.1], [0, -1.42, 0.075]]); S([[-0.4, -1.2, 0.05], [0, -1.2, 0.07], [0.4, -1.2, 0.05]]); { const P = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU; P.push([Math.cos(a) * 0.15, -1.6 + Math.sin(a) * 0.17, 0.045]); } S(P); }
    for (let i = 0; i < 10; i++) { const m = i / 4.5 - 1, y = e.fy - 3 - 170 * (0.5 + 0.6 * hash2(i, e.seed, 1)) * Math.max(0, dt - 0.04) + 380 * dt * dt; if (y < e.fy + 3) enRock(q, e.x + m * R * (0.7 + 1.6 * dt), y, 2 + 3 * hash2(i, e.seed, 2), dt * 8 + i, EN.earth, fade, i); }
  },
  // The Ink Master: one round stroke of the brush, loaded where it starts and running dry before it closes
  enEnso(q, e, u, dt) {
    const T = e.T, g = easeOut(clamp(dt / 0.16, 0, 1)), fade = bxFade(u, 0.58), R = e.R, N = Math.ceil(R * 12), a0 = e.a == null ? 2.1 : e.a;
    for (let i = 0; i < N * 0.93; i++) { const k = i / (N * 0.93); if (k > g) break; const a = a0 + e.dir * k * TAU * 0.93, w = R * 0.27 * (0.62 + 0.38 * Math.sin(k * 5 + 0.6)) * (1 - 0.35 * k), rr = R * (0.98 - 0.05 * Math.sin(k * 3.1)), m = Math.ceil(w * 1.3); for (let j = 0; j <= m; j++) { const f = j / m, dry = hash2(Math.floor(f * 11), Math.floor(k * 3), e.seed) < (k - 0.42) * 1.5, X = Math.round(e.x + Math.cos(a) * (rr - f * w)), Y = Math.round(e.y + Math.sin(a) * (rr - f * w) * 0.95); if (dry || !bxKeep(X, Y, fade, e.seed)) continue; fxPx(q, X, Y, f < 0.09 ? T[4] : f > 0.92 ? T[3] : f < 0.2 && k < 0.6 ? T[2] : hash2(Math.floor(f * 9), 3, e.seed) < 0.3 ? T[2] : T[1]); } }
    for (let i = 0; i < 14; i++) { const a = a0 + e.dir * hash2(i, e.seed, 1) * 5, r = R * (1.05 + 0.5 * hash2(i, e.seed, 2) * easeOut(clamp(dt / 0.25, 0, 1))), z = 1 + 2 * hash2(i, e.seed, 3); if (dt < 0.05) continue; enFill(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r + 40 * dt * dt, z, z, 0, (x, y, X, Y) => (x * x + y * y > z * z || !bxKeep(X, Y, fade, i) ? null : x + y < -z * 0.4 ? T[3] : T[1])); }
  },
});

// ---- which of the bosses' moves opens which (js/foeboost.js says how these are read)
Object.assign(FOE_TONES, {
  shellbeast: EN.brine, hunter: EN.storm, hunterNest: EN.dusk, bearer: EN.frost, roof: EN.moss, sable: EN.void, inkmaster: EN.ink, sixshot: EN.gun, outrider: EN.earth, outhorse: EN.earth, collector: EN.bronze,
  juggler: ['#280810', '#6a1430', '#c02c50', '#ff7c88', '#ffe4dc'], magistrate: EN.blood, dealer: EN.jade, drummer: EN.sun, handR: EN.bronze, handL: EN.bronze, blackSun: EN.sun, tamer: EN.coal, drake: EN.coal, ashmother: EN.coal, cloudeel: EN.storm, thknight: EN.storm, hoard: EN.gold, lancer: EN.rust,
});
// (plan 72, the Juggler) what they throw is picked as they go, so the shape goes with the thing and not the move. All kept small.
{
  const JG_SH = { ball: ['enCrack', { R: 34 }], knife: ['enPierce', { R: 38, T: EN.mist }], knives: ['enPierce', { R: 42, T: EN.mist }], torch: ['enFire', { R: 38, T: EN.coal }], plate: ['enCut', { R: 36, T: EN.sea }], feather: ['enPlume', { R: 30, T: EN.bone }], iron: ['enSlab', { R: 44 }], chair: ['enCrack', { R: 38, T: EN.earth }], brolly: ['enWhorl', { R: 34 }], trunk: ['enSlab', { R: 48 }], ladder: ['enSlab', { R: 44 }], wheel: ['enWhorl', { R: 36 }], heel: ['enPierce', { R: 38 }],
    box: ['enPierce', { R: 48 }], rally: ['enCrack', { R: 34 }], sweep: ['enCut', { R: 34, a: 0.1 }], hkick: ['enCut', { R: 42, a: -0.9 }], heads: ['enSlab', { R: 28 }], bounce: ['enSlab', { R: 50 }] };          // (jgUlt's last one has the ring's own floor: juFloor)
  for (const id of ['jgOpen', 'jgTop', 'jgOver', 'jgKnife', 'jgWheel', 'jgLadder', 'jgBox', 'jgRally', 'jgHold', 'jgHeads', 'jgBounce', 'jgUlt']) FOE_SHAPES[id] = (V, o) => { const S = JG_SH[o.b.def.jg]; if (S) o.put(S[0], S[1]); };
}
// (plan 72, the Climber) spring green, and small: the pack is the big shape in these
{
  FOE_TONES.climber = ['#0c2810', '#1c5c2c', '#3c9c30', '#8cec4c', '#eaffd0'];
  const CL_SH = { low: ['enCut', { R: 34, a: 0.05 }], high: ['enCut', { R: 38, a: -0.3 }], round: ['enCut', { R: 42, a: 0.15 }], strap: ['enSlab', { R: 48 }], back: ['enSlab', { R: 40 }], hand: ['enCrack', { R: 28 }], kick: ['enPierce', { R: 38 }], pack: ['enSlab', { R: 46 }], boots: ['enSlab', { R: 34 }],
    uRock: ['enCrack', { R: 34 }], uShin: ['enCut', { R: 38, a: 0.05 }], uBlown: ['enSlab', { R: 42 }], uBoots: ['enPierce', { R: 40 }], uChop: ['enSlab', { R: 50 }], uCut: ['enCut', { R: 56, a: 0.05 }],
    bomb: ['enWhorl', { R: 36 }], fkick: ['enPierce', { R: 38 }], fpass: ['enCut', { R: 38, a: 0.05 }], fheel: ['enCut', { R: 40, a: -0.7 }], fslide: ['enCut', { R: 36, a: 0.1 }], lap: ['enCut', { R: 32, a: 0.2 }], brake: ['enCut', { R: 42, a: -0.15 }], over: ['enCut', { R: 46, a: 1.2 }], under: ['enSlab', { R: 44 }] };
  for (const id of ['clWalk', 'clStrap', 'clBack', 'clLeap', 'clCarry', 'clBomb', 'clFeet', 'clRound', 'clOver', 'clUlt']) FOE_SHAPES[id] = (V, o) => { const S = CL_SH[o.b.def.cl]; if (S) o.put(S[0], S[1]); };
}
Object.assign(FOE_SHAPES, {
  // the Shell Beast
  sbShear: ['enCut', { R: 54, w: 0.42 }], sbSnap: [['enCrack', { R: 46 }], ['enCrack', { R: 46 }], ['enWhorl', { R: 36 }]], sbDeep: ['enSplash', { R: 48 }], sbDeep2: ['enSplash', { R: 48 }], sbBrine: ['enWhorl', { R: 34 }], sbPounce: ['enWhorl', { R: 38 }], sbTideFall: [['enSplash', { R: 46 }], ['enSplash', { R: 46 }], ['enWhorl', { R: 42 }]], sbPound: ['enSlab', { R: 50 }],
  // the Nest's dragon
  huRake: ['enClaw', { R: 50 }], huStorm: ['enBolt', { R: 50 }], huSky: ['enBolt', { R: 64, n: 9 }], huEnter: ['enWings', { R: 42, skin: true, dy: -8 }], huLash: ['enCut', { R: 50 }], huSnatch: ['enClaw', { R: 52, n: 3, bend: 0.5 }], huLet: ['enSlab', { R: 54, T: EN.stone }], huFeint: ['enWings', { R: 40, skin: true, dy: -8 }],
  hnPounce: ['enClaw', { R: 54, n: 5 }], hnTail: ['enSlab', { R: 52, T: EN.stone }], hnToss: ['enCrack', { R: 52, T: EN.earth }], hnWing: ['enWings', { R: 42, skin: true, dy: -8 }],
  // the Frozen Bearer
  fbThree: ['enFlake', { R: 46 }], fbThreeF: ['enFire', { R: 48, n: 6 }], fbRise: ['enFlake', { R: 46 }], fbCharge: ['enIce', { R: 58 }], fbEmber: ['enFire', { R: 42, n: 5 }], fbSkate: ['enCut', { R: 50, a: 0.1 }], fbStorm: ['enFlake', { R: 50 }], fbBerg: ['enIce', { R: 48 }],
  // the one on the roof
  rfRain: ['enBlot', { R: 38 }], rfLob: ['enBlot', { R: 50 }], rfSnatch: ['enClaw', { R: 50, n: 3, bend: 0.5 }], rfSweep: ['enCut', { R: 52, w: 0.42, a: 0.15 }], rfFall: ['enSlab', { R: 50, T: EN.stone }], rfVault: ['enClaw', { R: 52, a: -1.1 }],
  // Sable: time stops, turns back, runs on; and weight
  saFang: ['enClaw', { R: 48, n: 2, bend: 0.4 }], saFang2: ['enClaw', { R: 48, n: 2, bend: 0.4 }], saReturn: ['enPierce', { R: 52 }], saSpear: ['enPierce', { R: 48 }], saStop: ['enClock', { R: 43 }], saRewind: ['enClock', { R: 43 }], saDelay: ['enClock', { R: 43 }], saPend: ['enClock', { R: 43 }], saCrush: ['enSlab', { R: 54, own: true }], saWell: ['enBlot', { R: 44 }], saWorld: ['enCrack', { R: 54 }],
  // the Ink Master
  ikBroad: ['enEnso', { R: 48 }], ikCoat: ['enEnso', { R: 48, a: 0.4 }], ikTiger: ['enClaw', { R: 54, n: 5 }], ikCrane: ['enPlume', { R: 42 }], ikCarp: ['enSplash', { R: 50 }], ikRain: ['enBlot', { R: 48 }], ikSign: ['enSeal', { R: 36, sq: true, T: EN_WAX }],
  // Six-Shot
  sxOne: ['enCylinder', { R: 36, T: EN_GUNMETAL }], sxTwo: ['enCylinder', { R: 36, T: EN_GUNMETAL }], sxThree: ['enCylinder', { R: 36, T: EN_GUNMETAL }], sxBlank: ['enCylinder', { R: 36, T: EN_GUNMETAL }], sxJam: ['enCylinder', { R: 36, T: EN_GUNMETAL }], sxFan: ['enCylinder', { R: 40, T: EN_GUNMETAL }], sxShave: ['enPierce', { R: 46 }], sxTail: ['enCut', { R: 50, T: EN.blood }], sxCoins: ['enCoins', { R: 40, T: EN.gold }], sxBow: ['enCrack', { R: 50 }], sxPinch: ['enCoins', { R: 36, n: 12, T: EN.gold }], sxChange: ['enCoins', { R: 42, T: EN.gold }],
  // the Outrider and the horse
  ouPass: ['enCut', { R: 54, a: 0.1, w: 0.4, T: BX_STEEL }], ouRear: ['enShoe', { R: 48 }], ouRing: ['enGust', { R: 48 }], ouHeels: ['enShoe', { R: 50 }], ouDraw: ['enCut', { R: 52, T: BX_STEEL }], ouRope: ['enChain', { R: 48, mk: 'rope', T: EN.earth }], ouLong: [['enShoe', { R: 46 }], ['enShoe', { R: 46 }], ['enShoe', { R: 46 }], ['enShoe', { R: 46 }], ['enCut', { R: 60, a: 0.1, w: 0.44, T: BX_STEEL }]], ouVault: ['enSlab', { R: 50 }], ohKick: ['enShoe', { R: 54 }], ohTrample: ['enShoe', { R: 46 }],
  // the Collector
  cqFirst: ['enCut', { R: 48 }], cqSecond: ['enPierce', { R: 48 }], cqLast: [['enCut', { R: 48 }], ['enCut', { R: 48, a: 0.6, flip: true }], ['enPierce', { R: 48 }], ['enSlab', { R: 52, T: EN.stone }]], cqGlide: ['enCut', { R: 50, a: 0.1, T: EN.rose }], cqAnswer: ['enCrack', { R: 52 }], cqFirew: ['enCrack', { R: 50, T: EN.earth }],
  // the Magistrate
  mjSentence: ['enSeal', { R: 38, T: EN_WAX }], mjOrder: ['enCrack', { R: 56, T: EN.bronze }], mjCross: ['enCrack', { R: 48, T: EN.stone }], mjCharges: ['enSeal', { R: 34, T: EN_WAX }], mjDock: ['enChain', { R: 48, T: EN.bronze }], mjRuling: [['enCrack', { R: 48, T: EN.stone }], ['enCrack', { R: 48, T: EN.stone }], ['enCrack', { R: 50, T: EN.stone }], ['enSeal', { R: 42, T: EN_WAX }]],
  // the Dealer
  dlDeal: ['enCards', { R: 44, n: 5 }], dlCut: ['enCards', { R: 48, n: 7 }], dlBones: ['enDice', { R: 44 }], dlPalm: ['enCrack', { R: 50, T: EN.gold }], dlShow: ['enCards', { R: 54, n: 7 }], dlHouse: ['enCards', { R: 50, n: 9 }],
  // the Storm Drummer
  thdTap: ['enTomoe', { R: 42 }], thdClap: ['enTomoe', { R: 46 }], thdRoll: ['enTomoe', { R: 42 }], thdDive: ['enTomoe', { R: 46 }],
  // the Giant's Hands
  hndFlick: ['enPierce', { R: 56 }], hndDrum: ['enCrack', { R: 50, T: EN.earth }], hndHammer: ['enHand', { R: 54, T: EN_PALM }], hndSweep: ['enGust', { R: 54, T: EN_PALM }], hndPinch: ['enCrack', { R: 52, T: EN_PALM }], hndWalk: ['enSlab', { R: 48, T: EN.earth }], hndSq1: ['enCrack', { R: 42, T: EN_PALM }], hndSq2: ['enCrack', { R: 48, T: EN_PALM }], hndSq3: ['enCrack', { R: 58, T: EN_PALM, n: 12 }], hndClap: ['enHand', { R: 54, T: EN_PALM }],
  // the wanderer: he hardly moves, and the air breaks
  nobFlick: ['enCrack', { R: 60, n: 10, T: EN_GLASS }], nobTake: ['enPierce', { R: 48, T: EN_GLASS }], nobPebble: ['enPierce', { R: 48, T: EN_GLASS }], nobStones: ['enCrack', { R: 46, T: EN_GLASS }], nobMine: ['enCrack', { R: 46, T: EN_GLASS }],
  // the Black Sun
  blkFangs: ['enEclipse', { R: 37 }], blkAnswer: ['enEclipse', { R: 42 }], blkHeart: ['enEclipse', { R: 38 }], blkCoil: ['enEclipse', { R: 40 }],
  // the third area's elites
  tmLash: ['enCut', { R: 48, w: 0.22 }], tmGoad: ['enPierce', { R: 50 }], tmDance: ['enCut', { R: 46, w: 0.22 }], dkSnap: ['enClaw', { R: 50, bend: 0.4 }], dkHammer: ['enSlab', { R: 54, T: EN.stone }], dkSlam: ['enGust', { R: 52, T: EN.ash }], dkRampage: ['enCrack', { R: 52, T: EN.stone }], dkThrash: ['enClaw', { R: 50 }], amFangs: ['enClaw', { R: 50, n: 3, bend: 0.4 }], amRing: ['enClaw', { R: 48 }],
  ceWhip: ['enCut', { R: 50 }], ceLash: ['enCut', { R: 46, w: 0.22 }], ceCoil: ['enBolt', { R: 50 }], tnSweep: ['enCut', { R: 54, w: 0.42, a: 0.1, T: EN.stone }], tnGrip: ['enBolt', { R: 52 }], tnRust: ['enCloud', { R: 46, T: ['#1c0e0a', '#4e2616', '#8c4a24', '#b06a34', '#e8b880'] }],
  hkToss: ['enCoins', { R: 38 }], hkBlades: ['enPierce', { R: 48, a: 1.1, T: BX_STEEL }], hkCall: ['enPierce', { R: 48, T: BX_STEEL }], hkCrown: ['enCoins', { R: 48 }], hkRoll: ['enSlab', { R: 54 }], hkGrasp: ['enClaw', { R: 50, bend: 0.4 }], lcJump: ['enPierce', { R: 58, a: 1.35 }], lcDouble: ['enPierce', { R: 54, a: 1.35 }], lcWheel: ['enCut', { R: 50 }], lcToss: ['enPierce', { R: 54, a: -1.2 }], lcPin: ['enPierce', { R: 54, a: 1.1 }],
});

// these shapes are drawn through the block of pixels (EnPaint, js/foeboost.js); not lightning and fire, which are partly see-through
for (const k in FX_KINDS) if (/^en[A-Z]/.test(k) && !['enBolt', 'enFire', 'enFlare'].includes(k)) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);
