'use strict';
// Plan 40: the new interface for the town screens (docs/ui-kit.md). Built on js/uikit.js.
// The title and its save slots (js/title.js), the street's hints (js/street.js) and every screen under the town's
// doors (js/town.js) draw with these pieces: a dark backdrop over the street, the title slab, tilted lists whose chosen
// row is a heated steel blade, a card for what the chosen row holds, and the footer with plain words and the keys.
// Drawing only: what each screen does is still in its own file.
//
// The mouse: each list records where its rows are on screen as it draws (TK.rects, sheared with the list), and the
// screen's own hover()/click() ask TK.rowAt, so pointing chooses, a click uses and a right click goes back, exactly as
// the keys do. The keys in the footer are buttons (UI.keyHits, as uiKeys made them).

const TK = {
  rects: [],
  LIST_TOP: 70, LIST_BOT: 318,
  // nothing under a window (Options, the glossary, a yes/no, a lesson) can be pointed at
  live() { return !(Options.open || (typeof Glossary !== 'undefined' && Glossary.open) || (typeof Confirm !== 'undefined' && Confirm.open) || (typeof Coach !== 'undefined' && Coach.on)); },
  // (a frame's areas are kept until the next frame has drawn some: a screen that asks before it draws sees the last ones)
  start() { this.prev = this.rects; this.rects = []; },
  rect(x, y, w, h, i) { this.rects.push([x, y, w, h, i]); },
  rowAt(x, y) { const L = this.rects.length ? this.rects : this.prev || []; for (let k = L.length - 1; k >= 0; k--) { const [rx, ry, rw, rh, i] = L[k]; if (x >= rx && x < rx + rw && y >= ry && y < ry + rh) return i; } return -1; },
  // a row's area, cut in four upright slices that follow the list's tilt
  rectSheared(x, y, w, h, i, slope, pivot) {
    const n = 4, sw = w / n;
    for (let s = 0; s < n; s++) { const sx = x + s * sw, d = Math.round((sx + sw / 2 - pivot) * slope); this.rect(Math.round(sx), y + d, Math.ceil(sw) + 1, h, i); }
  },
  // the sparks the chosen blades throw: stepped once a frame on the interface's clock
  sparks() {
    const t = UIK.t;
    if (Sparks._t === undefined || t < Sparks._t) Sparks._t = t;
    const dt = Math.min(0.1, t - Sparks._t);
    if (dt > 0) { Sparks.step(dt); Sparks._t = t; }
    Sparks.draw(UI.g);
  },
  selT(key, v) { return UIK.t - Math.min(60, UIA.since(key, v)); },

  // ---------------------------------------------------------------- the screen's frame

  // the street dimmed under a screen, the ember band and the screen's word drifting behind
  back(word, open, o = {}) {
    const g = UI.g;
    g.fillStyle = `rgba(11,6,7,${o.dark === undefined ? 0.78 : o.dark})`; g.fillRect(0, 0, UW, UH);
    backdrop(o.lean || 1, word, Math.min(open, 9), o.wordX === undefined ? 250 : o.wordX, { clear: true, band: o.band !== false, foot: o.foot !== false, wordN: o.wordN || 7, wordY: o.wordY });
  },
  // the embers at home, top right: a small slab, the count tweening when it changes
  embers(y = 12) {
    const g = UI.g, emb = Math.round(UIA.tween('town.embers', Bank.embers, 0.4, 0.05)), s = String(emb), T = bigText(s, 2, emb !== Bank.embers ? HOT[0] : HOT[1], { outline: INK });
    const w = Math.max(110, T.tw + uiTextW('EMBERS') + 50), x = UW - w - 6;
    slab(g, x + 4, y + 4, w, 26, 8, '#05040a'); slab(g, x, y, w, 26, 8, '#191213');
    g.fillStyle = HOT[3]; g.fillRect(x + 8, y + 5, 2, 16); g.fillStyle = '#3a1a16'; g.fillRect(x, y + 26, w - 8, 1);
    uiEmber(x + 20, y + 13, HOT[2]);
    uiText('EMBERS', x + 28, y + 17, { color: HY.dim });
    drawT(g, T, x + w - 10 - T.tw, y + 4);
  },
  // the footer: what the choice does in plain words (two lines when it is long), and the keys as buttons.
  // pairs: [[KEY, what]] as uiKeys took them; deny: when a choice was refused (the words shake)
  foot(say, pairs, deny) {
    const g = UI.g, y = 341, m = App.mouse;
    footBar(null, null);
    const parts = (pairs || []).map(([k0, what]) => { const k = typeof shownKey === 'function' ? shownKey(k0) : k0; return { k, k0, what, kw: uiTextW(k) + 8, ww: uiTextW(what) }; });
    const total = parts.reduce((n, p) => n + p.kw + p.ww + 18, 0) - 14;
    let X = UW - 14 - total;
    const keysX = X;
    for (const p of parts) {
      const code = uiKeyCode(p.k0), bw = p.kw + p.ww + 8;
      const over = code && m && m[0] >= X - 3 && m[0] < X - 3 + bw && m[1] >= y - 10 && m[1] < y + 4;
      if (code && UI.keyHits && this.live()) UI.keyHits.push({ x: X - 3, y: y - 10, w: bw, h: 14, code });
      slab(g, X - 2, y - 9, p.kw, 12, 3, over ? HOT[3] : code ? '#2e2224' : '#201819');
      g.fillStyle = over ? HOT[1] : '#5a4844'; g.fillRect(X, y - 9, p.kw - 3, 1);
      uiText(p.k, X + 2, y, { color: over ? HOT[0] : HY.cream });
      uiText(p.what, X + p.kw + 3, y, { color: over ? HOT[0] : HY.body });
      X += p.kw + p.ww + 18;
    }
    if (!say) return;
    const room = keysX - 24 - 16, dk = deny ? uiDeny(UIA.now() - deny) : 0;
    if (uiTextW(say) <= room) { uiText(say, 24 + dk, y, { color: CREAM }); return; }
    const L = uiWrapLines(say, room);
    uiText(L[0], 24 + dk, y - 5, { color: CREAM });
    if (L[1]) uiText(L.length > 2 ? L.slice(1).join(' ') : L[1], 24 + dk, y + 6, { color: CREAM });
  },
  version() { uiText(VERSION, UW - 6, UH - 2, { color: HY.faint, align: 'right' }); },
  // a line said for a moment (made, refused, traded): a short steel blade above the footer, rising in and fading
  // y0: where it sits (the fighter's page puts it up by the tabs, clear of the card at the bottom)
  msg(text, a, y0 = 300) {
    if (a >= 1.8) return;
    const g = UI.g, k = Math.min(1, a / 0.08, (1.8 - a) / 0.3), w = uiTextW(text) + 44, x = Math.round((UW - w) / 2), y = y0 + Math.round((1 - Math.min(1, a / 0.1)) * 6);
    g.save(); g.globalAlpha *= clamp(k, 0, 1);
    slab(g, x + 4, y + 4, w, 18, 8, '#05040a', 8);
    blade(g, x, y, w, 18, 8, 8, steel);
    uiText(text, UW / 2 + 2, y + 12, { color: HOT[0], align: 'center' });
    g.restore();
  },
  // a card: the slab that holds what the chosen row is (its shadow cast down right, a hot line along its top)
  card(x, y, w, h, o = {}) {
    const g = UI.g, lean = o.lean === undefined ? 14 : o.lean;
    slab(g, x + 6, y + 6, w, h, lean, HOT[4]);
    slab(g, x, y, w, h, lean, o.color || 'rgba(20,14,15,0.95)');
    g.fillStyle = HOT[3]; g.fillRect(x + lean, y, w - lean - 10, 1);
  },
  // a small heading in a card
  head(s, x, y, col) { uiText(s, x, y, { color: col || HOT[2], track: 2 }); },

  // ---------------------------------------------------------------- lists

  // A tilted list of small rows (long lists: gear, blueprints, monsters, acts). The chosen row is a heated steel blade
  // that punches out; the others coal slabs with an ember tick. Rows slide in one after another. Drawn flat on a layer,
  // then sheared; each row's area is recorded for the mouse.
  // o: { rows, x, y, w, h, gap, first, last, sel, selT, open, deny, slope, dim(r, i), draw(r, i, x, y, w, h, on) }
  list(o) {
    const t = UIK.t, slope = o.slope === undefined ? -0.018 : o.slope, save = UI.g, age = t - o.selT;
    LG.clearRect(0, 0, UW, UH);
    UI.g = LG;
    let tip = null;
    try {
      for (let i = o.first; i < o.last; i++) {
        const j = i - o.first, r = o.rows[i], on = i === o.sel, inK = back(o.open - 0.05 - j * 0.03, 0.28), dim = o.dim && o.dim(r, i);
        const x = Math.round(o.x - (1 - inK) * 240 + (on ? 8 * back(age, 0.22) + (o.deny || 0) : 0)), y = o.y + j * (o.h + o.gap);
        if (inK <= 0) continue;
        if (on) {
          slab(LG, x + 4, y + 3, o.w, o.h, 8, '#05040a', 8);
          blade(LG, x, y, o.w, o.h, 8, 8, steel);
          // the quench running along the hot edge, and the ember at the hilt
          const qx = x + ((age * 220) % (o.w + 60)) - 30;
          LG.fillStyle = HOT[0]; LG.fillRect(Math.round(Math.max(x + 1, qx)), y + o.h - 1, Math.max(0, Math.round(Math.min(14, x + o.w - 12 - qx))), 1);
          const mx = x + 6, my = y + Math.round(o.h / 2) - 1; LG.fillStyle = 0.6 + Math.sin(t * 6) * 0.4 > 0.5 ? HOT[1] : HOT[2]; LG.fillRect(mx - 1, my - 2, 3, 5); LG.fillRect(mx - 2, my - 1, 5, 3); LG.fillStyle = HOT[0]; LG.fillRect(mx, my, 1, 1);
          tip = { x: x + o.w, y: y + o.h / 2 };
        } else {
          slab(LG, x, y, o.w, o.h, 8, dim ? '#141011' : '#191213');
          LG.fillStyle = '#3a1a16'; LG.fillRect(x, y + o.h, o.w - 8, 1);
          LG.fillStyle = dim ? '#3a2a26' : HOT[3]; LG.fillRect(x + 5, y + 3, 2, o.h - 6);
        }
        o.draw(r, i, x + 13, y, o.w - 13, o.h, on);
        if (this.live()) this.rectSheared(o.x, y - Math.floor(o.gap / 2), o.w + 10, o.h + o.gap, i, slope, o.x);
      }
    } finally { UI.g = save; }
    shearBlit(LC, slope, o.x);
    if (tip && age < 0.04 && this.lastBurst !== o.selT) { this.lastBurst = o.selT; Sparks.burst(tip.x, tip.y + Math.round((tip.x - o.x) * slope), 8, 1); }
  },
  // the big command list (cmdList) with its rows' areas recorded for the mouse. at as cmdList takes it (no get: the
  // screen's own hover chooses, so no keys are pressed for it)
  cmd(rows, at, sel, selT, open) {
    const tip = cmdList(rows, at, sel, selT, open);
    if (!this.live()) return tip;
    const n = at.n || 2, rowH = 14 * n, n2 = at.n2 || n + 1, extra = Math.max(0, 12 * n2 + 6 - rowH - (at.step - rowH) + 6), push = extra * ease(UIK.t - selT, 0.18);
    rows.forEach((m, i) => {
      const x = at.x + i * (at.stag || 0), y = at.y + i * at.step + (i > sel ? push : 0) - (i < sel ? 3 : 0), h = i === sel ? 12 * n2 + 6 : Math.max(rowH, at.step - 2);
      const w = Math.max(at.minW || 0, bigText(m.k, i === sel ? n2 : n, CREAM, {}).tw + 56 + (m.tag ? uiTextW(m.tag) + 14 : 0)) + (i === sel ? 18 : 0);
      const bx = (at.side || 1) > 0 ? x : x + (at.w || 150) - w;
      this.rectSheared(bx, Math.round(y) - 2, w, h + 2, i, at.slope || 0, at.x);
    });
    return tip;
  },
};

