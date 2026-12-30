'use strict';
// Plan 40: the new interface for the run screens (docs/ui-kit.md). Built on js/uikit.js.
// The pieces every run screen shares: the chosen blade, the coal rows, tilted lists, the party panel, the footer and
// its key buttons. Ages come from UIA.since, so a test page (no live clock) sees every motion finished.

// overshoot in (the kit's back), or straight there with reduced motion
const r2In = (q, d, c) => (uiMotion() ? back(q, d, c) : 1);
const R2_TILT = -0.03;          // how much the run's lists lean (the kit: -0.03 to -0.08; long rows of words lean least)

// Short single-line labels on the map and in the party list.
function r2Fit(text, room) {
  if (uiTextW(text) <= room) return text;
  let end = text.length;
  while (end && uiTextW(text.slice(0, end) + '..') > room) end--;
  return text.slice(0, end).trimEnd() + '..';
}

// ---------------------------------------------------------------- rows

// not chosen: a coal slab with a short ember tick at its left and a dim underline
function r2Slab(g, x, y, w, h, o = {}) {
  const lean = o.lean === undefined ? 8 : o.lean;
  slab(g, x, y, w, h, lean, o.col || '#191213');
  slab(g, x, y + h, Math.max(0, w - lean), 2, 0, '#3a1a16');
  if (o.tick !== false) { g.fillStyle = o.dim ? '#3a2a26' : HOT[3]; g.fillRect(Math.round(x + lean * 0.5 + 3), Math.round(y + 5), 2, Math.max(2, h - 10)); }
}
// chosen: a heated steel blade on a near-black shadow, the quench glint running along its hot edge, an ember cross at
// the hilt. age: seconds since it was chosen (the glint's clock)
function r2Blade(g, x, y, w, h, age, o = {}) {
  const lean = o.lean === undefined ? 10 : o.lean, tip = o.tip === undefined ? 10 : o.tip;
  slab(g, x + 4, y + 4, w, h, lean, '#05040a', tip);
  blade(g, x, y, w, h, lean, tip, steel);
  const qx = x + ((age * 220) % (w + 60)) - 30;
  for (let j = 1; j <= 2; j++) { g.fillStyle = j === 1 ? HOT[0] : HOT[1]; const xo = Math.round(lean * (1 - (h - j) / h)); g.fillRect(Math.round(Math.max(x + xo, qx)), Math.round(y + h - j), Math.max(0, Math.round(Math.min(16, x + w - 14 - qx))), 1); }
  if (o.mark !== false) { const mx = Math.round(x + lean * 0.5 + 5), my = Math.round(y + Math.min(h / 2, 12) - 1), f = 0.6 + Math.sin(UIK.t * 6) * 0.4; g.fillStyle = f > 0.5 ? HOT[1] : HOT[2]; g.fillRect(mx - 1, my - 3, 3, 7); g.fillRect(mx - 3, my - 1, 7, 3); g.fillStyle = HOT[0]; g.fillRect(mx, my, 1, 1); }
}
// a panel to sit things on: coal, leaning, an ember hairline along its top
function r2Panel(g, x, y, w, h, o = {}) {
  const lean = o.lean === undefined ? 10 : o.lean;
  if (o.shadow !== false) slab(g, x + 5, y + 5, w, h, lean, o.shade || 'rgba(5,4,10,0.6)');
  slab(g, x, y, w, h, lean, o.col || 'rgba(18,13,14,0.92)');
  g.fillStyle = o.edge || HOT[3]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(w - lean), 1);
}
// words drawn on another layer (uiText and the rest draw on UI.g)
function r2On(layer, fn) { const save = UI.g; UI.g = layer; try { fn(); } finally { UI.g = save; } }

