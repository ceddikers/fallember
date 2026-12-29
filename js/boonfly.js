'use strict';
// Taking a boon (polish, 2026-12-23). It used to be over in a fade: Space, and the map was there with one more small icon on it. Now the
// card taken stays in the air for a moment, burns bright, folds up into its picture, and the picture flies to its place among the
// boons held and lands with a spark. Rare ones and the ones that change a fighter burn longer and brighter. It is drawn over whatever
// screen comes next and holds nothing up: the arrows and Space work all the while. Every way of getting a boon goes through Run.gain,
// so the shop, training, road events and swaps have it too.

const BoonFly = {
  L: [], hold: null,
  // where the card stands now: the row lit on this screen, else the middle of it (training and events have no card)
  from(e) {
    if (this.at) { const r = this.at; this.at = null; return r; }          // (where it was just told: training, js/trainreel.js)
    try {
      if (App.screen !== 'run' || !['reward', 'shop'].includes(RunUI.mode)) return null;
      const rows = RunUI.rows(), L = RunUI.layout(); let i = rows.findIndex(r => r.boon === e); if (i < 0) i = clamp(RunUI.sel, 0, rows.length - 1);
      return L.ys[i] == null ? null : { x: L.X, y: L.ys[i], w: L.W, h: Math.max(34, L.h[i]) };
    } catch (err) { return null; }
  },
  start(e, from) {
    const B = boonOf(e); if (!B || !uiMotion() || App.screen !== 'run') return;
    const rank = B.sig || B.pair || B.pact || (B.tier || 1) >= 3 ? 2 : B.tier === 2 ? 1 : 0, now = UIA.now(), queue = this.L.filter(q => !q.from && now < q.t0 + q.hold).length;
    this.L.push({ e, id: boonId(e), B, rank, from, n: Run.owns(e), t0: now + queue * 0.35, hold: (from ? 0.32 : 0.95) + rank * 0.12, fly: 0.36, seed: this.L.length * 7 + now });
    Sfx.play(rank ? 'flare' : 'ui', 0.02);
  },
  // the picture in the list of boons waits for the one in the air
  hides(e, n) { const now = UIA.now(); return this.L.some(q => q.e === e && q.n === n && n === 1 && now < q.t0 + q.hold + q.fly - 0.02); },
  spot(q) { const I = (RunUI.icons || []).filter(p => p.id === q.e).pop(); return I ? { x: I.x + 11, y: I.y + 11 } : RunUI.mode === 'map' ? { x: 323, y: 23 } : { x: 24, y: 300 }; },
  col: q => (q.rank === 2 ? ['#fff6d8', '#ffd27a', '#c8842a'] : q.rank === 1 ? ['#fff0d8', '#ff9a4a', '#b0481c'] : ['#ffeedd', '#e8804a', '#8a3418']),
  draw() {
    const now = UIA.now(); this.L = this.L.filter(q => now < q.t0 + q.hold + q.fly + (q.links && q.links.length ? 1.7 : 0.5)); if (!this.L.length || App.screen !== 'run') return;
    const g = UI.g;
    for (const q of this.L) {
      // A landed boon belongs to that screen's shelf. Don't move its caption
      // onto the next event's stat panel when the player advances quickly.
      if (q.done && q.landedOn !== RunUI.n) continue;
      const k = now - q.t0; if (k < 0) continue; const C = this.col(q), F = q.from || { x: 192, y: 150, w: 400, h: 44 }, to = this.spot(q), ix = F.x + 27, iy = F.y + 16;
      g.save();
      if (k < q.hold) {          // the card: a white flash, then it glows in its colour, and folds up toward its picture
        const inn = q.from ? 1 : r2In(k, 0.22), fold = uiEase(k - q.hold + 0.14, 0.14), w = Math.round(F.w * (1 - fold) + 30 * fold), h = Math.round(F.h * (1 - fold) + 28 * fold), x = Math.round(lerp(F.x - (1 - inn) * 120, ix - 15, fold)), y = Math.round(lerp(F.y, iy - 14, fold)), burn = clamp(1 - k / 0.16, 0, 1);
        g.globalAlpha = inn;
        g.fillStyle = C[2]; g.globalAlpha = inn * (0.35 + 0.2 * Math.sin(k * 22)); for (let i = 1; i <= 2 + q.rank; i++) g.fillRect(x - i * 2, y - i * 2, w + i * 4, h + i * 4);
        g.globalAlpha = inn; slab(g, x, y, w, h, Math.min(10, Math.round(h * 0.3)), '#1c1112'); g.fillStyle = C[1]; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, w, 1);
        if (fold < 0.35) {
          if (!q.from) uiText('NEW BOON', x + 8, y - 6, { color: C[1], edge: 'line', track: 2 });
          uiText(boonNameOf(q.e, q.n), x + 46, y + 13, { color: C[0] }); const who = boonWho(q.e); uiText(who && who !== 'any' && KITS[who] ? KITS[who].name.toUpperCase() : q.B.pair ? q.B.pair.map(p => KITS[p].name.toUpperCase()).join(' + ') : 'WHOLE PARTY', x + w - 14, y + 13, { color: C[1], align: 'right' });
          boonWords(boonTextOf(q.e, q.n), x + 46, y + 24, w - 62, true);
        }
        if (burn) { g.globalAlpha = burn * 0.85; g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
        this.icon(g, q, x + (w - 30) * 0 + 16 - Math.round(fold * 1) + 11, y + Math.round(lerp(16, h / 2, fold)), 1 + 0.5 * fold, burn > 0.3);
        // rare and better: light turning behind the picture
        if (q.rank) { g.globalAlpha = 0.5 * inn; this.rays(g, x + 27, y + 16, k, 12 + q.rank * 8, C[1], 6 + q.rank * 2); }
      } else if (k < q.hold + q.fly) {          // the picture, on an arc to its place, a tail of sparks behind it
        const u = (k - q.hold) / q.fly, at = v => { const m = v * v * (3 - 2 * v); return { x: lerp(ix, to.x, m), y: lerp(iy, to.y, m) - Math.sin(m * Math.PI) * (18 + Math.abs(to.x - ix) * 0.08) }; };
        for (let i = 9; i > 0; i--) { const v = u - i * 0.035; if (v < 0) continue; const p = at(v), s = Math.max(1, Math.round((3 + q.rank) * (1 - i / 10))); g.globalAlpha = 0.75 * (1 - i / 10); g.fillStyle = i < 3 ? C[0] : i < 6 ? C[1] : C[2]; g.fillRect(Math.round(p.x + Math.sin(i * 9.1 + q.seed) * i * 0.7 - s / 2), Math.round(p.y + Math.cos(i * 5.3 + q.seed) * i * 0.6 - s / 2), s, s); }
        g.globalAlpha = 1; const p = at(u); this.icon(g, q, p.x, p.y, lerp(1.5, 1, u), false);
      } else {          // landed: a flash on the picture, and sparks thrown off it
        if (!q.done) { q.done = true; q.landedOn = RunUI.n; Sfx.play(q.rank ? 'levelUp' : 'uiMove'); q.links = typeof BoonFit !== 'undefined' && !BoonFit.stops(q.e).length ? BoonFit.goes(q.e).slice(0, 4) : []; q.lit = 0; }
        this.link(g, q, to, k - q.hold - q.fly);
        const v = Math.min(1, (k - q.hold - q.fly) / 0.5), out = 1 - (1 - v) * (1 - v), n = 8 + q.rank * 4;
        if (v < 0.25) { g.globalAlpha = 0.8 * (1 - v / 0.25); g.fillStyle = '#ffffff'; g.fillRect(Math.round(to.x - 11), Math.round(to.y - 11), 22, 22); }
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + q.seed, r = (9 + (i % 3) * 4 + q.rank * 5) * out + 8, s = v < 0.4 ? 2 : 1; g.globalAlpha = 1 - v; g.fillStyle = i % 2 ? C[0] : C[1]; g.fillRect(Math.round(to.x + Math.cos(a) * r), Math.round(to.y + Math.sin(a) * r + v * v * 6), s, s); }
      }
      g.restore();
    }
  },
  // it goes with some of those held (js/boonfit.js): light runs from it to each of them in turn, and says so
  link(g, q, to, t) {
    const I = (q.links || []).map(e => (RunUI.icons || []).filter(p => p.id === e).pop()).filter(Boolean); if (!I.length) return;
    const C = ['#ffffff', '#c8ffb8', '#5aa84a'];
    I.forEach((p, i) => {
      const s = t - 0.16 - i * 0.13; if (s < 0) return; const px = p.x + 11, py = p.y + 11, n = Math.max(4, Math.round(Math.hypot(px - to.x, py - to.y) / 4)), run = clamp(s / 0.1, 0, 1), out = 1 - clamp((s - 0.1) / 0.35, 0, 1);
      if (q.lit === i) { q.lit = i + 1; Sfx.play('ting', 0.09); }
      for (let j = 0; j <= n * run; j++) { const u = j / n, bow = Math.sin(u * Math.PI) * -12, w = Math.round(Math.sin(j * 2.7 + q.seed + Math.floor(t * 24)) * 2), hot = j > n * run - 3; g.globalAlpha = out; g.fillStyle = hot ? C[0] : C[1 + (j % 3 === 0)]; g.fillRect(Math.round(lerp(to.x, px, u)), Math.round(lerp(to.y, py, u) + bow + w), hot ? 3 : 2, hot ? 3 : 2); }
      if (s > 0.1) { const v = clamp((s - 0.1) / 0.45, 0, 1); if (v < 0.3) { g.globalAlpha = 0.85 * (1 - v / 0.3); g.fillStyle = C[0]; g.fillRect(p.x, p.y, 23, 23); } g.globalAlpha = 1 - v; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2 + i, r = 12 + 12 * (1 - (1 - v) * (1 - v)); g.fillStyle = C[j % 2]; g.fillRect(Math.round(px + Math.cos(a) * r), Math.round(py + Math.sin(a) * r), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1); } }
    });
    const s = t - 0.3; if (s < 0) return; const L = 'GOES WITH ' + I.slice(0, 2).map(p => boonNameOf(p.id).toUpperCase()).join(' AND ') + (I.length > 2 ? ' AND ' + (I.length - 2) + ' MORE' : ''), w = uiTextW(L, { track: 1 }) + 20, low = to.y > AH / 2, x = Math.round(clamp(to.x - 14, 8, AW - w - 8)), y = Math.round(to.y + (low ? -36 : 18));
    g.globalAlpha = clamp(s / 0.1, 0, 1) * (1 - clamp((s - 1.05) / 0.3, 0, 1)); slab(g, x + 2, y + 2, w, 14, 5, '#2a4a24'); slab(g, x, y, w, 14, 5, 'rgba(14,16,12,0.94)'); uiText(L, x + 10, y + 10, { color: s < 0.08 ? '#ffffff' : C[1], track: 1 }); g.globalAlpha = 1;
  },
  icon(g, q, x, y, s, on) { g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (s !== 1) g.scale(s, s); boonIconDraw(q.id, -11, -11, { on }); g.restore(); },
  rays(g, x, y, t, r, c, n) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 1.6; for (let d = 14; d < 14 + r; d += 2) g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), d < 14 + r * 0.5 ? 2 : 1, 1); } },
};
{
  const gn = Run.gain, dr = RunUI.draw;
  Run.gain = function (e) { const f = BoonFly.from(e), was = App.screen === 'run' ? RunUI.mode : null, r = gn.apply(this, arguments); if (was && this.s && this.s.boons.includes(e)) BoonFly.start(e, f); return r; };
  RunUI.draw = function () { const r = dr.apply(this, arguments); BoonFly.draw(); return r; };
}
