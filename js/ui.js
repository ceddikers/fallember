'use strict';
// The interface's pixel art (adapted from the sprite library's ui/pixui.js): two hand-drawn fonts,
// windows, bars and the cursor.
//
// Everything is drawn on one sheet of 640 x 360 pixels, the same size as the art, and enlarged without
// smoothing. All positions here are in the sheet's own pixels.

const UI = { c: null, g: null, big: null, cursor: 0, keyHits: [] };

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
  uiBlit(ctx);
  if (ctx === App.ctx && !UIA.inScene) { uiSettleCover(ctx); uiWipeCover(ctx); }
}
function uiBlit(ctx) {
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
  // (2026-12-30: the same picture, worked out without a list for every dot. A new title took 20 to 60 ms the first time it was shown)
  const { w, h, m } = p, W = w * n, out = new Uint8Array(W * h * n), S = w + 2, a = new Uint8Array(S * (h + 2));
  for (let y = 0; y < h; y++) a.set(m.subarray(y * w, y * w + w), (y + 1) * S + 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y + 1) * S + x + 1, E = a[i], B = a[i - S], D = a[i - 1], F = a[i + 1], H = a[i + S]; let o = y * n * W + x * n;
    if (B === H || D === F) { if (E) for (let j = 0; j < n; j++, o += W) for (let k = 0; k < n; k++) out[o + k] = E; }
    else if (n === 2) { out[o] = D === B ? D : E; out[o + 1] = B === F ? F : E; out[o + W] = D === H ? D : E; out[o + W + 1] = H === F ? F : E; }
    else {
      const A = a[i - S - 1], C = a[i - S + 1], G = a[i + S - 1], I = a[i + S + 1];
      out[o] = D === B ? D : E; out[o + 1] = (D === B && E !== C) || (B === F && E !== A) ? B : E; out[o + 2] = B === F ? F : E; o += W;
      out[o] = (D === B && E !== G) || (D === H && E !== A) ? D : E; out[o + 1] = E; out[o + 2] = (B === F && E !== I) || (H === F && E !== C) ? F : E; o += W;
      out[o] = D === H ? D : E; out[o + 1] = (D === H && E !== I) || (H === F && E !== G) ? H : E; out[o + 2] = H === F ? F : E;
    }
  }
  return { w: W, h: h * n, m: out };
}

// Layout and drawing use the same advances. Measuring a wrap candidate doesn't
// need a glyph list, pixel mask, outline or canvas.
function letterWidth(s, F, track, out, gaps) {
  let x = 0, w = 0;
  for (let ch of s) {
    if (ch === ' ') { if (out && out.length) gaps.push([x - track, x + F.space + track]); x += F.space + track; continue; }
    if (!F.g[ch]) ch = F.g[ch.toUpperCase()] ? ch.toUpperCase() : '?';
    if (out) out.push([F.g[ch], x]);
    w = x + F.g[ch].w;
    x += F.g[ch].w + 1 + track;
  }
  return w;          // the last ink, excluding trailing spaces
}
function lettersOf(s, F, track) {
  const out = [], gaps = [];          // a cut title's line skips the spaces
  return { out, gaps, w: letterWidth(s, F, track, out, gaps) };
}

