'use strict';
// (2026-12-23) Simon's finishers with six Marks (the Sixth Mark upgrade). The user: "sixth mark should enhance/make the
// animations cooler if casting at 6 perfect marks, and a little bit cooler at 6 normal marks/6 mixed marks."
//   - six Marks, any mix: as he gathers, the six come off it and hang round it as the corners of a star, joined by lines of
//     light, each in its own colour (gold or violet); on the cut they snap in and burst as a six-pointed star, a point a Mark.
//   - all six golden: the star holds, and six golden Simons cut through it one after another, from six sides, a bell higher
//     each time; on the last the whole star goes up in gold, with gold petals coming down.
// It lies over each finisher's own effects and changes no number and no key: the engine only holds his last pose a little
// longer for it (SIX_HOLD, js/engine.js). Loaded after followfx.js.
if (typeof document !== 'undefined') (function sixFx() {
  const VIO = PFX.duelist, GOLD = GOLD_TONES, DP = DUEL_POSES, tone = (e, i) => (i < e.gold ? GOLD : VIO);
  const CUTS = 0.05, STEP = 0.085, LAST = CUTS + STEP * 6 + 0.04;          // the golden cuts: the first, the time between, and the star's end
  // where corner i of the star is, turned by rot
  const corner = (e, i, R, rot) => { const a = -Math.PI / 2 + i / 6 * TAU + rot; return [e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.9]; };
  const dia = (q, x, y, r, T) => { x = Math.round(x); y = Math.round(y); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.abs(i) + Math.abs(j); if (d <= r) fxPx(q, x + i, y + j, d === r ? T[2] : d < r - 1 && i + j <= 0 ? T[4] : T[3]); } };
  Object.assign(FX_KINDS, {
    // the six Marks round it, joined up; e.shut: seconds in, when they snap in
    sixSeal(q, e, u, dt) {
      const inn = clamp((dt - e.shut) / 0.07, 0, 1); if (inn >= 1) return;
      const open = easeOut(clamp(dt / 0.22, 0, 1)), R = e.R * open * (1 - inn * inn), rot = dt * 0.35, P = [0, 1, 2, 3, 4, 5].map(i => corner(e, i, R, rot));
      const line = (a, b, Ta, Tb, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L), run = clamp((dt - 0.12) / 0.16, 0, 1); for (let s = 0; s <= n * run; s++) { const k = s / n, T = k < 0.5 ? Ta : Tb; if ((s + Math.floor(dt * 40)) % 9 < w) fxPx(q, Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), (s + Math.floor(dt * 40)) % 9 === 0 ? T[4] : T[2]); } };
      for (let i = 0; i < 6; i++) { line(P[i], P[(i + 2) % 6], tone(e, i), tone(e, (i + 2) % 6), 7); line(P[i], P[(i + 1) % 6], tone(e, i), tone(e, (i + 1) % 6), 3); }
      P.forEach((p, i) => dia(q, p[0], p[1], 4, tone(e, i)));
    },
    // the burst: a point of cut glass for each Mark, small ones between
    sixStar(q, e, u, dt) {
      const g = bxPop(dt, 0.08), fade = bxFade(u, 0.45);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i + 0.5) / 6 * TAU; bxShard(q, e.x + Math.cos(a) * 5, e.y + Math.sin(a) * 5, a, e.R * 0.5 * g, 3.4 * e.k, e.gold > 3 ? GOLD : VIO, fade, 11 + i); }
      for (let i = 0; i < 6; i++) { const T = tone(e, i), a = -Math.PI / 2 + i / 6 * TAU; bxShard(q, e.x + Math.cos(a) * 3, e.y + Math.sin(a) * 3, a, e.R * (T === GOLD ? 1.08 : 1) * g, 6 * e.k, T, fade, 21 + i); }
    },
    // the line a golden copy leaves as it goes through
    sixLine(q, e, u, dt) {
      const k = clamp(dt / 0.09, 0, 1), k0 = clamp((u - 0.35) / 0.6, 0, 1), P = s => [lerp(e.x0, e.x1, s), lerp(e.y0, e.y1, s)], a = P(k0 * 0.9), b = P(k), m = P((k0 * 0.9 + k) / 2);
      bxStroke(q, [[a[0], a[1], 0.4], [m[0], m[1], 2.6 * (1 - u * 0.6)], [b[0], b[1], 0.5]], GOLD, bxFade(u, 0.6), e.seed);
    },
    // gold petals coming down, turning as they fall
    sixPetals(q, e, u, dt) {
      for (let i = 0; i < 22; i++) {
        const h = n => hash2(i, n, 7), dl = h(1) * 0.25; if (dt < dl) continue;
        const s = dt - dl, x = Math.round(e.x + (h(2) - 0.5) * e.w * (0.4 + 0.6 * easeOut(clamp(s / 0.4, 0, 1))) + Math.sin(s * 5 + i) * 4), y = Math.round(Math.min(e.floorY - h(5) * 6, e.y - 34 * h(3) * easeOut(clamp(s / 0.25, 0, 1)) + 46 * s * (0.6 + 0.5 * h(4)))), f = Math.floor(s * 9 + i) % 4;
        if (u > 0.75 && hash2(i, Math.floor(dt * 20), 3) < (u - 0.75) * 4) continue;
        for (const [dx, dy, c] of f === 0 ? [[0, 0, 4], [1, 0, 3], [0, 1, 3], [1, 1, 2]] : f === 1 ? [[0, 0, 3], [1, 0, 4], [2, 0, 2]] : f === 2 ? [[0, 0, 3], [0, 1, 2]] : [[0, 0, 4], [-1, 1, 3], [1, 1, 2]]) fxPx(q, x + dx, y + dy, GOLD[c]);
      }
    },
  });

  // the six golden cuts: the pose, which way he faces, and from where to where (in the star's size, from its middle)
  const P0 = (n, o) => castPose(Object.assign({}, DP[n], { adv: 0, bk: 0, air: 0, fl: 0 }, o));
  const GO = [
    { p: P0('coup'), x: [-1.15, 1], y: [0.1, 0.1] },
    { p: P0('fxLo'), flip: true, x: [1, -0.9], y: [-0.85, 0.35] },
    { p: P0('fxRise'), x: [-0.9, 0.85], y: [0.4, -0.8] },
    { p: P0('coup'), flip: true, x: [1.15, -1], y: [-0.1, -0.1] },
    { p: P0('fxLo'), x: [-1, 0.9], y: [-0.85, 0.35] },
    { p: P0('fuDv'), x: [0, 0], y: [-1.5, 0.12] },
  ];
  const SixFx = {
    copies: [],
    // the wind-up: the star forms round it (from the finisher's set piece, so its cut is known: b)
    set(V, a, b, n, gold) {
      const tg = a.target, av = V.of(tg), k = clamp((av.art.tall || 50) / 56, 0.9, 1.5), hit = b.L + (b.def.pop || 0.02), t0 = b.L - DUEL_SLOW.hit + 0.08, all = gold >= SIX_MARKS;
      const S = a.sixS = { x: tg.x, y: V.hitY(av, av.art.hitY || 25), R: 46 * k, k, gold, all, hit };
      Fx.kind('sixSeal', { x: S.x, y: S.y, R: S.R, gold, shut: hit + (all ? LAST - 0.06 : 0) - t0, t0, life: hit + (all ? LAST : 0) + 0.02 - t0 });
      const sl = V.slowmo;          // (the camera stays in for it; hx: where a held shot looks, between him and it)
      if (sl) { sl.hold = Math.max(sl.hold || 0, hit - b.L + (all ? LAST + 0.35 : 0.25)); if (sl.hx == null) sl.hx = S.x - V.dirOf(a.actor) * 14; }
      this.burst(V, a, S);
    },
    burst(V, a, S) {
      const tg = a.target, now = V.F.t, d = T => Math.max(0, T - now), dir = V.dirOf(a.actor), end = S.hit + (S.all ? LAST : 0), av = V.of(tg);
      if (S.all) {
        for (let i = 0; i < 6; i++) {
          const G = GO[i], T0 = S.hit + CUTS + i * STEP, X = j => S.x + dir * G.x[j] * S.R * 1.15, Y = j => S.y + G.y[j] * S.R * 1.05;
          this.copies.push({ v: V.of(a.actor), G, dir, x0: X(0), x1: X(1), y0: Y(0), y1: Y(1), t0: T0 - 0.05, st: {} });
          Fx.kind('sixLine', { x0: lerp(X(0), S.x, -0.15), y0: Y(0), x1: lerp(X(1), S.x, -0.25), y1: Y(1), seed: 31 + i, t0: T0 - 0.02, life: 0.36 });
          Fx.sparks({ x: S.x, y: S.y, dx: dir * Math.sign(G.x[1] - G.x[0] || 1) * 0.8, dy: (G.y[1] - G.y[0]) * 0.6 - 0.1, n: 7, speed: 190, t0: T0, tones: ['#ffffff', GOLD[3], GOLD[2]] });
          V.lights.push({ x: S.x, y: S.y, r: 34, col: [255, 214, 130], a: 0.22, t0: T0, life: 0.08 });
          Sfx.play(i % 2 ? 'windB' : 'windA', d(T0 - 0.05)); Sfx.play('bellHit', d(T0), i);
        }
        HeroFx.flashes.push({ t0: end, life: 0.04, col: '#ffffff', a: 0.18 }, { t0: end + 0.04, life: 0.45, col: '#ffd27a', a: 0.14 });
        Fx.ring({ x: S.x, y: tg.y, t0: end, r0: 8, r1: 120, life: 0.55, ry: 0.28, tones: [GOLD[4], GOLD[3], GOLD[2]] });
        Fx.kind('sixPetals', { x: S.x, y: S.y, w: S.R * 3.4, floorY: tg.y + 2, t0: end + 0.02, life: 1.5 });
        V.punch = { t0: end, amp: 0.1, x: S.x, y: S.y }; V.shake = { t0: end, amp: 6, dir: 0, down: true, len: 0.4 };
        if (av) av.hit = { t0: end, amp: 9, dir, hold: 0.03, fl: 1 };
        V.num(tg, S.x, S.y - 6, '6 PERFECT MARKS', 'word', end + 0.06);
        Sfx.play('counter', d(end)); Sfx.play('crack', d(end)); for (const n of [2, 4, 6]) Sfx.play('bellHit', d(end) + 0.02, n);
      }
      Fx.kind('sixStar', { hitBehind: tg, x: S.x, y: S.y, R: S.R * (S.all ? 1.85 : 1.3), k: S.all ? 1.35 : 1, gold: S.gold, t0: end, life: S.all ? 0.95 : 0.7 });
      const G = S.gold > 3 ? GOLD : VIO;
      Fx.ring({ x: S.x, y: S.y, t0: end, r0: 4, r1: S.R * (S.all ? 1.7 : 1.25), life: 0.4, ry: 0.9, tones: [G[4], G[3], G[2]] });
      V.lights.push({ x: S.x, y: S.y, r: S.all ? 90 : 60, col: S.gold > 3 ? [255, 214, 130] : [180, 130, 255], a: 0.3, t0: end, life: 0.3 });
      if (!S.all) for (let i = 0; i < 3; i++) Sfx.play('bellHit', d(end) + i * 0.03, 1 + i * 2);
    },
    draw(V, g, t) {
      this.copies = this.copies.filter(c => t < c.t0 + 0.3);
      for (const c of this.copies) {
        const s = t - c.t0; if (s < 0) continue;
        if (!c.st.w) c.v.art.draw(c.G.p, c.st, { tint: { color: '#ffc860', a: 0.72 } });
        for (let j = 2; j >= 0; j--) {
          const k = clamp((s - j * 0.022) / 0.1, 0, 1), e = k * k * (3 - 2 * k), al = (s < 0.03 ? s / 0.03 : 1) * (s > 0.16 ? 1 - (s - 0.16) / 0.14 : 1) * (j ? 0.32 / j : 0.95);
          sprDraw(g, c.st, Math.round(lerp(c.x0, c.x1, e)), Math.round(lerp(c.y0, c.y1, e)) + 21, { flip: !!c.G.flip !== (c.dir < 0), alpha: al });
        }
      }
    },
  };
  window.SixFx = SixFx;

  const ss = PartyFx.spendSet, on = View.on, draw = View.draw, reset = View.reset;
  PartyFx.spendSet = function (V, a, b, t, dir) {
    const n = a.target.marks || 0, gold = Math.min(n, a.target.gold || 0), r = ss.call(this, V, a, b, t, dir);
    if (n >= SIX_MARKS) { try { SixFx.set(V, a, b, n, gold); } catch (err) { console.error(err); } }
    return r;
  };
  // (a finisher without a string of keys, Last Curtain: the star bursts as it lands)
  View.on = function (e) {
    const r = on.call(this, e), a = e.act;
    if (e.type === 'land' && a && a.spent && a.spent.n >= SIX_MARKS && !a.sixS && !a.move.pair && (e.reaped || e.bled || e.exposed)) {
      try { const av = this.of(a.target), k = clamp((av.art.tall || 50) / 56, 0.9, 1.5), g = Math.min(6, a.spent.gold || 0); SixFx.burst(this, a, a.sixS = { x: a.target.x, y: this.hitY(av, av.art.hitY || 25), R: 46 * k, k, gold: g, all: g >= SIX_MARKS, hit: e.t + 0.02 }); } catch (err) { console.error(err); }
    }
    return r;
  };
  View.draw = function (g, t) { const r = draw.call(this, g, t); try { SixFx.draw(this, g, t); } catch (err) { console.error(err); } return r; };
  View.reset = function (F) { SixFx.copies = []; return reset.call(this, F); };
})();
