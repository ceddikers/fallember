'use strict';
// TESS'S BEST OLD MOVES AGAIN (2026-12-29, docs/plan/91-every-move-again-tess.md): Hawk Dive, Quickdraw, Sunder Shot, and her first ultimate, Falling Star. As js/plus/tess-again-a.js.
if (typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && typeof View !== 'undefined' && !TeM.OLD) {
  const s01 = TeL.s01, out = TeL.out, ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const top = f => [f.x, f.y - (f.up || 0) - f.h * 0.94];

  // ---------------------------------------------------------------- HAWK DIVE: the arrow is a hawk
  // Feathers come to her bow out of the air while she hangs there. What leaves it has wings, and it gets there feet first.
  // One more: she whistles. It doesn't let go: up it goes with them, and there she tells it to drop them.
  {
    TeM.P({ teHdW: { from: 'idle', ff: 6, fb: -5, lean: -1, tip: -12, rEx: -3, rEy: -21, rHx: 3, rHy: -30 }, teHdU: { from: 'idle', ff: 6, fb: -5, lean: -3, tip: -18, rEx: 2, rEy: -27, rHx: 7, rHy: -37 }, teHdD: { from: 'idle', ff: 9, fb: -7, drop: 5, lean: 4, tip: 6, rEx: 5, rEy: -18, rHx: 13, rHy: -14 } });
    TeM.fin('hawkDive', 1.24, { str: 1.35, wt: 13, wind: -0.1, keys: [[-0.5, 'teHdW', 0.14], [-0.34, 'teHdW', 0.1], [-0.2, 'teHdU', 0.14, 'out'], [-0.06, 'teHdD', 0.08, 'in'], [0.34, 'teHdD', 0.2]] }, { tail: [[0.64, 'settle', 0.24], [0.96, 'idle', 0.24]], end: 1.0, note: 'Make the shot Clean for one more hit.' });
    // the hawk at time T: where its breast is, how it holds itself
    const HAWK = (S, T) => {
      const f = S.foe(), m = TeM.shot(S, 0), D = S.d; if (!m || T < m.t || !(S.g[0] > 0 || S.g[0] === undefined)) return null; const L = S.t[0] || S.at[0], s = clamp(TeM.k(f) * 0.98, 0.8, 1.35), tp = top(f), on = [tp[0] - D * 5 * s, tp[1] - 12 * s], d = T - L;
      if (d < 0) { const k = clamp((T - m.t) / Math.max(0.03, L - m.t), 0, 1), e = k * k; return { x: lerp(m.from[0], on[0], e), y: lerp(m.from[1] - 6, on[1], e), s: s * (0.7 + 0.3 * k), up: lerp(24, 74, k), fold: 0.75 * (1 - k), tilt: 50 - 40 * k, claw: k, tail: 0.3 + 0.7 * k, fly: k }; }
      const beat = (t, w = 13) => 30 + 42 * Math.cos(t * w);
      if (!S.x) { if (d < 0.2) return { x: on[0], y: on[1], s, up: 74 - 90 * out(d / 0.2), tilt: 10, claw: 1, tail: 1 }; const u = (d - 0.2) / 0.62; if (u >= 1) return null; return { x: on[0] + D * 150 * u * u - D * 10 * Math.sin(u * 3), y: on[1] - 26 * u - 130 * u * u, s: s * (1 - 0.2 * u), up: beat(d - 0.2), tilt: -16, claw: 0.5 * (1 - u), tail: 0.5, eat: s01((u - 0.45) / 0.5) }; }
      const x = T - S.x, go = S.x - 0.13; if (T < go) return { x: on[0], y: on[1], s, up: beat(d, 13.4), tilt: 4 - 8 * Math.sin(d * 13.4), claw: 1, tail: 0.9, hold: true };
      if (!S.mem.hk) S.mem.hk = [on[0], on[1]]; const h = S.mem.hk, u = (T - go) / 0.85; if (u >= 1) return null; return { x: h[0] - D * 200 * u * (0.3 + 0.7 * u), y: h[1] - 16 * Math.sin(u * 3) - 46 * u * u, s: s * (1 - 0.16 * u), dir: -D, up: x < 0.1 ? 66 : 18 + 12 * Math.sin(x * 7), tilt: -6, claw: 0.7 * (1 - u), tail: 0.7, eat: s01((u - 0.5) / 0.45) };
    };
    PtK.add('hawkDive', {
      after: 0.8, quiet: ['x'], stops: { 0: 0.17, x: 0.18 }, tick(S, T) { TeM.tick(S, T, { noX: true, fly: 0.09, snd: 'teStoop' }); },
      foes(S, J) {
        const i = TeM.me(S, J), L = J.of(i), t0 = S.at[0]; if (!TeM.in(S, 0)) return; if (!S.x) { J.go(i, t0, { x: L.x + S.d * 14, t: 0.09, then: 'rest' }); J.home(i, t0 + 0.4, 0.34); return; }
        const H = Math.min(104, 128 - L.tall * 0.35) * L.w, a = t0 + 0.2, b = S.x - 0.13; J.go(i, t0, { x: L.x + S.d * 12, t: 0.09, then: 'rest' });
        J.carry(i, a, T => { const k = clamp((T - a) / (b - a), 0, 1), q = (T - t0) * 13.4; return { x: L.x + S.d * 12 - S.d * 26 * s01(k), up: H * s01(k * 1.12) - 3.4 * Math.cos(q) * Math.min(1, k * 5), roll: 7 * Math.sin((T - a) * 7), hurt: 1 }; });
        J.go(i, b, { x: L.x - S.d * 14, up: 0, t: 0.13, ease: 'in', then: 'bounce', spin: S.d * 40 }); J.home(i, S.x + 0.74, 0.4);
      },
      ev: S => [[S.at[0] - 0.62, s => s.snd('teFlutter', 0.4)], [S.at[0] - 0.06, s => { if (s.g[0] !== 0) s.snd('teCry', 0); }]].concat(S.x ? [[S.x - 0.5, s => s.snd('teBird', 1)], ...[0.24, 0.7, 1.0].map(d => [S.at[0] + d, s => s.snd('teFlap', 0.7)]), [S.x - 0.13, s => s.snd('teCry', 1)]] : [[S.at[0] + 0.26, s => { if (s.g[0]) s.snd('teFlap', 0.6); }]]),
      cam: S => { const L = S.at[0], X = S.tgt.x, y = S.tgt.y; return [[L - 1.2], TeM.both(S, L - 0.7, { y: 200, pad: 150 }), TeM.both(S, L - 0.05, { y: 196, pad: 140 }), [L + 0.09, X - S.d * 30, y - 62, 2.15, 'out'], [L + 0.3, X - S.d * 28, y - 62, 2.1, 'lin'], ...(S.x ? [TeM.high(S, S.x - 0.55, 168), TeM.high(S, S.x - 0.14, 164, 1.52, 'lin'), [S.x + 0.02, X - S.d * 44, y - 38, 2.1, 'in'], [S.x + 0.5, X - S.d * 44, y - 42, 2.05], [S.x + 0.95]] : [[L + 0.6, X - S.d * 40, y - 70, 1.9], [L + 1.0]])]; },
      hit(S, i, g) { if (!g) return; const f = S.foe(), t = top(f); if (i === 'x') { S.snd('teSlam', 1); S.snd('teFlutter', 1, 0.1); S.shake(7, 0.5); S.rim(f.cx, 90, 0.5, 0.3); for (const s of [1, -1]) Fx.dust({ x: f.x, y: f.y, dir: s, n: 13, t0: View.F.t }); } else { S.snd('teThunk', 0.9); S.snd('teFlap', 1); S.shake(4, 0.34, S.d); S.rim(t[0], 90, 0.7, 0.3); } },
      floor(q, T, S) { const x = S.since('x', T); if (x < 0) return; const f = S.foe(), k = TeM.k(f), fade = 1 - s01((x - 0.8) / 0.5), e = out(x / 0.12); if (fade <= 0) return; if (S.mem.fx == null) S.mem.fx = f.x; q.globalAlpha = fade; for (let i = 0; i < 11; i++) { const h = hash2(i, 3, 79), h2 = hash2(i, 4, 79), a = (i + h * 0.7) / 11 * TAU, L = (30 + 34 * h2) * k * e; let X = S.mem.fx + Math.cos(a) * 7, Y = f.y + 1 + Math.sin(a) * 3; for (let s = 0; s < L; s++) { const b = a + 0.8 * Math.sin(s * 0.21 + i * 2); X += Math.cos(b); Y += Math.sin(b) * 0.33; const w = s < L * 0.4 ? 2 : 1; q.fillStyle = '#100a09'; q.fillRect(Math.round(X), Math.round(Y), w, 1); q.fillStyle = '#8a7460'; q.fillRect(Math.round(X), Math.round(Y) + 1, w, 1); } } },
      front(q, T, S) {
        const f = S.foe(), L = S.at[0], d = S.since(0, T), x = S.since('x', T), D = S.d, m = S.mem.sh && S.mem.sh[0]; TeL.sheet(q, B => {
          TeM.wide(B, S, 0, T);
          // feathers, out of the air and onto the arrow
          if (!(m && m.gone) && T > L - 0.72) { const t = TeM.tip(S); for (let i = 0; i < 13; i++) { const h = n => hash2(i, n, 201), t0 = L - 0.72 + 0.032 * i, u = clamp((T - t0) / 0.3, 0, 1); if (u <= 0) continue; const a = h(1) * TAU + 3.4 * (1 - u) * (i % 2 ? 1 : -1), r = 62 * (1 - u) ** 1.6 * (0.7 + 0.5 * h(2)), al = (0.4 + 0.5 * h(3)) * 22, P = [t[0] - D * al * Math.cos(0.5) * u + Math.cos(a) * r, t[1] - al * 0.5 * u + Math.sin(a) * r * 0.8], b = lerp(a + 2, Math.atan2(-0.6 - 0.5 * (i % 3), -D * 0.9), s01(u)), l = 9 + 6 * h(4); B.vane(P[0], P[1], P[0] + Math.cos(b) * l, P[1] + Math.sin(b) * l, 2.1, TeL.F, { bar: 5 }); } }
          if (m && m.gone === 'shot' && T - m.t < 0.4) B.wake(m.from[0], m.from[1], ...(d >= 0 ? [S.mem.hx || f.x, S.mem.hy || top(f)[1]] : [m.from[0], m.from[1]]), T - m.t, { n: 7, w: 5, R: TeL.F, life: 0.4 });
          if (d >= 0 && S.mem.hx == null) { const p = top(f); S.mem.hx = p[0]; S.mem.hy = p[1] - 12; }
          const H = HAWK(S, T); if (H) B.hawk(H.x, H.y, H.s, H.dir || D, H);
          // what its claws and wings knock loose
          if (d >= 0) { B.fling(S.mem.hx, S.mem.hy + 8, d, 0, {}); for (let i = 0; i < 14; i++) { const h = n => hash2(i, n, 211), life = 1.0 + 0.5 * h(1); if (d > life) continue; const a = (-90 + (h(2) - 0.5) * 230) * D2R, v = 90 + 130 * h(3), e = (1 - Math.exp(-3.4 * d)) / 3.4, X = S.mem.hx + Math.cos(a) * v * e + 9 * Math.sin(d * 5 + i), Y = S.mem.hy + 6 + Math.sin(a) * v * e + 46 * Math.max(0, d - 0.2), b = 1.1 * Math.sin(d * 4 + i * 2) + (i % 2 ? 0 : 3), l = 8 + 4 * h(4); if (d > life * 0.8 && Math.floor(d * 30) % 2) continue; B.vane(X, Y, X + Math.cos(b) * l, Y + Math.sin(b) * l, 1.9, i % 3 ? TeL.F : TeL.K, { bar: 5 }); }
            if (d < 0.24) for (let i = 0; i < 3; i++) { const e = out(d / 0.07), w = 1 - d / 0.24, X = f.cx - D * 12 + D * i * 10, y0 = top(f)[1] + 4; B.needle(X, y0, X + D * 14 * e, y0 + 34 * e * TeM.k(f), 3 * w, TeL.K, { peak: 0.5 }); } }
          if (x >= 0) { B.chips(S.mem.fx || f.x, f.y - 2, x, 24, { a: -90, fan: 170, v: 270, s: 4, w: 40, floor: f.y + 10, life: 0.9, seed: 3, R: TeL.K }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- QUICKDRAW: five colors
  // Every one of the five has feathers of its own color, and every one catches them on the way down and sends them up again.
  // One more: she turns her back on them, and shoots straight up over her shoulder. It comes down on them, and takes them to the floor.
  {
    TeM.P({ teQuT: { from: 'fullUp', fl: 1 }, teQuL: { from: 'looseUp', fl: 1 }, teQuI: { from: 'idle', fl: 1, ff: 5, fb: -5, lean: -2, tip: -2, lHx: 9, lHy: -13, wa: 60, rEx: -6, rEy: -18, rHx: -4, rHy: -11 } });
    TeM.fin('quickdraw', 0.86, { str: 1.0, wt: 11, wind: -0.1, keys: [[-0.56, 'teQuT', 0.12], [-0.36, 'teQuT', 0.1], [-0.33, 'teQuL', 0.03, 'in'], [-0.14, 'teQuI', 0.16, 'out'], [0.3, 'teQuI', 0.2]] }, { tail: [[0.62, 'settle', 0.24], [0.9, 'idle', 0.2]], end: 0.94, note: 'Make all five Clean for one more hit.' });
    const COL = [TeL.L, TeL.B, TeL.R, TeL.A, TeL.K], UP = [[44, 0.42], [52, 0.38], [62, 0.36], [74, 0.38], [100, 0.56]];
    PtK.add('quickdraw', {
      after: 0.7, quiet: ['x'], stops: { 0: 0.05, 1: 0.05, 2: 0.055, 3: 0.06, 4: 0.12, x: 0.09 }, tick(S, T) { TeM.tick(S, T, { noX: true }); if (S.x && T > S.x - 0.36 && !S.mem.bk) { S.mem.bk = TeM.tip(S); S.snd('teHeavy'); } },
      foes(S, J) {
        const i = TeM.me(S, J), L = J.of(i); let any = false; S.at.forEach((t, j) => { if (!TeM.in(S, j)) return; any = true; J.up(i, t, { h: UP[j][0], t: UP[j][1], dx: S.d * [3, -2, 2, -2, 2][j], spin: S.d * [24, -34, 46, -60, 260][j] }); });
        if (S.x) { J.go(i, S.x + 0.005, { up: 0, t: 0.075, ease: 'in', then: 'bounce', spin: 20 }); J.home(i, S.x + 0.72, 0.4); } else if (any) J.home(i, S.at[4] + 1.24, 0.34);
      },
      ev: S => (S.x ? [[S.x - 0.2, s => s.snd('teFall', 1)], [S.x + 0.08, s => { const f = s.foe(); s.snd('teSlam', 0.7); s.shake(6, 0.42); for (const k of [1, -1]) Fx.dust({ x: f.x, y: f.y, dir: k, n: 10, t0: View.F.t }); s.mem.fl = f.x; }]] : []),
      cam: S => { const L = S.at, X = S.tgt.x, y = S.tgt.y, bt = (t, k) => TeM.both(S, t, { y: 206 - 5 * k, pad: 150 - 8 * k }); return [[0.3], bt(L[0] - 0.1, 0), TeM.high(S, L[1], 208, 1.74, 'io', 0.62), TeM.high(S, L[2], 200, 1.66, 'io', 0.68), TeM.high(S, L[3], 194, 1.6, 'io', 0.74), TeM.high(S, L[4] - 0.1, 188, 1.54), TeM.high(S, L[4] + 0.12, 182, 1.6, 'out', 0.86), ...(S.x ? [TeM.high(S, S.x - 0.34, 172, 1.5), TeM.high(S, S.x - 0.04, 174, 1.52, 'lin'), [S.x + 0.09, X - S.d * 44, y - 40, 2.1, 'in'], [S.x + 0.5, X - S.d * 50, y - 42, 2.0], [S.x + 0.9]] : [TeM.high(S, L[4] + 0.5, 190), [L[4] + 0.95]])]; },
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('teThunk', 1); S.shake(3, 0.2); S.rim(f.cx, 90, 0.8, 0.3); } else { S.snd('teThunk', 0.3 + 0.15 * i); S.shake(1.4 + 0.5 * i, 0.2, S.d); S.rim(f.cx, 70, 0.5 + 0.08 * i, 0.24); if (i === 4) S.snd('teFlutter', 1, 0.05); } },
      floor(q, T, S) { const x = S.since('x', T) - 0.08; if (x < 0 || S.mem.fl == null) return; const f = S.foe(), k = TeM.k(f), fade = 1 - s01((x - 0.7) / 0.5), e = out(x / 0.12); if (fade <= 0) return; q.globalAlpha = fade; for (let i = 0; i < 9; i++) { const h = hash2(i, 3, 80), h2 = hash2(i, 4, 80), a = (i + h * 0.7) / 9 * TAU, L = (24 + 30 * h2) * k * e; let X = S.mem.fl + Math.cos(a) * 6, Y = f.y + 1 + Math.sin(a) * 3; for (let s = 0; s < L; s++) { const b = a + 0.8 * Math.sin(s * 0.21 + i * 2); X += Math.cos(b); Y += Math.sin(b) * 0.33; q.fillStyle = '#100a09'; q.fillRect(Math.round(X), Math.round(Y), s < L * 0.4 ? 2 : 1, 1); q.fillStyle = '#8a7460'; q.fillRect(Math.round(X), Math.round(Y) + 1, 1, 1); } } },
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), D = S.d, x = S.since('x', T), y = TeM.y(f), Q = S.mem.q || (S.mem.q = []); TeL.sheet(q, B => {
          for (let i = 0; i < 5; i++) {
            TeM.wide(B, S, i, T); const d = S.since(i, T), m = TeM.shot(S, i), h = hash2(i, 5, 9), off = [(-8 + 5 * i) * D * 0.6, [-3, 5, -9, 2, -2][i]]; if (d < 0) { if (S.g[i] !== 0) TeM.fly(B, S, i, T, [f.cx, y + off[1]], { R: COL[i], wake: { R: COL[i], n: 4 } }); continue; }
            if (!Q[i]) { const r = (f.v.p && f.v.p.roll || 0) * D2R, a = m ? ang(m.from, [f.cx, y + off[1]]) : D > 0 ? 0 : Math.PI, pv = f.v.p && f.v.p.piv || 20, X = off[0], Y = y + off[1] - f.y + (f.up || 0) + pv, c = Math.cos(-r), s = Math.sin(-r); Q[i] = { a: a - r, dx: X * c - Y * s, dy: X * s + Y * c - pv, x: f.cx, y: y + off[1], w: a }; } const p = Q[i];
            if (m && d < 0.4) B.wake(m.from[0], m.from[1], p.x, p.y, d, { R: COL[i], n: 4, w: 1.2 });
            if (!(S.outAt != null && T > S.outAt + 0.5) && !(x > 0.6)) TeM.stuck(B, S, f, p.dx, p.dy, p.a, d, { R: COL[i] });
            // its feathers, burst off as it stops dead
            if (d < 0.8) for (let j = 0; j < 6 + i; j++) { const u = n => hash2(j + i * 20, n, 221), a = p.w + Math.PI + (u(1) - 0.5) * 2.6, v = 110 + (90 + 24 * i) * u(2), e = (1 - Math.exp(-4 * d)) / 4, X = p.x - D * 12 + Math.cos(a) * v * e, Y = p.y + Math.sin(a) * v * e + 60 * d * d, b = a + 5 * d * (u(3) - 0.5) * 4, l = 7 + 3 * u(4); if (d > 0.6 && Math.floor(d * 30) % 2) continue; B.vane(X, Y, X + Math.cos(b) * l, Y + Math.sin(b) * l, 1.7, COL[i]); }
            if (d < 0.2) { const e = out(d / 0.06), w = 1 - d / 0.2, l = (40 + 12 * i) * k; for (const s of [-1, 0, 1]) B.needle(p.x + Math.cos(p.w) * 6, p.y + Math.sin(p.w) * 6, p.x + Math.cos(p.w + s * 0.3) * l * e * (s ? 0.7 : 1), p.y + Math.sin(p.w + s * 0.3) * l * e * (s ? 0.7 : 1), (s ? 2.2 : 3.4) * w, COL[i], { peak: 0.25 }); }
          }
          if (S.x && S.mem.bk) {          // straight up over her shoulder; and down
            const b = S.mem.bk, u = T - S.x + 0.34; if (u >= 0 && u < 0.4) { const l = 1500 * u; if (b[1] - l > -40) B.arrow(b[0], b[1] - l, -Math.PI / 2, { R: TeL.H, sc: 1.3 }); B.wake(b[0], b[1], b[0], Math.max(-20, b[1] - l), u * 0.8, { n: 4, R: TeL.H }); }
            const hy = y - 4, e = T - (S.x - 0.07); if (x < 0 && e >= 0) { const Y = lerp(hy - 190, hy, e / 0.07); B.arrow(f.cx, Y, Math.PI / 2, { R: TeL.H, sc: 2 }); B.wake(f.cx, hy - 230, f.cx, Y, 0.02, { n: 5, w: 2, R: TeL.H }); }
            if (x >= 0) { if (S.mem.xx == null) { S.mem.xx = f.cx; S.mem.xy = hy; S.mem.xr = f.v.p && f.v.p.roll || 0; } if (x < 0.4) B.wake(S.mem.xx, S.mem.xy - 230, S.mem.xx, f.y - (f.up || 0) - 16, x, { n: 6, w: 2.6, R: TeL.H }); if (x < 1.0) B.arrow(f.x, f.y - (f.up || 0) - (x < 0.075 ? 20 : 4), Math.PI / 2, { R: TeL.H, sc: 2, noHead: x > 0.08, bend: Math.sin(x * 60) * 6 * Math.max(0, 1 - x / 0.4) });
              const e2 = x - 0.08; if (e2 >= 0) { B.chips(S.mem.fl || f.x, f.y - 2, e2, 22, { a: -90, fan: 170, v: 260, s: 3.8, w: 36, floor: f.y + 10, life: 0.9, seed: 5 }); for (let j = 0; j < 20; j++) { const u2 = n => hash2(j, n, 231), life = 0.9 + 0.5 * u2(1); if (e2 > life) continue; const a = (-90 + (u2(2) - 0.5) * 170) * D2R, v = 120 + 170 * u2(3), g = (1 - Math.exp(-3 * e2)) / 3, X = (S.mem.fl || f.x) + Math.cos(a) * v * g + 6 * Math.sin(e2 * 6 + j), Y = f.y - 8 + Math.sin(a) * v * g + 60 * Math.max(0, e2 - 0.15), b2 = a + 1.2 * Math.sin(e2 * 5 + j), l = 8 + 3 * u2(4); if (Y > f.y + 6) continue; B.vane(X, Y, X + Math.cos(b2) * l, Y + Math.sin(b2) * l, 1.9, COL[j % 5]); } } }
          }
        });
      },
    });
  }

  // ---------------------------------------------------------------- SUNDER SHOT: like a nut
  // A head like a hammer. It doesn't go in: it stops on them, and they crack, all over.
  // One more: she knocks on her bow, twice, as on a door. On the second one the shell comes off.
  {
    TeM.P({ teSuK: { from: 'knLooseF', lean: 0, tip: 2, lHx: 9, lHy: -17, wa: 14, rEx: 2, rEy: -18, rHx: 2, rHy: -21 }, teSuT: { from: 'knLooseF', lean: 1, tip: 4, lHx: 8, lHy: -17, wa: 14, rEx: 4, rEy: -17, rHx: 8, rHy: -20 } });
    TeM.fin('sunderShot', 1.04, { str: 1.35, wt: 13, wind: -0.1, keys: [[-0.5, 'teSuK', 0.2], [-0.33, 'teSuT', 0.045, 'in'], [-0.22, 'teSuK', 0.09, 'out'], [-0.1, 'teSuK', 0.1], [0, 'teSuT', 0.045, 'in'], [0.3, 'teSuT', 0.2]] }, { tail: [[0.6, 'settle', 0.26], [0.92, 'idle', 0.24]], end: 0.98, note: 'Make the shot Clean for one more hit.' });
    // how near (x, y) is to a crack, and how far that is from where it was hit
    const cell = (x, y, s, sd) => { const X = x / s, Y = y / s, ix = Math.floor(X), iy = Math.floor(Y); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i + 0.15 + 0.7 * hash2(ix + i, iy + j, sd), cy = iy + j + 0.15 + 0.7 * hash2(ix + i, iy + j, sd + 1), d = Math.hypot(X - cx, Y - cy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return (b - a) * s; };
    if (typeof TechniqueFx !== 'undefined') { const a0 = TechniqueFx.act; TechniqueFx.act = function (V, a) { if (a.id === 'sunderShot' && PtK.has(a)) return; return a0.apply(this, arguments); }; }          // (its old light and sound)
    const KNOCK = S => [S.x - 0.33, S.x];
    PtK.add('sunderShot', {
      after: 0.7, quiet: ['x'], stops: { 0: 0.18, x: 0.14 }, tick(S, T) { TeM.tick(S, T, { noX: true, snd: 'teHeavy' }); },
      foes(S, J) { const i = TeM.me(S, J), L = J.of(i); if (!TeM.in(S, 0)) return; J.go(i, S.at[0], { x: L.x + S.d * 13, t: 0.07, then: 'rest' }); if (S.x) { const x0 = L.x + S.d * 13; J.carry(i, S.x - 0.33, T => ({ x: x0 + Math.round(1.6 * Math.sin(T * 95)) * (T < S.x - 0.24 || T > S.x - 0.08 ? 1 : 0.4), up: 0, roll: 0, hurt: 0.6, air: false })); J.go(i, S.x, { x: x0 + S.d * 10, t: 0.12, then: 'rest' }); J.home(i, S.x + 0.6, 0.36); } else J.home(i, S.at[0] + 0.44, 0.34); },
      ev: S => (S.x ? [[S.x - 0.33, s => s.snd('teThunk', 0.1)], [S.x - 0.3, s => s.snd('teCrack', 0.4)]] : []),
      cam: S => { const L = S.at[0], X = S.tgt.x, f = S.foe(); return [...TeM.cam(S, L, { t0: 0.5, z: 1.26, hold: 0.44 }), ...(S.x ? [TeM.both(S, S.x - 0.4, { pad: 104, max: 2 }), TeM.both(S, S.x - 0.04, { pad: 98, max: 2.06 }), [S.x + 0.08, X - S.d * 34, f.cy - 8, 2.2, 'out'], [S.x + 0.5, X - S.d * 34, f.cy - 8, 2.12], [S.x + 0.95]] : TeM.back(S, L + 0.44))]; },
      hit(S, i, g) { if (!g) return; const f = S.foe(), y = TeM.y(f); if (i === 'x') { S.snd('teThunk', 0.2); S.snd('teShell'); S.shake(6, 0.46); S.light(f.cx, y, 70, [255, 180, 80], 0.12, 0.3); S.rim(f.cx, 120, 0.8, 0.4); } else { S.snd('teCrack', 1); S.shake(5, 0.36, S.d); S.light(f.cx - S.d * 10, y, 60, [255, 200, 110], 0.26, 0.26); S.rim(f.cx, 80, 0.6, 0.3); } },
      mid: S => [{ y: S.by(1), draw: (q, T) => {          // the cracks on them, and under the shell when it's gone
        const d = S.since(0, T), x = S.since('x', T); if (d < 0) return; const f = S.foe(), k = TeM.k(f), hx = -4 * k, hy = TeM.y(f) - (f.y - (f.up || 0)), C = Duo.ramp(TeL.B), end = S.outAt == null || S.x ? 1 : 1 - s01((T - S.outAt - 0.3) / 0.4), r = 8 + 260 * k * out(d / 0.4) * (d < 0.4 ? d / 0.4 : 1), sc = clamp(10.5 * Math.sqrt(k), 9, 16);
        if (x >= 0) { const u = 1 - s01((x - 0.05) / 0.75); if (u > 0) AF.onBody(q, f.v, (X, Y) => { const c = cell(X + (Duo.nz(X * 0.2, Y * 0.2) - 0.5) * 4, Y, sc, 40 + S.seed), n = u * (1 - c / (4.4 * u + 0.6)) + 0.16 * (Duo.nz(X * 0.12, Y * 0.12 + 4) - 0.5); return n < 0.06 || (n < 0.3 && bayer(X, Y) > n * 3.4) ? 0 : C[clamp(1.2 + n * 3.6 | 0, 1, 4)]; }); return; }
        if (end <= 0) return; let hot = Math.exp(-d * 6); if (S.x) for (const n of KNOCK(S)) if (T >= n) hot = Math.max(hot, 1 - 0.35 * s01((T - n) / 0.33)); hot = Math.max(0.24, hot) * end;
        AF.onBody(q, f.v, (X, Y) => { const R = Math.hypot(X - hx, Y - hy); if (R > r) return 0; const c = cell(X + (Duo.nz(X * 0.2, Y * 0.2) - 0.5) * 4, Y, sc, 40 + S.seed), w = R > r - 10 ? 0.8 : 1.5; if (c < w) return hot > 0.34 ? C[clamp(2 + hot * 3.6 | 0, 2, 5)] : C[0]; if (c < w + 1 && hot > 0.6 && bayer(X, Y) < hot * 0.7) return C[2]; return c < w + 1.1 ? C[0] : 0; });
      } }],
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), y = TeM.y(f), D = S.d, d = S.since(0, T), x = S.since('x', T), P = [f.cx - D * 9 * k, y];
        // the shell, in pieces: pieces of them, as they looked
        if (x >= 0 && x < 1.0 && f.v.st) {
          const st = S.mem.st || (S.mem.st = Object.assign({}, f.v.st)), w = Math.min(120, (st.w || 60) * (st.sc || 1) * 0.42), hh = f.h; for (let i = 0; i < 17; i++) { const h = n => hash2(i, n, 241), px = (h(1) - 0.5) * w, py = -hh * (0.06 + 0.86 * ((i + h(2)) / 17)), a = Math.atan2(py + hh * 0.5, px || 1) + (h(3) - 0.5) * 0.7, v = 130 + 200 * h(4), X = f.x + px + Math.cos(a) * v * x, Y0 = f.y - (f.up || 0) + py + (Math.sin(a) * v - 60) * x + 330 * x * x, Y = Math.min(Y0, f.y + 8 + 6 * h(5)), on = Y0 > Y, r = (6 + 5 * h(6)) * Math.min(1.3, Math.sqrt(k)) * (x > 0.75 ? 1 - (x - 0.75) / 0.25 : 1), rot = on ? h(7) * 6 : x * (6 + 8 * h(7)) * (h(8) > 0.5 ? 1 : -1); if (r < 1) continue; q.save(); q.translate(Math.round(X), Math.round(Y)); q.rotate(rot); q.beginPath(); for (let j = 0; j < 6; j++) { const b = j / 6 * TAU, l = r * (0.7 + 0.5 * hash2(i, j, 242)); q[j ? 'lineTo' : 'moveTo'](Math.cos(b) * l, Math.sin(b) * l); } q.closePath(); q.fillStyle = '#2a1c14'; q.fill(); q.save(); q.clip(); Duo.blit(q, st, -px, -py, { flip: f.v.flip }); q.restore(); q.lineWidth = 1; q.strokeStyle = x < 0.3 ? '#ffb83c' : '#1c1008'; q.stroke(); q.restore(); }
        }
        TeL.sheet(q, B => {
          TeM.wide(B, S, 0, T); if (d < 0) { TeM.fly(B, S, 0, T, P, { sc: 1.7, R: TeL.B, wake: { n: 6, w: 2.6 } }); return; } const m = TeM.shot(S, 0), a = m ? ang(m.from, P) : D > 0 ? 0 : Math.PI;
          if (m && d < 0.4) B.wake(m.from[0], m.from[1], P[0], P[1], d, { n: 6, w: 2.6 });
          // it stands on them a moment, bounces off and drops
          if (d < 0.9) { const b = Math.max(0, d - 0.06), X = P[0] - D * 74 * b, Y0 = P[1] - 60 * b + 330 * b * b, Y = Math.min(Y0, f.y + 5); if (!(d > 0.7 && Math.floor(d * 30) % 2)) B.arrow(X, Y, Y0 > Y ? (D > 0 ? 0.1 : Math.PI - 0.1) : a - D * 6.2 * b, { sc: 1.7, R: TeL.B, bend: Math.sin(d * 70) * 6 * Math.max(0, 1 - d / 0.2) }); }
          B.chips(P[0], P[1], d, 18, { a: D > 0 ? 180 : 0, fan: 190, v: 230, s: 4, fat: 0.7, R: TeL.K, life: 0.7, seed: 2, floor: f.y + 6 }); if (d < 0.22) B.star(P[0], P[1], 30 * k, 1 - d / 0.22, TeL.B, { a: 20 });
          if (x >= 0) { B.chips(f.cx, y, x, 26, { a: -90, fan: 340, v: 300, s: 3, fat: 0.8, w: 30, h: 40, R: TeL.B, life: 0.8, seed: 8, floor: f.y + 9 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- FALLING STAR: a bow of stars
  // Every arrow of the first four goes through them and on, up, and stays there, a star. Four of them make a bow. The fifth is what it shoots.
  // One more: then the four come down as well, one after the other, all in the same place.
  {
    TeM.P({ teFsU: { from: 'idle', ff: 4, fb: -5, lean: -4, tip: -18, lHx: 8, lHy: -14, wa: 24, rEx: 2, rEy: -26, rHx: 8, rHy: -35 }, teFsO: { from: 'idle', ff: 7, fb: -8, drop: 4, lean: -2, tip: -12, lHx: 11, lHy: -24, wa: -10, rEx: -6, rEy: -23, rHx: -12, rHy: -27 }, teFsD: { from: 'idle', ff: 10, fb: -9, drop: 8, lean: 5, tip: 4, lHx: 11, lHy: -13, wa: 40, rEx: 5, rEy: -16, rHx: 13, rHy: -9 } });
    TeM.fin('fallingStar', 1.16, { str: 1.6, mag: 0.8, wt: 16, wind: -0.1, keys: [[-0.7, 'teFsU', 0.24], [-0.42, 'teFsO', 0.16], [-0.3, 'teFsO', 0.1], [-0.2, 'teFsD', 0.08, 'in'], [0.4, 'teFsD', 0.3]] }, { tail: [[0.8, 'settle', 0.26], [1.12, 'idle', 0.24]], end: 1.18, note: 'Make both releases Clean for one more hit.' });
    // the bow up there: its middle, which way it's aiming, its four stars (tip, limb, limb, tip)
    const BOW = S => S.mem.bow || (S.mem.bow = (() => { const D = S.d, X = S.x0 - D * 4, Y = 123, a = Math.atan2(S.tgt.y - 30 - Y, S.tgt.x - X), P = (u, v) => [X + Math.cos(a) * u - Math.sin(a) * v, Y + Math.sin(a) * u + Math.cos(a) * v]; return { a, P, S: [P(-15, -44), P(5, -21), P(5, 21), P(-15, 44)], nock: P(-17, 0), D }; })());
    const TS = (S, i) => S.t[i] == null ? S.at[i] : S.t[i], FALL = S => [S.x - 0.27, S.x - 0.18, S.x - 0.09, S.x];
    const SKY = (S, q, T) => {
      const x = S.since('x', T), b = BOW(S), L5 = S.at[4], L6 = S.at[5], up = s01((T - L5 - 0.04) / 0.34), gone = S.outAt != null && !S.x ? s01((T - S.outAt) / 0.5) : 0; if (T < S.at[0] || gone >= 1 || x > 0.3) return; const wh = i => (S.x && T >= FALL(S)[i] - 0.1 ? 0 : 1);
      TeL.sheet(q, B => {
        const lit = i => (S.g[i] === 0 ? 0 : s01((T - TS(S, i) - 0.17) / 0.12)) * (1 - gone), sh = T > L5 && T < L6 ? 1 : 0, C = Duo.ramp(TeL.S);
        // its limbs, as soon as both ends are there; the string, drawn back once the fifth is on it
        const limb = (i, j, k, w) => { if (k > 0) { const p = b.S[i], r = b.S[j]; B.needle(p[0], p[1], lerp(p[0], r[0], k), lerp(p[1], r[1], k), w, TeL.S, { peak: 0.5, v: 0.55 + 0.35 * up, ex: 0.4 }); } }; for (let i = 0; i < 3; i++) { const k = Math.min(lit(i), lit(i + 1)) * wh(i) * wh(i + 1); if (k > 0) { limb(i, i + 1, k, 1.3 + 1.5 * up); } }
        if (S.g[4] !== 0) { const k = Math.min(lit(0), lit(3)) * wh(0) * wh(3) * up; if (k > 0) { const pull = T < L6 - 0.1 ? 26 * s01((T - L5 - 0.12) / 0.2) : 26 * Math.max(0, 1 - (T - L6 + 0.1) / 0.03) + 5 * Math.sin((T - L6) * 60) * Math.exp(-Math.max(0, T - L6) * 9), n = b.P(-17 - pull, 0); for (const i of [0, 3]) { const p = b.S[i]; B.needle(p[0], p[1], n[0], n[1], 1.1, TeL.S, { peak: 0.5, v: 0.8 * k, ex: 0.3 }); } if (T > L5 + 0.1 && T < L6 - 0.1) { const h = b.P(14 - pull, 0), r = 13 + 3 * Math.sin(T * 40); B.needle(n[0], n[1], h[0], h[1], 3, TeL.S, { peak: 0.8, v: 1 }); B.star(h[0], h[1], r * s01((T - L5 - 0.1) / 0.1), 1, TeL.S, { a: b.a / D2R, tall: 0.6 }); } } }
        for (let i = 0; i < 4; i++) { const k = lit(i) * wh(i), tw = 1 + 0.16 * Math.sin(T * 9 + i * 2), z = (S.x && T > FALL(S)[i] - 0.3) ? 1.5 : 1; if (k > 0) { B.star(b.S[i][0], b.S[i][1], (12 + 4 * up) * tw * z, k, TeL.S, { a: 0 }); B.dia(b.S[i][0], b.S[i][1], 3.4, 3.4, 0, C, 1); } }
      });
    };
    const SHARD = ['#0a1430', '#14284e', '#1f4e7c', '#3682a4', '#7accc6', '#dcfaea', '#ffffff'];          // (star blue, a step darker: where they all meet it burned out to white)
    PtK.add('fallingStar', {
      after: 0.8, quiet: ['x'], stops: { 0: 0.05, 1: 0.04, 2: 0.04, 3: 0.06, 5: 0.17, x: 0.2 }, tint: '#070b22', tick(S, T) { TeM.tick(S, T, { noX: true, also: [1, 2, 3], snd: 'teLoose' }); },
      foes(S, J) {
        const i = TeM.me(S, J), L = J.of(i); for (let j = 0; j < 4; j++) if (TeM.in(S, j)) J.go(i, S.at[j], { x: L.x + S.d * (4 + 3 * j), t: 0.06, then: 'rest' }); if (TeM.in(S, 3)) J.home(i, S.at[3] + 0.3, 0.4); if (TeM.in(S, 5)) { J.up(i, S.at[5] + 0.05, { h: 44, t: 0.24, dx: S.d * 12, spin: S.d * 30 }); if (!S.x) J.home(i, S.at[5] + 0.9, 0.4); }
        if (S.x) { const F = FALL(S); F.forEach((t, j) => { if (j < 3) J.go(i, t, { up: 9 + 3 * j, t: 0.045, x: L.x + S.d * (8 + 4 * (j % 2)), then: 'fall', spin: (j % 2 ? -1 : 1) * 16 }); }); J.up(i, S.x + 0.05, { h: 78, t: 0.36, dx: S.d * 18, spin: S.d * 300 }); J.home(i, S.x + 1.06, 0.42); }
      },
      ev: S => [...[0, 1, 2, 3].map(i => [S.at[i] + 0.16, s => { if (s.g[i] !== 0) s.snd('teStarUp', i); }]), [S.at[4] + 0.06, s => { if (s.g[4]) s.snd('teStarAll'); }], [S.at[5] - 0.1, s => s.snd('teStarFall')]].concat(S.x ? FALL(S).flatMap((t, i) => [[t - 0.1, s => s.snd('teStarFall')], ...(i < 3 ? [[t, s => { const f = s.foe(); s.snd('teStarUp', i); s.shake(3, 0.16); s.rim(f.cx, 80, 0.6, 0.2); }]] : [])]) : []),
      dark: S => { const E = (S.x || S.at[5]) + 0.4; return [[S.at[0] - 0.5, 0], [S.at[0] + 0.1, 0.36], [S.at[4] - 0.1, 0.5], [S.at[4] + 0.3, 0.72], [S.at[5], 0.66], [E, 0.6], [E + 0.6, 0]]; },
      cam: S => { const a = S.at, X = S.tgt.x, y = S.tgt.y, b = lerp(S.x0, X, 0.5); return [[0.4], TeM.both(S, a[0] - 0.12, { y: 210 }), [a[1], b, 182, 1.3, 'io'], [a[4] - 0.2, b, 180, 1.27, 'lin'], [a[4] + 0.3, b, 175, 1.25, 'io'], [a[5] - 0.1, b, 175, 1.28, 'lin'], [a[5] + 0.03, X - S.d * 40, y - 48, 1.9, 'in'], [a[5] + 0.36, X - S.d * 44, y - 52, 1.8, 'lin'], ...(S.x ? [[S.x - 0.42, b, 176, 1.26, 'io'], [S.x - 0.1, b + S.d * 8, 178, 1.29, 'lin'], [S.x + 0.03, X - S.d * 40, y - 52, 1.84, 'in'], [S.x + 0.7, X - S.d * 44, y - 58, 1.72], [S.x + 1.2]] : [[a[5] + 0.9]])]; },
      hit(S, i, g) {
        if (!g || i === 4) return; const f = S.foe(); if (i === 'x' || i === 5) { const x = i === 'x'; S.snd('teStarHit', x ? 1 : 0.6); S.snd('teSlam', x ? 1 : 0.5, 0.02); S.shake(x ? 9 : 6, x ? 0.6 : 0.44); S.light(f.cx, f.cy, x ? 130 : 90, [170, 240, 220], 0.26, 0.5); S.rim(f.cx, 150, 1, 0.45); for (const s of [1, -1]) Fx.dust({ x: f.x, y: S.tgt.y, dir: s, n: x ? 14 : 9, t0: View.F.t }); S.mem['p' + i] = [f.cx, S.tgt.y]; } else { S.snd('teThunk', 0.3 + 0.1 * i); S.shake(1.6, 0.16, S.d); S.rim(f.cx, 60, 0.5, 0.2); }
      },
      back(q, T, S) { SKY(S, q, T); },
      floor(q, T, S) { for (const [i, w] of [[5, 0.8], ['x', 1.25]]) { const x = S.since(i, T), p = S.mem['p' + i]; if (x < 0 || !p) continue; const fade = 1 - s01((x - 0.8) / 0.6), e = out(x / 0.12); if (fade <= 0) continue; q.globalAlpha = fade; for (let j = 0; j < 12; j++) { const h = hash2(j, 3, 81), h2 = hash2(j, 4, 81), a = (j + h * 0.7) / 12 * TAU, L = (30 + 40 * h2) * w * e; let X = p[0] + Math.cos(a) * 7, Y = p[1] + 1 + Math.sin(a) * 3; for (let s = 0; s < L; s++) { const b = a + 0.8 * Math.sin(s * 0.2 + j * 2); X += Math.cos(b); Y += Math.sin(b) * 0.33; const W = s < L * 0.4 ? 2 : 1; q.fillStyle = '#080c18'; q.fillRect(Math.round(X), Math.round(Y), W, 1); q.fillStyle = x < 0.5 ? '#6cc4c4' : '#3480a8'; q.fillRect(Math.round(X), Math.round(Y) + 1, W, 1); } } q.globalAlpha = 1; } },
      front(q, T, S) {
        const f = S.foe(), k = TeM.k(f), D = S.d, b = BOW(S), y = TeM.y(f), x = S.since('x', T); TeL.sheet(q, B => {
          for (let i = 0; i < 4; i++) {          // through them, and up to its place
            if (i === 0) TeM.wide(B, S, 0, T); const d = S.since(i, T), P = [f.cx, y - 4 + 3 * i]; if (d < 0) { if (S.g[i] !== 0 && TeM.shot(S, i)) TeM.fly(B, S, i, T, P, { R: TeL.S, wake: { R: TeL.S, n: 4 } }); continue; } const m = TeM.shot(S, i), H = S.mem['h' + i] || (S.mem['h' + i] = P); if (m && d < 0.36) B.wake(m.from[0], m.from[1], H[0], H[1], d, { R: TeL.S, n: 4 });
            if (d < 0.2) { const u = d / 0.2; B.star(H[0], H[1], 20 * k * (1 - u), 1 - u, TeL.S, { a: 45 }); } const s = b.S[i], C = SiL.curve([H, [H[0] + D * 54, H[1] - 26], [H[0] + D * 20, lerp(H[1], s[1], 0.66)], s], 40), u = clamp(d / 0.22, 0, 1), e = u * u * (3 - 2 * u); if (d < 0.5) B.band(C.map(p => [p[0], p[1], 1]), 3, TeL.S, { from: Math.max(0, e - 0.5, (d - 0.2) / 0.3), to: e, k: 1 - s01((d - 0.24) / 0.26), sheer: 0.2 }); if (u < 1) { const p = C[Math.round(e * 40)]; B.star(p[0], p[1], 9, 1, TeL.S); }
          }
          TeM.wide(B, S, 4, T); const m4 = TeM.shot(S, 4), L5 = S.at[4], L6 = S.at[5];
          if (m4 && S.g[4] !== 0) { const d = T - m4.t, u = clamp(d / 0.16, 0, 1), n = b.P(-14, 0), X = lerp(m4.from[0], n[0], u), Y = lerp(m4.from[1], n[1], u); if (u < 1) B.arrow(X, Y, ang(m4.from, n), { R: TeL.S, sc: 1.2 }); B.wake(m4.from[0], m4.from[1], X, Y, Math.max(0, d - 0.12), { R: TeL.S, n: 5, w: 1.4 }); }
          // a star, down out of the bow
          const fall = (from, t, big, sd) => { const to = [f.cx, y], d = T - t; if (d < -0.1) return; if (d < 0) { const u = (d + 0.1) / 0.1, p = [lerp(from[0], to[0], u), lerp(from[1], to[1], u)]; B.needle(lerp(from[0], p[0], 0.2), lerp(from[1], p[1], 0.2), p[0], p[1], 9 * big, TeL.S, { peak: 0.92, v: 0.9 }); B.star(p[0], p[1], 26 * big, 1, TeL.S, { a: 0 }); } };
          const land = (p, d, w, sd, from) => { if (d < 0 || d > 0.8) return; const u = d / 0.5, e = out(d / 0.1), Y = p[1]; if (d < 0.3) { const v = 1 - d / 0.3, a = Math.atan2(from[1] - Y + 26, from[0] - p[0]); B.needle(p[0] + Math.cos(a) * 190 * (0.3 + d), Y - 26 + Math.sin(a) * 190 * (0.3 + d), p[0], Y - 26, 8 * w * v, TeL.S, { peak: 0.9, v: 0.8 }); } if (u < 1) { for (let i = 0; i < 9; i++) { const h = hash2(i, sd, 7), a = (-174 + 168 * (i + 0.3 * h) / 8.3) * D2R, l = (44 + 60 * h) * w * k * e, r0 = l * s01(u) * 0.8; TeL.thorn(B, p[0], Y - 3, a, r0, l, (6 + 3.6 * h) * w * (1 - 0.8 * s01((u - 0.2) / 0.8)), Duo.ramp(SHARD), s01((d - 0.12) / 0.4), 4); } B.star(p[0], Y - 24, 40 * w * k * (1 - 0.4 * u), 1 - s01(u), TeL.S, { a: 0, tall: 1.4 }); } B.chips(p[0], Y - 2, d, Math.round(16 * w), { a: -90, fan: 170, v: 260 * w, s: 3.4, fat: 0.6, w: 40, floor: Y + 10, life: 0.8, seed: sd, R: TeL.S }); };
          if (S.g[4] > 0 || S.g[5] > 0) { fall(b.P(10, 0), L6, S.g[4] > 0 ? 1 : 0.7, 1); if (S.mem.p5) land(S.mem.p5, S.since(5, T), S.g[4] > 0 ? 0.9 : 0.6, 1, b.P(0, 0)); }
          if (S.x) { FALL(S).forEach((t, i) => { fall(b.S[i], t, i < 3 ? 0.7 : 1.2, i + 2); const d = T - t; if (i < 3 && d >= 0 && d < 0.2) { const u = d / 0.2; B.star(f.cx, y, 34 * k * (1 - 0.6 * u), 1 - u, TeL.S, { a: 30 * i }); } }); if (S.mem.px) land(S.mem.px, x, 1.4, 5, b.S[3]); }
        });
      },
    });
  }
}
