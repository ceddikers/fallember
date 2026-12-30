'use strict';
// A bond going up a rank, felt (polish, 2026-12-23). It was one small line at the foot of the screen, and it only happens about fifty times in
// the whole game. Now the two of them come in from the sides and meet, their five diamonds fill to the new one, and it says what it
// gave them. It still stops nothing: it plays over whatever is on the screen and goes. (The queue: bondTell, js/bonds.js.)

const BondUp = {
  life: 3.8, W: 316, H: 46,
  at(u, age) {
    if (!uiMotion()) age = clamp(age, 1.2, this.life - 0.31);          // (reduced motion: simply there)
    // (2026-12-23: where nothing is being chosen: the top right, or over the key to the map. It lay on the fourth boon and on Take nothing)
    // Results have a longer title to the left and the next area's banner below.
    // Put the diamonds under the portraits here so there's still room for both names.
    const map = RunUI.mode === 'map', results = RunUI.mode === 'over';
    const g = UI.g, [a, b] = u.pair.split('+'), MEET = 0.26, s = age - MEET;
    const W = results ? 250 : this.W, H = results ? 66 : this.H, x = UW - W - (map ? 2 : 8), y = map ? AH - 92 : 7;
    const out = clamp((this.life - age) / 0.3, 0, 1), inn = uiEase(age, 0.14), kick = s > 0 && s < 0.16 ? Math.round(Math.sin(s * 70) * 2 * (1 - s / 0.16)) : 0;
    g.save(); g.globalAlpha *= inn * out; r2Panel(g, x, y, W, H, { lean: 10 });
    // in from both sides, slow then fast, and stopped dead against each other
    const q = clamp(age / MEET, 0, 1), away = Math.round(70 * (1 - q * q * q)), rest = s > 0 ? Math.round(3 * Math.sin(Math.min(1, s / 0.12) * Math.PI)) : 0, my = y + 7 + kick;
    uiPortrait(a, s > 0 ? 'smile' : 'neutral', x + 14 - (results ? Math.min(away, 14) : away) - rest, my, 32); uiPortrait(b, s > 0 ? 'smile' : 'neutral', x + 48 + away + rest, my, 32);
    if (s > 0) {
      const mx = x + 47, col = [boonTone(a), boonTone(b)];
      if (s < 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; const f = 1 - s / 0.3, G = g.createRadialGradient(mx, my + 16, 1, mx, my + 16, 46); G.addColorStop(0, `rgba(255,240,200,${0.9 * f})`); G.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = G; g.fillRect(mx - 46, my - 30, 92, 92); g.restore(); }
      for (let i = 0; i < 22; i++) { const an = -Math.PI / 2 + (hash2(i, u.rank, 3) - 0.5) * 2.6, v = 50 + 90 * hash2(i, u.rank, 7), l = 0.35 + 0.4 * hash2(i, u.rank, 9), t = s / l; if (t >= 1) continue; g.fillStyle = t < 0.25 ? '#ffffff' : t < 0.7 ? col[i % 2] : '#8a4a1c'; const z = t < 0.5 ? 2 : 1; g.fillRect(Math.round(mx + Math.cos(an) * v * s), Math.round(my + 16 + Math.sin(an) * v * s + 130 * s * s), z, z); }
      const tx = x + 92, k = clamp((s - 0.04) / 0.14, 0, 1); g.save(); g.globalAlpha *= k;
      const name = bondNames(u.pair).toUpperCase();
      uiText(name, tx, y + 15, { color: CREAM, edge: 'line', track: results && uiTextW(name, { track: 1 }) > W - 106 ? 0 : 1 });
      const diamondX = results ? x + 27 : x + W - 62, diamondY = y + (results ? 51 : 12);
      for (let i = 0; i < 5; i++) { const lit = i < u.rank, fresh = i === u.rank - 1, px = diamondX + i * 10, on = lit && (!fresh || s > 0.3), pop = fresh && s > 0.3 && s < 0.5 ? 1 : 0; for (let j = -4 - pop; j <= 4 + pop; j++) { const w = 4 + pop - Math.abs(j); uiBox(px - w, diamondY + j, w * 2 + 1, 1, !on ? (Math.abs(j) === 4 || w < 1 ? '#5a4844' : '#241a1c') : pop ? '#ffffff' : j < 0 ? '#ffe39a' : '#e0802a'); } }
      uiWrapLines(u.says, W - 112).slice(0, results ? 4 : 2).forEach((l, i) => uiText(l, tx, y + 27 + i * 10, { color: i ? HY.body : HY.gold }));
      g.restore();
    }
    g.restore();
  },
};
bondTell = function (ups) {
  if (typeof RunUI === 'undefined') return;
  RunUI.bondUps = (RunUI.bondUps || []).concat(ups.map(u => ({ pair: u.pair, rank: u.rank, text: bondUpText(u), says: bondUpText(u).replace(/^[^:]*: bond rank \d\. ?/, '') || 'Bond rank ' + u.rank, t0: null }))); Bank.save();
};
{
  // drawn here in place of the line in js/bonds.js: the queue is hidden from it
  const d = RunUI.draw;
  RunUI.draw = function () {
    const Q = this.bondUps; this.bondUps = null; let r; try { r = d.apply(this, arguments); } finally { this.bondUps = Q ? Q.concat(this.bondUps || []) : this.bondUps; }
    if (!Q || !Q.length || (this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on)) return r;
    if (this.mode === 'over' && typeof RunEnd !== 'undefined' && (!RunEnd.on() || RunEnd.reporting())) return r;
    const u = Q[0]; if (u.t0 == null) { u.t0 = App.wall; u.hit = false; }
    const age = App.wall - u.t0; if (!u.hit && age > 0.26) { u.hit = true; Sfx.play('guardClean'); Sfx.play('lvBright', 0.04); }
    if (age > BondUp.life) { this.bondUps = this.bondUps.filter(q => q !== u); return r; }
    BondUp.at(u, age); return r;
  };
}
