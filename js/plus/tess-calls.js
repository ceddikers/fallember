'use strict';
// ONE MORE HIT FOR TESS'S TWO CALLS (2026-12-29, docs/plan/91-every-move-again-tess.md): The Last Ammonite (js/arena-call-ammonite.js) and The Last Dragon (js/arena-call-dragon.js). As js/plus/simon-calls.js:
// when every draw was clean the film goes on a little longer. scMore pushes everything after `c` back by X and puts what's new in the gap. The films themselves aren't changed.
if (typeof ArCallKit !== 'undefined' && typeof HERO_FIN !== 'undefined' && typeof TeM !== 'undefined' && !TeM.OLD && ArCallKit.K.callAmmonite && ArCallKit.K.callDragon) (() => {
  const late = (L, c, X, N = []) => L.filter(e => e[0] < c).concat(N, L.filter(e => e[0] >= c).map(e => [e[0] + X, ...e.slice(1)]));
  const more = (S, c, X, add) => { S.mem.more = true; S.len += X; for (const k of ['cam', 'dark']) S[k] = late(S[k], c, X, add[k]); S.cam[S.cam.length - 1] = [S.len, 320, 180, 1]; for (const k of ['snd', 'shakes', 'lights', 'stops', 'neg']) S[k] = (S[k] || []).map(e => (e[0] >= c ? [e[0] + X, ...e.slice(1)] : e)).concat(add[k] || []); };
  const wrap = (id, go) => { const K = ArCallKit.K[id], tk = K.tick, ld = K.land, f = K.front; K.tick = function (S, T, V, t) { if (S.a.fin && !S.mem.more) { try { go.more(S); } catch (e) { console.error(e); S.mem.more = true; } } return tk && tk.apply(this, arguments); }; K.land = function (S, e) { if (S.a.fin && e.blow === S.a.fin.blow) { if (!S.mem.xhit) { S.mem.xhit = true; go.hit(S); } return; } return ld.apply(this, arguments); }; if (go.front) K.front = function (q, T, S) { if (f) f.apply(this, arguments); if (S.mem.H != null) go.front(q, T, S); }; };
  const s01 = TeL.s01, END0 = id => MOVES[id].end || 1;

  // ---------------------------------------------------------------- THE LAST AMMONITE: the way it came
  // It came in like a wheel. It rolls itself up again, she gives it a push, and it leaves straight through them.
  { const GAP = 1.86, END = 1.9, X = GAP + END - END0('callAmmonite');
    HERO_FIN.callAmmonite = { who: 'archer', fx: 'none', gap: GAP, end: END, tail: [[0.34, 'teWh', 0.26], [0.9, 'teWh', 0.2], [1.2, 'idle', 0.26], [1.6, 'home', 0.24]], def: { wt: 14, str: 1.0, all: true, quiet: true, body: true, wind: -0.3, keys: [[-1.2, 'settle', 0.24], [-0.7, 'tePiU', 0.24], [-0.5, 'tePiU2', 0.2], [-0.42, 'tePt', 0.08, 'in'], [0, 'tePt', 0.2]] } };
    const RR = 96 * CAX_K;
    wrap('callAmmonite', {
      more(S) {
        const M = S.mem, E = M.p[4], H = M.H = E + GAP, O = M.o, U = M.U = E + 0.56, W = M.W = U + 0.42, go = H - 0.42, gx = CAX_W - M.g.x, c = E + 0.62;
        // where its middle is (it's worked out looking left): it rocks back a little, and goes; it's over them at H
        const cx = s => { if (s < go) { const u = s01((s - W - 0.1) / Math.max(0.1, go - W - 0.1)); return O.cx + 22 * u; } const u = (s - go) / (H - go); return O.cx + 22 - (O.cx + 22 - gx - 6) * (u < 1 ? u * u * 0.6 + u * 0.4 : 1 + (u - 1) * 1.6); }, th = s => 97 + (cx(s) - O.cx) / RR / D2R;
        M.keys = M.keys.filter(e => e[0] < U).concat([[U - 0.02, { inn: 1, eye: 0, dig: 0, open: 0.06, thr: 0, crack: 40, jx: 0 }, 0.24, 'in'], [U, { su: AMM_LEN + 60, ox: O.x, oy: O.y, psi: 0, lyaw: O.yaw }, 0.01], [W - 0.01, { su: -59, ox: O.hx, oy: O.hy, psi: ammPsi0(97), lyaw: 0 }, W - U - 0.03, 'in2'], [W, { cx, th, cy: s => CAX_G - ammLow(th(s)) * CAX_K, crack: 40, eye: 0, inn: 1 }, 0.01]]).sort((a, b) => a[0] - b[0]); M.z.t = null; M.z.L = {};
        more(S, c, X, { cam: [[E + 0.7, 226, 206, 1.3], [W + 0.1, 222, 220, 1.42], [go, 236, 218, 1.38], [H - 0.06, 340, 196, 1.12], [H + 0.05, 372, 190, 1.16], [H + 0.5, 356, 184, 1.04]], dark: [], snd: [[U, 'ammUnrollS', { L: 0.42 }], [W, 'ammLockS'], [go - 0.02, 'teThunk', 0.8], [go, 'ammRollS', { L: 1.0 }], [H, 'ammThudS', { g: 1.1 }], [H + 0.02, 'ammSlamS', { g: 0.8 }]], shakes: [[W, 4, 0.24], [go, 2, 0.4], [H, 12, 0.7]], lights: [], stops: [[H, 0.13]] });
        S.J.each((i, L) => { const t = H + clamp((L.x - M.g.x) / 520, -0.12, 0.2), d = 0.01 * i; S.J.go(i, t + d, { x: L.x + 12, up: 0, t: 0.05, then: 'rest', spin: 30 }); S.J.up(i, t + d + 0.1, { t: 0.42, h: 88 + 14 * (i % 3), dx: 22, spin: 420 }); S.J.home(i, H + 1.24, 0.46); });
      },
      hit(S) { const M = S.mem, t = View.F.t, x = M.g.x, y = M.g.y; a6Toss(x, y + 6, t, 34, ['#0b242a', '#3b8a7a', '#7cc4a6', '#c8f2d6', '#f8fff6'], { a: -60, fan: 110, sp: 340, g: 620, w: 90, floor: y + 14, life: 1.1, seed: 57 }); Fx.kind('gaSkirt', { x, y: y + 10, R: 108, seed: 8, T: ['#03070a', '#0a181d', '#16323a', '#2f6a66', '#7cc4a6'], dir: 0, t0: t, life: 0.8 }); },
    });
    // while it's a wheel again, what draws it takes it for the wheel that came in
    const wheel = f => function (...a) { const S = a.find(q => q && q.mem && q.mem.p), M = S && S.mem, T = a.find(q => typeof q === 'number'); if (!M || M.W == null || T < M.W) return f.apply(this, a); const g = CAX_T.go, s = CAX_T.stop; CAX_T.go = CAX_T.stop = 1e9; try { return f.apply(this, a); } finally { CAX_T.go = g; CAX_T.stop = s; } };
    const n0 = caxNow; caxNow = wheel(n0); const sh = wheel(caxShell); for (const m of ArCallKit.K.callAmmonite.mid) if (m.draw === caxShell) m.draw = sh;
  }

  // ---------------------------------------------------------------- THE LAST DRAGON: with its teeth
  // It's out of breath. It has a look at her, she nods, and it does it the old way: takes them all in its mouth, shakes them, and throws them away.
  { const GAP = 1.5, END = 2.0, X = GAP + END - END0('callDragon');
    HERO_FIN.callDragon = { who: 'archer', fx: 'none', gap: GAP, end: END, tail: [[0.4, 'teGt', 0.24], [1.0, 'teGt', 0.2], [1.3, 'idle', 0.26], [1.7, 'home', 0.24]], def: { wt: 14, str: 1.05, all: true, quiet: true, body: true, wind: -0.3, keys: [[-1.0, 'settle', 0.24], [-0.6, 'teWh', 0.24], [-0.26, 'teWh', 0.2], [-0.1, 'tePt', 0.08, 'in'], [0.2, 'tePt', 0.2]] } };
    const inIt = (S, T) => { const H = S.mem.H; return H != null && T > H - 0.1 && T < H + 0.5; }, along = (n, i) => 88 + (n > 1 ? (i - (n - 1) / 2) * 26 : 0);
    const h0 = cdrHead; cdrHead = function (S, T) { const o = h0(S, T), H = S.mem.H; if (H == null || T < H - 0.8) return o; const z = T - H; o.op = z < -0.05 ? lerp(0.06, 1.12, s01((z + 0.7) / 0.4)) : z < 0.03 ? lerp(1.12, 0.62, (z + 0.05) / 0.08) : z < 0.36 ? 0.62 + 0.07 * Math.sin(z * 60) : z < 0.46 ? lerp(0.62, 1.1, (z - 0.36) / 0.1) : lerp(1.1, 0.05, s01((z - 0.6) / 0.5)); o.bite = z > -0.03 && z < 0.48 ? 1 : 0; const a = (o.a + 5 * o.op) * D2R; o.mx = o.x + 122 * o.k * Math.cos(a); o.my = o.y + 122 * o.k * Math.sin(a) + 4; return o; };
    wrap('callDragon', {
      more(S) {
        const M = S.mem, E = S.L[6], H = M.H = E + GAP, g = M.g, c = E + 0.5, x = g.x - 84, y = g.y - 40; M.keys = M.keys.filter(e => e[0] < E + 0.1).concat([[E + 0.24, 72, 166, 26, 0.94], [E + 0.62, 74, 168, 34, 0.94], [H - 0.42, 48, 172, -8, 0.96], [H - 0.15, 40, 170, -8, 0.98], [H - 0.01, x, y, 8, 1.04], ...[1, 2, 3, 4].map(j => [H - 0.01 + 0.075 * j, x + (j % 2 ? -9 : 9), y - 10 - 3 * j, j % 2 ? -4 : 12, 1.04]), [H + 0.38, x - 12, y - 8, 10, 1.04], [H + 0.48, x - 34, y - 46, -34, 1.02], [H + 0.72, x - 66, y - 50, -26, 0.98], [H + 1.2, 72, 160, 4, 0.94], [S.len + X - 0.5, 66, 176, 18, 0.94]]);
        more(S, c, X, { cam: [[E + 0.56, 250, 190, 1.08], [H - 0.2, 256, 186, 1.06], [H + 0.02, 372, 196, 1.3], [H + 0.36, 372, 192, 1.28], [H + 0.5, 350, 172, 1.04], [H + 1.0, 330, 180, 1.02]], dark: [], snd: [[E + 0.66, 'mtlGrowlS', { d: 0.7 }], [H - 0.16, 'mtlRoarS'], [H, 'mtlBigHitS', 1], [H, 'teCrack', 0.6], [H + 0.08, 'mtlTurnS', { big: 1, i: 2 }], [H + 0.42, 'whoosh']], shakes: [[H, 12, 0.5], [H + 0.42, 5, 0.3]], lights: [[H, g.x, g.y - 30, 150, CDR_CO, 0.34, 0.34]], stops: [[H, 0.16]] });
        S.J.each((i, L) => { const n = S.J.n, k = clamp(L.w * 1.4, 0, 1); S.J.carry(i, H - 0.02, T => { const h = cdrHead(S, T), a = (h.a + 5 * h.op) * D2R, l = along(n, i) * h.k, u = Math.min(1, (T - H + 0.02) / 0.05) * k; return { x: lerp(L.x, h.x + Math.cos(a) * l, u), y: L.y, up: Math.max(0, lerp(0, L.y - (h.y + Math.sin(a) * l) - 24, u)), roll: (h.a * 1.4 + 10 * Math.sin(T * 40)) * u, hurt: 1 }; }); S.J.up(i, H + 0.47, { t: 0.42, h: 150 + 12 * (i % 3), dx: 26 + 10 * i, spin: 520 }); S.J.home(i, H + 1.36, 0.42); });
      },
      front(q, T, S) { const M = S.mem, z = T - M.H; if (z < 0 || z > 1) return; const h = M.bite || (M.bite = (() => { const o = cdrHead(S, M.H); return { x: lerp(o.x, o.mx, 0.7), y: lerp(o.y, o.my, 0.7) }; })()); arxSparks(q, h.x, h.y, z, 30, 3671, { a: -30, sp: 190, v: 330, len: 0.6, cols: MTL_SPK }); arxPuffs(q, M.g.x, M.g.y, z, 7, 3673, { v: 130, up: 16, r: 9, len: 0.8, C: CDR_TO }); },
      hit() {},
    });
    // with them in its mouth it's in front of where they stood
    const m = ArCallKit.K.callDragon.mid[0], y0 = m.y; m.y = (T, S) => (inIt(S, T) ? Math.max(S.mem.g.y, ...S.J.L.map(o => o.y)) + 1.5 : y0(T, S));
  }
})();
