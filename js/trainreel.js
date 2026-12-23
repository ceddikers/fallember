'use strict';
// Training at the fire (polish, 2026-12-23). "Learn one boon at random" was a press and the map. Now the boons it could be run past in a row, fast, then slower
// and slower, and stop on the one that is learned: it is told in full, and flies to the others on the map (js/boonfly.js). Space stops the
// row at once, and the next goes on. What is learned was already settled by the run's own dice; the row only shows it.

const TrainReel = {
  T: 2.05, GAP: 60, X: 395, Y: 172,
  // e: what is learned; then(): learn it and go on. False where nothing plays (no motion, the checking tools)
  start(e, then) {
    const s = Run.s, r0 = s.r, L = []; s.r = makeRng((s.seed * 131 + s.n * 977 + 7) >>> 0);
    try { for (let i = 0; i < 90 && L.length < 29; i++) { const q = Run.offer(1, i % 3 === 0)[0]; if (q && boonId(q) !== boonId(e) && !L.slice(-4).some(p => boonId(p) === boonId(q))) L.push(q); } } finally { s.r = r0; }
    if (L.length < 12) return false; const N = Math.max(6, L.length - 5); L.splice(N, 0, e);
    return StopFX.start({ kind: 'train', e, L, N, then });
  },
  pos(o, t) { const u = clamp(t / this.T, 0, 1), a = t - this.T; return o.N * (1 - Math.pow(1 - u, 3)) + (a > 0 && a < 0.2 ? 0.16 * Math.sin(a / 0.2 * Math.PI) : 0); },
  press() { const o = StopFX.on, t = StopFX.t(); if (t < 0.25) return; if (t < this.T) { o.t0 = UIA.now() - this.T; o.n = o.N; } else if (t > this.T + 0.25) StopFX.end(); },
  rank: e => { const B = boonOf(e); return B.sig || B.pair || B.pact || (B.tier || 1) >= 3 ? 2 : B.tier === 2 ? 1 : 0; },
  fx(o, t) {
    const g = UI.g, X = this.X, Y = this.Y, p = this.pos(o, t), at = Math.round(p), a = uiEase(t, 0.16), land = t - this.T, C = BoonFly.col({ rank: this.rank(o.e) });
    if (at !== o.n) { o.n = at; o.tk = UIA.now(); Sfx.play('reelTick', 0, clamp(t / this.T, 0, 1)); }
    if (land >= 0 && !o.full) { o.full = true; Sfx.play(this.rank(o.e) ? 'lvJackpot' : 'lvBright'); Sfx.play('reelStop'); StopFX.burst(X, Y, 30 + this.rank(o.e) * 20, { v: 190, w: 36, h: 36, g: 170, c: ['#ffffff', C[1], C[2]] }); }
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(8,5,7,0.84)'; g.fillRect(184, 66, UW - 184, 262);
    // the row runs in a leaning slot
    slab(g, 196, Y - 38, UW - 208, 76, 14, '#1a1112'); g.fillStyle = land >= 0 ? C[1] : HY.hot[3]; g.fillRect(210, Y - 38, UW - 222, 1); g.fillRect(196, Y + 37, UW - 222, 1);
    { const G = g.createRadialGradient(X, Y, 6, X, Y, 120), f = land >= 0 ? 0.3 + 0.6 * Math.max(0, 1 - land / 0.3) : 0.14; G.addColorStop(0, `rgba(255,180,90,${f})`); G.addColorStop(1, 'rgba(120,40,10,0)'); g.fillStyle = G; g.fillRect(X - 120, Y - 37, 240, 74); }
    g.save(); g.beginPath(); g.rect(200, Y - 37, UW - 216, 74); g.clip(); g.imageSmoothingEnabled = false;
    for (let i = Math.max(0, at - 5); i <= Math.min(o.L.length - 1, at + 5); i++) {
      const d = i - p, x = X + d * this.GAP, near = Math.max(0, 1 - Math.abs(d)), hit = land >= 0 && i === o.N, k = 2 + (hit ? 0.5 * Math.max(0, 1 - land / 0.18) + 0.25 : 0.25 * near), gone = land >= 0 && !hit ? clamp(1 - land / 0.25, 0.16, 1) : 1;
      g.save(); g.globalAlpha *= clamp(1.15 - Math.abs(d) * 0.2, 0, 1) * gone; g.translate(Math.round(x), Y); g.scale(k, k); boonIconDraw(boonId(o.L[i]), -11, -11); g.restore();
    }
    g.restore();
    // the mark it stops at: two points, knocked by each one that passes
    { const kn = o.tk ? Math.max(0, 1 - (UIA.now() - o.tk) / 0.09) : 0, c = land >= 0 ? '#ffffff' : HY.hot[1]; g.fillStyle = c; for (let i = 0; i < 6; i++) { g.fillRect(X - 6 + i, Y - 42 + i - Math.round(kn * 3), 12 - i * 2, 1); g.fillRect(X - 6 + i, Y + 41 - i + Math.round(kn * 3), 12 - i * 2, 1); } }
    const e = o.L[clamp(at, 0, o.L.length - 1)], who = boonWho(e);
    if (land < 0) uiText(boonNameOf(e, Run.owns(e) + 1), X, Y + 60, { color: HY.dim, align: 'center' });
    else {
      const T = bigText(boonNameOf(o.e, Run.owns(o.e) + 1).toUpperCase(), 2, land < 0.08 ? '#ffffff' : C[0], { outline: INK, ow: 2, shear: -0.05 }), b = uiBack(land, 0.26); drawT(g, T, Math.round(X - T.tw / 2), Math.round(Y + 52 + (1 - b) * 14));
      const k = clamp((land - 0.12) / 0.15, 0, 1); g.globalAlpha *= k; uiText('Learned. For ' + (who && KITS[who] ? KITS[who].name : 'the whole party'), X, Y + 54 + T.th + (T.extra || 0) + 14, { color: HY.gold, align: 'center' });
      uiWrapLines(boonTextOf(boonId(o.e), Run.owns(o.e) + 1), 360).forEach((l, i) => uiText(l, X, Y + 54 + T.th + (T.extra || 0) + 28 + i * 11, { color: CREAM, align: 'center' }));
    }
    g.restore(); StopFX.step(); r2Foot('', [['SPACE', land < 0 ? 'stop' : 'next']]);
  },
};
Object.assign(SOUNDS, {
  reelTick(S, t, u) { S.tone(t, { f: 900 - 380 * u, dur: 0.03, gain: 0.035 + 0.035 * u, type: 'square' }); S.burst(t, { dur: 0.02, f: 2600 - 900 * u, q: 1.5, gain: 0.03 + 0.05 * u }); },
  reelStop(S, t) { S.thump(t, { f0: 190, f1: 66, dur: 0.18, gain: 0.24 }); },
});
