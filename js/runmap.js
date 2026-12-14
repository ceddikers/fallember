'use strict';
// The run's map, drawn as a real map (v0.7.3). The user: "Make the map look more detailed like a real
// map with paths, more detailed icons for each different event and a legend to show what they are".
//
// A sheet of parchment inside the map's slab. The road climbs from the sea at the bottom (where a run
// starts) through forest and hills, across a river, into the mountains where the boss waits at the top.
// The land, the shore, the river, the compass and the roads in sepia ink are drawn once per run (they
// only depend on its seed and its map) and kept; each frame draws over them only what changes: the
// route walked in red ink, the roads still open lit in ember, the stops, and the legend.

// (plan 40, 2026-12-11) The map in the new interface: the road reads left to right, the start on the left and the boss on
// the right, over the act's own field. MAPV is the map's window on the screen; a longer act's road is wider than it and
// scrolls sideways (the wheel, a drag, Page Up / Page Down). mapH keeps the name main.js's drag reads: the window's
// height plus how far the road scrolls, so its clamp is the sideways range.
const MAPV = { x: 0, y: 112, w: 404, h: 206 };
const MAP_COL_W = 44, MAP_X0 = 26, MAP_CY = 214, MAP_GAP = 44;
const mapW = M => MAP_X0 * 2 + mapRows(M) * MAP_COL_W;          // (the start, where the hero stands before the first stop, is the first column)
const mapScroll = M => Math.max(0, mapW(M) - MAPV.w);
const mapH = M => MAPV.h + mapScroll(M);

