'use strict';
// SIMON'S FIRST THREE THAT SPEND MARKS, AGAIN (2026-12-29, docs/plan/91-every-move-again-simon.md): Coup, Rend, Expose. As js/plus/simon-again-a.js.
if (typeof SiM !== 'undefined' && typeof View !== 'undefined' && !SiM.OLD) {
  const s01 = SiL.s01, out = SiL.out, now = S => S.V.F.t;
  // while the keys are being typed: each right one lays a line as thin as a hair where one of the cuts is going to go. f(i) gives the line
  SiM.hairs = (S, B, T, f, n) => { if (T >= S.at[1] - 0.02) return; for (let i = 0; i < Math.min(S.keys, n); i++) { const t = now(S) - S.mem.k[i], L = f(i); B.needle(L.x0, L.y0, L.x1, L.y1, 0.6, L.R, { to: out(t / 0.12), v: 0.34 + 0.5 * Math.exp(-t * 7), dark: 0 }); } };
  const key = (S, i, V, t) => { (S.mem.k = S.mem.k || [])[i] = t; }, start = S => { S.mem.k = []; };

  // ---------------------------------------------------------------- COUP: the cuts that wait
  // Seven passes, a line left by each and a shadow of him at the end of each. One long one, straight through; he slides to a stop with his back to them. Quiet. He flicks the sword,
  // and every line opens at once. One more: back the other way, and that line is as long as the picture.
  {
    const Q = [[2, 1, 0, 3], [-10, -1, 0, -6], [80, 1, -7, 0], [-66, 1, 8, 0], [38, 1, 0, -5], [-40, -1, 3, 4], [-3, 1, 0, 9]], POP = 1.41, G = ['fxT', 'fxTb', 'fxDv', 'fxRise', 'fxLo', 'fxLoB', 'fxT'];
    const L = (S, i, f) => { const k = SiM.k(f), q = Q[i], l = Math.abs(q[0]) > 60 ? 62 : 82; return SiL.thru(f.cx + q[2], SiM.y(f) + q[3] * k, q[0], [l * k, (l + 8) * k], q[1] * S.d, 2.3, SiL.tone(S, i, 7)); };
    SiM.P({ siCoG: { from: 'fxG', bk: 1.3, fl: 1, drop: 8 }, siCoT: { from: 'fxT', bk: -0.5, fl: 1 }, siCoK: { from: 'coupSk', bk: -0.72, fl: 1 }, siCoS: { from: 'coupFl', bk: -0.72, fl: 1 }, siCoU: { from: 'coupSt', bk: 1.3, fl: 1 } });
    SiM.fin('coup', POP + 0.72, { str: 0.7, wt: 9, wind: -0.1, keys: [[-0.46, 'siCoU', 0.16], [-0.12, 'siCoG', 0.24], [0, 'siCoT', 0.1, 'in'], [0.2, 'siCoK', 0.18, 'out'], [0.52, 'siCoS', 0.12, 'in']] }, { tail: [[1.18, 'home', 0.36]], end: 1.2 });
    const pop = S => S.at[8] + POP;
    PtK.add('coup', {
      after: 0.6, key, start, quiet: ['x'], stops: { 8: 0.12, x: 0.1 },
      cam: S => { const f = S.foe(), P = pop(S), x = f.x, y = SiM.y(f) - 4, d = S.d; return [[0.5], [0.92, x - d * 6, y, '1.05'], [1.9, x, y, '1.14', 'io'], [2.14, x + d * 8, y, '1.24', 'out'], [2.5, x + d * 22, y, '1.14'], [P - 0.06, x + d * 24, y, '1.34', 'io'], [P + 0.07, x + d * 20, y, '1.46', 'out']].concat(S.x ? [[S.x - 0.2, x + d * 14, y, '1.2', 'io'], [S.x + 0.06, x - d * 62, y - 6, '0.84', 'out'], [S.x + 0.5, x - d * 62, y - 6, '0.84'], [S.x + 1]] : [[P + 0.42, x + d * 20, y, '1.4'], [P + 0.86]]); },
      dark: S => { const P = pop(S), X = S.x || P + 0.1; return [[0.1, 0], [0.5, 0.26], [0.9, 0.5], [P, 0.62], [X + 0.1, 0.62], [X + 0.75, 0]]; }, slow: S => [[2.06, 2.3, 0.5], [pop(S) - 0.03, pop(S) + 0.16, 0.36]].concat(S.x ? [[S.x - 0.05, S.x + 0.26, 0.4]] : []),
      ev: S => { const P = pop(S); return [[P - 0.06, s => s.snd('siFlick')], [P, s => { s.snd('siOpen', 0.4 + 0.12 * s.marks); s.snd('siShed', 0.9, 0.16); s.jolt(1.5); s.shake(5, 0.4); const f = s.foe(); s.rim(f.cx, 110, 1, 0.4); s.light(f.cx, f.cy, 110, [200, 160, 255], 0.4, 0.4); s.stop(0.09); }]].concat(S.x ? [[S.x - 0.12, s => s.snd('dWhirl')]] : []); },
      hit(S, i, g) { const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siLong'); S.snd('siShed', 1, 0.34); S.shake(4.4, 0.36, -S.d); S.rim(f.cx, 120, 1, 0.4); return; } if (!i) return; if (i < 8) { S.snd('siLine', i - 1); S.rim(f.cx, 60, 0.4, 0.14); } else { S.snd('siThrough'); S.shake(3, 0.24, S.d); S.rim(f.cx, 90, 0.8, 0.3); } },
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(), P = pop(S); for (let i = 1; i < 9; i++) { const d = T - S.at[i], o = T - P; if (d >= 0 && T < P + 0.6) SiL.wound(q, f.v, 0, SiM.y(f) - f.y, i === 8 ? 0 : Q[i - 1][0] * S.d * Q[i - 1][1], o >= 0 ? 1 - o / 0.6 : 0.3 + 0.7 * Math.exp(-d * 5), i === 8 ? SiL.V : SiL.tone(S, i - 1, 7), o >= 0 ? 2.6 : 1.3); } } }],
      floor(q, T, S) { const f = S.foe(), k = s01((T - 0.9) / 0.2) * (1 - s01((T - pop(S) - 0.2) / 0.5)); if (k > 0.03) Duo.pool(q, f.x, f.y + 1, 74 * SiM.k(f), ['#1a0c33', '#2c1458', '#472189', '#6a3cc0'], 0.6 * k, 0.26); },
      front(q, T, S) {
        const f = S.foe(), P = pop(S), o = T - P, x = S.since('x', T), n = Q.length;
        for (let i = 1; i <= n; i++) { const d = T - S.at[i]; if (d >= 0.02 && d < 0.34) { const p = DUEL_POSES[G[i - 1]], bx = S.V.strikeAt(S.a).x; SiL.ghost(q, S, p, bx + (f.x - bx) * 2 * (p.bk || 0), S.sy, 0.8 * (1 - d / 0.34), { flip: S.d < 0 ? !p.fl : !!p.fl, R: SiL.tone(S, i - 1, n) }); } }
        if (x >= 0 && x < 0.5) for (let i = 0; i < 4; i++) { const bx = S.V.strikeAt(S.a).x, w = lerp(1.1, -0.25, i / 3); SiL.ghost(q, S, DUEL_POSES.siCoT, bx + (f.x - bx) * 2 * w, S.sy, 0.75 * (1 - x / 0.5) * (0.5 + 0.17 * i), { flip: S.d > 0, R: S.gold && i > 1 ? SiL.G : SiL.V }); }
        SiL.sheet(q, B => {
          SiM.hairs(S, B, T, i => L(S, i % n, f), n); const tip = T >= S.at[8] ? S.tip(8) : null;
          for (let i = 0; i < n; i++) { const d = T - S.at[i + 1], H = L(S, i, f); if (d < 0) continue; if (o >= 0 && o < 0.12) B.slit(H, 1 + (3.4 + 2 * hash2(i, 2, 3)) * Math.sin(o / 0.12 * Math.PI * 0.8)); else B.hang(H, d, o - 0.12 - 0.012 * i, { seed: i + 2, fly: 34, fall: 44, life: 0.7, draw: 0.04 }); }
          if (tip) { const d = T - S.at[8], H = { x0: f.x - S.d * 120, y0: tip[1], x1: f.x + S.d * 138, y1: tip[1], w: 3.8, R: S.gold ? SiL.G : SiL.V, peak: 0.55 }; if (o >= 0 && o < 0.12) B.slit(H, 1.5 + 6.5 * Math.sin(o / 0.12 * Math.PI * 0.8)); else B.hang(H, d, o - 0.12, { seed: 20, fly: 30, life: 0.7, draw: 0.06 }); }
          if (o >= -0.02 && o < 0.6) B.star(f.cx, SiM.y(f), (52 + 7 * S.marks) * SiM.k(f), o < 0.12 ? 0.4 * out((o + 0.02) / 0.1) : o < 0.18 ? lerp(0.4, 1, (o - 0.12) / 0.06) : 1 - s01((o - 0.18) / 0.4), S.gold ? SiL.G : SiL.V, { tall: 1.25 });
          // the glint that runs down the sword before the flick
          if (T > P - 0.5 && T < P - 0.08) { const b = S.blade(), u = (T - P + 0.5) / 0.4; B.glint(lerp(b[0][0], b[1][0], u), lerp(b[0][1], b[1][1], u), 3, 1, SiL.V); }
          if (x >= 0) { const y = S.tip('x')[1]; B.hang({ x0: f.x + S.d * 250, y0: y, x1: f.x - S.d * 460, y1: y, w: 7.4, R: S.gold ? SiL.G : SiL.V, peak: 0.36 }, x, x - 0.4, { seed: 40, fly: 26, fall: 50, life: 0.7, draw: 0.07, each: 9 }); if (x < 0.4) B.star(f.cx, y, 50 * SiM.k(f), 1 - s01(x / 0.4), SiL.V, { tall: 1.3 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- REND: a tear
  // Red and ragged, the only one of his that isn't neat. Each pass opens the same tear a bit further; the last goes across it and it gapes.
  // One more: he hooks the point in it and rips it open both ways.
  {
    const A = 58, T1 = [0.92, 1.06, 1.18, 1.28, 1.37, 1.45];
    SiM.P({ siReG: { from: 'psG', bk: 0.02, drop: 8, rEx: 4, rEy: -17, rHx: 11, rHy: -16, wa: -8 }, siReH: { from: 'psG', bk: 0.04, ff: 12, fb: -8, drop: 9, lean: 6, rEx: 7, rEy: -17, rHx: 14, rHy: -16, wa: 4 }, siReU: { from: 'fxRise', bk: 0, fl: 0, air: 8, ff: 7, fb: -9, lean: -3, tip: -10, rEx: 1, rEy: -28, rHx: -2, rHy: -37, wa: -118, lEx: -6, lEy: -18, lHx: -13, lHy: -13, wb: 170 }, siReE: { from: 'fxRise', bk: 0, fl: 0, air: 0, ff: 7, fb: -6, drop: 2, lean: -2, tip: -8, rEx: -1, rEy: -28, rHx: -6, rHy: -35, wa: -140, lEx: -6, lEy: -18, lHx: -12, lHy: -14, wb: 170 } });
    SiM.fin('rend', 0.84, { str: 0.6, wt: 9, wind: -0.1, keys: [[-0.46, 'siReG', 0.16], [-0.3, 'siReH', 0.1, 'in'], [-0.12, 'siReH', 0.05], [0, 'siReU', 0.1, 'in'], [0.2, 'siReE', 0.14, 'out']] }, { tail: [[0.5, 'ready', 0.18], [0.9, 'home', 0.26]], end: 0.92 });
    // how wide and how long the tear is
    const SIZE = (S, T, f) => { const k = SiM.k(f); let w = 0, l = 0; for (let i = 0; i < T1.length; i++) { const d = T - S.at[i + 1]; if (d < 0) break; w = 1.4 + 0.85 * i + 2.4 * Math.exp(-d * 12); l = 24 + 7 * i; } const d = S.since(7, T), x = S.since('x', T), pull = S.x ? s01((T - S.x + 0.3) / 0.12) - s01((T - S.x + 0.02) / 0.06) : 0; if (d >= 0) { w = 8 + 5 * Math.exp(-d * 9) + 1.4 * Math.sin(T * 9); l = 74; } w += pull * 1.5; if (x >= 0) { w = (26 * (x < 0.05 ? out(x / 0.05) : 1)) * (1 - 0.72 * s01((x - 0.12) / 0.5)); l = 74 + 44 * out(x / 0.08); } return [w * k, l * k]; };
    PtK.add('rend', {
      after: 0.7, key, start, tint: '#14040a', quiet: ['x'], stops: { 7: 0.13, x: 0.15 },
      cam: S => { const f = S.foe(), x = f.x, y = SiM.y(f) - 4, X = S.x || S.at[7]; return [[0.5], [0.92, x - S.d * 6, y, '1.04'], [1.9, x, y, '1.1', 'io'], [2.1, x, y, '1.22', 'out']].concat(S.x ? [[X - 0.16, x - S.d * 8, y, '1.3', 'io'], [X + 0.06, x - S.d * 4, y - 6, '1.1', 'out']] : []).concat([[X + 0.5, x, y - 4, '1.1'], [X + 0.95]]); },
      dark: S => { const X = S.x || S.at[7]; return [[0.1, 0], [0.5, 0.24], [0.95, 0.46], [X + 0.2, 0.5], [X + 0.8, 0]]; }, slow: S => [[S.at[7] - 0.05, S.at[7] + 0.2, 0.5]].concat(S.x ? [[S.x - 0.04, S.x + 0.26, 0.36]] : []),
      ev: S => (S.x ? [[S.x - 0.28, s => { s.snd('siTear', 0.1); s.jolt(0.5); }]] : []),
      hit(S, i, g) { if (!i) return; const f = S.foe(); if (i === 'x') { S.snd('siTear', 1); S.snd('siThrough'); S.shake(5.4, 0.42); S.rim(f.cx, 120, 1, 0.4); S.light(f.cx, f.cy, 120, [255, 70, 80], 0.42, 0.5); return; } S.snd('siTear', i === 7 ? 0.7 : 0.08 * i); S.rim(f.cx, 70, i === 7 ? 0.9 : 0.4, 0.2); if (i === 7) { S.shake(3.6, 0.3); S.light(f.cx, f.cy, 90, [255, 80, 80], 0.32, 0.36); } },
      floor(q, T, S) { const f = S.foe(), k = s01((T - 0.9) / 0.4) * (1 - s01((T - (S.x || S.at[7]) - 0.4) / 0.6)); if (k > 0.03) Duo.pool(q, f.x, f.y + 1, 66 * SiM.k(f), ['#24060e', '#430b18', '#701424', '#a82434'], 0.6 * k, 0.26); },
      front(q, T, S) {
        const f = S.foe(), a = A * S.d, y = SiM.y(f), k = SiM.k(f), [w, l] = SIZE(S, T, f), end = (S.x || S.at[7]) + (S.x ? 0.62 : 0.7), gone = s01((T - end) / 0.35), d7 = S.since(7, T), x = S.since('x', T); SiL.sheet(q, B => {
          SiM.hairs(S, B, T, i => SiL.thru(f.cx + (i % 3 - 1) * 5, y + (i % 2 ? 4 : -4), (A + (i % 2 ? 7 : -7)) * S.d, 62 * k, 1, 1, SiL.R), 8);
          for (let i = 0; i < 6; i++) { const d = T - S.at[i + 1]; if (d < 0 || d > 0.22) continue; const L = SiL.thru(f.cx + (i % 3 - 1) * 4, y, (i % 2 ? 180 - A : A) * S.d + (i % 3 - 1) * 5, 78 * k, 1, 3, SiL.R), gp = s => Duo.nz(s * 26 + i * 9, 3) < 0.2 + d * 2; B.needle(L.x0, L.y0, L.x1, L.y1, 3.4 * (1 - d / 0.22), SiL.R, { to: clamp(d / 0.04, 0.1, 1), gap: gp }); B.drops(f.cx, y, L === 0 ? 0 : a, d, 7, SiL.R, { seed: i + 3, L: 20, v: 130, life: 0.22 }); }
          if (w > 0 && gone < 1) B.tear(f.cx, y, a, l * (1 - 0.3 * gone), w * (1 - gone), SiL.R, { seed: S.seed, hot: 1 - 0.7 * gone });
          if (d7 >= 0) { const L = { x0: f.cx - S.d * 74 * k, y0: y + 5, x1: f.cx + S.d * 84 * k, y1: y - 7 }; if (d7 < 0.34) B.needle(L.x0, L.y0, L.x1, L.y1, 5 * (1 - s01(d7 / 0.34)), SiL.R, { to: clamp(d7 / 0.05, 0.1, 1), gap: s => Duo.nz(s * 30, 8) < d7 * 1.6 }); B.drops(f.cx, y, a, d7, 22, SiL.R, { seed: 30, L: 40 * k, v: 210 }); if (S.gold && d7 < 0.4) B.star(f.cx, y, 30 * k, 1 - s01(d7 / 0.4), SiL.G); }
          if (x >= 0) { B.drops(f.cx, y, a, x, 40, SiL.R, { seed: 50, L: 80 * k, v: 330, life: 0.8, s: 6.5 }); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, h = hash2(i, 3, 7), t = x - 0.01 * i, e = out(t / 0.4), g = 1 - s01((t - 0.12) / 0.36), b = a + s * 90 + (h - 0.5) * 60, r0 = (16 + 60 * e) * k, X = f.cx + Math.cos(a * D2R) * (h - 0.5) * 90 * k + Math.cos(b * D2R) * r0, Y = y + Math.sin(a * D2R) * (h - 0.5) * 90 * k + Math.sin(b * D2R) * r0; if (t > 0 && g > 0) B.band(SiL.curve([[X, Y], [X + Math.cos((b + 30) * D2R) * 18 * k, Y + Math.sin((b + 30) * D2R) * 18 * k], [X + Math.cos((b - 24) * D2R) * 38 * k, Y + Math.sin((b - 24) * D2R) * 38 * k]], 14), 4.4 * k * g, SiL.R, { sheer: 0.1, seed: i, k: 0.5 + 0.5 * g }); } }
        });
      },
    });
  }

  // ---------------------------------------------------------------- EXPOSE: unwrapping
  // Six points of light set round their body and one ribbon wound through them. He goes in, and their guard comes away in one long piece.
  // One more: the ribbon is on his sword now, and it comes back at them like a whip.
  {
    const TURN = 3.2, C0 = (f, s, r = 1) => { const k = SiM.k(f), a = (-60 + s * 360 * TURN) * D2R, R = (27 + 7 * Math.sin(s * Math.PI)) * k * r; return [f.x + Math.sin(a) * R, f.y - (f.up || 0) - 4 - s * (f.h * 0.94) + Math.cos(a) * R * 0.24, Math.cos(a)]; }, PIN = i => (i + 0.35) / 6;
    SiM.P({ siExU: { from: 'flA', adv: 1, bk: -0.2, tip: -12, rEx: -3, rEy: -31, rHx: -7, rHy: -38, wa: -160 }, siExG: { from: 'cutG', bk: -0.12, drop: 3, lean: -5, tip: -8, rEx: -8, rEy: -27, rHx: -13, rHy: -31, wa: -196 }, siExC: { from: 'cut', bk: 0 }, siExF: { from: 'cutF', bk: 0 } });
    SiM.fin('expose', 0.92, { str: 0.55, wt: 7, wind: -0.1, keys: [[-0.5, 'siExU', 0.22, 'out'], [-0.16, 'siExG', 0.2], [0, 'siExC', 0.1, 'in'], [0.12, 'siExF', 0.12, 'out']] }, { tail: [[0.44, 'settle', 0.16], [0.8, 'home', 0.26]], end: 0.82 });
    // the ribbon: what's still round them, and what has come loose and flies back over his head. p: how much has come off
    const RIB = (S, f, p) => { const P = [], n = 70, t = now(S); for (let i = 0; i <= n; i++) { const s = i / n; if (s >= p) P.push(C0(f, 1 - s)); } if (p > 0.01) { const a = P.length ? P[0] : [f.x, f.y - 10, 1], b = S.blade()[1], m = Math.max(8, Math.round(60 * p)), Q = []; for (let i = m; i >= 1; i--) { const u = i / m, w = u * p; Q.push([lerp(a[0], b[0], Math.min(1, u * 1.1)) - S.d * 128 * w * u * u, lerp(a[1], b[1], Math.min(1, u * 1.1)) - 60 * w * Math.sin(u * 2.7) + Math.sin(u * 9 - t * 11) * 6.5 * u * p, 0.7]); } return Q.concat(P); } return P; };
    PtK.add('expose', {
      after: 0.6, key, start, quiet: [1, 2, 3, 4, 5, 6, 'x'], stops: { 7: 0.12, x: 0.12 },
      cam: S => { const f = S.foe(), x = f.x, y = SiM.y(f) - 6, X = S.x || S.at[7]; return [[0.5], [0.92, x - S.d * 6, y, '1.1'], [1.8, x - S.d * 6, y, '1.26', 'io'], [S.at[7] + 0.05, x - S.d * 10, y, '1.32', 'out'], [S.at[7] + 0.4, x - S.d * 40, y - 6, '1']].concat(S.x ? [[X - 0.12, x - S.d * 40, y - 6, '1'], [X + 0.06, x - S.d * 6, y, '1.26', 'out']] : []).concat([[X + 0.45, x - S.d * 10, y, '1.2'], [X + 0.85]]); },
      dark: S => { const X = S.x || S.at[7]; return [[0.1, 0], [0.5, 0.2], [0.95, 0.4], [X + 0.3, 0.4], [X + 0.8, 0]]; }, slow: S => [[S.at[7] - 0.04, S.at[7] + 0.22, 0.5]].concat(S.x ? [[S.x - 0.03, S.x + 0.22, 0.4]] : []),
      ev: S => [[S.at[7] + 0.02, s => { if (s.g[7]) s.snd('siPeel'); }]].concat(S.x ? [[S.x - 0.13, s => s.snd('siWhip')]] : []),
      hit(S, i, g) { if (!i) return; const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siShed', 0.8, 0.1); S.shake(4, 0.32, S.d); S.rim(f.cx, 100, 1, 0.35); S.light(f.cx, f.cy, 84, [190, 140, 255], 0.3, 0.3); return; } if (i < 7) S.snd('siPin', i - 1); else { S.snd('siTight'); S.shake(2.6, 0.24, S.d); } S.rim(f.cx, 60, i === 7 ? 0.8 : 0.35, 0.2); },
      mid: S => [{ y: S.by(-1), draw: (q, T) => SiL.sheet(q, B => EX(S, B, T, -1)) }, { y: S.by(1), draw: (q, T) => SiL.sheet(q, B => EX(S, B, T, 1)) }],
      front(q, T, S) {
        const x = S.since('x', T), pre = S.x ? T - S.x : -9, f = S.foe(), k = SiM.k(f); if (pre < -0.14) return; SiL.sheet(q, B => {
          const b = S.blade(), h = b[1], u = clamp((pre + 0.14) / 0.14, 0, 1), y = SiM.y(f), e = x >= 0 ? 1 - s01((x - 0.16) / 0.3) : 1;          // out over his head, and the end of it comes round and cracks into them
          if (x < 0.16 || x < 0) { const tx = lerp(h[0] - S.d * 90, f.cx + S.d * 34, u * u), ty = lerp(h[1] - 40, y + 4, u * u), P = SiL.curve([[h[0], h[1]], [lerp(h[0], tx, 0.4) - S.d * 26 * (1 - u), lerp(h[1], ty, 0.3) - 46 * (1 - u * u * 0.6)], [lerp(h[0], tx, 0.75), ty - 30 * (1 - u) - 8], [tx, ty]], 46); B.band(P, 5.4 * k, SiL.V, { sheer: 0.15, peak: 0.5, k: 1 }); }
          if (x >= 0) { const L = SiL.thru(f.cx, y, 16 * S.d, [70 * k, 92 * k], S.d, 5.4, S.gold ? SiL.G : SiL.V); B.hang(L, x, x - 0.24, { seed: 6, fly: 26, fall: 40, life: 0.62, draw: 0.04 }); if (x < 0.36) B.star(f.cx, y, 46 * k, 1 - s01(x / 0.36), SiL.V, { a: 45 * 0 }); if (e < 0) B.glint(0, 0, 0, 0); }
        });
      },
    });
    const EX = (S, B, T, side) => {
      const f = S.foe(), k = SiM.k(f), n = [1, 2, 3, 4, 5, 6].filter(i => T >= S.at[i]).length, d7 = S.since(7, T), R = i => SiL.tone(S, i, 6); if (S.x && T > S.x - 0.12) return;
      if (T < S.at[1]) { if (side > 0) for (let i = 0; i < Math.min(S.keys, 8); i++) { const t = now(S) - S.mem.k[i], c = C0(f, PIN(i % 6)); B.glint(c[0], c[1], 2, 0.34 + 0.6 * Math.exp(-t * 6), SiL.V); } return; }
      const last = S.at[n] || 0, to = d7 >= 0 ? 1 : (PIN(n - 1) - (n > 1 ? (PIN(n - 1) - PIN(n - 2)) * (1 - out((T - last) / 0.09)) : 0)), pull = d7 < 0 ? 0 : s01((d7 - 0.02) / 0.5), end = S.x ? 1 : 1 - s01((d7 - 0.5) / 0.3); if (end <= 0) return;
      if (d7 < 0) { const tight = s01((T - S.at[7] + 0.2) / 0.2), P = []; for (let i = 0; i <= 60; i++) P.push(C0(f, i / 60 * Math.max(0.02, to), 1 - 0.2 * tight)); B.band(P, 3 * k, SiL.V, { side, flat: true, sheer: 0.2, k: 0.9 }); for (let i = 0; i < n; i++) { const c = C0(f, PIN(i), 1 - 0.2 * tight), d = T - S.at[i + 1]; if (side * c[2] >= 0) B.star(c[0], c[1], (9 + 8 * Math.exp(-d * 9)) * k, 1, R(i)); } }
      else B.band(RIB(S, f, pull), (4.4 + 1.6 * pull) * k * end, SiL.V, { side: pull < 0.98 ? side : side > 0 ? 0 : 9, flat: true, sheer: 0.15, k: end });
      if (d7 >= 0 && side > 0) { const y = S.tip(7)[1]; if (d7 < 0.4) { B.needle(f.cx - S.d * 60, y, f.cx + S.d * 96 * k, y, 4 * (1 - s01(d7 / 0.4)), S.gold ? SiL.G : SiL.V, { to: clamp(d7 / 0.05, 0.1, 1), peak: 0.45 }); B.star(f.cx, y, 34 * k, 1 - s01(d7 / 0.4), S.gold ? SiL.G : SiL.V); } }
    };
  }
}
