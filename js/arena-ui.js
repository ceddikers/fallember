'use strict';
// The Arena's screens (docs/plan/86-arena.md): in town the board, choosing a run, your finished runs and practice (Town.mode 'arena...'), and
// between rounds the break, what beat you, and what you've won (RunUI.mode 'arena...'). Drawn with the town's own pieces (js/ui2-town.js).
// What happens is in js/arena.js.

const ArenaUI = {
  MODES: { arena: 'THE ARENA', arenaRun: 'CHOOSE A RUN', arenaRuns: 'SAVED RUNS', arenaRunDo: 'SAVED RUN', arenaFull: 'DELETE A RUN', arenaFoe: 'PRACTICE', arenaPart: 'PRACTICE' },
  UP: { arena: 'street', arenaRun: 'arena', arenaRuns: 'arena', arenaRunDo: 'arenaRuns', arenaFull: 'street', arenaFoe: 'arena', arenaPart: 'arenaFoe' },
  T: null, R: null, run: null, foe: null,          // chosen so far: the tournament, a finished run, who to practice against
  mine(m) { return Object.prototype.hasOwnProperty.call(this.MODES, m); },
  runMode(m) { return m === 'arena' || m === 'arenaLost' || m === 'arenaWon'; },

  // the runs that can be brought: the one lying ready first, then yours, the newest on top
  bring(T) { const L = typeof ArenaReady !== 'undefined' && ArenaReady[T.id] ? [ArenaReady[T.id].make()] : []; return Arena.runs().concat(L); },
  practiceRun() { const T = this.foe && this.foe.T, L = T ? this.bring(T) : []; return L.find(r => r.id === this.runId) || L[0] || null; },

  // ------------------------------------------------ the rows
  rows(m) {
    const go = (mode, f) => () => { Sfx.play('ui'); if (f) f(); Town.open(mode); }, G = Arena.going();
    if (m === 'arena') {
      const L = Arena.list().map(T => ({ T, k: T.name.toUpperCase(), tag: G && G.T === T.id ? 'ROUND ' + (G.round + 1) + ' PAUSED' : Arena.won(T) ? 'WON' + (Arena.won(T) > 1 ? ' ' + Arena.won(T) : '') : '', act: () => this.pick(T) }));
      if (Arena.known().length) L.push({ k: 'PRACTICE', practice: true, act: go('arenaFoe') });
      if (Arena.runs().length) L.push({ k: 'SAVED RUNS', runs: true, tag: String(Arena.runs().length), act: go('arenaRuns') });
      return L;
    }
    if (m === 'arenaRun') return this.bring(this.T).map(R => ({ R, act: () => { Sfx.play('ui'); const go1 = () => Arena.start(this.T, R); if (Arena.fit(R, this.T) === 0) Confirm.ask('This run is much weaker than the enemies in this tournament. Start the tournament?', go1); else go1(); } }));
    if (m === 'arenaRuns') return Arena.runs().map(R => ({ R, act: go('arenaRunDo', () => { this.run = R; }) }));
    if (m === 'arenaFull') return Arena.runs().map(R => ({ R, act: () => { if (R.lock) return Town.no('This run is locked.'); Confirm.ask('Delete this run? This cannot be undone.', () => { Arena.drop(R.id); Sfx.play('uiBack'); Town.open(Arena.full() ? 'arenaFull' : 'arena', true); }); } }));
    if (m === 'arenaRunDo') { const R = Arena.runs().find(r => r.id === (this.run || {}).id); if (!R) return []; return [
      { k: 'RENAME', act: () => { const back = () => {}; Naming.ask(back, back, { value: R.name || 'Run', max: 12, dflt: 'Run', title: 'RUN NAME', set: n => Arena.rename(R.id, n), pic: (g, x, y) => uiPortrait('armourer', 'neutral', x, y, 64, {}) }); } },
      { k: R.lock ? 'UNLOCK' : 'LOCK', act: () => { Arena.lock(R.id); Sfx.play('ui'); } },
      { k: 'DELETE', act: () => { if (R.lock) return Town.no('This run is locked.'); Confirm.ask('Delete this run? This cannot be undone.', () => { Arena.drop(R.id); Sfx.play('uiBack'); Town.open(Arena.runs().length ? 'arenaRuns' : 'arena', true); }); } },
    ]; }
    if (m === 'arenaFoe') return Arena.known().map(q => ({ foe: q, act: go('arenaPart', () => { this.foe = q; }) }));
    if (m === 'arenaPart') { const q = this.foe; if (!q) return []; const start = (part, move) => () => { const R = this.practiceRun(); if (!R) return Town.no('Practice needs a saved run. Win a run first.'); Sfx.play('ui'); Arena.practice(q.T, q.R, R, part, move); };
      return Arena.parts(q.R).map(p => ({ label: p.label, part: p.part, act: start(p.part) })).concat(Arena.moves(q.R).map(v => ({ label: MOVES[v.id].name, move: v, act: start('move', v) }))); }
    return [];
  },
  pick(T) {
    const G = Arena.going(); Sfx.play('ui'); this.T = T;
    if (G && G.T === T.id) return Arena.resume();
    // Arena.start replaces the checkpoint when a party is actually chosen.
    if (G) return Confirm.ask('Start this tournament? The paused tournament ends.', () => Town.open('arenaRun'));
    Town.open('arenaRun');
  },
  // the rows of the screens between rounds
  between(m) {
    if (m === 'arena') { const s = Run.s, L = [{ k: 'FIGHT', act: () => Arena.fight() }]; if ((s.party || []).length > PARTY_MAX) L.push({ k: 'LINEUP', act: () => { Sfx.play('ui'); CampLineup.open(); } }); L.push({ k: 'GEAR', act: () => CampSkills.open(true) }); if (runArtsChoice(s)) L.push({ k: 'SKILLS', act: () => CampSkills.open() });
      return L.concat([{ k: 'STOP FOR NOW', act: () => { Sfx.play('uiBack'); Arena.stop(); } }, { k: 'GIVE UP', act: () => Confirm.ask('End this tournament? The next attempt starts from round 1.', () => { Sfx.play('uiBack'); Arena.quit(); }) }]); }
    const L = Arena.last || {};
    if (m === 'arenaLost') { const O = [{ k: 'AGAIN', act: () => { Sfx.play('ui'); Arena.again(); } }], by = L.by, mv = by && Arena.moves(L.R).find(v => v.id === by.id); O.push(mv ? { k: 'PRACTICE ATTACK', act: () => this.practiceNow(L, 'move', mv) } : { k: 'PRACTICE FIGHT', act: () => this.practiceNow(L, 'whole') }); return O.concat([{ k: 'BACK TO TOWN', act: () => { Sfx.play('uiBack'); Arena.leave(); } }]); }
    if (m === 'arenaWon') {
      if (L.unsaved || L.retry) return [{ k: 'RETRY SAVE', act: () => {
        RunUI.sel = 0;
        if (L.unsaved) Arena.recordWin(L); else Arena.claim(L, L.choice);
      } }];
      if (L.gifts && L.gifts.length && !L.took) return L.gifts.map(id => ({ gift: id, act: () => {
        RunUI.sel = 0; Arena.claim(L, id);
        if (!L.retry) Sfx.play('flare');
      } }));
      return [{ k: 'BACK TO TOWN', act: () => { Sfx.play('ui'); Arena.leave(); } }];
    }
    return [];
  },
  practiceNow(L, part, move) { const R = Arena.run(L.run); this.foe = { T: L.T, R: L.R }; this.runId = L.run; Sfx.play('ui'); if (R) Arena.practice(L.T, L.R, R, part, move || null); else Arena.leave(); },

  // ------------------------------------------------ drawing: pieces
  // an enemy's picture in a leaning frame. o: hot (chosen or beaten), dim
  frame(kind, x, y, w, h, o = {}) {
    const g = UI.g, L = o.lean === undefined ? 7 : o.lean; slab(g, x + 3, y + 3, w, h, L, '#05040a'); slab(g, x - 1, y - 1, w + 2, h + 2, L, o.hot ? HOT[2] : '#4a2a22'); slab(g, x, y, w, h, L, '#241a1e');
    g.save(); g.beginPath(); g.moveTo(x + L, y); g.lineTo(x + w, y); g.lineTo(x + w - L, y + h); g.lineTo(x, y + h); g.closePath(); g.clip(); if (o.dim) g.globalAlpha *= o.dim;
    try { bookFace(kind, x, y, w, h); } catch (e) { /* no picture yet */ } if (o.beat) { g.globalAlpha = 0.34; g.fillStyle = '#120a0c'; g.fillRect(x, y, w, h); } g.restore();
    // Mark wins in the corner so a completed bracket still shows every face.
    if (o.beat) {
      const bx = x + 4, by = y + h - 14;
      slab(g, bx, by, 14, 12, 2, INK);
      g.fillStyle = HOT[1];
      for (let j = 0; j < 3; j++) g.fillRect(bx + 3 + j, by + 5 + j, 2, 2);
      for (let j = 0; j < 6; j++) g.fillRect(bx + 6 + j, by + 8 - j, 2, 2);
    }
  },
  icons(R, x, y, per, max) {
    const seen = []; for (const e of R.boons || []) if (!seen.includes(e) && BOONS[boonId(e)]) seen.push(e); const cap = per * max, show = seen.length > cap ? seen.slice(0, cap - 1) : seen, n = e => (R.boons || []).filter(q => q === e).length;
    show.forEach((e, i) => { const bx = x + (i % per) * 24, by = y + Math.floor(i / per) * 25, off = AR_IDLE.has(boonId(e)), g = UI.g; g.save(); if (off) g.globalAlpha *= 0.32; boonIconDraw(boonId(e), bx, by, { on: this.tip && this.tip.e === e }); g.restore();
      if (n(e) > 1) uiText(boonMaxOf(e) > 1 ? BOON_ROMAN_OF(n(e)) : 'x' + n(e), bx + 23, by + 23, { color: HY.gold, edge: 'line', align: 'right' }); if (boonWho(e)) uiText(r2Initial(boonWho(e)), bx + 1, by + 7, { color: IT_WHO[boonWho(e)] ? IT_WHO[boonWho(e)][1] : '#ffffff', edge: 'line' });
      this.spots.push({ e, n: n(e), off, x: bx, y: by, w: 23, h: 23 }); });
    if (show.length < seen.length) uiText('+' + (seen.length - show.length), x + (show.length % per) * 24 + 11, y + Math.floor(show.length / per) * 25 + 15, { color: HY.dim, align: 'center' });
    return Math.ceil(Math.min(cap, seen.length) / per) * 25;
  },
  gear(R, x, y) {
    const all = [{ kind: 'hero', gear: R.gear }].concat(R.party).slice(0, 5);
    let next = x;
    all.forEach(p => { const cx = next;
      // Only one fighter can wear the spare strap. Reserve its fourth slot before placing their neighbour.
      next += all.length < 5 || (p.gear || []).length > 3 ? 68 : 53;
      uiBox(cx, y, 22, 22, '#0a0605'); uiPic(r2Face(p.kind), cx + 1, y + 1); uiText('LV', cx + 26, y + 9, { color: HY.dim }); uiText(String(Levels.level(p.kind)), cx + 26, y + 20, { color: HY.cream });
      (p.gear || []).slice(0, 4).forEach((q, j) => { const gx = cx + j * 16, gy = y + 25; arIcon(q.id, gx, gy); this.spots.push({ gear: q, x: gx, y: gy, w: 15, h: 15 }); }); });
  },
  tipDraw() {
    const m = App.mouse, q = m && TK.live() ? this.spots.find(s => m[0] >= s.x && m[0] < s.x + s.w && m[1] >= s.y && m[1] < s.y + s.h) : null; this.tip = q || null; if (!q) return;
    const head = q.e ? boonNameOf(q.e, q.n) + (boonWho(q.e) ? '  (' + KITS[boonWho(q.e)].name + ')' : '') : q.gear ? gearName(q.gear) : q.head, body = (q.e ? boonTextOf(q.e, q.n) + (q.off ? ' This boon has no effect in the Arena.' : boonId(q.e) === 'burningPact' ? ' The cost does not apply in the Arena.' : '') : q.gear ? gearText(GEAR[q.gear.id], q.gear.lv) || 'Stats only.' : q.text);
    const W = 210, L = uiWrapLines(body, W - 16), h = 22 + L.length * 11, x = clamp(q.x + 12, 6, UW - W - 6), y = q.y + q.h + 6 + h > 330 ? q.y - h - 6 : q.y + q.h + 6, g = UI.g;
    slab(g, x + 3, y + 3, W, h, 5, '#05040a'); slab(g, x, y, W, h, 5, '#2a1c1e'); g.fillStyle = HOT[2]; g.fillRect(x + 5, y, W - 5, 1); uiText(head, x + 10, y + 12, { color: HOT[1] }); L.forEach((l, i) => uiText(l, x + 10, y + 24 + i * 11, { color: HY.cream }));
  },

  // ------------------------------------------------ drawing: in town
  town(T0, t) {
    TK.start(); this.spots = []; const g = UI.g, m = T0.mode, open = UIA.since('town.screen', T0.n), selT = TK.selT('town.sel', T0.n + ':' + T0.sel), rows = T0.rows(), cur = rows[T0.sel] || null; T0.selTime = selT;
    TK.back(m === 'arena' ? 'ARENA' : this.MODES[m], open, { dark: 0.8 });
    if (m === 'arena') this.board(T0, rows, cur, open, selT); else this.lists(T0, m, rows, cur, open, selT);
    titleSlab(this.MODES[m], open, { n: 3 }); TK.sparks(); this.tipDraw();
    const say = { arena: cur ? cur.practice ? 'Arena enemies reached so far. Practice gives no rewards and costs nothing.' : cur.runs ? 'Won runs are saved here, up to twelve.' : Arena.going() && Arena.going().T === cur.T.id ? 'Continue from the paused round.' : 'Five fights in a row. A loss restarts from the first fight.' : '', arenaRun: 'Boons, gear and skills come from the chosen run. Fighters use their current levels.', arenaRuns: 'Won runs are saved here, up to twelve.', arenaFull: 'Up to ' + arNum(AR_ROOM).toLowerCase() + ' runs can be saved. Choose a run to delete.', arenaRunDo: cur && cur.k === 'LOCK' ? 'A locked run cannot be deleted.' : '', arenaFoe: 'Arena enemies reached so far.', arenaPart: 'R restarts, T returns to this list.' }[m];
    const verb = !cur ? null : m === 'arena' ? (cur.practice || cur.runs ? 'open' : Arena.going() && Arena.going().T === cur.T.id ? 'continue' : 'choose') : m === 'arenaRun' ? 'start' : m === 'arenaFull' ? 'delete' : m === 'arenaPart' ? 'start' : 'choose', pairs = (rows.length > 1 ? [['ARROWS', 'choose']] : []).concat(verb ? [['SPACE', verb]] : [], m === 'arenaPart' && this.bring(this.foe.T).length > 1 ? [['Q', ''], ['E', 'other run']] : [], [['SHIFT', 'back']]);
    TK.foot(say, pairs, T0.denyT, T0.msg); TK.version(); coverOpen(open, T0.backDir ? -1 : 1);
  },
  board(T0, rows, cur, open, selT) {
    const g = UI.g, n = rows.length, step = n > 9 ? 23.5 : n > 8 ? 25 : n > 7 ? 28 : n > 6 ? 31 : 36; const many = n > 9, sp = many ? uiTextW('  ') - uiTextW(' ') || 3 : 3, R2 = many ? rows.map((r, i) => (i === T0.sel || !r.tag ? r : Object.assign({}, r, { tag: ' '.repeat(Math.max(1, Math.round(uiTextW(r.tag) / sp))) }))) : rows;
    const n2 = cur && bigText(cur.k, 3, CREAM).tw + uiTextW(cur.tag || '') + T0.sel * 3 > 174 ? 2 : 3;
    TK.cmd(R2, { x: 24, y: many ? 65 : 74, step, n: 2, n2, w: 230, minW: 150, slope: -0.03, stag: 3 }, T0.sel, selT, open);
    // ten rows stand close enough to cover the feet of each other's tags, so those go on last
    if (many && open > 0.45) rows.forEach((r, i) => { if (i === T0.sel || !r.tag) return; const x = 24 + i * 3 + Math.max(150, bigText(r.k, 2, CREAM, {}).tw + 34 + uiTextW(r.tag) + 14) - 12, y = 65 + i * step + (i > T0.sel ? (12 * n2 + 12 - step) * ease(UIK.t - selT, 0.18) : -3); uiText(r.tag, x, Math.round(y + 19 - (x - 24) * 0.03), { color: HOT[2], align: 'right' }); }); if (!cur) return;
    const x = 306, y = 58, w = 318, h = 262, ck = back(open - 0.05, 0.3), cx = Math.round(x + (1 - ck) * 200); TK.card(cx, y, w, h); const tx = cx + 20, tw = w - 36;
    if (cur.practice) { TK.head('PRACTICE', tx, y + 18); let yy = uiWrap('Practice the whole fight, the big move only, or one attack on repeat.', tx, y + 34, tw, { color: HY.body }) + 6; Arena.known().slice(-10).forEach((q, i) => this.frame(Arena.face(q.R), tx + (i % 5) * 56, yy + Math.floor(i / 5) * 62, 48, 54)); return; }
    if (cur.runs) { TK.head('SAVED RUNS', tx, y + 18); let yy = y + 34; for (const R of Arena.runs().slice(0, 12)) { uiText(Arena.name(R), tx, yy, { color: HY.cream }); uiText((R.lock ? 'locked  ·  ' : '') + R.boons.length + ' boons', tx + tw, yy, { color: HY.dim, align: 'right' }); yy += 13; } return; }
    const T = cur.T, L = arRounds(T), k = Arena.reached(T), G = Arena.going(), on = G && G.T === T.id, won = Arena.won(T);
    TK.head(T.name.toUpperCase(), tx, y + 18); uiText('LEVEL ' + T.lv, tx + tw, y + 18, { color: Levels.level('hero') < T.lv - 1 ? '#ff9a6a' : HY.dim, align: 'right' });
    let yy = y + 30; const age = UIK.t - selT;
    if (!k) { yy = uiWrap('Not attempted yet. ' + arNum(L.length) + ' fights in a row.', tx, yy + 8, tw, { color: HY.body }); }
    else {
      L.slice(0, k).forEach((R, i) => { const q = back(age - 0.03 - i * 0.05, 0.24); if (q > 0) this.frame(Arena.face(R), Math.round(tx + i * 57), Math.round(yy + (1 - q) * 14), 50, 96, { hot: on ? i === G.round : i === k - 1, beat: won ? true : on ? i < G.round : i < k - 1 }); });
      yy += 112; L.slice(0, k).forEach((R, i) => { uiText((i + 1) + '', tx, yy, { color: HOT[2] }); uiText(Arena.enc(R).name, tx + 14, yy, { color: on && i === G.round ? HOT[1] : HY.cream }); yy += 12; });
      if (k < L.length) { uiText(L.length - k === 1 ? 'One more fight' : arNum(L.length - k) + ' more fights', tx + 14, yy, { color: HY.dim }); yy += 12; }
    }
    yy += 6; if (on) { uiBox(tx, yy - 4, tw, 1, '#3a1a16'); uiText('Paused at round ' + (G.round + 1), tx, yy + 8, { color: HY.gold }); uiText('with ' + (G.name || 'a saved run'), tx + tw, yy + 8, { color: HY.body, align: 'right' }); yy += 16; }
    if (typeof ArenaGifts !== 'undefined') { const P = ArenaGifts.of(T), had = P.filter(id => ArenaGifts.has(id)); if (had.length) { uiBox(tx, yy - 4, tw, 1, '#3a1a16'); uiText('PRIZES WON', tx, yy + 9, { color: HOT[2], track: 1 }); had.forEach((id, i) => { arIcon(id, tx + 70 + i * 19, yy - 2); this.spots.push({ gear: { id, lv: 0 }, x: tx + 70 + i * 19, y: yy - 2, w: 15, h: 15 }); }); } }
  },
  lists(T0, m, rows, cur, open, selT) {
    const h = m === 'arenaRunDo' ? 22 : 17, gap = 3, fit = Math.floor((TK.LIST_BOT - TK.LIST_TOP) / (h + gap)), first = clamp(T0.sel - Math.floor(fit / 2), 0, Math.max(0, rows.length - fit)), last = Math.min(rows.length, first + fit);
    TK.list({ rows, x: 18, y: TK.LIST_TOP, w: 270, h, gap, first, last, sel: T0.sel, selT, open, deny: T0.denyT ? uiDeny(UIA.now() - T0.denyT) : 0, draw: (r, i, x, y, w, hh, on) => {
      const col = on ? '#ffffff' : HY.cream, R = x + w - 10, ty = y + Math.round(hh / 2) + 3;
      if (r.R) { uiText(Arena.name(r.R), x, ty, { color: col }); const f = m === 'arenaRun' ? Arena.fit(r.R, this.T) : 2; uiText(m === 'arenaRun' ? ['too weak', 'weak', ''][f] || r.R.boons.length + ' boons' : (r.R.lock ? 'locked  ·  ' : '') + r.R.boons.length + ' boons', R, ty, { color: f === 0 ? '#ff7a5a' : f === 1 ? '#ffb27a' : on ? HY.cream : HY.dim, align: 'right' }); }
      else if (r.foe) { uiText(Arena.enc(r.foe.R).name, x, ty, { color: col }); uiText(r.foe.T.name, R, ty, { color: on ? HY.cream : HY.dim, align: 'right' }); }
      else if (r.label) { uiText(r.label, x, ty, { color: r.part ? (on ? '#ffffff' : HY.gold) : col }); if (r.move) uiText(MOVES[r.move.id].blows.filter(b => b.input === 'guard').length + (MOVES[r.move.id].blows.filter(b => b.input === 'guard').length === 1 ? ' hit' : ' hits'), R, ty, { color: on ? HY.cream : HY.dim, align: 'right' }); }
      else uiText(r.k, x, ty, { color: col, track: 1 });
    } });
    if (last < rows.length) uiText('more below', 270, TK.LIST_BOT + 4, { color: HY.dim, align: 'right' });
    if (!cur) return; const ck = back(open - 0.05, 0.3), x = Math.round(306 + (1 - ck) * 200), y = 58, w = 318, hh = 262; TK.card(x, y, w, hh); const tx = x + 20, tw = w - 36;
    if (m === 'arenaFoe' || m === 'arenaPart') { const q = m === 'arenaFoe' ? cur.foe : this.foe, E = Arena.enc(q.R), K = KITS[E.kinds[0]]; TK.head(E.name.toUpperCase(), tx, y + 18); this.frame(E.kinds[0], tx, y + 30, 118, 118, { hot: true, lean: 12 });
      let yy = y + 40; const bx = tx + 134, bw = tw - 134; if (K.arSay) { uiText('TIPS', bx, yy, { color: HOT[2], track: 1 }); yy = uiWrap(K.arSay, bx, yy + 14, bw, { color: HY.cream }) + 6; }
      if (m === 'arenaPart') { if (cur.move) { const v = MOVES[cur.move.id], tell = foeTell({ id: cur.move.id, actor: { kind: cur.move.kind } }, cur.move.id); uiText(v.name.toUpperCase(), bx, yy, { color: HY.gold, track: 1 }); if (tell) uiWrap(tell, bx, yy + 13, bw, { color: HY.body }); }
        const R = this.practiceRun(); uiBox(tx, y + 162, tw, 1, '#3a1a16'); if (R) { uiText('RUN', tx, y + 176, { color: HOT[2], track: 1 }); uiText(Arena.name(R), tx + 34, y + 176, { color: HY.cream }); this.gear(R, tx, y + 184); } } return; }
    const R = cur.R || Arena.runs().find(r => r.id === (this.run || {}).id); if (!R) return; TK.head(Arena.name(R).toUpperCase(), tx, y + 18); uiText('AREA ' + R.area, tx + tw, y + 18, { color: HY.dim, align: 'right' });
    if (R.plays) uiWrap(R.plays, tx, y + 32, tw, { color: HY.body }); const y1 = y + (R.plays ? 58 : 32); this.gear(R, tx, y1); uiBox(tx, y1 + 46, tw, 1, '#3a1a16'); uiText('BOONS', tx, y1 + 60, { color: HOT[2], track: 1 }); this.icons(R, tx, y1 + 66, 12, 4);
  },

  // ------------------------------------------------ drawing: between rounds
  run_(U, t) {
    TK.start(); this.spots = []; const g = UI.g, m = U.mode, open = UIA.since('run.screen', U.n), selT = TK.selT('arena.sel', U.n + ':' + U.sel), rows = U.rows(), cur = rows[U.sel], L = Arena.last || {}, O = Arena.on; g.fillStyle = 'rgba(11,6,7,0.62)'; g.fillRect(0, 0, UW, UH);
    const word = m === 'arena' ? 'ROUND ' + (O.i + 1) : m === 'arenaLost' ? 'DEFEATED' : L.T.name.toUpperCase() + ' WON'; TK.back(word, open, { dark: 0.3 });
    if (m === 'arena') this.rest(U, O, rows, open, selT); else if (m === 'arenaLost') this.lost(U, L, rows, open, selT); else this.won(U, L, rows, open, selT);
    titleSlab(word, open, { n: 3 }); TK.sparks(); if (ArenaBook.bad) uiText('Arena progress could not be saved.', UW - 14, 20, { color: '#ff9a6a', align: 'right', edge: 'line' }); this.tipDraw();
    const say = m === 'arena' ? ({ FIGHT: O.i ? 'All fighters start at full HP. Ultimate rings keep their charge.' : 'All fighters start at full HP.', LINEUP: 'Choose the starting fighters and the bench.', GEAR: 'Change the gear of each fighter.', SKILLS: 'Change the skills and ultimate of each fighter.', 'STOP FOR NOW': 'Saves the tournament at this round. It can be continued later, even after the game is closed.', 'GIVE UP': 'Ends this tournament. The next attempt starts from round 1.' })[cur && cur.k] || '' : m === 'arenaLost' ? ({ AGAIN: 'Restart from round 1 with the same run.', 'BACK TO TOWN': 'Levels gained in the tournament are kept.' })[cur && cur.k] || 'Practice gives no rewards and costs nothing.' : cur && cur.gift ? (rows.length > 1 ? 'Choose one prize. The others are offered again after the next win.' : 'This is the last prize not owned yet.') : L.embers ? 'The embers are added to the total in town.' : 'The prize is stored in town.';
    TK.foot(L.unsaved || L.retry ? 'Save failed. Retry before leaving.' : say, (rows.length > 1 ? [['ARROWS', 'choose']] : []).concat([['SPACE', cur && cur.gift ? 'take' : 'choose']]), U.denyT, U.msg); TK.version();
  },
  rest(U, O, rows, open, selT) {
    TK.cmd(rows, { x: 24, y: 72, step: 34, n: 2, n2: 3, w: 230, minW: 140, slope: -0.03, stag: 3 }, U.sel, selT, open);
    const g = UI.g, E = Arena.enc(O.R), kind = E.kinds[0], ck = back(open - 0.05, 0.3), x = Math.round(306 + (1 - ck) * 200), y = 52, w = 318; TK.card(x, y, w, 186); const tx = x + 20, tw = w - 36, L = arRounds(O.T);
    uiText(O.T.name.toUpperCase(), tx, y + 16, { color: HOT[2], track: 2 }); L.forEach((R, i) => { const px = tx + tw - (L.length - i) * 13; uiBox(px, y + 9, 10, 6, '#0a0607'); uiBox(px + 1, y + 10, 8, 4, i < O.i ? HOT[2] : i === O.i ? HOT[0] : '#3a2622'); });
    this.frame(kind, tx, y + 28, 138, 142, { hot: true, lean: 14 }); const bx = tx + 158, bw = tw - 158; let yy = y + 40; uiText('NEXT', bx, yy, { color: HY.dim, track: 1 }); yy += 14; for (const l of uiWrapLines(E.name, bw)) { uiText(l, bx, yy, { color: '#ffffff' }); yy += 12; }
    const K = KITS[kind], F = ArenaBook.get(); if (K.arSay && ((F.beat || {})[kind] || (F.fell || {})[O.T.id])) { yy += 6; uiText('TIPS', bx, yy, { color: HOT[2], track: 1 }); uiWrap(K.arSay, bx, yy + 13, bw, { color: HY.body }); }
    // the party as they'll start: their rings, and the items a fight starts with
    const y2 = 248, s = Run.s, P = [{ kind: 'hero', od: s.od }].concat(s.party); TK.card(x, y2, w, 72); P.forEach((p, i) => { const cx = tx - 4 + i * 58; uiBox(cx, y2 + 8, 22, 22, '#0a0605'); uiPic(r2Face(p.kind, (p.od || 0) >= OD_MAX ? 'ready' : null), cx + 1, y2 + 9); bar(UI.g, cx, y2 + 33, 46, 3, (p.od || 0) / OD_MAX, (p.od || 0) >= OD_MAX ? HOT[1] : HOT[3]); uiText(i <= PARTY_MAX ? 'starts' : 'bench', cx + 26, y2 + 22, { color: i <= PARTY_MAX ? HY.gold : HY.dim }); });
    let bxx = tx; uiText('ITEMS', bxx, y2 + 54, { color: HOT[2], track: 1 }); bxx += 38; const Q = pouchFill(Run.s ? Run.mods() : {}), B = POUCH_ORDER.filter(id => Q[id] > 0); if (!B.length) uiText('empty', bxx, y2 + 54, { color: HY.dim }); for (const id of B) { bottleIcon(bxx, y2 + 45, POUCH[id].tones); uiText('x' + Q[id], bxx + 12, y2 + 54, { color: HY.body }); this.spots.push({ head: POUCH[id].name, text: POUCH[id].hint, x: bxx - 2, y: y2 + 44, w: 24, h: 14 }); bxx += 34; }
  },
  lost(U, L, rows, open, selT) {
    TK.cmd(rows, { x: 24, y: 150, step: 38, n: 2, n2: U.sel ? 2 : 3, w: 300, minW: 160, slope: -0.03, stag: 3 }, U.sel, selT, open);
    const E = Arena.enc(L.R), x = 340, y = 52, ck = back(open - 0.05, 0.3), cx = Math.round(x + (1 - ck) * 200), w = 284; TK.card(cx, y, w, 262); const tx = cx + 20, tw = w - 36, B = L.by; this.frame(E.kinds[0], tx, y + 20, 92, 92, { hot: true, lean: 10 });
    const bx = tx + 104, bw = tw - 104; let yy = y + 30; uiText('ROUND ' + (L.i + 1), bx, yy, { color: HY.dim, track: 1 }); yy += 14; for (const l of uiWrapLines(E.name, bw)) { uiText(l, bx, yy, { color: '#ffffff' }); yy += 12; } if (L.near) uiText(L.near.pct + '% HP left', bx, yy + 4, { color: HOT[1] });
    yy = y + 130; if (B) { uiText('FINAL HIT', tx, yy, { color: HOT[2], track: 2 }); yy += 18; const T = bigText(B.name, 2, CREAM, { outline: INK }); if (T.tw < tw) { drawT(UI.g, T, tx, yy - 8); yy += 26; } else { uiText(B.name, tx, yy, { color: '#ffffff' }); yy += 14; }
      uiText((B.of > 1 ? arNth(B.n) + ' of ' + arNum(B.of).toLowerCase() + ' hits, on ' : 'On ') + KITS[B.who].name, tx, yy, { color: HY.body }); yy += 14; const ms = B.d == null ? null : Math.abs(B.d); uiText(ms == null ? 'Nothing was pressed in time.' : B.grade === 'clean' ? 'The block was clean, but not enough HP was left.' : 'Pressed ' + ms.toFixed(2) + ' seconds ' + (B.d < 0 ? 'too early.' : 'too late.'), tx, yy, { color: HOT[1] }); yy += 18; }
    const K = KITS[E.kinds[0]]; if (K.arSay) { uiBox(tx, yy - 6, tw, 1, '#3a1a16'); uiWrap(K.arSay, tx, yy + 8, tw, { color: HY.body }); }
  },
  won(U, L, rows, open, selT) {
    const g = UI.g, cards = rows.filter(r => r.gift); if (cards.length) {
      const say = L.n === 1 && typeof ArHouse !== 'undefined' ? ArHouse.SAY[L.T.id] : null; if (say) uiPortrait('armourer', 'laughing', 556, 20, 62, {}); uiText(say || 'Choose a prize.', 24, 76, { color: HY.cream, edge: 'line' }); const w = 190, h = 214, y = 92;
      cards.forEach((r, i) => { const G = GEAR[r.gift], on = i === U.sel, q = back(open - 0.1 - i * 0.07, 0.3), lift = on ? Math.round(5 * ease(UIK.t - selT, 0.14)) : 0, x = Math.round(20 + i * 204 + (1 - q) * 260), cy = y - lift; if (q <= 0) return;
        slab(g, x + 5, cy + 5, w, h, 12, '#05040a'); slab(g, x, cy, w, h, 12, on ? '#33211f' : '#1c1416'); g.fillStyle = on ? HOT[1] : HOT[4]; g.fillRect(x + 12, cy, w - 12, 2); const F = itemFor(r.gift); arIcon(r.gift, x + 20, cy + 14, 3);
        uiText(G.slot === 'weapon' ? (F.who ? KITS[F.who].name + "'s weapon" : 'Weapon') : G.slot === 'armor' ? 'Armor' : 'Charm', x + 74, cy + 28, { color: F.who ? F.col : HY.dim }); let yy = cy + 76; for (const l of uiWrapLines(G.name.toUpperCase(), w - 34)) { uiText(l, x + 16, yy, { color: on ? '#ffffff' : HY.cream, track: 1 }); yy += 13; }
        yy = uiWrap(Object.entries(G.stat).map(([k, v]) => statText(k, v)).join('   '), x + 14, yy + 2, w - 34, { color: HY.gold }); uiWrap(gearText(G), x + 14, yy + 5, w - 34, { color: HY.body }); if (TK.live()) TK.rect(x, cy, w, h, i); });
      return;
    }
    TK.cmd(rows, { x: 24, y: 262, step: 34, n: 2, n2: 2, w: 230, minW: 140, slope: -0.03 }, U.sel, selT, open); let y = 92; const x = 24;
    if (L.took) { const G = GEAR[L.took]; slab(g, x + 4, y + 4, 300, 62, 10, '#05040a'); slab(g, x, y, 300, 62, 10, '#241719'); arIcon(L.took, x + 14, y + 9, 3); uiText(G.name, x + 68, y + 20, { color: '#ffffff' }); uiWrap(gearText(G), x + 68, y + 34, 220, { color: HY.body }); y += 78; }
    if (L.call) { const v = MOVES[L.call.move]; slab(g, x + 4, y + 4, 300, 70, 10, '#05040a'); slab(g, x, y, 300, 70, 10, '#33211f'); g.fillStyle = HOT[1]; g.fillRect(x + 10, y, 290, 2); uiPic(r2Face(L.call.who, 'ready'), x + 18, y + 14); uiText('NEW ULTIMATE FOR ' + KITS[L.call.who].name.toUpperCase(), x + 48, y + 18, { color: HOT[1], track: 1 }); uiText(v ? v.name : '', x + 48, y + 32, { color: '#ffffff' }); uiWrap(L.call.text, x + 48, y + 45, 236, { color: HY.body }); y += 86; }
    if (L.unsaved || L.retry) uiWrap('The prize is not saved yet. Choose RETRY SAVE to try again.', x, y + 10, 300, { color: HY.cream, edge: 'line' });
    else if (!L.took && !L.call) uiWrap(L.gifts && L.gifts.length ? '' : 'Every prize from this tournament is already owned.' + (L.embers ? ' Reward: ' + L.embers + ' embers.' : ''), x, y + 10, 300, { color: HY.cream, edge: 'line' });
    const R = L.T.rounds; let fx = 360; arRounds(L.T).forEach((q, i) => { this.frame(Arena.face(q), 372 + (i % 3) * 84 - Math.floor(i / 3) * 12, 86 + Math.floor(i / 3) * 104, 74, 92, { hot: true, beat: true }); });
  },
};
const arNum = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][n] || String(n);
const arNth = n => ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'][n] || n + 'th';
// boons that do nothing in here: gold, shops, maps, campfires, or a rule only their own area has
const AR_IDLE = new Set(['tithe', 'purse', 'kHatSimon', 'kFinders', 'spareChange', 'kMistLantern', 'openHand', 'blueprint', 'emptyBowl', 'climbRule', 'tlrSeams', 'kDeck', 'kRedBall', 'goodCompany', 'kReceipt', 'dressing', 'kHatSister', 'sisTwo', 'sisGuard', 'seaLegs', 'hardBargain', 'followLight', 'grounded', 'groundStake', 'kEelSkin', 'goldTooth', 'bothHalf', 'mercyKnife', 'kRoadStar', 'nightVision']);
// a piece's picture on its tile, n times its size (15 by 15)
function arIcon(id, x, y, n = 1) { const g = UI.g, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(itemArt(id, true, n), Math.round(x), Math.round(y)); g.imageSmoothingEnabled = sm; }