// value noise: smooth, from the hash, 0..1
function mapNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ---------------------------------------------------------------- the icons
// Small pictures in pixels, one per kind of stop; each gets a dark ink line round it when it is built.
const MAP_ICON_COL = {
  s: '#c8c4bc', w: '#fff4dc', S: '#8a8680', g: '#e8b038', G: '#8a5a1a', b: '#9a6430', B: '#4a2a14', c: '#d8a870', t: '#e0c080',
  f: '#ffe48a', F: '#ff8a2a', e: '#c8401c', n: '#e6dac0', N: '#9a8a70', k: '#1a0c0c', r: '#ff4a2a', R: '#8a1820',
};
const MAP_ICONS = {
  // crossed swords: two blades from the top corners, their hilts at the foot
  fight: [
    'sw...........ws', 'wss.........ssw', '.wss.......ssw.', '..wss.....ssw..', '...wss...ssw...', '....wss.ssw....', '.....wsssw.....',
    '......sss......', '.....wsssw.....', '....wss.ssw....', '..g.ss...ss.g..', '..gggS...Sggg..', '...bB.....Bb...', '..bB.......Bb..', '.gg.........gg.'],
  // a horned skull with red eyes
  elite: [
    'n.............n', 'Nn...........nN', '.Nn..nnnnn..nN.', '.NnnnnnnnnnnnN.', '..nnnnnnnnnnn..', '..nnnnnnnnnnn..', '..nkkknnnkkkn..',
    '..nkrknnnkrkn..', '..nkkknnnkkkn..', '...nnnnknnnn...', '...nnnkkknnn...', '....nnnnnnn....', '....nkNkNkn....', '.....NnNnN.....', '...............'],
  // a campfire: a tall flame over crossed logs
  rest: [
    '.......f.......', '.......ff......', '......fFf......', '.....fFFf..f...', '....fFFFFf.F...', '...fFFfFFFfF...', '...FFfffFFFF...',
    '...eFFfffFFe...', '....eFFfFFe....', '.....eeeee.....', '..BbbB...BbbB..', '...BbbbbbbbB...', '....BBbbbBB....', '..bbBB...BBbb..', '.BB.........BB.'],
  // a merchant's sack tied at the neck, a coin on it and coins spilled at its foot
  shop: [
    '......BBB......', '.....BbtbB.....', '......BtB......', '.....bbbbb.....', '....bcbbbbb....', '...bcbbbbbbb...', '..bcbbgggbbbb..',
    '..bcbgGGGgbbb..', '..bbbgGgggbbb..', '..bbbbggGgbbb..', '..bbbgGGGgbbb..', '...bbbgggbbb...', '....bbbbbbb..g.', '.gg.........gGg', 'gGg..........g.'],
  // a chest, banded in gold, its lock on the front
  treasure: [
    '...............', '...BBBBBBBBB...', '..BbbbbbbbbbB..', '.BbcbbbbbbbbbB.', '.BbbbbbbbbbbbB.', '.GgggggggggggG.', '.BbbbbbwbbbbbB.',
    '.BbbbbgGgbbbbB.', '.GgggggGgggggG.', '.BbbbbbgbbbbbB.', '.BbbbbbbbbbbbB.', '.BbbbbbbbbbbbB.', '.GgggggggggggG.', '.BBBBBBBBBBBBB.', '...............'],
  // an event (v0.18.0): a sealed scroll, its wax seal red
  event: [
    '...............', '.NnnnnnnnnnnnN.', '.NnnnnnnnnnnnN.', '..nnnnnnnnnnn..', '..nNNNNNNNNNn..', '..nnnnnnnnnnn..', '..nNNNNNnnnnn..',
    '..nnnnnnrrrnn..', '..nNNNNrRRrnn..', '..nnnnnrRRrnn..', '..nNNNnnrrnnn..', '..nnnnnnnnnnn..', '.NnnnnnnnnnnnN.', '.NnnnnnnnnnnnN.', '...............'],
  // (v0.84.0) an Unknown stop: a question mark in ember red
  unknown: [
    '.....eeeee.....', '...reeeeeeeR...', '..reeR...reeR..', '..ree.....eeR..', '...R......eeR..', '.........reeR..', '........reeR...', '.......reeR....', '......reeR.....', '......eeR......', '......RRR......', '...............', '......reR......', '......eeR......', '......RRR......'],
  // (v0.84.0) an Ember Well: fire rising from a stone well
  well: [
    '.......f.......', '......fFf..f...', '.....fFFFf.F...', '....fFFeFFf....', '...ssFeeeFss...', '..sSkeeeeekSs..', '..ssskkkkksss..', '..SsSSsSSsSsS..', '..SSsSSSsSSSS..', '..SsSSsSSsSsS..', '..SSsSSSsSSSS..', '..SsSSsSSsSsS..', '..SSSSSSSSSSS..', '...............', '...............'],
  // (v0.84.0) a Smith: a hammer over an anvil, sparks off it
  smith: [
    '........wwss...', '........sSSS...', '........SSSS...', '.......bB......', '......bB...f...', '.....bB..f.....', '....bB.....F...', '.sssssssssssw..', '..SSSSSSSSSSSSS', '...SSSSSSSSS...', '.....SSSSS.....', '.....SsssS.....', '....SSSSSSS....', '...SSSSSSSSS...', '...............'],
  // (plan 50) a full moon
  moon: [
    '.....wwwww.....', '...wwwnwwwww...', '..wwwnnwwwwww..', '.wwwwwwwwnwwww.', '.wwnwwwwnnnwww.', 'wwnnnwwwwnwwwwn', 'wwwnwwwwwwwwwnn', 'wwwwwwnwwwwwwnn', 'wwwwwnnnwwnwwnn', 'wnwwwwnwwwwwnnn', '.nnwwwwwwwwwnN.', '.wnwwnwwwwwnnN.', '..wwwwwwwnnnN..', '...nwwnnnnNN...', '.....nnNNN.....'],
  // the boss: a crowned, horned skull, larger than the rest
  boss: [
    'N.................N', 'nN.......g.......Nn', '.nN..g..ggg..g..Nn.', '.nN..gg.gGg.gg..Nn.', '..nN.ggggggggg.Nn..', '..nnnGGGGGGGGGnnn..',
    '...nnnnnnnnnnnnn...', '..nnnnnnnnnnnnnnn..', '..nnkkkknnnkkkknn..', '..nnkrrknnnkrrknn..', '..nnkkkknnnkkkknn..', '...nnnnnnknnnnnn...',
    '...nnnnnkkknnnnn...', '....nnnnnnnnnnn....', '....nkNkNkNkNkn....', '.....nNnNnNnNn.....', '...................'],
};
const mapIconCache = {};
// an icon as a picture, with its ink line; grey: drained of colour (stops left behind)
function mapIcon(type, grey) {
  const key = type + (grey ? 'g' : '');
  if (mapIconCache[key]) return mapIconCache[key];
  const rows = MAP_ICONS[type], h = rows.length, w = rows[0].length;
  const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d'), on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && rows[y][x] !== '.';
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    let col = null;
    if (on(x, y)) {
      col = MAP_ICON_COL[rows[y][x]];
      if (grey) { const [r, gg, b] = hexRGB(col), v = Math.round((r * 0.3 + gg * 0.5 + b * 0.2) * 0.75 + 30); col = `rgb(${v},${Math.round(v * 0.92)},${Math.round(v * 0.8)})`; }
    } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) col = '#24140c';
    if (col) { g.fillStyle = col; g.fillRect(x + 1, y + 1, 1, 1); }
  }
  return (mapIconCache[key] = c);
}

