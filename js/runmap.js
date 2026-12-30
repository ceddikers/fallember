'use strict';
// The run's map: its window, its icons, its roads and its stops (the screen itself is RunUI.drawMapNew, js/run.js; what is on the map is
// made in js/run.js too).
// (plan 40, 2026-12-11) It reads left to right, the start on the left and the boss on the right, over the act's own field.
// (2026-12-15) The user: "id like the map to look a bit more cohesive and have more branches". Five lanes; every stop's icon from one
// set, in colour; roads that are roads; the stops a little off the grid; one dark sheet behind it all.
// MAPV is the map's window on the screen; a longer act's road is wider than it and scrolls sideways (the wheel, a drag, Page Up / Page
// Down). mapH keeps the name main.js's drag reads: the window's height plus how far the road scrolls, so its clamp is the sideways range.
const MAPV = { x: 0, y: 92, w: 404, h: 230 };
const MAP_X0 = 25, MAP_CY = 203, MAP_GAP = 41, MAP_BOSS_W = 18;
const mapCol = M => (mapRows(M) <= 8 ? 41 : 46);          // (a short act's whole road fits the window)
const mapW = M => MAP_X0 + mapRows(M) * mapCol(M) + MAP_BOSS_W + 32;          // (the start, where the hero stands before the first stop, is the first column; the boss's tile is wider)
const mapScroll = M => Math.max(0, mapW(M) - MAPV.w);
const mapH = M => MAPV.h + mapScroll(M);

