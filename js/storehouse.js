'use strict';
// Storehouse. Only show things already discovered. A material's details name
// its source. Shelves stay still while the mouse moves across a page.

const Store2 = {
  X: 18, Y: 60, W: 604, H: 258, PX: 19, PY: 18, sel: 0, cells: [],
  // the shelves: [label, [{ kind, id, n, p }]] (only what has been had)
  shelves() {
    const had = id => itemHad(id) || Bank.items[id], ids = Object.keys(ITEMS).filter(id => !ITEMS[id].gear && had(id));
    const shelf = I => I.kind === 'essence' ? 'ESSENCES' : I.kind === 'part' ? RARITY[I.rar].name.toUpperCase() : 'RAREST';
    const mats = new Map();
    for (const id of ids) {
      const label = shelf(ITEMS[id]);
      if (!mats.has(label)) mats.set(label, []);
      mats.get(label).push({ kind: 'mat', id, n: Bank.items[id] || 0 });
    }
    const own = Town.owned().map(p => ({ kind: 'gear', id: p.id, p })), prints = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base && !GEAR[id].known && Bank.knows(id)).sort((a, b) => SLOTS.indexOf(GEAR[a].slot) - SLOTS.indexOf(GEAR[b].slot) || whoAt(a) - whoAt(b) || GEAR[b].rar - GEAR[a].rar).map(id => ({ kind: 'print', id }));
    const labels = Object.values(RARITY).map(r => r.name.toUpperCase()).concat('ESSENCES', 'RAREST');
    return labels.filter(k => mats.has(k)).map(k => [k, mats.get(k)]).concat([['GEAR', own], ['BLUEPRINTS', prints]].filter(([, list]) => list.length));
  },
  layout() {
    const x0 = this.X + 88, per = Math.floor((this.W - 208 - 88) / this.PX), top = this.Y + 16;
    const cells = [], labels = [[]], pages = [0];
    let y = top, row = 0, page = 0;
    for (const [label, items] of this.shelves()) {
      for (let i = 0; i < items.length; i += per) {
        if (y + this.PY > this.Y + this.H - 28) {
          pages.push(cells.length); labels.push([]); page++; y = top;
        }
        if (!i || y === top) labels[page].push([label, y + 10]);
        items.slice(i, i + per).forEach((c, col) => cells.push({ ...c, x: x0 + col * this.PX, y, row, col, page }));
        y += this.PY; row++;
      }
      y += 6;
    }
    this.sel = clamp(this.sel, 0, Math.max(0, cells.length - 1));
    this.cells = cells; this.pages = pages; this.page = cells[this.sel]?.page || 0;
    this.labels = labels[this.page];
    return this;
  },
  at(x, y) {
    return this.cells.findIndex(c => c.page === this.page && x >= c.x - 2 && x < c.x + this.PX - 2 && y >= c.y - 1 && y < c.y + this.PY - 1);
  },
  pageBy(d) {
    const n = this.layout().pages.length;
    if (n < 2) return;
    this.sel = this.pages[(this.page + d + n) % n];
    Sfx.play('uiMove');
  },
  move(dc, dr) {
    const L = this.layout().cells, c = L[this.sel]; if (!c) return; let i = this.sel;
    if (dc) i = (this.sel + dc + L.length) % L.length;
    else { const R = L.map((q, k) => [q, k]).filter(([q]) => (dr > 0 ? q.row > c.row : q.row < c.row)); if (!R.length) return; const row = dr > 0 ? Math.min(...R.map(r => r[0].row)) : Math.max(...R.map(r => r[0].row)); i = R.filter(r => r[0].row === row).sort((a, b) => Math.abs(a[0].col - c.col) - Math.abs(b[0].col - c.col))[0][1]; }
    if (i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
  },
  draw(open) {
    const g = UI.g, L = this.layout(), px = this.X + this.W - 192, pw = 166;
    g.save(); g.translate(0, Math.round((1 - ease(open - 0.04, 0.24)) * 30)); TK.card(this.X, this.Y, this.W, this.H);
    if (!L.cells.length) { uiWrap('Nothing yet. Enemies on the road drop materials, and what you bring home is kept here.', this.X + 30, this.Y + 30, 300, { color: HY.faint }); g.restore(); return; }
    g.save(); g.beginPath(); g.rect(this.X, this.Y + 6, this.W - 200, this.H - 14); g.clip();
    for (const [label, y] of L.labels) uiText(label, this.X + 82, y, { color: HY.dim, track: 1, align: 'right' });
    L.cells.forEach((c, i) => {
      if (c.page !== this.page) return;
      const { x, y } = c, on = i === this.sel, none = c.kind === 'mat' && !c.n;
      if (on) { uiBox(x - 2, y - 2, 19, 19, HY.gold); uiBox(x - 1, y - 1, 17, 17, '#744225'); }
      if (none) { g.save(); g.globalAlpha = 0.35; } g.drawImage(itemArt(c.kind === 'print' ? 'bp_' + c.id : c.id, true), x, y); if (none) g.restore();
      // how many, and what is equipped or tempered, on its corner
      const tag = c.kind === 'mat' ? (c.n > 1 ? String(c.n) : '') : c.kind === 'gear' && c.p.lv ? (c.p.lv > TEMPER_MAX ? 'A' + (c.p.lv - TEMPER_MAX) : '+' + c.p.lv) : '';
      if (tag) uiText(tag, x + 16, y + 16, { color: HY.cream, align: 'right', edge: '#0a0605' });
      if (c.kind === 'gear' && Town.isWorn(c.p)) { g.fillStyle = '#0a0605'; g.fillRect(x - 1, y - 1, 5, 5); g.fillStyle = '#ffb04a'; g.fillRect(x, y, 3, 3); }
    });
    g.restore();
    if (L.pages.length > 1) {
      uiText('< PREV', 40, 303, { color: HY.gold });
      uiText('Q / E    PAGE ' + (L.page + 1) + ' / ' + L.pages.length, 220, 303, { color: HY.dim, align: 'center' });
      uiText('NEXT >', 398, 303, { color: HY.gold, align: 'right' });
      for (const [x, d] of [[29, -1], [336, 1]]) hit(x, 290, 72, 21, () => {}, { id: 'shelf' + d, click: () => this.pageBy(d) });
    }
    // the one chosen
    const c = L.cells[this.sel]; g.fillStyle = 'rgba(255,120,60,0.35)'; g.fillRect(px - 14, this.Y + 16, 1, this.H - 36);
    let y = this.Y + 18;
    g.imageSmoothingEnabled = false; g.drawImage(itemArt(c.kind === 'print' ? 'bp_' + c.id : c.id, true, 3), px, y); y += 58;
    if (c.kind === 'mat') {
      const I = ITEMS[c.id]; uiText(c.n ? 'x' + c.n : 'None left', px + 54, y - 34, { color: c.n ? HY.cream : HY.faint });
      uiText(I.name, px, y, { color: HY.cream }); uiText(RARITY[I.rar].name, px + 54, y - 21, { color: itemTierInk(I.rar) }); y += 14;
      uiWrap(itemInfo(c.id), px, y, pw, { color: HY.body });
    } else if (c.kind === 'gear') {
      const who = Bank.wearer(c.p.uid); uiText(who ? 'Equipped by' : 'Not equipped', px + 54, y - 40, { color: HY.dim }); if (who) uiText(typeof who === 'string' && KITS[who] ? KITS[who].name : '', px + 54, y - 28, { color: HY.cream });
      Town.drawPiece(c.id, c.p.lv, px, y, pw, {});
    } else {
      uiText('Blueprint', px + 54, y - 34, { color: '#8ab8ff' }); y = Town.drawPiece(c.id, 0, px, y, pw, {}) || y + 90;
      const piece = GEAR[c.id], needs = piece.needs || [];
      const dy = Math.min(12, Math.floor((306 - y - 17) / Math.max(1, needs.length - 1)));
      uiText('Needs', px, y + 5, { color: HY.dim });
      if (piece.embers) uiText(piece.embers + ' embers', px + pw, y + 5, { color: Bank.embers >= piece.embers ? '#a8e08a' : '#ffac92', align: 'right' });
      y += 17;
      for (const [id, n] of needs) {
        const have = Bank.items[id] || 0;
        itemLabel(id, px, y, { text: itemShown(id), gems: false });
        uiText(have + '/' + n, px + pw, y, { color: have >= n ? '#a8e08a' : HY.dim, align: 'right' });
        y += dy;
      }
    }
    g.restore();
  },
};
{
  const key0 = Town.key, hover0 = Town.hover, click0 = Town.click;
  Town.drawStore = function (open) { return Store2.draw(open); };
  Town.key = function (code) {
    if (this.mode === 'store') {
      if (code === 'PageUp' || code === 'KeyQ') { Store2.pageBy(-1); return true; }
      if (code === 'PageDown' || code === 'KeyE') { Store2.pageBy(1); return true; }
      if (code === 'ArrowLeft' || code === 'KeyA') { Store2.move(-1, 0); return true; }
      if (code === 'ArrowRight' || code === 'KeyD') { Store2.move(1, 0); return true; }
      if (code === 'ArrowUp' || code === 'KeyW') { Store2.move(0, -1); return true; }
      if (code === 'ArrowDown' || code === 'KeyS') { Store2.move(0, 1); return true; }
    }
    return key0.apply(this, arguments);
  };
  Town.hover = function (x, y) {
    if (this.mode === 'store') { const i = Store2.at(x, y); if (i >= 0 && i !== Store2.sel) { Store2.sel = i; Sfx.play('uiMove'); } return; }
    return hover0.apply(this, arguments);
  };
  Town.click = function (x, y, button) { if (this.mode === 'store' && button !== 2 && x > Store2.X && x < Store2.X + Store2.W && y > Store2.Y && y < Store2.Y + Store2.H) { this.hover(x, y); return; } return click0.apply(this, arguments); };
}