// ---------------------------------------------------------------- the land

const MapArt = {
  key: null, c: null, roads: null,

  // The roads: each link between two stops, a gentle curve with its own bend, as points one pixel apart.
  road(A, B, seed) {
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
    const bend = (hash2(Math.round(A.x * 3 + B.x), Math.round(A.y + B.y * 7), seed) - 0.5) * 18;
    const cx = mx - dy / L * bend, cy = my + dx / L * bend, n = Math.ceil(L * 1.3), pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      const p = { x: Math.round(a * A.x + b * cx + c * B.x), y: Math.round(a * A.y + b * cy + c * B.y) };
      const q = pts[pts.length - 1];
      if (!q || q.x !== p.x || q.y !== p.y) pts.push(p);
    }
    return pts;
  },

  // Builds (once per run) the parchment with everything that never changes on it.
  get(s, nodeXY) {
    const key = s.seed + ':' + (s.act || 1) + ':' + Object.keys(s.map.nodes).length;
    if (this.key === key) return this.c;
    const { x: X0, y: Y0, w: W } = MAPV, H = mapH(s.map), seed = (s.seed * 7919 + (s.act || 1) * 131) % 100000, M = s.map, TALL = H / MAPV.h;
    // the roads first, so the land can keep clear of them
    this.roads = {};
    for (const a in M.edges) for (const b of M.edges[a]) this.roads[a + '>' + b] = this.road(nodeXY(M.nodes[a]), nodeXY(M.nodes[b]), seed);
    const clear = new Uint8Array(W * H), keep = (cx, cy, r) => {
      for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r + 1); y++) for (let x = Math.max(0, cx - r); x < Math.min(W, cx + r + 1); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) clear[y * W + x] = 1;
    };
    for (const k in this.roads) for (const p of this.roads[k]) keep(p.x - X0, p.y - Y0, 6);
    for (const n of Object.values(M.nodes)) { const p = nodeXY(n); keep(p.x - X0, p.y - Y0, n.type === 'boss' ? 17 : 13); }
    const free = (x, y, r = 0) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X < 4 || Y < 4 || X >= W - 4 || Y >= H - 4 || clear[Y * W + X]) return false; } return true; };
    // (v0.84.0) the legend, the title and the compass stay put over the sheet as it scrolls, so the land runs under them

    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H), px = new Uint32Array(img.data.buffer), P = col => packRGB(...hexRGB(col));
    const PAPER = ['#bfa47a', '#cbb288', '#d6bf96', '#dfcaa2', '#e7d4ae', '#eedcb8'].map(P), SEA = ['#b39a70', '#bca47a', '#c4ad84'].map(P);
    const coast = x => Math.round(H - 30 + (mapNoise(x / 46, 0, seed + 1) - 0.5) * 12 + (mapNoise(x / 12, 3, seed + 2) - 0.5) * 5);
    // paper: blotches, grain, darker toward the torn edges; the sea along the foot
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y), torn = 2 + mapNoise(x / 9 + y / 9, (x + y) / 30, seed + 3) * 4;
      if (e < torn - 1.2) continue;
      let v = 0.62 + (mapNoise(x / 30, y / 30, seed + 4) - 0.5) * 0.35 + (mapNoise(x / 7, y / 7, seed + 5) - 0.5) * 0.15 + (hash2(x, y, seed) - 0.5) * 0.12;
      v -= Math.max(0, 1 - e / 26) * 0.32;
      if (Math.abs(x - (W >> 1)) < 1 || Math.abs(y - (H >> 1)) < 1) v -= 0.12;                 // the folds
      else if (Math.abs(x - (W >> 1) - 1) < 1 || Math.abs(y - (H >> 1) - 1) < 1) v += 0.08;
      const sea = y > coast(x);
      px[y * W + x] = e < torn ? P('#6a4a2c') : sea ? SEA[clamp(Math.floor(v * 3), 0, 2)] : PAPER[clamp(Math.floor(v * 6), 0, 5)];
    }
    g.putImageData(img, 0, 0);
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, dot = (x, y, col) => R(x, y, 1, 1, col);
    const INK = '#4a3020', INK2 = '#7a5838', OLIVE = '#5e5e30', OLIVE2 = '#3c3a1c';

    // the shore: an ink line, a dotted one off it, and waves drawn as small arcs
    for (let x = 3; x < W - 3; x++) { const y = coast(x); dot(x, y, INK); if (x % 3 === 0) dot(x, y + 3, INK2); }
    for (let k = 0; k < 40; k++) {
      const x = 8 + Math.floor(hash2(k, 1, seed) * (W - 24)), y = coast(x) + 7 + Math.floor(hash2(k, 2, seed) * 14);
      if (y > H - 6 || !free(x, y) && y < H - 30) continue;
      dot(x, y, INK2); dot(x + 1, y - 1, INK2); dot(x + 2, y - 1, INK2); dot(x + 3, y, INK2); dot(x + 4, y + 1, INK2); dot(x + 5, y + 1, INK2); dot(x + 6, y, INK2);
    }
    // a river from the mountains to the sea, meandering, with darker banks
    let rx = W * (0.12 + hash2(1, 9, seed) * 0.12), ry = H * 0.18;
    const rEnd = coast(Math.round(rx));
    while (ry < rEnd) {
      rx += (mapNoise(ry / 22, 1, seed + 7) - 0.5) * 2.4 + 0.12;
      const X = Math.round(rx), Y = Math.round(ry), wd = 1 + Math.floor(ry / H * 2.2);
      R(X - wd, Y, wd * 2 + 1, 1, '#b8a07a'); dot(X - wd - 1, Y, INK2); dot(X + wd + 1, Y, INK2);
      if (hash2(X, Y, 4) < 0.2) dot(X, Y, '#e4d2ac');
      ry += 1;
    }
    // mountains: thick toward the top, where the boss waits; ink peaks, the right flank hatched
    const peak = (x, y, s2) => {
      const hh = 5 + s2, half = 4 + s2;
      for (let i = 0; i <= hh; i++) {
        const l = x - Math.round(half * i / hh), r = x + Math.round(half * i / hh);
        dot(l, y - hh + i, INK); dot(r, y - hh + i, INK);
        for (let q = x + 1; q < r; q++) if ((q + i) % 2 === 0) dot(q, y - hh + i, INK2);
        if (i > 0 && i < 3) for (let q = l + 1; q < x; q++) dot(q, y - hh + i, '#f2e4c4');
      }
    };
    for (let gy = 10; gy < H * 0.5; gy += 13) for (let gx = 8; gx < W - 8; gx += 17) {
      const x = gx + Math.floor(hash2(gx, gy, seed + 8) * 12), y = gy + Math.floor(hash2(gx, gy, seed + 9) * 10), want = 1 - y / (H * 0.5);
      if (hash2(gx, gy, seed + 10) > want * 1.15 || !free(x, y - 4, 6)) continue;
      peak(x, y, Math.floor(hash2(gx, gy, seed + 11) * 3 + want * 2));
    }
    // forests: clusters of small trees through the middle
    for (let k = 0; k < Math.round(34 * TALL); k++) {
      const cx = 10 + Math.floor(hash2(k, 3, seed) * (W - 20)), cy = Math.floor(H * (0.36 + hash2(k, 4, seed) * 0.42));
      for (let t = 0; t < 3 + Math.floor(hash2(k, 5, seed) * 5); t++) {
        const x = cx + Math.floor((hash2(k, t, seed + 12) - 0.5) * 18), y = cy + Math.floor((hash2(t, k, seed + 13) - 0.5) * 12);
        if (!free(x, y, 3) || y > coast(x) - 5) continue;
        R(x - 1, y - 3, 3, 1, OLIVE); R(x - 2, y - 2, 5, 2, OLIVE); R(x - 1, y, 3, 1, OLIVE2); dot(x - 1, y - 3, '#8a8a4a'); dot(x, y + 1, INK);
      }
    }
    // hills: low arcs in the lower half
    for (let k = 0; k < Math.round(26 * TALL); k++) {
      const x = 8 + Math.floor(hash2(k, 6, seed) * (W - 20)), y = Math.floor(H * (0.55 + hash2(k, 7, seed) * 0.3));
      if (!free(x + 3, y - 1, 4) || y > coast(x) - 6) continue;
      dot(x, y, INK2); dot(x + 1, y - 1, INK2); dot(x + 2, y - 2, INK); dot(x + 3, y - 2, INK); dot(x + 4, y - 2, INK); dot(x + 5, y - 1, INK2); dot(x + 6, y, INK2);
      dot(x + 4, y - 1, INK2); dot(x + 5, y, INK2);
    }
    // the roads, in dashed sepia ink
    // (v0.84.0) first a worn track under them, a shade lighter and softer than the land, so each road reads as one
    // smooth line and not only as dashes
    for (const k in this.roads) for (const p of this.roads[k]) for (const [dx, dy, a] of [[0, 0, 0.5], [1, 0, 0.3], [-1, 0, 0.3], [0, 1, 0.3], [0, -1, 0.3]]) { g.globalAlpha = a; dot(p.x - X0 + dx, p.y - Y0 + dy, '#efe0bc'); }
    g.globalAlpha = 1;
    for (const k in this.roads) this.roads[k].forEach((p, i) => { if (i % 5 < 3) dot(p.x - X0, p.y - Y0, '#5a3a22'); else if (i % 5 === 3) { g.globalAlpha = 0.35; dot(p.x - X0, p.y - Y0, '#5a3a22'); g.globalAlpha = 1; } });
    this.key = key; this.c = c; this.H = H;
    this.deco = this.decoMake(W);
    return c;
  },

  // (v0.84.0) what stays still over the scrolling sheet: the title's ribbon, top left, and the compass rose on its own
  // small round of clean paper, top right
  decoMake(W) {
    const c = document.createElement('canvas'); c.width = W; c.height = 72;
    const g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, dot = (x, y, col) => R(x, y, 1, 1, col);
    const INK = '#4a3020', INK2 = '#7a5838';
    { const ox = W - 34, oy = 34;
      for (let j = -24; j <= 24; j++) { const w = Math.round(Math.sqrt(24 * 24 - j * j)); R(ox - w, oy + j, w * 2 + 1, 1, j * j + 1 > 23 * 23 ? INK2 : '#e9d7b0'); }
      for (let j = -22; j <= 22; j += 2) for (let i = -22; i <= 22; i += 5) if (i * i + j * j < 21 * 21 && hash2(i + 40, j + 40, 9) < 0.3) dot(ox + i, oy + j, '#dcc59a');
    }
    // the compass rose, top right: eight points, north in red
    const ox = W - 34, oy = 34;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 - Math.PI / 2, L = i % 2 ? 9 : 18;
      for (let r = 0; r <= L; r++) { const w2 = Math.round((1 - r / L) * (i % 2 ? 1.5 : 2.5)); for (let s2 = -w2; s2 <= w2; s2++) dot(Math.round(ox + Math.cos(a) * r - Math.sin(a) * s2), Math.round(oy + Math.sin(a) * r + Math.cos(a) * s2), i === 0 ? (s2 < 0 ? '#a8202a' : '#d8483c') : s2 < 0 ? INK : '#b8986a'); }
    }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; dot(Math.round(ox + Math.cos(a) * 12), Math.round(oy + Math.sin(a) * 12), INK2); }
    // (v0.84.0) the strip of clean paper under the ribbon is drawn each frame by RunUI.drawMap, as wide as the act's name
    // the title's ribbon, top left (its words go on each frame)
    for (let y = 0; y < 18; y++) R(10 + (y < 9 ? 0 : 0), 10 + y, 112, 1, y === 0 || y === 17 ? INK : y < 3 ? '#c84a2a' : y > 14 ? '#7a1c14' : '#a8302a');
    for (let y = 0; y < 18; y++) { const k = Math.abs(y - 8.5); R(4 + Math.round(k * 0.6), 12 + y, 6, 1, y > 15 ? INK : '#7a1c14'); R(122 - Math.round(k * 0.6), 12 + y, 6, 1, y > 15 ? INK : '#7a1c14'); }
    return c;
  },
};