// A text as a picture, kept for next time. edge: 'line' puts a dark line all the way round (large text
// always has one), a colour adds a halo of that colour outside it.
const textCache = new Map();
// Evict one cold label at a time. A hit buys one more trip through the queue,
// so scrolling through new names doesn't flush the whole HUD on one frame.
function keepText(cache, key, T) {
  while (cache.size >= 700) {
    const first = cache.keys().next().value, old = cache.get(first);
    cache.delete(first);
    if (old.used) { old.used = false; cache.set(first, old); }
  }
  cache.set(key, T);
  return T;
}
function textArt(s, F, n, track, color, edge, cut) {
  const key = [s, F.cap, n, track, color, edge, cut].join('|');
  let T = textCache.get(key);
  if (T) { T.used = true; return T; }
  const L = lettersOf(s, F, n > 1 ? Math.floor(track / n) : track), P0 = 1;
  let p = { w: L.w + P0 * 2, h: F.cap + 2 + P0 * 2 };
  p.m = new Uint8Array(p.w * p.h);
  for (const [g, gx] of L.out) g.rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') p.m[(P0 + g.y + j) * p.w + P0 + gx + i] = 1; });
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; p = scaleMask(p, f); q /= f; }
  // sliced: below a slanted line through the word, the letters are knocked n pixels aside
  let cutY = null;
  if (cut) {
    const mid = p.h * 0.56, sl = n > 1 ? -0.12 : -0.06, q = { w: p.w + n, h: p.h, m: new Uint8Array((p.w + n) * p.h) };
    cutY = i => Math.round(mid + (i - p.w / 2) * sl);
    for (let j = 0; j < p.h; j++) for (let i = 0; i < q.w; i++) { const si = j > cutY(i) ? i - n : i; if (si >= 0 && si < p.w && p.m[j * p.w + si]) q.m[j * q.w + i] = 1; }
    p = q;
  }

  const pad = n > 1 ? 5 : 2, padX = pad + (cut ? 6 * n : 0), w = p.w + padX * 2, h = p.h + pad * 2, img = new ImageData(w, h), px = new Uint32Array(img.data.buffer);
  const [cr, cg, cb, ca] = cssRGB(color), dark = a => packRGB(20, 7, 8, a), halo = edge && edge !== 'line' ? cssRGB(edge) : null;
  const top = pad + P0 * n, tall = F.cap * n;
  // large letters are warm from below, like metal held over the fire: pale at the top, their own colour
  // lower down, and deeper at the foot (no hard line across the middle)
  const mix = (to, k) => [cr + (to[0] - cr) * k, cg + (to[1] - cg) * k, cb + (to[2] - cb) * k];
  const R = [mix([255, 250, 240], 0.85), mix([255, 248, 232], 0.6), mix([255, 244, 224], 0.35), [cr, cg, cb], mix([200, 70, 20], 0.3), mix([90, 20, 10], 0.25)].map(c => packRGB(...c));
  // (2026-12-30: from the letters outward, not asking for every dot of the picture whether a letter is near. The first that reaches a dot has it)
  const pw = p.w, ph = p.h, M = p.m, ink = new Uint8Array(w * h), rim = [], plain = n === 1 ? packRGB(cr, cg, cb, ca * 255) : 0;
  for (let y = 0, k = 0; y < ph; y++) for (let x = 0; x < pw; x++, k++) {
    if (M[k] !== 1) continue; const o = (y + pad) * w + x + padX; ink[o] = 1;
    if (n === 1) { px[o] = plain; rim.push(o); continue; }
    const Y = y + pad, up = y > 0 && M[k - pw] === 1;
    px[o] = !up ? R[0] : R[Math.min(5, 1 + Math.floor(clamp((Y - top) / tall, 0, 0.999) * 4.6 + bayer(x + padX, Y) * 0.8))];
    if (!up || y === ph - 1 || M[k + pw] !== 1 || x === 0 || M[k - 1] !== 1 || x === pw - 1 || M[k + 1] !== 1) rim.push(o);          // (only a letter's edge can be the nearest to anything outside it)
  }
  const near = (r, dy, c, half) => {
    const D = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) D.push((j + dy) * w + i);
    for (const o of rim) for (const d of D) { const q = o + d; if (!px[q] && !ink[q] && (!half || bayer(q % w, Math.floor(q / w)) < 0.5)) px[q] = c; }
  };
  if (n > 1) { near(1, 0, dark(255)); near(1, 2, dark(200)); if (halo) { near(3, 0, packRGB(halo[0], halo[1], halo[2], 170)); near(4, 0, packRGB(halo[0], halo[1], halo[2], 110), true); } }
  else {
    const D = edge ? [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1, w * 2, w * 2 + 1] : [w, w + 1], c = edge ? dark(235) : dark(Math.round(170 * Math.max(0.5, ca)));
    for (const o of rim) for (const d of D) if (!px[o + d] && !ink[o + d]) px[o + d] = c;
  }
  if (cutY) {
    // (v0.83.0) each space between words: from its middle out over every empty column of the finished letters
    const S = n > 1 ? n : 1, empty = i => { for (let j = 0; j < ph; j++) if (M[j * pw + i]) return false; return true; };
    const spans = L.gaps.map(([a, b]) => { let lo = Math.round((P0 + (a + b) / 2) * S), hi = lo; while (lo > 0 && empty(lo - 1)) lo--; while (hi < pw - 1 && empty(hi + 1)) hi++; return [lo + S, hi - S + 1]; });
    const inGap = i => spans.some(([a, b]) => i >= a && i < b);
    for (let x = 0; x < w; x++) {
      // the cut: a hot hairline through the word, running out a little past both ends (v0.83.0: not across the
      // space between two words, where it read as an underscore: "THE_GATE")
      const i = x - padX, y = cutY(i) + pad, out = i < 0 ? -i : i - pw;
      if (y >= 0 && y < h && !px[y * w + x] && !ink[y * w + x] && !inGap(i) && out < 6 * n * hash2(x, 3, 7)) px[y * w + x] = out > 0 ? packRGB(255, 138, 58, 255) : packRGB(255, 208, 138, 255);
    }
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(img, 0, 0);
  T = { c: cv, w: p.w - P0 * n * 2, x: -(padX + P0 * n), y: -(top + tall) };
  return keepText(textCache, key, T);
}

// The game's own title letters (v0.7.1): tall capitals with their corners cut off instead of curves,
// thick uprights and thin crossbars. Lower case is drawn as capitals.
const FONT_E = makeFont(10, 4, {
  A: '.####./##..##*4/######/##..##*4', B: '#####./##..##*3/#####./##..##*4/#####.', C: '.#####/##....*8/.#####',
  D: '####../##.##./##..##*6/##.##./####..', E: '######/##....*3/#####./##....*4/######', F: '######/##....*3/#####./##....*5',
  G: '.#####/##....*3/##.###/##..##*4/.####.', H: '##..##*4/######/##..##*5', I: '####/.##.*8/####',
  J: '..####/...##.*6/##.##.*2/.###..', K: '##..##/##.##.*2/####../###.../####../##.##.*2/##..##*2', L: '##....*9/######',
  M: '##....##/###..###/########/##.##.##*2/##....##*5', N: '##...##/###..##*2/####.##/##.####/##..###*2/##...##*3',
  O: '.####./##..##*8/.####.', P: '#####./##..##*3/#####./##....*5', Q: '.####./##..##*6/##.###/##..##/.#####',
  R: '#####./##..##*3/#####./##.##./##..##*4', S: '.#####/##....*3/.####./....##*4/#####.', T: '######/..##..*9',
  U: '##..##*9/.####.', V: '##....##*3/.##..##.*3/..####..*2/...##...*2', W: '##....##*6/##.##.##/########/.##..##.',
  X: '##..##*2/.####.*2/..##..*2/.####.*2/##..##*2', Y: '##..##*3/.####./..##..*6', Z: '######/....##/...##.*2/..##..*2/.##...*2/##..../######',
  0: '.####./##..##*8/.####.', 1: '.##/###/.##*7/###', 2: '.####./##..##/....##*2/...##./..##../.##.../##..../##..../######',
  3: '#####./....##*3/.####./....##*4/#####.', 4: '##..##*4/######/....##*5', 5: '######/##....*3/#####./....##*4/#####.',
  6: '.####./##....*3/#####./##..##*4/.####.', 7: '######/....##/...##.*2/..##..*6', 8: '.####./##..##*3/.####./##..##*4/.####.',
  9: '.####./##..##*4/.#####/....##*3/.####.', '!': '##*7/../##*2', '+': '0:....../....../..##..*2/######/..##..*2', '/': '....##*2/...##.*2/..##..*2/.##...*2/##....*2',
  '?': '.####./##..##/....##/...##./..##../..##..*2/....../..##..*2', '.': '9:##', ',': '9:##/.#', ':': '3:##*2/../../##*2',
  '-': '5:#####', "'": '##*3', '·': '4:##*2', '%': '##...#/##..##/...##./..##../.##.../##..##/#...##*2/......*2', '(': '.##/##.*8/.##', ')': '##./.##*8/##.',
});

