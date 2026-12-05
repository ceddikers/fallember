'use strict';
// The interface's pixel art (adapted from the sprite library's ui/pixui.js): two hand-drawn fonts,
// windows, bars and the cursor.
//
// Everything is drawn on one sheet of 640 x 360 pixels, the same size as the art, and enlarged without
// smoothing. All positions here are in the sheet's own pixels.

const UI = { c: null, g: null, big: null, cursor: 0 };

function uiBegin() {
  if (!UI.c) { UI.c = document.createElement('canvas'); UI.c.width = AW; UI.c.height = AH; UI.g = UI.c.getContext('2d'); }
  const g = UI.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, AW, AH);
  return g;
}

// Puts the sheet on the page's canvas. When a pixel isn't a whole number of screen pixels it is
// enlarged past its size first and then shrunk a little, so all pixels look the same size and stay crisp.
function uiEnd(ctx) {
  const k = view.s * APX, n = Math.ceil(k - 0.001);
  let src = UI.c;
  if (Math.abs(k - Math.round(k)) > 0.001 && n > 1) {
    if (!UI.big) UI.big = document.createElement('canvas');
    if (UI.big.width !== AW * n) { UI.big.width = AW * n; UI.big.height = AH * n; }
    const g = UI.big.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, AW * n, AH * n);
    g.drawImage(UI.c, 0, 0, AW * n, AH * n);
    src = UI.big;
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = src === UI.big;
  ctx.drawImage(src, view.ox, view.oy, Math.round(VW * view.s), Math.round(VH * view.s));
  ctx.restore();
}

// ---------------------------------------------------------------- fonts

// Letters as rows of pixels, separated by '/'. "#..#*3" is the same row three times. A number and a
// colon first: the row it starts on, counted from the top of the capitals.
function makeFont(cap, space, letters) {
  const F = { cap, space, g: {} };
  for (const [ch, art] of Object.entries(letters)) {
    const m = /^(\d+):(.*)$/.exec(art), rows = [];
    for (const r of (m ? m[2] : art).split('/')) { const [row, n] = r.split('*'); for (let i = 0; i < (+n || 1); i++) rows.push(row); }
    F.g[ch] = { y: m ? +m[1] : 0, w: rows[0].length, rows };
  }
  return F;
}

