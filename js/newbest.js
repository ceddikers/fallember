'use strict';
// Your hardest hit yet (polish, 2026-12-23). The Hearth's wall keeps the hardest hit and the most clean blocks in one fight (js/trophies.js), but nothing
// said so when one was beaten. After a won fight that beat one, a strip under VICTORY runs from the old number up to the new, with who struck it and with what.

const NewBest = {
  F: null, B: null,
  // before the new record is written down (Trophies.record): what it beats
  note(F, R) {
    const S = F.stats, by = S.bestBy, who = by && (by[0] === 'party' ? 'The whole party' : KITS[by[0]] && KITS[by[0]].name), mv = by && (by[1] === 'counter' ? 'counter' : MOVES[by[1]] && MOVES[by[1]].name);
    F.newBest = R.hit >= 60 && S.best >= R.hit * 1.05 ? { name: 'NEW RECORD: BIGGEST HIT', was: R.hit, now: S.best, by: [who, mv].filter(Boolean).join('  ·  ') }
      : R.blocks >= 3 && S.perfect > R.blocks ? { name: 'NEW RECORD: CLEAN BLOCKS', was: R.blocks, now: S.perfect, by: 'in one fight' } : null;
  },
  get(F) { return F.over === 'won' && !(F.loreNew && F.loreNew.length) ? F.newBest || null : null; },          // (a learned move has that room to itself)
  draw(F, age, y) {
    const B = this.get(F); if (!B) return; const g = UI.g, still = !uiMotion(), at = 0.7 + (typeof GoodLoot !== 'undefined' ? GoodLoot.get(F).length : 0) * 0.2, q = age - at; if (q <= 0) return;
    const RUN = 0.55, r = still ? 1 : clamp((q - 0.12) / RUN, 0, 1), n = Math.round(lerp(B.was, B.now, 1 - (1 - r) ** 2)), done = q - 0.12 - RUN;
    if (!B.on) { B.on = true; Sfx.play('bestRun', 0, RUN); } if (r >= 1 && !B.hit) { B.hit = true; Sfx.play('bestHit'); }
    const T = bigText(String(B.now), 2, '#fff2cc', { outline: INK }), N = bigText(String(n), 2, r < 1 ? '#ffd27a' : done < 0.08 ? '#ffffff' : '#fff2cc', { outline: INK }), lw = uiTextW(B.name), sw = Math.max(uiTextW(B.by), uiTextW('was ' + B.was) + 0), w = 14 + lw + 12 + T.tw + 12 + sw + 14, x = Math.round(AW / 2 - w / 2);
    const k = still ? 1 : easeOut(clamp(q / 0.14, 0, 1)), jolt = !still && done > 0 && done < 0.2 ? Math.round(Math.sin(done / 0.2 * Math.PI) * 3) : 0;
    g.save(); g.globalAlpha *= k; g.translate(Math.round((1 - k) * -40), 0);
    slab(g, x - jolt, y, w + jolt * 2, 24, 6, done > 0 && done < 0.09 ? 'rgba(130,66,24,0.96)' : 'rgba(18,10,9,0.92)'); g.fillStyle = HY.gold; g.fillRect(x + 5, y + 23, Math.round((w - 11) * (still ? 1 : r)), 1);
    uiText(B.name, x + 14, y + 15, { color: HY.gold, edge: 'line' });
    popWord(g, String(n), x + 14 + lw + 12 + T.tw - N.tw, y + 4 - jolt, 2, r < 1 ? 9 : done, r < 1 ? '#ffd27a' : done < 0.08 ? '#ffffff' : '#fff2cc', null, { outline: INK });
    const rx = x + 14 + lw + 12 + T.tw + 12; uiText(B.by, rx, y + 10, { color: HY.body, edge: 'line' }); uiText('was ' + B.was, rx, y + 20, { color: HY.dim, edge: 'line' });
    if (!still && done > 0 && done < 0.5) { const cx = x + 14 + lw + 12 + T.tw / 2; for (let j = 0; j < 14; j++) { const a = -Math.PI * (0.05 + 0.9 * (j + hash2(j, 3, 51)) / 14), v = 60 + 70 * hash2(j, 4, 51), d = v * done * (1.25 - done); g.globalAlpha = 1 - done / 0.5; g.fillStyle = j % 3 ? '#ffd27a' : '#fff6dc'; g.fillRect(Math.round(cx + Math.cos(a) * (d + T.tw * 0.4)), Math.round(y + 8 + Math.sin(a) * d), 2, j % 2 ? 2 : 1); } }
    g.restore();
  },
};
{ const r0 = Trophies.record; Trophies.record = function (F) { if (App.runKind && App.runKind !== 'lesson' && F.stats && Bank.story) NewBest.note(F, Bank.story.records || {}); return r0.apply(this, arguments); }; }
Object.assign(SOUNDS, {
  bestRun(S, t, len) { for (let i = 0; i < 9; i++) S.pluck(t + 0.12 + len * (1 - Math.sqrt(1 - i / 9)), { f: sfxNote(392, [0, 2, 4, 7, 9, 12, 14, 16, 19][i]), gain: 0.03 + i * 0.004, dur: 0.12 }); },
  bestHit(S, t) { S.thump(t, { f0: 190, f1: 70, dur: 0.16, gain: 0.22 }); [0, 7, 12, 16].forEach((n, i) => S.pluck(t + 0.01 + i * 0.045, { f: sfxNote(587, n), gain: 0.085, dur: 0.5 })); },
});