// A stop on the map: a parchment disc ringed in ink with its icon; how it looks by state.
function mapStop(type, x, y, state, t, flip) {
  const g = UI.g, big = type === 'boss', r = big ? 13 : 10;
  g.globalAlpha = state === 'past' ? 0.38 : state === 'dim' ? 0.45 : state === 'far' ? 0.9 : 1;
  for (let j = -r; j <= r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j));
    uiBox(x - w, y + j, w * 2 + 1, 1, '#2a1a10');
    if (Math.abs(j) < r) { const w2 = Math.round(Math.sqrt((r - 1) * (r - 1) - j * j)); uiBox(x - w2, y + j, w2 * 2 + 1, 1, state === 'open' ? '#f6e6c4' : '#e4d0a8'); }
  }
  // the stops you can go to now: an ember ring that breathes (v0.84.0: smoothly, a soft glow swelling past it)
  if (state === 'open') {
    const k = 0.5 + 0.5 * Math.sin(t * 4), a0 = g.globalAlpha;
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; uiBox(Math.round(x + Math.cos(a) * (r + 1)), Math.round(y + Math.sin(a) * (r + 1)), 1, 1, HY.hot[2]); }
    g.globalAlpha = a0 * (0.15 + 0.4 * k);
    for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; uiBox(Math.round(x + Math.cos(a) * (r + 2)), Math.round(y + Math.sin(a) * (r + 2)), 1, 1, HY.hot[1]); }
    g.globalAlpha = a0;
  }
  // (v0.84.0) flip: an Unknown stop turning over to show what it is (0 to 1; the question mark until halfway)
  const ic = mapIcon(flip != null && flip < 0.5 ? 'unknown' : type, state === 'done' || state === 'past');
  if (flip != null && flip < 1) { const sx = Math.max(0.06, Math.abs(Math.cos(flip * Math.PI))), w = Math.max(1, Math.round(ic.width * sx)); g.drawImage(ic, Math.round(x - w / 2), Math.round(y - ic.height / 2), w, ic.height); }
  else g.drawImage(ic, Math.round(x - ic.width / 2), Math.round(y - ic.height / 2));
  // stops you have been through: struck out with a red ink cross
  if (state === 'done') for (let i = -5; i <= 5; i++) { uiBox(x + i, y + i, 2, 1, '#a8202a'); uiBox(x + i, y - i, 2, 1, '#a8202a'); }
  g.globalAlpha = 1;
}

