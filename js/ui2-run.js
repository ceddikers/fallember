'use strict';
// Plan 40: the new interface for the run screens (docs/ui-kit.md). Built on js/uikit.js.
// The pieces every run screen shares: the chosen blade, the coal rows, tilted lists, the party panel, the footer and
// its key buttons. Ages come from UIA.since, so a test page (no live clock) sees every motion finished.

// overshoot in (the kit's back), or straight there with reduced motion
const r2In = (q, d, c) => (uiMotion() ? back(q, d, c) : 1);
const R2_TILT = -0.03;          // how much the run's lists lean (the kit: -0.03 to -0.08; long rows of words lean least)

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
function r2List(L, rows, sel, open, ps, draw, deny = 0) {
  LG.clearRect(0, 0, UW, UH);
  const order = rows.map((_, i) => i).filter(i => i !== sel).concat(rows[sel] ? [sel] : []), words = [];
  r2On(LG, () => {
    for (const i of order) {
      const r = rows[i], on = i === sel, k = r2In(open - 0.06 - i * 0.035, 0.3), y = L.ys[i], h = L.h[i];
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
const BOON_MARKS = [[/[+-]?\d+(?:st|nd|rd|th)?(?:%(?: of (?:their |its )?max HP)?)?(?: (?:more |golden )?(?:Focus|Heat|HP|Steady|Resonance|Marks?|turns?)\b)?|\b(?:Haste|Burn|Chill|Static|Kindled?|Marks?|[Dd]oubl(?:e|es|ed)|twice|half|halfway|a third|a quarter|shield|critical hit)\b/g, () => HY.gold], [/\b(?:[Ff]ollow-ups?|follow(?:s|ed) up)\b/g, () => FU_COL]];          // (plan 73: a follow-up in its own colour)
const boonWordsW = (text, w) => Math.max(0, ...uiWrapLines(text, w).map(l => uiTextW(l)));
function boonWords(text, x, y, w, on) { for (const line of uiWrapLines(text, w)) { uiTextTint(line, x, y, { color: on ? '#ffffff' : HY.cream }, BOON_MARKS); y += 10; } return y; }

// ---------------------------------------------------------------- the foot: what the choice does, and the keys

const R2_CODE = { SPACE: 'Space', ESC: 'Escape', SHIFT: 'ShiftLeft', TAB: 'Tab', ENTER: 'Enter', BACKSPACE: 'Backspace', HOME: 'Home', END: 'End' };
const r2Code = k => R2_CODE[k] || (/^[A-Z]$/.test(k) ? 'Key' + k : null);
// keys: [[key, what], ...], right-aligned at xr. Each key is a small coal slab; ones that are one key press are buttons
function r2Keys(keys, xr, y) {
  const g = UI.g, parts = keys.map(([k0, what]) => {
    const toks = String(k0).split(' ').filter(Boolean).map(k => ({ k0: k, k: typeof shownKey === 'function' ? shownKey(k) : k }));
    toks.forEach(q => { q.w = uiTextW(q.k) + 8; });
    return { toks, what, w: toks.reduce((a, q) => a + q.w + 2, 0) + 3 + uiTextW(what) };
  });
  const total = parts.reduce((a, p) => a + p.w, 0) + 14 * (parts.length - 1);
  const start = Math.round(xr - total);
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
  slab(g, -10, 326, UW + 20, 22, 10, COAL[0]);
  g.fillStyle = HOT[3]; g.fillRect(0, 325, UW, 1); g.fillStyle = HOT[4]; g.fillRect(0, 326, UW, 1);
  const end = keys && keys.length ? r2Keys(keys, UW - 10, 341) : UW;
  if (!say) return;
  const room = end - 28, lines = uiWrapLines(say, room);
  if (lines.length > 2) {
    // Longer item descriptions sit just above the controls.
    r2Panel(g, 6, 299, UW - 12, 24);
    uiWrap(say, 18 + dk, 309, UW - 36, { color: o.col || CREAM }, 10);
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
  let n = o.n || 4, T = bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 });
  while (n > 2 && T.tw > max) { n--; T = bigText(word, n, CREAM, { outline: INK, ow: 2, shear: -0.06 }); }
  const k = o.flow && RunUI.flow && RunUI.flow.dir > 0 && RunUI.flow.word === word ? 1 : r2In(age, 0.3), x = -10 - (1 - k) * 300, h = 12 * n + 6;
  slab(g, x + 6, 14, T.tw + 70, h, 16, '#05040a', 14);
  blade(g, x, 10, T.tw + 70, h, 16, 14, steel);
  drawT(g, T, x + 30, 8 + Math.max(0, 2 * (4 - n)));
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
  const B = boonOf(id), w = boonWho(id), g = UI.g, W0 = 196, lines = uiWrapLines(boonTextOf(id, Run.owns(id)), W0 - 18, {}), H0 = 30 + lines.length * 10;
  x = clamp(x, 4, UW - W0 - 8); y = clamp(y, 4, 322 - H0);
  r2Panel(g, x, y, W0, H0, { lean: 6, col: '#120d0e' });
  uiText(boonNameOf(id, Run.owns(id)), x + 10, y + 12, { color: B.follow ? FU_COL : B.sig || B.pair ? '#ffd27a' : B.tier === 2 ? '#ff9a4a' : CREAM });
  uiText(w ? 'FOR ' + KITS[w].name.toUpperCase() : B.pair ? B.pair.map(k => KITS[k].name.toUpperCase()).join(' + ') : 'WHOLE PARTY', x + W0 - 8, y + 12, { color: w ? HY.gold : HY.dim, align: 'right' });
  boonWords(boonTextOf(id, Run.owns(id)), x + 10, y + 25, W0 - 18, false);
}
// (2026-12-15) an item's note, under where it is pointed at: its name, who it is for, and what it is (a relic: what it does)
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
const R2_GOLD = 'Pays for boons, healing and the smith on this run. What is left at the end is lost.', R2_EMBERS = 'For the Forge in town. They come home even if you fall.';
// a fighter's stats in this run, two to a line, ones a boon raised in gold
function r2Stats(kind, x, y, colW = 70, o = {}) {
  const st = kind === 'hero' ? Run.stats() : Run.statsOf(kind), base = KITS[kind].stats;
  R2_STATS.filter(r => lvUses(kind, r[1])).forEach(([name, k, unit], n) => {
    const i = k === 'cdmg' ? 6 : n;          // (its long name has a line of its own)
    const cx = x + (i % 2) * colW, cy = y + Math.floor(i / 2) * (o.lh || 11), up = st[k] > (base[k] || 0), fresh = UIA.since('run.stat.' + kind + k, st[k]);
    uiText(name, cx, cy, { color: HY.dim });
    uiText(k === 'cdmg' ? 'x' + (CRIT_BASE + st[k] / 100).toFixed(2) : st[k] + (unit || ''), k === 'cdmg' ? x + colW + colW - 14 : cx + colW - 14, cy, { color: up && fresh < 0.3 && Math.floor(fresh * 16) % 2 ? '#ffffff' : up ? HY.gold : CREAM, align: 'right' });
  });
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
  if (show.length < seen.length) { const i = show.length, bx = x + (i % perRow) * 24, by = y + Math.floor(i / perRow) * 25; uiText('+' + (seen.length - show.length), bx + 11, by + 15, { color: HY.dim, align: 'center' }); const more = seen.slice(0, seen.length - show.length); r2Note(bx, by, 23, 23, 'You also have', more.map(id => boonNameOf(id, Run.owns(id)) + (boonWho(id) ? ' (' + KITS[boonWho(id)].name + ')' : '')).join(', ') + '.'); }
  return seen.length;
}

