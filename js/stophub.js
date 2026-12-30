'use strict';
// (2026-12-10) The user: "I want the shop screen to be a bit more user friendly and campfire screen, like just
// small horizontal items is a bit weird, can we add bigger icons that they can click on to go to those separate
// menus within them".
//
// The shop and the campfire open on a row of big tiles, each with its own picture. A tile with a list behind it
// (the shop's boons, its supplies) opens that list as its own small menu, with Back (Shift, Backspace, a right click) to the
// tiles. A tile that is one thing (rest, train, talk, go home, sleep) does it at once, and while it is lit the
// panel under the tiles says what it will do (a rest's healing shows on the party's HP bars: RunUI.healShown).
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
  // (2026-12-15) set in the middle of the tile, ink line and all, as the boon and map icons are (some sat up to 3 px off)
  let x0 = N, y0 = N, x1 = -1, y1 = -1;
  for (let i = 0; i < N * N; i++) if (px[i]) { const x = i % N, y = Math.floor(i / N); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const C = (N - 1) / 2, ox = x1 < 0 ? 0 : Math.floor(C - (x0 + x1) / 2 + 0.5), oy = x1 < 0 ? 0 : Math.floor(C - (y0 + y1) / 2 + 0.5);
  for (let i = 0; i < N * N; i++) if (px[i]) { g.fillStyle = px[i]; g.fillRect(i % N + ox, Math.floor(i / N) + oy, 1, 1); }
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
  // three companions, the leader in front
  lineup: P => {
    for (const [x, y, col] of [[7, 8, '#85a5cf'], [25, 8, '#85a5cf'], [16, 12, '#ffbe62']]) {
      P.ell(x, y + 11, 6, 5, ['#fff4dc', col, '#593849']);
      P.ell(x, y, 4, 5, ['#fff4dc', col, '#593849']);
    }
  },
  // steel breastplate with brass edging
  gear: P => {
    const steel = ['#f2f6ff', '#90b0d0', '#46567c'];
    P.rect(8, 11, 16, 16, steel[2]);
    P.rect(9, 20, 14, 6, steel[1]);
    P.ell(16, 15, 10, 8, steel);
    P.ell(16, 7, 6, 4, '#de9c45');
    P.ell(16, 6, 5, 4, '#302537');
    for (const x of [7, 25]) {
      P.ell(x, 10, 5, 5, steel);
      P.line(x - 4, 12, x + 4, 12, '#ffce72', 1);
      P.line(x, 13, 16, 18, '#536088', 1);
    }
    P.line(16, 12, 16, 21, '#f0f6ff', 1);
    P.rect(8, 25, 16, 2, '#95522d');
    P.rect(14, 24, 4, 4, '#ffce72');
    P.rect(15, 25, 2, 2, '#803420');
  },
  // an open book, a flame over its pages
  skills: P => {
    P.tri(3, 14, 16, 18, 3, 28, '#8a2a2a'); P.tri(29, 14, 16, 18, 29, 28, '#6a1c20'); P.rect(3, 26, 27, 3, '#5a181c');
    for (let x = 4; x < 16; x++) { const y = 13 + Math.round((x - 4) * 0.3); P.rect(x, y, 1, 12, x < 13 ? '#f4e6c8' : '#cbb48c'); P.rect(32 - x, y, 1, 12, x < 13 ? '#e6d2a8' : '#b89a70'); }
    for (const y of [17, 20, 23]) { P.line(6, y, 12, y + 1.6, '#9a7a54'); P.line(26, y, 20, y + 1.6, '#8a6a48'); }
    P.rect(16, 16, 1, 12, '#4a1216');
    hubFlame(P, 16, 14, 5, 13, ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c']);
  },
  // two links, one passing over the other
  bond: P => {
    const gold = ['#fff4bc', '#eaae4b', '#9e5428'], blue = ['#dbeeff', '#75aada', '#385784'];
    for (const [x, y, c] of [[11, 18, gold], [21, 14, blue]]) {
      P.ell(x, y, 9, 9, c);
      P.ell(x, y, 5, 5, '#21151e');
      P.rect(x - 5, y - 6, 3, 2, c[0]);
    }
    P.line(18, 15, 18, 20, '#eaae4b', 2);
    P.line(16, 15, 16, 19, '#fff4bc', 1);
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
  if (l === 'Bond talk') return 'bond';
  return l.startsWith('Sleep') ? 'sleep' : l.startsWith('Rest') ? 'rest' : l.startsWith('Train') ? 'train' : l === 'Talk' ? 'talk' : l === 'Lineup' ? 'lineup' : l === 'Gear' ? 'gear' : l === 'Skills' ? 'skills' : l === 'Go home' ? 'home' : 'other';
}
const HUB_NAMES = { boons: 'Boons', supplies: 'Supplies', leave: 'Leave', rest: 'Rest', train: 'Train', bond: 'Bond', talk: 'Talk', lineup: 'Lineup', gear: 'Gear', skills: 'Skills', home: 'Go home', sleep: 'Sleep' };

// The run already starts the first PARTY_MAX companions and keeps battle swaps.
// Move the complete fighters so HP, charge and tempered gear stay with them.
const CampLineup = {
  open() {
    if (Run.s.party.length <= PARTY_MAX) return;
    const M = Run.mods(), bonuses = [];
    if (M.entryWard) bonuses.push(Math.round(M.entryWard * 100) + '% HP shield');
    if (M.entryVuln) bonuses.push('Vulnerable');
    if (M.entryFocus) bonuses.push('+' + M.entryFocus + ' Focus for allies');
    if (M.entryCharge) bonuses.push('+' + M.entryCharge + '% ultimate');
    if (M.entryRefund) bonuses.push('+' + M.entryRefund + ' Focus');
    RunUI.lineup = { cursor: 0, held: null, since: UIA.now(), bonuses, haste: M.entryHaste, ward: M.partingWard };
    RunUI.tipBoon = RunUI.tipItem = null;
  },
  back() {
    const a = RunUI.lineup;
    if (a.held !== null) { a.cursor = a.held; a.held = null; }
    else RunUI.lineup = null;
    Sfx.play('uiBack');
  },
  other(i) {
    const n = Run.s.party.length;
    return i >= PARTY_MAX ? i - PARTY_MAX : Math.min(n - 1, PARTY_MAX + i);
  },
  pick(i) {
    const a = RunUI.lineup, P = Run.s.party;
    if (i === a.held) return this.back();
    if (a.held === null) {
      a.held = i;
      a.cursor = this.other(i);
      Sfx.play('ui');
      return;
    }
    const who = RunUI.whoKind(), j = a.held;
    [P[i], P[j]] = [P[j], P[i]];
    RunUI.who = RunUI.fighters().indexOf(who);
    a.cursor = j;
    a.held = null;
    Sfx.play('ui');
  },
  key(code) {
    const a = RunUI.lineup, n = Run.s.party.length;
    if (DODGE_KEYS.has(code) || code === 'Backspace') this.back();
    else if (ACT_KEYS.has(code)) this.pick(a.cursor);
    else {
      const i = a.cursor;
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(code)) a.cursor = this.other(i);
      else if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(code)) {
        const base = i < PARTY_MAX ? 0 : PARTY_MAX, count = Math.min(n - base, PARTY_MAX);
        a.cursor = base + (i - base + (code === 'KeyW' || code === 'ArrowUp' ? count - 1 : 1)) % count;
      }
      if (i !== a.cursor) Sfx.play('uiMove');
    }
    return true;
  },
  box(i) { return { x: i < PARTY_MAX ? 24 : 326, y: 126 + i % PARTY_MAX * 73, w: 288, h: 66 }; },
  pointer(x, y, click) {
    const i = Run.s.party.findIndex((_, j) => {
      const b = this.box(j);
      return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
    });
    if (i < 0) return;
    if (click) this.pick(i);
    else if (RunUI.lineup.cursor !== i) { RunUI.lineup.cursor = i; Sfx.play('uiMove'); }
  },
  draw() {
    const a = RunUI.lineup, P = Run.s.party, g = UI.g;
    const focus = UIA.since('lineup.focus', a.cursor + '/' + a.held);
    uiBox(0, 0, UW, UH, 'rgba(12,7,12,0.72)');
    r2Title('LINEUP', UIA.now() - a.since);
    const center = (text, x, y, color) => uiText(text, x, y, { align: 'center', color, edge: 'line' });
    r2Panel(g, 24, 68, 590, 32);
    uiPic(r2Face('hero'), 41, 74);
    uiText(KITS.hero.name + ' always starts.', 70, 87, { color: CREAM });
    uiText('Swaps in battle change who starts the next fight.', 596, 87, { color: HY.body, align: 'right' });
    for (const [x, title, sub] of [[36, 'FRONT LINE', 'Start with ' + KITS.hero.name], [338, 'BENCH', 'Join with More > Swap']]) {
      uiText(title, x, 117, { color: HY.gold, track: 2, edge: 'line' });
      uiText(sub, x + 264, 117, { color: HY.body, align: 'right', edge: 'line' });
    }
    P.forEach((p, i) => {
      const { x, y, w, h } = this.box(i), on = i === a.cursor, held = i === a.held;
      const k = p.kind, move = typeof COMEIN !== 'undefined' && MOVES[COMEIN.IDS[k]];
      if (on) r2Blade(g, x, y, w, h, focus, { mark: false, tip: 0 });
      else r2Panel(g, x, y, w, h, { edge: held ? HY.gold : HOT[3], col: held ? '#492818' : '#191316' });
      const face = PicArt.get(r2Face(k, on || held ? 'ready' : null));
      uiBox(x + 14, y + 12, 42, 42, held ? HY.gold : '#080509');
      if (face) g.drawImage(face, x + 15, y + 13, 40, 40);
      uiText(KITS[k].name.toUpperCase(), x + 65, y + 15, { color: held ? HY.gold : CREAM, track: 1 });
      uiText(held ? 'SELECTED' : 'LV ' + Levels.level(k), x + 274, y + 15, { color: held ? HY.gold : HY.body, align: 'right' });
      bar(g, x + 65, y + 24, 126, 4, p.hp / p.hpMax, HY.hp);
      uiText(p.hp + ' / ' + p.hpMax + ' HP', x + 274, y + 29, { color: CREAM, align: 'right' });
      if (move) {
        uiText(move.name, x + 65, y + 43, { color: HY.gold });
        uiText(move.note, x + 65, y + 56, { color: HY.body });
      }
    });
    const name = i => KITS[P[i].kind].name;
    center(a.held === null ? 'Choose two fighters to swap.' : a.held === a.cursor ? 'Select ' + name(a.held) + ' again to cancel.' :
      'Swap ' + name(a.held) + ' and ' + name(a.cursor) + '?', 320, 285, HY.gold);
    if (typeof COMEIN !== 'undefined') {
      const time = COMEIN.every + ' party turns' + (a.haste ? ' (' + (COMEIN.every - 1) + ' with equipped gear)' : '');
      const guard = a.ward ? '   /   Each fighter\'s first exit gives ' + Math.round(a.ward * 100) + '% shield for allies who stay' : '';
      center('Free attack on first swap, then every ' + time + guard, 320, 304, CREAM);
    }
    if (a.bonuses.length) center('CLEAN ENTRY HIT   ' + a.bonuses.join('   ·   '), 320, 318, HY.gold);
    r2Foot('Changes apply immediately.', [['ARROWS', 'choose'], ['SPACE', a.held === null ? 'select' : a.held === a.cursor ? 'cancel' : 'swap'], ['SHIFT', a.held === null ? 'back to camp' : 'cancel']]);
  },
};