// The legend, on the parchment at the bottom left: each kind of stop, its name and what it gives.
const MAP_LEGEND = [['fight', 'Fight', 'gold, a boon'], ['elite', 'Elite', 'more gold, rare'], ['event', 'Event', 'a choice'], ['rest', 'Rest', 'heal or train'], ['shop', 'Shop', 'spend gold'], ['treasure', 'Treasure', 'gold, rare'], ['boss', 'Boss', 'ends the area']];
// (v0.84.0) the new kinds, after the old ones
MAP_LEGEND.splice(MAP_LEGEND.length - 1, 0, ['unknown', 'Unknown', 'anything'], ['well', 'Ember Well', 'heal or ultimate'], ['smith', 'Smith', 'temper gear'], ['moon', 'Full moon', 'a hard fight']);
// (v0.83.0) on: the kind of the chosen stop, whose row is lit (a red ink band and a mark), in place of the side panel's NEXT
// (v0.84.0) kinds: only the kinds on this map are listed (always the boss); y is now the legend's foot
// (2026-12-10) under: (x, y, w, h) => true when a stop sits under the legend; then it fades back so the stop shows
function mapLegend(x, foot, on, kinds, under) {
  const rows = MAP_LEGEND.filter(([type]) => type === 'boss' || !kinds || kinds.has(type));
  const RH = 14, W = 146, H = 28 + rows.length * RH, y = foot - H;
  const dim = under && under(x - 8, y - 8, W + 16, H + 16);
  const a0 = UIA.tween('map.legend', dim ? 0.22 : 1, 0.25, 0.01);
  UI.g.save(); UI.g.globalAlpha *= a0;
  // a cartouche: its own clean sheet laid over the land, with a shadow
  uiBox(x + 2, y + 2, W, H, 'rgba(60,36,18,0.35)');
  uiBox(x, y, W, H, '#e6d2aa');
  for (let j = 0; j < H; j += 2) for (let i = (j >> 1) % 2; i < W; i += 7) if (hash2(i, j, 5) < 0.3) uiBox(x + i, y + j, 1, 1, '#dcc59a');
  uiBox(x, y, W, 1, '#4a3020'); uiBox(x, y + H - 1, W, 1, '#4a3020'); uiBox(x, y, 1, H, '#4a3020'); uiBox(x + W - 1, y, 1, H, '#4a3020');
  uiBox(x + 2, y + 2, W - 4, 1, '#7a5838'); uiBox(x + 2, y + H - 3, W - 4, 1, '#7a5838'); uiBox(x + 2, y + 2, 1, H - 4, '#7a5838'); uiBox(x + W - 3, y + 2, 1, H - 4, '#7a5838');
  uiText('LEGEND', x + W / 2, y + 13, { color: '#3a2216', align: 'center', track: 2 });
  uiBox(x + 30, y + 16, W - 60, 1, '#7a5838');
  rows.forEach(([type, name, what], i) => {
    const yy = y + 29 + i * RH | 0, ic = mapIcon(type), lit = type === on;
    if (lit) { uiBox(x + 4, yy - 8, W - 8, 14, '#d9b98a'); uiBox(x + 4, yy + 5, W - 8, 1, '#a0402a'); uiBox(x + 4, yy - 8, 2, 14, '#a0402a'); }
    if (type === 'boss') UI.g.drawImage(ic, 0, 0, ic.width, ic.height, x + 6, yy - 8, 17, 16);
    else UI.g.drawImage(ic, x + 7, yy - 8);
    uiText(name, x + 28, yy + 3, { color: lit ? '#8a1e10' : '#2a1810' });
    uiText(what, x + W - 6, yy + 3, { color: lit ? '#5a2010' : '#6a4a30', align: 'right' });
  });
  UI.g.restore();
}