// ---------------------------------------------------------------- the town's screens

// which screens use the big command list (short menus); the others use TK.list
const TK_CMD = { gate: 1, kit: 1, forge: 1, stall: 1 };
// a short plain line for the footer: what the chosen row does
function townSay(T, m, r) {
  if (!r) return { town: 'Every place in town you can go into.', pick: 'Nothing to equip here yet.', craft: 'No blueprints yet. They drop from monsters on the road.', trade: 'No materials to trade yet.', archive: 'No monsters met yet.', temper: 'You own no gear yet. Craft a piece first.', break: Bank.gear.length ? 'Nothing here can be broken down. Base gear and relics are kept. Craft a piece first.' : 'You own no gear yet. Craft a piece first.' }[m] || '';
  if (m === 'town') return r.place.text;
  if (m === 'gate') {
    if (r.party) { const k = T.figAt && T.figAt(); return k ? 'Click: open ' + KITS[k].name + "'s gear and skills." : partyOf().length ? 'Gear and skills for everyone. Tab there goes from one fighter to the next.' : 'His gear and skills.'; }
    if (r.dest) return 'Choose an area. Every new run starts in Act 1.';
    return 'New runs start in Act 1. Change gear at campfires.';
  }
  if (m === 'dest') return 'Start in Act 1. ' + r.text;
  if (m === 'kit') return r.slot ? (r.piece ? 'Space: choose another piece for this slot.' : 'Nothing equipped. Space: choose a piece.') : r.artsRow ? 'The skills and ultimate they take on a run.' : 'How their ultimate fills during a fight.';
  if (m === 'pick') return r.none ? 'Equip nothing in this slot.' : 'Equip it for future runs. Camp changes last one run.';
  if (m === 'charge') return odModeOf(Bank.who) === r.odMode ? 'This is the one in use. More ways to fill it are learned by fighting.' : 'Space: fill the ultimate this way instead. More are learned by fighting.';
  if (m === 'art') return artsKnown(r.who, r.art) ? 'Space: equip or unequip. You can change it at campfires too.' : 'Not learned yet.';
  if (m === 'forge' || m === 'stall') return r.text;
  if (m === 'craft') return r.known ? 'Space: craft it from its blueprint, materials and embers.' : 'No blueprint for this piece yet.';
  if (m === 'temper') {
    const a = nextAscension(r.piece), perk = GEAR[r.piece.id].fx5;
    if (a) return a.locked ? 'Clear Area ' + a.rank + ' to unlock Ascension ' + a.name + '.' : 'Ascend for ' + a.embers + ' embers.' + (perk ? ' Keep the +5 effect.' : ' Raise stats.');
    if (r.piece.lv >= TEMPER_MAX) return 'Fully upgraded.';
    return perk ? 'Temper to +5 to unlock the final effect.' : 'Temper to raise stats. Perks start at Rare.';
  }
  if (m === 'break') return T.isWorn(r.piece) ? 'It is equipped. Unequip it at the Gate first.' : T.arm === r.piece.uid ? 'Press again to break it down.' : r.piece.lv ? 'Half its materials come back. The tempering is lost with it.' : 'Half its materials come back. The embers are spent.';
  if (m === 'trade') return 'Space: trade ' + TRADE_N + ' for 1. A trade cannot be undone.';
  if (m === 'archive') return Bank.seen[r.kind] && r.kind !== 'quickscale' && dropsOfFoe(r.kind).some(id => Bank.seen[r.kind].drops[id] && dropChance(r.kind, id) < 1) ? 'Defeat it while it is broken to double its rare and epic drop chances. Win without losing HP and every drop gets a second try.' : 'Everything found out about it so far.';
  if (r.drill) return r.move ? 'Space starts the loop. R retries, T returns to the list.' : 'Pick one attack to practice as many times as you like.';
  if (m === 'yard') return r.course ? 'Space: start the lesson with the sparring master.' : r.rematch ? 'P shows how early or late you press, R restarts, T comes back.' : 'Practice: nothing is won or lost. P shows how early or late you press, R restarts, T comes back.';
  return '';
}

