'use strict';
// The end of a run (polish, 2026-12-23): area cleared, home early, or fallen with nothing left to choose. The party's pictures used to stand
// on top of the words, the button ran through them, and a long list of things to bring home slid under the lines below. Now the left
// half shows what the run was worth and names the best finds; the right half is the
// party's, with the morning light behind them when the area is cleared. The first Space finishes the reveal, the next goes home.

// The same list lets you choose one unit after a loss and inspect the haul
// afterwards. The second visit reads home.items, never the discarded pack.
const RunLoot = {
  per: 8,
  active() { return RunUI.mode === 'over' && !!Run.s?.home && (Run.s.home.pick > 0 || RunUI.fullLoot); },
  toggle(index = 0) {
    if (RunUI.mode !== 'over' || Run.s.home?.pick || !Run.s.home?.items.length) return;
    RunUI.fullLoot = !RunUI.fullLoot;
    RunUI.sel = RunUI.fullLoot ? index : 0;
    RunEnd.reportN = null; RunEnd.skip = RunUI.n; RunEnd.clearTargets();
    this.recipe = 0; Sfx.play(RunUI.fullLoot ? 'ui' : 'uiBack');
  },
  layout(rows) {
    const n = rows.length, pages = Array.from({ length: Math.ceil(n / this.per) }, (_, i) => i * this.per);
    const page = Math.floor(clamp(RunUI.sel, 0, n - 1) / this.per), first = pages[page];
    const ys = rows.map((_, i) => i >= first && i < first + this.per ? 105 + (i - first) * 24 : null);
    const L = { X: 16, W: 280, pages, page, first, ys, h: rows.map(() => 21), slope: 0, level: true,
      rowAt: (x, y) => r2RowAt(L, x, y, RunUI.fullLoot ? 99 : RunEnd.age()) };
    return L;
  },
  page(d) {
    const L = RunUI.layout(), n = L.pages.length;
    if (n < 2) return;
    RunUI.sel = L.pages[(L.page + d + n) % n]; Sfx.play('uiMove');
  },
  // Run.endRun has already deposited the embers and the safe materials.
  // Only the selected unit can still be added. A print left behind cannot
  // teach a recipe, even if it is in the same stack list as a material.
  // During a run, project a successful return. Results already include
  // everything banked, so they must never add the pack a second time.
  recipes(id, picking, run = null) {
    const I = ITEMS[id], found = [];
    const pack = run && !run.result ? run.pack : null;
    const add = (name, cost) => {
      const lines = (cost.needs || []).map(([part, need]) =>
        [itemShown(part), (Bank.items[part] || 0) + (pack?.[part] || 0) + (picking && part === id ? 1 : 0), need, part === id]);
      if (cost.embers) lines.push(['Embers', Bank.embers + (pack ? run.embers : 0), cost.embers]);
      const missing = lines.reduce((n, [, have, need]) => n + (have < need ? 1 : 0), 0);
      const helps = !!picking && lines.some(([, have, need, own]) => own && have <= need);
      found.push({ name, lines, missing, helps });
    };
    if (I.kind === 'print') add(GEAR[I.gear].name, GEAR[I.gear]);
    else if (!I.gear) {
      for (const k in GEAR) {
        const G = GEAR[k];
        if (pack && G.who && G.who !== 'hero' && !rosterOpen(G.who) && !run.party?.some(p => p.kind === G.who)) continue;
        if (!G.relic && !G.base && (Bank.knows(k) || pack?.['bp_' + k]) && G.needs?.some(([part]) => part === id)) add(G.name, G);
      }
      const done = new Set();
      for (const p of Bank.gear) {
        const G = GEAR[p.id], key = p.id + ':' + p.lv;
        if (!G || G.relic || p.lv >= TEMPER_MAX || done.has(key)) continue;
        const cost = temperCost(G, p.lv);
        if (cost.needs.some(([part]) => part === id)) add(G.name + ' +' + (p.lv + 1), cost);
        done.add(key);
      }
    }
    return found.sort((a, b) => b.helps - a.helps || a.missing - b.missing);
  },
  tradeLabel(next) {
    if (itemHad(next)) return ITEMS[next].name;
    const I = ITEMS[next];
    return RARITY[I.rar].name + (I.kind === 'core' ? ' core' : ' material');
  },
  // Cache by results screen. Banked materials stay fixed until the one pick
  // is committed, at which point RunUI advances to a new screen.
  needs(id) {
    if (this.needScreen !== RunUI.n) { this.needScreen = RunUI.n; this.needed = new Map(); }
    if (!this.needed.has(id)) this.needed.set(id, this.recipes(id, true).some(r => r.helps));
    return this.needed.get(id);
  },
  current(row) {
    const key = RunUI.n + ':' + row.item + ':' + !!row.keep;
    if (key !== this.key) {
      this.key = key; this.recipe = 0;
      this.uses = this.recipes(row.item, row.keep);
    }
    return this.uses;
  },
  cycle(d) {
    const uses = this.current(RunUI.rows()[RunUI.sel]);
    if (uses.length < 2) return;
    this.recipe = (this.recipe + d + uses.length) % uses.length; Sfx.play('uiMove');
  },
  draw() {
    const g = UI.g, s = Run.s, rows = RunUI.rows(), L = this.layout(rows), row = rows[RunUI.sel];
    const open = RunUI.fullLoot ? 99 : RunEnd.age(), age = UIA.since('end.sel', RunUI.n + ':' + RunUI.sel);
    const picking = !!row.keep, total = rows.reduce((n, r) => n + r.n, 0);
    r2Ground(picking ? 'RUN' : 'LOOT', open, { wordX: 230, wordY: 70 });
    r2Title(picking ? 'KEEP ONE ITEM' : 'LOOT', open, { max: 298 });
    const safe = s.home.items.reduce((n, [, amount]) => n + amount, 0);
    uiText(picking ? 'ALREADY SAFE' : 'BROUGHT HOME', 612, 26, { color: HOT[2], track: 1, align: 'right' });
    const count = picking ? safe : total;
    const saved = count + (picking ? ' common material' : ' item') + (count === 1 ? '' : 's');
    uiText(s.home.embers + ' embers  ·  ' + saved, 612, 44, { color: HY.cream, align: 'right' });
    uiText(picking ? 'CHOOSE FROM' : 'ALL LOOT', 26, 91, { color: HOT[1], track: 1 });
    uiText(rows.length + (rows.length === 1 ? ' kind' : ' kinds'), 292, 91, { color: HY.dim, align: 'right' });
    r2List(L, rows, RunUI.sel, open, age, (r, i, x, y, w, h, on) => {
      const I = ITEMS[r.item];
      g.drawImage(itemArt(r.item, true), x + 16, y + 2);
      const needed = picking && !I.gear && this.needs(r.item);
      uiText(r2Fit(I.name, needed ? 147 : 189), x + 38, y + 13, { color: on ? HOT[0] : RARITY[I.rar].col });
      if (needed) uiText('NEEDED', x + w - 46, y + 13, { color: HY.gold, align: 'right' });
      uiText('x' + r.n, x + w - 14, y + 13, { color: on ? HY.gold : HY.body, align: 'right' });
    });
    if (L.pages.length > 1) {
      uiText('< PREV', 26, 315, { color: HY.gold });
      uiText('PAGE ' + (L.page + 1) + ' / ' + L.pages.length, 161, 315, { color: HY.body, align: 'center' });
      uiText('NEXT >', 295, 315, { color: HY.gold, align: 'right' });
      for (const d of [-1, 1]) hit(d < 0 ? 15 : 230, 299, 78, 23, () => {}, { id: 'end.page' + d, click: () => this.page(d) });
    }
    this.detail(g, row);
    const act = picking ? 'KEEP ONE' : 'BACK TO RESULTS';
    const over = mouseIn(331, 289, 284, 29);
    r2Blade(g, 332, 291, 278, 25, age, { lean: 7, tip: 7, mark: false });
    txt(g, act, 475, 297, 1, over ? HOT[0] : HY.gold, { outline: INK, align: 'center' });
    hit(331, 289, 284, 29, () => {}, { id: picking ? 'end.keep' : 'end.back', click: () => RunUI.key(picking ? 'Space' : 'ShiftLeft') });
    const keys = [['ARROWS', 'inspect']];
    if (L.pages.length > 1) keys.push([App.padUsed ? 'LEFT RIGHT' : 'PGUP PGDN', 'page']);
    if (this.uses.length > 1) keys.push(['Q E', 'recipe']);
    keys.push(picking ? ['SPACE', 'keep one'] : ['SHIFT', 'back']);
    r2Foot(picking ? 'Keep one copy. The rest of this list is lost.' : 'Loot brought home from this run.', keys);
  },
  detail(g, row) {
    const id = row.item, I = ITEMS[id], G = GEAR[I.gear], tier = RARITY[I.rar], f = itemFor(id), uses = this.current(row);
    const x = 343, right = 598, width = right - x;
    r2Panel(g, 320, 74, 300, 206, { lean: 10 });
    g.drawImage(itemArt(id, true, 3), x, 86);
    uiText(tier.name.toUpperCase(), x + 58, 97, { track: 1, color: tier.col });
    uiText(row.keep ? '1 of ' + row.n : 'x' + row.n, right, 97, { color: HY.cream, align: 'right' });
    const title = I.name.replace(/^(Blueprint|Relic): /, '').toUpperCase();
    const large = bigText(title, 2, CREAM, { outline: INK }).tw <= width - 58;
    if (large) txt(g, title, x + 58, 106, 2, CREAM, { outline: INK });
    else if (bigText(title, 1, CREAM).tw <= width - 58) txt(g, title, x + 58, 110, 1, CREAM, { outline: INK });
    else uiWrap(title, x + 58, 115, width - 58, { color: CREAM }, 11);
    uiText(f.text, x, 146, { color: f.col });
    uiBox(x, 153, width, 1, HOT[4]);
    if (G) {
      const stats = Object.entries(gearStat(G, 0)).map(([k, v]) => statText(k, v)).join('  /  ');
      uiText(stats || (I.kind === 'print' ? 'Unlocks a recipe' : 'Ready to equip'), x, 167, { color: CREAM });
    } else {
      const n = Bank.items[id] || 0;
      uiText('At home  ' + n + (row.keep ? '     After pick  ' + (n + 1) : ''), x, 167, { color: HY.cream });
    }
    if (I.kind === 'relic') {
      uiText('Equip at the Gate. No crafting needed.', x, 185, { color: HY.gold });
      uiWrap(gearText(G), x, 201, width, { color: HY.body }, 11);
    } else if (!uses.length) {
      const next = tradeOf(id);
      uiWrap(next ? 'At the Stall, trade ' + TRADE_N + ' for 1 ' + this.tradeLabel(next) + '.' : 'No known recipe or next temper step uses this material.', x, 188, width, { color: HY.body }, 12);
    } else {
      const use = uses[this.recipe], many = uses.length > 1;
      uiText(r2Fit(I.kind === 'print' ? 'CRAFTING COST' : use.name, many ? width - 82 : width), x, 184, { color: HY.gold });
      if (many) {
        uiText((this.recipe + 1) + ' / ' + uses.length, right - 32, 184, { color: HY.gold, align: 'center' });
        for (const d of [-1, 1]) {
          const ax = right - 32 + d * 29;
          uiText(d < 0 ? '<' : '>', ax, 184, { color: HY.gold, align: 'center' });
          hit(ax - 10, 172, 21, 16, () => {}, { id: 'end.recipe' + d, click: () => this.cycle(d) });
        }
      }
      uiText(use.missing ? 'Requirements' : 'All costs covered', x, 199, { color: use.missing ? HY.dim : '#a8e08a' });
      uiText(row.keep ? 'After pick / Needed' : 'At home / Needed', right, 199, { color: HY.dim, align: 'right' });
      const step = Math.min(13, Math.floor(69 / use.lines.length));
      use.lines.forEach(([name, have, need, own], i) => {
        const y = 200 + (i + 1) * step;
        uiText(name, x, y, { color: own ? HY.gold : HY.body });
        uiText(have + ' / ' + need, right, y, { color: have >= need ? '#a8e08a' : '#ffac92', align: 'right' });
      });
    }
  },
};