// ---------------------------------------------------------------- hooked into the town and the run's screens
{
  const A = ArenaUI, mine = () => A.mine(Town.mode);
  Object.assign(TOWN_TITLE, A.MODES); Object.assign(TOWN_UP, A.UP);
  const rw = Town.rows; Town.rows = function () { if (!mine()) return rw.apply(this, arguments); if (A.L && A.Lk === this.mode + this.n && App.wall - A.Lt < 0.4 && A.Ls === ArenaBook.d) return A.L; A.L = A.rows(this.mode); A.Lk = this.mode + this.n; A.Lt = App.wall; A.Ls = ArenaBook.d; return A.L; };
  const op = Town.open; Town.open = function (m, keep) { return op.call(this, m === 'arena' && Arena.full() ? 'arenaFull' : m, keep); };
  const dr = Town.draw; Town.draw = function (t) { return mine() ? A.town(this, t) : dr.apply(this, arguments); };
  const ke = Town.key; Town.key = function (c) {
    if (!mine()) return ke.apply(this, arguments); const L = this.rows();
    if (this.mode === 'arenaPart' && (c === 'KeyQ' || c === 'KeyE')) { const B = A.bring(A.foe.T), i = B.indexOf(B.find(r => r.id === (A.practiceRun() || {}).id)); if (B.length > 1) { A.runId = B[(i + (c === 'KeyE' ? 1 : -1) + B.length) % B.length].id; Sfx.play('uiMove'); } return true; }
    if (DODGE_KEYS.has(c) || c === 'Backspace') { Sfx.play('uiBack'); this.backDir = 1; const up = A.UP[this.mode]; Town.open(up, true); return true; }
    if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(c)) { if (L.length) { this.sel = (this.sel + L.length - 1) % L.length; Sfx.play('uiMove'); } return true; }
    if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(c)) { if (L.length) { this.sel = (this.sel + 1) % L.length; Sfx.play('uiMove'); } return true; }
    if (ACT_KEYS.has(c)) { const r = L[clamp(this.sel, 0, L.length - 1)]; this.backDir = 0; if (r) r.act(); return true; } return false;
  };
  const ho = Town.hover; Town.hover = function (x, y) { if (!mine()) return ho.apply(this, arguments); const i = TK.rowAt(x, y); if (i >= 0 && i !== this.sel && i < this.rows().length) { this.sel = i; Sfx.play('uiMove'); } };
  const cl = Town.click; Town.click = function (x, y, b) { if (!mine()) return cl.apply(this, arguments); if (b === 2) return this.key('ShiftLeft'); const i = TK.rowAt(x, y); if (i >= 0 && i < this.rows().length) { this.sel = i; this.key('Space'); } };
  // the run's screens. The campfire's own gear, skills and line-up open over them (js/ui2-gear.js, js/stophub.js)
  const B = RunUI, on = () => A.runMode(B.mode) && (!!Arena.own || (B.mode === 'arenaWon' && Arena.last?.won)), over = () => typeof CampSkills !== 'undefined' && CampSkills.on, lin = () => !!B.lineup;
  const r1 = B.rows; B.rows = function () { return on() && !over() ? A.between(this.mode) : r1.apply(this, arguments); };
  const d1 = B.draw; B.draw = function (t) { if (!on() || over()) return d1.apply(this, arguments); A.run_(this, t); if (lin()) CampLineup.draw(); };
  const k1 = B.key; B.key = function (c) {
    if (!on() || over()) return k1.apply(this, arguments); if (lin()) return CampLineup.key(c); const L = this.rows(); if (!L.length) return false;
    if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(c)) { this.sel = (this.sel + L.length - 1) % L.length; Sfx.play('uiMove'); return true; } if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(c)) { this.sel = (this.sel + 1) % L.length; Sfx.play('uiMove'); return true; }
    if (ACT_KEYS.has(c)) { if (App.wall - this.t0 < 0.4) return true; if (!L[this.sel].gift) Sfx.play('ui'); L[clamp(this.sel, 0, L.length - 1)].act(); return true; } return false;
  };
  const h1 = B.hover; B.hover = function (x, y) { if (!on() || over()) return h1.apply(this, arguments); if (lin()) return CampLineup.pointer(x, y, false); const i = TK.rowAt(x, y); if (i >= 0 && i !== this.sel && i < this.rows().length) { this.sel = i; Sfx.play('uiMove'); } };
  const c1 = B.click; B.click = function (x, y, b) { if (!on() || over()) return c1.apply(this, arguments); if (lin()) { if (b === 2) CampLineup.back(); else CampLineup.pointer(x, y, true); return; } if (b === 2) return; const i = TK.rowAt(x, y); if (i >= 0 && i < this.rows().length) { this.sel = i; this.key('Space'); } };
  // the next place behind the break, in place of the road's
  const us = Stage.use; let want = null; Stage.use = function (id) { return us.call(this, want || id); };
  const rr = renderRun; renderRun = function () { const O = Arena.on, E = App.screen === 'run' && on() && O && O.R ? Arena.enc(O.R) : null; want = E && FIELDS[E.field] ? E.field : null; try { return rr.apply(this, arguments); } finally { want = null; } };
}

// ---------------------------------------------------------------- the place: the old Tannery, lit again
{
  const SPOT = { id: 'arena', name: 'The Arena', text: 'Fight super bosses in a row with a saved run.', x: 1072, get label() { const H = typeof ArHouse !== 'undefined' ? ArHouse : null; return H && H.has('glass') ? 42 : H && H.has('sky') ? 62 : H && H.has('stone') ? 80 : 92; }, get open() { return Arena.here(); } };
  STREET_PLACES.push(SPOT); PLACES.push(SPOT);
  const to = townOpen; townOpen = function (id) { return id === 'arena' ? Arena.here() : to.apply(this, arguments); };
}
