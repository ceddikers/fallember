'use strict';
// Good play, good loot (polish, 2026-12-23). Three things a player does in a fight make its enemies drop more (DROP_SKILL, js/items.js), and the
// game never said so: nobody hurt (every enemy drops twice), an enemy finished while its stagger bar is broken (its rare chance doubled), and
// counters (each adds to its rare chance). Each one earned is now struck on under VICTORY, one after another, before the drops fly out.

const GoodLoot = {
  F: null, L: [],
  ART: {
    safe: { pal: { a: '#ffffff', b: '#ffd0a0', c: '#ff8a5a', d: '#b83a3a', e: '#6a1a2a' }, rows: ['..bb...bb..', '.baac.ccdd.', 'baaccccccdd', 'bacccccccde', 'bccccccccde', '.cccccccde.', '..ccccdde..', '...cddde...', '....dee....', '.....e.....'] },
    broke: { pal: { a: '#fff6d8', b: '#ffd06a', c: '#d8862a', d: '#7a3a1a', x: '#1a0c0a' }, rows: ['aabbbxbbbcc', 'abbbxbbbbcd', 'abbbbxbbbcd', 'abbbxxbbccd', '.bbbbxxbcd.', '.bbbxbbbcd.', '..bbbxbcd..', '...bxbcd...', '....bcd....', '.....d.....'] },
    counter: { pal: { a: '#ffffff', b: '#c8d8f0', c: '#7a90b8', h: '#e89a3a', i: '#8a4a1a' }, rows: ['aa.......aa', 'aba.....aba', '.bba...abb.', '..bba.abb..', '...bbabb...', '....bbc....', '.h.bbcbc.h.', '..hbc.cbh..', '.hhh...hhh.', 'ii.h...h.ii'] },
  },
  icon(id, x, y) {
    const A = this.ART[id], R = A.rows, at = (i, j) => R[j] && R[j][i] && R[j][i] !== '.';
    for (let j = -1; j <= R.length; j++) for (let i = -1; i <= 11; i++) if (!at(i, j) && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) uiPx(x + i, y + j, '#0a0607');
    R.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') uiPx(x + i, y + j, A.pal[r[i]]); });
  },
  // what this fight earned (runs only: nothing drops in a lesson or in the Yard)
  earned(F) {
    if (!Run.s || !App.runKind || App.runKind === 'lesson' || Run.s.duel || F.qsAwayEnd || F.nobFake || (typeof YardBoss !== 'undefined' && YardBoss.on)) return [];
    const E = F.units.filter(u => u.side === 'enemy' && u.kind && (DROPS_OF[u.kind] || []).length); if (!E.length) return [];
    const L = [], br = E.filter(u => u.fellBroken).length, co = E.reduce((n, u) => n + (u.countered || 0), 0);
    if (F.stats && !F.stats.taken) L.push(['safe', 'NOBODY HURT', 'Every enemy drops twice']);
    if (br) L.push(['broke', br > 1 ? br + ' BEATEN WHILE BROKEN' : 'BEATEN WHILE BROKEN', 'Rare drop chance x2']);
    if (co) L.push(['counter', co > 1 ? co + ' COUNTERS' : 'COUNTER', 'Better rare drop chance']);
    return L;
  },
  get(F) { if (this.F !== F) { this.F = F; this.L = this.earned(F).map(r => ({ id: r[0], name: r[1], says: r[2] })); if (this.L.length && Bank.story) Bank.story.goodloot = true; } return this.L; },
  // y: the top of the row; age: seconds since VICTORY
  draw(F, age, y) {
    const L = this.get(F); if (!L.length) return; const g = UI.g, still = !uiMotion(), gap = 8, W = L.map(c => 25 + Math.max(uiTextW(c.name), uiTextW(c.says)) + 8), all = W.reduce((a, b) => a + b, 0) + gap * (L.length - 1); let x = Math.round(AW / 2 - all / 2);
    L.forEach((c, i) => {
      const w = W[i], q = age - 0.5 - i * 0.2, x0 = x; x += w + gap; if (q <= 0) return;
      if (!c.hit) { c.hit = true; Sfx.play('goodPlay', 0, i); }
      const k = still ? 1 : clamp(q / 0.1, 0, 1), sc = 1 + 0.6 * (1 - easeIn(k)), lit = q > 0.1 && q < 0.2;
      g.save(); g.globalAlpha *= k; g.translate(x0 + w / 2, y + 12); g.scale(sc, sc); g.translate(-w / 2, -12);
      slab(g, 0, 0, w, 25, 5, lit ? 'rgba(120,60,24,0.95)' : 'rgba(18,10,9,0.9)'); g.fillStyle = lit ? '#fff2cc' : HY.gold; g.fillRect(4, 24, w - 9, 1);
      const hop = !still && q > 0.1 && q < 0.34 ? -Math.round(Math.sin((q - 0.1) / 0.24 * Math.PI) * 3) : 0; this.icon(c.id, 9, 7 + hop);
      uiText(c.name, 25, 10, { color: lit ? '#ffffff' : HY.gold, edge: 'line', track: 0 }); uiText(c.says, 25, 20, { color: HY.body, edge: 'line' });
      g.restore();
      // a few sparks off its top edge as it lands
      if (!still && q > 0.1 && q < 0.5) { const d = q - 0.1; for (let j = 0; j < 8; j++) { const a = -Math.PI * (0.1 + 0.8 * (j + hash2(j, i, 41)) / 8), v = 40 + 50 * hash2(j, i, 42), r = v * d * (1.3 - d); g.globalAlpha = 1 - d / 0.4; g.fillStyle = j % 2 ? '#ffd27a' : '#fff6dc'; g.fillRect(Math.round(x0 + w / 2 + Math.cos(a) * (r + w * 0.3)), Math.round(y + 6 + Math.sin(a) * r), 2, 1); } g.globalAlpha = 1; }
    });
  },
};
Object.assign(SOUNDS, { goodPlay(S, t, i = 0) { S.thump(t, { f0: 240, f1: 110, dur: 0.09, gain: 0.16 }); [0, 7].forEach((n, j) => S.pluck(t + 0.02 + j * 0.06, { f: sfxNote(587, n + [0, 2, 4][i % 3]), gain: 0.09 })); } });
// (in the Glossary once the first one is earned)
{ const at = GLOSSARY.findIndex(e => e.id === 'pack'), e = { id: 'goodloot', name: 'Better drops', when: () => typeof Bank !== 'undefined' && Bank.story && Bank.story.goodloot, short: 'Fight well and enemies drop more.',
  full: 'Three things make enemies drop more. Win without anyone losing HP, and every enemy drops twice. Beat an enemy while its stagger bar is broken, and its chance to drop rare materials doubles. Each counter you land on an enemy adds a little to that chance too.' }; if (at >= 0) { GLOSSARY.splice(at + 1, 0, e); GLOSS.goodloot = e; } }
