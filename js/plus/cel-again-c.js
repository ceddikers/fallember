'use strict';
// CELESTIA'S LAST OLDER SONGS AGAIN (2026-12-29, docs/plan/91-every-move-again-celestia.md): Vespers, Vigil, her first ultimate Daybreak, and one more feather for The Black Peacock. Notes and keys are as they were.
if (typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && typeof View !== 'undefined' && !CeM.OLD) {
  const s01 = CeL.s01, out = CeL.out, GOLD = [255, 210, 130];
  CeM.P({
    // shaking a cloth out: the free hand up behind her, then thrown forward and down
    ceShkG: { from: 'settle', ff: 3, ffy: 2, fb: -6, drop: 2, lean: -4, tip: -8, lEx: -5, lEy: -25, lHx: -11, lHy: -32, rHx: 7, rHy: -17, wa: -98, pull: -0.6, glow: 0.5 },
    ceShk: { from: 'settle', ff: 10, fb: -8, drop: 5, lean: 5, tip: 7, lEx: 8, lEy: -20, lHx: 15, lHy: -20, rHx: 5, rHy: -16, wa: -112, pull: 1, glow: 0.8 },
    ceShkF: { from: 'settle', ff: 9, fb: -7, drop: 4, lean: 3, tip: 4, lEx: 7, lEy: -18, lHx: 14, lHy: -15, rHx: 6, rHy: -16, wa: -104, pull: -0.5, glow: 0.7 },
    // blowing candles out: a big breath, up on her toes, and then all of it, her hand by her mouth
    ceBrU: { from: 'settle', ff: 3, fb: -3, fby: 2, drop: -1, lean: -3, tip: -10, lEx: 3, lEy: -22, lHx: 4, lHy: -27, wa: -92, pull: -0.4 },
    ceBr: { from: 'settle', ff: 8, fb: -6, fby: 2, drop: 4, lean: 6, tip: 9, lEx: 8, lEy: -20, lHx: 11, lHy: -27, rHx: 7, rHy: -16, wa: -108, pull: 0.8 },
  });

  // ---------------------------------------------------------------- VESPERS: she draws the evening
  // It hangs on brass rings on a rail over the party, dark blue, with stars on it. Each note she plays leaves a piece of rail with its rings; each one she plays back pulls a stretch of the evening along it. On the last one it goes round them once.
  // One more: she takes it down, and shakes it out.
  {
    CeM.fin('vespers', 1.42, { str: 0, mag: 0.55, wt: 7, wind: -0.1, keys: [[-0.66, 'ceShkG', 0.26], [-0.2, 'ceShkG', 0.3], [0, 'ceShk', 0.1, 'in'], [0.14, 'ceShkF', 0.12, 'out'], [0.46, 'settle', 0.24]] }, { tail: [[0.76, 'settle', 0.22], [1.02, 'idle', 0.26]], end: 1.02 });
    const V2 = ['#050512', '#0c0e2c', '#171c4c', '#2a3274', '#46529c', '#7c8ace', '#d4dcff'], R0 = S => { const L = CeM.us(S), x0 = Math.min(...L.map(u => u.x)) - 66, x1 = Math.max(...L.map(u => u.x)) + 66, y0 = Math.min(...L.map(u => u.y)); return { x0, x1, y: Math.max(92, y0 - 112), h: Math.min(112, y0 - Math.max(92, y0 - 112) - 6), w: (x1 - x0) / S.nn }; };
    const hand = S => { const v = S.v, p = v.p; if (!p) return [v.x, v.y - 24]; const G = healRig(p), f = (v.flip ? -1 : 1) * (p.fl > 0.5 ? -1 : 1); return [v.x + f * G.handL.x, v.y + (v.lift || 0) + G.handL.y]; }, off = S => S.x - 0.7;
    const rail = (B, R, S, T) => { const W = Duo.ramp(CeL.B), C = CeM.call(S), end = S.x ? S.x - 0.2 : S.at[S.nn] + 1.05, gone = clamp((T - end) / 0.3, 0, 1); if (gone >= 1) return; for (let i = 0; i < S.nn; i++) { if (T < C[i]) continue; const e = out((T - C[i]) / 0.2) * (1 - gone), a = R.x0 + i * R.w; for (let x = 0; x < R.w * e; x += 1) { B.put(a + x, R.y, W[4], 0.4); B.put(a + x, R.y + 1, W[3], 0.4); B.put(a + x, R.y + 2, W[1], 0.4); } const g = S.g[i] > 0 && (!S.x || T < off(S)) ? CeM.pop((T - S.t[i]) / 0.34) : 0; for (let j = 0; j < 4; j++) { const rx = a + (g ? (j + 0.5) / 4 * R.w * g : 4 + j * 4.4) * (g ? 1 : 1), sw = Math.sin(T * 14 + j) * 1.2 * Math.max(0, 1 - (T - C[i]) / 0.4); if (rx > a + R.w * e) continue; for (let k = 0; k < TAU; k += 0.35) B.put(rx + Math.cos(k) * 2.7 + sw * 0.5, R.y + 3 + Math.sin(k) * 3.4, W[k > Math.PI ? 5 : 2], 0.45); } } for (const s of [0, 1]) { const X = s ? R.x0 + R.w * S.nn : R.x0; if (s ? T > C[S.nn - 1] : T > C[0]) B.blob(X, R.y + 1, 3.6, 3.6, 0, (u, v, e) => W[e > 0.7 ? 1 : v < -0.2 ? 5 : 3], 0.5); } };
    const evening = (q, T, S) => {
      const R = R0(S), L = S.at[S.nn], end = S.x ? off(S) : L + 0.72, back = S.x ? 0 : s01((T - end) / 0.4); if (T < (CeM.call(S)[0] || 0)) return;
      CeL.sheet(q, B => { rail(B, R, S, T); if (S.x && T >= off(S) || back >= 1) return; for (let i = 0; i < S.nn; i++) { if (!(S.g[i] > 0)) continue; const p = T - S.t[i], e = CeM.pop(p / 0.34) * (1 - back), a = lerp(R.x0 + i * R.w, R.x0, back), w = Math.max(4, R.w * e), dr = out(p / 0.24); B.cloth([[a, R.y + 6], [a + w * 0.5, R.y + 6 + 1.5 * (1 - Math.min(1, e))], [a + w, R.y + 6]], () => R.h * dr, V2, { folds: 3, t: T, seed: i * 3 + 1, star: 0.42, sway: 16 * Math.exp(-p * 3) * Math.sin(p * 9), lit: 1.4 * Math.max(0, 1 - p / 0.2) }); } });
    };
    const whip = (S, T) => {          // the top edge of it once it's in her hand
      const x = T - S.x, R = R0(S), H = hand(S), f = S.foe(CeM.who(S)), d = S.d, n = 16, tk = s01((x + 0.7) / 0.32), P = []; for (let i = 0; i <= n; i++) { const s = i / n, r = [lerp(R.x0, R.x1, s), R.y + 6], bk = [H[0] - d * (6 + 62 * s) , H[1] - 4 - 30 * Math.sin(s * 2.1) + 24 * s * s + Math.sin(T * 7 - s * 5) * 3 * s], u = clamp((x + 0.13 - s * 0.055) / 0.085, 0, 1), e = u * u * (3 - 2 * u), tx = f.cx + d * 12, ty = f.cy, w = Math.sin(clamp(u, 0, 1) * Math.PI), fw = [lerp(H[0], tx, s), lerp(H[1], ty, s) - Math.sin(s * Math.PI) * 14 - w * 46 * s]; let X = lerp(r[0], bk[0], tk), Y = lerp(r[1], bk[1], tk) + Math.sin(tk * Math.PI) * 20; X = lerp(X, fw[0], e); Y = lerp(Y, fw[1], e); if (x > 0.05) { const z = x - 0.05; Y += 210 * z * z * (0.3 + s) + Math.sin(s * 9 - z * 26) * 7 * Math.exp(-z * 5) * s; X = lerp(X, H[0] + d * 20, 0.35 * s01(z / 0.4) * s); } P.push([X, Y]); } return P;
    };
    CeM.add('vespers', {
      after: 1.2, quiet: ['x'], stops: { x: 0.12 }, tint: '#070a22',
      cam: S => { const L = S.at[S.nn], h = CeM.home(S, 0.6, { max: 1.6, y: 226, pad: 250, x: S.d * 22 }), w = S.x && S.foe(CeM.who(S)); return [[0.12], h, [L - 0.1, h[1], h[2] + 4, h[3] * 1.05, 'lin'], [L + 0.3, h[1], h[2] + 10, h[3] * 1.12, 'io'], [L + 0.62, h[1], h[2] + 10, h[3] * 1.12, 'lin'], ...(S.x ? [[S.x - 0.34, h[1] + S.d * 34, h[2] + 4, h[3] * 1.02, 'io'], [S.x - 0.12, h[1] + S.d * 40, h[2] + 4, h[3] * 1.02, 'lin'], [S.x + 0.05, w.cx - S.d * 62, w.cy - 4, 1.62, 'out'], [S.x + 0.5, w.cx - S.d * 58, w.cy - 2, 1.64, 'lin'], [S.x + 0.96]] : [[L + 1.2]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.42], [L + 0.6, 0.46], ...(S.x ? [[S.x + 0.2, 0.36], [S.x + 0.8, 0]] : [[L + 1.2, 0]])]; },
      lit: (T, x, S) => { const d = S.since(S.nn, T); if (d < 0 || (x - S.x0) * S.d > 90) return null; const k = s01(d / 0.2) * (1 - s01((d - 0.7) / 0.4)); return { rimL: 0.7 * k, rimR: 0.7 * k }; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]).concat(S.x ? [[S.x - 0.68, () => S.snd('ceCurtain', 3), 'x']] : []),
      foes(S, J) { if (!S.x) return; const i = CeM.me(S, J); J.go(i, S.x, { x: J.of(i).x + S.d * 17, t: 0.07, up: 6, spin: 10 }); J.home(i, S.x + 0.46, 0.3); },
      hit(S, i, g, T) { if (i === 'x') { const f = S.foe(CeM.who(S)); S.snd('ceShake'); S.shake(4, 0.28, S.d); S.rim(f.cx, 90, 0.9, 0.3); S.light(f.cx, f.cy, 60, [150, 170, 255], 0.3, 0.26); return; } if (i < S.nn) { if (g) S.snd('ceCurtain', i); return; } if (g) { S.snd('ceCurtain', 4); for (const u of CeM.us(S)) S.rim(u.x, 40, 0.8, 0.7); } },
      mid: S => [{ y: () => Math.min(...CeM.us(S).map(u => u.y)) - 5, draw: (q, T) => evening(q, T, S) }],
      front(q, T, S) {
        const R = R0(S), d = S.since(S.nn, T), y1 = Math.max(...CeM.us(S).map(u => u.y)) + 8;
        // round them, once: it goes by in front of them, thin enough to see them through it
        if (d > -0.05 && d < 0.62) { const u = clamp((d + 0.05) / 0.62, 0, 1), a = lerp(R.x0 - 80, R.x1 + 30, u), w = 86 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05)); if (w > 6) CeL.sheet(q, B => B.cloth([[a, R.y + 30], [a + w * 0.5, R.y + 22], [a + w, R.y + 30]], s => (y1 - R.y - 34) * (0.92 + 0.08 * Math.sin(s * 9)), V2, { folds: 3, t: T, seed: 5, star: 0.5, sway: -26, f: (s, h) => bayer(Math.round(s * w), Math.round(h * 90)) > 0.34 })); }
        // and what stays on them: a few stars each
        if (d > 0.2 && d < 1.0) CeL.sheet(q, B => CeM.us(S).forEach((u, j) => { const c = CeM.stand(u); for (let i = 0; i < 5; i++) { const e = d - 0.2 - 0.05 * i - 0.06 * j; if (e < 0 || e > 0.5) continue; const a = i * 2.4 + j; B.star(c.x + Math.cos(a) * 15 * c.k, c.y - 24 * c.k + Math.sin(a) * 19 * c.k, 7.5 * Math.sin(Math.PI * e / 0.5), 1, CeL.M, { a: 0 }); } }));
        if (!S.x || T < off(S)) return; const x = T - S.x; if (x > 0.75) return; const P = whip(S, T), eat = clamp((x - 0.26) / 0.4, 0, 1), tk = s01((x + 0.7) / 0.32), f = S.foe(CeM.who(S));
        CeL.sheet(q, B => { B.cloth(P, s => lerp(R.h, 30 - 9 * s, tk), V2, { folds: lerp(12, 5, tk), t: T * 2, seed: 2, star: 0.42, f: eat > 0 ? (s, h) => hash2(Math.round(s * 40), Math.round(h * 9), 4) > eat * 1.1 : null }); if (x < 0) return; B.chips(f.cx, f.cy, x, 14, { a: S.d > 0 ? 0 : 180, fan: 200, v: 170, s: 2.4, life: 0.5, R: V2, seed: 6 }); if (x < 0.2) B.star(f.cx, f.cy, 34 * (1 - x / 0.2), 1, CeL.M, { a: 0.4 }); for (let i = 0; i < 9; i++) { const h = hash2(i, 3, 5), a = i * 2.4, v = 60 + 90 * h, k = 1 - x / 0.7; if (k > 0) B.star(f.cx + Math.cos(a) * v * x, f.cy + Math.sin(a) * v * x * 0.7 + 60 * x * x, 6 * k * (0.5 + h), 1, CeL.G, { a: 0 }); } });
      },
    });
  }

  // ---------------------------------------------------------------- VIGIL: candles round whoever has fallen
  // One for each note. When she plays it back it's lit. On the last note the flames all lean in, and the smoke takes hold of them and gets them up.
  // One more: she takes a big breath and blows them out. All five go over to an enemy.
  {
    CeM.fin('vigil', 1.5, { str: 0, mag: 0.75, wt: 8, wind: -0.1, keys: [[-0.8, 'ceBrU', 0.3], [-0.42, 'ceBr', 0.12, 'in'], [-0.1, 'ceBr', 0.2], [0.2, 'settle', 0.3]] }, { tail: [[0.7, 'settle', 0.24], [0.98, 'idle', 0.26]], end: 0.98 });
    const N = S => S.nn || 5, who = S => (S.mem.dn && S.mem.dn.length ? S.mem.dn : [S.tgt.side === 'enemy' ? S.a.actor : S.tgt]), seat = (S, u, i) => { const a = -Math.PI / 2 + (i + 0.5) / N(S) * TAU * 1.0 + 0.2, r = 33; return [u.x + Math.cos(a) * r, u.y - 1 + Math.sin(a) * r * 0.42, Math.sin(a)]; }, HI = [15, 21, 12, 18, 14];
    const candles = (q, T, S, u, side) => {
      const L = S.at[S.nn], C = CeM.call(S), end = S.x ? S.x + 0.34 : L + 0.85, dn = clamp((T - end) / 0.3, 0, 1); if (dn >= 1) return; const bl = S.x ? S.x - 0.42 : 1e9;
      CeL.sheet(q, B => { for (let i = 0; i < N(S); i++) { const p = seat(S, u, i); if ((p[2] < 0) !== (side < 0) || T < C[i]) continue; const h = HI[i % 5] * CeM.pop((T - C[i]) / 0.24) * (1 - dn), g = S.g[i], lit = g > 0 ? clamp((T - S.t[i]) / 0.08, 0, 1) * (T > bl + 0.02 * i ? 0 : 1) : 0, near = clamp((T - L + 0.3) / 0.25, 0, 1) * clamp((L + 0.9 - T) / 0.3, 0, 1); if (g === 0 && T > S.t[i] + 0.3) continue; const kick = g > 0 ? Math.max(0, 1 - (T - S.t[i]) / 0.24) : 0; B.candle(p[0], p[1], h, { lit, t: T, seed: i + 1, w: 2.8, f: 11 + 9 * kick + 7 * near, lean: near * clamp((u.x - p[0]) / 40, -0.7, 0.7) }); if (T > bl + 0.1) { const e = T - bl - 0.1; for (let k = 0; k < 9; k++) { const s = e * 26 - k * 2.6; if (s > 0) B.dot(p[0] + Math.sin(s * 0.22 + i) * 2.4 * Math.min(1, s / 12) + S.d * s * 0.3, p[1] - h - 2 - s, 0.5 - k * 0.04 - e * 0.3, Duo.ramp(CeL.S)); } } } });
    };
    CeM.add('vigil', {
      start(S) { S.mem.dn = S.F.units.filter(u => u.side === 'hero' && u.down && !u.off); }, after: 1.1, quiet: ['x'], stops: { x: 0.12 },
      cam: S => { const L = S.at[S.nn], W = who(S), u = W[0], x = lerp(S.x0, u.x, 0.62), y = lerp(S.y0, u.y, 0.5) - 34, z = clamp(Math.min(AW / (Math.abs(u.x - S.x0) + 180), AH / (Math.abs(u.y - S.y0) + 160)), 1.35, 2.5), w = S.x && S.foe(CeM.who(S)); return [[0.12], [0.6, x, y, z, 'io'], [L - 0.2, x, y, z * 1.05, 'lin'], [L + 0.1, u.x, u.y - 34, z * 1.16, 'io'], [L + 0.6, u.x, u.y - 38, z * 1.1, 'lin'], ...(S.x ? [[S.x - 0.74, x + S.d * 26, y - 2, z * 0.92, 'io'], [S.x - 0.42, x + S.d * 30, y - 2, z * 0.92, 'lin'], [S.x - 0.02, w.cx - S.d * 40, w.cy, 1.95, 'io'], [S.x + 0.46, w.cx - S.d * 34, w.cy, 1.98, 'lin'], [S.x + 0.92]] : [[L + 1.1]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.58], [L + 0.1, 0.6], [L + 0.7, 0.42], ...(S.x ? [[S.x - 0.42, 0.42], [S.x - 0.2, 0.62], [S.x + 0.1, 0.4], [S.x + 0.7, 0]] : [[L + 1.1, 0]])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]).concat(S.x ? [[S.x - 0.44, () => S.snd('ceBreath'), 'x']] : []),
      lit: (T, x, S) => { const n = CeM.hits(S, S.nn) / N(S), W = who(S); if (!n || S.x && T > S.x - 0.42) return null; return W.some(u => Math.abs(u.x - x) < 16) ? { rimL: 0.8 * n, rimR: 0.8 * n } : null; },
      foes(S, J) { if (!S.x) return; const i = CeM.me(S, J); J.go(i, S.x, { x: J.of(i).x + S.d * 16, t: 0.1, then: 'rest' }); J.home(i, S.x + 0.46, 0.32); },
      hit(S, i, g, T) { const W = who(S); if (i === 'x') { const f = S.foe(CeM.who(S)); S.snd('cePale'); S.shake(4, 0.34, S.d); S.light(f.cx, f.cy, 74, GOLD, 0.3, 0.36); S.rim(f.cx, 100, 1, 0.4); return; } if (i < S.nn) { if (g) { S.snd('ceMatch', i); for (const u of W) { const p = seat(S, u, i); S.light(p[0], p[1] - 18, 34, GOLD, 0.26, 0.3); } } return; } if (g) { S.snd('mend'); S.snd('ceRise'); for (const u of W) { S.light(u.x, u.y - 26, 66, GOLD, 0.3, 0.8); S.rim(u.x, 40, 1, 0.9); } } },
      mid: S => who(S).flatMap(u => [{ y: () => u.y - 0.7, draw: (q, T) => candles(q, T, S, u, -1) }, { y: () => u.y + 0.7, draw: (q, T) => candles(q, T, S, u, 1) }]),
      front(q, T, S) {
        const L = S.at[S.nn], d = S.since(S.nn, T), W = who(S);
        // the smoke: a thread off every wick, all of them in to the one who's lying there, and up with them
        if (T > L - 0.3 && T < L + 1.0) CeL.sheet(q, B => W.forEach(u => { const up = out((T - L + 0.3) / 0.6), gone = clamp((T - L - 0.42) / 0.5, 0, 1); if (gone >= 1) return; const C = Duo.ramp(CeL.C), G = Duo.ramp(CeL.S); for (let i = 0; i < N(S); i++) { if (!(S.g[i] > 0)) continue; const p = seat(S, u, i); for (let k = 0; k < 46; k++) { const s = k / 46; if (s > up || s < gone) continue; const h = s * 66, c = s01(s / 0.5), tw = (i / N(S)) * TAU + s * 4.2 - T * 3.4, w = 9 * (1 - s * 0.4) + 7 * s, X = lerp(p[0], u.x + Math.cos(tw) * w, c), Y = p[1] - HI[i % 5] - 9 - h, r = 1.3 + 5.2 * s, a = (0.62 - 0.42 * s) * (1 - gone * 0.5); for (let v = -r; v <= r; v++) for (let q2 = -r; q2 <= r; q2++) { const e = (q2 * q2 + v * v) / (r * r); if (e > 1) continue; const xx = Math.round(X + q2), yy = Math.round(Y + v); if (bayer(xx, yy) > a * (1.2 - e)) continue; B.put(xx, yy, (s < 0.35 ? C : G)[clamp(Math.round(3.6 - q2 / r - v / r * 0.6 - s), 1, 4)], 0.3); } } } }));
        if (!S.x) return; const x = T - S.x, f = S.foe(CeM.who(S)); if (x < -0.44 || x > 0.7) return;
        CeL.sheet(q, B => {
          // her breath, and what goes with it
          if (x < -0.05) { const m = [S.v.x + S.d * 14, S.v.y - 31], e = clamp((x + 0.44) / 0.24, 0, 1); for (let j = 0; j < 5; j++) { const a0 = clamp(e * 1.2 - 0.3 - j * 0.05, 0, 1), a1 = clamp(e * 1.2 - j * 0.05, 0, 1); if (a1 > a0) B.needle(m[0] + S.d * 70 * a0, m[1] + (j - 2) * (2 + 10 * a0), m[0] + S.d * 70 * a1, m[1] + (j - 2) * (2 + 10 * a1), 1.1, CeL.C, { ex: 0.5, v: 0.6, peak: 0.6 }); } }
          for (const u of W) for (let i = 0; i < N(S); i++) { if (!(S.g[i] > 0)) continue; const p = seat(S, u, i), t0 = -0.42 + 0.022 * i, k = clamp((x - t0) / (-t0), 0, 1), ty = f.cy + (i - 2) * 11, tx = f.cx + ((i * 0.37) % 1 - 0.5) * 26; if (x < t0) continue; if (x < 0) { const e = k * k * (2 - k), X = lerp(p[0], tx, e), Y = lerp(p[1] - HI[i % 5] - 5, ty, e) - Math.sin(Math.PI * e) * (18 + 6 * i), e0 = Math.max(0, k - 0.16), e1 = e0 * e0 * (2 - e0), X0 = lerp(p[0], tx, e1), Y0 = lerp(p[1] - HI[i % 5] - 5, ty, e1) - Math.sin(Math.PI * e1) * (18 + 6 * i); B.needle(X0, Y0, X, Y, 4.2 + 2 * k, CeL.G, { ex: 0.9, v: 0.74, peak: 0.86 }); B.glass(X, Y, 3 + 2 * k, CeL.G, { t: T, k: 0.8 }); } else { const h = clamp(1 - x / 0.5, 0, 1); B.flame(tx + S.d * 16 * out(x / 0.2), ty + 14, (34 + 5 * (i % 3)) * (0.6 + 0.6 * out(x / 0.08)), T, { k: h, seed: i + 2, lean: S.d * 0.5, w: 11 }); } }
          if (x >= 0) B.chips(f.cx, f.cy, x, 16, { a: S.d > 0 ? -20 : 200, fan: 170, v: 190, s: 2.6, life: 0.6, R: CeL.G, seed: 8 });
        });
      },
    });
  }

  // ---------------------------------------------------------------- DAYBREAK: the sun comes up
  // It's night. Every key she hits lets the sky go one color lighter. Then it's there, behind them, half out of the ground, and the light comes along the floor and everybody has a long shadow.
  // One more: it clears the ground.
  {
    CeM.fin('daybreak', 1.62, { str: 0, mag: 0.9, all: true, wt: 12, wind: -0.1, keys: [[-0.7, 'raiseUp62', 0.36], [-0.12, 'raiseUp62', 0.3], [0, 'dkO62', 0.12, 'in'], [0.5, 'raiseC62', 0.3]] }, { tail: [[1.0, 'settle', 0.28], [1.34, 'idle', 0.3]], end: 1.34 });
    const SKY = [[26, 22, 74], [74, 34, 104], [150, 48, 96], [226, 96, 70], [255, 164, 86]], R = 74, HZ = () => FLOOR_TOP + 4, sunX = S => CeM.usX(S) - S.d * 6, KEYS = 5, UP = 5, HIT = 7;
    // how high its middle stands over the horizon (below: minus)
    const rise = (S, T) => { const u = S.at[UP], x = S.x ? T - S.x : -9, end = S.outAt == null ? 1e9 : S.outAt; void end; if (T < u - 0.3) return -R - 6; let h = lerp(-R - 6, 8, CeM.pop((T - u + 0.3) / 0.9)); if (S.x) { h -= 14 * s01((x + 0.62) / 0.4) * (x < -0.1 ? 1 : Math.max(0, 1 - (x + 0.1) / 0.06)); if (x > -0.1) h = lerp(-6, R + 12, CeM.pop((x + 0.1) / 0.36)) + 6 * Math.max(0, x - 0.3); } return h; };
    const away = (S, T) => { const e = S.x ? S.x + 0.74 : S.at[HIT] + 0.5; return 1 - s01((T - e) / 0.46); }, bright = (S, T) => { let k = 0; for (let i = 0; i < KEYS; i++) if (S.g[i] > 0) k += clamp((T - S.t[i]) / 0.22, 0, 1); return k; };
    MOVES.daybreak.blows[HIT].word = 'DAYBREAK';
    CeM.add('daybreak', {
      song: true, after: 0.95, quiet: ['x'], stops: { x: 0.14 }, tint: '#04061a',
      cam: S => { const h = CeM.home(S, 0.7, { max: 1.5, y: 232, pad: 260, x: S.d * 16 }), H = S.at[HIT], U = S.at[UP]; return [[0.12], h, [U - 0.3, h[1], h[2], h[3] * 1.05, 'lin'], [U + 0.16, h[1], 214, h[3] * 1.0, 'io'], [H + 0.12, lerp(h[1], 330, 0.72), 204, 1.12, 'io'], [H + 0.5, 326, 202, 1.1, 'lin'], ...(S.x ? [[S.x - 0.4, lerp(h[1], 330, 0.4), 206, 1.2, 'io'], [S.x - 0.08, lerp(h[1], 330, 0.4), 206, 1.21, 'lin'], [S.x + 0.14, 324, 192, 1.04, 'out'], [S.x + 0.8, 324, 188, 1.03, 'lin'], [S.x + 1.3]] : [[H + 0.84]])]; },
      dark: S => { const L = [[0.1, 0], [0.55, 0.74]]; for (let i = 0; i < KEYS; i++) L.push([S.at[i], 0.74 - 0.09 * i], [S.at[i] + 0.2, S.g[i] === 0 ? 0.74 - 0.09 * i : 0.65 - 0.09 * i]); const e = S.x ? S.x + 0.7 : S.at[HIT] + 0.45; return L.concat([[S.at[UP], 0.28], [S.at[UP] + 0.3, 0.16], [e, 0.14], [e + 0.45, 0]]); },
      lit(T, x, S) { const U = S.at[UP], k = s01((T - U + 0.2) / 0.3) * away(S, T); if (k <= 0) return null; const e = Math.abs(x - S.x0) < 90 ? 1 : T > S.at[HIT] ? 1 : 0; return e ? { rimL: S.d > 0 ? 0.7 * k : 0.1 * k, rimR: S.d > 0 ? 0.1 * k : 0.7 * k, shade: 0.52 * k } : null; },
      ev: S => [[S.at[UP] - 0.3, () => S.snd('ceDawn')], ...(S.x ? [[S.x - 0.5, () => S.snd('ceRise'), 'x']] : [])],
      foes(S, J) { J.each(i => { if (J.of(i).u.down) return; if (S.g[HIT] !== 0) { J.go(i, S.at[HIT] + 0.03 * i, { x: J.of(i).x + S.d * 20, t: 0.14, then: 'rest' }); J.home(i, S.at[HIT] + 0.7, 0.4); } if (S.x) { J.go(i, S.x + 0.02 * i, { x: J.of(i).x + S.d * 34, t: 0.16, up: 34, spin: 24 }); J.home(i, S.x + 0.86, 0.38); } }); },
      hit(S, i, g, T) { if (i === 'x') { S.snd('ceClear'); S.shake(8, 0.6, S.d); for (const u of S.foes) S.rim(S.foe(u).cx, 100, 1, 0.6); return; } if (i < KEYS) { if (g) { S.snd('cePale', i); S.shake(0.8, 0.1, 0); } return; } if (i === UP) for (const u of CeM.us(S)) S.rim(u.x, 40, 0.6, 0.4); if (i === HIT && g) { S.shake(4.5, 0.4, S.d); for (const u of S.foes) S.rim(S.foe(u).cx, 90, 0.9, 0.5); } },
      back(q, T, S) {
        const k = bright(S, T) / KEYS, a = away(S, T), hz = HZ(), X = sunX(S); if (a <= 0 || k <= 0) return; const n = Math.max(0, Math.ceil(k * KEYS) - 1), f = clamp(k * KEYS - n, 0, 1), up = s01((T - S.at[UP] + 0.3) / 0.5), c = (i, m = 0) => { const p = SKY[clamp(i, 0, 4)], o = SKY[clamp(i - 1, 0, 4)]; return p.map((v, j) => Math.round(lerp(i ? o[j] : v * 0.4, v, f) * (1 - m))); };
        q.save(); q.beginPath(); q.rect(-20, -20, AW + 40, hz + 20); q.clip(); q.globalCompositeOperation = 'screen'; const g = q.createLinearGradient(0, hz, 0, -30), s = (o, C, A) => g.addColorStop(o, `rgba(${C.join(',')},${A})`); s(0, c(n), 0.95 * a); s(0.22, c(n - 1), 0.85 * a); s(0.5, c(n - 2), 0.7 * a); s(1, c(n - 3), 0.5 * a); q.fillStyle = g; q.fillRect(-20, -20, AW + 40, hz + 20);
        // the clouds: thin, and lit from under
        q.globalCompositeOperation = 'source-over'; CeL.sheet(q, B => { for (let i = 0; i < 9; i++) { const h = hash2(i, 4, 21), y = 34 + 142 * Math.pow(hash2(i, 5, 21), 0.8), w = 40 + 74 * h, x = ((i * 0.381 + 0.1) % 1) * (AW + 80) - 40 + T * 3, C = Duo.ramp(n > 2 ? CeL.P : n > 1 ? CeL.R : CeL.V); for (let u = -w; u <= w; u++) { const e = 1 - (u / w) ** 2, t = e * (2.2 + 2.6 * Duo.nz(u * 0.07 + i * 9, 3)); for (let v = -t; v <= t * 0.6; v++) if (bayer(Math.round(x + u), Math.round(y + v)) < 0.85 * a * Math.min(1, k * 2) * (0.5 + e)) B.put(x + u, y + v, C[clamp(Math.round(v > t * 0.1 ? 3 + f * 0.6 : v > -t * 0.4 ? 2 : 1), 1, 4)], 0.2); } } });
        // the sun: a hard round thing, darker toward its foot, with the haze over the ground cutting lines out of it
        const h = rise(S, T), sy = hz - h; if (h > -R - 5) { const G = Duo.ramp(CeL.G), D = Duo.ramp(CeL.P); CeL.sheet(q, B => { for (let y = -R; y <= R; y++) { const Y = sy + y; if (Y > hz) break; const w = Math.sqrt(Math.max(0, R * R - y * y)), low = hz - Y; if (low < 26 && Math.floor((low + T * 5) % 9) < 2.6 - low * 0.09) continue; for (let x = -w; x <= w; x++) { const r = Math.hypot(x, y) / R, i = r > 0.955 ? 5 : 4.4 - 1.2 * clamp((y / R + 0.25), 0, 1) - (bayer(Math.round(X + x), Math.round(Y)) - 0.5) * 0.9; if (a < 1 && bayer(Math.round(X + x), Math.round(Y)) > a) continue; B.put(X + x, Y, (y / R > 0.35 ? D : G)[clamp(Math.round(i), 2, 5)], 0.25); } } }); }
        q.restore();
        if (up > 0) { const b = S.x && T > S.x - 0.06 ? 1 + 1.3 * Math.max(0, 1 - (T - S.x) / 0.5) : 1; for (let i = 0; i < 9; i++) { const an = (S.d > 0 ? 0 : Math.PI) + (S.d > 0 ? -1 : 1) * (i / 8 * 2.5 - 0.12) + Math.sin(T * 0.7 + i) * 0.02; CeL.shaft(q, X + Math.cos(an) * R * 0.9, Math.min(hz, sy) + Math.sin(an) * R * 0.9, an, 0.045 + 0.03 * hash2(i, 2, 9), 520 * out(up), [255, 170, 80], 0.75 * a * up * b, 8); } }
      },
      floor(q, T, S) {
        const a = away(S, T), U = S.at[UP], H = S.at[HIT], X = sunX(S), hz = HZ(); if (a <= 0 || T < U - 0.3) return; const fr = (T < H - 0.1 ? lerp(0, 0.42, s01((T - U + 0.3) / 0.6)) : lerp(0.42, 1.4, out((T - H + 0.1) / 0.34))) * AW; if (S.g[HIT] === 0 && T > H) return;
        // the light along the ground, as far as it has come
        q.save(); q.beginPath(); q.rect(-20, hz, AW + 40, AH); q.clip(); q.globalCompositeOperation = 'lighter'; q.translate(X, hz); q.scale(1, 0.52); const b = S.x && T > S.x ? 1 + 0.4 * Math.max(0, 1 - (T - S.x) / 0.6) : 1, g = q.createRadialGradient(0, 0, 6, 0, 0, Math.max(12, fr)); g.addColorStop(0, `rgba(240,150,70,${0.3 * a * b})`); g.addColorStop(0.4, `rgba(230,110,50,${0.24 * a * b})`); g.addColorStop(0.8, `rgba(210,95,50,${0.17 * a})`); g.addColorStop(1, 'rgba(200,90,50,0)'); q.fillStyle = g; q.fillRect(-AW * 1.6, 0, AW * 3.2, AH * 2); q.restore();
        // everybody's shadow, away from it
        const sh = (v, x, y) => { const dx = x - X, dy = y - hz + 26, l = Math.hypot(dx, dy) || 1; if (Math.abs(dx) > fr) return; const len = S.x && T > S.x - 0.1 ? lerp(2.3, 1.1, s01((T - S.x + 0.1) / 0.3)) : 2.3; CeL.cast(q, { v, x, y }, dx / l * len, dy / l * len * 0.6, 0.62 * a * s01((T - U + 0.2) / 0.3)); }; for (const u of S.party) { const v = View.of(u); if (v && !u.off) sh(v, v.x, u.y); } for (const u of S.foes) { const f = S.foe(u); if (!f.v.st || u.down) continue; sh(f.v, f.x, u.y); }
      },
      front(q, T, S) {
        const H = S.at[HIT], X = sunX(S), e = T - H; if (S.g[HIT] > 0) CeL.sheet(q, B => { S.foes.forEach((u, j) => { const f = S.foe(u), d = e - 0.03 * j; if (d >= 0 && d < 0.6) B.chips(f.cx - S.d * 14, f.cy, d, 14, { a: S.d > 0 ? -10 : 190, fan: 110, v: 210, s: 2.8, life: 0.55, R: CeL.G, seed: j + 3 }); const x = S.x ? T - S.x - 0.02 * j : -1; if (x >= 0 && x < 0.9) { B.chips(f.cx - S.d * 10, f.cy, x, 24, { a: S.d > 0 ? -24 : 204, fan: 120, v: 290, s: 3.6, life: 0.85, R: CeL.G, seed: j + 9 }); B.chips(f.x, u.y, x, 10, { a: -90, fan: 140, v: 150, s: 2.8, life: 0.7, R: CeL.P, seed: j + 13 }); } }); }); void X;
      },
    });
  }

  // ---------------------------------------------------------------- THE BLACK PEACOCK (js/arena-call-peacock.js): one more feather
  // It has gone. One of its feathers comes down, turning over slowly, onto the enemies. When it touches, the eye in it opens.
  if (typeof ArCallKit !== 'undefined' && typeof HERO_FIN !== 'undefined' && ArCallKit.K.callPeacock && typeof CPA !== 'undefined') {
    const GAP = 3.55, END = 1.7, M0 = MOVES.callPeacock, X = GAP + END - (M0.end || 1), K = ArCallKit.K.callPeacock, late = (L, c, N = []) => L.filter(e => e[0] < c).concat(N, L.filter(e => e[0] >= c).map(e => [e[0] + X, ...e.slice(1)]));
    HERO_FIN.callPeacock = { who: 'healer', fx: 'none', gap: GAP, end: END, tail: [[0.4, 'settle', 0.24], [0.9, 'tollUp', 0.14], [1.0, 'toll', 0.05, 'in'], [1.2, 'tollF', 0.2], [1.5, 'idle', 0.3]], def: { wt: 14, str: 0, mag: 1.0, all: true, quiet: true, body: true, wind: -0.3, keys: [[-1.5, 'settle', 0.3], [-1.0, 'vsRise', 0.4], [-0.1, 'vsRise', 0.3], [0, 'dkO62', 0.1, 'in']] } }; if (!/one more hit/i.test(M0.note || '')) M0.note += ' Hit every note Clean for one more hit.';
    const more = S => {
      const M = S.mem, E = cpaEnd(S), A = cpaA(S), H = M.H = E + GAP, c = A + CPA.bye - 0.12; M.more = true; S.len += X; const mx = clamp(M.big[0], 420, 500); M.fx = mx;
      S.cam = late(S.cam, c, [[H - 1.5, mx - 60, 190, 1.24], [H - 0.2, mx - 34, 206, 1.4], [H - 0.03, mx - 30, 212, 1.44], [H + 0.08, mx - 40, 200, 1.12], [H + 0.7, mx - 46, 196, 1.1]]); S.cam[S.cam.length - 1] = [S.len, 320, 180, 1]; S.dark = late(S.dark, A + CPA.back, []); S.dark = S.dark.map(e => (e[0] >= A + CPA.back + X - 0.01 ? [e[0] - (X - (GAP - (CPA.back - CPA.last)) - 0.45), e[1]] : e));
      const N = { snd: [[H - 1.7, 'pckSwishS', { L: 0.6, g: 0.4 }], [H - 0.5, 'pckLampS'], [H - 0.24, 'pckSlitS', { L: 0.24, k: 7, g: 1.4 }], [H, 'pckGateS', { g: 1.0 }], [H + 0.02, 'pckBurnS'], [H + 0.05, 'pckBreakS'], [H + 0.5, 'pckLidsS', { L: 0.4 }]], shakes: [[H, 12, 0.6]], lights: [[H, mx, 210, 200, [120, 186, 255], 0.5, 0.4]], stops: [[H, 0.14]] }; for (const k of ['snd', 'shakes', 'lights', 'stops', 'neg']) S[k] = (S[k] || []).map(e => (e[0] >= c ? [e[0] + X, ...e.slice(1)] : e)).concat(N[k] || []);
      S.J.each((i, L) => { S.J.go(i, H + 0.02 * i, { x: L.x + (L.x < mx ? -26 : 26), up: 40, y: L.y, t: 0.16, ease: 'out', then: 'fall', spin: (L.x < mx ? -1 : 1) * 60 }); S.J.home(i, H + 1.0, 0.42); });
    };
    const tk = K.tick, ld = K.land, fr = K.front; K.tick = function (S) { if (S.a.fin && !S.mem.more) try { more(S); } catch (e) { console.error(e); S.mem.more = true; } return tk && tk.apply(this, arguments); }; K.land = function (S, e) { if (S.a.fin && e.blow === S.a.fin.blow) return; return ld.apply(this, arguments); };
    K.front = function (q, T, S) {
      if (fr) fr.apply(this, arguments); const M = S.mem, H = M.H; if (H == null || T < H - 1.75 || T > H + 0.9) return; const x = T - H, Y = Math.min(...S.foes.map(u => u.y)) - 30, X1 = M.fx;
      if (x < 0.12) { const u = clamp((x + 1.75) / 1.6, 0, 1), s = Math.sin(u * Math.PI * 3.4), h = (Y - 20) * (1 - s01(u) * 0.4 - u * 0.6), g = x > -0.15 ? 1 : 0; cpaPlume(q, 1, X1 - 30 * s * (1 - u * 0.7), Y - h, 0.7 * Math.cos(u * Math.PI * 3.4) * (1 - 0.9 * u * u)); void g; }
      // the eye: it opens as wide as all of them, looks, and it's a blade
      if (x > -0.26 && x < 0.6) { const op = x < 0 ? AR_EASE.over(clamp((x + 0.26) / 0.16, 0, 1)) : 1 - smooth(clamp((x - 0.2) / 0.3, 0, 1)); if (op > 0.04) pckEyeDraw(q, X1, Y - 26, 34, 0, { k: 'lit', open: clamp(op, 0, 1), slit: x < -0.06 ? 0.6 : 0.04, fl: x > -0.02 && x < 0.1 ? 1 : 0 }); if (x >= -0.02 && x < 0.3) pckFlare(q, X1, Y - 26, 60 * (1 - x / 0.3), 0); }
      if (x >= 0 && x < 0.42) { const u = x / 0.42, w = Math.max(...S.foes.map(f => Math.abs(f.x - X1))) + 70; cpaSlash(q, X1, Y + 2, Math.min(1, u), w, 0.06); S.J.each(i => { const b = S.J.body(i, H); if (x < 0.24) cpaSlash(q, b[0], b[1], x / 0.24, 40, 1.2 + i * 0.6); }); }
    };
  }
}
