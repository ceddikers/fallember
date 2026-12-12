'use strict';
// The concept: the run map (2026-12-11; see kit.js). The act's stops as tiles on a leaning road over its field.

const STOP = {
  fight:    { k: 'FIGHT',    say: 'Gold, and a boon.', col: CREAM, icon: '.#.....#./..#...#../...#.#.../....#..../...#.#.../..#...#../.#.....#.' },
  elite:    { k: 'ELITE',    say: 'A strong foe. More gold, and something rare.', col: RED, icon: '#.......#/##.....##/.#######./.#.###.#./.#######./..#####../..#.#.#..' },
  event:    { k: 'EVENT',    say: 'Something happens. You choose what to do.', col: HOT[1], icon: '..####.../.##..##../.....##../....##.../...##..../........./...##....' },
  rest:     { k: 'REST',     say: 'Heal, or train.', col: HOT[2], icon: '....#..../...##..../..####.../..#####../.#######./..#####../#########' },
  shop:     { k: 'SHOP',     say: 'Spend gold.', col: HY.gold, icon: '..#####../.#.....#./#..###..#/#.#...#.#/#..###..#/.#.....#./..#####..' },
  treasure: { k: 'TREASURE', say: 'Gold, and something rare.', col: HY.gold, icon: '.#######./#.......#/#########/#...#...#/#..###..#/#.......#/#########' },
  unknown:  { k: 'UNKNOWN',  say: 'Anything.', col: HY.dim, icon: '..####.../.#....#../.....#.../....#..../...#...../........./...#.....' },
  boss:     { k: 'BOSS',     say: 'Ends the act.', col: RED, icon: '#..#.#..#/#########/#.#####.#/.#######./..#.#.#../..#####../...###...' },
};
const P_MAP_ROWS = [['fight'], ['fight', 'event'], ['fight', 'unknown', 'fight'], ['elite', 'rest'], ['shop', 'fight', 'treasure'], ['fight', 'event'], ['rest', 'elite'], ['boss']];