// A tilted list of rows. L: { X, W, ys, h, slope }; draw(r, i, x, y, w, h, on, age) draws a row's words over its slab.
// open: seconds since the screen opened; ps: since the choice changed; deny: a refused choice's shake (pixels).
// (2026-12-12) the user: boon text "is a little hard to read like that". L.level: the slabs lean but the words are drawn
// straight over them afterwards, so no letter is cut into steps. draw then gets at(x), how far the slab has leaned at x.
// L.edge(r, i, x, y, w, h, on): what still leans with the slab (a signature boon's gold edges).
const r2RowIn = (L, i, open) => r2In(open - 0.06 - (i - (L.first || 0)) * 0.035, 0.3);
// Rows enter one at a time. Use the same slide and tilt as the drawing, with
// room for the selection highlight so a hover cannot move the row out of reach.
function r2RowAt(L, x, y, open) {
  const yy = y - Math.round((x - L.X) * L.slope);
  return L.ys.findIndex((y0, i) => {
    if (y0 == null || yy < y0 - 1 || yy >= y0 + L.h[i] + 1) return false;
    const k = r2RowIn(L, i, open), left = Math.round(L.X - (1 - k) * 260);
    return k > 0.15 && x >= left && x <= left + L.W + 10;
  });
}
function r2List(L, rows, sel, open, ps, draw, deny = 0) {
  LG.clearRect(0, 0, UW, UH);
  const order = rows.map((_, i) => i).filter(i => i !== sel).concat(rows[sel] ? [sel] : []), words = [];
  r2On(LG, () => {
    for (const i of order) {
      const y = L.ys[i]; if (y == null) continue;
      const r = rows[i], on = i === sel, k = r2RowIn(L, i, open), h = L.h[i];
      if (k <= 0) continue;
      const x = Math.round(L.X - (1 - k) * 260 + (on ? 8 * r2In(ps, 0.3, 1.4) + deny : 0)), w = L.W;
      LG.save(); LG.globalAlpha = clamp(k, 0, 1);
      if (on) r2Blade(LG, x - 2, y - 1, w + 4, h + 2, ps, { lean: Math.min(12, Math.round(h * 0.3)), tip: Math.min(10, Math.round(h * 0.4)) });
      else r2Slab(LG, x, y, w, h, { lean: Math.min(10, Math.round(h * 0.3)), dim: r.dim || r.poor });
      if (!L.level) draw(r, i, x, y, w, h, on, ps); else if (L.edge) L.edge(r, i, x, y, w, h, on);
      LG.restore();
      if (L.level) words.push([r, i, x, y, w, h, on, clamp(k, 0, 1)]);
    }
  });
  const slope = L.slope === undefined ? R2_TILT : L.slope, at = x => Math.round((x - L.X) * slope);
  shearBlit(LC, slope, L.X);
  for (const [r, i, x, y, w, h, on, a] of words) { const g = UI.g; g.save(); g.globalAlpha *= a; draw(r, i, x, y, w, h, on, ps, at); g.restore(); }
}
// What a boon does: bright on every row, with the parts people compare by (numbers, statuses, shares) in gold.
const R2_LEVEL_TILT = -0.015;          // how much a list leans when its words are level
const BOON_MARKS = [[/[+-]?\d+(?:st|nd|rd|th)?(?:%(?: of (?:their |its )?max HP)?)?(?: (?:more |golden )?(?:Focus|Heat|HP|Steady|Resonance|Marks?|turns?)\b)?|\b(?:Haste|Burn|Chill|Static|Kindled?|Marks?|[Dd]oubl(?:e|es|ed)|twice|half|halfway|a third|a quarter|shield|critical hit)\b/g, () => HY.gold], [/\b(?:[Ff]ollow-ups?|follow(?:s|ed)? up)\b/g, () => FU_COL]];          // (plan 73: a follow-up in its own colour)
// Only call out explicit costs and benefits in an event's existing text.
const R2_EVENT_MARKS = [
  [/(?:-\d+|(?:[Ll]ose[s]?|[Pp]ay) \d+)(?:%| (?:gold|HP|embers?))?/g, '#ffac92'],
  [/\+\d+(?:%| (?:gold|HP|Focus|embers?))?/g, '#afe8a3'],
  ...BOON_MARKS,
];
const boonWordsW = (text, w) => Math.max(0, ...uiWrapLines(text, w).map(l => uiTextW(l)));
function boonWords(text, x, y, w, on) { for (const line of uiWrapLines(text, w)) { uiTextTint(line, x, y, { color: on ? '#ffffff' : HY.cream }, BOON_MARKS); y += 10; } return y; }

// ---------------------------------------------------------------- the foot: what the choice does, and the keys

