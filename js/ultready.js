'use strict';
// The ultimate is ready (polish, 2026-12-23). A fighter's gauge filling up is one of the best moments of a fight, and nothing marked it: the thin
// ring round their face closed, and that was all. The fight has always sent the news (odFull, js/engine.js); now it is taken. Two ribbons of
// light in their colour wind up round them and meet over their head, a chord rings (from the song's own notes), their panel says it, and from
// then on one spark circles them until it is used. It never holds the fight up, and it waits for the move that filled it to end: in the middle
// of a swing it was lost.

const UltReady = {
  F: null, wait: [], on: [], LEN: 1.05,
  TONES: { hero: ['#ffffff', '#fff0b8', '#ffb84a', '#f4702a', '#a8301a'], mage: ['#ffffff', '#ffe0f0', '#ff9ccc', '#d868a8', '#8a3470'], archer: ['#ffffff', '#e6fcd0', '#a4e07a', '#5cae3a', '#2c6a26'], duelist: ['#ffffff', '#ecdcff', '#bd90ff', '#8a50ec', '#4c2a9a'], healer: ['#ffffff', '#fff6d0', '#ffdc7a', '#e8a430', '#96601a'] },
  tones(u) { return this.TONES[u.kind] || this.TONES.hero; },
  reset(F) { this.F = F; this.wait = []; this.on = []; },
  hear(u) { if (App.F !== this.F) this.reset(App.F); if (u.side === 'hero' && !this.wait.includes(u)) this.wait.push(u); },
  ready(F, u) { return F.odOn && u.side === 'hero' && KITS[u.kind].ult && !u.down && u.od >= OD_MAX; },
  busy(F, t) { return HeroFx.cut(t) > 0.05 || View.slowK(t) > 0 || (View.sceneHide && View.sceneHide(F, t) > 0.05) || (!!F.act && F.phase !== 'menu' && !F.act.done); },
  tick(t) {
    const F = App.F; if (!F) return; if (F !== this.F) this.reset(F);
    this.on = this.on.filter(q => App.wall - q.w0 < 1.8);
    if (!this.wait.length || F.over || this.busy(F, t)) return;
    let i = 0; for (const u of this.wait.splice(0)) if (this.ready(F, u) && View.of(u)) {
      this.on.push({ u, w0: App.wall + i * 0.16, t0: t + i * 0.16 }); View.num(u, null, 0, 'ULTIMATE READY', 'ultReady', t + 0.12 + i * 0.16, { by: u }); Sfx.play('ultFull', i * 0.16, typeof CleanRow !== 'undefined' ? CleanRow.ladder() : null); i++;
    }
  },
  // the ribbons: each a string of squares from its head back, thick and white at the head; the far half of the turn is drawn behind the fighter
  ribbons(g, t, front) {
    const F = App.F; if (!F || F !== this.F || !uiMotion()) return;
    for (const q of this.on) {
      const w = App.wall - q.w0, v = View.of(q.u); if (w < 0 || w > this.LEN || !v || q.u.down || PairScene.hides(q.u)) continue;
      const T = this.tones(q.u), head = easeOut(clamp(w / 0.55, 0, 1)), tail = clamp((w - 0.14) / 0.6, 0, 1), y0 = v.y + (v.lift || 0);
      for (let r = 0; r < 2; r++) for (let k = 0; k < 46; k++) {
        const s = head - k * 0.011; if (s <= tail * 0.96 || s < 0) break; const an = r * Math.PI + s * 13, near = Math.sin(an) > 0; if (near !== front) continue;
        const R = lerp(19, 5, s * s), x = v.x + Math.cos(an) * R, y = y0 + 2 - s * 78 + Math.sin(an) * R * 0.28, z = k < 5 ? 3 : k < 18 ? 2 : 1;
        g.globalAlpha = near ? 1 : 0.7; g.fillStyle = T[Math.min(T.length - 1, k < 3 ? 0 : k < 10 ? 1 : k < 22 ? 2 : k < 34 ? 3 : 4)]; g.fillRect(Math.round(x - z / 2), Math.round(y - z / 2), z, z);
      }
      // where they meet: a four-pointed star that opens at once and closes slowly, and flecks thrown off it
      const m = w - 0.46; if (front && m > 0 && m < 0.5) {
        const k = m < 0.05 ? m / 0.05 : 1 - (m - 0.05) / 0.45, L = Math.round(15 * k), cx = Math.round(v.x), cy = Math.round(y0 - 78);
        for (let d = -L; d <= L; d++) { const z = Math.max(1, Math.round((1 - Math.abs(d) / (L + 1)) * 3 * k)); g.globalAlpha = 1; g.fillStyle = Math.abs(d) < L * 0.45 ? T[0] : T[1]; g.fillRect(cx + d, cy - (z >> 1), 1, z); if (Math.abs(d) < L * 0.8) g.fillRect(cx - (z >> 1), cy + d, z, 1); }
        for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283 + 0.4, r = (9 + 9 * hash2(j, 3, 61)) * easeOut(clamp(m / 0.4, 0, 1)), x = cx + Math.cos(a) * r * 1.5, y = cy + Math.sin(a) * r + 26 * m * m; g.globalAlpha = clamp(1.4 - m / 0.32, 0, 1); g.fillStyle = T[1 + j % 3]; g.fillRect(Math.round(x), Math.round(y), j % 3 ? 1 : 2, j % 3 ? 1 : 2); }
      }
    }
    // one spark circling whoever still has theirs ready
    if (F.over) { g.globalAlpha = 1; return; }
    for (const u of F.units) if (this.ready(F, u) && !(F.act && F.act.actor === u && F.act.move.ult) && !this.on.some(q => q.u === u && App.wall - q.w0 < 0.9) && !this.wait.includes(u)) {
      const v = View.of(u); if (!v || (v.alpha !== undefined && v.alpha < 0.9) || PairScene.hides(u)) continue; const T = this.tones(u), y0 = v.y + (v.lift || 0) - 17;
      for (let k = 13; k >= 0; k--) { const an = t * 3.4 + u.x * 0.1 - k * 0.1, near = Math.sin(an) > 0; if (near !== front) continue; const x = v.x + Math.cos(an) * 14, y = y0 + Math.sin(an) * 5 + Math.sin(t * 1.7 + u.x) * 5; g.globalAlpha = (near ? 1 : 0.55) * (1 - k / 15); g.fillStyle = T[k < 2 ? 0 : k < 5 ? 1 : k < 9 ? 2 : 3]; const z = k < 1 ? 3 : k < 7 ? 2 : 1; g.fillRect(Math.round(x - z / 2), Math.round(y - z / 2), z, z); }
    }
    g.globalAlpha = 1;
  },
  // on their panel: the ring round the face lets go a flash, and the words stand over the name for a moment
  panel(t) {
    const F = App.F, g = UI.g; if (!F || F !== this.F) return; const hs = F.units.filter(q => q.side === 'hero');
    for (const q of this.on) {
      const i = hs.indexOf(q.u), w = App.wall - q.w0; if (i < 0 || w < 0 || q.u.down) continue; const P = plateAt(i), T = this.tones(q.u), still = !uiMotion(), cx = P.x + 20, cy = P.y + 12;
      if (w < 0.34 && !still) { const k = easeOut(w / 0.34), r = 12 + 9 * k; g.globalAlpha = 1 - k; g.fillStyle = w < 0.08 ? '#ffffff' : T[1]; for (let j = 0; j < 44; j++) { const a = j / 44 * 6.283; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2); } }
      const a = still ? (w < 1.5 ? 1 : 0) : w < 0.09 ? w / 0.09 : w > 1.5 ? 1 - (w - 1.5) / 0.14 : 1; if (a <= 0 || w > 1.64) { g.globalAlpha = 1; continue; }
      g.globalAlpha = 1; const W = Math.round(112 * a), lit = w < 0.16; slab(g, P.x + 25, P.y + 1, W, 12, 4, lit ? T[1] : '#0e0a0b'); if (!lit) { g.fillStyle = T[2]; g.fillRect(P.x + 25, P.y + 12, W - 4, 1); }
      if (a >= 1) { const sh = still ? -1 : Math.floor((w - 0.16) / 0.5 * 14); 'ULTIMATE READY'.split('').reduce((x, c, n) => { uiText(c, x, P.y + 10, { color: lit ? '#1a0c0a' : n === sh || n === sh - 1 ? '#ffffff' : T[1], edge: lit ? undefined : 'line' }); return x + (c === ' ' ? 5 : uiTextW(c, { track: 1 }) + 1); }, P.x + 40); }
    }
    g.globalAlpha = 1;
  },
};
// the menu's own line, once it can be used: the word lit in their colour, a gleam running through it, and embers lifting off it
{
  const row0 = MENU2.row, md0 = Menu.draw;
  MENU2.row = function (r) { const m = row0.apply(this, arguments), F = App.F, u = F && F.turn; if (r.ult && m.ok && u && F.odOn) { const T = UltReady.tones(u), k = App.wall * 1.1 % 1; m.col = uiMotion() && k < 0.07 ? T[0] : T[2]; m.hot = true; } return m; };
  Menu.draw = function (t) {
    const r = md0.apply(this, arguments), F = App.F, u = F && F.turn; if (this.mode !== 'main' || !u || !uiMotion() || !UltReady.ready(F, u)) return r;
    const L = this.rows(), i = L.findIndex(q => q.ult); if (i < 0) return r; const [x0, y0, w, h] = MENU2.rects(this.mode, L, this.curRow())[i], g = UI.g, T = UltReady.tones(u), on = i === this.curRow(), at = x => MENU2.lean(this.mode, L, x), W = App.wall;
    // its top edge burns: small tongues of flame standing up from it, no two the same height, with a gleam running along
    if (!on) for (let x = 5; x < w; x++) {
      const n = Math.sin(x * 0.55 + W * 7) + Math.sin(x * 0.23 - W * 4.3) + Math.sin(x * 1.3 + W * 11) * 0.6, z = Math.max(1, Math.round(1.6 + n * 1.1)), gx = Math.round(x0 + x), gy = Math.round(y0 + at(x0 + x)), gl = Math.abs(((W * 0.8) % 1.5) * w - x) < 5;
      g.globalAlpha = 0.95; g.fillStyle = T[gl ? 0 : 3]; g.fillRect(gx, gy - z + 1, 1, z); g.fillStyle = T[gl ? 0 : 1]; g.fillRect(gx, gy, 1, 1);
    }
    for (let j = 0; j < 14; j++) {
      const S = 0.7 + 0.5 * hash2(j, 1, 71), q = W / S + hash2(j, 2, 71), k = q % 1, c = Math.floor(q) % 97, x = x0 + 8 + (w - 20) * hash2(j, c, 72) + Math.sin(k * 5 + j) * 2, y = y0 - 1 + at(x) - k * (12 + 12 * hash2(j, c, 73)), z = k < 0.5 && j % 2 ? 2 : 1;
      g.globalAlpha = k < 0.1 ? k * 10 : 1 - k * k; g.fillStyle = T[k < 0.25 ? 1 : k < 0.6 ? 2 : 3]; g.fillRect(Math.round(x), Math.round(y), z, z);
    }
    g.globalAlpha = 1; return r;
  };
}
{
  const on0 = View.on, sb0 = View.drawSlowBack, im0 = View.drawImpact, dp0 = drawParty, sp0 = Nums.spec;
  View.on = function (e) { if (e.type === 'odFull') { UltReady.hear(e.unit); return; } return on0.apply(this, arguments); };
  View.drawSlowBack = function (g, t) { sb0.apply(this, arguments); g.save(); UltReady.ribbons(g, t, false); g.restore(); };
  View.drawImpact = function (g, t) { im0.apply(this, arguments); g.save(); UltReady.ribbons(g, t, true); g.restore(); };
  drawParty = function (t, off) { UltReady.tick(t); dp0.apply(this, arguments); if (!(off > 4)) UltReady.panel(t); };
  Nums.spec = function (kind, by) { return kind === 'ultReady' ? { style: NUM_STYLE[by] ? by : 'plain', n: 1, tone: 'gold', h: 18, life: 1.35 } : sp0.call(this, kind, by); };
}
// air drawn in, then the song's own chord climbing three notes over a low push, with a shimmer left hanging
Object.assign(SOUNDS, { ultFull(S, t, L) {
  const N = L && L.length > 4 ? [L[0], L[2], L[4]] : [74, 77, 81]; S.noise(t, 0.3, { filter: 'bandpass', f0: 500, f1: 3600, gain: 0.05, attack: 0.24 }); S.thump(t + 0.3, { f0: 130, f1: 46, dur: 0.4, gain: 0.26 });
  N.forEach((m, i) => { const f = 440 * Math.pow(2, (m - 69) / 12), at = t + 0.3 + i * 0.075; S.tone(at, 1.1, { f0: f, gain: 0.085, attack: 0.004, pan: -0.3 + i * 0.3, air: 0.6 }); S.tone(at, 0.6, { f0: f / 2, gain: 0.05, attack: 0.004, air: 0.4 }); S.tone(at, 0.35, { f0: f * 2.01, gain: 0.03, attack: 0.002, pan: 0.3 - i * 0.3, air: 0.7 }); });
  S.noise(t + 0.46, 0.8, { filter: 'highpass', f0: 5200, f1: 7800, gain: 0.018, attack: 0.05 });
} });