const FONT_S = makeFont(6, 3, {
  A: '.##./#..#/#..#/####/#..#/#..#', B: '###./#..#/###./#..#/#..#/###.', C: '.###/#...*4/.###', D: '###./#..#*4/###.',
  E: '####/#.../###./#...*2/####', F: '####/#.../###./#...*3', G: '.###/#.../#.##/#..#*2/.###', H: '#..#*2/####/#..#*3',
  I: '###/.#.*4/###', J: '..##/...#*3/#..#/.##.', K: '#..#/#.#./##../#.#./#..#*2', L: '#...*5/####',
  M: '#...#/##.##/#.#.#*2/#...#*2', N: '#..#/##.#*2/#.##*2/#..#', O: '.##./#..#*4/.##.', P: '###./#..#*2/###./#...*2',
  Q: '.##./#..#*3/#.##/.###', R: '###./#..#*2/###./#.#./#..#', S: '.###/#.../.##./...#*2/###.', T: '#####/..#..*5',
  U: '#..#*5/.##.', V: '#...#*3/.#.#.*2/..#..', W: '#...#*2/#.#.#*3/.#.#.', X: '#..#*2/.##.*2/#..#*2',
  Y: '#...#*2/.#.#./..#..*3', Z: '####/...#/..#./.#../#.../####',
  0: '.##./#..#*4/.##.', 1: '.#./##./.#.*3/###', 2: '###./...#/.##./#...*2/####', 3: '###./...#/.##./...#*2/###.',
  4: '#..#*2/####/...#*3', 5: '####/#.../###./...#*2/###.', 6: '.##./#.../###./#..#*2/.##.', 7: '####/...#/..#.*2/.#..*2',
  8: '.##./#..#/.##./#..#*2/.##.', 9: '.##./#..#*2/.###/...#/.##.',
  a: '2:.###/#..#*2/.###', b: '#...*2/###./#..#*2/###.', c: '2:.##/#..*2/.##', d: '...#*2/.###/#..#*2/.###',
  e: '2:.##./####/#.../.###', f: '.##/#../###/#..*3', g: '2:.###/#..#*2/.###/...#/###.', h: '#...*2/###./#..#*3',
  i: '#/./#*4', j: '.#/../.#*5/#.', k: '#...*2/#.#./##../#.#./#..#', l: '#.*5/.#', m: '2:####./#.#.#*3', n: '2:###./#..#*3',
  o: '2:.##./#..#*2/.##.', p: '2:###./#..#*2/###./#...*2', q: '2:.###/#..#*2/.###/...#*2', r: '2:#.#/##./#..*2',
  s: '2:.###/##../..##/###.', t: '1:.#./###/.#.*2/..#', u: '2:#..#*3/.###', v: '2:#.#*3/.#.', w: '2:#...#/#.#.#*2/.#.#.',
  x: '2:#.#/.#.*2/#.#', y: '2:#..#*3/.###/...#/.##.', z: '2:####/..#./.#../####',
  '.': '5:#', ',': '5:.#/#.', ':': '2:#/.*2/#', ';': '2:.#/../../.#/#.', "'": '#*2', '"': '#.#*2',
  '-': '3:###', '+': '1:..#..*2/#####/..#..*2', '/': '...#/..#.*2/.#..*2/#...', '(': '.#/#.*4/.#', ')': '#./.#*4/#.',
  '[': '##/#.*4/##', ']': '##/.#*4/##', '!': '#*4/./#', '?': '###./...#/.##./.#../..../.#..', '%': '##..#/##.#./...#./.#.../.#.##/#..##',
  '<': '1:..#/.#./#../.#./..#', '>': '1:#../.#./..#/.#./#..', '=': '2:###/.../###', '*': '1:#.#/.#./#.#', '&': '.##../#..../.##.#/#..#.*2/.##.#',
  '·': '3:#', '×': '2:#.#/.#./#.#', '°': '.#./#.#/.#.', _: '6:####', '–': '3:####', '—': '3:#####', '’': '#*2',
});

