'use strict';
// The Storehouse, redone (polish, 2026-12-23). Its material list named three area 1 monsters and nothing else, so no part from
// the Shell Beast, area 2 or area 3 ever showed, and the blueprint list stopped at 13 without saying so. Now everything the
// player has had is a picture on a shelf: materials by the area they come from, the gear, the blueprints. The arrows or the
// mouse pick one, and the panel on the right says what it is, how many there are and what it makes.

const Store2 = {
  X: 18, Y: 60, W: 604, H: 258, PX: 19, PY: 18, sel: 0, cells: [],
  // the shelves: [label, [{ kind, id, n, p }]] (only what has been had)
  shelves() {
    const had = id => itemHad(id) || Bank.items[id], ids = Object.keys(ITEMS).filter(id => !ITEMS[id].gear && had(id));
    const areaOfMat = id => { const I = ITEMS[id]; return I.kind === 'essence' ? 0 : I.kind === 'trophy' || I.kind === 'core' ? 4 : I.where ? 3 : ['tusker', 'duskwing', 'golem', 'shellbeast', 'quickscale'].includes(I.from) ? 1 : 2; };
    const mats = a => ids.filter(id => areaOfMat(id) === a).map(id => ({ kind: 'mat', id, n: Bank.items[id] || 0 }));
    const own = Town.owned().map(p => ({ kind: 'gear', id: p.id, p })), prints = Object.keys(GEAR).filter(id => !GEAR[id].relic && !GEAR[id].base && !GEAR[id].known && Bank.knows(id)).sort((a, b) => SLOTS.indexOf(GEAR[a].slot) - SLOTS.indexOf(GEAR[b].slot) || whoAt(a) - whoAt(b) || GEAR[b].rar - GEAR[a].rar).map(id => ({ kind: 'print', id }));
    return [['AREA 1', mats(1)], ['AREA 2', mats(2)], ['AREA 3', mats(3)], ['ESSENCES', mats(0)], ['RAREST', mats(4)], ['GEAR', own], ['BLUEPRINTS', prints]].filter(s => s[1].length);
  },
  layout() {
    const x0 = this.X + 88, right = this.X + this.W - 208, per = Math.floor((right - x0) / this.PX), S = this.shelves(), out = []; let y = this.Y + 18, row = 0; const labels = [];
    for (const [label, L] of S) {
      labels.push([label, y + 10, L]);
      L.forEach((c, i) => out.push(Object.assign(c, { x: x0 + (i % per) * this.PX, y: y + Math.floor(i / per) * this.PY, row: row + Math.floor(i / per), col: i % per })));
      const rows = Math.ceil(L.length / per); y += rows * this.PY + 6; row += rows;
    }
    // too much for the card: the shelves slide up with the one chosen
    const h = y - (this.Y + 18), room = this.H - 30, c = out[clamp(this.sel, 0, out.length - 1)], dy = h > room && c ? clamp(c.y - this.Y - 18 - room / 2, 0, h - room) : 0;
    this.cells = out; this.dy = Math.round(dy); this.labels = labels; this.sel = clamp(this.sel, 0, Math.max(0, out.length - 1)); return this;
  },
  at(x, y) { return this.cells.findIndex(c => x >= c.x - 2 && x < c.x + this.PX - 2 && y >= c.y - this.dy - 1 && y < c.y - this.dy + this.PY - 1 && y > this.Y && y < this.Y + this.H - 8); },
  move(dc, dr) {
    const L = this.layout().cells, c = L[this.sel]; if (!c) return; let i = this.sel;
    if (dc) i = (this.sel + dc + L.length) % L.length;
    else { const R = L.map((q, k) => [q, k]).filter(([q]) => (dr > 0 ? q.row > c.row : q.row < c.row)); if (!R.length) return; const row = dr > 0 ? Math.min(...R.map(r => r[0].row)) : Math.max(...R.map(r => r[0].row)); i = R.filter(r => r[0].row === row).sort((a, b) => Math.abs(a[0].col - c.col) - Math.abs(b[0].col - c.col))[0][1]; }
    if (i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
  },
  draw(open) {
    const g = UI.g, L = this.layout(), t = App.wall, px = this.X + this.W - 192, pw = 166;
    g.save(); g.translate(0, Math.round((1 - ease(open - 0.04, 0.24)) * 30)); TK.card(this.X, this.Y, this.W, this.H);
    if (!L.cells.length) { uiWrap('Nothing yet. Enemies on the road drop materials, and what you bring home is kept here.', this.X + 30, this.Y + 30, 300, { color: HY.faint }); g.restore(); return; }
    g.save(); g.beginPath(); g.rect(this.X, this.Y + 6, this.W - 200, this.H - 14); g.clip();
    for (const [label, y] of L.labels) uiText(label, this.X + 82, y - L.dy, { color: HY.dim, track: 1, align: 'right' });
    L.cells.forEach((c, i) => {
      const x = c.x, y = c.y - L.dy, on = i === this.sel, none = c.kind === 'mat' && !c.n; if (y < this.Y - 20 || y > this.Y + this.H) return;
      if (on) { const k = 0.6 + 0.4 * Math.sin(t * 6); g.fillStyle = `rgba(255,154,74,${0.35 + 0.35 * k})`; g.fillRect(x - 2, y - 2, 19, 19); }
      if (none) { g.save(); g.globalAlpha = 0.35; } g.drawImage(itemArt(c.kind === 'print' ? 'bp_' + c.id : c.id, true), x, y); if (none) g.restore();
      // how many, and what is equipped or tempered, on its corner
      const tag = c.kind === 'mat' ? (c.n > 1 ? String(c.n) : '') : c.kind === 'gear' && c.p.lv ? (c.p.lv > TEMPER_MAX ? 'A' + (c.p.lv - TEMPER_MAX) : '+' + c.p.lv) : '';
      if (tag) uiText(tag, x + 16, y + 16, { color: HY.cream, align: 'right', edge: '#0a0605' });
      if (c.kind === 'gear' && Town.isWorn(c.p)) { g.fillStyle = '#0a0605'; g.fillRect(x - 1, y - 1, 5, 5); g.fillStyle = '#ffb04a'; g.fillRect(x, y, 3, 3); }
    });
    g.restore();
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
      uiText('It needs', px, y + 8, { color: HY.dim }); y += 20;
      for (const [id, n] of GEAR[c.id].needs || []) { const have = Bank.items[id] || 0; itemLabel(id, px, y, { text: itemShown(id), gems: false }); uiText(have + '/' + n, px + pw, y, { color: have >= n ? '#a8e08a' : HY.dim, align: 'right' }); y += 12; }
    }
    g.restore();
  },
};
{
  const key0 = Town.key, hover0 = Town.hover, click0 = Town.click;
  Town.drawStore = function (open) { return Store2.draw(open); };
  Town.key = function (code) {
    if (this.mode === 'store') {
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
