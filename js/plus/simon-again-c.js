'use strict';
// SIMON'S MIDDLE MOVES AGAIN (2026-12-29, docs/plan/91-every-move-again-simon.md): Feint, Estoc, Blade Waltz, Arabesque, Fleche. As js/plus/simon-again-a.js.
if (typeof SiM !== 'undefined' && typeof View !== 'undefined' && !SiM.OLD) {
  const s01 = SiL.s01, out = SiL.out;
  const flash = d => Math.max(0, 1 - d / 0.4);

  // ---------------------------------------------------------------- FEINT: the one in front isn't him
  // A violet Simon lunges at them from the front, and it's the one they look at. He has gone down low, slid past, and comes up into them from behind.
  // One more: the two of them change places through the middle. An X.
  if (MOVES.feint) {
    SiM.P({ siFeD: { from: 'psG', bk: 0.12, dz: -7, drop: 9, lean: 6, tip: 10, rEx: -6, rEy: -14, rHx: -9, rHy: -9, wa: 172, lEx: 6, lEy: -13, lHx: 9, lHy: -7, wk: 0 }, siFeS: { from: 'psG', bk: 0.74, dz: -11, ff: 14, fb: -8, drop: 10, lean: -3, tip: 2, rEx: -7, rEy: -14, rHx: -12, rHy: -10, wa: 178, lEx: 3, lEy: -13, lHx: -2, lHy: -4, wk: 0 },
      siFeG: { from: 'psG', bk: 1.1, dz: -3, fl: 1, drop: 9, lean: 4, tip: 6 }, siFeT: { from: 'ps', bk: 1, fl: 1 }, siFeF: { from: 'psF', bk: 0.98, fl: 1 }, siFeB: { from: 'coupSt', bk: 1.24, fl: 1, drop: 3 },
      siFeU: { from: 'fxHiB', bk: 1.02 }, siFeL: { from: 'fxLoB', bk: -0.3 }, siFeE: { from: 'coupSk', bk: -0.46, fl: 1 } });
    MOVES.feint.blows[0].keys = [[-0.61, 'fnG63', 0.118], [-0.53, 'fnA63', 0.08, 'in'], [-0.46, 'fnA63', 0.04], [-0.35, 'siFeD', 0.09, 'out'], [-0.21, 'siFeS', 0.13], [-0.11, 'siFeG', 0.09, 'out'], [0, 'siFeT', 0.11, 'in'], [0.12, 'siFeF', 0.12, 'out']];
    MOVES.feint.tail = [[0.34, 'siFeB', 0.18], [0.64, 'home', 0.26]]; MOVES.feint.end = 0.66;
    SiM.fin('feint', 0.86, { str: 0.6, wt: 8, wind: -0.1, keys: [[-0.5, 'siFeB', 0.2], [-0.2, 'siFeU', 0.2, 'out'], [-0.1, 'siFeU', 0.08], [0, 'siFeL', 0.1, 'in'], [0.2, 'siFeE', 0.17, 'out']] }, { tail: [[0.6, 'ready', 0.2], [0.94, 'home', 0.26]], end: 0.96 });
    PtK.add('feint', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.13, x: 0.14 }, cam: S => (S.x ? SiM.lean(S, S.x, 1.2, 0.46, { x: S.foe().x }) : null), dark: S => [[0.4, 0], [0.55, 0.3], [(S.x || S.at[0]) + 0.3, 0.34], [(S.x || S.at[0]) + 0.75, 0]],
      ev: S => [[0.5, s => s.snd('siSham')]].concat(S.x ? [[S.x - 0.22, s => s.snd('dWhirl')]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siOpen', 0.3); S.snd('siShed', 0.8, 0.24); S.shake(4, 0.34); } else { S.snd('siLine', 3); S.snd('siShed', 0.4, 0.05); S.shake(2.6, 0.24, -S.d); } S.rim(f.cx, 90, 0.9, 0.32); S.light(f.cx, f.cy, 70, [190, 140, 255], 0.28, 0.3); },
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(), d = S.since(0, T), x = S.since('x', T); if (d >= 0 && d < 0.5) SiL.wound(q, f.v, 0, SiM.y(f) - f.y, 26 * S.d, 1 - d / 0.5, SiL.V); if (x >= 0 && x < 0.6) for (const a of [44, -44]) SiL.wound(q, f.v, 0, SiM.y(f) - f.y, a, 1 - x / 0.6, SiL.V); } }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), y = SiM.y(f), d = S.since(0, T), x = S.since('x', T), bx = S.V.strikeAt(S.a).x, fl = S.d < 0, G = (p, X, Y, al, flip, o = {}) => SiL.ghost(q, S, p, X, Y, al, Object.assign({ flip: flip !== fl }, o));
        // the one that isn't him: it goes on with the lunge he had begun, and stays out there, shaking
        const e = T - 0.5, over = S.g[0] === undefined ? T - S.at[0] - 0.12 : T - S.at[0]; if (e > 0 && over < 0.16 && !(S.a.done && over < 0)) { const u = out(e / 0.09), p = poseMix(DUEL_POSES.fnA, DUEL_POSES.fl, u); G(p, bx + S.d * (3 * u) + (e > 0.3 && Math.floor(T * 40) % 2 ? 1 : 0), S.sy, 0.95 * (over > 0 ? 1 - over / 0.16 : 1), false, { m: ['#2a1056', '#5a2ab4', '#8450e4', '#b48cff', '#e6d6ff'] }); }
        // and with the extra hit it's back, going the other way through them as he does
        if (S.x && T > S.x - 0.34) { const pre = T - S.x, bk = v => bx + (f.x - bx) * 2 * v; if (pre < 0) G(DUEL_POSES.fxHi, bk(-0.05), S.sy - 26, s01((pre + 0.34) / 0.14), false); else if (x < 0.4) G(DUEL_POSES.fxLo, bk(1.1 + 0.16 * out(x / 0.4)), S.sy, 1 - x / 0.4, false); }
        SiL.sheet(q, B => {
          if (e > 0 && over < 0) { const u = out(e / 0.1), t = [bx + S.d * 44, S.sy - 24]; B.needle(t[0] - S.d * 30, t[1], t[0] + S.d * 20 * u, t[1], 1.8, SiL.V, { v: 0.6 + 0.3 * Math.sin(T * 40), peak: 0.7 }); }          // (its thrust stops short: there's nothing behind it)
          if (over >= 0 && over < 0.5 && d !== -1) for (let i = 0; i < 12; i++) { const h = hash2(i, 5, 3), h2 = hash2(i, 5, 4), u = over / 0.5; B.dia(bx + S.d * (h * 44 - 10) - S.d * 26 * u * h2, S.sy - 6 - 34 * h2 + 30 * u * u, 4.4 * (1 - u), 1.6 * (1 - u), i + u * 5, SiL.V, 0.8 - 0.4 * u); }
          if (d >= 0) { const t = S.tip(0), go = SiL.go(S, T, 0.36), a = [t[0] + S.d * 34, t[1] + 9], L = { x0: a[0], y0: a[1], x1: f.cx - S.d * 92 * k, y1: lerp(a[1], a[1] + (y - a[1]) * 2.6, 1), w: 3.6, R: SiL.V, peak: 0.36 }; B.hang(L, d, go, { seed: 2, fly: 18, draw: 0.05 }); if (d < 0.36) B.star(f.cx, y, 34 * k, 1 - s01(d / 0.36), SiL.V, { a: 20 }); }
          if (x >= 0) { for (const s of [1, -1]) B.hang(SiL.thru(f.cx, y, 44 * s, [104 * k, 112 * k], s * S.d, 4.6, SiL.V), x, x - 0.3, { seed: 7 + s, fly: 26, fall: 42, life: 0.66, draw: 0.05 }); if (x < 0.4) B.star(f.cx, y, 52 * k, 1 - s01(x / 0.4), SiL.V); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- ESTOC: one line, all the way across
  // He draws back; light runs down the sword to the point. Then a needle as long as the picture, and the air behind them torn open in a cone.
  // One more: he turns his wrist, and the line twists like a screw and goes in deeper.
  {
    SiM.P({ siEsW: { from: 'es', hx: -5, drop: 7, lean: 3, tip: 2, rEx: 2, rEy: -21, rHx: 5, rHy: -23, wa: 2, lEx: 2, lEy: -19, lHx: 0, lHy: -22, wk: 0 }, siEsD: { from: 'es', hx: 9, drop: 9, lean: 13, tip: 12, rHy: -21, wa: -1 }, siEsF: { from: 'esF', hx: 8, drop: 8 } });
    SiM.fin('estoc', 0.72, { str: 1.0, wt: 10, wind: -0.08, thrust: true, lunge: true, keys: [[-0.38, 'siEsW', 0.18], [-0.12, 'siEsW', 0.1], [0, 'siEsD', 0.1, 'in'], [0.16, 'siEsF', 0.14, 'out']] }, { tail: [[0.44, 'settle', 0.16], [0.76, 'home', 0.26]], end: 0.78 });
    // the cone of torn air: rings standing one behind the other along the line, each a bit wider, near half and far half apart
    const CONE = (S, B, x0, y, dt, side, n, step, r1, o = {}) => { for (let i = 0; i < n; i++) { const t = dt - i * 0.022, life = 0.5; if (t < 0 || t > life) continue; const e = out(t / 0.12), r = lerp(8, r1, (i + 1) / n) * (0.6 + 0.4 * e) * (1 + 0.25 * t / life), X = x0 + S.d * (16 + step * i + 16 * e), P = [], m = 26; for (let j = 0; j <= m; j++) { const a = (-90 + 180 * j / m) * D2R * 1, zz = side > 0 ? 1 : -1; P.push([X + zz * S.d * Math.cos(a) * r * 0.24, y + Math.sin(a) * r, zz]); } B.band(P, (3.4 - 1.6 * t / life) * (1 - s01((t - 0.2) / 0.3)), SiL.V, { sheer: 0.12, k: 1 - 0.7 * t / life, edge: 1, peak: 0.5 }); } };
    PtK.add('estoc', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.17, x: 0.15 },
      cam: S => { const L = S.at[0], f = S.foe(); return [[0.3], [L - 0.2, lerp(S.sx, f.x, 0.2), f.cy, '1.26', 'io'], [L + 0.01, lerp(S.sx, f.x, 0.2), f.cy, '1.26'], [L + 0.12, f.x + S.d * 34, f.cy, '1.02', 'out'], [L + 0.4, f.x + S.d * 26, f.cy, '1.02']].concat(S.x ? [[S.x - 0.08, f.x, f.cy, '1.26', 'io'], [S.x + 0.07, f.x + S.d * 34, f.cy, '1.06', 'out'], [S.x + 0.46, f.x + S.d * 24, f.cy, '1.06']] : []).concat([[(S.x || L + 0.1) + 0.9]]); },
      dark: S => [[0.32, 0], [0.7, 0.42], [(S.x || S.at[0]) + 0.3, 0.42], [(S.x || S.at[0]) + 0.8, 0]], slow: S => [[S.at[0] - 0.02, S.at[0] + 0.12, 0.6]].concat(S.x ? [[S.x - 0.06, S.x + 0.22, 0.4]] : []),
      ev: S => [[0.36, s => s.snd('siDraw')]].concat(S.x ? [[S.x - 0.2, s => s.snd('siDrill')]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); S.snd(i === 'x' ? 'siThrough' : 'siLong'); if (i === 'x') S.snd('siShed', 0.9, 0.3); S.shake(i === 'x' ? 4.4 : 4.8, 0.36, S.d); S.rim(f.cx, 130, 1, 0.4); S.light(f.cx + S.d * 60, f.cy, 120, [200, 160, 255], 0.34, 0.36); },
      mid: S => [{ y: S.by(-1), draw: (q, T) => { const f = S.foe(), k = SiM.k(f), d = S.since(0, T), x = S.since('x', T); if (d >= 0) SiL.sheet(q, B => { const y = S.tip(0)[1]; CONE(S, B, f.x + S.d * 12, y, d, -1, 5, 27, 46 * k); if (x >= 0) CONE(S, B, f.x + S.d * 12, y, x, -1, 7, 27, 66 * k); }); } }, { y: S.by(1), draw: (q, T) => { const f = S.foe(); for (const i of [0, 'x']) { const d = S.since(i, T); if (d >= 0 && d < 0.6) SiL.wound(q, f.v, 0, S.tip(0)[1] - f.y, 0, 1 - d / 0.6, SiL.V, 3); } } }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), L = S.at[0], d = S.since(0, T), x = S.since('x', T), b = S.blade(); SiL.sheet(q, B => {
          if (T > L - 0.46 && T < L - 0.02 && S.g[0] === undefined) {          // drawn back: thin lines of light come in to the sword from in front, and the light runs down it and stays at the point
            const u = clamp((T - L + 0.44) / 0.34, 0, 1), P = b[1]; for (let i = 0; i < 9; i++) { const h = hash2(i, 3, 1), t = ((T - L + 0.46) * 2.3 + h) % 1, r = 46 * (1 - t), a = (h * 150 - 75) * D2R; B.needle(P[0] + S.d * Math.cos(a) * (r + 12), P[1] + Math.sin(a) * (r + 12), P[0] + S.d * Math.cos(a) * r, P[1] + Math.sin(a) * r, 0.9, SiL.V, { v: 0.3 + 0.6 * t, dark: 0 }); } B.needle(b[0][0], b[0][1], lerp(b[0][0], P[0], u), lerp(b[0][1], P[1], u), 1.5, SiL.V, { peak: 0.9 }); if (u >= 1) B.star(P[0], P[1], 13 + 3 * Math.sin(T * 50), 1, SiL.V);
          }
          if (d >= 0) {
            const y = S.tip(0)[1], go = SiL.go(S, T, 0.42), H = { x0: f.x - S.d * 86, y0: y, x1: f.x + S.d * 330, y1: y, w: 6.4, R: SiL.V, peak: 0.26 }; if (x < 0) B.hang(H, d, go, { seed: 3, fly: 14, draw: 0.06, each: 9 }); CONE(S, B, f.x + S.d * 12, y, d, 1, 5, 27, 46 * k);
            for (let i = 0; i < 10; i++) { const h = hash2(i, 9, 1), h2 = hash2(i, 9, 2), a = (i / 9 * 2 - 1) * 17 + (h - 0.5) * 4, r0 = 22 + 20 * h, r1 = r0 + 70 + 90 * h2, ca = Math.cos(a * D2R) * S.d, sa = Math.sin(a * D2R), t = d - 0.01 * i * 0.5; B.hang({ x0: f.x + ca * r0, y0: y + sa * r0, x1: f.x + ca * r1, y1: y + sa * r1, w: 1.7, R: SiL.V, peak: 0.2 }, t, go < 0 ? -1 : go, { seed: 11 + i, fly: 10, draw: 0.08, life: 0.5 }); }
            if (d < 0.4) B.star(f.x - S.d * 8, y, 44 * k, 1 - s01(d / 0.4), SiL.V, { tall: 1.5 });
            // the wrist: two ribbons wind round the line, and go down it
            const w0 = S.x ? T - S.x + 0.22 : -1; if (w0 > 0) { const reach = x >= 0 ? lerp(70, 340, out(x / 0.22)) : 70 * s01(w0 / 0.22), al = x >= 0 ? 1 - s01((x - 0.26) / 0.34) : 1, R = (7 + (x >= 0 ? 9 * out(x / 0.2) : 0)) * k * 0.9; if (x < 0) B.needle(H.x0, y, H.x1, y, 1.5, SiL.V, {}); if (al > 0.02) for (const s of [0, 1]) { const P = [], n = 90; for (let i = 0; i <= n; i++) { const u = i / n, X = -46 + (reach + 46) * u, p = u * (reach + 46) * 0.085 + s * Math.PI - T * 34; P.push([f.x + S.d * X, y + Math.sin(p) * R * (0.4 + 0.6 * u), Math.cos(p)]); } B.band(P, 2.7 * k, s ? SiL.V : SiL.V, { flat: true, sheer: 0.1, k: al }); }
              if (x >= 0) { B.hang(Object.assign({}, H, { w: 9, x1: f.x + S.d * 350 }), x, x - 0.36, { seed: 4, fly: 24, draw: 0.001, each: 8, life: 0.7, fall: 44 }); CONE(S, B, f.x + S.d * 12, y, x, 1, 7, 27, 66 * k); if (x < 0.44) B.star(f.x - S.d * 6, y, 62 * k, 1 - s01(x / 0.44), SiL.V, { tall: 1.5 }); } }
          }
        });
      },
    });
  }

  // ---------------------------------------------------------------- BLADE WALTZ: a dress
  // One, two, three, one, two, three. Each cut leaves a ribbon round them, each lower and wider than the last, and together they're a skirt, turning.
  // One more: he bows, and the skirt swings right round and closes.
  {
    SiM.P({ siWzB: { from: 'ulBow', adv: 1, bk: 0, drop: 3, lean: 7, tip: 20, wa: 190 }, siWzH: { from: 'ulBow', adv: 1, bk: 0, drop: 4, lean: 8, tip: 22, wa: 186 }, siWzU: { from: 'flour', adv: 1, bk: 0, tip: -12, rEx: 2, rEy: -32, rHx: 4, rHy: -40, wa: -88, lEx: -8, lEy: -22, lHx: -15, lHy: -25, wb: 200 } });
    SiM.fin('waltz', 1.02, { str: 0.62, wt: 8, wind: -0.1, keys: [[-0.56, 'siWzB', 0.22], [-0.14, 'siWzH', 0.26], [0, 'siWzU', 0.12, 'in'], [0.14, 'siWzU', 0.1]] }, { tail: [[0.66, 'home', 0.3]], end: 0.7 });
    const TIER = (S, f, i, T) => { const k = SiM.k(f), u = i / 5, D = T - S.at[i], c = S.x ? s01((T - S.x + 0.34) / 0.32) : 0, x = S.since('x', T), r = lerp(15, 56, Math.pow(u, 1.35)) * k * (1 - 0.74 * c) * (1 + 0.12 * Math.exp(-D * 6)), y = f.y - (f.up || 0) - lerp(f.h * 0.72, 3, u) - 14 * c * (1 - u), rot = 70 + i * 47 + T * (150 + 30 * i) + 620 * c * c, n = 56, sw = Math.min(1, D / 0.24) * 344, P = []; for (let j = 0; j <= n; j++) { const a = rot - sw + sw * j / n, b = a * D2R, z = Math.cos(b), fold = Math.sin(b * 7 + i * 1.3) * (0.05 + 0.03 * u), R = r * (1 + fold); P.push([f.x + Math.sin(b) * R, y + z * R * 0.3 + Math.sin(b * 7 + i * 1.3) * 2.2 * u, z || 1e-6]); } return { P, W: lerp(3.4, 7.6, u) * k * (1 - 0.3 * c), k: Math.min(1, 0.72 + 0.5 * Math.exp(-D * 5)), x }; };
    const dress = (S, q, T, side) => { const f = S.foe(), go = SiL.go(S, T, 0.4), x = S.since('x', T); if (x > 0.02) return; SiL.sheet(q, B => { for (let i = 5; i >= 0; i--) { if (!(S.g[i] > 0) || T < S.at[i]) continue; const o = TIER(S, f, i, T), al = go < 0 || S.x ? 1 : 1 - s01((go - 0.04 * i) / 0.35); if (al > 0) B.band(o.P, o.W * (0.4 + 0.6 * al), S.a.blows[i].perfect ? SiL.G : SiL.V, { side, vert: true, flat: true, sheer: 0.3 + 0.5 * (1 - al), edge: 1, k: o.k * al, seed: i * 9 }); } }); };
    PtK.add('waltz', {
      after: 0.6, quiet: ['x'], stops: { 2: 0.08, 5: 0.12, x: 0.14 }, cam: S => { const f = S.foe(); return [[0.02], [0.32, f.x - S.d * 8, f.cy, '1.05', 'io'], [1.2, f.x, f.cy, '1.1'], [S.at[5], f.x, f.cy, '1.18']].concat(S.x ? [[S.x - 0.1, f.x - S.d * 6, f.cy, '1.3', 'io'], [S.x + 0.06, f.x - S.d * 4, f.cy - 10, '1.16', 'out'], [S.x + 0.5, f.x, f.cy - 8, '1.1']] : []).concat([[(S.x || S.at[5]) + 0.95]]); },
      dark: S => [[0.4, 0], [1.2, 0.26], [(S.x || S.at[5]) + 0.2, 0.36], [(S.x || S.at[5]) + 0.8, 0]],
      ev: S => (S.x ? [[S.x - 0.5, s => s.snd('dBow' in SOUNDS ? 'dBow' : 'siCloth', 0.3)], [S.x - 0.34, s => { s.snd('siRibbon', 4); s.snd('siRibbon', 5, 0.1); }]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siStar'); S.snd('siShed', 1, 0.2); S.shake(4, 0.34); S.light(f.cx, f.cy, 100, [200, 160, 255], 0.34, 0.4); } else { S.snd('siRibbon', i); S.light(f.cx, f.cy, 46, [180, 130, 255], 0.16, 0.2); if (i === 2 || i === 5) S.shake(1.8, 0.2); } S.rim(f.cx, 80, i === 'x' ? 1 : 0.45, 0.24); },
      floor(q, T, S) { const f = S.foe(), k = s01((T - 0.5) / 1.4) * (1 - s01((T - (S.x || S.at[5]) - 0.3) / 0.5)); if (k > 0.03) Duo.pool(q, f.x, f.y + 1, 70 * SiM.k(f), ['#1a0c33', '#2c1458', '#472189', '#6a3cc0'], 0.6 * k, 0.26); },
      mid: S => [{ y: S.by(-1), draw: (q, T) => dress(S, q, T, -1) }, { y: S.by(1), draw: (q, T) => dress(S, q, T, 1) }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), x = S.since('x', T); SiL.sheet(q, B => {
          for (let i = 0; i < 6; i++) { const d = S.since(i, T); if (d >= 0 && d < 0.2) B.hang(SiL.thru(f.cx, SiM.y(f), [-6, 12, -24, 6, -12, 30][i], [40 * k, 52 * k], i < 3 ? S.d : -S.d, 2.3, S.a.blows[i].perfect ? SiL.G : SiL.V), d, d - 0.12, { seed: i, life: 0.2, fly: 8, fall: 10 }); }
          if (x >= 0) { const H = 104 * k; B.hang({ x0: f.x, y0: f.y + 5, x1: f.x, y1: f.y - (f.up || 0) - H - 24, w: 7, R: SiL.V, peak: 0.3 }, x, x - 0.24, { seed: 5, fly: 34, fall: 52, life: 0.75, draw: 0.05, each: 5 }); if (x < 0.42) B.star(f.x, f.cy, 50 * k, 1 - s01(x / 0.42), SiL.V, { tall: 1.5 });
            for (let i = 0; i < 26; i++) { const h = hash2(i, 8, 1), h2 = hash2(i, 8, 2), u = x / 0.8, a = i / 26 * TAU + 3 * x, r = (12 + 66 * out(x / 0.5) * (0.5 + 0.5 * h)) * k; if (u < 1) B.dia(f.x + Math.cos(a) * r, f.cy + 10 - 40 * h2 + Math.sin(a) * r * 0.3 + 60 * u * u, 5 * (1 - u), 1.9 * (1 - u), a + 5 * u, SiL.V, 0.9 - 0.5 * u); } }
        });
      },
    });
  }

  // ---------------------------------------------------------------- ARABESQUE: a wing
  // His line on the floor, with spray off it. Each cut adds feathers to a wing at his back, long and thin, and it's open wide in the last leap.
  // One more: the wing comes down.
  {
    SiM.P({ siAbU: { from: 'abEnd', air: 9, ff: 5, fb: -9, fby: 6, drop: 2, lean: -3, tip: -12, rEx: -2, rEy: -29, rHx: -5, rHy: -39, wa: -112, lEx: -7, lEy: -27, lHx: -13, lHy: -35, wb: 236 }, siAbL: { from: 'abEnd', air: 13, ff: 6, fb: -8, fby: 7, drop: 2, lean: -5, tip: -14, rEx: -4, rEy: -29, rHx: -9, rHy: -39, wa: -130, lEx: -8, lEy: -27, lHx: -15, lHy: -34, wb: 230 }, siAbD: { from: 'dv', bk: 0.02, air: 0, drop: 9, lean: 10, tip: 14, rHx: 14, rHy: -11, wa: 40, lEx: 4, lEy: -15, lHx: 10, lHy: -8, wb: 40 }, siAbE: { from: 'dvF', bk: 0.02, air: 0, drop: 8, lean: 8, tip: 12, rHx: 13, rHy: -10, wa: 46, lEx: 2, lEy: -15, lHx: 7, lHy: -7, wb: 50 } });
    SiM.fin('arabesque', 0.82, { str: 0.72, wt: 9, wind: -0.1, keys: [[-0.46, 'siAbU', 0.22, 'out'], [-0.13, 'siAbL', 0.2], [0, 'siAbD', 0.12, 'in'], [0.16, 'siAbE', 0.12, 'out']] }, { tail: [[0.5, 'settle', 0.18], [0.84, 'home', 0.28]], end: 0.86 });
    // the wing: from his shoulder at (x, y), turned by a (degrees, over his head and forward is +), open 0 .. 1, n feathers, len how long
    const WING = (B, x, y, d, a, open, n, len, al, sd = 0) => { for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.4, b = (180 - lerp(-14, 96, u) * open - 6 * r + a) * D2R, l = len * (0.52 + 0.48 * Math.sin((0.18 + 0.7 * u) * Math.PI)) * (r ? 0.58 : 1), bend = 15 * D2R * (1 - 0.4 * u), P = []; for (let j = 0; j <= 12; j++) { const s = 0.16 + 0.84 * j / 12, w = b - bend * s * s; P.push([x + d * Math.cos(w) * l * s, y - Math.sin(w) * l * s, 1]); } B.band(P, (r ? 2.4 : 3.3) * (0.5 + 0.5 * al), SiL.V, { sheer: 0.16, peak: 0.6, k: al * (r ? 0.72 : 1), seed: i + r * 20 + sd, edge: d }); } };
    const N = S => [0, 1, 2].reduce((n, i) => n + (S.g[i] > 0 ? 3 : 0), 0);
    PtK.add('arabesque', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.07, 1: 0.07, 2: 0.13, x: 0.16 }, cam: S => { const f = S.foe(); return S.x ? [[S.at[2] + 0.1], [S.x - 0.12, lerp(S.sx, f.x, 0.4), f.cy - 20, '1.08', 'io'], [S.x + 0.06, f.x - S.d * 6, f.cy, '1.26', 'out'], [S.x + 0.46, f.x, f.cy, '1.2'], [S.x + 0.9]] : null; },
      dark: S => [[S.at[1], 0], [S.at[2], 0.28], [(S.x || S.at[2]) + 0.3, 0.36], [(S.x || S.at[2]) + 0.8, 0]],
      ev: S => [[0.34, s => s.snd('skate')]].concat(S.x ? [[S.x - 0.42, s => s.snd('siWing', 1)]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siWingDown'); S.snd('siThrough'); S.snd('siShed', 1, 0.4); S.shake(5, 0.4); S.light(f.cx, f.cy, 100, [200, 160, 255], 0.34, 0.4); } else { S.snd('siLine', i); S.snd('siWing', 0.3 * i); S.shake(1 + i * 0.8, 0.2); S.light(f.cx, f.cy, 46, [180, 130, 255], 0.18, 0.2); } S.rim(f.cx, 90, i === 'x' ? 1 : 0.5, 0.26); },
      floor(q, T, S) {          // what his skates have cut in the floor
        const x0 = S.x0, f = S.foe(), n = 60, P = SiL.curve([[x0 + S.d * 14, S.y0 + 1], [lerp(x0, S.sx, 0.55), S.y0 + 5], [S.sx, S.sy + 2], [S.sx - S.d * 20, S.sy + 9], [S.sx + S.d * 6, S.sy + 13], [S.sx + S.d * 34, S.sy + 6]], n), u = clamp((T - 0.24) / 0.5, 0, 1) * 0.42 + clamp((T - 1.0) / 1.0, 0, 1) * 0.58, al = 1 - s01((T - (S.x || S.at[2]) - 0.4) / 0.6); if (u > 0.02 && al > 0) SiL.sheet(q, B => B.band(P, 1.7, SiL.V, { to: u, k: 0.85 * al, flat: true, sheer: 0.1 }));
      },
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), y = SiM.y(f), v = S.v, x = S.since('x', T), sh = [v.x - S.d * 4 * (v.flip ? -1 : 1), v.y + (v.lift || 0) - 27], go = S.x ? -1 : SiL.go(S, T, 0.5), n = N(S), last = Math.max(0, ...S.t.filter((t, i) => S.g[i] > 0)), dl = T - last, pre = S.x ? T - S.x : -9; SiL.sheet(q, B => {
          if (T > 0.28 && T < 0.8) B.spray(v.x - S.d * 6, v.y + 1, -S.d, (T * 1.7) % 0.4, 10, SiL.I, { life: 0.4, far: 70, up: 60, s: 2.6, seed: Math.floor(T * 1.7 / 0.4) }); B.spray(S.sx, S.sy + 1, -S.d, T - S.at[2] - 0.02, 14, SiL.I, { far: 120, up: 90 });
          for (let i = 0; i < 3; i++) { const d = S.since(i, T), g2 = SiL.go(S, T, 0.4); if (d >= 0) B.hang(SiL.thru(f.cx, y, [12, -30, 58][i] * 1, [62 * k, 74 * k], S.d, i === 2 ? 3.2 : 2.3, SiL.col(S, i)), d, S.x ? T - S.x - 0.02 : g2, { seed: i + 2, fly: 18, draw: 0.05 }); }
          if (n && pre < 0) { const al = go < 0 ? 1 : 1 - s01(go / 0.4), op = pre > -0.5 ? lerp(0.62, 1.12, s01((pre + 0.5) / 0.3)) : last === S.t[2] ? 0.66 + 0.4 * Math.exp(-dl * 2.4) : 0.44 + 0.4 * Math.exp(-dl * 3.4), len = (34 + 5.4 * n + (pre > -0.5 ? 34 * s01((pre + 0.5) / 0.3) : 0)) * (0.6 + 0.4 * out(dl / 0.12)); if (al > 0) WING(B, sh[0], sh[1], v.flip ? -S.d : S.d, pre > -0.12 ? 60 * ((pre + 0.12) / 0.12) ** 2 : 0, op, n, len, al * 0.95); }
          if (x >= 0) {          // down over his head: every feather a line, from up over him right through them to the floor
            const r = [S.sx - S.d * 10, S.sy - 62], m = Math.max(5, n); for (let i = 0; i < m; i++) { const u = i / (m - 1), tx = f.x + S.d * lerp(-30, 78, u) * k, ty = f.y + 9 - 5 * u, a = Math.atan2(ty - r[1], tx - r[0]), e = lerp(0, 10, u); B.hang({ x0: r[0] + Math.cos(a) * 14, y0: r[1] + Math.sin(a) * 14, x1: tx, y1: ty, w: 2.9 + (i % 2) * 0.8, R: SiL.V, peak: 0.84 }, x - 0.008 * i, x - 0.36 - 0.012 * i, { seed: i + 30, fly: 18, fall: 40, life: 0.6, draw: 0.05 }); B.spray(tx, ty + 1, S.d * (i % 2 ? 1 : -1), x - 0.03, 5, SiL.V, { seed: i, far: 60, up: 80 + e, s: 3.2 }); } if (x < 0.36) B.star(f.cx, y, 34 * k, 1 - s01(x / 0.36), SiL.V); }
        });
      },
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(); for (const i of [0, 1, 2, 'x']) { const d = S.since(i, T); if (d >= 0 && d < 0.45) SiL.wound(q, f.v, 0, SiM.y(f) - f.y, (i === 'x' ? 40 : [12, -30, 58][i]) * S.d, 1 - d / 0.45, i === 'x' ? SiL.V : SiL.col(S, i)); } } }],
    });
  }

  // ---------------------------------------------------------------- FLECHE: he's the arrow
  // Everything along him runs to one point ahead of the sword, and he goes clean through and out the other side.
  // One more: he snaps the sword down, and everything he was dragging behind him comes through after him.
  {
    SiM.P({ siFcG: { from: 'fcStop2', drop: 1, lean: 0, tip: -4, rEx: 2, rEy: -30, rHx: 7, rHy: -35, wa: -45 }, siFcF: { from: 'fcStop2', drop: 2, lean: -1, tip: -8, rEx: -8, rEy: -20, rHx: -13, rHy: -15, wa: 135 } });
    SiM.fin('fleche', 1.5, { str: 0.85, wt: 8, wind: -0.08, keys: [[-0.32, 'siFcG', 0.18], [-0.1, 'siFcG', 0.1], [0, 'siFcF', 0.08, 'in']] }, { tail: [[0.6, 'ready', 0.2], [0.98, 'home', 0.3]], end: 1.0 });
    const LN = 9, Y = i => ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) * 4.6, TR = i => 60 + 52 * hash2(i, 4, 1);
    PtK.add('fleche', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.15, x: 0.15 },
      cam: S => { const L = S.at[0], f = S.foe(); return [[0.5], [L - 0.4, S.x0 + S.d * 30, f.cy, '1.14', 'io'], [L + 0.03, f.x - S.d * 6, f.cy, '1.1', 'in2'], [L + 0.5, f.x + S.d * 40, f.cy, '1']].concat(S.x ? [[S.x - 0.12, f.x + S.d * 26, f.cy, '1.14', 'io'], [S.x + 0.06, f.x + S.d * 4, f.cy, '1.02', 'out'], [S.x + 0.5, f.x, f.cy, '1.02']] : []).concat([[(S.x || L + 0.8) + 0.9]]); },
      dark: S => [[0.4, 0], [0.8, 0.34], [(S.x || S.at[0] + 0.3) + 0.3, 0.34], [(S.x || S.at[0] + 0.3) + 0.8, 0]], slow: S => (S.x ? [[S.x - 0.03, S.x + 0.24, 0.4]] : []),
      ev: S => (S.x ? [[S.x - 0.07, s => s.snd('siFlick')], [S.x - 0.03, s => s.snd('siAllGo')]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siShed', 1, 0.24); } else { S.snd('siThrough'); S.snd('siLine', 4); } S.shake(i === 'x' ? 5 : 4, 0.36, S.d); S.rim(f.cx, 120, 1, 0.36); S.light(f.cx, f.cy, 90, [200, 160, 255], 0.32, 0.34); },
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(); for (const i of [0, 'x']) { const d = S.since(i, T); if (d >= 0 && d < 0.6) SiL.wound(q, f.v, 0, S.tip(0)[1] - f.y, 0, 1 - d / 0.6, i ? SiL.V : SiL.col(S, 0), 2.8); } } }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), L = S.at[0], v = S.v, d = T - L, x = S.since('x', T), hit = S.g[0] > 0, b = S.blade(), R = SiL.col(S, 0); SiL.sheet(q, B => {
          if (d > -0.44 && d < 0.3 && !(d > 0 && !hit)) {          // on his way: the lines run in to the point
            const u = clamp((d + 0.44) / 0.34, 0, 1), P = [b[1][0] + S.d * 14 * u, b[1][1]], al = d > 0.06 ? 1 - s01((d - 0.06) / 0.2) : 1; for (let i = 0; i < LN; i++) { const y = P[1] + Y(i) * 1.15, l = TR(i) * u * 1.5, sh = ((T * 5 + hash2(i, 1, 1)) % 1) * 16; if (l > 8) { const X = v.x - S.d * (26 + sh); if (al > 0.2) { B.needle(X - S.d * l * al, y + Y(i) * 0.3, X, y, 1.5 * al, SiL.V, { peak: 0.86, v: 0.8 }); B.needle(X, y, P[0], P[1], 1.1 * al, SiL.V, { peak: 0.5, v: 0.62, dark: 0 }); } } } B.star(P[0], P[1], 13 * u, al, SiL.V, { a: 0 }); B.spray(v.x - S.d * 12, v.y + 1, -S.d, (T * 2.2) % 0.4, 8, SiL.I, { life: 0.4, far: 90, up: 60, s: 2.6, seed: Math.floor(T * 5.5) });
          }
          if (d >= 0 && hit) {
            const y = S.tip(0)[1], go = SiL.go(S, T, 0.6); B.hang({ x0: S.x0 + S.d * 20, y0: y, x1: f.x + S.d * 150, y1: y, w: 4.4, R, peak: 0.72 }, d, S.x ? x - 0.3 : go, { seed: 3, fly: 14, draw: 0.05, each: 9 }); if (d < 0.36) B.star(f.cx, y, 44 * k, 1 - s01(d / 0.36), R, { tall: 1.4 });
            // what he was dragging is still there, standing in the air on this side of them, shivering; and then it goes
            if (S.x) for (let i = 0; i < LN; i++) { const t = x - 0.016 * i, yy = y + Y(i) * 1.9, x1 = f.x - S.d * (44 + 7 * (i % 3)), l = TR(i) * 0.9; if (t < 0) { const a = s01((d - 0.3) / 0.3), j = T > S.x - 0.3 ? Math.sin(T * 90 + i) * 1.2 - S.d * 10 * s01((T - S.x + 0.3) / 0.26) : 0; if (a > 0.15) B.needle(x1 - S.d * l * a + j, yy, x1 + j, yy, 1.9 * a, SiL.V, { v: 0.9, peak: 0.8 }); } else { const u = out(t / 0.12), to = f.x + S.d * (90 + 70 * hash2(i, 6, 2)) * k; B.hang({ x0: lerp(x1 - S.d * l, f.x - S.d * 40, u), y0: lerp(yy, y + Y(i) * 1.2, u), x1: lerp(x1, to, u), y1: lerp(yy, y + Y(i) * 1.7, u), w: 3.1, R: i % 4 === 1 ? R : SiL.V, peak: 0.7 }, 0.03 + t, t - 0.28, { seed: i + 20, fly: 22, fall: 36, life: 0.6, draw: 0.001 }); } }
            if (x >= 0 && x < 0.4) B.star(f.cx, y, 56 * k, 1 - s01(x / 0.4), SiL.V, { tall: 1.4 });
          }
        });
      },
    });
  }
}
