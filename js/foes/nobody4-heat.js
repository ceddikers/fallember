'use strict';
// THE SECRET BOSS, FORM 4: HOW A RALLY HEATS UP (2026-12-23). Rules: nobody4f-moves.js; the count at the top left: nobody4-rally.js. Loads after nobody4-last.js.
// The longer it goes on: his swords go round faster (NobTurn.turns), the light goes off everything but the two of you, the road under him lets go of itself, streaks in his
// colours climb off it, and small gold ones off whoever is hitting harder for it. More of his swords go in with the last of every answer (n4Extra, used in nobody4-answer.js).
// N4_HEAT.h: how hot it is now, following the count: up at once, down in half a second
const N4_HEAT = { h: 0, t: 0, F: null };
const n4Extra = a => { const F = typeof View !== 'undefined' && View.F, n = F && F.rally ? F.rally.n : 0, k = a.nb.hot == null ? (a.nb.hot = n >= 6 ? 2 : n >= 3 ? 1 : 0) : a.nb.hot; return k; };
{
  const up0 = View.update; View.update = function (t) {
    const F = this.F, H = N4_HEAT; if (H.F !== F) { H.F = F; H.h = 0; H.t = t; } const dt = clamp(t - H.t, 0, 0.1), n = F && F.rally && !F.over && !F.nobLanded ? F.rally.n : 0; H.t = t; H.h += (n - H.h) * (1 - Math.exp(-dt * (n > H.h ? 9 : 5))); if (Math.abs(n - H.h) < 0.01) H.h = n; return up0.apply(this, arguments);
  };
  // (however it is asked, the count of turns only ever goes forward, so the swords never jump when the pace changes)
  const tu0 = NobTurn.turns, Z = { s: null, add: 0 }; NobTurn.turns = s => { const r = 0.17 * Math.min(8, N4_HEAT.h); if (Z.s == null || s < Z.s - 1) { Z.s = s; Z.add = 0; } if (s > Z.s) { Z.add += Math.min(0.1, s - Z.s) * r; Z.s = s; } return tu0(s) + Z.add - (Z.s - s) * r; };
  const mod = (a, b) => ((a % b) + b) % b, him = () => { const F = View.F, B = F && App.screen === 'fight' && F.rally ? nobOf(F) : null; return B && KITS[B.kind].four && !B.down ? B : null; };
  const df0 = Fx.drawFloor; Fx.drawFloor = function (q, t) {
    const h = N4_HEAT.h, B = h > 0.05 && him(); if (B) {
      const v = View.of(B), x = v ? v.x : B.x, y = (v ? v.y : B.y) + 1, m = View.F.act && View.F.act.move, off = m && (m.ult || m.pair || m.scene) ? 0 : 1, k = clamp(h / 8, 0, 1) * off; if (k > 0) {
        q.fillStyle = 'rgba(8,6,18,' + (0.3 * k).toFixed(3) + ')'; q.fillRect(-60, -60, AW + 120, AH + 120);
        // the road under him: what his swords drag round after them, one long tail for each, further out and longer as it goes on
        const R = 30 + 40 * k, u0 = B.wing != null ? t - B.wing : t, o = -NobTurn.turns(u0) * TAU; for (let i = 0; i < 3; i++) { const L = 0.7 + 1.1 * k, r1 = R * (1 - 0.13 * i), a0 = o + i * TAU / 3; for (let j = 0; j < L; j += 1.1 / r1) { const z = 1 - j / L, X = Math.round(x + Math.cos(a0 + j) * r1), Y = Math.round(y + 2 + Math.sin(a0 + j) * r1 * 0.3), w = 1 + Math.round(3 * z * k); if (hash2(Math.round(j * r1) >> 2, i, 9) > z * 1.5 + 0.1) continue; q.fillStyle = '#0a0914'; q.fillRect(X, Y, 2, w + 1); q.fillStyle = z > 0.82 ? '#ffffff' : z > 0.3 ? N4.oil(i + j * 1.5) : '#5c5684'; q.fillRect(X, Y, 2, 1); } }
        // stones off it, up and shaking
        for (let i = 0; i < Math.round(7 * k); i++) { const z = u => hash2(i, 67, u), X = x + (z(1) - 0.5) * 2 * (R + 16), Y = y - (5 + 26 * z(2)) * k - 2 * Math.sin(t * 3 + i * 2), s = 2 + Math.round(3 * z(3)), sh = Math.round(Math.sin(t * 40 + i * 7) * 0.6); q.fillStyle = '#2a2540'; q.fillRect(Math.round(X) + sh, Math.round(Y), s + 1, s); q.fillStyle = '#6c648c'; q.fillRect(Math.round(X) + sh, Math.round(Y), s, 1); }
        streaks(q, x, y, R + 12, Math.round(3 + 20 * k), t, k, 1, i => (i % 5 === 0 ? '#ffffff' : i % 3 === 0 ? '#8d88a8' : N4.oil(i + t)));
        for (const u of View.F.units) if (u.side === 'hero' && !u.down) { const w = View.of(u); if (w) streaks(q, w.x, w.y + 1, 15, Math.round(8 * k), t, k * 0.7, 2 + View.F.units.indexOf(u), i => (i % 3 ? '#ffd890' : '#fff6dc')); }
      }
    }
    return df0.call(this, q, t);
  };
  function streaks(q, x, y, R, n, t, k, sd, col) { for (let i = 0; i < n; i++) { const z = u => hash2(i, sd * 13 + 5, u), T = 0.55 + 0.5 * z(1), p = mod(t / T + z(2), 1), c = Math.floor(t / T + z(2)), X = x + (hash2(i, c & 255, sd) - 0.5) * 2 * R, H = 24 + 66 * k, Y = y - H * p * p, l = (4 + 15 * k * z(3)) * Math.sin(p * Math.PI); if (l < 1) continue; q.fillStyle = col(i); q.fillRect(Math.round(X), Math.round(Y - l), 1, Math.round(l)); } }
  // every one of them that goes up: off him, along the road, both ways. And when it is everybody: a good deal more of it
  Object.assign(FX_KINDS, {
    n4Up(q, e, u, dt) { const N = 10 + 3 * e.n, g = easeOut(clamp(dt / 0.3, 0, 1)); for (let i = 0; i < N; i++) { const z = k => hash2(i, e.n + 71, k), s = i % 2 ? 1 : -1, l = (14 + 34 * z(1)) * (1 - u), X = e.x + s * (10 + (40 + 16 * e.n) * (0.4 + 0.6 * z(2)) * g), Y = e.y - 2 - 34 * z(3) * z(3); q.fillStyle = z(4) > 0.55 ? N4.oil(i) : z(4) > 0.25 ? '#ffffff' : '#a8a5c6'; q.fillRect(Math.round(s > 0 ? X : X - l), Math.round(Y), Math.max(1, Math.round(l)), z(5) > 0.75 ? 2 : 1); } },
    // all of you, at once: what they put into him goes out behind him, wide apart and gone. Dark, a gold lip along the top of each
    n4All(q, e, u, dt) { const d = e.d, g = easeOut(clamp(dt / 0.12, 0, 1)), o = 1 - smooth(clamp((u - 0.35) / 0.65, 0, 1)); for (let i = 0; i < 7; i++) { const z = k => hash2(i, 83, k), a = (-46 + 92 * (i + 0.5) / 7 + 8 * (z(1) - 0.5)) * D2R, r0 = 20 + 130 * u * u, L = (70 + 80 * z(2)) * g, w = (5 + 6 * z(3)) * o; for (let s = 0; s < L; s += 1) { const k = s / L, h = w * Math.sin(Math.min(1, k * 1.25 + 0.08) * Math.PI) ** 0.7; if (h < 0.5) continue; const X = Math.round(e.x + d * Math.cos(a) * (r0 + s)), Y = e.y + Math.sin(a) * (r0 + s) * 0.8; q.fillStyle = i % 2 ? '#3a1c2c' : '#241a3c'; q.fillRect(X, Math.round(Y - h / 2), 1, Math.max(1, Math.round(h))); q.fillStyle = k > 0.75 ? '#ffd890' : '#f0a848'; q.fillRect(X, Math.round(Y - h / 2), 1, 1); } } },
  });
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F; if (e.type === 'nobRally' && e.how === 'up') { const B = him(), v = B && this.of(B); if (v) { Fx.kind('n4Up', { hitBehind: B, x: v.x, y: v.y, n: e.n, t0: F.t, life: 0.42 }); N3.shake(3 + 0.7 * e.n, 0, 0.18); Sfx.play('n4Hot'); } }
    if (e.type === 'land' && e.party && e.act.allIn) { const B = e.act.actor, v = this.of(B); Fx.kind('n4All', { hitBehind: B, x: v.x, y: v.y + (v.lift || 0) - 26, d: this.dirOf ? -Math.sign((F.living('hero')[0] || B).x - v.x) || 1 : 1, t0: e.t + SLOW.hit * 0.98, life: 0.7 }); Sfx.play('n4Rush', 0.05); } return r;
  };
  Object.assign(SOUNDS, {
    // (the swords going round: a breath of it, higher and harder each time)
    n4Hot(S, t) { const n = N4_RLY.n; S.swish(t, { dur: 0.34, f0: 700 + 180 * n, fp: 1900 + 420 * n, f1: 900 + 160 * n, q: 1.3, gain: 0.1 + 0.018 * n, peak: 0.4 }); },
    n4Rush(S, t) { S.tone(t, 0.9, { type: 'sawtooth', f0: 98, f1: 392, gain: 0.05, attack: 0.5 }); [523.3, 659.3, 784, 1046.5].forEach((f, i) => S.tone(t + 0.12 * i, 1.0 - 0.1 * i, { type: 'triangle', f0: f, f1: f, gain: 0.05, attack: 0.01 })); },
  });
}
// what the line under his answer says when catching it brings everybody in
const N4_RUSH_TELL = {
  nobKneeA: 'Block the last one CLEAN and everyone strikes', nobPalmA: 'Two slaps, then the push. Block it CLEAN and everyone strikes', nobHeelA: 'Watch his heel. Block the last one CLEAN and everyone strikes',
  nobHeadA: 'Wait until he comes forward. Block it CLEAN and everyone strikes', nobWristA: 'Three taps, then the throw. Block it CLEAN and everyone strikes',
};
const n4RushTell = a => { const F = typeof View !== 'undefined' && View.F, s = N4_RUSH_TELL[a.id]; return s && F && F.act === a && F.rally && F.rally.on && n4RushAt(F.rally.n + 1) ? s : null; };          // (asked by foeTell, js/foetells.js)
