'use strict';
// ONE MORE HIT FOR SIMON'S TWO CALLS (2026-12-29, docs/plan/91-every-move-again-simon.md): The Lion and the Man (js/arena-call-lion.js) and The Glass Angel (js/arena-call-lancet.js). When every key was
// clean, the film goes on a little longer: scMore pushes everything after `c` back by X and puts what's new in the gap. The films themselves aren't changed.
if (typeof ArCallKit !== 'undefined' && typeof HERO_FIN !== 'undefined' && typeof SiM !== 'undefined' && !SiM.OLD && ArCallKit.K.callLion && ArCallKit.K.callLancet) (() => {
  const late = (L, c, X, N = []) => L.filter(e => e[0] < c).concat(N, L.filter(e => e[0] >= c).map(e => [e[0] + X, ...e.slice(1)])), RUN = {};
  const scMore = (S, c, X, add) => { S.mem.more = true; S.len += X; for (const k of ['cam', 'dark']) S[k] = late(S[k], c, X, add[k]); S.cam[S.cam.length - 1] = [S.len, 320, 180, 1]; for (const k of ['snd', 'shakes', 'lights', 'stops', 'neg']) S[k] = (S[k] || []).map(e => (e[0] >= c ? [e[0] + X, ...e.slice(1)] : e)).concat(add[k] || []); };
  const wrap = (id, go) => { const K = ArCallKit.K[id], tk = K.tick, ld = K.land; K.tick = function (S, T, V, t) { if (S.a.fin && !S.mem.more) { try { go.more(S); } catch (e) { console.error(e); S.mem.more = true; } } if (go.tick) go.tick(S, T); return tk && tk.apply(this, arguments); }; K.land = function (S, e) { if (S.a.fin && e.blow === S.a.fin.blow) { if (!S.mem.xhit) { S.mem.xhit = true; go.hit(S); } return; } return ld.apply(this, arguments); }; for (const w of ['front']) { const f = K[w]; if (go[w]) K[w] = function (q, T, S) { if (f) f.apply(this, arguments); if (S.mem.more) go[w](q, T, S); }; } RUN[id] = go; };

  // ---------------------------------------------------------------- THE LION AND THE MAN: it isn't finished
  // It's standing over them with its mane still burning. It looks at him, he looks at it, and they both take one more swing.
  { const GAP = 1.5, END = 2.36, X = GAP + END - 2.8;
    HERO_FIN.callLion = { who: 'duelist', fx: 'none', gap: GAP, end: END, tail: [[0.5, 'settle', 0.24], [0.86, 'idle', 0.26], [1.4, 'maskB', 0.16], [1.66, 'mkPull', 0.14], [1.92, 'home', 0.22]], def: { wt: 14, str: 1.1, all: true, quiet: true, body: true, wind: -0.3, keys: [[-0.72, 'settle', 0.2], [-0.42, 'spG', 0.2], [-0.1, 'spMid', 0.08, 'in'], [0, 'sp', 0.05, 'in'], [0.12, 'spF', 0.1, 'out']] } };
    wrap('callLion', {
      more(S) {
        const M = S.mem, E = M.E0 = M.p[6], H = M.H = E + GAP, c = E + 0.98, g = { x: M.g.x + 8, y: M.g.y }, W = []; M.p = M.p.slice(); lmnSwat(W, H, g, 'B', g.x - 142, g.y - 2, 0.08, { d: 0.34, wind: 0.42 }); W.push([H - 0.42, { hh: 84, np: 0.3, er: 0.9, sq: 1.6 }, 0.12]);
        M.keys = lmnSorted({ L: M.keys.filter(e => e[0] < c).concat(W, M.keys.filter(e => e[0] >= c).map(e => [e[0] + X + 0.02, ...e.slice(1)])) }).L; M.back += X;
        scMore(S, c, X, { cam: [[E + 1.02, 352, 190, 1.1], [H - 0.14, 340, 188, 1.2], [H + 0.02, 372, 176, 1.06], [H + 0.3, 356, 180, 1.03]], dark: [], snd: [[E + 0.98, 'lmnGrowl', { L: 0.34, k: 1.1 }], [H - 0.16, 'lmnSwatS', { k: 0.72 }], [H - 0.1, 'dWhirl'], [H, 'lmnRoar', { L: 0.6, g: 0.8, k: 0.95 }]], shakes: [[H, 13, 0.6]], lights: [[H, M.tie.x, M.tie.y - 40, 230, [255, 186, 100], 0.5, 0.4]], stops: [[H, 0.16]] });
        S.J.each((i, L) => { S.J.up(i, H + 0.012 * i, { t: 0.46, h: 96 + 14 * (i % 3), dx: 14, spin: -430 }); S.J.home(i, H + 1.3, 0.5); });
      },
      // what its mane and its fires look like goes by how long ago the last hit was: that stands still while they swing
      tick(S, T) { const M = S.mem; if (M.more && M.E0 != null) M.p[6] = clamp(T - 0.98, M.E0, M.E0 + X); },
      hit(S) { const M = S.mem, t = View.F.t, m = S.J.mid(M.H), x = m[0], y = m[1], L0 = S.J.L[0], cy = L0 && L0.own ? S.J.at(0, 0).cy : y - 26; Fx.kind('lmnClawK', { x, y: cy - 4, R: 104, way: -1, ang: 30, life: 0.56, t0: t }); Fx.kind('lmnClawK', { x: x + 4, y: cy, R: 62, way: 1, ang: 34, life: 0.5, t0: t + 0.05 }); lmnCrack(x, y + 4, t, 104, 2.2); Fx.kind('gaSkirt', { x, y: y + 11, R: 116, seed: 12, T: CLN_DST, dir: 0, t0: t + 0.03, life: 0.9 }); a6Toss(x, y - 16, t, 30, LMN_EMB, { a: -40, fan: 110, sp: 360, g: 420, w: 60, floor: y + 12, life: 1.2, hot: 4.6, seed: 37 }); },
    });
  }

  // ---------------------------------------------------------------- THE GLASS ANGEL: every piece of it
  // The window's in pieces, all of it still in the air. He puts his sword up, and it stops falling. Every piece turns to them. He brings the sword down.
  { const GAP = 1.42, END = 2.2, X = GAP + END - 2.4, N = 84, RAMP = [['#0c2470', '#1844c0', '#3c88f8', '#64acff', '#90d0ff', '#f0fcff'], ['#6a3408', '#c87410', '#ffb830', '#ffd460', '#ffec90', '#fffce8'], ['#5c0a1c', '#a81430', '#e83848', '#ff6470', '#ff8c78', '#ffe4d4'], ['#064a2c', '#0c8c50', '#38d080', '#64ecA0'.toLowerCase(), '#a0ffc0', '#f4fff0'], ['#2c1068', '#6428b8', '#9858f0', '#b88cff', '#d8b0ff', '#fcf4ff']];
    HERO_FIN.callLancet = { who: 'duelist', fx: 'none', gap: GAP, end: END, tail: [[0.6, 'settle', 0.24], [1.1, 'lcOp', 0.26], [1.6, 'lcOp', 0.2], [1.98, 'home', 0.26]], def: { wt: 14, str: 0.9, all: true, quiet: true, body: true, wind: -0.3, keys: [[-0.96, 'sjLand', 0.1], [-0.62, 'siFcG', 0.22, 'out'], [-0.1, 'siFcG', 0.2], [0, 'siFcF', 0.07, 'in'], [0.2, 'siFcF', 0.1]] } };
    const cyOf = S => { const J = S.J; let y = 0; for (let i = 0; i < J.n; i++) y += J.at(i, S.mem.H).cy; return J.n ? y / J.n : 250; };
    const AT = (S, i, T) => {          // where a piece is, which way it points, and how far gone it is
      const M = S.mem, h = k => hash2(i, k, 2077), E = M.p[5], s = T - E - 0.34; if (s < 0) return null; const slow = u => (u < 0.62 ? u : 0.62 + 0.12 * (1 - Math.exp(-(u - 0.62) * 5))), a = h(1) * TAU, r = 118 * Math.sqrt(h(2)), v = 70 + 150 * h(3), z = slow(s), x0 = M.wx + Math.cos(a) * (r + v * z), y0 = LNC_BW.y + Math.sin(a) * (r * 0.9 + v * 0.62 * z) - 30 * z + 95 * z * z, bob = s > 0.6 ? 1.2 * Math.sin(T * 3 + i) : 0, g = S.J.mid(M.H), tx = g[0] + 26 * (h(4) - 0.5) * S.J.n, ty = (M.hy == null ? (M.hy = cyOf(S)) : M.hy) + 34 * (h(5) - 0.5), want = Math.atan2(ty - y0, tx - x0), k = smooth(clamp((T - M.H + 0.62 - 0.16 * h(6)) / 0.24, 0, 1)), go = T - M.H + 0.1 - 0.24 * h(7) ** 2, spin = h(8) * TAU + (3 + 8 * h(9)) * z; let d = want - spin; d = Math.atan2(Math.sin(d), Math.cos(d));
      const u = clamp(go / 0.1, 0, 1); return { x: lerp(x0 - Math.cos(want) * 12 * k * (1 - u), tx, u * u), y: lerp(y0 + bob - Math.sin(want) * 12 * k * (1 - u), ty, u * u), a: spin + d * k, u, k, big: 4 + 5 * h(10), c: i % 5, want };
    };
    wrap('callLancet', {
      more(S) {
        const M = S.mem, E = M.p[5], H = M.H = E + 0.4 + GAP, c = E + 1.0; scMore(S, c, X, { cam: [[H - 0.7, 356, 178, 1.04], [H - 0.14, 372, 184, 1.12], [H + 0.03, 388, 196, 1.26], [H + 0.4, 372, 190, 1.16]], dark: [[H - 0.6, 0.74], [H - 0.05, 0.78], [H + 0.02, 0.5]], snd: [[H - 0.68, 'lncBellS'], [H - 0.6, 'siFreeze'], [H - 0.36, 'siAllDraw'], [H - 0.08, 'siFlick'], [H - 0.04, 'siAllGo'], [H, 'lncBigHitS'], [H + 0.02, 'lncCrackS', { n: 4 }], [H + 0.1, 'siShatter']], shakes: [[H, 13, 0.6]], lights: [[H, M.g.x, M.g.y - 30, 230, LNC_LT.spire, 0.5, 0.45]], stops: [[H, 0.15]] });
        S.J.each((i, L) => { S.J.up(i, H + 0.012 * i, { t: 0.36, h: 54 + 8 * (i % 3), dx: -12, spin: 200 }); S.J.home(i, H + 1.2, 0.5); });
      },
      front(q, T, S) {
        const M = S.mem, H = M.H; if (T < M.p[5] + 0.34 || T > H + 1.1) return; SiL.sheet(q, B => { const on = 1; for (let i = 0; i < N; i++) { const p = AT(S, i, T); if (!p || p.u >= 1 || p.y > 330) continue; const R = RAMP[p.c], fl = 0.62 + 0.38 * Math.abs(Math.sin(p.a * 2 + i)); B.dia(p.x, p.y, p.big * (1 + 0.5 * p.k), p.big * (0.52 - 0.2 * p.k), p.a, R, on * (0.6 + 0.4 * fl)); if (p.u > 0) B.needle(p.x - Math.cos(p.want) * 34, p.y - Math.sin(p.want) * 34, p.x, p.y, 2.4, R, { peak: 0.9 }); }
          const d = T - H; if (d >= 0) { const g = S.J.mid(H), x = g[0], y = M.hy == null ? cyOf(S) : M.hy; if (d < 0.42) B.star(x, y, 78, 1 - smooth(clamp(d / 0.42, 0, 1)), ['#2c1068', '#6428b8', '#b070ff', '#d8b0ff', '#fff0d0', '#ffffff'], { tall: 1.1, a: 0 }); for (let i = 0; i < 70; i++) { const h = k => hash2(i, k, 2099), a = h(1) * TAU, u = d / (0.6 + 0.5 * h(2)); if (u >= 1) continue; const v = 90 + 300 * h(3), X = x + Math.cos(a) * v * d * (1 - 0.35 * u), Y = y + Math.sin(a) * v * 0.7 * d + 330 * d * d - 60 * d; if (Y < g[1] + 14) B.dia(X, Y, (3 + 4 * h(4)) * (1 - u * u), 1.8 * (1 - u), a + 8 * d, RAMP[i % 5], 0.95 - 0.4 * u); } } });
      },
      hit() {},
    });
  }
})();
