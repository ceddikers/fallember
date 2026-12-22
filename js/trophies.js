'use strict';
// The Hearth's wall (polish, 2026-12-23). The Hearth was a few lines by the fire over an empty slab. Now the faces of the bosses and
// elites you have beaten hang beside the fire, in the order of the road, the optional bosses in gold, how many times on each; pointing at
// one says who it is. Under them, your records: the hardest hit and who struck it, the longest run of clean presses, the most
// clean blocks in one fight. Only what has happened is shown: nothing is on the wall until something has been beaten.

const Trophies = {
  // bosses first, then elites, in the order of the road (one for each name)
  list() {
    const key = Object.keys(Bank.seen || {}).reduce((n, k) => n + 1 + (Bank.seen[k].felled || 0) * 1000, 0); if (this.key === key && this.for === Bank.seen) return this.L;
    const seen = {}, felled = k => Object.keys(Bank.seen).filter(q => KITS[q] && sameFoe(q) === sameFoe(k)).reduce((n, q) => n + (Bank.seen[q].felled || 0), 0);
    const L = bookSorted().filter(k => (KITS[k].boss || ROAD_BOSS[k] || ELITE_KIND[k]) && !seen[sameFoe(k)] && (seen[sameFoe(k)] = true)).map(k => ({ k, n: felled(k), rank: ROAD_BOSS[k] ? 2 : KITS[k].boss ? 1 : 0 })).filter(q => q.n > 0);
    this.key = key; this.for = Bank.seen; return (this.L = L.filter(q => q.rank).concat(L.filter(q => !q.rank)));
  },
  recs() { const R = (Bank.story && Bank.story.records) || {}, out = []; if (R.hit) out.push(['Hardest hit', R.hit, R.by && R.by[0] === 'party' ? 'the whole party, counter' : R.by && KITS[R.by[0]] ? KITS[R.by[0]].name + (MOVES[R.by[1]] ? ', ' + MOVES[R.by[1]].name : R.by[1] === 'counter' ? ', counter' : '') : '']); if ((Bank.story || {}).bestRow >= 5) out.push(['Most clean in a row', Bank.story.bestRow, '']); if (R.blocks) out.push(['Most clean blocks in a fight', R.blocks, '']); return out; },
  any() { return this.list().length > 0 || this.recs().length > 0; },
  // as a fight of a run ends
  record(F) {
    if (!App.runKind || App.runKind === 'lesson' || !F.stats || typeof Bank === 'undefined' || !Bank.story) return;
    const R = Bank.story.records = Bank.story.records || {}, S = F.stats;
    if (S.best > (R.hit || 0)) { R.hit = S.best; R.by = S.bestBy || null; }
    if (S.perfect > (R.blocks || 0)) R.blocks = S.perfect;
  },
  draw(x, y, w, open) {
    const g = UI.g, L = this.list(), S = 26, gap = 5, cols = Math.floor((w + gap) / (S + gap)), m = App.mouse, recs = this.recs(); let tip = null;
    if (L.length) {
      uiText('BEATEN', x, y, { color: HY.hot[2], track: 2 }); y += 8;
      L.forEach((q, i) => {
        const age = open - 0.12 - i * 0.03; if (age <= 0) return;
        const cx = x + (i % cols) * (S + gap), cy = y + Math.floor(i / cols) * (S + gap + 1), k = uiMotion() ? uiEase(age, 0.16) : 1, hot = m && m[0] >= cx && m[0] < cx + S && m[1] >= cy && m[1] < cy + S, rim = q.rank === 2 ? '#ffc04a' : q.rank ? HY.hot[2] : '#6e5a62';
        if (!this.ready(q.k)) return;
        const yy = cy + Math.round((1 - k) * -8) - (hot ? 1 : 0);
        g.save(); g.globalAlpha = k;
        uiBox(cx - 1, yy - 1, S + 2, S + 2, hot ? '#fff2cc' : rim); uiBox(cx, yy, S, S, age < 0.1 ? '#fff2cc' : '#453642');
        g.beginPath(); g.rect(cx, yy, S, S); g.clip(); Portraits.draw({ kind: q.k, side: 'enemy', hp: 1, hpMax: 1, st: {} }, cx, yy, S); g.restore();
        if (q.n > 1) { const s = 'x' + q.n, sw = uiTextW(s) + 3; uiBox(cx + S - sw, yy + S - 8, sw, 8, '#120d0e'); uiText(s, cx + S - 1, yy + S - 1, { color: q.rank === 2 ? '#ffd27a' : HY.cream, align: 'right' }); }
        if (hot) tip = [q, cx, cy];
      });
      y += Math.ceil(L.length / cols) * (S + gap + 1) + 14;
    }
    if (recs.length && y < 270) {
      y = Math.max(y, 80); uiText('RECORDS', x, y, { color: HY.hot[2], track: 2 }); y += 13;
      for (const [name, n, by] of recs) { if (y > 282) break; uiText(name, x, y, { color: HY.body }); uiText(String(n), x + w, y, { color: '#ffd27a', align: 'right' }); if (by) uiText(by, x + w - uiTextW(String(n)) - 8, y, { color: HY.dim, align: 'right' }); y += 11; }
    }
    if (tip) {
      const [q, cx, cy] = tip, at = bookPlace(q.k), t1 = KITS[q.k].name, t2 = [q.rank === 2 ? 'Optional boss' : q.rank ? 'Boss' : 'Elite', at].filter(Boolean).join('  ·  '), t3 = q.n === 1 ? 'Beaten once.' : 'Beaten ' + q.n + ' times.', W = Math.max(uiTextW(t1), uiTextW(t2), uiTextW(t3)) + 20, tx = clamp(cx, 4, UW - W - 8);
      r2Panel(g, tx, cy + S + 5, W, 40, { lean: 6, col: '#120d0e' }); uiText(t1, tx + 10, cy + S + 17, { color: HY.gold }); uiText(t2, tx + 10, cy + S + 28, { color: HY.dim }); uiText(t3, tx + 10, cy + S + 38, { color: HY.body });
    }
  },
  // a face is drawn once and kept; no more than one new one a frame, so the wall never stops the picture
  ready(k) { const a = KITS[k].art; if (Portraits.cache[a]) return true; if (this.at === UIK.t) return false; this.at = UIK.t; try { Portraits.of({ kind: k }); } catch (e) { Portraits.cache[a] = { c: mk(1, 1)[0], w: 1, h: 1, ox: 0, oy: 0 }; } return true; },
};
