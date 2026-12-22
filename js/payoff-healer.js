'use strict';
// (plan 58) the healer's moment when every press of a move is clean: Payoff.on.healer (js/payoff.js)
// Celestia, every song: "the bell rings out in a full chord, and a soft column of light comes down on whoever the song
// was for" (docs/plan/58-clean-payoffs.md). Her songs are calm, so no slow motion: as the song's last blow lands her bell
// rolls up through the song's own notes at once, and a narrow shaft of light drops from above the top of the screen to
// the feet of each one it was for, gold-white on the party, her amber on an enemy, on her own head for the songs that
// are for no one (Lullaby, Sanctuary). Nothing here changes a number.
if (typeof document !== 'undefined') (function payoffHealer() {
  // the shaft on the party: paler than her own colours, nearly white (dark to light, as PFX)
  const ALLY = ['#4a3612', '#b89048', '#ffe4a0', '#fff8e2', '#ffffff'];
  const APPEAR = 0.12, HOLD = 0.4, FADE = 0.5, GAP = 0.05;          // (seconds: dropping in, standing, going from the top down; and between one shaft and the next)

  // who the song was for: those it healed, blessed or raised; its one target; every enemy for a song over all of them;
  // and her, for a song that strikes no one
  function whoFor(V, e) {
    const a = e.act, m = a.move, d = e.blow.def, F = V.F;
    if (d.calm) return [a.actor];
    if (m.ally) {
      if (e.raised && e.raised.length) return e.raised.map(h => h.unit);
      if (e.heals && e.heals.length) return e.heals.map(h => h.unit);
      if (e.blessed) return [e.blessed.unit];
      return m.party ? F.living('hero') : [a.target];
    }
    if (m.all) { const L = F.living('enemy'); return L.length ? L : [a.target]; }
    return [a.target];
  }

  // The chord: the distinct notes of the call she just played, low to high, rolled up quickly so it sits on the song's
  // own key (it can't clash with the last note, it is made of them). Three notes get the root again, an octave up, or an
  // octave down if the song is already high. The top note has the glockenspiel's sparkle, as a clean answer does.
  function chord(a) {
    let N = [...new Set((a.call || []).map(c => c.m))].sort((p, q) => p - q).slice(0, 4);
    if (!N.length) N = [74, 78, 81, 86];
    if (N.length < 4) N = N[0] >= 84 ? [N[0] - 12, ...N] : [...N, N[0] + 12];
    return N;
  }
  function ring(a) {
    if (typeof Chimes === 'undefined' || !Sfx.ac || !Settings.sound) return;
    const N = chord(a), step = a.move === MOVES.lullaby ? 0.08 : 0.04;          // (Lullaby's slower: a hush, not a peal)
    // (Chimes.ring at full strength four times over was too much: the same bell through its own bus, a little softer)
    if (!Chimes.ok) { N.forEach((m, i) => Chimes.ring(m, i * step, i === N.length - 1)); return; }
    const P = Chimes.bus(), t0 = Sfx.ac.currentTime + 0.01;
    N.forEach((m, i) => {
      const t = t0 + i * step;
      Score.note(P, { inst: 'gmtubes', m, len: 8, v: 0.62, swell: 0, o: { release: 2.2 } }, t, 0.25, 1);
      if (i === N.length - 1) Score.note(P, { inst: 'glock', m: m + 12, len: 4, v: 0.4, swell: 0, o: {} }, t + 0.01, 0.25, 1);
    });
  }

  Payoff.on.healer = function (V, e) {
    const a = e.act, foe = !e.blow.def.calm && !a.move.ally, T = foe ? PFX.healer : ALLY, glow = foe ? KITS.healer.glow : [255, 236, 190];
    ring(a);
    whoFor(V, e).forEach((u, i) => {
      if (!u) return;
      const t0 = e.t + 0.02 + i * GAP, seed = (V.F.n || 1) * 11 + u.id * 5 + 1;
      // (behind the one it lands on, while they are still drawn: one who falls to it just has it over the floor)
      // (2026-12-22: not where the song has a shape of its own, js/boost.js: the shaft stood in front of it and hid it)
      if (!(typeof Boost !== 'undefined' && Boost.has(a.id))) Fx.kind('ceShaft', { x: Math.round(u.x), y: Math.round(u.y), T, hitBehind: u.down ? undefined : u, t0, life: APPEAR + HOLD + FADE, seed });
      Fx.kind('cePool', { x: Math.round(u.x), y: Math.round(u.y), T, t0: t0 + APPEAR * 0.7, life: APPEAR * 0.3 + HOLD + FADE + 0.08, seed });
      V.lights.push({ x: u.x, y: u.y - 24, r: 36, col: glow, a: 0.16, t0: t0 + APPEAR * 0.5, life: HOLD + FADE * 0.7 });
    });
  };

  // ---- the effects (new, hers alone). Whole pixels, the edges see-through by a dither, never a white screen
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(x, y, 1, 1); };
  FX_FLOOR.add('cePool');
  Object.assign(FX_KINDS, {
    // A shaft of light from above the top of the screen down to their feet: a thin white core, gold round it, its edges
    // dithered soft and a little wider toward the floor. It drops in (APPEAR), stands with a slow ripple running down
    // it and motes falling inside it (HOLD), then goes from the top down (FADE), the floor end last.
    ceShaft(q, e, u, dt) {
      const T = e.T, X = e.x, F = e.y, top = Math.min(F - 60, -6), H = F - top;          // (from just above the stage's top edge, so its going is seen from the first frame)
      const bot = lerp(top, F, smooth(Math.min(1, dt / APPEAR)));
      const cut = lerp(top - 30, F + 2, smooth(clamp((dt - APPEAR - HOLD) / FADE, 0, 1)));          // (above it, gone; the 30 rows under it thinning)
      const y0 = Math.max(top, Math.floor(cut)), y1 = Math.floor(bot);
      for (let y = y0; y <= y1; y++) {
        const f = (y - top) / H, s = 0.8 + 0.45 * f, fade = clamp(1 - (y - cut) / 30, 0, 1);
        const rip = Math.sin(y * 0.16 - dt * 16) > 0.78 ? 1 : 0;          // (a band of light running down it)
        const head = y1 - y < 5 && dt < APPEAR;          // (its leading end bright as it falls)
        const c = f > 0.9 ? 1 : 0, i = Math.round(1.6 * s) + rip, o = Math.round(3.4 * s), h = Math.round(5.2 * s);          // (2026-12-16: first drawn wider, under the glow it read as a white pillar and not a soft shaft)
        for (let dx = -h; dx <= h; dx++) {
          const x = X + dx, ad = Math.abs(dx);
          if (fade > 0 && bayer(x, y) < fade) continue;
          if (ad <= c || head && ad <= i) px(q, x, y, T[4]);
          else if (ad <= i) px(q, x, y, T[3]);
          else if (ad <= o) { if (bayer(x, y) < 0.5) px(q, x, y, T[2]); }
          else if (bayer(x + 1, y + 2) < 0.25 && hash2(x, y >> 1, e.seed) < 0.8) px(q, x, y, T[ad === h ? 1 : 2]);
        }
      }
      // motes drifting down inside it, swaying a pixel or two
      if (dt > APPEAR * 0.5) for (let k = 0; k < 8; k++) {
        const v = 40 + 36 * hash2(k, e.seed, 1), my = top + ((hash2(k, e.seed, 2) * H + v * dt) % H);
        if (my < cut + 8 || my > bot - 2) continue;
        const mx = Math.round(X + (hash2(k, e.seed, 3) - 0.5) * 6 + Math.sin(dt * 4 + k * 1.7) * 1.4), Y = Math.round(my);
        px(q, mx, Y, T[4]); px(q, mx, Y - 1, T[3]); if (k % 3 === 0) { px(q, mx - 1, Y, T[3]); px(q, mx + 1, Y, T[3]); }
      }
    },
    // ...and where it meets the floor, a small pool of light round their feet, spreading out as it lands and thinning
    // away from its rim once the shaft has gone
    cePool(q, e, u, dt) {
      const T = e.T, g = easeOut(Math.min(1, dt / 0.1)), out = smooth(clamp((u - 0.72) / 0.28, 0, 1));
      const rx = 7 + 11 * g, ry = 1.5 + 2.6 * g;
      for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const d = Math.hypot(x / rx, y / ry); if (d > 1) continue;
        const X = e.x + x, Y = e.y + y;
        if (out > 0 && bayer(X, Y) < out * (0.6 + 0.4 * d)) continue;
        if (d < 0.32) px(q, X, Y, T[4]);
        else if (d < 0.6) px(q, X, Y, T[3]);
        else if (d < 0.82) { if (bayer(X, Y) < 0.5) px(q, X, Y, T[2]); }
        else if (bayer(X + 2, Y + 1) < 0.25) px(q, X, Y, T[1]);
      }
    },
  });
})();
