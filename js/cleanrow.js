'use strict';
// Clean presses in a row (polish, 2026-12-23). Landing one clean press has always felt good; landing nine felt like the first one
// nine times. Now a run of them builds: from the second on, each rings a small glass note, one step higher than the last, taken from
// the chord the song is playing at that moment, so it is never out of tune with it. After eight steps the climb starts again with a
// second voice, then a third. From the third on the count stands at the left, under the boons, and grows at 10 and at 20.
// A miss, or a blow that gets through, ends it (F.streak, js/engine.js): the number drops away, with no sound of its own.
// The longest run is said on the spoils (F.stats.row), and the longest ever is kept (Bank.story.bestRow).

const CleanRow = {
  F: null, n: 0, t0: -9, gone: null, best: null, chordWas: null,
  FROM: 3,          // the count shows from here

  // what the song is sounding now: pitch classes, the longest-held first; null when nothing plays
  chord() {
    if (typeof Score === 'undefined' || !Settings.music || Score.failed || !Score.cur || !Score.ac || Score.cur.rise) return null;
    const P = Score.cur, C = P.C, ev = C && C.ev; if (!ev || !ev.length) return null;
    let s = Score.pos(); if (P.looped && s < C.loopAt) s += C.total - C.loopAt;
    const w = new Map(); let i = Math.min(P.i, ev.length - 1); if (P.looped && s > ev[i].t + 32) i = ev.length - 1;          // (notes are laid a moment ahead: from the last one laid, back)
    for (let k = 0; i >= 0 && k < 160; i--, k++) {
      const e = ev[i]; if (e.t > s) continue; if (e.t < s - 32) break;
      if (e.m == null || e.k !== undefined || e.t + e.len < s - 2) continue;
      const pc = ((e.m % 12) + 12) % 12; w.set(pc, (w.get(pc) || 0) + Math.min(e.len, 16));
    }
    const L = [...w].sort((a, b) => b[1] - a[1]); if (L.length < 2) return null;
    // (never two a semitone apart: a passing note of the tune against the chord would sound wrong)
    const out = []; for (const [pc, v] of L) if (v >= L[0][1] * 0.25 && out.length < 4 && !out.some(p => (p - pc + 12) % 12 === 1 || (pc - p + 12) % 12 === 1)) out.push(pc);
    return out.length > 1 ? out : null;
  },
  // the notes to climb, low to high, from about A4 up
  ladder() {
    const pcs = this.chord() || this.chordWas || [2, 5, 9, 0]; this.chordWas = pcs;
    const L = []; for (let m = 69; m <= 98; m++) if (pcs.includes(m % 12)) L.push(m);
    return L;
  },
  ring(n, delay) {
    const L = this.ladder(), k = (n - 2) % 8, voices = Math.min(3, 1 + Math.floor((n - 2) / 8)), at = Math.min(k, L.length - 1);
    Sfx.play('rowNote', delay, { m: Array.from({ length: voices }, (_, v) => L[Math.min(L.length - 1, at + v * 2)]), v: Math.min(1, 0.7 + n * 0.02) });
    if (n % 10 === 0) Sfx.play('rowTen', delay + 0.07, { m: L.slice(-6, -1) });
  },
  see(F) {
    const s = F.streak || 0;
    if (F !== this.F) { this.F = F; this.n = s; this.gone = null; this.t0 = -9; this.best = null; }
    if (F.over && !F.recorded) { F.recorded = true; if (typeof Trophies !== 'undefined') Trophies.record(F); }
    if (s > this.n) { if (s >= 2) this.ring(s, 0); this.t0 = App.wall; this.gone = null; this.record(F, s); }
    else if (s < this.n && this.n >= this.FROM) this.gone = { n: this.n, t0: App.wall };
    this.n = s;
  },
  // the longest ever: said once a fight, as it is passed
  record(F, s) {
    if (typeof Bank === 'undefined' || !Bank.story || App.runKind === 'lesson' || s < 8 || s <= (Bank.story.bestRow || 0)) return;
    if (!this.best && Bank.story.bestRow) this.best = App.wall;
    Bank.story.bestRow = s;
  },
  draw(hide) {
    const F = App.F, g = UI.g; if (!F) return; this.see(F);
    // (a boss's move card can reach this far left: the count glides down under it, and back)
    const C = typeof FOE_CARD !== 'undefined' && plateClock() - FOE_CARD.t >= 0 && plateClock() - FOE_CARD.t < 0.1 && FOE_CARD.x < 96 && FOE_CARD.y < 104 && FOE_CARD.y + FOE_CARD.h > 72 ? FOE_CARD.y + FOE_CARD.h + 6 - 76 : 0, cd = clamp(App.wall - (this.dyAt || 0), 0, 0.1); this.dyAt = App.wall; this.dy = (this.dy || 0) + (C - (this.dy || 0)) * Math.min(1, cd * 18);
    const y0 = 76 + Math.round(this.dy), x0 = 10 - Math.round(hide * 90), G = this.gone;
    if (G) {
      const a = App.wall - G.t0; if (a > 0.45) this.gone = null;
      else { g.save(); g.globalAlpha = 1 - a / 0.45; txt(g, G.n, x0, y0 + Math.round(90 * a * a), G.n >= 10 ? 3 : 2, '#8d7f80', { outline: '#120d0e', shear: -0.1 }); g.restore(); }
      return;
    }
    const n = this.n; if (n < this.FROM || F.over || hide >= 1) return;
    const M = F.mods.streakMul ? Math.round(Math.min(F.mods.streakCap, n) * F.mods.streakMul * 100) : 0, fresh = this.best && App.wall - this.best < 2.2;
    if (Menu.mode || Tutorial.on()) {
      const note = fresh ? 'BEST' : M ? '+' + M + '%' : '';
      uiText(n + ' IN A ROW  ' + note, x0, Tutorial.on() ? 32 : 84, { color: HY.gold, edge: 'line' });
      return;
    }
    const a = App.wall - this.t0, big = n >= 10 ? 3 : 2, hot = n >= 20 ? 2 : n >= 10 ? 1 : 0, col = a < 0.07 ? '#ffffff' : hot === 2 ? '#ffffff' : hot ? '#ffd27a' : '#fff2cc', line = hot === 2 ? '#b8541c' : hot ? '#6a2412' : '#120d0e';
    const T = bigText(String(n), big, col, { outline: line, ow: hot ? 2 : 1, shear: -0.1 }), k = !uiMotion() ? 1 : a < 0.05 ? 1.45 : a < 0.1 ? 1.2 : 1;
    g.save(); g.imageSmoothingEnabled = false; g.translate(x0 + T.tw / 2, y0 + T.th / 2); g.scale(k, k);
    g.drawImage(T.c, Math.round(-T.tw / 2 - T.pad), Math.round(-T.th / 2 - T.pad)); g.restore();
    // at ten, and every ten after: flecks of light off the number
    if (n % 10 === 0 && a < 0.6 && uiMotion()) for (let i = 0; i < 12; i++) { const an = i / 12 * 6.28 + 0.3, r = 10 + 34 * uiEase(a, 0.45) * (0.6 + 0.4 * ((i * 7) % 5) / 4), s = a < 0.3 ? 2 : 1; g.globalAlpha = 1 - a / 0.6; uiBox(Math.round(x0 + T.tw / 2 + Math.cos(an) * r), Math.round(y0 + T.th / 2 + Math.sin(an) * r * 0.7), s, s, i % 3 ? '#ffd27a' : '#ffffff'); g.globalAlpha = 1; }
    // the words beside it (under it they would be behind the menu's card)
    const tx = x0 + T.tw + 6, y = y0 + (big === 3 ? 12 : 8); uiText('IN A ROW', tx, y, { color: hot ? '#ffd27a' : HY.body, edge: 'line', track: 1 });
    if (fresh) uiText('Your longest yet', tx, y + 11, { color: Math.floor((App.wall - this.best) * 8) === 1 ? '#ffffff' : '#ffd27a', edge: 'line' });
    else if (M) uiText('+' + M + '% damage', tx, y + 11, { color: n >= F.mods.streakCap ? '#ffffff' : '#ff9a4a', edge: 'line' });
  },
};

