'use strict';
// CELESTIA'S NEXT SONGS AGAIN (2026-12-29, docs/plan/91-every-move-again-celestia.md): Dazzle, Lullaby, Sanctuary, Lantern Comet. The notes are as they were (js/party-moves.js, js/plus/healer.js); what they make is new.
if (typeof PtK !== 'undefined' && typeof CeM !== 'undefined' && typeof View !== 'undefined' && !CeM.OLD) {
  const s01 = CeL.s01, out = CeL.out, GOLD = [255, 210, 130];

  // ---------------------------------------------------------------- DAZZLE: she opens the shutter
  // Every note is a click of it, and a line of light gets out of the lantern. It's dark by then. On the last one she throws it open, and they're standing in it. When it's over their shadows are still on the floor behind them, burnt in.
  // One more: the shadows get up.
  {
    CeM.fin('dazzle', 1.4, { str: 0, mag: 0.62, all: true, wt: 9, wind: -0.1, keys: [[-0.7, 'dzG', 0.3], [-0.2, 'hop', 0.24], [0, 'hop', 0.2], [0.3, 'dzG', 0.24]] }, { tail: [[0.8, 'settle', 0.26], [1.08, 'idle', 0.26]], end: 1.06 });
    const shade = (S, f, T) => {          // how a shadow lies, stands up and falls: [dx, dy] for one of their heights, how dark
      const L = S.at[S.nn], a = Math.atan2(f.y - S.y0 + 14, (f.x - S.x0) * S.d), len = 1.75, lx = S.d * Math.cos(a) * len, ly = Math.sin(a) * len * 0.6 + 0.12; if (!S.x || T < S.x - 0.62) return [lx, ly, 1]; const x = T - S.x;
      if (x < 0) { const u = clamp((x + 0.62) / 0.4, 0, 1), e = u * u * (3 - 2 * u), g = x > -0.12 ? ((x + 0.12) / 0.12) ** 2 : 0, r = 1.75; const an = lerp(Math.atan2(-ly, lx * S.d), Math.PI / 2 - 0.12, e) + g * 1.7; return [S.d * Math.cos(an) * r, -Math.sin(an) * r, 1, e]; } return [-S.d * 1.4, 0.3, clamp(1 - x / 0.5, 0, 1), 1];
    };
    CeM.add('dazzle', {
      after: 1.2, quiet: ['x'], stops: { x: 0.14 }, tint: '#05030c',
      cam: S => { const L = S.at[S.nn], m = CeM.both(S, 0.6, { max: 1.95, pad: 124 }), r = CeM.row(S, L + 0.1, { max: 1.8, x: -S.d * 34, y: 244 }); return [[0.12], [0.6, S.x0 + S.d * 60, S.y0 - 26, 2.2, 'io'], [L - 0.3, S.x0 + S.d * 52, S.y0 - 28, 2.4, 'lin'], [L - 0.02, S.x0 + S.d * 46, S.y0 - 28, 2.46, 'io'], [L + 0.12, r[1], r[2], r[3], 'out'], [L + 0.7, r[1], r[2], r[3] * 0.97, 'lin'], ...(S.x ? [[S.x - 0.1, r[1] + S.d * 14, r[2] - 6, r[3] * 0.98, 'io'], [S.x + 0.4, r[1] + S.d * 14, r[2] - 2, r[3], 'lin'], [S.x + 0.98]] : [[L + 1.2]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.72], [L - 0.02, 0.8], [L + 0.02, 0.1], [L + 0.3, 0.1], [L + 0.6, 0.34], ...(S.x ? [[S.x - 0.5, 0.5], [S.x + 0.2, 0.5], [S.x + 0.8, 0]] : [[L + 1.1, 0]])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceClack', i, 0)]),
      lit(T, x, S) { const L = S.at[S.nn], d = S.since(S.nn, T), me = Math.abs(x - S.x0) < 14; if (d < 0) { if (T < 0.7) return null; const k = s01((T - 0.7) / 0.3); return me ? { rimR: S.d > 0 ? 0.7 * k : 0, rimL: S.d > 0 ? 0 : 0.7 * k, shade: 0.3 * k } : { shade: 0.5 * k }; } const k = 1 - s01((d - 0.2) / 0.55); return (x - S.x0) * S.d > 40 && k > 0 ? { rimL: S.d > 0 ? 0.8 * k : 0, rimR: S.d > 0 ? 0 : 0.8 * k, shade: 0.6 * k } : null; },
      foes(S, J) { const L = S.at[S.nn]; J.each(i => { if (J.of(i).u.down) return; if (CeM.in(S, S.nn)) { J.go(i, L, { x: J.of(i).x + S.d * 13, t: 0.08, then: 'rest' }); J.home(i, L + 0.5, 0.4); } if (S.x) { J.go(i, S.x, { x: J.of(i).x - S.d * 20, t: 0.1, up: 8, spin: -12 }); J.home(i, S.x + 0.5, 0.34); } }); },
      hit(S, i, g, T) {
        if (i === 'x') { S.snd('ceShade'); S.shake(5, 0.4, -S.d); for (const u of S.foes) { const f = S.foe(u); S.rim(f.cx, 60, 0.8, 0.34); } return; } const c = CeM.tip(S); if (i < S.nn) { if (g) { S.snd('ceClack', i + 1); S.light(c[0], c[1], 40, GOLD, 0.34, 0.24); S.shake(0.8, 0.08, 0); } return; }
        if (!g) return; S.snd('ceFlash'); S.shake(4, 0.3, S.d); S.light(c[0] + S.d * 16, c[1], 60, GOLD, 0.4, 0.3); S.mem.from = c;
      },
      floor(q, T, S) { const L = S.at[S.nn]; if (!(S.g[S.nn] > 0) || T < L) return; for (const u of S.foes) { const f = S.foe(u); if (!f.v.st) continue; const s = shade(S, f, T); if (s[3]) continue; CeL.cast(q, { v: f.v, x: f.x, y: u.y }, s[0], s[1], s[2] * 0.86 * (S.x ? 1 : clamp(1.5 - (T - L) / 0.7, 0, 1))); } },
      // the lantern open: the light is behind them, so they stand in it dark
      mid: S => [{ y: () => Math.min(...S.foes.map(u => u.y)) - 1.5, draw(q, T) { const d = S.since(S.nn, T), o = S.mem.from; if (d < 0 || d > 0.8 || !o) return; const e = s01((d - 0.2) / 0.6), k = 1.45 * (1 - e), a = (S.d > 0 ? 0 : Math.PI) + Math.atan2(S.y0 + 4 - o[1], 300) * S.d * 0.6; CeL.shaft(q, o[0], o[1], a, 0.3 - 0.12 * e, 640 * out((d + 0.025) / 0.05), GOLD, k, 7); } }],
      front(q, T, S) {
        const L = S.at[S.nn], d = S.since(S.nn, T), c = CeM.tip(S), dir = S.d > 0 ? 0 : Math.PI;
        // each click lets a line of light out of it: they lie across the dark, and turn a little as the lantern swings
        const an = [-0.46, 0.4, -0.06, 0.2], mote = (B, a, sp, len, n, sd) => { for (let i = 0; i < n; i++) { const h = hash2(i, sd, 3), u = (hash2(i, sd, 4) + T * (0.05 + 0.05 * h)) % 1, v = (hash2(i, sd, 5) - 0.5) * 1.5, l = 14 + u * len, w = Math.tan(sp) * l * v; if (Math.sin(T * 5 + i * 3) > -0.3) B.put(c[0] + Math.cos(a) * l - Math.sin(a) * w, c[1] + Math.sin(a) * l + Math.cos(a) * w, Duo.ramp(CeL.G)[h > 0.6 ? 5 : 4], 0.5); } };
        if (d < 0 && T > 0.6 && !(T > L + 0.05)) {
          CeM.call(S).forEach((t, i) => { const e = T - t, a = dir + an[i % 4] * S.d + Math.sin(T * 2 + i) * 0.02, p = S.g[i] > 0 ? T - S.t[i] : -1; if (e >= 0 && e < 0.24) CeL.shaft(q, c[0], c[1], a, 0.03, 120, GOLD, 1.1 * (1 - e / 0.24)); if (p >= 0) CeL.shaft(q, c[0], c[1], a, 0.05 + 0.03 * Math.max(0, 1 - p / 0.16), 420 * out(p / 0.1), GOLD, 1.3 + 1.2 * Math.max(0, 1 - p / 0.2)); });
          CeL.sheet(q, B => { for (let i = 0; i < S.nn; i++) if (S.g[i] > 0) mote(B, dir + an[i % 4] * S.d, 0.05, 260, 12, i + 1); B.glass(c[0], c[1], 3.4, CeL.G, { t: T, k: 0.5 + 0.2 * CeM.hits(S, S.nn) }); });
        }
        if (d >= 0 && d < 0.24) { const o = S.mem.from || c; CeL.sheet(q, B => { B.star(o[0], o[1], 54 * (1 - d / 0.24), 1, CeL.G, { a: 0 }); B.star(o[0], o[1], 26 * (1 - d / 0.24), 1, CeL.G, { a: 45 }); }); }
        // they get up, bend over whoever they belong to, and come down
        if (S.x && S.g[S.nn] > 0) for (const u of S.foes) { const f = S.foe(u); if (!f.v.st) continue; const s = shade(S, f, T); if (!s[3] || s[2] <= 0) continue; const X = { v: f.v, x: f.x + S.d * 5, y: u.y + 1 }; for (const o of [[-1, 0], [1, 0], [0, -1]]) CeL.cast(q, { v: f.v, x: X.x + o[0] * 1.4, y: X.y + o[1] * 1.4 }, s[0], s[1], s[2] * 0.7, '#7a3bb0'); CeL.cast(q, X, s[0], s[1], s[2], '#0b0418'); }
        if (S.x && T >= S.x) { const x = T - S.x; CeL.sheet(q, B => { for (const u of S.foes) { const f = S.foe(u); B.chips(f.cx, f.cy + 6, x, 16, { a: -90, fan: 300, v: 150, s: 3.4, life: 0.6, R: CeL.V, seed: u.id || 1 }); } }); }
      },
    });
  }

  // ---------------------------------------------------------------- LULLABY: the toy that hangs over a cradle
  // One comes down on its strings over every enemy: a moon, a star, a sheep, one for each note. On the last note it starts to turn, and it lets its dust fall.
  // One more: the star comes off its string.
  {
    CeM.fin('lullaby', 1.5, { str: 0, mag: 0.42, all: true, wt: 5, wind: -0.1, inflict: { id: 'sleep', n: 2 }, keys: [[-0.5, 'swA', 0.24], [-0.1, 'hop', 0.2], [0, 'hurt', 0.12, 'in'], [0.34, 'swA', 0.24]] }, { tail: [[0.8, 'settle', 0.26], [1.06, 'idle', 0.26]], end: 1.04, note: 'If every note is Clean, a star also hits each enemy. It doesn\'t wake them.' });
    const toy = (B, k, x, y, s, t, turn) => {          // 0 moon, 1 star, 2 sheep: painted wood, lit from inside. turn: which way it faces (-1 .. 1)
      const G = Duo.ramp(CeL.G), W = Duo.ramp(CeL.C), M = Duo.ramp(CeL.M), V = Duo.ramp(CeL.V), w = Math.max(0.3, Math.abs(turn)), m = turn < 0 ? -1 : 1;
      if (k === 0) B.blob(x, y, s * 1.12, s * 1.12, 0, (u, v) => { const U = u / w; if (U * U + v * v > 1) return 0; if ((U * m - 0.44) ** 2 + (v + 0.1) ** 2 < 0.62) return 0; const e = U * U + v * v; return G[e > 0.86 ? 2 : clamp(Math.round(3.9 - v * 1.2 - U * 0.6), 2, 5)]; }, 0.7);
      else if (k === 1) B.blob(x, y, s * 1.16, s * 1.16, 0, (u, v) => { const U = u / w, r = Math.hypot(U, v), a = Math.atan2(v, U) + Math.PI / 2, p = Math.abs((((a / TAU * 5) % 1) + 1) % 1 - 0.5) * 2, R = lerp(0.46, 1, Math.pow(p, 1.25)); if (r > R) return 0; return M[r > R - 0.14 ? 2 : clamp(Math.round(4.2 - v * 1.1 + (p > 0.7 ? 0.8 : 0) - r), 2, 5)]; }, 0.7);
      else { const cl = (cx, cy, r) => B.blob(x + cx * w * m, y + cy, r * Math.max(0.6, w), r, 0, (u, v, e) => W[e > 0.8 ? 2 : clamp(Math.round(4.3 - v * 1.5 - u * 0.5), 2, 5)], 0.66); for (const l of [-0.45, 0.4]) for (let i = 0; i < s * 0.62; i += 0.6) { B.put(x + l * s * w * m, y + s * 0.5 + i, V[1], 0.6); B.put(x + l * s * w * m + 1, y + s * 0.5 + i, V[2], 0.6); } for (const p of [[-0.5, 0.1, 0.5], [0, -0.16, 0.56], [0.42, 0.06, 0.5], [0, 0.24, 0.52]]) cl(p[0] * s, p[1] * s, p[2] * s); B.blob(x + s * 0.92 * w * m, y - s * 0.12, s * 0.32 * Math.max(0.6, w), s * 0.4, 0, (u, v, e) => V[e > 0.75 ? 1 : v < 0 ? 3 : 2], 0.7); }
    };
    const TOP = (S, f) => Math.max(f.cy - f.h * 0.5 - 62, 96), hang = (S, f, i, T, n) => { const L = S.at[S.nn], a0 = i / n * TAU + 0.5, sp = T > L ? (T - L) : 0, a = a0 + (S.g[S.nn] > 0 ? sp * 1.5 + 0.5 * Math.exp(-sp * 2) : 0) + Math.sin(T * 1.1) * 0.12; return [f.x + Math.cos(a) * 27, TOP(S, f) + 5 + Math.sin(a) * 7, Math.sin(a), Math.cos(a)]; };
    const mobile = (q, T, S, side) => {
      const L = S.at[S.nn], C = CeM.call(S), n = S.nn, d = S.since(n, T), end = S.x ? S.x + 0.5 : L + 1.1, up = T > end ? (T - end) ** 2 * 900 : 0, gone = T > L && !(S.g[n] > 0) ? (T - L) ** 2 * 700 : 0; if (T < C[0] - 0.1) return; if (up + gone > 260) return;
      const W = Duo.ramp(CeL.B), K = Duo.ramp(CeL.C); CeL.sheet(q, B => S.foes.forEach((u, fi) => {
        const f = S.foe(u), y0 = TOP(S, u.down ? f : { cy: u.y - (f.v.art && f.v.art.hitY || 25), h: f.h, x: f.x }) - up - gone, F = { x: u.x, cy: u.y - (f.v.art && f.v.art.hitY || 25), h: f.h }, dn = CeM.pop((T - C[0] + 0.1) / 0.5), Y = lerp(-60, y0, dn);
        // the string it all hangs on, and the two crossed sticks
        if (side > 0) { for (let y = -30; y < Y - 6; y += 1) if ((y | 0) % 2) B.put(F.x, y, K[2], 0.4); B.blob(F.x, Y - 5, 3, 3.4, 0, (a, b, e) => W[e > 0.7 ? 1 : b < 0 ? 5 : 3], 0.7); }
        for (let i = 0; i < n; i++) { const h = hang(S, F, i, T, n), near = h[2] >= 0; if (near !== side > 0) continue; const hx = h[0], hy = h[1] - (y0 + up + gone) + Y - 5 + 5 - 0; for (let k = 0; k <= 1; k += 0.03) for (const o of [0, 1]) B.put(lerp(F.x, hx, k), lerp(Y - 1, hy, k) + o, W[o ? 1 : near ? 4 : 2], 0.55);
          if (T < C[i]) continue; if (S.g[i] === 0) { const e = T - S.t[i]; if (e > 0.7) continue; if (T > S.t[i]) { toy(B, i % 3, hx, hy + 24 + 300 * e * e, 8 * (1 - e * 0.5), T, h[3]); continue; } }
          const e = out((T - C[i]) / 0.3), lit = S.g[i] > 0, len = (18 + 7 * (i % 2)) * e, sw = Math.sin(T * 2.3 + i * 2) * 2.4 + (lit ? Math.sin((T - S.t[i]) * 9) * 7 * Math.exp(-(T - S.t[i]) * 3) : 0), X = hx + sw, Y2 = hy + len; const off = S.x && i % 3 === 1 && T > S.x - 0.5; for (let k = 0; k < 1; k += 0.05) if (!off || k < 0.4) B.put(lerp(hx, X, k * k), lerp(hy, Y2 - 5, k), K[3], 0.5); if (off) continue;
          const s = (9 + (lit ? 1.5 * Math.max(0, 1 - (T - S.t[i]) / 0.25) : 0)) * e * clamp(0.8 + F.h / 260, 0.9, 1.25); if (lit) toy(B, i % 3, X, Y2 + s * 0.4, s, T, near ? 0.75 + 0.25 * h[3] : 0.7 * (h[3] < 0 ? -1 : 1)); else B.blob(X, Y2 + s * 0.4, s * 0.8, s * 0.8, 0, (a, b, e2) => Duo.ramp(CeL.V)[e2 > 0.8 ? 0 : 1], 0.6);
        }
        // its dust, falling slowly on them
        if (d >= 0 && side > 0) for (let i = 0; i < 26; i++) { const h = hash2(i, fi, 3), p = (d * (0.34 + 0.2 * h) + h) % 1, y = lerp(Y + 26, u.y - 4, p), x = F.x + (hash2(i, fi, 4) - 0.5) * 66 + Math.sin(d * 2 + i) * 5; if (p > d * 1.4) continue; if (p > 0.85 && Math.floor(T * 20 + i) % 2) continue; B.put(x, y, Duo.ramp(CeL.M)[i % 3 ? 4 : 5], 0.5); if (i % 4 === 0) { B.put(x + 1, y, Duo.ramp(CeL.M)[3], 0.5); B.put(x, y + 1, Duo.ramp(CeL.M)[3], 0.5); } }
      }));
    };
    CeM.add('lullaby', {
      after: 1.3, quiet: ['x'], stops: { x: 0.1 }, tint: '#070a22',
      cam: S => { const L = S.at[S.nn], r = CeM.row(S, 1.0, { max: 1.7, y: 212, pad: 290, x: S.d * 40 }), m = [0.6, lerp(S.x0, CeM.foesX(S), 0.5), 212, clamp(AW / (Math.abs(CeM.foesX(S) - S.x0) + 190), 1.1, 1.6), 'io']; return [[0.12], m, [L - 0.7, m[1], m[2], m[3], 'lin'], [L + 0.1, r[1], r[2], r[3], 'io'], [L + 0.9, r[1], r[2] + 2, r[3] * 1.03, 'lin'], ...(S.x ? [[S.x + 0.4, r[1], r[2] + 8, r[3] * 1.04, 'io'], [S.x + 0.96]] : [[L + 1.4]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [1, 0.5], [L + 0.8, 0.52], ...(S.x ? [[S.x + 0.3, 0.46], [S.x + 0.86, 0]] : [[L + 1.4, 0]])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]).concat([[S.at[S.nn] + 0.06, () => { if (S.g[S.nn] > 0) S.snd('ceTurn'); }]]),
      foes(S, J) { if (S.x) J.each(i => { if (J.of(i).u.down) return; J.go(i, S.x, { x: J.of(i).x + S.d * 4, t: 0.05, then: 'rest' }); J.home(i, S.x + 0.2, 0.24); }); },
      hit(S, i, g, T) { if (i === 'x') { S.snd('ceBonk'); S.shake(2.4, 0.2, 0); for (const u of S.foes) { const f = S.foe(u); S.rim(f.cx, 60, 0.7, 0.3); } return; } if (i < S.nn) { if (g) { S.snd('ceBead', i + 1); for (const u of S.foes) S.light(u.x, TOP(S, S.foe(u)) + 24, 46, [190, 200, 255], 0.2, 0.34); } return; } if (g) for (const u of S.foes) S.light(u.x, TOP(S, S.foe(u)) + 26, 70, [190, 200, 255], 0.22, 1.2); },
      mid: S => [{ y: () => Math.min(...S.foes.map(u => u.y)) - 0.7, draw: (q, T) => mobile(q, T, S, -1) }],
      front(q, T, S) {
        mobile(q, T, S, 1); if (!S.x) return; const x = T - S.x; if (x < -0.5 || x > 0.9) return;
        CeL.sheet(q, B => S.foes.forEach(u => { const f = S.foe(u), hd = f.cy - f.h * 0.42, F = { x: u.x, cy: u.y - (f.v.art && f.v.art.hitY || 25), h: f.h }, h = hang(S, F, 1, S.x - 0.5, S.nn), y0 = h[1] + 32, s = 11 * clamp(0.8 + f.h / 260, 0.9, 1.25);
          if (x < 0) { const w = s01((x + 0.5) / 0.2), k = clamp((x + 0.3) / 0.3, 0, 1); toy(B, 1, lerp(h[0] + Math.sin(x * 40) * 2 * (1 - k), f.x, k), lerp(y0 - 3 * w, hd - s * 0.6, k * k), s, T, Math.cos(k * 7)); return; }
          const e = x, y = hd - s * 0.6 - 150 * e + 330 * e * e, X = f.x - S.d * 62 * e; if (!(e > 0.6 && Math.floor(e * 30) % 2)) toy(B, 1, X, Math.min(u.y - s, y), s, T, Math.cos(e * 11)); B.chips(f.x, hd, e, 9, { a: -90, fan: 160, v: 110, s: 2.6, life: 0.5, R: CeL.M, seed: 3 }); for (let i = 0; i < 3; i++) { const a = e * 5 + i * TAU / 3, k = 1 - e / 0.9; if (k > 0) B.star(f.x + Math.cos(a) * 20, hd - 4 + Math.sin(a) * 6, 5.5 * k + 1.5, 1, CeL.G, { a: 0.2 }); } }));
      },
    });
  }

  // ---------------------------------------------------------------- SANCTUARY: a window
  // It goes up behind the party, one tall light of it for each note, the pieces flying in and setting in the lead. When it's whole the sun is behind it, and its colors lie on all of them.
  // One more: the light goes on, straight through them, in five colors.
  {
    CeM.fin('sanctuary', 1.42, { str: 0, mag: 0.5, all: true, wt: 7, wind: -0.1, keys: [[-0.6, 'sendG62', 0.3], [-0.12, 'sendG62', 0.3], [0, 'send62', 0.09, 'in'], [0.12, 'sendC62', 0.1, 'out'], [0.44, 'sendLo62', 0.24]] }, { tail: [[0.8, 'settle', 0.26], [1.06, 'idle', 0.26]], end: 1.04 });
    const COL = [CeL.R, CeL.G, CeL.T, CeL.M, CeL.V], W = 38, H = 112, GAPW = 3.4;
    // which piece of glass is at (u, v) of a tall light (u -1 .. 1 across, v 0 at its foot .. 1 at its point), and where the lead is. k: which of the four
    const pane = (k, u, v) => {
      const a = v * 5.2, row = Math.floor(a), fy = a - row, wid = v > 0.74 ? 1 - ((v - 0.74) / 0.26) ** 1.7 : 1; if (Math.abs(u) > wid) return null; const edge = Math.abs(u) > wid - 0.13 || v < 0.03; if (edge) return [-1]; const r = Math.hypot(u, (v - 0.46) * 3.4);          // a round one in the middle: a lantern in the first, a flower, a bell, a moon
      if (Math.abs(r - 0.74) < 0.055) return [-1]; if (r < 0.74) { const U = u / 0.74, V = -(v - 0.46) * 3.4 / 0.74; if (k === 0) { const in1 = Math.abs(U) < 0.42 && Math.abs(V) < 0.62; if (in1) return Math.abs(Math.abs(U) - 0.42) < 0.09 || Math.abs(Math.abs(V) - 0.62) < 0.1 ? [-1] : [1, 1.4]; return [4, -0.4]; } if (k === 1) { const b = Math.atan2(V, U), p = Math.abs(Math.cos(b * 2.5)), R = 0.28 + 0.6 * p; const q = Math.hypot(U, V); return q < 0.2 ? [1, 1.2] : q < R ? (Math.abs(q - R) < 0.08 ? [-1] : [0, 0.8]) : [2, -0.6]; } if (k === 2) { const w = 0.2 + 0.42 * clamp((V + 0.6) / 1.2, 0, 1) ** 1.6; return Math.abs(U) < w && V > -0.66 && V < 0.55 ? (Math.abs(Math.abs(U) - w) < 0.08 ? [-1] : [1, 0.6 - U]) : [3, -0.4]; } const q1 = Math.hypot(U, V), q2 = Math.hypot(U - 0.36, V + 0.12); return q1 < 0.76 && q2 > 0.6 ? [1, 1] : [4, -0.8]; }
      const L = Math.abs(fy + (row % 2 ? 0.22 : -0.22) * u * 2) < 0.075 || Math.abs(u - (row % 2 ? 0.24 : -0.24) + (fy - 0.5) * 0.3) < 0.06; if (L) return [-1]; const c = (row * 2 + (u > (row % 2 ? 0.24 : -0.24) ? 1 : 0) + k * 3) % 5; return [c, hash2(row + k * 7, u > 0 ? 1 : 0, 17) - 0.6];
    };
    const LEAD = ['#0a0810', '#1c1826', '#383248'], map = [];
    const build = k => { if (map[k]) return map[k]; const L = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = pane(k, (x - W / 2 + 0.5) / (W / 2), 1 - (y + 0.5) / H); if (p) L.push([x, y, p[0], p[1] || 0, Math.floor(y / 14) * 3 + Math.floor(x / 13)]); } return (map[k] = L); };
    const X0 = S => Math.round(CeM.usX(S) - (S.nn * W + (S.nn - 1) * GAPW) / 2), Y0 = S => Math.round(Math.min(...CeM.us(S).map(u => u.y)) - 12 - H);
    const windows = (q, T, S) => {
      const L = S.at[S.nn], C = CeM.call(S), d = S.since(S.nn, T), end = S.x ? S.x + 0.62 : L + 1.1, eat = clamp((T - end) / 0.5, 0, 1), fail = T > L && !(S.g[S.nn] > 0) ? clamp((T - L) / 0.4, 0, 1) : 0; if (T < C[0] || eat >= 1 || fail >= 1) return; const x0 = X0(S), y0 = Y0(S), sun = d >= 0 ? s01(d / 0.3) : 0, R = COL.map(c => Duo.ramp(c)), LD = Duo.ramp([...LEAD, ...LEAD, LEAD[2]]);
      CeL.sheet(q, B => { for (let k = 0; k < S.nn; k++) { if (T < C[k]) continue; const g = S.g[k], p = g > 0 ? T - S.t[k] : -1, bx = x0 + k * (W + GAPW), rise = k === 1 || k === 2 ? 0 : 9, M = build(k % 4); if (g === 0 && T > S.t[k] + 0.25) continue;
        if (p < 0) { const e = out((T - C[k]) / 0.3); for (const [x, y, c] of M) { const ed = x < 3 || x > W - 4 || c === -1 && (y < 40 || y > H - 4); if (c !== -1 || (1 - y / H) > e) continue; B.put(bx + x, y0 + rise + y, LD[ed ? 2 : 1], 0.3); } continue; }
        const fl = Math.max(0, 1 - p / 0.25); for (const [x, y, c, l, id] of M) { const h = hash2(id, k, 5), e = out((p - h * 0.12) / 0.2); if (p < h * 0.12 && c !== -1) continue; if (eat + fail > 0 && h * 0.7 + 0.3 * (y / H) < (eat + fail) * 1.05) continue; const ox = (1 - e) * (h - 0.5) * 90, oy = (1 - e) * (40 + 50 * hash2(id, k, 6)); if (c === -1) { B.put(bx + x, y0 + rise + y, LD[1], 0.34); continue; } const sh = sun * (1.3 - Math.abs(((x + bx - x0) * 0.6 + y * 0.8 - d * 90) % 160 - 20) / 60 * 0.8), i = 2 + l + 0.9 * fl + Math.max(0, sh) * 1.25 + ((x + y) % 7 === 0 ? 0.4 : 0) - (y / H) * 0.5; B.put(bx + x + ox, y0 + rise + y + oy, R[c][clamp(Math.round(i), 1, 5)], 0.32); } } });
    };
    CeM.add('sanctuary', {
      after: 1.3, quiet: ['x'], stops: { x: 0.12 },
      cam: S => { const L = S.at[S.nn], h = CeM.home(S, 0.7, { max: 1.6, y: 222, pad: 250, x: S.d * 26 }), r = S.x && CeM.row(S, S.x, { max: 1.6, x: -S.d * 60, y: 236 }); return [[0.12], h, [L - 0.1, h[1], h[2] + 2, h[3] * 1.06, 'lin'], [L + 0.4, h[1], h[2] + 6, h[3] * 1.12, 'io'], [L + 0.8, h[1], h[2] + 6, h[3] * 1.12, 'lin'], ...(S.x ? [[S.x - 0.14, h[1] + S.d * 14, h[2] + 6, h[3] * 1.05, 'io'], [S.x + 0.14, r[1], r[2], r[3], 'out'], [S.x + 0.5, r[1], r[2], r[3], 'lin'], [S.x + 1.0]] : [[L + 1.4]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [1, 0.5], [L + 0.8, 0.44], ...(S.x ? [[S.x + 0.3, 0.46], [S.x + 0.9, 0]] : [[L + 1.4, 0]])]; },
      ev: S => CeM.call(S).map((t, i) => [t, () => S.snd('ceBead', i)]),
      lit: (T, x, S) => { const d = S.since(S.nn, T); if (d < 0 || (x - S.x0) * S.d > 90) return null; const k = s01(d / 0.3) * clamp((S.x ? S.x + 0.6 : S.at[S.nn] + 1.1) + 0.4 - T, 0, 0.4) / 0.4; return { rimL: 0.8 * k, rimR: 0.8 * k }; },
      foes(S, J) { if (!S.x) return; J.each(i => { if (J.of(i).u.down) return; J.go(i, S.x, { x: J.of(i).x + S.d * 15, t: 0.08, then: 'rest' }); J.home(i, S.x + 0.44, 0.34); }); },
      hit(S, i, g, T) { if (i === 'x') { S.snd('ceRay'); S.shake(4.6, 0.4, S.d); for (const u of S.foes) S.rim(S.foe(u).cx, 70, 1, 0.4); return; } if (i < S.nn) { if (g) { S.snd('cePane', i); S.shake(1, 0.1, 0); S.light(X0(S) + i * (W + GAPW) + W / 2, Y0(S) + 60, 50, GOLD, 0.2, 0.3); } return; } if (g && !S.mem.sunny) { S.mem.sunny = true; S.snd('ceSun'); } },
      mid: S => [{ y: () => Math.min(...CeM.us(S).map(u => u.y)) - 6, draw: (q, T) => windows(q, T, S) }],
      // its colors on the floor, in front of them all, long and leaning
      floor(q, T, S) {
        const L = S.at[S.nn], d = S.since(S.nn, T), end = S.x ? S.x + 0.5 : L + 1.0; if (d < 0) return; const k = s01(d / 0.4) * (1 - s01((T - end) / 0.4)); if (k <= 0.02) return; const x0 = X0(S), y1 = Y0(S) + H, R = COL.map(c => Duo.ramp(c));
        CeL.sheet(q, B => { for (let j = 0; j < S.nn; j++) { if (!(S.g[j] > 0)) continue; const M = build(j % 4), bx = x0 + j * (W + GAPW); for (const [x, y, c, l] of M) { if (c === -1) continue; const v = 1 - y / H, Y = y1 + 4 + v * 82 * k, X = bx + x + S.d * v * 46 * k; if ((Math.round(X) + Math.round(Y)) % 2 || bayer(Math.round(X), Math.round(Y)) > 0.9 * k - v * 0.25) continue; B.dot(X, Y, 0.42 + 0.1 * l, R[c]); } } });
      },
      front(q, T, S) {
        if (!S.x) return; const x = T - S.x; if (x < -0.16 || x > 0.6) return; const x0 = X0(S), y0 = Y0(S) + 52;
        CeL.sheet(q, B => { S.foes.forEach((u, j) => { const f = S.foe(u), n = 5; for (let i = 0; i < n; i++) { const e = x + 0.1 - i * 0.012, sx = x0 + (i + 0.5) / n * (S.nn * W), sy = y0 + (i % 2) * 14, tx = f.cx + S.d * 6, ty = f.cy + (i - 2) * 9, k = clamp(e / 0.1, 0, 1), fd = clamp((x - 0.16) / 0.3, 0, 1); if (e < 0 || fd >= 1) continue; const ex = lerp(sx, tx + S.d * 90, k), ey = lerp(sy, ty + (ty - sy) / Math.max(40, Math.abs(tx - sx)) * 90, k), bx = lerp(sx, ex, fd * 0.8), by = lerp(sy, ey, fd * 0.8); B.needle(bx, by, ex, ey, (S.foes.length > 1 ? 2.4 : 3.6) * (1 - fd * 0.6), COL[(i + j) % 5], { ex: 0.35, v: 0.82, peak: 0.8 }); } if (x >= 0) for (let i = 0; i < 5; i++) B.chips(f.cx, f.cy + (i - 2) * 8, x, 6, { a: S.d > 0 ? 0 : 180, fan: 130, v: 210, s: 3, life: 0.5, R: COL[i], seed: i + j * 5 }); }); });
      },
    });
  }

  // ---------------------------------------------------------------- LANTERN COMET: she throws the lantern
  // It comes off its hook on a long chain. She swings it round once for each note, wider every time, and lets it go. It lands on them like what it is: two pounds of brass.
  // One more: it's on a chain. It comes back.
  {
    CeM.fin('lanternComet', 0.84, { str: 0, mag: 0.85, wt: 10, wind: -0.1, keys: [[-0.46, 'cmFollow', 0.2], [-0.24, 'cmReady', 0.18], [0, 'cmCoil', 0.14, 'in'], [0.2, 'cmReady', 0.14, 'out'], [0.42, 'hop', 0.12]] }, { tail: [[0.7, 'settle', 0.24], [0.98, 'idle', 0.26]], end: 0.98 });
    for (const n of ['cmSpinA', 'cmSpinB', 'cmCoil', 'cmThrow', 'cmFollow', 'cmWatch', 'cmWind', 'cmReady']) for (const m of [n, n + '62']) if (HEAL_POSES[m]) HEAL_POSES[m] = Object.assign({}, HEAL_POSES[m]);
    // the lantern as big as it really is up close: a brass cage, glass, a flame, a ring on top. a: how it hangs
    const brass = (B, x, y, s, a, t, o = {}) => {
      const C = Duo.ramp(CeL.B), G = Duo.ramp(CeL.G), ca = Math.cos(a), sa = Math.sin(a), P = (u, v, c, z = 0.75) => B.put(x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s, c, z), st = 0.62 / s, hot = o.hot || 0, q = 1.1 / s;
      if (s > 0.8) { for (let v = -9.5 - q; v <= 7.4 + q; v += st) { const h = (v < -5 ? Math.max(0.6, 1 + (v + 9.5) * 1.15) : v > 5 ? 5.2 : v > -5 && v < 5 ? 4.2 : 5.6) + q; for (const u of [-h, -h + st, h - st, h]) P(u, v, C[0], 0.62); } for (let u = -5; u <= 5; u += st) P(u, 7.4 + q, C[0], 0.62); }
      for (let v = -5; v <= 5; v += st) for (let u = -4.2; u <= 4.2; u += st) { const bar = Math.abs(Math.abs(u) - 3.9) < 0.5 || Math.abs(u) < 0.42, f = Math.hypot(u * 0.8, v - 1); P(u, v, bar ? C[u < 0 ? 4 : 2] : G[clamp(Math.round(5.2 - f * 0.75 + 0.5 * Math.sin(t * 21 + u) + hot), 2, 5)], 0.7); }
      for (let v = -9.5; v <= -5; v += st) { const h = 1 + (v + 9.5) * 1.15; for (let u = -h; u <= h; u += st) P(u, v, C[clamp(Math.round(3.7 - u / h * 1.3 - (v > -5.8 ? 1.4 : 0)), 1, 5)]); } for (let v = 5; v <= 7.4; v += st) { const h = 5.2 - (v - 5) * 0.5; for (let u = -h; u <= h; u += st) P(u, v, C[clamp(Math.round(3.8 - u / h * 1.3 - (v - 5) * 0.7), 1, 5)]); }
      for (let i = 0; i < TAU; i += 0.2) P(Math.cos(i) * 2, -11.2 + Math.sin(i) * 2, C[i > Math.PI ? 5 : 2]);
    };
    CeL.brass = brass;
    const chain = (B, x0, y0, x1, y1, sag, t) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 3.4)), C = Duo.ramp(CeL.B); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + 4 * sag * k * (1 - k); if (i % 2) { B.put(x, y, C[4], 0.6); B.put(x, y + 1, C[2], 0.6); } else { B.put(x - 1, y, C[3], 0.6); B.put(x, y, C[1], 0.58); B.put(x + 1, y, C[5], 0.6); B.put(x, y - 1, C[3], 0.6); } } };
    const TH = 0.42, hook = S => { const v = S.v, p = v.p; if (!p) return [v.x, v.y - 40]; const G = healRig(p), f = (v.flip ? -1 : 1) * (p.fl > 0.5 ? -1 : 1); return [v.x + f * G.hook.x, v.y + (v.lift || 0) + G.hook.y]; };
    const where = (S, T) => {          // the lantern: x, y, how big, how it hangs, which side of her it is on
      const n = S.nn, L = S.at[n], P0 = S.at[0], HK = hook(S), f = S.foe(), go = Math.min(TH, L - S.at[n - 1] - 0.05), C = CeM.call(S), rel = L - go; if (T < P0 - 0.42) return null;
      if (T < rel) { const h = Math.max(0, T - P0 + 0.42), w = s01(h / 0.42), a = 1.2 + h * 5.2 + h * h * 6.4, r = lerp(5, 38 + 32 * clamp((T - P0) / Math.max(0.2, rel - P0), 0, 1), w); return { x: HK[0] + Math.cos(a) * r * S.d, y: HK[1] + 8 * w + Math.sin(a) * r * 0.42, s: lerp(0.5, 1.25, w) * (1 + 0.16 * Math.sin(a)), a: -Math.cos(a) * 0.9 * S.d * w, z: Math.sin(a), ang: a, r, HK }; }
      const hit = S.g[n] !== 0, tx = f.cx - S.d * 6, ty = f.cy - 2, k = clamp((T - rel) / go, 0, 1), s = 1.75; if (T < L) { const e = k * k * (1.6 - 0.6 * k), x = lerp(HK[0], hit ? tx : tx + S.d * 60, e), y = lerp(HK[1] - 6, hit ? ty : S.tgt.y - 8, e) - Math.sin(Math.PI * e) * 34; return { x, y, s: lerp(1.25, s, k), a: -S.d * (0.6 + k * 0.9), z: 1, HK, fly: k }; }
      const d = T - L, X = S.x || L + 0.9, back = X - 0.2; if (d < 0.1 && hit) return { x: tx, y: ty, s, a: -S.d * 1.4, z: 1, HK };
      // it goes by, and lies back on its chain behind them for a moment
      const bx = clamp(f.x + S.d * 74, 40, AW - 34), by = S.tgt.y - 26; if (T < back) { const u = clamp((d - 0.1) / Math.max(0.1, back - L - 0.1), 0, 1), e = out(u); return { x: lerp(hit ? tx : tx + S.d * 60, bx, e), y: lerp(hit ? ty : S.tgt.y - 8, by, e) - Math.sin(Math.PI * Math.min(1, u * 1.2)) * 26, s: 1.6, a: S.d * (1 - u) * 5, z: -1, HK, slack: 1 - 0.7 * u }; }
      const u = clamp((T - back) / 0.36, 0, 1), hx = f.cx + S.d * 5, hy = f.cy; if (T < X) { const e = ((T - back) / 0.2) ** 2; return { x: lerp(bx, hx, e), y: lerp(by, hy, e), s: 1.8, a: S.d * 1.5, z: 1, HK, fly: e, rev: true }; } const e = (T - X - 0.1) / 0.34; if (e < 0 && S.x) return { x: hx, y: hy, s: 1.8, a: S.d * 1.5, z: 1, HK }; if (e >= 1) return null; const k2 = clamp(e, 0, 1); return { x: lerp(hx, HK[0] + S.d * 3, k2), y: lerp(hy, HK[1] + 8, k2) - Math.sin(Math.PI * k2) * 30, s: lerp(1.75, 0.55, k2), a: S.d * (1 - k2) * 6, z: 1, HK, fly: k2 * 0.6, rev: true };
    };
    const lamp = (q, T, S, side) => {
      const w = where(S, T); S.mem.off = !!w; if (!w || (w.z < 0) !== (side < 0)) return; CeL.sheet(q, B => {
        const HK = w.HK; chain(B, HK[0], HK[1], w.x - Math.sin(-w.a) * -11 * w.s * 0.9, w.y - Math.cos(w.a) * 11 * w.s, w.slack ? 14 * w.slack : w.r ? 0 : 3, T);
        // the light it leaves: a band behind it, amber, solid, thin at its end
        const n = 22, pts = []; for (let i = 0; i <= n; i++) { const p = where(S, T - i * 0.011); if (!p) break; if (w.r && p.z * side < -0.15) break; if (pts.length && Math.hypot(pts[pts.length - 1][0] - p.x, pts[pts.length - 1][1] - p.y) > 60) break; pts.push([p.x, p.y]); } if (pts.length > 3) for (let i = pts.length - 1; i > 0; i--) { const k = 1 - i / pts.length, W2 = 4.6 * w.s * Math.pow(k, 1.3), C = Duo.ramp(CeL.P), dx = pts[i - 1][0] - pts[i][0], dy = pts[i - 1][1] - pts[i][1], l = Math.hypot(dx, dy); if (l < 0.4) continue; for (let s = 0; s <= l; s += 0.8) for (let v = -W2; v <= W2; v += 0.8) B.put(pts[i][0] + dx * s / l - dy / l * v, pts[i][1] + dy * s / l + dx / l * v, C[clamp(Math.round((1 - Math.abs(v) / Math.max(0.8, W2)) * 2.4 * k + 0.8), 1, 3)], 0.2 + 0.2 * k); }
        brass(B, w.x, w.y, w.s, w.a, T);
      });
    };
    CeM.add('lanternComet', {
      after: 0.7, quiet: ['x'], stops: { x: 0.14 },
      start(S) { S.mem.off = false; },
      cam: S => { const n = S.nn, L = S.at[n], f = S.foe(), m = CeM.both(S, 0.7, { max: 1.9, pad: 140 }), z = 1.95; return [[0.12], m, [S.at[0] - 0.4, m[1], m[2], m[3], 'lin'], [L - 0.44, lerp(S.x0, m[1], 0.7), m[2] - 2, m[3] * 1.08, 'io'], [L - 0.02, f.cx - S.d * 40, f.cy, z, 'io'], [L + 0.4, f.cx - S.d * 26, f.cy - 2, z, 'lin'], ...(S.x ? [[S.x - 0.2, f.cx + S.d * 2, f.cy - 2, z * 0.98, 'io'], [S.x + 0.12, f.cx - S.d * 26, f.cy, z, 'out'], [S.x + 0.3, f.cx - S.d * 30, f.cy, z, 'lin'], [S.x + 0.8]] : [[L + 0.8]])]; },
      dark: S => { const L = S.at[S.nn]; return [[0.3, 0], [0.9, 0.4], [L + 0.3, 0.36], ...(S.x ? [[S.x + 0.2, 0.36], [S.x + 0.7, 0]] : [[L + 0.7, 0]])]; },
      slow: S => (S.x ? [[S.x - 0.12, S.x + 0.22, 0.36]] : []),
      ev: S => [[S.at[0] - 0.4, () => S.snd('ceChain')], [S.at[S.nn] - 0.42, () => S.snd('ceChain')]].concat(S.x ? [[S.x - 0.22, () => S.snd('ceChain'), 'x']] : []),
      foes(S, J) { const i = CeM.me(S, J), L = S.at[S.nn]; if (CeM.in(S, S.nn)) { J.go(i, L, { x: J.of(i).x + S.d * 22, t: 0.08, up: 8, spin: 12 }); J.home(i, L + 0.4, 0.24); } if (S.x) { J.go(i, S.x, { x: J.of(i).x - S.d * 34, t: 0.12, up: 20, spin: -26 }); J.home(i, S.x + 0.56, 0.3); } },
      hit(S, i, g, T) { const f = S.foe(); if (i === 'x' || (i === S.nn && g)) { S.snd('ceClang'); S.shake(i === 'x' ? 6 : 4.4, 0.36, i === 'x' ? -S.d : S.d); S.light(f.cx, f.cy, 74, GOLD, 0.26, 0.3); S.rim(f.cx, 110, 1, 0.34); S.mem['h' + i] = [f.cx, f.cy]; return; } if (i < S.nn && g) { S.snd('ceChain'); const w = where(S, T); if (w) S.light(w.x, w.y, 46, GOLD, 0.3, 0.2); } },
      mid: S => [{ y: () => S.y0 - 0.7, draw: (q, T) => { if (T < S.at[S.nn] - 0.3) lamp(q, T, S, -1); } }, { y: S.by(-1), draw: (q, T) => { if (T >= S.at[S.nn] - 0.3) lamp(q, T, S, -1); } }],
      front(q, T, S) {
        lamp(q, T, S, 1); CeL.sheet(q, B => { for (const i of [S.nn, 'x']) { const e = S.since(i, T), p = S.mem['h' + i]; if (e < 0 || e > 0.7 || !p) continue; const s = i === 'x' ? -S.d : S.d; B.chips(p[0], p[1], e, 20, { a: s > 0 ? 0 : 180, fan: 190, v: 260, s: 3.2, life: 0.55, R: CeL.G, seed: 3 }); if (e < 0.16) B.star(p[0], p[1], 38 * (1 - e / 0.16), 1, CeL.G, { a: 0.4 }); for (let j = 0; j < 5; j++) { const h = hash2(j, 4, i === 'x' ? 9 : 2), t = e, x = p[0] + s * (30 + 110 * h) * t, y = p[1] - (60 + 80 * h) * t + 260 * t * t; B.flame(x, y, 9 * (1 - t / 0.7), T, { seed: j, k: clamp(1 - t / 0.7, 0, 1) }); } } });
      },
    });
    const po = View.poseOf; View.poseOf = function (v, t) { const r = po.apply(this, arguments); if (r && r.p && v.u && v.u.kind === 'healer') { const S = PtK.of(this.F && this.F.act); if (S && S.K.id === 'lanternComet' && S.mem.off) r.p = Object.assign({}, r.p, { noLamp: 1 }); } return r; };
  }
}