// the steps of a long list's row: its words, drawn where TK.list puts it (x: after the tick, w: to the right end)
function townRow(T, m, r, x, y, w, h, on) {
  const tx = x, col = on ? '#ffffff' : HY.body, R = x + w - 10;
  if (r.place) {
    uiText(r.place.name.toUpperCase(), tx, y + 11, { color: r.shut ? HY.dim : on ? '#ffffff' : HY.cream, track: 1 });
    uiText(r.shut ? 'closed: no one runs it yet' : r.place.text, tx, y + 21, { color: r.shut ? HY.faint : on ? HY.cream : HY.dim });
  } else if (r.dest) {
    const D = T.dests().find(q => q.id === r.dest), lab = r.label.split(': ');
    uiText(lab[0].toUpperCase(), tx, y + 11, { color: on ? HOT[1] : HOT[2], track: 1 });
    uiText(lab.slice(1).join(': '), tx, y + 21, { color: on ? '#ffffff' : HY.cream });
    if (D && D.area === (T.goDest ? T.goDest.area : T.goArea())) uiText('chosen', R, y + 11, { color: HY.gold, align: 'right' });
  } else if (r.trade) {
    const I = ITEMS[r.trade], have = Bank.items[r.trade] || 0;
    itemLabel(r.trade, tx, y + 11, { tile: true, col: on ? '#ffffff' : undefined });
    uiText(have + ' / ' + TRADE_N, R, y + 11, { color: have >= TRADE_N ? HY.gold : HY.faint, align: 'right' });
  } else if (r.course) {
    uiText(r.label, tx, y + 11, { color: col });
    if (r.tag) uiText(r.tag === 'learned' ? 'learned' : 'reward', R, y + 11, { color: r.tag === 'learned' ? HY.faint : HY.gold, align: 'right' });
  } else if (r.rematch) {
    uiText(r.label, tx, y + 11, { color: on ? '#ffffff' : HY.cream });
    uiText('area ' + Math.ceil(r.rematch.act / 3) + '  ·  ' + (r.rematch.road ? 'optional boss' : r.rematch.kind), R, y + 11, { color: r.rematch.road ? HY.gold : on ? HY.cream : HY.dim, align: 'right' });
  } else if (r.kind) {
    uiText(r.met ? foeLabel(r.kind) : '? ? ?', tx, y + 11, { color: !r.met ? HY.faint : on ? '#ffffff' : HY.cream });
    uiText(r.met ? ['', 'elite  ·  ', 'boss  ·  ', 'boss  ·  '][foeRank(r.kind)] + 'beaten ' + r.met.felled : 'not met', R, y + 11, { color: r.met ? (on ? HY.cream : HY.dim) : HY.faint, align: 'right' });
  } else if (r.odMode) {
    const use = odModeOf(Bank.who) === r.odMode;
    uiText(OD_MODES[r.odMode].name, tx, y + 11, { color: use ? '#ffd08a' : col });
    uiText(use ? 'IN USE' : '', R, y + 11, { color: HY.gold, align: 'right' });
  } else if (r.art) {
    const L = artsOf(r.who), A = ARTS[r.who], isUlt = A.ults.includes(r.art), has = isUlt ? L.ult === r.art : L.skills.includes(r.art), locked = !artsKnown(r.who, r.art);
    uiText(locked ? '? ? ?' : MOVES[r.art].name, tx, y + 11, { color: locked ? HY.faint : has ? (isUlt ? '#ffd08a' : '#ffffff') : on ? HY.cream : HY.dim });
    const st = locked ? Levels.waits(r.who, r.art) : has ? (isUlt ? 'ULTIMATE EQUIPPED' : 'EQUIPPED') : isUlt ? 'ultimate unequipped' : 'unequipped';
    uiText(st, R, y + 11, { color: locked ? HY.dim : has ? HY.gold : on ? HY.dim : HY.faint, align: 'right' });
    if (!locked) { const fk = 'art.' + r.who + '.' + r.art; if (Fresh.is(fk)) Fresh.draw(R - 8 - uiTextW(st), y + 11); if (on) Fresh.look(fk); }
  } else if (r.gear) {
    const G = GEAR[r.gear], own = Bank.gear.filter(p => p.id === r.gear).length;
    if (r.known) {
      const PW = T.pieceName(r.gear, 0, tx, y + 11, on, true), FR = itemFor(r.gear);
      const can = !Forge.short(G.needs, G.embers), tag = own ? 'own ' + own : can ? 'can make' : '', fw = typeof CraftTabs !== 'undefined' && CraftTabs.shown(T) ? '' : FR.who ? KITS[FR.who].name : 'anyone';          // (2026-12-13: whose it is, in their colour; the tab says it when there are tabs)
      uiText(tag, R, y + 11, { color: own ? HY.dim : HY.gold, align: 'right' });
      uiText(fw, R - (tag ? uiTextW(tag) + 10 : 0), y + 11, { color: FR.who ? FR.col : HY.dim, align: 'right' });
      if (!G.known) { const fk = 'print.' + r.gear; if (Fresh.is(fk)) Fresh.draw(R - (tag ? uiTextW(tag) + 10 : 0) - (fw ? uiTextW(fw) + 10 : 0), y + 11); if (on) Fresh.look(fk); }
    }
  } else if (r.piece) {
    const p = r.piece, worn = T.isWorn(p);
    T.pieceName(p.id, p.lv, tx, y + 11, on, true);
    const G0 = GEAR[p.id], FR = itemFor(p.id), by = worn && Bank.wearer(p.uid);          // (2026-12-13) who it is for, or who has it equipped
    const tag = m === 'break' && T.arm === p.uid ? 'press again' : worn ? 'equipped' : m === 'temper' && p.lv >= TEMPER_MAX ? (nextAscension(p)?.locked ? 'locked' : nextAscension(p) ? 'ascend' : 'finished') : '', tb = typeof CraftTabs !== 'undefined' && CraftTabs.shown(T), wc = by || FR.who, wn = tb && G0.slot === 'weapon' ? '' : by ? KITS[by].name : FR.who ? KITS[FR.who].name : tb ? '' : 'anyone';
    uiText(wn, R - (tag ? uiTextW(tag) + 8 : 0), y + 11, { color: wc ? IT_WHO[wc][1] : HY.dim, align: 'right' });
    if (tag) uiText(tag, R, y + 11, { color: tag === 'press again' ? '#fff2cc' : on ? HY.cream : HY.dim, align: 'right' });
  } else {
    uiText(r.label, tx, y + 11, { color: r.none ? (on ? HY.cream : HY.dim) : col });
  }
}