const FONTS = { S: FONT_S, M: FONT_E };

// Text with its baseline at (x, y). o: font 'S' (capitals 6 tall, the default) or 'M' (serif, 9 tall),
// n (times its size, for titles), color, align, track (extra pixels between letters), edge ('line'
// outlines it for text over the stage; a colour adds a halo to large text), cut (slices the word, as
// titles are). Returns its width.
function uiText(s, x, y, o = {}) {
  const T = textArt(String(nameIn(s)), FONTS[o.font || 'S'], o.n || 1, o.track || 0, o.color || '#f4e6cc', o.edge, !!o.cut);          // (nameIn: the hero's name, js/names.js)
  const X = Math.round(x) - (o.align === 'center' ? Math.round(T.w / 2) : o.align === 'right' ? T.w : 0);
  UI.g.drawImage(T.c, X + T.x, Math.round(y) + T.y);
  return T.w;
}
function uiTextW(s, o = {}) {
  const n = o.n || 1, track = o.track || 0;
  const w = letterWidth(String(nameIn(s)), FONTS[o.font || 'S'], n > 1 ? Math.floor(track / n) : track);
  if (n === 1) return w + (o.cut ? 1 : 0);
  // Match textArt's 2x/3x passes, including the one-pixel margins.
  let width = w + 2;
  for (let q = n; q > 1;) { const f = q % 3 === 0 ? 3 : 2; width *= f; q /= f; }
  return width - 2 * n + (o.cut ? n : 0);
}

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

// ---- the game's own shapes (v0.7.1). The user: "can we make the ui inherently diff from gravecaller?",
// then "make it its own thing". Nothing has a frame. A panel is a slab of charcoal with one edge cut on a
// slant, as by the hero's sword; the cut edge is hot, in the colours of the sword's fire trail, and the
// other edges fade into the dark. Only the hero's colours: charcoal, ember, his crimson scarf, cream.