const R2_CODE = { SPACE: 'Space', ESC: 'Escape', SHIFT: 'ShiftLeft', TAB: 'Tab', ENTER: 'Enter', BACKSPACE: 'Backspace', HOME: 'Home', END: 'End', PGUP: 'PageUp', PGDN: 'PageDown' };
const r2Code = k => R2_CODE[k] || (/^[A-Z]$/.test(k) ? 'Key' + k : null);
// keys: [[key, what], ...], right-aligned at xr. Each key is a small coal slab; ones that are one key press are buttons
function r2Keys(keys, xr, y, measure = false) {
  const g = UI.g, parts = keys.map(([k0, what]) => {
    const toks = String(k0).split(' ').filter(Boolean).map(k => ({ k0: k, k: typeof shownKey === 'function' ? shownKey(k) : k }));
    toks.forEach(q => { q.w = uiTextW(q.k) + 8; });
    return { toks, what, w: toks.reduce((a, q) => a + q.w + 2, 0) + 3 + uiTextW(what) };
  });
  const total = parts.reduce((a, p) => a + p.w, 0) + 14 * (parts.length - 1);
  const start = Math.round(xr - total);
  if (measure) return start;
  let x = start;
  for (const p of parts) {
    for (const q of p.toks) {
      const code = r2Code(q.k0), over = code && mouseIn(x - 1, y - 10, q.w + 2, 14);
      if (code) hit(x - 1, y - 10, q.w + 2, 14, () => {}, { click: () => UIK.key(code), id: 'r2key' + q.k0 });
      slab(g, x, y - 9, q.w, 12, 3, over ? HOT[2] : '#2a1e20');
      g.fillStyle = over ? HOT[0] : '#5a4844'; g.fillRect(x + 3, y - 9, q.w - 3, 1);
      uiText(q.k, x + 5, y, { color: over ? INK : CREAM });
      x += q.w + 2;
    }
    uiText(p.what, x + 3, y, { color: HY.dim });
    x += 3 + uiTextW(p.what) + 14;
  }
  return start;
}
// the foot bar; o.col: the words' colour (a refusal is red), o.deny: when a choice was refused (it shakes)
function r2Foot(say, keys, o = {}) {
  const g = UI.g, dk = o.deny !== undefined ? uiDeny(UIA.now() - o.deny) : 0;
  const end = keys && keys.length ? r2Keys(keys, UW - 10, 341, true) : UW;
  const lines = say ? uiWrapLines(say, Math.max(1, end - 28)) : [], stack = lines.length > 2;
  slab(g, -10, 326, UW + 20, stack ? UH - 326 : 22, 10, COAL[0]);
  g.fillStyle = HOT[3]; g.fillRect(0, 325, UW, 1); g.fillStyle = HOT[4]; g.fillRect(0, 326, UW, 1);
  if (keys && keys.length) r2Keys(keys, UW - 10, stack ? 356 : 341);
  if (!say) return;
  if (stack) {
    // Use the bottom strip for the keys, keeping the last choice and camp visible.
    uiWrap(say, 16 + dk, 335, UW - 32, { color: o.col || CREAM }, 10);
  } else lines.forEach((line, i) => uiText(line, 16 + dk, (lines.length === 1 ? 341 : 335) + i * 10, { color: o.col || CREAM }));
}

// ---------------------------------------------------------------- the title

// the screen's name on a steel blade, top left; long names go smaller so it never runs past the middle
// (2026-12-12, the user, from Persona's menus: one screen moves into the next) RunUI.flow: the run menu's chosen blade on
// its way up to be the page's title (dir 1), or back down to its place in the list (dir -1). box: where it sat in the list
const FLOW_T = 0.26;
function r2FlowOn() { const f = RunUI.flow; return !!(f && uiMotion() && UIA.now() - f.t < FLOW_T); }
function r2Flow(over) {
  const f = RunUI.flow; if (!f || !r2FlowOn() || !f.box) return false;
  const g = UI.g, q = ease(UIA.now() - f.t, FLOW_T), k = f.dir > 0 ? q : 1 - q, N = f.n || 4, T4 = bigText(f.word, N, CREAM, { outline: INK, ow: 2, shear: -0.06 });
  if (over) { g.save(); g.globalAlpha *= (1 - q) * 0.75; g.fillStyle = COAL[0]; g.fillRect(0, 0, UW, UH); g.restore(); }
  const n = k < 0.5 ? f.box.n : N, T = n === N ? T4 : bigText(f.word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 });
  const A = f.box, B = { x: -10, y: 10, w: T4.tw + 70, h: 12 * N + 6 }, m = key => lerp(A[key], B[key], k), x = Math.round(m('x')), y = Math.round(m('y')), w = Math.round(m('w')), h = Math.round(m('h'));
  slab(g, x + 6, y + 4, w, h, 14, '#05040a', 14);
  blade(g, x, y, w, h, 14, 14, steel);
  drawT(g, T, x + Math.round(lerp(20, 30, k)), y + Math.round((h - T.th) / 2) - 1);
  return true;
}
function r2Title(word, age, o = {}) {
  if (o.flow && r2FlowOn() && RunUI.flow.dir > 0) return;          // (it is still on its way up: r2Flow draws it)
  const g = UI.g, max = o.max || 360;
  let n = o.n || 4;
  const title = () => bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.022 });
  let T = title();
  while (n > 1 && T.tw > max) { n--; T = title(); }
  const k = o.flow && RunUI.flow && RunUI.flow.dir > 0 && RunUI.flow.word === word ? 1 : r2In(age, 0.3), x = -10 - (1 - k) * 300, h = 12 * n + 6;
  slab(g, x + 6, 14, T.tw + 70, h, 16, '#05040a', 14);
  blade(g, x, 10, T.tw + 70, h, 16, 14, steel);
  drawT(g, T, x + 30, 10 + Math.round((h - T.th - T.extra) / 2) - 1);
  return { w: T.tw + 60, h: h + 10 };
}

// the screens' ground: the road (drawn under by main.js) darkened, then the kit's backdrop laid over it, see-through
function r2Ground(word, age, o = {}) {
  const g = UI.g;
  g.fillStyle = o.veil || 'rgba(11,8,9,0.55)'; g.fillRect(0, 0, UW, UH);
  backdrop(1, word, age, o.wordX === undefined ? 250 : o.wordX, { clear: true, foot: false, wordN: o.wordN || 7, wordY: o.wordY === undefined ? 40 : o.wordY, band: o.band });
}

