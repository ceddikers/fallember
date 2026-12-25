'use strict';
// The end of a run (polish, 2026-12-23): area cleared, home early, or fallen with nothing left to choose. The party's pictures used to stand
// on top of the words, the button ran through them, and a long list of things to bring home slid under the lines below. Now the left
// half shows what the run was worth and deals out everything that comes home as pictures, rarest first; the right half is the
// party's, with the morning light behind them when the area is cleared. The first Space finishes the reveal, the next goes home.

const RunEnd = {
  X: 14, Y: 72, W: 322, PX: 18,
  on() { const s = Run.s; return RunUI.mode === 'over' && !!s && !(s.home && s.home.pick > 0); },
  age() { return this.skip === RunUI.n ? 99 : UIA.since('run.screen', RunUI.n); },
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
    uiText(total + ' presses expected', 285, 94, right);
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
    const s = Run.s, won = s.result === 'won', home = s.result === 'home', g = UI.g, open = uiMotion() ? this.age() : 99, w = uiMotion() ? UIA.now() : 0, title = won ? 'AREA CLEARED' : home ? 'HOME AGAIN' : 'THE RUN ENDS';
    r2Ground(won ? 'CLEARED' : home ? 'HOME' : 'RUN', open, { wordX: 230, wordY: 70 });
    if (s.battleReport && this.reportN === RunUI.n) return this.report(g, s.battleReport);
    if (won) this.light(g, w, uiEase(open - 0.2, 0.9));
    this.party(g, open, won, home);
    r2Title(title, open); if (won) this.opened(g, open, s);
    const k = r2In(open - 0.1, 0.3), X = this.X; g.save(); g.translate(-Math.round((1 - k) * 340), 0);
    r2Panel(g, X, this.Y, this.W, 216, { lean: 12 });
    let y = this.Y + 18;
    uiText(won ? `Area ${areaOf(s)} is cleared${s.firstClear ? ' for the first time!' : '.'}` : home ? 'They head home with everything they found.' : s.fellTo || ((s.party || []).length ? 'The party falls. The run is over.' : 'He falls. The run is over.'), X + 18, y, { color: won || home ? '#ffe08c' : '#ff8a7a' });
    // Totals are readable as soon as the panel arrives.
    this.stats().forEach(([name, n], i) => {
      const x = X + 20 + i * 74;
      txt(g, String(n), x, y + 7, 2, i === 3 ? HOT[2] : HOT[1], { outline: INK });
      uiText(name, x, y + 40, { color: HY.dim });
    });
    // what comes home: dealt out as pictures, rarest first
    y += 60; const L = this.items(), named = L.length <= 12, per = named ? 2 : Math.floor((this.W - 40) / this.PX), px = named ? 146 : this.PX, py = named ? 17 : this.PX + 1, rows = Math.min(named ? 6 : 5, Math.ceil(L.length / per)), show = L.slice(0, rows * per); this.cells = []; const bare = named && L.some(([id, n]) => uiTextW(ITEMS[id].name + (n > 1 ? '  x' + n : '')) > 122);          // (a dozen kinds or fewer: with their names)
    uiText('COMES HOME', X + 18, y, { color: HOT[2], track: 2 }); uiText(L.length ? `${L.length} kind${L.length > 1 ? 's' : ''}` : s.home?.embers ? 'Only the embers' : 'No items', X + this.W - 22, y, { color: HY.dim, align: 'right' });
    show.forEach(([id, n], i) => {
      const a = open - this.dealt(i); if (a <= 0) return; const x = X + 18 + (i % per) * px, yy = y + 6 + Math.floor(i / per) * py, R = ITEMS[id].rar || 1, dy = Math.round((1 - uiEase(a, 0.16)) * -10);
      if (i === 0 && R >= 4 && a < 0.15 && this.rareAt !== RunUI.n) { this.rareAt = RunUI.n; Sfx.play('flare'); }
      if (R >= 4) { g.save(); g.globalAlpha *= 0.32; g.fillStyle = RARITY[R].col; g.fillRect(x - 2, yy - 2, 19, 19); g.restore(); }
      g.drawImage(itemArt(id, true), x, yy + dy);
      if (named) uiText(this.fit(ITEMS[id].name, n > 1 ? '  x' + n : '', 122, bare), x + 20, yy + dy + 11, { color: RARITY[R].col });
      else if (n > 1) uiText(String(n), x + 16, yy + dy + 16, { color: HY.cream, align: 'right', edge: '#0a0605' });
      this.cells.push({ id, x, y: yy });
    });
    g.restore();
  },
  // the party on the right, the hero in front
  party(g, open, won, home) {
    const pose = won ? 'victory' : 'fallen', who = ['hero'].concat((Run.s.party || []).slice(0, 5).map(p => p.kind)).filter(k => pic('full.' + k + '.' + pose, 1)); if (home || !who.length) return;
    const X0 = 352, X1 = 634, step = Math.min(84, (X1 - X0 - 60) / Math.max(1, who.length - 1)), mid = (X0 + X1) / 2, at = i => mid + (i - (who.length - 1) / 2) * step;
    const order = who.map((_, i) => i).reverse();          // (the hero last, so he is in front)
    const place = who.length < 3 ? who.map((_, i) => i) : who.length === 3 ? [1, 0, 2] : who.length === 4 ? [1, 2, 0, 3] : [2, 1, 3, 0, 4];
    for (const i of order) { const k = uiEase(open - 0.3 - i * 0.1, 0.35); if (k <= 0) continue; const n = 'full.' + who[i] + '.' + pose, im = pic(n, 1); posed(g, n, 1, Math.round(at(place[i]) - im.width / 2), Math.round((i ? 316 : 323) - im.height + (1 - k) * 24), { alpha: k, side: 1 }); }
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
  const er = Run.endRun, dc = RunUI.drawChoices, lo = RunUI.layout, ky = RunUI.key, hv = RunUI.hover, dr = RunUI.draw;
  Run.endRun = function () { const s = this.s; if (s && s.result === 'won') s.firstClear = !Bank.story['cleared' + areaOf(s)]; return er.apply(this, arguments); };
  RunUI.drawChoices = function (t) {
    if (!RunEnd.on()) return dc.apply(this, arguments);
    RunEnd.draw(t); const L = this.layout(), rows = this.rows(), open = RunEnd.age(), ps = UIA.since('run.sel', this.n + ':' + this.sel);
    r2List(L, rows, 0, open - 0.4, ps, (r, i, x, y, w, h, on, p, at) => this.drawRow(r, x, y, w, h, on, ps, at));
    r2Foot(Run.s.result === 'lost' ? 'What you learned comes home too.' : 'All of it is in the Storehouse.', (Run.s.battleReport ? [['B', RunEnd.reportN === this.n ? 'loot' : 'battle record']] : []).concat([['SPACE', 'to town']]));
  };
  RunUI.layout = function () { const L = lo.apply(this, arguments); if (!RunEnd.on()) return L; const x = 24, w = 200, ys = [294]; return Object.assign(L, { X: x, W: w, ys, h: [22], rowAt: (mx, my) => (mx >= x && mx <= x + w && my >= 292 && my < 318 ? 0 : -1) }); };
  RunUI.key = function (code) {
    if (RunEnd.on() && Run.s.battleReport && code === 'KeyB') {
      RunEnd.reportN = RunEnd.reportN === this.n ? null : this.n;
      RunEnd.skip = this.n; Sfx.play('ui'); return true;
    }
    if (RunEnd.on() && ACT_KEYS.has(code) && RunEnd.age() < RunEnd.end() && App.wall - this.t0 >= 0.3) { RunEnd.skip = this.n; Sfx.play('coin'); return true; } return ky.apply(this, arguments); };
  RunUI.hover = function (x, y) { if (RunEnd.on()) { const c = (RunEnd.cells || []).find(q => x >= q.x - 1 && x < q.x + 17 && y >= q.y - 1 && y < q.y + 17); RunEnd.tip = c || null; } return hv.apply(this, arguments); };
  RunUI.draw = function () { const r = dr.apply(this, arguments); if (RunEnd.on() && RunEnd.tip) r2ItemTip(RunEnd.tip.id, RunEnd.tip.x, RunEnd.tip.y + 19); return r; };
}