// the Gate's party: everyone who has joined, standing in a leaning line, the one chosen lit and the others dim. Each
// figure is a row of the Gate's list (pointing at one chooses them, a click opens their gear).
function gateParty(T, rows, open) {
  // (2026-12-11) the figures stand for the Party row: pointing at one lights them, a click opens their page
  const g = UI.g, t = UIK.t, kinds = ['hero'].concat(partyOf()), n = kinds.length, pi = rows.findIndex(r => r.party), sel = rows[T.sel] || {};
  const hov = T.figAt ? T.figAt() : null;          // (from the last frame's figures, before they are drawn again)
  T.figs = []; T.figTag = null;
  if (!n || pi < 0) return;
  const step = n > 4 ? 64 : n > 2 ? 76 : 92, x0 = 470 - ((n - 1) * step) / 2;
  const order = kinds.map((k, j) => j).sort((a, b) => (kinds[a] === hov) - (kinds[b] === hov) || b - a);
  for (const j of order) {
    const kind = kinds[j], on = kind === hov, nm = `full.${kind}.stand`, im = pic(nm, 1);
    if (!im) continue;
    const inK = back(open - 0.15 - j * 0.06, 0.3), lift = on ? 4 : 0;
    const x = Math.round(x0 + j * step - im.width / 2 + (1 - inK) * 200), y = 320 - im.height - lift + Math.round(Math.sin(t * 2 + j) * 1);
    posed(g, nm, 1, x, y, { shadow: on, dim: on || (sel.party && !hov) ? undefined : 0.55, outline: true });
    if (on) { g.fillStyle = HOT[1]; g.fillRect(x + 6, 321, im.width - 12, 1); g.fillStyle = HOT[3]; g.fillRect(x + 10, 322, im.width - 20, 1); }
    // (2026-12-11, polish) the one pointed at gets their name over their head
    if (on) T.figTag = { kind, x: x + im.width / 2, y };          // (drawn over the card: gateTag)
    T.figs.push([x + 6, y, im.width - 12, im.height, kind]);
    if (TK.live()) TK.rect(x + 6, y, im.width - 12, im.height, pi);
  }
}