// ---------------------------------------------------------------- the icons (drawn again 2026-12-15)
// One set for every stop on the map, the optional bosses' included (js/secretbosses.js): 20 x 20, the light from the top left, three
// or four tones each, and a dark outline in the icon's own colour. P: the pen (mapPic).
const MAP_DRAW = {
  // two crossed swords
  fight(P) {
    for (const f of [false, true]) {
      const X = x => (f ? 19 - x : x);
      P.line(X(2), 2, X(13), 13, '#7d8698', 3); P.line(X(2), 2, X(13), 13, '#dfe6ee', 1); P.line(X(f ? 1 : 2), f ? 2 : 1, X(f ? 12 : 13), f ? 13 : 12, f ? '#b4bdcc' : '#ffffff', 1);
      P.line(X(10), 16, X(16), 10, '#a06a24', 2); P.line(X(10), 15, X(15), 10, '#f0c050', 1); P.line(X(15), 15, X(17), 17, '#7a4522', 2); P.px(X(18), 18, '#f0c050'); P.px(X(17), 18, '#a06a24'); P.px(X(18), 17, '#a06a24');
    }
  },
  // a horned skull, its eyes lit
  elite(P) {
    for (const f of [false, true]) { const X = x => (f ? 19 - x : x); P.line(X(5), 8, X(1), 5, '#8c3426', 4); P.line(X(1), 5, X(1), 1, '#8c3426', 2); P.line(X(5), 7, X(2), 5, f ? '#b8503a' : '#e87a58', 2); P.px(X(1), 1, '#ffd0b0'); P.px(X(1), 2, '#e87a58'); }
    P.disc(9.5, 8.5, 5.8, '#a88a78'); P.disc(9, 8, 5.2, '#e2cdb4'); P.disc(7.6, 6.4, 2.8, '#fff6e4'); P.box(6, 13, 8, 4, '#c8ae98'); P.box(6, 13, 5, 3, '#e2cdb4');
    for (const x of [8, 11]) P.box(x, 15, 1, 3, '#6a4a40');
    P.box(5, 8, 4, 4, '#2c1216'); P.box(11, 8, 4, 4, '#2c1216'); P.box(6, 9, 2, 2, '#ff5a34'); P.box(12, 9, 2, 2, '#ff5a34'); P.px(6, 9, '#ffd48a'); P.px(12, 9, '#ffd48a'); P.box(9, 12, 2, 2, '#5a3430');
  },
  // a signpost with two arms, one each way
  event(P) {
    P.box(9, 1, 3, 18, '#6a4020'); P.box(9, 1, 1, 18, '#a87040'); P.box(7, 18, 7, 1, '#4a5a34'); P.px(8, 17, '#7a9050'); P.px(13, 17, '#5a6e3c');
    P.box(5, 3, 13, 5, '#b8742c'); P.box(5, 3, 13, 1, '#ffd48a'); P.box(5, 4, 13, 2, '#e8a448'); for (let i = 0; i < 3; i++) P.box(2 + i, 5 - i, 1, 1 + i * 2, '#e8a448'); P.px(2, 5, '#ffd48a'); P.px(3, 4, '#ffd48a'); P.px(4, 3, '#ffd48a'); P.box(8, 5, 7, 1, '#7a4418');
    P.box(2, 10, 13, 5, '#9a5c24'); P.box(2, 10, 13, 1, '#f0bc70'); P.box(2, 11, 13, 2, '#cc8838'); for (let i = 0; i < 3; i++) P.box(17 - i, 12 - i, 1, 1 + i * 2, '#cc8838'); P.px(15, 10, '#f0bc70'); P.px(16, 11, '#f0bc70'); P.box(5, 12, 7, 1, '#6a3a14');
  },
  // a question mark
  unknown(P) {
    const M = [[4, 6], [4, 4], [6, 2], [9, 1.6], [13, 2.4], [14.6, 5], [14, 7.4], [11.4, 9.4], [9.8, 11], [9.8, 12.6]];
    for (let i = 1; i < M.length; i++) P.line(...M[i - 1], ...M[i], '#6c628c', 4); for (let i = 1; i < M.length; i++) P.line(...M[i - 1], ...M[i], '#a89cc8', 2.6);
    for (let i = 1; i < 5; i++) P.line(M[i - 1][0] - 0.6, M[i - 1][1] - 0.6, M[i][0] - 0.6, M[i][1] - 0.6, '#eee6ff', 1); P.disc(9.8, 17, 2, '#6c628c'); P.disc(9.4, 16.6, 1.4, '#a89cc8'); P.px(9, 16, '#eee6ff');
  },
  // a fire on two logs
  rest(P) {
    P.line(2, 18, 16, 14.6, '#54301c', 3); P.line(17, 18, 3, 14.6, '#7a4a28', 3); P.line(3, 14, 15, 17, '#a86e3c', 1); P.disc(17.4, 17.6, 1.2, '#d09a60'); P.disc(2.4, 17.6, 1.2, '#d09a60');
    const H = [[10, 1, 1], [10, 2, 1], [9, 3, 2], [9, 4, 3], [8, 5, 4], [7, 6, 5], [6, 7, 7], [5, 8, 9], [5, 9, 10], [5, 10, 10], [5, 11, 10], [5, 12, 10], [6, 13, 8], [7, 14, 6]];
    for (const [x, y, w] of H) P.box(x, y, w, 1, '#e8501c'); P.px(5, 6, '#e8501c'); P.px(14, 5, '#e8501c'); P.px(14, 6, '#e8501c');
    for (const [x, y, w] of H.slice(5)) if (w > 3) P.box(x + 1, y, w - 3, 1, '#ff9a34'); for (const [x, y, w] of [[9, 8, 2], [8, 9, 3], [7, 10, 5], [7, 11, 5], [7, 12, 5], [8, 13, 4]]) P.box(x, y, w, 1, '#ffd45a'); P.box(9, 11, 2, 2, '#fff6cc');
  },
  // a purse tied at the neck, coins at its foot
  shop(P) {
    P.disc(9, 12, 6.6, '#7a4a26'); P.disc(8.4, 11.4, 5.8, '#b0743c'); P.disc(6.6, 9.6, 2.4, '#dca468'); P.box(6, 4, 7, 3, '#b0743c'); P.box(6, 4, 3, 2, '#dca468'); P.box(5, 2, 2, 2, '#b0743c'); P.box(9, 2, 1, 2, '#dca468'); P.box(12, 2, 2, 2, '#7a4a26'); P.box(5, 6, 9, 1, '#d04a34'); P.px(5, 6, '#ff8a6a'); P.px(14, 7, '#d04a34'); P.px(14, 8, '#a02c22');
    P.disc(9, 12, 2.8, '#8a5a18'); P.disc(8.7, 11.7, 2.2, '#f4c44c'); P.px(8, 11, '#fff2b8'); P.box(9, 11, 1, 2, '#a8741e');
    for (const [x, y] of [[16, 16], [13.4, 17.4]]) { P.disc(x, y, 2, '#a8741e'); P.disc(x - 0.4, y - 0.4, 1.3, '#ffdc6a'); P.px(x - 1, y - 1, '#fff6cc'); }
  },
  // a chest, light coming out from under the lid
  treasure(P) {
    P.box(2, 3, 16, 6, '#7a4522'); P.box(3, 2, 14, 1, '#a8693a'); P.box(2, 3, 15, 2, '#b8783e'); P.box(3, 2, 10, 1, '#e0a468'); P.box(2, 9, 16, 2, '#fff2b0'); P.box(3, 10, 14, 1, '#ffc84a');
    P.box(2, 11, 16, 7, '#8a5028'); P.box(2, 11, 15, 1, '#b8783e'); P.box(2, 11, 1, 6, '#b8783e'); P.box(2, 17, 16, 1, '#54301a'); P.box(3, 14, 14, 1, '#6a3c1e');
    for (const x of [4, 14]) { P.box(x, 2, 2, 7, '#e0a030'); P.box(x, 2, 1, 6, '#ffe08a'); P.box(x, 11, 2, 7, '#c08828'); P.box(x, 11, 1, 6, '#ffd46a'); }
    P.box(8, 8, 4, 6, '#e0a030'); P.box(8, 8, 3, 1, '#fff0b0'); P.box(8, 9, 1, 4, '#ffe08a'); P.box(9, 10, 2, 2, '#4a2a10');
  },
  // a round stone well with embers burning in it
  well(P) {
    for (const [x, y, w] of [[9, 0, 1], [9, 1, 2], [8, 2, 3], [8, 3, 4], [7, 4, 6], [6, 5, 8], [6, 6, 8], [6, 7, 8]]) P.box(x, y, w, 1, '#ff7a28'); for (const [x, y, w] of [[9, 3, 1], [9, 4, 2], [8, 5, 4], [8, 6, 4], [7, 7, 6]]) P.box(x, y, w, 1, '#ffd45a'); P.px(5, 3, '#ff9a4a'); P.px(14, 2, '#ff9a4a');
    P.box(2, 8, 16, 3, '#aea6a8'); P.box(3, 7, 3, 1, '#aea6a8'); P.box(14, 7, 3, 1, '#8c8488'); P.box(2, 8, 13, 1, '#e6e0dc'); P.box(5, 8, 10, 1, '#ffb04a'); P.box(6, 9, 8, 1, '#c8401c');
    P.box(3, 11, 14, 7, '#78707a'); P.box(3, 11, 1, 7, '#b0a8ac'); P.box(15, 11, 2, 7, '#544c58'); for (const [x, y, w] of [[3, 13, 14], [3, 16, 14]]) P.box(x, y, w, 1, '#453e4a'); for (const [x, y] of [[7, 11], [12, 11], [5, 14], [10, 14], [14, 14], [8, 17], [13, 17]]) P.box(x, y, 1, y === 17 ? 1 : 2, '#453e4a'); for (const [x, y] of [[4, 11], [8, 11], [6, 14], [11, 14]]) P.box(x, y, 2, 1, '#a29aa0');
  },
  // a hammer coming down on an anvil
  smith(P) {
    P.line(8, 5, 3, 1, '#9a6232', 2); P.line(7, 4, 3, 0, '#d09a5c', 1); P.line(8, 7, 13, 2, '#606a7c', 5); P.line(7.4, 6, 12, 1.4, '#a4aebe', 3); P.line(7, 5, 11, 1, '#eef4fa', 1);
    P.px(5, 9, '#ffd45a'); P.px(3, 7, '#ff8a2a'); P.px(13, 8, '#ffd45a'); P.px(16, 6, '#ff8a2a'); P.px(15, 9, '#fff2b0');
    P.box(4, 11, 14, 3, '#5c6474'); P.box(1, 11, 4, 1, '#8a94a6'); P.box(2, 12, 3, 1, '#5c6474'); P.box(4, 11, 14, 1, '#dfe6ee'); P.box(4, 12, 12, 1, '#8a94a6'); P.box(7, 14, 7, 2, '#464e5e'); P.box(7, 14, 2, 2, '#7a8498'); P.box(4, 16, 13, 3, '#5c6474'); P.box(4, 16, 12, 1, '#a4aebe'); P.box(4, 18, 13, 1, '#363c4a');
  },
  // (plan 50) a full moon
  moon(P) {
    P.disc(9.5, 9.5, 9.2, '#c89a5a'); P.disc(9, 9, 8.6, '#f0d498'); P.disc(8, 8, 7, '#fff0c8'); for (const [x, y, q] of [[6, 6, 2], [12.5, 8, 2.4], [8, 13, 2.2], [13.5, 13.5, 1.4], [4, 11, 1.2]]) { P.disc(x, y, q, '#d8b070'); P.disc(x + 0.5, y + 0.5, Math.max(0.6, q - 0.9), '#e4c488'); } P.line(3, 5, 6, 2, '#ffffff', 1);
  },
  // the act's boss: the skull with a crown on
  boss(P) {
    for (const f of [false, true]) { const X = x => (f ? 19 - x : x); P.line(X(4), 11, X(0), 8, '#5c1c18', 4); P.line(X(0), 8, X(0), 3, '#5c1c18', 2); P.line(X(4), 10, X(1), 8, f ? '#983024' : '#d04c34', 2); P.px(X(0), 3, '#ffb08a'); }
    P.disc(9.5, 11, 5.8, '#a88a78'); P.disc(9, 10.6, 5.2, '#e2cdb4'); P.disc(7.4, 9, 2.4, '#fff6e4'); P.box(6, 15, 8, 4, '#c8ae98'); P.box(6, 15, 5, 3, '#e2cdb4'); for (const x of [8, 11]) P.box(x, 17, 1, 2, '#6a4a40');
    P.box(5, 10, 4, 4, '#2c0c10'); P.box(11, 10, 4, 4, '#2c0c10'); P.box(6, 11, 2, 2, '#ff3c24'); P.box(12, 11, 2, 2, '#ff3c24'); P.px(6, 11, '#ffc07a'); P.px(12, 11, '#ffc07a'); P.box(9, 14, 2, 2, '#5a3430');
    P.box(4, 5, 12, 2, '#e0a030'); P.box(4, 7, 12, 1, '#9a6418'); P.box(4, 5, 9, 1, '#ffe890'); for (const [x, y] of [[4, 2], [9, 0], [14, 2]]) { P.box(x, y + 1, 2, 5 - y, '#f4c44c'); P.px(x, y, '#fff6cc'); P.px(x, y + 1, '#fff2b0'); } P.px(7, 4, '#f4c44c'); P.px(12, 4, '#e0a030'); P.box(9, 5, 2, 2, '#e8402c'); P.px(9, 5, '#ffb09a');
  },
};
const mapPics = {};
// an icon as a picture, 22 x 22 with its outline. grey: drained of colour, for a stop behind you or off your road
function mapPic(key, draw, grey) {
  const k = key + (grey ? ':g' : ''); if (mapPics[k]) return mapPics[k];
  const N = 22; let M = {}; const P = {
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < 20 && y < 20) M[x + ',' + y] = c; },
    box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); },
    disc(cx, cy, r, c) { for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (Math.hypot(x - cx, y - cy) <= r) this.px(x, y, c); },
    line(x0, y0, x1, y1, c, w = 1) { const L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); for (let i = 0; i <= L; i++) { const x = x0 + (x1 - x0) * i / L, y = y0 + (y1 - y0) * i / L; if (w <= 1) this.px(x, y, c); else this.disc(x, y, w / 2, c); } },
  };
  draw(P);
  { // centred by its own outline, whatever the drawing's margins are
    const Q = Object.keys(M).map(q => q.split(',').map(Number)), X = Q.map(q => q[0]), Y = Q.map(q => q[1]), mid = L => Math.round(9.5 - (Math.min(...L) + Math.max(...L)) / 2), dx = mid(X), dy = mid(Y);
    if (dx || dy) { const O = {}; for (const [x, y] of Q) O[(x + dx) + ',' + (y + dy)] = M[x + ',' + y]; M = O; }
  }
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  for (let y = -1; y < 21; y++) for (let x = -1; x < 21; x++) {
    let col = M[x + ',' + y];
    if (!col) { const q = M[(x - 1) + ',' + y] || M[(x + 1) + ',' + y] || M[x + ',' + (y - 1)] || M[x + ',' + (y + 1)]; if (!q) continue; const [r, gg, b] = hexRGB(q); col = `rgb(${Math.round(r * 0.18 + 6)},${Math.round(gg * 0.16 + 4)},${Math.round(b * 0.2 + 8)})`; }
    else if (grey) { const [r, gg, b] = hexRGB(col), v = Math.round((r * 0.3 + gg * 0.5 + b * 0.2) * 0.45 + 14); col = `rgb(${v},${Math.round(v * 0.94)},${Math.round(v * 0.92)})`; }
    g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1);
  }
  return (mapPics[k] = c);
}
const mapIcon = (type, grey) => { const S = RUN_STOP[type]; return S && S.pic ? secIcon(S.pic, grey) : mapPic(type, MAP_DRAW[type] || MAP_DRAW.fight, grey); };