(function () {
  const base = { rows: RunUI.rows, rule: RunUI.rule, key: RunUI.key, hover: RunUI.hover, click: RunUI.click, drawChoices: RunUI.drawChoices, open: RunUI.open };
  Object.assign(RunUI, {
    sub: null,
    rawRows() { return base.rows.call(this); },          // (2026-12-15) the screen's rows before the tiles: added to here (js/boonswap.js)
    hubOn() { return !this.noHub && (this.mode === 'shop' || this.mode === 'rest') && !(this.mode === 'rest' && typeof CampTalk !== 'undefined' && CampTalk.on); },
    // the tiles on this screen: { id, n (how many rows behind it), rows, one (the row it does at once) }
    tiles() {
      const all = this.rawRows(), out = [];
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
      if (!this.hubOn()) return this.rawRows();
      if (!this.sub) return [];
      const T = this.tiles().find(q => q.id === this.sub);
      return (T ? T.rows : []).concat([{ label: 'Back', sub: 'To the shop', back: true, act: () => this.subBack() }]);
    },
    rule() {
      if (!this.hubOn()) return base.rule.call(this);
      if (this.sub === 'boons') return 'Purchased boons last for this run';
      if (this.sub === 'supplies') return 'Healing applies now. Boon changes cost gold';
      if (this.mode === 'shop') return 'Leaving closes this shop';
      return base.rule.call(this);
    },
    subOpen(id) { this.sub = id; this.hubSel = this.sel; this.sel = 0; Sfx.play('ui'); UIA.v['run.screen'] = this.n = (this.n || 0) + 1; UIA.t['run.screen'] = UIA.now(); },
    subBack() { this.sub = null; this.sel = this.hubSel || 0; Sfx.play('uiBack'); UIA.v['run.screen'] = this.n = (this.n || 0) + 1; UIA.t['run.screen'] = UIA.now() - 0.25; },
    open(mode) { this.lineup = null; this.sub = null; this.hubSel = 0; return base.open.call(this, mode); },
    tileTake(T) {
      if (!T) return;
      if (T.one) { if (App.wall - this.t0 < 0.3) return; Sfx.play('ui'); T.one.act(); }
      else this.subOpen(T.id);
    },
    key(code) {
      if (this.lineup) return CampLineup.key(code);
      if (this.hubOn() && this.sub && (code === 'Backspace' || DODGE_KEYS.has(code))) { this.subBack(); return true; }
      if (this.hubOn() && !this.sub && !(code === 'KeyQ' || code === 'KeyE')) {
        const T = this.tiles(), n = T.length;
        if (!n) return false;
        this.sel = clamp(this.sel, 0, n - 1);
        const left = code === 'ArrowLeft' || code === 'KeyA', up = code === 'ArrowUp' || code === 'KeyW';
        const right = code === 'ArrowRight' || code === 'KeyD', down = code === 'ArrowDown' || code === 'KeyS';
        if (left || right || up || down) {
          const d = left || up ? -1 : 1;
          if (this.mode === 'rest') this.campStep(T, up || down, d);
          else this.sel = (this.sel + n + d) % n;
          Sfx.play('uiMove');
        }
        else if (ACT_KEYS.has(code)) this.tileTake(T[clamp(this.sel, 0, n - 1)]);
        else return false;
        return true;
      }
      return base.key.call(this, code);
    },
    tileAt(x, y) { const L = this.tileLayout(); return L.boxes.findIndex(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); },
    hover(x, y) {
      if (this.lineup) return CampLineup.pointer(x, y, false);
      if (this.hubOn() && !this.sub) {
        const ic = (this.icons || []).find(q => x >= q.x && x < q.x + 22 && y >= q.y && y < q.y + 22); this.tipBoon = ic ? ic.id : null;
        const wr = (this.whoRows || []).find(r => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1);
        if (wr && wr.i !== this.who) { this.who = wr.i; Sfx.play('uiMove'); }
        const i = this.tileAt(x, y);
        if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('uiMove'); }
        return;
      }
      return base.hover.call(this, x, y);
    },
    click(x, y, button) {
      if (this.lineup) return button === 2 ? CampLineup.back() : CampLineup.pointer(x, y, true);
      if (this.hubOn() && this.sub && button === 2) { this.subBack(); return; }
      if (this.hubOn() && !this.sub) {
        if (button === 2) return;
        const i = this.tileAt(x, y);
        if (i >= 0) { this.sel = i; this.tileTake(this.tiles()[i]); }
        return;
      }
      return base.click.call(this, x, y, button);
    },
    // Keep the fire, seated party and guests visible below both rows, including at a full camp.
    tileLayout(T = this.tiles()) {
      if (this.mode === 'rest') {
        // The two rows stay distinct even with both camp games available.
        const boxes = [], leaves = t => ['rest', 'sleep', 'train', 'home'].includes(t.id);
        for (const leave of [false, true]) {
          const row = T.filter(t => leaves(t) === leave), gap = 6;
          const w = Math.min(leave ? 162 : 86, Math.floor((388 + gap) / row.length) - gap);
          row.forEach((t, i) => { boxes[T.indexOf(t)] = { x: 236 + i * (w + gap), y: leave ? 91 : 43, w, h: leave ? 27 : 41, leave }; });
        }
        return { boxes };
      }
      const n = Math.max(1, T.length), gap = 10, w = Math.min(124, Math.floor((414 - gap * (n - 1)) / n)), h = 104, y = 112;
      const x0 = Math.round(403 - (n * w + gap * (n - 1)) / 2);
      return { y, h, w, boxes: T.map((_, i) => ({ x: x0 + i * (w + gap), y, w, h })) };
    },
    campStep(T, vertical, d) {
      const B = this.tileLayout(T).boxes, b = B[this.sel] || B[0];
      const row = B.filter(q => vertical ? q.y !== b.y : q.y === b.y);
      const dist = q => Math.abs(q.x + q.w / 2 - b.x - b.w / 2);
      const next = vertical ? row.reduce((p, q) => dist(p) <= dist(q) ? p : q) : row[(row.indexOf(b) + d + row.length) % row.length];
      this.sel = B.indexOf(next);
    },
    campButtons(T, boxes, sel, ps) {
      const g = UI.g;
      for (const [label, y] of [['STAY', 68], ['LEAVE', 108]]) {
        uiText(label, 210, y, { align: 'center', color: HY.gold, edge: 'line', track: 1 });
      }
      T.forEach((tile, i) => {
        const b = boxes[i], on = i === sel, name = HUB_NAMES[tile.id].toUpperCase();
        const size = b.leave ? 21 : 24, track = uiTextW(name, { track: 1 }) < b.w - 10 ? 1 : 0;
        const cx = b.x + Math.round(b.w / 2);
        if (on) r2Blade(g, b.x, b.y, b.w, b.h, ps, { lean: 5, tip: 0, mark: false });
        else r2Slab(g, b.x, b.y, b.w, b.h, { lean: 5, tick: false, col: 'rgba(20,14,15,0.94)' });
        const ix = cx - (b.leave ? Math.round((size + uiTextW(name, { track }) + 5) / 2) : size / 2);
        g.drawImage(hubIcon(tile.id), ix, b.y + 3, size, size);
        uiText(name, b.leave ? ix + size + 5 : cx, b.y + (b.leave ? 17 : 37), { align: b.leave ? 'left' : 'center', track, color: on ? HOT[0] : CREAM });
        if (tile.id === 'skills' && runArtsNew(Run.s)) Fresh.draw(b.x + b.w - 4, b.y + 10);
      });
    },
    drawChoices(t) {
      if (this.lineup) return CampLineup.draw();
      base.drawChoices.call(this, t);
      if (this.hubOn() && this.sub) this.drawSubHead();
      if (this.hubOn() && !this.sub) this.drawTiles(t);
    },
    // over a tile's list: its picture and name on a small blade, so it's clear where you are
    drawSubHead() {
      const L = this.layout(), y = L.top - 26, open = UIA.since('run.screen', this.n), k = r2In(open, 0.25), g = UI.g;
      if (k <= 0) return;
      const nm = HUB_NAMES[this.sub].toUpperCase(), w = uiTextW(nm) + 52, x = L.X - (1 - k) * 120;
      slab(g, x + 3, y - 9, w, 20, 6, '#05040a'); blade(g, x, y - 12, w, 20, 6, 6, steel);
      g.drawImage(hubIcon(this.sub), 0, 0, 48, 48, x + 10, y - 11, 18, 18);
      uiText(nm, x + 32, y + 2, { color: CREAM, track: 2 });
    },
    drawTiles(t) {
      const T = this.tiles(), TL = this.tileLayout(T), g = UI.g, open = UIA.since('run.screen', this.n);
      const ps = UIA.since('run.sel', this.n + ':' + this.sel), sel = clamp(this.sel, 0, T.length - 1);
      // (plan 40) what may be chosen is said along the foot; the tiles are coal slabs, the lit one heated steel
      const order = T.map((_, i) => i).filter(i => i !== sel).concat([sel]);
      if (this.mode === 'rest') this.campButtons(T, TL.boxes, sel, ps);
      else for (const i of order) {
        const tile = T[i], b = TL.boxes[i], k = r2In(open - 0.1 - i * 0.06, 0.3);
        if (k <= 0) continue;
        const on = i === sel, lift = on ? Math.round(4 * r2In(ps, 0.22)) : 0, yy = b.y + Math.round((1 - k) * 40) - lift;
        g.save(); g.globalAlpha = clamp(k, 0, 1);
        if (on) r2Blade(g, b.x - 2, yy - 2, b.w + 4, b.h + 4, ps, { lean: 10, tip: 0, mark: false });
        else { r2Slab(g, b.x, yy, b.w, b.h, { lean: 10, tick: false, col: '#191213' }); }
        const cx = b.x + Math.round(b.w / 2) + 3, iy = yy + 10;
        // a soft light behind the picture when lit
        if (on) { for (let r = 30; r > 0; r -= 3) { g.globalAlpha = 0.06; g.fillStyle = HOT[1]; g.beginPath(); g.arc(cx, iy + 24, r, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
        g.drawImage(hubIcon(tile.id), cx - 24, iy);
        const name = (HUB_NAMES[tile.id] || tile.id).toUpperCase(), ny = iy + 48 + 11;
        uiText(name, cx, ny, { color: on ? HOT[0] : CREAM, align: 'center', track: 1 });
        // a short line under the name: how many there are, or what it costs
        const tag = this.tileTag(tile);
        if (tag && b.h > 90) uiText(tag.text, cx, ny + 13, { color: tag.col || (on ? HY.gold : HY.dim), align: 'center' });
        g.restore();
      }
      // what the lit tile does, on a panel under the tiles (at the fire: above them, under the title)
      const tile = T[sel], dk = uiEase(open - 0.3, 0.2);
      if (!tile || dk <= 0) return;
      g.globalAlpha = dk;
      const rest = this.mode === 'rest', lines = this.tileWords(tile).slice(0, rest ? 2 : 3), dy = rest ? 17 : TL.y + TL.h + 24;
      const bw = Math.min(424, Math.max(...lines.map(l => uiTextW(l.text))) + 40), cx = rest ? 418 : 403;
      r2Panel(g, Math.round(cx - bw / 2), dy - 13, bw, lines.length * 12 + 8, { lean: 8 });
      lines.forEach((l, j) => uiText(l.text, cx + 3, dy + j * 12, { color: l.col || HY.body, align: 'center' }));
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
      if (tile.id === 'boons') return tile.rows.length ? uiWrapLines('Boons for sale: ' + tile.rows.map(q => boonNameOf(q.boon, Run.owns(q.boon) + 1)).join(', '), 380, {}).map(text => ({ text })) : [{ text: 'No boons left for sale' }];
      if (tile.id === 'supplies') return uiWrapLines(tile.rows.map(q => q.label.replace(/^\+1 (.+) each fight$/, '$1')).join(', '), 380, {}).map(text => ({ text }));
      if (tile.id === 'leave') return [{ text: 'Back to the map. Leaving closes this shop' }];
      if (tile.id === 'rest' || tile.id === 'sleep') {
        // (2026-12-13) how much is shown on the HP bars at the left (RunUI.healShown), so the words only say what happens
        const full = runParty(s).every(p => p.hp >= p.hpMax);
        let then = tile.id === 'sleep' ? r.sub : 'Resting ends this stop.';
        if (tile.id === 'rest' && s.act === 1 && !Bank.story.beatShell) then = 'Training gives a random boon instead of healing.';
        if (tile.id === 'sleep' && s.act === 2 && Bank.story.beenAct?.[2] === 1 &&
            artsKnown('hero', 'twinEmbers') && artsOf('hero').ult !== 'twinEmbers') {
          then = 'Twin Embers can be equipped in Skills before Act 2.';
        }
        return [{ text: full ? 'Everyone is already at full HP' : !r.heal ? 'Resting heals nothing with Burning Pact' : tile.id === 'sleep' ? 'Everyone heals in full' : 'Each fighter recovers ' + Math.round(r.heal * 100) + '% of max HP' }, { text: then, col: HY.dim }];
      }
      if (tile.id === 'train') return [{ text: 'Gain one random boon for this run instead of healing.' }];
      if (tile.id === 'bond') return [{ text: r.sub }, { text: 'One bond talk per campfire.', col: HY.dim }];
      if (tile.id === 'talk') return [{ text: 'Talk to the party before leaving camp.' }];
      if (tile.id === 'lineup') return [{ text: 'Choose who starts the next fight and who waits on the bench.' }];
      if (tile.id === 'gear') return [{ text: 'Equip gear and found relics for this run only.' }];
      if (tile.id === 'skills') return [{ text: 'Change equipped skills. Changes stay after the run.' }];
      if (tile.id === 'home') return [{ text: 'End the run here and keep everything in the pack.' }];
      return [{ text: r.label || '' }];
    },
  });
})();
