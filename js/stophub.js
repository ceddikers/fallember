'use strict';
// (2026-12-10) The user: "I want the shop screen to be a bit more user friendly and campfire screen, like just
// small horizontal items is a bit weird, can we add bigger icons that they can click on to go to those separate
// menus within them".
//
// The shop and the campfire open on a row of big tiles, each with its own picture. A tile with a list behind it
// (the shop's boons, its supplies) opens that list as its own small menu, with Back (Shift, Backspace, a right click) to the
// tiles. A tile that is one thing (rest, train, talk, go home, sleep) does it at once, and while it is lit the
// panel under the tiles says what it will do (at a rest: everyone's health now and after).
// RunUI.noHub (tests and the autorun bot): the old lists, as before.

// ---------------------------------------------------------------- the pictures
// 48 x 48 (drawn on a 32 grid, scaled 1.5 as shapes, so the edges stay crisp), painted from shapes, one light from the upper left, a dark ink line round each.
const HUB_INK = '#1a0e0a';
function hubPaint(draw) {
  const K = 1.5, N = 48, c = document.createElement('canvas'); c.width = N; c.height = N;
  const g = c.getContext('2d'), px = [];
  const put0 = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (P.mask && P.mask(x, y)) return; if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) px[y * N + x] = col; };
  // a single pixel on the 32 grid is a 1.5 block here; every shape below scales its numbers by K
  const put = (x, y, col) => { for (let j = 0; j < 1.5; j++) for (let i = 0; i < 1.5; i++) put0(x * K + i, y * K + j, col); };
  const P = {
    put, raw: put0, K, N,
    rect(x, y, w, h, col) { x *= K; y *= K; w = Math.round(w * K); h = Math.round(h * K); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put0(x + i, y + j, col); },
    // an ellipse, shaded: lit to the upper left, dark to the lower right (cols: [light, mid, dark])
    ell(cx, cy, rx, ry, cols, rim) {
      cx *= K; cy *= K; rx *= K; ry *= K; const put = put0;
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
        if (d > 1) continue;
        const l = -dx * 0.6 - dy * 0.8;
        put(x, y, typeof cols === 'string' ? cols : rim && d > 0.72 && l < 0 ? cols[2] : l > 0.45 ? cols[0] : l < -0.35 ? cols[2] : cols[1]);
      }
    },
    line(x0, y0, x1, y1, col, w = 1) {
      x0 *= K; y0 *= K; x1 *= K; y1 *= K; w = Math.round(w * K); const put = put0;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 + 1;
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a - (w >> 1), y + b - (w >> 1), typeof col === 'function' ? col(i / n, Math.floor(a / K), Math.floor(b / K)) : col); }
    },
    tri(ax, ay, bx, by, cx, cy, col) {
      ax *= K; ay *= K; bx *= K; by *= K; cx *= K; cy *= K; const put = put0;
      const minx = Math.floor(Math.min(ax, bx, cx)), maxx = Math.ceil(Math.max(ax, bx, cx)), miny = Math.floor(Math.min(ay, by, cy)), maxy = Math.ceil(Math.max(ay, by, cy));
      const s = (px1, py1, px2, py2, px3, py3) => (px1 - px3) * (py2 - py3) - (px2 - px3) * (py1 - py3);
      for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
        const d1 = s(x + 0.5, y + 0.5, ax, ay, bx, by), d2 = s(x + 0.5, y + 0.5, bx, by, cx, cy), d3 = s(x + 0.5, y + 0.5, cx, cy, ax, ay);
        if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) put(x, y, typeof col === 'function' ? col(x / K, y / K) : col);
      }
    },
  };
  draw(P);
  // the ink line, then the pixels
  const on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && !!px[y * N + x];
  // (a coloured line: a dark tone of the colour it borders, so it shows on the dark tiles too)
  const edge = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!px[y * N + x]) {
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].find(([a, b]) => on(a, b));
    if (nb) edge.push([y * N + x, toneOf(px[nb[1] * N + nb[0]], 0.42)]);
  }
  for (const [i, c] of edge) px[i] = c;
  for (let i = 0; i < N * N; i++) if (px[i]) { g.fillStyle = px[i]; g.fillRect(i % N, Math.floor(i / N), 1, 1); }
  return c;
}
// one body of fire, wispy at the top (never a cone or loose specks): its width swells low and wavers as it rises,
// two tongues part near the top; hot white-gold at its root, orange, red at its edges and tips
function hubFlame(P, cx, foot, half, tall, C) {
  const K = P.K;
  for (let yy = Math.round((foot - tall) * K); yy <= foot * K; yy++) {
    const k = (foot * K - yy) / (tall * K);          // 0 at the foot, 1 at the top
    const w = half * K * Math.pow(Math.max(0, 1 - k), 0.75) * (1 + 0.16 * Math.sin(k * 11)) * (k < 0.15 ? 0.75 + k * 1.6 : 1);
    const sway = Math.sin(k * 5.5) * k * 2.2 * K;
    for (let xx = Math.floor(cx * K + sway - w); xx <= cx * K + sway + w; xx++) {
      const d = Math.abs(xx + 0.5 - (cx * K + sway)) / Math.max(1, w);
      if (k > 0.74 && d < 0.2) continue;          // the parting between two tongues
      if (k > 0.8 && hash2(xx, yy, 3) < (k - 0.8) * 3) continue;          // wisps
      P.raw(xx, yy, d < 0.35 && k < 0.5 ? C[0] : d < 0.62 && k < 0.7 ? C[1] : d > 0.85 || k > 0.85 ? C[3] : C[2]);
    }
  }
}
const HUB_ICONS = {
  // a rune stone, an ember sign burning in it
  boons: P => {
    P.ell(16, 18, 10, 12, ['#a89cb8', '#6e6484', '#433a56'], true);
    P.rect(9, 27, 15, 2, '#433a56');
    // a cut sign in the stone, burning: a flame drawn in its glow
    hubFlame(P, 16, 24, 5, 13, ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c']);
    P.put(10, 12, '#d8d0e4'); P.put(11, 11, '#d8d0e4'); P.put(12, 10, '#d8d0e4');
    P.put(26, 5, '#ffc062'); P.put(27, 9, '#ff7a2a'); P.put(5, 8, '#ffc062');
  },
  // a red bottle, its cork, and a roll of bandage beside it
  supplies: P => {
    // a small blue bottle behind, the big red one in front
    P.ell(24, 22, 5, 5.5, ['#9ad0ff', '#3a7ac8', '#1e3a7a'], true);
    P.rect(22, 11, 4, 6, '#c8d4dc'); P.rect(22, 11, 1, 6, '#eef6fa'); P.rect(21, 9, 6, 2, '#9a6430');
    P.rect(21, 20, 1, 3, '#d0ecff');
    P.ell(13, 20, 8, 8, ['#ff6a5a', '#c8283a', '#7a1420'], true);
    P.rect(11, 7, 5, 6, '#c8d4dc'); P.rect(11, 7, 1, 6, '#eef6fa'); P.rect(15, 7, 1, 6, '#8a98a4');
    P.rect(10, 4, 7, 3, '#9a6430'); P.rect(10, 4, 7, 1, '#c8904a');
    P.rect(8, 15, 2, 4, '#ffd0c4'); P.put(10, 14, '#ffd0c4');
    P.rect(6, 21, 14, 1, '#ff8a7a');
  },
  // a signpost by the road, its board an arrow pointing on
  leave: P => {
    P.rect(13, 8, 4, 21, '#7a4a22'); P.rect(13, 8, 1, 21, '#a8703a'); P.rect(16, 8, 1, 21, '#4a2a14');
    P.tri(4, 7, 24, 7, 24, 15, '#c8904a'); P.rect(4, 7, 20, 8, '#c8904a'); P.tri(24, 5, 30, 11, 24, 17, '#c8904a');
    P.rect(4, 7, 20, 1, '#e6b878'); P.rect(4, 14, 20, 1, '#8a5a2a'); P.line(25, 16, 29, 12, '#8a5a2a');
    P.rect(7, 10, 13, 1, '#7a4a22'); P.rect(7, 12, 9, 1, '#7a4a22');
    P.rect(6, 28, 20, 1, '#5a7a2a'); P.line(8, 28, 6, 24, '#7aa03a'); P.line(10, 28, 11, 25, '#7aa03a'); P.line(21, 28, 23, 24, '#7aa03a'); P.line(24, 28, 26, 26, '#7aa03a');
  },
  // a campfire: one flame, wispy at its top, over crossed logs in a ring of stones
  rest: P => {
    P.line(6, 27, 25, 22, (k, a) => a ? '#4a2a14' : '#9a6430', 3); P.line(6, 22, 25, 27, (k, a) => a ? '#4a2a14' : '#7a4a22', 3);
    hubFlame(P, 16, 25, 9, 22, ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c']);
    for (const [x, y] of [[4, 28], [9, 29], [15, 29.5], [21, 29], [27, 28]]) P.ell(x, y, 2.5, 1.6, ['#c8c4bc', '#8a8680', '#5a5650']);
    P.put(23, 5, '#ffc062'); P.put(8, 8, '#ff7a2a');
  },
  // two wooden practice swords, crossed
  train: P => {
    const wood = (k, a) => a === 0 ? '#e6c08a' : a === 1 ? '#b8884a' : '#7a5228';
    P.line(5, 5, 24, 24, wood, 3); P.line(27, 5, 8, 24, wood, 3);
    P.line(18, 23, 24, 17, '#5a3a1a', 2); P.line(14, 23, 8, 17, '#5a3a1a', 2);
    P.line(25, 25, 28, 28, '#3a5a8a', 2); P.line(7, 25, 4, 28, '#8a2a2a', 2);
    P.ell(28.5, 28.5, 1.5, 1.5, '#c8904a'); P.ell(3.5, 28.5, 1.5, 1.5, '#c8904a');
  },
  // two speech bubbles
  talk: P => {
    P.ell(12, 12, 10, 7, ['#fff4dc', '#e6d6b8', '#b8a688']); P.tri(6, 16, 11, 17, 4, 23, '#e6d6b8');
    P.ell(21, 20, 9, 6, ['#ffd08a', '#ffb05a', '#c8783a']); P.tri(23, 24, 27, 23, 29, 29, '#ffb05a');
    for (const x of [8, 12, 16]) P.rect(x - 1, 11, 2, 2, '#6a4a30');
    for (const x of [18, 22]) P.rect(x - 1, 19, 2, 2, '#7a3a14');
  },
  // a small house with a lit window and smoke from its chimney
  home: P => {
    P.rect(7, 15, 18, 13, '#d8c8a8'); P.rect(7, 15, 2, 13, '#f0e4c8'); P.rect(23, 15, 2, 13, '#a89878');
    P.tri(3, 16, 29, 16, 16, 4, (x, y) => (x + y) % 4 === 0 ? '#8a2020' : x < 16 ? '#c8403a' : '#a82a2a');
    P.rect(21, 5, 3, 7, '#8a8680'); P.put(22, 3, '#a8a49c'); P.put(23, 1, '#c8c4bc'); P.put(21, 2, '#a8a49c');
    P.rect(10, 19, 5, 5, '#ffc062'); P.rect(10, 19, 5, 1, '#fff2cc'); P.rect(12, 19, 1, 5, '#a8703a'); P.rect(10, 21, 5, 1, '#a8703a');
    P.rect(18, 20, 4, 8, '#7a4a22'); P.put(21, 24, '#ffc062');
    P.rect(4, 28, 24, 1, '#5a7a2a');
  },
  // sleep: a bedroll under a crescent moon (drawn in hubIcon, which cuts the moon's bite)
};
const hubIconCache = {};
function hubIcon(id) {
  if (hubIconCache[id]) return hubIconCache[id];
  let draw = HUB_ICONS[id];
  if (id === 'sleep' || !draw) draw = P => {          // a crescent: the moon, then its bite taken away before the ink
    const bite = (x, y) => { const dx = x - 19, dy = y - 8; return dx * dx + dy * dy <= 30; };
    P.mask = (x, y) => bite(x / 1.5, y / 1.5);
    P.ell(15, 10, 7, 7, ['#fff4dc', '#f0dca8', '#c8b07a']);
    P.mask = null;
    // a bedroll laid out: the blanket, its top folded back, a pillow at its head
    P.rect(6, 21, 22, 7, '#4a6aa0'); P.rect(6, 21, 22, 1, '#7a9ac8'); P.rect(6, 27, 22, 1, '#2a4070');
    P.rect(6, 21, 7, 7, '#a8c0e0'); P.rect(6, 21, 7, 1, '#d0e0f4'); P.rect(12, 21, 1, 7, '#7a9ac8');
    P.ell(5, 23, 3.5, 2.5, ['#fff4dc', '#e6d6b8', '#b8a688']);
    P.rect(19, 22, 1, 5, '#3a5a90'); P.rect(24, 22, 1, 5, '#3a5a90');
    P.put(25, 5, '#fff4dc'); P.put(28, 9, '#ffe08a'); P.put(24, 14, '#fff4dc'); P.put(5, 6, '#ffe08a');
  };
  return (hubIconCache[id] = hubPaint(draw));
}

// ---------------------------------------------------------------- the tiles
// which tile a row belongs to
function hubSec(mode, r) {
  if (mode === 'shop') return r.boon ? 'boons' : r.label === 'Leave' ? 'leave' : 'supplies';
  const l = r.label || '';
  return l.startsWith('Sleep') ? 'sleep' : l.startsWith('Rest') ? 'rest' : l.startsWith('Train') ? 'train' : l === 'Talk' ? 'talk' : l === 'Go home' ? 'home' : 'other';
}
const HUB_NAMES = { boons: 'Boons', supplies: 'Supplies', leave: 'Leave', rest: 'Rest', train: 'Train', talk: 'Talk', home: 'Go home', sleep: 'Sleep' };

(function () {
  const base = { rows: RunUI.rows, rule: RunUI.rule, key: RunUI.key, hover: RunUI.hover, click: RunUI.click, drawChoices: RunUI.drawChoices, open: RunUI.open };
  Object.assign(RunUI, {
    sub: null,
    hubOn() { return !this.noHub && (this.mode === 'shop' || this.mode === 'rest') && !(this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on); },
    // the tiles on this screen: { id, n (how many rows behind it), rows, one (the row it does at once) }
    tiles() {
      const all = base.rows.call(this), out = [];
      for (const r of all) {
        const id = hubSec(this.mode, r);
        let T = out.find(q => q.id === id);
        if (!T) out.push(T = { id, rows: [] });
        T.rows.push(r);
      }
      // a tile with one row and no list to look through does it at once
      for (const T of out) T.one = (T.id !== 'boons' && T.id !== 'supplies') ? T.rows[0] : null;
      return out;
    },
    rows() {
      if (!this.hubOn()) return base.rows.call(this);
      if (!this.sub) return [];
      const T = this.tiles().find(q => q.id === this.sub);
      return (T ? T.rows : []).concat([{ label: 'Back', sub: 'To the shop', back: true, act: () => this.subBack() }]);
    },
    rule() {
      if (!this.hubOn()) return base.rule.call(this);
      if (this.sub === 'boons') return 'Buy as many as you can pay for';
      if (this.sub === 'supplies') return 'Buy what you need';
      if (this.mode === 'shop') return 'Choose what to look at. Leave when done';
      return base.rule.call(this);
    },
    subOpen(id) { this.sub = id; this.hubSel = this.sel; this.sel = 0; Sfx.play('ui'); UIA.v['run.screen'] = this.n = (this.n || 0) + 1; UIA.t['run.screen'] = UIA.now(); },
    subBack() { this.sub = null; this.sel = this.hubSel || 0; Sfx.play('uiBack'); UIA.v['run.screen'] = this.n = (this.n || 0) + 1; UIA.t['run.screen'] = UIA.now() - 0.25; },
    open(mode) { this.sub = null; this.hubSel = 0; return base.open.call(this, mode); },
    tileTake(T) {
      if (!T) return;
      if (T.one) { if (App.wall - this.t0 < 0.3) return; Sfx.play('ui'); T.one.act(); }
      else this.subOpen(T.id);
    },
    key(code) {
      if (this.hubOn() && this.sub && (code === 'Backspace' || DODGE_KEYS.has(code))) { this.subBack(); return true; }
      if (this.hubOn() && !this.sub && !(code === 'KeyQ' || code === 'KeyE')) {
        const T = this.tiles(), n = T.length;
        if (!n) return false;
        if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowUp' || code === 'KeyW') { this.sel = (this.sel + n - 1) % n; Sfx.play('uiMove'); }
        else if (code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowDown' || code === 'KeyS') { this.sel = (this.sel + 1) % n; Sfx.play('uiMove'); }
        else if (ACT_KEYS.has(code)) this.tileTake(T[clamp(this.sel, 0, n - 1)]);
        else return false;
        return true;
      }
      return base.key.call(this, code);
    },
    tileAt(x, y) { const L = this.tileLayout(); return L.boxes.findIndex(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); },
    hover(x, y) {
      if (this.hubOn() && !this.sub) {
        const ic = (this.icons || []).find(q => x >= q.x && x < q.x + 22 && y >= q.y && y < q.y + 22); this.tipBoon = ic ? ic.id : null;
        const wr = (this.whoRows || []).find(r => x >= 8 && x < 150 && y >= r.y0 && y < r.y1);
        if (wr && wr.i !== this.who) { this.who = wr.i; Sfx.play('uiMove'); }
        const i = this.tileAt(x, y);
        if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
        return;
      }
      return base.hover.call(this, x, y);
    },
    click(x, y, button) {
      if (this.hubOn() && this.sub && button === 2) { this.subBack(); return; }
      if (this.hubOn() && !this.sub) {
        if (button === 2) return;
        const i = this.tileAt(x, y);
        if (i >= 0) { this.sel = i; this.tileTake(this.tiles()[i]); }
        return;
      }
      return base.click.call(this, x, y, button);
    },
    // where the tiles sit: the shop's high under its gold line, the fire's low, clear of the fire itself
    tileLayout() {
      const n = Math.max(1, this.tiles().length), rest = this.mode === 'rest';
      const X = 212, W = 404, gap = 8, w = Math.min(rest ? 96 : 120, Math.floor((W - gap * (n - 1)) / n)), h = rest ? 76 : 100;
      const x0 = Math.round(X + (W - (n * w + gap * (n - 1))) / 2), y = rest ? 122 : 124;          // (the fire's tiles sit over the trees, clear of the fire and the party)
      return { y, h, w, boxes: Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gap), y, w, h })) };
    },
    drawChoices(t) {
      base.drawChoices.call(this, t);
      if (this.hubOn() && this.sub) this.drawSubHead();
      if (this.hubOn() && !this.sub) this.drawTiles(t);
    },
    // over a tile's list: its picture and name, so it's clear where you are
    drawSubHead() {
      const L = this.layout(), y = (L.ys[0] || 130) - 30, open = UIA.since('run.screen', this.n), k = uiEase(open, 0.15);
      if (k <= 0) return;
      UI.g.globalAlpha = k;
      UI.g.drawImage(hubIcon(this.sub), 0, 0, 48, 48, 213, y - 9, 18, 18);
      uiText(HUB_NAMES[this.sub].toUpperCase(), 234, y + 4, { color: '#ffd08a', edge: 'line', track: 2 });
      uiText('SHIFT back', 612, y + 4, { color: HY.dim, edge: 'line', align: 'right' });
      UI.g.globalAlpha = 1;
    },
    drawTiles(t) {
      const s = Run.s, T = this.tiles(), TL = this.tileLayout(), g = UI.g, w = UIA.now(), open = UIA.since('run.screen', this.n);
      const ps = UIA.since('run.sel', this.n + ':' + this.sel), sel = clamp(this.sel, 0, T.length - 1);
      // what may be chosen, over the tiles
      const rule = this.rule(), rk = uiEase(open - 0.05, 0.15);
      if (rule && rk > 0) { g.globalAlpha = rk; uiText(rule.toUpperCase(), TL.boxes[0].x + 2, TL.y - 8, { color: '#ffd27a', edge: 'line', track: 1 }); g.globalAlpha = 1; }
      T.forEach((tile, i) => {
        const b = TL.boxes[i], q = open - 0.1 - i * 0.07, k = uiEase(q, 0.14);
        if (k <= 0) return;
        const on = i === sel, hop = on ? -Math.round(3 * uiBack(ps, 0.12)) : 0, yy = b.y + Math.round((1 - k) * 24);
        g.globalAlpha = k;
        uiCut(b.x, yy, b.w, b.h, { cut: 'left', lean: 8, fade: 10, hot: on ? true : 'dull', lift: on ? 0.6 : 0, embers: on ? 3 : 0, a: on ? 0.96 : 0.82 });
        // a soft light behind the picture when lit
        const cx = b.x + Math.round(b.w / 2) + 3, iy = yy + (this.mode === 'rest' ? 6 : 12) + hop;
        if (on) { for (let r = 30; r > 0; r -= 3) { g.globalAlpha = k * 0.05; g.fillStyle = HY.hot[1]; g.beginPath(); g.arc(cx, iy + 24, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = k; }
        g.drawImage(hubIcon(tile.id), cx - 24, iy);
        const name = HUB_NAMES[tile.id] || tile.id, ny = iy + 48 + 10 - hop;
        uiText(name, cx, ny, { color: on ? '#ffffff' : HY.cream, align: 'center', edge: 'line' });
        // a short line under the name: how many there are, or what it costs
        const tag = this.tileTag(tile);
        if (tag && b.h > 90) uiText(tag.text, cx, ny + 13, { color: tag.col || (on ? HY.gold : HY.dim), align: 'center' });
        if (on) uiTrail(b.x + 4, yy + b.h + 2, Math.round(b.w * 0.8), uiEase(ps, 0.12));
        g.globalAlpha = 1;
      });
      // what the lit tile does, under the tiles
      const tile = T[sel], dk = uiEase(open - 0.3, 0.2);
      if (!tile || dk <= 0) return;
      g.globalAlpha = dk;
      const rest = this.mode === 'rest', lines = this.tileWords(tile).slice(0, rest ? 2 : 3), dy = rest ? 88 : TL.y + TL.h + 14;          // (at the fire: above the tiles, under the title)
      if (rest) { const bw = Math.max(...lines.map(l => uiTextW(l.text))) + 24; uiBox(Math.round(414 - bw / 2), dy - 10, bw, lines.length * 12 + 4, 'rgba(14,7,6,0.72)'); }
      lines.forEach((l, j) => uiText(l.text, 414, dy + j * 12, { color: l.col || HY.body, align: 'center', edge: 'line' }));
      g.globalAlpha = 1;
    },
    tileTag(tile) {
      const s = Run.s;
      if (tile.id === 'boons') { const n = tile.rows.length; if (!n) return { text: 'Sold out' }; const lo = Math.min(...tile.rows.map(r => r.price || 0)); return { text: `${n} for sale`, col: s.gold < lo ? '#e8503a' : null }; }
      if (tile.id === 'supplies') { const lo = Math.min(...tile.rows.map(r => r.price || 0)); return { text: `from ${lo} gold`, col: s.gold < lo ? '#e8503a' : null }; }
      if (tile.id === 'leave') return { text: 'Back to the map' };
      return null;
    },
    // a line or two on what the lit tile does
    tileWords(tile) {
      const s = Run.s, r = tile.rows[0] || {};
      if (tile.id === 'boons') return tile.rows.length ? [{ text: 'Boons for sale: ' + tile.rows.map(q => boonNameOf(q.boon, Run.owns(q.boon) + 1)).join(', ') }] : [{ text: 'Every boon here is bought' }];
      if (tile.id === 'supplies') return [{ text: tile.rows.map(q => q.label).join('  ·  ') }];
      if (tile.id === 'leave') return [{ text: 'Back to the map. You can’t come back to this shop' }];
      if (tile.id === 'rest' || tile.id === 'sleep') {
        // everyone's health now, and after
        const P = runParty(s), f = typeof restShare === 'function' ? restShare(s, tile.id === 'sleep' ? 1 : REST_HEAL + (s.restMore || 0)) : tile.id === 'sleep' ? 1 : REST_HEAL + (s.restMore || 0), names = ['hero'].concat((s.party || []).map(p => p.kind));
        const parts = P.map((p, i) => `${KITS[names[i]] ? KITS[names[i]].name : ''} ${p.hp} to ${Math.min(p.hpMax, p.hp + Math.round(p.hpMax * f))}`);
        return [{ text: r.label }, { text: parts.join('   '), col: HY.gold }].concat(r.sub && tile.id === 'sleep' ? [{ text: r.sub, col: HY.dim }] : []);
      }
      if (tile.id === 'train') return [{ text: 'Learn one boon at random. Then you move on' }];
      if (tile.id === 'talk') return [{ text: 'Hear what the others have to say. Free' }];
      if (tile.id === 'home') return [{ text: 'End the run here and keep everything in the pack' }];
      return [{ text: r.label || '' }];
    },
  });
})();
