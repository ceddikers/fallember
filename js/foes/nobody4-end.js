'use strict';
// THE SECRET BOSS: THE TWO ENDINGS (plan 51, section 7). Loads last of his files.
//
// HE LOSES (form 4). Flat on his back, out of breath. He says one thing, kicks himself up onto his feet, and it hurts; that is new, and he laughs at it. The wing stays
// on the road behind him, as feathers. His three swords go down into the road and come back up into his hand as the one black bar he started with. He walks over to
// whoever hit him last and holds it out, and it is their weapon before they have hold of it. Then his hands go back in his pockets and he walks off, whistling First
// Light. The picture stays with the party, and then follows his footprints. They stop in the middle of the road, and so does the tune.
//
// YOU LOSE (any form). He walks over, gets down next to whoever fell last, says one thing, leaves a potion by their hand, and goes.
//
// F.nobFake: { fin: 'won' | 'lost', t0 (when he starts), show } while it runs: the fight stands still and VICTORY or DEFEATED waits (js/main.js). F.nobDone afterwards.
const NobEnd = (function () {
  const T = { say: 1.5, up: 4.3, win: 5.95, look: 6.75, ha: [7.35, 7.7, 7.95, 8.2], haB: 8.45, out: 9.35, sink: 9.5, run: 9.95, bar: 10.5, go: 11.35, V: 84, VB: 62 }, LD = { go: 0.9, V: 100 };
  const NOTES = [[0, 0.42], [0.46, 0.42], [0.92, 0.42], [1.38, 0.62], [2.3, 0.42], [2.76, 0.42]];          // (the tune, nobNote0 ..; it has seven notes, and he never gets to the last one)
  const live = () => { const F = typeof View !== 'undefined' && View.F, G = F && F.nobFake; return G && G.fin ? G : null; }, him = v => v.u.side === 'enemy' && v.art === ART.nobody, U = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
  {
    const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), pk = { pk: 1, pl: 1 }, b = { fl: 0 };
    P.neLie = A(P.napE, pk, { bo: 1 }); P.neKA = A(P.kipA, pk, { bo: 1 }); P.neKB = A(P.kipB, pk, { bo: 1 }); P.neKC = A(P.kipC, pk, { bo: 1 }); P.neKD = A(P.kipD, pk, { bo: 1 });
    P.neWin = A({ rHx: 5, rHy: -24, rt: 28, hx: 1, drop: 5, ff: 7, fb: -6, tip: -22, ey: 1, sh: -2.4, cl: 0.5 }); P.neLook = A({ rHx: 6, rHy: -25, rt: 10, drop: 2, ff: 6, fb: -5, tip: -22, ey: 2, sh: -0.6, cl: 0.15 });
    P.neHa = A({ rHx: 5, rHy: -25, rt: 4, drop: 1, ff: 6, fb: -5, tip: 8, ey: 1, sh: -2.6, cl: 0.3 }); P.neHaL = A(P.neHa, { rt: 12, drop: 3, tip: -10, sh: 0.4 }); P.neHaB = A(P.neHa, { rt: -16, drop: 1, tip: 34, sh: -1.6, cl: 0.6 });
    P.neOut = A({ rHx: 13, rHy: -24, rt: 2, tip: -12, ff: 6, fb: -5, ey: 2, cl: 0.2 }); P.neGot = A({ rHx: 11, rHy: -28, rt: -2, tip: 2, ff: 5, fb: -4, ey: 2, cl: 0.25 }); P.neWk = A(P.walk, { bo: 1, pk: 0, pl: 1, rHx: 9, rHy: -27, tip: 0 });
    P.neGive = A({ rHx: 19, rHy: -34, rt: 6, hx: 1, tip: 4, ff: 8, fb: -6, ey: 2, cl: 0.2 }); P.neLet = A({ rHx: 15, rHy: -30, rt: 1, tip: 8, ff: 6, fb: -5, ey: 1, cl: 0.15 });
    P.neTn = A(pk, { ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25 }); P.neTnB = A(P.neTn, b); P.neWkB = A(P.back, pk, { bo: 1 }); P.neGo = A(P.walk, pk, { bo: 1, tip: -2 }); P.neSt = A(pk, { tip: -12, ff: 4, fb: -4, ey: 2, cl: 0.1 });
    P.neCr = A(pk, { rt: 22, hx: 1, drop: 13, ff: 10, fb: -7, fby: 2, tip: -20, ey: 2, cl: 0.1 }); P.neCrH = A(P.neCr, { pk: 0, rHx: 6, rHy: -18 }); P.neCrP = A(P.neCr, { pk: 0, rHx: 17, rHy: -3, rt: 32, drop: 14, tip: -24 });
  }
  const TAKE = { hero: [14, 27], mage: [10, 22], duelist: [12, 23], archer: [12, 25], healer: [14, 24] };          // (where each of them has that hand: so far in front, so far up)
  const K = L => L.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] }));
  // who gets it: whoever hit him last; if it was his own move that did it, whoever stopped that
  function who(F) { if (typeof nobLastHit === 'function') return (F.nobWho = nobLastHit(F)); const a = F.act || F.lastAct, H = F.units.filter(h => h.side === 'hero'), up = H.filter(h => !h.down), h = a && (a.actor.side === 'hero' ? a.actor : a.blows && a.blows.length && a.blows[a.blows.length - 1].target || a.target); return up.includes(h) ? h : up[0] || H[0]; }

  // where his swords end up when he goes down: points in the road on both sides of him, clear of him and of what he says
  const STK = [[64, 9, -11], [-84, 7, 12], [84, -7, 7]];          // [how far toward the party, how far down the picture, how much it leans]
  const dropAt = v => (v.fallT !== null && v.fallFromT === v.fallT && v.fallShownT != null ? v.fallShownT + 0.12 : Infinity);
  const stuck = v => { const d = View.dirOf(v.u); return STK.map(([x, y, a], i) => ({ i, x: v.x + d * x, y: v.u.y + y - 33, a: 90 + a, fl: v.u.y + y, w: 1, dim: 0, front: y > 0, sh: 1, vy: 0 })); };
  function drop(v, W, q, B0) {
    const E = stuck(v), D = W.D || (W.D = { f: {}, b: B0 ? B0.map(b => ({ x: b.x, y: b.y, a: b.a, w: b.w, dim: b.dim || 0 })) : E.map(e => ({ x: e.x, y: e.y - 40, a: 90, w: 1, dim: 0 })) });
    W.B = E.map((e, i) => { const b = D.b[i], z = U(q, 0.05 * i, 0.05 * i + 0.42), m = smooth(z), da = ((e.a - b.a) % 360 + 540) % 360 - 180, w = z >= 1 ? 5 * Math.exp(-(q - 0.05 * i - 0.42) * 9) * Math.sin((q - 0.05 * i - 0.42) * 46) : 0; if (z >= 1 && !D.f[i]) { D.f[i] = 1; if (q < 1.2) { Sfx.play('nobLand'); puff(e.x, e.fl, 3); } } return { ...e, x: lerp(b.x, e.x, m), y: lerp(b.y, e.y, z * z) - 22 * Math.sin(Math.PI * m) * (1 - z), a: b.a + da * m + w, w: lerp(b.w, 1, m), dim: b.dim * (1 - m) }; });
  }
  function begin(F, v) {
    const G = F.nobFake, u = nobOf(F), d = View.dirOf(u); G.t0 = F.t; G.d = d; G.x0 = v.x; G.y0 = v.y; G.c = 0; G.f = {}; G.wd = 0; G.P = [];
    if (G.fin === 'won') {
      const h = G.who = who(F), S = { x: h.x - d * 35, y: h.y + 1 }, A = T.go + Math.hypot(S.x - v.x, S.y - v.y) / T.V, B = G.B = A + 3.15; G.S = S; G.A = A; G.take = A + 1.25; G.stop = lerp(S.x, u.x, 0.98); G.off = B + 0.2 + Math.abs(G.stop - S.x) / T.VB; G.pan = G.off + 0.6; G.len = G.pan + 4.1;
      { const D = Math.abs(G.stop - S.x), n = Math.floor(D / NOB_STEP); for (let i = 1; i <= n; i++) G.P.push({ x: S.x - d * (i * NOB_STEP - 6), y: Math.round(lerp(S.y, u.y, i * NOB_STEP / D)) + (i % 2 ? 1 : -2), t: B + 0.2 + i * NOB_STEP / T.VB }); }
      G.W = [[T.go + 0.05, { x: v.x, y: v.y }], [A, S], [B + 0.2, S], [G.off, { x: G.stop, y: u.y }], [G.off + 1, { x: G.stop - d * 62, y: u.y }]];
      const L = [[0, 'neLie', 0], [T.up, 'neLie', 0], [T.up + 0.24, 'neKA', 0.24], [T.up + 0.32, 'neKA', 0], [T.up + 0.44, 'neKB', 0.12, 'in'], [T.up + 0.56, 'neKC', 0.1, 'lin'], [T.up + 0.66, 'neKC', 0], [T.up + 1.0, 'neKD', 0.3, 'out'], [T.win, 'neKD', 0], [T.win + 0.07, 'neWin', 0.07, 'out'], [T.look - 0.1, 'neWin', 0], [T.look + 0.2, 'neLook', 0.3], [T.ha[0], 'neLook', 0]];
      for (const t of T.ha) L.push([t + 0.08, 'neHa', 0.08, 'out'], [t + 0.22, 'neHaL', 0.12]); L.push([T.haB + 0.18, 'neHaB', 0.18, 'out'], [T.out - 0.2, 'neHaB', 0], [T.out + 0.16, 'neOut', 0.34], [T.bar + 0.1, 'neOut', 0], [T.bar + 0.36, 'neGot', 0.16, 'out'], [T.go, 'neGot', 0], [T.go + 0.18, 'neWk', 0.18], [A - 0.04, 'neWk', 0], [A + 0.2, 'neGot', 0.22], [A + 0.45, 'neGot', 0], [A + 0.75, 'neGive', 0.3], [G.take + 0.25, 'neGive', 0], [G.take + 0.65, 'neLet', 0.36], [B - 0.55, 'neLet', 0], [B - 0.2, 'neTn', 0.3], [B, 'neTn', 0], [B + 0.02, 'neTnB', 0.02], [B + 0.24, 'neWkB', 0.18], [B + 60, 'neWkB', 0]);
      G.K = K(L); G.cue = [[0.2, 'neBreath'], [1.0, 'neBreath'], [2.9, 'neBreath'], [3.6, 'neBreath'], [T.up + 0.1, 'nobCloth'], [T.up + 0.56, 'nobLand'], [T.up + 0.6, 'neShed'], [T.win, 'neOw'], ...T.ha.map(t => [t, 'nyHa']), [T.haB, 'nobHa'], [T.sink, 'neSink'], [T.bar, 'neUp'], [A + 0.5, 'nobCloth'], [G.take, 'neTake'], [B - 0.45, 'nobCloth'], ...NOTES.map((n, i) => [B + 0.75 + n[0], 'nobNote' + i])];
      // (the tune ends where the footprints do)
      const late = B + 0.75 + NOTES[5][0] + NOTES[5][1] - (G.off + 0.1); if (late < 0) for (const c of G.cue) if (/^nobNote/.test(c[1])) c[0] -= late;
      G.cue.sort((p, q) => p[0] - q[0]); G.sw = stuck(v); Fx.kind('neSwords', { G, u, t0: F.t, life: 60 }); Fx.kind('neBar', { G, u, t0: F.t, life: 60 }); Fx.kind('neSteps', { floor: true, G, t0: F.t, life: 60 });
    } else {
      const H = View.vis.filter(w => w && w.u.side === 'hero'), w = H.reduce((m, q) => ((q.fallT || 0) >= (m.fallT || 0) ? q : m)), h = G.who = w.u, S = G.S = { x: h.x - d * 33, y: h.y + 2 }, A = G.A = LD.go + Math.hypot(S.x - v.x, S.y - v.y) / LD.V, B = G.B = A + 4.5; G.len = B + 2.5;
      G.W = [[LD.go + 0.05, { x: v.x, y: v.y }], [A, S], [B + 0.2, S], [B + 5.2, { x: S.x - d * 5 * 74, y: S.y }]];
      G.K = K([[0, 'neSt', 0], [LD.go, 'neSt', 0], [LD.go + 0.18, 'neGo', 0.18], [A - 0.04, 'neGo', 0], [A + 0.2, 'neSt', 0.2], [A + 0.35, 'neSt', 0], [A + 0.75, 'neCr', 0.4], [A + 2.35, 'neCr', 0], [A + 2.65, 'neCrH', 0.28], [A + 2.95, 'neCrP', 0.28], [A + 3.2, 'neCrP', 0], [A + 3.5, 'neCr', 0.28], [A + 3.6, 'neCr', 0], [A + 3.95, 'neSt', 0.35], [B - 0.25, 'neSt', 0], [B, 'neTn', 0.2], [B + 0.02, 'neTnB', 0.02], [B + 0.24, 'neWkB', 0.18], [B + 60, 'neWkB', 0]]);
      G.pot = A + 2.95; G.cue = [[A + 0.4, 'nobCloth'], [A + 2.4, 'nobCloth'], [G.pot, 'nePot'], [A + 3.6, 'nobCloth'], [B - 0.2, 'nobCloth']]; Fx.kind('nePotion', { G, hitBehind: h, t0: F.t, life: 60 }); const M = u.mem && u.mem.metal; if (M && F.nobBare && !KITS[u.kind].four) { Fx.kind('nySink', { hitBehind: u, G: { metal: M.k }, u, t0: F.t, life: 1.6 }); u.mem.metal = null; }
    }
  }
  const puff = (x, y, n) => { for (const q of [1, -1]) Fx.dust({ x, y, dir: q, n, t0: View.F.t }); };
  function step(F, G) {
    const u = nobOf(F), v = View.of(u); View.wonT = undefined; if (!v) return over(F); if (G.t0 == null) { const ok = G.fin === 'lost' ? F.t > G.at + 0.9 : v.fallT !== null && v.fallFromT === v.fallT && v.fallShownT != null ? F.t > v.fallShownT + 2.45 : F.t > G.at + 4; if (!ok) return; begin(F, v); }
    const s = F.t - G.t0, once = (n, t, f) => { if (s >= t && !G.f[n]) { G.f[n] = 1; f(); } }; while (G.c < G.cue.length && s >= G.cue[G.c][0]) Sfx.play(G.cue[G.c++][1]);
    if (G.fin === 'won') {
      // he gets up, and the wing doesn't: it is feathers, all at once
      once('w', T.up + 0.5, () => { if (u.wing != null) { u.wing = null; for (let i = 0; i < 3; i++) Fx.kind('ntPlume', { x: v.x - G.d * (6 + 18 * i), y: u.y - 14 - 16 * i, hitBehind: u, n: 14, sd: 20 + 30 * i, v: 70 + 34 * i, t0: F.t, life: 4.4 }); for (let i = 0; i < 9; i++) Fx.kind('nwFall', { x: v.x - G.d * (-24 + 13 * i), y: u.y - 30 - 52 * hash2(i, 5, 2), fl: u.y - 5 + 14 * hash2(i, 5, 3), v: 24 + 12 * hash2(i, 5, 4), seed: i, t0: F.t, life: 9 }); } });
      once('l', T.up + 0.56, () => puff(v.x, v.y, 6)); once('t', G.take + 0.06, () => { Fx.kind('neGleam', { G, t0: F.t, life: 0.5 }); });
      once('f', G.pan + 1.5, () => Fx.kind('nwFall', { x: G.stop - G.d * 10, y: u.y - 74, fl: u.y + 3, v: 34, seed: 2, t0: F.t, life: 6 }));
    } else if (G.skip && s > 0.8) return over(F);
    if (s >= G.len) over(F);
  }
  function over(F) { F.nobFake = null; F.nobDone = true; App.overAt = App.wall - overWait(F) + 0.05; View.wonT = undefined; }

  // ------------------------------------------------ him
  function where(v, t) { const G = live(); if (!G || G.t0 == null || !him(v)) return null; const s = t - G.t0, W = G.W; if (s <= W[0][0]) return { x: G.x0, y: G.y0, up: 0 }; let k = 0; while (k < W.length - 1 && s >= W[k + 1][0]) k++; const p = W[k], q = W[k + 1]; if (!q) return { x: p[1].x, y: p[1].y, up: 0 }; const z = U(s, p[0], q[0]); return { x: lerp(p[1].x, q[1].x, z), y: Math.round(lerp(p[1].y, q[1].y, z)), up: 0 }; }
  function body(v, p, t) {
    const G = live(), F = View.F; if (!him(v)) return; if (F && F.nobDone) { v.alpha = 0; return; } if (!G) return; v.alpha = 1; if (G.t0 == null) return; const s = t - G.t0, Q = poseAt(G.K, NOB_POSES, G.K[0].pose, s); if (!G.p0) G.p0 = Object.assign({}, p); const w = smooth(U(s, 0, 0.4)), bo = G.fin === 'won' || F.nobBare || KITS[v.u.kind].four ? 1 : G.p0.bo;
    for (const c in Q) if (c in p) p[c] = typeof Q[c] === 'number' && typeof G.p0[c] === 'number' && w < 1 && c !== 'fl' ? lerp(G.p0[c], Q[c], w) : Q[c]; p.adv = p.roll = p.ya = p.du = 0; p.bo = bo; p.tn = 1; v.fallAlpha = 1;
    if (G.fin === 'won') { if (s < T.up) { const b = Math.sin(s * 5.2 - 0.6), k = 1 - 0.35 * U(s, 0, T.up); p.sh = (p.sh || 0) - 1.5 * b * k; p.drop -= 0.7 * Math.max(0, b) * k; } if (s > T.win && s < T.look) p.rt += 1.6 * Math.exp((T.win - s) * 5) * Math.sin(s * 46); if (s > G.off + 0.58) v.alpha = 0; }
    // his steps, and (walking away from them) the marks they leave
    if (G.px != null) G.wd += Math.min(6, Math.hypot(v.x - G.px, v.y - G.py)); G.px = v.x; G.py = v.y; if (p.gt > 0.02) { nobWalk(p, G.wd, p.gt); const n = Math.floor(G.wd / NOB_STEP + 0.5); if (n !== G.sn && p.gt > 0.5) { G.sn = n; if (v.alpha > 0) Sfx.play('nobStep'); } }
  }
  // the one who gets it: a hand out for it
  function takes(v, R, t) { const G = live(); if (!G || G.t0 == null || G.fin !== 'won' || v.u !== G.who || v.u.down) return R; const s = t - G.t0, k = smooth(U(s, G.take - 0.5, G.take - 0.05)) * 1, P = v.art.poses; if (k > 0 && P.tossF) R.p = poseMix(R.p, P.tossF, 0.85 * k); return R; }

  // ------------------------------------------------ the swords into the road, what runs across it, and the bar
  const hand = v => { const g = nobRig(v.p).hand; return { x: v.x + (v.flip ? -1 : 1) * g.x, y: v.y + (v.lift || 0) + g.y }; };
  Object.assign(FX_KINDS, {
    // (from when the ring lets go of them they are drawn here: standing in the road, and then going down into it)
    neSwords(q, e, _, dt, t) {
      const G = e.G; if (live() !== G) { e.life = 0; return; } if (!G.sw) return; const s = View.F.t - G.t0, u = e.u, v = View.of(u); if (s > T.bar + 0.8) return; const hx = v.x + G.d * 15, hy = u.y + 2;
      G.sw.forEach((b, j) => {
        const t0 = T.sink + 0.1 * j, z = U(s, t0, t0 + 0.4), r = 11 * smooth(U(s, t0 - 0.18, t0 + 0.05)), m = smooth(U(s, T.run + 0.06 * j, T.bar - 0.05)), x = lerp(b.x, hx, m), y = lerp(b.fl, hy, m), k = 1 - smooth(U(s, T.bar + 0.1, T.bar + 0.6)); if (r > 1) { NobMetal.pool(q, x, y, r * (1 + 0.5 * m) * k, s); if (m > 0 && m < 1) for (let i = 1; i < 5; i++) { const o = Math.max(0, m - 0.07 * i); NobMetal.pool(q, lerp(b.x, hx, o), lerp(b.fl, hy, o), r * (1 - 0.2 * i), s + i); } }
        if (u.wing == null && z < 1) NobWing.blade(q, b.i, b.x, b.y + 58 * z * z, b.a, s, b.fl + 3, b.w);
      });
    },
    neBar(q, e, _, dt, t) {
      const G = e.G; if (live() !== G) { e.life = 0; return; } const s = View.F.t - G.t0, v = View.of(e.u), k = G.who.kind; if (s < T.bar || s > G.pan + 1.6 || !v.p) return; const h = hand(v), L = NobMetal.SH.bar.L, y0 = v.u.y + 2;
      if (s < G.take) { const up = easeOut(U(s, T.bar, T.bar + 0.3)), hold = smooth(U(s, G.A + 0.45, G.A + 0.75)), mid = L * 0.5, tall = y0 - h.y; if (up < 1) { NobMetal.draw(q, 'bar', h.x, lerp(y0 + L, h.y + mid, up), -90, s, { floor: y0, cut: 0 }); NobMetal.drips(q, h.x, y0, s - T.bar, s); } else NobMetal.draw(q, 'bar', h.x, h.y, -90 + G.d * lerp(14, 0, hold), s, { s: mid, cut: 0 }); return; }
      // in their hand: theirs. It comes out of the bar both ways from where they hold it
      const w = View.of(G.who), z = U(s, G.take, G.take + 0.22), O = TAKE[k] || [12, 24], H = { x: lerp(h.x, w.x - G.d * O[0], easeOut(z)), y: lerp(h.y, w.y - O[1], easeOut(z)) }; if (z < 0.5) { NobMetal.draw(q, 'bar', H.x, H.y, -90, s, { s: L * 0.5, cut: 0, flash: z > 0.2 }); return; }
      const [sc, g, big] = { hero: [0.2, 30, 0.3], mage: [0.3, 41, 0.5], duelist: [0.2, 15, 0.3], archer: [0.3, 88, 0.5], healer: [0.3, 58, 0.5] }[k] || [0.2, 30, 0.3], a = s - G.take - 0.11, gr = a < 0.14 ? easeOut(a / 0.14) : 1 - smooth(U(a, 0.46, 0.58)), an = lerp(-90, -90 - G.d * 14, smooth(U(a, 0.6, 1.1))); NobMetal.draw(q, k, H.x, H.y, an, s, { s: g, sc: lerp(sc, big, gr), flash: a < 0.07 });
    },
    neGleam(q, e, u, dt) { const G = e.G, w = View.of(G.who), O = TAKE[G.who.kind] || [12, 24], x = w.x - G.d * O[0], y = w.y - O[1], r = 58 * easeOut(Math.min(1, u * 2)) * (1 - u); q.fillStyle = '#ffffff'; for (let i = 0; i < r; i++) { const h = Math.max(1, Math.round(3 * (1 - i / r) * (1 - u))); q.fillRect(Math.round(x + i), Math.round(y - h / 2), 1, h); q.fillRect(Math.round(x - i), Math.round(y - h / 2), 1, h); q.fillRect(Math.round(x - h / 2), Math.round(y - i * 0.7), h, 1); q.fillRect(Math.round(x - h / 2), Math.round(y + i * 0.7), h, 1); } },
    // where he put his feet: wet and black first, then only a dark mark with a little of the shine left in it
    neSteps(q, e) {
      const G = e.G; if (live() !== G) { e.life = 0; return; } const t = View.F.t, f = -G.d, R = NobMetal.R, B = [[-5, 4, 2], [-6, 6, 1], [1, 6, 2], [2, 6, 1]];
      G.P.forEach((p, i) => { const a = t - G.t0 - p.t; if (a < 0) return; const x = Math.round(p.x), y = Math.round(p.y), k = easeOut(clamp(a / 0.12, 0, 1)); for (const [o, w, h] of B) { const X = f > 0 ? x + o : x - o - w; R(q, '#07060e', X, y - (h === 1 ? -1 : 0), Math.max(1, Math.round(w * k)), h); } R(q, 'rgba(190,180,230,0.5)', f > 0 ? x - 5 : x + 1, y - 1, 4, 1); R(q, 'rgba(190,180,230,0.5)', f > 0 ? x + 2 : x - 7, y - 1, 5, 1);
        // the shine runs along them, one after another, the way he went
        const z = (t * 2.2 - i * 0.16) % 2.4, n = Math.floor(z * 14); if (z >= 0 && n < 12) R(q, NobMetal.oil(i + t * 2), f > 0 ? x - 5 + n : x + 5 - n, y, 2, 1); });
    },
    nePotion(q, e, _, dt) {
      const G = e.G; if (live() !== G && !View.F.nobDone) { e.life = 0; return; } const s = View.F.t - G.t0, v = View.of(nobOf(View.F)), R = NobMetal.R; if (s < G.A + 2.5 || !v.p) return; const P = { x: G.S.x + G.d * 17, y: G.S.y + 1 }, h = hand(v), z = U(s, G.pot - 0.04, G.pot + 0.02), x = Math.round(lerp(h.x, P.x, z)) - 3, y = Math.round(lerp(h.y + 4, P.y, z)) - 11;
      R(q, '#1a0c14', x + 1, y - 1, 5, 13); R(q, '#1a0c14', x - 1, y + 4, 9, 7); R(q, '#b08a5a', x + 2, y, 3, 2); R(q, '#ffd8dc', x + 2, y + 2, 3, 3); R(q, '#c83a52', x, y + 5, 7, 5); R(q, '#ff9aa8', x + 1, y + 5, 2, 3); R(q, '#ffffff', x + 1, y + 5, 1, 2); R(q, '#8a2238', x, y + 9, 7, 1); const g = s - G.pot - 0.15; if (g > 0 && g < 0.35) { const r = Math.round(6 * Math.sin(g / 0.35 * Math.PI)); R(q, '#ffffff', x + 2 - r, y + 5, r * 2 + 1, 1); R(q, '#ffffff', x + 2, y + 5 - r, 1, r * 2 + 1); }
    },
  });

  // ------------------------------------------------ what he says: W, in pieces [text, colour], a letter at a time
  function say(g, v, s, a, b, W, up) { const q = s - a, n = Math.floor(q / 0.06), o = 1 - U(s, b, b + 0.3); if (q < 0 || o <= 0) return; const p = View.toUI(v.x, v.y - up), F0 = { font: 'M' }, tot = W.reduce((m, w) => m + (w[0] ? uiTextW(w[0], F0) : w[1]), 0); let x = Math.round(p.x - tot / 2), left = n; g.save(); g.globalAlpha = o; for (const [T0, c] of W) { if (left <= 0) break; if (!T0) { x += c; left--; continue; } uiText(T0.slice(0, left), x, p.y, { font: 'M', n: 1, color: c, edge: 'line' }); x += uiTextW(T0, F0); left -= T0.length; } g.restore(); }
  function draw(t) { const G = live(); if (!G || G.t0 == null) return; const s = t - G.t0, v = View.of(nobOf(View.F)); if (!v) return; if (G.fin === 'won') say(UI.g, v, s, T.say, T.up - 0.35, [['...Oh, that was', '#f4f2f6'], [null, 6], ['good', '#ffc062'], ['.', '#f4f2f6']], 34); else say(UI.g, v, s, G.A + 0.85, G.A + 3.1, [['Nearly. Eat something.', '#f4f2f6']], 46); }

  if (typeof View !== 'undefined') {
    const fu = fightUpdate; fightUpdate = function (F) { const r = fu(F); if (!F.over || F.nobFake || F.nobDone || View.F !== F) return r; const u = nobOf(F); if (!u || F.over === 'won' && !KITS[u.kind].four) return r; F.nobFake = { fin: F.over, at: F.t, t0: null, show: step }; return r; };
    const s0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) {
      // (the swords stay with him until he starts to go over, wherever he was when it happened; then they let go of him)
      const W = v.nw, dn = W && v.u.down && him(v), q = dn ? t - dropAt(v) : -1, B0 = W && W.B; if (dn && q < 0) { W.B = null; W.Bt = null; W.D = null; }
      // (and when you have lost, they go up over his head while he is down there with whoever it is, out of the way)
      const G = live(), up = W && W.P && him(v) && G && G.fin === 'lost' && G.t0 != null ? 1 : 0; if (up && G.Ly) W.P.forEach((L, i) => { L.y = G.Ly[i]; });
      s0.call(this, v, p, t, a); body(v, p, t); if (dn && q >= 0) drop(v, W, q, B0);
      // (which way he looks was settled before any of these scenes said how he stands: the third heal, the endings, and walking off bored)
      if (him(v) && (G || View.F.nobFake && View.F.nobFake.three || View.F.nobBored) && p.fl != null) v.flip = p.fl > 0.5;
      if (up) { const s = t - G.t0, k = smooth(U(s, G.A - 0.7, G.A + 0.3)) * (1 - smooth(U(s, G.B + 0.1, G.B + 1.3))); G.Ly = W.P.map(L => L.y); W.P.forEach(L => { L.y -= 66 * k; }); W.Bt = null; }
    };
    const p0 = View.poseOf; View.poseOf = function (v) { const R = p0.apply(this, arguments); return live() && v.u.side === 'hero' ? takes(v, R, View.F.t) : R; };
    const k0 = ART.nobody.blurK; ART.nobody.blurK = function () { const z = k0 ? k0.apply(this, arguments) : 1; return live() ? Math.min(z, 0.45) : z; };
    const c0 = View.camTarget; View.camTarget = function (t) {
      const G = live(), c = c0.call(this, t); if (!G || Settings.motion === 'reduced') return c; const v = View.of(nobOf(View.F)); if (!v) return c; const s = G.t0 == null ? -1 : t - G.t0, d = G.d || View.dirOf(v.u); if (s < 0) return G.fin === 'won' ? { x: v.x - d * 8, y: v.u.y - 26, z: 1.7 } : c;
      if (G.fin === 'lost') { const h = G.who; return s < LD.go ? c : { x: h.x - d * 14, y: h.y - 30, z: s < G.A ? 1.8 : 2.2 }; }
      if (s < T.up) return { x: v.x - d * 12, y: v.y - 18, z: 2.5 }; if (s < T.go) return { x: v.x + d * 6, y: v.y - 30, z: 2.1 }; if (s < G.A) return { x: lerp(v.x, G.who.x, 0.45), y: v.y - 34, z: 1.8 }; const m = { x: (G.S.x + G.who.x) / 2, y: G.S.y - 30 }; if (s < G.B + 0.3) return { ...m, z: 2.3 }; if (s < G.pan) return { x: m.x - d * 18, y: m.y - 4, z: 1.75 };
      const k = smooth(U(s, G.pan, G.pan + 1.7)); return { x: lerp(m.x - d * 18, G.stop - d * 4, k), y: lerp(m.y - 4, v.u.y - 14, k), z: lerp(1.75, 2.35, k) };
    };
    const hook = () => { if (View.posHook && View.posHook.ne) return; const h0 = View.posHook, h = function (v, t) { return (live() ? where(v, t) : null) || (h0 ? h0.call(this, v, t) : null); }; if (h0) for (const k in h0) h[k] = h0[k]; h.ne = true; View.posHook = h; };
    const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { setTimeout(hook, 0); if (typeof gamePress === 'function') { const g0 = gamePress; gamePress = function (key) { const G = App.F && App.F.nobFake; if (G && G.fin) { if (key === 'act') G.skip = true; return; } return g0.apply(this, arguments); }; } if (typeof Music !== 'undefined') { const m0 = Music.pick; Music.pick = function () { const G = App.screen === 'fight' && App.F && App.F.nobFake; return G && G.fin === 'won' ? null : m0.call(this); }; } });
    const d0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = d0.apply(this, arguments); draw(View.F.t); return r; };
  }
  Object.assign(SOUNDS, {
    neBreath(S, t) { S.swish(t, { dur: 0.42, f0: 500, fp: 1300, f1: 800, q: 0.9, gain: 0.05, peak: 0.6 }); S.swish(t + 0.46, { dur: 0.5, f0: 900, fp: 700, f1: 260, q: 0.8, gain: 0.07, peak: 0.2 }); },
    neShed(S, t) { S.swish(t, { dur: 0.9, f0: 500, fp: 3000, f1: 700, q: 0.5, gain: 0.3, peak: 0.2 }); for (let i = 0; i < 12; i++) S.burst(t + 0.03 + 0.05 * i, { dur: 0.03, f: 2600 + 300 * ((i * 5) % 7), q: 2, gain: 0.05 }); },
    neOw(S, t) { S.swish(t, { dur: 0.16, f0: 2600, fp: 3800, f1: 3000, q: 1.6, gain: 0.1, peak: 0.3 }); S.thump(t, { f0: 90, f1: 50, dur: 0.14, gain: 0.3 }); },
    neSink(S, t) { for (let i = 0; i < 3; i++) { S.tone(t + 0.1 * i, 0.4, { type: 'sine', f0: 420 - 60 * i, f1: 130, gain: 0.08, attack: 0.01 }); S.burst(t + 0.1 * i + 0.3, { dur: 0.1, f: 600, f1: 200, type: 'lowpass', gain: 0.2 }); } S.swish(t + 0.45, { dur: 0.55, f0: 200, fp: 900, f1: 500, q: 1.2, gain: 0.16, peak: 0.8 }); },
    neUp(S, t) { S.tone(t, 0.3, { type: 'sine', f0: 140, f1: 520, gain: 0.1, attack: 0.01 }); S.burst(t + 0.28, { dur: 0.05, f: 900, f1: 320, type: 'lowpass', gain: 0.32 }); S.tone(t + 0.28, 0.7, { type: 'triangle', f0: 1180, f1: 1172, gain: 0.05, attack: 0.002 }); },
    neTake(S, t) { S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.35 }); for (const [i, f] of [587.3, 880, 1174.7, 1760].entries()) S.tone(t + 0.1 + 0.03 * i, 2.4, { type: i < 2 ? 'triangle' : 'sine', f0: f, f1: f * 1.002, gain: 0.055, attack: 0.004 }); S.thump(t + 0.1, { f0: 110, f1: 44, dur: 0.5, gain: 0.45 }); },
    nePot(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 2100, f1: 2060, gain: 0.08, attack: 0.001 }); S.burst(t, { dur: 0.03, f: 1500, q: 2, gain: 0.14 }); },
  });
  return { T, step, live };
})();
