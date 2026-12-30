'use strict';
// How close it was (polish, 2026-12-23). A lost fight said DEFEATED and nothing else, whether the boss had all its health left or a sliver. Now its face is on
// the banner, its health runs down from full to where the party left it, and it says so when that is the closest you have come to beating
// it. Across from it: the move that hurt the party most. Kept in the save: the closest to each elite and boss (story.near), and how
// many times a run was lost to it (story.tries), so the first win can say which try it was (js/winplaque.js).

const HowClose = {
  F: null, P: null,
  // how much of it is left, 0 to 1 (Nobody has four forms, one after another, each with its own health)
  left(u) { const h = clamp(Math.max(0, u.hp) / u.hpMax, 0, 1), n = /^nobody/.test(u.kind) ? KITS[u.kind].four ? 4 : KITS[u.kind].form || 1 : 0; return n ? (4 - n + h) / 4 : h; },
  get(F) {
    if (!F || F.over !== 'lost' || F.nobFake) return null; if (this.F === F) return this.P;
    this.F = F; this.P = null; this.hit = false; this.took = 0; const yard = typeof YardBoss !== 'undefined' && !!YardBoss.on, run = !!Run.s && !!App.runKind && App.runKind !== 'lesson' && !yard; if (!run && !yard) return null;
    const E = F.units.filter(u => u.side === 'enemy' && KITS[u.kind] && !KITS[u.kind].thing), rank = u => foeRank(u.kind, App.yardKind || App.runKind || ''), top = Math.max(0, ...E.map(rank)), L = top ? E.filter(u => rank(u) === top) : E, up = L.filter(u => u.hp > 0); if (!up.length) return null;
    const all = L.reduce((s, u) => s + u.hpMax, 0), share = L.reduce((s, u) => s + this.left(u) * u.hpMax, 0) / all, pct = Math.max(1, Math.round(share * 100)), id = sameFoe(up[0].kind), S = Bank.story, H = F.stats && F.stats.hurtBy;
    const P = this.P = { k: up[0].kind, name: up.length === 1 ? KITS[up[0].kind].name : up.length + ' of ' + L.length + ' still standing', share, pct, top, was: 0, best: false, hurt: H && MOVES[H[0]] && F.stats.hurt > 0 ? [MOVES[H[0]].name, F.stats.hurt] : null };
    P.practice = run && this.ends() && !!P.hurt && !!F.def?.enemies?.length;
    if (top && S) {
      const N = S.near = S.near || {}; P.was = N[id] || 0; P.best = P.was > 0 && pct < P.was; if (!P.was || pct < P.was) N[id] = pct;
      if (run) { const T = S.tries = S.tries || {}; T[id] = (T[id] || 0) + 1; }
      Bank.save();
    }
    if (run && S && this.ends()) { S.lostRow = (S.lostRow || 0) + 1; Bank.save(); }
    return P;
  },
  // Easier timing, offered: nothing in the game said the setting was there. After two runs lost in a row, one key on this screen makes the press windows a step wider (R).
  EASIER: { strict: 'normal', normal: 'generous', generous: 'assist' },
  ends() { const s = Run.s; return !!s && !s.duel && !s.roadAfter; },
  // Remember just the losing encounter. A report can name a bigger hit from
  // an earlier battle, and a summoned attacker might already have left.
  practice(F, s, kind) {
    const d = F.def;
    if (!this.ends() || !d?.enemies?.length || !['fight', 'elite', 'boss'].includes(kind)) return;
    const move = F.stats?.hurtBy?.[0], foes = d.enemies.map(e => ({ ...e })), kinds = foes.map(e => e.kind);
    const foe = F.stats?.hurtFoe || kinds.find(k => KITS[k]?.moves?.includes(move));
    if (foe && KITS[foe] && YardDrill.moves(foe).includes(move)) return { foe, move };
    // Some attacks need the whole formation, a board or a phase change.
    const enc = { name: d.name || KITS[kinds[0]].name, field: d.field, kinds, solo: d.heroes?.length === 1 && !d.bench?.length,
      companyAll: d.companyAll, calm: !d.rule };
    return { act: s.act || 1, kind, enc, foes, afterLoss: true };
  },
  offer() { const F = App.F; return !!F && F.over === 'lost' && !!App.runKind && App.runKind !== 'lesson' && this.ends() && this.F === F && ((Bank.story && Bank.story.lostRow) || 0) >= 2 && !!this.EASIER[Settings.windows] && !this.took; },
  easier() { if (!this.offer()) return false; Settings.windows = this.EASIER[Settings.windows]; Store.save(); this.took = App.wall; Sfx.play('ui'); return true; },
  tookLine() { return this.took && this.F === App.F ? 'Timing windows: ' + Settings.windows[0].toUpperCase() + Settings.windows.slice(1) + '. Change this setting in Options.' : ''; },
  // the line on the end screen (js/runend.js)
  line(P) { return P ? (/standing$/.test(P.name) ? P.name.replace(/^(\d+) of (\d+)/, (m, a, b) => a + ' of ' + b + ' enemies were') + '.' : P.name + ' had ' + P.pct + '% HP left.') : ''; },
  draw(F, age) {
    const P = this.get(F); if (!P) return; const g = UI.g, still = !uiMotion(), q = still ? 9 : age - 0.3; if (q <= 0) return;
    const S = 36, x = 22, y = 97, k = clamp(q / 0.2, 0, 1), col = P.top === 3 ? '#ffc04a' : P.top === 2 ? HY.hot[2] : '#a08a92', tx = x + S + 10, W = 112;
    g.save(); g.globalAlpha *= k; g.translate(Math.round((1 - easeOut(k)) * -14), 0);
    g.save(); g.translate(x + S / 2, y + S / 2); g.rotate(-0.05); g.translate(-S / 2, -S / 2); g.fillStyle = '#0a0709'; g.fillRect(-3, -3, S + 6, S + 6); g.fillStyle = col; g.fillRect(-2, -2, S + 4, S + 4); g.fillStyle = '#2a1e28'; g.fillRect(0, 0, S, S);
    g.beginPath(); g.rect(0, 0, S, S); g.clip(); Portraits.draw({ kind: P.k, side: 'enemy', hp: 1, hpMax: 1, st: {} }, 0, 0, S); g.restore();
    uiText(P.name, tx, y + 12, { color: HY.cream, edge: 'line' });
    // its health: full, then down to what the party left of it, slowing as it gets there
    const D = 0.35 + 0.95 * (1 - P.share), r = clamp((q - 0.35) / D, 0, 1), v = lerp(1, P.share, 1 - Math.pow(1 - r, 2.4)), done = q - 0.35 - D, kick = !still && done > 0 && done < 0.18 ? Math.round(Math.sin(done * 80) * 2 * (1 - done / 0.18)) : 0;
    uiBar(tx + kick, y + 18, W, 5, v, r < 1 ? HY.hot[1] : HY.scarf); if (r > 0 && r < 1) uiBox(tx + Math.round(W * v) - 1, y + 17, 2, 7, '#fff2cc');
    if (r < 1 && !still) { const n = Math.floor(v * 24); if (n !== this.tick) { this.tick = n; Sfx.play('closeTick', 0, v); } }
    uiText(Math.max(1, Math.round(v * 100)) + '% left', tx + kick, y + 35, { color: done >= 0 && done < 0.12 ? '#ffffff' : HY.body, edge: 'line' });
    if (done >= 0) {
      if (!this.hit) { this.hit = true; if (!still) Sfx.play('closeEnd', 0, P.best ? 1 : 0); }
      const a = clamp(done / 0.14, 0, 1), sx = tx + uiTextW(P.pct + '% left') + 10; g.save(); g.globalAlpha *= a;
      if (P.best) uiText('CLOSEST YET', sx + Math.round((1 - easeOut(a)) * 12), y + 35, { color: '#ffe08c', edge: 'line', track: 1 }); else if (P.was) uiText('closest ' + P.was + '%', sx, y + 35, { color: HY.dim, edge: 'line' });
      g.restore();
    }
    g.restore();
    if (P.practice && !this.took && !this.offer()) {
      uiText('Practice is available on the results screen.', AW / 2, 174, { color: HY.gold, edge: 'line', align: 'center' });
    }
    // what hurt the most
    const h = clamp((q - 0.25) / 0.2, 0, 1); if (P.hurt && h > 0) { const rx = AW - 22 + Math.round((1 - easeOut(h)) * 14); g.save(); g.globalAlpha *= h; uiText('HARDEST ENEMY ATTACK', rx, y + 9, { color: HY.dim, edge: 'line', track: 1, align: 'right' }); uiText(P.hurt[0], rx, y + 22, { color: '#ffb08a', edge: 'line', align: 'right' }); uiText(P.hurt[1] + ' damage in one attack', rx, y + 35, { color: HY.body, edge: 'line', align: 'right' }); g.restore(); }
  },
};
{
  const af = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const P = HowClose.get(F);
    if (P && this.s) this.s.fellTo = HowClose.line(P);
    if (F.over === 'lost' && this.s && !this.s.result) this.s.yardPractice = HowClose.practice(F, this.s, kind);
    if (F.over === 'won' && kind === 'boss' && Bank.story) Bank.story.lostRow = 0;
    return af.apply(this, arguments);
  };
}
Object.assign(SOUNDS, {
  closeTick(S, t, v) { S.tone(t, 0.05, { f0: 150 + 190 * (v || 0), gain: 0.05, type: 'triangle' }); },
  closeEnd(S, t, best) { S.thump(t, { f0: 130, f1: 52, dur: 0.2, gain: 0.22 }); if (best) [0, 5, 9].forEach((n, i) => S.pluck(t + 0.08 + i * 0.07, { f: sfxNote(494, n), gain: 0.05, dur: 0.6 })); },
});