// ---------------------------------------------------------------- the stops in the new interface (plan 40)
// Each kind: its word, what it gives in plain words, its colour and a big mark (9 x 7, drawn at twice size).
const RUN_STOP = {
  fight:    { k: 'FIGHT',      say: 'Gold, and a boon.', col: '#f4e6cc', icon: '.#.....#./..#...#../...#.#.../....#..../...#.#.../..#...#../.#.....#.' },
  elite:    { k: 'ELITE',      say: 'A strong foe. More gold, and a rare boon.', col: '#e8503a', icon: '#.......#/##.....##/.#######./.#.###.#./.#######./..#####../..#.#.#..' },
  event:    { k: 'EVENT',      say: 'Something happens. You choose what to do.', col: '#ffc062', icon: '..####.../.##..##../.....##../....##.../...##..../........./...##....' },
  rest:     { k: 'REST',       say: 'Heal, or train a new boon.', col: '#ff7a2a', icon: '....#..../...##..../..####.../..#####../.#######./..#####../#########' },
  shop:     { k: 'SHOP',       say: 'Spend gold on boons and healing.', col: '#ffd27a', icon: '..#####../.#.....#./#..###..#/#.#...#.#/#..###..#/.#.....#./..#####..' },
  treasure: { k: 'TREASURE',   say: 'Gold, and a choice of rare boons.', col: '#ffd27a', icon: '.#######./#.......#/#########/#...#...#/#..###..#/#.......#/#########' },
  unknown:  { k: 'UNKNOWN',    say: 'Anything. You find out when you get there.', col: '#a8988a', icon: '..####.../.#....#../.....#.../....#..../...#...../........./...#.....' },
  well:     { k: 'EMBER WELL', say: 'Heal everyone, fill an ultimate ring, or take embers.', col: '#ff9a4a', icon: '....#..../...###.../..#####../.#.###.#./#########/#.#.#.#.#/#########' },
  smith:    { k: 'SMITH',      say: 'Make the gear you wear stronger, for this run.', col: '#d8c8b4', icon: '.....###./.....###./......#../#######../.#######./...###.../.#######.' },
  // (plan 50) only there once both of them have been met on this run (js/twonight.js): a full moon
  moon:     { k: 'FULL MOON',  say: 'The Shrouded Man and the Saint, both at once.', col: '#ffe4b4', icon: '...###.../.#######./.###..##./###..####/#########/.#####.#./.#######./...###...' },
  boss:     { k: 'BOSS',       say: 'The act’s last fight.', col: '#e8503a', icon: '#..#.#..#/#########/#.#####.#/.#######./..#.#.#../..#####../...###...' },
};
const RUN_LEGEND = ['fight', 'elite', 'event', 'unknown', 'rest', 'shop', 'treasure', 'well', 'smith', 'moon', 'boss'];
function runStopIcon(g, type, x, y, col, k = 2, sx = 1) {
  const S = RUN_STOP[type] || RUN_STOP.fight, rows = S.icon.split('/'), w = rows[0].length * k, h = rows.length * k;
  g.fillStyle = col;
  rows.forEach((q, j) => { for (let c = 0; c < q.length; c++) if (q[c] === '#') { const px = (c * k - w / 2) * sx; g.fillRect(Math.round(x + Math.min(px, px + k * sx)), Math.round(y - h / 2 + j * k), Math.max(1, Math.round(k * Math.abs(sx))), k); } });
}
// A stop: a leaning tile with its mark at twice size. state: 'here' (the hero's face, YOU), 'done' (dark, a tick),
// 'next' (edged in its colour), 'chosen' (a heated blade), 'far' (ahead), 'dim' (not on the chosen road), 'past'.
// o: { flip (0..1, an Unknown turning over), age (since chosen), label }
function runStopTile(g, type, x, y, state, o = {}) {
  const S = RUN_STOP[type] || RUN_STOP.fight, big = type === 'boss' ? 1.35 : 1, chosen = state === 'chosen';
  const kk = chosen ? r2In(o.age || 9, 0.22) : 0, sz = Math.round((28 + kk * 4) * big), x0 = Math.round(x - sz / 2), y0 = Math.round(y - sz / 2);
  g.save();
  if (state === 'dim') g.globalAlpha = 0.45; else if (state === 'past') g.globalAlpha = 0.35;
  slab(g, x0 + 2, y0 + 3, sz, sz, 5, '#05040a');
  if (chosen) blade(g, x0 - 2, y0 - 2, sz + 4, sz + 4, 5, 0, steel);
  else if (state === 'here') { slab(g, x0 - 2, y0 - 2, sz + 4, sz + 4, 5, HOT[2]); slab(g, x0, y0, sz, sz, 5, '#120d0e'); }
  else { slab(g, x0 - 1, y0 - 1, sz + 2, sz + 2, 5, state === 'done' ? '#3a2c2c' : state === 'next' ? S.col : '#3a2e30'); slab(g, x0, y0, sz, sz, 5, state === 'done' ? '#1c1517' : '#120d0e'); }
  if (state === 'here') {
    if (typeof uiPic === 'function') uiPic(r2Face('hero'), Math.round(x - 10), Math.round(y - 10));
  } else {
    const flip = o.flip, showType = flip != null && flip < 0.5 ? 'unknown' : type, sx = flip != null && flip < 1 ? Math.max(0.08, Math.abs(Math.cos(flip * Math.PI))) : 1;
    runStopIcon(g, showType, x, y - (chosen ? 2 : 0), chosen ? HOT[0] : state === 'done' ? '#4a3c3a' : state === 'next' ? (RUN_STOP[showType] || S).col : '#6a5a56', 2, sx);
  }
  if (state === 'done') { g.fillStyle = HOT[2]; for (let j = 0; j < 4; j++) g.fillRect(x + sz / 2 - 9 + j, y + sz / 2 - 6 + j, 2, 2); for (let j = 0; j < 7; j++) g.fillRect(x + sz / 2 - 5 + j, y + sz / 2 - 3 - j, 2, 2); }
  if (o.label) uiText(o.label, x, y + sz / 2 + 10, { color: o.labelCol || CREAM, align: 'center', edge: 'line' });
  g.restore();
  return sz;
}
// The legend: every kind of stop on this map, its mark and its name; the chosen stop's kind lit
function runLegend(g, x, y, kinds, on) {
  const list = RUN_LEGEND.filter(k => k === 'boss' || kinds.has(k)), cols = 3, cw = 74, rows = Math.ceil(list.length / cols);
  r2Panel(g, x - 6, y - 12, cols * cw + 10, rows * 16 + 18, { lean: 8 });
  uiText('LEGEND', x + 2, y - 1, { color: HOT[2], track: 2 });
  list.forEach((ty, i) => {
    const S = RUN_STOP[ty], lx = x + (i % cols) * cw, ly = y + 13 + Math.floor(i / cols) * 16, lit = ty === on;
    if (lit) { blade(g, lx - 4, ly - 9, cw - 2, 14, 4, 4, steel); }
    runStopIcon(g, ty, lx + 6, ly - 2, lit ? HOT[0] : S.col, 1);
    uiText(ty === 'well' ? 'WELL' : S.k, lx + 16, ly + 2, { color: lit ? HOT[0] : HY.body });
  });
  return rows * 16 + 18;
}