const RunEnd = {
  X: 14, Y: 72, W: 322,
  on() { return RunUI.mode === 'over' && !!Run.s && !RunLoot.active(); },
  age() { return this.skip === RunUI.n ? 99 : UIA.since('run.screen', RunUI.n); },
  reporting() { return !!Run.s.battleReport && this.reportN === RunUI.n; },
  practice() {
    const s = Run.s;
    if (!this.on() || s.result !== 'lost' || this.revealing() || this.reporting()) return;
    return s.yardPractice;
  },
  train() {
    const q = this.practice();
    if (!q || App.screen !== 'run') return;
    this.clearTargets(); Sfx.play('ui'); App.backTo = 'town'; App.auto = false;
    if (q.move) YardDrill.start(q.foe, q.move, true);
    else YardBoss.start(q);
  },
  practiceButton(age) {
    const q = this.practice(); if (!q) return;
    const x = 238, y = 294, w = 198, h = 22, hot = mouseIn(x, y, w, h);
    const label = q.move ? 'Practice ' + MOVES[q.move].name : 'Practice this fight';
    r2Blade(UI.g, x, y, w, h, age, { lean: 7, tip: 6, mark: hot });
    uiText(r2Fit(shownKey('R') + '   ' + label, w - 25), x + w / 2 + 3, y + 14, { color: hot ? HOT[0] : HY.gold, align: 'center' });
    hit(x, y, w, h, () => {}, { id: 'end.practice', click: () => this.train() });
  },
  revealing() {
    // Let the area unlock banner arrive before the same key starts sending the party home.
    return uiMotion() && this.age() < this.end() + (this.next(Run.s) ? 0.41 : 0);
  },
  clearTargets() {
    this.tip = null; this.cells = [];
    uiClearTargets();
  },
  items() { const H = Run.s.home; return ((H && H.items) || []).slice().sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar); },
  // a name that fits its column: without its first word if need be (the picture shows it's a blueprint), then cut short
  fit(s, tail, w, bare) { if (bare || uiTextW(s + tail) > w) s = s.replace(/^(Blueprint|Relic): /, ''); if (uiTextW(s + tail) > w) { while (s.length > 4 && uiTextW(s + '..' + tail) > w) s = s.slice(0, -1); s = s.trimEnd() + '..'; } return s + tail; },
  dealt: i => 0.45 + Math.min(i, 12) * 0.025,
  end() { return this.dealt(this.items().length) + 0.3; },
  stats() { const s = Run.s, H = s.home || {}; return [['FIGHTS WON', s.fights || 0], ['BOONS', s.boons.length], ['STOPS', s.n || 0], ['EMBERS', H.embers || 0]]; },
  // the area that has just been opened, the first time one is cleared: { n, name } (2026-12-23: nothing said there was more road)
  next(s) { const n = areaOf(s) + 1, A = typeof ACTS !== 'undefined' && ACTS[(n - 1) * 3 + 1]; return s.result === 'won' && s.firstClear && A && A.area === n ? { n, name: A.name } : null; },
  // it comes in from the right over the party once everything has been counted: a long hot blade, the name on it, and the light behind them flares
  opened(g, open, s) {
    const N = this.next(s); if (!N) return; const q = open - this.end() - 0.15; if (q <= 0) return;
    const still = !uiMotion(), k = still ? 1 : back(q, 0.26), w = 292, x = 640 - Math.round(w * k) + 14, y = 96, word = 'AREA ' + N.n + ' IS OPEN', a = clamp(1 - (q - 0.05) / 0.5, 0, 1);
    if (this.openN !== RunUI.n) { this.openN = RunUI.n; Sfx.play('win'); Sfx.play('bellHit', 0.12); }
    if (!still && a > 0) { const G = g.createRadialGradient(493, 330, 10, 493, 330, 330); G.addColorStop(0, `rgba(255,236,180,${0.5 * a})`); G.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = G; g.fillRect(320, 0, 320, 326); }
    slab(g, x + 4, y + 5, w, 48, 14, 'rgba(5,4,10,0.85)'); blade(g, x, y, w, 48, 14, 0, steel); g.fillStyle = HOT[2]; g.fillRect(x + 4, y + 47, w - 18, 2);
    txt(g, word, x + 26, y + 4, 2, q < 0.12 ? '#ffffff' : '#ffe08c', { outline: INK }); uiText(N.name, x + 28, y + 41, { color: HY.cream });
    if (!still && q < 0.7) for (let i = 0; i < 22; i++) { const h = j => hash2(i, j, 913), d = q - 0.1 - h(3) * 0.08; if (d < 0) continue; const v = 60 + 120 * h(1), an = Math.PI + (h(2) - 0.5) * 1.5; g.globalAlpha = clamp(1 - d / 0.5, 0, 1); g.fillStyle = i % 3 ? '#ffb45a' : '#fff0c0'; g.fillRect(Math.round(x + 8 + Math.cos(an) * v * d), Math.round(y + 20 + Math.sin(an) * v * d + 90 * d * d), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
    g.globalAlpha = 1;
  },
  report(g, r) {
    this.tip = null; this.cells = [];
    r2Title('BATTLE RECORD', 99);
    r2Panel(g, 14, 72, 297, 216, { lean: 12 });
    r2Panel(g, 318, 72, 306, 216, { lean: 12 });
    const right = { color: HY.cream, align: 'right' }, gold = { color: HOT[2], track: 1 };
    const total = r.clean + r.good + r.miss + r.wrong;
    uiText('TIMING', 32, 94, gold);
    uiText(total + ' presses in total', 285, 94, right);
    let x = 32;
    for (const [n, col] of [[r.clean, '#80e7be'], [r.good, '#ffe08c'], [r.miss + r.wrong, '#ff8876']]) {
      const w = Math.round(252 * n / (total || 1));
      if (w) uiBox(x, 104, w, 5, col);
      x += w;
    }
    const party = Object.entries(r.party);
    for (const [i, [kind, p]] of [['Fighter', { clean: 'Clean', good: 'Good', missed: 'Miss' }], ...party].entries()) {
      const y = 128 + i * 17;
      uiText(i ? KITS[kind].name : kind, 32, y, { color: i ? HY.cream : HY.dim });
      [p.clean, p.good, p.missed].forEach((v, j) => uiText(String(v), 183 + j * 50, y, { ...right, color: i ? ['#80e7be', '#ffe08c', '#ff8876'][j] : HY.dim }));
    }
    uiBox(32, 231, 252, 1, HY.hot[4]);
    uiText('Longest clean streak', 32, 249, { color: HY.body }); uiText(String(r.row), 283, 249, right);
    uiText('Clean blocks', 32, 268, { color: HY.body }); uiText(String(r.perfect), 283, 268, right);
    uiText('COMBAT', 338, 94, gold);
    uiText(r.battles + (r.battles === 1 ? ' battle' : ' battles'), 601, 94, right);
    const rows = [['Damage dealt', r.dealt], ['Damage taken', r.taken], ['Critical hits', r.crits], ['Counters', r.counters], ['Dodges', r.dodges], ['Party swaps', r.swaps]];
    rows.forEach(([label, n], i) => {
      uiText(label, 338, 114 + i * 15, { color: HY.body });
      uiText(String(n), 601, 114 + i * 15, right);
    });
    uiBox(338, 202, 263, 1, HY.hot[4]);
    const [who, move] = r.bestBy || [], hurt = r.hurtBy && MOVES[r.hurtBy[0]];
    const best = (who === 'party' ? 'Party' : KITS[who]?.name || '') + '  ' + (MOVES[move]?.name || (move === 'counter' ? 'Counter' : ''));
    uiText('BIGGEST HIT', 338, 218, gold);
    uiText(this.fit(best.trim() || 'Damage', '', 207, true), 338, 231, { color: HY.cream });
    uiText(String(r.best || 0), 601, 231, right);
    uiText('HARDEST ENEMY ATTACK', 338, 252, gold);
    uiText(this.fit(hurt?.name || 'None', '', 207, true), 338, 265, { color: HY.cream });
    uiText(String(r.hurt || 0), 601, 265, right);
  },
  draw(t) {
    const s = Run.s, won = s.result === 'won', home = s.result === 'home', g = UI.g, open = uiMotion() ? this.age() : 99, w = uiMotion() ? UIA.now() : 0, title = won ? 'AREA CLEARED' : home ? 'RETURNED HOME' : 'RUN OVER';
    r2Ground(won ? 'CLEARED' : home ? 'HOME' : 'RUN', open, { wordX: 230, wordY: 70 });
    if (this.reporting()) return this.report(g, s.battleReport);
    if (won) this.light(g, w, uiEase(open - 0.2, 0.9));
    this.party(g, open, won, home);
    r2Title(title, open); if (won) this.opened(g, open, s);
    const k = r2In(open - 0.1, 0.3), X = this.X, dx = -Math.round((1 - k) * 340); g.save(); g.translate(dx, 0);
    r2Panel(g, X, this.Y, this.W, 216, { lean: 12 });
    let y = this.Y + 18;
    uiText(won ? `Area ${areaOf(s)} is cleared${s.firstClear ? ' for the first time.' : '.'}` : home ? 'Everything in the pack came home.' : s.fellTo || ((s.party || []).length ? 'The party was defeated. The run is over.' : KITS.hero.name + ' was defeated. The run is over.'), X + 18, y, { color: won || home ? '#ffe08c' : '#ff8a7a' });
    // Totals are readable as soon as the panel arrives.
    this.stats().forEach(([name, n], i) => {
      const x = X + 20 + i * 74;
      txt(g, String(n), x, y + 7, 2, i === 3 ? HOT[2] : HOT[1], { outline: INK });
      uiText(name, x, y + 40, { color: HY.dim });
    });
    // The space below the six named rows always leads to the complete list.
    y += 60;
    const L = this.items(), fold = L.length > 12;
    const common = fold ? L.filter(([id]) => fallKeepsAll(id)) : [];
    const named = fold ? L.filter(([id]) => !fallKeepsAll(id)) : L;
    const show = named.slice(0, 12), extra = named.length - show.length;
    if (this.cellsN !== RunUI.n) this.tip = null;
    this.cells = []; this.cellsN = RunUI.n;
    uiText('BROUGHT HOME', X + 18, y, { color: HOT[2], track: 2 }); uiText(L.length ? `${L.length} kind${L.length > 1 ? 's' : ''}` : s.home?.embers ? 'Embers only' : 'No items', X + this.W - 22, y, { color: HY.dim, align: 'right' });
    show.forEach(([id, n], i) => {
      const a = open - this.dealt(i); if (a <= 0) return; const x = X + 18 + (i % 2) * 146, yy = y + 6 + Math.floor(i / 2) * 17, R = ITEMS[id].rar || 1, dy = Math.round((1 - uiEase(a, 0.16)) * -10);
      if (i === 0 && R >= 4 && a < 0.15 && this.rareAt !== RunUI.n) { this.rareAt = RunUI.n; Sfx.play('flare'); }
      if (R >= 4) { g.save(); g.globalAlpha *= 0.32; g.fillStyle = RARITY[R].col; g.fillRect(x - 2, yy + dy - 2, 19, 19); g.restore(); }
      g.drawImage(itemArt(id, true), x, yy + dy);
      uiText(this.fit(ITEMS[id].name, n > 1 ? '  x' + n : '', 122), x + 20, yy + dy + 11, { color: RARITY[R].col });
      this.cells.push({ id, x: x + dx, y: yy + dy, index: L.indexOf(show[i]) });
    });
    if (L.length) {
      const count = common.reduce((sum, [, n]) => sum + n, 0);
      const more = [count ? count + (count === 1 ? ' common material' : ' common materials') : '', extra ? extra + (extra === 1 ? ' more kind' : ' more kinds') : ''].filter(Boolean).join('  ·  ');
      uiBox(X + 18, 261, 282, 1, HY.hot[4]);
      uiText(more, X + 18, 277, { color: HY.body });
      uiText('ALL LOOT  >', X + this.W - 22, 277, { color: HY.gold, track: 1, align: 'right' });
      this.cells.push({ x: X + 16 + dx, y: 262, w: 290, index: 0 });
    }
    g.restore();
  },
  // the party on the right, the hero in front
  party(g, open, won, home) {
    const pose = won ? 'victory' : 'fallen', who = ['hero'].concat((Run.s.party || []).slice(0, 5).map(p => p.kind)).filter(k => pic('full.' + k + '.' + pose, 1)); if (home || !who.length) return;
    // Stagger the two ranks so every face stays above the nearer fighters
    // and everyone fits between loot, the area banner and the controls.
    const back = who.length > 3 ? 2 : 0, front = who.length - back;
    for (let i = who.length - 1; i >= 0; i--) {
      const k = uiEase(open - 0.3 - i * 0.1, 0.35); if (k <= 0) continue;
      const n = 'full.' + who[i] + '.' + pose, im = pic(n, 1), rear = i >= front;
      const col = rear ? i - front - 0.5 : front === 3 ? [0, -1, 1][i] : i - (front - 1) / 2;
      const cx = 490 + col * (rear && front === 2 ? 176 : 92);
      const fit = Math.min(1, 88 / im.width, (rear ? 106 : back ? 112 : 150) / im.height);
      const floor = (rear ? 264 : i ? 315 : 322) + (1 - k) * 12;
      g.save(); g.translate(Math.round(cx - im.width * fit / 2), Math.round(floor - im.height * fit)); g.scale(fit, fit);
      posed(g, n, 1, 0, 0, { alpha: k, side: 1 }); g.restore();
    }
  },
  // morning behind them: beams turning slowly from the ground up, and embers rising through
  light(g, t, k) {
    if (k <= 0) return; const cx = 493, cy = 330;
    g.save(); g.beginPath(); g.rect(0, 0, UW, 326); g.clip();
    const G = g.createRadialGradient(cx, cy, 10, cx, cy, 290); G.addColorStop(0, `rgba(255,196,110,${0.55 * k})`); G.addColorStop(0.45, `rgba(226,110,50,${0.26 * k})`); G.addColorStop(1, 'rgba(120,40,20,0)'); g.fillStyle = G; g.fillRect(0, 0, UW, 326);
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI + Math.sin(t * 0.25 + i * 1.7) * 0.07, w = 0.05 + 0.02 * Math.sin(t * 0.6 + i * 2.3), R = 380 * k; g.fillStyle = `rgba(255,214,140,${(0.10 + 0.05 * Math.sin(t * 0.8 + i)) * k})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); g.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); g.fill(); }
    for (let i = 0; i < 46; i++) { const sp = 14 + (i * 37 % 23), y = 326 - ((t * sp + i * 53) % 320), x = 340 + (i * 71 % 296) + Math.sin(t * 1.1 + i) * 5, s = i % 5 ? 1 : 2; g.globalAlpha = k * clamp((y - 10) / 120, 0, 1) * 0.9; g.fillStyle = i % 3 ? '#ffb45a' : '#fff0c0'; g.fillRect(Math.round(x), Math.round(y), s, s); }
    g.restore();
  },
};
{
  const er = Run.endRun, dc = RunUI.drawChoices, lo = RunUI.layout, ky = RunUI.key, hv = RunUI.hover, cl = RunUI.click, dr = RunUI.draw;
  const cell = (x, y) => RunEnd.cellsN === RunUI.n && !RunEnd.reporting() &&
    RunEnd.cells.find(q => x >= q.x - 1 && x < q.x + (q.w || 143) && y >= q.y - 1 && y < q.y + 16);
  Run.endRun = function () { const s = this.s; if (s && s.result === 'won') s.firstClear = !Bank.story['cleared' + areaOf(s)]; return er.apply(this, arguments); };
  RunUI.drawChoices = function (t) {
    if (RunLoot.active()) return RunLoot.draw();
    if (!RunEnd.on()) return dc.apply(this, arguments);
    RunEnd.draw(t); const L = this.layout(), rows = this.rows(), open = RunEnd.age(), ps = UIA.since('run.sel', this.n + ':' + this.sel);
    const revealing = RunEnd.revealing();
    r2List(L, rows, 0, open - 0.4, ps, (r, i, x, y, w, h, on, p, at) =>
      this.drawRow(revealing ? { ...r, label: 'Show results' } : r, x, y, w, h, on, ps, at));
    RunEnd.practiceButton(open);
    const keys = [];
    if (Run.s.home?.items.length) keys.push(['TAB', 'all loot']);
    if (Run.s.battleReport) keys.push([App.padUsed ? 'Q E' : 'B', RunEnd.reporting() ? 'results' : 'battle record']);
    keys.push(['SPACE', revealing ? 'show results' : 'to town']);
    const firstReturn = Bank.runs === 1 && Run.s.result !== 'won';
    let note = firstReturn || Run.s.result === 'lost' ? 'XP and embers are kept.' : 'All loot is in the Storehouse.';
    if (firstReturn && typeof TownReady !== 'undefined') {
      const ready = TownReady.look();
      if (ready.forge.length) note += ' New gear can be crafted at the Forge.';
      else if (ready.temper) note += ' Gear can be tempered at the Forge.';
    }
    r2Foot(note, keys);
  };
  RunUI.layout = function () {
    if (RunLoot.active()) return RunLoot.layout(this.rows());
    if (!RunEnd.on()) return lo.apply(this, arguments);
    const x = 24, w = 200;
    const L = { X: x, W: w, ys: [294], h: [22], level: true, slope: 0,
      rowAt: (mx, my) => r2RowAt(L, mx, my, RunEnd.age() - 0.4) };
    return L;
  };
  RunUI.key = function (code) {
    if (this.mode === 'over' && (code === 'Tab' || code === 'KeyI')) { RunLoot.toggle(); return true; }
    if (RunLoot.active()) {
      if (code === 'PageUp' || code === 'PageDown' ||
          (App.padUsed && (code === 'ArrowLeft' || code === 'ArrowRight') && this.rows().length > RunLoot.per)) {
        RunLoot.page(code === 'PageUp' || code === 'ArrowLeft' ? -1 : 1); return true;
      }
      if (code === 'KeyQ' || code === 'KeyE') { RunLoot.cycle(code === 'KeyQ' ? -1 : 1); return true; }
      if (this.fullLoot && (DODGE_KEYS.has(code) || code === 'Backspace' || ACT_KEYS.has(code))) { RunLoot.toggle(); return true; }
      return ky.apply(this, arguments);
    }
    if (RunEnd.on()) {
      if (code === 'KeyR' && RunEnd.practice()) { RunEnd.train(); return true; }
      const back = DODGE_KEYS.has(code) || code === 'Backspace';
      if (Run.s.battleReport && (code === 'KeyB' || code === 'KeyQ' || code === 'KeyE' || (back && RunEnd.reporting()))) {
        RunEnd.reportN = RunEnd.reporting() ? null : this.n;
        RunEnd.skip = this.n; RunEnd.clearTargets(); Sfx.play(RunEnd.reporting() ? 'ui' : 'uiBack'); return true;
      }
      if (ACT_KEYS.has(code) && RunEnd.revealing()) {
        RunEnd.skip = this.n; RunEnd.clearTargets(); Sfx.play('coin'); return true;
      }
    }
    return ky.apply(this, arguments);
  };
  RunUI.hover = function (x, y) {
    if (RunEnd.on()) {
      const q = cell(x, y);
      RunEnd.tip = q?.id && x < q.x + 17 ? q : null;
    }
    return hv.apply(this, arguments);
  };
  RunUI.click = function (x, y, button) {
    // Compare freely before committing. Only the explicit Keep button or
    // the confirm key spends the pick, even on a single-row page.
    if (RunLoot.active()) {
      if (button === 2) { if (this.fullLoot) RunLoot.toggle(); }
      else this.hover(x, y);
      return;
    }
    if (RunEnd.on()) {
      if (button === 2 && RunEnd.reporting()) return this.key('Backspace');
      const q = button === 0 && cell(x, y);
      if (q) { RunLoot.toggle(q.index); return; }
    }
    return cl.apply(this, arguments);
  };
  RunUI.draw = function () { const r = dr.apply(this, arguments); if (RunEnd.on() && RunEnd.tip) r2ItemTip(RunEnd.tip.id, RunEnd.tip.x, RunEnd.tip.y + 19); return r; };
}