const FONT_M = makeFont(9, 4, {
  A: '...##.../...###../..#.##../..#.##../.#...##./.######./.#...##./#.....##/##....##',
  B: '######./.##..##*3/.#####./.##..##*3/######.', C: '..####./.##..##/##....#/##.....*3/##....#/.##..##/..####.',
  D: '######../.##..##./.##...##*5/.##..##./######..', E: '#######/.##...#/.##..../.##..#./.#####./.##..#./.##..../.##...#/#######',
  F: '#######/.##...#/.##..../.##..#./.#####./.##..#./.##....*2/####...', G: '..####../.##..##./##.....#/##....../##....../##..####/##....##/.##...##/..#####.',
  H: '###..###/.##..##.*3/.######./.##..##.*3/###..###', I: '####/.##.*7/####', J: '..####/...##.*5/#..##./##.##./.###..',
  K: '###..##./.##.##../.##.#.../.####.../.###..../.####.../.##.##../.##..##./###..###', L: '####.../.##....*6/.##...#/#######',
  M: '##.....##/###...###/####.####/##.###.##*2/##..#..##*2/##.....##*2', N: '###..###/.###..#.*2/.#.##.#.*2/.#..###.*2/.#...##./###...#.',
  O: '..####../.##..##./##....##*5/.##..##./..####..', P: '######./.##..##*3/.#####./.##....*3/####...',
  Q: '..####../.##..##./##....##*4/##.##.##/.##.###./..###.##', R: '######../.##..##.*3/.#####../.##.##../.##..##.*2/####..##',
  S: '.####.#/##..###/##....#/###..../.#####./....###/#....##/###..##/#.####.', T: '########/#..##..#/...##...*6/..####..',
  U: '####.###/.##...#.*7/..####..', V: '####.###/.##...#.*2/..##.#..*3/...##...*2/...#....',
  W: '##......##*2/##..##..##*3/##.####.##/.###..###./.##....##./.#......#.', X: '###..###/.##..##./..####../...##...*3/..####../.##..##./###..###',
  Y: '###..###/.##..##./.##..#../..####../...##...*4/..####..', Z: '#######/#...##./...##../...##../..##.../.##..../.##..../##....#/#######',
  0: '.####./##..##*7/.####.', 1: '..##../.###../..##..*6/.####.', 2: '.####./##..##/#...##/....##/...##./..##../.##.../##...#/######',
  3: '.####./##..##/....##*2/..###./....##*2/##..##/.####.', 4: '....##./...###./..#.##./..#.##./.#..##./#######/....##.*2/...####',
  5: '######/##....*2/#####./##..##/....##*2/##..##/.####.', 6: '..###./.##.../##..../#####./##..##*4/.####.',
  7: '######/#...##/....##/...##.*2/..##..*2/.##...*2', 8: '.####./##..##*3/.####./##..##*3/.####.', 9: '.####./##..##*4/.#####/....##/...##./.###..',
  '.': '7:##*2', ',': '7:##*2/.#/#.', ':': '3:##*2/..*2/##*2', ';': '3:##*2/..*2/##*2/.#/#.', "'": '##*2/.#', '"': '##.##*2',
  '-': '4:#####*2', '+': '2:..##..*2/######*2/..##..*2', '/': '....#/...##/...#./..##./..#../.##../.#.../##.../#....',
  '(': '..#/.##/##.*5/.##/..#', ')': '#../##./.##*5/##./#..', '[': '###/##.*7/###', ']': '###/.##*7/###',
  '!': '##*6/../##*2', '?': '.####./##..##/....##/...##./..##..*2/....../..##..*2', '%': '##....#/##...##/....##./...##../..##.../.##..../##...##/#....##',
  '<': '1:...##/..##./.##../##.../.##../..##./...##', '>': '1:##.../.##../..##./...##/..##./.##../##...', '=': '3:#####/.....*2/#####',
  '*': '1:#.#.#/.###./#.#.#', '·': '4:##*2', '×': '3:##..##/.####./..##../.####./##..##', '°': '.##./#..#*2/.##.', _: '9:######', '–': '4:######*2', '—': '4:########*2', '’': '##*2/.#',
});

// Enlarges a black and white picture two or three times, rounding its diagonals (Scale2x, Scale3x).
function scaleMask(p, n) {
  const { w, h, m } = p, out = new Uint8Array(w * n * h * n), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const E = at(x, y), A = at(x - 1, y - 1), B = at(x, y - 1), C = at(x + 1, y - 1), D = at(x - 1, y), F = at(x + 1, y), G = at(x - 1, y + 1), H = at(x, y + 1), I = at(x + 1, y + 1);
    let e;
    if (B === H || D === F) e = new Array(n * n).fill(E);
    else if (n === 2) e = [D === B ? D : E, B === F ? F : E, D === H ? D : E, H === F ? F : E];
    else e = [
      D === B ? D : E, (D === B && E !== C) || (B === F && E !== A) ? B : E, B === F ? F : E,
      (D === B && E !== G) || (D === H && E !== A) ? D : E, E, (B === F && E !== I) || (H === F && E !== C) ? F : E,
      D === H ? D : E, (D === H && E !== I) || (H === F && E !== G) ? H : E, H === F ? F : E,
    ];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out[(y * n + j) * w * n + x * n + i] = e[j * n + i];
  }
  return { w: w * n, h: h * n, m: out };
}

function lettersOf(s, F, track) {
  const out = [];
  let x = 0;
  for (let ch of s) {
    if (ch === ' ') { x += F.space + track; continue; }
    if (!F.g[ch]) ch = F.g[ch.toUpperCase()] ? ch.toUpperCase() : '?';
    out.push([F.g[ch], x]);
    x += F.g[ch].w + 1 + track;
  }
  const last = out[out.length - 1];
  return { out, w: last ? last[1] + last[0].w : 0 };
}

