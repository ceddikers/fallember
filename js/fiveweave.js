'use strict';
// (2026-12-23) Spiral Weave with all five Echoes, one of each element (only with the Fifth Echo upgrade; the user: "yes 5
// elemental"). The knot of it bursts as always; then the five come up out of the floor round the enemy one after another, a
// note higher each time: ice, lightning, water, rock, a whirl of wind. Then they all shut on it at once and break open as a
// five-pointed star, a point of each colour. It changes no number: the engine only holds her last pose a little longer for it
// (FIVE_HOLD, js/engine.js). Loaded after sixfx.js.
if (typeof document !== 'undefined') (function fiveWeave() {
  const FIRST = 0.1, STEP = 0.085, SHUT = FIRST + STEP * 5 + 0.03, STAR = SHUT + 0.09;
  const col = i => MFX[MFX_ELS[i]], angle = i => -Math.PI / 2 + i / 5 * TAU;
  Object.assign(FX_KINDS, {
    // the five drawn in: a stroke of each from where it stood to the middle of the enemy
    fiveShut(q, e, u, dt) {
      const k = easeIn(clamp(dt / 0.09, 0, 1)), k0 = clamp((dt - 0.045) / 0.08, 0, 1);
      e.P.forEach((p, i) => { const L = []; for (let j = 0; j <= 8; j++) { const s = lerp(k0, k, j / 8), b = Math.sin(Math.PI * s) * 16 * (p.x < e.x ? 1 : -1); L.push([lerp(p.x, e.x, s) + b * 0.4, lerp(p.y - 16, e.y, s) - Math.abs(b), 0.4 + 3.2 * j / 8]); } if (k > k0) bxStroke(q, L, col(i), 0, i); });
    },
    // the star: a long point of each element and a short white one between, turning a little as it opens
    fiveStar(q, e, u, dt) {
      const g = bxPop(dt, 0.09), fade = bxFade(u, 0.5), turn = 0.35 * (1 - easeOut(clamp(dt / 0.4, 0, 1)));
      for (let i = 0; i < 5; i++) { const a = angle(i + 0.5) - turn; bxShard(q, e.x + Math.cos(a) * 5, e.y + Math.sin(a) * 5, a, e.R * 0.5 * g, 3.6, MFX.light, fade, 11 + i); }
      for (let i = 0; i < 5; i++) { const a = angle(i) - turn; bxShard(q, e.x + Math.cos(a) * 3, e.y + Math.sin(a) * 3, a, e.R * g, 7.5, col(i), fade, 21 + i); }
      // a bit of each thrown on past its point
      const f = Math.floor(dt * 24); if (u < 0.85) for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) { const a = angle(i) + j * 0.3, r = e.R * (0.7 + 0.75 * easeOut(clamp(dt / 0.5, 0, 1))) * (1 - Math.abs(j) * 0.18); mfxBit(q, MFX_ELS[i], e.x + Math.cos(a) * r, e.y + Math.sin(a) * r + dt * dt * 60, a + dt * 4, 1.7 * (1 - u * 0.6), i * 7 + j + 3, f); }
    },
  });
  const five = a => a.echoes && MFX_ELS.every(el => a.echoes.includes(el));
  const FiveWeave = {
    land(V, e) {
      const u = e.act.target, v = V.of(u); if (!v) return; const T = e.t, x = u.x, y = u.y, c = SigFx.body(V, u), d = t => Math.max(0, t - V.F.t), H = clamp(v.art.tall || 50, 40, 90), W = clamp((v.art.hitX || 8) + 34, 36, 54);
      const P = [0, 1, 2, 3, 4].map(i => { const a = angle(i) + 0.3; return { x: x + Math.cos(a) * W, y: y + Math.sin(a) * W * 0.36, back: Math.sin(a) < 0.1 }; });
      P.forEach((p, i) => {
        const t0 = T + FIRST + STEP * i, hb = p.back ? { hitBehind: u } : {}, el = MFX_ELS[i], F = (k, o) => Fx.kind(k, Object.assign({ x: p.x, y: p.y, t0, seed: 31 + i }, hb, o));
        if (el === 'frost') { F('shards', { n: 12, life: 0.5, speed: 190, spread: 1.2, ang: -90, cols: [0, 1, 2, 3, 4, 4].map(j => MFX.frost[j]) }); F('frostBloom', { n: 9, r: 17, life: 0.9 }); F('fuSpear', { h: H * 0.8, T: MFX.frost, life: 0.55 }); }
        else if (el === 'storm') { F('stormBurst', { k: 0.9, life: 0.5 }); F('stormCrawl', { r: 22, k: 0.5, life: 0.8 }); }
        else if (el === 'water') F('waterSpout', { h: H * 0.9, w: 7, life: 0.6 });
        else if (el === 'earth') { F('earthSpikes', { r: 13, h: H * 0.7, n: 6, life: 0.7 }); F('earthDust', { n: 8, w: 24, s: 1.2, life: 0.8 }); }
        else F('tornado', { h: H * 0.95, n: 7, s: 0.6, life: 0.6 });
        const l = MFX_LIT[el] || MFX_LIT.wisp; V.lights.push({ x: p.x, y: p.y - 16, r: 44, col: l, a: 0.4, t0, life: 0.2 }); V.lights.push({ x: c.x, y: c.y, r: 60, col: l, a: 0.3, t0: T + STAR + i * 0.05, life: 0.2 });
        Sfx.play('mgStrand', d(t0), i); Fx.ring({ x: p.x, y: p.y, t0, r0: 3, r1: 18, life: 0.24, ry: 0.32, tones: [col(i)[4], col(i)[3], col(i)[2]] });
        Fx.ring({ x: c.x, y: c.y, t0: T + STAR + i * 0.035, r0: 8, r1: 92 - i * 9, life: 0.42, ry: 0.8, tones: [col(i)[4], col(i)[3], col(i)[2]] });
      });
      Fx.kind('fiveShut', { x: c.x, y: c.y, P, t0: T + SHUT, life: 0.14 });
      Fx.kind('fiveStar', { x: c.x, y: c.y, R: 78, t0: T + STAR, life: 0.95 });
      Sfx.play('mgKnot', d(T + STAR), 1); Sfx.play('crack', d(T + STAR)); Sfx.play('counter', d(T + STAR));
      setLater(V, T + STAR, () => { V.shake = { t0: T + STAR, amp: 7, len: 0.4 }; V.punch = { t0: T + STAR, amp: 0.08, x: c.x, y: c.y }; v.hit = { t0: T + STAR, amp: 6, dir: V.dirOf(e.act.actor), hold: 0.04, fl: 0.8 }; });
    },
  };
  // a spear of ice out of the floor
  FX_KINDS.fuSpear = function (q, e, u, dt) { const g = bxPop(dt, 0.07), fade = bxFade(u, 0.5); for (const [dx, k, w] of [[-7, 0.6, 3.4], [7, 0.7, 3.4], [0, 1, 5]]) bxShard(q, e.x + dx, e.y + 1, -Math.PI / 2 + dx * 0.03, e.h * k * g, w, e.T, fade, 7 + dx); };
  // what must wait for its moment on the fight's clock (the shake and the flinch: a later one would put an earlier one out)
  let L = []; const setLater = (V, t, go) => L.push({ t, go }), up = View.update, reset = View.reset, knot = MageFx.knotLands, safe = f => { try { return f(); } catch (err) { console.error(err); return undefined; } };
  View.update = function (t) { const r = up.call(this, t); const now = L.filter(p => t >= p.t); if (now.length) { L = L.filter(p => t < p.t); for (const p of now) safe(p.go); } return r; };
  View.reset = function (F) { L = []; return reset.call(this, F); };
  MageFx.knotLands = function (V, e) { const r = knot.call(this, V, e); if ((e.grade === 'clean' || e.grade === 'good') && five(e.act)) safe(() => FiveWeave.land(V, e)); return r; };
  window.FiveWeave = FiveWeave;
})();
