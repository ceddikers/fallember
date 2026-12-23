'use strict';
// Studied (polish, 2026-12-23). A clean Study lets Tess learn an enemy's best move, and all that showed was an icon three pixels high under its
// name. Now her eye is seen on it: four corners close in round it, a line runs down it from head to foot, the word is said, and under it
// what happens next. When it then uses the move she is waiting for, the corners snap shut on it again.

const StudyMark = {
  L: [], F: null,
  add(V, u, t, again) { if (this.F !== V.F) { this.F = V.F; this.L = []; } this.L = this.L.filter(q => q.u !== u); this.L.push({ u, t0: t, again }); },
  has(u) { const L = LORE[u.kind]; return L ? ((KITS.archer.lore || []).includes(L.move) || ((Bank.lore || {}).archer || []).includes(L.move) ? 'known' : 'new') : ''; },
  draw(g, t) {
    if (this.F !== View.F) return; const C = ['#ffffff', '#c8f4a0', '#6ab83a', '#2c5a1e'];
    this.L = this.L.filter(q => t - q.t0 < (q.again ? 0.75 : 1.3));
    for (const q of this.L) {
      const v = View.of(q.u), s = t - q.t0, end = q.again ? 0.55 : 1.1; if (!v || s < 0 || q.u.down) continue;
      const still = !uiMotion(), tall = clamp((v.art && v.art.tall) || 46, 30, 120), half = clamp(Math.max((v.art && v.art.wide) || 0, tall * 0.55) * 1.3, 20, 92), k = still ? 1 : easeOut(clamp(s / 0.16, 0, 1)), gap = (1 - k) * 34 + (s > end && !still ? (s - end) * 40 : 0), y0 = v.y + (v.lift || 0) - (q.u.kind === 'duskwing' ? 20 : 0), x1 = Math.round(v.x - half - gap), x2 = Math.round(v.x + half + gap), y1 = Math.round(y0 - tall - 4 - gap), y2 = Math.round(y0 + 5 + gap * 0.5), n = 9;
      g.globalAlpha = clamp(s / 0.06, 0, 1) * (s > end ? 1 - (s - end) / 0.2 : 1); const lit = s > 0.14 && s < 0.2;
      for (const [x, y, dx, dy] of [[x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]]) for (const [o, c] of [[1, C[3]], [0, lit ? C[0] : C[1]]]) { g.fillStyle = c; g.fillRect(Math.min(x, x + dx * n) + o, y + o, n + 1, 2); g.fillRect(x + o, Math.min(y, y + dy * n) + o, 2, n + 1); }
      // the line down it, with a short fading trail over it
      const p = (s - 0.2) / 0.5; if (!q.again && !still && p > 0 && p < 1) { const y = Math.round(lerp(y1 + 3, y2 - 2, smooth(p))); for (let j = 0; j < 12; j++) { g.globalAlpha = (1 - j / 12) * 0.55; g.fillStyle = C[j < 1 ? 0 : j < 4 ? 1 : 2]; g.fillRect(x1 + 5, y - j, x2 - x1 - 9, 1); } }
    }
    g.globalAlpha = 1;
  },
};
{
  const on0 = View.on, im0 = View.drawImpact;
  View.on = function (e) {
    const r = on0.apply(this, arguments);
    if (e.type === 'studied') {
      const u = e.unit, t = e.t + 0.3, h = StudyMark.has(u), n = KITS.archer.name; StudyMark.add(this, u, t, false); Sfx.play('studyMark', 0.3);
      this.num(u, null, 0, 'STUDIED', 'haste', t + 0.15, {}); (this.sayLines = this.sayLines || []).push({ u, text: h === 'new' ? n + ' is waiting for its special move' : h === 'known' ? n + ' already knows its special move' : n + ' has nothing to learn from it', t0: t + 0.5, life: 2, color: '#c8f4a0', plain: true });
    }
    // the move she waits for: while she stands and has it still to learn
    else if (e.type === 'act' && e.act && e.act.actor.studied && !e.act.actor.loreTold && e.act.actor.side === 'enemy' && LORE[e.act.actor.kind] && LORE[e.act.actor.kind].from === e.act.id && StudyMark.has(e.act.actor) === 'new' && this.F.units.some(q => q.kind === 'archer' && !q.down)) { StudyMark.add(this, e.act.actor, e.t + 0.05, true); Sfx.play('studyMark', 0.05, 1); }
    // it used it, and she is still on her feet: she has it, if the fight is won
    else if (e.type === 'actEnd' && e.act && e.act.actor.studied && LORE[e.act.actor.kind] && LORE[e.act.actor.kind].from === e.act.id && this.F.lore && this.F.lore[e.act.actor.kind] && StudyMark.has(e.act.actor) === 'new' && !e.act.actor.loreTold) {
      const u = this.F.units.find(q => q.kind === 'archer' && q.side === 'hero' && !q.down); if (u) { e.act.actor.loreTold = true; (this.sayLines = this.sayLines || []).push({ u, text: 'Saw it! Win the fight to learn it', t0: e.t + 0.1, life: 2.2, color: '#c8f4a0', plain: true, under: true }); }
    }
    return r;
  };
  View.drawImpact = function (g, t) { im0.apply(this, arguments); g.save(); StudyMark.draw(g, t); g.restore(); };
}
// two dry clicks as the corners shut, and a page turning
Object.assign(SOUNDS, { studyMark(S, t, again = 0) { for (const d of [0.1, 0.16]) { S.burst(t + d, { dur: 0.018, f: 3800, type: 'highpass', gain: 0.16 }); S.tone(t + d, 0.09, { f0: d > 0.12 ? 1568 : 1175, gain: 0.05, attack: 0.002, air: 0.3 }); } if (!again) S.noise(t + 0.24, 0.4, { filter: 'bandpass', f0: 1200, f1: 3200, gain: 0.03, attack: 0.1 }); } });