// ---------------------------------------------------------------- the roads
// A road between two stops: a path that bends a little, always the same way. As two shapes at 0,0 (its dark edge and its line), and as
// points for what moves along it.
const mapRoadPics = {};
function mapRoadOf(A, B, seed) {
  const key = A.x + ',' + A.y + '>' + B.x + ',' + B.y; if (mapRoadPics[key]) return mapRoadPics[key];
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, bend = (hash2(A.x + A.y * 3, B.y, seed) - 0.5) * 4, pts = [];
  for (let i = 0, n = Math.ceil(L * 2); i <= n; i++) {          // leaves and arrives level, as a path between two places at the same pace does
    const k = i / n, e = k * k * (3 - 2 * k), x = A.x + dx * k, y = A.y + dy * lerp(k, e, 0.6) + Math.sin(k * Math.PI) * bend;
    const q = pts[pts.length - 1]; if (!q || Math.hypot(x - q.x, y - q.y) >= 1) pts.push({ x, y });
  }
  const bed = new Path2D(), line = new Path2D();
  pts.forEach((p, i) => { const x = Math.round(p.x), y = Math.round(p.y); bed.rect(x - 1, y - 1, 4, 4); line.rect(x, y, 2, 2); });
  return (mapRoadPics[key] = { pts, bed, line });
}
// look: 'far' | 'dim' (can't be reached from the chosen stop) | 'past' (behind, not walked) | 'next' | 'taken' | 'lit' (the road to the chosen stop, burning toward it); k: how far along it the hero has walked
function mapRoadDraw(g, R, cx, look, k = 0) {
  const n = R.pts.length, w = UIA.now();
  g.save(); g.translate(-cx, 0);
  if (look !== 'past' && look !== 'dim') { g.fillStyle = 'rgba(6,4,6,0.7)'; g.fill(R.bed); }
  if (look === 'taken' || look === 'lit') R.pts.forEach((p, i) => { g.fillStyle = look === 'taken' || i <= k * n ? HOT[3] : (((i - w * 40) % 12) + 12) % 12 < 6 ? HOT[0] : HOT[2]; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
  else { g.fillStyle = look === 'next' ? '#d8784a' : look === 'dim' ? 'rgba(96,78,84,0.5)' : look === 'past' ? 'rgba(96,78,84,0.2)' : '#8a7672'; g.fill(R.line); }
  g.restore();
}

// ---------------------------------------------------------------- the stops
// Each kind: its word, what it gives in plain words, and its colour
const RUN_STOP = {
  fight:    { k: 'FIGHT',      say: 'Rewards: gold and a boon.', col: '#f4e6cc' },
  elite:    { k: 'ELITE',      say: 'A strong enemy. Rewards: more gold and a rare boon.', col: '#e8503a' },
  event:    { k: 'EVENT',      say: 'A road event with a choice.', col: '#ffc062' },
  rest:     { k: 'REST',       say: 'Change gear and lineup. Then heal or train for a random boon.', col: '#ff7a2a' },
  shop:     { k: 'SHOP',       say: 'Spend gold on boons, healing and boon swaps.', col: '#ffd27a' },
  treasure: { k: 'TREASURE',   say: 'Rewards: gold, materials and a choice of rare boons.', col: '#ffd27a' },
  unknown:  { k: 'UNKNOWN',    say: 'A random stop. Its type is shown on arrival.', col: '#b4a8d4' },
  well:     { k: 'EMBER WELL', say: 'Heal everyone, fill an ultimate ring, or take embers.', col: '#ff9a4a' },
  smith:    { k: 'SMITH',      say: 'Make equipped gear stronger for this run.', col: '#c4ccd8' },
  // (plan 50) only there once both of them have been met on this run (js/twonight.js): a full moon
  moon:     { k: 'FULL MOON',  say: 'Fight the Shrouded Man and the Saint at the same time.', col: '#ffe4b4' },
  boss:     { k: 'BOSS',       say: 'The act’s last fight.', col: '#e8503a' },
};
const RUN_LEGEND = ['fight', 'elite', 'event', 'unknown', 'rest', 'shop', 'treasure', 'well', 'smith', 'moon', 'boss'];
// A stop: a leaning tile with its icon. state: 'here' (the hero's face, YOU), 'done' (dark, a tick), 'next' (edged in its colour),
// 'chosen' (a heated blade), 'far' (ahead), 'dim' (not on the chosen road), 'past'.
// o: { flip (0..1, an Unknown turning over), age (since chosen), label }
function runStopTile(g, type, x, y, state, o = {}) {
  const S = RUN_STOP[type] || RUN_STOP.fight, boss = type === 'boss', chosen = state === 'chosen', grey = state === 'done' || state === 'past' || state === 'dim';
  const kk = chosen ? r2In(o.age || 9, 0.22) : 0, sz = Math.round((boss ? 52 : 28) + kk * 4), lean = boss ? 8 : 5, mv = Math.round(lean / 2), x0 = Math.round(x - sz / 2) - mv, y0 = Math.round(y - sz / 2);          // (mv: a leaning tile's middle is half its lean to the right; moved back, the icon, the word and the roads meet in its middle)
  g.save();
  if (state === 'past') g.globalAlpha = 0.22; else if (state === 'dim') g.globalAlpha = 0.45;
  slab(g, x0 + 2, y0 + 3, sz, sz, lean, '#05040a');
  if (chosen) blade(g, x0 - 2, y0 - 2, sz + 4, sz + 4, lean, 0, steel);
  else if (state === 'here') { slab(g, x0 - 2, y0 - 2, sz + 4, sz + 4, lean, HOT[2]); slab(g, x0, y0, sz, sz, lean, '#120d0e'); }
  else { slab(g, x0 - 1, y0 - 1, sz + 2, sz + 2, lean, state === 'next' ? S.col : S.pic && !grey ? S.col : boss ? '#8a2c20' : state === 'done' ? '#3a2c2c' : '#4a3c40'); slab(g, x0, y0, sz, sz, lean, state === 'done' ? '#1a1416' : '#171114'); }
  if (state === 'here') uiPic(r2Face('hero'), Math.round(x - 10), Math.round(y - 10));
  else {
    const flip = o.flip, showType = flip != null && flip < 0.5 ? 'unknown' : type, sx = flip != null && flip < 1 ? Math.max(0.08, Math.abs(Math.cos(flip * Math.PI))) : 1;
    const N = boss ? 44 : 22, w = Math.max(1, Math.round(N * sx)); g.drawImage(mapIcon(showType, grey), Math.round(x - w / 2), Math.round(y - N / 2), w, N);
  }
  if (state === 'done') { g.fillStyle = HOT[2]; for (let j = 0; j < 4; j++) g.fillRect(x - mv + sz / 2 - 9 + j, y + sz / 2 - 6 + j, 2, 2); for (let j = 0; j < 7; j++) g.fillRect(x - mv + sz / 2 - 5 + j, y + sz / 2 - 3 - j, 2, 2); }
  g.restore();
  if (o.label && !o.labels) mapLabel(g, o.label, x, y + sz / 2 + 2, o.labelCol || CREAM, state === 'past' || state === 'dim' ? 0.6 : 1);
  if (o.label && o.labels) o.labels.push([o.label, x, y + sz / 2 + 2, o.labelCol || CREAM, state === 'past' || state === 'dim' ? 0.6 : 1]);          // (over every tile)
  return sz;
}
// a stop's word, on a small dark strip so a road under it doesn't run through the letters
function mapLabel(g, word, x, y, col, a = 1) {
  const w = uiTextW(word) + 8; x = Math.round(x); y = Math.round(y);
  g.save(); g.globalAlpha *= a; slab(g, x - w / 2, y, w, 10, 2, 'rgba(10,7,9,0.88)'); uiText(word, x, y + 8, { color: col, align: 'center' }); g.restore();
}
// The legend: every kind of stop on this map, its icon and its name; the chosen stop's kind lit
function runLegend(g, x, y, kinds, on) {
  const list = RUN_LEGEND.filter(k => k === 'boss' || kinds.has(k)), cols = 3, cw = 74, rh = 20, rows = Math.ceil(list.length / cols);
  r2Panel(g, x - 6, y - 12, cols * cw + 10, rows * rh + 14, { lean: 8 });
  list.forEach((ty, i) => {
    const S = RUN_STOP[ty], lx = x + (i % cols) * cw, ly = y - 6 + Math.floor(i / cols) * rh, lit = ty === on;
    if (lit) blade(g, lx - 3, ly, cw - 2, 19, 4, 4, steel);
    r2Note(lx - 3, ly, cw - 2, 19, S.k, S.say);
    g.drawImage(mapIcon(ty), lx - 2, ly - 1);
    uiText(ty === 'well' ? 'WELL' : ty === 'moon' ? 'MOON' : S.k, lx + 23, ly + 13, { color: lit ? HOT[0] : HY.body });
  });
  return rows * rh + 14;
}
