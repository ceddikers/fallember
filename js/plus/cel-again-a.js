'use strict';
// CELESTIA'S FIRST SONGS AGAIN (2026-12-29, docs/plan/91-every-move-again-celestia.md): Lantern Song, Mending Light, Blessing, Benediction. The notes, and when they're played back, are as they were (js/party-moves.js).
// What each note makes is new, and each has one more hit when every note was Clean. The staging is js/plus/party-kit.js, what it's made of js/plus/cel-kit.js.
if (typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && typeof View !== 'undefined' && !CeM.OLD) {
  const s01 = CeL.s01, out = CeL.out, k01 = CeL.k01, GL = [CeL.G, CeL.R, CeL.T, CeL.M], RGB = [[255, 200, 110], [255, 150, 150], [130, 230, 210], [170, 190, 255]];

  // ---------------------------------------------------------------- LANTERN SONG: glass beads with a flame in them
  // Each note she plays leaves a bead over her, dark. Each one she plays back is lit and drifts over. On the last they all draw back, and knock: tock, tock, tock, tock. They drop round its feet.
  // One more: they roll together under it and come up through it as one, and that breaks.
  {
    CeM.fin('lanternToll', 1.12, { str: 0, mag: 0.55, wt: 8, wind: -0.1, keys: [[-0.62, 'swB', 0.24], [-0.2, 'raiseUp62', 0.26], [0, 'raise62', 0.1, 'in'], [0.12, 'raiseC62', 0.1, 'out'], [0.4, 'raiseLo62', 0.2]] }, { tail: [[0.74, 'settle', 0.24], [1.02, 'idle', 0.26]], end: 1.0 });
    const N = 4, GAP = 0.055, seat = (S, i, T) => { const f = S.foe(), n = S.nn, k = CeM.k(f), a = (i / n) * TAU + T * 1.9, r = 40 * Math.min(1.3, k) + 6; return [f.cx + Math.cos(a) * r, f.cy - 6 + Math.sin(a) * r * 0.42, Math.sin(a)]; };
    const home = (S, i, T) => { const a = -Math.PI * (0.16 + 0.68 * (i + 0.5) / S.nn), r = 34; return [S.x0 + Math.cos(a) * r + S.d * 6, S.y0 - 40 + Math.sin(a) * r * 0.8 + Math.sin(T * 2.6 + i) * 1.6]; };
    const floorAt = (S, i) => { const f = S.foe(); return [f.x + (i - (S.nn - 1) / 2) * 25 + (i % 2 ? 5 : -5), S.tgt.y + 3 + (i % 2) * 6]; };
    const bead = (S, i, T) => {
      const L = S.at[S.nn], hitT = L + i * GAP, c = CeM.call(S)[i], p = S.t[i], ok = S.g[i] > 0, H = home(S, i, T); if (T < c) return null; const born = out((T - c) / 0.2); if (S.g[i] === 0) { const d = T - p; return d > 0.8 ? null : { x: H[0], y: H[1] + 240 * d * d, r: 4.4, lit: 0, z: 1, sm: d > 0.45 ? 1 : 0 }; }
      if (!ok || T < p) return { x: H[0], y: H[1], r: 5.6 * born, lit: 0, z: 1 }; const q = seat(S, i, T), u = s01((T - p) / 0.42), f = S.foe();
      if (T < L - 0.2 || S.g[S.nn] === undefined && T < hitT - 0.12) { const x = lerp(H[0], q[0], u), y = lerp(H[1], q[1], u) - Math.sin(Math.PI * u) * 26; return { x, y, r: 6.6 + (1 - Math.min(1, (T - p) / 0.2)) * 2, lit: 1, z: u < 1 ? 1 : q[2], fly: u < 1 ? [H, u] : null }; }
      const Q = seat(S, i, L - 0.2), dx = Q[0] - f.cx, dy = Q[1] - f.cy, w = s01((T - (hitT - 0.22)) / 0.14); if (T < hitT) { const pull = 1 + 0.42 * w, k = T > hitT - 0.07 ? ((T - hitT + 0.07) / 0.07) ** 2 : 0; return { x: f.cx + dx * lerp(pull, 0.18, k), y: f.cy + dy * lerp(pull, 0.18, k), r: 7, lit: 1, z: 1, zip: k > 0 ? [f.cx + dx * pull, f.cy + dy * pull] : null }; }
      const d = T - hitT, G = floorAt(S, i), F = 0.42, x1 = lerp(f.cx, G[0], out(d / F)), h0 = G[1] - f.cy; let y = d < F ? f.cy + (d / F) ** 2 * h0 - Math.sin(Math.PI * d / F) * 16 : G[1] - Math.abs(Math.sin((d - F) * 13)) * 9 * Math.exp(-(d - F) * 7);
      if (S.x && T > S.x - 0.5) { const e = clamp((T - S.x + 0.5) / 0.36, 0, 1), a = i / S.nn * TAU + e * e * 9, r = lerp(Math.hypot(G[0] - f.x, 8), 9, s01(e)); if (T > S.x) return null; return { x: f.x + Math.cos(a) * r, y: S.tgt.y + 2 + Math.sin(a) * r * 0.3, r: 6.4, lit: 1, z: Math.sin(a) }; }
      return { x: x1, y: y - 5, r: 6.4, lit: 1, z: i % 2 ? 1 : -1 };
    };
    const beads = (q, T, S, z) => CeL.sheet(q, B => { for (let i = 0; i < S.nn; i++) { const b = bead(S, i, T); if (!b || (b.z < 0) !== (z < 0)) continue; if (b.sm && Math.floor(T * 30) % 2) continue; if (b.fly) { for (let j = 5; j > 0; j--) { const u = Math.max(0, b.fly[1] - j * 0.05), g = b.fly[0], s = seat(S, i, T), x = lerp(g[0], s[0], u), y = lerp(g[1], s[1], u) - Math.sin(Math.PI * u) * 26; B.dot(x, y, 0.7 - j * 0.1, Duo.ramp(GL[i % 4])); } } if (b.zip) B.needle(b.zip[0], b.zip[1], b.x, b.y, 2.2, GL[i % 4], { ex: 1, v: 0.85, peak: 0.9 }); if (b.lit) B.glass(b.x, b.y, b.r, GL[i % 4], { t: T, seed: i + 1 }); else B.glass(b.x, b.y, b.r, CeL.S, { k: 0.02, t: T }); } });
    CeM.add('lanternToll', {
      after: 0.9, quiet: ['x', 3, 4], stops: { x: 0.13 },
      cam: S => { const L = S.at[S.nn], f = S.foe(), m = CeM.both(S, 0.5, { max: 2.05, pad: 116 }); return [[0.1], m, [L - 0.62, m[1], m[2], m[3], 'lin'], [L - 0.06, f.cx - S.d * 30, f.cy + 2, 2.35, 'io'], [L + 0.34, f.cx - S.d * 26, f.cy + 4, 2.3, 'lin'], ...(S.x ? [[S.x - 0.36, f.cx - S.d * 28, f.cy + 2, 2.3, 'io'], [S.x + 0.22, f.cx - S.d * 34, f.cy - 10, 1.95, 'out'], [S.x + 0.5, f.cx - S.d * 34, f.cy - 8, 1.95, 'lin'], [S.x + 0.92]] : [[L + 0.8]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [CeM.call(S)[0] || 0.6, 0.34], [L + 0.4, 0.34], ...(S.x ? [[S.x + 0.3, 0.38], [S.x + 0.8, 0]] : [[L + 0.8, 0]])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]).concat(S.g.length ? [] : []),
      foes(S, J) { const i = CeM.me(S, J), L = S.at[S.nn] || 3.35, w = J.of(i).x; if (CeM.in(S, S.nn)) { let s = 1; for (let j = 0; j < (S.nn || 4); j++) if (S.g[j] !== 0) { J.go(i, L + j * GAP, { x: w + S.d * (4 + j * 2) * (j % 2 ? 1 : 0.5), t: 0.045, then: 'rest' }); s = -s; } J.home(i, L + 0.36, 0.3); } if (S.x) { J.up(i, S.x, { t: 0.28, h: 34, spin: 16 }); J.home(i, S.x + 0.66, 0.24); } },
      hit(S, i, g, T, e) {
        const f = S.foe(); if (i === 'x') { S.snd('ceGlass', 1); S.shake(5, 0.34, 0); S.light(f.cx, f.cy, 80, RGB[0], 0.3, 0.34); S.rim(f.cx, 120, 0.9, 0.36); return; } if (i < S.nn) { if (g) { const h = home(S, i, T); S.snd('ceLit', i); S.light(h[0], h[1], 34, RGB[i % 4], 0.24, 0.24); } return; }
        if (!g) return; let n = 0; for (let j = 0; j < S.nn; j++) if (S.g[j] > 0) { S.snd('ceClink', j, j * GAP); n++; } S.shake(1.6 + 0.5 * n, 0.3, S.d); S.rim(f.cx, 90, 0.7, 0.4); S.light(f.cx, f.cy, 60, RGB[0], 0.22, 0.3);
      },
      mid: S => [{ y: S.by(-1), draw: (q, T) => beads(q, T, S, -1) }],
      front(q, T, S) {
        beads(q, T, S, 1); const f = S.foe(), L = S.at[S.nn], x = S.since('x', T), d = S.since(S.nn, T); if (d < 0) return;
        CeL.sheet(q, B => {
          for (let j = 0; j < S.nn; j++) if (S.g[j] > 0) { const e = d - j * GAP; if (e >= 0 && e < 0.3) { const Q = seat(S, j, L - 0.2), a = Math.atan2(f.cy - Q[1], f.cx - Q[0]) * (180 / Math.PI); B.chips(f.cx + (Q[0] - f.cx) * 0.2, f.cy + (Q[1] - f.cy) * 0.2, e, 8, { a: a + 180, fan: 120, v: 130, s: 2, life: 0.3, R: GL[j % 4], seed: j + 2 }); } }
          if (x < 0) return; const X = f.x, y0 = S.tgt.y, top = y0 - 74, G = Duo.ramp(CeL.G);
          // up through it: a ball of glass as big as its chest, and it bursts over its head into four colors
          if (x < 0.14) { const y = lerp(y0 - 6, top, out(x / 0.14)); B.needle(X, y0 + 2, X, y, 5, CeL.G, { ex: 0.8, v: 0.7, peak: 0.85 }); B.glass(X, y, 15, CeL.G, { t: T, seed: 3 }); }
          else { const e = x - 0.12; for (let i = 0; i < 26; i++) { const h = hash2(i, 3, 71), h2 = hash2(i, 5, 72), a = i / 26 * TAU + h * 0.3, v = 70 + 150 * h2, dd = v * (1 - Math.exp(-e * 3.4)) / 3.4 * 1.7, sx = X + Math.cos(a) * dd, sy = top + Math.sin(a) * dd * 0.8 + 150 * e * e, l = (5 + 9 * h) * (1 - e / 0.95), tw = a + e * (6 + 9 * h); if (l < 1 || (e > 0.6 && Math.floor(e * 30 + i) % 2)) continue; const R = Duo.ramp(GL[i % 4]), c = Math.cos(tw), s = Math.sin(tw), w = l * (0.3 + 0.4 * h2) * Math.abs(Math.cos(e * 9 + i)) + 0.8; B.poly([[sx + c * l, sy + s * l], [sx - s * w, sy + c * w], [sx - c * l * 0.7, sy - s * l * 0.7], [sx + s * w * 0.6, sy - c * w * 0.6]], (px, py) => R[(px - sx) * s - (py - sy) * c > 0 ? 5 : i % 3 ? 3 : 4], 0.6); }
            if (e < 0.24) B.star(X, top, 34 * out(e / 0.06) * (1 - e / 0.24), 1, CeL.G, { a: 0.3 }); B.flame(X, top + 14, 30 * (1 - e / 0.5), T, { k: clamp(1 - e / 0.5, 0, 1), seed: 4 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- MENDING LIGHT: a flower
  // It lies open on the floor round whoever it's for, one ring of petals for each note. On the last note it closes round them, and there's a light in it. Then it opens.
  // One more: one petal didn't let go. It stands up on its edge, and it's gone, and there's a cut on an enemy.
  {
    CeM.fin('mendLight', 1.24, { str: 0, mag: 0.5, wt: 6, wind: -0.12, keys: [[-0.56, 'sendG62', 0.24], [-0.08, 'sendG62', 0.3], [0, 'send62', 0.09, 'in'], [0.12, 'sendC62', 0.1, 'out'], [0.36, 'sendLo62', 0.2]] }, { tail: [[0.66, 'settle', 0.22], [0.92, 'idle', 0.24]], end: 0.92 });
    // petal i of ring j, sh: 0 flat on the floor .. 1 closed. Its foot, and its tip
    const RING = [[9, 25, 7.4], [8, 19, 6.8], [6, 13, 5.6]], pet = (S, B, u, v, j, i, sh, grow, side, lit, eat) => { const [n, len, w] = RING[j], th = (i + j * 0.5) / n * TAU + 0.2, c = Math.cos(th), s = Math.sin(th); if (side && s * side < 0) return; if (eat && hash2(i, j, 31) < eat) return; const k = u.k, r0 = (5 - j) * k, ph = sh * (1.42 + 0.1 * j), L = len * k * grow * (1 + 0.55 * sh), bx = u.x + c * r0 * (1 + 0.7 * sh), by = u.y + s * r0 * 0.4, ox = Math.cos(ph) * c * L + c * 6 * sh * Math.sin(Math.PI * Math.min(1, sh)), oy = Math.cos(ph) * s * 0.4 * L - Math.sin(ph) * L; const l = Math.hypot(ox, oy); if (l < 2) return; B.petal(bx, by, Math.atan2(oy, ox), l, w * k * (0.55 + 0.45 * grow) * (1 - 0.1 * sh), CeL.R, { lit: (lit || 0) + (s < 0 ? -0.7 : 0.1) + (j === 2 ? 0.5 : 0), curl: (c > 0 ? -1 : 1) * 0.16 * sh, fold: 0.25 * Math.abs(c) * sh }); };
    const flower = (q, T, S, side) => {
      const L = S.at[S.nn], u = CeM.stand(S.tgt), C = CeM.call(S), d = S.since(S.nn, T), n = S.nn; CeL.sheet(q, B => {
        const sh = T < L - 0.2 ? 0.16 * s01((T - L + 0.6) / 0.4) : d >= 0 && d < 0.62 ? 1 : d < 0 ? lerp(0.16, 1, s01((T - L + 0.2) / 0.2)) : 1 - 1.1 * s01((d - 0.62) / 0.3), eat = d > 0.78 ? clamp((d - 0.78) / 0.3, 0, 1) : 0;
        for (let j = 0; j < n; j++) { if (j > 2) break; const c = C[j], p = S.t[j], g = S.g[j]; if (T < c || (g === 0 && T > p + 0.3)) continue; const bud = 0.3 * out((T - c) / 0.3), grow = g > 0 ? lerp(0.3, 1, CeM.pop((T - p) / 0.26)) : g === 0 ? bud * (1 - (T - p) / 0.3) : bud; const lit = g > 0 ? Math.max(0, 1 - (T - p) / 0.3) * 0.9 - 0.5 : -1.8; if (L && d < 0 && T >= L && !(S.g[n] > 0)) continue; for (let i = 0; i < RING[j][0]; i++) pet(S, B, u, 0, j, i, sh, grow, side, lit, eat); }
        // what's let go: petals going up off it, turning over
        if (d > 0.7 && side > 0) for (let i = 0; i < 16; i++) { const h = hash2(i, 7, 9), e = d - 0.7 - h * 0.18; if (e < 0 || e > 1.1) continue; const a = i * 2.4, x = u.x + Math.cos(a) * (10 + 34 * out(e)) * u.k + Math.sin(e * 5 + i) * 4, y = u.y - 8 - (30 + 46 * h) * out(e / 1.1); if (e > 0.8 && Math.floor(e * 30) % 2) continue; B.petal(x, y, a + e * 4, 6.5, 2.6, CeL.R, { fold: 0.5 + 0.5 * Math.sin(e * 9 + i), lit: 0.6 }); }
      });
    };
    CeM.add('mendLight', {
      after: 1.1, quiet: ['x'], stops: { x: 0.12 },
      cam: S => { const L = S.at[S.nn], u = S.tgt, x = lerp(S.x0, u.x, 0.6), y = lerp(S.y0, u.y, 0.6) - 26, z = clamp(AW / (Math.abs(u.x - S.x0) + 170), 1.6, 2.6), w = S.x && S.foe(CeM.who(S)); return [[0.12], [0.62, x, y, z, 'io'], [L - 0.2, x, y, z * 1.04, 'lin'], [L + 0.06, u.x, u.y - 26, z * 1.14, 'out'], [L + 0.5, u.x, u.y - 28, z * 1.12, 'lin'], ...(S.x ? [[S.x - 0.52, u.x + S.d * 30, u.y - 34, z * 0.95, 'io'], [S.x - 0.05, w.cx - S.d * 40, w.cy - 2, 2.0, 'io'], [S.x + 0.44, w.cx - S.d * 34, w.cy, 2.05, 'lin'], [S.x + 0.86]] : [[L + 1.1]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.3], [L + 0.5, 0.36], [L + 0.95, S.x ? 0.2 : 0], ...(S.x ? [[S.x + 0.3, 0.2], [S.x + 0.7, 0]] : [])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceOpen', i)]),
      foes(S, J) { if (!S.x) return; const i = CeM.me(S, J); J.go(i, S.x, { x: J.of(i).x + S.d * 12, t: 0.07, then: 'rest' }); J.home(i, S.x + 0.34, 0.3); },
      hit(S, i, g, T) {
        const u = CeM.stand(S.tgt); if (i === 'x') { const f = S.foe(CeM.who(S)); S.snd('ceSlip', 1); S.shake(2.6, 0.24, S.d); S.rim(f.cx, 80, 0.8, 0.3); return; } if (i < S.nn) { if (g) { S.snd('ceOpen', i + 1); S.light(u.x, u.y - 10, 46, RGB[1], 0.2, 0.3); } return; }
        if (!g) return; S.snd('ceShut'); S.snd('mend', undefined, 0.1); S.light(u.x, u.y - 24, 60, [255, 190, 150], 0.34, 0.8); S.rim(u.x, 90, 0.9, 0.8);
      },
      mid: S => [{ y: () => S.tgt.y - 0.6, draw: (q, T) => flower(q, T, S, -1) }, { y: () => S.tgt.y + 0.6, draw: (q, T) => flower(q, T, S, 1) }],
      front(q, T, S) {
        const L = S.at[S.nn], u = CeM.stand(S.tgt), d = S.since(S.nn, T); if (d >= 0 && d < 0.8) CeL.glow(q, u.x, u.y - 22, 30 * u.k, [255, 150, 110], 0.18 * Math.sin(Math.PI * clamp(d / 0.8, 0, 1)));
        if (!S.x) return; const x = T - S.x, f = S.foe(CeM.who(S)), P = [u.x + S.d * 20, u.y - 58 * u.k]; if (x < -0.72 || x > 0.7) return;
        CeL.sheet(q, B => {
          if (x < 0) { const w = s01((x + 0.72) / 0.36), h = x > -0.1 ? ((x + 0.1) / 0.1) ** 2 : 0, pull = s01((x + 0.36) / 0.24) * 12, a0 = Math.atan2(f.cy - P[1], f.cx - P[0]), bx = lerp(lerp(u.x, P[0], w), f.cx - Math.cos(a0) * 6, h) - Math.cos(a0) * pull * (1 - h), by = lerp(lerp(u.y - 20, P[1], w), f.cy, h) - Math.sin(a0) * pull * (1 - h), a = lerp(-1.4 - 3 * (1 - w), a0, s01((x + 0.5) / 0.26)); if (h > 0) B.needle(P[0], P[1], bx, by, 3, CeL.R, { ex: 1, v: 0.8, peak: 0.9 }); B.petal(bx - Math.cos(a) * 9, by - Math.sin(a) * 9, a, 20, 6.5, CeL.R, { fold: x > -0.36 ? 0.75 : 0.5 + 0.5 * Math.sin(x * 14), lit: 0.8 }); return; }
          // the cut: a long thin petal lies across it, and falls apart into small ones
          const k = CeM.k(f), a = -0.5 * S.d, l = 62 * Math.min(1.4, k), e = out(x / 0.06), fade = clamp((x - 0.16) / 0.3, 0, 1); if (fade < 1) B.needle(f.cx - Math.cos(a) * l * S.d, f.cy - Math.sin(a) * l * S.d, f.cx + Math.cos(a) * l * S.d * (2 * e - 1), f.cy + Math.sin(a) * l * S.d * (2 * e - 1), 6.5 * (1 - fade), CeL.R, { ex: 1, v: 1, peak: 0.55 });
          const X = f.cx + S.d * (20 + 200 * x); if (x < 0.4) B.petal(X, f.cy + Math.sin(a) * 20 * S.d + 60 * x * x, a + x * 9, 15, 4, CeL.R, { fold: 0.5 + 0.5 * Math.sin(x * 20), lit: 0.6 }); for (let i = 0; i < 11; i++) { const h = hash2(i, 2, 8), b = i * 2.4, v = 40 + 90 * h, px = f.cx + (h - 0.5) * 60 + Math.cos(b) * v * x, py = f.cy + (h - 0.5) * -30 * S.d + Math.sin(b) * v * x * 0.6 + 90 * x * x; if (x > 0.5 && Math.floor(x * 30 + i) % 2) continue; B.petal(px, py, b + x * 7, 6, 2.4, CeL.R, { fold: 0.5 + 0.5 * Math.sin(x * 11 + i), lit: 0.4 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- BLESSING: a sword as tall as a house
  // It comes down out of the dark point first and stops. It touches one shoulder, then the other. Then it goes into their weapon.
  // One more: before it's gone it swings, once, by itself.
  {
    CeM.fin('blessing', 1.3, { str: 0, mag: 0.75, wt: 10, wind: -0.1, keys: [[-0.6, 'dzG', 0.24], [-0.14, 'dzG62', 0.3], [0, 'dz62', 0.09, 'in'], [0.12, 'dzC62', 0.1, 'out'], [0.4, 'dzLo62', 0.2]] }, { tail: [[0.72, 'settle', 0.24], [1.0, 'idle', 0.26]], end: 1.0 });
    // the sword: its point at (x, y), a the way from the point to the pommel, len, s how big, eat how much of it is gone
    const sword = (B, x, y, a, s, o = {}) => {
      const C = Duo.ramp(CeL.S), G = Duo.ramp(CeL.G), W = Duo.ramp(CeL.V), ca = Math.cos(a), sa = Math.sin(a), eat = o.eat || 0, P = (d, v, c, z) => { if (eat > 0 && Duo.nz(d * 0.05 + 3, v * 0.12) < eat * 1.3 - 0.15) return; B.put(x + (ca * d - sa * v) * s, y + (sa * d + ca * v) * s, c, z); }, st = 0.62 / Math.max(0.5, s), lit = o.lit || 0, BL = 92;
      for (let d = 0; d <= BL; d += st) { const hw = d < 13 ? 5.2 * Math.pow(d / 13, 0.75) : 5.2 + 1.5 * (d - 13) / (BL - 13); for (let v = -hw; v <= hw; v += st) { const e = v / hw, ful = Math.abs(v) < 1.3 && d > 18, edge = Math.abs(e) > 0.72, i = ful ? 1 + (v < 0 ? 0 : 1) : edge ? (e < 0 ? 4.6 : 2) : e < 0 ? 3 : 1.7; const gl = (d + v * 0.8 - (o.t || 0) * 130) % 150; P(d, v, C[clamp(Math.round(i + lit + (gl > 0 && gl < 9 ? 1.6 : 0)), 1, 6)], 0.6); } if (d > 60 && d < 84 && Math.floor(d / 6) % 2 === 0) for (let v = -0.9; v <= 0.9; v += st) P(d, v, G[4], 0.7); }
      for (let v = -21; v <= 21; v += st) { const e = Math.abs(v) / 21, h = 2.7 - 0.8 * e + (e > 0.86 ? 1.6 : 0), bow = -5 * e * e; for (let d = -h; d <= h; d += st) P(BL + 2.4 + d + bow, v, G[clamp(Math.round(3.6 - d / h * 1.3 - (e > 0.93 ? 1 : 0) + lit), 1, 6)], 0.72); } for (let i = 0; i < 40; i++) { const h = i / 40 * TAU, r = 3.6; for (let j = 0; j <= 1; j += 0.2) P(BL + 2.4 + Math.cos(h) * r * j, Math.sin(h) * r * j, G[j > 0.7 ? 2 : j > 0.35 ? 5 : 6], 0.8); }
      for (let d = BL + 5; d <= BL + 23; d += st) for (let v = -2; v <= 2; v += st) P(d, v, (Math.floor((d + v) / 2.6) % 2 ? W[v < 0 ? 4 : 2] : G[v < 0 ? 4 : 2]), 0.7); for (let j = 0; j <= 4.4; j += st) for (let h = 0; h < TAU; h += 0.12) P(BL + 27 + Math.cos(h) * j, Math.sin(h) * j, G[j > 3.5 ? 1 : clamp(Math.round(4 - Math.sin(h) * 1.4 - Math.cos(h) * -0.8), 2, 6)], 0.75);
    };
    const at = (S, T) => {          // where its point is, and how it leans, on the way to what it's doing
      const u = CeM.stand(S.tgt), L = S.at[S.nn], C = CeM.call(S), c0 = C[0], sh = u.y - 40 * u.k, top = u.y - 72 * u.k; let x = u.x, y = lerp(-150, top, CeM.pop((T - c0) / 0.5)), a = -Math.PI / 2;
      const tap = (i, side) => { const p = S.g[i] > 0 ? S.t[i] : null, q = S.at[i]; const tt = T - q; if (tt < -0.2) return; const go = tt < 0 ? s01((tt + 0.2) / 0.2) : 1, tch = S.g[i] === 0 ? 0 : tt < 0 ? go * 0.5 : tt < 0.05 ? lerp(0.5, 1, tt / 0.05) : Math.max(0, 1 - s01((tt - 0.05) / 0.26)); x = lerp(x, u.x + side * 9 * u.k, tch); y = lerp(y, sh - 1, tch); a = lerp(a, -Math.PI / 2 + side * 0.5, tch); };
      if (S.nn >= 3) { tap(1, -S.d); tap(2, S.d); } else tap(S.nn - 1, S.d); return { x, y, a, u };
    };
    CeM.add('blessing', {
      after: 1.0, quiet: ['x'], stops: { x: 0.15 },
      cam: S => { const L = S.at[S.nn], u = S.tgt, x = lerp(S.x0, u.x, 0.62), w = S.x && S.foe(CeM.who(S)); return [[0.12], [0.6, x, u.y - 78, 1.58, 'io'], [L - 0.2, x, u.y - 76, 1.61, 'lin'], [L + 0.12, u.x, u.y - 34, 2.2, 'out'], [L + 0.52, u.x, u.y - 36, 2.2, 'lin'], ...(S.x ? [[S.x - 0.5, lerp(u.x, w.x, 0.55), 214, 1.45, 'io'], [S.x - 0.1, lerp(u.x, w.x, 0.62), 218, 1.5, 'lin'], [S.x + 0.1, w.cx - S.d * 30, w.cy - 6, 1.75, 'out'], [S.x + 0.5, w.cx - S.d * 28, w.cy - 4, 1.72, 'lin'], [S.x + 0.94]] : [[L + 1.0]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.8, 0.44], [L + 0.4, 0.44], ...(S.x ? [[S.x + 0.3, 0.4], [S.x + 0.7, 0]] : [[L + 0.9, 0]])]; },
      ev: S => [[CeM.call(S)[0] || 0.6, () => { S.snd('ceKnight', 0); S.snd('windA', undefined, 0); }]],
      foes(S, J) { if (!S.x) return; const i = CeM.me(S, J); J.go(i, S.x, { x: J.of(i).x + S.d * 26, t: 0.1, up: 14, spin: 14 }); J.home(i, S.x + 0.6, 0.3); },
      hit(S, i, g, T) {
        const u = CeM.stand(S.tgt); if (i === 'x') { const f = S.foe(CeM.who(S)); S.snd('ceSwing'); S.shake(6, 0.4, S.d); S.rim(f.cx, 130, 1, 0.4); S.light(f.cx, f.cy, 80, [255, 220, 150], 0.26, 0.34); return; } if (i < S.nn) { if (g) { S.snd('ceKnight', i); if (i) { S.rim(u.x, 60, 0.8, 0.3); S.shake(1, 0.1, 0); } } return; }
        if (!g) return; S.snd('ceKnight', 2); S.snd('mend', undefined, 0.12); S.light(u.x, u.y - 26, 64, [255, 220, 150], 0.34, 0.6); S.rim(u.x, 90, 1, 0.7); S.shake(2, 0.2, 0);
      },
      mid: S => [{ y: () => S.tgt.y - 0.6, draw(q, T) {
        const L = S.at[S.nn], C = CeM.call(S), d = S.since(S.nn, T); if (T < (C[0] || 0)) return; const P = at(S, T);
        CeL.sheet(q, B => {
          if (d < 0) { if (T > L && !(S.g[S.nn] > 0)) { sword(B, P.x, P.y - 200 * (T - L), P.a, 1, { t: T, eat: clamp((T - L) / 0.4, 0, 1) }); return; } const w = s01((T - L + 0.26) / 0.2), dn = T > L - 0.06 ? ((T - L + 0.06) / 0.06) ** 2 : 0; sword(B, P.x, P.y - 16 * w * (1 - dn) + 30 * dn, P.a, 1 - 0.1 * dn, { t: T, lit: 0 }); return; }
          if (d < 0.34) { const k = d / 0.34; sword(B, P.x, P.u.y - 26 - 6 * k, -Math.PI / 2, lerp(0.9, 0.12, s01(k)), { t: T, lit: 0.3 + 0.7 * k }); }
        });
      } }],
      front(q, T, S) {
        const u = CeM.stand(S.tgt), d = S.since(S.nn, T), f = S.x && S.foe(CeM.who(S)), x = S.x ? T - S.x : -9;
        CeL.sheet(q, B => {
          for (const i of [1, 2]) { const e = S.since(i, T); if (i < S.nn && e >= 0 && e < 0.4) B.chips(u.x + (i === 1 ? -S.d : S.d) * 9 * u.k, u.y - 40 * u.k, e, 9, { a: -90, fan: 150, v: 90, s: 1.8, life: 0.4, R: CeL.G, seed: i }); }
          // it's in their weapon: a thin line of light runs along it, and a few sparks
          if (d >= 0.24 && d < 0.95) { const v = S.V.of(S.tgt), e = v && v.art.edge && v.p ? CeM.edge(v) : null, k = (d - 0.24) / 0.4; if (e && k < 1.5) { const a = e[0], b = e[1], h = clamp(k, 0, 1); B.needle(a[0], a[1], lerp(a[0], b[0], h), lerp(a[1], b[1], h), 2.4 * (k > 1 ? 1 - (k - 1) * 2 : 1), CeL.G, { ex: 0.9, v: 1, peak: 0.9 }); } B.chips(u.x, u.y - 28, d - 0.24, 12, { a: -90, fan: 340, v: 80, s: 2, life: 0.6, R: CeL.G, seed: 7 }); }
          if (x < -0.7 || x > 0.75) return;
          // the swing: it stands up over them out of the weapon, leans back, and comes round
          const X = f.cx - S.d * 104, w = s01((x + 0.7) / 0.3), back = s01((x + 0.42) / 0.3), sw = x < -0.09 ? 0 : x < 0.02 ? ((x + 0.09) / 0.11) ** 2 : 1, on = s01((x - 0.13) / 0.2), R = 124, m = S.d > 0 ? 1 : -1, A0 = -Math.PI / 2 - m * 0.75 * back, A1 = m > 0 ? 0.04 : -Math.PI - 0.04, ang = lerp(A0, A1, sw) + m * 0.42 * on, hx = X - S.d * (22 * back * (1 - sw) - 6 * on), hy = f.cy - 4 + 10 * on, eat = clamp((x - 0.3) / 0.3, 0, 1), sc = lerp(0.3, 1.05, w);
          // where the edge has been: one solid crescent, thin where the swing began
          if (sw > 0.02 && x < 0.32) { const fd = clamp((x - 0.03) / 0.28, 0, 1), a0 = lerp(A0, ang, fd), C = Duo.ramp(CeL.B), n = Math.ceil(Math.abs(ang - a0) * R * 1.3); for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(a0, ang, t), W = 44 * Math.pow(t, 1.3) * (1 - fd * 0.7), r1 = R * sc - 2; for (let r = r1 - W; r <= r1; r += 0.8) { const e = (r1 - r) / Math.max(1, W); B.put(hx + Math.cos(a) * r, hy + Math.sin(a) * r, C[clamp(Math.round((e < 0.1 ? 5 : 3.6 - 2.8 * e) * (0.45 + 0.55 * t)), 0, 5)], 0.3 + 0.2 * t); } } }
          sword(B, hx + Math.cos(ang) * R * sc, hy + Math.sin(ang) * R * sc, ang + Math.PI, sc, { t: T, lit: x > -0.05 && x < 0.1 ? 1 : 0, eat }); if (x >= 0) { B.chips(f.cx, f.cy, x, 22, { a: S.d > 0 ? -20 : 200, fan: 120, v: 260, s: 3, life: 0.55, R: CeL.G, seed: 12 }); B.chips(f.x, f.y, x, 10, { a: -90, fan: 150, v: 120, s: 2.4, life: 0.5, R: CeL.C, seed: 4 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- BENEDICTION: a hundred paper lanterns
  // They're lying on the floor round the party, out. Every note lights some more. On the last one the floor lets go of them, and they take the hurt up with them.
  // One more: they come down on the enemies.
  {
    CeM.fin('benediction', 1.62, { str: 0, mag: 0.42, all: true, wt: 6, wind: -0.1, keys: [[-0.86, 'raiseUp62', 0.34], [-0.3, 'raiseUp62', 0.3], [0, 'sendC62', 0.16, 'in'], [0.3, 'sendLo62', 0.2]] }, { tail: [[0.86, 'settle', 0.24], [1.12, 'idle', 0.26]], end: 1.1 });
    const NL = 64, spot = (S, i) => S.mem.sp && S.mem.sp[i];
    const make = S => { const L = CeM.us(S), x0 = Math.min(...L.map(u => u.x)) - 60, x1 = Math.max(...L.map(u => u.x)) + 60, y0 = Math.min(...L.map(u => u.y)) - 22, y1 = Math.max(...L.map(u => u.y)) + 18; S.mem.sp = []; for (let i = 0; i < NL; i++) { const h = hash2(i, S.seed, 1), g = hash2(i, S.seed, 2), y = lerp(Math.max(y0, FLOOR_TOP + 6), y1, Math.pow(g, 0.85)); S.mem.sp.push({ x: lerp(x0, x1, (i * 0.618 + h * 0.12) % 1), y, s: lerp(3.4, 6.4, (y - y0) / (y1 - y0)) * (0.8 + 0.45 * hash2(i, S.seed, 3)), k: i % S.nn, w: hash2(i, S.seed, 4), a: (h - 0.5) * 2.4 }); } S.mem.sp.sort((a, b) => a.y - b.y); };
    const lamps = (q, T, S, lo, hi) => {          // (those whose place on the floor is between lo and hi: so nobody stands behind one that's behind them)
      const L = S.at[S.nn], d = S.since(S.nn, T), C = CeM.call(S), F = S.foes; if (!S.mem.sp) return; CeL.sheet(q, B => S.mem.sp.forEach((p, i) => {
        if (d < 0 ? hi == null || p.y <= lo || p.y > hi : hi != null) return; const c = C[p.k] + p.w * 0.24, born = out((T - c) / 0.24); if (T < c) return; const on = S.g[p.k] > 0 ? clamp((T - S.t[p.k] - p.w * 0.16) / 0.12, 0, 1) : 0, dead = S.g[p.k] === 0; let x = p.x, y = p.y - p.s, a = p.a * (1 - on), s = p.s * born;
        if (on > 0) { y -= (3 + 3 * Math.sin(T * 2.4 + i)) * on; } if (dead && T > L + 0.4) return; if (dead && T > L) s *= 1 - (T - L) / 0.4; if (d < 0 && T > L && !(S.g[S.nn] > 0)) { s *= Math.max(0, 1 - (T - L) / 0.4); }
        if (d >= 0 && !dead) { const e = Math.max(0, d - p.w * 0.35), v = 86 + 60 * p.w, up = v * e - 26 * Math.exp(-e * 3) + 26 + 30 * e * e; y -= up; x += Math.sin(e * 1.7 + i) * 9 * Math.min(1, e) + S.d * 14 * e * e; a = Math.sin(e * 2.3 + i) * 0.16;
          if (S.x) { const K = F.length, f = S.foe(F[i % K]), n = Math.floor(i / K), hx = f.cx + ((n * 0.618) % 1 - 0.5) * 78, late = 0.02 * (n % 9), fl = 0.52, u = (T - (S.x + late - fl)) / fl; if (u > 1) return; if (u > -1.2 && y < 60) { const U = clamp(u, 0, 1); x = lerp(hx - S.d * 60, hx, U); y = lerp(-30, f.cy + ((n * 0.37) % 1 - 0.5) * 34, U * U); a = -S.d * 0.5; if (u > 0) B.needle(x - S.d * 14, y - 30, x, y, 1.8, CeL.P, { ex: 1, v: 0.7, peak: 0.9 }); else return; } } if (y < -20) return; }
        B.lamp(x, y, s, { lit: on, a, t: T, seed: i, tail: s > 5 ? 1 : 0 });
      }));
    };
    CeM.add('benediction', {
      start(S) { make(S); }, after: 1.6, quiet: ['x'], stops: { x: 0.1 },
      cam: S => { const L = S.at[S.nn], h = CeM.home(S, 0.7, { max: 1.9 }), r = S.x && CeM.row(S, S.x - 0.3, { max: 1.7, y: 236 }); return [[0.12], h, [L - 0.1, h[1], h[2], h[3] * 1.04, 'lin'], [L + 0.7, h[1] + S.d * 26, 186, 1.34, 'io'], ...(S.x ? [[S.x - 0.62, h[1] + S.d * 40, 180, 1.32, 'lin'], r, [S.x + 0.5, r[1], r[2] + 2, r[3] * 1.02, 'lin'], [S.x + 1.0]] : [[L + 1.1, h[1] + S.d * 30, 182, 1.32, 'lin'], [L + 1.6]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.5], [L + 0.9, 0.5], ...(S.x ? [[S.x + 0.3, 0.44], [S.x + 0.85, 0]] : [[L + 1.5, 0]])]; },
      lit: (T, x, S) => { const d = S.since(S.nn, T), n = CeM.hits(S, S.nn) / S.nn; return S.mem.sp && n && d < 0.9 && (x - S.x0) * S.d < 90 ? { rimL: 0.5 * n, rimR: 0.5 * n } : null; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]),
      foes(S, J) { if (!S.x) return; J.each(i => { if (J.of(i).u.down) return; J.go(i, S.x, { x: J.of(i).x + S.d * 7, t: 0.06, then: 'rest' }); J.go(i, S.x + 0.08, { x: J.of(i).x - S.d * 3, t: 0.06, then: 'rest' }); J.go(i, S.x + 0.16, { x: J.of(i).x + S.d * 6, t: 0.06, then: 'rest' }); J.home(i, S.x + 0.34, 0.3); }); },
      hit(S, i, g, T) {
        const L = CeM.us(S), X = CeM.usX(S); if (i === 'x') { for (let j = 0; j < 5; j++) S.snd('cePop', j, j * 0.045); S.shake(4.4, 0.42, 0); for (const u of S.foes) { const f = S.foe(u); S.light(f.cx, f.cy, 54, [255, 170, 90], 0.24, 0.34); S.rim(f.cx, 70, 0.9, 0.4); } return; } if (i < S.nn) { if (g) { S.snd('ceLit', i); S.light(X, S.y0 - 6, 90, [255, 170, 90], 0.12, 0.4); } return; }
        if (!g) return; S.snd('ceRise'); S.snd('mend', undefined, 0.06); for (const u of L) S.rim(u.x, 50, 0.9, 0.8);
      },
      mid: S => { const Y = [...new Set(CeM.us(S).map(u => Math.round(u.y)))].sort((a, c) => a - c), E = [-999, ...Y, 999]; return E.slice(1).map((y, i) => ({ y: () => (i ? E[i] + 0.6 : Y[0] - 0.6), draw: (q, T) => lamps(q, T, S, E[i], y) })); },
      front(q, T, S) {
        if (S.since(S.nn, T) >= 0) lamps(q, T, S); if (!S.x) return; const x = T - S.x; if (x < 0 || x > 0.8) return; const K = S.foes.length;
        CeL.sheet(q, B => { for (let i = 0; i < NL; i++) { const f = S.foe(S.foes[i % K]), n = Math.floor(i / K), e = x - 0.02 * (n % 9); if (e < 0 || e > 0.6 || n > 13) continue; const hx = f.cx + ((n * 0.618) % 1 - 0.5) * 78, hy = f.cy + ((n * 0.37) % 1 - 0.5) * 34; B.flame(hx, hy + 6 - 14 * e, 15 * (1 - e / 0.3), T, { seed: i, k: clamp(1 - e / 0.3, 0, 1), R: CeL.P }); B.chips(hx, hy, e, 4, { a: -90, fan: 300, v: 90, s: 2.6, life: 0.6, R: CeL.P, seed: i }); } });
      },
    });
  }
}