// (2026-12-11, polish) the figure pointed at: their name on a small hot plate just over their head, over the card
function gateTag(T) {
  const f = T.figTag; if (!f) return;
  const g = UI.g, nm = KITS[f.kind].name.toUpperCase(), w = uiTextW(nm, { track: 1 }) + 16, nx = Math.round(f.x - w / 2), ny = Math.round(f.y - 15);
  slab(g, nx + 2, ny + 2, w, 12, 3, '#05040a'); slab(g, nx, ny, w, 12, 3, HOT[3]);
  g.fillStyle = HOT[1]; g.fillRect(nx + 3, ny + 11, w - 6, 1);
  uiText(nm, nx + w / 2 + 1, ny + 9, { color: '#ffffff', align: 'center', track: 1 });
}

// the Gate's card for Set out: where the run goes and what everyone's gear does on it
function gateGoCard(T, r, x, y, tw) {
  const D = T.goDest, area = D ? D.area : r.area;
  const an = 1;
  const A = typeof ACTS !== 'undefined' ? ACTS[3 * (area - 1) + an] : null;
  TK.head('SET OUT', x, y); uiText('AREA ' + area + '  ·  ACT ' + an, x + tw, y, { color: HY.dim, align: 'right' }); y += 6;
  if (A) { txt(UI.g, A.name.toUpperCase(), x, y, 2, CREAM, { outline: INK }); y += 34; }
  // (2026-12-11, polish) the act's usual level against the hero's, and a strip of its foes (? until met)
  const id = 3 * (area - 1) + an, par = typeof lvPar === 'function' ? lvPar(an, area) : 0, hl = Levels.level('hero');
  // (2026-12-23) the very first time out there's nothing to compare yet: a level he can't have, nine question marks and a "None" were all it said
  const first = !Bank.runs;
  if (first) { y = uiWrap('Fights and other stops along the road, and a boss at the end of it.', x, y, tw, { color: HY.body }) + 2; }
  else { uiText('Usual level ' + par, x, y, { color: HY.body }); uiText(KITS.hero.name + ', level ' + hl, x + 90, y, { color: hl < par - 1 ? '#ff9a6a' : hl > par + 2 ? HY.dim : HY.gold }); }
  y += 10;
  const met = typeof destKinds === 'function' ? destKinds(id).filter(metKind) : [], unmet = typeof destKinds === 'function' ? destKinds(id).length - met.length : 0;
  if (met.length) {
    const kinds = met, bw = 26, bh = 22, n = Math.min(kinds.length, Math.floor((tw + 4) / (bw + 4))), g = UI.g;
    kinds.slice(0, n).forEach((k, i) => {
      const bx = x + i * (bw + 4), seen = metKind(k), k0 = uiEase(UIA.since('town.screen', T.n) - 0.15 - i * 0.03, 0.18);
      if (k0 <= 0) return;
      g.save(); g.globalAlpha = k0;
      uiBox(bx - 1, y - 1, bw + 2, bh + 2, '#0a0607'); uiBox(bx, y, bw, bh, seen ? '#3a2c2c' : '#150f11');
      const b = seen && destBust(k, bw, bh);
      if (b) g.drawImage(b, bx, y); else uiText('?', bx + bw / 2, y + bh / 2 + 3, { color: HY.faint, align: 'center' });
      if (seen && KITS[k].boss) { g.fillStyle = '#ff9a6a'; g.fillRect(bx, y + bh - 1, bw, 1); }
      g.restore();
    });
    if (kinds.length > n) uiText('+' + (kinds.length - n), x + n * (bw + 4), y + 14, { color: HY.dim });
    y += bh + 4;
    if (unmet) { uiText(unmet > 1 ? unmet + ' more you haven\'t met' : 'One more you haven\'t met', x, y + 7, { color: HY.dim }); y += 9; }
  }
  const fx = [];
  for (const kind of ['hero'].concat(partyOf())) for (const q of wornNowOf(kind)) { const s = gearText(GEAR[q.id], q.lv); if (s) fx.push(KITS[kind].name + ': ' + s); }
  if (!fx.length) return;
  y += 8; TK.head('SPECIAL EFFECTS', x, y); y += 13;
  let shown = 0;
  for (const s of fx) { if (y + uiWrapLines(s, tw).length * 11 > 196) break; y = uiWrap(s, x, y, tw, { color: HY.gold }) + 2; shown++; }
  if (shown < fx.length) uiText('and ' + (fx.length - shown) + ' more', x, y + 2, { color: HY.dim });
}