// ---- motion. UIA.since(key, value): seconds (of the real clock) since value last changed under key, so a
// drawing can animate an opening or a change of choice without the menus' logic knowing about it.
// UIA.tween(key, v, d): a number that runs to each new v over d seconds (gold counting up, a bar
// draining), from wherever it had got to. hold: seconds it waits first.
// Timings follow the JRPG study (v0.7.2): panels in over 0.1-0.13 s, rows 2 frames apart, a change of
// choice in 0.05 s; with Settings.motion 'reduced' everything is instant.
const UIA = {
  v: {}, t: {}, tw: {},
  // the interface's own clock: it runs while the game is paused (options open); a test page, with no
  // live clock, sees every animation finished
  now() { return App.live ? App.uiT : 1e6; },
  since(key, value, now = this.now()) { if (!App.live) return 1e6; if (this.v[key] !== value) { this.v[key] = value; this.t[key] = now; } return now - this.t[key]; },
  tween(key, v, d = 0.35, hold = 0) {
    if (!App.live) return v;
    let T = this.tw[key];
    if (!T) T = this.tw[key] = { from: v, to: v, t0: -9 };
    if (T.to !== v) { T.from = this.at(T, hold, d); T.to = v; T.t0 = this.now(); }
    return this.at(T, hold, d);
  },
  at(T, hold, d) { return lerp(T.from, T.to, uiEase(this.now() - T.t0 - hold, d)); },
};
const uiMotion = () => Settings.motion !== 'reduced';
const uiEase = (q, d) => { if (!uiMotion()) return 1; const k = clamp(q / d, 0, 1); return 1 - Math.pow(1 - k, 3); };
// eases out past its end and back, by about a tenth (the cursor's overshoot)
const uiBack = (q, d) => { if (!uiMotion()) return 1; const k = clamp(q / d, 0, 1), c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// a sideways shake of a refused choice: 2 pixels, 3 frames each way
const uiDeny = q => (q >= 0 && q < 0.1 ? (Math.floor(q * 30) % 2 ? 2 : -2) : 0);

const HY = { coal: ['#0b0809', '#120d0e', '#181213', '#201819'], hot: ['#fff2cc', '#ffc062', '#ff7a2a', '#c8401c', '#6a1c10'],
  cream: '#f4e6cc', body: '#d8c8b4', dim: '#a8988a', faint: '#85766c', scarf: '#c8283a', gold: '#ffc062', hp: '#e8c070' };
const uiPx = (x, y, c) => uiBox(x, y, 1, 1, c);

// A slab: o.cut 'right' (default) or 'left' is the sliced edge, leaning by o.lean pixels over its height;
// o.fade: how many pixels the far edge takes to fade out; o.hot: true, 'dull' or false; o.lift brightens it.
function uiCut(x, y, w, h, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const lean = o.lean === undefined ? Math.round(Math.min(h * 0.3, 30)) : o.lean, right = o.cut !== 'left', fade = o.fade === undefined ? 16 : o.fade;
  const key = `cut${w},${h},${lean},${right},${fade},${o.lift || 0},${o.a || 0.94}`;
  const art = uiArt(key, w + 4, h, (R, g) => {
    const img = g.createImageData(w + 4, h), px = new Uint32Array(img.data.buffer), C = HY.coal.map(c => packRGB(...hexRGB(c), Math.round(255 * (o.a || 0.94))));
    for (let j = 0; j < h; j++) {
      const edge = right ? w - Math.round(lean * j / h) : Math.round(lean * (1 - j / h)), x0 = right ? 0 : edge, x1 = right ? edge : w;
      for (let i = x0; i < x1; i++) {
        const d = right ? i - x0 : x1 - 1 - i;
        if (d < fade && bayer(i, j) * fade > d) continue;
        px[j * (w + 4) + i + 2] = C[Math.min(3, Math.floor((1 - j / h) * 1.6 + hash2(i >> 2, j >> 1, 5) * 0.5 + (o.lift || 0)))];
      }
    }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < w - lean; i++) if (hash2(i, 7, 2) > 0.3) R((right ? i + fade * 0.2 : lean + i) + 2, 0, 1, 1, '#2c2224');
  });
  UI.g.drawImage(art, x - 2, y);
  if (o.hot === false) return;
  // (v0.45.0) o.edge: three tones for the cut edge and its embers in place of the ember's (the archer's Lore menu is green)
  const c = o.edge || (o.hot === 'dull' ? [HY.hot[2], HY.hot[3], HY.hot[4]] : [HY.hot[0], HY.hot[1], HY.hot[3]]), s = right ? 1 : -1;
  for (let j = 0; j < h; j++) {
    const ex = x + (right ? w - Math.round(lean * j / h) - 1 : Math.round(lean * (1 - j / h)));
    uiPx(ex, y + j, c[0]); uiPx(ex + s, y + j, c[1]); if (j % 3) uiPx(ex + s * 2, y + j, c[2]);
  }
  // embers lifting off the cut (fixed per slab, so they never flicker)
  if (o.hot !== 'dull') for (let k = 0; k < (o.embers === undefined ? 4 : o.embers); k++) {
    const j = Math.floor(hash2(k, x, 9) * h), ex = x + (right ? w - lean * j / h : lean * (1 - j / h)) + s * (2 + hash2(k, y, 3) * 7);
    uiPx(ex, y + j - Math.floor(hash2(k, 1, 4) * 6), o.edge ? o.edge[k % 2 ? 1 : 2] : k % 2 ? HY.hot[1] : HY.hot[2]);
  }
}

// The window used for menus: a slab cut down one side, its title in the game's letters (big ones sliced).
function uiPanel(x, y, W, H, title, o = {}) {
  uiCut(x, y, W, H, Object.assign({ cut: 'left', fade: 18, lean: Math.min(24, Math.round(H * 0.08)) }, o));
  if (!title) return;
  const big = o.big === undefined ? H >= 250 : o.big, c = Math.round(x + W / 2);
  uiText(title, c, y + (big ? 34 : 22), { font: 'M', n: big ? 2 : 1, color: '#ffd08a', align: 'center', track: big ? 4 : 2, cut: big });
  if (!big) { uiBox(c - 40, y + 27, 80, 1, HY.hot[3]); uiBox(c - 20, y + 28, 40, 1, HY.hot[4]); }
}
// A plain slab, for things that sit over the stage.
// (plan 40) who is talking, over a talk box: the ember name (js/ui2-fight.js puts it on a steel blade)
function uiNameTag(s, x, y) { return uiText(s, x, y, { color: HY.hot[2], track: 1 }); }
function uiSlab(x, y, W, H, o = {}) { uiCut(x, y, W, H, Object.assign({ fade: 8, embers: 2 }, o)); }

