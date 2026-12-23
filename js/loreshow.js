'use strict';
// Tess learns a move from an enemy, felt (polish, 2026-12-23). It takes a Study, a clean release, the enemy using its best move in front of
// her and a win, and it was two lines of text under VICTORY that a quick Space skipped before they came up. Now an arrow of hers flies in and
// pins the card up: her face, the move's name struck big in her green, what it does and what she makes of it. The first Space brings it up,
// the next goes on (or to the next move, if she learned two).

const LoreShow = {
  F: null, i: 0, t0: 0, hit: false, bits: [], last: 0,
  has: F => !!(F && F.over === 'won' && F.loreNew && F.loreNew.length),
  begin(F, i = 0) { this.F = F; this.i = i; this.t0 = App.wall; this.hit = false; this.bits = []; this.last = App.wall; Sfx.play('whoosh'); },
  // Space on the victory screen: true if it was used here
  key(F) {
    if (this.F !== F) { this.begin(F); return true; }
    if (App.wall - this.t0 < 0.7) return true;
    if (this.i < F.loreNew.length - 1) { this.begin(F, this.i + 1); return true; }
    return false;
  },
  draw(F) {
    if (this.F !== F) { if (App.wall < App.overAt + Math.max(1.4, overWait(F) + 0.5)) return; this.begin(F); }
    const g = UI.g, id = F.loreNew[this.i], M = MOVES[id], L = LORE[loreOf(id)], t = App.wall - this.t0, HIT = uiMotion() ? 0.15 : 0, s = t - HIT, W = 372, H = 92, x = Math.round((AW - W) / 2), y = 170, C = ['#ffffff', '#b8f08a', '#4a8a3a'], dt = clamp(App.wall - this.last, 0, 0.05); this.last = App.wall;
    const px = x + 8, py = y + 46, arrow = (tip, a) => { g.save(); g.globalAlpha *= a; uiBox(tip - 44, py - 1, 40, 2, '#8a6a42'); uiBox(tip - 44, py - 1, 40, 1, '#d8b078'); for (let i = 0; i < 6; i++) uiBox(tip - 6 + i, py - 3 + (i >> 1), 2, 6 - (i >> 1) * 2, i > 3 ? '#ffffff' : '#c6d8d0'); for (let i = 0; i < 4; i++) { uiBox(tip - 46 + i * 3, py - 4 + (i >> 1), 2, 3, C[1]); uiBox(tip - 46 + i * 3, py + 1 - (i >> 1), 2, 3, C[2]); } g.restore(); };
    if (s < 0) { const q = clamp(t / HIT, 0, 1), tip = lerp(-20, px, q * q); g.fillStyle = 'rgba(184,240,138,0.5)'; g.fillRect(tip - 150, py, 110, 1); arrow(tip, 1); return; }
    if (!this.hit) { this.hit = true; Sfx.play('guardClean'); Sfx.play('lvJackpot', 0.05); if (uiMotion()) for (let i = 0; i < 44; i++) { const a = Math.random() * TAU, v = 40 + Math.random() * 190; this.bits.push({ x: px, y: py, vx: Math.cos(a) * v + 40, vy: Math.sin(a) * v - 30, a: 0, l: 0.35 + Math.random() * 0.6, k: i }); } }
    const k = s < 0.18 && uiMotion() ? Math.sin(s * 60) * 4 * (1 - s / 0.18) : 0, wide = uiEase(s, 0.12);
    g.save(); g.translate(Math.round(k), 0); g.save(); g.beginPath(); g.rect(x - 20, y - 6, (W + 50) * wide, H + 12); g.clip();
    r2Panel(g, x, y, W, H, { lean: 12 }); uiBox(x + 14, y + H - 1, W - 30, 1, C[1]);
    uiPortrait('archer', 'smile', x + 20, y + 14, 64);
    const tx = x + 96, a = clamp((s - 0.08) / 0.1, 0, 1); g.globalAlpha *= a;
    uiText(KITS.archer.name.toUpperCase() + ' LEARNED' + (F.loreNew.length > 1 ? '  ' + (this.i + 1) + ' OF ' + F.loreNew.length : ''), tx, y + 14, { color: C[1], track: 1 });
    popWord(g, M.name.toUpperCase(), tx, y + 18, uiTextW(M.name) > 110 ? 2 : 3, s - 0.08, '#e8ffd8', null, { outline: INK });
    const hy = y + 68, hint = uiWrapLines(M.hint || '', W - 112).slice(0, 2); g.globalAlpha *= clamp((s - 0.28) / 0.15, 0, 1);
    hint.forEach((l, i) => uiText(l, tx, hy + i * 10, { color: CREAM })); if (hint.length < 2) uiText('It costs ' + (M.cost || 0) + ' Focus. Find it under Skills, in Lore.', tx, hy + 10, { color: HY.dim });
    g.restore(); arrow(px + 6, clamp(1 - (s - 2.4) / 0.4, 0.0, 1));
    if (s > 0.5) uiText('"' + L.says + '"', AW / 2, y + H + 16, { color: HY.cream, edge: 'line', align: 'center' });
    g.restore();
    for (const p of this.bits) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; const q = p.a / p.l; if (q < 1) uiBox(Math.round(p.x), Math.round(p.y), q < 0.4 ? 2 : 1, q < 0.4 ? 2 : 1, C[q < 0.25 ? 0 : q < 0.65 ? 1 : 2]); }
    this.bits = this.bits.filter(p => p.a < p.l);
  },
};
{ const g0 = gamePress; gamePress = function (key) { const F = App.F; if (key === 'act' && LoreShow.has(F) && !LevelShow.on && App.wall > App.overAt + overWait(F) && LoreShow.key(F)) return; return g0.apply(this, arguments); }; }
