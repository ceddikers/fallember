// node tools/audit.js tools/audit/progression.js out.json 1 '{"n":300}'
// Walk generated roads with the whole roster unlocked. Assume every map
// fight is won, and omit optional event fights, lessons, the Arena and drops.
// Each comparison uses the same roads. A reserve joins at the start of act 3.
async (S, N, A) => {
  if (S) return [];
  const n = A?.n || 30, paths = [], results = [];
  const share = Levels.benchShare, save = Bank.save, cleared = Bank.story.cleared6;
  Bank.save = () => {};
  function route(s, seed) {
    s.seed = seed;
    s.r = makeRng(seed);
    s.map = actMap(s);
    s.at = null;
    s.path = [];
    s.n = 0;
    const fights = [];
    while (s.path.length < mapRows(s.map)) {
      const next = Run.next();
      if (!next.length) break;
      const node = next[Math.floor(s.r() * next.length)];
      Run.reveal(node);
      s.at = node.id;
      s.path.push(node.id);
      s.n++;
      if (!['fight', 'boss', 'elite'].includes(node.type)) continue;
      const early = node.row <= Math.floor((mapRows(s.map) - 2) / 3);
      const pool = actPool(s, node.type === 'fight' ? early ? 'early' : 'late' : node.type);
      const enc = node.enc || pool[Math.floor(s.r() * pool.length)];
      const units = [{ kind: 'hero', side: 'hero' }, ...enc.kinds.map(kind => ({ kind, side: 'enemy' }))];
      const bench = s.act >= 3 ? [{ kind: 'healer', side: 'hero' }] : [];
      fights.push({ type: node.type, units, bench, def: { area: areaOf(s), act: actNo(s) } });
    }
    if (fights.at(-1)?.type !== 'boss') throw new Error('No boss at the end of act ' + s.act);
    return fights;
  }
  // Only XP is accumulated. Skip stat rolls, upgrade choices and their UI.
  function credit(F, participated) {
    if (F.bench.length) F.bench[0].fought = participated;
    const xp = Levels.xpOf(F, F.type);
    for (const kind in xp) {
      const u = Levels.own(kind);
      u.xp += xp[kind];
      while (u.lv < LV_MAX && u.xp >= lvNeed(u.lv)) {
        u.xp -= lvNeed(u.lv);
        u.lv++;
      }
      if (u.lv === LV_MAX) u.xp = 0;
    }
    return xp.hero;
  }
  const mean = sum => +(sum / n).toFixed(3);
  try {
    for (let area = 1; area <= 6; area++) Bank.story['cleared' + area] = true;
    for (let act = 1; act <= 18; act++) {
      const s = AU.run({ act: (act - 1) % 3 + 1, area: Math.ceil(act / 3),
        party: ['mage', 'duelist', 'archer', 'healer'] });
      paths[act] = Array.from({ length: n }, (_, i) => route(s, 93563 * i + act * 71 + 5));
    }
    for (const mode of ['old', 'reserve', 'swaps']) {
      Levels.benchShare = mode === 'old' ? () => LV_BENCH : share;
      const totals = paths.map(() => ({ hero: 0, ally: 0, xp: 0 }));
      let clears = 0, reserve = 0;
      for (let i = 0; i < n; i++) {
        // Reuse the generated maps, but the campaign pays first-clear XP.
        Bank.story.cleared6 = false;
        Bank.lv = {};
        Levels.own('hero');
        for (let act = 1; act <= 18; act++) {
          if (act === 3) Levels.own('healer');
          const t = totals[act];
          for (const F of paths[act][i]) t.xp += credit(F, mode === 'swaps');
          t.hero += Levels.level('hero');
          if (act >= 3) t.ally += Levels.level('healer');
        }
        // 'old' retains both the previous bench share and previous finale payout.
        Bank.story.cleared6 = mode !== 'old';
        Bank.lv = { hero: AU.at('hero', LV_ROAD), healer: AU.at('healer', LV_ROAD) };
        let runs = 0;
        while (Levels.level('hero') < LV_MAX) {
          for (let act = 16; act <= 18; act++)
            for (const F of paths[act][(i + runs * 41) % n]) credit(F, mode === 'swaps');
          if (++runs > 100) throw new Error('Level cap not reached');
        }
        clears += runs;
        reserve += Levels.level('healer');
      }
      for (let act = 1; act <= 18; act++) {
        const t = totals[act];
        results.push({ mode, act, hero: mean(t.hero), ally: act >= 3 ? mean(t.ally) : null, xp: mean(t.xp) });
      }
      results.push({ mode, clears: mean(clears), hero: LV_MAX, ally: mean(reserve) });
    }
    return results;
  } finally {
    if (cleared === undefined) delete Bank.story.cleared6;
    else Bank.story.cleared6 = cleared;
    Levels.benchShare = share;
    Bank.save = save;
  }
}