// A row of a list. On: brighter, its cut hot, and the sword trail sweeping under it.
// o.sweep 0..1: how far the trail has swept in (it runs in when the choice changes); o.dim: a row that
// can't be taken.
function uiRow(x, y, w, h, on, t = 0, o = {}) {
  const lean = Math.max(4, Math.round(h * 0.3));
  uiCut(x, y, w, h, { cut: 'left', lean, fade: 24, hot: on ? true : 'dull', lift: on ? 0.6 : 0, embers: 0, a: on ? 0.96 : o.dim ? 0.62 : 0.8 });
  if (!on) return;
  const sw = o.sweep === undefined ? 1 : o.sweep;
  if (sw > 0) uiTrail(x - 4, y + h + 1, Math.round(w * 0.75), sw);
  // embers lift off the hot edge and drift up, a few at a time
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.9 + k / 3 + hash2(k, y, 3)) % 1, j = h * (1 - hash2(k, y, 5) * 0.8);
    uiPx(x + lean * (1 - j / h) - 2 - Math.round(ph * 4 + hash2(k, 2, y) * 3), y + j - Math.round(ph * 10), ph < 0.5 ? HY.hot[1] : HY.hot[2]);
  }
}
// The sword trail: a thin arc that swells, then tapers to nothing.
// (2026-12-30: kept as one picture, of which the part swept so far is shown; dot by dot only while it fades)
function uiTrail(x, y, w, sweep = 1) {
  const n = Math.round(w * sweep);
  if (x === Math.round(x) && w === Math.round(w) && UI.g.globalAlpha === 1) {
    if (n <= 0) return;
    const T = uiArt('trail' + w + HY.hot[0] + HY.hot[1] + HY.hot[2], w, 7, R => {
      for (let i = 0; i < w; i++) {
        const k = i / w, th = Math.sin(Math.PI * Math.pow(k, 0.6)) * 3.2, yy = 2 + Math.round(Math.sin(k * Math.PI) * -2);
        for (let t = 0; t < th; t++) if (!(k > 0.7 && hash2(i, t, 11) < (k - 0.7) * 2.6)) R(i, yy + t, 1, 1, t < 1 ? HY.hot[0] : t < 2 ? HY.hot[1] : HY.hot[2]);
      }
    });
    UI.g.drawImage(T, 0, 0, Math.min(n, w), 7, x, Math.round(y) - 2, Math.min(n, w), 7);
    return;
  }
  for (let i = 0; i < n; i++) {
    const k = i / w, th = Math.sin(Math.PI * Math.pow(k, 0.6)) * 3.2, yy = y + Math.round(Math.sin(k * Math.PI) * -2);
    for (let t = 0; t < th; t++) {
      if (k > 0.7 && hash2(i, t, 11) < (k - 0.7) * 2.6) continue;
      uiPx(x + i, yy + t, t < 1 ? HY.hot[0] : t < 2 ? HY.hot[1] : HY.hot[2]);
    }
  }
}

const toneCache = {};
// A colour made brighter or darker: times f, plus up.
function toneOf(color, f, up = 0) {
  const key = color + f + ',' + up;
  return toneCache[key] || (toneCache[key] = `rgb(${cssRGB(color).slice(0, 3).map(v => Math.round(Math.min(255, v * f + up))).join()})`);
}

// A bar shaped like a blade: square at the hilt, tapering to a point. lagK: where it was a moment ago,
// shown pale.
function uiBar(x, y, W, H, k, color, lagK) {
  const X = Math.round(x), Y = Math.round(y), tip = H + 2, L = W - tip, q = clamp(k, 0, 1);
  const f = q > 0 ? Math.max(1, Math.round(L * q)) : 0, hi = toneOf(color, 0.6, 110), lo = toneOf(color, 0.62);
  for (let j = -1; j <= H; j++) uiBox(X - 1, Y + j, L + 1 + (j < 0 || j === H ? 1 : 0), 1, '#0a0607');
  for (let j = 0; j < H; j++) {
    uiBox(X, Y + j, L, 1, j === 0 ? '#2a1e20' : '#1a1214');
    if (lagK !== undefined) { const l = Math.round(L * clamp(lagK, 0, 1)); if (l > f) uiBox(X + f, Y + j, l - f, 1, j === 0 ? '#fff2e4' : '#f0d4bc'); }
    uiBox(X, Y + j, f, 1, j === 0 && H > 2 ? hi : j === H - 1 && H > 2 ? lo : color);
    const t = Math.round(tip * (1 - Math.abs(j - (H - 1) / 2) / ((H + 1) / 2)));
    uiBox(X + L, Y + j, t, 1, q >= 1 ? color : '#1a1214');
    uiPx(X + L + t, Y + j, '#0a0607');
  }
  if (f > 1 && f < L) uiBox(X + f - 1, Y, 1, H, toneOf(color, 0.55, 125));
}

// Text broken into lines no wider than w. Returns the y under the last line.
function uiWrapLines(text, w, o = {}) {
  const out = [];
  let line = '';
  for (const word of String(nameIn(text)).split(' ')) {
    const tryL = line ? line + ' ' + word : word;
    if (line && uiTextW(tryL, o) > w) { out.push(line); line = word; } else line = tryL;
  }
  if (line) out.push(line);
  return out;
}
// (v0.59.0) A line with some words in their own colour (marks: [[regex, colour]]), drawn piece by piece.
const ELEM_TINT = [[/\b(?:frost|water|storm|earth|wind|fire)(?: Echoe?s?)?\b/gi, w => ({ frost: '#a8f4ee', water: '#8ac4ff', storm: '#c4b0ff', earth: '#e8c48c', wind: '#9af0b4', fire: '#ffa060' })[w.split(' ')[0].toLowerCase()]]];
function uiTextTint(s, x, y, o = {}, marks = ELEM_TINT) {
  s = nameIn(s);
  const cuts = [];
  for (const [re, col] of marks) { re.lastIndex = 0; let m; while ((m = re.exec(s))) cuts.push({ a: m.index, b: m.index + m[0].length, col: typeof col === 'function' ? col(m[0]) : col }); }
  cuts.sort((p, q) => p.a - q.a);
  let at = 0, X = x;
  const put = (t, c) => { if (!t) return; uiText(t, X, y, Object.assign({}, o, c ? { color: c } : {})); X += uiTextW(t + '|', o) - uiTextW('|', o); };
  for (const c of cuts) { if (c.a < at) continue; put(s.slice(at, c.a)); put(s.slice(c.a, c.b), c.col); at = c.b; }
  put(s.slice(at));
}
function uiWrap(text, x, y, w, o = {}, lh = 11) {
  for (const line of uiWrapLines(text, w, o)) { uiText(line, x, y, o); y += lh; }
  return y;
}