// ---------------------------------------------------------------- the party's stats and boons (choice screens, the menu)

const R2_STATS = [['STR', 'str'], ['MAG', 'mag'], ['DEF', 'def'], ['RES', 'res'], ['SPD', 'spd'], ['CRIT', 'crit', '%'], ['CRIT DMG', 'cdmg']];
const r2Face = (k, st) => { const n = 'face.' + k + '.' + (st || 'normal') + '.20'; return typeof PicArt !== 'undefined' && PicArt.has(n) ? n : 'face.' + k + '.normal.20'; };
// a boon's note, beside its icon: name, who it is for, what it does at the level held
function r2BoonTip(id, x, y) {
  const B = boonOf(id), w = boonWho(id), g = UI.g;
  const title = boonNameOf(id, Run.owns(id)), owner = w ? 'FOR ' + KITS[w].name.toUpperCase() : B.pair ? B.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'WHOLE PARTY';
  const W0 = Math.max(196, uiTextW(title) + uiTextW(owner) + 30), lines = uiWrapLines(boonTextOf(id, Run.owns(id)), W0 - 18, {}), H0 = 30 + lines.length * 10;
  x = clamp(x, 4, UW - W0 - 8); y = clamp(y, 4, 322 - H0);
  r2Panel(g, x, y, W0, H0, { lean: 6, col: '#120d0e' });
  uiText(boonNameOf(id, Run.owns(id)), x + 10, y + 12, { color: B.follow ? FU_COL : B.sig || B.pair ? '#ffd27a' : B.tier === 2 ? '#ff9a4a' : CREAM });
  uiText(owner, x + W0 - 8, y + 12, { color: w ? HY.gold : HY.dim, align: 'right' });
  boonWords(boonTextOf(id, Run.owns(id)), x + 10, y + 25, W0 - 18, false);
}
// The boon stays in place while a player looks through the haul. Nothing
// here grants an item or writes to the save. Run.stow already counted it.
const RewardLoot = {
  available(U) {
    const R = U.mode === 'reward' && U.reward;
    return !!(R && !R.whoFor && !R.copyFor && R.drops?.length);
  },
  prepare(U) {
    const R = U.reward;
    if (this.screen === U.n && this.drops === R.drops && R.drops.length === this.rows.length) return;
    this.screen = U.n; this.drops = R.drops; this.index = this.recipe = 0;
    this.rows = R.drops.map(([id, n]) => {
      const I = ITEMS[id], gear = GEAR[I.gear];
      const uses = typeof RunLoot === 'undefined' ? [] : RunLoot.recipes(id, false, Run.s);
      const helped = use => use.lines.some(([, have, need, own]) => own && have - n < need);
      // Prefer a recipe this drop completes over one we could already make.
      uses.sort((a, b) => Number(helped(b)) - Number(helped(a)) || a.missing - b.missing);
      const use = uses[0], next = typeof RunLoot !== 'undefined' && tradeOf(id);
      const rank = I.kind === 'print' && use ? (!use.missing ? 7 : 5) : use && helped(use) ? (use.missing ? 3 : 6) :
        I.kind === 'relic' ? 4 : use ? 2 : next ? 1 : 0;
      return { id, n, I, gear, uses, rank, next };
    });
    this.best = this.rows.reduce((a, b) => a.rank >= b.rank ? a : b);
  },
  pick(index) {
    if (this.index !== index) this.recipe = 0;
    this.index = index;
  },
  toggle(U, id) {
    this.prepare(U);
    U.fullLoot = !U.fullLoot; U.tipItem = null; U.itemHits0 = [];
    this.recipe = 0;
    this.pick(Math.max(0, this.rows.findIndex(r => r.id === (id || this.best.id))));
    Sfx.play(U.fullLoot ? 'ui' : 'uiBack');
  },
  key(U, code) {
    if (code === 'Tab' || code === 'KeyI') { this.toggle(U, U.tipItem?.id); return true; }
    if (!U.fullLoot) return false;
    if (DODGE_KEYS.has(code) || ACT_KEYS.has(code) || code === 'Backspace') { this.toggle(U); return true; }
    const left = ['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(code);
    if (left || ['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(code)) {
      U.tipItem = null;
      this.pick((this.index + (left ? -1 : 1) + this.rows.length) % this.rows.length);
      Sfx.play('uiMove');
    } else if (code === 'KeyQ' || code === 'KeyE') {
      const n = this.rows[this.index].uses.length;
      if (n > 1) { this.recipe = (this.recipe + (code === 'KeyQ' ? -1 : 1) + n) % n; Sfx.play('uiMove'); }
    }
    return true;
  },
  costHint(use) {
    if (!use.missing) return 'All costs covered';
    const short = use.lines.filter(([, have, need]) => have < need);
    const embers = short.find(([name]) => name === 'Embers');
    const parts = short.length - (embers ? 1 : 0);
    if (!parts) return 'Need ' + (embers[2] - embers[1]) + ' more embers';
    const [name, have, need] = short[0];
    if (!embers && parts === 1 && !name.includes('?')) return 'Need ' + (need - have) + 'x ' + name;
    return 'Need ' + parts + (parts === 1 ? ' material' : ' materials') + (embers ? ' + embers' : '');
  },
  // A single unobtrusive use beside the title. The complete cost and all
  // alternative uses are available on hover, click or the loot shortcut.
  preview(U, L, open) {
    this.prepare(U);
    const hover = this.rows.find(r => r.id === U.tipItem?.id);
    const row = U.fullLoot ? this.rows[this.index] : hover || this.best;
    const { id, I, gear, uses, next } = row, use = uses[U.fullLoot ? this.recipe : 0];
    const green = '#a8e08a', g = UI.g;
    const have = (Bank.items[id] || 0) + (Run.s.pack[id] || 0);
    if (L.pages.length === 1 && row.rank) {
      const own = use?.lines.find(l => l[3]), print = I.kind === 'print';
      const name = use?.name || gear?.name || I.name;
      const what = print ? itemFor(id).text : own ? I.name + '  ' + own[1] + '/' + own[2] : gear ? itemFor(id).text : 'At the Stall';
      const detail = use ? this.costHint(use) : gear ? 'Equip at camp' : have + '/' + TRADE_N + ' for ' + RunLoot.tradeLabel(next);
      g.save(); g.globalAlpha *= uiMotion() ? uiEase(open - 0.08, 0.18) : 1;
      r2Panel(g, 434, 10, 193, 52, { lean: 6 });
      g.drawImage(itemArt(id, true, 2), 444, 20);
      uiText(r2Fit(name, 140), 482, 24, { color: HY.cream });
      uiText(r2Fit(what, 140), 482, 38, { color: HY.body });
      uiText(r2Fit(detail, 140), 482, 52, { color: use && !use.missing ? green : HY.gold });
      g.restore();
      hit(434, 10, 193, 52, () => {}, { id: 'loot.preview', click: () => this.toggle(U, id) });
    }
    if (!hover && !U.fullLoot) return false;
    const tier = RARITY[I.rar], ink = tier.col, info = itemFor(id);
    r2Panel(g, 2, 72, 170, 250, { lean: 10 });
    uiText(tier.name.toUpperCase(), 13, 89, { color: ink, track: 1 });
    uiText('x' + row.n, 161, 89, { color: HY.cream, align: 'right' });
    g.drawImage(itemArt(id, true), 13, 96);
    uiText(r2Fit(gear?.name || I.name, 124), 36, 109, { color: HY.cream });
    uiText(r2Fit(info.text, 150), 13, 127, { color: info.col });
    uiBox(12, 134, 150, 1, HOT[4]);
    if (gear) {
      const stats = Object.entries(gearStat(gear, 0)).map(([k, n]) => statText(k, n)).join('  /  ');
      uiWrap(stats, 13, 148, 148, { color: CREAM }, 10);
    } else uiText('Home  ' + (Bank.items[id] || 0) + '    Pack  ' + (Run.s.pack[id] || 0), 13, 148, { color: HY.body });
    if (use) {
      uiText(r2Fit(gear ? 'CRAFTING COST' : use.name, 148), 13, 175, { color: HY.gold });
      uiText(!use.missing ? 'All costs covered' : 'Home + pack / Needed', 13, 189, { color: use.missing ? HY.dim : green });
      use.lines.forEach(([name, count, need, own], i) => {
        const y = 205 + i * 13, amount = count + ' / ' + need;
        uiText(r2Fit(name, 143 - uiTextW(amount)), 13, y, { color: own ? HY.gold : HY.body });
        uiText(amount, 161, y, { color: count >= need ? green : '#ffac92', align: 'right' });
      });
      if (uses.length > 1) {
        const cycle = U.fullLoot ? '<   ' + (this.recipe + 1) + ' / ' + uses.length + '   >' : uses.length + ' uses';
        uiText(cycle, 86, 279, { color: HY.gold, align: 'center' });
        for (const d of [-1, 1]) hit(86 + (d - 1) * 36, 267, 36, 18, () => {}, { id: 'loot.use' + d, click: () => U.fullLoot ? this.key(U, d < 0 ? 'KeyQ' : 'KeyE') : this.toggle(U, id) });
      }
    } else {
      const note = gear ? gearText(gear) || 'Equip at camp.' : next ? 'Trade ' + TRADE_N + ' for 1 ' + RunLoot.tradeLabel(next) + ' at the Stall.' : itemInfo(id);
      uiWrap(note, 13, 177, 146, { color: HY.body }, 11);
    }
    uiBox(12, 288, 150, 1, HOT[4]);
    uiText(fallKeepsAll(id) ? 'Always kept' : 'At risk on a loss', 13, 305, { color: fallKeepsAll(id) ? green : HY.gold });
    if (U.fullLoot) uiText((this.index + 1) + '/' + this.rows.length, 161, 305, { color: HY.cream, align: 'right' });
    return true;
  },
};

function r2ItemTip(id, x, y) {
  const I = ITEMS[id]; if (!I) return;
  const G = I.gear ? GEAR[I.gear] : null, f = itemFor(id), g = UI.g, W0 = 210;
  const text = (G && I.kind === 'relic' && gearText(G) ? gearText(G) + ' ' : '') + itemInfo(id), lines = uiWrapLines(text, W0 - 18, {}), H0 = 40 + lines.length * 10;
  x = clamp(x, 4, UW - W0 - 8); y = clamp(y, 4, 322 - H0);
  r2Panel(g, x, y, W0, H0, { lean: 6, col: '#120d0e' });
  uiText(I.name.replace(/^(Relic|Blueprint): /, ''), x + 10, y + 12, { color: RARITY[I.rar] ? RARITY[I.rar].col : CREAM });
  uiText(f.text, x + 10, y + 24, { color: f.col || HY.dim });
  lines.forEach((ln, i) => uiText(ln, x + 10, y + 36 + i * 10, { color: HY.body }));
}
// (polish) a plain note under whatever is pointed at on the run's screens (gold, embers, the map's legend): r2Note says where it is, r2NotesDraw shows it
function r2Note(x, y, w, h, title, text) { (RunUI.notes = RunUI.notes || []).push({ x, y, w, h, title, text }); }
function r2NotesDraw() {
  const L = RunUI.notes || [], m = App.mouse; RunUI.notes = []; if (!m || RunUI.tipBoon || RunUI.tipItem || Options.open || Confirm.open || Glossary.open) return;
  const q = L.find(n => m[0] >= n.x && m[0] < n.x + n.w && m[1] >= n.y && m[1] < n.y + n.h); if (!q) return;
  const g = UI.g, lines = uiWrapLines(q.text, 186, {}), W = Math.min(206, Math.max(uiTextW(q.title), ...lines.map(l => uiTextW(l))) + 20), H = 21 + lines.length * 10, x = clamp(q.x, 4, UW - W - 8), below = q.y + q.h + 3, y = below + H < 322 ? below : q.y - H - 3;
  r2Panel(g, x, y, W, H, { lean: 6, col: '#120d0e' }); uiText(q.title, x + 10, y + 12, { color: HY.gold }); lines.forEach((l, i) => uiText(l, x + 10, y + 24 + i * 10, { color: HY.body }));
}
const R2_GOLD = 'Spent on boons, healing and tempering during this run. Leftover gold is lost when the run ends.', R2_EMBERS = 'Used at the Forge in town. Embers are kept even on a loss.';
// a fighter's stats in this run, two to a line, ones a boon raised in gold
function r2Stats(kind, x, y, colW = 70, o = {}) {
  // (2026-12-30) gold: a boon of this run raised it. It was gold for anything above level 1, so nearly always. Returns whether any is
  const st = kind === 'hero' ? Run.stats() : Run.statsOf(kind), P = kind === 'hero' ? Run.s : (Run.s.party || []).find(p => p.kind === kind), base = fighterWith(kind, P && P.gear || []).st; let any = false;
  R2_STATS.filter(r => lvUses(kind, r[1])).forEach(([name, k, unit], n) => {
    const i = k === 'cdmg' ? 6 : n;          // (its long name has a line of its own)
    const cx = x + (i % 2) * colW, cy = y + Math.floor(i / 2) * (o.lh || 11), up = st[k] > (base[k] || 0), fresh = UIA.since('run.stat.' + kind + k, st[k]); any = any || up;
    uiText(name, cx, cy, { color: HY.dim });
    uiText(k === 'cdmg' ? 'x' + (CRIT_BASE + st[k] / 100).toFixed(2) : st[k] + (unit || ''), k === 'cdmg' ? x + colW + colW - 14 : cx + colW - 14, cy, { color: up && fresh < 0.3 && Math.floor(fresh * 16) % 2 ? '#ffffff' : up ? HY.gold : CREAM, align: 'right' });
  });
  return any;
}
// (polish) a fighter's letter on a boon: Sophie and Simon both start with S, so names that share a letter show two
function r2Initial(k) { const n = KITS[k].name, all = ['hero', 'mage', 'duelist', 'archer', 'healer'].filter(q => q !== k && KITS[q] && KITS[q].name.charAt(0) === n.charAt(0)); return n.slice(0, all.length ? 2 : 1); }
// the boons held: their pictures in rows of perRow (the newest that fit, and a count of the rest); fills RunUI.icons
function r2Boons(x, y, perRow, maxRows) {
  const s = Run.s, seen = [];
  for (const id of s.boons) if (!seen.includes(id)) seen.push(id);
  const cap = perRow * maxRows, show = seen.length > cap ? seen.slice(-(cap - 1)) : seen;
  RunUI.icons = RunUI.icons || [];
  show.forEach((id, i) => {
    const n = Run.owns(id), fresh = UIA.since('run.boon.' + id, n), bx = x + (i % perRow) * 24, by = y + Math.floor(i / perRow) * 25;
    if (!(typeof BoonFly !== 'undefined' && BoonFly.hides(id, n))) boonIconDraw(boonId(id), bx, by, { on: (fresh < 0.25 && Math.floor(fresh * 16) % 2) || RunUI.tipBoon === id || (typeof BoonFit !== 'undefined' && BoonFit.lit(id)) });
    if (typeof BoonFit !== 'undefined' && BoonFit.lit(id)) { const c = BoonFit.stops(BoonFit.now || '').includes(id) ? '#ff7a5a' : '#a8e6a0'; uiBox(bx, by + 24, 23, 1, c); }
    if (n > 1) uiText(boonMaxOf(id) > 1 ? BOON_ROMAN_OF(n) : 'x' + n, bx + 23, by + 23, { color: HY.gold, edge: 'line', align: 'right' });
    if (boonWho(id)) uiText(r2Initial(boonWho(id)), bx + 1, by + 7, { color: typeof IT_WHO !== 'undefined' && IT_WHO[boonWho(id)] ? IT_WHO[boonWho(id)][1] : '#ffffff', edge: 'line' });
    RunUI.icons.push({ id, x: bx, y: by });
  });
  if (show.length < seen.length) { const i = show.length, bx = x + (i % perRow) * 24, by = y + Math.floor(i / perRow) * 25; uiText('+' + (seen.length - show.length), bx + 11, by + 15, { color: HY.dim, align: 'center' }); const more = seen.slice(0, seen.length - show.length); r2Note(bx, by, 23, 23, 'Other boons', more.map(id => boonNameOf(id, Run.owns(id)) + (boonWho(id) ? ' (' + KITS[boonWho(id)].name + ')' : '')).join(', ') + '.'); }
  return seen.length;
}

// Inventory on the road is read-only. Keep the description beside the
// selection so the keyboard, pad and mouse all reveal the same information.
const RunPack = {
  per: 8,
  open() {
    this.tab = itemList(Run.s.pack).length || !this.bottles().length ? 0 : 1;
    this.indices = [0, 0];
  },
  bottles() {
    const P = pouchFill(Run.mods()); return POUCH_ORDER.filter(id => P[id] > 0).map(id => [id, P[id]]);
  },
  choose(tab, index = this.indices[tab]) {
    if (tab === this.tab && index === this.indices[tab]) return;
    this.tab = tab; this.indices[tab] = index; Sfx.play('uiMove');
  },
  key(code) {
    if (['KeyQ', 'KeyE', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)) {
      this.choose(1 - this.tab);
      return true;
    }
    const n = this.tab ? this.bottles().length : itemList(Run.s.pack).length;
    if (!n) return true;
    const i = this.indices[this.tab];
    if (code === 'ArrowUp' || code === 'KeyW') this.choose(this.tab, (i + n - 1) % n);
    if (code === 'ArrowDown' || code === 'KeyS') this.choose(this.tab, (i + 1) % n);
    if (code === 'PageUp' || code === 'PageDown') {
      const pages = Math.ceil(n / this.per), page = Math.floor(i / this.per);
      this.choose(this.tab, ((page + (code === 'PageUp' ? -1 : 1) + pages) % pages) * this.per);
    }
    return true;
  },
  draw() {
    if (!this.indices) this.open();
    const s = Run.s, g = UI.g, loot = itemList(s.pack), bottles = this.bottles();
    const tab = this.tab, rows = tab ? bottles : loot, n = rows.length;
    const i = this.indices[tab] = clamp(this.indices[tab], 0, Math.max(0, n - 1));
    const page = Math.floor(i / this.per), first = page * this.per, pages = Math.ceil(n / this.per);
    const age = UIA.since('pack.item', tab + ':' + i);
    uiText('EMBERS', 612, 24, { color: HY.dim, track: 1, align: 'right' });
    txt(g, String(s.embers), 612, 29, 2, HY.gold, { align: 'right', outline: INK });
    ['LOOT', 'ITEMS'].forEach((title, j) => {
      const x = 16 + j * 146, on = j === tab, count = (j ? bottles : loot).reduce((a, q) => a + q[1], 0);
      if (on) r2Blade(g, x, 76, 140, 23, age, { mark: false, lean: 7, tip: 4 });
      else r2Slab(g, x, 76, 140, 23);
      txt(g, title, x + 14, 80, 1, on ? HOT[0] : HY.dim);
      uiText(String(count), x + 126, 90, { align: 'right', color: on ? HY.gold : HY.body });
      hit(x, 75, 144, 25, () => {}, { id: 'pack.tab.' + j, click: () => this.choose(j) });
    });
    rows.slice(first, first + this.per).forEach(([id, count], j) => {
      const at = first + j, on = i === at, x = on ? 22 : 16, y = 106 + j * 24;
      if (on) r2Blade(g, x, y, 281, 21, age, { lean: 6, tip: 6 });
      else r2Slab(g, x, y, 281, 21, { lean: 6 });
      if (tab) bottleIcon(x + 21, y + 5, POUCH[id].tones);
      else g.drawImage(itemArt(id, true), x + 16, y + 2);
      uiText(r2Fit((tab ? POUCH : ITEMS)[id].name, 192), x + 38, y + 13, { color: on ? HOT[0] : CREAM });
      uiText('x' + count, x + 264, y + 13, { align: 'right', color: on ? HY.gold : HY.dim });
      const select = () => this.choose(tab, at);
      hit(16, y - 1, 294, 23, select, { id: 'pack.row.' + tab + '.' + at, click: select });
    });
    if (n) this.detail(g, ...rows[i]);
    else uiWrap(tab ? 'No items.' : 'No loot yet. Materials come from fights and treasure chests.', 32, 132, 256, { color: HY.body }, 12);
    if (pages > 1) {
      uiText('< PREV', 29, 315, { color: HY.gold });
      uiText((page + 1) + ' / ' + pages, 160, 315, { color: HY.dim, align: 'center' });
      uiText('NEXT >', 294, 315, { color: HY.gold, align: 'right' });
      for (const [x, code] of [[16, 'PageUp'], [232, 'PageDown']]) hit(x, 300, 74, 22, () => {}, { id: 'pack.' + code, click: () => this.key(code) });
    }
    r2Foot(tab ? 'Every fight starts with these items.' : 'Go home or clear the area to keep all loot.', [['ARROWS', 'inspect'], ['Q E', 'tab'], ['SHIFT', 'back'], ['ESC', 'options']]);
  },
  detail(g, id, count) {
    const bottle = this.tab === 1, entry = (bottle ? POUCH : ITEMS)[id], f = bottle ? { text: 'Each fight starts with ' + count, col: HY.gold } : itemFor(id);
    const name = entry.name.replace(/^(Blueprint|Relic): /, ''), gear = entry.gear && GEAR[entry.gear];
    const tier = !bottle && RARITY[entry.rar], title = name.toUpperCase();
    r2Panel(g, 326, 76, 290, 237, { lean: 10 });
    if (bottle) {
      slab(g, 353, 90, 45, 45, 0, '#281a20');
      g.save(); g.translate(364, 97); g.scale(3, 3); bottleIcon(0, 0, entry.tones); g.restore();
    } else g.drawImage(itemArt(id, true, 3), 353, 90);
    uiText(bottle ? 'ITEM' : tier.name.toUpperCase(), 410, 101, { track: 1, color: bottle ? HY.gold : tier.col });
    uiText('x' + count, 601, 101, { color: CREAM, align: 'right' });
    const scale = bigText(title, 2, CREAM).tw <= 192 ? 2 : 1;
    txt(g, title, 408, scale === 2 ? 108 : 114, scale, HOT[0], { outline: INK });
    uiText(f.text, 353, 152, { color: f.col });
    uiBox(350, 160, 250, 1, HOT[4]);
    const relic = entry.kind === 'relic' && gear, print = entry.kind === 'print' && gear;
    if (gear) {
      const stats = Object.entries(gearStat(gear, 0)).map(([k, v]) => statText(k, v));
      uiText(stats.join('  /  '), 351, 176, { color: CREAM });
    }
    if (print) {
      // Count the materials here and at home. Keep undiscovered ingredients hidden.
      const s = Run.s, needs = gear.needs || [];
      uiText('CRAFTING COST (HOME + PACK)', 351, 194, { color: HY.gold, track: 1 });
      const line = (label, have, need, i) => {
        const y = 211 + i * Math.min(14, Math.floor(48 / Math.max(1, needs.length)));
        uiText(label, 352, y, { color: HY.body });
        uiText(have + ' / ' + need, 596, y, { color: have >= need ? '#a8e08a' : '#ffac92', align: 'right' });
      };
      needs.forEach(([part, n], i) => line(itemShown(part), (Bank.items[part] || 0) + (s.pack[part] || 0), n, i));
      if (gear.embers) line('Embers', Bank.embers + s.embers, gear.embers, needs.length);
    } else {
      const text = bottle ? entry.hint : relic ? (gearText(gear) || 'No crafting needed.') : itemInfo(id);
      uiWrap(text, 351, gear ? 192 : 176, 248, { color: HY.body }, 12);
    }
    const safe = bottle || fallKeepsAll(id);
    uiBox(345, 270, 256, 1, HOT[4]);
    uiText(bottle ? 'EVERY FIGHT' : safe ? 'ALWAYS KEPT' : 'AT RISK ON A LOSS', 348, 285, { color: safe ? '#a8e08a' : HY.gold, track: 1 });
    const note = bottle ? 'Refilled at the start of every fight.' : relic ? 'Equip at camp, or at the Gate after the run.' :
      safe ? 'This material comes home even on a loss.' : 'On a loss, ' + (FALL_KEEPS === 1 ? 'one at-risk item can be kept.' : FALL_KEEPS + ' at-risk items can be kept.');
    uiText(note, 348, 300, { color: HY.body });
  },
};