// ---------------------------------------------------------------- the title

const TitleKit = {
  // the menu: a command list jutting in from the right, low on the picture
  // (2026-12-12) one row of blades along their boots: the old list down the right hid the archer and the healer
  Y: 290, H: 28,
  // rows: [{ label }], sel, age: since the choice changed, open: since the menu came in. Returns where the chosen blade is.
  row(rows, sel, age, open) {
    const g = UI.g, gap = 5, W = rows.map(r => bigText(r.label, 2, CREAM, {}).tw + 30), total = W.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
    let x = Math.round((UW - total) / 2), at = null;
    rows.forEach((r, i) => {
      const on = i === sel, w = W[i], k = uiMotion() ? back(open - i * 0.05, 0.3) : 1, y = this.Y + Math.round((1 - k) * 60) - (on ? Math.round(4 * (uiMotion() ? ease(age, 0.12) : 1)) : 0), h = this.H;
      if (k > 0) {
        slab(g, x + 3, y + 3, w, h, 8, '#05040a');
        if (on) blade(g, x, y, w, h, 8, 8, steel);
        else { slab(g, x, y, w, h, 8, '#191213'); g.fillStyle = HY.hot[3]; g.fillRect(x + 9, y + 7, 2, h - 14); g.fillStyle = '#3a1a16'; g.fillRect(x, y + h, w - 8, 1); }
        const T = bigText(r.label, 2, on ? HOT[0] : '#cbb9a6', { outline: on ? HOT[4] : COAL[0] });
        drawT(g, T, x + Math.round((w - T.tw) / 2) + 2, y + Math.round((h - T.th) / 2) - (on ? 1 : 0));
      }
      if (on) at = { x, y, w };
      TK.rect(x, this.Y - 5, w + gap, h + 8, i);
      x += w + gap;
    });
    return at;
  },
};