// Rarity, told by count as well as colour: one dim gem for a boon, two bright ones for a rare one.
// Gems for a tier or a rarity, 1 to 5 (common, rare, epic, legendary, mythic): that many, drawn leftward
// from x, in the rarity's colours.
const GEM_COL = [null, ['#c8b8a4', '#7a6a60', '#3a2e2a'], ['#fff2cc', '#ff9a4a', '#a8401a'], ['#fff6dc', '#ffc062', '#a8781a'], ['#ffffff', '#fff2cc', '#c8a868'], ['#ffd0c8', '#e8283a', '#6a0a18']];
function uiGems(x, y, tier) {
  for (let i = 0; i < tier; i++) {
    const X = x - i * 5, c = GEM_COL[tier] || GEM_COL[1];
    // (v0.83.0) a cut gem: a 5 by 5 diamond, its upper left facet lit, the lower right in shade, a dark rim (the old
    // plus of five pixels read as an asterisk beside a name). Centred where the old one was.
    const rows = [[1, 1], [0, 3], [-1, 5], [0, 3], [1, 1]];
    rows.forEach(([x0, n], j) => { uiPx(X + x0 - 1, y - 1 + j, '#0a0607'); uiPx(X + x0 + n, y - 1 + j, '#0a0607'); });
    uiPx(X + 1, y - 2, '#0a0607'); uiPx(X + 1, y + 4, '#0a0607');
    rows.forEach(([x0, n], j) => { for (let i = 0; i < n; i++) { const xx = x0 + i, f = xx + j; uiPx(X + xx, y - 1 + j, f <= 2 ? c[0] : f <= 3 ? c[1] : c[2]); } });
    uiPx(X + 1, y, '#ffffff');
  }
}

// Key prompts as small key caps: pairs of [key, what it does], centred on x.
// (v0.56.0) Each key shown is also a button: a click on it (the key or its word) presses that key, so everything
// the keys do the mouse can do too (the user: "everything should be mouse-friendly but also have the keyboard
// shortcuts work"). Keys with no single code (ARROWS, UP/DOWN, 1 2 3 4) are only shown. The cursor over one lights it.
// UI.keyHits: this frame's buttons, cleared as each frame begins (main.js frame), read by the mouse.
const UI_KEY_CODE = { SPACE: 'Space', ESC: 'Escape', SHIFT: 'ShiftLeft', TAB: 'Tab', ENTER: 'Enter' };
const uiKeyCode = k => UI_KEY_CODE[k] || (/^[A-Z]$/.test(k) ? 'Key' + k : null);
function uiKeys(pairs, x, y, align = 'center') {
  // (v0.56.0) the label as this player has it (their own key, or the pad's button: main.js shownKey); the click still sends the usual key
  const parts = pairs.map(([k0, what, literal]) => { const k = !literal && typeof shownKey === 'function' ? shownKey(k0) : k0; return { k, k0, what, kw: uiTextW(k) + 6, ww: uiTextW(what) }; });
  const W = parts.reduce((n, p) => n + p.kw + p.ww + 18, 0) - 14;
  let X = Math.round(align === 'left' ? x : align === 'right' ? x - W : x - W / 2);
  const m = typeof App !== 'undefined' ? App.mouse : null, tr = UI.g && UI.g.getTransform ? UI.g.getTransform() : null;
  for (const p of parts) {
    const code = uiKeyCode(p.k0), bw = p.kw + p.ww + 6;
    // (where it is on the screen: a key drawn inside a moved or scaled layer is found where it is seen)
    let hx = X - 2, hy = y - 10;
    if (tr) { hx = (X - 2) * tr.a + tr.e; hy = (y - 10) * tr.d + tr.f; }
    const over = code && m && m[0] >= hx && m[0] < hx + bw && m[1] >= hy && m[1] < hy + 14;
    if (code && UI.keyHits) UI.keyHits.push({ x: hx, y: hy, w: bw, h: 14, code });
    uiBox(X - 1, y - 9, p.kw + 2, 12, over ? HY.hot[1] : '#0a0607');
    uiBox(X, y - 8, p.kw, 10, over ? '#4a2c22' : '#2a1e20'); uiBox(X, y - 8, p.kw, 1, '#5a4844'); uiBox(X, y + 1, p.kw, 1, '#140c0e');
    uiText(p.k, X + 3, y, { color: over ? '#ffffff' : HY.cream });
    uiText(p.what, X + p.kw + 4, y, { color: over ? '#ffe08c' : HY.body, edge: 'line' });
    X += p.kw + p.ww + 18;
  }
  return X - 14; // Right edge, in the same coordinates as the key row.
}
// Quiet notices go in a reserved header gap. Wait through full-screen choices, scenes
// and drills where even this space belongs to a control or a timing prompt.
function uiNoticeSlot() {
  if (Options.open || Glossary.open || Confirm.open || (typeof Naming !== 'undefined' && Naming.open)) return null;
  if (App.screen === 'fight') {
    if (!App.F || App.F.over || App.F.drill || LevelShow.on || !Menu.mode) return null;
    return [436, 8, 194];
  }
  if (App.screen === 'town') return [379, 12, 88];
  if (App.screen === 'run' && RunUI.mode === 'map' && !RunUI.travel) return [264, 10, 90];
  if (App.screen === 'run' && RunUI.mode === 'reward') return [446, 42, 180];
  return null;
}