const MapScr = {
  at: [0, 0], sel: 0, selT: -9, done: new Set(['0,0']), travel: null, banner: null, gold: 128, embers: 14,
  enter(o) {
    if (o && o.fresh) { this.at = [0, 0]; this.done = new Set(['0,0']); this.sel = 0; }
    if (o && o.won) { this.done.add(this.at.join(',')); this.gold += o.gold || 0; this.banner = { k: 'CLEARED', t0: Proto.t }; }
    this.selT = Proto.t;
  },
  // (clearer, 2026-12-11) the road reads left to right: the start on the left, the boss on the right
  pos(r, i) { const n = P_MAP_ROWS[r].length; return [40 + r * 46, 218 + (i - (n - 1) / 2) * 58]; },
  next() { const [r, i] = this.at; if (r + 1 >= P_MAP_ROWS.length) return []; const n0 = P_MAP_ROWS[r].length, n1 = P_MAP_ROWS[r + 1].length; return [...Array(n1).keys()].filter(j => Math.abs((j + 0.5) / n1 - (i + 0.5) / n0) < 0.5); },
  key(code) {
    if (this.travel) return;
    const N = this.next();
    if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') { if (N.length > 1) { this.sel = (this.sel + (code === 'ArrowLeft' || code === 'ArrowDown' ? -1 : 1) + N.length) % N.length; this.selT = Proto.t; snd('uiMove'); } }
    else if ((code === 'Enter' || code === 'Space') && N.length) { this.travel = { from: this.at.slice(), to: [this.at[0] + 1, N[this.sel % N.length]], t0: Proto.t }; snd('whoosh'); }
    else if (code === 'Escape' || code === 'Tab') Proto.go('menu', null, 'cut');
  },
  step() {
    const T = this.travel;
    if (T && Proto.t - T.t0 > 0.55) {
      this.travel = null; this.at = T.to; this.sel = 0; this.selT = Proto.t;
      const type = P_MAP_ROWS[T.to[0]][T.to[1]];
      if (type === 'fight' || type === 'elite' || type === 'boss') Proto.go('fight', { type, node: T.to }, 'flash');
      else { this.done.add(T.to.join(',')); this.banner = { k: STOP[type].k, t0: Proto.t }; snd('cardIn'); }
    }
  },
  draw() {
    const g = UI.g, t = Proto.t, D = DESTS[GateScr.dest], N = this.next(), sel = N[this.sel % Math.max(1, N.length)];
    fieldBack(D.field, 0.62);
    backdrop(1, D.name.replace('THE ', ''), Proto.age, 260, { clear: true, foot: false, wordN: 7, wordY: 30 });
    // the road: lines between stops, red where you walked, ember toward the next choices
    LG.clearRect(0, 0, W, H);
    P_MAP_ROWS.forEach((row, r) => row.forEach((_, i) => {
      if (r + 1 >= P_MAP_ROWS.length) return;
      const n0 = row.length, n1 = P_MAP_ROWS[r + 1].length;
      for (let j = 0; j < n1; j++) {
        if (Math.abs((j + 0.5) / n1 - (i + 0.5) / n0) >= 0.5) continue;
        const [x0, y0] = this.pos(r, i), [x1, y1] = this.pos(r + 1, j), walked = this.done.has(r + ',' + i) && this.done.has((r + 1) + ',' + j);
        const open = r === this.at[0] && i === this.at[1], lit = open && j === sel, L = Math.hypot(x1 - x0, y1 - y0);
        for (let s = 0; s < L; s += 1) {
          if (!walked && !lit && !open && (s % 4) > 1) continue;
          const x = Math.round(x0 + (x1 - x0) * s / L), y = Math.round(y0 + (y1 - y0) * s / L);
          LG.fillStyle = walked ? HOT[3] : lit ? (((s - t * 40) % 12 + 12) % 12 < 6 ? HOT[0] : HOT[2]) : open ? '#8a4a30' : '#6a5450';
          LG.fillRect(x, y, walked || lit ? 2 : 1, walked || lit ? 2 : 1);
        }
      }
    }));
    // the stops: tiles with their mark at twice size, edged in their colour; passed ones dark with a tick; the ones you
    // can go to next lit, with their word under them; the chosen one a heated blade
    const icon = (x, y, S, col, k = 2) => S.icon.split('/').forEach((q, j) => { for (let c = 0; c < q.length; c++) if (q[c] === '#') { LG.fillStyle = col; LG.fillRect(Math.round(x - 9 + c * k), Math.round(y - 7 + j * k), k, k); } });
    P_MAP_ROWS.forEach((row, r) => row.forEach((type, i) => {
      const [x, y] = this.pos(r, i), S = STOP[type], nextRow = r === this.at[0] + 1 && N.includes(i), isSel = nextRow && i === sel, done = this.done.has(r + ',' + i), here = r === this.at[0] && i === this.at[1];
      const big = type === 'boss' ? 1.35 : 1, kk = isSel ? back(t - this.selT, 0.22) : 0, sz = Math.round((28 + kk * 4) * big), x0 = x - sz / 2, y0 = y - sz / 2;
      slab(LG, x0 + 2, y0 + 3, sz, sz, 5, '#05040a');
      if (isSel) blade(LG, x0 - 2, y0 - 2, sz + 4, sz + 4, 5, 0, steel);
      else { slab(LG, x0 - 1, y0 - 1, sz + 2, sz + 2, 5, done ? '#3a2c2c' : nextRow ? S.col : '#3a2e30'); slab(LG, x0, y0, sz, sz, 5, done ? '#1c1517' : '#120d0e'); }
      if (here && !this.travel) { slab(LG, x0 - 2, y0 - 2, sz + 4, sz + 4, 5, HOT[2]); slab(LG, x0, y0, sz, sz, 5, '#120d0e'); const f = pic('face.hero.normal.20', 1); if (f) LG.drawImage(f, Math.round(x - 10), Math.round(y - 10)); const save = UI.g; UI.g = LG; uiText('YOU', x, y + sz / 2 + 10, { color: HOT[1], align: 'center', edge: 'line' }); UI.g = save; return; }
      icon(x, y - (isSel ? 2 : 0), S, isSel ? HOT[0] : done ? '#4a3c3a' : nextRow ? S.col : '#6a5a56');
      if (done && !here) { LG.fillStyle = HOT[2]; for (let j = 0; j < 4; j++) { LG.fillRect(x + sz / 2 - 9 + j, y + sz / 2 - 6 + j, 2, 2); } for (let j = 0; j < 7; j++) LG.fillRect(x + sz / 2 - 5 + j, y + sz / 2 - 3 - j, 2, 2); }
      if (nextRow && !this.travel) hit(x0 - 4, y0 - 4, sz + 8, sz + 20, () => steer(() => this.sel % N.length, N.indexOf(i), 'ArrowRight'), { id: 'stop' + r + ',' + i });
      if (nextRow) { const save = UI.g; UI.g = LG; uiText(S.k, x, y + sz / 2 + 10, { color: isSel ? HOT[0] : S.col === CREAM ? HY.body : S.col, align: 'center', edge: 'line' }); UI.g = save; }
      if (type === 'boss' && !nextRow) { const save = UI.g; UI.g = LG; uiText('BOSS', x, y + sz / 2 + 10, { color: '#ff8a6a', align: 'center', edge: 'line' }); UI.g = save; }
    }));
    // the marker walking to the next stop
    const T = this.travel;
    if (T) {
      const k = ease(Proto.t - T.t0, 0.5), [x0, y0] = this.pos(...T.from), [x1, y1] = this.pos(...T.to), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.abs(Math.sin(k * Math.PI * 3)) * 6;
      slab(LG, x - 13, y - 13, 26, 26, 4, HOT[2]); slab(LG, x - 12, y - 12, 24, 24, 4, '#120d0e'); const f = pic('face.hero.normal.20', 1); if (f) LG.drawImage(f, Math.round(x - 10), Math.round(y - 10));
    }
    g.drawImage(LC, 0, 0);
    // the left top: act, the party's health, gold and embers
    blade(g, -10, 8, 230, 30, 12, 10, steel);
    txt(g, `ACT ${D.act}`, 14, 14, 2, CREAM, { outline: INK });
    uiText(D.name, 92, 28, { color: CREAM });
    PARTY_KINDS.forEach((k, i) => {
      const x = 14 + i * 40, y = 46, P = PARTY_DATA[k], f = pic(`face.${k}.normal.20`, 1);
      slab(g, x, y, 36, 34, 6, '#141011'); if (f) g.drawImage(f, x + 9, y + 2);
      bar(g, x + 5, y + 26, 28, 3, P.hp[0] / P.hp[1], '#e8c070');
    });
    txt(g, String(this.gold), 14, 88, 2, HY.gold, { outline: INK }); uiText('GOLD', 16 + bigText(String(this.gold), 2, HY.gold, { outline: INK }).tw + 6, 104, { color: HY.dim });
    txt(g, String(this.embers), 110, 88, 2, HOT[2], { outline: INK }); uiText('EMBERS', 112 + bigText(String(this.embers), 2, HOT[2], { outline: INK }).tw + 6, 104, { color: HY.dim });
    // the callout for the next stop: what it is, what it gives, who is there
    if (N.length && !T && !(this.banner && t - this.banner.t0 < 1.3)) {
      const type = P_MAP_ROWS[this.at[0] + 1][sel], S = STOP[type], age = t - this.selT, k = back(age, 0.26), x = 412 + (1 - k) * 80, y = 118;
      slab(g, x + 6, y + 6, 214, 150, 14, HOT[4]); slab(g, x, y, 214, 150, 14, '#120d0e');
      hit(x, y, 214, 150, () => {}, { id: 'mapcard' });
      popWord(g, S.k, x + 24, y + 12, 3, age, CREAM, S.col === CREAM ? null : S.col, { outline: INK });
      uiText(S.say, x + 26, y + 58, { color: HY.body });
      if (type === 'fight' || type === 'elite' || type === 'boss') {
        const kinds = fightKinds(type, this.at[0] + 1);
        kinds.slice(0, 3).forEach((kd, i) => {
          const bust = typeof destBust === 'function' ? destBust(kd, 56, 50) : null, cx = x + 22 + i * 62, cy = y + 70, kk2 = back(age - 0.08 - i * 0.05, 0.24);
          slab(g, cx, cy + (1 - kk2) * 30, 58, 56, 6, '#1e1516'); if (bust) g.drawImage(bust, cx + 3, cy + 2 + (1 - kk2) * 30);
          slab(g, cx - 2, cy + 44 + (1 - kk2) * 30, 58, 11, 3, CREAM);
          const nm = ((KITS[kd] && KITS[kd].name) || kd).toUpperCase().replace(/^THE /, '');
          uiText(nm.length > 11 ? nm.split(' ').pop() : nm, cx + 4, cy + 53 + (1 - kk2) * 30, { color: INK });
        });
      } else uiText('NO FIGHT HERE', x + 26, y + 80, { color: HY.faint });
      uiText(`STOP ${this.at[0] + 2} OF ${P_MAP_ROWS.length}`, x + 200, y + 18, { color: HY.faint, align: 'right' });
      // what this choice leads to next
      const r2 = this.at[0] + 2;
      if (r2 < P_MAP_ROWS.length) {
        const n0 = P_MAP_ROWS[r2 - 1].length, n1 = P_MAP_ROWS[r2].length, after = [...Array(n1).keys()].filter(j => Math.abs((j + 0.5) / n1 - (sel + 0.5) / n0) < 0.5).map(j => STOP[P_MAP_ROWS[r2][j]].k);
        uiText('THEN  ' + [...new Set(after)].join('  OR  '), x + 26, y + 138, { color: HY.dim });
      }
    }
    // the legend: every kind of stop in this act, its mark and its name
    {
      const kinds = [...new Set(P_MAP_ROWS.flat())], lx = 414, ly = 278;
      slab(g, lx - 6, ly - 8, 222, 44, 8, 'rgba(14,10,11,0.85)');
      kinds.forEach((ty, i) => {
        const S = STOP[ty], x = lx + (i % 4) * 54, y = ly + Math.floor(i / 4) * 18;
        S.icon.split('/').forEach((q, j) => { for (let c = 0; c < q.length; c++) if (q[c] === '#') { g.fillStyle = S.col; g.fillRect(x + c, y - 3 + j, 1, 1); } });
        uiText(S.k, x + 12, y + 4, { color: HY.body });
      });
    }
    // a stop reached: its name struck across the screen
    if (this.banner && t - this.banner.t0 < 1.4) {
      const a = t - this.banner.t0, k = back(a, 0.2), out = a > 1.1 ? ease(a - 1.1, 0.3) : 0;
      slab(g, -20 + out * 700, 150, W + 40, 50, 16, 'rgba(10,6,7,0.92)');
      g.fillStyle = HOT[1]; g.fillRect(0, 199, Math.round(W * k), 1);
      popWord(g, this.banner.k, W / 2 - bigText(this.banner.k, 4, CREAM).tw / 2 + out * 700, 156, 4, a, CREAM, null, { outline: INK });
    }
    footBar(N.length ? 'Choose the next stop.' : 'The act is over.', 'ARROWS  CHOOSE    ENTER  GO    ESC  MENU');
    coverOpen(Proto.age, 1);
  },
};
// who fights at a stop (the act's foes, more of them further along)
function fightKinds(type, row) {
  const K = DESTS[GateScr.dest].kinds.length ? DESTS[GateScr.dest].kinds : ['tusker', 'duskwing'];
  if (type === 'boss') return [K[K.length - 1], K[0]];
  if (type === 'elite') return [K[Math.min(K.length - 1, 2)]];
  const n = row < 3 ? 1 : row < 6 ? 2 : 3;
  return [...Array(n).keys()].map(i => K[(row + i) % Math.min(2, K.length)]);
}
Proto.add('map', MapScr);