// A text as a picture, kept for next time. edge: 'line' puts a dark line all the way round (large text
// always has one), a colour adds a halo of that colour outside it.
const textCache = new Map();
function textArt(s, F, n, track, color, edge) {
  const key = [s, F.cap, n, track, color, edge].join('|');
  let T = textCache.get(key);
  if (T) return T;
  if (textCache.size > 700) textCache.clear();
  const L = lettersOf(s, F, n > 1 ? Math.floor(track / n) : track), P0 = 1;
  let p = { w: L.w + P0 * 2, h: F.cap + 2 + P0 * 2 };
  p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') p.m[(P0 + g.y + j) * p.w + P0 + gx + i] = 1; });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }

  const pad = n > 1 ? 5 : 2, w = p.w + pad * 2, h = p.h + pad * 2, img = new ImageData(w, h), px = new Uint32Array(img.data.buffer);
  const on = (x, y) => { x -= pad; y -= pad; return x >= 0 && y >= 0 && x < p.w && y < p.h && p.m[y * p.w + x] === 1; };
  const near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && on(x + i, y + j)) return true; return false; };
  const [cr, cg, cb, ca] = cssRGB(color), dark = a => packRGB(4, 5, 18, a), halo = edge && edge !== 'line' ? cssRGB(edge) : null;
  const top = pad + P0 * n, tall = F.cap * n;
  // large letters are cast in metal: light above, a hard line across the middle, then dark to light again
  const pale = Math.min(cr, cg, cb) > 215, mix = (to, k) => [cr + (to[0] - cr) * k, cg + (to[1] - cg) * k, cb + (to[2] - cb) * k];
  const R = (pale ? ['#ffffff', '#d4e8ff', '#94bbf4', '#4f74cc', '#7ea6ee', '#c4ddff'].map(hexRGB)
    : [mix([255, 255, 255], 0.7), mix([255, 255, 255], 0.35), [cr, cg, cb], mix([10, 4, 30], 0.5), mix([10, 4, 30], 0.2), mix([255, 255, 255], 0.15)]).map(c => packRGB(...c));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let c = 0;
    if (on(x, y)) {
      if (n === 1) c = packRGB(cr, cg, cb, ca * 255);
      else {
        const t = clamp((y - top) / tall, 0, 0.999), half = t < 0.52, v = half ? t / 0.52 * 2 : 3 + (t - 0.52) / 0.48 * 2;
        c = !on(x, y - 1) ? R[0] : !on(x, y + 1) ? R[3] : R[Math.min(half ? 2 : 5, Math.floor(v + bayer(x, y) * 0.9))];
      }
    } else if (n > 1) {
      if (near(x, y, 1)) c = dark(255);
      else if (near(x, y - 2, 1)) c = dark(200);
      else if (halo && near(x, y, 3)) c = packRGB(halo[0], halo[1], halo[2], 170);
      else if (halo && near(x, y, 4) && bayer(x, y) < 0.5) c = packRGB(halo[0], halo[1], halo[2], 110);
    } else if (edge) { if (near(x, y, 1) || on(x - 1, y - 2) || on(x, y - 2)) c = dark(235); }
    else if (on(x - 1, y - 1) || on(x, y - 1)) c = dark(Math.round(170 * Math.max(0.5, ca)));
    px[y * w + x] = c;
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(img, 0, 0);
  T = { c: cv, w: p.w - P0 * n * 2, x: -(pad + P0 * n), y: -(top + tall) };
  textCache.set(key, T);
  return T;
}

const FONTS = { S: FONT_S, M: FONT_M };

// Text with its baseline at (x, y). o: font 'S' (capitals 6 tall, the default) or 'M' (serif, 9 tall),
// n (times its size, for titles), color, align, track (extra pixels between letters), edge ('line'
// outlines it for text over the stage; a colour adds a halo to large text). Returns its width.
function uiText(s, x, y, o = {}) {
  const T = textArt(String(s), FONTS[o.font || 'S'], o.n || 1, o.track || 0, o.color || '#eef2ff', o.edge);
  const X = Math.round(x) - (o.align === 'center' ? Math.round(T.w / 2) : o.align === 'right' ? T.w : 0);
  UI.g.drawImage(T.c, X + T.x, Math.round(y) + T.y);
  return T.w;
}
function uiTextW(s, o = {}) { return textArt(String(s), FONTS[o.font || 'S'], o.n || 1, o.track || 0, o.color || '#eef2ff', o.edge).w; }

