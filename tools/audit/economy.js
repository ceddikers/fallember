// What a whole cleared area gives, and which recipes it can pay for. A: { runs: per area }. Walks real maps, rolls the real drops (won fights, no luck from playing well).
// Rows: per area the stops on the way, gold, embers, materials a run; then every recipe with the fewest runs of any one area that pays for it on average; then materials nothing uses.
async (S, N, A) => {
  const out = [], M = A.runs || 60, got = {}, sum = {};
  for (const area of [1, 2, 3]) {
    const G = got[area] = {}, T = sum[area] = { fights: 0, elites: 0, treasure: 0, shops: 0, rests: 0, events: 0, other: 0, gold: 0, embers: 0, prints: 0, relics: 0, boons: 0 };
    for (let k = 0; k < M; k++) {
      const r = makeRng(k * 77 + area), s = AU.run({ act: 1, area, party: area > 1 ? ['mage', 'duelist'] : ['mage'], bench: area > 1 ? ['archer', 'healer'] : [] }); Bank.story.metMage = true; if (!A.first) Bank.story['cleared' + area] = true;          // (A.first: the set maps of a first visit)
     
      s.seed = k * 131 + 17; s.r = makeRng(s.seed);
      for (const act of [1, 2, 3]) {
        s.act = 3 * (area - 1) + act; const map = actMap(s); s.map = map; s.at = null;
        for (;;) {
          const nx = Run.next(); if (!nx.length) break; let n = nx[Math.floor(r() * nx.length)]; const el = nx.find(q => q.type === 'elite'); if (el && r() < 0.6) n = el;
          s.at = n.id; s.n++; Run.reveal(n); let kind = n.type;
          if (kind === 'fight' || kind === 'elite' || kind === 'boss') {
            const pool = kind === 'fight' ? actPool(s, n.row <= 2 ? 'early' : 'late') : actPool(s, kind), E = n.enc || pool[Math.floor(s.r() * pool.length)], foes = E.kinds.map(q => ({ kind: q }));
            const D = dropsFor(r, foes, kind, false, Run.have()); T[kind === 'elite' ? 'elites' : kind === 'boss' ? 'other' : 'fights']++; T.boons++; T.gold += kind === 'fight' ? 13 : 34; T.embers += D.embers;
            for (const [id, c] of D.items) { if (ITEMS[id].kind === 'print') T.prints++; else if (ITEMS[id].kind === 'relic') T.relics++; else G[id] = (G[id] || 0) + c; }
          } else if (kind === 'treasure') { T.treasure++; T.gold += 26; T.boons++; for (let i = 0, c = 1 + Math.floor(r() * 2); i < c; i++) { const L = area >= 2 ? ESSENCES.concat(['emberShard', 'stormGlass']) : ESSENCES, id = L[Math.floor(r() * L.length)]; G[id] = (G[id] || 0) + 1; } if (r() < RELIC_TREASURE) T.relics++; }
          else T[{ shop: 'shops', rest: 'rests', event: 'events' }[kind] || 'other']++;
          if (kind === 'boss') break;
        }
      }
    }
    for (const id in G) G[id] /= M; for (const k in T) T[k] = +(T[k] / M).toFixed(1);
    out.push('AREA ' + area + ' a run: ' + JSON.stringify(T)); out.push('  ' + Object.entries(G).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v.toFixed(2)).join(', '));
  }
  const used = new Set();
  for (const id in GEAR) { const g = GEAR[id]; if (!g.needs) continue; const best = [1, 2, 3].map(a => Math.max(...g.needs.map(([m, c]) => { used.add(m); return got[a][m] ? c / got[a][m] : 999; }))), b = Math.min(...best); out.push('RECIPE t' + g.rar + ' ' + id + ': ' + (b >= 999 ? 'NOT FROM ANY ONE AREA ' + g.needs.map(([m, c]) => m + 'x' + c + '=' + [1, 2, 3].map(a => (got[a][m] || 0).toFixed(2)).join('/')).join(' ') : b.toFixed(1) + ' runs of area ' + (best.indexOf(b) + 1)) + ', embers ' + g.embers + ' = ' + (g.embers / sum[Math.max(1, best.indexOf(b) + 1)].embers).toFixed(1) + ' runs'); }
  out.push('UNUSED MATERIALS: ' + Object.keys(ITEMS).filter(id => ['part', 'essence', 'trophy', 'core'].includes(ITEMS[id].kind) && !used.has(id)).map(id => id + ' (' + (ITEMS[id].from || '') + ', ' + [1, 2, 3].map(a => (got[a][id] || 0).toFixed(1)).join('/') + ')').join(', '));
  return out;
}