// the key button under the point (UI pixels), or null
const uiKeyAt = (x, y) => (UI.keyHits || []).slice().reverse().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || null;
// A screen can change between two input events, or during the frame that drew these buttons.
function uiClearTargets() {
  UI.keyHits = [];
  if (typeof Mouse !== 'undefined') { Mouse.last = []; Mouse.hits = []; Mouse.hoverId = null; }
}

// The cut between the run and a fight: the screen goes dark behind one hot slash, which then opens,
// its halves sliding apart (about half a second; none with reduced motion).
// (v0.34.0) A change of screen first closes on the old one: it is kept, and two dark doors with ember edges
// slide in from the sides and meet along the slanted seam (WIPE_CLOSE seconds). Then they part on the new one.
const WIPE_CLOSE = 0.3;
function uiWipeStart(hold = 0, card = null) {
  UIA.wipeHold = 0; UIA.wipeCard = null; UIA.wipeCue = false;
  if (!uiMotion() || !App.live) return;
  let snap = null;
  const c = App.canvas;
  try { if (c && c.width) { snap = document.createElement('canvas'); snap.width = c.width; snap.height = c.height; snap.getContext('2d').drawImage(c, 0, 0); } } catch (e) { snap = null; }
  UIA.wipeT = UIA.now(); UIA.wipeSnap = snap; UIA.wipeClose = snap ? WIPE_CLOSE : 0;
  UIA.wipeHold = hold; UIA.wipeCard = card;
  if (snap) Sfx.play('whoosh');
  if (card) Sfx.play('cardIn', UIA.wipeClose + 0.04);
  // A stop can be hurried. Play its opening sound when the doors actually move.
  UIA.wipeCue = !!card;
  if (!card) Sfx.play('wipe', UIA.wipeClose + hold);
}
// (v0.86.1) The user: going from the map to a stop that isn't a fight (an event, a rest, a shop) should have "a screen
// transition", smoother than the quick fade. The doors close on the map, the stop's name is struck onto a slab in the
// dark for STOP_CARD.hold seconds, then the doors part on the stop, whose own entrance plays as they open.
const STOP_CARD = { hold: 0.75 };
function uiStopCard(title, sub) {
  if (!uiMotion() || !App.live) return false;
  uiWipeStart(STOP_CARD.hold, { title, sub });
  return !!UIA.wipeCard;
}
// (polish) Space while the card is up: the doors open now, and what was timed to them comes forward with them
function uiCardHurry() {
  const e = Math.max(0.12, UIA.now() - UIA.wipeT - (UIA.wipeClose || 0));
  if (!UIA.wipeCard || e >= UIA.wipeHold) return;
  const d = UIA.wipeHold - e;
  UIA.wipeHold = e;
  for (const k of ['run.screen', 'run.side']) if (UIA.t[k] > UIA.now()) UIA.t[k] -= d;
  if (typeof Chest !== 'undefined' && Chest.on && Chest.now() < 0) Chest.t0 -= d;
  if (typeof BigFind !== 'undefined' && BigFind.on && BigFind.now() < 0) BigFind.t0 -= d;
}
// when a screen opened now should start its entrance (behind the doors, as they part)
const uiWipeOpensAt = () => (UIA.wipeT || 0) + (UIA.wipeClose || 0) + (UIA.wipeHold || 0);
// the card in the dark: a slab slashed in from the right, the name struck on it, a line under it; it fades as it ends
function uiCardDraw(C, c, hold) {
  const g = UI.g, cx = AW / 2, cy = AH / 2 - 8, k = uiEase(c, 0.16), out = clamp((c - (hold - 0.14)) / 0.14, 0, 1);
  if (k <= 0) return;
  g.save(); g.globalAlpha = 1 - out;
  g.translate(Math.round((1 - k) * 90), 0);
  uiCut(cx - 190, cy - 22, 380, 46, { cut: 'left', lean: 16, fade: 30, embers: 8 });
  uiText(C.title, cx, cy + 8, { font: 'M', n: 2, color: c < 0.2 ? '#ffffff' : '#ffd08a', align: 'center', track: 4, cut: true });
  g.restore();
  if (C.sub && c > 0.2) { g.globalAlpha = Math.min(1, (c - 0.2) / 0.15) * (1 - out); uiText(C.sub, cx, cy + 40, { color: HY.body, edge: 'line', align: 'center' }); g.globalAlpha = 1; }
}
// The closing half, on the page's canvas at full size, over everything (from uiEnd).
function uiWipeCover(ctx) {
  const S = UIA.wipeSnap;
  if (!S) return;
  const q = UIA.now() - UIA.wipeT;
  if (q >= UIA.wipeClose || q < 0) { UIA.wipeSnap = null; return; }
  const W = ctx.canvas.width, H = ctx.canvas.height, u = H / 720, k = Math.pow(q / UIA.wipeClose, 2), d = (1 - k) * W * 0.62;
  const xc = y => W / 2 + (H / 2 - y) * 0.45 * (W / H) * (AH / AW);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.drawImage(S, 0, 0);
  const door = (sgn) => {
    const e0 = xc(0) - sgn * d, e1 = xc(H) - sgn * d, far = sgn > 0 ? -W : 2 * W;
    ctx.fillStyle = '#0b0809'; ctx.beginPath(); ctx.moveTo(far, 0); ctx.lineTo(e0, 0); ctx.lineTo(e1, H); ctx.lineTo(far, H); ctx.closePath(); ctx.fill();
    for (const [col, w] of [[HY.hot[3], 5], [HY.hot[1], 2.5], [HY.hot[0], 1]]) { ctx.strokeStyle = col; ctx.lineWidth = w * u; ctx.beginPath(); ctx.moveTo(e0, 0); ctx.lineTo(e1, H); ctx.stroke(); }
  };
  door(1); door(-1);
  ctx.restore();
}
// (v0.85.0) Leaving a fight: the user found the doors after a fight "jarring". The fight's last frame is held instead,
// darkens and eases a little closer (SETTLE.dim seconds), then melts into the next screen (SETTLE.fade), whose own
// entrance starts as it shows through. No black frame, no slam.
// (v0.85.0) The user: "make sure everything has a transition when needed and doesnt just hop screens". A change of
// screen inside a run or the town uses the same held frame, briefly: FADE (no push, little dark) while the new one deals in.
const SETTLE = { dim: 0.2, fade: 0.32, push: 0.035, dark: 0.8 };
const FADE = { dim: 0.06, fade: 0.26, push: 0.012, dark: 0.35 };
const STORY_FADE = { ...FADE };          // guard the new controls while the scene still covers them
const POP = { dim: 0.01, fade: 0.18, push: 0, dark: 0 };          // a window closing
function uiSettleStart(o = SETTLE) {
  if (!uiMotion() || !App.live) return false;
  const c = App.canvas;
  let snap = null;
  try { if (c && c.width) { snap = document.createElement('canvas'); snap.width = c.width; snap.height = c.height; snap.getContext('2d').drawImage(c, 0, 0); } } catch (e) { snap = null; }
  if (!snap) return false;
  UIA.setT = UIA.now(); UIA.setSnap = snap; UIA.setO = o;
  if (o === SETTLE) Sfx.play('whoosh');
  return true;
}
// the held frame, over everything (from uiEnd)
function uiSettleCover(ctx) {
  const S = UIA.setSnap;
  if (!S) return;
  const o = UIA.setO || SETTLE, q = UIA.now() - UIA.setT, L = o.dim + o.fade;
  if (q >= L || q < 0) { UIA.setSnap = null; return; }
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const dk = smooth(clamp(q / o.dim, 0, 1)), z = 1 + o.push * easeOut(clamp(q / L, 0, 1)), a = 1 - smooth(clamp((q - o.dim) / o.fade, 0, 1));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.drawImage(S, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z);
  ctx.fillStyle = 'rgba(11,8,9,' + (o.dark * dk).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function uiWipeDraw(at) {          // at: how far in, if the caller keeps its own clock (the fight's opening)
  if (at === undefined && UIA.wipeT === undefined) return;
  const q = at !== undefined ? at : UIA.now() - UIA.wipeT - (UIA.wipeClose || 0) - (UIA.wipeHold || 0);
  if (q < 0) { uiBox(0, 0, AW, AH, '#0b0809'); if (at === undefined && UIA.wipeCard) uiCardDraw(UIA.wipeCard, UIA.now() - UIA.wipeT - (UIA.wipeClose || 0), UIA.wipeHold || 0); return; }
  if (at === undefined && UIA.wipeCue) { UIA.wipeCue = false; if (q < 0.45) Sfx.play('wipe'); }
  if (q > 0.45) return;
  // (v0.40.0) no hot line drawn down the seam first: the user saw it as "a rogue slash appearing at the very end"
  const d = Math.round(uiEase(q, 0.4) * AW * 0.75);
  const hot = d < 30 ? [HY.hot[0], HY.hot[1]] : d < 120 ? [HY.hot[1], HY.hot[2]] : [HY.hot[3], HY.hot[4]];
  for (let y = 0; y < AH; y++) {
    const xc = Math.round(AW / 2 + (AH / 2 - y) * 0.45), a = xc - d, b = xc + d;
    uiBox(0, y, Math.max(0, a), 1, '#0b0809'); uiBox(b, y, Math.max(0, AW - b), 1, '#0b0809');
    if (d <= 0) continue;
    uiPx(a - 1, y, hot[0]); uiPx(a - 2, y, hot[1]);
    uiPx(b, y, hot[0]); uiPx(b + 1, y, hot[1]);
  }
}

// One ember of Focus: a small flame. col null: cold; otherwise lit in that colour.
const EMBER = [[2, 0], [1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3], [0, 4], [1, 4], [2, 4], [3, 4], [1, 5], [2, 5]];
function uiEmber(x, y, col) {
  if (UI.g.globalAlpha === 1) {          // (2026-12-30: kept as a picture)
    UI.g.drawImage(uiArt('ember' + (col || ''), 6, 7, R => {
      for (const [i, j] of EMBER) { R(i, j, 1, 1, '#0a0607'); R(i + 2, j, 1, 1, '#0a0607'); R(i + 1, j + 1, 1, 1, '#0a0607'); }
      for (const [i, j] of EMBER) R(i + 1, j, 1, 1, !col ? (j < 3 ? '#2a1e20' : '#3a2a2a') : j < 2 ? '#fff6e2' : j < 4 ? toneOf(col, 0.7, 90) : col);
    }), Math.round(x) - 1, Math.round(y));
    return;
  }
  for (const [i, j] of EMBER) { uiPx(x + i - 1, y + j, '#0a0607'); uiPx(x + i + 1, y + j, '#0a0607'); uiPx(x + i, y + j + 1, '#0a0607'); }
  for (const [i, j] of EMBER) uiPx(x + i, y + j, !col ? (j < 3 ? '#2a1e20' : '#3a2a2a') : j < 2 ? '#fff6e2' : j < 4 ? toneOf(col, 0.7, 90) : col);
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
