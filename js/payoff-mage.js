'use strict';
// (plan 58) Sophie's moment when every key of a spell is clean: Payoff.on.mage (js/payoff.js). A good key builds the same
// piece of a spell as a clean one (magefx.js, mfxBuilt), so an all-clean spell used to look just like an all-good one.
// Now it overcharges: as the spell lands, one sign for each of her keys stands round whoever it landed on, in her
// element's colours, they all flare at once and fold into them with a burst, her book flashes, and a short rising chord
// on her glass bell plays. Nothing here changes a number.
if (typeof document !== 'undefined') (function payoffMage() {
  const PI = Math.PI;
  const px = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };

  Payoff.on.mage = function (V, e) {
    const a = e.act, m = a.move, el = m.el || m.echo || 'wisp', T = mfxTones(el), u = a.target, t = e.t + 0.3;          // (after the spell's own impact: a second beat, not lost in its flash)
    const n = Math.max(2, fightPresses(a).length), av = V.of(u), cy = u.y - Math.round((av.art.hitY || 25) * 0.9);
    Fx.kind('payOver', { x: u.x, y: cy, n, T, seed: (V.F.n || 1) * 3 + n, t0: t, life: 0.7 });
    V.lights.push({ x: u.x, y: cy, r: 46, col: MFX_LIT[el] || MFX_LIT.wisp, a: 0.22, t0: t + 0.26, life: 0.3 });
    // her book: a flash off it as it goes
    const hv = V.of(a.actor), at = V.bladeAt(hv);
    Fx.kind('payBook', { x: at.x, y: at.y - 4, T, t0: t + 0.24, life: 0.36 });
    V.lights.push({ follow: hv, r: 30, col: MFX_LIT[el] || MFX_LIT.wisp, a: 0.24, t0: t + 0.24, life: 0.24 });
    Sfx.play('payChord', 0.3);
  };

  Object.assign(SOUNDS, {
    // her glass bell, three notes up a chord and the top one held
    payChord(S, t) {
      [1047, 1319, 1568, 2093].forEach((f, i) => S.ring(t + i * 0.055, { f, dur: i === 3 ? 1.1 : 0.5, gain: i === 3 ? 0.06 : 0.045, parts: [1, 2.01, 3.01], vary: 0.003, air: 0.6 }));
      S.noise(t + 0.17, 0.5, { filter: 'highpass', f0: 5000, f1: 8000, gain: 0.012, attack: 0.08 });
    },
  });

  Object.assign(FX_KINDS, {
    // the overcharge: the signs stand in a ring, flare together, fold in, and a burst of her element where they meet
    payOver(q, e, u, dt) {
      const C = e.T, R0 = 40, show = Math.min(1, dt / 0.08), fold = smooth(clamp((dt - 0.16) / 0.12, 0, 1)), R = R0 * (1 - fold);
      if (dt < 0.3) for (let i = 0; i < e.n; i++) {
        const an = -PI / 2 + (i / e.n) * PI * 2 + dt * 2.4, x = e.x + Math.cos(an) * R, y = e.y + Math.sin(an) * R * 0.75;
        const s = dt > 0.1 && dt < 0.16 ? 6 : 5, col = dt > 0.1 && dt < 0.16 ? '#ffffff' : C[3];
        if (show < 1 && bayer(Math.round(x), Math.round(y)) > show) continue;
        for (let j = -s; j <= s; j++) { const k = s - Math.abs(j); px(q, x + j, y - k, col); px(q, x + j, y + k, col); }
        px(q, x, y, C[4]); px(q, x - 1, y, C[2]); px(q, x + 1, y, C[2]);
        // a thin line back to the middle while they hold
        if (dt > 0.08 && dt < 0.2) for (let f = 0.2; f < 0.9; f += 0.08) px(q, lerp(x, e.x, f), lerp(y, e.y, f), C[2]);
      }
      if (dt >= 0.27) {
        const k = (dt - 0.27) / (e.life - 0.27), L = 10 + 36 * easeOut(Math.min(1, k * 3)), fade = smooth((k - 0.25) / 0.75);
        for (let i = 0; i < 8; i++) {
          const an = i * PI / 4 + PI / 8, Li = L * (i % 2 ? 0.6 : 1);
          for (let d = 1; d <= Li; d++) {
            const x = e.x + Math.cos(an) * d, y = e.y + Math.sin(an) * d * 0.8;
            if (fade > 0 && bayer(Math.round(x), Math.round(y)) < fade + d / Li * 0.4) continue;
            px(q, x, y, d < 4 ? '#ffffff' : d < Li * 0.5 ? C[4] : C[3]);
          }
        }
        const rr = 6 + 40 * easeOut(Math.min(1, k * 1.4));
        if (k < 0.7) for (let an = 0; an < PI * 2; an += 0.06) { const x = e.x + Math.cos(an) * rr, y = e.y + Math.sin(an) * rr * 0.75; if (bayer(Math.round(x), Math.round(y)) > k * 1.3) px(q, x, y, k < 0.25 ? C[4] : C[3]); }
        if (k < 0.3) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) px(q, e.x + dx, e.y + dy, '#ffffff');
      }
    },
    // her book: a cross of light off it, the long arm up
    payBook(q, e, u) {
      const C = e.T, L = Math.round(12 * (1 - smooth(u))) + 2, x = Math.round(e.x), y = Math.round(e.y);
      for (let d = 1; d <= L; d++) { const c = d < 3 ? '#ffffff' : C[3]; px(q, x, y - d, c); if (d <= L * 0.5) { px(q, x - d, y, c); px(q, x + d, y, c); px(q, x, y + d, c); } }
      px(q, x, y, '#ffffff');
    },
  });
})();