// a small glass bell: the note, its octave and a tap of brightness, each dying sooner than the last
SOUNDS.rowNote = (S, t, a) => {
  const v = (a && a.v) || 1;
  ((a && a.m) || [74]).forEach((m, i) => {
    const f = 440 * Math.pow(2, (m - 69) / 12), at = t + i * 0.03, k = v * (i ? 0.6 : 1), pan = i ? (i % 2 ? 0.3 : -0.3) : 0;
    S.tone(at, 0.55, { f0: f, gain: 0.075 * k, attack: 0.003, pan, air: 0.5 }); S.tone(at, 0.22, { f0: f * 2, gain: 0.03 * k, attack: 0.002, pan, air: 0.4 }); S.tone(at, 0.05, { f0: f * 5.4, gain: 0.012 * k, attack: 0.001, pan });
  });
};
SOUNDS.rowTen = (S, t, a) => { ((a && a.m) || [81, 84, 88]).forEach((m, i) => { const f = 440 * Math.pow(2, (m - 69) / 12); S.tone(t + i * 0.055, 0.7, { f0: f, gain: 0.055, attack: 0.003, pan: -0.4 + i * 0.2, air: 0.7 }); S.tone(t + i * 0.055, 0.25, { f0: f * 2, gain: 0.018, attack: 0.002, air: 0.5 }); }); };
