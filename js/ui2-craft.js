'use strict';
// Craft, Temper and Break down, one fighter at a time (2026-12-13). The user: "maybe we can further make it more obvious by
// making crafting menus be more suited per character as well and not just an in general craft? and as you unlock more
// characters, it increases in size?"
// A row of tabs over the list: a face for each fighter who has joined (their weapons), then armor and charms, which anyone
// can equip. The row starts with just the hero and grows as others join; a tab with nothing in it is not there. On a fighter's
// tab the screen takes their colours, and the card says what the piece would change for them against the one they have equipped.
const GEAR_TABS = { craft: 1, temper: 1, break: 1 };
const WEAPON_MANY = { hero: 'Swords', mage: 'Grimoires', duelist: 'Rapiers', archer: 'Bows', healer: 'Lanterns' };
const CraftTabs = {
  cur: 'hero', rects: [], shared: 'hero', faces: [],
  of(id) { const G = GEAR[id]; return G.slot === 'weapon' ? gearWho(G) : G.slot; },
  idOf(r) { return r.gear || (r.piece && r.piece.id); },
  // the tabs with something in them, of the whole list
  tabs(all) { const S = new Set(all.map(r => this.of(this.idOf(r)))); return PARTY_KINDS.concat('armor', 'charm').filter(k => S.has(k)); },
  shown(T) { return GEAR_TABS[T.mode] && this.tabs(this.all(T)).length > 1; },
  who(T) { return this.shown(T) && KITS[this.cur] && PARTY_KINDS.includes(this.cur) ? this.cur : null; },
  fresh(T, k) { return T.mode === 'craft' && Fresh.keys().some(f => f.startsWith('print.') && Fresh.is(f) && GEAR[f.slice(6)] && this.of(f.slice(6)) === k); },
  rows(T) {
    const A = this.all(T), L = this.tabs(A); if (L.length < 2) return A;
    if (!L.includes(this.cur)) this.cur = L[0];
    return A.filter(r => this.of(this.idOf(r)) === this.cur);
  },
  go(T, k) {
    if (k === this.cur) return;
    const L = this.tabs(this.all(T)); this.dir = L.indexOf(k) > L.indexOf(this.cur) ? 1 : -1;
    this.cur = k; T.sel = 0; T.arm = null; if (T.firsts) T.firsts[T.mode] = 0; Sfx.play('ui');
  },
  step(T, d) { const L = this.tabs(this.all(T)), n = L.length; this.go(T, L[(L.indexOf(this.cur) + d + n) % n]); },
  at(x, y) { return (this.rects.find(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h) || [])[4]; },
  name(k) { return WEAPON_MANY[k] || (k === 'armor' ? 'Armor' : 'Charms'); },

  // the row of tabs: a face for each fighter, a picture for armor and charms; the open one leans out with its name
  draw(T, open) {
    this.rects = []; if (!this.shown(T)) return;
    const g = UI.g, L = this.tabs(this.all(T)), y = 61, live = TK.live(), n = T.rows().length; let x = 16;
    L.forEach((k, i) => {
      const on = k === this.cur, face = PARTY_KINDS.includes(k), hot = (THEMES[k] || { hot: ['#f4e6cc', '#d8c8b4', '#a89888', '#6a5a50', '#322824'] }).hot;
      const pw = face ? 32 : 26, kx = on ? ease(UIA.since('craft.tab', this.cur), 0.16) : 0, lw = on ? Math.max(uiTextW(this.name(k)), face ? uiTextW(KITS[k].name.toUpperCase(), { track: 1 }) : 0) + 12 : 0;
      const w = pw + Math.round(lw * kx), X = x - Math.round((1 - back(open - 0.05 - i * 0.04, 0.26)) * 60), Y = y - (on ? 2 : 0);
      const over = !on && live && mouseIn(X, y, w, 34);
      g.fillStyle = '#05040a'; g.fillRect(X + 2, Y + 2, w + 2, 34);
      g.fillStyle = on ? hot[2] : over ? hot[3] : '#2a2022'; g.fillRect(X - 1, Y - 1, w + 2, 34);
      g.fillStyle = on ? hot[4] : '#171012'; g.fillRect(X, Y, w, 32);
      if (face) uiPortrait(k, 'neutral', X, Y, 32);
      else g.drawImage(itemArt(k === 'armor' ? 'boarhideCoat' : 'tuskToken'), X + 5, Y + 9);
      if (!on) { g.fillStyle = over ? 'rgba(10,6,8,0.2)' : 'rgba(10,6,8,0.55)'; g.fillRect(X, Y, pw, 32); }
      if (on && kx > 0.9) {
        if (face) { uiText(KITS[k].name.toUpperCase(), X + pw + 6, Y + 13, { color: hot[1], track: 1 }); uiText(this.name(k), X + pw + 6, Y + 25, { color: '#ffffff' }); }
        else uiText(this.name(k), X + pw + 4, Y + 19, { color: '#ffffff' });
      }
      if (on) { g.fillStyle = hot[0]; g.fillRect(X - 1, Y + 32, w + 2, 1); }
      if (this.fresh(T, k)) { g.fillStyle = INK; g.fillRect(X + pw - 8, Y + 1, 7, 7); g.fillStyle = '#ffb84a'; g.fillRect(X + pw - 7, Y + 2, 5, 5); g.fillStyle = '#fff2cc'; g.fillRect(X + pw - 7, Y + 2, 2, 2); }
      else if (T.mode === 'craft' && typeof TownReady !== 'undefined' && TownReady.look()[T.from === 'stall' ? 'stall' : 'forge'].some(id => this.of(id) === k)) { g.fillStyle = INK; g.fillRect(X + pw - 8, Y + 1, 7, 7); g.fillStyle = GEAR_UP; g.fillRect(X + pw - 7, Y + 2, 5, 5); g.fillStyle = '#e0ffd8'; g.fillRect(X + pw - 7, Y + 2, 2, 2); }          // (2026-12-23) something new here can be made
      if (live) this.rects.push([X, Y, w, 34, k]);
      x += w + 3;
    });
  },
  // A weapon always belongs to one fighter. Shared pieces remember the
  // fighter being compared as the player looks through the recipes.
  recipients(id) { return ['hero'].concat(partyOf()).filter(k => fitsWho(GEAR[id], k)); },
  recipient(id) {
    const P = this.recipients(id);
    return P.includes(this.shared) ? this.shared : P[0];
  },
  choose(id, kind) {
    if (this.recipients(id).length > 1 && this.recipient(id) !== kind) { this.shared = kind; Sfx.play('uiMove'); }
  },
  cycle(id, d = 1) {
    if (!id) return false;
    const P = this.recipients(id); if (P.length < 2) return false;
    this.choose(id, P[(P.indexOf(this.recipient(id)) + P.length + d) % P.length]);
    return true;
  },
  faceAt(id, x, y) { return this.faces.find(f => f.id === id && Math.abs(x - f.x - 10) < 12 && Math.abs(y - f.y - 10) < 12)?.kind; },
  // The recipe and the finished item use the same preview as the Gate.
  compare(id, lv, x, y, w, bottom = 309, slide = 0) {
    const who = this.recipient(id), P = this.recipients(id), slot = GEAR[id].slot;
    this.faces = [];
    if (!who) return;
    const was = G2.pieceAt(who, slot), now = fighterWith(who, wornNowOf(who));
    const alt = G2.preview(who, slot, { id, lv }), clears = slot === 'charm' && G2.pieceAt(who, 'charm2')?.id === id;
    const val = (H, k) => (k === 'hp' ? H.hp : H.st[k]), fmt = (k, v) => (k === 'cdmg' ? 'x' + (CRIT_BASE + v / 100).toFixed(2) : v + (k === 'crit' ? '%' : ''));
    const D = ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit', 'cdmg'].filter(k => val(now, k) !== val(alt, k) && lvUses(who, k));
    const hot = THEMES[who].hot;
    const dense = y + 33 + (Math.ceil(D.length / 2) - 1) * 11 > bottom;
    const cols = dense ? 4 : 2, cw = Math.floor((w + 8) / cols);
    const h = 33 + Math.max(0, Math.ceil(D.length / cols) - 1) * 11;
    y = Math.max(y, bottom - Math.max(44, h));
    uiBox(x, y - 4, w, 1, hot[3]);
    P.forEach((kind, i) => {
      const fx = x + i * 24, fy = y + 1, on = who === kind, over = mouseIn(fx + slide, fy, 21, 21);
      uiBox(fx - 1, fy - 1, 22, 22, on ? hot[1] : over ? THEMES[kind].hot[2] : '#493940');
      uiPic(r2Face(kind, on ? 'ready' : 'normal'), fx, fy);
      if (!on && !over) uiBox(fx, fy, 20, 20, 'rgba(9,6,10,0.45)');
      if (P.length > 1) this.faces.push({ id, kind, x: fx + slide, y: fy });
    });
    const tx = x + P.length * 24 + 4;
    turnMark(who, tx, y - 1, hot);
    uiText(KITS[who].name.toUpperCase(), tx + 15, y + 8, { color: hot[1], track: 1 });
    if (clears) uiText('Empties Spare Strap', x + w, y + 8, { color: HY.gold, align: 'right' });
    uiText(was ? 'Replaces ' + gearName(was) : 'Empty ' + slotName(GEAR[id], who).toLowerCase() + ' slot', tx, y + 20, { color: HY.body });
    y += 33;
    if (!D.length) { uiText('No stat change.', x, y, { color: HY.dim }); return; }
    D.forEach((k, i) => {
      const a = val(now, k), b = val(alt, k), cx = x + (i % cols) * cw, cy = y + Math.floor(i / cols) * 11;
      const color = b > a ? GEAR_UP : GEAR_DOWN, delta = (b > a ? '+' : '') + (b - a) + (k === 'crit' || k === 'cdmg' ? '%' : '');
      const label = STAT_NAME[k], values = fmt(k, a) + ' > ' + fmt(k, b);
      uiText(label, cx, cy, { color: HY.dim });
      uiText(delta, cx + cw - 8, cy, { color, align: 'right' });
      if (uiTextW(label) + uiTextW(values) + uiTextW(delta) + 17 <= cw) uiText(values, cx + cw - 14 - uiTextW(delta), cy, { color: HY.cream, align: 'right' });
    });
  },
};
(function () {
  const b = { open: Town.open, rows: Town.rows, key: Town.key, click: Town.click, hover: Town.hover, draw: Town.draw }, C = CraftTabs;
  C.all = T => b.rows.call(T);
  Object.defineProperty(TK, 'LIST_TOP', { get: () => (App.screen === 'town' && C.shown(Town) ? 106 : 70) });
  // a blueprint not looked at yet opens its own tab; else the tab last used
  Town.open = function (mode, keep) {
    if (GEAR_TABS[mode] && !keep) {
      const was = this.mode; this.mode = mode;
      const L = C.tabs(C.all(this)), f = L.find(k => C.fresh(this, k)); if (f) C.cur = f; else if (!L.includes(C.cur)) C.cur = L[0] || 'hero';
      this.mode = was;
    }
    return b.open.call(this, mode, keep);
  };
  Town.rows = function () { return GEAR_TABS[this.mode] ? C.rows(this) : b.rows.call(this); };
  Town.key = function (code) {
    if (this.mode === 'craft' && code === 'Tab' && C.cycle(this.rows()[this.sel]?.gear)) return true;
    if (C.shown(this)) {
      const d = { KeyQ: -1, ArrowLeft: -1, KeyA: -1, KeyE: 1, ArrowRight: 1, KeyD: 1, Tab: 1 }[code];
      if (d) { C.step(this, d); return true; }
    }
    return b.key.call(this, code);
  };
  Town.click = function (x, y, button) {
    if (this.mode === 'craft' && button === 0) {
      const id = this.rows()[this.sel]?.gear, kind = C.faceAt(id, x, y);
      if (kind) return C.choose(id, kind);
    }
    const k = button !== 2 && C.shown(this) && C.at(x, y);
    if (k) return C.go(this, k);
    return b.click.call(this, x, y, button);
  };
  Town.hover = function (x, y) { if (C.shown(this) && C.at(x, y)) return; return b.hover.call(this, x, y); };
  Town.draw = function (t) { const k = C.who(this); return k ? withTheme(k, () => b.draw.call(this, t)) : b.draw.call(this, t); };
})();
