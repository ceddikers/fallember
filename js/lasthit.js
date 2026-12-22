'use strict';
// The last hit of a fight (polish, 2026-12-23). The blow that beat a boss looked like every other blow: its health ran out, it fell, and the word
// VICTORY was the same one two jackals got. Now the last hit is held. On a boss the clock all but stops as it lands, everything behind goes
// dark, and the picture itself is cut along the line of the blow: the two halves slide apart with light between them, hang there, and snap
// shut with a boom. An elite gets the line and the slow moment without the cut. In a common fight the hit only sticks for a blink.
// The fight is decided by then, so no press is ever slowed. Ultimates, counters, pair moves and scenes have moments of their own and
// are left alone, and one who gives in (the rival, the Stranger) is not cut in two. The clock is slowed by fight time (View.rate0); what is drawn goes by the wall clock.

const LastHit = {
  F: null, on: null, cv: null, cg: null,
  WAIT: [0.03, 0.1, 0.13],          // (fight seconds after the hit: its own white flash goes first, or it would be frozen over everything)
  TIER: [{ hold: 0.02, rate: 0.16, out: 0.05, len: 0.2, dark: 0, zoom: 0.03 }, { hold: 0.05, rate: 0.13, out: 0.12, len: 0.6, dark: 0.4, zoom: 0.1 }, { hold: 0.095, rate: 0.12, out: 0.18, len: 1.05, dark: 0.66, zoom: 0.2 }],
  // the line of the blow, by who strikes it: his rising cut, his fencer's steep one, her light from above, her arrow's flat line
  ANGLE: { hero: -0.52, duelist: 1.02, mage: 1.46, archer: 0.05, healer: 1.62 },
  tierOf(F) { const E = F.units.filter(u => u.side === 'enemy'); return E.some(u => KITS[u.kind] && (KITS[u.kind].boss || KITS[u.kind].topBar) || typeof ROAD_BOSS !== 'undefined' && ROAD_BOSS[u.kind] || KITS[u.kind] && foeRank(u.kind, App.yardKind || App.runKind || '') > 1) ? 2 : E.some(u => ELITE_KIND[u.kind]) ? 1 : 0; },
  watch(V, t) {
    const F = V.F; if (!F || this.F === F || F.living('enemy').length || !F.units.some(u => u.side === 'enemy')) return;
    this.F = F; this.on = null; const a = F.act || F.lastAct, m = a && a.move;
    if (Settings.motion === 'reduced' || F.nobFake || F.qsAwayEnd || !a || !a.actor || a.actor.side !== 'hero' || !m || m.ult || m.pair || m.scene || m.item || V.slowK(t) > 0 || HeroFx.cut(t) > 0.1) return;
    const u = a.target && a.target.side === 'enemy' && a.target.down ? a.target : F.units.filter(q => q.side === 'enemy' && q.down).pop(), v = u && V.of(u); if (!v) return;
    const tier = u.yielded ? Math.min(1, this.tierOf(F)) : this.tierOf(F), S = this.TIER[tier];
    this.on = { F, t0: t + this.WAIT[tier], w0: null, tier, S, u, x: v.x, y: v.y + (v.lift || 0) - Math.min(70, ((v.art && v.art.tall) || 50) * 0.5), th: this.ANGLE[a.actor.kind] || -0.4, col: boonTone(a.actor.kind), shut: false };
  },
  begin(t) { const L = this.on; if (!L || L.w0 !== null || L.F !== View.F || t < L.t0) return; L.w0 = App.wall; if (L.tier === 2) View.sayLines = (View.sayLines || []).filter(s => !/^First try/.test(s.text)); if (L.tier) Sfx.play('lastCut', 0, L.tier); },
  rate(t) { const L = this.on; if (!L || L.F !== View.F) return 1; const q = t - L.t0, S = L.S; return q < 0 || q > S.hold + S.out ? 1 : q < S.hold ? S.rate : lerp(S.rate, 1, smooth((q - S.hold) / S.out)); },
  // 0..1 by the wall clock: in at once, held, out at the end
  k(L, w) { return clamp(w / 0.04, 0, 1) * (1 - smooth(clamp((w - L.S.len + 0.24) / 0.24, 0, 1))); },
  live() { const L = this.on; if (!L || L.w0 === null || L.F !== View.F || !App.F || App.F !== L.F) return null; const w = App.wall - L.w0; return w < 0 || w > L.S.len + 0.3 ? null : w; },
  back(g) {
    const w = this.live(); if (w === null || !this.on.S.dark) return; const L = this.on, k = this.k(L, w) * L.S.dark; if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.fillStyle = '#07030a'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore();
  },
  draw(g) {
    const w = this.live(); if (w === null || !this.on.tier) return; const L = this.on, S = L.S, P = { x: L.x, y: L.y }, k = this.k(L, w), c = Math.cos(L.th), s = Math.sin(L.th), big = L.tier === 2, R = 900;
    const line = (half, col, a) => { if (half <= 0) return; g.save(); g.globalAlpha *= a; g.translate(P.x, P.y); g.rotate(L.th); g.fillStyle = col; g.beginPath(); g.moveTo(-R, 0); g.lineTo(0, -half); g.lineTo(R, 0); g.lineTo(0, half); g.closePath(); g.fill(); g.restore(); };
    if (big) {
      const shutAt = S.len - 0.2, open = w < shutAt ? easeOut(clamp(w / 0.12, 0, 1)) * 5 + w * 2 : 6.7 * (1 - easeIn(clamp((w - shutAt) / 0.07, 0, 1)));
      if (open > 0.2) {
        const C = g.canvas; if (!this.cv) { this.cv = document.createElement('canvas'); this.cg = this.cv.getContext('2d'); } if (this.cv.width !== C.width || this.cv.height !== C.height) { this.cv.width = C.width; this.cv.height = C.height; }
        this.cg.setTransform(1, 0, 0, 1, 0, 0); this.cg.clearRect(0, 0, C.width, C.height); this.cg.drawImage(C, 0, 0);
        // the light in the gap, then each half laid back over it, slid along the cut and a little away from it
        g.save(); g.fillStyle = L.col; g.globalAlpha = 1; g.translate(P.x, P.y); g.rotate(L.th); g.fillRect(-R, -open, R * 2, open * 2); g.fillStyle = '#fff8ec'; g.fillRect(-R, -open * 0.6, R * 2, open * 1.2); g.restore();
        for (const d of [-1, 1]) {
          const ox = (c * open * 2.2 - s * open * 0.42) * d, oy = (s * open * 2.2 + c * open * 0.42) * d;
          g.save(); g.translate(P.x + ox, P.y + oy); g.rotate(L.th); g.beginPath(); g.rect(-R, d < 0 ? -R : 0, R * 2, R); g.clip(); g.setTransform(1, 0, 0, 1, Math.round(ox * APX), Math.round(oy * APX)); g.imageSmoothingEnabled = false; g.drawImage(this.cv, 0, 0); g.restore();
        }
      }
      if (w >= shutAt + 0.07 && !L.shut) { L.shut = true; Sfx.play('lastBoom'); View.shake = { t0: View.F.t, amp: 5, down: true, len: 0.3 }; }
      if (L.shut) { const f = clamp((w - shutAt - 0.07) / 0.16, 0, 1); if (f < 1) { g.save(); g.globalAlpha = 0.34 * (1 - f); g.fillStyle = '#fff4dc'; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.restore(); line(9 * (1 - f), '#ffffff', 1 - f); } }
    }
    // the stroke itself: one long blade of light, thick for a blink and then thin
    const th = w < 0.05 ? 1 : 1 - easeOut(clamp((w - 0.05) / 0.3, 0, 1)); if (th > 0.02) { line((big ? 15 : 10) * th, L.col, 0.9); line((big ? 9 : 6) * th, '#ffffff', 1); }
  },
};
{
  const up0 = View.update, r0 = View.rate0, sb0 = View.drawSlowBack, im0 = View.drawImpact, cam0 = View.camera;
  View.update = function (t) { const r = up0.apply(this, arguments); LastHit.watch(this, t); LastHit.begin(t); return r; };
  const sh0 = View.sceneHide;
  View.sceneHide = function () { const h = sh0 ? sh0.apply(this, arguments) : 0, w = LastHit.live(); return w === null || LastHit.on.tier < 2 ? h : Math.max(h || 0, LastHit.k(LastHit.on, w)); };
  View.rate0 = function (t) { return r0.call(this, t) * LastHit.rate(t); };
  View.drawSlowBack = function (g, t) { sb0.apply(this, arguments); LastHit.back(g); };
  View.drawImpact = function (g, t) { im0.apply(this, arguments); LastHit.draw(g); };
  View.camera = function (t) {
    const c = cam0.apply(this, arguments), L = LastHit.on, w = LastHit.live(); if (w === null || !c) return c;
    const k = easeOut(clamp(w / 0.09, 0, 1)) * (1 - smooth(clamp((w - L.S.len + 0.2) / 0.45, 0, 1))); return k <= 0 ? c : Object.assign({}, c, { z: c.z * (1 + L.S.zoom * k), x: lerp(c.x, L.x, 0.35 * k * (L.tier / 2)), y: lerp(c.y, L.y, 0.2 * k * (L.tier / 2)) });
  };
}
Object.assign(SOUNDS, {
  // the stroke: a bright edge, then the air going out of the room
  lastCut(S, t, k = 2) { S.burst(t, { dur: 0.05, f: 6200, type: 'highpass', gain: 0.2 }); S.ring(t, { f: 2349, dur: 0.9, gain: 0.05, parts: [1, 1.5, 2.76] }); S.thump(t, { f0: 150, f1: 42, dur: 0.35, gain: k > 1 ? 0.3 : 0.2 }); if (k > 1) S.noise(t + 0.06, 0.8, { filter: 'bandpass', f0: 2600, f1: 240, gain: 0.05, attack: 0.02 }); },
  lastBoom(S, t) { S.thump(t, { f0: 92, f1: 30, dur: 0.8, gain: 0.4 }); S.burst(t, { dur: 0.35, f: 1100, f1: 90, type: 'lowpass', gain: 0.3 }); S.burst(t, { dur: 0.04, f: 3400, type: 'highpass', gain: 0.12 }); S.noise(t + 0.03, 0.9, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.06, attack: 0.02 }); },
});
