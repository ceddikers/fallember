'use strict';
// SIMON'S FIRST MOVES AGAIN (2026-12-29, docs/plan/91-every-move-again-simon.md): Passata, Remise, Tierce, Coup, Rend, Expose. How he moves in them is as it was (js/party-moves.js,
// js/anim62-simon.js); what his sword leaves in the air is new, and each has one more hit when it was done all Clean. The staging is js/plus/party-kit.js, the lines js/plus/simon-line.js.
const SiM = {
  OLD: PtK.old('duelist'),
  // his extra hit for a move: gap seconds after the last blow, def as any blow's
  fin(id, gap, def, o = {}) {
    if (this.OLD || typeof HERO_FIN === 'undefined' || !MOVES[id]) return; HERO_FIN[id] = Object.assign({ who: 'duelist', fx: 'none', gap, end: 0.9 }, o); HERO_FIN[id].def = Object.assign({ input: 'auto', wt: 7, wind: -0.1, sfx: 'windA', fin: id }, def); const m = MOVES[id];
    if (id !== KITS.duelist.basic && !/one more hit/i.test(m.note || '')) m.note = (m.note ? m.note + ' ' : '') + (o.note || (m.blows.some(b => b.input === 'string') ? 'Finish the keys with none wrong for one more hit.' : 'Hit every key Clean for one more hit.'));
  },
  P(L) { for (const n in L) DUEL_POSES[n] = castPose(Object.assign({}, L[n], { from: undefined }), L[n].from ? DUEL_POSES[L[n].from] : Object.assign({}, DUEL_POSES.th, { adv: 1 })); },
  // how big somebody is, for how big the lines round them are: 1 for a man's height
  k: f => clamp(f.h / 58, 0.85, 1.75),
  // where his lines cross on somebody: a big one is hit lower down than its middle, where the sword really is
  y: f => f.y - (f.up || 0) - lerp(23, f.v.art && f.v.art.hitY || 25, 0.4),
  // the camera leaning in on the two of them for the last hit, and out again: at T (and how long it stays)
  lean(S, T, z = 1.24, hold = 0.5, o = {}) { const f = S.foe(), x = (o.x == null ? lerp(S.v ? S.v.x : S.sx, f.cx, 0.6) : o.x), y = o.y == null ? f.cy - 4 : o.y; return [[T - (o.in || 0.32)], [T - 0.04, x, y, z + '', 'io'], [T + 0.05, x, y, z * 1.07 + '', 'out'], [T + hold, x, y, z * 1.03 + '', 'io'], [T + hold + 0.4]]; },
};
if (typeof View !== 'undefined' && !SiM.OLD) {
  const s01 = SiL.s01, out = SiL.out;

  // ---------------------------------------------------------------- PASSATA: four cuts through one point
  // Each hit leaves one thin line hanging, each at its own angle, all through the same place on their chest. With the fourth the star is whole.
  // One more: he turns away and flicks the sword up behind him without looking. One tall line, down through the crossing, and all of it lets go.
  {
    const A = [-4, 33, -38, 70], L = (S, i, f) => { const k = SiM.k(f), a = A[i], d = i === 3 ? 1 : S.d, l = i === 0 ? [44, 104] : i === 3 ? [78, 54] : [70, 84]; return SiL.thru(f.cx, SiM.y(f), a, l.map(v => v * (0.6 + 0.4 * k)), i === 3 ? S.d : d, 2.5 + (i === 3 ? 0.9 : 0), SiL.col(S, i)); };
    SiM.P({ siPaT: { from: 'spA', fl: 1, adv: 1, bk: 0, ff: 6, fb: -5, fby: 0, drop: 1, tip: -4, rEx: 6, rEy: -17, rHx: 9, rHy: -12, wa: 58, lEx: -5, lEy: -17, lHx: -3, lHy: -13, wb: 120 }, siPaG: { from: 'spA', fl: 1, adv: 1, bk: 0, ff: 7, fb: -5, fby: 0, drop: 5, lean: 3, tip: 8, rEx: 5, rEy: -14, rHx: 6, rHy: -8, wa: 78, lEx: -5, lEy: -17, lHx: -2, lHy: -13, wb: 120 },
      siPaU: { from: 'spA', fl: 1, adv: 1, bk: 0.04, ff: 6, fb: -7, fby: 0, drop: 0, lean: -2, tip: -8, rEx: -5, rEy: -27, rHx: -12, rHy: -29, wa: 207, lEx: -5, lEy: -17, lHx: -2, lHy: -13, wb: 120 }, siPaE: { from: 'spA', fl: 1, adv: 1, bk: 0.04, ff: 5, fb: -5, fby: 0, drop: 0, lean: -1, tip: -9, rEx: -3, rEy: -29, rHx: -7, rHy: -37, wa: 246, lEx: -5, lEy: -17, lHx: -2, lHy: -13, wb: 120 },
      siPaS: { from: 'spA', fl: 1, adv: 1, bk: 0, ff: 4, fb: -4, fby: 0, drop: 0, lean: -1, tip: -6, rEx: 6, rEy: -19, rHx: 11, rHy: -14, wa: 46, lEx: -5, lEy: -17, lHx: -2, lHy: -13, wb: 120 } });
    SiM.fin('duelString', 0.84, { str: 0.5, wt: 7, wind: -0.08, keys: [[-0.42, 'siPaT', 0.16, 'out'], [-0.14, 'siPaG', 0.2], [0, 'siPaU', 0.075, 'in'], [0.13, 'siPaE', 0.13, 'out']] }, { tail: [[0.52, 'siPaS', 0.1, 'in'], [1.0, 'home', 0.32]], end: 1.02 });
    PtK.add('duelString', {
      after: 0.7, quiet: ['x'], stops: { 0: 0.05, 1: 0.05, 2: 0.055, 3: 0.12, x: 0.1 }, cam: S => (S.x ? SiM.lean(S, S.x, 1.24, 0.42) : null), dark: S => [[S.at[3], 0], [S.at[3] + 0.1, 0.22], [(S.x || S.at[3] + 0.3) + 0.2, 0.22], [(S.x || S.at[3] + 0.3) + 0.6, 0]],
      hit(S, i, g, T) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siFlick'); S.snd('siThrough'); S.snd('siShed', 0.9, 0.1); S.shake(3.4, 0.3); S.light(f.cx, f.cy, 70, [200, 160, 255], 0.3, 0.3); S.rim(f.cx, 90, 0.8, 0.35); return; } S.snd('siLine', i); S.rim(f.cx, 70, 0.55, 0.22); S.light(f.cx, f.cy, 44, [180, 130, 255], 0.2, 0.2); if (i === 3) { S.snd('siStar', null, 0.02); S.shake(2.4, 0.24); } },
      ev: S => (S.x ? [[S.x - 0.42, S2 => S2.snd('dSpin')]] : []),
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(); for (let i = 0; i < 4; i++) { const d = S.since(i, T); if (d >= 0 && d < 0.5) SiL.wound(q, f.v, 0, SiM.y(f) - f.y, A[i] * S.d, 1 - d / 0.5, SiL.col(S, i)); } const x = S.since('x', T); if (x >= 0 && x < 0.7) SiL.wound(q, f.v, 0, -25, 90, 1 - x / 0.7, SiL.V, 3); } }],
      front(q, T, S) {
        const f = S.foe(), go = SiL.go(S, T, 0.5), k = SiM.k(f), y = SiM.y(f); SiL.sheet(q, B => {
          for (let i = 0; i < 4; i++) { const d = S.since(i, T); if (d >= 0) B.hang(L(S, i, f), d, go < 0 ? -1 : Math.max(0, go - 0.03 * i), { seed: i + 1, fly: 20, draw: i === 3 ? 0.06 : 0.045 }); }
          const d3 = S.since(3, T), x = S.since('x', T); if (d3 >= 0 && go < 0.12) { const tw = (d3 < 0.1 ? out(d3 / 0.1) : 0.62 + 0.38 * Math.exp(-(d3 - 0.1) * 6)) * (go < 0 ? 1 : 1 - go / 0.12); B.star(f.cx, y, 40 * k, tw, S.a.blows[3].perfect ? SiL.G : SiL.V, { a: 45 }); }
          if (x >= 0) { const H = 118 * k, Z = { x0: f.cx - 5 * S.d, y0: f.y + 6, x1: f.cx + 6 * S.d, y1: f.cy - H, w: 5.2, R: SiL.V, peak: 0.36 }; B.hang(Z, x, x - 0.34, { seed: 9, fly: 26, draw: 0.05, each: 7, fall: 46, life: 0.7 }); if (x < 0.34) B.star(f.cx, y, 52 * k, x < 0.07 ? out(x / 0.07) : 1 - s01((x - 0.07) / 0.27), SiL.V, { a: 0, tall: 1.5 }); }
        });
      },
    });
  }

  // ---------------------------------------------------------------- REMISE: twice through the same hole
  // The first thrust leaves a thread, level, through them. The second goes in along it, and light comes out of the back in a fan, like light through a keyhole.
  // One more: the same again with no wind-up at all, and the fan opens twice as wide.
  {
    const FAN = (S, B, f, dt, n, spread, len, go, seed, R) => { const x = f.cx + S.d * 6, y = S.tip(0)[1]; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, h = hash2(i, seed, 5), a = u * spread + (h - 0.5) * spread * 0.12, l = len * (1 - 0.34 * u * u) * (0.8 + 0.3 * h), r0 = 9 + 7 * h, ca = Math.cos(a * D2R) * S.d, sa = Math.sin(a * D2R), t = dt - 0.012 * Math.abs(i - (n - 1) / 2) / n * 4; B.hang({ x0: x + ca * r0, y0: y + sa * r0, x1: x + ca * l, y1: y + sa * l, w: i % 2 ? 1.5 : 2.4, R: i % 2 || !R ? SiL.V : R, peak: 0.24 }, t, go < 0 ? -1 : Math.max(0, go - 0.02 * i), { seed: seed + i, fly: 10, draw: 0.07, life: 0.5, each: 9 }); } };
    SiM.fin('remise', 0.5, { str: 0.62, wt: 7, wind: -0.07, thrust: true, lunge: true, keys: [[-0.12, 'thG', 0.1], [0, 'th', 0.07, 'in'], [0.1, 'thF', 0.08, 'out']] }, { end: 0.96 });
    PtK.add('remise', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.06, 1: 0.13, x: 0.12 }, cam: S => (S.x ? SiM.lean(S, S.x, 1.24, 0.4, { in: 0.24, x: S.foe().cx + S.d * 14 }) : null), dark: S => [[S.at[1] - 0.05, 0], [S.at[1] + 0.05, 0.24], [(S.x || S.at[1]) + 0.34, 0.24], [(S.x || S.at[1]) + 0.8, 0]],
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 0) S.snd('siLine', 1); else S.snd('siFan', i === 'x' ? 1 : 0.4); if (i === 'x') { S.snd('siThrough'); S.snd('siShed', 0.7, 0.4); } S.shake(i === 'x' ? 3.4 : i ? 2.4 : 1, 0.24, S.d); S.rim(f.cx, 80, i ? 0.8 : 0.5, 0.25); S.light(f.cx + S.d * (i ? 40 : 0), f.cy, i ? 90 : 44, [190, 140, 255], i ? 0.32 : 0.2, 0.32); },
      mid: S => [{ y: S.by(1), draw: (q, T) => { const f = S.foe(); for (const i of [0, 1, 'x']) { const d = S.since(i, T); if (d >= 0 && d < 0.5) SiL.wound(q, f.v, 0, S.tip(0)[1] - f.y, 0, 1 - d / 0.5, i === 'x' ? SiL.V : SiL.col(S, i), 2.4); } } }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), go = SiL.go(S, T, 0.42), d0 = S.since(0, T), d1 = S.since(1, T), x = S.since('x', T), y = d0 >= 0 ? S.tip(0)[1] : 0; SiL.sheet(q, B => {
          if (d0 >= 0) { const w = d1 >= 0 ? 3.1 : 1.9; B.hang({ x0: f.cx - S.d * 52, y0: y, x1: f.cx + S.d * (96 + (d1 >= 0 ? 46 * out(d1 / 0.1) : 0)) * k, y1: y, w, R: SiL.col(S, 0), peak: 0.4 }, d1 >= 0 ? d1 : d0, go, { seed: 3, fly: 8, draw: d1 >= 0 ? 0.001 : 0.045 }); }
          if (d1 >= 0) FAN(S, B, f, d1, 7, 30, 104 * k, go, 11, SiL.col(S, 1)); if (x >= 0) { FAN(S, B, f, x, 15, 74, 168 * k, x - 0.36, 31, null); B.needle(f.cx - S.d * 60, y, f.cx + S.d * 210 * k, y, 5 * (1 - s01(x / 0.42)), SiL.V, { peak: 0.3 }); }
          const e = x >= 0 ? x : d1; if (e >= 0 && e < 0.4) B.star(f.cx + S.d * 6, y, (x >= 0 ? 44 : 28) * k, 1 - s01(e / 0.4), x >= 0 ? SiL.V : SiL.col(S, 1), { tall: 1.5 });
        });
      },
    });
  }

  // ---------------------------------------------------------------- TIERCE: three
  // Each hit is one side of a triangle standing round their body. The third closes it, and it turns once and draws tight.
  // One more: he goes through the middle of it, and the triangle goes with the point, spinning.
  {
    // the corners at T: up, and the two at the floor; turned th degrees round them, r how big, tw how far round its own middle
    const COR = (f, th, r, tw = 0) => [-90, 30, 150].map(a => { const b = (a + tw) * D2R, X = Math.cos(b) * r, c = Math.cos(th * D2R), s = Math.sin(th * D2R); return [f.cx + X * c, f.cy - 2 + Math.sin(b) * r * 0.98 + X * s * 0.16, X * s]; }), SIDE = [[2, 0], [0, 1], [1, 2]];
    const ST = (S, T, f) => { const k = SiM.k(f), d2 = S.since(2, T), x = S.since('x', T); if (d2 < 0) return { th: 16, r: 58 * k, tw: 0 }; const u = s01((d2 - 0.06) / 0.3), sn = Math.max(0, 1 - Math.abs(d2 - 0.36) / 0.12); return { th: 16 + 180 * u, r: (58 - 20 * u - 3 * sn) * k, tw: 0, sn }; };
    SiM.fin('tierce', 0.86, { str: 0.72, wt: 8, wind: -0.1, thrust: true, lunge: true, keys: [[-0.4, 'baG63', 0.18], [-0.16, 'baHop', 0.12, 'out'], [0, 'ba', 0.12, 'in'], [0.1, 'baF62', 0.09, 'out']] }, { end: 0.96 });
    const side = (S, B, T, f, which) => { const st = ST(S, T, f), C = COR(f, st.th, st.r, st.tw), go = S.x ? T - S.x - 0.02 : SiL.go(S, T, 0.62), x = S.since('x', T); if (x >= 0) return; SIDE.forEach(([a, b], i) => { const d = S.since(i, T); if (d < 0) return; const p = C[a], r = C[b], z = (p[2] + r[2]) / 2; if (which < 0 ? z >= 0 : z < 0) return; const e = 0.1, X = [lerp(p[0], r[0], -e), lerp(p[1], r[1], -e)], Y = [lerp(p[0], r[0], 1 + e), lerp(p[1], r[1], 1 + e)]; B.hang({ x0: X[0], y0: X[1], x1: Y[0], y1: Y[1], w: 2.7 + (st.sn || 0) * 1.6, R: SiL.col(S, i), peak: 0.5 }, S.since(2, T) > 0.06 ? (st.sn ? 0.02 : 0.3 + d) : d, S.x ? -1 : go, { seed: i + 4, fly: 22, draw: 0.06 }); }); };
    PtK.add('tierce', {
      after: 0.6, quiet: ['x'], stops: { 0: 0.055, 1: 0.055, 2: 0.13, x: 0.12 }, cam: S => (S.x ? SiM.lean(S, S.x, 1.24, 0.44, { x: S.foe().cx + S.d * 10 }) : null), dark: S => [[S.at[2] - 0.05, 0], [S.at[2] + 0.05, 0.24], [(S.x || S.at[2] + 0.2) + 0.3, 0.24], [(S.x || S.at[2] + 0.2) + 0.75, 0]],
      ev: S => (S.at[2] ? [[S.at[2] + 0.12, s => { if (s.g[2] > 0) s.snd('siTight'); }]] : []).concat(S.x ? [[S.x - 0.16, s => s.snd('siDrill')]] : []),
      hit(S, i, g) { if (!g) return; const f = S.foe(); if (i === 'x') { S.snd('siThrough'); S.snd('siShed', 0.7, 0.16); S.shake(3.6, 0.3, S.d); } else S.snd('siLine', i * 2); if (i === 2) S.shake(2, 0.2); S.rim(f.cx, 80, i === 'x' ? 0.9 : 0.5, 0.25); S.light(f.cx, f.cy, i === 'x' ? 80 : 46, [190, 140, 255], 0.24, 0.26); },
      mid: S => [{ y: S.by(-1), draw: (q, T) => SiL.sheet(q, B => side(S, B, T, S.foe(), -1)) }, { y: S.by(1), draw: (q, T) => { const f = S.foe(); for (const i of [0, 1, 2, 'x']) { const d = S.since(i, T); if (d >= 0 && d < 0.45) SiL.wound(q, f.v, 0, i === 'x' ? S.tip('x')[1] - f.y : -(f.v.art.hitY || 25), i === 'x' ? 0 : [-60, 60, 0][i] * S.d, (1 - d / 0.45) * (i === 'x' ? 1 : 0.7), i === 'x' ? SiL.V : SiL.col(S, i), i === 'x' ? 2.4 : 1.1); } } }],
      front(q, T, S) {
        const f = S.foe(), k = SiM.k(f), x = S.since('x', T), pre = S.x ? T - (S.x - 0.16) : -1, y = x >= 0 ? S.tip('x')[1] : f.y - 24; SiL.sheet(q, B => {
          if (!(pre > 0)) side(S, B, T, f, 1);
          if (pre > 0) {          // it's taken by the point: smaller, faster, and out of the back with him
            const u = x >= 0 ? out(x / 0.3) : 0, X = f.cx + S.d * lerp(-6, 150 * k, u), e = x >= 0 ? 1 - s01((x - 0.12) / 0.4) : 1, r = (38 - 18 * s01(pre / 0.16)) * k * (x >= 0 ? 1 + 0.4 * u : 1), sp = (pre * 1500) % 360; if (e > 0.03) for (let j = 0; j < (x >= 0 ? 3 : 1); j++) { const xx = X - S.d * j * 24 * u, rr = r * (1 - 0.2 * j), C = [-90, 30, 150].map(a => { const b = (a + sp - j * 40) * D2R; return [xx + Math.cos(b) * rr * 0.42, lerp(f.cy - 2, y, clamp((pre - 0.06) / 0.1, 0, 1)) + Math.sin(b) * rr]; }); for (let i = 0; i < 3; i++) { const p = C[i], n = C[(i + 1) % 3]; B.needle(p[0], p[1], n[0], n[1], (2.6 - 0.6 * j) * e, i === 0 && S.gold ? SiL.G : SiL.V, { v: e * (1 - 0.25 * j), ex: 0.4 }); } }
            if (x >= 0) { B.hang({ x0: f.cx - S.d * 60, y0: y, x1: X + S.d * 40, y1: y, w: 4.6, R: SiL.V, peak: 0.6 }, x, x - 0.36, { seed: 21, draw: 0.001, fly: 16 }); if (x < 0.36) B.star(f.cx, y, 40 * k, 1 - s01(x / 0.36), SiL.V); }
          }
        });
      },
    });
  }
}
