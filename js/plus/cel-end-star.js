'use strict';
// HOLD ON TIGHT (Celestia, level 33; 2026-12-29, docs/plan/91-every-move-again-celestia.md): SHE HOOKS HER CROOK ON A STAR AND SWINGS THROUGH THEM, HIGHER EVERY TIME.
// It gets dark. A star is let down on a thread, right over them, and swings, and it rings every time it goes by: that's the call. It comes over to her side, she runs, jumps, and hooks it. Now she's what goes by, and each note is a
// kick with both feet, at the bottom of the swing. Where she's been, the night is left hanging for a moment. After the third she lets go at the top, turns over, and comes down on them. All Clean: the thread goes, and so does the star.
if (typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && typeof View !== 'undefined' && MOVES.holdOnTight) {
  const s01 = CeL.s01, out = CeL.out, GOLD = [255, 210, 130], N2 = ['#070a24', '#101a44', '#1e2f6c', '#38509a', '#6f8ccc', '#c6dafa', '#ffffff'], DEG = 180 / Math.PI;
  const HA = { drop: 0, lean: 0, rHx: 2, rHy: -34, rEx: -1, rEy: -27, lHx: 2, lHy: -29, lEx: 4, lEy: -23, wa: -90 };          // (hanging from the crook: every one of these the same, so that the hook stays on the star)
  CeM.P({
    ceRnA: { from: 'ready', ff: 10, fb: -9, fby: 4, drop: 3, lean: 5, tip: 4, wa: -60 }, ceRnB: { from: 'ready', ff: 1, ffy: 6, fb: 2, drop: 0, lean: 5, tip: 2, wa: -64 },
    ceRch: { from: 'ready', ff: 4, fb: -7, fby: 5, ffy: 2, drop: -1, lean: 3, tip: -12, rHx: 6, rHy: -30, rEx: 3, rEy: -24, lHx: 5, lHy: -25, lEx: 5, lEy: -20, wa: -80 },
    ceHgB: Object.assign({ from: 'settle', ff: -4, ffy: 3, fb: -9, fby: 7, tip: 6 }, HA), ceHgK: Object.assign({ from: 'settle', ff: 13, ffy: 13, fb: 11, fby: 9, tip: -4 }, HA), ceHgF: Object.assign({ from: 'settle', ff: 9, ffy: 8, fb: 4, fby: 3, tip: -10 }, HA),
    ceHgT: Object.assign({ from: 'settle', ff: 7, ffy: 14, fb: 4, fby: 14, tip: 12 }, HA),
    ceTuk: { from: 'settle', ff: 5, ffy: 12, fb: 1, fby: 12, drop: 2, lean: 3, tip: 14, rHx: 8, rHy: -18, rEx: 5, rEy: -18, lHx: 7, lHy: -14, lEx: 5, lEy: -17, wa: -40 },
    ceDwn: { from: 'settle', ff: 2, fb: -2, drop: -2, lean: 0, tip: 10, rHx: 4, rHy: -33, rEx: 0, rEy: -27, lHx: -9, lHy: -28, lEx: -6, lEy: -23, wa: -78 },
    ceLnd: { from: 'settle', ff: 6, fb: -5, drop: 9, lean: 2, tip: 14, rHx: 10, rHy: -20, rEx: 6, rEy: -19, lHx: -11, lHy: -22, lEx: -6, lEy: -20, wa: -66 },
  });
  CeM.fin('holdOnTight', 1.2, { str: 0, mag: 1.5, wt: 14, wind: -0.1, keys: [[-0.5, 'settle', 0.2], [0, 'settle', 0.1]] }, { tail: [[0.8, 'settle', 0.2], [1.1, 'idle', 0.24]], end: 1.1 });

  // ---------------------------------------------------------------- the swing
  // P: what the thread hangs from, R: how long it is. B: when the star is at the bottom, and which way it's going; A: how far up it gets after each (radians)
  const PY = 2, R = 192, SR = 13, BODY = 60;
  const G = S => {
    const c = S.cache; if (c.G) return c.G; const D = S.d, X = S.tgt.x, C = CeM.call(S), a = S.at, half = (a[0] - C[2]) / 2, right = D > 0 ? AW - 20 - X : X - 20, left = D > 0 ? X - 30 : AW - 30 - X, cap = r => Math.asin(clamp(r / (R + BODY * 0.7), 0.1, 0.96));
    const B = [C[0] - (C[1] - C[0]), C[0], C[1], C[2], C[2] + half, a[0], a[1], a[2], a[2] + (a[1] - a[0])], up = Math.min(0.64, cap(right)), m = i => (S.g[i] === 0 ? 0.8 : 1), dn = Math.min(1.02, cap(left));
    const A = [0.1, 0.17, 0.24, 0.34 < up ? 0.34 : up, 0.6, Math.min(0.56, up) * m(0), dn * m(1) * m(0), up * 1.1, up * 0.6]; const hook = a[0] - half * 0.56, rel = a[2] + 0.17, H = a[3];
    return (c.G = { X, B, A, D, hook, rel, H, half });
  };
  // the angle of the thread at T (to the enemies' side: more than 0)
  const ang = (S, T) => {
    const g = G(S), B = g.B; if (T < B[0]) return 0; let i = 0; while (i < B.length - 1 && T >= B[i + 1]) i++; const sg = i % 2 ? 1 : -1;
    if (i < B.length - 1) { const w = Math.sin(Math.PI * (T - B[i]) / (B[i + 1] - B[i])); if (T > g.rel) { const k = s01((T - g.rel) / 0.3); return lerp(sg * g.A[i] * w, sg * g.A[i] * w * 0.6, k); } return sg * g.A[i] * w; }
    const d = T - B[i]; return sg * 0.2 * Math.sin(Math.PI * d / 0.6) * Math.exp(-d * 1.2);
  };
  // the star: where, how it's turned, how long the thread is just then
  const star = (S, T) => {
    const g = G(S), C = CeM.call(S), a = ang(S, T), down = out(clamp((T - C[0] + 0.62) / 0.5, 0, 1)), pull = T > g.hook && T < g.rel ? 5 * s01((T - g.hook) / 0.1) : T >= g.rel ? 5 * Math.exp(-(T - g.rel) * 7) * Math.cos((T - g.rel) * 26) : 0; let r = lerp(24, R, down) + pull;
    if (S.x) { const cut = S.x - 0.3, k = clamp((T - S.x + 0.95) / 0.5, 0, 1), r2 = lerp(r, R - 74, s01(k)); if (T >= cut) { const p0 = [g.X + Math.sin(a) * 0, PY + (R - 74)], e = clamp((T - cut) / 0.3, 0, 1), f = S.foe(), y1 = f.cy - f.h * 0.42 - 6; return { x: p0[0], y: lerp(p0[1], y1, e * e), rot: e * e * 2.4 * g.D, a: 0, r: r2, free: true, e, s: lerp(1, 1.7, e) }; } r = r2; return { x: g.X + g.D * Math.sin(a * (1 - k)) * r, y: PY + Math.cos(a * (1 - k)) * r, a: a * (1 - k), rot: Math.sin(T * 30) * 0.12 * s01((k - 0.6) / 0.4), r, s: 1 }; }
    return { x: g.X + g.D * Math.sin(a) * r, y: PY + Math.cos(a) * r, a, r, rot: 0, s: down };
  };
  // where her feet are if her crook hangs on the star: ph how she's turned (radians, on the picture), F which way she looks
  const hung = (S, T, ph, F) => { const st = star(S, T), h = healRig(HEAL_POSES.ceHgB).hook, piv = 24, hx = st.x - Math.sin(st.a) * g0(S) * -7, hy = st.y + Math.cos(st.a) * (SR - 6), lx = F * h.x, ly = h.y + piv, c = Math.cos(ph), s = Math.sin(ph); return [hx - (lx * c - ly * s), hy - (lx * s + ly * c - piv)]; };
  const g0 = S => G(S).D;
  // her way: every 60th of a second of it while she's on the star
  const way = S => {
    const c = S.cache; if (c.way) return c.way; const g = G(S), D = g.D, y1 = S.tgt.y + 1, P = [], Q = [], C = CeM.call(S), fl = v => v < 0, t0 = g.hook - 0.3, t1 = Math.max(C[2] - 0.12, t0 - 0.5), base = D < 0, J = hung(S, g.hook, 0, D), run = [lerp(S.x0, J[0], 0.72), lerp(S.y0, y1, 0.9)];
    P.push([0, S.x0, S.y0, 'lin', 0, base], [t1, S.x0, S.y0, 'lin', 0, base], [t0, run[0], run[1], 'in', 0, base]); Q.push([0, 0, 'lin', 24], [t0, 0], [g.hook, 0, 'lin']); P.push([g.hook, J[0], y1, 'rise', y1 - J[1], base]);
    let side = 1, last = 0; const F = [g.B[5], (g.B[5] + g.B[6]) / 2, (g.B[6] + g.B[7]) / 2]; for (let T = g.hook + 1 / 90; T < g.rel; T += 1 / 90) {
      side = T < F[1] ? 1 : T < F[2] ? -1 : 1; const a = ang(S, T), v = (ang(S, T + 0.01) - ang(S, T - 0.01)) / 0.02, k = s01((T - g.hook) / 0.16), ph = -D * (a + clamp(v * -0.035, -0.22, 0.22)) * k, f = D * side, p = hung(S, T, ph, f); if (side !== last && last) { P.push([T - 0.001, P[P.length - 1][1], y1, 'lin', P[P.length - 1][4], f < 0]); Q.push([T - 0.001, Q[Q.length - 1][1], 'lin'], [T - 0.0005, ph * DEG * f, 'lin']); } last = side; P.push([T, p[0], y1, 'lin', y1 - p[1], f < 0]); Q.push([T, ph * DEG * f, 'lin']);
    }
    // off it, over, and down on them
    const e = P[P.length - 1], r0 = Q[Q.length - 1][1] * D, f = S.foe(), top = clamp(f.h * 0.86 - 4 + (f.up > 6 ? f.up : 0), 26, 118), H = g.H, mid = H - 0.2, hi = Math.max(e[4] + 34, top + 74), px = g.X - D * 2; P.push([lerp(g.rel, mid, 0.62), lerp(e[1], px, 0.55), y1, 'rise', hi, base], [mid, px, y1, 'lin', hi - 5, base], [H, px, y1, 'in', top, base], [H + 0.1, px, y1, 'out', top - 6, base]); Q.push([mid, -360 * D * D, 'io'], [mid + 0.001, 0, 'cut'], [H + 0.1, 0]); void r0;
    const bk = H + 0.1, hm = H + 0.62; P.push([hm, S.x0, S.y0, 'arc56', 0, base]); Q.push([bk + 0.02, 0], [hm - 0.04, -360, 'io'], [hm - 0.03, 0, 'cut']); return (c.way = { P, Q, run, t0, t1, bk, hm });
  };
  const act = S => {
    const g = G(S), w = way(S), a = S.at, A = [[0.2, 'ready', 0.2], [CeM.call(S)[0] - 0.1, 'ceRch', 0.3], [w.t1 - 0.02, 'settle', 0.16]]; for (let t = w.t1 + 0.04, i = 0; t < w.t0 - 0.03; t += 0.1, i++) A.push([t, i % 2 ? 'ceRnB' : 'ceRnA', 0.07]); A.push([w.t0, 'ceRnA', 0.05], [g.hook - 0.04, 'ceRch', 0.16], [g.hook + 0.03, 'ceHgB', 0.05]);
    for (let i = 0; i < 3; i++) { const miss = S.g[i] === 0, prev = i ? a[i - 1] : g.hook, turn = (prev + a[i]) / 2; A.push([Math.max(turn, a[i] - 0.22), 'ceHgB', 0.12], [a[i] - 0.02, miss ? 'ceHgT' : 'ceHgK', 0.08, 'in'], [a[i] + 0.12, miss ? 'ceHgT' : 'ceHgF', 0.1, 'out']); }
    A.push([g.rel + 0.02, 'ceHgF', 0.04], [g.rel + 0.14, 'ceTuk', 0.1], [g.H - 0.22, 'ceTuk', 0.05], [g.H - 0.12, 'ceDwn', 0.09], [g.H, 'ceDwn', 0.03], [g.H + 0.05, 'ceLnd', 0.05], [g.H + 0.2, 'ceTuk', 0.1], [w.hm - 0.1, 'ceTuk', 0.05], [w.hm, 'ceLnd', 0.06], [w.hm + 0.24, 'settle', 0.2], ...(S.x ? [[S.x - 0.4, 'ceRch', 0.2], [S.x - 0.02, 'ceRch', 0.1], [S.x + 0.06, 'ceLnd', 0.08], [S.x + 0.5, 'settle', 0.3]] : [])); return A.sort((p, q) => p[0] - q[0]);
  };

  // ---------------------------------------------------------------- what's drawn
  // the star itself: five points, each with a light side and a dark one
  const five = (B, x, y, r, rot, o = {}) => { const C = Duo.ramp(CeL.G), m = Math.ceil(r) + 1, li = o.lit == null ? 1 : o.lit; for (let Y = -m; Y <= m; Y++) for (let X = -m; X <= m; X++) { const d = Math.hypot(X, Y); if (d > r + 0.5) continue; let a = Math.atan2(X, -Y) - rot; a = ((a % TAU) + TAU) % TAU; const sec = TAU / 5, u = (a + sec / 2) % sec - sec / 2, w = Math.abs(u), ed = 0.44 * Math.sin(sec / 2) / Math.max(1e-4, Math.sin(w) * (1 - 0.44 * Math.cos(sec / 2)) + Math.cos(w) * 0.44 * Math.sin(sec / 2)), k = d / r / ed; if (k > 1) continue; const c = k > 0.86 - 1 / r ? 1 : clamp(Math.round((u < 0 ? 4.5 : 2.9) - 0.9 * d / r + (d < r * 0.2 ? 0.8 : 0) + 0.3 * Math.sin((o.t || 0) * 7) - 2 * (1 - li)), 1, 5); B.put(x + X, y + Y, C[c], 0.8); } };
  const thread = (B, S, T) => { const g = G(S), st = star(S, T), C = Duo.ramp(CeL.G); if (st.free) { const u = st.e; for (let i = 0; i < 70; i++) { const y = PY - 30 + i * (1 - u * 0.8) - u * 60; B.put(g.X + Math.sin(i * 0.2 + u * 9) * 5 * u, y, C[3], 0.4); } return; } const x1 = st.x - g.D * Math.sin(st.a) * (SR - 3), y1 = st.y - Math.cos(st.a) * (SR - 3), x0 = g.X - g.D * Math.sin(st.a) * 40, y0 = PY - Math.cos(st.a) * 40, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), tw = (T * 1.3) % 1; for (let i = 0; i <= n; i++) { const k = i / n, b = Math.abs(k - tw) < 0.02 ? 5 : i % 5 === 0 ? 4 : 2; B.put(lerp(x0, x1, k), lerp(y0, y1, k), C[b], 0.5); } };
  // the night she leaves behind her: a strip as wide as she and the star are long, with stars in it that stay where they are, and gold where her feet went
  const night = (B, S, T) => {
    const g = G(S), C = Duo.ramp(N2), W = Duo.ramp(CeL.G), t1 = Math.min(T, g.rel), L = 0.42; if (T < g.hook || T > g.rel + L) return; const seen = new Set();
    for (let t = t1; t > Math.max(g.hook + 0.05, T - L); t -= 0.0008) { const a = ang(S, t), age = (T - t) / L, v = Math.abs(ang(S, t + 0.01) - ang(S, t - 0.01)) / 0.02, ky = Math.round(a * 330); if (seen.has(ky)) continue; seen.add(ky); const k = (1 - age) * clamp(v / 2.2, 0, 1), sa = Math.sin(a) * g.D, ca = Math.cos(a), r1 = R + 63, wd = 78 * Math.pow(k, 0.6); if (wd < 3) continue;
      for (let r = r1 - wd; r <= r1; r += 0.72) { const u = (r1 - r) / wd, X = g.X + sa * r, Y = PY + ca * r, e = u > 0.8 ? (1 - u) / 0.2 : 1; if (e < 1 && e < bayer(Math.round(X), Math.round(Y))) continue; if (r1 - r < 1 + 3.4 * k) { B.put(X, Y, W[r1 - r < 1.2 ? 5 : r1 - r < 2.6 ? 4 : 3], 0.42); continue; } const hx = Math.floor(X / 7), hy = Math.floor(Y / 7), h = hash2(hx, hy, 31), s = h < 0.26 && Math.abs(X / 7 - hx - 0.5) * 7 < 0.7 && Math.abs(Y / 7 - hy - 0.5) * 7 < 0.7; B.put(X, Y, s ? C[5] : C[clamp(Math.round(2.7 - 2.5 * u - 0.5 * age + 1.5 * (Duo.nz(X * 0.028, Y * 0.045) - 0.5)), 0, 3)], 0.3); } }
  };
  // a kick: a star's shape opens where her feet were, standing out from them
  const burst = (B, x, y, e, r, sd, dir) => { if (e < 0 || e > 0.5) return; B.chips(x, y, e, 16, { a: dir > 0 ? 0 : 180, fan: 130, v: 240, s: 2.8, life: 0.5, R: CeL.G, seed: sd }); if (e < 0.2) { const u = out(e / 0.09), k = 1 - s01((e - 0.08) / 0.12), W = Duo.ramp(CeL.G); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + (dir > 0 ? 0.2 : -0.2), q = r * u; B.needle(x + Math.cos(a) * q * 0.25, y + Math.sin(a) * q * 0.25, x + Math.cos(a) * q, y + Math.sin(a) * q, 3.6 * k, CeL.G, { ex: 1.1, v: 0.75, peak: 0.2 }); } void W; } };
  // the shape she leaves in the ground when she comes down: a star, lit from under
  const print = (q, S, T) => { const d = T - S.at[3]; if (d < 0 || d > 1.5 || !(S.g[3] > 0)) return; const u = out(d / 0.12), k = 1 - s01((d - 0.5) / 0.9), r = 52 * u, X = S.tgt.x, Y = S.tgt.y + 2; CeL.sheet(q, B => { const C = Duo.ramp(CeL.G); for (let y = -r * 0.4; y <= r * 0.4; y += 1) for (let x = -r; x <= r; x += 1) { const dy = y / 0.36, d2 = Math.hypot(x, dy); if (d2 > r) continue; let a = Math.atan2(x, -dy); a = ((a % TAU) + TAU) % TAU; const sec = TAU / 5, w = Math.abs((a + sec / 2) % sec - sec / 2), ed = 0.4 * Math.sin(sec / 2) / Math.max(1e-4, Math.sin(w) * (1 - 0.4 * Math.cos(sec / 2)) + Math.cos(w) * 0.4 * Math.sin(sec / 2)), e = d2 / r / ed; if (e > 1 || k < bayer(Math.round(X + x), Math.round(Y + y))) continue; B.put(X + x, Y + y, e > 0.84 ? C[4] : C[clamp(Math.round(1 + 2 * k * (1 - e)), 0, 3)], 0.3); } }); };

  CeM.add('holdOnTight', {
    fresh: true, after: 0.7, hold: 1.1, quiet: [0, 1, 2, 3, 'x'], stops: { 0: 0.06, 1: 0.07, 2: 0.09, 3: 0.16, x: 0.18 }, tint: '#070a20',
    act, path: S => way(S).P, roll: S => way(S).Q,
    foes(S, J) {
      const i = CeM.me(S, J), L = J.of(i), a = S.at, D = S.d; for (let k = 0; k < 3; k++) if (CeM.in(S, k)) { const f = k % 2 ? -D : D; J.go(i, a[k], { x: L.x + f * (12 + 5 * k), t: 0.07, up: 3 + 4 * k, spin: f * (14 + 8 * k), then: 'rest' }); J.go(i, a[k] + 0.16, { x: L.x + f * 3, t: 0.3, spin: -f * (14 + 8 * k), ease: 'io', then: 'rest', hit: false }); }
      if (CeM.in(S, 3)) { J.go(i, a[3], { x: L.x, t: 0.06, spin: D * 10, then: 'rest' }); J.go(i, a[3] + 0.12, { x: L.x + D * 6, t: 0.2, up: 12, then: 'fall', spin: D * 10 }); J.home(i, a[3] + 0.62, 0.24); } if (S.x) { J.go(i, S.x, { x: L.x, t: 0.07, spin: -D * 12, then: 'rest' }); J.up(i, S.x + 0.1, { t: 0.26, h: 30, dx: D * 14, spin: D * 40 }); J.home(i, S.x + 0.8, 0.24); }
    },
    start(S) { S.mem.k = {}; },
    cam: S => {
      const g = G(S), D = g.D, wd = Math.abs(g.X - S.x0), z = clamp(AW / (wd + 190), 1.32, 1.62), m = (S.x0 + g.X) / 2, a = S.at, t = [(a[0] + a[1]) / 2, (a[1] + a[2]) / 2], f = S.foe(), z2 = 1.95, fx = g.X, cy = S.tgt.y - Math.min(46, f.h * 0.5);
      return [[0.1], [0.62, m + D * 26, 176, z, 'io'], [g.hook, m + D * 4, 180, z, 'io'], [a[0], m + D * 40, 186, z, 'io'], [t[0], m + D * 70, 180, z, 'io'], [a[1], m + D * 36, 184, z, 'io'], [t[1], m - D * 6, 172, z, 'io'], [a[2], m + D * 50, 184, z * 1.03, 'io'], [g.H - 0.22, fx - D * 14, 150, z * 1.06, 'io'], [g.H - 0.01, fx - D * 12, cy - 16, z2, 'in'], [g.H + 0.2, fx - D * 12, cy - 14, z2, 'lin'], ...(S.x ? [[S.x - 0.5, fx - D * 30, cy - 62, 1.6, 'io'], [S.x - 0.28, fx - D * 30, cy - 62, 1.62, 'lin'], [S.x - 0.01, fx - D * 12, cy - 14, z2 * 1.04, 'in'], [S.x + 0.4, fx - D * 14, cy - 14, z2, 'lin'], [S.x + 0.9]] : [[g.H + 0.8]])];
    },
    dark: S => { const g = G(S); return [[0.1, 0], [0.7, 0.62], [g.H + 0.4, 0.6], ...(S.x ? [[S.x + 0.3, 0.6], [S.x + 0.95, 0]] : [[g.H + 0.95, 0]])]; },
    slow: S => (S.x ? [[S.x - 0.1, S.x + 0.2, 0.36]] : [[S.at[3] - 0.3, S.at[3] - 0.14, 0.6]]),
    ev: S => { const g = G(S), C = CeM.call(S); return C.map((t, i) => [t, () => { S.snd('ceStarBy', i); const p = star(S, t); S.light(p.x, p.y, 54, GOLD, 0.24, 0.3); }]).concat([[g.hook, () => { S.snd('ceHook'); S.shake(1.6, 0.2, 0); }], [S.at[0] - 0.12, () => S.snd('ceWhee', 0)], [S.at[1] - 0.12, () => S.snd('ceWhee', 1)], [S.at[2] - 0.12, () => S.snd('ceWhee', 2)], [g.H - 0.2, () => S.snd('ceWhee', 1)]], S.x ? [[S.x - 0.32, () => S.snd('ceSnapT'), 'x'], [S.x - 0.28, () => S.snd('ceStarFall'), 'x2']] : []); },
    lit(T, x, S) { const g = G(S), p = star(S, T), k = clamp(1 - Math.abs(x - p.x) / 190, 0, 1) * 0.7; return { rimL: x > p.x ? k : 0.2, rimR: x > p.x ? 0.2 : k, shade: 0.24 * PtK.darkAt(S, T) }; },
    hit(S, i, g, T) {
      if (i !== 'x' && !g) { S.ver++; return; } const f = S.foe(), D = S.d; if (i === 'x') { S.snd('ceStarHit'); S.shake(8, 0.5, 0); S.light(f.cx, f.cy - 20, 110, GOLD, 0.34, 0.4); S.rim(f.cx, 150, 1.1, 0.5); S.mem.k.x = [f.cx, f.cy - f.h * 0.42]; return; }
      if (i === 3) { S.snd('ceStomp'); S.shake(7, 0.44, 0); S.light(f.cx, f.y, 100, GOLD, 0.3, 0.4); S.rim(f.cx, 130, 1, 0.4); S.mem.k[3] = [f.cx, f.cy - f.h * 0.3]; return; }
      const d = i % 2 ? -D : D; S.snd('ceKick', i); S.shake(2.6 + i, 0.26, d); S.light(f.cx, f.cy, 60, GOLD, 0.24, 0.24); S.rim(f.cx, 100, 0.9, 0.3); S.mem.k[i] = [f.cx - d * 9, f.cy - 4, d];
    },
    back(q, T, S) { const k = PtK.darkAt(S, T) / 0.62; if (k > 0.05) CeL.sheet(q, B => { const C = Duo.ramp(N2); for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 61) * (AW + 60) - 30, y = 8 + 176 * hash2(i, 2, 61) ** 1.3, b = hash2(i, 3, 61), tw = 0.6 + 0.4 * Math.sin(T * (2 + 3 * b) + i); if (k * tw < 0.3) continue; B.put(x, y, C[b > 0.8 ? 5 : b > 0.4 ? 4 : 3], 0.3); if (b > 0.88) { B.put(x - 1, y, C[3], 0.3); B.put(x + 1, y, C[3], 0.3); B.put(x, y - 1, C[3], 0.3); B.put(x, y + 1, C[3], 0.3); } } }); },
    floor(q, T, S) { print(q, S, T); },
    mid: S => [{ y: () => S.tgt.y - 0.8, draw(q, T) { CeL.sheet(q, B => { night(B, S, T); }); } }, { y: () => S.tgt.y + 0.9, draw(q, T) { const st = star(S, T); if (st.s < 0.05 || (S.x && T >= S.x)) return; CeL.sheet(q, B => { if (T < (S.x || 1e9) - 0.3 || st.free) thread(B, S, T); if (st.free) for (let j = 1; j < 9; j++) { const y = st.y - j * 7 * st.e; B.needle(st.x, y - 22 * st.e, st.x, y, 7 * (1 - j / 9) * st.e, CeL.G, { ex: 1, v: 0.45, peak: 0.9 }); } five(B, st.x, st.y, SR * st.s, st.rot + (st.free ? 0 : st.a * g0(S) * -1), { t: T }); }); const a = 0.3 * PtK.darkAt(S, T); CeL.glow(q, st.x, st.y, 46, GOLD, a); } }],
    front(q, T, S) {
      const K = S.mem.k, g = G(S), D = S.d; CeL.sheet(q, B => {
        for (let i = 0; i < 3; i++) if (K[i]) burst(B, K[i][0], K[i][1], T - S.at[i], 34 + 6 * i, i + 3, K[i][2]);
        // coming down: the way she fell, a streak over her
        const d = T - g.H; if (d > -0.15 && d < 0.12) { const u = clamp((d + 0.15) / 0.15, 0, 1), k = 1 - s01(d / 0.14), y1 = S.tgt.y + 1 - Duo.walk(way(S).P, T).up; for (const [o, w, v] of [[0, 9, 0.5], [-7, 4, 0.35], [7, 4, 0.35]]) B.needle(g.X + o, y1 - 56 - 90 * u * u, g.X + o * 0.6, y1 - 56 + 6 * Math.abs(o) / 7, w * k * u, CeL.G, { ex: 0.9, v, peak: 0.92 }); }
        if (K[3]) { burst(B, K[3][0], K[3][1] + 4, d, 46, 9, 1); B.chips(g.X, S.tgt.y, d, 22, { a: -90, fan: 170, v: 190, s: 3, life: 0.7, R: CeL.G, seed: 14 }); }
        // the star, on their head: its five points go five ways, and stick in the ground
        if (S.x && K.x) { const e = T - S.x; if (e >= 0 && e < 1.5) { burst(B, K.x[0], K.x[1], e, 74, 21, D); for (let j = 0; j < 5; j++) { const h = hash2(j, 5, 77), x1 = g.X + (j - 2) * 40 + (h - 0.5) * 14, y1 = S.tgt.y + 6 - 16 * Math.abs(j % 2) + 8 * h, t = 0.34 + 0.1 * h, u = clamp(e / t, 0, 1), x = lerp(K.x[0], x1, u), y = lerp(K.x[1], y1, u) - 4 * u * (1 - u) * 60, an = u < 1 ? e * 14 + j : -Math.PI / 2 + (h - 0.5) * 0.9, k = 1 - s01((e - 0.9) / 0.5), l = 17 * k, C = Duo.ramp(CeL.G); if (l > 1) for (let s = 0; s <= l; s += 0.7) { const w = 4.6 * k * (1 - s / l); for (let v = -w; v <= w; v += 0.7) B.put(x + Math.cos(an) * s - Math.sin(an) * v, y + Math.sin(an) * s + Math.cos(an) * v, C[v < 0 ? 4 : 2], 0.7); } } B.chips(K.x[0], K.x[1], e, 26, { a: -90, fan: 250, v: 270, s: 3, life: 0.8, R: CeL.G, seed: 31 }); } }
      });
    },
  });
}
