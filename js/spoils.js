'use strict';
// What the enemies drop, seen (polish, 2026-12-23). A won fight was one word, and the gold, embers and materials were lines of text on the next
// screen. Now they burst out of the fallen where they lie: coins, embers and the very pieces that will be on the reward screen (the
// drops have their own dice, so they are known here already). Rare ones land with a light standing on them in the colour of their
// rarity. Then all of it flies to the party, a coin's tick each. Space goes on at any time, as before.

const Spoils = {
  F: null, L: [], t0: 0,
  peek(F, kind) {
    const s = Run.s, foes = F.units.filter(u => u.side === 'enemy' && u.kind && !u.yielded);
    try { return foes.length ? dropsFor(makeRng((s.seed * 977 + s.n * 31) >>> 0), foes, kind, !(F.stats && F.stats.taken), Run.have()) : null; } catch (e) { return null; }
  },
  make(F) {
    this.F = F; this.L = []; const kind = App.runKind; if (!Run.s || Run.s.duel || !kind || kind === 'lesson' || !uiMotion() || F.qsAwayEnd) return;
    const foes = F.units.filter(u => u.side === 'enemy' && u.kind && !u.yielded), heroes = F.units.filter(u => u.side === 'hero' && !u.down), D = this.peek(F, kind); if (!foes.length || !heroes.length || !D) return;
    const big = kind === 'elite' || kind === 'boss', put = (type, id, rar) => {
      const i = this.L.length, u = foes[i % foes.length], a = Math.random() * 2 - 1;
      this.L.push({ type, id, rar, u, to: heroes[i % heroes.length], dx: a * (big ? 74 : 40) * (type === 'item' ? 0.8 : 1), up: 46 + Math.random() * 34 + (type === 'item' ? 12 : 0), gy: Math.random() * 16 - 5, at: i * 0.022, spin: Math.random() * 6, len: 0.5 + Math.random() * 0.12 });
    };
    // the rarest first out; then coins and embers among them
    const items = []; for (const [id, n] of D.items) for (let j = 0; j < Math.min(n, 3); j++) items.push(id);
    items.slice(0, 12).forEach(id => put('item', id, ITEMS[id].rar || 1)); for (let i = 0, n = big ? 18 : 9; i < n; i++) put('coin'); for (let i = 0, n = Math.min(big ? 14 : 8, D.embers || 0); i < n; i++) put('ember');
    this.start = null; this.big = big;
  },
  draw() {
    const F = App.F; if (!F || F.over !== 'won' || !App.overAt || App.screen !== 'fight') { if (this.F) { this.F = null; this.L = []; } return; }
    if (this.F !== F) this.make(F); if (!this.L.length || LevelShow.on) return;
    const w = App.wall, g = UI.g;
    if (this.start === null) { const late = w < App.overAt + 4 && View.vis.some(v => v && v.u.side === 'enemy' && v.fallT == null); if (late || w < App.overAt + Math.max(0.35, overWait(F) - 0.35)) return; this.start = w; this.go = w + (this.big ? 1.5 : 1.05); }          // (as the last fall ends, just before the word)
    const live = this.L.map((p, i) => {
      const t = w - this.start - p.at; if (t < 0) return null; const O = View.toUI(p.u.x, p.u.y - 14), Z = View.toUI(p.u.x + p.dx, p.u.y + p.gy);          // (in the field's own places, so they stay put as the camera moves)
      if (!p.out) { p.out = true; if (i === 0) Sfx.play('coin'); if (p.type === 'item' && p.rar >= 3) Sfx.play('lvBright', p.len); }
      const k = clamp(t / p.len, 0, 1), gx = clamp(Z.x, 14, AW - 14), gy = Math.min(Z.y, AH - 34); let x = lerp(O.x, gx, k), y = lerp(O.y, gy, k) - Math.sin(k * Math.PI) * p.up;
      if (k >= 1) { const b = t - p.len; if (b < 0.2) y -= Math.sin(b / 0.2 * Math.PI) * 6; }
      const f = w - this.go - i * 0.035; if (f > 0) {          // to the party: a little back first, then faster and faster
        const q = clamp(f / 0.36, 0, 1), c = View.toUI(p.to.x, p.to.y - 26), e = q * q * q - 0.12 * Math.sin(q * Math.PI); x = lerp(gx, c.x, e); y = lerp(gy, c.y, e) - Math.sin(q * Math.PI) * 16;
        if (q >= 1) { if (!p.in) { p.in = w; Sfx.play(p.type === 'item' ? 'uiMove' : 'coin'); } return { p, x: c.x, y: c.y, end: w - p.in }; }
      }
      return { p, x, y, t, rest: k >= 1 && f <= 0, gy };
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    for (const q of live) {
      const p = q.p, x = Math.round(q.x), y = Math.round(q.y), col = p.type === 'item' ? RARITY[p.rar].col : p.type === 'coin' ? '#ffd27a' : '#ff9a4a';
      if (q.end !== undefined) { if (q.end > 0.18) continue; const r = 3 + q.end * 60; g.save(); g.globalAlpha *= 1 - q.end / 0.18; g.fillStyle = col; for (let a = 0; a < 4; a++) g.fillRect(Math.round(x + Math.cos(a * 1.57 + p.spin) * r), Math.round(y + Math.sin(a * 1.57 + p.spin) * r), 2, 2); g.restore(); continue; }
      if (q.rest) { g.save(); g.globalAlpha *= 0.4; g.fillStyle = '#05040a'; g.fillRect(x - 4, y + 1, 9, 2); g.restore(); }
      if (p.type === 'item') {
        if (q.rest && p.rar >= 2) { const h = 20 + p.rar * 12, wd = 3 + p.rar, pl = 0.75 + 0.25 * Math.sin(w * 5 + p.spin); g.save(); for (let j = 0; j < h; j += 2) { g.globalAlpha = (p.rar >= 3 ? 0.8 : 0.5) * pl * (1 - j / h) * Math.min(1, (q.t - p.len) / 0.15); g.fillStyle = j < h * 0.3 ? '#fff6e0' : col; const ww = Math.max(1, Math.round(wd * (1 - j / h * 0.5))); g.fillRect(x - Math.floor(ww / 2), y - j, ww, 2); } g.restore(); }
        g.drawImage(itemArt(p.id, false), x - 7, y - 14); if (q.t < p.len) { g.save(); g.globalAlpha *= 0.5; g.fillStyle = col; g.fillRect(x - 1, y + 2, 2, 2); g.restore(); }
      } else if (p.type === 'coin') { const c = Math.abs(Math.cos((q.rest ? p.spin : q.t * 14 + p.spin))), cw = Math.max(1, Math.round(5 * c)); const cx = x - Math.ceil(cw / 2); g.fillStyle = '#3a1a14'; g.fillRect(cx - 1, y - 5, cw + 2, 5); g.fillRect(cx, y - 6, cw, 7); g.fillStyle = '#c27c26'; g.fillRect(cx, y - 4, cw, 3); if (cw > 2) g.fillRect(cx + 1, y - 5, cw - 2, 5); g.fillStyle = '#ffd860'; g.fillRect(cx, y - 4, Math.max(1, cw - 1), 2); g.fillStyle = '#fff6c8'; g.fillRect(cx + (cw > 2 ? 1 : 0), y - 4, 1, 1); }          // (round, turning over)
      else uiEmber(x, y - 6, '#ff8a3a');
    }
  },
};