// ---------------------------------------------------------------- shapes

function uiBox(x, y, w, h, color) {
  if (w <= 0 || h <= 0) return;
  UI.g.fillStyle = color; UI.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// A picture of w x h pixels built once. fn(R, g, w, h): R(x, y, w, h, colour) fills a rectangle.
const artCache = {};
function uiArt(key, w, h, fn) {
  if (artCache[key]) return artCache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  fn((x, y, rw, rh, col) => { g.fillStyle = col; g.fillRect(x, y, rw, rh); }, g, w, h);
  return (artCache[key] = c);
}
// Fills a rectangle from one tone to the next, dithered. tones: top to bottom.
function shadeArea(g, x, y, w, h, tones, a = 255) {
  const img = new ImageData(w, h), px = new Uint32Array(img.data.buffer), T = tones.map(t => packRGB(...hexRGB(t), a));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px[j * w + i] = T[Math.min(T.length - 1, Math.floor(j / h * (T.length - 1) + bayer(i, j)))];
  g.putImageData(img, x, y);
}

// The window used for menus: a deep blue plate in a layered frame of pale gold, with cut corners,
// bright brackets and a hard shadow.
function uiPanel(x, y, W, H, title) {
  const S = 3;
  const art = uiArt(`panel${W},${H}`, W + S, H + S, (R, g) => {
    R(S + 2, H, W - 4, S, 'rgba(0,0,8,0.55)'); R(W, S + 2, S, H - 4, 'rgba(0,0,8,0.55)'); R(W - 2, H - 2, S + 1, S + 1, 'rgba(0,0,8,0.55)');
    shadeArea(g, 1, 1, W - 2, H - 2, ['#1b2c66', '#15234f', '#101a3d', '#0c132e', '#090d22']);
    const frame = (o, top, side, low) => { R(o + 2, o, W - o * 2 - 4, 1, top); R(o + 2, H - 1 - o, W - o * 2 - 4, 1, low); R(o, o + 2, 1, H - o * 2 - 4, side); R(W - 1 - o, o + 2, 1, H - o * 2 - 4, side); R(o + 1, o + 1, 1, 1, top); R(W - 2 - o, o + 1, 1, 1, top); R(o + 1, H - 2 - o, 1, 1, low); R(W - 2 - o, H - 2 - o, 1, 1, low); };
    frame(0, '#05040c', '#05040c', '#05040c');
    frame(1, '#f2deb0', '#c9a868', '#8e6c3c');
    frame(2, '#070818', '#070818', '#070818');
    if (W > 60 && H > 40) frame(4, '#2d4590', '#263b7c', '#1f3068');
    g.clearRect(0, 0, 2, 1); g.clearRect(0, 1, 1, 1); g.clearRect(W - 2, 0, 2, 1); g.clearRect(W - 1, 1, 1, 1); g.clearRect(0, H - 1, 2, 1); g.clearRect(0, H - 2, 1, 1);
    const L = Math.min(10, Math.floor(H / 4));
    for (const [cx, cy, dx, dy] of [[1, 1, 1, 1], [W - 2, 1, -1, 1], [1, H - 2, 1, -1], [W - 2, H - 2, -1, -1]]) {
      for (let i = 1; i < L; i++) { const c = i < L - 3 ? '#fff6dc' : '#f2deb0'; R(cx + dx * i, cy, 1, 1, c); R(cx, cy + dy * i, 1, 1, c); }
      R(cx + dx, cy + dy, 1, 1, '#fff6dc');
    }
  });
  UI.g.drawImage(art, Math.round(x), Math.round(y));
  if (!title) return;
  const c = Math.round(x + W / 2);
  uiText(title, c, y + 20, { font: 'M', color: '#fff3d6', align: 'center', track: 2 });
  uiBox(x + 14, y + 26, W - 28, 1, '#8e6c3c');
  uiBox(c - Math.round(W * 0.25), y + 26, Math.round(W * 0.5), 1, '#f2deb0');
  uiBox(x + 14, y + 27, W - 28, 1, 'rgba(0,0,10,0.5)');
}

// A plain dark plate, for things that sit over the stage.
function uiSlab(x, y, W, H) {
  UI.g.drawImage(uiArt(`slab${W},${H}`, W, H, (R, g) => {
    shadeArea(g, 1, 1, W - 2, H - 2, ['#111a3c', '#0c122c', '#090d20'], 215);
    R(1, 0, W - 2, 1, '#05040c'); R(1, H - 1, W - 2, 1, '#05040c'); R(0, 1, 1, H - 2, '#05040c'); R(W - 1, 1, 1, H - 2, '#05040c');
    R(2, 1, W - 4, 1, '#b79a62'); R(1, 2, 1, H - 4, '#6e5a3a'); R(W - 2, 2, 1, H - 4, '#6e5a3a'); R(2, H - 2, W - 4, 1, '#4a3c28');
  }), Math.round(x), Math.round(y));
}

const toneCache = {};
// A colour made brighter or darker: times f, plus up.
function toneOf(color, f, up = 0) {
  const key = color + f + ',' + up;
  return toneCache[key] || (toneCache[key] = `rgb(${cssRGB(color).slice(0, 3).map(v => Math.round(Math.min(255, v * f + up))).join()})`);
}

// A bar in three tones. lagK: where it was a moment ago, shown pale.
function uiBar(x, y, W, H, k, color, lagK) {
  const g = UI.g, X = Math.round(x), Y = Math.round(y), q = clamp(k, 0, 1);
  const R = (rx, ry, rw, rh, c) => { if (rw > 0 && rh > 0) { g.fillStyle = c; g.fillRect(rx, ry, rw, rh); } };
  R(X - 1, Y - 2, W + 2, H + 4, '#05040c'); R(X - 2, Y - 1, W + 4, H + 2, '#05040c');
  R(X - 1, Y - 1, W + 2, 1, '#4a4460'); R(X - 1, Y + H, W + 2, 1, '#6e6688'); R(X - 1, Y, 1, H, '#4a4460'); R(X + W, Y, 1, H, '#4a4460');
  R(X, Y, W, H, '#14101e'); R(X, Y, W, 1, '#0a0812');
  const f = q > 0 ? Math.max(1, Math.round(W * q)) : 0;
  if (lagK !== undefined) { const l = Math.round(W * clamp(lagK, 0, 1)); R(X + f, Y, l - f, H, '#f4d8c0'); R(X + f, Y + H - 1, l - f, 1, '#b8948c'); }
  R(X, Y, f, H, color);
  R(X, Y, f, Math.max(1, Math.round(H * 0.3)), toneOf(color, 0.75, 95));
  if (H > 2) R(X, Y + H - Math.max(1, Math.round(H * 0.28)), f, Math.max(1, Math.round(H * 0.28)), toneOf(color, 0.62));
  if (f > 1 && f < W) R(X + f - 1, Y, 1, H, toneOf(color, 0.55, 125));
}

// ---------------------------------------------------------------- cursor

const CURSOR = [
  'ooooo......', 'owwwwo.....', 'owbwwwo....', 'owwbwwwo...', 'owwwbwwwo..', '.owwwbwwwo.', '..owwwbwwo.',
  '...owwwboo.', '....owwogo.', '.....ooggo.', '.......ooo.',
];
// The mouse pointer: a small blade tip, drawn as big as the interface's pixels are on this screen.
function setCursor(el) {
  const k = clamp(Math.round(view.s * APX / (window.devicePixelRatio || 1)), 1, 6);
  if (UI.cursor === k) return;
  UI.cursor = k;
  const c = document.createElement('canvas');
  c.width = c.height = CURSOR.length * k;
  const g = c.getContext('2d'), C = { o: '#05040c', w: '#f6f2e6', b: '#b9c4d8', g: '#d9a53c' };
  CURSOR.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(x * k, y * k, k, k); } }));
  el.style.cursor = `url(${c.toDataURL()}) ${k} ${k}, default`;
}
