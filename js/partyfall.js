'use strict';
// One of the party goes down (polish, 2026-12-23). It was a thud and a grey name in the panel, easy to miss in the middle of a long attack,
// and the player found out when their turn never came. Now the moment lands: the clock drags for a breath, the colour goes out of the
// world and comes back, a light lifts off them in their own colour, and it says who it was. If the attack still has hits to
// come, the clock is left alone (a press must never be slowed); the rest of it plays.

const PartyFall = {
  F: null, seen: {}, on: null, HOLD: 0.07, OUT: 0.16, RATE: 0.2, LEN: 1.0,
  watch(V, t) {
    const F = V.F; if (!F) return; if (this.F !== F) { this.F = F; this.seen = {}; this.on = null; }
    for (const v of V.vis) {
      if (!v || v.u.side !== 'hero') continue; const u = v.u; if (!u.down) { delete this.seen[u.id]; continue; }
      if (v.fallT === null || t < v.fallT + 0.05 || this.seen[u.id]) continue; this.seen[u.id] = true;
      if (F.over || u.yielded || u.ofrBed || !F.living('hero').length || t > v.fallT + 0.6) continue;
      const a = F.act, more = !!(a && a.actor.side === 'enemy' && a.blows && a.blows.some(b => b.grade === null && b.L > t - 0.02));
      this.on = { F, t0: t, w0: App.wall, u, more, slow: !more && Settings.motion !== 'reduced' && !App.auto, x: v.x, y: v.y, col: boonTone(u.kind) };
      Sfx.play('allyDown'); V.num(u, null, 0, (u.kind === 'hero' ? KITS.hero.name : u.name).toUpperCase() + ' IS DOWN', 'word', t + 0.12);
    }
  },
  rate(t) { const L = this.on; if (!L || !L.slow || L.F !== View.F) return 1; const q = t - L.t0; return q < 0 || q > this.HOLD + this.OUT ? 1 : q < this.HOLD ? this.RATE : lerp(this.RATE, 1, smooth((q - this.HOLD) / this.OUT)); },
  live() { const L = this.on; if (!L || L.F !== View.F || !App.F || App.F !== L.F) return null; const w = App.wall - L.w0; return w < 0 || w > 1.7 ? null : w; },
  k(w) { return clamp(w / 0.05, 0, 1) * (1 - smooth(clamp((w - 0.42) / (this.LEN - 0.42), 0, 1))); },
  draw(g) {
    const w = this.live(); if (w === null) return; const L = this.on, k = this.k(L.more ? w * 1.5 : w) * (L.more ? 0.6 : 1);          // (lighter and shorter with hits still to come)
    if (k > 0) { g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.85 * k; g.fillStyle = '#808080'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); g.save(); g.globalAlpha = 0.24 * k; g.fillStyle = '#0a0410'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); }
    // what lifts off them: short strokes going up, a little to and fro, pale and then their colour and then nothing
    for (let i = 0; i < 18; i++) {
      const at = 0.05 + hash2(i, L.u.id, 3) * 0.45, q = w - at, life = 0.6 + 0.5 * hash2(i, 5, 7); if (q < 0 || q > life) continue; const f = q / life, x = L.x + (hash2(i, 9, 1) - 0.5) * 34 + Math.sin(q * 5 + i) * 3, y = L.y - 3 - (34 + 34 * hash2(i, 2, 8)) * easeOut(f), h = f < 0.5 ? 4 : f < 0.8 ? 3 : 1;
      g.fillStyle = f < 0.25 ? '#ffffff' : f < 0.7 ? L.col : '#5a4a58'; g.fillRect(Math.round(x), Math.round(y), 1, h); if (i % 3 === 0 && f < 0.6) g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 3, 1);
    }
  },
};
{
  const up0 = View.update, r0 = View.rate0, im0 = View.drawImpact;
  View.update = function (t) { const r = up0.apply(this, arguments); PartyFall.watch(this, t); return r; };
  View.rate0 = function (t) { return r0.call(this, t) * PartyFall.rate(t); };
  View.drawImpact = function (g, t) { PartyFall.draw(g); im0.apply(this, arguments); };
}
Object.assign(SOUNDS, {
  // the room goes quiet: a low hit, two slow beats, and a note that sinks
  allyDown(S, t) { S.thump(t, { f0: 84, f1: 30, dur: 0.6, gain: 0.36 }); S.thump(t + 0.34, { f0: 62, f1: 34, dur: 0.24, gain: 0.24 }); [0, -3, -8].forEach((n, i) => S.pluck(t + 0.04 + i * 0.16, { f: sfxNote(440, n), gain: 0.05, dur: 1 })); S.noise(t, 0.7, { filter: 'lowpass', f0: 1400, f1: 140, gain: 0.05, attack: 0.01 }); },
});
